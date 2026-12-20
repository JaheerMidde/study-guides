registerGuide("frontend-api-client", {
  id: "frontend-api-client",
  track: "design",
  order: 15,
  level: "Medium",
  title: "Design a frontend API client: timeouts, retries, errors and idempotency",
  concepts: ["api", "architecture", "reliability", "security"],
  goal: "You will be able to design a **production frontend API client** around `fetch()` — handling **timeouts (`AbortSignal.timeout`), safe retries with backoff + jitter + `Retry-After`, idempotency keys for `POST`, typed normalized errors, single-flight `401` token refresh, and telemetry hooks**.",
  expects: "Top-tier frontend engineering question. Interviewers test **why native `fetch()` does NOT reject on `404`/`500`**, **which methods/statuses are safe to retry**, **`Idempotency-Key` on payments/creates**, **`401` single-flight refresh** (preventing 10 simultaneous refreshes), and **circuit-breaking / `Retry-After` respect**.",
  ask: [
    "Design a **shared frontend API client** on top of `fetch()`.",
    "When should you **retry** a failed request — and when must you **NOT**?",
    "How do you handle **10 parallel requests** all getting **`401 Unauthorized`** at the same time?"
  ],
  words: [
    ["`fetch()` HTTP trap", "`fetch()` only rejects on **network/abort errors** — HTTP `404`, `429`, and `500` resolve with **`res.ok === false`**."],
    ["Timeout (`AbortSignal.timeout`)", "Native fetch has **NO default timeout** (hangs forever). Combine caller signal + timeout via `AbortSignal.any(...)`!"],
    ["Idempotency", "Calling an endpoint **twice** produces the exact same side effect as calling it once (`GET`, `PUT`, `DELETE` — NOT blind `POST`!)."],
    ["`Idempotency-Key` header", "Client UUID sent on `POST` (e.g. checkout/create) so server returns the **first result** instead of charging the card twice."],
    ["Retryable statuses", "**Transient only:** network failures, **`429`**, **`502`**, **`503`**, **`504`** (NEVER `400`, `401`, `403`, `404`, `422`!)."],
    ["`Retry-After` header", "Server telling `429`/`503` clients *exact seconds* to wait before retrying — **always honor it**."],
    ["Exponential backoff + jitter", "Growing waits (`300ms → 600ms → 1200ms`) + randomness so failing clients don't DDoS a recovering backend."],
    ["Single-flight refresh", "Sharing **one in-flight `refreshPromise`** across all concurrent `401` responses so you refresh the token **once**, not 10 times."],
    ["Typed `ApiError`", "Normalized error shape (`{ status, code, message, retryable, requestId }`) so UI never parses random backend JSON shapes."],
    ["`requestId` / Trace header", "Passing `X-Request-Id` / `traceparent` so a user's error screenshot maps straight to the exact server log line."],
    ["`Retry` budget", "Capping total retries (e.g. 2–3 max, or % of traffic) so an outage doesn't multiply load by **10×** (retry storm)."],
    ["Runtime validation (Zod)", "Optional schema check on critical responses so backend shape drift fails loudly near the boundary, not deep inside JSX."]
  ],
  like: [
    "A reliable office assistant handling outgoing mail",
    "Never blindly drop a second rent check in the mailbox just because the phone line clicked.",
    [
      ["Timeout", "Hanging up after **10 seconds** instead of standing silently forever."],
      ["`Idempotency-Key`", "Writing a **unique check #** so even if sent twice, the bank **cashes it once**."],
      ["Single-flight `401` refresh", "Sending **one person** to grab a new lobby badge while 9 coworkers wait by the door."]
    ]
  ],
  flow: [
    "**Build request:** base URL, auth/cookies, JSON headers, **`traceparent` / `requestId`**, **`Idempotency-Key`** (on `POST`!)",
    "**Timeout + Caller Abort:** `AbortSignal.any([callerSignal, AbortSignal.timeout(10000)])`",
    "**Normalize response:** check **`res.ok`** (handle `204 No Content` & non-JSON `502` HTML) → throw typed **`ApiError`**",
    "**On `401`:** await **single-flight `refreshPromise`** → replay **once** (never loop infinitely)",
    "**On transient error (`429`/`502`/`503`/`504`/network):** honor **`Retry-After`** or **backoff + jitter** (ONLY if idempotent or has `Idempotency-Key`!)"
  ],
  who: ["`res.ok` + timeout", "Safe retries", "`Idempotency-Key`", "Single-flight `401`", "Typed `ApiError`"],
  read: "Always **check `res.ok`**, **add a timeout**, **normalize errors**, **retry only safe/idempotent transient failures with jitter + `Retry-After`**, and **deduplicate `401` refreshes into one promise**.",
  explain: [
    "Raw `fetch()` misses 5 production essentials: **(1)** it doesn't throw on `404`/`500` (`res.ok === false`), **(2)** it has **no timeout**, **(3)** calling `res.json()` crashes on `204 No Content` or HTML `502 Bad Gateway` pages, **(4)** it has no retries or jitter, and **(5)** it has no unified error shape or tracing. Wrapping `fetch()` in one tiny **API client** fixes all 5 in ~80 lines of clean TypeScript.",
    "The **#1 safety rule is retry discipline**: retry **only transient failures** (network drop, `429`, `502`, `503`, `504` — *never* `400`, `403`, `404`, `422`!), cap attempts at 2–3, honor **`Retry-After`**, and add **random jitter**. Most importantly: **never blindly retry a `POST`!** Only retry `GET`/`HEAD`/`PUT`/`DELETE` — or a `POST` carrying a stable **`Idempotency-Key` UUID** created once before the retry loop (so a retried payment never charges the customer twice).",
    "Finally, handle **`401 Unauthorized`** with **single-flight refresh**: if a page fires 8 parallel API calls with an expired token, store the *first* refresh promise in a module variable so the other 7 **await the same promise**, retry each original request **at most once**, and redirect to login only if refresh itself fails (and never call refresh on `/auth/refresh` itself — infinite loop)."
  ],
  steps: [
    [
      "Enforce **timeouts + caller cancellation** together",
      "Use `AbortSignal.any([userSignal, AbortSignal.timeout(timeoutMs)])` (avoid leaking timers if you polyfill `setTimeout`!).",
      "Prevents hung spinners while still letting React unmount cancel in-flight requests cleanly."
    ],
    [
      "Parse responses safely & throw a **typed `ApiError`**",
      "Handle `204 No Content` (empty body), parse JSON inside `try/catch` (proxies return HTML on `502`!), include `{ status, code, message, requestId }`.",
      "UI components switch cleanly on `err.code` instead of fragile string checks on raw HTML."
    ],
    [
      "Gate retries on **safety (idempotency) + transient status**",
      "Allow retry iff `(isIdempotentMethod || hasIdempotencyKey)` AND `(networkErr || [429, 502, 503, 504].includes(status))` AND `!callerAborted`.",
      "Prevents **double charges on `POST /payments`** and pointless retries on `400 Bad Request`!"
    ],
    [
      "Respect **`Retry-After`** + **exponential backoff + jitter**",
      "Parse integer seconds or HTTP-date in `Retry-After` (capped at e.g. `10s`); else `min(cap, base * 2 ** i) * (0.5 + rand)`.",
      "Keeps your own frontend from amplifying a backend outage into a **retry storm**."
    ],
    [
      "Deduplicate token refresh (**single-flight `401`**)",
      "Share one module-level `refreshInFlight` promise; clear it in `finally`; skip refresh for `/auth/refresh` & retry **once**.",
      "Stops 10 parallel requests from rotating/invalidating each other's refresh tokens."
    ],
    [
      "Attach observability (**`X-Request-Id` / telemetry**) & skip logging secrets",
      "Log `{ endpoint, status, durationMs, requestId }` (never `Authorization` headers or request body passwords).",
      "Makes debugging user bug reports a 10-second trace lookup."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Resilient API client request lifecycle",
      boxes: {
        call: ["App call + timeout", 0, 1],
        http: ["fetch + AbortSignal", 1, 1],
        ref: ["Single-flight refresh", 2, 0],
        ret: ["Backoff retry (safe)", 2, 2]
      },
      arrows: [["call", "http"], ["http", "ref", "401"], ["http", "ret", "429/5xx"]],
      frames: [
        {
          caption: "Every request gets a hard timeout joined with any caller `AbortSignal` so hung connections never stall the UI.",
          on: ["call", "http"],
          hide: ["ref", "ret"]
        },
        {
          caption: "On `401`, five parallel requests share one single-flight token refresh promise instead of firing five refresh calls.",
          on: ["http", "ref"],
          hide: ["ret"]
        },
        {
          caption: "On `429` or `503`, retry only safe/idempotent methods with jittered exponential backoff and honor `Retry-After`.",
          on: ["http", "ret"],
          hide: ["ref"]
        },
        {
          caption: "Parse error bodies defensively and attach correlation IDs so support can trace failures from UI click to backend log.",
          on: ["call", "http"]
        }
      ]
    },
    gives: "Resilient, debuggable, double-charge-proof network layer shared across every screen and hook.",
    not: "Frontend `Idempotency-Key` only works if the **backend** persists and deduplicates that key."
  },
  tables: [
    {
      at: 3,
      title: "What is safe to retry?",
      head: ["HTTP Status / Method", "Retry?", "Reason"],
      rows: [
        ["**`400` / `401` / `403` / `404` / `422`**", "**Never** (refresh once on `401`)", "Deterministic client/auth error — retrying repeats it"],
        ["**`429` Too Many Requests**", "**Yes** (honor **`Retry-After`**)", "Temporary rate limit"],
        ["**`502` / `503` / `504`**", "**Yes** (if idempotent, max 2–3×)", "Transient gateway/overload blip"],
        ["**`POST` without `Idempotency-Key`**", "**Never.**", "Server may have succeeded before timeout → **duplicate.**"],
        ["**`GET` / `PUT` / `DELETE` / keyed `POST`**", "**Yes** (with jitter)", "Safe to repeat"]
      ],
      note: "Always generate the **`Idempotency-Key`** **once before the retry loop**, never inside the loop."
    }
  ],
  more: {
    3: {
      how: "Test the exact **retry safety predicate** right in Node/Console:",
      lang: "js",
      code: "const RETRY_STATUS = new Set([429, 502, 503, 504]);\nfunction shouldRetry({ method, hasKey, status, aborted, attempt, maxRetries = 2 }) {\n  if (aborted || attempt >= maxRetries) return false;\n  const safeMethod = ['GET', 'HEAD', 'PUT', 'DELETE'].includes(method) || hasKey;\n  return safeMethod && (status === null || RETRY_STATUS.has(status));\n}\nconsole.log('POST no key 503:', shouldRetry({ method: 'POST', hasKey: false, status: 503, aborted: false, attempt: 0 }));\nconsole.log('POST w/ key 503:', shouldRetry({ method: 'POST', hasKey: true, status: 503, aborted: false, attempt: 0 }));\nconsole.log('GET 404:', shouldRetry({ method: 'GET', hasKey: false, status: 404, aborted: false, attempt: 0 }));",
      out: "POST no key 503: false\nPOST w/ key 503: true\nGET 404: false",
      see: "One crisp gate blocks **double-charging `POST`s** and stops pointless **`404` retries**.",
      trade: "Requires backend agreement to honor `Idempotency-Key` on money/create endpoints."
    }
  },
  staff: [
    "**Don't confuse `callerAborted` with `timeout`!** If a React component unmounts and cancels `userSignal`, **never retry**; if `AbortSignal.timeout()` fires, that's a retryable timeout (if safe).",
    "**Don't multiply retries across layers.** If API client retries 3× AND TanStack Query retries 3× AND your CDN/service worker retries 3× → **`3 × 3 × 3 = 27×` load during an outage.** Pick **ONE** layer to own retries.",
    "**Keep `Idempotency-Key` across manual 'Try Again' clicks too:** generate it when the user *opens/submits* the checkout attempt, clearing it only on `2xx` or permanent `4xx`!",
    "**Validate critical responses at the edge:** parsing responses with **Zod** (or TypeScript runtime guards) catches unexpected backend renames cleanly right in the client."
  ],
  deeper: {
    titles: [
      "Single-flight `401` token refresh (concurrent requests)",
      "Preventing layered retry storms (`3 × 3 × 3` multiplier)",
      "Combining `callerSignal` + `AbortSignal.timeout` safely",
      "Cross-tab token refresh coordination (`Web Locks`)"
    ],
    next: ["news-feed-client-data-layer", "url-driven-search-filters", "realtime-polling-sse-ws"]
  },
  practice: {
    title: "API client golden checklist",
    after: 1,
    points: [
      ["Always wrap `fetch`", "Check `res.ok`, handle `204` / non-JSON errors, set a **timeout**."],
      ["Retry **ONE** layer", "Transient + idempotent only + **jitter** + **`Retry-After`** (don't stack with RQ retries)."],
      ["Single-flight `401`", "One shared `refreshPromise`, replay once, clear on `finally`."]
    ]
  },
  senior: {
    layers: {
      title: "Frontend API client pipeline",
      head: ["Stage", "Rule", "Prevents"],
      rows: [
        ["Request", "Base URL, `credentials`, `X-Request-Id`, `Idempotency-Key`", "Lost traces & double `POST`s"],
        ["Signal", "`AbortSignal.any([user, timeout])`", "Hung requests & leaks"],
        ["Parse", "`204` check + safe JSON → typed `ApiError`", "HTML `502` JSON crashes"],
        ["Auth", "Single-flight `401` refresh (skip refresh URL)", "10× parallel refresh storms"],
        ["Retry", "Idempotent + `429/5xx` + `Retry-After` + jitter", "Retry storms & double charges"]
      ],
      note: "Disable TanStack Query auto-retries if your API client already retries — **pick one owner**."
    },
    groups: [
      [
        "Non-obvious bug",
        [
          ["Retrying `POST` after a `504`", "`504 Gateway Timeout` means **the proxy gave up — the server may have finished charging the card.** Only retry with **`Idempotency-Key`**."]
        ]
      ]
    ],
    measure: [
      "**Track:** error rate by **status & endpoint**, **retry success rate**, **p95 latency**, **timeout count**, and **`401` refresh count**."
    ],
    code: {
      lang: "js",
      src: "let refreshing = null;\nasync function refreshOnce(doRefresh) {\n  if (!refreshing) refreshing = doRefresh().finally(() => { refreshing = null; });\n  return refreshing;\n}",
      see: "10 parallel `401`s await **1** refresh request — cleared cleanly in `finally`!"
    },
    add: "Senior engineers catch **`fetch()`'s `res.ok` & missing-timeout gaps**, enforce **idempotent-only retries with `Idempotency-Key`, jitter, and `Retry-After`**, eliminate **layered retry storms**, implement **single-flight `401` refresh**, distinguish **caller abort vs timeout**, and propagate **`X-Request-Id` / trace headers**."
  },
  sources: [
    ["MDN: Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"],
    ["MDN: `AbortSignal.timeout()` & `AbortSignal.any()`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static"],
    ["MDN: `Retry-After` HTTP header", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After"]
  ],
  code: `// Focused single-flight 401 refresh + safe retry helper
class ApiError extends Error {
  constructor(status, message, requestId = null) {
    super(message);
    this.status = status;
    this.requestId = requestId;
  }
}

let refreshPromise = null;
function refreshSingleFlight(runRefresh) {
  if (!refreshPromise) {
    refreshPromise = Promise.resolve().then(runRefresh).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

// Proof: 3 concurrent calls trigger refresh ONLY ONCE
let refreshCount = 0;
const fakeRefresh = async () => { refreshCount++; await Promise.resolve(); return "new-tok"; };
Promise.all([
  refreshSingleFlight(fakeRefresh),
  refreshSingleFlight(fakeRefresh),
  refreshSingleFlight(fakeRefresh),
]).then(toks => console.log("refreshCount:", refreshCount, "tokens:", toks.length));`,
  walk: [
    "`ApiError` gives every consumer consistent `{ status, message, requestId }` instead of ad-hoc strings.",
    "`refreshSingleFlight` stores the **active promise** so 3 (or 30) simultaneous `401`s share **1** network call.",
    "`.finally(() => { refreshPromise = null; })` guarantees the next future expiry starts a fresh refresh.",
    "Remember: never call `refreshSingleFlight` inside the `/auth/refresh` endpoint itself (infinite loop)."
  ],
  blocks: {
    main: ["js", "ApiError + single-flight 401 refresh"],
    intro: "Compare parsing `Retry-After` seconds cleanly with a safe ceiling:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Parse Retry-After header (capped to avoid infinite waits)",
        src: "function parseRetryAfterMs(header, capMs = 10000) {\n  if (!header) return null;\n  const secs = Number(header);\n  if (!Number.isNaN(secs)) return Math.min(capMs, Math.max(0, secs * 1000));\n  const dateMs = Date.parse(header) - Date.now();\n  return Number.isNaN(dateMs) ? null : Math.min(capMs, Math.max(0, dateMs));\n}\nconsole.log('5s:', parseRetryAfterMs('5'));\nconsole.log('capped 60s:', parseRetryAfterMs('60'));",
        out: "5s: 5000\ncapped 60s: 10000",
        notes: [
          "Always cap **`Retry-After`** in interactive browsers so a huge header doesn't freeze a button for 10 minutes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "status", label: "HTTP status (0=net err, 400, 401, 429, 503)", min: 0, max: 503, value: 503 },
      { id: "postNoKey", label: "Unkeyed POST? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const s = v.status >= 500 ? 503 : v.status >= 420 ? 429 : v.status >= 401 ? 401 : v.status >= 300 ? 400 : 0;
      if (s === 400) return "<b class='is-bad'>DO NOT RETRY (400):</b> Deterministic client error — surface <code>ApiError</code> immediately!";
      if (s === 401) return "<b class='is-warn'>SINGLE-FLIGHT REFRESH (401):</b> Refresh token ONCE, replay request ONCE, else redirect to login!";
      if (v.postNoKey) return "<b class='is-bad'>DO NOT RETRY:</b> Unkeyed <code>POST</code> risks <b>double-charging / duplicate records</b>! Add <code>Idempotency-Key</code> first!";
      return `<b class='is-good'>SAFE RETRY (${s || "network"}):</b> Honor <code>Retry-After</code> or exponential backoff + jitter (max 2–3 attempts)!`;
    }
  },
  exercises: [
    [
      "Why does `fetch('/api/missing').catch(handleError)` NOT catch a `404` or `500`?",
      "What promise state does `fetch` return on HTTP `500`?",
      "Fulfilled.",
      "`fetch()` **resolves** on HTTP `4xx`/`5xx` with `res.ok === false`! You must explicitly check `if (!res.ok) throw new ApiError(...)`."
    ],
    [
      "A checkout `POST /orders` hits `504 Gateway Timeout`. Why is retrying without `Idempotency-Key` dangerous?",
      "Did the backend necessarily abort?",
      "Proxy timeout.",
      "The proxy timed out — the backend **may have already charged the card**. Send a stable **`Idempotency-Key` UUID** created *before* the retry loop."
    ],
    [
      "Your API client retries 3× AND TanStack Query retries 3×. How many calls hit the server during a blip?",
      "Multiply them.",
      "Layered retries.",
      "**Up to 16 calls** (`4 × 4` attempts). Always configure retries in **ONE single layer**."
    ]
  ],
  myths: [
    ["`fetch()` rejects on `404` and `500` like `axios`.", "False — `fetch()` **only rejects on network/abort errors**; check `res.ok` yourself."],
    ["`fetch()` times out automatically after 30 seconds.", "False — native `fetch()` has **no default timeout** unless you attach `AbortSignal.timeout()`!"],
    ["It's safe to retry any `5xx` error automatically.", "False — retrying an unkeyed **`POST`** after `504` creates **duplicate orders/charges**."],
    ["Retrying in both your API client and React Query adds extra safety.", "False — creates a **multiplicative retry storm** during outages."],
    ["Calling `res.json()` inside an error handler always works.", "False — `204 No Content` and gateway **`502` HTML pages** throw `SyntaxError`!"]
  ],
  mistakes: [
    "Calling `res.json()` blindly without handling `204` or HTML `502` responses.",
    "Generating a *new* `Idempotency-Key` inside each retry iteration (defeats idempotency).",
    "Retrying `400`, `403`, `404`, or `422` errors.",
    "Skipping single-flight deduplication on `401` token refreshes."
  ],
  say: "I wrap native fetch in one thin API client because raw fetch doesn't reject on 4xx/5xx, has no timeout, and throws if you call res.json() on a 204 or an HTML 502 error page. Every call attaches trace headers like X-Request-Id, combines any caller AbortSignal with AbortSignal.timeout via AbortSignal.any, checks res.ok, and throws a typed ApiError with status, code, message, and requestId. For retries, I enforce strict safety: only retry transient failures — network drops, 429, 502, 503, 504 — never 400 or 404, never caller aborts, and never unkeyed POST requests because a 504 might have already succeeded server-side. For creates or payments I generate a single Idempotency-Key before the retry loop, honor Retry-After capped to a sane limit, add exponential backoff with jitter, and ensure only one layer owns retries. Finally, on 401 I deduplicate concurrent refreshes through one single-flight promise, replay once, and clear it in finally.",
  follow: [
    "I also keep a strict boundary against logging Authorization headers or request body secrets in telemetry, and note that frontend Idempotency-Keys only work when the backend persists and deduplicates them.",
    ["Why generate `Idempotency-Key` **outside** the retry loop?", "Generating a new key per attempt defeats idempotency — the server thinks each retry is a **brand-new order**."],
    ["How do you distinguish **component unmount abort** vs **timeout abort**?", "Keep `userSignal` separate or inspect `signal.reason` — **never retry** when the caller intentionally cancelled."],
    ["What if `/auth/refresh` itself returns **`401`**?", "Skip refresh logic for the refresh endpoint itself (avoid infinite loop), clear session state, and send the user to **login**."],
    ["Why avoid stacking API-client retries with **TanStack Query retries**?", "They multiply (`4 × 4 = 16` calls per user click) and crush a struggling backend."]
  ],
  check: [
    ["Does native `fetch()` reject on HTTP **`500 Internal Server Error`**?", "**NO** — it resolves with **`res.ok === false`**."],
    ["What stops 10 parallel `401` calls from triggering **10 token refreshes**?", "A **single-flight `refreshPromise`** shared across callers (cleared in `finally`)."]
  ],
  quiz: [
    ["Which HTTP status codes are generally **safe to retry** (when idempotent)?", "**`429`, `502`, `503`, `504`** (and network errors) — never `400/403/404/422`!"],
    ["What header prevents a retried **`POST /payments`** from charging twice?", "**`Idempotency-Key`** (generated **once** before retrying)."],
    ["Which standard header should you honor on **`429 Too Many Requests`**?", "**`Retry-After`**."],
    ["Which Web API combines a caller `AbortSignal` with a timeout?", "**`AbortSignal.any([userSignal, AbortSignal.timeout(ms)])`**."]
  ],
  keys: [
    "Wrap `fetch`: **timeout** (`AbortSignal.any`), safe **`204`/non-JSON parse**, check **`res.ok`**, typed **`ApiError`**.",
    "**Retry discipline:** transient (`429/502/503/504`) + **idempotent/keyed ONLY**, **`Retry-After` + jitter**, **1 layer**.",
    "**`Idempotency-Key`** created **before** the retry loop (and kept across retries).",
    "**Single-flight `401` refresh** + `X-Request-Id` tracing (never log secrets)."
  ],
  moreKeys: [
    "Consider Zod runtime validation for mission-critical API payloads.",
    "Distinguish caller unmount cancel vs timeout so you never retry cancelled requests."
  ],
  rule: "Check `res.ok`, always set a timeout, retry only safe transient errors in one layer, and share one `401` refresh promise.",
  portal: {
    good: [
      "Timeout (`AbortSignal.any`), safe `204`/JSON parsing, typed `ApiError`, `X-Request-Id` tracing.",
      "Retry transient + idempotent (or `Idempotency-Key`) only, honor `Retry-After`, single-flight `401` refresh."
    ],
    code: {
      lang: "js",
      tags: ["api", "reliability", "architecture"],
      src: "const signal = AbortSignal.any([userSignal, AbortSignal.timeout(10_000)]);\n// Single-flight: refreshPromise ??= refresh().finally(() => refreshPromise = null);"
    }
  }
});
