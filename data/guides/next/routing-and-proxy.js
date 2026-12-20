registerGuide("routing-and-proxy", {
  id: "routing-and-proxy",
  track: "next",
  order: 4,
  level: "Medium",
  title: "Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do",
  concepts: ["nextjs", "routing", "proxy", "redirects", "parallel routes", "intercepting routes"],
  goal: "You will be able to explain the App Router's advanced routing features in plain words, dynamic and catch-all segments, parallel routes, intercepting routes, redirects and rewrites, and say what `proxy.ts` (formerly middleware) is good for and what it should never be trusted to do alone.",
  expects: "The interviewer wants to see that you can pick the right routing tool for a product need (a modal with its own URL, a dashboard with independent panels, an old URL that moved) and that you understand the proxy runs before every matched request, so it must stay light and must not be the only security check.",
  ask: [
    "What is the difference between `[id]`, `[...slug]` and `[[...slug]]`?",
    "How would you build a photo modal that has its own shareable URL?",
    "What is the difference between a redirect and a rewrite?",
    "What should `proxy.ts` do, and why is it not enough for authentication by itself?"
  ],
  words: [
    ["Dynamic segment", "`[id]` matches exactly one part of the URL, such as `/laptops/p1`."],
    ["Catch-all segment", "`[...slug]` matches one or more parts, such as `/docs/a/b/c`, giving `slug = ['a', 'b', 'c']`."],
    ["Optional catch-all", "`[[...slug]]` also matches zero parts, so `/docs` works too."],
    ["Parallel routes", "Folders starting with `@`, such as `@analytics`, render at the same time as separate slots in one layout, each with its own loading and error states."],
    ["default.js", "The fallback a parallel slot shows when the current URL has no matching page for it, so a full page load does not 404."],
    ["Intercepting routes", "Folders like `(.)photo` that show a route inside the current page (for example as a modal) during client navigation, while a direct visit shows the full page."],
    ["Redirect", "Sending the browser to a different URL. The address bar changes. `redirect()` in code or `redirects` in next.config."],
    ["Rewrite", "Serving content from a different path while the address bar stays the same, for example for A/B tests or proxying an old app."],
    ["Status code 307 / 308", "Temporary and permanent redirects that keep the request method. Permanent redirects tell search engines the page moved for good."],
    ["proxy.ts", "A file at the project root (called `middleware.ts` before Next.js 16) whose function runs before matching requests, to redirect, rewrite or set headers."],
    ["matcher", "The `config.matcher` setting that limits which paths the proxy runs on, such as `['/account/:path*']`."],
    ["Defence in depth", "Checking security in more than one place, so a single bypass does not expose data."]
  ],
  like: [
    "A large shopping centre",
    "Shop numbers like 'unit [id]' find one shop; 'floor [...slug]' finds anything on a floor. Parallel routes are a food court where several counters serve you at once. An intercepting route is a shop opening a small pop-up stand in the corridor you are already in. Redirects are signs saying 'this shop moved to unit 12'; rewrites are a shop quietly serving you from the stockroom next door. The proxy is the security desk at the entrance, which can point you around but is not the lock on each shop's safe.",
    [
      ["[id] and [...slug]", "Finding one shop, or anything on a floor."],
      ["Parallel routes", "Several food court counters serving you at the same time."],
      ["Intercepting route", "A pop-up stand in your corridor instead of walking to the shop."],
      ["proxy.ts", "The entrance desk: quick directions, not the safe's lock."]
    ]
  ],
  flow: [
    "Choose the segment type: [id], [...slug] or [[...slug]]",
    "Need independent panels? Parallel routes with @slots and default.js",
    "Need a modal with its own URL? Intercepting route plus a full page fallback",
    "URL moved? redirect; same URL, different source? rewrite",
    "Proxy for cheap, early decisions; real authorisation in the page, action or data layer"
  ],
  who: ["segment types", "parallel slots", "intercepted modals", "redirect vs rewrite", "light proxy"],
  read: "Use `[id]`, `[...slug]` and `[[...slug]]` for dynamic URLs, `@slot` folders for panels that load independently, intercepting routes for modals with real URLs, redirects when a URL moves and rewrites when the URL should stay the same. Keep `proxy.ts` light (redirects, rewrites, headers, quick cookie checks) and always verify access again where the data is read.",
  explain: [
    "The App Router's basic idea is that folders become URL segments. Beyond `[id]` for one dynamic segment, `[...slug]` catches any number of segments, which is useful for documentation or CMS pages like `/docs/getting-started/install`, and `[[...slug]]` does the same but also matches the bare `/docs`. Your page receives the parts as an array in `params.slug`.",
    "Two features solve common product needs. Parallel routes let one layout render several independent pages at once: a dashboard layout receives `@revenue` and `@orders` as props, and each slot can stream and fail on its own. Intercepting routes give you the Instagram-style modal: clicking a photo in a feed opens it in a modal and changes the URL to `/photo/42`, but if someone opens that link directly or refreshes, they get the full photo page. You build it by combining an `(.)photo/[id]` intercepting folder, usually inside a parallel `@modal` slot, with a normal `photo/[id]` page.",
    "Redirects and rewrites change where requests go. A redirect tells the browser to go to another URL, and the address bar changes; use `permanentRedirect` or a `permanent: true` config redirect when a page has moved for good, so search engines update. A rewrite serves another path's content while the visitor's URL stays the same, which is handy for A/B tests or gradually migrating an old app. `proxy.ts` runs before matched requests and is the place for these early decisions plus headers and quick checks such as 'is there a session cookie at all?'. But it should stay fast, and it must not be your only security check: authorisation belongs where data is read, in Server Components, Server Actions and Route Handlers. A 2025 vulnerability that let attackers skip Next.js middleware entirely showed why."
  ],
  steps: [
    [
      "Pick the right dynamic segment",
      "`app/laptops/[id]/page.js` for one value; `app/docs/[...slug]/page.js` for nested docs paths; `app/shop/[[...filters]]/page.js` when the bare path should also work.",
      "In the page, `const { slug } = await params` gives an array for catch-all segments."
    ],
    [
      "Build independent panels with parallel routes",
      "Create `app/dashboard/@revenue/page.js` and `app/dashboard/@orders/page.js`. The dashboard layout receives `revenue` and `orders` props and places them. Every slot needs a `default.js`: since Next.js 16 the build fails without it. It is what the slot shows when the URL has no page for it.",
      "Each slot can have its own `loading.js` and `error.js`, so a slow or broken panel does not block the others."
    ],
    [
      "Build a modal with its own URL using an intercepting route",
      "Keep the full page at `app/photo/[id]/page.js`. Add `app/@modal/(.)photo/[id]/page.js` that renders the same content inside a modal, and render `{modal}` in the root layout with `app/@modal/default.js` returning `null`.",
      "Clicking a link from the feed shows the modal; refreshing or sharing the URL shows the full page. Close the modal with `router.back()`."
    ],
    [
      "Choose redirect or rewrite",
      "Moved URL: `redirects()` in next.config with `permanent: true`, or `permanentRedirect('/new')` in code. Conditional redirect after a check: `redirect('/login')`. Same URL, different source: `rewrites()` in next.config or `NextResponse.rewrite()` in the proxy.",
      "Redirects change the address bar; rewrites do not."
    ],
    [
      "Keep proxy.ts small and fast",
      "Export a `proxy(request)` function and a `matcher` so it runs only where needed. Good jobs: redirecting old paths, locale or A/B rewrites, adding security headers, and sending visitors without a session cookie to `/login`.",
      "Avoid database calls and heavy work there; it runs before every matching request and adds latency to all of them."
    ],
    [
      "Repeat real authorisation where data is read",
      "In each Server Component, Server Action and Route Handler that returns or changes private data, verify the session and permissions (for example through a shared `verifySession()` in a data access layer).",
      "If the proxy is ever bypassed or misconfigured, your data is still protected."
    ]
  ],
  detail: {
    gives: "URLs that match real product needs (shareable modals, independent panels, moved pages handled correctly) and a proxy that speeds up early decisions without becoming a single point of failure.",
    not: "proxy.ts is not an authentication system. It can turn obvious anonymous visitors away early, but it cannot replace checks next to your data."
  },
  tables: [
    {
      at: 1,
      title: "Dynamic segment types",
      head: ["Folder", "Matches", "params"],
      rows: [
        ["`[id]`", "/laptops/p1", "`{ id: 'p1' }`"],
        ["`[...slug]`", "/docs/a/b", "`{ slug: ['a', 'b'] }` (not /docs)"],
        ["`[[...slug]]`", "/docs and /docs/a/b", "`{ slug: undefined }` or `{ slug: ['a', 'b'] }`"]
      ],
      note: "Use catch-alls for content trees whose depth you do not know in advance."
    },
    {
      at: 4,
      title: "Redirect versus rewrite",
      head: ["", "Redirect", "Rewrite"],
      rows: [
        ["Address bar", "Changes to the new URL", "Stays the same"],
        ["Browser makes a second request", "Yes", "No"],
        ["Search engines", "Follow it (permanent updates the index)", "See the original URL"],
        ["Typical use", "Moved pages, login required", "A/B tests, migrating an old app, locales"]
      ],
      note: "In Server Actions, redirect() uses 303 so the browser follows with a GET."
    }
  ],
  more: {
    5: {
      how: "A simplified model of how a matcher decides whether the proxy runs:",
      lang: "js",
      code: "const matchers = ['/account', '/checkout'];\nconst runsProxy = (path) => matchers.some((m) => path === m || path.startsWith(m + '/'));\nfor (const p of ['/', '/laptops/p1', '/account/orders', '/checkout']) {\n  console.log(p, '->', runsProxy(p) ? 'proxy runs' : 'skipped');\n}",
      out: "/ -> skipped\n/laptops/p1 -> skipped\n/account/orders -> proxy runs\n/checkout -> proxy runs",
      see: "Limiting the proxy to the paths that need it keeps every other page free of its latency."
    }
  },
  staff: [
    "Once you're comfortable with the features, keep routing decisions discoverable: redirects in one config file or a CMS-managed list, not scattered across proxy code and pages.",
    "Treat the proxy like a hot path. Measure its added latency, keep matchers tight, and never call slow services there; cache any lookups it needs.",
    "Document the modal pattern (intercepting route plus parallel slot plus default.js) once in the codebase; it is powerful but easy to break when files are moved.",
    "Design authorisation as defence in depth: proxy for early, cheap rejection; a data access layer that checks every read and write; and tests that call actions and route handlers directly without going through the proxy."
  ],
  deeper: {
    titles: [
      "One discoverable home for redirects",
      "The proxy as a latency hot path",
      "Documenting the intercepted modal pattern",
      "Testing authorisation without the proxy"
    ],
    next: ["nextjs-from-zero", "app-router-rendering", "instant-back-forward"]
  },
  practice: {
    title: "Match the need to the tool",
    after: 3,
    points: [
      ["Product moved to a new URL", "Permanent redirect."],
      ["Photo opens in a modal but has its own link", "Intercepting route + parallel @modal slot."],
      ["Dashboard panels load independently", "Parallel routes with default.js."]
    ]
  },
  senior: {
    layers: {
      title: "Routing and proxy pitfalls",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Refreshing a dashboard sub-URL gives 404", "Parallel slot has no match and no default.js", "Add default.js to each slot"],
        ["Shared modal link shows only a modal or nothing", "No full-page route behind the intercepting route", "Keep a normal photo/[id]/page.js"],
        ["Old URLs lose search ranking", "Temporary redirect used for a permanent move", "permanent: true or permanentRedirect"],
        ["Every page got slower", "Proxy runs on all paths and calls a database", "Tight matcher, no slow calls"],
        ["Private data reachable despite proxy", "Auth only checked in proxy", "Verify session in the data layer, actions and handlers"]
      ],
      note: "The proxy is for direction, not for locks."
    },
    groups: [
      [
        "Good proxy jobs",
        [
          ["Direction", "Redirects, rewrites, locale and A/B routing."],
          ["Light checks", "Session cookie present? Add security headers."]
        ]
      ]
    ],
    measure: [
      "Latency added by the proxy on matched routes.",
      "404 rate on old URLs after a migration."
    ],
    code: {
      lang: "js",
      src: "const status = { temporary: 307, permanent: 308, afterServerAction: 303 };\nconsole.log('moved for good ->', status.permanent);",
      see: "`moved for good -> 308`. Use the permanent status so search engines update their index."
    },
    add: "A strong answer picks the right segment and routing feature for each product need, distinguishes redirects from rewrites, keeps proxy.ts fast with tight matchers, and never relies on it as the only authorisation check."
  },
  verified: "2026-12-20",
  sources: [
    ["Next.js Docs: Parallel Routes", "https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes"],
    ["Next.js Docs: Intercepting Routes", "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes"],
    ["Next.js Docs: proxy.js", "https://nextjs.org/docs/app/api-reference/file-conventions/proxy"]
  ],
  code: `// proxy.ts (project root) — runs before matching requests
import { NextResponse } from 'next/server';

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Old URL moved for good: permanent redirect
  if (pathname.startsWith('/products/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace('/products/', '/laptops/');
    return NextResponse.redirect(url, 308);
  }

  // Quick, cheap check: no session cookie at all? Send to login.
  // (Real authorisation still happens where data is read.)
  if (pathname.startsWith('/account') && !request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // A/B test: same URL, different content
  if (pathname === '/' && request.cookies.get('bucket')?.value === 'b') {
    return NextResponse.rewrite(new URL('/home-b', request.url));
  }

  const res = NextResponse.next();
  res.headers.set('X-Frame-Options', 'DENY');   // security header
  return res;
}

export const config = {
  matcher: ['/', '/products/:path*', '/account/:path*'],  // only where needed
};

// Intercepted photo modal
// app/layout.js           -> renders {children} and {modal}
// app/@modal/default.js   -> export default function Default() { return null; }
// app/@modal/(.)photo/[id]/page.js -> <Modal><Photo id={id} /></Modal>
// app/photo/[id]/page.js  -> full page for direct visits and refreshes`,
  walk: [
    "The proxy permanently redirects old `/products/...` URLs to `/laptops/...` with status 308, so search engines update.",
    "Visitors to `/account` without any session cookie are sent to `/login` early; pages and actions still verify the session properly.",
    "Visitors in A/B bucket b see `/home-b` while their address bar still shows `/` (a rewrite).",
    "A security header is added to every matched response.",
    "The `matcher` limits the proxy to three path patterns, so other pages are not slowed down.",
    "The comments show the intercepted modal files: a `@modal` slot with `default.js` returning null, the `(.)photo` modal route, and the normal full photo page."
  ],
  blocks: {
    main: ["ts", "proxy.ts with a permanent redirect, light auth check, A/B rewrite and headers"],
    intro: "See how a tight matcher keeps the proxy off most pages:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Which requests run the proxy?",
        src: "const matchers = ['/account', '/checkout'];\nconst runsProxy = (path) => matchers.some((m) => path === m || path.startsWith(m + '/'));\nfor (const p of ['/', '/laptops/p1', '/account/orders', '/checkout']) {\n  console.log(p, '->', runsProxy(p) ? 'proxy runs' : 'skipped');\n}",
        out: "/ -> skipped\n/laptops/p1 -> skipped\n/account/orders -> proxy runs\n/checkout -> proxy runs",
        notes: [
          "Real matchers use path patterns like '/account/:path*', but the idea is the same."
        ]
      },
      {
        lang: "jsx",
        title: "Check again where data is read",
        src: "// app/account/orders/page.js\nimport { verifySession } from '@/lib/dal';\nexport default async function Orders() {\n  const session = await verifySession(); // redirects to /login if invalid\n  const orders = await getOrdersFor(session.userId);\n  return <OrderList orders={orders} />;\n}",
        notes: [
          "This check protects the data even if the proxy is skipped or misconfigured."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "need", label: "Need (0 moved page, 1 A/B test, 2 photo modal, 3 dashboard panels, 4 protect account)", min: 0, max: 4, value: 2 }
    ],
    run: v => [
      "<b style='color:#4ade80'>Permanent redirect</b> (next.config redirects with permanent: true, or permanentRedirect).",
      "<b style='color:#4ade80'>Rewrite</b> in proxy.ts based on a cookie: same URL, different content.",
      "<b style='color:#4ade80'>Intercepting route</b> (.)photo/[id] in a @modal slot, plus a normal photo/[id] page for direct visits.",
      "<b style='color:#4ade80'>Parallel routes</b> (@revenue, @orders) with their own loading/error and a default.js each.",
      "<b style='color:#facc15'>Proxy for a quick cookie check,</b> plus verifySession() in every page, action and route handler that reads account data."
    ][v.need]
  },
  exercises: [
    [
      "Segment choice",
      "Documentation pages live at /docs, /docs/intro and /docs/guides/install. Which folder do you create?",
      "Should /docs itself match?",
      "`app/docs/[[...slug]]/page.js`, the optional catch-all, so /docs and any depth below it match."
    ],
    [
      "Redirect or rewrite?",
      "Marketing wants half of visitors to see a new home page at the same URL. Which do you use?",
      "Should the URL change?",
      "A rewrite (for example in proxy.ts based on an A/B cookie), so the URL stays `/`."
    ],
    [
      "Is the proxy enough?",
      "A teammate protects /admin only in proxy.ts. What is the risk and what do you add?",
      "What if the proxy is skipped?",
      "If the proxy is bypassed or misconfigured, admin data is exposed. Verify the session and role in admin pages, Server Actions and Route Handlers too."
    ]
  ],
  myths: [
    ["The proxy is the right place for all authentication.", "It is good for quick redirects; real authorisation must happen where data is read."],
    ["Redirects and rewrites are the same thing.", "Redirects change the URL in the browser; rewrites keep it."],
    ["Intercepting routes replace the full page.", "They only apply during client-side navigation; direct visits show the normal page."],
    ["Parallel route slots appear in the URL.", "@slot folders do not add URL segments."],
    ["middleware.ts and proxy.ts are different features.", "proxy.ts is the Next.js 16 name for what was middleware.ts."]
  ],
  mistakes: [
    "Calling databases from the proxy on every request.",
    "Running the proxy on all paths without a matcher.",
    "Forgetting default.js in parallel route slots.",
    "Using temporary redirects for permanent moves.",
    "Relying only on the proxy to protect private data."
  ],
  say: "For dynamic URLs I use [id] for one segment, [...slug] for any depth and [[...slug]] when the bare path should match too. Parallel routes, folders starting with @, let one layout render independent slots such as dashboard panels, each with its own loading and error states and a default.js for unmatched URLs. Intercepting routes give modals with real URLs: a (.)photo/[id] route in an @modal slot shows the modal during navigation, while direct visits use the normal photo page. Redirects change the address bar, permanent ones for moved pages; rewrites serve other content at the same URL, useful for A/B tests or migrations. proxy.ts, the Next.js 16 name for middleware, runs before matched requests, so I keep it light with a tight matcher: redirects, rewrites, headers and quick session-cookie checks. I never rely on it alone for security; every page, Server Action and Route Handler that touches private data verifies the session through a data access layer.",
  follow: [
    "Close with: the proxy directs traffic; the data layer guards the data.",
    ["Why was middleware renamed to proxy?", "To make its role clearer: it sits in front of the app like a network proxy, and is meant for routing decisions rather than general business logic."],
    ["What does (..) mean in an intercepting route?", "Intercept a route one level up; (.) is the same level and (...) is from the app root."],
    ["How do you close an intercepted modal?", "Usually router.back(), which returns to the previous page and URL."],
    ["Where else can redirects be configured?", "In next.config redirects(), in proxy.ts, and in code with redirect() or permanentRedirect()."]
  ],
  check: [
    ["What does [[...slug]] match that [...slug] does not?", "The bare path with zero segments, such as /docs."],
    ["What is the difference between a redirect and a rewrite?", "A redirect changes the browser's URL; a rewrite serves other content while the URL stays the same."]
  ],
  quiz: [
    ["What file prevents a parallel slot from 404ing on a full page load?", "default.js."],
    ["Which folder name intercepts a sibling photo route?", "(.)photo."],
    ["What is proxy.ts called in Next.js 15 and earlier?", "middleware.ts."],
    ["Why must authorisation be repeated in pages and actions?", "So data stays protected even if the proxy is bypassed or misconfigured."]
  ],
  keys: [
    "[id] one segment, [...slug] many, [[...slug]] zero or many.",
    "Parallel @slots for independent panels; intercepting routes for modals with URLs.",
    "Redirect changes the URL; rewrite keeps it.",
    "proxy.ts: light, tight matcher; real auth checks where data is read."
  ],
  moreKeys: [
    "Add default.js to every parallel slot.",
    "Use permanent redirects for pages that moved for good."
  ],
  rule: "Route with folders, direct with the proxy, guard at the data.",
  portal: {
    good: [
      "[id], [...slug], [[...slug]]; @slot parallel routes with default.js; (.)intercepting routes for modals with real URLs.",
      "Redirect changes URL, rewrite keeps it; proxy.ts (ex-middleware) stays light with a matcher and is never the only auth check."
    ],
    code: {
      lang: "ts",
      tags: ["nextjs", "proxy", "routing"],
      src: "export function proxy(req) {\n  if (!req.cookies.has('session')) return NextResponse.redirect(new URL('/login', req.url));\n}\nexport const config = { matcher: ['/account/:path*'] };"
    }
  }
});
