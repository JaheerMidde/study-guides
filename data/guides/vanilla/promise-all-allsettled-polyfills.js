(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('promise-all-allsettled-polyfills', {
    schema: 3,
    id: 'promise-all-allsettled-polyfills',
    track: 'vanilla',
    order: 6,
    level: 'Medium',
    title: 'Promise.all and Promise.allSettled polyfills',
    concepts: ['async', 'promises', 'polyfills'],
    verified: '2026-12-29',
    goal: 'After this guide you can write `Promise.all` and `Promise.allSettled` by hand, and explain what makes a real polyfill out of them.',
    ask: ['Write **`Promise.all`** and **`Promise.allSettled`** yourself.', 'Why do you need a **counter**, and why is `results.push` wrong?', 'What happens with an **empty list**, with normal values, or if a promise calls back **twice**?', 'How do you **install** a polyfill without disturbing the page?'],
    plain: 'Several requests run at the same time. How do you find out when all of them are finished, and how is that built?',
    start: {
      know: 'You use `await Promise.all([a, b])` and you know what `then` does.',
      need: 'Now we build it. The trick is small: remember **how many** are still open. The rest is care.'
    },
    words: [
      ['Polyfill', 'Your own version of something that an old browser lacks.'], ['Combinator', 'A function that makes one promise out of several.'], ['Fulfilled', 'A promise ended well and has a value.'], ['Rejected', 'A promise ended with an error.'], ['Settled', 'Ended, no matter how.'], ['Counter', 'How many are still open.'], ['Thenable', 'An object with a `then` method, even if it is not a real promise.'], ['Iterable', 'Anything that `for…of` can walk through: arrays, sets, and more.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'The difference', head: ['', '`all`', '`allSettled`'], rows: [['Everything good', 'list of the values', 'list of objects'], ['One fails', 'fails **at once**', 'goes on, and notes the error'], ['Good for', 'things you need **all** of', 'things that may be missing']] } }
    ],
    lesson: [
      {
        title: 'The frame',
        body: [
          { word: ['Combinator', 'It takes a list and returns **one** new promise.'] },
          { word: ['Polyfill', 'We first write a normal function `promiseAll(list)`. Only at the end do we think about installing it.'] },
          { lines: { title: 'The skeleton', lang: 'js', rows: [
            ['function promiseAll(list) {', 'Takes the list of promises.'],
            ['  return new Promise((resolve, reject) => {', 'One new promise. We decide when it ends.'],
            ['    // listen to every single one', 'With `then`, for each entry.'],
            ['    // the last one calls resolve', 'All good.'],
            ['    // the first error calls reject', 'One failed.'],
            ['  });', 'The end of the function that we hand to `new Promise`. It runs **at once**.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'Can you not simply `await` one after the other in a loop?', a: 'For the values, almost: they are all already running. But if the third one fails at once while you are still waiting for the first, you notice it too late.' } }
        ]
      },
      {
        title: 'Place and counter',
        body: [
          'A promise that has not ended yet is called **pending**. The answers arrive in **any** order. The result must have the order of the **list**. So each one gets its fixed place:',
          { stepper: 'count' },
          { word: ['Counter', 'We count the open ones. Anyone who brings the count to 0 was the last.'] },
          { play: { id: 'all', title: 'Your own promiseAll', wait: 400, js: "function promiseAll(list) {\n  return new Promise((resolve, reject) => {\n    const values = [];\n    let open = list.length;\n    if (open === 0) return resolve(values);\n\n    list.forEach((item, i) => {\n      Promise.resolve(item).then(value => {\n        values[i] = value;\n        open -= 1;\n        if (open === 0) resolve(values);\n      }, reject);\n    });\n  });\n}\n\nconst later = (value, ms) => new Promise(done => setTimeout(done, ms, value));\n\npromiseAll([later('A', 60), later('B', 20), 'C']).then(v => console.log(v.join(' ')));\npromiseAll([]).then(v => console.log('empty list:', v.length));\npromiseAll([later('A', 60), Promise.reject(new Error('no'))]).catch(e => console.log('failed:', e.message));", task: 'Replace `values[i] = value` with `values.push(value)`. What does the first line give then?' } },
          { think: { q: 'Why not `if (values.length === list.length)` instead of a counter?', a: 'If the **last** place is filled first, the length is already full, although the places before it are still empty.' } },
          { lines: { title: 'The heart of it, line by line', lang: 'js', rows: [
            ['let open = list.length;', 'So many are still open.'],
            ['list.forEach((item, i) => {', '`i` is the place. Each round has its **own** `i`, and the function below remembers it.'],
            ['  Promise.resolve(item)', 'A real promise stays as it is. Anything else becomes a finished promise.'],
            ['  .then(value => {', 'Runs later, when this one is finished.'],
            ['    values[i] = value;', 'Into its own place, no matter when it comes.'],
            ['    open -= 1;', 'One less.'],
            ['    if (open === 0) resolve(values);', 'Was I the last one? Then hand over everything.'],
            ['  }, reject);', 'The second argument of `then` is for errors. The first error ends the whole thing.']
          ] } },
          '**Can two of them count down at the same moment**, so that one is lost? No. JavaScript runs one piece of code at a time. While one of these functions is running, no other can come in between. In languages with several threads you would need a lock here.'
        ]
      },
      {
        title: 'Three special cases',
        body: [
          { ordered: ['**Normal values.** `Promise.all([1, later(…)])` is allowed. `Promise.resolve(item)` makes a promise out of everything.', '**Empty list.** Nobody ever calls back, so nobody would call `resolve`. Check it at the beginning.', '**Several errors.** Only the first `reject` counts. A promise can end only once, so the others are simply ignored.'] },
          { word: ['Rejected', '`reject` stands directly as the second argument of `then`. No function around it is needed.'] },
          'And what about the others, if one fails? They **go on running**. A promise cannot be stopped. We just no longer listen to their results.',
          { demo: 0 },
          { think: { q: 'How could you really stop the other requests?', a: 'With an `AbortController`: all requests get the same `signal`, and at the first error you call `abort()`.' } }
        ]
      },
      {
        title: 'allSettled',
        body: [
          { word: ['Settled', '`allSettled` waits for all, and never fails. For each one it notes how it ended.'] },
          { word: ['Fulfilled', '`{ status: \'fulfilled\', value }`'] },
          'And for an error: `{ status: \'rejected\', reason }`. So both callbacks do almost the same thing:',
          { play: { id: 'settled', title: 'Your own allSettled', wait: 300, js: "function promiseAllSettled(list) {\n  return new Promise(resolve => {\n    const results = [];\n    let open = list.length;\n    if (open === 0) return resolve(results);\n\n    list.forEach((item, i) => {\n      const store = result => {\n        results[i] = result;\n        open -= 1;\n        if (open === 0) resolve(results);\n      };\n      Promise.resolve(item).then(\n        value => store({ status: 'fulfilled', value }),\n        reason => store({ status: 'rejected', reason })\n      );\n    });\n  });\n}\n\npromiseAllSettled(['Pen', Promise.reject(new Error('sold out'))]).then(results => {\n  for (const r of results) {\n    console.log(r.status, '-', r.status === 'fulfilled' ? r.value : r.reason.message);\n  }\n});", task: 'Write `promiseAllSettled` in one line with the help of `Promise.all` and `map`.' } },
          'The short solution to the task: turn every error into a good value, then use `all`.',
          { code: { label: 'short version', lang: 'js', src: "const promiseAllSettled = list => Promise.all(list.map(item =>\n  Promise.resolve(item).then(\n    value => ({ status: 'fulfilled', value }),\n    reason => ({ status: 'rejected', reason })\n  )\n));" } },
          { think: { q: 'Why does `Promise.all` never fail here?', a: 'The second function handles the error and returns a normal value. So each of these promises is fulfilled.' } }
        ]
      },
      {
        title: 'The same frame for race and any',
        body: [
          'If you have the frame, the other two combinators are only a few lines. This is a popular follow-up question: "And now `race`, please."',
          { play: { id: 'others', title: 'Try it: all four are related', wait: 300, task: 'Which of the two waits for ever with an empty list, and which one fails at once?', js: "function promiseRace(list) {\n  return new Promise((resolve, reject) => {\n    for (const item of list) Promise.resolve(item).then(resolve, reject);\n  });\n}\n\nfunction promiseAny(list) {\n  return new Promise((resolve, reject) => {\n    const errors = [];\n    let open = list.length;\n    const giveUp = () => reject(new AggregateError(errors, 'All failed'));\n    if (open === 0) return giveUp();\n    list.forEach((item, i) => {\n      Promise.resolve(item).then(resolve, error => {\n        errors[i] = error;\n        open -= 1;\n        if (open === 0) giveUp();\n      });\n    });\n  });\n}\n\nconst good = (v, ms) => new Promise(done => setTimeout(done, ms, v));\nconst bad = (v, ms) => new Promise((_, no) => setTimeout(no, ms, new Error(v)));\n\npromiseRace([good('slow', 60), bad('quick error', 20)]).catch(e => console.log('race:', e.message));\npromiseAny([good('slow', 60), bad('quick error', 20)]).then(v => console.log('any: ', v));\npromiseAny([bad('A', 10), bad('B', 20)]).catch(e => console.log('any: ', e.message, e.errors.length));" } },
          { table: { title: 'Who ends the new promise?', head: ['', 'A value', 'An error', 'Empty list'], rows: [
            ['`all`', 'the last one', 'the first one', 'finished at once'],
            ['`allSettled`', 'the last one', 'the last one', 'finished at once'],
            ['`race`', 'the first one', 'the first one', 'waits for ever'],
            ['`any`', 'the first one', 'the last one', 'fails at once']
          ] } },
          '`AggregateError` is an error that holds several others. They are in its property `errors`, in the order of the list.',
          { think: { q: 'Look at `any` and `all` side by side. What do you notice?', a: 'They are mirror images. `all` collects values and stops at the first error. `any` collects errors and stops at the first value.' } }
        ]
      },
      {
        title: 'Not only arrays',
        body: [
          { word: ['Iterable', 'The real one also accepts a `Set` or a generator. They have no `length` and no `forEach` with a place.'] },
          'So we walk with `for…of` and count along. But then we do not know the number in advance. The trick: the counter begins at **1**, for the loop itself.',
          { lines: { title: 'A counter for the loop', lang: 'js', rows: [
            ['let open = 1;', 'The loop counts as one open task.'],
            ['for (const item of iterable) {', 'Works for everything that you can walk through.'],
            ['  const place = i++; open += 1;', 'One more is open.'],
            ['  Promise.resolve(item).then(…)', 'Listen, as before. When it is finished, it calls `done`.'],
            ['}', 'The end of the loop.'],
            ['done();', 'The loop is finished: count down by one. With an empty list, this gives 0 at once.']
          ] } },
          { word: ['Thenable', 'Another library may have a promise of its own that calls back **twice**. Then the counter would go down twice. A mark `let called = false` for each place prevents this.'] },
          { think: { q: 'Why can a real promise not call back twice?', a: 'Because it can be settled only once. After that, its state is fixed for ever.' } }
        ]
      },
      {
        title: 'Install it as a polyfill',
        body: [
          'A guest does not move the furniture. So install it only if it is missing, and make it just as invisible as the real one:',
          { code: { label: 'install.js', lang: 'js', src: "if (typeof Promise.allSettled !== 'function') {\n  Object.defineProperty(Promise, 'allSettled', {\n    value: promiseAllSettled,\n    writable: true,\n    configurable: true,\n    enumerable: false\n  });\n}" } },
          { lines: { title: 'What does this do?', lang: 'text', rows: [
            ['if (typeof …)', 'The built-in version is faster and tested. Never replace it.'],
            ['enumerable: false', 'It does not appear in a `for…in` loop.'],
            ['writable, configurable', 'It can be changed, like the real one.']
          ] } },
          'Do you need this today? All current browsers have had `allSettled` since 2020, and `all` since 2015. For old ones, you normally do not write polyfills yourself: `core-js` brings them, controlled by your list of supported browsers.',
          { think: { q: 'Should a library that you publish install polyfills?', a: 'No. It would change `Promise` for all others on the page. Only the app itself may do that.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What `this` means here', body: [
        'The specification does not say `new Promise`, but `new this`. So `MyPromise.all(…)` returns a `MyPromise` if someone has extended the class. For a real polyfill, write a method that uses `this`.'
      ] },
      { title: 'Errors are not thrown', body: [
        '`Promise.all(null)` does not throw at once. It returns a rejected promise. In our version this happens too, because an error inside `new Promise(…)` automatically becomes a `reject`.'
      ] },
      { title: 'How do you test a polyfill?', body: [
        'Run the same cases with yours and with the built-in one, and compare. The official tests of JavaScript are called Test262.'
      ] },
      { title: 'Not too many at once', body: [
        '`Promise.all(ids.map(load))` with a thousand ids starts a thousand requests at the same time. For this you need a promise pool, which allows only a few at once.'
      ] }
    ],
    walk: [
      'A version that is close to the real one: for any iterable, with a mark against double calls, and with `this`:',
      { play: { id: 'full', title: 'Close to the original', wait: 400, js: "function collect(C, iterable, onError) {\n  return new C((resolve, reject) => {\n    const results = [];\n    let i = 0;\n    let open = 1;\n    const done = () => { open -= 1; if (open === 0) resolve(results); };\n\n    for (const item of iterable) {\n      const place = i++;\n      let called = false;\n      const store = value => {\n        if (called) return;\n        called = true;\n        results[place] = value;\n        done();\n      };\n      open += 1;\n      C.resolve(item).then(...onError(store, reject));\n    }\n    done();\n  });\n}\n\nfunction all(iterable) {\n  return collect(this, iterable, (store, reject) => [store, reject]);\n}\nfunction allSettled(iterable) {\n  return collect(this, iterable, store => [\n    value => store({ status: 'fulfilled', value }),\n    reason => store({ status: 'rejected', reason })\n  ]);\n}\n\nconst later = (v, ms) => new Promise(r => setTimeout(r, ms, v));\nconst twice = { then(ok) { ok('first'); ok('second'); } };\n\nasync function main() {\n  console.log((await all.call(Promise, new Set([later('A', 30), 'B']))).join(' '));\n  console.log((await all.call(Promise, [twice, later('C', 30)])).join(' '));\n  console.log((await all.call(Promise, [])).length);\n  const r = await allSettled.call(Promise, [Promise.reject(1), 2]);\n  console.log(r.map(x => x.status).join(' '));\n  await all.call(Promise, null).catch(e => console.log(e.constructor.name));\n}\nmain();", task: 'Compare with the built-in versions: replace `all.call(Promise, …)` with `Promise.all(…)`. The output must stay the same.' } },
      'In the interview, the short version from step 2 is normally enough. Then **say** what is missing: other iterables, double calls, subclasses.',
      { demo: 1 }
    ],
    mistakes: [
      { wrong: '`values.push(value)`', right: 'Then the order is that of arrival. Write to the fixed place: `values[i] = value`.' },
      { wrong: 'Forgetting the empty list.', right: 'Then the promise never ends. Resolve at once.' },
      { wrong: 'Calling `item.then` directly.', right: 'Normal values have no `then`. First `Promise.resolve(item)`.' },
      { wrong: 'After an error, the other requests stop.', right: 'They go on. You need an `AbortController`.' },
      { wrong: 'Overwriting the built-in version.', right: 'Install only if it is missing.' }
    ],
    say: [
      'I return a new promise. Each result is stored by its index, and a counter holds the number of pending promises. The last one resolves, the first rejection rejects.',
      'I pay attention to three cases: normal values with Promise.resolve, the empty list, and that a result comes back in the order of the list, not of arrival.',
      'For allSettled both callbacks write an object with the status. As a real polyfill I would accept any iterable, use `this`, protect against double calls, and install it only if it is missing.'
    ],
    follow: [
      ['How would you build `Promise.race`?', 'Even simpler: `for (const item of list) Promise.resolve(item).then(resolve, reject)`. Anyone who is first decides.'],
      ['And `Promise.any`?', 'The reverse of `all`: the first good value resolves, and the errors are counted. If all fail, there is an `AggregateError`.'],
      ['How do you add a time limit?', 'A race between the request and a timer that fails. Better: `AbortSignal.timeout(5000)`, because this really stops the request.'],
      ['Why does `return resolve(values)` stand with `return`?', 'Only to leave the function early. The returned value itself is ignored.']
    ],
    quiz: [
      ['Who calls `resolve` in `promiseAll`?', 'The last one that finishes, when the counter reaches 0.'],
      ['In which order are the results?', 'In the order of the list.'],
      ['What does `Promise.all([])` give?', 'An already fulfilled promise with an empty list.'],
      ['What does an entry of `allSettled` look like for an error?', "`{ status: 'rejected', reason }`"],
      ['Does a rejection stop the other promises?', 'No, they go on.'],
      ['When do you install a polyfill?', 'Only if the function is missing.'],
      ['Why is no lock needed for the counter?', 'JavaScript runs one piece of code at a time. Two of these functions never run at the same moment.'],
      ['What does `Promise.race([])` do?', 'It waits for ever. Nobody ever ends it.']
    ],
    takeaways: [
      'Fixed place plus counter.',
      '`Promise.resolve(item)` for everything.',
      'Think of the empty list.',
      '`allSettled` turns errors into notes.',
      'A polyfill is a polite guest: only if it is missing.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 210', title: 'One of three fails',
        desc: 'With all, the result fails at once. With allSettled, the result is a list with two good entries and one error.',
        caption: 'The same three promises, two different questions.',
        svg: `${B(8, 20, 60, 36, 'f-green', 'A')}${B(76, 20, 60, 36, 'f-red', 'B')}${B(144, 20, 60, 36, 'f-green', 'C')}${A('M204 38 H238')}${B(242, 14, 110, 48, 'f-red', 'all', 'fails with B')}${B(8, 120, 60, 36, 'f-green', 'A')}${B(76, 120, 60, 36, 'f-red', 'B')}${B(144, 120, 60, 36, 'f-green', 'C')}${A('M204 138 H238')}${B(242, 100, 110, 76, 'f-blue', 'allSettled', 'a full report')}`
      }
    ],
    steppers: [
      {
        id: 'count', viewBox: '0 0 360 150', title: 'B arrives first, but keeps its place',
        desc: 'Three open. B arrives at place 1, two open. C at place 2, one open. A at place 0, zero open: resolve.',
        svg: frames([
          ['Three places, all empty. open = 3.', `${[0, 1, 2].map(i => B(8 + i * 80, 30, 70, 48, 'f-grey', '…', 'place ' + i)).join('')}${B(262, 30, 90, 48, 'f-yellow', '3', 'open')}`],
          ['B is finished first. It goes to place 1. open = 2.', `${B(8, 30, 70, 48, 'f-grey', '…', 'place 0')}${B(88, 30, 70, 48, 'f-green', 'B', 'place 1')}${B(168, 30, 70, 48, 'f-grey', '…', 'place 2')}${B(262, 30, 90, 48, 'f-yellow', '2', 'open')}`],
          ['C arrives at place 2. open = 1. The list already has length 3, but place 0 is still empty.', `${B(8, 30, 70, 48, 'f-grey', '…', 'place 0')}${B(88, 30, 70, 48, 'f-green', 'B', 'place 1')}${B(168, 30, 70, 48, 'f-green', 'C', 'place 2')}${B(262, 30, 90, 48, 'f-yellow', '1', 'open')}`],
          ['A arrives. open = 0, so A calls resolve. The order is right.', `${B(8, 30, 70, 48, 'f-green', 'A', 'place 0')}${B(88, 30, 70, 48, 'f-green', 'B', 'place 1')}${B(168, 30, 70, 48, 'f-green', 'C', 'place 2')}${B(262, 30, 90, 48, 'f-green', '0', 'resolve!')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'You are the server',
        intro: 'Let the three requests end in any order, well or badly.',
        markup: `<div class="demo-controls"><button type="button" data-i="0" data-k="ok">A good</button><button type="button" data-i="1" data-k="ok">B good</button><button type="button" data-i="2" data-k="ok">C good</button><button type="button" data-i="1" data-k="no">B fails</button><button type="button" class="ps-x">Again</button></div><div class="demo-stage"><p>all: <b class="ps-a"></b></p><p>allSettled: <b class="ps-b"></b></p></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let s, all;
          function draw() { const open = s.filter(x => !x).length; if (!all) { if (s.includes('no')) all = 'rejected, because of B'; else if (!open) all = 'fulfilled: A, B, C'; } G.put($('.ps-a'), all || 'waiting, ' + open + ' open'); G.put($('.ps-b'), open ? 'waiting, ' + open + ' open' : s.map((x, i) => 'ABC'[i] + (x === 'ok' ? ' good' : ' failed')).join(', ')); G.put($('.ps-r'), open === 3 ? 'All three requests are running.' : open ? open + ' of 3 still open.' : 'All three have ended.'); }
          const reset = () => { s = [null, null, null]; all = ''; draw(); };
          for (const b of root.querySelectorAll('[data-i]')) b.addEventListener('click', () => { const i = +b.dataset.i; if (s[i]) { G.put($('.ps-r'), 'It has already ended. A promise ends only once.'); return; } s[i] = b.dataset.k; draw(); });
          $('.ps-x').addEventListener('click', reset); reset();
        },
        read: 'Let B fail first. all is finished at once, allSettled still waits.'
      },
      {
        title: 'all or allSettled?',
        intro: 'What fits this page?',
        markup: `<div class="demo-stage"><b class="aq-q"></b></div><div class="demo-controls"><button type="button" data-a="all">all</button><button type="button" data-a="allSettled">allSettled</button><button type="button" class="aq-n">Next</button></div><p class="demo-readout aq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Price and stock, both needed for the order', 'all', 'Without one of them the page makes no sense.'], ['Five independent boxes on a start page', 'allSettled', 'One broken box must not hide the other four.'], ['Upload ten pictures and then report which ones failed', 'allSettled', 'You need the result of each one.'], ['Load the texts and the settings before the app starts', 'all', 'Both are required.']]; let at = 0;
          function draw() { G.put($('.aq-q'), Q[at][0]); G.put($('.aq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.aq-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Better: ' + Q[at][1] + '. ') + Q[at][2]));
          $('.aq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: is the page still useful if one part is missing?'
      }
    ],
    prereqs: [['promise-combinators', 'what all four combinators do'], ['this-rules', 'how the call decides what `this` is'], ['array-flat-polyfill', 'a smaller polyfill']],
    related: ['promise-combinators', 'promise-internals', 'concurrency-promise-pool', 'array-flat-polyfill', 'cancellation-abort-backpressure', 'promise-any-race-polyfills'],
    staff: [
      'Derive polyfills from a written list of browsers, so that they disappear when the list gets shorter.',
      'A package exports a function and never changes `Promise`. Only the application may install something.',
      'Weigh it: a full library is right for many methods, a small file for one method in one known browser.',
      'Break the code on purpose and see whether the tests notice.'
    ],
    sources: [
      ['ECMAScript specification: Promise.all', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all'],
      ['ECMAScript specification: Promise.allSettled', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.allsettled'],
      ['Test262: the files for Promise.allSettled', 'https://github.com/tc39/test262/tree/main/test/built-ins/Promise/allSettled'],
      ['core-js: es.promise.all-settled.js', 'https://github.com/zloirock/core-js/blob/master/packages/core-js/modules/es.promise.all-settled.js'],
      ['MDN: Promise.allSettled()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled'],
      ['MDN: Iteration protocols', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols'],
      ['Web platform status: Promise.allSettled()', 'https://webstatus.dev/features/promise-allsettled']
    ],
    portal: { good: ['A real polyfill uses the receiver: `new this(…)` and `this.resolve`, read once. A wrong receiver throws, every later fault rejects, and `for...of` closes the list.', 'One flag for each item, shared by both callbacks in `allSettled`, and a counter that starts at 1. Install only if missing, with `defineProperty`.'], code: { lang: 'js', tags: ['async', 'promises', 'polyfills'], src: 'for (const item of iterable) {\n  const place = index++;\n  const next = toPromise.call(C, item);\n  let answered = false;\n  const store = card => {\n    if (answered) return;\n    answered = true;\n    values[place] = card;\n    if (--waiting === 0) resolve(values);\n  };\n  waiting += 1;\n  next.then(\n    value => store({ status: \'fulfilled\', value }),\n    reason => store({ status: \'rejected\', reason })\n  );\n}' } },
  });
})();
