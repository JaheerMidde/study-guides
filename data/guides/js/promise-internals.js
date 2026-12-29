(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('promise-internals', {
    schema: 3,
    id: 'promise-internals',
    track: 'js',
    order: 25,
    level: 'Hard',
    title: 'Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections',
    concepts: ['javascript', 'promises', 'spec', 'async'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what happens inside a promise: why only the first result counts, why some things take a round longer, and where errors get lost.',
    ask: ['Is it about the **result** or about the **order**?', 'Is it a real promise or an object with a `then` method?', 'Browser or Node? Forgotten errors are treated differently there.', 'May I write a small version of a promise myself?'],
    plain: 'You use promises every day. Now the interviewer opens the box: "What is the difference between resolved and fulfilled? Why does `finally` not change the result? What happens to an error that nobody catches?"',
    start: {
      know: 'You have used `then`, `catch`, `await` and `Promise.all`.',
      need: 'A promise is a small box with a **state** and a list of functions that are waiting. We build one ourselves in this guide. After that most of the questions answer themselves.'
    },
    words: [
      ['Pending', 'No result yet.'], ['Fulfilled', 'Finished with a value.'], ['Rejected', 'Finished with an error.'], ['Settled', 'Fulfilled or rejected: it no longer changes.'], ['Resolved', 'The fate is decided. It may still be waiting for another promise.'], ['Thenable', 'Any object with a `then` method.'], ['Adoption', 'A promise takes over the result of another one.'], ['Combinator', '`all`, `allSettled`, `race`, `any`.'], ['AggregateError', 'One error that contains several.'], ['Unhandled rejection', 'An error that nobody has caught.'],
      ['Late handling', 'A catch that is added after the error has already been reported.']
    ],
    big: [
      { figure: 'states' },
      { ordered: ['Three states, and only one change.', 'Build a small promise.', 'Resolved is not the same as fulfilled.', 'Why taking over costs time.', 'What `finally` really does.', 'Errors that nobody catches.'] }
    ],
    lesson: [
      {
        title: 'Three states, one change',
        body: [
          { word: ['Pending', 'This is how each promise begins.'] },
          { word: ['Fulfilled', 'It has succeeded, and there is a value.'] },
          { word: ['Rejected', 'It has failed, and there is an error.'] },
          { word: ['Settled', 'One of these two. The change happens **exactly once**. After that nothing can change it.'] },
          { play: { id: 'once', title: 'Try it: the first one wins', js: "const p = new Promise((resolve, reject) => {\n  resolve('first');\n  resolve('second');          // ignored\n  reject(new Error('third')); // ignored as well\n  console.log('the function runs on nevertheless');\n});\n\np.then(value => console.log(value));\np.then(value => console.log(value, 'once more'));", task: 'Put a `return` after the first line. What is no longer printed?' } },
          'You can ask the same promise as often as you like. It keeps its result, and everybody receives the same.',
          { think: { q: 'What does this mean for a function with a time limit?', a: 'A timer and the real answer can run against each other. Whoever calls `resolve` or `reject` first wins, and the other one is ignored.' } }
        ]
      },
      {
        title: 'We build one',
        body: [
          'A promise needs a state, a value, and a list of those who are waiting. This is enough for the core:',
          { play: { id: 'tiny', title: 'A tiny promise', js: "class Tiny {\n  state = 'pending';\n  value = undefined;\n  waiting = [];\n\n  constructor(executor) {\n    executor(value => this.settle('fulfilled', value), error => this.settle('rejected', error));\n  }\n  settle(state, value) {\n    if (this.state !== 'pending') return;            // only once\n    this.state = state;\n    this.value = value;\n    this.waiting.forEach(run => queueMicrotask(run));\n  }\n  then(onValue, onError) {\n    return new Tiny((resolve, reject) => {            // a NEW promise\n      const run = () => {\n        const f = this.state === 'fulfilled' ? onValue : onError;\n        if (!f) return this.state === 'fulfilled' ? resolve(this.value) : reject(this.value);\n        try { resolve(f(this.value)); } catch (error) { reject(error); }\n      };\n      if (this.state === 'pending') this.waiting.push(run);\n      else queueMicrotask(run);\n    });\n  }\n}\n\nnew Tiny(done => done(2))\n  .then(n => n * 10)\n  .then(n => { throw new Error('at ' + n); })\n  .then(() => console.log('is skipped'))\n  .then(null, error => console.log('caught:', error.message));\nconsole.log('I come first');", task: 'Find the line because of which "is skipped" never appears.' } },
          { lines: { title: 'Three things you see here', lang: 'js', rows: [
            ["return new Tiny(…)", '`then` always gives a new promise. That is why one can chain.'],
            ['queueMicrotask(run)', 'Your function never runs at once, even if the value has long been there.'],
            ['if (!f) …', 'Without a suitable function the result wanders on. So an error falls through to the next `catch`.']
          ] } },
          { think: { q: 'Why does the function never run at once?', a: 'So that the order is always the same. Otherwise code would run sometimes before and sometimes after the following line, depending on whether the value was already there.' } }
        ]
      },
      {
        title: 'Resolved is not fulfilled',
        body: [
          { word: ['Resolved', 'What happens if you call `resolve` with **another promise**? Then its fate is decided: it follows the other one. But it does not have a result yet.'] },
          { word: ['Adoption', 'It takes over whatever comes out there. That may also be an error:'] },
          { play: { id: 'adopt', title: 'Try it: resolved, and nevertheless an error', js: "const other = new Promise((_, reject) => setTimeout(() => reject(new Error('no stock')), 100));\n\nconst p = new Promise(resolve => {\n  resolve(other);          // decided: follow this one\n  resolve('something');    // too late\n});\n\np.then(value => console.log('value', value), error => console.log('error:', error.message));", task: '`resolve` was called, not `reject`. Why does the error branch run?' } },
          { word: ['Thenable', 'This works not only with real promises but with every object that has a `then` method. That is why different libraries can work together.'] },
          { think: { q: 'What does one therefore say precisely: "The promise was resolved, so there is a value"?', a: 'Not correct. "Resolved" only means: nobody can change its fate any more. "Fulfilled" means: there is a value.' } }
        ]
      },
      {
        title: 'Why taking over costs time',
        body: [
          'If you return a normal value from a `then`, the next step runs in the next round. If you return a **promise**, it takes two rounds longer:',
          { play: { id: 'ticks', title: 'Try it: count the rounds', js: "Promise.resolve()\n  .then(() => Promise.resolve('promise'))\n  .then(v => console.log('result:', v));\n\nPromise.resolve()\n  .then(() => 'value')\n  .then(v => console.log('result:', v));\n\nlet chain = Promise.resolve();\nfor (let i = 1; i <= 5; i++) chain = chain.then(() => console.log('round', i));", task: 'In which round does each of the two results arrive?' } },
          { stepper: 'rounds' },
          'You practically never need this in everyday life, but it is often asked. And there is a useful consequence: `Promise.resolve(p)` gives back **the same** `p` if it is already a promise. `new Promise(r => r(p))` makes a new one and costs the detour.',
          { think: { q: '`return load()` or `return await load()` in an `async` function?', a: 'In a `try` you need `await`, otherwise its `catch` does not see the error. Outside it makes hardly any difference.' } }
        ]
      },
      {
        title: 'finally does not change anything, except…',
        body: [
          '`finally` is meant for clearing up. It receives **no** value, and what it returns is thrown away:',
          { play: { id: 'finally', title: 'Try it: three times finally', js: "const show = (name, p) => p.then(v => console.log(name, 'value:', v), e => console.log(name, 'error:', e.message));\n\nshow('1', Promise.resolve('booked').finally(() => 'something else'));\nshow('2', Promise.reject(new Error('no money')).finally(() => 'something else'));\nshow('3', Promise.reject(new Error('no money')).finally(() => { throw new Error('clearing up failed'); }));", task: 'In the third one the real error has disappeared. What does the customer read now?' } },
          'So there is one exception: if clearing up **itself** fails, this error replaces the original one. So put a `try` around risky things in there.',
          { think: { q: 'Does the chain wait if `finally` returns a promise?', a: 'Yes. It waits until this one is finished, and then goes on with the original result.' } }
        ]
      },
      {
        title: 'Several at once',
        body: [
          { word: ['Combinator', 'Choose by the question: what does a failure mean?'] },
          { table: { title: 'Four possibilities', head: ['', 'Finished when', 'With an empty list'], rows: [
            ['`all`', 'all have succeeded, or the first one fails', '`[]` at once'],
            ['`allSettled`', 'all are finished, never fails', '`[]` at once'],
            ['`race`', 'the first one is finished, no matter how', 'waits for ever'],
            ['`any`', 'the first one succeeds', 'fails at once']
          ] } },
          { word: ['AggregateError', 'If all fail with `any`, you receive one error with a list `errors` in it.'] },
          { demo: 0 },
          'None of them **stops** the others. With `race` the losers go on running. If you want to stop them, you need an `AbortController`.',
          { think: { q: 'With `all` one request fails. What happens to the results of the others?', a: 'They arrive, but nobody sees them. If you need them nevertheless, take `allSettled`.' } }
        ]
      },
      {
        title: 'Errors that nobody catches',
        body: [
          { word: ['Unhandled rejection', 'A promise fails, and nobody has a `catch` on it. The browser reports it in the console and as an event `unhandledrejection`. Node **ends the program**.'] },
          'Three places where this happens again and again:',
          { lines: { title: 'Lost errors', lang: 'js', rows: [
            ['sendStatistics(event);', 'Called without `await` and without `catch`.'],
            ['list.forEach(async item => { … });', '`forEach` waits for nobody.'],
            ["new Promise(() => { setTimeout(() => { throw … }); })", 'The error happens in the timer, outside the promise. It stays `pending` for ever.']
          ] } },
          'If you do not want to wait for something on purpose, add a `catch` right there: `sendStatistics(event).catch(report)`.',
          { demo: 1 },
          { think: { q: 'You start `const a = f(), b = g();` and write `await a; await b;`. What is wrong if `b` fails first?', a: 'While you are waiting for `a`, nobody is listening to `b`: unhandled. Better `await Promise.all([a, b])`.' } },
          '**Caught too late.** What if you add the `catch` a little later? The browser looks after each task: are there failed promises without a handler? It reports them. If somebody adds a handler afterwards, there is a second event.',
          { word: ['Late handling', 'First `unhandledrejection`, and later `rejectionhandled` for the same promise. The error was handled after all, but the alarm has already gone off.'] },
          { lines: { title: 'When is it too late?', lang: 'js', rows: [
            ['const p = load();', 'Fails quickly.'],
            ['await wait(1000);', 'During this second nobody is listening to `p`. **Alarm.** Node ends the program here.'],
            ['try { await p; } catch { … }', 'Comes too late.'],
            ['p.catch(() => {});', 'Remedy: directly after the first line. It marks `p` as "somebody looks after it". The later `await p` still throws.']
          ] } },
          'The last line looks like swallowing, but it is not: it creates a **new** promise and leaves `p` as it is. Still, better start `p` only when you wait for it, or give both to `Promise.all`.'
        ]
      }
    ],
    deeper: [
      { title: 'Why exactly two rounds?', body: [
        'The `then` of the returned promise is not called at once, but as a job of its own (first round). This `then` registers a function, which again runs as a job (second round). Only then is the outer promise finished.'
      ] },
      { title: 'With a foreign thenable', body: [
        'It needs only one round more, because its `then` may call back at once. A badly made one may call back twice: a real promise ignores the second call.'
      ] },
      { title: 'A class of your own from Promise', body: [
        'You can write `class Task extends Promise`. Then something surprising happens: `then` does not return a normal promise, but again a `Task`. `Task.resolve` and `Task.all` do the same.',
        'Why? `then` looks at `this.constructor` and creates its new promise with it. So your constructor is called at **every** step of a chain, with an executor as its only argument. If it expects something else, such as a name, it breaks.',
        '`await` and `async` do not care: an `async` function always returns a normal promise. So subclasses bring many surprises and little use. Better write a class that **contains** a promise.'
      ] },
      { title: '`Promise.withResolvers()`', body: [
        'Gives you `promise`, `resolve` and `reject` as three variables. Handy if the result comes from an event outside.'
      ] },
      { title: '`Promise.try(f)`', body: [
        'Calls `f` at once and makes a promise out of everything: a value, a promise, or an error that is thrown at once.'
      ] }
    ],
    walk: [
      'What you can build with this knowledge: a time limit that really stops, and does not lose any error.',
      { play: { id: 'limit', title: 'withLimit', js: "async function withLimit(work, ms) {\n  const controller = new AbortController();\n  const { promise: tooLate, reject } = Promise.withResolvers();\n  const timer = setTimeout(() => {\n    const error = new Error('Too slow (' + ms + ' ms)');\n    reject(error);\n    controller.abort(error);               // stop the loser as well\n  }, ms);\n\n  try {\n    return await Promise.race([work(controller.signal), tooLate]);\n  } finally {\n    clearTimeout(timer);                   // runs in every case, changes nothing\n  }\n}\n\nconst slow = signal => new Promise((resolve, reject) => {\n  const t = setTimeout(() => resolve('answer'), 200);\n  signal.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); });\n});\n\nwithLimit(slow, 500).then(console.log);\nwithLimit(slow, 50).catch(error => console.log(error.message));", task: 'Which of the rules from this guide are in these lines? Look for at least four.' } },
      { lines: { title: 'The rules in it', lang: 'js', rows: [
        ['Promise.race([…])', 'The first one to finish counts.'],
        ['controller.abort(error)', '`race` stops nobody, so we do it ourselves.'],
        ['return await', '`await` in the `try`, so that `finally` waits for the end.'],
        ['clearTimeout(timer)', 'In `finally`: with success and with an error. The result stays the same.']
      ] } }
    ],
    mistakes: [
      { wrong: '"Resolved and fulfilled are the same."', right: 'A resolved one can still be waiting, and also fail.' },
      { wrong: '`new Promise(r => r(p))` around a promise.', right: '`Promise.resolve(p)`, or simply `p`.' },
      { wrong: '"`finally` can change the result."', right: 'Only by throwing an error.' },
      { wrong: '"`race` cancels the slower ones."', right: 'They go on running.' },
      { wrong: 'Calling something async without `await` and without `catch`.', right: 'One of the two, always.' },
      { wrong: 'Starting a promise, waiting for something else, and adding the `catch` afterwards.', right: 'The alarm comes in between. Attach the handler at once, or use `Promise.all`.' }
    ],
    say: [
      'A promise has a state, a value and a list of waiting functions. It changes exactly once, so the first call of `resolve` or `reject` wins.',
      'Resolved is not the same as fulfilled. If I resolve with another promise, mine follows it, and can still fail.',
      '`finally` passes the original result on, unless it throws itself. Then its error hides the real one.',
      'And I leave no rejection without a handler: in Node it ends the program, in the browser it disappears in the console.'
    ],
    follow: [
      ['Can one cancel a promise?', 'No. It is only the box for the result. One stops the **work**, with an `AbortSignal`, and the promise then fails with this reason.'],
      ['Why does `then` always return a new promise?', 'Because each step may have a result of its own. The first promise is already finished and can no longer change.'],
      ['How do you test that no error is lost?', 'In the tests listen for `unhandledrejection`, and let the test fail then. Vitest does this by itself.'],
      ['Why does `race([])` not throw?', 'It waits for the first one to finish, and there is none. The standard has left it like this. One should catch the empty list oneself.'],
      ['What is the event `rejectionhandled`?', 'It comes when a failed promise that was already reported gets a handler after all. A monitoring tool can then take the report back.'],
      ['What happens if you extend `Promise`?', '`then` creates its new promises with the constructor of the class. So each step gives an instance of my class, and the constructor must accept an executor.']
    ],
    quiz: [
      ['What happens at a second `resolve`?', 'Nothing. The first one counts.'],
      ['What does "resolved" mean?', 'The fate is decided, but perhaps there is no result yet.'],
      ['What does `then` return?', 'A new promise.'],
      ['When does `finally` change the result?', 'When it throws, or returns a promise that fails.'],
      ['What does `Promise.any([])` do?', 'It fails at once.'],
      ['What does Node do with an unhandled rejection?', 'It ends the program.'],
      ['A promise fails, and the `catch` is added one second later. Is there an alarm?', 'Yes, `unhandledrejection` at once, and `rejectionhandled` afterwards. Node would already have ended.']
    ],
    takeaways: [
      'One change, then never again.',
      'Resolved can still be waiting.',
      '`then` gives a new promise and never runs at once.',
      '`finally` clears up and passes on.',
      'No promise without somebody who listens.',
      'Attach the handler at once. A late one does not prevent the alarm.'
    ],
    figures: [
      {
        id: 'states', viewBox: '0 0 360 190', title: 'The three states',
        desc: 'pending goes to fulfilled with a value or to rejected with an error. Resolved with another promise: still pending, follows the other.',
        caption: 'The dashed box is the special case: decided, but not finished yet.',
        svg: `${B(8, 60, 110, 56, 'f-grey', 'pending', 'no result')}${A('M118 78 L228 40')}${A('M118 98 L228 136')}${B(232, 10, 120, 56, 'f-green', 'fulfilled', 'value')}${B(232, 112, 120, 56, 'f-red', 'rejected', 'error')}${B(8, 136, 170, 48, 'f-yellow d-dash', 'follows another', 'also pending')}`
      }
    ],
    steppers: [
      {
        id: 'rounds', viewBox: '0 0 360 170', title: 'Three jobs instead of one',
        desc: 'Round 1: function returns a promise. Round 2: its then is called. Round 3: its value is there, outer promise is fulfilled. Round 4: next then runs.',
        svg: frames([[1, 'Round 1: your function returns a promise. The outer one must now follow it.'], [2, 'Round 2: a job of its own calls the then of the returned promise.'], [3, 'Round 3: the answer arrives. Only now is the outer promise fulfilled.'], [4, 'Round 4: the next then runs. With a normal value it would have been its turn in round 2.']].map(([n, t]) => [t, `${['return p', 'p.then()', 'answer', 'next'].map((s, i) => B(4 + i * 90, 34, 82, 48, i + 1 === n ? 'f-yellow' : i + 1 < n ? 'f-blue' : 'f-grey d-dash', s) + T(45 + i * 90, 22, 'round ' + (i + 1), 'd-dim d-small d-mid')).join('')}${T(180, 126, 'normal value: next then in round 2', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Four combinators, three promises',
        intro: 'A is finished after 1 second, B after 2, C after 3. Which of them fail?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fc-x"> A fails</label><label><input type="checkbox" class="fc-x"> B fails</label><label><input type="checkbox" class="fc-x"> C fails</label></div><div class="demo-stage"><p>all: <b class="fc-0"></b></p><p>allSettled: <b class="fc-1"></b></p><p>race: <b class="fc-2"></b></p><p>any: <b class="fc-3"></b></p></div><p class="demo-readout fc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), X = [...root.querySelectorAll('.fc-x')], N = 'ABC';
          function draw() { const f = X.map(x => x.checked), bad = f.indexOf(true), good = f.indexOf(false); G.put($('.fc-0'), bad < 0 ? 'values A, B, C after 3 s' : 'error of ' + N[bad] + ' after ' + (bad + 1) + ' s'); G.put($('.fc-1'), 'three entries after 3 s'); G.put($('.fc-2'), (f[0] ? 'error' : 'value') + ' of A after 1 s'); G.put($('.fc-3'), good < 0 ? 'AggregateError after 3 s' : 'value of ' + N[good] + ' after ' + (good + 1) + ' s'); G.put($('.fc-r'), f.filter(Boolean).length + ' of 3 fail.'); }
          for (const x of X) x.addEventListener('change', draw); draw();
        },
        read: 'Let only A fail, and compare `race` with `any`.'
      },
      {
        title: 'Is the error caught?',
        intro: 'load() fails after a moment. Who notices it?',
        markup: `<div class="demo-stage"><code class="ec-q"></code></div><div class="demo-controls"><button type="button" data-a="0">It is caught</button><button type="button" data-a="1">It is lost</button><button type="button" class="ec-n">Next</button></div><p class="demo-readout ec-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['try { load(); } catch (e) { show(e); }', 1, 'Without await the try is over long before the error comes.'], ['try { await load(); } catch (e) { show(e); }', 0, 'await brings the error into the try.'], ['try { return load(); } catch (e) { show(e); }', 1, 'Lost for this catch: the promise is handed on to the caller, and only they can catch it.'], ['load().then(use).catch(show);', 0, 'The error falls through to the catch.'], ['load().then(use, show);', 0, 'The error of load is caught. One from use would be lost.'], ['items.forEach(async i => { await load(i); });', 1, 'forEach throws the promises away.']]; let at = 0;
          function draw() { G.put($('.ec-q'), Q[at][0]); G.put($('.ec-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ec-r'), (+b.dataset.a === a ? 'Right. ' : 'Not quite. ') + w); });
          $('.ec-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The third case is the reason why `return await` belongs in a `try`.'
      }
    ],
    prereqs: [['promise-combinators', 'what `all`, `allSettled`, `race` and `any` do'], ['predict-event-loop-output', 'how microtasks are worked off'], ['async-errors-boundaries', 'how errors travel through async code']],
    related: ['async-errors-boundaries', 'cancellation-abort-backpressure', 'predict-event-loop-output', 'promise-combinators', 'async-await-waterfalls'],
    staff: [
      'Never let behaviour depend on microtask turn counts; await what must come first.',
      'Keep cleanup unable to throw, and keep the original error with its cause chain.',
      'Wrap old callback APIs once, with settle-once semantics and a timeout.',
      'Keep Node\'s crash on unhandled rejections, log them with context, and fix each at its source.'
    ],
    sources: [
      ['ECMAScript specification: Promise objects', 'https://tc39.es/ecma262/#sec-promise-objects'],
      ['ECMAScript specification: NewPromiseResolveThenableJob', 'https://tc39.es/ecma262/#sec-newpromiseresolvethenablejob'],
      ['MDN: Promise.prototype.finally()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally'],
      ['MDN: Promise.any()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any'],
      ['HTML Standard: unhandled promise rejections', 'https://html.spec.whatwg.org/multipage/webappapis.html#unhandled-promise-rejections'],
      ['Node.js docs: --unhandled-rejections', 'https://nodejs.org/api/cli.html#--unhandled-rejectionsmode'],
      ['V8 blog: Faster async functions and promises', 'https://v8.dev/blog/fast-async'],
      ['MDN: Window: rejectionhandled event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/rejectionhandled_event']
    ],
    portal: {
      good: ['A promise settles once. Resolved is not fulfilled: resolving with a thenable adopts it, and it can still reject. Returning a native promise from a callback costs two extra microtask rounds, a foreign thenable one. `Promise.resolve(p)` returns `p` itself.', '`finally` passes the result on unless it throws or rejects. `race([])` waits for ever, `any([])` rejects at once, and none of them stops the losers. Node ends the program on an unhandled rejection.'],
      code: { lang: 'js', tags: ['javascript', 'promises', 'spec', 'async'], src: "async function withLimit(work, ms) {\n  const controller = new AbortController();\n  const { promise: tooLate, reject } = Promise.withResolvers();\n  const timer = setTimeout(() => {\n    const error = new Error(`Too slow (${ms} ms)`);\n    reject(error);\n    controller.abort(error);                    // race stops nobody, so we do it\n  }, ms);\n  try {\n    return await Promise.race([work(controller.signal), tooLate]);\n  } finally {\n    clearTimeout(timer);                        // clears up, does not change the result\n  }\n}" }
    }
  });
})();
