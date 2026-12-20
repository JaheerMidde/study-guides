registerGuide("realtime-polling-sse-ws", {
  id: "realtime-polling-sse-ws",
  track: "design",
  order: 9,
  level: "Easy",
  title: "Polling, long polling, Server-Sent Events and WebSockets compared",
  concepts: ["network", "architecture", "realtime", "performance"],
  goal: "You will be able to compare **Short Polling**, **Long Polling**, **Server-Sent Events (`SSE`)**, and **WebSockets** — picking the **simplest transport that fits direction, scale, reconnection, and auth** (and handling HTTP/1.1's 6-connection cap & backoff!).",
  expects: "Core frontend system-design choice! Interviewers want **exact directionality (`1-way` vs `2-way`)**, **SSE's built-in reconnect + `Last-Event-ID`**, **why `EventSource` can't send custom headers**, **HTTP/1.1 tab limits vs HTTP/2**, and **WebSocket heartbeats + exponential backoff + jitter**!",
  ask: [
    "Compare **polling**, **long polling**, **SSE**, and **WebSockets**.",
    "Which one would you pick for **LLM token streaming**, **stock tickers**, **chat**, and **collaborative editing**?",
    "What happens when a tab goes offline or gets **backgrounded** during real-time updates?"
  ],
  words: [
    ["Short polling", "Client calls `fetch()` on a timer (e.g. every `5s`) — simplest, wastes requests when nothing changed."],
    ["Long polling", "Server **holds the HTTP request open** until new data arrives (or timeout), then client immediately opens a new one."],
    ["Server-Sent Events (SSE)", "Standard **one-way** (`server → client`) text stream over HTTP (`text/event-stream`) with built-in auto-reconnect!"],
    ["`Last-Event-ID`", "Header sent **automatically** by `EventSource` when reconnecting so the server can replay missed events!"],
    ["WebSocket (`wss://`)", "**Full-duplex two-way** persistent TCP socket (`client ↔ server`) upgraded from HTTP (`101 Switching Protocols`)."],
    ["Heartbeat (`ping/pong`)", "Tiny keep-alive frames confirming a socket isn't silently dead (**half-open connection** behind a NAT/proxy)."],
    ["Backoff + jitter", "Reconnecting after `1s → 2s → 4s…` plus **random jitter** so a server restart doesn't get crushed by a **thundering herd**!"],
    ["Thundering herd", "100,000 dropped clients all reconnecting at the exact same second and knocking the recovering server back down."],
    ["HTTP/1.1 6-connection limit", "Over HTTP/1.1, **6 open SSE tabs** to one domain block *all other fetches*! **HTTP/2** multiplexes 100+ streams over 1 connection."],
    ["`EventSource` header trap", "Native browser `EventSource` **cannot set custom `Authorization` headers** (uses cookies — or use `fetch()` streaming!)."],
    ["`visibilitychange` pause", "Slowing/pausing polls when `document.hidden === true` to save battery and server load."],
    ["Sticky / pub-sub scaling", "Because open SSE/WS sockets sit on *specific* servers, backend nodes coordinate via **Redis Pub/Sub** or Kafka."]
  ],
  like: [
    "Checking your mailbox, waiting on hold, listening to radio, and a phone call",
    "Pick the simplest tool that matches who needs to talk!",
    [
      ["Short polling", "Walking to the mailbox **every 5 minutes** even when it's empty."],
      ["Long polling", "Standing next to the postman until a letter arrives, then restarting the wait."],
      ["SSE", "**Live radio broadcast** — one-way (station → you), auto-tunes back in if the signal drops!"],
      ["WebSocket", "**Open phone call** — both people talk anytime at ultra-low latency (hang up when done!)."]
    ]
  ],
  flow: [
    "**Updates every 15–60s, low urgency?** → **Short polling** (pause when tab hidden!)",
    "**One-way live feed** (AI stream, ticker, notification bell)? → **SSE** (`Last-Event-ID` + HTTP/2!)",
    "**Frequent two-way low-latency** (chat, whiteboard, gaming)? → **WebSockets** (`ping/pong` + jitter!)",
    "**Always pair with:** exponential **backoff + jitter** + **REST catch-up** after reconnect!"
  ],
  who: ["Short polling", "SSE (one way)", "WebSocket (two ways)", "Backoff + jitter"],
  read: "**Rule of thumb:** default to the **simplest** option — **Short polling** → **SSE** (for 1-way server push) → **WebSockets** (only when you genuinely need rapid two-way!).",
  explain: [
    "**Short polling** is criminally underrated! If a dashboard refreshes every 30 seconds, `setInterval` (or TanStack Query `refetchInterval`) with `ETag`/`304` and pausing when `document.hidden` beats maintaining millions of stateful sockets. **Long polling** cuts wasted empty responses by holding each request open until data arrives — handy as a legacy fallback, though clunky behind proxies.",
    "**Server-Sent Events (`SSE`)** is the modern sweet spot for **one-way server → client push**: stock tickers, live sports scores, notification bells, and **LLM streaming tokens** (like ChatGPT!). Because it's plain HTTP (`text/event-stream`), it glides through corporate firewalls, auto-reconnects out of the box, and sends **`Last-Event-ID`** so the server can replay gaps. Watch two gotchas: **(1) HTTP/1.1** caps concurrent connections at **6 per origin** (always run SSE on **HTTP/2+**!), and **(2) native `EventSource`** can't send custom `Authorization` headers (use cookies or **`fetch()` + `ReadableStream`**).",
    "**WebSockets (`wss://`)** unlock **true full-duplex two-way communication** with tiny frame overhead — perfect for real-time **chat, multiplayer games, and collaborative editors**. The price is operational: you build your own **heartbeat (`ping/pong`)**, **reconnection backoff with jitter**, **message acks/sequence numbers**, and **Redis Pub/Sub** fan-out across servers."
  ],
  steps: [
    [
      "Ask: **Who initiates messages?**",
      "**Server → client only?** → **SSE** (or short poll if >10s latency is fine). **Frequent client ↔ server both ways?** → **WebSocket**.",
      "Avoid paying WebSocket operational complexity for a one-way notification badge or AI text stream!"
    ],
    [
      "Check **HTTP/2** and **auth** before picking SSE",
      "Confirm **HTTP/2+** (otherwise 6 open tabs freeze normal `fetch()` calls!) and use **`HttpOnly` cookies** — or `fetch()` streaming for `Bearer` tokens.",
      "`EventSource` doesn't accept custom HTTP headers and only supports `GET`."
    ],
    [
      "Add **event IDs / sequence numbers** for gap recovery",
      "SSE uses built-in **`id:` + `Last-Event-ID`**; WebSockets send `seq` and fetch missed deltas via REST after reconnect.",
      "Every real mobile network drops connections — **seamless replay** separates toy demos from production UIs!"
    ],
    [
      "Add **exponential backoff + random jitter**",
      "`delay = Math.min(30000, 1000 * 2 ** attempt) * (0.5 + Math.random())`.",
      "Prevents **thundering herds** from re-crashing servers right after a deploy or outage."
    ],
    [
      "Detect dead sockets (**heartbeats**) & hidden tabs",
      "Send periodic `ping`/`pong` on WebSockets; pause/slow short polling on **`visibilitychange`** (`document.hidden`).",
      "Catches silent half-open TCP drops and saves phone battery on backgrounded tabs."
    ],
    [
      "Think about **multi-tab & server scaling**",
      "Share 1 SSE/WS connection across tabs via **`SharedWorker`** / `BroadcastChannel` (leader election); fan out across backend pods with **Redis Pub/Sub**.",
      "Cuts open sockets per user from 8 tabs down to **1**!"
    ]
  ],
  detail: {
    gives: "The simplest, most resilient transport for every real-time UI without over-engineering.",
    not: "Neither SSE nor WebSockets guarantee zero dropped packets across a subway tunnel — you always need reconnect + catch-up logic!"
  },
  tables: [
    {
      at: 1,
      title: "Real-time transports compared",
      head: ["Transport", "Direction", "Protocol", "Auto-reconnect?", "Best use case"],
      rows: [
        ["**Short Polling**", "Client → Server", "HTTP `GET`", "Yes (timer)", "Admin stats, 15–60s updates"],
        ["**Long Polling**", "Server → Client*", "Held HTTP `GET`", "Manual loop", "Legacy firewall fallback"],
        ["**SSE**", "**Server → Client** (1-way)", "HTTP `text/event-stream`", "**Yes (`Last-Event-ID`!)**", "**AI streaming**, tickers, notifications"],
        ["**WebSocket**", "**Full-duplex** (2-way)", "`wss://` upgraded TCP", "**No (DIY + jitter!)**", "**Chat, collaborative docs, games**"]
      ],
      note: "For **AI chat**, **sending** the prompt is one plain `POST` and **streaming** the reply back is one **SSE** stream (`fetch` + `ReadableStream`)!"
    }
  ],
  more: {
    4: {
      how: "Test **exponential backoff with jitter** so reconnect storms spread out evenly:",
      lang: "js",
      code: "function nextDelay(attempt, rand = 0.5) {\n  const base = Math.min(30000, 1000 * 2 ** attempt);\n  return Math.round(base * (0.5 + rand));\n}\nconsole.log([0,1,2,3,6].map(a => nextDelay(a, 0.5)));\nconsole.log('jitter range a=2:', nextDelay(2, 0), 'to', nextDelay(2, 1));",
      out: "[ 1000, 2000, 4000, 8000, 30000 ]\njitter range a=2: 2000 to 6000",
      see: "Exponential growth caps at 30 s, while **jitter** spreads 100k clients across a 2–6 s window instead of hammering at `4000 ms` sharp!",
      trade: "Slightly slower recovery for unlucky clients vs dramatically safer server restarts."
    }
  },
  staff: [
    "**Why `fetch()` + `ReadableStream` often beats `EventSource` for AI/SPAs:** lets you use **`POST`** (send prompt JSON!), custom **`Authorization: Bearer`** headers, and **`AbortController`** cancellation cleanly — while keeping SSE's simple `data:` framing!",
    "**Tab fan-out (`SharedWorker` / Web Locks):** one user opening 10 tabs creates **10 sockets**. Elect **1 leader tab** via **Web Locks API** (or `SharedWorker`) and broadcast events to sibling tabs over **`BroadcastChannel`**!",
    "**HTTP/1.1 connection starvation:** opening 6 SSE tabs on HTTP/1.1 deadlocks *every other API call* on that domain — always verify **HTTP/2+** in DevTools Protocol column (`h2`/`h3`).",
    "**Don't forget backpressure on fast tickers:** batch high-frequency WS updates via **`requestAnimationFrame`** (or throttle `100–250ms`) so React doesn't re-render 200 times/second!"
  ],
  deeper: {
    titles: [
      "`EventSource` vs `fetch()` + `ReadableStream` (POST + auth headers)",
      "HTTP/1.1 6-connection cap vs HTTP/2 multiplexing",
      "WebSocket heartbeats, backoff + jitter, and sequence gap replay",
      "Cross-tab leader election (`BroadcastChannel` + Web Locks)"
    ],
    next: ["design-chat-app", "design-realtime-dashboard", "offset-vs-cursor-pagination"]
  },
  practice: {
    title: "Quick transport picker",
    after: 1,
    points: [
      ["Stats refreshed every 30s", "**Short polling** (+ `visibilitychange` pause + `304`)."],
      ["AI reply / notifications / ticker", "**SSE** (or `fetch` streaming if `POST`/headers needed)."],
      ["Chat / multiplayer / live doc", "**WebSockets** + `ping/pong` + jitter + REST catch-up."]
    ]
  },
  senior: {
    layers: {
      title: "Production real-time checklist",
      head: ["Concern", "Fix"],
      rows: [
        ["Server restart storm", "Exponential backoff **+ random jitter**"],
        ["Missed messages offline", "SSE **`Last-Event-ID`** or WS `seq` + REST delta fetch"],
        ["Half-open dead TCP", "Heartbeat **`ping`/`pong`** timeout"],
        ["10 open tabs per user", "`BroadcastChannel` + leader election / `SharedWorker`"],
        ["200 msg/sec bursts", "Buffer & flush per **`requestAnimationFrame`**"]
      ],
      note: "Always verify **`h2` / `h3`** in DevTools Network Protocol column when using SSE!"
    },
    groups: [
      [
        "Binary / media exception",
        [
          ["Voice / video / ultra-low-latency UDP", "Use **WebRTC** (peer-to-peer UDP) — WebSockets run over TCP where one lost packet stalls the stream (**head-of-line blocking**)."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Network tab → filter **`WS`** / **`EventStream`**; inspect **Messages** timeline, **Protocol (`h2`)**, and simulate **Offline → Online**."
    ],
    code: {
      lang: "js",
      src: "const es = new EventSource('/api/events', { withCredentials: true });\nes.addEventListener('notification', e => renderToast(JSON.parse(e.data)));\nes.onerror = () => showStatus('Reconnecting...'); // browser auto-retries!",
      see: "Native `EventSource` automatically sends **`Last-Event-ID`** on reconnect!"
    },
    add: "Senior engineers choose the **simplest** transport (`poll → SSE → WS`), cite **HTTP/1.1's 6-connection trap** and **`EventSource` header limits**, use **`fetch()` streaming for `POST`/Bearer**, and design **backoff + jitter, `Last-Event-ID`/REST catch-up, heartbeats, and `BroadcastChannel` tab sharing**."
  },
  sources: [
    ["MDN: Using Server-Sent Events (`EventSource`)", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"],
    ["MDN: The WebSocket API", "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API"],
    ["MDN: Page Visibility API (`visibilitychange`)", "https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API"]
  ],
  code: `// Resilient WebSocket client sketch: jittered backoff + heartbeat + cleanup
function createReconnectingSocket(url, onMessage) {
  let ws, attempt = 0, closed = false, timer, pingTimer;

  function connect() {
    if (closed) return;
    ws = new WebSocket(url);
    ws.onopen = () => {
      attempt = 0;
      pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }));
      }, 25000);
    };
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.type !== "pong") onMessage(msg);
    };
    ws.onclose = () => {
      clearInterval(pingTimer);
      if (closed) return;
      const base = Math.min(30000, 1000 * 2 ** attempt++);
      const delay = Math.round(base * (0.5 + Math.random()));
      timer = setTimeout(connect, delay);
    };
  }

  connect();
  return () => { closed = true; clearInterval(pingTimer); clearTimeout(timer); ws?.close(); };
}
console.log(typeof createReconnectingSocket);`,
  walk: [
    "`attempt = 0` resets backoff on **`onopen`** so a flaky blip recovers quickly next time.",
    "`pingTimer` catches silent half-open TCP drops behind NATs/proxies and stops cleanly on **`onclose`**.",
    "`delay = base * (0.5 + Math.random())` adds **jitter** to prevent reconnect thundering herds.",
    "Returning a **cleanup function** prevents leaked timers/sockets when a React component unmounts."
  ],
  blocks: {
    main: ["js", "Resilient WebSocket reconnect + heartbeat"],
    intro: "Compare the raw SSE wire format returned by a server (`Content-Type: text/event-stream`):",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Wire format of Server-Sent Events (plain UTF-8 text!)",
        src: "id: 42\nevent: price\ndata: {\"symbol\":\"ACME\",\"px\":184.50}\n\n: keep-alive comment\n",
        notes: [
          "Every message ends with a **blank line (`\\n\\n`)**; `id: 42` becomes **`Last-Event-ID: 42`** on auto-reconnect!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "twoWay", label: "Frequent client->server pushes? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "sec", label: "Acceptable delay (seconds)", min: 0, max: 60, value: 2 },
      { id: "bearer", label: "Needs custom Auth header / POST? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.twoWay && v.sec <= 5) return "Pick: <b style='color:#60a5fa'>WebSockets (<code>wss://</code>)</b> + heartbeat + jittered backoff + REST catch-up!";
      if (v.sec >= 15) return `Pick: <b style='color:#4ade80'>Short Polling (${v.sec}s)</b> + <code>visibilitychange</code> pause (simplest &amp; stateless!)`;
      if (v.bearer) return "Pick: <b style='color:#a78bfa'><code>fetch()</code> + <code>ReadableStream</code> (SSE framing)</b> — supports <code>POST</code>, <code>Bearer</code> auth &amp; <code>AbortController</code>!";
      return "Pick: <b style='color:#fbbf24'>Server-Sent Events (<code>EventSource</code>)</b> over <b>HTTP/2+</b> (built-in auto-reconnect + <code>Last-Event-ID</code>!)";
    }
  },
  exercises: [
    [
      "Why can opening 6 SSE tabs break a site running HTTP/1.1?",
      "Think about browser per-origin connection pools.",
      "6-socket limit.",
      "HTTP/1.1 limits browsers to **6 concurrent connections per origin**. All 6 slots fill with SSE streams, **blocking every normal `fetch()`**! Use **HTTP/2+** (or share 1 connection via `SharedWorker`)."
    ],
    [
      "Why does ChatGPT-style streaming use `fetch()` instead of native `EventSource`?",
      "What 2 things can `EventSource` NOT do?",
      "Method & headers.",
      "`EventSource` only supports **`GET`** and **cannot send custom headers** (like `Authorization: Bearer`) — `fetch()` handles `POST` prompt bodies, auth headers, and `AbortController` cleanly!"
    ],
    [
      "Why add **random jitter** when reconnecting dropped WebSockets?",
      "What happens when a server restarts and 50,000 clients all retry at `2000ms`?",
      "Spike vs spread.",
      "A **thundering herd** knocks the recovering server straight back down! Random jitter spreads retries smoothly over a window."
    ]
  ],
  myths: [
    ["WebSockets are always better than SSE or polling.", "False — WS adds heartbeats, manual reconnect, and stateful scaling; **SSE** and **polling** win when simpler fits!"],
    ["Native `EventSource` lets you pass `Authorization: Bearer ...` headers.", "False — no custom headers (`GET` + cookies only); use **`fetch()` streaming** if you need headers or `POST`."],
    ["SSE works identically on HTTP/1.1 and HTTP/2.", "False — HTTP/1.1 caps **6 connections per origin**, starving tabs; **HTTP/2+** multiplexes cleanly!"],
    ["WebSockets auto-reconnect when Wi-Fi drops.", "False — you must write **backoff + jitter + gap replay** yourself."],
    ["WebSockets use UDP for gaming speed.", "False — WebSockets run over **TCP** (for real-time UDP media/voice, use **WebRTC**!)."]
  ],
  mistakes: [
    "Reaching for WebSockets for a one-way notification badge or AI text stream.",
    "Reconnecting sockets in a tight fixed loop (`setTimeout(connect, 1000)`) with no backoff or jitter.",
    "Leaving short polling hammering servers in hidden background tabs.",
    "Skipping event IDs / REST catch-up after reconnect."
  ],
  say: "I pick the simplest transport that satisfies direction and latency. If updates can lag 15 to 60 seconds, short polling with ETag and pausing when document.hidden wins because it's stateless and trivial to scale. For low-latency one-way server-to-client updates like stock tickers, notifications, or AI token streaming, I pick Server-Sent Events over HTTP/2 — you get native firewall friendliness, automatic reconnect, and Last-Event-ID replay. I watch two SSE traps: HTTP/1.1's 6-connection limit per origin and EventSource not supporting POST or custom Authorization headers, which is why AI apps often use fetch with ReadableStream. I reach for WebSockets only when I need frequent two-way communication like chat or collaborative editing, adding heartbeats, exponential backoff with jitter to avoid thundering herds, sequence-based catch-up after reconnect, and BroadcastChannel tab sharing so ten open tabs don't hold ten sockets.",
  follow: [
    "For high-frequency market ticks I also batch incoming frames with requestAnimationFrame so React doesn't choke re-rendering 200 times a second, and mention WebRTC if ultra-low-latency audio/video/UDP is needed.",
    ["Difference between **SSE** and **WebSockets** in one sentence?", "SSE is **one-way** over plain HTTP with built-in reconnect & `Last-Event-ID`; WebSockets are **full-duplex two-way** over upgraded TCP where you manage reconnect & heartbeats yourself."],
    ["How do you send **`POST` + `Authorization` header** with SSE?", "Use **`fetch()`** and read chunks from `res.body.getReader()` (parsing `data:` lines)."],
    ["How do multiple open tabs share **one** real-time socket?", "Use a **`SharedWorker`** (where supported) or **leader election via Web Locks + `BroadcastChannel`**."],
    ["What is a **half-open WebSocket** and how do you catch it?", "TCP thinks the socket is alive after a silent network drop — periodic **`ping`/`pong` heartbeats** with a timeout detect and reconnect it."]
  ],
  check: [
    ["Which built-in browser API auto-sends **`Last-Event-ID`** on reconnect?", "**`EventSource`** (Server-Sent Events)."],
    ["Which transport should you pick for **one-way LLM token streaming**?", "**SSE** (typically via `fetch()` + `ReadableStream` for `POST` + `Bearer` headers!)."]
  ],
  quiz: [
    ["Why do you add **random jitter** to reconnect backoff?", "Prevents a **thundering herd** of clients slamming a recovering server at the exact same millisecond."],
    ["How many concurrent connections per origin does **HTTP/1.1** allow?", "**6** (starving tabs if you run SSE without HTTP/2!)."],
    ["Which API tells you when a user switches away from a tab so you can pause polling?", "**Page Visibility API** (`visibilitychange` / `document.hidden`)."],
    ["Does native `WebSocket` automatically reconnect after a drop?", "**No** — you must implement backoff + jitter + catch-up."]
  ],
  keys: [
    "**Simplest wins:** Short poll (`15–60s`) → **SSE** (`1-way`) → **WebSocket** (`2-way`).",
    "**SSE traps:** needs **HTTP/2+** (beats HTTP/1.1 6-tab limit); `EventSource` has no `POST`/custom headers (**fix: `fetch` stream**).",
    "**Production resilience:** **`Last-Event-ID` / `seq` catch-up**, **heartbeat `ping/pong`**, **backoff + jitter**.",
    "**Scale smart:** pause polls on `visibilitychange`, share 1 socket across tabs (`BroadcastChannel`), batch bursts via **`rAF`**."
  ],
  moreKeys: [
    "Backend multi-pod fan-out needs **Redis Pub/Sub** (or Kafka/NATS).",
    "For voice/video/UDP without TCP head-of-line blocking, use **WebRTC**."
  ],
  rule: "Start with polling, step up to SSE for one-way push, and use WebSockets only when two-way traffic earns the extra ops cost.",
  portal: {
    good: [
      "Short poll (stateless) → SSE (1-way, `Last-Event-ID`, needs HTTP/2) → WebSocket (2-way, DIY heartbeat + jitter).",
      "Always plan reconnect **backoff + jitter**, gap replay, `visibilitychange` pause, and cross-tab sharing."
    ],
    code: {
      lang: "js",
      tags: ["network", "realtime", "architecture"],
      src: "const delay = Math.round(Math.min(30000, 1000 * 2 ** attempt) * (0.5 + Math.random()));\n// Backoff + jitter prevents thundering-herd reconnect storms!"
    }
  }
});
