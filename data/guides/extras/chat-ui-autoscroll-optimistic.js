registerGuide("chat-ui-autoscroll-optimistic", {
  id: "chat-ui-autoscroll-optimistic",
  track: "extras",
  order: 13,
  level: "Hard",
  title: "Chat UI: message list, auto-scroll and optimistic send",
  concepts: ["react", "ui", "async", "ux"],
  goal: "You will be able to **build a production-grade Chat UI** (Slack / WhatsApp / iMessage feel!) — mastering **smart sticky auto-scroll** (scroll on new message *only if near bottom*, **never** yank users reading old history!), **preserving scroll position when loading older messages above**, **optimistic send with `clientTempId` reconciliation**, **failed-send Retry/Delete**, and **composer polish (`Enter` vs `Shift+Enter`, IME)**!",
  expects: "Flagship Hard UI systems interview! Interviewers specifically test the **3 exact UX bugs every amateur chat app gets wrong**: (1) **yanking scroll down** while the user is reading 50 messages up, (2) **scroll jump to top** when prepending older history, and (3) **duplicate messages / lost failures** during optimistic send!",
  ask: [
    "How do you auto-scroll to the bottom on new messages **without** yanking users who scrolled up to read history?",
    "How do you **preserve exact scroll position** when prepending older messages at the top of the list?",
    "Walk through **optimistic send**: `clientTempId`, reconciliation with the server `id`, ordering, and Retry on failure.",
    "How should the message composer handle `Enter`, `Shift+Enter`, and CJK IME composition?"
  ],
  words: [
    ["Sticky bottom auto-scroll", "Checking `isNearBottom = (scrollHeight - scrollTop - clientHeight) < 100` — auto-scroll **only** if `true` (OR the user just sent the message themselves!)."],
    ["`'Jump to latest'` pill", "Non-intrusive floating button + unread count shown when new messages arrive while the user is scrolled up reading history."],
    ["Prepend scroll anchoring", "Saving `prevScrollHeight` **before** prepending older messages, then setting `el.scrollTop += el.scrollHeight - prevScrollHeight` in **`useLayoutEffect`**!"],
    ["`clientTempId` (idempotency key)", "Unique UUID generated on the client before sending — lets the server **deduplicate retries** AND lets the UI **replace the optimistic bubble** cleanly without duplicates!"],
    ["Message delivery states", "`'sending' | 'sent' | 'failed'` (never silently drop a failed message — show inline **Retry / Delete**!)."],
    ["Optimistic reconciliation", "When `POST` returns (or WebSocket echoes back the message containing `clientTempId`!), merge/replace the temp entry in place with the authoritative server `id` & `timestamp`."],
    ["Deduplication (`id` / `clientTempId`)", "Prevents **double bubbles** when both the `POST` HTTP response AND the live WebSocket broadcast deliver the exact same sent message!"],
    ["Cursor pagination (older messages)", "Fetching `GET /messages?before=<oldestCursor>&limit=30` — never offset pagination (shifts when new messages arrive!)."],
    ["`useLayoutEffect` scroll fix", "Applying `scrollTop` adjustments **before browser paint** so prepending 30 older messages causes **zero visual jump/flicker**!"],
    ["Composer `Enter` vs `Shift+Enter`", "`Enter` submits; `Shift+Enter` inserts newline; **ignore `Enter` when `e.nativeEvent.isComposing`** (critical for Japanese/Chinese/Korean typing!)."],
    ["ARIA live region (`role='log'`)", "`<div role='log' aria-live='polite'>` announces incoming messages cleanly without interrupting screen readers mid-sentence."],
    ["`flex-direction: column-reverse` trade-off", "CSS shortcut giving free bottom anchoring — watch **reversed tab/reading order** and screen-reader quirks!"]
  ],
  like: [
    "Reading a group chat paper scroll that grows from both ends",
    "One picture nails both bottom auto-scroll AND top history anchoring!",
    [
      ["Reading old messages up top", "Never rip the scroll out of someone's hands — flash a polite **`'↓ 3 new messages'`** pill instead!"],
      ["Loading older history above", "Measure the new extra paper added above (`newHeight - oldHeight`) and slide `scrollTop` down by that **exact amount** before the user blinks!"],
      ["Optimistic send (`clientTempId`)", "Write your message instantly with a pencil (**`sending`**), then ink it permanently (**`sent`**) when the server stamps its real ID — never double-write it when the echo arrives!"]
    ]
  ],
  flow: [
    "User sends -> append optimistic `{ id: tempId, clientTempId: tempId, status: 'sending' }` + **always scroll to bottom**",
    "Server `POST` / WebSocket returns `{ id: realId, clientTempId: tempId }` -> **reconcile in place (zero dup!)**",
    "Send fails -> mark **`status: 'failed'`** with inline **Retry** (reuses same `clientTempId`!) / Delete",
    "Incoming message from *other* user: auto-scroll **only if `isNearBottom`**; else increment **`unreadPill`**",
    "Prepend older history: capture `prevH` -> prepend -> **`useLayoutEffect`**: `scrollTop += newH - prevH`!"
  ],
  who: ["`isNearBottom`", "prepend `ΔscrollH`", "`clientTempId` dedup", "`sending/sent/failed`", "IME `Enter`"],
  read: "Auto-scroll **only when near bottom** (or self-sent), anchor older prepends via **`scrollTop += ΔscrollHeight` in `useLayoutEffect`**, and reconcile optimistic sends cleanly with **`clientTempId`**!",
  explain: [
    "Every naive chat tutorial breaks on the **exact 3 details** that make real chat apps feel great: **(1) Auto-scroll hijacking:** unconditionally scrolling to bottom on every incoming message rips users away from reading history! Always compute **`isNearBottom = scrollHeight - scrollTop - clientHeight < 100`** — auto-scroll only if the user is already near bottom (or just sent the message themselves); otherwise increment a floating **`↓ New messages`** pill!",
    "**(2) Prepending older history jumps to the top:** when fetching `before=<oldestCursor>` and prepending 30 messages, the browser stays at `scrollTop = 0`, showing completely different messages! Save `prevScrollHeight = el.scrollHeight` right before prepending, then inside **`useLayoutEffect`** (synchronously before paint!) add **`el.scrollTop += el.scrollHeight - prevScrollHeight`** — rock-solid zero-jump anchoring!",
    "**(3) Optimistic send duplication & silent failures:** append immediately with a **`clientTempId`** (`crypto.randomUUID()`) and `status: 'sending'`. Send that exact `clientTempId` as the server **idempotency key**. When the HTTP response **OR** WebSocket broadcast echoes back `{ id, clientTempId }`, **reconcile in place** (updating the temp row instead of appending a second copy!). On failure, keep the bubble marked **`'failed'`** with **Retry** (reusing the same `clientTempId`!) and **Delete**."
  ],
  steps: [
    [
      "Implement smart sticky auto-scroll (`isNearBottom`)",
      "On scroll, track `isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;`.",
      "When a message arrives: if `isOwnMessage || isNearBottomRef.current`, scroll to bottom; otherwise keep scroll untouched and show **`↓ N new messages`**!"
    ],
    [
      "Anchor scroll position when prepending older messages",
      "Before calling `setMessages(prev => [...older, ...prev])`, record `pendingAnchorRef.current = el.scrollHeight;`.",
      "Inside **`useLayoutEffect`** after commit: `el.scrollTop += el.scrollHeight - pendingAnchorRef.current; pendingAnchorRef.current = null;` — **zero jump, zero flicker!**"
    ],
    [
      "Use cursor pagination (never offset pagination!)",
      "Fetch `GET /messages?before=<oldestMessageId>&limit=30`. Offset pagination breaks the instant 2 new messages arrive while you scroll up (returning duplicate rows!).",
      "A cursor points to a fixed message, so new messages can't move the pages while you scroll."
    ],
    [
      "Implement optimistic send with `clientTempId` reconciliation",
      "Generate `const clientTempId = crypto.randomUUID();` once before sending. Insert `{ id: clientTempId, clientTempId, text, status: 'sending' }` immediately.",
      "Merge function matches on **`m.id === incoming.id || m.clientTempId === incoming.clientTempId`** — so whichever arrives first (HTTP response *or* WebSocket echo) replaces the temp bubble with **zero duplicate messages**!"
    ],
    [
      "Handle failures visibly (`'failed'` + Retry + Delete)",
      "Never silently disappear a user's paragraph! On error, keep the message in place with **`status: 'failed'`**, a clear indicator, **Retry** (sending the **exact same `clientTempId`** so the server won't double-save if attempt 1 actually landed!), and **Delete**.",
      "People accept a failed message if they can see it and send it again. They don't accept losing it."
    ],
    [
      "Polish composer (`Enter` / `Shift+Enter` / IME) & accessibility",
      "Send on `Enter` (ignoring `Shift+Enter` for newline AND **`e.nativeEvent.isComposing`** for CJK IME!). Add `role='log' aria-live='polite'` on the message list, and keep message order consistent (`createdAt` / server sequence ID).",
      "People who write Japanese or Chinese use Enter to choose characters, and screen reader users need to hear new messages."
    ]
  ],
  detail: {
    gives: "Slack/iMessage-smooth scrolling, instant zero-latency optimistic send, zero duplicate echoes, idempotent retry, and zero-jump history loading.",
    not: "CSS **`flex-direction: column-reverse`** avoids prepend math, *but* be careful: it reverses DOM order relative to visual order — breaking standard screen-reader reading & keyboard tab order unless carefully managed!"
  },
  tables: [
    {
      at: 4,
      title: "Optimistic message reconciliation states",
      head: ["Event", "Action on `messages[]`", "Resulting `status`"],
      rows: [
        ["User clicks **Send**", "Append `{ id: tempId, clientTempId: tempId, text }`", "`'sending'` (dimmed/spinner)"],
        ["HTTP `POST` returns `{ id: 'srv-9', clientTempId }`", "Replace matching `clientTempId` row with server record", "`'sent'` (checkmark!)"],
        ["WebSocket echoes same `{ id: 'srv-9', clientTempId }`", "Matches `id` OR `clientTempId` -> **update in place (no dup!)**", "`'sent'`"],
        ["Network error / `500`", "Keep row in list, attach `error`", "`'failed'` (**Retry / Delete**)"]
      ],
      note: "Sending **`clientTempId`** as the server idempotency key guarantees Retry **never creates duplicate messages** in the DB!"
    }
  ],
  more: {
    2: {
      how: "Verify exact prepend scroll-anchoring math in Node JS:",
      lang: "js",
      code: "const prevScrollHeight = 800, prevScrollTop = 0;\nconst prependedHeight = 600;\nconst newScrollHeight = prevScrollHeight + prependedHeight; // 1400\nconst newScrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight);\nconsole.log('Anchored scrollTop:', newScrollTop, 'px (keeps exact same message visible!)');",
      out: "Anchored scrollTop: 600 px (keeps exact same message visible!)",
      see: "Adding `ΔscrollHeight` (`+600 px`) inside `useLayoutEffect` keeps the reader's eye locked on the exact same pixel!"
    }
  },
  staff: [
    "**Don't trust the client's clock for ordering!** Two phones with skewed clocks will scramble messages — order by **server-assigned sequence/timestamp** once reconciled (keeping `sending` bubbles temporarily at the bottom!).",
    "**Wait — watch `scrollHeight` when images load inside messages:** give chat attachments explicit `width`/`height` or `aspect-ratio` (otherwise loading images grows `scrollHeight` asynchronously *after* your scroll ran, leaving the bottom cut off!).",
    "**Handle `visibilitychange` / reconnect gap sync:** when a laptop wakes from sleep after 20 minutes, fetch missed messages since `lastServerSeq` (`GET /messages?after=...`) instead of trusting WebSocket didn't miss anything!",
    "**Keep composer responsive on long threads:** keep message input state **colocated** in `<MessageComposer />` so typing 1 character never re-renders 200 chat bubbles!"
  ],
  deeper: {
    titles: [
      "Reconciling HTTP response vs WebSocket echo race with `clientTempId`",
      "Why `offset` pagination breaks live chat feeds (use cursors!)",
      "Handling `column-reverse` accessibility trade-offs",
      "Resyncing missed messages after reconnect (`after=<lastSeq>`)"
    ],
    next: ["uselayouteffect-tooltip-flicker", "retry-backoff-jitter", "props-vs-state"]
  },
  practice: {
    title: "Chat UI 5-point QA",
    after: 1,
    points: [
      ["Scroll up + receive message", "Does **NOT** yank scroll; shows **`↓ New messages`** pill."],
      ["Load older page above", "Reader stays locked on the **exact same message** (zero jump!)."],
      ["Send offline + Retry", "Shows **`failed`** bubble; Retry reuses **`clientTempId`** (zero duplicates!)."]
    ]
  },
  senior: {
    layers: {
      title: "Production Chat UI architecture",
      head: ["Concern", "Solution"],
      rows: [
        ["Sticky bottom scroll", "`isNearBottom` (`< 100 px`) OR self-sent; else **`↓ N new`** pill"],
        ["Prepend older history", "Save `prevH` → **`useLayoutEffect`**: `scrollTop += newH - prevH`"],
        ["Optimistic send + dedup", "`clientTempId` UUID matched on **both** HTTP response AND WS echo"],
        ["Retry / failure UX", "Inline `'failed'` + Retry (same `clientTempId` idempotency!) + Delete"],
        ["Pagination & colocation", "**Cursor** (`before=<id>`); colocate `<MessageComposer />` state"],
        ["Composer & A11y", "`Enter` / `Shift+Enter` / `!isComposing`; `role='log' aria-live='polite'`"]
      ],
      note: "Don't forget explicit `aspect-ratio` on message images so late image loads don't shift bottom scroll!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["WS echo arrives BEFORE HTTP `POST` resolves!", "Matching on **`m.id === inc.id || m.clientTempId === inc.clientTempId`** makes reconciliation 100% immune to arrival order!"]
        ]
      ]
    ],
    measure: [
      "**Verify:** zero duplicate bubbles under simulated WS-before-HTTP race; zero scroll jump on prepend; typing in composer triggers **0** renders on message bubbles."
    ],
    code: {
      lang: "js",
      src: "const isNearBottom = (scrollHeight, scrollTop, clientHeight, threshold = 100) => (scrollHeight - scrollTop - clientHeight) < threshold;\nconsole.log('at bottom:', isNearBottom(1200, 700, 500), '| reading history:', isNearBottom(1200, 200, 500));",
      see: "`at bottom: true | reading history: false` — never yank users away from old messages!"
    },
    add: "Senior/Staff engineers nail **all 4 hard parts**: **smart `isNearBottom` + unread pill**, **zero-jump prepend via `ΔscrollHeight` in `useLayoutEffect`**, **order-independent `clientTempId` dedup across HTTP + WS**, and **colocated composer w/ IME safety + `role='log'`** — plus flagging `aspect-ratio` images & reconnect gap sync."
  },
  sources: [
    ["MDN: ARIA `role='log'` (Chat & Live Messages)", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role"],
    ["React Docs: `useLayoutEffect` (Pre-paint Scroll Adjustment)", "https://react.dev/reference/react/useLayoutEffect"],
    ["MDN: `KeyboardEvent.isComposing`", "https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing"]
  ],
  code: `// Order-independent optimistic reconciliation (handles HTTP-first OR WS-echo-first!)
function upsertMessage(messages, incoming) {
  const idx = messages.findIndex(
    (m) =>
      m.id === incoming.id ||
      (incoming.clientTempId && m.clientTempId === incoming.clientTempId)
  );
  if (idx !== -1) {
    const next = [...messages];
    next[idx] = { ...next[idx], ...incoming, status: incoming.status ?? 'sent' };
    return next;
  }
  return [...messages, { ...incoming, status: incoming.status ?? 'sent' }];
}

// Check if reader is close enough to bottom to auto-scroll cleanly
function isNearBottom(el, threshold = 100) {
  return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
}

// Zero-jump prepend scroll anchor (call inside useLayoutEffect right after prepending!)
function restoreScrollAfterPrepend(el, prevScrollHeight) {
  if (!el || prevScrollHeight == null) return;
  el.scrollTop += el.scrollHeight - prevScrollHeight;
}

// Composer key handler: Enter sends, Shift+Enter newline, IME safe!
function handleComposerKeyDown(e, onSend) {
  if (e.nativeEvent?.isComposing || e.isComposing) return;
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    onSend();
  }
}`,
  walk: [
    "`upsertMessage` checks **both `id` AND `clientTempId`** — whether the HTTP `POST` response or the WebSocket echo arrives first, the optimistic bubble updates in place with **zero duplicates**!",
    "`isNearBottom(el, 100)` guarantees incoming messages only auto-scroll users already near the bottom (otherwise show a floating unread pill).",
    "`restoreScrollAfterPrepend` runs inside **`useLayoutEffect`** so `el.scrollTop += el.scrollHeight - prevScrollHeight` happens **before paint** (zero visual jump!).",
    "`handleComposerKeyDown` separates `Enter` (send) from `Shift+Enter` (newline) while respecting CJK IME `isComposing`."
  ],
  blocks: {
    main: ["javascript", "Chat UI core helpers (reconcile, auto-scroll, prepend anchor, IME)"],
    intro: "Test the WS-echo-before-HTTP race right in Node JS to prove zero duplicate bubbles:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify zero duplicates even when WS echo beats HTTP response",
        cont: true,
        src: "let list = [];\nlist = upsertMessage(list, { id: 'tmp-1', clientTempId: 'tmp-1', text: 'Hi!', status: 'sending' });\n// WebSocket echo arrives FIRST with server id 'srv-42'!\nlist = upsertMessage(list, { id: 'srv-42', clientTempId: 'tmp-1', text: 'Hi!' });\n// HTTP POST response arrives SECOND with same server id 'srv-42'!\nlist = upsertMessage(list, { id: 'srv-42', clientTempId: 'tmp-1', text: 'Hi!' });\nconsole.log('Message count (MUST be 1):', list.length, '| item:', list[0]);",
        out: "Message count (MUST be 1): 1 | item: { id: 'srv-42', clientTempId: 'tmp-1', text: 'Hi!', status: 'sent' }",
        notes: [
          "Exact **1** message regardless of whether HTTP or WebSocket arrives first — zero duplicates ever!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "distFromBottom", label: "User distance from bottom (px)", min: 0, max: 600, step: 50, value: 300 },
      { id: "isOwn", label: "Who sent message? (1=me, 0=other)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const shouldScroll = v.isOwn === 1 || v.distFromBottom < 100;
      return shouldScroll
        ? `<b style="color:#4ade80">AUTO-SCROLL to bottom!</b> (${v.isOwn ? "User sent it themselves" : `Already near bottom: ${v.distFromBottom}px < 100px`})`
        : `<b>KEEP SCROLL POSITION!</b> User is reading history (${v.distFromBottom}px up) → show floating <b><code>↓ 1 new message</code></b> pill!`;
    }
  },
  exercises: [
    [
      "Why match BOTH `id` and `clientTempId`?",
      "User sends `'Hey'`. The WebSocket broadcast arrives in `20 ms`, and the HTTP `POST` resolves in `90 ms`. What happens if you only match `id`?",
      "Temp ID vs server ID.",
      "The temp bubble has `id: 'tmp-1'`, the WS echo has `id: 'srv-42'` — matching `id` alone **shows `'Hey'` twice!** Matching `clientTempId` reconciles both into 1 bubble."
    ],
    [
      "Prepend scroll anchor timing",
      "A dev restores `el.scrollTop += el.scrollHeight - prevH` inside **`useEffect`** instead of **`useLayoutEffect`**. What does the user see?",
      "When does browser paint run?",
      "A **1-frame jump/flicker** to the older top messages before snapping back down! Always adjust `scrollTop` inside **`useLayoutEffect`** (before paint!)."
    ],
    [
      "Why colocate `<MessageComposer />` state?",
      "Typing `'h'` in a chat app causes all 200 rendered message bubbles to lag. What's the 1-minute structural fix?",
      "State colocation.",
      "Move `const [draft, setDraft] = useState('')` into a standalone `<MessageComposer />` component so keystrokes never re-render the message list!"
    ]
  ],
  myths: [
    ["Always call `scrollIntoView()` on the latest message whenever `messages` changes.", "Terrible UX — rips users away while reading old messages! Check **`isNearBottom`** (or self-sent) first."],
    ["Offset pagination (`?page=2`) works fine for loading older chat messages.", "New messages shift every offset, returning **duplicate rows**! Always use **cursor pagination** (`?before=<id>`)."],
    ["Optimistic messages should just be deleted silently if the `POST` fails.", "Loses the user's message! Keep it visible with **`status: 'failed'`**, **Retry** (same `clientTempId`), and **Delete**."],
    ["HTTP response always arrives before the WebSocket echo.", "Networks reorder freely — reconcile **order-independently** on `id || clientTempId`!"],
    ["`Enter` should always send in a chat composer.", "Ignore `Shift+Enter` (newline) AND **`e.nativeEvent.isComposing`** (CJK IME typing)!"]
  ],
  mistakes: [
    "Unconditionally scrolling to bottom when another user sends a message.",
    "Adjusting prepend `scrollTop` inside `useEffect` instead of `useLayoutEffect` (flicker!).",
    "Omitting `clientTempId` (duplicate bubbles or double-POST on retry!).",
    "Keeping `draft` input state inside the parent `<Chat />` alongside `messages`."
  ],
  say: "A great chat UI nails three hard details: smart auto-scroll, zero-jump history prepends, and race-free optimistic send. On incoming messages from others, I check isNearBottom (scrollHeight - scrollTop - clientHeight < 100) and only auto-scroll if the user is already near the bottom — otherwise I keep their place and show a floating unread pill; own sends always scroll to bottom. When loading older messages with cursor pagination (?before=id), I capture prevScrollHeight and add scrollHeight - prevScrollHeight to scrollTop inside useLayoutEffect so there is zero visual jump. For optimistic sends, I assign a clientTempId UUID used as the server idempotency key, reconcile order-independently on id or clientTempId across both HTTP and WebSocket echoes to prevent duplicates, keep failures inline with Retry/Delete, colocate composer draft state, handle Enter/Shift+Enter/IME isComposing, and mark the list role='log' aria-live='polite'.",
  follow: [
    "Also remember to give image attachments explicit aspect-ratio boxes so late-loading photos don't expand scrollHeight after auto-scroll ran, and fetch missed messages since lastServerSeq whenever a sleeping laptop reconnects.",
    ["Why use **`useLayoutEffect`** for prepend scroll anchoring?", "Adjusting `scrollTop` runs synchronously **before the browser paints**, so prepending 30 older messages causes zero flicker."],
    ["How does `clientTempId` prevent duplicate messages?", "Both the server (idempotency key on Retry) and the client (`upsertMessage` matching `id || clientTempId` across HTTP and WS) recognize it as the exact same message."],
    ["Why use **cursor** pagination instead of offset pagination for older messages?", "New incoming messages shift offset boundaries and cause duplicate rows; a cursor (`before=<oldestId>`) stays anchored."],
    ["What's the trade-off of `flex-direction: column-reverse`?", "Gives free bottom-scroll anchoring, yet reverses DOM order vs visual order — watch screen-reader reading order and keyboard tabbing!"]
  ],
  check: [
    ["What formula checks if the user is near the bottom of a chat scroll container?", "`scrollHeight - scrollTop - clientHeight < threshold` (e.g. `100 px`)."],
    ["Which React hook applies `scrollTop += newScrollHeight - prevScrollHeight` with **zero flicker**?", "`useLayoutEffect` (before browser paint)."]
  ],
  quiz: [
    ["What ID reconciles an optimistic message cleanly across BOTH HTTP response and WebSocket echo?", "`clientTempId` (also sent as the server idempotency key!)."],
    ["What pagination strategy avoids duplicate rows when fetching older chat messages?", "**Cursor pagination** (`?before=<oldestId>`), never offset."],
    ["What should happen to a failed optimistic send?", "Keep it in place marked **`status: 'failed'`** with inline **Retry** (same `clientTempId`) and **Delete**."],
    ["Which ARIA role suits a chat message list?", "`role='log'` (with `aria-live='polite'`)."]
  ],
  keys: [
    "Auto-scroll **only when `isNearBottom` or self-sent** — else show **`↓ N new`** pill.",
    "Prepend older history (**cursor pagination!**): **`scrollTop += ΔscrollHeight`** in **`useLayoutEffect`**.",
    "Optimistic send: **`clientTempId`** reconciles **HTTP + WS echoes** (0 dup!) + Retry/Delete.",
    "Colocate `<MessageComposer />`, guard **IME `isComposing`**, use **`role='log' aria-live='polite'`**."
  ],
  moreKeys: [
    "Give chat images explicit `aspect-ratio` so late loads never push the bottom off-screen.",
    "Resync missed messages (`after=<lastSeq>`) on reconnect / tab wake."
  ],
  rule: "Never yank readers from history, anchor prepends before paint, and reconcile every send by `clientTempId`.",
  portal: {
    good: [
      "`isNearBottom` auto-scroll (+ unread pill), prepend `scrollTop += ΔscrollHeight` in `useLayoutEffect`.",
      "Optimistic send w/ `clientTempId` (dedups HTTP + WS + safe Retry), cursor paging, IME-safe composer."
    ],
    code: {
      lang: "javascript",
      tags: ["react", "ui", "async"],
      src: "if (el && prevH != null) el.scrollTop += el.scrollHeight - prevH; // useLayoutEffect!"
    }
  }
});
