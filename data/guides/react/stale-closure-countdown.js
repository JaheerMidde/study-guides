registerGuide("stale-closure-countdown", {
  id: "stale-closure-countdown",
  track: "react",
  order: 12,
  level: "Medium",
  title: "Debug a stale closure: a countdown that never goes below 59",
  concepts: ["react", "hooks", "closures", "debugging"],
  goal: "You will be able to **diagnose and fix the classic React stale-closure countdown bug** (`60 → 59 → 59 → 59...`!) in **10 seconds**, explaining **exact render snapshots**, and comparing all **4 real fixes** (**functional updater**, **`[count]` dep trade-off**, **latest-value `useRef`**, and **React 19.2 `useEffectEvent`**).",
  expects: "One of the most famous practical React debugging interviews. Interviewers show a `setInterval(() => setCount(count - 1), 1000)` inside `useEffect([], ...)` and want you to trace **why it hits `59` and stops**, then pick the cleanest fix without restarting the interval every second!",
  ask: [
    "Why does `useEffect(() => { const id = setInterval(() => setCount(count - 1), 1000); return () => clearInterval(id); }, [])` drop from `60` to `59` and stay stuck at `59` forever?",
    "Compare fixing it with **`setCount(c => c - 1)`** vs adding **`[count]`** to the deps array.",
    "What if the interval also needs to call an `onFinish()` prop without resetting the timer?",
    "How does `useEffectEvent` (React 19.2) clean up latest-value callbacks?"
  ],
  words: [
    ["Stale closure", "A callback created on an older render that **captured that render's frozen variable snapshot** (e.g. `count = 60` forever!)."],
    ["Render snapshot", "Every React render produces its own brand-new `const count` — `setCount` never mutates an earlier render's `count`!"],
    ["`setInterval` capture", "With `deps = []`, `useEffect` runs only **once** on mount (render 1, `count = 60`), so every tick executes `setCount(60 - 1)` → `59` forever!"],
    ["Functional updater", "`setCount((prev) => prev - 1)` — React passes the **latest committed/queued state** directly, so the closure never needs to capture `count`!"],
    ["Timer drift / reset bug", "Adding `[count]` to `deps` works logically, **but tears down and restarts `setInterval` on every single tick** (losing sub-second precision and wasting work!)."],
    ["`Object.is(59, 59)` bailout", "On ticks 2, 3, 4..., `setCount(59)` sees state is already `59`, so React even skips re-rendering!"],
    ["Stop-at-zero guard", "`setCount((prev) => (prev <= 1 ? 0 : prev - 1))` — or clearing interval when `prev === 0` (better: track `isRunning = count > 0`!)."],
    ["Latest-value `useRef`", "Saving `onFinishRef.current = onFinish` so an interval with stable deps always calls the newest `onFinish` prop without resetting the timer!"],
    ["`useEffectEvent` (React 19.2)", "Official React hook separating *non-reactive event logic* (always reads latest props/state!) from reactive effect dependencies."],
    ["Pure updater rule", "Never put side effects (like calling `onFinish()` or `clearInterval()`) **inside** a `setCount(prev => ...)` updater! StrictMode calls updaters **twice**!"],
    ["Target-timestamp timer", "Production trick: store `endTime = Date.now() + 60_000` and compute `Math.max(0, Math.ceil((endTime - Date.now()) / 1000))` — **immune to background-tab throttling!**"],
    ["`exhaustive-deps` warning", "ESLint literally warned about missing `'count'` on line 1 — the stale closure happens the second you ignore that warning!"]
  ],
  like: [
    "Reading an old photograph of a clock",
    "One picture explains why `60 → 59 → 59 → 59` happens every single time!",
    [
      ["Render 1 (`count = 60`)", "You snap a Polaroid showing **`60`**, hand it to the `setInterval` worker, and tell them: *'Every second, set the clock to Polaroid minus 1.'*"],
      ["Every single tick forever", "The worker looks at the same frozen Polaroid (**`60`**), subtracts `1`, and writes **`59`** again and again!"],
      ["Functional updater (`c => c - 1`)", "Instead of reading a Polaroid, the worker asks the **live scoreboard directly**: *'Take whatever is on the board right now and subtract 1!'*"]
    ]
  ],
  flow: [
    "Mount (Render 1): `count` is **`60`**",
    "`useEffect([], ...)` creates `setInterval` closing over **`count = 60`**",
    "Tick 1 (1s): calls `setCount(60 - 1)` -> UI becomes **`59`**!",
    "Tick 2, 3, 4...: STILL reads frozen **`60`** -> `setCount(59)` -> **stuck forever!**",
    "Fix: **`setCount((c) => Math.max(0, c - 1))`** (removes `count` honestly!)"
  ],
  who: ["frozen snapshot", "`60 - 1 = 59`", "`c => c - 1`", "no side-effect in updater", "latest ref / EffectEvent"],
  read: "With `[]`, the interval captures **Render 1's frozen `count = 60`** and calls `setCount(60 - 1)` forever — switch to the **functional updater `c => Math.max(0, c - 1)`**!",
  explain: [
    "Every time React renders, `const [count, setCount] = useState(60)` creates a brand-new local constant `count` for **that render only**. Because `useEffect(..., [])` runs **only once on mount**, the callback inside `setInterval` closes over Render 1's **`count = 60`**. On tick 1 it calls `setCount(60 - 1)` → **`59`**. On tick 2, tick 3, and tick 1,000, that *same* closure still sees **`count = 60`** and calls `setCount(59)` over and over — and React even bails out via `Object.is(59, 59)`!",
    "There are **4 ways** to fix it — pick the cleanest one for the job: **(1) Functional updater (best for state!):** `setCount((c) => Math.max(0, c - 1))` — removes `count` from deps honestly without restarting the interval! **(2) Add `[count]` to deps:** works, *but* tears down & recreates `setInterval` every single second (slightly drifts if re-renders stall!). **(3) Latest-value `useRef`:** great for calling an `onFinish()` prop without restarting the timer. **(4) React 19.2 `useEffectEvent`:** official ergonomic replacement for the latest-value ref pattern!"
  ],
  steps: [
    [
      "Trace the exact `60 → 59 → 59` execution",
      "Render 1: `count = 60`, interval created capturing `60`. At `t = 1s`: `setCount(60 - 1)` → `59` (Render 2 happens, creating a *new* `count = 59`, yet the old interval never sees Render 2!). At `t = 2s`: `setCount(60 - 1)` → `59`!",
      "Clear, step-by-step trace nails the interview immediately."
    ],
    [
      "Apply Fix #1 (Best!): Functional updater",
      "`setCount((prev) => (prev > 0 ? prev - 1 : 0));` — React hands your updater the **latest** state value on every tick.",
      "Zero dependency on `count`, `exhaustive-deps` is **100% happy**, and the interval stays smoothly running without restarts!"
    ],
    [
      "Spot the hidden updater trap: keep updaters PURE!",
      "Never write `setCount((prev) => { if (prev === 1) onFinish(); return prev - 1; })`! Under `<StrictMode>` dev calls updaters **twice**, firing `onFinish()` twice — and calling `setState` of a parent during a render/updater triggers React warnings!",
      "Instead, call `onFinish()` inside a separate `useEffect` (when `count === 0`) or `useEffectEvent`!"
    ],
    [
      "Compare Fix #2 (`[count]` in deps)",
      "Putting `[count]` in deps stops the stale closure — **but** creates and destroys a fresh `setInterval` on **every tick** (effectively a chained `setTimeout`).",
      "Acceptable for a simple 1 s display if you use `setTimeout` intentionally, inferior for steady intervals or animations."
    ],
    [
      "Use Fix #3 (`useRef`) or Fix #4 (`useEffectEvent`) for callbacks",
      "When the timer hits `0` and needs to invoke `onFinish()` (which might change identity every parent render!), store `const onFinishRef = useRef(onFinish);` updated in an effect — or wrap with React 19.2 **`useEffectEvent(() => onFinish())`**!",
      "Now the timer doesn't reset every time the parent re-renders!"
    ],
    [
      "Bonus production polish: defeat background-tab throttling!",
      "Browsers throttle `setInterval` to once/minute in inactive tabs. Instead of blindly subtracting `1`, record `const endAt = Date.now() + seconds * 1000;` and compute `Math.max(0, Math.ceil((endAt - Date.now()) / 1000))` on each tick!",
      "Matches real clock time even if the user switched tabs for 30 seconds!"
    ]
  ],
  detail: {
    gives: "Exact diagnosis of stale closures in React hooks, clean functional-updater fix, pure updater discipline, and clock-accurate timers.",
    not: "A functional updater does **not** let you safely trigger side effects (`onFinish()`, `fetch()`, `clearInterval()`) inside the updater function itself!"
  },
  tables: [
    {
      at: 4,
      title: "Comparing all 4 stale-closure fixes",
      head: ["Fix", "Restarts timer?", "Handles `onFinish`?", "Verdict"],
      rows: [
        ["**Functional updater** `c => c - 1`", "**No**", "State only", "**Best for pure state ticks**"],
        ["Add `[count]` to deps", "**Yes (every second!)**", "If listed", "Works, slightly drifts"],
        ["**`useRef` latest value**", "**No**", "**Yes**", "Classic React 18 pattern for callbacks"],
        ["**`useEffectEvent`** (React 19.2)", "**No**", "**Yes**", "**Modern official solution!**"]
      ],
      note: "Combining **functional updater (or `endAt` timestamp)** + **`useEffectEvent`/ref for `onFinish`** is perfection."
    }
  ],
  more: {
    1: {
      how: "Reproduce the exact `60 → 59 → 59 → 59` stale closure bug in plain Node JS:",
      lang: "js",
      code: "let state = 60;\nconst render1Count = state; // frozen snapshot captured by useEffect([], ...)\nconst setCount = (v) => { state = typeof v === 'function' ? v(state) : v; };\nconst buggyTick = () => setCount(render1Count - 1);\nconst fixedTick = () => setCount((c) => Math.max(0, c - 1));\n\nconst buggyLog = [];\nfor (let i = 0; i < 4; i++) { buggyTick(); buggyLog.push(state); }\nstate = 60;\nconst fixedLog = [];\nfor (let i = 0; i < 4; i++) { fixedTick(); fixedLog.push(state); }\nconsole.log('Buggy:', buggyLog, '| Fixed:', fixedLog);",
      out: "Buggy: [ 59, 59, 59, 59 ] | Fixed: [ 59, 58, 57, 56 ]",
      see: "Exact reproduction! Closing over `render1Count` pins state to **`59`** forever; the functional updater counts cleanly **`59, 58, 57, 56`**!"
    }
  },
  staff: [
    "**`Date.now()` beats counting ticks:** browsers throttle inactive tabs and mobile CPUs stall — computing `remaining = endAt - Date.now()` guarantees a 60-second countdown actually finishes in **60 real seconds**, not 95 seconds!",
    "**Keep `setCount(prev => ...)` pure!** Never call `onFinish()`, `clearInterval()`, or analytics inside the updater — StrictMode double-invokes updaters in dev and concurrent React can replay them.",
    "**Stopping cleanly at `0`:** tie the interval's lifecycle to a boolean `const isRunning = count > 0;` in `useEffect(..., [isRunning])` so React automatically clears the interval the moment `count` hits `0` (zero extra refs needed!).",
    "**Don't forget `exhaustive-deps`:** every stale closure starts with someone disabling ESLint on `[]`!"
  ],
  deeper: {
    titles: [
      "Clock-accurate countdowns using `endAt = Date.now() + ms`",
      "Why side effects inside `setCount(prev => ...)` break StrictMode",
      "Stopping the interval cleanly with derived `isRunning = count > 0`",
      "React 19.2 `useEffectEvent` vs latest-value `useRef`"
    ],
    next: ["rules-of-hooks", "useeffect-deps-cleanup", "closures"]
  },
  practice: {
    title: "Stale-closure debugging checklist",
    after: 1,
    points: [
      ["Look at `deps` array first", "Is the callback reading a state/prop NOT listed in `deps`?"],
      ["State derived from prev state?", "Switch to **`setX(prev => ...)`** (zero dep needed!)."],
      ["Calling a changing prop callback?", "Use `useRef` latest-value pattern or React 19.2 `useEffectEvent`."]
    ]
  },
  senior: {
    layers: {
      title: "Anatomy of the countdown bug",
      head: ["Moment", "Closure's `count`", "Real state", "Call executed"],
      rows: [
        ["Mount (Render 1)", "`60`", "`60`", "Registers interval"],
        ["Tick 1 (`1s`)", "`60`", "`60 → 59`", "`setCount(60 - 1)`"],
        ["Tick 2 (`2s`)", "**`60` (stale!)**", "`59 → 59` (bailout)", "`setCount(60 - 1)`"],
        ["With `c => c - 1`", "N/A (live!)", "`60 → 59 → 58...`", "`setCount(prev => prev - 1)`"]
      ],
      note: "The exact same stale-closure pattern strikes WebSocket handlers, `addEventListener`, and `setTimeout` callbacks."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Side effects inside updater", "Never trigger `onFinish()` or parent `setState` inside `setCount(prev => ...)` — keep updaters 100% pure!"]
        ]
      ]
    ],
    measure: [
      "**Test with fake timers:** `vi.useFakeTimers()` + `vi.advanceTimersByTime(3000)` confirms `60 → 57` cleanly without real 3-second sleeps!"
    ],
    code: {
      lang: "js",
      src: "const endAt = 10_000, now = 7_400;\nconsole.log('Accurate remaining seconds:', Math.max(0, Math.ceil((endAt - now) / 1000)));",
      see: "`Accurate remaining seconds: 3` — wall-clock math never drifts in background tabs!"
    },
    add: "Senior engineers trace **Render 1's frozen snapshot**, prefer the **functional updater** (keeping it **100% pure!**), tie stop/start to derived **`isRunning`**, mention **`endAt - Date.now()`** for tab throttling, and contrast **`useRef` latest-value** vs **React 19.2 `useEffectEvent`**."
  },
  sources: [
    ["React Docs: Updating State Based on Previous State", "https://react.dev/reference/react/useState#updating-state-based-on-the-previous-state"],
    ["React Docs: State as a Snapshot", "https://react.dev/learn/state-as-a-snapshot"],
    ["React Docs: Separating Events from Effects (`useEffectEvent`)", "https://react.dev/learn/separating-events-from-effects"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

// BUGGY version:
// useEffect(() => {
//   const id = setInterval(() => setCount(count - 1), 1000); // captures count = 60 FOREVER!
//   return () => clearInterval(id);
// }, []);

export function Countdown({ start = 60, onFinish }) {
  const [count, setCount] = useState(start);
  const isRunning = count > 0;

  // Keep latest onFinish without restarting the interval when parent re-renders!
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!isRunning) {
      onFinishRef.current?.();
      return;
    }
    const id = setInterval(() => {
      // Pure functional updater: ALWAYS receives latest count (zero stale closure!)
      setCount((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(id); // automatically stops when count hits 0 OR on unmount!
  }, [isRunning]);

  return <span aria-live="polite">{count}s</span>;
}`,
  walk: [
    "`setCount((prev) => (prev <= 1 ? 0 : prev - 1))` receives the **live latest state** every tick — completely eliminating the stale `count = 60` closure!",
    "The updater stays **100% pure** (no `onFinish()` or `clearInterval()` side effects inside it).",
    "`isRunning = count > 0` lets `useEffect` run the interval **once** while counting down, then cleanly clear it and fire `onFinishRef.current?.()` the instant `count` reaches `0`!",
    "`onFinishRef` keeps the latest callback prop fresh without tearing down and restarting the timer when the parent re-renders."
  ],
  blocks: {
    main: ["jsx", "Fixed Countdown (functional updater + auto-stop + latest ref)"],
    intro: "Bonus production upgrade: use a wall-clock `endAt` timestamp so background tabs never drift:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Background-tab-proof wall-clock countdown math",
        src: "const endAt = Date.now() + start * 1000;\nconst id = setInterval(() => {\n  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));\n  setCount(left);\n  if (left === 0) clearInterval(id);\n}, 250); // poll 4x/s for crisp 1s visual flips!",
        notes: [
          "Even if Chrome throttles the tab for 20 seconds, the very next tick jumps straight to the **exact real remaining seconds**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "ticks", label: "Seconds elapsed", min: 1, max: 10, value: 4 },
      { id: "fixed", label: "Mode (0=stale closure [], 1=functional updater)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.fixed
      ? `After <b>${v.ticks}s</b> (functional updater): <b><code>${60 - v.ticks}s</code></b> — counts down cleanly every tick!`
      : `After <b>${v.ticks}s</b> (stale <code>[]</code> closure): <b><code>59s</code></b> — frozen forever because every tick runs <code>setCount(60 - 1)</code>!`
  },
  exercises: [
    [
      "Trace the exact console output",
      "`useEffect(() => { const id = setInterval(() => setN(n - 1), 1000); return () => clearInterval(id); }, []);` starting at `n = 60`. What is `n` at `t = 0, 1, 2, 5s`?",
      "Which render's `n` did `setInterval` capture?",
      "`60, 59, 59, 59` — Render 1 captured `60`, so every tick calls `setN(60 - 1)` forever."
    ],
    [
      "Spot the StrictMode bug inside the fix",
      "`setCount(prev => { if (prev === 1) onFinish(); return prev - 1; });` — what goes wrong in dev?",
      "How many times does React call updaters in StrictMode?",
      "**Twice!** `onFinish()` fires **twice** (plus violates updater purity). Move `onFinish()` out into an effect watching `isRunning` / `count === 0`!"
    ],
    [
      "Why is `[count]` in deps worse than `c => c - 1`?",
      "Both avoid `59, 59, 59`. What extra churn does `[count]` cause?",
      "Setup + cleanup every tick.",
      "Every single second it runs `clearInterval` + creates a **brand-new `setInterval`**, adding drift and unnecessary work!"
    ]
  ],
  myths: [
    ["`count` inside `useEffect([], ...)` updates automatically when state changes.", "No — JS closures capture **that render's frozen constant snapshot** forever."],
    ["Putting `onFinish()` inside `setCount(prev => { ... })` is safe.", "Updaters must be **pure** — StrictMode calls them twice in dev and concurrent React can replay them!"],
    ["`setInterval(..., 1000)` always fires every 1.000 s even in background tabs.", "Browsers heavily throttle inactive tabs — compute `endAt - Date.now()` for wall-clock accuracy!"],
    ["Silencing `exhaustive-deps` fixes the warning harmlessly.", "It literally hides the exact stale closure bug that freezes your countdown at `59`!"],
    ["Adding `[count]` is the only way to keep ESLint happy.", "Functional updater `c => c - 1` removes `count` from deps **honestly** without resetting the timer."]
  ],
  mistakes: [
    "Writing `setCount(count - 1)` inside `useEffect(..., [])`.",
    "Silencing `react-hooks/exhaustive-deps` instead of using a functional updater.",
    "Triggering `onFinish()` or parent `setState` inside the updater callback.",
    "Forgetting `return () => clearInterval(id)` (timer leak on unmount!)."
  ],
  say: "The countdown freezes at 59 because React state is a per-render snapshot, and useEffect with an empty dependency array captures render one's count of 60 forever. On every tick the interval runs setCount(60 - 1), yielding 59 repeatedly — and React even bails out via Object.is(59, 59). The cleanest fix is a pure functional updater: setCount(prev => Math.max(0, prev - 1)), which removes count from deps honestly without tearing down and restarting the interval every second like putting [count] in deps would. I keep side effects like onFinish out of the updater (pure updater rule), stop the interval via a derived isRunning boolean, keep onFinish fresh via a ref or React 19.2 useEffectEvent, and in production compute remaining time from an endAt timestamp so background-tab throttling never drifts the timer.",
  follow: [
    "Notice the exact same stale-closure trap happens with window event listeners and WebSocket callbacks — whenever an effect subscribes once, either use functional updaters for state or useEffectEvent / a latest-value ref for reading fresh props.",
    ["Why not just add `[count]` to the dependency array?", "It works logically, but destroys and recreates `setInterval` on every single tick, causing minor drift and extra churn."],
    ["Why must `onFinish()` NOT run inside `setCount(prev => ...)`?", "State updaters must be pure — StrictMode invokes them twice in dev and concurrent rendering may replay them."],
    ["How do you stop a countdown from drifting in a background browser tab?", "Store `endAt = Date.now() + durationMs` and compute `Math.max(0, Math.ceil((endAt - Date.now()) / 1000))` on each tick."],
    ["What React 19.2 hook replaces the `onFinishRef` boilerplate?", "`useEffectEvent`."]
  ],
  check: [
    ["Why does `setInterval(() => setCount(count - 1), 1000)` in `useEffect([], ...)` freeze at `59`?", "The callback closed over Render 1's snapshot (`count = 60`), calling `setCount(60 - 1)` on every tick forever."],
    ["What is the cleanest 1-line fix for the stale `count`?", "Functional updater: **`setCount((prev) => Math.max(0, prev - 1))`**."]
  ],
  quiz: [
    ["What happens on tick 2 when `setCount(59)` is called while state is already `59`?", "React bails out via `Object.is(59, 59)` and skips re-rendering."],
    ["Why keep `onFinish()` out of `setCount(prev => ...)`?", "State updaters must be pure (StrictMode double-calls them in dev!)."],
    ["How do you prevent `setInterval` from drifting in throttled background tabs?", "Compute remaining time against a fixed **`endAt = Date.now() + duration`** timestamp."],
    ["Which ESLint rule flags this stale closure before it even ships?", "`react-hooks/exhaustive-deps`."]
  ],
  keys: [
    "Render state is a **frozen snapshot** — `useEffect([], ...)` captures `count = 60` forever!",
    "Fix with pure **functional updater `c => c - 1`** (no timer reset, ESLint happy!).",
    "Never put side effects (`onFinish()`) **inside** a state updater (StrictMode runs it 2×!).",
    "Use **`useRef`/ `useEffectEvent`** for changing callbacks, and **`endAt - Date.now()`** for tab accuracy."
  ],
  moreKeys: [
    "Derive `isRunning = count > 0` so cleanup automatically stops the interval at `0`.",
    "Always test countdowns with `vi.useFakeTimers()` in Vitest."
  ],
  rule: "Closures freeze old renders — use functional updaters for state and `endAt - Date.now()` for time.",
  portal: {
    good: [
      "`useEffect([], ...)` freezes Render 1's `count = 60`, so every tick runs `setCount(59)` forever.",
      "Fix with pure `setCount(c => Math.max(0, c - 1))`, keep `onFinish` in `useRef`/`useEffectEvent`, use `endAt - Date.now()`."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "closures"],
      src: "const id = setInterval(() => {\n  setCount((prev) => (prev <= 1 ? 0 : prev - 1));\n}, 1000);"
    }
  }
});
