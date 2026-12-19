registerGuide("app-router-rendering", {
  id: "app-router-rendering",
  track: "next",
  order: 3,
  level: "Medium",
  title: "Rendering in the App Router: static, dynamic and streaming, and what decides which",
  concepts: ["nextjs", "app router", "rendering", "streaming", "suspense", "partial prerendering"],
  goal: "You will be able to explain how the App Router decides whether a route is rendered once ahead of time (static) or on every request (dynamic), which lines of code tip it one way or the other, and how streaming with `loading.js` and Suspense sends a page in pieces so users see content sooner.",
  expects: "The interviewer wants to know you can predict and control rendering, not just describe it. Name the things that make a route dynamic, explain why that matters for speed and cost, and show how streaming and a static shell with dynamic parts give you the best of both.",
  ask: [
    "How does Next.js decide whether a route is static or dynamic?",
    "Name code that makes a route dynamic.",
    "What does streaming mean, and how do `loading.js` and Suspense enable it?",
    "How can one page have a static shell and dynamic parts?"
  ],
  words: [
    ["Static rendering", "The route is rendered ahead of time (at build or after revalidation) and the same HTML is served to everyone from a cache."],
    ["Dynamic rendering", "The route is rendered on the server for each request, because it needs request-specific information."],
    ["Dynamic APIs", "Functions that read the incoming request: `cookies()`, `headers()`, `draftMode()`, the `searchParams` prop and `connection()`. Using them makes rendering dynamic."],
    ["Uncached data", "Data loaded without caching, such as `fetch(url, { cache: 'no-store' })`. It must be fetched per request."],
    ["Route segment config", "Exports in a page or layout, such as `export const dynamic = 'force-dynamic'` or `export const revalidate = 60`, that override the automatic choice."],
    ["Streaming", "Sending HTML in pieces: the server sends what is ready first and the rest as it finishes, in the same response."],
    ["loading.js", "A file that wraps a route in a Suspense boundary with an instant loading UI."],
    ["Suspense boundary", "`<Suspense fallback={...}>` around a slow component, so the rest of the page does not wait for it."],
    ["Static shell", "The parts of a page that are the same for everyone (header, layout, product text), which can be prerendered and sent instantly."],
    ["Partial Prerendering (PPR)", "Serving a prerendered static shell immediately and streaming dynamic holes into it. In Next.js 16 this comes with the Cache Components model."],
    ["Cache Components", "A Next.js 16 option (`cacheComponents: true`) where data is dynamic by default and you mark cacheable parts with `'use cache'`; dynamic parts go inside Suspense."],
    ["next build output", "The summary after building that marks each route as static or dynamic, the fastest way to check what Next.js decided."]
  ],
  like: [
    "A printed newspaper with a live scoreboard",
    "Most of the paper is printed once in the morning (static). One box shows live football scores, updated whenever you look (dynamic). Streaming is the delivery person handing you the paper straight away and then sliding in the scoreboard page as soon as the match data arrives.",
    [
      ["Static route", "The printed pages: made once, handed to everyone."],
      ["Dynamic API like cookies()", "Writing your name on the front page, so it must be printed just for you."],
      ["Streaming with Suspense", "Getting the paper now and the scoreboard page a moment later."],
      ["Partial Prerendering", "A printed paper with a gap where the live scoreboard is slotted in."]
    ]
  ],
  flow: [
    "1. By default, Next.js tries to render each route statically",
    "2. Dynamic APIs (cookies, headers, searchParams, connection) or uncached data make it dynamic",
    "3. Route segment config can force static or dynamic",
    "4. Suspense boundaries and loading.js stream slow parts after the fast parts",
    "5. With Cache Components, a static shell is served instantly and dynamic parts stream into it"
  ],
  who: ["static by default", "dynamic APIs", "uncached data", "streaming", "static shell + holes"],
  read: "Routes are static unless they read the request (cookies, headers, searchParams, connection) or use uncached data, which makes them dynamic. Streaming with loading.js and Suspense sends fast parts first. Newer Next.js combines both: a prerendered static shell with dynamic parts streamed in.",
  explain: [
    "In the App Router you do not usually say 'make this page SSR'. Next.js looks at what your route does. If it only uses data that can be cached and never looks at the incoming request, the route can be rendered once and the same HTML served to everyone. That is static rendering, and it is the fastest and cheapest option. As soon as your code reads something request-specific, such as `cookies()`, `headers()`, the `searchParams` prop, or data fetched with `cache: 'no-store'`, Next.js cannot reuse one HTML for everyone, so the route becomes dynamic and is rendered on every request.",
    "You can see the result in `next build`, which lists each route as static or dynamic. You can also override the automatic choice with route segment config: `export const dynamic = 'force-dynamic'` to always render per request, or `export const revalidate = 60` for a static page refreshed every minute. A common surprise: reading `cookies()` in a shared layout, for example to show the user's name in the header, makes every page under that layout dynamic.",
    "Dynamic does not have to mean slow. With streaming, the server sends HTML in pieces. `loading.js` wraps the page in a Suspense boundary, so a loading UI appears instantly, and individual `<Suspense>` boundaries let fast parts render while slow parts (reviews, recommendations) arrive later in the same response. Next.js 16's Cache Components model goes a step further: it prerenders a static shell for the route, serves it instantly, and streams the dynamic parts, which must sit inside Suspense, into the holes. The page is mostly static and partly personal."
  ],
  steps: [
    [
      "Check what Next.js decided",
      "Run `next build` and read the route list. Static routes are marked as prerendered; dynamic ones as rendered on demand.",
      "Do this before optimising anything; your assumptions about which pages are static may be wrong."
    ],
    [
      "Find what makes a route dynamic",
      "Search the route, its layouts and the components they render for `cookies()`, `headers()`, `draftMode()`, `searchParams`, `connection()` and `cache: 'no-store'` fetches.",
      "One of these in a shared layout makes everything below it dynamic."
    ],
    [
      "Move personal parts down the tree",
      "Instead of reading cookies in the root layout for a greeting, render a small `<UserGreeting />` component that reads them, wrapped in Suspense, or load the name in a Client Component. The rest of the layout stays static.",
      "Why: the smaller the dynamic part, the more of the page can be prerendered."
    ],
    [
      "Stream slow sections",
      "Add `loading.js` for an instant route-level loading state, and wrap slow components (reviews, recommendations) in `<Suspense fallback={<Skeleton />}>` so the title and price appear first.",
      "Put the LCP element (main image or heading) outside slow boundaries so it is not delayed."
    ],
    [
      "Use segment config deliberately",
      "`export const revalidate = 300` for content that can be a few minutes old; `export const dynamic = 'force-dynamic'` only when you truly need per-request rendering and cannot use dynamic APIs to signal it.",
      "Prefer letting your code's behaviour decide; forcing modes hides the reason from the next developer."
    ],
    [
      "Adopt the static shell model where available",
      "In Next.js 16, enabling Cache Components (`cacheComponents: true`) gives you prerendered shells with dynamic holes. Mark cacheable functions or components with `'use cache'`, and wrap request-specific parts in Suspense; the build tells you if uncached data is read outside a boundary.",
      "This combines the speed of static pages with personal content, without choosing one mode per route."
    ]
  ],
  detail: {
    gives: "Routes that are static wherever possible, dynamic only where they must be, and stream so that users see the important content first.",
    not: "Streaming does not make slow data faster; it stops slow data from delaying everything else."
  },
  tables: [
    {
      at: 2,
      title: "What tips a route to dynamic",
      head: ["Code", "Why it is dynamic"],
      rows: [
        ["`cookies()`", "Depends on the visitor's cookies"],
        ["`headers()`", "Depends on request headers"],
        ["`searchParams` prop", "Depends on the query string"],
        ["`connection()`", "Explicitly waits for a real request"],
        ["`fetch(url, { cache: 'no-store' })`", "Data must be fetched per request"],
        ["`export const dynamic = 'force-dynamic'`", "Forced by configuration"]
      ],
      note: "Anything in a layout affects every page below it."
    },
    {
      at: 4,
      title: "Without and with streaming",
      head: ["Section", "Ready after", "Visible without streaming", "Visible with streaming"],
      rows: [
        ["Header and title", "50 ms", "1200 ms", "50 ms"],
        ["Price", "200 ms", "1200 ms", "200 ms"],
        ["Reviews", "1200 ms", "1200 ms", "1200 ms (skeleton until then)"]
      ],
      note: "Total time is the same; what changes is how soon users see useful content."
    }
  ],
  more: {
    2: {
      how: "A small model of how Next.js classifies a route:",
      lang: "js",
      code: "const dynamicApis = ['cookies', 'headers', 'searchParams', 'connection', 'no-store'];\nfunction classify(usedInRouteAndLayouts) {\n  return usedInRouteAndLayouts.some((x) => dynamicApis.includes(x)) ? 'dynamic' : 'static';\n}\nconsole.log('/blog:', classify(['cached fetch']));\nconsole.log('/account:', classify(['cookies']));\nconsole.log('/search:', classify(['searchParams', 'cached fetch']));",
      out: "/blog: static\n/account: dynamic\n/search: dynamic",
      see: "Using any request-specific API anywhere in the route or its layouts makes the whole route dynamic."
    }
  },
  staff: [
    "Once you're comfortable with the rules, add a CI check on `next build` output: fail or warn when a route expected to be static becomes dynamic, because that often means a costly accidental regression.",
    "Design pages as a static shell plus small dynamic islands, and agree with product which parts may appear slightly later; boundary placement is a UX decision.",
    "Keep personalisation out of shared layouts. Common culprits are auth checks, A/B test cookies and locale detection added at the root.",
    "When adopting Cache Components in Next.js 16, migrate route by route: the model changes the default from cached to dynamic, so audit each route's data calls and add 'use cache' where content is shared."
  ],
  deeper: {
    titles: [
      "Guarding static routes in CI",
      "Static shell plus dynamic islands as a design approach",
      "Keeping personalisation out of shared layouts",
      "Migrating route by route to Cache Components"
    ],
    next: ["rendering-modes", "use-hook-suspense", "gssp-to-app-router"]
  },
  practice: {
    title: "Predict static or dynamic",
    after: 2,
    points: [
      ["Blog post with cached fetch", "Static."],
      ["Search results reading searchParams", "Dynamic."],
      ["Home page whose root layout reads cookies()", "Dynamic, and so is every other page."]
    ]
  },
  senior: {
    layers: {
      title: "Rendering surprises",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Every route is dynamic", "cookies() or headers() in the root layout", "Move personal UI into a small Suspense-wrapped component"],
        ["Page waits for the slowest data", "No Suspense boundaries", "loading.js and Suspense around slow parts"],
        ["LCP is late on a streamed page", "Main image inside a slow boundary", "Render the LCP element outside it"],
        ["Content is stale", "Static with no revalidation", "revalidate or on-demand revalidateTag"],
        ["Build error about uncached data outside Suspense", "Cache Components enabled, dynamic data not wrapped", "Wrap in Suspense or mark with 'use cache'"]
      ],
      note: "Find what made a route dynamic before trying to optimise it."
    },
    groups: [
      [
        "Controls you have",
        [
          ["Automatic", "Dynamic APIs and uncached fetches."],
          ["Explicit", "Route segment config: dynamic, revalidate; 'use cache' with Cache Components."]
        ]
      ]
    ],
    measure: [
      "next build: static versus dynamic route list.",
      "TTFB and LCP per route; server renders per minute for dynamic routes."
    ],
    code: {
      lang: "js",
      src: "const routes = { '/': 'static', '/laptops': 'static', '/account': 'dynamic', '/search': 'dynamic' };\nconst staticShare = Object.values(routes).filter((r) => r === 'static').length / Object.keys(routes).length;\nconsole.log('static routes:', staticShare * 100 + '%');",
      see: "`static routes: 50%`. Tracking this share over time catches accidental dynamic routes."
    },
    add: "A strong answer explains static by default, the dynamic APIs and uncached data that switch a route to dynamic, how layouts spread that choice, streaming with loading.js and Suspense, and the static shell with dynamic holes model in newer Next.js."
  },
  sources: [
    ["Next.js Docs: Server and Client Components / Rendering", "https://nextjs.org/docs/app/getting-started/server-and-client-components"],
    ["Next.js Docs: Route Segment Config", "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config"],
    ["Next.js Docs: Cache Components", "https://nextjs.org/docs/app/getting-started/cache-components"]
  ],
  code: `// app/layout.js — keep it static: no cookies() here
import { Suspense } from 'react';
import { UserGreeting } from './UserGreeting';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          My Shop
          <Suspense fallback={<span>Hello</span>}>
            <UserGreeting />        {/* only this small part is dynamic */}
          </Suspense>
        </header>
        {children}
      </body>
    </html>
  );
}

// app/UserGreeting.js — reads the request, so it renders per request
import { cookies } from 'next/headers';
export async function UserGreeting() {
  const name = (await cookies()).get('name')?.value ?? 'there';
  return <span>Hello, {name}</span>;
}

// app/laptops/[id]/page.js — static product, streamed reviews
import { Suspense } from 'react';
export const revalidate = 300;   // static, refreshed at most every 5 minutes

export default async function Laptop({ params }) {
  const { id } = await params;
  const laptop = await getLaptop(id);          // cached data
  return (
    <main>
      <h1>{laptop.name}</h1>                       {/* LCP: outside slow boundary */}
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews id={id} />                        {/* streams in later */}
      </Suspense>
    </main>
  );
}

// app/laptops/[id]/loading.js — instant UI during navigation
export default function Loading() {
  return <p>Loading laptop…</p>;
}`,
  walk: [
    "The root layout does not read cookies, so it does not force every page to be dynamic.",
    "`UserGreeting` reads `cookies()` and sits inside Suspense, so only that small piece depends on the request; with Partial Prerendering the rest of the layout can be part of the static shell.",
    "The laptop page uses cached data and `revalidate = 300`, so it is static and refreshed at most every 5 minutes.",
    "The heading is outside the reviews boundary, so the main content appears first and reviews stream in afterwards.",
    "`loading.js` gives an instant loading state when navigating to a laptop."
  ],
  blocks: {
    main: ["jsx", "Static layout with a small dynamic greeting, static product page with streamed reviews"],
    intro: "Model how the presence of request-specific APIs decides the rendering:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Static or dynamic?",
        src: "const dynamicApis = ['cookies', 'headers', 'searchParams', 'connection', 'no-store'];\n// A route is dynamic if it, or any layout above it, uses one of these\nfunction classify(usedInRouteAndLayouts) {\n  return usedInRouteAndLayouts.some((x) => dynamicApis.includes(x)) ? 'dynamic' : 'static';\n}\nconsole.log('/blog:', classify(['cached fetch']));\nconsole.log('/account:', classify(['cookies']));\nconsole.log('/search:', classify(['searchParams', 'cached fetch']));",
        out: "/blog: static\n/account: dynamic\n/search: dynamic",
        notes: [
          "Remember to include layouts: a cookies() call at the root counts for every route."
        ]
      },
      {
        lang: "jsx",
        title: "The layout mistake",
        src: "// app/layout.js\nimport { cookies } from 'next/headers';\nexport default async function RootLayout({ children }) {\n  const name = (await cookies()).get('name')?.value; // makes EVERY route dynamic\n  return <html><body><header>Hello {name}</header>{children}</body></html>;\n}",
        notes: [
          "Move the greeting into its own component wrapped in Suspense, as in the main example."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "layoutCookies", label: "Root layout reads cookies() (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "suspense", label: "Reviews in Suspense (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const mode = v.layoutCookies ? "<b style='color:#f87171'>Every route dynamic</b> (rendered per request)" : "<b style='color:#4ade80'>Product route static</b> (served from cache)";
      const first = v.suspense ? 'Title visible at about 50 ms; reviews stream in at 1200 ms.' : 'Nothing visible until reviews finish at about 1200 ms.';
      return `${mode}.<br>${first}`;
    }
  },
  exercises: [
    [
      "Why did the whole site go dynamic?",
      "After adding a personalised greeting to the header, `next build` shows every route as dynamic. What happened and how do you fix it?",
      "Where is the greeting?",
      "The greeting reads cookies() in the root layout, which makes everything dynamic. Move it into a small component inside Suspense (or load it client-side)."
    ],
    [
      "Speed up a dynamic page",
      "A dynamic product page waits 1.5 s for recommendations before showing anything. What do you change?",
      "Streaming.",
      "Wrap recommendations in Suspense with a skeleton (and add loading.js), keeping the title, image and price outside the boundary."
    ],
    [
      "Static or dynamic?",
      "A search page reads `searchParams.q` and fetches results with a cached fetch. Static or dynamic?",
      "Does it depend on the request?",
      "Dynamic, because searchParams depends on each request's query string."
    ]
  ],
  myths: [
    ["You choose SSR or SSG per page with a setting.", "Next.js decides from what your code uses; settings are overrides."],
    ["Dynamic pages cannot be fast.", "Streaming and a static shell make dynamic pages show content quickly."],
    ["Streaming makes slow data faster.", "It stops slow data from blocking the rest of the page."],
    ["A cookies() call only affects the component that makes it.", "It makes the whole route dynamic, and in a layout, every route below it (unless isolated in a Suspense boundary under Partial Prerendering)."],
    ["loading.js is just a spinner.", "It creates a Suspense boundary that enables instant navigation and streaming for the route."]
  ],
  mistakes: [
    "Reading cookies or headers in shared layouts.",
    "Putting the LCP element inside a slow Suspense boundary.",
    "Forcing dynamic rendering instead of finding the real cause.",
    "No loading.js on routes with slow data.",
    "Never checking next build output."
  ],
  say: "In the App Router, routes are static by default: if a route and its layouts only use cacheable data, Next.js renders it once and serves the same HTML to everyone. Reading the request with cookies(), headers(), draftMode(), connection() or the searchParams prop, or using uncached data like fetch with no-store, makes the route dynamic, rendered per request. I check the next build output to see what was decided, and watch for request APIs in shared layouts, which make every route below dynamic. Route segment config like revalidate or dynamic can override the choice. To keep dynamic routes fast I stream: loading.js gives an instant boundary, and Suspense around slow sections lets fast parts arrive first, with the LCP element outside slow boundaries. In Next.js 16, Cache Components combine both: a prerendered static shell served instantly with dynamic parts, wrapped in Suspense, streamed into it, and 'use cache' marking shared data.",
  follow: [
    "Close with: static by default, dynamic only where the request matters, and stream the slow parts.",
    ["What does connection() do?", "It tells Next.js to wait for a real request before rendering, making that part dynamic without reading cookies or headers."],
    ["What does generateStaticParams change?", "It lists dynamic segment values to prerender at build time."],
    ["What does 'use cache' do?", "With Cache Components, it marks a function or component as cacheable so its result can be part of the static shell."],
    ["Does streaming hurt SEO?", "No; crawlers receive the full streamed HTML in the same response."]
  ],
  check: [
    ["Name two things that make an App Router route dynamic.", "Any two of: cookies(), headers(), searchParams, connection(), draftMode(), fetch with cache: 'no-store'."],
    ["What does loading.js do?", "Creates a Suspense boundary with an instant loading UI for the route."]
  ],
  quiz: [
    ["Where can you see whether each route is static or dynamic?", "In the next build output."],
    ["Why can a cookies() call in the root layout be costly?", "It makes every route under that layout dynamic."],
    ["What is a static shell?", "The prerendered parts of a page that are the same for everyone, served instantly."],
    ["Where should the LCP element be relative to slow Suspense boundaries?", "Outside them, so it is not delayed."]
  ],
  keys: [
    "Routes are static unless they read the request or use uncached data.",
    "Request APIs in layouts make every route below dynamic.",
    "Stream with loading.js and Suspense; keep LCP content outside slow boundaries.",
    "Newer Next.js serves a static shell and streams dynamic holes."
  ],
  moreKeys: [
    "Check next build output first.",
    "Use segment config deliberately, not as a fix for unknown causes."
  ],
  rule: "Static shell first, dynamic only where the request matters, stream the slow parts.",
  portal: {
    good: [
      "Static by default; cookies(), headers(), searchParams, connection() or no-store data make a route dynamic (layouts affect all children).",
      "Stream with loading.js and Suspense; Next.js 16 Cache Components give a static shell with dynamic holes."
    ],
    code: {
      lang: "jsx",
      tags: ["nextjs", "rendering", "streaming"],
      src: "<Suspense fallback={<Skeleton />}>\n  <UserGreeting /> {/* reads cookies(): dynamic hole */}\n</Suspense>"
    }
  }
});
