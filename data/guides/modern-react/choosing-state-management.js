(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('choosing-state-management', {
    schema: 3,
    id: 'choosing-state-management',
    track: 'modern-react',
    order: 6,
    level: 'Hard',
    title: 'Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines',
    concepts: ['react', 'state management', 'redux', 'zustand', 'context', 'state machines'],
    verified: '2026-12-29',
    goal: 'After this guide you can say for each piece of state where it belongs, and name a library only for what is left.',
    ask: ['Which data does the app remember at all?', 'Which of them come from a server?', 'What should still be there after a reload or in a shared link?', 'What does the team already know and use?'],
    plain: 'The team is starting a new app and argues: Redux, Zustand or simply Context? Each side has good reasons. But the question is the wrong one. What is the right one?',
    start: {
      know: 'You know `useState`, Context, and that a store holds data outside of components.',
      need: 'State is not **one** thing. A list from the server, an open menu, a filter and a cart have quite different needs. First **sort** them, then most of them have already found their place, without any library.'
    },
    words: [
      ['Local state', 'Only one component needs it.'], ['Lifting up', 'Move state to the common parent.'], ['Server state', 'A copy of data whose original is on the server.'], ['URL state', 'Stands in the address.'], ['Client state', 'Belongs to the browser and is shared by several.'], ['Derived value', 'Can be calculated, so it is not stored.'], ['Context', 'Hands a value down to all below it.'], ['Store', 'An object outside of React that holds state.'], ['Selector', 'Picks a small part out of the store.'], ['State machine', 'A list of states and of the steps that are allowed.'], ['Signal', 'A value that itself knows who reads it.'],
      ['Derived state', 'A value that can be calculated from other state, such as a sum. It is not stored.'], ['Stale', 'A copy that may be out of date. A query cache marks data as stale and fetches them again.'],
      ['Atom', 'A tiny store with one value, for example in Jotai.'],
      ['useSyncExternalStore', 'The hook with which React listens to a source outside of React.']
    ],
    big: [
      { figure: 'sort' },
      { ordered: ['Sort before choosing.', 'Server data are copies.', 'Address and form.', 'Near and small.', 'Context for the seldom, a store for the frequent.', 'A state machine for steps.'] }
    ],
    lesson: [
      {
        title: 'Sort before choosing',
        body: [
          'Write down everything the app remembers. Then ask these questions for each thing, from top to bottom. The first "yes" decides:',
          { table: { title: 'Six questions', head: ['Question', 'Place'], rows: [
            ['Can I calculate it?', 'nowhere, calculate it'],
            ['Is the original on a server?', 'server cache'],
            ['Should it be in a link?', 'address'],
            ['Is it being typed into a form right now?', 'the form'],
            ['Does only one component need it, or two neighbours?', '`useState`'],
            ['What is left', 'Context or store']
          ] } },
          { word: ['Derived value', 'Something that can be calculated must not be stored a second time:'] },
          { play: { id: 'derived', title: 'Try it: two truths', js: "// stored twice\nlet cart = [{ name: 'Pen', price: 20 }], total = 20;\ncart = [...cart, { name: 'Bag', price: 900 }];       // forgot total\nconsole.log('stored total:    ', total);\n\n// calculated\nconst sum = items => items.reduce((s, i) => s + i.price, 0);\nconsole.log('calculated total:', sum(cart));", task: 'At how many places in an app is a cart changed? At each one, someone could forget `total`.' } },
          { demo: 0 },
          { think: { q: 'Why does this order matter so much?', a: 'Because the small places are cheap and the large ones expensive. A menu in a global store works, but everybody has to read around it.' } }
        ]
      },
      {
        title: 'Server data are copies',
        body: [
          { word: ['Server state', 'Products, orders, comments: the original is in the database. You only hold a **copy**. And a copy grows old, without anything happening in the browser.'] },
          'So you must ask: how old is it? When do I fetch it again? What if two components want it? What if it fails? A normal store does not know any of this. You would have to build everything yourself.',
          'A server cache can do it, for example TanStack Query, or in Next.js the server itself:',
          { code: { label: 'with TanStack Query', lang: 'jsx', src: "const { data, isPending, error } = useQuery({\n  queryKey: ['products'],\n  queryFn: loadProducts,\n  staleTime: 60_000,          // counts as fresh for one minute\n});" } },
          'In many apps this is **the largest part** of everything that used to lie in Redux. Take it out, and often only a cart and a theme are left.',
          { think: { q: 'Someone copies `data` into a store, "so that everybody can get at it". What is wrong?', a: 'Then there are two copies. The cache renews one of them, the other one stays old. Everybody can simply call the same `useQuery`, it only fetches once.' } }
        ]
      },
      {
        title: 'Address and form',
        body: [
          { word: ['URL state', 'Filter, sorting, search, page number, the chosen tab. If they are in the address, sharing, reloading and Back work by themselves.'] },
          { play: { id: 'url', title: 'Try it: the address as a store', js: "const read = address => {\n  const p = new URL(address).searchParams;\n  return { color: p.get('color') ?? 'all', page: Number(p.get('page') ?? 1) };\n};\nconst write = (address, change) => {\n  const url = new URL(address);\n  for (const [k, v] of Object.entries(change)) url.searchParams.set(k, v);\n  return url.href;\n};\n\nlet address = 'https://example.com/list';\nconsole.log(read(address));\naddress = write(address, { color: 'red', page: 2 });\nconsole.log(address);\nconsole.log(read(address));", task: 'Someone types `?page=abc` by hand. What comes out, and what would you do?' } },
          'And **typing in a form**: that belongs to the form, not in a global store. Otherwise the whole app is informed at every letter. When it is sent, the result goes on.',
          { think: { q: 'What does **not** belong in the address?', a: 'Anything private, because addresses end up in histories and logs. And tiny things such as "the mouse is over the button".' } }
        ]
      },
      {
        title: 'Near and small',
        body: [
          { word: ['Local state', 'An open menu, a counter: `useState`, directly where it is needed. When the component goes, the state goes, too. Nobody has to tidy up.'] },
          { word: ['Lifting up', 'If two neighbours need the same: move it to the nearest common parent, and hand it down as props. Only so far up as necessary.'] },
          { stepper: 'lift' },
          { word: ['Client state', 'Only what is needed at many distant places, and has no original on the server, is shared client state: the cart of a visitor who is not signed in, the theme, open messages.'] },
          { think: { q: 'Props go through three components that do not need them. A case for a store?', a: 'Not yet. Often `children` helps: the upper component puts the finished element in, and those in between know nothing about it.' } }
        ]
      },
      {
        title: 'What should survive a reload?',
        body: [
          'Another question decides about the place, and it is often forgotten: what may be **gone** after F5?',
          { table: { title: 'How long should it live?', head: ['It should survive', 'Place'], rows: [
            ['nothing, a new start is right', '`useState`, store'],
            ['a reload, and sharing the link', 'the address'],
            ['a reload, but only in this tab', '`sessionStorage`'],
            ['days, only on this device', '`localStorage` (with `persist` in Zustand)'],
            ['days, on all devices', 'the server']
          ] } },
          'As soon as you save something, you have a new problem: next month your app has another shape, but the old data are still in the browsers.',
          { play: { id: 'migrate', title: 'Try it: load an old state', task: 'Load a text that is broken, `{"version":1,`. What should happen?', js: "const VERSION = 3;\nconst steps = {\n  1: s => ({ ...s, items: s.cart }),                                      // 1 -> 2: renamed\n  2: s => ({ ...s, items: s.items.map(name => ({ name, amount: 1 })) }),  // 2 -> 3: objects instead of texts\n};\nfunction load(text) {\n  let { version, state } = JSON.parse(text);\n  while (version < VERSION) { state = steps[version](state); version++; }\n  return state.items;\n}\nconsole.log(JSON.stringify(load('{\"version\":1,\"state\":{\"cart\":[\"Pen\"]}}')));\nconsole.log(JSON.stringify(load('{\"version\":3,\"state\":{\"items\":[{\"name\":\"Bag\",\"amount\":2}]}}')));" } },
          'Three rules for everything that you save: a **version number**, `try` and `catch` around the reading with a sensible start value, and **nothing private**. And delete it when someone signs out.',
          { think: { q: 'Should the cart of a person who is signed in lie in `localStorage`?', a: 'Better on the server. Then it is on the phone too, and nobody else at this computer sees it. `localStorage` is right for the cart before the sign-in, which you join afterwards.' } }
        ]
      },
      {
        title: 'Context or store?',
        body: [
          'For the rest one question decides: **how often does it change?**',
          { word: ['Context', 'Hands down a value. If it changes, **all** who read it draw again. For the theme or the language, that is all right: it changes once a day.'] },
          { word: ['Store', 'Holds the state outside. A component says what interests it:'] },
          { word: ['Selector', '`useCart(s => s.items.length)`: draws again only if **this** result changes.'] },
          { play: { id: 'renders', title: 'Try it: who is drawn again?', js: "const cards = Array.from({ length: 200 }, (_, id) => id);\nlet state = { chosen: 5, theme: 'dark' };\nconst next = { ...state, chosen: 6 };\n\n// Context: anyone who reads is drawn as soon as the value is another one\nconst context = cards.filter(() => state !== next).length;\n\n// store with selector: only if the own answer is another one\nconst select = id => s => s.chosen === id;\nconst store = cards.filter(id => !Object.is(select(id)(state), select(id)(next))).length;\n\nconsole.log('Context:', context, 'of 200 | selector:', store, 'of 200');", task: 'Change only `theme` in `next`. How many does the selector then draw?' } },
          'And which store? Both do the same thing technically. **Zustand**: small, few rules, quickly learned. **Redux Toolkit**: more structure, and a log of every action. This helps with many people and complicated processes.',
          { word: ['Signal', 'In Preact, Solid or Angular a value itself knows who reads it, so selectors are not needed. In React there are none built in.'] },
          { think: { q: 'Is Context a kind of state management?', a: 'No, it only **transports**. The state lies in a `useState` further up. That is why it has no selectors.' } }
        ]
      },
      {
        title: 'What is inside every store: useSyncExternalStore',
        body: [
          'Zustand, Redux, Jotai: all of them live **outside** React. How does a component learn that something has changed? For this React has one hook, and all these libraries use it.',
          { word: ['useSyncExternalStore', 'You give it two functions: how to listen, and how to read. React compares what was read before with what is read now. If it is different, the component renders.'] },
          { play: { id: 'store', title: 'Try it: a store in 15 lines', task: "Call `set({ theme: 'dark' })`. Does the cart render?", js: "function createStore(state) {\n  const listeners = new Set();\n  return {\n    get: () => state,\n    set: change => { state = { ...state, ...change }; listeners.forEach(fn => fn()); },\n    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); },\n  };\n}\n// what useSyncExternalStore does, in small\nfunction component(name, store, selector) {\n  let last = selector(store.get());\n  console.log(name, 'renders with', last);\n  store.subscribe(() => {\n    const now = selector(store.get());\n    if (Object.is(now, last)) return;                 // nothing new for me\n    last = now;\n    console.log(name, 'renders with', now);\n  });\n}\n\nconst store = createStore({ items: 0, theme: 'light' });\ncomponent('Cart ', store, s => s.items);\ncomponent('Theme', store, s => s.theme);\nstore.set({ items: 1 });" } },
          'In React the line would be `useSyncExternalStore(store.subscribe, () => store.get().items)`. A third function gives the value for the server.',
          'You also need this hook without a library, for everything in the browser that changes by itself: `navigator.onLine`, the width of the window, a value in `localStorage`.',
          'Why not a `useEffect` with `setState`? While React draws a large page in portions, the store could change in between. Then one half of the page would show the old value and the other half the new one. This is called **tearing**, and the hook prevents it.',
          { think: { q: '`useSyncExternalStore(subscribe, () => ({ ...store.get() }))` ends in an endless loop. Why?', a: 'The second function gives a **new** object each time. React always sees a change. It must return the same thing as long as nothing has changed.' } }
        ]
      },
      {
        title: 'Many small pieces: atoms',
        body: [
          'Between "one store for everything" and "`useState` everywhere" there is a third way:',
          { word: ['Atom', 'One value that lies outside of components. Any component can use it like a `useState`. The best-known library is Jotai. Recoil began with this idea, but it is no longer developed.'] },
          { lines: { title: 'Jotai in four lines', lang: 'jsx', rows: [
            ['const cartAtom = atom([]);', 'A piece with a start value.'],
            ['const countAtom = atom(get => get(cartAtom).length);', 'A calculated piece. It knows what it depends on.'],
            ['const [cart, setCart] = useAtom(cartAtom);', 'Like `useState`, but shared.'],
            ['const count = useAtomValue(countAtom);', 'Renders only when the **number** changes.']
          ] } },
          { table: { title: 'Three kinds of stores', head: ['', 'Zustand, Redux', 'Jotai', 'Signals'], rows: [
            ['You think in', 'one object', 'many small pieces', 'values that know their readers'],
            ['Who chooses what is drawn?', 'your selector', 'the atoms that you use', 'nobody, it happens by itself'],
            ['Good for', 'carts, sessions, clear actions', 'editors, tables, many dependencies', 'not built into React']
          ] } },
          { think: { q: 'When does it become confusing with atoms?', a: 'When actions have to change many of them together, for example "empty the whole order". Then one object with one action is easier to follow.' } }
        ]
      },
      {
        title: 'A state machine for steps',
        body: [
          'Something is loading, or it is finished, or it has failed. With three booleans there are eight combinations, and most of them make no sense: loading **and** failed?',
          { word: ['State machine', '**One** field with a name, and a table of what may follow what:'] },
          { play: { id: 'machine', title: 'Try it: a table of steps', js: "const STEPS = {\n  cart:    { next: 'address' },\n  address: { next: 'paying', back: 'cart' },\n  paying:  { success: 'done', failure: 'address' },\n  done:    {},\n};\nconst step = (state, event) => STEPS[state][event] ?? state;       // unknown: nothing happens\n\nlet state = 'cart';\nfor (const event of ['next', 'next', 'next', 'back', 'success', 'next']) {\n  const before = state;\n  state = step(state, event);\n  console.log(event.padEnd(8), before, before === state ? '(ignored)' : '-> ' + state);\n}", task: 'Find the double click on "Pay". What does the table do with it?' } },
          'In React a `useReducer` with such a table is enough. A library like XState is worth it when there are timers, parallel parts or many steps.',
          { demo: 1 },
          { think: { q: 'Does an open menu need a state machine?', a: 'No. Two states and both ways allowed: that is a boolean.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Derived state', 'A value that can be calculated from other state, such as a sum. It is not stored.'] },
      { word: ['Stale', 'A copy that may be out of date. A query cache marks data as stale and fetches them again.'] }
    ],
    deeper: [
      { title: 'The team already has everything in Redux', body: [
        'Then do not rewrite. New things according to the sorting, and at the next change take the server data out piece by piece, for example with RTK Query, which is already on board.'
      ] },
      { title: 'Does the React Compiler make selectors unnecessary?', body: [
        'No. It saves drawing **within** a component. But who reads a Context is still informed about each change.'
      ] },
      { title: 'And the signed-in person?', body: [
        'That is server data: the original is on the server, and it can be out of date (rights changed, session expired). So into the server cache, with a sensible time.'
      ] },
      { title: 'Write down the decision', body: [
        'One page: what we sorted how, which library for the rest, and at what we would decide again. Otherwise the argument begins again in half a year.'
      ] }
    ],
    walk: [
      'A product list in which each thing lies in its place:',
      { code: { label: 'ProductList.jsx', lang: 'jsx', src: "import { create } from 'zustand';\n\nconst useCart = create(set => ({                                   // shared client state\n  ids: [],\n  toggle: id => set(s => ({ ids: s.ids.includes(id) ? s.ids.filter(i => i !== id) : [...s.ids, id] })),\n}));\n\nexport function ProductList({ products }) {                        // comes from the server cache\n  const [color, setColor] = useParam('color', 'all');              // address\n  const [open, setOpen] = useState(false);                         // local\n  const visible = products.filter(p => color === 'all' || p.color === color);    // calculated\n\n  return (\n    <>\n      <button aria-expanded={open} onClick={() => setOpen(!open)}>Filter</button>\n      {open && (\n        <label>Color\n          <select value={color} onChange={e => setColor(e.target.value)}>\n            <option>all</option><option>red</option><option>blue</option>\n          </select>\n        </label>\n      )}\n      <ul>{visible.map(p => <Card key={p.id} product={p} />)}</ul>\n    </>\n  );\n}\n\nfunction Card({ product }) {\n  const inCart = useCart(s => s.ids.includes(product.id));         // the smallest answer: yes or no\n  const toggle = useCart(s => s.toggle);\n  return <li><button aria-pressed={inCart} onClick={() => toggle(product.id)}>{product.name}</button></li>;\n}" } },
      { lines: { title: 'Five kinds in one component', lang: 'jsx', rows: [
        ['products', 'A copy from the server. Someone else takes care that it stays fresh.'],
        ["useParam('color', 'all')", 'A small hook of our own around the address.'],
        ['open', 'Interests nobody else.'],
        ['visible', 'Never stored.'],
        ['useCart(s => s.ids.includes(…))', 'With 200 cards, one click draws exactly one of them.']
      ] } }
    ],
    mistakes: [
      { wrong: '"The app is getting large, so we need a global store."', right: 'First sort. Often almost nothing is left.' },
      { wrong: 'Server data in a normal store.', right: 'It is a copy that gets old. Use a server cache.' },
      { wrong: 'Storing the total as well.', right: 'Calculate it.' },
      { wrong: 'Reading the whole store.', right: 'A selector with the smallest answer.' },
      { wrong: '`isLoading`, `isError` and `isDone` side by side.', right: 'One field with a name.' },
      { wrong: 'Listening to a store with `useEffect` and `setState`.', right: 'Use `useSyncExternalStore`. It prevents one page from showing two different values.' },
      { wrong: 'Saving state without a version number.', right: 'The shape will change. Save a version and write steps from the old one to the new one.' }
    ],
    say: [
      'I do not begin with a library but with a list of what the app remembers, and I sort: derived state, server state, URL state, form state, local state. Only the rest is shared client state.',
      'The most important group is server data. They are copies that become stale, so they need a cache that revalidates them.',
      'For the rest I ask how often it changes. Seldom: Context. Often: a store with selectors. Zustand or Redux Toolkit is decided by the team and the wish for structure.',
      'For processes with steps I use a state machine: one named state and a table of allowed transitions.'
    ],
    follow: [
      ['Is Context slow?', 'No. But each change concerns all readers. With ten that does not matter, with two hundred cards it does. Splitting into several contexts helps up to a point.'],
      ['When Redux Toolkit rather than Zustand?', 'If many teams work on the same state, if you need the log of actions for finding mistakes, or if it is already there.'],
      ['How do you notice that something lies in the wrong place?', 'Synchronising is the sign: an effect that copies one state into another. Then one of the two is superfluous.'],
      ['What do you do if two people in the team insist on different libraries?', 'We sort together first. Then mostly so little is left that both agree. The rest I decide by what the team already knows.'],
      ['What does `useSyncExternalStore` do?', 'It connects a component with a source outside of React. I give it a function for listening and one for reading. All store libraries use it, and it prevents tearing.'],
      ['What are atoms?', 'Small shared values, for example in Jotai. Components listen to single atoms, and calculated atoms know what they depend on.'],
      ['How do you decide whether state is saved?', 'I ask what should survive: a reload, the tab, days, or another device. What I save gets a version, a safe way of reading, and is deleted at the sign-out.']
    ],
    quiz: [
      ['What is the first step?', 'Sort the state.'],
      ['Why are server data special?', 'They are copies and grow old.'],
      ['Where does a filter belong?', 'In the address.'],
      ['When is Context enough?', 'If the value seldom changes.'],
      ['What does a selector do?', 'The component is drawn only if its own answer changes.'],
      ['When does a state machine help?', 'With steps and forbidden ways.'],
      ['What is tearing?', 'Two parts of the page show different values of the same store at the same moment.']
    ],
    takeaways: [
      'Sort first, then choose.',
      'Server data belong in a server cache.',
      'What can be calculated is not stored.',
      'As near and as small as possible.',
      'Seldom: Context. Often: store with selector.'
    ],
    figures: [
      {
        id: 'sort', viewBox: '0 0 360 210', title: 'Where does it belong?',
        desc: 'Examples and their places: total calculated, products server cache, filter address, text field form, menu useState, cart store.',
        caption: 'Six examples from one app. Only the last one needs a store.',
        svg: [['total', 'calculate', 'f-grey'], ['products', 'server cache', 'f-green'], ['filter', 'address', 'f-blue'], ['typed text', 'form', 'f-blue'], ['open menu', 'useState', 'f-blue'], ['cart', 'store', 'f-yellow']].map(([a, b, c], i) => `${T(20, 26 + i * 33, a, 'd-text')}${A(`M118 ${22 + i * 33} H190`)}${B(196, 7 + i * 33, 144, 29, c, b)}`).join('')
      }
    ],
    steppers: [
      {
        id: 'lift', viewBox: '0 0 360 190', title: 'Only as far up as necessary',
        desc: 'State in filter component. Then list needs it too: move to common parent page. Not to the app root.',
        svg: frames([[0, 'Only the filter needs the value. It stays there.'], [1, 'Now the list needs it as well. So it moves to the nearest common parent.'], [2, 'All the way up would be too far: header and footer have nothing to do with it.']].map(([n, t]) => [t, `${B(130, 6, 100, 40, n === 2 ? 'f-red' : 'f-grey', 'app')}${A('M150 46 L86 70')}${A('M210 46 L262 70')}${B(30, 74, 100, 40, 'f-grey', 'header')}${B(220, 74, 100, 40, n === 1 ? 'f-green' : 'f-grey', 'page')}${A('M246 114 L206 140')}${A('M292 114 L306 140')}${B(150, 144, 90, 40, n === 0 ? 'f-green' : 'f-grey', 'filter')}${B(262, 144, 90, 40, 'f-grey', 'list')}`]))
      }
    ],
    demos: [
      {
        title: 'Where does it belong?',
        intro: 'Six things that an app remembers.',
        markup: `<div class="demo-stage"><b class="wb-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Calculate</button><button type="button" data-a="1">Server cache</button><button type="button" data-a="2">Address</button><button type="button" data-a="3">useState</button><button type="button" data-a="4">Context</button><button type="button" data-a="5">Store</button><button type="button" class="wb-n">Next</button></div><p class="demo-readout wb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Calculate', 'Server cache', 'Address', 'useState', 'Context', 'Store']; const Q = [['The number of unread messages, if the list is there', 0, 'It is the length of a filtered list.'], ['The order history', 1, 'The original is on the server.'], ['The word someone searched for', 2, 'So the result can be shared and Back works.'], ['Whether a tooltip is open', 3, 'It interests nobody else.'], ['Light or dark theme', 4, 'Needed everywhere, changed seldom.'], ['The things a guest has put into the cart', 5, 'Needed at several places and changed often.']]; let at = 0;
          function draw() { G.put($('.wb-q'), Q[at][0]); G.put($('.wb-r'), 'Thing ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wb-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wb-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Only one in six needed a store. In most apps the ratio is similar.'
      },
      {
        title: 'Three booleans or one state?',
        intro: 'Switch the booleans and look at what the page should show.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="tb" value="0" checked> isLoading</label><label><input type="checkbox" class="tb" value="1"> isError</label><label><input type="checkbox" class="tb" value="2"> isDone</label></div><div class="demo-stage"><b class="tb-o"></b></div><p class="demo-readout tb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), X = [...root.querySelectorAll('.tb')];
          function draw() { const on = X.filter(x => x.checked).map(x => +x.value); G.put($('.tb-o'), on.length > 1 ? 'Nonsense' : on.length ? ['Loading …', 'Failed', 'Finished'][on[0]] : 'Not started yet'); G.put($('.tb-r'), on.length > 1 ? 'What should the page show now? The code allows this state, although it can never be right.' : "With one field: state = '" + (on.length ? ['loading', 'failed', 'done'][on[0]] : 'idle') + "'."); }
          for (const x of X) x.addEventListener('change', draw); draw();
        },
        read: 'Of eight combinations four make sense. One field with four names has exactly those four.'
      }
    ],
    prereqs: [['state', 'useState and how updates work'], ['react-context-rerenders', 'why Context draws its readers again'], ['zustand-rerender-storm', 'selectors in Zustand']],
    related: ['state', 'react-context-rerenders', 'redux-toolkit', 'zustand-rerender-storm', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Move server data out of a big store first, behind a hook, and let nothing new in.',
      'Create stores for each request on the server, and test with two visitors at once.',
      'Write the six questions on one page with examples from your own app.',
      'Choose between similar tools by what the team can maintain, and note when you would choose again.'
    ],
    sources: [
      ['React: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React: Passing data deeply with context', 'https://react.dev/learn/passing-data-deeply-with-context'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['TanStack Query: Does this replace client state managers?', 'https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state'],
      ['Redux: When should I use Redux?', 'https://redux.js.org/faq/general#when-should-i-use-redux'],
      ['Zustand documentation', 'https://zustand.docs.pmnd.rs/'],
      ['Stately: XState documentation', 'https://stately.ai/docs/xstate'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: {
      good: ['Sort first: calculable, copy from the server, address, form, local. Only the rest is shared client state. Server data go to a cache that knows they grow old, and that is usually the largest group.', 'For the rest the frequency of change decides: Context if seldom (every reader renders), a store with selectors if often. Zustand or Redux Toolkit is a question of team and structure. One named state with a table of allowed steps for processes.'],
      code: { lang: 'jsx', tags: ['react', 'state management', 'zustand', 'context'], src: "const { data } = useQuery({ queryKey: ['products'], queryFn: loadProducts });   // copy from the server\nconst [color, setColor] = useParam('color', 'all');                              // address\nconst [open, setOpen] = useState(false);                                         // local\nconst inCart = useCart(s => s.ids.includes(id));                                 // shared, smallest answer\nconst total = items.reduce((sum, i) => sum + i.price, 0);                        // calculated" }
    }
  });
})();
