registerGuide("migrate-monolith-to-mfe", {
  id: "migrate-monolith-to-mfe",
  track: "design",
  order: 22,
  level: "Hard",
  title: "Migrate a legacy monolith to micro-frontends incrementally, and know when not to",
  concepts: ["architecture", "microfrontends", "migration", "staff"],
  goal: "You will be able to plan a **low-risk strangler-fig migration from a legacy monolith to micro-frontends (MFEs)** — **when NOT to split (Conway's Law & small teams!), vertical slice ownership, shell/edge routing seams, shared-contract freeze, canary rollouts, dual-run metrics, and rollback levers**!",
  expects: "Staff-level architecture question! Interviewers immediately listen for **whether you push back on MFEs when a modular monolith is better**, **vertical domain slices (not header/sidebar micro-apps!)**, **the Strangler Fig pattern starting at a low-risk leaf route**, **one platform team owning CI/contracts/observability**, and **quantified exit criteria**!",
  ask: [
    "How would you **incrementally migrate** a large legacy frontend monolith to **micro-frontends**?",
    "**When should you NOT** adopt micro-frontends?",
    "Which route do you extract **first**, and how do you **roll back** safely?"
  ],
  words: [
    ["Micro-frontend (MFE)", "Independently built, tested, and **deployed** frontend slice owned end-to-end by one product team."],
    ["Modular monolith", "Single deployable repo organized into **strictly bounded internal packages** (workspaces) — beats MFEs for most teams < 30 devs!"],
    ["Conway's Law", "Systems mirror org communication structure — MFEs solve **organizational scaling bottlenecks**, not pure technical ones."],
    ["Strangler Fig pattern", "Replacing a legacy system **one route/feature slice at a time** behind a routing seam until the monolith shrinks away."],
    ["Vertical slice", "Full business journey owned by 1 team (e.g. `/checkout`, `/account/billing`) — **NOT** horizontal UI crumbs (button/header)!"],
    ["Shell / Host app", "Thin orchestrator owning the chrome, auth bootstrap, top-level router, error boundaries, and shared runtime singletons."],
    ["Edge / reverse-proxy seam", "CDN/ALB routing `/billing/*` to the new MFE while everything else hits the legacy monolith (zero risky big-bang!)."],
    ["Hard nav vs soft nav", "Full page reload across old/new stack boundaries (simplest & safest!) vs client-side SPA transition."],
    ["Dual-run / Shadow parity", "Running the new slice behind a flag/canary with side-by-side conversion, error, and Core Web Vitals checks."],
    ["Shared contract tax", "Auth tokens, design tokens, route manifest, analytics, and React version compatibility — real ongoing cost of MFEs!"],
    ["Big-bang rewrite trap", "Freezing features for 12 months to rebuild from scratch — almost always fails, slips, or misses hidden edge cases."],
    ["Kill / rollback lever", "Flipping one edge route rule or remote manifest pointer back to the legacy monolith in **< 60 seconds**."]
  ],
  like: [
    "Renovating an airport terminal while flights keep landing every minute",
    "Never close the entire airport for 2 years to pour new concrete!",
    [
      ["Strangler Fig", "Building **Gate A** cleanly behind a temporary wall, routing 10% of flights there, then moving Gate B next."],
      ["Vertical slice", "Moving an **entire gate + check-in desk**, not just replacing the coffee machine at every gate at once."],
      ["When NOT to split", "A **3-person café** doesn't need airport-scale terminal managers — one tidy kitchen (**modular monolith**) is 5× faster!"]
    ]
  ],
  flow: [
    "**Step 0 — Gate check:** Is deploy coupling across **5+ autonomous teams** truly blocking delivery? If no → **modular monolith!**",
    "**Pick a seam:** edge/proxy router (or thin Shell) splitting by **route prefix** (`/settings/*` first — low revenue risk!)",
    "**Freeze tiny platform contract:** auth cookie/BFF, CSS tokens/prefix, telemetry tags (`remote`, `version`), rollback switch",
    "**Strangle slice by slice:** **canary 1% → 10% → 50% → 100%**, compare LCP/INP/error rate/conversion vs legacy",
    "**Retire monolith routes:** delete dead code promptly; **don't migrate checkout/core revenue until the platform is battle-tested!**"
  ],
  who: ["Modular monolith first", "Strangler Fig", "Vertical slices", "Edge route seam", "60s rollback"],
  read: "**Only split to solve real team-scale bottlenecks**; migrate **one low-risk vertical route at a time** behind a reversible edge/shell seam, and **never rewrite everything in a big bang**!",
  explain: [
    "Start by earning instant credibility: **most companies should NOT use micro-frontends.** MFEs multiply operational overhead — duplicate bundles, React version skew, cross-team routing, distributed debugging, CSS collisions, and contract drift. If fewer than ~30–40 frontend engineers work on the app or a single team ships it, a **modular monolith** (monorepo + strict ESLint package boundaries + remote caching + fast CI) gives **90% of the benefit at 10% of the cost**!",
    "When **independent team deployments truly unblock shipping** (e.g. 6–15 autonomous squads constantly blocking each other's release trains), execute an **incremental Strangler Fig migration**: **(1)** Introduce a thin routing seam (edge proxy / CDN or host Shell) with a **< 60-second rollback toggle** back to the monolith. **(2)** **Never** start with checkout or homepage — extract a **low-risk, high-value vertical leaf slice** first (like `/account/preferences` or `/help`) to prove build pipelines, observability, design tokens, auth sharing, and Core Web Vitals.",
    "**(3)** Prefer **hard navigations (`<a>`)** across legacy-vs-new stacks initially — they eliminate memory leaks, dual React trees, and shared CSS pollution for free! **(4)** Freeze a **tiny, boring platform contract** (auth via `HttpOnly` cookie/BFF, namespaced design tokens, versioned analytics/error attribution). **(5)** Canary each slice (`1% → 10% → 100%`) comparing conversion, error rate, and LCP/INP against legacy — deleting monolith code right after ramp!"
  ],
  steps: [
    [
      "Challenge the premise: **MFE vs Modular Monolith**",
      "Audit real pain: is CI slow? (Fix with Turborepo/Nx remote cache!) Is release coupling hurting 6+ independent teams? Only then choose MFEs.",
      "Applying MFEs to a 6-dev team slows everyone down with distributed-system tax for zero gain."
    ],
    [
      "Define **vertical business slices** (1 team = 1 journey)",
      "Split by business domain (`/catalog`, `/cart`, `/checkout`, `/account`), **never** by UI chrome widgets or micro-atoms.",
      "Minimizes cross-team PRs needed to ship a single user-facing feature."
    ],
    [
      "Establish a **reversible routing seam** first",
      "Edge proxy (Cloudflare/Nginx/ALB) or thin Shell routes `/slice/*` to the new app and everything else to legacy — with a **60-second flip-back switch**.",
      "Makes every deployment reversible even if a subtle checkout bug appears at 10% traffic."
    ],
    [
      "Start with a **low-risk pilot slice** + tiny platform contract",
      "Pick `/account/settings` or `/docs` — NOT homepage or checkout! Standardize `HttpOnly` BFF auth, error attribution, and prefixed design tokens.",
      "Lets teams learn MFE deployment, monitoring, and SSR/CSR quirks where mistakes are cheap."
    ],
    [
      "Canary, measure parity, and prefer **simple seams**",
      "Use hard page navigations across old↔new stacks at first; canary `1% → 10% → 50% → 100%` tracking LCP, INP, JS KB, errors, and business conversion.",
      "Prevents invisible performance or revenue regressions during transition."
    ],
    [
      "Retire monolith code & enforce **golden-path ownership**",
      "Delete old monolith routes immediately post-ramp (no zombie dual-maintenance!), and staff a small platform group owning scaffolds, CI, and budgets.",
      "Stops teams inventing 6 incompatible build configs, routers, and state libraries!"
    ]
  ],
  detail: {
    gives: "Zero-downtime incremental modernization, instant rollback, and real team autonomy when team size justifies it.",
    not: "MFEs do **NOT** automatically speed up page loads or fix messy product requirements — they trade **build/team coupling** for **runtime integration complexity**!"
  },
  tables: [
    {
      at: 1,
      title: "Modular Monolith vs Micro-Frontends",
      head: ["Signal", "Pick **Modular Monolith**", "Consider **Micro-Frontends**"],
      rows: [
        ["Frontend team size", "`< 30` engineers (1–3 squads)", "`40–200+` engineers (6+ autonomous squads)"],
        ["Main bottleneck", "Slow CI / messy imports", "Release trains blocking independent teams"],
        ["Deploy coupling", "Fine with trunk-based daily deploys", "Strict regulatory/domain deploy isolation"],
        ["Runtime overhead", "**Zero** (1 bundle, 1 React)", "High (contracts, skew, cross-app routing)"],
        ["Shared UI consistency", "Trivial (1 repo)", "Hard (needs versioned design system)"]
      ],
      note: "Always try **monorepo + remote cache + code owners + feature flags** *before* paying the MFE runtime tax!"
    }
  ],
  more: {
    5: {
      how: "Model a **safe reversible edge-routing rollout** deciding legacy vs new MFE per request:",
      lang: "js",
      code: "function routeSlice(path, bucket, pct, killSwitch) {\n  if (killSwitch || !path.startsWith('/account')) return 'legacy-monolith';\n  return bucket < pct ? 'mfe-account' : 'legacy-monolith';\n}\nconsole.log('5% bucket 2:', routeSlice('/account/billing', 2, 5, false));\nconsole.log('5% bucket 20:', routeSlice('/account/billing', 20, 5, false));\nconsole.log('kill-switch ON:', routeSlice('/account/billing', 2, 100, true));",
      out: "5% bucket 2: mfe-account\n5% bucket 20: legacy-monolith\nkill-switch ON: legacy-monolith",
      see: "One boolean **edge kill-switch** flips 100% of traffic back to the proven monolith in **seconds**!",
      trade: "Dual-running requires keeping legacy alive until 100% ramp + soak window completes."
    }
  },
  staff: [
    "**Hard nav across old↔new beats fragile shared runtimes!** During migration, a clean `<a href='/new-slice'>` wipes stale globals, old CSS resets, and duplicate React instances for free — add SPA soft-nav only *if* metrics demand it!",
    "**Don't migrate the highest-revenue page first!** Pilot on `/settings` or `/order-history`, refine observability & error budgets, *then* tackle PDP/checkout.",
    "**Delete legacy code on a strict schedule:** keeping old + new alive for 18 months doubles bug-fixing cost and confuses every new hire.",
    "**Don't force tech-stack anarchy:** 'Independent deploys' ≠ '5 frameworks on 1 page!' Loading React + Vue + Angular triples JS weight and crushes mobile INP."
  ],
  deeper: {
    titles: [
      "Modular monolith (Nx/Turborepo) vs true runtime MFEs",
      "Edge proxy vs build-time packages vs Module Federation seams",
      "Pilot slice selection, parity metrics & 60-second rollback",
      "Avoiding 'framework anarchy' (5 frameworks = ruined LCP)"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-federated-nextjs-routing", "mfe-fault-isolation-degradation"]
  },
  practice: {
    title: "Strangler Fig decision rubric",
    after: 1,
    points: [
      ["First ask: **Why not a modular monolith?**", "Fix slow CI with remote caching & workspaces before splitting runtimes."],
      ["Migrate a **low-risk vertical leaf** first", "Edge seam + `HttpOnly` auth + **< 60s rollback** toggle."],
      ["Canary & delete old code", "Compare LCP, INP, errors, conversion — then retire the monolith route!"]
    ]
  },
  senior: {
    layers: {
      title: "MFE migration phases",
      head: ["Phase", "Goal", "Exit criteria"],
      rows: [
        ["0. Gate check", "Prove modular monolith isn't enough", "Clear org/deploy bottleneck metric"],
        ["1. Seam & shell", "Edge router + auth + telemetry + kill-switch", "Rollback verified `< 60s`"],
        ["2. Pilot slice", "Ship low-risk route (`/settings`)", "LCP/INP/errors ≤ legacy baseline"],
        ["3. Expand slices", "Migrate core vertical journeys", "Independent team deploy frequency ↑"],
        ["4. Decommission", "Delete dead monolith routes", "Zero zombie dual-maintenance"]
      ],
      note: "Keep one **small platform team** owning scaffolds, design tokens, contracts, and perf budgets!"
    },
    groups: [
      [
        "Organizational anti-pattern",
        [
          ["'Distributed monolith'", "If shipping 1 button requires coordinated PRs across **3 MFE repos on the same release day**, you got all the MFE pain with **zero autonomy**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** independent deploy frequency per squad, **JS bundle KB delta**, **LCP/INP parity**, error rate per slice, and % monolith code retired."
    ],
    code: {
      lang: "text",
      src: "Edge Router (CDN / ALB)\n  /settings/*  -> mfe-account   (canary 10% -> 100%, rollback flag!)\n  /checkout/*  -> legacy-mono   (phase 3 after pilot proves out!)\n  /*           -> legacy-mono",
      see: "Clean **vertical-slice routing seam** — zero big-bang risk and instant rollback!"
    },
    add: "Senior engineers first **challenge whether MFEs are even warranted** (preferring modular monoliths under ~30 devs), avoid **framework anarchy & distributed monoliths**, pick **low-risk vertical slices**, use **reversible edge seams + hard navs**, enforce **tiny contracts + telemetry parity**, and **delete retired monolith routes** promptly."
  },
  sources: [
    ["Martin Fowler: Micro Frontends (Cam Jackson)", "https://martinfowler.com/articles/micro-frontends.html"],
    ["Martin Fowler: Strangler Fig Application", "https://martinfowler.com/bliki/StranglerFigApplication.html"]
  ],
  code: `// Edge-safe Strangler Fig rollout gate (sticky by userId + instant rollback!)
function pickOrigin({ path, userId, config }) {
  const rule = config.routes.find(r => path.startsWith(r.prefix));
  if (!rule || rule.killSwitch) return "legacy-monolith";
  // Simple deterministic hash % 100 so users stay sticky across refreshes
  let h = 0;
  for (let i = 0; i < userId.length; i++) h = (h * 31 + userId.charCodeAt(i)) >>> 0;
  return (h % 100) < rule.canaryPct ? rule.target : "legacy-monolith";
}

const config = { routes: [{ prefix: "/account", target: "mfe-account", canaryPct: 25, killSwitch: false }] };
console.log("user-a:", pickOrigin({ path: "/account/profile", userId: "user-a", config }));
console.log("home:", pickOrigin({ path: "/", userId: "user-a", config }));
config.routes[0].killSwitch = true;
console.log("after rollback:", pickOrigin({ path: "/account/profile", userId: "user-a", config }));`,
  walk: [
    "`rule.killSwitch` gives an **instant emergency rollback** back to the monolith with zero rebuild/redeploy.",
    "Sticky hashing keeps the same user consistently on either `mfe-account` or `legacy-monolith` during canary ramps.",
    "Notice **prefix-based vertical slices** (`/account`, `/catalog`) — clean ownership per team.",
    "Always pair with telemetry tagging (`app=mfe-account`, `release=sha`) so regressions trigger automatic alerts!"
  ],
  blocks: {
    main: ["js", "Sticky Strangler Fig edge-routing rule"],
    intro: "And remember the **hidden distributed-monolith red flag** to call out immediately:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Warning signs you should STOP and rethink MFEs",
        src: "1. Team has < 25 FE devs shipping fine once a day\n2. 1 feature requires PRs in 3+ MFE repos deployed together\n3. Loading 2+ JS frameworks (React + Vue) on the same route\n4. No platform team to own contracts, telemetry & perf budgets",
        notes: [
          "Calling out **when NOT to adopt MFEs** is often the strongest signal in a Staff interview!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "devs", label: "Frontend engineers on product", min: 5, max: 120, value: 18 },
      { id: "blocked", label: "Teams blocked by shared deploys? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "canary", label: "Pilot slice canary %", min: 0, max: 100, value: 10 }
    ],
    run: v => {
      if (v.devs < 30 && !v.blocked) return `<b style='color:#4ade80'>STAY ON MODULAR MONOLITH (${v.devs} devs)!</b> Use monorepo + strict boundaries + remote CI cache — avoid MFE tax!`;
      return `<b style='color:#60a5fa'>STRANGLER FIG MFE (${v.devs} devs):</b> Route low-risk leaf slice via edge seam at <b>${v.canary}% canary</b> with &lt;60s rollback to legacy!`;
    }
  },
  exercises: [
    [
      "A 12-person startup complains their React monolith CI takes 18 minutes, so they want 5 micro-frontends. What do you advise?",
      "Is their problem org autonomy or slow tooling?",
      "Tooling!",
      "**Do NOT split into MFEs!** Fix the 18-minute CI with **monorepo task caching (Nx/Turborepo), parallel tests, and strict folder boundaries** — a fraction of the cost!"
    ],
    [
      "Why shouldn't `/checkout` be your **very first** micro-frontend pilot slice?",
      "What goes wrong on a brand-new platform seam?",
      "Blast radius.",
      "You'll hit auth, CSS, analytics, and error-boundary bugs on your first slice — learn those cheaply on a **low-risk leaf route** (like `/account/preferences`) first!"
    ],
    [
      "What is a **'distributed monolith'**?",
      "Compare deploy independence vs actual workflow.",
      "Lockstep deploys.",
      "Separate repos/runtimes that **still require coordinated lockstep releases** for one feature — giving you **all** the MFE complexity with **zero** autonomy!"
    ]
  ],
  myths: [
    ["Micro-frontends make pages load faster automatically.", "False — often **slower** (extra remote manifests, duplicate libs, hydration overhead) unless tightly budgeted!"],
    ["Every growing React app should migrate to micro-frontends.", "False — **modular monoliths** beat MFEs for most teams under ~30–40 frontend devs."],
    ["Let each team pick its own framework (React, Vue, Svelte) on one page.", "False — **framework anarchy** ruins mobile JS weight, hiring mobility, and shared design systems!"],
    ["Split by horizontal UI pieces (`HeaderMFE`, `FooterMFE`, `ButtonMFE`).", "False — split by **vertical business journeys** owned end-to-end by one team!"],
    ["Freeze features and rewrite the entire monolith at once.", "False — big-bang rewrites routinely fail; use **incremental Strangler Fig** with instant rollback."]
  ],
  mistakes: [
    "Adopting MFEs to fix slow CI or messy code inside a small team.",
    "Building a **distributed monolith** with lockstep multi-repo deploys.",
    "Starting migration on homepage/checkout with no kill-switch back to legacy.",
    "Leaving retired monolith routes alive forever (dual-maintenance drag)."
  ],
  say: "First, I always check whether micro-frontends are actually warranted. MFEs solve organizational scaling bottlenecks — not slow builds or messy code — because they add real runtime costs like contract governance, version skew, and observability overhead. For teams under roughly 30 engineers, a modular monolith with strict package boundaries and CI caching wins decisively. When independent deployments across many squads truly matter, I run an incremental Strangler Fig migration: add a reversible edge-routing seam with a 60-second kill-switch back to legacy, freeze a minimal platform contract (shared HttpOnly auth, prefixed design tokens, per-slice error attribution), and migrate vertical business slices — never horizontal widgets or framework anarchy. I pilot on a low-risk leaf route like /account/settings first, prefer clean hard navigations across old and new stacks early on, canary traffic comparing LCP, INP, errors, and conversion against legacy, and delete retired monolith routes promptly after ramp.",
  follow: [
    "I also flag the distributed-monolith warning sign early: if shipping one feature still requires coordinated PRs across three repos on the same release day, the slice boundaries are wrong.",
    ["Difference between **modular monolith** and **micro-frontend**?", "Modular monolith has strict internal packages but **one deploy pipeline & bundle**; MFEs have **independent build & runtime deploys** per team."],
    ["Why prefer **hard navigations (`<a>`)** across legacy↔new seams initially?", "Eliminates CSS bleed, memory leaks, dual React trees, and complex shared-router coupling during migration."],
    ["What belongs in the **minimum platform contract**?", "Auth session (`HttpOnly` cookie/BFF), prefixed design tokens, route ownership manifest, and tagged telemetry (`app`, `release`)."],
    ["How do you know a migration slice is **done**?", "100% traffic soaked with **LCP/INP/error/conversion parity**, plus the **legacy monolith code is deleted**!"]
  ],
  check: [
    ["What problem are **micro-frontends** primarily built to solve?", "**Organizational / deploy-coupling bottlenecks** across many autonomous teams (Conway's Law) — NOT small-team slow CI!"],
    ["What migration pattern replaces a monolith **one vertical slice at a time**?", "The **Strangler Fig** pattern (behind a reversible edge/shell seam)."]
  ],
  quiz: [
    ["For a 15-dev frontend team, what usually beats micro-frontends?", "A **modular monolith** (workspaces, strict boundaries, remote CI caching)."],
    ["Should you migrate **`/checkout`** or **`/account/settings`** first?", "**`/account/settings`** (low-risk leaf slice to harden the platform first!)."],
    ["What is a **distributed monolith**?", "Multiple MFE repos that **still require lockstep coordinated deploys**."],
    ["What is the fastest safe **rollback** during a Strangler Fig rollout?", "Flipping an **edge routing kill-switch** back to the legacy monolith (`< 60s`)."]
  ],
  keys: [
    "**Know when NOT to split:** `< 30` devs → **modular monolith** beats MFEs every time!",
    "**Strangler Fig vertical slices** (`/account`, `/catalog`) — NOT UI crumbs, NOT framework anarchy.",
    "**Reversible edge seam + low-risk pilot** + `< 60s` kill-switch + hard navs across old↔new early.",
    "**Tiny platform contract**, canary parity metrics (LCP/INP/errors/conversion), **delete old code!**"
  ],
  moreKeys: [
    "Avoid the **distributed monolith** trap (lockstep PRs across repos).",
    "Staff a tiny platform team to own golden scaffolds, tokens, and perf budgets."
  ],
  rule: "Only pay the MFE runtime tax for real multi-team autonomy — and replace the monolith one reversible slice at a time.",
  portal: {
    good: [
      "Prefer **modular monolith** under ~30 devs; only use MFEs for independent multi-squad deploy bottlenecks.",
      "Migrate via **Strangler Fig** vertical slices behind an edge seam with `< 60s` rollback, canary parity, and legacy deletion."
    ],
    code: {
      lang: "text",
      tags: ["architecture", "microfrontends", "migration"],
      src: "/settings/* -> mfe-account (canary 10% -> 100%, kill-switch!)\n/*          -> legacy-monolith"
    }
  }
});
