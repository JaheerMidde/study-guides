registerGuide("mfe-observability-team-attribution", {
  id: "mfe-observability-team-attribution",
  track: "design",
  order: 35,
  level: "Hard",
  title: "Attribute every error and slow interaction to the remote and team that owns it",
  concepts: ["microfrontends", "observability", "performance", "staff"],
  goal: "You will be able to design **accurate multi-team observability across federated remotes** — **attributing JS errors via stack-frame URL → manifest → owner team, ErrorBoundary tagging, attributing slow INP via LoAF (`Long Animation Frames`), `traceparent` distributed tracing, release/source-map isolation, and avoiding noisy finger-pointing alerts**!",
  expects: "Staff observability + DX question! Interviewers LOVE seeing you mention **LoAF (`PerformanceLongAnimationFrameTiming`) scripts attribution for INP** (not just guessing which remote froze the thread!), **stack-frame URL parsing mapped to an ownership registry (`remote + sha + team`)**, **per-remote hidden source maps**, **W3C `traceparent` end-to-end**, and **one unified Shell telemetry collector (no 6 competing Sentry SDKs!)**!",
  ask: [
    "In a page composed of **6 federated remotes**, how do you **attribute every JS error and slow interaction (`INP`)** to the **exact remote and owning team**?",
    "How do you handle **source maps** and **release tagging** across 6 independent repos?",
    "Why is installing **6 separate Sentry/Datadog SDKs** a mistake?"
  ],
  words: [
    ["Ownership registry (`ownerMap`)", "Tiny table mapping **asset URL prefix → `{ remote, team, slackChannel, tier }`** (e.g. `/reviews/` → `team-ugc`!)."],
    ["Unified Shell collector", "**ONE** shared observability SDK initialized by the Shell (saves ~200 KB JS + guarantees uniform tagging & routing — never 6 competing SDKs!)."],
    ["Stack-frame URL attribution", "Parsing the **topmost non-vendor stack frame URL** (`/checkout/a8f2/main.js`) to tag `remote: 'checkout'`, `release: 'a8f2'`, `team: 'team-pay'`!"],
    ["Boundary attribution", "React `ErrorBoundary` wrapping each remote directly tags `mountedRemote` + `releaseSha` even when the error originates inside a shared React lib!"],
    ["LoAF (`Long Animation Frames`)", "Modern browser API (`long-animation-frame`) revealing **EXACT script URLs (`sourceURL`, `sourceFunctionName`)** causing slow **INP** interactions!"],
    ["`activeVersions` snapshot", "Attaching `{ shell: 'v9', gallery: 'v14', reviews: 'v41' }` to every error so regressions during concurrent deploys isolate cleanly!"],
    ["Per-remote source maps", "Uploading **private/hidden** source maps **keyed by `(remote, sha)`** (never serving `.map` publicly!) so minified crashes show exact source lines!"],
    ["W3C `traceparent` header", "Propagating distributed trace IDs from **frontend click → BFF → microservices**, linking slow UI straight to the slow backend SQL query!"],
    ["Cross-origin `crossorigin` + `TAO`", "Without `crossorigin='anonymous'` + **`Timing-Allow-Origin`**, cross-origin errors turn into useless **`'Script error.'`** and LoAF hides script URLs!"],
    ["Alert routing & dedupe", "Routing alerts **straight to the owning team's channel** (never dumping all 6 teams' noise into 1 ignored `#frontend-alerts` channel!)"],
    ["Cardinality control", "Keeping metric tags bounded (`remote`, `route`, `tier` — **NOT** raw `userId` or exact URL strings!) so telemetry bills don't explode!"],
    ["Noise & bot filtering", "Dropping browser-extension errors (`chrome-extension://`), resizing noise, and sampling healthy perf telemetry (`5–10%`) while capturing `100%` errors."]
  ],
  like: [
    "Giving every tenant in an apartment building their own utility meter and mailbox",
    "Never send 6 apartments' electric bills in one giant unmarked envelope!",
    [
      ["Unified Shell collector", "**One clean meter room** in the basement — tenants don't bolt 6 separate meters onto the front door!"],
      ["Stack-frame + LoAF URL mapping", "Reading the **exact apartment number** stamped on the wire that tripped the breaker (**error OR slow INP!**)."],
      ["Per-team alert routing", "Mailing Apartment 4B's bill straight to **4B**, instead of spamming the entire building group chat!"]
    ]
  ],
  flow: [
    "**Shell initializes ONE SDK:** uniform `traceparent`, PII scrubber, sampling (`100%` errors / `5–10%` perf), `activeVersions` map",
    "**Enable CORS/TAO headers:** `<script crossorigin='anonymous'>` + `Timing-Allow-Origin` → kills useless **`'Script error.'`** & unlocks **LoAF!**",
    "**Attribute JS errors:** `ErrorBoundary` tags `remote + sha` → fallback parses **stack-frame URL** → `ownerMap` → **team!**",
    "**Attribute slow INP:** **`PerformanceObserver('long-animation-frame')`** reads offending **`scripts[].sourceURL`** → `ownerMap` → **team!**",
    "**Unminify & route:** private **source maps keyed by `(remote, sha)`** → route alert straight to **`#team-reviews-alerts`** (drop `chrome-extension://` noise!)"
  ],
  who: ["1 Shell SDK", "`crossorigin` + `TAO`", "Stack URL → owner", "LoAF for INP", "Private maps / SHA"],
  read: "**Install ONE collector in the Shell**, kill **`'Script error.'` with `crossorigin` + `TAO`**, map **error stacks & LoAF script URLs** straight to **owning team**, and keep **bounded tags + private `(remote, sha)` source maps**!",
  explain: [
    "In a 6-team federated platform, **unattributed alerts kill accountability** — when everything lands in one noisy `#frontend-errors` channel as `'Cannot read property of undefined'`, everyone assumes it belongs to another team! **Rule #1:** never let 6 remotes install 6 separate Sentry/Datadog SDKs (bloat + duplicate listeners + inconsistent PII scrubbing!). The **Shell initializes ONE unified telemetry SDK** exposing a tiny `telemetry` interface.",
    "**Attribute both crashes AND slowness precisely:** **(1) Crashes:** wrap each remote in a tagged `ErrorBoundary` (`remote`, `releaseSha`), and for global `error`/`unhandledrejection` parse the **topmost non-vendor stack frame URL** against your `ownerMap` (`/reviews/v41/... → team-ugc`). Remember to put **`crossorigin='anonymous'`** on remote `<script>` tags + `Access-Control-Allow-Origin` headers, or cross-origin CDNs collapse every error into useless **`'Script error.'`**! **(2) Slow interactions (`INP`):** use the modern **`Long Animation Frames (LoAF)` API** (`PerformanceObserver` on `'long-animation-frame'`) + **`Timing-Allow-Origin`** — LoAF directly lists the **exact `sourceURL` and function** blocking the frame, instantly blaming the guilty remote!",
    "**Finish the pipeline cleanly:** upload **private source maps** keyed by `(remote, releaseSha)` (never public `.map` files!), propagate **W3C `traceparent`** headers through the BFF to microservices, attach `activeVersions` (great during concurrent canaries!), filter out **`chrome-extension://`** noise, **keep metric tag cardinality bounded** (never put `userId` in metric labels!), and route alerts straight to each team's own Slack/PagerDuty!"
  ],
  steps: [
    [
      "Run **ONE unified telemetry SDK** in the Shell",
      "Provides PII scrubbing, sampling (`100%` errors / `5–10%` perf), `activeVersions`, and a tiny `report(err, ctx)` hook to all 6 remotes.",
      "Saves **150–300 KB** of duplicate vendor SDKs and guarantees consistent schema across teams."
    ],
    [
      "Kill **`'Script error.'`** & unlock LoAF with **`crossorigin` + `TAO`**",
      "Add **`crossorigin='anonymous'`** to remote scripts, `Access-Control-Allow-Origin`, and **`Timing-Allow-Origin`** CDN headers.",
      "Without these two headers, cross-origin CDNs hide stack traces **and** mask slow script URLs!"
    ],
    [
      "Map **stack URLs & `ErrorBoundary`** straight to **`ownerMap`**",
      "Look up topmost app frame URL (skipping `react-dom`/vendor frames!) in `ownerMap` (`/checkout/ → team-pay`) and tag `remote`, `sha`, `tier`.",
      "Turns mystery crashes into **instant owner-tagged tickets** with zero triage debate."
    ],
    [
      "Attribute **slow `INP` interactions** with **LoAF**",
      "Observe `long-animation-frame` entries correlated with slow `event` entries (`interactionId`); extract **`scripts[].sourceURL`** & `duration` → map to `ownerMap`!",
      "Pinpoints *which* remote froze the main thread during a click — even when the user clicked the Host's button!"
    ],
    [
      "Isolate **private source maps by `(remote, sha)`** & add **`traceparent`**",
      "Upload hidden `.map` artifacts during each remote's CI build (delete from public CDN!); inject W3C **`traceparent`** on API calls.",
      "Unminifies exact TS lines securely and ties slow UI clicks straight to backend spans."
    ],
    [
      "Filter noise, bound cardinality, & **route alerts per team**",
      "Drop `chrome-extension://` / `moz-extension://` errors; keep metric labels low-cardinality (`remote`, `route`, `tier`); auto-route to `#team-<owner>-alerts`.",
      "Eliminates alert fatigue and slashes observability vendor bills!"
    ]
  ],
  detail: {
    gives: "Exact team attribution for crashes, chunk `404`s, slow `INP`, and slow APIs — with zero finger-pointing and 1 lightweight SDK.",
    not: "LoAF script attribution is Chromium-first today (graceful progressive enhancement) — pair with per-remote performance budgets & marks for Safari/Firefox!"
  },
  tables: [
    {
      at: 4,
      title: "How each signal attributes back to the owning remote & team",
      head: ["Signal", "Attribution mechanism", "Required header / setup"],
      rows: [
        ["Render crash", "Per-remote **`ErrorBoundary`** tags", "`{ remote, sha, team }`"],
        ["Async / global JS error", "Parse **stack-frame URL** → `ownerMap`", "**`crossorigin='anonymous'`** + CORS"],
        ["Slow **`INP` click**", "**LoAF** `scripts[].sourceURL` → `ownerMap`", "**`Timing-Allow-Origin`** header"],
        ["Slow API request", "W3C **`traceparent`** + `remote` tag", "Propagated in Shell `apiFetch`"],
        ["Minified line #", "Hidden **source maps** keyed by `(remote, sha)`", "Uploaded in CI, **NOT public!**"]
      ],
      note: "Always skip shared vendor frames (`react-dom`, `scheduler`) when scanning stacks so you blame the **remote caller**, not React!"
    }
  ],
  more: {
    3: {
      how: "Test this **stack-frame URL → owning team** attributor (skips vendor frames & browser extensions!):",
      lang: "js",
      code: "const OWNERS = [\n  { prefix: '/reviews/', remote: 'reviews', team: 'team-ugc' },\n  { prefix: '/checkout/', remote: 'checkout', team: 'team-pay' },\n];\nfunction attributeStack(frames) {\n  if (frames.some(u => u.startsWith('chrome-extension://'))) return { ignore: true };\n  for (const url of frames) {\n    if (url.includes('vendor') || url.includes('react-dom')) continue;\n    const hit = OWNERS.find(o => url.includes(o.prefix));\n    if (hit) return { remote: hit.remote, team: hit.team };\n  }\n  return { remote: 'shell', team: 'team-platform' };\n}\nconsole.log(attributeStack(['https://cdn/vendor/react-dom.js', 'https://cdn/reviews/v41/main.js']));\nconsole.log(attributeStack(['chrome-extension://abc/inject.js']));",
      out: "{ remote: 'reviews', team: 'team-ugc' }\n{ ignore: true }",
      see: "Skips `react-dom`, drops extension noise, and routes the crash straight to **`team-ugc`**!",
      trade: "When cross-origin CORS headers are missing, stacks collapse to `'Script error.'` — **always set `crossorigin`!**"
    }
  },
  staff: [
    "**Don't forget `crossorigin='anonymous'` on remote `<script>` tags!** Without it, a third-party CDN JS error logs as **`'Script error.'` at line `0:0`** — completely blind debugging!",
    "**Don't expose `.map` source maps publicly in prod!** Upload them straight to Sentry/Datadog keyed by `(remote, sha)` and delete them from public S3/CDN so you don't leak proprietary source code!",
    "**LoAF beats plain `longtask`:** legacy `longtask` only said `'something blocked for 240ms'`; **`long-animation-frame` (LoAF)** names the exact **`sourceURL`, `sourceFunctionName`, and script duration**!",
    "**Keep metric tags LOW cardinality:** putting `userId` or raw `/products/98123` URLs in Prometheus/Datadog **metrics** explodes storage costs by **100×** — keep high-cardinality IDs in **traces/error events** only!"
  ],
  deeper: {
    titles: [
      "LoAF (`PerformanceLongAnimationFrameTiming`) for exact **INP attribution**",
      "Fixing useless **`'Script error.'`** (`crossorigin` + CORS + `TAO`)",
      "Private **source maps keyed by `(remote, sha)`** + `traceparent`",
      "Low-cardinality metrics vs high-cardinality error events/traces"
    ],
    next: ["mfe-independent-deploys-canaries", "mfe-fault-isolation-degradation", "mfe-cut-lcp-pdp"]
  },
  practice: {
    title: "Zero-finger-pointing observability",
    after: 1,
    points: [
      ["1 Shell SDK + headers", "Unified collector + **`crossorigin`** + **`Timing-Allow-Origin`** (no `'Script error.'`!)."],
      ["Attribute errors & INP", "`ErrorBoundary` + **stack URL → `ownerMap`** + **LoAF `scripts[]`**."],
      ["Clean routing & cost", "Private `(remote, sha)` maps, drop extension noise, route alerts **per team**!"]
    ]
  },
  senior: {
    layers: {
      title: "Multi-team observability stack",
      head: ["Concern", "Implementation", "Prevents"],
      rows: [
        ["SDK count", "**1** unified Shell collector", "200 KB duplicate SDK bloat"],
        ["Error visibility", "`crossorigin='anonymous'` + CORS", "Useless `'Script error.'` 0:0"],
        ["INP blame", "**LoAF** + `Timing-Allow-Origin`", "Blind 'page felt slow' tickets"],
        ["Team routing", "`ownerMap` URL → team Slack/PD", "Ignored shared alert channel"],
        ["Cost & security", "Private maps, drop ext noise, low-card metrics", "Source leaks & billing spikes"]
      ],
      note: "Always attach **`activeVersions`** snapshot to every event so concurrent canaries stay cleanly attributable!"
    },
    groups: [
      [
        "Non-obvious privacy rule",
        [
          ["Session replay & PII in checkout", "Always **mask inputs/cards/emails** (`maskAllInputs`) and scrub query params inside the single Shell SDK so *none* of the 6 teams leak PII!"]
        ]
      ]
    ],
    measure: [
      "**Track:** `% errors attributed to non-shell team`, `'Script error.'` rate (target **`< 1%`**), alert actionability %, and `p75` INP per owning team."
    ],
    code: {
      lang: "js",
      src: "new PerformanceObserver(list => {\n  for (const entry of list.getEntries()) {\n    const culprit = entry.scripts.sort((a, b) => b.duration - a.duration)[0];\n    if (culprit) reportSlowScript(culprit.sourceURL, culprit.duration);\n  }\n}).observe({ type: 'long-animation-frame', buffered: true });",
      see: "**LoAF** pinpoints the exact remote script URL blocking frames during slow interactions!"
    },
    add: "Senior engineers deploy **1 Shell telemetry SDK**, eliminate **`'Script error.'` (`crossorigin` + CORS)**, attribute **crashes via `ErrorBoundary` + stack URL → `ownerMap` (skipping vendor/extensions)**, attribute **slow INP via LoAF + `Timing-Allow-Origin`**, upload **private `(remote, sha)` source maps**, propagate **`traceparent`**, control **metric cardinality**, and **scrub PII centrally**."
  },
  sources: [
    ["MDN: Long Animation Frames API (LoAF)", "https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongAnimationFrameTiming"],
    ["MDN: `Timing-Allow-Origin` HTTP header", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Timing-Allow-Origin"],
    ["W3C Trace Context (`traceparent`)", "https://www.w3.org/TR/trace-context/"]
  ],
  code: `// Minimal LoAF attribution observer (falls back gracefully where unsupported)
function observeSlowRemotes(ownerMap, onSlow) {
  if (typeof PerformanceObserver === "undefined") return () => {};
  const supported = PerformanceObserver.supportedEntryTypes || [];
  if (!supported.includes("long-animation-frame")) return () => {};

  const po = new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      const top = [...(entry.scripts || [])].sort((a, b) => b.duration - a.duration)[0];
      if (!top?.sourceURL || top.duration < 50) continue;
      const owner = ownerMap.find(o => top.sourceURL.includes(o.prefix)) || { remote: "shell", team: "platform" };
      onSlow({ remote: owner.remote, team: owner.team, ms: Math.round(top.duration), url: top.sourceURL });
    }
  });
  po.observe({ type: "long-animation-frame", buffered: true });
  return () => po.disconnect();
}

console.log("observer helper:", typeof observeSlowRemotes);`,
  walk: [
    "Checks `supportedEntryTypes.includes('long-animation-frame')` so Safari/older browsers degrade cleanly with zero errors.",
    "Picks the longest-running script inside each slow animation frame (`>= 50ms`) and maps **`sourceURL`** via **`ownerMap`**!",
    "Returns **`() => po.disconnect()`** for clean unmount lifecycle.",
    "Remember: cross-origin CDNs **must** send **`Timing-Allow-Origin`** or `sourceURL` is masked for security!"
  ],
  blocks: {
    main: ["js", "LoAF slow-INP attribution observer"],
    intro: "Compare the **exact 2 CDN headers** unlocking error stacks **and** LoAF attribution:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Required remote CDN headers for full cross-origin observability",
        src: "Access-Control-Allow-Origin: https://shop.example.com   # + <script crossorigin=\"anonymous\">\nTiming-Allow-Origin: https://shop.example.com           # unlocks LoAF & Resource Timing!",
        notes: [
          "Without these two headers, cross-origin errors collapse to **`'Script error.'`** and perf attribution goes blind!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cors", label: "crossorigin + CORS + TAO headers set? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "issue", label: "Issue (0=JS render crash, 1=async error, 2=slow INP)", min: 0, max: 2, value: 2 }
    ],
    run: v => {
      if (!v.cors && v.issue !== 0) return "<b style='color:#f87171'>BLIND ('Script error.' 0:0)!</b> Missing <code>crossorigin</code>/<code>TAO</code> masks stack URLs &amp; LoAF script attribution!";
      if (v.issue === 0) return "<b style='color:#4ade80'>ErrorBoundary attributed!</b> Tagged <code>{ remote, releaseSha, team }</code> → routed straight to owning Slack channel!";
      if (v.issue === 1) return "<b style='color:#60a5fa'>Stack-URL attributed!</b> Parsed non-vendor frame → <code>ownerMap</code> → private source map unminifies exact line!";
      return "<b style='color:#a78bfa'>LoAF INP attributed!</b> <code>scripts[].sourceURL</code> → <code>ownerMap</code> pinpoints exact remote blocking the click!";
    }
  },
  exercises: [
    [
      "Why do cross-origin remote errors show up as **`'Script error.'` line `0:0`**?",
      "What HTML attribute and HTTP header are missing?",
      "CORS opt-in.",
      "Browsers redact cross-origin error details for security! Add **`crossorigin='anonymous'`** on `<script>` + **`Access-Control-Allow-Origin`** on the CDN."
    ],
    [
      "Which modern browser API tells you **which exact remote script URL** caused a slow **INP** click?",
      "Compare `longtask` vs the newer API.",
      "Animation Frames.",
      "**LoAF (`long-animation-frame` / `PerformanceLongAnimationFrameTiming`)** — exposes `scripts[].sourceURL`, `duration`, and `sourceFunctionName` (requires **`Timing-Allow-Origin`** for cross-origin!)."
    ],
    [
      "Why shouldn't you put **`userId`** or raw `/product/99182` paths as Prometheus/Datadog **metric** tags?",
      "Think unique time-series count.",
      "High cardinality.",
      "Millions of unique label combos **explode storage costs by 100×**! Keep metric tags **low-cardinality** (`remote`, `route`, `tier`); put `userId` only in **logs/traces/errors**."
    ]
  ],
  myths: [
    ["Let each of the 6 remote teams install its own Sentry/Datadog SDK.", "False — bloats JS by **200+ KB**, duplicates listeners, and fragments PII scrubbing! Run **1 Shell SDK**."],
    ["Upload `.map` source maps publicly alongside production JS.", "False — leaks proprietary source code! Upload **private maps keyed by `(remote, sha)`** and strip from public CDN."],
    ["Send all 6 teams' errors to one shared `#frontend-alerts` channel.", "False — creates massive alert fatigue & finger-pointing! Route straight to **`#team-<owner>`** via `ownerMap`."],
    ["Legacy `longtask` tells you which script froze an INP click.", "False — it only reports duration; use **LoAF** (`long-animation-frame`) for script attribution!"],
    ["Browser-extension errors (`chrome-extension://`) mean your app crashed.", "False — noise from user extensions; **filter them out** at ingestion!"]
  ],
  mistakes: [
    "Skipping `crossorigin='anonymous'` and `Timing-Allow-Origin` on remote CDN assets.",
    "Not skipping shared `react-dom`/vendor frames when parsing error stacks (blames Shell for everything!).",
    "Putting high-cardinality `userId` or raw URLs inside **metrics** labels.",
    "Forgetting central PII/input masking on session replays across checkout."
  ],
  say: "To attribute every error and slow interaction accurately across six federated remotes, I run one unified observability SDK in the Shell — never six duplicate Sentry SDKs — so we save bundle weight, scrub PII consistently, and attach the full activeVersions map to every event. On remote CDN assets I require crossorigin='anonymous' with Access-Control-Allow-Origin so cross-origin crashes don't collapse into useless 'Script error.', plus Timing-Allow-Origin to unlock script timing. Render crashes are tagged directly by each remote's ErrorBoundary; async and global errors skip vendor frames like react-dom and parse the topmost app stack-frame URL against an ownerMap registry to route straight to the owning team. For slow INP interactions, I use the Long Animation Frames (LoAF) API, reading the longest script's sourceURL and mapping it to ownerMap. Each remote CI uploads private source maps keyed by remote and SHA — never publicly — propagates W3C traceparent headers through the BFF to backend traces, filters out browser-extension noise, keeps metric tags low-cardinality, and routes alerts straight to the owning team's channel.",
  follow: [
    "Where LoAF isn't supported yet such as Safari, I pair it with progressive user-timing marks and strict per-remote bundle budgets in CI so no team flies blind.",
    ["Why **skip `react-dom` / vendor frames** when attributing stack traces?", "Otherwise a null dereference triggered inside a Reviews callback gets mis-attributed to React or the Shell!"],
    ["Difference between **low-cardinality metrics** and **traces/events**?", "Metrics aggregate counts/percentiles (`remote`, `route`, `tier` only); high-cardinality IDs (`userId`, `requestId`, stack) belong in **error events & traces**."],
    ["What's the role of **`activeVersions`** on every telemetry event?", "When 2 teams canary simultaneously, comparing error spikes by exact `(remote, sha)` pair pinpoints the culprit instantly!"],
    ["Why delete **`.map` source maps** from public CDN after uploading to Sentry?", "Protects proprietary code & internal paths from public scraping while still giving full unminified stack traces in alerts."]
  ],
  check: [
    ["What HTML attribute + CDN header fix useless cross-origin **`'Script error.'`** logs?", "**`crossorigin='anonymous'`** on `<script>` + **`Access-Control-Allow-Origin`** on CDN!"],
    ["Which browser API pinpoints the **exact remote script URL** behind a slow **INP** click?", "**LoAF** (`long-animation-frame` / `PerformanceLongAnimationFrameTiming`, with **`Timing-Allow-Origin`**)!"]
  ],
  quiz: [
    ["Why should **1 Shell collector** replace 6 separate remote Sentry SDKs?", "Saves **~200 KB** JS, guarantees uniform PII scrubbing, `traceparent`, and `activeVersions`."],
    ["How should **source maps** be keyed & stored across 6 independent repos?", "**Private/hidden**, keyed by **`(remote, releaseSha)`** — deleted from public CDN!"],
    ["Which header links frontend API requests straight to **backend microservice traces**?", "W3C **`traceparent`**."],
    ["Why shouldn't `userId` be placed in **metric** labels?", "Causes **cardinality explosion** (huge observability bills!)."]
  ],
  keys: [
    "**1 Shell SDK** + `activeVersions` + central PII scrubbing + W3C **`traceparent`**.",
    "**Kill `'Script error.'` & blind INP:** `crossorigin='anonymous'` + CORS + **`Timing-Allow-Origin`**.",
    "**Exact blame:** `ErrorBoundary` + **stack URL → `ownerMap`** (skip vendor!) + **LoAF** for INP.",
    "**Clean ops:** private `(remote, sha)` maps, drop extension noise, low-card metrics, **team-routed alerts**."
  ],
  moreKeys: [
    "Pair LoAF with CI perf budgets/marks for non-Chromium browsers.",
    "Mask checkout inputs globally in any session-replay SDK."
  ],
  rule: "One collector, full CORS/TAO headers, URL-mapped ownership, and alerts straight to the team that can fix them.",
  portal: {
    good: [
      "**1 unified Shell SDK**, `crossorigin='anonymous'` + CORS + **`Timing-Allow-Origin`**, private **`(remote, sha)` source maps**.",
      "Attribute crashes via `ErrorBoundary` + stack URL → **`ownerMap`**; attribute slow **INP** via **LoAF**; route alerts per team!"
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "observability", "performance"],
      src: "po.observe({ type: 'long-animation-frame', buffered: true });\n// Map culprit.sourceURL -> ownerMap -> owning team Slack/PagerDuty!"
    }
  }
});
