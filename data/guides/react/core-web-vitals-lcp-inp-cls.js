registerGuide("core-web-vitals-lcp-inp-cls", {
  id: "core-web-vitals-lcp-inp-cls",
  track: "react",
  order: 10,
  level: "Easy",
  title: "Core Web Vitals: what LCP, INP and CLS measure, and how to collect them",
  concepts: ["performance", "web-vitals", "rum", "browser"],
  goal: "You will know **exactly what LCP, INP, and CLS measure**, their **Good / Needs Improvement / Poor thresholds**, the **#1 root cause and fix for each**, the difference between **lab data (Lighthouse)** and **field data (RUM / CrUX at p75)**, and how to collect them with the **`web-vitals`** library (remembering `visibilitychange` + `sendBeacon`).",
  verified: "2026-12-20",
  expects: "Must-know Easy frontend/React performance question (note: **INP replaced FID in March 2024**). Interviewers expect exact thresholds (`2.5s`, `200ms`, `0.1`), **p75 field measurement**, **why Lighthouse misses INP**, and real **`sendBeacon` + `web-vitals`** collection.",
  ask: [
    "What do LCP, INP, and CLS measure — and what are the 'Good' thresholds for each?",
    "Why did **INP** replace **FID**?",
    "Why does **lab data** (Lighthouse) often disagree with **field data** (CrUX / RUM)?",
    "How do you collect Core Web Vitals reliably in production using JS?"
  ],
  words: [
    ["**LCP** (Largest Contentful Paint)", "**Loading** speed: time until the largest visible image, video poster, or text block finishes rendering in the viewport. Good: **`≤ 2.5 s`**."],
    ["**INP** (Interaction to Next Paint)", "**Responsiveness**: latency of the **worst (nearly worst)** click/tap/key interaction across the **entire page visit** (replaced FID in 2024). Good: **`≤ 200 ms`**."],
    ["**CLS** (Cumulative Layout Shift)", "**Visual stability**: sum of unexpected layout-shift scores (impact fraction × distance fraction) during the visit. Good: **`≤ 0.1`** (unitless)."],
    ["FID (First Input Delay)", "Retired metric that measured *only* input delay of the **very first** click — missed slow JS handlers and later lag."],
    ["3 parts of INP", "**Input delay** (waiting for main thread) + **Processing time** (running event handlers) + **Presentation delay** (layout/paint of next frame)."],
    ["4 sub-parts of LCP", "**TTFB** + **Resource load delay** + **Resource load duration** + **Element render delay**."],
    ["Lab data vs Field data (RUM)", "**Lab** = synthetic single run (Lighthouse, DevTools); **Field (RUM)** = real users across real phones, CPUs & networks (CrUX, `web-vitals`)."],
    ["p75 (75th percentile)", "Google grades each Core Web Vital at the **75th percentile** of real page loads (segmented separately for mobile and desktop)."],
    ["CrUX (Chrome User Experience Report)", "Google's public 28-day rolling field dataset of real Chrome users (feeds Search Console & PageSpeed Insights)."],
    ["`web-vitals` library", "Tiny official Google package (~2 KB) using `PerformanceObserver` correctly — handles tricky edge cases like bfcache, iframes & hidden tabs."],
    ["`navigator.sendBeacon()`", "Reliable fire-and-forget POST that **survives tab close / navigation** (fired on `visibilitychange`, NOT deprecated `unload`!)."],
    ["Session window (CLS)", "Max sum of shifts occurring within 1 s gaps (capped at 5 s total window) — prevents long-lived SPAs from accumulating infinite CLS."]
  ],
  like: [
    "Walking into a cafe and grading the whole experience",
    "This keeps LCP, INP, and CLS locked in your memory forever.",
    [
      ["LCP (`≤ 2.5 s`)", "**How fast your main dish hits the table** (not the menu, not the napkin — the biggest visible thing you came for)."],
      ["INP (`≤ 200 ms`)", "**How fast the waiter responds every time you wave** throughout the *entire* meal (not just your very first wave)."],
      ["CLS (`≤ 0.1`)", "**How much the table jumps around** while you're trying to pick up your coffee (unexpected shifts causing mis-clicks)."]
    ]
  ],
  flow: [
    "LCP (`≤ 2.5 s`) -> TTFB + load delay + load time + render delay",
    "INP (`≤ 200 ms`) -> input delay + handler work + presentation delay",
    "CLS (`≤ 0.1`) -> reserve space (`width`/`height` / `aspect-ratio`)",
    "Collect real users (**p75 field data**) via **`web-vitals`** + **`sendBeacon`**",
    "Use **lab tools (Lighthouse)** to debug regressions before shipping"
  ],
  who: ["LCP ≤ 2.5s", "INP ≤ 200ms", "CLS ≤ 0.1", "p75 field RUM", "`web-vitals`"],
  read: "**LCP = loading (`≤ 2.5 s`)**, **INP = responsiveness (`≤ 200 ms`)**, **CLS = stability (`≤ 0.1`)** — always grade real users at **p75** via **`web-vitals` + `sendBeacon`**.",
  explain: [
    "**Core Web Vitals** are Google's three user-centric performance metrics: **LCP** measures loading (biggest visible hero image or headline, target **`≤ 2.5 s`**); **INP** measures *all-visit* interactivity latency (target **`≤ 200 ms`**, replaced FID in March 2024 because FID ignored handler runtime and every interaction after the first); **CLS** measures unexpected visual jumping (unitless score, target **`≤ 0.1`**).",
    "To actually optimize them, split each into its root causes: **LCP** isn't just big images — break it into **TTFB + resource load delay + load duration + render delay** (never `loading='lazy'` the hero image; add `fetchpriority='high'`, preload fonts/images, SSR hero markup). **INP** splits into **input delay + handler processing + presentation delay** (yield long tasks, avoid giant re-renders, use `startTransition`). **CLS** comes from unsized images/ads/embeds, late-injected banners, and web-font shifts (always reserve explicit `width`/`height` or `aspect-ratio`!).",
    "Finally, always distinguish **lab data** (Lighthouse — synthetic, great for CI debugging, **cannot measure real INP**) from **field data / RUM** (real users on real mid-range Android phones, graded at **p75**). Collect field metrics with the tiny **`web-vitals`** library and flush on **`visibilitychange`** using **`navigator.sendBeacon()`** (never deprecated `unload`!)."
  ],
  steps: [
    [
      "Memorize the 3 exact metrics & Good / Poor cutoffs",
      "**LCP:** Good `≤ 2.5 s`, Poor `> 4.0 s`. **INP:** Good `≤ 200 ms`, Poor `> 500 ms`. **CLS:** Good `≤ 0.1`, Poor `> 0.25`.",
      "Bonus: Google scores **mobile and desktop separately** at the **75th percentile (p75)**."
    ],
    [
      "Explain why INP replaced FID (March 2024)",
      "FID measured only the **input delay** (waiting for main thread) of the **very first** interaction — ignoring slow `onClick` handlers, rendering time, and sluggishness later in the session.",
      "INP covers the **full click → next paint** lifecycle across the **whole visit** (reporting the worst interaction, ignoring extreme outliers on high-interaction pages)."
    ],
    [
      "Know top fixes for LCP, INP, and CLS",
      "**LCP:** SSR hero, `fetchpriority='high'`, **never `loading='lazy'` above the fold**, fast TTFB/CDN. **INP:** break long tasks (`scheduler.yield` / chunks), reduce React re-renders, `useTransition`. **CLS:** reserve `width`/`height` or `aspect-ratio`, avoid inserting banners above existing content, `font-display` + size-adjust metrics.",
      "Also note: only animate `transform`/`opacity` (never `top`/`height`, which trigger layout shifts)."
    ],
    [
      "Understand Lab vs Field (RUM) & why they differ",
      "**Lab (Lighthouse)** runs on a fast laptop with simulated throttling, zero user interactions (so no real INP), and fresh empty cache. **Field (CrUX / RUM)** captures real devices, warm caches, real clicks, third-party scripts, and bfcache.",
      "Use **field** to decide *what matters*; use **lab** to reproduce and verify fixes."
    ],
    [
      "Collect reliably with `web-vitals` + `sendBeacon`",
      "Call `onLCP(report)`, `onINP(report)`, `onCLS(report)` from Google's `web-vitals` package. Send via **`navigator.sendBeacon('/vitals', JSON.stringify(metric))`** (flushing when the page hides — `web-vitals` handles `visibilitychange` & bfcache automatically).",
      "Include `metric.attribution` (`web-vitals/attribution` build) to log the **exact LCP element selector, slow INP script, or shifting DOM node**."
    ],
    [
      "Segment & monitor properly (no misleading averages)",
      "Always chart **p75** (and p95) broken down by **route template** (`/product/:slug` vs `/`), **device class** (mobile vs desktop), and **release version** — averaging all routes hides a broken checkout page.",
      "A good total can hide one page or device group where people have a bad experience."
    ]
  ],
  detail: {
    gives: "Accurate diagnosis of real-user loading, responsiveness, and layout stability — plus production-grade RUM telemetry.",
    not: "A Lighthouse **100** score in Chrome does **not** guarantee passing Core Web Vitals for real mobile shoppers (and Lighthouse cannot measure real-user INP)."
  },
  tables: [
    {
      at: 1,
      title: "Core Web Vitals thresholds (graded at p75)",
      head: ["Metric", "Measures", "Good", "Needs Work", "Poor"],
      rows: [
        ["**LCP**", "Loading (largest visible element)", "**`≤ 2.5 s`**", "`2.5 – 4.0 s`", "`> 4.0 s`"],
        ["**INP**", "Responsiveness (click/tap/key → paint)", "**`≤ 200 ms`**", "`200 – 500 ms`", "`> 500 ms`"],
        ["**CLS**", "Visual stability (unexpected shifts)", "**`≤ 0.1`**", "`0.1 – 0.25`", "`> 0.25`"]
      ],
      note: "Google evaluates **p75** of real page loads over a **28-day rolling window** in CrUX — separately for mobile and desktop."
    }
  ],
  more: {
    5: {
      how: "Verify how p75 picks the 75th percentile (unlike a misleading average):",
      lang: "js",
      code: "const lcps = [1.1, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0, 2.1, 2.9, 6.5]; // sorted seconds\nconst avg = lcps.reduce((a, b) => a + b, 0) / lcps.length;\nconst p75 = lcps[Math.ceil(0.75 * lcps.length) - 1];\nconsole.log('avg:', avg.toFixed(2) + 's | p75:', p75 + 's');",
      out: "avg: 2.21s | p75: 2.1s",
      see: "One slow 6.5 s outlier skewed the mean upward, whereas **p75 (`2.1 s`)** stably reflects real experience for 3 out of 4 users."
    }
  },
  staff: [
    "**Use `web-vitals/attribution`** in production (sampled, e.g. 10–25% of traffic) so dashboards don't just scream *'INP is 420 ms'* — they tell you **which exact button selector, long script, and sub-part** caused it.",
    "**Never attach `beforeunload` or `unload` listeners** to flush metrics — doing so **disables browser bfcache** (destroying instant Back/Forward navigation). Always rely on `visibilitychange` + `sendBeacon`.",
    "**Never blindly `loading='lazy'` every `<img>`** — lazy-loading your above-the-fold hero image delays discovery until layout runs, **wrecking LCP**. Use `loading='eager'` + `fetchpriority='high'` on the hero.",
    "**Note:** `TBT` (Total Blocking Time) in Lighthouse is a **lab proxy** for field **INP** (because Lighthouse doesn't click around like a real user)."
  ],
  deeper: {
    titles: [
      "Breaking down LCP's 4 sub-parts & INP's 3 sub-parts",
      "Why `unload` listeners kill browser bfcache (use `visibilitychange`)",
      "`web-vitals/attribution` for actionable RUM debugging",
      "Why Lighthouse TBT proxies real-user INP"
    ],
    next: ["performance-basics", "page-load", "memo-usememo-usecallback"]
  },
  practice: {
    title: "3 quick Core Web Vitals wins",
    after: 1,
    points: [
      ["LCP hero fix", "Remove `loading='lazy'`, add `fetchpriority='high'`, SSR HTML."],
      ["INP fix", "Split long main-thread tasks & keep click handlers tiny."],
      ["CLS fix", "Reserve `width`/`height` or `aspect-ratio` on all images, ads & embeds."]
    ]
  },
  senior: {
    layers: {
      title: "Core Web Vitals engineering summary",
      head: ["Metric", "Sub-parts", "Top #1 Fix"],
      rows: [
        ["**LCP** (`≤ 2.5s`)", "TTFB + load delay + load time + render delay", "SSR hero, `fetchpriority='high'`, no lazy-load above fold"],
        ["**INP** (`≤ 200ms`)", "Input delay + processing + presentation delay", "Break long tasks, trim re-renders, `useTransition`"],
        ["**CLS** (`≤ 0.1`)", "Max session window (1s gap / 5s cap)", "Explicit `width`/`height` / `aspect-ratio`, no top-injection"],
        ["**Collection**", "`web-vitals` + `attribution` + `sendBeacon`", "Flush on `visibilitychange` (never `unload` — keeps bfcache)"]
      ],
      note: "Always pair **p75 field data** (truth) with **lab data / TBT** (reproducible CI debugging)."
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Lazy-loading the hero image", "Adding `loading='lazy'` to the LCP image forces the browser to wait for layout before starting the download — instant +500 ms LCP regression."]
        ]
      ]
    ],
    measure: [
      "**Dashboards:** track p75 LCP/INP/CLS segmented by **route**, **device (mobile/desktop)**, and **deploy SHA**."
    ],
    code: {
      lang: "js",
      src: "const metric = { name: 'INP', value: 184 };\nconst status = metric.value <= 200 ? 'GOOD' : metric.value <= 500 ? 'NEEDS WORK' : 'POOR';\nconsole.log(metric.name, metric.value + 'ms ->', status);",
      see: "`INP 184ms -> GOOD` — exact Google threshold classification."
    },
    add: "Senior engineers recite exact **p75 thresholds**, explain why **INP replaced FID**, break down **LCP/INP sub-parts**, warn against **`unload` (breaks bfcache)** and **lazy-loading the hero**, and collect **`web-vitals/attribution`** via **`sendBeacon`**."
  },
  sources: [
    ["web.dev: Core Web Vitals Overview & Thresholds", "https://web.dev/articles/vitals"],
    ["web.dev: Interaction to Next Paint (INP)", "https://web.dev/articles/inp"],
    ["GitHub: GoogleChrome/`web-vitals` Library", "https://github.com/GoogleChrome/web-vitals"]
  ],
  code: `import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

function sendToAnalytics(metric) {
  const payload = JSON.stringify({
    name: metric.name,          // 'LCP' | 'INP' | 'CLS'
    value: metric.value,
    rating: metric.rating,      // 'good' | 'needs-improvement' | 'poor'
    route: window.location.pathname,
    target: metric.attribution?.element
      ?? metric.attribution?.interactionTarget
      ?? metric.attribution?.largestShiftTarget,
    id: metric.id,
  });

  // sendBeacon survives tab close / navigation WITHOUT blocking bfcache!
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/vitals', new Blob([payload], { type: 'application/json' }));
  } else {
    fetch('/api/vitals', { method: 'POST', body: payload, keepalive: true });
  }
}

onLCP(sendToAnalytics);
onINP(sendToAnalytics);
onCLS(sendToAnalytics);`,
  walk: [
    "Imports from **`web-vitals/attribution`** so every report includes the exact culprit DOM element/target (not just a bare number).",
    "Attaches **`route`** (`pathname`) so slow product/checkout pages aren't diluted by a fast homepage.",
    "Uses **`navigator.sendBeacon()`** (with `fetch(..., { keepalive: true })` fallback) — `web-vitals` automatically handles `visibilitychange` & bfcache without ever registering a blocking `unload` handler.",
    "Reports **`rating`** (`'good' | 'needs-improvement' | 'poor'`) alongside raw values for fast dashboard bucketing."
  ],
  blocks: {
    main: ["javascript", "Collecting attributed Core Web Vitals in production"],
    intro: "And remember the HTML 1-liner that often cuts LCP by hundreds of milliseconds instantly:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "Hero image LCP + CLS best practice",
        src: "<!-- Hero / LCP image: NEVER loading='lazy'! Reserve aspect ratio! -->\n<img\n  src=\"/hero.avif\"\n  width=\"1200\"\n  height=\"675\"\n  fetchpriority=\"high\"\n  decoding=\"async\"\n  alt=\"Featured product\"\n/>",
        notes: [
          "Explicit `width`/`height` prevents **CLS**, removing `loading='lazy'` + adding `fetchpriority='high'` accelerates **LCP**."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "lcp", label: "LCP (ms)", min: 500, max: 5000, step: 100, value: 2200 },
      { id: "inp", label: "INP (ms)", min: 50, max: 700, step: 25, value: 180 },
      { id: "cls", label: "CLS (×100, so 10 = 0.10)", min: 0, max: 40, value: 8 }
    ],
    run: v => {
      const l = v.lcp <= 2500 ? "GOOD" : v.lcp <= 4000 ? "NEEDS WORK" : "POOR";
      const i = v.inp <= 200 ? "GOOD" : v.inp <= 500 ? "NEEDS WORK" : "POOR";
      const clsVal = v.cls / 100;
      const c = clsVal <= 0.1 ? "GOOD" : clsVal <= 0.25 ? "NEEDS WORK" : "POOR";
      return `LCP <b>${(v.lcp / 1000).toFixed(1)}s</b> (${l}) · INP <b>${v.inp}ms</b> (${i}) · CLS <b>${clsVal.toFixed(2)}</b> (${c})`;
    }
  },
  exercises: [
    [
      "Why did Google replace FID with INP?",
      "Name 2 blind spots of the retired FID metric.",
      "Which click & which phases?",
      "FID measured only the **very first** interaction AND only **input delay** — ignoring slow `onClick` handlers, presentation/paint delay, and lag later in the visit."
    ],
    [
      "Spot the hero LCP regression",
      "A dev added `loading='lazy'` globally to a shared `<Image />` component, including the homepage hero banner. Why did LCP jump +600 ms?",
      "When does the browser discover a lazy image?",
      "The browser delays fetching lazy images until layout determines they intersect the viewport — pushing the hero download straight behind JS/CSS."
    ],
    [
      "Why NOT use `window.addEventListener('unload', sendVitals)`?",
      "Besides being unreliable on mobile, what major performance feature does an `unload` listener destroy?",
      "Back/Forward navigation.",
      "**bfcache (Back/Forward Cache).** Always use `visibilitychange` + `navigator.sendBeacon()` (handled cleanly by `web-vitals`)."
    ]
  ],
  myths: [
    ["A Lighthouse score of 100 guarantees passing Core Web Vitals.", "Lighthouse is synthetic lab data on one fast device — real mobile **field data (p75)** can still fail."],
    ["Lighthouse measures real-user INP directly.", "Lighthouse has no real user clicks; it reports **TBT** as a lab proxy for INP."],
    ["`loading='lazy'` should be placed on every single `<img>` on the page.", "Never lazy-load above-the-fold **LCP hero images** — use `fetchpriority='high'`!"],
    ["CLS is measured in pixels or milliseconds.", "CLS is **unitless** (impact fraction × distance fraction), Good **`≤ 0.1`**."],
    ["Using `unload` to flush analytics beacons is safe.", "It fails on mobile Safari and **breaks bfcache** — use `visibilitychange` + `sendBeacon`."]
  ],
  mistakes: [
    "Lazy-loading the above-the-fold hero LCP image.",
    "Omitting `width`/`height` or `aspect-ratio` on images, ads and iframes (CLS spikes).",
    "Reporting **averages** instead of **p75** split by route and device class.",
    "Attaching `unload` listeners (disables bfcache)."
  ],
  say: "Core Web Vitals are Google's three real-user metrics evaluated at the 75th percentile separately for mobile and desktop. LCP measures loading — time until the largest visible element paints, targeting 2.5 seconds or less. INP replaced FID in 2024 and measures responsiveness across the entire visit — input delay, handler work and presentation delay until the next paint, targeting 200 milliseconds or less. CLS is a unitless visual-stability score targeting 0.1 or less. Lab tools like Lighthouse help reproduce issues using TBT as an INP proxy, but truth comes from field RUM collected with Google's web-vitals attribution library and sent with navigator.sendBeacon on visibilitychange so bfcache stays intact.",
  follow: [
    "To make dashboards actionable I segment p75 metrics by route template, device class and release SHA, and use the attribution build so we immediately see the exact LCP element, slow script or shifting node instead of guessing.",
    ["What are the 3 phases that add up to INP?", "Input delay + processing time (event handler JS) + presentation delay (layout & paint of the next frame)."],
    ["What are the 4 sub-parts of LCP?", "TTFB + resource load delay + resource load duration + element render delay."],
    ["Why do lab and field Core Web Vitals disagree?", "Lab (Lighthouse) runs on one synthetic device with cold cache and no user clicks; field (CrUX/RUM) reflects real phones, warm caches, third-party scripts, and real interactions."],
    ["How do you prevent `<img>` CLS?", "Always set explicit `width`/`height` attributes (or CSS `aspect-ratio`) so the browser reserves space before downloading."]
  ],
  check: [
    ["State the exact 'Good' thresholds for LCP, INP, and CLS.", "LCP **`≤ 2.5 s`**, INP **`≤ 200 ms`**, CLS **`≤ 0.1`**."],
    ["At which percentile does Google evaluate Core Web Vitals in CrUX?", "**p75** (75th percentile), separately for mobile & desktop."]
  ],
  quiz: [
    ["Which metric did INP replace in March 2024?", "**FID** (First Input Delay)."],
    ["Which Lighthouse lab metric acts as a proxy for field INP?", "**TBT** (Total Blocking Time)."],
    ["Why should you never attach `loading='lazy'` to your LCP hero image?", "Delays image discovery/download until layout completes, severely regressing LCP."],
    ["Which API safely sends telemetry on tab hide without breaking bfcache?", "`navigator.sendBeacon()` (fired via `visibilitychange`, handled by `web-vitals`)."]
  ],
  keys: [
    "**LCP `≤ 2.5 s`** (loading), **INP `≤ 200 ms`** (responsiveness), **CLS `≤ 0.1`** (stability).",
    "Evaluate real users (**RUM / CrUX**) at **p75** by route, device & release — lab uses **TBT** for INP.",
    "Never lazy-load the hero (`fetchpriority='high'`); always reserve **`width`/`height`** / **`aspect-ratio`**.",
    "Collect with **`web-vitals/attribution`** + **`sendBeacon`** (never `unload`!)."
  ],
  moreKeys: [
    "Break LCP into 4 sub-parts and INP into 3 sub-parts before optimizing.",
    "Never average metrics globally — a fast homepage hides a slow checkout route."
  ],
  rule: "Grade real users at p75, protect the hero and aspect ratios, keep tasks short, and beacon on hide.",
  portal: {
    good: [
      "Thresholds at **p75**: LCP `≤ 2.5s`, INP `≤ 200ms` (replaced FID), CLS `≤ 0.1`.",
      "Collect with `web-vitals/attribution` + `sendBeacon` (no `unload`!); never lazy-load the hero."
    ],
    code: {
      lang: "javascript",
      tags: ["performance", "web-vitals", "rum"],
      src: "import { onCLS, onINP, onLCP } from 'web-vitals/attribution';\nonLCP(send); onINP(send); onCLS(send);"
    }
  }
});
