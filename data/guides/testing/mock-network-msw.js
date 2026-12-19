registerGuide("mock-network-msw", {
  id: "mock-network-msw",
  track: "testing",
  order: 4,
  level: "Medium",
  title: "Mock the network with MSW instead of mocking fetch",
  concepts: ["testing", "api", "http", "architecture"],
  goal: "You will be able to **intercept real HTTP requests with MSW (Mock Service Worker)** instead of brittle `vi.spyOn(global, 'fetch')` — reusing **one realistic handler set across Vitest, Storybook, Playwright, and local dev**, enforcing **`onUnhandledRequest: 'error'`**, and testing **loading, `401`, `429`, `500`, timeouts, and malformed JSON** effortlessly!",
  expects: "Modern frontend testing favorite! Interviewers check if you explain **why mocking `fetch` / `axios` directly couples tests to your HTTP library** (switching `fetch ↔ axios` breaks 200 tests!), **how MSW intercepts at the network boundary (Service Worker in browser, `setupServer` in Node)**, **per-test overrides via `server.use(...)` + `resetHandlers()`**, and **`onUnhandledRequest: 'error'`**!",
  ask: [
    "Why is **MSW (Mock Service Worker)** better than **`vi.spyOn(global, 'fetch')`** or mocking **`axios`**?",
    "How does **MSW work** in **Node (Vitest/Jest)** vs the **browser (Storybook/dev)**?",
    "How do you override a single handler to test a **`500` error** without leaking into other tests?"
  ],
  words: [
    ["MSW (Mock Service Worker)", "API mocking library intercepting **real outgoing HTTP/GraphQL requests** at the network boundary — app code runs **100% unmodified**!"],
    ["`setupServer()` (Node)", "MSW's Node interceptor used in **Vitest/Jest** (patches Node's `fetch`/`http` cleanly, **no Service Worker** needed!)."],
    ["`setupWorker()` (Browser)", "MSW's browser interceptor registering a real **Service Worker** — lets you reuse mocks in **Storybook, dev mode, and demos**!"],
    ["`http.get` / `HttpResponse`", "MSW v2 declarative request handlers returning real `Response` objects (`HttpResponse.json(...)`, status codes, headers, delays!)."],
    ["`server.use(...)` override", "Temporarily overriding **one endpoint** inside a single test (e.g., force `500` or `429 Retry-After`)!"],
    ["`server.resetHandlers()`", "Called in **`afterEach`** — wipes temporary per-test overrides so Test #1's forced `500` **never leaks** into Test #2!"],
    ["`onUnhandledRequest: 'error'`", "Makes tests **fail loudly** if your UI fires an unexpected/typo'd API call instead of hitting the live internet!"],
    ["Library-agnostic tests", "Swapping `fetch` → `axios` → `TanStack Query` keeps **100% of your MSW tests green** — zero mocked imports!"],
    ["Realistic HTTP edge testing", "Testing real headers (`Retry-After`, `Content-Type`), **`204 No Content`**, **non-JSON `502` HTML**, and **`delay('infinite')`** loading spinners!"],
    ["Handler reuse", "One `handlers.ts` file powers **Vitest**, **Storybook**, **local backend-less dev**, and **Playwright preview**!"],
    ["Mock drift risk", "MSW mocks can still go stale if the backend changes JSON keys — pair with **OpenAPI/Zod contract checks**!"],
    ["Dynamic request assertion", "Inspecting `await request.json()` or query params inside the handler to prove the UI sent the **exact right payload**!"]
  ],
  like: [
    "Rehearsing a phone call using a real phone wired to a training switchboard",
    "Never rip the microphone out of the phone just to pretend someone answered!",
    [
      ["Mocking `fetch` / `axios`", "Replacing the **phone's insides** with cardboard — breaks the moment you buy a new phone (`fetch → axios`)!"],
      ["MSW (`setupServer` / `setupWorker`)", "A **real training switchboard** across the street — your app dials normally, receives real HTTP headers, status codes, & errors!"],
      ["`onUnhandledRequest: 'error'`", "Blocking accidental calls to **real customers** during rehearsal!"]
    ]
  ],
  flow: [
    "**Shared baseline:** `handlers.ts` defines happy-path `GET /api/posts`, `POST /api/login` using **`HttpResponse.json(...)`**",
    "**Lifecycle setup (`setup.ts`):** `beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))` → `afterEach(() => server.resetHandlers())` → `afterAll(() => server.close())`",
    "**Real HTTP executes:** app calls `fetch()` / `axios` / **TanStack Query** / **GraphQL** **100% unmodified** — exercises headers, parsing, retries & timeouts!",
    "**Per-test error override:** `server.use(http.get('/api/posts', () => HttpResponse.json({ err: 'boom' }, { status: 500 })))` → **auto-reset in `afterEach`!**"
  ],
  who: ["Real `Response` flow", "Lib-agnostic", "`server.use` + reset", "`onUnhandled: 'error'`", "Shared w/ Storybook"],
  read: "**Mock at the network boundary with MSW** — your real `fetch`/API client/error parser all execute cleanly, tests **survive refactors**, and **one handler set serves tests + Storybook + dev**!",
  explain: [
    "**What breaks when you write `vi.spyOn(global, 'fetch').mockResolvedValue(...)`?** Three painful things: **(1)** you skip real `Response` parsing, headers, `AbortSignal`, and URL formatting (and often forget `res.ok: false` vs throwing!); **(2)** switching from `fetch` to `axios` or refactoring your API client breaks **hundreds of tests** even though the app still hits `/api/posts`; and **(3)** mocking `useQuery()` skips your entire data-fetching, caching, and error-mapping layer!",
    "**MSW intercepts real HTTP at the boundary:** in **Node (Vitest/Jest)** via `setupServer()` and in **browsers (Storybook / dev / offline demos)** via `setupWorker()` (real Service Worker!). Your app executes its **real `fetch`/API client/React Query code**, hitting real `HttpResponse` objects with real status codes (`401`, `429`, `500`, `204`), headers (`Retry-After`), and JSON/HTML bodies — **and** you can reuse the exact same `handlers.ts` everywhere!",
    "**Three mandatory MSW hygiene rules:** **(1)** Always pass **`{ onUnhandledRequest: 'error' }`** in `server.listen()` so stray/typo'd requests fail loudly instead of leaking to the real internet! **(2)** Call **`server.resetHandlers()`** in `afterEach` so a per-test `500` override never poisons the next test! **(3)** Remember mocks can still **drift** from the real backend — pair MSW handlers with **Zod / OpenAPI TypeScript types** or contract tests!"
  ],
  steps: [
    [
      "Define **happy-path default handlers** in `src/mocks/handlers.ts`",
      "Use MSW v2 **`http.get('/api/users', () => HttpResponse.json([...]))`** (and `graphql.query(...)` for GraphQL!) — reuse across Vitest, Storybook & local dev.",
      "One clean source of mock data keeps tests readable and kills copy-pasted fetch stubs."
    ],
    [
      "Configure **strict server lifecycle** in `vitest.setup.ts`",
      "`beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))`, `afterEach(() => server.resetHandlers())`, `afterAll(() => server.close())`.",
      "Prevents stray real network calls AND prevents per-test override leaks!"
    ],
    [
      "Override **one route per test** with **`server.use(...)`**",
      "Test **`500`**, **`429 Retry-After`**, **`401` refresh**, **`204` empty**, **HTML `502`**, and **`delay('infinite')` loading skeleton** effortlessly!",
      "Your **real API client's error handling & retry logic** gets exercised on every test!"
    ],
    [
      "Assert **outgoing request payloads** cleanly",
      "Capture `const body = await request.json()` (or URL query params) inside the test's handler to verify what the UI actually sent.",
      "Verifies both **request contract** and **rendered response UI** in one crisp integration test!"
    ],
    [
      "Keep **handlers strictly typed** against API schemas",
      "Type `HttpResponse.json<UserDTO>(...)` or generate MSW handlers from **OpenAPI / Zod** so backend field renames fail **compile time**!",
      "Eliminates the #1 weakness of mocking: **silent drift from the real server**."
    ],
    [
      "Know when **MSW vs Playwright `route()`** fits",
      "Vitest/Jest/Storybook → **MSW**. End-to-end Playwright against real backend → keep **real backend** for critical happy paths (use `page.route` / MSW only for flaky external vendors or hard `500` edges!).",
      "Gives realistic full-stack proof where it matters without mocking away real backend bugs."
    ]
  ],
  detail: {
    gives: "Library-agnostic tests, real HTTP/error-client execution, shared dev/Storybook/test mocks, and zero leaked network calls.",
    not: "MSW does **NOT** verify the **real backend** honors that contract — pair with **OpenAPI/Zod types, contract tests, or a few real E2E tests**!"
  },
  tables: [
    {
      at: 1,
      title: "Mocking `fetch` vs mocking `useQuery` vs MSW",
      head: ["Approach", "Tests real API client?", "Survives `fetch → axios`?", "Reusable in Storybook/dev?"],
      rows: [
        ["Mock `useQuery()` / hook", "**No ❌**", "No ❌", "No ❌"],
        ["`vi.spyOn(global, 'fetch')`", "Partially (fakes `res`)", "**No ❌**", "No ❌"],
        ["**MSW (`setupServer` / `Worker`)**", "**Yes ✅** (real headers/parse/retry!)", "**Yes ✅**", "**Yes ✅**"]
      ],
      note: "Your **real error handling, `res.ok` checks, retries, and caching** all get tested for free with MSW!"
    }
  ],
  more: {
    3: {
      how: "Compare testing **non-JSON `502` HTML error** and **`401` single-flight refresh** via MSW v2 handlers:",
      lang: "js",
      code: "// Conceptual MSW v2 override pattern\nconst handlerExamples = [\n  '500 JSON: HttpResponse.json({ error: \"db_down\" }, { status: 500 })',\n  '502 HTML: new HttpResponse(\"<html>Bad Gateway</html>\", { status: 502 })',\n  '429 Rate: HttpResponse.json({}, { status: 429, headers: { \"Retry-After\": \"2\" } })',\n  'Loading:  await delay(\"infinite\")',\n];\nconsole.log('edge cases covered:', handlerExamples.length);",
      out: "edge cases covered: 4",
      see: "Every nasty production network edge becomes a **2-line readable override**!",
      trade: "Remember to call **`server.resetHandlers()`** in `afterEach` so overrides stay strictly inside that one test!"
    }
  },
  staff: [
    "**Don't forget `onUnhandledRequest: 'error'`!** Without it, a typo like `/api/usres` silently hits the internet (or times out randomly in CI) instead of failing cleanly in 1 ms!",
    "**Keep default handlers **minimal & valid** — put weird scenarios (`500`, empty list, 100 items) strictly inside the individual test via `server.use(...)`!** Nobody wants to maintain 40 magic flags inside one global handler file.",
    "**In-memory MSW stateful handlers** (`let items = [...]`) must be **reset in `afterEach`** so Test #1 deleting an item doesn't break Test #2!",
    "**Avoid mocking *your own* backend in ALL Playwright E2E tests:** if 100% of E2E tests are mocked, nothing ever tests the real API contract, CORS headers, or auth cookies!"
  ],
  deeper: {
    titles: [
      "Why **`vi.spyOn(fetch)`** breaks refactors while **MSW** survives them",
      "`setupServer()` (Node) vs `setupWorker()` (Browser / Storybook)",
      "`onUnhandledRequest: 'error'` & `afterEach(() => server.resetHandlers())`",
      "Preventing **MSW mock drift** with OpenAPI / Zod typed responses"
    ],
    next: ["frontend-testing-strategy", "rtl-jest-vitest-behaviour", "contract-tests-visual-regression"]
  },
  practice: {
    title: "MSW golden setup (3 lines)",
    after: 1,
    points: [
      ["Fail on unknown calls", "`server.listen({ onUnhandledRequest: 'error' })`."],
      ["Reset every test", "`afterEach(() => server.resetHandlers())` (zero leak!)."],
      ["Type responses", "Bind handlers to **OpenAPI / Zod DTO types** so mocks can't drift!"]
    ]
  },
  senior: {
    layers: {
      title: "MSW lifecycle & patterns",
      head: ["Hook / API", "Purpose", "Bug prevented"],
      rows: [
        ["`server.listen({ onUnhandledRequest: 'error' })`", "Reject unexpected URLs", "Silent live internet hits & typos"],
        ["`server.use(...)`", "Per-test `500`/`429`/HTML override", "Cluttered global mock files"],
        ["`server.resetHandlers()`", "Reset in `afterEach`", "Test #1 leaking `500` to Test #2"],
        ["`HttpResponse.json<DTO>(...)`", "Typed realistic `Response`", "Mock drift & fake `res.ok` bugs"]
      ],
      note: "Use **MSW v2** syntax (`http.get` + `HttpResponse.json`) — v1 `rest.get` + `ctx.json` is deprecated!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Forgetting `resetHandlers()`", "A single `server.use(http.get('/api/me', () => 500))` stays active for **every later test in that file** — triggering mystery cascade failures!"]
        ]
      ]
    ],
    measure: [
      "**Audit:** verify `setup.ts` uses `onUnhandledRequest: 'error'` + `resetHandlers()`, and check `grep` shows shrinking raw `vi.spyOn(global, 'fetch')` mocks!"
    ],
    code: {
      lang: "js",
      src: "server.use(\n  http.get('/api/posts', () => HttpResponse.json({ message: 'fail' }, { status: 500 }))\n);\n// afterEach(() => server.resetHandlers()) cleans this up automatically!",
      see: "Exercises your **real `fetch`, API client, error parser, and React Query retry logic**!"
    },
    add: "Senior engineers explain **why MSW beats `vi.spyOn(fetch)` / hook mocks**, distinguish **`setupServer()` (Node) vs `setupWorker()` (Browser/Storybook)**, enforce **`onUnhandledRequest: 'error'` + `resetHandlers()`**, test **real HTTP edges (`429 Retry-After`, `502` HTML, `204`, `delay('infinite')`)**, prevent **mock drift via OpenAPI/Zod**, and keep **some E2E unmocked**."
  },
  sources: [
    ["MSW Official Docs: Getting Started (v2 `http` & `HttpResponse`)", "https://mswjs.io/docs/"],
    ["Kent C. Dodds: Stop mocking fetch (use MSW)", "https://kentcdodds.com/blog/stop-mocking-fetch"]
  ],
  code: `// Minimal MSW v2 lifecycle & override pattern (Vitest)
const setupSnippet = \`
// src/test/setup.ts
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from '../mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Inside a test:
server.use(
  http.get('/api/profile', () => HttpResponse.json({ error: 'down' }, { status: 500 }))
);
\`;
console.log("strict + reset:", setupSnippet.includes("onUnhandledRequest: 'error'") && setupSnippet.includes("resetHandlers"));`,
  walk: [
    "`beforeAll` starts the Node interceptor once — **`onUnhandledRequest: 'error'`** catches typo'd URLs instantly!",
    "`afterEach` calls **`server.resetHandlers()`** so per-test `500` overrides never bleed into sibling tests.",
    "`afterAll` calls `server.close()` cleanly so Node doesn't leak listeners or hang.",
    "Export the same `handlers` array into `setupWorker(...handlers)` for **Storybook** and **backend-less local dev**!"
  ],
  blocks: {
    main: ["js", "Strict MSW v2 lifecycle setup"],
    intro: "Compare the **classic `fetch` mock bug** MSW eliminates automatically:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Why naive fetch mocks lie about production bugs",
        src: "vi.spyOn(global, 'fetch').mockResolvedValue({ json: async () => ({ id: 1 }) })\n  -> Forgot `ok: true`, `status: 200`, `headers`, `text()`, `clone()`, `AbortSignal`!\nMSW HttpResponse.json({ id: 1 })\n  -> Real spec-compliant Response object EVERY time!",
        notes: [
          "You stop writing fragile fake `Response` objects and test your **real API client end-to-end**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Mocking style (0=mock useQuery, 1=spyOn fetch, 2=MSW)", min: 0, max: 2, value: 2 },
      { id: "unhandled", label: "MSW onUnhandledRequest='error'? (0=bypass, 1=error)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.mode === 0) return "<b style='color:#f87171'>LOW CONFIDENCE:</b> Skips API client, headers, caching, retries &amp; error parsing completely!";
      if (v.mode === 1) return "<b style='color:#fbbf24'>BRITTLE:</b> Coupled to <code>fetch</code> — breaks on <code>fetch → axios</code> &amp; fakes incomplete Response objects!";
      return v.unhandled
        ? "<b style='color:#4ade80'>GOLD STANDARD MSW:</b> Real HTTP flow, lib-agnostic, catches stray URLs loudly, reusable in Storybook/dev!"
        : "<b style='color:#fbbf24'>WARNING:</b> Without <code>onUnhandledRequest: 'error'</code>, typo'd endpoints silently leak to the real internet!";
    }
  },
  exercises: [
    [
      "Your team migrates from raw `fetch()` to `axios` (or a new API client). Which tests survive?",
      "Compare `vi.spyOn(global, 'fetch')` vs MSW.",
      "Boundary vs library.",
      "**MSW tests stay 100% green** because MSW intercepts at the **network boundary** — `vi.spyOn(fetch)` tests break or silently stop intercepting!"
    ],
    [
      "Test #1 runs `server.use(http.get('/api/me', () => 500))`. Why did Tests #2, #3, and #4 all suddenly fail?",
      "What cleanup hook was missing?",
      "Reset overrides.",
      "Missing **`afterEach(() => server.resetHandlers())`**! Runtime overrides persist until explicitly reset."
    ],
    [
      "Can **MSW alone** catch a backend engineer renaming `user.fullName` → `user.name`?",
      "Who owns the MSW mock file?",
      "Mock drift!",
      "**No!** Hand-maintained mocks still return `fullName`! Pair MSW with **OpenAPI/Zod contract tests** or a few real unmocked E2E checks."
    ]
  ],
  myths: [
    ["MSW needs a Service Worker inside Jest/Vitest (Node).", "False — Node uses **`setupServer()`** (no Service Worker!); **`setupWorker()`** is for browsers/Storybook."],
    ["Mocking `fetch` directly tests the exact same thing as MSW.", "False — couples to `fetch` and routinely fakes incomplete `Response` objects (`ok`, `headers`, `AbortSignal`)."],
    ["MSW guarantees your backend matches your frontend forever.", "False — mocks can **drift**! Pair with **OpenAPI/Zod types & contract tests**."],
    ["Default `onUnhandledRequest: 'warn'` is good enough in CI.", "False — use **`'error'`** so unexpected requests fail loudly instead of leaking to the real internet!"],
    ["Mock 100% of API calls in Playwright E2E tests too.", "False — leave **core happy-path E2E tests wired to real staging APIs** to verify auth, CORS, and real contracts!"]
  ],
  mistakes: [
    "Forgetting `afterEach(() => server.resetHandlers())`.",
    "Not setting `onUnhandledRequest: 'error'` in `server.listen()`.",
    "Using deprecated MSW v1 syntax (`rest.get` + `ctx.json`) in a new v2 repo.",
    "Mutating a shared module-level array inside handlers without resetting between tests."
  ],
  say: "I mock the network with MSW rather than spying on fetch or mocking data hooks directly because MSW intercepts real outgoing requests at the network boundary — using setupServer in Node for Vitest or Jest, and setupWorker with a real Service Worker in the browser for Storybook and backend-less dev. That means my real fetch calls, API client, headers, AbortSignals, retry logic, and TanStack Query caching all execute unmodified, and tests stay green even if we refactor from fetch to axios. I enforce three hygiene rules: start with onUnhandledRequest set to 'error' so typo'd endpoints fail loudly instead of hitting the internet; call server.resetHandlers() in afterEach so per-test server.use() overrides for 500, 429 Retry-After, 502 HTML, or infinite loading delays never leak across tests; and type handlers against OpenAPI or Zod schemas — plus keep core Playwright E2E flows hitting real APIs — so mocks can't silently drift from the backend.",
  follow: [
    "In MSW v2 I stick to http.get and HttpResponse.json rather than deprecated v1 rest/ctx helpers, and when testing stateful endpoints I reset any in-memory arrays in afterEach too.",
    ["Difference between **`setupServer()`** and **`setupWorker()`**?", "**`setupServer()`** runs in **Node** (Vitest/Jest, no SW); **`setupWorker()`** runs in **browsers** (Storybook, local dev, demos via a real Service Worker)."],
    ["How do you test a **loading spinner** reliably with MSW?", "Return **`await delay('infinite')`** (or a controlled Promise) inside a `server.use()` override — zero flaky race timeouts!"],
    ["Why assert **request bodies** inside MSW handlers?", "Lets one test verify both **what JSON/params the UI sent** *and* **how the UI rendered the server's response**."],
    ["What does **`onUnhandledRequest: 'error'`** catch?", "Forgotten handlers, renamed paths (`/api/usres` typo), and unexpected extra background requests!"]
  ],
  check: [
    ["Which MSW option stops **unmocked/typo'd requests** from silently hitting the real internet?", "**`onUnhandledRequest: 'error'`**!"],
    ["What **must** run in `afterEach` so `server.use(...)` overrides don't leak into other tests?", "**`server.resetHandlers()`**!"]
  ],
  quiz: [
    ["Which MSW API runs in **Node (Vitest/Jest)** vs **browsers (Storybook)**?", "**`setupServer()`** (Node) vs **`setupWorker()`** (browser Service Worker)!"],
    ["Why is MSW more refactor-proof than **`vi.spyOn(global, 'fetch')`**?", "Intercepts at the **network boundary** — survives switching `fetch ↔ axios` and tests real `Response` parsing!"],
    ["What prevents **MSW mock handlers** from silently drifting from backend reality?", "**OpenAPI / Zod typed schemas + contract tests** (+ unmocked core E2E)!"],
    ["How do you cleanly simulate a **permanent loading state** in MSW v2?", "Use **`await delay('infinite')`** inside a per-test `server.use()` override!"]
  ],
  keys: [
    "**Network boundary > library mock:** real API client, `res.ok`, headers, retries, and Query cache all run unmodified!",
    "**Reuse 1 handler set:** `setupServer()` (Node) + `setupWorker()` (Storybook / local dev).",
    "**3 hygiene rules:** **`onUnhandledRequest: 'error'`**, **`resetHandlers()`** in `afterEach`, reset stateful mock data.",
    "**Stop mock drift:** type handlers with **OpenAPI / Zod** + keep core E2E hitting **real APIs**!"
  ],
  moreKeys: [
    "MSW v2 uses `http.get` + `HttpResponse.json` (not legacy `rest`/`ctx`).",
    "Test `502` HTML, `429 Retry-After`, `204`, and `delay('infinite')` cleanly!"
  ],
  rule: "Mock the network, not your HTTP client — fail on unhandled requests, reset every test, and type mocks against the real API.",
  portal: {
    good: [
      "MSW intercepts at the **network boundary** (`setupServer` Node, `setupWorker` browser/Storybook) — survives `fetch → axios`!",
      "Always set **`onUnhandledRequest: 'error'`**, **`resetHandlers()`** in `afterEach`, and pair with **OpenAPI/Zod contract checks**."
    ],
    code: {
      lang: "js",
      tags: ["testing", "api", "http"],
      src: "beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));\nafterEach(() => server.resetHandlers());"
    }
  }
});
