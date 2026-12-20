registerGuide("news-feed-client-data-layer", {
  id: "news-feed-client-data-layer",
  track: "design",
  order: 12,
  level: "Medium",
  title: "Design the client data layer for a news feed with likes and comments",
  concepts: ["architecture", "caching", "state", "react"],
  goal: "You will be able to design a rock-solid **client data layer** (entities, feed lists, pagination meta, optimistic mutations, race-condition ordering, comment threads, cache invalidation, and TanStack Query vs normalized stores) for a social feed with **likes and comments**!",
  expects: "Deep follow-up to 'Design an infinite news feed'! Interviewers look for **normalized entity tables (`posts`, `users`, `comments`)**, **separating server state from UI state**, **temp-ID reconciliation for optimistic comments**, **per-entity mutation ordering**, and **eviction/staleness rules**!",
  ask: [
    "How do you structure the **client-side cache** for posts, authors, likes, and nested comments?",
    "How do you handle **optimistic comments** before the server assigns a real `id`?",
    "What happens if the user **likes, unlikes, and edits** while the network is flaky?"
  ],
  words: [
    ["Normalized store", "Flat tables keyed by `id` (`usersById`, `postsById`, `commentsById`) referencing each other by ID — **zero duplicate copies**!"],
    ["List / Edge record", "Ordered `ids[]` plus pagination meta (`cursor`, `hasMore`, `status`) separate from the entities themselves."],
    ["Temp ID (`clientId`)", "Client-generated UUID (`tmp-abc`) used as React `key` and server **idempotency key** until the real server `id` comes back!"],
    ["Reconciliation", "Swapping `tmp-abc` for real server `id: 'c_918'` in-place when `POST /comments` resolves — **without flickering or duplicating**!"],
    ["Outbox / Mutation queue", "Per-entity ordered queue ensuring `like → unlike` executes in exact user order instead of racing!"],
    ["Server state vs UI state", "**Server state** (posts, comments, likes — async, cached, staleable) vs **UI state** (draft text, expanded reply box, active modal)."],
    ["Garbage collection (GC)", "Reference counting or TTL eviction dropping orphaned `users`/`comments` no active screen renders."],
    ["Stale-while-revalidate", "Showing cached feed immediately while silently refetching fresh counts in the background (`staleTime` / `gcTime`)."],
    ["Patch vs full replace", "Merging `{ liked, likeCount }` carefully so a sparse response never wipes out `post.body` or `post.comments`!"],
    ["Denormalized counter drift", "`post.commentCount` falling out of sync when you add/delete a comment — **always update in one atomic reducer/transaction**!"],
    ["Selective subscription", "Components subscribe only to `postsById[id]` (not the entire feed array!) so liking post #4 **never re-renders posts #1–#50**!"],
    ["Cross-tab sync", "Propagating likes/logouts/deleted posts across open tabs via `BroadcastChannel` or shared cache invalidation."]
  ],
  like: [
    "A relational database inside your browser tab",
    "Never photocopy a user's avatar onto 40 different sticky notes — keep one card and point to it!",
    [
      ["`usersById` / `postsById`", "One master card per person, post, and comment — edit once, **every view updates**!"],
      ["`feeds['home']`", "Just a **playlist of IDs** + cursor bookmark (`nextCursor`, `hasMore`)."],
      ["Temp ID (`clientId`)", "A numbered coat-check ticket while your comment is being saved — swapped cleanly for the permanent ID!"]
    ]
  ],
  flow: [
    "**Entities:** `usersById`, `postsById`, `commentsById` (each stored **once**!)",
    "**Lists:** `homeFeed = { ids[], cursor, status }`, `postComments[postId] = { ids[], cursor }`",
    "**UI State:** `draftByPostId`, `openReplyBoxId`, `pendingMutations`",
    "**Optimistic comment:** insert `tmp-id` + `+1 commentCount` → send **`clientId`** → swap in-place on `200` (or keep marked **Failed · Retry**!)",
    "**Selectors:** each `<PostCard id={id}>` subscribes **only** to `postsById[id]`!"
  ],
  who: ["`byId` entities", "List `ids[]` + meta", "`clientId` temp ID", "Per-entity queue", "Atomic count patch"],
  read: "Normalize **shared mutable entities**, keep **lists as ID arrays + cursors**, reconcile optimistic comments via **`clientId`**, and subscribe **per card ID**!",
  explain: [
    "If you store a raw nested JSON tree (`feed = [{ author: { name }, comments: [...] }]`), two painful bugs appear fast: **(1)** updating Alice's avatar or liking a post visible on *both* Home and Search leaves stale copies behind, and **(2)** every single `like` forces the whole feed list to re-render. A **normalized data layer** separates **entities** (`usersById`, `postsById`, `commentsById`), **list pointers** (`feeds.home.ids[]`, `commentsByPost[id].ids[]`), and **local UI state** (comment drafts, expanded threads).",
    "**Optimistic comments** are trickier than likes because you don't have a server `id` yet! Generate a **`clientId = crypto.randomUUID()`**, insert the comment immediately with `status: 'pending'`, increment `post.commentCount`, and send `clientId` as an **idempotency key** so retries never post duplicates. When the server replies `{ id: 'c_918', clientId }`, **reconcile in-place** (keeping `clientId` as the stable React `key` avoids unmounting animations!). On error, mark it `status: 'failed'` with **Retry** / **Discard** — never wipe out what the user typed!",
    "**Bonus senior touch:** keep mutations **serialized per entity** (e.g., `like → unlike` queue) and **choose the right tool** — **TanStack Query** (document cache with manual `setQueriesData` updates) shines for simpler apps, while **Apollo/Relay/Redux normalized entities** win when the exact same post/comment/user appears across 6 overlapping screens!"
  ],
  steps: [
    [
      "Split state into **Entities**, **Lists**, and **UI State**",
      "Entities: `usersById`, `postsById`, `commentsById`. Lists: `{ ids[], nextCursor, hasMore }`. UI: `drafts`, `expandedIds`.",
      "Every view stays 100% consistent without duplicating objects or refetching unchanged screens."
    ],
    [
      "Subscribe **per ID**, never to the whole map",
      "`<PostCard postId={id} />` selects only `postsById[id]` + `usersById[post.authorId]`.",
      "Liking post #12 re-renders **1 card**, not all 100 mounted cards!"
    ],
    [
      "Reconcile optimistic comments with **`clientId`**",
      "Insert `{ id: clientId, clientId, status: 'pending' }` → POST with `Idempotency-Key: clientId` → replace with server `id` **keeping `clientId` as React `key`**.",
      "Eliminates duplicate comments on retry **and** prevents image/animation flicker on confirmation!"
    ],
    [
      "Update parent **counters atomically** (and rollback together)",
      "Adding a comment inserts into `commentsById`, appends to `commentsByPost[postId]`, and bumps `commentCount + 1` in **one transaction**.",
      "Guarantees the comment badge never says `3 comments` when 4 are visible (or vice versa!)."
    ],
    [
      "Serialize conflicting mutations per entity",
      "Queue `like`/`unlike` per `postId` (or use `version` / `updatedAt` timestamps to ignore stale out-of-order responses!).",
      "Stops a slow `like` response from silently flipping back a newer `unlike` tap!"
    ],
    [
      "Plan **invalidation, GC, and logout wipe**",
      "Refetch stale lists silently on focus; evict unreferenced entities via `gcTime`/ref-count; wipe all stores on logout.",
      "Prevents unbounded memory leaks on long sessions and prevents private data leaking across accounts."
    ]
  ],
  detail: {
    gives: "Single source of truth across feeds/profiles/details, instant optimistic comments with zero duplicates, and surgical re-renders.",
    not: "Full manual normalization has boilerplate — only hand-roll when TanStack Query or Relay/Apollo doesn't already cover your overlap needs."
  },
  tables: [
    {
      at: 1,
      title: "Document Cache (TanStack Query) vs Normalized Cache (Relay/Apollo/Custom)",
      head: ["Dimension", "Document Cache (key → JSON)", "Normalized Cache (`byId` maps)"],
      rows: [
        ["**Setup effort**", "**Very low** (great default!)", "Medium (`id`, `__typename`, GC)"],
        ["**Same post on 3 screens**", "Must patch each matching key or invalidate", "**Updates everywhere automatically!**"],
        ["**Optimistic comment**", "`setQueryData` on post's comment list", "Atomic entity + list + count update"],
        ["**Memory / GC**", "Automatic **`gcTime`** per query key", "Needs TTL / reachability GC"],
        ["**Best fit**", "Most CRUD & medium social apps", "**Dense social graphs** (FB, X, Linear)"]
      ],
      note: "In **TanStack Query**, you can still keep `queryClient.setQueriesData({ queryKey: ['feed'] }, ...)` crisp without building a full database!"
    }
  ],
  more: {
    3: {
      how: "Test **in-place `clientId` reconciliation** — zero duplicate comments, stable `key`!",
      lang: "js",
      code: "function reconcileComment(list, clientId, serverRow) {\n  return list.map(c => c.clientId === clientId ? { ...serverRow, clientId, status: 'synced' } : c);\n}\nconst initial = [{ id: 'tmp-1', clientId: 'tmp-1', text: 'Nice!', status: 'pending' }];\nconsole.log(reconcileComment(initial, 'tmp-1', { id: 'c_99', text: 'Nice!' }));",
      out: "[ { id: 'c_99', text: 'Nice!', clientId: 'tmp-1', status: 'synced' } ]",
      see: "Real server **`id: 'c_99'`** swaps in seamlessly while **`clientId: 'tmp-1'`** stays stable for React's `key`!",
      trade: "Using `key={c.clientId || c.id}` stops React from unmounting/remounting the DOM node when `POST` returns."
    }
  },
  staff: [
    "**Don't wipe user drafts on failure!** If a comment `POST` fails offline, keep the bubble marked **`Failed · Retry · Delete`** (or restore text into the composer) — losing someone's 3-paragraph reply destroys trust!",
    "**Partial/sparse PATCH responses:** when `POST /posts/:id/like` returns only `{ id, likeCount, liked }`, **merge (`{ ...prev, ...patch }`)**, never blindly replace `postsById[id]`!",
    "**Soft-deleting entities:** when a post is deleted, mark it `{ deleted: true }` or strip its ID from all cached feed lists (`Object.values(feeds)`), and confirm `author` fallback (`Deleted user`) doesn't crash UI!",
    "**Multi-tab consistency:** if a user deletes a post in Tab 1, emit `{ type: 'POST_DELETED', id }` over **`BroadcastChannel`** so Tab 2 drops it right away!"
  ],
  deeper: {
    titles: [
      "Reconciling optimistic `clientId` without React remount flicker",
      "Per-entity mutation queues & out-of-order response guards",
      "Garbage collection (`gcTime` vs entity reference counting)",
      "TanStack Query vs Relay/Apollo normalized store trade-offs"
    ],
    next: ["feed", "offset-vs-cursor-pagination", "frontend-api-client"]
  },
  practice: {
    title: "Data-layer mental blueprint",
    after: 1,
    points: [
      ["3 clear buckets", "**Entities** (`byId`), **Lists** (`ids[] + cursor`), **UI** (drafts, modals)."],
      ["Stable optimistic keys", "Send **`clientId`** as idempotency key; keep `key={c.clientId ?? c.id}`."],
      ["Merge, never clobber", "Patch `{ ...prev, ...delta }` + update `commentCount` atomically!"]
    ]
  },
  senior: {
    layers: {
      title: "Client data layer shape",
      head: ["Bucket", "Example", "Responsibility"],
      rows: [
        ["`entities`", "`postsById`, `usersById`, `commentsById`", "Single canonical copy per record"],
        ["`lists`", "`feeds.home = { ids[], cursor, hasMore }`", "Ordering & pagination state"],
        ["`mutations`", "`pendingByEntity[postId]`", "Rollback snapshots + sequencing"],
        ["`ui`", "`drafts`, `expandedThreads`", "Ephemeral local-only state"]
      ],
      note: "Keep **stale server responses** from overwriting newer optimistic state using a monotonic **`seq` counter**!"
    },
    groups: [
      [
        "Hidden re-render killer",
        [
          ["Subscribing to `postsById` root", "Passing the whole `postsById` map into every card causes **O(N) re-renders per like** — always select **`postsById[id]`**!"]
        ]
      ]
    ],
    measure: [
      "**Verify with React Profiler:** liking 1 post in a 50-post feed should re-render **exactly 1 `<PostCard>`** (not 50!)."
    ],
    code: {
      lang: "js",
      src: "const state = {\n  entities: { users: {}, posts: {}, comments: {} },\n  lists: { home: { ids: [], cursor: null, hasMore: true } },\n  ui: { draftsByPost: {} }\n};",
      see: "Clean separation makes likes, nested comments, deletions, and cache eviction trivial to reason about!"
    },
    add: "Senior engineers separate **entities, list pointers, mutations, and UI state**, solve optimistic comment creation with **`clientId` idempotency + stable React keys**, prevent **out-of-order response overwrites**, update **counts atomically**, and know **when TanStack Query beats a custom normalized store**."
  },
  sources: [
    ["Redux Docs: Normalizing State Shape", "https://redux.js.org/usage/structuring-reducers/normalizing-state-shape"],
    ["TanStack Query: Optimistic Updates Guide", "https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates"]
  ],
  code: `// Minimal normalized feed store slice: atomic comment add + reconcile + rollback
function createFeedStore() {
  let state = {
    posts: { p1: { id: "p1", text: "Hello", likes: 0, liked: false, commentCount: 0 } },
    comments: {},
    commentsByPost: { p1: [] },
  };

  return {
    getState: () => state,
    addOptimisticComment(postId, text, clientId) {
      const prev = state;
      state = {
        ...state,
        posts: { ...state.posts, [postId]: { ...state.posts[postId], commentCount: state.posts[postId].commentCount + 1 } },
        comments: { ...state.comments, [clientId]: { id: clientId, clientId, text, status: "pending" } },
        commentsByPost: { ...state.commentsByPost, [postId]: [...(state.commentsByPost[postId] || []), clientId] },
      };
      return {
        confirm(serverComment) {
          state = {
            ...state,
            comments: { ...state.comments, [clientId]: { ...serverComment, clientId, status: "synced" } },
          };
        },
        rollback() { state = prev; },
      };
    },
  };
}

const store = createFeedStore();
const tx = store.addOptimisticComment("p1", "Great post!", "tmp-1");
console.log("pending count:", store.getState().posts.p1.commentCount);
tx.confirm({ id: "c_42", text: "Great post!" });
console.log("synced comment:", store.getState().comments["tmp-1"]);`,
  walk: [
    "`posts`, `comments`, and `commentsByPost` stay **flat & normalized** — zero duplicate objects.",
    "`addOptimisticComment` updates **both** the comment list and `commentCount` **atomically** and returns `{ confirm, rollback }`.",
    "`confirm()` swaps in the server `id` (`c_42`) while preserving **`clientId`** so React never remounts the DOM node.",
    "Notice production stores also track a **`mutationSeq`** so a rollback doesn't clobber unrelated newer edits!"
  ],
  blocks: {
    main: ["js", "Atomic optimistic comment store with confirm/rollback"],
    intro: "Compare the naive rollback trap — what happens when **two** optimistic mutations overlap?",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Why naive full-state rollback breaks overlapping edits",
        src: "// Better: rollback ONLY the failed entity/delta, never the whole store!\nfunction applyDelta(count, delta) { return count + delta; }\nconst afterTwoOptimistic = applyDelta(applyDelta(10, +1), +1); // 12\nconst rollbackFirstOnly = applyDelta(afterTwoOptimistic, -1); // 11 (keeps 2nd!)\nconsole.log('kept second edit:', rollbackFirstOnly);",
        out: "kept second edit: 11",
        notes: [
          "Restoring a stale whole-object snapshot wipes out concurrent edits — undo **only the failed delta** (or track per-entity snapshots)!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "overlap", label: "Overlapping mutations (0=single, 1=2 posts at once)", min: 0, max: 1, value: 1 },
      { id: "strategy", label: "Rollback (0=whole snapshot, 1=per-entity delta)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.overlap && !v.strategy) return "<b style='color:#f87171'>BUG!</b> Rolling back whole store snapshot on Post A <b>erased</b> the user's successful like on Post B!";
      return "<b style='color:#4ade80'>SAFE!</b> Per-entity delta rollback undoes only the failed action — all concurrent likes/comments stay intact!";
    }
  },
  exercises: [
    [
      "Why shouldn't a comment's React `key` switch from `tmp-1` to `c_42` when the server responds?",
      "What does React do when a list item's `key` changes?",
      "Unmount + remount.",
      "React **destroys and recreates** the DOM node (losing focus, resetting CSS animations, flickering images)! Keep **`key={c.clientId ?? c.id}`** stable."
    ],
    [
      "Why is `store = prevState` dangerous when two optimistic requests are in flight?",
      "Trace A fails *after* B succeeded.",
      "Lost update.",
      "Restoring `prevState` from before A **wipes out B's successful update**! Roll back **only the failed item/delta** (or refetch that entity)."
    ],
    [
      "Liking post #3 causes all 40 visible `<PostCard>`s to re-render. What's the bug?",
      "Look at what each card subscribes to.",
      "Selector granularity.",
      "Cards subscribed to the whole `posts` map/array instead of **only `postsById[id]`**!"
    ]
  ],
  myths: [
    ["Always hand-roll a full normalized Redux store for every app.", "False — **TanStack Query** covers 80% of apps with far less code; normalize deeply only when entities overlap heavily across views!"],
    ["Rolling back the whole store snapshot is safe for optimistic updates.", "False — breaks concurrent edits! Undo **only the failed entity/delta**."],
    ["Updating `comment` list without touching `commentCount` is fine.", "False — causes mismatched badges (`3 comments` showing 4!). Update **atomically**."],
    ["Switching React `key` from `tempId` to `serverId` is seamless.", "False — causes full **unmount/remount flicker**; keep `clientId` as stable key."],
    ["Client caches never need garbage collection.", "Long-lived tabs bloat RAM endlessly — always enforce **`gcTime` / eviction** and wipe on logout!"]
  ],
  mistakes: [
    "Copying full `author` and `comment` objects inside every feed list array.",
    "Sending optimistic comments with no `clientId` idempotency key (retries post duplicates!).",
    "Rolling back a stale global snapshot when one request fails.",
    "Deleting a failed comment silently instead of offering Retry / Restore to input."
  ],
  say: "I split the client data layer into four clean buckets: normalized entity maps keyed by id for users, posts, and comments so each record exists once; list records holding ordered id arrays plus cursor pagination metadata; a mutation layer tracking pending optimistic updates; and local-only UI state like comment drafts. Every PostCard subscribes only to its own entity id so liking one post never re-renders the whole list. For optimistic comments, I generate a clientId UUID, use it as both the React key and server Idempotency-Key, atomically append the comment and bump commentCount, and swap in the real server id in place when it resolves so nothing flickers or duplicates. On failure I never restore a stale global snapshot — I roll back only that entity's delta and show Retry/Discard so the user never loses typed text. Finally, I guard memory with gcTime eviction and wipe caches on logout.",
  follow: [
    "If the app is simpler with low entity overlap, I'd start with TanStack Query's document cache and explicit invalidation rather than maintaining a custom normalized store by hand.",
    ["How do you prevent **duplicate comments** when retrying a timed-out `POST`?", "Send the client-generated **`clientId`** as an **`Idempotency-Key`**; server deduplicates retries cleanly!"],
    ["How do you handle a **deleted user/post** gracefully?", "Mark `{ deleted: true }` or filter the ID out of every cached list, and render a safe `'Deleted user'` fallback."],
    ["What if a **sparse `PATCH` response** omits `post.body`?", "**Merge (`{ ...prev, ...patch }`)**, never replace the whole entity object blindly."],
    ["How do you sync a **deleted post across 2 open tabs**?", "Publish `{ type: 'POST_DELETED', id }` over **`BroadcastChannel`** and drop it from sibling tab caches!"]
  ],
  check: [
    ["Name the 3 normalized buckets separating data cleanly.", "**Entities** (`byId`), **Lists** (`ids[] + cursor`), and **UI State** (drafts/modals)."],
    ["What stops an optimistic comment retry from posting **twice**?", "Sending a client-generated **`clientId`** as an **`Idempotency-Key`**!"]
  ],
  quiz: [
    ["Why keep **`clientId`** as the React `key` even after the server returns `id`?", "Prevents React from **unmounting/remounting** the comment node (no flicker/lost focus!)."],
    ["Why is **whole-store snapshot rollback** buggy?", "Can **erase unrelated concurrent edits** that happened while the failing request was in flight."],
    ["How do you keep liking 1 post from re-rendering 50 cards?", "Each card selects **only `postsById[id]`** (memoized per-ID subscription)."],
    ["When should you prefer **TanStack Query** over a custom normalized store?", "When entity overlap across screens is modest and you want **low boilerplate + built-in `gcTime`**."]
  ],
  keys: [
    "**3-bucket architecture:** **Entities** (`byId`) + **Lists** (`ids[]`, `cursor`) + **UI state** (drafts).",
    "**Optimistic comments:** `clientId` = **React `key` + `Idempotency-Key`**; reconcile in-place!",
    "**Safe concurrency:** atomic parent counts, **per-entity delta rollback**, serialize `like → unlike` per ID.",
    "**Performance & safety:** subscribe **per ID**, merge sparse patches, GC unused entities, wipe on logout."
  ],
  moreKeys: [
    "Verify with React Profiler: 1 like = **1 re-rendered card**.",
    "Never silently erase a user's failed comment text — offer **Retry** or restore to draft."
  ],
  rule: "Store entities once, point to them from lists, reconcile by `clientId`, and never roll back someone else's edit.",
  portal: {
    good: [
      "Separate `entities` (`byId`), `lists` (`ids[] + cursor`), `mutations`, and `ui` state.",
      "Use `clientId` as idempotency key + stable React `key`; roll back per-entity deltas, never global snapshots."
    ],
    code: {
      lang: "js",
      tags: ["architecture", "caching", "state"],
      src: "key={comment.clientId ?? comment.id} // stable across pending -> synced!\n// Merge patches: posts[id] = { ...posts[id], ...delta }"
    }
  }
});
