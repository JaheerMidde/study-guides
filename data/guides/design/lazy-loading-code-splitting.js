registerGuide("lazy-loading-code-splitting", {
  id: "lazy-loading-code-splitting",
  track: "design",
  order: 10,
  level: "Easy",
  title: "Lazy loading and code splitting: what to defer, and how",
  concepts: ["performance", "bundling", "react", "architecture"],
  goal: "You will be able to trim initial JS and image weight cleanly — choosing route-based, component-based, and interaction-based code splitting, `React.lazy` with `Suspense` and `ErrorBoundary`, eager LCP hero images vs lazy below-the-fold media, and safe `ChunkLoadError` deploy recovery. The running example is a workspace app at `ops.example`.",
  expects: "This is a practical bundle-performance filter. A weak answer lazy-loads every tiny component or puts `loading='lazy'` on the LCP hero image. A strong candidate measures with a bundle visualizer first, splits routes and heavy rare libraries, prefetches on hover/focus, guards `React.lazy` with an ErrorBoundary, and retains old hashed CDN chunks to prevent `ChunkLoadError` spikes.",
  ask: [
    "How do **code splitting** and **lazy loading** improve load performance?",
    "What should you **defer** vs load **eagerly**?",
    "How do you handle **broken lazy chunks** right after a new deploy (**ChunkLoadError**)?"
  ],
  words: [
    ["Code splitting", "Breaking one giant JS bundle into smaller **chunks** downloaded only when needed (`import('./Chart.js')`)."],
    ["Dynamic `import()`", "Standard JS syntax returning a **Promise** — bundlers (Vite/Webpack) automatically split that module into its own chunk."],
    ["Route-based splitting", "Each URL route (`/admin`, `/settings`, `/checkout`) ships its own JS chunk — **biggest ROI first step**."],
    ["Component / interaction splitting", "Splitting heavy widgets behind a click (PDF viewer, code editor, map, CSV export, chart modal)."],
    ["`React.lazy` + `Suspense`", "Loads a split React component asynchronously while showing a **fallback skeleton** of matching size (0 CLS)."],
    ["`loading='lazy'` (media)", "Native HTML attribute delaying **below-the-fold** `<img>`/`<iframe>` downloads until near the viewport."],
    ["**Never lazy-load LCP.**", "Putting `loading='lazy'` on the **hero image** delays download until JS/layout runs — **tanks LCP**. Use **`fetchpriority='high'`**."],
    ["Prefetch on intent", "Triggering `import('./Modal')` on `onMouseEnter` / `onFocus` / idle so the chunk is ready **before the click finishes**."],
    ["Waterfalls (splitting trap)", "Parent chunk downloads → renders → *only then* discovers child lazy chunk (`A → B → C` sequential delays)."],
    ["`ChunkLoadError`", "User holding old `index.html` requests `Chart.abc123.js` **deleted by a new deploy** → `404`."],
    ["Vendor / tree shaking", "Removing **dead exported code** (tree shaking) & separating stable libraries (`vendor`) so long-term browser cache stays warm."],
    ["Bundle analyzer", "Visual treemap (`vite-bundle-visualizer` / `source-map-explorer`) showing *exact* KB inside every chunk."],
    ["FCP (First Contentful Paint)", "When the browser first renders any text or image from the DOM."],
    ["INP (Interaction to Next Paint)", "Core Web Vital measuring responsiveness to taps, clicks, and keystrokes (Good: `≤ 200 ms`)."]
  ],
  like: [
    "Packing a weekend backpack vs shipping your entire house on day one",
    "Carry what you need for today's hike; grab winter gear only if it snows.",
    [
      ["Eager critical bundle", "Water bottle, map, boots — **immediately visible LCP hero & main route**."],
      ["Route splitting", "Separate suitcases for Beach vs Ski trips — don't haul skis to the beach (`/admin` code on `/`)."],
      ["Prefetch on hover", "Unzipping the rain jacket bag as soon as you feel a **cloud** (`onMouseEnter`)."]
    ]
  ],
  flow: [
    "**Measure first:** run bundle analyzer → spot giant routes/libs (`chart.js`, `pdf`, `xlsx`)",
    "**Split #1 (biggest ROI):** **Route-based** chunks (`/admin`, `/settings`)",
    "**Split #2:** **Heavy interaction widgets** (modals, editors, export buttons)",
    "**Media:** **Eager + `fetchpriority='high'`** for LCP hero; **`loading='lazy'`** below the fold",
    "**Polish:** **prefetch on hover/intent** + **ErrorBoundary** for `ChunkLoadError`."
  ],
  who: ["Dynamic `import()`", "Route splitting", "Eager LCP hero", "Prefetch on intent", "`ChunkLoadError`"],
  read: "Split at **routes first**, then **heavy rarely-used widgets**, **never lazy-load the LCP image**, **prefetch on intent**, and **always guard `React.lazy` with an ErrorBoundary**.",
  explain: [
    "Shipping 2 MB of JavaScript upfront hurts users twice: slow **download** on mobile networks *and* slow **parse + compile + execute** on the main thread (hurting **FCP/LCP/INP**). **Code splitting** via standard dynamic **`import('./heavy.js')`** lets bundlers slice that monolith into smaller chunks loaded on demand.",
    "Always split in **ROI order**: **(1) Routes** (`/checkout`, `/admin`, `/analytics`) deliver the biggest win with minimal UX friction. **(2) Heavy interaction-gated libraries** (`Monaco Editor`, `PDF.js`, `xlsx`, charting libraries, rich date pickers) load when users open the drawer/tab — or **prefetch on hover/focus** so opening still feels instant. For images, remember the #1 mistake: **never put `loading='lazy'` on above-the-fold hero/LCP images** (use `loading='eager'` + **`fetchpriority='high'`** instead), and reserve `loading='lazy'` strictly for below-the-fold media (always with explicit **`width`/`height`** to prevent CLS).",
    "Finally, prepare for the **two production gotchas**: **(a) Nested waterfalls** (don't lazy-load 5 tiny sibling buttons separately — split meaningful boundaries), and **(b) `ChunkLoadError` after deploys** (a user with yesterday's HTML asks for a deleted hashed chunk — catch it in an **ErrorBoundary** and reload cleanly *once* with a `sessionStorage` loop guard)."
  ],
  steps: [
    [
      "Measure your real bundle before splitting blindly",
      "Run `rollup-plugin-visualizer`, `webpack-bundle-analyzer`, or **DevTools Coverage tab** to find top KB hogs.",
      "Optimizing a 2 KB helper wastes time; splitting a 400 KB charting lib cuts parse time immediately."
    ],
    [
      "Split **by route** first",
      "Wrap each route component in `React.lazy(() => import('./AdminPage'))` (or use Next.js / Vite Router automatic splitting).",
      "Landing-page visitors stop downloading `/admin` and `/settings` code they may never touch."
    ],
    [
      "Split **heavy interaction widgets** + **prefetch on intent**",
      "Dynamic-`import()` modals, editors, and export libs (`xlsx`) — warm the chunk on **`onMouseEnter`** / **`onFocus`**.",
      "Tiny initial bundle **and** zero visible spinner when the user actually clicks."
    ],
    [
      "Keep **LCP media eager**, lazy-load below the fold",
      "Above-the-fold hero: `width`/`height` + **`fetchpriority='high'`** (NO `loading='lazy'`). Below the fold: `loading='lazy'` + `decoding='async'`.",
      "Lazy-loading the LCP image is one of the fastest ways to accidentally add **+500 ms to LCP**."
    ],
    [
      "Guard `Suspense` with **skeleton sizing** + **ErrorBoundary**",
      "Match fallback dimensions to avoid **CLS**, and handle network/deploy failures with a friendly **Retry / Reload**.",
      "A rejected `import()` crashes the entire React tree unless caught by an **ErrorBoundary**."
    ],
    [
      "Handle **`ChunkLoadError` on deploys** without reload loops",
      "Catch chunk failure → check `sessionStorage.getItem('reloaded_for_chunk')` → reload once to grab fresh `index.html`.",
      "Also keep **previous build's hashed assets on CDN for 24–72 h** so in-flight sessions rarely `404` at all."
    ]
  ],
  detail: {
    gives: "Faster initial load, lower main-thread JS parse time (better INP), and smaller mobile data bills.",
    not: "Over-splitting into 200 tiny 1 KB chunks causes HTTP waterfalls and slower interactive transitions — split at meaningful UX boundaries."
  },
  tables: [
    {
      at: 3,
      title: "What to load eagerly vs lazy-load vs prefetch",
      head: ["Asset / Feature", "Strategy", "Why"],
      rows: [
        ["**Hero / LCP image**", "**Eager + `fetchpriority='high'`**", "Lazy-loading directly delays LCP."],
        ["**Above-the-fold route UI**", "**Eager**", "Immediate paint, zero flash"],
        ["**Other routes (`/admin`)**", "**Route split (`import()`)**", "Biggest KB win with clean nav boundary"],
        ["**Chart modal / PDF / CSV**", "**Interaction split + hover prefetch**", "Rarely opened, often 200–500 KB"],
        ["**Below-the-fold images**", "**`loading='lazy'` + dimensions**", "Saves bandwidth + 0 CLS"]
      ],
      note: "Always pair lazy **`<img>`** with explicit **`width`/`height`** (or `aspect-ratio`) so the page never jumps."
    }
  ],
  more: {
    6: {
      how: "Guard one-time auto-reload on `ChunkLoadError` so a permanent offline error never causes an infinite reload loop:",
      lang: "js",
      code: "function shouldReloadOnce(alreadyReloaded, isChunkError) {\n  if (!isChunkError) return false;\n  return !alreadyReloaded;\n}\nconsole.log('first chunk 404:', shouldReloadOnce(false, true));\nconsole.log('second attempt:', shouldReloadOnce(true, true));\nconsole.log('normal bug:', shouldReloadOnce(false, false));",
      out: "first chunk 404: true\nsecond attempt: false\nnormal bug: false",
      see: "Reloads **at most once** to grab fresh `index.html`, then surfaces a clean retry UI instead of looping forever.",
      trade: "Even better: retain old hashed chunks on your CDN for 24–72 h to prevent most `404`s entirely."
    }
  },
  staff: [
    "**Failure mode: deleting old hashed chunks immediately on deploy.** On `ops.example`, tabs left open overnight still request yesterday's `/assets/*.js` hashes. Retaining previous release assets on CDN for 24–72 hours prevents most `ChunkLoadError` `404`s.",
    "**Trade-off: over-splitting hurts compression and latency.** Turning fifty 2 KB components into separate chunks lowers gzip/brotli efficiency and creates nested `Suspense` waterfalls — split meaningful route or heavy-library boundaries.",
    "**Named-export wrapper:** `React.lazy` requires a `default` export, so wrap named exports via `.then(m => ({ default: m.MyModal }))`.",
    "**Parallel hints:** Vite emits `<link rel='modulepreload'>` automatically for critical split chunks so browsers fetch them in parallel instead of discovering them late."
  ],
  deeper: {
    titles: [
      "Preventing `ChunkLoadError`: additive CDN deploys + 1-shot reload guard",
      "Avoiding **nested `React.lazy` waterfalls** (`modulepreload`)",
      "Prefetch on hover/focus/idle (`requestIdleCallback`)",
      "Tree shaking traps (`import _ from 'lodash'` vs ESM subpaths)"
    ],
    next: ["critical-rendering-path", "http-caching-etag", "design-csr-ssr-ssg-isr"]
  },
  practice: {
    title: "High-ROI splitting order",
    after: 1,
    points: [
      ["1. Routes first", "Split `/admin`, `/settings`, `/checkout` before anything else."],
      ["2. Giant rare libs", "Move `xlsx`, `pdf`, `monaco`, `echarts` behind `import()` + hover prefetch."],
      ["3. Images cleanly", "**Never** lazy-load LCP hero; **always** lazy-load below-the-fold with dimensions."]
    ]
  },
  senior: {
    layers: {
      title: "Bundle & splitting checklist",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Huge initial JS", "All routes/libs in 1 chunk", "Route split + dynamic `import()`"],
        ["Slow LCP image", "`loading='lazy'` on hero", "Remove lazy, add **`fetchpriority='high'`**"],
        ["Post-deploy white screen", "`ChunkLoadError` `404`", "Keep old CDN assets + ErrorBoundary 1-shot reload"],
        ["Slow modal click", "Chunk starts on click", "Prefetch `import()` on `onMouseEnter` / `onFocus`"]
      ],
      note: "Tree-shaking only works on **ES modules** (`import/export`), not CommonJS `require()`!"
    },
    groups: [
      [
        "Non-obvious CSS/JS rule",
        [
          ["Don't over-split.", "Splitting 50 tiny 2 KB components hurts **compression ratio** and causes request overhead — split chunky routes/features."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Coverage tab (spot >50% unused JS bytes) + **Bundle visualizer** + Lighthouse **LCP element** (`lazy` warning)."
    ],
    code: {
      lang: "js",
      src: "// Prefetch heavy chunk on hover so clicking opens instantly!\nconst loadChart = () => import('./HeavyChart');\nbutton.addEventListener('mouseenter', loadChart, { once: true });",
      see: "Dynamic `import()` caches the resolved module promise automatically — clicking reuses the fetched chunk."
    },
    add: "Senior engineers split by **measured ROI (routes → heavy libs → media)**, flag **never lazy-loading LCP**, use **intent prefetching**, prevent **nested waterfalls**, and solve **`ChunkLoadError` via additive deploys + ErrorBoundary 1-shot reload**."
  },
  sources: [
    ["MDN: Dynamic `import()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import"],
    ["web.dev: Reduce JavaScript Payloads with Code Splitting", "https://web.dev/articles/reduce-javascript-payloads-with-code-splitting"],
    ["MDN: Lazy loading images (`loading='lazy'`)", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading"]
  ],
  code: `// React-style lazy loading + hover prefetch + safe 1-shot deploy reload
function createLazyLoader(importFn) {
  let promise = null;
  const preload = () => {
    if (!promise) promise = importFn();
    return promise;
  };
  return { preload };
}

// Usage: warm the chunk on hover/focus before click!
const csvExport = createLazyLoader(async () => ({ exportCsv: rows => rows.join(",") }));
csvExport.preload().then(mod => console.log("preloaded:", mod.exportCsv(["a", "b"])));

// Verify browser cache deduplication: second preload returns exact same Promise
const p1 = csvExport.preload();
const p2 = csvExport.preload();
console.log("same promise:", p1 === p2);`,
  walk: [
    "`createLazyLoader` caches the **`import()` Promise** so hovering 5 times fetches the chunk **only once**.",
    "Hook `.preload()` to **`onMouseEnter`**, **`onFocus`**, or `requestIdleCallback` for instant clicks.",
    "Always wrap `React.lazy` routes/modals inside **`<ErrorBoundary>`** and **`<Suspense fallback={<Skeleton />}>`**.",
    "Remember to add **`width`/`height`** on lazy images so late loads never trigger **CLS**."
  ],
  blocks: {
    main: ["js", "Memoized lazy loader with hover prefetch"],
    intro: "Compare eager LCP hero HTML vs lazy below-the-fold HTML:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "Right vs wrong image loading attributes",
        src: "<!-- Hero / LCP image: NEVER loading='lazy'! -->\n<img src=\"/hero.avif\" width=\"1200\" height=\"675\" fetchpriority=\"high\" alt=\"Banner\" />\n\n<!-- Below the fold: lazy + explicit dimensions (0 CLS) -->\n<img src=\"/card.avif\" width=\"400\" height=\"300\" loading=\"lazy\" decoding=\"async\" alt=\"Item\" />",
        notes: [
          "Explicit `width`/`height` lets the browser reserve exact space before bytes arrive — **0 CLS**."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting size and usage sliders for `ops.example`, predict whether an above-the-fold hero or a 180 KB modal used by 15% of visitors should be code-split.",
    controls: [
      { id: "isLcp", label: "Above-the-fold LCP image/UI? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "sizeKB", label: "Feature JS size (KB)", min: 5, max: 500, value: 180 },
      { id: "usedPct", label: "% of visitors who open it", min: 5, max: 100, value: 15 }
    ],
    run: v => {
      if (v.isLcp) return "Strategy: <b class='is-good'>Eager + <code>fetchpriority='high'</code></b> (never lazy-load LCP).";
      if (v.sizeKB >= 80 && v.usedPct <= 40) return `Strategy: <b class='is-info'>Code split + prefetch on hover</b> (${v.sizeKB} KB used by only ${v.usedPct}%).`;
      if (v.sizeKB < 20) return `Strategy: <b class='is-warn'>Keep bundled</b> (${v.sizeKB} KB is too tiny — splitting adds request overhead).`;
      return `Strategy: <b class='is-accent'>Route/feature split + ErrorBoundary</b> (good ROI for ${v.sizeKB} KB chunk).`;
    }
  },
  exercises: [
    [
      "Why did adding `loading='lazy'` to the hero banner make LCP **slower**?",
      "When does the browser start fetching a `loading='lazy'` image?",
      "After layout.",
      "The browser delays fetching lazy images until layout confirms they intersect the viewport — pushing the **LCP hero** download way later. Use **`fetchpriority='high'`** and NO `loading='lazy'`."
    ],
    [
      "A user left yesterday's tab open, you deployed a new build, and now clicking Settings crashes with `ChunkLoadError`. Why?",
      "What changed on your CDN?",
      "Content hash.",
      "Old `index.html` asks for `Settings.oldHash.js`, which your deploy **deleted**. Fix: **retain old hashed chunks 24–72 h** + catch in ErrorBoundary for a **1-shot reload**."
    ],
    [
      "Should you split a 1.5 KB icon component into its own lazy chunk?",
      "Think about HTTP/compression overhead.",
      "ROI.",
      "**No.** Tiny chunks waste round trips and compress worse than bundling together. Split **routes** and **heavy libraries (50 KB+)**."
    ]
  ],
  myths: [
    ["Put `loading='lazy'` on every `<img>` for better performance.", "False — putting it on the **above-the-fold LCP hero** *hurts* LCP dramatically."],
    ["Split every single component with `React.lazy`.", "False — over-splitting creates **request waterfalls** and poor gzip/brotli compression."],
    ["`React.lazy` handles network/deploy failures automatically.", "False — a rejected `import()` throws and needs an **ErrorBoundary**."],
    ["Lazy chunks always feel sluggish when clicked.", "Not if you **prefetch `import()` on `onMouseEnter` / `onFocus`**."],
    ["Deleting old hashed JS files right after deploy is always safe.", "False — open tabs still reference old chunk hashes and hit **`ChunkLoadError` `404`**."]
  ],
  mistakes: [
    "Lazy-loading the LCP hero image.",
    "Forgetting `<ErrorBoundary>` around `<Suspense>` / `React.lazy`.",
    "Auto-reloading on `ChunkLoadError` without a `sessionStorage` 1-shot guard (infinite loop).",
    "Importing all of `lodash`/`moment` instead of lean tree-shakeable ESM utilities."
  ],
  say: "On `ops.example`, I measure with a bundle analyzer first, then split routes (`/admin`, `/settings`) and heavy rare widgets (`xlsx`, PDF viewer, charts) — leaving tiny helpers bundled to avoid waterfalls. Below-the-fold images get `loading='lazy'` with explicit dimensions, while the LCP hero stays eager with `fetchpriority='high'`. Hover or focus prefetches split chunks before clicks. I wrap `React.lazy` in a sized `Suspense` and an `ErrorBoundary` with a one-shot reload guard for `ChunkLoadError`, and keep old hashed CDN chunks for 24–72 hours.",
  follow: [
    "Nested Suspense boundaries can also create sequential A-then-B-then-C waterfalls; Vite's automatic modulepreload hints and hoisting route splits prevent that.",
    ["How do you use `React.lazy` with a **named export**?", "`React.lazy(() => import('./Mod').then(m => ({ default: m.MyComp })))`."],
    ["What's the #1 fix for **`ChunkLoadError` after a deploy**?", "Keep the **previous release's hashed chunks on the CDN** (additive deploy) + **ErrorBoundary 1-shot reload** guarded by `sessionStorage`."],
    ["Why do **`width`/`height`** matter on lazy images?", "Lets the browser reserve exact aspect ratio before pixels load — **prevents CLS**."],
    ["When does `import()` run if you trigger it on **`onMouseEnter`**?", "Immediately on hover (and the browser/module graph caches the promise so clicking reuses it instantaneously)."]
  ],
  check: [
    ["Why did adding `loading='lazy'` to the hero banner on `ops.example` make LCP slower?", "The browser waits for layout to confirm visibility before starting the hero fetch; keep the LCP hero eager with `fetchpriority='high'`."],
    ["Why do open tabs crash with `ChunkLoadError` right after a new deploy to `ops.example`?", "Yesterday's `index.html` requests a hashed chunk deleted by the new deploy; retain old hashed assets 24–72 hours and add a one-shot ErrorBoundary reload."]
  ],
  quiz: [
    ["Why is splitting a 1.5 KB icon component into its own `React.lazy` chunk usually a net loss?", "It adds round-trip overhead and reduces gzip/brotli compression efficiency; split routes and large libraries instead."],
    ["What breaks if you auto-reload on `ChunkLoadError` without checking a `sessionStorage` flag?", "A persistent offline or `404` failure traps the user in an infinite reload loop."],
    ["How would you make a 200 KB lazy chart modal open instantaneously when a user clicks its button?", "Prefetch the dynamic `import()` on `onMouseEnter` and `onFocus`, reusing the cached Promise on click."],
    ["Why does `import _ from 'lodash'` defeat tree shaking compared to ES module subpaths?", "Tree shaking requires static ES module imports/exports (`import/export`), not CommonJS objects bundled wholesale."]
  ],
  keys: [
    "**Measure first** → split **routes**, then **heavy rare widgets** (`50 KB+`), don't over-split tiny code.",
    "**Never lazy-load LCP:** hero gets **`fetchpriority='high'`**; below-the-fold gets **`loading='lazy'` + dimensions**.",
    "**Instant feel:** prefetch dynamic `import()` on **`onMouseEnter` / `onFocus`**.",
    "**Resilience:** `<ErrorBoundary>` + `<Suspense>` + **additive CDN deploys** + 1-shot `ChunkLoadError` reload."
  ],
  moreKeys: [
    "Tree shaking requires **ES modules** (`import`/`export`), not CommonJS `require()`.",
    "`modulepreload` hints let Vite fetch split dependencies in parallel."
  ],
  rule: "Split routes and heavy rare libs, prefetch on intent, keep LCP eager, and retain old hashed chunks across deploys.",
  portal: {
    good: [
      "Measure → route split → heavy widget split + hover prefetch. Never lazy-load LCP hero.",
      "Wrap `React.lazy` in `<ErrorBoundary>` + sized `<Suspense>`; keep old hashed CDN chunks to prevent `ChunkLoadError`."
    ],
    code: {
      lang: "js",
      tags: ["performance", "bundling", "react"],
      src: "const Admin = React.lazy(() => import('./AdminPage'));\n// Prefetch on hover: onMouseEnter={() => import('./AdminPage')}"
    }
  }
});
