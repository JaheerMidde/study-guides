registerGuide("design-realtime-dashboard", {
  id: "design-realtime-dashboard",
  track: "method",
  order: 4,
  level: "Hard",
  title: "Design a real-time dashboard with many live widgets",
  concepts: ["system-design", "realtime", "performance", "architecture"],
  goal: "You will be able to design a live dashboard with 20–40 updating widgets — solving connection fan-out (1 multiplexed stream), update batching (`Map` + coalesced flush), bounded ring buffers, isolated widget subscriptions with Error Boundaries, visibility pausing, and Canvas vs SVG charts. The running example is an operations console at `ops-live.example`.",
  expects: "This is a real-time UI architecture filter. A weak answer opens one WebSocket per widget, calls `setState` on every tick, or pushes points into an unbounded array. A strong candidate multiplexes one stream with ref-counted topics, buffers off React in fixed-size ring buffers, preserves `{ min, max, last }` spikes during coalesced flushes, switches to Canvas above ~500 points, and surfaces an honest `STALE` badge on disconnect.",
  ask: [
    "Why is opening **1 WebSocket per widget** (30 widgets = 30 sockets) a disaster — and what replaces it?",
    "A stream pushes **500 ticks/second** across 30 widgets. How do you keep React at a calm **60 fps** with `< 10%` CPU?",
    "How do you stop a wallboard running 24/7 on a TV monitor from **crashing with Out of Memory**?",
    "When should live charts use **Canvas / WebGL** instead of **SVG**?"
  ],
  words: [
    ["Multiplexed single stream", "Sharing **one** WebSocket or SSE connection across all 30 widgets — widgets declare subscriptions (`subscribe(['cpu', 'orders'])`) through a central **Subscription Manager**."],
    ["HTTP/1.1 connection limit", "Browsers allow only **~6 concurrent connections per origin** on HTTP/1.1 — opening 1 SSE per widget deadlocks the page after widget #6."],
    ["Backpressure / rAF coalescing", "Buffering incoming ticks inside a plain JS `Map` (keeping **latest** snapshot or tiny array per metric) and flushing **once per `250–1000 ms` or `requestAnimationFrame`**."],
    ["Coalescing vs sampling", "**Coalescing** keeps the *latest* value for gauges (`CPU: 74%`); **downsampling (LTTB)** keeps peaks/shape for time-series charts without plotting 50,000 invisible points."],
    ["Fixed-size ring buffer", "Circular array holding **strictly the last `N` points** (e.g. `300` points = 5 min at 1 Hz) — memory stays **`O(1)` forever** on 24/7 wallboards."],
    ["Isolated per-widget store", "Each widget subscribes **only** to its own metric key — ticking `'orders'` triggers **0 re-renders** on the `'latency'` chart or `'alerts'` panel."],
    ["Granular Error Boundary", "Wrapping every widget individually so **one malformed JSON payload or crashing chart** never blanks the other 29 live widgets."],
    ["`visibilitychange` + `IntersectionObserver`", "Pausing visual repaints (and unsubscribing high-freq off-screen streams) when the tab is hidden or scrolled out of view."],
    ["**Canvas** vs **SVG** charts", "**SVG**: crisp vector, DOM nodes per point (great `< ~500` points). **Canvas / WebGL**: **1 DOM node total**, handles **10,000+ live points** smoothly at 60 fps."],
    ["Snapshot + Delta hydration", "Loading **one initial HTTP snapshot** (fast historical baseline) then attaching the live **delta stream** (with seq/timestamp watermark) for tiny incremental updates."],
    ["Web Worker ingestion", "Offloading JSON parsing, aggregation, and LTTB downsampling of massive streams off the main thread when CPU spikes."],
    ["Stale-data indicator", "Showing **exact `'Last updated 42s ago — Reconnecting'`** badge when stream stalls — critical so ops engineers never trust frozen green graphs."],
    ["INP (Interaction to Next Paint)", "Core Web Vital measuring responsiveness to taps and clicks (Good: `≤ 200 ms`), degraded when live ticks saturate the main thread."],
    ["OOM (Out of Memory)", "Crash caused when unbounded `.push()` chart arrays grow endlessly on a 24/7 wallboard tab."]
  ],
  like: [
    "An air-traffic control tower with 30 radar screens",
    "One picture captures multiplexing, batching, ring buffers, and stale alerts.",
    [
      ["1 multiplexed radio tower", "You don't build **30 separate antennas** for 30 screens — **one** shared antenna routes each signal to the right screen."],
      ["Metered refresh (`Map` buffer)", "Planes radio position 500×/sec, yet the human screen updates calmly **2–4×/sec** — crisp, readable, zero melting CPU."],
      ["Stale warning lamp", "If the radio goes quiet for 10 seconds, flash **`STALE`** loudly — a frozen `'All Green'` screen during an outage is the **worst possible bug**."]
    ]
  ],
  flow: [
    "**Initial load:** HTTP **`GET /snapshot`** (all visible widgets in 1 request)",
    "**Multiplex:** open **1 shared SSE/WS** -> Subscription Manager ref-counts widget topics",
    "**Ingest & buffer:** parse (Worker if heavy) -> write into **fixed ring buffer / latest `Map`** (**0 `setState`!**)",
    "**Coalesced flush:** flush dirty keys **every `250–1,000 ms` (or `rAF`)** -> **only subscribed widgets update.**",
    "**Lifecycle:** pause off-screen / hidden tabs, isolate via **`<ErrorBoundary>`**, show **`STALE`** badge on disconnect."
  ],
  who: ["1 shared stream", "buffer + flush", "ring buffer `O(1)`", "Canvas >500 pts", "`STALE` badge"],
  read: "Use **1 multiplexed stream** (`snapshot + deltas`), **buffer ticks off React** and flush on a **steady cadence** to **per-widget subscribers**, bound history with **ring buffers**, use **Canvas** for dense charts, and **shout `STALE`** when disconnected.",
  explain: [
    "A naive live dashboard attaches 1 `useEffect` + 1 `EventSource`/WebSocket + 1 `setState` inside every widget. At 30 widgets and 500 updates/sec, **three things explode immediately**: (1) **Connection limits & server fan-out** (HTTP/1.1 caps SSE at **6/origin**, deadlocking widget #7); (2) **Main-thread death** (500 React reconciliations/sec melt mobile laptops and peg INP past 1,000 ms); (3) **Memory leak OOM** (`.push()` forever crashes a 24/7 ops TV monitor in hours).",
    "Fix all three with a clean **3-layer data plane**: **(1) Single multiplexed transport + ref-counted Subscription Manager** (1 SSE or WS shared across all widgets — initial load fetches **1 batched HTTP snapshot** so charts paint immediately, then streams tiny deltas). **(2) Off-React ingestion buffer + fixed-size ring buffers** (incoming ticks mutate a plain JS `Map` / circular buffer — **zero `setState` on message** — optionally parsed inside a **Web Worker** for massive streams). **(3) Coalesced flush timer** (every `250–1,000 ms` or `rAF` for gauges/tickers, push **only dirty topic keys** to the exact widgets subscribed to them).",
    "Add **4 operational must-haves**: **(a) Canvas/WebGL** (1 DOM node) instead of SVG when plotting > ~500–1,000 live points; **(b) Pause/unsubscribe** when `document.hidden` or scrolled off-screen (`IntersectionObserver`); **(c) Per-widget `<ErrorBoundary>`** so one bad payload never blanks the wallboard; **(d) Loud `STALE` / `'Last updated'` banner** — because a *frozen green dashboard during an outage* causes catastrophic ops mistakes."
  ],
  steps: [
    [
      "Clarify scale, update SLA & directionality",
      "Key questions: *1-way metrics (→ **SSE** over HTTP/2) or 2-way interactive commands (→ **WebSocket**)?*, *How many widgets visible at once?*, *Max tick rate?*, *24/7 wallboard uptime?*.",
      "If data flows only one way, a simpler connection is enough."
    ],
    [
      "Layer 1: 1 multiplexed stream + initial HTTP snapshot",
      "Load all visible widgets' baseline history in **1 batched `GET /dashboard/snapshot`** (instant first paint). Open **1 shared SSE/WS** with a **ref-counted Subscription Manager**: when 3 widgets watch `cpu`, subscribe **once**; unsubscribe **only when ref-count hits `0`**.",
      "Ten connections for ten widgets waste resources, and browsers limit how many you may open."
    ],
    [
      "Layer 2: Buffer off React + fixed-size **ring buffers**",
      "On every incoming tick, update a plain JS `Map<metricId, RingBuffer>` and mark `dirty.add(metricId)` — **zero React `setState` inside `ws.onmessage`.**",
      "A fixed-size ring buffer (`capacity = 300` points) guarantees **flat `O(1)` memory** even if the dashboard runs on a wall TV for **30 days straight**."
    ],
    [
      "Layer 3: Coalesced flush + isolated per-widget subscriptions",
      "Flush `dirty` metrics on a deliberate interval (`250 ms` for live tickers, `1,000 ms` for ops charts — humans can't read 60 changing numbers/sec anyway). Notify **only** widgets subscribed to those exact `metricId`s.",
      "Keep **zero** dashboard-wide `setDashboard(newObj)` state at the page root (prevents 30× parent cascade)."
    ],
    [
      "Choose **Canvas/WebGL** vs **SVG** + pause when hidden/off-screen",
      "Use **SVG** for simple KPIs / tiny sparklines (`< 300` pts). Switch to **Canvas / WebGL** (uPlot, ECharts Canvas, Chart.js) for dense multi-series real-time charts (`1 DOM node` vs `5,000 <circle>` nodes).",
      "Listen to `document.visibilitychange` + `IntersectionObserver`: **stop repainting** hidden tabs and scrolled-out widgets (catching up cleanly on resume)."
    ],
    [
      "Resilience: per-widget Error Boundary, **`STALE` state**, & jittered reconnect",
      "Wrap every widget in **`<ErrorBoundary>`** (one bad payload isolates cleanly). Reconnect dropped streams with **exponential backoff + full jitter** + snapshot catch-up. Display an unmistakable **`STALE — last update 18s ago`** indicator when heartbeat/data stops.",
      "An old number that looks current is dangerous, because people make decisions with it."
    ]
  ],
  detail: {
    gives: "Calm 60 fps CPU usage even at 500+ ticks/sec, **1** shared network connection, flat **24/7 heap memory**, isolated widget failures, and honest staleness visibility.",
    not: "Batching frames at 500 ms doesn't mean losing data peaks — compute **min/max/avg aggregation (or LTTB downsampling)** while coalescing if spike visibility matters."
  },
  tables: [
    {
      at: 5,
      title: "SVG vs Canvas / WebGL for live dashboard charts",
      head: ["Dimension", "SVG", "Canvas / WebGL"],
      rows: [
        ["DOM nodes (5,000 points)", "**5,000+ DOM nodes (slow)**", "**1 `<canvas>` node.**"],
        ["Zoom crispness & CSS/a11y", "Native crisp & easy DOM focus", "Need `devicePixelRatio` + accessible table fallback"],
        ["Best for", "Simple sparklines, `< 300` pts", "**High-freq live telemetry (`1,000+` pts)**"],
        ["CPU under constant updates", "Heavy style + layout recalc", "**Fast pixel redraw (60 fps)**"]
      ],
      note: "Always pair Canvas charts with an **accessible text summary / data-table toggle** for screen-reader users."
    }
  ],
  more: {
    3: {
      how: "Verify a fixed-size **ring buffer** stays strictly `O(1)` memory after 10,000 ticks:",
      lang: "js",
      code: "class RingBuffer {\n  constructor(cap) { this.cap = cap; this.buf = new Array(cap); this.head = 0; this.len = 0; }\n  push(v) { this.buf[this.head] = v; this.head = (this.head + 1) % this.cap; if (this.len < this.cap) this.len++; }\n  toArray() {\n    const out = new Array(this.len);\n    const start = (this.head - this.len + this.cap) % this.cap;\n    for (let i = 0; i < this.len; i++) out[i] = this.buf[(start + i) % this.cap];\n    return out;\n  }\n}\nconst rb = new RingBuffer(4);\nfor (let i = 1; i <= 1000; i++) rb.push(i);\nconsole.log('len after 1000 ticks:', rb.len, '| latest 4:', rb.toArray());",
      out: "len after 1000 ticks: 4 | latest 4: [ 997, 998, 999, 1000 ]",
      see: "After 1,000 (or 1,000,000) ticks, **`len` is strictly `4`** — zero unbounded array growth, zero `.shift()` `O(N)` cost."
    }
  },
  staff: [
    "**Trade-off: human readability vs 60 fps numeric churn.** On `ops-live.example`, flashing latency numbers 60 times/sec is unreadable — coalescing displays to `250–1,000 ms` saves CPU and makes the board calmer to read.",
    "**Failure mode: hiding brief spikes during coalescing.** If CPU spikes to `99%` for 50 ms and drops before the 1-second flush, keeping only `last` hides the incident. Bucket `{ last, min, max, count }` for ops metrics.",
    "**Hidden-tab throttling:** browsers throttle timers in background tabs; on `visibilitychange` back to visible, flush once from the latest bounded buffer rather than replaying queued frames.",
    "**Ref-count leak risk:** enforce strict unsubscribe cleanup in `useEffect` whenever users drag, add, or remove widgets."
  ],
  deeper: {
    titles: [
      "Preserving error spikes during coalescing (`{ min, max, last }`)",
      "Ref-counted Subscription Manager (deduping shared widget topics)",
      "Canvas accessibility (`role='img'` summary + table fallback)",
      "Web Worker parsing & LTTB downsampling for massive streams"
    ],
    next: ["design-method", "zustand-rerender-storm", "memory-leak-8hr-retail-session"]
  },
  practice: {
    title: "Live dashboard 4-pillar check",
    after: 1,
    points: [
      ["Transport", "1 multiplexed SSE/WS (ref-counted) + initial batched HTTP snapshot."],
      ["Data plane", "Buffer in `Map` + **fixed RingBuffer**; flush dirty keys every `250–1,000 ms`."],
      ["Safety", "Per-widget `<ErrorBoundary>`, **Canvas** for dense plots, **`STALE`** banner when disconnected."]
    ]
  },
  senior: {
    layers: {
      title: "Real-time dashboard architecture",
      head: ["Layer", "Solution"],
      rows: [
        ["**Transport**", "Initial batched HTTP snapshot + **1 multiplexed SSE/WS** (ref-counted topics)"],
        ["**Ingestion**", "Off-React `Map` + **fixed RingBuffer** (`O(1)` 24/7 RAM) — Worker if parsing is heavy"],
        ["**Scheduling**", "Coalesced flush (`250–1,000 ms` / `rAF`); preserve **`min/max`** spikes."],
        ["**Rendering**", "**Per-widget subscriptions** (no root state), **Canvas/WebGL** > 500 pts, `visibilitychange` pause"],
        ["**Resilience**", "Per-widget `<ErrorBoundary>`, jittered reconnect, unmistakable **`STALE`** badge"]
      ],
      note: "A **frozen green dashboard** during an outage is far worse than an honest red **`STALE`** banner."
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Using `array.shift()` to cap chart history", "On a 1,000-point buffer updated 500×/sec, `shift()` copies 999 elements 500×/sec — a **RingBuffer** does `O(1)` index wrap with zero shifting."]
        ]
      ]
    ],
    measure: [
      "**KPIs:** steady frame pacing `< 16 ms` under 500 ticks/sec, flat heap over 24 hrs, active WS count = **`1`**, honest `STALE` transition `< 15 s`."
    ],
    code: {
      lang: "js",
      src: "const ticksPerSec = 500, flushMs = 500;\nconst commitsPerSec = 1000 / flushMs;\nconsole.log(`Raw: ${ticksPerSec} renders/s -> Coalesced: ${commitsPerSec} renders/s (${ticksPerSec/commitsPerSec}x less React work!)`);",
      see: "`Raw: 500 renders/s -> Coalesced: 2 renders/s (250x less React work)` — major CPU win."
    },
    add: "Senior/Staff engineers prevent **connection exhaustion** (1 multiplexed SSE/WS + ref-count), decouple **ingestion from React** (RingBuffer + **`min/max`-safe coalescing** + Worker), isolate **per-widget updates & Error Boundaries**, choose **Canvas over SVG** for dense streams, pause **hidden/off-screen** widgets, and highlight **`STALE` dishonesty risk**."
  },
  sources: [
    ["MDN: Server-Sent Events (`EventSource`)", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events"],
    ["MDN: `Page Visibility API` (`visibilitychange`)", "https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API"],
    ["MDN: `HTMLCanvasElement` (High-frequency Rendering)", "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API"]
  ],
  code: `// Central multiplexed ingestion buffer: 1 socket -> N widgets, 0 wasted renders!
class DashboardDataPlane {
  constructor({ flushMs = 500, maxPoints = 300 } = {}) {
    this.flushMs = flushMs;
    this.maxPoints = maxPoints;
    this.buffers = new Map();     // metricId -> circular buffer
    this.listeners = new Map();   // metricId -> Set<callback>
    this.dirty = new Set();       // metrics changed since last flush
    this.timer = null;
  }

  // Subscribe 1 widget (ref-counted: wire WS subscribe only on 0 -> 1!)
  subscribe(metricId, cb, onWireSub, onWireUnsub) {
    let set = this.listeners.get(metricId);
    if (!set) {
      set = new Set();
      this.listeners.set(metricId, set);
      onWireSub?.(metricId); // first widget watching this metric
    }
    set.add(cb);
    return () => {
      set.delete(cb);
      if (set.size === 0) {
        this.listeners.delete(metricId);
        onWireUnsub?.(metricId); // last widget left -> stop server sending!
      }
    };
  }

  // Called on EVERY high-rate WebSocket/SSE message (ZERO React setState here!)
  ingest(metricId, value, ts = Date.now()) {
    let buf = this.buffers.get(metricId);
    if (!buf) {
      buf = [];
      this.buffers.set(metricId, buf);
    }
    buf.push({ ts, value });
    if (buf.length > this.maxPoints) buf.shift(); // or O(1) RingBuffer!
    this.dirty.add(metricId);
    this.scheduleFlush();
  }

  scheduleFlush() {
    if (this.timer !== null || document.hidden) return; // pause when tab hidden!
    this.timer = setTimeout(() => {
      this.timer = null;
      const changed = [...this.dirty];
      this.dirty.clear();
      // Notify ONLY widgets watching dirty metrics!
      for (const id of changed) {
        const subs = this.listeners.get(id);
        if (!subs) continue;
        const snapshot = this.buffers.get(id)?.slice() ?? [];
        for (const cb of subs) cb(snapshot);
      }
    }, this.flushMs);
  }
}`,
  walk: [
    "`subscribe()` **ref-counts topics** — if 3 widgets watch `'cpu'`, the server only streams `'cpu'` **once**, unsubscribing automatically when the last widget unmounts.",
    "`ingest()` writes straight into plain JS arrays/ring buffers and marks `dirty.add(metricId)` — **zero React `setState` calls inside `ws.onmessage`!**",
    "`scheduleFlush()` pauses when `document.hidden` and coalesces 500 ticks/sec into **2 calm flushes/sec**, waking **only** widgets subscribed to dirty metrics.",
    "Pair with `visibilitychange` (calling `scheduleFlush()` immediately when returning to the tab) and an explicit **`STALE`** timestamp badge."
  ],
  blocks: {
    main: ["javascript", "Multiplexed DashboardDataPlane (ref-count + buffer + coalesced flush)"],
    intro: "And remember this 4-line visibility hook so hidden tabs stop burning laptop batteries:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Pause visual flushes when tab is hidden",
        src: "document.addEventListener('visibilitychange', () => {\n  if (!document.hidden && dataPlane.dirty.size > 0) {\n    dataPlane.scheduleFlush(); // catch up immediately on tab return!\n  }\n});",
        notes: [
          "Avoid replaying 500 backlog animation frames when returning — flush **once** with the latest bounded buffer."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting tick rate and flush cadence for `ops-live.example`, predict how much React work coalescing at `500 ms` cuts from `500 ticks/sec`.",
    controls: [
      { id: "ticksPerSec", label: "Incoming ticks/sec", min: 10, max: 1000, step: 10, value: 500 },
      { id: "flushMs", label: "Flush cadence (ms)", min: 100, max: 1000, step: 100, value: 500 }
    ],
    run: v => {
      const flushes = 1000 / v.flushMs;
      return `Raw ticks: <b>${v.ticksPerSec}/s</b> → Coalesced UI flushes: <b>${flushes.toFixed(1)}/s</b> (<b>${(v.ticksPerSec / flushes).toFixed(0)}× less React work</b>)`;
    }
  },
  exercises: [
    [
      "Why does 1 SSE connection per widget deadlock at widget #7?",
      "A dev puts `new EventSource('/stream/' + metric)` inside `<Widget />` on an HTTP/1.1 backend. There are 20 widgets. What happens?",
      "Browser per-origin limit.",
      "HTTP/1.1 caps browsers at **~6 concurrent connections per origin**. Widgets 7–20 (and even normal API calls) **hang forever**. Multiplex over **1 shared connection**."
    ],
    [
      "Spot the ops hazard in coalescing only `lastValue`",
      "An API's CPU spikes to **`100%`** for `80 ms` then drops to `30%` before the 1-second flush runs. Why is keeping only `lastValue` dangerous?",
      "Transient incidents.",
      "The dashboard **hides the `100%` spike completely**. Store `{ last, min, max }` buckets when coalescing alert/ops metrics."
    ],
    [
      "SVG vs Canvas for a 5,000-point live chart",
      "Why does an SVG line chart with 5,000 points stutter while Canvas runs at 60 fps?",
      "DOM cost.",
      "SVG puts **thousands of DOM nodes** through style/layout/reconciliation; Canvas paints directly to pixels inside **1 single `<canvas>` element**."
    ]
  ],
  myths: [
    ["Opening one WebSocket/SSE inside each widget component is cleaner.", "Exhausts browser connection limits (HTTP/1.1) and hammers server fan-out — **multiplex 1 shared stream**."],
    ["Calling `setState` directly inside `ws.onmessage` is fine because React batches.", "React batches *sync* loops; async ticks arriving every 2 ms still cause **hundreds of renders/sec** — **buffer & coalesce.**"],
    ["Keeping the dashboard running 24/7 works with `history.push(point)`.", "Leads to an OOM crash — always cap with a **fixed-size RingBuffer**."],
    ["Coalescing always drops peak spikes.", "Not if you aggregate **`{ min, max, last }`** per flush window (or LTTB downsample)."],
    ["Hiding an error silently leaves the last good chart looking reassuring.", "A **frozen green wallboard during an outage** is disastrous — display an unmistakable **`STALE`** banner."]
  ],
  mistakes: [
    "Opening 1 WebSocket/EventSource per widget instead of multiplexing 1 stream.",
    "Putting live tick data into top-level `<Dashboard />` state (re-renders all 30 widgets).",
    "Unbounded `.push()` arrays crashing 24/7 wallboards.",
    "Omitting an unmistakable `STALE — last updated Xs ago` badge on disconnect."
  ],
  say: "On `ops-live.example`, I separate the data plane from React. Load starts with one batched HTTP snapshot, then a single multiplexed SSE or WebSocket managed by a ref-counted Subscription Manager — avoiding HTTP/1.1 connection limits. Ticks write off React into fixed-size ring buffers (`O(1)` 24/7 memory) and mark keys dirty; a coalesced timer flushes every 250–1,000 ms, keeping `min`/`max` buckets so brief spikes are not lost, and notifies only subscribed widgets. Dense charts use Canvas over SVG, hidden tabs pause via `visibilitychange`, each widget gets an Error Boundary, and disconnects show a loud `STALE` badge.",
  follow: [
    "If message parsing or downsampling itself gets heavy on the main thread, I move the WebSocket ingestion and LTTB downsampling into a Web Worker and transfer compact typed arrays right into the Canvas renderer.",
    ["SSE vs WebSocket for a read-mostly monitoring dashboard?", "**SSE** reuses HTTP/2, auto-reconnects natively, and works cleanly through proxies when traffic is server → client; pick **WebSocket** if you need low-latency bidirectional control commands."],
    ["How do you prevent a 24/7 wallboard TV from crashing with Out of Memory?", "Store chart history in **fixed-size RingBuffers** (`O(1)` memory) and strictly clean up ref-counted subscriptions on widget unmount."],
    ["Why pause updates on `visibilitychange`?", "Saves CPU/battery in hidden background tabs — on return, flush once from the latest bounded buffer instead of replaying queued frames."],
    ["Why is a **'STALE'** badge mandatory on ops dashboards?", "A frozen green graph during a real outage actively misleads engineers into thinking everything is healthy."]
  ],
  check: [
    ["What breaks if 20 widgets on `ops-live.example` each open their own `EventSource` over HTTP/1.1?", "Browsers cap concurrent connections at ~6 per origin, so widgets #7–20 and normal API calls stall indefinitely; multiplex over one shared stream."],
    ["Why is keeping only `lastValue` during a 1-second coalesced flush dangerous on `ops-live.example`?", "A brief 50 ms CPU spike to `100%` disappears before the flush runs; bucket `{ min, max, last }` so transient incidents stay visible."]
  ],
  quiz: [
    ["How would you keep a 24/7 wallboard running `ops-live.example` from crashing with Out of Memory?", "Store chart history in fixed-size RingBuffers (`O(1)` memory) and enforce ref-counted unsubscribe cleanup when widgets unmount."],
    ["Why does `array.shift()` degrade performance compared to a RingBuffer on a 1,000-point streaming chart?", "`shift()` copies 999 elements on every tick (`O(N)`), whereas a RingBuffer wraps an index pointer in `O(1)` time with zero copying."],
    ["When should a live chart on `ops-live.example` switch from SVG to Canvas or WebGL?", "When plotting dense real-time series (~500–1,000+ points) where thousands of SVG DOM nodes overwhelm style, layout, and reconciliation."],
    ["Why is displaying a loud `STALE` badge on disconnect critical on `ops-live.example`?", "A frozen green graph actively misleads on-call engineers during an outage; showing exact staleness keeps decisions honest."]
  ],
  keys: [
    "**1 batched snapshot + 1 multiplexed SSE/WS** (ref-counted — never 1 socket per widget).",
    "Buffer ticks **off React** in **fixed RingBuffers** (`O(1)` 24/7 RAM); flush **`250–1,000 ms`**.",
    "Preserve spikes with **`{ min, max, last }`**; use **Canvas/WebGL** for dense live series.",
    "Pause when **`document.hidden`**, isolate w/ **`<ErrorBoundary>`**, always show **`STALE`**."
  ],
  moreKeys: [
    "Pair Canvas charts with accessible text summary / data-table toggle.",
    "Offload heavy JSON parsing & LTTB downsampling to a Web Worker when CPU spikes."
  ],
  rule: "One stream in, buffer off React, flush at human speed, cap memory forever, and shout loudly when stale.",
  portal: {
    good: [
      "1 HTTP snapshot + 1 multiplexed SSE/WS (ref-counted), buffer off React in **RingBuffers**.",
      "Coalesce every `250–1,000 ms` (keep `min/max`!), Canvas >500 pts, `<ErrorBoundary>`, honest **`STALE`** badge."
    ],
    code: {
      lang: "javascript",
      tags: ["system-design", "realtime", "performance"],
      src: "this.dirty.add(metricId); // ZERO setState per tick!\nthis.scheduleFlush();     // flush once every 250-1000ms"
    }
  }
});
