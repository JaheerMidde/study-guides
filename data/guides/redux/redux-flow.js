registerGuide("redux-flow", {
  id: "redux-flow",
  track: "redux",
  order: 1,
  level: "Easy",
  title: "How does data flow in Redux?",
  concepts: ["redux", "state management", "reducers", "immutability"],
  goal: "You will be able to follow one button click all the way through Redux, name each part it passes through, explain why reducers must be pure, and say when Redux is worth using.",
  expects: "The interviewer wants the loop in the right order, the reason it goes in only one direction, and proof that you would not use Redux for everything.",
  ask: [
    "Walk me through what happens when a user clicks 'Add to cart'.",
    "What is a reducer, and why must it be pure?",
    "Why can't a component change the store directly?",
    "When would you not use Redux?"
  ],
  words: [
    ["State", "The data your app remembers, such as the items in the cart."],
    ["Store", "The single object that holds the Redux state."],
    ["Action", "A plain object describing what happened, such as `{ type: 'cart/added', payload: 'p1' }`."],
    ["Dispatch", "Sending an action to the store."],
    ["Reducer", "A function that takes the current state and an action, and returns the next state."],
    ["Pure function", "A function that gives the same output for the same input and changes nothing outside itself."],
    ["Immutable update", "Making a new object with the change instead of editing the old one."],
    ["Selector", "A function that reads a piece of state, such as `state => state.cart.items`."],
    ["Subscribe", "Asking the store to tell you when the state changes."],
    ["One-way data flow", "Data moves in one loop: screen, action, reducer, store, screen."],
    ["Payload", "The extra data an action carries, such as the product id."],
    ["Provider", "The React component that makes the store available to every component inside it."]
  ],
  like: [
    "A bank counter",
    "You cannot walk into the vault and move money yourself. You fill in a slip, the clerk follows fixed rules, writes a new balance, and everyone who looks at the account sees the new number.",
    [
      ["The slip", "An action: what you want, written down."],
      ["Handing it over", "Dispatch."],
      ["The clerk with fixed rules", "The reducer."],
      ["The account book", "The store."],
      ["Reading your balance", "A selector."]
    ]
  ],
  flow: [
    "1. The user clicks, and the component dispatches an action",
    "2. The store passes the current state and the action to the reducer",
    "3. The reducer returns a new state",
    "4. The store saves it and tells subscribers",
    "5. Components whose selected data changed render again"
  ],
  who: ["click", "action", "reducer", "store", "selector"],
  read: "The screen never edits the state. It sends a message (action), one function (reducer) works out the next state, the store keeps it, and the screen reads it again.",
  explain: [
    "Redux is a small library that keeps shared state in one place, called the store. The idea is that the state can only change in one way: you send the store an action, a plain object that says what happened. 'An item was added' is an action. 'Set the number to 3' is usually a weaker one, because it does not tell you why.",
    "The store gives the action and the current state to a reducer. The reducer returns the next state. It must be pure: no network calls, no random numbers, no editing of the old state. That rule is what makes Redux predictable. If you know the starting state and the list of actions, you can always work out the final state. Tools such as Redux DevTools use this to show each step and even go back in time.",
    "React components read state with a selector through `useSelector`, and send actions with `useDispatch`. When the store changes, each component's selector runs again, and only components whose selected value changed will render. Redux is useful when many distant parts of the app share state that changes in many ways. For a form or an open menu, `useState` is enough. For data from a server, a data-fetching tool is usually a better fit."
  ],
  steps: [
    ["Describe the state", "Write the starting state as a plain object: `{ items: {} }`.", "Deciding the shape first makes the rest simple."],
    ["Name what can happen", "List events such as `cart/added` and `cart/removed`.", "Actions named after events are easier to understand in a log."],
    ["Write the reducer", "For each action return a new state. For an unknown action, return the state you were given.", "Returning the same object tells Redux that nothing changed."],
    ["Create the store", "Pass the reducer to the store and wrap the app in `Provider`.", "There is one store, so there is one source of truth."],
    ["Read with selectors", "Use `useSelector(state => state.cart.items)` and select only what the component needs.", "Selecting less means rendering less."],
    ["Send actions", "Use `dispatch(added('p1'))` in event handlers.", "The component says what happened. It does not decide how the state changes."]
  ],
  detail: {
    gives: "Every change is visible as a named action, so bugs are easier to repeat and explain.",
    not: "Redux does not fetch data, and it does not make an app faster by itself. It also adds extra steps to every change.",
    seq: {
      at: 3,
      lanes: ["Component", "Store", "Reducer"],
      rows: [
        ["Change", 0, 1, "dispatch: item added"],
        ["Change", 1, 2, "Old state + action"],
        ["Change", 2, 1, "New state"],
        ["Update", 1, 0, "Your value changed"]
      ],
      read: "The component never talks to the reducer. Everything goes through the store, which is why one log can show every change."
    }
  },
  tables: [
    {
      at: 6,
      title: "Where should this state live?",
      head: ["State", "Good home", "Why"],
      rows: [
        ["Is this menu open?", "`useState`", "Only one component cares"],
        ["Products from an API", "RTK Query or TanStack Query", "It needs caching and refetching"],
        ["Filters in a product list", "The URL", "People can share or bookmark it"],
        ["A cart or editor used across the app", "Redux", "Many distant parts change it in many ways"]
      ],
      note: "Start with the simplest home. Move state only when you feel a real problem."
    }
  ],
  more: {
    3: {
      how: "A reducer must return a new object. Editing the old one hides the change:",
      lang: "js",
      code: "const bad = (state) => { state.count++; return state; };\nconst good = (state) => ({ ...state, count: state.count + 1 });\nconst a = { count: 0 };\nconsole.log('edited, looks changed?', bad(a) !== a);\nconst b = { count: 0 };\nconsole.log('copied, looks changed?', good(b) !== b);",
      out: "edited, looks changed? false\ncopied, looks changed? true",
      see: "Redux and React compare object identity. An edited object is still the same object, so the screen may not update."
    }
  },
  staff: [
    "Once you're comfortable with the loop, design actions as events ('order/submitted'), so several slices of state can react to the same action.",
    "Keep server data out of hand-written reducers. A cache tool already solves loading, errors and refetching.",
    "Agree on team rules: which state belongs in Redux, how files are arranged by feature, and that selectors are the only way to read state.",
    "With server rendering, create a new store for each request, so one user's state never reaches another user."
  ],
  deeper: {
    titles: ["Actions as events", "Keeping server data elsewhere", "Team rules for shared state", "One store per request on the server"],
    next: ["redux-toolkit", "redux-selectors", "choosing-state-management"]
  },
  practice: {
    title: "Say the loop out loud",
    after: 5,
    points: [
      ["Out", "Click, action, dispatch."],
      ["Work", "Reducer returns the next state."],
      ["Back", "Store notifies, selector reads, screen updates."]
    ]
  },
  senior: {
    layers: {
      title: "Common Redux problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The screen does not update", "The reducer edited the old state", "Return a new object, or use Redux Toolkit"],
        ["Everything renders on every action", "A selector returns a new object each time", "Select smaller values or memoise the selector"],
        ["A reducer gives different results", "It uses the current time or random ids", "Create those before dispatching"],
        ["Too much code for small features", "Local state was put in Redux", "Move it back to `useState`"]
      ],
      note: "Most Redux bugs come from breaking the 'pure function' rule."
    },
    groups: [["Rules to remember", [
      ["One store", "One place to look for shared state."],
      ["Read-only state", "Only actions can lead to a change."],
      ["Pure reducers", "Same input, same output, no side effects."]
    ]]],
    measure: ["Use Redux DevTools to see each action and what it changed.", "Use React Profiler to see which components rendered."],
    code: {
      lang: "js",
      src: "const actions = [{ type: 'add' }, { type: 'add' }, { type: 'remove' }];\nconst reducer = (n, a) => (a.type === 'add' ? n + 1 : a.type === 'remove' ? n - 1 : n);\nconsole.log('replayed state:', actions.reduce(reducer, 0));",
      see: "`replayed state: 1`. Replaying the same actions always gives the same state. This is how time travel works."
    },
    add: "A strong answer follows one click through action, reducer, store and selector, explains purity and immutable updates, and gives examples of state that should not be in Redux."
  },
  sources: [
    ["Redux: Application Data Flow", "https://redux.js.org/tutorials/essentials/part-1-overview-concepts"],
    ["Redux: Three Principles", "https://redux.js.org/understanding/thinking-in-redux/three-principles"],
    ["Redux FAQ: When should I use Redux?", "https://redux.js.org/faq/general"]
  ],
  code: `// A tiny Redux, to show that there is no magic
function createStore(reducer, state) {
  const listeners = new Set();
  return {
    getState: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    dispatch(action) {
      state = reducer(state, action);   // the only line that changes the state
      listeners.forEach((fn) => fn());  // tell everyone who is listening
      return action;
    },
  };
}

// The reducer: current state + what happened = next state
function cart(state = { items: {} }, action) {
  switch (action.type) {
    case 'cart/added': {
      const id = action.payload;
      return { ...state, items: { ...state.items, [id]: (state.items[id] ?? 0) + 1 } };
    }
    case 'cart/removed': {
      const { [action.payload]: gone, ...rest } = state.items;
      return { ...state, items: rest };
    }
    default:
      return state;                     // unknown action: nothing changed
  }
}

const store = createStore(cart, { items: {} });
store.subscribe(() => console.log(store.getState().items));
store.dispatch({ type: 'cart/added', payload: 'laptop' });
store.dispatch({ type: 'cart/added', payload: 'laptop' });
store.dispatch({ type: 'cart/removed', payload: 'laptop' });`,
  walk: [
    "`createStore` keeps the state in a closure, so nobody outside can edit it directly.",
    "`dispatch` is the only way in. It asks the reducer for the next state and then notifies listeners.",
    "The reducer copies the objects it changes and returns the original state for unknown actions.",
    "`subscribe` returns a function that stops listening, which is what React needs for cleanup.",
    "The three dispatches log one laptop, two laptops, and then an empty cart."
  ],
  blocks: {
    main: ["js", "A 12-line Redux store and a cart reducer"],
    intro: "Follow three actions through the loop:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "State after each action",
        src: "const cart = (state, action) =>\n  action.type === 'added' ? { ...state, count: state.count + 1 }\n  : action.type === 'cleared' ? { ...state, count: 0 }\n  : state;\nlet state = { count: 0 };\nfor (const type of ['added', 'added', 'cleared', 'unknown']) {\n  const next = cart(state, { type });\n  console.log(type + ':', next.count, next === state ? '(same object)' : '(new object)');\n  state = next;\n}",
        out: "added: 1 (new object)\nadded: 2 (new object)\ncleared: 0 (new object)\nunknown: 0 (same object)",
        notes: ["For the unknown action the same object comes back, so nothing needs to render."]
      },
      {
        lang: "jsx",
        title: "The same loop in a React component",
        src: "import { useDispatch, useSelector } from 'react-redux';\n\nfunction AddButton({ id }) {\n  const count = useSelector((state) => state.cart.items[id] ?? 0); // read\n  const dispatch = useDispatch();\n  return (\n    <button onClick={() => dispatch({ type: 'cart/added', payload: id })}>\n      Add to cart ({count})\n    </button>\n  );\n}",
        notes: ["The component says what happened and reads the result. It never edits the state."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "adds", label: "'added' actions", min: 0, max: 5, value: 2 },
      { id: "removes", label: "'removed' actions", min: 0, max: 5, value: 1 }
    ],
    run: v => {
      const log = [...Array(v.adds).fill("added"), ...Array(v.removes).fill("removed")];
      let n = 0;
      const path = log.map(a => (n = a === "added" ? n + 1 : Math.max(0, n - 1)));
      return log.length ? `Actions: ${log.join(", ")}<br>State after each: <b>${[0, ...path].join(" → ")}</b>` : "No actions, so the state stays <b>0</b>.";
    }
  },
  exercises: [
    ["Put it in order", "Order these: reducer runs, button clicked, component renders, action dispatched, store saves state.", "Start with the user.", "Button clicked, action dispatched, reducer runs, store saves state, component renders."],
    ["Find the bug", "`case 'added': state.items.push(action.payload); return state;` Why does the screen not update?", "Is it a new object?", "The reducer edits the old array and returns the same object. Return `{ ...state, items: [...state.items, action.payload] }`."],
    ["Redux or not?", "A search box value used by one page. Should it be in Redux?", "Who else needs it?", "No. Use `useState`, or the URL if people should be able to share the search."]
  ],
  myths: [
    ["Every React app needs Redux.", "Many apps are fine with local state and a data-fetching library."],
    ["Dispatch changes the state by itself.", "Dispatch sends the action. The reducer works out the next state."],
    ["Reducers can call an API.", "Reducers must be pure. API calls belong in middleware or a data tool."],
    ["Changing the store renders every component.", "Only components whose selected value changed will render."],
    ["Redux means a lot of boilerplate.", "Redux Toolkit, the recommended way today, removes most of it."]
  ],
  mistakes: [
    "Editing state inside a reducer.",
    "Putting every piece of state in Redux.",
    "Calling `Date.now()` or `Math.random()` in a reducer.",
    "Selecting the whole state in a component."
  ],
  say: "Redux keeps shared state in a single store, and data moves in one direction. When a user clicks 'Add to cart', the component dispatches an action, a plain object such as cart/added with the product id. The store passes the current state and that action to a reducer, a pure function that returns the next state without editing the old one. The store saves it and notifies subscribers. Each component reads what it needs through a selector, and only those whose selected value changed render again. Because reducers are pure, the same actions always give the same state, which makes bugs easy to repeat and allows time travel in the DevTools. I use Redux when many distant parts of an app share state that changes in many ways. For a menu I use local state, for filters the URL, and for server data a caching tool.",
  follow: [
    "If you have time, mention that you would write it with Redux Toolkit today.",
    ["Why must reducers be pure?", "So the same state and action always give the same result. This makes testing, debugging and replaying possible."],
    ["How does React know when to render?", "`useSelector` subscribes to the store, runs the selector after each action, and renders if the result is a different reference."],
    ["How is this different from Context?", "Context passes a value down the tree, and every consumer renders when it changes. Redux adds selectors, middleware and DevTools."],
    ["Where do side effects go?", "In middleware such as thunks or listeners, or in RTK Query. Never in reducers."]
  ],
  check: [
    ["What does a reducer receive, and what does it return?", "The current state and an action. It returns the next state."],
    ["What should a reducer return for an unknown action?", "The same state object it received."]
  ],
  quiz: [
    ["What is an action?", "A plain object that describes what happened, with a `type`."],
    ["Why are updates immutable?", "A new object lets Redux and React detect the change by comparing references."],
    ["Which hook reads state from the store?", "`useSelector`."],
    ["Name one kind of state that usually does not belong in Redux.", "A menu being open, form input, or data from a server."]
  ],
  keys: [
    "One loop: action, reducer, store, selector, screen.",
    "Reducers are pure and return new objects.",
    "Only components whose selected value changed render.",
    "Use Redux for shared state with complex changes, not for everything."
  ],
  moreKeys: ["Name actions after events.", "Write it with Redux Toolkit today."],
  rule: "Say what happened, let one pure function work out what is next, then read it back.",
  portal: {
    good: [
      "Component dispatches an action, the reducer returns a new state, the store notifies, and selectors decide which components render.",
      "Reducers are pure: no API calls, no random values, no edits to the old state.",
      "Keep local state in `useState`, filters in the URL, and server data in a query cache."
    ],
    code: { lang: "js", tags: ["redux", "state management"], src: "dispatch({ type: 'cart/added', payload: id });\n// store: state = reducer(state, action)\nconst items = useSelector((s) => s.cart.items);" }
  }
});
