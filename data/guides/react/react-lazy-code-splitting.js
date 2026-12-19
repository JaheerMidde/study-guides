registerGuide("react-lazy-code-splitting", {
  id: "react-lazy-code-splitting",
  track: "react",
  order: 20,
  level: "Medium",
  title: "Route-level code splitting with React.lazy: loading states, prefetch and chunk errors",
  concepts: ["react", "performance", "bundlers", "routing"],
  goal: "You will be able to implement **route-level code splitting with `React.lazy` + `<Suspense>`** properly — defining **`lazy()` at module scope**, eliminating **loading-spinner flicker** (`startTransition` / skeleton layout stability), **prefetching on hover/intent**, and **recovering cleanly from stale deploy `ChunkLoadError`s** (with a one-time reload guard so you never infinite-loop!).",
  expects: "A super practical Medium React performance question. Everyone knows `const Page = lazy(() => import('./Page'))` — senior interviewers test **the 4 real production headaches**: (1) defining `lazy()` *inside* render, (2) **blank/spinner flash** on fast route transitions (use `startTransition`!), (3) **hover/viewport prefetching**, and (4) **`ChunkLoadError` after a new deploy** (plus preventing infinite reload loops!).",
  ask: [
    "Why is **route-level** code splitting usually the highest-ROI first split?",
    "Why must `React.lazy()` be called at **module scope**, never inside a component render?",
    "How do you handle a **`ChunkLoadError`** when a user with an open tab clicks a route after a new deploy?",
    "How do you make lazy routes feel **instant** (prefetching + avoiding spinner flashes)?"
  ],
  words: [
    ["Code splitting", "Breaking one giant `bundle.js` into smaller per-route **chunks** loaded on demand via dynamic `import('./SettingsPage')`."],
    ["`React.lazy(() => import(...))`", "Wraps a dynamic ES `import()` into a React component that suspends until the chunk downloads and parses. Requires a **default export** (or `.then(m => ({ default: m.Named }))`)!"],
    ["Module-scope rule", "Always declare `const Settings = lazy(...)` **outside** components — calling `lazy()` inside render creates a brand-new component type every render (infinite remount/loading loop!)."],
    ["`ChunkLoadError` (stale deploy)", "User opened your app on **Deploy v1** (HTML references `Settings.aaa111.js`). You ship **Deploy v2** (deletes `aaa111.js`, creates `bbb222.js`). User clicks `/settings` → **404 chunk crash!**"],
    ["One-time reload guard", "On `ChunkLoadError`, save a timestamp flag in `sessionStorage` and call `window.location.reload()` **once** (guarding against infinite reload loops if the CDN is genuinely down!)."],
    ["Intent prefetching", "Calling the exact same `import('./SettingsPage')` on `onMouseEnter` / `onFocus` / idle so the chunk is already cached before the click even finishes!"],
    ["`startTransition` route switch", "Marks navigation as non-urgent so React **keeps the previous route visible** instead of flashing a jarring blank fallback spinner on fast loads!"],
    ["Layout-matched skeleton", "Suspense fallback matching the real route's dimensions so swapping in the loaded chunk doesn't spike **CLS**!"],
    ["Over-splitting trap", "Splitting tiny 2 KB buttons creates dozens of extra HTTP round-trips and waterfall spinners — split **routes and heavy libraries** (charts, PDF, rich editors) first!"],
    ["Nested import waterfall", "Route chunk A loads → discovers it needs lazy Widget B → fetches B → spinner #2! Fix by co-bundling or prefetching together."],
    ["`vite:preloadError`", "Built-in Vite event fired automatically when a dynamic-import chunk fails to load after a deploy — ideal centralized place for one-time reload recovery!"],
    ["Keep old chunks on CDN", "Infra best practice: retain previous version's hashed assets on CDN for e.g. 24–72 h after deploy so open v1 tabs never even hit 404!"]
  ],
  like: [
    "Packing a suitcase vs keeping a bookshelf at home",
    "One picture explains code splitting, prefetching, and deploy chunk errors!",
    [
      ["No code splitting", "Forcing every visitor to download **all 10 rooms** (Admin, PDF editor, Checkout, Settings) just to read the homepage!"],
      ["Route-level `React.lazy`", "Shipping only the **current room** now and grabbing `/settings` the instant they walk down that hallway."],
      ["Prefetch on hover", "Seeing their hand reach for the doorknob (`onMouseEnter`) and quietly fetching the room before they click!"],
      ["`ChunkLoadError` after deploy", "The building renovated while the visitor was standing inside — the old room number `aaa111` moved, so reload once to grab the new map!"]
    ]
  ],
  flow: [
    "Define **`const Page = lazy(() => import('./Page'))`** at **module scope**",
    "Wrap routes in **`<ErrorBoundary>` OUTSIDE `<Suspense fallback={<Skeleton />}>`**",
    "Prefetch chunk on link **`onMouseEnter` / `onFocus`** (cached by browser!)",
    "Keep old route visible during fast switch (**`startTransition`**)",
    "Handle stale deploy **`ChunkLoadError`**: retain old CDN chunks + **1-time `sessionStorage` reload**"
  ],
  who: ["module scope only", "prefetch on intent", "`ChunkLoadError` guard", "keep old CDN assets", "route-first split"],
  read: "Split **routes & heavy libraries** first, declare `lazy()` at **module scope**, **prefetch on hover/focus**, and solve deploy **`ChunkLoadError`** with CDN retention **plus** a guarded one-time reload!",
  explain: [
    "Shipping one 2 MB bundle slows initial load for **every** visitor — even someone who only reads the landing page and never opens `/admin` or the PDF exporter! **Route-level code splitting** with `React.lazy(() => import('./AdminPage'))` cuts the initial JS payload immediately because every route becomes its own lazily fetched chunk.",
    "Always declare `lazy()` at **module scope** (never inside a component function, which creates a new component identity every render and loops!). Keep UX snappy by **(1) prefetching on hover/focus** (`onMouseEnter={() => import('./AdminPage')}` — the browser/bundler deduplicates the dynamic import cache!), **(2) wrapping transitions in `startTransition`** so fast clicks don't flash a jarring spinner over the old page, and **(3) matching skeleton heights** so **CLS stays `0`**!",
    "The #1 production incident with `React.lazy` is **`ChunkLoadError` after a deploy**: an already-open tab tries to lazy-load an old hashed chunk filename (`Admin.aaa111.js`) that the new deploy deleted! Fix it at **two layers**: (1) **Infra**: keep old hashed CDN assets alive for 24–72 h (prevents 99% of errors!); (2) **Client**: catch chunk failures in your Error Boundary (or Vite's `vite:preloadError`), check a **`sessionStorage` one-time reload guard**, and reload once — never loop forever if the user is simply offline!"
  ],
  steps: [
    [
      "Split at route boundaries & heavy libraries first",
      "Highest ROI: `/admin`, `/checkout`, `/reports`, plus heavy libs (`monaco-editor`, `echarts`, `pdfjs`).",
      "Don't split tiny 2 KB buttons/badges — extra HTTP round-trips hurt more than they help!"
    ],
    [
      "Declare `React.lazy()` strictly at module scope (+ named export adapter)",
      "Always write `const Settings = lazy(() => import('./Settings'));` **outside** any component.",
      "If `./Settings` uses a named export: `lazy(() => import('./Settings').then(m => ({ default: m.Settings })))`."
    ],
    [
      "Wrap with `<ErrorBoundary>` outside `<Suspense>` + sized skeleton",
      "Pending chunk → skeleton matching final layout height (prevents **CLS**!). Failed chunk → Retry/Reload fallback.",
      "Note: **do not** flash a spinner for `<100 ms` loads — pair with `startTransition` or a brief delayed spinner."
    ],
    [
      "Prefetch on user intent (`onMouseEnter` / `onFocus`)",
      "Share a tiny `loadSettings = () => import('./Settings')` helper between `lazy(loadSettings)` AND `<NavLink onMouseEnter={loadSettings} onFocus={loadSettings}>`!",
      "By the time the mouse button clicks, the chunk is already downloaded and parsed — feels **instant**!"
    ],
    [
      "Prevent & recover from post-deploy `ChunkLoadError`",
      "Best fix: **keep previous deploys' hashed assets on CDN** for 24–72 h! Second safety net: in Error Boundary (or `window.addEventListener('vite:preloadError', ...)`), reload **at most once** guarded by a `sessionStorage` timestamp flag.",
      "Without the `sessionStorage` guard, a genuinely broken CDN causes an **infinite browser refresh loop**!"
    ],
    [
      "Watch for lazy-loading request waterfalls",
      "Don't nest 3 levels of lazy components (`Route → Tab → Chart`) sequentially — you get spinner → spinner → spinner! Prefetch sibling/child chunks together or keep them in the route chunk.",
      "Each level starts loading only after the one before it, so the waiting times add up."
    ]
  ],
  detail: {
    gives: "Dramatically smaller initial JS bundles (faster LCP/INP!), instant-feeling hover-prefetched navigation, and zero post-deploy `ChunkLoadError` bricking.",
    not: "`React.lazy` does **not** automatically work for classic SSR streaming in older setups without framework support (use **Next.js App Router** / `next/dynamic` or React Router data routers for SSR apps!)."
  },
  tables: [
    {
      at: 5,
      title: "Two-layer defense against post-deploy `ChunkLoadError`",
      head: ["Layer", "Mechanism", "Effect"],
      rows: [
        ["**1. CDN / Infra (Prevention)**", "Retain old hashed chunks 24–72 h (never wipe old SHA files on deploy!)", "Old open tabs finish loading v1 chunks smoothly — **0 errors!**"],
        ["**2. Client (Recovery)**", "`lazyWithRetry` / `vite:preloadError` + **`sessionStorage` 1-time reload**", "Reloads cleanly once to fetch latest HTML/manifest (no infinite loop!)"],
        ["**3. Fallback UX**", "`<ErrorBoundary>` offline/Retry message", "Friendly recovery when user is truly offline or CDN is down"]
      ],
      note: "Never reload blindly without checking `sessionStorage` — otherwise an outage creates an infinite refresh loop!"
    }
  ],
  more: {
    5: {
      how: "Verify the one-time `sessionStorage` reload guard logic (prevents infinite loops!):",
      lang: "js",
      code: "function shouldReloadOnce(lastReloadMs, nowMs, cooldownMs = 15000) {\n  return !lastReloadMs || (nowMs - Number(lastReloadMs)) > cooldownMs;\n}\nconsole.log('First ChunkLoadError:', shouldReloadOnce(null, 10000));\nconsole.log('Immediate second error (STOP loop!):', shouldReloadOnce('10000', 12000));\nconsole.log('Later deploy (30 min later):', shouldReloadOnce('10000', 1810000));",
      out: "First ChunkLoadError: true\nImmediate second error (STOP loop!): false\nLater deploy (30 min later): true",
      see: "Reloads **once** per deploy window, stops infinite loops immediately when offline, and allows future deploys to recover cleanly!"
    }
  },
  staff: [
    "**`vite:preloadError` in Vite apps:** Vite emits `window.addEventListener('vite:preloadError', (e) => { ... })` whenever a lazy chunk fails — centralize your guarded one-time reload right there instead of wrapping every single `lazy()` call!",
    "**Don't lazy-load the initial homepage hero / LCP route!** Splitting the very first route users land on actually **adds a round-trip waterfall** (HTML → main.js → home.js!) and **hurts LCP**.",
    "**Use `startTransition` around tab/route state updates** so the current view stays visible (optionally showing a thin top progress bar!) instead of flashing a jarring blank spinner while the chunk downloads.",
    "**Remember module-level singleton promise:** calling `loadAdmin()` on hover AND again inside `lazy(loadAdmin)` reuses the browser's cached module download — zero duplicate network request!"
  ],
  deeper: {
    titles: [
      "Preventing `ChunkLoadError` via CDN hashed-asset retention",
      "Vite's `vite:preloadError` + `sessionStorage` reload cooldown",
      "Why lazy-loading your LCP landing route hurts initial load",
      "Eliminating spinner flicker with `startTransition`"
    ],
    next: ["error-boundaries-suspense", "core-web-vitals-lcp-inp-cls", "vite-dev-vs-prod"]
  },
  practice: {
    title: "Code-splitting PR checklist",
    after: 1,
    points: [
      ["All `lazy()` calls at module scope?", "Never inside a component function body."],
      ["`<ErrorBoundary>` outside `<Suspense>`?", "With layout-matched skeleton (0 CLS!)."],
      ["Prefetch + stale-chunk plan?", "Hover/focus prefetch + CDN retention + guarded 1-time reload."]
    ]
  },
  senior: {
    layers: {
      title: "Production `React.lazy` blueprint",
      head: ["Concern", "Best practice"],
      rows: [
        ["Where to split", "**Non-initial routes** & heavy libs (charts, PDF, editors); keep LCP landing eager!"],
        ["Placement", "Strictly **module scope** (adapt named exports via `.then(m => ({ default: m.X }))`)"],
        ["UX on switch", "Hover/focus **prefetch** + `startTransition` + sized skeleton (**0 CLS**)"],
        ["Deploy safety", "Keep old hashed CDN assets 24–72 h + **1-time `sessionStorage` reload**"],
        ["Error safety", "`<ErrorBoundary>` **outside** `<Suspense>`"]
      ],
      note: "Check your bundle visualizer (`rollup-plugin-visualizer` / `@next/bundle-analyzer`) before and after every split!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Lazy-loading the landing route", "Turns `main.js` into a **two-hop waterfall** (`main.js` downloads → parses → starts fetching `home.js`!), making LCP *worse*!"]
        ]
      ]
    ],
    measure: [
      "**Before/after check:** inspect initial JS KB (gzip/brotli), LCP, and verify `prefetch` triggers once on hover with zero duplicate downloads."
    ],
    code: {
      lang: "js",
      src: "const isChunkError = (err) => /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(err?.message ?? '');\nconsole.log('Vite chunk error:', isChunkError(new Error('Failed to fetch dynamically imported module: /assets/x.js')));",
      see: "`Vite chunk error: true` — exact regex covering both Webpack & Vite dynamic-import errors!"
    },
    add: "Senior engineers keep the **LCP landing route eager**, split **other routes & heavy libs**, declare `lazy()` at **module scope**, **prefetch on intent** using the shared import loader, prevent **spinners via `startTransition`**, and solve **`ChunkLoadError`** with **CDN retention + cooldown-guarded 1-time reload**."
  },
  sources: [
    ["React Docs: `React.lazy`", "https://react.dev/reference/react/lazy"],
    ["React Docs: `<Suspense>` & `startTransition`", "https://react.dev/reference/react/Suspense#preventing-already-revealed-content-from-hiding"],
    ["Vite Docs: Load Error Handling (`vite:preloadError`)", "https://vite.dev/guide/build.html#load-error-handling"]
  ],
  code: `import { lazy, Suspense, startTransition, useState } from 'react';
import { WidgetErrorBoundary } from './error-boundaries-suspense';

// Shared loader function: reused by lazy() AND hover prefetch!
const loadAdmin = () => import('./AdminPage');
const loadReports = () => import('./ReportsPage');

// 1. ALWAYS declare React.lazy at MODULE SCOPE (never inside a component!)
const AdminPage = lazy(loadAdmin);
// Named export adapter:
const ReportsPage = lazy(() => loadReports().then((m) => ({ default: m.ReportsPage })));

// 2. Cooldown-guarded one-time reload helper for post-deploy ChunkLoadError
export function reloadOnceForChunkError() {
  const key = 'chunk-reload-at';
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last > 15_000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
}

export function AppShell() {
  const [route, setRoute] = useState('home');

  function navigate(next) {
    // Keep old route visible instead of flashing a jarring spinner!
    startTransition(() => setRoute(next));
  }

  return (
    <div>
      <nav>
        <button onClick={() => navigate('home')}>Home</button>
        {/* 3. Intent prefetch: chunk downloads BEFORE the user clicks! */}
        <button onMouseEnter={loadAdmin} onFocus={loadAdmin} onClick={() => navigate('admin')}>
          Admin
        </button>
        <button onMouseEnter={loadReports} onFocus={loadReports} onClick={() => navigate('reports')}>
          Reports
        </button>
      </nav>

      {/* 4. ErrorBoundary OUTSIDE Suspense + sized skeleton (0 CLS) */}
      <WidgetErrorBoundary name="Page" resetKey={route}>
        <Suspense fallback={<div style={{ minHeight: '60vh' }}>Loading page...</div>}>
          {route === 'home' && <HomePage />} {/* eager: protects LCP! */}
          {route === 'admin' && <AdminPage />}
          {route === 'reports' && <ReportsPage />}
        </Suspense>
      </WidgetErrorBoundary>
    </div>
  );
}

function HomePage() {
  return <h1>Home (loaded eagerly!)</h1>;
}`,
  walk: [
    "Sharing **`loadAdmin`** between `lazy(loadAdmin)` and `onMouseEnter`/`onFocus` prefetches the chunk on intent — zero duplicate downloads!",
    "`HomePage` stays **eagerly imported** so the initial LCP landing route never suffers a two-hop JS waterfall!",
    "`startTransition(() => setRoute(next))` keeps the current page visible during fast chunk loads instead of flashing a blank spinner.",
    "`reloadOnceForChunkError()` uses a `15 s` `sessionStorage` cooldown so post-deploy `ChunkLoadError` recovers cleanly without ever infinite-looping!"
  ],
  blocks: {
    main: ["jsx", "Route-level React.lazy + prefetch + startTransition"],
    intro: "In Vite apps, hook the one-time reload guard right into Vite's built-in preload event:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Vite built-in ChunkLoadError hook (main.tsx)",
        src: "window.addEventListener('vite:preloadError', (event) => {\n  event.preventDefault();\n  reloadOnceForChunkError();\n});",
        notes: [
          "Still retain old hashed assets on CDN for 24–72 h so most open tabs never even hit this fallback!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "prefetched", label: "Prefetched on hover? (1=yes, 0=no)", min: 0, max: 1, value: 1 },
      { id: "chunkDeleted", label: "Old chunk deleted by deploy? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.chunkDeleted) return `<b style="color:#f87171">ChunkLoadError!</b> Caught by ErrorBoundary / <code>vite:preloadError</code> -> <b>1-time guarded reload</b> fetches fresh HTML manifest (CDN retention prevents this completely!).`;
      return v.prefetched
        ? `<b style="color:#4ade80">Prefetched on hover:</b> chunk already in browser cache -> <b>instant navigation (0 spinner!)</b>.`
        : `<b>Lazy fetch on click:</b> downloads chunk after click (<code>startTransition</code> keeps previous route visible instead of flashing!).`;
    }
  },
  exercises: [
    [
      "Why must `lazy()` never sit inside a component body?",
      "A dev writes `function App() { const Settings = lazy(() => import('./Settings')); return <Settings />; }`. What happens on every state change?",
      "Component type identity.",
      "Every render creates a **brand-new lazy component type**, forcing React to unmount, show `<Suspense>` fallback, and remount over and over!"
    ],
    [
      "Adapt a named export for `React.lazy`",
      "`Charts.tsx` exports `export function RevenueChart()`. How do you lazy-load it without rewriting `Charts.tsx`?",
      "`React.lazy` requires `{ default }`.",
      "`const RevenueChart = lazy(() => import('./Charts').then(m => ({ default: m.RevenueChart })));`"
    ],
    [
      "Why guard `window.location.reload()` with `sessionStorage`?",
      "A user hits a `ChunkLoadError` while their Wi-Fi drops (or CDN is down). What happens without a cooldown flag?",
      "Reload → fail → reload...",
      "**Infinite browser refresh loop!** Storing a timestamp in `sessionStorage` caps recovery to **1 reload** per cooldown window."
    ]
  ],
  myths: [
    ["Splitting every tiny 2 KB component makes React apps faster.", "Over-splitting adds HTTP waterfalls & spinners — split **non-initial routes and heavy libs** first!"],
    ["You should `React.lazy`-load your homepage / LCP route too.", "That adds an extra `main.js → home.js` waterfall and **hurts LCP**!"],
    ["`React.lazy` works directly with named exports.", "It expects a **default export** — adapt named exports with `.then(m => ({ default: m.Name }))`."],
    ["Putting `lazy()` inside a component body is safe because ES modules cache.", "Even though the import caches, `lazy()` returns a **new React component type every render** -> unmount/remount loops!"],
    ["Reloading blindly on `ChunkLoadError` is always safe.", "Without a **`sessionStorage` cooldown**, a real CDN outage causes an infinite refresh loop!"]
  ],
  mistakes: [
    "Calling `React.lazy()` inside a component function body.",
    "Lazy-loading the initial landing/LCP route.",
    "Omitting `<ErrorBoundary>` outside `<Suspense>` (chunk error white-screens the app!).",
    "Wiping old hashed assets from CDN immediately on deploy (causes `ChunkLoadError` for open tabs!)."
  ],
  say: "Route-level code splitting gives the biggest initial-bundle reduction: I keep the initial LCP landing route eager so there is no extra round-trip waterfall, and lazily load secondary routes and heavy libraries like charts or editors with React.lazy declared strictly at module scope. I wrap routes in an Error Boundary outside Suspense with a height-matched skeleton to keep CLS at zero, adapt named exports via .then when needed, share the loader function with onMouseEnter and onFocus so chunks prefetch before click, and use startTransition so fast navigations never flash a blank spinner. For stale post-deploy ChunkLoadErrors, I defend at two layers: retain old hashed CDN chunks for 24 to 72 hours, and catch preload errors with a sessionStorage cooldown so recovery reloads at most once.",
  follow: [
    "Before and after splitting, I verify the actual chunk graph with rollup-plugin-visualizer or bundle analyzer rather than guessing, and watch out for nested lazy waterfalls where a route loads a tab that lazily loads a chart sequentially.",
    ["Why does `lazy()` inside a component body break?", "It returns a new component type on every render, causing React to unmount and remount the subtree endlessly."],
    ["How do you adapt a named export for `React.lazy`?", "Chain `.then((m) => ({ default: m.NamedExport }))` inside the dynamic import factory."],
    ["What are the 2 layers for handling post-deploy `ChunkLoadError`?", "Retaining old hashed CDN assets for 24–72 h (prevention) plus a `sessionStorage` cooldown-guarded one-time reload (recovery)."],
    ["Why use `startTransition` when switching lazy routes?", "Keeps the previous route visible while the new chunk downloads instead of flashing a jarring blank fallback spinner."]
  ],
  check: [
    ["Where must `React.lazy()` always be called?", "At **module scope** (outside any React component function)."],
    ["What export shape does `React.lazy()` expect from the resolved module?", "A **`default` export** (adapt named exports via `.then(m => ({ default: m.X }))`)."]
  ],
  quiz: [
    ["Why should you usually NOT `React.lazy`-load your initial landing/LCP route?", "Creates an extra sequential waterfall (`main.js` → `home.js`), hurting LCP."],
    ["Which Vite event fires when a dynamic-import chunk fails to load?", "`vite:preloadError`."],
    ["Why guard `window.location.reload()` with a `sessionStorage` timestamp?", "Prevents an **infinite refresh loop** if the CDN is down or the user is offline."],
    ["What user-intent events make lazy routes feel instant?", "Prefetching via `onMouseEnter` / `onFocus` on nav links."]
  ],
  keys: [
    "Split **secondary routes & heavy libs** first; keep the **LCP landing route eager**.",
    "Declare **`React.lazy()` at module scope**; wrap **`<ErrorBoundary>` outside `<Suspense>`**.",
    "**Prefetch on hover/focus** + **`startTransition`** + height-matched skeleton (**0 CLS**).",
    "Solve **`ChunkLoadError`** with **CDN asset retention** + **cooldown-guarded 1-time reload**."
  ],
  moreKeys: [
    "Adapt named exports via `.then((m) => ({ default: m.MyComp }))`.",
    "In Vite apps, centralize recovery inside `window.addEventListener('vite:preloadError', ...)`."
  ],
  rule: "Split routes at module scope, prefetch on intent, keep old CDN chunks, and reload at most once.",
  portal: {
    good: [
      "Declare `lazy()` at module scope, keep LCP route eager, prefetch on hover/focus, use `startTransition`.",
      "Defend `ChunkLoadError` with CDN retention + `sessionStorage` cooldown 1-time reload."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "bundlers"],
      src: "const loadAdmin = () => import('./AdminPage');\nconst AdminPage = lazy(loadAdmin); // module scope!\n// <button onMouseEnter={loadAdmin}>Admin</button>"
    }
  }
});
