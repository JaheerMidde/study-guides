registerGuide("cookies-samesite-csrf", {
  id: "cookies-samesite-csrf",
  track: "security",
  order: 2,
  level: "Medium",
  title: "Cookies, SameSite and CSRF: how the browser decides what to send",
  concepts: ["security", "cookies", "http", "browser"],
  goal: "You will be able to predict **exactly when browsers attach cookies**, explain **Cross-Site Request Forgery (CSRF)** cleanly, distinguish **same-site vs same-origin (`eTLD+1`)**, and layer **`SameSite=Lax/Strict` + `Origin` check + CSRF tokens + `HttpOnly; Secure; __Host-`**.",
  expects: "Classic web-security interview favorite. Interviewers test **`SameSite=Strict` vs `Lax` vs `None; Secure`**, **why `Lax` still allows top-level `GET` navigations (so `GET` must NEVER mutate state)**, **same-site ≠ same-origin**, **why `POST` alone isn't CSRF-safe**, and **defense-in-depth (`Origin`/`Sec-Fetch-Site` + CSRF token)**.",
  ask: [
    "What is **CSRF (Cross-Site Request Forgery)**, and how does it differ from **XSS**?",
    "Compare **`SameSite=Strict`**, **`SameSite=Lax`**, and **`SameSite=None; Secure`**.",
    "Why isn't **`SameSite=Lax`** *alone* enough to ignore **`GET` mutations or `Origin` checks**?"
  ],
  words: [
    ["CSRF", "Attacker's site (`evil.com`) tricks a logged-in victim's browser into sending an **unwanted authenticated request** to `bank.com` (**cookies auto-attach**)."],
    ["CSRF vs XSS", "**XSS** runs attacker JS **inside `bank.com`**; **CSRF** runs on **`evil.com`** and abuses **automatic cookie attachment** (cannot *read* responses due to SOP)."],
    ["`SameSite=Strict`", "Cookie **never** sent on cross-site requests — **not even** clicking a link from Gmail/Slack into your app (logged-out UX jump)."],
    ["`SameSite=Lax` (default)", "Sends cookie on **top-level safe `GET` navigations** (clicking a link), **blocks** cross-site `POST`, `fetch`, `<img>`, `<iframe>`!"],
    ["`SameSite=None; Secure`", "Always sends cross-site (requires **HTTPS `Secure`**) — needed *only* for embedded cross-site iframes/widgets (needs CSRF tokens)."],
    ["Same-site vs Same-origin", "**Same-origin** = scheme + host + port (`https://a.app.com` ≠ `b.app.com`). **Same-site** = **same eTLD+1** (`a.app.com` IS same-site with `b.app.com`!)."],
    ["CSRF token (synchronizer)", "Unpredictable server secret sent in a custom header (`X-CSRF-Token`) or hidden field — **`evil.com` can't read it** due to Same-Origin Policy."],
    ["`Sec-Fetch-Site` / `Origin`", "Forbidden browser headers revealing the true initiator (`cross-site`, `same-origin`) — servers verify & reject cross-site mutations."],
    ["`__Host-` cookie prefix", "Forces browser to enforce **`Secure`**, **`Path=/`**, **no `Domain` attribute** (host-only) — blocks sibling-subdomain cookie tossing."],
    ["Public Suffix List (eTLD+1)", "Why `app1.github.io` and `app2.github.io` are **cross-site** — `github.io` is on the Public Suffix List."],
    ["Idempotent / safe `GET`", "HTTP rule: **`GET` must NEVER change state** (e.g. `/delete?id=5` breaks `SameSite=Lax` protection on top-level link clicks)."],
    ["Double-submit cookie", "Stateless CSRF pattern matching cookie value to header value (weaker if sibling subdomain is compromised — prefer **`__Host-` + server token**)."]
  ],
  like: [
    "Sending a signed check inside someone else's mail envelope",
    "The bank only checks the stamp (`cookie`), not who dropped it in the mailbox.",
    [
      ["CSRF", "`evil.com` submits a hidden form to `bank.com/transfer` — your browser **automatically sticks your bank cookie on it**."],
      ["`SameSite=Lax`", "Telling the postal carrier: *'Attach my badge when I **walk through the front door** (link click), NOT when a stranger mails a form.'*"],
      ["CSRF token / `Origin`", "Requiring a **secret code word** only the real `bank.com` tab can read (or checking the sender stamp **`Sec-Fetch-Site`**)."]
    ]
  ],
  flow: [
    "**Victim logs into `bank.com`** → browser stores session cookie",
    "**Victim visits `evil.com`** → hidden `<form action='https://bank.com/transfer' method='POST'>` auto-submits.",
    "**Browser decides cookie:** **`SameSite=None`** → attaches cookie (**BREACH**) | **`SameSite=Lax` / `Strict`** → **drops cookie.**",
    "**Defense-in-depth on server:** verify **`Origin` / `Sec-Fetch-Site === 'same-origin'`** + **CSRF token** + **NO `GET` mutations.**"
  ],
  who: ["Session cookie set", "Forged request", "`SameSite` decides", "`Origin` + CSRF token"],
  read: "Use **`__Host-` `HttpOnly; Secure; SameSite=Lax`** cookies, **never mutate on `GET`**, and verify **`Sec-Fetch-Site`/`Origin` + CSRF token** on state-changing requests.",
  explain: [
    "**CSRF abuses one ancient browser convenience:** cookies **attach automatically** to matching HTTP requests, *even when triggered from `evil.com`* via a hidden `<form>`, `<img>`, or top-level navigation. Notice the key difference from **XSS**: `evil.com` cannot *read* the response (Same-Origin Policy stops that), yet the **side effect already happened** (password changed, item deleted, money sent).",
    "**`SameSite`** is your first powerful shield: **`Strict`** blocks *all* cross-site cookie sends (even clicking a link in an email makes you look logged out — annoying). **`Lax`** (modern browser default) strikes the sweet spot: sends cookies on **top-level safe navigations (`GET` links)** while blocking cross-site `POST` forms, `fetch`, `<img>`, and iframes. **`None; Secure`** sends everywhere (requires HTTPS) — avoid unless building a legitimate cross-site embed, and *always* add CSRF tokens. Remember **same-site ≠ same-origin**: a compromised `blog.company.com` **IS same-site** with `app.company.com`, so **`SameSite` does NOT stop sibling-subdomain attacks.**",
    "So **never rely on `SameSite=Lax` alone** — layer defense-in-depth: **(1) Never mutate state on `GET`** (`Lax` sends cookies on top-level `GET`s), **(2) Check `Sec-Fetch-Site` / `Origin` headers** on every `POST`/`PUT`/`PATCH`/`DELETE`, **(3) Require a custom CSRF token header** (or JSON content-type + CORS check — remember plain HTML `<form>` can't send custom headers), and **(4) Use the `__Host-` prefix** (`HttpOnly; Secure; SameSite=Lax; Path=/`, no `Domain`)."
  ],
  steps: [
    [
      "Lock cookie attributes + **`__Host-`** prefix",
      "`Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/` (no `Domain` attribute).",
      "Host-only cookies stop compromised sibling subdomains (`docs.acme.com`) from cookie-tossing onto `app.acme.com`!"
    ],
    [
      "Understand **`Strict` vs `Lax` vs `None; Secure`**",
      "Default **`Lax`** for logged-in web apps; **`Strict`** only for ultra-sensitive isolated dashboards (e.g. bank vault); avoid **`None`** unless cross-site embed is required.",
      "Note Safari/browsers treat missing `SameSite` as `Lax` today — **always declare it explicitly**."
    ],
    [
      "Guarantee **`GET` is strictly read-only**",
      "Audit for `/logout?`, `/delete?id=5`, `/unsubscribe?` mutations on `GET` — move all state changes to `POST`/`PATCH`/`DELETE`!",
      "A top-level link `<a href='https://app.com/delete?id=5'>` **sends `SameSite=Lax` cookies.**"
    ],
    [
      "Verify **`Sec-Fetch-Site` & `Origin`** server-side",
      "Reject cross-site mutations (`Sec-Fetch-Site: cross-site` or mismatched `Origin` vs expected host) with `403 Forbidden`.",
      "Unforgeable browser-set headers — **zero extra UX friction.**"
    ],
    [
      "Require **CSRF token** (or custom header) on cookie mutations",
      "Send synchronizer token in **`X-CSRF-Token`** header (remember: HTML `<form>` cannot set custom headers, and cross-origin `fetch` needs CORS).",
      "Covers legacy browsers, **`SameSite=None`** embeds, and **compromised sibling subdomains**."
    ],
    [
      "Separate **bearer/API clients** & lock down **CORS**",
      "Never combine **`Access-Control-Allow-Origin: *`** with `credentials: true` — allowlist exact trusted origins only.",
      "Prevents misconfigured CORS from letting `evil.com` *read* your CSRF token and responses."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "How SameSite and CSRF tokens block forged POSTs",
      boxes: {
        evil: ["evil.example form", 0, 0],
        good: ["shop.example page", 0, 2],
        browser: ["Browser cookie jar", 1, 1],
        server: ["shop.example API", 2, 1]
      },
      arrows: [["evil", "browser"], ["good", "browser"], ["browser", "server"]],
      frames: [
        {
          caption: "A malicious page submits a hidden POST form straight to `shop.example/transfer`.",
          on: ["evil", "browser"],
          hide: ["good", "server"]
        },
        {
          caption: "With `SameSite=Lax` (or `Strict`), the browser refuses to send the session cookie on cross-site POSTs.",
          on: ["evil", "browser", "server"],
          hide: ["good"]
        },
        {
          caption: "For defence in depth, the server also checks `Sec-Fetch-Site` / `Origin` and validates an unpredictable per-session CSRF token.",
          on: ["good", "browser", "server"],
          hide: ["evil"]
        },
        {
          caption: "State changes are never allowed on `GET` requests, keeping top-level link navigations safe.",
          on: ["good", "server"],
          hide: ["evil"]
        }
      ]
    },
    gives: "Rock-solid protection against cross-site forged mutations without breaking normal email/Slack login links.",
    not: "`SameSite` does **NOT** stop **XSS** (same-origin) or **sibling-subdomain attacks** (same-site) — pair with CSP & `__Host-`!"
  },
  tables: [
    {
      at: 2,
      title: "When does the browser send the cookie from `evil.com` → `bank.com`?",
      head: ["Request type from `evil.com`", "`Strict`", "**`Lax`**", "`None; Secure`"],
      rows: [
        ["Click `<a href='bank.com/dash'>` (top-level `GET`)", "No ❌", "**YES ✅**", "YES ✅"],
        ["Hidden `<form method='POST'>`", "No ❌", "No ❌", "**YES ⚠️**"],
        ["`fetch('bank.com/api', { method: 'POST' })`", "No ❌", "No ❌", "**YES ⚠️**"],
        ["`<img src='bank.com/pic'>`", "No ❌", "No ❌", "**YES ⚠️**"],
        ["`<iframe>` embedded on `evil.com`", "No ❌", "No ❌", "**YES ⚠️**"]
      ],
      note: "This table proves **why `GET` must NEVER mutate state** when using `SameSite=Lax`!"
    }
  ],
  more: {
    4: {
      how: "Test this clean **server-side `Origin` + `Sec-Fetch-Site` mutation guard** right in Node:",
      lang: "js",
      code: "function allowMutation({ method, fetchSite, origin }, expectedOrigin) {\n  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;\n  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) return false;\n  if (origin && origin !== expectedOrigin) return false;\n  return true;\n}\nconsole.log('evil form POST:', allowMutation({ method: 'POST', fetchSite: 'cross-site', origin: 'https://evil.com' }, 'https://app.com'));\nconsole.log('same-site sub:', allowMutation({ method: 'POST', fetchSite: 'same-site', origin: 'https://blog.app.com' }, 'https://app.com'));\nconsole.log('valid app POST:', allowMutation({ method: 'POST', fetchSite: 'same-origin', origin: 'https://app.com' }, 'https://app.com'));",
      out: "evil form POST: false\nsame-site sub: false\nvalid app POST: true",
      see: "Even **`same-site`** subdomain attacks (`blog.app.com`) get blocked cleanly by checking **`same-origin`!**",
      trade: "Check `Referer` only as a fallback when `Origin` is absent (some older clients/tools omit `Origin`)."
    }
  },
  staff: [
    "**`SameSite=Lax` ≠ `SameSite` subdomain protection** `evil-sub.company.com` is **same-site** with `app.company.com`, so browsers **attach `SameSite=Strict` AND `Lax` cookies.** Defend with **`__Host-` host-only cookies** + **`Sec-Fetch-Site: same-origin`** + **CSRF token**.",
    "**Don't forget CORS `credentials: true` + wildcards:** browsers forbid `ACAO: *` with credentials, yet buggy servers reflecting arbitrary `request.headers.origin` hand attackers full CSRF + data-theft access.",
    "**Top-level `POST` with `text/plain` `enctype`:** HTML forms can submit JSON-like strings (`<input name='{\"a\":1,\"b\":\"'>`) with `text/plain` — **check `Content-Type === 'application/json'`** AND `Origin` / CSRF token server-side.",
    "**What about `Bearer` Authorization headers (no cookies)?** Browsers **never** auto-attach `Authorization` headers cross-site — so pure `Bearer`-header APIs are naturally immune to classic cookie CSRF (though trade off XSS storage risk)."
  ],
  deeper: {
    titles: [
      "`SameSite=Lax` vs `Strict` vs `None; Secure` (plus `GET` traps)",
      "**Same-site (`eTLD+1`) vs Same-origin** (subdomain CSRF gap)",
      "`__Host-` cookie prefix & `Sec-Fetch-Site` header checks",
      "Reflecting `Origin` in CORS + `text/plain` HTML form JSON trick"
    ],
    next: ["auth-token-storage", "xss", "security-headers-csp"]
  },
  practice: {
    title: "4-layer CSRF protection",
    after: 1,
    points: [
      ["Explicit cookie flags", "`__Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/`."],
      ["Safe HTTP verbs", "**Zero state changes on `GET`** (remember `Lax` sends cookies on links)."],
      ["Server verification", "Require **`Sec-Fetch-Site: same-origin`** / `Origin` + **`X-CSRF-Token`**."]
    ]
  },
  senior: {
    layers: {
      title: "Browser cookie & CSRF defense stack",
      head: ["Defense", "Stops", "Does NOT stop alone"],
      rows: [
        ["`SameSite=Lax`", "Cross-site `POST`, `fetch`, `<img>`, iframe", "`GET` mutations & **subdomains**"],
        ["`__Host-` prefix", "Subdomain cookie tossing / HTTP", "Cross-site `POST` if `None`"],
        ["`Sec-Fetch-Site` / `Origin`", "Cross-site & **same-site subdomain** POST", "Same-origin **XSS**"],
        ["`X-CSRF-Token` header", "Legacy browsers & `SameSite=None`", "Same-origin **XSS**"]
      ],
      note: "**Note:** `Authorization: Bearer` tokens aren't auto-sent cross-site (no cookie CSRF), **but** watch XSS token storage."
    },
    groups: [
      [
        "Non-obvious distinction",
        [
          ["Same-site vs Same-origin", "`https://blog.acme.com` and `https://app.acme.com` are **different origins** yet **SAME site (eTLD+1)** — `SameSite=Strict` still sends cookies between them."]
        ]
      ]
    ],
    measure: [
      "**Audit:** verify `Set-Cookie` headers in DevTools (**`HttpOnly`, `Secure`, `SameSite`, `__Host-`**) and test cross-origin `<form>` POSTs in staging."
    ],
    code: {
      lang: "http",
      src: "Set-Cookie: __Host-sid=opaque_id; HttpOnly; Secure; SameSite=Lax; Path=/",
      see: "Host-only, HTTPS-only, invisible to JS, safe on link clicks, blocks cross-site POSTs!"
    },
    add: "Senior engineers trace **exact `SameSite` matrix behavior**, flag **`GET` mutations under `Lax`**, distinguish **same-site (`eTLD+1`) vs same-origin (subdomain risk)**, enforce **`__Host-` host-only cookies + `Sec-Fetch-Site` / `Origin` + `X-CSRF-Token`**, and catch **CORS `Origin`-reflection + `text/plain` form JSON tricks**."
  },
  sources: [
    ["OWASP: Cross-Site Request Forgery (CSRF) Prevention Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"],
    ["MDN: Using HTTP Cookies (`SameSite`, `__Host-`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"],
    ["web.dev: SameSite cookies explained", "https://web.dev/articles/samesite-cookies-explained"]
  ],
  code: `// Quick browser cookie-sending simulator (Strict / Lax / None)
function willSendCookie({ sameSite, secure, isHttps, isSameSite, method, isTopLevelNav }) {
  if (secure && !isHttps) return false;
  if (isSameSite) return true; // NOTE: subdomains count as same-site!
  if (sameSite === "None") return secure && isHttps;
  if (sameSite === "Strict") return false;
  // Lax: allow ONLY top-level safe GET navigations!
  return isTopLevelNav && method === "GET";
}

console.log("Lax link click:", willSendCookie({ sameSite: "Lax", secure: true, isHttps: true, isSameSite: false, method: "GET", isTopLevelNav: true }));
console.log("Lax evil POST:", willSendCookie({ sameSite: "Lax", secure: true, isHttps: true, isSameSite: false, method: "POST", isTopLevelNav: true }));
console.log("Strict subdomain:", willSendCookie({ sameSite: "Strict", secure: true, isHttps: true, isSameSite: true, method: "POST", isTopLevelNav: false }));`,
  walk: [
    "`Lax` sends cookies on **top-level `GET` link clicks** (great UX) while blocking cross-site `POST` forms.",
    "Notice the **3rd line**: **`Strict` still returns `true` for a same-site subdomain.**",
    "Always pair **`__Host-`** cookies with **`Sec-Fetch-Site: same-origin`** and **`X-CSRF-Token`** on mutations.",
    "`SameSite=None` **requires `Secure` (HTTPS)** — browsers reject insecure `None` cookies."
  ],
  blocks: {
    main: ["js", "Exact browser cookie-sending rules"],
    intro: "Compare the **classic `HttpOnly` + `SameSite` + `__Host-` response header**:",
    blocks: [
      "main",
      {
        lang: "http",
        title: "Production-grade session cookie header",
        src: "Set-Cookie: __Host-sid=a9f3e...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600",
        notes: [
          "Omitting `Domain` makes it **host-only** (mandatory for **`__Host-`**) — safest against sibling subdomains."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sameSite", label: "SameSite (0=Strict, 1=Lax, 2=None; Secure)", min: 0, max: 2, value: 1 },
      { id: "req", label: "Cross-site req (0=GET link click, 1=hidden POST form, 2=fetch POST)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      if (v.sameSite === 2) return "<b class='is-bad'>COOKIE SENT!</b> <code>SameSite=None; Secure</code> attaches cookies cross-site — <b>MUST verify CSRF token + Origin!</b>";
      if (v.sameSite === 0) return "<b class='is-good'>BLOCKED!</b> <code>Strict</code> never sends cross-site (trade-off: email link clicks appear logged out!).";
      return v.req === 0
        ? "<b class='is-warn'>COOKIE SENT (Lax top-level GET)!</b> Great UX for email links — <b>just NEVER mutate state on GET!</b>"
        : "<b class='is-good'>BLOCKED (Lax)!</b> Cross-site POST form / fetch drops the cookie — still layer <code>Origin</code> + CSRF token!";
    }
  },
  exercises: [
    [
      "Why does `SameSite=Lax` still break if your app has **`GET /account/delete?id=5`**?",
      "What happens when a victim clicks a link from `evil.com`?",
      "Top-level GET sends `Lax`.",
      "`SameSite=Lax` **attaches cookies on top-level `GET` navigations**. A simple `<a>` link (or redirect) triggers the deletion. **Never mutate state on `GET`!**"
    ],
    [
      "Why isn't `SameSite=Strict` enough if **`blog.company.com`** gets XSS'd?",
      "Are `blog.company.com` and `app.company.com` same-site?",
      "Same eTLD+1.",
      "**Yes.** Both share `company.com` (**same-site**, different origin), so browsers **still attach `SameSite=Strict` cookies**. Verify **`Sec-Fetch-Site: same-origin`**, CSRF tokens, and use **`__Host-`** cookies."
    ],
    [
      "What's the key difference between **CSRF** and **XSS** in one sentence?",
      "Where does attacker code run?",
      "Origin of attack.",
      "**XSS** runs attacker JS **inside your origin**; **CSRF** sends unwanted requests **from another origin** abusing automatic cookie attachment (without reading the response)."
    ]
  ],
  myths: [
    ["`SameSite=Lax` eliminates all CSRF risk — skip `Origin` & CSRF tokens.", "False — misses **`GET` mutations**, **compromised sibling subdomains**, and legacy browsers. Layer **defense-in-depth**."],
    ["`SameSite=Strict` blocks requests from `blog.acme.com` to `app.acme.com`.", "False — subdomains are **same-site** (`eTLD+1`). Only **`Sec-Fetch-Site: same-origin`** distinguishes them."],
    ["Using `POST` instead of `GET` stops CSRF.", "False — a hidden HTML `<form method='POST'>` auto-submits cross-site effortlessly."],
    ["`SameSite=None` works over plain `http://`.", "False — browsers **require `Secure` (HTTPS)** for `SameSite=None`!"],
    ["CSRF lets `evil.com` read the victim's bank balance directly.", "False — **Same-Origin Policy** blocks reading the response (unless CORS is misconfigured); CSRF causes **unwanted state changes**."]
  ],
  mistakes: [
    "Mutating data on `GET` endpoints (like `/logout`, `/delete`, `/approve`).",
    "Reflecting any incoming `Origin` header alongside `Access-Control-Allow-Credentials: true`.",
    "Setting `Domain=.company.com` on session cookies instead of host-only `__Host-` cookies.",
    "Forgetting explicit `SameSite=Lax` (or `None; Secure` + CSRF token when embedded)."
  ],
  say: "CSRF abuses automatic cookie attachment: an attacker's site tricks a logged-in victim's browser into sending an unwanted authenticated request to your site — differing from XSS, where attacker code runs inside your own origin. SameSite controls when cookies travel: Strict blocks all cross-site sends (which can break email link clicks), Lax allows only top-level safe GET navigations while blocking cross-site POSTs, fetches, and iframes, and None; Secure sends everywhere over HTTPS. Crucially, SameSite=Lax alone isn't enough because GET mutations would still fire, and same-site means eTLD+1 — so a compromised sibling subdomain like blog.company.com still sends even Strict cookies. That's why I layer defenses: set host-only __Host- HttpOnly; Secure; SameSite=Lax cookies, keep GET strictly read-only, check Sec-Fetch-Site: same-origin and Origin server-side, require a custom X-CSRF-Token header on mutations, and never reflect untrusted Origins with CORS credentials.",
  follow: [
    "And note APIs authenticated strictly with Authorization: Bearer headers instead of cookies aren't vulnerable to classic cookie CSRF since browsers never auto-attach Bearer headers — though that shifts your focus squarely to XSS token protection.",
    ["Why use the **`__Host-`** cookie prefix?", "Browsers enforce **`Secure`**, **`Path=/`**, and **no `Domain` attribute** (strictly host-only), preventing sibling-subdomain cookie tossing."],
    ["Why is **`SameSite=Lax`** usually preferred over **`Strict`**?", "`Strict` drops cookies when users click legitimate links from Gmail/Slack/docs (appearing logged out), whereas `Lax` keeps those smooth while blocking cross-site POSTs/fetches."],
    ["How does **`X-CSRF-Token`** stop a hidden HTML `<form>` attack?", "HTML `<form>` cannot attach **custom HTTP headers**, and Same-Origin Policy stops `evil.com` from reading your token."],
    ["Why check `Content-Type: application/json` alongside `Origin`?", "Plain HTML forms can submit `text/plain` bodies shaped like JSON — verifying `application/json` forces a CORS preflight cross-origin."]
  ],
  check: [
    ["Which **`SameSite`** value sends cookies on cross-site **`GET` link clicks**, yet blocks cross-site **`POST` forms**?", "**`SameSite=Lax`**."],
    ["Are `blog.acme.com` and `app.acme.com` considered **same-site**?", "**YES** (same eTLD+1 `acme.com` — even though they are **different origins**)."]
  ],
  quiz: [
    ["What mandatory attribute pairs with **`SameSite=None`**?", "**`Secure`** (HTTPS only)."],
    ["Which cookie prefix guarantees **host-only + `Secure` + `Path=/`**?", "**`__Host-`**."],
    ["Why must **`GET` endpoints NEVER mutate state**?", "`SameSite=Lax` attaches cookies on **top-level `GET` navigations**."],
    ["What unforgeable browser header distinguishes `same-origin` from `same-site` subdomains?", "**`Sec-Fetch-Site`** (`same-origin` vs `same-site` vs `cross-site`)."]
  ],
  keys: [
    "**Cookie flags:** `__Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/` (host-only).",
    "**`SameSite` matrix:** `Strict` breaks inbound links; **`Lax`** allows safe top-level `GET`; `None` needs `Secure` + CSRF tokens.",
    "**Site ≠ Origin:** compromised **subdomains** bypass `SameSite` — verify **`Sec-Fetch-Site: same-origin` / `Origin`**.",
    "**Defense-in-depth:** zero `GET` mutations, **`X-CSRF-Token`**, check `application/json`, never reflect CORS `Origin`."
  ],
  moreKeys: [
    "Pure `Authorization: Bearer` APIs avoid classic cookie CSRF (trade-off: XSS token protection).",
    "`github.io` is on the Public Suffix List so separate user sites are cross-site."
  ],
  rule: "Use `__Host-` `HttpOnly; Secure; SameSite=Lax`, keep `GET` read-only, and verify `Sec-Fetch-Site` + CSRF tokens server-side.",
  portal: {
    good: [
      "`SameSite=Lax` allows top-level `GET` links and blocks cross-site `POST`s; `None` requires `Secure`; **same-site ≠ same-origin**.",
      "Use **`__Host-` `HttpOnly; Secure; SameSite=Lax`**, zero `GET` mutations, **`Sec-Fetch-Site: same-origin`** + **`X-CSRF-Token`**."
    ],
    code: {
      lang: "http",
      tags: ["security", "cookies", "http"],
      src: "Set-Cookie: __Host-sid=opaque; HttpOnly; Secure; SameSite=Lax; Path=/"
    }
  }
});
