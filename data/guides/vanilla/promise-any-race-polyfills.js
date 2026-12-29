(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('promise-any-race-polyfills', {
    schema: 3,
    id: 'promise-any-race-polyfills',
    track: 'vanilla',
    order: 13,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Write Promise.any, Promise.race and a timeout yourself',
    concepts: ['javascript', 'promises', 'polyfill', 'timeout', 'coding round'],
    build: { time: '30 min', needs: ['`race` settles like the first promise that settles', '`any` fulfils with the first success', '`any` rejects with an `AggregateError` if all fail, in the right order', '`withTimeout` rejects after a time and clears its timer'], hints: ['A promise can be settled only once. So several callbacks may call `resolve`, and only the first call counts.', 'For `any`, count the failures and store each reason at its own index.', 'For the timeout, race the work against a promise that rejects in a `setTimeout`. Clear the timer in `finally`.'] },
    goal: 'After this guide you can write `Promise.race`, `Promise.any` and a request with a timeout, and choose the right one of the four combinators.',
    ask: ['What is the difference between the first promise that **settles** and the first that **succeeds**?', 'What does each one do with an **empty** list?', 'How do you collect the **reasons** if all fail?', 'What happens to the promises that **lost**?'],
    plain: 'Several requests run at the same time, and I need only one of them. Either the first answer of any kind, or the first good one. How are these two functions built?',
    start: {
      know: 'You know promises, `then`, and how `Promise.all` works.',
      need: 'Everything rests on one property: a promise is settled **once**. All later calls of `resolve` or `reject` are ignored. So nobody has to check who was first.'
    },
    words: [
      ['Combinator', 'A function that makes one promise out of several.'], ['Settled', 'Fulfilled or rejected. It is final.'], ['Iterable', 'Something that `for...of` can walk through: an array, a `Set`, a generator.'], ['Promise.resolve', 'Turns any value into a promise. A promise is returned as it is.'], ['AggregateError', 'An error that holds a list of errors in its property `errors`.'], ['Timeout', 'A limit in time, after which we stop waiting.'], ['AbortController', 'An object with which you can cancel a request that is running.'],
      ['Unhandled rejection', 'A promise fails, and nobody has registered a handler for it.']
    ],
    big: [
      { table: { title: 'The four combinators', head: ['Function', 'Fulfils when', 'Rejects when', 'Empty list'], rows: [['`all`', 'all are fulfilled', 'the first one rejects', '`[]`, at once'], ['`allSettled`', 'all are settled', 'never', '`[]`, at once'], ['`race`', 'the first settled one is fulfilled', 'the first settled one is rejected', 'waits for ever'], ['`any`', 'the first one is fulfilled', 'all are rejected', 'rejects at once']] } },
      { stepper: 'three' }
    ],
    lesson: [
      {
        title: 'race: the first one decides',
        body: [
        { word: ['Combinator', 'It creates a new promise and passes the results of the others on to it.'] },
        { word: ['Settled', 'If ten promises call `resolve` of the same new promise, only the first call has an effect.'] },
        { word: ['Promise.resolve', 'The list may also contain normal values such as 5. `Promise.resolve(5)` makes a fulfilled promise out of it, so that `then` exists.'] },
        { lines: { title: 'race', lang: 'js', rows: [
          ['function race(iterable) {', 'One argument: the list.'],
          ['  return new Promise((resolve, reject) => {', 'The new promise. Its two functions are given to everybody.'],
          ['    for (const item of iterable) {', 'Go through the list. Nothing is awaited here.'],
          ['      Promise.resolve(item).then(resolve, reject);', 'Anyone who is settled first calls one of the two functions. The others come too late.']
        ] } },
        { play: { id: 'race', title: 'Try it: race', wait: 500, task: 'Give the second one 10 ms. What is printed? And what if the list is empty?', js: 'const race = iterable => new Promise((resolve, reject) => {\n  for (const item of iterable) Promise.resolve(item).then(resolve, reject);\n});\nconst wait = (ms, value) => new Promise(r => setTimeout(r, ms, value));\nconst fail = (ms, text) => wait(ms).then(() => { throw new Error(text); });\n\nrace([wait(60, \'slow\'), wait(20, \'fast\')]).then(v => console.log(v));\nrace([wait(60, \'slow\'), fail(20, \'broken\')]).catch(e => console.log(e.message));\nrace([wait(20, \'later\'), 5]).then(v => console.log(v));' } },
        { think: { q: 'Why `then(resolve, reject)` and not `then(resolve).catch(reject)`?', a: 'Both work here. The first form registers both callbacks on the same promise, so a rejection arrives one microtask earlier. In a race of promises that are already settled, this can decide the winner. The built-in version uses the first form.' } }
        ]
      },
      {
        title: 'race for a timeout',
        body: [
        { word: ['Timeout', 'A `fetch` has no limit of its own. If the server never answers, the page waits for minutes.'] },
        { play: { id: 'time', title: 'Try it: withTimeout', wait: 500, task: 'Raise the limit to 200 ms. Which line changes?', js: 'const wait = (ms, value) => new Promise(r => setTimeout(r, ms, value));\n\nfunction withTimeout(promise, ms) {\n  let timer;\n  const limit = new Promise((_, reject) => {\n    timer = setTimeout(() => reject(new Error(\'timeout after \' + ms + \' ms\')), ms);\n  });\n  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));\n}\n\nwithTimeout(wait(20, \'data\'), 50).then(v => console.log(v));\nwithTimeout(wait(100, \'data\'), 50).catch(e => console.log(e.message));' } },
        { word: ['AbortController', 'The loser of a race is **not** stopped. The request goes on, and its answer is thrown away. To really cancel it, give `fetch` a signal.'] },
        { lines: { title: 'With cancelling', lang: 'js', rows: [
          ['const response = await fetch(url, {', 'A normal request,'],
          ['  signal: AbortSignal.timeout(5000)', 'which the browser cancels after 5 seconds. It rejects with a `TimeoutError`.'],
          ['});', 'No race and no timer of your own are needed.']
        ] } },
        { think: { q: 'Why clear the timer, if its rejection has no effect any more?', a: 'It would go on running and keep its closure in memory until it fires. In a test or in a Node script, an open timer also keeps the process alive. Cleaning up what you have started is a good habit.' } }
        ]
      },
      {
        title: 'Who is still running?',
        body: [
          'A frequent wrong idea: "`race` stops the losers." It does not. Look at what is still going on after the race has been decided:',
          { play: { id: 'losers', title: 'Try it: the race is over, the work is not', task: 'Pass on a signal and check it before "downloaded". What changes?', js: "const download = (name, ms) => new Promise(resolve => setTimeout(() => { console.log('   ', name, 'downloaded, although', ms > 20 ? 'nobody needs it' : 'it was the first'); resolve(name); }, ms));\n(async () => {\n  const winner = await Promise.race([download('small.jpg', 10), download('large.jpg', 40)]);\n  console.log('winner:', winner);\n})();" } },
          'The large picture is still loaded completely. On a phone this costs data and battery. If you want to stop the losers, you have to do it yourself:',
          { lines: { title: 'Stop the others', lang: 'js', rows: [
            ['async function first(urls) {', 'Several addresses with the same file.'],
            ['  const controller = new AbortController();', 'One controller for all of them.'],
            ['  try {', 'So that `finally` runs in any case.'],
            ['    return await Promise.any(urls.map(async url => {', '`any`: the first **success**.'],
            ['      const response = await fetch(url, { signal: controller.signal });', 'Each request gets the signal.'],
            ["      if (!response.ok) throw new Error(url + ': ' + response.status);", 'A 404 is no failure for `fetch`. So turn it into one ourselves.'],
            ['      return response.blob();', 'Read the content completely, before the others are stopped.'],
            ['    }));', 'The end of `return await Promise.any(urls.map(async ur …`.'],
            ['  } finally { controller.abort(); }', 'Stop everything that is still running. The winner is already finished.'],
            ['}', 'The end of `async function first(urls)`.']
          ] } },
          'Look at the line with `return response.blob()`. Suppose you stopped the others as soon as the **headers** had arrived. Then you would also cut off the winner in the middle of its content. So the reading has to be part of the race.',
          { word: ['Unhandled rejection', 'The stopped requests reject with an `AbortError`. Does the console complain now? No: `any` has registered a handler on each of its promises. It just does nothing with the late ones.'] },
          { think: { q: 'Why the check `if (!response.ok)`?', a: '`fetch` only rejects if there was no answer at all. A quick 500 would otherwise win the race against a slower, correct answer.' } }
        ]
      },
      {
        title: 'any: the first success',
        body: [
        '`any` ignores failures as long as there is hope. Only when **all** have failed does it reject. So we have to count.',
        { word: ['AggregateError', 'It carries all reasons: `error.errors` is an array in the order of the **list**, not in the order in which they failed.'] },
        { play: { id: 'any', title: 'Try it: any', wait: 500, task: 'Why does the third call reject at once?', js: 'function any(iterable) {\n  return new Promise((resolve, reject) => {\n    const items = [...iterable];\n    const errors = new Array(items.length);\n    let left = items.length;\n    const giveUp = () => reject(new AggregateError(errors, \'All promises were rejected\'));\n    if (left === 0) return giveUp();\n    items.forEach((item, i) => {\n      Promise.resolve(item).then(resolve, error => {\n        errors[i] = error;\n        if (--left === 0) giveUp();\n      });\n    });\n  });\n}\nconst wait = (ms, value) => new Promise(r => setTimeout(r, ms, value));\nconst fail = (ms, text) => wait(ms).then(() => { throw text; });\n\nany([fail(10, \'x\'), wait(40, \'good\'), wait(80, \'late\')]).then(v => console.log(v));\nany([fail(60, \'first\'), fail(20, \'second\')]).catch(e => console.log(e.name, e.errors));\nany([]).catch(e => console.log(e.errors.length));' } },
        { think: { q: 'Why store with `errors[i]` and not with `errors.push`?', a: '`push` would sort the reasons by time. With the index, each reason stands at the place of its promise. So the caller can say which server gave which error. `Promise.all` does the same with its values.' } }
        ]
      },
      {
        title: 'Now all four, with one idea',
        body: [
          'Interviewers like to go on: "And `all`? And `allSettled`?" You do not have to learn four functions. They are one function with different answers to two questions: **When am I finished? What do I collect?**',
          { table: { title: 'Two questions', head: ['Function', 'On success of one', 'On failure of one'], rows: [
            ['`all`', 'store, finished when all are there', '**finished**: reject'],
            ['`allSettled`', 'store, finished when all are there', 'store as well, the same counter'],
            ['`any`', '**finished**: resolve', 'store, finished when all have failed'],
            ['`race`', '**finished**', '**finished**']
          ] } },
          { play: { id: 'four', title: 'Try it: one frame for all', task: 'Write `all` with `any`, by exchanging success and failure. Which argument would you swap?', js: "function combine(list, { onValue, onError, whenEmpty }) {\n  return new Promise((resolve, reject) => {\n    const items = [...list], store = new Array(items.length);\n    let open = items.length;\n    if (!open) return whenEmpty(resolve, reject);\n    const keep = (i, v, done) => { store[i] = v; if (--open === 0) done(store); };\n    items.forEach((p, i) => Promise.resolve(p).then(v => onValue({ i, v, keep, resolve, reject }), e => onError({ i, e, keep, resolve, reject })));\n  });\n}\nconst all = l => combine(l, { onValue: ({ i, v, keep, resolve }) => keep(i, v, resolve), onError: ({ e, reject }) => reject(e), whenEmpty: r => r([]) });\nconst any = l => combine(l, { onValue: ({ v, resolve }) => resolve(v), onError: ({ i, e, keep, reject }) => keep(i, e, s => reject(new AggregateError(s, 'all failed'))), whenEmpty: (_, r) => r(new AggregateError([], 'empty')) });\nconst no = m => Promise.reject(new Error(m));\n(async () => {\n  console.log('all ', await all([1, Promise.resolve(2)]));\n  console.log('all ', await all([1, no('x')]).catch(e => 'rejected: ' + e.message));\n  console.log('any ', await any([no('x'), 2]));\n  console.log('any ', await any([no('x'), no('y')]).catch(e => e.errors.map(x => x.message)));\n})();" } },
          'You see it best in the table: `all` and `any` are mirror images. What is "success" for one is "failure" for the other. If you know this, you only have to remember one of them.',
          'In the interview, write them separately all the same. The common frame is clever, but harder to read. Mention it in one sentence.',
          { think: { q: 'What must `allSettled` return for each item?', a: "An object: `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`. So the caller sees for each one how it went." } }
        ]
      },
      {
        title: 'Which one do I take?',
        body: [
        { figure: 'choose' },
        { table: { title: 'Typical cases', head: ['Case', 'Choice'], rows: [['Load user, orders and settings, and show the page when all are there', '`all`'], ['Load six independent widgets, and show an error in the ones that failed', '`allSettled`'], ['The same file lies on three servers', '`any`'], ['Stop waiting after five seconds', '`race`, or better `AbortSignal.timeout`']] } },
        { think: { q: 'Someone uses `race` to ask three servers for the same file. What is wrong?', a: 'If the fastest answer is an error, `race` rejects, although two good servers are still working. A broken server often fails very quickly, so this is not a rare case. `any` is right here.' } }
        ]
      },
      {
        title: 'Every list, and no list',
        body: [
        { word: ['Iterable', 'The built-in functions accept any iterable, not only arrays. So `iterable.length` is a mistake: a `Set` or a generator has none.'] },
        'For `any` we therefore first copy with `[...iterable]`. For `race`, `for...of` is enough.',
        { think: { q: 'Why does `race([])` never settle? Is that a mistake?', a: 'No, the specification says so. Nobody is there who could be first. The practical result is an `await` that never ends. So check for an empty list before you call it, if the list comes from outside.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What happens to late rejections?', body: [
        'If one promise wins a race and another one rejects later, no "unhandled rejection" is reported. The combinator has registered a handler on every promise. The rejection is handled, although nobody sees it. So log failures on purpose if you need to know about them.'
      ] },
      { title: 'A memory trap in race', body: [
        'If you race against a promise that lives for a very long time, for example one "stop" promise for the whole app, each call adds new callbacks to it. They are never removed until it settles. In a loop, this grows without a limit. Use an `AbortSignal` with `removeEventListener` instead.'
      ] },
      { title: 'Asking a second server only if needed', body: [
        '`any` starts all requests at once and so triples the load. A gentler way is called hedging: ask the first server, and only if it has not answered after, for example, 200 ms, ask the second one too. The first success wins, and the other request is aborted.'
      ] },
      { title: 'How the built-in version differs', body: [
        'The real functions are static methods and use `this` as the constructor, so that they also work for subclasses of `Promise`. They also close the iterator if something throws. In an interview, it is enough to mention this.'
      ] }
    ],
    walk: [
      'The three functions as you would write them in an interview:',
      { code: { label: 'combinators.js', lang: 'js', src: 'export function race(iterable) {\n  return new Promise((resolve, reject) => {\n    for (const item of iterable) Promise.resolve(item).then(resolve, reject);\n  });\n}\n\nexport function any(iterable) {\n  return new Promise((resolve, reject) => {\n    const items = [...iterable];\n    const errors = new Array(items.length);\n    let left = items.length;\n    const giveUp = () => reject(new AggregateError(errors, \'All promises were rejected\'));\n    if (left === 0) return giveUp();\n    items.forEach((item, i) => {\n      Promise.resolve(item).then(resolve, error => {\n        errors[i] = error;\n        if (--left === 0) giveUp();\n      });\n    });\n  });\n}\n\nexport function withTimeout(run, ms) {\n  const controller = new AbortController();\n  let timer;\n  const limit = new Promise((_, reject) => {\n    timer = setTimeout(() => {\n      const error = new Error(\'Timeout after \' + ms + \' ms\');\n      controller.abort(error);\n      reject(error);\n    }, ms);\n  });\n  return race([run(controller.signal), limit]).finally(() => clearTimeout(timer));\n}', notes: ['**`left`** counts down. It is the only reliable sign that all have failed.', '**`return giveUp()`** for an empty list, because otherwise no callback would ever run.', '**`run(controller.signal)`**: the caller passes a function, so that the work can listen for the cancellation: `withTimeout(signal => fetch(url, { signal }), 5000)`.', '**`finally`** passes the result on unchanged and only cleans up.'] } },
      { play: { id: 'own', title: 'Write it yourself', wait: 500, task: 'Write `any`. All four tests should say ok.', js: 'function any(iterable) {\n  return Promise.reject(new Error(\'not written yet\'));\n}\n\nconst wait = (ms, v) => new Promise(r => setTimeout(r, ms, v));\nconst fail = (ms, v) => wait(ms).then(() => { throw v; });\nconst tests = [\n  async () => (await any([fail(5, \'x\'), wait(30, \'a\'), wait(60, \'b\')])) === \'a\',\n  async () => (await any(new Set([wait(20, \'a\'), 7]))) === 7,\n  async () => { try { await any([fail(30, 1), fail(5, 2)]); } catch (e) { return e.errors.join() === \'1,2\'; } },\n  async () => { try { await any([]); } catch (e) { return e instanceof AggregateError; } }\n];\n(async () => {\n  for (const [i, t] of tests.entries()) console.log(i + 1, (await t().catch(() => false)) ? \'ok\' : \'not yet\');\n})();', solution: 'function any(iterable) {\n  return new Promise((resolve, reject) => {\n    const items = [...iterable], errors = [];\n    let left = items.length;\n    const giveUp = () => reject(new AggregateError(errors, \'All promises were rejected\'));\n    if (left === 0) return giveUp();\n    items.forEach((item, i) => Promise.resolve(item).then(resolve, e => {\n      errors[i] = e;\n      if (--left === 0) giveUp();\n    }));\n  });\n}\n\nconst wait = (ms, v) => new Promise(r => setTimeout(r, ms, v));\nconst fail = (ms, v) => wait(ms).then(() => { throw v; });\nconst tests = [\n  async () => (await any([fail(5, \'x\'), wait(30, \'a\'), wait(60, \'b\')])) === \'a\',\n  async () => (await any(new Set([wait(20, \'a\'), 7]))) === 7,\n  async () => { try { await any([fail(30, 1), fail(5, 2)]); } catch (e) { return e.errors.join() === \'1,2\'; } },\n  async () => { try { await any([]); } catch (e) { return e instanceof AggregateError; } }\n];\n(async () => {\n  for (const [i, t] of tests.entries()) console.log(i + 1, (await t().catch(() => false)) ? \'ok\' : \'not yet\');\n})();' } }
    ],
    mistakes: [
      { wrong: 'A variable `done` to remember the winner.', right: 'Not needed. A promise ignores every call after the first one.' },
      { wrong: '`await` in the loop over the list.', right: 'Register all handlers at once. With `await`, you would wait for them one after another.' },
      { wrong: '`race` for several servers with the same file.', right: '`any`, because a quick error must not win.' },
      { wrong: 'Thinking that the losers are cancelled.', right: 'They go on. Cancel them with an `AbortController`.' },
      { wrong: 'Believing that `race` or `any` stops the other promises.', right: 'They go on running. Pass on an `AbortSignal` and abort when the winner is known.' }
    ],
    say: [
      'Both rely on the fact that a promise settles only once. For race I pass resolve and reject to every item, and the first call wins.',
      'For any, the first fulfilled promise resolves the result. I count the rejections, store each reason at its index, and if all have failed I reject with an AggregateError.',
      'The edge cases are plain values, which I wrap with Promise.resolve, other iterables than arrays, and the empty list: race stays pending for ever, any rejects at once.',
      'Neither of them cancels the losers. For a request with a timeout, I would abort it with an AbortSignal.'
    ],
    follow: [
      ['How would you write `Promise.all` with the same pattern?', 'I store each value at its index and count down the fulfilled ones. At zero I resolve with the array. Any rejection calls `reject` directly. For an empty list I resolve at once.'],
      ['Which HTTP errors reject a `fetch`?', 'None. A status of 404 or 500 fulfils the promise. Only network errors and an abort reject it. So before I use `any` with servers, I must throw for `!response.ok`.'],
      ['How do you limit the number of requests at the same time?', 'With a promise pool: a fixed number of workers takes the next task as soon as one is finished. The combinators start nothing, they only wait for what is already running.'],
      ['What would you do in the interface after a timeout?', 'Show that it takes longer than expected and offer a way to try again. For a safe request such as a GET, one automatic retry is fine. For a payment I would never retry without an idempotency key.'],
      ['Does `race` cancel the losers?', 'No. Only the result is decided. For requests I pass on a signal and abort it after the winner has been read completely.'],
      ['How are `all` and `any` related?', 'They are mirror images: `all` ends at the first failure and collects successes, `any` ends at the first success and collects failures.']
    ],
    quiz: [
      ['`race([fail(10), ok(20)])`. What is the result?', 'It rejects, because the failure settles first.'],
      ['`any([fail(10), ok(20)])`. What is the result?', 'It fulfils with the value of the second one.'],
      ['In which order are the errors in an `AggregateError`?', 'In the order of the list.'],
      ['What does `race([])` do?', 'It stays pending for ever.'],
      ['Does the loser of a race stop?', 'No. It needs an abort signal.'],
      ['Why `[...iterable]` in `any`?', 'We need the number of items, and not every iterable has a `length`.'],
      ['Does `fetch` reject with a status of 500?', 'No, only if no answer came at all. So check `response.ok` yourself.']
    ],
    takeaways: [
      'A promise settles once. That is the whole trick.',
      '`race`: first result. `any`: first success.',
      'Count failures, store them by index.',
      'Think of the empty list.',
      'Losers go on running, unless you abort them.'
    ],
    figures: [
      { id: 'choose', viewBox: '0 0 360 210', title: 'Four questions, four functions', desc: 'Need all and one error stops: all. Need every result: allSettled. One success is enough: any. First of any kind: race.', caption: 'Ask what you need, not what you know best.',
        svg: `${[['I need all of them', 'all'], ['I want to know each result', 'allSettled'], ['One success is enough', 'any'], ['The first result, good or bad', 'race']].map(([a, b], i) => B(4, 6 + i * 50, 226, 40, 'f-blue', a) + A(`M232 ${26 + i * 50} H248`) + B(252, 6 + i * 50, 104, 40, 'f-green', b)).join('')}` }
    ],
    steppers: [
      { id: 'three', viewBox: '0 0 360 170', title: 'The same three requests', desc: 'A fails after 10 ms, B succeeds after 40, C after 80. race rejects at 10, any fulfils at 40, all rejects at 10.',
        svg: frames([[0, 'waits', 'waits', 'Three requests start at the same time.'], [1, 'rejects with A', 'waits', 'After 10 ms, A fails. race is over. any still has hope.'], [2, 'rejects with A', 'fulfils with B', 'After 40 ms, B succeeds. any is over.'], [3, 'rejects with A', 'fulfils with B', 'After 80 ms, C arrives. Nobody listens any more, but the request did run.']].map(([n, r, a, t]) => [t, `${[['A', 'f-red', 60], ['B', 'f-green', 140], ['C', 'f-green', 230]].map(([s, c, w], i) => B(30, 6 + i * 34, w, 28, i < n ? c : 'f-grey', s)).join('')}${B(4, 116, 172, 46, 'f-yellow', 'race', r)}${B(184, 116, 172, 46, 'f-yellow', 'any', a)}`])) }
    ],
    demos: [],
    prereqs: [['promise-combinators', 'the four combinators'], ['promise-all-allsettled-polyfills', '`all` and `allSettled` by hand'], ['promise-internals', 'why a promise settles once'], ['cancellation-abort-backpressure', 'cancelling a request']],
    related: ['promise-combinators', 'promise-all-allsettled-polyfills', 'retry-backoff-jitter', 'concurrency-promise-pool', 'promisify-callbacks'],
    staff: ['Speak about the cost of parallel requests for the server.', 'A timeout in the client does not undo the work on the server.', 'Measure how often the timeout fires before you choose the number.'],
    sources: [
      ['MDN: Promise.any()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any'],
      ['MDN: Promise.race()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race'],
      ['MDN: AbortSignal.timeout()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['ECMAScript: Promise.any', 'https://tc39.es/ecma262/#sec-promise.any']
    ],
    portal: { good: ['`race`: pass `resolve` and `reject` to every item, the first call wins because a promise settles once.', '`any`: first success resolves; count failures, store reasons by index, reject with `AggregateError` when all failed or the list is empty. Losers are not cancelled: use an `AbortSignal`.'], code: { lang: 'js', tags: ['promises', 'polyfill'], src: 'const race = list => new Promise((resolve, reject) => {\n  for (const item of list) Promise.resolve(item).then(resolve, reject);\n});\nconst any = list => new Promise((resolve, reject) => {\n  const items = [...list], errors = [];\n  let left = items.length;\n  const giveUp = () => reject(new AggregateError(errors));\n  if (!left) return giveUp();\n  items.forEach((item, i) => Promise.resolve(item).then(resolve, e => {\n    errors[i] = e;\n    if (--left === 0) giveUp();\n  }));\n});' } }
  });
})();
