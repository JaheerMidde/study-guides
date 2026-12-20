registerGuide("mfe-remote-entry-contracts", {
  id: "mfe-remote-entry-contracts",
  track: "design",
  order: 23,
  level: "Hard",
  title: "Orchestrate remote-entry contracts across 6 independently deployed repos",
  concepts: ["microfrontends", "architecture", "reliability", "bundling"],
  goal: "You will be able to orchestrate **Module Federation `remoteEntry.js` contracts across 6 independently deployed repos** — **manifest indirection (never hardcoded URLs!), immutable versioned artifacts, SemVer compatibility matrices, schema validation (`Zod` / `.d.ts` federation), consumer-driven contract tests in CI, and instant pointer rollback**!",
  expects: "Staff-level federation systems question! Interviewers look for **decoupling the host from mutable `remoteEntry.js` caching**, **a central versioned manifest (control plane) pointing to immutable hashed URLs**, **expand-and-contract breaking-change discipline**, **automated CI compatibility checks across all 6 repos**, and **atomic manifest rollback in seconds**!",
  ask: [
    "How do you orchestrate **`remoteEntry.js` contracts** across **6 independently deployed repos**?",
    "Why is caching `remoteEntry.js` directly risky, and how do **immutable manifests** fix it?",
    "How do you prevent **Team B's deploy** from silently crashing **Host A** at runtime?"
  ],
  words: [
    ["`remoteEntry.js`", "Tiny Module Federation bootstrap manifest exposing a remote's modules (`./Checkout`) and shared dependency versions."],
    ["Manifest indirection", "Host fetches a tiny **`manifest.json`** (`{ checkout: 'https://cdn/checkout/v42/remoteEntry.js' }`) rather than hardcoding URLs!"],
    ["Immutable versioned URL", "Deploying every release under a unique path (`/v42/remoteEntry.js` or `/sha-a9f3/`) — **never overwriting in place!**"],
    ["Mutable pointer cache trap", "Caching `/latest/remoteEntry.js` for 1 year locks users on old remotes — serve the *pointer* **`no-cache`/`max-age=30`**, versioned files **`immutable`**!"],
    ["Contract (exposed API)", "Exact **module path, props shape, callback signatures, events, and peer runtime assumptions** promised by a remote."],
    ["Expand-and-contract", "Adding new optional prop/v2 export first → migrating consumers → **removing old prop only after 0 callers remain**!"],
    ["Type safety (`@module-federation/dts-plugin`)", "Publishing generated **`.d.ts` type bundles** (or versioned npm contract packages) so host builds fail at **compile time**!"],
    ["Consumer-driven contract test", "CI running the **host's smoke/contract suite against the candidate remote** *before* updating the manifest pointer."],
    ["Compatibility matrix", "Registry mapping `{ hostVersion, remoteVersion, reactRange, status }` ensuring safe **N / N-1** skew!"],
    ["Atomic promotion & rollback", "Deploying a remote = upload immutable assets **first**, then **atomically flip the manifest pointer** (rollback = flip back to `v41`!)."],
    ["Asset retention window", "Keeping old immutable remote folders (`v40`, `v41`, `v42`) on CDN for **72+ hours** so in-flight tabs never hit `404`!"],
    ["Runtime contract guard", "Wrapping mounted remotes with version checks + ErrorBoundary so an unexpected mismatch degrades instead of white-screening."]
  ],
  like: [
    "Shipping containers with a standardized latch + a live harbor dispatch board",
    "Never weld a specific truck permanently to a single ship!",
    [
      ["Immutable `/v42/` assets", "Sealed numbered containers sitting safely on the dock — **never painted over mid-trip**."],
      ["`manifest.json` pointer", "The **dispatch board** saying `'Checkout is currently container v42'` — flip back to **`v41`** in 1 second!"],
      ["Expand-and-contract", "Supporting **both** old plug and new plug for one release so **zero trucks break** during rollout!"]
    ]
  ],
  flow: [
    "**Build & upload:** Remote CI builds immutable **`/checkout/<sha>/remoteEntry.js` + chunks** (never overwrites old builds!)",
    "**Validate contract:** compile-time **`.d.ts` / schema** check + **Playwright smoke/contract test** against staging host",
    "**Promote atomically:** update **`manifest.json` pointer** (`max-age=30, stale-while-revalidate`) — `canary 5% → 100%`!",
    "**Breaking change?** Use **Expand-and-Contract** (`v1` & `v2` coexist!) — never break `N-1` hosts!",
    "**Rollback in 1 second:** flip manifest pointer back to **`<prev-sha>`** (still warm & cached on CDN!)"
  ],
  who: ["Immutable `/sha/` URLs", "Manifest pointer", "Expand & contract", "`.d.ts` + CI tests", "N / N-1 skew"],
  read: "**Never overwrite `remoteEntry.js` in place** — upload **immutable versioned builds**, point the host via a **short-TTL manifest**, test **N/N-1 contracts in CI**, and **rollback by flipping one pointer**!",
  explain: [
    "If 6 teams overwrite `https://cdn/checkout/remoteEntry.js` in place, you get **three guaranteed outages**: **(1)** aggressive CDN/browser caching serves old `remoteEntry.js` pointing to **deleted chunks (`404`!)**, **(2)** rolling back means waiting 15 minutes to rebuild & re-upload, and **(3)** a renamed prop silently crashes the host *only* in production.",
    "The clean architecture separates **immutable artifacts** from a **tiny mutable pointer**: each repo builds into a unique immutable directory (`/checkout/sha-8f2a/remoteEntry.js` cached `immutable, max-age=31536000`) and retains previous releases for **72+ hours**. A lightweight **`manifest.json` registry** (served with short TTL like `max-age=15, s-maxage=30` — or SSR-resolved per request!) tells the Host which exact SHA to load. Promoting a deploy is an **atomic pointer flip** (supporting per-remote canaries!), and rolling back flips straight back to `sha-7c10` in **seconds**!",
    "To make **breaking changes safe across independent schedules**, treat every remote's exports like a **public microservice API**: publish **versioned TypeScript `.d.ts` / Zod prop schemas**, keep **`N` and `N-1` compatibility** via **Expand-and-Contract** (add optional field → migrate host → remove deprecated field only once telemetry shows 0 callers), and run **automated contract + Playwright smoke tests** against the host **before** promoting the manifest pointer!"
  ],
  steps: [
    [
      "Upload **immutable versioned remote artifacts**",
      "Deploy to `/<remote>/<sha>/remoteEntry.js` with `Cache-Control: public, max-age=31536000, immutable`; retain old releases **72+ hours**.",
      "Eliminates cache-mismatch `404`s and guarantees instant rollback targets always exist on CDN!"
    ],
    [
      "Route hosts through a **short-TTL manifest registry**",
      "Host reads `{ remotes: { checkout: { url, contractVersion, integrity } } }` (`s-maxage=30` or injected at SSR HTML).",
      "Decouples host deploys from all 6 remote deploy pipelines — plus unlocks **per-remote canaries**!"
    ],
    [
      "Freeze **strict versioned remote contracts**",
      "Keep exposed APIs **tiny & coarse** (e.g. `./CheckoutApp` taking serializable IDs + callbacks — NOT 20 micro-components!). Share `.d.ts` + Zod schemas.",
      "Tiny stable contracts survive months of independent remote refactors!"
    ],
    [
      "Enforce **Expand-and-Contract** for every breaking change",
      "Step 1: add new prop/export (`./CheckoutV2`) while keeping old working. Step 2: migrate host. Step 3: delete old only after **0 production callers**.",
      "Means Team B **never** has to coordinate a synchronized release window with Host A!"
    ],
    [
      "Gate manifest promotion with **CI contract tests**",
      "Before flipping `manifest.json`: run `.d.ts` compatibility check, shared-dep SemVer check (React range!), and **synthetic Playwright mount test** in staging host.",
      "Catches broken prop renames, missing CSS, and React mismatches *before* 1% of users see them!"
    ],
    [
      "Pin versions per **user session** & enable **1-click pointer rollback**",
      "Resolve a single manifest snapshot at page load (don't mix `v41` & `v42` chunks mid-tab!), and rollback by flipping `manifest.json` back to `prevSha`.",
      "Guarantees consistent sessions and sub-minute incident recovery!"
    ]
  ],
  detail: {
    gives: "True independent deploys across 6 repos, compile-time contract safety, canary rollouts, and 1-second rollbacks.",
    not: "A manifest registry adds one tiny control-plane dependency — **always cache/SSR-fallback to last-known-good manifest** so a registry outage doesn't take down the site!"
  },
  tables: [
    {
      at: 2,
      title: "Artifact & cache strategy for federated remotes",
      head: ["File", "URL pattern", "`Cache-Control`", "Retention"],
      rows: [
        ["**`manifest.json`** (pointer)", "`/manifest/prod.json`", "`max-age=15, s-maxage=30` (short!)", "Keep version history in DB/Git"],
        ["**`remoteEntry.js`**", "`/checkout/<sha>/remoteEntry.js`", "`public, max-age=31536000, immutable`", "**72+ hours** (in-flight tabs!)"],
        ["**Lazy chunks**", "`/checkout/<sha>/chunk.<hash>.js`", "`public, max-age=31536000, immutable`", "**72+ hours**"]
      ],
      note: "Optionally attach **SRI hashes** or CSP origin allowlists in the manifest for supply-chain integrity!"
    }
  ],
  more: {
    4: {
      how: "Validate **manifest contract compatibility (`N / N-1`)** before promoting a remote deploy:",
      lang: "js",
      code: "function canPromote(hostNeeds, remoteProvides) {\n  return hostNeeds.every(req => {\n    const r = remoteProvides[req.name];\n    return r && r.contractMajor === req.major && r.exposes.includes(req.expose);\n  });\n}\nconst host = [{ name: 'checkout', major: 2, expose: './App' }];\nconsole.log('v2 compatible:', canPromote(host, { checkout: { contractMajor: 2, exposes: ['./App'] } }));\nconsole.log('v3 breaking:', canPromote(host, { checkout: { contractMajor: 3, exposes: ['./App'] } }));",
      out: "v2 compatible: true\nv3 breaking: false",
      see: "A **3-line promotion gate** blocks incompatible breaking major bumps from ever reaching `manifest.json`!",
      trade: "For breaking changes, expose **both** major versions briefly (**Expand-and-Contract**)!"
    }
  },
  staff: [
    "**Always keep a Last-Known-Good (LKG) manifest fallback:** if your control-plane manifest API blips, the host falls back to the **last cached/baked-in manifest** — never a blank white screen!",
    "**Expose coarse boundaries (`./CheckoutPage`), NOT tiny atoms (`./PriceTag`):** exporting 40 fine-grained components turns every CSS tweak into a cross-repo breaking contract!",
    "**Keep a `manifest` audit log:** every flip writes `{ remote, fromSha, toSha, actor, timestamp }` so incident triage instantly knows *which* of the 6 repos changed at 14:03 UTC.",
    "**Coordinated session pinning:** resolve remote SHAs **once at document load** (SSR/bootstrap) so dynamic lazy chunks inside the same session don't accidentally load half `v41` + half `v42`!"
  ],
  deeper: {
    titles: [
      "Immutable `/sha/` builds + short-TTL manifest control plane",
      "Expand-and-contract across `N` and `N-1` federated hosts",
      "`.d.ts` federation + consumer-driven CI contract gates",
      "Last-Known-Good manifest fallback & audit logging"
    ],
    next: ["migrate-monolith-to-mfe", "mfe-federated-nextjs-routing", "mfe-fault-isolation-degradation"]
  },
  practice: {
    title: "6-repo contract rules",
    after: 1,
    points: [
      ["Immutable + Pointer", "Never overwrite `remoteEntry.js` — upload `/<sha>/` + flip short-TTL manifest."],
      ["Expand-and-Contract", "Keep old props/exports alive until **0 callers** remain."],
      ["Gate every flip", "`.d.ts` + Zod + Playwright mount test + **LKG fallback** + audit log."]
    ]
  },
  senior: {
    layers: {
      title: "Federated contract control plane",
      head: ["Layer", "Mechanism", "Failure prevented"],
      rows: [
        ["Artifacts", "Immutable `/<sha>/` + 72h CDN retention", "Deleted chunk `404`s"],
        ["Discovery", "Short-TTL `manifest.json` + **LKG fallback**", "Hardcoded URL lock-in & outage"],
        ["Contracts", "Coarse exports + `.d.ts` + Zod schema", "Silent runtime prop breaks"],
        ["Evolution", "Expand-and-contract (`N / N-1`)", "Coordinated release freezes"],
        ["Promotion", "CI smoke test + atomic pointer flip", "Broken remotes hitting prod"]
      ],
      note: "Pin remote SHAs **per page session** so mid-navigation splits never mix incompatible chunks!"
    },
    groups: [
      [
        "Non-obvious cache trap",
        [
          ["Overwriting `/latest/remoteEntry.js`", "CDN caches old `remoteEntry.js` pointing to **deleted chunks** — OR browsers run stale `remoteEntry` against new host props! **Always version URLs immutably!**"]
        ]
      ]
    ],
    measure: [
      "**Track:** contract-gate failure rate, manifest flip → rollback time (target **`< 60s`**), remote chunk `404` rate, and deploy independence ratio."
    ],
    code: {
      lang: "json",
      src: "{\n  \"checkout\": { \"url\": \"https://cdn.example.com/checkout/a8f2c1/remoteEntry.js\", \"contract\": \"2.4.0\", \"sri\": \"sha384-...\" },\n  \"search\":   { \"url\": \"https://cdn.example.com/search/9b41d0/remoteEntry.js\",   \"contract\": \"1.9.1\", \"sri\": \"sha384-...\" }\n}",
      see: "One tiny JSON pointer decouples all 6 repos and rolls back any remote in **1 second**!"
    },
    add: "Senior engineers separate **immutable `/sha/` assets** from a **short-TTL manifest pointer with LKG fallback**, enforce **coarse exports + `.d.ts` + Zod**, practice **Expand-and-Contract (`N / N-1`)**, gate promotions with **CI Playwright contract tests**, keep **72h asset retention**, and log every manifest flip."
  },
  sources: [
    ["Module Federation Docs: Manifest & Runtime Plugins", "https://module-federation.io/guide/start/index.html"],
    ["Martin Fowler: Consumer-Driven Contracts", "https://martinfowler.com/articles/consumerDrivenContracts.html"]
  ],
  code: `// Minimal host manifest resolver with LKG (Last-Known-Good) fallback + rollback safety
async function loadRemoteManifest(fetchManifest, lastKnownGood) {
  try {
    const manifest = await fetchManifest();
    if (!manifest || typeof manifest.remotes !== "object") {
      throw new Error("Invalid manifest schema");
    }
    return { manifest, source: "live" };
  } catch {
    // Never let a control-plane blip take down all 6 micro-frontends!
    return { manifest: lastKnownGood, source: "lkg-fallback" };
  }
}

const lkg = { remotes: { cart: { url: "/cart/v41/remoteEntry.js", major: 2 } } };
loadRemoteManifest(async () => { throw new Error("503"); }, lkg)
  .then(r => console.log(r.source, r.manifest.remotes.cart.url));`,
  walk: [
    "Validates the fetched manifest shape before trusting it (defends against corrupted deploys).",
    "Falls back cleanly to **`lastKnownGood`** if the manifest endpoint returns `503` or times out!",
    "Notice the URL includes **`/v41/`** — immutable and retained for 72+ hours so rollback & open tabs always succeed.",
    "In production, record **`{ remote, fromSha, toSha, actor }`** on every manifest update for fast incident triage."
  ],
  blocks: {
    main: ["js", "Manifest resolver with Last-Known-Good fallback"],
    intro: "And here is the **Expand-and-Contract** 3-step rollout timeline for a breaking prop rename:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Zero-downtime breaking prop rename (no synchronized deploy!)",
        src: "Deploy 1 (Remote): Accept BOTH `userId` (old) AND `customerId` (new) — Expand!\nDeploy 2 (Host):   Switch callers to send `customerId`\nDeploy 3 (Remote): Wait until telemetry shows 0 `userId` callers, then remove — Contract!",
        notes: [
          "Every step is **independently deployable** and **independently reversible**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "overwrite", label: "Deploy style (0=overwrite /latest, 1=immutable /sha + manifest)", min: 0, max: 1, value: 1 },
      { id: "broken", label: "Remote v42 has prod bug? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.overwrite) return "<b style='color:#f87171'>OUTAGE RISK!</b> Overwriting <code>/latest/remoteEntry.js</code> causes CDN/chunk hash <code>404</code>s and requires a slow <b>15-min rebuild</b> to roll back!";
      return v.broken
        ? "<b style='color:#4ade80'>1-SECOND ROLLBACK!</b> Flip <code>manifest.json</code> pointer from <code>v42</code> → <b><code>v41</code></b> (still warm on CDN!). Zero rebuild, zero <code>404</code>s!"
        : "<b style='color:#4ade80'>SAFE CANARY!</b> Immutable <code>v42</code> passes CI contract gate → ramps <code>5% → 100%</code> cleanly!";
    }
  },
  exercises: [
    [
      "Why does overwriting `/checkout/remoteEntry.js` in place break open browser tabs?",
      "What filenames are listed inside the old cached `remoteEntry.js`?",
      "Old chunk hashes.",
      "Open tabs (or CDN cache) still hold old `remoteEntry.js` referencing **deleted chunk hashes → `404` crashes**! Always deploy to **immutable `/<sha>/`** paths and retain old versions 72+ h!"
    ],
    [
      "Team B wants to rename prop `itemId` → `skuId` in their remote. How do they ship without blocking Host A?",
      "Think 3 independent steps.",
      "Expand-and-contract.",
      "**Expand:** accept *both* `itemId` & `skuId`. **Migrate:** Host A switches to `skuId`. **Contract:** remove `itemId` after telemetry proves 0 callers remain!"
    ],
    [
      "What happens if your central `manifest.json` API suffers a 2-minute outage?",
      "How does the Host stay online?",
      "Fallback snapshot.",
      "Host falls back to its **Last-Known-Good (`LKG`) cached/baked-in manifest** so all 6 remotes keep rendering seamlessly!"
    ]
  ],
  myths: [
    ["Overwrite `/latest/remoteEntry.js` with `no-cache` — good enough.", "False — CDN edges, service workers, and in-flight tabs still mix old entries with deleted chunks! Use **immutable `/<sha>/` paths**."],
    ["Export dozens of small reusable UI components via Module Federation.", "False — tiny exports multiply breaking contracts! Export **coarse feature boundaries** (share atoms via versioned npm package)."],
    ["You can rely on TypeScript alone across 6 separate repos.", "TypeScript checks **build time** inside 1 repo — you need **published `.d.ts` + Zod/CI contract tests** across repos!"],
    ["Independent deploys mean you can ship breaking prop changes anytime.", "False — requires **Expand-and-Contract (`N / N-1`)** compatibility!"],
    ["A central manifest service is a safe single point of failure.", "Only with **CDN short-TTL caching + Last-Known-Good (`LKG`) fallback**!"]
  ],
  mistakes: [
    "Hardcoding remote URLs inside the Host repo (re-couples deploys!).",
    "Deleting previous immutable remote folders immediately after deploy.",
    "Skipping automated smoke/contract checks before flipping `manifest.json`.",
    "No audit log showing which of the 6 remotes flipped right before an incident."
  ],
  say: "To orchestrate remote-entry contracts across six independently deployed repos, I separate immutable build artifacts from a tiny mutable pointer. Each remote builds into a unique versioned path like /checkout/sha-8f2a/remoteEntry.js cached as immutable for a year, retaining previous releases on the CDN for at least 72 hours so open tabs never hit 404s. The host never hardcodes remote URLs; it reads a short-TTL manifest.json — with a Last-Known-Good fallback baked or cached in so a control-plane blip never takes down the site — and pins remote versions per session. To prevent silent runtime breaks, I keep exposed APIs coarse, publish .d.ts types and runtime schemas, require Expand-and-Contract for every breaking change so N and N-1 coexist, and gate every manifest promotion with CI compatibility and Playwright mount smoke tests. Promoting is an atomic pointer flip with an audit log, and rolling back flips straight back to the previous SHA in seconds.",
  follow: [
    "I also keep SRI hashes or strict CSP allowlists alongside manifest entries if any remote comes from a lower-trust pipeline.",
    ["Why retain old immutable remote assets for **72+ hours**?", "Long-lived tabs and rollback targets still request old chunk hashes; deleting them early turns harmless deploys into **`ChunkLoadError` `404`s**!"],
    ["What's the right **cache header split** between `manifest.json` and `remoteEntry.js`?", "`manifest.json`: short TTL (`max-age=15, s-maxage=30`). Versioned `remoteEntry.js` & chunks: **`max-age=31536000, immutable`**!"],
    ["Why expose **coarse feature modules** instead of tiny UI components?", "Fewer cross-repo contracts to break, cleaner error boundaries, and zero chatty runtime coupling."],
    ["What belongs in the **manifest audit log**?", "`{ remote, fromSha, toSha, contractVersion, actor, timestamp }` — cuts MTTR across 6 teams dramatically."]
  ],
  check: [
    ["Should `remoteEntry.js` be overwritten at `/latest/` or deployed immutably at `/<sha>/`?", "**Immutably at `/<sha>/`** (with **72+ h retention** and a separate short-TTL `manifest.json` pointer!)."],
    ["What pattern makes breaking prop changes safe **without lockstep deploys**?", "**Expand-and-Contract** (old & new coexist until 0 callers remain!)."]
  ],
  quiz: [
    ["What protects the site if the **manifest registry API** goes down briefly?", "A cached/baked **Last-Known-Good (`LKG`) manifest fallback**."],
    ["How fast is rollback with **immutable `/<sha>/` + manifest pointer**?", "**Seconds** — flip the pointer back to the previous warm SHA (no rebuild!)."],
    ["Why shouldn't Module Federation expose 40 tiny UI atoms?", "Creates brittle cross-repo contracts — expose **coarse feature boundaries** instead."],
    ["What runs in CI **before** promoting a candidate remote in `manifest.json`?", "`.d.ts` / SemVer check + **consumer-driven Playwright mount smoke test**!"]
  ],
  keys: [
    "**Immutable `/<sha>/` + 72h retention** decoupled from a **short-TTL `manifest.json` pointer** (+ **LKG fallback**!).",
    "**Coarse contracts + `.d.ts` + Zod** — never export 40 micro-atoms across repos.",
    "**Expand-and-Contract (`N / N-1`)** — zero synchronized multi-repo release windows.",
    "**Gate & audit:** CI contract/smoke tests before flip, pin SHAs per session, **1-second rollback**!"
  ],
  moreKeys: [
    "Include `sri` / CSP origin allowlists in the manifest for defense-in-depth.",
    "Always log `{ remote, fromSha, toSha, actor, timestamp }` on every flip."
  ],
  rule: "Never overwrite a live remote — version artifacts immutably, point with a short-TTL manifest, and evolve contracts by expanding before contracting.",
  portal: {
    good: [
      "Immutable `/<sha>/remoteEntry.js` (72h retention) + short-TTL `manifest.json` pointer + **LKG fallback**.",
      "Coarse contracts, `.d.ts` + CI Playwright smoke gates, **Expand-and-Contract**, 1-second pointer rollback."
    ],
    code: {
      lang: "json",
      tags: ["microfrontends", "architecture", "reliability"],
      src: "{ \"checkout\": { \"url\": \"/checkout/a8f2c1/remoteEntry.js\", \"contract\": \"2.4.0\" } }"
    }
  }
});
