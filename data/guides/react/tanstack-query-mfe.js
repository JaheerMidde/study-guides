(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tanstack-query-mfe', {
    schema: 3,
    id: 'tanstack-query-mfe',
    track: 'react',
    order: 31,
    level: 'Hard',
    title: 'Share TanStack Query state across micro-frontends without refetch storms or cache bloat',
    concepts: ['react', 'tanstack-query', 'micro-frontends', 'caching', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can let several small apps on one page share the same data, without asking for it several times and without disturbing each other.',
    ask: ['How many small apps are on one page, and do they really need the same data?', 'Do all use the same version of the library?', 'How fresh must the data be?', 'Who owns the data, that is, who decides about their shape?'],
    plain: 'A page consists of four small apps from four teams. All four show the balance of the customer. In the network tab the same request appears four times, and after a purchase only one of them shows the new amount. How do you put this in order?',
    start: {
      know: 'You know `useQuery` from TanStack Query, and that a website can consist of several apps (micro-frontends).',
      need: 'TanStack Query asks for the same thing only once, but only **within one cache**. If every app brings its own cache, none knows of the others. So: one cache for all, and clear rules about who may do what in it.'
    },
    words: [
      ['Micro-frontend', 'A small app that belongs to a larger page.'], ['Shell', 'The frame that loads the small apps.'], ['QueryClient', 'The cache of TanStack Query.'], ['Query key', 'The name of an entry in the cache.'], ['staleTime', 'How long data count as fresh.'], ['gcTime', 'How long an unused entry is kept.'], ['Invalidate', 'Say: this is out of date, fetch it again.'], ['Refetch storm', 'Many requests for the same thing in a short time.'], ['Contract', 'What several teams have agreed on.'],
      ['Devtools', 'A window that shows each entry of the cache, its age and who uses it.'],
      ['Persist', 'Store the cache on the device, so that it is still there after reloading.']
    ],
    big: [
      { figure: 'one' },
      { ordered: ['Count: who asks how often?', 'One cache for all.', 'Hand it over safely.', 'The two times.', 'Each key has an owner.', 'Keep it small, and know when not to share.'] }
    ],
    lesson: [
      {
        title: 'First count',
        body: [
          { word: ['Micro-frontend', 'Each team builds and releases its own app: search, cart, account, offers.'] },
          { word: ['Shell', 'The frame that loads them all onto one page.'] },
          { word: ['QueryClient', 'The place where TanStack Query keeps all answers. If two components ask for the same thing, it asks only once:'] },
          { play: { id: 'dedupe', title: 'Try it: one cache or four?', js: "let requests = 0;\nconst load = async () => { requests++; return { balance: 500 }; };\n\nfunction createClient() {                         // tiny version\n  const cache = new Map();\n  return { fetch(key, f) { if (!cache.has(key)) cache.set(key, f()); return cache.get(key); } };\n}\n\nconst apps = ['search', 'cart', 'account', 'offers'];\n\napps.forEach(() => createClient().fetch('balance', load));      // each one its own\nconsole.log('four clients:', requests, 'requests');\n\nrequests = 0;\nconst shared = createClient();\napps.forEach(() => shared.fetch('balance', load));\nconsole.log('one client:  ', requests, 'request');", task: 'After a purchase the cart app sets the balance to 380. What do the others show in the first case?' } },
          { word: ['Refetch storm', 'And it gets worse: by default each app fetches again when the window receives the focus again. So four requests with each change of tab.'] },
          { think: { q: 'Which of the two damages is the worse one: four requests or different amounts?', a: 'The different amounts. Four requests are wasteful. But a customer who sees 500 and 380 at the same time trusts neither.' } }
        ]
      },
      {
        title: 'One cache, made by the shell',
        body: [
          'So the shell makes **one** `QueryClient` and gives it to every app. But how?',
          'The obvious idea: the shell puts a `QueryClientProvider` around everything, and the apps simply use `useQuery`. This often fails, for two reasons:',
          { ordered: ['An app has its **own React root** (`createRoot`). Context does not reach across it.', 'An app brings its **own copy** of the library. Its `useQuery` looks for another context.'] },
          'The message is then: "No QueryClient set". So hand it over **explicitly**, as an argument when starting:',
          { code: { label: 'app cart, its entrance', lang: 'jsx', src: "import { createRoot } from 'react-dom/client';\nimport { QueryClient, QueryClientProvider } from '@tanstack/react-query';\n\nexport function mount(element, { client = new QueryClient() } = {}) {\n  const root = createRoot(element);\n  root.render(\n    <QueryClientProvider client={client}>\n      <Cart />\n    </QueryClientProvider>,\n  );\n  return () => root.unmount();\n}" } },
          { lines: { title: 'And the shell', lang: 'js', rows: [
            ['const client = new QueryClient();', 'One for the whole page.'],
            ["const stop = cart.mount(document.querySelector('#cart'), { client });", 'Handed over, not hoped for.']
          ] } },
          { think: { q: 'What is `client = new QueryClient()` in the parameter for?', a: 'So the app also runs alone: while developing, in tests, and on a page without a shell.' } }
        ]
      },
      {
        title: 'The two times',
        body: [
          'These two are confused all the time, although they do quite different things:',
          { word: ['staleTime', 'How long do data count as **fresh**? As long as they are fresh, nobody asks again. Default: **0**, that is, out of date at once.'] },
          { word: ['gcTime', 'How long does an entry remain that **nobody uses** any more? Default: 5 minutes. It decides about memory and not about requests.'] },
          { stepper: 'times' },
          'So against a storm `staleTime` helps. Choose it for each kind of data: the balance perhaps 30 seconds, a list of cities one day.',
          { word: ['Invalidate', 'And if you know that something has changed, for example after a purchase, do not wait for the time: `client.invalidateQueries({ queryKey: [\'balance\'] })`. Then all four apps fetch it, with **one** request.'] },
          { demo: 0 },
          { think: { q: 'Why not simply `staleTime: Infinity`, then there are never any storms?', a: 'Then nobody notices if the balance is changed on another device. After your own changes one invalidates, but for other people\'s changes one needs a time.' } }
        ]
      },
      {
        title: 'Each key has an owner',
        body: [
          { word: ['Query key', 'The name of an entry, for example `[\'balance\']`. In a shared cache a danger lies here: two teams use the same name for different things.'] },
          { play: { id: 'clash', title: 'Try it: the same name, another shape', js: "const cache = new Map();\n\n// team Account stores an object\ncache.set('balance', { amount: 500, currency: 'INR' });\nconst accountShows = () => cache.get('balance').amount.toFixed(2);\nconsole.log('account:', accountShows());\n\n// team Offers copied only the NAME and stores a number\ncache.set('balance', 500);\ntry { console.log('account:', accountShows()); }\ncatch (error) { console.log('account crashes:', error.message); }", task: 'Whose code is wrong, and whose app is broken? That is what makes such mistakes so annoying.' } },
          { word: ['Contract', 'So name, loading function and times belong together, and to **one** team. It publishes a small package, and all the others import it:'] },
          { lines: { title: '@shop/balance (package of team Account)', lang: 'js', rows: [
            ['import { queryOptions } from \'@tanstack/react-query\';', '`queryOptions` changes nothing in the program. It helps TypeScript and the editor.'],
            ['export const balanceQuery = () => queryOptions({', 'The package exports the finished query. It is a function, so each app gets its own object.'],
            ['  queryKey: [\'account\', \'balance\'],', 'First the team, then the thing. So two teams never use the same key by accident.'],
            ['  queryFn: async ({ signal }) => {', 'How the balance is loaded.'],
            ['    const answer = await fetch(\'/api/balance\', { signal });', 'The request, which can be cancelled.'],
            ['    if (!answer.ok) throw new Error(\'balance answered \' + answer.status);', 'A clear message with the name of the thing.'],
            ['    return answer.json();', 'The amount and the currency.'],
            ['  },', ''],
            ['  staleTime: 30_000,', 'For 30 seconds the answer counts as fresh, and nobody asks again.'],
            ['});', '']
          ] } },
          'Everybody then writes only `useQuery(balanceQuery())`. Nobody writes the key by hand.',
          { think: { q: 'How does team Account change the shape of the answer?', a: 'As with an API: a new key such as `[\'account\', \'balance\', \'v2\']` in a new version of the package. The old one remains until all have changed over.' } }
        ]
      },
      {
        title: 'Look into the cache: the devtools',
        body: [
          '"The balance is wrong in one app." Do not guess, look.',
          { word: ['Devtools', 'A small window in the page. It shows each entry of the cache: key, state, age, and how many components are using it.'] },
          { lines: { title: 'Switch them on in the shell only', lang: 'jsx', rows: [
            ["const Devtools = lazy(() => import('@tanstack/react-query-devtools').then(m => ({ default: m.ReactQueryDevtools })));", 'Loaded only when needed. So no visitor pays for it.'],
            ['{showDevtools && (', 'For example with `?debug=query`, or only in development.'],
            ['  <Suspense fallback={null}>', 'No spinner for a tool.'],
            ['    <Devtools client={client} />', 'Hand over the client explicitly. Otherwise it looks for its own context and finds nothing or the wrong one.'],
            ['  </Suspense>', 'The end of the waiting place.'],
            [')}', 'The end.']
          ] } },
          'What do you read from it?',
          { table: { title: 'Look and diagnosis', head: ['You see …', 'Meaning'], rows: [
            ["two entries, `['balance']` and `['account','balance']`", 'two teams, two keys. That is why the amounts differ.'],
            ['**two windows** of the devtools, or an empty one', 'there are two clients on the page'],
            ['an entry with 0 observers and age 40 minutes', 'nobody uses it any more, `gcTime` is large'],
            ['one entry that is always "fetching"', 'something invalidates it in a circle'],
            ["300 entries `['offers', …]`", 'a key that is too fine']
          ] } },
          'You can also build a small overview yourself. This is useful on the live page, where there are no devtools:',
          { play: { id: 'look', title: 'Try it: whose entries are there?', task: 'Add 200 entries of the search. Which line would you report as an alarm?', js: "const cache = [                                        // as from client.getQueryCache().getAll()\n  { key: ['account', 'balance'], observers: 4, ageMs: 9_000 },\n  { key: ['cart', 'items'], observers: 1, ageMs: 2_000 },\n  { key: ['balance'], observers: 1, ageMs: 61_000 },\n  ...Array.from({ length: 60 }, (_, i) => ({ key: ['offers', 12.9 + i / 1000], observers: i ? 0 : 1, ageMs: i * 1000 })),\n];\nconst owners = new Set(['account', 'cart', 'offers']);\nconst sum = {};\nfor (const q of cache) {\n  const team = owners.has(q.key[0]) && typeof q.key[1] !== 'undefined' ? q.key[0] : 'NO OWNER: ' + JSON.stringify(q.key);\n  (sum[team] ??= { entries: 0, unused: 0 }).entries++;\n  if (!q.observers) sum[team].unused++;\n}\nfor (const [team, s] of Object.entries(sum)) console.log(team.padEnd(24), s.entries, 'entries,', s.unused, 'unused');" } },
          { think: { q: 'The devtools show nothing, although the app has data. Why?', a: 'They hang on another client. An app has made its own one, for example with the default in its `mount`. Hand over the client explicitly.' } }
        ]
      },
      {
        title: 'Keep the cache small',
        body: [
          'A page that is open all day collects a lot. The most frequent reason is a key that is **too fine**:',
          { lines: { title: 'How many entries arise?', lang: 'js', rows: [
            ["['offers', lat, lng]", 'On a map: a new entry for each millimetre of movement.'],
            ["['offers', lat.toFixed(1), lng.toFixed(1)]", 'Rounded: some dozen.'],
            ["['search', text]", 'One for each letter. Short `gcTime`, for example one minute.']
          ] } },
          'And on signing out, everything must go: `client.clear()`, and then load the page again. Otherwise components that are still there go on showing the old data.',
          { think: { q: 'Would it help simply to set `gcTime` to 0?', a: 'Then the entry is gone as soon as nobody shows it. Going back to a list would load everything again. Better use coarser keys.' } }
        ]
      },
      {
        title: 'Keep it over a reload: persisting',
        body: [
          'Someone loads the page again, in the underground, without a network. Everything empty. The cache lives only in the memory of the page. It can also be stored:',
          { word: ['Persist', 'At each change the cache is written as text into a store, `localStorage` or IndexedDB. When starting it is read, before the first request.'] },
          { lines: { title: 'In the shell, once for all', lang: 'jsx', rows: [
            ['const persister = createAsyncStoragePersister({ storage: window.localStorage });', 'From `@tanstack/query-async-storage-persister`. For more than a few hundred kB take IndexedDB.'],
            ['<PersistQueryClientProvider', 'From `@tanstack/react-query-persist-client`. Stands instead of the usual provider.'],
            ['  client={client}', 'The one client of the shell. Its `gcTime` must be **at least** as long as `maxAge`. Otherwise unused entries are deleted earlier, and the next saving writes the store without them.'],
            ['  persistOptions={{', 'The rules for storing.'],
            ['    persister,', 'Where to?'],
            ['    maxAge: 1000 * 60 * 60 * 24,', 'Throw away older ones. One day is the default.'],
            ['    buster: APP_VERSION,', 'If this text changes, the stored one is thrown away. So old shapes do not reach new code.'],
            ["    dehydrateOptions: { shouldDehydrateQuery: q => q.state.status === 'success' && q.queryKey[0] === 'catalogue' },", '**Only** this is stored. Not the balance, not the address.'],
            ['  }}', 'The end of the rules.'],
            ['>', 'The apps come in here.']
          ] } },
          "With several apps the line `buster` becomes difficult. **Whose** version is meant? If the account team changes the shape of its answer without the shell being released, the shell does not notice it, and old data reach new code. So put the version into the key itself: `['catalogue', 'v3', …]`.",
          { play: { id: 'persist', title: 'Try it: save, reload, read', task: 'Set `gcTime` to 5 minutes. What remains after the reload?', js: "const minute = 60_000;\nfunction save(cache, { now, gcTime, buster }) {              // unused entries have already left the cache\n  return { at: now, buster, queries: cache.filter(q => q.unusedFor < gcTime).map(q => q.key) };\n}\nfunction restore(saved, { now, maxAge, buster }) {\n  if (saved.buster !== buster) return 'thrown away: other version';\n  if (now - saved.at > maxAge) return 'thrown away: too old';\n  return saved.queries.join(', ') || 'empty';\n}\nconst cache = [{ key: 'catalogue v3', unusedFor: 0 }, { key: 'cities', unusedFor: 20 * minute }];\nconst day = 1440 * minute;\nconst later = { now: 30 * minute, maxAge: day, buster: '41' };\nconsole.log('gcTime one day:   ', restore(save(cache, { now: 0, gcTime: day, buster: '41' }), later));\nconsole.log('gcTime 10 minutes:', restore(save(cache, { now: 0, gcTime: 10 * minute, buster: '41' }), later));\nconsole.log('new version:      ', restore(save(cache, { now: 0, gcTime: day, buster: '41' }), { ...later, buster: '42' }));" } },
          'And the most important rule: what is stored on the device, the next person at this device can read. So only store harmless things, by a list of what is **allowed**. When signing out, `client.clear()` and `persister.removeClient()`.',
          { think: { q: 'After reloading, does the page show old data as if they were new?', a: 'It shows them at once, but they carry their old time. If they are older than `staleTime`, they are fetched again in the background.' } }
        ]
      },
      {
        title: 'When not to share',
        body: [
          'A common cache ties the teams together. It is not always worth it:',
          { list: ['**Outside** apps from other companies: they must not be able to read everything.', 'Different **main versions** of the library: the inside of the client may be different.', 'Apps that share no data at all.'] },
          'In these cases each one keeps its own cache. You only pass on a small message: "The balance has changed." Each app then decides itself what it fetches again.',
          { code: { label: 'message instead of a shared cache', lang: 'js', src: "// after the purchase\nwindow.dispatchEvent(new CustomEvent('shop:changed', { detail: { what: 'balance' } }));\n\n// in each app\nwindow.addEventListener('shop:changed', event => {\n  if (event.detail.what === 'balance') client.invalidateQueries({ queryKey: ['balance'] });\n});" } },
          { demo: 1 },
          { think: { q: 'Would it not be simplest to pass the balance as a parameter from the shell?', a: 'With one value that everybody needs, that is a good idea. With ten, the shell has to know everything, and each team waits for it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Share the library as well', body: [
        'With Module Federation one enters React and TanStack Query as `singleton`. Then all use the same copy. Hand over the client anyway: it also works if someone brings another copy.'
      ] },
      { title: 'On the server', body: [
        'If the page is drawn on the server, there must be one client **per request**. Otherwise visitors see untrusted data.'
      ] },
      { title: 'Several tabs', body: [
        'Each tab has its own cache. With `broadcastQueryClient` they can be kept in step. Often "fetch again on focus" is enough.'
      ] },
      { title: 'Does HTTP caching not help?', body: [
        'It saves the transfer, but each app still has its own state. After a purchase nobody would hear of the change.'
      ] }
    ],
    walk: [
      'A test that puts four apps on one page and counts:',
      { code: { label: 'page.test.jsx', lang: 'jsx', src: "import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';\n\nlet requests = 0, amount = 500;\nconst balanceQuery = () => ({\n  queryKey: ['account', 'balance'],\n  queryFn: async () => { requests++; return { amount }; },\n  staleTime: 30_000,\n});\nfunction App({ name }) {\n  const { data } = useQuery(balanceQuery());\n  return <p>{name}: {data ? data.amount : '…'}</p>;\n}\nconst mount = (element, { client = new QueryClient() } = {}) => {\n  const root = createRoot(element);\n  root.render(<QueryClientProvider client={client}><App name={element.id} /></QueryClientProvider>);\n  return () => root.unmount();\n};\n\ntest('four apps, one request, the same amount everywhere', async () => {\n  document.body.innerHTML = '<div id=\"search\"></div><div id=\"cart\"></div><div id=\"account\"></div><div id=\"offers\"></div>';\n  const client = new QueryClient();\n  const places = [...document.querySelectorAll('div')];\n  await act(async () => { places.forEach(p => mount(p, { client })); });\n  await waitFor(() => expect(places.map(p => p.textContent)).toEqual(\n    ['search: 500', 'cart: 500', 'account: 500', 'offers: 500']));\n  expect(requests).toBe(1);\n\n  amount = 380;                                                      // a purchase\n  await act(() => client.invalidateQueries({ queryKey: ['account'] }));\n  await waitFor(() => expect(places.every(p => p.textContent.endsWith('380'))).toBe(true));\n  expect(requests).toBe(2);                                          // once more, for all\n});" } },
      { lines: { title: 'What it proves', lang: 'jsx', rows: [
        ['requests … toBe(1)', 'Four roots, one cache, one request.'],
        ["invalidateQueries({ queryKey: ['account'] })", 'Hits all keys that begin with `account`.'],
        ['endsWith(\'380\')', 'Nobody shows the old amount.']
      ] } },
      'The settings of the shell:',
      { code: { label: 'shell.js', lang: 'js', src: "export const client = new QueryClient({\n  defaultOptions: {\n    queries: {\n      staleTime: 10_000,            // no storm by default\n      gcTime: 5 * 60_000,\n      retry: (count, error) => count < 2 && error.status !== 401,\n    },\n  },\n});" } }
    ],
    mistakes: [
      { wrong: '"TanStack Query removes duplicates, so everybody may have a provider."', right: 'It does so only within one client.' },
      { wrong: 'Hoping that the provider of the shell reaches every app.', right: 'Hand over the client as an argument.' },
      { wrong: 'Confusing `gcTime` with "fresh".', right: '`staleTime` decides about requests, `gcTime` about memory.' },
      { wrong: 'Copying the key of another team.', right: 'Import its options.' },
      { wrong: 'Sharing the cache with outside apps.', right: 'A small message is enough.' },
      { wrong: '`gcTime` shorter than `maxAge` when persisting.', right: 'Unused entries leave the cache after `gcTime`, and with the next saving also the store. Make it at least as long.' },
      { wrong: 'Storing the whole cache on the device.', right: 'Balance and address then lie there for the next person. Only store what is on a list.' }
    ],
    say: [
      'TanStack Query asks only once, but only within one client. If each app brings its own, the same request goes out four times, and after a change only one is right.',
      'So the shell makes one client and hands it over to `mount`. The app puts its own provider around itself. This also works with several roots and several copies.',
      '`staleTime` prevents storms, `gcTime` limits the memory. After changes I invalidate.',
      'In a common cache each key is a contract. The team that owns the data publishes a package with name, loading function and times.'
    ],
    follow: [
      ['What if one app needs fresher data than the others?', 'It may give a shorter `staleTime` for itself. The entry stays the same, and the others profit from the fresher answer.'],
      ['How do you test an app without the shell?', '`mount(element)` without a client makes its own. In tests I hand over one with prepared data.'],
      ['How do you notice that it is getting worse again?', 'With the test above in the pipeline of the whole page, and with a number from live operation: requests per page view.'],
      ['What if a remote has an older version of the library?', 'Within one main version it mostly works, but I test it. With different main versions I do not share.'],
      ['How do you find out why two apps show different amounts?', 'In the devtools, with the shared client: are there two entries with different keys, or two clients? Both are visible at one glance.'],
      ['Would you store the cache on the device?', 'Only harmless, slowly changing data such as the catalogue. With an end date, a version in the key, and deleted when signing out.']
    ],
    quiz: [
      ['Within what are duplicate requests prevented?', 'Within one `QueryClient`.'],
      ['Why hand over the client and not trust the provider?', 'Own React roots and own copies do not see the context of the shell.'],
      ['What is the default of `staleTime`?', '0.'],
      ['What does `gcTime` decide?', 'How long unused entries stay in memory.'],
      ['Who writes the query key?', 'Only the team that owns the data.'],
      ['When do you not share the cache?', 'With outside apps, or with different main versions.'],
      ['What does `buster` do when persisting?', 'If its text differs from the stored one, the stored cache is thrown away.']
    ],
    takeaways: [
      'One cache, made by the shell.',
      'Hand it over, do not hope.',
      'staleTime for requests, gcTime for memory.',
      'Every key belongs to one team.',
      'Coarse keys keep it small.'
    ],
    figures: [
      {
        id: 'one', viewBox: '0 0 360 200', title: 'Four caches or one?',
        desc: 'Left: four apps, each asks the server. Right: four apps use one client, one request.',
        caption: 'On the right a change also reaches everybody at once.',
        svg: `${T(84, 16, 'each its own', 'd-dim d-small d-mid')}${[0, 1, 2, 3].map(i => B(4, 26 + i * 42, 76, 34, 'f-red', ['search', 'cart', 'account', 'offers'][i]) + A(`M80 ${43 + i * 42} L112 ${92 + i * 10}`)).join('')}${B(116, 82, 60, 48, 'f-grey', 'API')}${T(272, 16, 'one for all', 'd-dim d-small d-mid')}${[0, 1, 2, 3].map(i => `<rect class="f-green" x="188" y="${26 + i * 42}" width="36" height="34" rx="6"/>` + A(`M224 ${43 + i * 42} L238 ${92 + i * 9}`)).join('')}${B(242, 82, 54, 48, 'f-yellow', 'client')}${A('M296 106 H310')}${B(314, 82, 42, 48, 'f-grey', 'API')}`
      }
    ],
    steppers: [
      {
        id: 'times', viewBox: '0 0 360 160', title: 'The life of an entry',
        desc: 'Loaded: fresh for staleTime 30 s, no requests. Then stale: next occasion fetches. Nobody uses it: gcTime runs, after 5 min deleted.',
        svg: frames([[0, 'The answer has just arrived. For 30 seconds it counts as fresh: nobody asks again (staleTime).'], [1, 'After that it is out of date. It is still shown, but the next occasion fetches it again in the background.'], [2, 'No component shows it any more. Now the other clock begins to run (gcTime).'], [3, 'Five minutes without anybody: the entry is deleted.']].map(([n, t]) => [t, `${['fresh', 'stale', 'unused', 'deleted'].map((s, i) => B(4 + i * 90, 34, 82, 50, i === n ? ['f-green', 'f-yellow', 'f-grey', 'f-red'][i] : 'f-grey d-dash', s)).join('')}${T(90, 116, 'staleTime: ask again?', 'd-dim d-small d-mid')}${T(270, 116, 'gcTime: keep it?', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'How many requests in ten minutes?',
        intro: 'The customer changes the tab once a minute.',
        markup: `<div class="demo-controls"><label>Apps on the page <input type="range" class="rq-a" min="1" max="8" value="4"></label><label><input type="checkbox" class="rq-s"> one common client</label><label>staleTime <select class="rq-t"><option value="0">0</option><option value="2">2 minutes</option><option value="5">5 minutes</option><option value="999">Infinity</option></select></label></div><div class="demo-stage"><b class="rq-o"></b></div><p class="demo-readout rq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = +$('.rq-a').value, s = $('.rq-s').checked, t = +$('.rq-t').value; let n = 1, last = 0; for (let m = 1; m <= 10; m++) if (m - last >= t && t < 999) { n++; last = m; } G.put($('.rq-o'), n * (s ? 1 : a) + ' requests'); G.put($('.rq-r'), t === 999 ? 'Quiet, but changes from another device are never seen.' : s ? 'All apps use the same answer.' : a > 1 ? 'Each app asks for itself, ' + a + ' times the same thing.' : 'With a single app there is nothing to share.'); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Both measures multiply. From the beginning to one client with two minutes it is about a seventh.'
      },
      {
        title: 'Share or not?',
        intro: 'Describe the two apps.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sn-d" checked> need the same data</label><label><input type="checkbox" class="sn-o" checked> from our own company</label><label><input type="checkbox" class="sn-v" checked> same main version of the library</label></div><div class="demo-stage"><b class="sn-r"></b></div><p class="demo-readout sn-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const d = $('.sn-d').checked, o = $('.sn-o').checked, v = $('.sn-v').checked; G.put($('.sn-r'), !d ? 'Each its own cache' : !o ? 'Own caches, only what is necessary as a parameter' : v ? 'One common client' : 'Own caches and a small message'); G.put($('.sn-t'), !d ? 'There is nothing to share, so no ties either.' : !o ? 'In a common cache the outside app could read everything, also addresses and orders.' : v ? 'With a package per team for the keys.' : '"The balance has changed": each app fetches it by itself. Later, when all have updated, share.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'A common cache is a common dependency. It has to be worth it.'
      }
    ],
    prereqs: [['zustand-cross-user-ssr-leak', 'why a cache at the top of a file is dangerous on the server'], ['react-context-rerenders', 'how a provider hands something down'], ['fix-fetch-race', 'what can go wrong with a request']],
    related: ['zustand-cross-user-ssr-leak', 'rtk-query-vs-tanstack-query', 'mfe-cross-communication', 'mfe-react-version-skew', 'memory-leak-8hr-retail-session'],
    staff: [
      'Put times into the options of the data owner, and not into the defaults of the shell.',
      'Every remote must be able to work with its own client, so that a new major version is possible step by step.',
      'On the server make one client per request, and in the browser load the page again at logout.',
      'Test the whole page: one request for the credit, and a limit for the number of entries.'
    ],
    sources: [
      ['TanStack Query Docs: Important Defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['TanStack Query Docs: Query Options', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-options'],
      ['TanStack Query Docs: Advanced Server Rendering', 'https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr'],
      ['TanStack Query Docs: broadcastQueryClient (Experimental)', 'https://tanstack.com/query/latest/docs/framework/react/plugins/broadcastQueryClient'],
      ['webpack Docs: ModuleFederationPlugin, sharing hints', 'https://webpack.js.org/plugins/module-federation-plugin/'],
      ['web.dev: Back/forward cache and sensitive data', 'https://web.dev/articles/bfcache']
    ],
    portal: {
      good: ['Requests are deduplicated only inside one `QueryClient`. The shell creates one and hands it to every app through `mount(element, { client })`, and the app wraps itself in its own provider. Context does not cross React roots or library copies.', '`staleTime` (default 0) decides about requests, `gcTime` about memory. After changes `invalidateQueries`. Each key belongs to one team, which publishes `queryOptions` as a package. Coarse keys. Do not share with outside apps or across main versions.'],
      code: { lang: 'jsx', tags: ['react', 'tanstack-query', 'micro-frontends'], src: "// package of the team that owns the data\nexport const balanceQuery = () => queryOptions({\n  queryKey: ['account', 'balance'],\n  queryFn: ({ signal }) => getJSON('/api/balance', { signal }),\n  staleTime: 30_000,\n});\n// every app: takes the client of the shell, or makes its own when it runs alone\nexport function mount(element, { client = new QueryClient() } = {}) {\n  const root = createRoot(element);\n  root.render(<QueryClientProvider client={client}><Cart /></QueryClientProvider>);\n  return () => root.unmount();\n}" }
    }
  });
})();
