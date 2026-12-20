registerGuide("catalog-5000-dom-gpu-heap", {
  id: "catalog-5000-dom-gpu-heap",
  track: "react",
  order: 23,
  level: "Hard",
  title: "Render a 5,000-product catalog without drowning the DOM, the GPU or the heap",
  concepts: ["react", "performance", "memory", "graphics"],
  goal: "You will be able to engineer a **5,000-product image-rich catalog grid** that stays fast across **all three browser bottlenecks** — **DOM** (grid virtualisation / server paging), **GPU** (avoiding 5,000 promoted layers, oversized decoded bitmaps, blur filters & shadows), and **JS Heap** (normalizing data, releasing image/cache bloat, lazy-decoding & unloading off-screen images)!",
  expects: "Hard/Staff production-performance question. Most candidates only say *'virtualise it!'* — interviewers specifically ask about **the DOM, the GPU *and* the heap**! You stand out by explaining **decoded image RAM (`width × height × 4 bytes`)**, **compositor layer explosion (`will-change` / `transform`)**, and **2D grid virtualisation + server pagination**!",
  ask: [
    "Why can a 5,000-product catalog **crash mobile Safari** even if the JSON is only 2 MB?",
    "How do you calculate the **GPU/decoded bitmap RAM** of product images — and how do you shrink it 16×?",
    "How do you keep **DOM**, **GPU compositor layers**, and **JS heap** all bounded at once?",
    "When should you pick **grid virtualisation** vs **cursor pagination + `content-visibility: auto`** for an e-commerce catalog?"
  ],
  words: [
    ["Decoded bitmap RAM", "Uncompressed image size in memory: **`width × height × 4 bytes` (RGBA)**! One 2000×2000 JPEG (~180 KB on disk) burns **16 MB of RAM**!"],
    ["GPU compositor layer", "Off-screen GPU texture promoted by `will-change`, `transform: translateZ(0)`, `opacity < 1`, or `backdrop-filter` — 5,000 promoted cards exhaust mobile GPU VRAM!"],
    ["`loading='lazy'` + `decoding='async'`", "Prevents downloading AND decoding 4,980 off-screen images upfront (keep hero/row-1 **`eager` + `fetchpriority='high'`**!)."],
    ["Responsive images (`srcset`/`sizes`)", "Serving exact card pixel size (e.g. `400×400` AVIF/WebP instead of `2000×2000` master photo) cuts decoded RAM by **25×**!"],
    ["2D Grid Virtualisation", "Virtualising by **row** (each row holds `cols` responsive cards, computed via `ResizeObserver`!), keeping live DOM nodes strictly `~25–40` cards!"],
    ["DOM node bloat", "5,000 cards × 25 tags/card = **125,000 DOM nodes** — destroys style recalc, layout, and React reconciliation."],
    ["`will-change` abuse", "Slapping `will-change: transform` on every product card forces **5,000 separate GPU layers** — promotes *only* on active hover/transition (or zero!)."],
    ["`backdrop-filter: blur()` cost", "Expensive GPU readback/blur pass per card — replace with clean opaque/translucent fills on dense grids!"],
    ["JS Heap normalization", "Don't store 5,000 huge nested API blobs with duplicated descriptions/reviews in client state — project/fetch **card summary fields only** (`id, title, price, thumb, badge`)!"],
    ["Memory / `Image` cache release", "Unmounting off-screen virtualised rows lets Chrome release decoded image backing stores and avoids holding 5,000 detached DOM nodes."],
    ["Server cursor pagination", "Fetching 24–48 items/page first cuts **network, JSON parse, AND heap** — remember SEO catalogs *also* love crawlable pagination!"],
    ["`content-visibility: auto`", "Pure-CSS alternative keeping SEO + `Ctrl+F` intact for smaller pages (e.g. 100–250 products) with `contain-intrinsic-size`."]
  ],
  like: [
    "Opening a photography warehouse on a pocket-sized phone",
    "This instantly reveals why the **GPU & Heap** crash before React even breaks a sweat!",
    [
      ["180 KB JPEG file", "Vacuum-sealed flat photo box — tiny on the truck (network!)."],
      ["Decoded bitmap (`2000×2000×4` = **16 MB**!)", "Unfolding that photo onto a **giant billboard** inside the warehouse! 500 unfolded photos = **8 GB** — tab instantly OOM-crashes!"],
      ["Right-sized `400×400` + virtual row window", "Printing pocket postcards (`0.6 MB` each) AND keeping **only the ~24 postcards on the display wall** unfolded at once!"]
    ]
  ],
  flow: [
    "**API / Heap:** paginate server-side (48 cards) + slim summary DTOs (no full reviews/specs!)",
    "**DOM:** virtualise by **responsive row** (~25–40 live cards, never 125k nodes!)",
    "**Images (RAM):** exact **`srcset`/`sizes`** (`400px` not `2000px` -> **25× less RAM**!) + `lazy` + `decoding='async'`",
    "**GPU:** ban `will-change` & `backdrop-filter` across all cards; minimal shadows",
    "**Verify:** DOM node count, DevTools **Layers**, **Memory Heap snapshot**, & real mid-tier Android!"
  ],
  who: ["DOM: row window", "RAM: `w×h×4` bytes", "GPU: no 5k layers", "Heap: slim DTOs", "server paging"],
  read: "Bound **all three budgets separately**: **server paging + slim DTOs** (Heap/Network), **row-based grid virtualisation** (DOM), and **right-sized lazy images with zero blanket `will-change`/`backdrop-filter`** (GPU/RAM)!",
  explain: [
    "Fixing a 5,000-product catalog takes **three independent lenses** — because virtualising the DOM alone still crashes a phone if your images and CSS explode GPU/RAM! First, **DOM & Heap**: ask if the user genuinely needs all 5,000 items loaded in memory at once. Server **cursor pagination** + **slim card DTOs** (`id, name, price, thumbUrl, rating` — strip 8 KB of full descriptions, SEO metadata, and review arrays!) slashes network, JSON parse, and JS heap immediately. When rendering all fetched items continuously, **virtualise by responsive ROW** (`columns = floor(width / cardMinWidth)` via `ResizeObserver`!), keeping live DOM nodes at **~25–40 cards**.",
    "Second, **Decoded Image RAM (the hidden killer!)**: a compressed `180 KB` `2000×2000` product photo expands to **`2000 × 2000 × 4 = 16 MB` of raw RGBA bitmap RAM!** Loading 200 of them blows past mobile Safari's tab memory cap (**~3.2 GB!**). Fix it with **`srcset`/`sizes` serving `400×400` AVIF/WebP (`0.64 MB` = 25× smaller!)**, `loading='lazy'`, and `decoding='async'` (keeping row-1 above-the-fold cards **`eager` + `fetchpriority='high'`** for LCP!).",
    "Third, **GPU compositor VRAM**: never apply blanket `will-change: transform`, `transform: translateZ(0)`, heavy `box-shadow` stacks, or `backdrop-filter: blur()` to every card — **5,000 promoted textures exhaust GPU memory** and wreck scroll compositing!"
  ],
  steps: [
    [
      "Layer 1 — Network & JS Heap: slim DTOs + server paging",
      "Return **only summary card fields** from the catalog list endpoint (avoid shipping full specs, descriptions, variant matrices, or reviews per card!).",
      "Prefer server **cursor pagination** (e.g. 48 items/page) for SEO, fast TTFB, and bounded JS heap — load next pages incrementally if infinite browsing is required."
    ],
    [
      "Layer 2 — DOM: responsive **row-based** virtualisation",
      "Measure container width with `ResizeObserver` → compute `cols = Math.max(1, Math.floor(width / MIN_CARD_WIDTH))` → virtualise **rows** (`rowCount = Math.ceil(items.length / cols)`) with `@tanstack/react-virtual` or spacer + `translateY`!",
      "Always give cards **fixed `aspect-ratio`** so row heights stay predictable (zero CLS + zero jump!) and key rows/cards by **`product.id`**."
    ],
    [
      "Layer 3 — Image Bitmap RAM: do the `w × h × 4` math!",
      "Serve exact display dimensions via **`srcset`/`sizes` + AVIF/WebP** (CDN image resizing!). Dropping `2000×2000` → `400×400` cuts decoded RAM **25×** (`16 MB → 0.64 MB` per image!).",
      "Set `loading='lazy' decoding='async'` on off-screen images; keep top visible row **`eager` + `fetchpriority='high'`** to protect LCP."
    ],
    [
      "Layer 4 — GPU VRAM: eliminate layer explosion & expensive paint",
      "Ban blanket `will-change: transform` / `translateZ(0)` on card classes — promote only transiently on active animation/hover if actually needed!",
      "Avoid `backdrop-filter: blur()` and large nested `box-shadow`s on dense product cards; use crisp solid borders/surfaces."
    ],
    [
      "Layer 5 — React render hygiene inside virtualised cards",
      "Wrap `<ProductCard />` in `React.memo`, pass **primitive props** (`id, title, price, imgUrl`) + **one stable `onAdd(id)` callback**, and avoid inline `style={{}}` or Context subscriptions inside cards!",
      "Avoid mounting heavy third-party carousel/tooltip instances inside every card (create 1 shared portal popover!)."
    ],
    [
      "Layer 6 — Verify all 3 budgets in Chrome DevTools",
      "**DOM:** Elements panel / `document.querySelectorAll('*').length` stays flat (< 1,500 nodes) while scrolling! **GPU:** DevTools **Layers** panel shows small layer count. **Heap:** Memory tab snapshot confirms **zero** growing detached DOM / image retention after scrolling top → bottom → top!",
      "Each number can be fine while another is bad, so one green result proves little."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Three independent memory budgets",
      boxes: {
        net: ["1. Slim DTO + paging", 0, 1],
        heap: ["JS Heap (bounded)", 1, 0],
        dom: ["2. Row virtualization", 1, 1],
        ram: ["3. Right-sized images", 1, 2],
        gpu: ["4. No layer explosion", 2, 1]
      },
      arrows: [["net", "heap"], ["heap", "dom"], ["dom", "ram"], ["ram", "gpu"]],
      frames: [
        {
          caption: "Budget 1 (JS Heap): Fetch only slim card fields (`id, title, price, thumb`) via cursor paging — never ship full product descriptions or reviews in a listing.",
          on: ["net", "heap"],
          hide: ["dom", "ram", "gpu"]
        },
        {
          caption: "Budget 2 (DOM): Virtualize by **rows** (4 cards per row on desktop, 2 on mobile). Only ~8 visible rows (~32 cards) exist in the DOM at once.",
          on: ["dom"],
          hide: ["ram", "gpu"]
        },
        {
          caption: "Budget 3 (Image Bitmap RAM): Request `300×300` thumbnails for `300 px` cards instead of `1200×1200`. Shrinking both sides by 4× cuts decoded RAM by **16×**!",
          on: ["ram"],
          hide: ["gpu"]
        },
        {
          caption: "Budget 4 (GPU VRAM): Never put `will-change: transform` or heavy `backdrop-filter` on every card. Animate only on hover/active and use `content-visibility: auto` if not virtualizing.",
          on: ["dom", "ram", "gpu"]
        }
      ]
    },
    gives: "Silky 60 fps scrolling, `< 1,500` live DOM nodes, **25× lower image RAM**, minimal GPU VRAM, and zero mobile Safari tab crashes.",
    not: "Virtualising the DOM alone does **not** save you from shipping 5,000 bloated JSON blobs or `2000×2000` images — all 3 budgets must be controlled!"
  },
  tables: [
    {
      at: 3,
      title: "The 3-budget optimization matrix",
      head: ["Budget", "Root culprit on 5,000 products", "Concrete fix", "Expected win"],
      rows: [
        ["**DOM**", "`5,000 × 25 = 125,000` nodes", "Row-based grid virtualisation (+ `ResizeObserver`)", "**~30 live cards (~800 nodes)**"],
        ["**GPU / RAM (Images)**", "`2000×2000×4 = 16 MB` decoded each", "`srcset`/`sizes` (`400×400` AVIF), `lazy`, `async`", "**25× less RAM/image**"],
        ["**GPU (Layers)**", "Blanket `will-change` / `backdrop-filter`", "Zero blanket promotion; solid borders", "**Small steady VRAM**"],
        ["**JS Heap**", "Full product JSON + reviews + detached nodes", "Slim summary DTO + server cursor paging", "**5–10× smaller heap**"]
      ],
      note: "Always remember: **compressed KB on disk ≠ decoded MB in GPU/RAM!**"
    }
  ],
  more: {
    3: {
      how: "Calculate the shocking decoded image RAM math in Node JS:",
      lang: "js",
      code: "const ramMB = (w, h) => (w * h * 4) / (1024 * 1024);\nconst full = ramMB(2000, 2000);\nconst thumb = ramMB(400, 400);\nconsole.log(`2000×2000: ${full.toFixed(2)} MB | 400×400: ${thumb.toFixed(2)} MB (${(full/thumb).toFixed(0)}x smaller!)`);\nconsole.log(`200 decoded full images = ${(200 * full / 1024).toFixed(2)} GB RAM!`);",
      out: "2000×2000: 15.26 MB | 400×400: 0.61 MB (25x smaller!)\n200 decoded full images = 2.98 GB RAM!",
      see: "Just **200** oversized `2000×2000` images swallow **~3 GB of RAM** — enough to crash mobile Safari instantly! Right-sizing to `400×400` cuts it **25×**!"
    }
  },
  staff: [
    "**Don't forget `img` `decoding='async'` + removing `will-change` after transitions:** promotes crisp frame pacing without permanently pinning VRAM.",
    "**Shared popover/tooltip singleton:** never mount 1,000 Radix/Floating-UI tooltip hooks inside 1,000 cards — mount **one** shared hover handler or lightweight CSS tooltip!",
    "**SEO & crawlability:** e-commerce catalog pages need real `<a href='?page=2'>` pagination links for Googlebot (plus optional 'Load more' / virtualisation inside each page or collection).",
    "**Test on real low-end Android / throttled mobile**, not an M3 MacBook Pro — MacBooks hide 16 MB bitmap explosions effortlessly!"
  ],
  deeper: {
    titles: [
      "Decoded RGBA bitmap RAM math (`w × h × 4 bytes`)",
      "Responsive row-based grid virtualisation with `ResizeObserver`",
      "Why blanket `will-change: transform` crashes mobile GPU VRAM",
      "SEO-friendly cursor pagination vs pure virtualisation"
    ],
    next: ["virtualisation", "inp-5000-filter-optimization", "core-web-vitals-lcp-inp-cls"]
  },
  practice: {
    title: "Quick audit of any image-heavy grid",
    after: 1,
    points: [
      ["Check `document.querySelectorAll('*').length`", "Target `< 1,500` active nodes while scrolling."],
      ["Check `naturalWidth` vs rendered `width`", "Flag any image > **2×** rendered CSS size (huge RAM waste!)."],
      ["Check DevTools **Layers** & **Memory**", "Zero blanket `will-change`; flat heap after full scroll pass."]
    ]
  },
  senior: {
    layers: {
      title: "DOM + GPU + Heap architecture",
      head: ["Resource", "Guardrail", "Tool to verify"],
      rows: [
        ["**DOM**", "Row-based virtualisation (~30 live cards) + slim card markup", "Elements count (`< 1,500`)"],
        ["**Heap**", "Server paging + slim DTOs (no reviews/specs in list payload)", "Memory Heap Snapshot"],
        ["**Image RAM**", "`srcset`/`sizes` (`400px` AVIF), `lazy`, `decoding='async'`", "`naturalWidth / width <= 2`"],
        ["**GPU VRAM**", "No blanket `will-change`, `translateZ(0)`, or `backdrop-filter`", "DevTools **Layers** panel"]
      ],
      note: "Don't forget **`eager` + `fetchpriority='high'`** on the **first above-the-fold row** to protect LCP!"
    },
    groups: [
      [
        "Non-obvious killer",
        [
          ["Compressed file size lies", "A tiny `150 KB` JPEG at `2000×2000` still expands to **`15.3 MB`** of raw RGBA RAM once decoded!"]
        ]
      ]
    ],
    measure: [
      "**Verify on real mid-tier Android:** steady `< 1,500` DOM nodes, flat Heap across scroll-to-bottom + back, 60 fps scroll, passing LCP/INP/CLS."
    ],
    code: {
      lang: "js",
      src: "const cols = (containerW, minCardW = 240) => Math.max(1, Math.floor(containerW / minCardW));\nconsole.log('mobile 375px:', cols(375), '| desktop 1280px:', cols(1280));",
      see: "`mobile 375px: 1 | desktop 1280px: 5` — exact responsive row-count math for grid virtualisation!"
    },
    add: "Senior/Staff engineers tackle **all three resources separately** — quoting **`w × h × 4` decoded bitmap RAM**, banning **blanket `will-change` / `backdrop-filter` GPU layers**, virtualising **by responsive row** with `ResizeObserver`, slimming **API DTOs**, protecting **row-1 LCP**, and verifying on **real mid-tier mobile + DevTools Layers/Heap**."
  },
  scenario: {
    title: "a 5,000-product grid passes desktop tests and crashes mobile Safari",
    text: [
      "Your catalog JSON is only 2 MB gzipped, so everyone assumes 5,000 products is fine. On a laptop it scrolls okay-ish. On an older iPhone, Safari flashes 'A problem repeatedly occurred' and reloads the tab.",
      "Three budgets broke simultaneously: 75,000 DOM nodes, hundreds of decoded 1200×1200 product bitmaps (`5.7 MB` raw RGBA *each*), and CSS `filter: blur()` / `will-change: transform` promoting thousands of GPU compositor layers."
    ],
    code: {
      lang: "js",
      src: "// Decoded image RAM math: width * height * 4 bytes (RGBA)\nconst oneImageMB = (1200 * 1200 * 4) / (1024 * 1024); // 5.5 MB RAM per decoded photo!\nconst hundredPhotosMB = oneImageMB * 100;              // ~550 MB just for thumbnails!"
    },
    asks: [
      "Why can a tiny 40 KB JPEG consume 5+ MB of decoded bitmap memory?",
      "Why must grid virtualization virtualize *rows*, not individual cards?",
      "How do you keep JS heap, DOM nodes, and GPU VRAM all bounded at the same time?"
    ]
  },
  prereqs: ["virtualisation", "virtualized-list-dynamic-heights", "inp-5000-filter-optimization"],
  edge: [
    {
      q: "Why does shrinking an image's width and height by 4× reduce decoded RAM by 16×?",
      a: "Decoded bitmaps scale with pixel *area* (`width × height × 4` bytes for RGBA). A `1200×1200` image has 1.44 million pixels (~5.5 MB), while a `300×300` thumbnail has 90,000 pixels (~0.34 MB) — 16× smaller regardless of JPEG compression!"
    },
    {
      q: "When should you pick cursor pagination + `content-visibility: auto` instead of full grid virtualization?",
      a: "For public SEO e-commerce catalogs where users want native `Ctrl+F`, simple accessibility, right-click navigation, and crawlable links. Reserve JS grid virtualization for dense internal tools or infinite canvases where users genuinely jump across thousands of rows."
    },
    {
      q: "Why does `will-change: transform` on 500 cards crash low-end GPUs?",
      a: "Every promoted element allocates its own GPU backing texture. Multiply texture bytes by hundreds of cards and you exhaust mobile VRAM quickly. Apply `will-change` only right before an active transition or drop it completely."
    },
    {
      q: "How do you pick `itemCount` per row when the viewport resizes from desktop (4 columns) to phone (2 columns)?",
      a: "Measure container width with `ResizeObserver`, compute `cols = Math.max(1, Math.floor((width + gap) / (minCardWidth + gap)))`, then derive `rowCount = Math.ceil(items.length / cols)` for your row virtualizer."
    },
    {
      q: "Why does a virtualized card still stutter if it renders 20 interactive chips/badges inside each card?",
      a: "Keep card markup lean, memoize card components with stable callbacks, avoid creating fresh inline style/filter objects during scroll, and keep heavy dropdowns/tooltips unmounted until hover or focus."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["web.dev: Browser-level Image Lazy Loading & `decoding`", "https://web.dev/articles/browser-level-image-lazy-loading"],
    ["MDN: Responsive Images (`srcset` & `sizes`)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images"],
    ["TanStack Virtual: Introduction", "https://tanstack.com/virtual/latest/docs/introduction"]
  ],
  code: `import { memo, useState } from 'react';

// Slim memoized card: exact image size + async decode + zero will-change/blur!
const ProductCard = memo(function ProductCard({ id, title, price, thumb, eager, onAdd }) {
  return (
    <article style={{ aspectRatio: '3 / 4', contain: 'layout style paint' }}>
      <img
        src={thumb}
        srcSet={\`\${thumb}?w=320 320w, \${thumb}?w=480 480w\`}
        sizes="(max-width: 640px) 50vw, 240px"
        width={320}
        height={320}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        alt={title}
      />
      <h3>{title}</h3>
      <p>\${price}</p>
      <button onClick={() => onAdd(id)}>Add</button>
    </article>
  );
});

// Row-based grid virtualiser: keeps DOM ~25-35 cards instead of 5,000!
export function VirtualCatalog({ products, cols = 4, rowHeight = 360, onAdd }) {
  const [scrollTop, setScrollTop] = useState(0);
  const viewportH = 720;
  const rowCount = Math.ceil(products.length / cols);
  const firstRow = Math.floor(scrollTop / rowHeight);
  const startRow = Math.max(0, firstRow - 1);
  const endRow = Math.min(rowCount, firstRow + Math.ceil(viewportH / rowHeight) + 2);

  const visible = products.slice(startRow * cols, endRow * cols);

  return (
    <div
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      style={{ height: viewportH, overflowY: 'auto' }}
    >
      <div style={{ height: rowCount * rowHeight, position: 'relative' }}>
        <div
          style={{
            transform: \`translateY(\${startRow * rowHeight}px)\`,
            display: 'grid',
            gridTemplateColumns: \`repeat(\${cols}, 1fr)\`,
            gap: 16,
          }}
        >
          {visible.map((p, i) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              price={p.price}
              thumb={p.thumb}
              eager={startRow === 0 && i < cols} // protect LCP on row 1!
              onAdd={onAdd}
            />
          ))}
        </div>
      </div>
    </div>
  );
}`,
  walk: [
    "Virtualises by **responsive row** (`rowCount = Math.ceil(products.length / cols)`) so the DOM holds only `~20–24` cards instead of `5,000`!",
    "Serves exact `320w / 480w` thumbnails via **`srcset`/`sizes`** — cutting decoded RGBA RAM by **~25×** compared to raw `2000×2000` photos!",
    "`contain: 'layout style paint'` isolates each card's rendering work without promoting 5,000 GPU layers (`will-change` / `backdrop-filter`).",
    "Row 1 stays **`loading='eager'` + `fetchPriority='high'`** for fast LCP; off-screen cards stay `lazy` + `decoding='async'`."
  ],
  blocks: {
    main: ["jsx", "Row-virtualised catalog grid (DOM + GPU + RAM safe)"],
    intro: "Remember the 1-line slim DTO projection on your API / loader to protect the JS heap too:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Slim card DTO (keep JS heap 5–10× smaller)",
        src: "// Only ship fields the card actually renders — fetch full details on product page!\nconst cardDto = (p) => ({ id: p.id, title: p.title, price: p.price, thumb: p.thumb });",
        notes: [
          "Avoid stuffing full descriptions, variant arrays, SEO text, and customer reviews into the 5,000-item catalog array!"
        ]
      },
      {
        lang: "js",
        title: "bitmap RAM & responsive row-virtualizer math (runnable)",
        src: "function bitmapMB(w, h, count) {\n  return +((w * h * 4 * count) / (1024 * 1024)).toFixed(1);\n}\n\nfunction rowLayout(itemCount, containerWidth, minCardWidth = 220, gap = 16) {\n  const cols = Math.max(1, Math.floor((containerWidth + gap) / (minCardWidth + gap)));\n  const rows = Math.ceil(itemCount / cols);\n  return { cols, rows };\n}\n\nconsole.log('100 @ 1200x1200:', bitmapMB(1200, 1200, 100), 'MB');\nconsole.log('100 @ 300x300  :', bitmapMB(300, 300, 100), 'MB');\nconsole.log('ratio          :', +(bitmapMB(1200, 1200, 100) / bitmapMB(300, 300, 100)).toFixed(1) + 'x smaller');\nconsole.log('desktop 1200px :', rowLayout(5000, 1200));\nconsole.log('mobile  375px  :', rowLayout(5000, 375));",
        out: "100 @ 1200x1200: 549.3 MB\n100 @ 300x300  : 34.3 MB\nratio          : 16x smaller\ndesktop 1200px : { cols: 5, rows: 1000 }\nmobile  375px  : { cols: 1, rows: 5000 }",
        notes: [
          "JPEG/AVIF file size shrinks *download* time; pixel dimensions (`w × h`) shrink *GPU/decoded RAM*.",
          "With `rows = 1000` on desktop, a virtualizer only mounts ~6–8 rows (~30–40 DOM cards) instead of 5,000."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "count", label: "Visible/loaded images", min: 20, max: 500, step: 20, value: 200 },
      { id: "imgSize", label: "Decoded image width=height (px)", min: 300, max: 2000, step: 100, value: 2000 }
    ],
    run: v => {
      const perMB = (v.imgSize * v.imgSize * 4) / (1024 * 1024);
      const totalMB = perMB * v.count;
      return `Each <code>${v.imgSize}×${v.imgSize}</code> decoded image = <b>${perMB.toFixed(2)} MB</b> raw RGBA RAM.<br>
        <b>${v.count}</b> images = <b style="color:${totalMB > 400 ? "#f87171" : "#4ade80"}">${totalMB >= 1024 ? (totalMB / 1024).toFixed(2) + " GB" : totalMB.toFixed(0) + " MB"} RAM!</b>
        ${totalMB > 400 ? " — High mobile Safari OOM crash risk!" : " — Safe memory footprint!"}`;
    }
  },
  exercises: [
    [
      "Compute decoded RAM for 100 hero-sized cards",
      "Each product card serves a `150 KB` JPEG whose dimensions are `2000×2000 px`. How much **raw RGBA RAM** do 100 decoded images occupy?",
      "`width × height × 4 bytes`.",
      "`2000 × 2000 × 4 = 16 MB` (`15.26 MiB`) each → **`~1.53 GB RAM`**! Serving `400×400` drops it to **`~61 MB`** (**25× smaller**!)."
    ],
    [
      "Spot the GPU crash in CSS",
      "A dev adds `will-change: transform; backdrop-filter: blur(8px);` to `.product-card` 'to make hover feel silky'. What happens on a long mobile grid?",
      "Compositor textures.",
      "Promotes thousands of cards into permanent **GPU compositor layers** with expensive blur readbacks — burning VRAM and causing jank/crashes!"
    ],
    [
      "Why slim API DTOs even with virtualisation?",
      "Only 20 DOM cards are mounted. Why does keeping full `description`, `specs`, and `reviews` inside the `products[5000]` array still hurt?",
      "JS heap & JSON parse.",
      "All 5,000 objects still sit in **JS heap memory** (plus slow initial download + JSON parsing!). Project card summaries only."
    ]
  ],
  myths: [
    ["A `150 KB` JPEG only takes `150 KB` of RAM when rendered.", "False! Compressed file size ≠ decoded RGBA bitmap RAM (**`width × height × 4` bytes** = `~15.3 MB` for `2000×2000`!)."],
    ["Adding `will-change: transform` to every card makes scrolling faster.", "Blanket promotion creates thousands of **GPU layers** — exhausting mobile VRAM and *slowing* scrolling!"],
    ["DOM virtualisation alone fixes memory issues on a 5,000-product catalog.", "You still must cap **decoded image dimensions**, **GPU layers**, and **JS heap DTO size**!"],
    ["`loading='lazy'` should go on **row 1** product cards too.", "No — keep above-the-fold row 1 **`loading='eager'` + `fetchpriority='high'`** to protect LCP!"],
    ["You should measure catalog smoothness only on a MacBook Pro.", "Test on **mid-tier Android / throttled CPU** — desktops hide bitmap/layer explosions easily!"]
  ],
  mistakes: [
    "Serving full `2000×2000` master images into `240px` cards (25× RAM waste!).",
    "Applying `will-change: transform` or `backdrop-filter: blur()` to every card.",
    "Sending full product detail JSON inside the 5,000-item catalog list endpoint.",
    "Forgetting `aspect-ratio` / `width` + `height` (causes CLS + variable row jumps!)."
  ],
  say: "To render a 5,000-product catalog without drowning the DOM, GPU or heap, I treat all three budgets separately. First, for network and JS heap, I prefer server cursor pagination and slim card summary DTOs so 5,000 full specs and review arrays never sit in memory. Second, for the DOM, I virtualise by responsive row using ResizeObserver so only about 25 to 35 cards exist in the DOM at once, keyed by product id with fixed aspect ratios and memoized rows. Third, for decoded image RAM and GPU VRAM, I serve right-sized AVIF/WebP thumbnails via srcset and sizes — since a 2000×2000 JPEG takes roughly 15 MB decoded RGBA RAM while 400×400 takes 0.6 MB — use lazy loading and async decoding off-screen while keeping row one eager for LCP, and ban blanket will-change or backdrop-filter across cards. Then I verify DOM count, DevTools Layers, Heap snapshots and real mid-tier Android scroll smoothness.",
  follow: [
    "Note that for e-commerce SEO, crawlable pagination links (?page=2) still matter alongside smooth infinite browsing — and avoid mounting thousands of individual tooltip/popover hooks inside cards by using one shared singleton.",
    ["Why does a `150 KB` `2000×2000` JPEG still crash mobile Safari?", "When decoded to render on screen it expands to `width × height × 4 bytes` (~15.3 MiB of raw RGBA RAM) per image."],
    ["Why virtualise by **row** instead of individual card?", "CSS Grid row heights align cleanly with a single `translateY(startRow * rowHeight)` and predictable scrollbar math across responsive breakpoints."],
    ["Why ban blanket `will-change: transform` on every card?", "Each promoted element allocates a persistent GPU compositor texture; thousands exhaust mobile VRAM."],
    ["Which 3 DevTools views verify all 3 budgets?", "Elements (DOM node count `< 1,500`), **Layers** (GPU compositor count), and **Memory** (flat Heap snapshot across full scroll)."]
  ],
  check: [
    ["What formula gives the **decoded RGBA RAM** of an image?", "**`width × height × 4` bytes**."],
    ["Why shouldn't you put `will-change: transform` on all 5,000 product cards?", "Creates thousands of persistent **GPU compositor layers**, exhausting mobile VRAM."]
  ],
  quiz: [
    ["How much smaller is a decoded `400×400` image than a `2000×2000` image?", "**25× smaller** (`(2000/400)² = 25`)."],
    ["Should row 1 (above-the-fold) catalog images use `loading='lazy'`?", "**No** — use **`loading='eager'` + `fetchpriority='high'`** to protect LCP."],
    ["Which CSS property reserves card space & prevents row-height jumps?", "`aspect-ratio` (or explicit `width` & `height`)."],
    ["Why keep only summary DTO fields in the catalog list array?", "Keeps **JS heap**, download size, and JSON parse time small (fetch full details on PDP)."]
  ],
  keys: [
    "**Heap/Network:** server cursor paging + **slim summary DTOs** (no reviews/specs in list!).",
    "**DOM:** responsive **row-based virtualisation** (~30 live cards) + stable `id` keys.",
    "**Image RAM:** **`w × h × 4` bytes**! Right-size `srcset`/`sizes` (**25× win**) + `lazy` + `decoding='async'`.",
    "**GPU:** zero blanket **`will-change` / `backdrop-filter`**; verify in **Elements, Layers, Memory**."
  ],
  moreKeys: [
    "Protect row-1 LCP with `loading='eager'` + `fetchpriority='high'`.",
    "Always test on real mid-tier Android, not just desktop laptops."
  ],
  rule: "Cap the DOM with row virtualisation, the heap with slim DTOs, and the GPU/RAM with right-sized images and zero blanket layers.",
  portal: {
    good: [
      "Separate 3 budgets: **Heap** (paging + slim DTOs), **DOM** (row virtualisation), **GPU/RAM** (right-sized images + no blanket `will-change`).",
      "`2000×2000×4 = 15.3 MB` decoded RAM vs `400×400 = 0.6 MB` (**25× less**!)."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "memory"],
      src: "<img srcSet=\"...320w, ...480w\" sizes=\"240px\" loading={eager ? 'eager' : 'lazy'} decoding=\"async\" />"
    }
  }
});
