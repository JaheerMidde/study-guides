registerGuide("http-caching-etag", {
  id: "http-caching-etag",
  track: "design",
  order: 3,
  level: "Easy",
  title: "HTTP caching: Cache-Control, ETag and content-hashed assets",
  concepts: ["networking", "caching", "performance", "http"],
  goal: "You will be able to **configure bulletproof HTTP caching** for every asset type — **`index.html` (`no-cache` + `ETag`!)**, **content-hashed JS/CSS (`max-age=31536000, immutable`!)**, **API JSON (`private` / `s-maxage` / `stale-while-revalidate`)**, and **knowing the HUGE difference between `no-cache` and `no-store`**.",
  expects: "Top-5 Easy/Medium frontend networking question. Almost everyone gets **`no-cache` vs `no-store` backwards** (`no-cache` DOES cache — it just **revalidates** with `ETag` → `304 Not Modified`!). Nail that distinction + the **HTML/hashed-bundle combo** and you shine instantly.",
  ask: [
    "What is the exact difference between **`Cache-Control: no-cache`** and **`no-store`**?",
    "How should you cache **`index.html`** vs **`main.a8f31c.js`** so deploys go live **immediately** AND assets load in **`0 ms`**?",
    "Walk through how **`ETag`** + **`If-None-Match`** → **`304 Not Modified`** works.",
    "What do **`max-age`**, **`s-maxage`**, **`private`**, and **`stale-while-revalidate`** control?"
  ],
  words: [
    ["`Cache-Control`", "Primary HTTP header controlling **who** may cache (`public`/`private`), **for how long** (`max-age`/`s-maxage`), and **when to revalidate**."],
    ["**`no-cache`** (misleading name)", "**DOES store the response**, **MUST revalidate** with the server (via `ETag`/`If-None-Match`) before reusing — often returns tiny **`304`**."],
    ["**`no-store`**", "**Never store anywhere** (browser disk, RAM cache, or CDN) — required for sensitive banking/PII/personalized secrets."],
    ["`immutable`", "Promises the browser: *'this URL's bytes will NEVER change — don't even revalidate on F5 refresh'* (ONLY safe on **content-hashed** URLs)."],
    ["Content-hashed asset", "Filename containing a hash of its contents (`app.a8f31c9.js`) — changing 1 character produces a **brand-new URL**, giving instant cache busting."],
    ["`ETag` (Entity Tag)", "Server-issued version/hash fingerprint for a resource (e.g. `ETag: \"v42\"`)."],
    ["`If-None-Match` → **`304 Not Modified`**", "Conditional request header: if the server's current `ETag` still matches, it returns **`304` with empty body** (saves 99% bandwidth)."],
    ["`max-age` vs **`s-maxage`**", "`max-age` applies to **browsers + CDNs**; **`s-maxage`** overrides it **for shared caches (CDNs) only**."],
    ["`private` vs `public`", "**`private`**: browser only (never CDN). **`public`**: safe for shared CDNs/proxies too."],
    ["`stale-while-revalidate` (SWR)", "Serves a slightly expired response **instantly (`0 ms`)** while quietly fetching a fresh copy in the background."],
    ["`Vary` header", "Tells caches to key separately on a request header (e.g. `Vary: Accept-Encoding` or `Accept-Language`) — **careful: `Vary: User-Agent` destroys hit rate.**"],
    ["`Last-Modified` / `If-Modified-Since`", "Older timestamp-based twin of `ETag` — coarser (1-second resolution) and sensitive to clock drift."]
  ],
  like: [
    "Laminated restaurant menu vs today's chalkboard specials",
    "You will NEVER mix up `no-cache` and `no-store` again.",
    [
      ["`main.a8f31c.js` (`immutable`)", "A **printed book with edition number in the title** — never ask if Edition #a8f31c changed; keep it forever."],
      ["`index.html` (`no-cache` + `ETag`)", "Asking the waiter *'is menu v42 still current?'* — if yes, they nod (**`304`**, zero reprint), if no, they hand you the new menu."],
      ["Bank balance (`no-store`)", "Whispered confidential info — **never write it down on paper anywhere.**"]
    ]
  ],
  flow: [
    "**`index.html`** -> **`no-cache`** + **`ETag`** (revalidates on every visit -> **`304`** or instant new deploy)",
    "**`app.a8f31c.js` / `.css` / fonts** -> **`public, max-age=31536000, immutable`** (cached **1 year**, 0 requests)",
    "**Public catalog API** -> **`public, max-age=60, s-maxage=300, stale-while-revalidate=600`**",
    "**Auth / `/cart` / `/account`** -> **`private, no-store`** (NEVER stored at CDN or disk)",
    "Keep **old hashed assets on CDN** 24–72 h so open tabs never hit `404`!"
  ],
  who: ["`no-cache` ≠ `no-store`", "HTML revalidates", "hashes = 1 yr.", "`ETag` → `304`", "`s-maxage` = CDN"],
  read: "Cache **content-hashed bundles forever** (`immutable`), **revalidate `index.html`** (`no-cache` + `ETag` → `304`), and keep **private/PII strictly `private, no-store`**.",
  explain: [
    "The #1 myth in HTTP caching is assuming **`no-cache`** means *'don't cache'*. It actually means **'cache it, BUT revalidate with the server before reusing it'** — if the `ETag` still matches via `If-None-Match`, the server sends a tiny empty **`304 Not Modified`**. **`no-store`** is the strict directive meaning *'never write this response to browser OR CDN cache at all'* (use it for bank/auth/PII payloads).",
    "The golden SPA/static asset formula pairs two opposite rules cleanly: **(1) Content-hashed JS/CSS/images (`app.a8f31c.js`)** get **`Cache-Control: public, max-age=31536000, immutable`** — because changing a single line changes the hash in the URL, old caches never go stale and users get **0 ms instant loads**. **(2) Entry HTML (`index.html`)** has a **fixed URL** (never hashed), so give it **`Cache-Control: no-cache`** (with `ETag`) — users immediately pick up new deploys via `index.html`, which points straight to the new `app.99ff01.js`!",
    "For **APIs**, master **`s-maxage`** (CDN-only TTL overriding `max-age`), **`stale-while-revalidate`** (instant response while refreshing in the background), and **`private`** (prevents shared CDNs from caching user-specific data)."
  ],
  steps: [
    [
      "Stop confusing `no-cache` and `no-store`!",
      "`no-cache` = **store + revalidate** (`ETag` → `304 Not Modified`). `no-store` = **store NOTHING anywhere** (sensitive data).",
      "Mentioning this immediately scores points in every frontend interview."
    ],
    [
      "Cache **content-hashed static assets** for 1 year (`immutable`)",
      "`public, max-age=31536000, immutable` on `/assets/main.a8f31c.js`, `.css`, `.woff2`, hashed images.",
      "**WARNING:** NEVER set `immutable` or 1-year `max-age` on unhashed URLs like `/app.js` or `/logo.png` — you'll trap users on broken old files for up to a year."
    ],
    [
      "Revalidate **`index.html`** every visit (`no-cache` + `ETag`)",
      "Because `/` and `/index.html` keep the same URL across deploys, **`no-cache`** + **`ETag`** guarantees new deploys show up **immediately** (while unchanged visits return a tiny ~200-byte **`304`**).",
      "The HTML points to all other files. If it is old, users keep getting the old app."
    ],
    [
      "Walk through the exact `ETag` → `304 Not Modified` handshake",
      "1. Req 1: `GET /index.html` → `200 OK`, `ETag: \"abc\"`, body (`20 KB`). 2. Req 2: browser sends **`If-None-Match: \"abc\"`** → unchanged? Server replies **`304 Not Modified`** (0-byte body) → browser reuses cached `20 KB` body.",
      "The browser still asks, but it doesn't download the same content twice."
    ],
    [
      "Use `s-maxage`, `stale-while-revalidate`, and `private` on APIs",
      "Public catalog: `public, max-age=60, s-maxage=300, stale-while-revalidate=600` (CDN caches 5 min, serves stale up to 10 min while refreshing silently). Auth/account: **`private, no-store`**.",
      "The CDN and the browser can keep data for different times, and private data never reaches a shared cache."
    ],
    [
      "Watch `Vary` pitfalls & keep old hashed chunks alive",
      "Use `Vary: Accept-Encoding` (gzip/brotli), **avoid `Vary: User-Agent`** (explodes cache into thousands of tiny buckets). Always retain old hashed CDN bundles for 24–72 h post-deploy so open tabs never hit `404`.",
      "Too many variants empty the cache, and deleted files break pages that are still open."
    ]
  ],
  detail: {
    stepper: {
      at: 4,
      title: "Immutable assets vs ETag revalidation",
      boxes: {
        html: ["index.html", 0, 0],
        js: ["app.a8f3.js", 0, 2],
        cdn: ["Browser / CDN", 1, 1],
        srv: ["Origin server", 2, 1]
      },
      arrows: [["html", "cdn"], ["js", "cdn"], ["cdn", "srv", "304 check"]],
      frames: [
        {
          caption: "Content-hashed JS/CSS uses `max-age=31536000, immutable` — the browser skips the network completely for a year.",
          on: ["js", "cdn"],
          hide: ["html", "srv"]
        },
        {
          caption: "`index.html` uses `no-cache` (meaning revalidate, not do not store!) so deploys propagate immediately.",
          on: ["html", "cdn"],
          hide: ["js", "srv"]
        },
        {
          caption: "On reload, the browser sends `If-None-Match: \"v1\"`. If unchanged, the server answers `304 Not Modified` with zero body.",
          on: ["cdn", "srv"],
          hide: ["js"]
        },
        {
          caption: "If a new deploy changed the hash, `index.html` returns `200` pointing to `app.b91c.js` while old bundles remain cache-safe.",
          on: ["html", "cdn", "srv"]
        }
      ]
    },
    gives: "Zero-latency repeat loads, instant deploy rollouts without telling users 'hard refresh', and massive origin bandwidth savings.",
    not: "Setting `immutable` on an **unhashed** file (like `/config.json` or `/index.html`) is a disaster — you cannot remotely wipe users' browser caches."
  },
  tables: [
    {
      at: 2,
      title: "Exact `Cache-Control` recipes by asset type",
      head: ["Resource", "Header", "Why"],
      rows: [
        ["**`main.a8f31c.js` / `.css`** (hashed)", "`public, max-age=31536000, immutable`", "New deploy = new URL; `0 ms` repeat load."],
        ["**`index.html`** (unhashed entry)", "`no-cache` (+ `ETag`)", "Revalidates → `304` or instant new deploy."],
        ["**Public API** (`/catalog`)", "`public, max-age=60, s-maxage=300, stale-while-revalidate=600`", "Fast edge cache + background refresh"],
        ["**Un-hashed `/sw.js`**", "`no-cache` (max 0 s)", "Browser must always see new Service Worker."],
        ["**Auth / `/cart` / PII**", "**`private, no-store`**", "Never written to CDN or browser disk."]
      ],
      note: "The HTTP spec recommends **`31536000` seconds (1 year)** as the max practical `max-age`."
    }
  ],
  more: {
    4: {
      how: "Simulate the `ETag` / `If-None-Match` → `304` check in Node JS:",
      lang: "js",
      code: "function handleGet(currentEtag, ifNoneMatchHeader) {\n  if (ifNoneMatchHeader === currentEtag) return { status: 304, bodyBytes: 0 };\n  return { status: 200, etag: currentEtag, bodyBytes: 24500 };\n}\nconsole.log('Same deploy:', handleGet('\"v42\"', '\"v42\"'));\nconsole.log('New deploy:', handleGet('\"v43\"', '\"v42\"'));",
      out: "Same deploy: { status: 304, bodyBytes: 0 }\nNew deploy: { status: 200, etag: '\"v43\"', bodyBytes: 24500 }",
      see: "Unchanged HTML returns **0 body bytes (`304`)**; the instant you deploy `v43`, users immediately get the new HTML."
    }
  },
  staff: [
    "**Don't forget `sw.js` (Service Worker).** Giving `/sw.js` a 1-year `max-age` permanently traps users on a broken old Service Worker — always serve `/sw.js` with **`no-cache`**.",
    "**Weak (`W/\"abc\"`) vs Strong (`\"abc\"`) ETags:** strong ETags mean byte-for-byte identical; weak ETags mean semantically equivalent (common when gzip/brotli compresses dynamically — byte ranges require strong).",
    "**Check `Cache-Control: public, max-age=0, must-revalidate`** vs `no-cache`: `must-revalidate` forbids serving *stale* copies if the origin is unreachable (unlike `stale-while-revalidate`).",
    "**Note:** `304 Not Modified` works best when paired with `Cache-Control` — browsers still send a quick revalidation RTT unless `max-age > 0` lets them skip the network completely."
  ],
  deeper: {
    titles: [
      "Never cache `/sw.js` or `index.html` with `immutable`",
      "Strong vs Weak (`W/`) ETags with gzip/brotli compression",
      "Why `Vary: User-Agent` destroys CDN cache hit rates",
      "`stale-while-revalidate` vs `must-revalidate`"
    ],
    next: ["cdn-cache-key", "design-csr-ssr-ssg-isr", "vite-dev-vs-prod"]
  },
  practice: {
    title: "Deploy-day cache sanity check",
    after: 1,
    points: [
      ["Inspect `index.html` header", "Must be `no-cache` (never `max-age=31536000`!)."],
      ["Inspect `assets/*.js` header", "Must have content hash + `public, max-age=31536000, immutable`."],
      ["Inspect `/api/cart` / `/account`", "Must be **`private, no-store`**."]
    ]
  },
  senior: {
    layers: {
      title: "HTTP Caching cheat sheet",
      head: ["Directive", "Exact behavior"],
      rows: [
        ["**`no-cache`**", "**Stores copy**, MUST revalidate (`ETag` → `304`) before reuse"],
        ["**`no-store`**", "**Stores NOTHING** anywhere (CDN or browser)"],
        ["**`immutable`**", "Skips even F5 revalidation — **hashed URLs only.**"],
        ["**`s-maxage=N`**", "CDN/shared-cache TTL (overrides `max-age` on CDN only)"],
        ["**`stale-while-revalidate=N`**", "Serves stale instantly while refreshing asynchronously"],
        ["**`private`**", "Browser only — **blocks shared CDN caching.**"]
      ],
      note: "The winning deploy combo: **`index.html` (`no-cache` + `ETag`)** + **`app.<hash>.js` (`immutable` 1 yr)**."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Unhashed `/config.json` with 1-year `max-age`", "Once cached by browsers, **you cannot invalidate a user's browser cache remotely.** Use `no-cache` or hash the URL."]
        ]
      ]
    ],
    measure: [
      "**Audit with `curl -I`:** inspect `Cache-Control`, `ETag`, `Age`, and `CF-Cache-Status` (`HIT` / `MISS` / `REVALIDATED`)."
    ],
    code: {
      lang: "bash",
      src: "curl -sI https://example.com/assets/main.a8f31c.js | grep -iE 'cache-control|etag|age'",
      see: "Confirms exact CDN/browser headers in 1 second before shipping!"
    },
    add: "Senior engineers immediately correct **`no-cache` vs `no-store`**, pair **`index.html` (`no-cache`+`ETag`)** with **hashed `immutable` bundles**, remember **`/sw.js` (`no-cache`)**, use **`s-maxage` + SWR**, and warn against **`immutable` on unhashed URLs** and **`Vary: User-Agent`**."
  },
  sources: [
    ["MDN: HTTP Caching Guide", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"],
    ["MDN: `Cache-Control` Header", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"],
    ["MDN: `ETag` & `If-None-Match` (`304`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag"]
  ],
  code: `# 1. Content-hashed JS / CSS / fonts -> cache FOREVER (new deploy = new URL!)
/assets/*.[hash].js   -> Cache-Control: public, max-age=31536000, immutable

# 2. Entry HTML & Service Worker -> ALWAYS revalidate (instant deploys!)
/index.html           -> Cache-Control: no-cache
                         ETag: "deploy-a8f31c"
/sw.js                -> Cache-Control: no-cache

# 3. Public API / catalog JSON -> CDN 5m, serve stale 10m while refreshing
/api/catalog          -> Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600
                         Vary: Accept-Encoding

# 4. Private / personalized / auth / checkout -> NEVER store anywhere!
/api/cart             -> Cache-Control: private, no-store
/account              -> Cache-Control: private, no-store`,
  walk: [
    "Content-hashed assets use **`immutable`** for 1 year (`31536000 s`) — instant repeat visits with zero revalidation RTTs.",
    "`index.html` and `/sw.js` use **`no-cache` + `ETag`** so new deploys take effect immediately (returning a tiny `304` when unchanged).",
    "Public catalog APIs combine **`s-maxage`** (CDN-only TTL) with **`stale-while-revalidate`** for crisp edge performance.",
    "Personalized/auth endpoints strictly send **`private, no-store`** so neither CDNs nor shared computers persist sensitive bytes."
  ],
  blocks: {
    main: ["http", "Complete HTTP caching strategy headers"],
    intro: "Exact `304 Not Modified` conditional round-trip:",
    blocks: [
      "main",
      {
        lang: "http",
        title: "ETag conditional revalidation round-trip",
        src: "# Request 2 (browser has cached copy with ETag \"v42\"):\nGET /index.html HTTP/1.1\nIf-None-Match: \"v42\"\n\n# Response (unchanged -> 0 body bytes transferred!):\nHTTP/1.1 304 Not Modified\nETag: \"v42\"",
        notes: [
          "The browser immediately reuses its cached `index.html` body — saving bandwidth while guaranteeing freshness."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "asset", label: "Asset (0=main.a8f31c.js, 1=index.html, 2=/api/cart)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      const rows = [
        "<code>main.a8f31c.js</code> → <b><code>public, max-age=31536000, immutable</code></b> (0 network requests for 1 year!)",
        "<code>index.html</code> → <b><code>no-cache</code> + <code>ETag</code></b> (quick check -> <code>304</code> empty body or instant new deploy!)",
        "<code>/api/cart</code> → <b><code>private, no-store</code></b> (NEVER stored at CDN or browser disk!)"
      ];
      return rows[v.asset];
    }
  },
  exercises: [
    [
      "Fix the `no-cache` misconception",
      "Explain why a dev who wants sensitive bank balances **never saved on disk or CDN** must use **`no-store`**, NOT `no-cache`.",
      "Does `no-cache` still store a copy?",
      "**Yes** `no-cache` stores the response and only revalidates it before reuse. **`no-store`** forbids storing it anywhere."
    ],
    [
      "Users don't see your deploy until they hit Cmd+Shift+R.",
      "You deployed a critical bugfix, yet users keep seeing yesterday's app. Which file almost certainly had the wrong `Cache-Control`?",
      "Unhashed entry file.",
      "**`index.html`** (or `/sw.js`) was cached with a long `max-age` instead of **`no-cache`**. Always revalidate unhashed entrypoints."
    ],
    [
      "Spot the broken `Vary` header",
      "A team adds `Vary: User-Agent` to a public API endpoint. CDN cache hit rate plunges from `94%` to `12%`! Why?",
      "How many unique `User-Agent` strings exist?",
      "Thousands of minor browser/OS versions create **separate cache entries for identical JSON**. Use `Vary: Accept-Encoding` only when needed."
    ]
  ],
  myths: [
    ["`Cache-Control: no-cache` stops the browser from caching the file.", "**False.** It *does* cache the file — it simply **revalidates (`ETag` → `304`)** before reusing it. Use **`no-store`** to prevent caching."],
    ["Adding `immutable` to `index.html` makes the site super fast.", "It **traps users on an old broken version** for up to a year — `immutable` is strictly for **content-hashed URLs**."],
    ["`s-maxage` overrides `max-age` inside the user's browser too.", "No — **`s-maxage`** applies **only to shared caches (CDNs/proxies)**."],
    ["Changing a JS file's contents automatically busts browser cache.", "Only if the **filename/URL changes** (content hash like `main.a8f31c.js`)."],
    ["Caching `/sw.js` for 1 year is safe.", "Prevents users from receiving Service Worker fixes — always serve `/sw.js` with **`no-cache`**."]
  ],
  mistakes: [
    "Writing `no-cache` on sensitive PII/auth responses instead of **`private, no-store`**.",
    "Putting `max-age=31536000` on **`index.html`**, **`/config.json`**, or **`/sw.js`**.",
    "Using `Vary: User-Agent` or `Vary: Cookie` on public CDN endpoints.",
    "Deleting old hashed CDN assets right on deploy (breaks open tabs)."
  ],
  say: "The key distinction is no-cache versus no-store: no-cache DOES store the response locally but requires revalidating with the server via ETag and If-None-Match (often returning a tiny 304 Not Modified), while no-store forbids storing it anywhere — used for sensitive auth and PII. For deployments, I pair two rules: content-hashed JS, CSS and font URLs get public, max-age=31536000, immutable for zero-latency repeat visits, while unhashed entrypoints like index.html and sw.js use no-cache with ETag so new deploys take effect immediately. On public APIs I use s-maxage to control CDN TTL separately from browser max-age, plus stale-while-revalidate for instant background refreshes, and strictly private, no-store on personalized endpoints.",
  follow: [
    "I also keep an eye on Vary headers — Vary: Accept-Encoding is great for gzip/brotli, whereas Vary: User-Agent fragments a CDN cache into thousands of duplicate copies and collapses hit rate.",
    ["What HTTP status code does the server return when `If-None-Match` matches the current `ETag`?", "**`304 Not Modified`** (with an empty body)."],
    ["Why is **`immutable`** only safe on content-hashed URLs?", "Because changing 1 byte changes the filename hash — you can't remotely flush users' browsers for unhashed URLs."],
    ["What's the difference between **`max-age`** and **`s-maxage`**?", "`max-age` governs browser + CDN caches; **`s-maxage`** overrides it strictly for **shared caches (CDNs/proxies)**."],
    ["What should `/api/cart` return?", "`Cache-Control: private, no-store` so neither CDNs nor shared disks ever retain another customer's cart."]
  ],
  check: [
    ["Which directive means *'cache it, BUT revalidate before reusing'*?", "**`no-cache`** (NOT `no-store`!)."],
    ["Which HTTP status returns when a conditional `If-None-Match` matches?", "**`304 Not Modified`**."]
  ],
  quiz: [
    ["What `Cache-Control` header belongs on **`main.a8f31c.js`**?", "`public, max-age=31536000, immutable`."],
    ["What `Cache-Control` header belongs on **`/api/account`**?", "`private, no-store`."],
    ["Which directive lets CDNs cache longer than browsers?", "**`s-maxage`**."],
    ["Why does `Vary: User-Agent` wreck CDN hit rates?", "Thousands of minor browser version strings split identical responses into separate cache keys."]
  ],
  keys: [
    "**`no-cache`** = store + revalidate (`ETag` → **`304`**); **`no-store`** = store **nothing**.",
    "Hashed assets (`app.<hash>.js`): **`public, max-age=31536000, immutable`**.",
    "Entry HTML & `/sw.js`: **`no-cache` + `ETag`** (instant deploys).",
    "APIs: **`s-maxage` + `stale-while-revalidate`** (public); **`private, no-store`** (auth/PII)."
  ],
  moreKeys: [
    "Avoid `Vary: User-Agent` — fragments cache hit rates massively.",
    "Retain old hashed CDN assets 24–72 h after deploy for open tabs."
  ],
  rule: "Cache immutable hashes forever, revalidate entrypoints, keep secrets out of caches, and know `no-cache` ≠ `no-store`.",
  portal: {
    good: [
      "`no-cache` DOES cache (+ revalidates via `ETag` → `304`); `no-store` stores NOTHING anywhere.",
      "Hashed assets: `immutable` 1 yr; `index.html`/`sw.js`: `no-cache`; PII/auth: `private, no-store`."
    ],
    code: {
      lang: "http",
      tags: ["networking", "caching", "performance"],
      src: "Cache-Control: public, max-age=31536000, immutable  # hashed\nCache-Control: no-cache                              # index.html\nCache-Control: private, no-store                     # auth / cart"
    }
  }
});
