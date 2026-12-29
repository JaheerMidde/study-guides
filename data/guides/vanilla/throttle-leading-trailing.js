(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('throttle-leading-trailing', {
    schema: 3,
    id: 'throttle-leading-trailing',
    track: 'vanilla',
    order: 2,
    level: 'Medium',
    title: 'Throttle (leading / trailing, cancel)',
    concepts: ['async', 'performance', 'closures'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a throttle from nothing in the interview, in four small steps, and test it.',
    ask: ['Write `throttle(fn, wait)`, so that `fn` runs **at most once in each period** of `wait` milliseconds.', 'Add the options **`leading`** and **`trailing`**. Which value is lost without the trailing edge?', 'Add **`cancel()`**. May the next call run at once after it?', 'How would you **test** it?'],
    plain: 'The browser reports scrolling many times per second. How do you react only a few times, without missing the end?',
    start: {
      know: 'You know debounce: it waits until it is quiet. And you know that a function remembers variables (closure).',
      need: 'Throttle is different: it keeps running **while** something is happening, but at a fixed rhythm.'
    },
    words: [
      ['Throttle', 'Limits how often a function runs.'], ['Window', 'The period after a run in which no second run may happen.'], ['Leading edge', 'The run at the beginning of a window.'], ['Trailing edge', 'The run at the end of a window.'], ['Time stamp', 'The moment at which something happened, as a number.'], ['Remaining time', 'How long the window still lasts.'], ['cancel', 'Forget the waiting call.']
    ],
    big: [
      { figure: 'line' },
      { table: { title: 'Throttle or debounce?', head: ['Question', 'Take'], rows: [['Do I want to react **while** it is happening?', 'throttle: scrolling, dragging, a slider'], ['Do I want to react only **afterwards**?', 'debounce: search, checking an input']] } }
    ],
    lesson: [
      {
        title: 'The shortest version',
        body: [
          'First a number, so that you see why this is needed. Most screens draw 60 pictures per second. So one picture may take 1000 / 60, which is about **16 milliseconds**. In this time your code has to run, and the browser has to calculate and paint the page.',
          'The browser reports scrolling up to once per picture. If your function needs 30 milliseconds each time, it does not fit in. Pictures are left out, and scrolling jerks. With `wait = 100` your function runs only 10 times per second, and most pictures stay free.',
          { word: ['Throttle', 'The question at each call: "Was the last run long enough ago?"'] },
          { word: ['Time stamp', 'So we remember the time of the last run.'] },
          { play: { id: 'short', title: 'Try it: four lines', wait: 500, js: "function throttle(fn, wait) {\n  let lastRun = -Infinity;\n  return function (...args) {\n    if (performance.now() - lastRun < wait) return;\n    lastRun = performance.now();\n    fn.apply(this, args);\n  };\n}\n\nconst move = throttle(x => console.log('draw at', x), 100);\nlet x = 0;\nconst timer = setInterval(() => {\n  move(++x);\n  if (x === 9) { clearInterval(timer); console.log('the last value was', x); }\n}, 30);", task: 'Compare the last drawn value with the last value. What is wrong?' } },
          { lines: { title: 'Two small things', lang: 'js', rows: [
            ['-Infinity', '"Infinitely long ago": so the very first call always runs.'],
            ['performance.now()', 'A clock that only runs forward. `Date.now()` can jump if the clock is set.']
          ] } },
          { think: { q: 'Why is `lastRun = 0` a mistake here?', a: '`performance.now()` counts from the opening of the page. A call within the first 100 ms would be refused.' } },
          { lines: { title: 'Line by line', lang: 'js', rows: [
            ['function throttle(fn, wait) {', 'Takes your function and the length of the period.'],
            ['  let lastRun = -Infinity;', 'Lives in the closure. So each throttled function has a memory of its own.'],
            ['  return function (...args) {', '**This** function is called on each event. `...args` collects everything it is given.'],
            ['    if (performance.now() - lastRun < wait) return;', 'Too early: leave, without doing anything.'],
            ['    lastRun = performance.now();', 'Remember the time of this run.'],
            ['    fn.apply(this, args);', 'Call your function, with the same `this` and the same values.'],
            ['  };', 'The end of the inner function.'],
            ['}', 'The end.']
          ] } },
          '**A mistake when using it:** `window.addEventListener(\'scroll\', () => throttle(draw, 100))`. This makes a **new** throttled function at each event, and never calls it. Create it **once**, outside, and register the finished function.'
        ]
      },
      {
        title: 'Do not lose the last value',
        body: [
          'In the example, the last position was lost. The display then shows a wrong place until someone scrolls again.',
          { word: ['Window', 'It begins with a run and lasts `wait` milliseconds.'] },
          { word: ['Trailing edge', 'A call that comes too early is not thrown away. It waits until the window is over.'] },
          { word: ['Remaining time', 'How long must it wait? Not `wait`, but only the **rest**: `lastRun + wait - now`.'] },
          { figure: 'rest' },
          { think: { q: 'The last run was at 200, `wait` is 100, now it is 240. When may the waiting call run?', a: 'At 300, so in 60 ms. If you waited 100 ms again, it would run only at 340.' } }
        ]
      },
      {
        title: 'Only one timer, always the newest value',
        body: [
          'During one window many calls come. All of them share **one** timer. Only the arguments are replaced each time:',
          { stepper: 'win' },
          { play: { id: 'trail', title: 'Try it: with the trailing edge', wait: 600, js: "function throttle(fn, wait) {\n  let lastRun = -Infinity;\n  let timer, args, self;\n\n  function run() {\n    const a = args, s = self;\n    timer = args = self = undefined;\n    lastRun = performance.now();\n    fn.apply(s, a);\n  }\n\n  return function (...list) {\n    args = list;\n    self = this;\n    if (timer !== undefined) return;\n    const rest = lastRun + wait - performance.now();\n    if (rest <= 0) run();\n    else timer = setTimeout(run, rest);\n  };\n}\n\nconst move = throttle(x => console.log('draw at', x), 100);\nlet x = 0;\nconst timer = setInterval(() => {\n  move(++x);\n  if (x === 9) { clearInterval(timer); console.log('the last value was', x); }\n}, 30);", task: 'Now the last value is drawn. Which line makes sure that it is the **newest** one?' } },
          { think: { q: 'Why must you not clear the timer and set it again at each call?', a: 'That would be debounce. As long as calls keep coming, it would never run.' } }
        ]
      },
      {
        title: 'Switch the edges on and off',
        body: [
          { word: ['Leading edge', 'With `leading: false`, the first call does not run at once either. It waits until the end of a window.'] },
          { table: { title: 'What do you want?', head: ['Setting', 'Good for'], rows: [['both on (default)', 'scrolling, slider: at once, and the end is right'], ['only leading', 'a button: the first click counts, the rest is ignored'], ['only trailing', 'saving: not at once, but regularly']] } },
          { lines: { title: 'What changes in the code', lang: 'js', rows: [
            ['if (rest <= 0 && leading) run();', 'Run at once only if this is wanted.'],
            ['else if (trailing) timer = …', 'Wait only if this is wanted.'],
            ['rest > 0 ? rest : wait', 'Without leading, the first call waits for a whole window.']
          ] } },
          { demo: 0 },
          { think: { q: 'What happens with `leading: false` and `trailing: false`?', a: 'The function would never run. Better throw an error, so that someone notices.' } }
        ]
      },
      {
        title: 'How long should wait be?',
        body: [
          'In the interview this is a good question to ask yourself aloud. The number depends on **who** has to notice something:',
          { table: { title: 'Useful starting values', head: ['Situation', '`wait`', 'Why'], rows: [
            ['Something moves with the finger', '`requestAnimationFrame`', 'Must be new in each picture'],
            ['A display, such as "40 % read"', '100 ms', 'Up to here it feels immediate'],
            ['Saving while typing', '1000 to 5000 ms', 'Nobody looks at it. A lost second does no harm.'],
            ['Sending a position to a server', 'what the server allows', 'Ten requests per second and visitor add up']
          ] } },
          'Calculate the last row once: 1000 visitors with `wait = 100` are 10,000 requests per second. With `wait = 2000` they are 500. So this small number decides about the size of your server.',
          { think: { q: 'The function needs 80 ms and `wait` is 100. What is wrong?', a: 'The page is busy for 80 of 100 ms. Throttle limits only **how often**, not how long. Here you have to make the function itself faster, or move it to a worker.' } }
        ]
      },
      {
        title: 'cancel, and errors in fn',
        body: [
          { word: ['cancel', 'The view is closed, and a call is still waiting. It must not run any more.'] },
          'Should the next call be allowed to run at once after `cancel`? This is a **decision**. If the limit protects a server, keep `lastRun`. Otherwise you could go around the limit with `cancel`.',
          'And look at `run` again: we tidy up **before** `fn` is called. This helps in two cases:',
          { ordered: ['`fn` calls the throttled function itself. The new call simply waits for the next window.', '`fn` throws an error. The state is already clean, and the next call works.'] },
          { think: { q: 'What would happen with an error if you tidied up only after `fn`?', a: '`timer` would keep its old value. Then every later call would think that a timer is running, and nothing would ever run again.' } }
        ]
      },
      {
        title: 'Test it',
        body: [
          'Do not test with real time. It is slow, and a computer under load is sometimes late. Use fake timers, and compare a list of **time and value**:',
          { lines: { title: 'throttle.test.js', lang: 'js', rows: [
            ['test(\'first, middle and last value\', () => {', 'One test for the three important moments.'],
            ['  vi.useFakeTimers();', 'Use a clock that we turn ourselves.'],
            ['  const runs = [];', 'Here we collect when it ran, and with which value.'],
            ['  const start = performance.now();', 'The time at the beginning.'],
            ['  const move = throttle(x => runs.push([performance.now() - start, x]), 100);', 'The function under test. It notes the elapsed time and the value.'],
            ['  for (let x = 0; x < 9; x++) {', 'Nine calls, with the values 0 to 8.'],
            ['    move(x);', 'The call.'],
            ['    vi.advanceTimersByTime(30);', '30 milliseconds pass after each one.'],
            ['  }', ''],
            ['  vi.runAllTimers();', 'Let the last waiting timer run.'],
            ['  expect(runs).toEqual([[0, 0], [100, 3], [200, 6], [300, 8]]);', 'Expected: once at once, then every 100 milliseconds with the newest value, and the last value at the end.'],
            ['});', '']
          ] } },
          'Read the expected list: the distances are 100 each, and the last value 8 is there. If one of the two were missing, we would see it at once.',
          { think: { q: 'Name two more tests.', a: 'One single call runs exactly once. After `cancel`, a waiting call no longer runs. Also: `this` and several arguments arrive.' } }
        ]
      }
    ],
    deeper: [
      { title: 'setInterval instead?', body: [
        'An interval runs even if nothing happens, and it does not start at once. You would have to switch it on and off. So `setTimeout` is simpler.'
      ] },
      { title: 'requestAnimationFrame', body: [
        'If you only want to **draw**, take `requestAnimationFrame`. It runs just before the next picture, mostly 60 times per second. For requests that is far too often.'
      ] },
      { title: 'It does not protect the server', body: [
        'Your throttle counts only in one tab. Two tabs send twice as much. The server needs its own limit, and answers with status 429 if there are too many.'
      ] },
      { title: 'Often you need no throttle', body: [
        'For "is this element visible?" there is the `IntersectionObserver`, and for sticky headers there is `position: sticky`. Both work without any scroll listener.'
      ] }
    ],
    walk: [
      'The complete version with options and `cancel`:',
      { play: { id: 'full', title: 'The complete throttle', wait: 700, js: "function throttle(fn, wait, { leading = true, trailing = true } = {}) {\n  if (!leading && !trailing) throw new Error('Switch on at least one edge');\n  let lastRun = -Infinity;\n  let timer, args, self;\n\n  function run() {\n    const a = args, s = self;\n    timer = args = self = undefined;\n    lastRun = performance.now();\n    fn.apply(s, a);\n  }\n\n  function throttled(...list) {\n    const rest = lastRun + wait - performance.now();\n    if (rest > 0 && !trailing) return;\n    args = list;\n    self = this;\n    if (timer !== undefined) return;\n    if (rest <= 0 && leading) run();\n    else timer = setTimeout(run, rest > 0 ? rest : wait);\n  }\n\n  throttled.cancel = () => {\n    clearTimeout(timer);\n    timer = args = self = undefined;\n  };\n  return throttled;\n}\n\nfunction series(name, options) {\n  const values = [];\n  const f = throttle(x => values.push(x), 100, options);\n  let x = 0;\n  const t = setInterval(() => { f(++x); if (x === 9) clearInterval(t); }, 30);\n  setTimeout(() => console.log(name, values.join(' ')), 480);\n}\nseries('both:    ', {});\nseries('leading: ', { trailing: false });\nseries('trailing:', { leading: false });", task: 'Which series does not begin with 1, and which one does not end with 9?' } },
      'In a component, call `cancel` when the listener is removed. Otherwise a last run may come for a view that is already gone.',
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Clearing the timer at each call.', right: 'That is debounce. In throttle the timer keeps running.' },
      { wrong: 'Throwing away calls that come too early.', right: 'Then the last value is missing. Let it wait until the end of the window.' },
      { wrong: 'Waiting for a full `wait` again.', right: 'Only for the rest: `lastRun + wait - now`.' },
      { wrong: 'Keeping the first waiting value.', right: 'Overwrite it. The newest one counts.' },
      { wrong: 'The server is protected by my throttle.', right: 'It counts only in one tab. The server needs its own limit.' },
      { wrong: 'Calling `throttle(…)` inside the listener.', right: 'Create it once outside. Otherwise each event gets a new memory, and nothing is limited.' }
    ],
    say: [
      'First I ask: should the first call run at once, and must the last value arrive? For scrolling and sliders both are true.',
      'I remember the time of the last run. A call that comes too early stores its arguments and sets one timer for the remaining time. Later calls only replace the arguments.',
      'I tidy up before I call the function, so that errors and nested calls do no harm. Cancel removes the waiting call, but keeps the time of the last run. I test with fake timers and compare time and value.'
    ],
    follow: [
      ['Can you build throttle out of debounce?', 'Yes, with a `maxWait` that is equal to `wait`. If only throttle is asked for, this version is easier to explain.'],
      ['How would you add `flush`?', 'If something is waiting, clear the timer and call `run` at once. This breaks the limit once, so use it only when leaving the page.'],
      ['Should it return the result of `fn`?', 'Better not. For waiting calls it would be an old result.'],
      ['What is `passive: true` for scroll listeners?', 'You promise not to call `preventDefault`. For touch and wheel events, the browser can then scroll without waiting for you.'],
      ['How do you choose `wait`?', 'By who has to notice it. About 100 ms for a display, whole seconds for saving, and for requests I calculate visitors times calls per second.']
    ],
    quiz: [
      ['What does throttle ask at each call?', 'Was the last run long enough ago?'],
      ['Which value is lost without the trailing edge?', 'The last one.'],
      ['Last run 500, `wait` 200, now 550. How long does the call wait?', '150 ms.'],
      ['How many timers are there at most at the same time?', 'One.'],
      ['Why `-Infinity` at the beginning?', 'So that the first call always runs.'],
      ['Why tidy up before `fn`?', 'So that an error or a nested call does not damage the state.'],
      ['How much time is there for one picture at 60 pictures per second?', 'About 16 milliseconds, for everything together.']
    ],
    takeaways: [
      'Debounce waits for quiet, throttle keeps a rhythm.',
      'Wait for the rest of the window, not for a whole one.',
      'One timer, and always the newest arguments.',
      'Tidy up first, then call `fn`.',
      'The server needs its own limit.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 160', title: 'Many calls, few runs',
        desc: 'Nine calls close together. Throttle runs at the first, then every 100 ms, and at the end with the last value.',
        caption: 'Above: calls. Below: runs, with the value they get.',
        svg: `${T(8, 34, 'calls', 'd-bold')}${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<circle class="f-grey" cx="${64 + i * 28}" cy="29" r="9"/>${T(64 + i * 28, 33, '' + i, 'd-small d-mid')}`).join('')}${T(8, 100, 'runs', 'd-bold')}${[[92, 1], [185, 4], [278, 7], [342, 9]].map(([x, n]) => `<circle class="f-green" cx="${x}" cy="95" r="13"/>${T(x, 100, '' + n, 'd-bold d-mid')}`).join('')}${L('M92 122 H185')}${T(138, 140, 'wait', 'd-dim d-small d-mid')}${L('M92 116 V128')}${L('M185 116 V128')}`
      },
      {
        id: 'rest', viewBox: '0 0 360 130', title: 'Only the rest',
        desc: 'A run at 200, a call at 240. The window ends at 300, so 60 ms remain.',
        caption: 'The call at 240 waits 60 ms, not 100.',
        svg: `${B(30, 34, 120, 40, 'f-grey', 'already over')}${B(150, 34, 180, 40, 'f-yellow', 'rest: 60 ms')}${T(30, 98, '200', 'd-bold d-mid')}${T(150, 98, '240', 'd-bold d-mid')}${T(330, 98, '300', 'd-bold d-mid')}${T(30, 116, 'run', 'd-dim d-small d-mid')}${T(150, 116, 'call', 'd-dim d-small d-mid')}${T(330, 116, 'run', 'd-dim d-small d-mid')}${T(180, 20, 'one window: 100 ms', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'win', viewBox: '0 0 360 130', title: 'One window with three calls',
        desc: 'Call A runs. Call B sets a timer. Call C replaces the value. At the end C runs.',
        svg: frames([
          ['Time 0: call A. Nothing has run for a long time, so A runs at once.', `${B(8, 20, 104, 48, 'f-green', 'A', 'runs')}${B(128, 20, 104, 48, 'f-grey', 'timer', 'none')}${B(248, 20, 104, 48, 'f-grey', 'waiting', 'nothing')}`],
          ['Time 40: call B is too early. The timer is set for the remaining 60 ms.', `${B(8, 20, 104, 48, 'f-grey', 'A', 'has run')}${B(128, 20, 104, 48, 'f-yellow', 'timer', 'at 100')}${B(248, 20, 104, 48, 'f-blue', 'waiting', 'B')}`],
          ['Time 80: call C. The timer stays as it is. Only the waiting value changes.', `${B(8, 20, 104, 48, 'f-grey', 'A', 'has run')}${B(128, 20, 104, 48, 'f-yellow', 'timer', 'at 100')}${B(248, 20, 104, 48, 'f-blue', 'waiting', 'C')}`],
          ['Time 100: the timer rings. C runs, and a new window begins.', `${B(8, 20, 104, 48, 'f-green', 'C', 'runs')}${B(128, 20, 104, 48, 'f-grey', 'timer', 'none')}${B(248, 20, 104, 48, 'f-grey', 'waiting', 'nothing')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Move the slider',
        intro: 'The display below follows at most twice per second.',
        markup: `<div class="demo-controls"><label>Value <input type="range" class="th-i" min="0" max="100" value="0"></label><label><input type="checkbox" class="th-t" checked> trailing</label></div><div class="demo-stage"><p>Slider: <b class="th-a">0</b></p><p>Display: <b class="th-b">0</b></p><p>Calls <b class="th-c">0</b>, runs <b class="th-d">0</b></p></div><p class="demo-readout th-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let last = -Infinity, t, v, c = 0, r = 0;
          const run = () => { t = undefined; last = performance.now(); r++; $('.th-b').textContent = v; $('.th-d').textContent = r; G.put($('.th-r'), $('.th-a').textContent === String(v) ? 'The display is right.' : 'The display is behind.'); };
          $('.th-i').addEventListener('input', () => { const x = $('.th-i').value; $('.th-a').textContent = x; $('.th-c').textContent = ++c; const rest = last + 500 - performance.now(); if (rest > 0 && !$('.th-t').checked) { G.put($('.th-r'), 'This value was thrown away. The display is wrong now.'); return; } v = x; if (t !== undefined) return; if (rest <= 0) run(); else t = setTimeout(run, rest); });
          G.put($('.th-r'), 'Move quickly, then stop suddenly.');
          return () => clearTimeout(t);
        },
        read: 'Switch trailing off, move quickly and stop. The display often keeps a wrong value.'
      },
      {
        title: 'Throttle, debounce or something else?',
        intro: 'What fits best?',
        markup: `<div class="demo-stage"><b class="tq-q"></b></div><div class="demo-controls"><button type="button" data-a="throttle">throttle</button><button type="button" data-a="debounce">debounce</button><button type="button" data-a="other">Something else</button><button type="button" class="tq-n">Next</button></div><p class="demo-readout tq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Show the reading progress while scrolling', 'throttle', 'It should follow while the user is scrolling.'], ['Search after typing', 'debounce', 'Only the finished word is interesting.'], ['Load more when the end of the list is visible', 'other', 'An IntersectionObserver does this without a scroll listener.'], ['Send the position of a dragged card to colleagues', 'throttle', 'Regularly, and at the end the right position.'], ['Check whether a user name is free', 'debounce', 'Ask when the user has stopped typing.'], ['Prevent a form from being sent twice', 'other', 'Disable the button until the answer is there.']]; let at = 0;
          function draw() { G.put($('.tq-q'), Q[at][0]); G.put($('.tq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.tq-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'There is something better. ') + Q[at][2]));
          $('.tq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: during it, or afterwards?'
      }
    ],
    prereqs: [['debounce', 'the neighbour that waits for quiet'], ['closures', 'why the function remembers the last run'], ['this-rules', 'why we pass on `this`']],
    related: ['debounce-throttle-full', 'debounce', 'event-loop', 'closures', 'cancellation-abort-backpressure', 'custom-hooks-debounce-fetch'],
    staff: [
      'Give the receiving side its own limit, and handle status 429 with `Retry-After` in the client.',
      'Run your version beside a library on random calls, and be able to explain every difference.',
      'Derive the wait from the measured time of one message, and watch the age of the values that arrive.',
      'If the time per message varies, send the newest value when the last answer has come.'
    ],
    sources: [
      ['MDN Glossary: Throttle', 'https://developer.mozilla.org/en-US/docs/Glossary/Throttle'],
      ['MDN: setTimeout, delays and their limits', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: 429 Too Many Requests', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429'],
      ['es-toolkit Docs: throttle', 'https://es-toolkit.dev/reference/function/throttle.html'],
      ['Node.js Docs: mocking in the test runner', 'https://nodejs.org/api/test.html#mocking']
    ],
    portal: { good: ['Compute `left = lastRun + wait - now`. If it is 0 or less, run at once. If not, store the latest arguments and set one timer for the rest, so the last value always arrives.', 'Tidy up before calling `fn`, let `cancel` drop the waiting call but keep `lastRun`, and remember that the server still needs its own rate limit.'], code: { lang: 'js', tags: ['async', 'performance', 'closures'], src: 'const left = lastRun + wait - performance.now();\nif (left > 0 && !trailing) return;\nargs = list;\nself = this;\nif (left <= 0 && leading) run();\nelse timer ??= setTimeout(run, left > 0 ? Math.ceil(left) : wait);' } },
  });
})();
