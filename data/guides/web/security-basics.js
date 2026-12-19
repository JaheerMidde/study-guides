registerGuide("security-basics", {
  id: "security-basics",
  track: "web",
  order: 18,
  level: "Easy",
  title: "Web security basics: HTTPS, XSS, CSRF and never trusting the client",
  concepts: ["security", "https", "xss", "csrf"],
  goal: "You will be able to explain the core web security mindset — never trusting anything from the browser — and understand HTTPS, XSS, CSRF, cookies (`HttpOnly`/`Secure`/`SameSite`) and Content Security Policy (CSP) from zero. The running example is a comment box and account transfer endpoint.",
  expects: "Interviewers expect plain-English clarity on *what* each threat does, *how* to stop it cleanly, and why frontend checks (hiding buttons, disabling fields, client validation) are only UX — never security.",
  ask: [
    "Why should you never trust the client (browser)?",
    "What does HTTPS protect against — and what does it NOT protect against?",
    "What is XSS vs CSRF, and how do you defend against each?",
    "Which cookie flags protect session tokens from common attacks?"
  ],
  words: [
    ["Threat / attacker", "Anyone sending crafted inputs or requests to steal data, impersonate users or break rules."],
    ["HTTPS (TLS)", "Encrypted HTTP that gives privacy, integrity and server identity — stops eavesdropping in transit."],
    ["Origin", "The tuple of `scheme + host + port` (e.g. `https://shop.example:443`)."],
    ["Same-Origin Policy", "Browser rule stopping one site's JS from reading private responses belonging to another origin."],
    ["XSS (Cross-Site Scripting)", "Tricking a victim's browser into running *attacker's JavaScript* inside your trusted origin."],
    ["CSRF (Cross-Site Request Forgery)", "Tricking a victim's logged-in browser into silently sending an unwanted request using their saved cookies."],
    ["Escaping / encoding", "Turning `<script>` into harmless text `&lt;script&gt;` so the browser displays it instead of running it."],
    ["Sanitising", "Parsing HTML and stripping dangerous tags/attributes (`<script>`, `onerror`) before rendering rich text."],
    ["Cookie flags", "`HttpOnly` (hidden from JS), `Secure` (HTTPS only), `SameSite` (limits cross-site sending)."],
    ["CSP (Content Security Policy)", "An HTTP header restricting which scripts, styles and endpoints a page is allowed to load or run."],
    ["AuthN vs AuthZ", "Authentication = *who are you?*; Authorization = *are you allowed to do this?*"],
    ["Principle of least privilege", "Give users, tokens and scripts only the minimum access they actually need."]
  ],
  like: [
    "Protecting a bank branch and its post",
    "Think of web security as three separate jobs.",
    [
      ["HTTPS", "is an armoured, sealed envelope between you and the bank — nobody on the road can read or swap the letter."],
      ["XSS", "is slipping forged instructions *inside* a bulletin board message so every reader's assistant blindly obeys them."],
      ["CSRF", "is tricking someone into mailing a pre-signed cheque while their bank badge is clipped to their coat."],
      ["Never trust the client", "is knowing anyone can print their own coupon at home — the cashier (server) must check the real price and permissions."]
    ]
  ],
  flow: [
    "Encrypt transport with HTTPS",
    "Escape/sanitise all untrusted data",
    "Lock cookies (`HttpOnly`, `Secure`, `SameSite`)",
    "Enforce AuthN/AuthZ on the server",
    "Add defence-in-depth headers (CSP)"
  ],
  who: ["in transit", "stops XSS", "stops CSRF", "real boundary", "backup layer"],
  read: "No single wall stops every attack. Layer HTTPS, output escaping, strict cookies, server-side authorisation and CSP together (**defence in depth**).",
  explain: [
    "Rule #1 of web security: **everything running in the browser belongs to the user, not you.** Anyone can open DevTools, edit hidden fields, un-disable buttons, bypass React route guards or send raw requests with `curl`. Frontend checks are *UX*; the **server** is the security boundary.",
    "**XSS** happens when untrusted text is interpreted as executable HTML/JS (e.g. `innerHTML`, `dangerouslySetInnerHTML`, `javascript:` URLs). Defend by rendering text safely (`textContent`, React JSX), validating URL schemes, sanitising unavoidable rich HTML and backing it up with a strict **CSP**.",
    "**CSRF** exploits browsers automatically attaching cookies to cross-site requests. Defend with `SameSite=Lax` (or `Strict`) cookies, anti-CSRF tokens on state-changing requests, never mutating data via `GET`, and checking `Origin` headers on the server."
  ],
  steps: [
    [
      "Never trust client-side checks or values",
      "Always recompute prices, check user roles/ownership, and validate every input **on the server**.",
      "Hiding an Admin button in React stops accidental clicks by honest users; it does zero to stop someone calling `DELETE /api/users/5` directly."
    ],
    [
      "Use HTTPS everywhere (and HSTS)",
      "Serve every page and API over HTTPS and add `Strict-Transport-Security` (HSTS) so browsers refuse plain HTTP downgrades.",
      "HTTPS protects data in transit — remember it does **not** prove the server has no bugs or that the site owner is trustworthy."
    ],
    [
      "Defend against XSS by treating input as text",
      "Use `textContent` (vanilla DOM) or `{text}` (React JSX). Never drop untrusted input into `innerHTML`, `eval()` or unvalidated `href={userUrl}` (`javascript:alert(1)`!).",
      "If rich HTML is genuinely required, run it through a battle-tested sanitiser like DOMPurify — never write your own regex sanitiser."
    ],
    [
      "Defend against CSRF with cookie flags + tokens",
      "Set session cookies to `HttpOnly; Secure; SameSite=Lax`, never mutate data on `GET`, and use CSRF tokens / `Origin` checks for cookie-authenticated mutations.",
      "`HttpOnly` keeps session cookies unreadable by `document.cookie` if XSS ever slips through."
    ],
    [
      "Add Content Security Policy (CSP) as a safety net",
      "Send a CSP header restricting allowed script sources (preferring nonces/hashes over `'unsafe-inline'`).",
      "Even if an injection bug lands, a strict CSP blocks the browser from running unauthorised inline scripts or sending stolen data to attacker domains."
    ],
    [
      "Keep secrets off the client & rotate leaks",
      "Never embed database passwords or private API keys in frontend code or `VITE_*` / `NEXT_PUBLIC_*` env vars.",
      "Everything shipped to the browser is readable by every visitor."
    ]
  ],
  detail: {
    gives: "Layering HTTPS, safe rendering, hardened cookies, server-side AuthZ and CSP blocks the vast majority of everyday web vulnerabilities.",
    not: "CORS headers and React escaping alone do **not** replace server authorisation, URL validation or protection against `javascript:` links.",
    cards: {
      4: {
        rows: [
          ["HttpOnly", "Hides from JS", "`document.cookie` cannot read it (helps against XSS theft)."],
          ["Secure", "HTTPS only", "Never transmitted over plain HTTP Wi-Fi."],
          ["SameSite=Lax", "Limits cross-site", "Blocks most cross-site POST CSRF attacks automatically."]
        ],
        read: "Notice `HttpOnly` defends against *token theft* via XSS, while `SameSite` defends against *forged requests* via CSRF."
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "XSS vs CSRF side by side",
      head: ["", "XSS (Cross-Site Scripting)", "CSRF (Cross-Site Request Forgery)"],
      rows: [
        ["What attacker exploits", "Your site's trust of *data* rendered as HTML/JS", "Browser's automatic attachment of *cookies*"],
        ["What runs", "Attacker's JavaScript inside your origin", "A valid-looking request from another site"],
        ["Primary defence", "Escape output (`textContent`/JSX), sanitise HTML, validate URLs, CSP", "`SameSite` cookies, CSRF tokens, `Origin` check, no `GET` mutations"],
        ["Does `HttpOnly` stop it?", "Reduces cookie theft (cannot stop attacker acting as user in-tab)", "No (`SameSite` + token does)"]
      ],
      note: "Think of it simply: **XSS** puts bad code into *your* page; **CSRF** tricks a browser into sending a request *to* your page."
    },
    {
      at: 3,
      title: "Safe vs dangerous frontend sinks",
      head: ["Avoid with untrusted input", "Safe alternative"],
      rows: [
        ["`el.innerHTML = text`", "`el.textContent = text`"],
        ["`dangerouslySetInnerHTML={{ __html: raw }}`", "Plain JSX `{text}` (or DOMPurify sanitised HTML)"],
        ["`<a href={userInput}>` unchecked", "Allow only `http:` / `https:` (block `javascript:`)"],
        ["`eval(str)` / `new Function(str)`", "Structured data parsing (`JSON.parse`)"]
      ],
      note: "React auto-escapes `{value}` in JSX — it does **not** protect `href={userUrl}` from `javascript:` URLs!"
    }
  ],
  more: {
    3: {
      how: "Test a safe URL-scheme validator directly in Console.",
      lang: "js",
      code: "const safeUrl = s => { try { const u = new URL(s); return ['https:', 'http:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; } };\nconsole.log(safeUrl('javascript:alert(1)'), safeUrl('https://shop.example'));",
      out: "# https://shop.example/",
      see: "`javascript:alert(1)` is safely neutralised to `'#'` while normal links pass."
    },
    4: {
      trade: "`SameSite=Strict` gives maximum CSRF protection but logs users out when clicking email links into your app; `SameSite=Lax` is the practical default for most consumer sites."
    },
    5: {
      trade: "Roll out a new CSP in **`Content-Security-Policy-Report-Only`** mode first so you catch broken widgets before blocking real users."
    }
  },
  staff: [
    "Design **defence in depth** assuming any single control can fail: React escapes text, *and* dangerous sinks are lint-banned, *and* CSP blocks unexpected scripts, *and* session cookies are `HttpOnly; Secure; SameSite=Lax`.",
    "Distinguish **AuthN** (who you are) from **AuthZ** (what you may access) on *every* server endpoint — checking ownership (`order.userId === session.userId`) stops IDOR bugs where changing `/orders/101` to `/orders/102` leaks someone else's data.",
    "Treat **third-party dependencies and scripts** as part of your attack surface: audit packages, restrict install scripts, pin lockfiles and use Subresource Integrity (SRI) or CSP allowlists for external scripts.",
    "Start strict headers in **Report-Only** mode, collect violation telemetry, eliminate `'unsafe-inline'`, then enforce — rolling out security without breaking checkout."
  ],
  deeper: {
    titles: [
      "Layer defences (defence in depth)",
      "Verify ownership on every endpoint (AuthZ)",
      "Watch supply-chain & third-party scripts",
      "Roll out CSP safely via Report-Only"
    ],
    next: ["xss", "dom-events", "page-load"]
  },
  practice: {
    title: "High-leverage frontend security habits",
    after: 0,
    points: [
      ["No hidden-input trust", "Never accept `price`, `role` or `isAdmin` blindly from a POST body."],
      ["Ban unsafe sinks via ESLint", "Flag `dangerouslySetInnerHTML`, `innerHTML` and `eval` so every rare use gets security review."],
      ["Validate URL schemes", "Whitelist `https:`/`http:` (and `mailto:` if needed) on user-supplied links."]
    ]
  },
  senior: {
    layers: {
      title: "Top web security vulnerabilities",
      head: ["Vulnerability", "How it happens", "Primary fix"],
      rows: [
        ["XSS", "Raw user HTML/URL injected as code", "`textContent`/JSX, URL allowlist, DOMPurify, CSP"],
        ["CSRF", "Cookie sent automatically on forged cross-site POST", "`SameSite=Lax`, CSRF token, `Origin` check"],
        ["Broken AuthZ (IDOR)", "Server skips checking resource ownership", "Check `userId` / role on every endpoint"],
        ["Token stolen from `localStorage`", "Any XSS reads `localStorage.getItem('token')`", "Prefer `HttpOnly; Secure; SameSite` cookies"],
        ["Leaked frontend secret", "Key put inside `VITE_*` / client JS", "Rotate key; proxy calls through server"],
        ["MITM / downgrade", "Plain HTTP or missing HSTS", "HTTPS everywhere + HSTS header"]
      ],
      note: "Remember: `localStorage` is readable by **every** script on the origin (including any XSS or compromised analytics script); `HttpOnly` cookies are not."
    },
    groups: [
      [
        "Headers worth setting by default",
        [
          ["CSP + `X-Content-Type-Options: nosniff` + HSTS", "Strong baseline protection delivered centrally via server/CDN headers."]
        ]
      ]
    ],
    measure: [
      "**Security headers scan:** verify HTTPS, HSTS, CSP and cookie flags on production responses.",
      "**Static checks:** zero unreviewed `innerHTML` / `dangerouslySetInnerHTML` and dependency audits in CI.",
      "**AuthZ tests:** explicitly test that User A receives `403`/`404` when requesting User B's record."
    ],
    code: {
      lang: "http",
      src: "Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Lax; Path=/\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff",
      see: "Hardened session cookie + HTTPS enforcement headers returned on the server response."
    },
    add: "Senior engineers explain security in layers — client UX vs server enforcement, HTTPS boundaries, XSS escaping/URL checks + CSP, CSRF cookie flags/tokens, AuthZ ownership checks (IDOR), and supply-chain discipline."
  },
  sources: [
    ["MDN: Web security", "https://developer.mozilla.org/en-US/docs/Web/Security"],
    ["OWASP Top 10", "https://owasp.org/www-project-top-ten/"],
    ["MDN: Content Security Policy (CSP)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP"]
  ],
  code: `// Safe URL scheme guard (blocks javascript: XSS links!)
function safeHref(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '#';
  } catch {
    return '#';
  }
}

console.log(safeHref('https://shop.example/shoes'));
console.log(safeHref('javascript:alert(1)'));
console.log(safeHref('data:text/html,<script>alert(1)</script>'));`,
  walk: [
    "React escapes plain text `{name}` automatically, yet **does not** block `javascript:` inside `<a href={userUrl}>`.",
    "Parsing with `new URL(raw)` normalises odd whitespace and casing attacks.",
    "Explicitly allowlisting `https:` and `http:` rejects `javascript:`, `data:` and `vbscript:` safely."
  ],
  blocks: {
    main: ["javascript", "safe URL allowlist blocking javascript: XSS"],
    intro: "Run the URL validator first, then check HTML escaping for the rare case where you build plain strings.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "escape untrusted text before inserting into HTML",
        src: "const escapeHtml = s => String(s).replace(/[&<>\"']/g, c => ({\n  '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;'\n}[c]));\nconsole.log(escapeHtml('<img src=x onerror=\"alert(1)\">'));",
        out: "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
        notes: [
          "Prefer `textContent` or JSX over manual string escaping — use escaping only when assembling plain HTML templates where DOM APIs aren't available."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "attack", label: "Scenario", options: ["User posts <script> in comment (XSS)", "Evil site auto-submits POST /transfer (CSRF)", "User edits price in DevTools before checkout", "User changes URL from /orders/1 to /orders/2 (IDOR)", "Attacker sniffs cafe Wi-Fi"] }
    ],
    run: v => {
      const m = {
        "User posts <script> in comment (XSS)": "<b>Defence:</b> Render with <code>textContent</code> / JSX (or DOMPurify for rich HTML), validate URL schemes, and back up with a strict CSP.",
        "Evil site auto-submits POST /transfer (CSRF)": "<b>Defence:</b> Set <code>SameSite=Lax</code> cookies, verify CSRF token + <code>Origin</code> header, and never change state via <code>GET</code>.",
        "User edits price in DevTools before checkout": "<b>Defence:</b> Ignore client-sent prices — look up authoritative item prices in your server database.",
        "User changes URL from /orders/1 to /orders/2 (IDOR)": "<b>Defence:</b> Server-side authorization check: verify <code>order.userId === session.userId</code> on every request.",
        "Attacker sniffs cafe Wi-Fi": "<b>Defence:</b> HTTPS (TLS) everywhere + HSTS header + <code>Secure</code> cookie flag."
      };
      return m[v.attack];
    }
  },
  exercises: [
    [
      "Spot the JSX XSS trap",
      "A dev says 'We use React, so `<a href={userWebsite}>Visit</a>` is 100% XSS-proof.' Why is that false?",
      "What happens if `userWebsite` starts with `javascript:`?",
      "React escapes text nodes, not URL schemes — `javascript:...` executes when clicked! Allowlist `https:` / `http:` first."
    ],
    [
      "Pick the cookie flags",
      "List the three key attributes for a session cookie protecting against JS theft, Wi-Fi sniffing and cross-site POST forgery.",
      "JS hidden, HTTPS only, cross-site limit.",
      "`HttpOnly; Secure; SameSite=Lax` (or `Strict`)."
    ],
    [
      "Fix a client-only security bug",
      "An app hides the 'Delete account' button for non-admins in React, and calls `DELETE /api/users/:id`. Is it secure?",
      "Can someone bypass React?",
      "No! Anyone can call the endpoint directly via `curl`/DevTools. Enforce admin role verification on the server."
    ]
  ],
  myths: [
    ["Hiding a button in React protects the feature.", "Anyone can send the HTTP request directly — real authorization lives strictly on the server."],
    ["React makes XSS impossible.", "Dangerous sinks (`dangerouslySetInnerHTML`) and unvalidated `javascript:` URLs still allow XSS."],
    ["HTTPS means a website is trustworthy and bug-free.", "HTTPS encrypts the pipe; a scam or buggy site can still have a valid TLS certificate."],
    ["`localStorage` is a safer place than `HttpOnly` cookies for session tokens.", "Any XSS or rogue script can read `localStorage` instantly; `HttpOnly` cookies stay hidden from JS."],
    ["A custom regex strips dangerous HTML safely.", "HTML parsing has endless edge cases — always use a maintained sanitiser like DOMPurify."]
  ],
  mistakes: [
    "Sending state-changing actions like `/delete` over HTTP `GET`.",
    "Trusting hidden form fields or client-calculated prices on the server.",
    "Storing sensitive session tokens in `localStorage` when `HttpOnly` cookies work.",
    "Shipping CSP with `'unsafe-inline'` everywhere, defeating its main protection."
  ],
  say: "The first rule of web security is never trusting the client: anything in the browser can be edited or bypassed, so authentication, authorisation and price or data validation must run on the server. HTTPS encrypts data in transit, though it says nothing about whether a site is honest. XSS runs attacker scripts inside your origin, stopped by safe text rendering, URL scheme checks, DOMPurify for rich HTML and CSP. CSRF tricks a logged-in browser into sending unwanted requests using cookies, stopped by SameSite cookies, CSRF tokens and never mutating state with GET.",
  follow: [
    "I think in layers — defence in depth. I store session tokens in HttpOnly, Secure, SameSite cookies rather than localStorage so scripts cannot read them, verify ownership on every API endpoint to block IDOR bugs, roll out strict CSP via Report-Only first, and keep dependencies and third-party scripts audited.",
    ["What does `HttpOnly` do?", "Prevents JavaScript (`document.cookie`) from reading the cookie, limiting token theft if XSS occurs."],
    ["Difference between AuthN and AuthZ?", "Authentication verifies *who* you are (login); authorization verifies *what* you are allowed to access (roles/ownership)."],
    ["How do you safely allow bold/italic user HTML?", "Sanitise it with a proven library like DOMPurify and pair with CSP — never write custom regexes."],
    ["Why roll out CSP with Report-Only first?", "It logs what would be blocked without breaking legitimate scripts or checkout for real users."]
  ],
  check: [
    ["Why is hiding an Admin button in React not security?", "Any user can bypass the UI and send the HTTP request directly to the server."],
    ["Which attack injects JS into your page, and which tricks a browser into sending cookies?", "XSS injects script; CSRF forges cross-site requests with cookies."]
  ],
  quiz: [
    ["Which cookie flag blocks `document.cookie` access?", "`HttpOnly`."],
    ["Which cookie flag helps stop cross-site POST forgery automatically?", "`SameSite=Lax` (or `Strict`)."],
    ["What React prop pattern is still vulnerable to `javascript:` XSS?", "`<a href={untrustedUrl}>` without validating the protocol."],
    ["What does HTTPS protect against?", "Eavesdropping, tampering and server impersonation *in transit*."]
  ],
  keys: [
    "Never trust the client — enforce validation, prices and AuthZ on the server.",
    "HTTPS secures the connection in transit (privacy, integrity, identity).",
    "XSS: render as text, allowlist URL schemes, sanitise rich HTML, add CSP.",
    "CSRF: `HttpOnly; Secure; SameSite=Lax` cookies, CSRF tokens, no `GET` mutations."
  ],
  moreKeys: [
    "Prefer `HttpOnly` cookies over `localStorage` for sensitive session tokens.",
    "Roll out strict CSP via `Report-Only` first."
  ],
  rule: "Treat client checks as UX convenience only — protect every boundary with layered server rules, safe rendering and hardened cookies.",
  portal: {
    good: [
      "Never trust the client: enforce validation, prices and AuthZ on the server.",
      "HTTPS protects traffic in transit (privacy, integrity, identity), not site honesty.",
      "Stop XSS with `textContent`/JSX, URL allowlisting, DOMPurify and CSP.",
      "Stop CSRF with `HttpOnly; Secure; SameSite=Lax` cookies, CSRF tokens and no `GET` mutations."
    ],
    code: {
      lang: "javascript",
      tags: ["security", "https", "xss", "csrf"],
      src: "function safeHref(raw) {\n  try {\n    const url = new URL(raw);\n    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '#';\n  } catch { return '#'; }\n}\nconsole.log(safeHref('https://shop.example/shoes'));\nconsole.log(safeHref('javascript:alert(1)'));"
    }
  }
});
