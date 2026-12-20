registerGuide("trusted-types-dom-sinks", {
  id: "trusted-types-dom-sinks",
  track: "security",
  order: 6,
  level: "Hard",
  title: "Trusted Types, DOM sinks and defending a large codebase against XSS",
  concepts: ["security", "browser", "architecture", "governance"],
  goal: "You will be able to **eliminate DOM-XSS structurally across a huge multi-team codebase** — enforcing **W3C Trusted Types** via CSP (`require-trusted-types-for 'script'`), centralizing **named policies (`DOMPurify`)**, rolling out safely via `Report-Only` + **default policy**, and combining **ESLint bans + CI taint checks + security owners**.",
  expects: "Principal-level web security scaling question. Interviewers love moving past *'tell devs to be careful'* to **structural prevention**: **Trusted Types rejecting raw strings at `innerHTML` / `script.src` / `eval`**, **the 3 Trusted Types (`TrustedHTML`, `TrustedScript`, `TrustedScriptURL`)**, **tiny allowlisted named policies**, **CSP `trusted-types` rollout**, and **preventing regressions with ESLint + Code Owners**.",
  ask: [
    "How do **Trusted Types** stop DOM-XSS at the **browser engine level**?",
    "How do you defend a **500k-line, 100-engineer frontend codebase** against XSS **without relying on code review alone**?",
    "How do you roll out **Trusted Types** safely on an app that uses **third-party libraries**?"
  ],
  words: [
    ["DOM XSS sink", "Dangerous browser API that parses strings as HTML/JS: **`innerHTML`**, **`outerHTML`**, **`document.write`**, **`insertAdjacentHTML`**, **`script.src`**, **`eval`**, **`Function()`**."],
    ["Trusted Types API", "Browser security feature turning dangerous sinks into **typed APIs** that **reject raw strings** — accepting **only** objects minted by approved policies."],
    ["3 Trusted Types", "**`TrustedHTML`** (`innerHTML`), **`TrustedScript`** (`eval`, `script.text`), **`TrustedScriptURL`** (`script.src`, `importScripts`)."],
    ["Named Policy", "`trustedTypes.createPolicy('sanitize-html', { createHTML: s => DOMPurify.sanitize(s) })` — **auditable choke point**."],
    ["`require-trusted-types-for 'script'`", "CSP directive turning Trusted Types **enforcement ON** — throws `TypeError` if *any* code writes a raw string to a sink."],
    ["`trusted-types <allowlist>`", "CSP directive restricting **which policy names** may even be created (stops devs from inventing a bypass policy `createPolicy('yolo', s => s)`!)."],
    ["`default` policy", "Special fallback policy called when *legacy/3rd-party* code passes a raw string to a sink — great **migration bridge** (log + sanitise)."],
    ["Bypass policy anti-pattern", "Writing `createPolicy('pass', { createHTML: x => x })` — destroys Trusted Types. **Lock policy creation with `CODEOWNERS` + ESLint.**"],
    ["Google's insight (scale)", "Auditing 1,000 developers manually fails; locking down **~60 DOM sinks** to **1–3 tiny policies** makes XSS reviews tractable."],
    ["`Report-Only` rollout", "Using `Content-Security-Policy-Report-Only: require-trusted-types-for 'script'` to catch **every violating sink & library** before enforcing."],
    ["`DOMPurify` integration", "`DOMPurify.sanitize(dirty, { RETURN_TRUSTED_TYPE: true })` returns a genuine **`TrustedHTML`** object directly."],
    ["Safe wrapper component", "Banning raw `dangerouslySetInnerHTML` in ESLint so teams must use **`<SafeHtml html={...} />`** backed by the single audited policy."]
  ],
  like: [
    "Replacing 500 unlocked side doors with one airport security lane",
    "Security guards don't inspect every suitcase in the parking lot — everything MUST pass through one scanner.",
    [
      ["Manual code review alone", "Hiring 50 guards to chase **100 engineers** writing `innerHTML` anywhere in 500k lines — someone *always* slips."],
      ["Trusted Types", "Welding the door shut so **raw strings literally throw a `TypeError`** unless stamped by **`createPolicy('sanitize')`**."],
      ["`CODEOWNERS` + `trusted-types` CSP", "Locking the **stamp machine** in the Security team's vault so nobody prints fake stamps."]
    ]
  ],
  flow: [
    "**Step 1 — Static guardrails:** ESLint bans `innerHTML`, `eval`, raw `dangerouslySetInnerHTML` (force `<SafeHtml />` wrapper)",
    "**Step 2 — Define 1–2 strict policies:** `trustedTypes.createPolicy('app-html', { createHTML: s => DOMPurify.sanitize(s) })` — owned by **Security `CODEOWNERS`**.",
    "**Step 3 — `Report-Only` discovery:** `CSP-Report-Only: require-trusted-types-for 'script'; trusted-types app-html default;`",
    "**Step 4 — Bridge 3rd-party libs:** temporary **`default`** policy logs offenders (upgrade libs / allowlist strictly)",
    "**Step 5 — Enforce + lock down:** flip to **`Content-Security-Policy`**, shrink `default` to 0 violations, **never allow passthrough policies.**"
  ],
  who: ["Typed DOM sinks", "3 Trusted Types", "Named policies", "ESLint + CODEOWNERS", "`Report-Only` + `default`"],
  read: "**Stop trusting code review alone at scale** — shrink all XSS risk into **1–3 audited Trusted Types policies** guarded by **CSP, ESLint, and `CODEOWNERS`**.",
  explain: [
    "In a 10-person startup, careful code review catches most `innerHTML` bugs. In a **500k-line codebase with 100 engineers and 400 npm packages**, telling people *'please don't write DOM-XSS'* **always fails**. Google solved this structurally with **W3C Trusted Types** (now adopted broadly in Chromium and standardizing across browsers): instead of chasing 1,000 developers, you lock down the **tiny fixed set of ~60 dangerous DOM sinks** (`innerHTML`, `document.write`, `script.src`, `eval`).",
    "When CSP includes **`require-trusted-types-for 'script'`**, writing a raw string like `el.innerHTML = userText` **throws a `TypeError` immediately.** Sinks only accept objects created by an **approved `trustedTypes.createPolicy(...)`**: **`TrustedHTML`**, **`TrustedScript`**, or **`TrustedScriptURL`**. Adding **`trusted-types app-html`** locks down **which policy names are allowed**, stopping a dev (or rogue library) from creating an un-reviewed `'bypass'` policy.",
    "**Roll it out pragmatically without breaking third-party scripts:** **(1)** Start with ESLint bans + a `<SafeHtml />` wrapper. **(2)** Ship **`Content-Security-Policy-Report-Only`** with a **`default`** policy that logs every raw-string violation (catching GTM, React internals, old jQuery plugins). **(3)** Upgrade/patch offenders or isolate them in **sandboxed iframes**. **(4)** Flip to **enforcing CSP**, put policy files under **Security `CODEOWNERS`**, and pair with **strict nonce CSP** + **feature-flag/DOMPurify checks**."
  ],
  steps: [
    [
      "Enforce **ESLint + `<SafeHtml />`** safe defaults first",
      "Ban `innerHTML`, `outerHTML`, `document.write`, `eval`, and raw `dangerouslySetInnerHTML` outside **one audited `<SafeHtml />`** wrapper.",
      "Eliminates 90% of first-party violations *before* enabling browser enforcement."
    ],
    [
      "Create **tiny, strict named Trusted Types policies**",
      "Example: `app-html` calling **`DOMPurify.sanitize`**, `app-script-url` **allowlisting exact CDN origins**. Put policy file under **`Security CODEOWNERS`**.",
      "Security reviews **20 lines of policy code** instead of 500,000 lines of feature PRs."
    ],
    [
      "Turn on **`CSP-Report-Only`** with **`require-trusted-types-for 'script'`**",
      "Start with `trusted-types app-html app-script-url default;`; collect violation stack traces across real traffic (staging + prod).",
      "Reveals every hidden sink inside **third-party SDKs, analytics tags, and legacy bundles** at zero risk."
    ],
    [
      "Fix offenders & use **`default` policy** only as a temporary bridge",
      "Upgrade old libraries; keep `default` policy **sanitising & logging** (NOT blindly returning `x => x`!) until violations hit near zero.",
      "Avoids breaking revenue pages while burning down legacy sinks steadily."
    ],
    [
      "Restrict **allowed policy names** in CSP (`trusted-types ...`)",
      "List *exact* approved policy names — **block arbitrary `createPolicy()` calls** and **never allow `'allow-duplicates'`** unless strictly needed.",
      "Prevents devs or compromised packages from sneaking in a passthrough `'yolo'` policy."
    ],
    [
      "Enforce + run **continuous CI security checks**",
      "Flip `Report-Only` → **`Content-Security-Policy`**, pair with **Semgrep/CodeQL taint rules**, and remember progressive support (Safari/Firefox **DOMPurify + ESLint** still protect).",
      "Defense-in-depth protects **100% of browsers** while Chromium enforces hard runtime typing."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "Trusted Types guarding dangerous DOM sinks",
      boxes: {
        raw: ["Untrusted string", 0, 1],
        pol: ["Sanitizer policy", 1, 0],
        sink: ["innerHTML sink", 2, 1],
        blk: ["TypeError blocked", 1, 2]
      },
      arrows: [["raw", "blk"], ["raw", "pol"], ["pol", "sink"]],
      frames: [
        {
          caption: "When Trusted Types are enforced, assigning a raw string straight to `element.innerHTML` throws a `TypeError` immediately.",
          on: ["raw", "blk"],
          hide: ["pol", "sink"]
        },
        {
          caption: "Only values created by a named, audited policy (for example running DOMPurify) return a `TrustedHTML` wrapper.",
          on: ["raw", "pol"],
          hide: ["blk", "sink"]
        },
        {
          caption: "The DOM sink accepts the `TrustedHTML` object and rejects every unreviewed code path across the whole app.",
          on: ["pol", "sink"],
          hide: ["blk"]
        },
        {
          caption: "Lock `trusted-types` in CSP to list only your audited policy names so attackers cannot register their own bypass policy.",
          on: ["pol", "sink"]
        }
      ]
    },
    gives: "Reduces DOM-XSS auditing from **500k lines** down to **1–3 tiny Security-owned policies**, catching even **zero-day library bugs** at runtime.",
    not: "Trusted Types **does NOT block server-side reflected/stored HTML** (pair with **nonce CSP + SSR escaping**) or **`href='javascript:'` clicks** (allowlist URLs)."
  },
  tables: [
    {
      at: 2,
      title: "The 3 Trusted Types and what they guard",
      head: ["Type", "Example sinks locked down", "Safe policy rule"],
      rows: [
        ["**`TrustedHTML`**", "`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`", "**`DOMPurify.sanitize(s)`**"],
        ["**`TrustedScript`**", "`eval()`, `new Function()`, `script.text`, string `setTimeout`", "Usually **ban completely.**"],
        ["**`TrustedScriptURL`**", "`script.src`, `Worker()`, `importScripts()`", "**Allowlist exact HTTPS CDN origins.**"]
      ],
      note: "Combine with **`require-trusted-types-for 'script'`** — omitting **`'script'`** leaves sinks unlocked."
    }
  ],
  more: {
    2: {
      how: "Test how an **allowlisted `TrustedScriptURL` policy** blocks arbitrary attacker script URLs cleanly:",
      lang: "js",
      code: "const ALLOWED_ORIGINS = new Set(['https://cdn.acme.com']);\nfunction checkScriptUrl(raw) {\n  const u = new URL(raw);\n  if (!ALLOWED_ORIGINS.has(u.origin)) throw new TypeError('Blocked script origin: ' + u.origin);\n  return u.href;\n}\nconsole.log('ok:', checkScriptUrl('https://cdn.acme.com/widget.js'));\ntry { checkScriptUrl('https://evil.com/hack.js'); } catch (e) { console.log('blocked:', e.message); }",
      out: "ok: https://cdn.acme.com/widget.js\nblocked: Blocked script origin: https://evil.com",
      see: "One tiny **origin-allowlisting policy** blocks dynamic `script.src` hijacks across the entire codebase.",
      trade: "Remember to check **path prefixes** too if a CDN hosts untrusted user uploads on the same origin."
    }
  },
  staff: [
    "**Don't forget `default` policy danger:** writing `default: { createHTML: s => s }` turns Trusted Types into expensive decoration. A safe `default` policy **sanitises** via DOMPurify and logs a metric so you can drive it down to `0`!",
    "**Keep policy count TINY (`1–3`):** if 40 feature teams each create their own policy, you're back to 40 un-audited places to screw up. Guard `trustedTypes.createPolicy` with **ESLint + Security `CODEOWNERS`**.",
    "**Watch `href='javascript:'`!** Trusted Types **does NOT block `<a href='javascript:...'>`** — keep your `safeHref()` URL allowlist in React/ESLint.",
    "**Browser support honesty:** Chromium enforces Trusted Types hard at runtime, while **progressive fallback** (`DOMPurify` + ESLint + Semgrep + nonce CSP) keeps Firefox/Safari equally safe."
  ],
  deeper: {
    titles: [
      "The 3 Trusted Types (`TrustedHTML`, `TrustedScript`, `TrustedScriptURL`)",
      "Scaling security with **CODEOWNERS + ESLint + Semgrep**",
      "Safe `default` migration policy vs passthrough bypass anti-pattern",
      "Trusted Types blind spots (**SSR HTML**, **`href='javascript:'`**)"
    ],
    next: ["xss", "security-headers-csp", "supply-chain-third-party-sri"]
  },
  practice: {
    title: "Defending 500k lines against XSS",
    after: 1,
    points: [
      ["Choke points, not reviews", "Lock ~60 DOM sinks behind **1–3 Security-owned Trusted Types policies**."],
      ["Roll out cleanly", "ESLint `<SafeHtml>` → `Report-Only` + sanitising `default` → enforce `trusted-types`!"],
      ["Close remaining gaps", "Keep **nonce CSP**, **`safeHref()`**, and **SSR escaping** (Trusted Types doesn't cover those)."]
    ]
  },
  senior: {
    layers: {
      title: "Org-wide DOM-XSS defense architecture",
      head: ["Layer", "Tool", "Guarantee"],
      rows: [
        ["Build / IDE", "ESLint banning raw sinks + `<SafeHtml>`", "Fast feedback before PR"],
        ["Code review", "`CODEOWNERS` on Trusted Types policy file", "Stops passthrough bypasses"],
        ["CI static", "Semgrep / CodeQL taint analysis", "Finds multi-file data flows"],
        ["Runtime (hard)", "**Trusted Types + `trusted-types` CSP**", "Throws `TypeError` on raw strings."],
        ["Backstop", "Nonce CSP + `safeHref()` + DOMPurify", "Covers SSR, links, & all browsers"]
      ],
      note: "**Review 20 lines of policy code**, not 500,000 lines of feature diffs."
    },
    groups: [
      [
        "Non-obvious gap",
        [
          ["Does Trusted Types stop **`<a href='javascript:alert(1)'>`**?", "**NO.** Navigation schemes are **not** Trusted Type sinks — keep explicit `https:`/`http:`/`mailto:` URL validation."]
        ]
      ]
    ],
    measure: [
      "**Track:** Trusted Types `Report-Only` violation count (burn down to **`0`**), number of named policies (keep **`<= 3`**), and ESLint bypass exceptions."
    ],
    code: {
      lang: "http",
      src: "Content-Security-Policy:\n  require-trusted-types-for 'script';\n  trusted-types app-html app-script-url;",
      see: "Browser rejects raw strings at `innerHTML`, `eval`, and `script.src` — **and** blocks unauthorized policy names!"
    },
    add: "Senior engineers **solve XSS structurally rather than lecturing devs**, explain **all 3 Trusted Types + exact CSP directives**, warn against **passthrough policies (`CODEOWNERS`!)**, roll out via **`Report-Only` + sanitising `default`**, note **SSR/`href='javascript:'` blind spots**, and layer **ESLint + Semgrep + nonce CSP + DOMPurify**."
  },
  sources: [
    ["MDN: Trusted Types API", "https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API"],
    ["web.dev: Prevent DOM-based XSS with Trusted Types", "https://web.dev/articles/trusted-types"],
    ["DOMPurify: Trusted Types support (`RETURN_TRUSTED_TYPE`)", "https://github.com/cure53/DOMPurify"]
  ],
  code: `// Minimal Trusted Types policy bootstrap (guard with Security CODEOWNERS!)
function initPolicies(tt, sanitizeHtml, allowedOrigins) {
  if (!tt?.createPolicy) return null; // progressive enhancement for non-TT browsers

  const htmlPolicy = tt.createPolicy("app-html", {
    createHTML: dirty => sanitizeHtml(dirty), // e.g. DOMPurify.sanitize(dirty)
  });

  const scriptUrlPolicy = tt.createPolicy("app-script-url", {
    createScriptURL: raw => {
      const u = new URL(raw, "https://cdn.example.com");
      if (!allowedOrigins.has(u.origin)) throw new TypeError("Blocked origin: " + u.origin);
      return u.href;
    },
  });

  return { htmlPolicy, scriptUrlPolicy };
}

// Node-safe demo with a tiny stub
const mockTt = { createPolicy: (name, rules) => ({ name, ...rules }) };
const { scriptUrlPolicy } = initPolicies(mockTt, s => s, new Set(["https://cdn.example.com"]));
console.log("approved:", scriptUrlPolicy.createScriptURL("https://cdn.example.com/a.js"));`,
  walk: [
    "Gracefully no-ops where `window.trustedTypes` isn't present — **never breaks older browsers**.",
    "Keeps **only 2 named policies** (`app-html`, `app-script-url`) — easy for Security to audit & protect with `CODEOWNERS`!",
    "Pair with **`trusted-types app-html app-script-url;`** in CSP so nobody can create a sneaky `'bypass'` policy.",
    "For `app-html`, call **`DOMPurify.sanitize(dirty)`** inside `createHTML` — **never** return `dirty` untouched."
  ],
  blocks: {
    main: ["js", "Auditable Trusted Types policies"],
    intro: "Compare the **exact CSP enforcing Trusted Types** (no `'allow-duplicates'`, no passthrough):",
    blocks: [
      "main",
      {
        lang: "http",
        title: "Enforced Trusted Types CSP header",
        src: "Content-Security-Policy: require-trusted-types-for 'script'; trusted-types app-html app-script-url dompurify;",
        notes: [
          "During migration, add **`default`** temporarily (with a sanitising + logging fallback) until reports hit zero."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tt", label: "Trusted Types enforced? (0=off, 1=Report-Only, 2=Enforce)", min: 0, max: 2, value: 2 },
      { id: "policy", label: "Policy (0=raw string, 1=passthrough x=>x, 2=DOMPurify)", min: 0, max: 2, value: 2 }
    ],
    run: v => {
      if (v.tt === 0) return "<b class='is-bad'>UNPROTECTED SINKS:</b> Any dev or npm lib writing <code>el.innerHTML = str</code> introduces DOM-XSS!";
      if (v.policy === 1) return "<b class='is-bad'>BYPASS ANTI-PATTERN:</b> Passthrough <code>createHTML: x =&gt; x</code> defeats Trusted Types completely! Lock with CODEOWNERS!";
      if (v.policy === 0) return v.tt === 2 ? "<b class='is-good'>BLOCKED BY BROWSER!</b> Raw string threw <code>TypeError</code> at DOM sink!" : "<b class='is-warn'>REPORTED (Report-Only):</b> Raw string sink logged for migration without breaking prod!";
      return "<b class='is-good'>STRUCTURALLY HARDENED!</b> Only DOMPurify-stamped <code>TrustedHTML</code> reaches sinks — zero blind spots!";
    }
  },
  exercises: [
    [
      "Why does Trusted Types scale better than telling 100 engineers *'never use `innerHTML`'*?",
      "Compare number of code lines to audit.",
      "Choke-point design.",
      "Instead of auditing **500k lines of feature PRs**, Security audits **1–3 tiny policies (~20 lines)** — and the browser rejects raw strings automatically."
    ],
    [
      "What happens if CSP has **`require-trusted-types-for 'script'`** *without* listing **`trusted-types <allowlist>`**?",
      "Can any script call `createPolicy('bypass', { createHTML: x => x })`?",
      "Bypass risk.",
      "**Yes.** Without the `trusted-types` directive allowlisting approved names, any dev or compromised lib can mint a **passthrough policy**."
    ],
    [
      "Does enforcing Trusted Types let you remove **`safeHref()`** on `<a href={userUrl}>`?",
      "Is `<a href='javascript:...'>` a Trusted Types sink?",
      "No.",
      "**No.** Trusted Types doesn't cover navigation URL schemes like `javascript:` — keep your explicit **`https:`/`http:`/`mailto:` allowlist**."
    ]
  ],
  myths: [
    ["Enabling `require-trusted-types-for 'script'` alone stops all DOM-XSS.", "Also add **`trusted-types <allowlist>`** (prevent bypass policies) + keep **`safeHref()`** + **nonce CSP**."],
    ["Create a separate Trusted Types policy per feature squad (20 policies).", "False — multiplies audit risk. Keep **1–3 central policies** owned by Security `CODEOWNERS`."],
    ["Trusted Types stops server-side reflected/stored XSS in raw HTML.", "False — only locks **client DOM sinks**. Always escape SSR HTML and run **nonce CSP**."],
    ["A `default` policy returning `x => x` makes migration safe.", "False — turns Trusted Types into a no-op. Always **sanitise + log** inside `default`."],
    ["Trusted Types blocks `<a href='javascript:...'>` clicks.", "False — always validate URL schemes explicitly."]
  ],
  mistakes: [
    "Allowing passthrough policies (`createHTML: s => s`) anywhere in the repo.",
    "Forgetting the `trusted-types` policy-name allowlist directive in CSP.",
    "Skipping ESLint + `<SafeHtml>` guardrails (leaves non-TT browsers vulnerable).",
    "Forgetting to include `dompurify` policy name when using `DOMPurify` with `RETURN_TRUSTED_TYPE: true`."
  ],
  say: "Defending a 500,000-line codebase against XSS fails if you rely only on manual code review. The scalable approach is shifting from reviewing every feature PR to locking down the roughly 60 dangerous DOM sinks using W3C Trusted Types. With the CSP directives require-trusted-types-for 'script' and an explicit trusted-types policy allowlist, the browser throws a TypeError whenever raw strings hit innerHTML, document.write, eval, or script.src — allowing only TrustedHTML, TrustedScript, or TrustedScriptURL objects minted by one to three tiny Security-owned policies backed by DOMPurify and strict CDN origin allowlists. To roll it out safely with third-party libraries, I first ban raw sinks with ESLint and a SafeHtml wrapper, enable Report-Only mode with a temporary sanitising and logging default policy, fix offenders, put the policy file under Security CODEOWNERS to block passthrough bypasses, and then enforce via canary. Because Trusted Types doesn't cover SSR HTML, href='javascript:', or older engines, I pair it with nonce CSP, URL allowlisting, Semgrep taint checks, and DOMPurify everywhere.",
  follow: [
    "I'm careful to emphasize keeping the number of named policies tiny — one to three max — because multiplying policies recreates the exact auditing problem Trusted Types was built to eliminate.",
    ["Name the **3 Trusted Types**.", "**`TrustedHTML`**, **`TrustedScript`**, and **`TrustedScriptURL`**."],
    ["Why does **`default`** policy need to **sanitise + log**, never `x => x`?", "A passthrough `default` policy silently lets every raw string through — giving zero protection and hiding violations."],
    ["How does **`DOMPurify`** integrate with Trusted Types?", "Pass **`{ RETURN_TRUSTED_TYPE: true }`** so DOMPurify returns a native **`TrustedHTML`** object directly."],
    ["Why combine **Trusted Types** with **ESLint & Semgrep**?", "Catches violations early in **PRs**, and keeps **non-Chromium browsers** equally protected."]
  ],
  check: [
    ["What CSP directive forces DOM sinks to **reject raw strings**?", "**`require-trusted-types-for 'script'`** (paired with **`trusted-types <allowed-policy-names>`**)."],
    ["Name **1 XSS vector** Trusted Types does **NOT** stop.", "**`href='javascript:'`** link clicks (or raw server-rendered HTML escaping)."]
  ],
  quiz: [
    ["Which Trusted Type guards **`innerHTML`**?", "**`TrustedHTML`**."],
    ["Which Trusted Type guards **`script.src`**?", "**`TrustedScriptURL`**."],
    ["How do you stop a dev from adding a bypass policy `createHTML: x => x`?", "CSP **`trusted-types` allowlist** + **`CODEOWNERS`** + ESLint banning `createPolicy`!"],
    ["What should you do **before** enforcing Trusted Types on an app with 3rd-party SDKs?", "Deploy in **`Report-Only`** mode (with a sanitising/logging **`default`** policy) to catch offenders safely."]
  ],
  keys: [
    "**Structural defense:** lock ~60 DOM sinks behind **1–3 Trusted Types policies** (`TrustedHTML`, `TrustedScript`, `TrustedScriptURL`).",
    "**Both CSP directives:** `require-trusted-types-for 'script'` + **`trusted-types <allowlist>`** (no passthrough).",
    "**Safe rollout:** ESLint `<SafeHtml>` → **`Report-Only` + sanitising `default`** → **CODEOWNERS** → enforce.",
    "**Keep companion guards:** **nonce CSP**, **`safeHref()`**, **DOMPurify**, and **Semgrep**."
  ],
  moreKeys: [
    "DOMPurify supports `{ RETURN_TRUSTED_TYPE: true }` natively.",
    "Review 20 lines of policy code, not 500k lines of feature PRs."
  ],
  rule: "Don't ask 100 engineers to remember every sink — make the browser reject raw strings outside one audited policy.",
  portal: {
    good: [
      "Lock ~60 DOM sinks with **Trusted Types** (`TrustedHTML`, `TrustedScript`, `TrustedScriptURL`) + **1–3 Security-owned policies**.",
      "Pair `require-trusted-types-for 'script'` + `trusted-types <allowlist>`, roll out via `Report-Only`, keep `safeHref()` & nonce CSP."
    ],
    code: {
      lang: "http",
      tags: ["security", "browser", "governance"],
      src: "Content-Security-Policy: require-trusted-types-for 'script'; trusted-types app-html app-script-url;"
    }
  }
});
