registerGuide("lcp-38s-nextjs-pdp", {
  id: "lcp-38s-nextjs-pdp",
  track: "react",
  order: 26,
  level: "Hard",
  title: "Break down and fix a 3.8 s LCP on a Next.js App Router product page",
  concepts: ["react", "nextjs", "lcp", "performance"],
  goal: "You will be able to **decompose a `3.8 s` LCP down to `< 1.8 s`** (Good!) on a Next.js App Router Product Detail Page (PDP) using Google's **exact 4 LCP sub-parts** (**TTFB**, **Resource load delay**, **Resource load duration**, **Element render delay**), applying targeted fixes for **server waterfalls**, **`preload` + `fetchPriority='high'`**, **AVIF/WebP + `sizes`**, **blocking CSS/JS**, and **client-only hero rendering**!",
  expects: "Flagship Hard Next.js performance interview. Interviewers instantly reward candidates who **refuse to jump straight to 'compress the image!'** — image download is often *less than 20%* of a `3.8 s` LCP! Break it down into all **4 sub-parts** first, then kill the biggest bar!",
  ask: [
    "LCP on a Next.js App Router product page is **`3.8 s`**. Break it down into the **4 LCP sub-parts**.",
    "Why can **Element render delay** or **Resource load delay** hurt LCP *more* than image file size?",
    "How do you fix **server waterfalls** inside a Next.js App Router `page.tsx`?",
    "Give the exact checklist to bring that PDP hero image from `3.8 s` to `< 1.8 s`."
  ],
  words: [
    ["LCP 4 sub-parts", "**TTFB** + **Resource load delay** + **Resource load duration** + **Element render delay** — always sum to **100%** of LCP!"],
    ["**TTFB** (Time to First Byte)", "From navigation start until the browser receives byte #1 of HTML (slow server DB queries, uncached SSR, missing CDN, sequential `await` waterfalls!)."],
    ["**Resource load delay**", "Gap between TTFB and when the browser *starts* downloading the LCP image (hero hidden inside JS/CSR, `loading='lazy'`, CSS background-image!)."],
    ["**Resource load duration**", "Actual network time to download the LCP image bytes (oversized PNG/JPEG, missing AVIF/WebP, wrong `sizes`, missing CDN/edge!)."],
    ["**Element render delay**", "Gap after the image *already finished downloading* until it actually paints (blocked by huge JS hydration, render-blocking CSS, or `opacity: 0` fade-in animation!)."],
    ["Server waterfall", "Sequential `await getProduct(); await getPrice(); await getReviews();` — sums latencies instead of running **`Promise.all`**!"],
    ["`<Suspense>` streaming", "Letting the slow reviews/recommendations stream *after* the fast SSR hero HTML flushes immediately!"],
    ["`next/image` `preload` (was `priority`)", "Next.js 16 deprecates `priority` in favor of **`preload`** (inserts `<link rel='preload'>` in `<head>`). Pair it with **`fetchPriority='high'`** so the browser prioritizes the hero request!"],
    ["Preload scanner", "Fast browser parser scanning raw HTML bytes for `<img src>` / `<link rel='preload'>` **before** JS executes!"],
    ["`sizes` attribute", "Tells the browser the hero's *actual rendered width* (`(max-width: 768px) 100vw, 50vw`) so mobile doesn't download the `1920px` desktop image!"],
    ["Render-blocking JS/CSS", "Large client bundles or CSS files delaying first paint even after the hero image bytes arrived."],
    ["`opacity: 0` hero fade-in", "Classic self-inflicted LCP killer: hiding the hero image at `opacity: 0` until JS mounts/animates adds **+600–1,200 ms** of Element render delay!"]
  ],
  like: [
    "Timing a pizza delivery from phone call to first bite",
    "You will never blindly blame 'image compression' again!",
    [
      ["**TTFB** (`950 ms`)", "Restaurant leaves you on hold before even starting to cook (sequential server `await`s!)."],
      ["**Load delay** (`1,100 ms`)", "Driver waits outside for the JS map app to boot before starting the drive (client-only hero / `loading='lazy'`!)."],
      ["**Load duration** (`650 ms`)", "Actual drive across town (image KB — **only 17% of the 3.8 s!**)."],
      ["**Render delay** (`1,100 ms`)", "Pizza sits **hot on your table** while JS finishes hydrating & fading it from `opacity: 0` to `1`!"]
    ]
  ],
  flow: [
    "Measure exact **4 LCP sub-parts** (CrUX / DevTools Performance -> LCP Breakdown / `web-vitals/attribution`)",
    "**Cut TTFB (`950 → 200 ms`):** `Promise.all` parallel fetches, cache/ISR static product data, stream slow sections via `<Suspense>`",
    "**Cut Load Delay (`1100 → 50 ms`):** SSR hero in initial HTML, **no `loading='lazy'`**, `preload` + `fetchPriority='high'`!",
    "**Cut Load Duration (`650 → 250 ms`):** AVIF/WebP, accurate `sizes`, edge CDN, `preconnect` image origin",
    "**Cut Render Delay (`1100 → 100 ms`):** remove hero `opacity: 0`, trim `'use client'` bundle, keep hero Server Component!"
  ],
  who: ["4 LCP sub-parts", "parallel + stream", "`preload` + no lazy", "accurate `sizes`", "no `opacity: 0`"],
  read: "Never guess 'compress the image' — **split `3.8 s` into its 4 sub-parts**, fix **TTFB (parallel/cache/stream)**, **Load Delay (SSR + `preload`)**, **Duration (AVIF + `sizes`)**, and **Render Delay (no `opacity: 0`, thin client JS)**!",
  explain: [
    "When a Next.js App Router product page has **`3.8 s` LCP**, compressing the hero JPEG might save only `250 ms` — leaving LCP at **`3.55 s` (still terrible!)**. Always split `3,800 ms` into Google's **4 LCP sub-parts** first (via DevTools Performance → *LCP breakdown* or `web-vitals/attribution`): **TTFB**, **Resource load delay**, **Resource load duration**, and **Element render delay**.",
    "On App Router PDPs, each bar has a signature root cause: **(1) Slow TTFB** = sequential `await` waterfalls (fix: **`Promise.all`** + cache product specs + wrap slow reviews/inventory in **`<Suspense>`** so hero HTML streams first!); **(2) High Load Delay** = hero rendered client-side, via CSS `background-image`, or `loading='lazy'` (fix: SSR the hero `<Image preload fetchPriority='high' sizes='...' />` so the HTML preload scanner starts fetching at byte 1!); **(3) High Load Duration** = oversized desktop PNG served to mobile (fix: AVIF/WebP + accurate `sizes` + CDN `preconnect`); **(4) High Render Delay** = giant `'use client'` hydration bundle or `opacity: 0` entrance fade hiding an already-downloaded hero!"
  ],
  steps: [
    [
      "Step 1: Measure the exact 4 LCP sub-parts",
      "Use **Chrome DevTools Performance (mobile 4× CPU + slow 4G)** and **`web-vitals/attribution`** (`timeToFirstByte`, `resourceLoadDelay`, `resourceLoadDuration`, `elementRenderDelay`).",
      "Attack the **largest bar first** — measurable wins beat guessing!"
    ],
    [
      "Step 2: Slash **TTFB** (eliminate server waterfalls)",
      "Replace sequential `await getProduct(); await getPricing(); await getReviews();` with **`Promise.all`** for critical hero data. Move **non-critical slow sections** (reviews, recommendations, stock badges) behind **`<Suspense>`** so hero HTML flushes immediately!",
      "Cache/ISR stable product copy (`cacheTag` / `revalidate`) at CDN edge; keep only live price/stock dynamic."
    ],
    [
      "Step 3: Slash **Resource Load Delay** (instant discovery)",
      "Render the hero image inside **Server Component HTML** (never behind `'use client'` `useEffect` fetch or CSS `background-image`!).",
      "Add **`preload` + `fetchPriority='high'`** on the LCP `<Image />` (`priority` is deprecated in Next.js 16) — **never `loading='lazy'`** on the hero!"
    ],
    [
      "Step 4: Slash **Resource Load Duration** (smaller bytes, faster pipe)",
      "Set accurate **`sizes='(max-width: 768px) 100vw, 50vw'`** so mobile doesn't download a 1920px image, serve **AVIF/WebP**, host behind an edge CDN, and add `<link rel='preconnect'>` if images sit on a separate domain.",
      "A phone should not download a picture made for a large screen."
    ],
    [
      "Step 5: Slash **Element Render Delay** (paint immediately!)",
      "Remove any **`opacity: 0` fade-in** or JS-driven carousel waiting to hydrate before showing image #1! Move heavy client JS (variant configurator, reviews editor, chat widget) out of the initial critical bundle so hydration finishes fast.",
      "The image may already be there, and the user still can't see it because the page waits for JavaScript."
    ],
    [
      "Step 6: Verify & lock budget in Lab + Field",
      "Target healthy sub-part ratios: TTFB `≤ 40%`, Load delay `< 10%`, Load duration `≤ 40%`, Render delay `< 10%` — bringing **`3.8 s` → `~1.3–1.8 s` (Good!)** in both Lab and p75 mobile RUM!",
      "Without a limit, the next release can quietly undo all of this work."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Four LCP bars on a 3.8 s product page",
      boxes: {
        ttfb: ["1. TTFB: 950 -> 220", 0, 1],
        ldel: ["2. Delay: 1100 -> 60", 1, 1],
        ldur: ["3. Dur: 650 -> 260", 2, 1],
        rdel: ["4. Render: 1100 -> 110", 3, 1],
        sum: ["Total: 3.8s -> 0.65s", 4, 1]
      },
      arrows: [["ttfb", "ldel"], ["ldel", "ldur"], ["ldur", "rdel"], ["rdel", "sum"]],
      frames: [
        {
          caption: "Bar 1 (TTFB): Replace sequential `await`s with `Promise.all`, cache product specs, and stream slow reviews inside `<Suspense>`.",
          on: ["ttfb"],
          hide: ["ldel", "ldur", "rdel", "sum"]
        },
        {
          caption: "Bar 2 (Load delay): Render the hero `<Image preload fetchPriority=\"high\" />` in initial Server HTML so the preload scanner finds it at byte 1.",
          on: ["ttfb", "ldel"],
          hide: ["ldur", "rdel", "sum"]
        },
        {
          caption: "Bar 3 (Load duration): Serve AVIF/WebP with accurate `sizes` (`(max-width: 768px) 100vw, 50vw`) so phones never fetch desktop widths.",
          on: ["ldel", "ldur"],
          hide: ["rdel", "sum"]
        },
        {
          caption: "Bar 4 (Render delay): Remove `opacity: 0` fade-ins and push heavy client JS widgets out of the critical hydration path.",
          on: ["ldur", "rdel", "sum"]
        }
      ]
    },
    gives: "Predictable reduction of a Poor `3.8 s` PDP LCP down into `< 1.8 s` Good territory across real mobile users.",
    not: "Adding `preload` / `fetchPriority='high'` to **5 different images** breaks prioritization — mark **only the 1 true LCP hero image**!"
  },
  tables: [
    {
      at: 1,
      title: "Example `3.8 s` → `1.1 s` LCP breakdown",
      head: ["LCP Sub-part", "Before", "Top culprit", "Fix", "After"],
      rows: [
        ["**TTFB**", "`950 ms`", "Sequential `await`s, waiting on reviews", "`Promise.all` + ISR + `<Suspense>` reviews", "**`220 ms`**"],
        ["**Load delay**", "`1,100 ms`", "Hero hidden in `'use client'` + `loading='lazy'`", "SSR hero + `preload` + `fetchPriority='high'`", "**`60 ms`**"],
        ["**Load duration**", "`650 ms`", "Missing `sizes` (huge PNG to mobile)", "AVIF/WebP + accurate `sizes` + CDN", "**`260 ms`**"],
        ["**Render delay**", "`1,100 ms`", "`opacity: 0` fade + bloated JS hydration", "Show immediately + trim `'use client'`", "**`110 ms`**"],
        ["**Total LCP**", "**`3,800 ms`**", "All 4 stacked up", "Fix biggest bars first!", "**`650–1,400 ms`**"]
      ],
      note: "Image file size was only **`650 ms` (17%)** of the `3.8 s` — fixing *only* image compression would have completely failed!"
    }
  ],
  more: {
    2: {
      how: "Compare exact total latency of sequential server waterfalls vs `Promise.all` + `<Suspense>` streaming:",
      lang: "js",
      code: "const tProduct = 180, tPrice = 140, tReviews = 630;\nconst seq = tProduct + tPrice + tReviews; // waits for slow reviews!\nconst streamedHero = Math.max(tProduct, tPrice); // reviews stream later in <Suspense>!\nconsole.log(`Waterfall: ${seq}ms | Parallel+Suspense hero TTFB: ${streamedHero}ms (${(seq/streamedHero).toFixed(1)}x faster!)`);",
      out: "Waterfall: 950ms | Parallel+Suspense hero TTFB: 180ms (5.3x faster!)",
      see: "Parallelizing critical fetches and streaming slow reviews cuts server wait from **`950 ms → 180 ms` (5.3× faster)**!"
    }
  },
  staff: [
    "**Don't overuse `preload` / `fetchPriority='high'`!** Marking every thumbnail and avatar high-priority causes them to fight the hero image for bandwidth — mark **exactly 1** LCP image!",
    "**Watch `preload` + `next/image` duplication:** if you manually write `<link rel='preload' href='...'>` with a *different* URL/srcset than `<Image>`, the browser **downloads the hero twice**!",
    "**Inspect `next/image` `sizes`:** forgetting `sizes` with `fill` forces the browser to assume **`100vw`** — downloading a `1200–1920px` file on a `400px` card or half-width desktop column!",
    "**Watch third-party cookie/overlay banners** covering the viewport at load — sometimes a giant full-screen **cookie modal** accidentally *becomes* the LCP element instead of the product photo!"
  ],
  deeper: {
    titles: [
      "Preventing double-downloads from mismatched `<link rel='preload'>`",
      "Streaming non-critical PDP sections behind `<Suspense>`",
      "Why hero `opacity: 0` fade-ins sabotage Element Render Delay",
      "When a giant cookie banner accidentally steals your LCP element"
    ],
    next: ["core-web-vitals-lcp-inp-cls", "cls-regression-nextjs-catalog", "tame-third-party-scripts"]
  },
  practice: {
    title: "Next.js App Router PDP LCP checklist",
    after: 1,
    points: [
      ["1. Parallelize & stream", "`Promise.all` for critical data; wrap reviews/recs in `<Suspense>`."],
      ["2. Hero in Server HTML", "`preload` + `fetchPriority='high'` + exact `sizes` (ONLY on hero!)."],
      ["3. Paint frame 1 immediately", "No `opacity: 0` fade-in; push heavy widgets off critical JS bundle."]
    ]
  },
  senior: {
    layers: {
      title: "PDP `3.8 s → < 1.8 s` blueprint",
      head: ["Sub-part", "Target share", "Key App Router lever"],
      rows: [
        ["**TTFB**", "`≤ 40%`", "Edge cache/ISR + `Promise.all` + `<Suspense>` slow sections"],
        ["**Load delay**", "`< 10%`", "Server-rendered hero `<Image preload fetchPriority='high' />` (never lazy / CSR!)"],
        ["**Load duration**", "`≤ 40%`", "AVIF/WebP + accurate `sizes` + image CDN `preconnect`"],
        ["**Render delay**", "`< 10%`", "No `opacity: 0` animation + keep hero out of `'use client'` bloat"]
      ],
      note: "Always verify **`attribution.element`** — make sure a cookie banner or loader text isn't mistakenly reported as LCP!"
    },
    groups: [
      [
        "Non-obvious double-download trap",
        [
          ["Manual preload mismatch", "Adding `<link rel='preload' href='/hero.jpg'>` while `<Image>` requests `/_next/image?url=...&w=1080` downloads **both** files!"]
        ]
      ]
    ],
    measure: [
      "**Confirm:** check `web-vitals/attribution` (`element`, 4 sub-parts) across real mobile p75 — target **`≤ 1.8 s`** (well under `2.5 s`!)."
    ],
    code: {
      lang: "js",
      src: "const parts = { ttfb: 950, loadDelay: 1100, loadDur: 650, renderDelay: 1100 };\nconst total = Object.values(parts).reduce((a, b) => a + b, 0);\nconsole.log('Total:', total + 'ms | Image download %:', Math.round((parts.loadDur / total) * 100) + '%');",
      see: "`Total: 3800ms | Image download %: 17%` — proving why compression alone never fixes a 3.8 s LCP!"
    },
    add: "Senior/Staff engineers **decompose `3.8 s` into all 4 LCP sub-parts** (showing image download is often only ~17%), fix **TTFB via `Promise.all` + ISR + `<Suspense>`**, ensure **HTML preload-scanner discovery**, warn against **overusing `preload` / `fetchPriority='high'` & manual preload double-downloads**, and remove **`opacity: 0` hero animations**."
  },
  scenario: {
    title: "compressing the hero image from 400 KB to 80 KB barely moves a 3.8 s LCP",
    text: [
      "Your Next.js App Router product page has a 3.8-second LCP on mobile. The team converts the hero JPEG to AVIF, cutting transfer size by 80% — yet LCP only drops from `3.8 s` to `3.4 s`. Everyone is puzzled.",
      "You open DevTools Performance -> LCP breakdown and see why: image download was only `650 ms` (17%). The real damage was sequential server `await`s (`950 ms` TTFB), a client-only hero image discovered late (`1,100 ms` load delay), and an `opacity: 0` fade-in waiting on hydration (`1,100 ms` render delay)."
    ],
    code: {
      lang: "jsx",
      src: "export default async function ProductPage({ params }) {\n  const { slug } = await params;\n  const product = await getProduct(slug);   // waits...\n  const price = await getLivePrice(slug);   // waits...\n  const reviews = await getReviews(slug);   // 630 ms blocker above the fold!\n  return <ClientHero image={product.hero} />; // discovered only after JS hydrates!\n}"
    },
    asks: [
      "What are the 4 LCP sub-parts, and why must you measure them before optimizing?",
      "In Next.js 16, why do we use `preload` + `fetchPriority=\"high\"` instead of the deprecated `priority` prop?",
      "How do you ensure a cookie banner or manual `<link rel=\"preload\">` doesn't sabotage your fix?"
    ]
  },
  prereqs: ["seo-metadata-assets", "core-web-vitals-lcp-inp-cls", "tame-third-party-scripts"],
  edge: [
    {
      q: "Does `preload` on `<Image>` automatically set `fetchPriority=\"high\"`?",
      a: "No! Per the Next.js 16 `<Image>` docs, `preload` inserts a `<link rel=\"preload\">` in `<head>` using the browser's default priority. Add `fetchPriority=\"high\"` alongside it so Next.js forwards high priority to both the preload hint and the `<img>` element."
    },
    {
      q: "Should you combine `preload` with `loading=\"lazy\"` or `loading=\"eager\"`?",
      a: "Never combine `preload` with `loading`. If you only want to turn off lazy loading for an above-the-fold image (without a `<head>` preload link), use `loading=\"eager\"` + `fetchPriority=\"high\"` instead."
    },
    {
      q: "Why shouldn't you use `preload` when different viewports show completely different hero images?",
      a: "The preload hint runs unconditionally before CSS media queries match, risking wasting bandwidth on the wrong image. Use `loading=\"eager\"` + `<picture>`/`sizes` when the LCP candidate changes by viewport."
    },
    {
      q: "How do you confirm a cookie banner didn't silently steal your LCP?",
      a: "Log `attribution.element` from `web-vitals/attribution`. If it prints your consent overlay instead of your product `<img>`, fixing the hero image won't move field LCP until the banner shrinks or renders non-blockingly."
    },
    {
      q: "What if `priority` still shows up in older team codebases?",
      a: "Next.js 16 deprecated `priority` (it still works temporarily for backwards compatibility). Migrate hero images to `preload` + `fetchPriority=\"high\"` during upgrades so intent stays explicit."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["web.dev: Optimize Largest Contentful Paint (4 Sub-Parts)", "https://web.dev/articles/optimize-lcp"],
    ["Next.js Docs: `<Image>` Component (`priority`, `sizes`, `preload`)", "https://nextjs.org/docs/app/api-reference/components/image"],
    ["Next.js Docs: Streaming with `<Suspense>`", "https://nextjs.org/docs/app/getting-started/fetching-data#streaming"]
  ],
  code: `import { Suspense } from 'react';
import Image from 'next/image';

// Server Component (ZERO client hydration needed for the hero!)
export default async function ProductPage({ params }) {
  const { slug } = await params;

  // 1. Parallelize ONLY critical above-the-fold data (no sequential waterfall!)
  const [product, price] = await Promise.all([
    getCachedProduct(slug), // cached / ISR
    getLivePrice(slug),     // dynamic
  ]);

  return (
    <main>
      <div style={{ position: 'relative', aspectRatio: '4 / 5', maxWidth: 640 }}>
        {/* 2. Exact hero optimization: eager + high priority + accurate sizes + NO opacity:0! */}
        <Image
          src={product.heroImage}
          alt={product.title}
          fill
          preload
          fetchPriority="high"
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{ objectFit: 'cover' }}
        />
      </div>

      <h1>{product.title}</h1>
      <p>\${price.amount}</p>

      {/* 3. Slow below-the-fold data streams AFTER hero HTML flushes! */}
      <Suspense fallback={<div style={{ minHeight: 240 }}>Loading reviews...</div>}>
        <ReviewsSection productId={product.id} />
      </Suspense>
    </main>
  );
}

async function ReviewsSection({ productId }) {
  const reviews = await getSlowReviews(productId);
  return <ul>{reviews.map((r) => <li key={r.id}>{r.text}</li>)}</ul>;
}`,
  walk: [
    "Stays a **Server Component** so the hero HTML + `<Image>` arrive immediately with zero `'use client'` hydration delay.",
    "`Promise.all` fetches cached product metadata and live price in **parallel** while slow reviews move behind **`<Suspense>`** so TTFB collapses!",
    "`preload` + `fetchPriority='high'` + accurate `sizes` guarantees the preload scanner fetches the **right-sized** AVIF/WebP hero at byte 1.",
    "Zero `opacity: 0` fade-in ensures **Element Render Delay** stays tiny the instant bytes finish downloading."
  ],
  blocks: {
    main: ["jsx", "Fast Next.js App Router Product Page (LCP-optimized)"],
    intro: "Quickly inspect the exact 4 LCP sub-parts right inside RUM:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Log exact 4 LCP sub-parts via web-vitals/attribution",
        src: "import { onLCP } from 'web-vitals/attribution';\nonLCP(({ value, attribution }) => {\n  console.log({\n    lcp: value,\n    element: attribution.element,\n    ttfb: attribution.timeToFirstByte,\n    loadDelay: attribution.resourceLoadDelay,\n    loadDur: attribution.resourceLoadDuration,\n    renderDelay: attribution.elementRenderDelay,\n  });\n});",
        notes: [
          "Check `attribution.element` first — confirm your product hero (and not a cookie modal!) is actually the LCP candidate!"
        ]
      },
      {
        lang: "js",
        title: "LCP 4-sub-part breakdown calculator (runnable)",
        src: "function reportLcp(label, parts) {\n  const total = parts.ttfb + parts.loadDelay + parts.loadDur + parts.renderDelay;\n  const biggest = Object.entries(parts).sort((a, b) => b[1] - a[1])[0];\n  console.log(label, total + 'ms', '| img %:', Math.round((parts.loadDur / total) * 100) + '% | top:', biggest[0]);\n}\n\nreportLcp('Before:', { ttfb: 950, loadDelay: 1100, loadDur: 650, renderDelay: 1100 });\nreportLcp('AVIF only:', { ttfb: 950, loadDelay: 1100, loadDur: 260, renderDelay: 1100 });\nreportLcp('All 4 fixed:', { ttfb: 220, loadDelay: 60, loadDur: 260, renderDelay: 110 });",
        out: "Before: 3800ms | img %: 17% | top: loadDelay\nAVIF only: 3410ms | img %: 8% | top: loadDelay\nAll 4 fixed: 650ms | img %: 40% | top: loadDur",
        notes: [
          "Even cutting image bytes by 60% (`650 -> 260 ms`) leaves the page at `3,410 ms` (still Poor/Needs Work!).",
          "Attacking all four bars brings LCP safely into Good territory."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "parallel", label: "Parallel + Suspense reviews? (1=yes, 0=waterfall)", min: 0, max: 1, value: 0 },
      { id: "eagerHero", label: "SSR hero + preload? (1=yes, 0=CSR/lazy)", min: 0, max: 1, value: 0 },
      { id: "sized", label: "AVIF + accurate sizes? (1=yes, 0=raw PNG)", min: 0, max: 1, value: 0 },
      { id: "noFade", label: "No opacity:0 + slim JS? (1=yes, 0=fade+bloat)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const ttfb = v.parallel ? 220 : 950;
      const delay = v.eagerHero ? 60 : 1100;
      const dur = v.sized ? 260 : 650;
      const render = v.noFade ? 110 : 1100;
      const total = ttfb + delay + dur + render;
      const tag = total <= 2500 ? "<b style='color:#4ade80'>GOOD (≤ 2.5 s!)</b>" : total <= 4000 ? "<b style='color:#fbbf24'>NEEDS WORK</b>" : "<b style='color:#f87171'>POOR</b>";
      return `TTFB <b>${ttfb}</b> + Load delay <b>${delay}</b> + Load dur <b>${dur}</b> + Render delay <b>${render} ms</b><br>
        Total LCP: <b>${(total / 1000).toFixed(2)} s</b> — ${tag}`;
    }
  },
  exercises: [
    [
      "Why didn't converting JPEG → AVIF fix the `3.8 s` LCP?",
      "Image download dropped `650 ms → 250 ms`, yet LCP is still `3.4 s`. Explain why!",
      "Look at the other 3 bars.",
      "Image download was only **`17%`** of `3.8 s`! The other `3.15 s` is **TTFB + Load Delay + Render Delay** (server waterfalls, lazy/CSR hero, hydration, `opacity: 0`)."
    ],
    [
      "Why NOT put `preload` / `fetchPriority='high'` on all 8 product gallery thumbnails?",
      "A dev puts `preload` on every `<Image>` in the gallery carousel. What breaks?",
      "Bandwidth contention.",
      "All 8 images compete at high priority simultaneously, **starving the actual LCP hero image**! Put `preload` + `fetchPriority='high'` on **1** image only."
    ],
    [
      "Spot the preload double-download bug",
      "A dev adds `<link rel='preload' href={product.heroImage} as='image'>` alongside Next.js `<Image src={product.heroImage} sizes='...' />`. Why does Chrome download the image twice?",
      "URL mismatch.",
      "Next.js `<Image>` requests `/_next/image?url=...&w=...`, not the raw `href` — mismatched URLs cause **2 full downloads**! Use `<Image preload fetchPriority='high' />` alone."
    ]
  ],
  myths: [
    ["Fixing slow LCP always means compressing the hero image more.", "Image download is often `<25%` of LCP — **TTFB, Load Delay, and Render Delay** frequently dominate!"],
    ["Adding `preload` / `fetchPriority='high'` to every above-the-fold image speeds up LCP.", "Causes bandwidth contention — mark **only the single LCP hero image**!"],
    ["Animating the hero image from `opacity: 0 → 1` looks fast and smooth.", "It adds **hundreds of ms of Element Render Delay** directly onto your LCP score!"],
    ["Using `loading='lazy'` on every `<Image>` is best practice.", "On the LCP hero, `loading='lazy'` delays discovery and wrecks **Resource Load Delay**!"],
    ["A cookie banner never affects LCP.", "If a large modal/banner covers the screen at load, it **becomes** the LCP candidate!"]
  ],
  mistakes: [
    "Fetching product, price, and slow reviews sequentially (`await` waterfall).",
    "Keeping the hero image inside a `'use client'` `useEffect` fetch or CSS `background-image`.",
    "Omitting `sizes` on `<Image fill />` (mobile downloads desktop image width!).",
    "Adding `opacity: 0` entrance animations onto the hero image."
  ],
  say: "Instead of blindly compressing the hero image, I decompose the 3.8 s LCP into its four sub-parts using DevTools and web-vitals attribution: TTFB, Resource Load Delay, Resource Load Duration and Element Render Delay. On a Next.js App Router product page, image download is often the smallest bar. I cut TTFB by parallelizing critical fetches with Promise.all, caching stable product data, and streaming slow reviews behind Suspense. I cut Load Delay by keeping the hero in Server Component HTML with preload and fetchPriority='high' (replacing the deprecated priority prop in Next.js 16) — only on that one LCP image, never loading='lazy' or a client-side fetch. I cut Load Duration with AVIF/WebP and accurate sizes so mobile never downloads desktop widths. And I cut Render Delay by removing hero opacity: 0 fade-ins and keeping heavy client widgets out of the critical hydration path — bringing 3.8 s well under 2.5 s in both lab and p75 field RUM.",
  follow: [
    "I also verify attribution.element right at the start to ensure a cookie consent banner or promotional overlay hasn't accidentally replaced the product photo as the page's LCP element, and avoid manual preload links that mismatch Next's image optimizer URLs and download the hero twice.",
    ["Why can Element Render Delay hit 1,000+ ms even after the image downloaded?", "Large blocking JS hydration, render-blocking CSS, or a hero `opacity: 0` animation waiting for JS before painting."],
    ["Why does `sizes` matter on `<Image fill />`?", "Without `sizes`, the browser assumes `100vw` and downloads full desktop widths on mobile or half-width columns."],
    ["How do you cut TTFB without removing dynamic pricing?", "Parallelize critical fetches (`Promise.all`), cache stable product info, keep only price/stock dynamic, and wrap slow sections like reviews in `<Suspense>`."],
    ["Why mark only 1 image with `preload` / `fetchPriority='high'`?", "Marking many images high-priority causes bandwidth contention that slows down the actual LCP hero."]
  ],
  check: [
    ["Name all **4 sub-parts** that sum to LCP.", "**TTFB** + **Resource load delay** + **Resource load duration** + **Element render delay**."],
    ["How many images on a product page should normally receive `preload` / `fetchPriority='high'`?", "**Only 1** (the single LCP hero image)."]
  ],
  quiz: [
    ["What happens when you wrap slow product reviews in `<Suspense>`?", "The hero HTML flushes immediately (**lower TTFB**), and reviews stream in afterward."],
    ["Why is `opacity: 0` fade-in bad on the hero image?", "Directly increases **Element render delay** (LCP waits until opacity turns > 0!)."],
    ["What breaks if you add a manual `<link rel='preload'>` with a different URL than `<Image>`?", "The browser downloads the hero image **twice**!"],
    ["Which `web-vitals/attribution` property confirms *which DOM node* is the LCP element?", "`attribution.element`."]
  ],
  keys: [
    "Split `3.8 s` into **TTFB + Load delay + Load duration + Render delay** — never guess!",
    "**TTFB:** `Promise.all` + cache/ISR + `<Suspense>` slow reviews.",
    "**Load delay & dur:** SSR hero + **1** `preload` + `fetchPriority='high'` + accurate `sizes` + AVIF/WebP.",
    "**Render delay:** zero **`opacity: 0`** hero fade; trim `'use client'` hydration JS."
  ],
  moreKeys: [
    "Verify `attribution.element` (watch for cookie banners stealing LCP!).",
    "Never put `loading='lazy'` on the hero or duplicate manual `<link rel='preload'>`."
  ],
  rule: "Measure all 4 LCP bars first — stream slow data, discover the hero at byte 1, and paint it immediately.",
  portal: {
    good: [
      "Split `3.8s` LCP into **TTFB + Load delay + Load duration + Render delay** (image KB is often <20%!).",
      "Fix: `Promise.all` + `<Suspense>` reviews, SSR hero w/ **1** `preload` + `fetchPriority='high'` + `sizes`, no `opacity: 0` fade."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "nextjs", "lcp"],
      src: "<Image src={hero} alt={title} fill preload fetchPriority=\"high\" sizes=\"(max-width:768px) 100vw, 50vw\" />"
    }
  }
});
