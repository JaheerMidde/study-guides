registerGuide("instant-back-forward", {
  id: "instant-back-forward",
  track: "react",
  order: 34,
  level: "Hard",
  title: "Make back/forward instant: router cache, prefetching and bfcache eligibility",
  concepts: ["react", "nextjs", "navigation", "caching", "performance"],
  goal: "You will be able to explain the three separate things that make navigation feel instant: the Next.js client router cache for moves inside your app, link prefetching for the next page, and the browser's back/forward cache (bfcache) for full-page moves. You will also know what silently breaks each one.",
  expects: "The interviewer wants you to separate the layers. Many candidates say 'add caching' without knowing which cache. Explain that in-app back and forward use the router cache, the first visit to a new page benefits from prefetching, and leaving the site and coming back depends on bfcache, which an `unload` handler or `Cache-Control: no-store` can block.",
  ask: [
    "A user goes from a product list to a product and presses Back. What makes that instant in the App Router?",
    "What does `<Link>` prefetch, and when?",
    "What is the bfcache, and when does it apply instead of the router cache?",
    "Name things that make a page ineligible for the bfcache, and how you would check."
  ],
  words: [
    ["Client-side navigation", "Moving between pages inside a single-page app without reloading the whole document. JavaScript swaps the content."],
    ["Router cache", "An in-memory cache in the Next.js App Router that keeps the rendered result (RSC payload) of pages you visited, so going back can reuse it."],
    ["RSC payload", "A compact description of the rendered Server Component tree for a page. The router fetches it when you navigate."],
    ["Prefetching", "Fetching a page's data before the user clicks, so the click feels instant. `<Link>` does this automatically in production when the link is in view."],
    ["loading.js", "A file that defines the instant loading screen for a route. For dynamic pages, prefetching loads up to this point."],
    ["bfcache", "Back/forward cache: the browser keeps a full snapshot of a page in memory (including its JavaScript state) so Back or Forward can restore it instantly."],
    ["Full-page navigation", "Loading a new document, for example leaving your site for a payment page, or a plain `<a>` link. This is where bfcache helps."],
    ["unload event", "An old event that fires when a page is being thrown away. A listener for it often makes the page ineligible for bfcache."],
    ["pagehide and pageshow", "Modern events that fire when a page is hidden or shown. `pageshow` has `event.persisted === true` when the page came from the bfcache."],
    ["Cache-Control: no-store", "A header telling browsers not to store a response. On the main document it commonly blocks the bfcache."],
    ["notRestoredReasons", "A Chrome API (`performance.getEntriesByType('navigation')[0].notRestoredReasons`) that lists why a page was not restored from bfcache."],
    ["Scroll restoration", "Putting the user back at the same scroll position after Back. Both the router cache and bfcache can do this when they work."]
  ],
  like: [
    "Bookmarks, a waiter who reads your mind, and pausing a film",
    "Three different tricks make going back fast, and each works in a different situation.",
    [
      ["Router cache", "Keeping your place in a book with a bookmark: going back inside the same book is instant."],
      ["Prefetching", "A waiter who brings the menu for the next course before you ask."],
      ["bfcache", "Pausing a film and coming back to it exactly where you were, instead of restarting the cinema."],
      ["An unload handler", "Asking the cinema to throw away your seat when you leave, so pause is impossible."]
    ]
  ],
  flow: [
    "Decide which kind of move is slow: inside the app, or leaving and coming back",
    "Inside the app: check the router cache and that you use `<Link>` or `router.push`",
    "First visits: check prefetching is on and happening (production build only)",
    "Leaving and coming back: test bfcache eligibility in DevTools",
    "Remove blockers: unload handlers, no-store on HTML, open connections"
  ],
  who: ["router cache", "Link prefetch", "bfcache", "unload blocks it", "measure it"],
  read: "Inside the app, Back is instant because the router cache keeps visited pages and `<Link>` prefetches new ones. When users leave the site and return, the browser's bfcache restores the page, unless an unload handler, `no-store` HTML or open connections block it.",
  explain: [
    "There are two kinds of moving between pages. In a Next.js App Router app, clicking a `<Link>` does a client-side navigation: the document stays, and the router fetches the new page's RSC payload and swaps the content. The router keeps what it fetched in an in-memory router cache. When the user presses Back inside the app, the router reuses that cached result and restores the scroll position, so it is instant and makes no server request.",
    "The first visit to a page cannot come from that cache, which is where prefetching helps. In production, `<Link>` prefetches a route when the link scrolls into view. For static routes it fetches the whole page; for dynamic routes it fetches up to the nearest `loading.js`, so at least the loading screen appears immediately. Prefetching does not run in `next dev`, which surprises people testing locally.",
    "The second kind of move is a full-page navigation, such as going to a payment provider and pressing Back, or arriving from a search result and pressing Forward. The router cache is gone then, because the whole document was replaced. Here the browser's bfcache can restore a frozen snapshot of the entire page instantly, but only if the page is eligible. An `unload` event listener (often added by an old analytics or chat script), `Cache-Control: no-store` on the HTML, or some open connections can make it ineligible. Chrome DevTools has a test button for this, and `pageshow` with `event.persisted` tells you in the field whether it worked."
  ],
  steps: [
    [
      "Name the slow move",
      "Ask: is Back slow inside the app, on the first click to a new page, or after leaving the site? Each answer points to a different layer: router cache, prefetching or bfcache.",
      "Record a performance trace of the slow case so you can compare after the fix."
    ],
    [
      "Make in-app navigation use the router",
      "Use `<Link>` or `router.push` for internal links. A plain `<a href>` to an internal page causes a full document load, which skips the router cache entirely. Also avoid calling `router.refresh()` on every mount, which throws the cached result away.",
      "Why: the router cache only helps navigations that go through the router."
    ],
    [
      "Check prefetching in a production build",
      "Run `next build && next start`, open the Network tab and scroll links into view. You should see prefetch requests. For dynamic routes, add a `loading.js` so the prefetch includes an instant loading state. For a link users almost always click next, call `router.prefetch(href)` early.",
      "Keep `prefetch={false}` for long lists of links that are rarely clicked, so you do not waste bandwidth."
    ],
    [
      "Test bfcache eligibility",
      "In Chrome DevTools open Application, then Back/forward cache, and click Test. It navigates away and back and lists any blockers. In the field, listen for `pageshow` and record whether `event.persisted` is true, and read `notRestoredReasons` in Chrome.",
      "This turns 'Back feels slow after payment' into a specific list of reasons."
    ],
    [
      "Remove bfcache blockers",
      "Replace `unload` listeners with `pagehide` or `visibilitychange` (including inside third-party scripts you control). Do not send `Cache-Control: no-store` on HTML pages unless they really contain private data. Close WebSocket connections on `pagehide` and reopen them on `pageshow`.",
      "When a page is restored from bfcache, refresh things that may be out of date, such as cart count, in a `pageshow` handler when `event.persisted` is true."
    ],
    [
      "Measure the result",
      "Track the share of back/forward navigations restored from bfcache, and the time of in-app back navigations. Chrome's field data (CrUX) also reports bfcache usage, and Lighthouse has a bfcache audit.",
      "A good target is that most back navigations are instant either from the router cache or from bfcache."
    ]
  ],
  detail: {
    stepper: {
      at: 4,
      title: "Two paths for Back/Forward navigation",
      boxes: {
        click: ["User presses Back", 0, 1],
        spa: ["In-app router cache", 1, 0],
        bf: ["Browser bfcache snapshot", 1, 2],
        show: ["pageshow (persisted=true)", 2, 2],
        sync: ["Refresh price / cart", 3, 2],
        done: ["Instant paint + scroll", 3, 0]
      },
      arrows: [["click", "spa"], ["click", "bf"], ["spa", "done"], ["bf", "show"], ["show", "sync"], ["sync", "done"]],
      frames: [
        {
          caption: "When a user navigates Back inside a Next.js SPA, the in-app router cache restores the previous route if still fresh.",
          on: ["click", "spa", "done"],
          hide: ["bf", "show", "sync"]
        },
        {
          caption: "When leaving to another site or doing a full document navigation and coming back, the browser checks **bfcache** (back/forward cache).",
          on: ["click", "bf"],
          hide: ["spa", "show", "sync", "done"]
        },
        {
          caption: "If eligible (no `unload` listener, no open WebSocket/lock, and no blocking `Cache-Control: no-store`), the frozen page snapshot restores instantly with JS heap and scroll intact.",
          on: ["bf", "show"],
          hide: ["spa", "sync", "done"]
        },
        {
          caption: "Listen for `pageshow` and check `event.persisted`. Re-fetch volatile data (cart badge, auth state, live price) so cached snapshots never lie.",
          on: ["show", "sync", "done"]
        }
      ]
    },
    gives: "Back and Forward that feel instant, keep scroll position and form state, and do not hit the server, whether users stay in the app or leave and return.",
    not: "These caches can show slightly old data. Prices and stock may need a quick refresh after restore, which you do deliberately rather than by disabling the cache."
  },
  tables: [
    {
      at: 1,
      title: "Which layer handles which move",
      head: ["Move", "Layer that makes it fast", "What breaks it"],
      rows: [
        ["Back inside the app", "Next.js router cache", "Plain `<a>` links, `router.refresh()` everywhere"],
        ["First click to a new page", "`<Link>` prefetching", "Testing in dev mode, `prefetch={false}`, no loading.js"],
        ["Back after leaving the site", "Browser bfcache", "`unload` listeners, `no-store` HTML, open connections"],
        ["Reload", "HTTP and CDN caching", "Not covered by these layers"]
      ],
      note: "Say which row you are fixing before suggesting a fix. That alone impresses interviewers."
    },
    {
      at: 5,
      title: "Common bfcache blockers",
      head: ["Blocker", "Why", "Replacement"],
      rows: [
        ["`unload` listener", "The browser cannot run it and keep the page", "`pagehide` or `visibilitychange`"],
        ["`Cache-Control: no-store` on HTML", "Treated as 'do not keep this page'", "Use it only for truly private pages"],
        ["Open WebSocket or WebRTC", "Live connection cannot be frozen in some browsers", "Close on `pagehide`, reopen on `pageshow`"],
        ["`window.opener` reference", "Another tab can still script this page", "Use `rel=\"noopener\"` on links that open new tabs"]
      ],
      note: "Browsers keep relaxing some rules, so always confirm with the DevTools test instead of relying on a list."
    }
  ],
  more: {
    1: {
      how: "See how a router cache turns repeat visits into instant restores. This is a simplified model:",
      lang: "js",
      code: "const cache = new Map();\nlet serverHits = 0;\nfunction go(url, backOrForward) {\n  if (backOrForward && cache.has(url)) return 'instant from cache';\n  serverHits++;\n  cache.set(url, 'payload for ' + url);\n  return 'from server';\n}\nconsole.log(go('/laptops', false));\nconsole.log(go('/laptops/p1', false));\nconsole.log(go('/laptops', true));\nconsole.log('server hits:', serverHits);",
      out: "from server\nfrom server\ninstant from cache\nserver hits: 2",
      see: "The Back move reuses what was fetched earlier, so it costs no server request."
    }
  },
  staff: [
    "Once you're comfortable with the layers, add bfcache to your performance budget. Track the restore rate from `pageshow` events, because one new third-party script with an `unload` handler can quietly drop it to zero.",
    "Audit third-party scripts for `unload` usage. Chrome is phasing out `unload`, and a Permissions-Policy header (`unload=()`) can stop scripts from adding it at all.",
    "Decide how fresh restored pages must be. Instead of disabling caches, refresh only volatile pieces, such as price and stock, on `pageshow` with `persisted` or with a short `staleTimes` setting in Next.js.",
    "Keep prefetching proportional. On pages with hundreds of links, prefetch only likely next steps, so mobile users on metered data are not charged for pages they never open."
  ],
  deeper: {
    titles: [
      "Tracking bfcache restore rate as a performance metric",
      "Blocking unload with Permissions-Policy",
      "Refreshing only volatile data after a restore",
      "Prefetching only likely next steps on large pages"
    ],
    next: ["react-lazy-code-splitting", "tame-third-party-scripts", "core-web-vitals-lcp-inp-cls"]
  },
  practice: {
    title: "Two-minute navigation check",
    after: 3,
    points: [
      ["Production build", "Prefetch requests appear when links scroll into view."],
      ["Back inside the app", "No new document request in the Network tab."],
      ["DevTools bfcache test", "Shows 'Successfully served from back/forward cache'."]
    ]
  },
  senior: {
    layers: {
      title: "Making every back and forward move instant",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Back inside the app reloads data", "Internal plain `<a>` links or `router.refresh()`", "Use `<Link>`, refresh only when needed"],
        ["First click shows a blank wait", "No prefetch, or no loading.js on a dynamic route", "Add loading.js, `router.prefetch` likely targets"],
        ["Back after payment is slow", "Page not eligible for bfcache", "Remove unload, avoid no-store on HTML"],
        ["Restored page shows old cart", "Snapshot from before the change", "Refresh cart on `pageshow` when persisted"],
        ["Works locally, not in production", "Prefetching is off in dev mode", "Test with a production build"]
      ],
      note: "Each row is a different layer. Fixing the wrong layer changes nothing."
    },
    groups: [
      [
        "Field measurement",
        [
          ["bfcache restore rate", "Share of back/forward navigations where `pageshow` reports `persisted: true`."],
          ["Why it was not restored", "Collect `notRestoredReasons` in Chrome and group by reason."]
        ]
      ]
    ],
    measure: [
      "bfcache restore rate from `pageshow` events.",
      "Time to content on in-app back navigations, from a performance trace."
    ],
    code: {
      lang: "js",
      src: "const navigations = [true, true, false, true, false, true, true, true];\nconst restored = navigations.filter(Boolean).length;\nconsole.log('bfcache restore rate:', Math.round((restored / navigations.length) * 100) + '%');",
      see: "`bfcache restore rate: 75%`. Counting `pageshow` events with persisted true gives you this number in the field."
    },
    add: "A senior answer separates router cache, prefetching and bfcache, checks each one with the right tool, removes blockers like unload and no-store, refreshes only volatile data after restores, and tracks the restore rate as a metric."
  },
  scenario: {
    title: "users hit Back from a product page and wait 2 seconds on a blank screen",
    text: [
      "Shoppers browse a long search list, click item #42, and press the browser's Back button. Instead of appearing instantly, the page refetches data, flickers a loading spinner, and resets scroll back to the top.",
      "Chrome DevTools -> Application -> Back/forward cache reports two blockers: `Cache-Control: no-store` on the HTML response and an active `unload` event listener injected by an older analytics snippet."
    ],
    code: {
      lang: "http",
      src: "HTTP/1.1 200 OK\nCache-Control: no-store    # blocks browser bfcache completely on Back/Forward!"
    },
    asks: [
      "What is the difference between Next.js's in-app router cache and the browser's bfcache?",
      "Which HTTP header, event listener or open handle silently disqualifies a page from bfcache?",
      "How do you refresh stale data (like cart count or price) when a page wakes up from bfcache?"
    ]
  },
  prereqs: ["app-router-rendering", "rendering-modes", "core-web-vitals-lcp-inp-cls"],
  edge: [
    {
      q: "Why shouldn't you use the `unload` event anymore?",
      a: "`unload` is unreliable on mobile AND blocks bfcache in browsers. Use `pagehide` or `visibilitychange` (with `navigator.sendBeacon`) to flush analytics when a page goes hidden."
    },
    {
      q: "A page uses `Cache-Control: no-store` because it's a signed-in dashboard. Does that hurt Back/Forward?",
      a: "Yes — it disqualifies bfcache. For sensitive pages that truly must never linger after logout, keep `no-store` intentionally. For public catalog/marketing pages, prefer `Cache-Control: no-cache` or short `max-age` so browsers can revalidate on fresh visits while keeping bfcache fast."
    },
    {
      q: "What happens to open WebSockets or IndexedDB transactions when leaving a page?",
      a: "Open locks or active connections can prevent bfcache eligibility. Close them inside `pagehide` and reopen on `pageshow` when `event.persisted` is true."
    },
    {
      q: "Does `next dev` accurately reflect `<Link>` prefetching and router cache behavior?",
      a: "No! Always measure prefetching and Back/Forward speed on a real production build (`npm run build && npm start`)."
    },
    {
      q: "How do you inspect why a page was NOT restored from bfcache?",
      a: "Open Chrome DevTools -> Application -> Back/forward cache and click 'Test back/forward cache'. Chrome lists every blocker (exact reason, script URL, or header) as well as the `notRestoredReasons` API for field RUM."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["web.dev: Back/forward cache", "https://web.dev/articles/bfcache"],
    ["Next.js Docs: Linking and Navigating (prefetching, router cache)", "https://nextjs.org/docs/app/getting-started/linking-and-navigating"],
    ["MDN: pageshow event (persisted)", "https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event"]
  ],
  code: `'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function ProductCard({ product }) {
  // <Link> uses the router: Back reuses the router cache, and the
  // target is prefetched when this card scrolls into view (production)
  return <Link href={\`/laptops/\${product.id}\`}>{product.title}</Link>;
}

export function CheckoutButton() {
  const router = useRouter();
  // Users almost always go here next, so prefetch early
  useEffect(() => { router.prefetch('/checkout'); }, [router]);
  return <button onClick={() => router.push('/checkout')}>Checkout</button>;
}

export function BfcacheFriendly({ refreshCart }) {
  useEffect(() => {
    // Use pagehide, never unload: unload makes the page ineligible for bfcache
    const onHide = () => navigator.sendBeacon?.('/analytics', 'left');
    // Page restored from bfcache: refresh only data that may be stale
    const onShow = (event) => { if (event.persisted) refreshCart(); };
    window.addEventListener('pagehide', onHide);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('pageshow', onShow);
    };
  }, [refreshCart]);
  return null;
}`,
  walk: [
    "`ProductCard` uses `<Link>`, so going to a product and pressing Back stays inside the router and reuses its cache.",
    "In production, `<Link>` prefetches the product page when the card scrolls into view, so the first click is fast too.",
    "`CheckoutButton` calls `router.prefetch('/checkout')` early because almost everyone clicks it next.",
    "`BfcacheFriendly` sends analytics on `pagehide` instead of `unload`, so the page stays eligible for bfcache.",
    "On `pageshow` with `event.persisted`, the page was restored from bfcache, so it refreshes only the cart, which may have changed."
  ],
  blocks: {
    main: ["jsx", "Router-friendly links, early prefetch and bfcache-friendly events"],
    intro: "Here is the router cache idea in a tiny model you can run:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Back reuses what was already fetched",
        src: "const cache = new Map();\nlet serverHits = 0;\n// A simplified router: new visits fetch, back/forward reuse the cache\nfunction navigate(url, isBackForward) {\n  if (isBackForward && cache.has(url)) return 'from cache';\n  serverHits++;\n  cache.set(url, 'payload for ' + url);\n  return 'from server';\n}\nconsole.log(navigate('/laptops', false));\nconsole.log(navigate('/laptops/p1', false));\nconsole.log(navigate('/laptops', true));\nconsole.log('server hits:', serverHits);",
        out: "from server\nfrom server\nfrom cache\nserver hits: 2",
        notes: [
          "The real Next.js router also restores the scroll position when it reuses a cached page."
        ]
      },
      {
        lang: "js",
        title: "The bfcache blocker to search for",
        src: "// Old analytics code: this listener can make the whole page ineligible for bfcache\nwindow.addEventListener('unload', sendAnalytics);\n\n// Replacement that keeps bfcache working\nwindow.addEventListener('pagehide', sendAnalytics);",
        notes: [
          "Search your code and your third-party scripts for 'unload'."
        ]
      },
      {
        lang: "js",
        title: "bfcache lifecycle helper: close on pagehide, refresh on persisted pageshow",
        src: "function wireBfcache({ onSuspend, onRestore }) {\n  const handleHide = () => {\n    // Release sockets / locks so the browser can snapshot this page\n    onSuspend();\n  };\n  const handleShow = (event) => {\n    if (event.persisted) {\n      // Page came straight from bfcache -> refresh volatile data (cart, auth, price)\n      onRestore();\n    }\n  };\n  window.addEventListener('pagehide', handleHide);\n  window.addEventListener('pageshow', handleShow);\n  return () => {\n    window.removeEventListener('pagehide', handleHide);\n    window.removeEventListener('pageshow', handleShow);\n  };\n}",
        notes: [
          "`event.persisted === true` distinguishes a bfcache restore from a normal initial page load.",
          "Check `performance.getEntriesByType('navigation')[0]?.notRestoredReasons` in Chrome RUM to track which pages lose bfcache in production."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kind", label: "Move (0 = back inside app, 1 = back after leaving site)", min: 0, max: 1, value: 1 },
      { id: "unload", label: "Page has an unload listener (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "link", label: "Internal links use <Link> (0 = plain <a>, 1 = <Link>)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.kind === 0) {
        return v.link
          ? "<b style='color:#4ade80'>Instant.</b> The router cache reuses the page and restores scroll. No server request."
          : "<b style='color:#f87171'>Slow.</b> Plain <code>&lt;a&gt;</code> links reload the whole document, so the router cache never helps.";
      }
      return v.unload
        ? "<b style='color:#f87171'>Slow.</b> The unload listener makes the page ineligible for bfcache, so the browser loads it again from scratch."
        : "<b style='color:#4ade80'>Instant.</b> The browser restores the frozen page from bfcache, including scroll and form state.";
    }
  },
  exercises: [
    [
      "Which layer?",
      "Users say Back is slow after they return from the payment provider, but fine when moving between product pages. Which layer is involved?",
      "Was the document replaced?",
      "The bfcache. Leaving for the payment site replaced the document, so the router cache is gone. Test bfcache eligibility and remove blockers such as unload listeners."
    ],
    [
      "Prefetching does nothing",
      "A developer says `<Link>` prefetching is broken because no prefetch requests appear on their laptop. What do you check first?",
      "Which mode are they running?",
      "Prefetching only runs in production. Test with `next build && next start`."
    ],
    [
      "Keep the cache, refresh the cart",
      "After restoring from bfcache, the header shows an old cart count. How do you fix it without disabling bfcache?",
      "Which event tells you a page was restored?",
      "Listen for `pageshow` and, when `event.persisted` is true, refetch the cart count."
    ]
  ],
  myths: [
    ["The router cache and the bfcache are the same thing.", "The router cache is Next.js memory for in-app moves; the bfcache is a browser feature for full-page moves."],
    ["Prefetching works the same in development.", "Prefetching only runs in production builds."],
    ["An unload handler is the safest way to send analytics.", "It is unreliable on mobile and can block the bfcache. Use pagehide or visibilitychange with sendBeacon."],
    ["To show fresh data you must disable caching.", "Keep the cache and refresh only volatile data after a restore."],
    ["Plain `<a>` and `<Link>` behave the same for internal pages.", "A plain `<a>` reloads the document and skips the router cache and prefetching."]
  ],
  mistakes: [
    "Using plain `<a>` tags for internal links.",
    "Calling `router.refresh()` on every mount.",
    "Testing prefetching in dev mode.",
    "Adding `unload` listeners, directly or through third-party scripts.",
    "Sending `Cache-Control: no-store` on ordinary HTML pages."
  ],
  say: "I separate three layers. Inside a Next.js App Router app, Back is instant because client-side navigations go through the router, which keeps visited pages' RSC payloads in a router cache and restores scroll, so I make sure internal links use Link and we do not call router.refresh everywhere. First visits benefit from prefetching: in production, Link prefetches routes in the viewport, fully for static routes and up to loading.js for dynamic ones, and I prefetch likely next steps with router.prefetch. When users leave the site and come back, the document was replaced, so it is the browser's bfcache that can restore the page instantly. I test eligibility in DevTools, remove blockers like unload listeners and no-store on HTML, close live connections on pagehide, and refresh volatile data like the cart on pageshow when persisted is true. I track the bfcache restore rate in the field so regressions are visible.",
  follow: [
    "Finish with the main point: say which layer you are fixing before you fix it.",
    ["Why does an unload listener block bfcache?", "The browser would have to run it as if the page were being destroyed, but bfcache keeps the page alive, so browsers often refuse to cache pages that rely on it."],
    ["How do you know a page came from bfcache?", "The `pageshow` event fires with `event.persisted === true`."],
    ["What does a dynamic route prefetch?", "Up to the nearest loading.js boundary, so the loading screen appears instantly and the rest streams in."],
    ["How can you stop third-party scripts adding unload handlers?", "Send a `Permissions-Policy: unload=()` header, supported in Chrome."]
  ],
  check: [
    ["Which layer makes Back instant inside a Next.js App Router app?", "The client router cache."],
    ["Which layer makes Back instant after leaving the site and returning?", "The browser's bfcache (back/forward cache)."]
  ],
  quiz: [
    ["Does `<Link>` prefetch in `next dev`?", "No, only in production builds."],
    ["Which event should replace `unload`?", "`pagehide` (or `visibilitychange`)."],
    ["What property on the `pageshow` event shows a bfcache restore?", "`event.persisted`."],
    ["Where in Chrome DevTools can you test bfcache eligibility?", "Application panel, Back/forward cache section, Test button."]
  ],
  keys: [
    "Three layers: router cache for in-app moves, prefetching for first visits, bfcache for full-page moves.",
    "Use `<Link>` for internal links so the router cache and prefetching work.",
    "Prefetching only runs in production; add loading.js for dynamic routes.",
    "Keep pages bfcache-eligible: no unload, no no-store on HTML, close connections on pagehide."
  ],
  moreKeys: [
    "Refresh volatile data on pageshow when persisted is true.",
    "Track the bfcache restore rate in the field."
  ],
  rule: "Name the layer first: router cache, prefetch or bfcache.",
  portal: {
    good: [
      "In-app Back uses the Next.js router cache; first visits use Link prefetching (production only); leaving and returning uses the browser bfcache.",
      "Remove bfcache blockers (unload, no-store HTML, open connections) and refresh volatile data on pageshow when persisted."
    ],
    code: {
      lang: "js",
      tags: ["react", "nextjs", "bfcache"],
      src: "window.addEventListener('pageshow', (e) => {\n  if (e.persisted) refreshCart();\n});"
    }
  }
});
