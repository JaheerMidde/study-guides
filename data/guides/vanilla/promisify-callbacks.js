(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('promisify-callbacks', {
    schema: 3,
    id: 'promisify-callbacks',
    track: 'vanilla',
    order: 14,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Write promisify: from callbacks to promises',
    concepts: ['javascript', 'promises', 'callbacks', 'polyfill', 'coding round'],
    build: { time: '20 min', needs: ['`promisify(fn)` returns a function that returns a promise', 'The error of the callback rejects the promise', '`this` and all arguments are passed on', 'Several result values are not lost'], hints: ['Return a normal `function (...args)`. Inside, return `new Promise(…)`.', 'Call the original function with all arguments, and add your own callback at the end.', 'In the callback: `error ? reject(error) : resolve(value)`.'] },
    goal: 'After this guide you can turn any function with a callback into one that returns a promise, and name the cases in which this does not work.',
    ask: ['What is the **convention** for callbacks in Node?', 'How do you add your own callback at the **end** of the arguments?', 'What about **`this`**?', 'Which functions **cannot** be converted in this way?'],
    plain: 'Old functions take a callback: "call me when you are finished". Newer code uses `await`. How do I write one helper that translates every old function into a new one?',
    start: {
      know: 'You know callbacks, `new Promise`, and the rest parameter.',
      need: 'The helper is a function that returns a function, and this one returns a promise. Keep these three layers apart, and the task has only six lines.'
    },
    words: [
      ['Callback', 'A function that you give to another one, so that it is called later.'], ['Error-first callback', 'The Node convention: the callback gets `(error, value)`. Without an error, the first one is `null`.'], ['Callback hell', 'Callbacks within callbacks, so that the code grows to the right and each level needs its own error handling.'], ['Wrapper', 'A function that calls another one and changes something around it.'], ['Higher-order function', 'A function that takes or returns a function.'], ['Event', 'Something that can happen many times, for example a click. A promise can report only one result.'],
      ['Executor', 'The function that you hand to `new Promise`. It runs at once.']
    ],
    big: [
      { figure: 'layers' },
      { lines: { title: 'Before and after', lang: 'js', rows: [
        ["readFile('a.txt', (error, text) => { … });", 'The old way. The result exists only inside the callback.'],
        ["const text = await readFileAsync('a.txt');", 'The new way. Errors are caught with `try` and `catch`, like all others.']
      ] } }
    ],
    lesson: [
      {
        title: 'The convention',
        body: [
        { word: ['Callback', 'It is called exactly once, when the work is finished or has failed.'] },
        { word: ['Error-first callback', 'The error stands in the first place, so that nobody forgets it. This fixed form is what makes one general helper possible.'] },
        { word: ['Callback hell', 'Three steps one after the other mean three levels, and each level has its own `if (error)`.'] },
        { play: { id: 'hell', title: 'Try it: two steps with callbacks', wait: 300, task: 'Add a third step by hand. How far to the right does the code go?', js: 'function getUser(id, callback) {\n  setTimeout(() => id > 0 ? callback(null, { id, name: \'Asha\' }) : callback(new Error(\'bad id\')), 10);\n}\nfunction getOrders(user, callback) {\n  setTimeout(() => callback(null, [user.name + \' 1\', user.name + \' 2\']), 10);\n}\ngetUser(1, (error, user) => {\n  if (error) return console.log(error.message);\n  getOrders(user, (error, orders) => {\n    if (error) return console.log(error.message);\n    console.log(orders);\n  });\n});' } },
        { think: { q: 'Why does `throw` in a callback not reach the `try` around `getUser`?', a: 'The callback runs later, in a new task. The `try` block was left long ago, and its frame is no longer on the call stack. So the error goes to the global error handler. With promises, it becomes a rejection that `await` throws at the right place.' } }
        ]
      },
      {
        title: 'By hand first',
        body: [
        'Convert one function without a helper. Then you see which parts are always the same.',
        { lines: { title: 'getUser as a promise', lang: 'js', rows: [
          ['function getUserAsync(id) {', 'The same argument, but no callback.'],
          ['  return new Promise((resolve, reject) => {', 'The promise that the caller gets at once.'],
          ['    getUser(id, (error, user) => {', 'Call the old function with **our** callback.'],
          ['      if (error) reject(error);', 'Translate the error into a rejection.'],
          ['      else resolve(user);', 'Translate the value into a fulfilment.']
        ] } },
        { think: { q: 'Which parts depend on `getUser`?', a: 'Only its name and its arguments. Everything else would be the same for any function. So these two become variable: the function is a parameter of the helper, and the arguments are collected with `...args`.' } }
        ]
      },
      {
        title: 'What happens, and in which order?',
        body: [
          'Beginners often think that the code inside `new Promise(…)` runs later. It does not. Let us look at the order:',
          { play: { id: 'order', title: 'Try it: what runs when?', task: 'Move `resolve` out of the `setTimeout`. Which line moves up?', js: "function getUser(id, callback) {\n  console.log('2 getUser is called');\n  setTimeout(() => { console.log('4 the answer is here'); callback(null, { id, name: 'Asha' }); }, 20);\n}\nconsole.log('1 before new Promise');\nconst promise = new Promise((resolve, reject) => {\n  getUser(1, (error, user) => (error ? reject(error) : resolve(user)));\n});\nconsole.log('3 after new Promise');\npromise.then(user => console.log('5 then:', user.name));" } },
          { word: ['Executor', 'The function inside `new Promise((resolve, reject) => …)`. It runs **immediately**, before `new Promise` returns. Only the functions in `then` run later.'] },
          'Three rules follow from this, and they answer most follow-up questions:',
          { list: ['An error that is thrown **directly** in the executor becomes a rejection. The promise catches it.', 'An error that is thrown in the **callback** does not. By then the executor finished long ago, and nobody is listening. Call `reject` there.', 'Only the **first** call of `resolve` or `reject` counts. All later ones are ignored without a word.'] },
          { play: { id: 'thrown', title: 'Try it: two places for an error', task: 'What would you change so that the second error arrives as well?', js: "const run = fn => new Promise(fn).then(v => 'value ' + v, e => 'caught: ' + e.message);\n(async () => {\n  console.log(await run(() => { throw new Error('directly in the executor'); }));\n  console.log(await run((resolve, reject) => setTimeout(() => {\n    try { throw new Error('later, in the callback'); } catch (e) { reject(e); }      // without this try: uncaught!\n  }, 5)));\n  console.log(await run((resolve, reject) => { resolve('first'); resolve('second'); reject(new Error('third')); }));\n})();" } },
          { think: { q: 'Is `new Promise(async (resolve, reject) => { … })` a good idea?', a: 'No. If the async function throws an error, its own promise is rejected, and nobody sees it. The outer promise then waits for ever. If you already have promises, you do not need `new Promise` at all.' } }
        ]
      },
      {
        title: 'The general helper',
        body: [
        { word: ['Higher-order function', '`promisify` takes a function and returns a new one. It runs nothing itself.'] },
        { word: ['Wrapper', 'The returned function has the same arguments as the original, without the callback.'] },
        { play: { id: 'helper', title: 'Try it: promisify', wait: 300, task: 'Call `getUserAsync(-1)` in a `try` block, and print the message of the error.', js: 'function promisify(fn) {\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      fn.call(this, ...args, (error, value) => {\n        if (error) reject(error);\n        else resolve(value);\n      });\n    });\n  };\n}\n\nfunction getUser(id, callback) {\n  setTimeout(() => id > 0 ? callback(null, { id, name: \'Asha\' }) : callback(new Error(\'bad id\')), 10);\n}\nconst getUserAsync = promisify(getUser);\n(async () => {\n  const user = await getUserAsync(1);\n  console.log(user.name);\n  await getUserAsync(-1).catch(e => console.log(e.message));\n})();' } },
        { think: { q: 'Where does the returned function get its `this`, and why does the arrow function matter?', a: 'The outer one is a normal `function`, so it gets `this` from its call. The two arrow functions inside have no `this` of their own and use the same one. So `fn.call(this, …)` passes it on, and a method keeps its object.' } }
        ]
      },
      {
        title: 'Methods and lost objects',
        body: [
        '`promisify(db.query)` reads the function out of the object. If you call the result alone, `this` is missing.',
        { lines: { title: 'Two ways to keep the object', lang: 'js', rows: [
          ['db.queryAsync = promisify(db.query);', 'Store it on the object, and call it as `db.queryAsync(…)`. The dot sets `this`.'],
          ['const query = promisify(db.query.bind(db));', 'Or fix `this` before. Then the function can be called alone.']
        ] } },
        { think: { q: 'What do you see if you forget it?', a: 'A `TypeError` such as "Cannot read properties of undefined". It is thrown inside the executor of the promise. A promise turns such an error into a rejection, so it arrives in your `catch`, and not where you called `promisify`.' } }
        ]
      },
      {
        title: 'Where it does not fit',
        body: [
        { word: ['Event', 'A promise is settled once. `setInterval`, a click listener or a WebSocket report many times, so only the first report would arrive.'] },
        { table: { title: 'What does not follow the convention?', head: ['Function', 'Problem', 'Solution'], rows: [['`setTimeout(fn, ms)`', 'the callback stands first', 'write `wait(ms)` by hand'], ['`navigator.geolocation.getCurrentPosition(ok, no)`', 'two callbacks', 'by hand: `new Promise((ok, no) => …)`'], ['a callback with several values', 'a promise holds one value', 'resolve with an array or an object'], ['`addEventListener`', 'many calls', 'keep events, or an async iterator']] } },
        { stepper: 'once' },
        { think: { q: 'How do you write `wait(ms)`?', a: '`const wait = ms => new Promise(resolve => setTimeout(resolve, ms));`. It cannot fail, so `reject` is not needed. You use it in nearly every coding round.' } }
        ]
      },
      {
        title: 'What about cancelling?',
        body: [
          'With callbacks you could often cancel: `const id = setTimeout(…)`, then `clearTimeout(id)`. After promisifying, only the promise is left. Where has the `id` gone?',
          'A promise cannot be cancelled. It stands for a **result** and not for the work. So you have to hand in a way to stop the work from outside. For this there is the `AbortSignal`:',
          { lines: { title: 'wait, with a way to stop', lang: 'js', rows: [
            ['function wait(ms, { signal } = {}) {', 'The signal is optional.'],
            ['  return new Promise((resolve, reject) => {', 'A normal promise.'],
            ['    if (signal?.aborted) return reject(signal.reason);', 'It was already cancelled before we began.'],
            ['    const id = setTimeout(() => {', 'Start the work.'],
            ["      signal?.removeEventListener('abort', stop);", 'Finished: nobody has to listen any more.'],
            ['      resolve();', 'Keep the promise.'],
            ['    }, ms);', 'How long the work takes.'],
            ['    function stop() { clearTimeout(id); reject(signal.reason); }', 'Cancelled: stop the work **and** settle the promise.'],
            ["    signal?.addEventListener('abort', stop, { once: true });", 'Wait for the cancelling.'],
            ['  });', 'The end of `return new Promise((resolve, reject) =>`.'],
            ['}', 'The end of `function wait(ms, { signal } = {})`.']
          ] } },
          'Both lines in `stop` are important. If you only clear the timer, the promise never settles, and an `await` waits for ever. If you only reject, the timer keeps running for nothing.',
          { play: { id: 'cancel', title: 'Try it: cancel in time', task: 'Cancel after 80 ms instead of 10. What is printed then?', js: "function wait(ms, { signal } = {}) {\n  return new Promise((resolve, reject) => {\n    const id = setTimeout(() => resolve('done after ' + ms), ms);\n    signal?.addEventListener('abort', () => { clearTimeout(id); reject(signal.reason); }, { once: true });\n  });\n}\nconst controller = new AbortController();\nwait(50, { signal: controller.signal }).then(console.log, e => console.log('stopped:', e.name));\nsetTimeout(() => controller.abort(), 10);" } },
          '`fetch` takes the same signal. So one controller can stop a timer, a request and an event listener together.',
          { think: { q: 'Your general `promisify` knows nothing about cancelling. Do you extend it?', a: 'Rather not. It cannot know how each function is stopped. Write the few functions that need it by hand, as with `wait`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Several values', body: [
        'Some callbacks get more than one value: `(error, stdout, stderr)`. Our helper would lose the third one. A variant collects them: `(error, ...values) => resolve(values.length > 1 ? values : values[0])`. The return type then depends on the call, so an explicit option such as `{ multi: true }` is clearer.'
      ] },
      { title: 'The built-in version', body: [
        'Node has `util.promisify`. A function can provide its own version under the key `util.promisify.custom`. `setTimeout` does so. Many Node modules also have a ready promise version, for example `node:fs/promises`, so that you need no helper there.'
      ] },
      { title: 'The other direction', body: [
        'Sometimes an old library expects a callback, and you have an async function. `callbackify` calls it and passes on the result: `fn(...args).then(v => cb(null, v), cb)`. Call the callback outside the promise chain, for example in `queueMicrotask`. Otherwise an error thrown in the callback becomes a rejection that nobody handles.'
      ] },
      { title: 'Callbacks that come twice', body: [
        'A badly written function may call its callback twice, for example once with an error and once with a value. With plain callbacks, your code would run twice. A promise ignores the second call. So promisifying also makes such code safer.'
      ] }
    ],
    walk: [
      'The complete helper with the option for several values:',
      { code: { label: 'promisify.js', lang: 'js', src: 'export function promisify(fn, { multi = false } = {}) {\n  if (typeof fn !== \'function\') throw new TypeError(\'promisify needs a function\');\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      fn.call(this, ...args, (error, ...values) => {\n        if (error) reject(error);\n        else resolve(multi ? values : values[0]);\n      });\n    });\n  };\n}', notes: ['**The check at the top** reports a wrong call where it happens, and not later in a promise.', '**`...args`, then the callback:** the convention says that the callback is the last argument.', '**`if (error)`**: every truthy first argument counts as an error. Node does the same.', '**`fn.call(this, …)`** passes on the `this` of the returned function.'] } },
      { play: { id: 'own', title: 'Write it yourself', wait: 400, task: 'Write `promisify`. Test 3 checks `this`, test 4 checks an error that is thrown at once.', js: 'function promisify(fn) {\n  return async () => undefined;\n}\n\nconst add = (a, b, cb) => setTimeout(cb, 5, null, a + b);\nconst bad = cb => setTimeout(cb, 5, new Error(\'no\'));\nconst shop = { rate: 2, price(n, cb) { cb(null, n * this.rate); } };\nconst broken = () => { throw new Error(\'at once\'); };\nconst tests = [\n  async () => (await promisify(add)(2, 3)) === 5,\n  async () => promisify(bad)().then(() => false, e => e.message === \'no\'),\n  async () => { shop.priceAsync = promisify(shop.price); return (await shop.priceAsync(4)) === 8; },\n  async () => promisify(broken)().then(() => false, e => e.message === \'at once\')\n];\n(async () => {\n  for (const [i, t] of tests.entries()) console.log(i + 1, (await t().catch(() => false)) ? \'ok\' : \'not yet\');\n})();', solution: 'function promisify(fn) {\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      fn.call(this, ...args, (error, value) => error ? reject(error) : resolve(value));\n    });\n  };\n}\n\nconst add = (a, b, cb) => setTimeout(cb, 5, null, a + b);\nconst bad = cb => setTimeout(cb, 5, new Error(\'no\'));\nconst shop = { rate: 2, price(n, cb) { cb(null, n * this.rate); } };\nconst broken = () => { throw new Error(\'at once\'); };\nconst tests = [\n  async () => (await promisify(add)(2, 3)) === 5,\n  async () => promisify(bad)().then(() => false, e => e.message === \'no\'),\n  async () => { shop.priceAsync = promisify(shop.price); return (await shop.priceAsync(4)) === 8; },\n  async () => promisify(broken)().then(() => false, e => e.message === \'at once\')\n];\n(async () => {\n  for (const [i, t] of tests.entries()) console.log(i + 1, (await t().catch(() => false)) ? \'ok\' : \'not yet\');\n})();' } }
    ],
    mistakes: [
      { wrong: 'Calling `fn` inside `promisify` itself.', right: 'Return a function. The work starts only when this one is called.' },
      { wrong: 'An arrow function as the returned function.', right: 'A normal `function`, so that methods keep their `this`.' },
      { wrong: 'Resolving with the error: `resolve(error || value)`.', right: 'An error calls `reject`.' },
      { wrong: 'Promisifying something that reports many times.', right: 'Keep a listener, or use an async iterator.' },
      { wrong: 'Throwing an error in the callback inside `new Promise`.', right: 'Nobody catches it there. Call `reject(error)`.' }
    ],
    say: [
      'Promisify is a higher-order function. It takes a function with an error-first callback as its last argument, and returns a wrapper that returns a promise.',
      'The wrapper collects the arguments, calls the original with the same this, and appends its own callback. An error rejects the promise, a value resolves it.',
      'It fits only functions that report once and follow the convention. For setTimeout or geolocation I write the promise by hand, and for events a promise is the wrong tool.'
    ],
    follow: [
      ['How would you type it in TypeScript?', 'With a generic for the arguments and one for the value: `<A extends unknown[], T>(fn: (...args: [...A, (error: Error | null, value: T) => void]) => void) => (...args: A) => Promise<T>`. Overloads of the original function get lost, only the last one is seen.'],
      ['What happens if the callback is never called?', 'The promise stays pending for ever, and so does the `await`. A race with a timeout protects against this.'],
      ['Why not simply make the function `async`?', '`async` does not wait for a callback. The function would return at once, with `undefined`. Something has to connect the callback with a promise, and that is `new Promise`.'],
      ['How do you wait for an event once?', '`new Promise(resolve => element.addEventListener("load", resolve, { once: true }))`. For an image there is also `img.decode()`, which returns a promise itself.'],
      ['When does the code inside `new Promise` run?', 'At once, before `new Promise` returns. Only the functions in `then` run later, as microtasks.'],
      ['How do you cancel a promisified function?', 'A promise itself cannot be cancelled. I hand in an `AbortSignal`: on abort I stop the work and reject the promise.']
    ],
    quiz: [
      ['What is the first argument of a Node callback?', 'The error, or `null`.'],
      ['Where does promisify put its own callback?', 'Behind all other arguments.'],
      ['How many times can a promise report a result?', 'Once.'],
      ['Why does the wrapper use `fn.call(this, …)`?', 'So that a method keeps its object.'],
      ['Can `setTimeout` be promisified with the general helper?', 'No. Its callback stands in the first place.'],
      ['`resolve(1); reject(new Error())`: what happens?', 'The promise is fulfilled with 1. The second call is ignored.']
    ],
    takeaways: [
      'A function that returns a function that returns a promise.',
      'Error first: `reject`. Value: `resolve`.',
      'Pass on `this` and all arguments.',
      'One report only: no events.',
      'Write `wait(ms)` from memory.'
    ],
    figures: [
      { id: 'layers', viewBox: '0 0 360 190', title: 'Three layers', desc: 'promisify takes fn and returns a wrapper; the wrapper returns a promise; our callback settles it.', caption: 'The outer layer runs once. The middle one runs at each call. The inner one runs when the work is done.',
        svg: `${B(4, 4, 352, 182, 'f-grey')}${T(180, 26, 'promisify(fn)', 'd-bold d-mid')}${B(24, 38, 312, 136, 'f-blue')}${T(180, 60, 'function (...args)', 'd-bold d-mid')}${B(44, 72, 272, 90, 'f-green')}${T(180, 94, 'new Promise', 'd-bold d-mid')}${B(56, 106, 118, 44, 'f-yellow', 'fn(...args, cb)')}${A('M176 128 H192')}${B(196, 106, 108, 44, 'f-yellow', 'resolve', 'or reject')}` }
    ],
    steppers: [
      { id: 'once', viewBox: '0 0 360 120', title: 'A promise and an event', desc: 'First click resolves the promise, later clicks are ignored by it, a listener hears all.',
        svg: frames([[0, 'Nothing has happened yet. The promise is pending.'], [1, 'The first click settles the promise.'], [3, 'More clicks follow. The listener hears them, the promise does not report them any more.']].map(([n, t]) => [t, `${T(8, 34, 'listener', 'd-bold')}${T(8, 88, 'promise', 'd-bold')}${[0, 1, 2].map(i => B(100 + i * 86, 12, 76, 34, i < n ? 'f-green' : 'f-grey', i < n ? 'click ' + (i + 1) : '')).join('')}${B(100, 66, 76, 34, n ? 'f-green' : 'f-yellow', n ? 'click 1' : 'pending')}${n > 1 ? B(186, 66, 162, 34, 'f-grey d-dash', 'ignored') : ''}`])) }
    ],
    demos: [],
    prereqs: [['promise-internals', 'how a promise is settled'], ['closures', 'functions that return functions'], ['call-apply-bind-polyfills', 'passing on `this`']],
    related: ['promise-any-race-polyfills', 'promise-internals', 'curry-compose-pipe', 'async-errors-boundaries'],
    staff: ['Look for a promise version of the library before you write a wrapper.', 'Wrap at the border of your code, so that the inside uses only promises.', 'Add a timeout if you do not trust the function to call back.'],
    sources: [
      ['Node.js: util.promisify', 'https://nodejs.org/api/util.html#utilpromisifyoriginal'],
      ['MDN: Promise() constructor', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise'],
      ['MDN: Using promises, creating a promise around an old callback API', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises']
    ],
    portal: { good: ['A higher-order function: collect the arguments, call the original with the same `this` and append an error-first callback that rejects or resolves.', 'Works only for functions that report once and take the callback last. `setTimeout`, geolocation and events need something else.'], code: { lang: 'js', tags: ['promises', 'callbacks'], src: 'function promisify(fn) {\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      fn.call(this, ...args, (error, value) => error ? reject(error) : resolve(value));\n    });\n  };\n}\nconst wait = ms => new Promise(resolve => setTimeout(resolve, ms));' } }
  });
})();
