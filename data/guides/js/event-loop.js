(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('event-loop', {
    schema: 3,
    id: 'event-loop',
    track: 'js',
    order: 10,
    level: 'Medium',
    title: 'What is the event loop?',
    concepts: ['async', 'performance', 'event-loop', 'microtasks'],
    verified: '2026-12-29',
    goal: 'After this guide you can say in which order JavaScript runs things, and why a page sometimes freezes.',
    ask: ['What is the difference between a **task** and a **microtask**, and when does each of them run?', 'When does the browser **draw** the page?', 'What does **`setTimeout(fn, 0)`** guarantee, and what does it not?', 'How do you keep a page **responsive** during heavy work?'],
    plain: 'JavaScript can do only one thing at a time. How can it then wait for timers, clicks and servers all at once?',
    start: {
      know: 'You know functions, `setTimeout`, promises and `await`.',
      need: 'Think of a list of things to do, and one worker. The worker takes one thing, finishes it completely, and takes the next one. This is already the event loop. The rest of the guide is about the **order**.'
    },
    words: [
      ['Main thread', 'The one worker in the browser. It runs your code and also draws the page.'], ['Call stack', 'The list of functions that are running at the moment.'], ['Task', 'One piece of work: a click, a timer, a script.'], ['Task queue', 'Where the tasks wait.'], ['Microtask', 'Small work that must be done directly afterwards, for example `.then`.'], ['Event loop', 'The rule by which the next piece of work is chosen.'], ['Frame', 'One picture on the screen. Usually 60 per second.'], ['Long task', 'A task that takes longer than 50 ms.'],
      ['Web API', 'A function of the browser and not of the language, such as setTimeout or fetch.'],
      ['Rendering opportunity', 'A moment at which the browser may draw.'],
      ['Idle time', 'The rest of a frame in which the browser has nothing to do.'],
      ['MutationObserver', 'Reports changes in the DOM, in a microtask.']
    ],
    big: [
      { figure: 'loop' },
      'The whole event loop is these three lines, again and again:',
      { ordered: ['Take **one** task and run it to the end.', 'Run **all** microtasks, also new ones that arise in the meantime.', 'Draw a new picture if it is time for one.'] },
      'Learn these three lines by heart. With them you can solve nearly every question about the order.'
    ],
    lesson: [
      {
        title: 'One worker, one thing at a time',
        body: [
          { word: ['Main thread', 'There is only one for your page.'] },
          { word: ['Call stack', 'If `a` calls `b`, then `b` lies on top of `a`. When `b` is finished, it is taken away.'] },
          'A function that has started always runs **to its end**. Nothing can come in between, no click and no timer.',
          { play: { id: 'block', title: 'Try it: the timer has to wait', wait: 400, js: "const start = performance.now();\nconst since = () => Math.floor((performance.now() - start) / 50) * 50;\n\nsetTimeout(() => console.log('timer after about', since(), 'ms'), 50);\n\nwhile (performance.now() - start < 200) {\n  // work without a pause for 200 ms\n}\nconsole.log('loop finished after about', since(), 'ms');", task: 'The timer was set to 50 ms. Why does it come only after 200 ms?' } },
          'During these 200 ms, the page does not react to anything. Exactly this is meant by "the page freezes".',
          { think: { q: 'Is it good or bad that nothing can come in between?', a: 'Both. Good: nobody changes your variables between two lines. Bad: you are responsible for not working for too long.' } },
          '**If there is only one worker, who counts the 50 ms?** Not JavaScript. The language itself has no timers, no network and no DOM. All of this comes from the program around it, the browser or Node:',
          { word: ['Web API', 'What the browser offers to your code: `setTimeout`, `fetch`, `addEventListener`, the DOM. The browser works on it outside of your thread.'] },
          { ordered: ['Your code calls `setTimeout(fn, 50)`. This only gives an order to the browser and takes no time.', 'The browser counts by itself, while your code goes on.', 'After 50 ms it puts `fn` into the queue. It never calls it in the middle of your code.', 'The event loop takes `fn` from the queue when your thread is free.'] },
          'With `fetch` it is the same: the browser loads in the background. Only the **reaction** to the answer runs on your one thread. This is how one worker can wait for many things at once.'
        ]
      },
      {
        title: 'Tasks wait in a queue',
        body: [
          { word: ['Task', 'A click, a timer that is due, a message from the network.'] },
          { word: ['Task queue', 'If something happens while the worker is busy, it is put at the end of the queue.'] },
          { play: { id: 'zero', title: 'Try it: setTimeout with 0', wait: 100, js: "console.log('1');\nsetTimeout(() => console.log('timer'), 0);\nconsole.log('2');", task: 'Why does "timer" come last, although the time is 0?' } },
          '`setTimeout(fn, 0)` does not mean "immediately". It means: "put `fn` into the queue". It runs only when the present task is finished.',
          { word: ['Event loop', 'It looks: is the call stack empty? Then it takes the next task.'] },
          { think: { q: 'You write `setTimeout(fn, 1000)`. Does `fn` run after exactly one second?', a: 'Not necessarily. After one second it goes into the queue. If something is just running, it waits. So 1000 is a minimum.' } }
        ]
      },
      {
        title: 'Microtasks go first',
        body: [
          { word: ['Microtask', 'The functions in `.then`, `.catch`, `.finally`, and everything after an `await`.'] },
          'They have a queue of their own, and this one is emptied **completely** before the next task gets a turn.',
          { play: { id: 'order', title: 'Try it: the classic interview question', wait: 100, js: "console.log('1');\n\nsetTimeout(() => console.log('2'), 0);\n\nPromise.resolve().then(() => console.log('3'));\n\nconsole.log('4');", task: 'First write down the order. Then run it.' } },
          { stepper: 'steps' },
          { think: { q: 'Why was it made like this? Why do promises not simply wait in the normal queue?', a: 'A promise belongs to what has just happened. It should be finished before the browser draws or handles a click. Otherwise you would see half-finished states.' } }
        ]
      },
      {
        title: 'await cuts a function in two',
        body: [
          'Up to the first `await`, an `async` function runs quite normally. Everything **after** it becomes a microtask.',
          { play: { id: 'await', title: 'Try it: what runs when?', wait: 100, js: "async function load() {\n  console.log('B');\n  await null;\n  console.log('D');\n}\n\nconsole.log('A');\nload();\nconsole.log('C');", task: 'Delete the word `await`. What changes in the order?' } },
          'So `async` does **not** mean "in the background". A heavy loop in an `async` function freezes the page exactly like any other one.',
          { demo: 0 },
          { think: { q: 'In which order: `await`, timer, normal code after the call?', a: 'First the normal code, then what stands after the `await` (microtask), then the timer (task).' } }
        ]
      },
      {
        title: 'When is the page drawn?',
        body: [
          { word: ['Frame', 'For 60 pictures per second there are 16.7 ms for each one.'] },
          'The browser draws only **between** two tasks, never in the middle of one. So this never shows "Loading":',
          { code: { label: 'you never see "Loading"', lang: 'js', src: "status.textContent = 'Loading…';\nheavyWork();              // 2 seconds\nstatus.textContent = 'Done';", notes: ['The text is changed, but nothing is drawn in between. The user sees 2 seconds of nothing and then "Done".'] } },
          'For movements there is `requestAnimationFrame(fn)`. The browser calls `fn` directly before the next drawing.',
          { figure: 'frame' },
          { think: { q: 'You make an endless chain of microtasks. Can the browser still draw?', a: 'No. It must first empty the microtask queue, and this never becomes empty. The page freezes, just as with an endless loop.' } },
          { word: ['Rendering opportunity', 'After a task, the browser asks: is it time for a new picture, and is there anything to see? Only then does it draw.'] },
          'So it does **not** draw after every task. If ten short tasks fit between two pictures, the user sees only the result of all ten. In a hidden tab there are no such moments at all, so `requestAnimationFrame` stops there.',
          'When the moment comes, the order is fixed:',
          { ordered: ['Events such as `scroll` and `resize` are reported.', 'All functions from `requestAnimationFrame` run.', 'The browser calculates style and layout.', '`ResizeObserver` reports new sizes.', 'The page is painted.'] },
          'This explains a well-known trick. To do something **after** the next picture, one `requestAnimationFrame` is not enough, because it runs before the painting. People write a `setTimeout` inside it.'
        ]
      },
      {
        title: 'Two more places for your code',
        body: [
          'You know tasks, microtasks and `requestAnimationFrame`. There are two more that you meet in real projects.',
          { word: ['Idle time', 'The picture is drawn, and the next one is not due yet. The browser has nothing to do for a few milliseconds.'] },
          { lines: { title: 'requestIdleCallback: work for the breaks', lang: 'js', rows: [
            ['requestIdleCallback(deadline => {', 'Call me when you have nothing to do.'],
            ['  while (deadline.timeRemaining() > 0 && jobs.length) {', 'How many milliseconds are left? Never more than 50.'],
            ['    jobs.shift()();', 'Take a small job from the list and run it.'],
            ['  }', 'The time is over, or the list is empty.'],
            ['}, { timeout: 2000 });', 'After 2 seconds at the latest, even if there was no break.']
          ] } },
          'Use it for things that nobody waits for: sending statistics or preparing the next page. Do not change the page in it, because the layout for this picture is already finished. And check first whether it exists: not every browser has it.',
          { word: ['MutationObserver', 'It watches a part of the DOM and tells you what has changed. Its function runs as a **microtask**.'] },
          'Why a microtask? You change ten things in a row. The observer is called once, with a list of all ten, directly after your code and before the page is drawn. You use it when you do not control who changes the page, for example with a script from another company.',
          { table: { title: 'Where does my code run?', head: ['Function', 'Runs'], rows: [['`Promise.then`, `queueMicrotask`, `MutationObserver`', 'Directly after the present code'], ['`requestAnimationFrame`', 'Before the next picture'], ['`setTimeout`, clicks, network', 'As a new task'], ['`requestIdleCallback`', 'When there is nothing else to do']] } },
          { think: { q: 'You want to save a draft before the page closes. Is `requestIdleCallback` right?', a: 'No. Perhaps the break never comes. It is only for work that may be lost or delayed.' } }
        ]
      },
      {
        title: 'Not freezing the page',
        body: [
          { word: ['Long task', 'From 50 ms on, users can begin to notice that a click hangs.'] },
          'There are three remedies. Try them in this order:',
          { ordered: ['**Do less.** Do you really need all 10,000 rows?', '**Do it elsewhere.** Pure calculation can go into a web worker, which is a second thread.', '**Cut it into pieces**, and let the browser breathe in between.'] },
          'For the third one you need a pause that is a new **task**. `await Promise.resolve()` does not help, because it is only a microtask:',
          { code: { label: 'working in pieces', lang: 'js', src: "const pause = () => globalThis.scheduler?.yield?.()\n  ?? new Promise(done => setTimeout(done, 0));\n\nasync function workThrough(list, doOne) {\n  let last = performance.now();\n  for (const item of list) {\n    doOne(item);\n    if (performance.now() - last > 40) {\n      await pause();               // now a click gets a turn\n      last = performance.now();\n    }\n  }\n}", notes: ['**`scheduler.yield()`** is made for exactly this. Safari does not have it, so there is `setTimeout` as a replacement.', '**40 ms** stays under the limit of 50.'] } },
          { demo: 1 },
          { think: { q: 'After the pause, the list could have changed. What do you do?', a: 'Work on a copy, or check after each pause whether the work is still wanted, for example with an `AbortSignal`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'There are several task queues', body: [
        'The browser may prefer a click to an old timer. So do not rely on the order between a click and a timer. Among timers with the same time, the order is kept.'
      ] },
      { title: 'Microtasks between two listeners', body: [
        'If a button has two listeners and a real person clicks, the microtasks run already after the first listener, because the call stack is empty there. With `button.click()` from a script they run only at the end.'
      ] },
      { title: 'At least 4 ms', body: [
        'If timers call each other again and again, the browser makes each one wait at least 4 ms after a few rounds. In hidden tabs it waits even longer, often a whole second.'
      ] },
      { title: 'How you measure it', body: [
        'In DevTools, tab Performance, long tasks have a red corner. For real users, INP tells you how long they waited after a click.'
      ] }
    ],
    walk: [
      'One question with everything in it. Solve it on paper, with two lists: tasks and microtasks:',
      { play: { id: 'big', title: 'The great order question', wait: 100, js: "console.log('1');\n\nsetTimeout(() => {\n  console.log('2');\n  Promise.resolve().then(() => console.log('3'));\n}, 0);\n\nsetTimeout(() => console.log('4'), 0);\n\nPromise.resolve()\n  .then(() => console.log('5'))\n  .then(() => console.log('6'));\n\nasync function f() {\n  console.log('7');\n  await null;\n  console.log('8');\n}\nf();\n\nconsole.log('9');", task: 'Write your order down first. Then run it and compare.' } },
      { lines: { title: 'The solution, step by step', lang: 'text', rows: [
        ['1  7  9', 'The script itself is the first task. `f` runs up to the `await`.'],
        ['5  8  6', 'All microtasks. 5 and 8 were already waiting. 6 is added only when 5 has run.'],
        ['2  3', 'The first timer is one task. After it, its microtask runs at once.'],
        ['4', 'Only now the second timer.']
      ] } },
      'The most frequent mistake is 2, 4, 3. But between two tasks, the microtasks are always emptied.'
    ],
    mistakes: [
      { wrong: '`setTimeout(fn, 0)` runs immediately.', right: 'It runs in a later task, after the present code and after all microtasks.' },
      { wrong: '`async` functions run in the background.', right: 'They run on the main thread. Only what stands after `await` comes later.' },
      { wrong: '`await Promise.resolve()` lets the page breathe.', right: 'No, that is a microtask. You need a new task.' },
      { wrong: 'The browser draws after every line that changes something.', right: 'It draws between tasks.' },
      { wrong: 'A timer with 1000 comes after exactly one second.', right: 'At the earliest after one second.' },
      { wrong: '`setTimeout` is part of the JavaScript language.', right: 'It comes from the browser or from Node. The language only knows promises and microtasks.' },
      { wrong: 'The browser draws after every task.', right: 'Only when it is time for a picture. Several tasks can fit in between.' }
    ],
    say: [
      'JavaScript in a page has one thread, and a function always runs to its end. When the call stack is empty, the event loop takes one task from the task queue, for example a click or a timer. After it, it empties the whole microtask queue, and then the browser may render.',
      'Microtasks are promise callbacks and everything after await. So a promise always comes before setTimeout with 0, and setTimeout is only a minimum.',
      'If a task takes too long, the page freezes. Then I do less, move calculations into a worker, or cut the work into pieces under 50 ms and pause with scheduler.yield or setTimeout.'
    ],
    follow: [
      ['What is the difference between `requestAnimationFrame` and `setTimeout`?', '`requestAnimationFrame` runs directly before the next drawing and stops in hidden tabs. So it is right for movements. `setTimeout` knows nothing about drawing.'],
      ['What is `queueMicrotask`?', 'It puts a function directly into the microtask queue, without a promise. You need it rarely, for example to combine several changes.'],
      ['Is Node.js the same?', 'Similar. There is no drawing, but there are several phases, and `process.nextTick` runs even before the promises.'],
      ['Why does a web worker help?', 'It has a thread of its own and an event loop of its own. In exchange it cannot touch the DOM and only sends messages.'],
      ['How can one thread wait for many things at once?', 'The waiting is done by the browser, outside of my thread. Only the reactions come into the queue and run one after the other.'],
      ['When does a `MutationObserver` run?', 'As a microtask: once for all changes, after the present code and before the page is drawn.'],
      ['What is `requestIdleCallback` for?', 'For unimportant work in the breaks of the browser. It tells me how much time is left. I need a replacement, because not every browser has it.']
    ],
    quiz: [
      ['What runs first: `setTimeout(fn, 0)` or `Promise.resolve().then(fn)`?', 'The promise.'],
      ['How many microtasks run after a task?', 'All of them, also new ones.'],
      ['When does the browser draw?', 'Between tasks, after the microtasks.'],
      ['What becomes of the code after `await`?', 'A microtask.'],
      ['From how many milliseconds on is a task "long"?', 'From 50 ms.'],
      ['Which pause lets a click in?', '`scheduler.yield()` or `setTimeout`.'],
      ['What runs first: `requestAnimationFrame` or the painting?', '`requestAnimationFrame`. It runs directly before.'],
      ['Who counts the time of a `setTimeout`?', 'The browser, not your JavaScript thread.']
    ],
    takeaways: [
      'One task, all microtasks, perhaps drawing. Then from the beginning.',
      'Promises before timers.',
      '`setTimeout` is a minimum, not a promise.',
      'Nothing can interrupt a running function.',
      'Cut long work with a new task, not with a microtask.',
      'The browser waits, and your thread only reacts.',
      'Before a picture: `requestAnimationFrame`, style, layout, paint. In the breaks: `requestIdleCallback`.'
    ],
    figures: [
      {
        id: 'loop', viewBox: '0 0 360 200', title: 'The event loop',
        desc: 'Three boxes in a circle: one task, all microtasks, draw. Arrows lead around.',
        caption: 'One, all, perhaps. Then again from the beginning.',
        svg: `${B(116, 8, 128, 58, 'f-blue', 'one task', 'click, timer')}${A('M248 44 L294 92')}${B(226, 96, 128, 58, 'f-yellow', 'all microtasks', 'then, await')}${A('M222 136 H142')}${B(8, 96, 130, 58, 'f-green', 'draw', 'if it is time')}${A('M66 92 L112 44')}${T(182, 184, 'and again', 'd-dim d-small d-mid')}`
      },
      {
        id: 'frame', viewBox: '0 0 360 150', title: 'Short tasks and a long one',
        desc: 'Above: short tasks with drawing in between. Below: one long task, no drawing in between, a click waits.',
        caption: 'Below, the click waits until the red box is finished.',
        svg: `${T(8, 18, 'short tasks', 'd-bold')}${[0, 1, 2, 3].map(i => B(8 + i * 88, 26, 50, 32, 'f-blue', 'task') + B(62 + i * 88, 26, 28, 32, 'f-green', '')).join('')}${T(8, 88, 'one long task', 'd-bold')}${B(8, 96, 290, 32, 'f-red', 'heavyWork()')}${B(302, 96, 28, 32, 'f-green', '')}${A('M120 148 V132')}${T(130, 146, 'click', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'steps', viewBox: '0 0 360 170', title: 'The four outputs, step by step',
        desc: 'Prints 1, puts the timer into the task queue, puts then into the microtask queue, prints 4, then 3, then 2.',
        svg: frames([
          ['"1" is printed. Both queues are empty.', `${T(8, 24, 'tasks', 'd-bold')}${B(100, 6, 250, 32, 'f-grey', '')}${T(8, 70, 'microtasks', 'd-bold')}${B(100, 52, 250, 32, 'f-grey', '')}${T(8, 126, 'output', 'd-bold')}${B(100, 104, 40, 36, 'f-green', '1')}`],
          ['setTimeout puts its function into the task queue.', `${T(8, 24, 'tasks', 'd-bold')}${B(100, 6, 90, 32, 'f-blue', 'print 2')}${T(8, 70, 'microtasks', 'd-bold')}${B(100, 52, 250, 32, 'f-grey', '')}${T(8, 126, 'output', 'd-bold')}${B(100, 104, 40, 36, 'f-green', '1')}`],
          ['then puts its function into the microtask queue. After that, "4" is printed.', `${T(8, 24, 'tasks', 'd-bold')}${B(100, 6, 90, 32, 'f-blue', 'print 2')}${T(8, 70, 'microtasks', 'd-bold')}${B(100, 52, 90, 32, 'f-yellow', 'print 3')}${T(8, 126, 'output', 'd-bold')}${B(100, 104, 40, 36, 'f-green', '1')}${B(146, 104, 40, 36, 'f-green', '4')}`],
          ['The script is finished. First the microtasks: "3".', `${T(8, 24, 'tasks', 'd-bold')}${B(100, 6, 90, 32, 'f-blue', 'print 2')}${T(8, 70, 'microtasks', 'd-bold')}${B(100, 52, 250, 32, 'f-grey', '')}${T(8, 126, 'output', 'd-bold')}${['1', '4', '3'].map((t, i) => B(100 + i * 46, 104, 40, 36, 'f-green', t)).join('')}`],
          ['Then the next task: "2".', `${T(8, 24, 'tasks', 'd-bold')}${B(100, 6, 250, 32, 'f-grey', '')}${T(8, 70, 'microtasks', 'd-bold')}${B(100, 52, 250, 32, 'f-grey', '')}${T(8, 126, 'output', 'd-bold')}${['1', '4', '3', '2'].map((t, i) => B(100 + i * 46, 104, 40, 36, 'f-green', t)).join('')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Task or microtask?',
        intro: 'Where does this function wait?',
        markup: `<div class="demo-stage"><code class="tm-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Runs now</button><button type="button" data-a="1">Microtask</button><button type="button" data-a="2">Task</button><button type="button" class="tm-n">Next</button></div><p class="demo-readout tm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), K = ['It runs now', 'Microtask', 'Task'];
          const Q = [['setTimeout(fn, 0)', 2, 'A timer always makes a new task.'], ['promise.then(fn)', 1, 'Promise callbacks are microtasks.'], ['the code after await', 1, 'await is a then in disguise.'], ['the code before the first await', 0, 'Up to there, an async function runs quite normally.'], ["button.addEventListener('click', fn), and somebody clicks", 2, 'A click is a task.'], ['queueMicrotask(fn)', 1, 'The name says it.'], ['new Promise(fn)', 0, 'Attention: this function runs immediately. Only then comes later.']];
          let at = 0;
          function draw() { G.put($('.tm-q'), Q[at][0]); G.put($('.tm-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.tm-r'), (+b.dataset.a === a ? 'Right. ' : K[a] + '. ') + w); });
          $('.tm-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The last question catches many people, also in interviews.'
      },
      {
        title: 'Freeze it, or work in pieces',
        intro: 'Both buttons do the same amount of work. Move the slider while it is running.',
        markup: `<div class="demo-controls"><button type="button" class="fz-a">All at once</button><button type="button" class="fz-b">In pieces</button><label>Move me <input type="range" class="fz-s"></label></div><div class="demo-stage"><div class="fz-w"><div class="fz-f"></div></div></div><p class="demo-readout fz-r" aria-live="polite"></p>`,
        css: '.fz-w{height:12px;border-radius:6px;background:var(--line);overflow:hidden}.fz-f{height:100%;background:var(--accent);transform-origin:left;transform:scaleX(0)}',
        js(root, G) {
          const $ = s => root.querySelector(s), spin = ms => { const e = performance.now() + ms; while (performance.now() < e); }; let t;
          const bar = x => { $('.fz-f').style.transform = 'scaleX(' + x + ')'; };
          $('.fz-a').addEventListener('click', () => { clearTimeout(t); bar(0); spin(1200); bar(1); G.put($('.fz-r'), 'One task of 1,200 ms. The slider did not move, and the bar jumped to the end.'); });
          $('.fz-b').addEventListener('click', () => { clearTimeout(t); let i = 0; G.put($('.fz-r'), 'Working in 40 pieces of 30 ms …'); (function step() { spin(30); bar(++i / 40); if (i < 40) t = setTimeout(step, 0); else G.put($('.fz-r'), '40 short tasks. Between them, the browser could draw and react to you.'); })(); });
          G.put($('.fz-r'), 'Press a button, and move the slider immediately.');
          return () => clearTimeout(t);
        },
        read: 'The second way even takes a little longer. But it feels faster, because the page reacts.'
      }
    ],
    prereqs: [['async-js', 'timers, promises and `await`'], ['dom-events', 'what a click does'], ['performance-basics', 'what INP measures']],
    related: ['predict-event-loop-output', 'promise-internals', 'inp-5000-filter-optimization', 'promise-combinators', 'stopwatch-laps'],
    staff: [
      'Treat every `await` as a place where data may change: snapshot the input and cancel old runs.',
      'Measure pieces in time and not in items, so that slow devices pause more often.',
      'Know that a loop with `scheduler.yield()` can hold back timers and messages in Chrome.',
      'Give the main thread a budget and an owner, and collect INP with the name of the element.'
    ],
    sources: [
      ['HTML Standard: event loops and the microtask checkpoint', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops'],
      ['HTML Standard: timers and the nesting level', 'https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers'],
      ['MDN: In depth, microtasks and the JavaScript runtime environment', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth'],
      ['MDN: Scheduler.yield()', 'https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield'],
      ['Web platform status: Scheduler API', 'https://webstatus.dev/features/scheduler'],
      ['web.dev: long tasks', 'https://web.dev/articles/optimize-long-tasks'],
      ['Chrome: timer throttling in hidden tabs', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['Node.js: event loop, timers and process.nextTick()', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick'],
      ['MDN: requestIdleCallback', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback'],
      ['MDN: MutationObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver']
    ],
    portal: { good: ['One task, then all microtasks, then a frame if one is due. The microtask checkpoint comes as soon as the call stack is empty.', '`setTimeout(fn, 0)` is only a minimum. Cut long work into pieces and pause with a task (`scheduler.yield()` or `setTimeout`), never with a microtask.'], code: { lang: 'js', tags: ['async', 'performance', 'event-loop'], src: 'const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));\nconst yieldToPage = () => globalThis.scheduler?.yield?.() ?? nextTask();' } },
  });
})();
