registerGuide("cdn-cache-key", {
  id: "cdn-cache-key",
  track: "design",
  order: 4,
  level: "Easy",
  title: "What a CDN does, and how the cache key decides what gets shared",
  concepts: ["networking", "caching", "performance", "security"],
  goal: "You will understand **exactly how a CDN cuts latency & origin load** (edge PoPs, TLS termination, compression, origin shield), and **why the CDN Cache Key is the #1 lever behind BOTH cache hit ratio AND catastrophic cache-poisoning / PII-leak bugs** (query params like `utm_source`, `Vary` headers, cookies, locale/currency, and A/B test variants).",
  expects: "Essential Easy/Medium frontend system design question. Many candidates just say *'CDN puts files closer to users'*. Senior interviewers immediately ask: **'What happens when marketing adds `?utm_source=tiktok&fbclid=123`?'** or **'Why did French users see English — or User B see User A's cart?'** — ALL answered by the **Cache Key**.",
  ask: [
    "What does a CDN do besides caching static files closer to users?",
    "What goes into a CDN **cache key** — and why do **`?utm_source=` / `fbclid=`** wreck hit rate?",
    "How can a **too-narrow** cache key cause a **cross-user or wrong-locale leak**?",
    "What is **cache-key normalization** (and how do you handle **A/B tests** or **dark mode** safely at the edge)?"
  ],
  words: [
    ["CDN (Content Delivery Network)", "Global network of **edge servers (PoPs)** sitting close to users, serving cached HTML/assets/APIs in `~10–30 ms` while shielding your origin servers."],
    ["PoP (Point of Presence)", "Regional CDN data center (Mumbai, Frankfurt, Tokyo, Dallas) physically close to users — slashes TCP/TLS + download RTTs."],
    ["**Cache Key**", "The exact tuple a CDN hashes to look up a cached response — by default usually **`scheme + host + path + full query string`** (plus selected headers via `Vary`)."],
    ["Cache Hit Ratio (CHR)", "`hits / (hits + misses)` — healthy static assets hit **`> 95%`**; public pages/APIs target **`> 80%`**."],
    ["Marketing query-param explosion", "`?utm_source=...&fbclid=abc&gclid=xyz` — default CDN treats every unique ad-click ID as a **brand-new cache key**, crashing hit ratio from `95% → 5%`!"],
    ["Query-param allowlist / strip", "Stripping non-content params (`utm_*`, `fbclid`, `gclid`) from the **cache key** (and sorting remaining keys: `?a=1&b=2 === ?b=2&a=1`!)."],
    ["Too-broad key (collision / leak)", "Omitting **`locale`**, **`currency`**, or **`A/B variant`** from the cache key serves **German prices to US shoppers** — or worse, **Alice's cart to Bob** (**cache poisoning**)."],
    ["Origin Shield", "One regional intermediate cache layer between 200 edge PoPs and your origin DB — turns 200 simultaneous cold misses into **1 single origin request**."],
    ["Request coalescing (collapsing)", "If 1,000 users hit an expired hot key simultaneously, the edge sends **1** request to origin and shares the result with all 999 waiting (**prevents cache stampede**)."],
    ["Cache purge / Surrogate-Key", "Instant invalidation by URL or **tag (`Surrogate-Key: product-42`)** — clears every page showing product 42 in `< 1 second`!"],
    ["`Vary` header risk", "Adds a request header into the CDN cache key — **`Vary: Accept-Encoding`** good; **`Vary: Cookie` / `User-Agent`** kills hit rate."],
    ["Cache poisoning", "When an unkeyed input (cookie, header, A/B flag, user session) influences the response HTML — the CDN serves that customized/wrong response to **everyone else**."]
  ],
  like: [
    "A chain of neighborhood coffee shops sharing laminated recipe cards",
    "One picture explains PoPs, cache keys, `utm_*` explosions, AND cross-user leaks.",
    [
      ["Edge PoPs", "Local branches in every city so customers don't drive 5,000 km to the single HQ bakery (**origin**)."],
      ["Cache Key = label on the shelf box", "If the label includes every customer's random receipt number (**`?fbclid=99182`**), every customer gets a brand-new box (**0% hit rate**)."],
      ["Too short a label (missing `locale`!)", "Putting vegan and peanut muffins in **the exact same unlabeled box** — wrong customer gets the wrong muffin (**cache leak**)."]
    ]
  ],
  flow: [
    "User hits nearest **Edge PoP** (terminates TLS fast + HTTP/3)",
    "CDN builds **normalized Cache Key** (`host + path + sorted allowlisted params + locale/currency/variant`)",
    "**HIT?** Serve in **`~15 ms`** (0 origin load)",
    "**MISS?** **Request coalescing** -> **Origin Shield** -> 1 fetch to Origin.",
    "**Purge:** tag responses with **`Surrogate-Key` / `Cache-Tag`** for sub-second invalidation."
  ],
  who: ["edge PoPs", "cache key = share rule", "strip `utm_*`", "key `locale`/A-B", "Origin Shield"],
  read: "The **Cache Key** controls the exact trade-off between **hit rate** and **correctness**: **strip noise (`utm_*`, `fbclid`)** and sort params to maximize hits, **include every response-changing dimension** (`locale`, `currency`, `variant`), and **never cache auth cookies**.",
  explain: [
    "A **CDN** places hundreds of **edge PoPs** near users to slash DNS/TCP/TLS + asset round-trips, absorb DDoS/traffic spikes, compress Brotli/AVIF, and protect your origin via **request coalescing** + **Origin Shield**. Every request hits one critical decision: **what is the Cache Key?**",
    "By default, a CDN keys on `scheme + host + path + full query string`. Two opposite bugs break production sites constantly: **(1) Key too specific (hit rate collapses)** — ad-click trackers like `?utm_source=ig&fbclid=xyz123` create millions of unique cache keys for **identical HTML**, forcing every ad visitor to hit your origin. Fix: **allowlist only content-changing params** (`page`, `sort`, `category`) and **sort them alphabetically**. **(2) Key too broad (wrong content / security breach)** — if the server reads **`Accept-Language`**, **`currency` cookie**, or an **A/B variant cookie** *without* including it in the cache key, **French users get cached English HTML** — or far worse, **Alice's cart gets served to Bob.**",
    "Master the rule: **every single input that changes the response bytes MUST be inside the Cache Key (or moved to client/path)** — otherwise keep the endpoint **`private, no-store`**."
  ],
  steps: [
    [
      "List everything a modern CDN gives you",
      "Geo-distributed **edge PoPs**, fast **TLS termination + HTTP/3**, **Brotli/AVIF** compression, **DDoS/WAF** protection, **request coalescing** (stampede protection), and **Origin Shield**.",
      "It shows you know a CDN does more than store files: it also protects the origin and shortens the connection."
    ],
    [
      "Design the **normalized Cache Key** carefully",
      "Start with: `scheme + host + path + sortedAllowlistedQueryParams`. Explicitly **exclude tracking noise** (`utm_*`, `fbclid`, `gclid`, `ref`) from the cache key (while still forwarding them to analytics if needed).",
      "Every extra parameter in the key creates another copy of the same page, so fewer visitors find a stored one."
    ],
    [
      "Check the **golden correctness rule**: every varying input goes in the key.",
      "Does HTML change based on **country**, **locale**, **currency**, **device type (`mobile`/`desktop`)**, or **A/B experiment bucket**? Either put it in the **URL path** (`/en-IN/products/...`), include it explicitly in the **custom Cache Key**, OR mark the route **`private, no-store`**.",
      "If an input changes the page but is missing from the key, one visitor can receive a page made for someone else."
    ],
    [
      "Avoid high-cardinality `Vary` headers",
      "`Vary: Accept-Encoding` is great (only 2–3 buckets: gzip/br/none). **`Vary: User-Agent`** or **`Vary: Cookie`** blows cache cardinality into millions — **never** use them on public CDN responses.",
      "Each different header value gets its own copy. With millions of values, almost nobody gets a cache hit."
    ],
    [
      "Prevent cache stampedes with **Coalescing + Origin Shield + SWR**",
      "When a hot product page expires during a flash sale, **request coalescing** collapses 5,000 waiting visitors into **1** origin fetch; **Origin Shield** collapses 200 regional PoPs into **1** origin fetch; **`stale-while-revalidate`** prevents *any* user from waiting.",
      "Without this, thousands of visitors ask the origin for the same page at the same moment, and it can fall over."
    ],
    [
      "Plan instant invalidation with **`Surrogate-Key` / `Cache-Tag`**",
      "Tag `/products/iphone-16` and `/catalog/phones` with `Cache-Tag: product-16`. When price updates, purge **that single tag** across all edge PoPs in `< 1 s` instead of purging the entire site.",
      "You can then cache for a long time and still show a price change within seconds."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "Designing a safe CDN cache key",
      boxes: {
        req: ["Incoming request", 0, 1],
        norm: ["Normalize key", 1, 1],
        hit: ["Shared cache hit", 2, 0],
        miss: ["Origin render", 2, 2]
      },
      arrows: [["req", "norm"], ["norm", "hit"], ["norm", "miss"]],
      frames: [
        {
          caption: "Strip tracking params (`utm_*`, `fbclid`) and normalize query order so equivalent requests share one cache entry.",
          on: ["req", "norm"],
          hide: ["hit", "miss"]
        },
        {
          caption: "Include only dimensions that change the HTML bytes (path, locale, currency, device bucket) — never raw `User-Agent` or cookies.",
          on: ["norm"],
          hide: ["hit", "miss"]
        },
        {
          caption: "A lean, low-cardinality key turns fragmented misses into high CDN hit rates and protects origin CPUs.",
          on: ["norm", "hit"],
          hide: ["miss"]
        },
        {
          caption: "On a miss, coalesce concurrent requests for the same key so a traffic spike triggers one origin render instead of a stampede.",
          on: ["norm", "miss"]
        }
      ]
    },
    gives: "`> 90%` cache hit ratios, `~15 ms` global TTFB, origin protection during traffic spikes, and zero cross-locale / cross-user leaks.",
    not: "A CDN is **not** a magic privacy shield — one wrong `public` header on a personalized response serves **Customer A's data globally**."
  },
  tables: [
    {
      at: 3,
      title: "What belongs IN vs OUT of the CDN Cache Key?",
      head: ["Input", "Put in Cache Key?", "Why"],
      rows: [
        ["`path` (`/products/123`)", "**YES**", "Identifies the resource"],
        ["`?page=2&sort=price` (sorted)", "**YES**", "Changes returned list"],
        ["**`?utm_source=...&fbclid=...`**", "**NO (strip from key)**", "Identical page — ruins hit rate."],
        ["`locale` / `currency` (if HTML varies)", "**YES (best in URL path)**", "Stops wrong language/price leaks."],
        ["`Accept-Encoding` (`br` / `gzip`)", "**YES**", "Only 2–3 compressed variants"],
        ["**`User-Agent` / raw `Cookie`**", "**NO.**", "Millions of buckets -> ~0% hit rate."]
      ],
      note: "Golden rule: **if an input changes response bytes, it MUST be in the key (and low-cardinality).**"
    }
  ],
  more: {
    2: {
      how: "Compare raw URL keys vs normalized CDN cache keys across ad-click URLs:",
      lang: "js",
      code: "const ALLOW = new Set(['page', 'sort']);\nfunction cacheKey(urlStr) {\n  const u = new URL(urlStr);\n  const params = [...u.searchParams.entries()]\n    .filter(([k]) => ALLOW.has(k))\n    .sort(([a], [b]) => a.localeCompare(b));\n  return u.pathname + (params.length ? '?' + new URLSearchParams(params) : '');\n}\nconsole.log(cacheKey('https://shop.com/phones?sort=price&page=2&utm_source=ig&fbclid=aaa'));\nconsole.log(cacheKey('https://shop.com/phones?fbclid=zzz&page=2&sort=price&gclid=999'));",
      out: "/phones?page=2&sort=price\n/phones?page=2&sort=price",
      see: "Two totally different ad-click URLs collapse to **1 single identical CDN cache key** — jumping hit ratio from ~5% to **95%+**."
    }
  },
  staff: [
    "**Don't forget A/B experiment bucket cardinality.** 30 concurrent 50/50 experiments = **`2^30` (~1 billion)** cache keys if all buckets sit inside the SSR key. Assign non-SEO experiments client-side or group high-impact flags into a tiny bounded set / Edge middleware.",
    "**Inspect `Age` & `CF-Cache-Status` headers** during debugging — `DYNAMIC` / `BYPASS` / `MISS` immediately tells you whether a stray `Set-Cookie` header accidentally stopped the CDN from caching.",
    "**Watch `Set-Cookie` in origin responses:** most CDNs **refuse to cache** (or dangerously strip) any response containing `Set-Cookie` — never emit session cookies on public static/catalog responses.",
    "**Keep personalized bits out of cached HTML:** cache the public PDP shell globally at the CDN, and fetch the tiny private cart badge / greeting separately (client or edge fragment)."
  ],
  deeper: {
    titles: [
      "Why `2^30` A/B experiment combinations break CDN caching",
      "Cache stampedes: Request Coalescing + Origin Shield + SWR",
      "Using `Surrogate-Key` / `Cache-Tag` for sub-second purges",
      "How a stray `Set-Cookie` header silently kills CDN hit rate"
    ],
    next: ["http-caching-etag", "design-csr-ssr-ssg-isr", "same-origin-cors"]
  },
  practice: {
    title: "CDN Cache-Key audit (3 checks)",
    after: 1,
    points: [
      ["Strip tracking params", "Exclude `utm_*`, `fbclid`, `gclid`; sort allowlisted query params."],
      ["Verify varying inputs", "Every locale/currency/variant changing HTML MUST be in the key (best: URL path)."],
      ["Check `Set-Cookie` & `CF-Cache-Status`", "Public cached pages emit **0** session cookies and return `HIT`!"]
    ]
  },
  senior: {
    layers: {
      title: "CDN architecture & Cache Key invariants",
      head: ["Concern", "Solution"],
      rows: [
        ["Latency / Offload", "Edge PoPs (HTTP/3, TLS, Brotli, AVIF) + **Origin Shield**"],
        ["Stampede protection", "**Request coalescing** + `stale-while-revalidate`"],
        ["High hit ratio", "Allowlist & sort query params; strip **`utm_*` / `fbclid`**"],
        ["Zero cross-user leaks", "Key every varying input (**locale, currency**); **never** cache auth/PII."],
        ["Instant updates", "**`Cache-Tag` / `Surrogate-Key`** targeted purge (< 1 s)"]
      ],
      note: "**Key too specific** = `5%` hit ratio & melted origin. **Key too broad** = wrong locale / **P0 cross-user leak**."
    },
    groups: [
      [
        "Non-obvious failure mode",
        [
          ["Default full-query key on paid ads", "A single TikTok/Meta ad campaign appends unique `fbclid` per user — every single click becomes a **CDN MISS**, hammering origin during peak marketing spend."]
        ]
      ]
    ],
    measure: [
      "**KPIs:** CDN **Cache Hit Ratio** (`> 95%` static, `> 80%` public HTML), origin RPS during flash sale, TTFB by region, `0` cross-locale bugs."
    ],
    code: {
      lang: "js",
      src: "const hitRate = (hits, misses) => ((hits / (hits + misses)) * 100).toFixed(1) + '%';\nconsole.log('Before strip:', hitRate(50, 950), '| After strip:', hitRate(950, 50));",
      see: "`Before strip: 5.0% | After strip: 95.0%` — stripping `utm_*`/`fbclid` slashes origin load **19×**!"
    },
    add: "Senior/Staff engineers balance **key specificity vs safety**: **strip & sort query params (`utm_*`/`fbclid`)**, **key every varying dimension (`locale`/`currency`)**, call out **`2^30` A/B flag explosion**, explain **Origin Shield + coalescing + `Cache-Tag`**, and check **`Set-Cookie` / `CF-Cache-Status`**."
  },
  sources: [
    ["MDN: CDN (Content Delivery Network)", "https://developer.mozilla.org/en-US/docs/Glossary/CDN"],
    ["Cloudflare Docs: Cache Keys & Query String Normalization", "https://developers.cloudflare.com/cache/how-to/cache-keys/"],
    ["MDN: HTTP `Vary` Header", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary"]
  ],
  code: `# Example CDN edge normalization rule (Cloudflare / Fastly / CloudFront style)
# 1. Include only content-changing query params (SORTED!) -> ignore utm_*, fbclid, gclid
cache_key = scheme + host + pathname + sortedAllowlist(query, ['page', 'sort', 'category'])

# 2. Better than Vary: Accept-Language -> put locale & currency in URL path!
#    /en-IN/phones   vs   /de-DE/phones   (low cardinality, crystal clear, SEO-friendly!)

# 3. Tag responses for instant targeted invalidation
Cache-Tag: product-16, category-phones
Cache-Control: public, max-age=60, s-maxage=3600, stale-while-revalidate=600

# 4. Purge ONE product across all 200 PoPs in < 1 second:
# POST /cdn/purge  { "tags": ["product-16"] }`,
  walk: [
    "Stripping `utm_*`/`fbclid` and sorting allowlisted params collapses millions of ad-click URLs into **one shared cache entry**.",
    "Putting **`locale` / `currency` in the URL path** (`/en-IN/phones`) keeps cache keys tiny, SEO-clean, and impossible to leak across regions.",
    "`Cache-Tag` / `Surrogate-Key` lets a price change purge **every page showing `product-16`** in under 1 second without wiping the whole CDN.",
    "`s-maxage` + `stale-while-revalidate` + Origin Shield absorb massive flash-sale spikes calmly."
  ],
  blocks: {
    main: ["text", "CDN Cache Key normalization & Cache-Tag purge blueprint"],
    intro: "Compare the 3 classic CDN failure modes side-by-side:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "3 CDN bugs and their 1-line fixes",
        src: "Bug 1: ?fbclid=123 drops hit rate to 5%   -> Allowlist & sort query params\nBug 2: French user gets English HTML       -> Add locale to URL path / Cache Key\nBug 3: Flash sale stampedes expired key    -> Request coalescing + Origin Shield + SWR",
        notes: [
          "Always verify in prod with `curl -sI` inspecting **`Age`** and **`CF-Cache-Status`** (or `X-Cache`)."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "stripUtm", label: "Strip utm_* / fbclid from key? (1=yes, 0=no)", min: 0, max: 1, value: 1 },
      { id: "keyLocale", label: "Include locale in path/key? (1=yes, 0=missing)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.keyLocale) return "<b class='is-bad'>WRONG-CONTENT / LEAK BUG!</b> First visitor sets cache — French shoppers receive <b>English HTML</b> (or wrong currency)!";
      return v.stripUtm
        ? "<b class='is-good'>OPTIMAL (~95% hit rate):</b> Ad clicks share 1 entry; locales cleanly isolated!"
        : "<b class='is-warn'>LOW HIT RATE (~5%):</b> Every unique <code>?fbclid=</code> hits your origin server directly!";
    }
  },
  exercises: [
    [
      "Why did paid social ads melt the origin server?",
      "A TikTok ad launches to `/sale`. CDN hit rate drops from **`96%` to `4%`**, crashing the DB. Why?",
      "What does TikTok/Meta append to every link?",
      "Unique tracking params (`?utm_*`, `?ttclid=`, `?fbclid=`). Default CDN cache keys include the full query string — **strip non-content params from the Cache Key**."
    ],
    [
      "French users suddenly see German prices.",
      "Your SSR server picks currency using a cookie (`currency=EUR`), and you enabled `s-maxage=300`. What went wrong?",
      "Was `currency` in the Cache Key?",
      "**No.** First visitor poisoned the shared key for everyone. Put **locale/currency in the URL path** (`/de-DE/...`) or include it explicitly in the Cache Key."
    ],
    [
      "Explain `Origin Shield` in 1 sentence",
      "You have 200 CDN edge PoPs globally. One hot key expires. How does Origin Shield protect your origin?",
      "Single funnel layer.",
      "Funnel all 200 PoP misses through **one regional shield cache** so the origin receives **`1` request instead of `200`**."
    ]
  ],
  myths: [
    ["A CDN only serves static `.js` and `.png` files.", "Modern CDNs cache **HTML, public JSON APIs, images/AVIF, run Edge middleware**, and handle TLS/WAF/DDoS."],
    ["Query strings don't affect CDN caching.", "By default they DO — `?utm_source=x` and `?fbclid=y` split identical pages into **millions of cache misses**."],
    ["Including `Vary: Cookie` is a safe fix for personalized pages.", "Destroys cache hit rate completely (`~0%`) — either send **`private, no-store`** or split public shell from private API."],
    ["You must flush the **entire** CDN to update 1 product price.", "Use **`Cache-Tag` / `Surrogate-Key`** to purge only pages referencing that specific product."],
    ["Purging a CDN clears users' personal browser caches too.", "No — CDN purge clears **edge PoPs only**; browsers keep files until their `max-age` expires (why `index.html` uses `no-cache`!)."]
  ],
  mistakes: [
    "Leaving `utm_*`, `fbclid`, `gclid` inside the CDN Cache Key.",
    "Serving different languages/currencies/A-B HTML without adding them to the Cache Key.",
    "Emitting stray `Set-Cookie` headers on public cacheable pages.",
    "Purging the entire CDN instead of targeted `Cache-Tag` invalidation."
  ],
  say: "A CDN puts global edge PoPs close to users to cut TLS and download latency, handle compression and DDoS protection, and shield origins via request coalescing and Origin Shield. The single most important design lever is the Cache Key — the exact tuple determining whether two requests share one cached entry. If the key is too specific — for instance keeping tracking params like utm_source or fbclid, or unsorted query strings — hit ratio collapses from 95% to 5% during ad campaigns. If the key is too broad — omitting locale, currency or an A/B bucket that changes the HTML — users receive the wrong language or worse, another user's data. So I allowlist and sort content-changing query params, put locale/currency in the URL path, never emit Set-Cookie on public cached responses, use Cache-Tag for sub-second targeted purges, and verify with Age and CF-Cache-Status headers.",
  follow: [
    "One sneaky trap at scale is A/B experimentation: 30 concurrent binary flags create over a billion possible cache keys if keyed in SSR, so I isolate non-SEO experiments client-side or cap edge-keyed variants tightly.",
    ["Difference between **Request Coalescing** and **Origin Shield**?", "Request coalescing collapses concurrent misses **at one PoP** into 1 request; Origin Shield collapses misses **across all 200 global PoPs** into 1 origin fetch."],
    ["Why does a stray **`Set-Cookie`** header kill CDN caching?", "CDNs refuse to cache responses setting cookies by default to avoid accidentally serving User A's session cookie to User B."],
    ["Does purging a CDN clear a user's **browser** cache?", "No — only edge PoPs. That's why entrypoints use `no-cache` and bundles use content hashes."],
    ["How do you handle `?a=1&b=2` vs `?b=2&a=1`?", "Normalize the cache key by **sorting allowlisted query parameters** alphabetically."]
  ],
  check: [
    ["Why do `?utm_source=` and `?fbclid=` ruin CDN cache hit ratio?", "Default cache keys include the full query string, creating a unique cache miss for every tracking value."],
    ["What happens if a page varies HTML by `locale` cookie **without** putting `locale` in the cache key?", "Users get served the **wrong language/currency** cached by the first visitor."]
  ],
  quiz: [
    ["What sits between 200 global edge PoPs and your origin DB to turn 200 misses into 1?", "**Origin Shield**."],
    ["Which response header enables purging every page showing `product-16` in `< 1 s`?", "**`Cache-Tag` / `Surrogate-Key`**."],
    ["Why is putting `locale` in the URL path (`/en-IN/`) better than `Vary: Accept-Language`?", "Low cardinality, deterministic cache keys, better SEO, and easy sharing."],
    ["How many cache-key combinations do **30** concurrent 50/50 A/B flags create?", "**`2^30` (~1 billion)** — destroys CDN caching if all keyed at origin."]
  ],
  keys: [
    "CDN gives **edge PoPs, TLS/HTTP3, compression, Origin Shield & coalescing**.",
    "**Cache Key too specific** (`utm_*`, `fbclid`, unsorted params) -> **~5% hit rate**.",
    "**Cache Key too broad** (missing `locale`/`currency`/auth) -> **wrong content / P0 leak.**",
    "Use **URL path locales**, **`Cache-Tag`** targeted purges, and check **`Set-Cookie` / `Age`**."
  ],
  moreKeys: [
    "Purging the CDN clears **edge PoPs only** — never users' local browser caches.",
    "Don't key 30 concurrent A/B flags into SSR HTML (`2^30` explosion)."
  ],
  rule: "Strip noise to raise hits, key everything that changes the bytes, and never cache personal cookies.",
  portal: {
    good: [
      "Strip `utm_*`/`fbclid` + sort allowlisted query params (raise CHR); key every varying input (`locale` in path).",
      "Origin Shield + coalescing stop stampedes; `Cache-Tag` purges fast; watch stray `Set-Cookie`."
    ],
    code: {
      lang: "text",
      tags: ["networking", "caching", "performance"],
      src: "cache_key = host + path + sortedAllowlist(query, ['page', 'sort'])\nCache-Tag: product-16"
    }
  }
});
