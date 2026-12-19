registerGuide("offset-vs-cursor-pagination", {
  id: "offset-vs-cursor-pagination",
  track: "design",
  order: 8,
  level: "Easy",
  title: "Offset vs cursor pagination, and which one a feed needs",
  concepts: ["api", "architecture", "performance", "database"],
  goal: "You will be able to prove **why offset (`?page=2`) breaks live feeds** (duplicates & skipped items!), explain **how opaque cursors (`(createdAt, id)`) stay rock-solid**, and pick **offset vs cursor vs keyset** cleanly in interviews!",
  expects: "Must-know system-design building block! Interviewers specifically watch for the **new-post shift bug (duplicate on page 2)**, the **DB `OFFSET 100000` slow scan**, the **tie-breaker rule `(timestamp, id)`** for identical timestamps, and **opaque server-generated cursors**!",
  ask: [
    "Compare **offset pagination** and **cursor pagination**.",
    "Why do **duplicate or missing items** happen in a live feed using `?page=2`?",
    "What breaks if your cursor uses **only `createdAt`** (without a unique `id` tie-breaker)?"
  ],
  words: [
    ["Offset pagination", "`LIMIT 20 OFFSET 40` (`?page=3&limit=20`) — skips the first N matching rows."],
    ["Cursor (keyset) pagination", "`WHERE (created_at, id) < (c_time, c_id) LIMIT 20` — starts right **after the last seen row**."],
    ["Opaque cursor", "Base64-encoded server token (`eyJ0IjoxNzAwLCJpZCI6NDJ9`) — client sends it back verbatim without parsing it!"],
    ["Drift / Shift bug", "New row inserted at top pushes row #20 into page 2 (**duplicate!**); deleting a row pulls #21 into page 1 (**skipped!**)."],
    ["Tie-breaker", "Adding unique **`id`** alongside `created_at` so two posts created in the **same millisecond** never skip or repeat!"],
    ["`hasMore` / `LIMIT + 1` trick", "Server fetches **`limit + 1`** rows (e.g. `21` for page size `20`) — if `21` come back, **`hasNextPage = true`** (no slow `COUNT(*)`!)."],
    ["Deep page scan", "DB running `OFFSET 100000 LIMIT 20` still scans & discards **100,000 rows** — gets linearly slower deeper down!"],
    ["Random page jump", "Jumping straight from Page 1 to **Page 37** — **easy in offset**, impossible in pure cursor pagination."],
    ["Bidirectional cursor", "`after`/`first` + `before`/`last` (Relay Connection spec) for loading older *and* newer items (e.g. chat!)."],
    ["Dedupe by ID", "Frontend merges incoming pages into a map keyed by `post.id` — safety net against any backend rank change."],
    ["Snapshot / pinned sort", "Holding the feed order steady while scrolling (show a *'3 new posts'* pill instead of shifting items!)."],
    ["Relay connection shape", "Standard `{ edges: [{ node, cursor }], pageInfo: { hasNextPage, endCursor } }` response contract."]
  ],
  like: [
    "Counting from the top of a deck vs putting a bookmark after a specific card",
    "Think of someone sneaking new cards onto the top of the pile while you read!",
    [
      ["Offset (`page=2`)", "*'Skip 2 cards and hand me the next 2.'* If someone slips a new card on top, **card #2 gets handed to you again**!"],
      ["Cursor (`after=card_4`)", "*'Find card 4 and hand me the next 2 after it.'* Even if 10 new cards land on top, **you pick up right where you left off**!"]
    ]
  ],
  flow: [
    "**Batch 1:** `GET /feed?limit=20` → returns items + **`nextCursor`** + **`hasMore`**",
    "**New post arrives at top** (while user scrolls!)",
    "**Offset fails:** `?page=2` shifts everything → **duplicate post!**",
    "**Cursor wins:** `?after=nextCursor` → **exact next 20 items** (using **`(created_at, id)`** index!)"
  ],
  who: ["Offset (`LIMIT/OFFSET`)", "Cursor (`(time, id)`)", "Opaque token", "`LIMIT + 1` trick", "Dedupe by `id`"],
  read: "Use **cursor pagination** for **feeds, chats, logs, and infinite scroll**; keep **offset** for **static admin tables** where users must jump to page 42!",
  explain: [
    "**Offset pagination** (`?page=2&limit=20`) asks the database to sort results, **throw away the first 20**, and return the next 20. It shines when users need **numbered pages (`1, 2, 3 … 42`)** on mostly static admin tables. On a live feed, it fails two ways: **(1) Correctness:** a new post inserted above shifts items down so **you see the last post of Page 1 again on Page 2** (and deletions silently **skip** posts!). **(2) Speed:** `OFFSET 100000` forces the database to scan 100,000 rows every single time.",
    "**Cursor pagination** (keyset pagination) gives the client an **opaque bookmark** (`nextCursor`) pointing to the last row of the current batch. On the next request, SQL jumps straight via the **composite index `(created_at, id)`** to the rows right after that bookmark — **O(log N)** even a million rows deep, immune to inserts/deletes at the top!",
    "One classic trap: **never use `created_at` alone as your cursor!** If 5 posts share the exact same millisecond timestamp, the second page either repeats or skips some of them. Always pair it with a unique monotonic **`id` tie-breaker** (`(created_at, id) < (c_time, c_id)`), and fetch **`limit + 1`** rows on the server so you know **`hasMore`** without an expensive `SELECT COUNT(*)`!"
  ],
  steps: [
    [
      "Pick **cursor** for feeds/chats, **offset** for page-numbered tables",
      "Infinite scroll, activity streams, logs, chats → **cursor**. Admin report with 'Jump to Page 12' → **offset**.",
      "Matches both UX expectations and database performance characteristics."
    ],
    [
      "Build a **composite sort key with a tie-breaker**",
      "Sort by `(created_at DESC, id DESC)` — **never** `created_at` alone!",
      "Prevents silent skips/duplicates when multiple rows share the exact same timestamp."
    ],
    [
      "Encode the cursor as an **opaque string**",
      "Base64-encode JSON (`{ t, id }`) on the server; client **only sends it back** untouched.",
      "Lets the backend change ranking/sort columns later without breaking deployed mobile/web clients!"
    ],
    [
      "Use **`LIMIT + 1`** for **`hasMore`**",
      "Ask DB for `limit + 1` rows; return `limit` rows and set `hasMore = rows.length > limit`.",
      "Avoids running an expensive `COUNT(*)` query on millions of rows just to show a 'Load more' button."
    ],
    [
      "Dedupe by `id` in the **client cache**",
      "Merge fetched pages into a normalized map (`postsById`) + ordered array of unique `id`s.",
      "Protects React `key`s and UI integrity even for **algorithmically ranked feeds** that re-score between fetches!"
    ],
    [
      "Never auto-prepend new posts above the reader",
      "Show a floating **'3 new posts'** banner that scrolls to top / prepends only on click.",
      "Prevents **Cumulative Layout Shift (CLS)** and saves the reader from losing their exact reading spot!"
    ]
  ],
  detail: {
    gives: "Duplicate-free, skip-free, constant-speed pagination even millions of rows deep on high-write live feeds.",
    not: "Pure cursor pagination cannot jump straight to 'Page 50' — and for ranked ML feeds you also need server snapshots or client deduping."
  },
  tables: [
    {
      at: 1,
      title: "Offset vs Cursor pagination compared",
      head: ["Dimension", "Offset (`page=N`)", "Cursor (`after=token`)"],
      rows: [
        ["**New item added at top**", "**Duplicates!** (shifts down)", "**Stable** (zero shift!)"],
        ["**Item deleted above**", "**Skips next item!**", "**Stable** (zero skip!)"],
        ["**Jump to Page 50**", "**Yes**", "No (sequential only)"],
        ["**Deep-page DB speed**", "Slow (`O(offset)` scan)", "**Fast** (`O(log N)` index seek)"],
        ["**Total count**", "Often runs slow `COUNT(*)`", "Uses **`LIMIT + 1`** (`hasMore`)"],
        ["**Best fit**", "Admin tables, search UIs", "**Feeds, chats, timelines, logs**"]
      ],
      note: "For **deletable cursors** (where the row referenced by `after` was deleted), composite `(created_at, id) < (...)` still works cleanly!"
    }
  ],
  more: {
    2: {
      how: "Run this proof in Node/Console to see **duplicates on offset** vs **exact continuation on `(time, id)` cursor**:",
      lang: "js",
      code: "let db = [{id:5,t:100},{id:4,t:100},{id:3,t:90},{id:2,t:80},{id:1,t:70}];\nconst byOffset = (p, n=2) => db.slice(p*n, (p+1)*n).map(x=>x.id);\nconst byCursor = (c, n=2) => db.filter(x => x.t < c.t || (x.t === c.t && x.id < c.id)).slice(0, n).map(x=>x.id);\nconst page1 = db.slice(0, 2); // [{id:5,t:100}, {id:4,t:100}]\ndb = [{id:6,t:110}, ...db]; // new post arrives!\nconsole.log('offset p2:', byOffset(1).join(','));\nconsole.log('cursor p2:', byCursor(page1[1]).join(','));",
      out: "offset p2: 4,3\ncursor p2: 3,2",
      see: "Offset **duplicated post `4`**! Cursor `(t:100, id:4)` returned **`3,2`** perfectly — even though `5` and `4` had the **same timestamp `100`**!",
      trade: "Requires a composite `(created_at, id)` index on the backend."
    }
  },
  staff: [
    "**Deleted cursor row?** If your SQL did `WHERE id > (SELECT id ...)` and that item was deleted, it breaks! Compare the **decoded `(created_at, id)` tuple directly** (`WHERE (created_at, id) < (c_t, c_id)`).",
    "**Algorithmic / ranked feeds:** scores change constantly, so a plain `(created_at, id)` cursor won't work. Pass a **`seenIds` bloom/snapshot ID** or freeze the ranked list in Redis for the session TTL + **dedupe by `id`** on the client!",
    "**Search engines (Elasticsearch):** deep `from/size` is capped (default 10,000); use **`search_after`** (cursor equivalent!) for deep pagination.",
    "**UX & URLs:** remember infinite scroll traps users trying to reach the footer and hurts keyboard users — consider a **'Load more'** button (or preserve `cursor` in URL history for Back navigation!)."
  ],
  deeper: {
    titles: [
      "SQL `WHERE (created_at, id) < (...)` tie-breaker & deleted rows",
      "Why `LIMIT + 1` beats `SELECT COUNT(*)` at scale",
      "Handling **ranked ML feeds** (Redis session snapshots + client dedupe)",
      "Accessible pagination: infinite scroll vs 'Load more' button"
    ],
    next: ["feed", "rest-vs-graphql-frontend", "design-realtime-dashboard"]
  },
  practice: {
    title: "3 rules for rock-solid feed pagination",
    after: 1,
    points: [
      ["Opaque cursor + tie-breaker", "Always include a unique **`id`** with `created_at` (never timestamp alone!)."],
      ["`LIMIT + 1` for `hasMore`", "Skip expensive `COUNT(*)` queries — just fetch 1 extra row."],
      ["Merge by `id` + banner", "Client dedupes by `id` and shows *'New posts'* pill instead of jumping scroll."]
    ]
  },
  senior: {
    layers: {
      title: "Backend + Frontend pagination contract",
      head: ["Layer", "Design choice", "Prevents"],
      rows: [
        ["DB index", "Composite `(created_at DESC, id DESC)`", "Slow scans & tie skips"],
        ["API token", "Opaque Base64 `{ t, id }` cursor", "Client coupling to sort column"],
        ["`hasMore`", "`LIMIT + 1` query", "Multi-second `COUNT(*)`"],
        ["Client state", "Map by `id` + ordered `ids[]`", "React duplicate key warnings"]
      ],
      note: "Always make cursor APIs **idempotent** so a retried network request returns the exact same next page!"
    },
    groups: [
      [
        "Ranked-feed caveat",
        [
          ["No pure timestamp order", "Use a **session snapshot ID** (or `excludeIds` / short-lived cached ranking) so page 2 doesn't drift wildly!"]
        ]
      ]
    ],
    measure: [
      "**Verify with load:** test inserting 1 row between Page 1 & Page 2 **and** deleting row #1 — assert **0 duplicates & 0 skips**!"
    ],
    code: {
      lang: "json",
      src: "{\n  \"items\": [ { \"id\": \"p4\", \"createdAt\": \"2026-01-01T10:00:00Z\" } ],\n  \"pageInfo\": { \"nextCursor\": \"eyJ0IjoxNzY3MjYxNjAwLCJpZCI6InA0In0\", \"hasMore\": true }\n}",
      see: "Client treats `nextCursor` as an **opaque string** — never parses or modifies it!"
    },
    add: "Senior engineers prove the **offset duplicate/skip bug**, require **`(created_at, id)` tie-breakers**, fetch **`LIMIT + 1`** instead of `COUNT(*)`, explain **opaque cursors**, and address **ranked feeds + client deduping + deleted cursor rows**."
  },
  sources: [
    ["GraphQL Cursor Connections Specification (Relay)", "https://relay.dev/graphql/connections.htm"],
    ["Use The Index, Luke: No Offset (Keyset Pagination)", "https://use-the-index-luke.com/no-offset"]
  ],
  code: `// Minimal opaque cursor encoder/decoder + stable feed merger
function encodeCursor(item) {
  return btoa(JSON.stringify({ t: item.t, id: item.id }));
}

function decodeCursor(token) {
  return JSON.parse(atob(token));
}

function mergePage(byId, orderIds, incomingItems) {
  const nextById = { ...byId };
  const seen = new Set(orderIds);
  const nextIds = [...orderIds];
  for (const item of incomingItems) {
    nextById[item.id] = item; // always take latest copy
    if (!seen.has(item.id)) {
      seen.add(item.id);
      nextIds.push(item.id);
    }
  }
  return { byId: nextById, orderIds: nextIds };
}

const c = encodeCursor({ t: 100, id: "p4" });
console.log("decoded:", decodeCursor(c));
console.log("merged:", mergePage({ p4: { id: "p4" } }, ["p4"], [{ id: "p4" }, { id: "p3" }]).orderIds);`,
  walk: [
    "`encodeCursor` packs both **`t` (timestamp)** and **`id` (tie-breaker)** into an opaque string.",
    "`mergePage` stores each record **once by `id`** (`byId`) and appends only unseen IDs to `orderIds`.",
    "Notice duplicate **`p4`** is harmlessly deduplicated — no duplicate React keys, no double cards!",
    "In real server code, **sign or validate** decoded cursors so callers can't inject invalid types."
  ],
  blocks: {
    main: ["js", "Opaque cursor + deduplicating page merger"],
    intro: "Compare the `LIMIT + 1` `hasMore` helper right in Node:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "LIMIT + 1 trick (no COUNT(*) needed)",
        src: "function sliceWithHasMore(rowsFromDb, limit) {\n  const hasMore = rowsFromDb.length > limit;\n  return { items: rowsFromDb.slice(0, limit), hasMore };\n}\nconsole.log(sliceWithHasMore([1,2,3], 2));\nconsole.log(sliceWithHasMore([1,2], 2));",
        out: "{ items: [ 1, 2 ], hasMore: true }\n{ items: [ 1, 2 ], hasMore: false }",
        notes: [
          "Requesting **`limit + 1`** rows tells you accurately whether another page exists at zero extra query cost!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "newPosts", label: "New posts inserted at top while reading", min: 0, max: 3, value: 1 },
      { id: "cursorMode", label: "Mode (0=offset ?page=2, 1=cursor ?after=p4)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      let db = [5, 4, 3, 2, 1];
      for (let i = 0; i < v.newPosts; i++) db.unshift(6 + i);
      const p2 = v.cursorMode ? db.filter(x => x < 4).slice(0, 2) : db.slice(2, 4);
      const dupes = p2.filter(x => x === 5 || x === 4);
      const status = dupes.length ? `<b style='color:#f87171'>DUPLICATES: ${dupes.join(", ")}!</b>` : `<b style='color:#4ade80'>Clean continuation! (0 duplicates, 0 skips)</b>`;
      return `Page 1 was: <b>[5, 4]</b><br>DB now: [${db.join(", ")}]<br>Page 2 returns: <b>[${p2.join(", ")}]</b> — ${status}`;
    }
  },
  exercises: [
    [
      "Why does deleting post #1 on Page 1 break `?page=2`?",
      "Trace `[5, 4, 3, 2, 1]` with page size 2 when `5` is deleted after Page 1.",
      "Index shift.",
      "DB becomes `[4, 3, 2, 1]`. `?page=2` (`slice(2, 4)`) returns **`[2, 1]`** — post **`3` was silently skipped forever**!"
    ],
    [
      "Why isn't `createdAt` alone safe as a cursor?",
      "Two users post at `10:00:00.123Z`.",
      "Strict `<` comparison.",
      "`WHERE created_at < '10:00:00.123Z'` **skips** the second post at that same millisecond! Add **`id`** as a tie-breaker."
    ],
    [
      "How do you avoid a slow `SELECT COUNT(*)` just to show a 'Load more' button?",
      "How many rows should you ask the DB for?",
      "One extra row.",
      "Fetch **`limit + 1`** rows! If `limit + 1` rows return, **`hasMore = true`** and trim the extra row before responding."
    ]
  ],
  myths: [
    ["Offset pagination is always buggy.", "False — it's great for **mostly static tables** where jumping to Page 20 is required."],
    ["Using `createdAt` alone is a complete cursor.", "False — identical timestamps **skip or duplicate** rows unless paired with unique **`id`**!"],
    ["Clients should build the cursor themselves (`?after=lastItem.createdAt`).", "False — **server-generated opaque cursors** let backends change sort logic without breaking clients."],
    ["You always need `SELECT COUNT(*)` to disable 'Next page'.", "False — **`LIMIT + 1`** gives exact `hasMore` for free!"],
    ["Cursor pagination eliminates duplicate bugs on ranked ML feeds.", "Ranked feeds can still re-score between requests — pair with **session snapshots** and **client dedupe by `id`**!"]
  ],
  mistakes: [
    "Using `?page=2` for an infinite social feed or chat log.",
    "Building a cursor from `createdAt` alone with no unique `id` tie-breaker.",
    "Running `COUNT(*)` on huge tables just to know whether to render 'Load more'.",
    "Auto-inserting newly fetched posts above the user's viewport."
  ],
  say: "Offset pagination asks the database to skip N rows and return the next batch, which is ideal for static admin tables where users jump straight to page 42. For live feeds or chats, though, it fails in two ways: correctness — a new post inserted at the top shifts items down so page 2 repeats the last item of page 1, and deletions silently skip items — and performance, because large OFFSET scans still walk and discard thousands of rows. Cursor pagination fixes both by using a server-generated opaque bookmark built from a composite sort key like created_at plus a unique id tie-breaker, so identical timestamps never skip or duplicate. On the server I fetch limit plus one rows to compute hasMore without COUNT(*), and on the client I merge into a normalized map keyed by id and show a 'new posts' banner instead of jumping the reader's scroll.",
  follow: [
    "If the feed is ML-ranked rather than chronological, a plain timestamp cursor won't stay steady — I'd snapshot the ordered ID list server-side for the session TTL while still deduplicating by ID on the client.",
    ["Why must the cursor include a **unique `id`**?", "Because two items can share the exact same `created_at` timestamp; without a tie-breaker, strict `<` skips one and `<=` duplicates one."],
    ["How does **`LIMIT + 1`** work?", "Query `limit + 1` rows; if you receive the extra row, set `hasMore: true` and return only the first `limit` rows."],
    ["Why keep the cursor **opaque**?", "Clients just echo it back, so the server can safely evolve sorting/indexing rules without breaking old apps."],
    ["What if the item that produced the cursor gets **deleted**?", "Comparing decoded **`(created_at, id)` directly** in SQL (`WHERE (created_at, id) < (...)`) still works cleanly even after deletion!"]
  ],
  check: [
    ["What two bugs hit `?page=2` when items are added/removed at the top?", "**Duplicates** (on insert) and **skipped items** (on delete)!"],
    ["What fixes identical-timestamp collisions in a cursor?", "A **composite tie-breaker**: **`(created_at, id)`**!"]
  ],
  quiz: [
    ["How do you compute `hasMore` without `SELECT COUNT(*)`?", "Fetch **`LIMIT + 1`** rows and check `rows.length > limit`."],
    ["Why is `OFFSET 100000` slow on big tables?", "The DB still scans and discards **100,000 rows** before returning 20."],
    ["When is **offset** better than cursor pagination?", "Static admin/report tables where users must **jump to page N**."],
    ["Why should cursors be **opaque** strings?", "Decouples clients from backend sort columns so backends can evolve safely."]
  ],
  keys: [
    "**Offset fails live feeds:** inserts cause **duplicates**, deletes cause **skips**, deep `OFFSET` scans get **slow**.",
    "**Cursor (`(created_at, id)`):** `O(log N)` composite index seek + **tie-breaker** for same-ms posts!",
    "**Opaque server token + `LIMIT + 1`:** safe backend evolution + exact **`hasMore`** with zero `COUNT(*)`.",
    "**Client safety:** dedupe into map by `id` + show **'New posts'** pill instead of shifting scroll."
  ],
  moreKeys: [
    "Elasticsearch equivalent of cursor pagination is **`search_after`**.",
    "Never forget keyboard accessibility — consider **'Load more'** over pure endless scroll."
  ],
  rule: "Feeds and chats get opaque `(timestamp, id)` cursors + `LIMIT + 1`; static page-jump tables keep offset.",
  portal: {
    good: [
      "Offset causes duplicates/skips on live feeds and slow deep scans (`O(offset)`).",
      "Use opaque `(created_at, id)` cursor + `LIMIT + 1` (`hasMore`) + client dedupe by `id`."
    ],
    code: {
      lang: "sql",
      tags: ["api", "database", "performance"],
      src: "SELECT * FROM posts\nWHERE (created_at, id) < ($1, $2)\nORDER BY created_at DESC, id DESC LIMIT 21;"
    }
  }
});
