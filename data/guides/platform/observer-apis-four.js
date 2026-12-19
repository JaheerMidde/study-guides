registerGuide("observer-apis-four", {
  id: "observer-apis-four",
  track: "platform",
  order: 2,
  level: "Medium",
  title: "The Observer APIs: Intersection, Resize, Mutation and Performance observers",
  concepts: ["browser-apis", "performance", "dom", "observability"],
  goal: "You will be able to pick cleanly among all **4 modern Browser Observer APIs** — **`IntersectionObserver`, `ResizeObserver`, `MutationObserver`, and `PerformanceObserver`** — mastering each one's **superpower, classic pitfall (like `ResizeObserver loop limit` & `buffered: true`!), and cleanup discipline**!",
  expects: "Very common intermediate browser-APIs question! Interviewers check that you **don't mix them up**, know **`ResizeObserver` beats `window.resize` (sidebar collapses without window resizing!)**, know **`PerformanceObserver` needs `buffered: true`**, know **`MutationObserver` can infinite-loop if mutating what you watch**, and **prefer CSS/React before `MutationObserver`!**",
  ask: [
    "Compare **`IntersectionObserver`**, **`ResizeObserver`**, **`MutationObserver`**, and **`PerformanceObserver`**.",
    "Why is **`ResizeObserver`** better than `window.addEventListener('resize')`?",
    "What **classic gotcha** bites devs with each observer?"
  ],
  words: [
    ["`IntersectionObserver`", "Watches **element visibility** inside viewport or scroll container (`root`, `rootMargin`, `threshold`)."],
    ["`ResizeObserver`", "Watches **element box-size changes** — even when the **window never resized** (sidebar collapse, dynamic text, split pane!)!"],
    ["`MutationObserver`", "Watches **DOM tree changes** (added/removed nodes, attributes, text) — **microtask batched**, great for 3rd-party DOM / extensions."],
    ["`PerformanceObserver`", "Watches **browser performance entries** (`largest-contentful-paint`, `event` INP, `layout-shift` CLS, **`long-animation-frame`**)!"],
    ["`buffered: true`", "Crucial **`PerformanceObserver`** option returning **past entries recorded before your script loaded** (otherwise you miss LCP!)!"],
    ["`ResizeObserver` loop warning", "Mutating an element's size **synchronously inside its own `ResizeObserver` callback** triggers a resize loop error — wrap/defer or clamp!"],
    ["`contentBoxSize` vs `borderBoxSize`", "Modern `ResizeObserverEntry` properties giving exact box dimensions (`inlineSize`/`blockSize`) **without calling `getBoundingClientRect()`**!"],
    ["`MutationObserver` feedback loop", "Modifying the exact attribute/child you're observing fires your callback endlessly — guard before writing or disconnect briefly!"],
    ["`takeRecords()`", "Flushes pending queued observer records synchronously right before calling `disconnect()`."],
    ["Container Queries (CSS > JS)", "When you only want **CSS styling** to adapt to element width, **CSS `@container`** beats `ResizeObserver` with **0 JS**!"],
    ["`subtree: true` cost", "Watching `MutationObserver` on `document.body` with `subtree: true` + `attributes: true` fires **thousands of times** — scope tightly!"],
    ["Shared `disconnect()` rule", "All 4 observers hold references until **`observer.disconnect()`** is called — **always clean up on unmount!**"]
  ],
  like: [
    "Four specialized smart sensors in a modern building",
    "Never use a smoke alarm to measure room width!",
    [
      ["`IntersectionObserver`", "A **motion sensor** — did someone enter the room (**viewport**)?"],
      ["`ResizeObserver`", "A **tape-measure sensor** — did a wall/panel expand or shrink (**even if the building didn't**)?"],
      ["`MutationObserver`", "A **furniture-camera** — did someone add/remove a chair or swap a label (**DOM change**)?"],
      ["`PerformanceObserver`", "A **stopwatch logger** — how fast did the doors open & lights turn on (**Web Vitals / LoAF**)?"]
    ]
  ],
  flow: [
    "**Element enters/exits screen?** → **`IntersectionObserver`** (infinite scroll, lazy triggers, pause off-screen video)",
    "**Element width/height changed?** → **CSS `@container` first!** Need JS (charts/canvas/virtualizer)? → **`ResizeObserver`**",
    "**External DOM mutated outside React?** → **`MutationObserver`** (scope tightly — never blind `document.body`!)",
    "**Measure CWV / slow scripts / resources?** → **`PerformanceObserver`** (+ **`buffered: true`**!)",
    "**Always:** clean up via **`observer.disconnect()`** on unmount!"
  ],
  who: ["Intersection (view)", "Resize (box size)", "Mutation (DOM)", "Performance (`buffered`)", "Always `disconnect()`"],
  read: "**Pick the exact right sensor** — use **CSS `@container`** before `ResizeObserver`, keep **`MutationObserver` scoped**, pass **`buffered: true`** to `PerformanceObserver`, and **always `disconnect()`**!",
  explain: [
    "Browsers ship **4 purpose-built Observer APIs** so you can stop polling, stop thrashing layout, and stop monkey-patching global events! Every single one shares the **same clean lifecycle** (`new XObserver(cb)` → `observe(target, opts)` → `disconnect()`), yet each watches a totally different signal.",
    "**`IntersectionObserver`** watches *visibility* (lazy load, video pause, infinite scroll). **`ResizeObserver`** watches *an element's own box size* — crushing `window.resize`, which completely misses sidebar collapses, split panes, or font loads! (Remember: if you only need **CSS layout changes**, **CSS `@container` queries** replace `ResizeObserver` at **0 JS**; save `ResizeObserver` for JS work like resizing `<canvas>`/`ECharts` or caching virtual-list row heights!)",
    "**`MutationObserver`** watches *DOM tree edits* (attributes, childList, text) — great for browser extensions, rich-text editors, or observing third-party widgets you don't control, **rarely needed inside pure React** (just use state!). Watch out for infinite loops and broad `document.body` `subtree: true`. Finally, **`PerformanceObserver`** streams **LCP, INP (`event`), CLS (`layout-shift`), resources, and LoAF** — **always pass `buffered: true`** so you don't miss entries fired *before* your analytics bundle loaded!"
  ],
  steps: [
    [
      "Use **`IntersectionObserver`** for viewport/container visibility",
      "Infinite scroll sentinel (`rootMargin`), pausing off-screen videos, reveal animations, viewability timers.",
      "Async & zero layout thrash vs `scroll` listeners."
    ],
    [
      "Use **CSS `@container`** first, **`ResizeObserver`** for JS sizing",
      "Resize `<canvas>`, SVG charts, virtual-list row heights, or text truncation indicators; read `entry.contentBoxSize` (no `getBoundingClientRect`!).",
      "Catches sidebar toggles, split panes & flex resizes that **`window.resize` completely misses**!"
    ],
    [
      "Avoid **`ResizeObserver` feedback loops**",
      "Never unconditionally change the observed element's size inside its own callback — guard with a tolerance delta or defer via `requestAnimationFrame`.",
      "Stops Chrome's noisy `ResizeObserver loop completed with undelivered notifications` errors!"
    ],
    [
      "Use **`MutationObserver`** sparingly & **tightly scoped**",
      "Only when observing DOM you **don't own** (third-party embeds, browser extensions, `<html dir/class>` theme watcher). Restrict `childList`/`attributeFilter`.",
      "Avoids heavy microtask churn and infinite self-mutation loops."
    ],
    [
      "Use **`PerformanceObserver`** with **`buffered: true`**",
      "Subscribe to `'largest-contentful-paint'`, `'layout-shift'`, `'event'`, `'resource'`, `'long-animation-frame'` — **check `supportedEntryTypes` first**!",
      "Without **`buffered: true`**, you completely miss LCP/FCP entries that occurred before your script loaded!"
    ],
    [
      "Always call **`observer.disconnect()`** on cleanup",
      "Use `takeRecords()` first only if you must flush final pending events before teardown.",
      "Stops memory leaks and stale callbacks inside SPA route transitions."
    ]
  ],
  detail: {
    gives: "Exact, low-overhead reactivity to visibility, element size, external DOM edits, and real-user performance metrics.",
    not: "`MutationObserver` shouldn't replace React state, and `ResizeObserver` shouldn't replace CSS `@container` queries!"
  },
  tables: [
    {
      at: 4,
      title: "The 4 Browser Observer APIs side by side",
      head: ["API", "Watches", "Best real-world use", "Top gotcha"],
      rows: [
        ["**`IntersectionObserver`**", "Element ↔ viewport overlap", "Infinite scroll, video pause", "`threshold: 1` fails on tall boxes"],
        ["**`ResizeObserver`**", "Element **box dimensions**", "Charts, `<canvas>`, virtualizer", "Resizing self inside callback loop!"],
        ["**`MutationObserver`**", "DOM nodes / attributes / text", "3rd-party DOM, extensions, `<html>` theme", "Infinite loop / broad `subtree: true`"],
        ["**`PerformanceObserver`**", "CWV, resources, LoAF", "RUM telemetry (**LCP/CLS/INP**)", "Forgetting **`buffered: true`**!"]
      ],
      note: "For pure **CSS responsive components**, **`@container` queries** replace `ResizeObserver` with zero JS!"
    }
  ],
  more: {
    5: {
      how: "Press F12 (Inspect → Console) and inspect **which `PerformanceObserver` entry types** your browser supports:",
      lang: "js",
      code: "console.log('LCP:', PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint'));\nconsole.log('LoAF:', PerformanceObserver.supportedEntryTypes.includes('long-animation-frame'));\nconsole.log('CLS:', PerformanceObserver.supportedEntryTypes.includes('layout-shift'));",
      see: "Always check **`supportedEntryTypes`** before `.observe({ type })` so older browsers never throw a `TypeError`!",
      trade: "Remember **`buffered: true`** for `type`-based calls (note: `entryTypes: [...]` multi-type syntax doesn't support `buffered: true`!)."
    }
  },
  staff: [
    "**`buffered: true` syntax trap in `PerformanceObserver`!** Passing `{ entryTypes: ['largest-contentful-paint'], buffered: true }` **ignores `buffered`!** You **must** pass singular **`{ type: 'largest-contentful-paint', buffered: true }`**!",
    "**Don't build raw Web Vitals math from scratch in prod** — use Google's tiny **`web-vitals` (`~2 KB`)** library on top of `PerformanceObserver` (handles bfcache, hidden tabs, `final` LCP, and INP edge cases!).",
    "**`ResizeObserver` micro-detail:** read **`entry.contentBoxSize[0].inlineSize`** (writing-mode aware!) instead of forcing layout with `getBoundingClientRect()`!",
    "**`MutationObserver` fires as a *microtask*** — rapid DOM bursts batch automatically, yet watching `attributes: true` with no **`attributeFilter`** still hurts heavy editors unless filtered strictly!"
  ],
  deeper: {
    titles: [
      "`ResizeObserver` vs `window.resize` vs **CSS `@container`**",
      "**`PerformanceObserver`**: singular **`{ type, buffered: true }`** trap!",
      "**`MutationObserver`** microtask batching & `attributeFilter` scoping",
      "Avoiding **`ResizeObserver` loop errors** & self-mutation loops"
    ],
    next: ["intersection", "web-workers-offscreencanvas", "mfe-observability-team-attribution"]
  },
  practice: {
    title: "Fast observer selector",
    after: 1,
    points: [
      ["Visibility / box size", "**`IntersectionObserver`** (scroll) | **`@container` → `ResizeObserver`** (box)."],
      ["External DOM change", "**`MutationObserver`** (tightly scoped + `attributeFilter`)."],
      ["Web Vitals / LoAF", "**`PerformanceObserver`** with **`{ type, buffered: true }`**!"]
    ]
  },
  senior: {
    layers: {
      title: "Observer gotchas interviewers love",
      head: ["Observer", "One-line gotcha to mention"],
      rows: [
        ["`IntersectionObserver`", "Fires **once on `observe()`**; `threshold: 1` fails tall elements"],
        ["`ResizeObserver`", "Mutating self size triggers **loop error**; use `@container` for pure CSS"],
        ["`MutationObserver`", "Runs as **microtask**; filter with **`attributeFilter`** & avoid broad `subtree`"],
        ["`PerformanceObserver`", "Use **`{ type, buffered: true }`** (NOT `entryTypes`!) or miss early LCP"]
      ],
      note: "All 4 require **`observer.disconnect()`** on unmount to prevent memory leaks!"
    },
    groups: [
      [
        "Non-obvious API quirk",
        [
          ["`entryTypes` vs `type` in `PerformanceObserver`", "`observe({ entryTypes: [...], buffered: true })` **silently fails/ignores `buffered`** — always use singular **`{ type: '...', buffered: true }`**!"]
        ]
      ]
    ],
    measure: [
      "**Real-world stack:** use **`web-vitals` (~2 KB)** instead of hand-rolling LCP/INP/CLS math over `PerformanceObserver`."
    ],
    code: {
      lang: "js",
      src: "const po = new PerformanceObserver(list => {\n  const last = list.getEntries().at(-1);\n  console.log('LCP candidate:', last?.startTime);\n});\npo.observe({ type: 'largest-contentful-paint', buffered: true });",
      see: "Singular **`type` + `buffered: true`** captures LCP even when your script loads late!"
    },
    add: "Senior engineers **pick the exact observer cleanly**, prefer **CSS `@container` over `ResizeObserver`** and **React state over `MutationObserver`**, catch **`{ type, buffered: true }` vs `entryTypes`**, **`ResizeObserver` loop warnings**, **`attributeFilter` scoping**, and **`web-vitals` > DIY CWV math**."
  },
  sources: [
    ["MDN: Resize Observer API", "https://developer.mozilla.org/en-US/docs/Web/API/Resize_Observer_API"],
    ["MDN: MutationObserver API", "https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver"],
    ["MDN: PerformanceObserver (`buffered`)", "https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver/observe"]
  ],
  code: `// Simple helper picking the right Observer API (or zero-JS CSS!)
function pickObserver(need) {
  switch (need) {
    case "in-viewport": return "IntersectionObserver";
    case "css-width-style": return "CSS @container query (0 JS!)";
    case "canvas-resize": return "ResizeObserver";
    case "external-dom": return "MutationObserver (scoped + attributeFilter)";
    case "cwv-metrics": return "PerformanceObserver ({ type, buffered: true })";
    default: return "React state / native event";
  }
}

console.log(pickObserver("css-width-style"));
console.log(pickObserver("canvas-resize"));
console.log(pickObserver("cwv-metrics"));`,
  walk: [
    "Reaches for **CSS `@container`** before `ResizeObserver` whenever pure CSS styling is all you need.",
    "Reserves **`MutationObserver`** strictly for external DOM you don't own (3rd-party widgets, extensions, `<html>` attributes).",
    "Passes singular **`{ type, buffered: true }`** to `PerformanceObserver` so early LCP/FCP entries aren't missed.",
    "Always clean up every observer with **`disconnect()`** on unmount!"
  ],
  blocks: {
    main: ["js", "Choosing the right Observer API (or CSS!)"],
    intro: "Compare the **exact `MutationObserver` safe scoping** vs dangerous global watching:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Scoped MutationObserver (microtask-batched, zero wasted churn)",
        src: "const opts = { attributes: true, attributeFilter: ['dir', 'class'], childList: false, subtree: false };\n// Watch <html> theme/RTL flips cleanly instead of ALL attributes on document.body!\nconsole.log('filters:', opts.attributeFilter.join(', '));",
        out: "filters: dir, class",
        notes: [
          "Adding **`attributeFilter`** prevents firing on every unrelated inline `style` or `data-*` update!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "task", label: "Use case (0=lazy scroll, 1=chart resize, 2=3rd-party DOM, 3=LCP/INP)", min: 0, max: 3, value: 3 }
    ],
    run: v => {
      if (v.task === 0) return "<b style='color:#4ade80'>IntersectionObserver:</b> Async visibility + <code>rootMargin</code> prefetch (use native <code>loading='lazy'</code> for plain imgs!).";
      if (v.task === 1) return "<b style='color:#60a5fa'>ResizeObserver</b> (or <b>CSS <code>@container</code></b> if pure styling!): catches sidebar/flex resizes missed by <code>window.resize</code>!";
      if (v.task === 2) return "<b style='color:#fbbf24'>MutationObserver:</b> Scope tightly w/ <code>attributeFilter</code> — guard against self-mutation loops!";
      return "<b style='color:#a78bfa'>PerformanceObserver:</b> Use <code>{ type, buffered: true }</code> + check <code>supportedEntryTypes</code> (prefer <code>web-vitals</code> lib!).";
    }
  },
  exercises: [
    [
      "A sidebar collapses, giving a Recharts chart `+300px` extra width — yet **`window.addEventListener('resize')`** never fires. Why?",
      "Did the browser window change size?",
      "Element vs window!",
      "`window.resize` only fires when the **viewport** resizes — **use `ResizeObserver`** (or CSS **`@container`** for pure styles)!"
    ],
    [
      "Your `PerformanceObserver` reports **zero LCP entries** in production even though Lighthouse shows `LCP = 2.1s`. What option is missing?",
      "Did LCP happen *before* your JS ran?",
      "`buffered: true`!",
      "Missing **`{ type: 'largest-contentful-paint', buffered: true }`** — note you **must** use singular `type`, NOT `entryTypes: [...]`!"
    ],
    [
      "Why shouldn't you use **`MutationObserver`** to react to state changes inside your own React component?",
      "Do you already own that state?",
      "Anti-pattern.",
      "React state/props/effects are far cleaner and faster — save **`MutationObserver`** strictly for **external DOM you don't control**!"
    ]
  ],
  myths: [
    ["`window.resize` catches every element resizing on the page.", "False — misses **sidebar toggles, split panes, font swaps, dynamic text**! Use **`ResizeObserver`**."],
    ["`observe({ entryTypes: ['layout-shift'], buffered: true })` buffers past entries.", "False — **`buffered` requires singular `{ type: 'layout-shift', buffered: true }`**!"],
    ["Use `ResizeObserver` even for simple responsive card CSS.", "False — **CSS `@container` queries** handle responsive card styling with **zero JS**!"],
    ["`MutationObserver` is great for syncing two React components.", "False — use React state/props/context! Save `MutationObserver` for **DOM outside React**."],
    ["Observers clean themselves up automatically when components unmount.", "False — always call **`observer.disconnect()`** to avoid memory leaks!"]
  ],
  mistakes: [
    "Writing `buffered: true` alongside `entryTypes: [...]` in `PerformanceObserver`.",
    "Mutating an element's size unconditionally inside its own `ResizeObserver` callback.",
    "Attaching `MutationObserver` to `document.body` with `subtree: true, attributes: true` and no `attributeFilter`.",
    "Forgetting `observer.disconnect()` in React `useEffect` cleanup."
  ],
  say: "The browser provides four specialized Observer APIs, all sharing the same observe-and-disconnect lifecycle. IntersectionObserver watches element visibility relative to the viewport or a scroll container, beating scroll listeners for infinite scroll, video pausing, and one-shot triggers. ResizeObserver watches an element's own box dimensions — catching sidebar collapses and split-pane drags that window.resize misses — though for pure CSS styling I reach for CSS container queries first, and guard against self-resizing loops. MutationObserver watches DOM node or attribute edits as batched microtasks, which I rarely need inside React and scope tightly with attributeFilter for third-party DOM or theme attributes. Finally, PerformanceObserver streams Web Vitals like LCP, CLS, INP, and Long Animation Frames — always checking supportedEntryTypes and passing singular type with buffered: true so I never miss entries recorded before my script ran. I clean up all four with disconnect() on unmount.",
  follow: [
    "For shipping Core Web Vitals telemetry in production, I prefer Google's tiny web-vitals library layered over PerformanceObserver so bfcache, tab-hiding, and final LCP edge cases are handled accurately.",
    ["Difference between **`entryTypes`** and **`type`** in `PerformanceObserver.observe()`?", "`type` accepts **one** entry type **and supports `buffered: true`**; `entryTypes` accepts an array **but does NOT support `buffered`**!"],
    ["What triggers the **`ResizeObserver loop completed with undelivered notifications`** error?", "Resizing an observed element **inside its own callback** so layout can't settle in one animation frame! Guard deltas or defer updates."],
    ["When does **`CSS @container`** beat **`ResizeObserver`**?", "Whenever you only need **layout/style changes** based on parent width — zero JS, zero layout thrash, zero flicker!"],
    ["What does **`takeRecords()`** do before `disconnect()`?", "Synchronously returns any **pending unread observer records** queued before shutting the observer down."]
  ],
  check: [
    ["Which Observer catches a **chart box widening** when a sidebar collapses (window unchanged)?", "**`ResizeObserver`** (or **CSS `@container`** if pure styling)!"],
    ["What option **must** you pass to **`PerformanceObserver.observe`** so you don't miss early LCP?", "Singular **`{ type: 'largest-contentful-paint', buffered: true }`** (NOT `entryTypes`!)!"]
  ],
  quiz: [
    ["Which Observer watches **DOM node additions or attribute edits**?", "**`MutationObserver`** (scope tightly w/ `attributeFilter`!)."],
    ["Which event **timing queue** does `MutationObserver` run in?", "The **microtask queue** (batched after synchronous DOM edits!)."],
    ["What method **must** run on React unmount for **all 4 Observers**?", "**`observer.disconnect()`**."],
    ["What modern CSS feature replaces `ResizeObserver` for **pure responsive styling**?", "**CSS Container Queries (`@container`)**!"]
  ],
  keys: [
    "**4 sensors:** **Intersection** (view) | **Resize** (box — `@container` first!) | **Mutation** (3rd-party DOM) | **Performance** (CWV/LoAF).",
    "**`PerformanceObserver` trap:** singular **`{ type, buffered: true }`** + check `supportedEntryTypes`!",
    "**Loop guards:** no self-resize inside `ResizeObserver`; `attributeFilter` on `MutationObserver`.",
    "**Shared rule:** always call **`observer.disconnect()`** on unmount!"
  ],
  moreKeys: [
    "Use `web-vitals` (~2 KB) over DIY CWV math in production.",
    "Read `entry.contentBoxSize[0].inlineSize` inside `ResizeObserver` (no forced reflow!)."
  ],
  rule: "Match the sensor to the signal, prefer CSS `@container` and React state first, buffer performance entries, and always disconnect.",
  portal: {
    good: [
      "4 Observers: **Intersection** (view), **Resize** (box; `@container` first!), **Mutation** (external DOM, `attributeFilter`), **Performance** (CWV/LoAF).",
      "Always pass singular **`{ type, buffered: true }`** to `PerformanceObserver` & call **`disconnect()`** on unmount!"
    ],
    code: {
      lang: "js",
      tags: ["browser-apis", "performance", "dom"],
      src: "po.observe({ type: 'largest-contentful-paint', buffered: true });\n// Always call observer.disconnect() in cleanup!"
    }
  }
});
