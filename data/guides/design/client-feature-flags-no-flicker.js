registerGuide("client-feature-flags-no-flicker", {
  id: "client-feature-flags-no-flicker",
  track: "design",
  order: 19,
  level: "Medium",
  title: "Design client-side feature flags with safe defaults and no flicker",
  concepts: ["architecture", "performance", "experiments", "reliability"],
  goal: "You will be able to design **client-side feature flags & A/B experiments** that **never flicker**, **fail closed safely**, **don't break SSR hydration**, **keep CDN caches clean**, and **track real exposure accurately** (plus kill-switches & flag debt cleanup!).",
  expects: "Very popular modern frontend interview question! Interviewers watch for **why client-fetch causes FOUC/layout flicker**, **SSR bootstrap (`window.__FLAGS__` or Edge middleware)**, **deterministic bucketing (hash of `userId + flagKey`)**, **CDN cache poisoning with `Vary`**, **safe defaults**, and **firing `exposure` only when the flag actually renders**!",
  ask: [
    "Design **client-side feature flags** with **no visual flicker** on page load.",
    "How do you handle a **flag-service outage** or **SSR hydration mismatch**?",
    "How do you prevent **A/B experiment flicker** from slowing LCP or poisoning a CDN cache?"
  ],
  words: [
    ["Feature flag", "Runtime switch toggling UI/behavior **without redeploying code** (rollout, A/B test, or kill-switch!)."],
    ["Flag flicker (FOUC)", "Rendering Variant A first, then jumping to Variant B `300ms` later when flags finish fetching — **terrible CLS & broken A/B data**!"],
    ["Bootstrap payload", "Evaluating flags on the **server / edge** and embedding them inside the HTML (`window.__FLAGS__` / RSC props) before JS runs!"],
    ["Safe default (fail-safe)", "Hardcoded fallback (`false` for risky features!) used whenever the flag service times out or errors."],
    ["Deterministic bucketing", "Hashing `hash(userId + ':' + flagKey) % 100` so the same user **always** lands in the same bucket with zero DB lookup!"],
    ["Sticky anonymous ID", "First-party cookie (`anon_id`) generated at the edge for logged-out visitors so buckets don't flip on reload."],
    ["Exposure event", "Logging *'user actually saw Variant B'* **only when the flagged component evaluates/renders** — NOT for every flag in the JSON!"],
    ["Hydration mismatch", "Server renders Variant A (`flag=false`), client boots reading `localStorage` (`flag=true`) → **React crash/re-render!**"],
    ["Edge / CDN cache split", "Putting all logged-out variants behind one CDN cache serves Variant A to Variant B! Rewrite URL/key at the **edge**."],
    ["Kill-switch", "Instant `false` flag shutting off a broken feature in seconds without a 20-minute rollback deploy."],
    ["Stale flag debt", "Dead `if (flags.newNav2023)` branches left behind forever — assign an **owner + expiry date** to every flag!"],
    ["Client-side security rule", "Hidden UI behind a flag is **NOT authorization** — the user can flip any JS flag in DevTools! Enforce permissions on the server."]
  ],
  like: [
    "Pre-printing the right theater ticket before the curtain rises",
    "Never let the crowd sit down in Row A and then tell them halfway through Act 1 to move to Row Z!",
    [
      ["SSR / Edge bootstrap", "Handing guests the **exact seat assignment at the door** — zero seat shuffling (**no flicker!**)."],
      ["Safe default", "If the ticket printer jams, **default smoothly to the main tested show** (`false`)."],
      ["Exposure logging", "Only counting a vote for Movie B if the guest **actually walked into Screen B**!"]
    ]
  ],
  flow: [
    "**Server / Edge evaluates flags** using `userId`/`anon_id` cookie → hashes **`userId:flagKey % 100`**",
    "**Bootstrap into HTML** (`window.__FLAGS__` or RSC props) → **0 flicker, 0 hydration mismatch!**",
    "**Client initializes SDK** synchronously from bootstrap (fallback = **hardcoded safe defaults**!)",
    "**Keep flag snapshot sticky** for the current view — apply live updates on **next navigation** (never jump buttons mid-click!)",
    "**On evaluation:** emit **deduped `exposure` event** (`flagKey + variant`) → server re-verifies **permissions**!"
  ],
  who: ["Server bootstrap", "Safe defaults", "No mid-session jump", "Log exposure", "Flags ≠ Auth"],
  read: "**Evaluate before first paint** (server/edge bootstrap), **default safely to `false`**, **never jump live UI mid-session**, **log exposure only when rendered**, and **never trust flags for security**!",
  explain: [
    "**Why do feature flags flicker?** Because naive SPAs paint `<OldHeader />` immediately, fire `fetch('/flags')` in `useEffect`, and `300ms` later swap to `<NewHeader />` — wrecking **CLS** and polluting A/B experiment results! The gold-standard fix is **zero-round-trip bootstrapping**: evaluate flags at the **server or CDN edge** (using `userId` or a first-party `anon_id` cookie) and embed the resolved JSON straight into the initial HTML/RSC payload. On SPA-only apps, evaluate from a **fast cached snapshot** *before* first paint and only swap on the *next* navigation.",
    "**Always design for outages and hydration safety**: give every flag an explicit **safe default** (typically `false` for new features, `true` for kill-switches disabling risky widgets) so if the flag service times out, the app degrades gracefully instead of white-screening. In SSR apps, the client **must** read the exact **same bootstrap object** the server rendered — never read a different `localStorage` flag during hydration!",
    "**Bonus senior details**: **(1) Deterministic bucketing** hashes `userId + flagKey` so users stay sticky with zero database writes. **(2) Log exposure lazily** only when the code branch actually executes (and dedupe once per session). **(3) Never cache personalized HTML blindly** on a CDN — use edge middleware / bucketed cache keys. **(4) Flags are NOT security** — enforce real access control server-side, and delete temporary rollout flags once at 100%!"
  ],
  steps: [
    [
      "Bootstrap resolved flags **before first paint**",
      "SSR/Edge evaluates flags and embeds `{ newCheckout: true }` into HTML/RSC props — client initializes **synchronously**.",
      "Eliminates flag flicker, extra round trips, and React **hydration mismatches**!"
    ],
    [
      "Define explicit **hardcoded safe defaults** in code",
      "Keep a typed registry: `DEFAULT_FLAGS = { newCheckout: false, recsEnabled: true }`.",
      "If the flag vendor (LaunchDarkly/Statsig/custom) goes down, your app still boots cleanly!"
    ],
    [
      "Use **deterministic hashing** (`hash(id + ':' + flag) % 100`)",
      "Logged-in → `userId`; anonymous → first-party `anon_id` cookie set at the edge.",
      "Same user gets the exact same variant across devices/refreshes with **0 sticky DB lookups**!"
    ],
    [
      "Don't **flip active UI mid-session** when live flags poll",
      "Store refreshed flag updates for the **next route navigation / reload** (exception: **emergency kill-switch**!).",
      "Prevents buttons shifting or vanishing right as a user moves their mouse to click!"
    ],
    [
      "Emit **deduped `exposure` events** only on evaluation",
      "Send `{ flagKey, variant }` **only when `useFlag('newCheckout')` actually runs** in the rendered tree (once per session).",
      "Stops unvisited pages from diluting A/B conversion metrics (**SRM / dilution bugs**)!"
    ],
    [
      "Enforce **CDN safety, server auth, and flag expiry**",
      "Vary/rewrite edge cache by variant bucket; check real permissions on the **backend**; assign every flag an **owner + removal date**.",
      "Avoids cache poisoning, security bypasses, and rotting `if (flag)` spaghetti!"
    ]
  ],
  detail: {
    gives: "Flicker-free rollouts, trustworthy A/B data, instant kill-switches, and zero-outage fallbacks.",
    not: "A client-side feature flag is **never** a security boundary — anyone can inspect or override JS memory in DevTools!"
  },
  tables: [
    {
      at: 1,
      title: "Where flags are evaluated: trade-offs",
      head: ["Approach", "Flicker?", "LCP impact", "CDN caching"],
      rows: [
        ["Client `fetch` after mount", "**Yes! (bad CLS)**", "Poor (late swap)", "Easy (static HTML)"],
        ["Client wait/blank screen", "None (shows spinner!)", "**Very poor (blocks FCP/LCP)**", "Easy"],
        ["**SSR / Edge bootstrap**", "**None!**", "**Best (0 ms client wait!)**", "Split cache key by **bucket**"],
        ["Cached `localStorage` snapshot (SPA)", "Only on very 1st visit", "Good", "Easy"]
      ],
      note: "For **public marketing/PDP pages**, **Edge Middleware rewriting** to pre-built variant URLs keeps **0 flicker AND high CDN hit rate**!"
    }
  ],
  more: {
    3: {
      how: "Test **deterministic hash bucketing** — same user + flag always maps to the exact same `0..99` bucket!",
      lang: "js",
      code: "function bucket(userId, flagKey) {\n  const str = userId + ':' + flagKey;\n  let h = 2166136261; // FNV-1a seed\n  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);\n  return (h >>> 0) % 100;\n}\nconsole.log('u1 checkout:', bucket('u1', 'checkout'), 'again:', bucket('u1', 'checkout'));\nconsole.log('u1 banner:', bucket('u1', 'banner'));",
      out: "u1 checkout: 59 again: 59\nu1 banner: 61",
      see: "Including **`flagKey`** in the hash salt ensures users in the 10% bucket of Experiment A aren't trapped in the 10% bucket of Experiment B (**independent tests!**)!",
      trade: "Zero database lookup needed; increasing rollout from `10% → 25%` smoothly keeps the original 10% users in `true`!"
    }
  },
  staff: [
    "**Salt by `flagKey`!** If you hash `userId` alone, the exact same 10% of users get **every** experiment simultaneously (**correlation bias**!). Always hash **`userId + ':' + flagKey`**!",
    "**Don't ship secret unreleased feature names in public JS bundles!** Wait — if you evaluate server-side, only send the **resolved booleans/variants** the user needs (never dump targeting rules or internal beta emails into client JSON!).",
    "**Keep flag evaluation pure & tiny:** never ship a 90 KB targeting engine to browsers just to read 5 booleans — evaluate rules at the edge/BFF and bootstrap resolved `{ key: variant }`.",
    "**Flag debt kills velocity:** `N` permanent flags create **`2^N` untested code paths**! Add CI alerts when a flag stays at `100%` for > 30 days."
  ],
  deeper: {
    titles: [
      "Deterministic FNV/Murmur bucketing salted with `flagKey`",
      "Edge middleware rewriting to preserve **CDN hit rate** across A/B tests",
      "Exposure logging vs payload logging (preventing metric dilution)",
      "Kill-switches, SSR hydration parity, and retiring stale flags"
    ],
    next: ["cdn-cache-key", "design-csr-ssr-ssg-isr", "analytics-client-batching-beacon"]
  },
  practice: {
    title: "Flicker-free flag rules",
    after: 1,
    points: [
      ["Bootstrap at server/edge", "Embed resolved flags into HTML/RSC — **0 flicker, 0 hydration mismatch**!"],
      ["Fail safe & sticky", "Hardcoded defaults, apply live updates on **next route** (except kill-switches)."],
      ["Log real exposure", "Fire `exposure` **only when rendered** + remember **flags ≠ authorization**."]
    ]
  },
  senior: {
    layers: {
      title: "Feature flag architecture",
      head: ["Layer", "Design", "Prevents"],
      rows: [
        ["Evaluation", "Edge/SSR using `userId` or `anon_id` cookie", "Flicker & huge client SDKs"],
        ["Bucketing", "`hash(userId + ':' + flagKey) % 100`", "Sticky drift & experiment bias"],
        ["Fallbacks", "Typed `DEFAULT_FLAGS` map", "Outage white-screens"],
        ["Caching", "Bucketed edge URL / `Vary` care", "CDN cache poisoning"],
        ["Analytics", "Lazy deduped `exposure` event", "Diluted A/B metrics"]
      ],
      note: "Never leak internal targeting rules (e.g. `email endsWith @vip.com`) to browsers — send **resolved values only**!"
    },
    groups: [
      [
        "Non-obvious security rule",
        [
          ["Feature flag ≠ permission check", "Hiding an Admin button behind `flags.isAdmin` protects nothing — anyone can flip JS flags in DevTools. Enforce authorization **on the API server**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** Sample Ratio Mismatch (**SRM** — 50/50 split drifting to 52/48 flags a bug!), flicker CLS, fallback-default rate, and stale flags > 30 days."
    ],
    code: {
      lang: "js",
      src: "const exposed = new Set();\nfunction getFlag(key, bootstrap, logExposure) {\n  const val = key in bootstrap ? bootstrap[key] : DEFAULT_FLAGS[key];\n  if (!exposed.has(key)) { exposed.add(key); logExposure(key, val); }\n  return val;\n}",
      see: "Reads synchronously (0 flicker!), falls back safely, and logs **exposure once when evaluated**!"
    },
    add: "Senior engineers bootstrap **resolved flags at SSR/edge** (no flicker, no rule leaks, no hydration mismatch), **salt buckets by `flagKey`**, keep **mid-session UI steady** (except kill-switches), **protect CDN cache keys**, **log exposure lazily**, enforce **auth server-side**, and **retire stale flags**."
  },
  sources: [
    ["Martin Fowler: Feature Toggles (aka Feature Flags)", "https://martinfowler.com/articles/feature-toggles.html"],
    ["LaunchDarkly / Statsig Architecture: Bootstrapping & Exposure", "https://docs.statsig.com/client/javascript-sdk"]
  ],
  code: `// Minimal flicker-free client flag reader with safe defaults + deduped exposure
const DEFAULT_FLAGS = { newHeader: false, smartSearch: false, showBanner: true };

function createFlagClient(bootstrap = {}, onExposure = () => {}) {
  const flags = { ...DEFAULT_FLAGS, ...bootstrap };
  const logged = new Set();

  return {
    isOn(key) {
      const value = Boolean(flags[key] ?? DEFAULT_FLAGS[key] ?? false);
      if (!logged.has(key)) {
        logged.add(key);
        onExposure({ flag: key, value });
      }
      return value;
    },
  };
}

const exposures = [];
const client = createFlagClient({ newHeader: true }, e => exposures.push(e));
console.log("render 1:", client.isOn("newHeader"));
console.log("render 2:", client.isOn("newHeader")); // deduped!
console.log("fallback:", client.isOn("smartSearch"));
console.log("exposures sent:", exposures.length);`,
  walk: [
    "`DEFAULT_FLAGS` guarantees **every flag resolves safely** even if `bootstrap` is empty (outage!).",
    "`isOn` reads **synchronously** from the server/edge bootstrap — **0 ms wait, 0 flicker**!",
    "`logged` deduplicates `exposure` events so re-rendering a button 20 times logs **1** exposure.",
    "Notice `smartSearch` fell back cleanly to **`false`** — never `undefined`!"
  ],
  blocks: {
    main: ["js", "Flicker-free flag client with defaults & deduped exposure"],
    intro: "And remember why **gradual rollouts (`10% → 25%`)** stay sticky with `% 100` hashing:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Monotonic rollout (10% users stay ON when expanding to 25%!)",
        src: "const isEnrolled = (bucketVal, pct) => bucketVal < pct;\nconsole.log('bucket 7 at 10%:', isEnrolled(7, 10));\nconsole.log('bucket 7 at 25%:', isEnrolled(7, 25));\nconsole.log('bucket 18 at 10%:', isEnrolled(18, 10), 'at 25%:', isEnrolled(18, 25));",
        out: "bucket 7 at 10%: true\nbucket 7 at 25%: true\nbucket 18 at 10%: false at 25%: true",
        notes: [
          "Bucket `7` never flips back to `false` as you ramp `10% → 25% → 50% → 100%`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Load mode (0=client fetch, 1=SSR/edge bootstrap)", min: 0, max: 1, value: 1 },
      { id: "outage", label: "Flag API down? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "pct", label: "Rollout percentage", min: 0, max: 100, value: 25 }
    ],
    run: v => {
      if (v.outage) return `<b style='color:#fbbf24'>OUTAGE SAFE DEFAULT:</b> Falls back to hardcoded <code>DEFAULT_FLAGS</code> (no crash, 0 flicker!).`;
      const flick = v.mode ? "<b style='color:#4ade80'>0 ms flicker, 0 hydration mismatch!</b>" : "<b style='color:#f87171'>FLICKER RISK!</b> Variant A flashes before switching to Variant B!";
      return `Delivery: ${flick}<br>Rollout: <b>${v.pct}%</b> via monotonic <code>hash(userId:flagKey) % 100 &lt; ${v.pct}</code>!`;
    }
  },
  exercises: [
    [
      "Why shouldn't you hash **only `userId`** for A/B bucketing?",
      "What happens when you run 2 experiments at 10% rollout?",
      "Correlation bias.",
      "The **exact same 10% of users** land in *both* experiments! Salt with **`flagKey`** (`hash(userId + ':' + flagKey) % 100`)."
    ],
    [
      "Why does logging an `exposure` event for **every flag in `window.__FLAGS__`** ruin A/B analysis?",
      "Suppose 80% of visitors never scroll to or visit `/checkout`.",
      "Metric dilution.",
      "Counting unexposed users flattens real conversion lifts! Log exposure **only when the flagged component actually evaluates/renders**."
    ],
    [
      "A dev hides an Admin Dashboard button behind `if (flags.betaAdmin)`. Is that secure?",
      "Can users inspect and modify client JS?",
      "Never trust the client.",
      "**No!** Flags are UX switches, **not authorization** — the backend API must independently verify the user's admin role!"
    ]
  ],
  myths: [
    ["Fetching flags in `useEffect` on mount is totally fine.", "False — causes **visible flicker / CLS** and corrupts A/B metrics! Bootstrap from server/edge."],
    ["Hiding a button behind a feature flag secures the feature.", "False — **flags ≠ authorization**! Always enforce permissions on the server."],
    ["Log every flag in the bootstrap JSON as 'exposed'.", "False — ruins experiment power via dilution! Log **only when actually evaluated/rendered**."],
    ["Send raw targeting rules (e.g. beta customer emails) to browsers.", "False — leaks business/user data! Evaluate rules server-side and send **resolved values only**."],
    ["Keep old rollout flags forever just in case.", "False — creates **`2^N` untested code paths**! Set an owner + expiry date on every flag."]
  ],
  mistakes: [
    "Reading different flag values on SSR vs client hydration.",
    "Flipping active page buttons mid-session when live flag polling returns.",
    "Caching personalized Variant A HTML on a shared CDN without splitting the cache key.",
    "Forgetting explicit hardcoded `DEFAULT_FLAGS`."
  ],
  say: "To deliver feature flags with zero flicker and safe defaults, I evaluate flags on the server or edge before first paint and bootstrap only the resolved boolean or variant values into the HTML or RSC payload — never leaking internal targeting rules to the browser. The client initializes synchronously from that exact snapshot so there's zero CLS and zero SSR hydration mismatch, backed by hardcoded DEFAULT_FLAGS so a flag-service outage degrades cleanly instead of crashing. For sticky gradual rollouts I use deterministic hashing salted by flagKey — hash(userId + ':' + flagKey) % 100 — with a first-party anon_id cookie for logged-out visitors. On the client I keep the current screen stable rather than flipping buttons mid-session (except emergency kill-switches), log deduped exposure events only when a flagged branch actually evaluates, protect CDN cache keys by variant bucket, enforce real authorization on the server, and track expiry dates to clean up dead flags.",
  follow: [
    "For public high-traffic landing pages I rewrite requests at the edge middleware to distinct cached variant keys so we get zero flicker and near-100% CDN hit rate simultaneously.",
    ["How do you prevent **hydration mismatch** with flags in Next.js/SSR?", "Server renders from resolved flags and passes that **exact same snapshot** to the client provider — never override with `localStorage` during the first render."],
    ["What is **SRM (Sample Ratio Mismatch)**?", "When a configured 50/50 test records e.g. 52/48 — usually a symptom of **caching, flicker, bot traffic, or premature exposure logging**!"],
    ["How do you handle a **live kill-switch**?", "Allow kill-switches to disable a broken feature immediately on next poll/SSE push — unlike cosmetic A/B tests that wait for next navigation."],
    ["Why salt the hash with **`flagKey`**?", "Guarantees **statistically independent** experiments across overlapping rollouts."]
  ],
  check: [
    ["How do you eliminate **flag flicker** on initial page load?", "Evaluate flags at **SSR / Edge** and **bootstrap resolved values** before JS mounts!"],
    ["Why must you include **`flagKey`** inside the bucketing hash?", "Prevents the **same subset of users** from landing in every experiment (**independence**)!"]
  ],
  quiz: [
    ["When should an A/B **exposure event** fire?", "**Only when the flagged code/component actually evaluates & renders** (deduped once)."],
    ["What protects the app if the **flag vendor API goes down**?", "Explicit hardcoded **`DEFAULT_FLAGS`** (fail-safe defaults!)."],
    ["Is hiding UI behind a client feature flag a **security boundary**?", "**No!** Enforce real permissions on the **backend server**."],
    ["Why avoid flipping A/B test UI **mid-session** during polling?", "Causes jarring jumps (**CLS** / missed clicks) — apply on the **next route/reload**."]
  ],
  keys: [
    "**Zero flicker:** **SSR/Edge bootstrap** resolved values only (no client `useEffect` wait, no leaked rules!).",
    "**Safe & sticky:** hardcoded **`DEFAULT_FLAGS`** + **`hash(userId:flagKey) % 100`**.",
    "**Accurate A/B data:** lazy deduped **`exposure`**, no mid-session flips, **split CDN cache key**.",
    "**Hygiene:** **flags ≠ auth** (check on server!) + assign owner/expiry to kill dead flags."
  ],
  moreKeys: [
    "Watch **SRM (Sample Ratio Mismatch)** as an early canary for flag/cache bugs.",
    "Reserve instant mid-session switches strictly for **emergency kill-switches**."
  ],
  rule: "Evaluate at the edge, default safely, log exposure only when seen, and never confuse a flag with a lock.",
  portal: {
    good: [
      "Bootstrap resolved flags from **SSR/Edge** (0 flicker, 0 hydration mismatch), backed by hardcoded `DEFAULT_FLAGS`.",
      "Salt buckets with `flagKey`, log deduped exposure on render, protect CDN cache keys, enforce auth server-side."
    ],
    code: {
      lang: "js",
      tags: ["architecture", "experiments", "reliability"],
      src: "const val = key in bootstrap ? bootstrap[key] : DEFAULT_FLAGS[key];\nif (!logged.has(key)) { logged.add(key); track('exposure', { key, val }); }"
    }
  }
});
