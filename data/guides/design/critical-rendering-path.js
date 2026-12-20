registerGuide("critical-rendering-path", {
  id: "critical-rendering-path",
  track: "design",
  order: 1,
  level: "Easy",
  title: "Walk through the critical rendering path from URL to pixels",
  concepts: ["browser", "performance", "html", "css"],
  goal: "You will be able to walk through the Critical Rendering Path from typed URL to painted pixels (DNS, TCP/TLS, HTTP, DOM + CSSOM, Render Tree, Layout, Paint, Composite) — explaining why CSS blocks rendering, why classic JS blocks parsing, and how to shorten the path. The running example is a landing page at `landing.example`.",
  expects: "This is a core browser-internals filter. A weak answer lists steps out of order or claims `visibility: hidden` leaves the Render Tree. A strong candidate connects networking to DOM/CSSOM, explains why classic `<script>` waits on CSSOM, contrasts `async` vs `defer`/`type='module'`, bans CSS `@import` waterfalls, and knows only `transform`/`opacity` stay on the compositor.",
  ask: [
    "Walk through the **Critical Rendering Path** from entering a URL to painting the first pixels.",
    "Why is **CSS render-blocking** while **JavaScript is parser-blocking** (by default)?",
    "What is the difference between the **DOM**, **CSSOM**, and **Render Tree**?",
    "How do **`async`**, **`defer`**, and **`<script type='module'>`** change HTML parsing?"
  ],
  words: [
    ["Critical Rendering Path (CRP)", "Minimum sequence of steps the browser must finish to turn HTML, CSS, and JS bytes into the **first painted pixels**."],
    ["DNS → TCP → TLS", "Turning hostname into IP (**DNS**), opening a connection (**TCP**), and negotiating HTTPS encryption (**TLS**) — saved via `preconnect` & HTTP/2/3."],
    ["DOM (Document Object Model)", "Incremental tree built from HTML tokens (`Bytes → Characters → Tokens → Nodes → DOM`)."],
    ["CSSOM (CSS Object Model)", "Complete rule tree built from CSS — **cannot be applied incrementally** safely without flashing unstyled content (**FOUC**)."],
    ["Render Tree", "Merged **visible** nodes only (`DOM + CSSOM`): **excludes** `<head>`, `<script>`, and `display: none`, **includes** `visibility: hidden`."],
    ["Layout (Reflow)", "Computing exact `(x, y, width, height)` box geometry for every node in the Render Tree."],
    ["Paint (Rasterize)", "Filling pixels for text, colors, borders, images, and shadows into layer bitmaps."],
    ["Composite", "Assembling GPU layers together in exact `z-index` order (where **`transform` and `opacity`** run super cheap)."],
    ["Render-blocking CSS", "Browser delays painting until critical CSSOM finishes downloading & parsing — prevents **FOUC**."],
    ["Parser-blocking JS", "A classic `<script src='...'>` **halts HTML parsing** until downloaded & executed (because JS could call `document.write` or read CSSOM)."],
    ["`defer` vs `async`", "**`defer`**: downloads in parallel, runs **in order** after HTML parse finishes (before `DOMContentLoaded`). **`async`**: downloads in parallel, runs **immediately** whenever ready (order is not fixed)."],
    ["Preload scanner", "Secondary fast lookahead parser scanning HTML ahead of blocked `<script>`s so images/CSS/fonts start downloading early."],
    ["QUIC", "UDP-based transport protocol underneath HTTP/3 that reduces connection setup round trips compared to TCP + TLS."],
    ["TTFB (Time to First Byte)", "Time from sending the HTTP request until the first byte of the HTML response arrives."],
    ["LCP (Largest Contentful Paint)", "Core Web Vital measuring when the main above-the-fold hero element finishes rendering (Good: `≤ 2.5 s`)."]
  ],
  like: [
    "Building a house from raw delivery trucks to painted walls",
    "One story connects networking, trees, blocking, and GPU compositing.",
    [
      ["DNS + TCP + TLS", "Looking up the address, unlocking the gate, and checking ID badges before unloading trucks."],
      ["DOM + CSSOM → Render Tree", "Framing the walls (**DOM**) and reading the blueprint paint spec (**CSSOM**) — skipping rooms marked **`display: none`**."],
      ["Layout → Paint → Composite", "Measuring exact room dimensions (**Layout**), painting walls (**Paint**), and placing glass/furniture panels (**Composite**)."]
    ]
  ],
  flow: [
    "**Network:** DNS → TCP/TLS → HTTP `GET` → first HTML bytes (**TTFB**)",
    "**Parse:** HTML → **DOM** (incremental) + CSS → **CSSOM** (render-blocking)",
    "**Scripts:** classic `<script>` blocks parse (**`defer` / `type='module'`** don't)",
    "**Render Tree:** DOM + CSSOM (**visible only** — skips `display: none`)",,
    "**Pixels:** **Layout** (box math) → **Paint** (draw layers) → **Composite** (GPU combine)"
  ],
  who: ["DOM + CSSOM", "CSS blocks paint", "JS blocks parse", "`defer` vs `async`", "Layout→Paint→Comp"],
  read: "Shorten the CRP by cutting **critical bytes & round trips**: **`defer`/`module` JS**, **small/inlined critical CSS**, **no `display: none` confusion**, and **animate `transform`/`opacity` only**.",
  explain: [
    "First comes **networking**: **DNS** resolves the domain to an IP, **TCP + TLS** establish an encrypted HTTPS connection (HTTP/3 uses QUIC to cut round trips), and the server returns HTML bytes (TTFB). As bytes stream in, the browser parses HTML incrementally into the **DOM**, while the **preload scanner** looks ahead to start fetching CSS, fonts, images, and scripts right away.",
    "Two blocking rules shape speed: **(1) CSS is render-blocking** — the browser pauses painting until CSSOM is ready so users don't see ugly raw HTML jump into styled layout (**FOUC**). Split out print CSS with `media='print'` so it doesn't block. **(2) Classic `<script>` is parser-blocking** — it halts HTML parsing until downloaded & executed (and waits for CSSOM too, because JS might read `getComputedStyle()`). Always use **`defer`** or **`type='module'`** (deferred by default) for app code, reserving **`async`** for independent scripts like analytics.",
    "Once DOM + CSSOM combine into the **Render Tree** (skipping `<head>` and **`display: none`**, keeping **`visibility: hidden`**), the browser runs **Layout** (geometry), **Paint** (pixels into layers), and **Composite** (GPU stacks layers — why `transform` and `opacity` skip Layout & Paint completely)."
  ],
  steps: [
    [
      "Network setup → First HTML byte (TTFB)",
      "DNS lookup → TCP 3-way handshake → TLS handshake (1–2 RTTs) → HTTP `GET` → server sends initial HTML stream.",
      "Warm connections with `<link rel='preconnect'>` only for 1–2 truly critical origins (fonts/image CDN)."
    ],
    [
      "Parse HTML → DOM & discover subresources early",
      "HTML streams incrementally (`Bytes → Characters → Tokens → Nodes → DOM`). The **preload scanner** runs ahead fetching CSS, JS, and LCP images in parallel.",
      "The browser can start downloading important files before it has read the whole page."
    ],
    [
      "Parse CSS → CSSOM (**render-blocking**)",
      "Because later CSS rules override earlier ones, painting half-parsed CSS causes **FOUC**. Keep critical CSS lean; mark non-matching stylesheets with `media='print'` or `media='(min-width: 1024px)'` so they **don't block** mobile paint.",
      "Nothing is painted until this CSS is ready, so every extra kilobyte delays the first view."
    ],
    [
      "Execute JS safely (`defer` / `type='module'` vs `async`)",
      "Classic `<script>` blocks DOM construction AND waits on pending CSSOM. **`defer`** (and **`type='module'`**) downloads in parallel and executes **in order** after parse completes; **`async`** executes the instant bytes arrive (out of order).",
      "A normal script stops the parser, and the user looks at an empty page while it loads and runs."
    ],
    [
      "Build **Render Tree** (DOM + CSSOM)",
      "Includes **only visible elements**: skips `<head>`, `<script>`, `<meta>`, and **`display: none`**. **Includes** `visibility: hidden` and `opacity: 0` (they still take layout space).",
      "The browser calculates and paints only this tree, so it explains which elements cost anything."
    ],
    [
      "Run **Layout → Paint → Composite**",
      "**Layout (Reflow)** computes exact `(x, y, w, h)` boxes; **Paint** draws pixels per layer; **Composite** combines GPU layers. Animating `width`/`top` re-runs all 3; animating **`transform`/`opacity`** skips straight to **Composite**.",
      "If you know which step a change triggers, you can tell whether an animation will be smooth."
    ]
  ],
  detail: {
    stepper: {
      at: 5,
      title: "From HTML bytes to pixels on screen",
      boxes: {
        html: ["HTML -> DOM", 0, 0],
        css: ["CSS -> CSSOM", 0, 2],
        rt: ["Render Tree", 1, 1],
        lay: ["Layout", 2, 1],
        pnt: ["Paint & Composite", 3, 1]
      },
      arrows: [["html", "rt"], ["css", "rt"], ["rt", "lay"], ["lay", "pnt"]],
      frames: [
        {
          caption: "The parser streams HTML bytes into the DOM while the preload scanner requests stylesheets and scripts early.",
          on: ["html"],
          hide: ["css", "rt", "lay", "pnt"]
        },
        {
          caption: "CSS is render-blocking: the browser builds the CSSOM before painting so users never see an unstyled flash.",
          on: ["html", "css"],
          hide: ["rt", "lay", "pnt"]
        },
        {
          caption: "DOM and CSSOM merge into the Render Tree, skipping hidden nodes like `display: none` and `<head>`.",
          on: ["html", "css", "rt"],
          hide: ["lay", "pnt"]
        },
        {
          caption: "Layout computes exact box sizes and coordinates; Paint draws layers and the compositor combines them on the GPU.",
          on: ["rt", "lay", "pnt"]
        }
      ]
    },
    gives: "Exact mental map to diagnose slow first paint, render-blocking CSS/JS, FOUC, and janky animations.",
    not: "`display: none` removes an element from the Render Tree, **not** from the DOM — it still sits in JS/DOM memory and can still trigger network fetches (e.g. `<img>` unless `lazy`!)."
  },
  tables: [
    {
      at: 4,
      title: "Classic `<script>` vs `async` vs `defer` vs `type='module'`",
      head: ["Attribute", "Blocks HTML parse?", "Execution timing", "Order preserved?"],
      rows: [
        ["`<script>` (none)", "**Yes (stops parse)**", "Immediately when fetched", "Yes"],
        ["`<script async>`", "Pauses parse when ready", "ASAP after download", "**No.**"],
        ["**`<script defer>`**", "**No**", "After HTML parsed (pre-`DOMContentLoaded`)", "**Yes**"],
        ["**`<script type='module'>`**", "**No** (deferred by default)", "After HTML parsed", "**Yes** (unless `async` added)"]
      ],
      note: "Modern Vite/ESM apps get **`defer` semantics automatically** via `type='module'`!"
    }
  ],
  more: {
    5: {
      how: "Verify which CSS hiding techniques stay inside the Render Tree / Layout:",
      lang: "js",
      code: "const rules = [\n  { css: 'display: none', inRenderTree: false, takesSpace: false },\n  { css: 'visibility: hidden', inRenderTree: true, takesSpace: true },\n  { css: 'opacity: 0', inRenderTree: true, takesSpace: true },\n];\nconsole.table(rules);",
      see: "`display: none` skips Render Tree & Layout; `visibility: hidden` & `opacity: 0` still occupy box space in Layout."
    }
  },
  staff: [
    "**Under the hood: JS waiting on CSSOM.** On `landing.example`, a classic inline `<script>` after `<link rel='stylesheet'>` cannot run until that stylesheet finishes downloading, because JS might read `getComputedStyle()`.",
    "**Trade-off: `media` attributes on stylesheets.** `<link rel='stylesheet' href='print.css' media='print'>` still downloads at low priority without blocking initial screen paint.",
    "**Failure mode: CSS `@import` waterfalls.** HTML → `style.css` → `@import` → font file creates 4 sequential round trips invisible to the preload scanner. Avoid `@import` for critical styles.",
    "**HTTP `103 Early Hints`:** lets servers hint critical CSS and fonts even while SSR is still generating HTML."
  ],
  deeper: {
    titles: [
      "Why `<script>` pauses on pending CSSOM (`getComputedStyle`)",
      "Eliminating CSS `@import` sequential waterfall chains",
      "HTTP `103 Early Hints` & `<link rel='preconnect'>`",
      "Layout → Paint → Composite cost of CSS animations"
    ],
    next: ["page-load", "design-csr-ssr-ssg-isr", "core-web-vitals-lcp-inp-cls"]
  },
  practice: {
    title: "3-point CRP optimization checklist",
    after: 1,
    points: [
      ["Fewer critical round trips", "No CSS `@import`, inline tiny critical CSS, use `media` queries on non-critical CSS."],
      ["Unblock HTML parsing", "Use `defer` or `type='module'` on scripts (`async` only for independent analytics)."],
      ["Composite-only motion", "Animate `transform` and `opacity` — never `top`, `left`, `width`, or `height`."]
    ]
  },
  senior: {
    layers: {
      title: "Critical Rendering Path stages",
      head: ["Stage", "Blocking rule", "Top optimization"],
      rows: [
        ["DNS / TCP / TLS", "RTTs before TTFB", "CDN, HTTP/2–3, `preconnect` (max 1–2)"],
        ["DOM + CSSOM", "CSS **blocks rendering**", "Small critical CSS, no `@import`, `media='print'`"],
        ["Scripts", "Classic `<script>` **blocks parsing**", "`defer` / `type='module'` / code splitting"],
        ["Render Tree", "Skips `display: none`", "Clean minimal DOM depth"],
        ["Layout / Paint / Comp", "Geometry → pixels → layers", "Animate **`transform`/`opacity`** only"]
      ],
      note: "Classic inline scripts placed **after** `<link rel='stylesheet'>` wait for CSSOM too."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["CSS `@import` inside stylesheets", "Hidden from the HTML preload scanner — creates a **sequential download waterfall** delaying First Paint."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Network waterfall (verify zero sequential CSS `@import`s) + Performance panel (**Layout / Paint / Composite** tracks)."
    ],
    code: {
      lang: "html",
      src: "<link rel=\"stylesheet\" href=\"/app.css\" />\n<link rel=\"stylesheet\" href=\"/print.css\" media=\"print\" /> <!-- non-blocking! -->\n<script type=\"module\" src=\"/main.js\"></script> <!-- deferred by default! -->",
      see: "Zero parser blocking and print CSS never delays first screen paint."
    },
    add: "Senior engineers trace **DNS → TLS → DOM/CSSOM → Render Tree → Layout → Paint → Composite**, explain **why `<script>` waits on CSSOM**, distinguish **`display: none` vs `visibility: hidden`**, ban **CSS `@import`**, and cite **HTTP `103 Early Hints` + `defer`/`module`**."
  },
  sources: [
    ["MDN: Critical Rendering Path", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path"],
    ["web.dev: Rendering Performance (Layout, Paint, Composite)", "https://web.dev/articles/rendering-performance"],
    ["MDN: `<script>` (`async` & `defer`)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script"]
  ],
  code: `<!-- Fast Critical Rendering Path HTML head -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <!-- 1. Warm DNS/TLS for the ONE critical image/font origin -->
    <link rel="preconnect" href="https://cdn.example.com" crossorigin />
    <!-- 2. Lean critical CSS (NO @import inside app.css!) -->
    <link rel="stylesheet" href="/app.css" />
    <!-- 3. Non-matching media CSS does NOT block initial paint! -->
    <link rel="stylesheet" href="/print.css" media="print" />
    <!-- 4. ESM module is deferred by default -> never blocks HTML parsing! -->
    <script type="module" src="/assets/main.js"></script>
  </head>
  <body>
    <img src="https://cdn.example.com/hero.avif" width="1200" height="675" fetchpriority="high" alt="Hero" />
  </body>
</html>`,
  walk: [
    "`preconnect` warms DNS/TCP/TLS for the critical asset origin in parallel with HTML parsing.",
    "Lean `/app.css` avoids blocking paint on unused styles or hidden **`@import`** waterfalls.",
    "`media='print'` prevents print styles from delaying first screen paint on phones/desktops.",
    "`type='module'` downloads in parallel and executes in order **after** HTML parsing completes (same as `defer`)."
  ],
  blocks: {
    main: ["html", "CRP-optimized <head> layout"],
    intro: "Compare the cost of animating 3 CSS properties across the final rendering stages:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Which pipeline steps re-run when animating?",
        src: "height / width / top / left  -> Layout -> Paint -> Composite  (SLOW!)\nbackground-color / box-shadow -> Paint  -> Composite            (MEDIUM)\ntransform / opacity           -> Composite ONLY                 (60 FPS FAST!)",
        notes: [
          "Always prefer **`transform` and `opacity`** for smooth 60/120 fps motion (and 0 CLS)."
        ]
      }
    ]
  },
  demo: {
    read: "Before switching script mode and animation property for `landing.example`, predict which combination skips both parser blocking and Layout/Paint.",
    controls: [
      { id: "scriptMode", label: "Script mode (0=blocking, 1=async, 2=defer/module)", min: 0, max: 2, value: 2 },
      { id: "anim", label: "Animation prop (0=top/height, 1=transform/opacity)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const s = v.scriptMode === 0 ? "Blocks HTML parsing until download + exec." : v.scriptMode === 1 ? "Downloads parallel, executes ASAP (order not guaranteed)." : "Downloads parallel, runs <b>in order</b> after HTML parse.";
      const a = v.anim ? "<b class='is-good'>Composite only</b> (skips Layout & Paint)." : "<b class='is-bad'>Triggers Layout -> Paint -> Composite</b> (expensive).";
      return `Script: ${s}<br>Animation: ${a}`;
    }
  },
  exercises: [
    [
      "Why isn't `display: none` inside the Render Tree while `visibility: hidden` IS?",
      "Explain the exact box-geometry difference.",
      "Does it occupy space?",
      "`display: none` takes **zero** box space (excluded from Render Tree & Layout). `visibility: hidden` is invisible **yet still occupies space**, so Layout needs it."
    ],
    [
      "Why did CSS `@import` slow down First Paint?",
      "A dev puts `@import url('theme.css');` inside `app.css`. Why is that worse than two `<link>` tags in HTML?",
      "Preload scanner visibility.",
      "The HTML preload scanner **cannot see** `theme.css` until `app.css` finishes downloading & parsing — turning 1 parallel round trip into **2 sequential round trips**."
    ],
    [
      "Choose `async` vs `defer` for two dependent scripts",
      "`vendor.js` must execute **before** `app.js` without blocking HTML parsing. Which attribute?",
      "Execution order.",
      "**`defer`** (or `type='module'`). `async` runs whichever downloads first — breaking dependency order."
    ]
  ],
  myths: [
    ["`display: none` prevents images inside it from downloading.", "Not reliably — browsers may still prefetch `<img src>` unless `loading='lazy'` is used."],
    ["`visibility: hidden` skips Layout calculation just like `display: none`.", "False — it **stays in the Render Tree** and still occupies exact layout box space."],
    ["`async` and `defer` behave identically.", "`async` runs ASAP **out of order**; `defer` runs **in order** after HTML parsing completes."],
    ["CSS `@import` downloads in parallel with HTML.", "Creates a **hidden sequential waterfall** invisible to the preload scanner."],
    ["Animating `left`/`top` uses the GPU just like `transform`.", "`left`/`top` trigger **Layout + Paint** on every frame — use **`transform`**."]
  ],
  mistakes: [
    "Putting blocking classic `<script>` tags inside `<head>` without `defer` or `type='module'`.",
    "Using CSS `@import` for critical stylesheets.",
    "Shipping `print.css` without `media='print'`.",
    "Animating `width`/`height`/`top`/`left` instead of `transform`/`opacity`."
  ],
  say: "On `landing.example`, the browser resolves DNS, opens TCP and TLS (or QUIC), and streams HTML into the DOM while the preload scanner fetches assets ahead. CSS blocks rendering to prevent unstyled flashes; classic scripts block parsing and wait on pending CSSOM, so I use `defer` or `type='module'` and avoid CSS `@import` waterfalls. DOM and CSSOM merge into the Render Tree — skipping `display: none` while keeping `visibility: hidden` — then run Layout, Paint, and Composite. Animating `transform` and `opacity` skips straight to Composite.",
  follow: [
    "For high-traffic pages I also keep preconnect limited to one or two critical origins, use media='print' on non-critical stylesheets, and note HTTP 103 Early Hints can start asset preloads even while SSR is still computing HTML.",
    ["Difference between **DOM**, **CSSOM**, and **Render Tree**?", "DOM = HTML structure; CSSOM = CSS rules; Render Tree = **only visible nodes** combining both (excludes `<head>` and `display: none`, includes `visibility: hidden`)."],
    ["Why does a classic `<script>` wait for pending CSSOM before executing?", "Because JS might query computed styles (`getComputedStyle`) or layout, which require an up-to-date CSSOM."],
    ["Difference between `async` and `defer`?", "Both download in parallel without blocking parse; **`async`** executes immediately (unordered); **`defer`** executes in document order after HTML parses."],
    ["Which 2 CSS properties animate on the compositor without Layout or Paint?", "`transform` and `opacity`."]
  ],
  check: [
    ["Why does `visibility: hidden` stay in the Render Tree on `landing.example` while `display: none` does not?", "`display: none` occupies zero layout space, whereas `visibility: hidden` still reserves its box coordinates during Layout."],
    ["What breaks if `vendor.js` and `app.js` depend on each other and you load both with `async`?", "`async` executes each script immediately upon download regardless of document order, so `app.js` can fail before `vendor.js` runs; use `defer` or `type='module'`."]
  ],
  quiz: [
    ["Why is putting `@import url('theme.css')` inside `app.css` worse than two `<link>` tags in `landing.example`?", "The preload scanner cannot discover `theme.css` until `app.css` finishes downloading and parsing, turning parallel requests into a sequential waterfall."],
    ["Why does a classic inline `<script>` placed after `<link rel='stylesheet'>` pause before running?", "JavaScript may read computed styles (`getComputedStyle`), so the browser waits until the pending CSSOM finishes building."],
    ["How would you keep print styles from delaying first mobile paint on `landing.example`?", "Add `media='print'` on the `<link>` tag so the stylesheet still downloads at low priority without blocking rendering."],
    ["Why does animating `top` or `height` drop frames while `transform` and `opacity` stay smooth?", "`top` and `height` trigger Layout, Paint, and Composite on every frame; `transform` and `opacity` skip straight to GPU compositing."]
  ],
  keys: [
    "Pipeline: **DNS/TLS → DOM + CSSOM → Render Tree → Layout → Paint → Composite**.",
    "CSS **blocks rendering** (avoid FOUC); classic JS **blocks parsing** (+ waits on CSSOM).",
    "Use **`defer` / `type='module'`** (in order), no CSS **`@import`**, **`media='print'`**.",
    "`display: none` skips Render Tree; animate **`transform`/`opacity`** (Composite only)."
  ],
  moreKeys: [
    "Use `preconnect` sparingly (1–2 critical origins max).",
    "HTTP `103 Early Hints` starts preloading CSS/fonts while SSR computes."
  ],
  rule: "Unblock the parser, shrink critical CSS, skip no-op waterfalls, and keep animations on the compositor.",
  portal: {
    good: [
      "DNS/TLS → DOM + CSSOM (render-blocking) → Render Tree (skips `display: none`) → Layout → Paint → Composite.",
      "Use `defer`/`type='module'`, avoid CSS `@import`, animate `transform`/`opacity` only."
    ],
    code: {
      lang: "html",
      tags: ["browser", "performance", "html"],
      src: "<link rel=\"stylesheet\" href=\"/print.css\" media=\"print\" />\n<script type=\"module\" src=\"/main.js\"></script>"
    }
  }
});
