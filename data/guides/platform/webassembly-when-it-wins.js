registerGuide("webassembly-when-it-wins", {
  id: "webassembly-when-it-wins",
  track: "platform",
  order: 5,
  level: "Hard",
  title: "WebAssembly: what it is, when it wins, and how to ship it",
  concepts: ["platform", "performance", "bundling", "security"],
  goal: "You will be able to judge **honestly when WebAssembly (`WASM`) wins vs plain JS** — knowing **exact sweet spots (Figma/image/video/SQLite/crypto), the JS↔WASM boundary copy tax, why it CANNOT touch the DOM directly, running it inside a Web Worker, streaming compilation (`instantiateStreaming`), and CSP/MIME shipping rules**!",
  expects: "Senior/Staff browser-platform question! Interviewers check that you **don't hype WASM as 'automatically faster than JS for React apps'**, know **when WASM crushes JS (tight numeric loops, codecs, C++/Rust reuse)** vs **when it loses (DOM manipulation, chatty small boundary calls!)**, and nail **shipping details (`application/wasm`, `instantiateStreaming`, lazy load inside Worker, CSP `'wasm-unsafe-eval'`)**!",
  ask: [
    "What is **WebAssembly (`WASM`)**, and **when does it actually beat JavaScript**?",
    "Why is **WASM NOT faster** for normal DOM / React apps?",
    "How do you **ship a `.wasm` binary fast and safely** in production?"
  ],
  words: [
    ["WebAssembly (WASM)", "Compact, **binary instruction format** running at near-native speed inside a **sandboxed browser VM** (compiled from Rust, C++, Go, etc.)."],
    ["Linear memory", "Contiguous byte array (`WebAssembly.Memory` / `ArrayBuffer`) shared between JS and WASM — **no GC pauses** for tight math!"],
    ["JS↔WASM boundary tax", "Crossing between JS and WASM (especially **strings/objects**!) costs serialization/copying — **chatty small calls erase WASM's speedup!**"],
    ["No direct DOM access", "WASM cannot manipulate DOM nodes itself — calls back out through JS glue code (slower than pure JS for DOM updates!)."],
    ["`instantiateStreaming()`", "Compiles & instantiates a `.wasm` binary **while downloading** — fastest startup! (**Requires `Content-Type: application/wasm`!**)"],
    ["`application/wasm` MIME", "Mandatory HTTP header for `instantiateStreaming` — wrong MIME (`octet-stream`) throws an error & falls back slow!"],
    ["`'wasm-unsafe-eval'`", "Modern targeted CSP directive allowing **WASM compilation WITHOUT enabling dangerous JS `eval()`** (`'unsafe-eval'`)!"],
    ["Coarse-grained calls", "Passing a big image/array **once**, running 100M tight math ops **inside WASM**, returning 1 result — where WASM **crushes JS**!"],
    ["Run inside a **Web Worker**", "WASM runs **synchronously on whichever thread calls it** — heavy WASM on the main thread **still freezes UI/INP!**"],
    ["WASM threads (`COOP`/`COEP`)", "Multi-threaded WASM uses `SharedArrayBuffer` — requires **`COOP: same-origin`** + **`COEP: require-corp`**!"],
    ["Brotli / lazy load", "`.wasm` binaries can be 300 KB–5 MB+ — **lazy-load on demand** and compress with **Brotli (`br`)** / long `immutable` CDN cache!"],
    ["Real-world winners", "**Figma** (C++ 2D engine), **Squoosh** (image codecs), **ffmpeg.wasm**, **SQLite/DuckDB-WASM**, **Monaco/tree-sitter**, **PDF/CAD**."]
  ],
  like: [
    "Calling a specialized CNC laser cutter inside your workshop",
    "Never fire up a giant CNC laser just to slice one cherry tomato!",
    [
      ["Tight CPU loop (`Figma`, codecs)", "Cutting **10,000 identical steel gears** — the laser (**WASM**) crushes a hand saw (**JS**) by 10×!"],
      ["JS↔WASM boundary tax", "Carrying **one gear at a time across the parking lot** — the walk costs more time than cutting!"],
      ["Normal React/DOM UI", "Wiping tables & handing out menus — **V8 JavaScript** is already faster & simpler!"]
    ]
  ],
  flow: [
    "**Ask: Is it sustained heavy math, codec, or existing C++/Rust lib?** If no (normal UI/DOM/JSON) → **stay on JS!**",
    "**Keep boundary coarse:** copy bytes into **linear memory ONCE** → do heavy loop inside WASM → read result once!",
    "**Offload thread:** call WASM **inside a Web Worker** (WASM **still blocks the main thread** if run there!)",
    "**Ship fast:** lazy-load on demand + **Brotli + `immutable` cache** + **`Content-Type: application/wasm`** + **`instantiateStreaming()`**!",
    "**Ship safe:** CSP **`'wasm-unsafe-eval'`** (NOT full `'unsafe-eval'`!) + watch **COOP/COEP** if using WASM threads!"
  ],
  who: ["Tight math / codecs", "NO DOM win!", "Coarse boundary", "Run in Worker!", "`instantiateStreaming`"],
  read: "**Use WASM for heavy numeric loops, codecs, and battle-tested C++/Rust engines** — keep the **boundary coarse**, **run it inside a Worker**, and **ship lazily with `instantiateStreaming` + `'wasm-unsafe-eval'`**!",
  explain: [
    "**WebAssembly (`WASM`) does NOT replace JavaScript — it complements JS** for the ~5% of workloads where V8's dynamic types & garbage collector hit a wall. **Where WASM crushes JS:** **(1)** tight numeric/binary math (**image/video codecs, physics, CAD, audio DSP** — Figma, Squoosh, Photoshop Web!), **(2)** running **battle-tested C++/Rust libraries** directly in the browser (**SQLite, DuckDB-WASM, tree-sitter, ffmpeg**), and **(3)** **predictable latency** with zero GC pauses (manual/linear memory!).",
    "**Why WASM routinely *LOSES* to JS in normal web apps:** **(1) No direct DOM access** — every DOM update bounces across the **JS↔WASM boundary**, which is *slower* than V8! **(2) Boundary copy tax** — crossing the wall 100,000 times with tiny strings (UTF-16 JS ↔ UTF-8 WASM!) costs more than the work itself. **(3) Download size** — shipping a 2 MB `.wasm` runtime just to replace a 5 KB JS helper destroys **LCP**! Always **profile plain JS first**!",
    "**How to ship `.wasm` like a pro:** **(a)** Remember WASM **still blocks the main thread** — run heavy jobs inside a **Web Worker**! **(b)** **Lazy-load** on demand with **content-hashed `immutable` caching + Brotli**. **(c)** Serve with **`Content-Type: application/wasm`** and load via **`WebAssembly.instantiateStreaming()`** (compiles *while* downloading!). **(d)** Under strict CSP, allow **`'wasm-unsafe-eval'`** — **NOT** full `'unsafe-eval'` (which re-enables JS `eval()` XSS!)!"
  ],
  steps: [
    [
      "Profile JS first — confirm WASM actually fits",
      "Strong fit: **codecs, 2D/3D engines, CAD, audio/video, SQLite/DuckDB, heavy parsers, Rust/C++ reuse**. Poor fit: **React UI, forms, DOM, REST JSON**.",
      "Modern V8 JIT is astonishingly fast — many devs spend weeks porting JS to WASM only to see **zero speedup**!"
    ],
    [
      "Design a **coarse JS↔WASM boundary**",
      "Pass bulk typed data (`Uint8Array` / `Float32Array`) **into linear memory once**, execute millions of ops inside WASM, return **one compact output**.",
      "Minimizes UTF-16 ↔ UTF-8 string conversions and per-call boundary overhead."
    ],
    [
      "Run heavy WASM **inside a Web Worker**",
      "WASM executes **synchronously** on whichever thread invokes it — calling a 400 ms WASM resize on the main thread **freezes the page just like slow JS!**",
      "Keeps UI typing, animations, and Stop buttons smooth at **60 fps**."
    ],
    [
      "Stream-compile with **`WebAssembly.instantiateStreaming()`**",
      "Ensure CDN serves **`Content-Type: application/wasm`**, compress with **Brotli**, and lazy-load only when the feature opens (e.g. clicking *Export PDF*).",
      "Overlaps network download + compilation — dramatically faster startup than `arrayBuffer()` + `instantiate()`!"
    ],
    [
      "Lock down **CSP with `'wasm-unsafe-eval'`**",
      "Use `script-src 'nonce-...' 'wasm-unsafe-eval'` — allows WASM compilation **without** opening JS `eval()` / `new Function()`!",
      "A classic security mistake is loosening CSP to full **`'unsafe-eval'`** just to make WASM boot!"
    ],
    [
      "Weigh **WASM binary size & threading (`COOP`/`COEP`)**",
      "Strip debug symbols (`wasm-opt -Oz`, Rust LTO) to shrink MBs down to tens/hundreds of KB. Only enable multi-threaded WASM if you can live with **`COOP`/`COEP`** headers!",
      "`COOP`/`COEP` breaks third-party embeds, ads, and OAuth popups lacking matching `CORP` headers."
    ]
  ],
  detail: {
    gives: "Near-native performance for codecs/CAD/analytics, zero GC spikes on tight math, and reuse of decades-old C++/Rust libraries right in browsers.",
    not: "WASM is **NOT** a silver bullet for React apps, **cannot** touch DOM faster than JS, and **is NOT auto-async/non-blocking**!"
  },
  tables: [
    {
      at: 1,
      title: "When WebAssembly WINS vs LOSES to JavaScript",
      head: ["Workload", "Winner", "Why"],
      rows: [
        ["Image/video codecs, DSP, CAD (**Figma/Squoosh**)", "**WASM ✅**", "Tight numeric loops, SIMD, zero GC"],
        ["Embedded DB / compiler (**SQLite/DuckDB/tree-sitter**)", "**WASM ✅**", "Reuses mature C++/Rust codebases"],
        ["DOM updates, React state, forms", "**JS ✅**", "WASM has no direct DOM access!"],
        ["Chatty small string calls (`100k` tiny calls)", "**JS ✅**", "UTF-16↔UTF-8 boundary tax kills gains!"],
        ["Tiny `< 10ms` helpers on initial load", "**JS ✅**", "`.wasm` download size hurts **LCP**!"]
      ],
      note: "WASM runs inside a **memory-safe sandbox** — memory corruption inside C/Rust still traps safely without escaping the browser!"
    }
  ],
  more: {
    4: {
      how: "Compare **`instantiateStreaming()`** vs slow `arrayBuffer()` fallback:",
      lang: "js",
      code: "async function loadWasm(url) {\n  if (WebAssembly.instantiateStreaming) {\n    // Compiles WHILE bytes stream from CDN (requires Content-Type: application/wasm!)\n    return WebAssembly.instantiateStreaming(fetch(url));\n  }\n  const bytes = await (await fetch(url)).arrayBuffer();\n  return WebAssembly.instantiate(bytes);\n}\nconsole.log('streaming supported:', typeof WebAssembly.instantiateStreaming === 'function');",
      out: "streaming supported: true",
      see: "Requires **`Content-Type: application/wasm`** from your server/CDN — otherwise `instantiateStreaming` rejects!",
      trade: "Always **lazy-load** `loadWasm()` on route/interaction instead of blocking initial app boot!"
    }
  },
  staff: [
    "**Always use `'wasm-unsafe-eval'` in CSP — NEVER `'unsafe-eval'`!** `'wasm-unsafe-eval'` lets WASM compile while keeping JS `eval()` / `new Function()` completely blocked!",
    "**Don't forget WASM size optimization:** unoptimized Rust/C++ builds ship 2–5 MB easily! Run **`wasm-opt -Oz`**, enable LTO, strip panics/debug info, and serve with **Brotli**!",
    "**Watch WASM memory growth:** `WebAssembly.Memory` can **grow** dynamically, yet **rarely shrinks back down** — reuse/terminate the Worker if a giant video/PDF export allocated 500 MB!",
    "**Benchmark real-world end-to-end (including copy + download!)** — a 2× faster kernel can still lose overall if copying 50 MB strings and downloading 1.5 MB `.wasm` takes longer than running pure JS!"
  ],
  deeper: {
    titles: [
      "The **JS↔WASM boundary tax** (UTF-16 strings & coarse batching)",
      "**`instantiateStreaming()`** + **`Content-Type: application/wasm`**",
      "CSP **`'wasm-unsafe-eval'`** vs dangerous **`'unsafe-eval'`**",
      "Why **WASM memory grows but doesn't shrink** (+ Worker recycle!)"
    ],
    next: ["web-workers-offscreencanvas", "streams-api-streaming-fetch", "security-headers-csp"]
  },
  practice: {
    title: "WASM shipping checklist",
    after: 1,
    points: [
      ["Win where math is dense", "Codecs, CAD, SQLite/Rust — **coarse boundary**, zero chatty loops!"],
      ["Don't block UI", "Run heavy WASM **inside a Web Worker** + **lazy-load** on demand."],
      ["Fast & safe ship", "**`application/wasm`**, **`instantiateStreaming`**, **Brotli**, **`'wasm-unsafe-eval'`**!"]
    ]
  },
  senior: {
    layers: {
      title: "Production WASM checklist",
      head: ["Concern", "Best practice", "Pitfall avoided"],
      rows: [
        ["Workload fit", "Codecs, DBs, CAD, Rust/C++ reuse", "Rewriting fast V8 UI code for 0 gain"],
        ["Boundary", "Coarse bulk `TypedArray` calls", "Chatty UTF-16↔UTF-8 copy tax"],
        ["Thread", "Run inside **Web Worker**", "Freezing main thread & **INP**"],
        ["Loading", "Lazy + Brotli + **`instantiateStreaming`**", "Bloating initial **LCP** bundle"],
        ["MIME & CSP", "`application/wasm` + **`'wasm-unsafe-eval'`**", "Opening JS **`'unsafe-eval'`** XSS!"]
      ],
      note: "Benchmark **end-to-end** (download + compile + copy + compute), not just the hot loop!"
    },
    groups: [
      [
        "Non-obvious memory quirk",
        [
          ["WASM linear memory rarely shrinks", "Processing 1 giant 4K video leaves 600 MB allocated — **terminate & recycle the Worker** after huge one-off exports!"]
        ]
      ]
    ],
    measure: [
      "**Track:** `.wasm` **Brotli KB**, compile time (`instantiateStreaming`), boundary copy ms, and Worker peak memory."
    ],
    code: {
      lang: "http",
      src: "Content-Type: application/wasm\nContent-Security-Policy: script-src 'nonce-...' 'wasm-unsafe-eval';",
      see: "Enables fast streaming WASM compilation **without enabling dangerous JS `eval()`**!"
    },
    add: "Senior engineers **push back on hype** (benchmarking end-to-end vs V8!), highlight **exact sweet spots (Figma, Squoosh, DuckDB, codecs)**, explain the **coarse boundary / UTF-16 copy tax**, **run WASM inside a Worker**, ship with **`application/wasm` + `instantiateStreaming` + Brotli + `wasm-opt -Oz`**, pick **`'wasm-unsafe-eval'`**, and **recycle Workers to reclaim linear memory**."
  },
  sources: [
    ["MDN: WebAssembly Overview & Concepts", "https://developer.mozilla.org/en-US/docs/WebAssembly"],
    ["MDN: `WebAssembly.instantiateStreaming()`", "https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static"],
    ["MDN: CSP `'wasm-unsafe-eval'`", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src#wasm-unsafe-eval"]
  ],
  code: `// End-to-end decision gate: should this feature use WebAssembly?
function shouldUseWasm({ isHeavyNumericOrCodec, reusesCppOrRust, isDomHeavy, hasChattyStrings, bundleBudgetOk }) {
  if (isDomHeavy || hasChattyStrings) return "NO: stay on JS (boundary/DOM overhead wins!)";
  if (!bundleBudgetOk) return "NO: binary hurts LCP — lazy-load or stick to JS!";
  if (isHeavyNumericOrCodec || reusesCppOrRust) return "YES: run in Web Worker w/ instantiateStreaming!";
  return "Benchmark plain JS first (V8 is fast!).";
}

console.log(shouldUseWasm({ isHeavyNumericOrCodec: true, reusesCppOrRust: false, isDomHeavy: false, hasChattyStrings: false, bundleBudgetOk: true }));
console.log(shouldUseWasm({ isHeavyNumericOrCodec: false, reusesCppOrRust: false, isDomHeavy: true, hasChattyStrings: true, bundleBudgetOk: true }));`,
  walk: [
    "Filters out DOM-heavy UIs and chatty string workloads **immediately** — pure JS wins there every time.",
    "Checks **bundle budget** so a 2 MB `.wasm` doesn't wreck LCP on landing pages.",
    "When WASM genuinely fits, reminds you to **run it in a Web Worker** and load with **`instantiateStreaming()`**.",
    "Always **benchmark end-to-end** (download + compile + copy + compute) before committing!"
  ],
  blocks: {
    main: ["js", "Honest WASM vs JS decision gate"],
    intro: "Compare the **targeted CSP fix** for WASM vs the dangerous shortcut:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "CSP directive for WebAssembly (keep JS eval() blocked!)",
        src: "BAD:  script-src 'self' 'unsafe-eval'        # opens JS eval() XSS!\nGOOD: script-src 'self' 'wasm-unsafe-eval'   # WASM ONLY — JS eval() stays blocked!",
        notes: [
          "And remember **`Content-Type: application/wasm`** for `instantiateStreaming()`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kind", label: "Workload (0=React UI/DOM, 1=chatty strings, 2=image codec / SQLite)", min: 0, max: 2, value: 2 },
      { id: "worker", label: "Run in Web Worker? (0=main thread, 1=worker)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.kind === 0) return "<b style='color:#fbbf24'>STAY ON JS:</b> WASM has no direct DOM access — bouncing to JS for UI is slower &amp; bloats LCP!";
      if (v.kind === 1) return "<b style='color:#fbbf24'>STAY ON JS:</b> 100k tiny UTF-16↔UTF-8 calls drown out WASM speed — batch coarsely first!";
      return v.worker
        ? "<b style='color:#4ade80'>WASM SWEET SPOT!</b> Coarse call in <b>Web Worker</b> + <code>instantiateStreaming</code> + <code>'wasm-unsafe-eval'</code> = blazing 60 fps!"
        : "<b style='color:#f87171'>UI FREEZE WARNING:</b> WASM is fast, <b>NOT non-blocking</b> — move it off the main thread into a <b>Web Worker!</b>";
    }
  },
  exercises: [
    [
      "Why shouldn't you rewrite a React dashboard's rendering layer in WebAssembly?",
      "Can WASM touch DOM nodes directly?",
      "No direct DOM.",
      "WASM has **no direct DOM access** — every update still bounces through JS glue code, making DOM-heavy UIs **slower** AND hurting initial **LCP** with binary bloat!"
    ],
    [
      "Your strict CSP blocks `WebAssembly.instantiateStreaming`. A teammate suggests adding **`'unsafe-eval'`**. What's the safer directive?",
      "Keep JS `eval()` blocked!",
      "`'wasm-unsafe-eval'`!",
      "Use **`'wasm-unsafe-eval'`** — permits WASM compilation while keeping dangerous JS `eval()` / `new Function()` **completely blocked**!"
    ],
    [
      "Why did running a `400 ms` image-blur WASM function still **freeze clicks and animations**?",
      "Which thread executes WASM by default?",
      "Still main thread!",
      "WASM is **synchronous on whichever thread calls it**! Run heavy WASM inside a **Web Worker**."
    ]
  ],
  myths: [
    ["Rewriting any JavaScript app in WebAssembly makes it 10× faster.", "False — V8 is fast; WASM only wins on **tight math, codecs, & C++/Rust reuse**!"],
    ["WebAssembly automatically runs on a background thread.", "False — runs **on the calling thread** (blocks UI unless put inside a **Web Worker**!)."],
    ["WASM can update the DOM faster than JavaScript.", "False — has **no direct DOM access**, incurring boundary overhead on every call!"],
    ["Add `'unsafe-eval'` to CSP so WebAssembly compiles.", "False — use **`'wasm-unsafe-eval'`** so JS `eval()` remains blocked!"],
    ["`WebAssembly.Memory` automatically shrinks back down after big jobs.", "False — linear memory grows easily and **rarely shrinks**; recycle the Worker after huge jobs!"]
  ],
  mistakes: [
    "Shipping a 2 MB `.wasm` on initial page boot instead of lazy-loading on demand.",
    "Serving `.wasm` as `application/octet-stream` (breaks `instantiateStreaming()`!).",
    "Making 100k tiny string calls across the JS↔WASM boundary.",
    "Not running `wasm-opt -Oz` / Brotli compression on production binaries."
  ],
  say: "WebAssembly is a compact, sandboxed binary format that runs near native speed alongside JavaScript — not a replacement for it. It genuinely wins on dense numeric loops with zero GC pauses like image or video codecs, CAD engines like Figma, and reusing mature C++ or Rust libraries like SQLite or DuckDB. It loses for normal React and DOM apps because WASM has no direct DOM access, chatty string calls across the JS-WASM boundary pay a heavy UTF-16 to UTF-8 copy tax, and binary size can hurt LCP. When it does fit, I keep the boundary coarse by passing bulk typed arrays once, run heavy WASM inside a Web Worker because WASM is synchronous on the calling thread, optimize size with wasm-opt and Brotli, lazy-load on demand, serve Content-Type: application/wasm with WebAssembly.instantiateStreaming() to overlap download and compile, and use the targeted CSP directive 'wasm-unsafe-eval' instead of full 'unsafe-eval'. And because linear memory grows without easily shrinking, I recycle the worker after giant one-off jobs.",
  follow: [
    "Before ever adopting WASM, I benchmark plain JavaScript end-to-end — including download, compile, and boundary copy time — because V8's JIT is surprisingly tough to beat for everyday work.",
    ["Why does **`instantiateStreaming()`** require **`Content-Type: application/wasm`**?", "The browser validates MIME type as part of streaming compilation security — wrong headers reject immediately!"],
    ["Why is **`'wasm-unsafe-eval'`** way safer than **`'unsafe-eval'`**?", "`'wasm-unsafe-eval'` permits **only WebAssembly compilation** while keeping JS `eval()` and `new Function()` completely blocked against XSS."],
    ["When do **WASM threads** require **`COOP` + `COEP`**?", "Multi-threaded WASM relies on **`SharedArrayBuffer`**, which requires cross-origin isolation — watch out because `COOP`/`COEP` can break 3rd-party embeds/OAuth popups!"],
    ["How do you reclaim **500 MB of WASM memory** after a giant video export?", "`WebAssembly.Memory` rarely shrinks — **`worker.terminate()`** cleanly returns all memory to the OS!"]
  ],
  check: [
    ["Name **2 workloads** where **WASM beats JS** — and **1** where it **loses**.", "Wins: **image/video codecs, CAD (Figma), SQLite/DuckDB**. Loses: **DOM/React UI** or **chatty small string calls**!"],
    ["Which CSP directive allows **WASM compilation** *without* enabling JS **`eval()`**?", "**`'wasm-unsafe-eval'`**!"]
  ],
  quiz: [
    ["Which `Content-Type` header is **required** for **`WebAssembly.instantiateStreaming()`**?", "**`application/wasm`**."],
    ["Does WebAssembly **automatically** run off the main thread?", "**No** — runs synchronously on the calling thread (put it in a **Web Worker**!)."],
    ["What is the **JS↔WASM boundary tax**?", "Overhead of **copying/converting values (especially strings)** across the JS/WASM boundary — batch calls **coarsely**!"],
    ["How do you reclaim huge **`WebAssembly.Memory`** allocations after a one-off job?", "**`worker.terminate()`** (linear memory rarely shrinks on its own!)."]
  ],
  keys: [
    "**Sweet spots:** codecs, CAD/2D (**Figma**), DSP, **SQLite/DuckDB/Rust reuse** — **NOT** React/DOM UI!",
    "**Coarse boundary + Worker:** bulk typed arrays once; WASM **still blocks** if run on main thread!",
    "**Ship fast:** lazy-load, `wasm-opt -Oz` + Brotli, **`application/wasm`**, **`instantiateStreaming()`**.",
    "**Ship safe:** CSP **`'wasm-unsafe-eval'`** (never `'unsafe-eval'`); recycle Worker to free memory!"
  ],
  moreKeys: [
    "Always benchmark **end-to-end** (download + compile + copy + compute) vs V8 JS.",
    "WASM threads need `SharedArrayBuffer` → **`COOP` + `COEP`**."
  ],
  rule: "Reach for WASM when V8 hits a heavy math or codec wall — keep the boundary coarse, run it in a Worker, and never turn on `'unsafe-eval'`.",
  portal: {
    good: [
      "WASM wins on **codecs, CAD (Figma), SQLite/DuckDB** — loses on **DOM/React UI** & chatty string calls. **Coarse boundary + Web Worker**!",
      "Ship lazily w/ `application/wasm` + **`instantiateStreaming()`** + Brotli + CSP **`'wasm-unsafe-eval'`** (never `'unsafe-eval'`!)."
    ],
    code: {
      lang: "http",
      tags: ["platform", "performance", "security"],
      src: "Content-Type: application/wasm\nContent-Security-Policy: script-src 'self' 'wasm-unsafe-eval';"
    }
  }
});
