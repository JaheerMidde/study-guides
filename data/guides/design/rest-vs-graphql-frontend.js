registerGuide("rest-vs-graphql-frontend", {
  id: "rest-vs-graphql-frontend",
  track: "design",
  order: 7,
  level: "Easy",
  title: "REST vs GraphQL from the frontend point of view",
  concepts: ["api", "architecture", "caching", "performance"],
  goal: "You will be able to compare **REST** and **GraphQL** honestly from a **frontend engineer's** seat — **over-fetching / under-fetching, HTTP caching (`CDN` / `ETag`), normalized client caches, error handling (`200 OK` with `errors[]`), file uploads, and persisted queries**!",
  expects: "Interviewers love hearing **balanced trade-offs**, not fanboyism! Show why **REST excels at HTTP/CDN caching, simple CRUD, and file uploads**, while **GraphQL excels at flexible typed product screens with nested graphs** (and explain **GraphQL's `POST` caching & `200 OK` error traps**!).",
  ask: [
    "Compare **REST vs GraphQL** from a frontend perspective.",
    "Why is **HTTP/CDN caching** harder with GraphQL, and how do teams solve it?",
    "How do **errors** work differently in GraphQL vs REST?"
  ],
  words: [
    ["REST", "Resource-oriented HTTP API using **URLs** (`/users/42`), **verbs** (`GET`/`POST`/`PATCH`/`DELETE`), and **status codes** (`200`, `404`, `429`)."],
    ["GraphQL", "Single-endpoint (`/graphql`) **typed query language** where the client requests the **exact fields** it wants."],
    ["Over-fetching", "Downloading way more fields than the UI actually renders (common with coarse REST endpoints)."],
    ["Under-fetching (N+1 UI)", "Needing 3–5 sequential REST round trips (`/user`, `/posts`, `/comments`) just to render one screen."],
    ["BFF (Backend for Frontend)", "Dedicated REST/GraphQL server layer tailored to a specific UI (web/mobile) — fixes over/under-fetching even with REST!"],
    ["Persisted Queries (APQ)", "Client sends a **query hash** over **`GET`** instead of a huge `POST` body — restores **CDN caching** & cuts payload size!"],
    ["Normalized cache", "Client stores records once by **`__typename:id`** (Apollo, Relay) so editing a user updates every screen automatically!"],
    ["Partial error (`200 OK`)", "GraphQL often returns HTTP **`200`** with `{ data: {...}, errors: [...] }` — a plain `if (!res.ok)` check **misses** errors!"],
    ["Typed schema & codegen", "GraphQL introspection generates **exact TypeScript types** for every query/mutation (REST needs **OpenAPI** codegen)."],
    ["N+1 (server trap)", "A nested GraphQL query triggering 1 query for 50 posts + **50 queries** for authors unless batched with **DataLoader**."],
    ["Introspection", "GraphQL's built-in schema discovery (usually **disabled** in production for security, used in dev/codegen)."],
    ["GraphQL Fragments", "Reusable field selections owned by UI components (`fragment Avatar on User { url name }`) — Relay's superpower!"]
  ],
  like: [
    "Set menu combos vs ordering exact dishes from a waiter",
    "Neither is always faster — it depends on how varied your diners are!",
    [
      ["REST", "Pre-made combo meals (`GET /combo-3`). Super easy to **pre-box & cache at the counter (CDN)** — sometimes includes fries you didn't eat (**over-fetching**)."],
      ["GraphQL", "Exact custom order slip: *'Burger without pickles, side salad, water.'* One trip, zero extras — harder to **pre-box** ahead of time unless you use **named hashes (Persisted Queries)**!"]
    ]
  ],
  flow: [
    "**REST:** URL = resource → **`GET` caches easily in CDN/browser** → HTTP status = outcome",
    "**GraphQL:** 1 endpoint → **client picks exact fields** → **codegen TS types** automatically",
    "**REST pain:** over/under-fetching → solved with **BFF endpoints** or query params",
    "**GraphQL pain:** `POST` breaks HTTP cache + `200 OK` errors → solved with **APQ (`GET`)** + checking `json.errors`!"
  ],
  who: ["REST (`GET` + CDN)", "GraphQL (exact shape)", "Partial `200` errors", "Persisted Queries", "Normalized cache"],
  read: "Pick **REST** for cacheable public APIs, file uploads, and simple CRUD; pick **GraphQL** for complex nested product screens with multiple clients (web/iOS/Android) — and **never ignore `json.errors`**!",
  explain: [
    "From the frontend, **REST** feels delightfully simple because it speaks **native HTTP**: `GET /products/123` uses browser cache, CDNs, `ETag`, `Cache-Control`, and standard status codes (`404`, `401`, `429`, `500`) out of the box. Its weakness shows up on rich product screens: you either **over-fetch** huge payloads on mobile or **under-fetch** across 4 chained requests (though a **BFF** or sparse fieldsets solves a lot of that!).",
    "**GraphQL** flips control to the client: one request fetches user + recent orders + avatar URL with **zero extra fields** and **generated TypeScript types** straight from the schema. Libraries like **Apollo** and **Relay** even maintain a **normalized cache** (`__typename:id`) so updating one item refreshes every view.",
    "The **catch** is everything REST gave you for free! Most GraphQL calls use `POST /graphql`, which **bypasses HTTP/CDN caching** unless you adopt **Persisted Queries over `GET`**. Errors arrive inside **`200 OK`** payloads (`{ data, errors }`), so `fetch().ok` alone silently swallows failures. File uploads, rate limiting, and query-depth abuse also need extra server discipline."
  ],
  steps: [
    [
      "Check **caching** needs first",
      "Public catalog/blog/docs? **REST `GET` + CDN `Cache-Control` / `ETag`** is dramatically simpler and cheaper to scale.",
      "Default GraphQL **`POST /graphql`** is uncacheable by CDNs without **Persisted Queries (`GET`)**!"
    ],
    [
      "Check **screen shape & client diversity**",
      "Web + iOS + Android each needing different nested slices of the same graph? **GraphQL** eliminates endless BFF permutations.",
      "One web app with 10 clean CRUD screens? **REST + OpenAPI** wins on simplicity."
    ],
    [
      "Handle **GraphQL `200 OK` errors** explicitly",
      "Always inspect **both** `!res.ok` (network/HTTP failure) **and** `Array.isArray(json.errors) && json.errors.length`!",
      "GraphQL supports **partial success** — some fields return valid data while one field returns `null` + an entry in `errors`!"
    ],
    [
      "Pick your **client caching model**",
      "REST / simple GraphQL → **TanStack Query** (document/key cache). Heavy relational graph → **Apollo / Relay** (normalized `__typename:id` cache).",
      "Normalized caches prevent drift across screens — at the cost of extra config (`keyFields`, eviction rules)."
    ],
    [
      "Use **schema codegen** either way",
      "GraphQL → `graphql-codegen`. REST → **OpenAPI (`openapi-typescript`)**.",
      "Catching a renamed backend field at **compile time** beats a production crash every time!"
    ],
    [
      "Keep **uploads & security** pragmatic",
      "Even GraphQL apps usually upload files via **REST presigned S3 URLs** (`PUT`) rather than multipart GraphQL specs.",
      "And disable arbitrary production queries via **allowlisted Persisted Queries** + depth/complexity limits."
    ]
  ],
  detail: {
    gives: "An unbiased, production-grounded decision framework with zero buzzword bias.",
    not: "GraphQL does NOT replace HTTP optimization or stop server N+1 bugs — it moves flexibility to the client and complexity to the server/cache layer."
  },
  tables: [
    {
      at: 2,
      title: "REST vs GraphQL from the frontend seat",
      head: ["Dimension", "REST", "GraphQL"],
      rows: [
        ["**Endpoints**", "Many resource URLs (`/posts/1`)", "Usually 1 endpoint (`/graphql`)"],
        ["**Over/under-fetching**", "Common (mitigate via BFF)", "**Rare** (exact fields requested)"],
        ["**HTTP / CDN caching**", "**Built-in** (`GET`, `ETag`, `Cache-Control`)", "Harder (`POST`) — needs **APQ / `GET`**"],
        ["**Errors**", "HTTP status (`401`, `404`, `500`)", "**`200 OK` + `{ data, errors }`**"],
        ["**TypeScript types**", "Great with **OpenAPI** codegen", "**Built-in** typed schema + codegen"],
        ["**File uploads**", "Native (`multipart` / presigned `PUT`)", "Awkward — usually use REST presigned URL"]
      ],
      note: "Many large companies run **both**: REST/CDN for public/uploads + GraphQL BFF for rich logged-in apps!"
    }
  ],
  more: {
    3: {
      how: "Handle **both** HTTP status errors and GraphQL partial errors cleanly in a tiny `gqlFetch` helper:",
      lang: "js",
      code: "async function gqlFetch(query, variables, fakeResponse) {\n  const res = fakeResponse; // stand-in for await fetch('/graphql', ...)\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  const body = res.json();\n  if (body.errors?.length) {\n    // Partial data may still exist in body.data!\n    return { data: body.data, errors: body.errors };\n  }\n  return { data: body.data, errors: [] };\n}\ngqlFetch('query{me{name}}', {}, { ok: true, status: 200, json: () => ({ data: { me: null }, errors: [{ message: 'Unauth' }] }) })\n  .then(r => console.log('errors:', r.errors.length, 'data:', r.data.me));",
      out: "errors: 1 data: null",
      see: "`res.ok` was `true` (`200`)! Checking only HTTP status would have silently swallowed the error.",
      trade: "Checking `body.errors` adds 3 lines and lets UI render partial data + targeted error states."
    }
  },
  staff: [
    "**Persisted Queries (`GET /graphql?extensions=...hash`)** solve **3 problems at once**: restore **CDN caching**, shrink mobile upload bytes, and **lock down production** to allowlisted queries only!",
    "**Don't blame GraphQL for missing types in REST:** **OpenAPI + `openapi-typescript`** (or tRPC for TS monorepos!) gives REST almost the exact same end-to-end safety.",
    "**Normalized cache footgun:** Apollo/Relay silently merge two objects with the same `id` if you forget a field or mix up `__typename` — always include `id` in selections!",
    "**Hybrid wins in production:** use REST **presigned S3 URLs** for uploads and **CDN-cached `GET`** for static catalog pages even inside a GraphQL org."
  ],
  deeper: {
    titles: [
      "Automatic Persisted Queries (APQ) over `GET` for CDN caching",
      "Normalized cache (`__typename:id`) vs document cache (TanStack Query)",
      "GraphQL partial `200 OK` errors & UI error boundaries",
      "tRPC / OpenAPI / BFF alternatives to GraphQL"
    ],
    next: ["http-caching-etag", "cdn-cache-key", "feed"]
  },
  practice: {
    title: "When to pick which?",
    after: 1,
    points: [
      ["Pick **REST** when", "Public CDN-cached reads, simple CRUD, webhooks, file uploads, small team."],
      ["Pick **GraphQL** when", "Complex nested graph UI, multiple clients (web/mobile), owned shared schema."],
      ["Remember **BFF / tRPC**", "TS monorepo? **tRPC** gives zero-schema type safety. Need edge cache? **REST BFF**."]
    ]
  },
  senior: {
    layers: {
      title: "Frontend API trade-off snapshot",
      head: ["Concern", "REST win", "GraphQL win"],
      rows: [
        ["Edge caching", "Native `GET` + `Cache-Control`", "Needs APQ over `GET`"],
        ["Payload efficiency", "Fine with BFF", "Exact field selection natively"],
        ["Error semantics", "Clean HTTP `4xx`/`5xx`", "Partial data + `errors[]` in `200`"],
        ["Shared UI fragments", "Manual coordination", "**Relay fragments** co-located w/ components"]
      ],
      note: "A GraphQL `POST` error rate of `0%` in HTTP dashboards can hide 100% failed queries inside `200 OK`!"
    },
    groups: [
      [
        "Monitoring blind spot",
        [
          ["`200 OK` GraphQL alerts", "Always emit telemetry from **GraphQL `errors[]`**, not just HTTP `5xx` status codes!"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Network tab → notice `POST /graphql` cannot share browser HTTP cache unless switched to persisted `GET` requests."
    ],
    code: {
      lang: "text",
      src: "# Persisted query via GET restores CDN caching!\nGET /graphql?operationName=Product&extensions={\"persistedQuery\":{\"sha256Hash\":\"abc123\"}}",
      see: "Now CDNs and browsers can cache the response using the query hash in the URL key!"
    },
    add: "Senior engineers weigh **CDN caching vs flexible nested shapes**, flag **`200 OK` GraphQL errors in monitoring**, know **APQ over `GET`**, compare **normalized (`__typename:id`) vs key caches**, and keep **REST presigned URLs for uploads**."
  },
  sources: [
    ["GraphQL Official Docs: Introduction & Caching", "https://graphql.org/learn/"],
    ["Apollo Docs: Persisted Queries", "https://www.apollographql.com/docs/apollo-server/performance/apq"],
    ["MDN: HTTP Request Methods & Caching", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"]
  ],
  code: `// Minimal comparison: 1 REST waterfall vs 1 GraphQL query (with error check!)
async function loadProfileREST(api, userId) {
  const user = await api("/users/" + userId);
  const posts = await api("/users/" + userId + "/posts?limit=5");
  return { name: user.name, titles: posts.map(p => p.title) };
}

async function loadProfileGQL(gql, userId) {
  const res = await gql(
    "query($id:ID!){ user(id:$id){ name posts(limit:5){ title } } }",
    { id: userId }
  );
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return {
    name: res.data.user.name,
    titles: res.data.user.posts.map(p => p.title),
  };
}

// Quick runnable test (parallel stub)
const fakeApi = async url => (url.endsWith("/posts?limit=5") ? [{ title: "Hi" }] : { name: "Ada" });
const fakeGql = async () => ({ data: { user: { name: "Ada", posts: [{ title: "Hi" }] } }, errors: [] });
Promise.all([loadProfileREST(fakeApi, 1), loadProfileGQL(fakeGql, 1)]).then(console.log);`,
  walk: [
    "Naive REST does **2 sequential requests** (`user` then `posts`) unless a BFF endpoint joins them or you run them in parallel with `Promise.all`.",
    "GraphQL gets **exact fields** (`name` + `posts.title`) in **1 round trip**.",
    "Always check **`res.errors?.length`** because GraphQL returns HTTP **`200 OK`** even when a resolver fails!",
    "In production, note that **`GET /users/1`** caches cleanly at the CDN while default `POST /graphql` does not."
  ],
  blocks: {
    main: ["js", "REST vs GraphQL profile fetch"],
    intro: "Check a pure helper showing when GraphQL partial responses still give usable data vs total failure:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Handling GraphQL partial errors",
        src: "function classifyGql({ data, errors = [] }) {\n  if (!errors.length) return 'OK';\n  return data && Object.values(data).some(v => v !== null) ? 'PARTIAL' : 'FAILED';\n}\nconsole.log(classifyGql({ data: { user: { name: 'Ada' }, recs: null }, errors: [{ message: 'timeout' }] }));\nconsole.log(classifyGql({ data: null, errors: [{ message: 'unauth' }] }));",
        out: "PARTIAL\nFAILED",
        notes: [
          "Graceful UIs still show `user.name` when the non-critical `recs` widget fails!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "publicCache", label: "Public CDN-cached reads? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "clients", label: "Different clients (1=single web, 3=web+iOS+Android)", min: 1, max: 3, value: 3 },
      { id: "nesting", label: "Graph nesting depth (1=flat CRUD, 5=deep graph)", min: 1, max: 5, value: 4 }
    ],
    run: v => {
      if (v.publicCache && v.nesting <= 2) return "Strong pick: <b style='color:#4ade80'>REST + CDN `Cache-Control`</b> (fast edge cache, zero query complexity!)";
      if (v.clients >= 2 || v.nesting >= 3) return "Strong pick: <b style='color:#60a5fa'>GraphQL (+ APQ `GET` for caching!)</b> — avoids over/under-fetching across clients!";
      return "Strong pick: <b style='color:#fbbf24'>REST + OpenAPI</b> (or BFF) — simpler ops, native HTTP semantics!";
    }
  },
  exercises: [
    [
      "Why does an HTTP `5xx` alert miss broken GraphQL queries?",
      "What status code does GraphQL return when a resolver throws?",
      "Response body.",
      "GraphQL usually returns HTTP **`200 OK`** with `{ data, errors: [...] }`! You **must** parse and alert on `errors[]`, not HTTP status alone."
    ],
    [
      "How do you make GraphQL cacheable on a CDN like Cloudflare or Fastly?",
      "Why can't CDNs cache `POST /graphql` easily?",
      "Request method + hash.",
      "Use **Automatic Persisted Queries (APQ)** sent as **`GET /graphql?...sha256Hash=...`** — CDNs cache `GET` URLs natively and save upload bytes!"
    ],
    [
      "A team uploads 50 MB videos. Should they push videos through GraphQL?",
      "What's the pragmatic industry pattern?",
      "Direct to storage.",
      "**No!** Request a **presigned S3/GCS URL** (via GraphQL or REST), then **`PUT` the file directly** to object storage!"
    ]
  ],
  myths: [
    ["GraphQL is always faster than REST.", "False — `POST` bypasses CDN caching, and bad server resolvers create huge **N+1** database slowdowns!"],
    ["REST cannot give you TypeScript types.", "False — **OpenAPI (`openapi-typescript`)** generates strict TS types just like GraphQL codegen."],
    ["GraphQL removes the need for error handling because `res.ok` is true.", "False — **errors live inside `200 OK` JSON (`body.errors`)**!"],
    ["You can't cache GraphQL responses on a CDN.", "False — **Persisted Queries over `GET`** restore full CDN caching!"],
    ["You must choose either 100% REST or 100% GraphQL.", "Many top teams use **both**: REST/presigned URLs for uploads & static reads, GraphQL for rich product graphs."]
  ],
  mistakes: [
    "Checking only `if (!res.ok)` when calling a GraphQL API.",
    "Sending huge uncached `POST` GraphQL queries for public homepage data.",
    "Forgetting `id` in GraphQL selections when using a normalized cache (Apollo/Relay).",
    "Over-engineering a tiny 5-endpoint CRUD app with GraphQL."
  ],
  say: "From a frontend perspective, REST wins on simplicity and native HTTP: resource URLs, status codes like 404 or 429, browser and CDN caching via GET and ETag, and straightforward file uploads. Its weak spot is over-fetching or under-fetching on nested screens, which you can mitigate with a BFF or OpenAPI for types. GraphQL wins when multiple clients like web, iOS, and Android need different slices of a rich nested graph: one request returns the exact fields with generated TypeScript types and optional normalized caching by typename and id. The trade-offs are that default POST requests bypass CDN caching unless you add Persisted Queries over GET, and errors come back inside 200 OK payloads under errors[], so checking res.ok alone hides failures. In practice many teams combine both — for example GraphQL for app data plus REST presigned URLs for uploads.",
  follow: [
    "If you're in a full-stack TypeScript monorepo, tRPC offers end-to-end types without maintaining a separate GraphQL schema, while OpenAPI brings strong codegen to plain REST.",
    ["What is the **difference between Apollo/Relay cache and TanStack Query**?", "TanStack Query caches by **query key** (document cache). Apollo/Relay **normalize** entities by `__typename:id` so one mutation updates every query displaying that record automatically."],
    ["How do you prevent **GraphQL `POST` queries from hurting public SEO/TTFB**?", "Switch to **Persisted Queries over `GET`** with CDN `Cache-Control` (or cache HTML via ISR/SSR at the edge!)."],
    ["What is **Relay fragments**' biggest advantage?", "Each component **co-locates the exact fields it needs**, preventing accidental over-fetching and dead fields during refactors."],
    ["Why do teams still use REST for **file uploads**?", "Direct **presigned `PUT` URLs** avoid routing gigabytes through the GraphQL server and keep memory/timeout budgets clean."]
  ],
  check: [
    ["What HTTP status code does GraphQL commonly return **even when a resolver errors**?", "**`200 OK`** (with errors inside the JSON **`errors`** array!)."],
    ["Which technique makes GraphQL queries cacheable on a CDN?", "**Persisted Queries (APQ)** sent over HTTP **`GET`**."]
  ],
  quiz: [
    ["What is **over-fetching**?", "Downloading **more fields** than the UI actually renders."],
    ["What two values identify a record in a **normalized GraphQL cache**?", "**`__typename`** and **`id`**."],
    ["How do teams get **GraphQL-like TypeScript safety** with REST?", "**OpenAPI** schema + codegen (`openapi-typescript`)."],
    ["Best pattern for uploading a 50 MB video in a GraphQL app?", "Fetch a **presigned S3/GCS URL** and **`PUT` directly** to object storage."]
  ],
  keys: [
    "**REST wins:** native **`GET` CDN caching**, clean `4xx`/`5xx` status codes, uploads, simple CRUD.",
    "**GraphQL wins:** exact fields (no over/under-fetch), typed schema + codegen, **multi-client nested graphs**.",
    "**GraphQL traps:** `POST` breaks HTTP cache (**fix: APQ `GET`**) & errors hide in **`200 OK` (`body.errors`)**!",
    "**Pragmatic hybrid:** REST/presigned URLs for uploads & public reads; OpenAPI gives REST strong TS types too."
  ],
  moreKeys: [
    "Always monitor `body.errors` in telemetry — HTTP `5xx` alone misses GraphQL failures.",
    "Include `id` in selections when using Apollo/Relay normalized caches."
  ],
  rule: "Pick REST when HTTP caching and simplicity win; pick GraphQL when nested multi-client graphs justify its cache and error rules.",
  portal: {
    good: [
      "REST: native `GET`/CDN caching & HTTP status codes; GraphQL: exact nested fields + schema codegen.",
      "Watch GraphQL's **`200 OK` `errors[]`** and use **Persisted Queries over `GET`** for edge caching."
    ],
    code: {
      lang: "js",
      tags: ["api", "architecture", "caching"],
      src: "if (!res.ok) throw new Error('HTTP ' + res.status);\nconst { data, errors } = await res.json();\nif (errors?.length) handlePartialErrors(data, errors);"
    }
  }
});
