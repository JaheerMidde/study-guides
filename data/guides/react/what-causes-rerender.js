registerGuide("what-causes-rerender", {
  id: "what-causes-rerender",
  track: "react",
  order: 4,
  level: "Easy",
  title: "What makes a React component re-render (and what does not)",
  concepts: ["react", "rendering", "performance"],
  goal: "You will be able to bust the **#1 React misconception** (*'components re-render whenever props change'*), name the **exact 4 triggers that cause a re-render**, know the **exact things that do NOT trigger one**, and speed up slow trees using **composition (`children`)** before reaching for `React.memo`!",
  expects: "Interviewers ask this specifically to catch the myth *'a child only re-renders if its props change'*. The true rule is simpler and far more important: **when a parent re-renders, ALL its children re-render by default** — even if their props are unchanged (unless wrapped in `React.memo` or passed as unchanged `children`!).",
  ask: [
    "What are the exact reasons a React component re-renders?",
    "If a parent component re-renders and a child receives **no props at all**, does the child re-render?",
    "Does **re-rendering** mean React touches the real DOM every time?",
    "What does **NOT** trigger a re-render (mutating state, refs, changing local variables)?"
  ],
  words: [
    ["Re-render", "React calling your component function **again** to compute the next Virtual DOM tree (does **NOT** mean mutating the real DOM!)."],
    ["Commit (DOM mutation)", "Updating the **real browser DOM** — happens **only** for the tiny parts where the new tree actually differs from the old tree!"],
    ["Parent re-render cascade", "Default React rule: when `<Parent />` re-renders, **every child** inside its JSX re-renders too — even with identical or zero props!"],
    ["`Object.is` bailout", "Calling `setState(sameValue)` (checked with `Object.is`) tells React **nothing changed** — React skips re-rendering!"],
    ["In-place mutation bug", "`arr.push(x); setArr(arr);` passes the **exact same array reference** — `Object.is(arr, arr)` is `true`, so React **bails out and skips rendering**!"],
    ["Context update", "When a `Context.Provider`'s `value` reference changes (`Object.is`), **every** component calling `useContext(Ctx)` re-renders — even inside `React.memo`!"],
    ["External store (`useSyncExternalStore`)", "Subscription hook (used by Zustand, Redux) that triggers re-renders only when the **selected slice** changes."],
    ["`React.memo(Child)`", "Opt-in wrapper telling React: *'skip re-rendering `Child` from parent cascade if its props are shallow-equal!'*"],
    ["`children` composition trick", "If `<Wrapper>` holds state and renders `{children}` passed down from `<App />`, `<App />`'s element references are unchanged — **React skips re-rendering `children` for free!**"],
    ["StrictMode double-render", "Development-only double invocation of component bodies to expose accidental impure side effects (never happens in prod!)."],
    ["State colocation", "Moving fast-changing state into a small leaf component so no heavy siblings sit underneath it."],
    ["Shallow equality", "Comparing top-level prop keys with `Object.is` (`prev.a === next.a`) — fails when inline `{}`, `[]`, or `() => {}` create brand-new refs every render!"]
  ],
  like: [
    "Calling a chef to check the recipe vs repainting the dining room",
    "One metaphor clears up BOTH re-render cascades AND DOM commits.",
    [
      ["Re-render (reading the recipe)", "Parent re-renders and shouts down the hall: *'Hey kids, give me your latest menu description!'* — cheap JS function calls!"],
      ["Real DOM commit (painting)", "If a child returns the exact same `<div>Hello</div>`, React says *'nothing changed'* and **doesn't touch the real DOM at all**!"],
      ["`children` trick", "Holding a **pre-printed poster** handed from upstairs (`props.children`) — even when `<Wrapper>` re-renders, the poster object is identical, so React skips re-checking it!"]
    ]
  ],
  flow: [
    "Trigger 1: **Own state** changed (`useState` / `useReducer`, by `Object.is`)",
    "Trigger 2: **Parent** re-rendered (default cascade to all children!)",
    "Trigger 3: **Context** value it consumes changed (`Object.is`)",
    "Trigger 4: **External store** subscription changed (`useSyncExternalStore`)",
    "Then diff Virtual DOM -> commit **only actual differences** to real DOM"
  ],
  who: ["4 triggers only", "parent cascades!", "refs don't render", "`Object.is` bailout", "`children` skips"],
  read: "React components re-render for **4 reasons only**: own state, **parent re-render**, consumed Context, or external store — **NOT** 'because props changed'!",
  explain: [
    "The single biggest myth in React interviews is *'a component re-renders when its props change'*. **FALSE!** A child with **zero props** re-renders every single time its parent re-renders! Props changing is just a *side effect* of the parent re-rendering (and only matters when checking whether **`React.memo`** can bail out!).",
    "Equally important: **a re-render is NOT a real DOM repaint!** Re-rendering simply calls your JS function to compute a new element tree. If nothing changed in the returned JSX, React commits **zero** real DOM mutations.",
    "Finally, know what **never** triggers a re-render: (1) mutating `ref.current`, (2) mutating state **in place** (`arr.push(1); setArr(arr)` — same reference fails `Object.is`!), (3) reassigning plain local variables, (4) updating a Context that this component does **not** consume — and (5) **passing heavy trees as `children`** into a stateful wrapper (unchanged JSX element references skip re-rendering automatically, with zero `React.memo`!)."
  ],
  steps: [
    [
      "Memorize the exact 4 re-render triggers",
      "1. Own state updates (`useState`/`useReducer` with new `Object.is` value). 2. **Parent component re-renders**. 3. Consumed **Context** `value` changes. 4. Subscribed **external store** changes (Zustand/Redux via `useSyncExternalStore`).",
      "There is **no** 5th trigger — props alone never independently trigger renders!"
    ],
    [
      "Bust the 'props changed' myth immediately",
      "A `<StaticFooter />` receiving **zero props** still re-renders whenever `<App />` calls `setCount(c => c + 1)`!",
      "Props equality is checked *only* when a component is wrapped in **`React.memo`**."
    ],
    [
      "Separate 're-render' from 'DOM commit'",
      "Re-render = calling your JS function (fast!). Commit = mutating the real browser DOM (only changed nodes/attributes!).",
      "A fast component re-rendering 10 times with no DOM changes is usually completely fine — **measure** with Profiler before micro-optimizing!"
    ],
    [
      "Spot what does NOT trigger a re-render",
      "Mutating `ref.current`, mutating an array/object in place (`state.push(x); setState(state)` → `Object.is` returns `true` -> bailout!), changing a plain `let` variable, or passing `setCount(5)` when `count` is already `5`.",
      "Always return **new references** (`[...arr, x]`, `{ ...obj, a: 1 }`) when updating React state!"
    ],
    [
      "Watch Context piercing right through `React.memo`",
      "Even if `<Child />` is wrapped in `React.memo`, if it calls `useContext(ThemeCtx)` and `ThemeCtx`'s value object changes, **`<Child />` WILL re-render!**",
      "Always memoize Context provider values (`useMemo`) and split state vs dispatch contexts."
    ],
    [
      "Use `children` composition (free bailout without `React.memo`!)",
      "Move fast state (like `scrollY` or `isOpen`) into `<ScrollBox>{children}</ScrollBox>` while `<App />` passes `<HeavyGrid />` as `children`.",
      "Because `<HeavyGrid />` was created by `<App />` (which did **not** re-render!), its element reference is identical — React skips re-rendering `<HeavyGrid />` automatically!"
    ]
  ],
  detail: {
    gives: "Accurate React mental model that immediately explains mysterious re-renders, bailouts, in-place mutation bugs, and `children` optimizations.",
    not: "Unnecessary re-renders are **not** automatically a bug — only optimize when the component is actually slow or visibly drops frames (measure first!)."
  },
  tables: [
    {
      at: 4,
      title: "Triggers a re-render vs Does NOT",
      head: ["Action", "Re-renders?", "Why"],
      rows: [
        ["`setCount(c => c + 1)`", "**Yes**", "`Object.is(0, 1)` is `false`"],
        ["`setCount(0)` when `count === 0`", "**No** (bailout)", "`Object.is(0, 0)` is `true`"],
        ["`items.push(x); setItems(items)`", "**No! (bug)**", "Same array reference (`Object.is` is `true`)"],
        ["Parent re-renders (child has 0 props)", "**Yes**", "Default parent cascade (unless `memo`/`children`)"],
        ["`ref.current = 99`", "**No**", "Refs don't notify React"],
        ["`Context` value ref changes (consumer)", "**Yes** (even inside `memo`!)", "Context pierces `React.memo`"]
      ],
      note: "Inline `<Ctx.Provider value={{ user, theme }}>` creates a **new object every render**, re-rendering *every* consumer even if `user` and `theme` didn't change!"
    }
  ],
  more: {
    4: {
      how: "Verify React's `Object.is` bailout check in Node JS:",
      lang: "js",
      code: "const arr = [1, 2];\nconst mutated = arr; mutated.push(3);\nconst copied = [...arr, 4];\nconsole.log('NaN vs NaN:', Object.is(NaN, NaN));\nconsole.log('mutated same ref (bailout!):', Object.is(arr, mutated));\nconsole.log('new array ref (re-renders!):', Object.is(arr, copied));",
      out: "NaN vs NaN: true\nmutated same ref (bailout!): true\nnew array ref (re-renders!): false",
      see: "`Object.is(arr, mutated)` is **`true`** — React assumes nothing changed and skips the re-render completely!"
    }
  },
  staff: [
    "**`children` composition beats `React.memo`:** moving state into a wrapper that accepts `{children}` leaves the caller's element references intact (`prevProps.children === nextProps.children`), giving a free bailout even for heavy un-memoized subtrees!",
    "**React's Compiler (React 19+)** automates memoization for pure components, yet understanding the **4 fundamental triggers** remains essential for debugging Context storms, stale closures, and external stores.",
    "**Wait — why does `setCount(c => c)` sometimes run the parent once more?** On the *very first* bailout after a real render, React may evaluate the component function once to verify nothing changed, then skip all its children (eager bailout vs render-phase bailout — fun bonus fact!).",
    "**Don't forget `Object.is(NaN, NaN)` is `true`** (unlike `===` where `NaN === NaN` is `false`), so setting `NaN` twice safely bails out!"
  ],
  deeper: {
    titles: [
      "The `children` prop composition optimization",
      "Why inline `Context.Provider value={{}}` re-renders every consumer",
      "How `React.memo` shallow equality breaks on inline objects/callbacks",
      "React 19 Compiler & automatic memoization"
    ],
    next: ["props-vs-state", "usestate-vs-useref", "virtual-dom-reconciliation-keys"]
  },
  practice: {
    title: "3-step re-render debugging workflow",
    after: 1,
    points: [
      ["Open React DevTools Profiler", "Enable *'Record why each component rendered'* — it literally tells you which of the 4 triggers fired!"],
      ["Fix structure first", "Colocate state or pass heavy trees as `children` before sprinkling `React.memo`."],
      ["Memoize only measured hot spots", "Pair `React.memo` with stable props (`useMemo`/`useCallback`) where Profiling proves real savings."]
    ]
  },
  senior: {
    layers: {
      title: "The 4 re-render triggers & bailouts",
      head: ["Mechanism", "Result"],
      rows: [
        ["Own `useState`/`useReducer` (new `Object.is`)", "Re-renders component + all children"],
        ["Parent re-render", "Re-renders child **even with zero props**"],
        ["Consumed Context value changes", "Re-renders consumer (**pierces `React.memo`!**)"],
        ["External store selector changes", "Re-renders subscriber (`useSyncExternalStore`)"],
        ["Unchanged `props.children` element ref", "**Skips** re-rendering `children` automatically!"]
      ],
      note: "Re-rendering ≠ real DOM update; React diffs VDOM and commits only changed DOM nodes."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Inline `value={{ a, b }}` on Context", "Always wrap Provider values in `useMemo(() => ({ a, b }), [a, b])` — otherwise every parent render re-renders **every** consumer!"]
        ]
      ]
    ],
    measure: [
      "**Profiler proof:** enable *'Record why each component rendered'* in React DevTools instead of guessing."
    ],
    code: {
      lang: "js",
      src: "const a = { user: 'Ali' }, b = { user: 'Ali' };\nconsole.log('Same content, new ref -> Object.is:', Object.is(a, b));",
      see: "`Same content, new ref -> Object.is: false` — why inline objects break both `React.memo` and Context Providers!"
    },
    add: "Senior engineers immediately dispel the **'props changed' myth**, list the exact **4 triggers + `Object.is`**, explain **re-render vs DOM commit**, note Context **pierces `React.memo`**, and use **colocation + `children` composition** before `React.memo`."
  },
  sources: [
    ["React Docs: Render and Commit", "https://react.dev/learn/render-and-commit"],
    ["React Docs: `Object.is` bailout in `useState`", "https://react.dev/reference/react/useState#bailing-out-of-a-state-update"],
    ["React Docs: `React.memo`", "https://react.dev/reference/react/memo"]
  ],
  code: `import { memo, useState } from 'react';

// 1. Re-renders ONLY when Wrapper's state changes — HeavyChild is SKIPPED via children!
function ScrollShell({ children }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ borderColor: hover ? 'cyan' : 'gray' }}
    >
      <ZeroPropChild />   {/* RE-RENDERS every hover! (parent cascade) */}
      <MemoChild />       {/* SKIPPED! (memo + unchanged props) */}
      {children}          {/* SKIPPED! (created by App, unchanged ref!) */}
    </div>
  );
}

function ZeroPropChild() {
  console.log('ZeroPropChild rendered');
  return <span>Zero props</span>;
}

const MemoChild = memo(function MemoChild() {
  console.log('MemoChild rendered');
  return <span>Memoized</span>;
});

function HeavyChild() {
  console.log('HeavyChild rendered');
  return <span>Heavy subtree</span>;
}

export function App() {
  return (
    <ScrollShell>
      <HeavyChild />
    </ScrollShell>
  );
}`,
  walk: [
    "Hovering `ScrollShell` flips `hover` state -> `ScrollShell` re-renders.",
    "`ZeroPropChild` re-renders **even though it has zero props** (default parent cascade!).",
    "`MemoChild` is skipped because `React.memo` sees identical shallow props.",
    "`HeavyChild` is **also skipped with ZERO `React.memo`** because `<App />` created its JSX element once and passed it as `children`!"
  ],
  blocks: {
    main: ["jsx", "Zero props vs React.memo vs children composition"],
    intro: "Also keep the classic in-place array mutation bug front-of-mind:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Why arr.push() + setArr(arr) never re-renders",
        src: "// BAD: same reference -> Object.is(prev, next) is true -> BAILOUT!\nitems.push(newItem);\nsetItems(items);\n\n// GOOD: brand-new array reference -> React re-renders!\nsetItems((prev) => [...prev, newItem]);",
        notes: [
          "Same applies to objects: always `{ ...prev, name: 'Bob' }`, never `prev.name = 'Bob'; setUser(prev);`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "childType", label: "Child type (0=plain, 1=React.memo, 2=children prop)", min: 0, max: 2, value: 0 },
      { id: "readsCtx", label: "Child consumes changed Context? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.readsCtx) return "Result: <b>RE-RENDERS</b> — consumed Context updates pierce right through <code>React.memo</code> and <code>children</code>!";
      if (v.childType === 0) return "Result: <b>RE-RENDERS</b> — plain child always cascades when its parent re-renders (even with 0 props!).";
      if (v.childType === 1) return "Result: <b>SKIPPED</b> (assuming props are shallow-equal and not inline <code>{}</code> / <code>() => {}</code>!).";
      return "Result: <b>SKIPPED</b> — unchanged <code>children</code> element reference created by an ancestor that did not re-render!";
    }
  },
  exercises: [
    [
      "Zero-prop child test",
      "`<Parent />` holds `count` state and renders `<Logo />` (zero props). When `count` goes `0 → 1`, does `<Logo />` re-render?",
      "Default React rule.",
      "**Yes!** Every child re-renders when its parent re-renders — unless wrapped in `React.memo` or passed as unchanged `children`."
    ],
    [
      "Why didn't `setUser(user)` update the UI?",
      "A dev writes `user.name = 'Maya'; setUser(user);` and nothing updates on screen. Why?",
      "How does React compare state?",
      "`Object.is(prevUser, nextUser)` is **`true`** because it's the exact same object reference — React bails out! Always pass `{ ...user, name: 'Maya' }`."
    ],
    [
      "Does `React.memo` block Context re-renders?",
      "`<Badge />` is wrapped in `React.memo` and calls `useContext(AuthCtx)`. When `AuthCtx` updates, does `<Badge />` re-render?",
      "Context vs props.",
      "**Yes!** `React.memo` only checks **props**; consumed Context updates bypass it completely."
    ]
  ],
  myths: [
    ["A React component only re-renders when its props change.", "False! It re-renders whenever its **parent** re-renders — even with zero props!"],
    ["Every re-render wipes and repaints the real DOM.", "Re-rendering only runs JS to diff the VDOM; React commits **only actual differences** to the real DOM."],
    ["`React.memo` stops re-renders triggered by `useContext`.", "No — `React.memo` guards only against parent prop cascades; Context changes still re-render consumers!"],
    ["`setState(NaN)` when state is already `NaN` loops forever.", "React uses **`Object.is`**, where `Object.is(NaN, NaN)` is **`true`** — it safely bails out!"],
    ["You should wrap every component in `React.memo` just in case.", "Shallow prop checks cost CPU too — fix structure (colocation/`children`) first, memoize only measured hot spots!"]
  ],
  mistakes: [
    "Mutating arrays/objects in place and calling `setState(sameRef)`.",
    "Passing inline `value={{ user, theme }}` to a `Context.Provider`.",
    "Wrapping a component in `React.memo` while passing fresh inline `onClick={() => {}}` props.",
    "Confusing a harmless fast JS re-render with a slow real DOM commit."
  ],
  say: "A React component re-renders for only four reasons: its own state changes according to Object.is, its parent re-renders, a Context it consumes changes value, or an external store it subscribes to updates. A common myth is that children only re-render when props change — actually, a child with zero props still re-renders every time its parent does unless wrapped in React.memo or passed down as an unchanged children prop. Also, re-rendering just calls the component function to diff the Virtual DOM; React only touches the real DOM where output actually changed. Mutating refs, mutating state in place with the same reference, or changing local variables never triggers a re-render.",
  follow: [
    "Before reaching for React.memo everywhere, I fix component structure: colocate fast-changing state down into leaf components and pass heavy subtrees as children so unchanged element references skip re-rendering automatically.",
    ["Does `React.memo` stop a component from re-rendering when its consumed Context changes?", "No — Context updates pierce right through `React.memo`."],
    ["Why does `Object.is(NaN, NaN)` matter in React?", "Unlike `===`, `Object.is(NaN, NaN)` is `true`, so React cleanly bails out instead of re-rendering infinitely."],
    ["How does the `children` pattern skip re-renders without `React.memo`?", "The element passed as `children` was created by an outer ancestor that did *not* re-render, so its object reference is unchanged."],
    ["How do you check why a component re-rendered?", "Use React DevTools Profiler with *'Record why each component rendered'* enabled."]
  ],
  check: [
    ["If a parent re-renders, does a child with **zero props** re-render by default?", "**Yes** — unless wrapped in `React.memo` or passed as unchanged `children`."],
    ["Which equality check does React use for `useState` bailouts?", "`Object.is()`."]
  ],
  quiz: [
    ["Name all 4 triggers that cause a React component to re-render.", "Own state update, parent re-render, consumed Context update, external store (`useSyncExternalStore`) update."],
    ["Why does `items.push(x); setItems(items);` fail to update the screen?", "Same reference → `Object.is(prev, next)` is `true` → React bails out."],
    ["Does `React.memo` prevent re-renders when a consumed Context changes?", "**No** — Context updates still re-render consumers."],
    ["What is the fastest free way to see why a component re-rendered?", "React DevTools Profiler → *'Record why each component rendered'*."]
  ],
  keys: [
    "Only **4 triggers**: own state, **parent re-render**, consumed Context, external store.",
    "Re-rendering calls your JS function; **commit** touches only changed DOM nodes.",
    "Bailouts use **`Object.is()`** — in-place mutations (`push` + same ref) silently bail out!",
    "Use **colocation + `children` composition** before sprinkling `React.memo`."
  ],
  moreKeys: [
    "`Context` updates pierce right through `React.memo` — always memoize Provider values.",
    "Check React DevTools Profiler (*'Record why each component rendered'*) before optimizing."
  ],
  rule: "Parents cascade down, `Object.is` bails out, refs stay silent, and structure beats `React.memo`.",
  portal: {
    good: [
      "4 triggers only: own state, parent re-render (even 0 props!), consumed Context, external store.",
      "`Object.is` bailouts explain why in-place mutations fail; use colocation + `children` before `React.memo`."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "rendering", "performance"],
      src: "<ScrollShell><HeavyChild /></ScrollShell> // HeavyChild skipped via unchanged children ref!"
    }
  }
});
