registerGuide("rendering-modes", {
  id: "rendering-modes",
  track: "next",
  order: 2,
  level: "Medium",
  title: "CSR, SSR, SSG and ISR: which and when?",
  concepts: ["nextjs", "rendering", "ssr", "ssg", "isr", "performance", "seo"],
  goal: "You will be able to explain the four classic ways a page can be produced, client-side rendering, server-side rendering, static site generation and incremental static regeneration, in plain words, and pick the right one for a page by asking how fresh its data must be and who it is for.",
  expects: "This is a very common interview question. The interviewer wants you to explain when and where the HTML is made for each mode, the trade-offs in speed, freshness, cost and SEO, and to choose sensibly for real pages like a blog post, a product page and a dashboard.",
  ask: [
    "When and where is the HTML created in CSR, SSR, SSG and ISR?",
    "Which mode would you choose for a blog, a product page and a logged-in dashboard?",
    "What does ISR add on top of static generation?",
    "How do these modes map to the App Router?"
  ],
  words: [
    ["Rendering", "Turning components and data into HTML that the browser can show."],
    ["CSR (client-side rendering)", "The server sends an almost empty HTML page and JavaScript; the browser builds the page and fetches data itself."],
    ["SSR (server-side rendering)", "The server builds fresh HTML for every request, with the data already in it."],
    ["SSG (static site generation)", "HTML is built once at build time and served as a file to everyone, usually from a CDN."],
    ["ISR (incremental static regeneration)", "Static pages that are rebuilt in the background after a time limit or when told to, without rebuilding the whole site."],
    ["Build time", "When you run `next build` before deploying. SSG pages are created then."],
    ["Request time", "When a user's request reaches the server. SSR pages are created then."],
    ["CDN", "A network of servers around the world that store copies of files close to users, so static pages load very quickly."],
    ["Time to First Byte (TTFB)", "How long until the first byte of the response arrives. Static files from a CDN are fastest; SSR depends on server work."],
    ["SEO", "Search engine optimisation. Pages with content in the initial HTML are easiest for search engines to read."],
    ["Revalidation", "Refreshing a cached static page, either after a set time (`revalidate: 60`) or on demand (`revalidateTag`, `revalidatePath`)."],
    ["Hydration", "After HTML arrives, React attaches event handlers so the page becomes interactive. SSR, SSG and ISR pages all hydrate."]
  ],
  like: [
    "Four ways to run a bakery",
    "You can give customers ingredients and let them bake at home (CSR), bake each loaf when it is ordered (SSR), bake everything in the morning and sell from the shelf (SSG), or bake in the morning and quietly replace loaves on the shelf when they get old (ISR).",
    [
      ["CSR", "Handing over flour and a recipe: the customer does the work."],
      ["SSR", "Baking each loaf when ordered: always fresh, but you wait."],
      ["SSG", "Morning bake on the shelf: instant, but the same all day."],
      ["ISR", "Shelf loaves replaced in the background when they pass their time limit."]
    ]
  ],
  flow: [
    "1. Ask: does the content depend on who the user is?",
    "2. Ask: how fresh must it be: live, minutes, or until the next deploy?",
    "3. Public and rarely changing: SSG",
    "4. Public, changes sometimes: ISR (time or on-demand revalidation)",
    "5. Personal or must be live on every request: SSR; highly interactive private app areas: CSR is acceptable"
  ],
  who: ["where HTML is made", "when it is made", "freshness", "personalisation", "SEO and speed"],
  read: "CSR builds the page in the browser, SSR builds fresh HTML per request on the server, SSG builds HTML once at build time, and ISR is SSG that refreshes in the background. Choose by freshness and personalisation: static when you can, ISR when it changes sometimes, SSR when it must be live or personal.",
  explain: [
    "Every web page has to become HTML at some point. The four modes differ in where and when that happens. With CSR, the server sends a nearly empty page plus JavaScript, and the browser fetches data and builds everything. It is simple to host, but users see a blank page or spinner first, and search engines get little content. With SSR, the server builds complete HTML for every request using the latest data. Users see real content quickly and it is always fresh, but every request costs server time.",
    "With SSG, the HTML is built once during `next build` and served as a static file, typically from a CDN close to the user. It is the fastest and cheapest option, but the page stays the same until you rebuild. ISR fixes that: a static page can be given a time limit (for example 60 seconds) or refreshed on demand when data changes. After the limit, the next visitor still gets the old page instantly while Next.js rebuilds it in the background; later visitors get the new one. That is the 'stale-while-revalidate' idea.",
    "In the App Router you do not pick these by name. Next.js decides per route based on what your code does. A route that only uses cached data is prerendered at build time (static, SSG). Adding `revalidate` makes it ISR. Using `cookies()`, `headers()`, search params or uncached data makes it dynamic (SSR). Client Components that fetch in `useEffect` give CSR for that part. Newer Next.js versions can also mix them in one page, with a static shell and dynamic parts streamed in, which the next guide covers."
  ],
  steps: [
    [
      "Classify the page by freshness and personalisation",
      "Write two answers for each page: does it depend on the user (cookies, login)? How stale can it be (never, minutes, until deploy)?",
      "These two answers decide the mode almost every time."
    ],
    [
      "Use SSG for content that changes rarely",
      "Marketing pages, docs and blog posts can be built at build time. In the App Router, a page with no dynamic functions and cached data is static automatically. For dynamic segments like `[slug]`, export `generateStaticParams` to list which pages to build.",
      "Static pages are served from a CDN, so they are fast everywhere and cost almost nothing."
    ],
    [
      "Use ISR for content that changes sometimes",
      "Product details or a news page: add `export const revalidate = 300` to the route, or `fetch(url, { next: { revalidate: 300, tags: ['product-42'] } })`, and call `revalidateTag('product-42')` when the content is edited.",
      "Visitors always get a fast static page, and edits appear without a full rebuild."
    ],
    [
      "Use SSR for personal or live content",
      "An order history, a cart or live prices need fresh, user-specific HTML. Reading `cookies()` or using `fetch` with `cache: 'no-store'` makes the route render on every request.",
      "Keep SSR pages efficient: load data in parallel and stream slow parts with Suspense."
    ],
    [
      "Use CSR for highly interactive private screens",
      "Parts of a logged-in dashboard with charts and filters can load data in the browser, for example with TanStack Query in Client Components. SEO does not matter there.",
      "Even then, render the page shell on the server so users see layout immediately."
    ],
    [
      "Check what Next.js decided",
      "Run `next build`. The output marks each route as static (prerendered) or dynamic (rendered on demand). If a page you expected to be static is dynamic, look for `cookies()`, `headers()`, search params or uncached fetches.",
      "One accidental `cookies()` call in a shared layout can make every page dynamic."
    ]
  ],
  detail: {
    gives: "Pages that are as fast and cheap as possible while still being as fresh and personal as they need to be.",
    not: "No mode is best everywhere. The right answer depends on each page's data, and a single site normally uses several modes.",
    seq: {
      at: 4,
      lanes: ["Browser", "Server", "Database"],
      rows: [
        ["SSR request", 0, 1, "GET /account"],
        ["SSR request", 1, 2, "Load this person’s data"],
        ["SSR request", 2, 1, "Rows"],
        ["SSR request", 1, 0, "Finished HTML"],
        ["Hydration", 0, 1, "GET the JavaScript"],
        ["Hydration", 1, 0, "Code that makes buttons work"]
      ],
      read: "This is server rendering. With SSG, the two database messages happen once, at build time, so the visitor never waits for them."
    }
  },
  tables: [
    {
      at: 1,
      title: "The four modes side by side",
      head: ["Mode", "HTML made", "Fresh?", "Speed", "SEO", "Good for"],
      rows: [
        ["CSR", "In the browser", "Yes", "Slow first view", "Weak", "Private, interactive dashboards"],
        ["SSR", "On the server, every request", "Always", "Good, depends on server", "Strong", "Personal or live pages"],
        ["SSG", "At build time", "Until next build", "Fastest", "Strong", "Docs, blogs, marketing"],
        ["ISR", "At build, then refreshed in background", "Within the time limit or on edit", "Fastest", "Strong", "Products, news, catalogues"]
      ],
      note: "SSR, SSG and ISR all send real HTML and then hydrate; CSR sends a shell first."
    },
    {
      at: 6,
      title: "What makes an App Router route dynamic",
      head: ["Code", "Effect"],
      rows: [
        ["`cookies()` or `headers()`", "Dynamic (per request)"],
        ["Reading `searchParams` in the page", "Dynamic"],
        ["`fetch(url, { cache: 'no-store' })`", "Dynamic"],
        ["`export const revalidate = 60`", "Static with ISR"],
        ["Only cached data and no dynamic functions", "Static (SSG)"]
      ],
      note: "`next build` output confirms which one you got."
    }
  ],
  more: {
    3: {
      how: "Model stale-while-revalidate: the visitor after the time limit still gets the old page instantly, and the rebuild happens in the background:",
      lang: "js",
      code: "let page = { html: 'v1', builtAt: 0 };\nconst revalidate = 60;\nfunction visit(now) {\n  const served = page.html;\n  if (now - page.builtAt > revalidate) page = { html: 'v2', builtAt: now }; // background rebuild\n  return served;\n}\nconsole.log('t=30s:', visit(30));\nconsole.log('t=90s:', visit(90));\nconsole.log('t=95s:', visit(95));",
      out: "t=30s: v1\nt=90s: v1\nt=95s: v2",
      see: "The visitor at 90 s triggers the rebuild but still gets v1 instantly; the visitor at 95 s gets v2."
    }
  },
  staff: [
    "Once you're comfortable with the four modes, think per section rather than per page: a product page can have a static description, an ISR price list and a dynamic, personal 'recently viewed' strip streamed in.",
    "Use on-demand revalidation from your CMS or catalogue service so content is fresh within seconds of an edit, and keep time-based revalidation only as a safety net.",
    "Watch costs: SSR on a high-traffic page means a server render per request; moving it to ISR can cut server load dramatically.",
    "Audit for accidental dynamic rendering: a `cookies()` call in a shared layout or a personalised header can turn a whole static site dynamic."
  ],
  deeper: {
    titles: [
      "Mixing modes within one page",
      "On-demand revalidation from the CMS",
      "Cost of SSR on high-traffic pages",
      "Finding accidental dynamic rendering"
    ],
    next: ["app-router-rendering", "gssp-to-app-router", "hydration-mismatch-production"]
  },
  practice: {
    title: "Pick a mode for five pages",
    after: 1,
    points: [
      ["Blog post", "SSG (or ISR if it is edited often)."],
      ["Product page", "ISR with on-demand revalidation; live price via SSR or client fetch."],
      ["Order history", "SSR (personal, must be fresh)."]
    ]
  },
  senior: {
    layers: {
      title: "Choosing and verifying the mode",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Blank page before content", "CSR for public content", "SSG, ISR or SSR"],
        ["High server cost on a popular page", "SSR for content that is the same for everyone", "ISR"],
        ["Edits take an hour to appear", "Long time-based revalidation only", "On-demand revalidateTag"],
        ["Static site became dynamic", "cookies() or headers() in a shared layout", "Move personal parts into a smaller dynamic component"],
        ["One user's data shown to others", "Personal data rendered into a static page", "Personal data must be dynamic or client-side"]
      ],
      note: "Static by default, dynamic only where needed, and never personal data in a shared static page."
    },
    groups: [
      [
        "Two deciding questions",
        [
          ["Personal?", "If yes: SSR or client-side for that part."],
          ["How fresh?", "Never changes: SSG; sometimes: ISR; always: SSR."]
        ]
      ]
    ],
    measure: [
      "TTFB and LCP per route in field data.",
      "Server render count per minute for SSR routes."
    ],
    code: {
      lang: "js",
      src: "const page = { personal: false, freshness: 'minutes' };\nconst mode = page.personal ? 'SSR' : page.freshness === 'never' ? 'SSG' : page.freshness === 'minutes' ? 'ISR' : 'SSR';\nconsole.log('choose:', mode);",
      see: "`choose: ISR`. Public content that changes every few minutes."
    },
    add: "A strong answer explains where and when HTML is made in each mode, chooses by personalisation and freshness, maps the modes to App Router behaviour, uses on-demand revalidation, and checks the build output for accidental dynamic routes."
  },
  sources: [
    ["Next.js Docs: Incremental Static Regeneration", "https://nextjs.org/docs/app/guides/incremental-static-regeneration"],
    ["Next.js Docs: generateStaticParams", "https://nextjs.org/docs/app/api-reference/functions/generate-static-params"],
    ["web.dev: Rendering on the Web", "https://web.dev/articles/rendering-on-the-web"]
  ],
  code: `// SSG: app/blog/[slug]/page.js — built at build time
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));   // which pages to prebuild
}
export default async function Post({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return <article><h1>{post.title}</h1></article>;
}

// ISR: app/laptops/[id]/page.js — static, refreshed in the background
export const revalidate = 300;                     // at most 5 minutes old
export default async function Laptop({ params }) {
  const { id } = await params;
  const res = await fetch(\`\${API}/laptops/\${id}\`, { next: { tags: [\`laptop-\${id}\`] } });
  const laptop = await res.json();
  return <h1>{laptop.name}</h1>;
}
// elsewhere, when the laptop is edited: revalidateTag(\`laptop-\${id}\`)

// SSR: app/orders/page.js — personal, rendered on every request
import { cookies } from 'next/headers';
export default async function Orders() {
  const session = (await cookies()).get('session')?.value;  // makes it dynamic
  const orders = await getOrders(session);
  return <ul>{orders.map((o) => <li key={o.id}>{o.total}</li>)}</ul>;
}

// CSR: part of a private dashboard, data loaded in the browser
'use client';
import { useQuery } from '@tanstack/react-query';
export function SalesChart() {
  const { data, isLoading } = useQuery({ queryKey: ['sales'], queryFn: getSales });
  if (isLoading) return <p>Loading chart…</p>;
  return <Chart data={data} />;
}`,
  walk: [
    "The blog page uses `generateStaticParams`, so every post is built into HTML during `next build` (SSG).",
    "The laptop page sets `revalidate = 300` and tags its fetch, so it is static but refreshed at most every 5 minutes, or immediately with `revalidateTag` (ISR).",
    "The orders page reads `cookies()`, which makes Next.js render it fresh on every request with the user's own orders (SSR).",
    "`SalesChart` is a Client Component that loads data in the browser (CSR), acceptable inside a private dashboard."
  ],
  blocks: {
    main: ["jsx", "SSG, ISR, SSR and CSR in the App Router"],
    intro: "See stale-while-revalidate, the idea behind ISR, in a tiny model:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "ISR serves the old page while rebuilding",
        src: "let page = { html: 'v1', builtAt: 0 };\nconst revalidate = 60; // seconds\nfunction visit(now) {\n  const served = page.html;                                 // always instant\n  if (now - page.builtAt > revalidate) page = { html: 'v2', builtAt: now }; // background rebuild\n  return served;\n}\nconsole.log('t=30s:', visit(30));\nconsole.log('t=90s:', visit(90));\nconsole.log('t=95s:', visit(95));",
        out: "t=30s: v1\nt=90s: v1\nt=95s: v2",
        notes: [
          "Nobody waits for the rebuild; one visitor sees the old version once more."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "personal", label: "Depends on the user (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "fresh", label: "Freshness (0 = until deploy, 1 = minutes, 2 = live)", min: 0, max: 2, value: 1 },
      { id: "seo", label: "Needs SEO (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.personal && !v.seo) return "<b style='color:#60a5fa'>SSR or CSR.</b> Personal and private: render on request, or load in the browser for highly interactive screens.";
      if (v.personal) return "<b style='color:#60a5fa'>SSR.</b> Personal content must be rendered per request (or the personal part loaded separately).";
      return ["<b style='color:#4ade80'>SSG.</b> Build once, serve from a CDN.",
        "<b style='color:#4ade80'>ISR.</b> Static and fast, refreshed by time or on edit.",
        "<b style='color:#facc15'>SSR</b> for the live part, or a static page with the live value fetched separately."][v.fresh];
    }
  },
  exercises: [
    [
      "Pick the mode",
      "A product page is the same for everyone, gets heavy traffic, and its description changes a few times a week. Which mode?",
      "Public, changes sometimes.",
      "ISR with on-demand revalidation when the description is edited (plus a time-based safety net)."
    ],
    [
      "Why is my blog dynamic?",
      "`next build` shows the blog as dynamic. The root layout reads `cookies()` to show the user's name. What happened?",
      "What does cookies() do to a route?",
      "Reading cookies in the shared layout makes every route under it dynamic. Move the personal greeting into a small client or separately streamed component."
    ],
    [
      "CSR for SEO?",
      "A marketing landing page is built with CSR and ranks poorly. Why, and what would you change?",
      "What is in the first HTML?",
      "The initial HTML is nearly empty, so crawlers and users wait for JavaScript. Use SSG so the content is in the HTML from the CDN."
    ]
  ],
  myths: [
    ["SSR is always better than CSR.", "SSR costs server work on every request; static pages are faster and cheaper when content is not personal."],
    ["Static pages can never change without a redeploy.", "ISR refreshes them by time or on demand."],
    ["ISR makes visitors wait for the rebuild.", "The old page is served instantly while the rebuild happens in the background."],
    ["In the App Router you choose a mode with a setting.", "Next.js decides per route from what your code uses; settings like revalidate influence it."],
    ["One site uses one mode.", "Real sites mix them, and newer Next.js can mix them within a single page."]
  ],
  mistakes: [
    "Using CSR for public pages that need SEO.",
    "Using SSR for pages that are identical for everyone.",
    "Rendering personal data into a static or ISR page.",
    "Reading cookies in a shared layout by accident.",
    "Relying only on long time-based revalidation for edited content."
  ],
  say: "The four modes differ in where and when HTML is created. CSR sends a shell and the browser fetches data and builds the page, which is fine for private interactive dashboards but weak for first load and SEO. SSR builds fresh HTML on the server for every request, right for personal or live pages, at the cost of server work per request. SSG builds HTML once at build time and serves it from a CDN, the fastest and cheapest option for content that rarely changes. ISR is SSG plus background regeneration after a time limit or on demand, using stale-while-revalidate, which suits product pages and news. I choose by two questions: is it personal, and how fresh must it be? In the App Router Next.js picks per route: cached data means static, revalidate gives ISR, and cookies, headers, search params or no-store fetches make it dynamic. I confirm with the next build output and use revalidateTag for edits.",
  follow: [
    "Close with: static when you can, ISR when it changes, SSR when it is personal or live.",
    ["What is generateStaticParams for?", "Listing which dynamic segment values to prebuild at build time."],
    ["What happens to an ISR page that was never built?", "It is generated on the first request, then cached (depending on dynamicParams)."],
    ["How does streaming relate to SSR?", "Streaming sends SSR HTML in pieces, so fast parts appear before slow data is ready."],
    ["What is Partial Prerendering?", "A newer approach where a page has a static shell served instantly and dynamic holes streamed in, combining static and dynamic in one route."]
  ],
  check: [
    ["Where is the HTML created in SSG?", "At build time, once, then served as a static file."],
    ["What does ISR add to SSG?", "Background regeneration after a time limit or on demand, without rebuilding the whole site."]
  ],
  quiz: [
    ["Which mode suits a logged-in order history?", "SSR (personal and must be fresh)."],
    ["Which App Router code makes a route dynamic?", "cookies(), headers(), searchParams or fetch with cache: 'no-store'."],
    ["Which function triggers on-demand ISR refresh by label?", "revalidateTag."],
    ["Why is CSR weak for SEO?", "The initial HTML has little content until JavaScript runs."]
  ],
  keys: [
    "CSR: browser builds it. SSR: server per request. SSG: build time. ISR: static plus background refresh.",
    "Choose by personalisation and freshness.",
    "In the App Router, your code's use of dynamic functions and caching decides the mode.",
    "Check next build output and use on-demand revalidation for edits."
  ],
  moreKeys: [
    "Never render personal data into shared static pages.",
    "Sites mix modes; newer Next.js mixes them within a page."
  ],
  rule: "Static when you can, refreshed when it changes, per request when it is personal.",
  portal: {
    good: [
      "CSR builds in the browser, SSR per request on the server, SSG at build time, ISR static with background refresh (time or on demand).",
      "Choose by personalisation and freshness; App Router decides per route from cookies/headers/no-store vs cached data and revalidate."
    ],
    code: {
      lang: "jsx",
      tags: ["nextjs", "rendering", "isr"],
      src: "export const revalidate = 300; // ISR: static, refreshed at most every 5 minutes"
    }
  }
});
