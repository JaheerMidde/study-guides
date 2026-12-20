registerGuide("responsive-product-image-gallery", {
  id: "responsive-product-image-gallery",
  track: "design",
  order: 13,
  level: "Medium",
  title: "Design a responsive, fast product image gallery (srcset, sizes, formats, CLS)",
  concepts: ["performance", "html", "css", "accessibility"],
  goal: "You will be able to design a fast, responsive product image gallery — using `srcset`, `sizes`, `<picture>` (`AVIF`/`WebP`/JPEG), eager LCP hero priority, zero CLS across mixed aspect ratios, hover prefetching, on-demand zoom, and keyboard accessibility. The running example is a sneaker product page at `shoes.example/p/runner-90`.",
  expects: "This is a practical performance and HTML filter. A weak answer lazy-loads every slide including the hero, omits `sizes` on `<source>`, or crops products with `object-fit: cover`. A strong candidate matches `sizes` to CSS layout × DPR, keeps Slide #1 eager with `fetchpriority='high'`, locks `aspect-ratio` for `0.00` CLS, defers `2400w` zoom assets, and accounts for CDN `Vary: Accept` caching.",
  ask: [
    "Design a **responsive, fast product image gallery** (1 main image + 6 thumbnails + zoom modal).",
    "How do **`srcset`**, **`sizes`**, and **`<picture>`** work together?",
    "How do you keep **LCP fast** and **CLS at `0.00`**?"
  ],
  words: [
    ["`srcset` (`w` descriptors)", "Lists available image widths (`shoe-400.avif 400w, shoe-800.avif 800w`) so the browser chooses the best file."],
    ["`sizes` attribute", "Tells the browser **how wide the slot will render in CSS** (`(min-width: 1024px) 50vw, 100vw`) **before CSS loads**."],
    ["DPR (Device Pixel Ratio)", "Retina screens (`2x`/`3x`) automatically multiply `sizes` by DPR (`400px × 2 = 800w` candidate)."],
    ["`<picture>` + `<source>`", "Lets you offer **next-gen formats** (`image/avif` → `image/webp` → JPEG `<img>` fallback) or **art direction** (cropped mobile ratio)."],
    ["Image CDN transforms", "Single master image served via URL params (`/shoe.jpg?w=800&f=avif&q=75`) instead of pre-generating 20 static files."],
    ["`fetchpriority='high'`", "Hints browser to fetch the **#1 hero gallery image first**, beating scripts/thumbnails for bandwidth."],
    ["`aspect-ratio` / `width`+`height`", "Reserves exact box geometry **before bytes arrive** so thumbnails/description never jump (**CLS = 0.00**)."],
    ["Blur-up / LQIP", "Tiny `~1 KB` blurred preview (or solid dominant color) shown cleanly behind the main frame while full bytes stream."],
    ["Adjacent slide prefetch", "Warming Slide #2 (`next`) and thumbnail hover targets on idle/hover so swiping feels instantaneous."],
    ["`object-fit: cover/contain`", "Preventing stretched/squished photos — e-commerce product shots usually use **`contain`** so nothing crops off."],
    ["`decoding='async'`", "Offloads non-LCP image bitmap decoding off the main thread so fast swiping doesn't drop frames (`decoding='sync'` OK for hero)."],
    ["Scroll Snap (`scroll-snap-type`)", "Native GPU-smooth mobile swipe carousel with **zero heavy JS swipe library** needed."]
  ],
  like: [
    "Shipping the right-sized photo print for a wallet vs a billboard",
    "Never mail a 4K billboard poster to a tiny phone screen.",
    [
      ["`srcset`", "Menu of print sizes sitting at the photo shop (`400w`, `800w`, `1600w`)."],
      ["`sizes`", "Telling the courier **how big your picture frame is** before unrolling the print."],
      ["`<picture>`", "Asking for the **lightest modern paper (`AVIF`)**, falling back to `WebP`, then classic `JPEG`."]
    ]
  ],
  flow: [
    "**Image #1 (LCP hero):** `<picture>` (`AVIF`→`WebP`→`JPG`) + **`srcset`/`sizes`** + **`fetchpriority='high'`** + **NO `loading='lazy'`**.",
    "**Space lock:** explicit **`width`/`height`** + CSS **`aspect-ratio: 4 / 3`** → **CLS = `0.00`**",
    "**Thumbnails (tiny):** `80px × 80px` `srcset` (`160w` for 2x), **`loading='eager'`** only if visible",
    "**Slides #2–#6:** **`loading='lazy'`** + **prefetch next/hovered slide** on `onMouseEnter` / idle.",
    "**Mobile + A11y:** CSS **Scroll Snap**, arrow-key nav, `Escape` closes zoom lightbox, real `alt` text."
  ],
  who: ["`srcset` + `sizes`", "`AVIF`→`WebP`→`JPG`", "Eager LCP hero", "0 CLS ratio", "Hover prefetch"],
  read: "Size **every byte to the exact CSS slot × DPR**, prioritize **only Slide #1**, lock **`aspect-ratio` for 0 CLS**, and **prefetch the next slide on intent**.",
  explain: [
    "The #1 e-commerce mistake is shipping a `2400×2400` 1.8 MB JPEG into a `400px` mobile screen — wasting 90% of bytes and tanking **LCP**. With **`srcset`** you list candidate widths (`400w`, `800w`, `1200w`, `1600w`), and with **`sizes`** you tell the browser's **preload scanner** how wide the image *will* render (`(min-width: 1024px) 50vw, 100vw`) so it fetches the exact right file **before CSS even finishes parsing** (Omitting `sizes` defaults to `100vw`, causing desktop side-by-side galleries to download double-sized images)",
    "Wrap `<img>` inside **`<picture>`** with `<source type='image/avif'>` and `<source type='image/webp'>` (or let an **Image CDN** auto-negotiate via HTTP `Accept` headers). Only **Slide #1 (the LCP hero)** gets **`fetchpriority='high'`** and **no `loading='lazy'`** — off-screen slides get `loading='lazy'` and `decoding='async'`, then **prefetch Slide #2 / hovered thumbnail** so clicking feels instant. Lock the container with **`aspect-ratio`** (plus `width`/`height`) and **`object-fit: contain`** so changing slides never jumps the Buy button (**CLS = 0.00**) or crops the product.",
    "For UX & accessibility, use native **CSS `scroll-snap-type: x mandatory`** for buttery mobile swiping, load the **ultra-high-res `2400w` image ONLY inside the zoom lightbox**, wire **Left/Right arrows + `Escape` + focus trap**, and give every angle a meaningful **`alt`** description (e.g., *'Canvas sneaker, side profile'* — not `'image1'`)."
  ],
  steps: [
    [
      "Serve **exact dimensions via Image CDN** (`AVIF` → `WebP` → `JPEG`)",
      "Store one high-res master; generate `400w / 800w / 1200w / 1600w` (+ `2400w` for zoom only) via URL params or `<picture>`.",
      "Cuts image bytes by **50–70%** with zero manual resizing pipelines."
    ],
    [
      "Pair **`srcset` with an accurate `sizes` attribute**",
      "If desktop renders gallery at 50% width (max `640px`): `sizes='(min-width: 1024px) 640px, 100vw'`.",
      "Without `sizes`, browser assumes **`100vw`** and downloads **2× larger files** on desktop."
    ],
    [
      "Make **Slide #1 fast**, Slides #2+ lazy + prefetched",
      "Hero: NO `loading='lazy'`, add **`fetchpriority='high'`**. Off-screen slides: `loading='lazy'` + `decoding='async'`. Prefetch next slide + hovered thumbnail.",
      "Protects LCP bandwidth competition while making thumb clicks feel instant."
    ],
    [
      "Guarantee **`CLS = 0.00`** across slide swaps",
      "Give the stage a fixed CSS **`aspect-ratio`** + explicit `width`/`height` on `<img>` + `object-fit: contain` (or `cover` for lifestyle crops).",
      "Stops the Add-to-Cart button from jumping down when portrait vs landscape shots swap."
    ],
    [
      "Load **zoom / lightbox ultra-res (`2400w`) on demand**",
      "Only fetch the giant zoom asset when the user clicks Zoom (and keep the already-cached `800w` image displayed instantly while zooming).",
      "Zero wasted MB for the 90% of shoppers who never zoom in."
    ],
    [
      "Nail **mobile swipe + keyboard + screen-reader a11y**",
      "Use native CSS **Scroll Snap**, arrow keys (`ArrowLeft`/`ArrowRight`), `aria-current='true'` on active thumb, `aria-label` + focus trap in zoom modal, descriptive `alt` text.",
      "Smooth 60 fps touch UX with zero JS gesture bloat and full keyboard accessibility."
    ]
  ],
  detail: {
    gives: "Sub-second hero LCP, crisp Retina photos at minimum bytes, `0.00` CLS across mixed aspect ratios, and effortless zoom/swipe UX.",
    not: "`<picture>` alone doesn't pick sizes — you still need `srcset` + `sizes` on every `<source>`!"
  },
  tables: [
    {
      at: 2,
      title: "Choosing modern image formats",
      head: ["Format", "Compression vs JPEG", "Transparency / Anim", "Role in `<picture>`"],
      rows: [
        ["**AVIF**", "**~50% smaller**", "Yes / Yes", "1st `<source>` (best bytes)"],
        ["**WebP**", "**~25–35% smaller**", "Yes / Yes", "2nd `<source>` (fast encode, universal)"],
        ["**JPEG**", "Baseline", "No / No", "Fallback `<img>`"],
        ["**SVG**", "Infinite vector", "Yes", "Icons/logos **only** (never photos)"]
      ],
      note: "With an Image CDN (`auto=format`), the CDN inspects the browser's `Accept` header and serves AVIF/WebP automatically."
    }
  ],
  more: {
    2: {
      how: "Verify which `srcset` candidate the browser picks for `sizes` × `DPR`:",
      lang: "js",
      code: "function pickCandidate(slotPx, dpr, candidates) {\n  const needed = slotPx * dpr;\n  return candidates.find(w => w >= needed) ?? candidates[candidates.length - 1];\n}\nconsole.log('mobile 390@2x:', pickCandidate(390, 2, [400, 800, 1200, 1600]));\nconsole.log('desktop 600@2x:', pickCandidate(600, 2, [400, 800, 1200, 1600]));",
      out: "mobile 390@2x: 800\ndesktop 600@2x: 1200",
      see: "Because **`needed = slotPx × DPR`**, an accurate `sizes` attribute saves massive bandwidth on both phones and desktops.",
      trade: "Always include `q=75–82` tuning — `q=100` triples bytes with zero visible difference on phones."
    }
  },
  staff: [
    "**Failure mode: omitting `sizes` on `<source>` inside `<picture>`.** On `shoes.example/p/runner-90`, repeating `sizes` only on `<img>` behaves inconsistently; repeat `sizes` on every `<source>` so the preload scanner does not default to `100vw` and fetch double-sized desktop assets.",
    "**Trade-off: thumbnail cache reuse vs bytes.** A `64px` thumbnail should serve a `128w` (2×) asset under 3 KB rather than downloading all six `800w` gallery slides upfront.",
    "**CDN caching pitfall:** when an Image CDN auto-negotiates AVIF/WebP via `Accept`, ensure `Vary: Accept` (or a format-keyed URL) is set so Safari never receives a cached incompatible image.",
    "**Video slides:** render a lightweight poster image first and only load MP4/HLS streams when the shopper clicks Play."
  ],
  deeper: {
    titles: [
      "`srcset` + `sizes` math with DPR (`slotPx × devicePixelRatio`)",
      "AVIF vs WebP vs JPEG + CDN `Accept` header negotiation",
      "Progressive zoom UX: keeping cached `800w` sharp while `2400w` loads",
      "CSS `scroll-snap-type` carousel + accessible lightbox focus trap"
    ],
    next: ["lazy-loading-code-splitting", "critical-rendering-path", "cdn-cache-key"]
  },
  practice: {
    title: "Zero-CLS fast gallery formula",
    after: 1,
    points: [
      ["Hero priority", "NO `loading='lazy'`, add **`fetchpriority='high'`** + `<picture>` AVIF/WebP."],
      ["Accurate `sizes`", "Match CSS layout (`(min-width:1024px) 600px, 100vw`) — never skip `sizes`."],
      ["Stable stage", "Container **`aspect-ratio`** + `object-fit: contain` + native **Scroll Snap**."]
    ]
  },
  senior: {
    layers: {
      title: "Product gallery architecture",
      head: ["Concern", "Choice", "Metric protected"],
      rows: [
        ["Hero download", "Eager + `fetchpriority='high'` + `AVIF`", "**LCP**"],
        ["Byte sizing", "`srcset` + accurate `sizes` (`w` descriptors)", "Network bytes & LCP"],
        ["Mixed photo ratios", "Fixed **`aspect-ratio`** + `object-fit: contain`", "**CLS = 0.00**"],
        ["Slide switching", "CSS Scroll Snap + hover/next prefetch", "Instant feel, low JS"],
        ["Zoom view", "On-demand `2400w` over cached preview", "Saves MB for 90% users"]
      ],
      note: "Always put **real descriptive `alt` text** on product angles — skip generic `'Product image 2'`!"
    },
    groups: [
      [
        "CDN cache-key tip",
        [
          ["Auto-format (`AVIF`/`WebP`) + CDN", "Make sure your CDN includes **`Vary: Accept`** (or normalizes format into the **cache key**) so Safari doesn't get a broken cached image."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Lighthouse **LCP element** (`Properly size images`, `Next-gen formats`, no `lazy` warning), **CLS (`0.00`)**, and Network bytes at **390px vs 1440px**."
    ],
    code: {
      lang: "html",
      src: "<picture>\n  <source type=\"image/avif\" srcset=\"/s-400.avif 400w, /s-800.avif 800w\" sizes=\"(min-width:1024px) 600px, 100vw\" />\n  <img src=\"/s-800.jpg\" width=\"800\" height=\"600\" fetchpriority=\"high\" alt=\"Red sneaker, side view\" />\n</picture>",
      see: "Smallest modern format, exact slot size, **zero CLS**, and highest fetch priority for LCP."
    },
    add: "Senior engineers combine **`<picture>` (`AVIF→WebP→JPG`), exact `srcset` + `sizes` math (including repeating `sizes` on `<source>`), eager `fetchpriority='high'` on Slide #1 only, `aspect-ratio` + `object-fit: contain` for 0 CLS, on-demand zoom assets, CSS Scroll Snap, and `Vary: Accept` CDN cache awareness**."
  },
  sources: [
    ["MDN: Responsive images (`srcset` & `sizes`)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images"],
    ["web.dev: Optimize Largest Contentful Paint (Images & `fetchpriority`)", "https://web.dev/articles/optimize-lcp"],
    ["MDN: CSS Scroll Snap", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap"]
  ],
  code: `<!-- Fast, zero-CLS product gallery hero slide -->
<div class="gallery-stage" style="aspect-ratio: 4 / 3; background: #f8fafc;">
  <picture>
    <source
      type="image/avif"
      srcset="/shoe-400.avif 400w, /shoe-800.avif 800w, /shoe-1200.avif 1200w"
      sizes="(min-width: 1024px) 600px, 100vw"
    />
    <source
      type="image/webp"
      srcset="/shoe-400.webp 400w, /shoe-800.webp 800w, /shoe-1200.webp 1200w"
      sizes="(min-width: 1024px) 600px, 100vw"
    />
    <img
      src="/shoe-800.jpg"
      srcset="/shoe-400.jpg 400w, /shoe-800.jpg 800w, /shoe-1200.jpg 1200w"
      sizes="(min-width: 1024px) 600px, 100vw"
      width="800"
      height="600"
      fetchpriority="high"
      style="width: 100%; height: 100%; object-fit: contain;"
      alt="Canvas running shoe, side profile"
    />
  </picture>
</div>`,
  walk: [
    "`aspect-ratio: 4 / 3` + `width`/`height` locks the stage immediately — **`CLS = 0.00`** across all slides.",
    "`AVIF` → `WebP` → `JPEG` gives ~50% smaller downloads with universal browser fallback.",
    "`sizes` matches the exact CSS layout (**repeated on every `<source>`**) so desktop doesn't fetch `100vw` overkill.",
    "Slide #1 omits `loading='lazy'` and sets **`fetchpriority='high'`**; Slides #2+ use `loading='lazy'` + hover prefetch."
  ],
  blocks: {
    main: ["html", "Responsive AVIF/WebP hero slide with 0 CLS"],
    intro: "And here's the tiny thumbnail hover prefetcher that makes switching slides feel instantaneous:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Prefetch full slide on thumbnail hover/focus (deduped)",
        src: "const warmed = new Set();\nfunction prefetchSlide(url) {\n  if (warmed.has(url)) return;\n  warmed.add(url);\n  if (typeof Image !== 'undefined') { const img = new Image(); img.src = url; }\n}\nprefetchSlide('/shoe-2-800.avif');\nprefetchSlide('/shoe-2-800.avif');\nconsole.log('unique prefetches:', warmed.size);",
        out: "unique prefetches: 1",
        notes: [
          "Pair with **`onMouseEnter`** and **`onFocus`** on thumbnails so both mouse and keyboard users get instant switches."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting the slot width and DPR sliders for `shoes.example/p/runner-90`, predict which `srcset` width a `400px` mobile screen at `2×` Retina chooses.",
    controls: [
      { id: "slot", label: "Rendered CSS width (px)", min: 200, max: 1200, step: 50, value: 400 },
      { id: "dpr", label: "Screen DPR (1=std, 2=Retina, 3=OLED)", min: 1, max: 3, value: 2 },
      { id: "avif", label: "Format (0=JPEG ~180KB, 1=AVIF ~80KB)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const needed = v.slot * v.dpr;
      const picked = [400, 800, 1200, 1600, 2400].find(w => w >= needed) || 2400;
      const kb = Math.round((picked / 800) * (v.avif ? 80 : 180));
      return `Slot <b>${v.slot}px @ ${v.dpr}x</b> → browser picks <b>${picked}w</b> (~<b>${kb} KB</b> ${v.avif ? "AVIF" : "JPEG"}).`;
    }
  },
  exercises: [
    [
      "Why did a `500px` desktop gallery download a `1600w` photo even though `srcset` had `400w` and `800w`?",
      "What attribute was missing?",
      "Default slot width.",
      "Without **`sizes`**, the browser assumes **`100vw`** (e.g. `1440px`), picking huge candidates. Always match `sizes` to the real CSS slot width."
    ],
    [
      "A product has both portrait and landscape photos. Swapping slides makes the 'Add to Cart' button jump up and down. How do you fix it?",
      "Think CSS box sizing.",
      "Fixed stage ratio.",
      "Lock the gallery container with **`aspect-ratio`** (e.g. `4/3` or `1/1`) and **`object-fit: contain`** on `<img>` → **CLS = `0.00`**."
    ],
    [
      "Should you ship `2400w` zoom images inside the initial gallery DOM?",
      "How many shoppers open zoom?",
      "On-demand loading.",
      "**No.** Load `2400w` **only when zoom opens**, keeping the cached `800w` frame visible while high-res streams in."
    ]
  ],
  myths: [
    ["Put `loading='lazy'` on all gallery slides including Slide #1.", "False — lazy-loading the **LCP hero slide** delays rendering badly."],
    ["`<picture>` replaces the need for `srcset` and `sizes`.", "False — `<picture>` picks *format* (or crop); `srcset`/`sizes` picks *resolution*."],
    ["Omitting `sizes` is safe when using `srcset` `w` descriptors.", "False — omitting `sizes` defaults to **`100vw`**, wasting massive desktop bandwidth."],
    ["Using `object-fit: cover` is always best for e-commerce product photos.", "Can slice off product edges. Use **`object-fit: contain`** on neutral background unless lifestyle banners."],
    ["You must ship a heavy JS carousel library for smooth mobile swiping.", "False — native CSS **`scroll-snap-type: x mandatory`** is silky smooth at zero JS cost."]
  ],
  mistakes: [
    "Shipping a single 2 MB raw JPEG for every viewport and thumbnail.",
    "Putting `loading='lazy'` on Slide #1 (the LCP hero).",
    "Forgetting `sizes` (or forgetting to repeat `sizes` on each `<source>` inside `<picture>`).",
    "Using generic `alt='product'` and no keyboard/Escape handling on the zoom lightbox."
  ],
  say: "On `shoes.example/p/runner-90`, I serve images from an image CDN inside `<picture>` offering AVIF, WebP, then JPEG, paired with `srcset` and an accurate `sizes` repeated on every `<source>` so the browser fetches `slotWidth × DPR`. Only Slide #1 loads eagerly with `fetchpriority='high'`; slides #2+ are lazy and prefetched on thumbnail hover or focus. A fixed CSS `aspect-ratio` stage with `object-fit: contain` keeps CLS at `0.00` without cropping. Zoom loads `2400w` only on demand, CSS Scroll Snap drives mobile swipes, and arrow keys, Escape, and real `alt` text handle accessibility.",
  follow: [
    "On the CDN side I also make sure Vary: Accept or format-keyed caching is enabled so an AVIF isn't accidentally served to an older JPEG-only client.",
    ["Why repeat **`sizes`** on every `<source>` inside `<picture>`?", "Because browsers read the matched `<source>`'s own `sizes` attribute — missing it can fall back to **`100vw`**."],
    ["Why use **`object-fit: contain`** instead of `cover` for product shots?", "`cover` crops edges (cutting off shoes, handles, or labels), while `contain` keeps the entire product visible inside a fixed `aspect-ratio` stage."],
    ["How do you handle **video slides** inside the gallery?", "Render a lightweight **poster image** first — only load/mount the MP4/HLS player when the user clicks Play."],
    ["How do you keep **zoom** feeling instant?", "Keep the already-cached **`800w` image rendered** underneath while the **`2400w` zoom asset** loads on top."]
  ],
  check: [
    ["Why did a `500px` desktop gallery on `shoes.example/p/runner-90` download a `1600w` photo despite having `400w` and `800w` in `srcset`?", "Omitting `sizes` makes the browser assume `100vw` before CSS parses, selecting oversized candidates; always match `sizes` to the real CSS slot width."],
    ["What happens to LCP if you add `loading='lazy'` to Slide #1 of `shoes.example/p/runner-90`?", "The browser defers downloading the hero image until layout runs, adding hundreds of ms to LCP; keep Slide #1 eager with `fetchpriority='high'`."]
  ],
  quiz: [
    ["What breaks when swapping between portrait and landscape photos without a container `aspect-ratio`?", "The stage height changes on every swap, jumping the Buy button and hurting CLS; lock `aspect-ratio` with `object-fit: contain`."],
    ["Why should `shoes.example/p/runner-90` defer `2400w` zoom assets instead of loading them upfront?", "Most shoppers never open zoom; loading `2400w` only on click over the cached `800w` preview saves megabytes for everyone else."],
    ["What CDN bug can break images when auto-negotiating AVIF and WebP from the `Accept` header?", "Missing `Vary: Accept` (or format in the cache key) lets the CDN serve an AVIF byte stream to a client expecting JPEG."],
    ["When should you choose `object-fit: contain` over `object-fit: cover` on a product gallery?", "Use `contain` on neutral product shots so shoe edges or labels never get cropped off; reserve `cover` for full-bleed lifestyle banners."]
  ],
  keys: [
    "**`<picture>` (`AVIF→WebP→JPEG`) + `srcset` + accurate `sizes`** (repeated on every `<source>`).",
    "**Hero Slide #1:** eager + **`fetchpriority='high'`**; Slides #2+: `loading='lazy'` + **hover/next prefetch**.",
    "**`CLS = 0.00`:** fixed **`aspect-ratio`** stage + `width`/`height` + **`object-fit: contain`**.",
    "**UX/A11y:** CSS **Scroll Snap**, on-demand `2400w` zoom, arrow keys + `Escape` + real `alt` text."
  ],
  moreKeys: [
    "Render video slides as lightweight poster images (click-to-load).",
    "Ensure CDN cache key varies by `Accept` header when auto-negotiating AVIF/WebP."
  ],
  rule: "Match every image's bytes to its exact slot × DPR, protect Slide #1 for LCP, lock aspect ratio for zero CLS, and defer zoom until clicked.",
  portal: {
    good: [
      "`<picture>` (AVIF→WebP→JPEG) + `srcset` + accurate `sizes`; Slide #1 eager + `fetchpriority='high'`.",
      "Fixed `aspect-ratio` + `object-fit: contain` (0 CLS), CSS Scroll Snap, on-demand zoom, hover prefetch."
    ],
    code: {
      lang: "html",
      tags: ["performance", "html", "css"],
      src: "<img src=\"/s-800.jpg\" srcset=\"/s-400.jpg 400w, /s-800.jpg 800w\"\n  sizes=\"(min-width:1024px) 600px, 100vw\" width=\"800\" height=\"600\" fetchpriority=\"high\" alt=\"Shoe\" />"
    }
  }
});
