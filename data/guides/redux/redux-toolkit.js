(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('redux-toolkit', {
    schema: 3,
    id: 'redux-toolkit',
    track: 'redux',
    order: 2,
    level: 'Medium',
    title: 'Redux Toolkit: createSlice, Immer and createAsyncThunk',
    concepts: ['redux', 'redux toolkit', 'immutability', 'async'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a slice, load something from the server with createAsyncThunk, and explain what Immer does.',
    ask: ['Why may you write `state.items.push(item)` in a **slice**?', 'What exactly does **createAsyncThunk** send, and when?', 'What happens if someone clicks **twice**, or if an old answer comes late?', 'What does **configureStore** switch on by itself?', 'When would you take **RTK Query** instead of thunks?'],
    plain: 'Redux by hand needs a lot of code: action names, functions that build actions, a long `switch`, copies with `...`. Redux Toolkit writes most of this for you. What exactly does it do, and what must you still know yourself?',
    start: {
      know: 'You know the circle of Redux: action, reducer, store. And you know that a reducer must not change the old state.',
      need: 'Redux Toolkit (RTK) is not a second Redux. It is the **official way** to write the same Redux with less code.'
    },
    words: [
      ['Redux Toolkit', 'The official package for writing Redux.'], ['Slice', 'One area of the state with its reducers.'], ['Action creator', 'A function that builds an action.'], ['Immer', 'The library that turns "changes" into a new state.'], ['Draft', 'The stand-in for the state on which you may write.'], ['Thunk', 'A function that you dispatch and that may wait.'], ['extraReducers', 'Where a slice reacts to actions from elsewhere.'], ['unwrap', 'Turns the result of a thunk into a normal promise.'], ['requestId', 'The number of one single call of a thunk.'], ['Serialisable', 'It can be written as text (JSON).'], ['RTK Query', 'The part of Redux Toolkit for server data.'],
      ['createEntityAdapter', 'Stores a list as a directory by id, and brings the usual changes along.'],
      ['Listener middleware', 'Runs code when a certain action has come.']
    ],
    big: [
      { figure: 'slice' },
      { ordered: ['Write a **slice**: name, start value, changes.', 'Put it into the **store**.', 'In components, read with `useSelector` and send with `useDispatch`.', 'For server calls write a **thunk**.'] }
    ],
    lesson: [
      {
        title: 'The slice',
        body: [
          { word: ['Redux Toolkit', 'You install `@reduxjs/toolkit` and `react-redux`.'] },
          { word: ['Slice', 'You describe one area, for example the shopping cart:'] },
          { lines: { title: 'cartSlice.js', lang: 'js', rows: [
            ["const cartSlice = createSlice({", 'One slice. The object describes everything about the cart.'],
            ["  name: 'cart',", 'Stands in front of every action name.'],
            ['  initialState: { items: [] },', 'How it begins.'],
            ['  reducers: {', 'One function for each thing that can happen.'],
            ['    added(state, action) {', 'A change. `state` is a draft, `action.payload` is what was handed over.'],
            ['      state.items.push(action.payload);', 'Looks forbidden, but is allowed here. Step 2.'],
            ['    },', 'The end of `added(state, action)`.'],
            ['  },', 'The end of `reducers:`.'],
            ['});', 'The end of `const cartSlice = createSlice`.'],
            ['export const { added } = cartSlice.actions;', 'The action creators, made for you.'],
            ['export default cartSlice.reducer;', 'The reducer, made for you.']
          ] } },
          { word: ['Action creator', "`added({ id: 1 })` returns `{ type: 'cart/added', payload: { id: 1 } }`. You never have to write the text yourself."] },
          { think: { q: 'Does `added({ id: 1 })` change the state?', a: 'No. It only builds an object. Only `dispatch(added({ id: 1 }))` sends it to the store.' } }
        ]
      },
      {
        title: 'Immer: writing on a draft',
        body: [
          { word: ['Immer', 'In a slice, `state` is not the real state. It is a stand-in that notes down what you do.'] },
          { word: ['Draft', 'That is the name of this stand-in. When your function ends, Immer builds a **new** state from the notes. The old one stays as it was.'] },
          { stepper: 'draft' },
          { play: { id: 'mini', title: 'Try it: a tiny Immer for one level', js: "function produce(old, change) {\n  const notes = {};                       // what was written\n  const draft = new Proxy(old, {\n    get: (target, key) => (key in notes ? notes[key] : target[key]),\n    set: (target, key, value) => { notes[key] = value; return true; },\n  });\n  change(draft);\n  return Object.keys(notes).length ? { ...old, ...notes } : old;\n}\n\nconst before = { count: 1, name: 'Pen' };\nconst after = produce(before, d => { d.count = d.count + 1; });\n\nconsole.log(before.count, after.count);          // the old one is unchanged\nconsole.log(before === after);\nconsole.log(before === produce(before, d => {})); // nothing changed: the same object", task: 'What does the last line print, and why is that good for React?' } },
          'Parts you do not touch stay **the same object**. So components that only read those parts are not drawn again.',
          { table: { title: 'Allowed in a slice', head: ['Code', 'Fine?'], rows: [['`state.items.push(item)`', 'yes: change the draft'], ['`return { items: [] }`', 'yes: return something new'], ['`state = { items: [] }`', 'no: only changes the variable'], ['`state => state.items.push(item)`', 'no: changes **and** returns. An error.']] } },
          { think: { q: 'May you now write `state.items.push()` in a component, too?', a: 'No. There is no draft there, but the real state. The draft exists only inside the functions of a slice.' } }
        ]
      },
      {
        title: 'Lists with ids: createEntityAdapter',
        body: [
          'Products, orders, messages: nearly every slice is a list of things with an `id`. And nearly always the same changes come: add, change one, remove one, replace all. In an array you search for each one with `find`.',
          { word: ['createEntityAdapter', 'A ready-made tool for this. It stores `{ ids: [1, 2], entities: { 1: …, 2: … } }`. `ids` holds the order, `entities` is a directory. Any one is found in one step.'] },
          { lines: { title: 'with the adapter', lang: 'js', rows: [
            ['const adapter = createEntityAdapter({', 'Make the tool.'],
            ['  sortComparer: (a, b) => a.name.localeCompare(b.name),', 'Optional: `ids` always stays sorted by name.'],
            ['});', 'The end.'],
            ['const slice = createSlice({', 'An ordinary slice.'],
            ["  name: 'products',", 'The name.'],
            ["  initialState: adapter.getInitialState({ status: 'idle' }),", "`{ ids: [], entities: {}, status: 'idle' }`. Your own fields stand next to it."],
            ['  reducers: {', 'The changes. Each of these functions already is a complete reducer.'],
            ['    productsReceived: adapter.setAll,', 'Replace everything.'],
            ['    productAdded: adapter.addOne,', 'Add one. If the id is already there, it does nothing.'],
            ['    productChanged: adapter.updateOne,', 'Payload: `{ id: 7, changes: { price: 90 } }`.'],
            ['    productRemoved: adapter.removeOne,', 'Payload: only the id.'],
            ['  },', 'The end of the changes.'],
            ['});', 'The end of the slice.'],
            ['export const { selectAll, selectById } = adapter.getSelectors(state => state.products);', 'Ready-made selectors. `selectAll` gives the list, and the same object as long as nothing has changed.']
          ] } },
          { play: { id: 'entity', title: 'Try it: the idea in small', task: 'What happens with `updateOne` for an id that does not exist? Repair it.', js: "const addOne = (s, item) => item.id in s.entities ? s\n  : { ids: [...s.ids, item.id], entities: { ...s.entities, [item.id]: item } };\nconst updateOne = (s, { id, changes }) => ({ ...s, entities: { ...s.entities, [id]: { ...s.entities[id], ...changes } } });\nconst removeOne = (s, id) => { const { [id]: gone, ...entities } = s.entities; return { ids: s.ids.filter(x => x !== id), entities }; };\nconst selectAll = s => s.ids.map(id => s.entities[id]);\n\nlet s = { ids: [], entities: {} };\ns = addOne(s, { id: 7, name: 'Pen', price: 40 });\ns = addOne(s, { id: 8, name: 'Bag', price: 900 });\nconst pen = s.entities[7];\ns = updateOne(s, { id: 8, changes: { price: 850 } });\nconsole.log(JSON.stringify(s));\nconsole.log('the pen is still the same object:', s.entities[7] === pen);\ns = removeOne(s, 7);\nconsole.log(selectAll(s).map(p => p.name));" } },
          'The second line is the gain for React: only the changed row gets a new object. All other rows can stay as they are.',
          { think: { q: 'Is the adapter useful for data from the server?', a: 'If you use RTK Query, you rarely need it. It pays off for lists that many events change, for example a chat with live messages.' } }
        ]
      },
      {
        title: 'The store',
        body: [
          { lines: { title: 'store.js', lang: 'js', rows: [
            ['export const store = configureStore({', 'Creates the store. Only one per app.'],
            ['  reducer: {', 'Which slice looks after which part?'],
            ['    cart: cartReducer,', 'The area is called `state.cart`.'],
            ['    user: userReducer,', 'The part `state.user`.'],
            ['  },', 'The end of `reducer:`.'],
            ['});', 'The end of `export const store = configureStore`.']
          ] } },
          'And around your app: `<Provider store={store}>`. What `configureStore` switches on by itself:',
          { list: ['The Redux DevTools in the browser.', 'Thunks, so that you can wait for a server.', 'During development two watchers: they warn you if you change the real state, or if you put something odd into it.'] },
          { word: ['Serialisable', 'Only text, numbers, true/false, lists and plain objects belong in the state. No `Date`, no `Map`, no promise. Store a date as text: `date.toISOString()`.'] },
          { think: { q: 'Why no `Date` object?', a: 'The state should be able to be saved and restored as text. A `Date` becomes text on the way and does not come back as a `Date`.' } }
        ]
      },
      {
        title: 'One request, three messages',
        body: [
          { word: ['Thunk', 'A reducer must not wait. A thunk may: it is a function that asks the server and then sends actions.'] },
          { lines: { title: 'Loading products', lang: 'js', rows: [
            ["const loadProducts = createAsyncThunk('products/load',", 'The beginning of the action names.'],
            ['  async (category, { signal }) => {', 'What you pass in, and helpers.'],
            ["    const res = await fetch('/api/products?c=' + category, { signal });", 'Ask the server. With `signal` the request can be stopped.'],
            ["    if (!res.ok) throw new Error('Status ' + res.status);", 'This becomes "rejected".'],
            ['    return res.json();', 'This becomes the payload of "fulfilled".'],
            ['  });', 'The end of `async (category, { signal }) =>`.']
          ] } },
          'With each call it sends **two** actions: at once `products/load/pending`, and later either `products/load/fulfilled` or `products/load/rejected`.',
          { word: ['extraReducers', 'These actions do not belong to `reducers`, because they were made elsewhere. The slice listens to them here:'] },
          { lines: { title: 'inside createSlice', lang: 'js', rows: [
            ['extraReducers: builder => {', 'Here the slice reacts to messages that it did not define itself.'],
            ['  builder', 'The `builder` collects the cases.'],
            ['    .addCase(loadProducts.pending, state => { state.status = \'loading\'; })', '`pending`: the request has started. We may write as if we changed the state, because Redux Toolkit makes a copy.'],
            ['    .addCase(loadProducts.fulfilled, (state, action) => {', '`fulfilled`: the answer is there.'],
            ['      state.status = \'done\';', 'Remember that it is finished.'],
            ['      state.items = action.payload;', '`payload` is what the loading function has given back.'],
            ['    })', ''],
            ['    .addCase(loadProducts.rejected, (state, action) => {', '`rejected`: it went wrong.'],
            ['      state.status = \'failed\';', 'Remember this too.'],
            ['      state.error = action.error.message;', 'The error is in `action.error`, not in `payload`.'],
            ['    });', ''],
            ['}', '']
          ] } },
          { demo: 0 },
          { think: { q: 'Why one `status` with four words, and not `isLoading` and `isError`?', a: 'With two switches both could be true at the same time. One word can only have one value.' } }
        ]
      },
      {
        title: 'It never throws',
        body: [
          'A surprise that is often asked about: the promise from `dispatch(loadProducts())` **always** succeeds, even if the request went wrong. The error is in the action.',
          { word: ['unwrap', 'If you want to know in the component whether it worked, write `.unwrap()` behind it:'] },
          { lines: { title: 'in a component', lang: 'js', rows: [
            ['async function handleSave() {', 'Runs on a click on "Save".'],
            ['  try {', 'With `unwrap`, an error can come, so we need `try`.'],
            ['    await dispatch(saveOrder(order)).unwrap();', '`dispatch` gives back a promise that never fails. `unwrap()` turns a failure into a real error again.'],
            ['    showMessage(\'Saved\');', 'We get here only if it was saved.'],
            ['  } catch (error) {', 'Saving has failed.'],
            ['    showMessage(\'That did not work: \' + error.message);', 'And here only if it failed.'],
            ['  }', ''],
            ['}', '']
          ] } },
          { play: { id: 'thunk', title: 'Try it: createAsyncThunk by hand', js: "function createThunk(name, work) {\n  return arg => async dispatch => {\n    dispatch({ type: name + '/pending' });\n    let action;\n    try {\n      action = { type: name + '/fulfilled', payload: await work(arg) };\n    } catch (error) {\n      action = { type: name + '/rejected', error: error.message };\n    }\n    dispatch(action);\n    return action;                    // never throws\n  };\n}\n\nconst dispatch = a => (typeof a === 'function' ? a(dispatch) : console.log(a));\n\nconst load = createThunk('products/load', async category => {\n  if (category === 'x') throw new Error('unknown category');\n  return ['Pen', 'Bag'];\n});\n\nasync function main() {\n  await dispatch(load('office'));\n  await dispatch(load('x'));\n  console.log('We still get here, without try/catch.');\n}\nmain();", task: 'Which two actions come with each call? Find the line in which `dispatch` recognises a function.' } },
          { think: { q: 'Someone writes `try { await dispatch(save()) } catch { … }`, and the error message never appears. Why?', a: 'Without `.unwrap()` nothing is thrown. The `catch` can never run.' } }
        ]
      },
      {
        title: 'Double clicks and late answers',
        body: [
          'Two problems that you should name without being asked:',
          { lines: { title: 'Clicked twice: condition', lang: 'js', rows: [
            ["const saveOrder = createAsyncThunk('order/save', saveOnServer, {", 'Name, the function that saves, and as the third thing the options.'],
            ['  condition: (order, { getState }) =>', 'Asked before it begins.'],
            ["    getState().order.status !== 'saving',", 'false: nothing is sent at all.'],
            ['});', "The end of `const saveOrder = createAsyncThunk('order/ …`."]
          ] } },
          { word: ['requestId', 'Against late answers: each call has a number in `action.meta.requestId`. With "pending" you note it down. With "fulfilled" you compare: is this still the newest one?'] },
          { demo: 1 },
          { word: ['RTK Query', 'If you are only loading and showing lists, you do not need any of this by hand. RTK Query does all this for you, including the cache. Thunks are for sequences with decisions.'] },
          { think: { q: 'Why is a disabled button not enough against double clicks?', a: 'It helps, but between click and drawing there is a moment. And the thunk could be called from elsewhere, too. `condition` protects it at the source.' } }
        ]
      },
      {
        title: 'When this happens, do that: the listener',
        body: [
          '"After each change of the cart, save it." Where does this belong? Not in the reducer, because it may not have side effects. In every component that changes the cart? Then someone forgets it.',
          { word: ['Listener middleware', 'A place for such rules: "When this action has come, run this function."'] },
          { lines: { title: 'store.js', lang: 'js', rows: [
            ['const listener = createListenerMiddleware();', 'Make one.'],
            ['listener.startListening({', 'Register a rule.'],
            ['  matcher: isAnyOf(added, removed),', 'At **one of these** actions. For a single one write `actionCreator: added`.'],
            ['  effect: async (action, api) => {', 'This runs **after** the reducer.'],
            ['    api.cancelActiveListeners();', 'An older run that is still waiting is stopped.'],
            ['    await api.delay(500);', 'Wait half a second. If another change comes, this run was stopped here: a debounce.'],
            ['    await saveCart(api.getState().cart);', 'Now save the newest state.'],
            ['  },', 'The end.'],
            ['});', 'The end.'],
            ['export const store = configureStore({', 'The store.'],
            ['  reducer: { cart: cartReducer },', 'As before.'],
            ['  middleware: getDefault => getDefault().prepend(listener.middleware),', 'Put it at the **front**, so that it sees everything.'],
            ['});', 'The end.']
          ] } },
          { table: { title: 'Thunk or listener?', head: ['Question', 'Thunk', 'Listener'], rows: [
            ['who starts it?', 'a component calls it', 'an action that has already happened'],
            ['example', '"save the order now"', '"whenever the cart changes, save it"'],
            ['who knows of it?', 'the component', 'only the store']
          ] } },
          'A listener makes components simpler. But the course of events is harder to see: you read `dispatch(added(…))` and do not notice that something is saved. So use it for rules that apply **everywhere**, and not as a hidden continuation of a single click.',
          { think: { q: 'Why not simply `store.subscribe` for saving?', a: '`subscribe` reports every change, without saying which one. You would have to compare and to build the waiting yourself.' } }
        ]
      }
    ],
    deeper: [
      { title: 'prepare', body: [
        'A reducer must not roll dice. If you need a random id, make it before: `added: { reducer(state, action) {…}, prepare: name => ({ payload: { id: nanoid(), name } }) }`.'
      ] },
      { title: 'Your own reason for an error', body: [
        'With `return rejectWithValue({ code: \'sold-out\' })` you decide what is in `action.payload` for "rejected". Useful when the server gives a reason that you want to show.'
      ] },
      { title: 'Emptying everything', body: [
        'When someone signs out, several slices must be emptied. Each listens in `extraReducers` to the same action `signedOut` and returns its start value.'
      ] },
      { title: 'With TypeScript', body: [
        '`type RootState = ReturnType<typeof store.getState>` and `type AppDispatch = typeof store.dispatch`. Make your own hooks once, with `useSelector.withTypes<RootState>()` and `useDispatch.withTypes<AppDispatch>()`.'
      ] }
    ],
    walk: [
      'A list of products with loading, error, double-click protection and protection from late answers. First the slice:',
      { code: { label: 'productsSlice.js', lang: 'jsx', src: "import { createSlice, createAsyncThunk, configureStore } from '@reduxjs/toolkit';\nimport { Provider, useSelector, useDispatch } from 'react-redux';\n\nexport const loadProducts = createAsyncThunk('products/load',\n  async (category, { signal }) => {\n    const res = await fetch('/api/products?c=' + category, { signal });\n    if (!res.ok) throw new Error('Status ' + res.status);\n    return res.json();\n  });\n\nconst initialState = { items: [], status: 'idle', error: null, newest: null };\n\nconst productsSlice = createSlice({\n  name: 'products',\n  initialState,\n  reducers: {\n    removed(state, action) {\n      state.items = state.items.filter(p => p.id !== action.payload);\n    },\n  },\n  extraReducers: builder => {\n    builder\n      .addCase(loadProducts.pending, (state, { meta }) => {\n        state.status = 'loading';\n        state.error = null;\n        state.newest = meta.requestId;\n      })\n      .addCase(loadProducts.fulfilled, (state, { payload, meta }) => {\n        if (state.newest !== meta.requestId) return;   // an old answer\n        state.status = 'done';\n        state.items = payload;\n      })\n      .addCase(loadProducts.rejected, (state, { error, meta }) => {\n        if (state.newest !== meta.requestId) return;\n        state.status = 'failed';\n        state.error = error.message;\n      });\n  },\n});\n\nexport const { removed } = productsSlice.actions;\nexport const makeStore = () => configureStore({ reducer: { products: productsSlice.reducer } });" } },
      { lines: { title: 'The important lines', lang: 'jsx', rows: [
        ['state.newest = meta.requestId;', 'Each call has its own number. We note the newest one.'],
        ['if (state.newest !== meta.requestId) return;', 'Not the newest one? Do nothing. The draft stays unchanged.'],
        ['makeStore = () => configureStore(…)', 'A function, so that each test gets a fresh store.']
      ] } },
      { code: { label: 'ProductList.jsx', lang: 'jsx', src: "function ProductList() {\n  const { items, status, error } = useSelector(state => state.products);\n  const dispatch = useDispatch();\n\n  return (\n    <section aria-busy={status === 'loading'}>\n      <button onClick={() => dispatch(loadProducts('office'))}>Office</button>\n      <button onClick={() => dispatch(loadProducts('school'))}>School</button>\n      <p role=\"status\">{status === 'loading' ? 'Loading …' : ''}</p>\n      {error && <p role=\"alert\">{error}</p>}\n      <ul>\n        {items.map(p => (\n          <li key={p.id}>\n            {p.name} <button onClick={() => dispatch(removed(p.id))}>Remove {p.name}</button>\n          </li>\n        ))}\n      </ul>\n    </section>\n  );\n}" } },
      'How do you test this? Not the slice alone, but from outside: make a fresh store, send actions, look at the state. Or draw the component inside a `Provider` and click.'
    ],
    mistakes: [
      { wrong: '"With Redux Toolkit one may change the state."', right: 'One changes a draft, and Immer builds a new state from it.' },
      { wrong: '`added: state => state.items.push(x)`', right: 'Use braces, otherwise you change and return at the same time.' },
      { wrong: '`state = action.payload`', right: '`return action.payload`' },
      { wrong: '`try { await dispatch(save()) } catch`', right: 'Without `.unwrap()` it never throws.' },
      { wrong: 'A `Date` or a promise in the state.', right: 'Only things that can be written as JSON.' },
      { wrong: 'A side effect such as saving in the reducer.', right: 'Reducers only calculate. Put the rule into a listener, or into a thunk.' }
    ],
    say: [
      'Redux Toolkit is the official way to write Redux. A slice holds the name, the start value and the changes, and makes the reducer and the action creators out of them.',
      'In the slice I write on a draft from Immer. It builds a new state, and unchanged parts stay the same objects. I either change the draft or return something new, never both.',
      'createAsyncThunk sends pending, and then fulfilled or rejected. Its promise never throws, for this there is unwrap. Against double clicks I use condition, against late answers the requestId.',
      'For loading and caching server data I take RTK Query.'
    ],
    follow: [
      ['How does Immer work inside?', 'With a Proxy. It catches reading and writing, copies only the touched parts, and puts a new state together at the end.'],
      ['What is the difference between reducers and extraReducers?', '`reducers` makes new actions. `extraReducers` listens to actions that already exist, for example from a thunk or another slice.'],
      ['How do you update the screen before the server has answered?', 'Already with "pending" show the new value and keep the old one. With "rejected" put the old one back.'],
      ['Would you still take Redux today for a new project?', 'Only if much state is changed from many places and you want to be able to follow it. For server data a query library is enough, and for little state `useState` or context.'],
      ['What does `createEntityAdapter` give you?', 'A state `{ ids, entities }`, ready-made changes such as `addOne` and `updateOne`, and selectors. Each entry is found in one step.'],
      ['When do you take a listener and not a thunk?', 'When something should happen after an action, no matter who sent it. For example saving the cart half a second after the last change.']
    ],
    quiz: [
      ['What does createSlice make for you?', 'The reducer and the action creators.'],
      ['Why is `push` allowed in a slice?', 'You are writing on a draft, not on the state.'],
      ['Which actions does a thunk send?', 'pending, and then fulfilled or rejected.'],
      ['How do you notice an error with `await dispatch(…)`?', 'With `.unwrap()`, or in the state.'],
      ['What is `condition` for?', 'It prevents a thunk from starting, for example on a double click.'],
      ['What does configureStore switch on?', 'DevTools, thunks, and warnings during development.'],
      ['What does the state of an entity adapter look like?', '`{ ids: […], entities: { … } }`: the order, and a directory by id.']
    ],
    takeaways: [
      'A slice is name, start value and changes.',
      'Change the draft or return something new.',
      'A request is two messages: pending, then fulfilled or rejected.',
      'Thunks do not throw without `unwrap`.',
      'For server data mostly RTK Query.'
    ],
    figures: [
      {
        id: 'slice', viewBox: '0 0 360 200', title: 'What createSlice makes',
        desc: 'You write name, start value and reducers. createSlice makes the action creators for components and the reducer for the store.',
        caption: 'You write the left side. The right side is made for you.',
        svg: `${B(6, 14, 130, 40, 'f-blue', 'name')}${B(6, 64, 130, 40, 'f-blue', 'start value')}${B(6, 114, 130, 40, 'f-blue', 'changes')}${A('M136 84 H160')}${B(6, 162, 130, 32, 'f-grey d-dash', 'you write')}${L('M164 14 V154')}${A('M164 44 H190')}${A('M164 124 H190')}${B(194, 18, 160, 52, 'f-green', 'action creators', 'for components')}${B(194, 98, 160, 52, 'f-green', 'reducer', 'for the store')}${B(194, 162, 160, 32, 'f-grey d-dash', 'made for you')}`
      }
    ],
    steppers: [
      {
        id: 'draft', viewBox: '0 0 360 150', title: 'From the draft to the new state',
        desc: 'Old state with user and items. The draft gets a push on items. The new state has new items, the user is the same object.',
        svg: frames([[1, 'The old state has two parts: the user and the articles.'], [2, 'You write on the draft: push a bag. Immer notes: the articles have changed.'], [3, 'Your function ends. Immer builds a new state with new articles.'], [4, 'The user was not touched. So it is the same object as before, and nobody has to draw it again.']].map(([n, t]) => [t, `${T(60, 20, 'old', 'd-dim d-small d-mid')}${B(6, 30, 108, 44, n === 4 ? 'f-green' : 'f-blue', 'user')}${B(6, 84, 108, 52, 'f-blue', 'items', 'Pen')}${n > 1 ? T(180, 20, 'draft', 'd-dim d-small d-mid') + B(134, 84, 92, 52, 'f-yellow d-dash', 'items', '+ Bag') : ''}${n > 2 ? T(300, 20, 'new', 'd-dim d-small d-mid') + B(246, 84, 108, 52, 'f-green', 'items', 'Pen, Bag') + A('M226 110 H242') : ''}${n > 2 ? B(246, 30, 108, 44, n === 4 ? 'f-green' : 'f-blue', 'user') : ''}${n === 4 ? L('M114 52 H246') + T(180, 46, 'the same object', 'd-dim d-small d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Watch the messages',
        intro: 'Start a request and see which actions are sent.',
        markup: `<div class="demo-controls"><button type="button" class="tm-a">Load (works)</button><button type="button" class="tm-b">Load (fails)</button></div><div class="demo-stage"><p>status: <b class="tm-s">idle</b></p><ol class="tm-l"></ol></div><p class="demo-readout tm-r" aria-live="polite">Nothing sent yet.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let busy = false;
          const send = (n, s) => { const li = document.createElement('li'); li.textContent = 'products/load/' + n; $('.tm-l').append(li); G.put($('.tm-s'), s); };
          function go(ok) { if (busy) { G.put($('.tm-r'), 'Already loading. With condition nothing is sent at all.'); return; } busy = true; $('.tm-l').textContent = ''; send('pending', 'loading'); G.put($('.tm-r'), 'pending comes at once, before the server has answered.'); setTimeout(() => { send(ok ? 'fulfilled' : 'rejected', ok ? 'done' : 'failed'); busy = false; G.put($('.tm-r'), ok ? 'fulfilled brings the data in the payload.' : 'rejected brings the error. Nothing was thrown.'); }, 1200); }
          $('.tm-a').addEventListener('click', () => go(true)); $('.tm-b').addEventListener('click', () => go(false));
        },
        read: 'Click again during the loading: that is the double click that condition catches.'
      },
      {
        title: 'The late answer',
        intro: 'You click "Office" and then "School". The first answer is slower.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="lt-c"> compare the requestId</label><button type="button" class="lt-g">Click both</button></div><div class="demo-stage"><p>selected: <b>School</b></p><p>shown: <b class="lt-s">nothing</b></p></div><p class="demo-readout lt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0;
          $('.lt-g').addEventListener('click', () => { const me = ++run, c = $('.lt-c').checked; G.put($('.lt-s'), 'loading …'); G.put($('.lt-r'), 'Call 1: Office. Call 2: School. The newest is number 2.');
            setTimeout(() => { if (me === run) { G.put($('.lt-s'), 'School'); G.put($('.lt-r'), 'Answer 2 is here. Correct.'); } }, 700);
            setTimeout(() => { if (me !== run) return; if (c) G.put($('.lt-r'), 'Answer 1 came late, but 1 is not the newest. Ignored.'); else { G.put($('.lt-s'), 'Office'); G.put($('.lt-r'), 'Answer 1 came late and overwrote everything. Selected is School, shown is Office.'); } }, 1600); });
        },
        read: 'Try it first without, then with the tick.'
      }
    ],
    prereqs: [['redux-flow', 'action, reducer and store'], ['shallow-deep-copy', 'why a changed object is not a new one'], ['async-js', 'promises and waiting']],
    related: ['redux-flow', 'redux-selectors', 'redux-middleware', 'rtk-query-vs-tanstack-query', 'choosing-state-management'],
    staff: [
      'One event, one action, several listeners.',
      'Move the copy of the server out first.',
      'Bring over old code piece by piece.',
      'Decide about Redux by what is left.'
    ],
    sources: [
      ['Redux Toolkit: createSlice', 'https://redux-toolkit.js.org/api/createSlice'],
      ['Redux Toolkit: createAsyncThunk', 'https://redux-toolkit.js.org/api/createAsyncThunk'],
      ['Redux Toolkit: configureStore', 'https://redux-toolkit.js.org/api/configureStore'],
      ['Redux Toolkit: Writing reducers with Immer', 'https://redux-toolkit.js.org/usage/immer-reducers'],
      ['Redux: Why Redux Toolkit is how to use Redux today', 'https://redux.js.org/introduction/why-rtk-is-redux-today'],
      ['Redux: Writing tests', 'https://redux.js.org/usage/writing-tests'],
      ['Immer: Pitfalls', 'https://immerjs.github.io/immer/pitfalls']
    ],
    portal: {
      good: ['createSlice: name + initialState + reducers → reducer and action creators. The state in a reducer is an Immer draft: change it OR return a new value; unchanged parts keep their identity. Random ids go in prepare. configureStore adds thunk, DevTools and (dev only) mutation + serialisability checks.', 'createAsyncThunk: pending → fulfilled/rejected; the promise never throws, use .unwrap(). rejectWithValue for reasons, condition against double clicks, requestId from meta to ignore late answers, signal to abort. For server data prefer RTK Query.'],
      code: { lang: 'js', tags: ['redux', 'redux toolkit', 'async'], src: "export const loadProducts = createAsyncThunk('products/load',\n  async (category, { signal }) => {\n    const res = await fetch('/api/products?c=' + category, { signal });\n    if (!res.ok) throw new Error('Status ' + res.status);\n    return res.json();\n  });\n\nconst products = createSlice({\n  name: 'products',\n  initialState: { items: [], status: 'idle', error: null, newest: null },\n  reducers: {\n    removed(state, { payload: id }) { state.items = state.items.filter(p => p.id !== id); },   // a draft\n  },\n  extraReducers: b => b\n    .addCase(loadProducts.pending, (s, { meta }) => { s.status = 'loading'; s.newest = meta.requestId; })\n    .addCase(loadProducts.fulfilled, (s, { payload, meta }) => {\n      if (s.newest !== meta.requestId) return;            // a late answer\n      s.status = 'done'; s.items = payload;\n    })\n    .addCase(loadProducts.rejected, (s, { error, meta }) => {\n      if (s.newest === meta.requestId) { s.status = 'failed'; s.error = error.message; }\n    }),\n});\nconst store = configureStore({ reducer: { products: products.reducer } });\n// await dispatch(loadProducts('office')).unwrap();   // throws on failure" }
    }
  });
})();
