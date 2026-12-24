(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: Alma on the left, the memory of the server in the middle, Ben on the right.
  const fr = (time, alma, mem, ben, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(100, 44, 'Alma', 'd-bold d-mid')}${T(360, 44, 'memory of the server', 'd-bold d-mid')}${T(620, 44, 'Ben', 'd-bold d-mid')}
    ${B(12, 56, 176, 92, alma[0], ...alma[1])}${mem.length > 1 ? mem.map(([c, ls], i) => B(244 + i * 120, 56, 112, 92, c, ...ls)).join('') : B(264, 56, 192, 92, mem[0][0], ...mem[0][1])}${B(532, 56, 176, 92, ben[0], ...ben[1])}${arrows}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('zustand-cross-user-ssr-leak', {
    schema: 2,
    id: 'zustand-cross-user-ssr-leak', track: 'react', order: 30, level: 'Hard',
    title: 'A Zustand store showed one customer another customer\'s cart',
    concepts: ['react', 'zustand', 'nextjs', 'security'],
    verified: '2026-12-24',
    goal: 'In an online pharmacy, a customer opens the page and for one second sees the medicines of a stranger. Nobody has broken in. One single variable in the wrong place was enough. By the end of this guide you will be able to explain why this never happens in the browser and does happen on the server, find the exact line, give every request a store of its own, search your app for the four relatives of this mistake, and act in the right order when it has already happened.',
    question: ['A Zustand store showed one customer another customer\'s cart.'],
    ask: [
      'How did the cart of **customer A** end up in the page of **customer B** in an app with Next.js and Zustand?',
      'Why does emptying the store in a **`useEffect`** or on unmount not repair this?',
      'Show the pattern with **one store per request**: `createStore`, a provider, and context.',
      'Which **other places** in a React app mix up users in the same way?'
    ],
    plain: 'One server draws pages for many people. If something is remembered in the wrong place, one person gets what belongs to another. Where is this place, and how do you do it properly?',
    expects: [
      'That you treat it as a **data protection incident** first and as a bug second.',
      'That you can explain that a module runs **once per process**, and not once per visitor.',
      'That you know that a component marked `"use client"` **also runs on the server**.',
      'That you build a store per request and can say why it does not cost any **additional renders**.',
      'That you check **caches** as well, because they produce the same picture.'
    ],
    words: [
      ['Server-side rendering (SSR)', 'The server builds the HTML of the page for each request.'],
      ['Process', 'The running program on the server. It answers thousands of requests before it is restarted.'],
      ['Request', 'One visit to one page by one person.'],
      ['Module', 'A JavaScript file. Its outermost lines run once, at the first import.'],
      ['Module scope', 'Everything that stands outside of functions in a file. It lives as long as the process.'],
      ['Store', 'A place outside the components in which common state is kept.'],
      ['Singleton', 'Something that exists exactly once in the whole program.'],
      ['Provider', 'A component that hands a value down to everything inside it.'],
      ['Context', 'The way in React by which such a value arrives further down.'],
      ['Hydration', 'React in the browser takes over the HTML from the server.'],
      ['Hydration error', 'The browser calculates something different from what the server has sent.'],
      ['Factory', 'A function that makes a new thing on each call.'],
      ['CDN', 'Servers all over the world that keep copies of pages and hand them out.'],
      ['Personal data', 'Everything that belongs to a certain person, such as name, address or medicines.']
    ],
    prereqs: [['hydration-mismatch-production', 'what the browser does with the HTML from the server'], ['zustand-rerender-storm', 'how components subscribe to a store'], ['usestate-vs-useref', 'why the starting function of `useState` runs once']],
    analogy: {
      title: 'the notepad on the counter',
      paras: [
        'At home you write your shopping list on the notepad in the kitchen. Nobody else sees it. This is the browser: one page, one person, one notepad.',
        'In the pharmacy the assistant also has a notepad. It lies **on the counter**. Alma comes in, and the assistant writes down her medicines. Then Ben comes in, and the assistant thinks: "The pad is already filled in, how practical", and reads out to him what is on it. The assistant has made no calculation error. The pad simply lies in the wrong place, namely where **everybody** passes by. Tearing off the sheet in the evening does not help, and neither does tearing it off quickly between two customers, because on Saturday two stand there at the same time. The solution is a fresh sheet for **each customer**, which goes with them.'
      ]
    },
    figures: [
      {
        id: 'process', viewBox: '0 0 720 262', title: 'The same line, in two worlds',
        desc: 'Left: the browser. Alma has her own page with her own memory, and Ben has his. The variable store exists twice. Right: the server. One process answers both, and the variable store exists once. Both requests point to the same store.',
        caption: '`let store` in a file means "once per **program**". In the browser that is one person, on the server it is everybody.',
        svg: `${T(160, 24, 'in the browser', 'd-title d-mid')}${T(530, 24, 'on the server', 'd-title d-mid')}${L('M330 10 V252')}
          ${B(16, 44, 134, 130, 'f-grey')}${T(83, 68, 'Alma\'s browser', 'd-small d-text d-mid')}${B(30, 84, 106, 70, 'f-green', ['store', M], ['Alma', S])}${B(170, 44, 134, 130, 'f-grey')}${T(237, 68, 'Ben\'s browser', 'd-small d-text d-mid')}${B(184, 84, 106, 70, 'f-green', ['store', M], ['Ben', S])}${T(160, 210, 'one memory per person', 'd-good d-mid')}
          ${B(350, 44, 90, 44, 'f-blue', ['Alma', 'd-small'])}${B(350, 130, 90, 44, 'f-blue', ['Ben', 'd-small'])}${B(500, 44, 208, 130, 'f-grey')}${T(604, 66, 'one process', 'd-small d-text d-mid')}${B(530, 82, 148, 72, 'f-red', ['store', M], ['Alma? Ben?', S])}${A('M440 66 L522 104', '-bad')}${A('M440 152 L522 130', '-bad')}${T(530, 210, 'one memory for everybody', 'd-bad d-mid')}`
      },
      {
        id: 'runs', viewBox: '0 0 720 226', title: 'What runs where?',
        desc: 'A table with three columns. Code at the top of a file runs on the server once per process and in the browser once per page. The component itself runs on the server once per request and in the browser at each render. The starting function of useState runs on the server once per request. Effects and click handlers never run on the server.',
        caption: 'The row "component" is what we want: on the server it lives exactly **as long as one request**.',
        svg: `${T(330, 24, 'on the server', 'd-dim d-mid')}${T(584, 24, 'in the browser', 'd-dim d-mid')}${[['top of the file', 'once per process', 'once per page', 'f-red'], ['component, useState', 'once per request', 'per mounted component', 'f-green'], ['useEffect, onClick', 'never', 'yes', 'f-grey']].map(([a, b, c, k], i) => `${T(12, 66 + i * 62, a, 'd-bold')}${B(212, 38 + i * 62, 236, 48, k, b)}${B(466, 38 + i * 62, 242, 48, 'f-grey', c)}`).join('')}`
      },
      {
        id: 'own', viewBox: '0 0 720 262', title: 'A fresh sheet for each request',
        desc: 'Two requests in the same process. For each one the server renders a tree of its own. In each tree the provider creates a store of its own with the starting values from this request, and passes it down through context. When the answer has been sent, both tree and store are gone.',
        caption: 'The store is made **inside** a component. So it cannot live longer than the answer.',
        svg: `<rect class="f-none d-dash" x="8" y="8" width="704" height="246" rx="10"/>${T(360, 30, 'the same process', 'd-dim d-mid')}
          ${['Alma', 'Ben'].map((n, i) => { const x = 30 + i * 345; return `${T(x + 155, 58, 'request from ' + n, 'd-bold d-mid')}${B(x, 70, 310, 46, 'f-blue', ['&lt;CartProvider start={' + n.toLowerCase() + '}&gt;', M])}${A(`M${x + 80} 116 V142`, '-good')}${B(x, 150, 160, 66, 'f-green', ['own store', 'd-bold'], ['medicines of ' + n, S])}${A(`M${x + 240} 116 V142`)}${B(x + 180, 150, 130, 66, 'f-grey', ['cart, header', 'd-small'], ['read this store', S])}`; }).join('')}${T(360, 244, 'the answer has been sent: both are gone', 'd-good d-mid')}`
      },
      {
        id: 'family', viewBox: '0 0 720 260', title: 'Four relatives of the same mistake',
        desc: 'Four boxes. A query client at the top of a file: all visitors share its cache. A Map as a cache whose key does not contain the user. A page for a certain person that a CDN keeps. A cached server function that reads the user from outside and not from its parameters.',
        caption: 'The question is always the same: **who else** gets the same thing out of this place?',
        svg: `${[['query client at the top', 'const client = new QueryClient()', 'all share one cache', 'make it per request'], ['Map without the user', 'cache.get("cart")', 'the first one wins', 'user in the key'], ['page kept by the CDN', 'Cache-Control: public', 'one HTML for everybody', 'private, no-store'], ['module variable', 'let currentUser', 'the last one wins', 'pass it as a parameter']].map(([a, b, c, d], i) => { const x = 12 + (i % 2) * 354, y = 12 + Math.floor(i / 2) * 124; return `${B(x, y, 342, 74, 'f-red', [a, 'd-bold'], [b, M], [c, S])}${A(`M${x + 40} ${y + 74} V${y + 86}`, '-good')}${T(x + 60, y + 94, d, 'd-good')}`; }).join('')}`
      },
      {
        id: 'first', viewBox: '0 0 720 186', title: 'When it has already happened',
        desc: 'Five steps in a row. First stop it: go back to the last version or switch off the page. Second empty the caches. Third secure the traces: when, which requests, which data. Fourth inform those responsible for data protection. Fifth repair and test.',
        caption: 'The repair comes **fifth**. Up to then every minute costs somebody their privacy.',
        svg: `${[['stop', 'last version', 'f-red'], ['empty caches', 'CDN, own caches', 'f-orange'], ['keep traces', 'when, who, what', 'f-yellow'], ['report', 'data protection', 'f-purple'], ['repair', 'and test', 'f-green']].map(([a, b, k], i) => `${B(12 + i * 142, 40, 122, 76, k, [a, 'd-bold'], [b, S])}${i < 4 ? A(`M${134 + i * 142} 78 H${148 + i * 142}`) : ''}${T(73 + i * 142, 30, String(i + 1), 'd-dim d-mid')}`).join('')}${T(214, 150, 'minutes', 'd-bad d-mid')}${T(428, 150, 'the same day', 'd-warn d-mid')}${T(641, 150, 'calmly', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'swap', viewBox: '0 0 720 200', title: 'Two visits, three seconds apart',
      desc: 'Seven frames with Alma on the left, the memory of the server in the middle, and Ben on the right. Alma is the first after the release. The server creates the store with her medicines and sends her page. The store stays. Ben comes, the store already exists, and his data are ignored. He gets HTML with the medicines of Alma. His browser creates a new store with his data, a hydration error appears, and the page changes. Then the repaired version with one store for each.',
      svg: `<g class="step-frame" data-caption="Step 1: a new version has just been released. The process has started, and the variable store is still empty. Alma is the first to open the page.">${fr('10:00:00', ['f-blue', [['opens the page', 'd-text']]], [['f-grey', [['store = undefined', M]]]], ['f-grey', [['not here yet', S]]], 'the very first visitor', 'd-dim', A('M188 102 H256'))}</g>
        <g class="step-frame" data-caption="Step 2: the server reads the cart of Alma from the database and calls getCartStore. There is no store yet, so one is created, with her medicines.">${fr('10:00:00', ['f-blue', [['waits', S]]], [['f-orange', [['store', M], ['Alma: insulin', 'd-text']]]], ['f-grey', [['not here yet', S]]], 'store ??= createStore(alma)', 'd-mono d-warn')}</g>
        <g class="step-frame" data-caption="Step 3: Alma gets the right page. Everything is fine, and that is why no test with one single person ever finds the mistake. But the store stays in the memory of the server.">${fr('10:00:01', ['f-green', [['sees insulin', 'd-text'], ['correct', S]]], [['f-orange', [['store', M], ['Alma: insulin', 'd-text']]]], ['f-grey', [['not here yet', S]]], 'the answer has been sent, the store has not gone', 'd-warn', A('M256 102 H196', '-good'))}</g>
        <g class="step-frame" data-caption="Step 4: Ben opens the page. The server reads his cart correctly from the database, and passes it to getCartStore. But a store already exists, so his data are thrown away.">${fr('10:00:03', ['f-grey', [['has gone', S]]], [['f-orange', [['store', M], ['Alma: insulin', 'd-text']]]], ['f-blue', [['opens the page', 'd-text'], ['his cart: ointment', S]]], '"we already have one"', 'd-bad', A('M532 102 H464', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 5: Ben receives HTML with the medicines of Alma. This is the incident. It is in his browser, in the source text of the page, and perhaps in caches on the way.">${fr('10:00:03', ['f-grey', [['knows nothing', S]]], [['f-red', [['store', M], ['Alma: insulin', 'd-text']]]], ['f-red', [['sees insulin', 'd-bold'], ['of a stranger', S]]], 'health data of another person', 'd-bad', A('M456 102 H524', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 6: in his browser the file runs anew. There a new store is created with his own data. It does not match the HTML, React reports a hydration error and draws the page again. That is why the stranger's cart is visible for only a second.">${fr('10:00:04', ['f-grey', [['knows nothing', S]]], [['f-red', [['store', M], ['still Alma', S]]]], ['f-yellow', [['sees ointment', 'd-text'], ['hydration error', S]]], 'many hydration errors after a release: a clue', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the repaired version. The store is created inside the provider, so once for each request. Two visitors, two stores, and after the answer both have gone.">${fr('after the repair', ['f-green', [['sees insulin', 'd-text']]], [['f-green', [['store 1', M], ['Alma', S]]], ['f-green', [['store 2', M], ['Ben', S]]]], ['f-green', [['sees ointment', 'd-text']]], 'useState(() =&gt; createCartStore(start))', 'd-mono d-good', A('M242 102 H196', '-good') + A('M478 102 H524', '-good'))}</g>`
    }],
    bigPicture: [
      'In the browser, one program belongs to one person. For ten years nobody had to think about where a variable stands. On the server, one program belongs to **all** visitors at the same time.',
      { figure: 'process' },
      'React and Zustand have made no mistake here. A file is executed once, and whatever stands at the top stays. This is even useful: a database connection should exist only once. The rule is short. At the top of a file you may keep what is **the same for everybody**, and never what belongs to one person.'
    ],
    stepsIntro: ['The shop is `pharmacy.example`, built with the App Router of Next.js and Zustand 5. The cart is loaded on the server, so that the page is complete at once. The behaviour described here was tried out with Zustand 5 and React 19.'],
    steps: [
      {
        title: 'stop it before you understand it',
        body: [
          'Medicines are among the most sensitive data that exist. If a customer reports something like this, believe it at first, even if you cannot repeat it.',
          { figure: 'first' },
          'Go back to the last version that is known to be safe, or switch off the affected page. Then empty the caches, because a CDN may still have the wrong page. Do not delete any logs. They are needed to find out who was affected.',
          'Tell the people responsible for data protection the same day. In the EU, there may be a deadline of 72 hours for reporting to the authority. Whether it applies is not for you to decide as a developer. But they can only decide if they know about it.'
        ]
      },
      {
        title: 'understand what lives how long',
        body: [
          { figure: 'runs' },
          'Many think that `"use client"` means "runs only in the browser". It does not. For the first view, these components are rendered on the **server** as well, and for that the server imports the same files.',
          'So a line at the top of a file with `"use client"` also lives in the memory of the server. And it lives there until the next release, or until the process is restarted for some other reason.'
        ]
      },
      {
        title: 'find the line',
        body: [
          { stepper: 'swap' },
          'The guilty code was meant well. Somebody wanted to avoid creating two stores, and wrote "if there is already one, take it".',
          'Look for `let` at the top of files, for `??=` and `if (!store)`, and for `getState()` and `setState()` in components. They are the usual signs.'
        ]
      },
      {
        title: 'know why Zustand 5 often hides the mistake',
        body: [
          'A detail that many articles get wrong. The hook of Zustand 5 reads the **initial state** on the server and not the present one. So if somebody calls `useCart.setState(…)` while rendering, the hook does not show the change in the HTML.',
          'This sounds like protection, but it has three holes. `getState()` reads the **present** state, on the server as well. A store that is created with the data of the first visitor has these data as its initial state, and this was our case. And other libraries behave differently.',
          'So do not rely on it. The documentation of Zustand is clear: a store at the top of a file is safe only if **nothing is ever written to it on the server**, and if its initial state is the same for everybody.'
        ]
      },
      {
        title: 'give each request its own store',
        body: [
          { figure: 'own' },
          'Instead of a finished store, write a **factory**: a function that makes a new one. Call it in the provider, in the starting function of `useState`. On the server this runs once per request, and in the browser once per page.',
          'Then pass the store down through context. "Does everything not render then?" is a common worry. No. In the context there is the **store itself**, and this object never changes. The components still subscribe to exactly the value they need.',
          'Do not use `useMemo` for this. React may throw away such a value, and then the cart would suddenly be empty. A `useRef` with a check works too, but `useState` is shorter and is what the documentation shows today.'
        ]
      },
      {
        title: 'look for the relatives',
        body: [
          { figure: 'family' },
          'If one person in the team has made this mistake, there will be others of the same kind. Go through the four places.',
          { table: { title: 'What may stand at the top of a file?', head: ['Thing', 'Allowed?', 'Why'], rows: [['Fixed settings, texts', 'Yes', 'The same for everybody'], ['Database connection', 'Yes', 'Belongs to the app, not to a person'], ['Cache for product texts', 'Yes, with a limit', 'Public, but it must not grow without end'], ['Cache for carts', 'No', 'Belongs to one person'], ['Store or query client', 'No, if anything is written on the server', 'One per request'], ['`let currentUser`', 'Never', 'The next request overwrites it']], note: 'For something that several server components need during **one** request, there is `cache` from React. It is empty again for the next request.' } },
          'Pay particular attention to the CDN. Even with a perfect store, a page with `public` in its header is handed to everybody. A page with personal data needs `Cache-Control: private, no-store`.'
        ]
      },
      {
        title: 'prove it with two people',
        body: [
          'Every test with **one** person was green. So the new test needs two, with a real server and different carts. First Alma, then Ben, and then both at the same time many times over.',
          'Look at the **HTML** that the server sends, and not at the page in the browser. There the hydration would already have covered up the mistake.',
          'After this, hang up a tripwire in production: count hydration errors. A sudden rise after a release is one of the few signs of such a mix-up that you can see from outside.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The rule for the wall' },
      { ordered: ['At the top of a file: only what is the same for everybody.', 'What belongs to a person: create it inside a component, or pass it as a parameter.', 'Never write to a global store while rendering.', '`"use client"` also runs on the server.', 'Personal pages: `private, no-store`.', 'Every test for personal data has two people.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how to make the mistake impossible, what the choice of hosting has to do with it, the tidying up at logout, and how to deal with people.',
    staffPoints: [
      { title: 'Let the tools forbid it', body: [
        'A rule on the wall helps for three months. A lint rule helps for ever: forbid the import of `create` from `zustand` and point to your own provider. For `let` at the top of files in the part of the app that is rendered on the server, a warning is enough.',
        { callout: { kind: 'version', paras: ['Zustand 5 has an experimental middleware called `unstable_ssrSafe`. It throws an error as soon as somebody writes to a store on the server. A loud error is far better than a silent mix-up. But the name says that it may still change, so I would not build on it alone.'] } }
      ] },
      { title: 'The hosting decides how often it happens, not whether', body: [
        'If each request is answered by a fresh, small process, the mistake shows less often, since the memory is empty each time. But such platforms also **reuse** their processes, and many now handle several requests in the same one.',
        { callout: { kind: 'warn', paras: ['"It does not happen with our host" is therefore not a defence. The next change of a setting, or a move to servers of your own, brings the mistake to light. I would write the code so that it does not matter how long a process lives.'] } }
      ] },
      { title: 'There is a second mix-up, in the browser', body: [
        'Two people sometimes share one device: a tablet in a family, or a computer in a library. If the cart is stored in `localStorage`, the next one sees it after the change of user.',
        'So at logout: empty the store, delete the stored copy, empty the query cache, and preferably load the page anew. And do not store sensitive things such as medicines there at all. The server knows the cart anyway.'
      ] },
      { title: 'Ask about the system and not about the culprit', body: [
        'The line passed a review, and the tests were green. Whoever wrote it did what the team considered good style. So the useful question afterwards is: "What would have had to exist, so that this could not have gone live?"',
        'The answers here are concrete: a test with two people, a lint rule, a pattern for new stores, and an alarm for hydration errors. If the analysis ends with "be more careful next time", nothing has been learned.'
      ] }
    ],
    walks: [
      { label: 'cart-store.js: before, the first visitor wins', lang: 'jsx',
        code: `// cart-store.js: before, one store for all visitors
'use client';
import { createStore, useStore } from 'zustand';

let store;

export function getCartStore(startItems) {
  store ??= createStore(set => ({
    items: startItems,
    add: item => set(s => ({ items: [...s.items, item] }))
  }));
  return store;
}

export function Cart({ startItems }) {
  const items = useStore(getCartStore(startItems), s => s.items);
  return <ul>{items.map(i => <li key={i.id}>{i.name}</li>)}</ul>;
}`,
        notes: [
          '`let store` stands outside of any function. On the server there is exactly one, until the process ends.',
          '`??=` means: only if there is nothing yet. For the second visitor, `startItems` is ignored without any message.',
          '`"use client"` in the first line does not protect. The file is executed on the server as well.',
          'In the browser this code works without a mistake. That is what makes it so dangerous.'
        ] },
      { label: 'cart-provider.jsx: after, one store per request', lang: 'jsx',
        code: `// cart-provider.jsx: after, the store lives as long as the page
'use client';
import { createContext, useContext, useState } from 'react';
import { createStore, useStore } from 'zustand';

const createCartStore = startItems =>
  createStore(set => ({
    items: startItems,
    add: item => set(s => ({ items: [...s.items, item] })),
    clear: () => set({ items: [] })
  }));

const CartContext = createContext(null);

export function CartProvider({ startItems, children }) {
  const [store] = useState(() => createCartStore(startItems));
  return <CartContext value={store}>{children}</CartContext>;
}

export function useCart(selector) {
  const store = useContext(CartContext);
  if (!store) throw new Error('useCart needs a <CartProvider> above it');
  return useStore(store, selector);
}`,
        notes: [
          '`createCartStore` is a factory. At the top of the file there is now only a function, and a function is the same for everybody.',
          'The function in `useState` runs once for each mounted provider. On the server this means: once per request.',
          '`createContext(null)` may stand at the top. It holds no data. It is only the name of the pipe.',
          'If somebody forgets the provider, there is a clear error. The old version would have silently shared a store here.'
        ] },
      { label: 'app/cart/page.jsx: the data come from the request', lang: 'jsx',
        code: `// app/cart/page.jsx: the user is found out anew for each request
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/session';
import { db } from '@/lib/db';
import { CartProvider } from '@/components/cart-provider';
import { CartView } from '@/components/cart-view';

export default async function CartPage() {
  const user = await getUser();
  if (!user) redirect('/login');

  const items = await db.cartItems.findMany({
    where: { userId: user.id },
    select: { id: true, name: true, amount: true }
  });

  return (
    <CartProvider key={user.id} startItems={items}>
      <CartView />
    </CartProvider>
  );
}`,
        notes: [
          '`getUser` reads the session cookie of this request. So the page is dynamic and is not prepared in advance for everybody.',
          '`db` stands at the top of its file, and that is right. The connection belongs to the app. The **result** of the query belongs to a person and stays inside the function.',
          'The `key` with the user makes sure that a new store is created if somebody else logs in without the page being loaded anew.',
          'Only three fields go to the browser. What is not sent cannot be mixed up either.'
        ] },
      { label: 'two-people.test.js: the test that was missing', lang: 'js',
        code: `// two-people.test.js: against a production build, not in the browser
import { test, expect } from 'vitest';

const people = [
  { cookie: 'session=test-alma', own: 'Insulin', foreign: 'Ointment' },
  { cookie: 'session=test-ben', own: 'Ointment', foreign: 'Insulin' }
];

async function visit({ cookie, own, foreign }) {
  const res = await fetch('http://localhost:3000/cart', { headers: { cookie } });
  const html = await res.text();
  expect(html).toContain(own);
  expect(html).not.toContain(foreign);
  expect(res.headers.get('cache-control')).toContain('no-store');
}

test('one after the other', async () => {
  for (const p of people) await visit(p);
});

test('200 visits at the same time', async () => {
  await Promise.all(Array.from({ length: 200 }, (_, i) => visit(people[i % 2])));
});`,
        notes: [
          'It checks the HTML from the server. In the browser the hydration would have hidden the mistake after a moment.',
          'The first test finds our case, "the first one wins". The second finds mistakes that need two requests at the same time.',
          'It runs against a **production** build. In development the server reloads files again and again, so that variables at the top are often emptied.',
          'The header is checked as well. A correct page in a public cache would be the same incident.'
        ] }
    ],
    demos: [
      {
        title: 'The pharmacy with a real variable',
        intro: 'Two versions of the server run here. Let Alma and Ben visit the page in any order, and compare what each of them gets.',
        markup: `<div class="demo-controls"><label>Version <select class="sl-kind"><option value="module">store at the top of the file</option><option value="request">store in the provider</option></select></label><button type="button" class="sl-alma">Alma visits</button><button type="button" class="sl-ben">Ben visits</button><button type="button" class="sl-restart">Restart the server</button></div>
          <div class="demo-stage"><p>In the memory of the server: <strong class="sl-mem"></strong></p><ol class="sl-log"></ol></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-log{margin:0;padding-left:1.4em}.sl-log .is-leak{color:#f87171;font-weight:700}:root[data-theme="light"] .sl-log .is-leak{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), carts = { Alma: 'insulin', Ben: 'ointment' }; let store, visits = [];
          const createStore = start => ({ getState: () => start });
          function render(name) { const start = { items: carts[name] }; if ($('.sl-kind').value === 'module') { store ??= createStore(start); return store.getState().items; } const own = createStore(start); return own.getState().items; }
          const mem = () => G.put($('.sl-mem'), store ? 'a store with "' + store.getState().items + '"' : 'no store');
          function visit(name) {
            const got = render(name), leak = got !== carts[name]; visits.push([name, got, leak]);
            G.put($('.sl-log'), visits.slice(-6).map(([n, g, l]) => G.el('li', { class: l ? 'is-leak' : null }, n + ' gets a page with "' + g + '"' + (l ? ', which belongs to somebody else' : ''))));
            mem(); G.put($('.sl-read'), leak ? name + ' has seen the medicine of a stranger.' : 'Correct. ' + (store && visits.length === 1 ? 'But something has stayed behind in the memory.' : ''));
          }
          function reset(text) { store = undefined; visits = []; G.put($('.sl-log')); mem(); G.put($('.sl-read'), text); }
          $('.sl-alma').addEventListener('click', () => visit('Alma')); $('.sl-ben').addEventListener('click', () => visit('Ben'));
          $('.sl-restart').addEventListener('click', () => reset('Fresh memory. The next visitor will fill it.')); $('.sl-kind').addEventListener('change', () => reset('A new version has been released.'));
          reset('Who comes first?');
        },
        read: 'Restart the server and let Ben come first. Now it hits Alma. The mistake depends on who is the first after a release, and that is why hardly anybody can repeat it.'
      },
      {
        title: 'A correct store, and still the wrong page',
        intro: 'This time the store is right. But between the server and the people there is a CDN that keeps copies. Choose the header and let both visit.',
        markup: `<div class="demo-controls"><label>Header of the page <select class="cd-head"><option value="public">Cache-Control: public, s-maxage=60</option><option value="private">Cache-Control: private, no-store</option></select></label><button type="button" class="cd-alma">Alma visits</button><button type="button" class="cd-ben">Ben visits</button><button type="button" class="cd-clear">Empty the CDN</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Visitor</th><th scope="col">Answered by</th><th scope="col">Content</th></tr></thead><tbody class="cd-rows"></tbody></table></div><p class="demo-readout cd-read" aria-live="polite"></p>`,
        css: '.cd-rows .is-leak{color:#f87171;font-weight:700}:root[data-theme="light"] .cd-rows .is-leak{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), carts = { Alma: 'insulin', Ben: 'ointment' }; let copy = null, rows = [];
          function visit(name) {
            const kept = copy !== null, html = kept ? copy : carts[name];
            if (!kept && $('.cd-head').value === 'public') copy = html;
            const leak = html !== carts[name]; rows.push([name, kept ? 'the CDN, the server was not asked' : 'the server', html, leak]);
            G.put($('.cd-rows'), rows.slice(-6).map(([n, w, c, l]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, w), G.el('td', { class: l ? 'is-leak' : null }, c + (l ? ' (of a stranger)' : '')))));
            G.put($('.cd-read'), leak ? 'The server never even heard of this visit. Its logs show nothing.' : kept ? 'Right by chance: the copy belongs to the same person.' : 'The server has built the page for ' + name + '.' + (copy ? ' The CDN has kept a copy.' : ''));
          }
          function clear(text) { copy = null; G.put($('.cd-read'), text); }
          $('.cd-alma').addEventListener('click', () => visit('Alma')); $('.cd-ben').addEventListener('click', () => visit('Ben'));
          $('.cd-clear').addEventListener('click', () => clear('The copies are gone.')); $('.cd-head').addEventListener('change', () => { rows = []; G.put($('.cd-rows')); clear('New header, empty CDN.'); });
          clear('Who comes first?');
        },
        read: 'With the public header you see the same picture as in the first demo, but restarting the server would not help. So always check both places.'
      }
    ],
    mistakes: [
      { wrong: 'The file says `"use client"`, so the variable exists only in the browser.', right: 'Client components are rendered on the server for the first view. The variable then lies in its memory, for all visitors.' },
      { wrong: 'I empty the store in a `useEffect`, then the next one gets a fresh one.', right: 'Effects never run on the server. And with two requests at the same time you would empty the store of the other person.' },
      { wrong: 'With a store in the context, everything renders on each change.', right: 'The context holds the store itself, and that never changes. The components go on subscribing to single values.' },
      { wrong: 'I create the store with `useMemo`, so there is only one.', right: 'React may discard such a value, and the cart would be lost. Take the starting function of `useState`.' },
      { wrong: 'Only Zustand has this problem.', right: 'It concerns everything at the top of a file: Redux stores, query clients, maps, and simple variables.' },
      { wrong: 'I cannot repeat it on my computer, so the customer is wrong.', right: 'You are the only visitor there. Test with two people against a production build, and look at the HTML.' },
      { wrong: 'The store is now per request, so we are done.', right: 'Empty the caches, check the headers, clear up with data protection who was affected, and add the test with two people.' }
    ],
    say: [
      'I would treat this as a data protection incident. First I go back to the last safe version and empty the caches, secure the logs, and inform the people responsible. Only then do I look for the reason.',
      'The reason is a store in module scope. A module runs once per process, and a server process answers many people. "Use client" does not help, because client components are also rendered on the server. In our case the store was created lazily with the cart of the first visitor, and all the others got it in their HTML.',
      'The repair is a store per request. I write a factory with createStore, call it in a provider in the initialiser of useState, and pass the store itself through context. That causes no additional renders, because the store object never changes and components keep subscribing with selectors.',
      'Then I look for relatives: query clients at the top of a file, maps without the user in the key, and personal pages that a CDN may keep. I add a test with two people that checks the server HTML, one after the other and at the same time, and a lint rule against global stores.'
    ],
    follow: [
      ['May a global Zustand store be used in a Next.js app at all?', 'Yes, if its initial state is the same for everybody and if nothing on the server writes to it. For example, a store for "is the menu open" is harmless. It is changed only by clicks, and these exist only in the browser. As soon as data of the visitor are to be in the first HTML, I take one per request. In a team I would allow only the second way, because it is always right.'],
      ['How do you find out who was affected?', 'From the logs I need the time of the release, each start of a process, and all requests to the page after that. For each process, the first visitor is the one whose data were shown, and all later ones may have seen them, until the restart. If a CDN was involved, I need its logs too. Often this can only be narrowed down and not proved. Then I say exactly that, and do not call it harmless.'],
      ['How is it done with TanStack Query?', 'In the same way. On the server a new `QueryClient` is made for each request, and in the browser one is kept. The documentation shows a function `getQueryClient` that makes this distinction. In server components, `cache` from React can provide one per request. The mistake looks identical: `const queryClient = new QueryClient()` at the top of a file that the server also uses.'],
      ['Could you use `AsyncLocalStorage` instead of a provider?', 'It is made for this: a store that belongs to one request, without passing it on by hand. Frameworks use it inside, for example for `cookies()`. For logs or a request number I would use it. For state that is supposed to reach the browser as well, it is of no use, because it exists only on the server. The provider works in both places.'],
      ['Why did nobody see it in the preview environment?', 'Because usually only one person at a time looks at something there, and because it is restarted with each change. The mistake needs a process that lives for a while, and two different people. So I would run the test with two people automatically against each preview. It takes a few seconds, and it is the only one that has both conditions.']
    ],
    quiz: [
      ['`const prices = new Map()` at the top of a file, filled with public prices. Is this a leak between users?', 'No, prices are the same for everybody. But it needs an upper limit, and prices that belong to certain customers must not be in it.'],
      ['`const cart = useCart.getState().items` stands in a component. Why is that risky on the server?', '`getState()` reads the present state of the global store. If anything has been written to it on the server, the next visitor sees it. The hook would at least read the initial state.'],
      ['The mistake disappears when you restart the server and comes back later. What does this tell you?', 'The state is in the memory of the process. If a restart does not help, look at the CDN and other caches.'],
      ['Where does the starting function of `useState` run when the page is first requested?', 'On the server while rendering, once per request, and then once more in the browser during hydration. Both times with the same starting data.'],
      ['A colleague writes `store.setState({ items })` directly in the component, "so that the store is filled at once". What do you say?', 'Rendering must not change anything outside. On the server it writes into the store of all visitors. Pass the values to the factory when the store is created.'],
      ['After a release, hydration errors rise from 5 to 900 an hour. Why do you think of this mistake?', 'If the server sends the data of another person, the browser calculates something different. It may be harmless, but I would check the HTML with two people at once.'],
      ['Alma logs out, and Ben logs in on the same tablet. He sees her cart. Is this the same mistake?', 'No. Here something was left in the browser, for example in `localStorage` or in the store. Empty both at logout and load the page anew.']
    ],
    takeaways: [
      'Code at the top of a file runs once per process, and on the server a process belongs to everybody.',
      '`"use client"` components are rendered on the server too.',
      'Only things that are the same for everybody may live in module scope.',
      'Create the store in a provider with `useState(() => createStore(…))`, once per request.',
      'A store in the context causes no additional renders, because the object never changes.',
      'Effects never run on the server, so they cannot tidy up there.',
      'Personal pages need `Cache-Control: private, no-store`.',
      'Test personal data always with two people, and check the HTML of the server.'
    ],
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
      good: [
        'A module runs once per process, so a module-level store is shared by all visitors on the server. `"use client"` does not prevent that.',
        'Create the store per request in a provider with `useState(() => createStore(…))`, send personal pages with `private, no-store`, and test with two people.'
      ],
      code: { lang: 'jsx', tags: ['react', 'zustand', 'security'], src: "export function CartProvider({ startItems, children }) {\n  const [store] = useState(() => createCartStore(startItems));\n  return <CartContext value={store}>{children}</CartContext>;\n}" }
    }
  });
})();
