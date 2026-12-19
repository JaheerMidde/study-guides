registerGuide("useeffect-deps-cleanup", {
  id: "useeffect-deps-cleanup",
  track: "react",
  order: 6,
  level: "Easy",
  title: "useEffect: the dependency array, cleanup, and when you do not need an effect",
  concepts: ["react", "hooks", "effects", "async"],
  goal: "You will know the **exact mental model of `useEffect`** (*synchronize with an external system!*), all **3 dependency-array forms**, **exact cleanup execution timing**, **why lying to the dependency array causes stale bugs**, and the **top 4 places where you do NOT need an effect at all**!",
  expects: "Perhaps the #1 React interview question in 2025–2026. Modern React interviewers explicitly look for the official React.dev framing: **`useEffect` is NOT a lifecycle hook for transforming data or handling clicks — it is an escape hatch to synchronize with something outside React** (timers, subscriptions, DOM APIs, fetch).",
  ask: [
    "Explain how `useEffect`'s dependency array works (no array vs `[]` vs `[a, b]`).",
    "When exactly does a `useEffect` cleanup function run?",
    "Why shouldn't you silence the `exhaustive-deps` ESLint rule?",
    "Give 3 examples of code people mistakenly put inside `useEffect` that shouldn't be there."
  ],
  words: [
    ["`useEffect(setup, deps)`", "Runs `setup()` **after commit** (after the browser paints) to synchronize React state with an **external system** (timer, socket, DOM, network)."],
    ["Dependency array (`deps`)", "List of reactive values read inside `setup`. React compares each item via **`Object.is`** between renders to decide whether to re-run."],
    ["No deps array", "Runs after **every single render** (rarely what you want — easily causes infinite loops!)."],
    ["Empty deps array (`[]`)", "Runs **once on mount** (twice in dev StrictMode!) and cleans up on unmount."],
    ["Listed deps (`[id, query]`)", "Runs on mount AND whenever **any** listed dependency changes by `Object.is`."],
    ["Cleanup function", "Function returned from `setup`. React calls it **before every re-run** of the effect AND **once on unmount**."],
    ["`exhaustive-deps` ESLint rule", "Catches missing reactive values — suppressing it hides **stale closure bugs** where the effect reads frozen old values!"],
    ["External system", "Something React doesn't control: `window` listeners, `setInterval`, `IntersectionObserver`, third-party widgets, WebSockets, or `fetch`."],
    ["Reactive value", "Any prop, state, or variable computed inside the component body — **every** reactive value used in an effect belongs in `deps`."],
    ["Infinite loop bug", "Updating a state value inside an effect that **depends on that same value** (or on a fresh object `{}` recreated every render!)."],
    ["Fetch race condition", "Typing `'ab'` then `'abc'`: the slower `'ab'` response arrives second and overwrites `'abc'` — fix with `AbortController` or an `ignore` boolean in cleanup!"],
    ["`useLayoutEffect`", "Synchronous twin that runs **before browser paint** — used only for DOM measurements/layout tweaks to avoid visual flicker."]
  ],
  like: [
    "Tuning a car radio whenever you drive into a new city",
    "This explains setup, re-run, cleanup, and dependencies effortlessly.",
    [
      ["`setup()`", "Connecting to the radio frequency for `cityId`."],
      ["`deps = [cityId]`", "Only retune when **`cityId`** actually changes — don't retune just because you adjusted the volume (`unrelatedState`)!"],
      ["Cleanup (`return () => ...`)", "Disconnecting the **old** frequency *before* tuning into the new one (and turning it off when you park/unmount!)."]
    ]
  ],
  flow: [
    "Ask first: **is this talking to an external system?** If NO -> **don't use `useEffect`!**",
    "Component renders & commits to DOM -> browser paints",
    "If deps changed (`Object.is`): run **previous cleanup** first",
    "Then run new **`setup()`**",
    "On unmount: run final **cleanup()**"
  ],
  who: ["sync external only", "3 deps forms", "cleanup before re-run", "never lie to deps", "no derived effect"],
  read: "`useEffect` is for **synchronizing with outside systems** — never for derived state or user clicks; always list **all reactive deps** and return a **cleanup**.",
  explain: [
    "Think of **`useEffect`** not as 'componentDidMount' but as **'keep this external system in sync with these reactive values'**. React runs your effect **after** committing to the DOM and painting the screen, so effects don't block the user from seeing your UI.",
    "The dependency array has 3 exact modes: **omitted** (runs after *every* render), **`[]`** (mount + unmount only), and **`[a, b]`** (mount + whenever `a` or `b` changes by `Object.is`). Whenever an effect re-runs because `roomId` changed from `'A'` to `'B'`, React runs the **cleanup for `'A'` FIRST**, then runs the **setup for `'B'`** — and finally runs cleanup for `'B'` on unmount.",
    "Most production bugs come from two mistakes: (1) **lying to `deps`** (silencing ESLint `exhaustive-deps` creates stale closures and leaks!); (2) **using `useEffect` when you don't need it** — never use an effect to compute derived data (`useState` + `useEffect` causes a wasted extra render!), never use it to handle button clicks (put logic inside the event handler!), and never use it to reset state on prop change (pass `key={id}` instead!)."
  ],
  steps: [
    [
      "Master the 3 dependency array forms",
      "No array = every render. `[]` = mount/unmount. `[a, b]` = whenever `Object.is(prev, next)` is `false` for any item.",
      "Unstable objects/functions recreated every render (`const opts = { a }`) re-trigger effects every render — move objects inside the effect!"
    ],
    [
      "Know exact cleanup execution timing",
      "1. Mount: `setup('A')`. 2. `id` changes `'A' → 'B'`: **`cleanup('A')`**, then **`setup('B')`**. 3. Unmount: **`cleanup('B')`**.",
      "Cleanup uses the **closure snapshot from the render that created it** (so `cleanup('A')` disconnects `'A'`, NOT `'B'`!)."
    ],
    [
      "Never suppress `exhaustive-deps`",
      "If ESLint complains about a missing dependency, you have a real choice: **add it**, **move the helper/object inside the effect**, or use a **functional updater** (`setCount(c => c + 1)`) so `count` isn't needed as a dep at all!",
      "Functional updater removes `count` honestly without lying to React."
    ],
    [
      "Spot the 4 things that do NOT belong in `useEffect`",
      "1. **Derived values** (`filteredItems`, `fullName`) → compute in render! 2. **User events** (analytics/POST on Submit) → put in `onClick`/`onSubmit`! 3. **Resetting state on prop change** → pass `key={id}`! 4. **Chained effects** (`A` changes `B` changes `C`) → compute in one event handler!",
      "Deleting unnecessary effects is one of the highest-impact React refactors."
    ],
    [
      "Always guard async `fetch` inside `useEffect`",
      "Create `const ac = new AbortController()` (or `let ignore = false;`) and clean it up in `return () => ac.abort()` so fast prop changes never let an old reply overwrite fresh UI state!",
      "Ignore `AbortError` in your `catch` block so aborted requests don't show a fake error banner."
    ],
    [
      "Keep effects pure & idempotent (survive StrictMode!)",
      "If running `setup → cleanup → setup` on mount breaks your feature, **your cleanup is missing or buggy**!",
      "StrictMode double-runs effects in dev *specifically* to expose missing cleanups before production."
    ]
  ],
  detail: {
    gives: "Leak-free subscriptions, race-free effects, zero stale closures, and cleaner components with far fewer wasted double-renders.",
    not: "`useEffect` is **not** a substitute for data-fetching libraries (TanStack Query / Server Components) in larger apps, and **not** the right place for derived state or click handlers."
  },
  tables: [
    {
      at: 4,
      title: "Stop using `useEffect` for these 4 jobs!",
      head: ["Misuse", "Why it hurts", "Better React way"],
      rows: [
        ["Computing `fullName` / `filteredList`", "Extra wasted render + flicker", "**Plain variable during render** (`useMemo` if heavy)"],
        ["Submitting a form / sending click POST", "Runs again on refresh/StrictMode", "**Inside `onSubmit` / `onClick` handler**"],
        ["Resetting draft when `userId` changes", "Stale flash for 1 frame", "**Pass `key={userId}`** to child component"],
        ["Chaining `setB` in effect watching `A`", "Cascading waterfall renders", "**Update both together** in event handler"]
      ],
      note: "This matches React's official **'You Might Not Need an Effect'** guide verbatim!"
    }
  ],
  more: {
    2: {
      how: "Trace exact setup/cleanup order when `roomId` changes `'general' → 'random'` then unmounts:",
      lang: "js",
      code: "const log = [];\nfunction effectCycle(rooms) {\n  let cleanup = null;\n  for (const room of rooms) {\n    if (cleanup) cleanup();\n    log.push('setup:' + room);\n    cleanup = () => log.push('cleanup:' + room);\n  }\n  if (cleanup) cleanup();\n}\neffectCycle(['general', 'random']);\nconsole.log(log);",
      out: "[ 'setup:general', 'cleanup:general', 'setup:random', 'cleanup:random' ]",
      see: "**`cleanup:general` always runs BEFORE `setup:random`**, using `'general'` from its original closure!"
    }
  },
  staff: [
    "**Data fetching in `useEffect`:** explain why production teams prefer **TanStack Query / SWR / Next.js Server Components** (deduping, caching, retries, stale-while-revalidate, focus refetch) — raw `useEffect` fetch lacks all of those!",
    "**Object/array dependencies:** if a caller passes `options={{ limit: 10 }}`, primitive deps (`[options.limit]`) or moving object construction inside the effect prevents firing on every single render.",
    "**Functional updater trick:** `setCount(c => c + 1)` eliminates `count` from `deps`, fixing infinite loops *honestly* without suppressing ESLint.",
    "**StrictMode double-invocation** is a gift — never remove `<StrictMode>` to 'fix' a duplicate socket/event bug; fix the missing `return () => cleanup()`!"
  ],
  deeper: {
    titles: [
      "Eliminating stale closures with functional state updaters",
      "AbortController cleanup inside `useEffect` fetch",
      "Why `useEffect` + `setState` derived values cause double renders",
      "When to upgrade raw `useEffect` fetching to TanStack Query"
    ],
    next: ["strictmode-double-effects", "props-vs-state", "usestate-vs-useref"]
  },
  practice: {
    title: "Before typing `useEffect(`, ask:",
    after: 1,
    points: [
      ["Is it user-triggered (click/submit)?", "Put it in the **event handler**, NOT `useEffect`."],
      ["Is it computable from props/state?", "Compute it **during render**."],
      ["Does it touch an external system?", "Yes → write `useEffect` with **honest `deps`** and a **cleanup function**."]
    ]
  },
  senior: {
    layers: {
      title: "`useEffect` quick reference",
      head: ["Deps form", "When `setup` runs", "When `cleanup` runs"],
      rows: [
        ["Omitted", "After **every** render", "Before every re-run + unmount"],
        ["`[]`", "Once on mount (2× in dev StrictMode)", "Once on unmount"],
        ["`[a, b]`", "Mount + whenever `a` or `b` changes (`Object.is`)", "Before re-run + unmount"]
      ],
      note: "Cleanup always runs with the **old render's closure values** (never the new ones!)."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Async callback directly in `useEffect`", "Never write `useEffect(async () => ...)`! An `async` function returns a **Promise** instead of a cleanup function. Define `async function load() {}` inside!"]
        ]
      ]
    ],
    measure: [
      "**Audit:** zero `eslint-disable-next-line react-hooks/exhaustive-deps` comments and zero `useEffect(async () => ...)`."
    ],
    code: {
      lang: "js",
      src: "const isAsyncEffectValid = (ret) => ret === undefined || typeof ret === 'function';\nconsole.log('returns Promise:', isAsyncEffectValid(Promise.resolve()), '| returns cleanup:', isAsyncEffectValid(() => {}));",
      see: "`returns Promise: false | returns cleanup: true` — why `useEffect(async () => ...)` is a bug!"
    },
    add: "Senior engineers frame `useEffect` as **external-system synchronization**, catch **`useEffect(async () => ...)`**, eliminate **derived-state/event effects**, never silence **`exhaustive-deps`**, and guard fetch races with **`AbortController`**."
  },
  sources: [
    ["React Docs: Synchronizing with Effects", "https://react.dev/learn/synchronizing-with-effects"],
    ["React Docs: You Might Not Need an Effect", "https://react.dev/learn/you-might-not-need-an-effect"],
    ["React Docs: `useEffect` API Reference", "https://react.dev/reference/react/useEffect"]
  ],
  code: `import { useEffect, useState } from 'react';

export function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  // Syncing with an EXTERNAL system (network) -> valid useEffect!
  useEffect(() => {
    const controller = new AbortController(); // prevents race conditions!

    // Define async fn INSIDE — NEVER make the effect callback itself async!
    async function loadUser() {
      setError(null);
      try {
        const res = await fetch(\`/api/users/\${userId}\`, { signal: controller.signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        setUser(await res.json());
      } catch (err) {
        if (err.name === 'AbortError') return; // normal cleanup, NOT an error!
        setError(err.message);
      }
    }

    loadUser();

    // Cleanup runs BEFORE next userId fetch AND on unmount!
    return () => controller.abort();
  }, [userId]); // honest deps: re-sync whenever userId changes

  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Loading...</p>;
  // Derived value computed in render — NO second useEffect!
  const fullName = \`\${user.first} \${user.last}\`;
  return <h2>{fullName}</h2>;
}`,
  walk: [
    "Async function `loadUser()` lives **inside** the effect so the effect itself returns `() => controller.abort()` (a cleanup function, NOT a Promise!).",
    "`controller.abort()` cancels the stale in-flight request if `userId` switches quickly or the component unmounts.",
    "Ignoring `err.name === 'AbortError'` prevents flashing a fake error alert on intentional cancellation.",
    "`fullName` is **derived directly during render** — zero redundant state or extra effect!"
  ],
  blocks: {
    main: ["jsx", "Race-free useEffect fetch with AbortController cleanup"],
    intro: "Compare the two classic `useEffect` bugs side by side:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Avoid both: derived-state effect & async effect callback",
        src: "// BAD 1: async callback returns a Promise instead of cleanup!\nuseEffect(async () => { await fetchData(); }, []);\n\n// BAD 2: redundant state + effect causes extra wasted render!\nconst [items, setItems] = useState([]);\nconst [count, setCount] = useState(0);\nuseEffect(() => setCount(items.length), [items]);\n// GOOD: const count = items.length;",
        notes: [
          "TypeScript flags `useEffect(async () => ...)` immediately — plain JS only logs a warning!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "depsMode", label: "Deps (0=omitted, 1=[], 2=[userId])", min: 0, max: 2, value: 2 },
      { id: "renders", label: "Total renders (userId changed once)", min: 1, max: 5, value: 4 }
    ],
    run: v => {
      if (v.depsMode === 0) return `<b>Omitted deps:</b> runs setup <b>${v.renders}×</b> (and cleanup ${v.renders - 1}× before re-runs + 1× on unmount) — usually a bug!`;
      if (v.depsMode === 1) return `<b>Empty <code>[]</code>:</b> runs setup <b>1×</b> on mount (2× in dev StrictMode), ignores <code>userId</code> changes (<b>stale bug!</b>).`;
      return `<b><code>[userId]</code>:</b> runs setup on mount + <b>once when <code>userId</code> changes</b> (cleans up old <code>userId</code> first!) — <b>exact right sync!</b>`;
    }
  },
  exercises: [
    [
      "Why is `useEffect(async () => { ... }, [])` wrong?",
      "What does React expect an effect callback to return?",
      "What does every `async` function return?",
      "React expects either `undefined` or a **cleanup function**. Every `async` function returns a **Promise**, so cleanup breaks!"
    ],
    [
      "Trace cleanup timing on prop change",
      "`<Chat roomId='A' />` updates to `roomId='B'`, then unmounts. Write the exact sequence of `setup` and `cleanup` calls.",
      "Cleanup runs *before* the next setup.",
      "`setup('A')` → **`cleanup('A')`** → `setup('B')` → `cleanup('B')`."
    ],
    [
      "Spot the infinite loop",
      "`useEffect(() => { setFilters({ ...filters }); }, [filters]);` freezes the browser tab. Why?",
      "Compare `{ ...filters }` by `Object.is`.",
      "Every render creates a **brand-new object reference**, so `Object.is(prev, next)` is always `false` → re-runs forever!"
    ]
  ],
  myths: [
    ["`useEffect` is the right place to compute derived state like `filteredItems`.", "That triggers a wasted extra render — compute derived values **during render**!"],
    ["Adding `// eslint-disable-next-line exhaustive-deps` is safe when you 'know better'.", "It hides real **stale closure bugs** — restructure with functional updaters or move helpers inside instead."],
    ["`useEffect(async () => ...)` works just like a normal callback.", "It returns a Promise instead of a cleanup function — define the `async` helper **inside**."],
    ["`useEffect` cleanup only runs when the component unmounts.", "It runs **before every re-run** of the effect whenever a dependency changes, AND on unmount!"],
    ["`useEffect` blocks the browser from painting until it finishes.", "No — `useEffect` runs **after** paint (`useLayoutEffect` is the synchronous pre-paint hook)."]
  ],
  mistakes: [
    "Writing `useEffect(async () => ...)` directly.",
    "Silencing `react-hooks/exhaustive-deps` instead of fixing the underlying closure.",
    "Putting click/submit actions or derived state inside `useEffect`.",
    "Forgetting to clean up timers, listeners, sockets, or abort in-flight `fetch` calls."
  ],
  say: "I think of useEffect strictly as an escape hatch for synchronizing React with external systems like timers, subscriptions, DOM APIs or fetch — not for derived state or user clicks. It runs after the browser paints, supports three dependency modes — omitted for every render, empty array for mount and unmount, or listed reactive values compared with Object.is. Cleanup runs both before every re-run with the previous closure snapshot and once on unmount. I never suppress exhaustive-deps or pass an async function directly to useEffect; instead I declare async helpers inside, use AbortController to prevent fetch races, use functional updaters to drop honest dependencies, and rely on plain variables or key resets when no effect is actually needed.",
  follow: [
    "In production apps, for server state caching, deduplication and retries I usually replace raw useEffect fetches with TanStack Query, SWR or Server Components so I don't reinvent caching bugs.",
    ["When does `useEffect` cleanup run?", "Before every re-run of the effect when dependencies change, AND once when the component unmounts — always using the old closure values."],
    ["How do you remove `count` from deps in a `setInterval` effect honestly?", "Use the functional updater `setCount(c => c + 1)` so the effect no longer reads `count`!"],
    ["What are 3 things you should NOT put in `useEffect`?", "Derived calculations (compute in render), user event actions (put in handlers), and resetting child state on prop change (pass `key={id}`)."],
    ["How do you stop a slow old `fetch` overwriting a newer `fetch`?", "Create an `AbortController` inside the effect, pass `signal`, and call `controller.abort()` in cleanup (ignoring `AbortError`)."]
  ],
  check: [
    ["When does `useEffect`'s cleanup function run (two moments)?", "**Before every re-run** (when deps change) AND **once on unmount**."],
    ["Why can't you write `useEffect(async () => ...)`?", "An `async` function returns a **Promise**, not `undefined` or a cleanup function."]
  ],
  quiz: [
    ["What equality check compares items in `useEffect`'s dependency array?", "`Object.is()`."],
    ["How do you compute `fullName = first + ' ' + last` cleanly in React?", "As a plain variable **during render** (NOT `useState` + `useEffect`!)."],
    ["How do you reset a form cleanly when `userId` changes without an effect?", "Pass **`key={userId}`** to the form component."],
    ["Which error name should you ignore when aborting a `fetch` in cleanup?", "`AbortError` (`err.name === 'AbortError'`)."]
  ],
  keys: [
    "`useEffect` is for **external systems only** — never derived state, clicks, or prop-resets.",
    "Cleanup runs **before every re-run** (with old closure) **and on unmount**.",
    "Never pass `async` directly or silence **`exhaustive-deps`**; use **`AbortController`** for fetches.",
    "Prefer **functional updaters** (`c => c + 1`) and **`key={id}`** resets."
  ],
  moreKeys: [
    "In real apps, replace raw `useEffect` fetching with TanStack Query / Server Components.",
    "`useEffect` runs **after** paint; `useLayoutEffect` runs synchronously before paint."
  ],
  rule: "Don't use `useEffect` unless you're syncing outside React — and always clean up honestly.",
  portal: {
    good: [
      "`useEffect` syncs with external systems (not derived values/clicks); cleanup runs before re-run + unmount.",
      "Never suppress `exhaustive-deps` or pass `async` directly; abort stale fetches in cleanup."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "effects"],
      src: "useEffect(() => {\n  const ac = new AbortController();\n  load(userId, ac.signal);\n  return () => ac.abort();\n}, [userId]);"
    }
  }
});
