registerGuide("security-headers-csp", {
  id: "security-headers-csp",
  track: "security",
  order: 4,
  level: "Medium",
  title: "Security headers and Content Security Policy: a safe rollout",
  concepts: ["security", "http", "browser", "devops"],
  goal: "You will be able to configure **essential browser security headers** (`CSP`, `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`, `COOP`) and **roll out a strict nonce-based CSP in production without breaking analytics, checkout, or inline scripts**.",
  expects: "Very practical security-ops interview question. Interviewers listen for **nonces + `'strict-dynamic'` over giant domain allowlists (and banning `'unsafe-inline'` / `'unsafe-eval'`)**, **the 4-step safe rollout (`Report-Only` → collect violations → fix → enforce + canary)**, **exact headers (`HSTS`, `nosniff`, `frame-ancestors`, `Referrer-Policy`)**, and **knowing CSP is a *second* layer, never a replacement for escaping**.",
  ask: [
    "What does **Content Security Policy (CSP)** do, and what makes a CSP **strict vs weak**?",
    "How do you **safely roll out CSP** on a large existing app **without breaking production**?",
    "Which **other HTTP security headers** should ship on every modern web app?"
  ],
  words: [
    ["Content Security Policy (CSP)", "HTTP response header instructing the browser **which scripts, styles, frames, images, and API endpoints** the page may load/execute."],
    ["`Content-Security-Policy-Report-Only`", "**Dry-run mode:** browser **does NOT block anything** — just sends JSON violation reports so you can safely test in prod."],
    ["Nonce (`'nonce-xyz'`) ", "Fresh **cryptographic random token** generated **per HTTP request** — only `<script nonce='xyz'>` tags matching the header execute."],
    ["`'strict-dynamic'`", "Tells modern browsers to **trust scripts dynamically loaded by an already-trusted nonced script** (huge win for GTM/federation)."],
    ["`'unsafe-inline'` / `'unsafe-eval'`", "**Kills CSP's XSS protection.** Allows *any* injected inline `<script>` or `eval()` to execute freely."],
    ["`frame-ancestors 'none'`", "Modern replacement for `X-Frame-Options: DENY` — blocks **clickjacking** by forbidding other sites from framing your app."],
    ["`HSTS` (`Strict-Transport-Security`)", "Forces browsers to **always use HTTPS** (`max-age=31536000; includeSubDomains`) — defeats SSL-stripping downgrade attacks."],
    ["`X-Content-Type-Options: nosniff`", "Stops browsers guessing MIME types (prevents an uploaded `.txt`/image file from executing as JavaScript)."],
    ["`Referrer-Policy`", "`strict-origin-when-cross-origin` — prevents leaking sensitive path/query params (`/reset?token=...`) to third-party sites."],
    ["`Permissions-Policy`", "Disables unused powerful APIs (`camera=(), microphone=(), geolocation=()`) so rogue 3rd-party scripts can't access hardware."],
    ["`report-to` / Reporting API", "Endpoint receiving JSON CSP violation telemetry (`blockedURI`, `violatedDirective`, `sourceFile`)."],
    ["COOP (`Cross-Origin-Opener-Policy`)", "`same-origin` (or `same-origin-allow-popups` for OAuth) isolates tab memory from rogue opener windows (`window.opener`)."]
  ],
  like: [
    "Installing a badge scanner on every office door — in test mode first.",
    "Never lock the building doors on day one before checking which employees still carry old badges.",
    [
      ["`Report-Only` mode", "**Alarm logs only** — doors stay unlocked for 2 weeks while you see who forgot their badge (**zero outage**)."],
      ["Per-request **`nonce`**", "Printing a **fresh daily wristband** on every single page load — attackers guessing yesterday's code get blocked."],
      ["`nosniff` + `HSTS` + `frame-ancestors`", "Reinforced locks stopping fake IDs, unencrypted tunnels, and invisible decoy overlays."]
    ]
  ],
  flow: [
    "**Phase 1 — Ship easy headers immediately:** `HSTS`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors`, `Permissions-Policy`",
    "**Phase 2 — `CSP-Report-Only`:** enable **`script-src 'nonce-...' 'strict-dynamic'`** + **`report-to`** endpoint (0 blocking)",
    "**Phase 3 — Triage violations (1–2 weeks):** fix inline handlers (`onclick=`), add nonces to SSR scripts, filter **browser-extension noise**.",
    "**Phase 4 — Enforce gradually:** flip `Report-Only` → **enforced CSP** (canary `5% → 100%`!), **keep monitoring `report-to` forever**."
  ],
  who: ["Easy headers", "`Report-Only`", "Nonces, no inline", "Canary, then enforce"],
  read: "**Start easy headers today**, test strict **nonce + `'strict-dynamic'` CSP in `Report-Only` mode**, fix real violations while filtering extension noise, **enforce via canary**, and **keep reports flowing**.",
  explain: [
    "**A weak CSP gives false confidence:** adding `script-src 'self' 'unsafe-inline' https://*.googleapis.com` looks impressive yet fails completely against XSS — because **`'unsafe-inline'`** lets injected `<img onerror=...>` run, and huge domain allowlists often host JSONP gadgets. A **strict modern CSP** uses a **fresh per-request cryptographic `nonce`** (or script hashes for static SPAs) paired with **`'strict-dynamic'`**, **`object-src 'none'`**, **`base-uri 'self'`**, and **`frame-ancestors 'none'`** — zero `'unsafe-inline'`, zero `'unsafe-eval'`!",
    "**Never flip strict CSP straight to enforce on a live app.** Roll it out in **4 boring, zero-outage steps**: **(1)** Launch **`Content-Security-Policy-Report-Only`** with a `report-to` endpoint (**blocks nothing**). **(2)** Gather 1–2 weeks of real traffic violations across every route (checkout, OAuth, analytics) — **ignore `chrome-extension://` noise**. **(3)** Fix real offenders (replace inline `onclick=`/`style=`, pass SSR nonces into Next.js/React/Vite, update third-party scripts). **(4)** Enforce via **canary (`5% → 100%`)**, keeping **`report-to` active permanently** to catch future regressions.",
    "**Ship the companion security headers alongside CSP:** **`Strict-Transport-Security`** (start with low `max-age=300` before `1 year` + `preload`!), **`X-Content-Type-Options: nosniff`**, **`Referrer-Policy: strict-origin-when-cross-origin`**, **`Permissions-Policy`** (`camera=(), microphone=(), geolocation=()`), and **`frame-ancestors 'none'`** (blocks clickjacking)."
  ],
  steps: [
    [
      "Ship **low-risk baseline headers** first",
      "`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `frame-ancestors 'none'`.",
      "High security ROI, near-zero chance of breaking existing features."
    ],
    [
      "Roll out **`HSTS`** cautiously (`max-age=300 → 31536000`)",
      "Start with a **5-minute `max-age`** to verify *every* subdomain supports HTTPS before adding `includeSubDomains` or `preload`!",
      "A broken `HSTS preload` locks users out of HTTP subdomains for **months**."
    ],
    [
      "Author a **strict nonce-based CSP** (avoid domain allowlists)",
      "`default-src 'self'; script-src 'nonce-<rand>' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none';`",
      "Static HTML / SSG sites without per-request servers can use **SHA-256 script hashes** instead of nonces."
    ],
    [
      "Deploy in **`Content-Security-Policy-Report-Only`** first",
      "Wire `report-to` / `report-uri` to a rate-limited collector; run **1–2 weeks** across checkout, login, and all payment flows.",
      "Catches broken inline scripts or partner embeds with **0% customer impact**."
    ],
    [
      "Triage noise & fix real violations",
      "Filter out browser extensions (`moz-extension://`, `chrome-extension://`); remove inline event handlers (`onclick=`) and pass `nonce` into SSR `<script>` tags.",
      "Don't panic over extension noise — watch **first-party & payment route** violations."
    ],
    [
      "Enforce gradually & **keep telemetry on permanently**",
      "Canary `Report-Only → Enforce` (`5% → 25% → 100%`) watching checkout conversion & JS errors; keep `report-to` active **forever** (plus add **dual `Report-Only` policy** when tightening further).",
      "Alerts you the instant a marketing tag or new remote violates policy."
    ]
  ],
  detail: {
    stepper: {
      at: 4,
      title: "Rolling out a strict CSP without breaking prod",
      boxes: {
        base: ["1. Base headers", 0, 1],
        ro: ["2. Report-Only CSP", 1, 1],
        fix: ["3. Fix violations", 2, 1],
        enf: ["4. Enforce CSP", 3, 1]
      },
      arrows: [["base", "ro"], ["ro", "fix"], ["fix", "enf"]],
      frames: [
        {
          caption: "Start with low-risk headers everywhere: `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors`, and staged `HSTS`.",
          on: ["base"],
          hide: ["ro", "fix", "enf"]
        },
        {
          caption: "Deploy strict nonce-based CSP under `Content-Security-Policy-Report-Only` so nothing breaks while real traffic sends violation reports.",
          on: ["base", "ro"],
          hide: ["fix", "enf"]
        },
        {
          caption: "Group reports, remove inline scripts/handlers, and verify third-party tags match `'strict-dynamic'` or explicit nonces.",
          on: ["ro", "fix"],
          hide: ["enf"]
        },
        {
          caption: "Switch to enforcing `Content-Security-Policy` once noise drops near zero, and keep reporting enabled for regressions.",
          on: ["fix", "enf"]
        }
      ]
    },
    gives: "Blocks unapproved scripts, clickjacking, MIME sniffing, URL referrer leaks, and HTTP downgrades — massive defense-in-depth.",
    not: "CSP does **NOT** fix XSS inside your own allowed JS, **CSRF**, or **backend authorization bugs** — always escape output too."
  },
  tables: [
    {
      at: 3,
      title: "Essential frontend HTTP security headers",
      head: ["Header", "Recommended value", "What it stops"],
      rows: [
        ["**`Content-Security-Policy`**", "`script-src 'nonce-...' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`", "XSS, rogue scripts, clickjacking, `<base>` hijack"],
        ["**`Strict-Transport-Security`**", "`max-age=31536000; includeSubDomains` (ramp up)", "HTTP downgrade / SSL stripping"],
        ["**`X-Content-Type-Options`**", "`nosniff`", "MIME-confusion script execution"],
        ["**`Referrer-Policy`**", "`strict-origin-when-cross-origin`", "Leaking `?token=` URLs to 3rd parties"],
        ["**`Permissions-Policy`**", "`camera=(), microphone=(), geolocation=()`", "Abusive hardware access by embeds"]
      ],
      note: "Never forget **`base-uri 'self'`** — otherwise `<base href='https://evil.com'>` hijacks relative `<script src='/app.js'>` URLs."
    }
  ],
  more: {
    4: {
      how: "Filter noisy **browser-extension CSP violations** so your team focuses only on real app blockers:",
      lang: "js",
      code: "function isRealCspViolation(report) {\n  const src = report['source-file'] || '';\n  const blocked = report['blocked-uri'] || '';\n  const noise = ['chrome-extension://', 'moz-extension://', 'safari-extension://'];\n  return !noise.some(p => src.startsWith(p) || blocked.startsWith(p));\n}\nconsole.log('extension:', isRealCspViolation({ 'source-file': 'chrome-extension://abc/x.js' }));\nconsole.log('real app:', isRealCspViolation({ 'source-file': 'https://app.com/main.js', 'blocked-uri': 'inline' }));",
      out: "extension: false\nreal app: true",
      see: "Drops 80% of false-alarm extension spam so engineers actually read CSP reports.",
      trade: "Remember to rate-limit your `report-to` endpoint so bots can't flood your logs."
    }
  },
  staff: [
    "**Static SPAs & CDN-cached HTML can't generate a fresh `nonce` per request.** On **static/CDN HTML**, use **SHA-256 hashes** (`'sha256-...'`) in `script-src` — or generate the nonce in an **Edge Worker** (never cache a static nonce — reusing one defeats CSP completely).",
    "**Don't forget `object-src 'none'` and `base-uri 'self'`!** Without `base-uri`, an HTML injection of `<base href='https://evil.com/'>` redirects *every* trusted relative script load to the attacker.",
    "**Keep `'unsafe-inline'` out of `script-src` (even if GTM asks for it):** Google Tag Manager officially supports **nonce-based CSP** — never sacrifice your whole app's CSP for one tag.",
    "**Test OAuth popups before setting `COOP: same-origin`:** `same-origin` breaks `window.opener` needed by Google/SSO popups — use **`same-origin-allow-popups`** if you support popup logins."
  ],
  deeper: {
    titles: [
      "**Nonce + `'strict-dynamic'`** vs brittle domain allowlists",
      "Static HTML / CDN cache trap: **never reuse a cached nonce** (use **hashes** or Edge Worker)",
      "Why **`base-uri 'self'`** & **`object-src 'none'`** matter",
      "Ramping **`HSTS`** safely (`300s → 1y`) & **`COOP`** with OAuth popups"
    ],
    next: ["xss", "trusted-types-dom-sinks", "supply-chain-third-party-sri"]
  },
  practice: {
    title: "Zero-outage CSP rollout",
    after: 1,
    points: [
      ["Strict directives", "Per-request **`nonce`** + **`'strict-dynamic'`**, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`."],
      ["4-step rollout", "`Report-Only` → 1–2 wk logs (filter extensions) → fix offenders → **canary enforce**."],
      ["Companion headers", "`HSTS` (ramp up), `nosniff`, `Referrer-Policy`, `Permissions-Policy`."]
    ]
  },
  senior: {
    layers: {
      title: "CSP rollout checklist",
      head: ["Phase", "Header / Action", "Goal"],
      rows: [
        ["1. Quick wins", "`nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`", "Zero-risk baseline"],
        ["2. `Report-Only`", "`CSP-Report-Only` w/ `nonce` + `report-to`", "Discover breaks at **0% outage**"],
        ["3. Clean up", "Filter extension noise; fix inline handlers & SSR nonces", "Zero first-party violations"],
        ["4. Enforce", "Canary `5% → 100%` + keep `report-to` ON", "Permanent regression shield"]
      ],
      note: "**NEVER** cache an HTML page containing a static nonce — generate per request or use **SHA-256 hashes**."
    },
    groups: [
      [
        "Non-obvious CDN bug",
        [
          ["Caching SSR HTML with a `nonce`", "If a CDN caches `index.html` with `nonce-abc123` for 10 minutes, every user shares the **same predictable nonce**, completely defeating nonce security. Use **Edge injection** or **SHA-256 hashes**."]
        ]
      ]
    ],
    measure: [
      "**Track:** CSP violation count by `(directive, blockedURI, route)` (ignore extensions), checkout conversion during canary enforce, and `HSTS` TLS coverage."
    ],
    code: {
      lang: "http",
      src: "Content-Security-Policy:\n  default-src 'self';\n  script-src 'nonce-R4nd0m' 'strict-dynamic';\n  object-src 'none';\n  base-uri 'self';\n  frame-ancestors 'none';",
      see: "Strict modern CSP — zero `'unsafe-inline'`, zero brittle giant domain allowlists!"
    },
    add: "Senior engineers write **strict nonce + `'strict-dynamic'` CSPs** (adding **`object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`**), catch the **cached-nonce trap** (hashes/Edge Worker for static sites), roll out via **`Report-Only` → filter extensions → canary enforce**, ramp **`HSTS`** cautiously, and flag **`COOP` vs OAuth popups**."
  },
  sources: [
    ["MDN: Content Security Policy (CSP)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"],
    ["web.dev: Mitigate XSS with a strict CSP (`nonce` & `strict-dynamic`)", "https://web.dev/articles/strict-csp"],
    ["OWASP: HTTP Security Response Headers Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html"]
  ],
  code: `// Per-request strict CSP builder (Express / Edge Worker / Next.js middleware!)
function buildStrictCsp(nonce, reportUrl) {
  return [
    "default-src 'self'",
    \`script-src 'nonce-\${nonce}' 'strict-dynamic'\`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    reportUrl ? \`report-uri \${reportUrl}\` : "",
  ].filter(Boolean).join("; ");
}

console.log(buildStrictCsp("r4nd0mB64==", "/api/csp-report"));`,
  walk: [
    "Uses a **fresh per-request cryptographic `nonce`** (e.g. `crypto.randomBytes(16).toString('base64')`) — **never reuse across requests.**",
    "`'strict-dynamic'` automatically trusts dynamic chunks/tags spawned by your own nonced script (ideal for Vite/Next/GTM).",
    "Includes **`object-src 'none'`**, **`base-uri 'self'`**, and **`frame-ancestors 'none'`** to close classic bypasses.",
    "Ship header under **`Content-Security-Policy-Report-Only`** first, verify zero app errors, then flip to `Content-Security-Policy`!"
  ],
  blocks: {
    main: ["js", "Strict nonce-based CSP header builder"],
    intro: "Compare the **classic weak allowlist CSP** vs **strict nonce CSP**:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Weak CSP (false security) vs Strict CSP (real XSS shield)",
        src: "WEAK:   script-src 'self' 'unsafe-inline' https://*.googleapis.com   # easily bypassed!\nSTRICT: script-src 'nonce-<rand>' 'strict-dynamic'; object-src 'none'; base-uri 'self'",
        notes: [
          "Audit any CSP quickly with Google's **CSP Evaluator** before enforcing."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Phase (0=Report-Only, 1=Enforce canary, 2=Full Enforce)", min: 0, max: 2, value: 0 },
      { id: "strict", label: "CSP style (0=unsafe-inline allowlist, 1=nonce + strict-dynamic)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.strict) return "<b class='is-bad'>WEAK CSP!</b> <code>'unsafe-inline'</code> allows injected XSS scripts to run freely — switch to <b>nonce + strict-dynamic</b>!";
      if (v.mode === 0) return "<b class='is-warn'>PHASE 1 (Report-Only):</b> Zero blocking, 0% outage risk — collect real violations &amp; filter extension noise for 1–2 weeks!";
      if (v.mode === 1) return "<b class='is-info'>PHASE 2 (Canary Enforce):</b> Blocks unapproved scripts on canary slice while monitoring errors &amp; checkout conversion!";
      return "<b class='is-good'>PHASE 3 (Full Enforce):</b> Strong XSS defense-in-depth live — keep <code>report-to</code> ON permanently!";
    }
  },
  exercises: [
    [
      "Why is **`script-src 'self' 'unsafe-inline'`** practically useless against XSS?",
      "What does `'unsafe-inline'` permit?",
      "Injected inline JS.",
      "It permits **any inline `<script>` or `onerror=` event handler** injected by XSS to execute. Remove `'unsafe-inline'` and use a **per-request `nonce`** (or SHA-256 hash)."
    ],
    [
      "Your CDN caches `index.html` for 1 hour, and someone put a **`nonce`** inside the SSR response. Why is that broken?",
      "Do all users get the same nonce?",
      "Predictable nonce.",
      "Every visitor gets the **exact same cached nonce** for an hour — attackers can embed it right into their XSS payload. Generate nonces **per request at the Edge** or use **SHA-256 hashes** on static HTML."
    ],
    [
      "Why shouldn't you set `HSTS max-age=31536000; includeSubDomains` on day one?",
      "What happens if `legacy-intranet.acme.com` doesn't have TLS yet?",
      "Locked out for a year.",
      "Browsers refuse HTTP access for a **full year**. Always start with **`max-age=300` (5 min)**, verify every subdomain supports HTTPS, then ramp up."
    ]
  ],
  myths: [
    ["Flip strict CSP straight to enforce — just fix breaks as users report them.", "False — breaks checkout/analytics instantly. **Always run `Report-Only` first** for 1–2 weeks."],
    ["Adding `script-src 'self' 'unsafe-inline'` makes your site XSS-safe.", "False — `'unsafe-inline'` **disables CSP's main XSS shield**."],
    ["Long domain allowlists are better than nonces.", "False — brittle to maintain and bypassable via CDN/JSONP gadgets. Use **`nonce` + `'strict-dynamic'`**."],
    ["CSP replaces the need for escaping and DOMPurify.", "False — CSP is a **second defense-in-depth layer**, never your primary fix."],
    ["`chrome-extension://` CSP reports mean your site has a bug.", "False — browser-extension noise. **Filter them** before alerting engineers."]
  ],
  mistakes: [
    "Caching SSR HTML containing a per-request CSP nonce (reused nonce).",
    "Omitting `base-uri 'self'` and `object-src 'none'`.",
    "Turning on `HSTS includeSubDomains; preload` before verifying every subdomain.",
    "Setting `COOP: same-origin` when OAuth login uses popups (breaks `window.opener`!)."
  ],
  say: "A strong Content Security Policy acts as a second safety net behind output escaping, telling the browser which scripts, frames, and resources may execute. Weak allowlists with 'unsafe-inline' give false confidence, so I author a strict policy using a fresh per-request cryptographic nonce paired with 'strict-dynamic' — or SHA-256 hashes for static CDN-cached HTML, never reusing a cached nonce — alongside object-src 'none', base-uri 'self', and frame-ancestors 'none' to block clickjacking. I roll it out safely in four steps: ship low-risk headers first like nosniff, Referrer-Policy, Permissions-Policy, and HSTS ramped from 5 minutes up to a year; deploy CSP in Report-Only mode for one to two weeks collecting violations; triage real offenders while filtering browser-extension noise; and finally canary-enforce while keeping reporting permanently on. Remember COOP needs same-origin-allow-popups if you use OAuth popups.",
  follow: [
    "When tightening an existing enforced CSP later, I deploy the stricter policy as a second Report-Only header alongside the current enforced one so nothing breaks during validation.",
    ["Why add **`base-uri 'self'`**?", "Prevents an attacker injecting `<base href='https://evil.com/'>` and hijacking all your trusted relative `<script src='/app.js'>` URLs."],
    ["What does **`'strict-dynamic'`** solve?", "Lets your trusted nonced loader script (like Vite/Next/GTM) dynamically load child chunks without maintaining a giant brittle domain allowlist."],
    ["What does **`X-Content-Type-Options: nosniff`** stop?", "Stops browsers MIME-sniffing an uploaded text or image file and executing it as JavaScript."],
    ["Why **`Referrer-Policy: strict-origin-when-cross-origin`**?", "Prevents leaking full paths and secret query params (like `/reset?token=...`) to third-party domains on outbound links."]
  ],
  check: [
    ["Which CSP header tests a policy **in production without blocking anything**?", "**`Content-Security-Policy-Report-Only`**."],
    ["What should replace **`'unsafe-inline'`** in a strict `script-src`?", "A **fresh per-request `nonce`** (+ **`'strict-dynamic'`**) — or **SHA-256 hashes** for static HTML."]
  ],
  quiz: [
    ["Which directive replaces `X-Frame-Options: DENY` to block **clickjacking**?", "**`frame-ancestors 'none'`**."],
    ["Why should **`HSTS`** start with **`max-age=300`** instead of 1 year?", "Verify HTTPS across **all subdomains** first — a mistake locks users out for months."],
    ["Why must you **never CDN-cache** an HTML page containing a static nonce?", "Shared/predictable nonces **completely defeat nonce-based CSP**."],
    ["Which `COOP` value avoids breaking **OAuth login popups**?", "**`same-origin-allow-popups`**."]
  ],
  keys: [
    "**Strict CSP:** fresh **`nonce` + `'strict-dynamic'`**, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'` (NO `'unsafe-inline'`!).",
    "**Safe 4-step rollout:** baseline headers → **`Report-Only`** → fix real issues (drop extension noise) → **canary enforce**.",
    "**Static/CDN HTML trap:** **never cache a nonce** — use **SHA-256 hashes** or Edge Worker injection.",
    "**Other headers:** **`HSTS`** (ramp `300s → 1y`), **`nosniff`**, **`Referrer-Policy`**, **`Permissions-Policy`**, `COOP`."
  ],
  moreKeys: [
    "Keep `report-to` active **permanently** (and rate-limit the collector).",
    "CSP is defense-in-depth — never drop escaping or DOMPurify."
  ],
  rule: "Roll out nonced CSP in Report-Only first, ban `'unsafe-inline'`, never cache a nonce, and keep reports running forever.",
  portal: {
    good: [
      "Strict CSP: `script-src 'nonce-<rand>' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` (no `'unsafe-inline'`!).",
      "Roll out via **`Report-Only`** → filter extension noise → canary enforce. Ship `HSTS`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`."
    ],
    code: {
      lang: "http",
      tags: ["security", "http", "browser"],
      src: "Content-Security-Policy-Report-Only: script-src 'nonce-R4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    }
  }
});
