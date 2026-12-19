registerGuide("design-offline-first-app", {
  id: "design-offline-first-app",
  track: "method",
  order: 5,
  level: "Hard",
  title: "Design an offline-first app with sync and conflict resolution",
  concepts: ["system-design", "offline", "storage", "sync"],
  goal: "You will be able to **design an offline-first web app** (Linear / Notion / field-service app!) — combining **Service Worker app-shell caching**, **IndexedDB as the local source of truth**, a **durable mutation outbox queue with idempotency**, **delta sync (`since` cursor/version)**, and **clear conflict-resolution policies** (**LWW, field-level merge, CRDT, or manual prompt!**)!",
  expects: "Hard/Staff architecture interview! Candidates often stop at *'add a Service Worker!'* — **a Service Worker only caches HTTP GET assets; it does NOT solve offline writes, outbox ordering, partial retries, auth-expiry mid-sync, or edit conflicts!** Cover the **full local-first write + sync + conflict + storage-eviction** picture.",
  ask: [
    "Why is a **Service Worker alone** NOT enough for an offline-first app?",
    "Walk through the **local-first write path**: UI → IndexedDB → persistent Outbox → Background Sync.",
    "Compare **Last-Write-Wins (LWW)**, **field-level merge**, **CRDT**, and **manual conflict UI** — when does each fit?",
    "What happens if the user's **auth token expires while offline** or the **browser hits storage quota / evicts IndexedDB**?"
  ],
  words: [
    ["Offline-first (local-first)", "Reads and writes **always hit the local DB (IndexedDB) first** for `0 ms` instant UX; syncing with the server happens asynchronously in the background!"],
    ["Service Worker (app shell)", "Caches HTML/JS/CSS/fonts so the app **boots with zero Wi-Fi** — handles network interception, **NOT** complex relational data or conflict merges!"],
    ["IndexedDB", "Asynchronous, persistent, transactional browser database (hundreds of MB+) storing **both entity cache AND durable mutation outbox**."],
    ["Mutation outbox queue", "FIFO IndexedDB store recording every local write (`{ opId, entityId, patch, baseVersion, status }`) so edits survive **closing the tab completely**!"],
    ["Optimistic UI + `baseVersion`", "Every edit attaches the **server version it was based on** (`baseVersion: 4`) so the server can detect concurrent edits immediately (**optimistic concurrency control**!)."],
    ["Delta sync (`since=<cursor>`)", "Pulling only records **changed since last successful sync** (`GET /sync?cursor=...`) instead of re-downloading the whole DB on every reconnect!"],
    ["Tombstone (soft delete)", "Marking deleted items `{ id, deletedAt }` instead of hard-deleting immediately — otherwise an offline device **resurrects** deleted items on sync!"],
    ["Last-Write-Wins (LWW)", "Conflict strategy picking whichever edit has the newest **server/logical clock timestamp** — simple, **silently drops** the losing user's concurrent edit!"],
    ["Field-level merge", "Merging non-overlapping fields cleanly (`Alice edits title`, `Bob edits status` → **keep both!**) — only conflict when the *same* field changed!"],
    ["CRDT (Conflict-free Replicated Data Type)", "Math-backed data structure (e.g. Yjs) guaranteeing **automatic convergence** with zero central lock — great for rich text, higher complexity & tombstone bloat."],
    ["Manual conflict prompt", "Showing *'Local vs Server version — keep mine / keep theirs / merge'* when silently overwriting is unacceptable (e.g. legal notes, financial records!)."],
    ["Storage eviction & quota", "Browsers may evict IndexedDB under disk pressure unless granted **`navigator.storage.persist()`** — always handle `QuotaExceededError` & show **'N unsynced edits'** visibly!"]
  ],
  like: [
    "A field inspector taking notes on a clipboard inside a basement with zero cell signal",
    "One story nails local-first writes, tombstones, conflicts, and outbox sync!",
    [
      ["IndexedDB + Outbox (clipboard)", "Writes go straight to the clipboard in **0 ms**; each change sheet has a tracking number (**`opId`**) and *'copied from page v4'* (**`baseVersion`**)."],
      ["Tombstone (sticky note `'DELETED'`) ", "If Bob tore out page 3 while you were downstairs, a **`DELETED` marker** stops you from accidentally resurrecting page 3!"],
      ["Conflict (`baseVersion` mismatch)", "If you *and* Bob both changed page 4's **title**, flag it cleanly (or merge non-overlapping fields!) instead of silently losing work!"]
    ]
  ],
  flow: [
    "**Boot offline:** Service Worker serves cached app shell; UI reads straight from **IndexedDB**",
    "**Write:** apply locally immediately + append `{ opId, entityId, patch, baseVersion }` to **Outbox** (1 IndexedDB transaction!)",
    "**Sync push:** drain Outbox FIFO w/ **`opId` idempotency** (retry w/ jitter; pause if **`401` -> re-auth!**)",
    "**Conflict (`409`):** resolve per rule (**field merge / LWW / CRDT / prompt user** — NEVER silently discard!)",
    "**Sync pull:** **`GET /sync?cursor=...`** (incl. **tombstones!**) -> update local DB & advance cursor!"
  ],
  who: ["SW ≠ data sync", "IDB + Outbox", "`opId` + `baseVersion`", "tombstones!", "conflict policy"],
  read: "Read & write **IndexedDB first** (atomic data + Outbox transaction!), sync **idempotently with `baseVersion`**, pull **deltas + tombstones**, pick an **explicit conflict policy**, and **warn loudly on `401` / unsynced edits**!",
  explain: [
    "A **Service Worker** caches the app shell (HTML/JS/CSS) so the app opens without Wi-Fi — **but it does NOT manage data sync, conflicts, or partial writes**. True **offline-first** puts **IndexedDB as the local source of truth**: UI reads directly from IndexedDB (`0 ms`!), and every user write updates **both the entity store AND a persistent Outbox queue inside ONE atomic IndexedDB transaction** (so a crash mid-write never corrupts state!).",
    "When connectivity returns (verified by real requests, not `navigator.onLine`!), the **Sync Engine** runs two phases: **(1) Push outbox** FIFO sending `{ opId, entityId, patch, baseVersion }`. Server enforces idempotency on `opId` (no duplicate creates on retry!) and checks **`baseVersion === currentVersion`** (**optimistic concurrency**). On **`409 Conflict`**, resolve according to product risk: **field-level merge** (best default for structured records!), **LWW** (only when low-stakes!), **CRDT** (rich collaborative text), or **manual user prompt** (high-stakes edits!). **(2) Pull deltas** via `GET /sync?cursor=<opaque>` — **MUST include soft-delete tombstones** so offline devices learn what was deleted!",
    "Never forget the **3 unglamorous production edge cases**: **(a) Auth expires offline (`401`)** → **pause** outbox (do NOT delete unsynced edits!), prompt sign-in, then resume! **(b) Storage eviction / quota** → request `navigator.storage.persist()` + catch `QuotaExceededError`! **(c) Multi-user shared devices** → wipe IndexedDB on **logout** (after warning if unsynced edits exist!)."
  ],
  steps: [
    [
      "Layer 1: Service Worker caches the App Shell",
      "Use **Cache-First** for content-hashed JS/CSS/fonts and **Stale-While-Revalidate / App Shell** fallback for navigation routes so opening the app in airplane mode boots in `< 200 ms`.",
      "Without the shell, the app can't even open, and saved data would be useless."
    ],
    [
      "Layer 2: Atomic local writes (`Entity` + `Outbox` in 1 IDB transaction)",
      "Read directly from IndexedDB (`0 ms` instant UI!). On edit, commit **both** the updated record AND `{ opId, entityId, patch, baseVersion, createdAt }` inside **one single `readwrite` IndexedDB transaction**.",
      "Guarantees zero mismatch between what the screen shows and what is queued to sync!"
    ],
    [
      "Layer 3: Idempotent Push + `baseVersion` conflict detection",
      "Drain Outbox FIFO on reconnect (and `Background Sync` API where supported, with foreground fallback for Safari!). Server dedups by `opId` and returns **`409 Conflict`** (with latest server record) if `baseVersion !== server.version`!",
      "The network can fail after the server has saved, so the same change may arrive twice."
    ],
    [
      "Layer 4: Pick the RIGHT conflict-resolution policy",
      "**Field-level merge** (different fields edited → keep both automatically!), **LWW** (server logical clock — simple, risky if edits matter!), **CRDT** (collaborative text), or **Manual conflict UI** (let user choose Mine / Theirs / Both for important prose!).",
      "Each kind of data needs its own rule. A wrong one silently deletes someone's work."
    ],
    [
      "Layer 5: Delta Pull + **Tombstones** (avoid zombie deletes!)",
      "`GET /sync?cursor=<lastCursor>` returns all upserts AND **`deletedAt` tombstones**. If you hard-delete on the server, offline devices never know the item vanished — and keep showing/editing a zombie record!",
      "A missing item says nothing. Only a mark tells other devices that it was deleted."
    ],
    [
      "Layer 6: Handle `401`, Logout, Quota & Visible Sync Status",
      "**Always show an honest badge:** `'Saved locally · 3 edits pending sync'`, `'Syncing...'`, `'All synced'`, or `'Sign in to sync 3 offline edits'`! Never auto-wipe unsynced edits on `401` or tab close; warn before logout if `outbox.count > 0`; request `navigator.storage.persist()`.",
      "People trust an offline app only if they can see what is saved and what is still waiting."
    ]
  ],
  detail: {
    gives: "`0 ms` local interactions, full airplane-mode productivity, zero lost edits across crashes/refreshes, zero duplicate writes, and explicit conflict safety.",
    not: "Don't underestimate **schema migrations** — evolving IndexedDB object stores & old queued Outbox payloads across app versions requires explicit versioned `onupgradeneeded` migrations!"
  },
  tables: [
    {
      at: 4,
      title: "Conflict resolution strategies compared",
      head: ["Strategy", "When edits hit different fields", "When edits hit same field", "Best for"],
      rows: [
        ["**Last-Write-Wins (LWW)**", "May clobber silently!", "Newest clock wins (**silent data loss**)", "Settings, read flags, low-risk toggles"],
        ["**Field-level merge (3-way)**", "**Keeps BOTH cleanly!**", "LWW or prompt user", "**Tasks, CRM, tickets, forms!**"],
        ["**CRDT (e.g. Yjs)**", "Auto-merges", "**Auto-merges mathematically**", "Collaborative rich text / whiteboards"],
        ["**Manual conflict UI**", "N/A (avoid unnecessary)", "**User picks Mine / Theirs**", "Medical, legal, financial records"]
      ],
      note: "Sending **`patch` (changed fields only)** instead of the whole entity unlocks automatic field-level merges trivially!"
    }
  ],
  more: {
    4: {
      how: "Verify **3-way field-level merge** (keeps non-overlapping edits, flags only true same-field conflicts!):",
      lang: "js",
      code: "function threeWayMerge(base, local, server) {\n  const merged = { ...server };\n  const conflicts = [];\n  for (const key of Object.keys({ ...local, ...server })) {\n    const localChanged = local[key] !== base[key];\n    const serverChanged = server[key] !== base[key];\n    if (localChanged && !serverChanged) merged[key] = local[key];\n    else if (localChanged && serverChanged && local[key] !== server[key]) conflicts.push(key);\n  }\n  return { merged, conflicts };\n}\nconsole.log('Non-overlapping:', threeWayMerge({ title: 'A', status: 'todo' }, { title: 'A', status: 'done' }, { title: 'B', status: 'todo' }));\nconsole.log('Same field:', threeWayMerge({ title: 'A' }, { title: 'Mine' }, { title: 'Theirs' }));",
      out: "Non-overlapping: { merged: { title: 'B', status: 'done' }, conflicts: [] }\nSame field: { merged: { title: 'Theirs' }, conflicts: [ 'title' ] }",
      see: "Alice's `status: 'done'` AND Bob's `title: 'B'` **both survive cleanly** — only genuine same-field clashes trigger a conflict!"
    }
  },
  staff: [
    "**Don't forget old Outbox payloads across deploys!** A user offline for 3 days might sync an Outbox op written by **App v1** to **API v2** — version every outbox op (`schemaVersion: 1`) and keep server handlers backward-compatible!",
    "**Don't rely solely on the Background Sync API:** it's Chromium-only (unsupported in Safari/Firefox!) — always drain the Outbox in the foreground on app launch, `visibilitychange`, `online`, and retry timers!",
    "**Always warn before logout when `outbox.count > 0`:** silently wiping IndexedDB on logout destroys hours of offline fieldwork; give *'Sync now'* or *'Discard N unsynced changes'*!",
    "**Periodic tombstone garbage collection:** keep tombstones for e.g. 30–90 days; if a device comes back online *older* than the tombstone window, return `410 Gone` / `resetRequired: true` forcing a clean full resync!"
  ],
  deeper: {
    titles: [
      "3-way field-level merge vs LWW (patch ops, not full entity PUTs!)",
      "Why tombstones + `resetRequired` prevent zombie resurrected deletes",
      "Safari fallback for missing Background Sync API",
      "Backward-compatible versioned Outbox ops across deploys"
    ],
    next: ["design-chat-app", "design-method", "retry-backoff-jitter"]
  },
  practice: {
    title: "Offline-first architecture checklist",
    after: 1,
    points: [
      ["Local write atomic", "Update entity + Outbox (`opId`, `baseVersion`, `patch`) in **1 IDB transaction**."],
      ["Explicit conflict policy", "3-way field merge by default; prompt user on high-stakes same-field clash."],
      ["Honest sync UX", "Handle `401` pause, `QuotaExceededError`, logout warning, and **`N pending edits`** badge."]
    ]
  },
  senior: {
    layers: {
      title: "Offline-first stack summary",
      head: ["Layer", "Design"],
      rows: [
        ["**Boot**", "Service Worker app-shell cache (HTML/JS/CSS)"],
        ["**Local DB**", "**IndexedDB** (single atomic tx for entity + **Outbox**!)"],
        ["**Push sync**", "FIFO drain, **`opId` idempotency**, **`baseVersion`** optimistic concurrency (`409`)"],
        ["**Conflicts**", "3-way **field-level merge** (`patch`), LWW (low-risk), CRDT (text), or manual prompt"],
        ["**Pull sync**", "Cursor deltas + **soft-delete tombstones** (`resetRequired` if cursor expired!)"],
        ["**Ops edge cases**", "`401` pauses (never drops!), `storage.persist()`, schema-versioned ops, logout guard"]
      ],
      note: "Don't forget **`navigator.storage.persist()`** — otherwise browsers can silently evict IndexedDB under low disk space!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Client `timestamp` in LWW", "Never pick the winner using the *phone's* clock — a user whose watch is 1 hour ahead will overwrite **everyone else's edits!** Use server timestamps / Hybrid Logical Clocks (HLC)."]
        ]
      ]
    ],
    measure: [
      "**KPIs:** outbox age p95, `409` conflict rate, `401`-paused count, `QuotaExceededError` rate, sync failure/retry rate."
    ],
    code: {
      lang: "js",
      src: "const op = { opId: 'uuid-1', entityId: 'task-9', baseVersion: 4, patch: { status: 'done' }, schemaVersion: 1 };\nconsole.log('Sync op:', JSON.stringify(op));",
      see: "`Sync op: {\"opId\":\"uuid-1\",\"entityId\":\"task-9\",\"baseVersion\":4,\"patch\":{\"status\":\"done\"},\"schemaVersion\":1}` — idempotent, mergeable, versioned!"
    },
    add: "Senior/Staff engineers draw **SW app shell + IndexedDB + atomic Outbox**, send **field patches + `opId` + `baseVersion` + `schemaVersion`**, include **tombstones (+ expired-cursor full resync)**, reject **raw phone-clock LWW**, handle **`401` pause / Safari Background Sync gap / `storage.persist()` / logout guard**, and show **visible sync state**."
  },
  sources: [
    ["MDN: IndexedDB API (Transactions)", "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API"],
    ["MDN: `StorageManager.persist()`", "https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist"],
    ["MDN: Service Worker API", "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API"]
  ],
  code: `// Atomic offline-first write + 3-way conflict check conceptual blueprint
async function commitLocalEdit(idb, { entityId, patch, baseVersion }) {
  const op = {
    opId: crypto.randomUUID(), // server idempotency key!
    entityId,
    baseVersion,
    patch,                     // changed fields ONLY -> unlocks 3-way merge!
    schemaVersion: 1,          // safe across app deploys!
    createdAt: Date.now(),
  };

  // Single atomic readwrite transaction: entity AND outbox always agree!
  const tx = idb.transaction(['entities', 'outbox'], 'readwrite');
  const entities = tx.objectStore('entities');
  const outbox = tx.objectStore('outbox');

  const current = await reqToPromise(entities.get(entityId));
  await reqToPromise(entities.put({ ...current, ...patch, _dirty: true }));
  await reqToPromise(outbox.add(op));
  await txComplete(tx);

  return op;
}

// Drain outbox carefully: NEVER drop edits on 401 or network error!
async function drainOutbox(idb, sendOp, resolveConflict) {
  const pending = await readAllOutboxFIFO(idb);
  for (const op of pending) {
    const res = await sendOp(op); // sends op.opId as Idempotency-Key!
    if (res.status === 200 || res.status === 204) {
      await removeOutboxOp(idb, op.opId);
    } else if (res.status === 401) {
      return { paused: 'AUTH_REQUIRED' }; // KEEP all unsynced edits!
    } else if (res.status === 409) {
      await resolveConflict(op, res.serverRecord); // 3-way merge or prompt!
    } else {
      return { paused: 'RETRY_LATER' }; // backoff + jitter!
    }
  }
  return { paused: null };
}`,
  walk: [
    "`commitLocalEdit` commits **both** the updated entity AND the durable `op` inside **one atomic IndexedDB transaction** — zero crash inconsistency!",
    "Sending only **`patch`** (changed fields) plus **`baseVersion`** and **`schemaVersion`** enables automatic 3-way field merges and backward-compatible deploy migrations.",
    "`drainOutbox` keeps every unsynced edit safe on **`401`** (pauses until re-login!), resolves **`409`** conflicts explicitly, and backs off on transient network failures."
  ],
  blocks: {
    main: ["javascript", "Atomic IndexedDB write + safe Outbox drainer"],
    intro: "Remember the 2-line storage persistence check so mobile browsers don't silently evict offline data:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Request persistent storage (prevent silent eviction!)",
        src: "if (navigator.storage?.persist) {\n  const granted = await navigator.storage.persist();\n  console.log('Persistent storage granted:', granted);\n}",
        notes: [
          "Always catch `QuotaExceededError` too, and show an honest `'N edits waiting to sync'` badge!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sameField", label: "Edited same field? (1=yes/clash, 0=diff fields)", min: 0, max: 1, value: 0 },
      { id: "strategy", label: "Policy (0=LWW, 1=3-way field merge, 2=Manual prompt)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      if (v.strategy === 0) return "<b>LWW:</b> Picks newest server timestamp — " + (v.sameField ? "<span style='color:#f87171'>silently drops loser's edit!</span>" : "<span style='color:#f87171'>risks clobbering unrelated field!</span>");
      if (v.strategy === 1) return v.sameField
        ? "<b>3-way merge:</b> Detects true clash on same field → escalates to <b>manual prompt</b> (or policy fallback)!"
        : "<b style='color:#4ade80'>3-way merge:</b> Keeps <b>BOTH</b> Alice's and Bob's non-overlapping edits automatically (0 conflict!)!";
      return "<b>Manual prompt:</b> User sees <i>Local vs Server</i> side-by-side and chooses cleanly (zero silent loss!).";
    }
  },
  exercises: [
    [
      "Why do deleted items 'come back to life' offline?",
      "Server hard-deleted `task-5` via `DELETE FROM tasks`. Offline tablet comes back online and runs `GET /sync?since=...`. What happens?",
      "Does the tablet know `task-5` was deleted?",
      "**No!** Hard-delete leaves zero record in `/sync`, so `task-5` survives as a **zombie** (and may even re-upload!). Use **soft-delete tombstones** (`deletedAt`)."
    ],
    [
      "User's JWT expires while in airplane mode with 12 unsynced edits!",
      "Outbox drain hits **`401 Unauthorized`**. What should happen to the 12 queued edits?",
      "Never delete user work!",
      "**Pause** the outbox, keep all 12 edits safely in IndexedDB, show *'Sign in to sync 12 offline edits'*, and resume draining after re-auth!"
    ],
    [
      "Why store `entity` AND `outbox` inside **one** IDB transaction?",
      "What goes wrong if you save `entities.put(...)` first and `outbox.add(op)` in a separate call?",
      "Crash / quota error in between.",
      "If the tab crashes or hits `QuotaExceededError` between calls, the **UI permanently thinks it saved** while the edit is **never queued to sync**!"
    ]
  ],
  myths: [
    ["Adding a Service Worker makes a web app offline-first.", "Service Workers only cache HTTP shell/GET responses — you still need **IndexedDB + Outbox + conflict resolution**!"],
    ["`localStorage` is fine for storing an offline-first database.", "Synchronous (blocks main thread!), string-only, tiny ~5 MB cap — use **IndexedDB**!"],
    ["Phone `Date.now()` Last-Write-Wins is safe for conflicts.", "A device with a fast clock **silently overwrites everyone else's work** — use server clocks / HLC or 3-way merge!"],
    ["Chrome's Background Sync API works everywhere including Safari.", "Not supported in Safari/Firefox — always drain the Outbox in the foreground on launch/online/`visibilitychange` too!"],
    ["Clear IndexedDB immediately if a sync request returns `401`.", "Catastrophic data loss — **pause the outbox**, keep unsynced edits, and prompt re-auth!"]
  ],
  mistakes: [
    "Hard-deleting server rows instead of emitting soft-delete **tombstones**.",
    "Sending whole-object PUTs instead of changed-field **`patch`es + `baseVersion`**.",
    "Forgetting **`schemaVersion`** on queued Outbox operations across app deploys.",
    "Silently logging out and wiping IndexedDB while unsynced offline edits exist."
  ],
  say: "A Service Worker only caches the app shell so the app opens offline; real offline-first makes IndexedDB the local source of truth. Every user write updates the entity store and appends an op — with opId for idempotency, changed-field patch, baseVersion, and schemaVersion — inside one atomic IndexedDB transaction so UI and queue never diverge. On reconnect, I drain the Outbox FIFO in the foreground (not relying only on Chromium's Background Sync API), pause without dropping edits on 401 auth expiry, and resolve 409 conflicts using 3-way field-level merge for structured records (keeping LWW only for low-stakes toggles, CRDTs for rich text, and manual prompts for critical data). Pull sync fetches cursor deltas including soft-delete tombstones so deleted items don't resurrect — backed by storage.persist(), QuotaExceededError handling, logout warnings, and a clear 'N pending edits' badge.",
  follow: [
    "For devices that stay offline longer than our tombstone retention window (say 30–90 days), the sync endpoint returns a resetRequired flag telling the client to fetch a fresh full snapshot safely while preserving any still-pending local outbox ops.",
    ["Why does sending a **field `patch`** beat sending the whole object?", "Unlocks automatic **3-way field-level merges** when two users edit different fields on the same record concurrently."],
    ["Why must `sync` include **tombstones**?", "Without soft-delete markers (`deletedAt`), offline devices never learn an item was deleted and keep showing or re-uploading zombie records."],
    ["Why request `navigator.storage.persist()`?", "Prevents browsers from silently evicting IndexedDB data when the user's device runs low on disk space."],
    ["What if a user clicks Logout while `outbox.length > 0`?", "Warn loudly and offer *'Sync now'* or *'Discard N unsynced changes'* — never silently destroy offline work."]
  ],
  check: [
    ["Why must local entity update + Outbox insert happen in **one** IndexedDB transaction?", "Prevents crash/quota skew where the UI shows a saved edit that was never queued to sync."],
    ["What prevents deleted records from resurrecting when an offline device reconnects?", "**Soft-delete tombstones** (`deletedAt`) returned by delta pull sync."]
  ],
  quiz: [
    ["What should happen to queued offline edits if the sync call returns **`401 Unauthorized`**?", "**Pause** syncing, keep all edits safely in IndexedDB, prompt re-auth, then resume."],
    ["Why is `Background Sync API` alone insufficient for cross-browser apps?", "Unsupported in Safari/Firefox — always drain in foreground on launch, `online`, and `visibilitychange`."],
    ["What field enables **optimistic concurrency control (`409 Conflict`)** on push?", "`baseVersion`."],
    ["Which conflict policy merges non-overlapping edits automatically while flagging true clashes?", "**3-way field-level merge** (using field `patch` ops)."]
  ],
  keys: [
    "SW boots the **app shell**; **IndexedDB** is the local truth (atomic **entity + Outbox** tx!).",
    "Outbox ops carry **`opId`**, **`patch`**, **`baseVersion`**, **`schemaVersion`** (safe across deploys!).",
    "Pull deltas include **soft-delete tombstones**; resolve `409` via **3-way field merge** (or prompt/CRDT).",
    "Never drop edits on **`401`**, request **`storage.persist()`**, warn on logout, show **`N pending`**!"
  ],
  moreKeys: [
    "Return `resetRequired` if an offline device's cursor is older than tombstone retention.",
    "Always drain Outbox in foreground (Safari lacks Background Sync API!)."
  ],
  rule: "Write locally in one atomic transaction, sync with `opId` and `baseVersion`, pull tombstones, and never silently lose edits.",
  portal: {
    good: [
      "SW caches shell; IndexedDB holds entities + Outbox in **1 atomic tx** (`opId`, `patch`, `baseVersion`).",
      "3-way field merge, soft-delete **tombstones**, pause on `401`, `storage.persist()`, honest sync badge."
    ],
    code: {
      lang: "javascript",
      tags: ["system-design", "offline", "storage"],
      src: "const tx = idb.transaction(['entities', 'outbox'], 'readwrite');\nentities.put(updated); outbox.add({ opId, entityId, patch, baseVersion });"
    }
  }
});
