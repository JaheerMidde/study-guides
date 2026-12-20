registerGuide("xss", {
  id: "xss",
  track: "security",
  order: 1,
  level: "Easy",
  title: "What is cross-site scripting (XSS)?",
  concepts: ["security", "html", "browser"],
  goal: "You will be able to spot cross-site scripting (XSS) immediately — distinguishing Stored, Reflected, and DOM-based XSS, knowing where React protects you and where it does not (`dangerouslySetInnerHTML`, `javascript:` URLs, SSR JSON), and layering DOMPurify, CSP, and `HttpOnly` cookies. The running example is a comment thread at `forum.example/posts/42`.",
  expects: "This is a foundational security filter. A weak answer says 'React prevents XSS automatically' or proposes regex stripping of `<script>`. A strong candidate explains the three XSS types, identifies React's real blind spots (`javascript:` URLs, `dangerouslySetInnerHTML`, inline SSR JSON), chooses DOMPurify for rich HTML, and clarifies that `HttpOnly` stops token theft rather than active same-origin abuse.",
  ask: [
    "What is **cross-site scripting (XSS)**, and what can an attacker steal with it?",
    "Compare **Stored**, **Reflected**, and **DOM-based** XSS.",
    "How does **React protect you**, and **where does React NOT protect you**?"
  ],
  words: [
    ["Cross-site scripting (XSS)", "Injecting attacker-controlled JavaScript into a trusted site so it executes inside the **victim's browser session**."],
    ["Untrusted data", "Anything outside your source code: form inputs, URL query/hash, API JSON, third-party feeds, even **your own database**."],
    ["Stored (persistent) XSS", "Malicious payload saved in the **DB** (comment, profile bio) — attacks **every user** who views that page."],
    ["Reflected XSS", "Malicious payload echoed straight from the **URL/request** (`?q=<script>...`) — victim clicks a crafted link."],
    ["DOM-based XSS", "Pure client-side bug where JS copies untrusted source (`location.search`, `hash`, `postMessage`) straight into a **dangerous sink** (`innerHTML`)."],
    ["Source vs Sink", "**Source:** untrusted input (`location.search`). **Sink:** API that interprets strings as code/HTML (`innerHTML`, `eval`, `document.write`)."],
    ["Output encoding (escaping)", "Turning `<`, `>`, `&`, `\"`, `'` into harmless text entities (`&lt;script&gt;`) so data **stays data**."],
    ["Sanitising (allowlist)", "Stripping dangerous tags/attributes (`<script>`, `onerror=`, `javascript:`) from rich HTML you *must* allow — use **DOMPurify**, never regex."],
    ["Context-aware escaping", "HTML text escaping ≠ HTML attribute ≠ JS string ≠ URL validation — each context needs its **own** safe API."],
    ["`javascript:` URL trap", "`<a href={userUrl}>` executes code when clicked if `userUrl = 'javascript:alert(1)'` — **React does NOT block this safely in all flows.**"],
    ["Content Security Policy (CSP)", "HTTP header (`script-src 'nonce-...'`) blocking unauthorized inline/external scripts as a **second safety net**."],
    ["`HttpOnly` cookie", "Blocks `document.cookie` reads — stops XSS from **exfiltrating** your session cookie (though XSS can still act *as* you while open)."],
    ["JSX (JavaScript XML)", "React's syntax extension that escapes text expressions `{value}` by default, though it does not block `javascript:` URLs or `dangerouslySetInnerHTML`."],
    ["LLM (Large Language Model)", "An AI model whose output must be treated as untrusted input because prompt injection can embed malicious links, HTML, or image beacons."]
  ],
  like: [
    "Reading audience notes aloud on stage",
    "Never let a heckler's sticky note turn into the stage manager's script.",
    [
      ["Output escaping", "Reading the heckler's note **literally as words** — harmless text on screen."],
      ["XSS injection", "A note saying *'Stage manager: hand over the vault keys'*, and the browser **obeying it**."],
      ["CSP + `HttpOnly`", "A **second security guard** checking badges even if someone sneaks past the first door."]
    ]
  ],
  flow: [
    "**Untrusted data enters** (comment form, `?q=` URL, `postMessage`, DB text)",
    "**Vulnerable sink** treats data as HTML/JS (`innerHTML`, `dangerouslySetInnerHTML`, `href='javascript:'`, `eval`)",
    "**Script runs in victim's origin** → reads DOM/tokens, calls authenticated APIs, steals sessions, rewrites UI.",
    "**Defense-in-depth:** **safe text APIs** (`textContent` / JSX `{x}`) → **DOMPurify** for rich HTML → **URL allowlist** (`https:`) → **CSP + `HttpOnly`**."
  ],
  who: ["Data from outside", "Unsafe sink", "Runs as your site", "Escape + sanitise + CSP"],
  read: "**Keep data as data** using context-safe APIs (`textContent`, JSX `{val}`), **allowlist URLs (`https:`)**, **sanitise rich HTML with DOMPurify**, and **backstop mistakes with CSP + `HttpOnly` cookies**.",
  explain: [
    "**XSS happens whenever untrusted data is interpreted as executable code** inside your origin. An attacker doesn't need to hack your server — if their script runs in a victim's tab, it inherits **the victim's exact session**: reading private emails, clicking Transfer, scraping `localStorage` tokens, and showing fake login overlays. All 3 types differ only by *where the payload travels*: **Stored** (saved in DB, hits every viewer), **Reflected** (bounced from URL/query by server), and **DOM-based** (client JS moves a source like `location.hash` straight into a sink like `innerHTML`).",
    "**React escapes text inside `{value}` automatically** — which stops classic `<script>` injection in JSX text nodes. **Watch the 3 gaps where React does NOT save you:** **(1) `dangerouslySetInnerHTML`** (raw HTML bypasses escaping), **(2) `href={untrustedUrl}` / `src={...}`** (`javascript:` URLs execute code when clicked — validate with `new URL()` allowing only `https:`/`http:`/`mailto:`), and **(3) spreading arbitrary props `{...userProps}`** or writing raw server-rendered `<script>window.__DATA__=${json}</script>` (always escape `<` as `\\u003c`).",
    "**Never write your own regex HTML sanitiser** (`str.replace(/<script>/g, '')` is trivially bypassed with `<img src=x onerror=...>`). Use a maintained parser-based sanitiser like **DOMPurify** when you truly must render rich HTML, and always pair primary fixes with **defense-in-depth**: strict **CSP (`nonce`)**, **Trusted Types**, and **`HttpOnly; Secure; SameSite` cookies**."
  ],
  steps: [
    [
      "Inventory **untrusted sources**",
      "Form inputs, URL query/hash, `postMessage`, DB rows, API responses, and third-party/LLM markdown output.",
      "Even 'your own database' is untrusted if any user wrote into it."
    ],
    [
      "Audit every **dangerous sink**",
      "Search codebase for `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, `dangerouslySetInnerHTML`, dynamic `href`/`src`.",
      "Untrusted data only causes XSS when it reaches a sink that **parses code/HTML**."
    ],
    [
      "Use **safe text APIs** by default",
      "Prefer `el.textContent = data` and JSX `{data}` — **never** build HTML strings with template literals (`\`<p>${name}</p>\``).",
      "Kills 90% of XSS bugs cleanly at zero runtime cost."
    ],
    [
      "Sanitise **only required rich HTML** with **DOMPurify**",
      "Allowlist safe tags (`b`, `p`, `a`, `ul`), strip event handlers (`onerror=`) and unsafe schemes (`javascript:`). **Never regex.**",
      "Maintained HTML parsers handle weird nesting/encoding tricks that regex misses."
    ],
    [
      "Validate **URLs** & **JSON-in-`<script>`** by context",
      "Parse links via `new URL(u, origin)` and allow only `['https:', 'http:', 'mailto:']`. Escape `<` as `\\u003c` inside inline `<script>` JSON.",
      "Closes the exact gaps **React JSX does not block automatically**."
    ],
    [
      "Add **defense-in-depth** (`CSP` + `HttpOnly` + Trusted Types)",
      "Ship a **nonce-based CSP** blocking unapproved inline scripts, store session tokens in **`HttpOnly` cookies**, and lock down DOM sinks with **Trusted Types**.",
      "Turns one accidental developer slip into a blocked harmless attempt instead of a breach."
    ]
  ],
  detail: {
    gives: "Data stays harmless text across every rendering context, with CSP and `HttpOnly` catching unexpected mistakes.",
    not: "XSS defense does **not** prevent CSRF (forged cross-site requests) or supply-chain attacks inside compromised npm packages.",
    seq: {
      at: 2,
      lanes: ["Attacker", "Your site", "Victim"],
      rows: [
        ["Plant", 0, 1, "Comment with hidden code"],
        ["Visit", 2, 1, "Opens the page"],
        ["Visit", 1, 2, "Page with the comment as HTML"],
        ["Harm", 2, 0, "Private data sent away"]
      ],
      read: "The victim did nothing wrong. Escaping the comment when the page is built stops the attack at the third message."
    }
  },
  tables: [
    {
      at: 3,
      title: "Safe output rule by rendering context",
      head: ["Context", "Safe approach", "Dangerous mistake"],
      rows: [
        ["Plain text", "`el.textContent` / JSX **`{value}`**", "`el.innerHTML = value`"],
        ["Rich user HTML", "**DOMPurify** + `dangerouslySetInnerHTML`", "Regex stripping (`replace('<script>')`)"],
        ["Link `href` / `src`", "Allowlist **`https:` / `http:` / `mailto:`**", "`href={userUrl}` (`javascript:`!)"],
        ["Embedded SSR JSON", "`type='application/json'` + replace `<` → `\\u003c`", "Raw `JSON.stringify` in `<script>`"]
      ],
      note: "Different contexts have different escape rules — **one helper does NOT fit all.**"
    }
  ],
  more: {
    3: {
      how: "Press F12 (Inspect → Console), paste and run to prove **`textContent`** neutralizes `<img onerror>`:",
      lang: "js",
      code: "const el = document.createElement('p');\nel.textContent = '<img src=x onerror=alert(1)>';\nconsole.log('child nodes:', el.children.length);\nconsole.log('safe html:', el.innerHTML);",
      out: "child nodes: 0\nsafe html: &lt;img src=x onerror=alert(1)&gt;",
      see: "`textContent` created **zero child elements** — the `<img onerror>` attack became harmless literal text.",
      trade: "Use `textContent` whenever you don't need formatting; reserve DOMPurify strictly for rich text."
    }
  },
  staff: [
    "**Failure mode: regex stripping fails on HTML parser edge cases.** On `forum.example/posts/42`, attackers skip `<script>` and ship `<img src=x onerror=...>`, `<svg onload=...>`, or `href='javascript:'`; only a real HTML parser allowlist like DOMPurify holds up.",
    "**Audit secondary sinks:** Markdown renderers with raw HTML enabled (`rehype-raw`) or unchecked links silently re-introduce XSS — including inside LLM chat output.",
    "**Trade-off: `HttpOnly` reduces blast radius but does not stop XSS.** An active script on your origin can still call `fetch('/api/transfer', { credentials: 'include' })` as the victim while the tab stays open.",
    "**Scale defense with tooling:** ban raw `dangerouslySetInnerHTML` via ESLint (require one `<SafeHtml />` wrapper calling DOMPurify) and roll out CSP plus Trusted Types."
  ],
  deeper: {
    titles: [
      "Stored vs Reflected vs DOM-based XSS",
      "Where **React does NOT protect you** (`dangerouslySetInnerHTML`, `javascript:`, SSR JSON)",
      "Why regex HTML sanitisers always get bypassed",
      "Why `HttpOnly` cookies **reduce** XSS impact without eliminating it"
    ],
    next: ["cookies-samesite-csrf", "security-headers-csp", "trusted-types-dom-sinks"]
  },
  practice: {
    title: "3-layer XSS defense",
    after: 1,
    points: [
      ["1. Safe APIs first", "`textContent` / JSX `{x}` + URL scheme allowlist (`https:`)."],
      ["2. Maintain, don't regex", "Use **DOMPurify** for rich HTML + `<` → `\\u003c` for SSR JSON."],
      ["3. Defense-in-depth", "**Strict CSP (`nonce`)** + **Trusted Types** + **`HttpOnly` cookies**."]
    ]
  },
  senior: {
    layers: {
      title: "The 3 types of XSS",
      head: ["Type", "Where payload lives", "Example"],
      rows: [
        ["**Stored**", "Saved in backend DB", "Comment containing `<img onerror=...>`"],
        ["**Reflected**", "Server echoes URL/request", "`/search?q=<script>...` in link"],
        ["**DOM-based**", "Client JS source → sink", "`el.innerHTML = location.hash`"]
      ],
      note: "All 3 run attacker JS with **full powers of the victim's origin**."
    },
    groups: [
      [
        "Non-obvious React gap",
        [
          ["`<a href={userUrl}>`", "`javascript:fetch(...)` executes on click even in React. Validate with `new URL()` and **allowlist `https:`, `http:`, `mailto:`**."]
        ]
      ]
    ],
    measure: [
      "**Audit & CI:** ESLint banning raw `innerHTML` / `dangerouslySetInnerHTML` outside a single `<SafeHtml>` wrapper, plus **CSP Report-Only** violation telemetry."
    ],
    code: {
      lang: "js",
      src: "function safeHref(raw) {\n  try {\n    const u = new URL(raw, 'https://example.com');\n    return ['https:', 'http:', 'mailto:'].includes(u.protocol) ? u.href : '#';\n  } catch { return '#'; }\n}",
      see: "Blocks **`javascript:`**, **`data:`**, and **`vbscript:`** URL XSS cleanly."
    },
    add: "Senior engineers explain **all 3 XSS types**, catch **React's blind spots (`javascript:` URLs, `dangerouslySetInnerHTML`, prop spread, SSR JSON)**, ban **regex sanitisers in favor of DOMPurify**, clarify **`HttpOnly` stops token theft (not forged same-origin calls)**, and enforce **CSP + Trusted Types + ESLint guardrails**."
  },
  sources: [
    ["OWASP: Cross-Site Scripting (XSS) Prevention Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"],
    ["MDN: Cross-site scripting (XSS)", "https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS"],
    ["DOMPurify (maintained HTML sanitiser)", "https://github.com/cure53/DOMPurify"]
  ],
  code: `// Safe URL scheme allowlist + SSR JSON escaper (closes React's blind spots!)
function safeHref(input) {
  try {
    const u = new URL(String(input), "https://example.com");
    return ["https:", "http:", "mailto:"].includes(u.protocol) ? u.href : "#";
  } catch {
    return "#";
  }
}

function safeJsonScript(obj) {
  return JSON.stringify(obj).replace(/</g, "\\\\u003c");
}

console.log("evil js link:", safeHref("javascript:alert(1)"));
console.log("good link:", safeHref("https://developer.mozilla.org"));
console.log("script json:", safeJsonScript({ name: "</script><b>hi</b>" }));`,
  walk: [
    "`safeHref` parses with `new URL()` and **allowlists** safe protocols — defeating tricks like `  JaVaScRiPt:...`.",
    "`safeJsonScript` escapes `<` to `\\u003c` so user text containing `</script>` can never break out of an SSR data tag.",
    "Always pair plain text with `textContent` / JSX `{value}`, and rich HTML with **DOMPurify**.",
    "Backstop everything with a **nonce-based CSP** and **`HttpOnly` cookies**."
  ],
  blocks: {
    main: ["js", "URL allowlist + SSR JSON escaper"],
    intro: "Compare the **classic `str.replace('<script>')` bypass** proving why regex sanitisers always fail:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Why naive regex HTML stripping fails instantly",
        src: "const naive = s => s.replace(/<script>.*?<\\/script>/gi, '');\nconsole.log(naive('<img src=x onerror=alert(1)>'));\nconsole.log(naive('<scr<script>ipt>alert(1)</scr</script>ipt>'));",
        out: "<img src=x onerror=alert(1)>\n<script>",
        notes: [
          "Both attacks **sail right past the regex** — always use a **real parser allowlist like DOMPurify**."
        ]
      }
    ]
  },
  demo: {
    read: "Before changing the output API on `forum.example/posts/42`, predict whether regex stripping stops `<svg onload>` or whether `textContent` alone blocks `href='javascript:'`.",
    controls: [
      { id: "sink", label: "Output API (0=innerHTML, 1=regex strip, 2=textContent/DOMPurify+CSP)", min: 0, max: 2, value: 2 },
      { id: "scheme", label: "Link check (0=raw href, 1=https:/mailto: allowlist)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.sink === 0) return "<b class='is-bad'>Vulnerable.</b> <code>innerHTML</code> executes <code>&lt;img onerror=...&gt;</code> straight inside victim's origin.";
      if (v.sink === 1) return "<b class='is-bad'>Bypassable.</b> Regex filters miss <code>&lt;svg onload&gt;</code>, nesting &amp; encoding tricks — use <b>DOMPurify</b>.";
      return v.scheme
        ? "<b class='is-good'>Defense-in-depth safe.</b> Text escaped / DOMPurify allowlisted, URL scheme checked, CSP backstops mistakes."
        : "<b class='is-warn'>Partial gap.</b> Text is safe, <b>but</b> raw <code>href={userUrl}</code> still allows <code>javascript:</code> XSS clicks.";
    }
  },
  exercises: [
    [
      "Why does **`<a href={userUrl}>Website</a>`** stay vulnerable to XSS even inside React?",
      "What happens if `userUrl` starts with `javascript:`?",
      "Protocol execution.",
      "React renders the attribute verbatim — clicking runs arbitrary JS. Always **allowlist `https:`, `http:`, `mailto:`** via `new URL()`."
    ],
    [
      "A dev writes `bio.replace(/<script>/gi, '')` to prevent XSS. Name **2 payloads** that bypass it immediately.",
      "Think event handlers & nested tags.",
      "Beyond `<script>`.",
      "**`<img src=x onerror=alert(1)>`**, **`<svg onload=alert(1)>`**, or `<scr<script>ipt>`. Never use regex — use **DOMPurify**."
    ],
    [
      "Your session cookie is **`HttpOnly`**. Does that mean XSS can no longer hurt the user?",
      "What can JS still do while running on your origin?",
      "Make requests as the victim.",
      "**No.** XSS can't read `document.cookie`, *yet* it can still call **`fetch('/api/transfer', { credentials: 'include' })`**, read page data, and spoof login forms."
    ]
  ],
  myths: [
    ["React makes XSS impossible.", "False — **`dangerouslySetInnerHTML`**, **`href='javascript:'`**, prop spreads, and raw SSR `<script>` tags all allow XSS."],
    ["Stripping `<script>` tags with regex stops XSS.", "False — `<img onerror>`, `<svg onload>`, and encoding tricks bypass regex easily. Use **DOMPurify**."],
    ["Your own database is 'trusted' data.", "False — if *any* user submitted it (comments, names, imports), it is **untrusted** until escaped on output."],
    ["`HttpOnly` cookies completely neutralize XSS.", "False — stops **token exfiltration**, NOT active JS making authenticated requests as the victim."],
    ["Client-side escaping lets you skip CSP.", "False — **CSP + Trusted Types** are essential defense-in-depth when someone eventually makes a mistake."]
  ],
  mistakes: [
    "Building HTML strings via template literals and assigning to `innerHTML`.",
    "Trusting URLs in `href` / `window.open` without allowlisting `https:`/`http:`/`mailto:`.",
    "Writing custom regex HTML sanitisers instead of DOMPurify.",
    "Assuming `HttpOnly` eliminates the need for XSS escaping and CSP."
  ],
  say: "On `forum.example/posts/42`, XSS happens when untrusted data executes as code inside a victim's browser — whether Stored in the DB, Reflected from a URL, or DOM-based from `location.hash` into `innerHTML`. I keep data as data using `textContent` or JSX text nodes, DOMPurify (never regex) for required rich HTML, an `https:`/`http:`/`mailto:` allowlist for links since React does not block `javascript:` URLs, and `<` escaping in SSR JSON. Then I layer strict nonce-based CSP, Trusted Types, and `HttpOnly` cookies — remembering `HttpOnly` prevents token theft, not active same-origin requests.",
  follow: [
    "In larger teams I also add ESLint rules banning raw innerHTML or dangerouslySetInnerHTML outside one audited SafeHtml component wrapped in DOMPurify.",
    ["Difference between **escaping** and **sanitising**?", "**Escaping** turns special characters into harmless **plain text** (`<` → `&lt;`). **Sanitising** parses **HTML you want to keep** (`<b>`, `<a>`) and strips dangerous tags/attributes/schemes."],
    ["Difference between **Stored**, **Reflected**, and **DOM-based** XSS?", "Stored = **persisted in DB**; Reflected = **echoed from request/URL**; DOM-based = **client JS moves untrusted source into a DOM sink**."],
    ["Why escape `<` as `\\u003c` inside SSR JSON?", "Stops attacker text containing **`</script>`** from closing the script tag early and executing arbitrary JS."],
    ["What's the #1 XSS risk in **AI/LLM chat apps**?", "Rendering model output as **unsanitised markdown/HTML** or unchecked links/images — prompt injection can trick models into emitting XSS payloads."]
  ],
  check: [
    ["Why does `<a href={userUrl}>Website</a>` on `forum.example/posts/42` stay vulnerable even though React escapes JSX?", "React renders `href` verbatim, so a `javascript:` URL runs code on click; parse and allowlist `https:`, `http:`, and `mailto:` explicitly."],
    ["If session cookies are `HttpOnly`, what damage can an XSS payload on `forum.example/posts/42` still cause?", "It cannot read `document.cookie`, but it can still make authenticated `fetch` calls as the user, read visible DOM data, and inject fake login forms."]
  ],
  quiz: [
    ["Why does stripping `<script>` tags with regex fail immediately against real XSS payloads?", "Attackers bypass regex with `<img src=x onerror=...>`, `<svg onload=...>`, and nested tags; use a real HTML parser like DOMPurify."],
    ["How would you tell Stored XSS apart from DOM-based XSS during an incident?", "Stored XSS comes from untrusted data persisted in the database; DOM-based XSS runs entirely in client JS copying a source like `location.hash` into a sink like `innerHTML`."],
    ["What breaks if you interpolate raw `JSON.stringify(post)` inside an inline `<script>` tag for SSR?", "A comment containing `</script>` closes the tag early and lets the rest execute as HTML/JS; escape `<` as `\\u003c`."],
    ["When should you choose DOMPurify over `textContent`?", "Use `textContent` whenever plain text is enough; reach for DOMPurify only when rich HTML formatting must be preserved."]
  ],
  keys: [
    "**3 types:** **Stored** (DB), **Reflected** (request/URL), **DOM-based** (client source → sink).",
    "**React gaps:** `dangerouslySetInnerHTML`, **`href='javascript:'`**, prop spreads, raw SSR `<script>` JSON.",
    "**Safe output:** `textContent`/JSX → **DOMPurify** (never regex) → URL allowlist → `<` → `\\u003c`.",
    "**Defense-in-depth:** **CSP + Trusted Types + `HttpOnly`** (`HttpOnly` stops theft, not active abuse)."
  ],
  moreKeys: [
    "Ban raw `dangerouslySetInnerHTML` in ESLint outside one audited `<SafeHtml>` component.",
    "Treat **LLM/AI output** and **your own DB** as untrusted data."
  ],
  rule: "Never let untrusted data become executable markup — escape for text, DOMPurify for HTML, allowlist URLs, and backstop with CSP.",
  portal: {
    good: [
      "Stored, Reflected, DOM-based XSS: untrusted data executed as code. Use `textContent`/JSX, **DOMPurify** (no regex), URL allowlist.",
      "Watch React gaps (`href='javascript:'`, `dangerouslySetInnerHTML`, SSR JSON); layer **CSP + Trusted Types + `HttpOnly`**."
    ],
    code: {
      lang: "js",
      tags: ["security", "html", "browser"],
      src: "el.textContent = userInput; // safe!\n// URLs: allowlist ['https:', 'http:', 'mailto:'] via new URL()!"
    }
  }
});
