registerGuide("inp-5000-filter-optimization", {
  id: "inp-5000-filter-optimization",
  track: "react",
  order: 24,
  level: "Hard",
  title: "Bring INP on a 5,000-product filter from 620 ms to under 200 ms",
  concepts: ["react", "performance", "inp", "concurrency"],
  goal: "You will be able to diagnose and cut a `620 ms` INP down to under `200 ms` (Good) on a 5,000-product filter — splitting the time into its 3 INP sub-parts (input delay, processing, and presentation delay), applying `useTransition`/`useDeferredValue`, pre-indexing search strings, and capping the committed DOM. The running example is a storefront filter at `acme-audio.example/catalog`.",
  verified: "2026-12-20",
  expects: "This is a flagship performance filter. A weak answer says 'just add a 300 ms debounce' — missing that debouncing only delays work and still blocks the main thread when the task runs or when a user clicks a filter pill. A strong candidate splits the 620 ms into input delay, processing duration, and presentation delay using DevTools or `web-vitals/attribution`, separates urgent input paint from deferred list rendering, and shrinks the committed DOM.",
  ask: [
    "Why does **debouncing alone** often FAIL to fix a `620 ms` INP on a 5,000-product filter?",
    "Break down the `620 ms` into **Input Delay**, **Processing Duration**, and **Presentation Delay**.",
    "How do **`useTransition` / `useDeferredValue`** keep typing snappy while filtering 5,000 items?",
    "What exact data-structure, React, and DOM changes drop the filter itself from `420 ms` to `< 30 ms`?"
  ],
  words: [
    ["INP (Interaction to Next Paint)", "Total ms from user tap/keystroke until the **next frame actually paints** on screen. Good: **`≤ 200 ms`**, Poor: **`> 500 ms`**."],
    ["Input delay", "Time from keypress/click until the event handler *even starts* running (blocked by prior long tasks or third-party scripts)."],
    ["Processing duration", "Time spent executing JS event handlers + React state updates + synchronous filter/sort work."],
    ["Presentation delay", "Time after JS finishes for the browser to run **Recalculate Style → Layout → Paint → Composite** (exploded by 5,000 DOM nodes)."],
    ["Why debounce ≠ INP fix", "Debounce delays *when* the filter fires — it still fires a **single 500 ms blocking task** on the main thread when the timer expires."],
    ["`useTransition` / `startTransition`", "Marks the expensive list re-render as **interruptible / low-priority**, letting the **urgent keystroke paint immediately** in `< 16 ms`."],
    ["`useDeferredValue(query)`", "Same concurrent priority trick when you only receive the fast value (no setter) — input updates instantly, heavy filtered list catches up right behind."],
    ["Pre-normalized search index", "Computing `searchText = (title + brand + tags).toLowerCase()` **once on load** instead of allocating 20,000 lowercase strings + regexes on every keystroke."],
    ["Long Animation Frames (LoAF)", "Chrome API (`PerformanceObserver` `'long-animation-frame'`) attributing exact slow **scripts + functions** blocking INP frames."],
    ["`scheduler.yield()` / chunking", "Breaking non-React heavy compute (> 50 ms) into small cooperative slices so the browser can paint user input between chunks."],
    ["DOM cap (virtualisation / paging)", "Slashes **Presentation Delay** from `220 ms` (layouting 5,000 cards) to **`< 8 ms`** (layouting 30 cards)."],
    ["Web Worker offload", "Running truly heavy fuzzy search/scoring/faceting off the main thread when pure JS compute exceeds ~50 ms (keep transfer cheap)."]
  ],
  like: [
    "A cashier typing your name while a giant stock-count blocks the counter",
    "This explains all 3 INP sub-parts AND why debounce alone fails.",
    [
      ["Input delay (`80 ms`)", "Cashier can't even touch the keyboard because a previous task is hogging the register."],
      ["Processing (`310 ms`)", "Re-reading & lowercasing **5,000 full product boxes** just to see if `'ip'` matches."],
      ["Presentation (`230 ms`)", "Rearranging **all 5,000 cardboard boxes on the shop floor** before letting you see the letter `'i'` appear in the search box."],
      ["The fix (`< 90 ms` INP)", "Show `'i'` immediately (`useTransition`), check a **pre-built index card**, and rearrange **only the 24 shelf boxes visible**."]
    ]
  ],
  flow: [
    "Trace `620 ms` in Chrome Performance / LoAF: **Input (80) + Processing (310) + Presentation (230)**",
    "**Cut Input Delay:** remove/defer competing long tasks (analytics, 3P scripts)",
    "**Cut Processing:** pre-normalize search index once + `useMemo` + optional **Worker** for fuzzy facets",
    "**Keep typing instant:** **`useTransition` / `useDeferredValue`** (urgent input paints first)",
    "**Cut Presentation:** **virtualise / paginate** so browser lays out **24 cards**, NOT 5,000."
  ],
  who: ["3 INP sub-parts", "debounce ≠ fix", "`useTransition`", "pre-built index", "DOM cap (`24`)"],
  read: "Attack **all 3 INP sub-parts** (`80 + 310 + 230 = 620 ms`): **urgent input paint via `useTransition`/`useDeferredValue`**, **pre-normalized search index**, and **virtualised/paged DOM** so layout drops from `230 ms` to `< 10 ms`.",
  explain: [
    "First, **bust the knee-jerk trap**: *'just debounce the filter by 300 ms.'* Debouncing lowers *how many times* the filter runs, **NOT how long each run blocks the main thread** — if a user clicks a category checkbox or pauses typing, that single 620 ms interaction **still blocks the browser and fails INP.**",
    "Always **measure & split the `620 ms`** using Chrome DevTools Performance or **`web-vitals/attribution` + LoAF**: e.g. **Input Delay `80 ms`** (prior background script holding the main thread) + **Processing Duration `310 ms`** (re-lowercasing/regexing 5,000 products + un-memoized React re-render) + **Presentation Delay `230 ms`** (browser laying out & painting 3,500 updated DOM cards).",
    "Now slash **every** slice systematically: **(1) Split urgent vs non-urgent state** with **`useTransition` / `useDeferredValue`** so the typed character/checkbox toggles on the very next frame (`< 20 ms`); **(2) Pre-normalize search text once on load** (or build a lightweight inverted token index / push heavy fuzzy scoring to a **Web Worker**); **(3) Cap the committed DOM** (row virtualisation or 48-card pagination + `contain: layout style paint`), cutting Presentation Delay from `230 ms` → **`< 10 ms`**; **(4) Defer non-critical 3P analytics** so Input Delay stays near `0 ms`."
  ],
  steps: [
    [
      "Profile first & split `620 ms` into its 3 sub-parts",
      "Record the exact filter interaction in **Chrome DevTools Performance** (with 4× CPU throttle) + inspect **`web-vitals/attribution`** (`inputDelay`, `processingDuration`, `presentationDelay`).",
      "Never optimize blind — if Presentation Delay is `400 ms` (DOM/CSS), speeding up JS `.filter()` saves almost nothing."
    ],
    [
      "Cut **Input Delay** (`80 ms → ~5 ms`)",
      "Inspect blocking tasks right *before* the click/keypress (often GTM/analytics, hydration leftovers, or continuous timers). Move non-urgent background work off peak interaction paths (`requestIdleCallback` / `setTimeout`).",
      "Keep event listeners fast and avoid heavy synchronous `useLayoutEffect`."
    ],
    [
      "Keep UI input instant with **`useTransition` / `useDeferredValue`**",
      "Keep `<input value={query} />` as an **urgent update**; wrap `setFilterQuery(next)` inside **`startTransition(() => ...)`** (or derive `deferredQuery = useDeferredValue(query)` inside a **`React.memo` list**).",
      "Critical subtlety: **`useDeferredValue` MUST wrap a `memo()`-ized heavy child**, otherwise the urgent parent keystroke STILL re-renders the heavy list synchronously."
    ],
    [
      "Cut **Processing Duration** (`310 ms → ~12 ms`)",
      "Pre-compute normalized lowercase strings, numeric price buckets, and facet `Set`s **once when the catalog loads** — zero `.toLowerCase()`, regex compilation, or deep cloning per keystroke.",
      "If doing complex fuzzy search/multi-facet ranking (> 50 ms), offload to a **Web Worker** or use **server-side search** (Algolia/Typesense/Postgres)."
    ],
    [
      "Cut **Presentation Delay** (`230 ms → ~8 ms`)",
      "Render only **24–48 visible cards** (pagination or row-based virtualisation) with fixed `aspect-ratio` and **`contain: layout style paint`**, so style/layout/paint work shrinks **100×**.",
      "Notice how Presentation Delay collapses the instant the DOM shrinks from 5,000 cards to 24."
    ],
    [
      "Verify in **both Lab (DevTools) & Field (p75 RUM)**",
      "Confirm throttled DevTools INP drops **`620 ms → < 120 ms`**, then monitor **p75 field INP** via `web-vitals/attribution` segmented by `/catalog` and mobile vs desktop for 1–2 weeks post-deploy.",
      "Your machine shows that the fix works. Only real visits show that it helped people."
    ]
  ],
  detail: {
    gives: "Real, measured reduction from Poor (`620 ms`) to Good (`< 120 ms` — huge margin under the `200 ms` bar) even on mid-range Android devices.",
    not: "**Debouncing alone** is **not** an INP fix — it hides typing calls while leaving every checkbox/click filter freeze completely untouched."
  },
  tables: [
    {
      at: 1,
      title: "Decomposing `620 ms` INP → `< 100 ms`",
      head: ["INP Sub-part", "Before", "Root cause", "Targeted fix", "After"],
      rows: [
        ["**Input delay**", "`80 ms`", "3P scripts / long tasks blocking main thread", "Defer 3P, break long tasks", "**`~10 ms`**"],
        ["**Processing**", "`310 ms`", "Re-normalizing 5k items + sync render", "Pre-built index + **`startTransition`**", "**`~18 ms`**"],
        ["**Presentation**", "`230 ms`", "Layout/paint of 3,500+ DOM cards", "Virtualise/page to **24–36 cards** + `contain`", "**`~12 ms`**"],
        ["**Total INP**", "**`620 ms` (Poor)**", "All 3 combined", "End-to-end budget", "**`~40–90 ms` (Good)**"]
      ],
      note: "Don't forget: **`useTransition` / `useDeferredValue`** lets the browser paint the keypress right away (first frame), while the smaller DOM keeps the *second* frame fast too."
    }
  ],
  more: {
    4: {
      how: "Benchmark pre-normalized substring matching vs repeated lowercasing across 5,000 products in Node JS:",
      lang: "js",
      code: "const products = Array.from({ length: 5000 }, (_, i) => ({\n  id: i,\n  title: `Wireless Headphones Model ${i}`,\n  brand: 'AcmeAudio',\n  tags: ['bluetooth', 'audio', 'usb-c']\n}));\n// Pre-compute ONCE on load:\nconst index = products.map((p) => ({ ...p, searchKey: `${p.title} ${p.brand} ${p.tags.join(' ')}`.toLowerCase() }));\nconst q = 'model 499';\nconst hits = index.filter((p) => p.searchKey.includes(q));\nconsole.log('Hits:', hits.length, '| Sample:', hits[0].title);",
      out: "Hits: 11 | Sample: Wireless Headphones Model 499",
      see: "One flat `.includes()` scan over pre-normalized `searchKey` — **zero** regex allocation, **zero** per-keystroke `.toLowerCase()` or `.join()`."
    }
  },
  staff: [
    "**Under the hood: `useDeferredValue` does nothing without `React.memo`.** If the heavy `<ProductGrid />` on `acme-audio.example/catalog` is not wrapped in `React.memo`, typing updates the parent and re-renders the entire grid synchronously anyway — zero INP gain.",
    "**Trade-off: transitions keep input responsive, not compute faster.** Wrapping `setSelectedBrands(...)` in `startTransition` lets the checkbox paint on frame 1, but a slow filter still delays results. You still need a pre-normalized index and smaller DOM.",
    "**Long Animation Frames (`LoAF`) in RUM:** modern Chromium reports exact blocking script URLs and function names — wire it into your `web-vitals` beacon to catch regressions after deploys.",
    "**Failure mode: client-side search ceiling.** Once catalogs exceed roughly 5k–10k items, downloading and indexing records on mid-range phones trades memory and startup cost for instant local filtering; move to server-side search (Typesense, Algolia, or Postgres)."
  ],
  deeper: {
    titles: [
      "Why `useDeferredValue` does NOTHING without `React.memo` on the list",
      "Using Long Animation Frames (LoAF) to pinpoint slow scripts",
      "Why debouncing alone fails on checkbox & click filters",
      "Server-side search vs Web Worker fuzzy search"
    ],
    next: ["catalog-5000-dom-gpu-heap", "core-web-vitals-lcp-inp-cls", "react-profiler-slow-device-list"]
  },
  practice: {
    title: "INP triage order (never skip step 1)",
    after: 1,
    points: [
      ["1. Measure sub-parts", "`inputDelay` + `processingDuration` + `presentationDelay` (4× CPU throttle)."],
      ["2. Shrink DOM first", "Virtualise/paginate to ~24–48 cards -> crushes Presentation Delay."],
      ["3. Split priority + index", "`useTransition`/`useDeferredValue` (+ `memo`) + pre-normalized search key."]
    ]
  },
  senior: {
    layers: {
      title: "620 ms → < 200 ms INP playbook",
      head: ["Phase", "Action"],
      rows: [
        ["Diagnose", "Chrome Performance + `web-vitals/attribution` + LoAF (`input` + `processing` + `presentation`)"],
        ["Input delay", "Defer non-critical 3P/analytics scripts; eliminate main-thread stalls"],
        ["Processing", "Pre-normalize `searchKey` once + **`useTransition` / `useDeferredValue` (+ `memo`!)** / Worker"],
        ["Presentation", "Virtualise or paginate to **24–36 cards** + `contain: layout style paint`"],
        ["Verify", "4× CPU throttle lab test + **p75 field INP** per route/device"]
      ],
      note: "Always explicitly reject **'just debounce it'** as a standalone answer — it misses single-click filters and still blocks on fire."
    },
    groups: [
      [
        "Non-obvious React trap",
        [
          ["Forgetting `React.memo` with `useDeferredValue`", "`useDeferredValue` only skips synchronous re-rendering of the heavy child if that child is wrapped in **`React.memo`**."]
        ]
      ]
    ],
    measure: [
      "**KPI:** p75 mobile field INP drops **`620 ms → < 200 ms`** (target `< 120 ms` for headroom across slow Android phones)."
    ],
    code: {
      lang: "js",
      src: "const before = 80 + 310 + 230, after = 10 + 18 + 12;\nconsole.log('Before:', before + 'ms (POOR) | After:', after + 'ms (GOOD)');",
      see: "`Before: 620ms (POOR) | After: 40ms (GOOD)` — breaking down every sub-part drives real engineering fixes."
    },
    add: "Senior/Staff engineers **decompose `620 ms` into all 3 INP sub-parts**, explicitly explain **why debounce alone fails**, remember **`React.memo` is required with `useDeferredValue`**, use **pre-normalized indexing / Web Workers / server search**, cap **committed DOM**, and confirm via **LoAF + p75 mobile field RUM**."
  },
  sources: [
    ["web.dev: Optimize Interaction to Next Paint (INP)", "https://web.dev/articles/optimize-inp"],
    ["React Docs: `useDeferredValue` (Keeping UI Responsive)", "https://react.dev/reference/react/useDeferredValue"],
    ["React Docs: `useTransition`", "https://react.dev/reference/react/useTransition"]
  ],
  code: `import { memo, useDeferredValue, useMemo, useState, useTransition } from 'react';

// MUST wrap in React.memo so urgent keystrokes skip re-rendering the list synchronously!
const FilteredGrid = memo(function FilteredGrid({ index, query, category }) {
  // Fast scan against pre-normalized searchKey (zero .toLowerCase() per keystroke!)
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return index.filter(
      (p) => (!category || p.category === category) && (!q || p.searchKey.includes(q))
    );
  }, [index, query, category]);

  // Cap Presentation Delay: render ONLY first page / virtual slice (NOT 5,000 cards!)
  const visible = matches.slice(0, 36);

  return (
    <div style={{ contain: 'layout style paint' }}>
      <p>{matches.length} results</p>
      <div className="grid">
        {visible.map((p) => (
          <article key={p.id}>{p.title}</article>
        ))}
      </div>
    </div>
  );
});

export function CatalogFilter({ rawProducts }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [isPending, startTransition] = useTransition();

  // Pre-normalize ONCE when catalog loads!
  const searchIndex = useMemo(
    () =>
      rawProducts.map((p) => ({
        ...p,
        searchKey: \`\${p.title} \${p.brand} \${p.tags.join(' ')}\`.toLowerCase(),
      })),
    [rawProducts]
  );

  // Urgent input updates immediately; heavy list trails via concurrent render!
  const deferredQuery = useDeferredValue(query);

  return (
    <section>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search 5,000 products..."
      />
      <button
        onClick={() => startTransition(() => setCategory('audio'))}
        aria-busy={isPending}
      >
        Audio only
      </button>
      <div style={{ opacity: query !== deferredQuery || isPending ? 0.75 : 1 }}>
        <FilteredGrid index={searchIndex} query={deferredQuery} category={category} />
      </div>
    </section>
  );
}`,
  walk: [
    "Pre-normalizes **`searchKey`** once via `useMemo` — eliminating thousands of `.toLowerCase()` + `.join()` allocations on every keystroke.",
    "`useDeferredValue(query)` + **`memo(FilteredGrid)`** paints the typed character **immediately** while filtering trails concurrently (interruptible if user types again).",
    "`startTransition(() => setCategory('audio'))` makes category checkbox/button clicks equally instant.",
    "Slicing/virtualising to **36 cards** + `contain: 'layout style paint'` collapses **Presentation Delay** from `230 ms` to `< 12 ms`."
  ],
  blocks: {
    main: ["jsx", "INP-optimized 5,000-product filter"],
    intro: "Remember the tiny **`web-vitals/attribution`** snippet to confirm which INP sub-part dominates in production:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Inspect exact INP sub-parts in RUM",
        src: "import { onINP } from 'web-vitals/attribution';\nonINP(({ value, attribution }) => {\n  console.log({\n    inp: value,\n    inputDelay: attribution.inputDelay,\n    processing: attribution.processingDuration,\n    presentation: attribution.presentationDelay,\n    target: attribution.interactionTarget,\n  });\n});",
        notes: [
          "Tells you immediately whether to cut **3P scripts** (`inputDelay`), **JS work** (`processing`), or **DOM/CSS** (`presentation`)."
        ]
      }
    ]
  },
  demo: {
    read: "Before toggling any control, predict which single fix brings `acme-audio.example/catalog` below `500 ms` first, and which combination gets it under `200 ms`.",
    controls: [
      { id: "hasCap", label: "DOM virtualised/paged to 36? (1=yes, 0=5,000 cards)", min: 0, max: 1, value: 0 },
      { id: "hasIndex", label: "Pre-normalized index + Transition? (1=yes, 0=sync raw)", min: 0, max: 1, value: 0 },
      { id: "clean3p", label: "Deferred 3P long tasks? (1=yes, 0=blocking)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const input = v.clean3p ? 10 : 80;
      const proc = v.hasIndex ? 18 : 310;
      const pres = v.hasCap ? 12 : 230;
      const total = input + proc + pres;
      const status = total <= 200 ? "<b class='is-good'>GOOD (≤ 200 ms)</b>" : total <= 500 ? "<b class='is-warn'>NEEDS WORK</b>" : "<b class='is-bad'>POOR (> 500 ms)</b>";
      return `Input: <b>${input}ms</b> + Processing: <b>${proc}ms</b> + Presentation: <b>${pres}ms</b><br>Total INP: <b>${total} ms</b> — ${status}`;
    }
  },
  exercises: [
    [
      "Why isn't `debounce(300)` enough to fix `620 ms` INP?",
      "A candidate says *'Add a 300 ms debounce and ship it'*. Explain both flaws.",
      "What happens when the debounce timer fires (and on checkbox clicks)?",
      "1. When the timer fires, the **same blocking 500+ ms task still freezes the main thread** (poor INP). 2. Clicking a **checkbox/filter pill** isn't debounced and still freezes immediately."
    ],
    [
      "Why did `useDeferredValue(query)` produce ZERO improvement?",
      "A dev added `const d = useDeferredValue(query);` and passed `d` to `<ProductList query={d} />` — still lags. What single wrapper is missing?",
      "What happens when the parent re-renders on keystroke?",
      "**`React.memo` on `<ProductList />`.** Without `memo`, the urgent keystroke re-renders `<ProductList />` synchronously anyway."
    ],
    [
      "Presentation Delay is `350 ms`, Processing is `20 ms`. Fix?",
      "Which optimization matters most when Presentation Delay dominates?",
      "What runs during Presentation Delay?",
      "Style, Layout, Paint. **Shrink the committed DOM** (virtualisation / pagination to 24–48 cards) and add `contain: layout style paint` — speeding up `.filter()` JS barely moves the needle."
    ]
  ],
  myths: [
    ["Debouncing a filter input fixes a `620 ms` INP by itself.", "Debounce delays when work starts; it does **not** shorten the blocking frame once it runs (and doesn't help click filters)."],
    ["`useDeferredValue` automatically skips child re-renders without `React.memo`.", "False — the heavy child **must** be wrapped in `React.memo`."],
    ["INP only measures JavaScript event handler duration.", "INP = **Input delay + Processing + Presentation delay** (layout/paint often dominates)."],
    ["Running `useTransition` makes the filter computation itself faster.", "It doesn't speed up the loop — it **splits urgent paint** from **interruptible background work** (still optimize the index + DOM)."],
    ["If Lab INP is 140 ms on an M3 MacBook, users are fine.", "Real mid-range Android devices are **4–6× slower** — verify under 4× CPU throttle AND check **p75 field INP**."]
  ],
  mistakes: [
    "Shipping only `debounce(300)` without fixing the blocking render or DOM size.",
    "Using `useDeferredValue` without wrapping the heavy list in `React.memo`.",
    "Ignoring **Presentation Delay** (still committing 5,000 DOM nodes).",
    "Measuring INP on an unthrottled desktop laptop instead of 4× throttle + p75 RUM."
  ],
  say: "Debouncing alone does not fix a 620 ms INP on `acme-audio.example/catalog`: when the timer fires — or when a user clicks a category pill — the same blocking work still freezes the frame. I split the 620 ms with DevTools (4× CPU throttle) and `web-vitals/attribution` into input delay, processing, and presentation delay. Then I defer competing third-party scripts, pre-normalize a search index once on load, keep input urgent with `useTransition` or `useDeferredValue` plus `React.memo` on the list, and virtualise or paginate down to 36 cards so layout stays tiny. Finally I confirm against p75 mobile field INP.",
  follow: [
    "One subtle trap I always double-check is wrapping the heavy list in React.memo when using useDeferredValue — otherwise the urgent keystroke still re-renders the entire list synchronously and delivers zero gain.",
    ["Difference between `useTransition` and `useDeferredValue`?", "`useTransition` wraps a **state setter** (`startTransition(() => setCategory(...))`); `useDeferredValue` wraps a **received value** (great when you don't own the setter)."],
    ["Why check `Presentation Delay` separately from `Processing`?", "If `Presentation` is 230+ ms, the browser is choking on layout/paint of too many DOM nodes — speeding up JS `.filter()` won't fix it."],
    ["What browser API helps identify the exact slow script blocking INP in production?", "**Long Animation Frames (LoAF)**."],
    ["When should you move filtering from client JS to a backend search engine?", "When catalog size, multi-facet scoring, or mobile payload size pushes client download + filter past ~50 ms or bloated megabytes."]
  ],
  check: [
    ["Why does `debounce(300)` alone fail to bring `acme-audio.example/catalog` INP under `200 ms`?", "It only delays when filtering starts; the same blocking task still freezes the frame on fire and does nothing for single-click filter pills."],
    ["What breaks if you pass `useDeferredValue(query)` into `<ProductGrid />` without wrapping the grid in `React.memo`?", "The urgent keystroke still re-renders `<ProductGrid />` synchronously on every keypress, cancelling the priority benefit."]
  ],
  quiz: [
    ["If `acme-audio.example/catalog` has `20 ms` processing and `340 ms` presentation delay, which fix should you ship first?", "Shrink the committed DOM (virtualisation or pagination to 24–48 cards) with CSS containment — faster JS `.filter()` barely touches presentation delay."],
    ["When should you choose `useTransition` over `useDeferredValue`?", "Use `useTransition` when you own the state setter (like category pill clicks); use `useDeferredValue` when you only receive a fast value from props or another hook."],
    ["How would you debug an INP regression where field p75 spikes only after a marketing deploy?", "Check `web-vitals/attribution` `inputDelay` and Long Animation Frames (LoAF) to identify the third-party script blocking the main thread before handlers even start."],
    ["When is client-side filtering the wrong trade-off for a product catalog?", "Once payload size or multi-facet scoring stalls mobile startup or search past ~50 ms, move filtering and ranking to a backend search API."]
  ],
  keys: [
    "Split `620 ms` into **Input + Processing + Presentation** via Chrome Performance / LoAF.",
    "**Debounce alone fails** — the single blocking task still freezes frames.",
    "Use **`useTransition` / `useDeferredValue` (+ `React.memo`)** + **pre-normalized `searchKey`**.",
    "Shrink DOM (**24–36 cards** + `contain`) to crush **Presentation Delay**; verify **p75 mobile RUM**."
  ],
  moreKeys: [
    "Check `useDeferredValue` + `React.memo` together — missing `memo` cancels the win.",
    "Offload heavy fuzzy/faceted search to a Web Worker or server search API."
  ],
  rule: "Decompose all three INP slices, paint the input first, pre-index the data, and shrink the DOM.",
  portal: {
    good: [
      "Split INP: Input + Processing + Presentation (debounce alone doesn't fix blocking work).",
      "Fix with `useTransition`/`useDeferredValue` (+ `React.memo`!), pre-normalized `searchKey`, and capped DOM."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "performance", "inp"],
      src: "const deferredQuery = useDeferredValue(query);\n<MemoFilteredGrid index={searchIndex} query={deferredQuery} />"
    }
  }
});
