registerGuide("design-chat-app", {
  id: "design-chat-app",
  track: "method",
  order: 3,
  level: "Hard",
  title: "Design a chat application: ordering, delivery state and offline",
  concepts: ["system-design", "realtime", "offline", "data-structures"],
  goal: "You will be able to **architect a WhatsApp/Slack-grade real-time chat system** focusing on the **3 hardest distributed-UI problems** — **canonical message ordering** (never trust client clocks — server sequence IDs!), **exact delivery state machine** (`sending → sent → delivered → read | failed` + idempotent retries!), and **offline resilience** (IndexedDB local store, persistent outbox queue, reconnect gap sync, and WebSocket heartbeat/backoff)!",
  expects: "Top-tier Hard frontend system design question. Candidates who only draw `<ChatBox />` + `WebSocket` fail fast — interviewers specifically probe **what happens when clocks disagree, Wi-Fi drops mid-send, packets arrive out of order or duplicated, and a laptop wakes up 2 hours later missing 140 messages!**",
  ask: [
    "Why **can't** you trust `Date.now()` from senders' phones to order messages in a group chat?",
    "Walk through the **monotonic delivery state machine** (`sending → sent → delivered → read | failed`) — what prevents a late `delivered` event from overwriting `read`?",
    "Design **offline send + reconnect gap sync** so **zero messages are lost or duplicated**.",
    "Choose your **real-time transport** (WebSocket vs SSE vs Long Polling) and justify it."
  ],
  words: [
    ["Server-assigned sequence (`seq` / Snowflake)", "Monotonic ID assigned **by the authoritative server** per conversation — guarantees **every participant sees the exact same order** regardless of skewed phone clocks!"],
    ["Clock skew", "Phone A thinks it's `12:00:05`, Phone B thinks it's `11:58:10` — sorting by client `createdAt` scrambles conversations completely!"],
    ["Delivery state machine", "Strictly **forward-only** rank: `sending (0) → sent (1) → delivered (2) → read (3)` (plus `failed` side state!). Never regress `read → delivered`!"],
    ["Watermark / read receipt", "Storing **one `lastReadSeq` pointer per `(user, conversation)`** instead of a row per message — cuts read-receipt storage & fan-out by **1,000×**!"],
    ["`clientMessageId` (idempotency)", "UUID generated once before first send — server enforces **`UNIQUE (senderId, clientMessageId)`** so offline retries **never double-post**!"],
    ["Persistent outbox queue", "Storing unsent/failed messages inside **IndexedDB** (survives tab refresh & browser close!) and draining them in FIFO order on reconnect."],
    ["Reconnect gap sync", "On WebSocket reconnect (or tab wake), sending `GET /conversations/:id/messages?afterSeq=<lastLocalSeq>` to backfill every missed message!"],
    ["WebSocket vs SSE", "**WebSocket**: full-duplex low-latency (great for chat + typing + presence + acks). **SSE**: simpler one-way HTTP/2 (needs separate `POST`s for sends)."],
    ["Heartbeat (`ping/pong`)", "Periodic keep-alive detecting **'zombie' half-open TCP connections** (laptop Wi-Fi switch!) before messages silently vanish."],
    ["Normalized conversation store", "`messagesById`, `convOrderIds[convId]` (sorted by `seq`), `outboxIds`, `lastReadSeqByUser` — fast updates & zero duplicate bubbles."],
    ["Ephemeral vs durable events", "**Durable** (messages, edits, deletes) persist in DB + `seq`. **Ephemeral** (typing indicator, online presence) have short TTL & never hit DB!"],
    ["Multi-tab sync (`BroadcastChannel`)", "Optional optimization sharing **one WebSocket** across 5 open browser tabs (`SharedWorker`/leader election) or syncing sends/unread badges cleanly."]
  ],
  like: [
    "Sending tracked postcards through one central post office",
    "This makes ordering, delivery ticks, AND offline queues crystal clear!",
    [
      ["Why phone clocks fail", "Two friends with wrong wristwatches write different times on their envelopes — the **post-office date-stamp machine (`server seq`)** sets the one true order!"],
      ["Delivery state machine", "A stamp only moves **forward**: *In mailbox (`sending`) → Postmarked (`sent`) → Dropped off (`delivered`) → Opened (`read`)*. A late postal slip saying *'delivered'* never un-reads it!"],
      ["Offline outbox (IndexedDB)", "Putting letters in your **backpack pouch** inside the subway — sending them safely once you step back outside (with the **same tracking ID** so none get mailed twice!)."]
    ]
  ],
  flow: [
    "**User sends** -> generate **`clientMessageId`** -> save in **IndexedDB outbox** (`sending`) -> render optimistically!",
    "**Transmit** (WS or `POST` w/ `clientMessageId`) -> server assigns **monotonic `seq`**, enforces unique dedup, sends **ACK** -> state **`sent`**",
    "Recipient receives -> emits **`delivered` watermark (`seq`)**; opens chat -> emits **`read` watermark (`seq`)** (forward-only!)",
    "**Offline / WS drop:** heartbeat detects zombie socket -> **backoff+jitter reconnect** -> **gap sync (`?afterSeq=`)** -> drain **outbox**!",
    "**Render:** virtualised list + **`isNearBottom`** auto-scroll + **`useLayoutEffect`** prepend anchor!"
  ],
  who: ["server `seq` order", "forward-only ticks", "IndexedDB outbox", "`afterSeq` gap sync", "read watermark"],
  read: "Order **strictly by server `seq`**, keep delivery state **forward-only** using **watermarks (`lastReadSeq`)**, persist offline sends in **IndexedDB outbox** with **`clientMessageId` idempotency**, and **gap-sync (`afterSeq`) on reconnect**!",
  explain: [
    "Scope first: e.g. **1:1 and small-to-medium group chats (up to 500 members), text + basic attachments, multi-device sync, offline reading + queued sending, delivery/read receipts, typing indicators — OUT: voice/video calls, E2EE key exchange deep dive, huge 100k-member channels**. Estimate scale (`50M DAU`, bursts during reconnect!).",
    "**Ordering (never trust client clocks!):** Phones have skewed clocks. The **server** assigns a **per-conversation monotonic `seq`** (e.g. `101, 102, 103` — or time-sortable Snowflake/ULID). While a message is still `sending` offline, render it optimistically at the bottom with a local queue order; once ACKed with server `seq`, **reconcile in place by `clientMessageId`** and sort by `seq`! ( Bonus: `seq` makes **gap detection** trivial — if you hold `101` and receive `105`, you **instantly know `102–104` are missing!**)",
    "**Delivery state & watermarks:** Enforce a **strictly monotonic state rank** (`sending < sent < delivered < read`) so an out-of-order `delivered` packet **never** flips a blue `read` checkmark back to grey! For group chats, store **watermarks (`lastDeliveredSeq`, `lastReadSeq`) per user** rather than `N × M` per-message receipt rows. **Offline & reconnect:** persist messages + an **outbox queue** inside **IndexedDB** (survives refresh!), detect zombie sockets via **heartbeat `ping/pong`**, reconnect with **exponential backoff + full jitter**, then **gap-sync (`?afterSeq=lastLocalSeq`)** and drain the outbox idempotently!"
  ],
  steps: [
    [
      "Clarify scope, group size & real-time transport",
      "Pick **WebSocket** for bidirectional chat (messages, ACKs, typing, presence, receipts) with HTTPS fallback / `POST` for durable sends + **file uploads directly to object storage (presigned URLs)** — never push 20 MB videos over a WebSocket!",
      "Group size and file sending change the design more than anything else, so ask before you draw."
    ],
    [
      "Design canonical ordering (`server seq`, NOT client clock)",
      "Every durable message gets `{ id, clientMessageId, convId, seq, senderId, body, createdAt }`. Server increments **`seq` atomically per conversation**. Client sorts strictly by `seq` (detecting any missing gaps immediately when `incoming.seq > lastSeq + 1`!).",
      "Clocks on phones are often wrong. One number from the server gives everyone the same order."
    ],
    [
      "Build the forward-only delivery state machine + watermarks",
      "Rank: `sending (0) → sent (1) → delivered (2) → read (3)` (side state: `failed`, retryable with **same `clientMessageId`**!). Merge incoming status only if `RANK[next] > RANK[current]` — **impossible to regress `read → delivered`!**",
      "Track **`lastReadSeq`** per `(userId, convId)` (watermark) so marking 200 unread messages read is **1 tiny update**, not 200 DB writes!"
    ],
    [
      "Design Offline Storage (IndexedDB) + Persistent Outbox",
      "Cache recent messages per conversation in **IndexedDB** (instant offline launch!). Store unsent outgoing messages in an **`outbox` object store** (survives browser close/tab crash!). When `online` / WS opens, drain outbox in FIFO order with **`UNIQUE (senderId, clientMessageId)`** dedup on the server!",
      "People write in trains and lifts. A message must survive until the network is back."
    ],
    [
      "Handle Reconnects, Zombie Sockets & Gap Sync",
      "Run **heartbeat `ping/pong`** (e.g. 25 s) — drop & reconnect dead half-open sockets! Reconnect using **exponential backoff + full jitter** (so 1M users don't DDoS chat servers after an outage!). Once connected, send **`lastSyncedSeq`** and fetch missing deltas (`afterSeq`), reconciling any duplicates by `id` / `clientMessageId`.",
      "A connection can look open and still be dead, and after a break you must find what was missed."
    ],
    [
      "Close with UI Perf, Multi-Tab, Security & Metrics",
      "UI: virtualised list + **`isNearBottom`** + **`useLayoutEffect`** prepend anchor + colocated composer (IME-safe!). Security: **escape all message bodies** (zero raw HTML XSS!), validate attachment types, sanitize URLs. Multi-tab: `BroadcastChannel` / `SharedWorker` to share 1 WS + sync unread counts. Metrics: send-to-ACK p95, reconnect time, outbox failure rate, duplicate/gap count.",
      "It shows that you think about the running product and not only about sending messages."
    ]
  ],
  detail: {
    gives: "Zero lost messages, zero duplicate bubbles, identical order on every device, forward-only delivery ticks, and seamless offline-to-online recovery.",
    not: "WebSockets alone do **not** guarantee delivery — you still need **server ACKs, idempotent `clientMessageId`, IndexedDB outbox, heartbeats, and `afterSeq` gap sync**!"
  },
  tables: [
    {
      at: 3,
      title: "Durable events vs Ephemeral events",
      head: ["Event", "Persisted in DB?", "Gets `seq`?", "Failure behavior"],
      rows: [
        ["Message send / edit / delete", "**Yes**", "**Yes**", "Retry from IndexedDB outbox (idempotent!)"],
        ["Delivered / Read watermark", "**Yes** (latest `seq`)", "Monotonic max", "Coalesce & retry latest watermark"],
        ["**Typing indicator**", "**No** (RAM/Redis)", "No", "Drop silently (TTL ~3–5 s!)"],
        ["**Online presence**", "**No** (heartbeat TTL)", "No", "Expire automatically on missed ping"]
      ],
      note: "Keeping ephemeral events **out of Postgres/DB** prevents 90% of unnecessary write traffic in busy group chats!"
    }
  ],
  more: {
    3: {
      how: "Verify our **forward-only delivery state reducer** never regresses `read` back to `delivered` or `sent`:",
      lang: "js",
      code: "const RANK = { sending: 0, sent: 1, delivered: 2, read: 3 };\nfunction advanceStatus(current, incoming) {\n  if (incoming === 'failed') return RANK[current] === 0 ? 'failed' : current;\n  if (current === 'failed') return incoming;\n  return RANK[incoming] > RANK[current] ? incoming : current;\n}\nconsole.log('read + late delivered:', advanceStatus('read', 'delivered'));\nconsole.log('sent + late failed:', advanceStatus('sent', 'failed'));\nconsole.log('sending + sent:', advanceStatus('sending', 'sent'));\nconsole.log('failed + retry sent:', advanceStatus('failed', 'sent'));",
      out: "read + late delivered: read\nsent + late failed: sent\nsending + sent: sent\nfailed + retry sent: sent",
      see: "Late out-of-order ACKs or `delivered` events can **never** regress a message's tick state!"
    }
  },
  staff: [
    "**`navigator.onLine` lies!** It only tells you whether a network adapter exists (not whether internet/chat server works!). Always drive online/offline state from **actual WebSocket heartbeat + fetch ACK outcomes**!",
    "**Don't send large files/images through the WebSocket!** Upload via **HTTP presigned URL directly to S3/CDN**, show upload progress bar, then send the tiny JSON message containing the resulting `mediaId`!",
    "**Thundering herd on server deploy:** when a chat node restarts dropping 50,000 WebSockets, **full-jitter exponential backoff** prevents all 50k clients from slamming the replacement node at the exact same millisecond!",
    "**Group chat read receipts:** for huge groups (> 50–100 members), show aggregate counts/watermarks or disable individual *'seen by 480 people'* broadcasts to prevent `O(N²)` fan-out storms!"
  ],
  deeper: {
    titles: [
      "Why `navigator.onLine` is unreliable (use heartbeats + ACKs!)",
      "Handling missing sequence gaps (`incoming.seq > lastSeq + 1`)",
      "Uploading media via presigned URLs (never over WebSocket!)",
      "Sharing one WebSocket across tabs with `SharedWorker` + `BroadcastChannel`"
    ],
    next: ["chat-ui-autoscroll-optimistic", "design-method", "retry-backoff-jitter"]
  },
  practice: {
    title: "3 hardest chat invariants to state upfront",
    after: 1,
    points: [
      ["Ordering", "Sort strictly by **server-assigned `seq`** (never phone `Date.now()`!)."],
      ["Delivery state", "Forward-only rank (`sending < sent < delivered < read`) + **`lastReadSeq` watermarks**."],
      ["Offline & reconnect", "**IndexedDB outbox** + **`clientMessageId` idempotency** + **`afterSeq` gap sync**."]
    ]
  },
  senior: {
    layers: {
      title: "Real-time Chat architecture summary",
      head: ["Concern", "Design decision"],
      rows: [
        ["Transport", "WebSocket (duplex + heartbeat `ping/pong`) + presigned HTTP for media"],
        ["Ordering", "Per-conversation monotonic **server `seq`** (detects gaps immediately!)"],
        ["Idempotency", "`clientMessageId` UUID (`UNIQUE (senderId, clientMessageId)`)"],
        ["Delivery state", "Forward-only rank + **per-user `lastReadSeq` watermark**"],
        ["Offline & sync", "**IndexedDB outbox** + jittered reconnect + **`?afterSeq=` gap sync**"],
        ["UI & Scale", "Virtualised list, `isNearBottom`, `useLayoutEffect` prepend, ephemeral typing TTL"]
      ],
      note: "Remind interviewers: **never trust `navigator.onLine`** — confirm connectivity via real heartbeats & ACKs!"
    },
    groups: [
      [
        "Non-obvious group-chat trap",
        [
          ["Per-message read receipt fan-out", "100-member group × 100 messages = 10,000 events! Use **`lastReadSeq` watermarks** (1 number per user per chat!)."]
        ]
      ]
    ],
    measure: [
      "**KPIs:** send-to-server-ACK p95, gap-sync frequency, reconnect time, outbox stuck count, duplicate/missing msg rate (`0`!)."
    ],
    code: {
      lang: "js",
      src: "const hasGap = (lastSeq, incomingSeq) => incomingSeq > lastSeq + 1;\nconsole.log('101->102:', hasGap(101, 102), '| 101->105 (GAP!):', hasGap(101, 105));",
      see: "`101->102: false | 101->105 (GAP!): true` — trigger `GET /messages?afterSeq=101` immediately!"
    },
    add: "Senior/Staff engineers tackle **clock skew (`server seq` + gap detection)**, **forward-only delivery ticks + `lastReadSeq` watermarks**, **IndexedDB outbox + `clientMessageId` idempotency**, **heartbeat zombie detection + jittered reconnect**, **ephemeral vs durable split**, and **presigned media uploads**."
  },
  sources: [
    ["MDN: WebSockets API", "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API"],
    ["MDN: IndexedDB API", "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API"],
    ["MDN: `BroadcastChannel` API", "https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel"]
  ],
  code: `// Core chat client invariants: forward-only status, gap detection & reconnect sync!
const STATUS_RANK = { sending: 0, sent: 1, delivered: 2, read: 3 };

function mergeDeliveryStatus(current, next) {
  if (next === 'failed') return STATUS_RANK[current] === 0 ? 'failed' : current;
  if (current === 'failed') return next;
  return STATUS_RANK[next] > STATUS_RANK[current] ? next : current;
}

class ChatSyncEngine {
  constructor(convId, fetchSinceSeq) {
    this.convId = convId;
    this.fetchSinceSeq = fetchSinceSeq;
    this.lastSeq = 0;
    this.byClientId = new Map(); // clientMessageId -> message (dedup!)
    this.messages = [];          // sorted by server seq (unsent at tail!)
  }

  // Called on incoming WS frame OR HTTP ACK OR gap-sync batch
  ingest(msg) {
    const existing = this.byClientId.get(msg.clientMessageId);
    if (existing) {
      Object.assign(existing, {
        ...msg,
        status: mergeDeliveryStatus(existing.status, msg.status ?? 'sent'),
      });
    } else {
      const entry = { ...msg, status: msg.status ?? 'sent' };
      this.byClientId.set(msg.clientMessageId, entry);
      this.messages.push(entry);
    }

    // Re-sort strictly by server seq (pending offline sends stay at the bottom)
    this.messages.sort((a, b) => (a.seq ?? Infinity) - (b.seq ?? Infinity));

    // Gap detection: missed 1+ messages -> fetch exact missing range!
    if (msg.seq != null && msg.seq > this.lastSeq + 1) {
      this.syncGap(this.lastSeq);
    }
    if (msg.seq != null && msg.seq > this.lastSeq) {
      this.lastSeq = msg.seq;
    }
  }

  async syncGap(afterSeq) {
    const missed = await this.fetchSinceSeq(this.convId, afterSeq);
    for (const m of missed) this.ingest(m);
  }
}`,
  walk: [
    "`mergeDeliveryStatus` enforces a **strictly monotonic forward rank** so out-of-order `delivered` or `failed` packets never corrupt a `read` message!",
    "`byClientId` (`Map`) reconciles local optimistic bubbles, HTTP ACKs, and WebSocket broadcasts **in place** — zero duplicates even under retries!",
    "Sorting strictly by **`server seq`** (keeping pending unsent messages at `Infinity` at the bottom) guarantees identical order on every device regardless of clock skew.",
    "The instant `msg.seq > this.lastSeq + 1`, **`syncGap()`** backfills the exact missed range automatically!"
  ],
  blocks: {
    main: ["javascript", "ChatSyncEngine (dedup, server seq sort, forward status, gap sync)"],
    intro: "Note the minimal API contract tying together gap sync, idempotency, and watermarks:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Chat API & WebSocket event contract",
        src: "POST /v1/conversations/:id/messages   { clientMessageId, body, mediaId? }\n  -> 201 { id, clientMessageId, seq, createdAt }\n\nGET  /v1/conversations/:id/messages?afterSeq=101&limit=50\nGET  /v1/conversations/:id/messages?beforeSeq=50&limit=30\nWS   { type: 'read', convId, lastReadSeq: 108 }  // watermark, NOT per-message!",
        notes: [
          "Server enforces **`UNIQUE (senderId, clientMessageId)`** so offline outbox retries are 100% duplicate-proof!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cur", label: "Current status (0=sending, 1=sent, 2=delivered, 3=read)", min: 0, max: 3, value: 3 },
      { id: "inc", label: "Late incoming event (0=sending, 1=sent, 2=delivered, 3=read)", min: 0, max: 3, value: 2 }
    ],
    run: v => {
      const names = ["sending", "sent", "delivered", "read"];
      const finalIdx = Math.max(v.cur, v.inc);
      return `Current: <code>${names[v.cur]}</code> + Incoming: <code>${names[v.inc]}</code> → Final: <b><code>${names[finalIdx]}</code></b><br>
        ${v.inc < v.cur ? "Blocked stale regression! Forward-only state machine preserved <b>" + names[v.cur] + "</b>." : "Advanced cleanly!"}`;
    }
  },
  exercises: [
    [
      "Why do two phones disagree on message order using `createdAt`?",
      "Phone A's clock is 4 minutes ahead of Phone B's. Explain why sorting by sender `createdAt` breaks the conversation.",
      "Whose clock is authoritative?",
      "Phone A's replies look 4 minutes in the future, jumping **below** Phone B's later answers! Always assign a monotonic **`seq` on the server** per conversation."
    ],
    [
      "How do you detect a silently dropped WebSocket message?",
      "Client's last message has `seq = 42`. Next WebSocket frame arrives with `seq = 46`. What happened, and what do you do?",
      "Compare `46` with `42 + 1`.",
      "Messages **`43, 44, 45`** were missed! Immediately call `GET /messages?afterSeq=42` to backfill the gap and ingest idempotently."
    ],
    [
      "Why store `lastReadSeq` watermark instead of per-message read rows?",
      "A 200-person group chat gets 100 messages while you were offline. You open the chat. Compare writes.",
      "`1` vs `200`.",
      "Watermark = **`1` single row update** (`lastReadSeq = 100`) instead of inserting **200** separate receipt rows (and avoids `O(N²)` fan-out!)."
    ]
  ],
  myths: [
    ["Sorting messages by the sender's `Date.now()` works well enough.", "Clock skew scrambles conversations — always sort by **server-assigned `seq`**!"],
    ["WebSocket guarantees messages never drop or reorder.", "Half-open TCP sockets silently swallow frames — you still need **heartbeats, ACKs, and `afterSeq` gap sync**!"],
    ["`navigator.onLine === true` proves your chat server is reachable.", "Only means a local Wi-Fi/cell interface is up — verify via **heartbeat + ACK outcomes**!"],
    ["Send images and videos straight through the WebSocket as base64.", "Blocks head-of-line chat frames — upload via **HTTP presigned URL to S3/CDN** and send the tiny `mediaId`!"],
    ["Keep unsent offline messages only in React state / `localStorage`.", "React state vanishes on refresh; `localStorage` is sync & tiny — use an **IndexedDB outbox**!"]
  ],
  mistakes: [
    "Using client timestamps (`Date.now()`) as the source of truth for ordering.",
    "Allowing a late `delivered` event to overwrite `read`.",
    "Forgetting `UNIQUE (senderId, clientMessageId)` idempotency on offline retries.",
    "Persisting ephemeral typing indicators into the primary database."
  ],
  say: "I focus a chat system design on three hard invariants: ordering, delivery state, and offline resilience. For ordering, we never trust client clocks because phones skew; the server assigns a monotonic per-conversation seq, which also lets clients detect missing gaps immediately whenever incoming.seq > lastSeq + 1. For delivery state, status follows a strictly forward-only rank (sending, sent, delivered, read, with failed as a retryable side state) so late packets never regress a read tick, and group receipts use per-user lastReadSeq watermarks instead of per-message rows. For offline and reconnects, I store history and a persistent outbox in IndexedDB, deduplicate retries with a clientMessageId UUID enforced uniquely on the server, detect zombie WebSockets via heartbeats, reconnect with full-jitter backoff, and backfill missed messages via afterSeq — while sending media through presigned URLs and keeping typing indicators ephemeral.",
  follow: [
    "I also call out that navigator.onLine lies, so connectivity state comes from actual heartbeats and ACKs — and across multiple open browser tabs I can share a single WebSocket via SharedWorker or sync state with BroadcastChannel.",
    ["Why upload attachments via presigned URLs instead of WebSockets?", "Large binary frames bloat and cause head-of-line delay for tiny text messages; S3/CDN presigned uploads also support retries and progress cleanly."],
    ["What separates **durable** events from **ephemeral** events?", "Durable events (messages, edits, deletes) persist in DB with `seq`; ephemeral events (typing, presence) use short TTL in memory/Redis."],
    ["Why reconnect with **full-jitter exponential backoff**?", "Prevents a thundering herd when a server restart drops tens of thousands of sockets simultaneously."],
    ["What happens if the server receives the same `clientMessageId` twice?", "Enforces `UNIQUE (senderId, clientMessageId)` and returns the original saved message with its `seq` — zero duplicates!"]
  ],
  check: [
    ["Why must messages be ordered by **server `seq`** instead of sender `Date.now()`?", "Sender devices have skewed clocks; server `seq` guarantees identical ordering and instant **gap detection**."],
    ["Where should unsent offline outgoing messages be persisted?", "In an **IndexedDB outbox** (survives refresh & tab close; `localStorage` is sync & tiny)."]
  ],
  quiz: [
    ["If `lastSeq = 50` and a WebSocket message arrives with `seq = 54`, what should the client do?", "Trigger a **gap sync** (`GET /messages?afterSeq=50`) to fetch missing messages `51–53`."],
    ["Why use a **`lastReadSeq` watermark** instead of per-message read rows?", "Turns marking 200 messages read into **1 single update** (`O(users)` instead of `O(users × messages)`)."],
    ["How do you stop a late `delivered` packet from regressing a `read` checkmark?", "Enforce a **forward-only status rank** (`sending < sent < delivered < read`)."],
    ["Why shouldn't you trust `navigator.onLine` to decide whether chat is connected?", "It only reports local network adapter presence, not actual server reachability — use **heartbeats + ACKs**."]
  ],
  keys: [
    "**Ordering:** monotonic **server `seq`** (never phone clock!) -> enables instant **gap detection (`> lastSeq + 1`)**.",
    "**Delivery:** forward-only rank (`sending < sent < delivered < read`) + **`lastReadSeq` watermarks**.",
    "**Offline:** **IndexedDB outbox** + **`clientMessageId`** (`UNIQUE` dedup) + **jittered reconnect** + **`afterSeq` sync**.",
    "**Scale:** presigned URLs for media, **ephemeral** typing/presence (no DB!), **`BroadcastChannel`** multi-tab."
  ],
  moreKeys: [
    "Heartbeat `ping/pong` catches silent zombie TCP sockets after Wi-Fi drops.",
    "Always escape message text (zero raw HTML XSS) and keep composer state colocated."
  ],
  rule: "Order by the server, move ticks forward only, queue offline in IndexedDB, and sync every gap on reconnect.",
  portal: {
    good: [
      "Server `seq` ordering (instant gap detection!) + forward-only delivery ticks + `lastReadSeq` watermarks.",
      "IndexedDB outbox + `clientMessageId` idempotency + heartbeat + jittered reconnect + `afterSeq` sync."
    ],
    code: {
      lang: "javascript",
      tags: ["system-design", "realtime", "offline"],
      src: "if (msg.seq > this.lastSeq + 1) this.syncGap(this.lastSeq);\n// forward-only: RANK[next] > RANK[current] ? next : current"
    }
  }
});
