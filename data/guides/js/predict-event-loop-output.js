(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('predict-event-loop-output', {
    schema: 3,
    id: 'predict-event-loop-output',
    track: 'js',
    order: 24,
    level: 'Hard',
    title: 'Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases',
    concepts: ['javascript', 'event-loop', 'microtasks', 'node'],
    verified: '2026-12-29',
    goal: 'After this guide you can work out the output of tricky async code on paper, and you know where the honest answer is "this is not fixed".',
    ask: ['Does it run in the **browser** or in **Node**?', 'In Node: a CommonJS file or an ES module?', 'May I use paper? (Yes, always do it.)', 'Do you want the output, or also the reason?'],
    plain: 'The interviewer shows fifteen lines with `setTimeout`, promises and `await`, and asks: "What is printed, and in which order?" Whoever guesses loses. Whoever keeps a small table gets it right each time.',
    start: {
      know: 'You know that `setTimeout` and `then` run later, and that there is a queue.',
      need: 'There is not one queue but **two**: one for urgent things (after promises) and one for ordinary things (timers, clicks). The urgent one is always emptied **completely** first.'
    },
    words: [
      ['Call stack', 'What is running right now.'], ['Task', 'An ordinary job, for example from a timer.'], ['Microtask', 'An urgent job, for example from `then` or after `await`.'], ['Executor', 'The function that you hand to `new Promise`.'], ['Settled', 'The promise has its result.'], ['Task source', 'Where a task comes from: timer, message, click.'], ['requestAnimationFrame', 'Runs shortly before the next drawing.'], ['MessageChannel', 'Sends a message to yourself, as a task.'], ['process.nextTick', 'Only in Node: even more urgent than promises.'], ['setImmediate', 'Only in Node: after the input and output.']
    ],
    big: [
      { figure: 'loop' },
      { ordered: ['**Normal code** runs through to the end.', '**All** microtasks, including those that are added meanwhile.', '**One** task.', 'Back to 2.'] },
      'That is the whole machine. Drawing takes place between tasks, when the browser thinks it is time.'
    ],
    lesson: [
      {
        title: 'The table on paper',
        body: [
          { word: ['Call stack', 'First everything runs that is not put off, from top to bottom.'] },
          { word: ['Microtask', 'What comes after a promise lands in the urgent queue: `then`, `catch`, `finally`, the code after an `await`, and `queueMicrotask`.'] },
          { word: ['Task', 'What comes from outside lands in the ordinary one: `setTimeout`, clicks, messages.'] },
          'So draw three columns: **printed**, **urgent**, **ordinary**. And go through the code line by line:',
          { play: { id: 'first', title: 'Try it: the basic pattern', js: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nqueueMicrotask(() => console.log('4'));\nconsole.log('5');", task: 'Write down the three columns before you press Run.' } },
          { stepper: 'table' },
          { think: { q: 'Why does 2 come last, although it says 0 milliseconds?', a: 'Zero means "as soon as possible". But first the normal code finishes, and then all urgent jobs. Only then it is the turn of an ordinary one.' } }
        ]
      },
      {
        title: 'Three things that run at once',
        body: [
          'Most mistakes come from here. Something looks as if it were put off, but is not:',
          { word: ['Executor', 'The function in `new Promise(…)` runs **immediately**. Only the `then` waits.'] },
          { lines: { title: 'At once or later?', lang: 'js', rows: [
            ["new Promise(done => { console.log('A'); done(); })", 'A at once.'],
            ["async function f() { console.log('B'); await x; console.log('C'); }", 'B at once, C later.'],
            ["await load()", '`load()` is called at once. Only what stands **below** waits.']
          ] } },
          { play: { id: 'sync', title: 'Try it: async functions', js: "async function shop() {\n  console.log('shop starts');\n  await basket();\n  console.log('shop goes on');\n}\nasync function basket() {\n  console.log('basket');\n}\n\nconsole.log('begin');\nshop();\nconsole.log('end');", task: 'Where in the output is "end", and why there?' } },
          { think: { q: 'What does `await 5` do, although 5 is not a promise?', a: 'It nevertheless waits for one round. Everything after it becomes an urgent job.' } }
        ]
      },
      {
        title: 'Chains take turns',
        body: [
          { word: ['Settled', 'A `then` gets into the queue only when the promise before it **has its result**. In a chain, that is only after the previous `then` has run.'] },
          'So two chains run alternately, like two people who take one step each in turn:',
          { play: { id: 'chains', title: 'Try it: two chains', js: "Promise.resolve()\n  .then(() => console.log('A1'))\n  .then(() => console.log('A2'))\n  .then(() => console.log('A3'));\n\nPromise.resolve()\n  .then(() => console.log('B1'))\n  .then(() => console.log('B2'));\n\nsetTimeout(() => console.log('timer'), 0);", task: 'Insert a `queueMicrotask(() => console.log(\'M\'))` at the end. Where does it land?' } },
          'And notice: the timer waits until **both** chains are completely finished, however long they are.',
          { think: { q: 'What happens if a microtask always starts a new microtask?', a: 'The urgent queue never becomes empty. No timer, no click, no drawing: the page freezes.' } },
          '**How many rounds does each form need?** If you want to be exact, remember this small table. One round means: once through the urgent queue.',
          { table: { title: 'Rounds until the next step runs', head: ['Code', 'Rounds'], rows: [['`.then(f)` on a finished promise', '1'], ['`await 5`, `await` on a real promise', '1'], ['`return 5` in a `then`', '1'], ['`return Promise.resolve(5)` in a `then`', '**3**']] } },
          { play: { id: 'rounds', title: 'Try it: where does it land?', task: 'Guess in which place "from the promise" appears. Then return the plain value 5 and compare.', js: "Promise.resolve()\n  .then(() => Promise.resolve(5))\n  .then(() => console.log('from the promise'));\n\nPromise.resolve()\n  .then(() => console.log('round 1'))\n  .then(() => console.log('round 2'))\n  .then(() => console.log('round 3'))\n  .then(() => console.log('round 4'));", solution: "Promise.resolve()\n  .then(() => 5)\n  .then(() => console.log('from the value'));\n\nPromise.resolve()\n  .then(() => console.log('round 1'))\n  .then(() => console.log('round 2'))\n  .then(() => console.log('round 3'))\n  .then(() => console.log('round 4'));" } },
          'You do not need this in programs. But in an interview it separates those who have learned a list by heart from those who know the machine.'
        ]
      },
      {
        title: 'What is not fixed',
        body: [
          'Now the part with which you show that you are honest. Not every order is certain.',
          { word: ['Task source', 'Two timers of the same length run in their order. But a timer and a message come from different sources, and there the browser may choose.'] },
          { word: ['MessageChannel', 'A way to send yourself an ordinary job without the waiting time of timers. (Nested timers wait at least 4 ms from the fifth level on.) React uses it for this reason.'] },
          { word: ['requestAnimationFrame', 'Runs before the next drawing. When this is depends on the screen: about every 16 ms with 60 pictures per second, in a hidden tab not at all.'] },
          { table: { title: 'Certain or not?', head: ['Comparison', 'Order'], rows: [
            ['`then` before `setTimeout`', 'certain'],
            ['two timers with 0', 'certain, as written'],
            ['timer against `requestAnimationFrame`', '**not** certain'],
            ['timer against `MessageChannel`', '**not** certain']
          ] } },
          { think: { q: 'The interviewer insists: "rAF or `setTimeout(0)` first?" What do you say?', a: 'Not fixed. If a drawing is just about to happen, rAF comes first, otherwise mostly the timer. Code must not depend on it.' } }
        ]
      },
      {
        title: 'Node has rules of its own',
        body: [
          { word: ['process.nextTick', 'In Node there is an even more urgent queue. It is emptied **before** the promises.'] },
          { word: ['setImmediate', 'And one after input and output. Inside the callback of a file or network request it reliably comes before a timer with 0.'] },
          { code: { label: 'node.cjs', lang: 'js', src: "setTimeout(() => console.log('timer'), 0);\nsetImmediate(() => console.log('immediate'));\nPromise.resolve().then(() => console.log('promise'));\nprocess.nextTick(() => console.log('nextTick'));\nconsole.log('normal');\n\n// normal, nextTick, promise, and then timer and immediate in EITHER order" } },
          'At the top level, timer and immediate race against each other: it depends on whether one millisecond has already passed at the start.',
          'And one trap: in an **ES module** promises come before `nextTick` in the first round. The module itself already runs in the urgent queue.',
          { think: { q: 'The same code gives different results in `a.cjs` and `a.mjs`. Is this a bug in Node?', a: 'No. But a good reason never to rely on this order.' } }
        ]
      },
      {
        title: 'What it means for real code',
        body: [
          'Exam questions are about the order. In good programs it should not matter. If B needs the result of A, then B waits for A:',
          { lines: { title: 'Instead of hoping for the order', lang: 'js', rows: [
            ['save(); setTimeout(close, 0);', 'Hopes that saving is quicker.'],
            ['await save(); close();', 'Says what is meant.']
          ] } },
          { demo: 0 },
          'But two consequences are useful in everyday life. **First:** long work blocks everything, so divide it up, and use a **task** for the pause, not a promise. Otherwise the browser does not get to draw.',
          '**Second:** changes to the page in several microtasks are drawn only once. The visitor sees no intermediate states.',
          { think: { q: 'Why does `await Promise.resolve()` not help if you want to give the browser time to draw?', a: 'The continuation is a microtask. They are all done before there is any drawing. You need `setTimeout`, `scheduler.yield()` or similar.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A promise in a promise', body: [
        'If you return a promise from a `then`, the next step comes two rounds later than with a normal value. The guide about the inner workings of promises shows why.'
      ] },
      { title: 'Clicks by hand and by program', body: [
        'With two listeners and a real click, the microtasks of the first one run before the second listener. With `button.click()` in the code, only after both, because your code is still on the stack.'
      ] },
      { title: '`MutationObserver`', body: [
        'Its callback is a microtask as well. That is why one can react to a change before it is drawn.'
      ] },
      { title: 'Tests with timers', body: [
        'In tests one replaces the clock (`vi.useFakeTimers()`), instead of waiting for real milliseconds. And one checks the result, not the order of the queues.'
      ] }
    ],
    walk: [
      'A typical exam question, with everything in it:',
      { play: { id: 'exam', title: 'The exam', js: "console.log('1');\n\nsetTimeout(() => {\n  console.log('2');\n  Promise.resolve().then(() => console.log('3'));\n}, 0);\n\nnew Promise(done => {\n  console.log('4');\n  done();\n  console.log('5');\n}).then(() => {\n  console.log('6');\n  setTimeout(() => console.log('7'), 0);\n});\n\n(async () => {\n  console.log('8');\n  await null;\n  console.log('9');\n})();\n\nconsole.log('10');", task: 'Solve it on paper first. Then compare number by number.' } },
      { lines: { title: 'The solution, step by step', lang: 'text', rows: [
        ['1, 4, 5, 8, 10', 'Everything that runs at once: also the function in `new Promise`, also after `done()`, also up to the first `await`.'],
        ['6, 9', 'The urgent queue, in the order in which they were put in. 6 orders another timer.'],
        ['2', 'The first timer. It puts 3 into the urgent queue.'],
        ['3', 'Before the next timer the urgent ones are emptied.'],
        ['7', 'The second timer.']
      ] } },
      'If you make the table like this, nothing can surprise you:',
      { code: { label: 'on paper', lang: 'text', src: "printed              urgent         ordinary\n1                                   T(2)\n4 5                  6              T(2)\n8                    6 9            T(2)\n10                   6 9            T(2)\n--- normal code finished ---\n6                    9              T(2) T(7)\n9                                   T(2) T(7)\n--- urgent ones empty ---\n2                    3              T(7)\n3                                   T(7)\n7" } }
    ],
    mistakes: [
      { wrong: '"`new Promise` runs its function later."', right: 'At once. Only `then` waits.' },
      { wrong: '"Everything in an `async` function runs later."', right: 'Up to the first `await` it runs at once.' },
      { wrong: '"The whole chain gets into the queue at once."', right: 'Step by step. That is why chains alternate.' },
      { wrong: '"`requestAnimationFrame` comes before timers."', right: 'Not fixed.' },
      { wrong: 'Code that relies on such an order.', right: '`await` what you need.' }
    ],
    say: [
      'First the normal code runs until the call stack is empty. Then the whole microtask queue, then one task from the task queue. After that the microtasks again, and in between the browser may render.',
      'The function in `new Promise` and the beginning of an `async` function run at once. That is where most people go wrong.',
      'Some things are not fixed, for example a timer against `requestAnimationFrame`. In Node there is also `nextTick`, which comes before promises in CommonJS.',
      'In real code I do not rely on any of this. If something needs the result of something else, it waits for it.'
    ],
    follow: [
      ['Why are there microtasks at all?', 'So that the follow-up work of a promise is finished before something else happens, and before anything is drawn. So nobody sees half a state.'],
      ['Is `setTimeout(f, 0)` really 0?', 'At least as long as the running code and the urgent jobs take. Nested more than five deep at least 4 ms, in a hidden tab often 1 second.'],
      ['How do you prevent long work from blocking?', 'Do a piece, then give way with `scheduler.yield()` or a timer, then the next piece. Or put it into a worker.'],
      ['Does `await` always create a new task?', 'No, a microtask. The browser does not get to draw in between.']
    ],
    quiz: [
      ['What runs first: `then` or `setTimeout(0)`?', '`then`.'],
      ['When does the function in `new Promise` run?', 'At once.'],
      ['How many microtasks run between two tasks?', 'All that are there, including new ones.'],
      ['How do two `then` chains run?', 'Alternately: A1, B1, A2, B2.'],
      ['rAF or timer first?', 'Not fixed.'],
      ['What comes first in a CommonJS file in Node, `nextTick` or `then`?', '`nextTick`.']
    ],
    takeaways: [
      'Normal code, all urgent jobs, one ordinary one.',
      'Executor and `async` beginning run at once.',
      'Chains alternate.',
      'Some orders are not fixed: say so.',
      'Real code waits with `await`.'
    ],
    figures: [
      {
        id: 'loop', viewBox: '0 0 360 180', title: 'The round',
        desc: 'Normal code, then all microtasks until empty, then one task, then back to microtasks.',
        caption: 'After every single ordinary job, the urgent ones have their turn again.',
        svg: `${B(10, 14, 150, 52, 'f-blue', 'normal code', 'to the end')}${A('M160 40 H196')}${B(200, 14, 150, 52, 'f-yellow', 'urgent', 'until empty')}${A('M300 66 V110')}${B(200, 114, 150, 52, 'f-green', 'ordinary', 'only one')}${A('M250 114 V70')}${T(10, 138, 'drawing: in between,', 'd-dim d-small')}${T(10, 154, 'when it is time', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'table', viewBox: '0 0 360 200', title: 'The table for the first example',
        desc: 'printed 1 5, urgent 3 4, ordinary 2. Then 3 4. Then 2.',
        svg: frames([['1', '', '', 'console.log 1: printed at once.'], ['1', '', '2', 'setTimeout: into the ordinary column.'], ['1', '3 4', '2', 'then and queueMicrotask: into the urgent column.'], ['1 5', '3 4', '2', '5 is printed at once. The normal code is finished.'], ['1 5 3 4', '', '2', 'Empty the urgent column completely.'], ['1 5 3 4 2', '', '', 'And now one from the ordinary column.']].map(([p, m, o, t]) => [t, ['printed', 'urgent', 'ordinary'].map((h, i) => { const x = [6, 146, 252][i], w = [134, 100, 102][i]; return T(x + w / 2, 22, h, 'd-dim d-small d-mid') + `<rect class="${['f-blue', 'f-yellow', 'f-green'][i]}" x="${x}" y="32" width="${w}" height="60" rx="8"/>` + T(x + w / 2, 68, [p, m, o][i], 'd-bold d-mid'); }).join('')]))
      }
    ],
    demos: [
      {
        title: 'Which column?',
        intro: 'A line is executed. Where does the marked part go?',
        markup: `<div class="demo-stage"><code class="cl-q"></code></div><div class="demo-controls"><button type="button" data-a="0">At once</button><button type="button" data-a="1">Urgent</button><button type="button" data-a="2">Ordinary</button><button type="button" class="cl-n">Next</button></div><p class="demo-readout cl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['At once', 'Urgent', 'Ordinary']; const Q = [['new Promise(() => X)', 0, 'The executor runs immediately.'], ['promise.then(() => X)', 1, 'As soon as the promise has its result.'], ['async () => { X; await y; }', 0, 'Before the first await nothing waits (when it is called).'], ['async () => { await y; X; }', 1, 'After an await: a microtask.'], ['setTimeout(() => X, 0)', 2, 'A timer is always a task.'], ['await X()', 0, 'X is called at once. Only what follows waits.'], ['button.onclick = () => X', 2, 'A real click arrives as a task.']]; let at = 0;
          function draw() { G.put($('.cl-q'), Q[at][0]); G.put($('.cl-r'), 'Line ' + (at + 1) + ' of ' + Q.length + '. Where does X go?'); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.cl-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.cl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If you can sort these seven without thinking, you can solve almost any such question.'
      }
    ],
    prereqs: [['event-loop', 'how tasks, microtasks and drawing take turns'], ['async-js', 'promises and `await`'], ['promise-combinators', 'how promises settle and chain']],
    related: ['promise-internals', 'async-errors-boundaries', 'cancellation-abort-backpressure', 'debounce-throttle-full', 'async-await-waterfalls'],
    staff: [
      'Make dependencies explicit with `await` and events, so no step relies on event loop order.',
      'Yield long work with `scheduler.yield()` where supported, or `MessageChannel`, and wait for a frame when the screen must update.',
      'Test timers with a fake clock, and test frames and messages in a real browser.',
      'In interviews, give the fixed order exactly and name the open points with their rules.'
    ],
    sources: [
      ['HTML Standard: event loop processing model', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model'],
      ['HTML Standard: timers (the nesting level rule)', 'https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers'],
      ['HTML Standard: rendering opportunity', 'https://html.spec.whatwg.org/multipage/webappapis.html#rendering-opportunity'],
      ['MDN: Using microtasks in JavaScript with queueMicrotask()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['Node.js: The Node.js event loop', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick'],
      ['Node.js: Understanding process.nextTick()', 'https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick'],
      ['Node.js docs: process.nextTick() and queueMicrotask()', 'https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick']
    ],
    portal: {
      good: ['Sync first (executor, async function up to its first `await`), then every microtask first in, first out, including new ones (`then` is queued only on settling, so chains alternate), then one task. Order is fixed only within one task source; rAF waits for a drawing.', 'Node: nextTick before promises (in the first round of an ES module the other way round), `setImmediate` before a timer inside I/O, at the top level they race. Never rely on these orders in app code.'],
      code: { lang: 'js', tags: ['javascript', 'event-loop', 'microtasks', 'node'], src: "console.log('1');\nsetTimeout(() => { console.log('2'); Promise.resolve().then(() => console.log('3')); }, 0);\nnew Promise(done => { console.log('4'); done(); console.log('5'); })\n  .then(() => { console.log('6'); setTimeout(() => console.log('7'), 0); });\n(async () => { console.log('8'); await null; console.log('9'); })();\nconsole.log('10');\n// 1 4 5 8 10 | 6 9 | 2 3 | 7" }
    }
  });
})();
