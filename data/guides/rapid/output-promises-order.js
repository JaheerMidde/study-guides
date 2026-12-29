(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-promises-order', {
    schema: 3,
    id: 'output-promises-order',
    track: 'rapid',
    order: 10,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Output questions 5: promises, async and the event loop (12 snippets)',
    concepts: ['javascript', 'promises', 'event loop', 'async', 'output questions'],
    goal: 'After this guide you can write down the exact order of the output for 12 asynchronous snippets, with the queue that decides each line.',
    ask: ['Which lines run **now**, in the current task?', 'Which callbacks wait in the **microtask queue**?', 'Which ones wait in the **task queue**?', 'Does an error go to the next `catch`, or is it lost?'],
    plain: 'Some lines run at once, some a little later, some much later. An interviewer writes down ten lines with `setTimeout`, `then` and `await` and asks for the order. How do I find it without guessing?',
    start: {
      know: 'You know promises, `async` and `await`, and the event loop.',
      need: 'Use paper with three columns: call stack, microtask queue, task queue. Go through the code once, and put every callback into its column at the moment when it is queued.'
    },
    words: [
      ['Call stack', 'The list of functions that are running at the moment. JavaScript does one thing at a time.'], ['Task', 'A unit of work for the event loop: a script, a timer callback, a click handler.'], ['Microtask', 'A callback that runs as soon as the call stack is empty, before the next task. `then`, `catch`, `finally`, `queueMicrotask` and the code after `await` are microtasks.'], ['Event loop', 'The mechanism that takes one task, runs it, then runs **all** microtasks, and then takes the next task.'], ['Executor', 'The function that you give to `new Promise`. It runs at once.'], ['Settled', 'A promise that is either fulfilled or rejected. This never changes again.'], ['Unhandled rejection', 'A rejected promise for which nobody has registered a handler.']
    ],
    big: [
      { stepper: 'columns' },
      { ordered: ['Run the current task to the end. Write down everything that it prints.', 'Run the microtask queue until it is **empty**. Microtasks that are added meanwhile also run now.', 'The browser may render.', 'Take one callback from the task queue. Then go back to step 2.'] },
      'Two sentences solve most questions: the executor of a promise runs at once, and an async function runs at once up to its first `await`.'
    ],
    lesson: [
      { title: 'The three columns', body: [
        { word: ['Call stack', 'The script itself is the first task. Its lines go on the call stack and run without a break.'] },
        { word: ['Microtask', 'It is put into the microtask queue when its promise is settled.'] },
        { word: ['Task', '`setTimeout(f, 0)` puts `f` into the task queue after at least 0 ms. So it always waits for all microtasks.'] },
        { play: { id: 'q1', title: 'Question 1', task: 'Fill the three columns first.', js: 'console.log(\'1\');\nsetTimeout(() => console.log(\'2\'), 0);\nPromise.resolve().then(() => console.log(\'3\'));\nqueueMicrotask(() => console.log(\'4\'));\nconsole.log(\'5\');' } },
        { think: { q: 'Why does 3 come before 4?', a: 'Both are microtasks, and the queue works in order. The promise was already fulfilled when `then` was called, so its callback was queued first. `queueMicrotask` came one line later.' } },
        { word: ['Executor', 'It is an ordinary function call. Nothing in it is asynchronous by itself.'] },
        { play: { id: 'q2', title: 'Question 2', task: 'Does `resolve()` stop the executor?', js: 'const p = new Promise(resolve => {\n  console.log(\'a\');\n  resolve(\'value\');\n  console.log(\'b\');\n  resolve(\'second\');\n});\np.then(v => console.log(v));\nconsole.log(\'c\');' } },
        { think: { q: 'What happens to the second `resolve`?', a: 'Nothing. The first call fixed the result, and a promise can be settled only once. `resolve` is also not a `return`, so the lines after it still run.' } }
      ] },
      { title: 'await cuts a function in two', body: [
        'Everything before the first `await` runs at once. Everything after it is a microtask, even if the awaited value is not a promise.',
        { play: { id: 'q3', title: 'Question 3', task: 'Mark the place where each function is cut.', js: 'async function one() {\n  console.log(\'one start\');\n  await two();\n  console.log(\'one end\');\n}\nasync function two() {\n  console.log(\'two\');\n}\nconsole.log(\'script start\');\none();\nconsole.log(\'script end\');' } },
        { think: { q: 'Why does "two" come before "script end"?', a: '`await two()` first **calls** `two`, and this call is synchronous. Only when `two` has returned a promise does `await` pause `one`. Then the control goes back to the script.' } },
        { play: { id: 'q4', title: 'Question 4', task: 'Two functions take turns. How often does each one pause?', js: 'async function count(name) {\n  for (let i = 1; i <= 2; i++) {\n    console.log(name, i);\n    await null;\n  }\n  console.log(name, \'done\');\n}\ncount(\'a\');\ncount(\'b\');\nconsole.log(\'sync\');' } },
        { think: { q: 'Do `a` and `b` run at the same time?', a: 'No. JavaScript runs one thing at a time. At each `await`, a function gives up the call stack, and the next microtask runs. So they take turns, in the order in which they were queued.' } }
      ] },
      { title: 'Microtasks from microtasks', body: [
        { word: ['Event loop', 'It does not take the next task until the microtask queue is empty. A microtask that queues another microtask therefore delays every timer.'] },
        { play: { id: 'q5', title: 'Question 5', task: 'Where does the microtask of the timer go?', js: 'setTimeout(() => {\n  console.log(\'timer 1\');\n  Promise.resolve().then(() => console.log(\'micro in timer\'));\n}, 0);\nsetTimeout(() => console.log(\'timer 2\'), 0);\nPromise.resolve()\n  .then(() => console.log(\'then 1\'))\n  .then(() => console.log(\'then 2\'));' } },
        { think: { q: 'Why does "micro in timer" come before "timer 2"?', a: 'After **each** task, all microtasks run. Timer 1 is one task. When it is finished, the queue holds one microtask, so that one runs before the event loop takes timer 2.' } },
        { play: { id: 'q6', title: 'Question 6', task: 'Two chains run side by side. Write down the queue after each step.', js: 'Promise.resolve().then(() => console.log(\'a1\')).then(() => console.log(\'a2\')).then(() => console.log(\'a3\'));\nPromise.resolve().then(() => console.log(\'b1\')).then(() => console.log(\'b2\'));' } },
        { think: { q: 'Why does the first chain not run to its end?', a: 'The second `then` waits for the promise that the first `then` returned. This promise is fulfilled only after `a1` has run. At this moment `b1` is already in the queue, so `a2` comes behind it.' } }
      ] },
      { title: 'What then passes on', body: [
        { word: ['Settled', '`then` always returns a **new** promise. What the callback returns becomes its value.'] },
        { play: { id: 'q7', title: 'Question 7', task: 'Look for the callback that returns nothing, and for the argument that is no function.', js: 'Promise.resolve(1)\n  .then(x => x + 1)\n  .then(x => { x + 1; })\n  .then(x => console.log(x));\nPromise.resolve(\'kept\').then(5).then(x => console.log(x));' } },
        { think: { q: 'Why does "kept" come through `then(5)`?', a: 'If the argument is not a function, `then` ignores it and passes the value on. In the first chain, the braces make a function body without `return`, so the value is `undefined`.' } },
        { play: { id: 'q8', title: 'Question 8', task: 'Returning a promise from `then` costs extra steps.', js: 'Promise.resolve()\n  .then(() => { console.log(\'a1\'); return Promise.resolve(\'a2\'); })\n  .then(v => console.log(v));\nPromise.resolve()\n  .then(() => console.log(\'b1\'))\n  .then(() => console.log(\'b2\'))\n  .then(() => console.log(\'b3\'))\n  .then(() => console.log(\'b4\'));' } },
        { think: { q: 'Why does `a2` come so late?', a: 'The outer promise must follow the returned one. JavaScript queues one microtask that calls `then` on the returned promise, and the callback of this `then` is a second microtask. Only after that is the outer promise fulfilled. So it is two steps later.' } }
      ] },
      { title: 'Errors', body: [
        '`throw` in a `then` or in an async function rejects the promise. The rejection jumps over every `then` until it meets a `catch`. After the `catch`, the chain is healthy again.',
        { play: { id: 'q9', title: 'Question 9', task: 'Which callbacks are skipped?', js: 'Promise.reject(new Error(\'no\'))\n  .then(() => console.log(\'A\'))\n  .catch(e => { console.log(\'B\', e.message); return \'ok\'; })\n  .then(v => console.log(\'C\', v))\n  .catch(() => console.log(\'D\'))\n  .finally(() => console.log(\'E\'));' } },
        { think: { q: 'How would you keep the chain rejected after logging in the `catch`?', a: 'Throw again: `.catch(e => { log(e); throw e; })`. A `catch` that returns normally turns the rejection into a success, and the callers do not notice that something failed.' } },
        { word: ['Unhandled rejection', 'If nobody handles a rejection, the browser reports it in the console and fires the event `unhandledrejection` on `window`.'] },
        { play: { id: 'q10', title: 'Question 10', task: 'Which `try` catches the error?', js: 'const fail = () => Promise.reject(new Error(\'x\'));\nasync function without() {\n  try { return fail(); } catch { return \'caught inside\'; }\n}\nasync function withAwait() {\n  try { return await fail(); } catch { return \'caught inside\'; }\n}\nwithout().catch(() => console.log(\'caught outside\'));\nwithAwait().then(v => console.log(v));' } },
        { think: { q: 'What is the difference between `return` and `return await`?', a: 'Without `await`, the function hands the promise on and leaves the `try` block at once. The rejection happens later, outside of it. With `await`, the function waits inside the `try`, and the rejection is thrown at this line.' } }
      ] },
      { title: 'Two harder ones', body: [
        { play: { id: 'q11', title: 'Question 11', task: 'How long does each part take: 100, 200 or 300 ms?', wait: 900, js: 'const wait = (ms, v) => new Promise(r => setTimeout(r, ms, v));\nasync function run() {\n  let t = Date.now();\n  await wait(100); await wait(100);\n  console.log(\'one after the other\', Math.round((Date.now() - t) / 100));\n  t = Date.now();\n  const a = wait(100), b = wait(100);\n  await a; await b;\n  console.log(\'started together\', Math.round((Date.now() - t) / 100));\n}\nrun();' } },
        { think: { q: 'Both versions have two `await`. Why is the second one faster?', a: 'The work starts when the function `wait` is **called**, not at the `await`. In the second version, both timers run already when the first `await` begins. In real code, use `Promise.all`, because it also handles a rejection of either one.' } },
        { play: { id: 'q12', title: 'Question 12', task: 'The famous mixed question. All three columns are needed.', js: 'console.log(\'start\');\nsetTimeout(() => console.log(\'timeout\'), 0);\n(async () => {\n  console.log(\'async 1\');\n  await Promise.resolve();\n  console.log(\'async 2\');\n})();\nnew Promise(resolve => {\n  console.log(\'promise 1\');\n  resolve();\n}).then(() => console.log(\'promise 2\'));\nconsole.log(\'end\');' } },
        { think: { q: 'How do you explain this answer in three sentences?', a: 'The synchronous part prints start, async 1, promise 1 and end. Then the microtask queue runs in the order in which it was filled: async 2, then promise 2. The timer is a task, so it comes last.' } }
      ] }
    ],
    deeper: [
      { title: 'Where rendering fits in', body: [
        'The browser renders between tasks, never between microtasks. A chain of microtasks that never ends therefore freezes the page, exactly like an endless loop. To let the browser render during long work, you need a task: `setTimeout`, `MessageChannel` or `scheduler.yield()`.',
        '`requestAnimationFrame` callbacks run just before a render. Their position relative to `setTimeout(…, 0)` is not fixed, so a fair question does not ask for it.'
      ] },
      { title: 'Timers with the same delay', body: [
        'Timers with the same delay run in the order in which they were set. A timer with 0 ms can still come later than expected: browsers raise the delay to 4 ms after five nested timers, and in a hidden tab they wait up to a second or longer.'
      ] },
      { title: 'Node has two more queues', body: [
        'In Node, `process.nextTick` callbacks run before the promise microtasks. `setImmediate` runs after the I/O phase of the loop. If the interviewer uses them, say that they exist only in Node.'
      ] },
      { title: 'Clicks from code and from a person', body: [
        'If a person clicks, each listener is followed by its microtasks, because the call stack is empty in between. If the script calls `button.click()`, the script is still on the call stack. So all listeners run first, and the microtasks come after the script.'
      ] }
    ],
    walk: [
      'The longest one. Take a sheet of paper:',
      { play: { id: 'mix', title: 'All together', task: 'Write the content of both queues after the synchronous part.', js: 'setTimeout(() => console.log(\'t1\'));\nconst p = Promise.reject(\'x\');\np.catch(v => { console.log(\'c\', v); return \'fixed\'; }).then(v => console.log(v));\nasync function f() {\n  try {\n    console.log(\'f1\');\n    await p;\n    console.log(\'f2\');\n  } catch (v) {\n    console.log(\'f3\', v);\n  } finally {\n    console.log(\'f4\');\n  }\n}\nf().then(() => setTimeout(() => console.log(\'t2\')));\nconsole.log(\'sync\');' } },
      { lines: { title: 'Step by step', lang: 'js', rows: [
        ['f1, sync', 'The synchronous part. `f` runs up to its `await`.'],
        ['c x', 'First microtask: the `catch` of `p` was registered first.'],
        ['f3 x, f4', 'Second microtask: `await p` throws "x" inside `f`. `catch` and `finally` run without a pause.'],
        ['fixed', 'Third microtask: queued when the callback of `catch` had returned.'],
        ['t1, t2', 'The tasks. The timer of `t2` was set only in a microtask, so it comes after `t1`.']
      ] } }
    ],
    mistakes: [
      { wrong: '"The code in `new Promise(…)` runs later."', right: 'The executor runs at once.' },
      { wrong: '"An async function runs later."', right: 'It runs at once up to the first `await`.' },
      { wrong: '"`setTimeout(f, 0)` runs before promises, because the delay is 0."', right: 'All microtasks run before the next task.' },
      { wrong: 'A `catch` that only logs.', right: 'Throw again, or return a value on purpose. After a `catch`, the chain counts as fulfilled.' },
      { wrong: '`return fail()` in a `try`.', right: '`return await fail()`, if this `try` should catch the rejection.' }
    ],
    say: [
      'I separate three things: the synchronous code, the microtask queue and the task queue. The current task runs to the end, then all microtasks run, then the browser may render, and then comes the next task.',
      'The executor of a promise and an async function up to its first await are synchronous. What follows an await or stands in a then is a microtask. Timers and events are tasks.',
      'For errors, a rejection skips every then until the next catch, and after the catch the chain is fulfilled again unless it rethrows.'
    ],
    follow: [
      ['Why do microtasks run before rendering?', 'So that a chain of promises is finished before the user sees something. Otherwise the page could show a half-updated state. The cost is that endless microtasks block the page.'],
      ['How do you break up long work?', 'I split it into parts and give the control back between them with a task, for example `await new Promise(r => setTimeout(r))` or `scheduler.yield()`. A microtask is not enough, because the browser cannot render in between.'],
      ['What does `Promise.all` do if one promise rejects?', 'It rejects at once with this reason. The other promises go on running, and their results are ignored. If I need every result, I use `allSettled`.'],
      ['Is this order the same in all browsers?', 'The order of microtasks and tasks is fixed by the specifications. What is not fixed is the order between different sources of tasks, for example a timer and a network answer. I never write code that depends on it.']
    ],
    quiz: [
      ['Which runs first: `then` of a fulfilled promise, or `setTimeout(f, 0)`?', '`then`. It is a microtask.'],
      ['When does the executor of a promise run?', 'At once, during `new Promise(…)`.'],
      ['What value does `.then(x => { x * 2; })` pass on?', '`undefined`, because there is no `return`.'],
      ['What happens after a `catch` that returns a value?', 'The chain is fulfilled with this value.'],
      ['When may the browser render?', 'After a task and all its microtasks.'],
      ['Do two async functions run at the same time?', 'No. They take turns at each `await`.']
    ],
    takeaways: [
      'Synchronous code, all microtasks, one task, repeat.',
      'Executor and async functions start at once.',
      '`then` returns a new promise with what the callback returns.',
      '`catch` heals the chain, unless you throw again.',
      'Work starts at the call, not at the `await`.'
    ],
    figures: [
      { id: 'chain', viewBox: '0 0 360 130', title: 'A rejection looks for the next catch', desc: 'reject skips then, reaches catch, goes on to the next then.', caption: 'Grey is skipped. After `catch`, the chain goes on as fulfilled.',
        svg: `${B(4, 30, 78, 50, 'f-red', 'reject')}${A('M84 55 H98')}${B(100, 30, 70, 50, 'f-grey d-dash', 'then', 'skipped')}${A('M172 55 H186')}${B(188, 30, 78, 50, 'f-yellow', 'catch', 'returns ok')}${A('M268 55 H282')}${B(284, 30, 72, 50, 'f-green', 'then', 'gets ok')}${T(180, 112, 'throw in catch would keep it rejected', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'columns', viewBox: '0 0 360 190', title: 'Question 1 in three columns', desc: 'Stack prints 1 and 5. Microtasks 3 and 4. Task 2.',
        svg: frames([[1, 0, 0, '1', 'The script is the first task. It prints 1 at once.'], [1, 0, 1, '1', 'setTimeout puts the callback of 2 into the task queue.'], [1, 2, 1, '1', 'then and queueMicrotask put 3 and 4 into the microtask queue.'], [2, 2, 1, '1 5', 'The last line prints 5. Now the call stack is empty.'], [2, 0, 1, '1 5 3 4', 'All microtasks run in their order: 3, then 4.'], [2, 0, 0, '1 5 3 4 2', 'Only now the event loop takes the next task: 2.']].map(([s, m, k, out, t]) => [t, `${[['now', 6], ['microtasks', 126], ['tasks', 246]].map(([h, x]) => T(x + 54, 20, h, 'd-dim d-small d-mid')).join('')}${B(6, 30, 108, 40, 'f-green', 'print 1')}${s > 1 ? B(6, 78, 108, 40, 'f-green', 'print 5') : ''}${m ? B(126, 30, 108, 40, 'f-yellow', 'print 3') + B(126, 78, 108, 40, 'f-yellow', 'print 4') : ''}${k ? B(246, 30, 108, 40, 'f-blue', 'print 2') : ''}${T(180, 160, 'output: ' + out, 'd-bold d-mid')}`])) }
    ],
    demos: [],
    after: [{ figure: 'chain' }],
    prereqs: [['event-loop', 'tasks and microtasks'], ['promise-internals', 'states and chains'], ['predict-event-loop-output', 'the method with columns'], ['async-errors-boundaries', 'where errors go']],
    related: ['event-loop', 'predict-event-loop-output', 'promise-internals', 'promise-all-allsettled-polyfills', 'js-output-prediction', 'output-scope-closures'],
    staff: ['Say which part of the order is guaranteed, and which is not.', 'Never write product code that depends on the number of microtask steps.', 'Connect it to performance: long tasks block input, and that is what INP measures.'],
    sources: [
      ['HTML Standard: Event loops', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops'],
      ['MDN: Using microtasks in JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['MDN: Using promises', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises'],
      ['MDN: await', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await']
    ],
    portal: { good: ['Run the synchronous code, then **all** microtasks (`then`, `await`, `queueMicrotask`), then maybe a render, then one task (timer, event).', 'The executor and the first part of an async function are synchronous. A rejection skips to the next `catch`, and after it the chain is fulfilled again.'], code: { lang: 'js', tags: ['event loop', 'promises', 'output'], src: 'console.log(\'start\');\nsetTimeout(() => console.log(\'timeout\'), 0);\nPromise.resolve().then(() => console.log(\'micro\'));\n(async () => { console.log(\'async\'); await null; console.log(\'after await\'); })();\nconsole.log(\'end\');\n// start, async, end, micro, after await, timeout' } }
  });
})();
