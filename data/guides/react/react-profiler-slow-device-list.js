registerGuide("react-profiler-slow-device-list", {
  id: "react-profiler-slow-device-list",
  track: "react",
  order: 22,
  level: "Medium",
  title: "Use the React Profiler to find and fix a slow, re-rendering device list",
  concepts: ["react", "performance", "devtools", "profiling"],
  goal: "You will be able to run a systematic React Profiler investigation — recording in a production profiling build, reading Flamegraph and Ranked charts, enabling 'Record why each component rendered', spotting the top 4 re-render culprits, and proving the win with before/after commit durations. The running example is a fleet console at `fleet.example/devices` with 500 rows.",
  verified: "2026-12-20",
  expects: "This is a practical debugging filter. A weak answer skips measurement and scatters `useMemo` and `React.memo` everywhere blindly. A strong candidate profiles in a production profiling build, isolates one slow action, reads Ranked Self time and 'why rendered' clues, spots inline `.map()` arrows breaking `memo`, and verifies with before/after commit durations plus Chrome Performance for non-React work.",
  ask: [
    "Walk through how you use the **React DevTools Profiler** to debug a slow device list.",
    "How do you tell the difference between **'rendered needlessly'** and **'actually slow to render'**?",
    "Why should you profile in a **production profiling build** (not `vite dev`)?",
    "What are the top 4 root causes you usually find in a slow re-rendering list?"
  ],
  words: [
    ["React DevTools Profiler", "Browser extension tab recording every React **commit**, showing which components rendered, **how long each took (ms)**, and **why**."],
    ["Flamegraph chart", "Tree view showing parent → child bars for a single commit; **width = render time**, **grey = skipped**, **yellow/orange = slow**."],
    ["Ranked chart", "Sorts all components in a commit **slowest-first** so the #1 bottleneck jumps out in 1 second."],
    ["Commit duration", "Total ms React spent rendering + diffing for one state update (keep interactive commits well under **`16 ms`** — ideally **`< 8 ms`**)."],
    ["'Record why each component rendered'", "Profiler setting revealing the exact trigger: *'Props changed: onSelect'*, *'Context changed'*, *'Parent component rendered'*, or *'Hook 1 changed'*."],
    ["Production profiling build", "`vite build --mode production` with `react-dom/profiling` alias — strips dev warnings & StrictMode double-renders so timings match real users."],
    ["False-positive dev timings", "`vite dev` runs extra checks + StrictMode double-invocations, making components appear **2–5× slower** than production."],
    ["Self time vs total time", "**Total time** includes children; **Self time** is how slow *that component itself* is (finds the real culprit instead of blaming `<App />`)."],
    ["Re-render cascade", "Typing 1 character in a filter input or toggling a live ticker badge re-rendering all 500 `<DeviceRow />` cards every second."],
    ["Chrome Performance panel", "Complements React Profiler by showing **non-React bottlenecks** too: layout thrash, huge images, paint, GC pauses, and third-party scripts."],
    ["`<Profiler id='...' onRender={...}>`", "Built-in React component letting you record commit durations programmatically in tests or RUM telemetry."],
    ["Before/after baseline", "Recording the exact same interaction *before* and *after* your fix (e.g. `148 ms → 6 ms`, `500 rows rendered → 1 row`) to prove the fix worked."]
  ],
  like: [
    "A thermal camera on a house before buying insulation",
    "This explains why **measure → fix → verify** beats guessing every single time.",
    [
      ["Without Profiler", "Randomly stuffing `useMemo` and `React.memo` into every wall hoping the heating bill drops."],
      ["React Profiler Ranked chart", "Thermal camera lighting up the **one uninsulated window** (`42 ms` spent in `DeviceList` sorting + recreating `onSelect`)."],
      ["'Why did this render?'", "Sticky note directly on that window saying *'Props changed: filterOptions'*."]
    ]
  ],
  flow: [
    "Reproduce on a **production profiling build** (4× CPU throttle)",
    "Enable **'Record why each component rendered'** + start recording",
    "Perform the slow interaction (e.g. toggle 1 device / type 1 letter) -> stop",
    "Open **Ranked chart** -> inspect **Self time** + exact **why rendered**",
    "Fix root cause (colocate / `children` / `useMemo` / `memo` / virtualise) -> **re-record & compare.**"
  ],
  who: ["prod profiling build", "Ranked + Flamegraph", "'why rendered'", "Self time", "before/after ms"],
  read: "Always **profile in a prod profiling build**, read **Ranked chart + 'why did this render'**, fix **the single hottest bottleneck**, and **re-record** to prove the win.",
  explain: [
    "When a 500-device list feels sluggish, **never guess with random `useMemo` calls**. Open **React DevTools Profiler** on a **production profiling build** (`react-dom/profiling`, optionally with Chrome 4× CPU throttling) so dev-mode warnings and StrictMode double-renders don't lie to you.",
    "Turn on **'Record why each component rendered'**, record **one crisp interaction** (e.g. clicking a star/status toggle on 1 device, or typing 1 letter in the search box), and stop. Check the **Ranked chart** first (slowest component floats right to the top), inspecting **Self time** vs Total time so you don't falsely blame `<App />`. Then click the hot component to read **exact reason**: *'Props changed: onToggle'* (inline callback broke `React.memo`), *'Parent component rendered'* (state lifted too high), or *'Context changed'* (inline Provider `value={{}}`).",
    "Fix the **one structural cause first** (push state down, pass `children`, split Context, stabilize prop refs, memoize heavy filter/sort, or virtualise if DOM count is huge), then **re-record the exact same interaction** and report the before/after numbers (e.g. **`148 ms → 7 ms`, 500 rows → 1 row**). Remember: if React Profiler shows only `4 ms` yet the click still lags 300 ms, jump to **Chrome DevTools Performance** — the culprit is **layout/paint/third-party JS**, NOT React."
  ],
  steps: [
    [
      "Build with profiling enabled (never trust `vite dev` timings)",
      "Use a production build aliasing `react-dom/client` → `react-dom/profiling` (in React 18/19), and simulate mid-range mobile via Chrome **4× CPU throttle**.",
      "Dev mode doubles renders (StrictMode) and runs expensive prop/hook dev assertions."
    ],
    [
      "Enable 'Record why each component rendered' & capture 1 action",
      "Click the Profiler gear icon → General → check *'Record why each component rendered'*. Record **one** sluggish action (e.g. typing `'i'` or toggling device #12's switch) and stop immediately so the trace stays crisp.",
      "Don't leave recording running for 30 seconds of random clicking."
    ],
    [
      "Read Ranked chart + Flamegraph (Self time vs Total time)",
      "**Ranked chart** sorts slowest-first for that commit. Look at **Self time** (how long that specific component spent running) vs **Total time** (includes children). Grey bars = **cleanly skipped**.",
      "A component taking `0.1 ms` that re-rendered unnecessarily is low priority; **500× `0.3 ms` = `150 ms` total** IS a real bottleneck."
    ],
    [
      "Diagnose from the exact 4 'why rendered' clues",
      "1. *'Parent rendered'* → **colocate state** or use `children`. 2. *'Props changed: onClick / style'* → **stabilize** with `useCallback` / `useMemo` / hoist constant. 3. *'Context changed'* → **memoize Provider value / split Context**. 4. *'Hook changed'* on expensive filter/sort → **`useMemo`**.",
      "No guessing — the Profiler tells you directly."
    ],
    [
      "Fix the hottest culprit, then re-record to verify",
      "Apply **one targeted change at a time** (e.g. wrap `<DeviceRow />` in `memo` + stabilize `onToggle` + remove inline `style={{}}`). Re-record the exact action: verify 499 `<DeviceRow />` bars turn **grey (skipped)** and commit drops dramatically.",
      "Write down the real before/after delta for your PR description."
    ],
    [
      "Know React Profiler's blind spot: jump to Chrome Performance.",
      "React Profiler measures **JS render/commit time inside React only** — it does **NOT** show CSS reflow/layout thrashing, huge image decode, GC pauses, or third-party scripts.",
      "If React commit is `5 ms` yet frame drops `180 ms`, inspect the **Chrome Performance** tab (Main thread + Layout/Paint)."
    ]
  ],
  detail: {
    gives: "Data-driven performance debugging finding exact bottlenecks in 2 minutes instead of scattering cargo-cult `useMemo` everywhere.",
    not: "React Profiler does **not** measure browser **Layout, Paint, Image Decode, or third-party JS** — pair it with Chrome DevTools Performance."
  },
  tables: [
    {
      at: 4,
      title: "Profiler clue → Exact fix",
      head: ["'Why did this render?' message", "Root cause", "Clean fix"],
      rows: [
        ["*Parent component rendered*", "State lifted too high / un-memoized child", "Colocate state / `children` / `React.memo`"],
        ["*Props changed: `onToggle`*", "Fresh inline arrow fn broke `memo`", "`useCallback` (or dispatch)"],
        ["*Props changed: `style` / `meta`*", "Inline object literal `{}` broke `memo`", "Hoist constant or `useMemo`"],
        ["*Context changed*", "Inline Provider `value={{}}` or god-context", "`useMemo` value / split Context"],
        ["Slow *Self time* in `<DeviceList />`", "Sorting/filtering 500–5,000 items every render", "`useMemo` (or virtualise if DOM >1k)"]
      ],
      note: "Always pair **'why rendered'** with **total commit cost** (`500 × 0.3 ms = 150 ms` matters; `1 × 0.1 ms` doesn't)."
    }
  ],
  more: {
    3: {
      how: "See how fast tiny per-row renders compound across a 500-device list:",
      lang: "js",
      code: "const rows = 500, msPerRow = 0.28, frameBudgetMs = 16.6;\nconst totalMs = rows * msPerRow;\nconsole.log(`Total commit: ${totalMs.toFixed(0)}ms (${(totalMs / frameBudgetMs).toFixed(1)}× over 60fps budget!)`);\nconsole.log(`After memo (1 row changed): ${(1 * msPerRow).toFixed(2)}ms`);",
      out: "Total commit: 140ms (8.4× over 60fps budget!)\nAfter memo (1 row changed): 0.28ms",
      see: "`0.28 ms` looks innocent in isolation — **× 500 rows = `140 ms` jank.** After fixing the broken prop, toggling 1 device drops to **`0.28 ms`.**"
    }
  },
  staff: [
    "**Under the hood: inline `.map()` closures defeat `React.memo`.** On `fleet.example/devices`, writing `onToggle={() => toggle(d.id)}` inside `.map()` passes a brand-new function reference to all 500 `<DeviceRow />` cards every render — shallow `Object.is` fails on every row. Instead pass `onToggle={stableToggle}` and `id={d.id}`, letting `<DeviceRow>` invoke `onToggle(id)` internally.",
    "**Trade-off: profiling overhead vs visibility.** `<Profiler id='DeviceList' onRender={cb}>` lets you catch slow commits (`actualDuration > 16`) in staging RUM, but adds minor overhead — keep it scoped to hot subtrees rather than every leaf.",
    "**Failure mode: shipping unverified `memo()`.** Many engineers wrap `<DeviceRow>` in `memo()`, forget one inline `style={{}}` prop, never re-record to verify grey bars, and ship zero gain with extra comparison cost.",
    "**Multiple cascading commits:** one click firing 3–4 back-to-back tall bars in the Profiler timeline usually exposes chained `useEffect(() => setState(...))` calls — collapse them into derived state or event handlers."
  ],
  deeper: {
    titles: [
      "Passing `(stableFn, id)` instead of `() => fn(id)` inside `.map()`",
      "Using `<Profiler onRender>` for regression monitoring",
      "Catching cascading `useEffect` commits in the Profiler timeline",
      "When React Profiler is fast (5 ms) yet the frame is slow (Chrome Performance)"
    ],
    next: ["memo-usememo-usecallback", "what-causes-rerender", "inp-5000-filter-optimization"]
  },
  practice: {
    title: "5-step Profiler routine",
    after: 1,
    points: [
      ["1. Prod profiling build", "Alias `react-dom/profiling`; use 4× CPU throttle."],
      ["2. Record 1 interaction", "Enable *'Record why each component rendered'*."],
      ["3. Fix #1 culprit + re-record", "Confirm 499 rows turned grey and commit fell `< 16 ms`."]
    ]
  },
  senior: {
    layers: {
      title: "Profiler debugging playbook",
      head: ["Step", "Tool / Signal"],
      rows: [
        ["Environment", "Production profiling build + 4× CPU throttle (NOT `vite dev`!)"],
        ["Capture", "React DevTools Profiler + *'Record why each component rendered'*"],
        ["Triage", "**Ranked chart** (Self time) + commit bar count (spot cascading effects)"],
        ["Fix", "Fix `.map()` inline arrows (`onToggle={stable} id={d.id}`), colocate, split Context, `useMemo`"],
        ["Verify", "Re-record: confirm grey bars + **before/after commit ms**; check Chrome Performance for non-React layout/paint"]
      ],
      note: "The golden `.map()` rule: **pass `(id, stableCallback)` down** so every memoized row keeps identical prop refs."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Single commit vs cascading commits", "If clicking 1 button produces **3 tall bars** in the Profiler timeline, look for chained `useEffect` calling `setState`!"]
        ]
      ]
    ],
    measure: [
      "**Report exact delta:** e.g. *'Commit #2: 140 ms (500 rows rendered) → 0.8 ms (1 row rendered, 499 grey)'*."
    ],
    code: {
      lang: "js",
      src: "const before = 140, after = 0.8;\nconsole.log('Speedup:', Math.round(before / after) + 'x faster commit!');",
      see: "`Speedup: 175x faster commit` — concrete proof instead of guessing."
    },
    add: "Senior engineers **never guess before profiling**, use a **prod profiling build**, catch **`.map()` inline arrow closures** breaking `React.memo`, check **multiple cascading commits** (effect chains), verify **grey bars after fixing**, and switch to **Chrome Performance** when layout/paint is the real culprit."
  },
  sources: [
    ["React Docs: `<Profiler>` API", "https://react.dev/reference/react/Profiler"],
    ["React DevTools Profiler Guide", "https://react.dev/learn/react-developer-tools"],
    ["Chrome DevTools: Performance Panel", "https://developer.chrome.com/docs/devtools/performance"]
  ],
  code: `import { memo, useCallback, useMemo, useState } from 'react';

// Memoized row: receives primitive id + STABLE callback (NOT inline () => ...!)
const DeviceRow = memo(function DeviceRow({ id, name, active, onToggle }) {
  return (
    <li>
      <span>{name}</span>
      <button onClick={() => onToggle(id)}>
        {active ? 'Online' : 'Offline'}
      </button>
    </li>
  );
});

export function DeviceList({ devices }) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [query, setQuery] = useState('');

  // 1. Memoize expensive filter/sort so toggling 1 device skips re-sorting!
  const visible = useMemo(
    () => devices.filter((d) => d.name.toLowerCase().includes(query.toLowerCase())),
    [devices, query]
  );

  // 2. Stable handler shared by ALL 500 rows (functional updater -> [] deps!)
  const handleToggle = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter..." />
      <ul>
        {visible.map((d) => (
          <DeviceRow
            key={d.id}
            id={d.id}
            name={d.name}
            active={selectedIds.has(d.id)}
            onToggle={handleToggle} // SAME function ref for all 500 rows!
          />
        ))}
      </ul>
    </div>
  );
}`,
  walk: [
    "Passing **`active={selectedIds.has(d.id)}`** (a primitive boolean) and **`onToggle={handleToggle}`** (same reference) lets `React.memo` skip **499 of 500 rows** when toggling one device.",
    "Moving `() => onToggle(id)` **inside** `DeviceRow` avoids passing a brand-new closure prop from `DeviceList`'s `.map()` loop.",
    "`useMemo` prevents re-filtering all 500 devices when only `selectedIds` changed.",
    "Re-recording in React DevTools Profiler immediately turns 499 `<DeviceRow />` bars **grey**."
  ],
  blocks: {
    main: ["jsx", "Profiler-verified DeviceList (499 rows turn grey!)"],
    intro: "Compare the #1 `.map()` bug that quietly defeats `React.memo` in half of all React codebases:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "The #1 .map() bug caught by React Profiler",
        src: "// BAD: creates 500 brand-new arrow functions every render -> BREAKS React.memo!\n{visible.map((d) => (\n  <DeviceRow key={d.id} device={d} onToggle={() => handleToggle(d.id)} />\n))}\n\n// GOOD: pass primitive props + ONE stable callback!\n{visible.map((d) => (\n  <DeviceRow key={d.id} id={d.id} name={d.name} onToggle={handleToggle} />\n))}",
        notes: [
          "Profiler literally highlights **`Props changed: onToggle`** in yellow on all 500 rows."
        ]
      }
    ]
  },
  demo: {
    read: "Before flipping the fix switch, predict how many rows re-render and whether a 500-device toggle stays inside the `16.6 ms` frame budget.",
    controls: [
      { id: "rows", label: "Devices in list", min: 50, max: 2000, step: 50, value: 500 },
      { id: "fixed", label: "Fixed inline .map() arrow + memo? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const perRow = 0.28;
      const rendered = v.fixed ? 1 : v.rows;
      const total = rendered * perRow;
      return `Toggle 1 device in <b>${v.rows}</b>-row list:<br>
        • Rows rendered: <b>${rendered}</b> (${v.rows - rendered} grey/skipped)<br>
        • Est. commit duration: <b class="${total > 16 ? "is-bad" : "is-good"}">${total.toFixed(1)} ms</b> ${total > 16 ? "(janky — drops frames)" : "(smooth 60 fps)"}`;
    }
  },
  exercises: [
    [
      "Why are `vite dev` Profiler timings misleading?",
      "A dev measures a `45 ms` commit in `vite dev` and spends 2 days optimizing a component that takes `6 ms` in prod. Why?",
      "What does dev mode add?",
      "Dev mode runs **StrictMode double-renders**, extra hook/prop checks, and unminified React code — always confirm bottlenecks in a **production profiling build**."
    ],
    [
      "Diagnose `'Props changed: onToggle'` on 500 rows",
      "Every `<DeviceRow />` is already wrapped in `React.memo`, yet toggling row #1 shows `'Props changed: onToggle'` on all 499 other rows. Fix it.",
      "Look inside `.map()`.",
      "Remove `onToggle={() => handleToggle(d.id)}` from `.map()`. Pass **`id={d.id}` + `onToggle={handleToggle}`** (wrapped in `useCallback` with functional updater)."
    ],
    [
      "React Profiler says `3 ms`, click still freezes `250 ms`",
      "Where do you look next?",
      "What is outside React?",
      "**Chrome DevTools Performance panel**. React doesn't measure CSS layout thrashing, huge image decode, GC pauses, or third-party scripts."
    ]
  ],
  myths: [
    ["Profile in `vite dev` for the most detailed React timings.", "Dev timings are 2–5× inflated by dev checks & StrictMode — use a **production profiling build**."],
    ["Wrapping `<DeviceRow />` in `React.memo` automatically stops `.map()` re-renders.", "Inline `onToggle={() => fn(d.id)}` or `style={{}}` breaks `memo` on every single row."],
    ["React Profiler shows **all** causes of slow clicks/scrolls.", "It only measures React JS render/commit — NOT CSS layout, paint, image decode, or third-party scripts."],
    ["A single commit taking `0.3 ms` per row doesn't matter.", "Times 500 rows = **`150 ms`** — 9× over the 16.6 ms frame budget."],
    ["Only look at the Flamegraph's Total time bar.", "Check **Self time** + **Ranked chart** so you find the actual slow component instead of blaming `<App />`."]
  ],
  mistakes: [
    "Optimizing blindly without recording a before/after baseline in Profiler.",
    "Profiling in dev mode with StrictMode enabled.",
    "Passing `onToggle={() => toggle(d.id)}` inside `.map()` to memoized row components.",
    "Stopping after wrapping `memo()` without re-recording to confirm bars turned grey."
  ],
  say: "On `fleet.example/devices`, I never guess before profiling. I build with `react-dom/profiling` and 4× CPU throttling so dev checks and StrictMode do not skew timings. In React DevTools Profiler I enable 'Record why each component rendered', capture one slow click, and check Ranked Self time. Usually the culprit is state lifted too high, an inline `.map()` arrow breaking `React.memo`, an unstable Context value, or an un-memoized sort. After fixing it — passing `id` and one stable `useCallback` — I re-record to confirm 499 rows turn grey. If React takes 4 ms while clicks still lag, I switch to Chrome Performance.",
  follow: [
    "I also check the top-right commit bar chart for multiple cascading commits from a single click — which usually exposes chained useEffects calling setState back to back.",
    ["Why does `onToggle={() => handleToggle(d.id)}` inside `.map()` break `React.memo`?", "Each render creates a new closure per row, failing shallow `Object.is` equality. Pass `id={d.id}` + `onToggle={handleToggle}` instead."],
    ["Difference between **Self time** and **Total time** in the Flamegraph?", "Total time includes all descendants; Self time measures only that component's own work."],
    ["What does React Profiler miss?", "Browser layout/reflow, paint, image decoding, GC pauses, and third-party non-React scripts — use Chrome DevTools Performance for those."],
    ["Why alias `react-dom/profiling` instead of profiling `vite dev`?", "Dev builds include StrictMode double-renders and dev checks that heavily inflate timings."]
  ],
  check: [
    ["Why should you avoid trusting `vite dev` Profiler timings when diagnosing `fleet.example/devices`?", "Dev builds run StrictMode double-renders and extra checks that inflate timings 2–5× compared to production."],
    ["How would you debug a click on `fleet.example/devices` when React Profiler reports a `4 ms` commit yet the screen freezes for `250 ms`?", "Open Chrome DevTools Performance — the bottleneck is outside React (layout thrash, paint, image decode, GC, or third-party scripts)."]
  ],
  quiz: [
    ["What breaks if you wrap `<DeviceRow />` in `React.memo` but keep `onToggle={() => handleToggle(d.id)}` inside `.map()`?", "Every render allocates 500 fresh arrow functions, so shallow prop comparison fails on every row and `memo` saves nothing."],
    ["When reading the Flamegraph on `fleet.example/devices`, why compare Self time against Total time?", "Total time blames parents like `<App />` for their children's work; Self time isolates the component actually burning CPU."],
    ["What bug is likely when a single device toggle creates 3 back-to-back tall bars in the Profiler commit chart?", "Chained `useEffect` hooks calling `setState`, triggering unnecessary cascading commits."],
    ["Why must you re-record the exact same interaction after shipping a `memo` or `useMemo` fix?", "To verify the previously hot rows actually turned grey (skipped) and total commit duration dropped below `16 ms`."]
  ],
  keys: [
    "**Measure → Diagnose → Fix → Verify** on a **production profiling build** (NOT `vite dev`).",
    "Enable **'Record why each component rendered'**; read **Ranked chart + Self time**.",
    "Fix `.map()` inline arrows (`onToggle={stable}` + `id={d.id}`), colocate, split Context, `useMemo`.",
    "Re-record to confirm **grey bars**; use **Chrome Performance** for non-React layout/paint/3P JS."
  ],
  moreKeys: [
    "Watch the commit bar chart for multiple cascading commits caused by chained `useEffect`s.",
    "Use `<Profiler id onRender>` to log slow commits in automated tests/RUM."
  ],
  rule: "Profile in prod, fix the hottest 'why rendered', re-record for grey bars, then check Chrome Performance.",
  portal: {
    good: [
      "Prod profiling build + Ranked chart + 'Record why each component rendered' (check cascading commits too).",
      "Fix `.map()` inline arrows (`id={d.id} onToggle={stable}`), verify grey bars & `<16 ms` commit."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "devtools"],
      src: "<DeviceRow key={d.id} id={d.id} name={d.name} active={has} onToggle={stableToggle} />\n// NOT: onToggle={() => toggle(d.id)}!"
    }
  }
});
