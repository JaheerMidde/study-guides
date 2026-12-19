registerGuide("web-workers-offscreencanvas", {
  id: "web-workers-offscreencanvas",
  track: "platform",
  order: 3,
  level: "Medium",
  title: "Web Workers: moving work off the main thread (and OffscreenCanvas)",
  concepts: ["performance", "browser-apis", "concurrency", "canvas"],
  goal: "You will be able to **keep your UI buttery at 60 fps during heavy CPU work** using **Web Workers & `OffscreenCanvas`** — mastering **what workers can/cannot touch (NO DOM!)**, **Structured Clone copy tax vs zero-copy Transferables (`ArrayBuffer`)**, **Shared vs Dedicated vs Service Workers**, **Comlink ergonomics**, and **when NOT to spin up a worker**!",
  expects: "Classic frontend performance & browser-internals question! Interviewers check: **workers have NO DOM/window access**, **Structured Clone copies huge buffers slowly unless you use Transferables (`postMessage(buf, [buf])`)**, **Dedicated vs Shared vs Service Worker**, **`OffscreenCanvas` rendering charts/video off-thread**, and **serialization overhead (don't move tiny 1ms loops to a worker!)**!",
  ask: [
    "When should you use a **Web Worker**, and **what can it NOT access**?",
    "Compare **Structured Clone** vs **Transferable objects** (`ArrayBuffer`, `OffscreenCanvas`).",
    "What is **`OffscreenCanvas`**, and how do **Dedicated, Shared, and Service Workers** differ?"
  ],
  words: [
    ["Web Worker", "JavaScript running on a **separate background OS thread** — heavy CPU work never freezes clicks, typing, or **INP**!"],
    ["Main thread", "Single thread running **UI JS, event handlers, Layout, Paint, and DOM** — any task `> 50ms` hurts responsiveness!"],
    ["No DOM access", "Workers **cannot touch `document`, `window`, or DOM nodes** — communicate strictly via async **`postMessage()`**!"],
    ["Structured Clone (copy)", "Default `postMessage(data)` **deep-copies** objects/arrays across threads — **slow for 50 MB buffers!**"],
    ["Transferable objects", "`postMessage(buf, [buf])` transfers **ownership in `O(1)` (~0 ms, zero copy!)** — original buffer becomes **detached (`byteLength === 0`)**!"],
    ["`OffscreenCanvas`", "Transfers a `<canvas>` drawing surface **into a Web Worker** (`transferControlToOffscreen()`) so heavy 2D/WebGL charts render off-thread at **60 fps**!"],
    ["Dedicated Worker", "Owned by **one tab** (`new Worker('w.js')`) — dies when that tab closes. Best for heavy crunching!"],
    ["Shared Worker", "Shared by **multiple same-origin tabs** — great for 1 shared socket/cache (check older mobile support)."],
    ["Service Worker", "**Programmable network proxy** surviving tab closes (offline cache, push) — **NOT** for heavy CPU math!"],
    ["`Comlink`", "Tiny Google library wrapping messy `postMessage` into clean **`await worker.parseCsv(text)`** RPC promises!"],
    ["`SharedArrayBuffer`", "True shared memory between threads — requires **cross-origin isolation headers (`COOP` + `COEP`)** (Spectre mitigation!)."],
    ["Worker overhead", "Spinning up a worker + copying data takes a few ms — **don't bother for work taking `< 5–10ms`!**"]
  ],
  like: [
    "Sending heavy spreadsheets to a back-office analyst so the front desk stays smiling",
    "Customers at the counter never stand frozen waiting for someone to sort 100,000 rows!",
    [
      ["Main thread", "The **front reception desk** — handles clicks, typing, animations, and handing out screens (`DOM`)."],
      ["Web Worker", "The **back-office analyst** crunching PDFs, CSVs, images, or crypto in parallel — **cannot paint the lobby walls (`no DOM`)**!"],
      ["Transferable (`[buf]`)", "**Handing over the physical binder (`O(1)`)** instead of photocopying 500 pages — once handed over, your desk copy is **empty (`detached`)**!"]
    ]
  ],
  flow: [
    "**Heavy CPU task (`> 50ms`)** found in DevTools Performance (CSV parse, image filter, search index, crypto, WASM, chart draw)",
    "**Keep UI responsive:** spawn **1 reusable Dedicated Worker** (don't spawn per keystroke!) — **`new Worker(new URL('./w.js', import.meta.url), { type: 'module' })`**",
    "**Send data fast:** small JSON → Structured Clone; **huge binary / canvas → Transferable `[buffer]`** (zero-copy `O(1)`!)",
    "**Handle cancel/errors:** handle **`worker.onerror`**, cancel stale work (version ID / `worker.terminate()`), call **`worker.terminate()`** on unmount!"
  ],
  who: ["Off main thread", "NO DOM access", "Transferables (`O(1)`)", "`OffscreenCanvas`", "Only if `> ~15–50ms`"],
  read: "**Move sustained CPU work (`> 50ms`) off the main thread**, **transfer huge `ArrayBuffer`/`OffscreenCanvas` instead of copying**, **reuse workers**, and **never wrap tiny 1ms math in a worker!**",
  explain: [
    "JavaScript on the main thread shares the exact same lane as **clicks, typing, scroll handlers, Layout, and Paint**. One `300ms` `JSON.parse`, image resize, fuzzy-search index build, or PDF render freezes the entire page (**terrible INP!**). A **Web Worker** runs JavaScript on a **separate background thread** so typing and animations stay silky at **60 fps** — trading off **zero DOM/window access** and async **`postMessage()`** communication.",
    "**Understand the #1 performance trap:** `postMessage(bigArray)` uses **Structured Clone** — **deep-copying 50 MB** across threads freezes the main thread *anyway*! For large binary data (`ArrayBuffer`, `ImageBitmap`, `MessagePort`), pass them in the **Transferable list**: `worker.postMessage({ buf }, [buf])`. Ownership transfers in **`O(1)` (zero copy!)**, and the sender's buffer immediately becomes **detached (`byteLength === 0`)**! The exact same trick powers **`OffscreenCanvas`**: call `canvas.transferControlToOffscreen()` and draw heavy WebGL/2D charts/video frames entirely inside the worker!",
    "**Know when NOT to use a worker:** spawning a worker and marshaling messages carries real overhead. Don't move a `2ms` sort into a worker! Reuse a small persistent worker (or tiny pool) for **sustained work `> ~50ms`**, always handle **`worker.onerror`**, and terminate idle/unmounted workers with **`worker.terminate()`**!"
  ],
  steps: [
    [
      "Profile first — move **only genuinely heavy CPU work (`> 50ms`)**",
      "Great wins: CSV/JSON parsing, fuzzy search indexing, image compression/filters, crypto/hashing, video/audio, **WASM**, heavy charts (**`OffscreenCanvas`**).",
      "Tiny `1ms` tasks actually get **slower** once you pay thread-startup + `postMessage` serialization cost!"
    ],
    [
      "Pick the **right Worker type**",
      "**Dedicated Worker** (1 tab, heavy CPU) | **Shared Worker** (multi-tab coordination) | **Service Worker** (offline HTTP proxy, NOT heavy math!).",
      "Using a Service Worker for 500ms CPU loops blocks fetch interception for your whole site!"
    ],
    [
      "Avoid **Structured Clone copying** on big binaries",
      "Pass **`ArrayBuffer`**, **`ImageBitmap`**, or **`OffscreenCanvas`** in the **2nd argument transfer list**: `postMessage(msg, [buf])`.",
      "Zero-copy **`O(1)`** handoff — sender buffer becomes **detached (`byteLength === 0`)**!"
    ],
    [
      "Use **`OffscreenCanvas`** for heavy 2D / WebGL rendering",
      "`const off = canvas.transferControlToOffscreen(); worker.postMessage({ canvas: off }, [off]);` — run `requestAnimationFrame` inside the worker!",
      "Charts and 3D scenes stay at **60 fps even while React reconciles heavy main-thread UI!**"
    ],
    [
      "Add ergonomics (**`Comlink`**) + stale-job cancellation",
      "Match requests with **`jobId`** (ignore superseded search-index results!) or wrap `postMessage` with **`Comlink`** (`await api.sort(rows)`).",
      "Keeps worker code readable like normal async functions with strict TypeScript types."
    ],
    [
      "Handle **`onerror`**, **`messageerror`**, and **`terminate()`**",
      "Reuse 1 worker rather than spawning per click; always attach `worker.onerror` (else silent crashes hang Promises!) and call **`worker.terminate()`** on unmount.",
      "Prevents leaked OS threads and hanging spinners when a worker throws."
    ]
  ],
  detail: {
    gives: "Responsive typing, clicks, and 60 fps animations (**better INP!**) even during heavy parsing, crypto, WASM, or chart drawing.",
    not: "Workers **cannot** read/write DOM, `window`, `document`, `localStorage`, or React refs — keep UI updates on the main thread!"
  },
  tables: [
    {
      at: 2,
      title: "Dedicated vs Shared vs Service Worker",
      head: ["Type", "Scope", "Lifecycle", "Best use case"],
      rows: [
        ["**Dedicated Worker**", "**1 tab**", "Lives with tab", "CSV/image/search/WASM/`OffscreenCanvas`"],
        ["**Shared Worker**", "**All same-origin tabs**", "Lives while any tab open", "1 shared socket / state coordinator"],
        ["**Service Worker**", "**Origin scope**", "Event-driven (even tabs closed!)", "**Offline cache proxy**, push notifications"]
      ],
      note: "For **`SharedArrayBuffer`** true shared memory, servers must send **`COOP: same-origin`** + **`COEP: require-corp`**!"
    }
  ],
  more: {
    3: {
      how: "Run this proof in Node/Browser — watch a **Transferable `ArrayBuffer`** drop to **`byteLength: 0`** on the sender (zero-copy move!):",
      lang: "js",
      code: "const buf = new ArrayBuffer(1024);\nconsole.log('before transfer bytes:', buf.byteLength);\n// In a real Worker call: worker.postMessage(buf, [buf]);\n// (Same spec-compliant transfer via MessageChannel or structuredClone!)\nconst copy = structuredClone(buf, { transfer: [buf] });\nconsole.log('after transfer sender bytes:', buf.byteLength, '| receiver bytes:', copy.byteLength);",
      out: "before transfer bytes: 1024\nafter transfer sender bytes: 0 | receiver bytes: 1024",
      see: "Ownership **moved in `O(1)` with zero byte copying** — sender's buffer is now **detached (`0` bytes)**!",
      trade: "Because the sender loses access, transfer only when the sender no longer needs that buffer!"
    }
  },
  staff: [
    "**Don't forget `vite` / bundler worker syntax:** `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })` bundles cleanly with zero hacky plugins in Vite & Webpack 5!",
    "**Watch `OffscreenCanvas` + `ResizeObserver`:** once transferred, the worker owns drawing — **listen to `ResizeObserver` on the main thread** and post `{ width, height }` updates to the worker to resize the offscreen canvas cleanly!",
    "**Only use `SharedArrayBuffer` when truly necessary** — enabling `COOP: same-origin` + `COEP: require-corp` breaks third-party iframes/images/OAuth popups lacking matching `CORP`/`COEP` headers!",
    "**Keep message payloads small & coarse:** don't send 10,000 tiny `postMessage` calls per second (overhead adds up!); **batch results** back to the main thread once per frame!"
  ],
  deeper: {
    titles: [
      "**Structured Clone** copy cost vs **Transferable `ArrayBuffer` (`O(1)`)**",
      "**`OffscreenCanvas`** off-thread 2D/WebGL rendering + `ResizeObserver`",
      "Dedicated vs Shared vs Service Worker boundaries",
      "**`SharedArrayBuffer`** & **`COOP`/`COEP`** cross-origin isolation trade-offs"
    ],
    next: ["observer-apis-four", "streams-api-streaming-fetch", "webassembly-when-it-wins"]
  },
  practice: {
    title: "Web Worker quick decisions",
    after: 1,
    points: [
      ["Move if `> 50ms` CPU", "Parsing, indexing, image resize, crypto, WASM, heavy canvas."],
      ["Transfer big bytes", "`postMessage(buf, [buf])` (**`O(1)` zero-copy**, sender detaches!)."],
      ["Keep clean lifecycle", "1 reusable worker, `onerror` handler, **`terminate()`** on unmount."]
    ]
  },
  senior: {
    layers: {
      title: "Main-thread offload decision table",
      head: ["Option", "When to pick", "Watch out for"],
      rows: [
        ["Stay on main thread", "Work `< 5–10ms`", "Don't add thread overhead for nothing"],
        ["Dedicated Worker", "Heavy CPU **`> 50ms`** (1 tab)", "Structured Clone copy tax on big arrays"],
        ["Transferables (`[buf]`)", "Large binary / **`OffscreenCanvas`**", "Sender buffer becomes **detached (`0 B`)**"],
        ["`SharedArrayBuffer`", "WASM threads / ultra-low latency", "Requires **`COOP` + `COEP`** (breaks embeds!)"]
      ],
      note: "Consider **`Comlink`** for clean Promise/TS RPC over `postMessage`!"
    },
    groups: [
      [
        "Non-obvious header side effect",
        [
          ["Turning on `COOP` + `COEP` for `SharedArrayBuffer`", "Instantly **breaks third-party images, ads, analytics & OAuth popups** that don't send matching `CORP` headers!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Performance panel — verify long `> 50ms` yellow JS blocks moved off the **Main** track onto the **Worker** track (**better INP!**)."
    ],
    code: {
      lang: "js",
      src: "const offscreen = canvas.transferControlToOffscreen();\nworker.postMessage({ canvas: offscreen }, [offscreen]);\n// Main thread stays 100% free while worker renders 60 fps WebGL/charts!",
      see: "Transferring **`OffscreenCanvas`** decouples rendering frames completely from React!"
    },
    add: "Senior engineers **measure before offloading (`> 50ms`)**, distinguish **Dedicated/Shared/Service Workers**, use **zero-copy Transferables (`byteLength → 0`) & `OffscreenCanvas`**, flag **`COOP`/`COEP` breaking 3rd-party embeds** for `SharedArrayBuffer`, handle **`onerror` + `terminate()`**, and reach for **`Comlink`**."
  },
  sources: [
    ["MDN: Using Web Workers", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers"],
    ["MDN: Transferable Objects", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects"],
    ["MDN: `OffscreenCanvas`", "https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas"]
  ],
  code: `// Worker RPC helper pattern: request IDs + error handling + clean terminate!
function createJobTracker() {
  let seq = 0;
  const pending = new Map();
  return {
    register(resolve, reject) {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      return id;
    },
    settle(msg) {
      const job = pending.get(msg.id);
      if (!job) return;
      pending.delete(msg.id);
      if (msg.error) job.reject(new Error(msg.error));
      else job.resolve(msg.result);
    },
    failAll(err) {
      for (const job of pending.values()) job.reject(err);
      pending.clear();
    },
  };
}

const tracker = createJobTracker();
const id = tracker.register(r => console.log("worker result:", r), console.error);
tracker.settle({ id, result: { rows: 50000 } });`,
  walk: [
    "Maps each async request to a unique **`id`** — essential when sending multiple jobs to one reusable worker!",
    "`failAll(err)` rejects every waiting Promise cleanly if `worker.onerror` fires (no hung spinners!).",
    "In real apps, **`Comlink`** generates this exact Promise RPC boilerplate cleanly for you.",
    "Remember to pass **`[arrayBuffer]`** in `postMessage(msg, [arrayBuffer])` for large binary inputs!"
  ],
  blocks: {
    main: ["js", "Reusable Web Worker job tracker (Promise RPC pattern)"],
    intro: "Compare the **classic `vite`/ESM worker instantiation** line:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Modern bundler-friendly module Worker syntax",
        src: "const syntax = \"new Worker(new URL('./heavy.worker.ts', import.meta.url), { type: 'module' })\";\nconsole.log('supports ESM:', syntax.includes(\"type: 'module'\"));",
        out: "supports ESM: true",
        notes: [
          "Works natively in **Vite, Webpack 5, and modern browsers** with full code-splitting & tree-shaking!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "ms", label: "CPU task duration (ms)", min: 1, max: 500, value: 180 },
      { id: "mb", label: "Binary payload size (MB)", min: 0, max: 50, value: 20 },
      { id: "transfer", label: "Use Transferable [buf]? (0=copy, 1=transfer)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.ms < 15) return `<b style='color:#fbbf24'>STAY ON MAIN THREAD (${v.ms} ms):</b> Worker startup/messaging overhead outweighs a tiny task!`;
      if (v.mb >= 10 && !v.transfer) return `<b style='color:#f87171'>COPY BOTTLENECK!</b> Structured Clone deep-copies <b>${v.mb} MB</b> — pass <code>[buf]</code> in transfer list for O(1) zero-copy!`;
      return `<b style='color:#4ade80'>OFFLOAD TO DEDICATED WORKER (${v.ms} ms):</b> Main thread stays 60 fps! ${v.mb ? `Transferred <b>${v.mb} MB</b> in O(1) (sender detached).` : ""}`;
    }
  },
  exercises: [
    [
      "Why can a Web Worker **not** run `document.querySelector('#chart').innerHTML = ...`?",
      "What browser globals do workers lack?",
      "Thread safety.",
      "The **DOM is NOT thread-safe** — workers have **no `document`, `window`, or DOM access**! Send minimal data back via `postMessage` (or transfer an **`OffscreenCanvas`**!)."
    ],
    [
      "You run `worker.postMessage(buf)` with a `40 MB ArrayBuffer`, and your UI *still* freezes for `120ms`. Why?",
      "What did `postMessage` do by default?",
      "Structured Clone copy!",
      "Default `postMessage` **deep-copies all 40 MB**! Fix with **`worker.postMessage(buf, [buf])`** — transfers ownership in **`O(1)`** (sender becomes `byteLength === 0`)."
    ],
    [
      "Why shouldn't you use a **Service Worker** to compress 20 MB photos in the background?",
      "What is a Service Worker's main job?",
      "Network proxy.",
      "Service Workers are **event-driven network proxies** that get killed between events — blocking one delays fetches! Use a **Dedicated Worker** for heavy CPU work."
    ]
  ],
  myths: [
    ["Move every loop and sort into a Web Worker for speed.", "False — **thread + serialization overhead** makes tiny `< 10ms` tasks *slower*!"],
    ["Web Workers can manipulate DOM nodes directly in the background.", "False — **NO DOM access** (use `postMessage` or **`OffscreenCanvas`**!)."],
    ["`postMessage(bigBuffer)` shares memory automatically with zero cost.", "False — **Structured Clone copies!** Pass **`[bigBuffer]`** as Transferable (or `SharedArrayBuffer` with `COOP`/`COEP`)."],
    ["After transferring `buf`, both main thread and worker can still read `buf`.", "False — the **sender's buffer is detached (`byteLength === 0`)**!"],
    ["Service Workers are meant for heavy CPU image/video processing.", "False — use **Dedicated Workers** for CPU work; Service Workers are for **HTTP caching/offline**."]
  ],
  mistakes: [
    "Spawning a brand-new `new Worker()` on every keystroke instead of reusing 1 worker.",
    "Forgetting `worker.onerror` (errors silently hang waiting Promises!).",
    "Forgetting `worker.terminate()` on component unmount.",
    "Enabling `COOP`/`COEP` headers for `SharedArrayBuffer` without testing third-party embeds/OAuth."
  ],
  say: "Web Workers move sustained CPU work — generally over 50 milliseconds, like CSV parsing, search indexing, image filters, crypto, or WASM — onto a background thread so the main thread stays responsive for clicks, animations, and INP. Workers cannot touch the DOM, window, or localStorage; they communicate strictly via async postMessage. A huge trap is that postMessage deep-copies via Structured Clone, so sending a 40 MB ArrayBuffer freezes the UI anyway — fixing it requires passing the buffer in the Transferable list for zero-copy O(1) ownership handoff, after which the sender's buffer is detached to zero bytes. That same transfer mechanism powers OffscreenCanvas, letting heavy 2D or WebGL charts render at 60 fps off the main thread. I use Dedicated Workers for CPU work (never Service Workers, which are network proxies), reuse one worker with error handling and terminate() on unmount, use Comlink for ergonomic Promise RPC, and note that SharedArrayBuffer requires COOP/COEP headers that can break third-party embeds.",
  follow: [
    "For small tasks under roughly 5 to 10 milliseconds, I keep them right on the main thread because worker creation and message-passing overhead outweigh any benefit.",
    ["Difference between **Structured Clone**, **Transferables**, and **`SharedArrayBuffer`**?", "**Structured Clone** = deep copy (slow for MBs); **Transferables** = zero-copy `O(1)` ownership **move** (sender detaches!); **`SharedArrayBuffer`** = true shared memory (needs **`COOP` + `COEP`** headers!)."],
    ["What happens to **`buf.byteLength`** on the main thread right after `worker.postMessage(buf, [buf])`?", "It immediately becomes **`0`** (the buffer is **detached**!)."],
    ["What is **`OffscreenCanvas`**?", "A canvas whose drawing context transfers into a **Web Worker**, letting 2D/WebGL frames render smoothly off the main thread!"],
    ["Why **reuse one Worker** instead of creating one per button click?", "Worker startup allocates a fresh JS realm/OS thread (~5–30 ms + MBs RAM) — reusing + **`jobId`** tracking is dramatically faster and safer."]
  ],
  check: [
    ["Can a **Web Worker** directly call **`document.getElementById()`**?", "**NO** — zero DOM/window access (communicate via `postMessage` or **`OffscreenCanvas`**!)."],
    ["How do you send a **`40 MB ArrayBuffer`** to a worker **without deep-copying it**?", "Pass it as a **Transferable**: **`worker.postMessage(buf, [buf])`** (`O(1)` move; sender detaches to `0` bytes!)."]
  ],
  quiz: [
    ["Which Worker type is best for **heavy CSV/image/WASM crunching**?", "**Dedicated Worker** (NOT Service Worker!)."],
    ["What happens to a **transferred `ArrayBuffer`** on the sending side?", "It becomes **detached** (`byteLength === 0`)."],
    ["Which two HTTP headers are required to enable **`SharedArrayBuffer`**?", "**`COOP: same-origin`** and **`COEP: require-corp`** (warning: breaks un-CORP'd embeds!)."],
    ["What API moves **heavy `<canvas>` / WebGL rendering** into a Web Worker?", "**`OffscreenCanvas`** (`canvas.transferControlToOffscreen()`)."]
  ],
  keys: [
    "**Offload sustained CPU (`> 50ms`)** to keep **INP & 60 fps** crisp — skip `< 10ms` work!",
    "**NO DOM access**; use **Transferables (`[buf]`)** for `O(1)` zero-copy binary & **`OffscreenCanvas`**!",
    "**Dedicated** (CPU) vs **Shared** (multi-tab) vs **Service** (HTTP cache proxy).",
    "**Lifecycle:** reuse worker, attach **`onerror`**, **`terminate()`** on unmount; `Comlink` for clean RPC."
  ],
  moreKeys: [
    "`SharedArrayBuffer` requires `COOP`/`COEP` — test 3rd-party images, ads, and OAuth popups first!",
    "Pair `OffscreenCanvas` with main-thread `ResizeObserver` sending updated dimensions."
  ],
  rule: "Move heavy math off the main thread, transfer big bytes instead of copying, and never use a worker for a 1-millisecond loop.",
  portal: {
    good: [
      "Offload sustained CPU (`> 50ms`) to **Dedicated Workers** (no DOM!); transfer big buffers/`OffscreenCanvas` in **`O(1)`** (`postMessage(b, [b])`).",
      "Use `Comlink` for RPC, attach `onerror`, `terminate()` on unmount; `SharedArrayBuffer` needs `COOP` + `COEP`."
    ],
    code: {
      lang: "js",
      tags: ["performance", "browser-apis", "concurrency"],
      src: "worker.postMessage({ buf }, [buf]); // O(1) zero-copy! buf.byteLength -> 0"
    }
  }
});
