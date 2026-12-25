(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the request on the left, the four handlers in run order, the result on the right.
  const stack = ['page: **/api/bookings', 'context: **/api/displays', 'context: **/api/**', 'the real network'];
  const fr = (req, marks, result, kind, note) => `${B(12, 92, 168, 60, 'f-blue', [req[0], 'd-bold d-small'], [req[1], M])}${A('M180 122 H214')}
    ${stack.map((s, i) => { const [c, t] = marks[i] || ['f-grey', '']; return B(218, 34 + i * 48, 296, 38, c, [t ? `${s} : ${t}` : s, i === 3 ? R : M]); }).join('')}
    ${A('M514 122 H548', kind === 'f-green' ? '-good' : kind === 'f-red' ? '-bad' : '')}${B(552, 92, 156, 60, kind, ...result)}${T(360, 252, note, 'd-dim d-mid')}`;

  registerGuide('playwright-network-mocking', {
    schema: 2,
    id: 'playwright-network-mocking', track: 'js', order: 31, level: 'Hard',
    title: 'Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits',
    concepts: ['testing', 'playwright', 'network', 'async'],
    verified: '2026-12-25',
    goal: 'The booking tests of a falconry centre passed on Monday and failed on Tuesday with no code change: one mock was answered by the wrong handler, one request never reached any mock, and one test waited 30 seconds for a response that had already come. By the end of this guide you will be able to say which handler answers a request and why, choose between `fulfill`, `fallback`, `continue` and `abort`, keep a service worker from hiding requests, replay a recorded HAR file knowing exactly what it matches, and write a wait that cannot miss a fast answer.',
    question: ['Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits.'],
    ask: [
      'Two handlers match the same request. Which one runs, and how does the other one get its turn?',
      'Why can a **service worker** make your mock do nothing?',
      'What does a **HAR replay** compare before it answers, and what makes it miss?',
      'How do you wait for a response without a **race**?'
    ],
    plain: 'Your test pretends to be the server. How do you make sure your pretend answer is the one the page gets, every time, and that the test notices when it is not?',
    expects: [
      'That you know the **order**: page routes before context routes, and the newest first in each list.',
      'That you separate **fallback** (ask the next handler) from **continue** (send it to the network now).',
      'That you name the **service worker** as a layer in front of `page.route`, and know how to switch it off.',
      'That you know what a **HAR replay** matches, and what it does with a request it cannot find.',
      'That you **start waiting before the action**, and often do not wait for a response at all.'
    ],
    words: [
      ['Route', 'A rule in Playwright: a URL pattern plus a function that decides what happens to a matching request.'],
      ['Handler', 'The function in a route. It gets the request and must end it with one of four calls, or pass it on.'],
      ['`page.route()`', 'Adds a route for the requests of one page.'],
      ['`context.route()`', 'Adds a route for every page in the browser context, including popups. In Chromium it also sees requests made by a service worker.'],
      ['Browser context', 'A clean browser profile: its own cookies, storage and pages. Playwright Test gives each test a new one.'],
      ['`route.fulfill()`', 'Answers the request from the test. No server is contacted.'],
      ['`route.fallback()`', 'Says "not mine" and passes the request to the next matching handler.'],
      ['`route.continue()`', 'Sends the request to the real network now. The remaining handlers do not run.'],
      ['Service worker', 'A script a site installs in the browser. It sits between the page and the network and can answer requests itself.'],
      ['HAR file', 'HTTP Archive: a JSON file with recorded requests and their responses.'],
      ['Glob', 'A simple pattern for text. In Playwright `*` means any characters except a slash, and `**` includes slashes.'],
      ['Race', 'A bug where the result depends on which of two things finishes first.'],
      ['Catch-all', 'A last route that matches every API call, so a forgotten mock fails loudly instead of reaching a server.'],
      ['Mock drift', 'The mock still says what the server said last year. The tests stay green while the real page is broken.']
    ],
    prereqs: [['testing-basics', 'what a test, a mock and an assertion are'], ['predict-event-loop-output', 'why a callback can run before you listen for it'], ['vitest-async-mocking', 'mocking inside one module, without a browser']],
    analogy: {
      title: 'the reception desk',
      paras: [
        'A falconry centre has a reception desk. New notes go on top of the pile, so today\'s note, "school groups pay at the gate", is read before the standing rules at the bottom. Each note ends the question ("answer this"), passes it on ("not about schools: read the next note"), or sends the visitor out to the office. A note that says nothing leaves the visitor standing there.',
        'Now put a helpful volunteer at the front door who answers questions from memory. Those visitors never reach the desk, and no note can change what they were told. That is a service worker. And if you want to hear what the office replies, you must be listening before you ask, because sometimes the answer comes back at once. Order, the person in front, and listening first: this guide is about those three things.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 250', title: 'Who can answer a request, from the page outwards',
        desc: 'A request leaves the page on the left. First the service worker, if one controls the page, may answer from its cache. If there is no worker, page routes are asked, newest first, then context routes, newest first, then the real network. A request the service worker makes itself skips the page routes and arrives at the context routes, in Chromium only.',
        caption: 'Your mock is one layer of several. A request answered by a **service worker** never gets as far as `page.route`.',
        svg: `${B(12, 60, 100, 60, 'f-blue', ['the page', 'd-bold d-small'], ['fetch()', M])}${A('M112 90 H142')}
          ${B(146, 60, 128, 60, 'f-orange', ['service worker', 'd-bold d-small'], ['if installed', S])}${A('M274 90 H304')}
          ${B(308, 60, 112, 60, 'f-green', ['page routes', 'd-bold d-small'], ['newest first', S])}${A('M420 90 H450')}
          ${B(454, 60, 126, 60, 'f-green', ['context routes', 'd-bold d-small'], ['newest first', S])}${A('M580 90 H610')}
          ${B(614, 60, 94, 60, 'f-grey', ['network', 'd-bold d-small'])}
          ${T(210, 40, 'may answer from its cache', 'd-warn d-small d-mid')}${T(444, 40, 'your mocks live here', 'd-good d-small d-mid')}
          ${A('M210 120 V172 H517 V126')}${T(364, 192, 'requests the worker makes itself: context routes only, Chromium only', 'd-dim d-small d-mid')}
          ${T(360, 232, 'serviceWorkers: \'block\' removes the orange box', 'd-small d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 250', title: 'Registered from top to bottom, asked from bottom to top',
        desc: 'Left column, the order in the code: first context route catch-all api returning 501, second context route displays returning 200, third page route bookings returning 409 for POST. Right column, the order they are asked: page route bookings first, then context route displays, then the context catch-all last.',
        caption: 'Register the **general** rule first and the **special** one last. Page routes always go before context routes, whenever they were added.',
        svg: `${T(170, 26, 'order in your code', 'd-title d-mid')}${T(550, 26, 'order they are asked', 'd-title d-mid')}
          ${[['1. context: **/api/**', 'f-grey'], ['2. context: **/api/displays', 'f-blue'], ['3. page: **/api/bookings', 'f-green']].map(([t, c], i) => B(12, 44 + i * 58, 316, 44, c, [t, M])).join('')}
          ${[['page: **/api/bookings', 'f-green', '409 for POST'], ['context: **/api/displays', 'f-blue', '200, two displays'], ['context: **/api/**', 'f-grey', '501, not mocked']].map(([t, c, d], i) => B(392, 44 + i * 58, 316, 44, c, [t, M], [d, S])).join('')}
          ${A('M328 66 L388 178')}${A('M328 124 H388')}${A('M328 182 L388 70')}
          ${T(360, 236, 'the first handler that does not call fallback() decides', 'd-dim d-mid')}`
      },
      {
        id: 'worker', viewBox: '0 0 720 240', title: 'The same request with and without a service worker',
        desc: 'Top row, service worker allowed: the page asks for /api/displays, the worker answers from its cache with yesterday\'s list, and page.route is never called. Bottom row, serviceWorkers block: registration does nothing, the request reaches page.route, and the test gets its mock with two displays.',
        caption: 'With the worker in place the test passes or fails on **what an earlier visit cached**. Block it for tests that mock.',
        svg: `${T(14, 24, 'serviceWorkers: \'allow\' (the default)', 'd-bold d-small')}
          ${B(12, 36, 160, 56, 'f-blue', ['page asks', R], ['/api/displays', M])}${A('M172 64 H226')}${B(230, 36, 200, 56, 'f-red', ['worker answers', R], ['yesterday\'s list', S])}${B(520, 36, 188, 56, 'f-none', ['page.route', M], ['never called', S])}
          ${T(475, 69, 'stops here', 'd-bad d-small d-mid')}
          ${T(14, 136, 'serviceWorkers: \'block\'', 'd-bold d-small')}
          ${B(12, 148, 160, 56, 'f-blue', ['page asks', R], ['/api/displays', M])}${A('M172 176 H516', '-good')}${B(520, 148, 188, 56, 'f-green', ['page.route', M], ['11:00 and 14:00', S])}
          ${T(344, 166, 'no worker was registered', 'd-good d-small d-mid')}${T(360, 230, 'register() still exists, but it only prints a warning and returns undefined', 'd-dim d-small d-mid')}`
      },
      {
        id: 'race', viewBox: '0 0 720 250', title: 'Click then wait, and wait then click',
        desc: 'Two timelines on one scale, from 0 to 60 milliseconds. The click is sent at 20, the mocked answer arrives at 25, the click call finishes at 45. Top: waiting starts at 45, after the answer, so it is missed and the wait runs into its timeout. Bottom: waiting starts at 0, so the answer at 25 is caught.',
        caption: 'An event is not kept for you. The wait must be **listening before** the click, because a mock can answer before the click call returns.',
        svg: (() => {
          const x = t => 150 + t * 9; // 9 units per ms
          const row = (y, title, from, ok) => `${T(14, y + 6, title, 'd-small d-bold')}${L(`M${x(0)} ${y} H${x(60)}`)}
            <rect class="f-blue" x="${x(20)}" y="${y - 11}" width="${x(45) - x(20)}" height="22" rx="4"/>${T((x(20) + x(45)) / 2 + 24, y + 5, 'click()', 'd-small d-mid')}
            <rect class="${ok ? 'f-green' : 'f-red'}" x="${x(from)}" y="${y + 20}" width="${x(60) - x(from)}" height="20" rx="4"/>${T(ok ? x(9) : x(52.5), y + 35, 'listening', 'd-small d-mid')}
            ${L(`M${x(25)} ${y - 26} V${y + 44}`, ok ? '' : ' d-dash')}${T(x(25), y - 32, 'answer, 25 ms', (ok ? 'd-good' : 'd-bad') + ' d-small d-mid')}`;
          return `${row(66, 'click, then wait', 45, false)}${row(176, 'wait, then click', 0, true)}${T(x(60), 238, '60 ms', 'd-dim d-small d-end')}${T(x(0), 238, '0', 'd-dim d-small')}`;
        })()
      },
      {
        id: 'har', viewBox: '0 0 720 262', title: 'What a HAR replay compares',
        desc: 'The recording holds GET slots with day and party, and POST bookings with a body. Five requests follow. The same GET URL: answered. The same parameters in another order: not found, aborted. An extra cache-busting parameter: not found. The same POST body: answered. The same fields in another order: not found.',
        caption: 'The match is on **exact text**: method, whole URL and POST body. A different order of the same parameters is a different request.',
        svg: `${T(14, 24, 'request', 'd-bold d-small')}${T(560, 24, 'replay', 'd-bold d-small')}
          ${[['GET  /api/slots?day=sat&amp;party=2', 'answered', 1], ['GET  /api/slots?party=2&amp;day=sat', 'not found', 0], ['GET  /api/slots?day=sat&amp;party=2&amp;_=1712', 'not found', 0], ['POST /api/bookings {"slot":"11:00","party":2}', 'answered', 1], ['POST /api/bookings {"party":2,"slot":"11:00"}', 'not found', 0]].map(([t, r, ok], i) => `<rect class="${ok ? 'f-green' : 'f-red'}" x="12" y="${34 + i * 38}" width="520" height="30" rx="6"/>${T(24, 54 + i * 38, t, M)}${T(560, 54 + i * 38, r, (ok ? 'd-good' : 'd-bad') + ' d-small')}`).join('')}
          ${T(360, 246, 'not found means aborted, unless you choose notFound: \'fallback\'', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'stack', viewBox: '0 0 720 266', title: 'Six requests go down the same stack',
      desc: 'Seven frames with the same four layers: the page route for bookings, the context route for displays, the context catch-all, and the network. 1: the stack before any request. 2: GET displays is answered by the displays route. 3: POST bookings is answered with 409 by the page route. 4: GET bookings falls back and gets 501 from the catch-all. 5: the same GET with continue goes straight to the network. 6: a style sheet matches nothing and goes to the network. 7: a handler that does nothing leaves the request waiting.',
      svg: `<g class="step-frame" data-caption="Step 1: the stack as it is asked, from the top. The test added the page route for bookings. The shared set-up added the two context routes: the catch-all first and displays second, so displays is asked before the catch-all.">${fr(['any request', 'from the page'], [['f-blue', ''], ['f-blue', ''], ['f-blue', ''], ['f-grey', '']], [['who answers?', 'd-bold d-small']], 'f-grey', 'page routes first, then context routes, newest first')}</g>
        <g class="step-frame" data-caption="Step 2: GET /api/displays. The bookings pattern does not match, so that handler is not called at all. The displays route matches and fulfils the request with two displays. The catch-all never runs.">${fr(['GET', '/api/displays'], [['f-grey', 'no match'], ['f-green', 'fulfill']], [['200', 'd-title'], ['two displays', S]], 'f-green', 'a pattern that does not match costs nothing')}</g>
        <g class="step-frame" data-caption="Step 3: POST /api/bookings. The page route sees a POST and answers 409: the 11:00 display is full. This is the special case the test is about.">${fr(['POST', '/api/bookings'], [['f-green', 'fulfill']], [['409', 'd-title'], ['display is full', S]], 'f-green', 'the newest matching handler decides')}</g>
        <g class="step-frame" data-caption="Step 4: GET /api/bookings. The same handler runs, sees that this is not a POST, and calls fallback. Displays does not match. The catch-all does, and answers 501, not mocked. The test can now tell you what it forgot.">${fr(['GET', '/api/bookings'], [['f-yellow', 'fallback'], ['f-grey', 'no match'], ['f-green', 'fulfill']], [['501', 'd-title'], ['not mocked', S]], 'f-orange', 'fallback asks the next matching handler')}</g>
        <g class="step-frame" data-caption="Step 5: the same GET, but the handler calls continue instead of fallback. The request leaves for the real server at once. The catch-all is not asked, so nothing warns you.">${fr(['GET', '/api/bookings'], [['f-red', 'continue'], ['f-none', 'skipped'], ['f-none', 'skipped'], ['f-red', 'reached']], [['real server', 'd-bold d-small'], ['by accident', S]], 'f-red', 'continue skips every other handler')}</g>
        <g class="step-frame" data-caption="Step 6: GET /style.css. No pattern matches, so Playwright lets it through to the network. Only matching requests are touched by your routes.">${fr(['GET', '/style.css'], [['f-grey', 'no match'], ['f-grey', 'no match'], ['f-grey', 'no match'], ['f-blue', 'reached']], [['200', 'd-title'], ['the real file', S]], 'f-grey', 'no match at all: the request goes out as usual')}</g>
        <g class="step-frame" data-caption="Step 7: a handler that returns without calling fulfill, abort, continue or fallback. The request is never finished. The page shows its spinner until the test times out, and no error names the handler.">${fr(['POST', '/api/bookings'], [['f-red', 'returns only'], ['f-none', 'waiting'], ['f-none', 'waiting'], ['f-none', 'waiting']], [['no answer', 'd-bold d-small'], ['test times out', S]], 'f-red', 'every branch of a handler must end in one of the four calls')}</g>`
    }],
    bigPicture: [
      'A mocked end-to-end test has a real page and a pretend server. The page does not know. So the whole value of the test rests on one question: did the page get the answer you wrote, or some other answer? Between the page and your answer there are several layers, and each can speak first.',
      { figure: 'layers' },
      'Most "flaky mock" bugs are one of four things: another handler answered, a service worker answered, a recorded file did not match, or the test began to listen too late. None of them is random. Each has a rule, and the rules are short enough to learn.'
    ],
    stepsIntro: ['The Fenwick Falconry Centre sells places for its flying displays at `falcon.example`. Anwen looks after the page, and Dmitri runs the desk. On Saturday 15 May 2027 there are two displays, at 11:00 and 14:00, with 4 places left on Saturday and 9 on Sunday. The behaviour described here is that of Playwright 1.66.1. Its own routing, HAR and waiting code was run in Node 24.24.0 with a stand-in for the browser connection. **No real browser was started for this guide**, so statements about service workers and popups come from the Playwright documentation and source.'],
    steps: [
      {
        title: 'know who is asked first',
        body: [
          { figure: 'order' },
          'When a request matches several routes, Playwright asks the most recently added one first. That feels backwards until you see why: shared set-up runs before the test, so the test\'s own route is newer and wins. General rules go into the set-up, special cases into the test, and nobody has to remove anything.',
          'There is a second rule on top. Routes added with `page.route` are asked before routes added with `context.route`, whenever each was added. So a context route registered on the last line of your test still loses to an old page route that matches. If a mock "does nothing", list the routes that match the URL, page ones first, and read them from newest to oldest.',
          'Two small options help here. `{ times: 1 }` makes a route answer once and then disappear, which is the short way to write "the first try fails, the retry works". And `await` the call: `page.route` returns a promise, and a `goto` that starts before the route is in place can send its first requests unmocked.'
        ]
      },
      {
        title: 'end every request with the right call',
        body: [
          { stepper: 'stack' },
          { table: { title: 'The four endings, and one missing ending', head: ['The handler calls', 'What the page gets', 'Other handlers'], rows: [
            ['`fulfill({ status, json })`', 'your answer', 'not asked'],
            ['`abort(\'failed\')`', 'a network error, so `fetch` rejects', 'not asked'],
            ['`continue()`', 'whatever the real server says', 'not asked'],
            ['`fallback()`', 'whatever the next matching handler decides', 'asked, then the network'],
            ['nothing', 'no answer at all', 'not asked']
          ], note: 'Seen by running Playwright 1.66.1\'s own handler code for each row.' } },
          'The usual bug is in the fourth and third rows. A handler that mocks only POST must do something with GET. `continue()` reads well, "carry on", but it means "carry on to the server". Use `fallback()` whenever you mean "this one is not mine". Keep `continue()` for a test that really wants the real server, perhaps with a changed header.',
          'An `abort` and a `fulfill` with status 500 are different tests. With a 500 the promise from `fetch` resolves, and the page must look at `response.ok`. With an abort it rejects, as it does when the visitor loses the connection. A page can handle one and forget the other, so test both on the requests that matter.'
        ]
      },
      {
        title: 'write patterns that match the whole address',
        body: [
          'A string pattern is a glob, and it must match the **entire** URL, including the query string. That one sentence explains many silent misses. In a run of Playwright\'s own matcher, `**/api/slots` did not match `https://falcon.example/api/slots?day=sat`. `**/api/slots?*` did.',
          { list: [
            '`*` stops at a slash: `**/api/*` matches `/api/slots` but not `/api/slots/1`. Use `**/api/**` for everything below.',
            '`?` is an ordinary question mark, not "any character". `[0-9]` is not a range either. Use a regular expression for that.',
            'A pattern without a leading star is joined to `baseURL`: with `https://falcon.example` set, `/api/slots` works. With no `baseURL`, `/api/**` matched nothing.',
            'A function gets a `URL` object, which is the clearest way to test one query value: `url => url.searchParams.get(\'day\') === \'sat\'`.'
          ] },
          'A pattern that matches nothing gives no error: the request simply goes to the network. That is the reason for a **catch-all**. Register `**/api/**` first, so it is asked last, and let it answer 501 and write down what it saw. The first walk does this in a fixture that fails the test when the list is not empty.'
        ]
      },
      {
        title: 'take the service worker out of the way, on purpose',
        body: [
          { figure: 'worker' },
          'The centre\'s page works offline in the far field, because a service worker keeps the last list of displays. The documentation is plain about the effect: `page.route` does not intercept requests that a service worker has intercepted. Playwright itself recommends `serviceWorkers: \'block\'` when you mock. The default is `\'allow\'`.',
          'Know how the block works, because your page has to survive it. Playwright replaces `register()` with a function that prints "Service Worker registration blocked by Playwright" and returns nothing. So `const reg = await navigator.serviceWorker.register(...)` gives `undefined`, and reading `reg.scope` throws. A page that waits for `navigator.serviceWorker.ready` waits for ever. Good code treats the worker as optional anyway, and this is a cheap way to find out.',
          'Then write a **separate** small group of tests with the worker allowed, for the offline promise itself. In Chromium, requests made by the worker are visible to `context.route`, with `request.serviceWorker()` set. They are not visible to `page.route`, and in Firefox and WebKit this support does not exist.',
          { callout: { kind: 'version', paras: ['Routing a service worker\'s own requests became standard in Playwright 1.57; before that it needed an experimental switch. Tools that mock with their own service worker, such as Mock Service Worker, are also a worker in front of `page.route`. Pick one way of mocking for each test.'] } }
        ]
      },
      {
        title: 'replay a recording, and know what it compares',
        body: [
          { figure: 'har' },
          'Writing thirty answers by hand for a busy page is dull, and the hand-written data is often too tidy. `routeFromHAR` answers from a recording instead. Its matching is strict: the method and the full URL must be equal as text, and for a POST the body as well. If several recordings fit, the one with the most equal request headers wins.',
          'So anything that changes between runs breaks the replay: today\'s date in the query, a cache-busting number, a random id in the body. Keep those out by fixing the clock with `page.clock`, or limit the recording to calm endpoints with the `url` option and mock the rest by hand. A miss is aborted by default, which is what you want. With `notFound: \'fallback\'` the request goes on to your older handlers and then to the network.',
          'One limit surprises people. A replay has no memory. The recording may hold the list of bookings twice, before and after a new one, but asking twice gave the **first** answer both times in Playwright\'s own lookup code. A flow that changes data on the server needs a handler with a variable, not a HAR file.'
        ]
      },
      {
        title: 'listen first, then act',
        body: [
          { figure: 'race' },
          '`waitForResponse` waits for the **next** matching response. It does not look back. If the line before it is `await button.click()`, a mocked answer may already have come and gone while the click call was finishing. The test then waits until its timeout, 30 seconds by default, and fails with "exceeded while waiting for event". On a slow day the answer comes a little later, the wait catches it, and the test passes. That is your Monday and your Tuesday.',
          'The fix is the order of two lines. Start the wait and keep the promise, without `await`. Do the action. Then await the promise. `Promise.all([wait, click])` does the same thing, because its array is built from left to right, so the wait starts first. The three-line form is easier to read.',
          'Be exact in the condition too. A pattern alone accepts any method and any status, so a wait for `/api/bookings` can be satisfied by the GET that reloads the list. Check the method in a function, as the second walk does.'
        ]
      },
      {
        title: 'prefer what the visitor sees',
        body: [
          'Often the best wait for a response is none. `await expect(page.getByRole(\'alert\')).toHaveText(...)` tries again until the text appears, whatever the network did in between. It cannot be too late, and it checks what Dmitri\'s visitors see. Keep `waitForResponse` for tests that need the response itself, such as a status that the page does not show.',
          'Out-of-order answers are the case where mocks are better than any real server. Hold the first answer back with a promise, let the second one through, check the page, then release the first one. The test proves that a late answer for Saturday does not replace the answer for Sunday, every time, without a single sleep.',
          'A check that something did **not** change passes at once, even when the page is about to change. So give the late answer time to arrive before you look again, and then break the code on purpose: remove the guard and see the test turn red. A test of this kind that has never failed has proved nothing.'
        ]
      }
    ],
    stepsAfter: ['When a mock misbehaves, ask in this order. Did the pattern match the whole URL? Which handler was asked first? Is there a service worker? Did a recording miss? Did the test listen too late? The trace viewer\'s network tab answers most of these, because it shows what each request really received.'],
    staffIntro: 'A staff-level answer adds four points: what mocked tests cannot prove, keeping mocks true, treating recordings as sensitive data, and choosing the scope of a route.',
    staffPoints: [
      { title: 'Say what a mocked suite does not cover', body: [
        'With every API answer written by the test, nothing checks that the server agrees. Cookies, cross-origin rules, redirects, real error bodies and slow answers are all outside. A mocked suite answers one question very well: does the page do the right thing for this answer?',
        'So keep a handful of tests against a real environment for the paths that earn money, and be clear about the split. Hundreds of mocked cases and five real ones is a healthy shape. Hundreds of mocked cases and none is a guess.'
      ] },
      { title: 'Make drift fail', body: [
        'The mock for `/api/displays` was right on the day it was written. To keep it right, build it from the same schema the server publishes: type the mock data with the generated API types, or check each mock against the schema in a fast unit test. Then a renamed field breaks the build on the day it changes.',
        { callout: { kind: 'staff', paras: ['Ask the owning team for example answers that are tested on their side. One shared set of examples used by both sides is worth more than two sets that agree by luck. The guide on contract tests goes further.'] } }
      ] },
      { title: 'Treat a HAR file like a database dump', body: [
        'A recording holds what the browser sent and received. The short recording mode leaves out timings and the separate list of cookies, but in the 1.66.1 source the request headers are stored as they are, `authorization` and `cookie` included. Answers can hold names and email addresses.',
        'Record with a test account, limit the recording with `url`, and run a check like the one in the fourth walk before a commit. If a real token has already been pushed, removing the file is not enough: make the token invalid.'
      ] },
      { title: 'Choose the scope on purpose', body: [
        'Use `context.route` for shared answers and `page.route` for the case under test. The payment step at the centre opens a popup, and a popup is a new page: `page.route` on the first page does not see its first request, `context.route` does.',
        'Routing also has a side effect worth knowing when a test measures speed: the documentation says that enabling it switches the HTTP cache off. Do not draw conclusions about caching from a test that mocks.'
      ] }
    ],
    walks: [
      { label: 'fixtures.ts: shared answers, and a catch-all that fails the test', lang: 'ts',
        code: `// fixtures.ts (playwright.config.ts sets baseURL and serviceWorkers: 'block')
import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ unmocked: string[] }>({
  unmocked: [async ({ context }, use) => {
    const missed: string[] = [];
    // Registered first, so it runs last: only requests nobody else answered arrive here.
    await context.route('**/api/**', route => {
      missed.push(route.request().method() + ' ' + route.request().url());
      return route.fulfill({ status: 501, json: { error: 'not mocked' } });
    });
    await context.route('**/api/displays', route =>
      route.fulfill({ json: [{ id: 'd11', time: '11:00' }, { id: 'd14', time: '14:00' }] }));
    await use(missed);
    expect(missed, 'requests without a mock').toEqual([]);
  }, { auto: true }],
});
export { expect };`,
        notes: [
          'The catch-all is the first route on the context, so it is the last one asked. It answers 501 and remembers the request, and after the test the fixture demands an empty list. A forgotten mock now fails with its method and address.',
          '`auto: true` runs the fixture for every test, even for tests that do not name it. A test that expects a miss can read `unmocked` and empty it.',
          'Both routes are on the context, so they also cover the payment popup, and any `page.route` in a test is asked before them.'
        ] },
      { label: 'booking.spec.ts: a refusal, and an answer that comes too late', lang: 'ts',
        code: `// booking.spec.ts
import { test, expect } from './fixtures';

test('a refused booking keeps the form filled in', async ({ page }) => {
  await page.route('**/api/bookings', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    await route.fulfill({ status: 409, json: { error: 'The 11:00 display is full' } });
  });

  await page.goto('/book');
  await page.getByLabel('People').fill('2');

  const answered = page.waitForResponse(r =>
    r.url().endsWith('/api/bookings') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Book' }).click();
  expect((await answered).status()).toBe(409);

  await expect(page.getByRole('alert')).toHaveText('The 11:00 display is full');
  await expect(page.getByLabel('People')).toHaveValue('2');
});

test('a late answer for Saturday does not replace Sunday', async ({ page }) => {
  const saturday = Promise.withResolvers<void>();
  await page.route('**/api/slots?*', async route => {
    const day = new URL(route.request().url()).searchParams.get('day');
    if (day === 'sat') await saturday.promise;          // hold the first answer
    await route.fulfill({ json: { day, left: day === 'sat' ? 4 : 9 } });
  });

  await page.goto('/book');
  await page.getByRole('radio', { name: 'Saturday' }).check();
  await page.getByRole('radio', { name: 'Sunday' }).check();
  await expect(page.getByTestId('left')).toHaveText('9 places left');

  const late = page.waitForEvent('requestfinished', r => r.url().includes('day=sat'));
  saturday.resolve();                                    // now let the old answer in
  await late;
  await page.waitForTimeout(100);                        // give the page time to get it wrong
  await expect(page.getByTestId('left')).toHaveText('9 places left');
});`,
        notes: [
          'In the first test the wait is started, not awaited, before the click. Its condition names the method, so a GET of the same address cannot satisfy it. The last two lines check what the visitor sees, and they would be enough on their own.',
          'The second test controls the order of the answers with one promise. The event `requestfinished` says that the late answer has arrived. The short pause after it is one of the few honest uses of `waitForTimeout`: there is no event for "the page did nothing".',
          'If the page cancels the Saturday request, `requestfinished` never comes for it. Wait for `requestfailed` in that case, or check that the request was cancelled.',
          'Both files were type-checked with TypeScript 7.1.2 against Playwright 1.66.1 and listed with `playwright test --list`. They were not run in a browser.'
        ] },
      { label: 'order.mjs: the ordering rules in 15 lines, with their output', lang: 'js',
        code: `// order.mjs: the rules Playwright uses to pick a handler, small enough to read
export function dispatch(request, pageRoutes, contextRoutes) {
  const seen = [];
  // newest first inside each list; every page route before any context route
  for (const route of [...pageRoutes.toReversed(), ...contextRoutes.toReversed()]) {
    if (!route.matches(request.url)) continue;
    const answer = route.handle(request);
    seen.push(\`\${route.name}: \${answer}\`);
    if (answer !== 'fallback') return { seen, result: answer };
  }
  return { seen, result: 'network' };       // nobody answered
}

const api = u => u.startsWith('/api/'), exact = p => u => u === p;
const context = [
  { name: 'catch-all', matches: api, handle: () => 'fulfill 501' },
  { name: 'displays', matches: exact('/api/displays'), handle: () => 'fulfill 200' },
];
const page = [
  { name: 'bookings', matches: exact('/api/bookings'), handle: r => r.method === 'POST' ? 'fulfill 409' : 'fallback' },
];
const show = (method, url, p = page) => {
  const { seen, result } = dispatch({ method, url }, p, context);
  console.log(\`\${method} \${url}\`.padEnd(20), '|', seen.join(' > ') || 'no match', '|', result);
};
show('GET', '/api/displays');
show('POST', '/api/bookings');
show('GET', '/api/bookings');
show('GET', '/style.css');
const sends = [{ ...page[0], handle: r => r.method === 'POST' ? 'fulfill 409' : 'continue' }];
show('GET', '/api/bookings', sends);

// GET /api/displays    | displays: fulfill 200 | fulfill 200
// POST /api/bookings   | bookings: fulfill 409 | fulfill 409
// GET /api/bookings    | bookings: fallback > catch-all: fulfill 501 | fulfill 501
// GET /style.css       | no match | network
// GET /api/bookings    | bookings: continue | continue`,
        notes: [
          'This is a model for learning, not Playwright\'s code. It was compared with Playwright 1.66.1\'s own handler code on random sets of routes and gave the same handlers in the same order.',
          'The two GET lines for `/api/bookings` differ by one word in the handler. With `fallback` the catch-all reports the gap. With `continue` the request leaves, and nothing is reported.'
        ] },
      { label: 'har.spec.ts and har-check.mjs: replay one endpoint, and keep secrets out', lang: 'js',
        code: `// har.spec.ts
await page.routeFromHAR('hars/displays.har', {
  url: '**/api/displays*',                 // replay only this endpoint
  notFound: 'abort',                       // the default, written down
  update: process.env.UPDATE_HAR === '1',  // record on purpose, never in CI
});

// har-check.mjs: refuse a recording that holds secrets.  node har-check.mjs hars/*.har
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SECRET_HEADERS = ['authorization', 'cookie', 'set-cookie', 'x-api-key'];
const SECRET_BODY = /"(access_?token|refresh_?token|password|email)"\\s*:/i;

let found = 0;
for (const file of process.argv.slice(2)) {
  // recordings made with update: true keep each body in its own file next to the HAR
  const text = part => part?._file ? readFileSync(join(dirname(file), part._file), 'utf8') : part?.text ?? '';
  for (const { request, response } of JSON.parse(readFileSync(file, 'utf8')).log.entries) {
    const say = what => { found++; console.log(\`\${request.method} \${request.url}: \${what}\`); };
    for (const h of [...request.headers, ...response.headers])
      if (SECRET_HEADERS.includes(h.name.toLowerCase())) say(\`header \${h.name}\`);
    if (SECRET_BODY.test(text(request.postData))) say('secret-looking field in the request body');
    if (SECRET_BODY.test(text(response.content))) say('secret-looking field in the response body');
  }
}
console.log(found ? \`\${found} findings: clean the file before you commit it\` : 'clean');
process.exitCode = found ? 1 : 0;

// GET https://falcon.example/api/displays: header cookie
// GET https://falcon.example/api/me: header authorization
// GET https://falcon.example/api/me: secret-looking field in the response body
// 3 findings: clean the file before you commit it`,
        notes: [
          'With `update: true` the test talks to the real server and writes the file when the context closes. An environment variable makes that a decision, not an accident.',
          'The check reads headers and bodies, also bodies stored in their own files, which is how `routeFromHAR` records them by default. It exits with code 1, so a commit hook or a CI job can stop on it. The output is from a run in Node 24.24.0 on a small made-up recording.',
          'It finds the obvious cases only. A name inside free text still needs a person to look at the diff.'
        ] }
    ],
    demos: [
      {
        title: 'Which handler answers?',
        intro: 'The routes are those of the falconry tests. Change the request and what the test\'s own handler does with a request that is not a POST, and follow the question down the stack.',
        markup: `<div class="demo-controls"><label>Request <select class="wh-req"><option value="GET /api/displays">GET /api/displays</option><option value="POST /api/bookings">POST /api/bookings</option><option value="GET /api/bookings" selected>GET /api/bookings</option><option value="GET /style.css">GET /style.css</option></select></label><label>If it is not a POST, the bookings handler <select class="wh-act"><option value="fallback">calls fallback()</option><option value="continue">calls continue()</option><option value="nothing">returns without a call</option></select></label><label><input type="checkbox" class="wh-all" checked> catch-all registered</label></div>
          <ol class="wh-list"></ol><p class="demo-readout wh-read" aria-live="polite"></p>`,
        css: '.wh-list li{margin:.25em 0}.wh-list .is-off{opacity:.55}.wh-list .is-hit{font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const [method, url] = $('.wh-req').value.split(' ');
            const act = $('.wh-act').value;
            const routes = [
              ['page: **/api/bookings', url === '/api/bookings', method === 'POST' ? 'fulfill 409' : act],
              ['context: **/api/displays', url === '/api/displays', 'fulfill 200']
            ];
            if ($('.wh-all').checked) routes.push(['context: **/api/**', url.indexOf('/api/') === 0, 'fulfill 501']);
            let result = null;
            const items = routes.map(r => {
              if (result) return G.el('li', { class: 'is-off' }, r[0] + ': not asked');
              if (!r[1]) return G.el('li', { class: 'is-off' }, r[0] + ': no match');
              if (r[2] !== 'fallback') result = r[2];
              return G.el('li', { class: 'is-hit' }, r[0] + ': ' + r[2]);
            });
            const net = !result || result === 'continue';
            items.push(G.el('li', { class: net ? 'is-hit' : 'is-off' }, 'network: ' + (net ? 'the real server is asked' : 'not reached')));
            G.put($('.wh-list'), items);
            const say = {
              'fulfill 409': 'The page gets 409 from the test: the 11:00 display is full.',
              'fulfill 200': 'The page gets the two displays from the shared set-up.',
              'fulfill 501': 'The page gets 501, not mocked, and the fixture will fail the test and name this request.',
              continue: 'The request goes to the real server. The older handlers were never asked, so nothing reports it.',
              nothing: 'The request is never finished. The page waits until the test times out.'
            };
            G.put($('.wh-read'), result ? say[result] : url === '/style.css' ? 'No route matches, so the file comes from the server as usual.' : 'Nobody answered. Without a catch-all the request silently reaches the real server.');
          }
          for (const s of ['.wh-req', '.wh-act', '.wh-all']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Only fallback() lets the catch-all report GET /api/bookings. With continue(), or without a catch-all, the same request reaches the real server and nothing tells you.'
      },
      {
        title: 'Can the wait miss the answer?',
        intro: 'This runs real timers in your browser. A pretend click call takes 300 ms and sends the request at its start. Choose when the answer comes and where the waiting line stands. The wait gives up after 1.5 seconds here, to spare you the usual 30.',
        markup: `<div class="demo-controls"><label>Answer comes after <select class="rc-delay"><option value="50">50 ms (a mock)</option><option value="200">200 ms</option><option value="600">600 ms (a slow server)</option></select></label><label>Code <select class="rc-order"><option value="after">click, then wait</option><option value="before">start waiting, click, then await</option></select></label><button type="button" class="rc-go">Run</button></div>
          <ol class="rc-log"></ol><p class="demo-readout rc-read" aria-live="polite">Press Run.</p>`,
        css: '.rc-log{min-height:6.5em}.rc-log li{margin:.2em 0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let turn = 0;
          async function run() {
            const mine = ++turn, t0 = Date.now(), bus = new EventTarget(), rows = [];
            const delay = Number($('.rc-delay').value), first = $('.rc-order').value === 'before';
            const log = text => { if (mine !== turn) return; rows.push(G.el('li', {}, `${Date.now() - t0} ms: ${text}`)); G.put($('.rc-log'), rows); };
            G.put($('.rc-read'), 'Running.');
            const sleep = ms => new Promise(r => setTimeout(r, ms));
            const click = async () => {
              log('click sends the request');
              setTimeout(() => { log('the answer arrives'); bus.dispatchEvent(new Event('response')); }, delay);
              await sleep(300);
              log('the click call returns');
            };
            const wait = () => new Promise(done => {
              log('listening starts');
              const stop = setTimeout(() => done(false), 1500);
              bus.addEventListener('response', () => { clearTimeout(stop); done(true); }, { once: true });
            });
            let caught;
            if (first) { const p = wait(); await click(); caught = await p; } else { await click(); caught = await wait(); }
            if (mine !== turn) return;
            log(caught ? 'the wait has its answer' : 'the wait times out');
            G.put($('.rc-read'), caught ? (first ? 'Caught. The wait was listening before the request left, so the speed of the answer does not matter.' : 'Caught, but only because this answer was slower than the click call.') : 'Missed. The answer came before anyone listened, and it is not repeated.');
          }
          $('.rc-go').addEventListener('click', run);
        },
        read: 'With click first, the 50 ms and 200 ms answers are missed and the 600 ms one is caught: the same test is red with a fast mock and green with a slow server. With the wait first, all three are caught.'
      }
    ],
    mistakes: [
      { wrong: 'Routes run in the order I registered them.', right: 'The newest matching one is asked first, and all page routes are asked before any context route.' },
      { wrong: '`route.continue()` passes the request to my other mocks.', right: 'It sends the request to the network at once. `route.fallback()` asks the next matching handler.' },
      { wrong: '`**/api/slots` covers `/api/slots?day=sat`.', right: 'A glob must match the whole URL with its query. Use `**/api/slots?*`, a regular expression or a function.' },
      { wrong: 'My mock is registered, so the page must be getting it.', right: 'A service worker can answer first. Set `serviceWorkers: \'block\'` for mocked tests, and test the worker on its own.' },
      { wrong: 'After the click I wait for the response. Mocks are fast, so that is safe.', right: 'Fast is the problem. The answer can come before the wait begins. Start the wait first, or assert on the page.' },
      { wrong: 'A HAR replay understands my requests.', right: 'It compares text: method, full URL, POST body. Another parameter order or a timestamp is a miss.' },
      { wrong: 'All our browser tests pass, so the booking flow works.', right: 'Mocked tests show how the page treats your answers. A few tests against a real server must show that those answers are true.' }
    ],
    say: [
      'I think of it as a stack of handlers between the page and the network. Page routes are asked before context routes, and in each list the newest is asked first. So shared answers go on the context in a fixture, and the test adds its special case on the page. A handler ends a request with fulfill, abort or continue, or passes it on with fallback. Using continue where I meant fallback is the classic bug, because the request quietly goes to the real server.',
      'To catch that, I register a catch-all for the API first. It answers 501, records the request, and the fixture fails the test if the list is not empty. I also set serviceWorkers to block for mocked tests, because a service worker sits in front of page.route and can answer from its cache. The worker gets its own small group of tests.',
      'For busy read-only pages I replay a HAR file, limited to a few endpoints. Matching is exact on method, URL and POST body, a miss is aborted by default, and I check recordings for tokens before they are committed.',
      'For timing, I start waitForResponse before the click and await it afterwards. More often I do not wait for the response at all and assert on what the user sees. And I keep a few tests against a real environment, because mocks cannot tell me that the server still agrees with them.'
    ],
    follow: [
      ['Why does Playwright ask the newest route first?', 'So that a test can override shared set-up without knowing about it. The set-up runs earlier, so its routes are older. The cost is that a general pattern added late, inside a test, hides every special mock before it.'],
      ['How do you test that the page retries after a failure?', 'Register the normal answer first and then a failing route with `{ times: 1 }`. The failing one is newer, answers once and removes itself, and the retry reaches the normal answer. It is easy to read, but it does not check how long the page waited between the tries.'],
      ['When would you use `route.fetch()`?', 'When most of the real answer is right and one field matters: fetch it, change the field, and fulfil with the result. The test then depends on a live server, so keep it out of the fast suite.'],
      ['Would you use Mock Service Worker in Playwright tests?', 'It is a good choice when the same handlers already serve unit tests and local development. But it is a service worker, so its requests are hidden from `page.route`, and blocking service workers switches it off. I would use one mocking tool in each test, not both.'],
      ['A test ends while a handler is still running. What happens?', 'The handler\'s call can fail with an error about a closed page, sometimes blamed on the next test. Await what the test started, or call `page.unrouteAll({ behavior: \'wait\' })` at the end. `ignoreErrors` hides the message, and it can also hide a real mistake.']
    ],
    quiz: [
      ['A fixture adds `context.route(\'**/api/**\')`. A test adds `page.route(\'**/api/bookings\')`. Who is asked first for `/api/bookings`?', 'The page route. Page routes always come before context routes.'],
      ['Your handler mocks only POST. What should it do with a GET?', 'Call `route.fallback()`, so an older handler or the catch-all can answer.'],
      ['A handler returns without calling anything. What does the page see?', 'Nothing. The request stays open until the test times out.'],
      ['`page.route(\'**/api/slots\', ...)` is never called for `/api/slots?day=sat`. Why?', 'The glob must match the whole URL, and the query string is part of it.'],
      ['The HAR holds `?day=sat&party=2`. The page asks for `?party=2&day=sat`. What happens?', 'Not found. The text differs, so the request is aborted by default.'],
      ['Is `await click(); await page.waitForResponse(...)` safe when the server takes 600 ms?', 'It usually passes, but it is not safe. The day the answer is faster than the click call, it is missed.'],
      ['With service workers blocked, what does `await navigator.serviceWorker.register(...)` return?', '`undefined`. Playwright replaces the function and prints a warning, so code that reads the result can throw.']
    ],
    takeaways: [
      'Page routes are asked before context routes, and the newest first in each list.',
      '`fallback()` asks the next handler; `continue()` goes to the network and skips the rest.',
      'Every branch of a handler must end the request or pass it on.',
      'A string pattern has to match the whole URL, query string included.',
      'A catch-all that records and answers 501 turns a forgotten mock into a clear failure.',
      'Block service workers in mocked tests, and test the worker separately.',
      'A HAR replay matches exact text and has no memory; check it for secrets before you commit it.',
      'Start `waitForResponse` before the action, or assert on the page and do not wait for a response at all.'
    ],
    related: ['playwright-flaky-e2e', 'playwright-gitlab-ci', 'vitest-async-mocking', 'contract-tests-visual-regression', 'testing-basics'],
    staff: [
      'Say plainly what a mocked suite cannot prove, and keep a few real-server tests for the paths that matter most.',
      'Tie mock data to the published schema, so drift breaks the build.',
      'Treat HAR files as sensitive data: test accounts, narrow recordings, an automatic check.',
      'Put shared answers on the context and the case under test on the page.'
    ],
    sources: [
      ['Playwright: Network', 'https://playwright.dev/docs/network'],
      ['Playwright: Mock APIs and HAR files', 'https://playwright.dev/docs/mock'],
      ['Playwright: Route', 'https://playwright.dev/docs/api/class-route'],
      ['Playwright: Page (route, routeFromHAR, waitForResponse)', 'https://playwright.dev/docs/api/class-page'],
      ['Playwright: Service Workers', 'https://playwright.dev/docs/service-workers'],
      ['Playwright: Release notes (1.57, service worker requests)', 'https://playwright.dev/docs/release-notes'],
      ['Playwright source: page.ts and network.ts in the client', 'https://github.com/microsoft/playwright/tree/v1.66.1/packages/playwright-core/src/client']
    ],
    portal: {
      good: [
        'Page routes run before context routes, newest first. `fallback()` asks the next handler; `continue()` goes straight to the network. A catch-all registered first (501 plus a recorded list) exposes forgotten mocks.',
        'Block service workers in mocked tests, remember that HAR replay matches exact method, URL and POST body, and start `waitForResponse` before the click.'
      ],
      code: { lang: 'typescript', tags: ['testing', 'playwright', 'network', 'async'], src: "const answered = page.waitForResponse(r =>\n  r.url().endsWith('/api/bookings') && r.request().method() === 'POST');\nawait page.getByRole('button', { name: 'Book' }).click();\nexpect((await answered).status()).toBe(409);" }
    }
  });
})();
