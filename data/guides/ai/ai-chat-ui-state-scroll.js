registerGuide("ai-chat-ui-state-scroll", {
  id: "ai-chat-ui-state-scroll",
  track: "ai",
  order: 3,
  level: "Medium",
  title: "Building a chat interface: message state, stop, retry, regenerate and scrolling",
  concepts: ["ai", "state", "ux", "react"],
  goal: "You will be able to engineer a **ChatGPT/Claude-grade chat UI** — **clean message state machine (`pending | streaming | done | stopped | error`), smart stick-to-bottom auto-scroll (never fight the user reading above!), optimistic user sends, Stop/Retry/Regenerate without duplicate messages, keyboard composer UX, and virtualizing long threads**!",
  expects: "Classic hands-on AI product engineering question! Interviewers immediately test **stick-to-bottom scroll logic (`atBottom` threshold — stop hijacking scroll when the user scrolls up!)**, **explicit message status states**, **preventing duplicate messages on Retry / Regenerate**, **IME-safe `Enter` vs `Shift+Enter`**, and **persisting drafts + handling concurrent Stop→Send races**!",
  ask: [
    "How do you model **message state** in an AI chat interface with **Stop, Retry, and Regenerate**?",
    "How do you implement **auto-scroll while streaming** *without* ripping the screen away when the user scrolls up?",
    "What subtle bugs break **composer keyboard UX**, **Regenerate**, and **long conversations**?"
  ],
  words: [
    ["Message state machine", "Per-message status: **`queued | streaming | complete | stopped | error`** — never scattered booleans (`isLoading && !isStopped && ...`)!"],
    ["Stick-to-bottom auto-scroll", "Auto-scrolls to newest token **ONLY while the user is near the bottom** (e.g. `<= 80px`); pause the instant they scroll up!"],
    ["Scroll threshold (`distanceFromBottom`)", "`scrollHeight - scrollTop - clientHeight <= 80` — true means *follow stream*; false means *show floating 'Jump to latest ↓' button*!"],
    ["Optimistic user message", "Renders user's message with a **`clientId`** immediately on Enter — marks **`Failed · Retry`** (keeps text!) if network drops!"],
    ["Regenerate semantics", "Creates a **new assistant version (`branch` or replace target)** using the **same preceding user prompt** — **NEVER duplicates the user prompt!**"],
    ["Retry failed prompt", "Re-submits using the **same `clientId` / `Idempotency-Key`** so a flaky retry never inserts two identical messages."],
    ["Run ID (`activeRunId`) race guard", "Incrementing run token per Send/Regenerate — clicking **Stop** then immediately **Send** must NEVER let old stream's trailing chunk corrupt the new reply!"],
    ["IME composition trap (`isComposing`)", "Pressing **`Enter` to confirm a Japanese/Chinese/Korean word** must **NOT** submit the chat! Check **`!e.nativeEvent.isComposing`**!"],
    ["`Enter` vs `Shift+Enter`", "`Enter` sends; `Shift+Enter` inserts a newline; auto-growing `<textarea>` capped at max height."],
    ["`overflow-anchor: none`", "Prevents browser scroll-anchoring quirks fighting your stick-to-bottom logic while streaming."],
    ["Draft persistence", "Saving unsent composer text per `conversationId` in memory/`localStorage` (switch threads without losing half-typed prompts!)."],
    ["Memoized past messages", "While message #42 streams, **messages #1–#41 must NOT re-render** (`React.memo`) — massive INP/CPU win!"]
  ],
  like: [
    "Reading a live sports ticker while deciding whether to flip back up to the replay",
    "Never let a chat window yank the newspaper out of your hands while you're re-reading paragraph 2!",
    [
      ["Stick-to-bottom (`<= 80px`)", "If you're watching the bottom edge, follow automatically; the instant you scroll up, **freeze right where you are** and show **`↓ Jump to latest`**!"],
      ["`activeRunId` race guard", "Tagging every new reply with a **fresh ticket #** so yesterday's stopped answer can't scribble onto today's reply!"],
      ["Memoized old messages", "Keeping finished pages **laminated** so only the **one active streaming page** re-renders!"]
    ]
  ],
  flow: [
    "**Submit (`Enter` & `!e.isComposing`):** append optimistic user msg (`clientId`) + empty assistant slot (`status: 'streaming'`, **`activeRunId++`**)",
    "**While streaming:** append buffered deltas **only if `runId === activeRunId`**; **only memoized active bubble re-renders**; stick-to-bottom **ONLY if `atBottom`!**",
    "**User scrolls up mid-stream:** set `follow = false` immediately → show floating **`↓ Latest`** pill (zero scroll fight!)",
    "**Stop / Error:** abort `controller`, set **`status: 'stopped' | 'error'`**, **keep partial text**, show **`Retry` / `Continue`**",
    "**Regenerate:** replace/version assistant slot **from preceding user prompt** (never duplicate user message!) + keep **branch history** (`< 2 / 3 >`) optional!"
  ],
  who: ["Message FSM", "Stick-to-bottom (`80px`)", "`activeRunId` guard", "IME `!isComposing`", "Memo old bubbles"],
  read: "**Follow the user — never fight their scroll**, guard every stream with **`activeRunId`**, handle **IME `isComposing`**, **memoize finished messages**, and make **Retry/Regenerate idempotent**!",
  explain: [
    "Three subtle bugs immediately separate a toy AI demo from a polished chat UI: **(1) Scroll hijacking** — calling `scrollIntoView()` on every streamed token rips the screen away when a user scrolls up to re-read an earlier snippet! Track **`distanceFromBottom = scrollHeight - scrollTop - clientHeight <= 80`**. Follow new tokens **only while `follow === true`**; the moment the user scrolls upward, pause auto-scroll and show a calm floating **`↓ Jump to bottom`** button!",
    "**(2) Stream race conditions (`Stop → Send`!)** — every message carries an explicit status (`pending | streaming | complete | stopped | error`) and every stream gets a unique **`runId`**. If a user hits **Stop** and immediately fires a new **Send** (or **Regenerate**), any late chunk from the cancelled stream sees `runId !== activeRunId` and gets **dropped immediately**! Make **Retry** reuse the same `clientId` (no duplicate user messages!) and **Regenerate** re-run the *same preceding user message* (never pushing a duplicate user turn!).",
    "**(3) Performance & keyboard polish** — while token #400 streams into the last message, **wrap finished messages in `React.memo`** so messages #1–#39 don't re-parse markdown 60 times a second! In the composer, support `Enter` to send / `Shift+Enter` for newline, **check `!e.nativeEvent.isComposing`** so CJK IME users don't accidentally send half-finished words, persist unsent drafts per conversation, and **virtualize** threads past ~100–200 messages."
  ],
  steps: [
    [
      "Model each message with an **explicit status enum**",
      "`{ id, clientId, role, content, status: 'pending' | 'streaming' | 'complete' | 'stopped' | 'error', error? }`.",
      "Makes rendering Stop, Retry, Regenerate, and Copy buttons trivial with zero impossible boolean states!"
    ],
    [
      "Guard every stream with **`AbortController` + `activeRunId`**",
      "Increment `activeRunId` on every Send/Regenerate/thread switch; ignore deltas/errors/finally updates if `myRunId !== activeRunId`!",
      "Prevents late chunks from a stopped thread from **corrupting a brand-new conversation**!"
    ],
    [
      "Implement **polite stick-to-bottom scrolling**",
      "On scroll event, compute `atBottom = scrollHeight - scrollTop - clientHeight <= 80`. Auto-scroll **only if `atBottom` was true**; else show **`↓ Jump to latest`**.",
      "Never fights a reader copying code from 3 messages above while the bottom keeps streaming!"
    ],
    [
      "Make **Stop, Retry & Regenerate** clean & duplicate-free",
      "**Stop:** abort + keep partial text (`status: 'stopped'`). **Retry:** reuse `clientId`. **Regenerate:** replace/branch assistant reply from the **preceding user message** (don't append another user message!).",
      "Keeps conversation history clean so the LLM doesn't receive duplicated prompts!"
    ],
    [
      "Nail **composer UX (`isComposing`!)** & draft saving",
      "`Enter` sends only if **`!e.shiftKey && !e.nativeEvent.isComposing`**! Disable double-send while starting; save drafts per `conversationId`; auto-focus cleanly.",
      "Prevents sending half-typed Japanese/Chinese/Korean words and never loses drafts when switching chats!"
    ],
    [
      "Keep long chats fast (**`React.memo` + virtualization**)",
      "Memoize completed `<MessageBubble />`s so only the **single streaming message** re-renders; virtualize threads `> 100` messages (or paginate older history upward with scroll anchoring!).",
      "Keeps the **Stop** button & scrolling silky at 60 fps even on 3,000-word replies!"
    ]
  ],
  detail: {
    gives: "Calm, responsive, race-free chat UX matching best-in-class AI assistants.",
    not: "Don't virtualize poorly with broken anchor scrolling — keep completed messages memoized first, then add height-cached virtualization for very long threads."
  },
  tables: [
    {
      at: 4,
      title: "Chat actions and exact state-machine behavior",
      head: ["Action", "Appends user msg?", "Network effect", "Message state outcome"],
      rows: [
        ["**Send**", "Yes (optimistic `clientId`)", "`POST /api/chat` stream", "`streaming → complete`"],
        ["**Stop**", "No", "`controller.abort()` (+ server cancel!)", "`stopped` (**keeps partial!**)"],
        ["**Retry** (failed send)", "**No** (reuses `clientId`!)", "Re-sends same request", "`streaming → complete`"],
        ["**Regenerate**", "**No** (uses prior user turn!)", "New completion for last prompt", "Replaces or adds **branch `< 2/2 >`**"]
      ],
      note: "Notice **Regenerate** & **Retry** NEVER duplicate the user's message inside history!"
    }
  ],
  more: {
    3: {
      how: "Test this **exact stick-to-bottom threshold check** in Node/Console:",
      lang: "js",
      code: "function shouldAutoScroll({ scrollHeight, scrollTop, clientHeight }, threshold = 80) {\n  const distance = scrollHeight - scrollTop - clientHeight;\n  return { stick: distance <= threshold, distance };\n}\nconsole.log('at bottom:', shouldAutoScroll({ scrollHeight: 1000, scrollTop: 580, clientHeight: 400 }));\nconsole.log('scrolled up:', shouldAutoScroll({ scrollHeight: 1000, scrollTop: 200, clientHeight: 400 }));",
      out: "at bottom: { stick: true, distance: 20 }\nscrolled up: { stick: false, distance: 400 }",
      see: "When user scrolls `400px` up to read code, **`stick: false`** freezes the viewport and shows **`↓ Jump to latest`**!",
      trade: "When the **user themselves** sends a brand-new message, explicitly reset **`stick = true`** and scroll down!"
    }
  },
  staff: [
    "**Don't forget `e.nativeEvent.isComposing`!** It's one of the most common real-world chat bugs reported by Japanese, Chinese, and Korean users — hitting Enter to accept an IME candidate prematurely fires the prompt!",
    "**Keep scroll stable when switching threads:** cancel active stream cleanly on thread change (`activeRunId++`!), reset/restore scroll position, and guard against Thread A's response painting inside Thread B!",
    "**Disable Copy/Feedback on half-streamed messages?** Or allow **Copy partial** cleanly, while showing **Thumbs up/down & Regenerate** once `status !== 'streaming'`!",
    "**Keyboard & screen-reader polish:** `Escape` stops streaming (optional), focus stays cleanly in composer or returns logically, and avoid `aria-live` screaming every single streamed word."
  ],
  deeper: {
    titles: [
      "Stick-to-bottom auto-scroll + **`↓ Jump to latest`** pill",
      "**`activeRunId`** preventing `Stop → Send` & thread-switch leaks",
      "IME **`isComposing`** trap on `Enter` vs `Shift+Enter`",
      "Memoizing finished bubbles + branching Regenerate (`< 1 / 2 >`)"
    ],
    next: ["streaming", "rendering-model-output-safely", "ai-latency-cost-a11y-eval"]
  },
  practice: {
    title: "Chat UI golden rules",
    after: 1,
    points: [
      ["Explicit states + `runId`", "`pending|streaming|complete|stopped|error` + ignore stale `runId` chunks."],
      ["Polite auto-scroll", "Stick only when **`distance <= 80px`**; pause & show **`↓ Latest`** when scrolled up."],
      ["Duplicate-free & fast", "IME `!isComposing`, memoize old bubbles, **Regenerate** never duplicates user msg!"]
    ]
  },
  senior: {
    layers: {
      title: "AI chat UI architecture",
      head: ["Concern", "Implementation", "Bug prevented"],
      rows: [
        ["Message state", "Explicit status enum + `clientId`", "Impossible boolean soup & dupes"],
        ["Fast Stop → Send", "`AbortController` + **`activeRunId`**", "Old chunks corrupting new reply"],
        ["Streaming scroll", "Sticky `distance <= 80px` + pill", "Yanking screen away while reading"],
        ["Composer keyboard", "`!e.shiftKey && !e.nativeEvent.isComposing`", "CJK IME premature sends"],
        ["Render perf", "`React.memo` on finished messages", "Lagging Stop button on long chats"]
      ],
      note: "Always reset `stick = true` when the **user explicitly clicks Send**!"
    },
    groups: [
      [
        "Non-obvious UX bug",
        [
          ["Thread-switch stream leak", "User hits Send in Chat A, switches immediately to Chat B — without **`activeRunId`** + abort/keyed state, Chat A's tokens stream **right into Chat B!**"]
        ]
      ]
    ],
    measure: [
      "**Track:** frame drops / INP during long streaming replies, Stop-to-cancel latency, Retry success rate, and scroll-away rate."
    ],
    code: {
      lang: "js",
      src: "if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {\n  e.preventDefault();\n  submitPrompt();\n}",
      see: "Handles `Enter` submit, `Shift+Enter` newline, **AND** Japanese/Chinese/Korean **IME composition** cleanly!"
    },
    add: "Senior engineers model an **explicit message FSM + `activeRunId` race guard**, implement **polite `distance <= 80px` stick-to-bottom scrolling**, catch the **IME `isComposing` bug**, handle **thread-switch stream leaks**, make **Retry/Regenerate duplicate-free**, and **memoize completed messages**."
  },
  sources: [
    ["MDN: `KeyboardEvent.isComposing` (IME safety)", "https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing"],
    ["MDN: CSS `overflow-anchor` (scroll anchoring)", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor"]
  ],
  code: `// Focused chat run-id & regenerate state reducer (zero dupes, zero stale leaks!)
function createChatController() {
  let runId = 0;
  let messages = [];

  return {
    send(text, clientId) {
      const myRun = ++runId;
      messages = [
        ...messages,
        { id: clientId, role: "user", content: text, status: "complete" },
        { id: "a-" + myRun, role: "assistant", content: "", status: "streaming", runId: myRun },
      ];
      return myRun;
    },
    appendDelta(targetRun, delta) {
      if (targetRun !== runId) return false; // stale cancelled run -> ignore!
      messages = messages.map(m =>
        m.runId === targetRun ? { ...m, content: m.content + delta } : m
      );
      return true;
    },
    regenerate() {
      const lastUser = [...messages].reverse().find(m => m.role === "user");
      if (!lastUser) return null;
      const myRun = ++runId;
      // Drop old trailing assistant reply instead of duplicating user prompt!
      const base = messages[messages.length - 1]?.role === "assistant" ? messages.slice(0, -1) : messages;
      messages = [...base, { id: "a-" + myRun, role: "assistant", content: "", status: "streaming", runId: myRun }];
      return myRun;
    },
    getMessages: () => messages,
  };
}

const chat = createChatController();
const r1 = chat.send("Hi!", "u1");
chat.appendDelta(r1, "Hello");
const r2 = chat.regenerate();
console.log("stale delta dropped:", chat.appendDelta(r1, " LATE_GARBAGE"));
chat.appendDelta(r2, "Hey there!");
console.log("count:", chat.getMessages().length, "reply:", chat.getMessages()[1].content);`,
  walk: [
    "`targetRun !== runId` drops **`LATE_GARBAGE`** from the superseded stream automatically!",
    "`regenerate()` replaces the trailing assistant reply **without duplicating the user message**!",
    "Every message holds a clean **`status`** enum (`complete | streaming | stopped | error`).",
    "In React, wrap completed `<MessageBubble />` components in **`React.memo`** so only the active bubble re-renders!"
  ],
  blocks: {
    main: ["js", "Chat controller with activeRunId guard & clean Regenerate"],
    intro: "Compare the **exact IME-safe `onKeyDown` handler** every chat composer should use:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "IME-safe Enter vs Shift+Enter composer handler",
        src: "function shouldSendOnKey({ key, shiftKey, isComposing }) {\n  return key === 'Enter' && !shiftKey && !isComposing;\n}\nconsole.log('normal Enter:', shouldSendOnKey({ key: 'Enter', shiftKey: false, isComposing: false }));\nconsole.log('IME confirm:', shouldSendOnKey({ key: 'Enter', shiftKey: false, isComposing: true }));",
        out: "normal Enter: true\nIME confirm: false",
        notes: [
          "Prevents accidentally sending unfinished Japanese/Chinese/Korean words!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "distBottom", label: "Pixels scrolled up from bottom", min: 0, max: 400, value: 0 },
      { id: "ime", label: "IME composing? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "stale", label: "Old cancelled stream chunk? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.stale) return "<b style='color:#4ade80'>DROPPED!</b> <code>targetRun !== activeRunId</code> — old chunk cannot corrupt the new reply or thread!";
      if (v.ime) return "<b style='color:#fbbf24'>IME GUARDED:</b> <code>Enter</code> confirms IME word instead of prematurely firing the prompt!";
      return v.distBottom <= 80
        ? `<b style='color:#4ade80'>STICK-TO-BOTTOM (${v.distBottom}px):</b> Follows streamed tokens smoothly!`
        : `<b style='color:#60a5fa'>PAUSED (${v.distBottom}px up):</b> Respects reader's spot &amp; shows floating <code>↓ Jump to latest</code> button!`;
    }
  },
  exercises: [
    [
      "A user scrolls up to copy code while the AI is still streaming — and **every new token yanks them back to the bottom**. How do you fix it?",
      "Check scroll distance before scrolling.",
      "Sticky threshold.",
      "Track **`distance = scrollHeight - scrollTop - clientHeight`**. Auto-scroll **only when `distance <= 80px`**; when scrolled up, freeze and show a floating **`↓ Jump to latest`** button!"
    ],
    [
      "Why do Japanese/Chinese users complain your chat **randomly sends half-finished sentences** when pressing `Enter`?",
      "What keyboard event property signals IME selection?",
      "`isComposing`!",
      "Pressing `Enter` confirms an IME character candidate — guard with **`!e.nativeEvent.isComposing`**!"
    ],
    [
      "User clicks **Stop**, then immediately clicks **Send**. A split second later, a leftover token from reply #1 appears inside reply #2. What's the fix?",
      "Tag every run.",
      "`activeRunId`.",
      "Assign an incrementing **`activeRunId`** on every Send/Regenerate/thread switch, and **ignore chunks where `chunkRunId !== activeRunId`**!"
    ]
  ],
  myths: [
    ["Call `bottomRef.scrollIntoView()` on every streamed token.", "False — **hijacks scroll** whenever a user reads earlier text! Use **`distance <= 80px`** stick-to-bottom."],
    ["`e.key === 'Enter' && !e.shiftKey` is all a chat box needs.", "False — breaks **Japanese/Chinese/Korean IME** typing! Always check **`!e.nativeEvent.isComposing`**."],
    ["`Regenerate` just calls `send(lastUserPrompt)` again.", "False — appends a **duplicate user bubble** into the chat history! Replace/branch only the **assistant slot**."],
    ["Re-rendering the whole message array on every token is fine.", "False — re-parses old markdown blocks 60×/sec! Wrap finished bubbles in **`React.memo`**."],
    ["One global `isLoading` boolean handles chat state cleanly.", "False — leads to impossible states; use an **explicit per-message `status` enum**!"]
  ],
  mistakes: [
    "Losing unsent composer drafts when switching between conversations.",
    "Letting Chat A's late stream chunks write into Chat B after switching threads.",
    "Using raw `overflow-anchor: auto` fighting custom stick-to-bottom logic.",
    "Wiping failed user prompts from the screen instead of offering Retry."
  ],
  say: "When building an AI chat interface, I model each message with an explicit status state machine — pending, streaming, complete, stopped, or error — and assign every Send, Regenerate, or thread switch a unique activeRunId alongside AbortController so stale chunks from a cancelled run or previous conversation can never bleed into the current reply. For scrolling, I never yank the user down unconditionally; I compute distance from bottom and stick only within roughly 80 pixels, pausing immediately when the user scrolls up and surfacing a floating 'Jump to latest' button, while explicitly resetting stick-to-bottom on a new user send. Retry reuses the same clientId so flaky retries never duplicate messages, and Regenerate re-runs from the preceding user prompt without appending a second user bubble. In the composer, Enter submits only when Shift isn't held and isComposing is false so CJK IME users aren't cut off, drafts persist per conversation, and completed messages are wrapped in React.memo so only the single active streaming bubble re-renders.",
  follow: [
    "For very long threads past 100 to 200 messages, I add height-cached virtualization while keeping completed bubbles memoized so the Stop button stays instant even on huge outputs.",
    ["Difference between **Retry** and **Regenerate**?", "**Retry** repeats a **failed** turn using the same `clientId`; **Regenerate** asks for a **fresh assistant answer** to the preceding user prompt (replacing or branching it, never duplicating the user message!)."],
    ["What if the user **sends a new message while scrolled far up**?", "Explicitly set **`stick = true`** and smoothly scroll down to show their newly sent message + incoming reply!"],
    ["Why **persist drafts per `conversationId`**?", "Users switching threads to copy context shouldn't lose a 4-paragraph prompt sitting in the input box."],
    ["Why wrap finished messages in **`React.memo`**?", "Prevents re-running heavy markdown/syntax-highlighting parsers on 40 unchanged old bubbles 60 times a second!"]
  ],
  check: [
    ["When should a streaming chat UI **auto-scroll to the bottom**?", "ONLY when the user is already **near the bottom** (e.g. `distance <= 80px`) — or right when **they** send a new message!"],
    ["Which keyboard property prevents **CJK IME confirmation** from prematurely sending?", "**`!e.nativeEvent.isComposing`**!"]
  ],
  quiz: [
    ["What prevents a **cancelled old stream** from appending into a new Send/Regenerate?", "An incrementing **`activeRunId`** guard (drop chunks where `runId !== activeRunId`)!"],
    ["Should **Regenerate** append another copy of the user's message?", "**No** — re-use the **preceding user prompt** and replace or branch the assistant message!"],
    ["How do you stop **40 old messages** from hurting streaming frame rate?", "Wrap completed bubbles in **`React.memo`** (plus `rAF` batching + virtualization on huge threads!)."],
    ["What UI control should appear when the user **scrolls up during streaming**?", "A floating **`↓ Jump to latest`** button!"]
  ],
  keys: [
    "**Message FSM + `activeRunId`:** explicit statuses + drop late chunks after Stop/Regenerate/thread switch.",
    "**Polite stick-to-bottom:** follow only when **`distance <= 80px`**; show **`↓ Jump to latest`** when up.",
    "**Clean actions:** **Retry** reuses `clientId`; **Regenerate** never duplicates user message.",
    "**Polish & perf:** **`!e.nativeEvent.isComposing`**, per-thread drafts, **`React.memo`** on finished bubbles!"
  ],
  moreKeys: [
    "Consider `overflow-anchor: none` if browser scroll anchoring fights streaming.",
    "Allow copying partial answers even after `stopped` / `error`."
  ],
  rule: "Never hijack the reader's scroll, never duplicate prompts on retry, and tag every stream so stale tokens die silently.",
  portal: {
    good: [
      "Explicit message FSM + **`activeRunId`** race guard; **stick-to-bottom** only when `distance <= 80px` (+ `↓ Latest` pill!).",
      "**IME `!e.nativeEvent.isComposing`**, Retry reuses `clientId`, Regenerate never duplicates user msg, **`React.memo`** old bubbles!"
    ],
    code: {
      lang: "js",
      tags: ["ai", "state", "react"],
      src: "const stick = scrollHeight - scrollTop - clientHeight <= 80;\nif (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send();"
    }
  }
});
