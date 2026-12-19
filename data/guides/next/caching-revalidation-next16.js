registerGuide("caching-revalidation-next16", {
  id: "caching-revalidation-next16",
  track: "next",
  order: 7,
  level: "Hard",
  title: "Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate",
  replacesTitle: "How does caching work in Next.js 16?",
  concepts: ["nextjs", "caching", "revalidation", "use cache", "cache components", "performance"],
  goal: "You will be able to explain the different caches in a Next.js app in plain words (per-request memoisation, the server data cache, prerendered routes and the browser's router cache), how Next.js 16's `'use cache'` model makes caching explicit, how long things are kept with `cacheLife`, and how to invalidate them with tags when data changes.",
  expects: "Caching is the part of Next.js people find most confusing, so a clear structure stands out. Say what each cache stores, where it lives and how long, then explain that recent versions moved from 'cached unless you opt out' to 'dynamic unless you opt in', and show tag-based invalidation for a real change such as a price update.",
  ask: [
    "Which caches exist in a Next.js app, and where does each one live?",
    "What changed about caching defaults in Next.js 15 and 16?",
    "How do `'use cache'`, `cacheLife` and `cacheTag` work together?",
    "A product's price changes in the admin panel. How do you make every page show the new price?"
  ],
  words: [
    ["Cache", "A store of saved results, so the same work is not repeated. Every cache needs an answer to: for how long, and how do we clear it?"],
    ["Request memoisation", "Within one server render, identical requests (same fetch URL and options, or the same `React.cache()` function and arguments) run only once."],
    ["Server data cache", "Saved results of data requests or cached functions on the server, reused across many requests and users."],
    ["Prerendered route", "HTML and RSC payload produced ahead of time for a static route (or a static shell), served without rendering again."],
    ["Router cache", "The browser-side memory of pages already visited, used for instant back and forward navigation."],
    ["'use cache'", "A Next.js 16 directive (with Cache Components enabled) that marks a function, component or file as cacheable. Its result is stored and reused."],
    ["cacheLife", "Sets how long a cached result stays fresh and when it expires, using profiles like `'minutes'`, `'hours'`, `'days'` or custom values."],
    ["cacheTag", "Labels a cached result, such as `'product-42'`, so you can invalidate exactly that later."],
    ["revalidateTag", "Marks everything with a tag as stale so it is refreshed. In Next.js 16 you pass a cacheLife profile as the second argument, giving stale-while-revalidate behaviour."],
    ["updateTag", "A Next.js 16 function for Server Actions that expires a tag immediately, so the user who made a change sees it straight away (read-your-own-writes)."],
    ["revalidatePath", "Refreshes cached data for a specific path rather than a tag."],
    ["Stale-while-revalidate", "Serving the old cached value while a fresh one is computed in the background."]
  ],
  like: [
    "Notes on a kitchen whiteboard",
    "A busy kitchen writes prepared answers on a whiteboard: 'soup of the day: tomato, valid until 3 pm'. Cooks read the board instead of asking the chef every time. Each note has a label, so when the chef changes the soup, they wipe every note labelled 'soup'.",
    [
      ["'use cache'", "Deciding a question's answer can be written on the board."],
      ["cacheLife", "The 'valid until' time on each note."],
      ["cacheTag", "The label on the note, such as 'soup'."],
      ["revalidateTag / updateTag", "Wiping every note with that label, either soon or immediately."]
    ]
  ],
  flow: [
    "1. Per request: identical calls are memoised automatically",
    "2. Across requests: cache shared data explicitly with 'use cache' (or fetch cache options in older setups)",
    "3. Choose freshness with cacheLife and label results with cacheTag",
    "4. When data changes: updateTag in the action (instant for the editor) or revalidateTag (background refresh)",
    "5. In the browser: the router cache handles visited pages; refresh() or revalidation updates them"
  ],
  who: ["four caches", "dynamic by default", "'use cache'", "cacheLife and cacheTag", "tag invalidation"],
  read: "Next.js has per-request memoisation, a server cache for shared data, prerendered routes and a browser router cache. In Next.js 16 with Cache Components, data is dynamic unless you mark it with `'use cache'`, set its lifetime with `cacheLife`, label it with `cacheTag`, and invalidate it with `updateTag` or `revalidateTag` when the data changes.",
  explain: [
    "It helps to list the caches separately. First, request memoisation: during one server render, if two components ask for the same product with the same fetch call or the same `React.cache()` function, it runs once. It lasts only for that request. Second, a server cache for data and computed results that many requests can share, such as a product's details. Third, prerendered output: static routes (or static shells) are rendered ahead of time and served as-is. Fourth, in the browser, the router cache remembers pages you visited so going back is instant.",
    "The defaults have changed over versions, which is why people get confused. In Next.js 14, `fetch` results were cached by default, and teams were surprised by stale data. Next.js 15 flipped that: fetch and GET Route Handlers are not cached unless you opt in. Next.js 16 goes further with Cache Components (enabled with `cacheComponents: true`): everything is dynamic by default, and you mark what can be cached with the `'use cache'` directive on a function, component or file. Inside a cached function you call `cacheLife('hours')` to choose how long it stays fresh and `cacheTag('product-42')` to label it.",
    "Invalidation is how cached data stays correct. When a product's price changes, the code that saves it should invalidate the product's tag. In a Server Action, `updateTag('product-42')` expires it immediately, so the admin who saved sees the new price at once. From elsewhere, such as a webhook from the pricing system, `revalidateTag('product-42', 'max')` marks it stale and refreshes it in the background while visitors briefly see the old value. Time-based expiry through `cacheLife` is a safety net. And truly live, per-user data, such as the cart, simply should not be cached in a shared cache."
  ],
  steps: [
    [
      "List the data and decide freshness",
      "For each data source write how fresh it must be and whether it is shared or per user: product details (shared, hours, invalidate on edit), price (shared, seconds or on change), cart (per user, live).",
      "Caching decisions come from the data, not from the framework's defaults."
    ],
    [
      "Rely on request memoisation for duplicates",
      "If `generateMetadata`, the page and a component all need the product, call the same function. Wrap non-fetch functions in `React.cache()` so they run once per request.",
      "This removes duplicate work within a request without any risk of stale data."
    ],
    [
      "Cache shared data explicitly",
      "With Cache Components enabled, write `async function getProduct(id) { 'use cache'; cacheLife('hours'); cacheTag('product-' + id); return db.product.find(id); }`. Arguments become part of the cache key, so each id is cached separately.",
      "On older setups the equivalent is `fetch(url, { next: { revalidate: 3600, tags: ['product-' + id] } })` or `unstable_cache`."
    ],
    [
      "Keep per-user and live data out of shared caches",
      "Do not cache functions that read `cookies()` or return user-specific data in a shared cache. Leave them dynamic, inside Suspense, so the rest of the page can still be part of the static shell.",
      "Caching personal data in a shared cache can show one customer another customer's data."
    ],
    [
      "Invalidate with tags when data changes",
      "In the Server Action that saves a price: `updateTag('product-' + id)` so the editor sees it immediately. In a webhook from another system: `revalidateTag('product-' + id, 'max')` for a background refresh. Use `revalidatePath` when a whole page must be refreshed.",
      "Tag names are a contract: define them in one helper so savers and readers use the same strings."
    ],
    [
      "Verify behaviour",
      "Check `next build` output for which routes are static or have a static shell, test an edit end-to-end (save, then load the page in another browser), and watch server logs for cache misses after deploys.",
      "Write a test for 'edit, then see the new value', because caching bugs are silent until users complain."
    ]
  ],
  detail: {
    gives: "Fast pages that reuse shared work, stay correct after edits, and never mix up users' private data.",
    not: "Caching is not a fix for slow code everywhere. Every cache adds a staleness question; cache what is shared and expensive, and keep the rest dynamic."
  },
  tables: [
    {
      at: 1,
      title: "The caches in a Next.js app",
      head: ["Cache", "Lives", "Lasts", "Cleared by"],
      rows: [
        ["Request memoisation", "Server, one render", "One request", "Automatically after the request"],
        ["Server data cache ('use cache', fetch cache)", "Server, shared", "Per cacheLife or revalidate", "updateTag, revalidateTag, revalidatePath, expiry"],
        ["Prerendered routes / static shell", "Server or CDN", "Until revalidated or redeployed", "Revalidation of its data, redeploy"],
        ["Router cache", "Browser memory", "Session, with staleness rules", "Navigation refresh, router.refresh(), server-side revalidation"]
      ],
      note: "Most stale-data bugs come from not knowing which of these is holding the old value."
    },
    {
      at: 5,
      title: "Which invalidation to use",
      head: ["Situation", "Use", "Effect"],
      rows: [
        ["Editor saves in a Server Action and must see it now", "updateTag(tag)", "Expires immediately"],
        ["Webhook from another system", "revalidateTag(tag, 'max')", "Stale-while-revalidate refresh"],
        ["Whole page must refresh", "revalidatePath(path)", "Refreshes data for that path"],
        ["Content may be a bit old anyway", "cacheLife('hours')", "Expires on a schedule"]
      ],
      note: "Prefer tags over paths: one product appears on many pages, but has one tag."
    }
  ],
  more: {
    5: {
      how: "Model tag-based invalidation: one tag clears the product everywhere it is cached:",
      lang: "js",
      code: "const cache = new Map();\nconst tags = new Map();\nfunction cached(key, tag, compute) {\n  if (!cache.has(key)) { cache.set(key, compute()); tags.set(key, tag); }\n  return cache.get(key);\n}\nfunction invalidate(tag) {\n  for (const [key, t] of tags) if (t === tag) { cache.delete(key); tags.delete(key); }\n}\nlet price = 999;\nconsole.log('page:', cached('pdp:42', 'product-42', () => price));\nconsole.log('listing:', cached('list:42', 'product-42', () => price));\nprice = 899;\ninvalidate('product-42');\nconsole.log('page after edit:', cached('pdp:42', 'product-42', () => price));\nconsole.log('listing after edit:', cached('list:42', 'product-42', () => price));",
      out: "page: 999\nlisting: 999\npage after edit: 899\nlisting after edit: 899",
      see: "Both the product page and the listing entry shared the tag, so one invalidation refreshed both."
    }
  },
  staff: [
    "Once you're comfortable with the model, centralise tag names in one module (`tags.product(id)`, `tags.category(slug)`) so the code that writes data and the code that reads it can never disagree.",
    "Design invalidation with the systems that own the data: the catalogue or pricing service should call a revalidation endpoint on change, rather than the website guessing with short timers.",
    "Plan migrations to Cache Components route by route. Because the default flips to dynamic, audit each route's data calls and add 'use cache' only where data is shared, or performance will drop.",
    "Observe your caches: log hits, misses and invalidations, and alert when a deploy suddenly causes many misses on hot routes (a common cause of origin overload)."
  ],
  deeper: {
    titles: [
      "Central tag name helpers",
      "Invalidation driven by the owning service",
      "Migrating to Cache Components route by route",
      "Observing cache hits, misses and invalidations"
    ],
    next: ["gssp-to-app-router", "app-router-rendering", "zustand-cross-user-ssr-leak"]
  },
  practice: {
    title: "Trace a stale price",
    after: 5,
    points: [
      ["Server", "Is the price cached with 'use cache' or a fetch cache? With which tag?"],
      ["Invalidation", "Does saving the price call updateTag or revalidateTag with that tag?"],
      ["Browser", "Is the old page from the router cache? Navigate fresh or refresh."]
    ]
  },
  senior: {
    layers: {
      title: "Caching problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Old price after an edit", "No invalidation, only long expiry", "updateTag or revalidateTag on save"],
        ["Editor sees old value right after saving", "Background revalidation instead of immediate", "updateTag inside the Server Action"],
        ["One user sees another's data", "Per-user data in a shared cache", "Keep it dynamic; never 'use cache' on cookie-based data"],
        ["Pages slower after upgrading", "Default flipped to dynamic", "Add 'use cache' to shared, expensive data"],
        ["Same query runs three times per request", "No memoisation for non-fetch calls", "React.cache()"]
      ],
      note: "Always ask: which cache holds the old value, and what clears it?"
    },
    groups: [
      [
        "Version differences to mention",
        [
          ["Next.js 14", "fetch cached by default."],
          ["Next.js 15", "fetch and GET handlers not cached by default."],
          ["Next.js 16", "Cache Components: dynamic by default, opt in with 'use cache'."]
        ]
      ]
    ],
    measure: [
      "Cache hit rate on hot routes; origin requests per second.",
      "Time from edit to visible change on the live site."
    ],
    code: {
      lang: "js",
      src: "const hits = 940;\nconst misses = 60;\nconsole.log('hit rate:', (hits / (hits + misses)) * 100 + '%');",
      see: "`hit rate: 94%`. Track this per route; a sudden drop after a deploy deserves attention."
    },
    add: "A strong answer names each cache and where it lives, explains how defaults changed in 15 and 16, uses 'use cache' with cacheLife and cacheTag for shared data, keeps personal data dynamic, and invalidates with updateTag or revalidateTag driven by the systems that own the data."
  },
  sources: [
    ["Next.js Docs: Caching and Revalidating", "https://nextjs.org/docs/app/getting-started/caching-and-revalidating"],
    ["Next.js Docs: use cache directive", "https://nextjs.org/docs/app/api-reference/directives/use-cache"],
    ["Next.js Blog: Next.js 16", "https://nextjs.org/blog/next-16"]
  ],
  code: `// next.config.js
module.exports = { cacheComponents: true };   // Next.js 16: opt in to Cache Components

// lib/tags.js — one place for tag names
export const tags = { product: (id) => \`product-\${id}\` };

// lib/products.js — shared data, cached explicitly
import { cacheLife, cacheTag } from 'next/cache';
import { tags } from './tags';

export async function getProduct(id) {
  'use cache';
  cacheLife('hours');                // fresh for hours, then refreshed
  cacheTag(tags.product(id));        // label for precise invalidation
  return db.product.find(id);        // the id argument is part of the cache key
}

// app/admin/products/actions.js — the editor saves a new price
'use server';
import { updateTag } from 'next/cache';
import { tags } from '@/lib/tags';

export async function savePrice(id, price) {
  await verifyAdmin();
  await db.product.update(id, { price });
  updateTag(tags.product(id));       // expire now: the editor sees it immediately
}

// app/api/pricing-webhook/route.js — another system changed a price
import { revalidateTag } from 'next/cache';
import { tags } from '@/lib/tags';

export async function POST(request) {
  const { id } = await verifyWebhook(request);
  revalidateTag(tags.product(id), 'max');  // stale-while-revalidate refresh
  return Response.json({ ok: true });
}

// app/cart/CartCount.jsx — per user: NOT cached in a shared cache
import { cookies } from 'next/headers';
export async function CartCount() {
  const session = (await cookies()).get('session')?.value;
  const count = await getCartCount(session);
  return <span>{count}</span>;       // render inside <Suspense> on the page
}`,
  walk: [
    "`cacheComponents: true` turns on the Next.js 16 model where data is dynamic unless marked with 'use cache'.",
    "`tags.product(id)` keeps tag names in one place so saving and reading code always match.",
    "`getProduct` is cached: `cacheLife('hours')` sets freshness, `cacheTag` labels it, and the `id` argument makes each product a separate cache entry.",
    "`savePrice` runs as a Server Action and calls `updateTag`, so the admin who saved sees the new price immediately.",
    "The webhook from the pricing system uses `revalidateTag(tag, 'max')` to refresh in the background.",
    "`CartCount` reads cookies and is per user, so it is not cached; it renders inside Suspense as a dynamic hole in the page."
  ],
  blocks: {
    main: ["js", "Cache Components: 'use cache', cacheLife, cacheTag, updateTag and revalidateTag"],
    intro: "See how one tag refreshes the product everywhere it is cached:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Tag-based invalidation",
        src: "const cache = new Map();\nconst tags = new Map();\nfunction cached(key, tag, compute) {\n  if (!cache.has(key)) { cache.set(key, compute()); tags.set(key, tag); }\n  return cache.get(key);\n}\nfunction invalidate(tag) {\n  for (const [key, t] of tags) if (t === tag) { cache.delete(key); tags.delete(key); }\n}\nlet price = 999;\nconsole.log('page:', cached('pdp:42', 'product-42', () => price));\nconsole.log('listing:', cached('list:42', 'product-42', () => price));\nprice = 899;                 // the price changes in the database\ninvalidate('product-42');    // like updateTag / revalidateTag\nconsole.log('page after edit:', cached('pdp:42', 'product-42', () => price));\nconsole.log('listing after edit:', cached('list:42', 'product-42', () => price));",
        out: "page: 999\nlisting: 999\npage after edit: 899\nlisting after edit: 899",
        notes: [
          "Without the invalidate call, both would keep showing 999 until they expired."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cached", label: "Product data cached with 'use cache' (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "invalidate", label: "On price edit (0 = nothing, 1 = revalidateTag, 2 = updateTag)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      if (!v.cached) return "<b style='color:#facc15'>Always fresh, but every request hits the database.</b> Fine for live data; costly for shared product details.";
      return [
        "<b style='color:#f87171'>Stale.</b> The old price shows until cacheLife expires, possibly hours.",
        "<b style='color:#4ade80'>Refreshed in the background.</b> The next visitors may briefly see the old price, then the new one.",
        "<b style='color:#4ade80'>Immediate.</b> The editor sees the new price on the very next load."
      ][v.invalidate];
    }
  },
  exercises: [
    [
      "Where is the old value?",
      "After editing a price, the admin reloads and still sees the old price, but a colleague in another browser sees the new one a minute later. What is happening?",
      "Immediate versus background invalidation.",
      "The save used background revalidation (revalidateTag), so the first request still got the stale value. Use updateTag inside the Server Action for read-your-own-writes."
    ],
    [
      "Should this be cached?",
      "A function returns the logged-in user's recommendations using their session cookie. Should it be marked 'use cache' in a shared cache?",
      "Who would receive the cached result?",
      "No. A shared cache would serve one user's recommendations to others. Keep it dynamic (inside Suspense), or use a private, per-user caching option if your setup supports it."
    ],
    [
      "Slower after upgrading",
      "After enabling Cache Components, product pages got slower and database load rose. Why?",
      "What is the new default?",
      "With Cache Components, data is dynamic by default. Add 'use cache' with cacheLife and cacheTag to shared, expensive functions like getProduct."
    ]
  ],
  myths: [
    ["Next.js caches everything by default.", "That was Next.js 14's fetch default; 15 and 16 made caching opt-in."],
    ["There is one Next.js cache.", "There are several: request memoisation, server data cache, prerendered routes and the browser router cache."],
    ["Short expiry times are the best way to stay fresh.", "Tag invalidation on change is more accurate and cheaper; expiry is a safety net."],
    ["revalidateTag always shows the new value on the next request.", "It refreshes in the background; use updateTag in a Server Action for immediate results."],
    ["You can cache anything as long as it is fast enough.", "Never put per-user data in a shared cache."]
  ],
  mistakes: [
    "Relying on version defaults instead of explicit caching.",
    "Scattering tag strings across the codebase.",
    "Caching functions that read cookies or return personal data.",
    "Only time-based expiry for data that is edited.",
    "Not testing the edit-then-view flow."
  ],
  say: "I separate four caches: request memoisation, which runs identical fetches or React.cache calls once per render; a server cache for shared data reused across requests; prerendered routes or static shells; and the browser's router cache for visited pages. Defaults changed: Next.js 14 cached fetch by default, 15 made fetch and GET handlers uncached, and 16's Cache Components make everything dynamic unless I mark it with 'use cache'. For shared, expensive data like product details I write a cached function with 'use cache', choose freshness with cacheLife, and label it with cacheTag using central tag helpers. When data changes, the Server Action that saved it calls updateTag so the editor sees it immediately, and external systems call a route that runs revalidateTag with a profile for a background refresh; revalidatePath is for whole pages. Per-user data such as the cart is never in a shared cache; it stays dynamic inside Suspense. I verify with an edit-then-view test and monitor hit rates.",
  follow: [
    "Close with: cache what is shared and expensive, label it, and clear it when the owner of the data says it changed.",
    ["What is the difference between updateTag and revalidateTag?", "updateTag (Server Actions only) expires immediately for read-your-own-writes; revalidateTag marks data stale and refreshes it in the background."],
    ["What does refresh() do in a Server Action?", "It refreshes the client router so uncached, dynamic data on the current page is re-rendered, without touching cached data."],
    ["How are cache keys formed with 'use cache'?", "From the function's identity and its serialisable arguments (and closed-over values)."],
    ["Why prefer tags to paths?", "One piece of data appears on many pages; a tag clears it everywhere without listing every path."]
  ],
  check: [
    ["What does request memoisation do?", "Runs identical data calls only once within a single server render."],
    ["In Next.js 16 with Cache Components, is data cached by default?", "No, it is dynamic by default; you opt in with 'use cache'."]
  ],
  quiz: [
    ["Which function sets how long a 'use cache' result stays fresh?", "cacheLife."],
    ["Which function labels a cached result for later invalidation?", "cacheTag."],
    ["Which function gives read-your-own-writes in a Server Action?", "updateTag."],
    ["Why must cookie-based data not use a shared cache?", "It would serve one user's data to other users."]
  ],
  keys: [
    "Four caches: request memoisation, server data cache, prerendered routes, browser router cache.",
    "Next.js 15 and 16 made caching opt-in; 16 uses 'use cache'.",
    "cacheLife for freshness, cacheTag for labels, central tag helpers.",
    "updateTag for immediate editor updates, revalidateTag for background refresh; never cache personal data in shared caches."
  ],
  moreKeys: [
    "Prefer tag invalidation driven by the data's owner over short timers.",
    "Test edit-then-view and monitor hit rates."
  ],
  rule: "Cache what is shared, label it, and clear it when the data changes.",
  portal: {
    good: [
      "Caches: request memoisation, server data cache, prerendered routes, router cache; Next 15/16 made caching opt-in, 16 uses 'use cache'.",
      "'use cache' + cacheLife + cacheTag for shared data; updateTag (immediate, in actions) or revalidateTag(tag, profile); never cache per-user data."
    ],
    code: {
      lang: "js",
      tags: ["nextjs", "caching", "use cache"],
      src: "async function getProduct(id) {\n  'use cache';\n  cacheLife('hours');\n  cacheTag(`product-${id}`);\n  return db.product.find(id);\n}"
    }
  }
});
