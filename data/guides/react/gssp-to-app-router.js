registerGuide("gssp-to-app-router", {
  id: "gssp-to-app-router",
  track: "react",
  order: 35,
  level: "Hard",
  title: "Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes",
  concepts: ["react", "nextjs", "data-fetching", "caching", "migration"],
  goal: "You will be able to move a Pages Router page that uses `getServerSideProps` to the App Router, explaining in plain words where the data loading goes, how to keep requests running in parallel instead of one after another, how to choose how fresh each piece of data must be, and how to stop a cache expiring and flooding your backend.",
  expects: "The interviewer wants to know you understand that the App Router changes how data loading works, not just where the code lives. Talk through three risks with simple examples: waterfalls (requests waiting on each other), stale data (prices cached for too long), and stampedes (thousands of requests rebuilding the same cache at once).",
  ask: [
    "Where does the code from `getServerSideProps` go in the App Router?",
    "How can moving data loading into components create a waterfall, and how do you avoid it?",
    "How do you make sure prices are never stale, while product descriptions can be cached?",
    "What is a cache stampede, and how do you prevent one?"
  ],
  words: [
    ["getServerSideProps", "A Pages Router function that ran on the server for every request, loaded all the page's data, and passed it to the page as props."],
    ["App Router", "The newer Next.js router in the `app/` folder. Components are Server Components by default and can load their own data with `await`."],
    ["Async Server Component", "A component written as `async function Page()` that can `await` data directly, with no separate data function."],
    ["Waterfall", "Requests that run one after another because each waits for the previous one, so the total time is the sum of them all."],
    ["Promise.all", "Starts several async tasks at once and waits for all of them, so the total time is roughly the slowest one."],
    ["Streaming with Suspense", "Sending the fast parts of the page first and slower parts later, each wrapped in `<Suspense fallback={...}>`."],
    ["Request memoisation", "Within one request, identical `fetch` GET calls (same URL and options) run once and share the result. For database calls, `React.cache()` does the same."],
    ["revalidate", "How long a cached result is reused before being refreshed, for example `fetch(url, { next: { revalidate: 60 } })`."],
    ["no-store", "`fetch(url, { cache: 'no-store' })`: never cache this, always ask the source. Right for live prices."],
    ["revalidateTag", "Throws away cached results labelled with a tag, for example when a price changes, so the next request gets fresh data."],
    ["Cache stampede", "When a popular cached item expires and many requests all try to rebuild it at the same moment, overloading the backend."],
    ["Stale-while-revalidate", "Serve the old cached copy immediately, and rebuild a fresh one in the background, once. This prevents stampedes."]
  ],
  like: [
    "Cooking a three-course meal",
    "If you cook the soup, then start the main course, then start the dessert, dinner takes ages. Start everything at once and it is ready when the slowest dish is. Some ingredients must be bought fresh every day; others can sit in the cupboard.",
    [
      ["Waterfall", "Cooking one dish at a time, so the total is soup plus main plus dessert."],
      ["Promise.all", "Putting all three on the hob together."],
      ["no-store for prices", "Buying fish fresh every morning."],
      ["revalidate for descriptions", "Restocking the pasta cupboard once a week."],
      ["Stampede", "Everyone in the building running to the same shop the moment it opens."]
    ]
  ],
  flow: [
    "List every data source the old `getServerSideProps` loaded, and how fresh each must be",
    "Move loading into async Server Components, starting independent requests together",
    "Set freshness per request: `no-store` for prices, `revalidate` plus tags for the rest",
    "Stream slow, less important parts with Suspense",
    "Protect popular cached data from stampedes with stale-while-revalidate and request coalescing"
  ],
  who: ["parallel not serial", "freshness per data", "Suspense streaming", "tags for updates", "no stampedes"],
  read: "Load data in async Server Components, start independent requests together, decide freshness for each request (prices `no-store`, descriptions cached with tags), stream slow parts with Suspense, and serve stale-while-revalidate so an expiring cache never floods the backend.",
  explain: [
    "In the Pages Router, `getServerSideProps` was simple: one function ran on every request, loaded everything, and handed it to the page. In the App Router there is no such function. Instead, any Server Component can be `async` and `await` its own data. That is more flexible, because each component loads what it needs, but it also makes it easy to create a waterfall by accident. If the page awaits the product, then renders a component that awaits the price, which renders another that awaits reviews, those three requests run one after another.",
    "The second change is caching. `getServerSideProps` never cached anything: every request got fresh data. In the App Router you choose freshness for each request. In Next.js 15, `fetch` is not cached unless you ask, but in Next.js 14 it was cached by default, and many teams migrating on 14 suddenly served old prices. So be explicit: live prices and stock get `cache: 'no-store'`, product descriptions can be cached with `revalidate` and a tag, and when the catalogue changes you call `revalidateTag` to refresh exactly what changed.",
    "The third risk only appears once you cache. Imagine the product page for a new phone is cached for 60 seconds and gets 2,000 requests a second. When the cache expires, all of those requests might try to rebuild it at the same moment and hit your product API together. That is a stampede. Next.js's built-in revalidation already uses stale-while-revalidate: it keeps serving the old version and rebuilds once in the background. For your own caches (Redis, in-memory), copy that idea: coalesce identical requests so only one goes to the origin, and add a little random jitter to expiry times so items do not all expire together."
  ],
  steps: [
    [
      "Inventory the old data loading",
      "Write down every call in `getServerSideProps`: product, price, stock, reviews, user. For each, note how fresh it must be (live, a minute, a day) and whether it depends on another call.",
      "This list decides parallelism (what can start together) and caching (what can be stored)."
    ],
    [
      "Start independent requests together",
      "In the page, kick off all independent requests before awaiting any: `const [product, reviews] = await Promise.all([getProduct(id), getReviews(id)])`. Or start a promise early and pass it to a child that awaits it inside Suspense.",
      "Why: in the App Router, an `await` inside a parent blocks its children from even starting. Parallel requests cut the total time to roughly the slowest one."
    ],
    [
      "Set freshness for each request",
      "Prices and stock: `fetch(url, { cache: 'no-store' })`. Descriptions and images: `fetch(url, { next: { revalidate: 3600, tags: ['product-' + id] } })`. For database calls, wrap them in `unstable_cache` or the newer `'use cache'` directive with similar options, depending on your Next.js version.",
      "Write the freshness rule next to each call so reviewers can see it. Never rely on the version's default."
    ],
    [
      "Stream the slow, less important parts",
      "Wrap reviews and recommendations in `<Suspense fallback={<ReviewsSkeleton />}>`. The title, price and Add to Cart button render immediately, and slower sections arrive when ready. Add a `loading.js` for the whole route.",
      "This keeps LCP fast even when one backend is slow."
    ],
    [
      "Refresh caches when data changes, not on a timer only",
      "When the catalogue service updates a product, call a route handler or Server Action that runs `revalidateTag('product-' + id, 'max')`. Then cached descriptions are replaced straight away instead of waiting for the timer.",
      "Time-based revalidation is a safety net; tag-based revalidation is what keeps data correct."
    ],
    [
      "Prevent stampedes",
      "Prefer stale-while-revalidate (Next.js revalidation already works this way). In your own data layer, coalesce concurrent identical requests into one promise (single flight), add random jitter to expiry times, and use `React.cache()` so one render does not call the same function twice.",
      "Load test the hottest page by expiring its cache under traffic and watching the origin request rate."
    ]
  ],
  detail: {
    gives: "A product page that renders as fast as the slowest important request, always shows live prices, caches everything else safely, and protects the backend when caches expire.",
    not: "Moving to the App Router does not make pages faster by itself. A careless migration can be slower than the old `getServerSideProps` page."
  },
  tables: [
    {
      at: 3,
      title: "Choosing freshness for each piece of data",
      head: ["Data", "How fresh?", "App Router setting"],
      rows: [
        ["Price, stock", "Live", "`cache: 'no-store'`"],
        ["Product description, images", "Can be an hour old, must update on edit", "`revalidate: 3600` plus `tags`, and `revalidateTag` on change"],
        ["Navigation menu", "Daily", "`revalidate: 86400`"],
        ["Logged-in user's cart", "Per user, live", "Read cookies; never in a shared cache"]
      ],
      note: "Next.js 14 cached `fetch` by default and Next.js 15 does not. Writing the option explicitly makes the code correct on both."
    },
    {
      at: 2,
      title: "Waterfall versus parallel",
      head: ["Pattern", "Time with 300, 200 and 400 ms calls"],
      rows: [
        ["await product, then await price, then await reviews", "900 ms"],
        ["Promise.all([product, price, reviews])", "400 ms"],
        ["Promise.all for product and price, reviews streamed in Suspense", "300 ms to first useful content"]
      ],
      note: "The streamed version shows useful content even sooner, because it does not wait for reviews at all."
    }
  ],
  more: {
    6: {
      how: "See how coalescing turns 100 simultaneous requests into one origin call. This is a simplified, synchronous model:",
      lang: "js",
      code: "let originHits = 0;\nconst inFlight = new Map();\nfunction getPrice(sku) {\n  if (!inFlight.has(sku)) { originHits++; inFlight.set(sku, { sku, price: 999 }); }\n  return inFlight.get(sku);\n}\nfor (let i = 0; i < 100; i++) getPrice('LAPTOP-1');\nconsole.log('requests: 100, origin hits:', originHits);",
      out: "requests: 100, origin hits: 1",
      see: "In real code the Map holds the in-flight promise and is cleared when it settles, so the next expiry starts a new single call."
    }
  },
  staff: [
    "Once you're comfortable with the mechanics, migrate route by route. The Pages Router and App Router can run side by side, so move the highest-traffic page first behind a flag, compare LCP and origin load, then continue.",
    "Make freshness a reviewed decision: a small data-access layer where every function declares its cache policy (`live`, `minutes`, `tagged`), so no component calls the backend with an implicit default.",
    "Watch out for personalisation. Anything that reads cookies or headers makes the route dynamic, and anything per user must never go into a shared cache, or one customer could see another's data.",
    "Plan for the stampede with numbers: requests per second on the hottest page, origin capacity, and what happens when the cache is cleared during a sale. Rehearse it with a load test before launch."
  ],
  deeper: {
    titles: [
      "Route-by-route migration with Pages and App Router side by side",
      "A data-access layer where every call declares its cache policy",
      "Personalised data and shared caches",
      "Rehearsing a cache stampede with a load test"
    ],
    next: ["lcp-38s-nextjs-pdp", "zustand-cross-user-ssr-leak", "fix-fetch-race"]
  },
  practice: {
    title: "Migration checklist for one page",
    after: 1,
    points: [
      ["Parallel", "No `await` that blocks an independent request."],
      ["Freshness", "Every fetch has an explicit cache option."],
      ["Stampede", "The hottest data uses stale-while-revalidate or single flight."]
    ]
  },
  senior: {
    layers: {
      title: "Migration risks and fixes",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Page slower than before", "Sequential awaits through nested components", "Promise.all, start promises early, Suspense"],
        ["Old prices shown", "Implicit cache default (Next.js 14) or long revalidate", "`no-store` for prices, explicit options everywhere"],
        ["Description edits take an hour to appear", "Time-based revalidation only", "Tags plus `revalidateTag` on update"],
        ["Backend overloaded every minute", "Many requests rebuild an expired cache", "Stale-while-revalidate, single flight, jitter"],
        ["Same call twice per render", "Two components ask for the same data", "Request memoisation or `React.cache()`"]
      ],
      note: "Old getServerSideProps code was slow but simple. The App Router is faster only if you make these three decisions explicitly."
    },
    groups: [
      [
        "Dynamic or static?",
        [
          ["Reads cookies or headers", "The route renders per request, like getServerSideProps did."],
          ["Only cached fetches", "The route can be prerendered and served from cache."]
        ]
      ]
    ],
    measure: [
      "Server response time and LCP for the migrated route compared with the old page.",
      "Origin requests per second when the hottest cache entry expires."
    ],
    code: {
      lang: "js",
      src: "const t = { product: 300, price: 200, reviews: 400 };\nconsole.log('sequential:', t.product + t.price + t.reviews, 'ms');\nconsole.log('parallel:', Math.max(t.product, t.price, t.reviews), 'ms');",
      see: "`sequential: 900 ms` and `parallel: 400 ms`. The cost of one accidental waterfall."
    },
    add: "A senior answer migrates route by route, starts independent requests together, makes freshness explicit for each call, refreshes with tags, streams slow sections, and protects the origin with stale-while-revalidate and request coalescing, proven by load tests."
  },
  sources: [
    ["Next.js Docs: Migrating from Pages to App Router", "https://nextjs.org/docs/app/guides/migrating/app-router-migration"],
    ["Next.js Docs: Fetching Data (parallel and sequential)", "https://nextjs.org/docs/app/getting-started/fetching-data"],
    ["Next.js Docs: Caching and Revalidating", "https://nextjs.org/docs/app/getting-started/caching-and-revalidating"]
  ],
  code: `// BEFORE: pages/laptops/[id].jsx
// export async function getServerSideProps({ params }) {
//   const product = await getProduct(params.id);
//   const price = await getPrice(params.id);     // waits for product first
//   const reviews = await getReviews(params.id); // waits for price first
//   return { props: { product, price, reviews } };
// }

// AFTER: app/laptops/[id]/page.jsx
import { Suspense } from 'react';
import { revalidateTag } from 'next/cache';

async function getProduct(id) {
  // Description can be cached for an hour, and refreshed on edit via the tag
  const res = await fetch(\`\${API}/products/\${id}\`, {
    next: { revalidate: 3600, tags: [\`product-\${id}\`] },
  });
  return res.json();
}

async function getPrice(id) {
  // Prices must always be live
  const res = await fetch(\`\${API}/prices/\${id}\`, { cache: 'no-store' });
  return res.json();
}

export default async function LaptopPage({ params }) {
  const { id } = await params;
  // Start both at once: total time is the slower of the two, not the sum
  const [product, price] = await Promise.all([getProduct(id), getPrice(id)]);

  return (
    <main>
      <h1>{product.title}</h1>
      <p>{price.formatted}</p>
      {/* Reviews are slow and less important: stream them in later */}
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews id={id} />
      </Suspense>
    </main>
  );
}

async function Reviews({ id }) {
  const res = await fetch(\`\${API}/reviews/\${id}\`, { next: { revalidate: 300 } });
  const reviews = await res.json();
  return <ul>{reviews.map((r) => <li key={r.id}>{r.text}</li>)}</ul>;
}

// app/api/catalog-updated/route.js — called by the catalogue service on edits
export async function POST(req) {
  const { id } = await req.json();
  revalidateTag(\`product-\${id}\`, 'max'); // refresh the cached description in the background
  return Response.json({ ok: true });
}`,
  walk: [
    "The old version awaited product, then price, then reviews, so the times added up.",
    "`getProduct` caches the description for an hour with a tag, so an edit can refresh it immediately through `revalidateTag`.",
    "`getPrice` uses `cache: 'no-store'`, so prices are always live no matter which Next.js version you are on.",
    "`Promise.all` starts product and price together, so the page waits only for the slower one.",
    "`Reviews` is wrapped in Suspense, so the title, price and buttons appear first and reviews stream in afterwards.",
    "The route handler lets the catalogue service tell Next.js exactly which product changed."
  ],
  blocks: {
    main: ["jsx", "getServerSideProps migrated with parallel loading, explicit freshness and streaming"],
    intro: "Two small models to run: the waterfall cost, and request coalescing.",
    blocks: [
      "main",
      {
        lang: "js",
        title: "The cost of one waterfall",
        src: "const timings = { product: 300, price: 200, reviews: 400 };\n// One await after another: times add up\nconst sequential = timings.product + timings.price + timings.reviews;\n// Started together: you wait for the slowest only\nconst parallel = Math.max(timings.product, timings.price, timings.reviews);\nconsole.log('one await after another:', sequential, 'ms');\nconsole.log('Promise.all:', parallel, 'ms');",
        out: "one await after another: 900 ms\nPromise.all: 400 ms",
        notes: [
          "Streaming reviews in Suspense makes the useful part of the page appear after only 300 ms."
        ]
      },
      {
        lang: "js",
        title: "100 requests, one origin call",
        src: "let originHits = 0;\nconst inFlight = new Map();\n// Single flight: identical requests share one call to the origin\nfunction getPrice(sku) {\n  if (!inFlight.has(sku)) { originHits++; inFlight.set(sku, { sku, price: 999 }); }\n  return inFlight.get(sku);\n}\nfor (let i = 0; i < 100; i++) getPrice('LAPTOP-1');\nconsole.log('requests: 100, origin hits:', originHits);",
        out: "requests: 100, origin hits: 1",
        notes: [
          "Real code stores the promise and deletes it when it settles, so a later expiry triggers exactly one new call."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "parallel", label: "Load product and price together (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "stream", label: "Stream reviews with Suspense (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "swr", label: "Stale-while-revalidate on expiry (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const core = v.parallel ? 300 : 500;
      const total = v.stream ? core : (v.parallel ? 400 : 900);
      const origin = v.swr ? 1 : 2000;
      const good = total <= 300 && v.swr;
      return `<b style='color:${good ? '#4ade80' : '#f87171'}'>Useful content after about ${total} ms.</b><br>` +
        `When the cache expires during a 2,000 requests/s spike: <b>${origin} origin request${origin === 1 ? '' : 's'}</b>.`;
    }
  },
  exercises: [
    [
      "Find the waterfall",
      "`Page` awaits `getProduct`, then renders `<Price id={id} />`, which awaits `getPrice`. Both only need the id. Why is this slow, and what is the fix?",
      "Does Price start before Page finishes awaiting?",
      "No. The child cannot render until the parent's await finishes, so the calls run one after another. Start both in Page with Promise.all, or start the price promise in Page and pass it down to a child inside Suspense."
    ],
    [
      "Stale prices after migration",
      "After moving to the App Router on Next.js 14, customers see yesterday's prices. Why?",
      "What was the fetch default in version 14?",
      "In Next.js 14, `fetch` was cached by default. Add `cache: 'no-store'` to price requests, and make cache options explicit everywhere."
    ],
    [
      "Stop the stampede",
      "Every 60 seconds the product API spikes to 2,000 requests. What is happening, and what do you change?",
      "What happens at the moment a popular entry expires?",
      "All requests miss at once and rebuild the same entry. Serve stale while one request refreshes in the background, coalesce identical requests, and add jitter to expiry times."
    ]
  ],
  myths: [
    ["The App Router is automatically faster than getServerSideProps.", "Only if requests run in parallel and caching is set deliberately. A careless migration can be slower."],
    ["fetch in the App Router is always cached.", "It depends on the version: cached by default in Next.js 14, not cached by default in Next.js 15. Be explicit."],
    ["Child Server Components start loading at the same time as their parent.", "A child cannot start until its parent's await finishes, which creates waterfalls."],
    ["A short revalidate time fixes stale data.", "It reduces staleness but increases origin load. Use tags to refresh on change, and no-store for truly live data."],
    ["Stampedes only happen to huge sites.", "Any popular page with a cache expiry can do it, for example a product during a sale."]
  ],
  mistakes: [
    "Awaiting independent requests one after another.",
    "Relying on Next.js's default fetch caching instead of explicit options.",
    "Caching per-user data in a shared cache.",
    "Using only time-based revalidation for data that changes on edits.",
    "Letting every request rebuild an expired cache entry."
  ],
  say: "getServerSideProps loaded everything per request with no caching. In the App Router, async Server Components load their own data, which is flexible but easily creates waterfalls, because a child cannot start until its parent's await finishes. So I list every data source and how fresh it must be, start independent requests together with Promise.all or by passing promises down, and stream slow sections like reviews with Suspense. I make freshness explicit for every call, because Next.js 14 cached fetch by default and 15 does not: prices and stock are no-store, descriptions use revalidate with tags, and the catalogue service calls revalidateTag on edits. For popular cached pages I prevent stampedes with stale-while-revalidate, single-flight coalescing and jittered expiry. I migrate route by route and compare LCP and origin load before moving on.",
  follow: [
    "A good one-line summary: parallel by default, explicit freshness per call, and one rebuild at a time.",
    ["How does request memoisation help?", "Identical fetch GET calls in one render pass run once, so two components asking for the same product do not double the requests."],
    ["What is React.cache() for?", "Deduplicating your own async functions, such as database queries, within one server request."],
    ["What makes an App Router route dynamic?", "Reading cookies or headers, using no-store fetches, or setting `dynamic = 'force-dynamic'`."],
    ["Why add jitter to cache expiry?", "So many items cached at the same time do not all expire at the same time and hit the origin together."]
  ],
  check: [
    ["Where does getServerSideProps logic go in the App Router?", "Into async Server Components (usually the page) that await their data directly."],
    ["Which fetch option keeps prices always live?", "`cache: 'no-store'`."]
  ],
  quiz: [
    ["What causes a waterfall in nested Server Components?", "A child cannot start loading until its parent's await finishes, so requests run one after another."],
    ["Which function refreshes cached data with a given label?", "`revalidateTag`."],
    ["What is a cache stampede?", "Many requests rebuilding the same expired cache entry at the same time and overloading the origin."],
    ["Name one way to prevent a stampede.", "Stale-while-revalidate, single-flight request coalescing, or jittered expiry times."]
  ],
  keys: [
    "Start independent requests together; stream slow parts with Suspense.",
    "Make cache options explicit on every call: no-store for prices, revalidate plus tags for the rest.",
    "Refresh with revalidateTag when data changes.",
    "Prevent stampedes with stale-while-revalidate, coalescing and jitter."
  ],
  moreKeys: [
    "Never put per-user data in a shared cache.",
    "Migrate route by route and compare LCP and origin load."
  ],
  rule: "Parallel by default, explicit freshness, one rebuild at a time.",
  portal: {
    good: [
      "Move loading into async Server Components; avoid waterfalls with Promise.all and Suspense streaming.",
      "Explicit freshness per call (no-store prices, tagged revalidation), revalidateTag on edits, and stale-while-revalidate plus coalescing against stampedes."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "nextjs", "caching"],
      src: "const [product, price] = await Promise.all([\n  getProduct(id),          // revalidate + tags\n  getPrice(id),            // cache: 'no-store'\n]);"
    }
  }
});
