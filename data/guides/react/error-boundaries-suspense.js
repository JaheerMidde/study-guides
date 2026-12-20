registerGuide("error-boundaries-suspense", {
  id: "error-boundaries-suspense",
  track: "react",
  order: 19,
  level: "Medium",
  title: "Compose Error Boundaries and Suspense so one broken widget does not blank the page",
  concepts: ["react", "errors", "suspense", "resilience"],
  goal: "You will be able to compose `<ErrorBoundary>` and `<Suspense>` at granular widget and route boundaries so one failing widget renders a local Retry card instead of blanking the whole app — knowing the 4 blind spots Error Boundaries miss, why nesting order matters, and how `resetKeys` recovers cleanly. The running example is a seller dashboard at `dash.example`.",
  verified: "2026-12-20",
  expects: "This is a React resilience filter. A weak answer drops one `<ErrorBoundary>` at `<App />` or expects it to catch `onClick` throws. A strong candidate wraps `<Suspense>` inside `<ErrorBoundary>`, names all 4 blind spots (event handlers, async callbacks, SSR, self), resets tripped boundaries with `resetKeys` or `QueryErrorResetBoundary`, and logs `componentStack` in `componentDidCatch`.",
  ask: [
    "Why does **one** uncaught JS error inside a widget unmount the **entire** React app by default?",
    "List 3 things an **Error Boundary does NOT catch**.",
    "Should `<ErrorBoundary>` wrap `<Suspense>`, or the other way around — and why?",
    "How do you let a user **retry** a failed widget cleanly without refreshing the whole browser tab?"
  ],
  words: [
    ["Error Boundary", "A React **class component** implementing `static getDerivedStateFromError()` and `componentDidCatch()` — catches JS errors during **render, lifecycle, and constructors** below it."],
    ["`getDerivedStateFromError`", "Static lifecycle returning next fallback state (pure, runs during render) — switches broken subtree to a fallback UI."],
    ["`componentDidCatch(err, info)`", "Side-effect lifecycle (runs after commit) used to report `err` + `info.componentStack` to **Sentry / Datadog**."],
    ["`<Suspense fallback={...}>`", "Built-in boundary catching **pending Promises** thrown by `React.lazy`, `use()`, or Suspense-enabled queries (like TanStack Query `useSuspenseQuery`)."],
    ["Nesting order", "**`<ErrorBoundary>` OUTSIDE `<Suspense>`**: when a lazy chunk or suspended fetch **rejects**, it re-throws straight up into the outer Error Boundary."],
    ["Uncaught error white-screen", "Since React 16, any uncaught render error **unmounts the entire React tree** (better than showing corrupted half-broken state)."],
    ["`react-error-boundary`", "Tiny, standard library providing `<ErrorBoundary FallbackComponent={...} resetKeys={[id]} onError={...}>` so you never hand-write boilerplate classes."],
    ["`resetErrorBoundary` / `resetKeys`", "Resets a tripped Error Boundary back to `hasError: false` when the user clicks **Retry** OR when the active `id`/route prop changes."],
    ["Blast-radius isolation", "Placing granular boundaries around independent widgets (Chart, Recommendations, Chat) so **one crash kills only one card**, leaving Checkout alive."],
    ["Errors NOT caught", "**4 blind spots**: event handlers (`onClick`), async callbacks (`setTimeout`/unawaited `fetch`), SSR, and errors thrown *inside the boundary itself*."],
    ["Next.js `error.tsx` & `loading.tsx`", "App Router file conventions that literally compile down to `<ErrorBoundary>` wrapping `<Suspense>` around each route segment."],
    ["`QueryErrorResetBoundary`", "TanStack Query wrapper ensuring clicking **Retry** also clears the failed query cache so the fetch actually re-runs instead of throwing cached error again."]
  ],
  like: [
    "Watertight bulkheads inside a ship",
    "This makes granular Error Boundaries + Suspense unforgettable.",
    [
      ["No Error Boundaries", "One tiny hole in the Recommendations widget floods the **entire ship** (blank white screen)."],
      ["Granular `<ErrorBoundary>` + `<Suspense>`", "Watertight doors seal off **just that one cabin** with a friendly *'Retry'* button — Header, Cart, and Checkout keep sailing smoothly."],
      ["Why `<ErrorBoundary>` wraps `<Suspense>`", "`<Suspense>` handles *'still loading'* (pending); `<ErrorBoundary>` sits right outside to catch *'loading exploded'* (rejected)."]
    ]
  ],
  flow: [
    "Outer: **`<ErrorBoundary resetKeys={[id]}>`** (catches render & rejected Suspense errors)",
    "Inner: **`<Suspense fallback={<Skeleton />}>`** (catches pending lazy/data Promises)",
    "Child widget renders -> pending? shows `<Skeleton />`",
    "Child throws / Promise rejects? **outer `<ErrorBoundary>` catches**, logs to Sentry, shows Retry.",
    "User switches `id` or clicks **Retry** -> resets cleanly."
  ],
  who: ["outer `ErrorBoundary`", "inner `Suspense`", "4 blind spots", "`resetKeys` / Retry", "Sentry `componentStack`"],
  read: "Wrap **`<Suspense>` inside `<ErrorBoundary>`** around independent widgets (not just `<App />`) — log via **`componentDidCatch`**, recover via **`resetKeys`**, and handle **event-handler errors** with `try/catch`.",
  explain: [
    "Since React 16, **one uncaught render error anywhere unmounts the ENTIRE React tree** (a blank white screen) to avoid displaying dangerously corrupted UI. Placing **granular `<ErrorBoundary>` + `<Suspense>` pairs** around independent widgets (revenue chart, recommendations, notifications) shrinks the blast radius to **just that card**, keeping navigation and checkout completely alive.",
    "Nest **`<ErrorBoundary>` OUTSIDE `<Suspense>`**: `<Suspense>` catches *pending* Promises (showing a skeleton while a `React.lazy` chunk or Suspense query loads). If that chunk download fails or the query **rejects**, Suspense re-throws the error up to the **outer `<ErrorBoundary>`**, which logs `componentStack` to Sentry and renders a friendly **Retry** fallback.",
    "Always memorize the **4 things Error Boundaries do NOT catch**: (1) **event handlers** (`onClick`, `onSubmit` — use `try/catch` + local state), (2) **async code** (`setTimeout`, unawaited Promises — handle rejections or pass into render), (3) **Server-Side Rendering (SSR)**, and (4) **errors thrown inside the Error Boundary itself**. And because React still has no built-in hook equivalent to `getDerivedStateFromError`, most teams use the tiny **`react-error-boundary`** package."
  ],
  steps: [
    [
      "Wrap `<Suspense>` inside `<ErrorBoundary>`",
      "`<ErrorBoundary fallback={...}><Suspense fallback={<Skeleton />}><Widget /></Suspense></ErrorBoundary>`.",
      "If `<Suspense>` were *outside*, a rejected chunk or fetch would escape `<Suspense>` with nothing catching it inside."
    ],
    [
      "Place boundaries at 2–3 intentional levels (blast radius)",
      "1. **App root** (last-resort friendly crash page + reload). 2. **Route/layout level** (keeps sidebar & header alive). 3. **Independent risky widgets** (charts, ads, AI summary, third-party embeds).",
      "Don't wrap every single `<button>` — pick meaningful user-facing boundaries."
    ],
    [
      "Know all 4 Error Boundary blind spots",
      "1. Event handlers (`onClick` -> use `try/catch`). 2. Async code (`setTimeout`, `requestAnimationFrame`, raw `fetch().then()`). 3. Server-Side Rendering (SSR). 4. Errors inside the boundary's own render/fallback.",
      "Bonus: React 19 lets you re-throw async errors cleanly using `use()` + Suspense, **or** `const [, setErr] = useState(); setErr(() => { throw err; });` (rarely needed)."
    ],
    [
      "Log useful diagnostics in `componentDidCatch` / `onError`",
      "Send `error` + **`info.componentStack`** + `widgetName` + `release SHA` to Sentry/Datadog so you know *exactly* which component tree crashed in production.",
      "Never put side effects inside `getDerivedStateFromError` (it runs during render)."
    ],
    [
      "Make failures recoverable with `Retry` & `resetKeys`",
      "Once an Error Boundary catches an error, it stays stuck showing the fallback **even if the user navigates to a new item** — unless you reset it via **`resetKeys={[userId]}`** (or `key={pathname}`).",
      "With TanStack Query, wrap inside `<QueryErrorResetBoundary>` so Retry also resets the failed query cache."
    ],
    [
      "Explain why it's still a class (or `react-error-boundary`)",
      "React still exposes `getDerivedStateFromError` and `componentDidCatch` **only on class components** — in modern apps, import `<ErrorBoundary>` from **`react-error-boundary`** (and in Next.js App Router, `error.tsx` + `loading.tsx` wire this automatically).",
      "It answers the usual follow-up question, and a tested package saves you from writing the class yourself."
    ]
  ],
  detail: {
    gives: "Zero full-page white-screens from broken widgets, clean loading skeletons, actionable Sentry traces, and one-click Retry recovery.",
    not: "Error Boundaries do **not** catch errors inside `onClick` handlers, `setTimeout`, or SSR — always handle those separately."
  },
  tables: [
    {
      at: 3,
      title: "What Error Boundaries CATCH vs DO NOT CATCH",
      head: ["Where the error throws", "Caught by Error Boundary?", "Right fix"],
      rows: [
        ["Component **render** (`user.name.toUpperCase()`)", "**Yes**", "Granular `<ErrorBoundary>`"],
        ["`useEffect` / `componentDidMount` sync throw", "**Yes**", "Granular `<ErrorBoundary>`"],
        ["`React.lazy` chunk failure / rejected `use()`", "**Yes** (when outer to `<Suspense>`!)", "`<ErrorBoundary>` + Retry"],
        ["**Event handler** (`onClick`, `onSubmit`)", "**No.**", "`try/catch` + local error state"],
        ["**`setTimeout` / raw async callback**", "**No.**", "Catch promise / handle error state"],
        ["**Inside the boundary's own fallback**", "**No.**", "Keep fallback dead-simple + root boundary"]
      ],
      note: "Keep fallback UI super minimal — a crashing fallback cascades up to the parent boundary."
    }
  ],
  more: {
    1: {
      how: "Verify boundary routing logic (pending vs rejected vs caught):",
      lang: "js",
      code: "function routeOutcome(kind) {\n  if (kind === 'pending-promise') return 'Caught by <Suspense> -> shows Skeleton';\n  if (kind === 'render-error' || kind === 'rejected-promise') return 'Caught by outer <ErrorBoundary> -> shows Retry + logs Sentry';\n  if (kind === 'onclick-throw') return 'MISSED by ErrorBoundary -> handle with try/catch!';\n}\nconsole.log(routeOutcome('pending-promise'));\nconsole.log(routeOutcome('rejected-promise'));\nconsole.log(routeOutcome('onclick-throw'));",
      out: "Caught by <Suspense> -> shows Skeleton\nCaught by outer <ErrorBoundary> -> shows Retry + logs Sentry\nMISSED by ErrorBoundary -> handle with try/catch!",
      see: "Every outcome lands in the exact right safety net."
    }
  },
  staff: [
    "**Failure mode: stuck Error Boundaries on navigation.** On `dash.example`, if a route boundary catches an error on `/orders/bad`, clicking `/orders/good` keeps showing the old crash screen unless you pass `resetKeys={[orderId]}` (or `key={pathname}`).",
    "**Trade-off: retry mechanics for `React.lazy`.** Browsers may cache a rejected dynamic `import()`, so a naive state reset immediately fails again — fall back to reload or a cache-busting loader for chunk errors.",
    "**React 19 root telemetry:** `createRoot(el, { onUncaughtError, onCaughtError, onRecoverableError })` centralizes reporting across all boundaries.",
    "**Operational hygiene:** tag Sentry events with `boundary: 'revenue-chart'` so alerts route directly to the owning team without hiding unrelated healthy cards."
  ],
  deeper: {
    titles: [
      "Preventing stuck Error Boundaries with `resetKeys={[pathname]}`",
      "Combining `QueryErrorResetBoundary` with TanStack Query Suspense",
      "React 19 `onCaughtError` / `onUncaughtError` root hooks",
      "Mapping `<ErrorBoundary><Suspense>` to Next.js `error.tsx` & `loading.tsx`"
    ],
    next: ["react-lazy-code-splitting", "useeffect-deps-cleanup", "strictmode-double-effects"]
  },
  practice: {
    title: "Resilient dashboard layout pattern",
    after: 1,
    points: [
      ["Shell stays outside widget boundaries", "Header, sidebar & navigation remain interactive when a widget explodes."],
      ["`<ErrorBoundary>` wraps `<Suspense>`", "Pending → skeleton; crash/reject → local Retry fallback."],
      ["Reset on navigation", "Pass `resetKeys={[routeId]}` so switching records recovers automatically."]
    ]
  },
  senior: {
    layers: {
      title: "Multi-layer React fault isolation",
      head: ["Layer", "Fallback", "Protects"],
      rows: [
        ["App root boundary", "Friendly full-page error + Reload", "Catastrophic shell bugs"],
        ["Route boundary (`error.tsx`)", "Page error + Back/Retry", "Keeps nav/sidebar/header alive"],
        ["Widget boundary + `<Suspense>`", "Inline card Retry + Skeleton", "Keeps other dashboard cards & checkout alive."],
        ["Event handlers (`onClick`)", "`try/catch` + inline alert/toast", "Error Boundaries don't catch handlers."]
      ],
      note: "Keep fallback components **tiny and zero-fetch** so the fallback itself can never crash."
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Forgetting `QueryErrorResetBoundary`", "Clicking Retry on a failed `useSuspenseQuery` immediately re-throws the cached error unless you reset the query cache too."]
        ]
      ]
    ],
    measure: [
      "**Chaos check:** temporarily `throw new Error('boom')` inside one widget and confirm **only that card** shows Retry while the rest of the page works smoothly."
    ],
    code: {
      lang: "js",
      src: "const boundary = { hasError: true };\nconst reset = (prevKey, nextKey) => (prevKey !== nextKey ? { hasError: false } : boundary);\nconsole.log('Same route:', reset('/a', '/a'), '| New route:', reset('/a', '/b'));",
      see: "`Same route: { hasError: true } | New route: { hasError: false }` — `resetKeys` auto-recovers on navigation."
    },
    add: "Senior engineers place **granular `<ErrorBoundary><Suspense>` pairs**, name **all 4 blind spots**, use **`resetKeys` / `QueryErrorResetBoundary`**, log **`componentStack` via `componentDidCatch`**, note **React 19 root error callbacks**, and keep fallbacks dead-simple."
  },
  sources: [
    ["React Docs: Catching Rendering Errors with an Error Boundary", "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary"],
    ["React Docs: `<Suspense>`", "https://react.dev/reference/react/Suspense"],
    ["GitHub: `react-error-boundary`", "https://github.com/bvaughn/react-error-boundary"]
  ],
  code: `import { Component, Suspense } from 'react';

// Reusable class Error Boundary (or import from 'react-error-boundary'!)
export class WidgetErrorBoundary extends Component {
  state = { hasError: false, error: null };

  // Pure: switch UI to fallback state during render
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  // Side effects: log full error + componentStack to Sentry/Datadog
  componentDidCatch(error, info) {
    console.error('Widget crashed:', this.props.name, error, info.componentStack);
    this.props.onError?.(error, info);
  }

  // Auto-recover when resetKey changes (e.g. user picks a different order/route!)
  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>{this.props.name} failed to load.</p>
          <button type="button" onClick={this.handleRetry}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Composition: ErrorBoundary OUTSIDE, Suspense INSIDE!
export function SafeWidget({ name, resetKey, onReset, children }) {
  return (
    <WidgetErrorBoundary name={name} resetKey={resetKey} onReset={onReset}>
      <Suspense fallback={<div aria-busy="true">Loading {name}...</div>}>
        {children}
      </Suspense>
    </WidgetErrorBoundary>
  );
}`,
  walk: [
    "`getDerivedStateFromError` is pure (updates `hasError: true`); **`componentDidCatch`** handles telemetry logging with `info.componentStack`.",
    "`componentDidUpdate` resets the boundary automatically whenever `resetKey` (e.g. `orderId` or `pathname`) changes — zero stuck crash screens.",
    "`SafeWidget` puts **`WidgetErrorBoundary` OUTSIDE `<Suspense>`** so pending loads show a skeleton and rejected chunks/queries fall right into the Retry UI.",
    "One broken `<SafeWidget name='Recommendations' />` never takes down the Header, Cart, or Checkout."
  ],
  blocks: {
    main: ["jsx", "Composable WidgetErrorBoundary + Suspense"],
    intro: "In a real dashboard, isolate risky widgets independently (and keep a last-resort root boundary):",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Granular widget isolation on a Dashboard",
        src: "<main>\n  <SafeWidget name=\"Orders\" resetKey={userId}><OrdersTable /></SafeWidget>\n  <SafeWidget name=\"Recommendations\" resetKey={userId}><RecsPanel /></SafeWidget>\n  <SafeWidget name=\"Live Chart\" resetKey={userId}><RevenueChart /></SafeWidget>\n</main>",
        notes: [
          "If `RevenueChart` throws `TypeError: Cannot read properties of undefined`, **Orders** and **Recommendations** stay 100% interactive."
        ]
      }
    ]
  },
  demo: {
    read: "Before switching widget state on `dash.example`, predict which errors the outer `<ErrorBoundary>` catches and which escape straight past it.",
    controls: [
      { id: "state", label: "Widget state (0=ok, 1=loading/suspended, 2=render crash, 3=onClick throw)", min: 0, max: 3, value: 2 },
      { id: "hasBoundary", label: "Granular boundary? (1=yes, 0=none)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.state === 0) return "Widget renders normally; rest of page healthy.";
      if (v.state === 1) return "<b>Caught by inner <code>&lt;Suspense&gt;</code>:</b> shows local Skeleton while rest of page stays interactive.";
      if (v.state === 3) return "<b>Not caught by Error Boundary.</b> Handle <code>onClick</code> errors with <code>try/catch</code> + local alert state.";
      return v.hasBoundary
        ? "<b class='is-good'>Caught by outer <code>&lt;ErrorBoundary&gt;</code>:</b> shows local <b>Retry</b> card + logs to Sentry; <b>rest of page stays alive.</b>"
        : "<b class='is-bad'>Uncaught.</b> React unmounts the <b>entire app (blank white screen).</b>";
    }
  },
  exercises: [
    [
      "Why wrap `<Suspense>` inside `<ErrorBoundary>` (not reverse)?",
      "A `React.lazy` chunk fails with `ChunkLoadError`. Compare `<ErrorBoundary><Suspense>` vs `<Suspense><ErrorBoundary>`.",
      "Where does a rejected lazy chunk throw?",
      "Inside `<Suspense>` — putting `<ErrorBoundary>` **outside** catches failed chunk loads cleanly. Reversing leaves errors escaping above `<Suspense>`."
    ],
    [
      "Name 3 errors an Error Boundary will NEVER catch",
      "Quick check — don't miss the classic interview trio.",
      "Events, async, SSR, self.",
      "1. **Event handlers** (`onClick`), 2. **Async callbacks** (`setTimeout`, unawaited Promises), 3. **SSR**, 4. Errors thrown **inside the Error Boundary itself**."
    ],
    [
      "Why is the crash screen still stuck after navigating?",
      "User hits `/orders/broken` (Error Boundary catches it), then clicks `/orders/healthy` in the sidebar — still sees the crash UI. Fix it.",
      "State inside the boundary class.",
      "The boundary's `state.hasError` is still `true`. Pass **`resetKeys={[orderId]}`** (or `key={pathname}`) so it resets on navigation."
    ]
  ],
  myths: [
    ["Error Boundaries catch errors thrown inside `onClick` handlers.", "False — use `try/catch` + state inside event handlers."],
    ["You should put one single `<ErrorBoundary>` at `<App />` and call it done.", "That still wipes the entire page on a tiny widget crash — place **granular** boundaries at route & widget levels too."],
    ["Hooks can now implement Error Boundaries natively without a class.", "React still requires a class component for `getDerivedStateFromError`/`componentDidCatch` (use **`react-error-boundary`**)."],
    ["An Error Boundary automatically resets when the user clicks a different link.", "Only if you wire **`resetKeys={[pathname]}`** (or change its `key`)."],
    ["`componentDidCatch` should call `setState` to switch to the fallback UI.", "Prefer pure **`static getDerivedStateFromError()`** for fallback state and **`componentDidCatch`** for error logging."]
  ],
  mistakes: [
    "Expecting `<ErrorBoundary>` to catch `onClick` throws or unhandled `setTimeout` errors.",
    "Putting only one root boundary around `<App />` (losing the whole shell).",
    "Forgetting `resetKeys` / `key={pathname}` (users stay trapped on error screen).",
    "Writing a complex fallback component that itself fetches data and can crash."
  ],
  say: "On `dash.example`, one uncaught render error unmounts the whole React tree, so I nest `<ErrorBoundary>` outside `<Suspense>` at root, route, and risky-widget levels. `<Suspense>` shows skeletons for pending Promises, while rejected lazy chunks or queries bubble into the outer `<ErrorBoundary>` — updating fallback state in `getDerivedStateFromError` and logging `componentStack` in `componentDidCatch`. I pass `resetKeys` so navigation clears crashed states, and handle the four blind spots (event handlers, async callbacks, SSR, and errors inside the boundary itself) explicitly.",
  follow: [
    "When pairing with TanStack Query Suspense hooks, I wrap with QueryErrorResetBoundary so clicking Retry actually clears the failed query cache instead of immediately re-throwing the cached error. In React 19 I also wire onCaughtError and onUncaughtError on createRoot for centralized telemetry.",
    ["Difference between `getDerivedStateFromError` and `componentDidCatch`?", "`getDerivedStateFromError` is pure and returns fallback state during render; `componentDidCatch` runs after commit for side effects like logging to Sentry."],
    ["Why does a failed `React.lazy` chunk need `<ErrorBoundary>` outside `<Suspense>`?", "`<Suspense>` handles the pending Promise; when the dynamic import rejects, the error propagates outward to `<ErrorBoundary>`."],
    ["How do you prevent users getting stuck on an Error Boundary after clicking another nav link?", "Pass `resetKeys={[pathname]}` (using `react-error-boundary` or `componentDidUpdate`) or change the boundary's `key`."],
    ["How do Next.js App Router files map to these two primitives?", "`loading.tsx` maps to `<Suspense>`, and `error.tsx` maps to `<ErrorBoundary>` wrapping it."]
  ],
  check: [
    ["What breaks on `dash.example` if you nest `<Suspense>` outside `<ErrorBoundary>` and a `React.lazy` chart chunk rejects?", "The rejected import escapes `<Suspense>` with no boundary outside to catch it, unmounting the entire dashboard."],
    ["Why does an `onClick` handler throwing inside a widget on `dash.example` bypass `<ErrorBoundary>`?", "Error Boundaries catch render, lifecycle, and constructor errors only — wrap event handlers in `try/catch` and store local error state."]
  ],
  quiz: [
    ["Why does clicking Retry on a failed `useSuspenseQuery` immediately crash again without `QueryErrorResetBoundary`?", "The query cache still holds the rejected error state, so re-rendering throws it again until `QueryErrorResetBoundary` resets the cache."],
    ["How do you prevent a crashed `/orders/bad` boundary from staying stuck when the user navigates to `/orders/good`?", "Pass `resetKeys={[orderId]}` (or change the boundary's `key`) so `hasError` resets automatically on navigation."],
    ["Why should `componentDidCatch` log telemetry while `getDerivedStateFromError` returns fallback state?", "`getDerivedStateFromError` runs purely during render (no side effects); `componentDidCatch` runs after commit where reporting to Sentry is safe."],
    ["When should you add a root `<ErrorBoundary>` in addition to widget-level boundaries on `dash.example`?", "Always — widget boundaries isolate risky cards while the root boundary catches catastrophic shell or fallback crashes."]
  ],
  keys: [
    "Always nest **`<ErrorBoundary>` OUTSIDE `<Suspense>`** around root, routes & risky widgets.",
    "`getDerivedStateFromError` = fallback state; `componentDidCatch` = Sentry + **`componentStack`**.",
    "**4 blind spots:** event handlers, async callbacks, SSR, and errors inside the boundary itself.",
    "Always add **`resetKeys`** (or `key`) for recovery; keep fallbacks dead-simple."
  ],
  moreKeys: [
    "In TanStack Query Suspense, pair with `QueryErrorResetBoundary` so Retry actually refetches.",
    "Next.js `error.tsx` + `loading.tsx` map directly onto `<ErrorBoundary><Suspense>`."
  ],
  rule: "Put Error Boundaries outside Suspense, isolate risky widgets, reset on navigation, and keep fallbacks tiny.",
  portal: {
    good: [
      "`<ErrorBoundary>` OUTSIDE `<Suspense>` isolates crashes (pending → skeleton; crash → Retry).",
      "4 blind spots: event handlers, async callbacks, SSR, self. Reset cleanly with `resetKeys`."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "errors", "suspense"],
      src: "<WidgetErrorBoundary name=\"Chart\" resetKey={id}>\n  <Suspense fallback={<Skeleton />}><Chart /></Suspense>\n</WidgetErrorBoundary>"
    }
  }
});
