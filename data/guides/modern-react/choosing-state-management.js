registerGuide("choosing-state-management", {
  id: "choosing-state-management",
  track: "modern-react",
  order: 6,
  level: "Hard",
  title: "Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines",
  replacesTitle: "How do you choose a state management approach?",
  concepts: ["react", "state management", "redux", "zustand", "context", "state machines"],
  goal: "You will be able to sort any piece of data in an app into the right kind of state, and then pick the simplest tool that handles it: local state, URL, server cache, Context, Redux Toolkit, Zustand, signals or a state machine, explaining each choice in plain words.",
  expects: "This is a judgement question. The interviewer does not want a favourite library; they want a method. Show that you first ask what kind of state it is (server data, URL, form, UI, shared client state), then choose the lightest tool, and that you know the real trade-offs of each option.",
  ask: [
    "How do you decide where a piece of state should live?",
    "Why is server data usually not a job for Redux or Zustand any more?",
    "When is Context enough, and when does it cause performance problems?",
    "When would you reach for a state machine?"
  ],
  words: [
    ["Local state", "State owned by one component with `useState` or `useReducer`, such as whether a dropdown is open."],
    ["Lifting state up", "Moving state to the nearest common parent so two sibling components can share it."],
    ["Server state", "Data whose real copy lives on a server, such as products or the cart. It needs caching, refetching and invalidation."],
    ["URL state", "State stored in the address bar, such as `?page=2&sort=price`. It survives reloads and can be shared as a link."],
    ["Context", "A React feature for passing a value deep into the tree without props. Every consumer re-renders when the value changes."],
    ["Redux Toolkit (RTK)", "The official, modern way to use Redux: one central store, changes described as actions, strong DevTools and conventions for large teams."],
    ["Zustand", "A small library for shared client state: create a store with a hook, read slices with selectors, very little boilerplate."],
    ["Signals", "Values that notify exactly the code that reads them when they change, as in Preact Signals or Solid. React does not use them natively."],
    ["State machine", "A model where the UI is always in one named state (idle, loading, success, error) and only allowed transitions can happen. XState is a popular library."],
    ["Selector", "A function that picks one slice of a store, such as `s => s.cartCount`, so a component only re-renders when that slice changes."],
    ["Derived state", "A value calculated from other state, such as a total from cart items. It should be computed, not stored separately."],
    ["Global state", "State many unrelated parts of the app need, such as the logged-in user or theme. Usually much smaller than people think."]
  ],
  like: [
    "Where you keep things at home",
    "You do not put everything in one big cupboard. Your toothbrush stays in the bathroom (local), the house keys hang by the door for everyone (global), groceries come from the shop and go off (server data), and the washing machine follows a strict programme (state machine).",
    [
      ["Local state", "Things kept in the room where they are used."],
      ["Server cache (TanStack Query)", "The fridge: food from the shop, with use-by dates and restocking."],
      ["Context, Zustand, Redux", "The hallway hooks where shared things hang, from a small hook to a full organised wall."],
      ["State machine", "A washing machine programme: it can only move from wash to rinse to spin."]
    ]
  ],
  flow: [
    "1. Classify the state: server, URL, form, local UI or shared client state",
    "2. Server state: a server cache like TanStack Query or framework loaders",
    "3. URL state: search params; form state: the form or a form library",
    "4. Local UI state: useState, lifted only as far as needed",
    "5. Truly shared client state: Context for rare changes, Zustand or Redux Toolkit for frequent or complex ones; state machines for complex flows"
  ],
  who: ["classify first", "server cache", "URL", "local by default", "smallest shared tool"],
  read: "First ask what kind of state it is. Server data belongs in a server cache, filters in the URL, form values in the form, and UI details in local state. Only the small remainder of truly shared client state needs Context, Zustand or Redux Toolkit, and complex step-by-step flows benefit from a state machine.",
  explain: [
    "A few years ago many apps put everything in Redux: products, the user, whether a modal was open, form fields. That made every change slow to write and hard to follow. The modern approach starts with a question instead of a library: what kind of state is this? Most of what people called 'global state' was actually server data, which has its own problems (loading, caching, refetching, staleness) that a server cache such as TanStack Query, RTK Query or a framework's loaders solve far better.",
    "Once server data is handled, a lot less is left. Filters, sorting and the current page belong in the URL, so they survive reloads and can be shared. Form values belong in the form itself or a form library. Whether a dropdown is open belongs in that component with `useState`, lifted to a parent only if a sibling needs it. What remains is genuinely shared client state: the theme, a multi-step wizard's progress, a complex editor's document, the cart before checkout.",
    "For that remainder, choose by how often it changes and how complex it is. Context is fine for values that rarely change, such as theme or the current user, because every consumer re-renders on change. For frequently changing shared state, Zustand gives selector-based subscriptions with very little code, and Redux Toolkit adds strict structure, middleware and excellent DevTools that help large teams. Signals give very fine-grained updates but are not native to React. When a feature has many steps and rules, such as checkout or a file upload with retries, a state machine makes impossible states impossible."
  ],
  steps: [
    [
      "List the state and classify it",
      "Write down every piece of state in the feature and label it: server, URL, form, local UI, shared client. A product list is server; `?sort=price` is URL; the email field is form; 'menu open' is local UI; 'selected theme' is shared client.",
      "This step usually removes most of the need for a global store."
    ],
    [
      "Move server data to a server cache",
      "Use TanStack Query, RTK Query, SWR or your framework (Next.js Server Components, Remix loaders). They handle loading, errors, caching, deduplication and refetching.",
      "Why: hand-written fetching into a global store recreates all of this badly."
    ],
    [
      "Use the URL and the form for what they are good at",
      "Read and write filters with search params (for example `useSearchParams`). Keep form values in uncontrolled inputs, React 19 form actions or a form library like React Hook Form.",
      "URL state gives you shareable links and correct Back button behaviour for free."
    ],
    [
      "Keep UI state local and lift only when needed",
      "Start with `useState` in the component. If two siblings need it, lift it to their parent. Use `useReducer` when updates have many cases. Compute derived values during render instead of storing them.",
      "Local state is the easiest to understand and delete."
    ],
    [
      "Pick a shared-state tool for the remainder",
      "Rarely changing values (theme, locale, current user): Context. Frequently changing values read by many components: Zustand with selectors. Large teams needing strict patterns, middleware and time-travel debugging: Redux Toolkit.",
      "If Context is causing re-render problems, split it or move that state to a store with selectors."
    ],
    [
      "Model complex flows as a state machine",
      "For checkout, onboarding or uploads with retry and cancel, list the states (idle, validating, paying, success, failed) and allowed transitions. Use `useReducer` with a status field or a library like XState.",
      "Instead of several booleans (`isLoading`, `isError`, `isSuccess`) that can contradict each other, there is exactly one current state."
    ]
  ],
  detail: {
    gives: "An app where each piece of state lives in the simplest place that works, so code is shorter, re-renders are controlled, and new team members can find things.",
    not: "There is no single best library. Choosing Redux Toolkit or Zustand for a small app is not wrong, but it should be a reasoned choice, not a default."
  },
  tables: [
    {
      at: 1,
      title: "Kind of state and where it lives",
      head: ["Kind", "Example", "Best home"],
      rows: [
        ["Server", "Products, orders, cart from the API", "TanStack Query, RTK Query, framework loaders"],
        ["URL", "Search text, filters, page number", "Search params"],
        ["Form", "Field values, validation errors", "The form, React 19 actions, React Hook Form"],
        ["Local UI", "Open menu, hovered row", "useState in the component"],
        ["Shared client", "Theme, wizard progress, editor document", "Context, Zustand or Redux Toolkit"],
        ["Complex flow", "Checkout, upload with retry", "State machine (useReducer or XState)"]
      ],
      note: "Classifying first is the part most candidates skip, and the part interviewers listen for."
    },
    {
      at: 5,
      title: "Shared client state tools compared",
      head: ["Tool", "Strengths", "Watch out for"],
      rows: [
        ["Context", "Built in, no dependency", "All consumers re-render on change"],
        ["Zustand", "Tiny, selectors, little boilerplate", "Fewer conventions; teams must agree on patterns"],
        ["Redux Toolkit", "Structure, middleware, DevTools, RTK Query", "More concepts to learn"],
        ["Signals", "Very fine-grained updates", "Not native to React; extra library"],
        ["XState", "Explicit states and transitions, visualisable", "Learning curve; overkill for simple toggles"]
      ],
      note: "All of these are reasonable. The wrong choice is using one tool for every kind of state."
    }
  ],
  more: {
    6: {
      how: "See why one status value beats several booleans:",
      lang: "js",
      code: "const transitions = {\n  idle: { SUBMIT: 'paying' },\n  paying: { SUCCESS: 'done', FAIL: 'failed' },\n  failed: { RETRY: 'paying' },\n  done: {},\n};\nconst next = (state, event) => transitions[state][event] ?? state;\nlet s = 'idle';\nfor (const e of ['SUBMIT', 'SUBMIT', 'FAIL', 'RETRY', 'SUCCESS']) s = next(s, e);\nconsole.log('final state:', s);",
      out: "final state: done",
      see: "The second SUBMIT is ignored because 'paying' does not allow it, so a double click cannot start a second payment."
    }
  },
  staff: [
    "Once you're comfortable with the method, write it down as a short decision guide for the team, so new features do not each pick a different library.",
    "Measure before switching tools. If Context causes slow renders, splitting it or moving one value to Zustand is often enough; rewriting the app in a new library rarely is.",
    "Plan migrations gradually: move server data out of Redux into RTK Query or TanStack Query first, which usually shrinks the store dramatically, then decide whether the rest needs Redux at all.",
    "Remember SSR: module-level stores are shared by every request on the server, so create stores per request (for example in a provider) to avoid leaking one user's data to another."
  ],
  deeper: {
    titles: [
      "A written decision guide for the team",
      "Measuring before changing state tools",
      "Migrating server data out of a global store first",
      "Per-request stores in server rendering"
    ],
    next: ["zustand-cross-user-ssr-leak", "react-context-rerenders", "tanstack-query-mfe"]
  },
  practice: {
    title: "Classify a real feature",
    after: 1,
    points: [
      ["Product listing page", "Products: server. Filters: URL. Quick-view open: local."],
      ["Checkout", "Cart: server. Step and status: state machine."],
      ["Theme toggle", "Shared client, rarely changes: Context."]
    ]
  },
  senior: {
    layers: {
      title: "Symptoms of the wrong home for state",
      head: ["Symptom", "Likely cause", "Better home"],
      rows: [
        ["Huge Redux store full of API data", "Server state in a client store", "RTK Query or TanStack Query"],
        ["Filters lost on reload or Back", "Filters in component state", "URL search params"],
        ["Whole app re-renders on typing", "Fast-changing value in Context", "Local state or Zustand with selectors"],
        ["isLoading and isError both true", "Several booleans for one flow", "A single status or a state machine"],
        ["Two values disagree", "Derived value stored separately", "Compute it during render"]
      ],
      note: "Most state bugs are placement bugs."
    },
    groups: [
      [
        "Quick rules",
        [
          ["Server data", "Never hand-roll caching in a global store."],
          ["Booleans", "Two or more related booleans usually mean you need one status value."]
        ]
      ]
    ],
    measure: [
      "React Profiler: components re-rendering on unrelated changes.",
      "Size of the global store and how much of it is server data."
    ],
    code: {
      lang: "js",
      src: "const states = ['products', 'sort', 'emailField', 'menuOpen', 'theme'];\nconst home = { products: 'server cache', sort: 'URL', emailField: 'form', menuOpen: 'local', theme: 'Context' };\nconsole.log(states.map((s) => s + ' -> ' + home[s]).join(', '));",
      see: "`products -> server cache, sort -> URL, emailField -> form, menuOpen -> local, theme -> Context`."
    },
    add: "A strong answer classifies state first, moves server data to a server cache, uses the URL and forms properly, keeps UI state local, chooses Context, Zustand or Redux Toolkit by change frequency and team needs, and uses state machines for complex flows."
  },
  sources: [
    ["React Docs: Choosing the State Structure", "https://react.dev/learn/choosing-the-state-structure"],
    ["Redux Docs: Why Redux Toolkit is How To Use Redux Today", "https://redux.js.org/introduction/why-rtk-is-redux-today"],
    ["TanStack Query: Does this replace client state?", "https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state"]
  ],
  code: `import { useState, useReducer, createContext, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { create } from 'zustand';

// Server state: a server cache, not a global store
function useProducts(sort) {
  return useQuery({ queryKey: ['products', sort], queryFn: () => getProducts(sort) });
}

// Shared client state that rarely changes: Context
const ThemeContext = createContext('light');

// Shared client state that changes often: Zustand with selectors
const useCompare = create((set) => ({
  ids: [],
  toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

// Complex flow: one status instead of several booleans
function checkoutReducer(state, event) {
  const allowed = {
    idle: { SUBMIT: 'paying' },
    paying: { SUCCESS: 'done', FAIL: 'failed' },
    failed: { RETRY: 'paying' },
    done: {},
  };
  return allowed[state][event.type] ?? state;
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams();          // URL state
  const sort = params.get('sort') ?? 'popular';
  const { data = [] } = useProducts(sort);                  // server state
  const [quickViewId, setQuickViewId] = useState(null);     // local UI state
  const compareCount = useCompare((s) => s.ids.length);     // shared, selector
  const theme = useContext(ThemeContext);                   // rarely changes
  const [status, send] = useReducer(checkoutReducer, 'idle'); // state machine

  return (
    <div className={theme}>
      <select value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
        <option value="popular">Popular</option>
        <option value="price">Price</option>
      </select>
      <p>Comparing {compareCount} items · checkout: {status}</p>
    </div>
  );
}`,
  walk: [
    "`useProducts` keeps server data in TanStack Query, which caches by `['products', sort]` and handles loading and refetching.",
    "`sort` lives in the URL, so reloading or sharing the link keeps it, and Back works as users expect.",
    "`quickViewId` is local: only this page cares whether the quick view is open.",
    "`ThemeContext` is fine because the theme rarely changes.",
    "`useCompare` is a Zustand store read through a selector, so this component re-renders only when the number of compared items changes.",
    "`checkoutReducer` is a small state machine: one status, and only listed transitions are possible."
  ],
  blocks: {
    main: ["jsx", "Each kind of state in its natural home"],
    intro: "Run the state machine idea to see impossible actions being ignored:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "A tiny checkout state machine",
        src: "const transitions = {\n  idle: { SUBMIT: 'paying' },\n  paying: { SUCCESS: 'done', FAIL: 'failed' },\n  failed: { RETRY: 'paying' },\n  done: {},\n};\n// Unknown events leave the state unchanged\nconst next = (state, event) => transitions[state][event] ?? state;\nlet s = 'idle';\nfor (const e of ['SUBMIT', 'SUBMIT', 'FAIL', 'RETRY', 'SUCCESS']) {\n  s = next(s, e);\n  console.log(e, '->', s);\n}",
        out: "SUBMIT -> paying\nSUBMIT -> paying\nFAIL -> failed\nRETRY -> paying\nSUCCESS -> done",
        notes: [
          "With booleans you would need extra checks to stop a second SUBMIT; here it simply has no effect."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kind", label: "Kind (0 server, 1 URL, 2 form, 3 local UI, 4 shared client, 5 complex flow)", min: 0, max: 5, value: 0 },
      { id: "freq", label: "If shared: changes often? (0 = rarely, 1 = often)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const answers = [
        "TanStack Query, RTK Query or framework loaders (caching, refetching, invalidation).",
        "URL search params (survives reloads, shareable, Back works).",
        "The form itself, React 19 actions, or React Hook Form.",
        "useState in the component; lift to a parent only if a sibling needs it.",
        v.freq ? "Zustand with selectors, or Redux Toolkit for large teams." : "Context is enough for rarely changing values.",
        "A state machine: useReducer with a status, or XState."
      ];
      return `<b style='color:#4ade80'>Best home:</b> ${answers[v.kind]}`;
    }
  },
  exercises: [
    [
      "Shrink the store",
      "A Redux store holds products, orders, the user, filters and 'isCartOpen'. How would you reorganise it?",
      "Classify each item first.",
      "Products and orders: server cache (RTK Query or TanStack Query). Filters: URL. isCartOpen: local or a small shared store. User: Context or a small slice. Very little may remain in Redux."
    ],
    [
      "Context is slow",
      "A Context holds the search text, and the whole page re-renders on every key. What do you change?",
      "How often does that value change, and who reads it?",
      "Keep the search text local or in the URL, or move it to a Zustand store read with selectors. Context suits rarely changing values."
    ],
    [
      "Booleans that disagree",
      "A form has `isSubmitting`, `isSuccess` and `isError`, and a bug shows both success and error. Fix the model.",
      "How many states can the form really be in at once?",
      "Use one `status` value ('idle' | 'submitting' | 'success' | 'error'), ideally with allowed transitions, so contradictory combinations cannot exist."
    ]
  ],
  myths: [
    ["Every app needs a global state library.", "Many apps need only a server cache, the URL and local state."],
    ["Redux is outdated.", "Redux Toolkit is a solid choice for large teams; the problem was putting everything in it."],
    ["Context is a state management library.", "It is a way to pass values down; it has no selectors, so all consumers re-render."],
    ["Server data belongs in the global store.", "Server caches handle loading, staleness and refetching far better."],
    ["State machines are only for huge apps.", "Even a useReducer with a status field is a state machine and prevents contradictory booleans."]
  ],
  mistakes: [
    "Choosing a library before classifying the state.",
    "Hand-writing fetch-and-store logic in Redux or Zustand.",
    "Putting fast-changing values in Context.",
    "Keeping filters in component state so they vanish on reload.",
    "Storing derived values that can be computed."
  ],
  say: "I start by classifying state rather than picking a library. Server data, like products or orders, goes into a server cache such as TanStack Query, RTK Query or the framework's loaders, because it needs caching, refetching and invalidation. Filters and pagination go in the URL so they survive reloads and can be shared. Form values stay in the form or a form library, and UI details stay in local useState, lifted only as far as needed, with derived values computed during render. What remains is genuinely shared client state. If it rarely changes, like theme or current user, Context is fine; if it changes often or many components read slices of it, I use Zustand with selectors, or Redux Toolkit when a large team benefits from its structure and DevTools. For flows with many steps and rules, like checkout, I model a state machine so impossible combinations cannot happen. And with SSR I create stores per request.",
  follow: [
    "End with: classify first, then pick the lightest tool that fits.",
    ["When would you still choose Redux Toolkit for a new app?", "Large teams, complex client-side logic, need for middleware, strict conventions and time-travel debugging, or using RTK Query alongside it."],
    ["Why not signals in React?", "React does not use signals natively; libraries exist, but they work around React's rendering model and add another concept for the team."],
    ["How do you avoid prop drilling without global state?", "Composition (passing components as children) often removes the need, then Context for a few rarely changing values."],
    ["What is the risk of module-level stores with SSR?", "They are shared across requests on the server, so one user's data can leak to another; create stores per request."]
  ],
  check: [
    ["Where should server data such as products usually live?", "In a server cache such as TanStack Query, RTK Query or framework loaders."],
    ["Why is Context a poor fit for fast-changing values?", "Every consumer re-renders whenever the value changes; there are no selectors."]
  ],
  quiz: [
    ["Where should filters and the page number live?", "In the URL search params."],
    ["What replaces several related booleans like isLoading and isError?", "A single status value or a state machine."],
    ["Which tool gives selector-based shared state with very little code?", "Zustand."],
    ["What is the first step when choosing state management?", "Classify each piece of state: server, URL, form, local UI or shared client."]
  ],
  keys: [
    "Classify state first: server, URL, form, local UI, shared client.",
    "Server data goes in a server cache; filters in the URL; UI state local.",
    "Context for rarely changing shared values; Zustand or Redux Toolkit for frequent or complex ones.",
    "State machines for multi-step flows with rules."
  ],
  moreKeys: [
    "Compute derived values; do not store them.",
    "Create stores per request when rendering on the server."
  ],
  rule: "Classify first, then use the lightest tool that fits.",
  portal: {
    good: [
      "Classify state: server (TanStack/RTK Query), URL (search params), form, local UI (useState), shared client.",
      "Context for rare changes, Zustand or Redux Toolkit for frequent/complex shared state, state machines for multi-step flows."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "state management", "architecture"],
      src: "const sort = searchParams.get('sort');           // URL\nconst { data } = useQuery({ queryKey: ['products', sort], queryFn }); // server\nconst [open, setOpen] = useState(false);          // local UI"
    }
  }
});
