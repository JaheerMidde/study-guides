registerGuide("mfe-partner-remote-checkout-sandbox", {
  id: "mfe-partner-remote-checkout-sandbox",
  track: "design",
  order: 33,
  level: "Hard",
  title: "Load a partner-built remote into checkout without handing over your origin",
  concepts: ["microfrontends", "security", "iframe", "architecture"],
  goal: "You will be able to embed an **untrusted/partner-built widget inside checkout** (e.g. BNPL, payment form, insurance upsell) **without handing over your origin, cookies, DOM, or PCI-DSS scope** — using a **separate-origin sandboxed `<iframe>`, strict `sandbox` + `allow` attributes, origin-checked `postMessage` RPC, short-lived scoped tokens, and CSP defense-in-depth**!",
  expects: "Classic checkout security + architecture question! Interviewers IMMEDIATELY flag anyone who suggests **Module Federation** for third-party/partner code on checkout (hands over FULL origin, DOM, cookies, keystrokes, **PCI scope!**). The winning answer is a **cross-origin sandboxed `<iframe>` (just like Stripe Elements / PayPal!)** with **exact `event.origin` checks**, **strict `sandbox` flags**, **no `allow-same-origin` + `allow-scripts` combo on same origin!**, and **narrow server-minted scoped tokens**!",
  ask: [
    "How do you load a **partner-built checkout widget** (e.g., third-party financing or payment) **without handing over your origin**?",
    "Why is **Module Federation** completely **unsafe** for untrusted partner code in checkout?",
    "How do you **securely communicate** between checkout and the partner `<iframe>`?"
  ],
  words: [
    ["Same-origin blast radius", "Loading partner JS via `<script>` or Module Federation gives them **100% power** over your DOM, keystrokes, API calls, `localStorage`, and session!"],
    ["Separate-origin `<iframe>`", "Hosting the partner UI on **`https://partner-embed.com`** — browser **Same-Origin Policy** physically blocks access to your checkout DOM, cookies, and storage!"],
    ["PCI-DSS scope reduction", "Isolating raw card/payment inputs inside a separate-origin iframe (like **Stripe Elements**) keeps your checkout **out of heavy PCI scope**!"],
    ["`sandbox` attribute", "Restrictive iframe jail (`sandbox='allow-scripts allow-forms'`) — **blocks popups, top-nav hijacks, downloads, and storage by default**!"],
    ["`allow-scripts` + `allow-same-origin` trap", "Combining both on a **same-origin** iframe lets the script **delete its own `sandbox` attribute**! Always use a **separate domain/origin**!"],
    ["`postMessage` strict validation", "Always check **`event.origin === EXACT_PARTNER_ORIGIN`** AND **`event.source === iframe.contentWindow`** AND validate schema (`Zod`)!"],
    ["Never use `'*'` targetOrigin", "Always pass the exact **`PARTNER_ORIGIN`** to `postMessage(msg, PARTNER_ORIGIN)` so secrets/intent never leak if navigated away!"],
    ["Scoped short-lived token", "Minting a **single-use, least-privilege session token** server-side (e.g. `{ cartTotalCents, currency }`) — **never** hand over your user's main auth cookie!"],
    ["Permissions Policy (`allow=''`)", "Explicitly granting **zero** unneeded hardware permissions (no camera, mic, geolocation, clipboard unless strictly required)."],
    ["CSP `frame-src` allowlist", "Restricting which external iframe origins checkout may load (`frame-src https://partner-embed.com`) — blocks rogue frame injection!"],
    ["Clickjacking / UI integrity", "Fixed container sizing, partner can't overlay invisible buttons over *your* Place Order button (`overflow: hidden` + no top-nav)!"],
    ["Fallback + timeout", "If the partner iframe fails to send `READY` within `3s`, gracefully hide/disable *only* that payment option — **card checkout stays 100% live!**"]
  ],
  like: [
    "Putting an ATM vestibule behind armored glass inside your bank lobby",
    "The ATM vendor maintains their machine — they never get the keys to your main vault!",
    [
      ["Module Federation (UNSAFE!)", "Handing the outside contractor **your master vault key** and letting them stand next to your tellers watching every password typed!"],
      ["Cross-origin sandboxed `<iframe>`", "**Bulletproof armored glass** (`https://partner-embed.com`) — they control *only* their own tiny box!"],
      ["Strict `postMessage` + scoped token", "Passing **one typed paper slip** under the glass slot — checking **who** slipped it (`event.origin`) and **never** sending your master key!"]
    ]
  ],
  flow: [
    "**REJECT Module Federation / `<script>`** on checkout — **full Same-Origin access = catastrophic PCI/XSS risk!**",
    "**Host on a completely separate origin:** `<iframe src='https://partner-embed.com/pay' sandbox='allow-scripts allow-forms allow-same-origin'>` (safe **ONLY** because cross-origin!)",
    "**Lock down HTTP headers:** Checkout CSP **`frame-src https://partner-embed.com`**, zero extra `allow=''` permissions, **`referrerpolicy='no-referrer'`**",
    "**Pass minimal server-minted token:** `{ sessionId, amountCents, currency }` — **NO user session cookies, NO PII beyond minimum!**",
    "**Typed `postMessage` RPC:** check **`event.origin` + `event.source` + schema**, exact `targetOrigin`, **server-to-server webhook** verifies payment truth!"
  ],
  who: ["NO Module Fed!", "Cross-origin `<iframe>`", "`sandbox` + CSP", "Strict `postMessage`", "Server verifies pay"],
  read: "**Never run partner JS in your checkout origin** — isolate it in a **cross-origin sandboxed `<iframe>`**, communicate via **strictly verified `postMessage`**, mint **least-privilege tokens**, and **always confirm payment server-to-server**!",
  explain: [
    "First, **say NO immediately** to loading a partner-built checkout remote via **Module Federation or `<script>`**: same-origin JS can read every credit card keystroke, scrape customer emails/addresses, fire authenticated API requests using `HttpOnly` cookies, and instantly pull your entire app into brutal **PCI-DSS compliance**! Even a *well-meaning* partner getting compromised (**supply-chain attack**, like Magecart!) steals every shopper's data.",
    "The battle-tested industry solution (used by **Stripe Elements, Adyen, PayPal, Affirm**) is a **completely separate-origin sandboxed `<iframe>`** (`https://partner-embed.com`)! Because the origin differs, the browser's **Same-Origin Policy** physically prevents the partner from touching your checkout DOM, cookies, `localStorage`, or network traffic. Restrict it further with **`sandbox`** flags (omit `allow-top-navigation` and `allow-popups` unless strictly needed!), **`referrerpolicy='no-referrer'`**, empty **`allow=''`** permissions policy, and Checkout CSP **`frame-src https://partner-embed.com`**. (Critical nuance: **never** combine `allow-scripts` + `allow-same-origin` on a **same-origin** iframe — the script can strip its own sandbox!)",
    "Communicate strictly through a **tiny typed `postMessage` protocol** verifying **three checks** on *every* incoming message: **(1) `event.origin === 'https://partner-embed.com'`**, **(2) `event.source === iframeEl.contentWindow`**, and **(3) strict schema validation** (e.g. `Zod`). Never pass `'*'` as `targetOrigin`, never pass your user's main auth cookie/JWT (mint a short-lived **single-purpose server token**!), **never trust `postMessage('PAYMENT_SUCCEEDED')` alone** (verify via **server-to-server signed webhook**!), and keep a **`3s` `READY` timeout** so a partner outage hides *only* that option while normal checkout stays open!"
  ],
  steps: [
    [
      "Reject **same-origin `<script>` / Module Federation** for partner checkout code",
      "Same-origin execution hands over **DOM, keystrokes, cookies, `localStorage`, and PCI scope** — one partner breach compromises your entire checkout!",
      "Cross-origin `<iframe>` is the **only** hard browser security boundary."
    ],
    [
      "Embed on a **strictly separate registrable domain** with minimal **`sandbox`**",
      "`src='https://partner-embed.com/...'`, **`sandbox='allow-scripts allow-forms allow-same-origin'`** (note: `allow-same-origin` *only* safe because it's **cross-origin** — never on your own origin!), omit `allow-top-navigation`.",
      "Blocks access to checkout DOM/storage **and** stops redirects/popups/downloads."
    ],
    [
      "Enforce **CSP `frame-src`**, **`referrerpolicy`**, and empty **`allow`**",
      "Checkout CSP: `frame-src https://partner-embed.com;`. Set **`referrerpolicy='no-referrer'`** (stops leaking checkout URL params!) and `allow=''` (blocks cam/mic/geo).",
      "Defense-in-depth layer even if someone injects an unexpected iframe URL."
    ],
    [
      "Lock down **`postMessage`** (both directions!)",
      "On receive: assert **`e.origin === PARTNER_ORIGIN`**, **`e.source === iframe.contentWindow`**, and strict Zod schema. On send: pass exact **`PARTNER_ORIGIN`** (never `'*'`!).",
      "Blocks spoofing from rogue tabs, browser extensions, or compromised redirect frames!"
    ],
    [
      "Use **least-privilege scoped tokens** & **server-to-server confirmation**",
      "Your backend mints a short-lived `checkoutToken` bound to `{ orderId, amountCents }`. **NEVER trust `postMessage({ paid: true })`** — wait for **signed webhook / backend check** before fulfilling order!",
      "An attacker can open DevTools and forge any client `postMessage` in 1 second!"
    ],
    [
      "Isolate **partner outages, sizing, & observability**",
      "Require `READY` handshake within **`3s`**; reserve fixed `min-height` (**0 CLS**) allowing partner-requested height within safe `[min, max]` clamps; hide *only* the partner option if down.",
      "Your primary credit-card checkout stays **100% revenue-healthy** during partner outages!"
    ]
  ],
  detail: {
    gives: "Zero shared origin/cookies/DOM, reduced PCI-DSS scope, forged-message immunity, and graceful checkout fallback if the partner goes down.",
    not: "Even a cross-origin `<iframe>` can still freeze a user's CPU tab or look phishy *inside its box* — vet partners, monitor load latency, and clamp box dimensions!"
  },
  tables: [
    {
      at: 1,
      title: "Embedding a partner remote: security comparison",
      head: ["Approach", "Can read checkout DOM/keys?", "Can call APIs w/ your cookies?", "Safe for checkout?"],
      rows: [
        ["`<script src='partner.js'>`", "**YES (100%!)**", "**YES!**", "**NEVER!**"],
        ["Module Federation remote", "**YES (100%!)**", "**YES!**", "**NEVER!**"],
        ["Same-origin sandboxed `<iframe>`*", "Escapeable w/ `allow-scripts`+`allow-same-origin`!", "Escapeable!", "**NO!**"],
        ["**Separate-origin sandboxed `<iframe>`**", "**NO (blocked by SOP!)**", "**NO!**", "**YES (Stripe model!)**"]
      ],
      note: "Use a **different registrable domain** (`partner-embed.com`), not even just a sibling subdomain sharing cookies (`Domain=.yoursite.com`)!"
    }
  ],
  more: {
    4: {
      how: "Test this **airtight `postMessage` validator** blocking forged origins, wrong windows, and bad schemas:",
      lang: "js",
      code: "const PARTNER_ORIGIN = 'https://partner-embed.example';\nfunction acceptMessage(event, expectedSource) {\n  if (event.origin !== PARTNER_ORIGIN) return null;\n  if (event.source !== expectedSource) return null;\n  const d = event.data;\n  if (!d || d.type !== 'RESIZE' || typeof d.height !== 'number') return null;\n  return { type: 'RESIZE', height: Math.min(800, Math.max(120, d.height)) };\n}\nconst win = {};\nconsole.log('evil origin:', acceptMessage({ origin: 'https://evil.com', source: win, data: { type: 'RESIZE', height: 300 } }, win));\nconsole.log('clamped ok:', acceptMessage({ origin: PARTNER_ORIGIN, source: win, data: { type: 'RESIZE', height: 9999 } }, win));",
      out: "evil origin: null\nclamped ok: { type: 'RESIZE', height: 800 }",
      see: "Drops rogue origin immediately **and** clamps partner height to **`[120, 800]`** so they can't take over your checkout viewport!",
      trade: "Slightly more boilerplate than raw `addEventListener`, **100% essential** on checkout."
    }
  },
  staff: [
    "**Don't trust `postMessage({ status: 'PAID' })`!** A shopper can type `window.postMessage(...)` or fake the payload — always confirm payment status via **server-to-server API / signed webhook** before shipping an order!",
    "**Don't share a parent domain cookie (`Domain=.shop.com`) with `partner.shop.com`!** True isolation means a **separate registrable domain** (different eTLD+1) so cookies and Same-Site boundaries stay rock-solid!",
    "**Never pass `allow-top-navigation` or `allow-same-origin` + `allow-scripts` carelessly!** Only add `allow-same-origin` when the iframe is strictly **cross-origin** (e.g. so the partner can talk to its *own* backend cookies safely).",
    "**Watch `RESIZE` clamping & clickjacking:** clamp iframe height requests (`[120, 800]`) and set `overflow: hidden` so a compromised partner cannot paint a fake `'Order Confirmed'` overlay over your screen!"
  ],
  deeper: {
    titles: [
      "Why **Module Federation** fails threat modeling for partner checkout code",
      "The **`allow-scripts` + `allow-same-origin`** sandbox escape trap",
      "Airtight **`postMessage` verification** (`origin`, `source`, schema, clamped height)",
      "Server-to-server payment truth (never trust client `PAID` messages!)"
    ],
    next: ["mfe-auth-bff-step-up", "mfe-fault-isolation-degradation", "same-origin-cors"]
  },
  practice: {
    title: "Checkout partner sandbox checklist",
    after: 1,
    points: [
      ["Cross-origin `<iframe>`", "Separate **registrable domain** (NEVER Module Federation on checkout!)."],
      ["Lock down attributes", "Minimal `sandbox`, CSP `frame-src`, `referrerpolicy='no-referrer'`, `allow=''`."],
      ["Verify everything", "`event.origin` + `event.source` + schema + **clamped height** + **server webhook**!"]
    ]
  },
  senior: {
    layers: {
      title: "Partner checkout defense-in-depth",
      head: ["Layer", "Control", "Blocks"],
      rows: [
        ["Isolation", "**Separate-origin `<iframe>`** (diff eTLD+1)", "DOM, cookies, keystrokes, **PCI scope**"],
        ["Sandbox", "Minimal `sandbox` + no `top-navigation`", "Redirects, popups, downloads"],
        ["Headers", "CSP `frame-src` + `no-referrer` + `allow=''`", "Rogue frames, URL leaks, mic/cam"],
        ["Messaging", "`origin` + `source` + schema + **no `'*'`**", "Spoofed/leaked `postMessage`"],
        ["Business truth", "Scoped token + **signed server webhook**", "Forged `'PAID'` client events"]
      ],
      note: "Combine **`allow-scripts` + `allow-same-origin`** **ONLY** on a **truly cross-origin** iframe — NEVER same-origin!"
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Trusting `partner.yourstore.com` as 'isolated'", "Because it's the **same registrable site (eTLD+1)**, `SameSite` cookies & `Domain=.yourstore.com` can leak across — use a **completely separate domain**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** partner iframe `READY` time p95, timeout fallback rate (`> 3s`), rejected `postMessage` origin violations, and CSP `frame-src` violation reports."
    ],
    code: {
      lang: "html",
      src: "<iframe\n  src=\"https://partner-embed.example/pay\"\n  sandbox=\"allow-scripts allow-forms allow-same-origin\"\n  allow=\"\"\n  referrerpolicy=\"no-referrer\"\n  title=\"Partner financing\"\n></iframe>",
      see: "Hard browser-enforced isolation — partner cannot touch checkout DOM, cookies, or top navigation!"
    },
    add: "Senior engineers **immediately reject Module Federation** for untrusted checkout partners, isolate inside a **separate-registrable-domain `<iframe>` (explaining the `allow-scripts` + `allow-same-origin` nuance!)**, enforce **CSP `frame-src` + `no-referrer` + empty `allow=''`**, verify **`event.origin` + `event.source` + schema + clamped height** on `postMessage` (no `'*'`), pass **short-lived scoped tokens**, and **confirm payment strictly server-to-server**."
  },
  sources: [
    ["MDN: `<iframe>` `sandbox` & `allow` security attributes", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe"],
    ["MDN: `window.postMessage()` security concerns", "https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns"],
    ["OWASP: Clickjacking & Cross-Origin Frame Defense", "https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html"]
  ],
  code: `// Complete host-side partner iframe bridge: origin + source + schema + timeout!
function mountPartnerBridge({ iframe, partnerOrigin, onHeight, onTokenReady, onTimeout }) {
  let ready = false;
  const timer = setTimeout(() => { if (!ready) onTimeout(); }, 3000);

  const onMessage = event => {
    if (event.origin !== partnerOrigin) return;
    if (event.source !== iframe.contentWindow) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "READY") { ready = true; clearTimeout(timer); }
    if (msg.type === "RESIZE" && typeof msg.height === "number") {
      onHeight(Math.min(800, Math.max(120, msg.height)));
    }
    if (msg.type === "TOKEN" && typeof msg.token === "string") {
      onTokenReady(msg.token); // send to YOUR backend to verify — never trust directly!
    }
  };

  window.addEventListener("message", onMessage);
  return {
    send: payload => iframe.contentWindow?.postMessage(payload, partnerOrigin), // NEVER '*'!
    destroy: () => { clearTimeout(timer); window.removeEventListener("message", onMessage); },
  };
}
console.log(typeof mountPartnerBridge);`,
  walk: [
    "Verifies **`event.origin === partnerOrigin` AND `event.source === iframe.contentWindow`** on every single message!",
    "`postMessage(payload, partnerOrigin)` **never uses `'*'`** so sensitive intent can't leak if the frame navigates elsewhere.",
    "Clamps partner-requested height to **`[120, 800]`** so they can't hijack the checkout screen layout.",
    "`3s` `READY` timer cleanly hides *only* the partner option during outages — main card checkout keeps converting!"
  ],
  blocks: {
    main: ["js", "Airtight checkout partner postMessage bridge"],
    intro: "Compare the **exact CSP header** locking down which partner iframe checkout may render:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Checkout HTTP Content-Security-Policy header",
        src: "Content-Security-Policy: frame-src https://partner-embed.example; frame-ancestors 'none';",
        notes: [
          "`frame-src` limits which **outbound** iframes checkout can load; `frame-ancestors 'none'` prevents **your** checkout from being clickjacked!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "embed", label: "Integration (0=Module Fed, 1=same-origin iframe, 2=cross-origin iframe)", min: 0, max: 2, value: 2 },
      { id: "webhook", label: "Verify payment server-side? (0=trust postMessage, 1=webhook)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.embed === 0) return "<b style='color:#f87171'>CRITICAL RISK!</b> Module Federation hands partner JS full DOM, cookies, keystrokes &amp; PCI scope — <b>NEVER do this on checkout!</b>";
      if (v.embed === 1) return "<b style='color:#f87171'>SANDBOX ESCAPE RISK!</b> Same-origin iframe w/ <code>allow-scripts</code> + <code>allow-same-origin</code> can strip its own sandbox!";
      if (!v.webhook) return "<b style='color:#fbbf24'>FRAUD RISK!</b> Forged client <code>postMessage({ paid: true })</code> tricks checkout — ALWAYS verify via signed server webhook!";
      return "<b style='color:#4ade80'>STRIPE-GRADE SECURE:</b> Separate-origin sandboxed <code>&lt;iframe&gt;</code>, strict <code>postMessage</code>, CSP <code>frame-src</code>, &amp; server webhook truth!";
    }
  },
  exercises: [
    [
      "Why is **Module Federation** unacceptable for loading a third-party financing widget inside checkout?",
      "What can same-origin JavaScript access?",
      "Everything.",
      "Same-origin JS reads **every DOM input, keystroke, session cookie-backed API, and `localStorage`** — turning a single partner compromise into a full checkout breach + massive **PCI-DSS** scope!"
    ],
    [
      "Why is **`sandbox='allow-scripts allow-same-origin'`** safe for `partner-embed.com` yet **dangerous** for `yourstore.com/embed`?",
      "What can a same-origin script do to its own `<iframe>` tag?",
      "Remove `sandbox`!",
      "A **same-origin** script can reach `parent.document`, **delete its own `sandbox` attribute**, and run unrestricted! Across a **different origin**, SOP blocks `parent.document` completely."
    ],
    [
      "Your checkout receives `postMessage({ type: 'PAYMENT_OK', orderId: 99 })` from the partner origin. Can you mark the order paid immediately?",
      "Who can forge browser messages?",
      "Verify server-side.",
      "**Never!** Call your **backend**, which verifies payment strictly via **partner server-to-server API / signed webhook** before fulfilling the order."
    ]
  ],
  myths: [
    ["Module Federation with a strict ErrorBoundary securely sandboxes partner code.", "False — `ErrorBoundary` is **NOT a security boundary**! Same-origin JS steals keystrokes and DOM freely."],
    ["`partner.yourstore.com` gives the same isolation as `partner-embed.com`.", "False — same **registrable site (eTLD+1)** can share `SameSite`/parent-domain cookies! Use a **separate domain**."],
    ["Checking `event.origin` alone (skipping `'*'` or `source`) is complete.", "Also check **`event.source === iframe.contentWindow`**, validate schema, and **never send with `'*'`**!"],
    ["Trust `postMessage({ paid: true })` to unlock order fulfillment.", "False — trivial to spoof in DevTools! Always verify via **signed server-to-server webhook**."],
    ["Setting `allow-scripts allow-same-origin` on a same-origin iframe is safe.", "False — lets the embedded script **escape its own sandbox**!"]
  ],
  mistakes: [
    "Using `postMessage(data, '*')` instead of the exact `PARTNER_ORIGIN`.",
    "Allowing partner `RESIZE` messages to expand iframe height without clamping.",
    "Passing the shopper's main auth JWT/session cookie into the partner iframe.",
    "Forgetting a `READY` timeout fallback (partner outage blocks checkout!)."
  ],
  say: "For a partner-built widget inside checkout, I immediately reject Module Federation and third-party scripts because same-origin JavaScript gets full access to our DOM, keystrokes, API calls, and pulls checkout into heavy PCI-DSS scope. Instead I use the Stripe Elements model: embed the partner on a completely separate registrable domain inside a sandboxed iframe with minimal sandbox flags — noting allow-same-origin with allow-scripts is only safe because it's cross-origin, never same-origin — no top navigation, referrerpolicy='no-referrer', empty allow permissions, and strict CSP frame-src on checkout plus frame-ancestors 'none'. Communication runs through a tiny typed postMessage protocol that checks event.origin, event.source equals iframe.contentWindow, and schema on every receive, never passes '*' as targetOrigin, and clamps requested heights so the partner can't hijack layout. We mint only a short-lived least-privilege server token, never trust client 'PAID' messages — confirming orders strictly via signed server-to-server webhooks — and enforce a 3-second READY timeout so a partner outage hides only that option while card checkout stays live.",
  follow: [
    "I also remember that even a sandboxed cross-origin iframe shares browser CPU, so we monitor load latency, enforce strict SLA/contract review, and report CSP frame-src violations to observability.",
    ["Why **separate registrable domain** (`partner-embed.com`) over subdomain (`partner.yourstore.com`)?", "A sibling subdomain still shares **same-site (eTLD+1) cookies** and `Domain=.yourstore.com` — a separate domain guarantees hard browser isolation."],
    ["What's the difference between **`frame-src`** and **`frame-ancestors`** in CSP?", "`frame-src` controls which iframes **your page can embed**; `frame-ancestors 'none'` stops **other sites from embedding your checkout** (anti-clickjacking!)."],
    ["Why clamp **`RESIZE` heights** from the partner?", "Stops a malicious or buggy partner from expanding to 10,000px and hijacking or obscuring your checkout controls."],
    ["What happens if the partner iframe **fails to load** in 3 seconds?", "Hide/disable **only** the partner payment option and log telemetry — primary checkout converts untouched!"]
  ],
  check: [
    ["Should you use **Module Federation** or a **cross-origin sandboxed `<iframe>`** for a partner checkout widget?", "A **cross-origin sandboxed `<iframe>`** (separate registrable domain!) — Module Federation exposes your entire origin & PCI scope!"],
    ["What **3 checks** must run on every incoming `postMessage`?", "**`event.origin === EXACT_ORIGIN`**, **`event.source === iframe.contentWindow`**, and **strict payload schema validation**!"]
  ],
  quiz: [
    ["Why should `postMessage()` **never** use `'*'` as `targetOrigin`?", "Data could leak if the target iframe navigated to an unexpected/attacker origin."],
    ["Which CSP directive blocks **other sites from framing your checkout**?", "**`frame-ancestors 'none'`**."],
    ["Why can't you trust `postMessage({ type: 'PAID' })` to fulfill an order?", "Client messages are trivially forged — verify strictly via **signed server-to-server webhook**!"],
    ["When is combining **`allow-scripts` + `allow-same-origin`** dangerously escapable?", "When the iframe is **same-origin** (it can strip its own `sandbox` attribute!)."]
  ],
  keys: [
    "**NO Module Federation on checkout** — use a **separate-registrable-domain sandboxed `<iframe>`**!",
    "**Defense-in-depth:** minimal `sandbox`, CSP **`frame-src` + `frame-ancestors 'none'`**, `no-referrer`, `allow=''`.",
    "**Strict `postMessage`:** check **`origin` + `source` + schema**, exact `targetOrigin`, **clamp heights**.",
    "**Zero blind trust:** scoped server token, **signed webhook verifies payment**, `3s` `READY` fallback!"
  ],
  moreKeys: [
    "Keep `allow-scripts` + `allow-same-origin` strictly **cross-origin only**.",
    "Monitor partner iframe latency and CSP violations just like any Tier-1 dependency."
  ],
  rule: "Never invite an untrusted partner onto your checkout origin — put armored glass between you and verify every message on the server.",
  portal: {
    good: [
      "Reject Module Federation for partner checkout code; isolate inside a **separate-domain sandboxed `<iframe>`** (Stripe model!).",
      "Verify `event.origin` + `event.source` + schema (no `'*'`), CSP `frame-src` + `frame-ancestors 'none'`, **signed server webhook**."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "security", "iframe"],
      src: "if (e.origin !== PARTNER_ORIGIN || e.source !== iframe.contentWindow) return;\n// Never trust client 'PAID' — verify via signed server webhook!"
    }
  }
});
