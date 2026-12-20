registerGuide("design-csr-ssr-ssg-isr", {
  id: "design-csr-ssr-ssg-isr",
  track: "design",
  order: 2,
  level: "Easy",
  title: "CSR, SSR, SSG and ISR: what each one is and when to pick it",
  concepts: ["architecture", "rendering", "seo", "performance"],
  goal: "You will be able to choose CSR, SSR, SSG, or ISR for any real product page — comparing where and when HTML is built, TTFB, LCP, SEO, CDN caching, server cost, and hybrid per-route mixing. The running example is a retail storefront at `store.example` with docs, 250k product pages, checkout, and an admin panel.",
  verified: "2026-12-20",
  expects: "This is a system-design trade-off filter. A weak answer assumes 'SSR is always best' or tries to force one mode across an entire site. A strong candidate picks the cheapest mode meeting freshness and SEO needs per route, catches SSG build-time explosion on huge catalogs, protects personalized SSR with `private, no-store`, and keeps live authoritative price checks at checkout.",
  ask: [
    "Compare **CSR, SSR, SSG, and ISR** in one clean table (when HTML is built, freshness, TTFB, SEO).",
    "When is plain **CSR** actually the *best* choice?",
    "Why is **SSG** impractical for a 500,000-product e-commerce catalog — and how does **ISR** fix it?",
    "What is **hydration**, and what risk does SSR add around it?"
  ],
  words: [
    ["**CSR** (Client-Side Rendering)", "Server sends an almost empty `<div id='root'></div>` + JS bundle; browser downloads JS, fetches data, and renders HTML on the client."],
    ["**SSR** (Server-Side Rendering)", "Server renders full HTML **fresh on every HTTP request**, then browser **hydrates** JS handlers on top."],
    ["**SSG** (Static Site Generation)", "HTML is pre-built **once at build time** (`next build`) and served instantaneously from CDN edge (`Cache-Control`)."],
    ["**ISR** (Incremental Static Regeneration)", "Static HTML served from CDN **plus** background regeneration **after a TTL or on-demand `revalidateTag`** — scales to millions of pages."],
    ["Hydration", "React attaching event listeners & internal state onto already-painted SSR/SSG HTML (note: mismatch causes warnings/re-render)."],
    ["**TTFB** (Time To First Byte)", "Fastest on **SSG/ISR** (edge CDN), slower on **SSR** (server computes HTML per request — improved via Streaming)."],
    ["Stale-while-revalidate", "ISR's secret sauce: serves cached HTML in `15 ms` immediately while rebuilding updated HTML quietly in the background."],
    ["On-demand revalidation", "Triggering `revalidatePath` / `revalidateTag` via webhook the instant a CMS editor publishes or a price changes."],
    ["Streaming SSR", "Flushing the page shell & hero HTML immediately while slow sections (reviews/recommendations) stream in inside `<Suspense>`."],
    ["Per-route / hybrid rendering", "Using **SSG** for `/about`, **ISR** for `/products/[slug]`, **SSR** for `/checkout`, and **CSR** for `/admin` inside **one app**."],
    ["Personalized cache leak risk", "Never cache **SSR personalized HTML** (user cart/email) at a public CDN — use `Cache-Control: private, no-store`."],
    ["Build-time explosion", "Pre-generating 500,000 SSG pages takes hours per deploy — ISR builds only hot/requested pages lazily."],
    ["SEO (Search Engine Optimization)", "Making page content readable and fast to index for search engines and social link previews."],
    ["LCP (Largest Contentful Paint)", "Core Web Vital measuring when the main above-the-fold hero content finishes rendering (Good: `≤ 2.5 s`)."]
  ],
  like: [
    "Four ways to run a restaurant kitchen",
    "One table metaphor makes CSR/SSR/SSG/ISR unforgettable.",
    [
      ["**CSR** (meal-kit box)", "Hands you raw ingredients (**JS**) to cook at home — kitchen cost is near zero, **slow first bite**."],
      ["**SSG** (pre-baked bread)", "Baked once at 5 AM (**build time**) and handed out in **1 second** — impossible to customize per customer."],
      ["**ISR** (fresh batch every 10 min)", "Hands out the warm shelf loaf instantly while quietly baking a fresh replacement behind the scenes."],
      ["**SSR** (made-to-order dish)", "Always fresh & tailored to your allergies (**personalized**), takes slightly longer per order (**TTFB**)."]
    ]
  ],
  flow: [
    "Public SEO + rarely changes (docs, marketing)? -> **SSG** (CDN fastest)",
    "Public SEO + huge catalog / CMS updates? -> **ISR** (time or **`revalidateTag`**)",
    "Personalized / must-be-live per request (cart, prices)? -> **SSR (+ Streaming)**",
    "Private app behind login (admin, IDE, analytics)? -> **CSR** (simple & cheap)",
    "Modern apps **mix all 4 per route**."
  ],
  who: ["CSR = login app", "SSG = build once", "ISR = CDN + refresh", "SSR = per request", "mix per route"],
  read: "Pick the **simplest cheapest mode that satisfies SEO + freshness**: **SSG** (static) → **ISR** (big/CMS) → **SSR** (live/personal) → **CSR** (private interactive apps) — **never force one mode onto every route**.",
  explain: [
    "All four rendering modes answer one question: **WHEN and WHERE is the HTML created?** With **CSR** (classic Vite SPA), the server ships a tiny empty HTML shell and the browser downloads JS, fetches JSON, and renders everything — slow first paint and weaker SEO, yet **super simple, cheap to host, and great for logged-in apps** (Figma, Slack, Admin dashboards).",
    "**SSG** generates every HTML page once at **build time** (`next build`) and serves it straight from CDN edge in **`< 30 ms`** — unbeatable speed and reliability for docs, blogs, and landing pages, **but** fails when you have 500,000 products (hours-long builds) or live inventory. **ISR** solves both: serve cached static HTML instantly from CDN, regenerating in the background on a timer **or on-demand via CMS webhook (`revalidateTag`)**.",
    "**SSR** builds fresh HTML **on every single HTTP request** — essential for personalized SEO or strictly real-time prices/auth, at the cost of higher server CPU and slower **TTFB** (mitigated by **Streaming `<Suspense>`**). Remember: **never publicly CDN-cache personalized SSR HTML**, and combine modes **per route** inside one modern app."
  ],
  steps: [
    [
      "Ask 3 routing questions first",
      "1. Does it need **SEO / fast social link previews**? 2. How **fresh** must data be (hours, minutes, per-second)? 3. Is the page **identical for everyone** or **personalized per user**?",
      "The answers usually decide the rendering mode for you, so you don't have to argue from taste."
    ],
    [
      "Pick **SSG** for small, public, rarely changing content",
      "Docs, marketing pages, legal terms, blog posts — build once, push to CDN, near-zero server cost and unbeatable TTFB/LCP.",
      "The work is done once, before anyone visits, so each visit is only a file download."
    ],
    [
      "Pick **ISR** for huge catalogs & CMS-driven pages",
      "Don't build 500,000 pages at deploy time. Generate top pages (or lazily on first visit), serve from CDN instantaneously, and refresh via **`revalidate` TTL or on-demand webhook (`revalidateTag`)**.",
      "You get the speed of static pages without rebuilding the whole site for every small change."
    ],
    [
      "Pick **SSR (+ Streaming)** for live/personalized HTML",
      "Live prices, inventory, A/B-tested landing pages, or logged-in initial views needing fast first paint. Wrap slow secondary data in **`<Suspense>`** so the hero flushes first.",
      "The content must be right at the moment of the request, and people should still see something quickly."
    ],
    [
      "Pick **CSR** for private, highly interactive tools",
      "Admin panels, internal CRMs, editors, calculators behind login — SEO doesn't matter, static CDN hosting is dirt cheap, and zero SSR hydration complexity.",
      "Nobody finds these pages through search, so server rendering would add cost without a benefit."
    ],
    [
      "Guard SSR hydration & CDN cache headers",
      "On **SSR** personalized pages, send **`Cache-Control: private, no-store`** so CDNs never leak User A's HTML to User B. Keep client/server initial output deterministic (no `Date.now()` / `Math.random()` in render).",
      "A mistake here can show one person's data to another, which is far worse than a slow page."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Choosing SSG, ISR, SSR or CSR",
      boxes: {
        q: ["Same for all users?", 0, 1],
        ssg: ["SSG (build once)", 1, 0],
        isr: ["ISR (revalidate)", 1, 1],
        ssr: ["SSR (per request)", 1, 2],
        csr: ["CSR (private app)", 2, 2]
      },
      arrows: [["q", "ssg"], ["q", "isr"], ["q", "ssr"], ["ssr", "csr"]],
      frames: [
        {
          caption: "Start with two questions: is the content public/SEO-critical, and how often does it change?",
          on: ["q"],
          hide: ["ssg", "isr", "ssr", "csr"]
        },
        {
          caption: "Small, rarely changing public pages (docs, landing pages): **SSG** serves pure HTML from the CDN.",
          on: ["q", "ssg"],
          hide: ["isr", "ssr", "csr"]
        },
        {
          caption: "Huge catalogs or frequently edited public pages: **ISR** caches static HTML and refreshes stale keys in the background.",
          on: ["q", "isr"],
          hide: ["ssg", "ssr", "csr"]
        },
        {
          caption: "Personalized or strictly live public pages: **SSR + Streaming** flushes fast chrome first and streams slow panels.",
          on: ["q", "ssr"],
          hide: ["ssg", "isr", "csr"]
        },
        {
          caption: "Authenticated internal dashboards that need no SEO: **CSR** keeps server load near zero and feels snappy after boot.",
          on: ["ssr", "csr"],
          hide: ["ssg", "isr"]
        }
      ]
    },
    gives: "Exact framework-agnostic decision tree matching every route to its fastest, cheapest, safest rendering strategy.",
    not: "SSR does **not** automatically make a page *faster* than CSR — slow backend DB queries can make SSR TTFB terrible while a giant hydrated bundle still lags INP."
  },
  tables: [
    {
      at: 1,
      title: "CSR vs SSR vs SSG vs ISR at a glance",
      head: ["Mode", "HTML built", "TTFB / Speed", "Data freshness", "SEO", "Best for"],
      rows: [
        ["**CSR**", "In browser (JS)", "Fast empty shell, **slow LCP**", "Always live", "Weaker", "Admin, dashboards, SaaS behind login"],
        ["**SSG**", "**At build time**", "**Fastest (CDN edge)**", "Stale until rebuild", "**Best**", "Docs, blogs, marketing pages"],
        ["**ISR**", "Build + **bg regen**", "**Fast (CDN edge)**", "TTL / webhook fresh", "**Best**", "100k+ product catalogs, news, CMS"],
        ["**SSR**", "**Every request**", "Slower (server CPU)", "**Always live**", "**Best**", "Personalized, live price/stock, auth"]
      ],
      note: "Modern frameworks (Next.js, Remix, Astro, Nuxt) let you **mix all 4 per route** — never treat it as an all-or-nothing choice."
    }
  ],
  more: {
    3: {
      how: "Compare deploy build time for 500,000 product pages (at 50 ms per page across 10 workers):",
      lang: "js",
      code: "const pages = 500_000, msPerPage = 50, workers = 10;\nconst ssgMinutes = (pages * msPerPage) / workers / 60_000;\nconsole.log(`Full SSG build: ${ssgMinutes.toFixed(1)} min! | ISR build top 1,000: ${((1000 * msPerPage) / workers / 60_000).toFixed(2)} min`);",
      out: "Full SSG build: 41.7 min! | ISR build top 1,000: 0.08 min",
      see: "Building 500k pages upfront takes **42 minutes per deploy** — ISR pre-builds only the hot 1,000 in **5 seconds**."
    }
  },
  staff: [
    "**Trade-off: double-data cost in SSR hydration.** On `store.example`, rendering HTML and also serializing initial props inside `<script>` doubles payload size when oversized objects leak through — pass only fields the client needs or use Server Components.",
    "**Failure mode: stale prices on ISR product pages.** Serve descriptions and images via ISR, trigger `revalidateTag` on CMS changes, and always validate authoritative live price and inventory server-side during checkout.",
    "**Hybrid Islands and RSC:** keeping static chrome zero-JS cuts hydration cost on top of SSG, ISR, or SSR.",
    "**Security boundary:** never publicly CDN-cache personalized SSR responses carrying cookies or auth — enforce `Cache-Control: private, no-store`."
  ],
  deeper: {
    titles: [
      "Preventing double-payload bloat during SSR hydration",
      "Combining ISR descriptions with live dynamic pricing on PDPs",
      "Why SSG fails on 500k-page e-commerce catalogs",
      "Mixing SSG, ISR, SSR and CSR inside one Next.js app"
    ],
    next: ["rendering-modes", "critical-rendering-path", "http-caching-etag"]
  },
  practice: {
    title: "Quick route picker (4 examples)",
    after: 1,
    points: [
      ["`/pricing` & `/docs`", "**SSG** (rarely changes, public, instant CDN)."],
      ["`/products/[slug]` (100k SKUs)", "**ISR** (on-demand `revalidateTag` + live stock slot)."],
      ["`/checkout` & `/admin`", "**SSR** (`private, no-store`) for checkout; **CSR** for internal `/admin`."]
    ]
  },
  senior: {
    layers: {
      title: "Choosing per-route rendering strategy",
      head: ["Route needs", "Recommended mode"],
      rows: [
        ["Public, rarely changes", "**SSG** (fastest, cheapest, CDN)"],
        ["Public, huge scale / CMS edits", "**ISR** (TTL or webhook `revalidateTag`)"],
        ["Public SEO, strictly live / personalized", "**SSR + Streaming `<Suspense>`** (`private, no-store` if auth)"],
        ["Logged-in interactive app (no SEO)", "**CSR** (zero SSR server cost/hydration traps)"]
      ],
      note: "Always pair **ISR** with **live authoritative server checks** for payments, prices, and inventory."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["SSR doesn't make apps magically faster", "Unoptimized SSR shifts work to every request (raising **TTFB**) AND still pays full JS hydration on the client."]
        ]
      ]
    ],
    measure: [
      "**Track per route:** TTFB, LCP, HTML size, CDN cache hit ratio (SSG/ISR should hit `> 95%`), and server CPU cost."
    ],
    code: {
      lang: "text",
      src: "/docs           -> SSG (CDN forever, rebuild on git push)\n/products/:slug -> ISR (s-maxage + revalidateTag on CMS update)\n/checkout       -> SSR (Cache-Control: private, no-store)\n/admin          -> CSR (static shell behind auth)",
      see: "Hybrid per-route strategy inside one single platform."
    },
    add: "Senior engineers **mix all 4 modes per route**, highlight **build-time explosion (`42 min` SSG vs `5s` ISR)**, protect **personalized SSR with `private, no-store`**, catch **hydration double-payload bloat**, and keep **live authoritative checks** on prices/inventory."
  },
  sources: [
    ["web.dev: Rendering on the Web", "https://web.dev/articles/rendering-on-the-web"],
    ["Next.js Docs: Incremental Static Regeneration (ISR)", "https://nextjs.org/docs/app/guides/incremental-static-regeneration"],
    ["Next.js Docs: Server & Client Components", "https://nextjs.org/docs/app/getting-started/server-and-client-components"]
  ],
  code: `// Hybrid rendering map for a real e-commerce app (pick per route!)
export const ROUTE_STRATEGY = {
  '/about':          { mode: 'SSG', cache: 'public, max-age=31536000, immutable' },
  '/docs/[slug]':    { mode: 'SSG', cache: 'public, s-maxage=86400' },
  '/products/[id]':  { mode: 'ISR', cache: 'public, s-maxage=300, stale-while-revalidate=3600' },
  '/search':         { mode: 'SSR', cache: 'public, s-maxage=60' }, // public URL query
  '/checkout':       { mode: 'SSR', cache: 'private, no-store' },   // NEVER CDN-cache PII!
  '/admin':          { mode: 'CSR', cache: 'private, no-store' },   // no SEO needed
};`,
  walk: [
    "`/about` and `/docs` pre-build once (**SSG**) and fly straight off edge CDNs.",
    "`/products/[id]` uses **ISR** with `stale-while-revalidate` (plus webhook `revalidateTag` on CMS edits) so 500k products never stall deploy builds.",
    "`/checkout` uses **SSR** with **`private, no-store`** so personalized PII/cart HTML is never shared at the CDN edge.",
    "`/admin` uses plain **CSR** — zero SEO requirement, zero SSR server cost, zero hydration mismatch risk."
  ],
  blocks: {
    main: ["javascript", "Per-route hybrid rendering strategy table"],
    intro: "Compare the exact trade-off on **stale data vs server cost** across all 4 modes:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "One-line mental summary",
        src: "SSG: Build once  -> fastest, cheapest, can go stale until deploy\nISR: Build lazy  -> CDN speed + background refresh (TTL / webhook)\nSSR: Every req   -> always fresh & personal, costs server CPU + TTFB\nCSR: In browser  -> cheapest infra, simple SPA, slower LCP / weaker SEO",
        notes: [
          "Always ask **SEO + freshness + personalization + scale** before picking."
        ]
      }
    ]
  },
  demo: {
    read: "Before flipping the route flags for `store.example`, predict which rendering mode gives the fastest safe TTFB for a public 250k-product catalog vs logged-in checkout.",
    controls: [
      { id: "seo", label: "Needs SEO / link previews? (1=yes, 0=login-only)", min: 0, max: 1, value: 1 },
      { id: "personal", label: "Personalized per user? (1=yes, 0=same for all)", min: 0, max: 1, value: 0 },
      { id: "huge", label: "Huge catalog / frequent CMS edits? (1=yes, 0=small static)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.seo) return "Recommended: <b>CSR</b> (cheap static hosting, great interactivity, zero SSR hydration overhead).";
      if (v.personal) return "Recommended: <b>SSR (+ Streaming)</b> with <code>Cache-Control: private, no-store</code>.";
      if (v.huge) return "Recommended: <b>ISR</b> (fast CDN edge + lazy/on-demand <code>revalidateTag</code> refresh).";
      return "Recommended: <b>SSG</b> (fastest TTFB, cheapest hosting, 100% CDN cached).";
    }
  },
  exercises: [
    [
      "Pick the mode for 4 real routes",
      "Choose CSR / SSR / SSG / ISR for: (a) Privacy Policy, (b) 250,000-SKU catalog page, (c) Internal HR tool behind SSO, (d) Logged-in Account Billing.",
      "SEO, scale, freshness, auth.",
      "(a) **SSG**, (b) **ISR** (+ live stock slot), (c) **CSR**, (d) **SSR** (`private, no-store`) or **CSR**."
    ],
    [
      "Why can SSR be *slower* than SSG?",
      "Explain why a poorly tuned SSR page can have worse **TTFB** than a static CDN page.",
      "Where is the HTML produced?",
      "SSR runs Node rendering + DB queries **on every single request** (instead of serving pre-built HTML straight off a nearby CDN edge in ~20 ms)."
    ],
    [
      "Prevent a stale-price checkout bug on an ISR PDP",
      "A product page uses `ISR (revalidate: 3600)`. Marketing drops the price by 50% at 2:05 PM. What protects customers from wrong checkout charges?",
      "Read-only display vs transaction authority.",
      "Trigger **on-demand `revalidateTag`** on price update, **AND** always fetch/validate the **authoritative live price on the server** inside Add-to-Cart / Checkout."
    ]
  ],
  myths: [
    ["SSR is always faster than CSR or SSG.", "**SSG/ISR** beat SSR on TTFB because HTML sits pre-built at the CDN edge."],
    ["You must pick **one** rendering mode for your entire app.", "Modern frameworks mix **SSG, ISR, SSR, and CSR per route** seamlessly."],
    ["ISR serves stale data forever until someone clicks refresh twice.", "Time-based ISR rebuilds after TTL; **on-demand `revalidateTag`** updates within seconds of a CMS edit."],
    ["CSR is obsolete in 2026.", "Still the simplest, cheapest choice for **private interactive apps** behind login (dashboards, IDEs, admin tools)."],
    ["SSR automatically means you need zero JS on the client.", "Classic SSR still downloads & **hydrates** the JS bundle (only **RSC / Islands** avoid shipping JS for static parts)."]
  ],
  mistakes: [
    "Using **SSG** for 500,000 pages (40+ min deploy builds).",
    "Putting `s-maxage` CDN caching on **personalized SSR** routes (P0 data leak).",
    "Passing huge unused JSON props into SSR hydration state (doubles HTML size).",
    "Using SSR for a simple internal admin SPA that needs zero SEO."
  ],
  say: "On `store.example`, I pick rendering per route by when HTML is built. Docs use SSG (built once, fastest CDN TTFB). The 250k product catalog uses ISR — static CDN speed with lazy builds and `revalidateTag` webhooks, avoiding 40-minute SSG deploys. Checkout uses SSR with streaming and `Cache-Control: private, no-store` so CDNs never leak user HTML. The private admin panel uses plain CSR — zero SEO need, cheap hosting, and no hydration complexity.",
  follow: [
    "With modern React Server Components and Islands architectures, we also minimize the double-payload cost of SSR hydration by keeping static markup server-only so it never ships duplicate JS or JSON to the browser.",
    ["Why does **ISR** beat pure **SSG** for a 250k-product catalog?", "Pre-building all 250k pages makes deploys take 20–40 minutes; ISR generates pages lazily on demand or for hot SKUs only, refreshing via TTL or webhooks."],
    ["What is the #1 security trap with **SSR + CDN**?", "Caching personalized SSR HTML (`s-maxage`) leaks User A's page to User B — always send `Cache-Control: private, no-store` on authenticated routes."],
    ["How does **Streaming SSR** improve slow SSR TTFB?", "Flushes the fast layout/hero shell immediately while slow sections (reviews, recommendations) stream later inside `<Suspense>`."],
    ["When is **CSR** still the right choice?", "Logged-in, highly interactive internal apps or editors where SEO and link previews aren't needed."]
  ],
  check: [
    ["Why does choosing pure SSG fail for `store.example`'s 250,000 product pages, and how does ISR fix it?", "Pre-building all 250k pages turns every deploy into a 20–40 minute build; ISR builds lazily on demand and refreshes via TTL or `revalidateTag` webhooks."],
    ["What breaks if you put `Cache-Control: public, s-maxage=300` on `store.example/checkout`?", "A shared CDN caches User A's personalized cart or PII HTML and serves it straight to User B; always use `private, no-store`."]
  ],
  quiz: [
    ["Why can SSR actually have worse TTFB than SSG on `store.example`?", "SSR executes server rendering and database queries on every single request instead of returning pre-built HTML from a nearby CDN edge."],
    ["How do you prevent a stale-price checkout bug when product pages use ISR with a 1-hour TTL?", "Trigger on-demand `revalidateTag` when prices change and always fetch/validate the authoritative live price server-side inside checkout."],
    ["When should you choose plain CSR over SSR for a route on `store.example`?", "For private, authenticated tools like `/admin` that need no SEO or link previews — CSR keeps hosting cheap and avoids hydration complexity."],
    ["What goes wrong if an SSR page serializes oversized unused database records into its hydration script?", "HTML payload size balloons (sometimes doubling transfer cost) and slows parsing and hydration on phones."]
  ],
  keys: [
    "**SSG** = build once (docs); **ISR** = CDN + lazy/webhook refresh (huge catalogs).",
    "**SSR** = per request (live/personal + **Streaming**); **CSR** = browser (private apps).",
    "**Mix all 4 per route** — never force one mode across an entire site.",
    "Personalized SSR **MUST** send **`private, no-store`**; always validate live price at checkout."
  ],
  moreKeys: [
    "Keep SSR hydration payloads lean to avoid doubling HTML size.",
    "RSC / Islands cut hydration JS on top of SSG/ISR/SSR."
  ],
  rule: "Build as early as freshness allows, keep personal HTML off shared CDNs, and pick the mode per route.",
  portal: {
    good: [
      "SSG (docs), ISR (huge catalogs + `revalidateTag`), SSR+Streaming (live/personal), CSR (login apps).",
      "Mix per route. Protect personalized SSR with `Cache-Control: private, no-store`."
    ],
    code: {
      lang: "text",
      tags: ["architecture", "rendering", "seo"],
      src: "/docs -> SSG | /products/:id -> ISR | /checkout -> SSR (private, no-store) | /admin -> CSR"
    }
  }
});
