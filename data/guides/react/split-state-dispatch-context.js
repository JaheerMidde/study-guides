registerGuide("split-state-dispatch-context", {
  id: "split-state-dispatch-context",
  track: "react",
  order: 16,
  level: "Medium",
  title: "Split state and dispatch contexts so action-only components stop re-rendering",
  concepts: ["react", "context", "performance", "state"],
  goal: "You will be able to **split a combined `{ state, dispatch }` Context into two separate contexts** (`StateContext` and `DispatchContext`), proving **why action-only buttons (`<AddToCartButton />`, `<ResetButton />`) stop re-rendering completely**, **why `React.memo` isn't even broken when `{children}` is passed**, and **when this clean zero-library pattern stops scaling (selectors / Zustand / RTK)**!",
  expects: "A super practical Medium React performance pattern. Interviewers want to see **exact mechanics**: `useReducer`'s **`dispatch` is guaranteed referentially stable forever**, so putting it in its own `DispatchContext` means **`Object.is(prevDispatch, nextDispatch)` is ALWAYS `true`** — and they'll check whether you remember the **`{children}` trap** inside the Provider!",
  ask: [
    "Why does `<AddToCartButton />` re-render on every cart change when using a single `CartContext = { state, dispatch }`?",
    "How does splitting `CartStateContext` and `CartDispatchContext` stop action-only components from re-rendering?",
    "Why do you still need `{children}` (or `React.memo`) on the button component if the Provider itself re-renders?",
    "When should you move past split contexts to Zustand or Redux Toolkit?"
  ],
  words: [
    ["Combined Context (`{ state, dispatch }`) ", "Single Context holding both changing `state` and stable `dispatch` — forces a brand-new object reference on **every** state update!"],
    ["`StateContext`", "Dedicated read-only Context supplying `state` — **only** components that actually display cart data subscribe here."],
    ["`DispatchContext`", "Dedicated write-only Context supplying `dispatch` — guaranteed **identical reference forever**, so subscribers **never** re-render on state changes!"],
    ["Action-only component", "A component that only *triggers* updates (`<AddButton />`, `<ClearCart />`, `<DeleteRow />`) without displaying the current state."],
    ["`dispatch` identity guarantee", "React guarantees the `dispatch` returned by `useReducer` keeps the **exact same memory reference** across the component's entire lifetime."],
    ["Provider `children` bailout", "When `<CartProvider>{children}</CartProvider>` updates `state`, JSX elements passed from `<App />` as `children` keep their exact references — so non-reading buttons stay skipped!"],
    ["Custom guard hooks", "`useCartState()` and `useCartDispatch()` wrapping `useContext` and throwing loud errors if called outside `<CartProvider>`."],
    ["Parent cascade trap", "If `<AddButton />` is rendered *directly inside* a component that calls `useCartState()`, it still re-renders via **parent cascade** unless moved outside or memoized!"],
    ["Action-creator trap", "Putting `const add = (id) => dispatch({ type: 'ADD', id })` **un-memoized** into `DispatchContext` breaks the stability — pass raw `dispatch` directly (or wrap helpers in `useCallback`)!"],
    ["Selector gap", "Split contexts stop *write-only* re-renders, **not** *partial-read* re-renders (`items` changing still re-renders a component reading only `couponCode`!)."],
    ["Zero-dependency pattern", "Built with only `createContext`, `useContext`, and `useReducer` — zero extra bundle KB."],
    ["React 19 `<Ctx value={...}>`", "Cleaner syntax omitting `.Provider` while keeping exact same subscription mechanics."]
  ],
  like: [
    "Separating the 'Order Bell' from the 'Live Order Screen'",
    "One picture explains split contexts forever!",
    [
      ["Single `{ state, dispatch }` Context", "Putting the **Order Bell** button right onto the glowing TV screen — every time the order count ticks `1 → 2 → 3`, the button gets refreshed too!"],
      ["Split `StateContext` + `DispatchContext`", "The waiter's **Order Bell** (`dispatch`) sits separately on a stable wire that never changes; **only the TV screen** (`state`) refreshes when orders change!"]
    ]
  ],
  flow: [
    "Create **2 contexts**: `CartStateContext` + `CartDispatchContext`",
    "Provider runs `const [state, dispatch] = useReducer(reducer, init)`",
    "Nest `<CartStateContext value={state}><CartDispatchContext value={dispatch}>{children}</CartDispatchContext></CartStateContext>`",
    "TV screens call **`useCartState()`** (re-render when state changes)",
    "Action buttons call **`useCartDispatch()`** (**0 re-renders** on state changes!)"
  ],
  who: ["2 contexts", "stable `dispatch`", "`{children}` safe", "no inline helpers", "0 KB library"],
  read: "Put **`state`** and **`dispatch`** in **two separate contexts** — because `useReducer`'s `dispatch` never changes identity, **write-only buttons never re-render**!",
  explain: [
    "When you combine `{ state, dispatch }` into a single `CartContext`, every time a user adds an item, `state` changes → `{ state, dispatch }` becomes a **brand-new object** → **every single consumer re-renders**, including `<AddToCartButton />` on 50 product cards even though the button **never displays** the cart!",
    "Splitting into **`CartStateContext`** and **`CartDispatchContext`** fixes that with **zero extra libraries**: `useReducer`'s **`dispatch`** is guaranteed by React to keep the **exact same reference forever**. `<CartDispatchContext value={dispatch}>` never triggers a Context notification when `state` changes — so all 50 `<AddToCartButton />` components stay completely idle!",
    "Watch **two sneaky traps** that break this optimization: (1) wrapping `dispatch` in an **un-memoized helper object** (`value={{ add, remove }}` creates a new ref every render — pass `dispatch` directly or `useMemo` + `useCallback`!); (2) forgetting to pass **`{children}`** into `<CartProvider>` (so `<ProductCard />` gets recreated by the Provider's own re-render cascade!)."
  ],
  steps: [
    [
      "Create two separate Contexts (`State` & `Dispatch`)",
      "`const CartStateContext = createContext(null);` and `const CartDispatchContext = createContext(null);`.",
      "Keep both unexported — expose only the guarded hooks `useCartState()` and `useCartDispatch()`!"
    ],
    [
      "Expose raw `dispatch` directly inside `DispatchContext`",
      "`useReducer` guarantees `dispatch` keeps identical reference forever (`Object.is(d1, d2) === true`).",
      "If you prefer nice action helpers (`addItem`, `clear`), wrap **every** helper in `useCallback(..., [])` AND wrap the object in `useMemo(..., [])` — otherwise you re-introduce the exact re-render bug!"
    ],
    [
      "Accept `{children}` in `<CartProvider>{children}</CartProvider>`",
      "When `state` updates inside `CartProvider`, JSX passed from `<App />` as `children` keeps the **exact same element reference**.",
      "Without `{children}`, the button would still re-render via **parent cascade**, defeating the split!"
    ],
    [
      "Switch action-only components to `useCartDispatch()`",
      "`<AddToCartButton productId={p.id} />` calls `const dispatch = useCartDispatch();` — never touches `useCartState()`!",
      "Clicking `Add` updates `<CartBadge />` while all 50 other `<AddToCartButton />` cards stay **100% skipped**!"
    ],
    [
      "Watch the nested-inside-consumer trap",
      "If `<CartDrawer />` calls `useCartState()` and renders `<ClearCartButton />` directly inside it, `<ClearCartButton />` still re-renders because its **parent** (`<CartDrawer />`) re-rendered (unless memoized or passed as `children`).",
      "Keep action-only controls cleanly separated from read-heavy shells!"
    ],
    [
      "Know when to graduate to Zustand / Redux Toolkit",
      "Split contexts solve *read vs write*, **not** *field A vs field B* inside `state`. Once components need fine-grained selectors (`useStore(s => s.coupon)` vs `useStore(s => s.items)`), reach for **Zustand** or **Redux Toolkit**!",
      "Everyone who reads a context renders when its value changes, even if their own field stayed the same."
    ]
  ],
  detail: {
    gives: "Zero-dependency elimination of wasted re-renders on every action-only button/control inside a feature.",
    not: "Split contexts do **not** prevent re-renders between *two readers* reading different fields of the **same** `StateContext` — use more split contexts or Zustand/RTK selectors for that!"
  },
  tables: [
    {
      at: 4,
      title: "Which components re-render when an item is added?",
      head: ["Component", "Single `{ state, dispatch }`", "Split `State` + `Dispatch`"],
      rows: [
        ["`<CartBadge />` (reads `items.length`)", "Re-renders", "Re-renders (needed!)"],
        ["`<CartTotal />` (reads `total`)", "Re-renders", "Re-renders (needed!)"],
        ["50× `<AddToCartButton />` (dispatch only)", "**All 50 re-render!**", "**0 re-render!**"],
        ["`<ClearCartButton />` (dispatch only)", "**Re-renders!**", "**0 re-render!**"]
      ],
      note: "Huge real-world win on product grids, Kanban boards, and spreadsheet rows!"
    }
  ],
  more: {
    2: {
      how: "Verify why passing raw `dispatch` works while passing an inline `{ add }` object breaks everything:",
      lang: "js",
      code: "const dispatch = () => {}; // stable forever!\nconst helper1 = { add: (id) => dispatch(id) };\nconst helper2 = { add: (id) => dispatch(id) };\nconsole.log('Raw dispatch stable?', Object.is(dispatch, dispatch));\nconsole.log('Inline helper obj stable?', Object.is(helper1, helper2));",
      out: "Raw dispatch stable? true\nInline helper obj stable? false",
      see: "One un-memoized `{ add }` wrapper instantly turns **`true` → `false`** and wakes up all 50 buttons!"
    }
  },
  staff: [
    "**`DispatchContext` with `null` vs throwing hook:** initializing `createContext(null)` and throwing inside `useCartDispatch()` prevents silent no-op bugs when someone renders a button outside `<CartProvider>` in a test or Storybook story.",
    "**Action helper alternative:** wrapping `{ add: (id) => dispatch({ type: 'ADD', id }) }` inside **`useMemo(() => ({ add: ... }), [])`** keeps the helper API ergonomic *and* referentially frozen forever (`dispatch` is stable so deps are `[]`!).",
    "**Even in Zustand:** the exact same insight applies — selecting actions (`useCartStore(s => s.addItem)`) never re-renders action-only buttons because store action functions are created once!",
    "**Don't forget React DevTools Profiler verification** — always prove with *'Record why each component rendered'* that those 50 buttons actually stayed silent."
  ],
  deeper: {
    titles: [
      "Ergonomic memoized action helpers (`useMemo(..., [])`)",
      "Parent-cascade trap when a button sits inside a state reader",
      "Adding a 3rd context vs migrating to Zustand selectors",
      "Guarded custom hooks (`useCartState` / `useCartDispatch`) in TypeScript"
    ],
    next: ["react-context-rerenders", "refactor-form-usereducer", "what-causes-rerender"]
  },
  practice: {
    title: "3-minute split-context checklist",
    after: 1,
    points: [
      ["Split into 2 contexts", "`StateContext` + `DispatchContext` (never `{ state, dispatch }`)."],
      ["Keep `DispatchContext` value stable", "Raw `dispatch` directly — or `useMemo(..., [])` around action creators."],
      ["Pass `{children}` into Provider", "Keep non-consuming subtrees skipped on state updates."]
    ]
  },
  senior: {
    layers: {
      title: "Split State + Dispatch architecture",
      head: ["Piece", "Stability", "Subscribers"],
      rows: [
        ["`CartStateContext`", "Changes on every reducer transition", "Display components (`CartBadge`, `Summary`)"],
        ["`CartDispatchContext`", "**Frozen forever** (`useReducer` guarantee)", "Action buttons (`AddToCart`, `Reset`) -> **0 wasted renders!**"],
        ["`<CartProvider>{children}</CartProvider>`", "Passes unchanged `children` refs", "All unrelated siblings -> **skipped!**"]
      ],
      note: "Zero external libraries needed — pure built-in React."
    },
    groups: [
      [
        "Two sneaky bugs that break it",
        [
          ["Inline helper object", "Passing `value={{ add: (id) => dispatch(...) }}` without `useMemo` breaks `DispatchContext` stability completely!"]
        ]
      ]
    ],
    measure: [
      "**Profiler check:** add an item to cart on a 50-card grid — verify all 50 `<AddToCartButton />` instances stay grey (did **not** render)."
    ],
    code: {
      lang: "js",
      src: "const stateA = { items: [1] }, stateB = { items: [1, 2] };\nconst dispatch = () => {};\nconsole.log('State changed:', !Object.is(stateA, stateB), '| Dispatch changed:', !Object.is(dispatch, dispatch));",
      see: "`State changed: true | Dispatch changed: false` — only state readers wake up!"
    },
    add: "Senior engineers explain **why `dispatch` is stable forever**, catch the **inline action-helper bug** AND the **missing `{children}` / parent-cascade trap**, export **guarded hooks**, and state clearly when **partial-state reads** justify switching to **Zustand/RTK**."
  },
  sources: [
    ["React Docs: Scaling Up with Reducer and Context", "https://react.dev/learn/scaling-up-with-reducer-and-context"],
    ["React Docs: `useReducer` (Stable `dispatch` Identity)", "https://react.dev/reference/react/useReducer"],
    ["React Docs: `useContext` Optimizing Re-renders", "https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions"]
  ],
  code: `import { createContext, useContext, useReducer } from 'react';

// 1. Two separate contexts (never combine { state, dispatch }!)
const CartStateContext = createContext(null);
const CartDispatchContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return { ...state, items: [...state.items, action.id] };
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      throw new Error(\`Unknown action: \${action.type}\`);
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // dispatch identity NEVER changes -> DispatchContext consumers NEVER re-render!
  return (
    <CartStateContext.Provider value={state}>
      <CartDispatchContext.Provider value={dispatch}>
        {children}
      </CartDispatchContext.Provider>
    </CartStateContext.Provider>
  );
}

// 2. Guarded hooks: fail loudly if rendered outside <CartProvider>!
export function useCartState() {
  const ctx = useContext(CartStateContext);
  if (ctx === null) throw new Error('useCartState must be inside <CartProvider>');
  return ctx;
}

export function useCartDispatch() {
  const ctx = useContext(CartDispatchContext);
  if (ctx === null) throw new Error('useCartDispatch must be inside <CartProvider>');
  return ctx;
}

// 3. Action-only button: 0 re-renders when cart items change!
export function AddToCartButton({ productId }) {
  const dispatch = useCartDispatch();
  return (
    <button onClick={() => dispatch({ type: 'ADD', id: productId })}>
      Add to cart
    </button>
  );
}`,
  walk: [
    "Separates `CartStateContext` (updates every cart change) from `CartDispatchContext` (**unchanged forever**).",
    "`CartProvider` accepts `{children}` so unchanged JSX trees passed from above skip re-rendering automatically.",
    "Exported hooks (`useCartState`, `useCartDispatch`) guard against missing Providers loudly with clear errors.",
    "All 50 `<AddToCartButton />` cards call **only `useCartDispatch()`** — adding an item updates `<CartBadge />` while buttons stay 100% idle!"
  ],
  blocks: {
    main: ["jsx", "Split CartStateContext + CartDispatchContext"],
    intro: "Want nice named methods (`addItem`, `clear`) without breaking stability? Memoize them once:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Bonus: ergonomic memoized action creators (still 0 extra renders!)",
        src: "const actions = useMemo(\n  () => ({\n    addItem: (id) => dispatch({ type: 'ADD', id }),\n    clear: () => dispatch({ type: 'CLEAR' }),\n  }),\n  [] // safe because dispatch identity is guaranteed stable forever!\n);",
        notes: [
          "Without `useMemo(..., [])`, passing `{ addItem, clear }` allocates a new object on every render and destroys the split-context optimization!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cards", label: "Product cards with Add button", min: 5, max: 100, step: 5, value: 50 },
      { id: "isSplit", label: "Split contexts? (1=split, 0=combined {state, dispatch})", min: 0, max: 1, value: 1 }
    ],
    run: v => v.isSplit
      ? `Clicking <b>Add to cart</b> with <b>split contexts</b>:<br><code>CartBadge</code> re-renders (<b>1</b>). All <b>${v.cards}</b> <code>AddToCartButton</code> cards: <b>0 re-renders!</b>`
      : `Clicking <b>Add to cart</b> with <b>combined context</b>:<br><code>CartBadge</code> + <b>ALL ${v.cards}</b> <code>AddToCartButton</code> cards re-render (<b>${v.cards + 1} renders</b> every click)!`
  },
  exercises: [
    [
      "Why didn't splitting contexts stop `<ClearBtn />` from re-rendering?",
      "`<ClearBtn />` uses only `useCartDispatch()`, yet Profiler shows it re-rendering on every add! It's rendered directly inside `<CartDrawer />` (which calls `useCartState()`). Why?",
      "4 re-render triggers.",
      "**Parent cascade!** `<CartDrawer />` re-rendered because it consumed `CartStateContext`, cascading down into `<ClearBtn />`. Pass it as `children` or wrap in `React.memo`."
    ],
    [
      "Spot the broken `DispatchContext`",
      "`<CartDispatchCtx.Provider value={{ add: (id) => dispatch({ type: 'ADD', id }) }}>` — what happens to 50 `<AddButton />` cards?",
      "Reference stability of `{ add: ... }`.",
      "Every state update creates a **new object ref** for `DispatchContext`, forcing **all 50 buttons to re-render**! Wrap in `useMemo(..., [])` or pass `dispatch` directly."
    ],
    [
      "Will split contexts help if `<CouponBox />` reads only `state.coupon`?",
      "`state` holds `{ items, coupon }`. An item is added (`items` changed, `coupon` untouched). Does `<CouponBox />` re-render?",
      "Partial-read selectors.",
      "**Yes!** Split `State`/`Dispatch` only separates writes from reads — for per-field subscriptions, split `CouponContext` separately or use **Zustand selectors**."
    ]
  ],
  myths: [
    ["Combined `{ state, dispatch }` Context is fine because `dispatch` doesn't change.", "Wrapping `dispatch` inside a fresh `{ state, dispatch }` object gives a **new reference every render**, defeating stability!"],
    ["Passing `{ add: () => dispatch(...) }` directly to `DispatchContext` is just as stable.", "No — inline objects break `Object.is` unless wrapped in **`useMemo(..., [])`**."],
    ["Splitting `State` and `Dispatch` replaces Zustand/Redux selectors.", "It stops *write-only* re-renders, NOT *partial-state* reads within `StateContext`."],
    ["If `<AddBtn />` uses `useCartDispatch()`, it can never re-render.", "It can still re-render if a **parent component** above it re-renders (parent cascade)!"],
    ["`createContext({})` with no guard hook is safer.", "Throwing inside `useCartDispatch()` when `ctx === null` catches missing Providers loudly instead of silently doing nothing!"]
  ],
  mistakes: [
    "Passing an un-memoized `{ add, remove }` wrapper object into `DispatchContext`.",
    "Rendering `<CartProvider>` without `{children}` (causing internal tree recreation).",
    "Forgetting that a button rendered *inside* a `useCartState()` component still re-renders via parent cascade.",
    "Using one giant `StateContext` for unrelated fields expecting partial-read bailouts."
  ],
  say: "Combining state and dispatch into one Context object forces every consumer to re-render on every state change — even action-only buttons like AddToCartButton that never read state. By splitting into CartStateContext and CartDispatchContext, React's guaranteed-stable dispatch reference never changes identity, so write-only components stop re-rendering completely with zero extra libraries. I make sure to pass children into the Provider so unrelated subtrees stay skipped, pass raw dispatch (or wrap action creators in useMemo with empty deps), export guarded hooks that throw if rendered outside the Provider, and note that parent cascades still apply — switching to Zustand or Redux Toolkit once components need fine-grained field selectors.",
  follow: [
    "Note that splitting state and dispatch mirrors the official React docs pattern for Scaling Up with Reducer and Context, and we verify the savings in React DevTools Profiler by checking that the 50 action buttons stay grey on state updates.",
    ["Why must action creators inside `DispatchContext` be wrapped in `useMemo(..., [])`?", "Without `useMemo`, the wrapper object gets a brand-new reference on every render, re-rendering every `DispatchContext` consumer."],
    ["Can an action-only component using `useCartDispatch()` still re-render?", "Yes — if its *parent* component consumes `StateContext` and cascades down (fix with `children` or `React.memo`)."],
    ["Does splitting `State` and `Dispatch` solve per-field subscriptions inside `State`?", "No — updating `state.items` still re-renders a component that only reads `state.coupon`; split another context or use Zustand selectors."],
    ["Why initialize Context with `null` and throw inside custom hooks?", "Surfaces missing Providers immediately with a clear error and gives clean TypeScript narrowing."]
  ],
  check: [
    ["Why does `CartDispatchContext` stop action-only components from re-rendering?", "`useReducer`'s **`dispatch`** keeps the exact same memory reference forever (`Object.is` is always `true`)."],
    ["What must you pass into `CartProvider` so non-consuming siblings skip re-renders?", "**`{children}`**."]
  ],
  quiz: [
    ["What breaks `DispatchContext` if you pass `value={{ add: (id) => dispatch({ type: 'ADD', id }) }}`?", "Inline object literal creates a new ref every render — wrap in **`useMemo(..., [])`** or pass `dispatch` directly."],
    ["Does splitting `State` and `Dispatch` stop a `state.coupon` reader from re-rendering when `state.items` changes?", "**No** — use another Context or **Zustand/RTK selectors**."],
    ["Why might `<ClearBtn />` (using only `useCartDispatch`) still re-render inside `<CartDrawer />`?", "If `<CartDrawer />` calls `useCartState()`, it cascades down to its children."],
    ["Which library feature replaces multiple split contexts for high-frequency multi-slice state?", "External store **selectors** (e.g. Zustand `useStore(s => s.slice)` / Redux Toolkit)."]
  ],
  keys: [
    "Split **`StateContext`** + **`DispatchContext`** so write-only buttons never re-render.",
    "`useReducer`'s **`dispatch`** is stable forever — **never** wrap it in an un-memoized `{}`!",
    "Pass **`{children}`** into Provider; export guarded **`useXState()` / `useXDispatch()`** hooks.",
    "Solves write-vs-read, **not** field selectors — use **Zustand/RTK** for partial slices."
  ],
  moreKeys: [
    "Watch out for parent cascade if an action button sits inside a `useCartState()` component.",
    "Verify buttons stay idle using React DevTools Profiler."
  ],
  rule: "Separate what changes (`state`) from what never changes (`dispatch`) — and never wrap `dispatch` inline.",
  portal: {
    good: [
      "Split `StateContext` and `DispatchContext`: `useReducer`'s `dispatch` is stable forever (0 wasted renders on buttons!).",
      "Pass `{children}` into Provider, don't wrap `dispatch` in inline `{}`, export guarded hooks."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "context", "performance"],
      src: "<CartStateCtx.Provider value={state}>\n  <CartDispatchCtx.Provider value={dispatch}>{children}</CartDispatchCtx.Provider>\n</CartStateCtx.Provider>"
    }
  }
});
