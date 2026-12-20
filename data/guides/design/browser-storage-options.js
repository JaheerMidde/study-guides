registerGuide("browser-storage-options", {
  id: "browser-storage-options",
  track: "design",
  order: 6,
  level: "Easy",
  title: "Cookies, localStorage, sessionStorage and IndexedDB: what goes where",
  concepts: ["browser", "storage", "security", "architecture"],
  goal: "You will be able to pick the right browser storage for any piece of data — comparing Cookies, `localStorage`, `sessionStorage`, IndexedDB, and the Cache API by size, lifetime, sync vs async, HTTP auto-attach, and security. The running example is a travel booking app at `trips.example`.",
  expects: "This is a foundational browser-storage filter. A weak answer stuffs auth tokens into `localStorage` or treats Web Storage as asynchronous. A strong candidate matches storage to threat model and data shape — `HttpOnly; Secure; SameSite=Lax` cookies for session IDs, tiny non-secret prefs in `localStorage` wrapped in `try/catch`, per-tab drafts in `sessionStorage`, and large offline data in IndexedDB / Cache API — while flagging cookie upload bloat.",
  ask: [
    "Compare **cookies**, **`localStorage`**, **`sessionStorage`**, and **IndexedDB**.",
    "Where should you store **session tokens**, **UI theme**, **multi-step form drafts**, and **offline articles**?",
    "Why can **`localStorage`** block the main thread or cause **XSS** risk?"
  ],
  words: [
    ["Cookie", "Small (`~4 KB`) key/value sent **automatically** with matching HTTP requests — supports **`HttpOnly`**, **`Secure`**, **`SameSite`**."],
    ["`HttpOnly` flag", "Blocks JavaScript (`document.cookie`) from reading the cookie — huge win against **XSS token theft**."],
    ["`SameSite` flag", "Controls whether cookies travel on cross-site requests (`Lax` / `Strict` / `None; Secure`) — primary **CSRF** defense."],
    ["`localStorage`", "Origin-scoped, **persistent** across restarts, **`~5 MB` strings only**, **synchronous** (blocks main thread)."],
    ["`sessionStorage`", "Same API as `localStorage` (`~5 MB` strings, sync), **scoped to ONE tab** and cleared when that tab closes."],
    ["IndexedDB", "Origin-scoped, **asynchronous**, transactional NoSQL object store for **large structured data** (objects, `Blob`, files — tens/hundreds of MB+)."],
    ["Cache API", "Async `Request -> Response` store built for **Service Workers** (HTML, JS, CSS, images, API responses)."],
    ["Quota & eviction", "Browsers enforce storage limits per origin and may **evict** non-persistent storage under disk pressure unless `navigator.storage.persist()` is granted."],
    ["Storage partitioning", "Modern browsers partition third-party storage by **top-level site** to stop cross-site tracking."],
    ["`storage` event", "Fires in **other** same-origin tabs (not the tab that wrote) when `localStorage` changes — handy for simple cross-tab sync."],
    ["Serialization tax", "`localStorage` only stores **strings**, so every read/write pays **`JSON.parse` / `JSON.stringify`** cost on the main thread."],
    ["Origin scope", "Scheme + hostname + port (`https://app.com:443`) — `http` and `https` do **NOT** share `localStorage` or IndexedDB."]
  ],
  like: [
    "Pocket, desk drawer, sticky note, and filing cabinet",
    "Each holds a different size and travels differently.",
    [
      ["Cookie", "An ID badge clipped to your shirt — **shown automatically** at every door (`HTTP` request), tiny (`~4 KB`)."],
      ["`localStorage`", "A sticky note taped to your shared monitor — stays across reboots, visible to every tab, **tiny & string-only**."],
      ["`sessionStorage`", "A scratchpad inside **one** browser tab — gone the moment you close that tab."],
      ["IndexedDB", "A motorized **filing cabinet** in the back room — holds huge structured folders **without freezing your desk** (async)."]
    ]
  ],
  flow: [
    "**Server needs it automatically?** → **`HttpOnly` Cookie** (`<= 4 KB`, `Secure; SameSite=Lax`)",
    "**Tiny non-sensitive UI pref across sessions?** → **`localStorage`** (theme, sidebar collapsed)",
    "**Tiny draft for THIS tab only?** → **`sessionStorage`** (wizard step, scroll filter)",
    "**Large, structured, offline, or binary data?** → **IndexedDB** (async transactions)",
    "**HTTP `Request -> Response` assets for offline?** → **Service Worker Cache API**"
  ],
  who: ["Cookie (`HttpOnly`)", "`localStorage` (5MB)", "`sessionStorage` (tab)", "IndexedDB (async)", "Cache API"],
  read: "Match **who reads it** (server vs JS), **how big it is** (KB vs GB), **how long it lives** (tab vs forever), and **whether it can block the UI** (sync vs async).",
  explain: [
    "Start with **cookies**: they are tiny (`~4 KB` per cookie) and **ride along automatically** on matching HTTP requests. That makes them the gold standard for **session IDs** when marked **`HttpOnly; Secure; SameSite=Lax`** — JavaScript can't steal an `HttpOnly` cookie via XSS, and `SameSite` defends against CSRF. Never stuff big app state into cookies, because you pay the upload bandwidth tax on *every* request (even tiny API calls).",
    "Next are the **Web Storage twins**: **`localStorage`** and **`sessionStorage`**. Both store **`~5 MB` of strings only**, both run **synchronously on the main thread** (large `JSON.parse` calls drop frames), and both are **readable by any JS** on the page (never store secrets or access tokens there if XSS is possible). The key difference is lifetime & scope: `localStorage` persists across restarts and is shared across same-origin tabs (firing the `storage` event in sibling tabs), while `sessionStorage` dies when its **single tab** closes.",
    "Finally, **IndexedDB** is the browser's real **asynchronous database** — storing structured JS objects, `Blob`s, and indexes (hundreds of MB to GBs depending on disk quota) without blocking the UI thread. Pair IndexedDB with the **Cache API** (inside Service Workers) for true offline-first apps."
  ],
  steps: [
    [
      "Check if the **server** needs it on every request",
      "If yes — like a session ID or CSRF token — put it in a **Cookie** (keep it under `4 KB`).",
      "Cookies are the **only** store that supports **`HttpOnly`** (invisible to XSS JavaScript)."
    ],
    [
      "Lock down cookie attributes properly",
      "Set **`HttpOnly`**, **`Secure`** (HTTPS only), and **`SameSite=Lax`** (or `Strict` for sensitive ops).",
      "Prevents JS token theft (`HttpOnly`), network sniffing (`Secure`), and most CSRF (`SameSite`)."
    ],
    [
      "Use **`localStorage`** only for tiny, public prefs",
      "Good for UI theme (`dark`), table density, or `dismissedBanner=true` — always wrap reads/writes in **`try/catch`**.",
      "Private mode, disabled storage, or `QuotaExceededError` throw synchronously and crash unguarded apps."
    ],
    [
      "Use **`sessionStorage`** for single-tab temporary state",
      "Multi-step wizard progress, in-flight filter drafts, or one-time OAuth `state`/`code_verifier` (with immediate cleanup).",
      "Two tabs running different wizards won't stomp on each other's state."
    ],
    [
      "Move big / structured / offline data to **IndexedDB**",
      "Store cached feeds, offline drafts, search indexes, and `Blob`s asynchronously with indexes and transactions.",
      "Avoids blocking the main thread and skips `JSON.stringify` bloat (uses Structured Clone Algorithm)."
    ],
    [
      "Handle eviction, cross-tab sync, and logouts cleanly",
      "Listen to `window.addEventListener('storage', ...)` or use **`BroadcastChannel`** across tabs; wipe user data on logout.",
      "Prevents stale private data leaking to the next person sharing the same device."
    ]
  ],
  detail: {
    gives: "Fast, safe, properly-sized client persistence with zero accidental bandwidth bloat or main-thread jank.",
    not: "Nothing in the browser is permanent forever — users can clear site data, and browsers can evict storage under low disk pressure."
  },
  tables: [
    {
      at: 5,
      title: "Browser storage options compared side by side",
      head: ["Storage", "Typical limit", "Sent on HTTP?", "API & thread", "Lifetime", "Best for"],
      rows: [
        ["**Cookie**", "~4 KB / cookie", "**Yes** (auto)", "Sync (blocked if `HttpOnly`)", "Session or `Max-Age`", "**Auth session IDs**, consent cookie"],
        ["**`localStorage`**", "~5 MB / origin", "No", "Sync strings only", "Until cleared", "Theme, small UI prefs"],
        ["**`sessionStorage`**", "~5 MB / origin", "No", "Sync strings only", "**One tab** only", "Wizard drafts, tab-scoped UI"],
        ["**IndexedDB**", "Huge (% of disk)", "No", "**Async** structured + Blobs", "Until cleared / evicted", "Offline docs, cached entities"],
        ["**Cache API**", "Shared origin quota", "No (SW reads it)", "**Async** Req → Res", "Until cleared / evicted", "Offline assets, SW caching"]
      ],
      note: "Cookie **path/domain** scoping controls *which* requests attach the cookie — host-only cookies are safest."
    }
  ],
  more: {
    3: {
      how: "Wrap `localStorage` safely so quota errors or restricted environments never crash your app:",
      lang: "js",
      code: "function safeSet(key, value) {\n  try {\n    localStorage.setItem(key, JSON.stringify(value));\n    return true;\n  } catch (err) {\n    // QuotaExceededError or SecurityError (blocked storage)\n    return false;\n  }\n}\nconsole.log('has helper:', typeof safeSet);",
      out: "has helper: function",
      see: "One unguarded `localStorage.setItem` in Safari privacy/restricted modes or a full quota can crash an entire React render.",
      trade: "Slightly more boilerplate, zero surprise runtime crashes."
    }
  },
  staff: [
    "**Failure mode: cookie upload bloat.** On `trips.example`, storing 20 KB of preferences in cookies forces every `fetch('/api/ping')` to re-upload 20 KB over mobile uplinks — keep cookies tiny and reserve them for auth session IDs.",
    "**Trade-off: `localStorage` simplicity vs sync blocking.** Reading and `JSON.parse`-ing large blobs runs synchronously on the main thread, dropping frames; wrap reads/writes in `try/catch` for `QuotaExceededError` and move large datasets to IndexedDB.",
    "**Shared-device privacy:** on logout, explicitly wipe IndexedDB, Cache API, and user keys in `localStorage`, and notify sibling tabs with `BroadcastChannel`.",
    "**Developer ergonomics:** raw IndexedDB uses verbose event-based requests; teams typically wrap it with small helpers like `idb` or `Dexie.js`."
  ],
  deeper: {
    titles: [
      "Cookies: `HttpOnly`, `Secure`, `SameSite` & cookie bloat",
      "`localStorage` main-thread blocking & `QuotaExceededError`",
      "IndexedDB Structured Clone vs `JSON.stringify`",
      "Cache API + `BroadcastChannel` for offline & multi-tab sync"
    ],
    next: ["same-origin-cors", "http-caching-etag", "design-offline-first-app"]
  },
  practice: {
    title: "Quick placement cheat sheet",
    after: 1,
    points: [
      ["Auth session ID", "`HttpOnly; Secure; SameSite=Lax` cookie — invisible to JS."],
      ["Dark mode / sidebar state", "`localStorage` wrapped in `try/catch` (non-sensitive, tiny)."],
      ["Offline notes / huge cache", "**IndexedDB** (structured async) + **Cache API** (HTTP responses)."]
    ]
  },
  senior: {
    layers: {
      title: "Choosing storage by data shape & threat model",
      head: ["Data", "Choose", "Why"],
      rows: [
        ["Session token", "`HttpOnly` Cookie", "Blocks XSS JS reads + auto-sent safely with `SameSite`"],
        ["Theme / collapsed nav", "`localStorage`", "Tiny, non-secret, persists across restarts"],
        ["Per-tab form step", "`sessionStorage`", "Isolates duplicate open tabs cleanly"],
        ["Offline inbox / images", "IndexedDB + Cache API", "Async, large quota, binary/Blob friendly"]
      ],
      note: "Never treat client storage as tamper-proof — the user/attacker owns the browser."
    },
    groups: [
      [
        "Security rule",
        [
          ["Tokens in `localStorage`", "Any single XSS script (`npm` compromise, unsafe HTML) reads **`localStorage.getItem('token')`** and exfiltrates it instantly."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Application tab → inspect **Cookies**, **Local/Session Storage**, **IndexedDB**, **Storage quota** (`navigator.storage.estimate()`)."
    ],
    code: {
      lang: "js",
      src: "const { usage, quota } = await navigator.storage.estimate();\nconsole.log(`${(usage / 1e6).toFixed(1)} MB used of ${(quota / 1e6).toFixed(0)} MB`);",
      see: "Real browser quotas vary by device free disk space — never assume a fixed number for IndexedDB."
    },
    add: "Senior answers highlight **`HttpOnly; Secure; SameSite` cookies for auth**, **sync main-thread + `try/catch` traps on `localStorage`**, **per-tab isolation in `sessionStorage`**, **IndexedDB + Cache API for offline**, **cookie upload bloat**, and **clearing user stores on logout**."
  },
  sources: [
    ["MDN: Using HTTP Cookies", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"],
    ["MDN: Web Storage API (`localStorage` / `sessionStorage`)", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API"],
    ["MDN: IndexedDB API", "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API"],
    ["MDN: Storage quotas and eviction criteria", "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria"]
  ],
  code: `// Safe tiny preference store + cross-tab sync helper
function readPref(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writePref(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Broadcast logout/theme changes across all open tabs cleanly
function createTabBus(name, onMessage) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const ch = new BroadcastChannel(name);
  ch.addEventListener("message", e => onMessage(e.data));
  return msg => ch.postMessage(msg);
}

console.log(readPref("missing", "light"));`,
  walk: [
    "`readPref` and `writePref` wrap `localStorage` in **`try/catch`** so private/quota failures degrade cleanly instead of crashing.",
    "`JSON.parse` is only safe for **small** prefs — big blobs block the main thread and belong in **IndexedDB**.",
    "`BroadcastChannel` syncs open tabs (e.g., logout or theme changes) cleanly without polling or abusing `localStorage` events.",
    "Remember: `storage` event fires only in **sibling** tabs, not the tab that performed the write."
  ],
  blocks: {
    main: ["js", "Safe localStorage wrapper + BroadcastChannel bus"],
    intro: "Test a pure storage-selector decision helper right in Node/Console:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Storage selector logic",
        src: "function pickStorage({ isAuthSecret, tabOnly, sizeKB, isHttpResponse }) {\n  if (isAuthSecret) return 'HttpOnly Cookie';\n  if (isHttpResponse) return 'Cache API';\n  if (sizeKB > 100) return 'IndexedDB';\n  return tabOnly ? 'sessionStorage' : 'localStorage';\n}\nconsole.log(pickStorage({ isAuthSecret: true, tabOnly: false, sizeKB: 1, isHttpResponse: false }));\nconsole.log(pickStorage({ isAuthSecret: false, tabOnly: true, sizeKB: 4, isHttpResponse: false }));\nconsole.log(pickStorage({ isAuthSecret: false, tabOnly: false, sizeKB: 2500, isHttpResponse: false }));",
        out: "HttpOnly Cookie\nsessionStorage\nIndexedDB",
        notes: [
          "One crisp rule separates **secrets**, **HTTP responses**, **large objects**, **tab drafts**, and **tiny global prefs**."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting the sliders for `trips.example`, predict where a 10 KB session secret vs a 2 MB offline itinerary belongs.",
    controls: [
      { id: "secret", label: "Auth/session secret? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "size", label: "Size (KB)", min: 1, max: 5000, value: 10 },
      { id: "tab", label: "Single tab only? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.secret) return "Pick: <b class='is-good'>HttpOnly; Secure; SameSite=Lax Cookie</b> (invisible to JS, keep &lt;4 KB).";
      if (v.size > 100) return `Pick: <b class='is-info'>IndexedDB</b> (${v.size} KB is async &amp; avoids blocking main thread).`;
      if (v.tab) return "Pick: <b class='is-warn'>sessionStorage</b> (isolated to this tab, cleared on close).";
      return "Pick: <b class='is-accent'>localStorage</b> (tiny persistent UI pref — wrap in try/catch).";
    }
  },
  exercises: [
    [
      "Why shouldn't you store a 50 KB user profile JSON inside a cookie?",
      "What happens on every API call and image request to that domain?",
      "HTTP overhead.",
      "The browser **auto-sends that 50 KB cookie on every matching request**, wasting mobile upload bandwidth (and most servers reject oversized headers with `431` / `400`)."
    ],
    [
      "Two tabs are open on the same checkout wizard. Why use `sessionStorage` instead of `localStorage`?",
      "What breaks if both tabs share the same `localStorage` key?",
      "Scope.",
      "`localStorage` is shared across tabs so Tab 2 **overwrites** Tab 1's cart/step `sessionStorage` isolates each tab."
    ],
    [
      "Why is `JSON.parse(localStorage.getItem('big'))` bad for INP/smooth scrolling?",
      "Think about the main thread.",
      "Sync vs async.",
      "`localStorage` reads + `JSON.parse` run **synchronously on the main thread**, blocking input handling and frames. Use **IndexedDB** (async)."
    ]
  ],
  myths: [
    ["`localStorage` is safe for JWT access tokens.", "False — **any XSS** script can read `localStorage` in one line. Prefer **`HttpOnly` cookies**."],
    ["Cookies are only for auth and never hurt performance.", "Every matching request **uploads all cookies** — bloated cookies slow mobile requests and hit size limits."],
    ["`sessionStorage` shares data between tabs in the same browser window.", "False — it is **strictly per-tab** (and dies when that tab closes)."],
    ["`localStorage` is asynchronous so big JSON won't freeze the UI.", "False — `localStorage` is **100% synchronous** on the main thread."],
    ["IndexedDB data can never be deleted by the browser.", "False — browsers can **evict** origin storage under disk pressure unless persistent storage is granted."]
  ],
  mistakes: [
    "Storing sensitive auth tokens in `localStorage` without understanding XSS exposure.",
    "Forgetting `try/catch` around `localStorage.getItem/setItem`.",
    "Leaving user-specific IndexedDB/Cache API entries behind after logout.",
    "Stuffing large JSON blobs into cookies or `localStorage`."
  ],
  say: "On `trips.example`, I choose browser storage by who reads it, sensitivity, size, and lifetime. Cookies (~4 KB, auto-sent on HTTP) are the only store supporting `HttpOnly`, so session IDs belong in `HttpOnly; Secure; SameSite=Lax` cookies. `localStorage` (~5 MB, sync strings, wrapped in `try/catch`) holds tiny non-secret preferences like theme; `sessionStorage` isolates per-tab booking drafts. Large offline itineraries and Blobs belong in async IndexedDB, and HTTP responses inside a Service Worker use the Cache API. On logout I clear user stores so shared devices never leak data.",
  follow: [
    "For cross-tab sync like propagating logout or theme changes immediately, BroadcastChannel is cleaner than abusing the localStorage storage event — and note the storage event only fires in sibling tabs, never the tab that wrote.",
    ["Why does `HttpOnly` stop XSS from stealing a cookie?", "JS cannot read `document.cookie` for `HttpOnly` cookies — though an attacker with XSS can still *make requests as the user* while on the page, it prevents exfiltrating the long-lived token."],
    ["What is the difference between **IndexedDB** and the **Cache API**?", "IndexedDB stores **structured JS data/objects/Blobs** with indexes and transactions; Cache API stores **HTTP `Request → Response` pairs** (assets, JSON responses) for Service Workers."],
    ["Does the `storage` event fire in the tab that called `localStorage.setItem`?", "**No.** Only in **other** open same-origin tabs."],
    ["When does `sessionStorage` clear?", "When that specific **tab or page session closes** (survives page reloads)."]
  ],
  check: [
    ["What breaks if `trips.example` stores a 50 KB user profile JSON inside a cookie?", "The browser re-uploads all 50 KB on every matching HTTP request, hurting mobile upload speed and risking `431` / `400` header-size rejections."],
    ["Why do two open booking tabs on `trips.example` overwrite each other when wizard state sits in `localStorage` instead of `sessionStorage`?", "`localStorage` is shared across all same-origin tabs, whereas `sessionStorage` isolates each tab independently."]
  ],
  quiz: [
    ["Why does `JSON.parse(localStorage.getItem('big'))` hurt INP on `trips.example`?", "`localStorage` reads and `JSON.parse` run synchronously on the main thread, blocking frames and input handling; use async IndexedDB."],
    ["When should you choose IndexedDB over the Cache API for offline mode on `trips.example`?", "Use IndexedDB for structured JS objects, queries, and drafts; use the Cache API for HTTP `Request → Response` pairs inside a Service Worker."],
    ["What goes wrong if you call `localStorage.setItem()` without `try/catch`?", "Restricted privacy modes or `QuotaExceededError` throw synchronously and can crash your React render."],
    ["Why must logout explicitly clear IndexedDB and Cache API on shared laptops?", "Cookies alone do not wipe client-side caches, so the next person signing in could briefly see the previous user's itineraries."]
  ],
  keys: [
    "**Cookie (`~4 KB`, auto-sent):** best for auth sessions with **`HttpOnly; Secure; SameSite=Lax`**.",
    "**`localStorage` (`~5 MB`, sync strings):** tiny non-secret cross-session prefs (+ **`try/catch`**).",
    "**`sessionStorage` (`~5 MB`, sync strings):** **per-tab** temporary state (survives refresh).",
    "**IndexedDB / Cache API (async, large):** structured offline data vs HTTP `Request→Response` cache."
  ],
  moreKeys: [
    "Avoid cookie bloat (every byte uploads on every matching request).",
    "Wipe user-specific client caches on logout; use `BroadcastChannel` for tab sync."
  ],
  rule: "Put secrets in `HttpOnly` cookies, tiny prefs in Web Storage, big offline data in IndexedDB, and HTTP responses in Cache API.",
  portal: {
    good: [
      "Cookies: ~4 KB, auto-sent, **`HttpOnly; Secure; SameSite`** for sessions.",
      "`localStorage`/`sessionStorage`: ~5 MB sync strings; IndexedDB/Cache API: async large offline stores."
    ],
    code: {
      lang: "js",
      tags: ["browser", "storage", "security"],
      src: "try { localStorage.setItem('theme', JSON.stringify('dark')); } catch {}\n// Auth session stays in HttpOnly; Secure; SameSite=Lax cookie (server-set!)"
    }
  }
});
