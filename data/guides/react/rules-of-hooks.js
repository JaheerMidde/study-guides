registerGuide("rules-of-hooks", {
  id: "rules-of-hooks",
  track: "react",
  order: 11,
  level: "Medium",
  title: "What are the rules of hooks, and why?",
  concepts: ["react", "hooks", "internals", "fiber"],
  goal: "You will understand both Rules of Hooks (top-level only, and React functions or custom hooks only), the internal Fiber linked-list reason React enforces them, what breaks when a hook sits inside an `if` or loop, and why React 19's `use()` is the one intentional exception. The running example is a member profile card at `club.example/profile`.",
  verified: "2026-12-20",
  expects: "This is a React internals filter. A weak answer only recites 'don't put hooks in ifs' from memory. A strong candidate draws the Fiber `memoizedState` linked list walked by call order, explains why call order beats string keys (no collisions across composed custom hooks), spots early-return and `&&` traps, and notes React 19's `use()` exception.",
  ask: [
    "What are the two Rules of Hooks?",
    "**Why** can't you call `useState` or `useEffect` inside an `if` statement, loop, or after an early `return`?",
    "How does React know which `useState` value belongs to which variable without string names?",
    "What is special about React 19's `use()` API?"
  ],
  words: [
    ["Rule 1: Top level only", "Call Hooks **at the top level** of your component — never inside `if`, `for`, `switch`, nested functions, or after an early `return`."],
    ["Rule 2: React functions only", "Call Hooks only from **React function components** or **custom Hooks (`use*`)** — never from plain JS helpers or event handlers."],
    ["Call-order indexing (Fiber list)", "React stores a component's hooks as a **linked list (`memoizedState`)** indexed purely by the **order** they are called on each render — **not** by variable name."],
    ["Slot shift bug", "If Hook #2 (`useEffect` or `useState`) is skipped on render 2, Hook #3 slides into **slot #2** and reads completely wrong state or crashes."],
    ["Early return trap", "`if (!user) return null; const [x, setX] = useState(0);` — violates Rule 1. Always put **all hooks above** early returns."],
    ["Custom hook (`use*`)", "A reusable JS function starting with `use` that calls built-in Hooks — shares **logic**, NOT **state** (each caller gets its own independent hook slots)."],
    ["`eslint-plugin-react-hooks`", "Static linter catching conditional/loop hook calls and missing effect dependencies at edit time."],
    ["`memoizedState`", "Field on each React Fiber node pointing to the **first** hook node; each node has a `.next` pointer to the next hook."],
    ["Invariant error", "`Rendered more hooks than during the previous render` / `Rendered fewer hooks than expected` — React's loud runtime crash when slot counts mismatch."],
    ["State isolation across callers", "Two components both calling `useCounter()` get completely separate Fiber nodes and separate hook linked lists."],
    ["`use()` (React 19)", "The **one** React API allowed **inside `if` blocks and loops** (for reading Promises and Context) — technically *not* a classic Hook."],
    ["Hook extraction fix", "To run a hook conditionally, **always call the hook** and put the `if` **inside** it (e.g. `useEffect(() => { if (!enabled) return; ... }, [enabled])`) or mount/unmount a child component conditionally."]
  ],
  like: [
    "Reading mail out of numbered mailboxes with NO names written on them",
    "You will never forget *why* hook order matters after seeing this.",
    [
      ["Fiber linked list", "Mailbox #1 holds `name`, Mailbox #2 holds `email`, Mailbox #3 holds `theme` — **no labels**, just positions `1 → 2 → 3`."],
      ["Putting `useState(email)` inside `if (showEmail)`", "On render 2, `showEmail` flips `false` — React **skips Mailbox #2**, reads Mailbox #2 (`email`) into **`theme`**, and everything explodes."],
      ["Calling hooks at the top level", "Always walk down the exact same row `1 → 2 → 3` every single time."]
    ]
  ],
  flow: [
    "Render 1 calls: Hook 1 -> Hook 2 -> Hook 3",
    "Fiber builds linked list: `slot1 -> slot2 -> slot3` (no names)",
    "Render 2 MUST walk exact same order: `slot1 -> slot2 -> slot3`",
    "Skip Hook 2 in an `if`? Hook 3 lands in **`slot2` -> corruption/crash.**",
    "Fix: put `if` **inside** Hook, OR render `<Child />` conditionally"
  ],
  who: ["call-order list", "no `if`/loop", "hooks before return", "shared logic only", "`use()` exception"],
  read: "React identifies hooks **purely by call order** inside a Fiber linked list — never by variable name — so every render must call the **exact same hooks in the exact same order**.",
  explain: [
    "React has **two Rules of Hooks**: (1) **Only call Hooks at the top level** — never inside conditions (`if`), loops (`for`), nested functions, `try/catch`, or after an early `return`; (2) **Only call Hooks from React function components or custom Hooks (`use*`)** — never from normal JS utility functions, class components, or event handlers.",
    "**Why?** Because `useState('Alice')` doesn't receive a string key like `'name'`. Internally, each component's **Fiber node** keeps a linked list of hook objects (`memoizedState → next → next`). On render 1, Hook call #1 creates node 1, Hook call #2 creates node 2, and Hook call #3 creates node 3. On render 2, React simply walks the linked list pointer forward one step per hook call. If an `if` skips call #2, **call #3 accidentally reads node #2's state**, corrupting everything and throwing `'Rendered fewer hooks than during the previous render'`.",
    "To make behavior conditional, **keep the hook unconditional** and move the `if` **inside** the hook (`useEffect(() => { if (!active) return; ... }, [active])`), OR **conditionally render a child component** (`{isOpen && <Modal />}`) whose own hooks mount/unmount cleanly."
  ],
  steps: [
    [
      "State both Rules of Hooks verbatim",
      "Rule 1: Top level only (no loops, conditions, nested functions, or code *after* an early `return`). Rule 2: React function components & custom `use*` hooks only.",
      "Backed by `eslint-plugin-react-hooks` (`rules-of-hooks`)."
    ],
    [
      "Explain React's internal linked-list storage",
      "Each Fiber stores `fiber.memoizedState`, pointing to Hook 1 → Hook 2 → Hook 3. React relies on **identical call order** on every render to line up each call with its saved state/effect.",
      "Remember: JavaScript variables (`const [name] = useState()`) are invisible to React at runtime — it only sees the sequence of calls."
    ],
    [
      "Trace the exact `if (cond)` shift bug",
      "Render 1 (`isVip = true`): `useState('Alice')` → Slot 0, `useState('GOLD')` → Slot 1, `useState(true)` → Slot 2. Render 2 (`isVip = false`): `useState('Alice')` → Slot 0, skips `vipTier`, next `useState(true)` **reads Slot 1 (`'GOLD'`).**",
      "Instant corrupted state + runtime error when slot count doesn't match."
    ],
    [
      "Spot the sneaky early-return bug",
      "`if (!data) return <Spinner />; const [tab, setTab] = useState('info');` — when `data` arrives, render 2 suddenly calls **1 more hook** than render 1 and crashes.",
      "Always place **all** hooks at the very top of the component, above every `if (...) return`."
    ],
    [
      "Know the 2 clean ways to do conditional hook logic",
      "Option A: put the condition **inside** the hook (`useEffect(() => { if (!open) return; ... }, [open])`). Option B: move the hooks into `<SubComponent />` and render **`{open && <SubComponent />}`**.",
      "Bonus: Option B also automatically cleans up and resets the subcomponent's state when `open` toggles."
    ],
    [
      "Highlight React 19's `use()` exception",
      "Unlike `useState`/`useEffect`, React 19's **`use(promiseOrContext)`** *can* be called inside `if` statements and loops — because React tracks its read differently without adding positional state slots.",
      "Still enforce Rules of Hooks on every classic Hook (`useState`, `useEffect`, `useRef`, `useMemo`, etc.)."
    ]
  ],
  detail: {
    gives: "Rock-solid grasp of React's hook architecture so you never hit slot-mismatch crashes or misunderstand custom hook isolation.",
    not: "Custom hooks do **not** share state across components — two components calling `useForm()` each get **completely independent** Fiber hook lists."
  },
  tables: [
    {
      at: 3,
      title: "How skipping Hook #2 shifts every slot after it",
      head: ["Call order", "Render 1 (`show = true`)", "Render 2 (`show = false` — BUG)"],
      rows: [
        ["Slot 0", "`useState('Alice')` → `'Alice'`", "`useState('Alice')` → `'Alice'`"],
        ["Slot 1", "`useState('VIP')` → `'VIP'`", "**Skipped -> `useState(false)` reads `'VIP'`.**"],
        ["Slot 2", "`useState(false)` → `false`", "**Missing -> React throws invariant crash.**"]
      ],
      note: "The exact error: **`Error: Rendered fewer hooks than during the previous render.`**"
    }
  ],
  more: {
    2: {
      how: "Simulate React's cursor-based hook slots in 12 lines of plain Node JS:",
      lang: "js",
      code: "const slots = [];\nlet cursor = 0;\nfunction fakeUseState(init) {\n  const i = cursor++;\n  if (!(i in slots)) slots[i] = init;\n  return slots[i];\n}\n// Render 1 (all 3 hooks run)\ncursor = 0;\nconsole.log('R1:', fakeUseState('Alice'), fakeUseState('VIP'), fakeUseState(true));\n// Render 2 (middle hook skipped in an if!)\ncursor = 0;\nconsole.log('R2 (BUG!):', fakeUseState('Alice'), /* skipped! */ fakeUseState(true));",
      out: "R1: Alice VIP true\nR2 (BUG!): Alice VIP",
      see: "Slot 2 (`true`) accidentally read Slot 1 (`'VIP'`). That 8-line simulation IS how React's hook cursor model works."
    }
  },
  staff: [
    "**Trade-off: why call order beats string keys.** Using `useState('name')` would cause silent collisions whenever two custom hooks in `club.example/profile` both pick `'count'` or `'value'`. Positional slots guarantee zero naming collisions and let custom hooks compose safely — the cost is keeping call order identical on every render.",
    "**Loop failure mode:** calling `useEffect` inside a `for` loop works only until `items.length` changes on a later render, immediately crashing React. Extract `<ItemRow key={item.id} />` so each row owns its own Fiber hook list.",
    "**Implicit `&&` trap:** `isReady && useFetch(url)` is an `if` statement in disguise and corrupts the exact same linked list.",
    "**Under the hood with React 19 and ESLint:** `eslint-plugin-react-hooks` enforces the `use` prefix so it can statically verify both rules, while React 19's `use(promiseOrContext)` avoids positional state slots and is therefore safe inside conditionals and loops."
  ],
  deeper: {
    titles: [
      "Why call-order beats string keys (custom-hook collision safety)",
      "How Fiber `memoizedState` linked lists store hook nodes",
      "The `&&` / ternary short-circuit hook trap",
      "React 19 `use()` vs classic Hooks"
    ],
    next: ["useeffect-deps-cleanup", "usestate-vs-useref", "stale-closure-countdown"]
  },
  practice: {
    title: "Quick Rules-of-Hooks PR scan",
    after: 1,
    points: [
      ["All hooks above early returns?", "Scan from top line down — zero `if (...) return` before any `use*`."],
      ["No hooks inside `if`, `for`, `&&`, `?:` or callbacks?", "Move condition inside the hook or into a child component."],
      ["Custom hooks named `useSomething`?", "Required for ESLint static checking and team readability."]
    ]
  },
  senior: {
    layers: {
      title: "Why React chose call-order hooks",
      head: ["Alternative", "Trade-off"],
      rows: [
        ["String keys (`useState('count')`)", "Risk of silent name collisions when composing 2 custom hooks"],
        ["Decorators / mixins / classes", "Hard to share stateful logic, `this` confusion, wrapper hell"],
        ["**Positional linked list (`memoizedState`)**", "Zero name collisions, composable custom hooks — only requires stable call order."],
        ["**React 19 `use()`**", "Special read primitive allowed inside `if`/loops (no positional state slot)"]
      ],
      note: "Understanding *why* (not just reciting the rule) instantly elevates a Medium answer to Senior."
    },
    groups: [
      [
        "Non-obvious bug",
        [
          ["Short-circuit `cond && useHook()`", "Just as illegal as `if (cond) useHook()` — always run the hook unconditionally and pass `enabled: cond` inside."]
        ]
      ]
    ],
    measure: [
      "**Enforcement:** turn on `eslint-plugin-react-hooks` (`recommended`) so Rule 1 & Rule 2 violations fail CI immediately."
    ],
    code: {
      lang: "js",
      src: "const r1 = ['useState(name)', 'useState(vip)', 'useEffect(sync)'];\nconst r2 = ['useState(name)', 'useEffect(sync)'];\nconsole.log('Slots match?', r1.length === r2.length && r1.every((h, i) => h === r2[i]));",
      see: "`Slots match? false` — mismatched hook sequence causes state corruption or invariant crash."
    },
    add: "Senior engineers explain **why call order beats string keys** (zero custom-hook collisions), simulate the **Fiber `memoizedState` linked list**, catch **early-return & `&&` short-circuit traps**, confirm **custom hooks share logic not state**, and note **React 19's `use()` exception**."
  },
  sources: [
    ["React Docs: Rules of Hooks", "https://react.dev/reference/rules/rules-of-hooks"],
    ["React Docs: Reusing Logic with Custom Hooks", "https://react.dev/learn/reusing-logic-with-custom-hooks"],
    ["React Docs: `use()` API (Conditional Reads)", "https://react.dev/reference/react/use"]
  ],
  code: `import { useEffect, useState } from 'react';

// BAD: early return BEFORE a hook -> crashes when user loads!
export function BrokenProfile({ user }) {
  if (!user) return <p>Loading...</p>;
  // const [tab, setTab] = useState('bio'); // CRASH: more hooks than prev render!
  return <h2>{user.name}</h2>;
}

// GOOD: ALL hooks unconditionally at the top, ABOVE every early return!
export function SafeProfile({ user, autoRefresh }) {
  const [tab, setTab] = useState('bio');

  // Condition goes INSIDE the hook, NEVER around it!
  useEffect(() => {
    if (!user || !autoRefresh) return;
    const id = setInterval(() => console.log('refresh', user.id), 30000);
    return () => clearInterval(id);
  }, [user, autoRefresh]);

  if (!user) return <p>Loading...</p>;
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Active tab: {tab}</p>
      <button onClick={() => setTab('settings')}>Settings</button>
    </div>
  );
}`,
  walk: [
    "`useState('bio')` and `useEffect(...)` sit unconditionally at the **very top** — above `if (!user) return`.",
    "Instead of wrapping `useEffect` in `if (autoRefresh)`, we run `useEffect` every time and guard **inside** it (`if (!user || !autoRefresh) return;`).",
    "When `user` transitions `null → { id: 1, name: 'Ali' }`, React sees the **exact same 2 hook slots in the exact same order**.",
    "Each `<SafeProfile />` instance gets its own separate Fiber linked list — zero cross-component state sharing."
  ],
  blocks: {
    main: ["jsx", "Hooks above early returns + condition inside hook"],
    intro: "Compare the two clean ways to make hook logic conditional (Option A vs Option B):",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Option B: extract into a conditionally rendered child component",
        src: "function Parent({ isOpen }) {\n  // Child mounts/unmounts cleanly — its own hooks stay 100% top-level!\n  return isOpen ? <LivePanel /> : null;\n}\nfunction LivePanel() {\n  const [seconds, setSeconds] = useState(0);\n  useEffect(() => { /* timer */ }, []);\n  return <span>{seconds}s</span>;\n}",
        notes: [
          "Extracting `<LivePanel />` gives clean automatic teardown and resets `seconds` every time `isOpen` flips."
        ]
      }
    ]
  },
  demo: {
    read: "Before flipping the toggle, predict which slot `effect` lands in when Hook #2 is skipped on render 2 of `club.example/profile`.",
    controls: [
      { id: "skipMiddle", label: "Skip Hook #2 in an if()? (1=yes/bug, 0=no/safe)", min: 0, max: 1, value: 1 }
    ],
    run: v => v.skipMiddle
      ? `<b class="is-bad">SLOT SHIFT BUG.</b> Render 1: <code>[0: 'Alice', 1: 'VIP', 2: effect]</code><br>Render 2: <code>[0: 'Alice', 1: effect (WRONG SLOT)]</code> → <b>crashes: Rendered fewer hooks than expected.</b>`
      : `<b class="is-good">SAFE.</b> Render 1 & 2 both call <code>[0: name, 1: vip, 2: effect]</code> — every slot aligns.`
  },
  exercises: [
    [
      "Spot the hidden Rule 1 violation",
      "`function View({ id }) { const data = id ? useFetch(id) : null; return <div>{data}</div>; }` — why is this illegal?",
      "Ternary around a hook.",
      "When `id` changes from `null` to `'42'`, `useFetch` runs extra hooks that weren't called on render 1 → crash. Call `useFetch(id)` unconditionally and skip fetching inside when `!id`."
    ],
    [
      "Why didn't React identify hooks by variable name?",
      "Why does React use call order instead of `useState('count')`?",
      "Think about composing custom hooks.",
      "Two different custom hooks could easily both pick `'count'` or `'value'` and silently collide. Positional slots prevent naming conflicts completely."
    ],
    [
      "Do two components calling `useCounter()` share state?",
      "`<Header />` and `<Footer />` both call `const { count, inc } = useCounter();`. When Header clicks `inc()`, does Footer's count change?",
      "Logic reuse vs state sharing.",
      "**No.** Custom hooks share **stateful logic**, NOT state — each component instance has its own Fiber node and independent hook linked list."
    ]
  ],
  myths: [
    ["Calling a hook inside an `if` is fine if you catch the error.", "No — it shifts the Fiber linked list and silently corrupts every hook slot after it."],
    ["Two components calling the same custom hook share the same state.", "False — they share the **logic only**; each component gets its own isolated hook slots."],
    ["Putting hooks *after* `if (loading) return <Spinner />` is safe.", "It breaks Rule 1 the instant `loading` flips from `true` to `false`."],
    ["React's `useState` reads your JS variable name at runtime.", "JS variable names aren't passed to `useState` — React tracks hooks purely by **call order**."],
    ["Not a single React API can ever be called inside an `if` block.", "React 19's **`use()`** (for Promises and Context) is intentionally allowed inside `if` blocks and loops."]
  ],
  mistakes: [
    "Placing an early `if (!user) return null;` above a `useState` or `useEffect`.",
    "Short-circuiting a hook via `enabled && useMyHook()`.",
    "Calling a hook inside a `.map()` loop instead of extracting a child component.",
    "Naming a custom hook without the `use` prefix (disables ESLint protection)."
  ],
  say: "The two Rules of Hooks are: call hooks only at the top level — never inside conditions, loops, or after an early return — and only from React functions or custom `use*` hooks. On `club.example/profile`, React has no variable names at runtime; each Fiber stores hooks as a linked list walked purely by call order. Skipping one hook shifts every later hook into the wrong slot, corrupting state or throwing a hook-count error. Call order avoids name collisions between custom hooks (which share logic, not state). To run logic conditionally, I move the `if` inside the hook or render a child component — with React 19's `use()` as the one API allowed inside conditionals.",
  follow: [
    "I always keep eslint-plugin-react-hooks enabled in CI so early-return or short-circuit hook bugs like enabled && useQuery() get caught immediately before review.",
    ["Why do custom hooks share logic rather than state?", "Every component calling the custom hook gets its own Fiber node and its own separate hook linked list."],
    ["How do you run a `useEffect` conditionally without breaking Rule 1?", "Call `useEffect` unconditionally and put `if (!shouldRun) return;` inside the callback (or render a child component conditionally)."],
    ["Why can't you call `useState` inside a `.map()` loop?", "If the array length changes between renders, the number of hook calls changes — extract a `<Row key={id} />` child component instead."],
    ["What is the React 19 exception allowed inside `if` and loops?", "`use(promiseOrContext)`."]
  ],
  check: [
    ["What breaks on `club.example/profile` if you put `useState('bio')` after `if (!user) return <p>Loading...</p>`?", "When `user` finishes loading, render 2 calls more hooks than render 1 and React crashes with a hook-order invariant error."],
    ["If `<Header />` and `<Footer />` both call `useCounter()`, why does clicking Header not change Footer?", "Custom hooks share stateful logic, not state — each component instance owns a separate Fiber node and independent hook linked list."]
  ],
  quiz: [
    ["Why did React pick call-order linked lists instead of string keys like `useState('count')`?", "Two custom hooks composed in the same component could silently collide on the same string key; positional slots prevent collisions."],
    ["What breaks when you write `isReady && useFetch(url)` instead of passing `null` into `useFetch`?", "Short-circuit `&&` acts as a conditional branch; flipping `isReady` shifts hook slots and crashes React."],
    ["How should you fix a component that calls `useEffect` inside a `.map()` loop over dynamic items?", "Extract an `<ItemRow key={item.id} />` child component so each item owns its own top-level hook list."],
    ["When is it safe to call React 19's `use()` inside an `if` block, unlike `useState`?", "`use()` reads a Promise or Context without allocating a positional state slot (though it still cannot be wrapped in `try/catch`)."]
  ],
  keys: [
    "**Rule 1:** Top level only (no `if`, loops, `&&`, or after early `return`). **Rule 2:** React components & `use*` hooks only.",
    "React stores hooks in a **Fiber linked list walked strictly by call order** (zero name collisions).",
    "Custom hooks share **logic, NOT state** — each caller gets isolated slots.",
    "Put conditions **inside** hooks or extract `<Child />`; React 19's **`use()`** is the lone exception."
  ],
  moreKeys: [
    "Always start custom hooks with `use` so `eslint-plugin-react-hooks` checks them.",
    "Early returns always go **after** all hook calls."
  ],
  rule: "Same hooks, same order, every render — put `if` inside the hook or around a child component.",
  portal: {
    good: [
      "Top-level only + React/custom-hook functions only: Fiber stores hooks by **call order** (no names).",
      "Put `if` inside hooks (or around `<Child />`); custom hooks share logic, not state; `use()` is the React 19 exception."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "internals"],
      src: "useEffect(() => {\n  if (!enabled) return; // condition INSIDE hook, never around it!\n  start();\n}, [enabled]);"
    }
  }
});
