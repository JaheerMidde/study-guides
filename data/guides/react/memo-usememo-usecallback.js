registerGuide("memo-usememo-usecallback", {
  id: "memo-usememo-usecallback",
  track: "react",
  order: 8,
  level: "Easy",
  title: "React.memo, useMemo and useCallback: what each one does and when it helps",
  concepts: ["react", "performance", "hooks", "memoization"],
  goal: "You will be able to distinguish **`React.memo`**, **`useMemo`**, and **`useCallback`** in one breath, understand **referential equality** (why `useCallback` alone does *nothing* without `React.memo` or effect deps!), spot **useless memoization that hurts performance**, and know **when to skip all three** (composition + React Compiler!).",
  expects: "Interviewers ask this specifically to catch developers who sprinkle `useCallback` everywhere without realizing **it accomplishes nothing unless the consumer checks reference equality** (`React.memo`, `useMemo`, or `useEffect` deps). Also checks whether you **measure before memoizing**.",
  ask: [
    "What is the exact difference between `React.memo`, `useMemo`, and `useCallback`?",
    "Why is wrapping a function in `useCallback` pointless when passed to a **plain un-memoized** child?",
    "When can memoization actually make an app **slower**?",
    "How does the React Compiler change how often you write these manually?"
  ],
  words: [
    ["`React.memo(Comp)`", "**Component wrapper (HOC)** that skips re-rendering `Comp` from a parent cascade if its props are **shallow-equal** (`Object.is`)."],
    ["`useMemo(() => val, deps)`", "**Hook caching a computed value** (like a filtered/sorted list or Context value object) until a dependency changes."],
    ["`useCallback(fn, deps)`", "**Hook caching a function reference** across renders until a dependency changes. Literally shorthand for `useMemo(() => fn, deps)`!"],
    ["Referential equality", "Comparing objects/arrays/functions by **memory address** (`{} !== {}`, `() => {} !== () => {}`) instead of contents."],
    ["Shallow prop comparison", "What `React.memo` runs on every parent render: compares each top-level prop key with `Object.is`."],
    ["Broken memoization", "Wrapping `<Child />` in `React.memo` while passing inline `style={{ color: 'red' }}` or `onClick={() => ...}` — **new ref every render defeats `memo` 100%!**"],
    ["Memoization overhead", "Memory to cache previous value + CPU to compare dependency arrays on every render — wasteful for trivial `a + b` math!"],
    ["Effect-dep stability", "Second real job of `useCallback` / `useMemo`: keeping a function or object reference stable so a downstream **`useEffect([fn])`** doesn't re-run every render!"],
    ["`useMemo` ≠ semantic guarantee", "React docs note `useMemo` is a **performance optimization** — don't rely on it for correctness (React may discard cached values to free memory in future!)."],
    ["Inline DOM handler", "`<button onClick={() => setOpen(true)}>` — native DOM elements don't use `React.memo`, so `useCallback` here gives **zero** win!"],
    ["State colocation / `children`", "Often eliminates slow renders **without** needing `memo`, `useMemo`, or `useCallback` at all."],
    ["React Compiler (React 19)", "Build-time compiler that automatically inserts memoization for pure React components, removing most manual boilerplate!"]
  ],
  like: [
    "Laminating a menu card, caching a math answer, and keeping one business card",
    "This keeps all three crystal clear and impossible to mix up.",
    [
      ["`React.memo` (component)", "A receptionist outside `<HeavyChart />` checking: *'Did the props change? No? Skip running it!'*"],
      ["`useMemo` (value)", "Writing down the answer to *'sort 10,000 products'* on a sticky note so you only re-sort when the list or filter changes!"],
      ["`useCallback` (function)", "Handing out the **exact same business card** (`fn` reference) so the receptionist (`React.memo`) sees *'same card!'* — useless if there's NO receptionist checking!"]
    ]
  ],
  flow: [
    "Is the app actually **slow**? (Measure in Profiler first!)",
    "Fix structure first: **colocate state** or pass **`children`**",
    "Expensive calculation (`>1–2 ms`)? -> **`useMemo`**",
    "Heavy child re-rendering from parent? -> **`React.memo`** + stable props (**`useCallback`** / **`useMemo`**)",
    "Remember: `useCallback` **alone** saves almost nothing!"
  ],
  who: ["`memo`=component", "`useMemo`=value", "`useCallback`=fn ref", "measure first", "Compiler automates"],
  read: "**`React.memo` caches a component, `useMemo` caches a value, `useCallback` caches a function reference** — and `useCallback` only helps when something actually checks **reference equality**!",
  explain: [
    "Beginners often confuse these three because they share the word 'memo'. Keep them razor sharp: **`React.memo`** wraps a **component** (skips re-rendering when props are shallow-equal); **`useMemo`** caches a **computed value** (result of calling a function); **`useCallback`** caches a **function itself** (`useCallback(fn, deps)` is literally equivalent to `useMemo(() => fn, deps)`!).",
    "The #1 mistake is wrapping *every* handler in `useCallback` — especially handlers passed to native `<button onClick={...}>` or un-memoized children! Creating a tiny JS function takes **nanoseconds**; `useCallback` still allocates the closure *every render* **plus** allocates a deps array **plus** runs `Object.is` comparisons — so blind `useCallback` can actually be **slower** and harder to read! It only pays off when passed to **(a) a `React.memo` child**, **(b) a `useEffect` / hook dependency array**, or **(c) a memoized Context Provider value**.",
    "Always **measure first** in React DevTools Profiler, try **colocation / `children` composition** first, and remember that on React 19+ projects adopting the **React Compiler**, most manual `useMemo`/`useCallback`/`memo` boilerplate disappears automatically."
  ],
  steps: [
    [
      "Memorize the 1-line definition of each",
      "`React.memo(C)` = skip component re-render if props shallow-equal. `useMemo(() => v, deps)` = cache computed value `v`. `useCallback(fn, deps)` = cache function reference `fn`.",
      "Bonus insight: `useCallback(fn, deps) === useMemo(() => fn, deps)`!"
    ],
    [
      "Understand referential equality (`{} !== {}`)",
      "In JS, two identical-looking object literals or arrow functions created on two renders are **not `Object.is`-equal**.",
      "That's why passing inline `onClick={() => ...}` or `options={{ a: 1 }}` into a **`React.memo`** child silently **breaks** `React.memo`!"
    ],
    [
      "Spot useless `useCallback` (no equality check!)",
      "Passing `useCallback` to `<button onClick={fn}>` or to a normal un-memoized `<Child onClick={fn} />` saves **zero renders** and adds hook + deps-comparison overhead.",
      "Use `useCallback` ONLY when the consumer checks ref equality (`React.memo`, `useEffect` deps, or Context value)."
    ],
    [
      "Spot useless `useMemo` (cheap math!)",
      "Never wrap `` const full = `${first} ${last}` `` or `const isEmpty = list.length === 0` in `useMemo` — the hook bookkeeping costs more than the string concat!",
      "Reserve `useMemo` for genuinely expensive work (sorting/filtering thousands of items, chart math) OR preserving object identity (`Context.Provider value`)."
    ],
    [
      "Watch the 1 subtle `useMemo` footgun",
      "Calling `useMemo` inside a **slow component** doesn't stop the component from re-rendering — it only skips recomputing *that one value*.",
      "To skip the child component's render entirely, pair `React.memo` on the child with stable props from the parent!"
    ],
    [
      "Know React Compiler's impact",
      "In React 19, the **React Compiler** automatically memoizes values, functions, and JSX subtrees at build time — while still honoring purity rules.",
      "Still important to understand the fundamentals for legacy codebases, third-party hooks, and debugging!"
    ]
  ],
  detail: {
    gives: "Exact clarity on what each API caches, zero cargo-cult memoization, and real measurable wins when paired cleanly.",
    not: "Memoization does **not** guarantee a value stays in cache forever (semantic guarantee), and **`useCallback` alone does NOT prevent child re-renders!**"
  },
  tables: [
    {
      at: 2,
      title: "`React.memo` vs `useMemo` vs `useCallback`",
      head: ["API", "Caches", "Syntax", "When it ACTUALLY helps"],
      rows: [
        ["**`React.memo`**", "Component render output", "`memo(Child)`", "Heavy child whose parent re-renders often with unchanged props"],
        ["**`useMemo`**", "A **computed value**", "`useMemo(() => calc(), [deps])`", "Expensive calc (1,000s of items) OR stable object ref (Context/deps)"],
        ["**`useCallback`**", "A **function reference**", "`useCallback(fn, [deps])`", "Passed to a **`React.memo` child**, **`useEffect` dep**, or Context value"]
      ],
      note: "Wrapping `<Child />` in `React.memo` **without** stabilizing inline `{}`/`() => {}` props does **nothing**!"
    }
  ],
  more: {
    2: {
      how: "Prove why inline objects & functions defeat `React.memo`'s shallow check every render:",
      lang: "js",
      code: "const prevProps = { label: 'Save', style: { color: 'red' }, onClick: () => {} };\nconst nextProps = { label: 'Save', style: { color: 'red' }, onClick: () => {} };\nconst shallowEqual = (a, b) => Object.keys(a).every(k => Object.is(a[k], b[k]));\nconsole.log('shallowEqual:', shallowEqual(prevProps, nextProps));",
      out: "shallowEqual: false",
      see: "Identical text, brand-new object & function references → **`shallowEqual` is `false`**, so `React.memo` re-renders anyway!"
    }
  },
  staff: [
    "**Don't forget dependency costs:** `useMemo(() => a + b, [a, b])` allocates memory, stores a closure, and checks `Object.is` on every render — **negative** ROI!",
    "**Alternative to `React.memo` + `useCallback`:** move fast state down into a leaf component (colocation) OR pass heavy trees as **`children`** — simpler, zero deps arrays, impossible to accidentally break!",
    "**Even simpler for Context:** wrap Provider values in `useMemo(() => ({ user, logout }), [user, logout])` so unrelated parent renders don't storm every consumer.",
    "**Profiling rule of thumb:** profile in **production build** (dev + StrictMode is much slower and misleading!) with React DevTools Profiler."
  ],
  deeper: {
    titles: [
      "Why `useCallback` still allocates the inline function on every render",
      "Debugging broken `React.memo` with React DevTools Profiler",
      "Replacing `React.memo` with colocation & `children` composition",
      "How the React Compiler automates memoization safely"
    ],
    next: ["what-causes-rerender", "react-context-rerenders", "useeffect-deps-cleanup"]
  },
  practice: {
    title: "Quick memoization checklist",
    after: 1,
    points: [
      ["Measured a slow interaction?", "If no → skip manual memoization until you see a real bottleneck."],
      ["Passing `useCallback` to `<button>`?", "Delete it — native DOM buttons don't use `React.memo`!"],
      ["Wrapping `<Child>` in `React.memo`?", "Check **every** object, array, and function prop passed to it!"]
    ]
  },
  senior: {
    layers: {
      title: "Memoization decision matrix",
      head: ["Scenario", "Right tool"],
      rows: [
        ["Trivial math (`a + b`, `arr.length === 0`)", "**None** (plain code is faster!)"],
        ["`<button onClick={() => setX(1)}>`", "**None** (native DOM doesn't shallow-compare)"],
        ["Heavy list filter/sort (`5,000` rows)", "`useMemo`"],
        ["`Context.Provider value={{ a, b }}`", "`useMemo` (prevents consumer storm)"],
        ["Heavy `<Chart>` under fast parent + stable props", "`React.memo` + `useCallback` / `useMemo`"],
        ["Function in `useEffect([fn])`", "`useCallback` (or move inside effect!)"]
      ],
      note: "Always profile in **production mode** — dev mode doubles renders under StrictMode."
    },
    groups: [
      [
        "Non-obvious truth",
        [
          ["Does `useCallback` prevent JS from creating a new function?", "**No!** The inline function expression is *still created* on every render — `useCallback` just **throws the new one away** and returns the cached reference if deps match!"]
        ]
      ]
    ],
    measure: [
      "**Profiler check:** compare commit duration *before* and *after* on a production build with 4× CPU throttling."
    ],
    code: {
      lang: "js",
      src: "const fn1 = () => 1, fn2 = () => 1;\nconsole.log('fn1 === fn2:', Object.is(fn1, fn2));",
      see: "`fn1 === fn2: false` — the entire reason `useCallback` exists!"
    },
    add: "Senior engineers note that **`useCallback` still allocates the closure every render** (just keeps the old ref!), prove it's **useless without a ref-equality consumer**, warn against **memoizing trivial math**, and recommend **colocation/`children` + production Profiling** (plus mentioning React Compiler)."
  },
  sources: [
    ["React Docs: `memo()`", "https://react.dev/reference/react/memo"],
    ["React Docs: `useMemo`", "https://react.dev/reference/react/useMemo"],
    ["React Docs: `useCallback`", "https://react.dev/reference/react/useCallback"]
  ],
  code: `import { memo, useCallback, useMemo, useState } from 'react';

// 1. React.memo: skips re-rendering when props are shallow-equal
const ExpensiveList = memo(function ExpensiveList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item.id)}>{item.name}</button>
        </li>
      ))}
    </ul>
  );
});

export function ProductBrowser({ products }) {
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState('dark'); // unrelated fast state!

  // 2. useMemo: only re-filter when products or query change (NOT on theme toggle!)
  const visible = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())),
    [products, query]
  );

  // 3. useCallback: keeps function identity stable so ExpensiveList's memo HOLDS!
  const handleSelect = useCallback((id) => {
    console.log('Selected:', id);
  }, []);

  return (
    <div className={theme}>
      <button onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}>
        Toggle theme {/* NO useCallback needed on plain <button>! */}
      </button>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {/* All three work together: memo + stable visible + stable handleSelect */}
      <ExpensiveList items={visible} onSelect={handleSelect} />
    </div>
  );
}`,
  walk: [
    "Toggling `theme` re-renders `ProductBrowser`, yet `visible` and `handleSelect` keep their exact previous references.",
    "Because **`ExpensiveList` is wrapped in `memo()`** AND **both** props (`items`, `onSelect`) are referentially stable, React skips re-rendering the entire list!",
    "Notice the plain `<button onClick={() => setTheme(...)}>` does **NOT** wastefully wrap its handler in `useCallback`.",
    "Remove *either* `useMemo` *or* `useCallback` *or* `memo()`, and toggling `theme` suddenly re-renders `ExpensiveList` again!"
  ],
  blocks: {
    main: ["jsx", "memo + useMemo + useCallback working together"],
    intro: "Remember the 1-line mental identity tying `useCallback` directly to `useMemo`:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "useCallback is literally shorthand for useMemo returning a function",
        src: "// These two lines behave identically:\nconst fnA = useCallback((id) => select(id), [select]);\nconst fnB = useMemo(() => (id) => select(id), [select]);",
        notes: [
          "Both still evaluate the outer expression on render; both simply preserve the **previous reference** when `deps` match by `Object.is`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hasMemo", label: "Child wrapped in React.memo? (1=yes, 0=no)", min: 0, max: 1, value: 1 },
      { id: "stableProps", label: "ALL obj/fn props memoized? (1=yes, 0=inline)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (!v.hasMemo) return "Parent re-renders -> <b>Child RE-RENDERS</b> (<code>useCallback</code>/<code>useMemo</code> alone do NOT stop child re-renders!).";
      if (!v.stableProps) return "Parent re-renders -> <b>Child RE-RENDERS</b> (1 inline <code>{}</code> or <code>() => {}</code> prop broke <code>React.memo</code>!).";
      return "<b style='color:#4ade80'>Parent re-renders -> Child SKIPPED!</b> <code>React.memo</code> + stable props held.";
    }
  },
  exercises: [
    [
      "Why didn't `useCallback` help?",
      "`<Parent>` wraps `onClick` in `useCallback` and passes it to plain `<Child onClick={onClick} />` (no `React.memo`). Does `Child` stop re-rendering?",
      "Who checks `onClick` equality?",
      "**No!** Plain `<Child>` re-renders every time `<Parent>` does regardless of prop equality. `useCallback` did nothing here!"
    ],
    [
      "Spot the broken `React.memo`",
      "`const Card = memo(...);` receives `onSave={stableFn}` and `meta={{ count: 1 }}`. Why does `Card` still re-render on every parent update?",
      "Check *every* prop.",
      "`meta={{ count: 1 }}` creates a **new object reference every render**, making `Object.is(prev.meta, next.meta)` return `false`!"
    ],
    [
      "Spot pointless `useMemo`",
      "`const label = useMemo(() => `Hello, ${name}`, [name]);` — good or bad?",
      "Cost of string concat vs hook overhead.",
      "**Bad (premature)** — allocating closures/deps + `Object.is` check costs *more* than concatenating two strings!"
    ]
  ],
  myths: [
    ["`useCallback` stops a child component from re-rendering by itself.", "No! It only preserves the function reference — useless unless the child uses **`React.memo`** (or `useEffect` deps)."],
    ["`useCallback` prevents JavaScript from creating a new function closure on render.", "JS still creates the arrow function expression — `useCallback` simply **discards it** and returns the cached one if deps match."],
    ["Wrapping every variable in `useMemo` makes an app automatically faster.", "Hook memory + deps comparisons add overhead; trivial math is **faster without `useMemo`**."],
    ["`React.memo` does a deep equality comparison of nested objects.", "False — **shallow** top-level `Object.is` comparison only!"],
    ["`useMemo` guarantees a value will never be recomputed while deps match.", "React treats `useMemo` as a performance hint, **not** a semantic guarantee."]
  ],
  mistakes: [
    "Using `useCallback` on `<button onClick={...}>` or un-memoized child components.",
    "Wrapping a component in `React.memo` while passing inline `style={{}}` or `options={{}}`.",
    "Memoizing trivial expressions like `a + b` or template strings.",
    "Profiling in dev mode with StrictMode instead of production builds."
  ],
  say: "React.memo wraps a component to skip re-rendering when its props are shallow-equal by Object.is. useMemo caches a computed value until its dependencies change, and useCallback caches a function reference — it is literally shorthand for useMemo returning a function. The big trap is that useCallback alone does nothing: JS still allocates the closure on render, and it only pays off when a consumer actually checks reference equality — like a React.memo child, a useEffect dependency array, or a memoized Context value. Because memoization has memory and comparison overhead, I fix structure first with colocation and children composition, profile in a production build, and memoize only real bottlenecks — noting React Compiler automates most of this in newer apps.",
  follow: [
    "One subtle detail: passing a single inline object like style={{ padding: 8 }} completely defeats React.memo even if every other callback is wrapped in useCallback, because shallow comparison fails on that one prop.",
    ["Why is `useCallback` on a native `<button onClick={...}>` wasted?", "Native DOM buttons don't use `React.memo`, so reference stability prevents zero re-renders."],
    ["What's the difference between `useMemo` and `useCallback`?", "`useMemo` calls the function and caches its **return value**; `useCallback` caches the **function itself**."],
    ["Does `React.memo` compare nested objects deeply?", "No — shallow top-level `Object.is` comparison only (unless you pass a custom comparator)."],
    ["How does the React Compiler change this?", "It automatically memoizes pure components, values and callbacks at build time, removing most manual boilerplate."]
  ],
  check: [
    ["Which caches a **computed value**, which caches a **function**, and which wraps a **component**?", "`useMemo` (value), `useCallback` (function), `React.memo` (component)."],
    ["Does `useCallback` alone prevent an un-memoized child from re-rendering?", "**No** — the child must be wrapped in `React.memo`."]
  ],
  quiz: [
    ["What 1-line `useMemo` expression is equivalent to `useCallback(fn, deps)`?", "`useMemo(() => fn, deps)`."],
    ["What kind of prop equality check does `React.memo` run by default?", "**Shallow** top-level `Object.is` comparison."],
    ["Why can wrapping trivial math like `a + b` in `useMemo` hurt performance?", "Allocation + deps array + `Object.is` comparison cost more than `a + b` itself."],
    ["When should you profile React re-renders for accurate timings?", "In a **production build** (not dev + StrictMode)."]
  ],
  keys: [
    "**`React.memo`** = component; **`useMemo`** = computed value; **`useCallback`** = function ref.",
    "`useCallback` is **useless alone** — needs **`React.memo`**, **`useEffect` deps**, or **Context value**.",
    "One inline **`{}`** or **`() => {}`** prop breaks `React.memo`'s shallow check completely!",
    "Measure in **production Profiler** first; try **colocation / `children`** before manual memo."
  ],
  moreKeys: [
    "`useCallback(fn, deps)` still allocates the inline fn expression on render — it just returns the old ref.",
    "React Compiler (React 19+) automates most manual memoization for pure components."
  ],
  rule: "Memoize only measured bottlenecks — and remember `useCallback` does nothing without a ref-equality consumer.",
  portal: {
    good: [
      "`React.memo` = component, `useMemo` = value, `useCallback` = function ref (needs ref-equality consumer!).",
      "One inline `{}`/`() => {}` breaks `React.memo`; measure in prod Profiler and try colocation/`children` first."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "hooks"],
      src: "const visible = useMemo(() => filter(products, q), [products, q]);\nconst onSelect = useCallback((id) => pick(id), [pick]);"
    }
  }
});
