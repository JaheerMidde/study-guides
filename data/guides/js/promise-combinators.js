(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Time axis for the stations: 0.6 units for one millisecond, starting at x = 90.
  const X = ms => 90 + ms * 0.6;
  // One stepper frame: three places of the array and the counter.
  const fr = (time, slots, waiting, line, note, k = 'd-dim') => `${T(12, 24, time, 'd-dim')}${T(270, 24, 'values', 'd-bold d-mid')}${T(596, 24, 'waiting', 'd-bold d-mid')}
    ${[0, 1, 2].map(i => { const v = slots[i]; return `${B(60 + i * 140, 36, 130, 60, v === undefined ? 'f-grey' : v === '' ? 'f-yellow' : 'f-green', v === undefined ? ['not there', S] : v === '' ? ['hole', 'd-warn'] : [v, 'd-bold'])}${T(125 + i * 140, 114, 'place ' + i, 'd-dim d-small d-mid')}`; }).join('')}
    ${B(536, 36, 120, 60, waiting === 0 ? 'f-green' : 'f-blue', [String(waiting), 'd-title'])}${T(360, 146, line, 'd-mono d-mid')}${T(360, 172, note, k + ' d-mid')}`;

  registerGuide('promise-combinators', {
    schema: 2,
    id: 'promise-combinators', track: 'js', order: 11, level: 'Medium',
    title: 'Promise.all, allSettled, race and any: pick the right one, then implement promiseAll',
    concepts: ['javascript', 'promises', 'async', 'polyfills'],
    verified: '2026-12-25',
    goal: 'Elin keeps a lighthouse. A board on the wall shows the wind at four weather stations out at sea, and each station answers in its own time, or not at all. One word in the code decides whether a broken station leaves a gap in the board or empties it. By the end of this guide you will be able to choose between the four combinators with two questions, say what each does with an empty list, stop the requests that nobody needs, set a time limit that tidies up after itself, and write `promiseAll` without the usual mistakes.',
    question: ['Promise.all, allSettled, race and any: pick the right one, then implement promiseAll.'],
    ask: [
      'Compare **`Promise.all`**, **`allSettled`**, **`race`** and **`any`**.',
      'What happens with an **empty list** and with plain values?',
      'Does `Promise.all` **cancel** the other requests if one fails?',
      'Write **`promiseAll(iterable)`** yourself.'
    ],
    plain: 'You ask several places at the same time. Do you need all the answers or only one? And what should happen if one of them fails? JavaScript has a function for each of the four combinations.',
    expects: [
      'That you choose by **what a failure means**, and not by habit.',
      'That you know the four results for an **empty list**, above all the one that never settles.',
      'That you say clearly: these functions **start nothing and stop nothing**.',
      'That your `promiseAll` keeps the **order of the input** and counts with a counter.',
      'That you know when a losing promise causes an **unhandled rejection**, and when it does not.'
    ],
    words: [
      ['Combinator', 'A function that takes several promises and gives back one promise for all of them.'],
      ['Fulfilled', 'The promise has a value.'],
      ['Rejected', 'The promise has failed and has a reason, usually an error.'],
      ['Settled', 'Fulfilled or rejected. A promise settles once and stays that way.'],
      ['Iterable', 'Anything that `for...of` can walk through: an array, a `Set`, a string, a generator.'],
      ['Thenable', 'An object with a `then` method. Promises treat it like a promise, also if it comes from an old library.'],
      ['Fail fast', 'To reject at the first failure, without waiting for the others.'],
      ['`AggregateError`', 'One error that carries a list of errors in its property `errors`.'],
      ['`AbortController`', 'An object with a signal. Calling `abort()` tells everybody who holds the signal to stop.'],
      ['`AbortSignal.any()`', 'Makes one signal out of several. It aborts as soon as one of them does.'],
      ['Unhandled rejection', 'A promise failed, and at that moment nobody had attached a handler.'],
      ['Executor', 'The function that you give to `new Promise`. It runs at once.'],
      ['Place', 'The position in the result array. It belongs to the position in the input.'],
      ['Pending', 'Not decided yet. A promise can stay pending for ever.']
    ],
    prereqs: [['async-js', 'promises, `await` and `response.ok`'], ['event-loop', 'when `then` handlers run'], ['js-objects-arrays', '`map` and the difference between a hole and `undefined`']],
    analogy: {
      title: 'four boats and one question',
      paras: [
        'Before there were radios, the keeper sent out four boats to ask for the wind. What happened next depended on the question. The storm warning needed **every** number, so one boat that came back empty made the calculation impossible (`all`). The board on the wall waited for all the boats, with a note "no answer" beside one name (`allSettled`).',
        'If the question was only how it looks out there, the **first boat with a number** was enough (`any`). And if the order was "whoever is back first, with or without news", that is `race`. One thing is the same each time: the other boats do not hear about it. They go on rowing until somebody calls them back.'
      ]
    },
    figures: [
      {
        id: 'choose', viewBox: '0 0 720 268', title: 'Two questions, four answers',
        desc: 'A table with two rows and two columns. Rows: do I wait for every one, or for the first one? Columns: a failure ends it, or a failure does not end it. Every one and failure ends it: Promise.all. Every one and failure does not end it: allSettled. The first one and failure ends it: race. The first one and failure does not end it: any.',
        caption: 'First ask **how many** answers you need. Then ask what **one failure** should do.',
        svg: `${T(300, 26, 'one failure ends it', 'd-bad d-mid')}${T(566, 26, 'one failure does not end it', 'd-good d-mid')}${T(12, 86, 'I wait for', 'd-dim')}${T(12, 106, 'every one', 'd-bold')}${T(12, 200, 'I wait for', 'd-dim')}${T(12, 220, 'the first one', 'd-bold')}
          ${[['Promise.all', 'the storm warning', 'needs all four numbers', 'f-red'], ['Promise.allSettled', 'the board on the wall', 'shows "no answer" as well', 'f-green'], ['Promise.race', 'an answer or the time limit', 'whichever comes first', 'f-red'], ['Promise.any', 'the wind out there, now', 'from any station that works', 'f-green']].map(([a, b, c, k], i) => B(170 + (i % 2) * 272, 42 + Math.floor(i / 2) * 114, 260, 98, k, [a, 'd-mono d-bold'], [b, 'd-text'], [c, S])).join('')}`
      },
      {
        id: 'evening', viewBox: '0 0 720 312', title: 'The same evening, four results',
        desc: 'A time axis from 0 to 900 milliseconds. Gull fails at 200. Skerry answers 18 knots at 300. Cape answers 24 knots at 500. Rock answers 31 knots at 900. Below: any is fulfilled with 18 knots at 300, Promise.all rejects at 200, race rejects at 200, allSettled is fulfilled with four entries at 900.',
        caption: 'Drawn to scale. The stations are the same in all four cases. Only the **moment** and the **result** differ.',
        svg: `${[[0, 166], [200, 236], [300, 206], [500, 166], [900, 266]].map(([t, y]) => `${L(`M${X(t)} 22 V${y}`, 'd-line d-dash')}${T(X(t), 14, t + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${[['Gull', 200, 'fails', 'f-red'], ['Skerry', 300, '18 knots', 'f-blue'], ['Cape', 500, '24 knots', 'f-blue'], ['Rock', 900, '31 knots', 'f-blue']].map(([n, ms, t, k], i) => `${T(80, 46 + i * 34, n, 'd-end')}${B(X(0), 28 + i * 34, ms * 0.6, 26, k, [t, 'd-small'])}`).join('')}
          ${[['any', 300, 'fulfilled: 18 knots', 'f-green'], ['all', 200, 'rejects with the error of Gull', 'f-red'], ['race', 200, 'rejects with the error of Gull', 'f-red'], ['allSettled', 900, 'fulfilled: a list of four entries', 'f-green']].map(([n, ms, t, k], i) => { const y = 186 + i * 30; return `${T(80, y + 5, n, 'd-mono d-small d-end')}<circle class="${k}" cx="${X(ms)}" cy="${y}" r="8"/>${ms < 900 ? T(X(ms) + 16, y + 5, t, k === 'f-red' ? 'd-bad d-small' : 'd-good d-small') : T(X(ms) - 16, y + 5, t, 'd-good d-small d-end')}`; }).join('')}`
      },
      {
        id: 'losers', viewBox: '0 0 720 296', title: 'What do the others do after the decision?',
        desc: 'Two parts on the same time axis. Above, Promise.any without a signal: it is fulfilled at 300 milliseconds with the answer of Skerry, but the requests to Cape and Rock go on until 500 and 900. Below, with abort: at 300 the two open requests are cancelled, and the server sees that the connections are closed.',
        caption: 'Drawn to scale. A combinator never stops anything. **You** stop it, with a signal.',
        svg: `${[0, 300, 500, 900].map(t => L(`M${X(t)} 26 V126 M${X(t)} 158 V258`, 'd-line d-dash') + T(X(t), 278, t + ' ms', 'd-dim d-small d-mid')).join('')}${T(12, 18, 'Promise.any alone', 'd-bad')}${T(12, 150, 'with abort()', 'd-good')}
          ${[['Skerry', 300, 'f-green'], ['Cape', 500, 'f-red'], ['Rock', 900, 'f-red']].map(([n, ms, k], i) => `${T(80, 48 + i * 32, n, 'd-end')}${B(X(0), 32 + i * 32, 180, 24, i ? 'f-blue' : k, [i ? 'asks' : '18 knots', 'd-small'])}${i ? B(X(300), 32 + i * 32, (ms - 300) * 0.6, 24, k, [i === 1 ? 'for nothing' : 'for nothing, 600 ms more', 'd-small']) : ''}`).join('')}
          ${[['Skerry', '18 knots'], ['Cape', 'asks'], ['Rock', 'asks']].map(([n, t], i) => `${T(80, 180 + i * 32, n, 'd-end')}${B(X(0), 164 + i * 32, 180, 24, i ? 'f-blue' : 'f-green', [t, 'd-small'])}${i ? T(X(300) + 12, 181 + i * 32, 'cancelled at 300', 'd-good d-small') : ''}`).join('')}`
      },
      {
        id: 'timer', viewBox: '0 0 720 152', title: 'The timer that nobody took back',
        desc: 'Two rows on an axis from 0 to 5 seconds. In both the answer comes after 0.2 seconds and the race is over. Above, the timer of the time limit runs on until 5 seconds and keeps the Node program alive. Below, clearTimeout in finally removes it, and the program ends after 0.2 seconds.',
        caption: 'Drawn to scale, measured in Node 26.15.1: 5,002 ms against 202 ms until the program ended. `finally` with **`clearTimeout`** makes the difference.',
        svg: `${[0, 1, 2, 3, 4, 5].map(s => `${L(`M${130 + s * 112} 26 V${s ? 72 : 140}`, 'd-line d-dash')}${T(130 + s * 112, 16, s + ' s', 'd-dim d-small d-mid')}`).join('')}${T(118, 52, 'race alone', 'd-end')}${B(130, 32, 22.4, 32, 'f-green')}${B(154, 32, 536, 32, 'f-red', ['the timer still runs, and the program cannot end', 'd-small'])}${T(118, 122, 'and finally', 'd-end')}${B(130, 102, 22.4, 32, 'f-green')}${T(166, 122, 'answer after 0.2 s, timer removed, program ends', 'd-good d-small')}`
      },
      {
        id: 'late', viewBox: '0 0 720 226', title: 'When does a failure count as unhandled?',
        desc: 'Two rows on an axis from 0 to 300 milliseconds. Above: Gull is asked at once, but handed to Promise.all only after the wait for Skerry at 300. Gull fails at 200, and between 200 and 300 nobody is responsible for it. Below: both promises are given to Promise.all at once, so the failure at 200 has a handler.',
        caption: 'Drawn to scale. The problem is not the failure, but the **100 ms** in which nobody was listening.',
        svg: `${[0, 200, 300].map(t => `${L(`M${190 + t * 1.6} 20 V180`, 'd-line d-dash')}${T(190 + t * 1.6, 200, t + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${T(180, 50, 'await Skerry first', 'd-end')}${B(190, 28, 320, 34, 'f-blue', ['Gull is asked, nobody listens', 'd-small'])}${B(510, 28, 160, 34, 'f-red', ['failed, unhandled', 'd-small'])}${T(520, 82, 'Node ends the program', 'd-bad d-small')}
          ${T(180, 136, 'all of them at once', 'd-end')}${B(190, 114, 320, 34, 'f-green', ['Promise.all listens from the start', 'd-small'])}${T(522, 136, 'the failure lands in catch', 'd-good d-small')}`
      }
    ],
    steppers: [{
      id: 'count', viewBox: '0 0 720 186', title: 'promiseAll([ask(rock), 12, ask(skerry)])',
      desc: 'Seven frames with the three places of the array values and the counter waiting. The counter starts at 1 for the loop. After the loop has met Rock, the plain number 12 and Skerry, it is 4, and after the loop 3. The number 12 arrives first in place 1, then Skerry in place 2 after 300 milliseconds, while place 0 is still a hole. Rock fills place 0 after 900 milliseconds, the counter reaches 0 and the promise is fulfilled.',
      svg: `<g class="step-frame" data-caption="Step 1: the executor runs at once. The array is empty. The counter starts at 1 and not at 0: the loop itself counts as one open job.">${fr('at the start', [], 1, 'let waiting = 1;', 'the loop is an open job too')}</g>
        <g class="step-frame" data-caption="Step 2: the loop meets the promise of Rock. It gets place 0, and the counter goes up to 2.">${fr('in the loop', [], 2, 'const place = index++;', 'Rock: place 0')}</g>
        <g class="step-frame" data-caption="Step 3: the second item is the plain number 12, from the mast of the lighthouse itself. Promise.resolve makes a promise of it, so that the next line can call then.">${fr('in the loop', [], 3, 'Promise.resolve(12)', 'own mast: place 1, no special case needed')}</g>
        <g class="step-frame" data-caption="Step 4: Skerry gets place 2, and the counter is 4. Then the loop has ended and reports itself as done. Now three answers are open.">${fr('after the loop', [], 3, 'oneDone();', 'with an empty list this line would already reach 0')}</g>
        <g class="step-frame" data-caption="Step 5: the handler for the number 12 runs as a microtask, almost at once. It writes into place 1. Place 0 in front of it is a hole.">${fr('after a moment', ['', '12'], 2, 'values[1] = 12;', 'the array has length 2, but only one value', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: after 300 ms Skerry answers. Now the length of the array is 3, as long as the input. Whoever checks the length instead of a counter would finish here, with a hole in place 0.">${fr('300 ms', ['', '12', '18'], 1, 'values.length === 3', 'the length is right, the content is not', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: after 900 ms Rock answers. The counter reaches 0, and the promise is fulfilled with 31, 12, 18. This is the order of the input, although Rock was the last one.">${fr('900 ms', ['31', '12', '18'], 0, 'resolve(values)', 'the order of the input, not of the answers', 'd-good')}</g>`
    }],
    bigPicture: [
      'All four functions take a list and return **one** promise. They differ in two points only: how many answers they wait for, and what a failure does.',
      { figure: 'choose' },
      'What they have in common is just as important. They do not start anything. A request runs from the moment you call `fetch`, whether somebody waits for it or not. They do not stop anything either. They only listen, and tell you when it is decided.'
    ],
    stepsIntro: ['The four stations are Gull, Skerry, Cape and Rock. Tonight the mast on Gull is broken: its server answers after 200 ms with status 503. Skerry needs 300 ms, Cape 500 and Rock 900. The numbers come from a small test server with these fixed delays, asked from Node 26.15.1. The times are rounded.'],
    steps: [
      {
        title: 'choose by what a failure means',
        body: [
          'Do not begin with the name of the function. Begin with the sentence that the page needs. "The storm warning is calculated from all four winds." If one is missing, there is no honest result, so one failure must end it: `all`.',
          '"The board shows every station." A broken station is a normal line on this board: `allSettled`. "Show me any fresh value": `any`.',
          '`race` is the odd one. It takes whatever settles first, a **failure** included. For data this is hardly ever what you want. It fits when one of the runners is not a request but an event, such as a time limit.',
          { table: { title: 'The four side by side', head: ['Function', 'Fulfilled with', 'Rejected when', 'Empty list'], rows: [['`Promise.all`', 'array of values, order of the input', 'one rejects, at once', 'fulfilled with `[]`'], ['`Promise.allSettled`', 'array of `{ status, value }` or `{ status, reason }`', 'never because of an input', 'fulfilled with `[]`'], ['`Promise.race`', 'the first settled value', 'the first settled one is a failure', '**stays pending for ever**'], ['`Promise.any`', 'the first fulfilled value', 'all have rejected: `AggregateError`', 'rejected: `AggregateError`']], note: '`allSettled` can still reject if the list itself is broken, for example if you pass `undefined`.' } }
        ]
      },
      {
        title: 'watch all four on the same evening',
        body: [
          { figure: 'evening' },
          'Look at the two circles at 200 ms. For `all` and `race`, the failure of Gull decides everything, although three stations are fine. If the board of Elin used `all`, it would show nothing tonight.',
          '`any` passes over Gull and takes Skerry. `allSettled` is the slowest: it takes as long as the **last** station. So a combination is common: wait for all of them, but with a time limit for each one, so that Rock cannot hold up the board for a minute.',
          'The order of the result never depends on speed. With `all` and `allSettled`, entry 0 belongs to input 0. That is why you may write `const [gull, skerry] = await Promise.all([…])`.'
        ]
      },
      {
        title: 'know what the list may contain',
        body: [
          'The input does not have to be an array, and the items do not have to be promises. Anything that `for...of` can walk through is allowed: a `Set`, the values of a `Map`, a generator. Each item goes through `Promise.resolve`. So a plain number counts as fulfilled, and a **thenable** from an old library is followed like a promise.',
          'This has two funny effects. `Promise.all(\'abc\')` is fulfilled with three letters, because a string is iterable. And `Promise.race([ask(rock), 12])` gives 12, because a plain value is ready first.',
          'The empty list deserves respect, because it comes from real life: a filter has removed all the stations. `all` is fulfilled at once, and that is right for "nothing is missing". But an average over no stations is `NaN`, so check this before you calculate. `any` rejects with an `AggregateError` with an empty list. And `race([])` never settles: the page shows "loading" until somebody closes it, without any error.',
          { callout: { kind: 'warn', paras: ['An object is not iterable. `Promise.all({ gull: ask(gull) })` rejects with a `TypeError`. A proposal for this, `Promise.allKeyed`, is at stage 3 of the JavaScript committee. It is neither in Chrome 159 nor in Node 26.15.1.'] } }
        ]
      },
      {
        title: 'stop the others yourself',
        body: [
          { figure: 'losers' },
          '"Fail fast" means that **your promise** settles early. It does not mean that the work stops. In the test, `Promise.all` was rejected after 200 ms, and the server still sent the three other answers. Nobody read them.',
          'For four small answers this does not matter. For large downloads, or on a slow phone, it does. Give every request the same signal and call `abort()` when it is decided. The server then saw the connections to Cape and Rock close at 300 ms.',
          '`AbortSignal.any([…])` joins several reasons to stop: it is decided, the time is over, or Elin has left the page. In the promises of the cancelled requests there is now an `AbortError`. This is not a problem: the combinator listens to them, and later failures are simply dropped.',
          'One warning: `fetch` is fulfilled when the headers are there. If you abort then, reading the body fails. So let each function read the body to the end before it returns, as `ask` does in the code below.'
        ]
      },
      {
        title: 'set a time limit and take the timer back',
        body: [
          'The classic trick is a race between the work and a timer that rejects. It works, but in its short form it leaves something behind.',
          { figure: 'timer' },
          'The answer is there after 0.2 seconds, but the timer is still set. In a page this is a small waste. In a Node script it keeps the whole program alive. So clear it in `finally`, which runs in both cases.',
          'Often you do not need a race at all. `fetch(url, { signal: AbortSignal.timeout(2000) })` rejects with a `TimeoutError` **and** cancels the request. The race is only for work that does not understand signals. Then remember: after the limit, this work goes on in the background.'
        ]
      },
      {
        title: 'read the errors and lose none',
        body: [
          'With `all` you get the **first** error by time, and the others are gone. With `any` you get an `AggregateError`. Its message is only "All promises were rejected". The interesting part is in `error.errors`, in the order of the input. Log this list, or the report will be useless.',
          'What about the errors of the losers? The combinator has attached a handler to **every** input, so they never count as unhandled. In the test, not one such event came from `all`, `race` or `any`.',
          { figure: 'late' },
          'The trap is before that. Somebody starts the request to Gull, first waits for Skerry, and only then calls `Promise.all`. Gull fails at 200 ms, when no handler exists yet. A browser reports "Uncaught (in promise)". Node 26 ended the program with exit code 1. So hand over promises in the **same moment** in which you make them.',
          'And `allSettled` can hide errors: it never complains. If nobody looks at `status`, a station may be broken for months. Log every `reason`.'
        ]
      },
      {
        title: 'write promiseAll in five sentences',
        body: [
          'Say the plan before you type. Return a new promise. Walk through the iterable with `for...of`. Give each item a **place**. Wrap it in `Promise.resolve`. Count down, and resolve at 0.',
          { stepper: 'count' },
          'The first failure needs no code of its own. `reject` is passed as the second handler, and a promise settles only once, so every later call has no effect.',
          'Starting the counter at 1 solves the empty list without a special case. A broken iterable is covered as well: if `for...of` throws, the executor throws, and `new Promise` turns this into a rejection. No `try` is needed.',
          'Then test it against the built-in: slow before fast, plain values, an empty list, a `Set`, two failures, and a generator that throws in the middle. The guide "Promise.all and Promise.allSettled polyfills" takes the last steps to a full polyfill.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before you write one of the four' },
      { ordered: ['How many answers does the page need: every one, or one?', 'Is a failure the end, or a normal line?', 'Can the list be empty? What should the page show then?', 'How long may the slowest one take?', 'Who stops the requests that nobody needs any more?', 'Who sees the errors that you pass over?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: that required and optional data need different treatment, a memory trap with `race`, the newer helpers, and a limit for long lists.',
    staffPoints: [
      { title: 'Required and optional are a product decision', body: [
        'A real page has both. The wind at the harbour entrance is required, the sea temperature is nice to have. One `Promise.all` over everything makes each optional part as important as the most important one. A page with ten parts, each working 99.5% of the time, then fails in about 5% of the visits.',
        { callout: { kind: 'staff', paras: ['I ask the product owner for each part: may the page appear without it? Required parts go into one `all`. Each optional one gets its own `catch` or goes into `allSettled`, with a text for the gap and an entry in the log.'] } }
      ] },
      { title: 'A long-lived promise in a race collects handlers', body: [
        'Some programs race every small job against one promise that means "we are shutting down". Each `race` attaches new handlers to it, and they stay until it settles. In a test with Node 26.15.1, 100,000 such races left about 25 MB behind, and 300,000 about 77 MB.',
        'MDN warns of this too. Use an `AbortSignal` and remove the listener after each job, or create the second promise anew for each race.'
      ] },
      { title: 'Two newer helpers', body: [
        '`Promise.withResolvers()` gives you a promise together with its `resolve` and `reject`. It replaces the clumsy `let reject; new Promise(…)`. `Promise.try(fn)` calls `fn` at once and turns a **synchronous** error into a rejection, so that one `catch` is enough.',
        { callout: { kind: 'version', paras: ['`Promise.any` and `allSettled` have been in all major browsers since 2020. `withResolvers` since March 2024, and `Promise.try` since January 2025 (web platform status, 25 December 2026). `AbortSignal.any` since March 2024.'] } }
      ] },
      { title: 'Four are fine, four hundred are not', body: [
        '`Promise.all(stations.map(ask))` starts **all** requests in the same moment. With 400 stations, most of them wait in line in the browser or make the server refuse. A combinator cannot help, because the work has already begun when it gets the list.',
        'You need a pool that starts the next one when one has finished. The guide "A concurrency-limited promise pool (mapLimit)" builds it. Before that, ask whether one request could bring all the values.'
      ] }
    ],
    walks: [
      { label: 'board.js: allSettled for the board on the wall', lang: 'js',
        code: `// board.js: one broken station must not empty the board
async function ask(station, signal) {
  const response = await fetch(station.url, { signal });
  if (!response.ok) throw new Error(\`\${station.name}: status \${response.status}\`);
  const { knots } = await response.json();
  return knots;
}

async function readBoard(stations, signal) {
  const results = await Promise.allSettled(
    stations.map(station => ask(station, signal))
  );
  signal?.throwIfAborted();
  return results.map((result, i) => ({
    name: stations[i].name,
    text: result.status === 'fulfilled' ? \`\${result.value} knots\` : 'no answer',
    error: result.reason
  }));
}`,
        notes: [
          'The error in `ask` carries the name of the station. From a bare "status 503" nobody could tell later which of the four was meant.',
          '`results[i]` belongs to `stations[i]`. The order of the input makes this safe, even if Rock was the last to answer.',
          'The line with `throwIfAborted` is easy to forget. If Elin leaves the page, all four requests fail, and `allSettled` would happily deliver a board with four times "no answer".',
          'The result for tonight: `18 knots`, `no answer`, `24 knots`, `31 knots`, after about 900 ms, with the stations in the order Skerry, Gull, Cape, Rock.'
        ] },
      { label: 'promise-all.js: our own Promise.all', lang: 'js',
        code: `// promise-all.js: our own Promise.all
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const values = [];
    let waiting = 1; // the loop itself counts as one
    const oneDone = () => {
      waiting -= 1;
      if (waiting === 0) resolve(values);
    };

    let index = 0;
    for (const item of iterable) {
      const place = index++;
      waiting += 1;
      Promise.resolve(item).then(value => {
        values[place] = value;
        oneDone();
      }, reject);
    }
    oneDone();
  });
}`,
        notes: [
          '`const place` is made anew in each round, so each handler remembers its own. With `values.push(value)` the order would be that of the answers.',
          '`oneDone` runs once per item and once for the loop. For an empty list, the last line alone brings the counter to 0.',
          '`Promise.resolve(item)` handles plain values, promises and thenables. It also makes sure that a badly written thenable which calls back twice is counted once.',
          'Compared with the built-in, results, order and types of error were the same. Only the text of the `TypeError` for something that is not iterable differs. Something left out on purpose: the built-in also works for classes that extend `Promise`.'
        ] },
      { label: 'first-wind.js: any, a time limit, and an end for the losers', lang: 'js',
        code: `// first-wind.js: the first station that works, then the others may stop
async function firstWind(stations, ask, { limit = 2000, signal } = {}) {
  const stop = new AbortController();
  const signals = [stop.signal, AbortSignal.timeout(limit)];
  if (signal) signals.push(signal);
  const together = AbortSignal.any(signals);

  try {
    return await Promise.any(stations.map(station => ask(station, together)));
  } catch (error) {
    signal?.throwIfAborted();
    throw new Error('No station answered', { cause: error });
  } finally {
    stop.abort();
  }
}`,
        notes: [
          'There are three reasons to stop: it is decided (`stop`), the time is over (`timeout`), or the caller does not want it any more (`signal`).',
          '`return await` and not only `return`: otherwise `finally` would run at once and cancel all the requests before the first answer.',
          'If the caller has cancelled, the caller gets that reason back, and not the misleading "No station answered".',
          'The `AggregateError` travels along as `cause`. In `error.cause.errors` you find one entry for each station.'
        ] },
      { label: 'with-limit.js: a race that leaves nothing behind', lang: 'js',
        code: `// with-limit.js: a time limit that tidies up after itself
async function withLimit(work, ms) {
  const controller = new AbortController();
  const { promise: limit, reject } = Promise.withResolvers();
  const timer = setTimeout(() => {
    const error = new DOMException(\`No answer within \${ms} ms\`, 'TimeoutError');
    reject(error);
    controller.abort(error);
  }, ms);

  try {
    return await Promise.race([work(controller.signal), limit]);
  } finally {
    clearTimeout(timer);
  }
}`,
        notes: [
          '`work` is a **function** and not a promise. So the limit starts together with the work, and the work gets a signal that it may use.',
          'Work that ignores the signal still loses the race. But it runs on, and you should know that.',
          '`finally` clears the timer after success and after failure. If `work` throws at once, the `async` function turns it into a rejection, and the timer is cleared too.',
          'With 400 ms for Rock, the result was a `TimeoutError` after about 400 ms, and the server saw that the request had been cancelled.'
        ] }
    ],
    demos: [
      {
        title: 'Four stations, one evening',
        intro: 'Choose a function, decide which stations are broken, and ask them. Everything runs with real timers and with the real function of your browser.',
        markup: `<div class="demo-controls"><label>Function <select class="wb-kind"><option value="all">Promise.all</option><option value="allSettled">Promise.allSettled</option><option value="race">Promise.race</option><option value="any">Promise.any</option></select></label><label>Stations <select class="wb-list"><option value="gull">Gull is broken</option><option value="none">all work</option><option value="every">all are broken</option><option value="empty">an empty list</option></select></label><button type="button" class="wb-go">Ask</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Station</th><th scope="col">Needs</th><th scope="col">State</th></tr></thead><tbody class="wb-rows"></tbody></table></div><p class="demo-readout wb-read" aria-live="polite"></p>`,
        css: '.wb-rows .is-bad{color:#f87171}.wb-rows .is-good{color:#4ade80}:root[data-theme="light"] .wb-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .wb-rows .is-good{color:#166534}',
        js(root, G) {
          const $ = s => root.querySelector(s), all = [['Gull', 200, 15], ['Skerry', 300, 18], ['Cape', 500, 24], ['Rock', 900, 31]]; let run = 0;
          function ask() {
            const mine = ++run, kind = $('.wb-kind').value, which = $('.wb-list').value, open = new Set(), list = which === 'empty' ? [] : all, start = performance.now(); G.put($('.wb-rows'));
            const promises = list.map(([name, ms, knots]) => {
              const cell = G.el('td', {}, 'asking'); $('.wb-rows').append(G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', {}, ms + ' ms'), cell)); open.add(name);
              const bad = which === 'every' || (which === 'gull' && name === 'Gull');
              return new Promise((resolve, reject) => setTimeout(() => { open.delete(name); cell.className = bad ? 'is-bad' : 'is-good'; G.put(cell, bad ? 'failed' : knots + ' knots'); bad ? reject(new Error(name + ' failed')) : resolve(knots); }, ms));
            });
            if (!list.length) $('.wb-rows').append(G.el('tr', {}, G.el('td', { colspan: 3 }, 'no station')));
            G.put($('.wb-read'), 'Waiting.'); let settled = false;
            const done = text => { settled = true; if (mine !== run) return; const ms = Math.round((performance.now() - start) / 100) * 100, rest = [...open]; G.put($('.wb-read'), 'Promise.' + kind + ' ' + text + ' after about ' + ms + ' ms.' + (rest.length ? ' Still running at that moment: ' + rest.join(', ') + '.' : '')); };
            Promise[kind](promises).then(v => done('was fulfilled with ' + (kind === 'allSettled' ? '[' + v.map(r => r.status === 'fulfilled' ? r.value : 'rejected').join(', ') + ']' : Array.isArray(v) ? '[' + v.join(', ') + ']' : v)), e => done('was rejected with ' + (e.errors ? 'an AggregateError with ' + e.errors.length + ' errors' : '"' + e.message + '"')));
            setTimeout(() => { if (!settled && mine === run) G.put($('.wb-read'), 'After 1.2 seconds this promise is still pending. It will stay so for ever.'); }, 1200);
          }
          $('.wb-go').addEventListener('click', ask); G.put($('.wb-read'), 'Before you press: what do you expect, and after how many milliseconds?');
        },
        read: 'With Gull broken, `all` and `race` are decided after 200 ms, and the table still fills up afterwards: the others were not stopped. Then try the empty list with `race`.'
      },
      {
        title: 'Five versions of promiseAll in the test',
        intro: 'One version is right, four contain a mistake that is often seen in interviews. Each one runs against the built-in `Promise.all` in seven cases.',
        markup: `<div class="demo-controls"><label>Version <select class="tv-kind"><option value="right">place and counter</option><option value="push">values.push(value)</option><option value="length">checks values.length</option><option value="wrap">without Promise.resolve</option><option value="empty">counter without the loop</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Case</th><th scope="col">Built-in</th><th scope="col">This version</th></tr></thead><tbody class="tv-rows"></tbody></table></div><p class="demo-readout tv-read" aria-live="polite"></p>`,
        css: '.tv-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .tv-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), later = (v, ms) => new Promise(r => setTimeout(r, ms, v)), fail = (m, ms) => new Promise((_, j) => setTimeout(j, ms, new Error(m)));
          const make = kind => iterable => new Promise((resolve, reject) => {
            const values = [], items = kind === 'length' || kind === 'empty' ? [...iterable] : iterable; let waiting = kind === 'empty' ? items.length : 1, index = 0;
            if (kind === 'length' && !items.length) return resolve(values);
            const oneDone = () => { waiting -= 1; if (waiting === 0) resolve(values); };
            for (const item of items) {
              const place = index++; if (kind !== 'empty') waiting += 1;
              const got = value => { if (kind === 'push') values.push(value); else values[place] = value; if (kind === 'length') { if (values.length === items.length) resolve(values); } else oneDone(); };
              (kind === 'wrap' ? item : Promise.resolve(item)).then(got, reject);
            }
            if (kind !== 'empty' && kind !== 'length') oneDone();
          });
          const cases = [['slow before fast', () => [later(31, 60), later(18, 10)]], ['a plain number', () => [12, later(18, 10)]], ['an empty list', () => []], ['a Set', () => new Set([later(31, 5), later(18, 15)])], ['two failures', () => [fail('late', 30), fail('first', 10)]], ['a thenable', () => [{ then(ok) { ok(24); } }]], ['a list that throws', () => (function* () { yield later(1, 5); throw new Error('list broken'); })()]];
          const settle = p => Promise.race([p.then(v => '[' + Array.from(v, x => x === undefined ? 'hole' : x).join(', ') + ']', e => 'rejected: ' + (e instanceof TypeError ? 'TypeError' : e.message)), later('never settles', 200)]);
          let run = 0;
          async function test() {
            const mine = ++run, impl = make($('.tv-kind').value); G.put($('.tv-read'), 'Testing.');
            const rows = await Promise.all(cases.map(async ([name, input]) => [name, ...await Promise.all([settle(Promise.all(input())), settle(impl(input()))])]));
            if (mine !== run) return; const bad = rows.filter(r => r[1] !== r[2]);
            G.put($('.tv-rows'), rows.map(([n, a, b]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, a), G.el('td', { class: a === b ? null : 'is-bad' }, b))));
            G.put($('.tv-read'), bad.length ? 'Different from the built-in: ' + bad.map(r => r[0]).join(', ') + '.' : 'The same as the built-in in all seven cases.');
          }
          $('.tv-kind').addEventListener('change', test); test();
        },
        read: 'Each wrong version passes most of the cases. That is why "it works with my three requests" proves little. Note which case catches which mistake: these are the tests to name in the interview.'
      }
    ],
    mistakes: [
      { wrong: '`Promise.all` starts the requests at the same time.', right: 'The requests start when you call `fetch`. If you build the list with `await` in a loop, they run one after another, also with `Promise.all` around it.' },
      { wrong: 'If one fails, `Promise.all` cancels the rest.', right: 'It only stops listening for a result. The requests go on. Pass a signal and call `abort()`.' },
      { wrong: '`race` gives me the fastest good answer.', right: 'It gives the first one that settles, and a quick failure wins. For the first success, take `any`.' },
      { wrong: 'With `allSettled` no error can happen, so I need no error handling.', right: 'The errors are in the list. Look at each `status`, show the gap and log the `reason`.' },
      { wrong: 'The losers of `any` cause unhandled rejections, so I add an empty `catch` to each.', right: 'The combinator has already attached handlers. An empty `catch` in the wrong place only hides real errors.' },
      { wrong: 'My `promiseAll` is finished when `values.length` equals the length of the input.', right: 'An array becomes long as soon as its last place is filled. Count the answers.' },
      { wrong: 'We changed `all` to `allSettled`, so the board is robust now.', right: 'Test it with one station that never answers, with an empty list, and with a user who leaves. Add a time limit and a log.' }
    ],
    say: [
      'I choose with two questions: do I need every answer or only the first one, and does one failure end it? Every one and a failure ends it: all. Every one, but a failure is just a line in the result: allSettled. The first success: any. The first thing that settles, good or bad: race, and this is mostly for time limits.',
      'With an empty list, all and allSettled are fulfilled with an empty array, any rejects with an AggregateError, and race stays pending for ever.',
      'None of the four starts or cancels anything. If the remaining requests are not needed, I give all of them an AbortSignal and abort in finally. For a time limit on fetch I use AbortSignal.timeout.',
      'For my own promiseAll I return a new promise, go through the iterable with for of, remember the place of each item, wrap it in Promise.resolve and write the value into its place. A counter that starts at one for the loop tells me when I am finished. Reject is passed on directly, because a promise settles only once. Then I test slow before fast, plain values, the empty list and a failure.'
    ],
    follow: [
      ['How would you write `allSettled` with your `promiseAll`?', 'I map each item to a promise that cannot fail: `Promise.resolve(item).then(value => ({ status: \'fulfilled\', value }), reason => ({ status: \'rejected\', reason }))`. Then `promiseAll` waits for all of them. It is short, but the mapping reads the iterable outside of the new promise. A list that throws would then throw at once instead of rejecting.'],
      ['Two requests must succeed, three are optional. What do you write?', 'I start all five in the same moment. Each optional one gets a `catch` that logs and returns a marker for "missing". Then one `Promise.all` over the five is enough: it rejects only if a required one fails, and the page appears when the last one is there. If the optional ones may be late, I show the page after the two and add the rest.'],
      ['Why not simply `await` one promise after the other, if all of them have already been started?', 'The total time would be the same. But if the third one fails while I still wait for the first, nobody is listening to it, and it counts as unhandled. In Node this ends the program. With `Promise.all` every promise has a handler from the start, and I hear of the failure at once.'],
      ['When is `any` a bad idea?', 'When each question costs money or load. Asking three servers and using one answer triples the traffic. I would ask the best one first, and the second only if no answer has come after, say, 300 ms. Also, `any` can take an old answer from a fast cache before a fresh one. The first is not always the best.'],
      ['Which test for the time limit would you write?', 'One where the work never settles, one where it fails before the limit, and one where it succeeds. In the last one I also check that no timer is left, with the fake timers of the test tool. And I check that the signal of the work was aborted after the limit.']
    ],
    quiz: [
      ['`Promise.all` gets Rock (900 ms), Skerry (300 ms) and Cape (500 ms). All succeed. When is it fulfilled, and in which order are the values?', 'After 900 ms, in the order Rock, Skerry, Cape. The time comes from the slowest, the order from the input.'],
      ['Gull fails at 200 ms, Skerry answers at 300. What do `race` and `any` give?', '`race` rejects at 200 with the error of Gull. `any` is fulfilled at 300 with 18 knots.'],
      ['A filter removes all the stations, and the code calls `await Promise.race(list.map(ask))`. What does the user see?', 'A page that loads for ever. `race` with an empty list never settles, and there is no error message either.'],
      ['`Promise.any` fails, and the log says only "All promises were rejected". What is missing?', 'The list `error.errors`. It holds one reason for each station, in the order of the input.'],
      ['In `promiseAll`, why does the counter start at 1?', 'The loop counts as one open job. So the counter cannot reach 0 too early, and an empty list is finished as soon as the loop is.'],
      ['`const g = ask(gull); const s = await ask(skerry); const [x] = await Promise.all([g]);` Gull fails at 200 ms. What happens in Node?', 'The program ends with an error. At 200 ms nobody has attached a handler to `g` yet. Give both to `Promise.all` at once.'],
      ['Elin leaves the page while `allSettled` is waiting, and all requests are aborted. Does the promise reject?', 'No. It is fulfilled, and every open request becomes a rejected entry. Check the signal after the `await`, or you will draw a board full of "no answer".']
    ],
    takeaways: [
      'Two questions choose the function: every answer or the first one, and does a failure end it?',
      'Empty list: `all` and `allSettled` give `[]`, `any` rejects, and `race` never settles.',
      'The result has the order of the input, whatever the speed.',
      'Combinators start nothing and stop nothing. Use an `AbortSignal` for the rest.',
      'Clear the timer of a time limit in `finally`, or use `AbortSignal.timeout`.',
      'A combinator handles the failures of all its inputs, but only from the moment it gets them.',
      'An `AggregateError` keeps the real reasons in `errors`.',
      '`promiseAll` needs a place for each item, `Promise.resolve`, a counter that starts at 1, and `reject` as it is.'
    ],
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
      ['TC39 proposal: await dictionary (Promise.allKeyed)', 'https://github.com/tc39/proposal-await-dictionary']
    ],
    portal: {
      good: [
        'Two questions: every answer or the first one, and does one failure end it? `all`, `allSettled`, `race` and `any` are the four answers.',
        'None of them cancels anything. `promiseAll` needs places, `Promise.resolve`, a counter and the empty list.'
      ],
      code: { lang: 'js', tags: ['javascript', 'promises', 'async'], src: "function promiseAll(iterable) {\n  return new Promise((resolve, reject) => {\n    const values = [];\n    let waiting = 1, index = 0;\n    const oneDone = () => { if (--waiting === 0) resolve(values); };\n    for (const item of iterable) {\n      const place = index++;\n      waiting++;\n      Promise.resolve(item).then(v => { values[place] = v; oneDone(); }, reject);\n    }\n    oneDone();\n  });\n}" }
    }
  });
})();
