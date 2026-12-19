registerGuide("performance-basics", {
  id: "performance-basics",
  track: "web",
  order: 17,
  level: "Easy",
  title: "Web performance basics: what slow means and how to measure it",
  concepts: ["performance", "vitals", "lcp", "measurement"],
  goal: "You will be able to define 'slow' in measurable user terms (LCP, INP, CLS and TTFB), explain lab vs field data, pick the 75th percentile over averages, and spot the biggest quick wins before optimising blindly. The running example is a slow mobile product page.",
  expects: "Interviewers want to hear that you *measure before optimising*, know the three Core Web Vitals (**LCP**, **INP**, **CLS**) plus **TTFB**, understand why real-user field data (p75) beats a single laptop Lighthouse score, and attack the biggest bottleneck first (images, JS size, main-thread blocking, layout shifts).",
  ask: [
    "What does 'slow' mean for a real web user — which metrics measure it?",
    "What is the difference between lab data (Lighthouse) and field data (RUM / CrUX)?",
    "Why do teams look at the 75th percentile (p75) instead of averages?",
    "Where do you look first when a page feels slow?"
  ],
  words: [
    ["TTFB", "Time to First Byte: how long the browser waits after requesting a page until the very first byte of HTML arrives."],
    ["FCP", "First Contentful Paint: when the first piece of text or image appears on screen."],
    ["LCP", "Largest Contentful Paint: when the main visible content (hero image or big heading) finishes painting. Target: `≤ 2.5 s`."],
    ["INP", "Interaction to Next Paint: how fast the page visually responds to clicks, taps or keystrokes. Target: `≤ 200 ms`."],
    ["CLS", "Cumulative Layout Shift: how much visible content jumps unexpectedly while loading. Target: `≤ 0.1`."],
    ["Core Web Vitals", "Google's three primary user-experience metrics: **LCP** (loading), **INP** (responsiveness) and **CLS** (stability)."],
    ["Lab data", "Measurements taken on a synthetic test machine under fixed conditions (e.g. Lighthouse, DevTools)."],
    ["Field data (RUM)", "Real User Monitoring collected from actual visitors across real phones, networks and countries (e.g. CrUX)."],
    ["75th percentile (p75)", "The value that 75% of real visits meet or beat — exposes slow mobile users hidden by averages."],
    ["Main thread", "Where JS execution, layout and paint work queue up; heavy JS stalls both loading and clicks."],
    ["Long task", "Main-thread work taking over `50 ms`, which delays responses to taps and clicks."],
    ["Performance budget", "An agreed cap (e.g. `≤ 170 KB` initial gzipped JS, `LCP ≤ 2.5 s`) enforced in CI."]
  ],
  like: [
    "Timing a restaurant from a customer's seat",
    "Saying 'the kitchen feels slow' is vague — diners notice three specific things.",
    [
      ["LCP", "is how long until your **main dish** actually hits the table (`≤ 2.5 s`)."],
      ["INP", "is how fast the waiter reacts when you **raise your hand** (`≤ 200 ms`)."],
      ["CLS", "is whether the table **suddenly jerks** right as you reach for your fork (`≤ 0.1`)."],
      ["Lab vs field data", "lab data is a quiet Tuesday dress rehearsal; field data is Saturday night rush hour with real diners."]
    ]
  ],
  flow: [
    "Measure real users (field p75)",
    "Spot failing metric (LCP / INP / CLS)",
    "Reproduce in lab (DevTools / Lighthouse)",
    "Fix biggest bottleneck first",
    "Verify in field & guard with CI budget"
  ],
  who: ["RUM / CrUX", "diagnose symptom", "throttled profile", "images / JS / layout", "prevent regression"],
  read: "Always start with **field data** to know *if* users hurt, use **lab data** to figure out *why*, then confirm the win back in the field.",
  explain: [
    "'Make it faster' means nothing until you split **slow** into three human questions: *Did the main content load quickly?* (**LCP**), *Does tapping respond right away?* (**INP**), and *Does the page stay still?* (**CLS**).",
    "A single fast score on your laptop proves very little. Real users visit on mid-range phones, crowded train Wi-Fi and long round trips. That is why teams measure the **75th percentile (p75)** of **field data** (Real User Monitoring) — averages hide the slowest 25% of visitors.",
    "Once you know *which* metric failed, the biggest wins are usually simple: shrink and prioritise the hero image (LCP), ship less JS and break up long tasks (INP), and reserve space for images/ads/fonts (CLS)."
  ],
  steps: [
    [
      "Measure the right metrics (TTFB, LCP, INP, CLS)",
      "Focus on Core Web Vitals plus TTFB rather than old metrics like `window.onload`.",
      "Users care when the main content is usable and responsive — not when a tiny tracking pixel finished downloading."
    ],
    [
      "Separate lab data from field data",
      "Use **field data** (CrUX, `web-vitals` library sent to analytics) to know how real users experience the site, and **lab data** (DevTools, Lighthouse) to debug and reproduce.",
      "Lab tests are repeatable; field data tells the truth."
    ],
    [
      "Read percentiles (p75 / p95), never just averages",
      "If 9 visits take 1 s and 1 visit takes 20 s, the average looks calm (~2.9 s) while 1 in 10 users stares at a blank screen.",
      "Core Web Vitals score the **75th percentile** — three out of four visits must hit 'Good'."
    ],
    [
      "Improve LCP (`≤ 2.5 s`)",
      "Speed up TTFB (CDN, caching), discover the hero image early in HTML (never lazy-load it!), serve modern responsive formats (AVIF/WebP + `srcset`), and add `fetchpriority=\"high\"`.",
      "Most LCP delays come from either slow HTML/TTFB or a hidden hero image discovered late."
    ],
    [
      "Improve INP (`≤ 200 ms`)",
      "Ship less JavaScript, remove unused third-party scripts, avoid expensive re-renders, and break up long tasks (> 50 ms) so taps don't wait behind JS.",
      "The cheapest code to run on a slow phone is code you never shipped."
    ],
    [
      "Improve CLS (`≤ 0.1`)",
      "Add explicit `width` and `height` (or `aspect-ratio`) to images/videos/embeds, reserve min-height slots for dynamic banners/ads, and avoid inserting bars above existing content after load.",
      "Also pair web fonts with `font-display: swap` and matched fallback metrics to curb text jumps."
    ],
    [
      "Keep speed fixed with performance budgets",
      "Set JS/CSS/image size budgets and Lighthouse CI thresholds on pull requests.",
      "Pages rarely slow down overnight — they slow down 30 KB at a time across twenty PRs."
    ]
  ],
  detail: {
    gives: "Clear metrics (TTFB, LCP, INP, CLS), field p75 tracking and simple CI budgets turn performance from opinions into measurable engineering wins.",
    not: "A Lighthouse 100 score on an empty test laptop does **not** guarantee fast INP or LCP for real mobile customers.",
    cards: {
      1: {
        rows: [
          ["LCP ≤ 2.5 s", "Loading", "Time until main hero image or heading paints."],
          ["INP ≤ 200 ms", "Responsiveness", "Worst tap/click/key latency during the visit."],
          ["CLS ≤ 0.1", "Visual stability", "Unexpected movement of visible elements."]
        ],
        read: "Green thresholds are Google's official Core Web Vitals targets measured at the **75th percentile**."
      }
    },
    bars: {
      title: "Where a 3.2 s LCP often hides (example mobile visit)",
      rows: [
        ["Before (unoptimised)", [["TTFB", 800], ["Discovery", 600], ["Download", 1400], ["Render", 400]]],
        ["After (CDN + eager hero + AVIF)", [["TTFB", 250], ["Discovery", 100], ["Download", 500], ["Render", 150]]]
      ],
      read: "Cutting TTFB with a CDN, removing `loading=\"lazy\"` from the hero image and compressing it turns 3.2 s (Poor) into 1.0 s (Good) without rewriting your framework!"
    }
  },
  tables: [
    {
      at: 3,
      title: "Core Web Vitals thresholds",
      head: ["Metric", "Good", "Needs work", "Poor"],
      rows: [
        ["**LCP** (loading)", "`≤ 2.5 s`", "`2.5 – 4.0 s`", "`> 4.0 s`"],
        ["**INP** (responsiveness)", "`≤ 200 ms`", "`200 – 500 ms`", "`> 500 ms`"],
        ["**CLS** (stability)", "`≤ 0.1`", "`0.1 – 0.25`", "`> 0.25`"],
        ["**TTFB** (supporting)", "`≤ 800 ms`", "`800 – 1800 ms`", "`> 1800 ms`"]
      ],
      note: "Always split metrics by **device type (mobile vs desktop)** — mixing desktop Wi-Fi hides mobile pain."
    },
    {
      at: 2,
      title: "Lab data vs Field data",
      head: ["", "Lab (Lighthouse / DevTools)", "Field (RUM / CrUX)"],
      rows: [
        ["Who", "Simulated single machine", "Actual visitors & devices"],
        ["Repeatability", "High (great for debugging & CI)", "Varies by traffic & geography"],
        ["Captures real INP?", "No (only approximates via TBT)", "**Yes** (real clicks & taps)"],
        ["Use for", "Reproducing bugs & catching PR bloat", "Measuring real UX & business impact"]
      ],
      note: "Total Blocking Time (**TBT**) is the lab proxy for **INP** — high TBT usually predicts sluggish clicks on phones."
    }
  ],
  more: {
    1: {
      trade: "Don't chase micro-optimisations like rewriting `.map()` into a `for` loop before fixing a 2 MB hero image or a 600 KB JS bundle."
    },
    4: {
      how: "In Chrome Console on any site, read its current LCP entry via `PerformanceObserver`.",
      lang: "js",
      code: "new PerformanceObserver(l => console.log('LCP:', Math.round(l.getEntries().at(-1).startTime), 'ms')).observe({ type: 'largest-contentful-paint', buffered: true });",
      see: "Prints the exact LCP timestamp in milliseconds for this page load."
    },
    5: {
      trade: "Removing one heavy third-party chat/analytics tag often wins back more INP than weeks of React memoisation."
    }
  },
  staff: [
    "Always tie performance work to **business impact** (conversion, bounce rate, search rank) and **real user field data** at p75 split by device and country. Lab scores persuade engineers; real-user curves persuade leadership.",
    "Attack the **largest bottleneck first** by reading the waterfall and flame chart: usually TTFB/redirects, an unoptimised or lazy-loaded hero image, oversized JS bundles or heavy third-party scripts.",
    "Enforce **automated budgets in CI** (route JS size, image caps, Lighthouse CI) so performance stops regressing silently between big cleanup sprints.",
    "Audit **third-party scripts** regularly (analytics, A/B testing, chat widgets). Defer them, load them after interaction, or remove unused ones — they frequently own half of main-thread blocking time."
  ],
  deeper: {
    titles: [
      "Tie p75 field data to business outcomes",
      "Fix the biggest bar first",
      "Prevent regressions with CI budgets",
      "Audit third-party scripts"
    ],
    next: ["vitals", "page-load", "devtools"]
  },
  practice: {
    title: "Quickest high-impact wins on most sites",
    after: 1,
    points: [
      ["LCP hero image", "Never lazy-load it; serve WebP/AVIF with `srcset` and `fetchpriority=\"high\"`."],
      ["Bundle hygiene", "Code-split routes, drop unused dependencies and audit third-party tags."],
      ["Zero-shift layout", "Always set `width`/`height` or `aspect-ratio` on media and reserve space for dynamic slots."]
    ]
  },
  senior: {
    layers: {
      title: "Fast triage guide by failing metric",
      head: ["Bad metric", "First suspects", "Quickest check"],
      rows: [
        ["High TTFB (`> 800 ms`)", "Slow DB/SSR, no CDN, redirect chains", "Network tab → first HTML Timing bar"],
        ["Slow LCP (`> 2.5 s`)", "Lazy hero image, huge unresized photo, render-blocking CSS", "Performance panel → LCP subpart breakdown"],
        ["High INP (`> 200 ms`)", "Long JS tasks, massive re-renders, third-party scripts", "Performance trace around slow tap"],
        ["High CLS (`> 0.1`)", "Missing image dims, injected banners, font swaps", "DevTools Rendering → Layout Shift Regions"]
      ],
      note: "Break LCP into its 4 sub-parts (TTFB, Resource Load Delay, Resource Load Duration, Render Delay) before guessing a fix."
    },
    groups: [
      [
        "Avoiding premature optimisation",
        [
          ["Measure → change → re-measure", "Micro-optimising a 0.2 ms loop while shipping a 1.5 MB PNG wastes everyone's time."]
        ]
      ]
    ],
    measure: [
      "**Field p75 (RUM / CrUX):** LCP, INP and CLS split by mobile vs desktop.",
      "**Lab baseline:** throttled Lighthouse + DevTools Performance trace on a clean profile.",
      "**CI budgets:** initial JS KB per route and image size warnings."
    ],
    code: {
      lang: "js",
      src: "const [n] = performance.getEntriesByType('navigation');\nconsole.log('TTFB:', Math.round(n.responseStart), 'ms | HTML size:', n.transferSize, 'bytes');",
      see: "Your page's exact Time to First Byte and compressed HTML transfer size."
    },
    add: "Senior engineers anchor speed discussions in field p75 Core Web Vitals segmented by device, break LCP/INP/CLS down into root-cause sub-parts before touching code, tame third-party scripts, and guard wins permanently with CI budgets."
  },
  sources: [
    ["web.dev: Core Web Vitals", "https://web.dev/articles/vitals"],
    ["web.dev: Optimize LCP", "https://web.dev/articles/optimize-lcp"],
    ["web.dev: Optimize INP", "https://web.dev/articles/optimize-inp"],
    ["web.dev: Lab and field data", "https://web.dev/articles/lab-and-field-data-differences"]
  ],
  code: `// Paste into Chrome Console to inspect Core Web Vitals timing entries
const [nav] = performance.getEntriesByType('navigation');
console.log('TTFB:', Math.round(nav.responseStart), 'ms');

// Largest Contentful Paint (target <= 2500 ms)
new PerformanceObserver(list => {
  const last = list.getEntries().at(-1);
  console.log('LCP:', Math.round(last.startTime), 'ms', last.element?.tagName);
}).observe({ type: 'largest-contentful-paint', buffered: true });

// Cumulative Layout Shift (target <= 0.1)
let cls = 0;
new PerformanceObserver(list => {
  for (const e of list.getEntries()) if (!e.hadRecentInput) cls += e.value;
  console.log('CLS:', cls.toFixed(3));
}).observe({ type: 'layout-shift', buffered: true });`,
  walk: [
    "`navigation[0].responseStart` gives exact Time to First Byte (TTFB).",
    "Passing `buffered: true` lets `PerformanceObserver` report entries that already fired before you pasted the script.",
    "For CLS, skipping entries with `e.hadRecentInput` ensures intentional user-triggered shifts (like opening an accordion) are not penalised."
  ],
  blocks: {
    main: ["javascript", "measure TTFB, LCP and CLS live with PerformanceObserver"],
    intro: "Paste the observer snippet into any page Console, then compare averages vs percentiles in Node.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why p75 exposes slow users hidden by averages",
        src: "const times = [900, 950, 1000, 1000, 1050, 1100, 1200, 2900, 3400, 4200];\nconst avg = times.reduce((a, b) => a + b, 0) / times.length;\nconst p75 = times[Math.ceil(times.length * 0.75) - 1];\nconsole.log('avg:', avg, 'ms | p75:', p75, 'ms');",
        out: "avg: 1770 ms | p75: 2900 ms",
        notes: [
          "The average (`1770 ms`) looks 'Good' (`≤ 2500 ms`), while the real **p75** (`2900 ms`) reveals 1 in 4 users actually experience a slow load!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "lcp", label: "LCP (ms)", min: 500, max: 6000, step: 100, value: 2200 },
      { id: "inp", label: "INP (ms)", min: 50, max: 800, step: 25, value: 180 },
      { id: "cls", label: "CLS", min: 0, max: 0.5, step: 0.02, value: 0.06 }
    ],
    run: v => {
      const rate = (val, good, mid) => val <= good ? "✅ Good" : val <= mid ? "⚠️ Needs work" : "❌ Poor";
      return `<ul>
        <li><b>LCP:</b> ${v.lcp} ms — ${rate(v.lcp, 2500, 4000)}</li>
        <li><b>INP:</b> ${v.inp} ms — ${rate(v.inp, 200, 500)}</li>
        <li><b>CLS:</b> ${v.cls.toFixed(2)} — ${rate(v.cls, 0.1, 0.25)}</li>
      </ul>`;
    }
  },
  exercises: [
    [
      "Diagnose a bad metric",
      "A product page loads fast (LCP 1.6 s) and never shifts (CLS 0.02), yet mobile users complain filters feel frozen when tapped. Which metric is failing and what do you inspect?",
      "Which metric measures tap/click responsiveness?",
      "**INP** (`> 200 ms`). Record a Performance trace of tapping the filter with 4× CPU throttling and look for long JS/layout tasks (`> 50 ms`)."
    ],
    [
      "Fix a lazy hero image",
      "A page's top hero banner has `loading=\"lazy\"` and LCP is 3.9 s. What two attributes fix discovery and priority?",
      "Think about removing delay and signalling urgency.",
      "Remove `loading=\"lazy\"` and add `fetchpriority=\"high\"` (plus responsive `srcset`/`sizes` and explicit `width`/`height`)."
    ],
    [
      "Explain p75 vs average",
      "Why do Core Web Vitals judge sites on the 75th percentile instead of the mean?",
      "What does an average hide when most users are fast desktop visitors?",
      "A few extreme outliers or a large slow-mobile tail get hidden inside an average; p75 guarantees three out of four real visits meet the target."
    ]
  ],
  myths: [
    ["Lighthouse 100 on my laptop means users experience a fast site.", "It's one synthetic run; always verify real-user **field data (p75)** split by mobile vs desktop."],
    ["`loading=\"lazy\"` should be added to *every* image on the page.", "Lazy-loading the above-the-fold hero image delays discovery and hurts LCP."],
    ["Average load time is the best summary metric.", "Averages mask the slowest 25% of mobile visitors; use p75/p95."],
    ["Performance means micro-optimising JS loops first.", "Big images, slow TTFB, unused JS bundles and third-party scripts dominate real bottlenecks."],
    ["CLS only matters for ads.", "Un-sized images, late cookie banners and font swaps cause CLS on any site."]
  ],
  mistakes: [
    "Optimising without measuring a baseline first.",
    "Lazy-loading the LCP hero image.",
    "Ignoring mobile devices by testing only on desktop Wi-Fi.",
    "Skipping CI budgets, allowing bundle bloat to creep back in."
  ],
  say: "Instead of vague 'slow', I measure Core Web Vitals: LCP for loading under 2.5 seconds, INP for tap responsiveness under 200 milliseconds, and CLS for visual stability under 0.1 — plus TTFB. I use real-user field data at the 75th percentile to see what visitors actually feel, because averages and fast laptops hide mobile pain, and lab tools like DevTools and Lighthouse to reproduce and diagnose. Then I fix the biggest bottleneck first — usually hero images, heavy JS or third-party scripts, or unsized layout slots.",
  follow: [
    "To make wins stick, I break LCP down into sub-parts before editing code, measure before and after every change on a clean throttled profile, audit third-party scripts regularly, and enforce bundle and Lighthouse budgets in CI so regressions fail the PR that introduced them.",
    ["Difference between lab data and field data?", "Lab runs in controlled synthetic environments (great for debugging and CI). Field data (RUM/CrUX) records real users on real phones and networks."],
    ["What is the lab proxy for INP?", "Total Blocking Time (TBT) — high main-thread blocking during load usually correlates with sluggish taps."],
    ["How do you quickly reduce CLS?", "Set explicit `width`/`height` or `aspect-ratio` on media, reserve space for dynamic banners/ads, and avoid inserting bars above existing content."],
    ["Why not lazy-load the hero image?", "It is visible immediately; lazy-loading waits for layout and JS, delaying your LCP."]
  ],
  check: [
    ["What do LCP, INP and CLS each measure?", "Loading (LCP), responsiveness to input (INP), and visual stability / layout shifts (CLS)."],
    ["What percentile do Core Web Vitals evaluate?", "The **75th percentile (p75)** of real page visits."]
  ],
  quiz: [
    ["What are the 'Good' targets for LCP, INP and CLS?", "LCP `≤ 2.5 s`, INP `≤ 200 ms`, CLS `≤ 0.1`."],
    ["Why does a laptop Lighthouse run differ from field data?", "Real users have slower CPUs, variable networks, extensions and actual click interactions."],
    ["What is a 'long task'?", "Main-thread work lasting longer than `50 ms`."],
    ["What is the single cheapest way to speed up JS execution?", "Ship less JavaScript (remove/defer unused bundles and third-party scripts)."]
  ],
  keys: [
    "Core Web Vitals: **LCP** `≤ 2.5 s`, **INP** `≤ 200 ms`, **CLS** `≤ 0.1` (plus TTFB).",
    "Use **field data (p75)** to know *if* users hurt; **lab data** to find *why*.",
    "Fix biggest bottlenecks first: eager hero images, less JS, reserved layout dimensions.",
    "Protect gains with automated CI performance budgets."
  ],
  moreKeys: [
    "Averages hide slow mobile users — always track p75/p95 split by device.",
    "Measure → change one thing → re-measure."
  ],
  rule: "Never guess what makes a page slow — believe field p75 first, use the lab to explain it, and fix the widest bar first.",
  portal: {
    good: [
      "Core Web Vitals: LCP ≤ 2.5 s (loading), INP ≤ 200 ms (responsiveness), CLS ≤ 0.1 (stability).",
      "Field data (RUM/CrUX at p75) shows real user experience; lab data (Lighthouse/DevTools) helps debug it.",
      "Averages hide slow mobile users — segment p75 by device type.",
      "Biggest wins: never lazy-load the hero image, ship less JS, tame third-party tags, reserve media dimensions."
    ],
    code: {
      lang: "javascript",
      tags: ["performance", "vitals", "lcp", "cls"],
      src: "const [nav] = performance.getEntriesByType('navigation');\nconsole.log('TTFB:', Math.round(nav.responseStart), 'ms');\nnew PerformanceObserver(l => {\n  console.log('LCP:', Math.round(l.getEntries().at(-1).startTime), 'ms');\n}).observe({ type: 'largest-contentful-paint', buffered: true });"
    }
  }
});
