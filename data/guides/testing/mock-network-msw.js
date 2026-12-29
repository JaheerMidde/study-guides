(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-network-msw', {
    schema: 3,
    id: 'mock-network-msw',
    track: 'testing',
    order: 4,
    level: 'Medium',
    title: 'Mock the network with MSW instead of mocking fetch',
    concepts: ['testing', 'api', 'http', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can test components that load data, without a real server and without replacing your own code.',
    ask: ['What is wrong with replacing **`fetch`** by a mock function?', 'How does **MSW** work in tests, and how in the browser?', 'How do you test a **500** in one test, without disturbing the others?', 'What happens to a request for which **nobody** has prepared an answer?'],
    plain: 'Your component loads products from a server. In a test there is no server, and it should not matter whether the internet works. Where do the products come from then?',
    start: {
      know: 'You know simple component tests with React Testing Library, and `fetch`.',
      need: 'Something must pretend to be the server. The question is **where** you step in: at your own function, at `fetch`, or at the network. The further out, the more of your real code is tested.'
    },
    words: [
      ['Mock', 'A stand-in for something real.'], ['MSW', 'Mock Service Worker: a library that answers requests in the place of the server.'], ['Handler', 'A rule: "for this address, give this answer".'], ['setupServer', 'Switches MSW on in tests.'], ['HttpResponse', 'With it you build the answer.'], ['Override', 'An answer that only counts in one test.'], ['Unhandled request', 'A request for which there is no handler.'], ['Drift', 'The pretended server and the real one become different over time.'],
      ['passthrough', 'Lets the request go on to the real server.'],
      ['bypass', 'Marks an own request so that MSW does not catch it.']
    ],
    big: [
      { figure: 'where' },
      'In between there is a lot of your own code: the address, the method, the headers, reading the answer, handling errors. With MSW **all of it** really runs.'
    ],
    lesson: [
      {
        title: 'Why not replace fetch?',
        body: [
          { word: ['Mock', 'The obvious way is to replace `fetch` by a function that always gives the same answer. Look what this test does not notice:'] },
          { play: { id: 'stub', title: 'Try it: a mock that always says yes', js: "// code with three mistakes\nasync function saveProduct(product, fetch) {\n  const response = await fetch('/api/prodcts', { body: product });   // address wrong, no POST, no JSON\n  return response.ok;\n}\n\nconst alwaysYes = async () => ({ ok: true });\n\n// a stand-in that looks at the request, as a server does\nconst strict = async (url, { method = 'GET', body } = {}) => {\n  if (url !== '/api/products') return { ok: false, status: 404 };\n  if (method !== 'POST') return { ok: false, status: 405 };\n  if (typeof body !== 'string') return { ok: false, status: 400 };\n  return { ok: true, status: 201 };\n};\n\nasync function main() {\n  console.log('replaced fetch:', await saveProduct({ name: 'Pen' }, alwaysYes));\n  console.log('like a server: ', await saveProduct({ name: 'Pen' }, strict));\n}\nmain();", task: 'Correct the three mistakes in `saveProduct`, until the second line also says `true`.' } },
          'The first test is green, but the program would never work. And if you later use `axios` instead of `fetch`, the test is red although everything is right.',
          { think: { q: 'And if you replace your own function `getProducts` instead?', a: 'Then `getProducts` is never tested at all. And there are most of the mistakes.' } }
        ]
      },
      {
        title: 'Describe the good day',
        body: [
          { word: ['MSW', 'It catches requests at the edge of your program and answers them.'] },
          { word: ['Handler', 'One rule per address. All of them together describe a server on which everything works:'] },
          { word: ['HttpResponse', '`HttpResponse.json(data)` builds an answer with JSON and the right header.'] },
          { lines: { title: 'handlers.js', lang: 'js', rows: [
            ['import { http, HttpResponse } from \'msw/http\';', '`http` describes requests, and `HttpResponse` builds answers.'],
            ['export const handlers = [', 'The list of all pretended answers.'],
            ['  http.get(\'*/api/products\', () =>', 'For a `GET` request to this address …'],
            ['    HttpResponse.json([{ id: 1, name: \'Pen\' }, { id: 2, name: \'Bag\' }])),', '… answer with two products.'],
            ['  http.post(\'*/api/products\', async ({ request }) => {', 'For a `POST` request to it …'],
            ['    const product = await request.json();', '… read what was sent.'],
            ['    return HttpResponse.json({ id: 3, ...product }, { status: 201 });', 'Give it back with an id and status 201 ("created"), as the real server does.'],
            ['  }),', ''],
            ['];', '']
          ] } },
          'The `*` in front means: on any host. The handler can look at everything: `request`, the parts of the address (`params`), cookies.',
          { think: { q: 'Should the handlers contain all rules of the real server?', a: 'No, otherwise you build it a second time. Simple, realistic answers are enough.' } }
        ]
      },
      {
        title: 'Switch it on',
        body: [
          { word: ['setupServer', 'Despite the name no server is started. MSW listens inside the test program.'] },
          { code: { label: 'setup.js', lang: 'js', src: "import { afterAll, afterEach, beforeAll } from 'vitest';\nimport { setupServer } from 'msw/node';\nimport { handlers } from './handlers.js';\n\nexport const server = setupServer(...handlers);\n\nbeforeAll(() => server.listen({ onUnhandledFrame: 'error' }));   // before all tests\nafterEach(() => server.resetHandlers());                          // after each test\nafterAll(() => server.close());                                   // at the very end" } },
          { word: ['Unhandled request', 'What if a component asks for something you have not thought of? With `\'error\'` the test says so immediately. Otherwise the request would go to the real network.'] },
          'In MSW 2 this setting was called `onUnhandledRequest`. In version 3 the old name is **ignored without a message**. Watch out for this when updating.',
          { think: { q: 'Why is a request to the real network bad in a test?', a: 'The test then depends on the internet and on foreign data. And it could change something real.' } }
        ]
      },
      {
        title: 'The test itself',
        body: [
          'In the test there is nothing about the network any more. The component loads, as always:',
          { code: { label: 'in the test', lang: 'jsx', src: "test('shows the products', async () => {\n  render(<Products />);\n  expect(await screen.findByText('Pen')).toBeVisible();\n  expect(screen.getByText('Bag')).toBeVisible();\n});" } },
          { stepper: 'way' },
          { demo: 0 },
          { think: { q: 'Why `findByText` and not `getByText`?', a: 'The answer comes a moment later, as in reality. `findBy` waits for it.' } }
        ]
      },
      {
        title: 'One bad day',
        body: [
          { word: ['Override', 'The errors are the interesting part. With `server.use` you put another answer **on top**, for this one test:'] },
          { code: { label: 'in the test', lang: 'jsx', src: "test('shows a message when loading fails', async () => {\n  server.use(http.get('*/api/products', () => new HttpResponse(null, { status: 500 })));\n  render(<Products />);\n  expect(await screen.findByRole('alert')).toHaveTextContent('did not work');\n});" } },
          { play: { id: 'override', title: 'Try it: on top, and reset', js: "// how it works inside, in small\nfunction createServer(good) {\n  let handlers = [...good];\n  return {\n    use(...extra) { handlers = [...extra, ...handlers]; },     // in front\n    resetHandlers() { handlers = [...good]; },\n    answer(path) { return handlers.find(h => h.path === path)?.status ?? 'ERROR: no handler'; },\n  };\n}\n\nconst server = createServer([{ path: '/products', status: 200 }]);\nconsole.log('normal:       ', server.answer('/products'));\n\nserver.use({ path: '/products', status: 500 });\nconsole.log('in this test: ', server.answer('/products'));\n\nserver.resetHandlers();\nconsole.log('next test:    ', server.answer('/products'));\nconsole.log('forgotten:    ', server.answer('/orders'));", task: 'What does the next test see if you forget `resetHandlers()`?' } },
          { table: { title: 'Which bad days?', head: ['Case', 'Handler'], rows: [['server error', '`new HttpResponse(null, { status: 500 })`'], ['no network', '`HttpResponse.error()`'], ['empty list', '`HttpResponse.json([])`'], ['very slow', '`await delay(\'infinite\')`']] } },
          { think: { q: 'How do you test the text "Loading…"?', a: 'With an answer that never comes: `delay(\'infinite\')`. Then you can look calmly.' } }
        ]
      },
      {
        title: 'Check what was sent',
        body: [
          'Sometimes you want to know whether the right thing was sent. Collect it in the handler, and compare **in the test**:',
          { lines: { title: 'in the test', lang: 'jsx', rows: [
            ['test(\'sends the name\', async () => {', 'This test checks the request and the page.'],
            ['  let sent;', 'Room for what the page sends.'],
            ['  server.use(http.post(\'*/api/products\', async ({ request }) => {', 'For this test only, replace the answer for `POST`.'],
            ['    sent = await request.json();', 'Remember what arrived.'],
            ['    return HttpResponse.json({ id: 9, ...sent }, { status: 201 });', 'Answer as usual.'],
            ['  }));', ''],
            ['  render(<Products />);', 'Show the component.'],
            ['  await userEvent.type(await screen.findByLabelText(\'New product\'), \'Book\');', 'Type a name. `findBy…` waits until the field exists.'],
            ['  await userEvent.click(screen.getByRole(\'button\', { name: \'Add\' }));', 'Click on the button.'],
            ['  expect(await screen.findByText(\'Book\')).toBeVisible();', 'The new product must appear on the page.'],
            ['  expect(sent).toEqual({ name: \'Book\' });', 'Now compare what was sent. This is safe here, because the request has been answered.'],
            ['});', '']
          ] } },
          'Never put an `expect` inside the handler. An error there becomes a failed request, and the test shows a misleading message.',
          { word: ['Drift', 'And one thing MSW cannot do: know whether the real server still answers like this. For that there are contract tests, or types generated from the description of the API.'] },
          { demo: 1 },
          { think: { q: 'Which check is more important: what was sent, or what is visible?', a: 'What is visible. What was sent is worth it where a mistake would not be seen, for example a wrong amount.' } }
        ]
      },
      {
        title: 'Let some requests through',
        body: [
          'Not every request should be answered by you. Pictures, or a server that is already finished, may be real. And sometimes you want the **real** answer, but with one changed field. For this there are two tools that are often confused:',
          { table: { title: 'Two ways past MSW', head: ['', '`passthrough()`', '`bypass()`'], rows: [
            ['question', '"Let **this** request go on"', '"I want to ask the real server **myself**"'],
            ['where?', 'returned by a handler', 'around an own `fetch` in a handler'],
            ['the answer', 'goes directly to the app', 'you hold it in your hands and can change it']
          ] } },
          { word: ['passthrough', 'The handler answers nothing itself. The request goes to the real server as if MSW were not there.'] },
          { word: ['bypass', 'A normal `fetch` in a handler would be caught by MSW again, and the handler would call itself for ever. `bypass` puts a mark on the request, so that it goes straight through.'] },
          { lines: { title: 'both', lang: 'js', rows: [
            ["import { http, HttpResponse } from 'msw/http';", "Version 3. In version 2 everything came from `'msw'`."],
            ["import { passthrough } from 'msw/utils/passthrough';", 'The helpers have their own places.'],
            ["import { bypass } from 'msw/utils/bypass';", 'The second one.'],
            ["http.get('*/images/*', () => passthrough()),", 'Real pictures.'],
            ["http.get('*/api/user', async ({ request }) => {", 'The real user, but …'],
            ['  const answer = await fetch(bypass(request));', '… first ask the real server. Without `bypass` this would be an endless loop.'],
            ['  const user = await answer.json();', 'Its real answer.'],
            ["  return HttpResponse.json({ ...user, plan: 'pro' });", 'Change one field, and give it to the app.'],
            ['}),', 'So you see how the page looks for a paying customer.']
          ] } },
          'In **automatic tests** avoid both. A real server makes them slow, and they fail when it has a bad day. They are useful in the browser while developing: half of the server is ready, the other half is pretended.',
          { play: { id: 'chain', title: 'Try it: who answers?', task: 'Which entry must you remove so that `/api/new` also goes to the real server?', js: "const handlers = [\n  { fits: url => url.startsWith('/images/'), answer: () => 'passthrough' },\n  { fits: url => url === '/api/new', answer: () => 'pretended: { ready: false }' },\n];\nfunction ask(url) {\n  const hit = handlers.find(h => h.fits(url));\n  if (!hit) return 'nobody responsible -> warning or error (unhandled request)';\n  const result = hit.answer();\n  return result === 'passthrough' ? 'goes to the real server, on purpose' : result;\n}\nfor (const url of ['/images/pen.webp', '/api/new', '/api/forgotten']) console.log(url.padEnd(17), ask(url));" } },
          'Note the difference between the first and the third line. Both would end at the real server. But the first one is **intended** and written down, and the third one was forgotten.',
          { think: { q: 'Why not simply leave out the handler for the pictures?', a: 'Then each picture is an unhandled request, and with the strict setting the test fails. `passthrough` says: I know about it.' } }
        ]
      },
      {
        title: 'Chats and live prices: WebSocket',
        body: [
          'A chat does not ask. It keeps a line open, and messages come at any time. MSW can pretend this as well, with the namespace `ws`:',
          { lines: { title: 'a pretended chat server', lang: 'js', rows: [
            ["import { ws } from 'msw/ws';", 'For WebSockets.'],
            ["const chat = ws.link('wss://example.com/chat');", 'Which address?'],
            ['const handlers = [', 'They stand together with the others.'],
            ["  chat.addEventListener('connection', ({ client }) => {", 'Someone connects. `client` is the page.'],
            ["    client.send(JSON.stringify({ text: 'Hello!' }));", 'A message to the page, as if it came from the server.'],
            ["    client.addEventListener('message', event => {", 'The page has sent something.'],
            ['      const { text } = JSON.parse(event.data);', 'Read it.'],
            ['      chat.broadcast(JSON.stringify({ text }));', 'To **all** connected pages, like a real chat.'],
            ['    });', 'The end.'],
            ['  }),', 'The end.'],
            ['];', 'The end.']
          ] } },
          "In the test you check what is visible, as always: `expect(await screen.findByText('Hello!')).toBeVisible()`.",
          'The most important case is again the bad one. `client.close()` ends the connection. Does the page show "Connection lost"? Does it try again, with longer and longer pauses? Hardly anybody tests this, and in real life it happens every day in every lift.',
          { table: { title: 'Which cases for a live connection?', head: ['Case', 'How to pretend it'], rows: [
            ['a message comes', '`client.send(…)`'],
            ['the page sends something', 'listen to `message`, and compare'],
            ['the connection breaks', '`client.close()`'],
            ['messages arrive in the wrong order', 'send number 3 before number 2'],
            ['nobody answers', 'connect, and send nothing']
          ] } },
          { think: { q: 'Your page uses a library that opens the WebSocket. Must you replace this library?', a: "No. MSW takes the place of the browser's `WebSocket`. So the library really runs, exactly as with `fetch`." } }
        ]
      }
    ],
    deeper: [
      { title: 'In the browser', body: [
        'With `setupWorker` the same handlers also work in the real browser, through a service worker. So you can build a page before the server exists.'
      ] },
      { title: 'Repeating in tests', body: [
        'If your app repeats failed requests three times with pauses, the tests become slow. Set the number of attempts to 0 in tests, and test repeating itself separately.'
      ] },
      { title: 'Late answers', body: [
        'With `delay(200)` in one answer and `delay(20)` in the next, you can test whether an old answer overwrites a new one.'
      ] },
      { title: 'Other places', body: [
        'The same handlers can be used for tests, for Storybook, and for a demonstration without a server. One description, three uses.'
      ] }
    ],
    walk: [
      'The component that is tested, with loading, error and adding:',
      { code: { label: 'Products.jsx', lang: 'jsx', src: "import { useEffect, useState } from 'react';\n\nasync function api(path, options) {\n  const response = await fetch('http://localhost' + path, options);\n  if (!response.ok) throw new Error('status ' + response.status);\n  return response.json();\n}\n\nexport function Products() {\n  const [products, setProducts] = useState(null);\n  const [failed, setFailed] = useState(false);\n  const [name, setName] = useState('');\n\n  useEffect(() => {\n    api('/api/products').then(setProducts, () => setFailed(true));\n  }, []);\n\n  async function add(event) {\n    event.preventDefault();\n    try {\n      const created = await api('/api/products', {\n        method: 'POST',\n        headers: { 'content-type': 'application/json' },\n        body: JSON.stringify({ name }),\n      });\n      setProducts(list => [...list, created]);\n      setName('');\n    } catch { setFailed(true); }\n  }\n\n  if (failed) return <p role=\"alert\">That did not work</p>;\n  if (!products) return <p role=\"status\">Loading…</p>;\n  return (\n    <>\n      <ul>{products.map(p => <li key={p.id}>{p.name}</li>)}</ul>\n      <form onSubmit={add}>\n        <label>New product <input value={name} onChange={e => setName(e.target.value)} /></label>\n        <button>Add</button>\n      </form>\n    </>\n  );\n}" } },
      'And all tests in one file. `./setup.js` is the file from step 3:',
      { code: { label: 'Products.test.jsx', lang: 'jsx', src: "import '@testing-library/jest-dom/vitest';\nimport { afterEach, expect, test } from 'vitest';\nimport { cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { http, HttpResponse } from 'msw/http';\nimport { server } from './setup.js';\nimport { Products } from './Products.jsx';\n\nafterEach(cleanup);\n\ntest('shows the products', async () => {\n  render(<Products />);\n  expect(screen.getByRole('status')).toHaveTextContent('Loading');\n  expect(await screen.findByText('Pen')).toBeVisible();\n});\n\ntest('shows a message when loading fails', async () => {\n  server.use(http.get('*/api/products', () => new HttpResponse(null, { status: 500 })));\n  render(<Products />);\n  expect(await screen.findByRole('alert')).toHaveTextContent('did not work');\n});\n\ntest('adds a product', async () => {\n  let sent;\n  server.use(http.post('*/api/products', async ({ request }) => {\n    sent = await request.json();\n    return HttpResponse.json({ id: 9, ...sent }, { status: 201 });\n  }));\n  render(<Products />);\n  await userEvent.type(await screen.findByLabelText('New product'), 'Book');\n  await userEvent.click(screen.getByRole('button', { name: 'Add' }));\n  expect(await screen.findByText('Book')).toBeVisible();\n  expect(sent).toEqual({ name: 'Book' });\n});" } },
      'You can replace `fetch` by a library or rebuild the component. These tests stay the same, because they only know the page and the network.'
    ],
    mistakes: [
      { wrong: 'Replacing `fetch` by a function that always says yes.', right: 'It does not notice a wrong address or method. Step in at the network.' },
      { wrong: 'Replacing your own API client.', right: 'Then no test ever runs it.' },
      { wrong: 'Forgetting `resetHandlers()`.', right: 'The error of one test lands in the next one.' },
      { wrong: '`expect` inside the handler.', right: 'Collect what was sent, and check in the test.' },
      { wrong: 'All tests with MSW are green, so the API fits.', right: 'They fit your examples. Check these against the real API.' },
      { wrong: 'A plain `fetch` to the same address inside of a handler.', right: 'MSW catches it again, and it never ends. Write `fetch(bypass(request))`.' }
    ],
    say: [
      'I step in at the outermost edge, the network, not at fetch or my own client. So address, method, headers and handling errors are tested as well.',
      'With MSW there is one file of handlers for the good day. A test puts its own answer on top with server.use, and after each test everything is reset.',
      'Requests without a handler are errors. I test the bad days in particular: 500, no network, empty, slow. And I know that mocks can drift from the real API, so there is also a contract test.'
    ],
    follow: [
      ['Playwright can also answer requests. Why MSW?', 'In browser tests Playwright alone is enough. MSW is worth it if component tests, Storybook and local development should use the same answers.'],
      ['How do you deal with a login in the tests?', 'A handler for `/api/me` returns a person. In a test for "not logged in" it returns 401.'],
      ['And with GraphQL?', 'All requests go to one address there. So the handler goes by the name of the operation: `graphql.query(\'Products\', …)`.'],
      ['Tests influence each other although you reset. Why?', 'Perhaps through a cache, for example that of TanStack Query. Create a new one for each test.'],
      ['What is the difference between `passthrough` and `bypass`?', '`passthrough` is returned by a handler: the caught request goes on to the server. `bypass` is for a request of my own inside of a handler, whose answer I want to change.'],
      ['How do you test a chat?', 'With `ws.link` from MSW. I send messages, look at what is visible, and above all I close the connection.']
    ],
    quiz: [
      ['Where does MSW step in?', 'At the network.'],
      ['What is a handler?', 'A rule: which answer for which address.'],
      ['How do you change an answer for one test?', '`server.use(…)`'],
      ['What belongs in `afterEach`?', '`server.resetHandlers()`'],
      ['How do you pretend that there is no network?', '`HttpResponse.error()`'],
      ['What does MSW not notice?', 'That the real API has changed.'],
      ['Do you want real servers in automatic tests?', 'No. `passthrough` is for developing in the browser. Tests must run without a network.']
    ],
    takeaways: [
      'Step in as far out as possible.',
      'One file for the good day.',
      'Bad days with `server.use`.',
      'Reset after each test.',
      'Compare the examples with the real API.'
    ],
    figures: [
      {
        id: 'where', viewBox: '0 0 360 190', title: 'Where do you step in?',
        desc: 'Component, own API client, fetch, network, server in a row. MSW steps in at the network, so component, client and fetch really run.',
        caption: 'Everything to the left of MSW is your real code.',
        svg: `${B(4, 60, 94, 48, 'f-green', 'Component')}${A('M98 84 H114')}${B(116, 60, 62, 48, 'f-green', 'Client')}${A('M178 84 H194')}${B(196, 60, 56, 48, 'f-green', 'fetch')}${A('M252 84 H270')}${B(272, 60, 82, 48, 'f-yellow', 'MSW')}${T(128, 140, 'your real code runs', 'd-text d-mid')}${T(313, 140, 'instead of', 'd-dim d-small d-mid')}${T(313, 156, 'the server', 'd-dim d-small d-mid')}${L('M8 122 H248')}`
      }
    ],
    steppers: [
      {
        id: 'way', viewBox: '0 0 360 150', title: 'The way of a request in a test',
        desc: 'The component is shown and asks. MSW looks for a handler and finds it. The answer returns, the component shows the products.',
        svg: frames([['Loading…', 'f-yellow', 'handlers', 'f-grey', 1, 'render shows the component. It asks for /api/products.'], ['Loading…', 'f-grey', 'handler found', 'f-yellow', 0, 'MSW catches the request and looks for a matching handler.'], ['Pen, Bag', 'f-green', '200 + JSON', 'f-green', 2, 'The answer comes back. findByText sees "Pen", and the test goes on.']].map(([p, pc, h, hc, k, t]) => [t, `${B(16, 36, 130, 64, pc, 'Component', p)}${B(214, 36, 130, 64, hc, 'MSW', h)}${k === 1 ? A('M146 60 H210') : k === 2 ? A('M214 76 H150') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which stand-in notices the mistake?',
        intro: 'Put a mistake into the code. Which test becomes red?',
        markup: `<div class="demo-controls"><label>Mistake <select class="wn-m"><option value="0">none</option><option value="1">wrong address</option><option value="2">GET instead of POST</option><option value="3">fetch replaced by axios (works)</option></select></label></div><div class="demo-stage"><ul class="wn-u"></ul></div><p class="demo-readout wn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['ggg', 'Everything is right, everything is green.'], ['ggr', 'Only MSW has no handler for this address and says so.'], ['ggr', 'MSW knows a handler for POST, not one for GET at this place.'], ['grg', 'The program works, but the replaced fetch is never called. A red test for nothing.']];
          function draw() { const [b, r] = D[+$('.wn-m').value]; $('.wn-u').replaceChildren(...['own client replaced', 'fetch replaced', 'MSW'].map((n, i) => { const e = document.createElement('li'); e.textContent = n + ': ' + (b[i] === 'g' ? 'green' : 'red'); return e; })); G.put($('.wn-r'), r); }
          $('.wn-m').addEventListener('change', draw); draw();
        },
        read: 'A good test is red with a real mistake, and green after tidying up.'
      },
      {
        title: 'Good day, bad day',
        intro: 'Choose what the handler answers, and see what the component shows.',
        markup: `<div class="demo-controls"><label>Handler <select class="gb-h"><option value="a">two products</option><option value="b">empty list</option><option value="c">status 500</option><option value="d">no network</option><option value="e">never answers</option></select></label></div><div class="demo-stage"><b class="gb-o"></b></div><p class="demo-readout gb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = { a: ['Pen, Bag', "findByText('Pen')"], b: ['(nothing)', 'An empty list needs its own text, for example "No products yet". Did you think of it?'], c: ['That did not work', "findByRole('alert')"], d: ['That did not work', "findByRole('alert')"], e: ['Loading…', "getByRole('status')"] };
          function draw() { const [o, r] = D[$('.gb-h').value]; G.put($('.gb-o'), o); G.put($('.gb-r'), r); }
          $('.gb-h').addEventListener('change', draw); draw();
        },
        read: 'Five answers, five tests. The empty list is forgotten the most often.'
      }
    ],
    prereqs: [['rtl-jest-vitest-behaviour', 'how such a test finds things and waits'], ['frontend-api-client', 'the code whose edge we look at here'], ['async-js', 'what happens when an answer comes later']],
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
      ['Playwright: Mock APIs', 'https://playwright.dev/docs/mock'],
      ['MSW Docs: passthrough', 'https://mswjs.io/docs/api/passthrough'],
      ['MSW Docs: ws', 'https://mswjs.io/docs/api/ws']
    ],
    portal: {
      good: ['Pretend at the network, not at `fetch` or your own client: a replaced `fetch` stays green with a wrong address or method, and red after changing to axios. One handlers file for the good day, `server.use` for one bad day, `resetHandlers` in `afterEach`.', 'MSW 3: imports from `msw/http`, and `onUnhandledRequest` became `onUnhandledFrame`; the old name is ignored without a message. Handlers can drift from the real API: generated types or a contract test.'],
      code: { lang: 'js', tags: ['testing', 'msw'], src: "import { afterAll, afterEach, beforeAll } from 'vitest';\nimport { http, HttpResponse } from 'msw/http';                 // MSW 3\nimport { setupServer } from 'msw/node';\n\nconst server = setupServer(                                    // the good day\n  http.get('*/api/products', () => HttpResponse.json([{ id: 1, name: 'Pen' }])),\n  http.post('*/api/products', async ({ request }) =>\n    HttpResponse.json({ id: 3, ...(await request.json()) }, { status: 201 })),\n);\nbeforeAll(() => server.listen({ onUnhandledFrame: 'error' }));   // was onUnhandledRequest in MSW 2\nafterEach(() => server.resetHandlers());\nafterAll(() => server.close());\n\n// in one test, one bad day:\nserver.use(http.get('*/api/products', () => new HttpResponse(null, { status: 500 })));" }
    }
  });
})();
