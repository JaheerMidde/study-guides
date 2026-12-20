registerGuide("mfe-ssr-versions-hydration-cache", {
  id: "mfe-ssr-versions-hydration-cache",
  track: "design",
  order: 30,
  level: "Hard",
  title: "Server-side rendering with federated remotes: versions, hydration, and cache invalidation",
  concepts: ["microfrontends", "ssr", "caching", "performance"],
  goal: "You will be able to architect **reliable SSR across federated remotes** — **pinning one exact manifest snapshot per HTML request (`server === client`), streaming `<Suspense>` with hard timeouts, embedding resolved remote SHAs + initial data for clean hydration, preventing cache-key mismatches / poisoned CDN HTML, and safe tag/version-based invalidation**!",
  expects: "Deep senior/staff SSR + MFE question! Interviewers immediately listen for **the #1 killer bug: Server rendered `v41` while Client hydrated `v42` (hydration crash!)**, **embedding the resolved manifest + versions in the HTML response**, **streaming TTFB protection (slow Reviews doesn't stall Price!)**, **CDN cache-key hygiene**, and **purge-by-surrogate-key + stale-while-revalidate**!",
  ask: [
    "How do you do **SSR with 4 federated remotes** while keeping **server HTML and client hydration on the exact same remote version**?",
    "How does **CDN caching & invalidation** work when **1 of the 4 remotes** deploys a new version?",
    "How do you stop a **slow remote on the server** from wrecking **TTFB**?"
  ],
  words: [
    ["SSR / Hydration version skew", "**#1 federated SSR bug:** SSR server renders HTML with **`reviews@v41`**, deploy flips manifest 50 ms later, browser fetches **`reviews@v42`** → **hydration mismatch crash!**"],
    ["Request-scoped manifest pin", "Resolving **one immutable manifest snapshot** per SSR request and embedding `{ reviews: 'v41', cart: 'v18' }` inside `<script>` HTML so browser **hydrates exact same SHAs**!"],
    ["Streaming SSR (`<Suspense>`)", "Flushing **Header + Hero + Price immediately**, while slow Tier-1/2 remotes stream in later (or fall back to client skeleton after timeout!)."],
    ["Surrogate keys (`Cache-Tag`)", "Tagging every cached CDN HTML page with every remote + data entity inside it (`pdp:123`, `remote:reviews`, `v:reviews:41`)."],
    ["Targeted purge (vs nuke all)", "When **Reviews deploys `v42`**, purging *only* tag **`remote:reviews`** (or using **`stale-while-revalidate`**) instead of wiping the whole CDN!"],
    ["Edge Side Includes (ESI) / Fragments", "Alternative to runtime JS federation: caching **each remote's SSR HTML fragment independently** at the edge CDN with its own TTL!"],
    ["Per-remote SSR deadline", "Aborting slow non-critical remote renders on server at e.g. **`400–800ms`** — falling back to skeleton + CSR hydration!"],
    ["Dehydrated state isolation", "Namespacing serialized SSR data (`__INITIAL_DATA__.reviews`, `__INITIAL_DATA__.price`) so two remotes never overwrite each other's hydration state!"],
    ["Old-version CDN retention", "Because cached HTML from 2 hours ago still references **`reviews@v41`**, **v41 JS/CSS MUST remain live on CDN** far longer than the HTML TTL!"],
    ["`Vary` & cache poisoning", "Never caching user-personalized SSR HTML (cart badge, auth name) on a shared CDN — fetch private slices client-side or hole-punch!"],
    ["Server module cache leak", "Loading updated remote JS into a long-lived Node process safely (hot reload / versioned container pool) without **memory leaks**!"],
    ["Thundering herd on purge", "Purging 100k PDP pages at once crushes origins! Use **soft purge (`SWR`)** or **rolling revalidation** instead of hard-deleting!"]
  ],
  like: [
    "Shipping a pre-assembled flat-pack box with its exact instruction booklet taped inside",
    "Never mail Box #41 with Booklet #42 — the screws won't match!",
    [
      ["Pinned manifest in HTML", "Taping the **exact version list (`reviews: v41, price: v12`)** right inside the HTML response so the browser fetches the **exact matching JS**!"],
      ["CDN retention > HTML TTL", "Keeping **`v41` spare parts in stock** as long as ANY cached `v41` HTML box can still be served from the CDN!"],
      ["Soft purge + `Cache-Tag`", "Swapping out the **one shelf tagged `reviews`** gently (`stale-while-revalidate`) instead of burning down the whole warehouse!"]
    ]
  ],
  flow: [
    "**Incoming request:** SSR resolves **1 immutable manifest snapshot** (`{ hero: v12, price: v8, reviews: v41 }`)!",
    "**Parallel + deadlines:** render critical Tier-0 immediately; stream Tier-1 (`reviews`) behind `<Suspense>` with **`600ms` server timeout**",
    "**Embed exact pin + data:** serialize **`__MFE_MANIFEST__`** (exact SHAs!) + namespaced **`__INITIAL_DATA__[remote]`** right in HTML",
    "**CDN caching:** tag response **`Cache-Tag: pdp:123 remote:reviews`** + **`s-maxage=300, stale-while-revalidate=600`** (**NO user PII in shared HTML!**)",
    "**Client hydration:** browser reads **`__MFE_MANIFEST__`** (NOT live `/manifest.json`!) → **100% version parity!** Old SHAs retained **`> HTML TTL + 72h`**!"
  ],
  who: ["Pin manifest in HTML", "Retain > HTML TTL", "Stream + deadline", "`Cache-Tag` soft purge", "Namespace data"],
  read: "**The browser MUST hydrate the exact remote SHAs the server rendered** — embed the resolved manifest inside the HTML, keep old assets live **longer than HTML TTL**, stream slow remotes with deadlines, and **soft-purge by `Cache-Tag`**!",
  explain: [
    "Think through what happens during a rolling deploy with cached SSR HTML: at `10:00`, the CDN caches a PDP rendered with **`reviews@v41`**. At `10:05`, Reviews deploys **`v42`**. At `10:06`, a shopper receives the **cached `v41` HTML** — if the browser fetches the *live* `manifest.json`, it downloads **`reviews@v42` JS** to hydrate **`v41` DOM**, instantly crashing React hydration! **The ironclad fix:** SSR resolves **one immutable manifest snapshot per request** and embeds the exact versioned URLs (`__MFE_MANIFEST__`) right inside the HTML — **the browser never reads live `manifest.json` for initial hydration!**",
    "Next, **tie CDN asset retention strictly to HTML cache TTL**: if cached HTML can live for 24 hours (plus `stale-while-revalidate`), then **`v41` JS/CSS MUST stay live on the CDN for `> maxHTMLTTL + 72h`**! For invalidation when `reviews@v42` deploys, attach **surrogate keys (`Cache-Tag: remote:reviews, pdp:123`)** and issue a **soft purge (`stale-while-revalidate`)** — avoiding a hard-purge thundering herd that crushes your origins on 100k PDPs!",
    "Finally, protect **TTFB & hydration cleanliness**: run remote data fetches in parallel with **per-remote SSR deadlines (`400–800ms`)**, stream non-critical Tier-1/2 remotes inside **`<Suspense>`** (falling back to a skeleton + CSR fetch on timeout!), **namespace initial serialized state per remote** (never collide on `window.__DATA__`!), and keep **user-specific UI (cart count, logged-in name) out of shared CDN-cached HTML**!"
  ],
  steps: [
    [
      "Pin **1 manifest snapshot per SSR request** & embed it in HTML",
      "Emit `<script id='__MFE_MANIFEST__'>` containing the **exact immutable `/<sha>/remoteEntry.js` URLs** used to render that HTML.",
      "Makes **server-vs-client version-skew hydration mismatches impossible**!"
    ],
    [
      "Enforce **`assetRetention > maxHtmlCacheTTL + 72h`**",
      "Even if a page stays cached in CDN (or `stale-if-error`) for 24 hours, every JS/CSS chunk hash referenced inside that HTML **still returns `200 OK`**!",
      "Prevents silent `404` hydration failures on older cached pages!"
    ],
    [
      "Namespace **serialized SSR data** per remote",
      "Emit `__MFE_DATA__ = { price: {...}, reviews: {...} }` (escaping `</script>` with `\\u003c`!) — **never collide on global keys**.",
      "Prevents XSS script breakouts **and** stops two remotes overwriting each other's hydration data!"
    ],
    [
      "Stream `<Suspense>` with **tight per-remote SSR deadlines**",
      "Flush Shell + Hero + Price (`Tier 0`) immediately; cap `reviews` (`Tier 1`) at **`500–800ms`** server-side, degrading to skeleton + CSR load on timeout.",
      "One slow remote backend **never drags down whole-page TTFB**!"
    ],
    [
      "Cache public HTML with **`Cache-Tag` + soft purge (`SWR`)**",
      "Tag cached responses (`remote:reviews`, `sku:881`); on deploy or price change, **soft-purge** by tag so CDN serves stale while rebuilding calmly in background!",
      "Prevents thundering-herd origin meltdowns across 100k+ pages."
    ],
    [
      "Watch **Node SSR remote-loading memory leaks**",
      "Keep remote SSR bundles immutable, limit cached versions in Node memory (LRU cap of e.g. latest 3 SHAs!), and run **zero user-specific PII** inside shared HTML.",
      "Prevents runaway Node heap growth after 50 deploys/day and stops cross-user data leaks!"
    ]
  ],
  detail: {
    gives: "Zero hydration version-skew crashes, fast streamed TTFB, targeted CDN invalidation, and safe multi-deploy SSR stability.",
    not: "Don't load **user-specific data** (auth name, cart items, private tokens) inside CDN-cached federated SSR HTML — hole-punch those client-side!"
  },
  tables: [
    {
      at: 1,
      title: "Why embedded manifest pinning defeats hydration skew",
      head: ["Scenario", "Client fetches live `manifest.json`", "**Client reads embedded `__MFE_MANIFEST__`**"],
      rows: [
        ["SSR cached at `10:00` (`v41`); deploy at `10:05` (`v42`)", "**`v41` HTML + `v42` JS → CRASH!**", "**`v41` HTML + `v41` JS → PERFECT!**"],
        ["Extra browser round trip for manifest?", "**Yes** (+RTT before remote loads!)", "**No!** (0 extra RTT!)"],
        ["Need old chunks retained on CDN?", "Yes (open tabs)", "Yes (**`> maxHtmlTTL + 72h`**)"]
      ],
      note: "Embedding the resolved manifest **also removes an entire waterfall RTT** on initial load!"
    }
  ],
  more: {
    3: {
      how: "Always **escape `</script>`** when embedding remote JSON inside HTML to prevent script-breakout XSS!",
      lang: "js",
      code: "function safeJsonForHtml(obj) {\n  return JSON.stringify(obj).replace(/</g, '\\\\u003c');\n}\nconsole.log(safeJsonForHtml({ bio: '</script><script>alert(1)</script>' }));",
      out: "{\"bio\":\"\\u003c/script>\\u003cscript>alert(1)\\u003c/script>\"}",
      see: "Escaping `<` as **`\\u003c`** guarantees untrusted remote data can **never break out of `<script>`** and run XSS!",
      trade: "Valid JSON (`JSON.parse` decodes `\\u003c` straight back to `<`!), **1 line of security gold**."
    }
  },
  staff: [
    "**Don't forget SSR vs CSR `manifest` consistency on *soft* navigation too:** hydrate the current page using the embedded pinned SHA (`v41`), while *subsequent* route navigations can safely adopt newer versions (`v42`)!",
    "**Consider Edge Side Includes / HTML fragment caching (tailor/Cloudflare Workers)** as a simpler alternative to Node Module Federation SSR when remotes are mostly independent read-heavy blocks!",
    "**Watch Node heap memory across 50 deploys/day:** dynamically importing `remote@v1`, `v2`, ..., `v50` inside one long-lived Node process **leaks memory forever** unless you bound it (LRU eviction + worker process recycle / container rollout!).",
    "**Protect `Cache-Tag` blast radius:** tagging *every* page with `remote:header` means every Header deploy purges 100% of your CDN — use **soft purge + jittered SWR** or fragment caching!"
  ],
  deeper: {
    titles: [
      "Pinned `__MFE_MANIFEST__` hydration & zero-RTT startup",
      "Surrogate keys (`Cache-Tag`) + soft purge (`SWR`) vs thundering herd",
      "Escaping JSON in HTML (`<` → `\\u003c`) & namespaced remote data",
      "Node SSR remote module caching & heap-leak prevention"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-cut-lcp-pdp", "mfe-fault-isolation-degradation"]
  },
  practice: {
    title: "Federated SSR golden rules",
    after: 1,
    points: [
      ["Embed pinned SHAs", "Browser **always hydrates exact SSR SHAs** (`__MFE_MANIFEST__`), never live manifest!"],
      ["Retain & soft-purge", "Keep old chunks **`> maxHtmlTTL + 72h`**; use **`Cache-Tag` soft purge (`SWR`)**."],
      ["Stream & isolate", "Per-remote SSR deadline (`500–800ms`), namespaced JSON (`\\u003c` escaped), zero PII in shared HTML."]
    ]
  },
  senior: {
    layers: {
      title: "Federated SSR architecture",
      head: ["Concern", "Design", "Prevents"],
      rows: [
        ["Version parity", "Embed **`__MFE_MANIFEST__`** in HTML", "`v41` HTML + `v42` JS hydration crash"],
        ["Asset lifetime", "CDN retention `> maxHtmlTTL + 72h`", "`404` on cached HTML chunks"],
        ["TTFB protection", "`<Suspense>` stream + `600ms` timeout", "Slow remote stalling whole page"],
        ["Data hydration", "Namespaced + `<` escaped JSON", "Key collisions & XSS breakouts"],
        ["Invalidation", "`Cache-Tag` + **soft purge (`SWR`)**", "Origin thundering-herd meltdowns"]
      ],
      note: "Bound remote SSR module versions in **Node memory** (or recycle workers) so 50 deploys/day don't OOM!"
    },
    groups: [
      [
        "Non-obvious cache leak",
        [
          ["Header deploy purging 1M PDPs", "Global `Cache-Tag: remote:header` causes a giant purge storm — prefer **soft purge + SWR** or **independent fragment caching (ESI/Edge Workers)**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** hydration mismatch error rate (target **`~0%`**), SSR p95 TTFB per remote, CDN cache hit ratio, soft-purge origin CPU spikes, and Node heap usage."
    ],
    code: {
      lang: "html",
      src: "<script type=\"application/json\" id=\"__MFE_MANIFEST__\">\n  {\"reviews\":\"/reviews/v41/remoteEntry.js\",\"price\":\"/price/v12/remoteEntry.js\"}\n</script>",
      see: "Client hydrates **`v41` + `v12`** guaranteed — matching SSR byte for byte with **0 extra RTT**!"
    },
    add: "Senior engineers solve **SSR/hydration version skew** by **embedding the pinned manifest in HTML**, tie **CDN chunk retention strictly above `maxHtmlTTL`**, escape `<` as `\\u003c` in namespaced data, stream remotes behind **`<Suspense>` deadlines**, use **`Cache-Tag` soft purge (`SWR`)** (calling out the global-Header purge trap!), and guard **Node SSR heap growth**."
  },
  sources: [
    ["React Docs: Streaming SSR (`renderToPipeableStream` / `<Suspense>`)", "https://react.dev/reference/react-dom/server/renderToPipeableStream"],
    ["MDN: HTTP Caching (`stale-while-revalidate`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"]
  ],
  code: `// Safe SSR HTML hydration envelope: pinned remote SHAs + namespaced escaped data
function buildHydrationEnvelope({ pinnedRemotes, dataByRemote }) {
  const safeJson = obj => JSON.stringify(obj).replace(/</g, "\\\\u003c");
  return {
    manifestScript: \`<script type="application/json" id="__MFE_MANIFEST__">\${safeJson(pinnedRemotes)}</script>\`,
    dataScript: \`<script type="application/json" id="__MFE_DATA__">\${safeJson(dataByRemote)}</script>\`,
  };
}

const env = buildHydrationEnvelope({
  pinnedRemotes: { reviews: "/reviews/v41/remoteEntry.js", price: "/price/v12/remoteEntry.js" },
  dataByRemote: { reviews: { avg: 4.8 }, price: { cents: 4999 } },
});
console.log(env.manifestScript);`,
  walk: [
    "`__MFE_MANIFEST__` pins the **exact remote SHAs** rendered by the server — browser reads this, NOT live `/manifest.json`!",
    "`__MFE_DATA__` **namespaces** initial payloads per remote so keys never collide.",
    "`.replace(/</g, '\\\\u003c')` stops untrusted strings containing `</script>` from breaking out into XSS!",
    "Using `type='application/json'` avoids executing inline JS (safer under strict **CSP**!)."
  ],
  blocks: {
    main: ["js", "CSP-friendly pinned SSR hydration envelope"],
    intro: "Compare **hard purge** vs **soft purge (`SWR`)** when `reviews@v42` deploys across 100k PDPs:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "CDN invalidation comparison across 100,000 cached PDPs",
        src: "HARD purge `remote:reviews`: 100k cache misses at 10:05:01 -> ORIGIN MELTDOWN!\nSOFT purge (SWR):            Serves stale v41 HTML instantly -> rebuilds v42 calmly in background!",
        notes: [
          "And remember: **`v41` JS/CSS stays on CDN** throughout the soft-purge window so stale HTML hydrates cleanly!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pinned", label: "Embed pinned manifest in HTML? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "deployed", label: "Remote updated v41->v42 right after SSR? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "softPurge", label: "CDN purge mode (0=hard purge, 1=soft purge SWR)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.deployed && !v.pinned) return "<b style='color:#f87171'>HYDRATION CRASH!</b> Cached <code>v41</code> HTML loaded live <code>v42</code> JS — React mismatch breaks page!";
      const purge = v.softPurge ? "Soft purge (<code>SWR</code>) refreshes calmly with <b>0 origin spike</b>!" : "<b style='color:#fbbf24'>Hard purge warning:</b> sudden cache-miss spike hits origin!";
      return `<b style='color:#4ade80'>SAFE HYDRATION!</b> Browser hydrates pinned <code>v41</code> JS matching <code>v41</code> HTML (0 extra RTT!). ${purge}`;
    }
  },
  exercises: [
    [
      "Why does **cached SSR HTML from `10:00`** crash in browsers after Reviews deploys **`v42` at `10:05`**?",
      "Which manifest did the browser read?",
      "Live vs pinned.",
      "The browser fetched live `manifest.json` (`v42`) to hydrate `v41` HTML! **Embed the resolved manifest SHAs directly inside the HTML** so server and client always match."
    ],
    [
      "Your HTML stays cached on the CDN for 24 hours. How long must old remote JS/CSS (`v41`) stay live on the CDN?",
      "What happens if you delete `v41` after 1 hour?",
      "Longer than HTML TTL.",
      "Deleted `v41` chunks return **`404`** for cached `v41` HTML! Keep old assets **`> maxHtmlCacheTTL + 72h`**."
    ],
    [
      "Why use **soft purge (`stale-while-revalidate`)** instead of hard-purging `Cache-Tag: remote:header`?",
      "How many PDPs share the Header?",
      "100% of them!",
      "Hard-purging wipes **every cached page at once**, causing a **thundering-herd origin meltdown**! Soft purge serves warm HTML while rebuilding calmly in the background."
    ]
  ],
  myths: [
    ["On client boot, fetch the latest `/manifest.json` to always get newest code.", "False — causes **hydration version-skew crashes** against cached SSR HTML! Always hydrate the **pinned SHAs embedded in HTML**."],
    ["Delete old remote JS chunks as soon as the new version deploys.", "False — cached HTML and open tabs still reference old SHAs! Retain **`> maxHtmlTTL + 72h`**."],
    ["Hard-purge all CDN HTML whenever any remote deploys.", "False — triggers **origin thundering herds**! Use **`Cache-Tag` soft purge (`SWR`)**."],
    ["Wait synchronously on SSR for all 4 remotes to finish before sending bytes.", "False — 1 slow remote ruins **TTFB for the whole page**! Stream via **`<Suspense>` + tight deadlines**."],
    ["Putting raw `JSON.stringify(data)` inside `<script>` is safe.", "False — `</script>` breaks out into **XSS**! Escape `<` as **`\\u003c`** (or use `type='application/json'`)."]
  ],
  mistakes: [
    "Mixing user-specific data (auth name, cart count) into shared CDN-cached SSR HTML.",
    "Not namespacing serialized hydration payloads (two remotes overwrite `window.__DATA__`).",
    "Ignoring Node SSR memory growth when importing new remote builds all day.",
    "Hard-coding one global `Cache-Tag` with hard invalidation."
  ],
  say: "With SSR and federated remotes, the number-one failure mode is version skew between server HTML and client hydration — for example, CDN serving cached v41 HTML while the browser fetches v42 from the live manifest and crashes hydration. To make that impossible, every SSR request resolves one immutable manifest snapshot and embeds those exact remote URLs inside a type='application/json' script tag in the HTML; the browser hydrates strictly from that pinned snapshot with zero extra round trip, and we retain old remote assets on the CDN longer than max HTML TTL plus 72 hours. I namespace serialized hydration data per remote and escape less-than characters to prevent XSS script breakouts. For TTFB, Tier-0 content flushes immediately while slower remotes stream behind Suspense with tight 500 to 800 ms server deadlines, degrading to skeletons on timeout. For caching, public HTML carries no user PII, uses Cache-Tags with soft purge and stale-while-revalidate to avoid origin thundering herds, and we bound cached remote versions in Node memory so frequent deploys don't leak heap.",
  follow: [
    "Where remotes are mostly independent read-heavy blocks and we deploy a shared header constantly, I also compare against Edge Side Includes or Worker-composed HTML fragments so a header deploy doesn't invalidate entire PDPs.",
    ["Why use **`type='application/json'`** for `__MFE_MANIFEST__`?", "Data blocks don't execute JS — safer under **strict CSP** (no `unsafe-inline` needed!) and cleanly parsed via `JSON.parse(el.textContent)`."],
    ["How do you prevent **Node SSR memory leaks** across 50 deploys/day?", "Keep an **LRU cap** of loaded remote versions in memory, use separate worker pools, or recycle SSR pods cleanly on rollout."],
    ["What if a **Tier-1 remote times out** during SSR at `600ms`?", "Stream a **sized skeleton fallback** so TTFB stays fast, and hydrate/fetch that remote **client-side** cleanly."],
    ["Why is **soft purge** safer than **hard purge** on `Cache-Tag`?", "Soft purge continues serving warm valid HTML via `stale-while-revalidate` while regenerating fresh pages gradually — **no origin stampede**."]
  ],
  check: [
    ["How do you guarantee the **browser hydrates the exact same remote version** SSR rendered?", "Embed the **resolved pinned manifest (`__MFE_MANIFEST__`)** inside the HTML response — don't fetch live `/manifest.json` on initial boot!"],
    ["How long must **old remote JS/CSS assets** stay on the CDN?", "Longer than **`maxHtmlCacheTTL + 72 hours`** (so cached HTML chunks never `404`!)."]
  ],
  quiz: [
    ["What escapes **`</script>` XSS breakouts** inside embedded JSON?", "Replacing `<` with **`\\u003c`** (and using `type='application/json'`)."],
    ["What protects **SSR TTFB** when 1 of 4 remotes hangs?", "Per-remote **server timeout (`500–800ms`)** + streaming **`<Suspense>`** fallback!"],
    ["Why shouldn't you **hard-purge `Cache-Tag: remote:header`** across 100k PDPs?", "Causes a **thundering-herd cache-miss spike** that crushes origins — use **soft purge (`SWR`)**!"],
    ["Why must **user-specific PII** never enter shared CDN-cached SSR HTML?", "The CDN would serve **User A's data to User B** (cache poisoning!)."]
  ],
  keys: [
    "**Pin manifest in HTML (`__MFE_MANIFEST__`)** — kills SSR/hydration skew + saves 1 RTT!",
    "**Asset retention `> maxHtmlTTL + 72h`** + **namespaced `<`-escaped JSON** (`type='application/json'`).",
    "**Protect TTFB:** parallel fetches + **`500–800ms` SSR deadlines** + **`<Suspense>` streaming**.",
    "**Smart caching:** zero PII in shared HTML, **`Cache-Tag` soft purge (`SWR`)**, bound Node SSR heap."
  ],
  moreKeys: [
    "Consider **Edge HTML fragments (ESI/Workers)** when a global header deploys constantly.",
    "Always test rolling deploys with cached HTML + newly flipped manifest in staging!"
  ],
  rule: "Always tape the exact remote version list inside the SSR HTML — never let the browser guess which version built the page.",
  portal: {
    good: [
      "Embed **pinned `__MFE_MANIFEST__`** inside HTML (`type='application/json'`), retain old assets **`> maxHtmlTTL + 72h`**, escape `<` as `\\u003c`.",
      "Stream `<Suspense>` with `500–800ms` deadlines, **`Cache-Tag` soft purge (`SWR`)**, zero PII in shared CDN HTML."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "ssr", "caching"],
      src: "const safeJson = obj => JSON.stringify(obj).replace(/</g, '\\\\u003c');\n// Browser reads embedded #__MFE_MANIFEST__ (exact SSR SHAs!)"
    }
  }
});
