registerGuide("feed", {
  id: "feed",
  track: "design",
  level: "Medium",
  title: "Design an infinite news feed",
  concepts: ["architecture", "performance", "caching"],
  goal: "You will be able to design a feed that stays fast and correct as it grows.",
  expects: "They look for paging that survives new posts, a plan for long lists, and care for slow networks. Mentioning what happens on “back” is a strong sign.",
  ask: [
    "How do you load more posts?",
    "How do likes feel instant?",
    "What happens when the user opens a post and comes back?"
  ],
  words: [
    ["Pagination", "Sending a long list in parts."],
    ["Cursor", "A marker meaning “continue after this item”."],
    ["Cache", "A saved copy of data you already fetched."],
    ["Virtualisation", "Putting only the visible items in the page."],
    ["Rollback", "Returning to the earlier state after something fails."],
    ["Cursor pagination", "Ask for items after a marker instead of by page number."],
    ["Optimistic update", "Show the result before the server confirms, and undo if it fails."]
  ],
  like: [
    "A sushi conveyor belt",
    "Plates keep arriving while you eat.",
    [
      ["The cursor", "is remembering the last plate you took, not counting from the kitchen."],
      ["Virtualisation", "is having only a few plates in front of you."],
      ["An optimistic like", "is starting to eat before the bill is updated."]
    ]
  ],
  flow: [
    "IntersectionObserver sees the bottom",
    "Request with cursor",
    "Merge into cache by id",
    "Render only visible posts"
  ],
  read: "The last box leads back to the first as the reader scrolls.",
  explain: [
    "Load a small batch, then fetch more when the user nears the bottom. A cursor stays correct when new posts are added at the top; page numbers shift.",
    "Keep the DOM small with virtualisation, lazy-load images with fixed sizes, and cache what you already fetched."
  ],
  steps: [
    [
      "Load the first posts",
      "Ask for a small page and show placeholders of the right size.",
      "The reader sees something quickly and nothing jumps."
    ],
    [
      "Load more before the end",
      "Ask with the cursor when the bottom is close.",
      "The next posts are usually ready before the reader arrives."
    ],
    [
      "Store posts once",
      "Merge by id into one cache.",
      "A repeated post appears once, and an edit shows everywhere."
    ],
    [
      "Plan for failure",
      "Keep what is loaded and offer a retry button.",
      "One failed request should not cost the reader their place."
    ]
  ],
  detail: {
    gives: "Quick scrolling, few repeats and a screen that reacts at once.",
    not: "It does not give a fixed order for ever. A ranked feed can change between visits.",
    seq: {
      at: 4,
      lanes: ["Reader", "Page", "Server"],
      rows: [
        ["Like", 0, 1, "Taps the heart"],
        ["Like", 1, 0, "Heart fills at once"],
        ["Like", 1, 2, "Save this like"],
        ["It fails", 2, 1, "Error"],
        ["It fails", 1, 0, "Heart empties, with a message"]
      ],
      read: "This is an optimistic update. The reader sees the result before the server agrees, so the page must know how to undo it."
    }
  },
  tables: [
    {
      at: 2,
      title: "Page number or cursor?",
      head: ["", "Page number", "Cursor"],
      rows: [
        ["New items arrive", "Repeats or gaps", "Stays correct"],
        ["Jump to page 50", "Yes", "No"],
        ["Very long lists", "Often slower further in", "Steady with the right index"],
        ["Good for", "Admin tables", "Feeds and chats"]
      ],
      note: "The server should create the cursor. The page only sends it back."
    }
  ],
  more: {
    "2": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "let posts = [5, 4, 3, 2, 1];\nconst byPage = page => posts.slice(page * 2, page * 2 + 2);\nconst after = id => posts.filter(p => p < id).slice(0, 2);\nconsole.log('first page', byPage(0).join());\nposts = [6, ...posts]; // somebody posts\nconsole.log('by page number', byPage(1).join());\nconsole.log('by cursor', after(4).join());",
      out: "first page 5,4\nby page number 4,3\nby cursor 3,2",
      see: "With page numbers the reader sees post 4 twice. The cursor carries on correctly.",
      trade: "Cursors stay correct as data changes, but you cannot jump straight to page 50."
    }
  },
  staff: [
    "Store posts once by id and keep lists of ids. One like then updates everywhere.",
    "Do not push new posts in above the reader. Show a “new posts” button instead.",
    "A “Load more” button can serve better than endless scroll for keyboard users and for reaching the footer."
  ],
  deeper: {
    titles: ["One copy of each post", "Do not move the reader", "Rethink endless scroll"],
    next: ["virtualisation", "intersection", "redux-flow"],
    fails: [
      ["The same post appears twice", "Duplicate key warnings", "Use cursors and merge by id"],
      ["Going back loses the place", "People stop opening posts", "Keep the list and restore the scroll position"],
      ["Loading more fails", "An endless spinner", "Show a retry button"]
    ]
  },
  practice: {
    title: "How teams build feeds",
    points: [
      ["Reserve space", "Send the size of each image with the post, so nothing jumps when it loads."],
      ["Load before the end", "Fetch the next page while a screen or two remains."],
      ["Survive a retry", "Give each like or post its own id, so sending it twice does not count it twice."]
    ]
  },
  senior: {
    measure: [
      "Time until the first post shows, and memory after ten minutes of scrolling.",
      "How many likes fail and have to be undone."
    ],
    add: "They design the data first: one copy of each post, a cursor, and a clear rule for what happens when the server says no."
  },
  sources: [
    ["ARIA: Feed pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/feed/"]
  ],
  code: "const io = new IntersectionObserver(([e]) => {\n  if (e.isIntersecting && !loading && cursor) loadMore();\n}, { rootMargin: '600px' });\nio.observe(sentinel);",
  walk: [
    "The observer watches an empty element at the end of the list, called the sentinel.",
    "`rootMargin` starts loading 600px early, so the reader rarely waits.",
    "The checks stop double loads and stop at the last page."
  ],
  blocks: {
    main: ["javascript", "load before the end"],
    intro: "The first block decides when to load. The second keeps one copy of each post when pages overlap.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "merge pages by id",
        src: "const posts = new Map();\nconst addPage = items => items.forEach(p => posts.set(p.id, p));\n\naddPage([{ id: 1, likes: 0 }, { id: 2, likes: 5 }]);\naddPage([{ id: 2, likes: 6 }, { id: 3, likes: 1 }]); // post 2 again, but newer\nconsole.log([...posts.keys()].join(' '));\nconsole.log('likes on post 2:', posts.get(2).likes);",
        out: "1 2 3\nlikes on post 2: 6",
        notes: [
          "A `Map` keeps the order in which keys were first added, so post 2 stays in place.",
          "The newer copy replaces the older one, so every list shows six likes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "size",
        label: "Posts per request",
        min: 5,
        max: 100,
        step: 5,
        value: 20
      },
      {
        id: "read",
        label: "Posts the user reads",
        min: 5,
        max: 200,
        step: 5,
        value: 50
      }
    ],
    run: v => { const req = Math.ceil(v.read / v.size); return `<b>${req}</b> request(s), and <b>${req * v.size - v.read}</b> posts downloaded but never read. Small pages waste less; large pages make fewer trips.`; }
  },
  demos: [],
  exercises: [
    [
      "Break page numbers",
      "A feed shows 10 posts per page. You read page 1, then 2 new posts appear. What do you see at the top of page 2?",
      "Everything moves down by two places.",
      "The last two posts of page 1 again. A cursor says “after this post”, so new ones do not shift it."
    ],
    [
      "Undo a like",
      "A like fails on the server. Describe what the reader should see.",
      "The screen has already changed.",
      "The heart goes back to empty, the number returns, and a short message offers to try again. Do not fail silently."
    ]
  ],
  myths: [
    [
      "Infinite scroll is always the best choice.",
      "It suits browsing. People who look for something, or need the footer, do better with pages or a button."
    ],
    [
      "A cursor is just another page number.",
      "It marks a place in the list, so new posts above it do not shift what comes next."
    ],
    [
      "An optimistic update is safe because it usually works.",
      "It is only safe when you can undo it and tell the reader."
    ]
  ],
  mistakes: [
    "Offset pagination that duplicates posts when the feed changes.",
    "No retry button when loading more fails.",
    "Images without dimensions, so the page jumps."
  ],
  say: "I fetch with cursor pagination, trigger early with IntersectionObserver, normalise posts by id, virtualise the list, reserve image space, and update likes optimistically with rollback. I also handle errors, keyboard users and restoring scroll position.",
  follow: [
    "The data model matters most to me. Each post is stored once by its id, and the feed is a list of ids. A like then shows everywhere at once, and a repeated post cannot appear twice. New posts wait behind a button, so the page never moves under the reader. When someone opens a post and comes back, they should land exactly where they left.",
    [
      "How do you show new posts live?",
      "Check every so often, or use server-sent events, and show “5 new posts”. The reader decides when to load them."
    ],
    [
      "What if the same like is sent twice?",
      "Make the request say “liked: true” instead of “toggle”. Repeating it then changes nothing."
    ],
    [
      "How do you keep long sessions fast?",
      "Virtualise the list, drop pages that are far away, and use images of the right size."
    ]
  ],
  check: [
    ["Why a cursor?", "Inserts do not shift your position."],
    ["Why is a footer a problem?", "With infinite scroll the user may never reach it."]
  ],
  quiz: [
    [
      "A like request fails. What must the page remember?",
      "The state before the tap, so that it can put the heart and the number back."
    ],
    ["Why store posts by id?", "One copy serves every list, so a change shows everywhere and repeats disappear."]
  ],
  keys: ["Cursor, not page number.", "Few DOM nodes, fixed image space.", "Plan for errors and for coming back."],
  moreKeys: [],
  rule: "Never move what someone is reading.",
  portal: {}
});
