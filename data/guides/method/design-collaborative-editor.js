registerGuide("design-collaborative-editor", {
  id: "design-collaborative-editor",
  track: "method",
  order: 8,
  level: "Hard",
  title: "Design a real-time collaborative editor: OT vs CRDT, presence and undo",
  concepts: ["system-design", "realtime", "algorithms", "offline"],
  goal: "You will be able to **architect a Google Docs / Notion / Figma-style real-time collaborative editor** — comparing **OT (Operational Transformation)** vs **CRDT (Conflict-free Replicated Data Types)** clearly with real trade-offs, designing **ephemeral presence & live cursors (awareness)**, solving **per-user Undo/Redo** (never undoing a teammate's text!), and covering **offline edits, compaction/snapshots, and rich-text formatting**!",
  expects: "The pinnacle Hard/Staff frontend system design interview! Interviewers test **deep clarity without hand-waving**: show **the exact classic `'abc'` concurrent-index collision** (`insert(0,'X')` vs `delete(2)`!), compare **OT (central server, compact memory)** vs **CRDT (peer/offline-first, tombstones/metadata bloat)**, keep **presence ephemeral & throttled**, and nail **per-user Undo/Redo**!",
  ask: [
    "Why do naive raw index operations (`insert(pos, char)`) **corrupt** a document when two users type simultaneously?",
    "Compare **OT (Operational Transformation)** vs **CRDT** — when do you pick each?",
    "How do you render **live cursors & selections (presence)** for 50 users without melting CPU or polluting the DB?",
    "Why does a **plain global Undo stack** break in a collaborative editor — and how do you fix it?"
  ],
  words: [
    ["Eventual convergence", "The core guarantee: once all operations arrive (in *any* network order!), **every collaborator sees the exact same document!**"],
    ["Index-shift collision", "Doc `'abc'`: Alice inserts `'X'` at `0` (`'Xabc'`); Bob concurrently deletes index `2` (meaning `'c'`). Without OT/CRDT, Bob's `delete(2)` removes **`'b'`** instead of `'c'`!"],
    ["**OT** (Operational Transformation)", "Transforms incoming operation indices against concurrent server-ordered ops (`delete(2)` → `delete(3)`!). Requires a **central authoritative server**; super compact storage (Google Docs!)."],
    ["**CRDT** (Conflict-free Replicated Data Type)", "Assigns every character/node a **globally unique immutable ID** (e.g. `{ clientId, clock }`) linked to its neighbor — merges **commutatively** with **NO central transform server** (Yjs, Automerge, Figma!)."],
    ["Tombstone (CRDT delete)", "Marking deleted characters hidden instead of removing them — keeps concurrent anchors valid, **but causes metadata/memory growth** without periodic compaction/GC!"],
    ["Presence / Awareness", "**Ephemeral** live state: remote cursor position, selection highlight, user name/color, *'typing...'* — **throttled (`50–100 ms`), NEVER persisted in DB, short TTL**!"],
    ["Relative cursor anchor", "Attaching remote cursors to a **CRDT character ID / transformed position** (NOT a raw integer index!) so typing above Bob's cursor slides Bob's caret smoothly!"],
    ["Per-user Undo / Redo", "Undoing **strictly your own operations** (inverting your local edit *and* transforming it through teammates' newer edits — or inverting your CRDT item IDs!), **never** reverting someone else's paragraph!"],
    ["Snapshot + Op Log compaction", "Periodically persisting a flattened document snapshot so opening a 2-year-old doc doesn't replay **500,000 tiny keystroke ops**!"],
    ["Rich-text / tree conflict", "Concurrent bolding (`<b>`) + splitting a paragraph + deleting text is *much* harder than plain text — reuse battle-tested engines (**ProseMirror/Tiptap + Yjs**, **Lexical + Yjs**)!"],
    ["WebSocket + IndexedDB persistence", "Real-time delta sync over WebSocket; local Yjs/CRDT state persisted in **IndexedDB** for instant offline boot & conflict-free reconnect merges!"],
    ["Access control (AuthZ)", "Enforcing read/write permissions **on the server** for every WS room join & incoming op (viewers can receive ops & presence, never mutate!)."]
  ],
  like: [
    "Two editors correcting the same printed manuscript in different cities",
    "One story makes OT vs CRDT click forever!",
    [
      ["Naive raw index (`delete(2)`)", "Alice adds a word at the start; Bob says *'erase letter #2'* — erasing the **wrong letter!**"],
      ["**OT** (one central chief editor)", "The chief editor shifts Bob's instruction forward (*'since Alice added 1 letter, erase letter #3 instead!'*) — neat & tiny, needs the **one chief editor**!"],
      ["**CRDT** (permanent serial number on every letter)", "Every letter has its own **unique barcode**. Bob says *'delete barcode `B-7`'* — unambiguous **even offline, in any arrival order, with zero central boss!**"]
    ]
  ],
  flow: [
    "**1. Local edit** -> apply optimistically (**`0 ms`**) -> save delta to **IndexedDB** -> send op over **WebSocket**",
    "**2. Convergence engine:** **OT** (central server transforms indices) **OR** **CRDT** (unique char IDs merge offline-safe!)",
    "**3. Presence / Awareness:** throttle live cursors (`50–100 ms`), **ephemeral Redis/RAM only**, anchor by **char ID**, expire on disconnect!",
    "**4. Per-user Undo:** invert **only my ops** (ignore teammates' edits!), push inverse as a normal collaborative op!",
    "**5. Scale & Persist:** periodic **flattened snapshots** + op log compaction + **server AuthZ** on every op!"
  ],
  who: ["index collision", "**OT** vs **CRDT**", "tombstone GC", "ephemeral cursors", "per-user Undo"],
  read: "Guarantee **eventual convergence** with **OT** (central server, lean RAM) or **CRDT** (offline-first, unique IDs + compaction), keep **presence ephemeral & throttled**, and build **per-user Undo** — never a global stack!",
  explain: [
    "First prove **why naive edits break** with a 3-letter example: doc is **`'abc'`**. Alice inserts `'X'` at index `0` (`'Xabc'`); concurrently Bob deletes index `2` (intending **`'c'`**). Applying Bob's raw `delete(2)` to `'Xabc'` deletes **`'b'`** instead (`'Xac'`) — **divergent, corrupted document!**",
    "**Two proven solutions:** **(1) OT (Operational Transformation — Google Docs):** a **central server** orders operations and **transforms** indices against concurrent ops (`delete(2)` transformed past `insert(0, 'X')` becomes **`delete(3)`** → both see **`'Xab'`**!). Very compact storage and proven for central cloud docs — *but* transform math gets notoriously buggy with rich-text trees + offline branches. **(2) CRDT (Conflict-free Replicated Data Types — Yjs, Automerge, Figma):** every character/element gets a **globally unique immutable ID** (`clientId:clock`) referencing its predecessor; merging is mathematically **commutative, associative, and idempotent** — works **offline-first, peer-to-peer, and zero central transform locks!** Trade-off: **tombstones & metadata bloat** (solved with compact encoding like Yjs + periodic snapshots!).",
    "Finish the 3 production pillars: **(a) Presence / Live cursors** — **ephemeral**, throttled **`50–100 ms`**, **zero DB writes**, anchored to **relative char IDs** (not raw indices!), rendered in a CSS overlay layer (`transform: translate3d`) above the editor; **(b) Per-user Undo** — tracks **only local user's ops** and emits their inverse as a *new* forward op (never wipes a teammate's paragraph!); **(c) Reuse battle-tested libraries** (ProseMirror/Tiptap/Lexical + **Yjs** — never hand-roll rich-text OT/CRDT math from scratch!)."
  ],
  steps: [
    [
      "Clarify scope, rich text, offline & max collaborators",
      "Key questions: *Plain text or rich text/blocks?*, *Offline edits required?*, *5–50 live editors or 5,000 viewers?*, *Version history & comments?* — drives **OT vs CRDT** immediately!",
      "Offline editing and rich text decide which method fits, so the answers shape everything else."
    ],
    [
      "Prove convergence with the `'abc'` concurrent-edit trace",
      "Show **`insert(0, 'X')` vs `delete(2)`** converging to **`'Xab'`** under OT (`delete(2)` → `delete(3)`) **and** under CRDT (unique IDs `{a:1, b:2, c:3}` → `'c'` deleted by ID `{c:3}` regardless of order!).",
      "Instant Staff-level credibility in 60 seconds."
    ],
    [
      "Choose **OT vs CRDT** explicitly (with trade-offs!)",
      "Pick **CRDT (e.g. Yjs)** for **offline-first, simpler multi-writer merge correctness, fast modern ecosystem (`Tiptap`/`Lexical`)**. Pick **OT** when a **single central server** is guaranteed and **ultra-compact memory / mature server history** dominates.",
      "Both can work. The interviewer wants to hear what you give up with your choice."
    ],
    [
      "Design Ephemeral **Presence & Live Cursors**",
      "Separate durable doc channel from **ephemeral awareness channel** (RAM/Redis, **never Postgres**!). Throttle cursor sends to **`50–100 ms`**, expire stale cursors after `10–30 s` silence, anchor selections to **relative CRDT IDs** (so typing above doesn't shift Bob's cursor!), and render cursors on a lightweight overlay via **`transform`** (zero doc re-renders!).",
      "Cursor positions change all the time and lose their value in seconds, so storing them is a waste."
    ],
    [
      "Solve **Per-User Undo / Redo** (NOT a global stack!)",
      "If Alice types `'A'`, Bob types `'B'`, and Alice hits `Cmd+Z`: Alice **must undo `'A'` ONLY** and keep `'B'`! Store each user's own operations/IDs; Undo computes the **inverse op** and broadcasts it as a normal collaborative edit (so everyone converges cleanly!).",
      "Nobody expects Undo to remove another person's work."
    ],
    [
      "Compaction, Offline Storage, Permissions & Observability",
      "Persist CRDT state updates in **IndexedDB** (offline boot!). Periodically compact **op log → binary snapshot** so loading old docs is `< 100 ms` (not replaying 500k ops!). Enforce **room-level AuthZ on the server** (viewers receive updates, writes rejected!). Track: sync latency p95, doc load time, snapshot size, reconnect convergence errors (`0`!).",
      "A document collects changes for years, so without clean-up it opens more slowly every month."
    ]
  ],
  detail: {
    gives: "Mathematically guaranteed convergence across simultaneous edits & offline reconnects, silky 60 fps remote cursors, and safe per-user Undo.",
    not: "Don't hand-roll rich-text OT/CRDT algorithms in production — **ProseMirror/Tiptap/Lexical + Yjs** handle subtle formatting,IME, selection, and tombstone compression!"
  },
  tables: [
    {
      at: 3,
      title: "OT vs CRDT head-to-head comparison",
      head: ["Dimension", "**OT** (e.g. Google Docs)", "**CRDT** (e.g. Yjs, Automerge, Figma)"],
      rows: [
        ["**Central server required?**", "**Yes** (authoritative op order)", "**No** (works P2P & offline easily!)"],
        ["**Offline multi-edit merge**", "Hard (needs complex rebase)", "**Native (commutative!)**"],
        ["**Memory / Metadata cost**", "**Low** (lean ops)", "Higher (IDs + **tombstones**; Yjs compresses well!)"],
        ["**Transform math bugs**", "Notoriously tricky for trees/rich text", "**Proven mathematical convergence**"],
        ["**Great production fit**", "Centralized cloud docs, strict server", "**Offline-first, whiteboards, rich-text web apps**"]
      ],
      note: "State **which you choose + why + what would change your mind** (e.g. choosing Yjs CRDT for offline-first + Tiptap ecosystem, switching to server-authoritative OT/state if doc size exceeds CRDT memory limits!)."
    }
  ],
  more: {
    2: {
      how: "Verify the classic **`'abc'`** concurrent index-shift bug vs **OT transform** in Node JS:",
      lang: "js",
      code: "const applyInsert = (s, pos, ch) => s.slice(0, pos) + ch + s.slice(pos);\nconst applyDelete = (s, pos) => s.slice(0, pos) + s.slice(pos + 1);\n\nconst aliceDoc = applyInsert('abc', 0, 'X'); // 'Xabc'\n// Naive Bob deletes index 2 (meant 'c', hits 'b'!!):\nconst naive = applyDelete(aliceDoc, 2);\n// OT transformed Bob's delete(2) past Alice's insert(0,'X') -> delete(3):\nconst ot = applyDelete(aliceDoc, 3);\nconsole.log('Naive (CORRUPT!):', naive, '| OT (CONVERGED!):', ot);",
      out: "Naive (CORRUPT!): Xac | OT (CONVERGED!): Xab",
      see: "Naive deleted **`'b'`** (`'Xac'`)! OT shifted `2 → 3` and deleted **`'c'`** (`'Xab'`), converging cleanly on both devices!"
    }
  },
  staff: [
    "**Always call out the `document.designMode` / `contentEditable` reality!** Rich text browsers differ wildly on selection, copy/paste, and IME — build on **ProseMirror / Tiptap / Lexical / Slate**, **never** raw `contentEditable` + `innerHTML`!",
    "**Don't forget large-doc cold-start time:** replaying 200,000 individual Yjs/OT keystroke updates takes seconds! Store **compacted binary snapshots** periodically (plus recent tail deltas!) — fast load AND bounded storage.",
    "**CRDT tombstone/Undo trade-off:** explain honestly that keeping tombstones forever grows doc size linearly with *all historical edits* — engines like **Yjs** run-length encode contiguous IDs and compact/GC old state cleanly.",
    "**Read-only viewers at scale (5,000 viewers, 3 editors):** put viewers on a **fan-out read tier** (pub/sub / CDN snapshot polling) separate from the hot write room so 5,000 idle tabs don't bottleneck editors!"
  ],
  deeper: {
    titles: [
      "Yjs run-length ID encoding & periodic snapshot compaction",
      "Why raw `contentEditable` breaks (use ProseMirror/Tiptap/Lexical)",
      "Separating 5,000 read-only viewers from 5 active editors",
      "Relative CRDT cursor positions vs raw integer indices"
    ],
    next: ["text-editor-undo-redo", "design-offline-first-app", "design-method"]
  },
  practice: {
    title: "4-point collaborative editor blueprint",
    after: 1,
    points: [
      ["Convergence", "Trace `'abc'` collision → pick **CRDT (Yjs)** or **OT** with clear trade-off."],
      ["Presence", "Ephemeral channel (no DB!), throttled `50–100 ms`, **relative cursor IDs**."],
      ["Undo & Scale", "**Per-user Undo** (inverse ops), **IndexedDB**, **snapshot compaction**, server AuthZ."]
    ]
  },
  senior: {
    layers: {
      title: "Collaborative Editor architecture",
      head: ["Concern", "Design"],
      rows: [
        ["Editor core", "**ProseMirror / Tiptap / Lexical** (never raw `contentEditable`!)"],
        ["Convergence", "**CRDT (Yjs)** for offline/rich-text OR **OT** for centralized lean docs"],
        ["Sync & Offline", "WebSocket binary deltas + **IndexedDB** local persistence"],
        ["Presence / Cursors", "Ephemeral Redis/RAM, throttled `50–100 ms`, **relative IDs**, `transform` overlay"],
        ["Undo / Redo", "**Per-user** inverse op broadcast (never reverts teammates!)"],
        ["Storage & Security", "Periodic **snapshot compaction** + room-level server AuthZ"]
      ],
      note: "The exact `'abc'` (`insert(0,'X')` vs `delete(2)`) trace is the clearest 30-second proof you truly understand OT/CRDT!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Raw cursor index drift", "Broadcasting `{ user: 'Bob', caret: 12 }` breaks the instant Alice types 5 chars at index 0 — always send a **relative anchor ID**!"]
        ]
      ]
    ],
    measure: [
      "**KPIs:** op round-trip p95, doc cold-load time (snapshot!), binary doc size growth, convergence errors (**`0`**!), cursor FPS."
    ],
    code: {
      lang: "js",
      src: "const transformDelete = (delPos, insPos) => (insPos <= delPos ? delPos + 1 : delPos);\nconsole.log('del(2) vs ins(0):', transformDelete(2, 0), '| del(2) vs ins(5):', transformDelete(2, 5));",
      see: "`del(2) vs ins(0): 3 | del(2) vs ins(5): 2` — exact fundamental OT transformation rule!"
    },
    add: "Senior/Staff engineers trace the **`'abc'` concurrent index collision**, weigh **OT vs CRDT (tombstones + compaction!)**, separate **ephemeral throttled presence w/ relative cursor IDs**, implement **per-user Undo**, pick **ProseMirror/Tiptap/Lexical + Yjs** instead of raw `contentEditable`, and scale **viewers separately from editors**."
  },
  sources: [
    ["Yjs Documentation (CRDT Architecture & Awareness)", "https://docs.yjs.dev/"],
    ["ProseMirror Guide (Collaborative Editing)", "https://prosemirror.net/docs/guide/#collab"],
    ["Martin Kleppmann: CRDTs & Local-First Software", "https://inkandswitch.com/local-first/"]
  ],
  code: `// Minimal CRDT-inspired vs OT intuition: unique char IDs NEVER collide on index!
class SimpleOT {
  // Transform delete(delPos) against a concurrent single-char insert(insPos)
  static transformDeleteAgainstInsert(delPos, insPos) {
    return insPos <= delPos ? delPos + 1 : delPos;
  }
  // Transform insert(aPos) against concurrent insert(bPos) (tie-break by clientId!)
  static transformInsertAgainstInsert(aPos, aClient, bPos, bClient) {
    if (bPos < aPos || (bPos === aPos && bClient < aClient)) {
      return aPos + 1;
    }
    return aPos;
  }
}

// Per-user Undo stack concept (in production, use Yjs UndoManager / ProseMirror history!)
// Alice undoes ONLY Alice's ops -> emits inverse as a normal forward op:
function applyAliceUndo(aliceUndoStack, emitOp) {
  const lastAliceOp = aliceUndoStack.pop();
  if (!lastAliceOp) return;
  const inverseOp =
    lastAliceOp.type === 'insert'
      ? { type: 'delete', itemId: lastAliceOp.itemId }
      : { type: 'insert', afterId: lastAliceOp.afterId, char: lastAliceOp.char };
  emitOp(inverseOp); // broadcast cleanly — leaves Bob's concurrent edits intact!
}`,
  walk: [
    "`SimpleOT.transformDeleteAgainstInsert` implements the exact rule solving `'abc'` (`insert(0,'X')` shifts `delete(2) → delete(3)`!).",
    "`transformInsertAgainstInsert` breaks same-position ties deterministically using **`clientId`** so both peers agree whether `'AB'` or `'BA'` wins!",
    "`applyAliceUndo` emits the **inverse of Alice's own op** as a normal forward op — **Bob's paragraphs remain untouched**!",
    "In real products, use **Yjs (`UndoManager` + `Awareness`)** wired to **Tiptap / ProseMirror / Lexical**."
  ],
  blocks: {
    main: ["javascript", "OT transform rules & per-user collaborative Undo intuition"],
    intro: "And remember this 4-line architecture split for keeping live cursors smooth and cheap:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Two separate WebSocket channels in one room",
        src: "Channel A (DURABLE):    doc ops -> DB / op log + snapshots + IndexedDB\nChannel B (EPHEMERAL):  presence/cursors -> RAM/Redis, throttled 50-100ms, TTL 15s\nViewer fan-out:         read-only replicas / snapshots for 5,000 passive viewers",
        notes: [
          "Never write live mouse/cursor packets to Postgres — ephemeral awareness belongs strictly in memory/Redis!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "offline", label: "Need seamless offline edits? (1=yes, 0=online only)", min: 0, max: 1, value: 1 },
      { id: "rich", label: "Rich text / blocks? (1=yes, 0=plain)", min: 0, max: 1, value: 1 }
    ],
    run: v => v.offline
      ? `<b style="color:#4ade80">Recommend CRDT (e.g. Yjs + ${v.rich ? "Tiptap/ProseMirror" : "CodeMirror"}):</b> native offline merges, commutative convergence, built-in UndoManager & Awareness — pair with **periodic snapshot compaction** to manage tombstones!`
      : `<b>Both viable:</b> <b>OT</b> (leaner memory, single central server) OR <b>CRDT (Yjs)</b> (simpler concurrency & rich library ecosystem!).`
  },
  exercises: [
    [
      "Break same-position concurrent inserts",
      "Doc is `''`. Alice (`clientId='a'`) inserts `'H'` at `0`. Bob (`clientId='b'`) concurrently inserts `'W'` at `0`. How do both agree on `'HW'` vs `'WH'`?",
      "Deterministic tie-breaker.",
      "Compare **`clientId`** (or Lamport clock + `clientId`)! Because `'a' < 'b'`, both apply `'H'` before `'W'` → **both converge to `'HW'`**!"
    ],
    [
      "Why does global `Cmd+Z` ruin team editing?",
      "Alice types paragraph 1. Bob fixes a typo in paragraph 2. Alice presses `Cmd+Z`. What happens with a plain global Undo stack?",
      "Whose edit sits on top?",
      "Alice **accidentally undoes Bob's typo!** Collaborative editors MUST maintain **per-user Undo** (inverting only the local user's ops/IDs!)."
    ],
    [
      "Why send **relative cursor IDs** instead of `caret: 12`?",
      "Bob's cursor sits at index `12`. Alice inserts 10 characters at index `0`. What happens if presence broadcasts raw integer `12`?",
      "Shifted characters.",
      "Bob's colored cursor **appears 10 characters behind** where he is actually typing! Anchor cursors to **CRDT item IDs** (or OT-transformed positions)."
    ]
  ],
  myths: [
    ["Broadcasting raw `insert(index, char)` over WebSocket handles collaboration.", "Concurrent edits corrupt indices instantly (`'Xac'` vs `'Xab'`) — you need **OT or CRDT**!"],
    ["CRDTs use zero extra memory compared to OT.", "CRDTs store unique IDs + **tombstones** for deletes — rely on run-length encoding (Yjs) and **snapshot compaction**!"],
    ["Persist live cursor coordinates into Postgres so everyone sees them.", "Huge wasted DB load — presence/awareness is **ephemeral**, throttled (`50–100 ms`), RAM/Redis only!"],
    ["One shared `undoStack` works seamlessly for multiplayer editing.", "Reverts teammates' work! Always use **per-user Undo** emitting inverse forward ops."],
    ["Building on raw `contentEditable` + `innerHTML` is easy for a team editor.", "Browser selection/IME bugs will consume months — build on **ProseMirror / Tiptap / Lexical + Yjs**!"]
  ],
  mistakes: [
    "Failing to demonstrate the concrete `'abc'` concurrent-edit collision.",
    "Sending raw integer caret indices for remote presence cursors.",
    "Storing ephemeral cursor/typing presence inside the primary database.",
    "Forgetting periodic **snapshot compaction** (slow cold loads replaying 200k ops!)."
  ],
  say: "Without OT or CRDT, concurrent raw-index edits corrupt documents — for example, on 'abc', Alice inserting 'X' at 0 and Bob concurrently deleting index 2 (meaning 'c') accidentally erases 'b'. Both OT and CRDT guarantee eventual convergence: OT uses a central server to transform conflicting indices with very lean storage, while CRDTs like Yjs assign globally unique immutable IDs so edits merge commutatively even offline without transform locks, at the cost of tombstone metadata mitigated by run-length encoding and periodic snapshot compaction. I build on ProseMirror, Tiptap or Lexical with Yjs rather than raw contentEditable, persist deltas in IndexedDB for offline boot, keep presence and live cursors on a separate ephemeral throttled channel anchored by relative item IDs, implement per-user Undo that emits inverse forward ops without reverting teammates, enforce room AuthZ on the server, and separate read-only viewer fan-out at scale.",
  follow: [
    "For cold-start performance on long-lived documents, we periodically compact the op log into a flattened binary snapshot so loading a two-year-old doc stays under 100 ms instead of replaying hundreds of thousands of keystrokes.",
    ["When do you pick **OT** vs **CRDT**?", "Pick **CRDT (Yjs)** for offline-first, simpler merge correctness, and rich Tiptap/Lexical ecosystems. Pick **OT** when a central server is guaranteed and minimal metadata storage dominates."],
    ["What is a **tombstone** in a CRDT and why does it matter?", "Deleted characters stay marked hidden so concurrent edits referencing them still anchor properly — periodic encoding/compaction prevents unbounded bloat."],
    ["How do you stop **5,000 read-only viewers** from slowing down 5 active editors?", "Route viewers onto a separate fan-out/read tier (pub/sub or cached snapshots) rather than the hot editor write room."],
    ["Why throttle live cursor broadcasts to `50–100 ms`?", "Cuts WebSocket noise dramatically while remaining visually smooth (optionally CSS-interpolated with `transform`)."]
  ],
  check: [
    ["What guarantee ensures every collaborator sees the **exact same document** once all ops arrive?", "**Eventual convergence**."],
    ["Should live cursor coordinates be stored in Postgres or kept **ephemeral**?", "**Ephemeral** (throttled `50–100 ms`, RAM/Redis only, short TTL)."]
  ],
  quiz: [
    ["Doc `'abc'`: Alice inserts `'X'` at `0`, Bob concurrently deletes index `2` (intending `'c'`). What index does OT transform Bob's delete into?", "**Index `3`** (yielding `'Xab'`, NOT `'Xac'`)."],
    ["How do CRDTs like Yjs handle concurrent edits **without** a central transform server?", "Every character has a **globally unique immutable ID** so merges are commutative, associative, and idempotent."],
    ["Why must collaborative Undo be **per-user**?", "So pressing `Cmd+Z` reverts **only your own** edits and never erases a teammate's work."],
    ["What keeps cold-start doc loading fast after 200,000 edits?", "Periodic **snapshot compaction** (load latest snapshot + recent tail deltas)."]
  ],
  keys: [
    "Prove convergence w/ **`'abc'` collision** (`insert(0,'X')` vs `delete(2)` -> `delete(3)`).",
    "**OT** (central server, lean) vs **CRDT (Yjs)** (offline-safe, tombstones + **snapshot compaction**!).",
    "**Presence:** ephemeral RAM/Redis, throttled **`50–100 ms`**, **relative char IDs**, `transform` overlay.",
    "**Per-user Undo** (inverse ops); build on **Tiptap/ProseMirror/Lexical + Yjs**; server AuthZ!"
  ],
  moreKeys: [
    "Scale 5,000 read-only viewers separately from active editors.",
    "Break same-position concurrent inserts deterministically with `(clock, clientId)`."
  ],
  rule: "Guarantee convergence, keep cursors ephemeral and anchored, undo only your own edits, and compact snapshots.",
  portal: {
    good: [
      "OT (central server, lean) vs CRDT/Yjs (offline-safe, tombstones + snapshot compaction).",
      "Ephemeral throttled cursors (relative IDs!), per-user Undo, ProseMirror/Tiptap/Lexical (not raw `contentEditable`)."
    ],
    code: {
      lang: "javascript",
      tags: ["system-design", "realtime", "algorithms"],
      src: "const transformDelete = (delPos, insPos) => (insPos <= delPos ? delPos + 1 : delPos);"
    }
  }
});
