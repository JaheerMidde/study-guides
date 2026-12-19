registerGuide("same-origin-cors", {
  id: "same-origin-cors",
  track: "design",
  order: 5,
  level: "Easy",
  title: "Same-origin policy and CORS: why the request failed and how to fix it properly",
  concepts: ["security", "networking", "http", "browser"],
  goal: "You will be able to explain **exactly what defines an Origin (`scheme + host + port`)**, **why CORS errors exist** (browser security, NOT server rejection!), **when a preflight `OPTIONS` request fires**, **how credentials/cookies interact with `*`**, and **the proper production fixes** (allowlist, `OPTIONS 204`, same-origin reverse proxy / BFF) — **never** `mode: 'no-cors'` or `*` with credentials!",
  expects: "Classic Easy/Medium interview staple! Interviewers listen immediately for **3 myths busted**: (1) **CORS is enforced by the *browser*, NOT `curl`/Postman**; (2) **`Access-Control-Allow-Origin: *` CANNOT be combined with `credentials: 'include'`**; (3) **`mode: 'no-cors'` does NOT 'fix' CORS** (it returns an unreadable opaque response!).",
  ask: [
    "What exact **3 parts** define an **Origin**?",
    "Why does my request work in **Postman / `curl`**, yet **fail with a CORS error in Chrome**?",
    "When does the browser send a **preflight `OPTIONS`** request?",
    "How do you send **cookies** cross-origin safely — and why does `Allow-Origin: *` fail?"
  ],
  words: [
    ["Origin (3-tuple)", "**`scheme` + `host` + `port`** — ALL three must match! `https://a.com` ≠ `http://a.com`, `https://a.com:3000` ≠ `https://a.com:4000`, `app.a.com` ≠ `api.a.com`!"],
    ["Same-Origin Policy (SOP)", "Browser security boundary stopping `evil.com`'s JS from reading private data returned by `bank.com` using your logged-in cookies!"],
    ["**CORS** (Cross-Origin Resource Sharing)", "Opt-in HTTP response headers allowing a **server** to explicitly tell **browsers** which foreign origins are permitted to read the response."],
    ["**Preflight `OPTIONS`** request", "Automatic safety check the browser sends *before* non-simple cross-origin requests (e.g. `PUT`/`DELETE`, `Content-Type: application/json`, custom `Authorization` header!)."],
    ["Simple request", "`GET`/`HEAD`/`POST` with safe headers and `Content-Type` in (`form-urlencoded`, `multipart`, `text/plain`) — skips preflight (**still checks CORS response header!**)."],
    ["`Access-Control-Allow-Origin`", "Exact allowed origin (e.g. `https://app.example.com`). Can be `*` **only** for public unauthenticated responses (never with credentials!)."],
    ["`Access-Control-Allow-Credentials: true`", "Required on the **server** alongside `fetch(..., { credentials: 'include' })` on the **client** to send/read cookies cross-origin."],
    ["`Vary: Origin`", "Mandatory whenever the server echoes back a dynamic allowlisted `Origin` — otherwise CDNs cache Origin A's header and break Origin B!"],
    ["`Access-Control-Max-Age`", "Tells the browser how many seconds to **cache the preflight `OPTIONS` response** (cuts extra RTT latency dramatically!)."],
    ["`mode: 'no-cors'` trap", "Browser fetch option that silences the red console error by returning an **opaque unreadable response (`status: 0`)** — **never fixes an API call!**"],
    ["Same-origin proxy / BFF", "Serving `/api/*` under the **same origin** (`app.example.com/api`) via reverse proxy/Next.js rewrites — **eliminates CORS + preflight latency completely!**"],
    ["CORS ≠ CSRF defense", "CORS only stops reading *responses*; a malicious site can still *send* a simple `POST` (why **`SameSite`** cookies + CSRF tokens are still required!)."]
  ],
  like: [
    "A hotel guest card and two neighboring buildings",
    "This explains why Postman succeeds AND why CORS protects *users*, not servers!",
    [
      ["Why `curl` / Postman works", "CORS is a **browser rule** protecting a logged-in human's cookies — `curl` doesn't have a random malicious tab open!"],
      ["Why `mode: 'no-cors'` is a fake fix", "It grabs the envelope and **locks it in an opaque black box** — zero console error, zero ability to read the JSON!"],
      ["Same-origin reverse proxy (`/api`)", "Connecting both buildings with one **internal hallway** (`app.com` → `app.com/api`) — zero crossing the street, zero `OPTIONS` preflight!"]
    ]
  ],
  flow: [
    "Compare request URL vs page URL: **same `scheme + host + port`?** -> Same-origin (done!)",
    "Cross-origin + **non-simple** (`JSON`, `Authorization`, `PUT`/`DELETE`)? -> Browser sends **`OPTIONS` preflight**!",
    "Server responds **`204`** with **`Allow-Origin` (exact allowlist!)**, `Allow-Methods`, `Allow-Headers`, `Max-Age`",
    "Browser sends real request -> **checks `Allow-Origin`** (and `Allow-Credentials: true` if cookies!)",
    "Missing header? **Browser blocks JS from reading response** (note: **server STILL ran the request!**)"
  ],
  who: ["scheme+host+port", "browser enforced", "`OPTIONS` preflight", "no `*` w/ creds", "BFF proxy"],
  read: "CORS is **browser-enforced opt-in**: match exact **`Origin` (`scheme+host+port`)**, never pair **`*` with credentials**, add **`Vary: Origin`**, or route `/api` through a **same-origin proxy/BFF**!",
  explain: [
    "Two URLs share the same **Origin** only when **`scheme` (`https`), `host` (`app.com`), AND `port` (`:443`)** all match! The **Same-Origin Policy** stops `evil.com`'s JS from calling `fetch('https://bank.com/balance')` and reading your private JSON. **CORS** is how `bank.com` tells the browser *'yes, `https://app.bank.com` is allowed to read this!'*. **That's why `curl`/Postman always work** — CORS is enforced by **browsers**, not servers!",
    "When a cross-origin request is **non-simple** (uses `PUT`/`PATCH`/`DELETE`, `Content-Type: application/json`, or custom headers like `Authorization`), the browser **automatically sends a preflight `OPTIONS` request first** asking permission. Simple `GET`/`POST` skips preflight — **meaning a mutating simple `POST` STILL hits your server** even if the browser hides the response! (Which is why **CORS does NOT replace CSRF protection**!)",
    "Fix CORS properly on the **server** (never with `mode: 'no-cors'`, browser extensions, or reflecting arbitrary `Origin` blindly!): validate `req.headers.origin` against an **explicit allowlist**, return exact **`Access-Control-Allow-Origin` + `Vary: Origin`**, return **`Allow-Credentials: true`** for cookies (**cannot use `*`!**), cache preflight with **`Access-Control-Max-Age`**, **OR** best of all in modern web apps: mount `/api` behind a **same-origin reverse proxy / BFF** (`app.com/api`) so there's zero CORS and zero `OPTIONS` latency!"
  ],
  steps: [
    [
      "Check the exact 3-part Origin match",
      "`https://app.com` vs `http://app.com` (different **scheme**), vs `https://api.app.com` (different **host**), vs `https://app.com:8443` (different **port**) — **all three are cross-origin!**",
      "People often compare only the domain, and then wonder why another port is blocked."
    ],
    [
      "Explain why it works in Postman/`curl` yet fails in Chrome",
      "The server received and executed the request — **the browser withheld the response** from JavaScript because required `Access-Control-*` headers were missing or mismatched!",
      "It shows that CORS is a rule of the browser and not of the server, so you look in the right place."
    ],
    [
      "Know when **Preflight `OPTIONS`** fires (+ cache it!)",
      "Triggers for `PUT`/`PATCH`/`DELETE`, `Content-Type: application/json`, or custom headers (`Authorization`, `X-Trace-Id`). Server responds **`204 No Content`** with `Allow-Origin`, `Allow-Methods`, `Allow-Headers`, and **`Access-Control-Max-Age: 86400`** (avoids doubling RTT on every API call!).",
      "A failing or slow preflight blocks the real request, and caching it saves a round trip."
    ],
    [
      "Fix **authenticated / cookie** requests safely",
      "Client: `fetch(url, { credentials: 'include' })`. Server: **`Access-Control-Allow-Credentials: true`** + **exact allowlisted origin** (NEVER `*` — browsers reject `*` + credentials!). Always include **`Vary: Origin`** so CDNs don't mix origins!",
      "Cookies identify a user, so the browser demands that the server names exactly who may read the answer."
    ],
    [
      "Reject the 3 dangerous/broken 'fixes'",
      "1. **`mode: 'no-cors'`** -> returns unreadable opaque response (`status: 0`, broken!). 2. **Blindly echoing `req.headers.origin` with `Allow-Credentials: true`** -> **catastrophic security hole** (lets `evil.com` steal every user's API data!). 3. **Chrome disable-CORS extension** -> works only on your laptop!",
      "These appear in many search results. One hides the error, and the others open a security hole."
    ],
    [
      "Consider the cleanest architecture: **Same-Origin Proxy / BFF**",
      "Proxy `/api/*` from `app.example.com/api/*` (via CDN, Nginx, Vite dev `server.proxy`, or Next.js rewrites). Now requests are **100% same-origin** — zero CORS errors, zero preflight `OPTIONS` latency, and easy **`SameSite=Lax` `HttpOnly` cookies**!",
      "If everything comes from one origin, there is no CORS problem left to solve."
    ]
  ],
  detail: {
    gives: "Exact CORS debugging in 30 seconds, zero insecure origin reflection, faster API calls (cached preflights / BFF proxy), and solid cookie security.",
    not: "CORS is **not** a backend auth mechanism or CSRF defense — attackers can bypass CORS trivially with `curl` or a simple `<form>` `POST`!"
  },
  tables: [
    {
      at: 4,
      title: "Right vs Wrong ways to 'fix' a CORS error",
      head: ["Attempt", "Works?", "Safe?"],
      rows: [
        ["**Server allowlist + `Vary: Origin`**", "**Yes**", "**Yes**"],
        ["**Same-origin reverse proxy / BFF (`/api`)**", "**Yes (no preflight!)**", "**Best!**"],
        ["`Allow-Origin: *` + `credentials: 'include'`", "**NO (blocked by browser!)**", "N/A"],
        ["Echoing ANY `Origin` + `Allow-Credentials: true`", "Yes", "**NO! Critical vuln (evil.com reads PII!)**"],
        ["Client `fetch(url, { mode: 'no-cors' })`", "**NO (opaque `status: 0`!)**", "N/A"]
      ],
      note: "Always set **`Vary: Origin`** whenever `Access-Control-Allow-Origin` changes dynamically per request!"
    }
  ],
  more: {
    1: {
      how: "Verify exact Origin equality checks in plain Node JS:",
      lang: "js",
      code: "const isSameOrigin = (a, b) => new URL(a).origin === new URL(b).origin;\nconsole.log('same:', isSameOrigin('https://app.com/a', 'https://app.com/b'));\nconsole.log('diff scheme:', isSameOrigin('https://app.com', 'http://app.com'));\nconsole.log('diff subdomain:', isSameOrigin('https://app.com', 'https://api.app.com'));\nconsole.log('diff port:', isSameOrigin('https://app.com:3000', 'https://app.com:4000'));",
      out: "same: true\ndiff scheme: false\ndiff subdomain: false\ndiff port: false",
      see: "All 3 (`scheme`, `host`, `port`) must match identically — otherwise it is **cross-origin**!"
    }
  },
  staff: [
    "**Don't forget CORS errors on `500` responses!** Many servers configure CORS middleware *after* auth/error handlers — so when an API throws `401` or `500`, the error response **lacks `Access-Control-Allow-Origin`**, disguising a real backend crash as a confusing `'CORS error'` in Chrome!",
    "**Watch `Access-Control-Expose-Headers`:** JS `res.headers.get('X-Request-Id')` returns `null` cross-origin unless the server explicitly lists `Access-Control-Expose-Headers: X-Request-Id`!",
    "**Notice `Vary: Origin` with CDNs:** missing `Vary: Origin` when serving `app.a.com` and `app.b.com` caches `app.a.com`'s CORS header globally and randomly breaks `app.b.com`!",
    "**CORS does NOT protect against CSRF:** a malicious page's `<form method='POST'>` bypasses preflight and executes on your server even if the attacker can't read the response!"
  ],
  deeper: {
    titles: [
      "Why `500` / `401` responses often masquerade as 'CORS errors'",
      "Why reflecting arbitrary `Origin` + `Allow-Credentials: true` leaks PII",
      "Same-origin BFF proxy eliminating preflight RTTs & simplifying cookies",
      "Why CORS does NOT replace CSRF protection (`SameSite`)"
    ],
    next: ["cdn-cache-key", "http-caching-etag", "security-basics"]
  },
  practice: {
    title: "30-second CORS debug checklist",
    after: 1,
    points: [
      ["Check Network → Status", "Did the server return `401`/`500` without CORS headers (fake CORS error!)?"],
      ["Check `OPTIONS` preflight", "Did it return `204` with matching `Allow-Origin`, `Allow-Methods`, `Allow-Headers`?"],
      ["Check credentials", "Never pair `*` with `Allow-Credentials: true`; always include `Vary: Origin`!"]
    ]
  },
  senior: {
    layers: {
      title: "CORS rules & production fixes",
      head: ["Concern", "Exact rule"],
      rows: [
        ["Origin tuple", "`scheme + host + port` (all 3 must match!)"],
        ["Enforcer", "**Browser** (protects users' cookies — NOT `curl` or server security!)"],
        ["Preflight `OPTIONS`", "Fires for `PUT`/`DELETE`, `application/json`, `Authorization`; cache via `Max-Age`"],
        ["Credentials / Cookies", "Exact **allowlisted `Origin`** + `Allow-Credentials: true` + **`Vary: Origin`** (NEVER `*`!)"],
        ["Best architecture", "**Same-origin reverse proxy / BFF** (`/api/*`) — 0 CORS, 0 preflight RTT!"]
      ],
      note: "Never blindly reflect `req.headers.origin` — **always validate against an explicit allowlist**!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Custom response headers unreadable", "Cross-origin JS can only read safe headers unless the server sends **`Access-Control-Expose-Headers`**!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** verify `OPTIONS` returns `204`, `Access-Control-Allow-Origin` matches exact origin, `Vary: Origin` is present, and real `4xx/5xx` errors keep CORS headers!"
    ],
    code: {
      lang: "js",
      src: "const ALLOW = new Set(['https://app.example.com', 'https://admin.example.com']);\nconst checkOrigin = (o) => (ALLOW.has(o) ? o : null);\nconsole.log('allowed:', checkOrigin('https://app.example.com'), '| evil:', checkOrigin('https://evil.com'));",
      see: "`allowed: https://app.example.com | evil: null` — explicit allowlist, NEVER blind reflection!"
    },
    add: "Senior engineers explain **3-part Origin + browser enforcement**, catch **fake CORS errors on `500` responses**, warn against **blind `Origin` reflection** and **`mode: 'no-cors'`**, add **`Vary: Origin` + `Expose-Headers` + `Max-Age`**, note **CORS ≠ CSRF defense**, and favor **same-origin BFF proxies**."
  },
  sources: [
    ["MDN: Cross-Origin Resource Sharing (CORS)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS"],
    ["MDN: Same-Origin Policy", "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy"],
    ["MDN: `Vary` Header with CORS", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin#cors_and_caching"]
  ],
  code: `// Safe Express/Node CORS middleware: explicit allowlist + Vary: Origin + preflight cache!
const ALLOWED_ORIGINS = new Set([
  'https://app.example.com',
  'https://staging.example.com',
]);

export function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin); // exact match (NEVER '*' w/ creds!)
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin'); // CRITICAL for CDN caching!
    res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id');
  }

  // Handle preflight OPTIONS BEFORE auth middleware!
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400'); // cache preflight 24h!
    res.statusCode = 204;
    return res.end();
  }
  next();
}`,
  walk: [
    "Validates `origin` against an **explicit `Set` allowlist** — never reflects arbitrary origins (which creates a critical PII-theft hole!).",
    "Sets **`Vary: Origin`** so shared CDNs never mix CORS headers across allowed origins.",
    "Sets **`Access-Control-Expose-Headers`** so frontend JS can read diagnostic headers like `X-Request-Id`.",
    "Responds to **`OPTIONS` preflight BEFORE auth middleware** with `204` + `Max-Age: 86400` (and keep CORS headers attached on `4xx`/`5xx` error responses too!)."
  ],
  blocks: {
    main: ["javascript", "Safe server-side CORS middleware (allowlist + Vary + preflight)"],
    intro: "Even cleaner in Vite / Next.js apps: eliminate cross-origin completely with a same-origin proxy:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Zero-CORS alternative: same-origin proxy (next.config.js / Vite)",
        src: "// Browser calls /api/orders (SAME origin!) -> server proxies to internal API!\n// next.config.js:\n// async rewrites() { return [{ source: '/api/:path*', destination: 'https://api.internal/:path*' }]; }",
        notes: [
          "Eliminates CORS errors, eliminates `OPTIONS` preflight RTTs, AND unlocks simple `SameSite=Lax` `HttpOnly` cookies!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "allowOrigin", label: "Server Allow-Origin (0=missing, 1=*, 2=exact allowlist)", min: 0, max: 2, value: 2 },
      { id: "withCreds", label: "credentials: 'include'? (1=yes, 0=no)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.allowOrigin === 0) return "<b style='color:#f87171'>BLOCKED by browser!</b> Missing <code>Access-Control-Allow-Origin</code> header.";
      if (v.allowOrigin === 1 && v.withCreds) return "<b style='color:#f87171'>BLOCKED by browser!</b> <code>Allow-Origin: *</code> is FORBIDDEN when sending cookies/credentials!";
      if (v.allowOrigin === 1) return "<b style='color:#4ade80'>ALLOWED</b> (public unauthenticated data only — no cookies!).";
      return "<b style='color:#4ade80'>ALLOWED & SAFE!</b> Exact allowlisted origin + <code>Allow-Credentials: true</code> + <code>Vary: Origin</code>.";
    }
  },
  exercises: [
    [
      "Why did `fetch('https://api.a.com', { mode: 'no-cors' })` still break?",
      "The red CORS console error vanished, yet `await res.json()` throws *'Unexpected end of input'*! Why?",
      "What does `no-cors` return?",
      "An **opaque response** (`status: 0`, unreadable body!) — `mode: 'no-cors'` **never** grants permission to read cross-origin API JSON!"
    ],
    [
      "Spot the critical security hole",
      "A dev 'fixes' CORS by writing: `res.setHeader('Access-Control-Allow-Origin', req.headers.origin); res.setHeader('Access-Control-Allow-Credentials', 'true');`. Why is this P0?",
      "What if `evil.com` calls your API?",
      "It allows **literally any website on earth (`evil.com`)** to make authenticated requests with your users' cookies and **steal all their private data!** Always validate against an allowlist!"
    ],
    [
      "Why did a `500` crash show up as a CORS error?",
      "A valid origin suddenly gets a red CORS error **only** on one broken endpoint. What's the real issue?",
      "Where did CORS headers run?",
      "The server's unhandled `500` error response **bypassed the CORS middleware**, returning no `Access-Control-Allow-Origin` header — check the Network tab Status code!"
    ]
  ],
  myths: [
    ["CORS stops hackers from calling your API with `curl` or Python.", "False! CORS is enforced **by browsers only** to protect users' cookies — always enforce Auth/AuthZ on the server!"],
    ["`Access-Control-Allow-Origin: *` works with `credentials: 'include'`.", "Forbidden by the spec — browsers **block** `*` whenever credentials/cookies are sent!"],
    ["Setting `mode: 'no-cors'` in `fetch()` fixes a CORS error.", "Produces an **unreadable opaque response (`status: 0`)** — fix headers on the **server** (or proxy)!"],
    ["CORS protects your server from CSRF attacks.", "A malicious `<form>` `POST` skips preflight and **still mutates your server** — use **`SameSite`** cookies + CSRF tokens!"],
    ["If CORS blocked the response, the server didn't execute the request.", "For **simple** requests (`GET`/`POST`), the server **did execute it** — the browser merely hid the response from JS!"]
  ],
  mistakes: [
    "Echoing `req.headers.origin` blindly without an allowlist check.",
    "Omitting `Vary: Origin` on dynamic allowlisted CORS responses (CDN cache bug!).",
    "Using `mode: 'no-cors'` or a browser extension instead of fixing the server/proxy.",
    "Running auth checks *before* `OPTIONS` preflight (preflight carries NO cookies/auth token!)."
  ],
  say: "An Origin is scheme plus host plus port — all three must match. The Same-Origin Policy stops evil sites from reading private responses using your browser's cookies, and CORS is the server's opt-in header contract telling browsers which foreign origins may read — which is why curl and Postman succeed while Chrome blocks. Non-simple requests like JSON POST, PUT/DELETE or Authorization trigger an OPTIONS preflight that should return 204 before auth middleware, cached via Access-Control-Max-Age. I fix CORS on the server with an explicit origin allowlist, Vary: Origin for CDNs, Expose-Headers if JS reads custom headers, and never pair wildcard * with credentials or blindly reflect arbitrary origins — and I reject mode: 'no-cors', which returns an unreadable opaque response. Best of all, routing /api through a same-origin proxy or BFF removes CORS and preflight latency altogether.",
  follow: [
    "One super common debugging trap is a backend 401 or 500 error that bypasses CORS middleware and shows up as a fake CORS error in Chrome — so I always check the raw status code first, and remember CORS never replaces CSRF defense.",
    ["Why does `Allow-Origin: *` fail with `credentials: 'include'`?", "Browsers forbid wildcard origins with cookies/auth credentials — return the exact allowlisted origin plus `Access-Control-Allow-Credentials: true` and `Vary: Origin`."],
    ["Why must `OPTIONS` preflight run **before** auth middleware?", "Preflight requests do **not** include cookies or `Authorization` headers, so auth middleware rejects them with `401` and breaks CORS."],
    ["Why is `mode: 'no-cors'` useless for JSON APIs?", "It silences the console error by returning an **opaque, unreadable response (`status: 0`)**."],
    ["Does CORS replace **CSRF** protection?", "No — simple cross-origin `<form>` `POST`s skip preflight and still hit the server; use `SameSite` cookies and CSRF tokens."]
  ],
  check: [
    ["What **3 parts** define an Origin?", "**`scheme` + `host` + `port`**."],
    ["Can `Access-Control-Allow-Origin: *` be used with `credentials: 'include'`?", "**No** — must echo the exact **allowlisted** origin with `Allow-Credentials: true` + `Vary: Origin`."]
  ],
  quiz: [
    ["Why does an API request succeed in Postman / `curl` yet fail with CORS in Chrome?", "CORS is enforced **by browsers**, not servers (to protect logged-in users' cookies)."],
    ["What does `fetch(url, { mode: 'no-cors' })` return?", "An **opaque unreadable response (`status: 0`)** — does not fix API reads."],
    ["Which response header stops CDNs from mixing CORS headers across two allowed origins?", "**`Vary: Origin`**."],
    ["What architecture removes CORS errors AND `OPTIONS` preflight latency entirely?", "A **same-origin reverse proxy / BFF** (`/api/*` on the same origin)."]
  ],
  keys: [
    "Origin = **`scheme + host + port`**; CORS is **browser-enforced** (NOT `curl`, NOT CSRF!).",
    "Never pair **`*` with credentials**; never **blindly reflect `Origin`**; never use **`mode: 'no-cors'`**.",
    "Fix w/ **explicit allowlist + `Vary: Origin` + `OPTIONS 204` before auth** (+ `Max-Age`!).",
    "Best option: **same-origin reverse proxy / BFF** (`/api/*` -> 0 CORS, 0 preflight RTT!)."
  ],
  moreKeys: [
    "Check Network tab status — `401`/`500` missing CORS headers look like fake CORS errors!",
    "Use `Access-Control-Expose-Headers` so JS can read custom response headers."
  ],
  rule: "Allowlist exact origins with `Vary: Origin` (or proxy same-origin), never `*` with cookies, and remember CORS ≠ CSRF.",
  portal: {
    good: [
      "Origin = `scheme + host + port`; browser-enforced. Never `*` w/ creds, never reflect `Origin`, never `mode: 'no-cors'`.",
      "Use explicit allowlist + `Vary: Origin` + `OPTIONS 204` before auth — or a **same-origin BFF proxy**."
    ],
    code: {
      lang: "javascript",
      tags: ["security", "networking", "http"],
      src: "if (ALLOWED.has(origin)) {\n  res.setHeader('Access-Control-Allow-Origin', origin);\n  res.setHeader('Vary', 'Origin');\n}"
    }
  }
});
