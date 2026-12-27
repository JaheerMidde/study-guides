(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the microtask queue as a row of boxes, and what has printed.
  const KIND = { A: 'f-green', B: 'f-blue', J: 'f-grey' };
  const fr = (queue, printed, note, k = 'd-dim') => `${T(12, 32, 'microtask queue, front on the left', 'd-bold')}
    ${queue.length ? queue.map(([kind, text], i) => B(12 + i * 176, 46, 164, 56, KIND[kind], [text, kind === 'J' ? R : 'd-text'])).join('') : B(12, 46, 164, 56, 'f-none', ['(empty)', S])}
    ${T(12, 142, 'printed:', 'd-bold')}${T(96, 142, printed, M)}${T(360, 196, note, k + ' d-mid')}`;

  registerGuide('promise-internals', {
    schema: 2,
    id: 'promise-internals', track: 'js', order: 25, level: 'Hard',
    title: 'Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections',
    concepts: ['javascript', 'promises', 'spec', 'async'],
    verified: '2026-12-25',
    goal: 'A dog grooming booking page showed "Deposit taken" before "Slot held" after a harmless refactor, replaced "card declined" with an error about a missing spinner, and once took the whole booking server down because an analytics call failed. All three came from how promises work inside. By the end of this guide you will be able to explain the promise state machine, count the extra microtask turns of handing a promise to a promise, say what settle-once protects you from, predict exactly what `finally` keeps, choose the right combinator, and handle rejections nobody listens to.',
    question: ['Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections.'],
    ask: [
      'Why does returning `Promise.resolve(4)` from a `then` callback cost **two extra** microtask turns?',
      'How is **resolving** a promise with another promise different from **fulfilling** it, and why does only the first call count?',
      'What exactly does `.finally(cb)` return: when does it keep the result and when does it replace it?',
      'How do browsers and Node detect a rejection that nobody handles, and what do they do about it?'
    ],
    plain: 'A promise is a box that is filled once, with a value or an error. What happens when you fill it with another box, why is that slower, what does the "always run this" step keep, and who notices a failure that nobody is waiting for?',
    expects: [
      'That you describe the states and separate **resolved** from **fulfilled**.',
      'That you count the turns: a plain value costs none, a thenable one, a native promise **two**.',
      'That you know `finally` keeps the result unless its callback **throws or rejects**.',
      'That you know what each combinator does with **empty** input and with the first failure.',
      'That you handle rejections at their source and know Node **exits** on an unhandled one by default.'
    ],
    words: [
      ['Pending', 'A promise with no result yet.'],
      ['Fulfilled', 'Settled with a value. `then`\'s first callback receives it.'],
      ['Rejected', 'Settled with a reason, usually an error. `catch` or `then`\'s second callback receives it.'],
      ['Settled', 'Fulfilled or rejected. A settled promise never changes again.'],
      ['Resolved', 'Locked in: either settled, or following another promise or thenable. A resolved promise can still end up rejected.'],
      ['Resolving functions', 'The `resolve` and `reject` pair a promise hands to its executor. They share one flag, so only the first call counts.'],
      ['Thenable', 'Any object with a `then` method. Promises treat it like a promise and call its `then`.'],
      ['Adoption', 'Taking on the fate of a thenable that you were resolved with. It costs extra microtask turns.'],
      ['Reaction job', 'The microtask that runs one `then` callback once its promise has settled.'],
      ['PromiseResolveThenableJob', 'The microtask the specification queues to call a thenable\'s `then` during adoption.'],
      ['Combinator', 'A function that combines several promises into one: `all`, `allSettled`, `race`, `any`.'],
      ['`AggregateError`', 'An error that holds a list of errors in its `errors` property. `Promise.any` rejects with one.'],
      ['Unhandled rejection', 'A rejected promise with no handler attached by the time the host checks. Browsers fire an event; Node exits by default.'],
      ['Fire and forget', 'Starting async work without awaiting it. Fine only if its failure is handled where it starts.']
    ],
    prereqs: [['promise-combinators', 'what all, allSettled, race and any do at the first level'], ['predict-event-loop-output', 'how microtasks are queued and drained'], ['async-errors-boundaries', 'how errors travel through async code']],
    analogy: {
      title: 'the grooming appointment card',
      paras: [
        'The salon writes each appointment on a card and files it under "waiting". When the groomer finishes, the card is stamped "done" or "could not do it", and once stamped it is never changed, even if a second groomer later tries to stamp it again. That is settle-once.',
        'Sometimes the salon cannot finish a booking itself and staples it to a card from the partner salon next door: "same result as theirs". That card is now locked in, but not yet done. Someone has to walk next door, ask, and walk back before it can be stamped. That walk is adoption, and it is why a stapled card is always finished a little later than one stamped directly.'
      ]
    },
    figures: [
      {
        id: 'states', viewBox: '0 0 720 256', title: 'The states of one promise',
        desc: 'Pending on the left, with three arrows. resolve with a plain value leads to fulfilled. resolve with another promise leads to a blue box: pending but resolved, following the other promise, which later leads to fulfilled or rejected. reject, or a throw in the executor, leads to rejected. Bottom: the first call decides; every later call is ignored.',
        caption: '**Resolved is not fulfilled.** A promise resolved with another promise is locked in but still pending, and it may still reject.',
        svg: `${B(12, 95, 160, 60, 'f-yellow', ['pending', 'd-bold'], ['nothing decided', S])}
          ${B(300, 20, 180, 52, 'f-green', ['fulfilled', 'd-bold'], ['with a value', S])}${B(300, 99, 180, 52, 'f-blue', ['pending, resolved', 'd-bold'], ['following another', S])}${B(300, 178, 180, 52, 'f-red', ['rejected', 'd-bold'], ['with a reason', S])}
          ${A('M172 112 L292 50', '-good')}${A('M172 125 H292')}${A('M172 138 L292 200', '-bad')}${A('M390 99 V78', '-good')}${A('M390 151 V172', '-bad')}
          ${T(500, 51, 'resolve("booked")', M)}${T(500, 130, 'resolve(otherPromise)', M)}${T(500, 209, 'reject(err), or a throw', 'd-text')}
          ${T(360, 250, 'the first call decides; every later call is ignored', 'd-dim d-mid')}`
      },
      {
        id: 'adopt', viewBox: '0 0 720 232', title: 'Eight turns of the microtask queue',
        desc: 'A grid of eight turns. Chain A: held in turn 1 and paid in turn 7. Adoption jobs: call then in turn 3 and resolve in turn 5. Chain B: 1 in turn 2, 2 in turn 4, 3 in turn 6 and 4 in turn 8. Because chain A\'s callback returned Promise.resolve("paid"), two jobs sit between held and paid, and chain B overtakes it.',
        caption: 'Returning a native promise from a `then` callback puts **two** jobs between the callback and the next `then`. Measured in Node 24: `held 1 2 3 paid 4`.',
        svg: `${T(12, 76, 'chain A', 'd-bold')}${T(12, 136, 'adoption', 'd-bold')}${T(12, 196, 'chain B', 'd-bold')}
          ${[[0, 50, 'held', 'f-green'], [6, 50, 'paid', 'f-green'], [2, 110, 'call then', 'f-grey'], [4, 110, 'resolve', 'f-grey'], [1, 170, '1', 'f-blue'], [3, 170, '2', 'f-blue'], [5, 170, '3', 'f-blue'], [7, 170, '4', 'f-blue']]
            .map(([col, y, t, k]) => B(102 + col * 76, y, 70, 40, k, [t, t.length > 4 ? R : 'd-text'])).join('')}
          ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => T(137 + (n - 1) * 76, 228, String(n), 'd-dim d-mid')).join('')}${L('M102 214 H710', ' d-dash')}`
      },
      {
        id: 'finally', viewBox: '0 0 720 264', title: 'What finally keeps',
        desc: 'A grid. Columns: after booked, after card declined. If the finally callback returns a value: booked, card declined. If it returns a slow promise: booked after the wait, card declined after the wait. If it throws: its own error in both columns. If it returns a rejected promise: that rejection in both columns.',
        caption: '`finally` **keeps** the result, waiting for any promise its callback returns, unless the callback **throws or rejects**. Then its error replaces the original.',
        svg: `${T(410, 26, 'after "booked"', 'd-dim d-mid')}${T(600, 26, 'after "card declined"', 'd-dim d-mid')}
          ${[['returns a value', ['booked', 'f-green'], ['card declined', 'f-green']], ['returns a slow promise', ['booked, later', 'f-green'], ['card declined, later', 'f-green']], ['throws', ['its own error', 'f-red'], ['its own error', 'f-red']], ['returns a rejected promise', ['that rejection', 'f-red'], ['that rejection', 'f-red']]]
            .map(([a, [b, kb], [c, kc]], i) => `${T(12, 66 + i * 52, a)}${B(320, 42 + i * 52, 180, 38, kb, [b, R])}${B(512, 42 + i * 52, 196, 38, kc, [c, R])}`).join('')}
          ${T(360, 258, 'green: the original result passes through', 'd-dim d-small d-mid')}`
      },
      {
        id: 'combinators', viewBox: '0 0 720 240', title: 'Four combinators, with an empty list',
        desc: 'A table. Promise.all settles when all fulfil or the first rejects; with an empty list it fulfils with an empty array. Promise.allSettled settles when all have settled; empty: fulfils with an empty array. Promise.race settles when the first one settles; empty: never settles. Promise.any settles when the first one fulfils, or rejects when all reject; empty: rejects with an AggregateError.',
        caption: 'Know the empty case: **`race([])` never settles** and `any([])` rejects at once. Both turn up when a list of mirrors or retries happens to be empty.',
        svg: `${T(12, 26, 'combinator', 'd-dim')}${T(330, 26, 'settles when', 'd-dim d-mid')}${T(600, 26, 'with an empty list', 'd-dim d-mid')}
          ${[['Promise.all', 'all fulfil, or the first rejects', 'fulfils with []', 'f-green'], ['Promise.allSettled', 'every one has settled', 'fulfils with []', 'f-green'], ['Promise.race', 'the first one settles', 'never settles', 'f-red'], ['Promise.any', 'the first fulfils, or all reject', 'AggregateError', 'f-yellow']]
            .map(([n, w, e, k], i) => `${T(12, 66 + i * 50, n, 'd-mono')}${B(190, 42 + i * 50, 280, 38, 'f-grey', [w, R])}${B(492, 42 + i * 50, 216, 38, k, [e, R])}`).join('')}`
      },
      {
        id: 'unhandled', viewBox: '0 0 720 226', title: 'Nobody handled the rejection',
        desc: 'Two rows. Browser: a promise rejects, the microtasks finish, a task fires the unhandledrejection event, and the page goes on; a catch added later fires rejectionhandled. Node: a promise rejects, the microtasks finish, there is no handler, the error is printed and the process exits with code 1.',
        caption: 'A browser **reports and carries on**. Node, by default, **prints and exits** with code 1, which takes every other request on that server down with it.',
        svg: `${T(12, 30, 'browser', 'd-bold')}${[['promise rejects', 'f-red'], ['microtasks finish', 'f-grey'], ['unhandledrejection', 'f-yellow'], ['page goes on', 'f-green']].map(([t, k], i) => `${B(12 + i * 176, 42, 160, 46, k, [t, R])}${i < 3 ? A(`M${172 + i * 176} 65 H${184 + i * 176}`) : ''}`).join('')}
          ${T(540, 112, 'a later catch fires rejectionhandled', 'd-dim d-small d-mid')}
          ${T(12, 148, 'Node', 'd-bold')}${[['promise rejects', 'f-red'], ['microtasks finish', 'f-grey'], ['no handler: printed', 'f-red'], ['process exits, code 1', 'f-red']].map(([t, k], i) => `${B(12 + i * 176, 160, 160, 46, k, [t, R])}${i < 3 ? A(`M${172 + i * 176} 183 H${184 + i * 176}`, '-bad') : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'ticks', viewBox: '0 0 720 210', title: 'Why "paid" arrives after 3',
      desc: 'Seven frames of the microtask queue for two chains. Chain A logs held and returns Promise.resolve of paid; chain B logs 1, 2, 3 and 4. 1: the queue holds A held and B 1. 2: held runs; returning a promise queues a job to call its then. 3: 1 runs and queues 2. 4: the job calls the inner promise\'s then, which queues a second job to resolve the outer promise. 5: 2 runs and queues 3. 6: the resolve job runs, which finally queues A paid behind B 3. 7: 3, paid and 4 run, so the output is held 1 2 3 paid 4.',
      svg: `<g class="step-frame" data-caption="Step 1: two promises are already fulfilled, so the first callback of each chain is queued: A logs held, B logs 1.">${fr([['A', 'A: held'], ['B', 'B: 1']], '', 'both chains start in the same turn')}</g>
        <g class="step-frame" data-caption="Step 2: held runs and returns Promise.resolve('paid'). The outer promise cannot just take that value: it must adopt the inner promise, so a job to call its then is queued at the back.">${fr([['B', 'B: 1'], ['J', 'job: call inner.then']], 'held', 'returning a promise queues a job, not the next then', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: 1 runs, and its promise settles, which queues 2.">${fr([['J', 'job: call inner.then'], ['B', 'B: 2']], 'held 1', 'chain B moves on')}</g>
        <g class="step-frame" data-caption="Step 4: the job calls inner.then with the outer promise's resolve and reject. The inner promise is already fulfilled, so that then queues a reaction job, which will call resolve.">${fr([['B', 'B: 2'], ['J', 'job: resolve outer']], 'held 1', 'second extra job', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: 2 runs and queues 3.">${fr([['J', 'job: resolve outer'], ['B', 'B: 3']], 'held 1 2', 'chain B is now two turns ahead')}</g>
        <g class="step-frame" data-caption="Step 6: the resolve job runs. Only now is the outer promise fulfilled with 'paid', and only now is A's next callback queued, behind 3.">${fr([['B', 'B: 3'], ['A', 'A: paid']], 'held 1 2', 'the outer promise settles at last')}</g>
        <g class="step-frame" data-caption="Step 7: 3, paid and 4 run in turn. With a plain value instead of Promise.resolve, the output would have been held 1 paid 2 3 4.">${fr([], 'held 1 2 3 paid 4', 'two extra turns, measured in Node 24.24.0', 'd-good')}</g>`
    }],
    bigPicture: [
      'Inside, a promise is a small state machine with two lists of waiting callbacks. It starts pending. The first call to `resolve` or `reject` decides it, and every later call is ignored. When it settles, each waiting callback becomes a microtask.',
      { figure: 'states' },
      'Everything in this guide follows from three details of that machine. Resolving with something that has a `then` method means **adopting** it, which takes extra turns. `finally` is built on top of `then` with special rules for what it keeps. And a rejection that no callback is waiting for is noticed by the host, the browser or Node, which each react in their own way.'
    ],
    stepsIntro: ['The page is `groom.example`, the booking page of Pawprint Grooming. Lou books a bath and trim for their dog Pickle on Saturday at 10:30: £38, with an £8 deposit. Agnieszka, the groomer, gets the booking on a tablet; Tariq maintains the code, which also runs on a Node server that renders the pages. Every output below was run in Node 24.24.0; the browser\'s rejection events follow the HTML Standard.'],
    steps: [
      {
        title: 'keep resolved and fulfilled apart',
        body: [
          'The executor of `new Promise` receives two functions. They share one "already resolved" flag, so the first call wins and the rest do nothing: `resolve("booked")` followed by `reject(new Error("late"))` leaves the promise fulfilled with "booked". That rule protected Tariq from the old payment widget, which on a slow network called its success callback and then its failure callback.',
          'Calling `resolve` with a value that has a `then` method does not fulfil the promise. It **resolves** it: locks it to that thenable\'s fate. So `new Promise(resolve => resolve(Promise.reject(new Error("card declined"))))` is resolved at once and later **rejects** with "card declined". When people say "resolve", they often mean "fulfil"; in an interview, say which you mean.'
        ]
      },
      {
        title: 'count the turns of adoption',
        body: [
          { stepper: 'ticks' },
          'When a `then` callback returns a native promise, the outer promise must adopt it. The specification queues `NewPromiseResolveThenableJob` to call the inner promise\'s `then`. The inner promise is already fulfilled, so that `then` queues a reaction job, which finally resolves the outer promise. Only then is the next `then` of the chain queued. Two jobs, two extra turns.',
          { figure: 'adopt' },
          'A thenable that is not a native promise costs **one** extra turn in the measured run, because its `then` resolves the outer promise directly when the job calls it. A plain value costs none. Tariq\'s refactor made `holdSlot()` return `Promise.resolve(slot)` instead of `slot`, and the "Slot held" toast fell two turns behind the deposit chain. The bug was not the turns. It was code that relied on them.'
        ]
      },
      {
        title: 'use Promise.resolve, await and return await knowingly',
        body: [
          '`Promise.resolve(p)` returns `p` itself when `p` is a native promise of the same constructor: no wrapper, no extra turns. `new Promise(r => r(p))` always makes a new promise and pays for adoption. Wrapping a promise you already have in `new Promise` is the "explicit construction" habit; it is slower and easy to get wrong.',
          '`await` uses the same `PromiseResolve` step, so awaiting a native promise costs one turn, like awaiting a plain value. An `async` function that ends with `return p` must adopt `p` for its own result promise, which costs the two turns. `return await p` waits inside the function instead and, in Node 24, its caller\'s `then` ran **one turn earlier** than with `return p`. It also keeps the function in the stack trace and lets a `try` around it catch the rejection.'
        ]
      },
      {
        title: 'treat foreign thenables with care',
        body: [
          'A thenable from an old library is called, not trusted. Its `then` runs in a microtask, never synchronously, so `Promise.resolve(widgetResult)` returns before the widget\'s code runs. If its `then` calls both callbacks, the first wins. If reading `then` throws, or `then` throws before calling either callback, the promise rejects with that error. If `then` never calls back, the promise stays pending for ever.',
          'That last case is the dangerous one. Wrap old callback APIs once, in a function that resolves or rejects on each path **and** on a timeout. The fourth walk shows Tariq\'s wrapper: it settles once whatever the widget does, and gives up after 15 seconds with a clear error instead of an endless spinner.'
        ]
      },
      {
        title: 'predict what finally keeps',
        body: [
          { figure: 'finally' },
          '`finally(cb)` calls `cb` with no arguments, whatever happened. If `cb` returns a value, the value is ignored and the original result passes through. If `cb` returns a promise, `finally` waits for it and then passes the original result through. If `cb` throws, or returns a promise that rejects, **its** error replaces the original.',
          'That last rule caused Tariq\'s second bug. The cleanup `finally(() => spinner.remove())` threw when the spinner element had already gone, and Lou saw "Cannot read properties of null (reading \'remove\')" instead of "card declined". Cleanup code must not throw: guard it, or catch inside it, so the real error survives.'
        ]
      },
      {
        title: 'choose the combinator by what failure means',
        body: [
          { figure: 'combinators' },
          'Booking needs the slot, the groomer and the deposit check; if one fails, the booking fails, so `Promise.all` fits and fails fast with the first rejection. A dashboard that shows whatever arrived fits `Promise.allSettled`, which never rejects and returns a status for each. `race` settles with whichever settles first, success or failure, which is why it is used for timeouts. `any` waits for the first success and rejects only if all fail, with an `AggregateError` holding every error.',
          'Losers are not cancelled. When `race` picks a timeout, the slow request keeps running and its result is ignored. Pass an `AbortSignal` if the work should stop, as the guide on cancellation explains.'
        ]
      },
      {
        title: 'never leave a rejection without a handler',
        body: [
          { figure: 'unhandled' },
          'A promise that rejects with no handler attached is reported by the host. Browsers do it after the microtask checkpoint: they queue a task that fires `unhandledrejection` on the window, which error monitoring can listen to, and the page carries on. A handler attached later fires `rejectionhandled`. A handler attached in a later microtask of the same turn is in time, and nothing is reported.',
          'Node is stricter. Since Node 15 the default is to treat an unhandled rejection like an uncaught exception: print it and exit with code 1. On Pawprint\'s server a fire-and-forget `sendAnalytics()` checked `res.ok` and threw when the analytics service returned 503. Its promise rejected, nobody was listening, and the process exited, failing every booking on it until it restarted. The fix is to handle the rejection where the work starts, `.catch(err => log(err))`, not to silence the process.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: why code must not depend on turn counts, how to make cleanup and errors trustworthy, how to bring old APIs into the promise world, and what to do with unhandled rejections in production.',
    staffPoints: [
      { title: 'Turn counts explain bugs; they must not fix them', body: [
        'Knowing that adoption costs two turns explains why the toasts swapped. It does not justify reordering code to win the race back. The robust fix writes the order down: await the slot, then the deposit, then show the toasts in sequence. Any change in an engine, a library or one function\'s return type can shift turns again.'
      ] },
      { title: 'Make cleanup unable to hide the real error', body: [
        'Every `finally` and every cleanup in a `catch` is a place where a second error can replace the first. Keep cleanup small, guard it with checks such as `?.`, and if it must do risky work, catch inside it and log, so the original error reaches the user and the logs.',
        'Error monitoring should record the original error with its cause chain. `new Error("booking failed", { cause: err })` keeps both when you do want to add context.'
      ] },
      { title: 'Wrap old APIs once, with a timeout', body: [
        'A callback API that may call back twice, never, or with both callbacks belongs behind one small wrapper that returns a promise. The promise\'s settle-once rule removes the double call; a timer removes "never". Everything else in the code base then speaks promises only.',
        { callout: { kind: 'version', paras: ['`Promise.withResolvers()` (ES2024) gives a promise with its `resolve` and `reject` outside an executor, and `Promise.try(fn)` (ES2025) turns a synchronous throw in `fn` into a rejection. Both exist in Node 24.24.0; check browser support before relying on them in a page.'] } }
      ] },
      { title: 'Keep the crash, fix the source', body: [
        'Node\'s exit on an unhandled rejection is a feature: it stops a process whose state may be broken. Installing `process.on("unhandledRejection", () => {})` to keep it alive hides bugs. Use such a handler to log with context and then shut down cleanly, and fix each rejection at its source.',
        'In the browser, listen to `unhandledrejection` in your error reporting so these failures are counted, and treat any recurring one as a bug to fix, not noise to filter.'
      ] }
    ],
    walks: [
      { label: 'booking.js: before, three promise bugs', lang: 'js',
        code: `// booking.js (before): Pawprint Grooming, runs in the page and on the server
export function book(slot, card) {
  showSpinner();
  // 1. the toasts rely on microtask turns between two independent chains
  holdSlot(slot).then(held => toast(\`Slot held: \${held.time}\`));
  takeDeposit(card, 8).then(d => toast(\`Deposit taken: £\${d.amount}\`));

  // 2. cleanup that can throw replaces the real error
  return payWithWidget(oldWidget, 38)
    .finally(() => document.querySelector('.spinner').remove());
}

// holdSlot returned slot; after a refactor it returns Promise.resolve(slot)
const holdSlot = slot => Promise.resolve({ time: slot });

// 3. fire and forget, with nobody listening for its failure
export function afterRender(event) {
  sendAnalytics(event);          // returns a promise that may reject
}`,
        notes: [
          'The two chains are independent, so their order depends on how many turns each takes. Returning `Promise.resolve(...)` from `holdSlot` added turns and swapped the toasts.',
          'If `.spinner` is gone, `remove()` throws inside `finally`, and that error replaces whatever the payment did, "card declined" included.',
          '`sendAnalytics(event)` is never awaited and never caught. In the browser that fires `unhandledrejection`; on the Node server it ended the process.'
        ] },
      { label: 'ticks.mjs: what handing a promise to a promise costs', lang: 'js',
        code: `// ticks.mjs: the cost of handing a promise to a promise. Run: node ticks.mjs
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = [];
function race(firstReturns) {
  Promise.resolve().then(() => { out.push('held'); return firstReturns(); }).then(v => out.push(v));
  Promise.resolve().then(() => out.push(1)).then(() => out.push(2)).then(() => out.push(3)).then(() => out.push(4));
}
for (const [name, fn] of [
  ['plain value', () => 'paid'],
  ['Promise.resolve', () => Promise.resolve('paid')],
  ['thenable', () => ({ then(ok) { ok('paid'); } })]
]) {
  race(fn); await sleep(5);
  console.log(name.padEnd(16), out.join(' ')); out.length = 0;
}
async function returnP() { return Promise.resolve('p'); }
async function returnAwaitP() { return await Promise.resolve('p'); }
returnP().then(() => out.push('return p'));
returnAwaitP().then(() => out.push('return await p'));
Promise.resolve().then(() => out.push(1)).then(() => out.push(2)).then(() => out.push(3));
await sleep(5);
console.log('async return    ', out.join(' '));

// Output in Node 24.24.0:
// plain value      held 1 paid 2 3 4
// Promise.resolve  held 1 2 3 paid 4
// thenable         held 1 2 paid 3 4
// async return     1 return await p 2 return p 3`,
        notes: [
          'Each run starts two chains in the same turn and records the order. Only what the first callback returns changes.',
          'A plain value: no extra turn. A native promise: two (the thenable job and the reaction job). A plain thenable: one, because its `then` calls `ok` directly inside the job.',
          'The last line compares an `async` function\'s `return p` with `return await p`. The second is one turn faster here, and it keeps the function in stack traces.'
        ] },
      { label: 'settle.mjs: settle once, resolve is not fulfil, what finally keeps', lang: 'js',
        code: `// settle.mjs: settle once, resolve is not fulfil, and what finally keeps. Run: node settle.mjs
const show = async (name, p) => {
  try { console.log(name.padEnd(30), 'fulfilled:', await p); }
  catch (e) { console.log(name.padEnd(30), 'rejected:', e.message); }
};
const declined = () => Promise.reject(new Error('card declined'));

await show('resolve(a rejected promise)', new Promise(resolve => resolve(declined())));
await show('first call wins', new Promise((resolve, reject) => { resolve('booked'); reject(new Error('late')); }));
await show('widget calls ok, then fail', Promise.resolve({ then(ok, fail) { ok('booked'); fail(new Error('timeout')); } }));
await show('then getter throws', Promise.resolve({ get then() { throw new Error('bad widget'); } }));

await show('finally returns a value', Promise.resolve('booked').finally(() => 'spinner gone'));
await show('finally on a rejection', declined().finally(() => 'spinner gone'));
await show('finally throws', declined().finally(() => { null.remove(); }));
await show('finally rejects', Promise.resolve('booked').finally(() => Promise.reject(new Error('log failed'))));

// Output in Node 24.24.0:
// resolve(a rejected promise)    rejected: card declined
// first call wins                fulfilled: booked
// widget calls ok, then fail     fulfilled: booked
// then getter throws             rejected: bad widget
// finally returns a value        fulfilled: booked
// finally on a rejection         rejected: card declined
// finally throws                 rejected: Cannot read properties of null (reading 'remove')
// finally rejects                rejected: log failed`,
        notes: [
          'The first line is the resolved-not-fulfilled case: locked in at once, rejected later.',
          'The next three are settle-once and foreign thenables: the first call wins, and an error while reading or calling `then` becomes a rejection.',
          'The last four are the `finally` grid from step 5, including the exact message that replaced "card declined" on Pawprint\'s page.'
        ] },
      { label: 'booking.js: after, the order in code and every promise settled', lang: 'js',
        code: `// booking.js (after): the order is written in code, cleanup cannot throw, every promise settles
export async function book(slot, card, ui) {
  ui.showSpinner();
  try {
    const [held] = await Promise.all([holdSlot(slot), checkGroomer(slot)]);
    const deposit = await takeDeposit(card, 8);
    ui.toast(\`Slot held: \${held.time}\`);          // first, because the code says so
    ui.toast(\`Deposit taken: £\${deposit.amount}\`);
    return { held, deposit };
  } finally {
    ui.spinner?.remove();                          // a missing spinner is not an error
  }
}

// The old payment widget, wrapped so that it settles once and always settles.
export function payWithWidget(widget, amount, ms = 15000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('payment widget timed out')), ms);
    widget.charge(amount, {
      success: receipt => { clearTimeout(timer); resolve(receipt); },
      failure: err => { clearTimeout(timer); reject(err); }
    });
  });
}

// Fire and forget, on purpose: the rejection is handled where it starts.
export function sendAnalytics(event) {
  fetch('https://groom.example/analytics', { method: 'POST', body: JSON.stringify(event), keepalive: true })
    .then(res => { if (!res.ok) throw new Error(\`status \${res.status}\`); })   // a 503 does not reject by itself
    .catch(err => console.warn('analytics lost:', err.message));
}`,
        notes: [
          '`Promise.all` runs the two checks together and fails fast; the toasts come after both awaits, in the order written. The `finally` cleanup uses `?.`, so it cannot throw over the real error.',
          'The widget wrapper settles once whatever the widget does, and the timer turns "never called back" into a clear rejection after 15 seconds.',
          'Run in Node 24 with stand-ins: a good card gave both toasts in order, a declined card kept "card declined", a widget calling both callbacks gave the receipt, a silent widget timed out, and an analytics call that got a real 503 from a small local server logged "analytics lost: status 503" while the process stayed alive. `fetch` itself fulfils on a 503; it only rejects when no answer arrives. So without the `res.ok` line, nothing would be logged.'
        ] }
    ],
    demos: [
      {
        title: 'Race the two chains',
        intro: 'Choose what chain A\'s first callback returns. The demo really runs both chains in your browser and shows the order they printed in.',
        markup: `<div class="demo-controls"><label>Chain A returns <select class="pr-ret"><option value="value">a plain value</option><option value="promise">Promise.resolve(value)</option><option value="thenable">a thenable</option><option value="async">the result of an async function</option></select></label><button type="button" class="pr-run">Run both chains</button></div>
          <div class="demo-stage"><p>Printed: <strong class="pr-out"></strong></p><p>Extra turns before "paid": <strong class="pr-extra"></strong></p></div><p class="demo-readout pr-read" aria-live="polite"></p>`,
        css: '.pr-out{font-family:ui-monospace,Menlo,Consolas,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const makers = {
            value: () => 'paid',
            promise: () => Promise.resolve('paid'),
            thenable: () => ({ then(ok) { ok('paid'); } }),
            async: () => (async () => 'paid')()
          };
          const why = {
            value: 'A plain value fulfils the next promise at once.',
            promise: 'A native promise must be adopted: one job calls its then, a second job resolves the outer promise.',
            thenable: 'The job calls the thenable\'s then, which resolves the outer promise directly: one extra turn.',
            async: 'An async function returns a native promise, so this costs the same as Promise.resolve.'
          };
          let runId = 0;
          function run() {
            const out = [], kind = $('.pr-ret').value, id = ++runId;
            Promise.resolve().then(() => { out.push('held'); return makers[kind](); }).then(v => out.push(v));
            Promise.resolve().then(() => out.push('1')).then(() => out.push('2')).then(() => out.push('3')).then(() => out.push('4'));
            setTimeout(() => {
              if (id !== runId) return;
              G.put($('.pr-out'), out.join(' '));
              G.put($('.pr-extra'), String(out.indexOf('paid') - 2));
              G.put($('.pr-read'), why[kind]);
            }, 30);
          }
          $('.pr-run').addEventListener('click', run); $('.pr-ret').addEventListener('change', run);
          run();
        },
        read: 'A plain value gives held 1 paid 2 3 4, Promise.resolve gives held 1 2 3 paid 4, a thenable lands in between. If your browser shows something else, the engine has changed an optimisation, which is exactly why code must not rely on it.'
      },
      {
        title: 'Who wins in finally?',
        intro: 'Choose how the booking ends and what the cleanup in `finally` does. The demo runs the real promise chain in your browser.',
        markup: `<div class="demo-controls"><label>The booking <select class="fi-orig"><option value="ok">succeeds with "booked"</option><option value="fail">fails with "card declined"</option></select></label><label>The cleanup <select class="fi-cb"><option value="value">returns "spinner gone"</option><option value="slow">returns a promise that waits 400 ms</option><option value="throw">throws: spinner is null</option><option value="reject">returns a rejected promise</option></select></label><button type="button" class="fi-run">Run</button></div>
          <div class="demo-stage"><p>Result: <strong class="fi-out"></strong></p><p>Waited: <strong class="fi-ms"></strong></p></div><p class="demo-readout fi-read" aria-live="polite"></p>`,
        css: '.fi-out.is-bad{color:#f87171}:root[data-theme="light"] .fi-out.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cbs = {
            value: () => 'spinner gone',
            slow: () => new Promise(r => setTimeout(() => r('done waiting'), 400)),
            throw: () => { const spinner = null; return spinner.remove(); },
            reject: () => Promise.reject(new Error('cleanup log failed'))
          };
          let runId = 0;
          function run() {
            const id = ++runId, orig = $('.fi-orig').value, cb = $('.fi-cb').value, t0 = performance.now();
            const start = orig === 'ok' ? Promise.resolve('booked') : Promise.reject(new Error('card declined'));
            G.put($('.fi-out'), 'waiting…'); G.put($('.fi-ms'), '');
            start.finally(cbs[cb]).then(
              v => show('fulfilled with "' + v + '"', false),
              e => show('rejected with "' + e.message + '"', true));
            function show(text, bad) {
              if (id !== runId) return;   // a newer run has started; its result wins
              G.put($('.fi-out'), text); $('.fi-out').classList.toggle('is-bad', bad);
              G.put($('.fi-ms'), Math.round(performance.now() - t0) + ' ms');
              const replaced = cb === 'throw' || cb === 'reject';
              G.put($('.fi-read'), replaced ? 'The cleanup\'s own error replaced the original result.' : 'The original result passed through' + (cb === 'slow' ? ', after finally waited for the cleanup\'s promise.' : '; the cleanup\'s return value was ignored.'));
            }
          }
          $('.fi-run').addEventListener('click', run); $('.fi-orig').addEventListener('change', run); $('.fi-cb').addEventListener('change', run);
          run();
        },
        read: 'Try "fails with card declined" with "throws": the message Lou saw is the cleanup\'s, not the payment\'s. Then try the slow promise: the result is the original, about 400 ms later.'
      }
    ],
    mistakes: [
      { wrong: 'Resolved and fulfilled mean the same thing.', right: 'A promise resolved with another promise is locked in but still pending, and it rejects if that promise rejects.' },
      { wrong: '`return x` and `return Promise.resolve(x)` in a `then` callback behave the same.', right: 'The value is the same, the timing is not: returning a native promise costs two extra microtask turns.' },
      { wrong: '`new Promise(r => r(p))` is a clean way to make sure I have a promise.', right: 'Use `Promise.resolve(p)`, which returns `p` itself when it already is a native promise, and costs no adoption.' },
      { wrong: '`finally` receives the result and can change it with its return value.', right: 'It receives nothing, and its return value is ignored. Only a throw or a rejected promise from it changes the result.' },
      { wrong: 'A throw anywhere inside `new Promise` rejects it.', right: 'Only a synchronous throw in the executor does. A throw in a timer callback inside it is an uncaught exception, and the promise stays pending.' },
      { wrong: '`Promise.race` cancels the losers.', right: 'It ignores them. They keep running unless you stop them, for example with an `AbortSignal`.' },
      { wrong: 'An unhandled rejection just prints a warning.', right: 'In Node 15 and later it exits the process by default. Handle rejections where the work starts.' }
    ],
    say: [
      'A promise is a state machine. The resolve and reject functions share one flag, so the first call wins. Resolve is not fulfil: resolving with a thenable locks the promise to it, and it can still reject.',
      'Adopting costs turns. Returning a native promise from a then callback queues a job to call its then, which queues a reaction job that finally resolves the outer promise, so the next then runs two turns later. A plain thenable costs one turn in V8, a plain value none. Promise.resolve of a native promise returns it unchanged, and return await in an async function is a turn faster than return p.',
      'finally calls its callback with no arguments and keeps the original result, waiting for any promise the callback returns, unless the callback throws or rejects, in which case that error replaces the result. That is how cleanup code can hide the real error.',
      'For combinators: all fails fast, allSettled never rejects, race settles with the first to settle and never settles for an empty list, any rejects with an AggregateError when all fail. Unhandled rejections fire unhandledrejection in browsers and exit Node by default, so I handle every rejection where the work starts.'
    ],
    follow: [
      ['Why does the specification need a separate job to call a thenable\'s `then`?', 'So that foreign code never runs synchronously inside `resolve`. Calling `then` in a fresh microtask gives every thenable the same timing and stops a thenable from running in the middle of someone else\'s code. The cost is the extra turn.'],
      ['Is `return await p` always better than `return p` in an async function?', 'Inside a `try` block it is required if you want the `catch` to see the rejection. Elsewhere it is a style choice; in current V8 it is also a turn faster and keeps the function in async stack traces. The old advice that `return await` is slower dates from before engines optimised `await`.'],
      ['How would you test that a function never leaves an unhandled rejection?', 'In Node, run the tests with the default `--unhandled-rejections=throw` and fail on any `unhandledRejection` event. In the browser tests, listen for `unhandledrejection` and fail the test if it fires. Both catch fire-and-forget calls that forgot their `catch`.'],
      ['Why does `Promise.race([])` never settle instead of throwing?', 'It settles with the first input that settles, and an empty list has none. That is consistent, but it bites when the list is built at runtime: a race between zero mirrors and a timeout is fine only if the timeout is in the list too.'],
      ['When do you use `Promise.withResolvers()`?', 'When the code that resolves the promise is not in the same place as the code that creates it, such as an event that answers a request made earlier. It replaces the pattern of copying `resolve` out of an executor into an outer variable, which was correct but easy to get wrong.']
    ],
    quiz: [
      ['`new Promise((res, rej) => { res(1); rej(new Error("x")); res(2); })` What is the result?', 'Fulfilled with `1`. The first call wins; the others are ignored.'],
      ['`new Promise(res => res(Promise.reject(new Error("no"))))` What is the result?', 'Rejected with "no". It was resolved with a rejected promise and adopted its fate.'],
      ['In a `then` callback, `return Promise.resolve(4)` instead of `return 4`. How many extra turns before the next `then`?', 'Two: the thenable job and the reaction job that resolves the outer promise.'],
      ['`Promise.resolve("A").finally(() => "B")` What is the result?', 'Fulfilled with "A". The callback\'s return value is ignored.'],
      ['`Promise.reject(new Error("E")).finally(() => { throw new Error("F"); })` What is the result?', 'Rejected with "F". A throw in the callback replaces the original result.'],
      ['`Promise.any([])` What happens?', 'It rejects at once with an `AggregateError` whose `errors` list is empty.'],
      ['On a Node 24 server, an async function rejects and nothing catches it. What happens by default?', 'Node prints the error and the process exits with code 1.']
    ],
    takeaways: [
      'A promise settles once: the first call to resolve or reject wins.',
      'Resolved is not fulfilled; a promise resolved with another promise follows its fate and may reject.',
      'Returning a native promise from a callback costs two extra turns, a thenable one, a plain value none.',
      '`Promise.resolve(p)` returns a native `p` unchanged; `new Promise(r => r(p))` wraps and adopts.',
      '`finally` keeps the result and waits for its callback\'s promise, unless the callback throws or rejects.',
      '`race([])` never settles, `any([])` rejects, and no combinator cancels the losers.',
      'Browsers fire `unhandledrejection`; Node exits by default, so handle rejections where work starts.',
      'Explain bugs with turn counts, but write the order you need into the code.'
    ],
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
      ['V8 blog: Faster async functions and promises', 'https://v8.dev/blog/fast-async']
    ],
    portal: {
      good: [
        'A promise settles once; resolve is not fulfil (resolving with a thenable adopts it); returning a native promise from a callback costs two extra microtask turns, a thenable one.',
        '`finally` keeps the result unless its callback throws or rejects; `race([])` never settles, `any([])` rejects; Node exits on an unhandled rejection by default, so catch at the source.'
      ],
      code: { lang: 'js', tags: ['javascript', 'promises', 'spec', 'async'], src: "Promise.resolve('booked').finally(() => 'x');            // booked\nPromise.reject(new Error('declined')).finally(() => { throw new Error('cleanup'); }); // cleanup\nsendAnalytics(e).catch(err => log(err));                // never unhandled" }
    }
  });
})();
