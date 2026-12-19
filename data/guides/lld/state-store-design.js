registerGuide("state-store-design", {
  id: "state-store-design",
  track: "lld",
  order: 5,
  level: "Medium",
  title: "Design a small state store: observer, singleton and testability",
  concepts: ["low-level design", "state management", "observer pattern", "testing"],
  goal: "You will be able to design a tiny store like Zustand in about twenty lines: hold the state, tell subscribers when it changes, connect it to React safely, and avoid the problems that come with a single shared instance.",
  expects: "The interviewer wants a minimal API (`getState`, `setState`, `subscribe`), only useful notifications, selectors so components render less, `useSyncExternalStore` for React, and a clear answer about singletons, tests and server rendering.",
  ask: [
    "Design a small state store.",
    "How do components render only when their part changes?",
    "How do you connect it to React?",
    "Is a global store a good idea for tests and server rendering?"
  ],
  words: [
    ["Store", "An object that holds state outside of components and announces changes."],
    ["Subscriber", "A function that wants to know about changes."],
    ["Observer pattern", "One object keeps a list of subscribers and notifies them."],
    ["Singleton", "One shared instance for the whole program."],
    ["Factory function", "A function that creates a new instance each time, such as `createStore()`."],
    ["Snapshot", "The state at one moment. It must not be changed afterwards."],
    ["Selector", "A function that picks the part of the state you need."],
    ["Partial update", "Passing only the changed fields, which are merged into the state."],
    ["Updater function", "`setState(s => ({ count: s.count + 1 }))`: the new state depends on the latest one."],
    ["useSyncExternalStore", "The React hook for reading from a store outside React."],
    ["Tearing", "Two parts of the screen showing different versions of the same state."],
    ["Test isolation", "One test cannot affect another."]
  ],
  like: [
    "A whiteboard in an office",
    "Everyone can read the whiteboard. Only one person writes on it, and after writing they ring a bell. People who care look up. If each team has its own board, they do not disturb each other. If the whole building shares one board, yesterday's notes confuse today's meeting.",
    [
      ["The whiteboard", "The state."],
      ["Ringing the bell", "Notifying subscribers."],
      ["Looking only at your line", "A selector."],
      ["One board for the building", "A singleton."],
      ["A clean board for each meeting", "A new store for each test or request."]
    ]
  ],
  flow: [
    "1. `createStore(initial)` keeps the state in a closure",
    "2. A component subscribes and reads its part",
    "3. `setState` creates a new state object",
    "4. If something changed, every subscriber is told",
    "5. Each component compares its part and renders only if it is different"
  ],
  who: ["hold", "subscribe", "change", "notify", "compare"],
  read: "The store is simple: it holds, it changes, it tells. The decision to render belongs to each component, based on the part it selected.",
  explain: [
    "A store needs only three abilities: give me the state, change the state, and tell me when it changes. That is the observer pattern with a value inside. Keep the state in a closure, so nobody can replace it from outside, and keep subscribers in a `Set`. When `setState` is called, build a new object. If nothing is different, do nothing. Otherwise save it and call every subscriber.",
    "To avoid unnecessary renders, let each component choose its part with a selector, such as `useStore(store, s => s.count)`. React's `useSyncExternalStore` does the connection. It subscribes, reads a snapshot, compares it with the last one using `Object.is`, and renders only if it changed. It also prevents tearing, where one component shows the old value and another shows the new one during the same render. One rule follows from this: a selector must not create a new object each time, or React will see an endless change.",
    "Then comes the design question: one store, or many? A module that exports a ready-made store is a singleton. It is convenient in the browser. But tests share it, so one test's data leaks into the next. On a server it is dangerous: all users share the same memory, and one visitor could see another's data. The solution is to export a factory, `createCartStore()`, and create one for each app, test or request. In React you can pass it through Context. You keep the comfort and lose the risk."
  ],
  steps: [
    ["Agree on the API", "`getState`, `setState(partial or function)`, `subscribe(fn)` returning unsubscribe.", "Three functions are enough and easy to explain."],
    ["Keep the state private", "Store it in a closure, and always create a new object.", "Subscribers can compare references, and nobody can edit it by accident."],
    ["Skip empty updates", "If no field changed (`Object.is`), return early.", "No change, no work."],
    ["Notify a copy of the subscribers", "`for (const fn of [...listeners]) fn()`.", "Subscribers may unsubscribe while being notified."],
    ["Connect to React", "`useSyncExternalStore(store.subscribe, () => selector(store.getState()))`.", "It handles subscription, comparison and consistent rendering."],
    ["Export a factory", "`createCartStore(initial)`, shared through Context when needed.", "Fresh state for each test and each server request."]
  ],
  detail: {
    gives: "Shared state in about twenty lines, with few renders and easy tests.",
    not: "It has no DevTools, no async handling and no caching for server data. For a real product, use a small tested library unless you have a special reason."
  },
  tables: [
    {
      at: 6,
      title: "Singleton or factory?",
      head: ["Situation", "Shared singleton", "Factory"],
      rows: [
        ["Browser-only app", "Fine", "Fine"],
        ["Unit tests", "Data leaks between tests, so you must reset it", "A new store for each test"],
        ["Server rendering", "Users can share data: dangerous", "A new store for each request"],
        ["The same widget twice on a page", "Both show the same state", "Each has its own"]
      ],
      note: "You can always create one shared store from a factory. The other direction is hard."
    }
  ],
  more: {
    3: {
      how: "Skipping empty updates prevents useless work:",
      lang: "js",
      code: "const changed = (state, partial) => Object.keys(partial).some((k) => !Object.is(state[k], partial[k]));\nconst state = { count: 1, theme: 'dark' };\nconsole.log(changed(state, { theme: 'dark' }));\nconsole.log(changed(state, { theme: 'light' }));\nconsole.log(changed({ n: NaN }, { n: NaN }));",
      out: "false\ntrue\nfalse",
      see: "`Object.is` also treats NaN as equal to itself, which `===` does not."
    }
  },
  staff: [
    "Once you're comfortable with the core, add features as wrappers around the store: logging, saving to storage, or undo. The core stays small.",
    "Keep actions next to the state, and export small hooks such as `useCartCount()`, so components do not know the state's shape.",
    "For server rendering, pass the starting state to the browser and create the store from it, so both sides show the same first screen.",
    "Know when to stop: if you need DevTools, middleware and async handling, choose Zustand or Redux Toolkit instead of growing your own."
  ],
  deeper: {
    titles: ["Features as wrappers", "Small hooks as the public API", "Starting state from the server", "When to use a library"],
    next: ["event-emitter", "zustand-cross-user-ssr-leak", "choosing-state-management"]
  },
  practice: {
    title: "Build it in fifteen minutes",
    after: 5,
    points: [
      ["Core", "getState, setState, subscribe."],
      ["React", "A `useStore` hook with a selector."],
      ["Test", "Two stores from the same factory do not affect each other."]
    ]
  },
  senior: {
    layers: {
      title: "Store problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["'getSnapshot should be cached' or an endless loop", "The selector returns a new object", "Select single values, or compare shallowly"],
        ["Counter adds 1 instead of 2", "Two updates used the same old value", "Use the updater function"],
        ["The screen does not update", "The state object was edited", "Create a new object"],
        ["Tests pass alone and fail together", "A shared singleton", "Create a store for each test"],
        ["One user sees another's data", "A module-level store on the server", "A store for each request"]
      ],
      note: "The last one is a privacy problem, so mention it without being asked."
    },
    groups: [["Questions to ask first", [
      ["Who reads it?", "If it is one subtree, `useState` or Context may be enough."],
      ["Is it server data?", "Then a query cache is a better fit."]
    ]]],
    measure: ["Renders for each update in React Profiler.", "Number of subscribers over time, to catch leaks."],
    code: {
      lang: "js",
      src: "const createCounter = () => { let n = 0; return { add: () => ++n }; };\nconst testOne = createCounter(), testTwo = createCounter();\ntestOne.add(); testOne.add();\nconsole.log('second test starts at', testTwo.add() - 1);",
      see: "`second test starts at 0`. Each call to the factory gives a clean instance."
    },
    add: "A strong answer offers three functions, immutable updates, early exit, a selector hook with `useSyncExternalStore`, and a factory instead of a singleton, with tests and server rendering as reasons."
  },
  sources: [
    ["React: useSyncExternalStore", "https://react.dev/reference/react/useSyncExternalStore"],
    ["Zustand: Introduction", "https://zustand.docs.pmnd.rs/learn/getting-started/introduction"],
    ["Refactoring Guru: Singleton pattern", "https://refactoring.guru/design-patterns/singleton"]
  ],
  code: `import { createContext, useContext, useState, useSyncExternalStore } from 'react';

export function createStore(initial) {
  let state = initial;                       // private, inside the closure
  const listeners = new Set();

  return {
    getState: () => state,
    setState(update) {
      const partial = typeof update === 'function' ? update(state) : update;
      const changed = Object.keys(partial).some((k) => !Object.is(state[k], partial[k]));
      if (!changed) return;                  // nothing to tell
      state = { ...state, ...partial };      // always a new object
      for (const fn of [...listeners]) fn();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

// Connect any store to React. The component renders only if its part changed.
export function useStore(store, selector) {
  const read = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, read, read);
}

// A feature store is a factory: new state for each app, test or request
export function createCartStore(initial = { items: [], open: false }) {
  const store = createStore(initial);
  return {
    ...store,
    add: (item) => store.setState((s) => ({ items: [...s.items, item] })),
    toggle: () => store.setState((s) => ({ open: !s.open })),
  };
}

const CartContext = createContext(null);
export function CartProvider({ initial, children }) {
  const [store] = useState(() => createCartStore(initial));   // created once
  return <CartContext.Provider value={store}>{children}</CartContext.Provider>;
}
export const useCart = (selector) => useStore(useContext(CartContext), selector);

function CartBadge() {
  const count = useCart((s) => s.items.length);   // ignores changes to 'open'
  return <span aria-label={count + ' items in cart'}>{count}</span>;
}`,
  walk: [
    "`createStore` is the whole core: private state, a Set of listeners and three functions.",
    "`setState` accepts an object or a function, stops early if nothing changed, and creates a new object.",
    "`useStore` gives React a way to subscribe and read. The third argument is used on the server.",
    "`createCartStore` adds named actions, so components say `add(item)` and not `setState(...)`.",
    "`CartProvider` creates one store for each app, so tests and server requests are separate. `CartBadge` ignores changes to `open`."
  ],
  blocks: {
    main: ["jsx", "A small store, a React hook and a cart built on them"],
    intro: "The core, tested without React:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Who is told, and when?",
        src: "function createStore(state) {\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    setState(u) {\n      const p = typeof u === 'function' ? u(state) : u;\n      if (!Object.keys(p).some((k) => !Object.is(state[k], p[k]))) return;\n      state = { ...state, ...p };\n      for (const fn of [...listeners]) fn();\n    },\n    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },\n  };\n}\nconst store = createStore({ count: 0, theme: 'light' });\nlet calls = 0;\nconst stop = store.subscribe(() => calls++);\nstore.setState({ theme: 'light' });              // no change\nstore.setState((s) => ({ count: s.count + 1 }));\nstore.setState((s) => ({ count: s.count + 1 }));\nstop();\nstore.setState({ count: 99 });                   // nobody listens\nconsole.log(store.getState(), 'notified', calls, 'times');",
        out: "{ count: 99, theme: 'light' } notified 2 times",
        notes: ["No notification for the empty update, and none after unsubscribing."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "users", label: "People visiting the server at the same time", min: 1, max: 10, value: 3 },
      { id: "factory", label: "Store (0 = one shared, 1 = one for each request)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.factory) return `<b style='color:#4ade80'>${v.users} separate store${v.users > 1 ? "s" : ""}.</b> Each person sees only their own cart.`;
      return v.users > 1
        ? `<b style='color:#f87171'>1 store shared by ${v.users} people.</b> One visitor's cart can appear on another visitor's page.`
        : "<b style='color:#facc15'>It looks fine with one visitor.</b> The problem appears only under real traffic.";
    }
  },
  exercises: [
    ["Lost update", "`setState({ count: getState().count + 1 })` is called by two async functions that both read the count earlier. What can happen?", "When was the old value read?", "Both may add to the same old value, so one update is lost. Use `setState(s => ({ count: s.count + 1 }))`."],
    ["Endless rendering", "`useStore(store, s => ({ a: s.a, b: s.b }))` gives an error in React. Why?", "Is it the same object?", "The selector creates a new object on each read. Select `a` and `b` separately, or use a shallow comparison."],
    ["Test order", "Test B fails only when it runs after test A. What do you suspect?", "What do they share?", "A singleton store that still holds A's data. Create a new store in each test."]
  ],
  myths: [
    ["You need a library for shared state.", "The core is twenty lines. Libraries add tools and tested edge cases."],
    ["All subscribers render on every change.", "They are told, but each renders only if its selected part is different."],
    ["A singleton is always bad.", "It is fine in a browser-only app. It is risky in tests and on servers."],
    ["useEffect and useState are enough to subscribe.", "They can miss an update or show mixed values. `useSyncExternalStore` handles it."],
    ["Context is a store.", "Context passes a value down. It is a good way to share a store."]
  ],
  mistakes: [
    "Editing the state object directly.",
    "Creating objects in selectors.",
    "Exporting only a ready-made global store.",
    "Forgetting to return an unsubscribe function."
  ],
  say: "I'd start with three functions: getState, setState and subscribe. The state lives in a closure, and subscribers in a Set. setState accepts an object or an updater function, stops if nothing changed, creates a new object, and then notifies a copy of the subscribers. To connect React I'd use useSyncExternalStore with a selector, so a component renders only when its own part changes, and all components see the same version during a render. Selectors must return stable values, because a new object each time looks like an endless change. The important design decision is to export a factory, not a ready-made instance. A singleton is convenient in the browser, but tests leak into each other, and on a server all visitors would share one store, which is a privacy problem. So I create one store for each app, test or request, and pass it through Context. If we later need DevTools, middleware or async handling, I'd move to Zustand or Redux Toolkit.",
  follow: [
    "Mention server rendering yourself. It shows that you think beyond the happy path.",
    ["How would you add undo?", "Keep a list of earlier states. Because updates are immutable, old snapshots stay correct."],
    ["How would you save it to localStorage?", "Subscribe, save after a short delay, and check the data when you load it."],
    ["How do you update twice without two renders?", "React groups updates made in the same event. You can also pass both fields in one `setState`."],
    ["How is this different from an event emitter?", "A store also holds the current value, so late subscribers can read it."]
  ],
  check: [
    ["What are the three basic functions of a store?", "getState, setState and subscribe."],
    ["Why prefer a factory to a singleton?", "Each test or server request gets its own state."]
  ],
  quiz: [
    ["Which React hook reads an external store safely?", "`useSyncExternalStore`."],
    ["Why use an updater function?", "It works with the latest state, so no update is lost."],
    ["What is tearing?", "Parts of the screen showing different versions of the same state."],
    ["What must a selector not do?", "Create a new object or array on each call."]
  ],
  keys: [
    "Hold, change, tell: three functions.",
    "New objects only, and no notification without a change.",
    "Selectors plus `useSyncExternalStore` limit renders.",
    "Export a factory for tests and servers."
  ],
  moreKeys: ["Add features as wrappers.", "Server data belongs in a query cache."],
  rule: "Keep one whiteboard for each meeting, and ring the bell only when something is new.",
  portal: {
    good: [
      "`getState`, `setState` (object or updater, immutable, skips empty updates) and `subscribe` (returns unsubscribe).",
      "Connect with `useSyncExternalStore` and a selector that returns stable values.",
      "Export `createStore()` as a factory. A singleton leaks between tests and between users on a server."
    ],
    code: { lang: "js", tags: ["low-level design", "state management"], src: "function createStore(state) {\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    setState(p) { state = { ...state, ...p }; for (const fn of [...listeners]) fn(); },\n    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },\n  };\n}" }
  }
});
