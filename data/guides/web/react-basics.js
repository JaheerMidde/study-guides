registerGuide("react-basics", {
  id: "react-basics",
  track: "web",
  order: 15,
  level: "Easy",
  title: "React basics: components, JSX, props, state and effects",
  concepts: ["react", "state", "props", "effects"],
  goal: "You will be able to explain how React turns state into UI, distinguish props from state, know exactly what triggers a re-render, pick stable list keys, lift state cleanly, and avoid unnecessary `useEffect` calls. The running example is a hiking packing list.",
  expects: "Hiring teams listen for a crisp mental model: UI is a function of state, props flow down read-only, derived values are calculated during render (never copied into `useEffect`!), list keys identify items across reorders, and effects strictly sync with *external* systems with proper cleanup.",
  ask: [
    "What is the difference between props and state?",
    "What causes a React component to re-render?",
    "Why do lists need `key` props, and why is array index risky?",
    "When do you actually need `useEffect` — and when do you NOT?"
  ],
  words: [
    ["Component", "A JavaScript function that accepts props and returns UI describing what should appear on screen."],
    ["JSX", "HTML-like syntax inside JavaScript that compiles to `React.createElement` / JSX runtime calls."],
    ["Props", "Read-only inputs passed from a parent component into a child component."],
    ["State (`useState`)", "Memory owned by a component; calling its setter queues a new render with the updated value."],
    ["Render", "React calling your component function to compute the new UI description (does *not* touch unchanged DOM)."],
    ["Commit / Reconciliation", "React comparing the new UI tree against the previous one and updating only the DOM parts that changed."],
    ["`key` prop", "A stable unique ID helping React match each list item across renders, additions, deletions or reorders."],
    ["Lifting state up", "Moving shared state to the closest common parent when two sibling components need the same data."],
    ["Derived value", "A value you can calculate directly from existing props or state during render (no extra `useState` needed!)."],
    ["`useEffect`", "An escape hatch syncing a component with an *external* system (document title, timer, subscription, socket)."],
    ["Cleanup function", "The function returned by `useEffect` that tears down the previous effect before re-running or unmounting."],
    ["Error Boundary", "A React wrapper catching render errors inside one subtree so a broken widget doesn't blank the whole app."]
  ],
  like: [
    "A restaurant menu printed from the live kitchen inventory",
    "Think of React as always redrawing the menu description cleanly from today's stock.",
    [
      ["Props", "are the order ticket handed down from the manager — the cook reads them, never edits them."],
      ["State", "is the cook's own notebook counting remaining items; updating it triggers a fresh menu check."],
      ["Render vs DOM update", "is drafting the menu on paper first, then only erasing and changing the *one* price that moved on the chalkboard."],
      ["List `key`", "is each dish's permanent SKU code (`#42`), not 'the 2nd line on the board'."],
      ["`useEffect`", "is stepping *outside* the kitchen to flip the neon 'SOLD OUT' sign — and turning it off cleanly when closing."]
    ]
  ],
  flow: [
    "State/props change",
    "React calls component function",
    "Compare new UI vs previous",
    "Commit minimal DOM updates",
    "Sync external systems (`useEffect`)"
  ],
  who: ["trigger", "pure render", "reconcile by `key`", "real DOM", "with cleanup"],
  read: "Data flows strictly one way: **down via props**. Events bubble back up via callback props like `onRemove`.",
  explain: [
    "React's core equation is simple: **UI = f(state, props)**. Instead of manually calling `document.createElement` and `li.remove()` every time data changes, you describe what the UI *should* look like right now, and React updates only the DOM parts that differ.",
    "A component re-renders for three reasons: its **own state** changed, its **parent** re-rendered, or a **context** it reads changed. Keep derived values calculated right inside the render function — copying props or computed totals into extra state with `useEffect` creates stale bugs and wasted renders.",
    "Reach for `useEffect` *only* to synchronise with something **outside** React (updating `document.title`, timers, event listeners, subscriptions) — and return a cleanup function so re-renders and unmounts leave zero leaks behind."
  ],
  steps: [
    [
      "Build small components with JSX",
      "A component is a PascalCase function returning JSX (`<section>`, `<Item />`). JSX lets you embed JS expressions in `{ ... }` and use `className` instead of `class`.",
      "Always pass real semantic HTML inside components so accessibility stays intact."
    ],
    [
      "Pass read-only `props` down and callbacks up",
      "Parent passes `<Item name={item.name} onRemove={...} />`. Child reads `props` without mutating them and calls `onRemove()` when clicked.",
      "One-way data flow makes it trivial to trace *who* changed a piece of data."
    ],
    [
      "Store minimal `state` with `useState`",
      "Use `useState` only for values that change over time **and** cannot be calculated from other props or state.",
      "Mutating an array (`items.push(x)`) keeps the same reference so React ignores it; always pass a new array/object (`items.filter(...)`, `[...items, x]`)."
    ],
    [
      "Calculate derived values during render",
      "Write `const label = items.length + ' to pack';` right inside the component body — do *not* create `[label, setLabel]` updated in an effect.",
      "Derived values can never go out of sync and eliminate an extra render pass."
    ],
    [
      "Give list items a stable `key`",
      "Always write `key={item.id}` when mapping arrays — avoid `key={index}` for lists that can filter, insert or reorder.",
      "If you use the index and delete row 0, React thinks row 1 *became* row 0 and mixes up checkboxes or typed inputs inside rows!"
    ],
    [
      "Lift shared state only as high as needed",
      "Keep state local to the component using it. When two siblings need the same value, lift it to their closest shared parent.",
      "Lifting everything to the root app component causes unnecessary re-renders everywhere."
    ],
    [
      "Use `useEffect` strictly for external sync (+ cleanup)",
      "List every reactive value read inside the effect in its dependency array `[label]`, and return a cleanup function restoring the previous state or tearing down listeners.",
      "Click handlers and form submits belong in **event handlers**, never inside `useEffect`.",
      [
        ["External sync", "useEffect + cleanup", "title, socket, timer, listener"],
        ["User click/submit", "Event handler", "onClick, onSubmit"],
        ["Derived value", "Plain variable", "during render"]
      ]
    ]
  ],
  detail: {
    gives: "Declarative components, one-way props, minimal state and minimal DOM commits let you build complex UIs without losing track of manual DOM mutations.",
    not: "React does not replace server-data caching libraries (like TanStack Query), automatic global state sharing, or semantic HTML.",
    cards: {
      3: {
        rows: [
          ["Own state changed", "Re-renders", "Calls `setState` with a new value/reference."],
          ["Parent re-rendered", "Re-renders", "By default, children render too (unless memoised)."],
          ["Context value changed", "Re-renders", "Every component calling `useContext` for it."]
        ],
        read: "Notice changing a `useRef` value does **not** trigger a re-render."
      }
    },
    code: {
      4: {
        lang: "jsx",
        src: "// BAD: derived value copied into state + effect (extra render & sync risk)\n// const [count, setCount] = useState(0);\n// useEffect(() => setCount(items.length), [items]);\n\n// GOOD: calculate directly while rendering\nconst count = items.length;"
      }
    }
  },
  tables: [
    {
      at: 2,
      title: "Props vs State",
      head: ["", "Props", "State"],
      rows: [
        ["Owned by", "Parent component", "Component itself"],
        ["Can component change it?", "No (read-only)", "Yes, via setter (`setState`)"],
        ["Triggers re-render?", "When parent passes new value", "When set to a new value (`Object.is`)"],
        ["Purpose", "Configure & pass callbacks", "Remember UI data across renders"]
      ],
      note: "Never copy a prop straight into `useState(prop)` expecting it to stay updated — use the prop directly."
    },
    {
      at: 7,
      title: "Do I actually need `useEffect`?",
      head: ["Goal", "Use `useEffect`?", "Better place"],
      rows: [
        ["Compute `fullName` from `first` + `last`", "No", "Plain `const` during render"],
        ["Save form when user clicks Submit", "No", "`onSubmit` event handler"],
        ["Sync `document.title` or `window` resize listener", "**Yes** (with cleanup)", "`useEffect`"],
        ["Reset form when switching `userId`", "No", "Pass `key={userId}` to the form"],
        ["Fetch/cache server data at scale", "Prefer library", "TanStack Query / Server Component"]
      ],
      note: "Before writing any `useEffect`, ask: *what external system outside React am I synchronising with?*"
    }
  ],
  more: {
    3: {
      trade: "Keeping state minimal avoids synchronization bugs; when 5+ fields update together with complex rules, switch from many `useState` calls to `useReducer`."
    },
    5: {
      how: "Think about what breaks with `key={index}`: imagine `[ {id:1, text:'Map'}, {id:2, text:'Water'} ]`, each row holding an uncontrolled `<input>`.",
      see: "Removing `'Map'` shifts `'Water'` to index `0`, so React keeps index `0`'s old typed text beside `'Water'`!"
    },
    7: {
      trade: "In dev mode, `<StrictMode>` intentionally mounts → cleans up → remounts effects once to prove your cleanup actually works."
    }
  },
  staff: [
    "Keep state as **close to where it is used** as possible. Colocating state shrinks the re-render blast radius and makes features easy to delete later without untangling global stores.",
    "Separate **server state** (API data with caching, staleness, loading, error and refetch rules) from **UI state** (open modal, selected tab). Treating fetched JSON as just another `useState` forces every squad to rebuild caching and race-condition fixes poorly.",
    "Measure with the **React Profiler** before scattering `memo`, `useMemo` or `useCallback`. Moving state down a level or passing `children` as composition often eliminates the slow render for free.",
    "Wrap independent page widgets in **Error Boundaries** so one crashing chart or recommendation card shows a graceful fallback instead of blanking the entire application."
  ],
  deeper: {
    titles: [
      "Colocate state to shrink blast radius",
      "Separate server cache from UI state",
      "Profile before memoising",
      "Isolate crashes with Error Boundaries"
    ],
    next: ["state", "virtualisation", "ts-basics"]
  },
  practice: {
    title: "How teams write maintainable React",
    after: 0,
    points: [
      ["Store IDs, derive objects", "Store `selectedId` in state and derive `const selected = items.find(i => i.id === selectedId)` so stale duplicates can never appear."],
      ["Prefer composition over prop drilling", "Pass JSX via `children` instead of threading 8 props through intermediate layout wrappers."],
      ["Read 'You Might Not Need an Effect'", "Use effects only for real external sync; handle user events in handlers and derivations during render."]
    ]
  },
  senior: {
    layers: {
      title: "Most common React bugs",
      head: ["Bug", "Cause", "Fix"],
      rows: [
        ["List input sticks to wrong row on delete", "Used `key={index}`", "Use stable unique `key={item.id}`"],
        ["UI didn't update after `items.push(x)`", "Mutated state in place (same ref)", "Create new array: `[...items, x]`"],
        ["Infinite loop in `useEffect`", "Set state unconditionally with object/array dep", "Derive during render or fix dependency"],
        ["Stale data shown after deleting", "Duplicated derived value into state", "Calculate directly during render"],
        ["Memory leak / double listener", "Effect forgot cleanup function", "Return cleanup (`removeEventListener` / `abort`)"],
        ["One broken widget blanks whole page", "No Error Boundary around subtree", "Wrap isolated regions in `<ErrorBoundary>`"]
      ],
      note: "Nearly half of beginner React bugs come from either **mutating state** or **putting derived/event logic inside `useEffect`**."
    },
    groups: [
      [
        "Thinking in snapshots",
        [
          ["Functional updates", "When next state depends on previous state (`setCount(c => c + 1)`), use the updater callback so batched updates never overwrite each other."]
        ]
      ]
    ],
    measure: [
      "**React DevTools Profiler:** spot components rendering unnecessarily and *why* (state vs parent vs context).",
      "**StrictMode clean check:** verify effects run twice in dev with zero duplicate fetches or leaked listeners."
    ],
    code: {
      lang: "jsx",
      src: "// Functional updater prevents stale snapshots during batching\nsetItems(current => current.filter(item => item.id !== removedId));",
      see: "Always filters from the *latest* queued `items` array, even if two removes fire before the next render."
    },
    add: "Senior engineers focus on data ownership and simplicity: colocated minimal state, separating server cache from UI state, profiling before adding `useMemo`/`memo`, isolating failures with Error Boundaries, and writing effects strictly for external sync with cleanup."
  },
  sources: [
    ["React Docs: Describing the UI", "https://react.dev/learn/describing-the-ui"],
    ["React Docs: You Might Not Need an Effect", "https://react.dev/learn/you-might-not-need-an-effect"],
    ["React Docs: Choosing the State Structure", "https://react.dev/learn/choosing-the-state-structure"]
  ],
  code: `import { useEffect, useState } from 'react';

function Item({ name, onRemove }) {
  return <li>{name} <button onClick={onRemove}>Remove {name}</button></li>;
}

export default function Packing() {
  const [items, setItems] = useState([{ id: 1, name: 'Map' }, { id: 2, name: 'Water' }]);
  const label = items.length + ' to pack'; // calculated, so it is not state

  useEffect(() => {
    const before = document.title;         // sync with something outside React
    document.title = label;
    return () => { document.title = before; };
  }, [label]);

  return (
    <section>
      <h2>{label}</h2>
      <ul>
        {items.map(item => (
          <Item key={item.id} name={item.name}
                onRemove={() => setItems(now => now.filter(i => i.id !== item.id))} />
        ))}
      </ul>
    </section>
  );
}`,
  walk: [
    "`Item` is a pure presentational component taking read-only `name` and callback `onRemove`.",
    "`label` is calculated directly during render — no extra `useState` or effect needed.",
    "`useEffect` legitimately syncs with an external system (`document.title`) and restores `before` in its cleanup.",
    "`key={item.id}` uniquely identifies each row so removing `'Map'` preserves `'Water'` cleanly.",
    "`setItems(now => now.filter(...))` creates a **new** array using the latest snapshot."
  ],
  blocks: {
    main: ["jsx", "packing list with derived value, key and effect cleanup"],
    intro: "Read the full `Packing` component, then double-check how immutable removal and key-based resetting work.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why mutating an array skips updates while filter works",
        src: "const items = [{ id: 1, name: 'Map' }, { id: 2, name: 'Water' }];\nconst next = items.filter(i => i.id !== 1);\nconsole.log('same reference?', Object.is(items, next));\nconsole.log('original len:', items.length, '| next len:', next.length);",
        out: "same reference? false\noriginal len: 2 | next len: 1",
        notes: [
          "React compares previous and next state with `Object.is` — returning a new array guarantees React notices the change."
        ]
      },
      {
        lang: "jsx",
        title: "reset a child component's state cleanly with key",
        src: "<ProfileForm key={selectedUserId} user={selectedUser} />",
        notes: [
          "Changing `key` tells React it is a brand-new form instance, wiping draft state automatically with zero `useEffect`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "change", label: "What changed?", options: ["setItems(items) after items.push(x)", "setItems([...items, x])", "Parent component re-rendered", "Context value consumed here changed", "ref.current = 42"] }
    ],
    run: v => {
      const m = {
        "setItems(items) after items.push(x)": "<b>No re-render!</b> Same array reference (<code>Object.is === true</code>), so React assumes nothing changed.",
        "setItems([...items, x])": "<b>Re-renders.</b> New array reference signals a state update cleanly.",
        "Parent component re-rendered": "<b>Re-renders</b> by default (even if props look unchanged), unless wrapped in <code>React.memo</code>.",
        "Context value consumed here changed": "<b>Re-renders</b> every consumer reading that context.",
        "ref.current = 42": "<b>No re-render.</b> Refs hold mutable values across renders without triggering UI updates."
      };
      return m[v.change];
    }
  },
  exercises: [
    [
      "Remove an unnecessary useEffect",
      "A component keeps `items` in state AND `[total, setTotal]` updated via `useEffect(() => setTotal(items.length), [items])`. How do you simplify it?",
      "Can `total` be computed during render?",
      "Delete `total` state and the `useEffect` entirely; write `const total = items.length;` during render."
    ],
    [
      "Fix a broken list key",
      "A sortable todo list uses `key={index}`. Deleting the first item makes checkboxes shift to the wrong text. What fixes it?",
      "What identifies the *item*, not its position?",
      "Use a stable unique ID: `key={todo.id}`."
    ],
    [
      "Spot the missing cleanup",
      "A component adds `window.addEventListener('resize', onResize)` inside `useEffect(..., [])` with no return function. What goes wrong?",
      "What happens on unmount or StrictMode remount?",
      "Duplicate listeners pile up and keep the old component closure alive in memory. Return `() => window.removeEventListener('resize', onResize)`."
    ]
  ],
  myths: [
    ["A React re-render wipes and rebuilds the whole real DOM.", "Calling your function is pure JS; React updates *only* the specific DOM nodes that actually changed."],
    ["Every computed value should live in `useState` updated by `useEffect`.", "Compute derived values directly during render — fewer renders, zero stale copies."],
    ["`key={index}` is fine for all arrays.", "It breaks item state and animations whenever items are inserted, deleted, sorted or filtered."],
    ["`useEffect` is where you run click/form logic.", "Event logic belongs directly in `onClick`/`onSubmit` handlers; effects are for external sync."],
    ["`StrictMode` running effects twice means React has a bug.", "It runs only in development to verify your cleanup leaves no leaked listeners or stale state."],
    ["Props can be mutated inside a child component safely.", "Props are strictly read-only; ask the parent to update state via a callback prop."]
  ],
  mistakes: [
    "Mutating arrays/objects in place (`items.push(x); setItems(items)`).",
    "Copying props into `useState` and trying to keep them synced with `useEffect`.",
    "Forgetting the cleanup function on timers, sockets or `window` listeners.",
    "Wrapping every tiny value in `useMemo`/`useCallback` without profiling first."
  ],
  say: "A React component is a function returning UI from read-only props and its own state. It re-renders when its state changes, its parent renders or a context it reads changes — then React updates only the DOM parts that differ. I keep state minimal and close to where it is used, derive calculated values during render instead of storing them with an effect, lift shared state to the closest common parent, use stable IDs for list keys, and save useEffect strictly for syncing with external systems with cleanup.",
  follow: [
    "At scale I separate server-data caching from local UI state rather than stuffing API caches in raw effects, measure with the React Profiler before adding memoisation — because moving state down often fixes extra renders directly — and place Error Boundaries around independent widgets so one crash cannot take down the page.",
    ["Why do lists need `key` props?", "Keys let React match elements across renders so state and focus stay attached to the right item after inserts, deletes or reorders."],
    ["When does `useEffect` run?", "After React renders and commits DOM updates to the screen — and its cleanup runs before the next effect execution and on unmount."],
    ["Difference between `useState` and `useRef`?", "Updating state triggers a re-render; mutating `ref.current` persists across renders *without* re-rendering."],
    ["How do you prevent one broken chart from crashing the whole page?", "Wrap it in an Error Boundary that catches render errors and displays a local fallback UI."]
  ],
  check: [
    ["Name the three things that cause a component to re-render.", "Its own state changing, its parent re-rendering, or a context it consumes changing."],
    ["Should `const label = items.length + ' left'` be stored in `useState`?", "No — it is derived from `items`, so compute it directly during render."]
  ],
  quiz: [
    ["Why does `items.push(x); setItems(items)` fail to re-render?", "The array reference is unchanged (`Object.is` returns `true`), so React skips the update."],
    ["Where should logic for a button click or form submit live?", "In the event handler (`onClick` / `onSubmit`), not `useEffect`."],
    ["Why is `key={index}` unsafe on a list that supports deletion?", "Shifting indices cause React to reuse DOM/state from the wrong item."],
    ["What does returning a function from `useEffect` do?", "Cleans up the previous effect before re-running or when the component unmounts."]
  ],
  keys: [
    "Props flow down read-only; state is a component's own memory.",
    "Re-renders happen on: own state change, parent render, or consumed context change.",
    "Compute derived values during render; never mutate state in place.",
    "Use stable `key={item.id}`, lift state only as high as needed, and clean up every `useEffect`."
  ],
  moreKeys: [
    "Separate server cache (TanStack Query / RSC) from UI state.",
    "Profile before memoising and isolate widgets with Error Boundaries."
  ],
  rule: "Keep state minimal, derive everything else during render, and use `useEffect` only to sync with the outside world.",
  portal: {
    good: [
      "A component renders again when its state changes, its parent renders or a context it reads changes.",
      "Rendering calls your function. React then changes only the DOM parts that differ.",
      "Keys tell React which item is which. Use a stable id, not the index, when the list can change.",
      "If two components need the same state, move it to their closest shared parent.",
      "If a value can be calculated from props or state, calculate it while rendering. Do not store it with an effect."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "state", "props", "effects"],
      src: "import { useEffect, useState } from 'react';\n\nfunction Item({ name, onRemove }) {\n  return <li>{name} <button onClick={onRemove}>Remove {name}</button></li>;\n}\n\nexport default function Packing() {\n  const [items, setItems] = useState([{ id: 1, name: 'Map' }, { id: 2, name: 'Water' }]);\n  const label = items.length + ' to pack'; // calculated, so it is not state\n\n  useEffect(() => {\n    const before = document.title;         // sync with something outside React\n    document.title = label;\n    return () => { document.title = before; };\n  }, [label]);\n\n  return (\n    <section>\n      <h2>{label}</h2>\n      <ul>\n        {items.map(item => (\n          <Item key={item.id} name={item.name}\n                onRemove={() => setItems(now => now.filter(i => i.id !== item.id))} />\n        ))}\n      </ul>\n    </section>\n  );\n}"
    }
  }
});
