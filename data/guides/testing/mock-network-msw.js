(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: page, MSW with its list of answers, the real network.
  const fr = (page, pk, one, back, list, out, note) => `${B(12, 22, 180, 74, pk, ['page', S], [page, 'd-small'])}
    ${one ? A('M196 48 H284') + T(240, 40, one, 'd-small d-mid') : ''}${back ? A('M284 74 H196', back[1] || '') + T(240, 92, back[0], 'd-small d-mid') : ''}
    ${B(288, 8, 270, 102, 'f-none d-line')}${T(298, 24, 'answers of MSW', S)}${list.map(([t, f], i) => B(298, 32 + i * 25, 250, 21, f, [t, M])).join('')}
    ${out ? A('M560 58 H618', '-bad') : ''}${B(622, 34, 86, 50, out ? bad : no, ['internet', out ? 'd-small' : S])}${T(12, 140, note)}`;

  registerGuide('mock-network-msw', {
    schema: 2,
    id: 'mock-network-msw', track: 'testing', order: 4, level: 'Medium',
    title: 'Mock the network with MSW instead of mocking fetch',
    concepts: ['testing', 'api', 'http', 'architecture'],
    verified: '2026-12-25',
    goal: 'The driving school "First Gear" lets learners book lessons online. Its tests replace `fetch` by a function that always says yes. One evening, somebody deletes the word `POST` from a request. All tests stay green, and for two days nobody can book a lesson. Then the team changes from `fetch` to another library, and 64 tests are red, although the page works perfectly. By the end of this guide you will be able to put the pretending in the right place: at the network. You will test a full week, a slow line, a server that says no and a page of a broken proxy, and you will know what changed in version 3 of MSW, so that your tests do not talk to the real internet by mistake.',
    question: ['How do you test code that talks to a server, without the server?'],
    ask: [
      'What is wrong with replacing **`fetch`** by a mock function?',
      'How does **MSW** work in Node, and how in the browser?',
      'How do you test a **500** in one test, without disturbing the others?',
      'What happens to a request that **nobody** has prepared an answer for?'
    ],
    plain: 'The page is tested as it is, with everything that it really does. Only the server at the other end is played by somebody else. So bad days can be tried out too: a slow line, a full lesson, a server that does not answer.',
    expects: [
      'That you pretend at the **outermost edge**, so that your own code for requests is tested as well.',
      'That there is one list of answers for the good day, and each test changes only what it needs.',
      'That the list is **reset** after each test.',
      'That an unknown request makes the test **red** and does not go to the internet.',
      'That you say what remains open: the pretended server can be wrong about the real one.'
    ],
    words: [
      ['Mock', 'A stand-in for something real in a test.'],
      ['MSW', 'Mock Service Worker, a library that answers requests at the network.'],
      ['Handler', 'One prepared answer: for this method and this address, say that.'],
      ['`setupServer`', 'MSW for Node, so for tests. It is not a server that listens anywhere.'],
      ['`setupWorker`', 'MSW for the browser, with a service worker.'],
      ['Service worker', 'A script beside the page that sees its requests and may answer them.'],
      ['Override', 'An answer for one test only. It comes before the others.'],
      ['`HttpResponse`', 'A real `Response` with small helpers, such as `.json()`.'],
      ['Unhandled request', 'A request for which there is no handler.'],
      ['Frame', 'The word of MSW 3 for one thing on the network: a request, or a WebSocket connection.'],
      ['Drift', 'The pretended answer and the real one slowly become different.'],
      ['Stub', 'To put your own function in place of a global one, such as `fetch`.'],
      ['Status code', 'The number of an answer: 201 made, 409 conflict, 429 too many, 502 bad gateway.'],
      ['Boundary', 'A frame in which overrides count only for this piece of work.']
    ],
    prereqs: [
      ['rtl-jest-vitest-behaviour', 'how such a test finds things and waits'],
      ['frontend-api-client', 'the code whose edge we look at here'],
      ['async-js', 'what happens when an answer comes late or never']
    ],
    analogy: {
      title: 'the practice ground for learners',
      paras: [
        'At First Gear, learners do their first hour on a practice ground. The **car is real**: real pedals, real steering, a real engine that stalls. Only the town is pretended. There are painted streets, a traffic light that the teacher switches by hand, and a cardboard bus. If a learner forgets the clutch, the car stops, and both notice it.',
        'Another school does the first hour in a room, on a chair, with a plate as a steering wheel. The teacher says: "Now you turn left. Very good." The learner always arrives, whatever the feet do. Replacing `fetch` is the chair and the plate: the test says yes before your code has done anything. MSW is the practice ground. Your request really leaves the car park, and at the first corner somebody holds up a sign. The teacher can make it rain, too: "Now the bus comes from the right."'
      ]
    },
    figures: [
      {
        id: 'where', viewBox: '0 0 720 226', title: 'Where do you cut?',
        desc: 'A chain from left to right: component, data store, API client, fetch or axios, network, server. Replacing the hook cuts after the component. Replacing fetch cuts before fetch. MSW cuts at the network. The further to the right the cut, the more of your own code is tested.',
        caption: 'Everything **to the left** of the cut is tested. Everything to the right is pretended.',
        svg: `${['component', 'data store', 'API client', 'fetch, axios', 'network', 'server'].map((t, i) => B(12 + i * 119, 20, 104, 40, i < 4 ? bl : gr, [t, 'd-small']) + (i < 5 ? A(`M${118 + i * 119} 40 H${128 + i * 119}`) : '')).join('')}
          ${[[123, 'hook replaced', 98, bad, 111], [361, 'fetch is replaced', 134, ye, 349], [480, 'MSW', 170, ok, 468]].map(([x, t, y, f, w]) => `<path class="d-line d-dash" d="M${x} 66 V${y + 26}"/>${B(12, y, w - 4, 26, f, [t, 'd-small'])}`).join('')}${T(12, 218, 'Most mistakes with requests are made in the third and the fourth box.', 'd-dim')}`
      },
      {
        id: 'matrix', viewBox: '0 0 720 268', title: 'Six changes in api.js',
        desc: 'The measured table. Harmless: axios in place of fetch: with MSW green, with fetch replaced red. Faults: a wrong address, the method missing, the content type missing, the body not turned into text, the week not sent: with MSW all red, with fetch replaced all green.',
        caption: 'Measured with `changes.mjs`. The replaced `fetch` says yes to **every** request, also to a wrong one.',
        svg: `${T(420, 22, 'with MSW', 'd-dim d-mid')}${T(600, 22, 'fetch replaced', 'd-dim d-mid')}${[['h', 'axios in place of fetch', 1, 0], ['f', 'a wrong address', 0, 1], ['f', 'the method is missing', 0, 1], ['f', 'the content type is missing', 0, 1], ['f', 'the body is not turned into text', 0, 1], ['f', 'the week is not sent', 0, 1]].map(([k, t, a, b], r) => `${T(12, 56 + r * 38, k === 'h' ? 'harmless' : 'fault', k === 'h' ? 'd-dim' : 'd-warn')}${T(92, 56 + r * 38, t)}${[a, b].map((v, i) => B(350 + i * 180, 36 + r * 38, 140, 30, (k === 'h') === (v === 1) ? ok : bad, [v ? 'green' : 'red', 'd-small'])).join('')}`).join('')}`
      },
      {
        id: 'two', viewBox: '0 0 720 214', title: 'One list of answers, two ways to get in',
        desc: 'In the middle the file handlers.js. To the left Node: setupServer steps in where Node sends requests, for Vitest and Jest. To the right the browser: setupWorker starts a service worker that sees the requests, for the local app, the story book and tests in a real browser.',
        caption: 'The handlers do not know where they run. So the tests and the app on your computer see the **same** pretended server.',
        svg: `${B(275, 20, 170, 60, ok, ['handlers.js', 'd-mono'], ['the good day', S])}${A('M271 50 H222')}${A('M449 50 H498')}${B(12, 20, 206, 60, bl, ['setupServer', M], ['msw/node', S])}${B(502, 20, 206, 60, bl, ['setupWorker', M], ['msw/browser', S])}${A('M115 84 V106')}${A('M605 84 V106')}${B(12, 110, 206, 60, gr, ['steps in where Node', 'd-small'], ['sends a request', 'd-small'])}${B(502, 110, 206, 60, gr, ['a service worker', 'd-small'], ['beside the page', 'd-small'])}${T(12, 200, 'Vitest, Jest', S)}${T(708, 200, 'local app, Storybook, tests in a browser', S + ' d-end')}`
      },
      {
        id: 'unknown', viewBox: '0 0 720 208', title: 'A request that nobody expected',
        desc: 'Three settings, measured with MSW 3.0.13. onUnhandledFrame error: the request fails, the test is red. Nothing: a warning in the output, and the request goes to the real server. The old name onUnhandledRequest error: the same as nothing.',
        caption: 'After the change from version 2 to 3, the old word **does nothing any more**, and in JavaScript nobody tells you.',
        svg: `${T(12, 20, 'server.listen(…)', S)}${T(410, 20, 'what happened', S)}${[['{ onUnhandledFrame: "error" }', 'the request fails, the test is red', ok], ['nothing', 'a warning, and the real server answered', ye], ['{ onUnhandledRequest: "error" }', 'the same: the real server answered', bad]].map(([c, t, f], i) => `${B(12, 32 + i * 50, 370, 38, f, [c, M])}${T(410, 56 + i * 50, t, 'd-small')}`).join('')}${T(12, 200, 'TypeScript marks the old name as an error. A file with .js stays silent.', 'd-dim')}`
      },
      {
        id: 'days', viewBox: '0 0 720 262', title: 'The good day, and six bad ones',
        desc: 'Rows: good day in handlers.js. Then overrides: conflict 409, too many 429, server error 500, a page of the proxy 502 with HTML, the line is dead with HttpResponse.error, it takes for ever with delay infinite. To the right what the page shows.',
        caption: 'Each bad day is one line in one test. On a real server, you would wait a long time for some of them.',
        svg: `${[['the good day', 'handlers.js', '"Booked: Mon 9:00 with Ruben."', ok], ['409', '{ status: 409 }', '"Somebody was quicker."', ye], ['429', '{ status: 429 }', '"Please wait a moment."', ye], ['502, with HTML', 'HttpResponse.html(…)', '"Please try again."', bad], ['the line is dead', 'HttpResponse.error()', '"could not be loaded"', bad], ['it never ends', 'await delay("infinite")', '"Loading lessons…"', gr]].map(([d, c, p, f], i) => `${T(12, 32 + i * 40, d, 'd-bold')}${B(160, 12 + i * 40, 230, 30, f, [c, M])}${A(`M394 ${27 + i * 40} H438`)}${T(446, 32 + i * 40, p, 'd-small')}`).join('')}${T(12, 256, 'All of them ran in lessons.test.jsx.', S)}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 154', title: 'Two tests, one after the other',
      desc: 'Seven frames. MSW starts with two answers. The first test adds an answer with 409 on top. The page asks for the lessons, then books and gets 409. After the test the list is reset. The second test books and gets 201. An unknown request makes the test red and does not reach the internet.',
      svg: `<g class="step-frame" data-caption="Step 1: before all tests, MSW steps in. It knows two answers, for a good day.">${fr('not there yet', no, '', null, [['GET lessons: 200', bl], ['POST booking: 201', bl]], false, 'Your code is not changed. It will call fetch as always.')}</g>
        <g class="step-frame" data-caption="Step 2: the first test is about a lesson that is already taken. It puts one more answer on top of the list.">${fr('not there yet', no, '', null, [['POST booking: 409', ye], ['GET lessons: 200', bl], ['POST booking: 201', bl]], false, 'server.use(…) adds. It takes nothing away.')}</g>
        <g class="step-frame" data-caption="Step 3: the page asks for the lessons. MSW reads its list from the top. The first answer that fits is used.">${fr('Loading lessons…', bl, 'GET', ['200', '-good'], [['POST booking: 409', ye], ['GET lessons: 200', ok], ['POST booking: 201', bl]], false, 'The page gets a real Response, with status, headers and body.')}</g>
        <g class="step-frame" data-caption="Step 4: the user books. Two answers fit, and the upper one wins.">${fr('Somebody was quicker.', ye, 'POST', ['409', '-bad'], [['POST booking: 409', ok], ['GET lessons: 200', bl], ['POST booking: 201', bl]], false, 'The page must read the status, build its own error and find the right sentence.')}</g>
        <g class="step-frame" data-caption="Step 5: after the test, resetHandlers takes away what the test had added.">${fr('taken away', no, '', null, [['GET lessons: 200', bl], ['POST booking: 201', bl]], false, 'Without this line, the next test would get the 409, too.')}</g>
        <g class="step-frame" data-caption="Step 6: the second test books on a good day. Nothing of the first test is left.">${fr('Booked: Mon 9:00', ok, 'POST', ['201', '-good'], [['GET lessons: 200', bl], ['POST booking: 201', ok]], false, 'So the order of the tests does not matter.')}</g>
        <g class="step-frame" data-caption="Step 7: somebody adds a request for the weather. There is no answer for it, so the request fails and the test is red.">${fr('error', bad, 'GET', ['stopped', '-bad'], [['GET lessons: 200', bl], ['POST booking: 201', bl], ['weather: nothing fits', bad]], false, 'It did not go to the internet. You decide: write an answer, or remove the request.')}</g>`
    }],
    bigPicture: [
      'A test should not depend on a real server. It would be slow, it would have today\'s data and not yours, and you could not ask it for an error. So something must be pretended. The only question is **where you cut**.',
      { figure: 'where' },
      'Many tests cut at `fetch`, because that is easy: `vi.stubGlobal("fetch", …)`. Everything to the right of the cut is gone. And with it goes the question whether your request was right at all. The function says yes to a wrong address, a missing method and a body that says `[object Object]`.',
      'We tried it. The same component was tested in both ways, and then we put five faults into its small file for requests. The replaced `fetch` noticed **none** of them. And when we changed to another library, which is no fault, it was red.',
      { figure: 'matrix' },
      'MSW cuts at the network. Your component, your store, your API client and `fetch` itself all really run. The guide about the testing strategy shows what such tests still cannot see. We come back to this in the last step.'
    ],
    stepsIntro: [
      'We use MSW 3, which came out in September 2026. Most examples on the web are for version 2. The most important differences stand in step three.'
    ],
    steps: [
      {
        title: 'describe the good day',
        body: [
          'A **handler** says: for this method and this address, give this answer. Write one file with the good day: some free lessons, a booking that works. In version 3, `http` and `HttpResponse` come from `msw/http`.',
          'Let the handler behave a little like the real server. It looks whether the week is there, whether the type is JSON, whether there is a name. If not, it says 404, 415 or 422. This is what found the five faults: a stand-in that does not say yes to everything.',
          'But stop there. If your handlers begin to calculate prices and to check rules, you are building a second backend, with faults of its own. Two or three `if` lines are enough. For data that must be remembered, such as "what I added is in the list afterwards", a small array is fine.'
        ]
      },
      {
        title: 'step in before all tests, tidy up after each',
        body: [
          { figure: 'two' },
          'In a file that all tests load, stand three lines. `beforeAll`: listen. `afterEach`: `resetHandlers()`. `afterAll`: close. The name `setupServer` is misleading: nothing listens on any port. MSW steps in at the point where Node sends requests. So it does not matter whether they come from `fetch`, from `axios` or from an old library with `XMLHttpRequest`.',
          'In the browser, a **service worker** does the same work. It is a small file beside your app that sees every request. With it, you can build a page before the server is ready, and show each state in a story book. Version 3 also has a plugin for Vite that places this file for you. It must never be in the live version, so load it only when `import.meta.env.DEV` is true.'
        ]
      },
      {
        title: 'let unknown requests fail, with the right word',
        body: [
          { figure: 'unknown' },
          'If a request has no handler, MSW prints a warning and lets it through, to the real internet. In a test, this is dangerous. A test could send a real mail, or be green only because your computer happens to reach the test server.',
          'So set it to `"error"`. And here is the trap of version 3. The option was called `onUnhandledRequest`, and is now called **`onUnhandledFrame`**, because it also covers WebSockets. If you update and leave the old word, there is no error. We tried it: the request went to the real server. TypeScript finds it, plain JavaScript does not.',
          'After the change to version 3, also look at these: it is only for ES modules and Node 22 or newer. GraphQL comes from `msw/graphql`. And `delay` now follows a fake clock, so if the clock stands still in your test, move it by hand.'
        ]
      },
      {
        title: 'make one bad day in one test',
        body: [
          { figure: 'days' },
          '`server.use(…)` puts a handler **on top** of the list. MSW reads from the top, and the first one that fits wins. So the test says only what is different today: "the booking answers 409".',
          'Do not forget the days that are not in the documentation of the API. A proxy that sends an HTML page with 502, in place of JSON: code that calls `res.json()` without looking throws a strange error there. A dead line: `HttpResponse.error()`. An answer that never comes: `await delay("infinite")`, which is also the easiest way to test a loading state.',
          'With `{ once: true }`, an answer counts only for the first request. So you can test the second try: the first booking gets 503, the next one works.'
        ]
      },
      {
        title: 'check what was sent, and do it at the border',
        body: [
          'Usually, the page tells you enough. If "Booked: Mon 9:00" appears, and the handler refuses wrong requests, then the request was right. Sometimes you want to be exact: the name must be sent, and nothing else about the learner.',
          'MSW has events for this. `server.events.on("request:start", …)` gives you each request. Collect address and body in a list, and compare the list at the end. It is better than an `expect` inside of a handler: an error thrown there does not stop the test but becomes a failed request, and you look in the wrong place.',
          'Check only what matters to the server. A test that compares every header is again a test from the inside.'
        ]
      },
      {
        title: 'keep tests apart, also side by side',
        body: [
          { stepper: 'life' },
          '`resetHandlers()` in `afterEach` is the line that is forgotten most often. Then a test is red only when it runs after another one, and this costs an afternoon.',
          'What else survives a test? The **store of data**. If TanStack Query keeps the lessons of the first test, the second one never asks the network, and your override has no effect. Make a new client for each test.',
          'Tests in different files run in different processes and do not see each other. Inside of one file, `test.concurrent` runs several at the same time, and then overrides mix. For this, MSW has `server.boundary(…)`: overrides made inside count only there. In our test, two pieces of work ran at the same moment, and each got its own answer.'
        ]
      },
      {
        title: 'remember that the pretended server can be wrong',
        body: [
          'The best practice ground does not know that the town has a new roundabout. If the real API renames `teacher` to `instructor`, your handler still says `teacher`, and all tests are green. This is called **drift**, and no setting of MSW can prevent it.',
          'Three things help, from cheap to thorough. **Types from the API**: if there is an OpenAPI file, let a tool make types from it, and use them for the answers in your handlers. Then the type check is red after an update. **A shared description**: check the example and the real answer against the same schema, in a contract test. And **a few journeys** against a real test server, once at night.',
          'There is a guide about contract tests in this track. Say this sentence in the interview without being asked. It shows that you know what your green tests mean, and what not.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When is something else better?' },
      { table: { title: 'Six cases', head: ['Case', 'Take', 'Why'], rows: [['a component that gets its data as a property', 'a plain value', 'there is no network'], ['a component or a page that loads', 'MSW', 'your code for requests is tested as well'], ['the API client itself, in detail', 'MSW, or a small real server', 'status, headers, stops, second tries'], ['a function that is only told "save this"', 'a mock function', 'the border is a function, not the network'], ['a WebSocket or a stream', 'MSW with `msw/ws` or `msw/sse`', 'the same idea, more work'], ['a journey in a real browser', 'a real test server, or the routes of Playwright', 'here, the whole chain is the point']] } },
      { callout: { kind: 'staff', paras: ['Never mock your own API client. It is the piece with the most mistakes, and a mock in its place means that no test ever runs it.'] } }
    ],
    staffIntro: 'A senior answer adds four things: a good library of data, handlers for work and shows, the update to version 3, and faults that you want to have.',
    staffPoints: [
      { title: 'Data that does not rot', body: [
        'After a year, there are 80 files with example answers, and nobody knows which test needs which field. Build small functions in their place: `lesson({ teacher: "Ilse" })` gives a full, valid lesson, and the test names only what it is about. The defaults stand in one place, typed by the API. If a field is added, you change one line. Do not copy real answers of the live system into the project. They hold names and addresses of people.'
      ] },
      { title: 'One list for tests, the local app and shows', body: [
        'The same handlers can feed Storybook and a show for customers. This is a big gain, and it has a price: soon somebody needs 200 lessons for a beautiful screen, and the tests become slow and hard to read. So keep the good day small, and give each use its own list on top. `?day=full` in the address of the local app can switch overrides on, so that a designer can look at each error without a developer.'
      ] },
      { title: 'The update from 2 to 3', body: [
        'Search for `onUnhandledRequest` first, because this one is silent. Then write **one test that must be red**: it asks for an address without a handler and expects an error. It guards the setting for ever, also at the next update. Then change the imports to `msw/http`. If you still build CommonJS for tests, or use Node 20, solve that first. Some users also report that preflight requests are now seen, so tests with a foreign API may get new messages about `OPTIONS`.'
      ] },
      { title: 'Faults on purpose', body: [
        'With handlers, you can make the network worse for the whole app: a delay between 200 and 2,000 milliseconds, and an error in one of twenty requests. Let the team work with this for an afternoon each month. The missing loading states, the buttons that can be pressed twice and the messages without help show themselves. Put a fixed start value into the random numbers, so that a fault can be repeated.'
      ] }
    ],
    walks: [
      { label: 'handlers.js: the good day', lang: 'js',
        code: `import { http, HttpResponse } from 'msw/http';

const table = { 7: [{ id: 'a1', time: 'Mon 9:00', teacher: 'Ruben' }, { id: 'a2', time: 'Tue 16:30', teacher: 'Ilse' }], 8: [] };

// The good day. Tests, the local app and the story book all start from here.
export const handlers = [
  http.get('*/api/lessons', ({ request }) => {
    const week = new URL(request.url).searchParams.get('week');
    return week in table ? HttpResponse.json(table[week]) : new HttpResponse(null, { status: 404 });
  }),
  http.post('*/api/lessons/:id/booking', async ({ params, request }) => {
    if (request.headers.get('content-type') !== 'application/json') return new HttpResponse(null, { status: 415 });
    const { name } = await request.json();
    if (!name) return HttpResponse.json({ field: 'name' }, { status: 422 });
    return HttpResponse.json({ lesson: params.id, name }, { status: 201 });
  }),
];`,
        notes: [
          'The star at the beginning fits any host. In Node, there is no page and so no host of its own.',
          'The three refusals, 404, 415 and 422, make the stand-in strict enough to notice a wrong request.'
        ] },
      { label: 'setup.js: three lines for all tests', lang: 'js',
        code: `import { afterAll, afterEach, beforeAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { handlers } from './handlers.js';

export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));   // in MSW 2 the name was onUnhandledRequest
afterEach(() => { cleanup(); server.resetHandlers(); });         // back to the good day
afterAll(() => server.close());`,
        notes: ['In a project, this file stands in `setupFiles` of Vitest, and then no test has to think of it.'] },
      { label: 'api.js: the code that is really tested', lang: 'js',
        code: `export class ApiError extends Error { constructor(status, data) { super(\`HTTP \${status}\`); this.status = status; this.data = data; } }

async function ask(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch('/api' + path, { method, signal, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  const type = res.headers.get('content-type') ?? '';
  const data = res.status === 204 ? null : type.includes('json') ? await res.json() : null;
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const loadLessons = (week, signal) => ask('/lessons?' + new URLSearchParams({ week }), { signal });
export const bookLesson = (id, name) => ask(\`/lessons/\${id}/booking\`, { method: 'POST', body: { name } });`,
        notes: ['It looks at the type before it reads JSON. So an HTML page with 502 becomes a clean `ApiError`, and not a strange error about the sign `<`.'] },
      { label: 'lessons.test.jsx: one good day and many bad ones', lang: 'jsx',
        code: `import '@testing-library/jest-dom/vitest';
import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { server } from './setup.js';
import { Lessons } from './Lessons.jsx';

const book = async () => userEvent.click(await screen.findByRole('button', { name: 'Book Mon 9:00' }));

test('books a lesson, and sends the right thing', async () => {
  const sent = [];
  server.events.on('request:start', async ({ request }) => { if (request.method === 'POST') sent.push([new URL(request.url).pathname, await request.clone().json()]); });
  render(<Lessons week="7" name="Mira" />);
  await book();
  expect(await screen.findByText('Booked: Mon 9:00 with Ruben.')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Book Mon 9:00' })).not.toBeInTheDocument();
  expect(sent).toEqual([['/api/lessons/a1/booking', { name: 'Mira' }]]);
  server.events.removeAllListeners();
});

test('a week without lessons', async () => {
  render(<Lessons week="8" name="Mira" />);
  expect(await screen.findByText('No free lessons in this week.')).toBeVisible();
});

test.each([[409, /quicker/], [429, /wait a moment/], [500, /try again/]])('the server says %i', async (status, text) => {
  server.use(http.post('*/api/lessons/:id/booking', () => HttpResponse.json({}, { status })));
  render(<Lessons week="7" name="Mira" />);
  await book();
  expect(await screen.findByText(text)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Book Mon 9:00' })).toBeEnabled();
});

test('a page of the proxy in place of JSON', async () => {
  server.use(http.post('*/api/lessons/:id/booking', () => HttpResponse.html('<h1>Bad gateway</h1>', { status: 502 })));
  render(<Lessons week="7" name="Mira" />);
  await book();
  expect(await screen.findByText(/try again/)).toBeVisible();
});

test('the line is dead', async () => {
  server.use(http.get('*/api/lessons', () => HttpResponse.error()));
  render(<Lessons week="7" name="Mira" />);
  expect(await screen.findByText('The lessons could not be loaded.')).toBeVisible();
});

test('while it loads', async () => {
  server.use(http.get('*/api/lessons', async () => { await delay('infinite'); }));
  render(<Lessons week="7" name="Mira" />);
  expect(screen.getByText('Loading lessons…')).toBeVisible();
});

test('quicker the second time', async () => {
  server.use(http.post('*/api/lessons/:id/booking', () => new HttpResponse(null, { status: 503 }), { once: true }));
  render(<Lessons week="7" name="Mira" />);
  await book(); expect(await screen.findByText(/try again/)).toBeVisible();
  await book(); expect(await screen.findByText(/^Booked/)).toBeVisible();
});`,
        notes: [
          'Each test names only what is different today.',
          '`request.clone()` is needed, because a body can be read only once, and the handler wants it as well.'
        ] },
      { label: 'replaced.test.jsx: for comparison', lang: 'jsx',
        code: `// The other way: fetch itself is replaced. For comparison.
import '@testing-library/jest-dom/vitest';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Lessons } from './Lessons.jsx';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const answer = (data, status = 200) => ({ ok: status < 400, status, headers: { get: () => 'application/json' }, json: async () => data });

test('books a lesson', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(answer([{ id: 'a1', time: 'Mon 9:00', teacher: 'Ruben' }])).mockResolvedValueOnce(answer({}, 201)));
  render(<Lessons week="7" name="Mira" />);
  await userEvent.click(await screen.findByRole('button', { name: 'Book Mon 9:00' }));
  expect(await screen.findByText('Booked: Mon 9:00 with Ruben.')).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(2);
});`,
        notes: ['Look at `answer(…)`: half of a `Response`, built by hand. It has to know how `api.js` works inside. This is why it was red when `axios` came.'] },
      { label: 'v3.test.js: what MSW 3 really does', lang: 'js',
        code: `// @vitest-environment node
import { expect, test, vi } from 'vitest';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { setupServer } from 'msw/node';
import { createServer } from 'node:http';
import nodeHttp from 'node:http';

const real = async work => { const s = createServer((q, r) => r.end('the real server')); await new Promise(r => s.listen(0, r)); try { return await work(\`http://localhost:\${s.address().port}/x\`); } finally { s.close(); } };
const ask = url => fetch(url).then(r => r.text(), e => 'error: ' + (e.cause?.message ?? e.message));

test.each([['the old name', { onUnhandledRequest: 'error' }], ['the new name', { onUnhandledFrame: 'error' }], ['nothing', undefined]])('unknown request with %s', async (name, options) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {}), err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const server = setupServer(); server.listen(options);
  const got = await real(ask); server.close();
  console.log('>>', name, '|', got.slice(0, 90).replace(/\\n/g, ' '), '| warnings:', warn.mock.calls.length);
  vi.restoreAllMocks();
});

test('it answers at the network, whoever asks', async () => {
  const server = setupServer(http.get('http://school.test/x', () => HttpResponse.text('from MSW'))); server.listen({ onUnhandledFrame: 'error' });
  const old = await new Promise(done => nodeHttp.request('http://school.test/x', res => { let t = ''; res.on('data', d => t += d).on('end', () => done(t)); }).on('error', e => done(e.message)).end());
  expect([await ask('http://school.test/x'), old]).toEqual(['from MSW', 'from MSW']);
  server.close();
});

test('delay and a clock that stands still', async () => {
  const server = setupServer(http.get('http://school.test/x', async () => { await delay(2000); return HttpResponse.text('late'); })); server.listen();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  let got = 'nothing'; const work = ask('http://school.test/x').then(t => { got = t; });
  await new Promise(r => setImmediate(r)); await vi.advanceTimersByTimeAsync(1999); console.log('>> after 1,999 ms:', got);
  await vi.advanceTimersByTimeAsync(1); await work; console.log('>> after 2,000 ms:', got);
  vi.useRealTimers(); server.close();
});

test('boundary: two tests at the same time do not disturb each other', async () => {
  const server = setupServer(http.get('http://school.test/x', () => HttpResponse.text('good'))); server.listen();
  const bad = server.boundary(async () => { server.use(http.get('http://school.test/x', () => HttpResponse.text('bad'))); await new Promise(r => setTimeout(r, 30)); return ask('http://school.test/x'); });
  const good = server.boundary(async () => { await new Promise(r => setTimeout(r, 20)); return ask('http://school.test/x'); });
  expect(await Promise.all([bad(), good()])).toEqual(['bad', 'good']);
  server.close();
});`,
        notes: [
          'It printed `the old name | the real server`, and for the new name an error of MSW.',
          'All files ran with MSW 3.0.13, axios 1.23.0, Vitest 5.1.2 and jsdom 31.3.0 on Node 24. The part for the browser, with the service worker and the plugin for Vite, was **not** tried here.'
        ] }
    ],
    demos: [
      {
        title: 'Which answer wins?',
        intro: 'You are the test. Put answers on top, send requests, and tidy up, or forget it.',
        markup: `<div class="demo-controls"><button type="button" class="mw-409">server.use: booking 409</button><button type="button" class="mw-once">server.use: booking 503, once</button><button type="button" class="mw-reset">resetHandlers()</button></div><div class="demo-controls"><button type="button" class="mw-get">GET lessons</button><button type="button" class="mw-post">POST booking</button><button type="button" class="mw-other">GET weather</button></div>
          <div class="demo-stage"><ol class="mw-list"></ol></div><p class="demo-readout mw-read" aria-live="polite"></p>`,
        css: '.mw-list{margin:0;padding-left:24px;display:grid;gap:6px}.mw-list li{border:1px solid #8791a7;border-radius:8px;padding:6px 11px}.mw-list li.mw-top{border-color:#facc15}.mw-list li.mw-hit{border-color:#4ade80;border-width:2px;font-weight:600}.mw-list li.mw-used{text-decoration:line-through}:root[data-theme="light"] .mw-list li.mw-top{border-color:#a16207}:root[data-theme="light"] .mw-list li.mw-hit{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), base = () => [{ is: 'GET lessons', say: '200', text: 'two free lessons' }, { is: 'POST booking', say: '201', text: 'booked' }];
          let list = base(), hit = null;
          function draw(text) { G.put($('.mw-list'), ...list.map(h => G.el('li', { class: [h.top && 'mw-top', h === hit && 'mw-hit', h.used && 'mw-used'].filter(Boolean).join(' ') }, h.is + ': ' + h.say + (h.once ? ', once' : '') + (h.top ? ' (from a test)' : '')))); G.put($('.mw-read'), text); }
          const use = h => { list.unshift({ ...h, top: true }); hit = null; draw('A new answer lies on top. It wins from now on.'); };
          function ask(what) {
            hit = list.find(h => h.is === what && !h.used) || null;
            if (!hit) { draw(what + ': no answer fits. The request fails, and the test is red.'); return; }
            const text = what + ' gets ' + hit.say + ', from ' + (hit.top ? 'the test.' : 'the good day.'); if (hit.once) hit.used = true; draw(text);
          }
          $('.mw-409').addEventListener('click', () => use({ is: 'POST booking', say: '409' })); $('.mw-once').addEventListener('click', () => use({ is: 'POST booking', say: '503', once: true }));
          $('.mw-reset').addEventListener('click', () => { list = base(); hit = null; draw('Only the good day is left.'); });
          $('.mw-get').addEventListener('click', () => ask('GET lessons')); $('.mw-post').addEventListener('click', () => ask('POST booking')); $('.mw-other').addEventListener('click', () => ask('GET weather')); draw('Two answers, for a good day.');
        },
        read: 'Try "once" and send the booking twice. Then leave a 409 on top and imagine that the next test begins.'
      },
      {
        title: 'What does your page do on this day?',
        intro: 'Choose what the server does. The left box is a careful page, the right one calls `res.json()` at once and looks only for "ok".',
        markup: `<div class="demo-controls"><label>The server says <select class="md-day"><option value="201">201, booked</option><option value="409">409, already taken</option><option value="502">502, with an HTML page</option><option value="204">204, without a body</option><option value="dead">nothing, the line is dead</option><option value="slow">nothing, for ever</option></select></label></div>
          <div class="demo-stage"><div class="md-two"><div class="md-box"><strong>looks before it reads</strong><p class="md-good"></p></div><div class="md-box"><strong>reads JSON at once</strong><p class="md-bad"></p></div></div></div><p class="demo-readout md-read" aria-live="polite"></p>`,
        css: '.md-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.md-box{border:1px solid #8791a7;border-radius:10px;padding:12px 14px}.md-box p{margin:8px 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const DAYS = {
            201: ['Booked: Mon 9:00 with Ruben.', 'Booked: Mon 9:00 with Ruben.', 'On a good day, both are the same. This is why the difference is not noticed.'],
            409: ['Somebody was quicker. Please choose another lesson.', 'Something went wrong.', 'The status is a message. Whoever does not read it can only say "wrong".'],
            502: ['That did not work. Please try again.', 'Unexpected token \'<\', "<h1>Bad ga"... is not valid JSON', 'A proxy speaks HTML. The right box shows its own insides to a learner.'],
            204: ['Booked.', 'Unexpected end of JSON input', '204 is a success without a body. The booking has worked, and the right box says the opposite.'],
            dead: ['The line is gone. Your choice is kept.', 'Failed to fetch', 'There is no status here. fetch rejects, and the text differs from browser to browser.'],
            slow: ['Still trying… After 10 seconds: That took too long.', 'Loading… (for ever)', 'Without a limit of its own, a page waits as long as the browser does.']
          };
          function draw() { const [a, b, t] = DAYS[$('.md-day').value]; G.put($('.md-good'), a); G.put($('.md-bad'), b); G.put($('.md-read'), t); }
          $('.md-day').addEventListener('change', draw); draw();
        },
        read: 'Each of these days is one line with MSW. If you have never seen your page on the day "502", write this test today.'
      }
    ],
    mistakes: [
      { wrong: '`vi.stubGlobal("fetch", …)` is enough.', right: 'It says yes to a wrong address and a missing method. Pretend at the network.' },
      { wrong: 'We mock our own API client.', right: 'Then no test ever runs it, and it is where most mistakes with requests are made.' },
      { wrong: '`resetHandlers` is missing.', right: 'The 409 of one test lands in the next one. Put the line into the shared setup.' },
      { wrong: 'After the update to MSW 3, `onUnhandledRequest` stayed.', right: 'It is ignored. The new name is `onUnhandledFrame`. Guard it with a test.' },
      { wrong: 'The `expect` stands inside of the handler.', right: 'An error there becomes a failed request. Collect what was sent, and compare it in the test.' },
      { wrong: 'The handlers contain all rules of the backend.', right: 'Then you have two backends. Two or three refusals are enough.' },
      { wrong: 'All tests with MSW are green, so the API fits.', right: 'They fit your example. Compare the example with the real API in a contract test.' }
    ],
    say: [
      'I pretend at the outermost edge, the network, and not `fetch` or my API client. So the address, the method, the body and the reading of errors are tested as well.',
      'With MSW there is one file of handlers for the good day. A test puts its own answer on top with `server.use`, and after each test the list is reset.',
      'Unknown requests are errors. In MSW 3 the option is called `onUnhandledFrame`, and the old name is ignored without a word.',
      'I test the bad days: 409, 429, HTML from a proxy, a dead line, no answer. And I know that my handlers can drift from the real API, so I add types from it, or a contract test.'
    ],
    follow: [
      ['How do you test that a request is stopped when the page is left?', 'The handler waits with `delay("infinite")`. The test takes the component away with `unmount()`. In the event `request:start` I keep the request, and then I check that `request.signal.aborted` becomes true. More important for the user is the second part: after the change to another week, the late answer of the first one must not appear. For this, the first answer gets a longer delay than the second.'],
      ['How do you deal with a sign-in?', 'In component tests, not at all: the handlers answer as for somebody who is signed in. One override says 401, and I check that the page leads to the sign-in and keeps the text that was typed. The renewal of a token is tested once, at the API client: the first request gets 401, the renewal works, the second one gets 200, and ten requests at the same time make one renewal.'],
      ['Playwright can answer requests as well, with `page.route`. Why MSW?', 'In a browser test, `page.route` is good and needs nothing in the app. MSW is worth it when the same answers are used in component tests, in the story book and in the local app. For journeys, I would rather use a real test server, with one or two routes that I bend: the payment service, for example.'],
      ['Our API speaks GraphQL. What changes?', 'All requests go to one address with POST, so a handler goes by the **name** of the operation: `graphql.query("Lessons", …)` from `msw/graphql`. A GraphQL server also says 200 when something is wrong and puts the errors into the body, sometimes beside half of the data. This is a day that needs a test of its own. For drift, GraphQL has an advantage: there is always a schema, and types can be made from it.'],
      ['The tests become slow, because the app tries three times after an error. What do you do?', 'I do not switch the tries off everywhere. There is one test for them, at the API client, with a fake clock. In all other tests, the shared setup gives the client a setting with no waiting between tries, or none at all. The setting is a normal option of the client and not a question whether we are in a test. Code that behaves differently because of a test is code that is not tested.']
    ],
    quiz: [
      ['The word `POST` is missing in a request. Does a test with a replaced `fetch` notice?', 'Not by itself. The function answers whatever it is asked. With MSW, no handler fits, and the test is red.'],
      ['What does `server.use` do to the other handlers?', 'Nothing. It puts a new one on top, and the first one that fits wins.'],
      ['Which line prevents that a 500 from one test appears in the next?', '`server.resetHandlers()` in `afterEach`.'],
      ['You updated to MSW 3, and `onUnhandledRequest: "error"` is still there. What happens to an unknown request?', 'It goes to the real server, with a warning. The option is now called `onUnhandledFrame`.'],
      ['How do you test the loading state?', 'With a handler that waits for ever: `await delay("infinite")`.'],
      ['Does `setupServer` open a port?', 'No. It steps in at the place where Node sends requests.'],
      ['The real API has renamed a field. Which of your MSW tests are red?', 'None. This needs types from the API, a contract test or a test against the real thing.']
    ],
    takeaways: [
      'Cut at the network, so that your own code really runs.',
      'One file for the good day, one line for each bad one.',
      'A stand-in must also be able to say no.',
      'Reset after each test, also the store of data.',
      'Unknown requests are errors: `onUnhandledFrame` in MSW 3.',
      'Test HTML from a proxy, a dead line and an endless wait.',
      'Check what was sent in the test, not in the handler.',
      'The stand-in can be wrong. Compare it with the real API.'
    ],
    related: ['rtl-jest-vitest-behaviour', 'frontend-testing-strategy', 'frontend-api-client', 'contract-tests-visual-regression', 'async-js'],
    staff: [
      'Write one test that must fail for an unknown request, and keep it.',
      'Make data with small functions, and never copy it from live.',
      'Give the local app a switch for each bad day.',
      'Work for one afternoon a month with a bad network.'
    ],
    sources: [
      ['MSW: Documentation', 'https://mswjs.io/docs'],
      ['MSW: Release 3.0.0', 'https://github.com/mswjs/msw/releases/tag/v3.0.0'],
      ['InfoQ: Mock Service Worker v3', 'https://infoq.com/news/2026/11/mock-service-worker-v3'],
      ['MSW: setupServer', 'https://mswjs.io/docs/api/setup-server'],
      ['MSW: Life-cycle events', 'https://mswjs.io/docs/api/life-cycle-events'],
      ['Kent C. Dodds: Stop mocking fetch', 'https://kentcdodds.com/blog/stop-mocking-fetch'],
      ['MDN: Service Worker API', 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API'],
      ['Playwright: Mock APIs', 'https://playwright.dev/docs/mock']
    ],
    portal: {
      good: [
        'Fake at the network, not `fetch` or your API client: a stubbed `fetch` stayed green for a wrong URL, missing method, missing content type and unencoded body, and red when axios replaced it. One handlers file for the good day, `server.use` for one bad day, `resetHandlers` in `afterEach`.',
        'MSW 3 (Sep 2026): imports from `msw/http`, ESM only, Node 22+, and `onUnhandledRequest` became `onUnhandledFrame`; the old name is silently ignored and requests reach the real network. Handlers can drift from the real API: add generated types or a contract test.'
      ],
      code: { lang: 'js', tags: ['testing', 'msw'], src: "import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';\nimport { http, HttpResponse } from 'msw/http';                 // MSW 3\nimport { delay } from 'msw/utils/delay';\nimport { setupServer } from 'msw/node';\n\nconst server = setupServer(                                    // the good day\n  http.get('*/api/lessons', () => HttpResponse.json([{ id: 'a1', time: 'Mon 9:00' }])),\n  http.post('*/api/lessons/:id/booking', async ({ request }) => {\n    if (request.headers.get('content-type') !== 'application/json') return new HttpResponse(null, { status: 415 });\n    return HttpResponse.json(await request.json(), { status: 201 });\n  }),\n);\nbeforeAll(() => server.listen({ onUnhandledFrame: 'error' }));   // was onUnhandledRequest in MSW 2\nafterEach(() => server.resetHandlers());\nafterAll(() => server.close());\n\ntest('one bad day', async () => {\n  server.use(http.get('*/api/lessons', () => HttpResponse.html('<h1>Bad gateway</h1>', { status: 502 })));\n  expect((await fetch('http://localhost/api/lessons')).status).toBe(502);\n});\n// more bad days: HttpResponse.error(), await delay('infinite'), { once: true } as the third argument\ntest('unknown requests fail', () => expect(fetch('http://localhost/other')).rejects.toThrow());" }
    }
  });
})();
