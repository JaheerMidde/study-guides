(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('playwright-network-mocking', {
    schema: 3,
    id: 'playwright-network-mocking',
    track: 'js',
    order: 31,
    level: 'Hard',
    title: 'Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits',
    concepts: ['testing', 'playwright', 'network', 'async'],
    verified: '2026-12-29',
    goal: 'After this guide you can replace the answers of a server in browser tests, without the replacement being skipped and without tests that fail by chance.',
    ask: ['Shall the test check the **page**, or also the real server?', 'Does the page have a service worker?', 'Which answers are difficult to get: errors, slow ones, empty ones?', 'Are there other replacements already, for example in a fixture?'],
    plain: 'You want to test what the page shows when the server answers with an error. The real server does not do this on command. So the test itself must answer in its place. How does this work, and why does it sometimes not work although the code looks right?',
    start: {
      know: 'You have seen a test, and you know that a page asks a server with `fetch`.',
      need: 'Playwright controls a real browser. It can put itself **between** the page and the network, like someone at the door who answers certain questions himself.'
    },
    words: [
      ['Playwright', 'Controls a real browser from a test.'], ['Mock', 'A replacement for the real answer.'], ['Route', 'A rule: requests to this address go to me.'], ['Handler', 'The function that decides about the request.'], ['fulfill', 'Answer it yourself.'], ['fallback', 'Pass it on to the next rule.'], ['Browser context', 'A fresh browser window for one test.'], ['Service worker', 'A script of the page that can answer requests itself.'], ['HAR file', 'A recording of real answers.'], ['Race', 'The result depends on who is quicker.'],
      ['WebSocket mock', 'Your test plays the server at the other end of a lasting connection.'],
      ['Storage state', 'A file with the cookies and the local storage of a signed-in user.']
    ],
    big: [
      { figure: 'door' },
      { ordered: ['Answer a request yourself.', 'If there are several rules: who is asked?', 'Write addresses correctly.', 'Notice forgotten requests.', 'Get the service worker out of the way.', 'Wait without a race.'] }
    ],
    lesson: [
      {
        title: 'Answer yourself',
        body: [
          { word: ['Playwright', 'A test opens a page, clicks, and checks what is visible. Just as a person would do it, only quicker.'] },
          { word: ['Route', 'With `page.route(address, handler)` you say: "If the page asks this address, come to me first."'] },
          { word: ['Mock', 'And then you give the answer that you need:'] },
          { lines: { title: 'orders.spec.js', lang: 'js', rows: [
            ["test('shows a message on an error', async ({ page }) => {", '`page` is one tab of the browser. Playwright opens a new one for each test.'],
            ["  await page.route('**/api/orders', route =>", '**Before** opening the page.'],
            ["    route.fulfill({ status: 503, json: { error: 'busy' } }));", 'Your own answer. The server is never asked.'],
            ["  await page.goto('/orders');", 'Only now open the page. From here on requests can come.'],
            ["  await expect(page.getByRole('alert')).toHaveText('Please try again later.');", 'What does the visitor see?'],
            ['});', 'The end of the test. The tab is closed, and all rules of this page are gone.']
          ] } },
          { word: ['fulfill', 'With this you decide about status, content and headers. So errors, empty lists or very long names are easy to produce.'] },
          { think: { q: 'Why must `route` stand before `goto`?', a: 'The page asks immediately while loading. A rule that is set up only afterwards comes too late for this request.' } }
        ]
      },
      {
        title: 'Which place should you catch it at?',
        body: [
          'You now know three places where a test can put pretended answers. In the interview you should be able to say when which one is right:',
          { table: { title: 'Three places', head: ['Place', 'Tool', 'What still runs for real?', 'Good for'], rows: [
            ['your own function', '`vi.fn()`', 'nothing of the network', 'a pure calculation that gets data'],
            ['under `fetch` in Node', 'MSW', 'your whole data code', 'component tests, thousands of them'],
            ['at the door of a real browser', '`page.route`', '**everything**: browser, layout, service worker, cookies', 'the few important journeys']
          ] } },
          'And the fourth possibility is: do not pretend at all. At least one journey per important part should go to a real test server. Otherwise nobody notices when both sides no longer fit together.',
          'How many of which? A usual picture for a shop: 300 component tests with MSW, 30 browser tests with pretended answers, 5 with the real server. The five are slow and sometimes red. But they are the only ones that prove that it fits together.',
          { think: { q: 'A colleague wants to write all browser tests against the real server, "because it is more honest". What do you answer?', a: 'Errors such as 503 or an empty list can hardly be made there on purpose, and the data of the tests disturb each other. So a few real ones, and the rest with fixed answers.' } }
        ]
      },
      {
        title: 'Several rules',
        body: [
          { word: ['Browser context', 'Each test receives a fresh context: no cookies, no store. You can put rules on it (`context.route`), they apply to all pages in it. Or only on one page (`page.route`).'] },
          'If several rules fit the same address, this order holds: **first those of the page, then those of the context. In both, the newest first.**',
          { word: ['Handler', 'The function in the rule has four possibilities:'] },
          { table: { title: 'What a handler can do', head: ['Call', 'Effect'], rows: [
            ['`route.fulfill()`', 'answer itself'],
            ['`route.abort()`', 'pretend the network is gone'],
            ['`route.fallback()`', 'ask the **next rule**'],
            ['`route.continue()`', 'to the **real network**, at once']
          ] } },
          { word: ['fallback', 'The last two are often confused. `continue` skips all other rules.'] },
          { play: { id: 'stack', title: 'Try it: who is asked?', js: "// a small model of the rules in Playwright\nconst pageRoutes = [], contextRoutes = [];\nfunction ask(method) {\n  const rules = [...pageRoutes.toReversed(), ...contextRoutes.toReversed()];\n  for (const rule of rules) {\n    const answer = rule(method);\n    if (answer !== 'fallback') return answer;\n  }\n  return 'REAL NETWORK';\n}\n\ncontextRoutes.push(() => 'shared: three orders');\npageRoutes.push(method => method === 'POST' ? 'page: error 503' : 'fallback');\n\nconsole.log('GET :', ask('GET'));\nconsole.log('POST:', ask('POST'));\n\npageRoutes.push(method => method === 'GET' ? 'REAL NETWORK (continue)' : 'fallback');\nconsole.log('GET :', ask('GET'));", task: 'The last line is the typical mistake. What should the third rule return instead?' } },
          { think: { q: 'Why is "the newest first" practical?', a: 'The usual answers are set up once for all tests. A single test adds its exception later, and it wins without the others having to be changed.' } }
        ]
      },
      {
        title: 'The address must fit completely',
        body: [
          'The pattern is compared with the **whole** address, including everything after the question mark. This surprises many people:',
          { lines: { title: 'Does it fit https://example.com/api/orders?day=1 ?', lang: 'text', rows: [
            ["'**/api/orders'", 'No. The question mark and the rest are missing.'],
            ["'**/api/orders?*'", 'Yes. But no longer without a question mark.'],
            ["'**/api/orders**'", 'Yes, both. Also `/api/orders/17`.'],
            ['/\\/api\\/orders(\\?|$)/', 'Yes, both, and not `/17`. A regular expression is the most exact.']
          ] } },
          { demo: 0 },
          { think: { q: 'Your rule does not fit. What do you notice of it?', a: 'At first nothing. The request simply goes to the real server. The test may even be green, until this server is down. This is what the next step prevents.' } }
        ]
      },
      {
        title: 'GraphQL: one address for everything',
        body: [
          'With a normal API, each thing has its own address: `/api/orders`, `/api/user`. With **GraphQL** there is only one, mostly `/graphql`. The page sends the question in the content of the request. So the address no longer tells you which request it is.',
          'You have to look inside. A GraphQL request is JSON with three fields: `operationName` (the name of the question), `query` (the question itself) and `variables` (the values for it).',
          { lines: { title: 'Decide by the name of the question', lang: 'js', rows: [
            ["await page.route('**/graphql', async route => {", 'One rule for all questions.'],
            ['  const { operationName, variables } = route.request().postDataJSON();', '`postDataJSON` reads the content of the request as an object.'],
            ["  if (operationName !== 'GetOrder') return route.fallback();", 'Not my question: ask the next rule.'],
            ["  await route.fulfill({ json: { data: { order: { id: variables.id, total: 90 } } } });", 'The answer lies in the field `data`, in the shape that the question asked for.'],
            ['});', 'The end.']
          ] } },
          '**A trap with errors.** GraphQL mostly answers with status **200**, even if something went wrong. The error is in the content: `{ "errors": [{ "message": "Not found" }] }`. If you mock a 500, you test the wrong case.',
          'So test both: the 200 with `errors` inside, and a broken connection. The page has to notice both, and `response.ok` only helps with the second.',
          { think: { q: 'Some clients send several questions in one request, as an array. What happens to the rule above?', a: '`postDataJSON()` returns an array then, and `operationName` is `undefined`. So the rule never fits. Switch this bundling off in tests, or go through the array.' } }
        ]
      },
      {
        title: 'Notice forgotten requests',
        body: [
          'Put one rule at the very bottom that catches everything nobody has answered. It is registered **first** and is therefore asked last:',
          { lines: { title: 'fixtures.js', lang: 'js', rows: [
            ['import { test as base, expect } from \'@playwright/test\';', 'We import `test` under the name `base`, because we are going to export a `test` of our own.'],
            ['export const test = base.extend({', '`extend` makes a new `test` with changed equipment. Such a piece of equipment is called a fixture.'],
            ['  context: async ({ context }, use) => {', 'We change `context`, the browser window of the test. `use` hands it to the test.'],
            ['    const forgotten = [];', 'Here we collect requests without a mock.'],
            ['    await context.route(\'**/api/**\', route => {', 'A net under everything. Routes that a test registers later come first, so only the forgotten ones land here.'],
            ['      forgotten.push(route.request().method() + \' \' + route.request().url());', 'Note the method and the address, for example `GET /api/cart`.'],
            ['      return route.fulfill({ status: 501, json: { error: \'no mock\' } });', 'Answer at once with 501 ("not implemented"). So the request never reaches a real server.'],
            ['    });', ''],
            ['    await use(context);', 'Here the test itself runs. The code below runs after it.'],
            ['    expect(forgotten, \'requests without a mock\').toEqual([]);', 'The list must be empty. Otherwise the test fails and shows what was forgotten.'],
            ['  },', ''],
            ['});', '']
          ] } },
          'Now a test fails with a clear message if the page asks for something you have not thought of. And it never touches a real server by accident.',
          { think: { q: 'Why 501 and not simply `abort()`?', a: 'The page receives an answer at once and goes on. And in the recording it is easy to see: 501 is not used by our server.' } }
        ]
      },
      {
        title: 'The service worker in between',
        body: [
          { word: ['Service worker', 'Some pages install a script that answers requests from a store, also without a network. It sits **in front of** your rules. If it answers, your handler is never asked.'] },
          'So the mock "does nothing", and only on the second visit, because the worker is active only then. In tests with replaced answers one switches it off:',
          { code: { label: 'playwright.config.js', lang: 'js', src: "export default {\n  use: { serviceWorkers: 'block' },\n};" } },
          { word: ['HAR file', 'One more way: record real answers once and play them back later: `context.routeFromHAR(\'orders.har\')`. Practical for pages with very many requests.'] },
          'But it compares method, address and content **exactly**. Another order of the parameters, and nothing fits any more. And look before you save it: recordings often contain tokens.',
          { think: { q: 'If the worker is always switched off, who tests it?', a: 'A few tests of its own in which it is on, without replaced answers.' } }
        ]
      },
      {
        title: 'WebSockets have a rule of their own',
        body: [
          'A chat or a list of live prices does not use `fetch`. It opens a **WebSocket**: a connection that stays open, through which both sides send messages whenever they like. `page.route` does not see these messages.',
          { word: ['WebSocket mock', 'With `page.routeWebSocket(address, handler)` your test takes the place of the server. It gets each message of the page and can send its own.'] },
          { lines: { title: 'A price that changes', lang: 'js', rows: [
            ['let server;', 'We want to send something later, so we remember the connection.'],
            ["await page.routeWebSocket('wss://example.com/prices', ws => {", 'Before opening the page, as with `route`.'],
            ['  server = ws;', 'The end of the connection that belongs to us.'],
            ["  ws.onMessage(text => {", 'The page has sent something.'],
            ["    if (text === 'subscribe') ws.send(JSON.stringify({ price: 90 }));", 'Answer like the real server.'],
            ['  });', 'The end of the listener.'],
            ['});', 'The end of the rule.'],
            ["await page.goto('/prices');", 'Now the page connects.'],
            ["await expect(page.getByTestId('price')).toHaveText('90');", 'The first price is there.'],
            ['server.send(JSON.stringify({ price: 95 }));', 'The test decides **when** the next message comes. No waiting for a real market.'],
            ["await expect(page.getByTestId('price')).toHaveText('95');", 'Does the page follow?']
          ] } },
          'By default nothing reaches the real server. If you want to pass messages on and change only some, call `ws.connectToServer()` in the handler. It gives you the connection to the real one.',
          'The most valuable test is the ugly one: call `server.close()` and look whether the page says "connection lost" and connects again.',
          { think: { q: 'Why is this better than a real test server that sends prices?', a: 'You know exactly what comes and when. So you can check "after 95 the page shows 95", and also things that hardly ever happen, such as two messages in a wrong order.' } }
        ]
      },
      {
        title: 'Sign in once, not in every test',
        body: [
          'Almost all tests need a signed-in user. If each test fills in the sign-in form, this costs a few seconds every time. With 200 tests, that is many minutes for something that you check only once.',
          { word: ['Storage state', 'A sign-in is in the end only a cookie or an entry in the store of the browser. Playwright can write both into a file and start each new context with it.'] },
          { code: { label: 'auth.setup.js', lang: 'js', src: "import { test as setup, expect } from '@playwright/test';\n\nsetup('sign in', async ({ page }) => {\n  await page.goto('/login');\n  await page.getByLabel('Email').fill('asha@example.com');\n  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD);\n  await page.getByRole('button', { name: 'Sign in' }).click();\n  await expect(page.getByText('Hello Asha')).toBeVisible();   // really signed in?\n  await page.context().storageState({ path: 'playwright/.auth/asha.json' });\n});", notes: ['**`setup`** is an ordinary test that runs before all the others.', '**The check before saving** matters. Without it you may save the state before the cookie has arrived.', '**`storageState`** writes cookies and local storage into the file.'] } },
          { lines: { title: 'playwright.config.js', lang: 'js', rows: [
            ['projects: [', 'A project is a group of tests with settings of its own.'],
            ['  { name: \'setup\', testMatch: /.*\\.setup\\.js/ },', 'The first group only signs in. It consists of all files that end in `.setup.js`.'],
            ['  {', ''],
            ['    name: \'chromium\',', 'The second group contains the real tests.'],
            ['    use: { storageState: \'playwright/.auth/asha.json\' },', 'They start with the stored cookies of Asha. So they are signed in from the beginning.'],
            ['    dependencies: [\'setup\'],', 'Run the group `setup` first, and these tests only if it was successful.'],
            ['  },', ''],
            [']', '']
          ] } },
          { table: { title: 'Three rules for this file', head: ['Rule', 'Why'], rows: [['Into `.gitignore`', 'It contains a valid sign-in. Anyone who has it **is** this user.'], ['One user per worker, if tests change data', 'Otherwise they disturb each other on the server'], ['Make it new in each run', 'Sign-ins expire. An old file makes all tests red at once.']] } },
          'For the tests of the sign-in itself, switch it off: `test.use({ storageState: { cookies: [], origins: [] } })`.',
          { think: { q: 'The app keeps its token in `sessionStorage`. The saved file does not help. Why?', a: '`storageState` holds cookies and local storage, but not `sessionStorage`. You would have to save this part yourself and put it back with `addInitScript`.' } }
        ]
      },
      {
        title: 'Wait without a race',
        body: [
          { word: ['Race', 'You click and then want to wait for the answer. But perhaps it was already there before you began to wait. Then you wait forever:'] },
          { stepper: 'race' },
          'Therefore: **first** begin to wait, **then** click, then fetch the result:',
          { lines: { title: 'The right order', lang: 'js', rows: [
            ["const answer = page.waitForResponse('**/api/orders');", 'No `await`! Only begin to listen.'],
            ["await page.getByRole('button', { name: 'Buy' }).click();", 'Now press. The waiting has already begun, so the answer cannot be missed.'],
            ['expect((await answer).status()).toBe(201);', 'Now wait for it.']
          ] } },
          'But ask yourself whether you need this at all. Mostly it is better to wait for what the **visitor** sees: `await expect(page.getByText(\'Thank you\')).toBeVisible()`. This looks again and again until it is true.',
          { demo: 1 },
          { think: { q: 'All tests with replaced answers are green. Can you release?', a: 'They prove that the page handles **your** answers correctly. Whether the real server answers like this, only a few tests against a real one can say.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Change a real answer', body: [
        '`const answer = await route.fetch()` fetches the real one, and with `route.fulfill({ response: answer, json: changed })` you pass it on slightly changed. Good if only one field is to be different.'
      ] },
      { title: 'Slow answers', body: [
        'To test a loading display, let the handler wait for a promise that the test itself ends. A fixed pause of two seconds only makes the test slow.'
      ] },
      { title: 'Mock and server drift apart', body: [
        'The server changes a field, and your replacement does not know it. Types that are made from the description of the server (OpenAPI) reveal this when translating.'
      ] },
      { title: 'Requests of the server', body: [
        'With Next.js the server also asks for data. Playwright does not see these requests, because they do not go through the browser. There you need a small replacement server.'
      ] }
    ],
    walk: [
      'A complete test: buying fails the first time and works the second time.',
      { code: { label: 'buy.spec.js', lang: 'js', src: "import { test } from './fixtures.js';\nimport { expect } from '@playwright/test';\n\ntest('buying works after a second try', async ({ page }) => {\n  let attempts = 0;\n\n  await page.route('**/api/orders', async route => {\n    if (route.request().method() !== 'POST') return route.fallback();\n    attempts++;\n    if (attempts === 1) return route.fulfill({ status: 503, json: { error: 'busy' } });\n    return route.fulfill({ status: 201, json: { id: 17 } });\n  });\n\n  await page.goto('/cart');\n  const buy = page.getByRole('button', { name: 'Buy' });\n\n  await buy.click();\n  await expect(page.getByRole('alert')).toHaveText('Please try again.');\n\n  await buy.click();\n  await expect(page.getByRole('status')).toHaveText('Order 17 received');\n  expect(attempts).toBe(2);\n});" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ["!== 'POST'", 'The same address may also be read. We do not want to touch that.'],
        ['route.fallback()', 'To the next rule, for example the shared list. Not `continue`.'],
        ['attempts', 'So the rule can answer differently the second time.'],
        ['toHaveText(…)', 'Waits by itself until the text is there.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Setting up `route` after `goto`.', right: 'Before it.' },
      { wrong: '`continue()` when you mean "someone else shall answer".', right: '`fallback()`' },
      { wrong: 'Forgetting the part after the question mark.', right: '`?*` or a regular expression.' },
      { wrong: 'Leaving the service worker switched on.', right: '`serviceWorkers: \'block\'`' },
      { wrong: 'Click, then `await page.waitForResponse(…)`.', right: 'Begin to listen before the click.' },
      { wrong: 'Answering a GraphQL error with status 500 only.', right: 'Also test status 200 with a field `errors`. This is the usual case.' },
      { wrong: 'Putting the saved sign-in file into Git.', right: 'It is a valid key. It belongs in `.gitignore`.' }
    ],
    say: [
      'Playwright puts itself between page and network. With `route` I set up a rule, and the handler answers, breaks off, or passes on.',
      'Rules of the page come before those of the context, the newest first. `fallback` asks the next rule, `continue` goes straight to the real network. Confusing the two is the classic mistake.',
      'At the bottom I put a rule that reports everything I have forgotten, and I switch off the service worker.',
      'I begin to wait before the click, or better: I wait for what the visitor sees.'
    ],
    follow: [
      ['How do you test a loading display?', 'The handler waits for a promise that my test ends. First I check that the display is there, then I end it, then that it is gone.'],
      ['Why not test everything against the real server?', 'It is slow, its data change, and I cannot order errors from it. A few such tests for the most important ways are enough.'],
      ['Would you use MSW?', 'It is good if the same replacements are also needed in unit tests and while developing. In pure Playwright tests the built-in rules are simpler.'],
      ['Where do you keep the usual answers?', 'In a fixture on the context, with small functions like `anOrder({ price: 0 })`, so that each test names only what matters to it.'],
      ['How do you mock GraphQL when everything goes to one address?', 'I read the content of the request with `postDataJSON()` and decide by `operationName`. Everything I do not know continues with `fallback()`.'],
      ['How do you test a live display with WebSockets?', 'With `page.routeWebSocket`. My test plays the server, sends messages when I want, and also closes the connection once.'],
      ['How do you avoid signing in for each test?', 'One setup test signs in and saves the `storageState`. The other tests start with this file. Only the sign-in tests start empty.'],
      ['MSW or `page.route`?', 'MSW for component tests without a browser. `page.route` for journeys in a real browser. And a few tests with the real server, because the others cannot notice that both sides have drifted apart.']
    ],
    quiz: [
      ['Which rule is asked first?', 'The newest of the page, then those of the context.'],
      ['`fallback` or `continue`: which one asks the next rule?', '`fallback`.'],
      ['Does `**/api/orders` fit `/api/orders?day=1`?', 'No.'],
      ['Why can a mock do nothing?', 'A service worker answers first, or the address does not fit.'],
      ['When do you begin with `waitForResponse`?', 'Before the click.'],
      ['What do mocked tests not prove?', 'That the real server answers like this.'],
      ['Does `page.route` see the messages of a WebSocket?', 'No. For this there is `page.routeWebSocket`.'],
      ['By what do you distinguish two GraphQL requests?', 'By `operationName` in the content, because the address is the same.'],
      ['What is in the file of `storageState`?', 'Cookies and local storage of the signed-in user.'],
      ['Which tests prove that page and server fit together?', 'Only those that talk to a real server, or contract tests. Pretended answers never do.']
    ],
    takeaways: [
      'Set up the rule before opening the page.',
      'Newest first, page before context.',
      'fallback, not continue.',
      'Report forgotten requests.',
      'Listen first, then click.',
      'GraphQL: look into the content. WebSocket: `routeWebSocket`.',
      'Sign in once, save the state, and keep the file out of Git.'
    ],
    figures: [
      {
        id: 'door', viewBox: '0 0 360 190', title: 'Who may answer?',
        desc: 'Page asks. First service worker, then page rules, then context rules, then real network.',
        caption: 'From left to right. The first one that answers ends the way.',
        svg: `${B(4, 20, 76, 52, 'f-green', 'page')}${A('M80 46 H96')}${B(100, 20, 112, 52, 'f-red d-dash', 'worker', 'block it')}${A('M212 46 H228')}${B(232, 20, 124, 52, 'f-blue', 'page rules', 'newest first')}${A('M294 72 V112')}${B(222, 116, 134, 52, 'f-blue', 'context rules', 'newest first')}${A('M222 142 H206')}${B(100, 116, 102, 52, 'f-grey', 'network', 'real server')}`
      }
    ],
    steppers: [
      {
        id: 'race', viewBox: '0 0 360 150', title: 'Click, then wait: too late',
        desc: 'Wrong: click at 1, answer at 2, wait begins at 3. Right: wait at 1, click at 2, answer at 3.',
        svg: frames([[0, 'Wrong: you click, and the answer comes at once, because it is replaced.'], [1, 'Only now do you begin to wait. The answer has already passed. The test hangs.'], [2, 'Right: first begin to listen, then click. Now the answer cannot be missed.']].map(([n, t]) => { const S = n < 2 ? ['click', 'answer', 'wait'] : ['wait', 'click', 'answer']; return [t, `${L('M16 110 H344')}${S.slice(0, n === 0 ? 2 : 3).map((s, i) => B(16 + i * 116, 40, 100, 46, s === 'wait' ? (n === 2 ? 'f-green' : 'f-red') : s === 'answer' ? 'f-yellow' : 'f-blue', s) + L(`M${66 + i * 116} 86 V110`)).join('')}${T(180, 134, 'time', 'd-dim d-small d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'Does the pattern fit?',
        intro: 'Choose a pattern and an address.',
        markup: `<div class="demo-controls"><label>Pattern <select class="pf-p"><option value="0">**/api/orders</option><option value="1">**/api/orders?*</option><option value="2">**/api/orders**</option></select></label><label>Address <select class="pf-a"><option value="0">/api/orders</option><option value="1" selected>/api/orders?day=1</option><option value="2">/api/orders/17</option></select></label></div><div class="demo-stage"><b class="pf-o"></b></div><p class="demo-readout pf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const F = [[1, 0, 0], [0, 1, 0], [1, 1, 1]];
          function draw() { const p = +$('.pf-p').value, a = +$('.pf-a').value, ok = F[p][a]; G.put($('.pf-o'), ok ? 'fits: your answer' : 'does not fit: real network'); G.put($('.pf-r'), ok ? (p === 2 && a === 2 ? 'Perhaps more than you wanted: a single order now receives the list.' : 'The handler is asked.') : a === 1 ? 'The part after the question mark belongs to the address.' : p === 1 ? 'This pattern demands a question mark.' : 'After orders something else follows.'); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'None of the three patterns is right for all cases. For exactness take a regular expression or a function.'
      },
      {
        title: 'Which call ends the way?',
        intro: 'A page rule receives a GET request. Below it there is a shared rule with three orders.',
        markup: `<div class="demo-controls"><button type="button" data-a="0">fulfill()</button><button type="button" data-a="1">fallback()</button><button type="button" data-a="2">continue()</button><button type="button" data-a="3">abort()</button><button type="button" data-a="4">nothing at all</button></div><div class="demo-stage"><b class="wc-o">Choose a call.</b></div><p class="demo-readout wc-r" aria-live="polite">What does the page receive?</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['your answer', 'The way ends here.'], ['three orders', 'The next rule is asked, and it answers.'], ['whatever the real server says', 'All other rules are skipped.'], ['a network error', 'As if the cable had been pulled out.'], ['nothing', 'The request hangs, and the test runs into its time limit.']];
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [o, r] = R[b.dataset.a]; G.put($('.wc-o'), o); G.put($('.wc-r'), r); });
        },
        read: 'Every handler must end with exactly one of these calls.'
      }
    ],
    prereqs: [['testing-basics', 'what a test, a mock and a check are'], ['predict-event-loop-output', 'why something can happen before you listen'], ['vitest-async-mocking', 'replacing things without a browser']],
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
      ['Playwright source: page.ts and network.ts in the client', 'https://github.com/microsoft/playwright/tree/v1.66.1/packages/playwright-core/src/client'],
      ['Playwright: Authentication', 'https://playwright.dev/docs/auth'],
      ['Playwright: WebSocketRoute', 'https://playwright.dev/docs/api/class-websocketroute']
    ],
    portal: {
      good: ['Page routes before context routes, newest first. `fallback()` asks the next rule, `continue()` goes straight to the network. A catch-all registered first (501 plus a list) reveals forgotten mocks.', 'A glob must match the whole URL with its query. Block service workers in mocked tests, HAR replay compares exactly, and `waitForResponse` begins before the click. Better wait for what the visitor sees.'],
      code: { lang: 'js', tags: ['testing', 'playwright', 'network', 'async'], src: "await page.route('**/api/orders', route => {\n  if (route.request().method() !== 'POST') return route.fallback();   // next rule, not the network\n  return route.fulfill({ status: 503, json: { error: 'busy' } });\n});\nawait page.goto('/cart');                                             // after route()\nconst answered = page.waitForResponse('**/api/orders');               // listen first\nawait page.getByRole('button', { name: 'Buy' }).click();\nexpect((await answered).status()).toBe(503);\nawait expect(page.getByRole('alert')).toHaveText('Please try again.');" }
    }
  });
})();
