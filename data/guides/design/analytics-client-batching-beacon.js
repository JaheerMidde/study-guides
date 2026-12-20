registerGuide("analytics-client-batching-beacon", {
  id: "analytics-client-batching-beacon",
  track: "design",
  order: 20,
  level: "Medium",
  title: "Design a lightweight analytics client: batching, delivery on page exit, consent",
  concepts: ["architecture", "performance", "privacy", "reliability"],
  goal: "You will be able to design a **tiny, zero-jank, privacy-safe analytics SDK** — **in-memory event batching (`size` + `timer`), reliable exit flush (`visibilitychange` / `pagehide` + `sendBeacon` / `fetch keepalive`), strict consent gating (NO pre-consent tracking or PII leaks), idempotent `eventId`, and backpressure caps**.",
  expects: "Very common real-world frontend platform design question. Interviewers test **`visibilitychange`/`pagehide` over `unload`**, **`sendBeacon` (`64 KB` cap & no custom headers)** vs **`fetch(..., { keepalive: true })`**, **batching off the hot path**, **consent queue/drop**, **PII scrubbing**, and **event-level deduplication (`eventId`)**.",
  ask: [
    "Design a **lightweight frontend analytics client** (`track(name, props)`).",
    "How do you ensure events aren't lost when the user **closes the tab or switches apps**?",
    "How do you handle **user consent (GDPR)**, **ad blockers**, and **avoiding main-thread jank**?"
  ],
  words: [
    ["Batching", "Collecting events in an array and flushing once **`batchSize` (e.g. 20)** OR **`flushInterval` (e.g. 5s)** hits — saves HTTP & battery."],
    ["`navigator.sendBeacon()`", "Fire-and-forget POST surviving tab close/navigation (**`~64 KB` cap**, **no custom headers**, plain `Blob`/`FormData`/`string`)."],
    ["`fetch(..., { keepalive: true })`", "Modern alternative to `sendBeacon` that **supports custom headers** (`Authorization`) & `POST` JSON — also shares the **`~64 KB` budget**."],
    ["`visibilitychange` / `pagehide`", "Reliable page-exit hooks (`document.visibilityState === 'hidden'`). **Never rely on `unload` or `beforeunload`** (breaks **bfcache** & fails on mobile)."],
    ["`bfcache` (Back/Forward Cache)", "Adding an **`unload`** listener permanently disables instant Back/Forward restoration in browsers."],
    ["Consent gating", "Blocking **all** identifiers, cookies, and outbound network beacons until consent is granted (or using strict cookieless mode)."],
    ["PII scrubbing", "Allowlisting event properties and stripping emails, tokens, passwords, and query secrets **before** queuing."],
    ["Event ID (`eventId`)", "Client UUID per event so backend deduplicates retries cleanly (at-least-once delivery)."],
    ["Bounded queue (backpressure)", "Capping max queued events (e.g. `maxQueue = 200`, dropping oldest) so an offline user doesn't leak unbounded RAM."],
    ["`requestIdleCallback`", "Running non-urgent serialization/compression when the browser is idle so `track()` never hurts **INP**."],
    ["Transport failure handling", "Swallowing ad-blocker/offline errors silently — **analytics must NEVER crash or slow the product UI**."],
    ["Schema versioning", "Sending `{ schemaVersion: 1, eventId, ts, name, props }` so downstream pipelines evolve safely."]
  ],
  like: [
    "Dropping postcards into a mailbag and handing it off at shift end",
    "Never run to the post office after every single click.",
    [
      ["`queue[]` + timer", "Dropping postcards into the bag until **20 cards** collect (or **5 seconds** pass)."],
      ["`visibilitychange` + `sendBeacon`", "Tossing the mailbag through the **night-drop slot** the instant the office door locks — even as you walk out."],
      ["Consent gate", "Never writing anyone's address on a postcard **until they signed the permission slip**."]
    ]
  ],
  flow: [
    "**Call `track(name, props)`:** check **consent gate** (drop if denied) → scrub PII → attach **`eventId` + `ts`** → push to bounded `queue[]`",
    "**Flush trigger #1:** `queue.length >= 20` OR timer hits `5s` (run lazily off hot click path)",
    "**Flush trigger #2 (exit):** **`visibilitychange` (`hidden`)** / **`pagehide`** (NOT `unload`!) → **`sendBeacon`** or **`fetch keepalive`** (`<= 64 KB` chunks)",
    "**Failure / offline:** cap queue (`max 200`), drop oldest if full, **never throw into app UI**, deduplicate server-side by **`eventId`**."
  ],
  who: ["Consent + PII scrub", "Batch (20 / 5s)", "`pagehide` + Beacon", "Cap + dedupe"],
  read: "Make `track()` **tiny, O(1), consent-gated, PII-free, and crash-proof** — batch in memory, flush on **`visibilitychange`/`pagehide`** in `<= 64 KB` chunks, and **never register `unload`**.",
  explain: [
    "Firing a separate `fetch()` on every click wastes connections, hurts mobile battery, and slows user interactions (**INP**). A lightweight analytics client pushes scrubbed events onto an **in-memory bounded array** (`maxQueue = 200` to prevent RAM leaks) and flushes when either **`20` events** accumulate or a **`5s` timer** fires — silently catching every error so an **ad blocker or network drop can never break the app**.",
    "The **#1 classic pitfall is page-exit delivery**: never use `unload` (it fails reliably on mobile Safari AND **breaks the browser's `bfcache`**). Instead listen for **`visibilitychange` (`document.visibilityState === 'hidden'`)** and **`pagehide`**, and flush remaining events using **`navigator.sendBeacon()`** or **`fetch(..., { keepalive: true })`** (use `keepalive` if you need custom headers). Remember both share a **`~64 KB` per-request/total pending cap** — so if a queue grows big, **chunk it** or drop oldest.",
    "Finally, treat **privacy and hygiene as Day-1 requirements**: gate **before** generating IDs or sending beacons (**no pre-consent cookies/network calls** — queue or drop until granted, and wipe on revoke), **allowlist/scrub PII** (emails, tokens, raw URL query params), attach a **`eventId` UUID** for server-side dedupe, and keep the SDK tiny (**< 3 KB gzipped**)."
  ],
  steps: [
    [
      "Gate on **consent *before* creating IDs or sending bytes**",
      "States: `'pending' | 'granted' | 'denied'`. When `'denied'`, `track()` is an instant no-op (and clear any queued items/IDs on revoke).",
      "Meets GDPR/ePrivacy rules cleanly with zero sneaky pre-consent tracking."
    ],
    [
      "Scrub **PII** & attach **`eventId` + client timestamp**",
      "Strip emails/phones/tokens/URL secrets via allowlist; add `eventId = crypto.randomUUID()` + `clientTs` + `schemaVersion`.",
      "Prevents accidental privacy incidents and lets the server **dedupe retried batches** cleanly."
    ],
    [
      "Batch in a **bounded in-memory queue**",
      "Flush at `batchSize = 20` or `interval = 5000ms`. Cap `queue.length <= 200` (dropping oldest on overflow).",
      "Tiny network footprint, zero battery drain, zero unbounded memory leak when offline."
    ],
    [
      "Flush reliably on **`visibilitychange` / `pagehide`** (NOT `unload`!)",
      "Chunk payload below **`60 KB`** (leaving headroom under the `64 KB` limit) and call **`fetch(..., { keepalive: true })`** or **`navigator.sendBeacon()`**.",
      "Survives tab close and preserves instant **Back/Forward Cache (`bfcache`)**."
    ],
    [
      "Keep `track()` **O(1) & completely fault-tolerant**",
      "Never block click handlers with heavy `JSON.stringify`/sync `localStorage`; wrap network flushes in silent `try/catch` (handle ad-blockers cleanly).",
      "Your analytics SDK should **never** cause a console crash, red toast, or slow **INP**."
    ],
    [
      "Add **first-party proxy / sampling** & contract tests",
      "Send via same-origin `/api/e` (cleaner cookies/CORS), optionally sample noisy perf events (`5–10%`), and validate payloads against a schema.",
      "Cuts ingestion bills and keeps dashboard numbers trustworthy."
    ]
  ],
  detail: {
    stepper: {
      at: 4,
      title: "Batching and reliable exit flush",
      boxes: {
        ev: ["track() event", 0, 1],
        gate: ["Consent + PII scrub", 1, 1],
        buf: ["Bounded queue", 2, 1],
        flush: ["sendBeacon / keepalive", 3, 1]
      },
      arrows: [["ev", "gate"], ["gate", "buf"], ["buf", "flush"]],
      frames: [
        {
          caption: "Events hit a consent gate *first* — no tracking fires before consent, and emails/tokens are scrubbed before queuing.",
          on: ["ev", "gate"],
          hide: ["buf", "flush"]
        },
        {
          caption: "Valid events push in `O(1)` into a capped in-memory queue with a unique `eventId` for server deduplication.",
          on: ["gate", "buf"],
          hide: ["flush"]
        },
        {
          caption: "Flush when the batch hits `batchSize` (for example 20) OR the timer fires (5 s) — keeping HTTP quiet on the hot path.",
          on: ["buf", "flush"]
        },
        {
          caption: "On `visibilitychange` (hidden) or `pagehide`, send remaining bytes with `sendBeacon` (≤ 64 KB) or `fetch(..., { keepalive: true })`.",
          on: ["buf", "flush"]
        }
      ]
    },
    gives: "Sub-3 KB, zero-jank, GDPR-clean analytics with near-100% delivery even on tab close.",
    not: "Even with `sendBeacon` + `keepalive`, **ad blockers and abrupt OS kills** mean browser analytics is always *best-effort* — never bill customers or track revenue strictly from client beacons."
  },
  tables: [
    {
      at: 4,
      title: "`sendBeacon` vs `fetch({ keepalive: true })` vs plain `fetch`",
      head: ["API", "Survives tab close?", "Custom headers?", "Size limit", "Best for"],
      rows: [
        ["Plain `fetch`", "**No** (cancelled on unload)", "Yes", "Large", "Normal background flushes"],
        ["**`navigator.sendBeacon()`**", "**Yes**", "**No.**", "`~64 KB`", "Simple exit beacons (no auth header)"],
        ["**`fetch({ keepalive: true })`**", "**Yes**", "**Yes.**", "`~64 KB` (shared)", "Exit flushes **needing custom headers / JSON.**"]
      ],
      note: "Always set `Content-Type: application/json` via `new Blob([body], { type: 'application/json' })` if sending JSON with `sendBeacon` — remember CORS preflight traps cross-origin."
    }
  ],
  more: {
    4: {
      how: "Test this **byte-safe batch chunker** keeping every exit beacon safely under the **64 KB** cap:",
      lang: "js",
      code: "function chunkByBytes(events, maxBytes = 60000) {\n  const chunks = [];\n  let cur = [], size = 2;\n  for (const ev of events) {\n    const b = JSON.stringify(ev).length + 1;\n    if (cur.length && size + b > maxBytes) { chunks.push(cur); cur = []; size = 2; }\n    cur.push(ev); size += b;\n  }\n  if (cur.length) chunks.push(cur);\n  return chunks;\n}\nconsole.log('chunks:', chunkByBytes([{ a: 'x'.repeat(35000) }, { b: 'y'.repeat(35000) }]).length);",
      out: "chunks: 2",
      see: "Two 35 KB batches split cleanly into **2 safe beacons** — instead of silently returning **`false`** from `sendBeacon`!",
      trade: "Remember real UTF-8 chars can be multi-byte — use `new TextEncoder().encode(str).length` for exact byte sizing."
    }
  },
  staff: [
    "**`sendBeacon` returns a boolean (`false` = rejected):** if the payload exceeds 64 KB, `sendBeacon` **doesn't throw — it silently returns `false`**. Check its return value and fall back/chunk.",
    "**Cross-origin `application/json` `Blob` pitfall with `sendBeacon`:** some browsers reject non-simple CORS content types during unload without preflight — send **`text/plain`** or use a **same-origin `/api/e` endpoint**.",
    "**Never trust `clientTs` alone:** a user's laptop clock might be off by 3 hours. Send `clientTs` + server stamps `receivedAt` (plus relative `offsetMs` from `performance.now()`).",
    "**Revenue / billing events belong on the backend:** ad blockers drop 15–30% of browser analytics — track purchases/signups from the **server API**."
  ],
  deeper: {
    titles: [
      "Why `unload` kills **bfcache** (and why `visibilitychange`/`pagehide` win)",
      "`sendBeacon` `64 KB` silent-`false` trap & `TextEncoder` UTF-8 sizing",
      "Same-origin proxy + `eventId` server deduplication",
      "Consent state machine (`pending → granted / denied → revoked`)"
    ],
    next: ["client-feature-flags-no-flicker", "frontend-api-client", "same-origin-cors"]
  },
  practice: {
    title: "Lightweight SDK blueprint",
    after: 1,
    points: [
      ["Tiny & silent", "Consent gate → PII scrub → bounded `queue[]` (`max 200`, never throws)."],
      ["Smart flush", "**20 events / 5s timer** + **`visibilitychange`/`pagehide`** on exit (NO `unload`!)."],
      ["64 KB safe", "Chunk below 60 KB, use **`sendBeacon`** or **`fetch keepalive`**, dedupe by `eventId`."]
    ]
  },
  senior: {
    layers: {
      title: "Analytics client architecture",
      head: ["Concern", "Design", "Prevents"],
      rows: [
        ["Consent", "Gate before IDs/network; wipe on revoke", "GDPR violations"],
        ["Privacy", "Allowlist props + scrub URL queries", "PII leaks in warehouse"],
        ["Hot-path perf", "O(1) push + timer/size batching", "INP jank & request spam"],
        ["Exit delivery", "`visibilitychange`/`pagehide` + `sendBeacon`/`keepalive`", "Lost events + **bfcache preserved.**"],
        ["Safety", "Max queue `200`, `< 60 KB` chunks, silent catch", "RAM leaks & ad-block crashes"]
      ],
      note: "Remember **`sendBeacon()`** returns `false` (no throw) if payload exceeds the 64 KB quota."
    },
    groups: [
      [
        "Non-obvious business rule",
        [
          ["Ad blockers drop 15–30% of client events", "Never build **billing, payouts, or core conversion SLAs** solely on client beacons — emit authoritative events **server-side**."]
        ]
      ]
    ],
    measure: [
      "**Track:** dropped-event count (queue cap / beacon `false`), batch size p95, **SDK gzip size (< 3 KB)**, and server duplicate `eventId` rate."
    ],
    code: {
      lang: "js",
      src: "document.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') flushBeacon();\n});",
      see: "Reliable on desktop **and** mobile — without poisoning **bfcache** like `unload` does!"
    },
    add: "Senior engineers combine **O(1) bounded batching**, **`visibilitychange`/`pagehide` (banning `unload` to save `bfcache`)**, **`sendBeacon` vs `fetch keepalive` (`64 KB` chunking + silent `false` check)**, **strict pre-consent gating + PII allowlisting**, **`eventId` dedupe**, and **server-side tracking for critical revenue**."
  },
  sources: [
    ["MDN: `Navigator.sendBeacon()`", "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon"],
    ["MDN: Page Visibility API (`visibilitychange`)", "https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API"],
    ["web.dev: Back/Forward Cache (`bfcache` — avoid `unload`!)", "https://web.dev/articles/bfcache"]
  ],
  code: `// Tiny, consent-gated, bounded batching analytics client
function createAnalytics({ endpoint, batchSize = 20, maxQueue = 200, send = () => true }) {
  let consent = "denied";
  let queue = [];

  function flush(exit = false) {
    if (consent !== "granted" || !queue.length) return;
    const batch = queue.splice(0, batchSize);
    try {
      send(endpoint, JSON.stringify({ events: batch }), exit);
    } catch {
      // Analytics must NEVER crash the product UI!
    }
  }

  return {
    setConsent(next) {
      consent = next;
      if (next !== "granted") queue = []; // wipe immediately on revoke!
    },
    track(name, props = {}) {
      if (consent !== "granted") return;
      if (queue.length >= maxQueue) queue.shift(); // drop oldest (bounded RAM)
      queue.push({ id: Math.random().toString(36).slice(2), ts: Date.now(), name, props });
      if (queue.length >= batchSize) flush(false);
    },
    flush,
    pending: () => queue.length,
  };
}

const sent = [];
const sdk = createAnalytics({ endpoint: "/api/e", batchSize: 2, send: (_, body) => sent.push(JSON.parse(body).events.length) });
sdk.track("before_consent");
sdk.setConsent("granted");
sdk.track("page_view");
sdk.track("click_cta");
console.log("batches sent:", sent, "pending:", sdk.pending());`,
  walk: [
    "`before_consent` was dropped immediately — **zero queue, zero IDs, zero network calls** until granted.",
    "`setConsent('denied')` wipes any buffered events right away on revoke.",
    "`maxQueue` bounds RAM usage by dropping the oldest event during long offline stretches.",
    "`send(...)` wraps failures silently — in the browser pass `navigator.sendBeacon(url, body)` or `fetch(url, { method: 'POST', body, keepalive: true })` on exit."
  ],
  blocks: {
    main: ["js", "Consent-gated bounded analytics SDK"],
    intro: "Compare the safe **PII scrubbing allowlist** before queuing properties:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Strip sensitive keys before events leave the browser",
        src: "const BLOCKED = new Set(['email', 'password', 'token', 'phone', 'ssn']);\nfunction scrub(props) {\n  return Object.fromEntries(Object.entries(props).filter(([k]) => !BLOCKED.has(k.toLowerCase())));\n}\nconsole.log(scrub({ plan: 'pro', email: 'a@b.com', token: 'secret' }));",
        out: "{ plan: 'pro' }",
        notes: [
          "Prefer a strict **allowlist** per event schema in production so unexpected new PII fields can never sneak in."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "consent", label: "Consent (0=denied, 1=granted)", min: 0, max: 1, value: 1 },
      { id: "queued", label: "Events in queue", min: 1, max: 250, value: 18 },
      { id: "exit", label: "User closing tab? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.consent) return "<b class='is-warn'>CONSENT DENIED:</b> Event dropped immediately — 0 IDs created, 0 bytes sent!";
      const capped = Math.min(200, v.queued);
      const dropped = v.queued > 200 ? ` (${v.queued - 200} oldest dropped to cap RAM!)` : "";
      if (v.exit) return `<b class='is-good'>EXIT FLUSH (visibilitychange/pagehide):</b> Chunks ${capped} events into &lt;=60 KB <code>sendBeacon</code> / <code>keepalive</code> beacons${dropped}!`;
      return capped >= 20 ? `<b class='is-info'>BATCH FLUSH:</b> Threshold hit — posts ${capped} events asynchronously${dropped}!` : `<b class='is-accent'>QUEUED:</b> Holding ${capped}/20 events in memory until timer (5s) or exit!`;
    }
  },
  exercises: [
    [
      "Why shouldn't you attach an `unload` listener to flush analytics?",
      "What modern browser optimization does `unload` permanently disable?",
      "Back/Forward cache.",
      "`unload` **breaks `bfcache`** AND fails reliably on mobile browsers. Use **`visibilitychange` (`hidden`)** / **`pagehide`** instead."
    ],
    [
      "Your `navigator.sendBeacon(url, hugeString)` silently drops events with no exception thrown. Why?",
      "What is the browser size limit and return value?",
      "64 KB limit.",
      "`sendBeacon` caps around **`64 KB`** and **returns `false`** (no error thrown) when exceeded — always **chunk payloads** below ~60 KB."
    ],
    [
      "A company tracks paid subscriptions solely via client analytics beacons. Why are their finance numbers 22% low?",
      "What blocks client beacons?",
      "Ad blockers.",
      "Browser **ad blockers, privacy browsers, and abrupt tab kills** drop 15–30% of beacons. Track **authoritative revenue events server-side**."
    ]
  ],
  myths: [
    ["Use `window.addEventListener('unload', ...)` for exit tracking.", "False — **breaks `bfcache`** and fails on mobile. Use **`visibilitychange` / `pagehide`**."],
    ["`navigator.sendBeacon()` throws an error if the payload is too big.", "False — silently **returns `false`** past ~`64 KB`!"],
    ["`sendBeacon()` supports custom `Authorization` headers.", "False — use **`fetch(..., { keepalive: true })`** when custom headers are needed."],
    ["Collect events first and just ask consent later before reading them.", "False — GDPR forbids storing/sending tracking identifiers **before consent**."],
    ["Client analytics is exact enough for billing or revenue reporting.", "False — ad blockers drop 15–30%; **always emit critical events server-side**."]
  ],
  mistakes: [
    "Sending one HTTP request per button click.",
    "Registering an `unload` handler (kills `bfcache`).",
    "Letting an offline queue grow without a max cap (memory leak).",
    "Forgetting to wipe queued events when consent is revoked."
  ],
  say: "I design a lightweight analytics client as a tiny, O(1), crash-proof wrapper that never throws into product UI. Every track call first checks consent — if denied or revoked, it's an immediate no-op and clears any buffered items so zero pre-consent data leaves the browser. Next it scrubs PII using an allowlist, attaches a unique eventId for server-side deduplication plus clientTs, and pushes into a bounded in-memory queue capped around 200 events. Normal flushes batch by size or timer — for example 20 events or 5 seconds — using plain fetch off the hot path. On tab exit I never use unload because it fails on mobile and disables bfcache; instead I flush on visibilitychange hidden and pagehide, chunking payloads under 60 KB via sendBeacon or fetch keepalive when custom headers are needed, and checking sendBeacon's boolean return value. Finally, since ad blockers drop client events, critical revenue metrics always fire server-side.",
  follow: [
    "For cross-origin beacons remember Blob with application/json can trigger CORS edge cases during unload, so a same-origin proxy endpoint keeps delivery cleaner and avoids preflights.",
    ["When should you pick **`fetch keepalive`** over **`sendBeacon`**?", "When you need **custom HTTP headers** (like `Authorization`), specific methods, or cleaner JSON response handling — both share the ~64 KB exit budget."],
    ["How do you prevent **duplicate events** if a flush retries?", "Attach a client-generated **`eventId` UUID** to every event and deduplicate on the ingestion backend."],
    ["Why cap `queue.length` at e.g. **`200`**?", "Users stuck offline on a plane or behind an aggressive ad blocker won't leak unbounded memory."],
    ["How do you handle **server clock vs client clock skew**?", "Send `clientTs` (and relative `offsetMs`), and always record authoritative **`receivedAt`** on the server."]
  ],
  check: [
    ["Which two events replace **`unload`** so you don't break **`bfcache`**?", "**`visibilitychange`** (`hidden`) and **`pagehide`**."],
    ["What is the approximate payload limit of **`sendBeacon()`** and **`fetch keepalive`**?", "**`~64 KB`** (chunk larger queues below ~60 KB)."]
  ],
  quiz: [
    ["What does `navigator.sendBeacon()` do if the payload exceeds **`64 KB`**?", "Silently **returns `false`** (does NOT throw)."],
    ["Which exit API supports **custom HTTP headers**?", "**`fetch(..., { keepalive: true })`**."],
    ["Should `track()` run before consent is granted?", "**No** — gate before creating IDs, buffering, or sending network calls."],
    ["Where should authoritative **revenue/payment analytics** be emitted?", "**Server-side** (ad blockers drop 15–30% of browser beacons)."]
  ],
  keys: [
    "**Consent first + PII allowlist** — wipe queue on revoke, zero pre-consent tracking.",
    "**Bounded batching** (`20` events / `5s` timer, `maxQueue = 200`, never throws).",
    "**Exit delivery:** **`visibilitychange`/`pagehide`** (ban `unload` to keep **`bfcache`**) + **`<= 60 KB` chunks**.",
    "**`sendBeacon` vs `fetch keepalive`** + **`eventId` dedupe** + server-side billing events."
  ],
  moreKeys: [
    "Use `TextEncoder` for exact UTF-8 byte lengths when chunking beacons.",
    "Check `sendBeacon()`'s boolean return value — it fails silently."
  ],
  rule: "Gate on consent, batch safely, flush on `pagehide` under 60 KB, and never let analytics crash or slow the app.",
  portal: {
    good: [
      "Consent-gated, PII-scrubbed, bounded batching (`20` / `5s`, `maxQueue 200`), silent errors.",
      "Flush on **`visibilitychange`/`pagehide`** (NO `unload`!) via **`sendBeacon` / `fetch keepalive`** in `<= 60 KB` chunks."
    ],
    code: {
      lang: "js",
      tags: ["architecture", "performance", "privacy"],
      src: "document.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') sendBeaconChunked();\n});"
    }
  }
});
