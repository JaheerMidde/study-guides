registerGuide("find-memory-leak", {
  id: "find-memory-leak",
  track: "js",
  order: 19,
  level: "Medium",
  title: "Find and fix a memory leak: listeners, detached DOM nodes and caches",
  concepts: ["performance", "memory", "devtools", "debugging"],
  goal: "You will be able to spot the 4 most common frontend memory leaks (forgotten listeners/timers, detached DOM nodes, unbounded caches, runaway closures), prove a leak with Chrome's **3-snapshot heap comparison**, and fix it cleanly with `AbortController`, `WeakMap` or bounded LRU caches. The running example is a kiosk tab crashing after 8 hours.",
  expects: "Interviewers want a systematic investigation workflow, not random guesses: reproduce reliably → take **3 Heap Snapshots** (baseline, after repeat, after repeat again) → compare **Allocated between snapshots** → follow the **Retainers** chain to the root keeping dead objects alive → fix and re-verify a flat sawtooth graph.",
  ask: [
    "What are the most common causes of memory leaks in frontend apps?",
    "How do you prove and locate a memory leak in Chrome DevTools?",
    "What is a detached DOM node, and why does it stay in memory?",
    "When do `WeakMap` / `WeakSet` or LRU caches prevent leaks?"
  ],
  words: [
    ["Memory leak", "Memory that is no longer needed by the app yet stays **reachable**, so the garbage collector cannot free it."],
    ["Garbage collector (GC)", "Engine process reclaiming memory from objects no longer reachable from roots (`window`, stack, active listeners)."],
    ["GC root", "Starting anchors (globals, active call stack, live timers/listeners, module caches) keeping referenced graphs alive."],
    ["Retainer path", "The exact chain of references preventing an object from being garbage-collected."],
    ["Shallow size vs Retained size", "Shallow = object's own bytes. Retained = *total* bytes freed if this object disappeared."],
    ["Detached DOM node", "An element removed from the visible page yet still pinned in RAM by a JS variable, listener or closure."],
    ["Sawtooth pattern", "Healthy memory graph: climbs during work, then drops back down cleanly on every GC."],
    ["Heap snapshot", "A frozen photograph of every JS object and retainer path in memory at one moment."],
    ["3-snapshot technique", "Snapshot 1 (warmup) → action N times → Snapshot 2 → action N times → Snapshot 3; check objects kept between 1 and 2 that stay alive in 3."],
    ["Unbounded cache", "A module-level `Map`/`{}` that keeps adding entries forever with no max size or eviction (no LRU/TTL)."],
    ["`WeakMap` / `WeakSet`", "Collections holding *weak* object keys — once the object is gone elsewhere, its entry can be GC'd automatically."],
    ["`AbortController`", "One-line teardown handle cancelling fetches and removing grouped event listeners together."]
  ],
  like: [
    "A coatroom that forgets to hand tickets back",
    "The garbage collector is a cleaner who throws away coats *only* when nobody holds the claim ticket.",
    [
      ["Healthy GC (sawtooth)", "is guests dropping coats off and picking them back up — the rack stays steady all night."],
      ["Memory leak", "is locking 50 coats in a back closet with lost claim tickets pinned to the front desk (`window`)."],
      ["Detached DOM node", "is a demolished room's furniture still stored in the basement because one sticky note points to it."],
      ["Retainer path", "is following the string tied to that coat back to the exact desk drawer holding it."]
    ]
  ],
  flow: [
    "Reproduce in clean incognito tab",
    "Watch Performance Monitor (sawtooth vs climb)",
    "Take 3 Heap Snapshots (compare 1→2→3)",
    "Inspect `Detached` & largest Retained Size",
    "Follow Retainers → fix root → re-verify"
  ],
  who: ["no extensions", "confirm climb", "isolate true leak", "find culprit", "flat baseline"],
  read: "Always test leaks in a **clean profile** and click the **garbage-can icon (Collect garbage)** before each snapshot — otherwise normal uncollected temp objects look like fake leaks!",
  explain: [
    "In JavaScript, memory leaks happen whenever something you *think* is finished remains **reachable from a GC root** (a `window` listener, active `setInterval`, module-level cache `Map`, or closure on a long-lived singleton).",
    "Finding a leak is pure detective work: repeat the suspect action (open/close a modal or navigate between routes 10 times), click Collect Garbage, and use Chrome DevTools **3-Snapshot Heap comparison** to see objects allocated in cycle 1 that *still survive* after cycle 2. Then read the **Retainers** pane from bottom up to find the exact variable holding them.",
    "Almost every frontend leak falls into four buckets: (1) forgotten **listeners/timers/observers**, (2) **detached DOM nodes** kept by JS refs or closures, (3) **unbounded caches/logs/history arrays**, and (4) **React effects missing cleanup**."
  ],
  steps: [
    [
      "Confirm it's a real leak (not normal GC delay)",
      "Open DevTools → **Performance Monitor** (or Task Manager `Shift+Esc`), click Collect Garbage, repeat the flow 5–10 times, click Collect Garbage again.",
      "If JS heap drops back to baseline (sawtooth), it's fine. If baseline **climbs steadily** every cycle, you have a real leak."
    ],
    [
      "Use the 3-snapshot technique in Memory tab",
      "Warm up the view once → **Snapshot 1**. Repeat flow 5× → **Snapshot 2**. Repeat flow 5× → **Snapshot 3**. Select **Snapshot 3 → 'Objects allocated between Snapshot 1 and 2'**.",
      "Filters out one-time app startup noise *and* temporary objects from the latest action, leaving **only leaked objects**!"
    ],
    [
      "Filter for `Detached` & sort by Retained Size",
      "Type `Detached` in the Class filter (catches removed DOM nodes still pinned in RAM), and inspect top rows sorted by **Retained Size**.",
      "A single retained `<div class=\"modal\">` can keep megabytes of images, canvas buffers and React Fiber trees alive."
    ],
    [
      "Read the Retainers pane to find the owning code",
      "Click the leaked object and follow the **Retainers** tree upward to the variable, closure `(closure)`, event listener or module-level `Map` holding the reference.",
      "Yellow highlights often point to DOM nodes directly referenced by JS; red points to detached subtrees."
    ],
    [
      "Fix the 4 root-cause patterns",
      "1. Remove listeners (`AbortController`), clear timers and `.disconnect()` observers on unmount. 2. Clear DOM refs (`ref = null`). 3. Cap caches with **LRU / max size / TTL**. 4. Use **`WeakMap`** when caching metadata keyed by object/DOM element.",
      "Every subscription created on mount needs an exact matching cleanup on unmount."
    ],
    [
      "Re-verify with the exact same 10-cycle test",
      "Repeat the exact navigation/modal sequence and confirm JS heap and DOM node count stay **flat** after GC.",
      "Never declare a leak fixed from reading code alone — prove it with the flat baseline."
    ]
  ],
  detail: {
    gives: "The 3-snapshot workflow + Retainers chain pinpoints the exact line keeping dead memory alive, without guesswork.",
    not: "`WeakMap` does **not** solve string-keyed cache leaks (like `cache.set(url, json)`): string keys aren't GC-tracked — use an **LRU / max-size cache** instead.",
    cards: {
      5: {
        rows: [
          ["Listeners / timers / observers", "AbortController / clearInterval / disconnect()", "Tear down inside React cleanup."],
          ["Detached DOM refs", "Clear array/ref & remove listeners", "Never store raw DOM nodes in global arrays."],
          ["Unbounded string-keyed cache", "LRU cache / max entries / TTL", "TanStack Query `gcTime` handles server caches."],
          ["Per-object metadata cache", "`WeakMap<Node, Data>`", "Auto-frees when the key object is GC'd!"]
        ],
        read: "Match the leak type to the right fix: **`WeakMap` works only for object/symbol keys**, never string URLs!"
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "The 4 classic frontend memory leaks",
      head: ["Leak pattern", "Example", "Fix"],
      rows: [
        ["Forgotten global listener / timer", "`window.addEventListener('resize', fn)` with no cleanup", "`AbortController` / `clearInterval` on unmount"],
        ["Detached DOM node", "`const saved = modalEl;` never cleared after `remove()`", "Null reference / store only small IDs"],
        ["Unbounded cache / log array", "`const cache = new Map()` growing every search", "LRU max size + TTL eviction"],
        ["Observer not disconnected", "`new ResizeObserver(cb).observe(el)`", "Call `observer.disconnect()` on unmount"]
      ],
      note: "In long-lived apps (kiosks, dashboards, POS tablets open 8+ hours), even a 2 MB leak per route switch crashes the tab!"
    }
  ],
  more: {
    2: {
      trade: "Snapshot 1 *must* come after one warmup cycle so lazy-loaded chunks and one-time framework caches aren't mistaken for leaks."
    },
    5: {
      how: "Remember: `console.log(bigDomNode)` itself can retain objects in memory **while DevTools is open**!",
      see: "Remove heavy `console.log` of large objects/DOM trees in production code — DevTools Console retains logged object references!"
    }
  },
  staff: [
    "In SPA/kiosk products running all day, build **automated soak/memory tests** (e.g. Playwright opening/closing a route 20× and asserting `usedJSHeapSize` stays bounded) so leaks never reach store tablets.",
    "Always beware **third-party scripts, analytics buffers and dev-only `console.log(bigObj)`**: an analytics queue retrying offline with no cap can quietly consume hundreds of megabytes during a network hiccup.",
    "Watch **`React StrictMode` double-mount** in dev: it exists specifically to flush out missing `useEffect` cleanups early before they become production leaks.",
    "Know the **two sneaky closure leaks**: V8 shared-context closures (sibling function pinning a big local buffer) and event listeners holding a reference to a component's entire props/state graph."
  ],
  deeper: {
    titles: [
      "Automate soak checks for long-lived tabs",
      "Watch `console.log` & offline retry queues",
      "StrictMode catches missing cleanups early",
      "Sneaky V8 shared-context closure leaks"
    ],
    next: ["closures", "devtools", "performance-basics"]
  },
  practice: {
    title: "Memory hygiene checklist",
    after: 1,
    points: [
      ["Pair every setup with teardown", "Every `addEventListener`, `setInterval`, `observe`, `subscribe` needs cleanup."],
      ["Cap every cache & retry buffer", "Define `maxSize` / `gcTime` on every module-level `Map` or queue."],
      ["Check DOM node count too", "Watch Performance Monitor's `DOM Nodes` line alongside `JS heap size`."]
    ]
  },
  senior: {
    layers: {
      title: "Debugging memory leaks cleanly",
      head: ["Mistake while investigating", "Why it fools you", "Fix"],
      rows: [
        ["Skipped clicking Collect Garbage", "Uncollected temp objects look like leaks", "Click GC icon before every snapshot"],
        ["Measured on first visit (no warmup)", "One-time module init looks like growth", "Warm up once before Snapshot 1"],
        ["Debugged with extensions active", "Extension caches pollute heap", "Use clean incognito profile"],
        ["Tried `WeakMap` for URL string cache", "`WeakMap` throws TypeError on string keys", "Use bounded LRU `Map` with TTL"],
        ["Kept `console.log(largeEl)` in loop", "DevTools Console retains logged nodes", "Remove verbose object logs"]
      ],
      note: "Always focus on **Retained Size** (what gets freed if removed), not Shallow Size (which is often tiny!)."
    },
    groups: [
      [
        "Bonus: checking `FinalizationRegistry` vs clean teardown",
        [
          ["Explicit beats implicit", "Always clean up deterministically in unmount/dispose hooks — never depend on GC timing for correctness."]
        ]
      ]
    ],
    measure: [
      "**Performance Monitor:** `JS heap size`, `DOM Nodes`, `JS event listeners` should stay flat after repeated cycles + GC.",
      "**3-Snapshot Retainers:** confirm zero unexpected `Detached` subtrees survive between Snapshot 1 and 2 in Snapshot 3."
    ],
    code: {
      lang: "js",
      src: "// Tiny bounded LRU cache using Map insertion order (safe max size!)\nclass BoundedCache {\n  #map = new Map(); #max;\n  constructor(max = 100) { this.#max = max; }\n  get(k) { if (!this.#map.has(k)) return; const v = this.#map.get(k); this.#map.delete(k); this.#map.set(k, v); return v; }\n  set(k, v) { if (this.#map.has(k)) this.#map.delete(k); this.#map.set(k, v); if (this.#map.size > this.#max) this.#map.delete(this.#map.keys().next().value); }\n}\nconst c = new BoundedCache(2); c.set('a', 1); c.set('b', 2); c.set('c', 3);\nconsole.log('has a?', c.get('a'), '| has c?', c.get('c'));",
      see: "`has a? undefined | has c? 3` — oldest key `'a'` evicted automatically so RAM never grows forever."
    },
    add: "Senior engineers prove leaks with the clean-profile **3-snapshot technique** + GC button, inspect **Retained Size** and `Detached` nodes, know `WeakMap` only accepts object/symbol keys (use LRU for strings), catch unbounded `console.log`/retry queues, and verify a flat sawtooth graph after fixing."
  },
  sources: [
    ["Chrome DevTools: Record heap snapshots", "https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots"],
    ["Chrome DevTools: Fix memory problems", "https://developer.chrome.com/docs/devtools/memory-problems"],
    ["MDN: Memory management & WeakMap", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management"]
  ],
  code: `// Common leak vs clean fix
function mountLeak(panel) {
  const bigData = new Array(100_000).fill('cached');
  // LEAK: anonymous listener never removed keeps panel + bigData alive!
  window.addEventListener('resize', () => {
    panel.dataset.w = String(window.innerWidth);
    void bigData.length;
  });
}

function mountClean(panel) {
  const controller = new AbortController();
  const id = setInterval(() => {
    panel.dataset.t = String(Date.now());
  }, 5000);

  window.addEventListener('resize', () => {
    panel.dataset.w = String(window.innerWidth);
  }, { signal: controller.signal });

  // Always return deterministic teardown!
  return () => {
    controller.abort();
    clearInterval(id);
  };
}`,
  walk: [
    "`mountLeak` registers a `window` listener holding `panel` and `bigData` — even after `panel.remove()`, both stay pinned forever!",
    "`mountClean` binds listeners to an `AbortController` signal and returns one teardown function clearing both the listener and interval.",
    "Calling the returned cleanup function drops all GC roots so `panel` is reclaimed on the very next garbage collection."
  ],
  blocks: {
    main: ["javascript", "leaking window listener vs AbortController cleanup"],
    intro: "Compare the leaking mount with the clean teardown, then verify a `BoundedCache` preventing string-keyed cache growth.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "cap string-keyed caches with a 6-line LRU Map",
        src: "function createLRU(max = 2) {\n  const map = new Map();\n  return {\n    get(k) {\n      if (!map.has(k)) return undefined;\n      const v = map.get(k); map.delete(k); map.set(k, v); return v;\n    },\n    set(k, v) {\n      if (map.has(k)) map.delete(k);\n      map.set(k, v);\n      if (map.size > max) map.delete(map.keys().next().value);\n    }\n  };\n}\nconst cache = createLRU(2);\ncache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3);\nconsole.log('a:', cache.get('a'), 'b:', cache.get('b'), 'c:', cache.get('c'));",
        out: "a: 1 b: undefined c: 3",
        notes: [
          "Accessing `'a'` refreshed it to most-recently-used, so `'b'` was evicted when `'c'` arrived — capping RAM at `max` entries."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "leak", label: "Leak source", options: ["window listener with no cleanup", "Detached modal DOM node in array", "Unbounded URL -> JSON Map cache", "Per-DOM-node metadata cache", "setInterval inside React useEffect"] }
    ],
    run: v => {
      const m = {
        "window listener with no cleanup": "<b>Fix:</b> Pass <code>{ signal: controller.signal }</code> to <code>addEventListener</code> and call <code>controller.abort()</code> on unmount.",
        "Detached modal DOM node in array": "<b>Fix:</b> Remove the DOM ref on close (or keep only a small ID string), and check <code>Detached</code> filter in Heap Snapshot.",
        "Unbounded URL -> JSON Map cache": "<b>Fix:</b> Use a bounded <b>LRU cache</b> or TTL (e.g. TanStack Query <code>gcTime</code>). Note: <code>WeakMap</code> does NOT accept string keys!",
        "Per-DOM-node metadata cache": "<b>Fix:</b> Use a <b><code>WeakMap&lt;Element, Meta&gt;</code></b> so entries auto-free when the element is removed and GC'd.",
        "setInterval inside React useEffect": "<b>Fix:</b> Return <code>() =&gt; clearInterval(id)</code> from <code>useEffect</code> (StrictMode in dev helps catch missing cleanups!)."
      };
      return m[v.leak];
    }
  },
  exercises: [
    [
      "Why 3 snapshots instead of 1?",
      "Why does the Chrome Memory workflow use **3** Heap Snapshots instead of checking just 1?",
      "One snapshot mixes startup code + temp objects + leaks.",
      "Warmup → Snapshot 1 → repeat → Snapshot 2 → repeat → Snapshot 3 isolates objects allocated *between 1 and 2* that **still survive** after cycle 2 (true leaks)."
    ],
    [
      "Can `WeakMap` fix a URL response cache?",
      "A dev tries `const cache = new WeakMap(); cache.set('/api/users', data);`. What happens?",
      "What key types does `WeakMap` allow?",
      "Throws `TypeError: Invalid value used as weak map key` (strings aren't objects!). Use a bounded LRU `Map` instead."
    ],
    [
      "Shallow size vs Retained size",
      "A leaked `<div class=\"modal\">` has Shallow size 240 bytes and Retained size 18 MB. Which number matters and why?",
      "Which represents total memory freed if the leak stops?",
      "**Retained size (18 MB)** — fixing that single reference frees the entire subtree, closures and image buffers hanging off it."
    ]
  ],
  myths: [
    ["Garbage collection makes memory leaks impossible in JavaScript.", "GC frees *unreachable* objects only — forgotten listeners, timers and unbounded caches stay reachable forever."],
    ["`WeakMap` works with string keys like API URLs.", "Keys must be objects (or non-registered symbols); use a bounded LRU cache for strings."],
    ["A rising memory graph always means a leak.", "Normal apps climb and drop in a **sawtooth**; a leak is when the *post-GC baseline* climbs continuously."],
    ["Shallow Size tells you how big a leaked object really is.", "Always sort by **Retained Size** to see the full memory pinned by that reference."],
    ["`console.log(domNode)` has zero memory impact.", "With DevTools open, Console retains logged objects/DOM nodes in memory."]
  ],
  mistakes: [
    "Forgetting to click Collect Garbage before taking heap snapshots.",
    "Profiling memory in a browser profile packed with extensions.",
    "Forgetting to call `.disconnect()` on `ResizeObserver` / `IntersectionObserver` / `MutationObserver`.",
    "Leaving unbounded retry/analytics arrays or `Map` caches in module scope."
  ],
  say: "A JavaScript memory leak happens whenever unneeded objects stay reachable from a GC root — usually forgotten event listeners, timers or observers, detached DOM nodes pinned by references, unbounded module-level caches, or runaway closures. To prove and find one, I open a clean profile, trigger GC, run the repeat action across three Chrome Heap Snapshots comparing objects allocated between snapshot one and two that survive in three, sort by Retained Size and inspect the Detached filter and Retainers tree. Then I fix the root with AbortController, observer disconnect, bounded LRU caches, or WeakMap for object keys, and verify a flat sawtooth graph.",
  follow: [
    "For long-lived apps like store kiosks or dashboards running all day, I also check DOM node and event-listener counts in Performance Monitor, watch out for dev console logs and offline retry queues without size caps, and remember StrictMode's double-mount in dev exists to catch missing cleanups early.",
    ["Difference between Shallow Size and Retained Size?", "Shallow is the object's own bytes; Retained is the total memory freed if that object and everything only it reaches were removed."],
    ["What is a detached DOM node?", "An element removed from the document tree that cannot be freed because a JS variable, closure or listener still references it."],
    ["When does `WeakMap` work vs LRU `Map`?", "`WeakMap` works only for object/symbol keys (e.g. per-DOM-node metadata). String keys like URLs need a bounded LRU `Map` or TTL."],
    ["Why click the Collect Garbage button before each snapshot?", "So normal uncollected temporary allocations aren't mistaken for genuine leaks."]
  ],
  check: [
    ["Name the 4 most common frontend memory leaks.", "Forgotten listeners/timers/observers, detached DOM nodes, unbounded caches/arrays, and long-lived closures."],
    ["What shape should a healthy JS heap graph look like over time?", "A steady **sawtooth** returning to the same baseline after GC."]
  ],
  quiz: [
    ["Which size column tells you total memory freed if a leaked object is released?", "`Retained Size`."],
    ["Can `WeakMap` accept string keys?", "No — only objects (and non-registered symbols)."],
    ["What filter keyword in Chrome Heap Snapshots finds removed-but-pinned DOM elements?", "`Detached`."],
    ["Which API tears down multiple `window`/`document` listeners in one call?", "`AbortController` (`{ signal }` + `.abort()`)."]
  ],
  keys: [
    "4 common leaks: listeners/timers/observers, detached DOM, unbounded caches, closures.",
    "Use clean profile + GC + **3 Heap Snapshots** + **Retained Size** + **Retainers**.",
    "`AbortController` / `.disconnect()` / `clearInterval` for teardown; LRU for string caches; `WeakMap` for object keys.",
    "Re-verify a steady **sawtooth** heap baseline after every fix."
  ],
  moreKeys: [
    "Healthy memory rises and drops; leaks climb *even after manual GC*.",
    "Watch offline retry queues and `console.log` of large DOM trees."
  ],
  rule: "Prove leaks with three GC'd heap snapshots, follow the retainers chain to the root, and pair every setup with teardown.",
  portal: {
    good: [
      "4 classic leaks: uncleaned listeners/timers/observers, detached DOM nodes, unbounded caches, closures.",
      "Locate via clean profile + GC + **3-Snapshot Heap** (`Retained Size`, `Detached`, `Retainers`).",
      "Fix with `AbortController`, LRU caches (string keys) or `WeakMap` (object keys); confirm flat sawtooth."
    ],
    code: {
      lang: "javascript",
      tags: ["performance", "memory", "devtools", "debugging"],
      src: "const ac = new AbortController();\nwindow.addEventListener('resize', onResize, { signal: ac.signal });\n// teardown: ac.abort();"
    }
  }
});
