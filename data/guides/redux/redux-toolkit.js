registerGuide("redux-toolkit", {
  id: "redux-toolkit",
  track: "redux",
  order: 2,
  level: "Medium",
  title: "Redux Toolkit: createSlice, Immer and createAsyncThunk",
  concepts: ["redux", "redux toolkit", "immutability", "async"],
  goal: "You will be able to build a Redux feature the modern way: a slice with its state, reducers and actions in one place, 'mutating' code that is safe because of Immer, and an async thunk with loading and error states.",
  expects: "The interviewer wants to know what Redux Toolkit saves you from, how Immer makes `state.items.push()` legal, the three stages of a thunk, and when RTK Query is a better choice than writing thunks.",
  ask: [
    "What problems does Redux Toolkit solve?",
    "Why can you write `state.items.push(item)` inside createSlice?",
    "What does createAsyncThunk give you?",
    "When would you use RTK Query instead?"
  ],
  words: [
    ["Redux Toolkit (RTK)", "The official, recommended way to write Redux. It removes most of the repeated code."],
    ["Slice", "One feature's part of the state, with its reducers and actions, such as the cart."],
    ["createSlice", "A function that builds a reducer and matching action creators from one object."],
    ["Action creator", "A function that returns an action, such as `added('p1')`."],
    ["Immer", "A library that lets you write code that looks like it edits state, and produces a new object safely."],
    ["Draft", "The temporary copy Immer gives you to change."],
    ["Thunk", "A function you dispatch instead of an object. It can wait for things and then dispatch normal actions."],
    ["createAsyncThunk", "Creates a thunk that dispatches pending, fulfilled and rejected actions for you."],
    ["extraReducers", "The place where a slice reacts to actions that were created somewhere else."],
    ["configureStore", "Creates the store with good defaults: thunks, DevTools and checks for common mistakes."],
    ["rejectWithValue", "A helper to send your own error data to the rejected action."],
    ["RTK Query", "The data-fetching and caching part of Redux Toolkit."]
  ],
  like: [
    "Editing a photocopy at a print shop",
    "You must not write on the original contract. So the shop gives you a photocopy. You cross things out and write on it freely. When you are done, they print a clean new contract with your changes, and the original is untouched.",
    [
      ["The original contract", "The current state."],
      ["The photocopy", "Immer's draft."],
      ["Writing on the copy", "`state.items.push(item)` in a slice."],
      ["The clean new print", "The next state, a new object."]
    ]
  ],
  flow: [
    "1. `createSlice` describes a feature's state and reducers",
    "2. It creates the action creators for you",
    "3. `configureStore` combines slices into a store",
    "4. An async thunk runs: pending, then fulfilled or rejected",
    "5. `extraReducers` updates status, data and error"
  ],
  who: ["slice", "draft", "action creators", "thunk stages", "status"],
  read: "One slice holds everything about a feature. Immer lets you write simple edits on a draft. For async work, a thunk announces three moments (started, succeeded, failed) and the slice records them.",
  explain: [
    "Classic Redux needed a lot of writing for one change: a constant for the action type, an action creator, a switch case and careful spreading of nested objects. Redux Toolkit puts these in one place. `createSlice` takes a name, a starting state and a set of small functions. From those it creates the reducer and the action creators, with types such as `cart/added`.",
    "Inside a slice you can write `state.items.push(item)`. This seems to break the 'never mutate' rule, but it does not. RTK uses Immer, which gives your function a draft. Immer records what you change on the draft and builds a new object, reusing all the parts you did not touch. One important limit: either change the draft or return a new value, but not both. And it works only inside Immer-powered functions, not in ordinary code.",
    "For async work, `createAsyncThunk` takes a name and an async function. When you dispatch it, it sends a `pending` action, runs your function, then sends `fulfilled` with the result or `rejected` with an error. Your slice listens in `extraReducers` and stores a status, so the screen can show a spinner, data or an error. This is fine for actions such as submitting an order. For loading and caching server data, RTK Query does the same work with much less code and adds caching."
  ],
  steps: [
    ["Create the slice", "Give `createSlice` a `name`, an `initialState` and a `reducers` object.", "Everything about the feature is in one file."],
    ["Write reducers on the draft", "For example `added(state, action) { state.items.push(action.payload); }`.", "Simple code, with a new object produced safely."],
    ["Export actions and reducer", "`export const { added } = cartSlice.actions; export default cartSlice.reducer;`", "You never type action names as strings, so typing mistakes disappear."],
    ["Configure the store", "`configureStore({ reducer: { cart: cartReducer } })`.", "Thunks, DevTools and mutation checks are included."],
    ["Add an async thunk", "`createAsyncThunk('orders/submit', async (order, { rejectWithValue }) => …)`.", "The three stages are dispatched for you."],
    ["Handle the stages", "Use `builder.addCase(submit.pending, …)`, `fulfilled` and `rejected` to set `status` and `error`.", "One `status` value prevents impossible states such as 'loading' and 'failed' together."]
  ],
  detail: {
    gives: "Much less code, safer updates, and good defaults for debugging.",
    not: "RTK does not decide what belongs in Redux. A bad choice of shared state is still a bad choice with less typing."
  },
  tables: [
    {
      at: 6,
      title: "The three stages of a thunk",
      head: ["Action", "When", "Typical update"],
      rows: [
        ["`orders/submit/pending`", "Right after dispatch", "`status = 'loading'`, clear the old error"],
        ["`orders/submit/fulfilled`", "The promise resolved", "`status = 'succeeded'`, save `action.payload`"],
        ["`orders/submit/rejected`", "It threw or used `rejectWithValue`", "`status = 'failed'`, save the error"]
      ],
      note: "Use one status string, not several true/false flags."
    }
  ],
  more: {
    2: {
      how: "Immer reuses everything you did not touch. Here is the result written by hand:",
      lang: "js",
      code: "const state = { user: { name: 'Ana' }, items: ['bag'] };\n// What Immer produces for: draft.items.push('mouse')\nconst next = { ...state, items: [...state.items, 'mouse'] };\nconsole.log('old items:', state.items);\nconsole.log('new items:', next.items);\nconsole.log('user reused:', next.user === state.user);",
      out: "old items: [ 'bag' ]\nnew items: [ 'bag', 'mouse' ]\nuser reused: true",
      see: "Only the changed branch is new, so components that read `user` do not need to render."
    }
  },
  staff: [
    "Once you're comfortable with slices, store lists with `createEntityAdapter`, which keeps items by id and gives you ready-made reducers and selectors.",
    "Use the listener middleware for 'when this happens, do that' logic, instead of chaining thunks.",
    "Let several slices react to one event action. Clearing the cart and closing the drawer can both respond to `order/placed`.",
    "Type the store once (`RootState`, `AppDispatch`) and export typed hooks, so every component gets correct types."
  ],
  deeper: {
    titles: ["Entity adapters for lists", "Listener middleware", "One event, many slices", "Typed hooks"],
    next: ["redux-selectors", "rtk-query-vs-tanstack-query", "redux-middleware"]
  },
  practice: {
    title: "Build a tiny slice",
    after: 3,
    points: [
      ["State", "`{ items: [], status: 'idle', error: null }`"],
      ["Reducers", "`added`, `removed`, `cleared`"],
      ["Thunk", "`submitOrder` with three stages"]
    ]
  },
  senior: {
    layers: {
      title: "Mistakes with Redux Toolkit",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Error about modifying the draft and returning a value", "Arrow function such as `s => s.items.push(x)` returns the push result", "Use braces: `{ s.items.push(x); }`"],
        ["Assigning `state = newValue` does nothing", "It only changes the local variable", "Return the new value instead"],
        ["Logging state shows a strange Proxy", "It is a draft", "Use `current(state)` from RTK"],
        ["Old results appear after new ones", "Two requests overlapped", "Abort the first, check the request id, or use RTK Query"]
      ],
      note: "The first two explain most 'Immer is broken' reports."
    },
    groups: [["Thunk options", [
      ["`condition`", "Skips the thunk, for example if it is already loading."],
      ["`unwrap()`", "`await dispatch(submit(x)).unwrap()` throws on failure, so you can use try/catch in a component."]
    ]]],
    measure: ["Redux DevTools shows the three thunk actions and the state changes for each.", "Watch for slow development mode in very large states, because of the safety checks."],
    code: {
      lang: "js",
      src: "const addWrong = (s) => s.items.push('x');\nconst addRight = (s) => { s.items.push('x'); };\nconsole.log('returns:', addWrong({ items: [] }), 'and', addRight({ items: [] }));",
      see: "`returns: 1 and undefined`. The first version returns a number, so Immer would think you want the state to become 1."
    },
    add: "A strong answer explains slices and generated actions, how Immer turns draft edits into a new object, the three thunk stages with one status value, and when RTK Query replaces hand-written thunks."
  },
  sources: [
    ["Redux Toolkit: createSlice", "https://redux-toolkit.js.org/api/createSlice"],
    ["Redux Toolkit: createAsyncThunk", "https://redux-toolkit.js.org/api/createAsyncThunk"],
    ["Redux Toolkit: Writing Reducers with Immer", "https://redux-toolkit.js.org/usage/immer-reducers"]
  ],
  code: `import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit';

// Async work: RTK dispatches pending, then fulfilled or rejected
export const submitOrder = createAsyncThunk(
  'cart/submitOrder',
  async (_, { getState, rejectWithValue }) => {
    const { items } = getState().cart;
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!res.ok) return rejectWithValue('We could not place your order.');
    return res.json();
  },
  { condition: (_, { getState }) => getState().cart.status !== 'loading' } // no double submit
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], status: 'idle', error: null, orderId: null },
  reducers: {
    // This looks like editing, but state is an Immer draft
    added(state, action) {
      const line = state.items.find((i) => i.id === action.payload.id);
      if (line) line.qty += 1;
      else state.items.push({ ...action.payload, qty: 1 });
    },
    removed(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitOrder.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.orderId = action.payload.id;
        state.items = [];
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Something went wrong.';
      });
  },
});

export const { added, removed } = cartSlice.actions;
export const store = configureStore({ reducer: { cart: cartSlice.reducer } });`,
  walk: [
    "The thunk reads the cart from `getState`, posts it, and uses `rejectWithValue` to send a friendly message on failure.",
    "`condition` cancels the thunk if one is already running, so a double click creates one order.",
    "`added` changes the draft directly. Immer turns it into a new state.",
    "`extraReducers` records the three stages in a single `status` value.",
    "The action creators are generated and exported, and `configureStore` adds DevTools and thunks."
  ],
  blocks: {
    main: ["js", "A cart slice with an async order thunk"],
    intro: "See the stages that createAsyncThunk sends, in a small copy without the library:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "One status value through the stages",
        src: "const reducer = (state, action) => {\n  switch (action.type) {\n    case 'submit/pending': return { ...state, status: 'loading', error: null };\n    case 'submit/fulfilled': return { ...state, status: 'succeeded', orderId: action.payload };\n    case 'submit/rejected': return { ...state, status: 'failed', error: action.payload };\n    default: return state;\n  }\n};\nlet s = { status: 'idle', error: null, orderId: null };\nconst steps = [\n  { type: 'submit/pending' },\n  { type: 'submit/rejected', payload: 'No connection' },\n  { type: 'submit/pending' },\n  { type: 'submit/fulfilled', payload: 'A-17' },\n];\nfor (const a of steps) { s = reducer(s, a); console.log(a.type, '->', s.error ? s.status + ': ' + s.error : s.status); }",
        out: "submit/pending -> loading\nsubmit/rejected -> failed: No connection\nsubmit/pending -> loading\nsubmit/fulfilled -> succeeded",
        notes: ["Trying again clears the old error, because `pending` resets it."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "stage", label: "Stage (0 = idle, 1 = pending, 2 = fulfilled, 3 = rejected)", min: 0, max: 3, value: 1 }
    ],
    run: v => [
      "<b>idle</b>: the button says 'Place order'.",
      "<b style='color:#facc15'>loading</b>: the button is disabled and says 'Placing order…'.",
      "<b style='color:#4ade80'>succeeded</b>: show the order number and empty the cart.",
      "<b style='color:#f87171'>failed</b>: show the message and a 'Try again' button. The cart is kept."
    ][v.stage]
  },
  exercises: [
    ["Fix the reducer", "`cleared: (state) => { state = []; }` does nothing. Why?", "What does `=` change here?", "It only changes the local variable. Use `return []`, or change a property such as `state.items = []`."],
    ["Draft or return", "`added: (state, a) => state.push(a.payload)` throws an error. Why?", "What does push return?", "The arrow function returns the new length while the draft was also changed. Add braces so it returns nothing."],
    ["Thunk or RTK Query?", "You need to load a product list, cache it, and refresh it when the window gets focus. Which one?", "Who should manage the cache?", "RTK Query. Writing this with thunks means building caching and refetching yourself."]
  ],
  myths: [
    ["Redux Toolkit is a different library from Redux.", "It is the official toolset built on top of Redux."],
    ["Immer really mutates the state.", "It changes a draft and creates a new object."],
    ["You can write mutating code anywhere now.", "Only inside Immer-powered functions, such as slice reducers."],
    ["Every API call should be a thunk.", "For loading and caching server data, RTK Query is usually better."],
    ["You need separate isLoading, isError and isDone flags.", "One status value is simpler and prevents impossible combinations."]
  ],
  mistakes: [
    "Returning a value and changing the draft in the same reducer.",
    "Reassigning `state` instead of returning.",
    "Building a cache by hand with thunks.",
    "Keeping the old error after a successful retry."
  ],
  say: "Redux Toolkit is the recommended way to write Redux today. createSlice puts a feature's state, reducers and action creators in one place, so there are no separate constants or switch statements. Inside a slice I can write state.items.push, because RTK uses Immer: my function changes a draft, and Immer produces a new object while reusing everything I did not touch. I either change the draft or return a new value, never both. For async work, createAsyncThunk dispatches pending, then fulfilled or rejected, and I record that in extraReducers with one status value and an error. I use rejectWithValue for useful messages and condition to stop double submits. For loading and caching server data I would use RTK Query instead of writing thunks, because it handles caching and refetching for me.",
  follow: [
    "A short way to sum it up: less code, the same predictable loop.",
    ["What does configureStore add?", "The thunk middleware, DevTools, and development checks for mutated or non-serialisable state."],
    ["What is extraReducers for?", "Reacting to actions from elsewhere, such as thunks or other slices."],
    ["How do you handle errors in a component?", "`await dispatch(submitOrder()).unwrap()` in a try/catch, or read the status from the store."],
    ["How do you avoid race conditions?", "Compare `action.meta.requestId`, abort the earlier thunk, or use RTK Query."]
  ],
  check: [
    ["Why is `state.items.push(x)` safe in a slice?", "`state` is an Immer draft, and Immer creates a new object from the changes."],
    ["Which three actions does createAsyncThunk dispatch?", "pending, then fulfilled or rejected."]
  ],
  quiz: [
    ["What does createSlice generate?", "A reducer and matching action creators."],
    ["What must you not do in one reducer?", "Change the draft and also return a different value."],
    ["What does rejectWithValue do?", "Sends your own error data as the payload of the rejected action."],
    ["When is RTK Query better than a thunk?", "When you load, cache and refresh server data."]
  ],
  keys: [
    "A slice keeps state, reducers and actions together.",
    "Immer turns edits on a draft into a new object.",
    "Thunks have three stages. Store one status value.",
    "Prefer RTK Query for server data."
  ],
  moreKeys: ["Change the draft or return, never both.", "Use `condition` to stop double submits."],
  rule: "Edit the draft, record the stage, and let RTK Query handle the server.",
  portal: {
    good: [
      "`createSlice` creates the reducer and action creators. Immer gives you a draft, so `state.items.push()` is safe there.",
      "`createAsyncThunk` dispatches pending, fulfilled and rejected. Keep one `status` and one `error`.",
      "Use RTK Query when you need caching and refetching."
    ],
    code: { lang: "js", tags: ["redux", "redux toolkit"], src: "const cart = createSlice({\n  name: 'cart',\n  initialState: { items: [] },\n  reducers: { added(state, a) { state.items.push(a.payload); } },\n});\nexport const { added } = cart.actions;" }
  }
});
