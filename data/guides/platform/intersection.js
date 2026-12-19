registerGuide("intersection", {
  id: "intersection",
  track: "platform",
  order: 1,
  level: "Easy",
  title: "How do you know when something scrolls into view?",
  concepts: ["performance", "browser-apis", "dom"],
  goal: "You will be able to **detect when elements enter or leave the viewport cleanly** using **`IntersectionObserver`** — mastering **`root`, `rootMargin`, `threshold`**, **why it crushes `scroll` event listeners**, **one-shot `unobserve()` for lazy loading**, and **its exact limitations (`occlusion`, `0` vs `1` tall elements)**!",
  expects: "Classic Easy browser-API question! Interviewers listen for **why `scroll` listeners + `getBoundingClientRect()` cause layout thrashing & INP jank**, exact **`rootMargin` (prefetch!) vs `threshold` (tall-element trap!)**, **one observer watching 100 items**, and **cleaning up with `unobserve()` / `disconnect()`**!",
  ask: [
    "How do you know when an element **scrolls into view** without wrecking performance?",
    "What do **`root`**, **`rootMargin`**, and **`threshold`** do?",
    "Why is **`IntersectionObserver`** way faster than a **`scroll` event listener**?"
  ],
  words: [
    ["`IntersectionObserver`", "Async browser API that notifies you **only when an element crosses a visibility threshold** — off the hot scroll loop!"],
    ["Scroll listener trap", "Running `getBoundingClientRect()` on every `scroll` tick forces **synchronous Layout (reflow)** repeatedly — instant jank!"],
    ["Layout thrashing", "Forcing the browser to recalculate geometry mid-frame by reading layout (`getBoundingClientRect`) during rapid updates."],
    ["`root`", "Container element visibility is measured against (defaults to `null` = **browser viewport**; set for inner scroll panels!)."],
    ["`rootMargin`", "CSS-like margin (`'200px 0px'`) that **grows or shrinks the root box** — positive values trigger **early prefetch before entering screen**!"],
    ["`threshold`", "Visibility fraction (`0` = any 1 pixel, `0.5` = 50%, `1` = 100%, or array `[0, 0.5, 1]`)."],
    ["Tall-element `threshold: 1` bug", "If an element is **taller than the viewport** (`1200px` on a `700px` phone), `intersectionRatio` **never reaches `1.0`** — callback NEVER fires!"],
    ["`unobserve(el)`", "Stops watching *one* element right after it loads (saves CPU for one-shot lazy images/animations!)."],
    ["`disconnect()`", "Stops watching **every** element — always call on React unmount to prevent memory leaks!"],
    ["`entry.isIntersecting`", "Boolean: `true` when crossing into view — check this first (**remember callback also fires once on initial `observe()`!**)."],
    ["Occlusion blind spot", "`IntersectionObserver` checks **box geometry overlap**, NOT whether a **sticky modal or `z-index` overlay covers it**!"],
    ["One observer, many targets", "Reuse **one** `IntersectionObserver` instance across 100 cards instead of creating 100 separate observers!"]
  ],
  like: [
    "A doorbell sensor vs running to the window every 2 seconds",
    "Let the browser do the watching for you!",
    [
      ["`scroll` listener", "Staring out the window **60 times per second** measuring how close every car is with a tape measure!"],
      ["`IntersectionObserver`", "A **doorbell** that rings *only* when someone actually steps onto the porch."],
      ["`rootMargin: '200px'`", "A **driveway sensor** ringing 20 feet early so the door opens right as they arrive (**prefetch!**)!"]
    ]
  ],
  flow: [
    "**Create 1 observer:** `new IntersectionObserver(cb, { root: null, rootMargin: '200px', threshold: 0 })`",
    "**Attach targets:** `io.observe(el1); io.observe(el2);` (**initial callback fires right away!**)",
    "**React on cross:** `if (entry.isIntersecting) { load(entry.target); io.unobserve(entry.target); }`",
    "**Cleanup on unmount:** `io.disconnect()` (zero leaked references!)"
  ],
  who: ["No scroll thrash!", "`rootMargin` prefetch", "`threshold: 1` trap", "1 IO → many els", "`unobserve`/`disconnect`"],
  read: "**Let the browser notify you asynchronously** — reuse **one observer**, use **`rootMargin`** to load early, avoid **`threshold: 1` on tall boxes**, and **clean up with `unobserve` / `disconnect`**!",
  explain: [
    "The naive way to detect visibility — attaching `window.addEventListener('scroll', ...)` and calling `el.getBoundingClientRect()` — fires constantly on the main thread and triggers **forced synchronous layout (reflow)**, turning silky scrolling into stuttery jank! **`IntersectionObserver`** hands that math straight to the browser's rendering engine, invoking your callback **asynchronously only when an element crosses a threshold**!",
    "Master the **3 options**: **`root`** picks the scroll box (`null` = viewport, or a specific overflow-scroll `<div>`). **`rootMargin`** expands or shrinks that box using CSS margin syntax — e.g. **`'400px 0px'`** starts loading images/infinite-scroll pages **400px before they appear**! **`threshold`** controls *how much* must be visible (`0` = first pixel, `[0, 0.5, 1]` = progress milestones). **Watch the classic trap:** **`threshold: 1`** on an element *taller than the viewport* never fires because 100% can never fit on screen at once!",
    "**Two more production details:** **(1)** Create **one** observer instance for 100 list items and use **`entry.target`** + `io.unobserve(entry.target)` for one-shot work (lazy images, reveal animations). **(2)** Always check **`entry.isIntersecting`** (the callback fires *once immediately* on `observe()` even when off-screen!), call **`io.disconnect()`** on React unmount, and remember `IntersectionObserver` does **NOT** tell you whether another element visually covers your target (`z-index` modal occlusion)!"
  ],
  steps: [
    [
      "Pick `IntersectionObserver` (not `scroll` listeners!)",
      "Use for **infinite-scroll sentinels**, **reveal animations**, **sticky-header detection**, **pausing off-screen `<video>`**, and **viewability analytics**.",
      "Zero synchronous layout thrashing during rapid scrolling!"
    ],
    [
      "Configure **`root`, `rootMargin`, and `threshold`**",
      "Use `rootMargin: '400px 0px'` for prefetching early, `threshold: 0` (or `0.5` for ad impressions). Remember units (`px` or `%`, **never unitless `200`!**).",
      "Unitless numbers inside `rootMargin` silently throw a **`SyntaxError`**!"
    ],
    [
      "Avoid **`threshold: 1`** on tall elements",
      "An `1100px` article card inside an `800px` phone screen maxes out at ratio `0.72` — **`threshold: 1` never triggers!**",
      "Use `threshold: 0` or a smaller ratio (`0.1–0.25`) for variable-height content."
    ],
    [
      "Reuse **one observer** across many elements",
      "Pass a single callback looping over `entries` — branch on `entry.target` (e.g., `dataset.id`).",
      "Far cheaper memory and setup than instantiating 100 separate observers in a feed."
    ],
    [
      "Check **`entry.isIntersecting`**, then **`unobserve()`** one-shot work",
      "The callback fires **once immediately** when `observe()` starts (reporting initial state) — guard with `if (!entry.isIntersecting) continue;`. Unobserve once loaded!",
      "Prevents firing analytics twice or wasting observer checks after an image already loaded."
    ],
    [
      "Always **`disconnect()`** on unmount (+ know `loading='lazy'`!)",
      "For plain below-the-fold `<img>` tags, native **`<img loading='lazy'>`** beats JS completely! Use `IntersectionObserver` when you need custom prefetch, video pause, or JS triggers.",
      "Zero leaked DOM nodes and less JS to ship!"
    ]
  ],
  detail: {
    gives: "Silky 60 fps visibility tracking, early prefetch via `rootMargin`, and clean multi-element watching with tiny code.",
    not: "Does **not** detect visual occlusion (covered by a modal/sticky bar) — and is overkill for simple images where **`<img loading='lazy'>`** already works!"
  },
  tables: [
    {
      at: 2,
      title: "`IntersectionObserver` options at a glance",
      head: ["Option", "Default", "Example", "Classic gotcha"],
      rows: [
        ["**`root`**", "`null` (viewport)", "`scrollBoxEl`", "Target must be a **descendant** of `root`!"],
        ["**`rootMargin`**", "`'0px'`", "`'400px 0px'`", "Must include **`px` or `%`** (no unitless `400`!)"],
        ["**`threshold`**", "`[0]`", "`0.25` or `[0, 0.5, 1]`", "`1` **never fires** if target > root height!"]
      ],
      note: "Want `IntersectionObserver` to know if a target is actually **occluded** (v2 `trackVisibility`)? Still limited — don't rely on it for security!"
    }
  ],
  more: {
    3: {
      how: "Press F12 (Inspect → Console), paste and scroll down to see **one-shot `IntersectionObserver`** fire:",
      lang: "js",
      code: "const io = new IntersectionObserver(entries => {\n  for (const e of entries) console.log('visible:', e.isIntersecting, 'ratio:', e.intersectionRatio.toFixed(2));\n}, { threshold: [0, 0.5] });\nio.observe(document.body);",
      see: "Fires **once right away** with the initial state, then only when crossing **`0`** or **`0.5`**!",
      trade: "Remember **`io.disconnect()`** to stop watching when you're done."
    }
  },
  staff: [
    "**Check native `<img loading='lazy'>` first:** don't ship custom `IntersectionObserver` JS just to lazy-load basic images when HTML handles it natively (and remember **never** lazy-load the LCP hero!).",
    "**Don't forget `rootMargin` units:** `'200'` throws `SyntaxError`; write **`'200px'`** (all 4 CSS sides work: `'100px 0px 400px 0px'`).",
    "**Viewability analytics rule:** ad/analytics impressions usually require `threshold: 0.5` **held for >= 1 second** (`setTimeout` started on enter, cleared on exit!) — not a 1-pixel flash while scrolling fast!",
    "**Don't trust `IntersectionObserver` for security / anti-clickjacking:** basic IO doesn't report `z-index` overlays or `opacity: 0` ancestors covering the target."
  ],
  deeper: {
    titles: [
      "Why **`scroll` + `getBoundingClientRect()`** thrashes layout",
      "The **`threshold: 1` tall-element trap** & **`rootMargin` unit rule**",
      "Native **`<img loading='lazy'>`** vs custom `IntersectionObserver`",
      "Viewability timers (`50%` visible for `>= 1s`) & occlusion blind spot"
    ],
    next: ["observer-apis-four", "feed", "responsive-product-image-gallery"]
  },
  practice: {
    title: "3 common `IntersectionObserver` uses",
    after: 1,
    points: [
      ["Infinite scroll sentinel", "`rootMargin: '600px'` + in-flight lock fetches next page early."],
      ["Pause off-screen video", "Play on `isIntersecting`, pause on exit (saves battery & CPU!)."],
      ["One-shot reveal / analytics", "Guard `entry.isIntersecting`, act once, then **`unobserve(target)`**."]
    ]
  },
  senior: {
    layers: {
      title: "Scroll-visibility checklist",
      head: ["Concern", "Best practice"],
      rows: [
        ["Plain below-fold `<img>`", "Native **`loading='lazy'`** (never on LCP hero!)"],
        ["Prefetch infinite feed", "1 sentinel + **`rootMargin: '600px'`**"],
        ["100 cards / animations", "**1 shared observer** + `io.unobserve()` once done"],
        ["Tall elements", "Avoid **`threshold: 1`** (use `0` / `0.1`)"],
        ["React unmount", "Always call **`io.disconnect()`** in cleanup"]
      ],
      note: "Check **`entry.isIntersecting`** because the callback runs **once immediately on `observe()`**!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["CSS `transform` / `overflow` clipping", "`root` must be an **ancestor** of every observed target — observing a sibling container silently fails to intersect!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Performance tab during fast scroll — verify **zero repeated Layout/Recalculate Style** bars compared to a `scroll` handler!"
    ],
    code: {
      lang: "js",
      src: "const io = new IntersectionObserver(entries => {\n  for (const e of entries) {\n    if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }\n  }\n}, { rootMargin: '200px 0px', threshold: 0 });",
      see: "One observer, early prefetch margin, zero layout thrash, auto-unobserve after trigger!"
    },
    add: "Senior engineers contrast **async `IntersectionObserver` vs synchronous `scroll` layout thrashing**, catch **`rootMargin` unit requirements, `threshold: 1` tall-element bugs, and initial-fire `isIntersecting` checks**, reuse **1 observer**, know when **native `<img loading='lazy'>`** beats JS, and note **occlusion blind spots**."
  },
  sources: [
    ["MDN: Intersection Observer API", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API"],
    ["MDN: Lazy loading images (`loading='lazy'`)", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading"]
  ],
  code: `// One-shot lazy-trigger controller (easy to test + clean unmount!)
function handleIntersections(entries, io, onEnter) {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    onEnter(entry.target);
    io.unobserve(entry.target); // stop watching once triggered!
  }
}

const unobserved = [];
const entered = [];
const fakeIo = { unobserve: el => unobserved.push(el.id) };
handleIntersections(
  [
    { isIntersecting: false, target: { id: "card-1" } },
    { isIntersecting: true, target: { id: "card-2" } },
  ],
  fakeIo,
  el => entered.push(el.id)
);
console.log({ entered, unobserved });`,
  walk: [
    "Skips `card-1` cleanly because `isIntersecting` is **`false`** (important since `observe()` fires once immediately!).",
    "Runs `onEnter` for `card-2` **and immediately calls `unobserve`** so finished items cost zero future work.",
    "One shared observer handles **hundreds of cards** effortlessly.",
    "Inside React `useEffect`, return **`() => io.disconnect()`** to prevent leaked DOM observers!"
  ],
  blocks: {
    main: ["js", "One-shot IntersectionObserver handler"],
    intro: "Compare the **tall-element `threshold: 1` math bug**:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Why threshold: 1 never fires on tall cards",
        src: "const maxRatio = (viewportH, elH) => Math.min(1, viewportH / elH);\nconsole.log('short 300px card in 700px view:', maxRatio(700, 300));\nconsole.log('tall 1200px card in 700px view:', maxRatio(700, 1200).toFixed(2));",
        out: "short 300px card in 700px view: 1\ntall 1200px card in 700px view: 0.58",
        notes: [
          "The tall card maxes out at **`0.58`** — so **`threshold: 1`** stays dead forever!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "elH", label: "Element height (px)", min: 100, max: 1400, step: 100, value: 1100 },
      { id: "viewH", label: "Viewport height (px)", min: 400, max: 1000, step: 100, value: 700 },
      { id: "thresh", label: "Threshold % (0, 50, 100)", min: 0, max: 100, step: 50, value: 100 }
    ],
    run: v => {
      const maxR = Math.min(1, v.viewH / v.elH);
      const t = v.thresh / 100;
      const fires = t === 0 ? true : maxR >= t;
      return fires
        ? `<b style='color:#4ade80'>FIRES!</b> Max visible ratio <b>${maxR.toFixed(2)}</b> reaches threshold <b>${t.toFixed(2)}</b>!`
        : `<b style='color:#f87171'>NEVER FIRES!</b> Max visible ratio is <b>${maxR.toFixed(2)}</b> — element is taller than viewport threshold <b>${t.toFixed(2)}</b>! Lower threshold!`;
    }
  },
  exercises: [
    [
      "Why did **`rootMargin: '200'`** crash in Chrome?",
      "Check valid CSS margin syntax.",
      "Units required.",
      "`rootMargin` requires **`px` or `%`** (e.g., **`'200px'`** or `'200px 0px'`) — unitless numbers throw a `SyntaxError`!"
    ],
    [
      "Why does an **`IntersectionObserver`** fire **once on page load** even before the user scrolls?",
      "What does the spec report right after `observe()`?",
      "Initial state.",
      "It always reports the target's **initial visibility** (`isIntersecting: false` if off-screen) — always guard with **`if (entry.isIntersecting)`**!"
    ],
    [
      "A `1500px`-tall article card sits on a `700px` laptop. Will **`threshold: 1.0`** ever trigger?",
      "What's the maximum fraction visible at once?",
      "Tall-element bug.",
      "**No!** At most `700/1500 = 0.47` (47%) fits on screen at once — use `threshold: 0` or `0.1`!"
    ]
  ],
  myths: [
    ["Create one `IntersectionObserver` per card in a 100-item list.", "False — reuse **one observer** watching all 100 targets (much leaner!)."],
    ["`IntersectionObserver` only fires after the user starts scrolling.", "False — fires **once immediately** on `observe()` with initial visibility!"],
    ["`threshold: 1` means 'whenever the element enters the screen'.", "False — means **100% visible**; breaks completely on elements taller than the viewport!"],
    ["`isIntersecting: true` proves no modal or banner covers the element.", "False — basic IO checks **box overlap only**, NOT visual `z-index` occlusion."],
    ["Always write custom JS `IntersectionObserver` for plain lazy images.", "False — use native **`<img loading='lazy'>`** for plain below-fold images (never on LCP hero!)."]
  ],
  mistakes: [
    "Writing unitless `rootMargin: '300'` (throws `SyntaxError`).",
    "Forgetting `io.disconnect()` in React `useEffect` cleanup.",
    "Forgetting `if (!entry.isIntersecting)` and triggering loads when items *exit* the screen.",
    "Using `scroll` listeners + `getBoundingClientRect()` on every scroll event."
  ],
  say: "To know when something scrolls into view without causing layout thrashing, I use IntersectionObserver instead of scroll listeners calling getBoundingClientRect. It lets the browser notify me asynchronously only when elements cross a threshold. I configure root for custom scroll containers (or null for the viewport), rootMargin with explicit px or percent units like '400px 0px' to prefetch before elements arrive, and threshold — avoiding threshold: 1 on tall elements that can never fit 100 percent on screen. In production I reuse one observer across many elements, guard with entry.isIntersecting since observe() fires once immediately with initial state, call unobserve() after one-shot triggers, and always disconnect() on unmount. For plain below-the-fold images I prefer native loading='lazy', and remember basic IntersectionObserver checks box geometry rather than visual z-index occlusion.",
  follow: [
    "For viewability analytics like counting an ad or card impression, I pair threshold: 0.5 with a 1-second timer started on enter and cancelled on exit so fast scroll-bys don't falsely count.",
    ["Why does `scroll` + `getBoundingClientRect()` cause **jank**?", "Runs synchronously on every scroll tick, forcing repeated **Layout (reflow)** calculations inside the main thread!"],
    ["What does **`rootMargin: '0px 0px 400px 0px'`** do?", "Extends the detection zone **400px below the viewport**, starting fetches/loads *before* the user actually scrolls to them."],
    ["When should you use **`<img loading='lazy'>`** instead of JS?", "For straightforward **below-the-fold images** — zero JS needed! (Remember: **never** put `loading='lazy'` on the LCP hero image.)"],
    ["Does `IntersectionObserver` detect whether a **modal covers the element**?", "No — it measures geometric overlap with `root`, not visual occlusion from higher `z-index` overlays."]
  ],
  check: [
    ["Why is **`IntersectionObserver`** faster than a **`scroll` event + `getBoundingClientRect()`**?", "Runs **asynchronously** when thresholds cross, avoiding repeated **forced synchronous Layout (reflow)** on every scroll tick!"],
    ["Why does **`threshold: 1`** break on a card **taller than the viewport**?", "Its `intersectionRatio` can **never reach `1.0`** — use `0` or a lower ratio!"]
  ],
  quiz: [
    ["Which option triggers loading **`400px` before** an element enters the screen?", "**`rootMargin: '400px'`** (must include `px` or `%`!)."],
    ["What should you call after a **one-shot lazy load** completes for an item?", "**`io.unobserve(entry.target)`** (and **`io.disconnect()`** on unmount!)."],
    ["Does the `IntersectionObserver` callback fire **immediately** on `observe()`?", "**Yes** — reporting initial state (always check **`entry.isIntersecting`**!)."],
    ["What built-in HTML attribute replaces JS IO for simple **below-fold images**?", "**`loading='lazy'`**."]
  ],
  keys: [
    "**`IntersectionObserver` > `scroll` listeners:** async, zero forced synchronous Layout/reflow!",
    "**3 options:** **`root`** (ancestor box), **`rootMargin`** (needs `px`/`%`!), **`threshold`** (avoid `1` on tall boxes!).",
    "**Lifecycle:** reuse **1 observer**, check **`isIntersecting`**, **`unobserve()`** one-shot, **`disconnect()`** on unmount.",
    "**Know limits:** no `z-index` occlusion check; prefer native **`<img loading='lazy'>`** for plain images."
  ],
  moreKeys: [
    "Viewability analytics: require e.g. `50%` visible **held >= 1s**.",
    "Remember `root` must be an **ancestor** of every observed target."
  ],
  rule: "Let the browser ring the doorbell when elements cross the margin — never stare out the scroll window.",
  portal: {
    good: [
      "Async **`IntersectionObserver`** beats `scroll` + `getBoundingClientRect()`. Options: `root`, **`rootMargin`** (`px`/`%`!), `threshold` (no `1` on tall boxes!).",
      "Reuse 1 observer, guard **`isIntersecting`**, **`unobserve()`** one-shot, **`disconnect()`** on unmount; use native `<img loading='lazy'>` for plain images."
    ],
    code: {
      lang: "js",
      tags: ["performance", "browser-apis", "dom"],
      src: "const io = new IntersectionObserver(es => es.forEach(e => {\n  if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }\n}), { rootMargin: '400px 0px' });"
    }
  }
});
