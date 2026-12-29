(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tanstack-query-basics', {
    schema: 3,
    id: 'tanstack-query-basics',
    track: 'react',
    order: 42,
    level: 'Easy',
    title: 'TanStack Query basics: fetch, cache and update server data in React',
    concepts: ['react', 'data-fetching', 'caching'],
    verified: '2026-12-29',
    goal: 'After this guide you can load data with useQuery, explain query keys, stale data and background refetching, and update the screen after a change with useMutation and invalidation.',
    ask: ['What problem does TanStack Query solve that `useEffect` plus `fetch` does not?', 'What is a **query key**, and why must it contain every input?', 'What do **stale** and **fresh** mean, and when does it fetch again?', 'How do you refresh a list after you saved something?'],
    plain: 'I fetch data in `useEffect` and keep it in `useState`. Then I need loading flags, errors, retries, a cache, and a refresh after saving. Is there a simpler way?',
    start: {
      know: 'You know components, props, state and `useEffect`, and how `fetch` returns a promise.',
      need: 'Think of TanStack Query as a **shared memory for server data**. You say what you want with a key and how to get it with a function. The library decides when to fetch, keeps the answer, and tells every component that uses it.'
    },
    words: [
      ['Server state', 'Data that lives on a server, such as orders or products. Your app only holds a copy, which can be out of date.'],
      ['Query key', 'An array that names the data, such as `[\'orders\', userId]`. Same key, same cached data.'],
      ['Query function', 'The function that actually fetches the data and returns a promise.'],
      ['Stale', 'Data that may be out of date. Stale data is still shown, but it is fetched again at certain moments.'],
      ['Mutation', 'A change on the server, such as saving or deleting. Run with `useMutation`.'],
      ['Invalidate', 'Mark cached data as stale, so that it is fetched again.']
    ],
    big: [
      { figure: 'cache' },
      'Two components that ask for the same key share one request and one copy. The first one starts the fetch, the second one waits for the same answer.'
    ],
    lesson: [
      {
        title: 'What goes wrong with useEffect and fetch',
        body: [
          { word: ['Server state', 'It is not yours. Someone else can change it at any time. So your copy needs loading, errors, retries, caching and refreshing. Writing that by hand in every component is a lot of code, and easy to get wrong.'] },
          { code: { label: 'the hand-written way', lang: 'jsx', src: "function Orders({ userId }) {\n  const [data, setData] = useState(null);\n  const [error, setError] = useState(null);\n  const [loading, setLoading] = useState(true);\n  useEffect(() => {\n    let ignore = false;\n    setLoading(true);\n    fetch(`/api/orders?user=${userId}`)\n      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })\n      .then(d => { if (!ignore) setData(d); })\n      .catch(e => { if (!ignore) setError(e); })\n      .finally(() => { if (!ignore) setLoading(false); });\n    return () => { ignore = true; };\n  }, [userId]);\n  // and still: no cache, no retry, no refresh after saving\n}", notes: ['Every component that needs orders repeats this.', 'Two components on one page make two identical requests.'] } },
          { think: { q: 'The user switches to another tab for ten minutes and comes back. What does this component show?', a: 'The old orders from ten minutes ago. Nothing tells it to fetch again.' } }
        ]
      },
      {
        title: 'useQuery: say what and how',
        body: [
          { word: ['Query key', 'The name of the data. Put **every** input of the fetch in it, such as the user id or the page number. A new key means new data.'] },
          { word: ['Query function', 'Any function that returns a promise. It must throw on errors, because `fetch` does not throw for a 404 or 500 by itself.'] },
          { code: { label: 'orders.jsx', lang: 'jsx', src: "import { useQuery } from '@tanstack/react-query';\n\nasync function getOrders(userId) {\n  const r = await fetch(`/api/orders?user=${userId}`);\n  if (!r.ok) throw new Error('Request failed: ' + r.status);\n  return r.json();\n}\n\nfunction Orders({ userId }) {\n  const { data, isPending, isError, error } = useQuery({\n    queryKey: ['orders', userId],\n    queryFn: () => getOrders(userId),\n  });\n  if (isPending) return <p>Loading…</p>;\n  if (isError) return <p>Could not load: {error.message}</p>;\n  return <ul>{data.map(o => <li key={o.id}>{o.total}</li>)}</ul>;\n}", notes: ['**`isPending`** is true while there is no data yet.', 'When `userId` changes, the key changes, and the right orders load. An old answer can never overwrite a new one.'] } },
          { think: { q: 'A teammate writes `queryKey: [\'orders\']` and uses `userId` inside `queryFn`. What goes wrong when the user changes?', a: 'The key is the same for every user, so the cached orders of the first user are shown for the second. Every input belongs in the key.' } }
        ]
      },
      {
        title: 'Stale and fresh, and when it fetches again',
        body: [
          { word: ['Stale', 'By default, cached data counts as stale at once. It is still shown immediately, and fetched again in the background when a component using it appears, when the window gets focus again, or when the network comes back.'] },
          { stepper: 'swr' },
          { table: { title: 'Settings you will meet first', head: ['Setting', 'Default', 'Means'], rows: [['`staleTime`', '0', 'how long data counts as fresh, with no refetch'], ['`gcTime`', '5 minutes', 'how long unused data stays in the cache'], ['`retry`', '3 tries', 'failed requests are tried again with growing pauses'], ['`refetchOnWindowFocus`', 'on', 'fetch stale data again when the tab is used again']] } },
          { play: { id: 'fresh', title: 'Try it: when does it fetch again?', task: 'Set `staleTime` to 60000 and run again. Which visits fetch now?', js: "// A small model of the rule. Times are in milliseconds.\nconst staleTime = 0;\nlet fetchedAt = null, fetches = 0;\n\nfunction visit(now, reason) {\n  const fresh = fetchedAt !== null && now - fetchedAt < staleTime;\n  if (fetchedAt === null || !fresh) { fetches++; fetchedAt = now; console.log(now, reason, '-> fetch'); }\n  else console.log(now, reason, '-> use cache only');\n}\n\nvisit(0, 'list mounts');\nvisit(5000, 'second component mounts');\nvisit(30000, 'window focus');\nconsole.log('fetches:', fetches);" } },
          { think: { q: 'A list of countries never changes. Which setting do you change?', a: '`staleTime: Infinity`. Then the data stays fresh, and it is not fetched again while it is in the cache.' } }
        ]
      },
      {
        title: 'Change data with useMutation',
        body: [
          { word: ['Mutation', 'A change on the server. `useMutation` gives you `mutate` to start it, and flags such as `isPending` and `isError` to show its state.'] },
          { word: ['Invalidate', 'After the change, the cached list is out of date. `queryClient.invalidateQueries({ queryKey: [\'orders\'] })` marks every query whose key starts with `\'orders\'` as stale, and refetches the ones on screen.'] },
          { code: { label: 'add-order.jsx', lang: 'jsx', src: "import { useMutation, useQueryClient } from '@tanstack/react-query';\n\nfunction AddOrder({ userId }) {\n  const queryClient = useQueryClient();\n  const add = useMutation({\n    mutationFn: order => fetch('/api/orders', { method: 'POST', body: JSON.stringify(order) }),\n    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),\n  });\n  return (\n    <button disabled={add.isPending} onClick={() => add.mutate({ userId, item: 'phone' })}>\n      {add.isPending ? 'Saving…' : 'Add order'}\n    </button>\n  );\n}", notes: ['**`onSuccess`** runs after the server said yes. Then the list is fetched again.', '**`disabled={add.isPending}`** stops a double click from saving twice.'] } },
          { play: { id: 'prefix', title: 'Try it: which queries does an invalidate touch?', task: 'Invalidate `[\'orders\', 17]` instead. Which keys are marked now?', js: "const cached = [['orders', 17], ['orders', 23, { page: 2 }], ['products'], ['orders']];\n\n// A key matches when it starts with the same parts.\nconst startsWith = (key, prefix) => prefix.every((p, i) => JSON.stringify(key[i]) === JSON.stringify(p));\n\nconst target = ['orders'];\nfor (const key of cached) {\n  console.log(JSON.stringify(key), startsWith(key, target) ? 'stale, refetch if on screen' : 'untouched');\n}" } },
          { think: { q: 'Why invalidate `[\'orders\']` and not `[\'orders\', userId]`?', a: 'Keys match by their start. `[\'orders\']` refreshes every orders list, for any user or page. A narrower key is fine when you know exactly which list changed.' } }
        ]
      },
      {
        title: 'Set it up once',
        body: [
          'The cache lives in a `QueryClient`. Create it once, outside of components, and give it to the app with a provider:',
          { code: { label: 'main.jsx', lang: 'jsx', src: "import { QueryClient, QueryClientProvider } from '@tanstack/react-query';\n\nconst queryClient = new QueryClient();\n\ncreateRoot(document.getElementById('root')).render(\n  <QueryClientProvider client={queryClient}>\n    <App />\n  </QueryClientProvider>\n);", notes: ['Creating the client inside a component would make a new, empty cache on every render.', 'In server-rendered apps, create one client **per request** on the server, so users never share a cache.'] } },
          { think: { q: 'Is TanStack Query a replacement for Redux or Zustand?', a: 'Only for server data. Things like an open menu or a form draft are client state, and still belong in `useState` or a store.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Loading more pages', body: [
        '`useInfiniteQuery` keeps a list of pages and gives you `fetchNextPage`. It fits infinite scroll and "load more" buttons.'
      ] },
      { title: 'Optimistic updates', body: [
        'A mutation can change the cache before the server answers, so the screen updates at once, and roll back with `onError` if it fails.'
      ] },
      { title: 'Suspense', body: [
        '`useSuspenseQuery` lets a `<Suspense>` boundary show the loading state, so the component itself always has data.'
      ] }
    ],
    walk: [
      'A product page with a search box. The key holds the search text, so each search is cached on its own.',
      { lines: { title: 'search.jsx, line by line', lang: 'jsx', rows: [
        ['const [q, setQ] = useState(\'\');', 'The search text is client state.'],
        ['const query = useQuery({', 'Ask the cache for the results.'],
        ['  queryKey: [\'products\', { q }],', 'The text is part of the key. Typing "pen" again later shows the cached answer at once.'],
        ['  queryFn: () => searchProducts(q),', 'How to fetch when the cache has nothing usable.'],
        ['  enabled: q.length >= 2,', 'Do not search for one letter.'],
        ['  placeholderData: keepPreviousData,', 'Keep showing the last results while the new ones load, so the list does not flash empty.'],
        ['});', 'Read `query.data`, `query.isPending` and `query.isFetching` below.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Leaving an input of the fetch out of the query key.', right: 'Put every input in the key, or users see each other\'s cached data.' },
      { wrong: 'A query function that does not throw on HTTP errors.', right: 'Check `response.ok` and throw, or a 500 counts as success.' },
      { wrong: 'Creating the QueryClient inside a component.', right: 'Create it once outside, or the cache is lost on every render.' },
      { wrong: 'Copying query data into `useState`.', right: 'Read `data` directly. A copy goes out of date when the query refetches.' },
      { wrong: 'Forgetting to invalidate after a mutation.', right: 'Invalidate the affected keys in `onSuccess`, so lists show the change.' }
    ],
    say: [
      'TanStack Query manages server state: data that lives on a server and can change without us. I describe it with a query key and a query function, and the library fetches, caches, dedupes and retries.',
      'Every input of the fetch goes in the key. Data is stale right away by default, so it is shown from the cache and refetched in the background when a component mounts, the window regains focus, or the network reconnects. staleTime makes data fresh for longer, and gcTime decides when unused data is removed.',
      'Changes go through useMutation, and in onSuccess I invalidate the related keys so the lists refetch. Client state like an open dialog stays in React state.'
    ],
    follow: [
      ['What is the difference between `isPending` and `isFetching`?', '`isPending` means no data yet. `isFetching` is true during any request, also a background refetch while old data is shown.'],
      ['How do you share the cache between server and client in Next.js?', 'Prefetch on the server, dehydrate the cache into the page, and hydrate it on the client.'],
      ['How do you stop a query from running until you have an id?', 'Set `enabled: Boolean(id)`.'],
      ['What does structural sharing do?', 'If the new answer has the same content, the old objects are kept, so memoised components do not render again.']
    ],
    quiz: [
      ['What must every query key contain?', 'Every input of the fetch.'],
      ['What is the default `staleTime`?', '0, so data is stale right away.'],
      ['How long does unused data stay in the cache by default?', '5 minutes.'],
      ['How do you refresh a list after saving?', 'Invalidate its query key in `onSuccess` of the mutation.'],
      ['Does `fetch` throw on a 404?', 'No. The query function must check `ok` and throw.'],
      ['Is an open dialog server state?', 'No. It is client state.']
    ],
    takeaways: [
      'Server state is a copy that can go out of date. Let a library manage it.',
      'useQuery needs a query key with every input, and a query function that throws on errors.',
      'Stale data is shown at once and refetched in the background.',
      'useMutation plus invalidateQueries keeps lists up to date after changes.',
      'Create one QueryClient and keep client state in React.'
    ],
    figures: [
      {
        id: 'cache', viewBox: '0 0 360 170', title: 'One cache for many components',
        desc: 'Two components ask for the key orders 17. The cache makes one request to the server and gives both the same answer.',
        caption: 'Same key, one request, one shared copy.',
        svg: `${B(10, 20, 120, 46, 'f-blue', 'Orders list')}${B(10, 100, 120, 46, 'f-blue', 'Order count')}${A('M134 43 H170')}${A('M134 123 H170')}${B(174, 50, 90, 66, 'f-yellow', 'cache', "['orders', 17]")}${A('M268 83 H290')}${B(294, 58, 56, 50, 'f-green', 'API')}`
      }
    ],
    steppers: [
      {
        id: 'swr', viewBox: '0 0 360 130', title: 'Show the cache, fetch in the background',
        desc: 'First visit: loading, then data. Later visit: cached data at once, a background request, then new data replaces it quietly.',
        svg: frames([
          ['First time: nothing in the cache. The list shows Loading while the request runs.', `${B(20, 30, 140, 64, 'f-grey', 'list', 'Loading…')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'request', 'running')}`],
          ['The answer arrives, goes into the cache, and the list shows it.', `${B(20, 30, 140, 64, 'f-green', 'list', '3 orders')}${B(200, 30, 140, 64, 'f-blue', 'cache', '3 orders')}`],
          ['The user comes back to the tab. The stale copy is shown at once, and a request starts in the background.', `${B(20, 30, 140, 64, 'f-green', 'list', '3 orders')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'background', 'refetch')}`],
          ['The new answer has 4 orders. The cache and the list update without any loading spinner.', `${B(20, 30, 140, 64, 'f-green', 'list', '4 orders')}${B(200, 30, 140, 64, 'f-blue', 'cache', '4 orders')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['useeffect-deps-cleanup', 'effects and cleanup'], ['fix-fetch-race', 'why old answers can overwrite new ones']],
    related: ['rtk-query-vs-tanstack-query', 'tanstack-query-mfe', 'custom-hooks-debounce-fetch', 'choosing-state-management'],
    staff: [
      'Agree on a key naming scheme, such as one key factory per feature.',
      'Set staleTime per kind of data instead of leaving 0 everywhere.',
      'Create one QueryClient per request in server rendering.'
    ],
    sources: [
      ['TanStack Query: Important defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['TanStack Query: Query keys', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-keys'],
      ['TanStack Query: Invalidations from mutations', 'https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations']
    ],
    portal: {
      good: ['useQuery({ queryKey, queryFn }) fetches, caches, dedupes and retries. Every input goes in the key; data is stale at once and refetched on mount, focus and reconnect; gcTime is 5 minutes.', 'useMutation plus invalidateQueries refreshes lists after a change. One QueryClient, outside components; client state stays in React.'],
      code: { lang: 'jsx', tags: ['react', 'tanstack-query', 'data-fetching'], src: "const { data, isPending } = useQuery({\n  queryKey: ['orders', userId],\n  queryFn: () => getOrders(userId),\n});" }
    }
  });
})();
