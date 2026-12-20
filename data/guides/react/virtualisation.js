registerGuide("virtualisation", {
  id: "virtualisation",
  track: "react",
  order: 21,
  level: "Medium",
  title: "How do you render a list of 10,000 rows?",
  concepts: ["react", "performance", "rendering", "virtualisation"],
  goal: "You will be able to render 10,000+ rows smoothly at 60 fps, derive the windowing index math (`start`, `end`, `offsetY`) from memory, compare virtualisation against pagination and CSS `content-visibility: auto`, and call out real trade-offs (`Ctrl+F`, focus loss, variable heights, ARIA counts). The running example is a log viewer at `logs.example/stream`.",
  verified: "2026-12-20",
  expects: "This is a classic React performance filter. A weak answer jumps straight to `react-window` without questioning whether 10,000 rows belong in one scroll view or remembering virtualisation saves DOM cost, not network payload. A strong candidate writes the `translateY` windowing math, notes `overscan` and stable keys, flags `Ctrl+F`, focus, and `aria-setsize`, and considers `content-visibility: auto` for medium lists.",
  ask: [
    "Why is rendering 10,000 rows at once slow in the browser?",
    "Walk through the exact windowing math (`scrollTop`, `rowHeight`, `viewportHeight`, `overscan`).",
    "What breaks when you virtualise a list — and how do you mitigate it?",
    "When is **CSS `content-visibility: auto`** or **pagination** better than JS virtualisation?"
  ],
  words: [
    ["Virtualisation (windowing)", "Rendering **only the visible slice** of rows (plus a small overscan buffer) inside a tall spacer sized to the full list."],
    ["Spacer / inner canvas", "An empty container given `height: totalCount * rowHeight` so the native browser scrollbar looks and behaves as if all 10,000 rows exist."],
    ["`scrollTop`", "How many pixels the scroll container has scrolled past the very top."],
    ["Overscan", "Extra buffer rows rendered *above and below* the viewport (e.g. 3–6 rows) to prevent blank white flashes during fast wheel/flick scrolling."],
    ["`transform: translateY(offset)`", "GPU-composited shift positioning the visible slice at its exact pixel offset inside the spacer (zero layout thrash)."],
    ["DOM node budget", "Each row with 8–10 elements turns 10,000 rows into **80,000–100,000 DOM nodes** — crushing memory, style recalc, layout, and React diff time."],
    ["Variable row heights", "Harder than fixed heights: requires **estimated heights → `ResizeObserver` measure → prefix-sum/binary-search offset cache** (why libraries like TanStack Virtual shine)."],
    ["`content-visibility: auto`", "Pure-CSS optimization telling the browser to skip layout/paint for off-screen elements while **keeping them in the DOM** (`Ctrl+F` find-in-page still works)."],
    ["`contain-intrinsic-size`", "CSS companion giving off-screen `content-visibility: auto` items an estimated height so the scrollbar doesn't jump wildly."],
    ["`Ctrl+F` / Find-in-page loss", "Because unmounted rows **don't exist in the DOM**, browser find-in-page, print, and `Ctrl+A` select-all **miss off-screen rows**."],
    ["ARIA virtual attributes", "`aria-rowcount={total}` + `aria-rowindex={idx + 1}` (or `aria-setsize` + `aria-posinset`) tell screen readers the *real* list size."],
    ["Max browser div height", "Browsers cap CSS element heights around **15M–33M px** — at 1,000,000 rows × 50 px (`50M px`), you hit browser clamping and need scaled scroll math."]
  ],
  like: [
    "Looking through a moving train window",
    "One picture locks windowing, spacers, and overscan in memory forever.",
    [
      ["10,000-row landscape", "Your full dataset sitting cheaply in a JS array."],
      ["Train window (viewport)", "Only ~15 rows actually visible at any instant — the **only** DOM nodes you create."],
      ["Overscan strip", "3–5 extra rows painted just outside the left/right frame so fast scrolling never flashes blank white space."],
      ["Track length (spacer `height`)", "Keeps the scrollbar thumb accurate so dragging to 50% jumps straight to row `5,000`."]
    ]
  ],
  flow: [
    "First ask: **does the user really need 10,000 rows?** (search/filter/pagination)",
    "Keep full `height = items.length * ROW_HEIGHT` on an inner spacer",
    "Compute **`first = Math.floor(scrollTop / ROW_HEIGHT)`** + visible count + overscan",
    "Slice **`items.slice(start, end)`** -> render **~20 DOM nodes**, not 10,000.",
    "Position slice via **`transform: translateY(start * ROW_HEIGHT)`** + add ARIA counts"
  ],
  who: ["~20 DOM nodes", "spacer height", "`translateY` offset", "`Ctrl+F` trade-off", "`aria-rowcount`"],
  read: "Render **only what fits in the viewport (+ overscan)**, size a spacer to the full list, shift with **`translateY`**, and always state the **find-in-page, focus, and variable-height trade-offs**.",
  explain: [
    "Rendering 10,000 rows (each with 8–10 tags) puts **~100,000 live DOM nodes** into memory — triggering multi-second initial mounts, sluggish React diffs, massive heap usage, and janky 10 fps scrolling on mid-range phones. Yet a user's screen can only show **~15–20 rows** at once.",
    "**Windowing / virtualisation** solves the DOM cost in `O(visible)` time regardless of list length: give an outer scroll box fixed height (`overflow: auto`), place an inner spacer with `height: total * ROW_HEIGHT` (so the native scrollbar works accurately), compute `start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - overscan)` and `end = Math.min(total, first + visible + overscan)`, render **only those ~20 rows** with **stable `item.id` keys**, and position them using **`transform: translateY(start * ROW_HEIGHT)`**.",
    "Always mention **real-world trade-offs**: (1) virtualisation does **not** shrink your **network payload** — pair with pagination/cursor fetching for the API; (2) off-screen rows vanish from **`Ctrl+F` find-in-page**, printing, and `Select All`; (3) keyboard focus is lost when a focused row unmounts; (4) **variable row heights** require measuring + correcting offsets (use **TanStack Virtual** or **`react-window`** rather than rolling it blindly); (5) for a few hundred rows, **CSS `content-visibility: auto`** keeps `Ctrl+F` working with zero JS."
  ],
  steps: [
    [
      "First ask if 10,000 rows even belong in one scroll view",
      "Search, filters, and cursor pagination often beat a 10,000-row scroll list for real users — AND shrink network payloads (which virtualisation does **not**).",
      "Mentioning this immediately shows Senior product judgment."
    ],
    [
      "Size the inner spacer to the full list height",
      "Container: `height: viewportHeight; overflow: auto; position: relative;`. Spacer: `height: items.length * ROW_HEIGHT; position: relative;`.",
      "Note: watch extreme datasets (>~500k rows) hitting browser max element height (~15M–33M px)."
    ],
    [
      "Compute the exact visible slice (+ overscan)",
      "`first = Math.floor(scrollTop / ROW_HEIGHT)`, `visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT)`, `start = Math.max(0, first - OVERSCAN)`, `end = Math.min(total, first + visibleCount + OVERSCAN)`.",
      "Plain `O(1)` arithmetic — runs identically for 100 rows or 1,000,000 rows."
    ],
    [
      "Position the slice with `transform: translateY(...)` & stable keys",
      "Translate the slice wrapper by `start * ROW_HEIGHT` (compositor-friendly — avoids triggering layout on every scroll pixel).",
      "Always key rows by **`item.id`** (never `index`) and memoize row components so unchanged visible rows skip re-rendering."
    ],
    [
      "Call out & fix accessibility + `Ctrl+F` downsides",
      "Add `aria-rowcount={items.length}` + `aria-rowindex={i + 1}` (or `aria-setsize` / `aria-posinset`) so screen readers announce the true total count.",
      "Keep the currently focused row mounted (or manage focus explicitly), and provide an in-app **Search / Filter / Export** since browser `Ctrl+F` misses unmounted rows."
    ],
    [
      "Compare `content-visibility: auto` & libraries for variable heights",
      "For 300–1,000 medium rows where `Ctrl+F` matters, CSS **`content-visibility: auto; contain-intrinsic-size: 64px;`** skips off-screen paint with zero JS. For variable-height 10k+ lists, use **`@tanstack/react-virtual`** (uses `ResizeObserver` + cached measurements).",
      "Virtualising has a cost, such as broken page search, so a simpler way is better when it is enough."
    ]
  ],
  detail: {
    gives: "Constant ~20–30 live DOM nodes whether the dataset has 500 rows or 100,000 rows — smooth 60 fps scrolling and tiny heap usage.",
    not: "Virtualisation does **not** reduce API JSON download size (combine with server pagination/cursors) and does **not** preserve browser `Ctrl+F` find-in-page."
  },
  tables: [
    {
      at: 6,
      title: "Choosing the right long-list strategy",
      head: ["Approach", "DOM nodes", "`Ctrl+F` works?", "Network win?", "Best for"],
      rows: [
        ["Server pagination", "Small (e.g. 25–50)", "Current page", "**Yes**", "Admin tables, search results"],
        ["**`content-visibility: auto`**", "All in DOM", "**Yes.**", "No", "300–1,500 items, docs, articles"],
        ["**JS Virtualisation**", "**Constant (~20)**", "**No**", "Pair w/ paging", "10,000+ rows, chat, logs, grids"],
        ["Infinite scroll + virtualise", "**Constant (~20)**", "**No**", "**Yes**", "Social feeds, massive catalogs"]
      ],
      note: "Combine **server cursor pagination** (network) with **virtualisation** (DOM) for truly huge feeds."
    }
  ],
  more: {
    3: {
      how: "Verify the exact windowing math across different scroll offsets in Node JS:",
      lang: "js",
      code: "const ROW = 40, HEIGHT = 600, TOTAL = 10000, OVERSCAN = 3;\nconst range = (top) => {\n  const first = Math.floor(top / ROW);\n  const start = Math.max(0, first - OVERSCAN);\n  const end = Math.min(TOTAL, first + Math.ceil(HEIGHT / ROW) + OVERSCAN);\n  return { start, end, rendered: end - start, offsetY: start * ROW };\n};\nconsole.log('top=0:', range(0));\nconsole.log('top=8000:', range(8000));",
      out: "top=0: { start: 0, end: 18, rendered: 18, offsetY: 0 }\ntop=8000: { start: 197, end: 218, rendered: 21, offsetY: 7880 }",
      see: "Whether at row `0` or row `200` (or row `9,980`!), only **~18–21 DOM nodes** ever exist."
    }
  },
  staff: [
    "**Trade-off: do not virtualise 80 simple rows.** On `logs.example/stream`, virtualisation adds code complexity and breaks `Ctrl+F`, printing, and select-all — measure first, and consider CSS `content-visibility: auto` for medium lists.",
    "**Row-cost failure mode:** virtualising 20 slow rows taking 8 ms each still misses the `16.6 ms` 60 fps frame budget. Simplify row markup and memoize row components first.",
    "**Under the hood: variable-height jump bug.** When dynamically measured rows change height *above* the viewport, you must shift `scrollTop` by the height delta so visible text does not jump.",
    "**Browser clamping limit:** above ~15M–33M px container height, browsers clamp scroll coordinates; libraries like `@tanstack/react-virtual` handle scaled scrolling."
  ],
  deeper: {
    titles: [
      "Variable row heights with `ResizeObserver` & prefix-sum cache",
      "CSS `content-visibility: auto` + `contain-intrinsic-size`",
      "Adjusting `scrollTop` when off-screen row heights change",
      "Combining cursor pagination with JS virtualisation"
    ],
    next: ["catalog-5000-dom-gpu-heap", "core-web-vitals-lcp-inp-cls", "virtual-dom-reconciliation-keys"]
  },
  practice: {
    title: "Production virtual list checklist",
    after: 1,
    points: [
      ["Stable `key={item.id}`", "Never `index` — prevents recycled input state leaking across rows."],
      ["Real accessibility counts", "`aria-rowcount` + `aria-rowindex` (or `aria-setsize`/`aria-posinset`)."],
      ["Provide in-app Search / Export", "Because browser `Ctrl+F` and Print miss unmounted rows."]
    ]
  },
  senior: {
    layers: {
      title: "Virtualisation checklist",
      head: ["Concern", "Solution"],
      rows: [
        ["DOM cost", "Constant `~visible + 2×overscan` rows (regardless of `TOTAL`!)"],
        ["Positioning", "Spacer `height: total * ROW` + **`transform: translateY(start * ROW)`**"],
        ["Scroll perf", "Use `overscan` (3–6) + cheap memoized row components"],
        ["Variable heights", "Use **`@tanstack/react-virtual`** (estimated → measured + scroll adjustment)"],
        ["Trade-offs", "Breaks `Ctrl+F`, Print, Select-All & focus if unguarded — add ARIA counts + in-app search"]
      ],
      note: "For 300–1,500 rows, test **CSS `content-visibility: auto`** first — preserves `Ctrl+F`!"
    },
    groups: [
      [
        "Non-obvious CSS limit",
        [
          ["Browser max element height", "Above ~15M–33M px (e.g. 1M rows × 50 px = 50M px), browsers clamp element heights — libraries handle virtual coordinate scaling."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** verify DOM node count stays steady (~20 rows) while scrolling and 60 fps holds under 4× CPU slowdown on a mobile profile."
    ],
    code: {
      lang: "js",
      src: "const ROW = 40, vh = 600, top = 4000, overscan = 3;\nconst first = Math.floor(top / ROW);\nconsole.log('first:', first, '| slice:', first - overscan, 'to', first + Math.ceil(vh / ROW) + overscan);",
      see: "`first: 100 | slice: 97 to 118` — 21 rows drawn instead of 10,000."
    },
    add: "Senior engineers first **question whether 10,000 rows need one scroll view**, separate **DOM cost from network cost**, write the **exact `translateY` windowing math**, compare **`content-visibility: auto`**, and explicitly cover **`Ctrl+F`, focus retention, `aria-rowcount`, variable heights, and max-height clamping**."
  },
  sources: [
    ["MDN: `content-visibility` (CSS Alternative)", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility"],
    ["TanStack Virtual Docs", "https://tanstack.com/virtual/latest"],
    ["W3C WAI-ARIA: `aria-rowcount` & `aria-rowindex`", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowcount"]
  ],
  code: `import { useState } from 'react';

const ROW_HEIGHT = 44;
const VIEWPORT_HEIGHT = 528; // 12 visible rows
const OVERSCAN = 4;

export function VirtualList({ items }) {
  const [scrollTop, setScrollTop] = useState(0);

  const first = Math.floor(scrollTop / ROW_HEIGHT);
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT);
  const start = Math.max(0, first - OVERSCAN);
  const end = Math.min(items.length, first + visibleCount + OVERSCAN);
  const slice = items.slice(start, end);

  return (
    <div
      role="list"
      aria-rowcount={items.length}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      style={{ height: VIEWPORT_HEIGHT, overflowY: 'auto', position: 'relative' }}
    >
      {/* Full-height spacer keeps native scrollbar honest */}
      <div style={{ height: items.length * ROW_HEIGHT, position: 'relative' }}>
        {/* Shift only the rendered slice using GPU-friendly transform */}
        <div style={{ transform: \`translateY(\${start * ROW_HEIGHT}px)\` }}>
          {slice.map((item, i) => (
            <div
              key={item.id} // NEVER array index!
              role="listitem"
              aria-posinset={start + i + 1}
              aria-setsize={items.length}
              style={{ height: ROW_HEIGHT, display: 'flex', alignItems: 'center' }}
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
  walk: [
    "Outer container handles scrolling (`overflowY: 'auto'`); inner spacer sets exact full height (`items.length * ROW_HEIGHT`) for a truthful native scrollbar.",
    "Pure `O(1)` math picks `[start, end)` — only ~20 rows exist in the DOM whether `items.length` is `500` or `100,000`!",
    "`transform: translateY(start * ROW_HEIGHT)` moves the slice on the compositor without triggering full layout recalculations.",
    "Stable **`key={item.id}`** + **`aria-setsize` / `aria-posinset`** keep row state safe and screen readers accurately informed."
  ],
  blocks: {
    main: ["jsx", "Fixed-height VirtualList from scratch"],
    intro: "Compare that with the pure-CSS alternative when you only have 300–1,500 rows and want `Ctrl+F` to keep working:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Zero-JS alternative: CSS content-visibility: auto",
        src: ".catalog-row {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 44px; /* prevents scrollbar jump! */\n}",
        notes: [
          "Browser skips layout & paint for off-screen rows while keeping them in the DOM — **`Ctrl+F` find-in-page keeps working.** Note: DOM memory is still used for all rows."
        ]
      }
    ]
  },
  demo: {
    read: "Before dragging `scrollTop` on `logs.example/stream`, predict whether jumping from `100` to `100,000` rows increases the rendered DOM node count.",
    controls: [
      { id: "total", label: "Total rows in dataset", min: 100, max: 100000, step: 500, value: 10000 },
      { id: "top", label: "scrollTop (px)", min: 0, max: 40000, step: 440, value: 8800 }
    ],
    run: v => {
      const ROW = 44, VH = 528, OV = 4;
      const clampedTop = Math.min(v.top, Math.max(0, v.total * ROW - VH));
      const first = Math.floor(clampedTop / ROW);
      const start = Math.max(0, first - OV);
      const end = Math.min(v.total, first + Math.ceil(VH / ROW) + OV);
      return `Dataset: <b>${v.total.toLocaleString()}</b> rows · Spacer: <code>${(v.total * ROW).toLocaleString()}px</code><br>
        Rendered DOM nodes: <b>${end - start}</b> (indices <code>${start}..${end - 1}</code>) shifted to <code>translateY(${(start * ROW).toLocaleString()}px)</code>.`;
    }
  },
  exercises: [
    [
      "Compute the exact slice & offset",
      "Rows are `50px` tall, viewport is `500px`, `overscan = 2`, `scrollTop = 1000px` (`total = 10,000`). Compute `start`, `end`, and `offsetY`.",
      "`first = scrollTop / rowHeight`.",
      "`first = 20`, `visible = 10`. With `overscan = 2`: `start = 18`, `end = 32` (**14 rows rendered**), `offsetY = 18 * 50 = 900px`."
    ],
    [
      "Argue against virtualising 80 rows",
      "A dev proposes adding `@tanstack/react-virtual` to a 80-row settings table. What do you say?",
      "Cost vs benefit.",
      "80 simple rows are cheap — virtualising adds code complexity, breaks `Ctrl+F` and printing, and gains almost nothing. Measure first."
    ],
    [
      "What breaks if you omit `aria-setsize` / `aria-posinset`?",
      "A blind screen-reader user scrolls a 10,000-row virtual list showing 20 DOM rows. What does the screen reader announce?",
      "What exists in the DOM?",
      "It falsely announces *'List of **20 items**'* — completely hiding the other 9,980 rows. Always add ARIA total/position attributes."
    ]
  ],
  myths: [
    ["Virtualisation reduces the API JSON download size.", "No — it limits **DOM rendering** only. Pair with server pagination/cursors for smaller network payloads."],
    ["Every list over 50 items should be virtualised.", "False — breaks `Ctrl+F`, printing, and adds complexity. Measure first; try `content-visibility: auto` for medium lists."],
    ["Using `key={index}` is safe inside a virtualised list.", "Index reuse causes recycled DOM rows to flash stale images or typed input text — always use **`item.id`**."],
    ["Browser `Ctrl+F` works identically on virtualised lists.", "It **misses** every off-screen row because unmounted rows don't exist in the DOM."],
    ["Fixed-height `scrollTop / ROW_HEIGHT` handles variable heights automatically.", "Variable heights require estimating, measuring with `ResizeObserver`, and adjusting offsets — use **`@tanstack/react-virtual`**."]
  ],
  mistakes: [
    "Using `key={index}` inside a virtualised slice.",
    "Forgetting overscan (causing white flashes during fast flick scrolling).",
    "Forgetting `aria-rowcount` / `aria-setsize` for screen readers.",
    "Hand-rolling variable-height measurement + scroll-jump fixes instead of using TanStack Virtual."
  ],
  say: "On `logs.example/stream`, rendering 10,000 rows creates tens of thousands of DOM nodes even though only ~15 fit on screen. First I check whether search or cursor pagination is better — because virtualisation cuts DOM cost, not network payload. When continuous scroll is required, I size a spacer to `total * rowHeight`, compute `first = floor(scrollTop / rowHeight)` with overscan, render only that slice with `item.id` keys, and shift it via `transform: translateY`. I flag trade-offs — broken `Ctrl+F`, print, focus loss, variable heights (use TanStack Virtual), and `aria-setsize` — and consider `content-visibility: auto` on medium lists.",
  follow: [
    "For truly massive datasets above hundreds of thousands of rows, browsers clamp CSS container heights around 15 to 33 million pixels, so battle-tested libraries also add virtual coordinate scaling on top of ResizeObserver measurement.",
    ["Does virtualisation shrink the API response?", "No — it only cuts DOM nodes and rendering work. Combine with cursor pagination to shrink network downloads."],
    ["What does `content-visibility: auto` do differently from JS virtualisation?", "Keeps all nodes in the DOM so `Ctrl+F` still works, while letting the browser skip layout and paint for off-screen items."],
    ["Why shift rows with `transform: translateY(...)` instead of `padding-top` or `top`?", "`transform` runs on the compositor layer without triggering layout recalculation on every scroll frame."],
    ["How do you inform screen readers of the real list size?", "Use `aria-rowcount`/`aria-rowindex` (for grids/tables) or `aria-setsize`/`aria-posinset` (for lists)."]
  ],
  check: [
    ["Why does a virtualised `logs.example/stream` break browser `Ctrl+F` find-in-page, and how do you mitigate it?", "Off-screen rows are unmounted from the DOM so `Ctrl+F` cannot see them; provide an in-app search/filter or use CSS `content-visibility: auto` on smaller lists."],
    ["What goes wrong if you use `key={index}` inside a virtualised slice on `logs.example/stream`?", "As the slice window shifts, React reuses row instances across different log entries, leaking focus, selection, or input state into the wrong rows."]
  ],
  quiz: [
    ["When should you choose CSS `content-visibility: auto` over JS virtualisation?", "For medium lists (300–1,500 items) where preserving native `Ctrl+F` find-in-page and print matters more than minimizing DOM node count."],
    ["Why do virtualised lists add overscan rows above and below the viewport?", "To prevent blank white flashes during fast wheel or touch flick scrolling while React renders the entering rows."],
    ["What breaks for a screen-reader user if a 10,000-row virtual list omits `aria-setsize` and `aria-posinset`?", "The screen reader announces only the ~20 mounted DOM rows, hiding the true dataset size and row position."],
    ["Why does virtualisation still need server cursor pagination on very large feeds?", "Virtualisation reduces DOM rendering work only; it does not reduce API JSON payload size or initial download time."]
  ],
  keys: [
    "First question the UX (search/pagination also shrink **network** payloads).",
    "Math: spacer `total * ROW`, `first = floor(scrollTop / ROW)`, **`translateY(start * ROW)`**.",
    "Always use **overscan**, **stable `item.id` keys**, and **`aria-setsize`/`aria-rowcount`**.",
    "Note trade-offs: breaks **`Ctrl+F`**, print, focus; use **`content-visibility`** for medium lists & **TanStack Virtual** for variable heights."
  ],
  moreKeys: [
    "Keep each row cheap too — 20 slow rows still drop frames.",
    "Watch browser max element height (~15M–33M px) on extreme datasets."
  ],
  rule: "Render only the viewport plus overscan — and name what virtualisation breaks before shipping it.",
  portal: {
    good: [
      "Spacer `total * ROW` + `first = floor(scrollTop / ROW)` + overscan + `translateY(start * ROW)`.",
      "Trade-offs: no network savings, breaks `Ctrl+F`/print; add `aria-setsize`, try `content-visibility: auto` for medium lists."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "rendering"],
      src: "const first = Math.floor(scrollTop / ROW_HEIGHT);\nconst start = Math.max(0, first - OVERSCAN);\nconst end = Math.min(items.length, first + visible + OVERSCAN);"
    }
  }
});
