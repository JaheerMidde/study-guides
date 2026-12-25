(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: four requests as [start, length] on an axis of 0 to 1,500 ms, 0.36 units for one ms.
  const X = ms => 110 + ms * 0.36, names = ['route', 'tour guide', 'weather', 'places'];
  const fr = (bars, ready, note, k = 'd-dim') => `${[0, 500, 1000, 1500].map(t => `${L(`M${X(t)} 24 V164`, 'd-line d-dash')}${T(X(t), 16, (t >= 1000 ? '1,' + String(t).slice(1) : t) + ' ms', 'd-dim d-small d-mid')}`).join('')}
    ${names.map((n, i) => `${T(100, 48 + i * 34, n, 'd-end')}${bars[i] ? B(X(bars[i][0]), 30 + i * 34, bars[i][1] * 0.36, 26, bars[i][2] || 'f-blue', [String(bars[i][1]), 'd-small']) : ''}`).join('')}
    ${ready ? T(X(ready) + (ready > 1200 ? -8 : 10), 186, 'page ready at ' + (ready === 1500 ? '1,500' : ready), (k === 'd-good' ? k : 'd-warn') + (ready > 1200 ? ' d-end' : '')) + L(`M${X(ready)} 24 V192`, 'd-line') : T(X(0), 186, 'still loading', 'd-dim')}${T(360, 216, note, k + ' d-mid')}`;

  registerGuide('async-await-waterfalls', {
    schema: 2,
    id: 'async-await-waterfalls', track: 'js', order: 12, level: 'Medium',
    title: 'async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures',
    concepts: ['javascript', 'async', 'promises', 'errors'],
    verified: '2026-12-25',
    goal: 'Lotte stands at the station and wants to join a city walk. The page of the tour needs 1.5 seconds, although no server is slow. And when the weather service fails, the whole page is gone. Both come from the same few lines with `await`. By the end of this guide you will be able to find requests that wait without a reason, start them together without losing an error, choose the right loop, and write a `catch` that helps the user **and** the developer.',
    question: ['async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures.'],
    ask: [
      'How does an accidental **waterfall** arise, and how do you remove it if some requests **do** depend on each other?',
      'Why does `forEach` with an `async` function not wait?',
      'What is the difference between **`return`** and **`return await`** inside `try`?',
      'How do you handle errors without **swallowing** them?'
    ],
    plain: '`await` is comfortable: one line after the other, like a recipe. But whoever waits for something they do not need wastes time. And whoever catches an error and says nothing hides it. How do you avoid both?',
    expects: [
      'That you ask before each `await`: **does the next line need this value?**',
      'That you keep **dependent** requests in a chain of their own and let the rest run beside it.',
      'That you know the price of "start early, await late": an **unhandled rejection**.',
      'That you can say exactly **which** `catch` hears of a failure.',
      'That a failed optional part leaves a **gap** and an entry in the log, and not an empty page.'
    ],
    words: [
      ['Waterfall', 'Requests that run one after another, so that the chart looks like stairs.'],
      ['Dependent', 'Request B needs a value from the answer of request A.'],
      ['Independent', 'Two requests that need nothing from each other. They may run at the same time.'],
      ['Chain', 'Requests that really depend on each other, kept together in one function.'],
      ['Unhandled rejection', 'A promise failed, and nobody had attached a handler to it.'],
      ['Floating promise', 'A promise that nobody awaits, returns or catches.'],
      ['To swallow', 'To catch an error and tell nobody: no log, no message, no new error.'],
      ['Rethrow', 'To throw again in `catch`, so that the caller hears of the problem too.'],
      ['`cause`', 'A property of an error. It holds the original error from below.'],
      ['`finally`', 'A block that runs after success and after failure, for tidying up.'],
      ['Partial result', 'A page that shows what is there and marks what is missing.'],
      ['Cursor', 'A value in an answer that you need in order to ask for the next page.'],
      ['Initiator', 'In the Network panel: the script or element that started a request.'],
      ['Lint rule', 'An automatic check of the source code that runs before the program does.']
    ],
    prereqs: [['async-js', 'promises, `await` and `response.ok`'], ['promise-combinators', 'when to take `all` and when `allSettled`'], ['devtools', 'the Network panel']],
    analogy: {
      title: 'the walk through the old town',
      paras: [
        'Mo leads a group through the old town. At the bakery Mo orders twelve sandwiches and waits until they are ready. Then Mo walks to the ticket office next door and waits there. Then Mo telephones the boat. Everybody stands around for an hour. A better plan: order the sandwiches, leave one person at the ticket office, and telephone in the meantime. Only one thing has a real order: you cannot board the boat before you have the tickets.',
        'Now the ticket office is closed. The helper comes back and says nothing, because nobody asked. The group walks to the boat and is sent away. This is a swallowed error. The helper did not have to solve the problem. But somebody had to **say** it, and say it to the person who could still change the plan.'
      ]
    },
    figures: [
      {
        id: 'needs', viewBox: '0 0 720 232', title: 'Who needs whom?',
        desc: 'On the left the tour number 7 from the address of the page. Three arrows lead from it: to the route, 200 milliseconds, to the weather, 600, and to the free places, 400. Only one more arrow exists: from the route to the tour guide, 300, because the answer of the route contains the guideId.',
        caption: 'Only **one** arrow goes from request to request. The longest path decides: 600 ms for the weather, 500 ms for route and tour guide.',
        svg: `${B(12, 88, 150, 56, 'f-grey', ['tour number 7', 'd-bold'], ['from the address', S])}${A('M162 104 L232 52', '')}${A('M162 116 H232')}${A('M162 128 L232 184')}
          ${B(240, 20, 170, 56, 'f-blue', ['route', 'd-bold'], ['200 ms', S])}${B(240, 88, 170, 56, 'f-blue', ['weather', 'd-bold'], ['600 ms', S])}${B(240, 156, 170, 56, 'f-blue', ['free places', 'd-bold'], ['400 ms', S])}${A('M410 48 H530')}${T(470, 38, 'guideId', 'd-mono d-small d-mid')}${B(538, 20, 170, 56, 'f-orange', ['tour guide', 'd-bold'], ['300 ms', S])}
          ${T(436, 122, 'needs only the 7', 'd-good')}${T(436, 190, 'needs only the 7', 'd-good')}`
      },
      {
        id: 'loops', viewBox: '0 0 720 278', title: 'Five stops, three loops',
        desc: 'A time axis from 0 to 500 milliseconds. for...of with await: five requests of 100 milliseconds one after another, ready at 500. Promise.all with map: five requests at the same time, ready at 100. forEach with an async function: the five requests also run at the same time, but the function reports ready at 0, with an empty list.',
        caption: 'Drawn to scale. `forEach` is as fast as `map`, but it says "ready" **before** the first answer.',
        svg: `${[0, 100, 200, 300, 400, 500].map(t => `${L(`M${190 + t * 0.96} 24 V${t < 200 ? 250 : 72}`, 'd-line d-dash')}${T(190 + t * 0.96, 16, t + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${T(178, 54, 'for...of + await', 'd-mono d-small d-end')}${[0, 1, 2, 3, 4].map(i => B(190 + i * 96, 36, 94, 26, 'f-blue', ['stop ' + (i + 1), 'd-small'])).join('')}
          ${T(178, 124, 'all + map', 'd-mono d-small d-end')}${[0, 1, 2, 3, 4].map(i => B(190, 86 + i * 13, 96, 11, 'f-blue')).join('')}${T(300, 124, 'ready at 100, five results', 'd-good')}
          ${T(178, 214, 'forEach(async ...)', 'd-mono d-small d-end')}${[0, 1, 2, 3, 4].map(i => B(190, 176 + i * 13, 96, 11, 'f-red')).join('')}${T(300, 204, 'ready at 0, with an empty list', 'd-bad')}${T(300, 224, 'the answers come later, and nobody waits', 'd-dim d-small')}`
      },
      {
        id: 'early', viewBox: '0 0 720 214', title: 'Started early, awaited late, never reached',
        desc: 'A time axis from 0 to 600 milliseconds. The request for the weather starts at 0. The function waits for the route, which fails at 200. The function is left at this moment and never reaches the line await weather. At 600 the weather fails too, and nobody listens. This is an unhandled rejection.',
        caption: 'Drawn to scale. The error of the route is caught. The error of the weather finds **nobody**.',
        svg: `${[0, 200, 600].map(t => `${L(`M${150 + t * 0.8} 26 V${t === 200 ? 78 : 144}`, 'd-line d-dash')}${T(150 + t * 0.8, 18, t + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${T(140, 58, 'await route', 'd-end')}${B(150, 38, 160, 32, 'f-blue', ['waits', 'd-small'])}${T(322, 58, 'fails: the function is left here', 'd-warn d-small')}
          ${T(140, 124, 'weather', 'd-end')}${B(150, 104, 480, 32, 'f-orange', ['started at 0, still running', 'd-small'])}${T(630, 166, 'fails, nobody listens', 'd-bad d-end d-small')}${T(360, 198, 'const weather = getWeather(); await getRoute(); await weather;', 'd-mono d-small d-mid')}`
      },
      {
        id: 'escape', viewBox: '0 0 720 248', title: 'One word decides which catch hears it',
        desc: 'Two boxes with a try block. Left: return getWeather() hands the promise out of the function before it has failed. The failure appears at the caller, and the catch in the function is skipped. Right: return await getWeather() waits inside try. The failure arrives there, and the catch in the function runs.',
        caption: '`try` protects only what fails **while you are inside it**.',
        svg: `${[['return getWeather();', 'the promise leaves at once', 'f-red', 'never runs', 'the caller gets the error', '-bad', 'd-bad'], ['return await getWeather();', 'waits here until it fails', 'f-green', 'runs, returns the gap', 'the caller gets a gap', '-good', 'd-good']].map(([code, a, k, b, c, arrow, col], i) => { const x = 12 + i * 362; return `<rect class="f-none d-dash" x="${x}" y="10" width="334" height="172" rx="8"/>${T(x + 14, 34, 'try', 'd-mono')}${B(x + 14, 44, 306, 54, k, [code, M], [a, S])}${T(x + 14, 124, 'catch', 'd-mono')}${B(x + 14, 132, 200, 38, i ? 'f-green' : 'f-grey', [b, 'd-small'])}${i ? A(`M${x + 110} 98 V126`, arrow) + A(`M${x + 214} 151 H${x + 262} V204`, arrow) : A(`M${x + 262} 98 V204`, arrow)}${T(x + 240, 228, c, col + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'panel', viewBox: '0 0 720 222', title: 'What the Network panel shows',
        desc: 'Two sketches of the Waterfall column, with start times measured in Chrome 159. Left, before: route starts at 0, the tour guide at 201, the weather at 504, the free places at 1,105 milliseconds, like stairs. Right, after: route, weather and free places start at 0, and only the tour guide starts at 202.',
        caption: 'A sketch, with measured times to scale. Look at the **left edges**: stairs mean waiting, a common edge means "together".',
        svg: `${[['before: stairs', [[0, 201], [201, 302], [504, 601], [1105, 402]], 'f-red', 'd-bad'], ['after: one common edge', [[0, 202], [202, 301], [0, 604], [0, 402]], 'f-green', 'd-good']].map(([t, bars, k, c], j) => { const x = 12 + j * 362; return `<rect class="f-none d-dash" x="${x}" y="34" width="334" height="176" rx="8"/>${T(x, 22, t, c + ' d-bold')}${bars.map(([s, d], i) => `${T(x + 88, 68 + i * 38, names[i], 'd-end d-small')}${B(x + 100 + s * 0.15, 50 + i * 38, d * 0.15, 26, k)}${T(x + 106 + (s + d) * 0.15, 68 + i * 38, s > 1000 ? '' : 'from ' + s, 'd-dim d-small')}`).join('')}${j ? '' : T(x + 258, 182, 'from 1,105', 'd-dim d-small d-end')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'four', viewBox: '0 0 720 226', title: 'From 1,500 to 600 ms',
      desc: 'Seven frames with the four requests on a time axis from 0 to 1,500 milliseconds. First everything runs one after another: route to 200, tour guide to 500, weather to 1,100, places to 1,500. Then two half repairs: route, weather and places together and the tour guide afterwards, ready at 900, and the route alone first and then the other three, ready at 800. In the end route and tour guide are one chain beside the others, ready at 600.',
      svg: `<g class="step-frame" data-caption="Step 1: the first await. The page asks for the route and waits 200 ms. Nothing else is on its way.">${fr([[0, 200]], 0, 'await getJson(route)', 'd-mono d-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the second await. The tour guide needs the guideId from the route. This wait is fair, there is no other way.">${fr([[0, 200], [200, 300, 'f-orange']], 0, 'a real dependency')}</g>
        <g class="step-frame" data-caption="Step 3: the weather waits for the tour guide. But it does not need anything from there. It only stands one line lower in the code.">${fr([[0, 200], [200, 300, 'f-orange'], [500, 600, 'f-red']], 0, 'waits 500 ms for strangers', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the free places come last. The page is ready after 200 + 300 + 600 + 400 ms. This is the accidental waterfall.">${fr([[0, 200], [200, 300, 'f-orange'], [500, 600, 'f-red'], [1100, 400, 'f-red']], 1500, 'the sum of all times', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: a first repair. Promise.all for the three that need only the number, and the tour guide afterwards. Now the tour guide waits for the weather, 400 ms too long.">${fr([[0, 200], [600, 300, 'f-red'], [0, 600], [0, 400]], 900, 'better, but now the tour guide waits for a stranger', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: a second repair. First the route, then everything else together. Now weather and places wait 200 ms for a route that they do not need.">${fr([[0, 200], [200, 300, 'f-orange'], [200, 600, 'f-red'], [200, 400, 'f-red']], 800, 'better, but two strangers wait again', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: route and tour guide become one chain in a function of their own. This chain runs beside the weather and the places. The page is ready with the longest path, 600 ms.">${fr([[0, 200], [200, 300, 'f-orange'], [0, 600], [0, 400]], 600, 'nobody waits for a stranger', 'd-good')}</g>`
    }],
    bigPicture: [
      '`await` stops **your function**. It does not start anything. The request has started when you call the function, and the time runs from there. So with each `await` you decide what may **not** begin yet.',
      { figure: 'needs' },
      'The time of a good page is the longest path in this drawing. The time of a bad one is the sum of all boxes. The second subject belongs to it: as soon as several things run at the same time, several things can fail, also when you are no longer looking.'
    ],
    stepsIntro: ['The page is `tour.example/7`, the walk "Old Canals" with the tour guide Mo and six free places. The four answers have fixed times on a local test server: route 200 ms, tour guide 300, weather 600, free places 400. All times below were measured against it in Chrome 159, five runs each, middle value, rounded.'],
    steps: [
      {
        title: 'draw the needs before you write await',
        body: [
          'Go through the code line by line and ask: does this line use a value from the line above? The tour guide does, because `route.guideId` stands in the address. The weather only needs the number of the tour. This number is in the address of the page from the start.',
          'So it is a waterfall, and nobody wanted it. `await` makes code look like a list of steps, and a list has an order. The computer keeps to this order, although it means nothing.',
          'Some orders exist in the head only: "first check whether the tour exists, then load the rest". Ask what it costs if you are wrong. Four requests for a tour that does not exist are cheap. The check, however, costs 200 ms in **every** visit. It is different with things that must not happen in vain, such as a payment.'
        ]
      },
      {
        title: 'make a chain for what belongs together',
        body: [
          { stepper: 'four' },
          'Many stop at frame 5 or 6, because `Promise.all` is in the code now. But "one `Promise.all`" is not the goal. The goal is that nobody waits for a stranger.',
          'The trick is a small `async` function for each **chain**. Inside, `await` stands line by line, because there the order is real. Outside, `Promise.all` takes the chains and the single requests. The first version needed 1,513 ms, the last one 603.',
          'You could also write `route.then(r => getGuide(r.guideId))`. It does the same. The function has the advantage that a third dependent request simply becomes a third line.'
        ]
      },
      {
        title: 'choose the loop on purpose',
        body: [
          'The walk has five stops, and each stop has a text that takes 100 ms.',
          { figure: 'loops' },
          '`forEach` calls your function and throws away what it returns. An `async` function returns a promise, so five promises are lost. The line after the loop runs at once. And if a request fails, there is nobody who could catch it.',
          { table: { title: 'Which loop when?', head: ['You write', 'It runs', 'Right if'], rows: [['`await Promise.all(stops.map(load))`', 'all at once', 'they are independent and not too many'], ['`for (const s of stops) await load(s)`', 'one after another', 'the next one needs the last one, or the order matters'], ['`for await (const page of pages())`', 'one after another', 'an async generator delivers piece by piece'], ['`stops.forEach(async …)`', 'all at once, nobody waits', 'never for work that can fail']], note: '`await` in a loop is not a mistake in itself. Pages with a **cursor**, uploads that must keep their order and repeated tries need it.' } },
          { callout: { kind: 'warn', paras: ['`for await (const text of stops.map(load))` looks clever: all start at once, and you take them in order. But if the second one fails while you wait for the first, nobody is listening yet. In the test this gave an unhandled rejection. Use it for generators, and `Promise.all` for lists.'] } }
        ]
      },
      {
        title: 'if you start early, hand it over at once',
        body: [
          'There is a second way to run things together: call first, `await` later. `const weather = getWeather(7); const route = await getRoute(7); …; await weather;` The time is right. The errors are not.',
          { figure: 'early' },
          'If the route fails, the function is left. The line `await weather` is never reached. When the weather fails later, the browser reports "Uncaught (in promise)". In Node such a promise ends the whole program.',
          'It also happens the other way round. If the weather fails after 100 ms while you still wait for the route, it first counts as unhandled. A moment later your `await` catches it after all, and the log contains a false alarm.',
          'So give the promise to somebody in the **same moment** in which it is made: to `Promise.all`, or to a function that catches. If you must keep it for later, write `weather.catch(() => {})` directly after the call. This only says "I will look at it later". Your later `await weather` still gets the error.'
        ]
      },
      {
        title: 'catch where the promise fails',
        body: [
          { figure: 'escape' },
          'Without `await`, `return getWeather()` gives the promise to the caller, and `try` is already over. The failure arrives later, outside. With `return await`, the function stays inside `try` until it is decided. For `finally` the same is true: without `await`, it tidies up while the work is still running.',
          'Older articles say that `return await` is slow. This is out of date. In a test with Node 26.15.1 and Chrome 159 it was even **quicker** than returning a promise, by one microtask round. ESLint marked its rule `no-return-await` as deprecated in 2023. And there is another gain: with `await`, your function appears in the stack trace of the error. Without it, it was missing.',
          'So a simple rule is allowed: inside `try` always `return await`. Outside it does no harm.'
        ]
      },
      {
        title: 'say what happened',
        body: [
          'A `catch` may do one of three things: repair it, translate it, or pass it on. "Do nothing" is not in this list. After `catch { return []; }` the page says "no free places", although the server is down. Lotte goes home, and no log shows why.',
          '**Translate** means: throw a new error with the words of your level, and keep the old one in `cause`. "Tour 7 could not be loaded" is for the person who reads the overview. The cause "/api/routes/7: status 500" is for the one who repairs it.',
          '**Repair** is right for optional parts. If the weather is missing, there is a gap with a sentence in it, and an entry in the log. For several parts of equal rank `Promise.allSettled` is good. The guide on the four promise functions shows it.',
          'Two traps with `finally` and `try`. A `return` in `finally` wins over everything and erases the error without a trace. And a `try` that is too large catches too much: if drawing the page is inside as well, a typing mistake in your code appears as "could not be loaded". Keep inside only what may really fail there.'
        ]
      },
      {
        title: 'look at the left edges',
        body: [
          { figure: 'panel' },
          'Open the Network panel, reload the page and look at the column **Waterfall**. If one bar begins exactly where another ends, ask why. The column **Initiator** shows which line has started the request. If you hold Shift and point at a request, Chrome marks its initiator in green and what it has started in red.',
          'Some waterfalls are not visible in any single function. A component loads the route and shows a "loading" sign in the meantime. Only then does it draw the card of the tour guide, and this card starts its own request. Each file is correct. Together they are stairs.',
          'The remedy is the same: start the requests in a place that knows all of them, for example in the route of the page, and hand the results down. The guides on moving to the App Router and on the 3.8 s LCP show it with React and Next.js.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Six questions for a review' },
      { ordered: ['Does the line after this `await` need its value?', 'Is a dependent request waiting for more than its own source?', 'Is there a promise that nobody awaits, returns or catches?', 'Does every `return` of a promise inside `try` have an `await`?', 'Does each `catch` repair, translate or pass on?', 'What does the user see if exactly this request fails, or hangs?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: that optional parts may also be slow, that "all at once" has a price, that tools should find these mistakes, and that an error must survive its way into the log.',
    staffPoints: [
      { title: 'Optional also means: may come later', body: [
        'With `Promise.all`, our page is ready after 600 ms, because of the weather. But the required parts were there after 500. If the weather service hangs one day, it holds up the whole page, although it is optional and its **errors** are handled.',
        { callout: { kind: 'staff', paras: ['I give each optional part a time limit of its own, or I show the page without it and fill the gap when the answer comes. The second needs a place with a fixed size, or the page jumps.'] } }
      ] },
      { title: 'At the same time is not free', body: [
        'Over HTTP/1.1 Chrome opens at most six connections to one server. In the test, 20 requests of 100 ms took 413 ms: four rounds. With HTTP/2 far more run at once, but then the server gets everything at the same moment, and perhaps its database does too.',
        'If a page needs four answers for one picture, ask for **one** address on the server that collects them. There the ways are short. The waterfall can move there too, of course, so the same questions apply.'
      ] },
      { title: 'Let tools look for it', body: [
        'Nobody sees a missing `await` in the hundredth review. The rules `no-floating-promises`, `no-misused-promises` (it finds the `forEach`) and `return-await` from typescript-eslint need type information and find most of it. ESLint itself has `no-unsafe-finally` and `no-await-in-loop`. The last one also reports correct loops, so I would only let it warn.',
        'No rule finds a waterfall. For this you need a **test**: a false `get` that never answers, and the question which requests have started anyway. It runs in a millisecond.'
      ] },
      { title: 'The error must survive the way to the log', body: [
        '`JSON.stringify(error)` gives `{}`, because `message`, `stack` and `cause` are not listed as normal properties. Some home-made loggers send exactly this. And `error.stack` alone does not contain the cause in Chrome and Node.',
        'So write the chain out yourself: name, message, stack, and the same for `cause`, a few levels deep. Test the logger with a real error. How stack traces get lost across asynchronous borders is the subject of the guide "Errors across async boundaries".'
      ] }
    ],
    walks: [
      { label: 'before-after.js: the same four requests, in two shapes', lang: 'js',
        code: `// before-after.js: the same four requests, in two shapes
async function slow(id) {
  const route = await getJson(\`/api/routes/\${id}\`);
  const guide = await getJson(\`/api/guides/\${route.guideId}\`);
  const weather = await getJson(\`/api/weather/\${id}\`);
  const places = await getJson(\`/api/places/\${id}\`);
  return { route, guide, weather, places };
}

async function fast(id) {
  const routeWithGuide = async () => {
    const route = await getJson(\`/api/routes/\${id}\`);
    const guide = await getJson(\`/api/guides/\${route.guideId}\`);
    return { route, guide };
  };
  const [{ route, guide }, weather, places] = await Promise.all([
    routeWithGuide(),
    getJson(\`/api/weather/\${id}\`),
    getJson(\`/api/places/\${id}\`)
  ]);
  return { route, guide, weather, places };
}`,
        notes: [
          '`slow` reads well and is easy to write. That is why it exists in so many projects. It took 1,513 ms.',
          'In `fast`, the two dependent lines have not changed. They have only moved into a function. This chain takes 500 ms and runs beside the others.',
          'The brackets after `routeWithGuide` are important: `Promise.all` needs the promise and not the function.',
          'Both give the same object back. So you can exchange them without touching the caller, and compare them in a test.'
        ] },
      { label: 'load-tour.js: required, optional, and errors with a history', lang: 'js',
        code: `// load-tour.js: required parts, one optional part, and errors with a history
export async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(\`\${url}: status \${response.status}\`);
  return response.json();
}

export async function loadTour(id, { signal, get = getJson, report = console.error } = {}) {
  const routeWithGuide = async () => {
    const route = await get(\`/api/routes/\${id}\`, signal);
    const guide = await get(\`/api/guides/\${route.guideId}\`, signal);
    return { route, guide };
  };
  const optional = async (promise, part) => {
    try {
      return await promise;
    } catch (error) {
      if (signal?.aborted) throw error;
      report(\`\${part} is missing\`, error);
      return null;
    }
  };

  try {
    const [{ route, guide }, places, weather] = await Promise.all([
      routeWithGuide(),
      get(\`/api/places/\${id}\`, signal),
      optional(get(\`/api/weather/\${id}\`, signal), 'weather')
    ]);
    return { route, guide, places, weather };
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(\`Tour \${id} could not be loaded\`, { cause: error });
  }
}

export async function showTour(id, page, options = {}) {
  let tour;
  page.message('Loading…');
  try {
    tour = await loadTour(id, options);
  } catch (error) {
    if (options.signal?.aborted) return;
    console.error(error);
    page.message('This tour could not be loaded. Please try again.');
    return;
  }
  page.draw(tour);
}`,
        notes: [
          '`optional` catches directly at its request, so no failure of the weather reaches `Promise.all`. It returns `null` and reports it. The page then writes "no forecast today" into the gap.',
          '`return await promise` is needed here. Without `await`, the `catch` below it would never run.',
          'A cancelled request is not a failure. If Lotte goes back, `signal.aborted` is true. Then nothing is reported and nothing is drawn.',
          '`page.draw` stands **outside** of `try`. A mistake in drawing should appear as what it is, and not as "could not be loaded".'
        ] },
      { label: 'traps.js: three ways to lose an error', lang: 'js',
        code: `// traps.js: three ways to lose an error
const weather = async () => { throw new Error('weather: status 503'); };

async function leaves() {
  try { return weather(); } catch { return 'caught'; }
}
async function catches() {
  try { return await weather(); } catch { return 'caught'; }
}
async function erases() {
  try { return await weather(); } finally { return 'all fine'; }
}
async function forgets() {
  ['Mon', 'Tue'].forEach(async day => { await weather(day); });
  return 'finished';
}`,
        notes: [
          '`leaves` is rejected with "weather: status 503", although it has a `catch`. `catches` gives `caught`. Only one word is different.',
          '`erases` gives `all fine`. The error is gone, with no message anywhere. This is the worst of the three.',
          '`forgets` gives `finished`, and then there are two unhandled rejections. With normal settings, Node ends the program at the first.'
        ] },
      { label: 'waterfall.test.js: no request may wait for a stranger', lang: 'js',
        code: `// waterfall.test.js: no request may wait for a stranger
import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { loadTour } from './load-tour.js';

const never = () => new Promise(() => {});

test('three requests start before any answer is there', () => {
  const started = [];
  loadTour(7, { get: url => { started.push(url); return never(); } });
  assert.deepEqual(started, ['/api/routes/7', '/api/places/7', '/api/weather/7']);
});

test('the guide waits for the route and for nothing else', async () => {
  const started = [];
  const get = async url => {
    started.push(url);
    return url === '/api/routes/7' ? { guideId: 'mo' } : never();
  };
  loadTour(7, { get });
  await nextTurn();
  assert.equal(started.at(-1), '/api/guides/mo');
});

test('a failed route keeps its reason', async () => {
  const reason = new Error('/api/routes/7: status 500');
  const get = async url => { if (url.includes('routes')) throw reason; return {}; };
  await assert.rejects(loadTour(7, { get }), error => error.cause === reason);
});

test('without weather the tour is still there', async () => {
  const lines = [];
  const get = async url => { if (url.includes('weather')) throw new Error('503'); return {}; };
  const tour = await loadTour(7, { get, report: line => lines.push(line) });
  assert.equal(tour.weather, null);
  assert.deepEqual(lines, ['weather is missing']);
});`,
        notes: [
          'The first test uses requests that **never** answer. Whatever has started anyway did not wait for anybody. No clock and no fixed number of milliseconds is needed.',
          'With the old waterfall put back in, the first test failed at once. A test that you have never seen fail proves little.',
          'The second test makes sure that the tour guide does not wait for weather or places, which is the mistake from frame 5.',
          'Run with `node --test` in Node 26.15.1: four passed. The parameter `get` exists only for this, and it saves a whole library for mocking.'
        ] }
    ],
    demos: [
      {
        title: 'The tour page, measured',
        intro: 'Four real timers stand for the four requests: route 200 ms, tour guide 300, weather 600, places 400. Choose a version of the code and load the page. The bars show what was really measured.',
        markup: `<div class="demo-controls"><label>Version <select class="tl-kind"><option value="seq">one await after another</option><option value="late">three together, then the tour guide</option><option value="first">first the route, then three together</option><option value="chain">a chain beside the others</option></select></label><button type="button" class="tl-go">Load the page</button></div>
          <div class="demo-stage"><div class="tl-rows"></div></div><p class="demo-readout tl-read" aria-live="polite"></p>`,
        css: '.tl-row{display:grid;grid-template-columns:6em 1fr;align-items:center;gap:.6em;margin:.35em 0}.tl-lane{position:relative;height:1.6em;background:rgba(124,156,255,.1);border-radius:4px}.tl-bar{position:absolute;top:0;height:100%;border-radius:4px;background:#7c9cff}.tl-bar.is-wait{background:none;border:1px dashed #f87171;box-sizing:border-box}:root[data-theme="light"] .tl-bar{background:#3355cc}:root[data-theme="light"] .tl-bar.is-wait{background:none;border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), time = { route: 200, guide: 300, weather: 600, places: 400 }, label = { route: 'route', guide: 'tour guide', weather: 'weather', places: 'places' }, needs = { guide: 'route' }; let run = 0;
          const draw = seen => G.put($('.tl-rows'), Object.keys(time).map(k => { const b = seen[k], pos = t => Math.min(100, t / 16) + '%', from = needs[k] && seen[needs[k]] ? seen[needs[k]].end : 0; return G.el('div', { class: 'tl-row' }, G.el('span', {}, label[k]), G.el('div', { class: 'tl-lane' }, b && b.start - from > 60 ? G.el('div', { class: 'tl-bar is-wait', style: 'left:' + pos(from) + ';width:' + pos(b.start - from) }) : null, b && b.end ? G.el('div', { class: 'tl-bar', style: 'left:' + pos(b.start) + ';width:' + pos(b.end - b.start) }) : null)); }));
          async function load() {
            const mine = ++run, t0 = performance.now(), seen = {}, now = () => performance.now() - t0; draw(seen); G.put($('.tl-read'), 'Loading.');
            const get = k => new Promise(resolve => { seen[k] = { start: now() }; setTimeout(() => { seen[k].end = now(); if (mine === run) draw(seen); resolve(k); }, time[k]); });
            const kind = $('.tl-kind').value;
            if (kind === 'seq') { await get('route'); await get('guide'); await get('weather'); await get('places'); }
            if (kind === 'late') { await Promise.all([get('route'), get('weather'), get('places')]); await get('guide'); }
            if (kind === 'first') { await get('route'); await Promise.all([get('guide'), get('weather'), get('places')]); }
            if (kind === 'chain') await Promise.all([(async () => { await get('route'); await get('guide'); })(), get('weather'), get('places')]);
            if (mine !== run) return; const waits = Object.keys(time).map(k => [label[k], Math.round((seen[k].start - (needs[k] ? seen[needs[k]].end : 0)) / 100) * 100]).filter(w => w[1] > 0);
            G.put($('.tl-read'), 'Ready after about ' + Math.round(now() / 100) * 100 + ' ms. ' + (waits.length ? 'Waited without a reason: ' + waits.map(w => w[0] + ' ' + w[1] + ' ms').join(', ') + '.' : 'Nobody waited without a reason.'));
          }
          $('.tl-go').addEventListener('click', load); draw({}); G.put($('.tl-read'), 'Before you press: how long will this version take?');
        },
        read: 'A dashed red part means: this request could have started, but the code did not let it. In the last version there is no such part, and the longest path decides, 600 ms.'
      },
      {
        title: 'Who hears of the error?',
        intro: 'In each version the weather service fails after 100 ms. The code really runs. See what the caller gets, and whether the browser reports an unhandled rejection.',
        markup: `<div class="demo-controls"><label>Code <select class="er-kind"><option value="ret">try { return getWeather(); } catch</option><option value="aw">try { return await getWeather(); } catch</option><option value="each">days.forEach(async …)</option><option value="fin">finally { return … }</option><option value="empty">catch { return []; }</option><option value="early">start weather, await route, await weather</option><option value="cause">throw new Error(…, { cause })</option></select></label><button type="button" class="er-go">Run</button></div>
          <div class="demo-stage"><table><tbody><tr><th scope="row">The caller gets</th><td class="er-got">nothing yet</td></tr><tr><th scope="row">After about</th><td class="er-ms">0 ms</td></tr><tr><th scope="row">Reported as unhandled</th><td class="er-un">no</td></tr></tbody></table></div><p class="demo-readout er-read" aria-live="polite"></p>`,
        css: '.er-un.is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .er-un.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), later = (ms, v) => new Promise(r => setTimeout(r, ms, v)); let reports = 0, busy = false; const mark = 'weather: status 503 (demo)';
          addEventListener('unhandledrejection', e => { if (e.reason && e.reason.message === mark) { reports++; e.preventDefault(); } });
          const getWeather = async () => { await later(100); throw new Error(mark); }, getRoute = () => later(200, 'route');
          const code = {
            ret: [async () => { try { return getWeather(); } catch { return 'a gap'; } }, 'The catch in the function never ran. The caller has to deal with it.'],
            aw: [async () => { try { return await getWeather(); } catch { return 'a gap'; } }, 'The catch in the function ran and returned a gap.'],
            each: [async () => { ['Mon', 'Tue'].forEach(async () => { await getWeather(); }); return 'finished'; }, 'The caller was told "finished" before anything had happened. Both errors found nobody.'],
            fin: [async () => { try { return await getWeather(); } finally { return 'all fine'; } }, 'The return in finally has erased the error. No trace is left.'],
            empty: [async () => { try { return await getWeather(); } catch { return []; } }, 'An empty list looks like "nothing there". Nobody will ever know that a server was down.'],
            early: [async () => { const w = getWeather(); await getRoute(); return await w; }, 'The caller gets the error, but the weather had already failed while nobody was listening. So the browser reported it too.'],
            cause: [async () => { try { return await getWeather(); } catch (error) { throw new Error('Tour 7 could not be loaded', { cause: error }); } }, 'The caller gets a clear message, and the real reason is still in cause.']
          };
          async function run() {
            if (busy) return; busy = true; reports = 0; const [fn, text] = code[$('.er-kind').value], t0 = performance.now(); G.put($('.er-read'), 'Running.');
            const got = await fn().then(v => 'the value ' + JSON.stringify(v), e => 'the error "' + e.message + '"' + (e.cause ? ' with the cause "' + e.cause.message + '"' : '')); const ms = Math.round((performance.now() - t0) / 100) * 100; await later(260);
            G.put($('.er-got'), got); G.put($('.er-ms'), ms + ' ms'); $('.er-un').className = 'er-un' + (reports ? ' is-bad' : ''); G.put($('.er-un'), reports ? 'yes, ' + reports + (reports > 1 ? ' times' : ' time') : 'no'); G.put($('.er-read'), text); busy = false;
          }
          $('.er-go').addEventListener('click', run); G.put($('.er-read'), 'Which of the seven would you accept in a review?');
        },
        read: 'Compare `finally { return … }` with `catch { return []; }`: in both, the caller gets a normal value and the browser reports nothing. These two are harder to find than any red line in the console.'
      }
    ],
    mistakes: [
      { wrong: '`await` starts the request.', right: 'The call starts it. `await` only waits. So the place of the **call** decides whether two requests overlap.' },
      { wrong: 'There is a `Promise.all` in it, so there is no waterfall any more.', right: 'Look whether the dependent request now waits for strangers. Put each chain into a function of its own.' },
      { wrong: '`await` in a loop is always wrong.', right: 'It is right if each round needs the last one, or if the order matters. For independent items take `Promise.all` with `map`.' },
      { wrong: 'My function has a `try`, so all the errors in it are caught.', right: 'Only those that fail while the function is inside. `return promise` and `forEach(async …)` both let them out.' },
      { wrong: '`return await` is superfluous and slow, so I delete it.', right: 'Inside `try` it decides which `catch` runs. And it is not slower in modern engines.' },
      { wrong: 'I return an empty list on an error, then nothing breaks.', right: 'Then a failure looks like "no free places". Return a clear marker, show the gap and log the error.' },
      { wrong: 'The page is fast now and shows errors, so we are done.', right: 'Add the test for the waterfall, let one service hang, press reload twice, and look at the error in the real log.' }
    ],
    say: [
      'A waterfall arises when code awaits something that the next line does not need. The total time is then the sum and not the longest path. I draw the dependencies first. What belongs together becomes a small async function, a chain, and Promise.all runs the chains and the single requests side by side.',
      'I start and hand over in the same moment. If I only store the promise and await it later, a failure in between is unhandled. For lists I use Promise.all with map, for steps that need each other for of with await, and never forEach with an async function, because it throws the promises away.',
      'In a try block I write return await. Without await the promise leaves the function, and my catch never hears of it.',
      'A catch repairs, translates or passes on. For optional parts I return a gap and log it. For required parts I throw a new error with cause. I never return from finally. And I check the result in the Network panel by the left edges of the bars, and with a test in which no request ever answers.'
    ],
    follow: [
      ['The page needs the user first, and everything else depends on the user. Is there anything to gain?', 'Look closely at what is needed. Often it is only the id, and that is already in the session, so the server can use it without a separate request. If not, one address on the server can collect the parts, because the ways there are shorter. What really depends on each other stays a chain. Then I make the first request as early and as short as possible.'],
      ['Should one failed request cancel the others?', 'If the page cannot appear without it, yes: the answers are of no use to anybody. I give all of them a signal of my own and abort in the `catch`. If the parts are independent, no. For requests that change something I am careful: aborting stops my waiting, but the server may already have done the work.'],
      ['Where should the `catch` stand: deep below or high above?', 'Where somebody can decide. `getJson` cannot know whether the weather is important, so it only throws. `loadTour` knows, so it makes the gap. The page knows how to talk to the user. A `catch` on each level that only logs and rethrows gives four entries for one problem.'],
      ['Does the order of the calls in `Promise.all` matter?', 'Not for the result. For the network it can: with HTTP/1.1 only six requests to one server run at the same time, and the first ones win. So I name the required ones first. Also, a slow synchronous part before the first `await` of one function delays the start of all the others behind it.'],
      ['How do you find waterfalls in a large, old project?', 'With numbers from real users: which pages have a long time until they are ready, although each single request is short? Then I record one of them and read the left edges from left to right. In the code I look for functions with three or more `await` lines, and for components that load data and are drawn only after other data are there.']
    ],
    quiz: [
      ['`const a = await getA(); const b = await getB(a.id); const c = await getC();` 200, 300 and 400 ms. How long does it take, and what is the best time?', '900 ms. The best is 500: A and B are a chain of 500, and C runs beside it.'],
      ['`const p = getWeather(); const r = await getRoute();` The route takes 200 ms, the weather 600. When does the request for the weather start?', 'At once, with the call in the first line. The `await` belongs to the route and does not delay it.'],
      ['`ids.forEach(async id => { await save(id); }); show(\'Saved\');` What is wrong?', '"Saved" appears before anything has been saved, and a failure is caught by nobody. Use `await Promise.all(ids.map(save))`.'],
      ['`try { return load(); } catch { return fallback; }` The request fails. What does the caller get?', 'The error. The promise had already left the function. With `return await load()` the caller gets `fallback`.'],
      ['A function throws in `try`, and `finally` contains `return true`. What does the caller see?', '`true`. A `return` in `finally` replaces the error, and nobody hears of it.'],
      ['The server delivers pages of 50 tours, each with a cursor for the next page. Is a loop with `await` right?', 'Yes. The next request needs the cursor from the last answer. This is a real dependency.'],
      ['The log contains only `{}` for an error. What probably happened?', 'Somebody sent `JSON.stringify(error)`. Name, message, stack and cause must be written out by hand.']
    ],
    takeaways: [
      'The call starts the request. `await` only holds up what stands after it.',
      'The best time is the longest path of real dependencies, and not the sum.',
      'Put each chain into a small `async` function and run the chains with `Promise.all`.',
      '`forEach` throws promises away. Use `map` with `Promise.all`, or `for...of` if the order is real.',
      'Hand over a promise in the moment in which you make it, or its failure may find nobody.',
      'Inside `try`, write `return await`. Never `return` from `finally`.',
      'A `catch` repairs, translates with `cause`, or passes on. Saying nothing is not a choice.',
      'Look at the left edges in the Network panel, and keep the result with a test in which nobody answers.'
    ],
    related: ['promise-combinators', 'async-errors-boundaries', 'gssp-to-app-router', 'lcp-38s-nextjs-pdp', 'event-loop'],
    staff: [
      'Give optional parts a time limit or let them come later: a hanging extra must not hold up the page.',
      'Count the requests: at the same time is not free for browser, server and database.',
      'Use lint rules for floating promises and a test with silent requests for waterfalls.',
      'Check that your logger writes message, stack and cause, and not `{}`.'
    ],
    sources: [
      ['MDN: async function', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function'],
      ['MDN: await', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await'],
      ['MDN: Error: cause', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause'],
      ['ESLint: no-return-await (deprecated)', 'https://eslint.org/docs/latest/rules/no-return-await'],
      ['typescript-eslint: no-misused-promises', 'https://typescript-eslint.io/rules/no-misused-promises/'],
      ['typescript-eslint: no-floating-promises', 'https://typescript-eslint.io/rules/no-floating-promises/'],
      ['Chrome DevTools: Network features reference', 'https://developer.chrome.com/docs/devtools/network/reference']
    ],
    portal: {
      good: [
        'Before each `await`: does the next line need this value? Put dependent requests into a chain of their own and run it beside the others with `Promise.all`.',
        'Inside `try` write `return await`, never `return` from `finally`, and let each `catch` repair, translate with `cause`, or pass on.'
      ],
      code: { lang: 'js', tags: ['javascript', 'async', 'errors'], src: "const routeWithGuide = async () => {\n  const route = await getJson(`/api/routes/${id}`);\n  const guide = await getJson(`/api/guides/${route.guideId}`);\n  return { route, guide };\n};\nconst [{ route, guide }, weather, places] = await Promise.all([\n  routeWithGuide(),\n  getJson(`/api/weather/${id}`),\n  getJson(`/api/places/${id}`)\n]);" }
    }
  });
})();
