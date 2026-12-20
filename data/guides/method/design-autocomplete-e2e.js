registerGuide("design-autocomplete-e2e", {
  id: "design-autocomplete-e2e",
  track: "method",
  order: 2,
  level: "Hard",
  title: "Design an autocomplete service end to end: client, API, ranking and caching",
  concepts: ["system-design", "performance", "caching", "accessibility"],
  goal: "You will be able to design an end-to-end autocomplete service covering all 4 layers — Client (debounce, `AbortController`, LRU cache, WAI-ARIA Combobox), API (normalized queries, cache headers), Backend Ranking (Top-K Prefix Trie vs search index, offline aggregation), and Multi-tier Caching (browser, CDN edge, Redis). The running example is product search at `shop.example/suggest`.",
  expects: "This is a system-design filter that bridges frontend craft and backend scale. A weak answer hits Postgres with `LIKE 'q%'` or mixes personalized history into a shared CDN cache. A strong candidate keeps `/suggest` public per `(locale, q)` while merging private recent searches client-side, adds client LRU + `AbortController` + ARIA Combobox, precomputes Top-K Trie snapshots offline, and ensures pressing Enter to search still works if Suggest fails.",
  ask: [
    "Clarify scope & sketch the end-to-end architecture for an autocomplete serving **10k QPS** at **`< 100 ms` p95**.",
    "How do the **client** layers cut requests and prevent out-of-order stale suggestions?",
    "Compare a **Prefix Trie (with precomputed Top-K)** vs **Search Engine / Inverted Index** for ranking & typos.",
    "Design the **multi-tier caching strategy** from keystroke to storage — and handle hot prefixes like `'a'` or `'ip'`."
  ],
  words: [
    ["p95 latency budget (`< 100 ms`)", "Typing feels instantaneous below ~100 ms — split across debounce (`150 ms`), network/CDN (`20 ms`), backend lookup (`15 ms`), and render (`10 ms`)."],
    ["Query normalization", "Trim whitespace, collapse duplicate spaces, lowercase, optionally Unicode-normalize (`NFKC`) — massively boosts **cache hit rate**."],
    ["Client LRU cache (`Map`)", "Caches normalized `prefix → results[]` with short TTL (e.g. 60 s) so pressing **Backspace** returns instantly with **0 network requests**."],
    ["Request coalescing / abort", "`AbortController` cancels stale in-flight fetches on every new keystroke, eliminating race conditions and server waste."],
    ["Prefix Trie + Top-K", "Tree keyed character-by-character where each node **precomputes its top K (e.g. 10) ranked suggestions** — **`O(prefixLength)`** instant reads."],
    ["Inverted / Edge-ngram Index", "Search engine approach (Typesense/Elasticsearch/OpenSearch) handling **fuzzy typos, mid-word matches, synonyms, and category filters** cleanly."],
    ["Ranking signals", "Popularity/CTR (historical query volume), freshness/trending boost, locale/language, user personalization, and business/safety filtering (blocklists)."],
    ["Offline batch aggregation", "Log search queries asynchronously (Kafka → Spark/Flink hourly/daily) to rebuild **Trie snapshots / popularity scores** — **never** update Trie weights synchronously per keystroke."],
    ["Multi-tier caching", "**Client LRU** → **HTTP `Cache-Control` / CDN edge** (`'a'`, `'i'`, `'ip'` served from edge) → **Redis** → **Trie / Search index**."],
    ["Hot-prefix protection", "Short 1–2 char prefixes (`'a'`, `'s'`, `'i'`) receive **massive QPS** — cache aggressively at CDN edge (same public response for all users in a locale)."],
    ["WAI-ARIA Combobox", "`role='combobox'`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role='listbox'`/`'option'`, live-region count announcement, IME `isComposing` safety."],
    ["Zero-query / trending", "Showing recent searches (local) + trending popular queries (CDN-cached) the instant the user focuses an empty input."],
    ["DAU (Daily Active Users)", "Number of unique users visiting the product each day — used to estimate peak query volume."],
    ["PII (Personally Identifiable Information)", "Private user data like emails, phone numbers, or addresses that must never leak into shared caches or global suggestions."],
    ["JSX (JavaScript XML)", "React's syntax extension that escapes highlighted suggestion text safely, avoiding `innerHTML` XSS."]
  ],
  like: [
    "A quick bookstore clerk standing right next to a sorted card wall",
    "One picture connects the browser, CDN, Trie, and batch log pipeline.",
    [
      ["Client LRU cache (sticky note)", "If you just typed `'iph'` and hit Backspace back to `'ip'`, the clerk reads the sticky note — **0 ms, 0 phone call.**"],
      ["CDN edge (popular front shelf)", "Top 1,000 common prefixes like `'i'`, `'ip'`, `'ph'` sit pre-printed at the front door for everyone in that country."],
      ["Prefix Trie w/ Top-K (pre-sorted drawer)", "Instead of scanning 10M books per letter, drawer `'iph'` already holds the **pre-ranked Top 10**."],
      ["Nightly aggregation (restocking)", "Sales receipts are counted **in the back room overnight**, updating the Top-10 drawers without blocking daytime shoppers."]
    ]
  ],
  flow: [
    "**User types** (IME safe) -> normalize (`'  iPh  '` -> `'iph'`) -> **check client LRU** (hit = `0 ms`)",,
    "Debounce (`150 ms`) -> **abort previous** `AbortController` -> `GET /v1/suggest?q=iph&locale=en-IN`",
    "**CDN Edge cache** (hot 1–2 char prefixes cached long `Cache-Control: s-maxage=300`)",
    "**API + Redis -> Prefix Trie (Top-K)** / Search Index (typos + blocklist + locale rank)",
    "**Async log pipeline** (sampled) -> periodic offline job refreshes Top-K Trie snapshots."
  ],
  who: ["Client LRU", "CDN hot prefixes", "Trie + Top-K", "offline ranking", "ARIA Combobox"],
  read: "Keep **hot prefixes fast with 3-tier caching** (Client LRU → CDN → Redis), make lookups **`O(L)` via precomputed Top-K Trie** (plus search index for typos), **rebuild rankings offline**, and guard **races + IME + Combobox a11y**.",
  explain: [
    "Start by scoping with concrete numbers for `shop.example/suggest`: 10M DAU, 10k peak QPS, max 10 suggestions, `< 100 ms` server+network p95, multi-locale, typo tolerance for long queries, keyboard and screen-reader accessible, and zero PII leaked in shared caches.",
    "**Client layer:** keep typing lag-free (urgent `<input>`), ignore `e.nativeEvent.isComposing`, normalize query (`trim + lowercase + collapse spaces`), check an in-memory LRU cache (`max ~100, TTL 60s`) so Backspace is instant (`0 ms`), debounce (`150–200 ms`), cancel obsolete fetches via `AbortController`, render bold match highlights safely with React JSX (zero `innerHTML`), and follow WAI-ARIA Combobox (`aria-activedescendant`).",
    "**Backend & Caching layer:** **never** write `SELECT ... LIKE 'ip%' ORDER BY popularity` directly on a production DB at 10k QPS — it melts. Instead, **pre-aggregate popularity/CTR asynchronously** (sampled query logs → hourly/daily batch job → immutable Trie/index snapshot). For **pure prefix speed**, a **Trie storing Top-K (10) suggestions at every node** gives **`O(prefixLength)`** reads. For **typos, synonyms, and personalized facets**, pair with an **inverted / edge-ngram index** (Elasticsearch/Typesense). Cache **non-personalized** prefixes aggressively at **CDN edge** (especially hot 1–2 char prefixes like `'a'`, `'i'`, `'ip'`) — **separating** public CDN suggestions from tiny private recent-searches merged client-side so CDN cache keys never poison across users."
  ],
  steps: [
    [
      "Clarify scope, latency SLA & personalization split",
      "Key question: **are suggestions public/global per locale, or personalized per user?** Keeping the shared API response **public per `(locale, normalizedQuery)`** lets CDN serve 80%+ of traffic — merge private *recent searches* **on the client**.",
      "Single best architectural insight in the whole interview."
    ],
    [
      "Design the Client (input, LRU, debounce, abort, highlight)",
      "1. Normalize query (`trim`, collapse spaces, lowercase). 2. Check **client LRU** (`max 100`, TTL `60s`) — Backspace is `0 ms`. 3. Debounce `150 ms` (respect **`isComposing`**). 4. Cancel prior call via **`AbortController`**. 5. Render safe JSX highlight (`<mark>` / `<b>`, never `innerHTML`).",
      "Most of the speed people feel comes from requests that are never sent."
    ],
    [
      "Design the API contract & cache headers",
      "`GET /v1/suggest?q=iph&locale=en-IN&limit=8` → `{ query, suggestions: [{ id, text, category, icon }], ttlMs }`.",
      "Send **`Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600`** for public normalized prefixes + **no auth cookies** so CDN caches cleanly."
    ],
    [
      "Design Backend Lookup & Ranking (Trie Top-K + Typos)",
      "**Exact prefix (ultra-fast):** sharded **Prefix Trie** where each node precomputes **Top-K (`10`)** ranked suggestions → **`O(L)`** lookup (zero subtree DFS at request time).",
      "**Typos & multi-word:** fall back (or blend) with an **edge-ngram / fuzzy search index** (Typesense/Elasticsearch). Rank by **log-popularity + CTR + recency/trending + locale**, filtering profanity/legal blocklists."
    ],
    [
      "Design the Asynchronous Data-Collection & Rebuild Pipeline",
      "**Never** mutate Trie weights synchronously on every search keystroke. Emit **sampled analytics events** (final submitted query + clicked suggestion) → Kafka/stream → batch job computes decayed counts (trending) → builds new **immutable Trie snapshot** → atomic blue/green swap across read replicas.",
      "Reading must stay fast, so counting and rebuilding happen somewhere else."
    ],
    [
      "Close with Accessibility, Failure Degradation & Observability",
      "A11y: **WAI-ARIA Combobox (`aria-activedescendant`)** + polite `aria-live` count (*'8 suggestions available'*). Failures: keep **stale previous suggestions** or fall back to empty cleanly (typing & pressing `Enter` to full search MUST **always work even if Suggest is down**). Metrics: p95 latency, cache hit rate (client/CDN/Redis), zero-result rate, **CTR on suggestion #1–#3**, abort rate.",
      "Suggestions are a help. If they fail, people must still be able to type and search."
    ]
  ],
  detail: {
    gives: "Sub-100 ms global autocomplete surviving 10k+ QPS spikes, hot prefixes, network blips, Backspace bounces, typos, and screen readers.",
    not: "Don't tie **search submission** to autocomplete availability — if Suggest returns `503` or times out, hitting `Enter` must still navigate to full search results."
  },
  tables: [
    {
      at: 4,
      title: "Prefix Trie (Top-K) vs Inverted / Edge-ngram Search Index",
      head: ["Trait", "Prefix Trie (precomputed Top-K)", "Search Index (ES / Typesense)"],
      rows: [
        ["Lookup speed", "**`O(L)` ultra-fast (~1–5 ms)**", "Fast (~10–30 ms)"],
        ["Typo tolerance", "Hard (needs edit-distance search)", "**Native fuzzy matching**"],
        ["Mid-word / token reorder", "No (`'pro iphone'` misses `'iphone pro'`)", "**Yes.**"],
        ["Category/facet filtering", "Static per shard", "**Flexible**"],
        ["Update style", "Immutable snapshot swap (hourly/daily)", "Near-real-time indexing"]
      ],
      note: "Real-world systems often use **both**: CDN/Trie for instant hot prefixes + Search Index for long-tail/fuzzy queries."
    },
    {
      at: 5,
      title: "Multi-tier caching & hit rates",
      head: ["Tier", "Key", "TTL", "Solves"],
      rows: [
        ["**1. Client LRU (`Map`)**", "`normalizedQuery`", "`60 s`", "Backspace / repeat typing (`0 ms`!)"],
        ["**2. CDN Edge**", "`(locale, q)` (no cookies)", "`5–15 min` (+ SWR)", "Hot prefixes (`'a'`, `'i'`, `'ip'`)"],
        ["**3. Redis / Read-through**", "`(locale, q)`", "`5–30 min`", "Warm long-tail across API pods"],
        ["**4. Trie / Index**", "In-memory / sharded", "Snapshot swap", "Cold misses in `< 15 ms`"]
      ],
      note: "**Strip personalization from the shared CDN response** — merge private *recent searches* client-side."
    }
  ],
  more: {
    3: {
      how: "Verify query normalization boosts cache hit rate dramatically across messy user typing:",
      lang: "js",
      code: "const normalize = (q) => q.normalize('NFKC').trim().toLowerCase().replace(/\\s+/g, ' ');\nconst inputs = ['  iPhone  16 ', 'iphone 16', 'IPHONE   16'];\nconsole.log('Normalized:', inputs.map(normalize));\nconsole.log('Unique cache keys:', new Set(inputs.map(normalize)).size);",
      out: "Normalized: [ 'iphone 16', 'iphone 16', 'iphone 16' ]\nUnique cache keys: 1",
      see: "Three messy queries collapse into **1 cache key** — massive CDN & Redis hit-rate boost."
    }
  },
  staff: [
    "**Trade-off: public CDN caching vs personalization.** On `shop.example/suggest`, mixing `userId` or cookies into `/v1/suggest` destroys CDN hit rate on hot prefixes (`'a'`, `'i'`, `'ip'`) or risks leaking User A's history to User B. Serve a public locale-scoped payload from CDN and merge private recent searches client-side.",
    "**Cost trade-off: never log every keystroke synchronously.** Emit sampled final queries and clicked suggestions asynchronously; otherwise junk prefixes (`'i'`, `'ip'`, `'iph'`) inflate ingestion costs 10×.",
    "**Failure mode: slow moderation takedowns.** Filter offensive, legal, and PII suggestions during snapshot builds and backstop with a tiny runtime denylist that blocks bad strings in seconds without waiting for the next hourly Trie build.",
    "**Stale-while-revalidate:** `Cache-Control: public, s-maxage=300, stale-while-revalidate=600` serves hot prefixes in under 10 ms while refreshing trending terms quietly in the background."
  ],
  deeper: {
    titles: [
      "Merging private recent searches client-side to keep CDN public",
      "Why Top-K precomputation turns Trie reads into `O(L)`",
      "Runtime emergency denylist for instant safety takedowns",
      "Graceful degradation when the Suggest service goes down"
    ],
    next: ["design-method", "lru-cache", "command-palette-cmd-k"]
  },
  practice: {
    title: "End-to-end checklist (all 4 layers)",
    after: 1,
    points: [
      ["Client", "Normalize + LRU + debounce (`150 ms`) + `AbortController` + safe JSX highlight + Combobox."],
      ["CDN / Cache", "Public `(locale, q)` key w/ `s-maxage` + SWR; merge recent searches client-side."],
      ["Backend / Rank", "Precomputed Top-K Trie (exact) + Search Index (typos) + offline batch snapshots + denylist."]
    ]
  },
  senior: {
    layers: {
      title: "Autocomplete E2E architecture summary",
      head: ["Layer", "Key design decision"],
      rows: [
        ["**Client UI**", "Urgent `<input>`, normalize, LRU (`60s`), debounce (`150ms`), `AbortController`, JSX `<mark>`, ARIA Combobox"],
        ["**CDN Edge**", "`public, s-maxage=300, stale-while-revalidate=600` on `(locale, q)` — **NO cookies/PII.**"],
        ["**Backend**", "Sharded **Prefix Trie (Top-K)** (`O(L)`) + fuzzy Search Index for typos/multi-word"],
        ["**Data Pipeline**", "Async sampled logs → batch decayed popularity → **atomic snapshot swap** + live denylist"],
        ["**Resilience**", "Suggest timeout/503 fails silently; hitting `Enter` for full search **always works**"]
      ],
      note: "Do NOT mutate Trie rankings synchronously per keystroke — immutable snapshots scale cleanly and rollback in seconds."
    },
    groups: [
      [
        "Non-obvious safety / privacy win",
        [
          ["Keep personal history OUT of global Trie", "Never feed raw private queries (emails, phone numbers, medical IDs) directly into global public suggestions without k-anonymity thresholds + PII scrubbing."]
        ]
      ]
    ],
    measure: [
      "**KPIs:** p95 end-to-end latency `< 100 ms`, client+CDN cache hit rate (`> 75%`), suggestion **CTR**, zero-result rate, abort rate."
    ],
    code: {
      lang: "js",
      src: "const prefixLen = 3, topK = 10;\nconsole.log('Trie lookup time: O(prefixLen) =', prefixLen, 'steps -> returns precomputed', topK, 'hits!');",
      see: "`Trie lookup time: O(prefixLen) = 3 steps -> returns precomputed 10 hits` — zero DFS at request time."
    },
    add: "Senior/Staff engineers connect **all 4 layers cleanly**: **client** (LRU, abort, Combobox, safe highlight), **public CDN caching** (splitting private recents client-side), **Top-K Trie + fuzzy index**, **async offline snapshots + k-anonymity PII scrubbing + live denylist**, and **graceful degradation**."
  },
  sources: [
    ["W3C WAI-ARIA APG: Combobox Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/"],
    ["MDN: HTTP `Cache-Control` (`s-maxage`, `stale-while-revalidate`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `// Client autocomplete data-flow controller (normalise + LRU + debounce + abort!)
class AutocompleteClient {
  constructor(fetchFn, { debounceMs = 150, maxCache = 100, ttlMs = 60_000 } = {}) {
    this.fetchFn = fetchFn;
    this.debounceMs = debounceMs;
    this.maxCache = maxCache;
    this.ttlMs = ttlMs;
    this.cache = new Map(); // key -> { items, expiresAt }
    this.timer = null;
    this.ac = null;
  }

  normalize(raw) {
    return raw.normalize('NFKC').trim().toLowerCase().replace(/\\s+/g, ' ');
  }

  getCached(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) { this.cache.delete(key); return null; }
    // Refresh LRU order
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.items;
  }

  setCached(key, items) {
    this.cache.delete(key);
    this.cache.set(key, { items, expiresAt: Date.now() + this.ttlMs });
    if (this.cache.size > this.maxCache) {
      this.cache.delete(this.cache.keys().next().value);
    }
  }

  query(raw, onResults, onError) {
    clearTimeout(this.timer);
    this.ac?.abort(); // cancel stale in-flight request immediately!

    const key = this.normalize(raw);
    if (!key) { onResults([], { source: 'empty' }); return; }

    // 1. Instant 0ms client LRU hit (Backspace feels instantaneous!)
    const cached = this.getCached(key);
    if (cached) { onResults(cached, { source: 'cache' }); return; }

    // 2. Debounce network call + cancelable fetch
    this.timer = setTimeout(async () => {
      const ac = new AbortController();
      this.ac = ac;
      try {
        const items = await this.fetchFn(key, ac.signal);
        if (ac.signal.aborted) return;
        this.setCached(key, items);
        onResults(items, { source: 'network' });
      } catch (err) {
        if (err.name === 'AbortError' || ac.signal.aborted) return;
        onError?.(err); // degrade gracefully — never break Enter search!
      }
    }, this.debounceMs);
  }

  destroy() {
    clearTimeout(this.timer);
    this.ac?.abort();
  }
}`,
  walk: [
    "`normalize()` applies `NFKC`, trims, lowercases, and collapses spaces — maximizing hit rate across **Client LRU, CDN, and Redis**.",
    "Client LRU hit returns **synchronously in `0 ms`** without waiting for debounce (making **Backspace** feel razor-sharp).",
    "`this.ac?.abort()` cancels any slower previous request immediately — zero stale suggestion overwrites.",
    "`destroy()` cleans up pending timers and fetches on component unmount (zero leaks)."
  ],
  blocks: {
    main: ["javascript", "Client Autocomplete controller (normalize, LRU, debounce, abort)"],
    intro: "Pair with this cache-friendly public API contract + response header:",
    blocks: [
      "main",
      {
        lang: "http",
        title: "CDN-cacheable public suggestion API response",
        src: "GET /v1/suggest?q=iphone%2016&locale=en-IN&limit=8\n\nHTTP/1.1 200 OK\nCache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600\nContent-Type: application/json\n{ \"query\": \"iphone 16\", \"suggestions\": [{ \"id\": \"1\", \"text\": \"iphone 16 pro\" }] }",
        notes: [
          "**No cookies / PII** in this endpoint — merge the user's private recent searches **client-side**."
        ]
      }
    ]
  },
  demo: {
    read: "Before moving the tier slider, predict the latency difference between a Backspace hit in the client LRU and a cold Top-K Trie miss on `shop.example/suggest`.",
    controls: [
      { id: "hitTier", label: "Resolved at tier (0=Client LRU, 1=CDN Edge, 2=Redis, 3=Trie/Index)", min: 0, max: 3, value: 1 }
    ],
    run: v => {
      const tiers = [
        "<b>Tier 1 — Client LRU (<code>Map</code>):</b> <b>~0 ms</b> (0 network calls — Backspace instant)",
        "<b>Tier 2 — CDN Edge:</b> <b>~15–30 ms</b> (serves hot prefixes like <code>'a'</code>, <code>'ip'</code> for millions)",
        "<b>Tier 3 — Redis:</b> <b>~35–55 ms</b> (warm long-tail shared across API pods)",
        "<b>Tier 4 — Top-K Trie / Search Index:</b> <b>~55–90 ms</b> (cold miss, still under 100 ms budget)"
      ];
      return tiers[v.hitTier];
    }
  },
  exercises: [
    [
      "Why keep personalization OUT of the CDN-cached endpoint?",
      "A dev adds `Authorization: Bearer ...` and mixes the user's recent searches directly into `GET /v1/suggest?q=ip`. What breaks?",
      "CDN hit rate & privacy.",
      "Either CDN **refuses to cache** (destroying hit rate on hot `'ip'`) OR worse, **leaks User A's search history to User B**. Keep `/suggest` public per `(locale, q)` and merge recent searches **client-side**."
    ],
    [
      "Why store **Top-K** suggestions on every Trie node?",
      "What happens on prefix `'a'` (500,000 child leaves) if a Trie does **not** precompute Top-K?",
      "DFS cost at request time.",
      "Every `'a'` keystroke would have to **traverse 500,000 nodes** and sort them. Precomputing Top-10 per node makes `'a'` **`O(1)`**."
    ],
    [
      "How do you pull down a bad/offensive suggestion *immediately*?",
      "Legal flags a harmful suggestion while your Trie snapshot job runs hourly. Waiting 59 minutes is unacceptable — solution?",
      "Two-layer filtering.",
      "Maintain a tiny fast **runtime denylist** checked right before returning suggestions (takes effect in seconds), AND remove it from the next batch snapshot."
    ]
  ],
  myths: [
    ["`SELECT ... LIKE 'q%' ORDER BY count DESC` on Postgres scales for autocomplete.", "Melts immediately under 10k QPS — use **CDN + Redis + precomputed Top-K Trie / Search Index**."],
    ["Update Trie popularity weights synchronously on every keystroke.", "Huge write contention & slow locks — aggregate **sampled logs offline** and swap immutable snapshots."],
    ["Only cache on the client — servers don't need CDN caching.", "Short hot prefixes (`'a'`, `'i'`, `'ip'`) are identical across millions of users — **CDN absorbs 70–85%** of QPS."],
    ["If the Suggest API goes down, search should block users with an error screen.", "Typing + pressing `Enter` to full search MUST **always keep working** (graceful degradation)."],
    ["Raw `innerHTML` highlighting of suggestions is safe since they come from our DB.", "Still an **XSS sink** if poisoned/logged queries leak through — always render safe **React JSX `<mark>`**."]
  ],
  mistakes: [
    "Mixing user cookies/personalization into a shared CDN-cacheable `/suggest` endpoint.",
    "Forgetting query normalization (`trim`, lowercase, collapse spaces, `NFKC`).",
    "Not storing Top-K at each Trie node (slow DFS on 1-char prefixes).",
    "Forgetting k-anonymity/PII scrubbing when feeding user queries into global suggestions."
  ],
  say: "For `shop.example/suggest`, I design four layers under a 100 ms budget. On the client: normalize queries, hit a TTL LRU cache for 0 ms Backspace, debounce 150 ms respecting `isComposing`, cancel stale calls with `AbortController`, highlight via JSX, and implement WAI-ARIA Combobox. I keep `/v1/suggest` public per `(locale, q)` — merging private recent searches client-side — so CDNs absorb hot prefixes with `s-maxage` and `stale-while-revalidate`. Behind it, I swap immutable Top-K Trie snapshots built offline from sampled logs (paired with a fuzzy index for typos), enforce k-anonymity and a runtime denylist, and ensure Enter still runs full search if Suggest fails.",
  follow: [
    "Key metrics I monitor after launch are p95 latency across every tier, client and CDN cache hit rate, suggestion CTR on slots 1 to 3, zero-result rate, abort rate, and denylist hits.",
    ["Why split private recent searches from the public `/suggest` response?", "So the CDN edge can safely cache hot prefixes across millions of users without losing hit rate or leaking User A's history to User B."],
    ["When do you pair a **Trie** with an **inverted / edge-ngram search index**?", "Trie gives unbeatable `O(L)` speed for exact prefixes; a search index (ES/Typesense) handles **typos, reordered tokens, synonyms, and category filters**."],
    ["How do you prevent private PII from leaking into global suggestions?", "Apply PII scrubbing + **k-anonymity thresholds** (only suggest queries typed by ≥ N distinct users) during batch aggregation."],
    ["Why use `stale-while-revalidate` on CDN headers?", "Serves hot prefixes instantly from edge cache while refreshing trending popularity asynchronously in the background."]
  ],
  check: [
    ["What breaks if `shop.example/suggest` includes `Authorization` cookies and personal recent searches in its CDN-cached response?", "Either the CDN bypasses cache and collapses under hot prefixes like `'a'`/`'ip'`, or worse, it leaks User A's private search history to User B."],
    ["Why does a Trie without precomputed Top-K slow down badly on 1-character prefixes?", "Every `'a'` keystroke would traverse and sort hundreds of thousands of descendant nodes at request time instead of returning a pre-ranked `O(1)` list."]
  ],
  quiz: [
    ["How would you remove a harmful suggestion from `shop.example/suggest` immediately if Trie snapshots only rebuild hourly?", "Check a small fast runtime denylist right before returning suggestions, and also scrub it from the next offline batch snapshot."],
    ["Why should you avoid mutating Trie popularity weights synchronously on every keystroke?", "Write contention locks hot nodes at high QPS; aggregate sampled final queries offline and atomically swap immutable snapshots."],
    ["When should you choose an inverted search index over a Prefix Trie?", "When users need typo tolerance, reordered multi-word matches (`'pro iphone'`), synonyms, or category facet filtering."],
    ["What must happen in the UI if `/v1/suggest` times out or returns `503`?", "Degrade quietly or keep stale suggestions while ensuring typing and pressing `Enter` to full search still works."]
  ],
  keys: [
    "**Client:** normalize, **0 ms LRU** (Backspace), debounce `150ms`, **`AbortController`**, JSX `<mark>`, **Combobox**.",
    "**CDN:** keep `/suggest` **public per `(locale, q)`** (`s-maxage` + SWR); merge private recents **client-side**.",
    "**Backend:** **Top-K Trie** (`O(L)`) + fuzzy Search Index; rebuild ranking **offline** via immutable snapshots.",
    "**Safety:** **k-anonymity / PII scrub**, **runtime denylist**, graceful fallback (Enter always searches)."
  ],
  moreKeys: [
    "Track p95 latency, cache hit rate (client/CDN/Redis), CTR, zero-result rate & abort rate.",
    "Never log raw un-sampled keystrokes synchronously on the hot path."
  ],
  rule: "Cache public prefixes aggressively at the edge, precompute Top-K offline, abort stale reads, and keep Enter working.",
  portal: {
    good: [
      "Client LRU (`0ms` Backspace) + debounce + `AbortController` + Combobox + public CDN `(locale, q)`.",
      "Precomputed **Top-K Trie (`O(L)`)** + fuzzy index; offline snapshots, PII scrub & runtime denylist."
    ],
    code: {
      lang: "http",
      tags: ["system-design", "performance", "caching"],
      src: "GET /v1/suggest?q=iphone&locale=en-IN\nCache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600"
    }
  }
});
