registerGuide("infinite-scroll-feed", {
  id: "infinite-scroll-feed",
  track: "machine",
  order: 25,
  level: "Hard",
  title: "Infinite Scroll Feed with IntersectionObserver",
  concepts: ["react", "IntersectionObserver", "pagination", "performance", "accessibility", "machine coding"],
  build: {
    time: "50 min",
    needs: [
      "Loads more near the end",
      "No double requests and no duplicates",
      "Error with retry, and a clear end",
      "Scroll position survives going back"
    ]
  },
  goal: "You will be able to build a feed that loads more items as the user nears the bottom, using an IntersectionObserver on a sentinel element, cursor-based pagination, protection against duplicate and out-of-order requests, loading, error and end states, scroll restoration, and an accessible 'Load more' fallback.",
  expects: "Interviewers look for IntersectionObserver instead of scroll listeners, a sentinel with rootMargin to prefetch, guards so only one page loads at a time, cursor pagination that does not duplicate items, deduplication by id, error retry, end-of-feed handling, keeping memory in check (virtualisation for long feeds), and accessibility concerns of infinite scroll.",
  ask: [
    "Build an infinite feed that loads 20 items at a time.",
    "Why use IntersectionObserver rather than a scroll event?",
    "How do you avoid loading the same page twice?",
    "What accessibility problems does infinite scroll cause, and how do you mitigate them?"
  ],
  words: [
    ["Infinite scroll", "Loading more content automatically as the user scrolls near the end."],
    ["Sentinel", "An empty element placed after the last item; when it becomes visible, load the next page."],
    ["IntersectionObserver", "A browser API that notifies you when an element enters or leaves the viewport, without running code on every scroll."],
    ["rootMargin", "Extends the viewport for observation, such as '600px', so loading starts before the user reaches the end."],
    ["Cursor pagination", "The API returns a cursor (for example the last item's id or timestamp) to fetch the next page; stable when new items are added."],
    ["Offset pagination", "?page=3&limit=20; can duplicate or skip items when the list changes."],
    ["In-flight guard", "A flag that stops another request while one is loading."],
    ["Deduplication", "Ignoring items whose id is already in the list."],
    ["hasMore", "Whether more pages exist; when false, stop observing and show an end message."],
    ["Scroll restoration", "Returning users to the same position after navigating to an item and back."],
    ["Virtualisation", "Rendering only visible items to keep the DOM small in very long feeds."],
    ["Load more button", "An accessible alternative to automatic loading, also helping users reach the footer."]
  ],
  like: [
    "A conveyor belt sushi restaurant",
    "New plates are added to the belt shortly before you reach the end of what is there (rootMargin), the kitchen does not send a second batch while the first is still being prepared (in-flight guard), and when the kitchen closes, a sign says 'that's all for today' (end of feed).",
    [
      ["Sentinel", "The marker near the end of the belt that tells the kitchen to send more."],
      ["rootMargin", "Ordering before the belt runs empty."],
      ["In-flight guard", "One batch at a time."],
      ["End state", "'That's all for today.'"]
    ]
  ],
  flow: [
    "Render items and a sentinel after them",
    "Observe the sentinel with rootMargin; on intersect, load next page",
    "Guard: skip if loading or no more pages; use the cursor",
    "Append deduplicated items; update cursor and hasMore",
    "Show loading, error (retry) and end states; keep a Load more button"
  ],
  who: ["sentinel + observer", "rootMargin prefetch", "one request at a time", "cursor + dedupe", "states and fallback"],
  read: "Place a sentinel after the list and observe it with IntersectionObserver and a generous rootMargin. When it intersects and nothing is loading and more pages exist, fetch the next page by cursor, append items deduplicated by id, and update the cursor. Show loading, retryable error and end states, offer a Load more button, restore scroll, and virtualise very long feeds.",
  explain: [
    "Older implementations listened to the scroll event and measured positions on every scroll, which is expensive and easy to get wrong. IntersectionObserver is designed for this: you observe a sentinel element placed after the last item, and the browser tells you when it enters the viewport. A `rootMargin` like `'0px 0px 600px 0px'` makes it fire 600px early, so the next page is often loaded before the user notices.",
    "The data side needs care. Use cursor-based pagination: each response includes items and a `nextCursor` (or null at the end). Keep `items`, `cursor`, `hasMore`, `status` (idle, loading, error). When the sentinel intersects, return early if a request is already in flight or there is nothing more; otherwise fetch with the cursor, append items while skipping any ids you already have (feeds change while you scroll), and save the new cursor. Abort the request if the component unmounts. With offset pagination, new posts at the top would shift pages and cause duplicates or missed items, which is why feeds prefer cursors.",
    "Then handle the human side. Show a loading indicator at the bottom, an error message with a Retry button (and do not auto-retry endlessly), and an end message when hasMore is false. Infinite scroll can trap keyboard users and make footers unreachable, so also render a 'Load more' button (or use it instead of auto-loading), announce new items politely ('20 more posts loaded'), and keep focus where it was. For long sessions, virtualise the list to limit DOM size, and save the scroll position and loaded pages so Back from a post returns users to the same place."
  ],
  steps: [
    [
      "State",
      "`items`, `cursor`, `hasMore`, `status` ('idle' | 'loading' | 'error'). Keep a ref `loadingRef` for an immediate in-flight guard.",
      "A ref updates synchronously, preventing double triggers between renders."
    ],
    [
      "Load function",
      "`async function loadMore() { if (loadingRef.current || !hasMore) return; loadingRef.current = true; setStatus('loading'); try { const { items: next, nextCursor } = await fetchPage(cursor); setItems(prev => dedupe(prev, next)); setCursor(nextCursor); setHasMore(nextCursor !== null); setStatus('idle'); } catch { setStatus('error'); } finally { loadingRef.current = false; } }`",
      "One request at a time, deduplicated, cursor-based."
    ],
    [
      "Observe the sentinel",
      "`useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadMore(); }, { rootMargin: '0px 0px 600px 0px' }); io.observe(sentinelRef.current); return () => io.disconnect(); }, [cursor, hasMore]);`",
      "Re-creating with fresh values avoids stale closures; disconnect on cleanup."
    ],
    [
      "States and fallback",
      "Below the list: spinner while loading, 'Couldn't load more. Retry' on error, 'You're all caught up' at the end, and a Load more button for keyboard users.",
      "Users always know what is happening."
    ],
    [
      "Accessibility",
      "Use a list (`<ul>` or `role=\"feed\"` with articles), announce new batches in a polite live region, keep focus stable, and ensure the footer is reachable (button mode or footer outside the feed area).",
      "role=\"feed\" with aria-busy while loading follows the WAI feed pattern."
    ],
    [
      "Long sessions",
      "Virtualise when items exceed a few hundred; cache loaded pages (TanStack Query's useInfiniteQuery) and restore scroll on Back.",
      "Memory and DOM size stay under control."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Safe cursor-based infinite load cycle",
      boxes: {
        obs: ["Sentinel enters margin", 0, 1],
        guard: ["!loading && hasMore", 1, 1],
        req: ["fetch(?cursor=c1)", 2, 1],
        merge: ["Dedupe by id", 3, 1],
        done: ["Set cursor=c2 / error", 4, 1]
      },
      arrows: [["obs", "guard"], ["guard", "req"], ["req", "merge"], ["merge", "done"]],
      frames: [
        {
          caption: "The observer watches an empty sentinel `<div>` after the last post with `rootMargin: '0px 0px 600px 0px'`, so fetching starts before the user hits the bottom.",
          on: ["obs"],
          hide: ["guard", "req", "merge", "done"]
        },
        {
          caption: "A ref guard (`inFlightRef.current`) blocks double-firing immediately — React state alone is too slow inside rapid observer callbacks.",
          on: ["obs", "guard"],
          hide: ["req", "merge", "done"]
        },
        {
          caption: "Pass the server's opaque `nextCursor` (plus an `AbortSignal` tied to the active filter) so changing tabs cancels stale page loads.",
          on: ["guard", "req"],
          hide: ["merge", "done"]
        },
        {
          caption: "Merge incoming rows by unique `id` using a `Set`, preventing duplicate React keys if items moved between fetches.",
          on: ["req", "merge"],
          hide: ["done"]
        },
        {
          caption: "Update `nextCursor` (`null` stops observing). On error, pause auto-loading and show a Retry button so scrolling cannot trigger an infinite retry storm.",
          on: ["merge", "done"]
        }
      ]
    },
    gives: "A smooth feed that loads ahead of the user, never duplicates or skips items, recovers from errors, stays accessible and performs well in long sessions.",
    not: "Infinite scroll is not always better than pagination; for goal-oriented browsing (search results, comparing products), numbered pages or Load more often work better."
  },
  tables: [
    {
      at: 3,
      title: "Scroll event versus IntersectionObserver",
      head: ["", "scroll listener", "IntersectionObserver"],
      rows: [
        ["Runs on every scroll", "Yes (needs throttling)", "No, only on visibility changes"],
        ["Layout reads", "getBoundingClientRect often", "Handled by the browser"],
        ["Prefetch distance", "Manual maths", "rootMargin"],
        ["Code size", "More", "Less"]
      ],
      note: "IntersectionObserver is the standard approach for lazy loading and infinite lists."
    },
    {
      at: 2,
      title: "Cursor versus offset pagination",
      head: ["", "Offset (?page=3)", "Cursor (?after=abc)"],
      rows: [
        ["New items added at top", "Duplicates or skipped items", "Stable"],
        ["Jump to page 10", "Yes", "No"],
        ["Large tables", "Slower (database skips rows)", "Fast with an index"],
        ["Best for", "Numbered pages", "Feeds and infinite scroll"]
      ],
      note: "Deduplicate by id anyway; real feeds are messy."
    }
  ],
  more: {
    2: {
      how: "Model the guard, cursor and deduplication:",
      lang: "js",
      code: "const pages = { start: { items: [1, 2, 3], next: 'c1' }, c1: { items: [3, 4, 5], next: 'c2' }, c2: { items: [6], next: null } };\nlet items = [], cursor = 'start', hasMore = true, loading = false, requests = 0;\nfunction loadMore() {\n  if (loading || !hasMore) return;\n  loading = true; requests++;\n  const page = pages[cursor];\n  const seen = new Set(items);\n  items = [...items, ...page.items.filter((i) => !seen.has(i))];\n  cursor = page.next; hasMore = cursor !== null; loading = false;\n}\nfor (let i = 0; i < 5; i++) loadMore();   // sentinel fires repeatedly\nconsole.log('items:', items.join(','), '| requests:', requests, '| hasMore:', hasMore);",
      out: "items: 1,2,3,4,5,6 | requests: 3 | hasMore: false",
      see: "Duplicate item 3 is skipped, and once hasMore is false extra triggers do nothing."
    }
  },
  staff: [
    "Once you're comfortable with the mechanics, use a data library (useInfiniteQuery) for caching, refetching, deduplicated requests and scroll restoration support.",
    "Combine with virtualisation for long feeds and measure memory over long sessions.",
    "Design APIs with cursor pagination and stable sort keys (created_at plus id) to avoid duplicates and gaps.",
    "Decide per product whether auto-loading or a Load more button serves users better; measure engagement and footer access."
  ],
  deeper: {
    titles: [
      "useInfiniteQuery for caching and restoration",
      "Virtualising long feeds",
      "Cursor APIs with stable sort keys",
      "Auto-load versus Load more"
    ],
    next: ["virtualisation", "virtualized-list-dynamic-heights", "pagination-ellipsis"]
  },
  practice: {
    title: "Feed checklist",
    after: 3,
    points: [
      ["Observer", "Sentinel with rootMargin; disconnect on cleanup."],
      ["Data", "One request at a time, cursor, dedupe by id."],
      ["States", "Loading, error with retry, end message, Load more button."]
    ]
  },
  senior: {
    layers: {
      title: "Infinite scroll problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Same page loaded twice", "No in-flight guard", "loadingRef guard"],
        ["Duplicate posts", "Offset pagination with new items, or no dedupe", "Cursor pagination + dedupe by id"],
        ["Janky scrolling", "Scroll listener doing layout reads", "IntersectionObserver"],
        ["Footer unreachable", "Content keeps loading", "Load more button or footer outside the feed"],
        ["Page slows after long use", "Thousands of DOM nodes", "Virtualise"]
      ],
      note: "Observer for triggering, cursor for correctness, states for people."
    },
    groups: [
      [
        "WAI feed pattern",
        [
          ["Markup", "role=\"feed\" containing role=\"article\" items with labels."],
          ["Loading", "aria-busy=\"true\" on the feed while adding items."]
        ]
      ]
    ],
    measure: [
      "Requests per session, duplicate rate, memory after long scrolling, footer reachability."
    ],
    code: {
      lang: "js",
      src: "const rootMarginPx = 600;\nconst scrollSpeed = 1500; // px per second\nconsole.log('head start before the end:', rootMarginPx / scrollSpeed, 's');",
      see: "`head start before the end: 0.4 s`. Increase rootMargin for fast scrollers or slow APIs."
    },
    add: "A strong answer observes a sentinel with rootMargin, guards in-flight requests, uses cursor pagination with deduplication, handles loading, error and end states, offers a Load more fallback and announcements, restores scroll, and virtualises long feeds."
  },
  scenario: {
    title: "scrolling down fires page 2 four times and shows duplicate posts",
    text: [
      "Your activity feed fetches the next page whenever the bottom sentinel enters view. On a fast flick, `IntersectionObserver` fires twice before page 2 resolves, sending duplicate requests. Even worse, while the user reads page 1, a new post is inserted at the top of the database — so offset-based `?page=2` shifts every row down and shows post #20 a second time."
    ],
    code: {
      lang: "js",
      src: "observer.observe(sentinel);\n// Inside callback: no in-flight guard, uses page++ offset instead of cursor,\n// no dedupe, no error retry button, no AbortController on filter change."
    },
    asks: [
      "Why does `rootMargin: '0px 0px 600px 0px'` make scrolling feel instant?",
      "Why is cursor pagination better than `?page=2` for live feeds?",
      "Why should you keep a 'Load more' button fallback even with IntersectionObserver?"
    ]
  },
  prereqs: ["offset-vs-cursor-pagination", "virtualized-list-dynamic-heights", "feed"],
  edge: [
    {
      q: "The first page only has 4 items, so the sentinel is still visible on a tall 1440 px screen. What happens?",
      a: "The observer does not always fire again for an element that never left the viewport. Either re-attach/check after `items.length` updates (with a max auto-fill cap so broken endpoints don't spin forever), or show the 'Load more' button."
    },
    {
      q: "Why does infinite scroll make the footer unreachable?",
      a: "Every time the user scrolls near the footer, more content pushes it further down. If your page needs an important footer (legal links, contact), prefer a 'Load more' button after 2–3 auto-loads."
    },
    {
      q: "Why do `inFlight` checks using `useState` sometimes still fire twice?",
      a: "State updates are asynchronous and closures in the observer callback can see the previous render's `false`. Use a `useRef` lock set synchronously right before `await fetch(...)`."
    },
    {
      q: "A user clicks into a post from item #85 and hits Back. What ruins the experience?",
      a: "Losing the loaded pages and landing back at item #1. Keep loaded pages cached (for example TanStack Query `useInfiniteQuery`) and restore scroll position so returning puts the user right where they left off."
    },
    {
      q: "What should happen when a page request fails?",
      a: "Stop automatic observer triggers right away. Display an inline error message and an explicit Retry button so the user isn't hammered by silent failing requests on every scroll nudge."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: Intersection Observer API", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API"],
    ["W3C WAI: Feed Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/feed/"],
    ["TanStack Query: Infinite Queries", "https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries"]
  ],
  code: `import { useCallback, useEffect, useRef, useState } from 'react';

export function Feed({ fetchPage }) {         // fetchPage(cursor) -> { items, nextCursor }
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [announce, setAnnounce] = useState('');
  const loadingRef = useRef(false);
  const sentinelRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;  // one request at a time
    loadingRef.current = true;
    setStatus('loading');
    try {
      const { items: next, nextCursor } = await fetchPage(cursor);
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...next.filter((n) => !seen.has(n.id))];   // dedupe
      });
      setCursor(nextCursor);
      setHasMore(nextCursor !== null);
      setAnnounce(\`\${next.length} more posts loaded\`);
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      loadingRef.current = false;
    }
  }, [cursor, hasMore, fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || status === 'error') return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: '0px 0px 600px 0px' }        // start loading 600px early
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, hasMore, status]);

  return (
    <section>
      <div role="feed" aria-busy={status === 'loading'} aria-label="Latest posts">
        {items.map((post, i) => (
          <article key={post.id} aria-posinset={i + 1} aria-setsize={hasMore ? -1 : items.length} aria-label={post.title}>
            <h3>{post.title}</h3>
            <p>{post.body}</p>
          </article>
        ))}
      </div>
      <div ref={sentinelRef} aria-hidden="true" />
      {status === 'loading' && <p>Loading more…</p>}
      {status === 'error' && <p>Couldn't load more posts. <button type="button" onClick={() => { setStatus('idle'); loadMore(); }}>Retry</button></p>}
      {!hasMore && <p>You're all caught up.</p>}
      {hasMore && status === 'idle' && <button type="button" onClick={loadMore}>Load more</button>}
      <p className="visually-hidden" aria-live="polite">{announce}</p>
    </section>
  );
}`,
  walk: [
    "State holds items, the cursor, whether more exist and the request status; a ref provides an immediate in-flight guard.",
    "`loadMore` fetches the next page by cursor, appends items skipping known ids, and updates cursor and hasMore.",
    "An IntersectionObserver watches the sentinel with a 600px bottom margin, so pages load before the user reaches the end; it disconnects on cleanup and pauses on error or end.",
    "The feed uses role=\"feed\" with articles, aria-busy while loading, and announces new batches politely.",
    "Loading, error with Retry and 'all caught up' states are shown, and a Load more button remains for keyboard users."
  ],
  blocks: {
    main: ["jsx", "Infinite feed with sentinel observer, cursor, dedupe and states"],
    intro: "Guarding, cursors and deduplication in a small model:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Repeated triggers, correct results",
        src: "const pages = { start: { items: [1, 2, 3], next: 'c1' }, c1: { items: [3, 4, 5], next: 'c2' }, c2: { items: [6], next: null } };\nlet items = [], cursor = 'start', hasMore = true, loading = false, requests = 0;\nfunction loadMore() {\n  if (loading || !hasMore) return;\n  loading = true; requests++;\n  const page = pages[cursor];\n  const seen = new Set(items);\n  items = [...items, ...page.items.filter((i) => !seen.has(i))];\n  cursor = page.next; hasMore = cursor !== null; loading = false;\n}\nfor (let i = 0; i < 5; i++) loadMore();   // sentinel fires repeatedly\nconsole.log('items:', items.join(','), '| requests:', requests, '| hasMore:', hasMore);",
        out: "items: 1,2,3,4,5,6 | requests: 3 | hasMore: false",
        notes: [
          "In real code the request is async, which is exactly why the in-flight guard matters."
        ]
      },
      {
        lang: "js",
        title: "deduping cursor-paginated merge with synchronous in-flight guard (runnable)",
        src: "function mergePage(existing, incoming) {\n  const seen = new Set(existing.map((item) => item.id));\n  const fresh = incoming.filter((item) => {\n    if (seen.has(item.id)) return false;\n    seen.add(item.id);\n    return true;\n  });\n  return [...existing, ...fresh];\n}\n\nfunction createFeedLoader(fetchPage) {\n  let items = [];\n  let cursor = null;\n  let hasMore = true;\n  let inFlight = false;\n  let calls = 0;\n\n  return {\n    async loadMore() {\n      if (inFlight || !hasMore) return false;\n      inFlight = true;\n      calls++;\n      try {\n        const res = await fetchPage(cursor);\n        items = mergePage(items, res.items);\n        cursor = res.nextCursor;\n        hasMore = cursor !== null;\n        return true;\n      } finally {\n        inFlight = false;\n      }\n    },\n    state: () => ({ ids: items.map((x) => x.id), cursor, hasMore, calls }),\n  };\n}\n\nconst loader = createFeedLoader(async (cursor) => {\n  await new Promise((r) => setTimeout(r, 10));\n  if (!cursor) return { items: [{ id: 1 }, { id: 2 }], nextCursor: 'c2' };\n  return { items: [{ id: 2 }, { id: 3 }], nextCursor: null }; // id 2 overlaps!\n});\n\nPromise.all([loader.loadMore(), loader.loadMore()]).then(async () => {\n  await loader.loadMore();\n  console.log(loader.state());\n});",
        out: "{ ids: [ 1, 2, 3 ], cursor: null, hasMore: false, calls: 2 }",
        notes: [
          "Two simultaneous `loadMore()` calls hit the synchronous `inFlight` lock, so only 1 network request fires for page 1.",
          "Item `2` appeared in both pages because a new item shifted the feed; `mergePage` keeps only one copy."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "guard", label: "In-flight guard (0/1)", min: 0, max: 1, value: 0 },
      { id: "triggers", label: "Sentinel triggers during one slow request", min: 1, max: 6, value: 3 }
    ],
    run: v => v.guard
      ? `<b style='color:#4ade80'>1 request</b> sent for ${v.triggers} triggers.`
      : `<b style='color:#f87171'>${v.triggers} identical requests</b> sent; duplicates likely without dedupe.`
  },
  exercises: [
    [
      "Why not scroll events?",
      "What is wrong with checking `window.scrollY + innerHeight >= document.body.offsetHeight` on every scroll?",
      "Cost and complexity.",
      "It runs constantly, forces layout reads and needs throttling; IntersectionObserver notifies only when the sentinel's visibility changes."
    ],
    [
      "Duplicates",
      "Users see the same post twice after new posts are published while they scroll. Why, and how do you fix it?",
      "Offset pagination shifts.",
      "Offsets shift when items are added at the top. Use cursor pagination and deduplicate by id."
    ],
    [
      "Unreachable footer",
      "Users cannot reach the site footer because content keeps loading. Options?",
      "Give users control.",
      "Use a Load more button (or switch to it after a few pages), or move essential footer links elsewhere."
    ]
  ],
  myths: [
    ["Scroll listeners are fine with throttling.", "IntersectionObserver is cheaper and simpler."],
    ["Offset pagination works for feeds.", "New items shift pages; use cursors."],
    ["Infinite scroll is always better UX.", "It can hurt goal-oriented tasks and accessibility; consider Load more."],
    ["The DOM can grow forever.", "Long feeds need virtualisation."],
    ["Errors can be retried automatically forever.", "Show an error with a Retry button."]
  ],
  mistakes: [
    "No in-flight guard.",
    "Offset pagination without dedupe.",
    "Never disconnecting the observer.",
    "No error or end states.",
    "No keyboard-friendly fallback."
  ],
  say: "I render the items followed by a sentinel element and observe it with IntersectionObserver, using a bottom rootMargin of a few hundred pixels so the next page loads before the user reaches the end; scroll listeners would run constantly and force layout reads. loadMore returns early if a request is in flight, using a ref so it's immediate, or if there are no more pages; it fetches by cursor, appends items while skipping ids I already have, and stores the next cursor, with hasMore false when it's null. Cursor pagination avoids the duplicates and gaps offsets cause when new posts arrive. The observer is recreated when its inputs change and disconnected on cleanup. Below the list I show loading, an error with Retry, an 'all caught up' message and a Load more button for keyboard users; the list uses the WAI feed pattern with aria-busy and a polite announcement of new posts. For long sessions I'd virtualise and use useInfiniteQuery for caching and scroll restoration.",
  follow: [
    "Close with: observe a sentinel, guard and dedupe, show every state, give users control.",
    ["How do you restore scroll after navigating back?", "Cache loaded pages (for example in a query cache) and restore the scroll offset or the anchor item when returning."],
    ["How does useInfiniteQuery help?", "It manages pages, cursors, fetching state and caching, with fetchNextPage and hasNextPage."],
    ["What about bidirectional feeds (chat)?", "Use sentinels at both ends and preserve scroll position when prepending older messages."],
    ["Can the observer root be a container?", "Yes, pass root: containerRef.current for scrollable panels instead of the window."]
  ],
  check: [
    ["What triggers loading in this design?", "The sentinel entering the (extended) viewport, reported by IntersectionObserver."],
    ["Why use cursor pagination?", "It stays stable when items are added, avoiding duplicates and gaps."]
  ],
  quiz: [
    ["What does rootMargin do here?", "Starts loading before the sentinel is actually visible."],
    ["How do you prevent duplicate requests?", "An in-flight guard (ref) checked before fetching."],
    ["What should happen when nextCursor is null?", "Set hasMore false, stop observing and show an end message."],
    ["Which ARIA pattern fits feeds?", "role=\"feed\" with role=\"article\" items and aria-busy."]
  ],
  keys: [
    "Sentinel + IntersectionObserver with rootMargin.",
    "In-flight guard; cursor pagination; dedupe by id.",
    "Loading, error/retry, end states and Load more.",
    "Feed pattern, announcements, virtualisation and scroll restoration."
  ],
  moreKeys: [
    "Disconnect observers on cleanup.",
    "Consider Load more instead of auto-loading."
  ],
  rule: "Watch the edge, load once, never repeat, always tell the user.",
  portal: {
    good: [
      "Sentinel after the list observed with IntersectionObserver (rootMargin ~600px); loadMore guarded by an in-flight ref and hasMore.",
      "Cursor pagination + dedupe by id; loading/error-retry/end states; Load more fallback; role=feed + aria-busy; virtualise long feeds."
    ],
    code: {
      lang: "js",
      tags: ["react", "IntersectionObserver", "machine coding"],
      src: "const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadMore(); }, { rootMargin: '0px 0px 600px 0px' });\nio.observe(sentinel);"
    }
  }
});
