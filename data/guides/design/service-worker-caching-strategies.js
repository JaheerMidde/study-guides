registerGuide("service-worker-caching-strategies", {
  id: "service-worker-caching-strategies",
  track: "design",
  order: 18,
  level: "Medium",
  title: "Add offline support with a service worker: which caching strategy for which request",
  concepts: ["offline", "caching", "browser", "performance"],
  goal: "You will be able to pick the **exact right Service Worker caching strategy** for every request type — **Cache-First (hashed assets), Network-First (HTML navigations), Stale-While-Revalidate (feeds/avatars), Network-Only (payments/auth)** — plus **versioned cache cleanup, `skipWaiting` safe updates, and offline fallbacks**!",
  expects: "Must-know offline & PWA design topic! Interviewers specifically check: **mapping each URL type to the right strategy**, **NEVER cache-firsting `index.html` or `/payments`**, **evicting old caches on `activate`**, **avoiding `skipWaiting` mid-session chunk crashes**, and **HTTPS + scope rules**!",
  ask: [
    "Which **Service Worker caching strategy** should you use for hashed JS/CSS, HTML navigations, API reads, and mutations?",
    "How do you **safely roll out a new Service Worker version** without breaking open tabs?",
    "What happens if you accidentally cache **authenticated user responses** on a shared device?"
  ],
  words: [
    ["Service Worker (SW)", "Programmable **network proxy** running in a background thread (HTTPS required!) intercepting `fetch` events for its scope."],
    ["Cache-First", "Return cached copy immediately; hit network only on miss. **Perfect for immutable hashed JS/CSS/fonts!**"],
    ["Network-First", "Try network first (with timeout!), fall back to cache if offline. **Perfect for HTML navigations & fresh data!**"],
    ["Stale-While-Revalidate (SWR)", "Return cached copy **instantly**, *and* fetch fresh copy in the background to update cache. **Great for avatars/non-critical APIs!**"],
    ["Network-Only", "Never touch Cache API (auth, checkout, bank balance, `POST`/`DELETE` mutations)."],
    ["Cache-Only", "Serve strictly from precache (e.g., bundled `offline.html` fallback page!)."],
    ["Precaching", "Downloading the tiny app shell + `offline.html` during the SW **`install`** event."],
    ["`activate` cleanup", "Deleting **old versioned caches** (`v1` → `v2`) during `activate` so disk quota doesn't fill forever!"],
    ["`skipWaiting()` trap", "Forcing a new SW to take over **mid-session** — old open HTML can request chunks mismatched with new precache!"],
    ["Offline fallback", "Returning a friendly precached **`/offline.html`** (or cached state + banner) when a navigation fails offline."],
    ["Opaque response", "Cross-origin `no-cors` response (`status: 0`) — browser **pads quota usage heavily** (up to MBs per tiny image!) — avoid caching blindly!"],
    ["Background Sync", "Queuing failed offline `POST`s in **IndexedDB** and replaying once connectivity returns (fallback to manual `online` retry on Safari!)."]
  ],
  like: [
    "A smart mailroom clerk standing between your tab and the internet",
    "You hand the clerk a different rulebook depending on **how fast each item expires**!",
    [
      ["Cache-First (`app.a9f3.js`)", "A **published hardcover book** with edition hash stamped on the cover — never changes, pull straight off the shelf!"],
      ["Network-First (`index.html`)", "**Today's newspaper** — check the newsstand first; read yesterday's copy *only* if the truck didn't arrive!"],
      ["SWR (user avatar / feed)", "Hand over the **current photo instantly**, while ordering a fresh print in the background for next time!"],
      ["Network-Only (`/checkout`)", "**Live bank transfer** — NEVER replay an old receipt!"]
    ]
  ],
  flow: [
    "**Hashed JS/CSS/fonts** (`/assets/*.a9f3.js`) → **Cache-First** (immutable!)",
    "**HTML navigations** (`req.mode === 'navigate'`) → **Network-First** → fallback **`/offline.html`**!",
    "**Semi-fresh reads** (avatars, catalog, profile) → **Stale-While-Revalidate** (cap size + TTL!)",
    "**Auth, payments, `POST`/`PUT`/`DELETE`** → **Network-Only** (+ IndexedDB outbox if offline edits!)",
    "**Lifecycle:** **`install`** precache → prompt *'Update ready · Refresh'* (avoid reckless `skipWaiting`!) → **`activate`** deletes old caches!"
  ],
  who: ["Cache-First (hashed)", "Network-First (HTML)", "SWR (avatars/API)", "Network-Only (auth)", "Logout wipe"],
  read: "**Match strategy to mutability:** immutable assets = **Cache-First**, HTML = **Network-First**, fast semi-fresh reads = **SWR**, mutations/secrets = **Network-Only**!",
  explain: [
    "A **Service Worker** sits between your app and the network over **HTTPS** (`localhost` allowed in dev), intercepting requests via the **Cache API**. The #1 skill interviewers test is **never applying one blanket rule to every URL** — match each request to its exact caching strategy!",
    "**(1) Cache-First** for **content-hashed static assets** (`/app.8f2a.js`, fonts, versioned icons) — because the URL changes whenever content changes! **(2) Network-First** (with a short timeout + `offline.html` fallback) for **HTML navigations** so users always receive the newest release when online. **(3) Stale-While-Revalidate** for **avatars, docs, or non-critical JSON** where instant paint beats millisecond freshness. **(4) Network-Only** for **auth, payments, private health/banking APIs, and `POST`/`DELETE`** (note Cache API only stores **`GET`** requests anyway!).",
    "Nail the **two hard operational rules**: **(a) Safe SW updates** — by default a new SW waits until all tabs close, which prevents old tabs from breaking. Avoid blindly calling `skipWaiting()` mid-session; instead show a calm **'New version available — Refresh'** banner that posts `{ type: 'SKIP_WAITING' }` and reloads cleanly! **(b) Cleanup & privacy** — version your cache names (`app-v2`), delete old caches on `activate`, enforce max entry counts (LRU) so you don't blow disk quota, and **wipe user-specific caches on logout**!"
  ],
  steps: [
    [
      "Register over HTTPS (and never cache `sw.js`!)",
      "Serve `sw.js` with **`Cache-Control: no-cache`** (or `max-age=0`) so browsers always check for SW updates!",
      "If you cache `sw.js` for a year, you **permanently brick your ability to ship updates** to users!"
    ],
    [
      "Precache the tiny app shell & **`offline.html`** on `install`",
      "Cache versioned essentials only (avoid precaching 50 MB of images on first load — kills mobile data!).",
      "Guarantees a helpful offline screen even on the very first dropped train ride."
    ],
    [
      "Route every `fetch` to the **right caching strategy**",
      "Hashed assets → **Cache-First**. Navigations → **Network-First** (+ `/offline.html`). Avatars/catalog → **SWR**. Auth/mutations → **Network-Only**.",
      "Zero stale HTML bugs, zero cached payment traps, lightning-fast repeat visits!"
    ],
    [
      "Check **`res.ok`** before writing to cache",
      "Only store valid responses (`res.status === 200` and non-opaque `res.type === 'basic'` / `'cors'`) — never cache `404`/`500` errors!",
      "Caching a single transient `500` page makes the app appear **broken forever** even after servers recover!"
    ],
    [
      "Handle **updates gracefully** without `skipWaiting()` traps",
      "Wait for user click on a **'New version ready — Refresh'** toast, post `SKIP_WAITING`, then reload on `controllerchange`.",
      "Prevents half-old/half-new JS bundles crashing mid-checkout!"
    ],
    [
      "Delete old caches on **`activate`** + wipe private data on logout",
      "Purge caches whose key isn't in `ALLOWLIST`; cap dynamic caches (e.g. max 60 images); clear user API caches on sign-out.",
      "Prevents disk bloat, quota eviction, and data leaks on shared laptops!"
    ]
  ],
  detail: {
    gives: "Instant repeat loads, graceful offline browsing, and safe versioned deployments.",
    not: "Service Workers do **NOT** cache `POST` bodies or run across HTTP — use **IndexedDB** for offline write queues!"
  },
  tables: [
    {
      at: 3,
      title: "Which caching strategy for which request?",
      head: ["Request type", "Strategy", "Why"],
      rows: [
        ["Hashed JS/CSS/fonts (`/main.a9f3.js`)", "**Cache-First**", "URL hash makes it immutable — instant 0 ms load!"],
        ["HTML navigation (`/` , `/docs`)", "**Network-First** → `offline.html`", "Always fresh release online; offline fallback"],
        ["Avatars, icons, non-critical catalog", "**Stale-While-Revalidate**", "Instant render + silent background update"],
        ["Auth, payments, sensitive balance", "**Network-Only**", "Must never serve stale or leak across users"],
        ["`POST` / `PUT` / `DELETE` mutations", "**Network-Only** (+ IndexedDB outbox)", "Cache API only supports `GET` requests!"]
      ],
      note: "Always **clone** `res.clone()` before storing in Cache API — a `Response` body stream can only be consumed **once**!"
    }
  ],
  more: {
    3: {
      how: "Test this pure **request → strategy router** matching every URL shape cleanly:",
      lang: "js",
      code: "function pickStrategy({ method, mode, path, sensitive }) {\n  if (method !== 'GET' || sensitive) return 'network-only';\n  if (mode === 'navigate') return 'network-first';\n  if (/\\.[0-9a-f]{8,}\\.(js|css|woff2?)$/i.test(path)) return 'cache-first';\n  return 'stale-while-revalidate';\n}\nconsole.log('HTML:', pickStrategy({ method: 'GET', mode: 'navigate', path: '/app', sensitive: false }));\nconsole.log('JS:', pickStrategy({ method: 'GET', mode: 'cors', path: '/app.1234abcd.js', sensitive: false }));\nconsole.log('POST:', pickStrategy({ method: 'POST', mode: 'cors', path: '/api/pay', sensitive: true }));",
      out: "HTML: network-first\nJS: cache-first\nPOST: network-only",
      see: "One crisp router guarantees every request hits its exact safe strategy — **zero accidental cached `POST`s or stale HTML**!",
      trade: "Remember to also check **`res.ok`** before saving into Cache API!"
    }
  },
  staff: [
    "**Use Workbox instead of hand-rolling edge cases:** Google's **Workbox** (`vite-plugin-pwa`) solves revisioning, `ExpirationPlugin` (LRU caps), `CacheableResponsePlugin` (`statuses: [200]`), and navigation preload out of the box!",
    "**Never cache `sw.js` itself:** `Cache-Control: no-cache` on `/sw.js` — and keep a **kill-switch SW** playbook ready (a tiny SW that unregisters itself & wipes caches!) in case a broken SW ever ships!",
    "**`res.clone()` trap:** a Fetch `Response` stream is single-use — calling `cache.put(req, res)` *and* returning `res` crashes unless you store **`res.clone()`**!",
    "**Shared devices & privacy:** never cache authenticated `/api/me` responses without **explicitly wiping that cache on logout** — and remember users can view cached bytes in DevTools!"
  ],
  deeper: {
    titles: [
      "The `skipWaiting()` + `clients.claim()` mid-session crash trap",
      "Workbox `ExpirationPlugin` & avoiding opaque-response quota bloat",
      "Kill-switch Service Worker recovery playbook",
      "Offline write queues (IndexedDB outbox vs Background Sync)"
    ],
    next: ["http-caching-etag", "browser-storage-options", "design-offline-first-app"]
  },
  practice: {
    title: "4-rule SW strategy map",
    after: 1,
    points: [
      ["Immutable hashed files", "**Cache-First** (fastest possible load!)."],
      ["HTML navigations", "**Network-First** + precached **`offline.html`**."],
      ["Semi-fresh / Auth", "**SWR** for avatars/catalog; **Network-Only** for auth, payments & writes."]
    ]
  },
  senior: {
    layers: {
      title: "Service Worker production checklist",
      head: ["Concern", "Rule", "Prevents"],
      rows: [
        ["`sw.js` header", "`Cache-Control: no-cache`", "Un-updatable bricked SW"],
        ["Writing to cache", "Check `res.ok` + `res.clone()`", "Cached `500`s & stream errors"],
        ["Updates", "Prompt **'Refresh'** (skip blind `skipWaiting`)", "Old tab / new chunk crashes"],
        ["Storage cap", "Versioned cache + `activate` cleanup + LRU", "Quota bloat & eviction"],
        ["Security", "Skip auth/payments + wipe on logout", "Shared-device data leaks"]
      ],
      note: "Keep a **kill-switch SW** ready to unregister & purge caches if a bad release goes out!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Caching `status: 0` opaque responses", "Cross-origin `no-cors` responses count as **several MB each** in browser quota padding (preventing size sniffing!) — avoid caching them blindly!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Application → **Service Workers** (check `Update on reload` in dev, `Offline` toggle!) + **Cache Storage** sizes."
    ],
    code: {
      lang: "js",
      src: "if (res && res.status === 200 && res.type === 'basic') {\n  const copy = res.clone();\n  cache.put(req, copy);\n}",
      see: "Checks **`status === 200`**, avoids opaque bloat (`basic`), and clones before caching!"
    },
    add: "Senior engineers map **exact URL types to strategies**, protect **`sw.js` with `no-cache`**, guard **`res.ok` + `res.clone()`**, avoid **blind `skipWaiting()`**, prevent **opaque-response quota bloat**, **wipe caches on logout**, and keep a **kill-switch SW** handy."
  },
  sources: [
    ["MDN: Service Worker API", "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API"],
    ["web.dev: Service Worker Caching Strategies (Workbox)", "https://developer.chrome.com/docs/workbox/caching-strategies-overview"],
    ["MDN: Cache API", "https://developer.mozilla.org/en-US/docs/Web/API/Cache"]
  ],
  code: `// Focused SW fetch handler skeleton (matches strategy to request type)
async function handleFetch(req, cacheName = "app-v1") {
  const url = new URL(req.url);
  if (req.method !== "GET" || url.pathname.startsWith("/api/auth")) {
    return fetch(req); // Network-Only!
  }
  const cache = await caches.open(cacheName);
  if (req.mode === "navigate") {
    try {
      const fresh = await fetch(req);
      if (fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch {
      return (await cache.match(req)) || (await cache.match("/offline.html"));
    }
  }
  // Hashed static asset -> Cache-First
  const cached = await cache.match(req);
  if (cached) return cached;
  const fresh = await fetch(req);
  if (fresh.ok && fresh.type === "basic") cache.put(req, fresh.clone());
  return fresh;
}
console.log(typeof handleFetch);`,
  walk: [
    "Skips non-`GET` and `/api/auth` immediately (**Network-Only**).",
    "HTML navigations try **Network-First** and fall back to cached page or **`/offline.html`** when offline.",
    "Static assets check **Cache-First** and always **`fresh.clone()`** after confirming `fresh.ok && fresh.type === 'basic'`.",
    "In real apps add **`activate`** cache cleanup, **SWR** for avatars/catalog, and **Workbox** LRU expiration!"
  ],
  blocks: {
    main: ["js", "Service Worker strategy router skeleton"],
    intro: "Compare the **safe update flow** (`SKIP_WAITING` on user click) vs blind `skipWaiting()`:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Activate event: safely delete old cache versions",
        src: "function cachesToDelete(existingKeys, keepKey) {\n  return existingKeys.filter(k => k !== keepKey);\n}\nconsole.log(cachesToDelete(['app-v1', 'app-v2', 'img-v1'], 'app-v2'));",
        out: "[ 'app-v1', 'img-v1' ]",
        notes: [
          "Run `Promise.all(cachesToDelete(...).map(k => caches.delete(k)))` inside **`activate`** so old builds never hog disk!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "reqType", label: "Request (0=hashed JS, 1=HTML, 2=avatar, 3=checkout POST)", min: 0, max: 3, value: 0 },
      { id: "online", label: "Network status (0=offline, 1=online)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.reqType === 3) return v.online ? "<b style='color:#60a5fa'>Network-Only:</b> Hits server live (never cached!)" : "<b style='color:#fbbf24'>Network-Only (Offline):</b> Queue in **IndexedDB outbox** + show `'Will send when online'`!";
      if (v.reqType === 0) return "<b style='color:#4ade80'>Cache-First:</b> Served in ~0 ms straight from Cache API (immutable hashed URL!).";
      if (v.reqType === 1) return v.online ? "<b style='color:#4ade80'>Network-First (Online):</b> Fresh HTML returned &amp; cached!" : "<b style='color:#fbbf24'>Network-First (Offline):</b> Falls back to cached page or **`/offline.html`**!";
      return v.online ? "<b style='color:#a78bfa'>Stale-While-Revalidate:</b> Instant cached copy + silent background refresh!" : "<b style='color:#fbbf24'>Stale-While-Revalidate (Offline):</b> Serves last cached avatar cleanly!";
    }
  },
  exercises: [
    [
      "Why is **Cache-First** disastrous for `index.html`?",
      "What happens after you deploy a new build with new hashed JS filenames?",
      "Stale HTML references old chunks.",
      "Users get trapped on **old `index.html` forever**, loading old code (or hitting `404` on deleted chunks)! Use **Network-First** for HTML."
    ],
    [
      "Why must `/sw.js` itself be served with `Cache-Control: no-cache`?",
      "What happens if a CDN caches `/sw.js` for 1 year?",
      "Stuck update check.",
      "Browsers never see your new Service Worker for up to a year — **permanently trapping users** on the old build!"
    ],
    [
      "Why call `res.clone()` before `cache.put(req, res)`?",
      "What happens to a Fetch `Response` body after reading it once?",
      "Single-use stream.",
      "A `Response` body stream can only be **consumed once** — cloning lets both the cache *and* the browser page read it!"
    ]
  ],
  myths: [
    ["Use Cache-First for everything to make your site instant.", "False — freezes HTML, stale APIs, and can leak sensitive data! **Match strategy per route**."],
    ["Always call `self.skipWaiting()` in `install`.", "False — hijacking live tabs mid-session can cause **version mismatch crashes**! Prompt `'Refresh'` instead."],
    ["Cache API supports caching `POST` mutations offline.", "False — Cache API only caches **`GET`**! Use **IndexedDB outbox** for offline writes."],
    ["Caching `res` without checking `res.ok` is fine.", "False — permanently caches transient **`500` / `404`** error pages!"],
    ["Service Workers work over plain `http://` in production.", "False — **HTTPS required** (`localhost` exempted for local dev)."]
  ],
  mistakes: [
    "Caching `/sw.js` with long `max-age`.",
    "Caching sensitive `/api/me` responses without wiping them on logout.",
    "Forgetting `res.clone()` or forgetting to check `res.ok`.",
    "Skipping old-cache cleanup inside the `activate` event."
  ],
  say: "A Service Worker is a programmable HTTPS network proxy backed by the Cache API, and the key is picking the right strategy per request type. Hashed static assets like JS, CSS, and fonts are immutable, so I use Cache-First. HTML navigations use Network-First with a precached offline.html fallback so users always get fresh releases when online. Avatars and non-critical reads use Stale-While-Revalidate for instant display plus silent updates. Auth, payments, sensitive user data, and all POST/PUT/DELETE mutations stay strictly Network-Only — using an IndexedDB outbox for offline writes since the Cache API only supports GET. Operationally, I serve sw.js with Cache-Control: no-cache, check res.ok and clone responses before caching, clean up old cache versions in activate, wipe user caches on logout, and avoid reckless skipWaiting mid-session by prompting users with a 'New version — Refresh' banner.",
  follow: [
    "In real projects I usually reach for Workbox for LRU expiration and safe status caching, avoid caching opaque cross-origin responses that inflate quota, and keep a kill-switch SW playbook ready if a bad release ever ships.",
    ["Why avoid caching **`status: 0` opaque responses** blindly?", "Browsers pad opaque response storage sizes heavily (often megabytes per tiny file!) to prevent cross-origin size-sniffing attacks."],
    ["What is a **kill-switch Service Worker**?", "A tiny emergency `/sw.js` that calls `unregister()` and deletes all Cache Storage entries — rescuing users if a broken SW ships!"],
    ["How do you handle **offline `POST`s**?", "Queue payloads with an `Idempotency-Key` in **IndexedDB** and replay on `online` (or Background Sync API where supported — Safari needs the `online` fallback!)."],
    ["Where do you clean up **`app-v1`** after shipping **`app-v2`**?", "Inside the **`activate`** lifecycle event (not `install` — old tabs may still need `app-v1` while waiting!)."]
  ],
  check: [
    ["Which strategy fits **content-hashed JS/CSS** (`/app.8f2a.js`)?", "**Cache-First** (immutable URL!)."],
    ["Which strategy fits **HTML navigations** (`index.html`)?", "**Network-First** (with **`/offline.html`** fallback)!"]
  ],
  quiz: [
    ["What `Cache-Control` header must **`/sw.js`** itself have?", "**`no-cache`** (or `max-age=0`) so browsers always check for updates!"],
    ["Why must you check **`res.ok`** before `cache.put()`?", "Prevents permanently caching transient **`404`/`500`** error pages!"],
    ["Can the Cache API store **`POST`** requests?", "**No** — `GET` only (use **IndexedDB** for offline writes)."],
    ["Why avoid calling **`skipWaiting()`** blindly on every deploy?", "Hijacks open tabs mid-session, risking **mismatched JS chunks**!"]
  ],
  keys: [
    "**Strategy map:** Hashed assets = **Cache-First**, HTML = **Network-First**, avatars/reads = **SWR**, auth/mutations = **Network-Only**.",
    "**Safety:** `/sw.js` = **`no-cache`**, check **`res.ok` + `res.clone()`**, wipe private caches on **logout**.",
    "**Clean lifecycle:** delete old caches in **`activate`**; prompt **'Refresh'** instead of blind `skipWaiting()`.",
    "**Offline writes:** **IndexedDB outbox** (Cache API is `GET` only!); keep a **kill-switch SW** ready."
  ],
  moreKeys: [
    "Prefer **Workbox** (`vite-plugin-pwa`) for LRU expiration and revisioning.",
    "Avoid caching opaque (`status: 0`) cross-origin responses blindly."
  ],
  rule: "Match every URL to its mutability, never cache `sw.js` or errors, and let users refresh into new versions safely.",
  portal: {
    good: [
      "Hashed assets = Cache-First; HTML = Network-First; avatars/reads = SWR; auth/payments/writes = Network-Only.",
      "Serve `sw.js` `no-cache`, check `res.ok` + `res.clone()`, clean caches in `activate`, prompt before `skipWaiting`."
    ],
    code: {
      lang: "js",
      tags: ["offline", "caching", "browser"],
      src: "if (res.ok && res.type === 'basic') cache.put(req, res.clone());\n// HTML -> Network-First; Hashed JS/CSS -> Cache-First!"
    }
  }
});
