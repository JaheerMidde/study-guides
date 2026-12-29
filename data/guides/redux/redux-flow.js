(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('redux-flow', {
    schema: 3,
    id: 'redux-flow',
    track: 'redux',
    order: 1,
    level: 'Easy',
    title: 'How does data flow in Redux?',
    concepts: ['redux', 'state management', 'reducers', 'immutability'],
    verified: '2026-12-29',
    goal: 'After this guide you can follow a click through Redux, from the button to the new screen, and write a small store with Redux Toolkit.',
    ask: ['What happens, in order, between a **click** and the new screen?', 'What is a **reducer**, and why must it be **pure**?', 'Why can a component not simply **change** the state?', 'When would you **not** use Redux?'],
    plain: 'Redux has many new words: store, action, dispatch, reducer. What do they mean, and how do they fit together?',
    start: {
      know: 'You know React with `useState`, and you can copy arrays and objects with `...`.',
      need: 'Redux is only **one place for state** and **one rule for how it may change**. All the words describe parts of this one circle.'
    },
    words: [
      ['Store', 'The one object that holds the common state.'], ['State', 'The data in the store.'], ['Action', 'An object that says what happened.'], ['Payload', 'The additional data in an action.'], ['Dispatch', 'To send an action to the store.'], ['Reducer', 'The function that calculates the new state.'], ['Pure function', 'Same input, same result, and it changes nothing outside.'], ['Selector', 'A function that reads something out of the state.'], ['Slice', 'One area of the state with its rules, in Redux Toolkit.'], ['Thunk', 'A function in which you can wait for a server.'],
      ['Unidirectional data flow', 'Data run in one direction only: action, reducer, store, component. A component never changes the store directly.'], ['Mutate', 'Change an existing object or array in place, instead of creating a new one.'],
      ['combineReducers', 'Makes one reducer out of several. Each looks after its own part of the state.']
    ],
    big: [
      { figure: 'circle' },
      { ordered: ['The user clicks. The component sends an **action**: "a pen was added".', 'The **reducer** calculates the new state from it.', 'The **store** keeps it and tells everybody.', 'The components read with a **selector** and are drawn again.'] },
      'Data always runs **in one direction**. Nobody goes the short way and changes the state directly.'
    ],
    lesson: [
      {
        title: 'Store and state',
        body: [
          { word: ['Store', 'There is exactly one for the whole app.'] },
          { word: ['State', 'A normal JavaScript object.'] },
          { code: { label: 'what is in the store', lang: 'js', src: "{\n  cart: { items: [{ id: 1, name: 'Pen', count: 2 }] },\n  user: { name: 'Asha' }\n}" } },
          'Why not `useState`? Because the header, the product page and the checkout all need the cart. With `useState` you would pass it through many components.',
          { think: { q: 'Should the total price be in the store?', a: 'No. You can calculate it from the articles. If you stored it as well, the two could differ at some point.' } }
        ]
      },
      {
        title: 'Actions: what happened',
        body: [
          { word: ['Action', 'An object with a `type`.'] },
          { word: ['Payload', 'What the reducer must know about it.'] },
          { lines: { title: 'An action', lang: 'js', rows: [
            ['{', 'An action is an ordinary object, nothing more.'],
            ["  type: 'cart/added',", 'What happened? Area, slash, event.'],
            ["  payload: { id: 1, name: 'Pen' }", 'With what?'],
            ['}', 'The end of the object. Now it can be sent with `dispatch`.']
          ] } },
          'Name it after the **event** and not after what should be set: `cart/added` and not `setItems`. Then the list of actions reads like a diary of your app.',
          { word: ['Dispatch', '`dispatch(action)` hands it to the store. It is the only way to change something.'] },
          { think: { q: 'Does `dispatch` change the state?', a: 'No. It only hands the action over. The reducer calculates the change, and the store keeps it.' } }
        ]
      },
      {
        title: 'The reducer calculates',
        body: [
          { word: ['Reducer', 'It gets the old state and the action, and returns the **new** state.'] },
          { play: { id: 'red', title: 'Try it: a reducer without any library', wait: 100, js: "function cart(state = { items: [] }, action) {\n  switch (action.type) {\n    case 'cart/added':\n      return { items: [...state.items, action.payload] };\n    case 'cart/cleared':\n      return { items: [] };\n    default:\n      return state;\n  }\n}\n\nlet state = cart(undefined, { type: 'start' });\nconsole.log(state.items.length);\n\nconst before = state;\nstate = cart(state, { type: 'cart/added', payload: { id: 1, name: 'Pen' } });\nconsole.log(state.items.length);\nconsole.log('the old one is unchanged:', before.items.length);\n\nstate = cart(state, { type: 'something/else' });\nconsole.log(state.items.length);", task: 'Add the case `cart/removed`: `state.items.filter(item => item.id !== action.payload)`. Then send this action.' } },
          { word: ['Pure function', 'In a reducer there is no `fetch`, no `Date.now()`, no `Math.random()`, and it does not change the old state.'] },
          'Why so strict? With the same actions, the same state must always come out. Then you can test it easily, and in the developer tools go back and forth in time.',
          { think: { q: 'Why does an unknown action return the old state?', a: 'Every action goes to **all** reducers. Anyone who has nothing to do with it leaves everything as it is.' } }
        ]
      },
      {
        title: 'Several reducers, one state',
        body: [
          'With one reducer for the whole shop, it soon has 60 cases. So you divide the state into parts: cart, user, products. Each part gets its own small reducer that knows only this part.',
          { word: ['combineReducers', 'Puts them together again. It gives each reducer **its own** part and builds the whole state from the answers.'] },
          { play: { id: 'combine', title: 'Try it: build it yourself', task: "Add a reducer `theme` with the start value `'light'`. Which places do you change?", js: "function combineReducers(parts) {                              // { cart: cartReducer, user: userReducer }\n  return (state = {}, action) => {\n    let changed = false;\n    const next = {};\n    for (const [name, reducer] of Object.entries(parts)) {\n      next[name] = reducer(state[name], action);               // each one gets only its part\n      if (next[name] !== state[name]) changed = true;\n    }\n    return changed ? next : state;                             // nothing new: the same object\n  };\n}\nconst cart = (state = [], action) => action.type === 'cart/added' ? [...state, action.payload] : state;\nconst user = (state = null, action) => action.type === 'user/signedIn' ? action.payload : state;\n\nconst root = combineReducers({ cart, user });\nlet state = root(undefined, { type: 'start' });\nconsole.log(JSON.stringify(state));\nconst before = state;\nstate = root(state, { type: 'cart/added', payload: 'Pen' });\nconsole.log(JSON.stringify(state), '| user untouched:', state.user === before.user);\nconsole.log('unknown action, same object:', root(state, { type: 'x' }) === state);" } },
          'Two things to notice. **Every** reducer sees **every** action. The cart reducer simply ignores `user/signedIn`. That is why it must return its old state for unknown actions.',
          'And the first call comes with `undefined`. Then the start value applies. So the whole start state comes into being without anybody writing it down in one place.',
          'With Redux Toolkit you write `configureStore({ reducer: { cart, user } })`. It calls `combineReducers` for you.',
          { think: { q: 'The cart needs to know who is signed in to calculate a discount. The cart reducer does not see the user. What do you do?', a: 'Do not calculate it in the reducer. A **selector** sees the whole state and can take from both. Or the thunk puts what is needed into the payload.' } }
        ]
      },
      {
        title: 'Why not change it directly?',
        body: [
          'React Redux compares old and new with `===`. If it is **the same object**, nothing is drawn again.',
          { play: { id: 'same', title: 'Try it: the same object or a new one?', wait: 100, js: "const old = { items: ['Pen'] };\n\nconst wrong = old;\nwrong.items.push('Bag');\nconsole.log('changed directly, new object?', wrong !== old);\n\nconst old2 = { items: ['Pen'] };\nconst right = { items: [...old2.items, 'Bag'] };\nconsole.log('copied, new object?', right !== old2);", task: 'In which case would the screen be drawn again?' } },
          { figure: 'ref' },
          { think: { q: 'You have changed the state directly, and the screen still shows the old value. Why?', a: 'The content is new, but the object is the same. `===` says "equal", so no component is drawn again.' } }
        ]
      },
      {
        title: 'With Redux Toolkit',
        body: [
          'Nobody writes all this by hand any more. **Redux Toolkit** is the official way:',
          { word: ['Slice', 'It makes the reducer and the actions at the same time.'] },
          { code: { label: 'cartSlice.js', lang: 'js', src: "import { createSlice } from '@reduxjs/toolkit';\n\nconst cartSlice = createSlice({\n  name: 'cart',\n  initialState: { items: [] },\n  reducers: {\n    added(state, action) {\n      state.items.push(action.payload);\n    },\n    cleared(state) {\n      state.items = [];\n    }\n  }\n});\n\nexport const { added, cleared } = cartSlice.actions;\nexport default cartSlice.reducer;", notes: ["**`added`** automatically becomes the action type `'cart/added'`.", '**`push`** here? Yes, but **only here**. The tool gives you a draft and makes a correct copy from your changes. The library for this is called Immer.'] } },
          { demo: 0 },
          { think: { q: 'May you also write `state.items.push(…)` in a component?', a: 'No. There is no draft there, but the real state. It is even frozen, so you get an error.' } }
        ]
      },
      {
        title: 'Reading, waiting, and leaving it out',
        body: [
          { word: ['Selector', 'With `useSelector` a component takes what it needs.'] },
          { lines: { title: 'In a component', lang: 'jsx', rows: [
            ['const count = useSelector(s => s.cart.items.length)', 'Read. Drawn again only if this number changes.'],
            ['const dispatch = useDispatch()', 'Get the function for sending.'],
            ["dispatch(added({ id: 1, name: 'Pen' }))", 'Send.']
          ] } },
          'Take as little as possible. `useSelector(s => s)` would draw the component again at **every** change in the whole store.',
          { word: ['Thunk', 'A reducer must not wait. So the waiting happens before it: the thunk loads and then sends an action.'] },
          'And when do you need no Redux?',
          { table: { title: 'What belongs where?', head: ['State', 'Place'], rows: [['Is this menu open?', '`useState`'], ['Text in a form', '`useState`'], ['Data from the server', 'TanStack Query or RTK Query'], ['Theme, language', 'Context'], ['A cart that many parts change', 'Redux or Zustand']] } },
          { think: { q: 'Interviewer: "Would you use Redux for a small app?" What do you say?', a: '"Probably not. `useState` and a query library are enough. Redux pays off if many distant parts change the same state, and you want to see why something changed."' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Unidirectional data flow', 'Data run in one direction only: action, reducer, store, component. A component never changes the store directly.'] },
      { word: ['Mutate', 'Change an existing object or array in place, instead of creating a new one.'] }
    ],
    deeper: [
      { title: 'Two slices, one action', body: [
        'When a user logs out, the cart and the profile must both be emptied. Both slices can react to `user/loggedOut`, with `extraReducers`. That is why actions are named after events.'
      ] },
      { title: 'Selectors that calculate', body: [
        'If a selector returns a **new** list each time, for example with `filter`, the component is drawn again every time. `createSelector` remembers the result.'
      ] },
      { title: 'Middleware', body: [
        'It stands between `dispatch` and the reducer, and sees each action. Thunks work like this, and so do logs.'
      ] },
      { title: 'Redux or context?', body: [
        'With context, every component that reads it is drawn again when the value changes. Redux has selectors for this, and good developer tools.'
      ] }
    ],
    walk: [
      'So that you see that there is no magic in it: a store in 15 lines, with a listener that "draws" the screen:',
      { play: { id: 'store', title: 'Your own small Redux', wait: 100, js: "function createStore(reducer) {\n  let state = reducer(undefined, { type: '@@start' });\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    dispatch(action) {\n      state = reducer(state, action);\n      for (const listener of listeners) listener();\n    },\n    subscribe(listener) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    }\n  };\n}\n\nfunction counter(state = { value: 0 }, action) {\n  if (action.type === 'counter/increased') return { value: state.value + action.payload };\n  return state;\n}\n\nconst store = createStore(counter);\nstore.subscribe(() => console.log('screen shows', store.getState().value));\n\nstore.dispatch({ type: 'counter/increased', payload: 1 });\nstore.dispatch({ type: 'counter/increased', payload: 5 });", task: 'Add an action `counter/reset`.' } },
      'And the real app with Redux Toolkit:',
      { code: { label: 'store.js and App.jsx', lang: 'jsx', src: "import { configureStore } from '@reduxjs/toolkit';\nimport { Provider, useDispatch, useSelector } from 'react-redux';\nimport cart, { added, cleared } from './cartSlice.js';\n\nconst store = configureStore({ reducer: { cart } });\n\nfunction Cart() {\n  const count = useSelector(state => state.cart.items.length);\n  const dispatch = useDispatch();\n  return (\n    <>\n      <p>In the cart: {count}</p>\n      <button onClick={() => dispatch(added({ id: 1, name: 'Pen' }))}>Add a pen</button>\n      <button onClick={() => dispatch(cleared())}>Empty</button>\n    </>\n  );\n}\n\nexport default function App() {\n  return <Provider store={store}><Cart /></Provider>;\n}", notes: ['**`Provider`** makes the store available to all components.', '**`state.cart`** exists because the reducer is called `cart` in `configureStore`.', '**`added(…)`** with brackets makes the action. Then `dispatch` sends it.'] } }
    ],
    mistakes: [
      { wrong: 'Changing the state in a component.', right: 'Send an action. Only the reducer calculates.' },
      { wrong: '`fetch` or `Date.now()` in a reducer.', right: 'Before it: in a thunk, or as a payload.' },
      { wrong: '`useSelector(state => state)`', right: 'Read only the value that you need.' },
      { wrong: 'Putting everything into the store.', right: 'Forms local, server data in a query library.' },
      { wrong: '`dispatch(added)` without brackets.', right: '`dispatch(added(…))`, because `added` only makes the action.' }
    ],
    say: [
      'Redux keeps common state in one store, and the data flow is unidirectional. A click dispatches an action that says what happened. The reducer calculates the new state from the old one and the action.',
      'The store keeps it and tells all components. They read with a selector and re-render only if their value has changed. Because this is compared with ===, I must not mutate the old state but have to return a new object.',
      'Today I write this with Redux Toolkit. For local things I take useState, for server data a query library, and Redux only if many parts change the same state.'
    ],
    follow: [
      ['Why must a reducer be pure?', 'So that the same actions always give the same state. This makes tests easy and allows the time travel in the developer tools.'],
      ['How does a component know that something has changed?', '`useSelector` listens to the store, runs the selector after every action and compares with `===`.'],
      ['Where do you load data?', 'In a thunk or with RTK Query, never in the reducer.'],
      ['What is the difference from Zustand?', 'Zustand is smaller and needs no actions. Redux gives more rules and better tools, which helps large teams.'],
      ['What does `combineReducers` do?', 'It gives each reducer its own part of the state and puts the answers together. All of them see every action. If no part has changed, the same object comes back.']
    ],
    quiz: [
      ['What is the only way to change the state?', 'Send an action with `dispatch`.'],
      ['What does a reducer return?', 'The new state.'],
      ['May a reducer load data?', 'No, it must be pure.'],
      ['Where may you write `push`?', 'Only in the reducers of `createSlice`.'],
      ['Which hook reads from the store?', '`useSelector`.'],
      ['Where does the text of a form belong?', 'In `useState`.'],
      ['Which reducers are called when `cart/added` is sent?', 'All of them. Those who do not know the action return their old part.']
    ],
    takeaways: [
      'Action, reducer, store, selector, screen: always in this direction.',
      'Actions say what happened.',
      'A reducer is pure and returns a new object.',
      'Redux Toolkit writes most of it for you.',
      'Not everything belongs in the store.'
    ],
    figures: [
      {
        id: 'circle', viewBox: '0 0 360 220', title: 'The circle of data',
        desc: 'Component sends an action to the reducer. The reducer gives the new state to the store. The store informs the component through a selector.',
        caption: 'Always clockwise, never back.',
        svg: `${B(116, 8, 128, 52, 'f-grey', 'component', 'click')}${A('M248 40 L300 84')}${T(306, 28, 'dispatch(action)', 'd-dim d-small d-mid')}${B(236, 88, 118, 56, 'f-yellow', 'reducer', 'calculates')}${A('M290 148 L234 182')}${T(312, 176, 'new state', 'd-dim d-small d-mid')}${B(116, 158, 114, 54, 'f-green', 'store', 'keeps it')}${A('M112 182 L70 148')}${B(6, 88, 118, 56, 'f-blue', 'selector', 'reads')}${A('M66 84 L112 44')}`
      },
      {
        id: 'ref', viewBox: '0 0 360 150', title: 'Changed or replaced',
        desc: 'Left: before and after point to the same object, Redux sees no difference. Right: after points to a new object.',
        caption: 'React Redux looks only at the arrow, not at the content.',
        svg: `${T(86, 18, 'changed directly', 'd-bold d-mid')}${T(272, 18, 'copied', 'd-bold d-mid')}${B(4, 30, 64, 36, 'f-grey', 'before')}${B(4, 94, 64, 36, 'f-grey', 'after')}${B(104, 60, 64, 42, 'f-red', 'object')}${A('M70 48 L100 74')}${A('M70 112 L100 90')}${B(192, 30, 64, 36, 'f-grey', 'before')}${B(192, 94, 64, 36, 'f-grey', 'after')}${B(290, 28, 64, 40, 'f-blue', 'old')}${B(290, 92, 64, 40, 'f-green', 'new')}${A('M258 48 H286')}${A('M258 112 H286')}`
      }
    ],
    demos: [
      {
        title: 'Follow a click',
        intro: 'Press a button and look at each station.',
        markup: `<div class="demo-controls"><button type="button" class="rf-p">Add a pen</button><button type="button" class="rf-b">Add a bag</button><button type="button" class="rf-c">Empty</button></div><div class="demo-stage"><p>1. Action: <code class="rf-a"></code></p><p>2. Reducer: <span class="rf-d"></span></p><p>3. State: <code class="rf-s"></code></p><p>4. Selector gives: <b class="rf-n"></b></p></div><p class="demo-readout rf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let items = [];
          function send(a) { const b = items.length; items = a.type === 'cart/added' ? [...items, a.payload] : []; $('.rf-a').textContent = JSON.stringify(a); $('.rf-d').textContent = a.type === 'cart/added' ? 'copies the list and adds one' : 'returns an empty list'; $('.rf-s').textContent = JSON.stringify({ items }); G.put($('.rf-n'), items.length); G.put($('.rf-r'), b === items.length ? 'The number is the same as before, so a component that reads only the number is not drawn again.' : 'The number has changed from ' + b + ' to ' + items.length + '. The component is drawn again.'); }
          $('.rf-p').addEventListener('click', () => send({ type: 'cart/added', payload: 'Pen' })); $('.rf-b').addEventListener('click', () => send({ type: 'cart/added', payload: 'Bag' })); $('.rf-c').addEventListener('click', () => send({ type: 'cart/cleared' }));
          $('.rf-s').textContent = '{"items":[]}'; $('.rf-n').textContent = '0'; G.put($('.rf-r'), 'Press a button.');
        },
        read: 'Press "Empty" twice. The second time the number stays 0.'
      }
    ],
    prereqs: [['react-basics', 'components and events'], ['js-objects-arrays', 'copying with `...`'], ['props-vs-state', 'where state belongs']],
    related: ['redux-toolkit', 'redux-selectors', 'redux-middleware', 'rtk-query-vs-tanstack-query', 'react-context-rerenders'],
    staff: [
      'Model actions as events, so several slices can react to one.',
      'Keep server data out of hand-written reducers and use a cache.',
      'Make a new store for each request when rendering on a server.',
      'Test reducers directly, and components with a real store.'
    ],
    sources: [
      ['Redux Docs: Overview and concepts', 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts'],
      ['Redux Docs: Style guide', 'https://redux.js.org/style-guide/'],
      ['Redux Docs: When should I use Redux?', 'https://redux.js.org/faq/general'],
      ['Redux Docs: Writing tests', 'https://redux.js.org/usage/writing-tests'],
      ['Redux Toolkit Docs: Writing reducers with Immer', 'https://redux-toolkit.js.org/usage/immer-reducers'],
      ['Redux Toolkit Docs: createSlice', 'https://redux-toolkit.js.org/api/createSlice'],
      ['Redux Toolkit Docs: createAsyncThunk', 'https://redux-toolkit.js.org/api/createAsyncThunk'],
      ['Redux Toolkit Docs: RTK Query overview', 'https://redux-toolkit.js.org/rtk-query/overview'],
      ['React Redux Docs: Hooks', 'https://react-redux.js.org/api/hooks']
    ],
    portal: {
      good: ['A click dispatches an action, the reducer returns a new state, the store notifies, and selectors decide which components redraw.', 'Reducers are pure and never edit the old state; with Redux Toolkit you write on an Immer draft inside slices only.'],
      code: { lang: 'js', tags: ['redux', 'state management'], src: "dispatch(added({ id: 1, name: 'Pen' }));\n// store: state = reducer(state, action)\nconst count = useSelector(state => state.cart.items.length);" }
    }
  });
})();
