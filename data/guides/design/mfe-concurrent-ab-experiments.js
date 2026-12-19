registerGuide("mfe-concurrent-ab-experiments", {
  id: "mfe-concurrent-ab-experiments",
  track: "design",
  order: 32,
  level: "Hard",
  title: "Run 30 concurrent A/B experiments across micro-frontends without flicker or cache poisoning",
  concepts: ["microfrontends", "experiments", "caching", "performance"],
  goal: "You will be able to run **30 concurrent A/B experiments across federated remotes** with **0 ms visual flicker**, **high CDN cache hit rates (no `2^30` explosion!)**, **zero experiment cross-interference (layers & mutual exclusion!)**, **accurate exposure logging**, and **instant kill-switches**!",
  expects: "Deep staff experimentation + CDN question! Interviewers immediately check if you catch the **`2^30 = 1 billion` CDN cache-key explosion**, **edge evaluation + compact bucketing key**, **experiment layers & mutual exclusion groups** (so 2 tests don't break the same Buy button!), **deterministic salted hashing (`userId:expId`)**, **no-flicker SSR bootstrap**, and **SRM (Sample Ratio Mismatch) monitoring**!",
  ask: [
    "How do you run **30 concurrent A/B experiments** across **6 federated micro-frontends** without **flicker** or **CDN cache poisoning**?",
    "Why does putting **30 variant booleans in a CDN cache key** destroy cache hit rate?",
    "How do you stop **Experiment A** (Gallery) and **Experiment B** (Buy Box) from **breaking metrics or contradicting each other**?"
  ],
  words: [
    ["`2^30` cache explosion", "Adding 30 binary flags to a CDN cache key creates **1,073,741,824** unique URL keys → **~0% cache hit rate!**"],
    ["Edge evaluation", "Evaluating all 30 flags **at the CDN Edge Worker** using `anon_id` / `userId` — keeping cached templates lean & flicker-free!"],
    ["Base template + dynamic slots", "Caching the **shared HTML shell** publicly while injecting **tiny resolved variant JSON** (or edge-rewriting *only* top 2–3 layout tests!)."],
    ["Cache poisoning", "Caching Variant A HTML under a key shared with Variant B — users see wrong variants and **A/B stats become garbage**!"],
    ["Experiment layer", "Partitioning a surface (e.g. **Buy Box layer**) into mutually exclusive buckets so **2 tests never modify the exact same button** at once!"],
    ["Orthogonal experiments", "Tests touching unrelated surfaces (Footer vs Checkout CTA) running independently via **`hash(id + ':' + expId)`** salting!"],
    ["Compact assignment vector", "Encoding 30 variants as a tiny string/bitmask (or **only the active flags needed for *that* route**, e.g. 4 flags on PDP!)."],
    ["Single-owner exposure", "Logging `exposure(expId, variant)` **only when a remote actually renders that branch** — never on bootstrap load!"],
    ["Global holdout group", "Keeping e.g. **5% of users** on pure control across *all* experiments to measure true cumulative product lift!"],
    ["Sample Ratio Mismatch (SRM)", "Statistical alert firing when a 50/50 split drifts to e.g. 52/48 — immediately catches **cache poisoning, flicker, or bot skew**!"],
    ["One-click kill-switch", "Reverting any broken experiment to **Control** across all 6 remotes within **< 30s** without redeploying!"],
    ["Interaction effects", "Detecting when Experiment A (`+10% discount badge`) interferes with Experiment B (`free shipping threshold`)."]
  ],
  like: [
    "Running 30 taste tests in a food court without printing 1 billion different menus",
    "Never staple every single table's toppings list onto the front door sign!",
    [
      ["`2^30` explosion", "Trying to pre-cook **1 billion unique combo boxes** in the fridge — every single box misses the shelf (**0% cache hit**)!"],
      ["Route scoping + Layers", "Grouping **Sauce tests** in one lane (**mutual exclusion**) and keeping **only the 3 tests on *this* page**!"],
      ["Edge bootstrap + SRM alarm", "Handing guests the exact sealed slip at the door (**0 flicker**) and ringing an alarm if a 50/50 split drifts to 52/48!"]
    ]
  ],
  flow: [
    "**Edge Worker computes assignments ONCE:** reads `anon_id` cookie → hashes **`id:expId % 100`** → respects **layers (mutual exclusion!)**",
    "**Scope per route:** PDP only receives its **4 active flags**, NOT all 30 platform flags → tiny payload + zero leakage!",
    "**Protect CDN hit rate:** **NEVER** vary HTML cache key on all 30 bits! Edge-inject resolved assignments (or **cache base HTML + rewrite tiny DOM/ESI slot**)!",
    "**No flicker & hydration match:** embed resolved **`__EXPERIMENTS__`** JSON in HTML (`type='application/json'`) — remotes read synchronously!",
    "**Trust metrics:** lazy **deduped `exposure`**, **SRM alert** (`p < 0.001`), **< 30s kill-switch**, and a **5% global holdout**!"
  ],
  who: ["Kill `2^30` cache key", "Edge Worker inject", "Mutual-exclusion layers", "Route-scoped flags", "SRM canary"],
  read: "**Never put 30 flags into one CDN cache key** — evaluate at the **Edge**, **scope flags per route**, group colliding UI tests into **mutually exclusive layers**, bootstrap synchronously for **0 flicker**, and **alert on SRM**!",
  explain: [
    "Put 30 concurrent A/B flags into a CDN `Vary` header or cache key and you instantly create **`2^30` (~1 billion!) cache variants** — turning a 98% CDN hit rate into **`0%`**, crushing your origin servers! Conversely, if you ignore flags in the cache key, Variant A HTML gets cached and served to Variant B (**cache poisoning!**). And if you fetch all 30 flags on the client in `useEffect`, **every page flickers** and destroys **LCP & CLS**!",
    "The clean platform solution combines **3 architectural tricks**: **(1) Single Edge evaluation:** one Edge Worker (Cloudflare/Fastly/Lambda@Edge) runs deterministic salted hashing (`hash(anonId + ':' + expId) % 100`) and embeds **only the resolved flags active on *that* route** (typically 3–6, not 30!) directly into the HTML response via HTMLRewriter/streaming — giving **0 ms flicker AND 0 extra RTT!** **(2) Preserve CDN caching:** cache the **base SSR fragment / data payload** separately from tiny per-request experiment assignments (or only split cache keys for the 1–2 structural SSR layout tests, keeping copy/CTA tests as edge-injected props!).",
    "**(3) Guard experiment science across 6 teams:** put conflicting surface experiments (e.g. two tests changing the **Buy Box**) into a **mutually exclusive Layer** (so a user enters *at most one*), while orthogonal tests (Header vs Reviews) run independently. Emit **deduped `exposure` events only when a remote evaluates that flag**, monitor **SRM (`50/50 → 52/48` alarm!)** automatically to catch cache poisoning within minutes, keep a **5% global holdout**, and wire a **< 30s kill-switch**!"
  ],
  steps: [
    [
      "Centralize **deterministic Edge evaluation** (1 decision plane!)",
      "Edge reads `anon_id` / `userId`, resolves all 30 rules deterministically using **`hash(id + ':' + expId)`**, and passes a **single snapshot** to Shell + all 6 remotes.",
      "Eliminates duplicate 90 KB vendor SDKs across 6 repos and guarantees **consistent assignments** page-wide!"
    ],
    [
      "Avoid the **`2^30` CDN cache-key explosion**",
      "Cache **experiment-neutral base data/fragments** on CDN; let the Edge inject the tiny resolved **`__EXPERIMENTS__`** JSON (or split cache keys **strictly** for 1–2 structural SSR tests!).",
      "Keeps CDN hit rate **`> 90%`** *and* guarantees **0 cache poisoning** between Variant A and B!"
    ],
    [
      "Send **only route-relevant flags** (not all 30)",
      "Tag each experiment with owning routes/remotes; PDP HTML carries only its **4 active flags** — smaller HTML & cleaner exposure attribution.",
      "Stops unrelated checkout tests from polluting PDP payloads or leaking unreleased feature names."
    ],
    [
      "Partition colliding tests into **mutually exclusive Layers**",
      "Two tests touching the same **Buy Box** share `layer: 'buybox'` (`0..99` buckets split `0–49` vs `50–99`). Orthogonal surfaces stay independent.",
      "Prevents nonsensical UX combos (e.g. green button *and* hidden button!) and corrupted causal metrics."
    ],
    [
      "Bootstrap synchronously for **0 flicker & exact hydration**",
      "Embed resolved snapshot in `<script type='application/json' id='__EXPERIMENTS__'>` — remotes read synchronously on SSR **and** hydration.",
      "Zero visual jump, zero hydration mismatch, zero CLS regression!"
    ],
    [
      "Monitor **SRM, exposure, holdout, & `< 30s` kill-switch**",
      "Fire **exposure** lazily only when rendered; alert on **SRM (`p < 0.001`)**; track **5% global holdout**; keep one-click revert to **Control**.",
      "SRM alarms catch subtle cache poisoning or bot bugs in **minutes** instead of after a 3-week experiment!"
    ]
  ],
  detail: {
    gives: "30+ concurrent experiments with `0` flicker, `> 90%` CDN hit rate, zero cache poisoning, and trustworthy statistical readouts.",
    not: "Don't let every team drop its own third-party client-side A/B **DOM-mutating anti-flicker script** (`opacity: 0` page hider!) — those add **500–1,500 ms to LCP**!"
  },
  tables: [
    {
      at: 2,
      title: "CDN caching vs 30 concurrent experiments",
      head: ["Approach", "CDN cache keys", "Flicker?", "Cache poisoning?"],
      rows: [
        ["Put all 30 flags in `Vary`/key", "**`2^30` (~1B keys!)** → `~0%` hit", "None", "None"],
        ["Ignore flags in shared HTML cache", "1 key (99% hit)", "None", "**YES! (poisoned!)**"],
        ["Client JS fetch + anti-flicker hide", "1 key (99% hit)", "**Slow LCP!**", "None"],
        ["**Edge-inject resolved snapshot (+ layer cache)**", "**Low (1 base + rare SSR splits)**", "**None!**", "**None!**"]
      ],
      note: "**Kill client-side `opacity: 0` anti-flicker snippets** — they hide the entire page waiting on JS!"
    }
  ],
  more: {
    4: {
      how: "Test **mutually exclusive Layer assignment** ensuring Experiment A and B never collide on the same Buy Box:",
      lang: "js",
      code: "function assignInLayer(userId, layerName, experiments) {\n  let h = 2166136261;\n  const s = userId + ':' + layerName;\n  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);\n  const b = (h >>> 0) % 100;\n  const hit = experiments.find(e => b >= e.start && b < e.end);\n  return hit ? hit.id : 'control';\n}\nconst buyboxLayer = [{ id: 'exp_btn_copy', start: 0, end: 50 }, { id: 'exp_price_layout', start: 50, end: 100 }];\nconsole.log('u1:', assignInLayer('u1', 'buybox', buyboxLayer));\nconsole.log('u2:', assignInLayer('u2', 'buybox', buyboxLayer));",
      out: "u1: exp_btn_copy\nu2: exp_price_layout",
      see: "Hashing by **`userId:layerName`** partitions the 100 buckets cleanly so **no user ever receives two colliding Buy Box tests!**",
      trade: "Requires explicit layer ownership (1 domain surface = 1 layer) in your experiment registry."
    }
  },
  staff: [
    "**Kill `opacity: 0` anti-flicker vendor snippets:** marketing teams love dropping client-side A/B tools that hide `<body>` for up to 2s waiting on a network call — **destroys FCP/LCP!** Replace with **Edge-evaluated bootstrap**.",
    "**SRM is your #1 automated bug detector:** whenever a 50/50 split turns into 53/47 (`chi-squared p < 0.001`), **freeze analysis immediately** — it almost always means **cache poisoning, bots, or asymmetric flicker/errors**!",
    "**Don't run 30 experiments forever — cap WIP + expire winners:** stale winning flags left in code turn `30` concurrent tests into `200` dead branches across 6 repos!",
    "**Pair with a 5% global holdout:** summing 10 individually '+1% lift' tests rarely equals '+10%' — a small long-term holdout proves true cumulative business lift!"
  ],
  deeper: {
    titles: [
      "Avoiding the **`2^30` CDN cache-key explosion**",
      "Mutual exclusion **Layers** vs orthogonal salted hashing",
      "Why **SRM (Sample Ratio Mismatch)** catches cache poisoning fast",
      "Replacing `opacity: 0` vendor anti-flicker scripts with Edge injection"
    ],
    next: ["client-feature-flags-no-flicker", "mfe-ssr-versions-hydration-cache", "cdn-cache-key"]
  },
  practice: {
    title: "30-experiment platform blueprint",
    after: 1,
    points: [
      ["Evaluate once at Edge", "Inject **route-scoped** flags synchronously — **0 flicker**, no `2^30` key!"],
      ["Isolate collisions", "**Mutual-exclusion Layers** for shared UI; salted `id:expId` for orthogonal."],
      ["Trust the math", "Lazy deduped **exposure**, **SRM alarms**, **5% holdout**, **`< 30s` kill-switch**."]
    ]
  },
  senior: {
    layers: {
      title: "Scaled experimentation architecture",
      head: ["Concern", "Solution", "Prevents"],
      rows: [
        ["Cache explosion", "Neutral base cache + **Edge flag inject**", "`2^30` = 0% CDN hit rate"],
        ["Cache poisoning", "Never cache variant HTML under 1 key", "Wrong variant + corrupt metrics"],
        ["Flicker / LCP", "Synchronous **`__EXPERIMENTS__`** JSON", "`opacity: 0` LCP disasters"],
        ["UI collisions", "**Mutual-exclusion Layers**", "Contradictory Buy Box combos"],
        ["Silent bugs", "**SRM alerts** + lazy `exposure` + kill-switch", "3-week poisoned experiments"]
      ],
      note: "Keep **route scoping** tight: PDP only gets its 4 active flags, never all 30 platform flags!"
    },
    groups: [
      [
        "Non-obvious failure mode",
        [
          ["Client-only A/B tools causing **LCP drop**", "Even a `500ms` faster winner **loses conversion** if the vendor's `opacity: 0` anti-flicker snippet added `+1,200ms` to LCP!"]
        ]
      ]
    ],
    measure: [
      "**Track:** CDN cache hit ratio (`> 90%`), **SRM alert count**, LCP delta on experiment vs holdout, exposure-to-render parity, and expired-flag debt."
    ],
    code: {
      lang: "js",
      src: "// Route-scoped Edge payload keeps HTML tiny & cache-safe:\nconst routeFlags = allFlags.filter(f => f.routes.includes('pdp'));\n// Inject <script type='application/json' id='__EXPERIMENTS__'>...",
      see: "Only the **3–6 flags relevant to *this* route** ship to the browser — **0 flicker, 0 bloat!**"
    },
    add: "Senior engineers call out the **`2^30` CDN cache explosion**, replace **`opacity: 0` anti-flicker scripts** with **Edge-evaluated route-scoped bootstrapping**, separate **base HTML/data cache from per-request assignments**, enforce **mutual-exclusion Layers + orthogonal salted hashes**, add **SRM alarms + 5% global holdout**, and keep **`< 30s` kill-switches**."
  },
  sources: [
    ["Microsoft ExP: Sample Ratio Mismatch (SRM)", "https://www.microsoft.com/en-us/research/group/experimentation-platform-exp/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/"],
    ["Cloudflare Docs: HTMLRewriter / Edge Middleware", "https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/"]
  ],
  code: `// Simple SRM (Sample Ratio Mismatch) chi-squared check for a 50/50 split!
function checkSrm5050(controlCount, treatmentCount) {
  const total = controlCount + treatmentCount;
  const expected = total / 2;
  const chiSq =
    ((controlCount - expected) ** 2) / expected +
    ((treatmentCount - expected) ** 2) / expected;
  // chiSq > 10.83 corresponds to p < 0.001 (strong SRM alarm!)
  return { chiSq: Number(chiSq.toFixed(2)), srmAlert: chiSq > 10.83 };
}

console.log("healthy 50/50:", checkSrm5050(5012, 4988));
console.log("poisoned cache:", checkSrm5050(5400, 4600));`,
  walk: [
    "Healthy random variance (`5012` vs `4988`) gives **`chiSq = 0.06`** — completely clean!",
    "A subtle cache-key bug pushing `5400` vs `4600` hits **`chiSq = 64.0`** — triggering an **immediate SRM alert**!",
    "Run this check **hourly** on every active experiment across all 6 remotes!",
    "Pair with **lazy deduped exposure logging** so unvisited routes never skew the denominator."
  ],
  blocks: {
    main: ["js", "Automated SRM detector catching cache poisoning fast"],
    intro: "Compare the **cardinality math** showing why naive CDN `Vary` dies at 30 flags:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Why putting N binary flags in a CDN cache key explodes!",
        src: "for (const n of [1, 5, 10, 30]) {\n  console.log(n + ' flags ->', (2 ** n).toLocaleString(), 'cache keys');\n}",
        out: "1 flags -> 2 cache keys\n5 flags -> 32 cache keys\n10 flags -> 1,024 cache keys\n30 flags -> 1,073,741,824 cache keys",
        notes: [
          "At **1 billion cache keys**, your CDN effectively becomes a **0%-hit pass-through proxy**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "flags", label: "Concurrent experiments", min: 1, max: 30, value: 30 },
      { id: "edge", label: "Mode (0=flags in CDN key, 1=Edge inject + base cache)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.edge) return `<b style='color:#f87171'>CACHE EXPLOSION!</b> ${v.flags} flags in CDN key = <b>${(2 ** Math.min(v.flags, 30)).toLocaleString()} keys</b> → ~0% cache hit rate!`;
      return `<b style='color:#4ade80'>EDGE INJECT + BASE CACHE:</b> <b>${v.flags} concurrent tests</b>, <b>0 flicker</b>, <b>&gt;90% CDN hit rate</b>, mutual-exclusion Layers + SRM monitoring!`;
    }
  },
  exercises: [
    [
      "Why does adding 30 binary flags to a CDN cache key kill your origin servers?",
      "Compute `2^30`.",
      "Combinatorial explosion.",
      "**`2^30` = ~1.07 billion unique keys!** Nearly every request becomes a **cache miss**, pushing 100% of traffic straight to origin servers!"
    ],
    [
      "What does an **SRM alert** (`50/50` test shows `54/46`) tell you immediately?",
      "Why stop reading the conversion lift?",
      "Corrupt sample.",
      "Randomization is **broken** (often **cache poisoning**, flicker dropouts, or bots)! **Do not trust conversion metrics** until SRM is fixed."
    ],
    [
      "How do you run two **different Buy Box experiments** at once without nonsensical UI combos?",
      "Use bucket partitioning.",
      "Mutual-exclusion Layer.",
      "Assign both experiments to the **same Layer** (`hash(userId:layerName) % 100`) with disjoint ranges (`0–49` vs `50–99`)!"
    ]
  ],
  myths: [
    ["Put every experiment variant into the CDN cache key.", "False — `2^30` (~1B keys!) drops cache hit rate to **`0%`**!"],
    ["Use a client-side `opacity: 0` anti-flicker script to hide the page.", "False — destroys **FCP & LCP** by 500–1,500 ms! Evaluate at the **Edge** instead."],
    ["Let all 6 remotes embed their own A/B testing SDK.", "False — duplicates ~500 KB JS and causes conflicting assignments! Centralize **1 Edge evaluation**."],
    ["Running 30 orthogonal tests needs no mutual exclusion.", "Tests modifying the **same UI element** collide — group them into **mutually exclusive Layers**!"],
    ["If a test wins by `+2%` lift, ignore a `53/47` sample split.", "False — **SRM invalidates the result**! Investigate cache poisoning or dropped beacons immediately."]
  ],
  mistakes: [
    "Sending all 30 flags to every route (payload bloat + metric dilution).",
    "Caching personalized Variant A HTML under a shared CDN key (cache poisoning!).",
    "Never expiring completed winning/losing flags across the 6 repos.",
    "Forgetting a `< 30s` kill-switch to revert a broken experiment to Control."
  ],
  say: "Running 30 concurrent A/B experiments across micro-frontends hits a classic trap: putting 30 flags into the CDN cache key explodes into over a billion keys and destroys hit rate, ignoring them poisons the cache with wrong variants, and fetching them client-side causes flicker or LCP-killing anti-flicker scripts. I solve all three by evaluating assignments once at the CDN Edge Worker using deterministic salted hashing, scoped strictly to the 3 to 6 flags active on the current route. We keep base HTML and data cached neutrally while edge-injecting the tiny resolved __EXPERIMENTS__ JSON synchronously so SSR and hydration match with zero flicker and high CDN hit rates. To keep science clean across six teams, tests touching the same UI surface share a mutually exclusive Layer partitioned by hash(userId:layerName), while orthogonal tests run independently. Every remote logs lazy deduped exposure only when rendered, we run hourly SRM chi-squared checks to catch cache poisoning immediately, keep a 5 percent global holdout, and maintain a sub-30-second kill-switch back to Control.",
  follow: [
    "I also keep a strict anti-debt rule: completed experiments must be cleaned up promptly so 30 active tests never calcify into 200 permanent code branches.",
    ["Why **Edge injection** beats vendor **`opacity: 0` anti-flicker** snippets?", "Anti-flicker hides the entire `<body>` waiting on a client network call (tanking LCP!), while Edge injection resolves **before the browser paints byte 1**!"],
    ["What is a **global holdout group**?", "A small slice (e.g. **5%**) held on baseline Control across *all* experiments to verify cumulative real-world lift (since individual wins rarely add linearly!)."],
    ["Why does **route scoping** (`4` flags instead of `30`) matter?", "Smaller HTML payload, less risk of leaking unreleased feature names, and cleaner exposure/analytics hygiene."],
    ["What if **1 of the 30 experiments** causes a JS error on checkout?", "Flip its **< 30s kill-switch** back to Control globally — no code rebuild or redeploy across 6 repos!"]
  ],
  check: [
    ["How many CDN cache keys do **30 binary flags** create if put directly in the cache key?", "**`2^30` (~1.07 billion!)** — effectively **`0%` cache hit rate**!"],
    ["What prevents two experiments from both modifying the **Buy Box button** on the same user?", "A **mutually exclusive Layer** (`hash(userId:layerName) % 100` with disjoint ranges)!"]
  ],
  quiz: [
    ["What statistical alert detects **cache poisoning** in a 50/50 split (`54/46`)?", "**SRM (Sample Ratio Mismatch)** chi-squared check!"],
    ["Why should you remove client-side **`opacity: 0` anti-flicker scripts**?", "They hide the page waiting on JS — destroying **FCP & LCP**!"],
    ["Should every remote bundle its own separate A/B testing vendor SDK?", "**No** — centralize **1 Edge evaluation** + inject tiny route-scoped JSON."],
    ["When should an **exposure** event be logged?", "**Lazily when the flagged branch actually renders** (deduped once per session)."]
  ],
  keys: [
    "**Kill `2^30` cache explosion:** neutral base cache + **Edge-evaluated, route-scoped JSON inject**.",
    "**Zero flicker / fast LCP:** synchronous **`__EXPERIMENTS__`** snapshot (ban `opacity: 0` anti-flicker!).",
    "**Clean science:** **mutual-exclusion Layers** for collisions; salted `id:expId` for orthogonal tests.",
    "**Guardrails:** lazy deduped **exposure**, hourly **SRM alerts**, **5% global holdout**, **`< 30s` kill-switch**."
  ],
  moreKeys: [
    "Track **SRM** as a first-class production incident alert.",
    "Expire winning/losing flags on a schedule so 30 tests don't become 200 dead branches."
  ],
  rule: "Evaluate once at the Edge, inject only what the route needs, separate colliding tests into layers, and let SRM catch cache bugs fast.",
  portal: {
    good: [
      "Avoid `2^30` cache explosion: **Edge-evaluate once**, inject **route-scoped `__EXPERIMENTS__` JSON** into base cached HTML (0 flicker, high hit rate!).",
      "Use **mutual-exclusion Layers**, lazy deduped **exposure**, **SRM alarms**, 5% global holdout, `< 30s` kill-switch."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "experiments", "caching"],
      src: "const chiSq = ((c - exp) ** 2 + (t - exp) ** 2) / exp;\nif (chiSq > 10.83) alertSRM(); // p < 0.001 -> check cache poisoning!"
    }
  }
});
