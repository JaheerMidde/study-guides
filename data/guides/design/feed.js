registerGuide("feed", {
  id: "feed",
  track: "design",
  order: 11,
  level: "Medium",
  title: "Design an infinite news feed",
  concepts: ["architecture", "performance", "caching", "accessibility"],
  goal: "You will be able to design a production **infinite news feed** end-to-end — **cursor pagination, `IntersectionObserver` prefetch, normalized `Map`/id store, list virtualisation (windowing), optimistic likes with rollback, CLS-free images, keyboard accessibility, and scroll restoration on Back**!",
  expects: "Classic frontend system design question! Interviewers listen for: **cursor pagination** (no duplicates when new posts arrive), **virtualisation** for 1,000+ posts, **optimistic likes with idempotency & rollback**, **fixed image aspect ratios (0 CLS)**, **'New posts' banner** (don't shift scroll!), and **scroll restoration + ARIA feed pattern**!",
  ask: [
    "How do you design an **infinite news feed** that stays smooth after scrolling 500 posts?",
    "How do **likes feel instant**, and what happens if the request fails or gets retried?",
    "What happens when the user opens a post and hits **Back**?"
  ],
  words: [
    ["Cursor pagination", "Ask for items after an opaque marker (`(created_at, id)`) instead of `?page=2`, preventing duplicates/skips when new posts arrive."],
    ["Sentinel element", "An invisible empty `<div>` near the bottom observed by `IntersectionObserver` with `rootMargin: '600px'` to trigger prefetch early."],
    ["Virtualisation (windowing)", "Rendering **only visible posts + small overscan buffer** in the DOM so memory and paint stay flat even at 5,000 items."],
    ["Variable-height measurement", "Caching measured `ResizeObserver` heights per post ID so scrolling up/down in a virtualized feed doesn't jitter."],
    ["Normalized cache", "Storing each post **once by `id`** (`byId`), while feeds hold ordered arrays of `postId`s — one like updates everywhere!"],
    ["Optimistic update", "Updating heart + count **before** the server responds, storing previous state so failure rolls back cleanly."],
    ["Idempotent like", "Sending explicit desired state **`{ liked: true }`** (`PUT`/`DELETE`), NOT blind `toggle`, so retrying never double-flips!"],
    ["In-flight deduplication", "Guarding `loadMore()` with `isFetching` + `AbortController` so fast scrolling never fires duplicate cursor requests."],
    ["Layout shift (CLS)", "Sending `width`/`height` (or `aspect-ratio`) with every image/video from the API so late media never pushes text down."],
    ["Scroll restoration", "Keeping the cached feed + scroll offset (or anchor post ID + viewport delta) so pressing **Back** lands at the exact post."],
    ["New-posts pill", "Holding live/polled newer posts in a buffer behind a floating *'5 new posts'* button so content never jumps above the reader."],
    ["Bounded cache / LRU", "Evicting decoded media blobs or far-away pages after long sessions to stop mobile tabs from getting killed for OOM."]
  ],
  like: [
    "A sushi conveyor belt",
    "Plates keep arriving smoothly while you eat — you never move your seat or hold all 500 plates on the table!",
    [
      ["The cursor", "Remembering the **last plate you took**, not counting from the kitchen (`?page=2`)."],
      ["Virtualisation", "Only keeping the **5–10 plates in front of you** on the table at once."],
      ["Optimistic like", "Marking a plate eaten immediately — and putting the badge back if the bill rejects it."],
      ["New-posts pill", "Stacking fresh plates on a side tray until **you** choose to pull them forward."]
    ]
  ],
  flow: [
    "**Initial load:** fetch `GET /feed?limit=20` → skeleton cards with **exact aspect ratios**",
    "**Prefetch:** `IntersectionObserver` (`rootMargin: '600px'`) hits sentinel → fetch `after=nextCursor`",
    "**Merge:** store posts once in **`byId` Map** + append unique `ids[]`",
    "**Render:** **virtualize** visible posts + overscan buffer (cache measured heights!)",
    "**Mutate:** optimistic **idempotent** like (`PUT { liked: true }`) → rollback + toast on error"
  ],
  who: ["Cursor + sentinel", "Virtualize DOM", "Normalized `byId`", "Optimistic + rollback", "Restore scroll"],
  read: "Keep **one source of truth per post**, **load before the bottom with a cursor**, **render only what's on screen**, and **never jump the user's scroll position**!",
  explain: [
    "A great news feed splits into **4 clean layers**: **(1) Pagination & transport:** fetch small batches (15–20 posts) with an **opaque `(created_at, id)` cursor** and `LIMIT + 1` `hasMore`. Attach an **`IntersectionObserver`** to a bottom sentinel with `rootMargin: '600px'` so the next page starts loading before the reader hits a spinner — guarded by an in-flight lock so rapid scrolling never fires two identical requests.",
    "**(2) Data & mutations:** normalize posts **once by `id`** (`byId` map + ordered `ids[]` list). If a post appears on both Home and Profile, liking it updates **both screens at once**! Make likes **optimistic** (fill heart + increment count immediately, save snapshot for rollback + retry toast on error) and **idempotent** (`PUT /posts/:id/like` with `{ liked: true }`, *never* blind `toggle`, so a retried timeout never unlikes!).",
    "**(3) Rendering & memory:** keep the DOM tiny with **virtualisation** (render only visible viewport + ~5 overscan rows, caching measured heights for variable text/image posts). Require the API to ship **`width` & `height`** for every image/video so the browser reserves exact space (**0 CLS**). Never auto-insert live new posts above the viewport — buffer them behind a **'5 new posts'** pill. **(4) Back navigation & a11y:** preserve cached pages + scroll anchor on **Back**, support **Retry** when pagination fails, and offer a keyboard-reachable **'Load more'** button (or WAI-ARIA `role='feed'`) so users can still reach the footer!"
  ],
  steps: [
    [
      "Fetch page 1 quickly with sized skeletons",
      "Request `GET /feed?limit=20` with **server-supplied image dimensions**; render matching-height skeletons immediately.",
      "Users perceive instant speed and **zero CLS** when images pop in."
    ],
    [
      "Prefetch next pages with cursor + `IntersectionObserver`",
      "Place a sentinel near the bottom (`rootMargin: '600px'`); call `loadMore()` only when `!isFetching && hasMore && cursor`.",
      "Next batch usually arrives before the user sees a spinner — with **0 duplicates** on live inserts."
    ],
    [
      "Normalize posts into `byId` + ordered `ids[]`",
      "Merge incoming pages by `post.id`, keeping newer server fields while preserving stable list position.",
      "Eliminates duplicate React keys and keeps likes/edits/deletes consistent across Home, Profile, and Detail views."
    ],
    [
      "Virtualize long lists & cache variable heights",
      "Render only viewport rows + overscan (`paddingTop` / `transform` spacers); measure real heights once via `ResizeObserver`.",
      "Scrolling 1,000+ rich posts stays at **60 fps** without crashing mobile browsers with 50,000 DOM nodes."
    ],
    [
      "Make likes **optimistic, idempotent, and reversible**",
      "Snapshot previous `{ liked, count }`, update UI immediately, send **`PUT` / `DELETE`** (not `toggle`!), rollback + toast on failure.",
      "Instant feedback feel without risking double-flipped counts on network retries."
    ],
    [
      "Handle failures, live posts, Back navigation, and a11y",
      "Keep loaded posts + show inline **Retry** on error; buffer live updates behind **'New posts'** pill; restore scroll anchor on Back; consider **'Load more'** fallback for footer/keyboard users.",
      "These edge cases separate a real production feed from a fragile prototype!"
    ]
  ],
  detail: {
    gives: "Smooth 60 fps scrolling over thousands of posts, instant interactions, zero duplicate bugs, and rock-solid Back navigation.",
    not: "Algorithmic feeds still shift rankings between visits — combine client `id` deduping with short-lived server session snapshots.",
    seq: {
      at: 5,
      lanes: ["Reader", "Page", "Server"],
      rows: [
        ["Like", 0, 1, "Taps the heart"],
        ["Like", 1, 0, "Heart fills at once (+1)"],
        ["Like", 1, 2, "PUT /posts/9/like { liked: true }"],
        ["It fails", 2, 1, "500 / Timeout"],
        ["It fails", 1, 0, "Rollback heart (-1) + Retry toast"]
      ],
      read: "Optimistic updates show results instantly, while explicit `liked: true` makes retries idempotent and snapshots enable clean rollback."
    }
  },
  tables: [
    {
      at: 2,
      title: "Page number (`offset`) vs Cursor pagination in a live feed",
      head: ["Scenario", "Offset (`?page=2`)", "Cursor (`?after=token`)"],
      rows: [
        ["New post arrives above", "**Duplicates** last post of Page 1", "**Stays exact** (0 dupes)"],
        ["Post deleted above", "**Skips** next unread post", "**Stays exact** (0 skips)"],
        ["Jump to Page 50", "Yes", "No (sequential)"],
        ["Deep scroll speed", "Slow (`OFFSET 10000` scan)", "**Steady** (`(created_at, id)` index)"],
        ["Good for", "Static admin tables", "**Feeds, chats, timelines**"]
      ],
      note: "Always create an **opaque** cursor on the server using **`(created_at, id)`** tie-breaker!"
    }
  ],
  more: {
    3: {
      how: "Press F12 (Inspect → Console), paste and run to see **cursor + `Map` dedupe** working together:",
      lang: "js",
      code: "const posts = new Map();\nconst addPage = items => items.forEach(p => posts.set(p.id, p));\naddPage([{ id: 1, likes: 0 }, { id: 2, likes: 5 }]);\naddPage([{ id: 2, likes: 6 }, { id: 3, likes: 1 }]); // post 2 updated!\nconsole.log([...posts.keys()].join(' '));\nconsole.log('likes on post 2:', posts.get(2).likes);",
      out: "1 2 3\nlikes on post 2: 6",
      see: "`Map` preserves original insertion order (`1 2 3`) while overwriting post `2` with the fresh `likes: 6` snapshot!",
      trade: "Uses slightly more client state structure than a raw array, eliminating duplicate/stale bugs everywhere."
    }
  },
  staff: [
    "**Don't break keyboard / footer access:** endless scroll makes footers unreachable and creates focus traps — use WAI-ARIA `role='feed'` (with `aria-posinset`/`aria-setsize`) or switch to a **'Load more'** button after 3 auto-loads!",
    "**Per-post mutation queues:** if a user taps Like → Unlike → Like fast while offline/slow, serialize mutations per `postId` (or attach a monotonic client version!) so an older slow response doesn't overwrite the newer tap!",
    "**Media decoding & memory cap:** pause off-screen `<video>` elements with `IntersectionObserver`, load `loading='lazy'` + responsive `srcset` images, and release far-off DOM rows via virtualisation.",
    "**Client error boundary per card:** one malformed post JSON or broken embed shouldn't white-screen the entire feed — isolate each post card in an ErrorBoundary + fallback!"
  ],
  deeper: {
    titles: [
      "Variable-height list virtualisation (`ResizeObserver` height cache)",
      "Serializing rapid optimistic Like/Unlike toggles per `postId`",
      "Scroll restoration: anchor post ID vs raw `scrollY`",
      "WAI-ARIA Feed pattern & reachable footers"
    ],
    next: ["offset-vs-cursor-pagination", "news-feed-client-data-layer", "responsive-product-image-gallery"]
  },
  practice: {
    title: "How production teams keep feeds fast & trustworthy",
    after: 1,
    points: [
      ["Reserve space", "Ship image `width`/`height` in the feed JSON — **0 CLS**."],
      ["Prefetch early", "`IntersectionObserver` with `rootMargin: '600px'` + in-flight lock."],
      ["Survive retries", "Send **`PUT { liked: true }`** / **`DELETE`** (idempotent!) + rollback snapshot."]
    ]
  },
  senior: {
    layers: {
      title: "Infinite news feed architecture",
      head: ["Layer", "Design", "Key edge case handled"],
      rows: [
        ["API", "Opaque `(created_at, id)` cursor + `LIMIT + 1`", "New inserts, deletions, ties"],
        ["Cache", "Normalized `byId` + ordered `ids[]`", "Duplicate cards, cross-view sync"],
        ["DOM", "Virtual window + cached heights", "5,000-post memory / jank"],
        ["Mutations", "Optimistic + **idempotent** + per-ID queue", "Fast double-taps & retries"],
        ["UX / A11y", "New-posts pill, Retry button, anchor restore", "No scroll jumps, Back works"]
      ],
      note: "Keep a **'Load more'** fallback or `role='feed'` so keyboard & screen-reader users aren't trapped."
    },
    groups: [
      [
        "Non-obvious race condition",
        [
          ["Like → Unlike on slow 3G", "If Request #1 (`like`) arrives *after* Request #2 (`unlike`), stale server data flips the heart back on! Cancel previous or **serialize per `postId`**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** Time to first post (LCP), **CLS**, **memory growth** after 10 min of scrolling, **failed/rolled-back optimistic likes**, and **duplicate post IDs rendered**."
    ],
    code: {
      lang: "js",
      src: "const io = new IntersectionObserver(([e]) => {\n  if (e.isIntersecting && !loading && cursor) loadMore();\n}, { rootMargin: '600px' });\nio.observe(sentinel);",
      see: "Triggers the next cursor fetch **600px before the bottom** while guarding duplicate in-flight requests!"
    },
    add: "Senior answers design **data first** (`byId` + opaque cursor + `LIMIT+1`), pair **virtualisation + media dimensions + offscreen video pause**, defend **idempotent optimistic likes against out-of-order races**, isolate failing cards, and protect **Back restoration + keyboard/footer access**."
  },
  sources: [
    ["W3C WAI-ARIA APG: Feed Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/feed/"],
    ["MDN: Intersection Observer API", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API"],
    ["web.dev: Cumulative Layout Shift (CLS)", "https://web.dev/articles/cls"]
  ],
  code: `// Minimal feed controller: cursor lock + idempotent optimistic like + rollback
const io = new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !loading && cursor) loadMore();
}, { rootMargin: "600px" });
io.observe(sentinel);`,
  walk: [
    "The observer watches an empty sentinel element placed near the end of the feed.",
    "`rootMargin: '600px'` starts loading **600px early** so the reader rarely waits for a spinner.",
    "`!loading && cursor` stops duplicate in-flight requests and stops cleanly at the end of the feed.",
    "Pair with a visible **Retry** button on error and cleanup (`io.disconnect()`) on unmount!"
  ],
  blocks: {
    main: ["javascript", "Load before the end with IntersectionObserver"],
    intro: "The first block decides when to load. The second merges overlapping pages by `id` safely:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Merge pages by id (zero duplicates!)",
        src: "const posts = new Map();\nconst addPage = items => items.forEach(p => posts.set(p.id, p));\n\naddPage([{ id: 1, likes: 0 }, { id: 2, likes: 5 }]);\naddPage([{ id: 2, likes: 6 }, { id: 3, likes: 1 }]); // post 2 again, but newer\nconsole.log([...posts.keys()].join(' '));\nconsole.log('likes on post 2:', posts.get(2).likes);",
        out: "1 2 3\nlikes on post 2: 6",
        notes: [
          "`Map` preserves insertion order so post `2` stays in place without jumping.",
          "The newer copy replaces the older one so every view shows `6` likes!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "size", label: "Posts per request", min: 5, max: 100, step: 5, value: 20 },
      { id: "read", label: "Posts the user reads", min: 5, max: 200, step: 5, value: 50 }
    ],
    run: v => {
      const req = Math.ceil(v.read / v.size);
      return `<b>${req}</b> request(s), and <b>${req * v.size - v.read}</b> posts downloaded but never read. Small pages waste less; large pages make fewer trips!`;
    }
  },
  exercises: [
    [
      "Break page numbers",
      "A feed shows 10 posts per page. You read page 1, then 2 new posts appear. What do you see at the top of page 2?",
      "Everything shifts down by two.",
      "The **last two posts of page 1 again**! A cursor says 'after this post', so new inserts never shift what comes next."
    ],
    [
      "Undo a like safely",
      "An optimistic like fails with `500`. What should the reader see?",
      "The screen already filled the heart.",
      "Heart reverts to empty, count drops back by 1, and a concise error toast offers **Retry** — never fail silently!"
    ],
    [
      "Prevent double-unlike on rapid taps",
      "User taps Like then Unlike quickly on slow 3G. What breaks with `POST /toggle`?",
      "Out-of-order retry.",
      "Blind `toggle` flips wrong state on retries! Send explicit **`PUT { liked: true }`** / **`DELETE`** and **serialize/abort stale requests per `postId`**."
    ]
  ],
  myths: [
    ["Infinite scroll is always better than pagination.", "Browsing loves it; goal-driven search and **reaching the footer** often do better with pages or a **'Load more'** button!"],
    ["A cursor is just a fancy name for a page number.", "False — it marks a **position in the stream**, immune to new inserts above."],
    ["Optimistic updates are safe because APIs usually succeed.", "False — they are only safe with **snapshot rollback + clear error feedback + idempotent requests**!"],
    ["Rendering 1,000 posts in React is fine if each card is simple.", "DOM, layout, paint, and image decoding explode — **virtualise** long feeds!"],
    ["Auto-prepending new live posts keeps the feed feeling fresh.", "It causes brutal **CLS** and loses the reader's spot — show a **'New posts'** pill instead!"]
  ],
  mistakes: [
    "Offset pagination duplicating/skipping posts as the feed changes.",
    "Sending blind `POST /like/toggle` instead of idempotent `PUT`/`DELETE`.",
    "Skipping image `width`/`height` dimensions so the feed jumps while scrolling.",
    "No Retry button, no ErrorBoundary per card, and losing scroll position on Back."
  ],
  say: "I design an infinite news feed in four layers. For loading, I fetch small pages of 15 to 20 posts using opaque composite (created_at, id) cursors so live inserts never duplicate or skip items, and trigger early prefetch with an IntersectionObserver sentinel at 600px rootMargin guarded by an in-flight lock. For data, I normalize posts once into a byId map with ordered id lists so edits and likes stay consistent across views; likes are optimistic with a rollback snapshot, sent as idempotent PUT or DELETE rather than toggle, and serialized per postId so fast taps never race. For rendering, I virtualize the DOM with cached variable heights, reserve image dimensions to prevent CLS, pause off-screen videos, and isolate cards in error boundaries. Finally, I buffer new live posts behind a 'New posts' pill, preserve scroll position on Back, and offer a reachable 'Load more' fallback for keyboard and footer access.",
  follow: [
    "For memory safety in long mobile sessions I also evict far-away decoded media and watch memory growth after 10 minutes of scrolling, plus keep an error retry button inline instead of an endless spinner.",
    ["How do you show **new posts live** without shifting scroll?", "Poll or subscribe via SSE, stash them in a **pending buffer**, and display a floating **'5 new posts'** pill — prepend only on click!"],
    ["What if the **same like request is sent twice**?", "Make it **idempotent**: send explicit desired state (`PUT { liked: true }` or `DELETE`), not `toggle` — repeating changes nothing!"],
    ["How do you **restore exact scroll position** on Back?", "Cache the loaded pages + **anchor post ID + offset**, or rely on framework scroll restoration while keeping the feed mounted/cached."],
    ["Why might you cap auto-infinite scroll after 3 pages?", "So **keyboard/screen-reader users** and anyone looking for the **footer** can actually reach it via a **'Load more'** button!"]
  ],
  check: [
    ["Why use a **cursor** instead of `?page=2`?", "New posts inserted above **do not shift** your position (0 duplicates, 0 skips)."],
    ["Why send **`liked: true`** instead of **`toggle`**?", "Makes the mutation **idempotent** — retrying a timed-out request never flips the wrong state!"]
  ],
  quiz: [
    ["What `IntersectionObserver` option starts loading **before** the user hits the bottom?", "**`rootMargin`** (e.g. `'600px'`)."],
    ["What prevents a **1,000-post feed** from bogging down the DOM?", "**Virtualisation** (windowing — render only visible rows + overscan)."],
    ["How should **new live posts** appear while a user is mid-scroll?", "Behind a **'New posts' pill** (never auto-prepend and shift scroll!)."],
    ["What prevents **images popping in** from jumping the feed?", "API sends **`width`/`height`** (or `aspect-ratio`) to reserve space (**0 CLS**)."]
  ],
  keys: [
    "**Cursor (`(created_at, id)`) + `IntersectionObserver` (`rootMargin: '600px'`)** — zero dupes, seamless prefetch.",
    "**Normalized `byId` + `ids[]` + virtualisation** — consistent state, flat DOM & 60 fps scrolling.",
    "**Optimistic + idempotent likes** (`PUT`/`DELETE` + rollback + per-ID ordering).",
    "**Respect the reader:** image dimensions (0 CLS), **'New posts' pill**, Back scroll restore, **'Load more'** a11y."
  ],
  moreKeys: [
    "Wrap individual post cards in an ErrorBoundary so 1 bad payload never breaks the feed.",
    "Pause off-screen videos with `IntersectionObserver` to save battery and decode memory."
  ],
  rule: "Never move what someone is reading — load by cursor, render only what's visible, and make every mutation reversible.",
  portal: {
    good: [
      "Opaque cursor + `IntersectionObserver` (`600px`), normalized `byId` map, virtualized list with cached heights.",
      "Optimistic **idempotent** likes (`PUT`/`DELETE`) + rollback, fixed image ratios (0 CLS), 'New posts' pill, Back scroll restore."
    ],
    code: {
      lang: "js",
      tags: ["architecture", "performance", "caching"],
      src: "const io = new IntersectionObserver(([e]) => {\n  if (e.isIntersecting && !loading && cursor) loadMore();\n}, { rootMargin: '600px' });"
    }
  }
});
