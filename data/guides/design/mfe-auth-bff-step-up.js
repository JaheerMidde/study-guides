registerGuide("mfe-auth-bff-step-up", {
  id: "mfe-auth-bff-step-up",
  track: "design",
  order: 29,
  level: "Hard",
  title: "Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions",
  concepts: ["microfrontends", "security", "auth", "architecture"],
  goal: "You will be able to design secure authentication across 6 federated micro-frontends — using a BFF with `HttpOnly; Secure; SameSite` cookies (zero tokens in JS), CSRF protection, single-flight refresh with `Web Locks`, step-up MFA (`403 STEP_UP_REQUIRED`), and global logout cache wiping. The running example is a banking shell at `bank.example` with 6 remotes.",
  expects: "This is a principal-level security and micro-frontend architecture filter. A weak answer puts JWTs in `localStorage` or broadcasts tokens on `window`, or assumes an in-memory promise stops multi-tab refresh races. A strong candidate keeps OAuth tokens on the BFF, pairs `HttpOnly` cookies with CSRF defense and CSP, locks rotating refreshes with `Web Locks` and Redis, centralizes step-up MFA with idempotent replay, and wipes every remote cache on logout.",
  ask: [
    "How do you handle **authentication across 6 federated micro-frontends** safely?",
    "How do **6 remotes firing parallel requests** handle an expired session without **refreshing 6 times**?",
    "How do you design **step-up authentication** (MFA / re-auth) for sensitive actions like changing a payout bank account?"
  ],
  words: [
    ["BFF (Backend for Frontend)", "Server-side auth proxy keeping **OAuth access/refresh tokens strictly on the server** — browser holds only an opaque **`HttpOnly; Secure; SameSite=Lax`** session cookie."],
    ["Zero tokens in browser JS", "No `Bearer` JWT in `localStorage`, `sessionStorage`, or `window` `CustomEvent`s — **kills XSS token exfiltration** across all 6 remotes."],
    ["CSRF protection", "`SameSite=Lax` + Origin/Referer check + optional CSRF token header — required whenever auth travels in cookies."],
    ["Single-flight refresh", "Sharing **1 in-flight refresh promise** across *all* 6 remotes (via **Shell auth client**) so 10 concurrent `401`s refresh **once**."],
    ["Cross-tab refresh (`Web Locks`)", "Using `navigator.locks.request('auth-refresh', ...)` so **2 tabs** don't race **refresh-token rotation** and accidentally log the user out."],
    ["Refresh-token rotation trap", "If Tab 1 & Tab 2 both send Refresh Token `R1` at once, the server thinks `R1` was **stolen** (reuse detection) and **kills the whole session**."],
    ["Step-up authentication", "Demanding fresh MFA / passkey / password (`acr_values`, `max_age=300`) **only for high-risk actions** (wire transfer, email change, delete account)."],
    ["`step_up_required` challenge", "Structured `403`/`401` JSON (`{ code: 'STEP_UP_REQUIRED', maxAge: 300, challengeId }`) triggering the **Shell's central MFA modal**."],
    ["Replay after step-up", "Re-running the exact pending request **once** (with **`Idempotency-Key`**) after MFA succeeds — never leaving the user to re-fill the form."],
    ["`returnTo` sanitization", "Restricting post-login redirects strictly to same-origin relative paths (`startsWith('/') && !startsWith('//')`)."],
    ["Global logout fan-out", "Revoking session on BFF + broadcasting **`auth:logout`** over **`BroadcastChannel`** → **every remote wipes its private cache/IndexedDB**."],
    ["Minimal user context", "Shell shares **read-only public claims** (`{ userId, displayName, rolesHint }`) — **server enforces real authorization** on every API."]
  ],
  like: [
    "One building concierge holding every master keycard inside a locked desk",
    "Guests show one wristband — nobody carries raw vault keys in their pocket.",
    [
      ["BFF + `HttpOnly` cookie", "The **concierge desk** keeps all vault keys (OAuth tokens) locked away; browsers only wear an opaque **`HttpOnly` wristband**."],
      ["Single-flight + `Web Locks`", "Sending **one person** to renew the wristband across all 6 rooms *and* all open tabs — zero double-renewal lockouts."],
      ["Step-up MFA", "Showing **ID + fingerprint** *only* when opening the safe (wire transfer), not when reading the lobby newspaper."]
    ]
  ],
  flow: [
    "**Login (BFF):** OAuth + PKCE runs **on the BFF** → sets **`HttpOnly; Secure; SameSite=Lax`** opaque session cookie (**0 tokens in JS**)",
    "**All 6 remotes share 1 API/auth boundary:** requests go to `/api/*` (same-origin) — **never leak cookies cross-origin**",
    "**On `401` (expired):** **Shell single-flight + `Web Locks`** refreshes **once** across remotes & tabs → replays original request **once**.",
    "**On `403 step_up_required`:** Shell opens **central MFA / Passkey dialog** → refreshes `auth_time` → replays pending action **with `Idempotency-Key`**.",
    "**On logout:** BFF revokes server session + clears cookie → **`BroadcastChannel('auth')`** tells all tabs & remotes to **wipe caches & redirect.**"
  ],
  who: ["BFF (`HttpOnly` cookie)", "0 tokens in JS", "`Web Locks` refresh", "Step-up MFA modal", "Global logout wipe"],
  read: "**Keep tokens on the BFF (never in browser JS)**, **coordinate single-flight refresh across remotes AND tabs**, **centralize step-up MFA in the Shell**, and **wipe every remote's cache on logout**.",
  explain: [
    "In a 6-remote micro-frontend platform like `bank.example`, **one XSS bug in the lowest-priority promo remote can steal every token stored in `localStorage` or emitted on `window`.** That is why the **BFF (Backend-for-Frontend)** pattern is standard: the BFF completes OAuth 2.0 + PKCE server-side, stores access/refresh tokens in encrypted server state (Redis), and gives the browser only an opaque `HttpOnly; Secure; SameSite=Lax` cookie paired with Origin checks and CSRF headers.",
    "Next, prevent the **refresh-token rotation race**: with 6 remotes AND 3 open tabs, an expired session triggers 12 simultaneous `401`s. If two requests send the same rotating refresh token concurrently, the IdP triggers **reuse detection and logs the user out**. Solve it at **two levels**: **(1)** the BFF handles silent refresh atomically on the server (with a Redis lock per `sessionId`), and **(2)** on the browser side, the Shell exposes **one shared `authFetch`** combining an in-memory **single-flight promise** + **`Web Locks`** across tabs.",
    "For **sensitive actions** (changing password/bank/MFA, deleting workspace), use **step-up authentication**: backend checks `auth_time` freshness, returns **`403 { code: 'STEP_UP_REQUIRED' }`** (leaving the user logged in normally). The **Shell** pops its central MFA/WebAuthn modal (so remotes never build 6 inconsistent password dialogs), upgrades the server session's `auth_time`, and replays the pending request **once with its `Idempotency-Key`** — never losing the form the user just filled. On logout, revoke on BFF and broadcast **`auth:logout`** over **`BroadcastChannel`** so every tab & remote clears its React Query / IndexedDB caches immediately."
  ],
  steps: [
    [
      "Adopt **BFF + opaque `HttpOnly` cookie** (0 tokens in JS)",
      "All 6 remotes talk to same-origin `/api/*`; BFF holds OAuth tokens encrypted server-side and attaches `Authorization` downstream.",
      "Dramatically slashes XSS blast radius across 6 independently shipped codebases."
    ],
    [
      "Protect cookie auth against **CSRF** & open redirects",
      "Set **`HttpOnly; Secure; SameSite=Lax`**, verify `Origin`/`Referer` + custom header on mutations, and sanitize `returnTo` (`!startsWith('//')`).",
      "Blocks cross-site forged mutations while keeping normal top-level links working."
    ],
    [
      "Coordinate **single-flight refresh** across remotes & tabs",
      "Shell owns the single refresh coordinator (`refreshPromise` + **`navigator.locks`**); BFF also locks refresh **per `sessionId` in Redis**.",
      "Stops **refresh-token rotation reuse detection** from randomly kicking users out."
    ],
    [
      "Centralize **step-up auth** in the **Shell** (`403 step_up_required`)",
      "Sensitive API checks `now - auth_time > 300s` → returns structured challenge → Shell runs MFA/Passkey modal → upgrades session → **replays pending action once** with `Idempotency-Key`.",
      "One security-audited MFA flow shared across all 6 teams — zero lost form state."
    ],
    [
      "Share **minimal read-only user summary** (never auth authority)",
      "Remotes receive `{ userId, name, orgId }` from Shell for UI display; **every backend endpoint enforces real RBAC/permissions**.",
      "Remotes cannot spoof roles or leak raw JWT claims onto `window`."
    ],
    [
      "Fan out **logout & account-switch** cleanly across all caches",
      "BFF revokes session + clears cookie → Shell emits **`BroadcastChannel('auth')`** → all 6 remotes clear TanStack Query/Redux/IndexedDB & redirect to login.",
      "Guarantees zero leftover User A data flashing when User B signs in on a shared laptop."
    ]
  ],
  detail: {
    gives: "Zero JS-accessible tokens across 6 repos, zero rotation-race logouts, uniform Shell step-up MFA, and clean shared-device logouts.",
    not: "`HttpOnly` stops **token exfiltration**, NOT an active XSS script making requests *while open* — pair with strict **CSP + sanitization + Trusted Types**."
  },
  tables: [
    {
      at: 3,
      title: "Why auth refresh races kill sessions (and exact fix)",
      head: ["Layer", "Without lock", "With single-flight + lock"],
      rows: [
        ["6 remotes on 1 tab", "6 parallel `/refresh` calls.", "**1** shared `refreshPromise`!"],
        ["3 open browser tabs", "3 tabs race rotating token `R1` → **reuse alert = forced logout.**", "**`Web Locks`** runs 1 refresh; siblings reuse cookie."],
        ["Multiple BFF pods", "2 pods refresh same `sessionId`", "**Redis distributed lock** per `sessionId`!"]
      ],
      note: "With a **BFF**, the browser doesn't even hold `R1` — **BFF Redis locking** fixes multi-tab **and** multi-device races at the root."
    }
  ],
  more: {
    4: {
      how: "Test this **step-up challenge + single-retry coordinator** (never loops forever if user cancels MFA):",
      lang: "js",
      code: "async function fetchWithStepUp(runRequest, promptMfa, maxStepUps = 1) {\n  let res = await runRequest();\n  if (res.status === 403 && res.code === 'STEP_UP_REQUIRED' && maxStepUps > 0) {\n    const ok = await promptMfa(res.reason);\n    if (!ok) return { status: 403, cancelled: true };\n    res = await runRequest(); // replay once with same Idempotency-Key!\n  }\n  return res;\n}\nlet calls = 0;\nfetchWithStepUp(\n  async () => (++calls === 1 ? { status: 403, code: 'STEP_UP_REQUIRED', reason: 'wire' } : { status: 200 }),\n  async () => true\n).then(r => console.log({ calls, status: r.status }));",
      out: "{ calls: 2, status: 200 }",
      see: "User clicks **Transfer**, completes **one Shell MFA prompt**, and the **exact same idempotent request finishes seamlessly**.",
      trade: "Cap retries at `1` so cancelling or failing MFA never triggers an infinite modal loop."
    }
  },
  staff: [
    "**Failure mode: replaying a sensitive `POST` without `Idempotency-Key`.** On `bank.example`, after step-up MFA succeeds, always replay the pending wire transfer with the exact same `Idempotency-Key` so a transient retry cannot execute it twice.",
    "**Trade-off: centralized Shell step-up vs per-remote dialogs.** Letting each remote build its own MFA prompt creates 6 inconsistent security surfaces; keeping one Shell modal triggered by `403 STEP_UP_REQUIRED` keeps auditing and UX uniform.",
    "**Under the hood: multi-tab logout must wipe every cache.** Redirecting Tab 1 leaves User A's private records inside React Query, Redux, Zustand, IndexedDB, and Service Worker caches on sibling tabs — broadcast `LOGOUT` over `BroadcastChannel` so every remote wipes cleanly.",
    "**Zero tokens on `window` or `CustomEvent`:** isolate untrusted partner remotes in a cross-origin `iframe` with narrowly scoped backend tokens rather than sharing cookies or origins."
  ],
  deeper: {
    titles: [
      "BFF pattern: keeping OAuth tokens strictly out of browser JS",
      "Solving **refresh-token rotation reuse detection** (`Web Locks` + Redis lock)",
      "Just-in-time **Step-Up MFA** (`auth_time`, `403`, idempotent replay)",
      "Global logout cache wiping across 6 remotes & N open tabs"
    ],
    next: ["mfe-cross-communication", "frontend-api-client", "browser-storage-options"]
  },
  practice: {
    title: "Secure MFE auth checklist",
    after: 1,
    points: [
      ["BFF + `HttpOnly` cookie", "Zero JWTs in `localStorage` or `window` events + CSRF checks."],
      ["Lock refresh everywhere", "Shell single-flight + **`Web Locks`** + BFF Redis lock per `sessionId`."],
      ["Central step-up & logout", "Shell owns MFA modal + idempotent replay; `BroadcastChannel` wipes all remote caches."]
    ]
  },
  senior: {
    layers: {
      title: "Federated auth architecture",
      head: ["Concern", "Choice", "Prevents"],
      rows: [
        ["Token storage", "BFF + `HttpOnly; Secure; SameSite=Lax`", "XSS token theft from any remote"],
        ["CSRF", "Origin check + custom header + `SameSite`", "Cross-site forged mutations"],
        ["Refresh race", "Single-flight + `Web Locks` + Redis lock", "Rotation-reuse forced logouts"],
        ["Step-up MFA", "Shell modal on `403 STEP_UP_REQUIRED`", "6 inconsistent auth UIs & lost forms"],
        ["Logout", "BFF revoke + `BroadcastChannel` wipe", "Shared-device data leaks"]
      ],
      note: "Keep **`HttpOnly` paired with strict CSP** — cookies stop exfiltration, **not** active XSS request forging."
    },
    groups: [
      [
        "Non-obvious IdP trap",
        [
          ["Concurrent rotating refresh tokens", "Two tabs refreshing `R1` at the same second trigger **stolen-token detection**, revoking the *entire* user session family. Lock at **BFF + `Web Locks`**."]
        ]
      ]
    ],
    measure: [
      "**Track:** unexpected `401` forced-logout rate, refresh-token reuse alerts, step-up completion vs drop-off %, and CSRF rejection count."
    ],
    code: {
      lang: "js",
      src: "// Logout fan-out across tabs & remotes:\nconst authCh = new BroadcastChannel('auth');\nauthCh.postMessage({ type: 'LOGOUT' }); // every remote clears caches + redirects!",
      see: "One message clears **all 6 remotes' private caches across every open tab** instantly."
    },
    add: "Senior engineers use **BFF + opaque `HttpOnly; Secure; SameSite` cookies (0 tokens in JS)**, add **CSRF + CSP**, stop **refresh-token rotation races** via **Shell single-flight + `Web Locks` + BFF Redis lock**, centralize **just-in-time step-up MFA (`403 STEP_UP_REQUIRED` + idempotent replay)**, and **broadcast logout to wipe every remote's cache**."
  },
  sources: [
    ["IETF RFC: OAuth 2.0 for Browser-Based Applications (BFF Pattern)", "https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps"],
    ["MDN: Using HTTP Cookies (`HttpOnly`, `Secure`, `SameSite`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies"],
    ["MDN: Web Locks API (`navigator.locks`)", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API"]
  ],
  code: `// Shell-level single-flight auth refresh + logout broadcast coordinator
function createAuthCoordinator(doRefresh, onLogout) {
  let inflight = null;

  async function refreshOnce() {
    if (!inflight) {
      inflight = (async () => {
        if (typeof navigator !== "undefined" && navigator.locks) {
          return navigator.locks.request("mfe-auth-refresh", () => doRefresh());
        }
        return doRefresh();
      })().finally(() => { inflight = null; });
    }
    return inflight;
  }

  return {
    refreshOnce,
    logoutAll(channel) {
      channel?.postMessage({ type: "LOGOUT" });
      onLogout(); // clear Query, Redux, IndexedDB, SW caches!
    },
  };
}

let calls = 0;
const auth = createAuthCoordinator(async () => ++calls, () => console.log("wiped caches"));
Promise.all([auth.refreshOnce(), auth.refreshOnce(), auth.refreshOnce()])
  .then(() => console.log("total refreshes:", calls));`,
  walk: [
    "All 3 concurrent remotes share **1** `inflight` promise — `total refreshes: 1`!",
    "`navigator.locks` serializes refreshes **across browser tabs** too (so rotating refresh tokens never collide).",
    "On the **BFF**, add a server-side Redis lock per `sessionId` so even two separate devices/tabs stay race-free.",
    "`logoutAll` broadcasts to every open tab so all remotes wipe their private caches immediately."
  ],
  blocks: {
    main: ["js", "Shell single-flight + Web Locks auth coordinator"],
    intro: "And remember what **stays out of browser JS** under the BFF pattern:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "BFF security boundary (what lives where)",
        src: "Browser (all 6 remotes): Opaque HttpOnly; Secure; SameSite=Lax cookie + public user summary\nBFF Server (Redis):      Encrypted OAuth access_token + refresh_token + auth_time\nDownstream APIs:         BFF attaches Bearer access_token (NEVER exposed to browser JS!)",
        notes: [
          "One XSS vulnerability in a secondary remote **cannot exfiltrate raw OAuth tokens**."
        ]
      }
    ]
  },
  demo: {
    read: "Before switching between the three auth events on `bank.example`, predict how many refresh requests fire when 3 tabs and 6 remotes all hit `401` simultaneously.",
    controls: [
      { id: "action", label: "Event (0=6x 401 expiry, 1=step-up wire transfer, 2=logout)", min: 0, max: 2, value: 0 },
      { id: "tabs", label: "Open tabs", min: 1, max: 6, value: 3 }
    ],
    run: v => {
      if (v.action === 0) return `<b class='is-good'>Single-flight + Web Locks:</b> ${v.tabs} tabs &amp; 6 remotes trigger <b>exactly 1 refresh</b> (no reuse-detection logout).`;
      if (v.action === 1) return "<b class='is-warn'>Step-up MFA:</b> <code>403 STEP_UP_REQUIRED</code> → Shell MFA modal → replay <b>once</b> with same <code>Idempotency-Key</code>.";
      return `<b class='is-info'>Global logout:</b> BFF revokes cookie + <code>BroadcastChannel</code> wipes caches across all <b>${v.tabs} tabs &amp; 6 remotes</b>.`;
    }
  },
  exercises: [
    [
      "Why shouldn't Remotes share a JWT access token via `localStorage` or `window.AUTH_TOKEN`?",
      "What happens if just 1 of the 6 remotes has an XSS bug?",
      "Shared blast radius.",
      "Any XSS anywhere (even a tiny promo remote) reads **`localStorage` / `window`** and steals the user's token. A **BFF + `HttpOnly` cookie** keeps tokens **off the browser completely**."
    ],
    [
      "Two tabs refresh an expired session simultaneously using rotating refresh tokens — and the user gets **logged out everywhere**. Why?",
      "What security defense did the IdP trigger?",
      "Reuse detection.",
      "When the *same* rotating refresh token arrives **twice**, the IdP assumes theft and **revokes the entire session**. Serialize refreshes with **Shell single-flight + `Web Locks` + BFF Redis lock**."
    ],
    [
      "Why trigger **step-up MFA** via `403 STEP_UP_REQUIRED` instead of forcing MFA on every login?",
      "Compare friction vs security.",
      "Just-in-time.",
      "Low-risk browsing stays frictionless; **only high-risk actions** (bank change, transfer, delete) require fresh `auth_time`, and the Shell replays the exact idempotent request afterward."
    ]
  ],
  myths: [
    ["Store JWTs in `localStorage` so all 6 remotes can read them easily.", "False — **1 XSS bug steals every token**. Use **BFF + `HttpOnly` cookie**."],
    ["`HttpOnly` cookies completely eliminate XSS risk.", "False — they stop **token theft**, NOT an XSS script calling APIs as the user. Still enforce **strict CSP & sanitization**."],
    ["Let each remote build its own password/MFA re-auth modal.", "False — creates 6 inconsistent security flows. Centralize **step-up MFA in the Shell**."],
    ["Logout only needs to clear the cookie and redirect Tab 1.", "False — **other open tabs & IndexedDB/Query caches** still hold User A's private data. Broadcast logout to wipe all stores."],
    ["Single-flight in JS memory stops multi-tab refresh races.", "False — JS memory is **per tab**. Use **`Web Locks`** + **BFF Redis locking**."]
  ],
  mistakes: [
    "Emitting tokens or private claims inside `window` `CustomEvent`s.",
    "Replaying a sensitive `POST` after step-up MFA *without* an `Idempotency-Key`.",
    "Forgetting CSRF defense (`SameSite`, `Origin` check, custom header) when using cookies.",
    "Leaving User A's TanStack Query / IndexedDB data behind after logout."
  ],
  say: "On `bank.example`, I keep OAuth tokens strictly on a BFF and give browsers only an opaque `HttpOnly; Secure; SameSite=Lax` cookie — paired with CSRF checks and CSP because `HttpOnly` prevents token theft, not active XSS forging. To stop concurrent `401`s across 6 remotes and multiple tabs from triggering refresh-token rotation reuse detection, the Shell shares one single-flight promise plus `Web Locks`, backed by a Redis lock per `sessionId` on the BFF. Sensitive actions return `403 STEP_UP_REQUIRED`, opening one Shell MFA modal and replaying once with `Idempotency-Key`. Logout revokes on the BFF and broadcasts via `BroadcastChannel` so every remote wipes its caches.",
  follow: [
    "I also keep a clear rule for untrusted partner remotes: never share your origin or session cookie — isolate them in a sandboxed cross-origin iframe with narrowly scoped backend tokens.",
    ["Why **BFF + Redis lock** beats browser-only refresh locking?", "Browser locks cover same-browser tabs; a **Redis lock per `sessionId`** also handles multi-device or dropped-network races cleanly."],
    ["What's the difference between **`401`** and **`403 STEP_UP_REQUIRED`**?", "`401` means **not authenticated / session expired** (refresh or login); `403 STEP_UP_REQUIRED` means **logged in fine, just needs fresher MFA** for this sensitive action."],
    ["What must happen in **every remote** on `BroadcastChannel` `LOGOUT`?", "Cancel in-flight fetches, clear **TanStack Query / Redux / IndexedDB / SW caches**, and navigate to login."],
    ["Why still enforce **RBAC on the server** if Shell passes `rolesHint`?", "Shell props are **UI hints only** — any user can edit JS memory in DevTools."]
  ],
  check: [
    ["What goes wrong on `bank.example` if two open tabs refresh the same rotating refresh token at the same time?", "The IdP triggers reuse detection, assumes the token was stolen, and revokes the entire session — serialize with single-flight, `Web Locks`, and a BFF Redis lock."],
    ["Why is an in-memory `refreshPromise` inside the Shell insufficient by itself across 3 open tabs of `bank.example`?", "JavaScript memory is scoped per tab, so sibling tabs can still race each other; coordinate across tabs with `navigator.locks` and on the BFF with Redis."]
  ],
  quiz: [
    ["Why should `bank.example` return `403 STEP_UP_REQUIRED` for a wire transfer instead of forcing MFA on every login?", "It keeps ordinary browsing frictionless while demanding fresh `auth_time` only for high-risk actions, with one Shell MFA modal replaying the idempotent request."],
    ["What breaks if logout only clears the session cookie and redirects Tab 1?", "Sibling tabs and persistent stores (React Query, Redux, IndexedDB, SW caches) retain User A's private data on a shared device until `BroadcastChannel` triggers a full wipe."],
    ["When should you choose a sandboxed cross-origin `iframe` instead of loading a partner remote inside `bank.example`'s origin?", "Whenever the code is untrusted or owned outside your security boundary — sharing an origin shares cookies and DOM access."],
    ["Why does `HttpOnly` not replace CSP and XSS sanitization across the 6 remotes?", "`HttpOnly` stops JavaScript from reading the cookie value, but an active XSS payload can still issue authenticated requests as the victim while open."]
  ],
  keys: [
    "**BFF + opaque `HttpOnly; Secure; SameSite=Lax` cookie** — 0 tokens in JS, + CSRF & CSP.",
    "**No refresh-rotation races:** Shell **single-flight + `Web Locks`** + BFF **Redis lock**.",
    "**Step-up MFA:** `403 STEP_UP_REQUIRED` → **central Shell modal** → replay **once w/ `Idempotency-Key`**.",
    "**Logout fan-out:** BFF revoke + **`BroadcastChannel`** wiping **all** remote/tab caches."
  ],
  moreKeys: [
    "Remotes only get read-only UI hints (`userId`, `name`); real RBAC lives strictly on the backend.",
    "Isolate untrusted partner code in a sandboxed cross-origin `iframe`."
  ],
  rule: "Never put tokens in browser JS, lock every refresh across tabs, centralize step-up in the Shell, and wipe every cache on logout.",
  portal: {
    good: [
      "**BFF + opaque `HttpOnly; Secure; SameSite=Lax`** cookie (+ CSRF & CSP). Zero tokens in `localStorage` or `window`!",
      "Single-flight + **`Web Locks`** + Redis lock for refresh; central Shell **step-up MFA** (`403` + `Idempotency-Key`); **`BroadcastChannel`** logout wipe."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "security", "auth"],
      src: "navigator.locks.request('mfe-auth-refresh', () => doRefresh());\n// On 403 STEP_UP_REQUIRED -> Shell MFA modal -> replay once w/ Idempotency-Key!"
    }
  }
});
