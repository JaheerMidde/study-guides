registerGuide("redux-flow", {
  id: "redux-flow",
  track: "redux",
  level: "Easy",
  title: "How does data flow in Redux?",
  concepts: ["state management"],
  goal: "You will be able to trace one click through Redux and say when Redux is worth it.",
  expects: "They want the loop in order, and proof that you would not use Redux for everything.",
  ask: [
    "What happens after you dispatch an action?",
    "Why must reducers be pure?",
    "Redux, Context or a query library?"
  ],
  words: [
    ["State", "The data your app currently holds."],
    ["Pure function", "Same input, same output, and no effect on anything else."],
    ["Immutable update", "Making a new object with the change instead of editing the old one."],
    ["Dispatch", "Sending an action to the store."],
    ["Selector", "A function that reads one piece of the store."],
    ["Store", "The single object holding shared state."],
    ["Action", "A plain object saying what happened."],
    ["Reducer", "A pure function: old state plus action gives new state."]
  ],
  like: [
    "A bank account",
    "You never change the balance by hand.",
    [
      ["The store", "is the account."],
      ["An action", "is a filled-in slip: “paid in 20”."],
      ["The reducer", "is the clerk, who follows fixed rules to get the new balance."],
      ["A selector", "is asking for one number from the statement."]
    ]
  ],
  flow: [
    "User clicks",
    "dispatch(action)",
    "Reducer returns new state",
    "Selectors notice the change",
    "Component re-renders"
  ],
  read: "It only goes one way. To change anything, start again at the first box.",
  explain: [
    "Redux keeps shared data in one place and changes it in one direction only. That makes changes easy to trace.",
    "Components read with selectors and write by dispatching actions. Redux Toolkit removes most of the boilerplate."
  ],
  steps: [
    [
      "Describe what happened",
      "Dispatch an action such as `cart/added`.",
      "A list of events is easy to read when you look for a bug."
    ],
    [
      "Work out the new state",
      "The reducer takes the old state and the action, and returns the next state.",
      "With no hidden inputs, you can replay and test it."
    ],
    [
      "Update the screen",
      "Components whose selected value changed render again.",
      "The rest of the page is left alone."
    ]
  ],
  detail: {
    gives: "One place to look, and a full history of what changed and why.",
    not: "It does not fetch data, and it does not make an app faster by itself.",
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
      at: 3,
      title: "Where does this data belong?",
      head: ["Data", "Put it in", "Because"],
      rows: [
        ["Text being typed in a form", "The component", "Nobody else needs it"],
        ["Lists from the server", "A query cache", "It needs refreshing and loading states"],
        ["Filters and page number", "The URL", "People can share and go back"],
        ["A basket used on many pages", "Redux", "Shared, and changed in several places"]
      ],
      note: "If the last row is nearly empty, you may not need Redux."
    }
  ],
  more: {
    "2": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const reducer = (state, action) =>\n  action.type === 'cart/added' ? { ...state, count: state.count + action.qty } : state;\nconst start = { count: 0 };\nconst end = [{ type: 'cart/added', qty: 2 }, { type: 'other' }, { type: 'cart/added', qty: 1 }].reduce(reducer, start);\nconsole.log(end.count, start.count);",
      out: "3 0",
      see: "The actions build the new state, and the original object is untouched.",
      trade: "One store makes changes easy to trace, but every change takes more code than local state."
    }
  },
  staff: [
    "Keep server data in a cache such as RTK Query or TanStack Query. Much of what people put in Redux is really a copy of the server.",
    "A selector that returns a new object every time causes extra renders. Memoise it.",
    "Name actions after events, such as `orderPlaced`, so several reducers can respond."
  ],
  deeper: {
    titles: ["Server data is different", "Selectors that cost", "Name events"],
    next: ["state", "feed", "event-emitter"],
    fails: [
      ["Server lists grow old in the store", "Two screens disagree", "Move them to a query cache"],
      ["A selector builds a new array", "Renders with no visible change", "Memoise it"],
      ["A reducer does real work", "Replaying actions gives another result", "Move requests and random values out"]
    ]
  },
  practice: {
    title: "How teams use it today",
    points: [
      [
        "Use Redux Toolkit",
        "It is the recommended way. It removes most of the repeated code and warns about common mistakes in development."
      ],
      ["Group by feature", "Keep the slice, its selectors and its tests together."],
      ["Store little", "Save the items and calculate the total. Two stored copies will disagree one day."]
    ]
  },
  senior: {
    measure: ["Renders per action, in the React Profiler.", "How much of the store is copied server data."],
    add: "They can say when not to use Redux, and they describe actions as things that happened, not as ways to set values."
  },
  sources: [
    ["Redux: Essentials", "https://redux.js.org/tutorials/essentials/part-1-overview-concepts"],
    ["Redux Toolkit: createSlice", "https://redux-toolkit.js.org/api/createSlice"]
  ],
  code: "const cart = createSlice({\n  name: 'cart',\n  initialState: { count: 0 },\n  reducers: {\n    added(state) { state.count += 1; } // Immer makes this safe\n  }\n});",
  walk: [
    "`createSlice` makes the reducer and the matching action together.",
    "`state.count += 1` looks like a mutation, but Immer records it and builds a new state."
  ],
  blocks: {
    main: ["javascript", "with Redux Toolkit"],
    intro: "The first block is how you would write it today. The second shows what happens underneath, with no library.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "the same idea by hand",
        src: "const reducer = (state, action) =>\n  action.type === 'cart/added' ? { count: state.count + 1 } : state;\n\nlet state = { count: 0 };\nconst dispatch = action => { state = reducer(state, action); };\n\nconst before = state;\ndispatch({ type: 'cart/added' });\nconsole.log('before:', before.count, 'after:', state.count);\nconsole.log('same object?', before === state);",
        out: "before: 0 after: 1\nsame object? false",
        notes: [
          "The old state is untouched, so you can compare, log or go back.",
          "An unknown action returns the same object, which tells components that nothing changed."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "a",
        label: "Items added",
        min: 0,
        max: 8,
        value: 2
      },
      {
        id: "r",
        label: "Items removed",
        min: 0,
        max: 8,
        value: 0
      }
    ],
    run: v => `State after replaying the actions: <code>{ count: ${Math.max(0, v.a - v.r)} }</code> (this reducer never goes below 0). Same actions, same result.`
  },
  demos: [],
  exercises: [
    [
      "Fix the reducer",
      "In plain Redux, what is wrong with `state.items.push(item); return state;`?",
      "Is it a new object?",
      "It changes the old state and returns the same object, so components may not update. Return `{ ...state, items: [...state.items, item] }`, or use Redux Toolkit."
    ],
    [
      "Place the data",
      "Where do these belong? a) an open menu, b) a product list from the server, c) the signed-in person.",
      "Who needs it, and who owns it?",
      "a) the component, b) a query cache, c) shared state, in Redux or context, because many parts need it."
    ]
  ],
  myths: [
    ["Every React app needs Redux.", "Many do well with local state, context and a query cache."],
    [
      "Reducers are a good place to load data.",
      "They must be pure. Load data in thunks, listeners or a query library, then dispatch the result."
    ],
    [
      "With Redux Toolkit you really change the state.",
      "It looks that way. Immer records your changes and builds a new state for you."
    ]
  ],
  mistakes: ["Putting every bit of form state in the store.", "Fetching data or using random values inside a reducer."],
  say: "Redux is one store with one-way data flow. A component dispatches an action, reducers compute new state, and subscribed components re-render through selectors. I use Redux Toolkit, and only for state that really is shared.",
  follow: [
    "Before I add anything to the store, I ask who owns the data. Server data goes into a query cache, because it needs refreshing. Form text stays in the component, and filters belong in the URL. What is left is usually small. I name actions after things that happened, such as an order being placed, so several reducers can react, and the action log reads like a history.",
    [
      "What is a thunk?",
      "A function you dispatch instead of a plain action. It can wait for a request and then dispatch the result."
    ],
    [
      "How do you stop needless renders?",
      "Select the smallest value you need, and memoise selectors that build new arrays or objects."
    ],
    [
      "Redux or context?",
      "Context passes a value down and suits things that change rarely, such as the theme. Redux adds selectors, middleware and tools for state that changes often."
    ]
  ],
  check: [
    [
      "Why must reducers be pure?",
      "So the same input always gives the same output, which makes debugging reliable."
    ],
    ["When might you not need Redux?", "When state is local, or is server data handled by a query cache."]
  ],
  quiz: [
    [
      "An action arrives that a reducer does not know. What should it return?",
      "The same state object, unchanged."
    ],
    [
      "Why is `orderPlaced` a better name than `setCartEmpty`?",
      "It says what happened. The cart, the history and the messages can each decide how to react."
    ]
  ],
  keys: [
    "Dispatch, reduce, select, render.",
    "Reducers: no requests, no randomness.",
    "Only shared client state belongs here."
  ],
  moreKeys: [],
  rule: "Ask who owns the data before you put it in the store.",
  portal: {}
});
