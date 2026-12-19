registerGuide("mfe-auth-bff-step-up", {
  id: "mfe-auth-bff-step-up",
  track: "design",
  order: 29,
  level: "Hard",
  title: "Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions",
  concepts: ["microfrontends", "security", "auth", "architecture"],
  goal: "You will be able to design **secure, seamless authentication across 6 federated remotes** — **BFF (`HttpOnly; Secure; SameSite` cookies — zero tokens in JS!), CSRF defense, single-flight refresh coordinated across remotes AND tabs (`Web Locks`!), step-up MFA for sensitive actions (`403 step_up_required`), and instant cross-tab logout clearing every remote cache**!",
  expects: "Principal-level security + MFE architecture question! Interviewers check: **why JWTs must NOT sit in `localStorage` or `window` events**, **how the BFF keeps access/refresh tokens strictly server-side**, **single-flight refresh shared across 6 remotes + N tabs**, **step-up auth returning to the exact action cleanly**, and **wiping remote caches on logout**!",
  ask: [
    "How do you handle **authentication across 6 federated micro-frontends** safely?",
    "How do **6 remotes firing parallel requests** handle an expired session without **refreshing 6 times**?",
    "How do you design **step-up authentication** (MFA / re-auth) for sensitive actions like changing a payout bank account?"
  ],
  words: [
    ["BFF (Backend for Frontend)", "Server-side auth proxy keeping **OAuth access/refresh tokens strictly on the server** — browser holds only an opaque **`HttpOnly; Secure; SameSite=Lax`** session cookie!"],
    ["Zero tokens in browser JS", "No `Bearer` JWT in `localStorage`, `sessionStorage`, or `window` `CustomEvent`s — **kills XSS token exfiltration** across all 6 remotes!"],
    ["CSRF protection", "`SameSite=Lax` + Origin/Referer check + optional CSRF token header — required whenever auth travels in cookies!"],
    ["Single-flight refresh", "Sharing **1 in-flight refresh promise** across *all* 6 remotes (via **Shell auth client**) so 10 concurrent `401`s refresh **once**!"],
    ["Cross-tab refresh (`Web Locks`)", "Using `navigator.locks.request('auth-refresh', ...)` so **2 tabs** don't race **refresh-token rotation** and accidentally log the user out!"],
    ["Refresh-token rotation trap", "If Tab 1 & Tab 2 both send Refresh Token `R1` at once, the server thinks `R1` was **stolen** (reuse detection!) and **kills the whole session**!"],
    ["Step-up authentication", "Demanding fresh MFA / passkey / password (`acr_values`, `max_age=300`) **only for high-risk actions** (wire transfer, email change, delete account)!"],
    ["`step_up_required` challenge", "Structured `403`/`401` JSON (`{ code: 'STEP_UP_REQUIRED', maxAge: 300, challengeId }`) triggering the **Shell's central MFA modal**!"],
    ["Replay after step-up", "Re-running the exact pending request **once** (with **`Idempotency-Key`**!) after MFA succeeds — never leaving the user to re-fill the form!"],
    ["`returnTo` sanitization", "Restricting post-login redirects strictly to same-origin relative paths (`startsWith('/') && !startsWith('//')`)!"],
    ["Global logout fan-out", "Revoking session on BFF + broadcasting **`auth:logout`** over **`BroadcastChannel`** → **every remote wipes its private cache/IndexedDB**!"],
    ["Minimal user context", "Shell shares **read-only public claims** (`{ userId, displayName, rolesHint }`) — **server enforces real authorization** on every API!"]
  ],
  like: [
    "One building concierge holding every master keycard inside a locked desk",
    "Guests show one wristband — nobody carries raw vault keys in their pocket!",
    [
      ["BFF + `HttpOnly` cookie", "The **concierge desk** keeps all vault keys (OAuth tokens) locked away; browsers only wear an opaque **`HttpOnly` wristband**!"],
      ["Single-flight + `Web Locks`", "Sending **one person** to renew the wristband across all 6 rooms *and* all open tabs — zero double-renewal lockouts!"],
      ["Step-up MFA", "Showing **ID + fingerprint** *only* when opening the safe (wire transfer), not when reading the lobby newspaper!"]
    ]
  ],
  flow: [
    "**Login (BFF):** OAuth + PKCE runs **on the BFF** → sets **`HttpOnly; Secure; SameSite=Lax`** opaque session cookie (**0 tokens in JS!**)",
    "**All 6 remotes share 1 API/auth boundary:** requests go to `/api/*` (same-origin!) — **never leak cookies cross-origin**",
    "**On `401` (expired):** **Shell single-flight + `Web Locks`** refreshes **once** across remotes & tabs → replays original request **once**!",
    "**On `403 step_up_required`:** Shell opens **central MFA / Passkey dialog** → refreshes `auth_time` → replays pending action **with `Idempotency-Key`**!",
    "**On logout:** BFF revokes server session + clears cookie → **`BroadcastChannel('auth')`** tells all tabs & remotes to **wipe caches & redirect!**"
  ],
  who: ["BFF (`HttpOnly` cookie)", "0 tokens in JS", "`Web Locks` refresh", "Step-up MFA modal", "Global logout wipe"],
  read: "**Keep tokens on the BFF (never in browser JS)**, **coordinate single-flight refresh across remotes AND tabs**, **centralize step-up MFA in the Shell**, and **wipe every remote's cache on logout**!",
  explain: [
    "In a 6-remote micro-frontend platform, **one XSS bug in the lowest-priority promo remote can steal every token stored in `localStorage` or emitted on `window`!** That's why the **BFF (Backend-for-Frontend)** pattern is the gold standard: the BFF completes OAuth 2.0 + PKCE server-side, stores access/refresh tokens in encrypted server state (Redis), and gives the browser **only an opaque `HttpOnly; Secure; SameSite=Lax` cookie**. Add **Origin checks + CSRF headers** because cookies auto-attach.",
    "Next, prevent the **refresh-token rotation race**: with 6 remotes AND 3 open tabs, an expired session triggers 12 simultaneous `401`s! If two requests send the same rotating refresh token concurrently, the IdP triggers **reuse detection and logs the user out**! Solve it at **two levels**: **(1)** the BFF handles silent refresh atomically on the server (with a Redis lock per `sessionId`!), and **(2)** on the browser side, the Shell exposes **one shared `authFetch`** combining an in-memory **single-flight promise** + **`Web Locks`** across tabs!",
    "For **sensitive actions** (changing password/bank/MFA, deleting workspace), use **step-up authentication**: backend checks `auth_time` freshness, returns **`403 { code: 'STEP_UP_REQUIRED' }`** (leaving the user logged in normally!). The **Shell** pops its central MFA/WebAuthn modal (so remotes never build 6 inconsistent password dialogs!), upgrades the server session's `auth_time`, and replays the pending request **once with its `Idempotency-Key`** — never losing the form the user just filled! On logout, revoke on BFF and broadcast **`auth:logout`** over **`BroadcastChannel`** so every tab & remote clears its React Query / IndexedDB caches immediately."
  ],
  steps: [
    [
      "Adopt **BFF + opaque `HttpOnly` cookie** (0 tokens in JS!)",
      "All 6 remotes talk to same-origin `/api/*`; BFF holds OAuth tokens encrypted server-side and attaches `Authorization` downstream.",
      "Dramatically slashes XSS blast radius across 6 independently shipped codebases!"
    ],
    [
      "Protect cookie auth against **CSRF** & open redirects",
      "Set **`HttpOnly; Secure; SameSite=Lax`**, verify `Origin`/`Referer` + custom header on mutations, and sanitize `returnTo` (`!startsWith('//')`).",
      "Blocks cross-site forged mutations while keeping normal top-level links working."
    ],
    [
      "Coordinate **single-flight refresh** across remotes & tabs",
      "Shell owns the single refresh coordinator (`refreshPromise` + **`navigator.locks`**); BFF also locks refresh **per `sessionId` in Redis**.",
      "Stops **refresh-token rotation reuse detection** from randomly kicking users out!"
    ],
    [
      "Centralize **step-up auth** in the **Shell** (`403 step_up_required`)",
      "Sensitive API checks `now - auth_time > 300s` → returns structured challenge → Shell runs MFA/Passkey modal → upgrades session → **replays pending action once** with `Idempotency-Key`!",
      "One security-audited MFA flow shared across all 6 teams — zero lost form state!"
    ],
    [
      "Share **minimal read-only user summary** (never auth authority!)",
      "Remotes receive `{ userId, name, orgId }` from Shell for UI display; **every backend endpoint enforces real RBAC/permissions**!",
      "Remotes cannot spoof roles or leak raw JWT claims onto `window`."
    ],
    [
      "Fan out **logout & account-switch** cleanly across all caches",
      "BFF revokes session + clears cookie → Shell emits **`BroadcastChannel('auth')`** → all 6 remotes clear TanStack Query/Redux/IndexedDB & redirect to login.",
      "Guarantees zero leftover User A data flashing when User B signs in on a shared laptop!"
    ]
  ],
  detail: {
    gives: "Zero JS-accessible tokens across 6 repos, zero rotation-race logouts, uniform Shell step-up MFA, and clean shared-device logouts.",
    not: "`HttpOnly` stops **token exfiltration**, NOT an active XSS script making requests *while open* — pair with strict **CSP + sanitization + Trusted Types**!"
  },
  tables: [
    {
      at: 3,
      title: "Why auth refresh races kill sessions (and exact fix)",
      head: ["Layer", "Without lock", "With single-flight + lock"],
      rows: [
        ["6 remotes on 1 tab", "6 parallel `/refresh` calls!", "**1** shared `refreshPromise`!"],
        ["3 open browser tabs", "3 tabs race rotating token `R1` → **reuse alert = forced logout!**", "**`Web Locks`** runs 1 refresh; siblings reuse cookie!"],
        ["Multiple BFF pods", "2 pods refresh same `sessionId`", "**Redis distributed lock** per `sessionId`!"]
      ],
      note: "With a **BFF**, the browser doesn't even hold `R1` — **BFF Redis locking** fixes multi-tab **and** multi-device races at the root!"
    }
  ],
  more: {
    4: {
      how: "Test this **step-up challenge + single-retry coordinator** (never loops forever if user cancels MFA!):",
      lang: "js",
      code: "async function fetchWithStepUp(runRequest, promptMfa, maxStepUps = 1) {\n  let res = await runRequest();\n  if (res.status === 403 && res.code === 'STEP_UP_REQUIRED' && maxStepUps > 0) {\n    const ok = await promptMfa(res.reason);\n    if (!ok) return { status: 403, cancelled: true };\n    res = await runRequest(); // replay once with same Idempotency-Key!\n  }\n  return res;\n}\nlet calls = 0;\nfetchWithStepUp(\n  async () => (++calls === 1 ? { status: 403, code: 'STEP_UP_REQUIRED', reason: 'wire' } : { status: 200 }),\n  async () => true\n).then(r => console.log({ calls, status: r.status }));",
      out: "{ calls: 2, status: 200 }",
      see: "User clicks **Transfer**, completes **one Shell MFA prompt**, and the **exact same idempotent request finishes seamlessly**!",
      trade: "Cap retries at `1` so cancelling or failing MFA never triggers an infinite modal loop!"
    }
  },
  staff: [
    "**Don't forget `POST` body replay after step-up!** Always attach the **same `Idempotency-Key`** when replaying a sensitive mutation after MFA so a flaky network can never double-execute a wire transfer!",
    "**Multi-tab logout must wipe ALL stores:** remember to clear **React Query**, **Redux**, **Zustand**, **IndexedDB**, and **Service Worker user API caches** — not just redirect the URL!",
    "**Avoid step-up on page load if only 1 button needs it:** let the user browse Settings freely; trigger step-up **just-in-time** when they click *'Update bank account'*!",
    "**Zero tokens in `window.postMessage` or `CustomEvent`!** If a partner remote needs auth, never hand it your user's OAuth token — keep it sandboxed in a **separate origin `iframe`** with tightly scoped backend tokens!"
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
      ["Central step-up & logout", "Shell owns MFA modal + idempotent replay; `BroadcastChannel` wipes all remote caches!"]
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
      note: "Keep **`HttpOnly` paired with strict CSP** — cookies stop exfiltration, **not** active XSS request forging!"
    },
    groups: [
      [
        "Non-obvious IdP trap",
        [
          ["Concurrent rotating refresh tokens", "Two tabs refreshing `R1` at the same second trigger **stolen-token detection**, revoking the *entire* user session family! Lock at **BFF + `Web Locks`**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** unexpected `401` forced-logout rate, refresh-token reuse alerts, step-up completion vs drop-off %, and CSRF rejection count."
    ],
    code: {
      lang: "js",
      src: "// Logout fan-out across tabs & remotes:\nconst authCh = new BroadcastChannel('auth');\nauthCh.postMessage({ type: 'LOGOUT' }); // every remote clears caches + redirects!",
      see: "One message clears **all 6 remotes' private caches across every open tab** instantly!"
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
    "`navigator.locks` serializes refreshes **across browser tabs** too (so rotating refresh tokens never collide!).",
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
          "One XSS vulnerability in a secondary remote **cannot exfiltrate raw OAuth tokens**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "action", label: "Event (0=6x 401 expiry, 1=step-up wire transfer, 2=logout)", min: 0, max: 2, value: 0 },
      { id: "tabs", label: "Open tabs", min: 1, max: 6, value: 3 }
    ],
    run: v => {
      if (v.action === 0) return `<b style='color:#4ade80'>SINGLE-FLIGHT + WEB LOCKS:</b> ${v.tabs} tabs &amp; 6 remotes trigger <b>EXACTLY 1 refresh</b> (no reuse-detection logout!)`;
      if (v.action === 1) return "<b style='color:#fbbf24'>STEP-UP MFA:</b> <code>403 STEP_UP_REQUIRED</code> → Shell MFA modal → replay <b>once</b> with same <code>Idempotency-Key</code>!";
      return `<b style='color:#60a5fa'>GLOBAL LOGOUT:</b> BFF revokes cookie + <code>BroadcastChannel</code> wipes caches across all <b>${v.tabs} tabs &amp; 6 remotes</b>!`;
    }
  },
  exercises: [
    [
      "Why shouldn't Remotes share a JWT access token via `localStorage` or `window.AUTH_TOKEN`?",
      "What happens if just 1 of the 6 remotes has an XSS bug?",
      "Shared blast radius.",
      "Any XSS anywhere (even a tiny promo remote!) reads **`localStorage` / `window`** and steals the user's token! A **BFF + `HttpOnly` cookie** keeps tokens **off the browser completely**."
    ],
    [
      "Two tabs refresh an expired session simultaneously using rotating refresh tokens — and the user gets **logged out everywhere**. Why?",
      "What security defense did the IdP trigger?",
      "Reuse detection.",
      "When the *same* rotating refresh token arrives **twice**, the IdP assumes theft and **revokes the entire session**! Serialize refreshes with **Shell single-flight + `Web Locks` + BFF Redis lock**."
    ],
    [
      "Why trigger **step-up MFA** via `403 STEP_UP_REQUIRED` instead of forcing MFA on every login?",
      "Compare friction vs security.",
      "Just-in-time.",
      "Low-risk browsing stays frictionless; **only high-risk actions** (bank change, transfer, delete) require fresh `auth_time`, and the Shell replays the exact idempotent request afterward!"
    ]
  ],
  myths: [
    ["Store JWTs in `localStorage` so all 6 remotes can read them easily.", "False — **1 XSS bug steals every token**! Use **BFF + `HttpOnly` cookie**."],
    ["`HttpOnly` cookies completely eliminate XSS risk.", "False — they stop **token theft**, NOT an XSS script calling APIs as the user! Still enforce **strict CSP & sanitization**."],
    ["Let each remote build its own password/MFA re-auth modal.", "False — creates 6 inconsistent security flows! Centralize **step-up MFA in the Shell**."],
    ["Logout only needs to clear the cookie and redirect Tab 1.", "False — **other open tabs & IndexedDB/Query caches** still hold User A's private data! Broadcast logout to wipe all stores."],
    ["Single-flight in JS memory stops multi-tab refresh races.", "False — JS memory is **per tab**! Use **`Web Locks`** + **BFF Redis locking**."]
  ],
  mistakes: [
    "Emitting tokens or private claims inside `window` `CustomEvent`s.",
    "Replaying a sensitive `POST` after step-up MFA *without* an `Idempotency-Key`.",
    "Forgetting CSRF defense (`SameSite`, `Origin` check, custom header) when using cookies.",
    "Leaving User A's TanStack Query / IndexedDB data behind after logout."
  ],
  say: "Across six federated remotes, I keep OAuth tokens strictly out of browser JavaScript using the BFF pattern: the BFF holds access and refresh tokens encrypted server-side and gives the browser only an opaque HttpOnly, Secure, SameSite=Lax session cookie, paired with Origin checks, CSRF protection, and strict CSP because HttpOnly prevents token theft rather than active XSS forging. To stop concurrent 401s across six remotes and multiple tabs from triggering refresh-token rotation reuse detection and logging users out, the Shell coordinates single-flight refresh with an in-memory promise plus Web Locks across tabs — backed by a per-session Redis lock on the BFF. For sensitive actions like payout changes, the API returns 403 STEP_UP_REQUIRED based on auth_time; the Shell opens one central MFA or passkey modal and replays the exact pending request once with the same Idempotency-Key so users never lose form state. Finally, logout revokes the session on the BFF and broadcasts over BroadcastChannel so every remote and tab wipes its private caches immediately.",
  follow: [
    "I also keep a clear rule for untrusted partner remotes: never share your origin or session cookie — isolate them in a sandboxed cross-origin iframe with narrowly scoped backend tokens.",
    ["Why **BFF + Redis lock** beats browser-only refresh locking?", "Browser locks cover same-browser tabs; a **Redis lock per `sessionId`** also handles multi-device or dropped-network races cleanly!"],
    ["What's the difference between **`401`** and **`403 STEP_UP_REQUIRED`**?", "`401` means **not authenticated / session expired** (refresh or login); `403 STEP_UP_REQUIRED` means **logged in fine, just needs fresher MFA** for this sensitive action!"],
    ["What must happen in **every remote** on `BroadcastChannel` `LOGOUT`?", "Cancel in-flight fetches, clear **TanStack Query / Redux / IndexedDB / SW caches**, and navigate to login."],
    ["Why still enforce **RBAC on the server** if Shell passes `rolesHint`?", "Shell props are **UI hints only** — any user can edit JS memory in DevTools!"]
  ],
  check: [
    ["Where do **OAuth access and refresh tokens** live under the **BFF pattern**?", "**Encrypted on the BFF server** (browser holds only an opaque **`HttpOnly; Secure; SameSite`** cookie!)."],
    ["Why combine **in-memory single-flight** with **`Web Locks`**?", "In-memory dedupes **within 1 tab**; **`Web Locks`** dedupes **across multiple open tabs**!"]
  ],
  quiz: [
    ["What happens if 2 tabs concurrently submit the **same rotating refresh token**?", "IdP triggers **reuse detection** and **revokes the entire session** (forced logout)!"],
    ["Who should render the **Step-Up MFA / Passkey dialog** across 6 remotes?", "The **Shell** (centralized single audited flow triggered by `403 STEP_UP_REQUIRED`!)."],
    ["Does `HttpOnly` replace the need for **CSP and XSS sanitization**?", "**No** — stops **token exfiltration**, not active XSS making API calls on the user's behalf!"],
    ["What API tells **all sibling open tabs** to wipe caches immediately on logout?", "**`BroadcastChannel`**."]
  ],
  keys: [
    "**BFF + opaque `HttpOnly; Secure; SameSite=Lax` cookie** — 0 tokens in JS, + CSRF & CSP!",
    "**No refresh-rotation races:** Shell **single-flight + `Web Locks`** + BFF **Redis lock**.",
    "**Step-up MFA:** `403 STEP_UP_REQUIRED` → **central Shell modal** → replay **once w/ `Idempotency-Key`**.",
    "**Logout fan-out:** BFF revoke + **`BroadcastChannel`** wiping **all** remote/tab caches!"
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
