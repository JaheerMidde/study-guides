(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('split-state-dispatch-context', {
    schema: 3,
    id: 'split-state-dispatch-context',
    track: 'react',
    order: 16,
    level: 'Medium',
    title: 'Split state and dispatch contexts so action-only components stop re-rendering',
    concepts: ['react', 'context', 'performance', 'state'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why buttons render that show nothing new, and stop it with two contexts instead of one.',
    ask: ['Why does an "Add" button render again at every change of the cart, if both use one context?', 'How do **two** contexts help, one for the state and one for `dispatch`?', 'Why do you also need **`children`** for this?', 'When is a store such as Zustand or Redux the better choice?'],
    plain: 'A button only sends something. Why does it render again whenever something changes somewhere else?',
    start: {
      know: 'You know `createContext` and `useContext`, and `useReducer` with `dispatch`.',
      need: 'We look at **who listens to what**. Many components read the state. Others only send actions. Both should not hang on the same line.'
    },
    words: [
      ['Context', 'Passes a value to all components below, without props.'], ['Provider', 'The component that provides the value.'], ['Reader', 'A component that calls `useContext`.'], ['dispatch', 'The function that sends actions. It never changes.'], ['Object identity', 'A new object is always different from the old one, even with the same content.'], ['children', 'What stands between the tags of a component.'], ['Selector', 'A function that picks one small part out of a large state.']
    ],
    big: [
      { figure: 'one' },
      'The rule of React: if the value of a context changes, **all** its readers render. No matter which part of it they use.',
      'So the solution is simple: do not put things that change often together with things that never change.'
    ],
    lesson: [
      {
        title: 'The usual beginning: one context',
        body: [
          { lines: { title: 'one context for everything', lang: 'jsx', rows: [
            ['const CartContext = createContext(null);', 'Create the context, with no value yet.'],
            ['function CartProvider({ children }) {', 'The provider holds the cart and gives it to everybody inside.'],
            ['  const [state, dispatch] = useReducer(cartReducer, { items: [] });', '`useReducer` gives the state and `dispatch`, the function for changes. The cart begins empty.'],
            ['  return (', ''],
            ['    <CartContext value={{ state, dispatch }}>', 'Both go into one object. The braces make a **new** object at each render.'],
            ['      {children}', 'Everything that is inside the provider.'],
            ['    </CartContext>', ''],
            ['  );', ''],
            ['}', ''],
            ['function AddButton({ name }) {', 'A button for one product.'],
            ['  const { dispatch } = useContext(CartContext);', 'It takes only `dispatch` out, but it reads the whole context.'],
            ['  return <button onClick={() => dispatch({ type: \'added\', name })}>Add {name}</button>;', 'A click reports what happened. The reducer does the rest.'],
            ['}', '']
          ] } },
          { word: ['Context', 'Each component below the provider can reach the cart. No props through ten levels.'] },
          { word: ['Reader', 'A list with 60 products has 60 `AddButton`s. All of them are readers.'] },
          'Now someone adds **one** product. How many buttons render? All 60, although not a single one shows the cart.',
          { think: { q: 'The button only takes `dispatch` out of the object. Why does this not help?', a: 'React looks at the whole value, not at what you take out of it. The value is a new object, so all readers are woken.' } }
        ]
      },
      {
        title: 'Why is the value new?',
        body: [
          { word: ['dispatch', 'React promises: `dispatch` is the same function at every render, for ever.'] },
          { word: ['Object identity', 'But `{ state, dispatch }` is a new object each time, a new wrapping around the same function.'] },
          { play: { id: 'wrap', title: 'Try it: new wrapping, same content', wait: 100, js: "const dispatch = () => {};\nconst value1 = { state: 1, dispatch };\nconst value2 = { state: 2, dispatch };\n\nconsole.log('same object?  ', Object.is(value1, value2));\nconsole.log('same dispatch?', Object.is(value1.dispatch, value2.dispatch));", task: 'Set both states to 1. Does the first line change?' } },
          'Would `useMemo` around the object help? Only if the provider renders for another reason. When adding, `state` really changes, and then the memoised object is new too.',
          { think: { q: 'So what must a button read in order never to be woken?', a: 'A value that never changes: only `dispatch`, without wrapping.' } }
        ]
      },
      {
        title: 'Two contexts',
        body: [
          { lines: { title: 'separated', lang: 'jsx', rows: [
            ['const CartStateContext = createContext(null);', 'One context for the data.'],
            ['const CartDispatchContext = createContext(null);', 'And one only for the function.'],
            ['function CartProvider({ children }) {', 'Still one single provider component.'],
            ['  const [state, dispatch] = useReducer(cartReducer, { items: [] });', 'The state is managed as before.'],
            ['  return (', ''],
            ['    <CartDispatchContext value={dispatch}>', 'The outer one gives away `dispatch` directly, without an object around it. This value never changes.'],
            ['      <CartStateContext value={state}>', 'The inner one gives away the state.'],
            ['        {children}', 'The rest of the app.'],
            ['      </CartStateContext>', ''],
            ['    </CartDispatchContext>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { figure: 'two' },
          { word: ['Provider', 'It is still one component. Outside, nobody notices that there are two contexts inside.'] },
          'The button reads only `CartDispatchContext`. This value never changes. So it is never woken.',
          { demo: 0 },
          { think: { q: 'Does it matter which of the two is on the outside?', a: 'No. A provider does not render its children just because its value changes. Only the readers are woken.' } }
        ]
      },
      {
        title: 'The second way: through the parent',
        body: [
          'There are two reasons for a render: a context has changed, **or** the parent renders. We have closed the first way. Now look at the second:',
          { lines: { title: 'wrong and right', lang: 'jsx', rows: [
            ['// wrong: the page stands inside the provider', 'The wrong version.'],
            ['function CartProvider() {', 'The provider draws the page itself.'],
            ['  const [state, dispatch] = useReducer(…);', 'A change of the state renders this component again …'],
            ['  return <CartStateContext value={state}><Page /></CartStateContext>;', '… and creates a new `<Page />` each time. So the whole page renders too.'],
            ['}', ''],
            ['// right: the page comes from outside', 'The right version.'],
            ['function CartProvider({ children }) {', 'The page comes in from outside as `children`.'],
            ['  const [state, dispatch] = useReducer(…);', 'A change renders only the provider.'],
            ['  return <CartStateContext value={state}>{children}</CartStateContext>;', '`children` is still the same object, so React skips it.'],
            ['}', ''],
            ['<CartProvider><Page /></CartProvider>', 'The page is created here, outside the provider.']
          ] } },
          { word: ['children', '`<Page />` is created by the app, which does not render. So `children` is the **same** object as before, and React skips it.'] },
          { stepper: 'path' },
          { think: { q: 'What else could you do if you cannot use `children`?', a: 'Wrap `Page` or the buttons in `memo`. Then a render of the parent stops there.' } }
        ]
      },
      {
        title: 'Count it: what does the split save?',
        body: [
          'Let us count both versions with a small model. 60 buttons only send, 1 display reads:',
          { play: { id: 'count', title: 'Try it: count the renders', task: 'Set `buttons` to 3 and `clicks` to 1. Is the split still worth it?', js: "const buttons = 60, displays = 1, clicks = 10;\n\nfunction createContext() {\n  const readers = [];\n  let value;\n  return {\n    read: count => readers.push(count),\n    set(next) {\n      const renders = Object.is(value, next) ? 0 : readers.reduce((a, b) => a + b, 0);\n      value = next;\n      return renders;\n    },\n  };\n}\nconst dispatch = () => {};\n\nconst one = createContext();\none.read(buttons); one.read(displays);\nlet together = 0;\nfor (let i = 0; i < clicks; i++) together += one.set({ state: i, dispatch });\n\nconst state = createContext(), send = createContext();\nstate.read(displays); send.read(buttons);\nsend.set(dispatch);                       // the very first time\nlet split = 0;\nfor (let i = 0; i < clicks; i++) split += state.set({ items: i }) + send.set(dispatch);\n\nconsole.log('one context: ', together, 'renders');\nconsole.log('two contexts:', split, 'renders');" } },
          'With many senders and few readers, the difference is large. With three buttons nobody notices it. So this is the first question before you rebuild anything: **how many** components only send?',
          { think: { q: 'What if there are 60 readers and one single sender?', a: 'Then the split saves one render out of 61. The readers are the problem, and for this you need smaller parts of the state: selectors.' } }
        ]
      },
      {
        title: 'Hide it behind hooks',
        body: [
          'Nobody outside should know how many contexts there are. So offer two hooks, and nothing else:',
          { lines: { title: 'Two small hooks', lang: 'jsx', rows: [
            ['export function useCart() {', 'The only way in from outside.'],
            ['  const state = useContext(CartStateContext);', 'Read the context.'],
            ["  if (state === null) throw new Error('useCart needs a <CartProvider>');", 'A clear message instead of "cannot read properties of null".'],
            ['  return state;', 'Everything is fine.'],
            ['}', 'The end.'],
            ['export function useCartDispatch() { … }', 'The same for `dispatch`.']
          ] } },
          'If you later change to a store, you change only this file.',
          'Sometimes you would rather offer `addItem(name)` than `dispatch`. That is fine, but create these functions **once**: `useMemo(() => ({ addItem: name => dispatch(…) }), [])`. Otherwise you have a new object at every render again.',
          { think: { q: 'A button wants to know whether its product is already in the cart. Which context does it read then?', a: 'The state, and so it renders at every change. Better: a parent reads the state and passes only `inCart={true}`. With `memo` on the button, it then renders only if this value changes.' } }
        ]
      },
      {
        title: 'Where the pattern ends',
        body: [
          'Two contexts separate **sending** from **reading**. They do not separate the parts of the state. Anyone who reads only the number of items also renders if someone changes the note.',
          { word: ['Selector', 'Stores can do that: `useStore(state => state.items.length)` renders only if this **result** changes.'] },
          { table: { title: 'What do you take?', head: ['Situation', 'Good choice'], rows: [['changes rarely: language, theme, user', 'one simple context'], ['many send, few read', 'two contexts'], ['many read different small parts, changes often', 'Zustand or Redux Toolkit'], ['data from the server', 'TanStack Query']] } },
          'And before everything: **measure**. Open the React Profiler, click once, and look at which components rendered. 60 tiny buttons are often no problem at all.',
          { demo: 1 },
          { think: { q: 'Would you use two contexts for the theme (light or dark)?', a: 'No. It changes perhaps once a day, and then practically everything has to render anyway.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Context value without a wrapping', body: [
        'If the value is a simple text or number, there is no problem with identity: `\'dark\'` equals `\'dark\'`. The problem arises only with objects and functions.'
      ] },
      { title: '<Context> or <Context.Provider>?', body: [
        'Since React 19 you can write `<CartContext value={…}>`. In older versions it is `<CartContext.Provider value={…}>`. Both mean the same.'
      ] },
      { title: 'React Compiler', body: [
        'The compiler memoises many objects automatically. The wrapping `{ state, dispatch }` is new all the same if `state` changes. The split still helps.'
      ] },
      { title: 'Several small contexts', body: [
        'You can also split the state: one context for the items, another for the note. This works well with two or three. With ten you have built a store by hand.'
      ] }
    ],
    walk: [
      'All in one file, ready to use:',
      { code: { label: 'cart.jsx', lang: 'jsx', src: "const CartStateContext = createContext(null);\nconst CartDispatchContext = createContext(null);\n\nfunction cartReducer(state, action) {\n  switch (action.type) {\n    case 'added':\n      return { ...state, items: [...state.items, action.name] };\n    case 'cleared':\n      return { ...state, items: [] };\n    default:\n      throw new Error('Unknown action: ' + action.type);\n  }\n}\n\nexport function CartProvider({ children }) {\n  const [state, dispatch] = useReducer(cartReducer, { items: [] });\n  return (\n    <CartDispatchContext value={dispatch}>\n      <CartStateContext value={state}>{children}</CartStateContext>\n    </CartDispatchContext>\n  );\n}\n\nexport function useCart() {\n  const state = useContext(CartStateContext);\n  if (state === null) throw new Error('useCart needs a <CartProvider>');\n  return state;\n}\n\nexport function useCartDispatch() {\n  const dispatch = useContext(CartDispatchContext);\n  if (dispatch === null) throw new Error('useCartDispatch needs a <CartProvider>');\n  return dispatch;\n}" } },
      { code: { label: 'page.jsx', lang: 'jsx', src: "function AddButton({ name }) {\n  const dispatch = useCartDispatch();      // only sends\n  return <button onClick={() => dispatch({ type: 'added', name })}>Add {name}</button>;\n}\n\nfunction CartCount() {\n  const { items } = useCart();              // reads\n  return <p role=\"status\">{items.length} in the cart</p>;\n}\n\nexport function App() {\n  return (\n    <CartProvider>\n      <CartCount />\n      <AddButton name=\"Pen\" />\n      <AddButton name=\"Bag\" />\n    </CartProvider>\n  );\n}", notes: [
        '**`AddButton`** renders once. Clicks no longer concern it.',
        '**`CartCount`** renders at each change, and that is right.',
        '**`CartProvider`** renders too, but `children` stays the same.'
      ] } }
    ],
    mistakes: [
      { wrong: '`dispatch` is stable, so `{ state, dispatch }` does no harm.', right: 'React compares the wrapping, and it is new.' },
      { wrong: '`useMemo` around the object replaces the split.', right: 'When `state` changes, the memoised object is new as well.' },
      { wrong: 'After the split, a button never renders again.', right: 'It still does if its parent renders. Pass the page as `children`.' },
      { wrong: 'Offering `{ addItem, clear }` inline.', right: 'A new object each time. Create it once with `useMemo`.' },
      { wrong: 'Two contexts replace every store.', right: 'They do not separate the parts of the state. For this you need selectors.' }
    ],
    say: [
      'With one context the value is an object of state and dispatch. It has a new reference at every change, so all consumers re-render, also the buttons that only dispatch.',
      'I split it in two. React guarantees that dispatch never changes, so its consumers no longer re-render. And I pass the page as children, so that it does not render because of its parent.',
      'I hide both behind two hooks. If many components read different small parts, I take a store with selectors. But first I measure in the Profiler whether it matters at all.'
    ],
    follow: [
      ['Is `memo` on the button enough?', 'Not against the context. `memo` compares only props. A changed context goes straight through.'],
      ['How do you do "add only if there are fewer than ten"?', 'In the reducer. It knows the state. The button simply sends, and the reducer decides.'],
      ['Why not pass `dispatch` as a prop?', 'For one or two levels, gladly. It is simple and easy to follow. Context is for the long ways.'],
      ['How do you see it in the Profiler?', 'Start recording, click once, stop. Components that did not render are grey. It can also show why something rendered.']
    ],
    quiz: [
      ['Which readers render if a context value changes?', 'All of them.'],
      ['Which part of `[state, dispatch]` never changes?', '`dispatch`.'],
      ['Why does `useMemo` not help when adding?', '`state` is new, so the object is new too.'],
      ['What are the two reasons for a render of the button?', 'Its context has changed, or its parent renders.'],
      ['How do you close the way through the parent?', 'With `children`, or with `memo`.'],
      ['What can a selector do that two contexts cannot?', 'Listen to only one small part of the state.']
    ],
    takeaways: [
      'A context wakes all its readers.',
      'Separate what changes from what stays.',
      '`dispatch` belongs in a context of its own.',
      '`children` keeps the page quiet.',
      'Measure first, then rebuild.'
    ],
    figures: [
      {
        id: 'one', viewBox: '0 0 360 180', title: 'One context: everybody is woken',
        desc: 'One context with state and dispatch. After a change, the counter and all three buttons render.',
        caption: 'The buttons show nothing from the cart, and render all the same.',
        svg: `${B(90, 10, 180, 50, 'f-yellow', '{ state, dispatch }', 'new object')}${A('M130 60 L52 108')}${A('M160 60 L138 108')}${A('M200 60 L222 108')}${A('M230 60 L308 108')}${B(8, 112, 82, 48, 'f-red', 'count', 'renders')}${B(98, 112, 78, 48, 'f-red', 'Add', 'renders')}${B(184, 112, 78, 48, 'f-red', 'Add', 'renders')}${B(270, 112, 82, 48, 'f-red', 'Add', 'renders')}`
      },
      {
        id: 'two', viewBox: '0 0 360 180', title: 'Two contexts: only readers are woken',
        desc: 'State context changes and wakes the counter. Dispatch context never changes, the buttons stay quiet.',
        caption: 'Only the component that shows something renders.',
        svg: `${B(8, 10, 130, 50, 'f-yellow', 'state', 'new')}${B(170, 10, 182, 50, 'f-blue', 'dispatch', 'always the same')}${A('M50 60 V108')}${A('M200 60 L142 108')}${A('M240 60 L224 108')}${A('M290 60 L308 108')}${B(8, 112, 82, 48, 'f-red', 'count', 'renders')}${B(98, 112, 78, 48, 'f-green', 'Add', 'quiet')}${B(184, 112, 78, 48, 'f-green', 'Add', 'quiet')}${B(270, 112, 82, 48, 'f-green', 'Add', 'quiet')}`
      }
    ],
    steppers: [
      {
        id: 'path', viewBox: '0 0 360 210', title: 'Why children stays quiet',
        desc: 'App creates provider and page. The provider state changes. The provider renders, children is the same object, so page is skipped. Only the counter, a reader, renders.',
        svg: frames([
          ['App creates the provider and hands it the page as children.', `${B(110, 8, 140, 40, 'f-blue', 'App')}${A('M180 48 V66')}${B(110, 70, 140, 40, 'f-grey', 'CartProvider')}${A('M180 110 V128')}${B(110, 132, 140, 34, 'f-grey', 'children: page')}${T(180, 194, 'nothing has happened yet', 'd-dim d-small d-mid')}`],
          ['An action arrives. Only the provider has state, so only it renders.', `${B(110, 8, 140, 40, 'f-grey', 'App', 'quiet')}${A('M180 48 V66')}${B(110, 70, 140, 40, 'f-red', 'CartProvider', 'renders')}${A('M180 110 V128')}${B(110, 132, 140, 34, 'f-grey', 'children: page')}`],
          ['children comes from App, and App did not render. It is the same object, so React skips it.', `${B(110, 8, 140, 40, 'f-grey', 'App', 'quiet')}${A('M180 48 V66')}${B(110, 70, 140, 40, 'f-red', 'CartProvider', 'renders')}${A('M180 110 V128')}${B(110, 132, 140, 42, 'f-green', 'page', 'skipped')}`],
          ['Only the readers of the state context are woken directly.', `${B(110, 8, 140, 40, 'f-grey', 'App', 'quiet')}${A('M180 48 V66')}${B(110, 70, 140, 40, 'f-red', 'CartProvider', 'renders')}${B(8, 140, 130, 44, 'f-red', 'count', 'reads state')}${A('M130 110 L84 136')}${B(222, 140, 130, 44, 'f-green', 'Add', 'reads dispatch')}${L('M230 110 L276 140')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Count the renders',
        intro: 'One counter and 60 buttons. Add products and compare.',
        markup: `<div class="demo-controls"><button type="button" class="cr-a">Add a product</button><button type="button" class="cr-x">Reset</button></div><div class="demo-stage"><p>One context: <b class="cr-1"></b> renders</p><p>Two contexts: <b class="cr-2"></b> renders</p><p>Two contexts, but the page inside the provider: <b class="cr-3"></b> renders</p></div><p class="demo-readout cr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0;
          function draw() { $('.cr-1').textContent = 61 + n * 61; $('.cr-2').textContent = 61 + n; $('.cr-3').textContent = 61 + n * 61; G.put($('.cr-r'), n ? 'After ' + n + (n === 1 ? ' product' : ' products') + '. Only the second version avoids the useless work.' : 'The first render is the same for all: 1 counter and 60 buttons.'); }
          $('.cr-a').addEventListener('click', () => { n++; draw(); }); $('.cr-x').addEventListener('click', () => { n = 0; draw(); }); draw();
        },
        read: 'The third line shows: without children the split is worth nothing.'
      },
      {
        title: 'What fits?',
        intro: 'Which tool would you take?',
        markup: `<div class="demo-stage"><b class="wf-q"></b></div><div class="demo-controls"><button type="button" data-a="one">One context</button><button type="button" data-a="two">Two contexts</button><button type="button" data-a="store">Store</button><button type="button" data-a="prop">Props</button><button type="button" class="wf-n">Next</button></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { one: 'one context', two: 'two contexts', store: 'a store', prop: 'props' };
          const Q = [['Light or dark theme', 'one', 'It changes very rarely.'], ['Many buttons add something, one place shows the number', 'two', 'Exactly this case.'], ['A drawing app: 500 shapes, each shows its own part of the state', 'store', 'Each shape needs a selector for its own part.'], ['A form passes its value to a direct child', 'prop', 'One level. No context is needed.']]; let at = 0;
          function draw() { G.put($('.wf-q'), Q[at][0]); G.put($('.wf-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wf-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'I would take ' + N[Q[at][1]] + '. ') + Q[at][2]));
          $('.wf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Always begin with the simplest: props, then one context.'
      }
    ],
    prereqs: [['react-context-rerenders', 'why every reader renders'], ['refactor-form-usereducer', 'reducer and `dispatch`'], ['what-causes-rerender', 'the parent as a cause']],
    related: ['react-context-rerenders', 'refactor-form-usereducer', 'zustand-rerender-storm', 'memo-usememo-usecallback', 'choosing-state-management'],
    staff: [
      'Measure one tap on the slowest supported device before and after, and keep the simpler code if the difference is small.',
      'Treat the two hooks as the interface, so that contexts can be replaced by a store in one file.',
      'Let rules that need the current state live in the reducer, which keeps the action helpers stable.',
      'Guard the pattern with one test that counts the renders of a component which only sends.'
    ],
    sources: [
      ['React Docs: Scaling Up with Reducer and Context', 'https://react.dev/learn/scaling-up-with-reducer-and-context'],
      ['React Docs: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['React Docs: useContext, passing objects and functions', 'https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions']
    ],
    portal: {
      good: ['Put state and `dispatch` into two contexts. `dispatch` never changes, so components that only send actions are not woken.', 'Pass the page as `children`, create helpers once with `useMemo`, and move to a store when many parts are read separately.'],
      code: { lang: 'jsx', tags: ['react', 'context', 'performance'], src: "<CartDispatchContext value={dispatch}>\n  <CartStateContext value={state}>{children}</CartStateContext>\n</CartDispatchContext>" }
    }
  });
})();
