registerGuide("mfe-cut-lcp-pdp", {
  id: "mfe-cut-lcp-pdp",
  track: "design",
  order: 31,
  level: "Hard",
  title: "Cut LCP on a PDP composed of four federated remotes",
  concepts: ["microfrontends", "performance", "cwv", "architecture"],
  goal: "You will be able to **diagnose and slash LCP on a slow PDP composed of 4 federated remotes** — **eliminating the `HTML → manifest → remoteEntry → chunk → API → hero image` waterfall, flattening discovery with SSR/preload hints, keeping non-LCP remotes deferred/lazy, enforcing per-remote JS/KB budgets in CI, and verifying gains via field RUM (`CrUX` / `p75`)**!",
  expects: "Classic Staff Frontend Performance case study! Interviewers love seeing you **attack the CRITICAL PATH WATERFALL first** (not micro-optimizing React memos!), specifically calling out **removing sequential manifest/remoteEntry hops**, **discovering the LCP hero image straight in initial HTML (`fetchpriority='high'`, NO `lazy`!)**, **deferring Reviews/Recs**, **deduplicating shared React/fonts**, and **per-remote CI performance budgets**!",
  ask: [
    "A **Product Detail Page (PDP)** composed of **4 federated remotes** (Header, Gallery, Buy Box, Reviews) has **`LCP = 4.6s`**. How do you cut it **under `2.0s`**?",
    "What **hidden waterfall** makes federated PDPs uniquely slow compared to monoliths?",
    "How do you **keep LCP fast** after 4 teams start shipping features again?"
  ],
  words: [
    ["Federated waterfall", "Brutal sequential chain: `HTML → main.js → manifest.json → gallery/remoteEntry.js → chunk.js → GET /product → hero.jpg` (**6 round trips!**)."],
    ["LCP (Largest Contentful Paint)", "Time until the **largest above-the-fold element** (on a PDP, almost always the **main product hero image**!) renders."],
    ["4 LCP sub-parts", "Break LCP down cleanly: **(1) TTFB**, **(2) Resource load delay**, **(3) Resource load duration**, **(4) Element render delay**!"],
    ["Resource load delay", "Often the **#1 killer on federated PDPs** — the hero `<img>` URL isn't discovered until JS fetches 4 remote manifests!"],
    ["Preload scanner visibility", "Rendering the hero `<img src='...' fetchpriority='high'>` **directly in initial SSR HTML** (or `<link rel='preload' as='image'>`) so it downloads at **`t = 0`**!"],
    ["`103 Early Hints`", "Server sending `Link: <hero.avif>; rel=preload; as=image` *even while SSR finishes computing*!"],
    ["Kill below-fold remotes on boot", "**Reviews** & **Recommendations** must NOT download/hydrate in the critical path — hydrate on **`IntersectionObserver` / idle**!"],
    ["Eliminate manifest RTT", "Inline pinned **`__MFE_MANIFEST__`** + preconnect/preload **only Gallery + Buy Box** critical chunks (`<link rel='modulepreload'>`)."],
    ["Shared dep dedupe", "Stopping 4 remotes from bundling **4 copies of React, Lodash, Moment, or webfonts** (huge parse/bandwidth tax!)."],
    ["Image optimization", "`AVIF`/`WebP`, exact **`srcset`/`sizes`**, **`fetchpriority='high'`**, **NO `loading='lazy'`** on hero image!"],
    ["Per-remote perf budget", "CI gate capping **initial JS KB, CSS KB, and LCP impact per team** (`Gallery <= 45 KB gz`, `Reviews = 0 KB initial!`)."],
    ["Field `p75` (RUM)", "Measuring real-user **`p75` LCP** (CrUX / Web Vitals) segmented by **mobile 4G, geography, and remote version** — not just fast dev laptops!"]
  ],
  like: [
    "Ordering pizza instead of calling 4 middlemen who each call the next kitchen",
    "The oven isn't slow — waiting through **6 phone transfers** before preheating is what burns 4.6 seconds!",
    [
      ["Federated waterfall", "`HTML → host.js → manifest → remoteEntry → API → hero.jpg` = **6 phone transfers before the photo even starts downloading!**"],
      ["SSR hero + `fetchpriority`", "Handing the **exact photo URL straight on line 1 of the HTML** so the image downloads immediately!"],
      ["Per-remote CI budgets", "Giving every kitchen a **strict weight limit** so Reviews can't sneak 300 KB into the hero line!"]
    ]
  ],
  flow: [
    "**Step 1 — Profile 4 LCP sub-parts:** DevTools + RUM `p75` → usually **Resource load delay** + **TTFB** dominate!",
    "**Step 2 — Expose hero at `t = 0`:** **SSR** PDP shell + hero **`<img>`** (`AVIF`, `srcset`/`sizes`, **`fetchpriority='high'`**, NO `lazy`!) + **`103 Early Hints`**",
    "**Step 3 — Collapse JS waterfall:** inline **`__MFE_MANIFEST__`**, **`modulepreload`** critical chunks, **dedupe React/fonts**",
    "**Step 4 — Defer non-LCP remotes:** load **Reviews/Recs** on **`IntersectionObserver` / idle** (**0 KB on critical boot!**)",
    "**Step 5 — Lock it in CI:** **per-remote KB budgets** + **attributed RUM `p75` alerts** so LCP never creeps back up!"
  ],
  who: ["4 LCP sub-parts", "Hero at `t = 0`", "Kill 6-RTT chain", "Defer Reviews", "Per-team budgets"],
  read: "**Attack the federated discovery waterfall first** — put the **hero `<img>` straight into SSR HTML with `fetchpriority='high'`**, **inline the manifest**, **defer non-LCP remotes**, and **enforce per-remote budgets in CI**!",
  explain: [
    "When a 4-remote PDP hits `LCP = 4.6s`, **do NOT start by adding `React.memo`!** Break LCP into its **4 official sub-parts** (`TTFB`, `Resource load delay`, `Resource load duration`, `Element render delay`). On federated PDPs, **Resource load delay** is almost always the monster: the browser cannot even discover the hero `<img>` URL until it executes a **6-step sequential waterfall**: `HTML → host.js → manifest.json → gallery/remoteEntry.js → gallery.chunk.js → fetch('/api/product') → hero.jpg`!",
    "**Fix the biggest wins in ROI order:** **(1) Put the hero image in initial SSR HTML** (with `<picture>` AVIF/WebP, accurate `srcset`/`sizes`, **`fetchpriority='high'`**, **NO `loading='lazy'`**, and explicit dimensions) — even better, send **`103 Early Hints`** so the image starts downloading *before SSR finishes*! **(2) Collapse the JS waterfall:** inline pinned `__MFE_MANIFEST__` (0 extra RTT), emit **`<link rel='modulepreload'>`** for Gallery + Buy Box chunks, and deduplicate React/fonts across all 4 remotes. **(3) Protect the critical path:** **Reviews & Recs** sit below the fold — don't download or hydrate them at boot! Trigger them via `IntersectionObserver` (`rootMargin: '400px'`).",
    "**Finally, make `LCP < 2.0s` stay fast permanently:** without guardrails, 4 teams slowly bloat the PDP back to `4.5s` within 2 quarters! Add **CI per-remote bundle budgets** (e.g. Header `<= 25 KB`, Gallery `<= 45 KB`, Reviews `= 0 KB` above-the-fold!), track **`p75` field RUM LCP** segmented by device/remote release, and alert the *specific owning team* when their deploy regresses LCP by `> 100ms`!"
  ],
  steps: [
    [
      "Measure **all 4 LCP sub-parts** in DevTools & field RUM (`p75`)",
      "Identify whether the 4.6s comes from **TTFB**, **Resource load delay** (waterfall!), **Resource duration** (giant PNG!), or **Element render delay** (blocked main thread!).",
      "Prevents guessing and targets the exact bottleneck saving **seconds, not milliseconds**!"
    ],
    [
      "Make the **hero `<img>` discoverable at `t = 0`**",
      "Render hero `<img>` directly inside **initial SSR HTML** (NO `loading='lazy'`, add **`fetchpriority='high'`**) + **`103 Early Hints`** / `<link rel='preload'>`!",
      "Often slashes **1.5–2.5 seconds** of Resource Load Delay in one single change!"
    ],
    [
      "Optimize **hero image bytes** (`AVIF`/`WebP` + `srcset`/`sizes`)",
      "Serve exact slot size × DPR via Image CDN (`q=75–82`), reserve `aspect-ratio` (**0 CLS**), and preconnect to the **1** image CDN origin.",
      "Shrinks **Resource load duration** dramatically on slow 4G phones."
    ],
    [
      "Flatten the **federated JS waterfall**",
      "Inline pinned **`__MFE_MANIFEST__`** (eliminates 1 RTT!), emit **`modulepreload`** hints for critical chunks, ensure **1 React singleton**, and drop duplicate fonts/libs.",
      "Cuts main-thread parse/compile contention (**Element render delay** + **INP**!)."
    ],
    [
      "Evict **non-LCP remotes** from initial boot",
      "Load/hydrate **Reviews**, **Q&A**, and **Recommendations** lazily via **`IntersectionObserver`** (or `requestIdleCallback`), leaving sized SSR placeholders (**0 CLS**).",
      "Immediately stops 300 KB of below-fold code from competing with the hero image and Buy Box!"
    ],
    [
      "Lock gains with **per-remote CI budgets & RUM attribution**",
      "Set strict initial gz-KB budgets per team in CI; track **`p75` LCP** per remote deploy SHA and alert owning squad on regression `> 100ms`.",
      "Prevents silent 'death by a thousand cuts' across 4 independent teams!"
    ]
  ],
  detail: {
    gives: "Slashes federated PDP LCP from `~4.6s` to **`< 2.0s`** and prevents regressions across 4 independent release trains.",
    not: "Don't optimize solely for Lighthouse desktop Wi-Fi — always validate on **field RUM `p75` mobile 4G**!"
  },
  tables: [
    {
      at: 1,
      title: "The 4 LCP sub-parts on a federated PDP (`4.6s → 1.7s`)",
      head: ["LCP sub-part", "Before (`4.6s`)", "Root cause", "Top fix (`1.7s` target)"],
      rows: [
        ["**1. TTFB**", "`0.9s`", "SSR waits on Reviews remote", "**CDN cache + `500ms` deadline** (`0.3s`)"],
        ["**2. Resource load delay**", "**`2.3s`!!**", "6-step manifest/JS/API waterfall", "**SSR hero `<img>` + `fetchpriority='high'`** (`0.1s`!)"],
        ["**3. Resource load duration**", "`0.8s`", "1.1 MB raw JPEG", "**AVIF + `srcset`/`sizes` + CDN** (`0.5s`)"],
        ["**4. Element render delay**", "`0.6s`", "4 remotes hydrating at once", "**Defer Reviews/Recs + 1 React** (`0.2s`!)"]
      ],
      note: "Notice **Resource load delay** alone ate **50% of the entire `4.6s` LCP** — typical on federated apps!"
    }
  ],
  more: {
    2: {
      how: "Compare the **6-RTT waterfall** vs **flat `t = 0` discovery** timeline (in ms):",
      lang: "js",
      code: "const waterfall = { ttfb: 900, hostJs: 400, manifest: 250, remoteEntry: 300, chunk: 350, api: 450, heroImg: 800, render: 600 };\nconst flat      = { ttfb: 300, heroImgParallel: 500, hydrateCritical: 250 };\nconst sum = o => Object.values(o).reduce((a, b) => a + b, 0);\nconsole.log('waterfall LCP:', sum(waterfall), 'ms');\nconsole.log('flattened LCP:', sum(flat), 'ms');",
      out: "waterfall LCP: 4050 ms\nflattened LCP: 1050 ms",
      see: "Killing sequential discovery hops cuts **~3 full seconds** without rewriting a single UI component!",
      trade: "Requires SSR HTML (or edge injection) to know the hero image URL **before JS runs**."
    }
  },
  staff: [
    "**Don't forget `<link rel='preconnect'>` + `103 Early Hints`:** limit `preconnect` strictly to **1–2 critical origins** (image CDN / font CDN) — preconnecting 8 origins competes for DNS/TLS sockets!",
    "**Don't hydrate Reviews on boot with `React.lazy` inside an SSR'd tree if it fires immediately:** gate the import behind **`IntersectionObserver` (`rootMargin: '400px'`)** so users who bounce never download Reviews JS!",
    "**Watch third-party scripts (GTM, chat, pixels) pretending to be harmless:** tag managers inject 400 KB of blocking JS straight into the PDP — defer them to **post-LCP / interaction**!",
    "**Zero CLS while cutting LCP:** always reserve `aspect-ratio` on the hero gallery and `min-height` on deferred Reviews so speeding up paint doesn't push Buy Now down!"
  ],
  deeper: {
    titles: [
      "Breaking LCP into **4 sub-parts** (finding the real bottleneck!)",
      "Eliminating the 6-RTT federated manifest → hero image waterfall",
      "**`IntersectionObserver` lazy hydration** for below-the-fold remotes",
      "Per-remote CI performance budgets & attributed `p75` RUM alerts"
    ],
    next: ["mfe-ssr-versions-hydration-cache", "responsive-product-image-gallery", "mfe-design-system-distribution"]
  },
  practice: {
    title: "4-move LCP rescue plan",
    after: 1,
    points: [
      ["1. Expose hero at `t = 0`", "SSR `<img>` + `fetchpriority='high'` + `AVIF` + **NO `lazy`**!"],
      ["2. Flatten JS hops", "Inline `__MFE_MANIFEST__`, `modulepreload`, 1 React singleton."],
      ["3. Defer & guard", "Reviews/Recs on **`IntersectionObserver`** + **per-remote CI KB budgets**!"]
    ]
  },
  senior: {
    layers: {
      title: "Per-remote PDP budget contract",
      head: ["Remote", "Above fold?", "Initial JS budget (gz)", "Loading rule"],
      rows: [
        ["**Shell / Header**", "Yes", "`<= 25 KB`", "SSR + `modulepreload`"],
        ["**Gallery (LCP!)**", "**Yes**", "`<= 45 KB`", "**Hero `<img>` at `t=0`** + `fetchpriority='high'`"],
        ["**Buy Box / Price**", "Yes", "`<= 35 KB`", "SSR + immediate hydrate"],
        ["**Reviews / Recs**", "**No**", "**`0 KB` initial!**", "Lazy load on **`IntersectionObserver`**"]
      ],
      note: "Defer third-party pixels/chat widgets **until after LCP** (or first user interaction)!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Optimizing micro-renders before the waterfall", "Cutting 15 ms inside `React.memo` means **nothing** while the hero image sits idle for **2,300 ms** waiting on `manifest → remoteEntry → API`!"]
        ]
      ]
    ],
    measure: [
      "**Track:** field RUM **`p75` LCP** broken into all **4 sub-parts**, CLS (`<= 0.1`), INP (`<= 200ms`), and **CI gzip KB per remote**."
    ],
    code: {
      lang: "html",
      src: "<link rel=\"preconnect\" href=\"https://img.example.com\" crossorigin />\n<img src=\"https://img.example.com/p-800.avif\" width=\"800\" height=\"600\"\n  fetchpriority=\"high\" alt=\"Running shoe\" />",
      see: "Hero image starts downloading **at `t = 0`** — bypassing the entire JS waterfall!"
    },
    add: "Senior engineers **diagnose the 4 LCP sub-parts first**, attack **Resource load delay** (putting the **hero `<img>` in SSR HTML + `fetchpriority='high'` + `103 Early Hints`**), **inline `__MFE_MANIFEST__` + `modulepreload`**, **defer Reviews/Recs to `0 KB` initial via `IntersectionObserver`**, curb **3rd-party scripts**, and enforce **per-remote CI KB budgets + attributed `p75` RUM**."
  },
  sources: [
    ["web.dev: Optimize Largest Contentful Paint (4 Sub-parts)", "https://web.dev/articles/optimize-lcp"],
    ["MDN: Fetch Priority (`fetchpriority='high'`)", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/fetchPriority"],
    ["MDN: HTTP `103 Early Hints`", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103"]
  ],
  code: `// CI per-remote PDP budget checker (keeps 4 teams under LCP < 2.0s!)
const BUDGETS_KB = { shell: 25, gallery: 45, buybox: 35, reviews: 0 };

function checkBudgets(actualKb) {
  return Object.entries(BUDGETS_KB)
    .filter(([remote, max]) => (actualKb[remote] ?? 0) > max)
    .map(([remote, max]) => \`\${remote}: \${actualKb[remote]}KB > \${max}KB budget!\`);
}

console.log(checkBudgets({ shell: 22, gallery: 40, buybox: 31, reviews: 18 }));`,
  walk: [
    "`reviews: 0` enforces **zero below-the-fold Reviews JS** on initial PDP load — hydrate on `IntersectionObserver`!",
    "Run right in CI on every PR so teams catch regressions *before* merging (not 2 weeks later in CrUX!).",
    "Pair with **`p75` field RUM** tracking **Resource load delay**, **TTFB**, and **Element render delay**.",
    "Remember to check **CSS KB** and **total font KB** too — not just JS!"
  ],
  blocks: {
    main: ["js", "CI per-remote PDP initial-JS budget check"],
    intro: "Compare the **exact `Link` headers** for **`103 Early Hints`** on a PDP:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "HTTP 103 Early Hints (starts downloading hero image BEFORE SSR finishes!)",
        src: "HTTP/1.1 103 Early Hints\nLink: <https://img.example.com/shoe-800.avif>; rel=preload; as=image; fetchpriority=high\nLink: <https://cdn.example.com/shell.css>; rel=preload; as=style",
        notes: [
          "Browser starts fetching the LCP hero image **hundreds of ms before the HTML body even arrives**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "ssrHero", label: "Hero <img> in SSR HTML + fetchpriority? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "deferReviews", label: "Defer Reviews/Recs off boot? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "avif", label: "AVIF + srcset/sizes? (0=raw JPEG, 1=AVIF)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      let ms = 4600;
      if (v.ssrHero) ms -= 1900;
      if (v.deferReviews) ms -= 650;
      if (v.avif) ms -= 450;
      const color = ms <= 2000 ? "#4ade80" : ms <= 3000 ? "#fbbf24" : "#f87171";
      return `Estimated mobile p75 LCP: <b style='color:${color}'>${(ms / 1000).toFixed(2)}s</b> ${ms <= 2000 ? "(GOOD Core Web Vital!)" : "(Needs more critical-path cuts!)"}`;
    }
  },
  exercises: [
    [
      "Why is **Resource load delay** usually the #1 LCP killer on a federated PDP?",
      "Trace every hop before `<img src='hero.avif'>` starts downloading.",
      "Discovery waterfall.",
      "If the hero image is only rendered after **`HTML → host → manifest → remoteEntry → chunk → API`**, the image sits idle for **2+ seconds**! Render it in **SSR HTML at `t = 0`** with **`fetchpriority='high'`**."
    ],
    [
      "Should **Reviews** be in the initial PDP JS bundle at `<= 15 KB` or **`0 KB`**?",
      "Where does Reviews sit on the screen?",
      "Below the fold.",
      "**`0 KB` initial!** Render a sized placeholder (0 CLS) and fetch/hydrate Reviews lazily via **`IntersectionObserver`** (`rootMargin: '400px'`)!"
    ],
    [
      "You cut LCP from `4.6s` to `1.7s` — how do you stop 4 teams from creeping it back to `4s`?",
      "Governance in CI + RUM.",
      "Budgets + alerts.",
      "Enforce **per-remote initial gz-KB budgets in CI** + monitor **field `p75` LCP attributed by remote SHA**!"
    ]
  ],
  myths: [
    ["Add `React.memo` everywhere to fix a 4.6s LCP.", "False — LCP is almost always **TTFB + discovery waterfall + image bytes**, not tiny React re-renders!"],
    ["Adding `loading='lazy'` to the PDP gallery speeds up LCP.", "False — **delays the hero image** and directly **worsens LCP**! Use **`fetchpriority='high'`**."],
    ["Optimize for Lighthouse on a MacBook Pro Wi-Fi.", "False — track **field RUM `p75` on real mobile 4G** (CrUX / Web Vitals)!"],
    ["Let all 4 remotes hydrate on page boot — they're small individually.", "Four 'small' remotes + duplicate deps quickly turn into **800 KB competing on the main thread**!"],
    ["Third-party tag managers never affect LCP.", "False — synchronous marketing pixels/chat scripts routinely add **500–1,200 ms** to LCP/INP!"]
  ],
  mistakes: [
    "Fetching the hero image URL only *after* a remote's JS + client API call finishes.",
    "Forgetting to inline `__MFE_MANIFEST__` (adds an extra serial RTT before any remote starts!).",
    "Not auditing duplicate fonts/React/utilities across the 4 remotes.",
    "Zero per-remote bundle budgets in CI."
  ],
  say: "To cut LCP from 4.6 seconds to under 2 seconds on a four-remote PDP, I start by measuring the four LCP sub-parts in DevTools and field p75 RUM — TTFB, resource load delay, resource load duration, and element render delay — rather than guessing with React.memo. On federated PDPs, resource load delay is usually the biggest killer because of a six-step waterfall: HTML, host JS, manifest, remoteEntry, chunk, API, and only then the hero image. So my first win is making the hero image discoverable at t=0 straight inside initial SSR HTML with AVIF/WebP, accurate srcset and sizes, fetchpriority='high', no loading='lazy', and 103 Early Hints. Next I collapse the JS waterfall by inlining the pinned manifest, adding modulepreload for critical Gallery and Buy Box chunks, and deduplicating React and webfonts. Then I evict below-the-fold remotes like Reviews and Recommendations from boot to zero initial KB using IntersectionObserver with sized placeholders so there's zero CLS, and defer third-party pixels. Finally, I lock the gain in with per-remote CI bundle budgets and attributed p75 RUM alerts.",
  follow: [
    "I also keep preconnect limited to one or two critical origins like the image CDN so DNS/TLS handshakes don't compete with the hero fetch, and note that improving LCP on cached SSR HTML also requires keeping TTFB tight via streaming and soft purges.",
    ["Name the **4 official LCP sub-parts**.", "**TTFB**, **Resource load delay**, **Resource load duration**, and **Element render delay**."],
    ["Why does **inlining `__MFE_MANIFEST__`** help LCP directly?", "Eliminates an entire **sequential network RTT** before critical remotes can begin downloading — and guarantees hydration version parity!"],
    ["How do you measure success accurately?", "**Field RUM `p75` LCP** (mobile 4G, CrUX / `web-vitals`) — NOT a single Lighthouse run on desktop!"],
    ["Why defer **Reviews** with `IntersectionObserver` instead of just `React.lazy`?", "`React.lazy` inside an above-the-fold tree **still fetches immediately on mount**; `IntersectionObserver` keeps it at **`0 KB`** until the user scrolls near it!"]
  ],
  check: [
    ["Which LCP sub-part is typically the **#1 killer on federated PDPs**?", "**Resource load delay** (hero `<img>` trapped behind a multi-hop manifest/JS/API waterfall!)."],
    ["What is the **initial JS budget** for a below-the-fold Reviews remote on boot?", "**`0 KB`** — lazy-load on **`IntersectionObserver`**!"]
  ],
  quiz: [
    ["Where should the PDP **hero `<img>`** be discovered so it downloads at `t = 0`?", "**Directly in initial SSR HTML** (+ **`fetchpriority='high'`** / `103 Early Hints`)!"],
    ["What attribute must **NEVER** be on the hero LCP image?", "**`loading='lazy'`**."],
    ["What percentile matters for **Core Web Vitals (CrUX)**?", "**`p75`** (real-user field data, especially mobile!)."],
    ["How do you stop 4 teams from slowly regressing LCP over time?", "**Per-remote CI gz-KB budgets** + **attributed `p75` RUM alerts**."]
  ],
  keys: [
    "**Profile 4 LCP sub-parts** — on MFEs, **Resource load delay** (waterfall!) almost always dominates.",
    "**Hero at `t = 0`:** SSR `<img>` + **`fetchpriority='high'`** + **AVIF/`srcset`/`sizes`** + **`103 Early Hints`**.",
    "**Collapse JS:** inline **`__MFE_MANIFEST__`**, `modulepreload` critical chunks, dedupe React/fonts.",
    "**Protect boot:** Reviews/Recs = **`0 KB` initial** (`IntersectionObserver`), defer 3rd-party, **CI KB budgets + `p75` RUM**!"
  ],
  moreKeys: [
    "Limit `<link rel='preconnect'>` strictly to 1–2 critical origins.",
    "Always reserve `aspect-ratio`/`min-height` so cutting LCP never introduces CLS."
  ],
  rule: "Put the hero image on line 1 of the HTML, collapse the remote waterfall, keep below-fold remotes at 0 KB, and budget every team in CI.",
  portal: {
    good: [
      "Fix the **4 LCP sub-parts**: hero `<img>` in **SSR HTML at `t=0`** (`fetchpriority='high'`, AVIF, NO `lazy`) + `103 Early Hints`.",
      "Inline `__MFE_MANIFEST__`, defer Reviews/Recs to **`0 KB` initial** (`IntersectionObserver`), enforce **per-remote CI KB budgets**."
    ],
    code: {
      lang: "html",
      tags: ["microfrontends", "performance", "cwv"],
      src: "<img src=\"https://img.example.com/p-800.avif\" width=\"800\" height=\"600\" fetchpriority=\"high\" alt=\"Product\" />"
    }
  }
});
