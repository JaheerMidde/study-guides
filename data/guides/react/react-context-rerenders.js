registerGuide("react-context-rerenders", {
  id: "react-context-rerenders",
  track: "react",
  order: 9,
  level: "Easy",
  title: "React Context: what it is for, and why every consumer re-renders",
  concepts: ["react", "context", "state", "performance"],
  goal: "You will know **what React Context is built for** (dependency injection / avoiding deep prop drilling for *low-frequency* shared data), **why every single consumer re-renders on any change** (even if it reads only *one* field and uses `React.memo`!), and the **4 clean fixes** (memoize Provider value, split contexts, split state vs dispatch, or switch to Zustand/selectors!).",
  expects: "Interviewers ask this to test if you confuse **Context** (a *transport* mechanism) with a **fine-grained state manager** (like Zustand/Redux Toolkit). Expect follow-ups on **`value={{ user, theme }}`**, **piercing `React.memo`**, **splitting state & dispatch contexts**, and **when to upgrade to an external store**.",
  ask: [
    "What is React Context designed for — and what is it **not** designed for?",
    "Why does **every** component calling `useContext(AppContext)` re-render even when the field it reads didn't change?",
    "Does wrapping a Context consumer in `React.memo` stop it from re-rendering?",
    "Give 3 practical ways to fix Context re-render storms."
  ],
  words: [
    ["React Context", "Built-in **value-broadcasting pipe** letting a parent share data (`theme`, `auth`, `locale`, `router`) deep down the tree without prop drilling."],
    ["Provider (`<Ctx value={...}>`)", "Supplies the value for its entire subtree. Note: in **React 19**, `<Ctx value={...}>` works directly without `.Provider`!"],
    ["Consumer (`useContext(Ctx)`)", "Reads the nearest ancestor Provider's value — and **subscribes to ALL updates** of that single `value` reference!"],
    ["No built-in selectors", "React Context cannot subscribe to *just* `ctx.theme` — if `ctx.user` changes and creates a new `{ user, theme }` object, **theme-only consumers re-render too!**"],
    ["Inline Provider value bug", "`<Ctx value={{ user, theme }}>` creates a **brand-new object** on every parent render — re-rendering **every** consumer even when neither changed!"],
    ["Context pierces `React.memo`", "`React.memo` only blocks parent prop cascades; a changed `useContext` value **always** re-renders the consumer!"],
    ["Splitting contexts", "Separating fast-changing data (`CartContext`) from slow data (`ThemeContext`, `AuthContext`)."],
    ["State + Dispatch split", "Putting `state` in one Context and stable `dispatch` in a second Context so button-only components stop re-rendering on state changes!"],
    ["External store (Zustand / RTK)", "State library using `useSyncExternalStore` + **selectors** (`useStore(s => s.count)`) so components re-render *only* when their chosen slice changes."],
    ["Default context value", "Fallback passed to `createContext(default)` — used **only** when a component renders *outside* any matching Provider!"],
    ["Prop drilling", "Threading props through 4–6 intermediate components that don't use them — the exact pain Context eliminates."],
    ["`children` composition", "Often solves prop drilling for 1–2 slots without needing Context at all!"]
  ],
  like: [
    "A school PA loudspeaker vs private text messages",
    "This instantly explains why every Context consumer wakes up!",
    [
      ["React Context (PA loudspeaker)", "Announces *one combined bulletin* (`{ user, theme, count }`) to **every classroom tuned to that channel** — even rooms that only cared about the lunch menu!"],
      ["Splitting contexts", "Putting `Theme` on Channel 1, `User` on Channel 2, and `Count` on Channel 3 so announcements stay focused."],
      ["Zustand / Redux (selectors)", "Direct text messages — only classrooms subscribed to `count` get buzzed when `count` changes!"]
    ]
  ],
  flow: [
    "Provider computes `value` reference",
    "Compare `Object.is(prevValue, nextValue)`",
    "Changed? -> **EVERY** `useContext(Ctx)` consumer re-renders (even inside `memo`!)",
    "Fix 1: **`useMemo`** Provider value (stop accidental new `{}`!)",
    "Fix 2: **Split contexts** (or state vs dispatch) -> Fix 3: **Zustand/RTK** for high-freq state"
  ],
  who: ["transport, not store", "no selectors", "pierces `memo`", "split contexts", "memoize `value`"],
  read: "Context is a **dependency-injection pipe, not a selector store**: any `Object.is` change in `value` re-renders **every** consumer (even inside `React.memo`).",
  explain: [
    "**React Context is NOT a state-management optimization tool** — it is a *transport* tool (dependency injection) that avoids threading props through intermediate components. It shines for **low-frequency global values**: current theme, locale/i18n, authenticated user, router context, or feature flags.",
    "Why does **every** consumer re-render when you put `{ user, theme, cart }` inside one `AppContext`? Because Context tracks **one single `value` reference** with `Object.is` and has **zero built-in selectors**! Even if `<ThemeToggle />` only reads `theme`, updating `cart` produces a new object `{ user, theme, newCart }` — so `<ThemeToggle />` re-renders too, **even if it is wrapped in `React.memo`!**",
    "You have 4 clean fixes in order of simplicity: (1) **`useMemo`** the Provider's `value` object so unrelated parent renders don't storm consumers; (2) **split unrelated domains** into separate contexts (`ThemeCtx`, `AuthCtx`, `CartCtx`); (3) **split `StateContext` and `DispatchContext`** so write-only buttons never re-render when state changes; (4) for **high-frequency fine-grained updates** (live filters, editors, large carts), switch to **Zustand or Redux Toolkit** with slice selectors!"
  ],
  steps: [
    [
      "Use Context for the right jobs (low-frequency reads)",
      "Great: theme, locale, auth session, design tokens, compound component coordination (`<Tabs>`). Poor: mouse coordinates, scroll position, every keystroke in a big shared form.",
      "Ask first: *'Could `children` composition solve this with zero Context?'*"
    ],
    [
      "Always memoize Provider `value` objects",
      "Wrap `<AppCtx.Provider value={useMemo(() => ({ user, logout }), [user, logout])}>` (paired with `useCallback` on `logout`).",
      "Without `useMemo`, an unrelated state tick in `<App />` allocates a fresh `{}` and re-renders **every consumer in the entire app**!"
    ],
    [
      "Explain why `React.memo` cannot block Context updates",
      "`React.memo` checks **props only**. When a consumed Context changes by `Object.is`, React bypasses `React.memo` and re-renders that component directly.",
      "Tip: you *can* still wrap an expensive **child** inside the consumer (or pass `children` to the Provider!) to stop the rest of the subtree from cascading."
    ],
    [
      "Split contexts by change frequency",
      "Never build one giant god-context (`AppContext`). Separate slow-changing `AuthContext` & `ThemeContext` from fast-changing `SearchContext`.",
      "Each consumer subscribes only to the exact channel it needs."
    ],
    [
      "Split `StateContext` and `DispatchContext`",
      "`useReducer`'s `dispatch` function is **guaranteed referentially stable forever**! Putting `state` and `dispatch` in two separate contexts lets `<AddToCartButton />` read `dispatch` and **never re-render** when cart items change.",
      "Zero external libraries required!"
    ],
    [
      "Upgrade to Zustand / Redux Toolkit when selectors are needed",
      "If 50 widgets read different fields of a fast-updating store, `useSyncExternalStore` + selectors (`useCart(s => s.items.length)`) beats manually juggling 12 React Contexts.",
      "Also note **React 19** allows `<ThemeContext value={theme}>` directly without `.Provider`!"
    ]
  ],
  detail: {
    gives: "Clean elimination of prop drilling for low-frequency shared values — with zero surprise app-wide re-render storms.",
    not: "Context is **not** a fine-grained reactive store with selectors, and passing `value={{ a, b }}` is **not** free."
  },
  tables: [
    {
      at: 4,
      title: "Choosing between props, Context, and Zustand/RTK",
      head: ["Approach", "Best for", "Selector support?"],
      rows: [
        ["Props / `children`", "1–3 levels, reusable layouts", "N/A (explicit!)"],
        ["**React Context**", "Low-freq globals (theme, auth, locale, `<Tabs>`)", "**No** (all consumers re-render!)"],
        ["Split State + Dispatch Context", "Medium shared reducer state inside a feature", "Partial (write-only skips)"],
        ["**Zustand / Redux Toolkit**", "High-freq or multi-slice app state", "**Yes!** (`s => s.count`)"]
      ],
      note: "Don't forget: **`use()` (React 19)** can even read Context *conditionally* inside `if` blocks — `useContext()` cannot!"
    }
  ],
  more: {
    2: {
      how: "Prove why an inline Provider value re-renders every consumer even when both fields stayed identical:",
      lang: "js",
      code: "const prevVal = { theme: 'dark', user: 'Ali' };\nconst nextVal = { theme: 'dark', user: 'Ali' }; // recreated on unrelated parent render!\nconsole.log('Object.is(prev, next):', Object.is(prevVal, nextVal));\nconsole.log('Consumer re-renders?', !Object.is(prevVal, nextVal));",
      out: "Object.is(prev, next): false\nConsumer re-renders? true",
      see: "Identical fields, **different object reference** → every single consumer re-renders!"
    }
  },
  staff: [
    "**Don't forget the custom-hook guard:** export `useTheme()` wrapping `useContext(ThemeCtx)` that throws a helpful error if `ctx === null` — catches missing Providers immediately with strict TypeScript narrowing!",
    "**React 19 syntax:** `<ThemeContext value={theme}>` replaces `<ThemeContext.Provider value={theme}>`, and `use(ThemeContext)` allows reading Context conditionally inside loops or `if` statements!",
    "**Beware `Provider` re-rendering its own children:** pass `{children}` into your `<ThemeProvider>{children}</ThemeProvider>` wrapper instead of rendering `<App />` directly inside the component that owns `theme` state — keeps non-consuming siblings skipped!",
    "**Avoid the `AppContext` god-object** holding `{ user, theme, toast, modal, cart, filters }` — that single object guarantees worst-case re-render fan-out across the entire SPA."
  ],
  deeper: {
    titles: [
      "Custom `useTheme()` hook with missing-Provider guard",
      "Splitting `StateContext` and `DispatchContext` for write-only buttons",
      "React 19 `<Ctx value>` and conditional `use(Ctx)`",
      "Why `<ThemeProvider>{children}</ThemeProvider>` skips non-consumers"
    ],
    next: ["what-causes-rerender", "memo-usememo-usecallback", "props-vs-state"]
  },
  practice: {
    title: "Context health check (4 rules)",
    after: 1,
    points: [
      ["Low-frequency data?", "Theme/auth/locale → Context. Live prices/forms → Zustand/RTK."],
      ["`useMemo` on object `value`?", "Never pass bare `value={{ a, b }}`!" ],
      ["Split unrelated domains?", "One context per concern (plus state vs dispatch)."]
    ]
  },
  senior: {
    layers: {
      title: "Fixing Context re-render storms",
      head: ["Fix", "Effort", "Impact"],
      rows: [
        ["`useMemo` Provider `value`", "Tiny", "Stops storms from unrelated parent renders"],
        ["Split by domain (`Theme` vs `Cart`)", "Small", "Prevents cross-feature wake-ups"],
        ["Split `StateCtx` + `DispatchCtx`", "Small", "Action-only buttons never re-render"],
        ["Pass `{children}` into Provider", "Tiny", "Non-consumers skip automatically"],
        ["Switch to Zustand / RTK selectors", "Medium", "True per-slice subscription (`O(subscribers of slice)`)"]
      ],
      note: "Remember: `useReducer`'s **`dispatch`** has guaranteed stable identity across renders!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Putting `useMemo` on the consumer instead of splitting Context", "Wrapping `<Consumer />` in `React.memo` does **zero** to stop a changed Context value from re-rendering it!"]
        ]
      ]
    ],
    measure: [
      "**Profiler check:** toggle one field (e.g. `toast`) and verify unrelated components (`Sidebar`, `ThemeToggle`) stay grey (not re-rendered)."
    ],
    code: {
      lang: "js",
      src: "const dispatch1 = () => {}; const dispatch2 = dispatch1; // useReducer guarantees same ref!\nconsole.log('Stable dispatch ref:', Object.is(dispatch1, dispatch2));",
      see: "`Stable dispatch ref: true` — why `DispatchContext` consumers never re-render on state changes!"
    },
    add: "Senior engineers frame Context as **dependency injection (not a selector store)**, prove **inline `value={{}}`** breaks everything, note Context **pierces `React.memo`**, split **domains and state/dispatch**, and move high-freq state to **Zustand/RTK** (mentioning React 19 `<Ctx value>` + `use()`)."
  },
  sources: [
    ["React Docs: Passing Data Deeply with Context", "https://react.dev/learn/passing-data-deeply-with-context"],
    ["React Docs: Scaling Up with Reducer and Context", "https://react.dev/learn/scaling-up-with-reducer-and-context"],
    ["React Docs: `useContext` API Reference", "https://react.dev/reference/react/useContext"]
  ],
  code: `import { createContext, useContext, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('dark');

  // Memoize Provider value so unrelated parent renders don't storm consumers!
  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  // Note: React 19 lets you write <ThemeContext value={value}> directly!
  return (
    <ThemeContext.Provider value={value}>
      {children} {/* non-consumers passed as children stay skipped! */}
    </ThemeContext.Provider>
  );
}

// Guarded custom hook: clear error if used outside <ThemeProvider>!
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}`,
  walk: [
    "`useMemo(() => ({ theme, setTheme }), [theme])` keeps the object reference identical across unrelated parent renders (`setState` setter is already stable!).",
    "Accepting **`{children}`** ensures non-consuming siblings passed inside `<ThemeProvider>` don't re-render when `theme` flips.",
    "Exporting **`useTheme()`** catches missing Providers loudly with a clear error message and narrows TypeScript from `Ctx | null` to `Ctx`.",
    "For fast-changing shared data with many fields, split into multiple contexts (or State + Dispatch) — or use Zustand/Redux selectors."
  ],
  blocks: {
    main: ["jsx", "Memoized ThemeProvider + guarded useTheme() hook"],
    intro: "Compare the anti-pattern god-context with splitting `theme` & `cart` cleanly:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Avoid the god-context anti-pattern",
        src: "// BAD: updating cart re-renders EVERY theme & auth consumer (even inside memo)!\n<AppContext.Provider value={{ user, theme, cart, setCart }}>\n  {children}\n</AppContext.Provider>\n\n// GOOD: separate contexts by domain & change frequency\n<AuthProvider><ThemeProvider><CartProvider>{children}</CartProvider></ThemeProvider></AuthProvider>",
        notes: [
          "Now updating `cart` only wakes up components actually calling `useCart()`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "split", label: "Architecture (0=god-context, 1=split contexts, 2=Zustand selector)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      if (v.split === 0) return "Cart item added in <b>god-context</b>: <b>ThemeToggle, HeaderUser, Footer, CartBadge ALL re-render!</b> (even if wrapped in <code>React.memo</code>!)";
      if (v.split === 1) return "Cart item added with <b>split contexts</b>: <b>Only Cart consumers re-render!</b> (ThemeToggle & HeaderUser skipped!)";
      return "Cart item added with <b>Zustand selector</b> (<code>s => s.count</code>): <b>ONLY components whose selected slice changed re-render!</b>";
    }
  },
  exercises: [
    [
      "Why did `<ThemeButton />` re-render when `cart` updated?",
      "`<ThemeButton />` is wrapped in `React.memo` and only destructures `{ theme }` from `useContext(AppContext)`. Why did it re-render?",
      "Does Context support field-level selectors?",
      "**No!** Updating `cart` created a new `AppContext` object ref; Context notifies **all** consumers regardless of which field they read, and **pierces `React.memo`**!"
    ],
    [
      "Spot the hidden inline object storm",
      "`function App() { const [tick, setTick] = useState(0); return <AuthCtx.Provider value={{ user }}><Tree /></AuthCtx.Provider>; }`. What happens every time `tick` increments?",
      "Compare `{ user }` between renders.",
      "A brand-new `{ user }` object is created on every `tick`, so **every** `useContext(AuthCtx)` consumer re-renders even though `user` never changed!"
    ],
    [
      "When is Context's `defaultValue` actually used?",
      "A dev writes `createContext({ theme: 'light' })`, wraps the app in `<ThemeProvider value={undefined}>`, and expects `'light'`. What do consumers receive?",
      "When does `defaultValue` trigger?",
      "**`undefined`!** `defaultValue` is used **only** when there is **NO matching Provider above** the consumer — passing `value={undefined}` overrides it with `undefined`!"
    ]
  ],
  myths: [
    ["React Context is a drop-in replacement for Redux/Zustand for all app state.", "Context lacks **selectors** — great for low-freq DI (theme, auth, locale), poor for high-freq multi-slice state."],
    ["Destructuring `const { theme } = useContext(Ctx)` only subscribes to `theme`.", "False — it subscribes to the **entire** `Ctx` value reference!"],
    ["Wrapping a Context consumer in `React.memo` prevents Context re-renders.", "No — consumed Context changes **pierce right through `React.memo`**."],
    ["The default value in `createContext(default)` applies whenever `value` is `undefined`.", "It applies **only** when NO Provider exists above the consumer in the tree."],
    ["Passing `value={{ a, b }}` to a Provider is free.", "It allocates a new reference every parent render, re-rendering **every consumer**!"]
  ],
  mistakes: [
    "Passing inline `value={{ user, theme }}` without `useMemo`.",
    "Dumping unrelated fast + slow state into one giant `AppContext`.",
    "Assuming destructuring `{ theme }` subscribes only to `theme`.",
    "Wrapping consumers in `React.memo` hoping to block Context re-renders."
  ],
  say: "React Context is a transport mechanism for avoiding prop drilling, not a selector-based state manager. It shines for low-frequency data like theme, auth, locale or compound components. Every consumer re-renders whenever the Provider's value reference changes by Object.is — even if the consumer only destructures one untouched field, and even if it is wrapped in React.memo, because Context has no built-in selectors. To avoid re-render storms I memoize Provider value objects with useMemo, pass children into Provider wrappers, split contexts by domain and change frequency, separate state and dispatch contexts since dispatch is stable, and reach for Zustand or Redux Toolkit when high-frequency components need slice selectors.",
  follow: [
    "I always export a custom hook like useTheme() that throws if the context is null so missing Providers fail loudly, and in React 19 I can use <ThemeContext value={...}> directly and read context conditionally with use().",
    ["Why does `destructuring` from `useContext` still re-render on unrelated changes?", "React subscribes the component to the single Provider `value` object; destructuring happens *after* React already decided to re-render."],
    ["How does splitting `StateContext` and `DispatchContext` help?", "`useReducer`'s `dispatch` never changes reference, so action-only components never re-render when state updates."],
    ["When is `createContext(defaultValue)` actually used?", "Only when a component renders with **no matching Provider** anywhere above it."],
    ["When do you pick Zustand/RTK over Context?", "When state changes frequently or many components read different slices of a shared object (true selectors via `useSyncExternalStore`)."]
  ],
  check: [
    ["Does `useContext` support built-in property selectors (like `useContext(Ctx, s => s.theme)`)?", "**No** — every consumer re-renders whenever the single `value` reference changes."],
    ["Does `React.memo` stop a component from re-rendering when a consumed Context updates?", "**No** — Context updates pierce right through `React.memo`."]
  ],
  quiz: [
    ["Why should `<Ctx.Provider value={{ a, b }}>` be wrapped in `useMemo`?", "Prevents unrelated parent renders from creating a new object ref and re-rendering all consumers."],
    ["Why does splitting `StateContext` and `DispatchContext` speed up button components?", "`dispatch` from `useReducer` is referentially stable forever, so write-only buttons never re-render."],
    ["When is the default argument passed to `createContext(def)` used?", "Only when **no** matching Provider exists above the consumer."],
    ["Which React 19 hook can read Context *conditionally* inside an `if` block?", "`use(MyContext)`."]
  ],
  keys: [
    "Context = **DI pipe**, NOT a selector store — best for **low-freq** values (theme, auth, locale).",
    "Any `Object.is` change in `value` re-renders **all consumers** (and **pierces `React.memo`**!).",
    "Always **`useMemo`** Provider object values; **split domains** + **state vs dispatch**.",
    "For high-freq multi-slice state, use **Zustand / Redux Toolkit** selectors."
  ],
  moreKeys: [
    "Export a guarded `useX()` hook throwing a clear error if used outside its Provider.",
    "React 19: `<Ctx value={v}>` replaces `.Provider`; `use(Ctx)` allows conditional reads."
  ],
  rule: "Use Context to pass slow data down; memoize the value, split domains, and use selectors when it gets busy.",
  portal: {
    good: [
      "Context has no selectors — any `Object.is` change re-renders all consumers (piercing `React.memo`).",
      "Memoize Provider `value`, split domains & state/dispatch; switch to Zustand/RTK for high-freq slices."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "context", "performance"],
      src: "const value = useMemo(() => ({ theme, setTheme }), [theme]);\nreturn <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;"
    }
  }
});
