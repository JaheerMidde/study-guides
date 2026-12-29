(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('rtk-query-vs-tanstack-query', {
    schema: 3,
    id: 'rtk-query-vs-tanstack-query',
    track: 'redux',
    order: 4,
    level: 'Medium',
    title: 'RTK Query versus TanStack Query: server state versus client state',
    concepts: ['redux', 'data fetching', 'caching', 'server state'],
    verified: '2026-12-29',
    goal: 'After this guide you can say what a query library does for you, write the same page with TanStack Query and with RTK Query, and choose one with a reason.',
    ask: ['What does such a library do that `fetch` in `useEffect` does **not** do?', 'When does each of them ask the server **again** by itself?', 'How does the list get up to date after a **change**?', 'How do you show something at once and take it **back** if it goes wrong?', 'Which one would you take, and **why**?'],
    plain: 'You load a list with `fetch` in `useEffect`, and it works. Then come the questions: loading twice, going back, out-of-date lists, errors. Two libraries solve all of this. What do they do, and which one do you take?',
    start: {
      know: 'You have loaded data with `fetch` and `useEffect`, and you know roughly what a Redux store is.',
      need: 'The most important idea comes before both libraries: data from the server and data of your page are **two different things**.'
    },
    words: [
      ['Server state', 'Data that belong to the server. You only have a copy.'], ['Client state', 'Data that belong only to your page.'], ['Cache', 'The place in which the copies are kept.'], ['Stale', 'Possibly out of date.'], ['Query', 'A question to the server that changes nothing.'], ['Mutation', 'A request that changes something on the server.'], ['Query key', 'The name of a question in TanStack Query.'], ['Tag', 'The label on an answer in RTK Query.'], ['Invalidate', 'Declaring a copy out of date, so that it is fetched again.'], ['staleTime', 'How long a copy is considered fresh.'], ['Endpoint', 'One described request in RTK Query.'], ['Optimistic', 'Showing the hoped-for result before the server answers.'],
      ['Deduplicate', 'Several components ask for the same data at the same time, and only one request is sent.']
    ],
    big: [
      { figure: 'owner' },
      { ordered: ['Sort: does it belong to the server or to the page?', 'Describe the question, and give it a name.', 'The library loads, keeps and shares the copy.', 'After a change, say which copies are now out of date.'] }
    ],
    lesson: [
      {
        title: 'Whose data is it?',
        body: [
          { word: ['Server state', 'Products, orders, users. Someone else can change them at any time. So your copy gets old, without you noticing.'] },
          { word: ['Client state', 'Which tab is open, what is in the input. Nobody else can change it, and it never gets old.'] },
          { word: ['Cache', 'A query library takes care of the first kind only: it keeps copies and makes sure that they do not get too old.'] },
          { table: { title: 'What you would otherwise write yourself', head: ['Problem', 'The library'], rows: [['three components need the same list', 'loads it once and shares it'], ['one goes back to the page', 'shows the copy at once, checks in the background'], ['an old answer comes late', 'ignores it'], ['the network fails', 'tries again, or shows the error'], ['nobody needs the copy any more', 'throws it away after a while']] } },
          { think: { q: 'Is the text that someone is typing into a form server state?', a: 'Not yet. It belongs to the page until it is sent. Only the saved version belongs to the server.' } }
        ]
      },
      {
        title: 'The same question in both',
        body: [
          { word: ['Query', 'Loading a list of products by category. First in TanStack Query:'] },
          { word: ['Query key', 'A list that is the name of the copy. **Everything** that changes the answer belongs in it.'] },
          { lines: { title: 'TanStack Query', lang: 'jsx', rows: [
            ['const { data, error, isPending } = useQuery({', 'Three answers: the data, an error, and "not there yet".'],
            ["  queryKey: ['products', category],", 'The name. Another category is another copy.'],
            ["  queryFn: () => getJson('/api/products?c=' + category),", 'How to fetch it. Must throw on an error.'],
            ['});', 'The end of `const { data, error, isPending } = useQuery`.']
          ] } },
          { word: ['Endpoint', 'In RTK Query you describe all requests in one place, and it makes a hook out of each:'] },
          { lines: { title: 'RTK Query', lang: 'jsx', rows: [
            ['const api = createApi({', 'One for the whole app.'],
            ["  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),", 'The beginning of all addresses.'],
            ['  endpoints: build => ({', 'The list of all questions and changes that this API knows.'],
            ['    products: build.query({', 'The endpoint is called "products".'],
            ["      query: category => 'products?c=' + category,", 'The argument becomes the name by itself.'],
            ['    }),', 'The end of `products: build.query`.'],
            ['  }),', 'The end of `endpoints: build =>`.'],
            ['});', 'The end of `const api = createApi`.'],
            ['const { data, error, isLoading } = api.useProductsQuery(category);', 'The finished hook.']
          ] } },
          { play: { id: 'share', title: 'Try it: a tiny cache', js: "const cache = new Map();\nlet requests = 0;\nconst fetchProducts = async category => { requests++; return category + ': Pen, Bag'; };\n\nfunction query(key, load) {\n  const name = JSON.stringify(key);\n  if (!cache.has(name)) cache.set(name, load());      // keep the promise, not only the answer\n  return cache.get(name);\n}\n\nasync function main() {\n  const answers = await Promise.all([\n    query(['products', 'office'], () => fetchProducts('office')),\n    query(['products', 'office'], () => fetchProducts('office')),\n    query(['products', 'school'], () => fetchProducts('school')),\n  ]);\n  console.log(answers);\n  console.log('requests:', requests);\n}\nmain();", task: 'Leave the category out of all three keys. What is wrong with the third answer now?' } },
          { think: { q: 'What happens if you forget `category` in the queryKey?', a: 'All categories share one copy. You choose "school" and see the office articles. This is the most common mistake.' } }
        ]
      },
      {
        title: 'When do they ask again?',
        body: [
          { word: ['Stale', 'Both show the copy at once. The difference is how quickly they consider it out of date.'] },
          { word: ['staleTime', 'In TanStack Query it is **0** at the beginning: a copy is out of date at once. So it checks in the background when a component appears, when someone comes back to the tab, and when the network is there again.'] },
          'RTK Query is calmer: a copy is good until you declare it out of date yourself, or until nobody has needed it for 60 seconds.',
          { table: { title: 'Without any settings', head: ['', 'TanStack Query', 'RTK Query'], rows: [['component appears again', 'copy + check', 'only the copy'], ['back to the tab', 'check', 'nothing'], ['request fails', '3 more tries', 'no more tries'], ['copy unused', 'gone after 5 min', 'gone after 60 s']] } },
          { stepper: 'life' },
          { think: { q: 'Someone complains: "TanStack Query loads all the time!" What do you say?', a: 'That is the default. Set a `staleTime` that fits the data: 30 seconds for products, one hour for a list of countries.' } }
        ]
      },
      {
        title: 'Changing something',
        body: [
          { word: ['Mutation', 'You add a product. Now the copy of the list is wrong.'] },
          { word: ['Invalidate', 'Do not repair the list by hand. Say that it is out of date, and the library fetches it again. In TanStack Query by the key:'] },
          { code: { label: 'TanStack Query', lang: 'jsx', src: "const client = useQueryClient();\nconst add = useMutation({\n  mutationFn: product => postJson('/api/products', product),\n  onSuccess: () => client.invalidateQueries({ queryKey: ['products'] }),\n});\n\nadd.mutate({ name: 'Book' });" } },
          '`[\'products\']` hits all keys that **begin** with it, so also `[\'products\', \'office\']`.',
          { word: ['Tag', 'In RTK Query you stick a label on the answer. The mutation says which label is now out of date:'] },
          { lines: { title: 'RTK Query, inside endpoints', lang: 'js', rows: [
            ['products: build.query({', 'An endpoint for reading.'],
            ['  query: category => \'products?c=\' + category,', 'The part of the address for this category.'],
            ['  providesTags: [\'Products\'],', 'The answer gets the label `Products`.'],
            ['}),', ''],
            ['addProduct: build.mutation({', 'An endpoint for changing.'],
            ['  query: product => ({ url: \'products\', method: \'POST\', body: product }),', 'The request: address, method and data.'],
            ['  invalidatesTags: [\'Products\'],', 'After success, everything with the label `Products` is outdated and is fetched again.'],
            ['}),', '']
          ] } },
          { demo: 0 },
          { think: { q: 'Why not simply add the new product to the list yourself?', a: 'The server may have sorted, filtered or changed it. By asking again you certainly get the truth. Repairing by hand is worth it only when it must look immediate.' } }
        ]
      },
      {
        title: 'Show it at once',
        body: [
          { word: ['Optimistic', 'With a "like" nobody wants to wait. So you show the result at once and correct it if the server says no. There are always the same four steps:'] },
          { lines: { title: 'TanStack Query', lang: 'jsx', rows: [
            ['async onMutate(id) {', 'Runs before the request.'],
            ["  await client.cancelQueries({ queryKey: ['products'] });", '1. Stop running requests, they would overwrite it.'],
            ["  const before = client.getQueryData(['products']);", '2. Remember the old copy.'],
            ["  client.setQueryData(['products'], list => like(list, id));", '3. Show the hoped-for result.'],
            ['  return { before };', 'Whatever is returned here is handed to `onError` as the third value.'],
            ['},', 'The end of `async onMutate(id)`.'],
            ['onError: (_error, _id, kept) =>', '4. Went wrong? Put the old one back.'],
            ["  client.setQueryData(['products'], kept.before),", 'Put the old list back.'],
            ["onSettled: () => client.invalidateQueries({ queryKey: ['products'] }),", 'And in any case ask for the truth.']
          ] } },
          'In RTK Query the same thing happens in `onQueryStarted` with `updateQueryData`, which gives you an `undo()` function.',
          { think: { q: 'With what should you not be optimistic?', a: 'With payments, bookings, and anything that is often refused. Showing "Paid" and taking it back destroys trust.' } }
        ]
      },
      {
        title: 'Waiting outside: Suspense',
        body: [
          'In every component stands the same: `if (isPending) return <Spinner />; if (error) return …`. With Suspense the component no longer cares. It is only drawn when the data is there:',
          { lines: { title: 'with useSuspenseQuery', lang: 'jsx', rows: [
            ['function Products() {', 'Knows only the good case.'],
            ["  const { data } = useSuspenseQuery({ queryKey: ['products'], queryFn: getProducts });", '`data` is **always** there. With TypeScript, too: no `undefined`.'],
            ['  return <List items={data} />;', 'Simply use it.'],
            ['}', 'The end.'],
            ['<ErrorBoundary fallback={<Problem />}>', 'Outside: what is shown on an error?'],
            ['  <Suspense fallback={<Skeleton />}><Products /></Suspense>', 'What is shown while waiting?'],
            ['</ErrorBoundary>', 'The end.']
          ] } },
          'This is only available in TanStack Query. RTK Query has no official hook for it so far.',
          { callout: { kind: 'warn', title: 'The trap: one after the other', paras: ['Two `useSuspenseQuery` in **one** component: the first one stops the drawing, so the second request only begins when the first is finished. Take `useSuspenseQueries`, or start both beforehand in the loader of the router.'] } },
          { play: { id: 'waterfall', title: 'Try it: one after the other', task: 'Put the two queries into two components side by side. What changes?', js: "const wait = { products: 300, user: 200 };                         // ms\n// useSuspenseQuery: the component is stopped at the first missing one, and starts again from the top\nfunction render(startAll) {\n  let time = 0; const there = new Set(), startedAt = {};\n  if (startAll) for (const name in wait) startedAt[name] = 0;\n  for (;;) {\n    const missing = Object.keys(wait).find(name => !there.has(name));\n    if (!missing) return time;\n    startedAt[missing] ??= time;\n    time = Math.max(time, startedAt[missing] + wait[missing]);\n    there.add(missing);\n  }\n}\nconsole.log('two hooks one below the other:', render(false), 'ms');\nconsole.log('both started beforehand:      ', render(true), 'ms');" } },
          { think: { q: 'Does useSuspenseQuery also stop when the data are only stale?', a: 'No. If there is a copy, it is shown at once and checked in the background. It only waits if there is nothing at all.' } }
        ]
      },
      {
        title: 'Which one do you take?',
        body: [
          'Both can do almost the same. So it is not decided by a list of features, but by **what is already there**:',
          { list: ['**Redux Toolkit is there and stays:** RTK Query. No new package, and everything is in the same DevTools.', '**No Redux:** TanStack Query. Nobody should bring in Redux only in order to load data.', '**Next.js with much server code:** perhaps neither. First load on the server.', '**Never both** in one app: two caches do not know each other.'] },
          { demo: 1 },
          'And what else belongs in Redux then? Much less than before. Often a `useState` or a small context is enough for what is left.',
          { think: { q: 'A colleague copies `data` from the query into a slice, "so that it is in Redux". What is the problem?', a: 'Then there are two copies, and only one is refreshed. Better call the hook wherever the data is needed. It does not load twice.' } }
        ]
      },
      {
        title: 'Keep the copies, and make the code yourself',
        body: [
          'Two more points where the libraries differ, and which are decisive in large projects:',
          '**Keeping the cache beyond a reload.** Normally everything is gone. For an app that is used on the train you want the last lists at once, even without a network.',
          { table: { title: 'The cache on the device', head: ['', 'TanStack Query', 'RTK Query'], rows: [
            ['how?', 'the package `persistQueryClient`, with `localStorage` or IndexedDB', '`redux-persist`, plus the function `extractRehydrationInfo`'],
            ['effort', 'ready to use', 'more to set up yourself'],
            ['changes without a network', 'mutations can wait and are sent later', 'you build it yourself']
          ] } },
          'Always store a **version number** along with it. If the shape of the data changes with a release, old copies must be thrown away. In TanStack Query this is called `buster`. And limit the age, for example 24 hours. And when someone signs out: delete everything.',
          '**Code from the description of the server.** If the server has an OpenAPI file, nobody has to write the questions by hand:',
          { table: { title: 'From OpenAPI to code', head: ['', 'RTK Query', 'TanStack Query'], rows: [
            ['tool', '`@rtk-query/codegen-openapi`, from the same team', 'several from other teams, for example `openapi-ts` or Orval'],
            ['what comes out?', 'all endpoints, hooks and types', 'types and functions, often finished query options too']
          ] } },
          'The advantage is not the saved typing. If the server renames a field, the generated types change at the next run, and TypeScript shows you **every** place. Without this you only notice it when a customer does.',
          { lines: { title: 'a run in the pipeline', lang: 'bash', rows: [
            ['npx @rtk-query/codegen-openapi openapi-config.ts', 'Reads the description and writes `api.generated.ts`.'],
            ['git diff --exit-code src/api.generated.ts', 'Is there a difference to what is in the repository? Then stop: someone has forgotten to run it.']
          ] } },
          'Never change the generated file by hand. Put your own additions, such as tags, into a second file with `enhanceEndpoints`.',
          { think: { q: 'The API has no OpenAPI file. What do you do?', a: 'Write the types by hand, and check the answers when they arrive, for example with Zod. Otherwise the types only claim something.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Deduplicate', 'Several components ask for the same data at the same time, and only one request is sent.'] }
    ],
    deeper: [
      { title: 'staleTime and gcTime', body: [
        '`staleTime`: how long a copy counts as fresh. `gcTime`: how long an **unused** copy is still kept. The first decides about asking again, the second about throwing away.'
      ] },
      { title: 'Loading in advance', body: [
        'When the mouse is over a link, already load the next page: `client.prefetchQuery(…)` or in RTK Query `usePrefetch`. After the click the copy is already there.'
      ] },
      { title: 'Endless lists', body: [
        'Both have something ready for it: `useInfiniteQuery` in TanStack Query, `build.infiniteQuery` in RTK Query. All pages together form one copy.'
      ] },
      { title: 'With server rendering', body: [
        'The server fills the cache and sends it along as text. The browser takes it over, so it need not load again. In TanStack Query this is done by `dehydrate` and `HydrationBoundary`.'
      ] }
    ],
    walk: [
      'The same small page twice: show products, and add one. First with TanStack Query. A helper that throws on errors belongs to it, because `fetch` does not do so with a 404:',
      { code: { label: 'with TanStack Query', lang: 'jsx', src: "import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';\n\nconst client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });\n\nasync function json(url, options) {\n  const res = await fetch(url, options);\n  if (!res.ok) throw new Error('Status ' + res.status);\n  return res.json();\n}\n\nfunction Products({ category }) {\n  const queryClient = useQueryClient();\n  const { data, error, isPending } = useQuery({\n    queryKey: ['products', category],\n    queryFn: () => json('/api/products?c=' + category),\n  });\n  const add = useMutation({\n    mutationFn: name => json('/api/products', {\n      method: 'POST',\n      headers: { 'content-type': 'application/json' },\n      body: JSON.stringify({ name, category }),\n    }),\n    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),\n  });\n\n  if (isPending) return <p role=\"status\">Loading …</p>;\n  if (error) return <p role=\"alert\">{error.message}</p>;\n  return (\n    <>\n      <ul>{data.map(p => <li key={p.id}>{p.name}</li>)}</ul>\n      <button disabled={add.isPending} onClick={() => add.mutate('Book')}>Add a book</button>\n    </>\n  );\n}\n// around the app: <QueryClientProvider client={client}>…</QueryClientProvider>" } },
      'And now with RTK Query. The description stands in one place, the component becomes shorter:',
      { code: { label: 'with RTK Query', lang: 'jsx', src: "import { configureStore } from '@reduxjs/toolkit';\nimport { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';\nimport { Provider } from 'react-redux';\n\nconst api = createApi({\n  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),\n  tagTypes: ['Products'],\n  endpoints: build => ({\n    products: build.query({\n      query: category => 'products?c=' + category,\n      providesTags: ['Products'],\n    }),\n    addProduct: build.mutation({\n      query: product => ({ url: 'products', method: 'POST', body: product }),\n      invalidatesTags: ['Products'],\n    }),\n  }),\n});\nconst { useProductsQuery, useAddProductMutation } = api;\n\nconst store = configureStore({\n  reducer: { [api.reducerPath]: api.reducer },\n  middleware: getDefault => getDefault().concat(api.middleware),   // easily forgotten\n});\n\nfunction Products({ category }) {\n  const { data, error, isLoading } = useProductsQuery(category);\n  const [add, { isLoading: adding }] = useAddProductMutation();\n\n  if (isLoading) return <p role=\"status\">Loading …</p>;\n  if (error) return <p role=\"alert\">Status {error.status}</p>;\n  return (\n    <>\n      <ul>{data.map(p => <li key={p.id}>{p.name}</li>)}</ul>\n      <button disabled={adding} onClick={() => add({ name: 'Book', category })}>Add a book</button>\n    </>\n  );\n}\n// around the app: <Provider store={store}>…</Provider>" } },
      { lines: { title: 'The differences', lang: 'text', rows: [
        ["queryKey: ['products', category]", 'You write the name yourself.'],
        ['useProductsQuery(category)', 'The name is made out of the endpoint and the argument.'],
        ['invalidateQueries', 'You say after the change which keys are out of date.'],
        ['invalidatesTags', 'It stands in the description, once for the whole app.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Copying the answer of the query into a slice or `useState`.', right: 'Call the hook wherever the data is needed.' },
      { wrong: "`['products']`, although the category changes the answer.", right: "`['products', category]`" },
      { wrong: '"It loads all the time!"', right: '`staleTime` is 0 by default. Choose one that fits the data.' },
      { wrong: 'Forgetting `api.middleware` in the store.', right: 'RTK Query needs both: the reducer and the middleware.' },
      { wrong: 'Optimistic without a way back.', right: 'Keep the old copy, and ask the server again in any case.' },
      { wrong: 'Several `useSuspenseQuery` one below the other.', right: 'They run one after the other. Take `useSuspenseQueries`, or start them in the loader.' },
      { wrong: 'Storing the cache on the device without a version.', right: 'After a release, old shapes meet new code. Store a version, and throw the old one away.' }
    ],
    say: [
      'I first ask who owns the data. What belongs to the server I have only as a copy, and it gets old. For this I take a query library. What belongs to the page goes into useState or a small store.',
      'Both deduplicate requests, show cached data first and remove unused entries. TanStack Query treats data as stale at once, and refetches when a component mounts and when someone comes back to the tab. RTK Query keeps it until a tag declares it out of date.',
      'After a change I do not repair the list but invalidate it: by key in TanStack Query, by tag in RTK Query.',
      'If Redux Toolkit is there and stays, I take RTK Query. Otherwise TanStack Query. Never both.'
    ],
    follow: [
      ['What is the difference between staleTime and gcTime?', '`staleTime` decides when it asks again, `gcTime` when an unused copy is thrown away.'],
      ['Would you write such a cache yourself?', 'For learning, yes. In a project no: sharing, late answers, retries, tidying up and focus together are a lot of work and many mistakes.'],
      ['How do you load something before it is needed?', 'With `prefetchQuery` or `usePrefetch`, for example when the mouse is over the link.'],
      ['Why must the queryFn throw on an error?', 'Because the library recognises an error only by that. `fetch` does not throw with a 404 or 500, so you have to look at `res.ok` yourself.'],
      ['What does `useSuspenseQuery` change?', '`data` is always there. Waiting and errors are handled outside, by `Suspense` and an error boundary. Watch out that several do not run one after the other.'],
      ['What would you gain from an OpenAPI file?', 'Generated types, hooks and endpoints. If the server changes something, TypeScript shows all places at the next run.']
    ],
    quiz: [
      ['What is server state?', 'Data that belong to the server. You have a copy that can get old.'],
      ['What belongs in a query key?', 'Everything that changes the answer.'],
      ['What is the default staleTime in TanStack Query?', '0: a copy is out of date at once.'],
      ['How does RTK Query know what is out of date?', 'By tags: `providesTags` and `invalidatesTags`.'],
      ['Which steps does an optimistic change have?', 'Stop, remember, show, put back on an error, and ask again.'],
      ['When do you take RTK Query?', 'When Redux Toolkit is already there and stays.'],
      ['What must be deleted when someone signs out?', 'The whole cache, also the copy that is stored on the device.']
    ],
    takeaways: [
      'Server data are a copy that gets old.',
      'Everything that changes the answer belongs in the key.',
      'Do not repair after a change, invalidate.',
      'TanStack Query checks often, RTK Query only when told.',
      'Redux there: RTK Query. Otherwise TanStack Query.'
    ],
    figures: [
      {
        id: 'owner', viewBox: '0 0 360 200', title: 'Two kinds of data',
        desc: 'Server state: products, orders, users, goes into a query library. Client state: open tab, typed text, dark mode, goes into useState or a small store.',
        caption: 'First sort, then choose the tool.',
        svg: `${B(6, 8, 168, 48, 'f-blue', 'server state', 'a copy, gets old')}${B(186, 8, 168, 48, 'f-yellow', 'client state', 'yours alone')}${T(90, 82, 'products, orders', 'd-dim d-small d-mid')}${T(90, 100, 'users, prices', 'd-dim d-small d-mid')}${T(270, 82, 'open tab, typed text', 'd-dim d-small d-mid')}${T(270, 100, 'dark or light', 'd-dim d-small d-mid')}${A('M90 112 V136')}${A('M270 112 V136')}${B(6, 140, 168, 48, 'f-green', 'query library')}${B(186, 140, 168, 48, 'f-green', 'useState', 'or a small store')}`
      }
    ],
    steppers: [
      {
        id: 'life', viewBox: '0 0 360 190', title: 'The life of a copy',
        desc: 'Loaded, then fresh for the staleTime, then out of date: shown and checked in the background, then unused, then thrown away.',
        svg: frames([[0, 'The copy is loaded for the first time. The user sees "Loading".'], [1, 'It is fresh for as long as staleTime says. Nobody asks the server.'], [2, 'It is out of date. It is still shown at once, but checked in the background.'], [3, 'No component needs it any more. It is still kept for a while, in case someone comes back.'], [4, 'gcTime is over. The copy is thrown away. Next time there is "Loading" again.']].map(([n, t]) => [t, [['loading', 'user waits', 'f-yellow'], ['fresh', 'no request', 'f-green'], ['out of date', 'shown, checked', 'f-yellow'], ['unused', 'still kept', 'f-blue'], ['gone', 'thrown away', 'f-red']].map(([a, b, c], i) => { const x = i < 3 ? 4 + i * 120 : 64 + (i - 3) * 124, y = i < 3 ? 20 : 108; return B(x, y, 112, 56, i === n ? c : 'f-grey', a, b); }).join('')]))
      }
    ],
    demos: [
      {
        title: 'Is the list right?',
        intro: 'Add a product and see what the list shows.',
        markup: `<div class="demo-controls"><label>After adding <select class="iv-s"><option value="0">do nothing</option><option value="1">invalidate</option></select></label><button type="button" class="iv-a">Add a product</button></div><div class="demo-stage"><p>on the server: <b class="iv-1">3</b> products</p><p>in your list: <b class="iv-2">3</b> products</p></div><p class="demo-readout iv-r" aria-live="polite">Both agree.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let s = 3, l = 3, t;
          $('.iv-a').addEventListener('click', () => { s++; G.put($('.iv-1'), s); clearTimeout(t); if (+$('.iv-s').value) { G.put($('.iv-r'), 'Declared out of date. The old list stays visible while it is fetched again …'); t = setTimeout(() => { l = s; G.put($('.iv-2'), l); G.put($('.iv-r'), 'The new list is here. It is what the server really has.'); }, 900); } else G.put($('.iv-r'), 'The list does not know anything about it. ' + (s - l) + ' missing.'); });
        },
        read: 'Invalidate also catches up on what was missed before.'
      },
      {
        title: 'Which one do you take?',
        intro: 'Describe the project.',
        markup: `<div class="demo-controls"><label>The app <select class="wo-s"><option value="0">has Redux Toolkit, and it stays</option><option value="1">has no Redux</option><option value="2">has old Redux that is to go</option><option value="3">is Next.js and mostly shows pages</option></select></label></div><div class="demo-stage"><b class="wo-o"></b></div><p class="demo-readout wo-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['RTK Query', 'No new package, the same DevTools, the same store.'], ['TanStack Query', 'You do not need a store in order to load data.'], ['TanStack Query', 'Otherwise you would build something new on what is supposed to go.'], ['First load on the server', 'A query library only for the parts that change in the browser.']];
          function draw() { const [o, r] = D[+$('.wo-s').value]; G.put($('.wo-o'), o); G.put($('.wo-r'), r); }
          $('.wo-s').addEventListener('change', draw); draw();
        },
        read: 'In the interview the reason counts more than the name.'
      }
    ],
    prereqs: [['redux-toolkit', 'the slice, the thunk and the store'], ['async-js', 'promises and waiting'], ['fix-fetch-race', 'what goes wrong with fetch by hand']],
    related: ['redux-toolkit', 'choosing-state-management', 'fix-fetch-race', 'tanstack-query-mfe', 'news-feed-client-data-layer'],
    staff: [
      'Have the age decided by those who know the consequences.',
      'No component writes a key by hand.',
      'For each kind of data, a day on which the old copy goes.',
      'Multiply before you ask on each focus.'
    ],
    sources: [
      ['TanStack Query: Important defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['TanStack Query: Optimistic updates', 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates'],
      ['TanStack Query: Comparison', 'https://tanstack.com/query/latest/docs/framework/react/comparison'],
      ['Redux Toolkit: RTK Query overview', 'https://redux-toolkit.js.org/rtk-query/overview'],
      ['Redux Toolkit: Cache behaviour', 'https://redux-toolkit.js.org/rtk-query/usage/cache-behavior'],
      ['Redux Toolkit: Automated re-fetching', 'https://redux-toolkit.js.org/rtk-query/usage/automated-refetching'],
      ['Redux Toolkit: Comparison with other tools', 'https://redux-toolkit.js.org/rtk-query/comparison']
    ],
    portal: {
      good: ['Server state = a copy that others change; client state = yours. Both libraries share requests, show the old copy first and tidy up. Defaults: TanStack staleTime 0 (asks on mount, focus, reconnect; 3 retries; keeps unused 5 min), RTK Query keeps until a tag invalidates (60 s unused, no focus refetch, no retry).', 'After a change: invalidate (key prefix / tag), do not patch by hand. Optimistic: cancel, keep old, write hoped-for, undo on error, always refetch. Never copy the answer into a slice. Redux Toolkit already there → RTK Query, otherwise TanStack Query, never both.'],
      code: { lang: 'jsx', tags: ['server state', 'caching', 'redux'], src: "// TanStack Query\nconst { data } = useQuery({\n  queryKey: ['products', category], queryFn: () => json('/api/products?c=' + category), staleTime: 30_000,\n});\nconst like = useMutation({\n  mutationFn: postLike,\n  async onMutate(id) {\n    await client.cancelQueries({ queryKey: ['products', category] });\n    const before = client.getQueryData(['products', category]);\n    client.setQueryData(['products', category], l => l?.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));\n    return { before };\n  },\n  onError: (_e, _id, kept) => client.setQueryData(['products', category], kept.before),\n  onSettled: () => client.invalidateQueries({ queryKey: ['products'] }),\n});\n\n// RTK Query\nconst api = createApi({\n  baseQuery: fetchBaseQuery({ baseUrl: '/api' }), tagTypes: ['Products'],\n  endpoints: b => ({\n    products: b.query({ query: c => 'products?c=' + c, providesTags: ['Products'] }),\n    addProduct: b.mutation({ query: p => ({ url: 'products', method: 'POST', body: p }), invalidatesTags: ['Products'] }),\n  }),\n});\n// store: reducer { [api.reducerPath]: api.reducer } AND middleware: g => g().concat(api.middleware)" }
    }
  });
})();
