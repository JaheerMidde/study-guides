(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('zustand-cross-user-ssr-leak', {
    schema: 3,
    id: 'zustand-cross-user-ssr-leak',
    track: 'react',
    order: 30,
    level: 'Hard',
    title: 'A Zustand store showed one customer another customer\'s cart',
    concepts: ['react', 'zustand', 'nextjs', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why a variable at the top of a file mixes up users on the server, and build one store per request instead.',
    ask: ['Is it still happening **right now**? Then stop it first.', 'Is the page rendered on the server, for example with Next.js?', 'Is there a CDN in front that keeps pages?', 'Which data were visible to strangers?'],
    plain: 'Asha opens the shop and sees a cart with things she never chose. They belong to Ravi. On your own computer everything is always right. How can the data of one person get into the page of another?',
    start: {
      know: 'You know a store such as Zustand, and that Next.js draws pages on the server first.',
      need: 'In the browser each visitor has a computer of their own. On the server **all visitors share one program**. A variable at the top of a file exists only once there, for everybody.'
    },
    words: [
      ['SSR', 'The server draws the page and sends finished HTML.'], ['Process', 'A running program on the server. It answers many people.'], ['Request', 'One visitor asks for one page.'], ['Module scope', 'Everything at the top of a file, outside functions.'], ['Singleton', 'Exists exactly once.'], ['Factory', 'A function that makes a new one each time.'], ['Provider', 'Hands something down to all components below it.'], ['Hydration', 'React takes over the finished HTML in the browser.'], ['Personal data', 'Everything that belongs to one person.'],
      ['AsyncLocalStorage', 'A store of Node.js with a separate value for each request.']
    ],
    big: [
      { figure: 'shared' },
      { ordered: ['First stop it, then understand it.', 'What lives how long?', 'Find the line.', 'Why the obvious repair does not help.', 'One store per request.', 'Related mistakes, and a test with two people.'] }
    ],
    lesson: [
      {
        title: 'First stop it',
        body: [
          { word: ['Personal data', 'If someone sees the cart, address or name of another person, this is not an ordinary bug but a data protection case. So the order is another one than usual:'] },
          { ordered: ['Go back to the last version without the mistake.', 'Empty the caches (CDN), otherwise the wrong pages go on being delivered.', 'Keep the logs. They are needed to find out who was affected.', 'Inform the people responsible for data protection. There are legal deadlines.'] },
          'Only then look for the reason.',
          { think: { q: 'Why is it important to say this in the interview before the technical part?', a: 'It shows that you have responsibility for people in view and not only for code. Every further minute someone else could see untrusted data.' } }
        ]
      },
      {
        title: 'What lives how long?',
        body: [
          { word: ['SSR', 'The server runs your components to make HTML out of them. Client components too! `"use client"` means "**also** in the browser", not "only".'] },
          { word: ['Process', 'The server program starts once and then runs for days. It answers thousands of visitors.'] },
          { word: ['Request', 'One question from one visitor. Everything that belongs to it should disappear afterwards.'] },
          { word: ['Module scope', 'A file is run **once per process**. What is at the top of it remains, for all requests:'] },
          { play: { id: 'process', title: 'Try it: two visitors, one variable', js: "// top of the file: exists once in the whole process\nlet cart = null;\n\nfunction renderPage(visitor) {\n  cart ??= { items: visitor.items };          // \"make it, if there is none yet\"\n  return '<h1>' + visitor.name + '</h1> ' + cart.items.join(', ');\n}\n\nconsole.log(renderPage({ name: 'Ravi', items: ['Pen', 'Bag'] }));\nconsole.log(renderPage({ name: 'Asha', items: ['Book'] }));", task: 'Move `let cart` into the function. What does Asha see then?' } },
          { word: ['Singleton', 'In the browser such a single variable is fine: there is only one visitor. On the server it is the mistake.'] },
          { think: { q: 'Why did nobody notice it while developing?', a: 'There you were the only visitor. The cart in the variable was always your own.' } }
        ]
      },
      {
        title: 'Find the line',
        body: [
          'Search for everything at the top of a file that **also** receives data of a visitor:',
          { lines: { title: 'store.js', lang: 'js', rows: [
            ["'use client';", 'Does not protect. Runs on the server as well.'],
            ['let store;', 'One for everybody.'],
            ['export function getStore(items) {', 'Called while drawing, with the cart of the visitor.'],
            ['  store ??= create(() => ({ items }));', 'The first visitor decides for all the others.'],
            ['  return store;', ''],
            ['}', 'The end.']
          ] } },
          { stepper: 'two' },
          'It is insidious that it does not always happen: only if the process has already served someone. After each start of the server the first visitor sees the right cart.',
          { demo: 0 },
          { think: { q: 'A usual `export const useCart = create(() => ({ items: [] }))` is at the top as well. Is this also dangerous?', a: 'Only if someone writes visitor data into it on the server, for example with `useCart.setState({ items })` while drawing. As long as it stays empty there, all receive the same empty cart.' } }
        ]
      },
      {
        title: 'Why the obvious repair does not help',
        body: [
          'The first idea: "Then I empty the store when leaving, in a `useEffect`."',
          { ordered: ['Effects **never** run on the server. So nothing is emptied there.', 'And even if: two requests run **at the same time**. While Asha\'s page is waiting for data, Ravi\'s request overwrites the variable.'] },
          { play: { id: 'same', title: 'Try it: at the same time', js: "let current = null;\nconst pause = ms => new Promise(done => setTimeout(done, ms));\n\nasync function page(name, ms) {\n  current = name;                    // set …\n  await pause(ms);                   // … wait for the database …\n  const html = 'Cart of ' + current; // … read\n  current = null;                    // and even tidy up\n  return name + ' sees: ' + html;\n}\n\nasync function main() {\n  console.log(await page('Asha', 20));\n  console.log(await Promise.all([page('Asha', 50), page('Ravi', 10)]));\n}\nmain();", task: 'One after the other it works. Explain why Asha sees "null" in the second line.' } },
          { think: { q: 'So what is the only reliable solution?', a: 'No shared variable at all. Everything that belongs to a visitor must come into being during their request and end with it.' } }
        ]
      },
      {
        title: 'One store per request',
        body: [
          { word: ['Factory', 'Instead of **a** store, export a function that makes a new one:'] },
          { word: ['Provider', 'A component makes it once and hands it down. On the server a new provider is drawn for each request, so there is a new store each time:'] },
          { lines: { title: 'cart-store.jsx', lang: 'jsx', rows: [
            ['\'use client\';', 'The provider needs a state, so it is client code.'],
            ['import { createContext, use, useState } from \'react\';', '`use` reads the context, and the others you know.'],
            ['import { createStore, useStore } from \'zustand\';', '`createStore` makes a store without a hook. `useStore` reads from it.'],
            ['const createCartStore = items => createStore(set => ({', 'A function that builds a **new** store with given products.'],
            ['  items,', 'The products at the beginning.'],
            ['  add: item => set(s => ({ items: [...s.items, item] })),', 'Adds one product. The list is copied and not changed.'],
            ['}));', ''],
            ['const CartContext = createContext(null);', 'The context carries the store, not the data.'],
            ['export function CartProvider({ items, children }) {', 'The page passes in the products of this visitor.'],
            ['  const [store] = useState(() => createCartStore(items));', 'A function in `useState` runs only at the first render. So there is exactly one store per visit.'],
            ['  return <CartContext value={store}>{children}</CartContext>;', 'Give it to everybody inside.'],
            ['}', ''],
            ['export function useCart(selector) {', 'The hook for the components.'],
            ['  const store = use(CartContext);', 'Fetch the store from the context.'],
            ['  if (!store) throw new Error(\'CartProvider is missing\');', 'A clear message if the provider was forgotten.'],
            ['  return useStore(store, selector);', 'Read the wanted part and follow its changes.'],
            ['}', '']
          ] } },
          { word: ['Hydration', 'In the browser the provider receives the same `items` and makes the same store. So the HTML fits.'] },
          { lines: { title: 'Three details', lang: 'jsx', rows: [
            ['useState(() => createCartStore(items))', 'The function runs only the first time. Not `useMemo`: React may throw its value away.'],
            ['<CartContext value={store}>', 'The store itself is in the context, not its contents. It never changes, so nobody renders for nothing.'],
            ['useStore(store, selector)', 'Components listen as usual to what they need.']
          ] } },
          { think: { q: 'May the menu store ("is the menu open?") remain global?', a: 'Yes. It has no visitor data, and nobody writes to it on the server.' } }
        ]
      },
      {
        title: 'And in the browser: signing out',
        body: [
          'In the browser there is only one visitor. Really? A family shares a tablet, and in a shop several colleagues use one computer. Asha signs out, Ravi signs in, and in the store there is still **her** cart.',
          'A change of page within the app does not empty the memory. So do it yourself when someone signs out:',
          { lines: { title: 'Everything that belongs to a person', lang: 'js', rows: [
            ['async function signOut() {', 'Runs at the click on "Sign out".'],
            ["  await fetch('/api/logout', { method: 'POST' });", 'End the session on the server first.'],
            ['  useCart.persist.clearStorage();', 'Delete the saved copy in `localStorage`. `setState` alone would write an empty one, but the key would stay.'],
            ['  queryClient.clear();', 'Throw away all answers of the server that were kept.'],
            ["  window.location.assign('/');", '**Load the page again.** So every variable that someone has forgotten disappears as well.'],
            ['}', 'The end.']
          ] } },
          'The last line looks clumsy, but it is the safest. You do not have to remember every single store.',
          "If something is saved with `persist`, put the person into the name: `name: 'cart-' + user.id`. Then even a forgotten rest never appears at someone else.",
          'Think of the other tabs too. If someone signs out in one, the others still show the old data. A `BroadcastChannel` or the event `storage` tells them about it.',
          { think: { q: "Ravi signs in, and for a moment he sees Asha's name. The server is right. Where does it come from?", a: 'From the browser: from a store with `persist`, from the query cache, or from the back/forward cache. Go through all three when signing out.' } }
        ]
      },
      {
        title: 'If you cannot pass it down: AsyncLocalStorage',
        body: [
          'Sometimes deep code needs something about the request: the log function wants to write the number of the request into each line. You do not want to hand it through twenty functions. And a global variable is exactly our mistake.',
          { word: ['AsyncLocalStorage', 'It comes from Node.js. You start the work of a request in a "bubble" with a value. Everything that is called in it, also after an `await`, sees this value. Other requests have their own bubble.'] },
          { lines: { title: 'How to use it', lang: 'js', rows: [
            ["import { AsyncLocalStorage } from 'node:async_hooks';", 'Built into Node.js.'],
            ['const request = new AsyncLocalStorage();', 'This one may be global. It holds no value itself, only the bubbles.'],
            ["request.run({ id: 'r-17', user: 'asha' }, async () => {", 'Open a bubble, and do all the work in it.'],
            ['  await loadPage();', 'Also after this `await` we are still in the same bubble.'],
            ['});', 'The bubble is over.'],
            ['const log = text => console.log(request.getStore()?.id, text);', 'Anywhere deep below: read the value of **this** request.']
          ] } },
          'This is no secret trick. Next.js works like this inside: `cookies()` and `headers()` need no argument and still give the cookies of the right visitor. They read them from such a bubble.',
          { play: { id: 'bubble', title: 'Try it: two requests at once', task: 'Compare the two outputs. Why is the first one wrong?', js: "const pause = ms => new Promise(done => setTimeout(done, ms));\n\n// wrong: one global variable\nlet current;\nasync function careless(user, ms) { current = user; await pause(ms); return user + ' sees ' + current; }\n\n// right in principle: the value travels with the work. AsyncLocalStorage does the passing on for you\nasync function careful(user, ms) { const mine = user; await pause(ms); return user + ' sees ' + mine; }\n\n(async () => {\n  console.log((await Promise.all([careless('Asha', 30), careless('Ravi', 10)])).join(' | '));\n  console.log((await Promise.all([careful('Asha', 30), careful('Ravi', 10)])).join(' | '));\n})();" } },
          'For the cart you do not need it. The provider is simpler and also works in the browser. Use the bubble for things that only the server needs: the number of the request, the language in the log, the time of the start.',
          { think: { q: 'May you call `cookies()` inside a `setTimeout` that runs after the answer?', a: 'Better not. The request is over then, and Next.js reports an error. Read the value before, and hand it over as a normal variable.' } }
        ]
      },
      {
        title: 'Relatives, and a test with two people',
        body: [
          'The same mistake exists in other clothes. Look for them at the same time:',
          { list: ['a `QueryClient` or a Redux store at the top of a file', 'a `Map` as a cache without the user in the key: `cache.get(\'cart\')`', 'a personal page that the CDN keeps for everybody', '`let user` in a helper file'] },
          'And then a test that would have found it. It needs **two people**, and it looks at the HTML from the server:',
          { lines: { title: 'cart.spec.js (Playwright)', lang: 'js', rows: [
            ['test(\'nobody sees someone else\'s cart\', async ({ playwright }) => {', 'This test uses no page, only requests.'],
            ['  const open = name => playwright.request.newContext({', 'Creates a visitor. The visitor sends requests without a browser window.'],
            ['    baseURL: \'http://localhost:3000\',', 'The app on this computer.'],
            ['    extraHTTPHeaders: { cookie: \'session=\' + name },', 'Each request sends the cookie of this person.'],
            ['  });', ''],
            ['  const asha = await open(\'asha\'), ravi = await open(\'ravi\');', 'Two visitors.'],
            ['  const html = async person => (await person.get(\'/cart\')).text();', 'Fetches the cart page of one person as text.'],
            ['  expect(await html(ravi)).toContain(\'Pen\');', 'Ravi has a pen in the cart.'],
            ['  expect(await html(asha)).not.toContain(\'Pen\');', 'Asha must not see it, one request after the other.'],
            ['  const pages = await Promise.all(Array.from({ length: 40 }, (_, i) => html(i % 2 ? asha : ravi)));', 'Now 40 requests at the same time, alternating between the two. This is how a shared store shows itself.'],
            ['  pages.forEach((page, i) => expect(page.includes(\'Pen\')).toBe(i % 2 === 0));', 'The pen may appear only in Ravi\'s answers.'],
            ['});', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Why the HTML and not what you see in the browser?', a: 'In the browser hydration may repair the picture before anybody looks. The untrusted data were still in the source code of the page.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why does Zustand 5 often hide it?', body: [
        'While drawing on the server, the hook uses the **initial** state of the store and not the current one. So a later `setState` does not appear in the HTML. That protects by chance, but not if the store is **made** with visitor data.'
      ] },
      { title: 'Serverless', body: [
        'There, too, a process is often reused for the next request. "Each request has its own server" is not true.'
      ] },
      { title: 'With TanStack Query', body: [
        'The same pattern: make the `QueryClient` in a `useState(() => new QueryClient())` in the provider, not at the top of the file.'
      ] },
      { title: '`cache` from React', body: [
        '`cache(fn)` remembers results **per request**. So it is the right tool if several server components need the same data.'
      ] }
    ],
    walk: [
      'How it is put together in the App Router:',
      { code: { label: 'app/layout.jsx', lang: 'jsx', src: "import { cookies } from 'next/headers';\nimport { CartProvider } from './cart-store';\n\nexport default async function Layout({ children }) {\n  const session = (await cookies()).get('session')?.value;\n  const cart = session ? await loadCart(session) : { items: [] };     // belongs to this request\n\n  return (\n    <html lang=\"en\">\n      <body>\n        <CartProvider items={cart.items}>{children}</CartProvider>\n      </body>\n    </html>\n  );\n}" } },
      { code: { label: 'CartBadge.jsx', lang: 'jsx', src: "'use client';\nimport { useCart } from './cart-store';\n\nexport function CartBadge() {\n  const count = useCart(s => s.items.length);\n  return <span aria-label={count + ' items in the cart'}>{count}</span>;\n}" } },
      { play: { id: 'factory', title: 'The same idea without React', js: "const createStore = items => {\n  let state = { items };\n  return { get: () => state, add: item => { state = { items: [...state.items, item] }; } };\n};\nconst pause = ms => new Promise(done => setTimeout(done, ms));\n\nasync function page(name, items, ms) {\n  const store = createStore(items);          // belongs to this request\n  await pause(ms);\n  store.add('gift');\n  return name + ': ' + store.get().items.join(', ');\n}\n\nPromise.all([page('Asha', ['Book'], 50), page('Ravi', ['Pen', 'Bag'], 10)]).then(console.log);", task: 'However you change the times: can the two still get into each other\'s way?' } },
      'And for the CDN: `Cache-Control: private, no-store` for every page with personal data. Next.js does this by itself as soon as a page reads cookies.'
    ],
    mistakes: [
      { wrong: '"`use client`, so it exists only in the browser."', right: 'Client components are also drawn on the server.' },
      { wrong: 'Emptying the store in an effect.', right: 'Effects do not run on the server.' },
      { wrong: 'Making the store with `useMemo`.', right: 'With `useState(() => …)`. It is certainly kept.' },
      { wrong: '"I cannot repeat it, so the customer is wrong."', right: 'You are alone. Test with two people.' },
      { wrong: 'Repaired, finished.', right: 'Empty caches, clear up who was affected, add the test.' },
      { wrong: 'Only deleting the cookie when signing out.', right: 'Empty the stores, the saved copies and the query cache too, and load the page again.' }
    ],
    say: [
      'First I treat it as a data protection case: go back, empty the caches, keep the logs, inform those responsible.',
      'The reason: module scope is evaluated once per process, and a server process answers everybody. A store in module scope is shared across requests. `use client` does not change this.',
      'The repair is a store per request: a factory, a provider that makes it with `useState`, and the store in the context.',
      'Then I look for relatives, such as query clients and caches without a user in the key, and write a test with two people that looks at the HTML.'
    ],
    follow: [
      ['Does everything render with each change if the store is in the context?', 'No. The context holds the store itself, and it never changes. The components listen through their selector.'],
      ['How do you find out who was affected?', 'From the logs: which process answered which requests after its start, until the version was taken back. Better say too many than too few.'],
      ['How do you prevent it in the team?', 'A lint rule that forbids `create(…)` from Zustand at the top of a file, except in a list of harmless stores. And the test with two people in the pipeline.'],
      ['Would it help not to draw the cart on the server at all?', 'Yes, then the data never lie there. The price is a cart that appears a moment later. For a small number in the header that can be acceptable.'],
      ['What is `AsyncLocalStorage` for?', 'It gives each request on the server its own value that all functions called in it can read, also after an `await`. Next.js uses it for `cookies()`.'],
      ['What must happen in the browser at a sign-out?', 'End the session on the server, clear the persisted stores and the query cache, tell the other tabs, and reload the page.']
    ],
    quiz: [
      ['How often does a module run on the server?', 'Once per process, not once per request.'],
      ['Does `use client` prevent running on the server?', 'No.'],
      ['Why does an effect not help?', 'It does not run on the server.'],
      ['What does the factory do?', 'It makes a new store each time.'],
      ['Why `useState` and not `useMemo`?', 'React may throw away the value of `useMemo`.'],
      ['What does the test need?', 'Two people, one after the other and at the same time, and the HTML.'],
      ['May the `AsyncLocalStorage` object itself be global?', 'Yes. It keeps the values of the requests apart.']
    ],
    takeaways: [
      'The server is shared by all.',
      'Top of the file means: once for everybody.',
      'One store per request, in a provider.',
      'Also check caches and the CDN.',
      'Test with two people.'
    ],
    figures: [
      {
        id: 'shared', viewBox: '0 0 360 190', title: 'One variable for everybody',
        desc: 'Ravi and Asha ask the same process. The variable store was filled by Ravi. Asha gets his cart.',
        caption: 'Anyone who comes first fills the variable. All the others receive it.',
        svg: `${B(6, 16, 92, 52, 'f-blue', 'Ravi', 'Pen, Bag')}${B(6, 116, 92, 52, 'f-blue', 'Asha', 'Book')}${A('M98 42 L140 74')}${A('M98 142 L140 108')}<rect class="f-grey" x="144" y="40" width="112" height="106" rx="8"/>${T(200, 58, 'server process', 'd-dim d-small d-mid')}${B(154, 68, 92, 50, 'f-red', 'store', 'Pen, Bag')}${A('M246 80 L268 50')}${A('M246 106 L268 136')}${B(272, 18, 82, 50, 'f-green', 'Ravi', 'right')}${B(272, 118, 82, 50, 'f-red', 'Asha', 'Pen, Bag')}`
      }
    ],
    steppers: [
      {
        id: 'two', viewBox: '0 0 360 150', title: 'Two requests, one after the other',
        desc: 'Server starts, store empty. Ravi comes, store is made with Pen, Bag. Asha comes, store exists, she gets Pen, Bag.',
        svg: frames([[0, 'The server has just started. The variable is empty.'], [1, 'Ravi comes. There is no store yet, so one is made, with his things.'], [2, 'Asha comes. There is a store already, so hers is not made. She receives his things.'], [3, 'With a factory each request has its own. Nobody sees anything that belongs to others.']].map(([n, t]) => [t, n < 3 ? `${B(110, 20, 140, 54, n === 0 ? 'f-grey d-dash' : 'f-red', 'store', n === 0 ? 'empty' : 'Pen, Bag')}${n ? T(180, 116, n === 1 ? 'Ravi: Pen, Bag' : 'Asha: Pen, Bag', 'd-bold d-mid') : ''}` : `${B(20, 20, 140, 54, 'f-green', 'store of Ravi', 'Pen, Bag')}${B(200, 20, 140, 54, 'f-green', 'store of Asha', 'Book')}${T(180, 116, 'nothing shared', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Whom does the server show?',
        intro: 'Send requests and look at what each person receives.',
        markup: `<div class="demo-controls"><label>Store <select class="ws-s"><option value="0">at the top of the file</option><option value="1">per request</option></select></label><button type="button" data-p="Ravi">Ravi opens the page</button><button type="button" data-p="Asha">Asha opens the page</button><button type="button" class="ws-r">Restart the server</button></div><div class="demo-stage"><b class="ws-o"></b></div><p class="demo-readout ws-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = { Ravi: 'Pen, Bag', Asha: 'Book' }; let store = null;
          function reset() { store = null; G.put($('.ws-o'), 'nobody has asked yet'); G.put($('.ws-t'), 'The process has just started.'); }
          for (const b of root.querySelectorAll('[data-p]')) b.addEventListener('click', () => { const p = b.dataset.p, per = $('.ws-s').value === '1'; if (!per) store ??= p; const from = per ? p : store; G.put($('.ws-o'), p + ' sees: ' + I[from]); G.put($('.ws-t'), from === p ? (per ? 'A store of its own, made for this request.' : 'Right, but only by chance: ' + p + ' was the first one.') : 'Someone else\'s cart! The variable was filled by ' + from + '.'); });
          $('.ws-r').addEventListener('click', reset); $('.ws-s').addEventListener('change', reset); reset();
        },
        read: 'Restart, and begin with Asha. Now it is Ravi who is affected.'
      },
      {
        title: 'Dangerous or harmless?',
        intro: 'This sits at the top of a file that also runs on the server.',
        markup: `<div class="demo-stage"><code class="dh-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Harmless</button><button type="button" data-a="1">Dangerous</button><button type="button" class="dh-n">Next</button></div><p class="demo-readout dh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [["const COLORS = ['red', 'blue'];", 0, 'The same for everybody, and nobody changes it.'], ['const queryClient = new QueryClient();', 1, 'Collects answers, and so also those of single users.'], ["const cache = new Map(); // key: 'cart'", 1, 'Without the user in the key everybody receives the last cart.'], ["const cache = new Map(); // key: product id", 0, 'Product data are public. (But it needs a limit.)'], ['const useMenu = create(() => ({ open: false }));', 0, 'No visitor data, and it is only changed by clicks.'], ['let currentUser;', 1, 'With two requests at the same time it is the wrong one.']]; let at = 0;
          function draw() { G.put($('.dh-q'), Q[at][0]); G.put($('.dh-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.dh-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Dangerous. ' : 'Harmless. ')) + w); });
          $('.dh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: can something in it belong to one single person?'
      }
    ],
    prereqs: [['hydration-mismatch-production', 'what the browser does with the HTML from the server'], ['zustand-rerender-storm', 'how components listen to a store'], ['usestate-vs-useref', 'why the function in `useState` runs once']],
    related: ['zustand-rerender-storm', 'hydration-mismatch-production', 'tanstack-query-mfe', 'gssp-to-app-router', 'react-context-rerenders'],
    staff: [
      'Forbid global stores with a lint rule, and offer a ready-made provider instead.',
      'Do not rely on the hosting: write the code so that the lifetime of a process does not matter.',
      'Empty store, storage and query cache at logout, because devices are shared.',
      'End the analysis with changes to the system, and not with "be more careful".'
    ],
    sources: [
      ['Zustand Docs: Setup with Next.js', 'https://zustand.docs.pmnd.rs/learn/guides/nextjs'],
      ['React Docs: \'use client\'', 'https://react.dev/reference/rsc/use-client'],
      ['React Docs: useState and its starting function', 'https://react.dev/reference/react/useState'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control']
    ],
    portal: {
      good: ['A module runs once per process, so a store at the top of a file is shared by all visitors on the server. `"use client"` does not prevent it, effects do not run there, and two requests run at the same time.', 'Make the store per request in a provider with `useState(() => createCartStore(items))` and hand the store down through context. Personal pages `private, no-store`, the user in every cache key, and a test with two people that reads the HTML.'],
      code: { lang: 'jsx', tags: ['react', 'zustand', 'security'], src: "const createCartStore = items => createStore(set => ({\n  items,\n  add: item => set(s => ({ items: [...s.items, item] })),\n}));\nconst CartContext = createContext(null);\n\nexport function CartProvider({ items, children }) {\n  const [store] = useState(() => createCartStore(items));      // one per request, kept in the browser\n  return <CartContext value={store}>{children}</CartContext>;\n}\nexport const useCart = selector => useStore(use(CartContext), selector);" }
    }
  });
})();
