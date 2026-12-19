registerGuide("notification-bell-realtime-tabs", {
  id: "notification-bell-realtime-tabs",
  track: "design",
  order: 17,
  level: "Medium",
  title: "Design a notification bell: unread count, live updates and multiple tabs",
  concepts: ["realtime", "architecture", "state", "accessibility"],
  goal: "You will be able to design a production **notification bell** — **badge count vs paginated list, SSE vs polling, cross-tab leader election (`Web Locks` + `BroadcastChannel`) so 10 tabs open 1 connection, idempotent `markRead` (watermarks!), reconnect gap replay, and screen-reader-safe announcements**!",
  expects: "Classic frontend system-design gem! Interviewers specifically love hearing **10 open tabs = 1 socket (`BroadcastChannel` / `SharedWorker`)**, **mark-all-read watermark (`lastSeenAt` / `seq`)** instead of sending 500 IDs, **capping badges (`99+`)**, **polite a11y announcements**, and **syncing read state across tabs instantly**!",
  ask: [
    "Design a **notification bell** with a live unread badge, dropdown list, and *'Mark all as read'*.",
    "A user has **10 browser tabs open** — how do you avoid opening **10 SSE/WebSocket connections**?",
    "How do you handle **reconnects**, **missed notifications**, and **mark-as-read race conditions**?"
  ],
  words: [
    ["Badge count (`99+`)", "Lightweight unread integer fetched cheaply (don't download the full list until the user **clicks the bell**!)."],
    ["Leader election", "Using **`Web Locks API`** (or `SharedWorker`) so **only 1 open tab** maintains the SSE/WS connection!"],
    ["`BroadcastChannel`", "Fast same-origin pub/sub letting the leader tab push new alerts & read-state updates to **all sibling tabs**!"],
    ["Watermark (`readThroughSeq`)", "Marking *everything up to ID/time `X`* as read — avoids accidentally clearing brand-new alerts that arrived mid-click!"],
    ["`Last-Event-ID` replay", "SSE auto-sends its last received event ID on reconnect so the server replays only the missed gap."],
    ["Deduplication (`Set` of IDs)", "Ignoring duplicate delivered events (`at-least-once` delivery!) so badge count never jumps `+2` for one alert!"],
    ["Lazy list loading", "Fetching the dropdown list (`GET /notifications?limit=20&cursor=...`) **only on first open** (or prefetch on hover)."],
    ["Optimistic `markRead`", "Decrementing badge instantly, sending idempotent `PATCH`, rolling back if server fails (syncing across tabs!)."],
    ["`aria-live` restraint", "Announcing calmly (`'1 new notification'`) — **never spamming** screen readers during bursts of 20 alerts!"],
    ["Focus management", "Bell dropdown closes on `Escape`, restores focus to the bell button, supports arrow-key list navigation."],
    ["Reconcile on `visibilitychange`", "When a hidden tab wakes up (or reconnects), refetch the authoritative **`unreadCount`** once to fix any drift!"],
    ["Badge accuracy vs cap", "Exact server count behind the scenes; display capped **`99+`** so CSS header never breaks or wraps!"]
  ],
  like: [
    "One receptionist answering the building phone and calling the other desks",
    "Ten coworkers don't need ten separate phone lines ringing at once!",
    [
      ["Leader tab (`Web Locks`)", "The **one receptionist** holding the live SSE line — if they leave (tab closes), another desk automatically takes over!"],
      ["`BroadcastChannel`", "The **intercom** telling all 9 other tabs *'New alert #42!'* or *'Badge is now 0!'* instantly."],
      ["Watermark (`readThroughSeq`)", "Signing off *'Everything up to #42 read'* so **letter #43** arriving at that second stays **unread**!"]
    ]
  ],
  flow: [
    "**Initial mount:** fetch cheap **`unreadCount`** only (`GET /notifications/summary`) — don't fetch full list yet!",
    "**Cross-tab socket:** **`Web Locks`** elects **1 leader tab** → opens **1 SSE** (`Last-Event-ID`) → fans out via **`BroadcastChannel`**!",
    "**Click bell:** lazy-load page 1 (`cursor` pagination) + mark optimistic read (**sync to all tabs!**)",
    "**Mark all read:** send **`readThroughSeq` watermark** (NOT a blind global `UPDATE ... SET read=true`!)",
    "**Drift safety:** dedupe by `eventId`, refetch `unreadCount` on reconnect & `focus`, cap UI at **`99+`**!"
  ],
  who: ["Leader tab (`1` SSE)", "`BroadcastChannel`", "`readThroughSeq` mark", "Dedupe by `id`", "Lazy dropdown"],
  read: "Keep **1 live connection per browser**, **fetch counts cheaply**, **dedupe every event**, use a **watermark for Mark-All-Read**, and **sync read actions across all open tabs**!",
  explain: [
    "Separate the **bell badge** from the **dropdown list** right away: on page load fetch *only* the tiny **`unreadCount`** (and lazy-load the paginated list on click/hover!). For real-time pushes, **SSE** (over HTTP/2) is usually ideal because notification delivery is strictly **one-way** (`server → client`) and gives free auto-reconnect + **`Last-Event-ID`** gap replay. Pair it with **deduping by notification `id`** because real-time systems are almost always *at-least-once*.",
    "The signature scaling problem is **multiple open tabs**: 1 user with 10 tabs shouldn't open 10 sockets! Elect **1 leader tab** via the **`navigator.locks` (Web Locks API)** (if the leader tab closes, Chrome/Safari/Firefox automatically release the lock and another tab immediately becomes the new leader!). That leader pushes incoming alerts — and every tab broadcasts `READ` / `MARK_ALL_READ` events — over **`BroadcastChannel`**, so clicking *Mark read* in Tab 1 clears the red dot across **all 10 tabs instantaneously**!",
    "Watch the subtle **`Mark all as read` race**: if you send a naive `POST /read-all` with no timestamp/sequence, alert **#101** arriving at that exact millisecond gets wiped out unseen! Send a **watermark** (`{ readThroughSeq: 100 }` or `readThroughCreatedAt`), decrement optimistically, and resync authoritative `unreadCount` on reconnect / `online`!"
  ],
  steps: [
    [
      "Fetch **count eagerly**, dropdown list **lazily**",
      "Load `unreadCount` on shell mount; fetch `GET /notifications?limit=20&cursor=...` only when user opens/hovers the bell.",
      "Every page visit stays lightweight even for users who rarely open the dropdown."
    ],
    [
      "Use **SSE (over HTTP/2)** for one-way live updates",
      "Handle `Last-Event-ID` gap replay on reconnect, falling back to `30–60s` polling if SSE is blocked.",
      "Avoids WebSocket overhead for a strictly server-to-client feature!"
    ],
    [
      "Share **1 connection across all tabs** (Leader Election)",
      "Use `navigator.locks.request('notif-leader', ...)` so only 1 tab opens SSE; relay events & read actions via **`BroadcastChannel`**.",
      "Cuts server open-connection load by **5–10×** automatically and fails over seamlessly when the leader closes!"
    ],
    [
      "Dedupe events by `id` & derive badge cleanly",
      "Ignore any pushed notification `id` already seen (prevents double `+1` on replay); **never** let `unreadCount` drop below `0`!",
      "At-least-once delivery is normal — idempotent handling keeps badge numbers trustworthy."
    ],
    [
      "Use a **watermark (`readThroughSeq`)** for *Mark all as read*",
      "Send the latest visible `seq`/`createdAt` (never blind `UPDATE all`); mark only `seq <= watermark` read locally & on server.",
      "Prevents swallowing brand-new alerts that arrived in the same millisecond as the click!"
    ],
    [
      "Nail **dropdown UX, `99+` cap, & screen-reader safety**",
      "Cap visual badge at `99+`, close on `Escape` restoring focus to bell button, throttle `aria-live='polite'` announcements, and refetch count on `online` / long background wake.",
      "Clean, calm, accessible UX even during high-volume alert bursts."
    ]
  ],
  detail: {
    gives: "10× fewer server sockets, instant cross-tab badge sync, zero swallowed alerts on Mark-All-Read, and calm accessible UX.",
    not: "Don't store a giant notification history in `localStorage` — keep only lightweight badge count + in-memory page cache."
  },
  tables: [
    {
      at: 3,
      title: "Cross-tab coordination options compared",
      head: ["Approach", "Connections per 10 tabs", "Automatic failover?", "Browser support"],
      rows: [
        ["No coordination", "**10** (wasteful!)", "N/A", "All"],
        ["**Web Locks + `BroadcastChannel`**", "**1**!", "**Yes** (lock auto-releases on close!)", "All modern evergreen"],
        ["`SharedWorker`", "**1**!", "Yes (lives while any tab open)", "Good (caveats on older mobile)"],
        ["`localStorage` lease timer", "1 (racy)", "Manual TTL timeout", "All (legacy fallback)"]
      ],
      note: "**`Web Locks` + `BroadcastChannel`** is the cleanest modern default because the browser itself handles crash/close release!"
    }
  ],
  more: {
    5: {
      how: "Prove why **watermark `readThroughSeq`** saves a brand-new alert arriving mid-click:",
      lang: "js",
      code: "const items = [{ seq: 10, read: false }, { seq: 11, read: false }, { seq: 12, read: false }];\nconst markAllUpTo = (list, watermark) => list.map(n => n.seq <= watermark ? { ...n, read: true } : n);\n// User clicked 'Mark all' when latest seen was 11; alert 12 arrived mid-request!\nconst after = markAllUpTo(items, 11);\nconsole.log('unread left:', after.filter(n => !n.read).map(n => n.seq));",
      out: "unread left: [ 12 ]",
      see: "Alert **`12`** stayed **unread** — a blind `markAllRead()` would have erased it before the user ever saw it!",
      trade: "Server only needs a single integer comparison (`WHERE seq <= $1 AND user_id = $2`) — fast & atomic!"
    }
  },
  staff: [
    "**`Web Locks` beats `localStorage` heartbeats:** if a leader tab crashes or gets force-killed by the OS, a `localStorage` lock lingers until TTL expires (causing a dead gap); **`navigator.locks`** releases instantaneously!",
    "**Don't count purely with `count++` forever:** client increments drift after missed frames or concurrent mobile reads — **reconcile authoritative `unreadCount`** from the server whenever a socket reconnects or the tab wakes from long sleep!",
    "**Throttle notification toasts / `aria-live` bursts:** if 30 CI builds fail at once, collapse into *'30 new notifications'* instead of rendering 30 stacked toasts and drowning screen readers!",
    "**Deep links:** clicking an unread notification should mark it read (optimistic + `keepalive` if navigating away!) *before* routing to the target item."
  ],
  deeper: {
    titles: [
      "`navigator.locks` leader election + `BroadcastChannel` fan-out",
      "Watermark `readThroughSeq` vs naive `POST /read-all`",
      "Badge drift reconciliation on reconnect & mobile wake",
      "Accessible notification bell: `99+`, `Escape`, burst throttling"
    ],
    next: ["realtime-polling-sse-ws", "offset-vs-cursor-pagination", "browser-storage-options"]
  },
  practice: {
    title: "Bell design quick checklist",
    after: 1,
    points: [
      ["1 socket per browser", "**`Web Locks` + `BroadcastChannel`** (auto-failover when tab closes!)."],
      ["Watermark read-all", "Send **`readThroughSeq`** so mid-click alerts stay unread!"],
      ["Lazy + capped + synced", "Fetch list on open, cap badge at **`99+`**, sync reads across tabs."]
    ]
  },
  senior: {
    layers: {
      title: "Notification bell system layers",
      head: ["Concern", "Choice", "Why"],
      rows: [
        ["Transport", "SSE (`Last-Event-ID`) + HTTP/2", "1-way push with auto-replay"],
        ["Multi-tab scale", "`Web Locks` leader + `BroadcastChannel`", "10 tabs → **1 socket** + instant read sync"],
        ["Read-all race", "**`readThroughSeq` watermark**", "Never swallows arriving alerts"],
        ["Duplicate push", "Seen `Set` + server count reconcile", "No double `+2` badge glitches"],
        ["Accessibility", "Calm `aria-live`, `Escape`, focus return", "Usable during bursts"]
      ],
      note: "Keep `markRead` on notification click **`keepalive: true`** so navigation never cancels it!"
    },
    groups: [
      [
        "Non-obvious multi-device case",
        [
          ["User reads on iOS while web tab sits open", "On `visibilitychange` (tab regained focus after >60s) or SSE `read` event, **refetch `unreadCount`** so web dot clears cleanly!"]
        ]
      ]
    ],
    measure: [
      "**Track:** open SSE connections per user ratio (target **`~1.0`**!), badge drift vs server count, mark-read failure rate, and time-to-delivery p95."
    ],
    code: {
      lang: "js",
      src: "const formatBadge = n => (n <= 0 ? '' : n > 99 ? '99+' : String(n));\n// And broadcast read state: ch.postMessage({ type: 'READ', id });",
      see: "Clean `99+` cap prevents navbar wrapping; `BroadcastChannel` clears sibling tabs immediately!"
    },
    add: "Senior engineers cut sockets with **`Web Locks` leader election + `BroadcastChannel`**, protect *Mark all read* with a **`readThroughSeq` watermark**, dedupe at-least-once pushes, reconcile badge drift on reconnect/focus, cap UI at **`99+`**, and keep `aria-live` calm during bursts."
  },
  sources: [
    ["MDN: Web Locks API (`navigator.locks`)", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API"],
    ["MDN: Broadcast Channel API", "https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API"],
    ["MDN: Server-Sent Events (`EventSource`)", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server_sent_events"]
  ],
  code: `// Pure badge/dedupe + watermark notification reducer (shared across tabs!)
function createNotifState() {
  const seen = new Set();
  let unread = 0;

  return {
    onPush(n) {
      if (seen.has(n.id)) return false; // ignore duplicate delivery!
      seen.add(n.id);
      if (!n.read) unread++;
      return true;
    },
    onMarkRead(wasUnread) {
      if (wasUnread) unread = Math.max(0, unread - 1);
    },
    onSyncCount(serverCount) { unread = Math.max(0, serverCount); },
    getBadge: () => (unread <= 0 ? "" : unread > 99 ? "99+" : String(unread)),
  };
}

const bell = createNotifState();
bell.onPush({ id: "a", read: false });
bell.onPush({ id: "a", read: false }); // duplicate ignored!
bell.onPush({ id: "b", read: false });
console.log("badge:", bell.getBadge());
bell.onMarkRead(true);
console.log("after 1 read:", bell.getBadge());`,
  walk: [
    "`seen` deduplicates at-least-once pushes so replayed notification `a` never inflates the badge twice.",
    "`Math.max(0, unread - 1)` prevents impossible **`-1`** badges if two tabs mark the same alert read concurrently!",
    "`onSyncCount` reconciles drift whenever the socket reconnects or the tab wakes up.",
    "`getBadge()` caps the display at **`99+`** so header layout never shifts."
  ],
  blocks: {
    main: ["js", "Deduplicating bell state reducer with 99+ cap"],
    intro: "Sketch of the `Web Locks` leader election hook so 10 tabs share **1** SSE stream:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Leader election pattern (10 open tabs → 1 live SSE connection)",
        src: "// Only ONE tab runs the callback at a time; browser auto-releases on close/crash!\nfunction startLeader(onBecomeLeader) {\n  if (!navigator.locks) return onBecomeLeader(); // fallback\n  navigator.locks.request('notif-sse-leader', () => new Promise(() => {\n    onBecomeLeader(); // holds lock until this tab closes!\n  }));\n}\nconsole.log('pattern ready:', typeof startLeader);",
        out: "pattern ready: function",
        notes: [
          "The leader broadcasts incoming events to sibling tabs via **`new BroadcastChannel('notifs')`** — zero duplicate sockets!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tabs", label: "Open browser tabs", min: 1, max: 15, value: 8 },
      { id: "leader", label: "Use Web Locks leader? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "unread", label: "Actual unread count", min: 0, max: 140, value: 112 }
    ],
    run: v => {
      const sockets = v.leader ? 1 : v.tabs;
      const badge = v.unread === 0 ? "(hidden)" : v.unread > 99 ? "99+" : String(v.unread);
      return `Open SSE sockets: <b style='color:${sockets === 1 ? "#4ade80" : "#f87171"}'>${sockets}</b> (for ${v.tabs} tabs!)<br>Displayed badge: <b>${badge}</b> (real count: ${v.unread})<br>Cross-tab read sync: <b>BroadcastChannel</b>`;
    }
  },
  exercises: [
    [
      "Why do you send `readThroughSeq: 100` instead of calling a blind `POST /notifications/mark-all-read`?",
      "What happens if notification `#101` arrives in the same millisecond?",
      "Timing race.",
      "Blind mark-all **swallows `#101` unseen**! A watermark (`WHERE seq <= 100`) marks only what the user actually had up to that moment."
    ],
    [
      "A user closes the leader tab holding the shared SSE stream. How do the remaining 5 tabs recover?",
      "What does `navigator.locks` do when a tab dies?",
      "Automatic lock release.",
      "The browser **immediately releases the Web Lock**, granting it to the next waiting tab, which opens SSE with the last known **`Last-Event-ID`**!"
    ],
    [
      "Two tabs mark notification `#5` as read simultaneously. What stops the badge from dropping by `-2`?",
      "Look at event handling.",
      "Idempotency + server sync.",
      "Track read state by **`id`** (not blind `unread--`!) + `Math.max(0, ...)` + reconcile authoritative **`unreadCount`** from server."
    ]
  ],
  myths: [
    ["Open a separate WebSocket in every browser tab.", "False — 10 tabs = 10× server sockets! Use **`Web Locks` + `BroadcastChannel`** (1 connection!)."],
    ["Blind `POST /mark-all-read` is safe and atomic.", "False — swallows notifications arriving mid-click! Use a **`readThroughSeq` watermark**."],
    ["Realtime notifications are delivered strictly once.", "False — expect **at-least-once** delivery and **dedupe by `id`**!"],
    ["Announce every incoming notification immediately via `aria-live='assertive'`.", "False — interrupts screen-reader users constantly! Use **polite, throttled** summaries."],
    ["Fetch the full notification list on every page load.", "False — fetch only the tiny **`unreadCount`** eagerly; lazy-load the dropdown on click/hover!"]
  ],
  mistakes: [
    "No cross-tab socket sharing (massive wasted backend connections).",
    "Using raw `unread++` / `unread--` with zero dedupe or server reconciliation.",
    "Blind mark-all-read with no watermark.",
    "Forgetting `Escape` close + focus return on the dropdown."
  ],
  say: "I split the notification bell into a cheap eager unreadCount and a lazily loaded cursor-paginated dropdown list. Because notifications are one-way server push, I use SSE over HTTP/2 with Last-Event-ID gap replay and dedupe pushed events by id since delivery is at-least-once. To avoid opening ten connections when a user has ten tabs open, I elect a single leader tab using the Web Locks API — so failover is automatic when the leader closes — and relay both incoming alerts and read actions across tabs via BroadcastChannel. For Mark-All-Read I send a readThroughSeq watermark rather than a blind update so alerts arriving mid-click stay unread. I cap the badge at 99+, reconcile the authoritative count on reconnect or tab focus, throttle aria-live='polite' announcements during bursts, and make sure Escape closes the dropdown and returns focus to the bell.",
  follow: [
    "When a user clicks a notification that navigates to another page, I send the mark-read request with keepalive: true so the browser doesn't cancel it during navigation.",
    ["Why is **Web Locks** better than a `localStorage` heartbeat lock?", "If a tab crashes or closes, **`navigator.locks` releases immediately** with no waiting for a stale TTL timeout."],
    ["How do you prevent **badge drift** when a user reads alerts on mobile?", "Refetch authoritative **`unreadCount`** on SSE reconnect, `online`, or when the web tab returns to focus after sleeping."],
    ["What if a burst of **30 notifications** hits at once?", "Collapse UI toasts & `aria-live` into one calm summary (*'30 new notifications'*) instead of spamming 30 popups."],
    ["Why keep **`mark-read` on click `keepalive: true`**?", "Clicking often navigates away — `keepalive: true` ensures the `PATCH` finishes even as the page unloads."]
  ],
  check: [
    ["How do **10 open tabs** share just **1 SSE connection** cleanly?", "**`Web Locks` (`navigator.locks`)** leader election + **`BroadcastChannel`** fan-out!"],
    ["What stops *Mark all as read* from hiding a brand-new alert arriving mid-click?", "A **`readThroughSeq` / timestamp watermark**!"]
  ],
  quiz: [
    ["Should you fetch the **full dropdown list** on initial page load?", "**No** — fetch only the tiny **`unreadCount`**; lazy-load the list when opened/hovered."],
    ["Why dedupe incoming realtime notifications by **`id`**?", "Delivery is **at-least-once** — replays can otherwise double-count the badge!"],
    ["What happens to the Web Lock when the **leader tab closes**?", "The browser **automatically releases it** and another waiting tab takes over immediately."],
    ["What value should a badge display for `142` unread notifications?", "**`99+`** (prevents breaking header layout while keeping exact count internally)."]
  ],
  keys: [
    "**Lazy list, eager count** + **`99+` badge cap** + calm throttled `aria-live='polite'`.",
    "**1 socket per browser:** **`Web Locks`** leader election + **`BroadcastChannel`** fan-out & read sync.",
    "**Watermark `readThroughSeq`** for *Mark all as read* — never swallows arriving alerts!",
    "**Resilience:** dedupe by `id`, `Last-Event-ID` replay, reconcile count on reconnect/wake."
  ],
  moreKeys: [
    "Send click-to-read `PATCH` with `keepalive: true` before navigating away.",
    "Always close dropdown on `Escape` and return focus to the bell button."
  ],
  rule: "Elect one tab to listen, broadcast to the rest, dedupe by ID, and always mark read up to a watermark.",
  portal: {
    good: [
      "Eager count / lazy list, SSE (`Last-Event-ID`), **`Web Locks` + `BroadcastChannel`** (1 socket across N tabs!).",
      "Dedupe by `id`, **`readThroughSeq` watermark** for Mark-All-Read, `99+` cap, reconcile on focus/reconnect."
    ],
    code: {
      lang: "js",
      tags: ["realtime", "architecture", "accessibility"],
      src: "navigator.locks.request('notif-leader', () => new Promise(() => startSSE()));\n// Broadcast alerts & read actions to sibling tabs via BroadcastChannel!"
    }
  }
});
