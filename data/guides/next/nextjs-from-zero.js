registerGuide("nextjs-from-zero", {
  id: "nextjs-from-zero",
  track: "next",
  order: 1,
  level: "Easy",
  title: "Next.js from zero: what it adds to React, the App Router and its file conventions",
  replacesTitle: "How does the App Router organise a page?",
  concepts: ["nextjs", "app router", "routing", "react", "file conventions"],
  goal: "You will be able to explain what Next.js adds on top of React, how the App Router turns folders into web addresses, and what the special files (`page`, `layout`, `loading`, `error`, `not-found`, `route`) each do, so you can read any App Router project and know where to look.",
  expects: "This is a foundations question. The interviewer wants to hear that React is a library for building UI, while Next.js is a framework that adds routing, server rendering, data loading and build tooling, and that you can map a URL to the files that render it.",
  ask: [
    "What does Next.js give you that plain React does not?",
    "How does a folder structure become URLs in the App Router?",
    "What is the difference between `page.js` and `layout.js`?",
    "What do `loading.js`, `error.js` and `not-found.js` do?"
  ],
  words: [
    ["React", "A library for building user interfaces from components. On its own it does not decide routing, server rendering or how to build and deploy."],
    ["Framework", "A complete structure around a library: conventions, routing, build tools and a server. Next.js is a React framework."],
    ["App Router", "The routing system in the `app/` folder, introduced in Next.js 13. Folders define URL segments, and special file names define what renders."],
    ["Route segment", "One part of a URL, such as `laptops` in `/laptops/p1`. Each segment matches a folder."],
    ["page.js", "The file that makes a route publicly visitable and renders its main content. No `page.js`, no URL."],
    ["layout.js", "UI that wraps a segment and all pages below it, such as a header and sidebar. It stays mounted when navigating between child pages."],
    ["Dynamic segment", "A folder in square brackets, such as `[id]`, that matches any value. The value arrives in `params`."],
    ["loading.js", "An instant loading screen shown while a segment's content loads. Next.js wraps the page in Suspense for you."],
    ["error.js", "An error boundary for a segment. If something throws, it shows this instead of breaking the whole app. It must be a Client Component."],
    ["route.js", "A Route Handler: server code answering HTTP requests (GET, POST) at a URL, like a small API endpoint."],
    ["Route group", "A folder in parentheses, such as `(shop)`, used to organise files or share a layout without adding to the URL."],
    ["Server Component by default", "Everything in `app/` is a Server Component unless marked with \"use client\"."]
  ],
  like: [
    "A building with floors and rooms",
    "Each folder is a corridor, each `page.js` is a room you can enter, and each `layout.js` is the walls and ceiling shared by every room on that floor. `loading.js` is a 'please wait' sign on a door, and `error.js` is a fire door that closes off one room if something goes wrong.",
    [
      ["Folder", "A corridor that adds a step to the address."],
      ["page.js", "A room you can actually walk into (a real URL)."],
      ["layout.js", "Walls and ceiling shared by all rooms on the floor."],
      ["error.js", "A fire door that contains a problem to one area."]
    ]
  ],
  flow: [
    "1. Every folder under `app/` is a URL segment",
    "2. A `page.js` makes that segment visitable",
    "3. `layout.js` files wrap pages and nest from the root down",
    "4. `loading.js` and `error.js` add loading and error states per segment",
    "5. `route.js` answers API requests instead of rendering a page"
  ],
  who: ["framework around React", "folders = URLs", "page and layout", "loading and error", "route handlers"],
  read: "Next.js wraps React with routing, server rendering, data loading and build tooling. In the App Router, folders become URL segments, `page.js` makes a segment visitable, `layout.js` wraps everything below it, and `loading.js`, `error.js`, `not-found.js` and `route.js` add loading states, error handling, 404s and API endpoints.",
  explain: [
    "React by itself only builds components. To make a real website you also need routing (which component for which URL), a way to render on the server for speed and search engines, data loading, code splitting, image and font optimisation, and a build and deploy setup. Next.js is a framework that provides all of that with sensible defaults, so you write components and follow its conventions instead of wiring tools together yourself.",
    "The App Router uses the file system as the map of your site. Inside `app/`, each folder is one piece of the URL. `app/laptops/page.js` renders `/laptops`, and `app/laptops/[id]/page.js` renders `/laptops/anything`, with the value available as `params.id`. A folder without `page.js` adds to the path but is not visitable on its own, which lets you keep components and helpers next to routes. Folders in parentheses, like `(shop)`, group routes without changing the URL.",
    "Special file names add behaviour to a segment. `layout.js` wraps the page and every page below it, and it stays mounted while you move between those pages, so a sidebar does not reload. The root `app/layout.js` is required and contains the `<html>` and `<body>` tags. `loading.js` shows instantly while the page's data loads. `error.js` catches errors in that segment and offers a retry. `not-found.js` renders when you call `notFound()` or no route matches. `route.js` turns a folder into an API endpoint. All components are Server Components by default, so they can load data directly with `await`."
  ],
  steps: [
    [
      "Create the root layout and home page",
      "`app/layout.js` returns `<html><body>{children}</body></html>`, and `app/page.js` returns the home page content. These two files are the smallest working App Router app.",
      "Why: every page is rendered inside the root layout, so shared things like fonts and the header go there."
    ],
    [
      "Add routes with folders",
      "Create `app/laptops/page.js` for `/laptops`. Create `app/laptops/[id]/page.js` for product pages, and read the id with `const { id } = await params`.",
      "In recent Next.js versions `params` is a promise, so you await it."
    ],
    [
      "Add a layout for a section",
      "`app/laptops/layout.js` can render a filters sidebar around `{children}`. Every page under `/laptops` gets it, and it does not re-render when moving between products.",
      "Layouts nest: the root layout wraps the laptops layout, which wraps the page."
    ],
    [
      "Add loading and error states",
      "`app/laptops/[id]/loading.js` returns a skeleton shown instantly during navigation. `app/laptops/[id]/error.js` (with \"use client\") receives `error` and `reset` and shows a 'Try again' button.",
      "These work per segment, so a broken product page does not break the whole site."
    ],
    [
      "Handle missing items",
      "In the product page, if the product does not exist, call `notFound()` from `next/navigation`. Next.js renders the nearest `not-found.js` with a 404 status.",
      "This gives users a helpful page and search engines the right status code."
    ],
    [
      "Add an API endpoint when you need one",
      "`app/api/stock/route.js` exports `async function GET(request) { return Response.json({ inStock: true }); }`. It answers `GET /api/stock`.",
      "Use Route Handlers for webhooks and public APIs; for your own forms, Server Actions are usually simpler."
    ]
  ],
  detail: {
    gives: "A clear map from URL to files, so you can add pages, shared layouts, loading screens and error handling just by creating files in the right place.",
    not: "Next.js does not remove the need to understand React. Components, state and hooks work exactly as in React; Next.js adds structure around them."
  },
  tables: [
    {
      at: 2,
      title: "Folders to URLs",
      head: ["File", "URL"],
      rows: [
        ["`app/page.js`", "/"],
        ["`app/laptops/page.js`", "/laptops"],
        ["`app/laptops/[id]/page.js`", "/laptops/p1, /laptops/anything"],
        ["`app/(shop)/cart/page.js`", "/cart (the group adds nothing)"],
        ["`app/blog/[...slug]/page.js`", "/blog/a, /blog/a/b/c (catch-all)"],
        ["`app/api/stock/route.js`", "/api/stock (API, not a page)"]
      ],
      note: "A folder only becomes a URL when it contains `page.js` or `route.js`."
    },
    {
      at: 4,
      title: "Special files",
      head: ["File", "What it does"],
      rows: [
        ["layout.js", "Shared UI that wraps child pages and stays mounted"],
        ["page.js", "The unique content of a route; makes it visitable"],
        ["loading.js", "Instant loading UI (Suspense boundary)"],
        ["error.js", "Error boundary with a reset option (Client Component)"],
        ["not-found.js", "UI for notFound() and unmatched routes"],
        ["route.js", "HTTP handler (GET, POST, ...) instead of a page"]
      ],
      note: "Next.js nests them in a fixed order: layout, then error, then loading, then page."
    }
  ],
  more: {
    2: {
      how: "This tiny function shows how a URL is matched against folder names:",
      lang: "js",
      code: "function match(pattern, url) {\n  const p = pattern.split('/').filter(Boolean);\n  const u = url.split('/').filter(Boolean);\n  if (p.length !== u.length) return null;\n  const params = {};\n  for (let i = 0; i < p.length; i++) {\n    if (p[i].startsWith('[')) params[p[i].slice(1, -1)] = u[i];\n    else if (p[i] !== u[i]) return null;\n  }\n  return params;\n}\nconsole.log(match('/laptops/[id]', '/laptops/p1'));\nconsole.log(match('/laptops/[id]', '/phones/p1'));",
      out: "{ id: 'p1' }\nnull",
      see: "The `[id]` folder captures whatever is in that position of the URL; fixed folder names must match exactly."
    }
  },
  staff: [
    "Once you're comfortable with the conventions, use route groups to give different parts of the app different root layouts, for example a marketing site and a logged-in dashboard in one project.",
    "Co-locate components, tests and helpers next to the routes that use them. Only `page.js` and `route.js` become public, so other files in the folder are safe.",
    "Think about where layouts sit: anything in a layout renders on every page below it, so keep data loading in layouts light to avoid slowing down every route.",
    "Know the Pages Router still exists. Many companies run both side by side during migration, so be able to read `pages/` with `getServerSideProps` as well."
  ],
  deeper: {
    titles: [
      "Route groups with separate root layouts",
      "Co-locating files next to routes",
      "Keeping layouts light",
      "Reading the older Pages Router"
    ],
    next: ["rendering-modes", "app-router-rendering", "server-vs-client-components"]
  },
  practice: {
    title: "Map URLs to files",
    after: 2,
    points: [
      ["/laptops/p1", "`app/laptops/[id]/page.js`, inside `app/laptops/layout.js` and `app/layout.js`."],
      ["Loading screen for it", "`app/laptops/[id]/loading.js`."],
      ["/api/stock", "`app/api/stock/route.js`."]
    ]
  },
  senior: {
    layers: {
      title: "Beginner App Router mistakes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Folder exists but URL is 404", "No page.js in it", "Add page.js"],
        ["Sidebar reloads on every navigation", "Rendered inside page.js", "Move it into layout.js"],
        ["error.js does not work", "Missing \"use client\"", "Error boundaries must be Client Components"],
        ["params.id is undefined", "Not awaiting params in newer versions", "`const { id } = await params`"],
        ["Missing product shows a crash", "No notFound() call", "Call notFound() and add not-found.js"]
      ],
      note: "Most App Router confusion is about which file a piece of UI belongs in."
    },
    groups: [
      [
        "What Next.js adds",
        [
          ["Rendering", "Server rendering, static generation, streaming."],
          ["Tooling", "Routing, bundling, image and font optimisation, middleware-style proxy, deployment output."]
        ]
      ]
    ],
    measure: [
      "Check `next build` output: each route is listed as static or dynamic with its JavaScript size."
    ],
    code: {
      lang: "js",
      src: "const files = ['app/layout.js', 'app/laptops/layout.js', 'app/laptops/[id]/page.js'];\nconsole.log('render order:', files.map((f) => f.split('/').slice(-1)[0]).join(' > '));",
      see: "`render order: layout.js > layout.js > page.js`. Layouts wrap from the root down to the page."
    },
    add: "A strong answer explains what Next.js adds to React, maps folders to URLs including dynamic segments and groups, and knows each special file's job and where to put shared UI, loading states and error handling."
  },
  sources: [
    ["Next.js Docs: Project Structure", "https://nextjs.org/docs/app/getting-started/project-structure"],
    ["Next.js Docs: Layouts and Pages", "https://nextjs.org/docs/app/getting-started/layouts-and-pages"],
    ["Next.js Docs: Error Handling", "https://nextjs.org/docs/app/getting-started/error-handling"]
  ],
  code: `// app/layout.js — required root layout
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>My Shop</header>
        {children}
      </body>
    </html>
  );
}

// app/laptops/layout.js — wraps every page under /laptops
export default function LaptopsLayout({ children }) {
  return (
    <div className="with-sidebar">
      <aside>Filters</aside>
      <section>{children}</section>
    </div>
  );
}

// app/laptops/[id]/page.js — /laptops/p1, /laptops/p2, ...
import { notFound } from 'next/navigation';

export default async function LaptopPage({ params }) {
  const { id } = await params;          // the [id] part of the URL
  const laptop = await getLaptop(id);    // Server Component: load data directly
  if (!laptop) notFound();               // renders not-found.js with a 404
  return <h1>{laptop.name}</h1>;
}

// app/laptops/[id]/loading.js — shown instantly while the page loads
export default function Loading() {
  return <p>Loading laptop…</p>;
}

// app/laptops/[id]/error.js — catches errors in this segment
'use client';
export default function Error({ error, reset }) {
  return (
    <div>
      <p>Something went wrong.</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}

// app/api/stock/route.js — an API endpoint, not a page
export async function GET() {
  return Response.json({ inStock: true });
}`,
  walk: [
    "The root layout contains `<html>` and `<body>` and wraps every page in the app.",
    "The laptops layout adds a sidebar to every page under `/laptops`, and stays mounted while you move between products.",
    "The `[id]` page reads the id from `params`, loads the laptop on the server, and calls `notFound()` if it does not exist.",
    "`loading.js` appears instantly during navigation while the page's data loads.",
    "`error.js` is a Client Component that shows a message and a Try again button if anything in this segment throws.",
    "`route.js` answers `GET /api/stock` with JSON instead of rendering a page."
  ],
  blocks: {
    main: ["jsx", "A small App Router app: layouts, a dynamic page, loading, error and an API route"],
    intro: "See how a dynamic folder captures part of the URL:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Matching a URL to app/laptops/[id]",
        src: "function match(pattern, url) {\n  const p = pattern.split('/').filter(Boolean);\n  const u = url.split('/').filter(Boolean);\n  if (p.length !== u.length) return null;\n  const params = {};\n  for (let i = 0; i < p.length; i++) {\n    if (p[i].startsWith('[')) params[p[i].slice(1, -1)] = u[i]; // dynamic folder\n    else if (p[i] !== u[i]) return null;                        // fixed folder must match\n  }\n  return params;\n}\nconsole.log(match('/laptops/[id]', '/laptops/p1'));\nconsole.log(match('/laptops/[id]', '/phones/p1'));",
        out: "{ id: 'p1' }\nnull",
        notes: [
          "Next.js does this for you and passes the result to your page as `params`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "url", label: "URL (0 = /, 1 = /laptops, 2 = /laptops/p1, 3 = /cart, 4 = /api/stock)", min: 0, max: 4, value: 2 }
    ],
    run: v => [
      "<code>app/page.js</code> inside <code>app/layout.js</code>.",
      "<code>app/laptops/page.js</code> inside <code>app/laptops/layout.js</code> and <code>app/layout.js</code>.",
      "<code>app/laptops/[id]/page.js</code> with <code>params.id = 'p1'</code>, inside both layouts; <code>loading.js</code> shows while it loads.",
      "<code>app/(shop)/cart/page.js</code>: the <code>(shop)</code> group does not appear in the URL.",
      "<code>app/api/stock/route.js</code>: returns JSON from its <code>GET</code> function, no page."
    ][v.url]
  },
  exercises: [
    [
      "Which file?",
      "You want a header on every page and a filter sidebar only on pages under /laptops. Where do they go?",
      "Layouts nest.",
      "Header in `app/layout.js`; sidebar in `app/laptops/layout.js`."
    ],
    [
      "Why is it a 404?",
      "You created `app/about/AboutContent.jsx` but visiting /about gives a 404. Why?",
      "Which file makes a route visitable?",
      "There is no `app/about/page.js`. Only page.js (or route.js) makes a URL; other files are private."
    ],
    [
      "Group without changing URLs",
      "You want `/cart` and `/checkout` to share a layout without adding a segment to their URLs. How?",
      "Parentheses.",
      "Put them in `app/(shop)/cart` and `app/(shop)/checkout` with `app/(shop)/layout.js`."
    ]
  ],
  myths: [
    ["Next.js is a different language from React.", "It is a framework around React; your components are ordinary React."],
    ["Every file in app/ becomes a page.", "Only page.js and route.js create URLs; other files are private."],
    ["Layouts re-render on every navigation.", "Layouts stay mounted while moving between child pages."],
    ["error.js can be a Server Component.", "Error boundaries must be Client Components."],
    ["You need API routes to load data for pages.", "Server Components can load data directly."]
  ],
  mistakes: [
    "Putting shared navigation inside page.js instead of layout.js.",
    "Forgetting \"use client\" in error.js.",
    "Forgetting the root layout's html and body tags.",
    "Creating API routes just to fetch data for your own pages.",
    "Not handling missing items with notFound()."
  ],
  say: "React is a library for building components; Next.js is a framework around it that adds routing, server rendering, data loading, code splitting, image and font optimisation and build and deploy tooling. In the App Router, the app folder is the map of the site: each folder is a URL segment, square brackets like [id] make a dynamic segment whose value arrives in params, and parentheses make route groups that do not change the URL. A page.js makes a segment visitable; layout.js wraps it and everything below and stays mounted during navigation; the root layout holds html and body. loading.js gives an instant loading state, error.js is a client-side error boundary with a reset, not-found.js handles notFound() and unmatched URLs, and route.js turns a folder into an HTTP endpoint. Everything is a Server Component by default, so pages can load data directly with await.",
  follow: [
    "Close with: folders define URLs, special files define behaviour.",
    ["What is template.js?", "Like a layout, but it re-mounts on every navigation, useful for enter animations or resetting state."],
    ["What is a catch-all segment?", "`[...slug]` matches one or more segments; `[[...slug]]` also matches zero."],
    ["How do you link between pages?", "With the `Link` component from `next/link`, which does client-side navigation and prefetching."],
    ["What is global-error.js?", "An error boundary for the root layout itself, which must render its own html and body."]
  ],
  check: [
    ["Which file makes a folder visitable as a URL?", "page.js (or route.js for an API endpoint)."],
    ["What does layout.js do?", "Wraps a segment and all pages below it, and stays mounted when navigating between them."]
  ],
  quiz: [
    ["Which URL does `app/(shop)/cart/page.js` serve?", "/cart."],
    ["How do you read [id] in a page?", "`const { id } = await params`."],
    ["Why must error.js be a Client Component?", "Error boundaries rely on client-side React features (state and reset)."],
    ["What do you call to show a 404 for a missing product?", "`notFound()` from next/navigation."]
  ],
  keys: [
    "Next.js adds routing, server rendering, data loading and tooling to React.",
    "Folders are URL segments; page.js makes them visitable.",
    "layout.js wraps and persists; loading.js, error.js and not-found.js handle states.",
    "route.js creates API endpoints; components are Server Components by default."
  ],
  moreKeys: [
    "[id] for dynamic segments, (group) for organisation without URL changes.",
    "Use notFound() for missing data."
  ],
  rule: "Folders make the address; special files decide what happens there.",
  portal: {
    good: [
      "Next.js adds routing, SSR, data loading and build tooling to React; in app/, folders are URL segments and page.js makes them visitable.",
      "layout wraps and persists, loading/error/not-found handle states, route.js is an API endpoint; [id] dynamic, (group) organises."
    ],
    code: {
      lang: "jsx",
      tags: ["nextjs", "app router", "routing"],
      src: "// app/laptops/[id]/page.js\nexport default async function Page({ params }) {\n  const { id } = await params;\n  return <h1>Laptop {id}</h1>;\n}"
    }
  }
});
