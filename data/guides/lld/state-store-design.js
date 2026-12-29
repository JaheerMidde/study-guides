(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('state-store-design', {
    schema: 3,
    id: 'state-store-design',
    track: 'lld',
    order: 5,
    level: 'Medium',
    title: 'Design a small state store: observer, singleton and testability',
    concepts: ['low-level design', 'state management', 'observer pattern', 'testing'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a small Zustand yourself: a store in twenty lines, connected to React, and safe in tests and on the server.',
    ask: ['Which **functions** does it need at the very least?', 'How is only that component drawn whose part has **changed**?', 'What is `useSyncExternalStore` there for?', 'Why is a **finished** global store dangerous, in tests and on the server?', 'How would you add **undo**?'],
    plain: 'Libraries like Zustand or Redux look large. The core of them is surprisingly small. In this design question you build it yourself and explain each decision.',
    start: {
      know: 'You know the event emitter (`on` and `emit`), and you know that React draws again when state changes.',
      need: 'A store is almost the same as an event emitter. It only additionally **remembers** the present value. So anyone who comes later can also ask for it.'
    },
    words: [
      ['Store', 'An object that holds state and tells others about changes.'], ['Observer pattern', 'One tells, any number of others listen.'], ['Subscribe', 'To register for changes.'], ['Immutable', 'Never changed, but replaced by something new.'], ['Snapshot', 'The state at one moment.'], ['Selector', 'A function that takes one part out of the state.'], ['useSyncExternalStore', 'The React hook for state that lives outside React.'], ['Tearing', 'Two components show different states at the same time.'], ['Singleton', 'There is exactly one of it in the whole program.'], ['Factory', 'A function that builds a new one each time.'], ['Middleware', 'Something you put around the store to extend it.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Write the core: `getState`, `setState`, `subscribe`.', 'Put the actions beside the data.', 'Connect it to React.', 'Choose with a selector who is drawn.', 'Hand out a factory and not a finished store.', 'Put extras such as undo around it.'] }
    ],
    lesson: [
      {
        title: 'The core: three functions',
        body: [
          { word: ['Store', 'The state is in a closure. Nobody gets at it except through three functions:'] },
          { word: ['Observer pattern', 'The listeners stand in a `Set`, as with the event emitter.'] },
          { play: { id: 'core', title: 'Try it: the whole core', js: "function createStore(initial) {\n  let state = initial;\n  const listeners = new Set();\n\n  const getState = () => state;\n\n  function setState(change) {\n    const part = typeof change === 'function' ? change(state) : change;\n    state = { ...state, ...part };              // a new object\n    for (const listener of [...listeners]) listener();\n  }\n\n  function subscribe(listener) {\n    listeners.add(listener);\n    return () => listeners.delete(listener);\n  }\n\n  return { getState, setState, subscribe };\n}\n\nconst store = createStore({ count: 0, name: 'Asha' });\nconst off = store.subscribe(() => console.log('changed:', store.getState()));\n\nstore.setState({ count: 1 });\nstore.setState(s => ({ count: s.count + 1 }));\noff();\nstore.setState({ count: 99 });\nconsole.log('at the end:', store.getState().count);", task: 'Why was the change to 99 not reported, and yet it is there?' } },
          { word: ['Subscribe', 'It returns a function that ends the subscription. Exactly what React needs later.'] },
          { think: { q: 'Why may `setState` also get a function?', a: 'If the new value depends on the old one, for example `count + 1`. The function always gets the newest state.' } }
        ]
      },
      {
        title: 'New instead of changed',
        body: [
          { word: ['Immutable', 'We never write into the old state. With each change a new object is made.'] },
          'Why? Because this is how you can recognise a change **quickly**: is it the same object, or another one? Looking inside would be slow.',
          { code: { label: 'nobody notices the first one', lang: 'js', src: "store.getState().items.push('Pen');                      // changed secretly, no message\n\nstore.setState(s => ({ items: [...s.items, 'Pen'] }));   // new list, everybody is told" } },
          { word: ['Snapshot', 'As a bonus, each old state stays intact. You can keep it, for example for undo.'] },
          'And if nothing has changed, say nothing: `if (Object.keys(part).every(key => Object.is(part[key], state[key]))) return;`',
          { think: { q: 'Why `Object.is` and not `===`?', a: 'Because of `NaN`: `NaN === NaN` is `false`. A field with `NaN` would then be reported as changed each time. React also uses `Object.is`.' } }
        ]
      },
      {
        title: 'Actions beside the data',
        body: [
          'So that not every component knows how a cart works, put the functions right into the store. For this `createStore` gets a function that receives `set` and `get`:',
          { lines: { title: 'A cart', lang: 'js', rows: [
            ['const createCart = () => createStore((set, get) => ({', 'A function that makes a **new** cart store at each call.'],
            ['  items: [],', 'Data.'],
            ['  search: \'\',', 'The second part of the state: what was typed in the search field.'],
            ['  add: item => set({ items: [...get().items, item] }),', 'Action. `get()` reads the present state.'],
            ['  type: search => set({ search }),', 'Replace only this part. `items` stays the same object.'],
            ['}));', 'The end of `const createCart = () => createStore((set, …`.']
          ] } },
          'Do **not** store what you can calculate, for example the number of articles. It is always `items.length`.',
          { think: { q: 'Is a request to the server allowed in an action?', a: 'Yes: `load: async () => set({ items: await fetchItems() })`. The store does not care when `set` is called.' } }
        ]
      },
      {
        title: 'The bridge to React',
        body: [
          { word: ['useSyncExternalStore', 'React does not know our store. This hook connects both. It wants two things: how you subscribe, and how you get the present value.'] },
          { lines: { title: 'useStore', lang: 'jsx', rows: [
            ['function useStore(store, select = s => s) {', 'Without a selector one gets everything.'],
            ['  return useSyncExternalStore(', 'React asks for three functions.'],
            ['    store.subscribe,', 'Tell me when something changes.'],
            ['    () => select(store.getState()),', 'This is the present value.'],
            ['    () => select(store.getInitialState()),', 'For the server: the start value.'],
            ['  );', 'The end of `return useSyncExternalStore`.'],
            ['}', 'The end of `function useStore(store, select = s => s)`.']
          ] } },
          { word: ['Tearing', 'Why not simply `useEffect` and `useState`? Between drawing and subscribing there is a gap. If something changes just then, nobody notices. And with large updates, two components could show different values. This hook prevents both.'] },
          { word: ['Selector', 'After each change React calls all selectors. Drawn are only those whose result is another one:'] },
          { demo: 0 },
          { think: { q: 'What happens with `useStore(cart, s => ({ a: s.a, b: s.b }))`?', a: 'A new object each time. React thinks that something changes all the time, and stops with "Maximum update depth exceeded". Better ask for single values, one after the other.' } }
        ]
      },
      {
        title: 'What happens at one change',
        body: [
          'Follow a click on "Add pen" through the whole store. If you can tell this without looking, you have understood it:',
          { ordered: ['The button calls `add(pen)`. This calls `set({ items: [...] })`.', '`setState` puts old and new together into a **new** object. It compares: has any part really changed? Yes.', 'It calls every listener. Each `useStore` in the page is such a listener.', 'React asks each one again: `select(store.getState())`. The badge gets `3` instead of `2`: different, so draw it. The search field gets the same text as before: nothing to do.', 'Only the badge and the list are drawn.'] },
          { play: { id: 'who', title: 'Try it: who is drawn?', task: 'Let the last component take the whole state, `s => s`. Who is drawn when someone types?', js: "const state = { items: ['Pen'], search: '' };\nconst components = {\n  badge: s => s.items.length,\n  list: s => s.items,\n  searchField: s => s.search,\n  isEmpty: s => s.items.length === 0,\n};\nconst last = Object.fromEntries(Object.entries(components).map(([n, f]) => [n, f(state)]));\nfunction change(part, what) {\n  Object.assign(state, part);                                    // only for this small test\n  const drawn = Object.keys(components).filter(n => {\n    const now = components[n](state), differs = !Object.is(now, last[n]);\n    last[n] = now;\n    return differs;\n  });\n  console.log(what.padEnd(16), '-> drawn:', drawn.join(', ') || 'nobody');\n}\nchange({ items: ['Pen', 'Bag'] }, 'add a bag');\nchange({ search: 'p' }, 'type a letter');\nchange({ search: 'p' }, 'the same again');" } },
          'See `isEmpty`: its selector ran, but `false` stayed `false`. So it is not drawn. A good selector returns as **little** as possible.',
          'And the costs? With 500 listeners, 500 selectors run at each change. As long as each one only reads something, this is far below a millisecond. It becomes slow if they calculate.',
          { think: { q: 'Context would also tell everybody. What is the difference?', a: 'With a context, everybody who reads it is drawn at **each** change. The store asks each one first whether its small part is different.' } }
        ]
      },
      {
        title: 'A factory, not a finished store',
        body: [
          { word: ['Singleton', '`export const cart = createCart()`: one store for the whole app. In an app that runs only in the browser this is fine.'] },
          'There are two places where it goes wrong:',
          { list: ['**On the server:** all requests share the module. Asha\'s cart could then appear on Ravi\'s page. A serious mistake.', '**In tests:** the second test begins with what the first one left behind.'] },
          { stepper: 'leak' },
          { word: ['Factory', 'So export `createCart` and make **one per app**. Hand it down through a context:'] },
          { code: { label: 'one per app', lang: 'jsx', src: "const CartContext = createContext(null);\n\nexport function CartProvider({ children }) {\n  const [store] = useState(() => createCart());   // only once\n  return <CartContext value={store}>{children}</CartContext>;\n}\nexport const useCart = select => useStore(useContext(CartContext), select);" } },
          { think: { q: 'We give the store to a context. Is not everything drawn again with each change?', a: 'No. The context holds the **store**, and that is always the same object. The changes run through `subscribe`.' } }
        ]
      },
      {
        title: 'Extras go around it',
        body: [
          { word: ['Middleware', 'Undo, saving, logging do not belong in the core. Put them around it, as a wrapper that gets a store and gives something back:'] },
          { play: { id: 'undo', title: 'Try it: undo', js: "function createStore(initial) {\n  let state = initial;\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    setState(part) { const before = state; state = { ...state, ...part }; for (const l of [...listeners]) l(state, before); },\n    subscribe(l) { listeners.add(l); return () => listeners.delete(l); },\n  };\n}\n\nfunction withUndo(store, limit = 50) {\n  const past = [];\n  let undoing = false;\n  store.subscribe((now, before) => {\n    if (undoing) return;\n    past.push(before);                    // the old one is intact, so keeping it is enough\n    if (past.length > limit) past.shift();\n  });\n  return {\n    ...store,\n    undo() {\n      if (!past.length) return false;\n      undoing = true;\n      store.setState(past.pop());\n      undoing = false;\n      return true;\n    },\n  };\n}\n\nconst cart = withUndo(createStore({ items: [] }));\ncart.setState({ items: ['Pen'] });\ncart.setState({ items: ['Pen', 'Bag'] });\ncart.undo(); console.log(cart.getState().items);\ncart.undo(); console.log(cart.getState().items);\nconsole.log('one more?', cart.undo());", task: 'What would go wrong if someone used `items.push(…)` instead of a new list?' } },
          { demo: 1 },
          { think: { q: 'Would you use your own store in a project?', a: 'Rather Zustand: it has almost the same shape, but is tested, has types and finished extras. Writing it yourself shows that you know what happens inside.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Saving in the browser', body: [
        'A wrapper that writes to `localStorage` in `subscribe`, and reads at the beginning. Write a version number along with it, so that an old shape can be recognised after an update.'
      ] },
      { title: 'Several setState in a row', body: [
        'Each one tells everybody. React collects the updates within one event and draws only once. The store itself does not have to care.'
      ] },
      { title: 'Server data', body: [
        'They do not belong in here. They get old, and for that there are query libraries. In the store there is only what belongs to the page.'
      ] },
      { title: 'Signals', body: [
        'With signals you subscribe not to a whole store but to single values. Then no selector is needed. Preact, Solid and Angular do it like this. React does not have it built in.'
      ] }
    ],
    walk: [
      'The whole thing: core, bridge, cart and components.',
      { code: { label: 'store.js', lang: 'jsx', src: "export function createStore(init) {\n  let state;\n  const listeners = new Set();\n  const getState = () => state;\n\n  function setState(change) {\n    const part = typeof change === 'function' ? change(state) : change;\n    if (Object.keys(part).every(key => Object.is(part[key], state[key]))) return;\n    const before = state;\n    state = { ...state, ...part };\n    for (const listener of [...listeners]) listener(state, before);\n  }\n\n  function subscribe(listener) {\n    listeners.add(listener);\n    return () => listeners.delete(listener);\n  }\n\n  state = init(setState, getState);\n  const initial = state;\n  return { getState, setState, subscribe, getInitialState: () => initial };\n}\n\nexport function useStore(store, select = s => s) {\n  return useSyncExternalStore(\n    store.subscribe,\n    () => select(store.getState()),\n    () => select(store.getInitialState()),\n  );\n}" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['if (… every … Object.is …) return;', 'Nothing new? Then nobody is disturbed.'],
        ['const before = state;', 'The old state for extras such as undo.'],
        ['for (const listener of [...listeners])', 'A copy: someone may unsubscribe during the call.'],
        ['state = init(setState, getState);', 'The start value with its actions.'],
        ['getInitialState', 'So that server and browser first draw the same.']
      ] } },
      { code: { label: 'Cart.jsx', lang: 'jsx', src: "export const createCart = () => createStore((set, get) => ({\n  items: [],\n  search: '',\n  add: item => set({ items: [...get().items, item] }),\n  type: search => set({ search }),\n}));\n\nconst CartContext = createContext(null);\n\nexport function CartProvider({ children }) {\n  const [store] = useState(() => createCart());\n  return <CartContext value={store}>{children}</CartContext>;\n}\nconst useCart = select => useStore(useContext(CartContext), select);\n\nexport function Badge() {\n  const count = useCart(s => s.items.length);        // drawn only when the number changes\n  return <p>{count} in the cart</p>;\n}\n\nexport function Search() {\n  const search = useCart(s => s.search);\n  const type = useCart(s => s.type);\n  return <label>Search <input value={search} onChange={e => type(e.target.value)} /></label>;\n}\n\nexport function AddButton({ item }) {\n  const add = useCart(s => s.add);                   // never changes: never drawn again\n  return <button onClick={() => add(item)}>Add {item}</button>;\n}" } },
      'In a test you do not need React at all: `const cart = createCart(); cart.getState().add(\'Pen\');` and then look at `getState().items`. Each test makes its own.'
    ],
    mistakes: [
      { wrong: '`state.items.push(item)`', right: '`set({ items: [...items, item] })`, otherwise nobody notices.' },
      { wrong: '`useStore(s => ({ a: s.a }))`', right: 'Ask for single values.' },
      { wrong: '`export const cart = createCart()` with server rendering.', right: 'A factory, and one per request.' },
      { wrong: '`useState(createCart())`', right: '`useState(() => createCart())`, otherwise a new one is built at each drawing and thrown away.' },
      { wrong: 'Storing the number of articles.', right: 'Calculate it in the selector.' }
    ],
    say: [
      'A store needs three functions: getState, setState and subscribe. It holds the state in a closure, builds a new object with each change, and notifies all listeners.',
      'In React I connect it with useSyncExternalStore and a selector. After each change all selectors run, but only those components re-render whose result is different.',
      'A selector must not build a new object each time, otherwise React ends in an infinite render loop.',
      'I export a factory. A finished store would be shared by all requests on the server and by all tests.'
    ],
    follow: [
      ['How does it differ from Context?', 'With a context every reader is drawn when the value changes. With a store each one says by its selector what concerns it.'],
      ['How do you notice that a component is drawn too often?', 'With the React Profiler. Then I look at its selector: does it return something new each time?'],
      ['What would you test?', 'Without React: does a change tell, does an unchanged value stay silent, does unsubscribing work, does undo go back? Then one test with a component.'],
      ['How does this compare with Redux?', 'Redux additionally prescribes that every change is a named action and goes through a reducer. That is more to write, but you can follow everything.'],
      ['What happens from the click to the new picture?', 'The action calls `set`, a new state object comes into being, all listeners are told. React runs each selector again and only draws components whose value differs.']
    ],
    quiz: [
      ['Which three functions does a store need?', '`getState`, `setState`, `subscribe`.'],
      ['How is a store different from an event emitter?', 'It remembers the present value.'],
      ['Why a new object with each change?', 'So that you can recognise a change by comparing the object.'],
      ['What does useSyncExternalStore need?', 'How to subscribe, and how to get the present value.'],
      ['Why does a singleton leak on the server?', 'All requests share the same module.'],
      ['Where does undo belong?', 'In a wrapper around the store.'],
      ['A selector returns `true` before and after a change. Is the component drawn?', 'No. Only a different value leads to drawing.']
    ],
    takeaways: [
      'Get, set, subscribe: that is the core.',
      'Always replace, never change.',
      'The selector decides who is drawn.',
      'Export a factory.',
      'Extras go around it.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 210', title: 'The core of a store',
        desc: 'A component calls setState. The store holds the state and tells all subscribers. They ask with getState.',
        caption: 'One changes, all subscribers are told, and each one fetches what it needs.',
        svg: `${B(6, 80, 100, 46, 'f-blue', 'button')}${T(136, 74, 'setState', 'd-dim d-small d-mid')}${A('M106 103 H166')}${B(170, 64, 80, 78, 'f-yellow', 'store', 'state')}${['badge', 'list', 'total'].map((n, i) => B(284, 8 + i * 70, 70, 44, 'f-green', n) + A(`M250 ${86 + i * 17} L282 ${36 + i * 66}`)).join('')}${T(180, 186, 'subscribe, then getState', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'leak', viewBox: '0 0 360 190', title: 'One store for all requests',
        desc: 'On the server one store in the module. Asha adds a pen. Ravi asks for the page and sees the pen. With a factory each gets an own store.',
        svg: frames([[0, 'The server has one store in the module. It is empty.'], [1, 'Asha\'s request puts a pen into it.'], [2, 'Ravi\'s request reads the same store, and sees Asha\'s cart.'], [3, 'With a factory each request gets a store of its own.']].map(([n, t]) => [t, n < 3 ? `${B(10, 14, 96, 44, 'f-blue', 'Asha')}${B(10, 126, 96, 44, 'f-blue', 'Ravi')}${B(140, 66, 110, 52, n ? 'f-yellow' : 'f-grey', 'one store', n ? 'Pen' : 'empty')}${n > 0 ? A('M106 40 L150 62') : ''}${n > 1 ? A('M250 92 H276') + B(280, 66, 76, 52, 'f-red', 'Ravi', 'sees Pen') + A('M106 144 L150 122') : ''}` : `${B(10, 24, 96, 48, 'f-blue', 'Asha')}${A('M106 48 H136')}${B(140, 24, 110, 48, 'f-green', 'own store', 'Pen')}${B(10, 112, 96, 48, 'f-blue', 'Ravi')}${A('M106 136 H136')}${B(140, 112, 110, 48, 'f-green', 'own store', 'empty')}`]))
      }
    ],
    demos: [
      {
        title: 'Who is drawn?',
        intro: 'Three components with different selectors read the same store.',
        markup: `<div class="demo-controls"><button type="button" class="wh-a">Add an article</button><button type="button" class="wh-t">Type in the search</button><button type="button" class="wh-s">Set the same value</button></div><div class="demo-stage"><p>number of articles: <b class="wh-1">1</b>× drawn</p><p>search field: <b class="wh-2">1</b>× drawn</p><p>whole state: <b class="wh-3">1</b>× drawn</p></div><p class="demo-readout wh-r" aria-live="polite">Each was drawn once at the beginning.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const n = [1, 1, 1]; let st = { items: 0, search: '' }; const L = [];
          const set = p => { if (Object.keys(p).every(k => Object.is(p[k], st[k]))) return false; st = { ...st, ...p }; for (const l of L) l(); return true; };
          [s => s.items, s => s.search, s => s].forEach((sel, i) => { let last = sel(st); L.push(() => { const now = sel(st); if (!Object.is(now, last)) { last = now; G.put($('.wh-' + (i + 1)), ++n[i]); } }); });
          $('.wh-a').addEventListener('click', () => { set({ items: st.items + 1 }); G.put($('.wh-r'), 'All three selectors ran. Drawn were the number, and the one that reads everything.'); });
          $('.wh-t').addEventListener('click', () => { set({ search: st.search + 'p' }); G.put($('.wh-r'), 'The number of articles does not care about the search. It was not drawn.'); });
          $('.wh-s').addEventListener('click', () => { set({ items: st.items }); G.put($('.wh-r'), 'Nothing new, so nobody was told anything.'); });
        },
        read: 'Anyone who selects the whole state is always drawn.'
      },
      {
        title: 'Does it belong in the store?',
        intro: 'Where would you put it?',
        markup: `<div class="demo-stage"><b class="ds-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Store</button><button type="button" data-a="1">useState</button><button type="button" data-a="2">Query library</button><button type="button" data-a="3">Calculate</button><button type="button" class="ds-n">Next</button></div><p class="demo-readout ds-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['the store', 'useState', 'a query library', 'calculating']; const Q = [['the cart, before it is sent', 0, 'Header, product page and checkout all need it.'], ['whether this menu is open', 1, 'Only this one component needs it.'], ['the list of products', 2, 'It belongs to the server and gets old.'], ['the total price', 3, 'It follows from the articles.'], ['light or dark', 0, 'The whole page needs it, and it belongs to the page.']]; let at = 0;
          function draw() { G.put($('.ds-q'), Q[at][0]); G.put($('.ds-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ds-r'), (+b.dataset.a === a ? 'Yes: ' : 'I would take ') + N[a] + '. ' + w); });
          $('.ds-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Often surprisingly little is left for the store.'
      }
    ],
    prereqs: [['event-emitter', 'subscribing, emitting and cleaning up'], ['redux-selectors', 'why a new array makes everything draw'], ['choosing-state-management', 'what belongs in a store at all']],
    related: ['event-emitter', 'redux-selectors', 'choosing-state-management', 'zustand-cross-user-ssr-leak', 'zustand-rerender-storm'],
    staff: [
      'One question before each new field.',
      'A store lives as long as its part of the page.',
      'The shell creates it, the parts are given it.',
      'Know how it works, and then take a finished one.'
    ],
    sources: [
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['Zustand: Introduction', 'https://zustand.docs.pmnd.rs/learn/getting-started/introduction'],
      ['Zustand: The source code of vanilla.ts', 'https://github.com/pmndrs/zustand/blob/main/src/vanilla.ts'],
      ['React working group: What is tearing?', 'https://github.com/reactwg/react-18/discussions/69'],
      ['Zustand: Setup with Next.js', 'https://zustand.docs.pmnd.rs/learn/guides/nextjs']
    ],
    portal: {
      good: ['Store = getState + setState + subscribe around a closure. setState builds a new object, stays silent if nothing is new, passes (now, before). React: useSyncExternalStore(subscribe, () => select(getState()), () => select(getInitialState())): closes the gap between drawing and subscribing, no tearing.', 'All selectors run, only changed results draw; a selector that builds an object → "Maximum update depth" → select single values. Export a factory, create once with useState(() => create()), hand down by context; a module singleton leaks between requests and tests. Extras (undo, saving) go around the store.'],
      code: { lang: 'jsx', tags: ['state management', 'observer pattern', 'react'], src: "export function createStore(init) {\n  let state; const listeners = new Set();\n  const getState = () => state;\n  function setState(change) {\n    const part = typeof change === 'function' ? change(state) : change;\n    if (Object.keys(part).every(k => Object.is(part[k], state[k]))) return;\n    const before = state;\n    state = { ...state, ...part };                         // a new object, never change the old one\n    for (const l of [...listeners]) l(state, before);\n  }\n  const subscribe = l => { listeners.add(l); return () => listeners.delete(l); };\n  state = init(setState, getState);\n  const initial = state;\n  return { getState, setState, subscribe, getInitialState: () => initial };\n}\n\nexport const useStore = (store, select = s => s) =>\n  useSyncExternalStore(store.subscribe, () => select(store.getState()), () => select(store.getInitialState()));\n\n// One per app, test or request\nconst createCart = () => createStore((set, get) => ({\n  items: [],\n  add: item => set({ items: [...get().items, item] }),\n}));\nconst CartContext = createContext(null);\nfunction CartProvider({ children }) { const [store] = useState(() => createCart()); return <CartContext value={store}>{children}</CartContext>; }\n// const count = useStore(useContext(CartContext), s => s.items.length);" }
    }
  });
})();
