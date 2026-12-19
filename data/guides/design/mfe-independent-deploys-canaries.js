registerGuide("mfe-independent-deploys-canaries", {
  id: "mfe-independent-deploys-canaries",
  track: "design",
  order: 34,
  level: "Hard",
  title: "Independent deploys with per-remote canaries and rollback in seconds",
  concepts: ["microfrontends", "devops", "reliability", "architecture"],
  goal: "You will be able to design a **CI/CD + runtime promotion pipeline for independent MFE deploys** — **immutable artifact builds, automated contract/perf gates, sticky per-remote canary routing (`1% → 10% → 50% → 100%`), automated SLO rollback (error/LCP/conversion!), session pinning, and instant 1-second pointer reversal**!",
  expects: "Principal-level frontend platform engineering question! Interviewers check **decoupling artifact build (slow, CI) from traffic promotion (instant, pointer flip!)**, **sticky deterministic canary bucketing (don't flip users mid-session!)**, **per-remote automated rollback metrics** (not waiting for a human to notice!), **forward-compatible state/storage rollbacks**, and **preventing simultaneous overlapping canary blame ambiguity**!",
  ask: [
    "Design **independent deploys with per-remote canaries** and **rollback in seconds** across 6 teams.",
    "Why should **code rollback** NOT require re-running your CI build?",
    "What happens when **2 remotes canary at the exact same time** and conversion drops?"
  ],
  words: [
    ["Build once, promote everywhere", "Building immutable `/<sha>/` artifacts **once** in CI; promoting staging → canary → prod simply moves a **JSON pointer**!"],
    ["Control plane vs Data plane", "**Data plane:** static CDN chunks (`immutable`, 72h retention). **Control plane:** tiny `manifest.json` / Edge KV assigning `{ stableSha, canarySha, canaryPct }`."],
    ["Per-remote canary", "Routing **only 5% of users** to `reviews@v42` while keeping `cart`, `checkout`, and `header` on `stable`!"],
    ["Sticky canary bucketing", "Hashing `hash(userId + ':' + remoteName) % 100` so a user in `canary` stays on `v42` across refreshes — **never flaps `v41 ↔ v42`!**"],
    ["Automated SLO rollback", "CI/monitor watching **error rate, chunk `404`s, p75 LCP/INP, and funnel conversion** — auto-flipping `canaryPct → 0%` if thresholds breach!"],
    ["Minimum sample / soak time", "Don't promote `5% → 50%` after 30 seconds of 12 visits — wait for **statistical sample + soak window** (e.g. 15–30 min)!"],
    ["Blame / canary collision", "If **Cart** and **Buy Box** both canary simultaneously and checkout drops `-4%`, you don't know which team caused it — use **attribution tags** (`activeCanaries[]`) or brief mutex windows for Tier-0!"],
    ["Forward/backward state safety", "If `v42` writes a new `localStorage` schema, rolling back to `v41` **must not crash**! Keep client storage changes **additive/tolerant**."],
    ["QA / employee dogfood header", "Routing internal staff (cookie/header `x-mfe-reviews=v42`) to `100%` of the new SHA before even `1%` of shoppers see it!"],
    ["Audit trail & Slack/PagerDuty", "Logging every promotion/rollback (`{ remote, fromSha, toSha, reason, actor }`) so incident responders see exact timelines."],
    ["Instant edge invalidation", "Serving manifest via **Cloudflare KV / Fastly Config / short-TTL cache (`10–30s`)** so rollback hits 100% of new traffic in **< 30 seconds**!"],
    ["Artifact retention window", "Keeping **previous 3–10 immutable SHAs (72+ h)** warm on CDN so rollback **never** hits a cold build or `404`!"]
  ],
  like: [
    "A dimmer switch on each stage spotlight instead of rewiring the whole theater",
    "Turn Spotlight #3 down to zero in 1 second — the other 5 lights never flicker!",
    [
      ["Immutable `/<sha>/` builds", "Both the **old bulb (`v41`)** and **new bulb (`v42`)** stay plugged into the ceiling ready to go."],
      ["Per-remote canary (`5%`) + sticky hash", "Turning the **new bulb up to 5%** for the same small section of seats — nobody sees it strobe on/off!"],
      ["Automated rollback (`< 30s`)", "A light sensor instantly flipping **Spotlight #3 back to `v41`** the moment glare spikes!"]
    ]
  ],
  flow: [
    "**CI Build (once!):** build + upload immutable **`/reviews/<sha-42>/`** → run **contract + Playwright smoke + KB budget gates**",
    "**Internal preview (0% public):** dogfood via cookie/query override (`x-mfe-override=reviews:<sha-42>` — allowlisted staff only!)",
    "**Progressive canary:** flip Edge KV / manifest: **`1% → 5% → 25% → 50% → 100%`** with **sticky hash(`userId:remote`)** + soak windows",
    "**Auto-guardrails:** monitor **JS errors, `404`s, p75 LCP/INP, conversion** segmented by `activeCanaries[]` → **auto-set `canaryPct = 0`** on breach!",
    "**Rollback in seconds:** pointer flips back to **`<sha-41>`** (still warm on CDN!) — **NO rebuild, NO redeploy!**"
  ],
  who: ["Build once, flip ptr", "Sticky `id:remote`", "1%→5%→25%→100%", "Auto-rollback SLOs", "Additive storage"],
  read: "**Separate slow CI builds from instant pointer flips** — canary each remote **independently with sticky hashing**, watch **attributed SLOs** to **auto-rollback in seconds**, and keep **old releases warm + client storage backward-compatible**!",
  explain: [
    "Why do slow rollbacks happen? Because teams couple **building code** to **releasing traffic** — reverting a bad push triggers a 15-minute CI rebuild + Docker rollout + cache flush! In a federated platform, **decouple the two completely**: CI builds **once** into immutable `/<remote>/<sha>/` CDN folders (retained **72+ hours**), passing contract tests, `.d.ts` checks, Playwright smoke tests, and KB budgets. **Releasing** is strictly updating a tiny **Edge KV / short-TTL manifest control plane**: `{ stable: 'v41', canary: 'v42', canaryPct: 5 }`!",
    "To make **per-remote canaries trustworthy**, use **sticky deterministic hashing salted by `remoteName`** (`hash(userId + ':' + remoteName) % 100 < canaryPct`) — so a user stays on `v42` across refreshes (**no flapping!**) and two teams' canaries stay statistically uncorrelated! Gate each ramp step (`1% → 5% → 25% → 100%`) behind **soak time + automated SLO checks** comparing `canary` directly against `stable` on **JS error rate, chunk `404`s, p75 LCP/INP, and business conversion** — auto-flipping `canaryPct = 0` on breach!",
    "**Call out the 3 subtle staff edge cases**: **(1) Canary override cookies** should be allowlisted/internal-only (or signed) so attackers can't force unreviewed builds! **(2) Overlapping Tier-0 canaries** — tag every RUM event with the full **`activeVersions` map** so if Cart and Buy Box canary together, regressions isolate immediately (and serialize Tier-0 checkout canaries if needed!). **(3) Rollback safety of client state** — if `v42` writes a breaking `localStorage`/`IndexedDB` schema, rolling back to `v41` breaks! Keep client storage **additive/tolerant** across `N` / `N-1`!"
  ],
  steps: [
    [
      "Build **immutable artifacts once** + pass CI quality gates",
      "Deploy `/<remote>/<sha>/` (`immutable` cache, **72+ h retention**); require green **contract test, Playwright smoke, and gz-KB budget** before eligibility.",
      "Zero rebuilds during promotion or rollback — exact tested bytes ship to 100%!"
    ],
    [
      "Separate **deployment** from **traffic promotion** (Edge KV / manifest)",
      "Store `{ stableSha, canarySha, canaryPct, updatedAt }` in **Edge KV / short-TTL manifest (`10–30s`)** — atomic updates with audit history.",
      "Rollback hits new requests in **seconds**, not 15 minutes!"
    ],
    [
      "Bucket users **stickily** (`hash(userId + ':' + remoteName) % 100`)",
      "Never use `Math.random()` (users flap `v41 ↔ v42` on every refresh!); salt with `remoteName` so 6 teams' canaries remain **independent**.",
      "Clean user experience and clean A/B comparison stats!"
    ],
    [
      "Add **staff-only preview override** before 1% public traffic",
      "Signed/internal cookie or header lets engineers test exact prod integration on `v42` safely before public exposure.",
      "Catches real production API/CDN/CSP quirks at **0% customer blast radius**!"
    ],
    [
      "Automate **canary ramp + SLO auto-rollback**",
      "Ramp **`1% → 5% → 25% → 50% → 100%`** with soak windows. Auto-abort (`canaryPct = 0`) if **error rate, chunk `404`s, p75 LCP/INP, or checkout conversion** regress vs `stable`!",
      "Stops bad Friday deploys in minutes even before a human opens Slack!"
    ],
    [
      "Protect **storage schema rollbacks & concurrent canary attribution**",
      "Keep `localStorage`/IndexedDB edits **backward-compatible**; attach **`activeVersions` map** to every error/RUM event (and serialize Tier-0 Checkout canaries).",
      "Ensures rolling back `v42 → v41` never breaks users whose browsers already ran `v42`!"
    ]
  ],
  detail: {
    gives: "6 teams deploying independently all day with **< 30s rollback**, zero flapping users, and automated SLO protection.",
    not: "Instant manifest rollback **cannot undo destructive backend DB migrations or server side effects** — backend APIs still need Expand-and-Contract!"
  },
  tables: [
    {
      at: 5,
      title: "Automated canary rollback gates (compare `canary` vs `stable`)",
      head: ["Metric", "Example auto-rollback trigger", "Why"],
      rows: [
        ["**JS error rate**", "`> 2×` stable (min 500 sessions)", "Catches runtime crashes fast"],
        ["**Chunk `404` rate**", "`> 0.5%` loads", "Catches incomplete/half-deployed assets"],
        ["**p75 LCP / INP**", "`+150 ms` / `+40 ms` regression", "Catches accidental perf bloat"],
        ["**Funnel conversion**", "Significant drop vs stable", "Catches silent broken buttons/logic!"]
      ],
      note: "Always include a **minimum sample threshold** so 2 random errors at `1%` don't cause noisy false rollbacks!"
    }
  ],
  more: {
    5: {
      how: "Test this **automated canary evaluator** deciding `HOLD`, `PROMOTE`, or **`ROLLBACK`**:",
      lang: "js",
      code: "function evaluateCanary({ sessions, stableErrRate, canaryErrRate, lcpDeltaMs, chunk404Pct }) {\n  if (chunk404Pct > 0.5) return 'ROLLBACK: chunk 404 spike';\n  if (sessions >= 500 && canaryErrRate > stableErrRate * 2) return 'ROLLBACK: error spike';\n  if (sessions >= 500 && lcpDeltaMs > 150) return 'ROLLBACK: LCP regression';\n  return sessions >= 1000 ? 'PROMOTE' : 'HOLD (gathering sample)';\n}\nconsole.log(evaluateCanary({ sessions: 800, stableErrRate: 0.002, canaryErrRate: 0.009, lcpDeltaMs: 10, chunk404Pct: 0 }));\nconsole.log(evaluateCanary({ sessions: 1200, stableErrRate: 0.002, canaryErrRate: 0.002, lcpDeltaMs: 20, chunk404Pct: 0 }));",
      out: "ROLLBACK: error spike\nPROMOTE",
      see: "Clear statistical gates take emotion and guesswork out of **rolling back broken deploys automatically**!",
      trade: "For immediate disasters (chunk `404`s), trigger **even before 500 sessions**!"
    }
  },
  staff: [
    "**Don't allow unsigned public `?mfe_version=` overrides in prod!** Attackers could force users onto old vulnerable SHAs (`?mfe_version=old-xss-build`). Restrict overrides strictly to **authenticated internal employees / signed tokens**!",
    "**Keep canary sessions pinned inside the open tab:** embed the resolved SHAs into `__MFE_MANIFEST__` so ramping `5% → 25%` never flips half a user's lazy chunks mid-session.",
    "**Client storage compatibility on rollback:** rolling back code from `v42 → v41` leaves any `localStorage`/IndexedDB shape `v42` wrote sitting in the user's browser — `v41` must degrade cleanly if unknown fields appear!",
    "**Avoid 'canary jam' on Tier-0 Checkout:** allow *independent* simultaneous canaries across unrelated domains (Search, Reviews), yet **serialize overlapping canaries inside the same Tier-0 funnel** when blame ambiguity would be costly."
  ],
  deeper: {
    titles: [
      "Control plane (Edge KV/manifest) vs Data plane (immutable CDN assets)",
      "Sticky **`hash(userId:remoteName)`** vs flapping `Math.random()`",
      "Signed internal preview overrides (blocking old-SHA downgrade attacks!)",
      "Rollback safety of client storage (`localStorage` / IndexedDB)"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-observability-team-attribution", "mfe-fault-isolation-degradation"]
  },
  practice: {
    title: "Independent canary pipeline",
    after: 1,
    points: [
      ["Decouple build & flip", "Build immutable `/<sha>/` once; promote/rollback via **Edge KV pointer (`< 30s`)**."],
      ["Sticky + independent", "Hash **`userId:remoteName`** (no flapping!); ramp `1% → 5% → 25% → 100%`."],
      ["Auto-rollback safely", "Watch errors, `404`s, LCP/INP, conversion; keep **storage backward-compatible**."]
    ]
  },
  senior: {
    layers: {
      title: "Per-remote canary & rollback architecture",
      head: ["Stage", "Mechanism", "Key property"],
      rows: [
        ["Build", "Immutable `/<sha>/` + 72h CDN retention", "Zero rebuild on rollback"],
        ["Gates", "Contract + Playwright + gz-KB budget", "Blocks broken builds pre-prod"],
        ["Control plane", "Edge KV / short-TTL manifest (`10–30s`)", "**Seconds-fast rollback**"],
        ["Bucketing", "`hash(userId:remoteName) % 100`", "Sticky, independent per team"],
        ["Guardrails", "Auto-rollback on errors/`404`/LCP/conv", "Self-healing deploys"]
      ],
      note: "Restrict version-override headers/cookies to **signed/internal staff** — prevents downgrade attacks!"
    },
    groups: [
      [
        "Non-obvious rollback failure",
        [
          ["Rollback doesn't undo `localStorage`", "If `v42` overwrote a user's cart draft with a new format, rolling back to `v41` **crashes on read** unless storage schemas are **additive/versioned**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** deploy frequency per squad, **MTTR (target `< 2 min`)**, canary auto-rollback rate, change-failure rate, and `activeVersions` parity."
    ],
    code: {
      lang: "json",
      src: "{ \"reviews\": { \"stable\": \"v41\", \"canary\": \"v42\", \"canaryPct\": 5 } }\n// Rollback = flip canaryPct: 0 (propagates via Edge KV in seconds!)",
      see: "One atomic field change rolls back **100% of canary traffic in seconds** — zero rebuild!"
    },
    add: "Senior engineers **decouple immutable CI builds from Edge KV/manifest pointer flips**, use **sticky `userId:remoteName` bucketing**, secure **staff-only preview overrides (preventing downgrade attacks!)**, enforce **automated SLO rollback gates with minimum sample sizes**, handle **overlapping Tier-0 canary attribution**, and keep **client storage rollback-safe**."
  },
  sources: [
    ["Google SRE Workbook: Canarying Releases", "https://sre.google/workbook/canarying-releases/"],
    ["Martin Fowler: Canary Release", "https://martinfowler.com/bliki/CanaryRelease.html"]
  ],
  code: `// Per-remote sticky canary selector + instant rollback (0% = full rollback!)
function resolveRemoteSha(userId, remoteName, config) {
  if (!config.canary || config.canaryPct <= 0) return config.stable;
  if (config.canaryPct >= 100) return config.canary;
  let h = 2166136261;
  const key = userId + ":" + remoteName;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100) < config.canaryPct ? config.canary : config.stable;
}

const cfg = { stable: "v41", canary: "v42", canaryPct: 10 };
console.log("normal:", resolveRemoteSha("u-12", "reviews", cfg));
cfg.canaryPct = 0; // 1-second rollback!
console.log("rolled back:", resolveRemoteSha("u-12", "reviews", cfg));`,
  walk: [
    "Setting **`canaryPct = 0`** rolls back 100% of traffic back to warm **`v41`** in seconds — zero rebuild!",
    "Salting the hash with **`remoteName`** guarantees Team A's 10% canary users aren't the exact same 10% seeing Team B's canary.",
    "Determinism guarantees **zero flapping** (`v41 ↔ v42`) as a user refreshes or navigates!",
    "Remember to also log **`{ remote, fromSha, toSha, actor, reason }`** on every flip."
  ],
  blocks: {
    main: ["js", "Sticky per-remote canary resolver"],
    intro: "And remember the **progressive ramp schedule** protecting both users and stats:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Progressive canary ramp with automated SLO checks",
        src: "0% (staff dogfood) -> 1% (smoke) -> 5% (15m soak) -> 25% (15m) -> 50% (30m) -> 100% (promote!)\nAny breach (error > 2x | chunk 404 > 0.5% | LCP +150ms) => AUTO canaryPct = 0",
        notes: [
          "Keep **`v41` warm on CDN for 72+ hours** even *after* `v42` hits 100%!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pct", label: "Canary % (0=rolled back, 5=canary, 100=full)", min: 0, max: 100, value: 5 },
      { id: "errSpike", label: "Canary error spike? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.errSpike && v.pct > 0) return `<b style='color:#f87171'>AUTO-ROLLBACK TRIGGERED!</b> Error spike detected at ${v.pct}% → Edge KV flips <code>canaryPct: 0</code> (back to warm <code>v41</code> in <b>seconds!</b>)`;
      if (v.pct === 0) return "<b style='color:#fbbf24'>ROLLED BACK (0%):</b> 100% traffic safely served from warm immutable <code>v41</code> (0 rebuild!).";
      return `<b style='color:#4ade80'>CANARY HEALTHY (${v.pct}%):</b> Sticky users on <code>v42</code>; SLOs green (errors, 404s, LCP, conversion) — ready to advance!`;
    }
  },
  exercises: [
    [
      "Why shouldn't rollback trigger a **new CI build and deploy**?",
      "How long does a rebuild take during an active checkout outage?",
      "Too slow!",
      "A CI rebuild takes **10–20 minutes** while revenue burns! Keeping immutable `/<sha>/` folders warm and **flipping an Edge KV pointer** rolls back in **seconds**."
    ],
    [
      "Why is `Math.random() < 0.05` terrible for a 5% canary?",
      "What happens when the same user hits Refresh?",
      "Flapping!",
      "Users bounce randomly **`v41 → v42 → v41`**, destroying UX and corrupting metrics! Use deterministic **`hash(userId + ':' + remoteName) % 100`**."
    ],
    [
      "Why must `?mfe_override=v30` query overrides be **authenticated / signed** in prod?",
      "What could an attacker link a victim to?",
      "Downgrade attack!",
      "Anyone could share a link forcing victims onto an **old build with a known XSS vulnerability**! Restrict overrides to **authenticated staff / signed tokens**."
    ]
  ],
  myths: [
    ["Rollback by running `git revert` and waiting for CI.", "False — takes 10–20 minutes! Roll back in **seconds** by flipping the **manifest/Edge KV pointer** to warm `prevSha`."],
    ["Use `Math.random()` for 5% canary traffic splitting.", "False — causes jarring **flapping** across refreshes! Use sticky **`hash(userId:remoteName)`**."],
    ["Leave `?mfe_version=` overrides open publicly for easy QA.", "False — enables **downgrade attacks** to old vulnerable SHAs! Restrict to **signed/internal staff**."],
    ["Manifest rollback undoes everything including client `localStorage` changes.", "False — `v41` must tolerate any **additive `localStorage`/IndexedDB shape** `v42` wrote!"],
    ["Auto-rollback on the very first single JS error at 1%.", "False — noisy false alarms! Require a **minimum sample size** (except hard chunk `404` spikes)."]
  ],
  mistakes: [
    "Overwriting live remote artifacts instead of keeping immutable `/<sha>/` folders.",
    "Forgetting to include `activeVersions` tags in RUM/error events (blame chaos when 2 teams canary!).",
    "Hashing `userId` without `remoteName` (same 5% eat every team's bugs!).",
    "Skipping soak time between ramp steps (`1% → 100%` in 10 seconds)."
  ],
  say: "To enable independent deploys with per-remote canaries and rollback in seconds, I decouple slow immutable CI builds from instant traffic promotion. Every CI run builds once into a unique immutable CDN path like /reviews/sha-42/ — kept warm for 72-plus hours — and passes contract tests, Playwright smoke checks, and gz-KB budgets. A tiny control plane in Edge KV or a short-TTL manifest tracks stableSha, canarySha, and canaryPct per remote. Before any public traffic, internal staff dogfood via an authenticated or signed override — never open public query overrides, which enable downgrade attacks. Public rollout ramps progressively from 1 to 5, 25, 50, and 100 percent using sticky deterministic hashing salted by remoteName so users never flap and teams stay independent. Automated SLO monitors compare canary against stable on JS error rate, chunk 404s, p75 LCP/INP, and conversion — with minimum sample thresholds to avoid noise — flipping canaryPct back to zero automatically on breach. Finally, we tag telemetry with activeVersions to prevent blame ambiguity during concurrent canaries and keep client storage changes backward-compatible so rolling back code never crashes on newer stored data.",
  follow: [
    "I also flag the one boundary pointer rollback cannot fix: destructive backend DB migrations or side effects — backend contracts still require Expand-and-Contract.",
    ["Why salt the canary hash with **`remoteName`**?", "Prevents the **exact same 5% of shoppers** from absorbing every single team's canary bugs simultaneously!"],
    ["How fast does a **pointer rollback** take effect?", "**Seconds** (`10–30s` Edge KV propagation or short manifest TTL) — zero CI rebuild!"],
    ["When should you **serialize canaries**?", "Only inside the **same Tier-0 revenue funnel** (e.g. Cart + Checkout) if simultaneous tests would make incident attribution ambiguous."],
    ["Why keep **`v41` on CDN** even after `v42` hits 100%?", "Open tabs, cached SSR HTML, and emergency rollback still need `v41` chunks for **72+ hours**!"]
  ],
  check: [
    ["How do you roll back a broken remote in **seconds** without rebuilding?", "Flip **`canaryPct = 0`** / pointer back to the **warm immutable `prevSha`** in Edge KV / manifest!"],
    ["Why restrict **preview version overrides** to signed/internal staff?", "Prevents **downgrade attacks** forcing users onto old vulnerable JS bundles!"]
  ],
  quiz: [
    ["Why use **`hash(userId:remoteName) % 100`** instead of `Math.random()`?", "Keeps users **sticky** across refreshes (no flapping) and **independent** across teams!"],
    ["Name 3 metrics that should trigger **automated canary rollback**.", "**JS error rate**, **chunk `404` rate**, and **p75 LCP/INP** (plus **funnel conversion**!)."],
    ["What must remain true about **`localStorage` / IndexedDB** changes during a canary?", "They must be **backward-compatible / additive** so rolling back to `v41` won't crash!"],
    ["Why require a **minimum sample threshold** before auto-rolling back on error rate?", "Prevents **1–2 noisy random errors** at 1% from triggering false rollbacks (chunk `404` spikes can trip fast!)."]
  ],
  keys: [
    "**Decouple build & promote:** immutable `/<sha>/` (72h warm!) + **Edge KV pointer (`< 30s` rollback)**.",
    "**Sticky & independent:** `hash(userId:remoteName) % 100` + **signed/staff-only preview overrides**.",
    "**Progressive SLO gates:** `1% → 5% → 25% → 100%`; auto-rollback on **errors, `404`s, LCP/INP, conversion**.",
    "**Rollback safety:** tag `activeVersions` in RUM, **additive client storage**, serialize Tier-0 when needed."
  ],
  moreKeys: [
    "Audit-log every flip (`{ remote, fromSha, toSha, actor, reason }`).",
    "Pointer rollback only reverts frontend code — backend still needs Expand-and-Contract."
  ],
  rule: "Build once immutably, canary stickily per remote, auto-rollback on SLOs, and never wait for CI during an outage.",
  portal: {
    good: [
      "Immutable `/<sha>/` artifacts (72h warm) + **Edge KV pointer** (`canaryPct` rollback in seconds, zero rebuild!).",
      "Sticky `hash(userId:remoteName)`, staff-only overrides, SLO auto-rollback (errors/`404`/LCP/conv), additive storage."
    ],
    code: {
      lang: "json",
      tags: ["microfrontends", "devops", "reliability"],
      src: "{ \"reviews\": { \"stable\": \"v41\", \"canary\": \"v42\", \"canaryPct\": 5 } }"
    }
  }
});
