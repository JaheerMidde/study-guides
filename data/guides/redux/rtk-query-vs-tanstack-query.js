registerGuide("rtk-query-vs-tanstack-query", {
  id: "rtk-query-vs-tanstack-query",
  track: "redux",
  order: 4,
  level: "Medium",
  title: "RTK Query versus TanStack Query: server state versus client state",
  concepts: ["redux", "data fetching", "caching", "server state"],
  goal: "You will be able to explain why data from a server is different from data your app owns, what a query library does for you, how RTK Query and TanStack Query keep data fresh in different ways, and how to choose between them.",
  expects: "The interviewer wants the difference between server state and client state first. Then they want caching, freshness and updating after a change, and a choice based on the project rather than on taste.",
  ask: [
    "What is the difference between server state and client state?",
    "What does a query library do that fetch in useEffect does not?",
    "How does each library refresh a list after you add an item?",
    "Which one would you choose, and why?"
  ],
  words: [
    ["Server state", "Data owned by the server. You only have a copy, and it can become out of date, such as a product list."],
    ["Client state", "Data owned by the browser, such as whether a menu is open."],
    ["Cache", "Saved answers kept so you do not have to ask again."],
    ["Stale", "Possibly out of date. You may still show it while checking for newer data."],
    ["Refetch", "Asking the server again for data you already have."],
    ["Query", "Reading data."],
    ["Mutation", "Changing data on the server, such as adding a comment."],
    ["Invalidate", "Marking saved data as out of date, so it is loaded again."],
    ["Query key", "The name of a cached answer in TanStack Query, such as `['products', page]`."],
    ["Tag", "A label on cached data in RTK Query, such as 'Product', used to decide what to refresh."],
    ["Deduplication", "Ten components ask for the same data, and only one request is sent."],
    ["Optimistic update", "Showing the expected result at once, and undoing it if the server refuses."]
  ],
  like: [
    "A noticeboard copy of the train timetable",
    "The station owns the real timetable. You have a photo of it on your phone. The photo is fast to check, but it can be out of date. Your own packing list is different. You own it, so it is always correct.",
    [
      ["The station's timetable", "The server's data."],
      ["Your photo", "The cached copy."],
      ["Taking a new photo", "Refetching."],
      ["Your packing list", "Client state: you own it."]
    ]
  ],
  flow: [
    "1. A component asks for data by key or endpoint",
    "2. Already cached? Show it immediately",
    "3. Too old? Refresh it in the background",
    "4. A mutation changes data on the server",
    "5. Related cached data is marked out of date and loaded again"
  ],
  who: ["who owns it", "cache", "fresh or stale", "mutate", "invalidate"],
  read: "First ask who owns the data. If the server does, use a tool that manages a copy: it saves it, shares it, knows its age, and refreshes it after a change.",
  explain: [
    "Client state belongs to your app. If the user opens a menu, the menu is open, and nobody else can change that. Server state is different. The real data lives on the server, other people can change it, and what you hold is a copy that slowly becomes out of date. Many problems in older Redux code came from treating server data as if it were owned by the client, with hand-written loading flags and no idea when to refresh.",
    "Query libraries are built for copies. They save answers in a cache, send one request when many components need the same data, show old data while a newer version loads, retry after failures, and remove unused data. With plain `fetch` in `useEffect` you would have to write all of that, including the case where an older response arrives after a newer one.",
    "The two libraries differ mainly in style. TanStack Query works with any state management, or none. You name data with query keys and, after a mutation, you say which keys are out of date. RTK Query is part of Redux Toolkit. You describe all endpoints in one API object, it creates hooks for you, and you connect reads and writes with tags: 'this query provides Product' and 'this mutation invalidates Product'. If your app already uses Redux Toolkit, RTK Query adds no extra library and shows requests in Redux DevTools. If it does not, TanStack Query is lighter to adopt and offers more built-in features for advanced cases."
  ],
  steps: [
    ["Sort the state", "List what you have and ask for each item: who owns the real version?", "Often most of the 'global state' turns out to be server data."],
    ["Describe the read", "TanStack: `useQuery({ queryKey: ['products'], queryFn })`. RTK Query: an endpoint with `builder.query`.", "The key or the endpoint plus its argument is the name of the saved answer."],
    ["Decide how long it is fresh", "TanStack: `staleTime`. RTK Query: `refetchOnMountOrArgChange` and related options.", "The defaults differ, so decide on purpose."],
    ["Describe the change", "TanStack: `useMutation`. RTK Query: `builder.mutation`.", "Writes are separate from reads, because they are not cached in the same way."],
    ["Refresh what changed", "TanStack: `invalidateQueries({ queryKey: ['products'] })`. RTK Query: `invalidatesTags: ['Product']`.", "The list on the screen updates without you editing it by hand."],
    ["Keep client state apart", "Put menus, steps and drafts in `useState` or a Redux slice.", "Copying server data into a slice creates two versions of the truth."]
  ],
  detail: {
    gives: "Less code, fewer requests, and screens that stay up to date after a change.",
    not: "A query library does not replace all client state, and it cannot make a slow API fast. It only avoids unnecessary requests and waiting."
  },
  tables: [
    {
      at: 3,
      title: "The two libraries side by side",
      head: ["", "TanStack Query", "RTK Query"],
      rows: [
        ["Needs Redux?", "No", "It is part of Redux Toolkit and normally uses a Redux store"],
        ["Where you define requests", "Next to the component, or in shared options", "In one API object with endpoints"],
        ["Name of cached data", "Query key array", "Endpoint name plus its argument"],
        ["Refresh after a change", "Invalidate by key", "Invalidate by tag"],
        ["Default freshness", "Data is stale at once, and refetched when a component mounts or the window gets focus", "Cached data is reused until it is invalidated or you ask for a refetch"],
        ["Unused data removed after", "5 minutes", "60 seconds"]
      ],
      note: "These are the defaults. All of them can be changed."
    }
  ],
  more: {
    5: {
      how: "How tags decide what to load again:",
      lang: "js",
      code: "const cached = [\n  { name: 'getProducts', tags: ['Product'] },\n  { name: 'getProduct(7)', tags: ['Product'] },\n  { name: 'getProfile', tags: ['User'] },\n];\nconst invalidate = (tag) => cached.filter((q) => q.tags.includes(tag)).map((q) => q.name);\nconsole.log('after editing a product, reload:', invalidate('Product').join(', '));",
      out: "after editing a product, reload: getProducts, getProduct(7)",
      see: "The profile is not touched, because it has a different tag."
    }
  },
  staff: [
    "Once you're comfortable with invalidation, use narrower tags or keys (one per id), so editing one product does not reload every list.",
    "Use optimistic updates only where failure is rare and easy to undo, such as a like button.",
    "Share query definitions between features, so two teams do not cache the same data under different names.",
    "For server rendering, create a new cache for each request and pass the loaded data to the browser, so users never see each other's data."
  ],
  deeper: {
    titles: ["Narrow tags and keys", "Optimistic updates", "Shared query definitions", "Server rendering"],
    next: ["redux-toolkit", "tanstack-query-mfe", "choosing-state-management"]
  },
  practice: {
    title: "Sort these into two groups",
    after: 1,
    points: [
      ["Server state", "Orders, search results, the user's profile."],
      ["Client state", "Open tab, dark mode, text being typed."],
      ["Not sure?", "Ask: could another person or device change it?"]
    ]
  },
  senior: {
    layers: {
      title: "Problems with server data",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The list is old after adding an item", "Nothing was invalidated", "Invalidate the right key or tag"],
        ["Too many requests", "Data counts as stale immediately", "Set a sensible `staleTime`"],
        ["Two parts of the screen disagree", "Server data was copied into a slice", "Read both from the cache"],
        ["Page 1 shows data from page 2", "The page is missing from the key", "Include every input in the key"]
      ],
      note: "If a value changes the response, it belongs in the key."
    },
    groups: [["How to choose", [
      ["Already on Redux Toolkit", "RTK Query fits naturally and adds no extra library."],
      ["No Redux, or several frameworks", "TanStack Query."],
      ["Data loaded by the framework on the server", "You may need neither for simple pages."]
    ]]],
    measure: ["Number of requests for one page visit.", "How often users see a loading state for data they have already seen."],
    code: {
      lang: "js",
      src: "const age = 40;\nconst staleTime = 60;\nconsole.log(age < staleTime ? 'fresh: use the cache only' : 'stale: show it, then refetch');",
      see: "`fresh: use the cache only`. With a `staleTime` of 60 seconds, 40-second-old data needs no request."
    },
    add: "A strong answer starts with who owns the data, lists what a cache library handles, compares keys with tags, and chooses based on what the project already uses."
  },
  sources: [
    ["TanStack Query: Important Defaults", "https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults"],
    ["Redux Toolkit: RTK Query Overview", "https://redux-toolkit.js.org/rtk-query/overview"],
    ["Redux Toolkit: RTK Query Comparison", "https://redux-toolkit.js.org/rtk-query/comparison"]
  ],
  code: `// ---------- TanStack Query: name data with keys ----------
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

function useProducts(page) {
  return useQuery({
    queryKey: ['products', page],                  // every input is part of the name
    queryFn: () => getJson(\`/api/products?page=\${page}\`),
    staleTime: 60_000,                             // fresh for one minute
  });
}

function useAddProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (product) => postJson('/api/products', product),
    onSuccess: () => client.invalidateQueries({ queryKey: ['products'] }), // all pages
  });
}

// ---------- RTK Query: describe endpoints, connect them with tags ----------
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Product'],
  endpoints: (build) => ({
    getProducts: build.query({
      query: (page) => \`products?page=\${page}\`,
      providesTags: ['Product'],                   // this data is about products
    }),
    addProduct: build.mutation({
      query: (body) => ({ url: 'products', method: 'POST', body }),
      invalidatesTags: ['Product'],                // so load it again after this
    }),
  }),
});
export const { useGetProductsQuery, useAddProductMutation } = api;`,
  walk: [
    "In TanStack Query, the key contains the page, so each page is saved separately.",
    "`staleTime` says the list is fresh for one minute, which avoids needless requests.",
    "After a successful mutation, every key that starts with 'products' is marked out of date.",
    "In RTK Query, endpoints are described once, and the hooks are generated.",
    "`providesTags` and `invalidatesTags` connect the read and the write."
  ],
  blocks: {
    main: ["jsx", "The same feature in both libraries"],
    intro: "What you would have to write yourself with `useEffect`:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Plain fetch, and what is missing",
        src: "function Products({ page }) {\n  const [data, setData] = useState(null);\n  const [error, setError] = useState(null);\n\n  useEffect(() => {\n    let ignore = false;                 // needed to avoid an old response winning\n    fetch(`/api/products?page=${page}`)\n      .then((r) => r.json())\n      .then((d) => { if (!ignore) setData(d); })\n      .catch((e) => { if (!ignore) setError(e); });\n    return () => { ignore = true; };\n  }, [page]);\n  // Missing: cache, sharing between components, retries,\n  // refresh after a change, and showing old data while loading\n}",
        notes: ["This is fine for one small screen. With twenty screens, you would be writing your own query library."]
      },
      {
        lang: "js",
        title: "One request for three components",
        src: "let requests = 0;\nconst inFlight = new Map();\nfunction query(key) {\n  if (!inFlight.has(key)) { requests++; inFlight.set(key, { key }); }\n  return inFlight.get(key);\n}\nquery('products'); query('products'); query('products'); query('profile');\nconsole.log('asked 4 times, sent', requests, 'requests');",
        out: "asked 4 times, sent 2 requests",
        notes: ["Both libraries do this for you. It is called deduplication."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "owner", label: "Who owns the data? (0 = the browser, 1 = the server)", min: 0, max: 1, value: 1 },
      { id: "redux", label: "Already using Redux Toolkit? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (!v.owner) return "<b>Client state:</b> use <code>useState</code>, or a slice if many distant parts need it.";
      return v.redux
        ? "<b style='color:#4ade80'>RTK Query</b> fits best: same store, same DevTools, no extra library."
        : "<b style='color:#4ade80'>TanStack Query</b> fits best: it needs no Redux store.";
    }
  },
  exercises: [
    ["Server or client?", "A shopping cart saved in the user's account. Which kind of state is it?", "Can another device change it?", "Server state. The user might add an item on their phone. A cart kept only in this browser would be client state."],
    ["Missing key", "`queryKey: ['products']` with `?page=${page}` shows the wrong page. Fix it.", "What changes the response?", "Add the page: `['products', page]`."],
    ["Choose one", "A team has a large Redux Toolkit app and wants to remove its loading flags. What do you suggest?", "What do they already have?", "RTK Query, feature by feature. It uses the store they have, and they can delete old slices as they go."]
  ],
  myths: [
    ["Query libraries replace Redux completely.", "They replace the server data in it. Complex client state may still need a store."],
    ["Stale means wrong.", "It means 'may be out of date'. It can be shown while new data loads."],
    ["You should copy query results into a slice.", "This creates two versions. Read them from the cache."],
    ["RTK Query and TanStack Query refetch in the same way by default.", "TanStack Query refetches stale data on mount and focus. RTK Query reuses its cache until you ask or invalidate."],
    ["One of them is simply better.", "The right choice depends on whether you already use Redux Toolkit."]
  ],
  mistakes: [
    "Leaving an input out of the query key.",
    "Copying server data into Redux or `useState`.",
    "Invalidating everything after each change.",
    "Never deciding how long data should be fresh."
  ],
  say: "I start with who owns the data. Client state, like an open menu, belongs to the browser and is always correct. Server state is a copy of something the server owns, so it can become out of date, and other people can change it. Query libraries manage that copy: they cache it, share one request between components, show old data while refreshing, retry, and reload after a change. TanStack Query names data with keys, such as products and the page number, and after a mutation I invalidate the keys that changed. RTK Query is part of Redux Toolkit. I describe endpoints in one API object, get generated hooks, and connect reads and writes with tags. The defaults differ too: TanStack treats data as stale straight away, while RTK Query reuses its cache until it's invalidated. If the app already uses Redux Toolkit, I pick RTK Query. Otherwise I pick TanStack Query. In both cases I keep real client state separate and never copy server data into a slice.",
  follow: [
    "The short version: first decide who owns the data, then choose the tool.",
    ["What is the difference between stale and unused data?", "Stale data may be old but can still be shown. Unused data has no component reading it, and is deleted after a while."],
    ["How do you do an optimistic update?", "Change the cache before the request, keep the old value, and put it back if the request fails."],
    ["Can you use TanStack Query with Redux?", "Yes. Use it for server data and Redux for client state."],
    ["When do you need neither?", "When pages are loaded on the server by a framework and have little client-side fetching."]
  ],
  check: [
    ["What makes state 'server state'?", "The real version is on the server, and your app holds a copy."],
    ["How does RTK Query know what to reload after a mutation?", "The mutation invalidates tags, and queries that provide those tags are fetched again."]
  ],
  quiz: [
    ["What belongs in a TanStack query key?", "Every value that changes the response."],
    ["What is deduplication?", "Sending one request when several components ask for the same data."],
    ["What does invalidating mean?", "Marking cached data as out of date, so it is loaded again."],
    ["Which library is part of Redux Toolkit?", "RTK Query."]
  ],
  keys: [
    "Server state is a copy that can become out of date.",
    "Query libraries cache, share, refresh and retry.",
    "TanStack uses keys. RTK Query uses endpoints and tags.",
    "Choose by what the project already uses."
  ],
  moreKeys: ["Never copy server data into a slice.", "Decide freshness on purpose."],
  rule: "Ask who owns the data before you decide where to keep it.",
  portal: {
    good: [
      "Server state is a copy owned by the server: it needs caching, freshness and refetching. Client state is owned by the browser.",
      "TanStack Query invalidates by key and needs no Redux. RTK Query invalidates by tag and fits apps that already use Redux Toolkit.",
      "Keep client state separate and never copy query results into a slice."
    ],
    code: { lang: "js", tags: ["redux", "data fetching", "caching"], src: "// TanStack Query\nclient.invalidateQueries({ queryKey: ['products'] });\n// RTK Query\ninvalidatesTags: ['Product']" }
  }
});
