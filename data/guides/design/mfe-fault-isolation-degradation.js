registerGuide("mfe-fault-isolation-degradation", {
  id: "mfe-fault-isolation-degradation",
  track: "design",
  order: 26,
  level: "Hard",
  title: "Keep the page usable when a remote is down, slow, or half-deployed",
  concepts: ["microfrontends", "reliability", "performance", "architecture"],
  goal: "You will be able to engineer **graceful degradation across federated micro-frontends** — **per-remote ErrorBoundaries + sized skeletons, strict load timeouts, circuit breakers, retry-with-backoff on transient chunk failures, global CSS/JS blast-radius isolation, SSR/CSR critical-tier budgets, and half-deployed skew recovery**!",
  expects: "Staff-level resilience question! Interviewers watch for **distinguishing critical vs non-critical remotes** (*'Recommendations down' must NEVER block 'Buy Now'!*), **hard load timeouts** (a hung CDN never holds SSR forever!), **circuit breakers** so flaky remotes fail fast, **per-remote ErrorBoundaries + Retry + telemetry attribution**, and **handling half-deployed chunk skew**!",
  ask: [
    "How do you keep a product page usable when **1 of 4 federated remotes** is **down, slow, or half-deployed**?",
    "What happens during **SSR** if the Reviews remote hangs for **8 seconds**?",
    "How do you prevent **one crashing remote** from taking down the entire page?"
  ],
  words: [
    ["Blast radius isolation", "Ensuring a failure in the **Reviews** remote only degrades the Reviews box — **Header, Price & Buy Now** stay 100% live!"],
    ["Criticality tiers", "**Tier 0** (Shell, Auth, Buy Now/Price) vs **Tier 1** (Reviews, Size Guide) vs **Tier 2** (Recommendations, Promo Banner — safe to hide!)."],
    ["Per-remote ErrorBoundary", "Dedicated React `ErrorBoundary` wrapping **every** mounted remote, with tailored fallback UI + tagged error reporting (`remote`, `sha`)."],
    ["Strict load timeout", "Capping remote fetch time (e.g. **1.5s–2s SSR, 4s CSR**!) via `Promise.race` / `AbortSignal.timeout` so a hung remote never blocks TTFB!"],
    ["Circuit breaker", "After N consecutive failures (e.g. 5 in 30s), **fail fast to fallback** for 30s instead of making every user wait 4 seconds to time out!"],
    ["Half-deployed / chunk skew", "`remoteEntry.js` loaded **v42**, then lazy chunk inside it `404`s because deploy wiped `v41` or upload finished halfway!"],
    ["Atomic promotion", "Uploading **all chunks first**, verifying checksums, and flipping `manifest.json` **last** — eliminates half-deployed states!"],
    ["Sized fallback / skeleton", "Matching the remote's reserved `min-height` / `aspect-ratio` so hiding or failing a widget causes **zero CLS**!"],
    ["Streaming SSR fallback", "Flushing critical shell + PDP immediately via React **`<Suspense>`** streaming — slow non-critical remotes resolve or degrade independently."],
    ["Retry (idempotent chunks)", "Retrying a failed transient chunk fetch **once** with short jitter — before tripping into fallback UI."],
    ["Global error boundary guard", "Handling **uncaught async errors / `unhandledrejection`** (React ErrorBoundary **cannot** catch async promises or event handlers!)."],
    ["Graceful degradation UX", "Tier-2 promo fails → **collapse silently**; Tier-1 reviews fail → **calm inline Retry**; Tier-0 checkout fails → **fallback minimal HTML / phone / status banner**."]
  ],
  like: [
    "Watertight bulkheads inside a ship",
    "One flooded storage compartment must never sink the bridge!",
    [
      ["Per-remote ErrorBoundary", "A **watertight bulkhead door** sealing off a crashing Reviews widget from the Buy Now button!"],
      ["Timeout + Circuit Breaker", "Closing the door automatically after **1.5 seconds** so one slow vendor never stalls the whole ship (**TTFB**)!"],
      ["Half-deployed guard", "Checking **all cargo is loaded on board** before opening the gate (`manifest.json` flips **last**!)."]
    ]
  ],
  flow: [
    "**Classify remotes:** **Tier 0** (Price / Add-to-Cart) vs **Tier 1** (Reviews) vs **Tier 2** (Recs — collapse silently!)",
    "**Guard load:** **timeout (`1.5s` SSR / `4s` CSR)** + **1 jittered retry** + **circuit breaker** (fail fast during outage!)",
    "**Isolate runtime:** dedicated **ErrorBoundary** per remote + `global` rejection listener tagged with **`remote` + `sha`**",
    "**Protect UX:** **fixed `min-height`** skeleton (0 CLS!), **calm fallback / Retry** (Tier 1), **silent hide** (Tier 2)",
    "**Prevent half-deploy:** upload **all chunks first → verify → flip manifest LAST** + **72h old-chunk retention**!"
  ],
  who: ["Tier 0 / 1 / 2", "Timeout + Breaker", "Per-remote Boundary", "Atomic deploy", "0 CLS fallback"],
  read: "**Never let a Tier-2 remote block Tier-0 revenue** — wrap every remote in a **timeout, circuit breaker, ErrorBoundary, and sized fallback**, and **prevent half-deploys via atomic manifest flips**!",
  explain: [
    "In a monolith, a broken widget usually breaks the build before shipping. In micro-frontends, **failures happen live in production**: Team B's CDN stalls for 8 seconds, Team C ships a `TypeError`, or a half-finished upload serves `remoteEntry.js` referencing a missing chunk. Resilience starts with **criticality tiers**: **Tier 0** (Price, Buy Now, Checkout) must never depend on **Tier 1** (Reviews) or **Tier 2** (Recommendations, Tracking pixels).",
    "Protect every remote at **3 layers**: **(1) Loading (network):** enforce strict **timeouts** (especially during SSR — e.g. `500ms–1.5s` deadline, never stalling the entire page TTFB!), retry transient chunk drops **once** with short jitter, and add a **circuit breaker** so when Reviews is down, users get the fallback in **1 ms** instead of waiting 4 seconds per page load! **(2) Rendering (runtime):** wrap each remote in its own **ErrorBoundary** sized with `min-height` (**0 CLS**) — remember React ErrorBoundaries **do NOT catch async `useEffect`/event errors**, so also tag `window.error` / `unhandledrejection` by remote script URL!",
    "**(3) Deployment (half-deployed skew):** eliminate half-deployed states structurally by **uploading all hashed chunks first**, confirming HTTP `200`, and **flipping `manifest.json` LAST** — while keeping previous release chunks on the CDN for **72+ hours**. If a chunk `404` still sneaks through, offer a clean inline **Retry** (or targeted fallback link/SSR cached fragment)!"
  ],
  steps: [
    [
      "Assign **criticality tiers (`Tier 0 / 1 / 2`)** to every remote",
      "Tier 0 (Checkout/Price/Add-to-Cart) fails loudly with a fallback flow; Tier 1 (Reviews) shows calm **Retry**; Tier 2 (Recs/Ads) **hides silently**.",
      "Ensures a minor recommendation outage never costs a single dollar of checkout revenue!"
    ],
    [
      "Enforce **hard load timeouts** (especially in SSR!)",
      "SSR deadline `500–1500ms` (stream shell immediately via `<Suspense>`); CSR remote load timeout `3–4s` with **`AbortController`**.",
      "One hanging remote CDN never destroys LCP/TTFB for the entire page."
    ],
    [
      "Add a **circuit breaker** + **1 jittered retry**",
      "Transient fetch drop? Retry **1×** after `250ms` jitter. If remote fails 5× in a row → **open breaker for 30s** (instant fallback, zero waiting!).",
      "Prevents cascading latency and stops hammering a struggling remote during an incident."
    ],
    [
      "Wrap every remote in a **sized `ErrorBoundary` + attributed telemetry**",
      "Attach `remoteName` and `releaseSha` to every caught render error **and** inspect stack/URL on `unhandledrejection` (which ErrorBoundary misses!).",
      "Eliminates finger-pointing across 6 teams during an outage!"
    ],
    [
      "Prevent **half-deploys** with **atomic manifest flips**",
      "CI uploads **all assets first** (checksum verified) → flips `manifest.json` **last** → retains previous chunks **72+ h**.",
      "Makes it virtually impossible for `remoteEntry.js` to reference a chunk that isn't live yet!"
    ],
    [
      "Protect against **CSS / global JS leaks**",
      "Namespace CSS (`@layer` / CSS Modules / Tailwind prefix), ban global `* { margin: 0 }` resets inside remotes, and discourage mutating `window` globals.",
      "Stops a buggy remote stylesheet from turning the Host's Buy Now button invisible!"
    ]
  ],
  detail: {
    gives: "Fault-isolated pages where checkout stays 100% live even while secondary remotes crash, stall, or half-deploy.",
    not: "An `ErrorBoundary` cannot stop **infinite `while(true)` loops** on the main thread, **memory leaks**, or **leaked global CSS resets** — enforce CSP/lint/perf budgets too!"
  },
  tables: [
    {
      at: 1,
      title: "Degradation policy by remote criticality tier",
      head: ["Tier", "Example remote", "If slow (`> deadline`)", "If crashed / `404`"],
      rows: [
        ["**Tier 0 (Critical)**", "Price, Add-to-Cart, Header Auth", "Serve **cached SSR shell** / fallback HTML", "Minimal fallback checkout link + **page on-call!**"],
        ["**Tier 1 (Important)**", "Reviews, Q&A, Store availability", "Stream skeleton → degrade at `1.5s`", "Calm inline **'Unavailable · Retry'** box"],
        ["**Tier 2 (Optional)**", "Recommendations, Upsell, Promo", "Skip silently at `800ms`", "**Collapse cleanly** (zero red error banners!)"]
      ],
      note: "Never show a scary red **`Oops! Something went wrong!`** banner to shoppers because a Tier-2 promo tile failed!"
    }
  ],
  more: {
    3: {
      how: "Test a tiny **circuit breaker + timeout** guard preventing cascading slowdowns:",
      lang: "js",
      code: "function createBreaker(threshold = 3, cooldownMs = 30000) {\n  let fails = 0, openUntil = 0;\n  return {\n    isOpen: now => now < openUntil,\n    recordSuccess: () => { fails = 0; openUntil = 0; },\n    recordFail: now => { if (++fails >= threshold) openUntil = now + cooldownMs; }\n  };\n}\nconst cb = createBreaker(2, 30000);\ncb.recordFail(1000); cb.recordFail(2000);\nconsole.log('open at 5s:', cb.isOpen(5000), 'open at 40s:', cb.isOpen(40000));",
      out: "open at 5s: true open at 40s: false",
      see: "Once the flaky remote trips the breaker, subsequent users get **instant fallback (0 ms wait)** until the 30s half-open probe!",
      trade: "On server/SSR this protects *all* users immediately; in-browser it protects multi-route SPA sessions."
    }
  },
  staff: [
    "**`ErrorBoundary` blind spots:** React ErrorBoundaries **only** catch errors during render/lifecycle — they miss **event handlers, `setTimeout`, and async Promise rejections**! Always add tagged `window.addEventListener('error' / 'unhandledrejection')` attributing by script URL!",
    "**SSR timeout budget matters 10× more:** a CSR spinner only slows one box; a synchronous SSR remote hang **delays TTFB and kills the whole page**! Stream non-critical remotes behind `<Suspense>` or degrade server-side after `500–800ms`!",
    "**Practice Game Days (chaos testing):** regularly block 1 remote URL in staging (and abort at 5 seconds!) via Playwright to prove **Buy Now still works when Reviews is dead**!",
    "**Don't share mutable CSS resets:** one remote bundling un-scoped Tailwind Preflight wipes margins across the Host! Require CSS Modules / `@layer` / prefix scoping."
  ],
  deeper: {
    titles: [
      "Circuit breaker pattern (`Closed → Open → Half-Open`) for SSR & CSR",
      "Why React `ErrorBoundary` misses async & event-handler crashes",
      "Preventing half-deploys (upload all → verify → flip manifest LAST)",
      "Chaos testing federated PDPs in Playwright (`route.abort()`)"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-cross-communication", "migrate-monolith-to-mfe"]
  },
  practice: {
    title: "Resilience playbook",
    after: 1,
    points: [
      ["Tier every remote", "Tier 0 stays live; Tier 1 shows Retry; Tier 2 hides silently."],
      ["Fail fast", "**Timeout** (`1.5s` SSR / `4s` CSR) + **1 retry** + **circuit breaker**."],
      ["Atomic + isolated", "Flip manifest **last**, keep 72h chunks, scope CSS, per-remote `ErrorBoundary`."]
    ]
  },
  senior: {
    layers: {
      title: "Remote fault-isolation matrix",
      head: ["Failure mode", "Defense", "User experience"],
      rows: [
        ["Remote hangs (`10s`)", "Hard timeout + **circuit breaker**", "Instant fallback; **zero TTFB block**"],
        ["Remote throws in render", "Dedicated **ErrorBoundary**", "Only that box degrades"],
        ["Remote throws in async", "Tagged `unhandledrejection` handler", "Attributed alert to owning team"],
        ["Half-deployed chunk `404`", "Upload all → **flip manifest last** + 72h retention", "Virtually eliminated; 1× retry"],
        ["Bad CSS leaks globally", "CSS Modules / `@layer` / prefix lint", "Host buttons stay intact"]
      ],
      note: "Run **Playwright chaos tests** blocking every Tier-1/2 remote — verify **Tier-0 checkout passes!**"
    },
    groups: [
      [
        "Non-obvious limit",
        [
          ["Same-origin JS shares the main thread", "An infinite loop or huge memory leak in a remote **still freezes the Host tab** — only an **`iframe`** gives true JS thread/security isolation!"]
        ]
      ]
    ],
    measure: [
      "**Track:** per-remote **load success %**, p95 load latency, **ErrorBoundary trip count**, circuit-breaker open events, and chunk `404` rate."
    ],
    code: {
      lang: "js",
      src: "function withTimeout(promise, ms) {\n  return Promise.race([\n    promise,\n    new Promise((_, rej) => setTimeout(() => rej(new Error('REMOTE_TIMEOUT')), ms)),\n  ]);\n}",
      see: "Guarantees a slow remote CDN never hangs SSR or locks up CSR loading forever!"
    },
    add: "Senior engineers assign **Tier 0/1/2 criticality policies**, enforce **strict SSR/CSR timeouts + circuit breakers + 1 jittered retry**, wrap every remote in a **sized ErrorBoundary**, catch **`ErrorBoundary` blind spots** via URL-attributed `unhandledrejection`, prevent **half-deploys via atomic manifest flips**, isolate **CSS**, note the **main-thread/iframe limit**, and run **chaos tests**."
  },
  sources: [
    ["React Docs: `ErrorBoundary` (and what it does NOT catch)", "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary"],
    ["Martin Fowler: Circuit Breaker pattern", "https://martinfowler.com/bliki/CircuitBreaker.html"]
  ],
  code: `// Focused remote loader with timeout + 1 transient retry + graceful tier fallback
async function loadRemoteSafe(loader, { timeoutMs = 1500, retries = 1 } = {}) {
  const attempt = () =>
    new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("REMOTE_TIMEOUT")), timeoutMs);
      Promise.resolve()
        .then(loader)
        .then(mod => { clearTimeout(t); resolve(mod); })
        .catch(err => { clearTimeout(t); reject(err); });
    });

  for (let i = 0; i <= retries; i++) {
    try {
      return { ok: true, mod: await attempt() };
    } catch (err) {
      if (i === retries) return { ok: false, error: err.message };
    }
  }
}

loadRemoteSafe(() => Promise.reject(new Error("ChunkLoadError")))
  .then(res => console.log("graceful:", res));`,
  walk: [
    "`clearTimeout(t)` prevents leaking timers when a remote loads quickly.",
    "Retries **once** (`retries = 1`) for a transient blip before returning `{ ok: false, error }` cleanly.",
    "Caller mounts a **sized fallback** (Tier 1: Retry button, Tier 2: collapse silently) instead of crashing the page!",
    "Pair with a **circuit breaker** so repeated failures skip even the timeout wait."
  ],
  blocks: {
    main: ["js", "Timeout + 1-retry safe remote loader"],
    intro: "Compare the **exact upload order** that eliminates half-deployed states:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Atomic remote deploy order (eliminates half-deployed chunks!)",
        src: "1. Upload all immutable chunk.*.js & CSS files to /remote/<sha>/\n2. Upload remoteEntry.js to /remote/<sha>/remoteEntry.js\n3. Verify HTTP 200 checksums on CDN\n4. Atomically flip manifest.json pointer -> <sha>  (LAST STEP!)\n5. Keep previous <prev-sha> files alive for 72+ hours!",
        notes: [
          "If step 1 or 2 fails midway, **`manifest.json` never changed** — **0 users ever see the broken deploy!**"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tier", label: "Remote Tier (0=Checkout, 1=Reviews, 2=Recs)", min: 0, max: 2, value: 2 },
      { id: "state", label: "State (0=healthy, 1=slow 6s, 2=chunk 404)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      if (v.state === 0) return "<b style='color:#4ade80'>HEALTHY:</b> Remote renders normally inside its dedicated ErrorBoundary + sized slot!";
      if (v.tier === 2) return "<b style='color:#fbbf24'>TIER-2 DEGRADE:</b> Timeout/circuit-breaker trips → <b>collapses cleanly with 0 red errors</b>! Checkout unaffected!";
      if (v.tier === 1) return "<b style='color:#60a5fa'>TIER-1 DEGRADE:</b> Timeout + 1 retry → calm inline <b>'Reviews unavailable · Retry'</b> box (0 CLS)!";
      return "<b style='color:#f87171'>TIER-0 INCIDENT:</b> Serve cached SSR / fallback checkout + <b>page on-call immediately</b> (rollback manifest in &lt;60s)!";
    }
  },
  exercises: [
    [
      "Why does wrapping a remote in React `<ErrorBoundary>` **not** catch *every* crash it can cause?",
      "What 3 failure types bypass `ErrorBoundary`?",
      "Async, events, main-thread/CSS.",
      "It misses **async Promise rejections / event handlers** (catch via tagged `unhandledrejection`), **leaked global CSS resets**, and **main-thread infinite loops**!"
    ],
    [
      "Why is a **circuit breaker** better than just a `4s` timeout when Reviews is completely down?",
      "Think about the 100th shopper arriving during a 10-minute outage.",
      "Fail fast.",
      "Without a breaker, *every* shopper waits **4 full seconds** watching a spinner! An open breaker serves fallback in **`0 ms`** for 30 s before probing again."
    ],
    [
      "What deploy order guarantees users never see a **half-deployed** remote?",
      "Which file flips **last**?",
      "The pointer.",
      "Upload **all chunks → `remoteEntry.js` → verify → flip `manifest.json` LAST** (keeping old chunks live 72+ h)!"
    ]
  ],
  myths: [
    ["One top-level `<ErrorBoundary>` around `<App />` is enough.", "False — one broken Reviews widget **white-screens Buy Now**! Wrap **every remote individually**."],
    ["`ErrorBoundary` catches all remote bugs including failed `fetch()` calls.", "False — misses **async rejections & event handlers**; add URL-attributed global handlers!"],
    ["Show a big red error banner whenever any remote fails.", "False — **Tier-2 optional widgets** (recs, promos) should **collapse silently**!"],
    ["A `5s` timeout protects SSR adequately.", "False — a 5-second SSR stall destroys **TTFB** for everyone! Use **`500–1500ms`** + `<Suspense>` streaming."],
    ["Module Federation isolates crashing JS threads and runaway CSS.", "False — same-origin remotes share **main thread, DOM, and CSS** (only `iframe` truly sandboxes JS/CSS!)."]
  ],
  mistakes: [
    "No per-remote timeout on SSR (1 hung vendor kills TTFB for the entire site).",
    "Flipping `manifest.json` *before* all chunk files finish uploading.",
    "Letting un-scoped remote CSS resets pollute the Host page.",
    "Never testing failure paths (`route.abort()` chaos tests in Playwright)."
  ],
  say: "To keep a federated page usable when a remote is down, slow, or half-deployed, I start by assigning criticality tiers: Tier 0 covers revenue essentials like Price and Add-to-Cart, Tier 1 covers important secondary widgets like Reviews, and Tier 2 covers optional modules like Recommendations. Next I protect every remote at three layers. For loading, I enforce tight timeouts — around 500 to 1500 ms during SSR with Suspense streaming so one hung CDN never blocks TTFB — plus one jittered retry for transient blips and a circuit breaker so failing remotes fail fast in zero milliseconds instead of stalling every user. For runtime, I wrap each remote in its own sized ErrorBoundary so Tier 2 collapses silently, Tier 1 shows a calm inline Retry with zero CLS, and Tier 0 triggers fallback checkout plus paging — and because ErrorBoundaries miss async rejections and event handlers, I also attribute window errors by script URL. Finally, to prevent half-deploys I upload all chunks first, verify them, keep old releases 72 hours, and flip manifest.json last, while isolating CSS with Modules or layers and running Playwright chaos tests that abort remotes to prove checkout survives.",
  follow: [
    "I'm also explicit about the boundary of same-origin federation: remotes share one JS main thread and DOM, so if a remote comes from an untrusted partner or must never freeze the host thread, I move to a sandboxed iframe.",
    ["Why test **blocking remotes in CI** (chaos testing)?", "Playwright `route.abort()` against Tier-1/2 remotes verifies **real production behavior** — ensuring Buy Now stays usable with zero unexpected crashes!"],
    ["How do you attribute an **`unhandledrejection`** to the right team?", "Parse the error **stack frame URL** (`/checkout/a8f2/...`) against the route/remote manifest and attach `remote` + `releaseSha` tags!"],
    ["Why keep **`manifest.json`** flip strictly as the **last deploy step**?", "If any chunk fails to upload, the manifest never points to the broken release — **zero half-deployed exposures!**"],
    ["What's the biggest risk of **Tier-2 failure UX**?", "Showing scary error banners for optional widgets — **collapsing cleanly** protects trust and conversion."]
  ],
  check: [
    ["What protects **every user** from waiting 4 seconds per load during a remote outage?", "A **circuit breaker** (fails fast in `0 ms` to fallback during cooldown!)."],
    ["What does React `<ErrorBoundary>` **fail to catch** inside a remote?", "**Async Promise rejections, event handlers, `setTimeout`**, leaked global CSS, and main-thread infinite loops!"]
  ],
  quiz: [
    ["If a **Tier-2 Recommendations remote** fails, what should shoppers see?", "**Nothing** — collapse cleanly with zero scary error banners!"],
    ["In what order should remote deploy steps run to avoid **half-deploys**?", "Upload chunks → upload `remoteEntry.js` → verify → **flip `manifest.json` LAST**!"],
    ["What protects **SSR TTFB** from a hung remote?", "Tight server-side **timeout (`500–1500ms`)** + streaming `<Suspense>` fallback!"],
    ["What is the **only browser boundary** giving true JS main-thread & security isolation?", "A **cross-origin sandboxed `<iframe>`**."]
  ],
  keys: [
    "**Criticality tiers:** Tier 0 stays live (+ page!), Tier 1 shows calm **Retry**, Tier 2 **collapses silently**.",
    "**Fail fast:** **timeouts** (`500–1500ms` SSR / `4s` CSR) + **1 retry** + **circuit breaker**.",
    "**Isolate & attribute:** sized per-remote **ErrorBoundary** + URL-attributed **`unhandledrejection`** + scoped CSS.",
    "**Prevent half-deploys:** upload all → verify → **flip manifest LAST** + 72h retention + **chaos tests**!"
  ],
  moreKeys: [
    "Same-origin MFEs share one JS thread — use a sandboxed `<iframe>` for untrusted code.",
    "Always reserve `min-height` on fallbacks so degradation causes **0 CLS**."
  ],
  rule: "Isolate every remote behind a timeout, circuit breaker, ErrorBoundary, and sized slot — and never let optional widgets take down checkout.",
  portal: {
    good: [
      "Assign Tier 0/1/2 policies; enforce **timeouts + 1 retry + circuit breaker** + sized per-remote **ErrorBoundary**.",
      "Catch async errors via URL-attributed `unhandledrejection`, flip `manifest.json` **last**, scope CSS, run chaos tests."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "reliability", "performance"],
      src: "Promise.race([loadRemote(), timeout(1500)]).catch(() => renderTierFallback());\n// Wrap every remote in its own sized ErrorBoundary!"
    }
  }
});
