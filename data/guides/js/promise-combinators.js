(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('promise-combinators', {
    schema: 3,
    id: 'promise-combinators',
    track: 'js',
    order: 11,
    level: 'Medium',
    title: 'Promise.all, allSettled, race and any: pick the right one, then implement promiseAll',
    concepts: ['javascript', 'promises', 'async', 'polyfills'],
    verified: '2026-12-29',
    goal: 'After this guide you can wait for several requests at once with the right function, and write `Promise.all` yourself.',
    ask: ['Compare **`Promise.all`**, **`allSettled`**, **`race`** and **`any`**.', 'What happens with an **empty list** and with plain values?', 'Does `Promise.all` **cancel** the other requests if one fails?', 'Write **`promiseAll(iterable)`** yourself.'],
    plain: 'You have started three requests at the same time. How do you wait for all of them, or only for the first one?',
    start: {
      know: 'You know a single promise: it is waiting, or it has succeeded, or it has failed.',
      need: 'The four functions differ in only two questions: Do I need **all** or only **one**? And: does **one failure** spoil everything?'
    },
    words: [
      ['Pending', 'The promise is still waiting.'], ['Fulfilled', 'It has succeeded and has a value.'], ['Rejected', 'It has failed and has a reason.'], ['Settled', 'Finished, no matter whether good or bad.'], ['Combinator', 'A function that makes one promise out of several.'], ['Fail fast', 'Stop at the first failure and do not wait for the rest.'], ['Iterable', 'Something you can go through with `for…of`, for example an array.'], ['AggregateError', 'An error that contains several errors.'], ['AbortController', 'The object with which you can cancel requests.'],
      ['Thenable', 'Any object with a method then. It is treated like a promise.']
    ],
    big: [
      { figure: 'four' },
      { table: { title: 'The four functions', head: ['Function', 'Waits for', 'Fails if', 'Gives'], rows: [['`all`', 'all', '**one** fails', 'list of values'], ['`allSettled`', 'all', 'never', 'list of results, good and bad'], ['`any`', 'the first **success**', 'all fail', 'one value'], ['`race`', 'the first that is **finished**', 'the first one was a failure', 'one value']] } }
    ],
    lesson: [
      {
        title: 'Promise.all: everything or nothing',
        body: [
          { word: ['Pending', 'Every promise begins like this.'] },
          { word: ['Fulfilled', 'Then `then` runs.'] },
          { word: ['Rejected', 'Then `catch` runs.'] },
          { word: ['Combinator', 'You give it a list, and you get **one** promise.'] },
          { play: { id: 'all', title: 'Try it: the order stays', wait: 300, js: "const wait = (ms, value) => new Promise(done => setTimeout(() => done(value), ms));\n\nasync function main() {\n  const result = await Promise.all([\n    wait(150, 'slow'),\n    wait(50, 'fast'),\n    'plain value'\n  ]);\n  console.log(result.join(', '));\n}\n\nmain();", task: 'Although "fast" is finished first, it is in second place. Swap the first two and look again.' } },
          'Remember: the result has the **order of the list**, not the order of arrival. Plain values are allowed too.',
          { word: ['Fail fast', 'If one of 10 fails, `all` fails at once. You do not get the 9 others.'] },
          { think: { q: 'When is that exactly right?', a: 'If you cannot show anything without all the parts. For example price **and** stock before the button "Buy".' } }
        ]
      },
      {
        title: 'allSettled: tell me everything',
        body: [
          { word: ['Settled', '`allSettled` waits until each one is finished, good or bad. It never fails itself.'] },
          { play: { id: 'settled', title: 'Try it: good and bad together', wait: 200, js: "async function main() {\n  const results = await Promise.allSettled([\n    Promise.resolve('products'),\n    Promise.reject(new Error('reviews are offline'))\n  ]);\n\n  for (const r of results) {\n    if (r.status === 'fulfilled') console.log('ok:', r.value);\n    else console.log('failed:', r.reason.message);\n  }\n}\n\nmain();", task: 'Replace `allSettled` with `all`, and catch the error with `try` and `catch`. What do you learn about the products now?' } },
          'This fits a page with several independent areas: if the reviews are missing, you still want to show the products.',
          { think: { q: 'With `allSettled` there is never an error. So do you need no error handling?', a: 'You do. The errors are in the list. If you do not look at `status`, nobody notices them.' } }
        ]
      },
      {
        title: 'any and race: the first one',
        body: [
          '**`any`** waits for the first **success** and ignores failures. **`race`** takes the first one that is finished, even if it is a failure.',
          { play: { id: 'first', title: 'Try it: any against race', wait: 300, js: "const ok = (ms, value) => new Promise(done => setTimeout(() => done(value), ms));\nconst bad = ms => new Promise((_, fail) => setTimeout(() => fail(new Error('broken')), ms));\n\nPromise.any([bad(20), ok(80, 'server B')])\n  .then(v => console.log('any:', v));\n\nPromise.race([bad(20), ok(80, 'server B')])\n  .then(v => console.log('race:', v), e => console.log('race failed:', e.message));", task: 'Set the time of `bad` to 200 in both. What does `race` give now?' } },
          { word: ['AggregateError', 'If **all** fail, `any` gives this error. In `error.errors` you find each single one.'] },
          'What is `race` for? Mostly for a time limit. But for `fetch` there is something better: `fetch(url, { signal: AbortSignal.timeout(5000) })`. It also really cancels the request.',
          { demo: 0 },
          { think: { q: 'You ask three servers with the same data, and the quickest answer should win. `any` or `race`?', a: '`any`. With `race`, a server that immediately reports an error would win.' } }
        ]
      },
      {
        title: 'What else can be in the list?',
        body: [
          { word: ['Iterable', 'Usually an array, but a `Set` works too.'] },
          'Interviewers like the special cases. An **empty list** behaves differently each time:',
          { table: { title: 'Empty list', head: ['Function', 'Result'], rows: [['`all([])`', '`[]`, at once'], ['`allSettled([])`', '`[]`, at once'], ['`any([])`', 'fails with an `AggregateError`'], ['`race([])`', 'waits **for ever**']] } },
          { think: { q: 'Why does `race([])` never become finished?', a: 'It waits for the first one that is finished. If nobody takes part, nobody can be first.' } },
          { word: ['Thenable', 'An object with a method `then`. It does not have to be a real promise.'] },
          { play: { id: 'thenable', title: 'Try it', task: 'Guess the output. The second entry is no promise at all.', js: "const thenable = {\n  then(resolve) {\n    resolve('from a thenable');\n  }\n};\n\nPromise.all([1, thenable]).then(list => console.log(list));\n\nasync function main() {\n  console.log(await thenable);\n}\nmain();" } },
          'Why does this exist? Before promises were part of the language, there were many libraries with their own versions. So that they all work together, the language only checks: is there a method `then`? This holds for `await`, for `Promise.resolve` and for the return value of a `then`.',
          'That is why an ordinary object should never have a method named `then`. An `await` would call it by surprise.'
        ]
      },
      {
        title: 'They cancel nothing',
        body: [
          'A widespread error: "If one fails, `Promise.all` stops the others." No. It only no longer listens. The requests go on.',
          'And they do not **start** anything either. A request starts when you call `fetch`:',
          { lines: { title: 'When does it start?', lang: 'js', rows: [
            ["const a = fetch('/a');", 'Starts now.'],
            ["const b = fetch('/b');", 'Also now, without waiting for a.'],
            ['await Promise.all([a, b]);', 'Only waits.']
          ] } },
          { word: ['AbortController', 'If you really want to stop the others, you must do it yourself:'] },
          { code: { label: 'stop the others', lang: 'js', src: "const controller = new AbortController();\nconst get = url => fetch(url, { signal: controller.signal }).then(res => {\n  if (!res.ok) throw new Error(url + ': ' + res.status);\n  return res.json();\n});\n\ntry {\n  const [price, stock] = await Promise.all([get('/api/price'), get('/api/stock')]);\n  show(price, stock);\n} catch (error) {\n  controller.abort();          // the other one is no longer needed\n  showError(error);\n}", notes: ['All requests get the same `signal`.', '`res.ok` is checked, because `fetch` does not fail with a 500.'] } },
          { think: { q: 'Two of the requests **change** something, for example "pay" and "send mail". Is aborting a good idea?', a: 'Careful: aborting only stops the waiting. The server may already have done the work. So never rely on it for changes.' } }
        ]
      },
      {
        title: 'Writing Promise.all yourself',
        body: [
          'Think in sentences first, then write:',
          { ordered: ['Return a new promise.', 'Go through the list. For each entry, remember its **place**.', 'Turn each entry into a promise with `Promise.resolve`, because plain values are allowed.', 'When a value comes, put it into its place, and count down.', 'If the counter is 0, everything is there. If one fails: `reject`.'] },
          { figure: 'place' },
          { play: { id: 'own', title: 'Your own promiseAll', wait: 300, js: "function promiseAll(iterable) {\n  return new Promise((resolve, reject) => {\n    const values = [];\n    let waiting = 1;\n    let index = 0;\n\n    const oneDone = () => {\n      waiting--;\n      if (waiting === 0) resolve(values);\n    };\n\n    for (const item of iterable) {\n      const place = index++;\n      waiting++;\n      Promise.resolve(item).then(value => {\n        values[place] = value;\n        oneDone();\n      }, reject);\n    }\n\n    oneDone();\n  });\n}\n\nconst wait = (ms, value) => new Promise(done => setTimeout(() => done(value), ms));\n\npromiseAll([wait(80, 'a'), wait(20, 'b'), 'c']).then(r => console.log(r.join(' ')));\npromiseAll([]).then(r => console.log('empty list:', r.length));\npromiseAll([wait(50, 'a'), Promise.reject(new Error('no'))]).catch(e => console.log(e.message));", task: 'Set `waiting` to 0 at the beginning and delete the last `oneDone()`. Which of the three calls no longer works?' } },
          { think: { q: 'Why do we not check `values.length === items.length`?', a: 'An array becomes long as soon as its **last** place is filled. If the last one arrives first, the length is right and the others are still missing.' } }
        ]
      },
      {
        title: 'The other three in your own words',
        body: [
          'If you can write `all`, the others are short. Always ask the two questions: what does a success do, and what does a failure do?',
          { table: { title: 'What happens with each entry?', head: ['Function', 'A success', 'A failure'], rows: [['`all`', 'store, count down', '`reject` at once'], ['`allSettled`', 'store, count down', 'store, count down'], ['`any`', '`resolve` at once', 'store the error, count down'], ['`race`', '`resolve` at once', '`reject` at once']] } },
          { play: { id: 'others', title: 'Try it: race, allSettled and any', wait: 300, task: 'Read each function and compare it with the table. Then call `any` with two failing promises and catch the error.', js: "function race(list) {\n  return new Promise((resolve, reject) => {\n    for (const item of list) Promise.resolve(item).then(resolve, reject);\n  });\n}\n\nfunction allSettled(list) {\n  return Promise.all(Array.from(list, item =>\n    Promise.resolve(item).then(\n      value => ({ status: 'fulfilled', value }),\n      reason => ({ status: 'rejected', reason })\n    )\n  ));\n}\n\nfunction any(list) {\n  return new Promise((resolve, reject) => {\n    const errors = [];\n    let waiting = 1;\n    const oneFailed = () => {\n      if (--waiting === 0) reject(new AggregateError(errors, 'all failed'));\n    };\n    Array.from(list).forEach((item, place) => {\n      waiting++;\n      Promise.resolve(item).then(resolve, error => {\n        errors[place] = error;\n        oneFailed();\n      });\n    });\n    oneFailed();\n  });\n}\n\nconst ok = (ms, v) => new Promise(done => setTimeout(() => done(v), ms));\nconst bad = (ms, t) => new Promise((_, no) => setTimeout(() => no(new Error(t)), ms));\n\nrace([ok(50, 'slow'), ok(10, 'fast')]).then(v => console.log('race:', v));\nany([bad(10, 'x'), ok(50, 'good')]).then(v => console.log('any:', v));\nallSettled([ok(10, 'a'), bad(20, 'b')]).then(l => console.log(l.map(r => r.status).join(', ')));" } },
          '**Why is `race` so short?** A promise can be finished only once. All entries call `resolve` or `reject`, the first call counts, and the others have no effect. You do not need to check anything.',
          '**Why does `any` begin with 1 again?** For the same reason as in `promiseAll`: so that the empty list works. `any([])` fails at once.',
          { think: { q: 'In `allSettled` each entry gets two functions in `then`. Why can the `Promise.all` around it never fail?', a: 'The second function turns every failure into a normal value. So all entries succeed, and `all` gets no failure at all.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why does the counter begin at 1?', body: [
        'The 1 stands for the loop itself. We take it away at the end with the last `oneDone()`. So the empty list works without a special case, and nothing can become finished while the loop is still running.'
      ] },
      { title: 'Not too many at once', body: [
        'With 1,000 addresses, `Promise.all(urls.map(…))` starts 1,000 requests. For this you need a limit, for example at most 5 at a time. That is a "promise pool" and has a guide of its own.'
      ] },
      { title: 'Required and optional', body: [
        'Give each optional request a `catch` that returns `null`. Then one `Promise.all` is enough for everything: it fails only if a required one fails.'
      ] },
      { title: 'New: Promise.try', body: [
        { word: ['Promise.try', '`Promise.try(fn)` calls `fn` at once. A result becomes a fulfilled promise, and a thrown error becomes a rejected one.'] },
        'Imagine a function that sometimes throws directly and sometimes returns a promise. You would need `try` **and** `.catch`. With `Promise.try(load).catch(show)` one place is enough. `Promise.resolve().then(fn)` does something similar, but `fn` then runs later, as a microtask.',
        'It is in all current browsers since the beginning of 2025. For older ones you need a replacement.'
      ] },
      { title: 'New: withResolvers', body: [
        '`const { promise, resolve, reject } = Promise.withResolvers()` gives you a promise and the two functions separately. That sometimes saves nesting.'
      ] }
    ],
    walk: [
      'A product page in practice: price and stock are necessary, reviews are nice to have:',
      { play: { id: 'page', title: 'Required and optional', wait: 300, js: "const wait = (ms, value) => new Promise(done => setTimeout(() => done(value), ms));\nconst fail = (ms, text) => new Promise((_, no) => setTimeout(() => no(new Error(text)), ms));\n\nasync function loadPage() {\n  const optional = promise => promise.catch(error => {\n    console.log('note:', error.message);\n    return null;\n  });\n\n  const [price, stock, reviews] = await Promise.all([\n    wait(60, 10),\n    wait(40, 3),\n    optional(fail(20, 'reviews are offline'))\n  ]);\n\n  console.log('Price', price, 'stock', stock);\n  console.log(reviews ? reviews.length + ' reviews' : 'no reviews at the moment');\n}\n\nloadPage();", task: 'Let the price fail instead: `fail(60, \'no price\')`. What happens to the page then?' } },
      { lines: { title: 'What happens here', lang: 'js', rows: [
        ['optional(promise)', 'Turns a failure into `null`, and notes it, so that it is not lost.'],
        ['Promise.all([…])', 'All three start at the same moment. The total time is that of the slowest.'],
        ['reviews ? … : …', 'The gap is shown and not hidden.']
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: '`Promise.all` starts the requests.', right: '`fetch` starts them. `all` only waits.' },
      { wrong: 'If one fails, the rest is cancelled.', right: 'The rest goes on. Use an `AbortController`.' },
      { wrong: '`race` gives the first good answer.', right: 'It gives the first that is finished, also a failure. For the first success: `any`.' },
      { wrong: 'With `allSettled`, nothing can go wrong.', right: 'The failures are in the list. Look at `status`.' },
      { wrong: '`values.push(value)` in your own version.', right: 'Remember the place, otherwise the order is wrong.' }
    ],
    say: [
      'I ask two questions: do I need all, and does one failure spoil everything? All and yes: Promise.all. All, but failures are fine: allSettled. The first success: any. The first that is finished: race.',
      'None of them starts or cancels anything. If I no longer need the rest, I abort it with an AbortController. The result keeps the order of the list.',
      'For my own version I return a new promise, remember the place of each entry, wrap it in Promise.resolve, and count down. If one fails, I pass on reject. The empty list must give an empty array.'
    ],
    follow: [
      ['How would you write `allSettled` with `all`?', 'I turn each promise into one that cannot fail: `p.then(value => ({ status: \'fulfilled\', value }), reason => ({ status: \'rejected\', reason }))`, and give this list to `all`.'],
      ['What happens to a second failure with `all`?', 'It is ignored, but does not cause an "unhandled rejection", because `all` is listening to every one.'],
      ['Can you call `resolve` twice?', 'You can, but the second time has no effect. A promise is finished only once. That is why we may simply pass on `reject`.'],
      ['Why not `await` one after the other?', 'If the requests are started one after the other, the times are added. With `all` you wait only as long as the slowest one.'],
      ['What is a thenable?', 'An object with a method `then`. `await` and `Promise.resolve` treat it like a promise. So promises from different libraries work together.'],
      ['How would you write `Promise.race`?', 'I return a new promise and give its `resolve` and `reject` to every entry. The first one decides, because a promise can be finished only once.'],
      ['What is `Promise.try` for?', 'It starts a function and catches direct errors too. So I handle all errors in one `.catch`.']
    ],
    quiz: [
      ['You need user and orders, and without one of them you show nothing. Which function?', '`Promise.all`.'],
      ['Four independent areas of a page?', '`allSettled`, or a `catch` for each one.'],
      ['Three servers with the same data?', '`any`.'],
      ['What does `Promise.all([])` give?', 'An empty array, at once.'],
      ['Which order does the result have?', 'That of the list.'],
      ['How do you cancel the rest?', 'With an `AbortController`.'],
      ['What does `await { then(r) { r(5); } }` give?', '5. The object is a thenable.'],
      ['What does your own `any` do with a failure?', 'It stores the error and counts down. Only when all have failed does it reject.']
    ],
    takeaways: [
      'All or one? Does one failure spoil everything? These two questions choose.',
      'The result keeps the order of the list.',
      'Combinators start nothing and cancel nothing.',
      'Empty list: `all` gives `[]`, `any` fails, `race` waits for ever.',
      'Your own version: place, `Promise.resolve`, counter, `reject`.',
      'All four versions differ only in what a success and what a failure does.',
      'Every object with a method `then` counts as a promise.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 230', title: 'The same three requests, four answers',
        desc: 'A fails after 1, B succeeds after 2, C succeeds after 3. all fails at 1, race fails at 1, any gives B at 2, allSettled gives everything at 3.',
        caption: 'The line shows when each function is finished.',
        svg: `<path class="d-line d-dash" fill="none" d="M100 38 V120 M190 74 V166 M280 110 V200"/>${T(8, 26, 'A', 'd-bold')}${B(30, 8, 70, 28, 'f-red', 'fails')}${T(8, 62, 'B', 'd-bold')}${B(30, 44, 160, 28, 'f-green', 'ok')}${T(8, 98, 'C', 'd-bold')}${B(30, 80, 250, 28, 'f-green', 'ok')}${T(108, 136, 'all: failed', 'd-small')}${T(108, 154, 'race: failed', 'd-small')}${T(198, 182, 'any: B', 'd-small')}${T(276, 218, 'allSettled: all three results', 'd-small d-mid')}`
      },
      {
        id: 'place', viewBox: '0 0 360 160', title: 'Every value into its place',
        desc: 'The third entry arrives first and goes into place 2. The counter falls from 3 to 2.',
        caption: 'So the speed does not matter for the order.',
        svg: `${['0', '1', '2'].map((t, i) => T(60 + i * 90, 20, 'place ' + t, 'd-dim d-small d-mid') + B(20 + i * 90, 28, 80, 40, i === 2 ? 'f-green' : 'f-grey', i === 2 ? 'c' : '…')).join('')}${A('M240 118 V74')}${T(240, 140, 'arrives first', 'd-dim d-small d-mid')}${B(20, 100, 150, 40, 'f-yellow', 'still waiting: 2')}`
      }
    ],
    demos: [
      {
        title: 'Three requests, four functions',
        intro: 'Set what happens to each request, and see what each function gives.',
        markup: `<div class="demo-controls"><label>A (100 ms) <select class="pc" data-i="0"><option value="1">ok</option><option value="0" selected>fails</option></select></label><label>B (200 ms) <select class="pc" data-i="1"><option value="1">ok</option><option value="0">fails</option></select></label><label>C (300 ms) <select class="pc" data-i="2"><option value="1">ok</option><option value="0">fails</option></select></label></div><div class="demo-stage"><ul class="pc-l"></ul></div><p class="demo-readout pc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const ok = [...root.querySelectorAll('.pc')].map(s => s.value === '1'), N = 'ABC', bad = ok.indexOf(false), good = ok.indexOf(true);
            const L = ['all: ' + (bad < 0 ? '[A, B, C] after 300 ms' : 'fails with ' + N[bad] + ' after ' + (bad + 1) * 100 + ' ms'), 'allSettled: three results after 300 ms', 'any: ' + (good < 0 ? 'AggregateError after 300 ms' : N[good] + ' after ' + (good + 1) * 100 + ' ms'), 'race: ' + (ok[0] ? 'A' : 'fails with A') + ' after 100 ms'];
            $('.pc-l').replaceChildren(...L.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
            G.put($('.pc-r'), bad < 0 ? 'If everything works, the four differ only in what they give.' : good < 0 ? 'Now any fails too.' : 'Look at any and race: only one of them forgives a failure.');
          }
          for (const s of root.querySelectorAll('.pc')) s.addEventListener('change', draw); draw();
        },
        read: 'Let only A fail, then only C. For `all`, the time of the failure decides.'
      },
      {
        title: 'Which function?',
        intro: 'Choose for each task.',
        markup: `<div class="demo-stage"><b class="pw-q"></b></div><div class="demo-controls"><button type="button" data-a="all">all</button><button type="button" data-a="allSettled">allSettled</button><button type="button" data-a="any">any</button><button type="button" data-a="race">race</button><button type="button" class="pw-n">Next</button></div><p class="demo-readout pw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Send 20 mails and afterwards show which ones failed', 'allSettled', 'You want the result of each one.'], ['Load the name and the rights of the user, both are needed', 'all', 'Without one of them you cannot go on.'], ['Load a picture from the nearest of three servers', 'any', 'The first success is enough.'], ['Whichever happens first: the answer or 5 seconds', 'race', 'For fetch, AbortSignal.timeout is even better.'], ['A dashboard with six independent boxes', 'allSettled', 'One broken box must not empty the others.']];
          let at = 0;
          function draw() { G.put($('.pw-q'), Q[at][0]); G.put($('.pw-r'), 'Task ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.pw-r'), (b.dataset.a === a ? 'Right. ' : 'Better: ' + a + '. ') + w); });
          $('.pw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Say the two questions aloud each time: all or one? Does a failure spoil it?'
      }
    ],
    prereqs: [['async-js', 'promises and `await`'], ['event-loop', 'when `then` runs'], ['js-objects-arrays', 'arrays and places']],
    related: ['promise-all-allsettled-polyfills', 'concurrency-promise-pool', 'async-await-waterfalls', 'fix-fetch-race', 'promise-internals'],
    staff: [
      'Decide with the product owner which data are required, and never put optional data into the same `all`.',
      'Do not race many short jobs against one long-lived promise: its handlers pile up.',
      'Log every `reason` from `allSettled` and every entry of an `AggregateError`.',
      'For long lists use a pool, because a combinator gets the promises when the work has already begun.'
    ],
    sources: [
      ['MDN: Promise.all()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all'],
      ['MDN: Promise.any()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any'],
      ['MDN: Promise.race(), with the note on long-lived promises', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race'],
      ['ECMAScript specification: Promise objects', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['Web platform status: Promise.try()', 'https://webstatus.dev/features/promise-try'],
      ['TC39 proposal: await dictionary (Promise.allKeyed)', 'https://github.com/tc39/proposal-await-dictionary'],
      ['MDN: Promise.try()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try'],
      ['MDN: Thenables', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#thenables']
    ],
    portal: { good: ['Two questions: every answer or the first one, and does one failure end it? `all`, `allSettled`, `race` and `any` are the four answers.', 'None of them cancels anything. `promiseAll` needs places, `Promise.resolve`, a counter and the empty list.'], code: { lang: 'js', tags: ['javascript', 'promises', 'async'], src: 'function promiseAll(iterable) {\n  return new Promise((resolve, reject) => {\n    const values = [];\n    let waiting = 1, index = 0;\n    const oneDone = () => { if (--waiting === 0) resolve(values); };\n    for (const item of iterable) {\n      const place = index++;\n      waiting++;\n      Promise.resolve(item).then(v => { values[place] = v; oneDone(); }, reject);\n    }\n    oneDone();\n  });\n}' } },
  });
})();
