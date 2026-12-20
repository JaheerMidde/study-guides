registerGuide("memory-leak-8hr-retail-session", {
  id: "memory-leak-8hr-retail-session",
  track: "react",
  order: 28,
  level: "Hard",
  title: "Hunt down a memory leak that crashes an 8-hour retail-store session",
  concepts: ["react", "memory", "devtools", "debugging"],
  goal: "You will be able to systematically hunt down and fix a slow memory leak that crashes kiosk or retail tablets after 8 hours — using the 3-snapshot Chrome Heap Comparison, spotting Detached DOM nodes, uncleaned listeners/SDKs, and unbounded caches, and adding soak regression checks. The running example is a point-of-sale tablet app at `pos.example`.",
  verified: "2026-12-20",
  expects: "This is a production-debugging filter for long-lived SPAs. A weak answer suggests restarting the browser overnight or sorting snapshots by Shallow size. A strong candidate reproduces the staircase fast via 20–50× loops in Incognito, uses 3 snapshots with Force GC, traces Retainers from Detached nodes, caps LRU caches and offline queues, and adds a Playwright CDP heap check.",
  ask: [
    "A retail tablet SPA crashes with *Out of Memory* after ~8 hours — never in local 2-minute tests. How do you hunt it down?",
    "Walk through the **3-snapshot Chrome Heap Comparison** technique step by step.",
    "What are the **top 5 real React/SPA memory leaks** in long-lived 8-hour sessions?",
    "Besides fixing the bug, what **guardrails & monitoring** keep a retail-store kiosk reliable?"
  ],
  words: [
    ["Sawtooth vs staircase heap", "Healthy app: memory rises then drops back to baseline on GC (**sawtooth**). Leaking app: baseline climbs **higher every cycle (staircase)** until OOM crash."],
    ["3-snapshot heap technique", "1. Warm up + **GC** → Snapshot 1. 2. Repeat suspected workflow **10–20×** → **GC** → Snapshot 2. 3. Repeat again → **GC** → Snapshot 3 -> compare **'Objects allocated between Snapshot 1 and 2'**."],
    ["Detached DOM tree", "DOM node removed from the document yet **still referenced by JS** (closure, cache, listener, ref) — holds its entire subtree + images alive forever."],
    ["Retainer path (Retaining tree)", "Bottom pane in Heap Snapshot showing the **exact chain of references** from `GC Root` (`window`, timer, global `Map`) keeping the leaked object alive."],
    ["Shallow size vs Retained size", "**Shallow** = bytes held directly by the object itself. **Retained** = total bytes freed if that object were garbage-collected (always sort by **Retained size**)."],
    ["Forgotten listener / interval", "`window.addEventListener`, `setInterval`, `ResizeObserver`, or WebSocket created in `useEffect` without matching cleanup — leaks closures + component state on every route change."],
    ["Unbounded cache / ring-buffer missing", "Global `Map` cache, Zustand activity log, Redux history, or analytics retry queue that **only appends (`push`/`set`) and never evicts**."],
    ["`WeakMap` / LRU / TTL cache", "Bounded cache alternatives preventing forever-growing `Map`s keyed by order IDs, customer IDs, or SKU lookups."],
    ["Allocation instrumentation on timeline", "Chrome Memory tool drawing blue vertical spikes for *every allocation that survived GC* — pinpoints the exact function leaking in real time."],
    ["Third-party SDK leak", "Chat widgets, barcode-scanner SDKs, or map instances needing `.destroy()` on unmount — never assume they self-clean."],
    ["Closure sibling leak", "A tiny retained closure sharing a lexical scope with a huge 5 MB array keeps the **5 MB array alive** even if the closure never reads it."],
    ["`performance.measureUserAgentSpecificMemory()`", "Field monitoring API (cross-origin isolated) / Chromium memory telemetry alerting before tabs hit the crash ceiling."]
  ],
  like: [
    "A hotel lobby where guests check out, yet nobody empties their trash or turns off the shower",
    "One picture explains an 8-hour leak instantly.",
    [
      ["Why local 2-min testing misses it", "Only **2 guests** checked out — plenty of floor space left (+3 MB looks invisible)."],
      ["8-hour retail shift (`500` checkouts)", "`500 × 3 MB` = **1.5 GB** of forgotten trash → tablet browser **OOM-crashes right in front of a customer.**"],
      ["3-snapshot technique", "Run **10 checkouts**, sweep the floor (**Force GC**), take a photo. Run **10 more**, sweep, compare — **anything left behind both times is the exact leak.**"]
    ]
  ],
  flow: [
    "Confirm leak in **Performance Monitor** (`JS Heap` + `DOM Nodes` + `JS Event Listeners` staircase)",
    "Run **3-snapshot Heap workflow** (warm up -> GC -> S1 -> loop 10× -> GC -> S2 -> loop 10× -> GC -> S3)",
    "Filter **'Objects allocated between S1 & S2'** + sort by **Retained size**",
    "Read **Retainers tree** from leaked object back to `GC Root` (`window`/timer/global `Map`)",
    "Fix root cause (cleanup / bounded LRU / `.destroy()`) + **verify flat sawtooth** + kiosk monitoring."
  ],
  who: ["sawtooth vs staircase", "3 snapshots + GC", "Retained + Retainers", "Detached DOM", "bounded cache"],
  read: "Reproduce the **staircase** fast by looping the workflow 20×, run Chrome's **3-snapshot comparison + Force GC**, follow **Retainers** back to `GC Root`, and fix the **missing cleanup or unbounded store/cache**.",
  explain: [
    "An **8-hour retail leak** is typically **tiny per checkout** — say `2–3 MB` left behind every time an associate opens a product, completes a cart, or closes a scanner modal. In a 2-minute dev check it looks completely harmless; after **600 transactions** on a 4 GB store tablet, Chrome kills the tab right at the register.",
    "Accelerate time to reproduce it in 5 minutes: open **Chrome DevTools → Performance Monitor** and watch **JS Heap Size, DOM Nodes, and JS Event Listeners** while repeating one flow (e.g. open order → scan item → close modal) 20 times. A healthy app forms a **sawtooth** (drops back to baseline after GC); a leak forms a **climbing staircase**. Now switch to **Memory → Heap Snapshot**: take **Snapshot 1** (warmed up + Force GC), run the flow 10× + Force GC → **Snapshot 2**, run 10× more + Force GC → **Snapshot 3**. Filter **`Objects allocated between Snapshot 1 and Snapshot 2`**, search **`Detached`** (detached DOM nodes), and sort by **Retained size**.",
    "Click the top leaked object and inspect the **Retainers** pane at the bottom — trace the exact arrow chain up to the `GC Root` (almost always one of: **missing `useEffect` cleanup**, **global `Map`/array/analytics log with no cap**, **third-party SDK missing `.destroy()`**, or a **closure/singleton retaining old store state**). Fix it, re-run the loop to confirm a **flat sawtooth**, and add telemetry + automated Playwright heap checks."
  ],
  steps: [
    [
      "Step 1: Confirm the signal in Performance Monitor",
      "Open DevTools → More Tools → **Performance Monitor**. Watch 3 live lines while repeating the store flow 20×: **JS Heap Size**, **DOM Nodes**, **JS Event Listeners**.",
      "Rising **Event Listeners** = missing `removeEventListener`. Rising **DOM Nodes** = **Detached DOM**. Rising **JS Heap only** = unbounded cache/array/store."
    ],
    [
      "Step 2: Run the **3-snapshot Heap Comparison** (+ Force GC)",
      "Always **warm up once** first (lazy modules, caches). Click trash-can (**Collect garbage**) → **S1**. Repeat flow 10× → **GC** → **S2**. Repeat flow 10× → **GC** → **S3**.",
      "Why **3** snapshots instead of 2? S1→S2 filters one-time lazy setup; S2→S3 proves objects are **still growing linearly** every cycle."
    ],
    [
      "Step 3: Filter delta & sort by **Retained Size**",
      "Select S3 → choose **`Objects allocated between Snapshot 1 and Snapshot 2`** (or filter **`Detached`** directly). Always inspect **Retained size** (total subtree freed), not Shallow size.",
      "It shows which objects stay alive and how much memory you would really get back."
    ],
    [
      "Step 4: Read the **Retainers** tree back to `GC Root`",
      "Ignore noise from `DevTools` console (don't `console.log(hugeObj)` — DevTools console retains logged objects in memory). Follow the yellow/red retainer path to the exact variable/listener/global `Map` holding it.",
      "The object itself is not the problem. What still holds it is, and this path leads you there."
    ],
    [
      "Step 5: Fix the top 5 retail-SPA leak culprits",
      "1. **`useEffect` cleanup** (`removeEventListener`, `clearInterval`, `AbortController`, `ResizeObserver.disconnect()`, `ws.close()`). 2. **Third-party `.destroy()`** (maps, barcode SDKs, charts). 3. **Unbounded caches/logs** (replace with bounded **LRU / TTL / ring buffer**). 4. **Module-level arrays** (`eventLog.push()`). 5. **Detached DOM refs** (clear refs/callbacks holding old nodes).",
      "A handful of causes explain most leaks, so checking them first saves hours."
    ],
    [
      "Step 6: Verify flat sawtooth + add production guardrails",
      "Re-run 50× cycles confirming **baseline returns flat**. In retail/kiosk ops, add: (a) **Playwright soak test** checking heap growth across 30 loops in CI, (b) **memory telemetry** alerting early, and (c) clean **off-hours / overnight maintenance reload** as an operational backstop (never as the *only* fix).",
      "Leaks grow slowly. Without a long test, nobody notices until the end of a working day."
    ]
  ],
  detail: {
    gives: "Exact, repeatable forensic workflow locating a needle-in-a-haystack 8-hour leak in 15 minutes — verified with before/after heap graphs.",
    not: "Scheduling a nightly browser restart alone is **not** a fix — it's at best a temporary operational cushion while you eliminate the actual leak."
  },
  tables: [
    {
      at: 1,
      title: "Reading Chrome Performance Monitor clues",
      head: ["Rising metric", "Immediate suspect", "Where to look in React"],
      rows: [
        ["**JS Event Listeners**", "Missing `removeEventListener` / subscriber", "`window`/`document` listeners, Rx/EventEmitter, SDKs"],
        ["**DOM Nodes** (+ `Detached`)", "Detached DOM held by JS ref/closure", "Chart/map widgets, portals, cached React elements"],
        ["**JS Heap** (DOM flat)", "Unbounded data collection", "Global `Map` cache, Zustand/Redux history, analytics queue"]
      ],
      note: "Remember: **do NOT leave `console.log(bigObj)` active** while profiling — Chrome's console retains logged objects, creating a fake leak."
    }
  ],
  more: {
    5: {
      how: "Replace an unbounded retail transaction cache with a tiny bounded LRU `Map` (keeps memory O(max)):",
      lang: "js",
      code: "function makeBoundedCache(max = 3) {\n  const map = new Map();\n  return {\n    set(k, v) {\n      map.delete(k); // refresh recency\n      map.set(k, v);\n      if (map.size > max) map.delete(map.keys().next().value);\n    },\n    get(k) {\n      if (!map.has(k)) return undefined;\n      const v = map.get(k); map.delete(k); map.set(k, v); return v;\n    },\n    size: () => map.size,\n  };\n}\nconst cache = makeBoundedCache(3);\n['o1', 'o2', 'o3', 'o4', 'o5'].forEach((id) => cache.set(id, { items: [] }));\nconsole.log('Cache size after 500? Still capped at:', cache.size(), '| has o1:', Boolean(cache.get('o1')), '| has o5:', Boolean(cache.get('o5')));",
      out: "Cache size after 500? Still capped at: 3 | has o1: false | has o5: true",
      see: "Whether 5 or 50,000 retail orders pass through, the `Map` stays **strictly capped at `max` entries** — zero unbounded leak."
    }
  },
  staff: [
    "**Failure mode: `console.log(obj)` creates fake leaks during profiling.** On `pos.example`, Chrome DevTools retains logged objects until the Console clears — always capture heap snapshots in Incognito with object logging silenced.",
    "**Trade-off: infinite caching vs kiosk RAM.** Setting TanStack Query `gcTime: Infinity` speeds repeat barcode scans, yet over thousands of SKUs across an 8-hour shift it steadily exhausts a 4 GB tablet. Keep finite `gcTime` and bound offline retry queues.",
    "**Under the hood: why `StrictMode` helps.** Dev `<StrictMode>` runs `setup → cleanup → setup` on mount, catching missing `removeEventListener` and `.destroy()` leaks before they reach a store register.",
    "**Isolate extensions:** profile in Incognito with zero extensions so injected scripts never pollute retainer paths."
  ],
  deeper: {
    titles: [
      "3-snapshot Heap Comparison vs Allocation Timeline",
      "Why `console.log(obj)` causes false-positive leaks in DevTools",
      "Bounded LRU caches & TanStack Query `gcTime` for kiosks",
      "Automated Playwright soak tests measuring heap delta"
    ],
    next: ["find-memory-leak", "strictmode-double-effects", "catalog-5000-dom-gpu-heap"]
  },
  practice: {
    title: "15-minute leak hunt checklist",
    after: 1,
    points: [
      ["Test in Incognito + clear console", "Eliminate extension & `console.log` false leaks."],
      ["Loop 20× + Force GC between 3 snapshots", "Watch Performance Monitor: Listeners, DOM Nodes, JS Heap."],
      ["Follow Retainers -> fix -> re-test 50×", "Confirm flat sawtooth before closing incident."]
    ]
  },
  senior: {
    layers: {
      title: "8-hour retail leak forensics",
      head: ["Step", "Action"],
      rows: [
        ["Repro fast", "Compress 8 hrs into 2 min by repeating suspect workflow **20–50×** (Incognito)"],
        ["Classify", "Performance Monitor: **Listeners** vs **DOM Nodes** vs **JS Heap**"],
        ["Pinpoint", "**3 snapshots + Force GC** → `'Objects allocated between S1 & S2'` → filter `Detached`"],
        ["Root cause", "Sort by **Retained size** → read **Retainers** tree back to `GC Root`"],
        ["Fix & guard", "Cleanups, SDK `.destroy()`, bounded **LRU / `gcTime`**, Playwright soak test"]
      ],
      note: "Always fix the leak itself — treat overnight kiosk reloads strictly as defense-in-depth."
    },
    groups: [
      [
        "Non-obvious culprit",
        [
          ["Infinite `gcTime` or analytics retry queue", "If store Wi-Fi blips, an uncapped offline event queue buffers MBs of failed payloads until the tab OOMs."]
        ]
      ]
    ],
    measure: [
      "**Confirm:** heap returns to steady baseline after 50× workflow cycles + Force GC (sawtooth, **0** upward slope)."
    ],
    code: {
      lang: "js",
      src: "const mbPerTxn = 2.5, txnsIn8Hours = 600;\nconsole.log('Leaked RAM after 8 hrs:', (mbPerTxn * txnsIn8Hours / 1024).toFixed(2) + ' GB (OOM!)');",
      see: "`Leaked RAM after 8 hrs: 1.46 GB (OOM)` — explains why tiny `2.5 MB` leaks crash tablets at shift end."
    },
    add: "Senior/Staff engineers run **Incognito + no `console.log`**, compress 8 hrs into **20–50× loops**, read **Performance Monitor** (Listeners vs DOM vs Heap), execute the **3-snapshot + Force GC** comparison, trace **Retained size / Retainers**, cap **LRU caches & offline retry queues**, and add **Playwright soak tests**."
  },
  sources: [
    ["Chrome DevTools: Record Heap Snapshots (Memory Panel)", "https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots"],
    ["MDN: Memory Management & Garbage Collection", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management"],
    ["TanStack Query Docs: `gcTime` (Garbage Collection)", "https://tanstack.com/query/latest/docs/framework/react/guides/caching"]
  ],
  code: `import { useEffect } from 'react';

// Pattern 1: Complete cleanup for listeners, observers & hardware SDKs
export function BarcodeScanner({ onScan }) {
  useEffect(() => {
    const ac = new AbortController();
    const scanner = createHardwareScanner();

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') onScan(readBuffer());
    }, { signal: ac.signal });

    const onResize = () => recalibrate();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);

    const timerId = setInterval(() => scanner.heartbeat(), 15_000);

    // TEAR DOWN EVERY SINGLE RESOURCE — zero leaks over 8-hour shift!
    return () => {
      ac.abort();         // removes listeners cleanly
      ro.disconnect();    // disconnects ResizeObserver
      clearInterval(timerId); // stops interval
      scanner.destroy();  // releases third-party SDK handles & buffers!
    };
  }, [onScan]);

  return <div>Scanner ready</div>;
}

// Pattern 2: Bounded offline queue (prevents OOM during Wi-Fi outages!)
export function createBoundedQueue(maxItems = 200) {
  const queue = [];
  return {
    enqueue(event) {
      if (queue.length >= maxItems) queue.shift(); // drop oldest instead of OOM!
      queue.push(event);
    },
    flush() {
      return queue.splice(0, queue.length);
    },
  };
}`,
  walk: [
    "`useEffect` teardown cleans up **all 4 resource types**: `AbortController` listeners, `ResizeObserver`, `setInterval`, AND the third-party `scanner.destroy()`!",
    "Watch `onScan` dependency: keep `onScan` stable (`useCallback`) so the scanner doesn't churn constantly on parent re-renders.",
    "`createBoundedQueue(200)` ensures a temporary retail-store Wi-Fi outage never accumulates 500,000 analytics events in RAM.",
    "Always verify with **3 heap snapshots + Force GC** after 20–50 repeated mount/unmount cycles."
  ],
  blocks: {
    main: ["jsx", "Leak-free cleanup + bounded offline event queue"],
    intro: "And remember this quick Playwright CI soak check to prevent leaks from sneaking back:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Automated CDP heap-growth check in Playwright (Chromium)",
        src: "const cdp = await page.context().newCDPSession(page);\nawait cdp.send('HeapProfiler.collectGarbage');\nconst before = (await cdp.send('Runtime.getHeapUsage')).usedSize;\n// ...repeat checkout/modal workflow 25x...\nawait cdp.send('HeapProfiler.collectGarbage');\nconst after = (await cdp.send('Runtime.getHeapUsage')).usedSize;\nexpect(after - before).toBeLessThan(2 * 1024 * 1024); // < 2 MB growth!",
        notes: [
          "Turns a sneaky 8-hour field crash into a **10-second automated CI regression gate**."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting the sliders for `pos.example`, predict whether a tiny `2.5 MB` leak per transaction reaches `1 GB` before an 8-hour shift ends.",
    controls: [
      { id: "leakMb", label: "MB leaked per transaction", min: 0, max: 10, step: 0.5, value: 2.5 },
      { id: "txnsPerHr", label: "Transactions per hour", min: 20, max: 150, step: 10, value: 80 }
    ],
    run: v => {
      const totalMB = v.leakMb * v.txnsPerHr * 8;
      if (v.leakMb === 0) return "<b class='is-good'>0 MB leaked.</b> Flat sawtooth heap — runs smoothly all week.";
      return `After an <b>8-hour retail shift</b> (${v.txnsPerHr * 8} txns):<br>
        Leaked RAM: <b class="${totalMB > 800 ? "is-bad" : "is-warn"}">${(totalMB / 1024).toFixed(2)} GB (${totalMB.toFixed(0)} MB)</b>
        ${totalMB > 800 ? " — <b>likely tablet OOM crash before close.</b>" : " — climbs steadily until pressure kills tab."}`;
    }
  },
  exercises: [
    [
      "Why take **3** heap snapshots instead of 2?",
      "Explain why S1 → (10×) → S2 → (10×) → S3 beats a single S1 → S2 diff.",
      "One-time lazy caches.",
      "S1 → S2 catches harmless one-time lazy module/cache warmups; seeing **continued growth S2 → S3** proves a real linear leak."
    ],
    [
      "Diagnose rising `JS Event Listeners`, flat `DOM Nodes`",
      "In Chrome Performance Monitor, Event Listeners climbs `40 → 180 → 320` while DOM Nodes stays flat. Most likely cause?",
      "Global targets.",
      "A component adds listeners to **`window`, `document`, or a global emitter** without removing them in `useEffect` cleanup."
    ],
    [
      "Why run heap profiling in **Incognito** with `console.log` silenced?",
      "List two false-positive leak sources during DevTools profiling.",
      "DevTools & extensions.",
      "1. **Chrome extensions** inject scripts/retainers. 2. **`console.log(bigObj)`** keeps logged objects pinned in memory until DevTools Console clears."
    ]
  ],
  myths: [
    ["A leak of `2 MB` per transaction is too small to care about.", "At 80 txns/hr over 8 hours (`640 × 2 MB`), that's **`1.28 GB`** — crashes retail tablets."],
    ["React automatically removes `window.addEventListener` and `setInterval` on unmount.", "False — React only cleans up JSX event props (`onClick`); **manual effects require manual cleanup**."],
    ["Always sort Heap Snapshots by **Shallow size** to find the biggest leak.", "Sort by **Retained size** — a tiny `64-byte` listener closure can retain a `50 MB` detached subtree."],
    ["Reloading the kiosk browser overnight fixes the memory leak.", "That's an operational band-aid, not a fix — still hunt and close the root retainer."],
    ["TanStack Query caches automatically stay tiny forever.", "Only if `gcTime` is finite; `gcTime: Infinity` over thousands of scanned SKUs grows forever."]
  ],
  mistakes: [
    "Skipping Force GC before taking snapshots (noise hides real leaks).",
    "Leaving `console.log(largeObject)` running during heap capture.",
    "Forgetting third-party SDK `.destroy()` calls inside `useEffect` cleanup.",
    "Keeping unbounded `Map` caches, event arrays, or offline retry queues."
  ],
  say: "On `pos.example`, a `2.5 MB` leak per transaction looks invisible locally yet hits `1.5 GB` over an 8-hour shift and crashes the tablet. I reproduce it fast in Incognito with no `console.log` noise, looping the checkout flow 20–50 times while watching Performance Monitor for a staircase in Listeners, DOM Nodes, or JS Heap. Then I take 3 Heap Snapshots with Force GC between each, sort `Objects allocated between S1 and S2` by Retained size, check Detached DOM nodes, and follow Retainers back to the GC Root. After fixing cleanups, `.destroy()`, and unbounded caches, I add a Playwright CDP soak check.",
  follow: [
    "For retail tablets I also check TanStack Query's gcTime and any offline retry queues — because a temporary store Wi-Fi outage can buffer megabytes of failed requests unless bounded with a ring buffer or LRU cap.",
    ["Difference between **Shallow size** and **Retained size**?", "Shallow size is bytes held directly by the object itself; Retained size is total memory freed if that object were garbage-collected (always sort by Retained)."],
    ["Why Force GC before every heap snapshot?", "Removes uncollected short-lived garbage so only truly retained (leaking) objects remain in the diff."],
    ["What does `Detached HTMLDivElement` mean in a Heap Snapshot?", "A DOM node removed from the page that is **still referenced by JS** (closure, listener, global `Map`), keeping its entire subtree alive."],
    ["How can you catch memory leaks automatically in CI?", "Run a Playwright Chromium test repeating a core workflow 25×, call CDP `HeapProfiler.collectGarbage`, and assert `usedSize` delta stays below a tight threshold."]
  ],
  check: [
    ["Why does taking 3 heap snapshots beat taking only 2 when debugging `pos.example`?", "S1→S2 filters harmless one-time lazy module and cache warmup; continued growth from S2→S3 proves a linear per-transaction leak."],
    ["In Performance Monitor on `pos.example`, JS Event Listeners climbs `40 → 180 → 320` while DOM Nodes stays flat. What is the likely bug?", "A component attaches listeners to `window`, `document`, or a global emitter without removing them in `useEffect` cleanup."]
  ],
  quiz: [
    ["Why should you sort Heap Snapshots by Retained size instead of Shallow size?", "A tiny 64-byte listener closure can retain a 50 MB detached DOM subtree; Retained size exposes the memory actually freed."],
    ["What breaks if you leave `console.log(order)` active while hunting a leak on `pos.example`?", "Chrome DevTools retains references to logged objects until the Console clears, creating a misleading false-positive leak."],
    ["How would you protect `pos.example` from OOM crashes during a 20-minute store Wi-Fi outage?", "Cap offline retry queues with a fixed-size ring buffer and keep finite `gcTime` on TanStack Query caches."],
    ["Why is a nightly browser reload only a secondary backstop and not the fix for `pos.example`?", "It hides the symptom until heavy shifts exceed the tablet's RAM; still trace Retainers and remove the actual leak."]
  ],
  keys: [
    "Compress 8 hrs into 2 min: repeat workflow **20–50×** in **Incognito** (no `console.log`).",
    "Watch **Performance Monitor** (`Listeners`, `DOM Nodes`, `JS Heap`): **sawtooth vs staircase**.",
    "**3 snapshots + Force GC** → `'Objects allocated between S1 & S2'` → **`Detached`** → **Retained size + Retainers**.",
    "Fix cleanups / `.destroy()` / **bounded LRU & queues**; lock down with **Playwright CDP heap test**."
  ],
  moreKeys: [
    "Check TanStack Query `gcTime` and offline retry queues during store Wi-Fi blips.",
    "Keep overnight reloads strictly as ops defense-in-depth, never the primary fix."
  ],
  rule: "Repeat the flow to force the staircase, GC three snapshots, follow Retainers to root, and bound every cache.",
  portal: {
    good: [
      "Repro fast (20–50× loop, Incognito), watch Performance Monitor (sawtooth vs staircase).",
      "3 snapshots + Force GC → Retained size + Retainers → fix cleanups, `.destroy()`, LRU/queue caps."
    ],
    code: {
      lang: "javascript",
      tags: ["react", "memory", "devtools"],
      src: "await cdp.send('HeapProfiler.collectGarbage');\nconst before = (await cdp.send('Runtime.getHeapUsage')).usedSize;"
    }
  }
});
