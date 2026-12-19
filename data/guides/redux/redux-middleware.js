registerGuide("redux-middleware", {
  id: "redux-middleware",
  track: "redux",
  order: 6,
  level: "Hard",
  title: "Middleware internals: write one, and thunks versus sagas",
  concepts: ["redux", "middleware", "async", "functions"],
  goal: "You will be able to write a Redux middleware from memory, explain why it is three functions inside each other, follow an action through a chain of them, and compare thunks, listeners and sagas for async work.",
  expects: "The interviewer wants you to write `store => next => action => {}` and explain each part. They also want the difference between `next` and `dispatch`, and a sensible opinion about sagas today.",
  ask: [
    "Write a logging middleware.",
    "What is the difference between next(action) and store.dispatch(action)?",
    "How does the thunk middleware work?",
    "When would you choose sagas over thunks?"
  ],
  words: [
    ["Middleware", "Code that sits between dispatching an action and the reducer. It can look at, change, delay or stop an action."],
    ["Side effect", "Anything that reaches outside a function, such as a network call, a timer or logging."],
    ["next", "Passes the action to the following middleware, or to the reducer if there is none."],
    ["dispatch", "Sends an action from the very beginning, through all middleware again."],
    ["Currying", "A function that returns a function, so it receives its arguments in steps."],
    ["Closure", "An inner function remembering variables from the function around it."],
    ["Thunk", "A function you dispatch. The thunk middleware calls it with `dispatch` and `getState`."],
    ["Saga", "A generator function that describes async steps, run by the redux-saga library."],
    ["Generator", "A function that can pause with `yield` and continue later."],
    ["Effect (in sagas)", "A plain object that describes work, such as 'call this function'."],
    ["Listener middleware", "Redux Toolkit's way to run code when a certain action happens."],
    ["Debounce", "Waiting until the user stops for a moment before doing the work."]
  ],
  like: [
    "Security checks at an airport",
    "Your suitcase goes from desk to desk before it reaches the plane. Each desk can write something down, open it, hold it back, or pass it on. Sending it back to check-in means it goes through every desk again.",
    [
      ["The suitcase", "The action."],
      ["Each desk", "One middleware."],
      ["Passing it on", "`next(action)`."],
      ["Back to check-in", "`store.dispatch(action)`."],
      ["The plane", "The reducer."]
    ]
  ],
  flow: [
    "1. `dispatch(action)` enters the first middleware",
    "2. It does something before",
    "3. `next(action)` passes it along the chain",
    "4. The reducer updates the state",
    "5. Control returns back through the chain, so each one can do something after"
  ],
  who: ["before", "next", "reducer", "after", "dispatch restarts"],
  read: "An action passes inwards through each middleware to the reducer, and then control comes back outwards. `next` moves one step in. `dispatch` starts again from outside.",
  explain: [
    "Reducers must be pure, so API calls, logging and timers need another home. Middleware is that home. It wraps the store's dispatch, so every action passes through it first. A middleware can log an action, change it, hold it, replace it, or not pass it on at all.",
    "The shape looks strange: `store => next => action => { … }`. Each step happens at a different time. The first function runs once, when the store is created, and receives `getState` and `dispatch`. The second also runs once, when the chain is built, and receives `next`, which is simply the following link. The third runs for every action. Because of closures, the inner function remembers `store` and `next`. Redux builds the chain from right to left, so each link holds a reference to the one after it.",
    "The thunk middleware is famous for being tiny. If the 'action' is a function, it calls it with `dispatch` and `getState`. Otherwise it passes the action on. This lets you write ordinary async functions. Sagas take another approach. They use generators that yield descriptions of work, which makes it easy to cancel, to race two tasks, or to run only the latest request. But they add a library and a new way of thinking. Today, the Redux team recommends RTK Query for data fetching, thunks for simple logic, and the listener middleware for 'when this happens, do that'. The listener middleware can also cancel and debounce. Sagas remain in many existing codebases, so it helps to be able to read them."
  ],
  steps: [
    ["Write the outer shape", "`const mw = (store) => (next) => (action) => { }`.", "Three arrows: once for the store, once for the chain, then for every action."],
    ["Pass the action on", "`return next(action);`", "If you forget it, the action disappears and never reaches the reducer."],
    ["Add work around it", "Code before `next` sees the old state, and code after it sees the new state.", "This is how a logger prints 'before' and 'after'."],
    ["Return the result", "Return what `next` gives you.", "Otherwise `await dispatch(thunk)` stops working."],
    ["Handle only what you need", "Check `action.type`, and pass everything else straight on.", "Middleware runs for every action, so it must be quick."],
    ["Register it", "`configureStore({ middleware: (getDefault) => getDefault().concat(mw) })`.", "Adding to the defaults keeps thunks and the safety checks."]
  ],
  detail: {
    gives: "One place for work that concerns many actions, such as logging, analytics or saving to storage.",
    not: "Middleware is not a place for all business logic. Too much hidden behaviour there makes an app hard to follow."
  },
  tables: [
    {
      at: 6,
      title: "Which tool for side effects?",
      head: ["Tool", "Good for", "Cost"],
      rows: [
        ["RTK Query", "Loading, caching and refreshing server data", "Little code, part of RTK"],
        ["Thunk", "One async flow started by a user action", "Plain async functions, built in"],
        ["Listener middleware", "Reacting to actions, cancelling, debouncing", "A small API, part of RTK"],
        ["Saga", "Long flows with many steps that run together, or an existing saga codebase", "An extra library, generators, more to learn"]
      ],
      note: "Choose the highest row that solves your problem."
    }
  ],
  more: {
    2: {
      how: "Middleware wraps like layers of an onion:",
      lang: "js",
      code: "const make = (name) => () => (next) => (action) => {\n  console.log(name + ' before');\n  const result = next(action);\n  console.log(name + ' after');\n  return result;\n};\nconst reducerStep = () => console.log('   reducer');\nconst chain = [make('A'), make('B')].map((m) => m({}));\nconst dispatch = chain.reduceRight((next, link) => link(next), reducerStep);\ndispatch({ type: 'x' });",
      out: "A before\nB before\n   reducer\nB after\nA after",
      see: "The first middleware is the outermost layer: first in and last out."
    }
  },
  staff: [
    "Once you're comfortable writing middleware, keep them small and independent of order where you can, and write down the order when it matters.",
    "Use middleware for concerns that cross features, such as error reporting. Keep feature logic in the feature's own files.",
    "When you remove sagas, go one flow at a time: data loading moves to RTK Query first, then the rest moves to listeners.",
    "Test middleware by giving it a fake store and a fake `next`, and checking what it passed on."
  ],
  deeper: {
    titles: ["Order and independence", "Cross-feature concerns only", "Moving away from sagas", "Testing with a fake next"],
    next: ["redux-toolkit", "redux-flow", "curry-compose-pipe"]
  },
  practice: {
    title: "Write it three times from memory",
    after: 4,
    points: [
      ["Logger", "Print the type, then the new state."],
      ["Thunk", "Call it if it is a function, otherwise pass it on."],
      ["Blocker", "Stop actions while the app is offline."]
    ]
  },
  senior: {
    layers: {
      title: "Middleware problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["An action never reaches the reducer", "`next(action)` was not called", "Pass on everything you do not handle"],
        ["Maximum call stack error", "`store.dispatch(action)` with the same action", "Use `next(action)`"],
        ["`await dispatch(...)` gives undefined", "The result of `next` is not returned", "`return next(action)`"],
        ["Thunks stopped working", "The default middleware was replaced", "`getDefaultMiddleware().concat(mine)`"]
      ],
      note: "Three of the four are about `next`."
    },
    groups: [["Sagas in one minute", [
      ["`takeLatest`", "Runs a task for the newest action and cancels the older one."],
      ["`call` and `put`", "Describe 'call this function' and 'dispatch this action'."],
      ["Testing", "You compare the yielded descriptions, so no real request is needed."]
    ]]],
    measure: ["Redux DevTools shows actions that middleware added or stopped.", "Time spent in middleware for each action. It should be close to zero."],
    code: {
      lang: "js",
      src: "const thunk = ({ dispatch, getState }) => (next) => (action) =>\n  typeof action === 'function' ? action(dispatch, getState) : next(action);\nconst run = thunk({ dispatch: (a) => 'dispatched ' + a.type, getState: () => ({}) })((a) => 'passed on ' + a.type);\nconsole.log(run({ type: 'plain' }));\nconsole.log(run((dispatch) => dispatch({ type: 'fromThunk' })));",
      see: "`passed on plain`, then `dispatched fromThunk`. This is almost the whole redux-thunk library."
    },
    add: "A strong answer writes the curried shape and explains when each part runs, separates `next` from `dispatch`, shows the thunk middleware, and recommends RTK Query, thunks or listeners before sagas."
  },
  sources: [
    ["Redux: Middleware", "https://redux.js.org/understanding/history-and-design/middleware"],
    ["Redux: Side Effects Approaches", "https://redux.js.org/usage/side-effects-approaches"],
    ["Redux Toolkit: createListenerMiddleware", "https://redux-toolkit.js.org/api/createListenerMiddleware"]
  ],
  code: `import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

// 1. Logger: before and after the reducer
const logger = (store) => (next) => (action) => {
  const before = store.getState();
  const result = next(action);              // go on to the reducer
  console.log(action.type, { before, after: store.getState() });
  return result;                            // keep the return value
};

// 2. Error reporter: one place for every reducer error
const reportErrors = () => (next) => (action) => {
  try {
    return next(action);
  } catch (error) {
    sendToMonitoring(error, { action: action.type });
    throw error;                            // do not hide the problem
  }
};

// 3. Listener: search only when the user stops typing
const listener = createListenerMiddleware();
listener.startListening({
  actionCreator: queryChanged,
  effect: async (action, api) => {
    api.cancelActiveListeners();            // forget the previous search
    await api.delay(300);                   // debounce
    const results = await search(action.payload, { signal: api.signal });
    api.dispatch(resultsLoaded(results));
  },
});

export const store = configureStore({
  reducer,
  middleware: (getDefault) =>
    getDefault().prepend(listener.middleware).concat(reportErrors, logger),
});

/* The same search as a saga:
function* onSearch(action) {
  yield delay(300);
  const results = yield call(search, action.payload);
  yield put(resultsLoaded(results));
}
function* root() { yield takeLatest(queryChanged.type, onSearch); } */`,
  walk: [
    "The logger reads the state before and after `next`, and returns the result.",
    "The reporter wraps `next` in try/catch, reports the error and throws it again.",
    "The listener cancels the earlier search, waits 300 ms, then loads results. This is debounce plus 'latest only'.",
    "The store keeps the default middleware and adds the new ones.",
    "The comment shows the same flow as a saga, where `takeLatest` does the cancelling."
  ],
  blocks: {
    main: ["js", "A logger, an error reporter and a debounced listener"],
    intro: "Build the chain yourself to see how it works:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "applyMiddleware in a few lines",
        src: "function createStore(reducer, state, middleware) {\n  let dispatch;\n  const store = { getState: () => state, dispatch: (a) => dispatch(a) };\n  const base = (action) => { state = reducer(state, action); return action; };\n  const links = middleware.map((m) => m(store));               // give each one the store\n  dispatch = links.reduceRight((next, link) => link(next), base); // connect them\n  return store;\n}\nconst thunk = ({ dispatch, getState }) => (next) => (a) => (typeof a === 'function' ? a(dispatch, getState) : next(a));\nconst logger = (store) => (next) => (a) => { const r = next(a); console.log(a.type, '->', store.getState()); return r; };\nconst store = createStore((n, a) => (a.type === 'add' ? n + a.by : n), 0, [thunk, logger]);\nstore.dispatch({ type: 'add', by: 2 });\nstore.dispatch((dispatch, getState) => { if (getState() < 5) dispatch({ type: 'add', by: 10 }); });",
        out: "add -> 2\nadd -> 12",
        notes: ["The thunk itself is never logged. Only the plain action it dispatches goes through the whole chain."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "call", label: "In the middleware (0 = nothing, 1 = next(action), 2 = store.dispatch(action))", min: 0, max: 2, value: 1 }
    ],
    run: v => [
      "<b style='color:#f87171'>The action stops here.</b> The reducer never sees it.",
      "<b style='color:#4ade80'>It moves one step</b> to the following middleware, then to the reducer.",
      "<b style='color:#f87171'>It starts again from the beginning</b>, reaches this line again, and loops forever."
    ][v.call]
  },
  exercises: [
    ["Write a blocker", "Write a middleware that stops every action while `getState().offline` is true, except 'net/online'.", "When do you call next?", "`(s) => (next) => (a) => s.getState().offline && a.type !== 'net/online' ? undefined : next(a)`"],
    ["Find the loop", "`store => next => action => { store.dispatch(action); }` crashes. Why?", "Where does dispatch start?", "It sends the same action from the beginning, so it reaches this middleware again, forever. Use `next(action)`."],
    ["Choose the tool", "Save the cart to localStorage one second after the last change. Which tool?", "React to actions, with a delay.", "The listener middleware: cancel earlier listeners, wait one second, then save."]
  ],
  myths: [
    ["`next` and `dispatch` are the same.", "`next` goes one step further. `dispatch` starts from the beginning."],
    ["Middleware is only for async work.", "Logging, checking and changing actions are also common uses."],
    ["Thunk is a complicated library.", "It is one condition: if it is a function, call it."],
    ["Serious apps need sagas.", "RTK Query, thunks and listeners cover most needs today."],
    ["Middleware order does not matter.", "The first one is the outer layer. It sees actions first and results last."]
  ],
  mistakes: [
    "Forgetting to call or return `next(action)`.",
    "Dispatching the same action inside its own middleware.",
    "Replacing the default middleware by accident.",
    "Hiding important business rules in middleware."
  ],
  say: "A Redux middleware sits between dispatch and the reducer. Its shape is store, next, action: three functions inside each other. The first runs once and receives getState and dispatch, the second runs once when the chain is built and receives next, and the third runs for every action. Thanks to closures, the inner one remembers the others. next passes the action to the following middleware or the reducer, while dispatch starts again from the beginning, so dispatching the same action would loop forever. Code before next sees the old state, and code after it sees the new one, which is how a logger works. The thunk middleware is one condition: if the action is a function, call it with dispatch and getState, otherwise pass it on. Sagas use generators that describe steps, which is powerful for cancelling and combining tasks, but they cost an extra library and more learning. Today I'd use RTK Query for data, thunks for simple flows, and the listener middleware for reactions, and keep sagas where they already exist.",
  follow: [
    "If you are asked to write one, begin with the three arrows, then write `return next(action)`.",
    ["Why is it curried?", "Each part receives its input at a different time: the store at creation, next when the chain is built, and actions later."],
    ["How do you cancel work in a thunk?", "Keep the returned promise and call `abort()`, then use the `signal` in fetch."],
    ["How are sagas tested?", "You step through the generator and compare the described effects."],
    ["Where should analytics go?", "A small middleware or listener that looks for chosen action types."]
  ],
  check: [
    ["What is the shape of a middleware?", "`store => next => action => { … }`"],
    ["What happens if you do not call next?", "The action never reaches the reducer."]
  ],
  quiz: [
    ["Which call starts again from the first middleware?", "`store.dispatch(action)`."],
    ["What does the thunk middleware check?", "Whether the action is a function."],
    ["What does `takeLatest` do in sagas?", "It runs the newest task and cancels the older one."],
    ["How do you add middleware without losing the defaults?", "`getDefaultMiddleware().concat(mine)`."]
  ],
  keys: [
    "Shape: store, next, action. Return `next(action)`.",
    "`next` goes forward. `dispatch` starts again.",
    "Thunk: if it is a function, call it.",
    "RTK Query, thunks and listeners first. Sagas for special cases."
  ],
  moreKeys: ["Before next is the old state, after it is the new one.", "Keep the default middleware."],
  rule: "Look at it, pass it on, and return what comes back.",
  portal: {
    good: [
      "`store => next => action => { … return next(action); }`. Work before `next` sees the old state, and work after it sees the new state.",
      "`next` continues the chain. `dispatch` restarts it. Thunk calls the action if it is a function.",
      "Prefer RTK Query, thunks and the listener middleware. Use sagas for complex cancellable flows or existing code."
    ],
    code: { lang: "js", tags: ["redux", "middleware"], src: "const thunk = ({ dispatch, getState }) => (next) => (action) =>\n  typeof action === 'function' ? action(dispatch, getState) : next(action);" }
  }
});
