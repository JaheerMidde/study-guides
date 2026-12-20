registerGuide("oauth-pkce-sso-logout", {
  id: "oauth-pkce-sso-logout",
  track: "security",
  order: 5,
  level: "Hard",
  title: "OAuth 2.0 with PKCE, SSO and logout in a single-page app",
  concepts: ["security", "auth", "oauth", "architecture"],
  goal: "You will be able to walk smoothly through **OAuth 2.0 Authorization Code + PKCE**, **`state` & `nonce` checks**, **why Implicit Flow is dead**, **BFF vs SPA-only trade-offs**, **SSO silent sign-in (`prompt=none`)**, and **proper RP-initiated + cross-tab + back-channel logout**.",
  expects: "Hard auth architecture question. Interviewers watch for **every single security param (`code_verifier`, `code_challenge` S256, `state` against login CSRF, `nonce` against ID-token replay)**, **why Implicit Flow (`#access_token=`) was deprecated**, **redirect-URI exact matching**, **BFF preference**, and **real logout (clearing app session + IdP session, not just deleting a local token)**.",
  ask: [
    "Walk through **OAuth 2.0 Authorization Code Flow with PKCE** step by step.",
    "What do **`code_verifier`**, **`state`**, and **`nonce`** each protect against?",
    "How do **SSO** and **real logout** work in a single-page app?"
  ],
  words: [
    ["Authorization Code + PKCE", "Modern standard OAuth 2.0 flow (**Proof Key for Code Exchange**) — prevents intercepted authorization codes from being exchanged by attackers."],
    ["`code_verifier` & `code_challenge`", "Random secret (`code_verifier`) kept client-side (or BFF); its **SHA-256 hash (`code_challenge`, `S256`)** goes on `/authorize`!"],
    ["`state` parameter", "Random unguessable string bound to browser session — prevents **login CSRF** (forcing victim to log into attacker's account)."],
    ["`nonce` (OIDC)", "Random string inside the `/authorize` request **echoed back inside the signed `id_token`** — prevents **ID token replay attacks**."],
    ["Implicit Flow (DEPRECATED)", "Old `#access_token=...` in URL fragment — **banned by OAuth 2.1** (leaks tokens in browser history, logs, and extensions)."],
    ["OIDC (OpenID Connect)", "Thin **identity layer** built on top of OAuth 2.0 adding **`id_token` (JWT)** proving *who* signed in (OAuth alone is *authorization*)."],
    ["Exact `redirect_uri` match", "IdP requires **byte-for-byte allowlisted redirect URLs** (no wildcards) — blocks stealing codes via open redirects."],
    ["SSO (Single Sign-On)", "Central IdP cookie lets multiple apps share one login without re-entering passwords (e.g. `prompt=none` / SAML / OIDC)."],
    ["Local vs Global Logout", "**Local logout** only clears *your app's* session cookie (IdP stays signed in — clicking Login silently signs back in). **RP-Initiated Logout** also clears the IdP."],
    ["Back-channel logout", "IdP sends a signed server-to-server `POST` when the user signs out from **another app**, revoking your BFF Redis session immediately."],
    ["Refresh-token rotation", "One-time refresh tokens where reusing an old token triggers **session family revocation**."],
    ["`returnTo` validation", "Sanitizing post-login navigation (`startsWith('/') && !startsWith('//')`) so OAuth callback never becomes an open redirect."]
  ],
  like: [
    "Checking a coat with a locked secret claim ticket",
    "Even if someone grabs the claim slip off the floor (`code`), they can't unlock the coat without your secret phrase (`code_verifier`).",
    [
      ["`code_challenge` (SHA-256)", "Giving the clerk a **locked padlock** when dropping off your coat (`/authorize`)."],
      ["`code_verifier`", "Bringing the **matching secret key** to the back desk (`/token`) — only *you* have it."],
      ["`state`", "Verifying you **actually asked for a coat** — stops a stranger from swapping your ticket with theirs (**login CSRF**)."]
    ]
  ],
  flow: [
    "**App/BFF generates:** random **`code_verifier`**, **`code_challenge = BASE64URL(SHA256(verifier))`**, **`state`**, **`nonce`** (save verifier+state securely)",
    "**Redirect to IdP `/authorize`:** send `client_id`, exact `redirect_uri`, `response_type=code`, **`code_challenge`**, `S256`, **`state`**, **`nonce`**",
    "**User signs in at IdP** (MFA/SSO handled centrally — your app **never touches the password**)",
    "**Callback `/callback?code=ABC&state=XYZ`:** verify **`state`** matches **exact saved value** → send `code` + **`code_verifier`** to **`/token`** (server/BFF preferred)",
    "**IdP checks `SHA256(code_verifier) === code_challenge`:** returns tokens (verify `id_token` signature + **`nonce`**) → **clear URL `?code=`**, set **`HttpOnly` session cookie.**"
  ],
  who: ["PKCE (`S256`)", "`state` (CSRF)", "`nonce` (replay)", "BFF > SPA", "IdP + Tab Logout"],
  read: "**Always use Authorization Code + PKCE (`S256`)** — verify **`state`** & **`nonce`**, keep **`/token` exchange on a BFF when possible**, **strip `?code=` from URL**, and **distinguish local vs global IdP logout**.",
  explain: [
    "**OAuth 2.0 Implicit Flow (`#access_token=...`) is officially dead** — putting raw tokens in the URL leaks them into browser history, extensions, analytics, and `Referer` headers. Modern apps **always** use **Authorization Code + PKCE** (`code_challenge_method=S256`), even when running a BFF. Why? PKCE guarantees that even if an attacker intercepts the short-lived `code` from a redirect URL or mobile intent, **they cannot exchange it at `/token` without the secret `code_verifier`** that never left the originating client/BFF.",
    "Never confuse the **3 security parameters** — interviewers ask all three directly: **(1) `code_verifier` / `code_challenge`** protects the **authorization code** from interception. **(2) `state`** binds the callback to *this* user's login attempt, defeating **login CSRF** (an attacker tricking you into signing into *their* account to harvest your uploads/cards). **(3) `nonce`** (inside OpenID Connect) is echoed inside the signed **`id_token`**, defeating **ID-token replay attacks**.",
    "For **production SPAs**, run the `/token` exchange inside a **BFF** so access & refresh tokens **never enter browser JS** (just set an opaque `__Host-` `HttpOnly` cookie). On **callback**, strip `?code=&state=` from `window.location` with `history.replaceState` and validate `returnTo` (`!startsWith('//')`). Finally, design **real logout**: clearing your app cookie alone leaves the **SSO IdP session alive** — offer/run **RP-Initiated Logout** (`end_session_endpoint` with `id_token_hint`), broadcast `LOGOUT` across tabs via `BroadcastChannel`, and support **Back-channel logout** so signing out in App A revokes App B automatically."
  ],
  steps: [
    [
      "Generate **`code_verifier`, `code_challenge (S256)`, `state`, `nonce`**",
      "Use `crypto.getRandomValues` (43–128 chars verifier); hash with `crypto.subtle.digest('SHA-256', ...)`. Store server-side in **BFF** (or temporary `sessionStorage` + wipe immediately).",
      "**Never** use `'plain'` `code_challenge_method` — always **`S256`**."
    ],
    [
      "Redirect to IdP `/authorize` with exact `redirect_uri`",
      "Register **exact allowlisted** callback URLs at the IdP (no wildcards like `https://*.app.com/*`!).",
      "Stops attackers bouncing valid authorization codes onto compromised subdomains."
    ],
    [
      "Verify **`state`** on `/callback` before calling `/token`",
      "Compare callback `state` against the stored value (**constant-time compare** on server), then **delete it immediately** (single-use).",
      "Blocks **login CSRF** (binding your browser to the attacker's account)."
    ],
    [
      "Exchange `code` + **`code_verifier`** at `/token` (prefer BFF)",
      "BFF adds confidential `client_secret` + `code_verifier`, verifies **`id_token` signature, `iss`, `aud`, `exp`, AND `nonce`**, and stores tokens in Redis.",
      "Sets an opaque **`__Host-` `HttpOnly; Secure; SameSite=Lax`** cookie — **0 tokens in browser JS.**"
    ],
    [
      "Clean callback URL & sanitize `returnTo`",
      "Immediately remove `?code=&state=` via `replaceState` (prevent leaking in `Referer`/history), and ensure `returnTo.startsWith('/') && !returnTo.startsWith('//')`.",
      "Stops double-exchange errors on refresh **and** open-redirect phishing."
    ],
    [
      "Implement **complete Logout** (Local + Tabs + IdP + Back-channel)",
      "1. Revoke tokens / delete BFF Redis session. 2. Broadcast **`LOGOUT`** via **`BroadcastChannel`**. 3. Redirect to IdP **`end_session_endpoint`** (for full SSO logout). 4. Listen for **Back-channel logout** webhooks from IdP.",
      "Otherwise clicking 'Sign in' immediately logs the next shared-laptop user **right back in.**"
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "Authorization Code + PKCE flow",
      boxes: {
        app: ["Client app", 0, 1],
        idp: ["IdP /authorize", 1, 0],
        tok: ["IdP /token", 1, 2],
        ok: ["Verify state + PKCE", 2, 1]
      },
      arrows: [["app", "idp", "challenge"], ["idp", "app", "code+state"], ["app", "tok", "verifier"], ["tok", "ok"]],
      frames: [
        {
          caption: "Before redirecting, create a random `code_verifier`, hash it to `code_challenge`, and store a random `state` nonce.",
          on: ["app"],
          hide: ["idp", "tok", "ok"]
        },
        {
          caption: "Send the user to `/authorize` with `code_challenge` and `state` — the secret `code_verifier` never leaves the client.",
          on: ["app", "idp"],
          hide: ["tok", "ok"]
        },
        {
          caption: "On callback, verify `state` matches exactly to stop login CSRF before using the one-time `code`.",
          on: ["idp", "app"],
          hide: ["tok", "ok"]
        },
        {
          caption: "Exchange `code` + raw `code_verifier` at `/token`. The IdP hashes the verifier; a stolen code alone is useless.",
          on: ["app", "tok", "ok"]
        },
        {
          caption: "Strip `code` and `state` from the URL immediately with `history.replaceState` so Referer headers never leak them.",
          on: ["ok"]
        }
      ]
    },
    gives: "OAuth 2.1–compliant login, zero password handling, SSO convenience, and clean shared-device logout.",
    not: "OAuth is **authorization**, **OIDC** is **authentication** (`id_token`) — never use an `id_token` as an API `access_token`!"
  },
  tables: [
    {
      at: 3,
      title: "The 3 OAuth / OIDC security parameters (never confuse them)",
      head: ["Parameter", "Where it goes", "Exact attack prevented"],
      rows: [
        ["**`code_verifier` / `code_challenge`**", "`/authorize` (hash) → `/token` (secret)", "**Authorization code interception**"],
        ["**`state`**", "`/authorize` → `/callback` query", "**Login CSRF** (account-swap attack)"],
        ["**`nonce`** (OIDC)", "`/authorize` → inside signed **`id_token`**", "**ID-token replay attack**"]
      ],
      note: "All 3 must be **cryptographically random** (`crypto.getRandomValues`) and **single-use**."
    }
  ],
  more: {
    1: {
      how: "Generate a real **PKCE `code_verifier` + `S256` `code_challenge`** using the standard **Web Crypto API** (`0 KB` deps):",
      lang: "js",
      code: "async function sha256Base64Url(str) {\n  const bytes = new TextEncoder().encode(str);\n  const digest = await crypto.subtle.digest('SHA-256', bytes);\n  return btoa(String.fromCharCode(...new Uint8Array(digest)))\n    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');\n}\nconsole.log('has subtle crypto:', typeof crypto.subtle?.digest);",
      out: "has subtle crypto: function",
      see: "Uses **standard Base64URL encoding** (replace `+`→`-`, `/`→`_`, strip `=` padding) — required by RFC 7636.",
      trade: "Remember standard `btoa` alone is **NOT** Base64URL — forgetting `-`/`_`/strip-`=` causes `invalid_grant` errors."
    }
  },
  staff: [
    "**Don't trust `prompt=none` silent iframe SSO anymore.** Third-party cookie blocking (Safari ITP, Chrome) breaks hidden-iframe SSO renewals — use **top-level redirects** or **first-party BFF sessions**.",
    "**Don't confuse `access_token` vs `id_token`:** `id_token` tells *your app* who signed in (never send it to resource APIs); `access_token` authorizes *API calls*.",
    "**Always verify `id_token` signature + `iss` + `aud` + `exp` + `nonce`** on the server (using IdP's JWKS) — never just `JSON.parse(atob(jwt.split('.')[1]))`!",
    "**Shared laptops + SSO:** local logout *only* kills your app cookie; if you don't redirect to the IdP's **`end_session_endpoint`**, the next person clicking Login gets silently signed right back in as User A."
  ],
  deeper: {
    titles: [
      "`code_verifier` / `code_challenge` (`S256`) vs deprecated Implicit Flow",
      "**`state`** (Login CSRF) vs **`nonce`** (ID-token replay)",
      "Why **hidden-iframe SSO (`prompt=none`)** breaks with 3rd-party cookie blocking",
      "Complete Logout: Local + `BroadcastChannel` + **RP-Initiated** + **Back-channel**"
    ],
    next: ["auth-token-storage", "cookies-samesite-csrf", "mfe-auth-bff-step-up"]
  },
  practice: {
    title: "OAuth 2.0 + PKCE quick card",
    after: 1,
    points: [
      ["3 random secrets", "**PKCE `S256`** (code theft), **`state`** (login CSRF), **`nonce`** (ID-token replay)."],
      ["Exchange on BFF", "Exact `redirect_uri`, verify JWT + `nonce`, set **`HttpOnly` cookie**, strip `?code=`."],
      ["Real SSO logout", "Revoke BFF + **`BroadcastChannel`** + IdP **`end_session_endpoint`** + back-channel."]
    ]
  },
  senior: {
    layers: {
      title: "Modern SPA OAuth / OIDC stack",
      head: ["Step", "Control", "Prevents"],
      rows: [
        ["`/authorize`", "PKCE `S256` + `state` + `nonce` + exact `redirect_uri`", "Code theft, login CSRF, replay"],
        ["`/token`", "**BFF exchange** + JWKS verify + `nonce` check", "Exposed tokens in browser JS"],
        ["Callback", "Strip `?code=` + sanitize `returnTo`", "URL leaks & open redirects"],
        ["SSO renewal", "First-party BFF / top-level redirect (no hidden iframe)", "3rd-party cookie breakage"],
        ["Logout", "Local + tabs + **RP-Initiated** + **Back-channel**", "Silent auto-relogin on shared PC"]
      ],
      note: "Never confuse **OAuth (`access_token`)** with **OIDC (`id_token`)**."
    },
    groups: [
      [
        "Non-obvious logout trap",
        [
          ["Clicking 'Log out' only clears local cookie", "The **central IdP SSO cookie is still alive.** The next person clicking 'Log in' enters **User A's account with zero password prompt**."]
        ]
      ]
    ],
    measure: [
      "**Track:** `/callback` `state`-mismatch errors, `invalid_grant` PKCE failures, logout completion rate, and silent refresh failures."
    ],
    code: {
      lang: "text",
      src: "# Authorization Code + PKCE (RFC 7636) URL params:\nGET /authorize?response_type=code&client_id=app&redirect_uri=https://app.com/cb\n  &code_challenge=<BASE64URL(SHA256(verifier))>&code_challenge_method=S256\n  &state=<random>&nonce=<random>",
      see: "Every single parameter has one sharp, irreplaceable security job!"
    },
    add: "Senior engineers trace **Authorization Code + PKCE (`S256` + Base64URL)**, cleanly separate **`code_verifier`, `state`, and `nonce`**, **prefer BFF `/token` exchange**, know **`prompt=none` iframe SSO breaks with 3rd-party cookie blocking**, distinguish **`id_token` vs `access_token`**, strip `?code=` + guard `returnTo`, and design **RP-Initiated + `BroadcastChannel` + Back-channel logout**."
  },
  sources: [
    ["IETF RFC 7636: PKCE (Proof Key for Code Exchange)", "https://datatracker.ietf.org/doc/html/rfc7636"],
    ["IETF: OAuth 2.0 for Browser-Based Applications (BCP)", "https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps"],
    ["OpenID Connect: RP-Initiated Logout 1.0", "https://openid.net/specs/openid-connect-rpinitiated-1_0.html"]
  ],
  code: `// Safe OAuth callback guard: check state (single-use), clear URL, validate returnTo!
function handleOAuthCallback({ urlSearch, storedState, storedReturnTo }) {
  const params = new URLSearchParams(urlSearch);
  const code = params.get("code");
  const returnedState = params.get("state");
  if (!code || !storedState || returnedState !== storedState) {
    throw new Error("STATE_MISMATCH_POSSIBLE_LOGIN_CSRF");
  }
  const safeNext =
    typeof storedReturnTo === "string" &&
    storedReturnTo.startsWith("/") &&
    !storedReturnTo.startsWith("//")
      ? storedReturnTo
      : "/";
  return { code, safeNext };
}

console.log(handleOAuthCallback({ urlSearch: "?code=abc&state=s123", storedState: "s123", storedReturnTo: "/settings" }));`,
  walk: [
    "Rejects missing or mismatched **`state`** immediately — blocks **login CSRF** before calling `/token`!",
    "Caller deletes `storedState` immediately so callbacks are **single-use**.",
    "Sanitizes **`storedReturnTo`** (rejecting `//evil.com` and external URLs).",
    "Next step: strip `?code=&state=` from the address bar via `history.replaceState` right after exchange."
  ],
  blocks: {
    main: ["js", "OAuth callback state & returnTo guard"],
    intro: "Compare **Base64URL** encoding quirk in PKCE (standard `btoa` breaks `/token`!):",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Convert standard Base64 to RFC 7636 Base64URL",
        src: "const toBase64Url = b64 => b64.replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');\nconsole.log(toBase64Url('ab+cd/ef=='));",
        out: "ab-cd_ef",
        notes: [
          "Standard `btoa` outputs `+`, `/`, and `=` — **`toBase64Url`** is mandatory for `code_challenge`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "param", label: "Missing check (0=none, 1=no PKCE, 2=no state, 3=no IdP logout)", min: 0, max: 3, value: 0 }
    ],
    run: v => {
      if (v.param === 1) return "<b class='is-bad'>CODE INTERCEPTION RISK!</b> Stolen <code>?code=</code> can be exchanged at <code>/token</code> without <code>code_verifier</code>!";
      if (v.param === 2) return "<b class='is-bad'>LOGIN CSRF RISK!</b> Attacker forces victim into attacker's account without <code>state</code> verification!";
      if (v.param === 3) return "<b class='is-warn'>LOCAL-ONLY LOGOUT!</b> IdP SSO cookie stays alive — next user clicking Login re-enters User A's account!";
      return "<b class='is-good'>OAUTH 2.1 HARDENED!</b> PKCE <code>S256</code> + <code>state</code> + <code>nonce</code> + BFF <code>HttpOnly</code> cookie + RP-Initiated &amp; tab logout!";
    }
  },
  exercises: [
    [
      "Why was **OAuth Implicit Flow** (`response_type=token`) deprecated?",
      "Where does the access token travel?",
      "URL fragment.",
      "`#access_token=...` lands straight in **browser history, logs, and extensions** with no client proof. Replace with **Authorization Code + PKCE (`S256`)**."
    ],
    [
      "An attacker swaps the victim's `/callback?code=ATTACKER_CODE`. Which parameter stops it?",
      "Is it `code_verifier`, `state`, or `nonce`?",
      "Login CSRF.",
      "**`state`!** The attacker's `state` doesn't match the victim's stored browser session `state`, blocking **login CSRF**."
    ],
    [
      "Why does **`prompt=none` hidden-iframe SSO** fail in Safari & modern Chrome?",
      "What browser privacy feature blocks the IdP cookie?",
      "Third-party cookies.",
      "**Third-party cookie blocking / ITP** prevents the hidden IdP iframe from sending its SSO cookie. Prefer **top-level redirects** or **first-party BFF sessions**."
    ]
  ],
  myths: [
    ["PKCE is only for mobile apps — BFFs don't need it.", "False — **OAuth 2.1 recommends PKCE for ALL clients**, including confidential BFFs."],
    ["Send `id_token` as the `Authorization: Bearer` token to backend APIs.", "False — `id_token` is **identity for the client**; **`access_token`** is for calling APIs."],
    ["Clearing my app's cookie logs the user out of SSO completely.", "False — central **IdP session stays alive** unless you call **RP-Initiated Logout (`end_session_endpoint`)**."],
    ["Wildcard `redirect_uri` (`https://*.app.com/*`) is fine for preview deploys.", "False — lets attackers bounce valid auth codes onto any compromised subdomain. Use **exact allowlisted URLs**."],
    ["`btoa()` produces valid `code_challenge` strings.", "False — PKCE requires **Base64URL** (`+`→`-`, `/`→`_`, strip `=`)."]
  ],
  mistakes: [
    "Using `code_challenge_method=plain` instead of `S256`.",
    "Leaving `?code=&state=` visible in the URL bar after callback.",
    "Decoding `id_token` payload with `atob()` without verifying its JWKS signature & `nonce`.",
    "Forgetting `BroadcastChannel` logout fan-out to other open tabs."
  ],
  say: "Modern SPAs must use OAuth 2.0 Authorization Code Flow with PKCE using S256 — never the deprecated Implicit Flow, which leaks access tokens inside URL fragments. Before redirecting to /authorize with an exact allowlisted redirect_uri, we generate three single-use random secrets: code_verifier whose SHA-256 Base64URL hash becomes code_challenge to stop authorization code interception; state to bind the callback to this browser session and prevent login CSRF; and nonce, which OIDC echoes inside the signed id_token to block replay attacks. Whenever possible I run the /token exchange inside a BFF so tokens never enter browser JavaScript — verifying the id_token signature, issuer, audience, expiry, and nonce server-side and setting an opaque __Host- HttpOnly cookie while stripping ?code= and validating returnTo. Note that hidden-iframe prompt=none SSO breaks under third-party cookie blocking, so top-level redirects or BFF sessions win. Finally, real logout clears the BFF session, broadcasts to sibling tabs, hits the IdP end_session_endpoint for RP-initiated logout, and supports back-channel logout webhooks.",
  follow: [
    "I also keep a strict boundary between tokens: id_token tells my client who signed in, while access_token authorizes API calls — never send id_token as a Bearer token to resource APIs.",
    ["Why check **`nonce`** inside **`id_token`** even when `state` passed?", "`state` protects the **HTTP callback** against login CSRF; **`nonce`** binds the **signed `id_token` JWT itself** to that exact authentication request against replay."],
    ["What is **Back-Channel Logout**?", "When a user logs out of **App A**, the **IdP sends a signed server-to-server `POST`** to **App B** so App B revokes its Redis session immediately."],
    ["Why strip `?code=&state=` with `history.replaceState`?", "Prevents leaking codes in `Referer` headers or crashing with `invalid_grant` if the user hits Refresh on `/callback`."],
    ["What if your SPA **cannot** use a BFF?", "Still use **Authorization Code + PKCE (`S256`)**, keep short-lived access tokens strictly in **memory**, and store rotating refresh tokens in an **`HttpOnly` cookie**."]
  ],
  check: [
    ["Which parameter prevents **authorization code interception**?", "**PKCE (`code_verifier` / `code_challenge` with `S256`)**."],
    ["Which parameter prevents **login CSRF** on `/callback`?", "**`state`** (checked against stored session value, single-use)."]
  ],
  quiz: [
    ["Which OIDC parameter inside the signed **`id_token`** blocks **replay attacks**?", "**`nonce`**."],
    ["Why must you **strip `=`, replace `+`→`-`, `/`→`_`** on PKCE challenges?", "RFC 7636 requires **Base64URL** encoding (not standard `btoa`!)."],
    ["Why isn't **deleting your app's session cookie** full SSO logout?", "The central **IdP session cookie** stays active — you need **RP-Initiated Logout (`end_session_endpoint`)**."],
    ["Why was **OAuth Implicit Flow** deprecated?", "It returns **`#access_token=` in the URL**, leaking tokens into history, logs, and extensions."]
  ],
  keys: [
    "**Code + PKCE (`S256`, Base64URL)** — Implicit Flow is dead.",
    "**3 distinct secrets:** **`code_verifier`** (code theft), **`state`** (login CSRF), **`nonce`** (ID-token replay).",
    "**BFF `/token` exchange** + exact `redirect_uri` + verify JWKS/`nonce` + strip `?code=` + safe `returnTo`.",
    "**Complete logout:** BFF revoke + **`BroadcastChannel`** + IdP **`end_session_endpoint`** + **Back-channel**."
  ],
  moreKeys: [
    "Avoid hidden-iframe `prompt=none` SSO (broken by 3rd-party cookie blocking).",
    "Never send `id_token` as an API `access_token`."
  ],
  rule: "Use Code + PKCE (`S256`), check `state` and `nonce`, keep tokens on the BFF, and log out of the IdP too.",
  portal: {
    good: [
      "**Authorization Code + PKCE (`S256`)** — `code_verifier` (code theft), **`state`** (login CSRF), **`nonce`** (ID-token replay).",
      "Exchange on **BFF** (`HttpOnly` cookie), exact `redirect_uri`, strip `?code=`, **RP-Initiated + Back-channel logout**."
    ],
    code: {
      lang: "text",
      tags: ["security", "auth", "oauth"],
      src: "/authorize?response_type=code&code_challenge=<S256>&code_challenge_method=S256&state=<r1>&nonce=<r2>"
    }
  }
});
