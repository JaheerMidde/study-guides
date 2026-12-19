registerGuide("usestate-vs-useref", {
  id: "usestate-vs-useref",
  track: "react",
  order: 3,
  level: "Easy",
  title: "useState vs useRef: which one, and why a ref does not re-render",
  concepts: ["react", "hooks", "dom", "rendering"],
  goal: "You will know **exactly when to pick `useState` vs `useRef`**, **why mutating `ref.current` never triggers a re-render**, **the 3 real jobs of `useRef`** (DOM nodes, mutable timers/IDs, previous values), and **the golden rule: never read or write `ref.current` during render**!",
  expects: "Classic Easy React check. Interviewers want clarity on: **persistence across renders** (both persist!), **re-render trigger** (only `useState` notifies React!), **immutability vs mutation**, **DOM access (`focus`, `scrollIntoView`, `measure`)**, and why reading `ref.current` in JSX causes stale UI.",
  ask: [
    "What is the difference between `useState` and `useRef`?",
    "Why doesn't mutating `ref.current` trigger a re-render?",
    "Why is `useRef(0)` better than a plain `let count = 0` inside a component?",
    "What are the dangers of reading or writing `ref.current` during render?"
  ],
  words: [
    ["`useState`", "Stores reactive UI state. Calling `setState(next)` tells React **'re-render me with this new value!'**."],
    ["`useRef(initial)`", "Returns a plain mutable box `{ current: initial }` that **persists across renders** — changing `.current` does **NOT** trigger a re-render!"],
    ["Plain local variable (`let x = 0`)", "Recreated from scratch on **every single render** — forgets everything between renders!"],
    ["Module-level variable", "Shared across **ALL instances** of the component (and across users in SSR!) — huge bug if used for instance state!"],
    ["Re-render trigger", "A React state setter (`setState`) schedules a render; plain property assignment (`obj.current = 5`) is just normal JS that React never observes."],
    ["DOM ref (`<input ref={el} />`)", "React assigns the real DOM element to `el.current` after commit (and resets it to `null` on unmount)."],
    ["Mutable escape hatch", "Storing non-visual values that must survive renders without repainting UI: timer IDs (`setInterval`), `AbortController`, latest callback, or `lastQuery`."],
    ["Tearing / impure render", "Reading/writing `ref.current` during render breaks React's purity assumption (causes inconsistent UI under StrictMode & concurrent rendering!)."],
    ["Callback ref (`ref={node => ...}`)", "Passing a function instead of a ref object — runs **immediately** whenever a DOM node mounts or unmounts (great for measuring conditionally rendered elements!)."],
    ["`forwardRef` / React 19 `ref` prop", "React 19 lets custom components receive **`ref` as a regular prop** without wrapping in `forwardRef`!"],
    ["Snapshot vs live box", "`useState` gives each render its own immutable **snapshot**; `useRef` is a single **live mutable object** shared across all renders."],
    ["`useImperativeHandle`", "Exposes only a narrow imperative API (`focus()`, `scrollToTop()`) instead of leaking the whole raw DOM node to parents."]
  ],
  like: [
    "A scoreboard on the wall vs a coach's private pocket notepad",
    "This explains `useState` vs `useRef` vs `let x` instantly!",
    [
      ["`useState` (stadium scoreboard)", "Changing the score flashes the lights so **every fan (the UI)** sees the update immediately."],
      ["`useRef` (coach's pocket notepad)", "Survives the whole game (across renders!), yet scribbling a timer ID or note inside does **NOT** make the crowd re-read the scoreboard."],
      ["`let x = 0` (sticky note tossed away)", "Thrown in the bin and rewritten fresh at the start of every play (every render)!"]
    ]
  ],
  flow: [
    "Does the value need to update **what appears on screen**?",
    "YES -> **`useState`** (schedules re-render, immutable snapshot)",
    "NO, needs to persist across renders? -> **`useRef`** (mutable box, silent)",
    "NO, recomputable each render? -> **plain `const` variable**",
    "Always touch `ref.current` inside **effects or event handlers**, NOT render!"
  ],
  who: ["both persist", "only state renders", "DOM & timer IDs", "no render mutation", "callback ref"],
  read: "Both `useState` and `useRef` **remember values across renders** — `useState` **repaints the screen**; `useRef` is a **silent mutable box** for DOM nodes, timers, and non-visual bookkeeping.",
  explain: [
    "Beginners often think `useRef` is only for touching DOM elements (`<input ref={inputRef} />`). In reality, **`useRef(initial)` is simply `{ current: initial }` created once and handed back on every render** — so it persists just like `useState`, except assigning `ref.current = next` is plain JavaScript mutation! React has **no setter notification** for `.current`, so React never schedules a re-render.",
    "That makes `useRef` perfect for **values that must survive renders WITHOUT causing a re-render**: interval/timeout IDs, `AbortController` instances, WebSocket handles, DOM element handles (`focus()`, `scrollIntoView()`, `getBoundingClientRect()`), and 'isMounted' / latest-value boxes.",
    "By contrast, anything the **user sees on screen** (count, text, open/closed, loading spinner) **must** live in `useState` — if you display `{countRef.current}` in JSX and increment `countRef.current++` on click, the number **stays stuck on screen** until some unrelated state change happens to trigger a re-render!"
  ],
  steps: [
    [
      "Compare `let x`, `useRef`, `useState`, and module variables",
      "`let x` resets every render. Module `let x` leaks across *every instance* (and across SSR users!). `useRef` persists **per instance**, silent. `useState` persists **per instance**, **triggers re-render**.",
      "Always state this 4-way comparison in interviews — crystal clear!"
    ],
    [
      "Explain *why* `ref.current = x` doesn't re-render",
      "React has no Proxy/getter watching `ref.current`. Only calling a state setter (`setState`) or `dispatch` enqueues an update in React's scheduler.",
      "So mutating `ref.current` is instantaneous and synchronous (unlike queued `setState` snapshots!)."
    ],
    [
      "Use `useRef` for DOM elements safely",
      "Attach `<input ref={inputRef} />`. React populates `inputRef.current` **after commit** (during render it is `null`!) and clears it to `null` on unmount.",
      "Always use optional chaining `inputRef.current?.focus()` inside event handlers/effects."
    ],
    [
      "Use `useRef` for timer IDs, `AbortController` & previous values",
      "Example: stopwatch storing `timerRef.current = setInterval(...)` so `Stop` can call `clearInterval(timerRef.current)` even after 50 UI re-renders!",
      "No extra re-render just to save an integer timer ID."
    ],
    [
      "Follow the purity rule: never read/write `ref.current` in render",
      "Rendering must be a pure function of props + state. Reading/writing `ref.current` inside JSX breaks **StrictMode**, causes **tearing** in concurrent React, and shows stale values!",
      "Exception: lazy one-time initialization `if (ref.current === null) ref.current = createExpensiveObject()` (rare; prefer `useState(() => ...)`)."
    ],
    [
      "Know when a **callback ref** beats `useRef`",
      "When measuring an element rendered conditionally (`{open && <div ref={measure} />}`), `useEffect` with `[]` won't run when `open` toggles! A **callback ref** fires the exact instant the node mounts or unmounts.",
      "In React 19, callback refs can even return a **cleanup function**!"
    ]
  ],
  detail: {
    gives: "Exact mental model separating reactive UI state (`useState`) from persistent non-visual / DOM references (`useRef`).",
    not: "`useRef` is **not** a shortcut to 'avoid re-renders' for visible UI — displaying `ref.current` in JSX produces broken, frozen UI!"
  },
  tables: [
    {
      at: 1,
      title: "4 ways to hold a value inside a component",
      head: ["Storage", "Survives re-render?", "Isolated per instance?", "Triggers re-render?"],
      rows: [
        ["`let x = 0` inside component", "**No** (resets!)", "Yes", "No"],
        ["Module-level `let x = 0`", "Yes", "**No! (shared + SSR leak)**", "No"],
        ["**`useRef(0)`**", "**Yes**", "**Yes**", "**No** (silent!)"],
        ["**`useState(0)`**", "**Yes**", "**Yes**", "**Yes** (updates UI!)"]
      ],
      note: "Reading `ref.current` sees the **latest live value immediately**; reading `useState` inside a handler sees that render's **immutable snapshot**."
    }
  ],
  more: {
    2: {
      how: "Contrast live mutable ref box vs immutable state snapshot in JS:",
      lang: "js",
      code: "const refBox = { current: 0 };\nconst renderSnapshot = 0;\nrefBox.current += 1;\nconsole.log('refBox.current (live!):', refBox.current, '| state snapshot:', renderSnapshot);",
      out: "refBox.current (live!): 1 | state snapshot: 0",
      see: "Because `refBox` is mutated in place, async callbacks reading `refBox.current` always see `1` — whereas React never re-renders until `setState` is called!"
    }
  },
  staff: [
    "**Passing refs in React 19:** `forwardRef` is no longer needed in React 19 — custom components receive `ref` directly as a normal prop! (Keep mentioning `forwardRef` for React 18 codebases.)",
    "**Callback refs with cleanup (React 19):** `ref={(node) => { obs.observe(node); return () => obs.disconnect(); }}` cleanly replaces pairing `useRef` + `useEffect` for DOM observers!",
    "**Never use module-level `let` variables** for component state in Next.js/SSR apps — one request leaks data directly into another user's render!",
    "**Latest-value ref pattern:** storing `latestCbRef.current = cb` inside an effect lets stable `setInterval`/subscription handlers call the newest callback without tearing down and restarting the timer (note: React 19.2 adds `useEffectEvent` for this!)."
  ],
  deeper: {
    titles: [
      "Callback refs & React 19 ref cleanup functions",
      "React 19 `ref` as a regular prop (no more `forwardRef`)",
      "Why module-level variables leak in SSR",
      "`useImperativeHandle` for narrow component APIs"
    ],
    next: ["props-vs-state", "what-causes-rerender", "useeffect-deps-cleanup"]
  },
  practice: {
    title: "Quick `useState` vs `useRef` picker",
    after: 1,
    points: [
      ["Visible on screen? (count, error, modal open)", "Always **`useState`**."],
      ["Invisible & persistent? (interval ID, `AbortController`, DOM node)", "Always **`useRef`**."],
      ["Needs DOM measuring when conditionally mounted?", "Use a **callback ref** instead of `useEffect([])`."]
    ]
  },
  senior: {
    layers: {
      title: "`useState` vs `useRef` summary",
      head: ["Aspect", "`useState`", "`useRef`"],
      rows: [
        ["Return value", "`[value, setter]`", "`{ current: initial }`"],
        ["Update style", "Immutable via setter (async batch)", "Direct mutation (synchronous)"],
        ["Triggers re-render?", "**Yes**", "**No**"],
        ["Safe to read in JSX?", "**Yes**", "**No** (frozen/stale UI)"],
        ["Typical use", "Displayed UI state", "DOM nodes, timers, `AbortController`, prev value"]
      ],
      note: "Reading `ref.current` immediately after `ref.current = 42` returns **`42`**; reading `state` right after `setState(42)` still returns the **old** snapshot!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Don't pass `useRef(new Heavy())`", "Unlike `useState(() => new Heavy())`, `useRef(expr)` **evaluates `expr` on every render** and throws it away after mount!"]
        ]
      ]
    ],
    measure: [
      "**Audit:** grep JSX for `.current` — every occurrence inside returned JSX is almost always a bug!"
    ],
    code: {
      lang: "js",
      src: "let runs = 0; const make = () => (++runs, 'obj');\n// useRef(make()) runs make() every render (3x!), whereas lazy init runs ONCE (1x!)\nmake(); make(); make();\nconsole.log('Wasted factory calls without lazy init:', runs - 1);",
      see: "`Wasted factory calls without lazy init: 2` — guard heavy ref init with `if (ref.current === null)`!"
    },
    add: "Senior engineers explain **why** `.current` doesn't re-render (no scheduler notification), catch the **`useRef(expensiveCall())` wasted-init bug**, forbid reading/writing **`ref.current` in JSX**, and mention **callback refs** & **React 19 `ref` prop + cleanup**."
  },
  sources: [
    ["React Docs: Referencing Values with Refs", "https://react.dev/learn/referencing-values-with-refs"],
    ["React Docs: Manipulating the DOM with Refs", "https://react.dev/learn/manipulating-the-dom-with-refs"],
    ["React Docs: `useRef` API Reference", "https://react.dev/reference/react/useRef"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

export function Stopwatch() {
  // UI state -> displayed on screen (triggers re-render!)
  const [seconds, setSeconds] = useState(0);

  // Silent persistent boxes -> NEVER displayed in JSX!
  const intervalRef = useRef(null);
  const startBtnRef = useRef(null);

  function start() {
    if (intervalRef.current !== null) return; // guard double-start
    intervalRef.current = setInterval(() => {
      setSeconds((s) => s + 1); // functional update avoids stale closure!
    }, 1000);
  }

  function stop() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    startBtnRef.current?.focus(); // DOM action: move focus back cleanly
  }

  // Always clean up timers on unmount!
  useEffect(() => stop, []);

  return (
    <div>
      <p>Elapsed: {seconds}s</p>
      <button ref={startBtnRef} onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </div>
  );
}`,
  walk: [
    "`seconds` is in **`useState`** because changing it must repaint `<p>Elapsed: {seconds}s</p>`.",
    "`intervalRef` is in **`useRef`** because the timer ID must survive re-renders without triggering extra renders itself.",
    "`startBtnRef` holds the real `<button>` DOM node after commit so `stop()` can move focus back imperatively.",
    "`useEffect(() => stop, [])` guarantees the interval clears cleanly if the component unmounts while running."
  ],
  blocks: {
    main: ["jsx", "Stopwatch combining useState + timer ref + DOM ref"],
    intro: "Compare the broken `countRef` in JSX against the safe lazy-init pattern for heavy objects:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Avoid both: JSX ref display & unguarded heavy init",
        src: "// BAD 1: UI never updates when clicked!\nconst countRef = useRef(0);\nreturn <button onClick={() => countRef.current++}>{countRef.current}</button>;\n\n// BAD 2: new HeavyEngine() runs on EVERY render even though discarded!\nconst engineRef = useRef(new HeavyEngine());\n\n// GOOD: lazy init runs ONLY once!\nconst goodRef = useRef(null);\nif (goodRef.current === null) goodRef.current = new HeavyEngine();",
        notes: [
          "Remember `useState(() => new HeavyEngine())` supports a lazy initializer function natively; `useRef` does **not**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "shown", label: "Displayed on screen? (1=yes, 0=no)", min: 0, max: 1, value: 0 },
      { id: "persist", label: "Must survive re-renders? (1=yes, 0=no)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.persist) return "Use a <b>plain <code>const</code> variable</b> inside the component — zero hook needed!";
      if (v.shown) return "Use <b><code>useState</code></b> — React must re-render whenever this value changes!";
      return "Use <b><code>useRef</code></b> — persists per instance across renders without triggering wasted re-renders!";
    }
  },
  exercises: [
    [
      "Why does `<button onClick={() => ref.current++}>{ref.current}</button>` stay at `0`?",
      "Even though `console.log(ref.current)` prints `1, 2, 3`, the button still displays `0`. Why?",
      "Does React watch `ref.current`?",
      "**No!** Mutating a plain object property never notifies React's scheduler to re-render. Put displayed values in `useState`!"
    ],
    [
      "Why can't `let timerId = null` replace `useRef(null)` in `Stopwatch`?",
      "`start()` saves `timerId = setInterval(...)`. 1 second later `setSeconds(1)` re-renders `Stopwatch`. What happens when the user clicks `Stop`?",
      "What is `timerId` after re-render?",
      "`let timerId = null` **reset back to `null`**, so `clearInterval(null)` does **nothing** — the timer runs forever!"
    ],
    [
      "Spot the wasted initialization",
      "A dev writes `const parserRef = useRef(buildHugeParser());`. How many times does `buildHugeParser()` execute across 10 re-renders?",
      "Does `useRef` accept a lazy factory function?",
      "**10 times!** `buildHugeParser()` is evaluated before `useRef` is even called — guard it with `if (parserRef.current === null)` (or use `useState(() => buildHugeParser())`)."
    ]
  ],
  myths: [
    ["`useRef` is only for referencing DOM elements.", "It's a general per-instance mutable box — great for timer IDs, `AbortController`, WebSockets, and non-visual flags too!"],
    ["Mutating `ref.current` eventually re-renders on the next batch.", "No — it **never** schedules a re-render."],
    ["`useRef(createExpensive())` only calls `createExpensive()` once.", "It calls it **every render** and discards the return value after mount!"],
    ["Reading `ref.current` inside JSX is fine for performance.", "Causes stale/frozen UI and breaks purity under StrictMode & concurrent rendering."],
    ["A module-level `let x` is a cleaner alternative to `useRef`.", "Module variables are shared across **every component instance** and leak across users in SSR!"]
  ],
  mistakes: [
    "Displaying `ref.current` directly inside JSX expecting live UI updates.",
    "Storing a `setInterval` ID in a plain `let` variable (resets to `null` on re-render!).",
    "Using `useRef(new HeavyClass())` without lazy `if (ref.current === null)` initialization.",
    "Accessing `domRef.current` directly during render (it is still `null` until commit!)."
  ],
  say: "Both useState and useRef persist values per component instance across re-renders, unlike a plain local variable which resets every render or a module variable which leaks across instances and SSR users. The difference is reactivity: calling a useState setter schedules a re-render with an immutable snapshot, while useRef is just a plain { current } object whose mutation never notifies React. So I use useState for anything shown on screen and useRef for persistent non-visual values like interval IDs, AbortControllers, or DOM element handles — keeping ref.current out of JSX and render logic, and using lazy initialization if the ref holds an expensive object.",
  follow: [
    "In React 19, custom components can also receive ref directly as a regular prop without forwardRef, and callback refs can return cleanup functions directly — which is much cleaner than pairing useRef with useEffect for ResizeObserver or IntersectionObserver.",
    ["Why doesn't `ref.current = 5` trigger a re-render?", "React has no setter/Proxy observing `.current`; only calling `setState`/`dispatch` schedules a re-render."],
    ["What happens if you pass `useRef(new Map())` or `useRef(expensive())`?", "The expression runs on every render and gets ignored after mount — initialize lazily with `if (ref.current === null)`."],
    ["When is a callback ref better than `useRef`?", "When a DOM node mounts/unmounts conditionally (e.g. a modal or tooltip) and you need to measure or observe it immediately."],
    ["Is `domRef.current` defined during render?", "No — React populates DOM refs during the commit phase after rendering."]
  ],
  check: [
    ["Does mutating `ref.current` trigger a React re-render?", "**No** — only state setters (`setState` / `dispatch`) schedule re-renders."],
    ["What happens to a plain `let x = 0` inside a component on re-render?", "It resets to `0` on every render."]
  ],
  quiz: [
    ["Why must you NOT put displayed UI values inside `useRef`?", "React never re-renders on `.current` mutation, leaving the screen stale/frozen."],
    ["Which hook supports a built-in lazy initializer function `useHook(() => expensive())`?", "`useState` (NOT `useRef`!)."],
    ["What happens if you store component state in a module-level `let` variable in SSR?", "It gets shared across **different component instances and different users**!"],
    ["In React 19, what replaces wrapping components in `forwardRef`?", "Passing **`ref` directly as a regular prop**."]
  ],
  keys: [
    "`useState` = persistent + **re-renders**; `useRef` = persistent + **silent mutable box**.",
    "Never put **`ref.current` in JSX** or mutate it during render (pure renders!).",
    "Avoid **`useRef(expensive())`** — guard with `if (ref.current === null)`.",
    "Use **callback refs** for conditionally mounted DOM nodes; in React 19, `ref` is just a prop."
  ],
  moreKeys: [
    "`let x` resets every render; module-level `let` leaks across instances & SSR users.",
    "`ref.current` updates synchronously; `setState` provides the next render's snapshot."
  ],
  rule: "On screen → `useState`. Persistent and silent (DOM, timers) → `useRef`. Never mix them in render.",
  portal: {
    good: [
      "`useState` schedules re-renders (immutable snapshot); `useRef` is a silent mutable `{ current }` box.",
      "Never display `ref.current` in JSX, guard heavy init lazily, use callback refs for conditional DOM nodes."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "dom"],
      src: "const timerRef = useRef(null); // survives renders, no repaint\nif (heavyRef.current === null) heavyRef.current = makeHeavy();"
    }
  }
});
