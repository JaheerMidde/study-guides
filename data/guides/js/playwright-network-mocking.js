registerGuide("playwright-network-mocking", {
  id: "playwright-network-mocking",
  track: "js",
  order: 31,
  level: "Hard",
  title: "Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits",
  concepts: ["testing", "playwright", "network", "async"],
  goal: "You will be able to mock HTTP traffic reliably in Playwright — mastering **LIFO route ordering** (last registered wins!), bypassing or testing **service workers**, recording and replaying **HAR archives**, calling **`route.fallback()`** cleanly, and writing **race-free `waitForResponse` patterns** where the listener starts *before* the click.",
  expects: "This Hard E2E testing scenario checks whether you know the real failure modes of `page.route()`: why a second mock overrides the first (LIFO), why requests vanish behind a Service Worker, how HAR replay drifts over time, and why awaiting a response *after* clicking causes classic race conditions.",
  ask: [
    "If you register two `page.route('/api/**', ...)` handlers, which one runs first — and how do you chain them?",
    "Why can a Service Worker completely hide network calls from `page.route()`?",
    "How do you wait for a network response without introducing a race condition?",
    "When should you use `page.routeFromHAR()` vs handwritten mocks vs real staging endpoints?"
  ],
  words: [
    ["`page.route(url, handler)`", "Playwright interceptor that captures matching HTTP requests from the browser page before they leave."],
    ["`context.route()`", "Same interceptor attached to the whole browser context — catches requests across popups and new tabs too."],
    ["LIFO ordering", "Last-In, First-Out: Playwright evaluates the **most recently registered** matching route handler **first**!"],
    ["`route.fallback()`", "Hands the request down to the *previous* matching route handler instead of letting it hit the real network."],
    ["`route.continue()`", "Lets the request proceed to the real network (optionally modifying headers, URL or POST body) — skips earlier `page.route` handlers."],
    ["`route.fulfill()`", "Immediately replies with a synthetic status, headers and JSON/body without touching the backend."],
    ["`serviceWorkers: 'block'`", "Context option that prevents a Service Worker from intercepting requests before Playwright sees them (older PW needed `allow` vs `block` care)."],
    ["HAR (HTTP Archive)", "JSON recording of real browser requests and responses that `page.routeFromHAR()` can replay deterministically."],
    ["`update: true` (HAR)", "Playwright flag that refreshes a recorded HAR file from the live backend during controlled maintenance runs."],
    ["Race-free wait", "Creating `const resPromise = page.waitForResponse(...)` **before** `await button.click()` so fast responses are never missed."],
    ["Glob vs RegExp matcher", "Passing `'**/api/users*'` (easy glob) vs `/\\/api\\/users\\/\\d+$/` (precise regex) or a predicate `(url) => ...`."],
    ["Mock drift", "When mocked JSON stays green in CI while the real backend changed a field name or status code in production."]
  ],
  like: [
    "A stack of mailroom sorting rules",
    "Think of each `page.route()` call as taping a new sticky note on **top** of the mailroom desk.",
    [
      ["LIFO order", "When a letter arrives, the clerk reads the **top (newest)** sticky note first!"],
      ["`route.fallback()` vs `route.continue()`", "`fallback()` says *'not mine — read the sticky note underneath'*; `continue()` says *'send it straight to the post office'*!"],
      ["Service Worker", "Like an eager roommate grabbing the mail at the curb *before* it reaches the mailroom desk — unless you block them or mock at context level."],
      ["Race-free `waitForResponse`", "Tell the clerk *'watch for reply #42'* **before** you drop the letter in the chute — not after it might already be back."]
    ]
  ],
  flow: [
    "Register broad fallback routes first, specific overrides last (LIFO)",
    "Chain handlers with `route.fallback()`, never `route.continue()`",
    "Handle Service Workers explicitly (`block` or test SW separately)",
    "Attach `waitForResponse()` **before** the triggering action",
    "Use HAR replay for read-heavy flows; pair with contract checks"
  ],
  who: ["LIFO stack", "`fallback()`", "SW aware", "`Promise.all`", "no mock drift"],
  read: "In Playwright, **newest route wins (LIFO)**, **`route.fallback()` chains**, and **listeners always start before clicks** — remember those three rules and 90% of mocking bugs vanish.",
  explain: [
    "Playwright evaluates matching `page.route()` handlers in **LIFO (reverse registration) order** — the **last** matching handler registered runs **first**. That is *deliberate*: you can register a broad baseline mock in `beforeEach` (`**/api/**`), then override one endpoint inside a single test (`**/api/orders`) cleanly! If the specific handler decides not to handle a request (say, only mocking `POST` and passing `GET`), call **`route.fallback()`** so the earlier baseline handler gets its turn. Calling `route.continue()` skips remaining handlers and goes straight to the network.",
    "A subtle production trap is **Service Workers**: because a Service Worker sits inside the browser between the page and the network, cached or SW-generated responses can bypass naive expectations or behave differently across Playwright versions. Configure `serviceWorkers: 'block'` in tests focused on UI mocking, and keep a dedicated test suite (with SW enabled) to verify offline/caching behaviour explicitly.",
    "Finally, avoid the #1 E2E race condition: never `await page.click()` *then* `await page.waitForResponse()`. If the mocked reply returns in 2 ms, the event fires before `waitForResponse()` even starts listening! Always start both together with `Promise.all([page.waitForResponse(...), page.click(...)])`."
  ],
  steps: [
    [
      "Register baseline routes first, overrides last (LIFO)",
      "Put generic fallback mocks in `test.beforeEach` and test-specific overrides (like a `500` error for one endpoint) inside the individual `test(...)` block.",
      "Because **last registered runs first**, the test-specific mock cleanly overrides the baseline without mutating global state."
    ],
    [
      "Use `route.fallback()` to chain, `route.continue()` to send out",
      "Inside a conditional handler (e.g. `if (req.method() !== 'POST') return route.fallback()`), `fallback()` passes control to the *next* older matching route handler.",
      "By contrast, `route.continue()` jumps past all other registered route handlers and hits the real network (useful only when intentionally modifying headers/body on the way out)."
    ],
    [
      "Unblock or isolate Service Workers",
      "If mocked requests still return cached data or never trigger your handler, check whether a registered Service Worker is intercepting `fetch`.",
      "Use `test.use({ serviceWorkers: 'block' })` for pure UI/mock tests; keep a separate small spec with SW enabled to test real caching/offline logic."
    ],
    [
      "Record & replay with `page.routeFromHAR()` carefully",
      "Use `page.routeFromHAR('tests/hars/checkout.har', { notFound: 'abort' })` to freeze complex read-heavy payloads so tests fail loudly on unexpected requests rather than silently hitting staging.",
      "Pair HAR files with periodic `update` runs or API schema checks so you catch **mock drift** before production does."
    ],
    [
      "Eliminate races with `Promise.all` around `waitForResponse`",
      "Always register `const respPromise = page.waitForResponse(r => ...)` **before** triggering the click/navigation/typing that fires the request.",
      "Awaiting them via `Promise.all` guarantees the listener is attached before the 1 ms mocked response resolves!"
    ],
    [
      "Clean up & prevent leaked requests across tests",
      "Use `notFound: 'abort'` (or a catch-all `**/api/**` returning `501` in `beforeEach`) in isolated UI specs so unmocked calls fail deterministically instead of flaking against staging.",
      "Call `page.unrouteAll({ behavior: 'wait' })` if tearing down mid-test so in-flight handlers never crash after test completion."
    ]
  ],
  detail: {
    gives: "Deterministic, blazing-fast E2E tests that run identically offline on a laptop and across 10 CI shards.",
    not: "100% mocked Playwright tests do **not** verify backend contracts, CORS headers or auth cookies — always keep a thin smoke suite hitting a real environment!"
  },
  tables: [
    {
      at: 2,
      title: "Playwright route actions compared",
      head: ["Method", "What it does", "Runs older `route()` handlers?"],
      rows: [
        ["`route.fulfill(...)`", "Returns synthetic status, headers and body immediately", "No — finishes request"],
        ["`route.fallback(...)`", "Hands request to the next older matching route handler", "**Yes** — chains LIFO stack"],
        ["`route.continue(...)`", "Sends request straight to the real server (can tweak headers/body)", "No — skips older handlers (except if using `route.fallback()` overrides)"],
        ["`route.abort(...)`", "Fails request immediately (e.g. `'failed'`, `'timedout'`)", "No — simulates offline/error"]
      ],
      note: "Playwright also lets you pass `url`, `method`, `headers`, `postData` to `fallback()` so an older handler sees the modified request."
    },
    {
      at: 4,
      title: "Choosing your Playwright test network strategy",
      head: ["Strategy", "Best for", "Main risk"],
      rows: [
        ["`page.route()` inline JSON", "Edge cases: `500`, `429`, slow loading spinners, empty states", "Mock drift from real API schema"],
        ["`page.routeFromHAR()`", "Complex read-heavy pages with 15+ catalog calls", "Stale HARs & sensitive tokens accidentally committed"],
        ["Real staging / ephemeral env", "Thin critical-path smoke tests (login → checkout)", "Slower, data pollution & transient network flakes"]
      ],
      note: "Sanitise cookies, auth tokens and PII before committing any `.har` file to Git!"
    }
  ],
  more: {
    1: {
      how: "Verify LIFO ordering in a tiny synchronous simulation:",
      lang: "js",
      code: "const routes = [];\nroutes.push((req) => 'baseline-200'); // registered first (beforeEach)\nroutes.push((req) => req === 'POST' ? 'override-500' : null); // registered last (test)\nfunction dispatch(req) {\n  for (let i = routes.length - 1; i >= 0; i--) {\n    const res = routes[i](req);\n    if (res !== null) return res;\n  }\n}\nconsole.log('GET ->', dispatch('GET'), '| POST ->', dispatch('POST'));",
      out: "GET -> baseline-200 | POST -> override-500",
      see: "Newest handler (`override-500`) runs first; returning `null` mirrors `route.fallback()`, falling back to `baseline-200`!"
    }
  },
  staff: [
    "Always **scrub secrets & PII from HAR files** (`Authorization`, `Set-Cookie`, session IDs, emails) before committing them to Git — treat HARs like fixtures reviewed in security audits.",
    "Combine **80–90% mocked deterministic UI specs** with **a thin real-backend smoke suite** (or OpenAPI/Zod schema validation of mocks) so you get speed *without* blind mock drift.",
    "In **micro-frontend / multi-tab flows** (OAuth popups, payment redirects), use **`context.route()`** instead of `page.route()` — popups spawn a new `Page` inside the same `BrowserContext`.",
    "When testing **race conditions / out-of-order responses** intentionally, hold two deferred promises inside `page.route()` and resolve the *older* request *after* the newer one!"
  ],
  deeper: {
    titles: [
      "Deterministic out-of-order response testing with deferred routes",
      "Scrubbing auth headers from committed HAR archives",
      "`context.route()` for OAuth popups & iframes",
      "Preventing mock drift with OpenAPI/Zod contracts"
    ],
    next: ["testing-basics", "vitest-async-mocking", "playwright-flaky-e2e"]
  },
  practice: {
    title: "Race-free mocking checklist",
    after: 1,
    points: [
      ["Start `waitForResponse` before clicking", "Always wrap listener + action in `Promise.all([...])`."],
      ["Use `fallback()` to chain", "Never use `continue()` when you meant to defer to `beforeEach`."],
      ["Fail unmocked calls loudly", "Use `notFound: 'abort'` in HAR replay or a strict catch-all."]
    ]
  },
  senior: {
    layers: {
      title: "Playwright mocking architecture",
      head: ["Concern", "Recommended pattern"],
      rows: [
        ["Scope", "`context.route()` for multi-tab/popup flows; `page.route()` for single-page specs"],
        ["Ordering", "Baseline in `beforeEach`, overrides in `test()`, chain via `route.fallback()`"],
        ["Service Workers", "`serviceWorkers: 'block'` for UI mock specs; dedicated SW spec separately"],
        ["Waiting", "`Promise.all([page.waitForResponse(...), action()])` — never click then wait"],
        ["Contract safety", "Validate mock JSON against shared TypeScript/Zod/OpenAPI schemas + thin smoke test"]
      ],
      note: "Playwright warns/errors if you forget `await` on `page.route` setup before `page.goto()` — always `await page.route(...)` first."
    },
    groups: [
      [
        "Controlled out-of-order race test",
        [
          ["Deferred resolution", "Store the `fulfill` resolver per request ID inside `page.route()` so your test proves stale response #1 never overwrites fresh response #2!"]
        ]
      ]
    ],
    measure: [
      "**Audit:** verify zero `waitForResponse` calls appear *after* `click()`, zero uncommitted secrets in `.har` files, and zero unexpected live calls via `notFound: 'abort'`."
    ],
    code: {
      lang: "js",
      src: "const handlers = ['beforeEach-default', 'test-override'];\nconsole.log('Evaluated order:', [...handlers].reverse().join(' -> '));",
      see: "`Evaluated order: test-override -> beforeEach-default` — LIFO lets each test override `beforeEach` cleanly."
    },
    add: "Senior engineers explain **why** Playwright uses LIFO route order, distinguish **`route.fallback()`** from **`route.continue()`**, watch for **Service Workers** intercepting mocks, scrub **HAR files** and validate mocks against real contracts."
  },
  sources: [
    ["Playwright Docs: Mock APIs (`page.route` & `routeFromHAR`)", "https://playwright.dev/docs/mock"],
    ["Playwright Docs: Network & `route.fallback()`", "https://playwright.dev/docs/api/class-route"],
    ["Playwright Docs: Service Workers", "https://playwright.dev/docs/service-workers"]
  ],
  code: `import { test, expect } from '@playwright/test';

test.use({ serviceWorkers: 'block' }); // keep UI mocks predictable

test.beforeEach(async ({ page }) => {
  // 1. Broad baseline route registered FIRST (runs LAST in LIFO order)
  await page.route('**/api/**', (route) =>
    route.fulfill({ status: 501, json: { error: 'Unmocked: ' + route.request().url() } })
  );
  await page.route('**/api/cart', (route) =>
    route.fulfill({ status: 200, json: { items: ['Phone'] } })
  );
});

test('handles 500 on checkout without losing the cart', async ({ page }) => {
  // 2. Test-specific override registered LAST (runs FIRST in LIFO order)
  await page.route('**/api/checkout', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    return route.fulfill({ status: 500, json: { error: 'Payment gateway down' } });
  });

  await page.goto('/checkout');

  // 3. Race-free wait: attach waitForResponse BEFORE clicking!
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/checkout') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Pay now' }).click()
  ]);

  expect(response.status()).toBe(500);
  await expect(page.getByRole('alert')).toContainText('Payment gateway down');
});`,
  walk: [
    "`serviceWorkers: 'block'` guarantees an active Service Worker won't intercept or serve stale cached responses underneath your test.",
    "The broad `**/api/**` returning `501` in `beforeEach` ensures unmocked endpoints fail loudly instead of accidentally hitting staging.",
    "Inside the test, `**/api/checkout` runs *first* (LIFO). Non-`POST` requests call `route.fallback()` to pass down cleanly.",
    "`Promise.all([page.waitForResponse(...), click()])` attaches the listener before the click fires — zero race conditions even on 1 ms mocks!"
  ],
  blocks: {
    main: ["typescript", "LIFO routes, fallback() & race-free wait"],
    intro: "Compare inline `page.route()` with `routeFromHAR` and learn the strict `notFound: 'abort'` option.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "Strict HAR replay (no silent live requests)",
        src: "await page.routeFromHAR('tests/hars/catalog.har', {\n  url: '**/api/**',\n  notFound: 'abort', // fail loudly instead of leaking to staging\n  update: process.env.UPDATE_HAR === '1'\n});",
        notes: [
          "Never run `update: true` in normal CI — run it deliberately when updating fixtures and inspect the Git diff for secrets/tokens!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hasOverride", label: "Test override registered last (1=yes, 0=no)", min: 0, max: 1, value: 1 },
      { id: "usesFallback", label: "Override uses fallback() on GET (1=yes, 0=continue)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const getResult = !v.hasOverride
        ? "baseline <code>beforeEach</code> handler"
        : v.usesFallback
          ? "override inspects -> <code>fallback()</code> -> baseline <code>beforeEach</code> handler"
          : "override inspects -> <code>continue()</code> -> <b>BYPASSES</b> baseline, hits real server!";
      return `LIFO evaluation for <code>GET /api/checkout</code>:<br>${getResult}`;
    }
  },
  exercises: [
    [
      "Predict LIFO handler order",
      "`beforeEach` registers `**/api/**` returning `{ ok: true }`. A test registers `**/api/profile` returning `500`. Which runs when `/api/profile` is fetched?",
      "Newest registered wins.",
      "The `500` override runs first (LIFO). `beforeEach` only runs if the override calls `route.fallback()`."
    ],
    [
      "Fix a flaky `waitForResponse`",
      "Rewrite: `await page.getByText('Save').click(); const res = await page.waitForResponse('/api/save');`",
      "Listener must start first.",
      "`const [res] = await Promise.all([page.waitForResponse('/api/save'), page.getByText('Save').click()]);`"
    ],
    [
      "`fallback()` vs `continue()`",
      "When does `route.continue()` create a nasty surprise in Playwright tests?",
      "What does it skip?",
      "It skips all earlier `page.route()` handlers (like your `beforeEach` mocks) and sends the request straight to the real network!"
    ]
  ],
  myths: [
    ["Playwright runs `page.route()` handlers in the order they were registered (FIFO).", "Playwright runs them **LIFO (newest first)** so individual tests can override `beforeEach`."],
    ["`route.continue()` falls back to earlier `page.route()` mocks.", "`continue()` skips older mocks and goes to the network; **`route.fallback()`** chains mocks."],
    ["`await click(); await waitForResponse()` is safe because network calls take >50 ms.", "Mocked responses resolve in <2 ms — always start `waitForResponse` **before** clicking."],
    ["`page.route()` automatically catches popup window requests.", "Use **`context.route()`** to intercept requests across new tabs and popups."],
    ["HAR files are always safe to commit straight from Chrome DevTools.", "They often contain cookies, Bearer tokens and PII — always scrub them before committing!"]
  ],
  mistakes: [
    "Registering the catch-all `**/api/**` *after* specific mocks inside a test (it overrides them!).",
    "Calling `route.continue()` instead of `route.fallback()` inside conditional overrides.",
    "Forgetting `Promise.all` around `waitForResponse` + triggering action.",
    "Forgetting to check for Service Workers or committing unredacted HAR auth tokens."
  ],
  say: "Three rules make Playwright network mocking reliable. First, Playwright evaluates matching routes in LIFO order — the last registered handler runs first — so I put baseline mocks in beforeEach and overrides inside each test, chaining conditionally with route.fallback() instead of route.continue(). Second, I handle Service Workers explicitly with serviceWorkers set to block for pure UI mock tests, and use context.route() when popups or multiple tabs are involved. Third, I avoid race conditions by starting waitForResponse before clicking via Promise.all, and when using HAR replay I set notFound to abort and scrub any auth tokens before committing.",
  follow: [
    "To test out-of-order race conditions like stale search replies, I hold deferred fulfill promises inside page.route() and resolve the older request after the newer one, verifying the UI ignores stale data.",
    ["Difference between `route.fallback()` and `route.continue()`?", "`fallback()` passes control down to the next older matching route handler; `continue()` skips remaining handlers and hits the real network."],
    ["Why do mocks sometimes never trigger on a PWA?", "An active Service Worker can intercept `fetch` requests — set `serviceWorkers: 'block'` for UI mock specs."],
    ["How do you prevent mock drift?", "Validate mock payloads against shared Zod/TypeScript/OpenAPI schemas and keep a thin real-backend smoke suite."],
    ["Why prefer `context.route()` for OAuth/payment flows?", "Popups open a new `Page` inside the same `BrowserContext`, which `page.route()` alone does not intercept."]
  ],
  check: [
    ["In what order does Playwright run matching `page.route()` handlers?", "LIFO — newest (last registered) runs first."],
    ["Which method hands a request down to the previous route handler?", "`route.fallback()`."]
  ],
  quiz: [
    ["What happens if you `await click()` before calling `page.waitForResponse()`?", "Race condition — a fast/mocked response can arrive before the listener attaches, hanging until timeout."],
    ["Which route method intercepts popups and new tabs too?", "`context.route()`."],
    ["What HAR option stops unrecorded requests from hitting the live server?", "`notFound: 'abort'`."],
    ["What should you always do before committing a `.har` file to Git?", "Scrub secrets, `Authorization` headers, cookies and PII."]
  ],
  keys: [
    "Playwright runs matching routes **LIFO** — register baselines first, overrides last.",
    "Use **`route.fallback()`** to chain handlers; `route.continue()` skips straight to the network.",
    "Wrap **`waitForResponse()` + action** inside `Promise.all` to eliminate race conditions.",
    "Block Service Workers in UI mock specs, use `context.route()` for popups, and scrub HAR secrets."
  ],
  moreKeys: [
    "Pair deterministic mocks with a thin real-backend smoke suite to catch mock drift.",
    "Use a strict catch-all (`501`) or `notFound: 'abort'` so unmocked requests fail loudly."
  ],
  rule: "Newest route wins (LIFO), `fallback()` chains, and `waitForResponse` always starts before the click.",
  portal: {
    good: [
      "Routes evaluate **LIFO**; chain handlers with `route.fallback()`, never `route.continue()`.",
      "Wrap `waitForResponse()` + `click()` in `Promise.all`, block SW for UI mocks, and scrub HAR files."
    ],
    code: {
      lang: "typescript",
      tags: ["testing", "playwright", "network", "async"],
      src: "const [res] = await Promise.all([\n  page.waitForResponse('**/api/save'),\n  page.getByRole('button', { name: 'Save' }).click()\n]);"
    }
  }
});
