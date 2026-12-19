registerGuide("tanstack-query-mfe", {
  id: "tanstack-query-mfe",
  track: "react",
  order: 31,
  level: "Hard",
  title: "Share TanStack Query state across micro-frontends without refetch storms or cache bloat",
  concepts: ["react", "tanstack-query", "micro-frontends", "caching", "performance"],
  goal: "You will be able to explain, in plain words, how TanStack Query keeps server data in a cache, why several micro-frontends on one page often each download the same data, and how to share one cache safely so the page makes one request instead of five and the cache does not grow forever.",
  expects: "This is a senior question, but it rests on two beginner ideas: a cache is just a box of saved answers, and a micro-frontend is a separately built piece of a page. The interviewer wants to hear that you know where the box lives, who shares it, how long answers stay in it, and how you stop teams from filling it with junk.",
  ask: [
    "Three micro-frontends on the same page all show the cart. Why does the Network tab show the cart request three times?",
    "What do `staleTime` and `gcTime` mean, and what are their defaults?",
    "How would you share one `QueryClient` between a host app and its remotes?",
    "How do you stop a shared cache from growing without limit or leaking one team's data into another's?"
  ],
  words: [
    ["Server state", "Data that really lives on a server, such as the cart or the product list. Your page only holds a copy, and that copy can go out of date."],
    ["TanStack Query", "A library that fetches server state, saves it in a cache and keeps it fresh. In React you use it through hooks like `useQuery`."],
    ["QueryClient", "The object that owns the cache. Every `useQuery` call talks to whichever `QueryClient` is above it in the tree."],
    ["QueryClientProvider", "The React component that hands a `QueryClient` to everything inside it, like `<QueryClientProvider client={client}>`."],
    ["Query key", "The name of a cached answer, written as an array, for example `['cart', userId]`. Same key means same cached entry."],
    ["staleTime", "How long a cached answer counts as fresh. While fresh, TanStack Query will not refetch it. The default is `0`, which means fresh for zero milliseconds."],
    ["gcTime", "How long an unused cached answer is kept before it is deleted (garbage collected). The default is 5 minutes. It was called `cacheTime` before version 5."],
    ["Refetch storm", "Many identical requests fired at once, for example because every widget mounts, or the user switches back to the tab, and each one decides its data is stale."],
    ["Micro-frontend (MFE)", "A part of a page (header, cart, recommendations) that a separate team builds and deploys on its own, then loads into a host page at runtime."],
    ["Module Federation", "A webpack and Rspack feature that lets one built app load code from another at runtime, and share libraries between them."],
    ["Singleton shared dependency", "A Module Federation setting (`singleton: true`) that says load only one copy of this library on the page, so everyone uses the same one."],
    ["Cache bloat", "A cache that keeps growing with entries nobody needs any more, such as every search ever typed, which wastes memory on long sessions."]
  ],
  like: [
    "One shared fridge versus five mini fridges",
    "Picture a flat with five housemates. If each one has a mini fridge, five people buy milk on the same day. If they share one fridge with labelled shelves, one person buys milk and everyone uses it.",
    [
      ["Each MFE has its own QueryClient", "Five mini fridges, so five cartons of the same milk (five identical requests)."],
      ["One shared QueryClient from the host", "One kitchen fridge that everybody opens."],
      ["Query key prefixes per team", "Labelled shelves, so nobody eats another team's food by accident."],
      ["staleTime and gcTime", "The use-by date, and the rule that unused food gets thrown out after a while."]
    ]
  ],
  flow: [
    "1. Count duplicate requests in the Network tab with all MFEs on the page",
    "2. Check how many `QueryClient` objects exist (usually one per MFE)",
    "3. Share one `@tanstack/react-query` copy and one client from the host",
    "4. Set a sensible `staleTime` so mounting and tab focus do not refetch fresh data",
    "5. Agree on query key prefixes and `gcTime` so the shared cache stays small and tidy"
  ],
  who: ["one library copy", "one QueryClient", "staleTime", "gcTime", "key prefixes"],
  read: "Load one copy of TanStack Query, create one `QueryClient` in the host, hand it to every micro-frontend, give data a realistic `staleTime`, and keep the cache tidy with team key prefixes and `gcTime`.",
  explain: [
    "Let's start from zero. When a React component needs data from a server, TanStack Query fetches it once and stores the answer in a cache, under a name called a query key, like `['cart']`. If another component asks for `['cart']`, it gets the saved answer instead of a second download. That sharing is the whole point of the library. The cache lives inside an object called a `QueryClient`, and a component can only see the cache of the client that its `QueryClientProvider` gives it.",
    "Now add micro-frontends. Each team builds its own little app: the header, the cart drawer, the recommendations strip. Each team naturally writes `const client = new QueryClient()` in its own entry file. On the real page that means three separate caches, and often three separate copies of the library. Three caches cannot share anything, so the cart is downloaded three times. That is the refetch storm in this question, and it gets worse because the default `staleTime` is 0, so every mount and every return to the browser tab triggers another refetch in every cache.",
    "The fix has two halves. First, sharing: tell Module Federation to load `@tanstack/react-query` as a singleton, create one `QueryClient` in the host, and pass it to every remote (for example as a prop to each remote's mount function). Second, hygiene: once everyone shares a single cache, it needs rules. Give data a realistic `staleTime`, prefix keys by team (`['cart', ...]`, `['reco', ...]`) so teams do not clash, keep `gcTime` reasonable so unused entries are thrown away, and clear user data on logout."
  ],
  steps: [
    [
      "Measure the problem first",
      "Open the page with every micro-frontend loaded, filter the Network tab by the cart API and count the requests. Then install React Query Devtools in each remote. If each one shows its own separate cache, you have found the cause.",
      "Writing the number down (for example 'cart fetched 3 times on load, 6 times after a tab switch') lets you prove the fix later."
    ],
    [
      "Load only one copy of the library",
      "In each Module Federation config, mark `react`, `react-dom` and `@tanstack/react-query` as `shared` with `singleton: true` and a matching `requiredVersion`. Why: two copies of the library mean two different React contexts, so a remote cannot see the host's provider even if you pass it in.",
      "If versions disagree, Module Federation warns at runtime. Treat that warning as a bug, not noise."
    ],
    [
      "Create one QueryClient in the host and pass it down",
      "The host owns `const queryClient = new QueryClient({...})`. Each remote exports a `mount(element, { queryClient })` function, or a React component that takes `queryClient` as a prop, and wraps itself in `<QueryClientProvider client={queryClient}>`.",
      "Keep a fallback for running a remote on its own during development: if no client is passed in, the remote creates its own."
    ],
    [
      "Give data a realistic staleTime",
      "Ask how quickly each piece of data really changes. A product list can be fresh for 60 seconds; a cart might be fresh for 10 seconds and be invalidated on every cart change. Set a default in the shared client (`defaultOptions.queries.staleTime`) and override per query when needed.",
      "With a sensible staleTime, mounting a new widget or refocusing the tab reads from cache instead of refetching."
    ],
    [
      "Agree on key rules so the shared cache stays tidy",
      "Write a short contract: every key starts with the owning team or domain (`['cart', userId]`, `['reco', productId]`), and each team exports query option helpers, for example a `cartQuery(userId)` function, instead of copying key arrays around. Why: one shared cache is great, but two teams using `['items']` for different data will overwrite each other.",
      "Shared helpers also make invalidation reliable: `queryClient.invalidateQueries({ queryKey: ['cart'] })` refreshes every cart entry no matter which MFE shows it."
    ],
    [
      "Control growth and clean up",
      "Keep `gcTime` at the default 5 minutes or lower it for high-volume keys like search results. On logout, call `queryClient.clear()` so the next user never sees the previous user's data. For very long sessions (kiosks, store tablets), watch heap size in DevTools over time.",
      "Avoid putting huge blobs in the cache. Use `select` to keep only the fields the UI needs."
    ]
  ],
  detail: {
    gives: "One request for each piece of data on page load, quiet tab switches, and a cache that stays small even in an 8-hour session.",
    not: "Sharing a client does not make data correct by itself. You still need `invalidateQueries` after mutations, or every MFE will keep showing the old cart together."
  },
  tables: [
    {
      at: 2,
      title: "Separate caches versus one shared cache",
      head: ["Setup", "Requests for the cart on load (3 MFEs)", "What goes wrong"],
      rows: [
        ["Each MFE bundles its own library and client", "3", "Duplicate downloads, data can disagree between widgets"],
        ["One library copy, but each MFE creates a client", "3", "Still three caches, so still duplicates"],
        ["One library copy and one host client", "1", "Needs key rules, otherwise teams clash"],
        ["Shared client plus staleTime plus key prefixes", "1, and none on tab focus while fresh", "This is the target"]
      ],
      note: "Two copies of the library is the sneaky case: the provider exists, but the remote reads a different React context and silently makes its own cache."
    },
    {
      at: 4,
      title: "TanStack Query v5 defaults worth knowing",
      head: ["Option", "Default", "Meaning for beginners"],
      rows: [
        ["staleTime", "0", "Data is considered old immediately, so it refetches on mount and focus"],
        ["gcTime", "5 minutes", "Unused data is deleted 5 minutes after the last component stops using it"],
        ["refetchOnWindowFocus", "true", "Coming back to the tab refetches any stale query"],
        ["retry", "3 (in the browser)", "A failed request is retried three times before showing an error"]
      ],
      note: "These defaults are safe for a single app. In a page with many independent widgets they multiply, which is why the shared client should set its own defaults."
    }
  ],
  more: {
    2: {
      how: "See why separate caches mean separate downloads. This is a tiny stand-in for a query cache, not the real library:",
      lang: "js",
      code: "function makeClient() {\n  const cache = new Map();\n  let calls = 0;\n  return {\n    get(key, load) {\n      if (!cache.has(key)) { calls++; cache.set(key, load()); }\n      return cache.get(key);\n    },\n    calls: () => calls,\n  };\n}\nconst one = makeClient();\nconst two = makeClient();\none.get('cart', () => ({ items: 2 }));\ntwo.get('cart', () => ({ items: 2 }));\nconsole.log('two caches, calls:', one.calls() + two.calls());",
      out: "two caches, calls: 2",
      see: "Same key, but two separate Maps, so two loads. Sharing one Map would give one."
    }
  },
  staff: [
    "Once you're comfortable with the basics, treat the shared `QueryClient` as a platform contract: the host owns its defaults, and remotes may only override per query. Version that contract like an API.",
    "Expose query option factories from each domain package (for example `cartQueries.detail(id)`), so key shape, `staleTime` and fetch function travel together and invalidation cannot miss a key.",
    "Plan for mixed versions during rollouts: a remote built against a different major version of TanStack Query cannot share the singleton, so pin the version in the shared config and upgrade all MFEs together.",
    "For very long sessions, measure. Track cache entry count (`queryClient.getQueryCache().getAll().length`) and heap size as metrics, and alert when they climb steadily."
  ],
  deeper: {
    titles: [
      "Treating the shared client as a versioned platform contract",
      "Query option factories instead of copied key arrays",
      "Major version mismatches between host and remotes",
      "Measuring cache size in long-running sessions"
    ],
    next: ["catalog-5000-dom-gpu-heap", "memory-leak-8hr-retail-session", "zustand-cross-user-ssr-leak"]
  },
  practice: {
    title: "Two-minute duplicate request check",
    after: 1,
    points: [
      ["Network tab", "Filter by one API path and count requests on first load."],
      ["Switch tabs and come back", "Count again. Extra requests mean staleTime is 0 somewhere."],
      ["Devtools per MFE", "If each remote shows a different cache, the client is not shared."]
    ]
  },
  senior: {
    layers: {
      title: "Symptoms and fixes for shared server state in MFEs",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Same request 3 times on load", "One QueryClient per MFE", "Create the client in the host and pass it to remotes"],
        ["Remote ignores the host provider", "Two copies of the library (two contexts)", "`singleton: true` for `@tanstack/react-query` in Module Federation"],
        ["Burst of requests on tab focus", "`staleTime: 0` default", "Realistic default `staleTime` in the shared client"],
        ["Widgets show different carts", "Mutation only invalidated its own cache", "Shared client plus `invalidateQueries({ queryKey: ['cart'] })`"],
        ["Memory climbs over hours", "Unbounded keys (every search term) kept too long", "Lower `gcTime` for those keys, `select` small data, `clear()` on logout"]
      ],
      note: "Fix sharing first, then tune freshness. Tuning staleTime in three separate caches still leaves three downloads."
    },
    groups: [
      [
        "Ownership",
        [
          ["Who owns the client?", "The host does. Remotes receive it. Write that down so a new team does not quietly create its own."],
          ["Who owns a key?", "The domain team in the key's first element. Other teams read through that team's exported helpers."]
        ]
      ]
    ],
    measure: [
      "Requests per page load for each shared API, before and after.",
      "Cache entries and JS heap after one hour of scripted browsing."
    ],
    code: {
      lang: "js",
      src: "const staleTimeMs = 30000;\nconst ageMs = 12000;\nconsole.log(ageMs < staleTimeMs ? 'fresh: read from cache' : 'stale: refetch');",
      see: "`fresh: read from cache`. Data younger than staleTime is served from the cache without a request."
    },
    add: "A senior answer covers the whole chain: one library copy, one host-owned client, realistic freshness, owned key prefixes with shared helpers, cleanup on logout and growth limits, all backed by request counts and heap measurements."
  },
  sources: [
    ["TanStack Query: Important Defaults", "https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults"],
    ["TanStack Query: Caching Examples (staleTime and gcTime)", "https://tanstack.com/query/latest/docs/framework/react/guides/caching"],
    ["webpack: Module Federation (shared and singleton)", "https://webpack.js.org/concepts/module-federation/"]
  ],
  code: `// host/src/queryClient.js — the ONE client for the whole page
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,          // fresh for 30 s: no refetch on mount or focus
      gcTime: 5 * 60_000,         // unused entries removed after 5 minutes
      refetchOnWindowFocus: true, // still refetch, but only when actually stale
    },
  },
});

// cart-mfe/src/mount.jsx — the remote accepts the host's client
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CartDrawer } from './CartDrawer';

export function mount(el, { queryClient } = {}) {
  // Fallback only for running this MFE on its own in development
  const client = queryClient ?? new QueryClient();
  const root = createRoot(el);
  root.render(
    <QueryClientProvider client={client}>
      <CartDrawer />
    </QueryClientProvider>
  );
  return () => root.unmount();
}

// cart-mfe/src/queries.js — the cart team owns every key that starts with 'cart'
export const cartQuery = (userId) => ({
  queryKey: ['cart', userId],
  queryFn: () => getCart(userId),
  staleTime: 10_000,
});

// webpack / rspack ModuleFederationPlugin, in host AND every remote
// shared: {
//   react: { singleton: true },
//   'react-dom': { singleton: true },
//   '@tanstack/react-query': { singleton: true, requiredVersion: '^5.0.0' },
// }`,
  walk: [
    "The host creates exactly one `QueryClient` with page-wide defaults, so every widget follows the same freshness rules.",
    "`staleTime: 30_000` means data less than 30 seconds old is used straight from the cache. Mounting another MFE does not trigger a new request.",
    "The remote's `mount` function takes the host's client and wraps its tree in `QueryClientProvider`. The `??` fallback lets the team still run the MFE alone.",
    "`cartQuery(userId)` keeps the key, the fetch function and the freshness in one place, so other teams reuse it instead of inventing their own `['cart']` keys.",
    "The `shared` singleton setting makes sure there is only one copy of the library, and therefore only one React context, on the page."
  ],
  blocks: {
    main: ["jsx", "Host-owned QueryClient shared with a remote"],
    intro: "Run this small simulation to see the difference between three caches and one shared cache:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Three caches versus one shared cache",
        src: "// A tiny stand-in for a query cache: one Map per client\nfunction makeClient() {\n  const cache = new Map();\n  let calls = 0;\n  return {\n    get(key, load) {\n      if (!cache.has(key)) { calls++; cache.set(key, load()); }\n      return cache.get(key);\n    },\n    calls: () => calls,\n  };\n}\nconst loadCart = () => ({ items: 2 });\n\n// Three micro-frontends, each with its OWN client\nconst separate = [makeClient(), makeClient(), makeClient()];\nseparate.forEach((c) => c.get('cart', loadCart));\nconsole.log('separate clients, network calls:', separate.reduce((n, c) => n + c.calls(), 0));\n\n// Three micro-frontends sharing ONE client from the host\nconst shared = makeClient();\n[1, 2, 3].forEach(() => shared.get('cart', loadCart));\nconsole.log('shared client, network calls:', shared.calls());",
        out: "separate clients, network calls: 3\nshared client, network calls: 1",
        notes: [
          "The real library also removes duplicate requests that are in flight at the same time, but only inside one client. Separate clients never know about each other."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mfes", label: "Micro-frontends showing the cart", min: 1, max: 6, value: 3 },
      { id: "shared", label: "Shared client (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "focus", label: "Tab switches in one minute", min: 0, max: 10, value: 4 }
    ],
    run: v => {
      const caches = v.shared ? 1 : v.mfes;
      const load = caches;
      const focus = caches * v.focus;
      const total = load + focus;
      const colour = total <= 1 + v.focus ? '#4ade80' : '#f87171';
      return `<b style='color:${colour}'>${total} cart requests</b> in the first minute: ${load} on load + ${focus} on tab focus (staleTime 0).<br>` +
        `With staleTime 30 s on a shared client the focus refetches drop to about ${v.shared ? Math.min(v.focus, 2) : caches * Math.min(v.focus, 2)}.`;
    }
  },
  exercises: [
    [
      "Spot the hidden second context",
      "The host wraps the page in `QueryClientProvider`, yet a remote still makes its own requests and Devtools shows two caches. What is the most likely cause?",
      "How many copies of the library are on the page?",
      "The remote bundled its own copy of `@tanstack/react-query`, so it reads a different React context and never sees the host's provider. Mark the library as a shared singleton."
    ],
    [
      "Pick a staleTime",
      "Product categories change once a day. The cart changes whenever the user clicks Add. What staleTime would you give each, and how does the cart stay correct?",
      "Freshness is about how fast the real data changes.",
      "Categories: several minutes or more. Cart: short, for example 10 seconds, plus `invalidateQueries({ queryKey: ['cart'] })` after every add or remove so it is refreshed exactly when it changes."
    ],
    [
      "Stop cache growth",
      "A search box creates a new query key for every term typed, and a store tablet stays open for 8 hours. What do you change?",
      "Which option deletes unused entries?",
      "Lower `gcTime` for search keys (for example 30 seconds), debounce the input so fewer keys are created, and use `select` so each entry stores only what the UI shows."
    ]
  ],
  myths: [
    ["Wrapping each MFE in its own QueryClientProvider is fine because TanStack Query removes duplicate requests.", "It removes duplicates only inside one client. Separate clients each download the same data."],
    ["If the host renders a provider, every remote automatically uses it.", "Only if host and remote share the same copy of the library. Two copies mean two contexts."],
    ["The default staleTime is 5 minutes.", "The default staleTime is 0. Five minutes is the default gcTime, which controls deletion, not freshness."],
    ["A shared cache means you no longer need invalidation.", "Sharing keeps widgets consistent with each other, but they can all be consistently wrong until you invalidate after a change."],
    ["gcTime deletes data that is still on screen.", "gcTime only starts counting after no component is using the query any more."]
  ],
  mistakes: [
    "Calling `new QueryClient()` inside a component body, which creates a fresh empty cache on every render.",
    "Forgetting to mark `@tanstack/react-query` as a singleton in one of the remotes.",
    "Leaving `staleTime` at 0 for data that changes once a day.",
    "Two teams using a generic key like `['items']` for different data.",
    "Not calling `queryClient.clear()` on logout on a shared device."
  ],
  say: "TanStack Query stores server data in a cache owned by a QueryClient, and only components under that client's provider can share it. In a micro-frontend page each team usually creates its own client, and often bundles its own copy of the library, so there are several caches and the same cart is downloaded several times. The default staleTime of zero makes it worse, because every mount and every tab focus refetches in every cache. I fix it by sharing one copy of the library as a Module Federation singleton, creating one QueryClient in the host and passing it into each remote's mount function, and setting realistic staleTime defaults. Then I keep the shared cache healthy with team-owned key prefixes and query option helpers, invalidation after mutations, a sensible gcTime for high-volume keys, and clearing the cache on logout. I prove it by counting requests per load and watching heap size over a long session.",
  follow: [
    "A good closing line: sharing fixes duplicates, freshness settings fix storms, and key ownership plus gcTime fixes bloat. You need all three.",
    ["Why pass the client instead of importing it from the host directly?", "Passing it keeps remotes independent and testable. They can run alone with a fallback client, and the host stays in control of defaults."],
    ["What happens if host and remote use different major versions?", "They cannot share the singleton safely. Module Federation may load two copies, and you are back to two caches. Upgrade together."],
    ["How do you invalidate data owned by another team?", "Through that team's exported helpers or a shared key prefix, for example `invalidateQueries({ queryKey: ['cart'] })`, never by guessing their key shape."],
    ["What does `select` help with?", "It transforms or trims data for a component. Combined with small cached payloads it keeps memory down and reduces re-renders."]
  ],
  check: [
    ["What is TanStack Query's default staleTime?", "0 milliseconds, so data is stale immediately."],
    ["Why can't two QueryClients share cached data?", "Each client has its own separate cache. Components only read the cache of the client their provider gives them."]
  ],
  quiz: [
    ["What was gcTime called before TanStack Query v5?", "`cacheTime`."],
    ["Which Module Federation setting ensures only one copy of a library loads?", "`singleton: true` in the `shared` config."],
    ["What should you call on logout on a shared device?", "`queryClient.clear()`."],
    ["Which method refreshes every query whose key starts with 'cart'?", "`queryClient.invalidateQueries({ queryKey: ['cart'] })`."]
  ],
  keys: [
    "One copy of the library and one host-owned QueryClient for the whole page.",
    "Separate clients mean separate caches, which means duplicate requests.",
    "Set a realistic staleTime. The default 0 refetches on every mount and focus.",
    "Prefix keys by team, share query helpers, and control growth with gcTime and clear()."
  ],
  moreKeys: [
    "Measure requests per load and heap size before and after.",
    "Upgrade the library in all MFEs together so the singleton keeps working."
  ],
  rule: "One library, one client, realistic freshness, owned keys.",
  portal: {
    good: [
      "Share `@tanstack/react-query` as a singleton and pass one host-created QueryClient to every MFE.",
      "Set realistic staleTime, prefix keys by team, invalidate after mutations, and limit growth with gcTime and clear() on logout."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "tanstack-query", "micro-frontends"],
      src: "export function mount(el, { queryClient }) {\n  createRoot(el).render(\n    <QueryClientProvider client={queryClient}>\n      <CartDrawer />\n    </QueryClientProvider>\n  );\n}"
    }
  }
});
