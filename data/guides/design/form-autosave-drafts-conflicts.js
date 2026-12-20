registerGuide("form-autosave-drafts-conflicts", {
  id: "form-autosave-drafts-conflicts",
  track: "design",
  order: 16,
  level: "Medium",
  title: "Design autosave for a long form: drafts, conflicts and lost connections",
  concepts: ["architecture", "reliability", "storage", "ux"],
  goal: "You will be able to design **bulletproof autosave for a long form** — **debounce + maxWait, single-flight serialized PATCHes, revision/ETag optimistic concurrency (409 conflicts!), local IndexedDB/localStorage crash drafts, offline retry queues, and honest status UX (`Saving… / Saved / Offline`)**!",
  expects: "Great senior-level product engineering prompt! Interviewers specifically watch for **out-of-order save overwrites (single-flight + dirty flag!)**, **two-tab / two-device conflicts (`ETag` / `version` → `409 Conflict`)**, **local draft recovery**, **`maxWait` during nonstop typing**, and **save-on-blur / `pagehide` flush**!",
  ask: [
    "Design **autosave** for a 10-section long form (e.g., job application or article draft).",
    "How do you prevent **an older slow save from overwriting newer edits**?",
    "What happens when the **user goes offline** or edits the **same draft in two tabs**?"
  ],
  words: [
    ["Debounce + `maxWait`", "Wait `1.5s` after typing pauses — **AND** force a save every `10s` (`maxWait`) during nonstop typing!"],
    ["Single-flight save loop", "Never send two overlapping `PATCH` requests! Wait for #1 to finish, then save latest snapshot if **still dirty**."],
    ["Dirty flag (`isDirty`)", "Boolean (or monotonic `localVersion > savedVersion`) telling you whether unsaved edits arrived *while* saving!"],
    ["Optimistic concurrency (`ETag` / `version`)", "Sending `If-Match: 'v7'` (or `baseVersion: 7`) so the server rejects stale overwrites with **`409 Conflict`** / **`412`**!"],
    ["Last-write-wins (LWW)", "Simple overwrite — **dangerous** for long forms unless you warn the user or allow diff/recovery!"],
    ["Local draft store", "Writing immediately (`< 300ms`) to **`localStorage` / `IndexedDB`** so a battery death or browser crash never loses work!"],
    ["Partial `PATCH` vs full `PUT`", "Sending only changed fields reduces payload and avoids clobbering unrelated sections edited elsewhere."],
    ["`pagehide` / `visibilitychange` flush", "Flushing unsaved state synchronously / via `keepalive: true` (`navigator.sendBeacon`) when the user switches apps or closes the tab!"],
    ["`beforeunload` warning", "Showing the native browser *'Leave site?'* prompt **only** when unsaved changes exist (never when already saved!)."],
    ["Honest status indicator", "Explicit states: **`Saved 2s ago`**, **`Saving…`**, **`Offline — saved locally`**, **`Conflict — review`**, **`Error · Retry`**."],
    ["Draft vs Publish separation", "Autosaving into a private `/draft` resource so half-typed sentences never go live to customers or trigger validation walls!"],
    ["Validation timing", "Autosave allows **incomplete/invalid** drafts; strict schema validation runs only on explicit **Submit / Publish**!"]
  ],
  like: [
    "Saving a manuscript with carbon copies and a notebook number",
    "Never let the slower courier drop off yesterday's chapter on top of today's!",
    [
      ["Local draft (`IndexedDB`)", "A notepad **on your desk** — saves instantly even if the post office burns down."],
      ["Single-flight + `dirty` flag", "Only **one courier** out on the road at a time; when they return, they grab your latest edits if you kept typing!"],
      ["`If-Match: v7` (`409`)", "Stamping *'edited from page v7'* so the editor stops you if a coworker already filed **v8**!"]
    ]
  ],
  flow: [
    "**Every keystroke:** update UI → bump **`localVersion++`** → save **local draft** (fast `300ms` debounce)",
    "**Trigger remote save:** debounce `1.5s` (**`maxWait: 10s`**) + blur + **`visibilitychange` / `pagehide`**",
    "**Single-flight guard:** if `saving === true`, **wait** — don't fire a second overlapping `PATCH`!",
    "**Send `PATCH /drafts/42`:** include **`If-Match: savedETag`** (or `baseVersion`) + dirty fields",
    "**Handle outcome:** `200` → update `savedETag` (loop if `localVersion > sentVersion`!). `409` → **Conflict UI!** Offline → keep **local draft + retry on `online`**!"
  ],
  who: ["Debounce + `maxWait`", "Single-flight loop", "`If-Match` (`409`)", "Local crash draft", "`Draft ≠ Publish`"],
  read: "Always **persist locally fast**, run **at most one remote `PATCH` at a time**, guard overwrites with **`If-Match`/versions**, and **never autosave directly into the published record**!",
  explain: [
    "Three classic bugs break naive autosave: **(1) Out-of-order writes** — `PATCH #1` takes 3 seconds and `PATCH #2` finishes in 200ms, so #1 overwrites newer edits! Fix it with a **single-flight save loop**: keep `localVersion` and `savedVersion`; only **one** `PATCH` flies at a time, and when it finishes, if `localVersion > sentVersion`, immediately send the latest snapshot once more.",
    "**(2) Silent two-tab / two-device clobbering** — you open the draft on your laptop (`v5`) and phone (`v5`). Phone saves `v6`, then laptop saves with stale `v5`! Fix it with **optimistic concurrency**: send **`If-Match: 'v5'`** (or `baseVersion: 5`). The server returns **`409 Conflict` / `412 Precondition Failed`** along with the latest server copy so you can offer **Keep Mine / Load Theirs / Compare Side-by-Side**!",
    "**(3) Lost connections & tab closes** — write fast local drafts to **`localStorage` (small) / `IndexedDB` (big)** keyed by `(userId, formId, baseVersion)`, listen for `online` + `visibilitychange`/`pagehide` (with `fetch(..., { keepalive: true })`), and **show an honest status badge** (*'Saved offline — will sync'*). Always separate **incomplete Drafts** from strict **Publish** validation!"
  ],
  steps: [
    [
      "Separate **Draft** storage from **Published** state",
      "Autosave targets a tolerant `/drafts/:id` resource accepting partial/incomplete fields; strict required checks run on **Publish** only.",
      "Users never get slammed by red *'Email invalid!'* banners mid-sentence while autosaving."
    ],
    [
      "Save **locally fast** for crash/offline protection",
      "Persist `{ data, baseVersion, updatedAt }` to **IndexedDB / `localStorage`** after `~250ms`, scoped by `userId + formId`.",
      "If Wi-Fi dies or the browser crashes, reloading restores *every sentence* (and offers Discard vs Restore!)."
    ],
    [
      "Trigger remote save with **debounce + `maxWait` + blur**",
      "Debounce `1.5s` so you don't hammer the API per keystroke, add **`maxWait: 10s`** for nonstop typists, and flush on section blur.",
      "Balanced request volume with worst-case data-loss window capped at seconds."
    ],
    [
      "Serialize saves with a **single-flight loop**",
      "At most **1** remote `PATCH` in flight. Record `sentVersion = localVersion`; in `finally`, if `localVersion > sentVersion`, trigger one more save.",
      "Makes **out-of-order network overwrites mathematically impossible**!"
    ],
    [
      "Protect against **multi-tab / multi-device conflicts (`409`)**",
      "Send **`If-Match: savedETag`** (or `baseVersion`). On `409`/`412`, pause autosave and offer **Keep mine / Use server / Merge fields**.",
      "Even emit a **`BroadcastChannel`** warning when the same form opens in two tabs of the same browser!"
    ],
    [
      "Flush on exit & show **honest status + `beforeunload`**",
      "Use `visibilitychange` / `pagehide` (`keepalive: true`, payload `< 64 KB`), show `beforeunload` **only when dirty**, clear local draft after `2xx` confirm & on logout.",
      "Builds complete user trust — people close their laptop knowing whether their draft is truly safe."
    ]
  ],
  detail: {
    gives: "Zero lost work across flaky Wi-Fi, crashes, nonstop typing, and multi-tab edits — with clean API load.",
    not: "For real-time simultaneous multi-user co-editing of the same paragraph, use **CRDT/OT** (`Yjs`), not form autosave!"
  },
  tables: [
    {
      at: 5,
      title: "Autosave failure modes & exact fixes",
      head: ["Failure mode", "What goes wrong", "Production fix"],
      rows: [
        ["Nonstop typing (no pause)", "Plain debounce **never fires** for 5 minutes!", "Add **`maxWait: 10s`**"],
        ["Slow `PATCH #1` finishes late", "Overwrites newer `PATCH #2`!", "**Single-flight loop** + `localVersion`"],
        ["Edited in 2 tabs / devices", "Second tab silently wipes first tab's edits!", "**`If-Match` / `409 Conflict`** + `BroadcastChannel`"],
        ["Wi-Fi drops on train", "Red toast + lost paragraphs", "**IndexedDB draft** + retry on `online`"],
        ["Tab closed before timer fires", "Last 1.5 s vanishes", "**`visibilitychange` / `pagehide`** + `keepalive: true`"]
      ],
      note: "Remember `fetch(..., { keepalive: true })` and `navigator.sendBeacon()` both have a **`~64 KB` payload cap**!"
    }
  ],
  more: {
    4: {
      how: "Run this **single-flight autosave state machine** proof — notice overlapping edits coalesce into **just 2 clean sequential saves**!",
      lang: "js",
      code: "let localV = 0, savedV = 0, inFlight = false, calls = 0;\nasync function flush() {\n  if (inFlight) return;\n  while (localV > savedV) {\n    inFlight = true;\n    const sending = localV;\n    calls++;\n    await Promise.resolve(); // simulated PATCH\n    if (calls === 1) localV++; // user typed WHILE save #1 was in flight!\n    savedV = sending;\n    inFlight = false;\n  }\n}\nlocalV = 1;\nflush().then(() => console.log({ calls, localV, savedV }));",
      out: "{ calls: 2, localV: 2, savedV: 2 }",
      see: "Save #1 sent `v1`; user typed `v2` mid-flight; loop sent `v2` right after — **zero overlap, zero stale overwrite!**",
      trade: "Coalesces 20 mid-flight keystrokes into 1 fresh trailing `PATCH`!"
    }
  },
  staff: [
    "**Always verify server draft isn't *newer* on load:** when reopening a form with a local draft, compare `localDraft.updatedAt` & `baseVersion` against server `draft.version` — ask *'Restore unsaved local changes?'* instead of blindly overwriting server data!",
    "**Don't run `beforeunload` unconditionally!** Only attach the exit prompt when `localVersion > savedVersion` (and note mobile Safari ignores `beforeunload` — rely on **`visibilitychange`/`pagehide`**!).",
    "**Diff-based dirty fields:** tracking which top-level fields changed cuts bandwidth and enables **auto-merging** non-overlapping sections (Tab 1 edited Bio, Tab 2 edited Address)!",
    "**`keepalive` body limit (~64 KB):** if a giant form with base64 images exceeds 64 KB, save images separately via presigned uploads so `PATCH /draft` only sends lightweight JSON!"
  ],
  deeper: {
    titles: [
      "Optimistic concurrency: `ETag` + `If-Match` (`412`) vs `baseVersion` (`409`)",
      "Comparing `localDraft` vs server version on reopen (restore prompt)",
      "`pagehide` / `visibilitychange` + `keepalive: true` (`64 KB` cap)",
      "When autosave graduates to CRDT/OT collaborative editing"
    ],
    next: ["frontend-api-client", "browser-storage-options", "design-offline-first-app"]
  },
  practice: {
    title: "5-point autosave architecture",
    after: 1,
    points: [
      ["Draft ≠ Publish", "Tolerant `/drafts` endpoint; strict checks only on Submit."],
      ["Local first", "Fast IndexedDB/`localStorage` draft keyed by `(userId, formId)`."],
      ["Single-flight + `If-Match`", "One `PATCH` at a time + `409` conflict prompt + honest status badge."]
    ]
  },
  senior: {
    layers: {
      title: "Autosave pipeline",
      head: ["Layer", "Mechanism", "Guarantee"],
      rows: [
        ["Trigger", "Debounce `1.5s` + **`maxWait: 10s`** + blur", "Fresh saves even during nonstop typing"],
        ["Ordering", "Single-flight loop (`localV > savedV`)", "Zero out-of-order overwrites"],
        ["Concurrency", "`If-Match: ETag` / `baseVersion` → `409`", "No silent two-tab data loss"],
        ["Crash/Offline", "IndexedDB draft + `online` retry", "Survives dead Wi-Fi & reloads"],
        ["Tab exit", "`visibilitychange`/`pagehide` + `keepalive`", "Flushes trailing edits cleanly"]
      ],
      note: "Clear local drafts only after server confirms **`2xx` for the latest `localVersion`** — and always on logout!"
    },
    groups: [
      [
        "Non-obvious bug",
        [
          ["Blind `localDraft` deletion after `200 OK`", "If the user typed *one more sentence* while `PATCH #1` was in flight, deleting the local draft on `PATCH #1`'s response **destroys that sentence**! Only clear when `savedV === localV`!"]
        ]
      ]
    ],
    measure: [
      "**Track:** save failure rate, **`409` conflict rate**, local-draft restore rate, median bytes per `PATCH`, and time-to-sync after reconnect."
    ],
    code: {
      lang: "js",
      src: "if (res.status === 409) {\n  pauseAutosave();\n  showConflictModal({ local: draft, server: await res.json() });\n}",
      see: "Never silently retry a `409 Conflict` — let the user resolve or merge!"
    },
    add: "Senior engineers combine **debounce + `maxWait`**, **single-flight `localV > savedV` loops**, **`If-Match`/`409` optimistic concurrency + `BroadcastChannel`**, **local draft recovery (deleting ONLY when `savedV === localV`!)**, **`visibilitychange`/`pagehide` `keepalive` flush**, and **Draft vs Publish validation split**."
  },
  sources: [
    ["MDN: Conditional HTTP requests (`ETag` / `If-Match` / `412`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests"],
    ["MDN: `Page Lifecycle` / `visibilitychange` & `pagehide`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event"],
    ["MDN: `fetch` `keepalive` option", "https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive"]
  ],
  code: `// Minimal versioned autosave controller (single-flight + debounce + maxWait aware)
function createAutosaver(saveFn, onStatus) {
  let localV = 0, savedV = 0, inFlight = false, etag = "v1", dirty = null;

  async function flush() {
    if (inFlight || !dirty) return;
    while (localV > savedV) {
      inFlight = true;
      const targetV = localV;
      const snapshot = dirty;
      onStatus("saving");
      try {
        const res = await saveFn(snapshot, etag);
        if (res.conflict) { onStatus("conflict", res.server); return; }
        etag = res.etag;
        savedV = targetV;
        if (savedV === localV) { dirty = null; onStatus("saved", etag); }
      } catch {
        onStatus("offline");
        return;
      } finally {
        inFlight = false;
      }
    }
  }

  return {
    edit(data) { localV++; dirty = data; onStatus("unsaved"); },
    flush,
  };
}

const statuses = [];
const saver = createAutosaver(async (d, e) => ({ etag: e + "x" }), s => statuses.push(s));
saver.edit({ title: "Hello" });
saver.flush().then(() => console.log(statuses.join(" -> ")));`,
  walk: [
    "`targetV = localV` captures *which* version this `PATCH` represents — clearing `dirty` **only if `savedV === localV`**!",
    "`res.conflict` (`409`/`412`) pauses autosaving immediately and surfaces server state for user resolution.",
    "In real apps, schedule `flush()` with `debounce(1500, { maxWait: 10000 })`, `blur`, `online`, and `pagehide`.",
    "Write `snapshot` to **IndexedDB/`localStorage`** on edit so even a crash mid-flight recovers everything!"
  ],
  blocks: {
    main: ["js", "Versioned single-flight autosave controller"],
    intro: "And remember why **`localV === savedV`** matters when deleting a local draft:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Safe local-draft cleanup check",
        src: "const canClearLocalDraft = (savedV, localV, conflict) => !conflict && savedV === localV;\nconsole.log('user typed more mid-flight:', canClearLocalDraft(1, 2, false));\nconsole.log('fully synced:', canClearLocalDraft(2, 2, false));",
        out: "user typed more mid-flight: false\nfully synced: true",
        notes: [
          "Deleting the local draft when `savedV < localV` silently loses whatever the user typed during the request!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "typing", label: "Keystrokes queued mid-flight", min: 0, max: 5, value: 3 },
      { id: "conflict", label: "Server returns 409 conflict? (0=no, 1=yes)", min: 0, max: 1, value: 0 },
      { id: "offline", label: "Network offline? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.offline) return "<b style='color:#fbbf24'>OFFLINE:</b> Keep <b>IndexedDB local draft</b>, show <code>'Offline — saved locally'</code>, retry automatically on <code>online</code>!";
      if (v.conflict) return "<b style='color:#f87171'>409 CONFLICT:</b> Pause autosave! Show <code>'Keep Mine / Load Server / Compare'</code> modal — never clobber!";
      const extra = v.typing > 0 ? `coelesces ${v.typing} mid-flight edits into <b>1 trailing PATCH</b>!` : "marks <b><code>Saved</code></b>, clears local draft safely!";
      return `<b style='color:#4ade80'>SINGLE-FLIGHT OK:</b> Sends current PATCH, then ${extra}`;
    }
  },
  exercises: [
    [
      "Why isn't plain `debounce(save, 2000)` enough when someone writes nonstop for 3 minutes?",
      "When does plain debounce fire if the user never pauses for 2 seconds?",
      "Never!",
      "It resets indefinitely until they stop typing! Add **`maxWait: 10000`** so nonstop typists still save every 10 seconds."
    ],
    [
      "User finishes saving `v3`, then types a word (`v4`) *while* `v3`'s request is in flight. Why must you NOT wipe the local draft on `v3`'s `200 OK`?",
      "Compare `sentVersion` vs `localVersion`.",
      "Newer unsaved edits.",
      "`v4` isn't on the server yet! Only clear the local draft when **`savedVersion === localVersion`**."
    ],
    [
      "How do you stop Tab 1 and Tab 2 from silently overwriting each other's long draft?",
      "What HTTP header detects stale versions?",
      "Conditional request.",
      "Send **`If-Match: savedETag`** (or `baseVersion`) — server rejects stale saves with **`409 Conflict` / `412`** so the UI asks the user to resolve!"
    ]
  ],
  myths: [
    ["Plain debounce stops all autosave bugs.", "False — nonstop typing starves it (needs **`maxWait`**) and slow requests still race (needs **single-flight**)!"],
    ["Autosave should run full form submit validation every save.", "False — users mid-sentence haven't finished yet! Save lenient **drafts**; validate strictly on **Publish**."],
    ["Last-write-wins is fine for long forms.", "False — silently erases paragraphs across two tabs/devices! Use **`If-Match` / `409`**."],
    ["`beforeunload` reliably saves drafts on mobile Safari.", "False — mobile browsers kill tabs without firing it! Rely on **`visibilitychange`/`pagehide`** + fast local drafts."],
    ["Clear `localStorage` draft as soon as any `PATCH` returns `200 OK`.", "False — only clear when **`savedVersion === localVersion`**!"]
  ],
  mistakes: [
    "Firing overlapping `PATCH` requests on every debounce tick with no single-flight lock.",
    "Auto-retrying a `409 Conflict` (blindly clobbering another tab's edits).",
    "Showing fake `'Saved'` even while edits happened mid-flight or offline.",
    "Using `fetch` `keepalive` on huge >64 KB payloads containing inline base64 images."
  ],
  say: "I design autosave around five guarantees. First, I separate lenient Draft saves from strict Publish validation so incomplete forms always save cleanly. Second, every edit increments a localVersion and persists fast to IndexedDB or localStorage keyed by userId and formId so crashes or lost connections never wipe work. Third, remote saves trigger via debounce plus maxWait — so nonstop typists still save every 10 seconds — as well as blur and visibilitychange/pagehide using keepalive. Fourth, I run a single-flight save loop: at most one PATCH is in flight at a time, and when it finishes I only clear the local draft if savedVersion equals localVersion; otherwise I immediately coalesce newer edits into one trailing PATCH, eliminating out-of-order overwrites. Finally, every PATCH sends If-Match or baseVersion so multi-tab or multi-device edits return 409 Conflict for explicit user resolution, backed by an honest status badge.",
  follow: [
    "For same-browser duplicate tabs I also broadcast a warning via BroadcastChannel so users catch the conflict before typing much, and remind them keepalive/sendBeacon cap at roughly 64 KB so images upload separately.",
    ["Why use **`maxWait`** alongside debounce?", "Plain debounce waits forever if a user types steadily without pausing; `maxWait` caps maximum unsaved exposure (e.g. 10s)."],
    ["How do you handle **offline reconnect**?", "Keep the local draft marked `'Offline — saved locally'`, listen for the `online` event, and trigger `flush()` sending the saved `baseVersion` so any remote conflict still triggers `409`."],
    ["Why is `fetch` `keepalive` capped?", "Browsers cap `keepalive` / `sendBeacon` bodies around **64 KB** — never inline base64 attachments inside your autosave JSON!"],
    ["When should you switch from **form autosave** to **CRDT/OT**?", "When **multiple people co-edit the exact same paragraph simultaneously** in real time!"]
  ],
  check: [
    ["What prevents an **older slow `PATCH`** from overwriting a newer edit?", "A **single-flight save loop** (max 1 `PATCH` in flight at a time + `localVersion > savedVersion`)."],
    ["What HTTP header stops two tabs from **silently overwriting** each other?", "**`If-Match`** (ETag / `baseVersion` → **`409 Conflict`** / **`412`**)!"]
  ],
  quiz: [
    ["What fixes plain debounce **never firing** during nonstop typing?", "Adding **`maxWait`** (e.g. `10s`)."],
    ["When is it safe to **delete the local crash draft** after a `200 OK`?", "ONLY when **`savedVersion === localVersion`** (no edits arrived mid-flight!)."],
    ["Which event is **more reliable than `beforeunload`** on mobile browsers?", "**`visibilitychange`** / **`pagehide`** (with `keepalive: true`)."],
    ["Should autosave fail with `'Required field missing'` mid-typing?", "**No!** Autosave accepts lenient **drafts**; strict validation runs on **Publish/Submit**."]
  ],
  keys: [
    "**Debounce + `maxWait` + `pagehide` (`keepalive`)** — saves promptly without starving nonstop typists.",
    "**Single-flight loop** (`localV > savedV`) — makes out-of-order overwrites impossible.",
    "**`If-Match` / `baseVersion` → `409 Conflict`** + `BroadcastChannel` warning across tabs.",
    "**Local IndexedDB draft** + honest status badge — clear **only when `savedV === localV`**!"
  ],
  moreKeys: [
    "Keep `PATCH` payloads under 64 KB for `keepalive`/`sendBeacon` (upload images separately!).",
    "Never put strict Publish validation inside the autosave endpoint."
  ],
  rule: "Persist locally fast, send one `PATCH` at a time with `If-Match`, and only mark saved when `savedVersion === localVersion`.",
  portal: {
    good: [
      "Debounce + `maxWait` + `pagehide` (`keepalive`), single-flight `PATCH` loop, `If-Match` → `409 Conflict`.",
      "Local IndexedDB draft keyed by `(userId, formId)`; clear only when `savedVersion === localVersion`."
    ],
    code: {
      lang: "js",
      tags: ["architecture", "reliability", "storage"],
      src: "if (res.status === 409) { pauseAutosave(); showConflictModal(); }\n// Only delete local draft when savedV === localV!"
    }
  }
});
