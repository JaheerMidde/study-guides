registerGuide("cls-regression-nextjs-catalog", {
  id: "cls-regression-nextjs-catalog",
  track: "react",
  order: 25,
  level: "Hard",
  title: "Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31",
  concepts: ["react", "nextjs", "cls", "performance"],
  goal: "You will be able to triage and fix a sudden production CLS regression (`0.04 → 0.31`, Poor) on a Next.js catalog route — using RUM attribution (`largestShiftTarget`) and the Performance panel layout-shift track, catching the top 5 Next.js culprits, and adding a CI regression gate. The running example is a storefront catalog at `shop.example/catalog`.",
  verified: "2026-12-20",
  expects: "This is a practical incident-response filter, not a definition quiz. A weak answer jumps straight to guessing about images or wrapping the page in `opacity: 0` until hydration. A strong candidate correlates the jump timestamp with non-code changes first (CMS banners, A/B flags, GTM tags), reads `largestShiftTarget` on mobile 375px, reserves real geometry, and adds a regression gate so the shift stays fixed.",
  ask: [
    "CLS on `/catalog` jumped overnight from **`0.04` (Good)** to **`0.31` (Poor)**. Walk through your first 15 minutes of triage.",
    "What are the **5 most common causes** of a sudden CLS regression on a Next.js catalog route?",
    "How does **CMS/experiment/A-B banner injection** cause a `0.27` jump right after hydration?",
    "How do you fix **web-font shifts (`FOUT`)**, **unsized images**, and **mismatched `<Suspense>` skeletons** permanently?"
  ],
  words: [
    ["CLS regression (`0.04 → 0.31`)", "Jump from **Good (`≤ 0.1`)** straight into **Poor (`> 0.25`)** — almost always triggered by **one recent deploy, CMS banner, A/B flag, or ad/tag change**."],
    ["`layout-shift` PerformanceEntry", "Browser API listing exact `value`, `startTime`, and **`sources`** (`node`, `previousRect`, `currentRect`) — tells you *literally* which DOM box jumped and by how many pixels."],
    ["`largestShiftTarget` (`web-vitals/attribution`)", "Exact CSS selector of the element contributing the largest layout shift in real users' browsers."],
    ["Impact × Distance fraction", "How CLS scores a shift: fraction of viewport affected (`impact`) × how far it moved (`distance`) — pushing the *entire* catalog grid down `120 px` immediately scores **`~0.25–0.35`**."],
    ["Top-injected promo / consent banner", "#1 cause of sudden `0.30` CLS spikes: client-side `useEffect` / A-B script injects a banner *above* the catalog grid after paint, shoving everything down."],
    ["Skeleton height mismatch", "Next.js `loading.tsx` / `<Suspense>` fallback is `180 px` tall, then real product cards / filter chips stream in at `420 px` tall → huge shift."],
    ["Unsized `<img>` / `next/image`", "Missing `width`/`height` (or `fill` without an `aspect-ratio` parent container) collapses image box to `0 px` until download finishes."],
    ["`next/font` metric overrides", "Next.js built-in font loader automatically generates **`size-adjust` fallback metrics** so swapping from system font → web font causes **near-zero CLS**."],
    ["Hydration client-only mount shift", "Conditional `{isClient && <PersonalizedBar />}` pushing SSR content downward right after hydration."],
    ["`transform` vs layout properties", "Animating/moving via **`transform: translateY()`** NEVER triggers CLS; changing `top`, `height`, `margin`, or inserting DOM above content DOES."],
    ["`scrollbar-gutter: stable`", "Prevents subtle horizontal CLS when pages transition between short and tall content or open modals."],
    ["User-initiated shift exemption", "Layout shifts within **`500 ms` of a click/tap/key** (e.g. expanding an accordion) are excluded from CLS — unexpected post-load/async shifts are penalized."],
    ["RUM (Real User Monitoring)", "Field telemetry collected from real visitors' browsers (for example via `web-vitals/attribution`), capturing p75 Core Web Vitals per route and device."],
    ["GTM (Google Tag Manager)", "A third-party tag loader that lets marketing teams inject scripts or banners at runtime without a Git deploy."],
    ["CMP (Consent Management Platform)", "A third-party cookie-consent banner library; if injected in document flow above the catalog, it shoves the whole grid down."]
  ],
  like: [
    "Someone sliding a tray underneath your entire dinner plate after you started eating",
    "This explains why **one 80 px top banner** on `shop.example/catalog` turns CLS from `0.04` into `0.31`.",
    [
      ["Why `0.04 → 0.31` happens so suddenly", "One marketing promo banner or cookie bar injected **above the grid** pushes **85% of the entire viewport** down."],
      ["Fix (reserve or overlay)", "Either **SSR it with fixed reserved height** (so nothing ever moves) OR render cookie/toast bars as **fixed-position overlays** (`position: fixed; bottom: 0;`)."],
      ["Why `next/image` + `aspect-ratio` matters", "Leaving an empty placeholder chair of the **exact right size** so nothing scoots sideways when the guest arrives."]
    ]
  ],
  flow: [
    "**Triage (min 0–5):** check **deploy timestamp, feature flags, CMS banners & GTM tags** (did CLS jump at one exact hour?)",
    "**Pinpoint (min 5–10):** check RUM **`largestShiftTarget`** + DevTools **Performance -> Layout Shifts** (`sources`)",,
    "**Classify root cause:** top-injected banner? unsized `next/image`? skeleton mismatch? font swap? client hydration bar?",
    "**Fix geometry:** SSR + reserve exact space (`min-height` / `aspect-ratio`), overlay fixed bars, `next/font`",
    "**Lock it down:** verify `CLS ≤ 0.05` lab + RUM + **Lighthouse CI CLS budget (`≤ 0.08`)**"
  ],
  who: ["check flags/CMS.", "`largestShiftTarget`", "reserve space", "`next/font`", "LHCI budget"],
  read: "For a sudden **`0.04 → 0.31`** jump, **correlate with deploys/CMS/A-B flags first**, pinpoint **`largestShiftTarget`**, **reserve exact geometry (or `position: fixed` overlay)**, and lock it in with **Lighthouse CI**.",
  explain: [
    "When CLS jumps abruptly from **`0.04` to `0.31`**, don't guess randomly — **check what changed at that exact timestamp.** In e-commerce Next.js apps, half of sudden `0.25+` spikes aren't even code PRs: they're a **marketing promo banner**, **A/B test script**, **cookie consent widget**, or **third-party GTM tag** injecting DOM *above* the catalog grid after first paint (shoving 80%+ of the viewport downward).",
    "Pinpoint the exact shifting node in 2 minutes using **`web-vitals/attribution`** (`largestShiftTarget`, `largestShiftTime`, `loadState`) and Chrome DevTools Performance → **Layout Shifts** track (hover the red diamond to see **before/after rects**). The 5 classic Next.js culprits: (1) **client-injected top banner** (fix: SSR it with exact height, or `position: fixed` overlay); (2) **unsized `next/image` / CMS images** (fix: explicit `width`/`height` or `aspect-ratio` wrapper); (3) **streaming `<Suspense>` / `loading.tsx` skeleton height mismatch** (fix: match exact slot heights); (4) **web-font swap** (fix: **`next/font`** auto `size-adjust` metrics); (5) **hydration-only client widget** (`isClient && <Bar />` pushing content down).",
    "Finally, fix the **process** so it stays dead: verify on mobile 3G/4G throttled lab trace + **p75 field CLS**, and add a **Lighthouse CI assertion (`cumulative-layout-shift <= 0.08`)** on key catalog routes."
  ],
  steps: [
    [
      "Correlate the jump timestamp (code vs CMS vs flags vs 3P tags)",
      "Plot field CLS hourly against: **Vercel/Git deploys**, **feature-flag / A-B experiments**, **CMS promo banner publishes**, and **GTM/CMP updates**.",
      "Many `0.31` spikes revert in **2 minutes** by disabling one misbehaving experiment/banner."
    ],
    [
      "Inspect exact shifting element (`largestShiftTarget` + DevTools)",
      "In RUM (`web-vitals/attribution`), read `largestShiftTarget`, `largestShiftValue`, and `largestShiftTime`. In Chrome DevTools Performance, turn on **Screenshots** + click the red **Layout Shift** diamond (shows *Moved from → Moved to*).",
      "Check **mobile AND desktop** separately — a banner wrapping onto 2 lines on `375px` mobile shifts twice as far."
    ],
    [
      "Fix #1: Top-injected promo / consent / A-B banners",
      "**Never** inject banners above content from client `useEffect` or async JS. Either **server-render (SSR)** them in the initial HTML, **reserve exact `min-height`** on the slot, OR render cookie/toast notices as **`position: fixed`** overlays (floating *over* content, 0 shift).",
      "Remember: shifting the whole catalog grid down `100 px` triggers the worst possible `impact × distance` score."
    ],
    [
      "Fix #2: Images, `next/image`, and skeleton mismatches",
      "Ensure every `next/image` has explicit `width`/`height` (or `fill` inside a parent with **`aspect-ratio`**). Match `loading.tsx` / `<Suspense>` skeleton heights (`min-height` / `grid` dimensions) to the real hydrated header, filter bar, and cards.",
      "Check CMS-authored rich HTML blocks — unknown inline `<img>`s without dimensions are sneaky repeat offenders."
    ],
    [
      "Fix #3: Web-font swap shifts (`FOUT`)",
      "Replace manual Google Fonts `<link>` tags with **`next/font/google`** (or `next/font/local`). Next.js auto-computes CSS `size-adjust` / `ascent-override` fallback metrics so system font → custom font swaps occupy the **exact same line height and width**.",
      "If both fonts take up the same space, the text doesn't move when the real font arrives."
    ],
    [
      "Lock in prevention with LHCI + RUM regression alert",
      "Add a **Lighthouse CI budget** (`cumulative-layout-shift <= 0.08`, warn at `0.06`) on `/catalog`, plus a Slack alert if p75 field CLS rises `> +0.03` within 2 hours of a deploy.",
      "Layout shifts come back with the next banner or font, so a check has to notice them for you."
    ]
  ],
  detail: {
    gives: "Fast, blame-free root-cause recovery from `0.31` back to `≤ 0.04` — plus automated CI & RUM guardrails stopping the next regression before users feel it.",
    not: "Hiding a shift inside a `opacity: 0` container or delaying it past `load` does **not** fix CLS — Google measures layout shifts across the **entire session window**."
  },
  tables: [
    {
      at: 3,
      title: "Top 5 Next.js catalog CLS culprits & exact fixes",
      head: ["Culprit", "Typical shift", "Permanent fix"],
      rows: [
        ["Client-injected promo / cookie banner", "`0.15 – 0.30`", "**SSR in initial HTML**, reserve `min-height`, or **`position: fixed`** overlay"],
        ["Unsized `<img>` / `fill` missing `aspect-ratio`", "`0.08 – 0.25`", "Explicit `width`/`height` or `aspect-ratio` wrapper"],
        ["`loading.tsx` / `Suspense` skeleton mismatch", "`0.10 – 0.22`", "Match exact heights of header, filter bar & cards"],
        ["Google Font `<link>` swap (`FOUT`)", "`0.03 – 0.12`", "Switch to **`next/font`** (auto `size-adjust` metrics)"],
        ["`isClient && <Bar />` hydration insert", "`0.08 – 0.20`", "SSR it or reserve exact slot height from frame 1"]
      ],
      note: "A single **`0.27` spike** pushing the whole grid downward immediately flips Google Search Console from **Good → Poor**."
    }
  ],
  more: {
    2: {
      how: "Inspect raw layout shifts in any Chrome DevTools Console right now (excludes shifts within 500 ms of user click):",
      lang: "js",
      code: "const score = (impactFraction, distanceFraction) => +(impactFraction * distanceFraction).toFixed(3);\nconsole.log('Before (tiny font shift):', score(0.4, 0.1));\nconsole.log('After (top banner pushes 85% viewport by 32%):', score(0.85, 0.32));",
      out: "Before (tiny font shift): 0.04\nAfter (top banner pushes 85% viewport by 32%): 0.272",
      see: "One single **top promo banner** adds **`+0.272`** — turning **`0.04` directly into `0.312` (Poor)**."
    }
  },
  staff: [
    "**Trade-off: check non-code changes before blaming engineers.** In real e-commerce incidents on `shop.example/catalog`, CLS regressions come from CMS promo bars, A/B tests, CMP cookie banners, and GTM scripts nearly as often as Git deploys. Reverting a flag takes 2 minutes; bisecting commits can waste an hour.",
    "**Mobile line-wrapping failure mode:** a promo message that fits on 1 line at `1280px` desktop wraps onto 3 lines at `375px` mobile — spiking mobile CLS while desktop stays green.",
    "**Under the hood: CLS uses session windows** (maximum burst of shifts separated by `< 1s`, capped at `5s`). Delaying a shift past `window.onload` does not hide it; fixing the single largest burst brings the whole score back down.",
    "**Failure mode: never hide CLS with `opacity: 0` until hydrated.** That trades a visual-stability bug for a severe LCP regression on slow networks."
  ],
  deeper: {
    titles: [
      "Using `PerformanceObserver` `'layout-shift'` & `hadRecentInput`",
      "How `next/font` `size-adjust` prevents font-swap CLS",
      "Session-window CLS scoring (why waiting past `load` doesn't hide it)",
      "Handling non-code CLS spikes (CMS, CMP, A/B scripts)"
    ],
    next: ["core-web-vitals-lcp-inp-cls", "catalog-5000-dom-gpu-heap", "error-boundaries-suspense"]
  },
  practice: {
    title: "15-minute CLS incident checklist",
    after: 1,
    points: [
      ["1. Check timeline", "Correlate exact hour of `0.04 → 0.31` with deploys, CMS, flags & GTM."],
      ["2. Pinpoint target", "Read RUM `largestShiftTarget` + DevTools Layout Shift diamonds (on **mobile**)."],
      ["3. Reserve or overlay", "SSR/reserve height, `aspect-ratio`, `next/font`, or `position: fixed` for overlays."]
    ]
  },
  senior: {
    layers: {
      title: "CLS `0.04 → 0.31` incident response",
      head: ["Phase", "Action"],
      rows: [
        ["Triage (0–5m)", "Match timestamp against **deploys, feature flags, CMS banners, CMP/GTM**"],
        ["Isolate (5–10m)", "Read `largestShiftTarget` + DevTools Performance **Layout Shift `sources`** (mobile 375px)"],
        ["Remediate", "SSR or reserve `min-height`, `aspect-ratio` on `next/image`, match `loading.tsx`, `next/font`, `position: fixed`"],
        ["Prevent", "LHCI gate (`CLS <= 0.08`) + p75 field CLS regression alert"]
      ],
      note: "Always verify **`!entry.hadRecentInput`** — shifts within `500 ms` of user clicks don't count toward CLS."
    },
    groups: [
      [
        "Non-obvious trade-off",
        [
          ["Don't hide CLS by delaying render (`opacity: 0`)", "Trades a CLS bug for a catastrophic **LCP** regression — always reserve exact geometry instead."]
        ]
      ]
    ],
    measure: [
      "**Confirm:** lab trace shows `CLS <= 0.05` on **both mobile & desktop**; p75 RUM returns to **`≤ 0.04`**."
    ],
    code: {
      lang: "js",
      src: "const base = 0.04, bannerImpact = 0.85, bannerDist = 0.32;\nconsole.log('Projected CLS:', (base + bannerImpact * bannerDist).toFixed(2));",
      see: "`Projected CLS: 0.31` — exact math for how one top banner flips Good to Poor."
    },
    add: "Senior/Staff engineers **check non-code changes (CMS, A/B, CMP, GTM) alongside deploys**, use **`largestShiftTarget` + `layout-shift` `sources`** on **mobile 375px**, fix root geometry (**SSR / `min-height` / `aspect-ratio` / `next/font` / `position: fixed`**), reject `opacity: 0` hacks, and lock in **LHCI + RUM alerting**."
  },
  sources: [
    ["web.dev: Optimize Cumulative Layout Shift (CLS)", "https://web.dev/articles/optimize-cls"],
    ["Next.js Docs: Font Optimization (`next/font`)", "https://nextjs.org/docs/app/getting-started/fonts"],
    ["MDN: `LayoutShift` Performance Entry", "https://developer.mozilla.org/en-US/docs/Web/API/LayoutShift"]
  ],
  code: `import Image from 'next/image';
import { Inter } from 'next/font/google';

// 1. next/font auto-generates size-adjust fallback metrics -> ~0 font-swap CLS!
const inter = Inter({ subsets: ['latin'], display: 'swap' });

export function CatalogHeader({ banner }) {
  return (
    <header className={inter.className}>
      {/* 2. Reserve exact space (or SSR!) instead of client-injecting above grid */}
      <div style={{ minHeight: 40 }}>
        {banner ? <p>{banner.text}</p> : null}
      </div>
    </header>
  );
}

export function CatalogCard({ product }) {
  return (
    <article>
      {/* 3. Explicit aspect-ratio container for fill images -> ZERO image CLS! */}
      <div style={{ position: 'relative', aspectRatio: '4 / 5', width: '100%' }}>
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          style={{ objectFit: 'cover' }}
        />
      </div>
      <h2>{product.title}</h2>
    </article>
  );
}

// 4. Diagnostic snippet: inspect exact shifting nodes during local triage
export function watchLayoutShifts() {
  if (typeof PerformanceObserver === 'undefined') return;
  const obs = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue; // ignore shifts within 500ms of click!
      console.log('CLS shift:', entry.value, entry.sources?.map((s) => s.node));
    }
  });
  obs.observe({ type: 'layout-shift', buffered: true });
}`,
  walk: [
    "`next/font` computes `size-adjust` metrics automatically so web-font loading never nudges headlines or grid rows.",
    "Reserving **`minHeight: 40`** (or server-rendering the promo bar in initial HTML) stops late client banners from shoving 85% of the catalog downward.",
    "Wrapping `next/image fill` inside an explicit **`aspectRatio: '4 / 5'`** box reserves exact card height before a single image byte arrives.",
    "Observing `layout-shift` with `if (entry.hadRecentInput) continue;` prints the exact culprit DOM node during triage."
  ],
  blocks: {
    main: ["jsx", "CLS-safe Next.js catalog header, image & debugger"],
    intro: "Note the classic cookie/consent overlay fix — float it instead of pushing the page:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Cookie / toast bars: overlay, NEVER push content down.",
        src: ".consent-banner {\n  position: fixed;\n  inset-inline: 0;\n  bottom: 0;\n  z-index: 50; /* floating overlay -> 0.00 CLS! */\n}",
        notes: [
          "Same for floating chat widgets and flash-sale toast messages."
        ]
      }
    ]
  },
  demo: {
    read: "Before toggling any control, predict whether fixing unsized images or removing the top-injected banner brings `shop.example/catalog` back under `0.10`.",
    controls: [
      { id: "bannerPush", label: "Top banner pushes content? (1=injected, 0=reserved/fixed)", min: 0, max: 1, value: 1 },
      { id: "unsizedImg", label: "Unsized product images? (1=yes, 0=aspect-ratio)", min: 0, max: 1, value: 0 },
      { id: "fontSwap", label: "Unadjusted font swap? (1=yes, 0=next/font)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const cls = 0.04 + (v.bannerPush ? 0.27 : 0) + (v.unsizedImg ? 0.14 : 0) + (v.fontSwap ? 0.05 : 0);
      const label = cls <= 0.1 ? "<b class='is-good'>GOOD (≤ 0.10)</b>" : cls <= 0.25 ? "<b class='is-warn'>NEEDS WORK</b>" : "<b class='is-bad'>POOR (> 0.25!)</b>";
      return `Estimated catalog CLS: <b>${cls.toFixed(2)}</b> — ${label}`;
    }
  },
  exercises: [
    [
      "Why check non-code changes first on a `0.04 → 0.31` jump?",
      "Engineering swears *'we didn't deploy anything to `/catalog` yesterday'*. What 3 things still change production CLS?",
      "Outside Git deploys.",
      "**CMS promo banners**, **A/B test scripts / feature flags**, and **third-party GTM / cookie-consent CMP updates**."
    ],
    [
      "Spot the `next/image` `fill` CLS bug",
      "A dev writes `<div><Image src={url} fill alt='' /></div>` and the card collapses to `0 px` then snaps open. Fix it.",
      "What does `fill` rely on?",
      "`fill` makes the image `position: absolute` — the parent `<div>` needs **`position: relative` AND explicit `aspect-ratio` (or `height`)**."
    ],
    [
      "Why is `opacity: 0` until hydrated a terrible CLS fix?",
      "Someone hides the catalog page with `opacity: 0` until JS finishes hydrating so shifts aren't visible. What breaks?",
      "Another Core Web Vital.",
      "Wrecks **LCP** (and hurts UX on slow networks) — always reserve real geometry instead of delaying first paint."
    ]
  ],
  myths: [
    ["A sudden CLS spike from `0.04` to `0.31` must be caused by a React code deploy.", "Frequently caused by **CMS promo banners, A/B tests, CMP cookie bars, or GTM tags**."],
    ["Adding `transform: translateY()` triggers CLS just like changing `top` or `height`.", "`transform` animations are **exempt from CLS** — only layout-affecting geometry shifts count."],
    ["Layout shifts happening right after a user clicks 'Expand FAQ' count against CLS.", "Shifts within **`500 ms` of user input** (`hadRecentInput: true`) are **excluded**."],
    ["Only shifts before `window.onload` affect CLS.", "False — CLS measures across the **entire session** (using 1s-gap / 5s-cap session windows)."],
    ["Using `next/image` automatically guarantees `0` CLS.", "`next/image` with `fill` still shifts violently if its parent lacks `aspect-ratio` / fixed height."]
  ],
  mistakes: [
    "Only checking `git log` and missing CMS / feature-flag / GTM changes.",
    "Testing CLS only on desktop when mobile line-wrapping doubles banner height.",
    "Injecting banners/cookie bars *above* content inside `useEffect`.",
    "Forgetting to match `loading.tsx` skeleton height to final hydrated content."
  ],
  say: "On `shop.example/catalog`, I first compare the CLS spike timestamp against deploys, CMS promo banners, feature flags, and tag-manager changes — half of sudden spikes are non-code. Next I pinpoint the culprit with `largestShiftTarget` in RUM and DevTools layout-shift entries on mobile 375px, where wrapped text shifts farther. Then I fix the geometry: server-render or reserve `min-height` for top banners, float cookie bars as `position: fixed`, give every `next/image` explicit dimensions or an `aspect-ratio` parent, match `loading.tsx` heights, and use `next/font`. Finally I confirm p75 recovery and add a Lighthouse CI CLS budget.",
  follow: [
    "I also remember that shifts within 500 ms of a user click are excluded via hadRecentInput, so our PerformanceObserver triage filters those out to focus purely on unexpected shifts.",
    ["Why can one top promo banner add `+0.27` CLS immediately?", "CLS multiplies `impactFraction × distanceFraction` — pushing 85% of the viewport downward by 32% immediately scores `0.272`."],
    ["How does `next/font` eliminate font-swap CLS?", "It automatically generates CSS `size-adjust` / override fallback metrics so the fallback font matches the web font's box dimensions."],
    ["What's the safe way to render a cookie consent bar without hurting CLS?", "Render it as a **`position: fixed`** overlay (bottom/top) rather than inserting it in normal document flow above page content."],
    ["How do you stop CLS regressions from shipping again?", "Add a **Lighthouse CI budget** (`cumulative-layout-shift <= 0.08`) on `/catalog` plus a field p75 CLS alert."]
  ],
  check: [
    ["If `shop.example/catalog` jumps from `0.04` to `0.31` with no code deploy, how would you diagnose the culprit first?", "Check RUM `largestShiftTarget` and correlate the spike hour with CMS promo banners, A/B experiments, CMP cookie bars, and GTM tag changes."],
    ["What breaks if you hide `shop.example/catalog` behind `opacity: 0` until hydrated to suppress a layout shift?", "LCP regresses badly on slow networks while real users stare at a blank screen; reserve geometry instead of delaying paint."]
  ],
  quiz: [
    ["Why can a promo banner pass CLS checks on desktop yet fail on a `375px` phone?", "Text wraps onto multiple lines on narrow screens, increasing the shift distance and pushing more of the catalog grid down."],
    ["What breaks when `<Image fill />` sits inside a plain `<div>` with no `aspect-ratio` or fixed height?", "The box collapses to `0 px` until the image loads, then snaps open and shifts every card below it."],
    ["Why does delaying a banner past `window.onload` fail to improve CLS?", "CLS scores session windows across the entire page visit, not only shifts before `load`."],
    ["When should you choose `position: fixed` over reserving `min-height` for a banner on `shop.example/catalog`?", "Use `position: fixed` for dismissible overlays like cookie consent or toasts; reserve `min-height` when the banner belongs inline in page flow."]
  ],
  keys: [
    "Sudden `0.04 → 0.31`: check **deploys + CMS + flags + GTM/CMP** timestamps first.",
    "Pinpoint via **`largestShiftTarget`** & DevTools Layout Shifts (**on mobile 375px too**).",
    "Fix geometry: **SSR/reserve `min-height`**, **`position: fixed`** overlays, **`aspect-ratio`**, **`loading.tsx`**, **`next/font`**.",
    "Never mask with `opacity: 0` (hurts LCP); enforce **LHCI budget (`≤ 0.08`) + RUM alert**."
  ],
  moreKeys: [
    "Check `hadRecentInput === false` to isolate unexpected shifts.",
    "Remember CLS covers the **entire visit** (session windows), not just initial load."
  ],
  rule: "Find the timestamp and target first, reserve exact geometry or overlay, and gate CLS in CI.",
  portal: {
    good: [
      "Triage sudden `0.04 → 0.31`: check deploys + CMS/A-B/CMP tags, read `largestShiftTarget` on mobile.",
      "Fix geometry (SSR/reserve height, `position: fixed`, `aspect-ratio`, `next/font`, match `loading.tsx`) + LHCI gate."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "nextjs", "cls"],
      src: "<div style={{ position: 'relative', aspectRatio: '4 / 5' }}>\n  <Image src={img} fill sizes=\"25vw\" alt={title} />\n</div>"
    }
  }
});
