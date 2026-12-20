registerGuide("refactor-form-usereducer", {
  id: "refactor-form-usereducer",
  track: "react",
  order: 15,
  level: "Medium",
  title: "Refactor a form with 9 useState calls into a useReducer",
  concepts: ["react", "hooks", "state", "refactoring"],
  goal: "You will know **when 9 scattered `useState` calls belong in a `useReducer`**, how to design **clean semantic actions (`FIELD_CHANGED`, `SUBMIT_START`, `SUBMIT_ERROR`, `RESET`)**, **impossible-state elimination**, **pure unit-testable reducers**, and **the bonus win: `dispatch` is guaranteed referentially stable forever!**",
  expects: "Practical Medium React refactoring interview. Interviewers aren't testing boilerplate syntax — they check **whether you group *coupled* state transitions cleanly** (like `SUBMIT_START` flipping status, clearing errors, and incrementing attempt count atomically!) and **test the pure reducer with zero React rendering**.",
  ask: [
    "When is `useReducer` clearly better than 9 separate `useState` calls?",
    "How do you design actions in `useReducer` — setter-style (`SET_NAME`) vs event-style (`FIELD_CHANGED` / `SUBMIT_START`)?",
    "Why is a reducer easier to unit test than 9 `useState` setters inside a component?",
    "What bonus performance benefit does `dispatch` have when passed to child fields or Context?"
  ],
  words: [
    ["`useReducer(reducer, initial)`", "React hook managing complex or **coupled** state through a pure function `(state, action) => nextState` and a stable `dispatch(action)`."],
    ["Pure reducer", "Given the same `(state, action)`, always returns the exact same new state — **zero** side effects (`fetch`, `Date.now()`, mutations)!"],
    ["Action object", "Plain object describing **what happened** (e.g. `{ type: 'SUBMIT_START' }`, `{ type: 'FIELD_CHANGED', field: 'email', value: '...' }`)."],
    ["Coupled state transitions", "When one user event updates **3–4 fields together** (e.g. `SUBMIT_SUCCESS` sets `status: 'success'`, clears `errors`, resets `dirty: false`!)."],
    ["Impossible state", "A broken combination allowed by scattered booleans — e.g. `isSubmitting: true` AND `isSuccess: true` AND `error: 'Bad email'` simultaneously!"],
    ["Event-style actions", "Naming actions after **what the user did** (`SUBMIT_CLICKED`, `STEP_NEXT`), not dumb setters (`SET_LOADING`, `SET_ERROR`) — keeps business rules inside the reducer!"],
    ["Stable `dispatch` identity", "React guarantees `dispatch` **never changes reference** across renders — ideal for `React.memo` child inputs and `DispatchContext`!"],
    ["Exhaustive `switch`", "Handling every action type cleanly (throwing/returning state on `default`, or TS `never` check so new actions can't be forgotten!)."],
    ["Lazy initializer (`3rd arg`)", "`useReducer(reducer, rawProps, initFn)` computes initial state **only once on mount** (avoids recomputing heavy initial state every render!)."],
    ["Field-level validation", "Computing `errors` purely inside the reducer (on blur/change/submit) or deriving cleanly during render."],
    ["`dirty` flag / `reset`", "Tracking whether the user edited anything (to warn before leaving!) and restoring exact `initialState` with one `{ type: 'RESET' }` action."],
    ["When NOT to use `useReducer`", "Simple 1–2 independent flags (`isOpen`, `query`) — stick with plain `useState`!"]
  ],
  like: [
    "9 loose light switches vs a labeled airline cockpit checklist",
    "One visual makes `useReducer` vs 9 `useState`s click immediately.",
    [
      ["9 `useState` calls", "Pressing **Takeoff** means flipping 5 separate switches yourself — easy to forget switch #4 and leave `errorBanner = true` while `isSubmitting = true`!"],
      ["`useReducer` (`dispatch({ type: 'SUBMIT_START' })`)", "Pressing **one** labeled event button runs the entire atomic transition inside one pure, testable function!"]
    ]
  ],
  flow: [
    "Group the 9 states into `{ values, touched, errors, status, submitCount }`",
    "Model **`status: 'idle' | 'submitting' | 'success' | 'error'`** (no impossible booleans!)",
    "Write **event-style actions**: `FIELD_CHANGED`, `FIELD_BLURRED`, `SUBMIT_START`, `SUBMIT_SUCCESS`, `SUBMIT_ERROR`, `RESET`",
    "Keep reducer **100% pure** (call `fetch` in handler, dispatch outcomes!)",
    "Test the reducer directly in Vitest with zero DOM!"
  ],
  who: ["atomic transitions", "no impossible states", "event-style actions", "pure & testable", "stable `dispatch`"],
  read: "Move 9 scattered `useState` calls into **`useReducer`** when **one event updates several fields together** — model explicit `status` unions, keep the reducer **pure**, and enjoy a **forever-stable `dispatch`**!",
  explain: [
    "When a form grows to 9 separate `useState` calls (`email`, `password`, `name`, `isSubmitting`, `isSuccess`, `submitError`, `fieldErrors`, `touched`, `dirty`), updating one event like *Submit* requires calling 4–5 setters in sync — making it trivially easy to leave stale errors or contradictory booleans (`isSubmitting: true && isSuccess: true`).",
    "Refactoring into **`useReducer`** collects everything into **one cohesive state object** and moves all transition rules into a **single pure `(state, action) => nextState` function** outside the component. Now `dispatch({ type: 'SUBMIT_START' })` atomically flips `status: 'submitting'`, clears `submitError`, and marks all fields `touched` in **one readable, unit-testable step**!",
    "Remember two senior details: (1) write **event-style actions** (`FIELD_CHANGED`, `SUBMIT_ERROR`), NOT thin setter wrappers (`SET_IS_SUBMITTING`); (2) keep the reducer **100% pure** — run `fetch()` inside your `handleSubmit` async handler and `dispatch` the result (`SUBMIT_SUCCESS` or `SUBMIT_ERROR`). Bonus: `dispatch` keeps the **exact same reference forever**, never breaking `React.memo` children or `DispatchContext`!"
  ],
  steps: [
    [
      "Audit the 9 `useState` calls & kill impossible states",
      "Replace `isSubmitting` + `isSuccess` + `isError` with **one union**: `status: 'idle' | 'submitting' | 'success' | 'error'`.",
      "Group related data cleanly: `{ values, touched, errors, status, formError, dirty }`."
    ],
    [
      "Design semantic event-style actions (NOT dumb setters!)",
      "Bad: `SET_LOADING`, `SET_FORM_ERROR`, `SET_EMAIL`. Good: **`FIELD_CHANGED`**, **`FIELD_BLURRED`**, **`SUBMIT_START`**, **`SUBMIT_SUCCESS`**, **`SUBMIT_ERROR`**, **`RESET`**.",
      "Centralizes business logic inside the reducer so components simply report *what happened*."
    ],
    [
      "Keep the reducer 100% pure & immutable",
      "Always return new objects (`{ ...state, values: { ...state.values, [field]: value } }`) — **never mutate `state.values[field] = value`!**",
      "Remember: `<StrictMode>` calls reducers **twice** in dev specifically to catch accidental mutations!"
    ],
    [
      "Put async side effects (`fetch`) in the event handler",
      "In `handleSubmit`: validate / dispatch `SUBMIT_START`, run `await fetch(...)`, then dispatch `SUBMIT_SUCCESS` or `SUBMIT_ERROR`.",
      "Never call `fetch()` inside the reducer function itself."
    ],
    [
      "Leverage `dispatch` stability for child fields & Context",
      "Because React guarantees `dispatch` never changes reference across renders, passing `dispatch` into `React.memo` field components or `DispatchContext` never triggers spurious re-renders.",
      "One `dispatch` replaces passing 9 separate setter callbacks!"
    ],
    [
      "Unit test the pure reducer in milliseconds",
      "Import `formReducer` and `initialState` directly into Vitest — pass inputs, assert exact outputs! Zero `render()`, zero DOM, zero jsdom overhead.",
      "Also note: for massive enterprise forms with nested arrays & schema validation, compare `useReducer` with **React Hook Form + Zod** (or React 19 `useActionState`)."
    ]
  ],
  detail: {
    gives: "Atomic multi-field transitions, zero impossible boolean states, 100% pure unit-testable form logic, and one forever-stable `dispatch`.",
    not: "`useReducer` does **not** magically reduce re-renders of uncontrolled fields — for 40-field high-speed forms, pair with **uncontrolled inputs / `FormData` / React Hook Form**."
  },
  tables: [
    {
      at: 2,
      title: "9 `useState` calls vs `useReducer`",
      head: ["Dimension", "9 `useState` calls", "`useReducer`"],
      rows: [
        ["Impossible states", "Easy (`loading && success`!)", "**Prevented (`status` union)**"],
        ["Multi-field updates", "Scattered 4–5 setters per handler", "**1 atomic `dispatch()`**"],
        ["Callbacks passed to children", "Up to 9 separate setters", "**1 forever-stable `dispatch`**"],
        ["Unit testing logic", "Must mount full component", "**Plain `expect(reducer(s, a))`**"],
        ["Simple 1–2 flags", "**Simpler & cleaner!**", "Overkill boilerplate"]
      ],
      note: "Keep `useState` for simple independent flags; reach for **`useReducer`** when **transitions are coupled**!"
    }
  ],
  more: {
    6: {
      how: "Unit-test the pure `formReducer` directly in plain Node JS (zero React needed!):",
      lang: "js",
      code: "function formReducer(state, action) {\n  switch (action.type) {\n    case 'FIELD_CHANGED':\n      return { ...state, dirty: true, values: { ...state.values, [action.field]: action.value } };\n    case 'SUBMIT_START':\n      return { ...state, status: 'submitting', formError: null };\n    case 'SUBMIT_ERROR':\n      return { ...state, status: 'error', formError: action.error };\n    default:\n      return state;\n  }\n}\nlet s = { status: 'idle', dirty: false, formError: null, values: { email: '' } };\ns = formReducer(s, { type: 'FIELD_CHANGED', field: 'email', value: 'a@b.com' });\ns = formReducer(s, { type: 'SUBMIT_START' });\nconsole.log(s);",
      out: "{ status: 'submitting', dirty: true, formError: null, values: { email: 'a@b.com' } }",
      see: "One clean transition per event — **100% testable in plain Node in <1 ms!**"
    }
  },
  staff: [
    "**Don't mutate `state` inside a reducer** (even nested `state.values.email = x`) — `<StrictMode>` invokes reducers twice in dev to expose mutations immediately! (Reach for `useImmerReducer` if nesting gets deep.)",
    "**Lazy initialization:** pass `useReducer(formReducer, initialProps, createInitialState)` as the 3rd arg so building initial form state from props runs **only once on mount**.",
    "**Compare with React 19 `useActionState`:** for simple server-mutation forms with `FormData`, React 19's `useActionState` replaces manual `status: 'submitting'` + `formError` boilerplate cleanly!",
    "**Keep derived validity out of state:** compute `const canSubmit = Object.keys(state.errors).length === 0 && state.status !== 'submitting';` during render instead of storing `isValid` in the reducer."
  ],
  deeper: {
    titles: [
      "Event-style vs setter-style reducer actions",
      "Lazy initialization with the 3rd argument of `useReducer`",
      "Sharing `state` and `dispatch` across split contexts",
      "React 19 `useActionState` & React Hook Form alternatives"
    ],
    next: ["props-vs-state", "controlled-vs-uncontrolled", "react-context-rerenders"]
  },
  practice: {
    title: "Quick `useState` → `useReducer` refactor steps",
    after: 1,
    points: [
      ["Step 1: Collapse booleans", "Replace `isSubmitting`/`isSuccess`/`isError` with one `status` union."],
      ["Step 2: Name actions as events", "`FIELD_CHANGED`, `SUBMIT_START`, `SUBMIT_SUCCESS`, `SUBMIT_ERROR`, `RESET`."],
      ["Step 3: Move `formReducer` out", "Keep it pure, export it, and write fast unit tests with zero DOM!"]
    ]
  },
  senior: {
    layers: {
      title: "Clean `useReducer` architecture",
      head: ["Concern", "Best practice"],
      rows: [
        ["State shape", "Grouped `{ values, touched, errors, status, formError, dirty }`"],
        ["Actions", "Event-style (`SUBMIT_START`), never thin setters (`SET_LOADING`)"],
        ["Purity", "Zero mutations, zero `fetch`, zero `Date.now()` inside reducer"],
        ["Side effects", "Run async `fetch` inside event handler; dispatch outcomes"],
        ["Testing", "Import pure reducer directly into Vitest (no component mount!)"]
      ],
      note: "With TypeScript, add an exhaustive `never` check in `default:` so unhandled action types become compile errors!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Passing `init(props)` as 2nd arg instead of 3rd", "`useReducer(fn, buildInitial(props))` calls `buildInitial` **every render**! Pass `useReducer(fn, props, buildInitial)` (3rd arg) for lazy one-time init."]
        ]
      ]
    ],
    measure: [
      "**Test speed:** reducer unit tests run in `< 1 ms` with zero React/DOM rendering needed."
    ],
    code: {
      lang: "js",
      src: "const status = 'submitting';\nconst canSubmit = status !== 'submitting'; // derive instead of storing!\nconsole.log('canSubmit:', canSubmit);",
      see: "`canSubmit: false` — derive UI flags from `status` instead of duplicating booleans."
    },
    add: "Senior engineers replace contradictory booleans with a **`status` union**, prefer **event-style actions**, keep the reducer **100% pure + unit-tested**, leverage **`dispatch` stability**, use the **3rd lazy-init arg**, and mention **React Hook Form / React 19 `useActionState`**."
  },
  sources: [
    ["React Docs: Extracting State Logic into a Reducer", "https://react.dev/learn/extracting-state-logic-into-a-reducer"],
    ["React Docs: `useReducer` API Reference", "https://react.dev/reference/react/useReducer"],
    ["React Docs: Scaling Up with Reducer and Context", "https://react.dev/learn/scaling-up-with-reducer-and-context"]
  ],
  code: `import { useReducer } from 'react';

const initialState = {
  values: { name: '', email: '', password: '' },
  touched: {},
  errors: {},
  status: 'idle', // 'idle' | 'submitting' | 'success' | 'error'
  formError: null,
  dirty: false,
};

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Name is required';
  if (!values.email.includes('@')) errors.email = 'Valid email required';
  if (values.password.length < 8) errors.password = 'Min 8 characters';
  return errors;
}

// Pure, exported & unit-testable with zero React/DOM!
export function formReducer(state, action) {
  switch (action.type) {
    case 'FIELD_CHANGED': {
      const values = { ...state.values, [action.field]: action.value };
      return {
        ...state,
        values,
        dirty: true,
        status: state.status === 'error' ? 'idle' : state.status,
        errors: state.touched[action.field] ? validate(values) : state.errors,
      };
    }
    case 'FIELD_BLURRED': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, errors: validate(state.values) };
    }
    case 'SUBMIT_START': {
      const errors = validate(state.values);
      const allTouched = { name: true, email: true, password: true };
      if (Object.keys(errors).length > 0) {
        return { ...state, touched: allTouched, errors, status: 'idle', formError: null };
      }
      return { ...state, touched: allTouched, errors: {}, status: 'submitting', formError: null };
    }
    case 'SUBMIT_SUCCESS':
      return { ...initialState, status: 'success' };
    case 'SUBMIT_ERROR':
      return { ...state, status: 'error', formError: action.error };
    case 'RESET':
      return initialState;
    default:
      throw new Error(\`Unknown action: \${action.type}\`);
  }
}

export function SignupForm({ onSubmitApi }) {
  const [state, dispatch] = useReducer(formReducer, initialState);

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validate(state.values);
    dispatch({ type: 'SUBMIT_START' });
    if (Object.keys(errors).length > 0) return;

    try {
      await onSubmitApi(state.values);
      dispatch({ type: 'SUBMIT_SUCCESS' });
    } catch (err) {
      dispatch({ type: 'SUBMIT_ERROR', error: err.message });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={state.values.email}
        onChange={(e) => dispatch({ type: 'FIELD_CHANGED', field: 'email', value: e.target.value })}
        onBlur={() => dispatch({ type: 'FIELD_BLURRED', field: 'email' })}
      />
      {state.touched.email && state.errors.email && <span>{state.errors.email}</span>}
      {state.formError && <p role="alert">{state.formError}</p>}
      <button disabled={state.status === 'submitting'}>
        {state.status === 'submitting' ? 'Saving...' : 'Sign up'}
      </button>
    </form>
  );
}`,
  walk: [
    "Replaces 9 scattered `useState` calls with one cohesive state object and a single `status` union (zero impossible states!).",
    "Event-style actions (`FIELD_CHANGED`, `SUBMIT_START`, `SUBMIT_SUCCESS`, `SUBMIT_ERROR`, `RESET`) make every transition atomic and readable.",
    "`formReducer` is **100% pure and exported** — unit test every edge case directly in Vitest without mounting JSX!",
    "Notice one subtle detail: `handleSubmit` checks `validate(state.values)` before awaiting `onSubmitApi` because `dispatch` updates state on the *next* render, not synchronously!"
  ],
  blocks: {
    main: ["jsx", "Refactored SignupForm using pure formReducer"],
    intro: "Remember the 3rd-argument lazy initializer trick when initial state is computed from props:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Lazy initialization (runs ONCE on mount!)",
        src: "// BAD: buildInitial(props) executes on EVERY render!\nconst [state, dispatch] = useReducer(formReducer, buildInitial(props));\n\n// GOOD: 3rd argument runs ONLY once on mount!\nconst [state, dispatch] = useReducer(formReducer, props, buildInitial);",
        notes: [
          "Same principle as `useState(() => buildInitial(props))`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "action", label: "Action (0=edit email, 1=submit valid, 2=submit fail, 3=reset)", min: 0, max: 3, value: 1 }
    ],
    run: v => {
      const states = [
        "<code>{ status: 'idle', dirty: true, values: { email: 'hi@co.com' }, formError: null }</code>",
        "<code>{ status: 'submitting', errors: {}, formError: null }</code> (1 atomic transition!)",
        "<code>{ status: 'error', formError: 'Email taken', dirty: true }</code>",
        "<code>{ status: 'idle', dirty: false, values: { ...empty }, errors: {} }</code>"
      ];
      return `Resulting next state:<br>${states[v.action]}`;
    }
  },
  exercises: [
    [
      "Why shouldn't `formReducer` call `fetch()` directly?",
      "What breaks if you put `await fetch('/api/signup')` inside `case 'SUBMIT_START':`?",
      "Reducer purity & return type.",
      "Reducers must be **pure and synchronous** (StrictMode invokes them twice in dev, and an `async` reducer returns a **Promise** instead of state!)."
    ],
    [
      "Why did `handleSubmit` still check `validate(state.values)` after `dispatch({ type: 'SUBMIT_START' })`?",
      "Can `handleSubmit` read the updated `state.status` on the very next line after `dispatch`?",
      "State snapshot rule.",
      "**No!** `dispatch` schedules the next render — `state` inside `handleSubmit` stays the current render's frozen snapshot."
    ],
    [
      "What's wrong with `{ type: 'SET_EMAIL' }`, `{ type: 'SET_LOADING' }`, `{ type: 'SET_ERROR' }`?",
      "Compare setter-style vs event-style actions.",
      "Where do business rules live?",
      "Setter-style actions scatter multi-field coordination right back into every component handler! Event-style actions (`SUBMIT_START`) keep rules centralized in the reducer."
    ]
  ],
  myths: [
    ["`useReducer` should replace `useState` in every component.", "Overkill for 1–2 simple independent flags (`isOpen`, `query`). Use it when state transitions are **coupled**!"],
    ["Mutating `state.values[field] = value; return state;` works inside `useReducer`.", "Never mutate! Same reference causes React to **bail out** and breaks StrictMode double-invocation."],
    ["Reducers can be `async` functions that call `fetch()`.", "Reducers must be **100% pure and synchronous** — put async calls in event handlers."],
    ["`dispatch` changes identity every render just like inline callbacks.", "React **guarantees `dispatch` is referentially stable forever**!"],
    ["Passing `useReducer(fn, build(props))` only calls `build(props)` once.", "It runs on **every render**! Pass `build` as the **3rd argument**: `useReducer(fn, props, build)`."]
  ],
  mistakes: [
    "Mutating nested `state.values` inside the reducer instead of copying.",
    "Naming actions as dumb setters (`SET_X`) instead of events (`SUBMIT_START`).",
    "Reading `state.status` right after `dispatch(...)` expecting synchronous update.",
    "Forgetting the `3rd` lazy-init argument when building heavy initial state."
  ],
  say: "When a form has nine scattered useState calls, a single event like Submit has to coordinate four or five setters — making impossible states like isSubmitting and isSuccess both true easy to hit. Refactoring into useReducer consolidates state into one object with a single status union, replaces setter calls with semantic event-style actions like FIELD_CHANGED, SUBMIT_START, SUBMIT_SUCCESS and RESET, and executes multi-field transitions atomically. Because the reducer is pure and synchronous — async fetches stay in event handlers — I can export and unit-test every transition in milliseconds without mounting React. Bonus: React guarantees dispatch keeps a stable reference forever, which is ideal for memoized child fields or split state and dispatch contexts.",
  follow: [
    "For very large forms where re-rendering every field per keystroke matters, I pair this mental model with uncontrolled FormData/React Hook Form + Zod, and in React 19 simple server forms can use useActionState directly.",
    ["Why is `dispatch` great to pass down to child fields?", "React guarantees `dispatch` keeps the exact same reference across renders, so `React.memo` children never re-render because of it."],
    ["Difference between `useReducer(r, build(p))` and `useReducer(r, p, build)`?", "The 2nd-arg form runs `build(p)` on **every render**; the 3rd-arg form runs `build(p)` lazily **once on mount**."],
    ["Where should `fetch()` live when using `useReducer`?", "Inside the event handler (never inside the reducer), dispatching `SUBMIT_START`, then `SUBMIT_SUCCESS` or `SUBMIT_ERROR`."],
    ["When would you stick with `useState` instead?", "When managing 1–2 simple, independent values like a modal toggle or search input."]
  ],
  check: [
    ["Must a `useReducer` reducer function be **pure and synchronous**?", "**Yes** — never mutate `state` or run `fetch()` inside a reducer."],
    ["Does `dispatch` keep a stable identity across re-renders?", "**Yes** — guaranteed by React."]
  ],
  quiz: [
    ["Which argument of `useReducer` enables lazy one-time initialization?", "The **3rd argument**: `useReducer(reducer, initialArg, initFn)`."],
    ["How do you eliminate impossible states like `isSubmitting && isSuccess`?", "Replace separate booleans with a single **`status` union** (`'idle' | 'submitting' | 'success' | 'error'`)."],
    ["Why prefer `SUBMIT_START` over `SET_LOADING` as an action type?", "Event-style actions keep multi-field transition rules centralized inside the reducer."],
    ["Can you read the updated `state` on the line right after `dispatch(...)`?", "**No** — `state` is the current render's snapshot; the update applies on the next render."]
  ],
  keys: [
    "Use `useReducer` for **coupled multi-field transitions** (keep `useState` for 1–2 flags!).",
    "Replace contradictory booleans with one **`status` union** + **event-style actions**.",
    "Keep reducer **100% pure & synchronous** (unit-test with zero DOM!; `fetch` in handlers).",
    "**`dispatch`** is stable forever; pass heavy init as the **3rd lazy arg**."
  ],
  moreKeys: [
    "In TypeScript, add an exhaustive `never` check in `default:` so new actions can't be skipped.",
    "Consider **React Hook Form + Zod** (or React 19 `useActionState`) for very large/server forms."
  ],
  rule: "Model events not setters, keep the reducer pure, and test every transition without mounting React.",
  portal: {
    good: [
      "Group coupled state into one object + `status` union + event-style actions (`SUBMIT_START`, `RESET`).",
      "Pure sync reducer (unit-testable, no `fetch`/mutation!), forever-stable `dispatch`, 3rd-arg lazy init."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "state"],
      src: "const [state, dispatch] = useReducer(formReducer, initialState);\ndispatch({ type: 'SUBMIT_START' }); // atomic multi-field update!"
    }
  }
});
