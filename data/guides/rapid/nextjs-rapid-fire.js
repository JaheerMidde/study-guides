(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('nextjs-rapid-fire', {
    schema: 3,
    id: 'nextjs-rapid-fire',
    track: 'rapid',
    order: 13,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Next.js rapid-fire: 15 quick questions',
    concepts: ['next.js', 'server components', 'caching', 'revision'],
    goal: 'After this guide you can answer 15 short questions about Next.js and the App Router, each in about twenty seconds, for version 16.',
    ask: ['**Rendering:** CSR, SSR, SSG, ISR? What is a Server Component?', '**Files:** `page`, `layout`, `loading`, `error`? What does `proxy.ts` do?', '**Data:** Where do you fetch, and what is cached?', '**Changes:** What is a Server Action? `updateTag` or `revalidateTag`?', '**Quality:** Metadata, `<Image>`, hydration errors?'],
    plain: 'Many React jobs are Next.js jobs. The questions are often short, but the answers have changed with each version. Which answers are right today?',
    start: {
      know: 'You have worked through the guides on rendering, routing, caching and Server Actions.',
      need: 'Say your version: "In Next.js 16 …". Many articles describe older behaviour, above all of caching and `middleware`. The interviewer may have an older version in mind.'
    },
    words: [
      ['App Router', 'The newer router, in the folder `app`, built on Server Components.'], ['Server Component', 'A component that runs only on the server. Its code never reaches the browser.'], ['Client Component', 'A component with `"use client"`. It is rendered on the server into HTML and hydrated in the browser.'], ['RSC payload', 'The result of the Server Components as data, from which React builds the tree in the browser.'], ['Cache Components', 'The model of Next.js 16: nothing is cached unless `use cache` says so.'], ['Server Action', 'A function on the server that a form or a click can call.'], ['Hydration', 'React connects the finished HTML with its event handlers.'], ['Streaming', 'The server sends finished parts at once, and slow ones later.']
    ],
    big: [
      { figure: 'tree' },
      { table: { title: 'The 15 questions', head: ['Rendering and files', 'Data and changes', 'Quality'], rows: [['1. CSR, SSR, SSG, ISR', '6. Where to fetch', '11. Hydration mismatch'], ['2. Server Component', '7. What is cached', '12. Metadata and SEO'], ['3. `"use client"`', '8. Server Action', '13. `<Image>`, fonts'], ['4. `layout`, `loading`, `error`', '9. `updateTag`, `revalidateTag`', '14. Protecting pages'], ['5. `proxy.ts`', '10. Server Action or API route', '15. Going live']] } }
    ],
    lesson: [
      { title: 'Rendering: questions 1 to 3', body: [
        { think: { q: '1. CSR, SSR, SSG and ISR in one answer?', a: 'They differ in where and when the HTML is made. CSR: in the browser. SSR: on the server for each request. SSG: once at build time. ISR: cached and revalidated after a time or on a signal. I choose with two questions: who may see it, and how old may it be?' } },
        { word: ['Server Component', 'The default in the `app` folder. It can be `async` and read a database directly. It has no state, no effects and no events.'] },
        { word: ['RSC payload', 'What the browser gets instead of the code of the component.'] },
        { think: { q: '2. Is a Server Component the same as SSR?', a: 'No. SSR makes HTML out of components for the first load, and their code is still sent for hydration. A Server Component is never sent as code and never hydrated. Both work together: Client Components are still server-rendered into HTML on the first load.' } },
        { word: ['Client Component', 'Needed for state, effects, event handlers and browser APIs.'] },
        { think: { q: '3. Where do you put `"use client"`?', a: 'As far down as possible, at the small interactive part. It marks a border: everything that this file **imports** becomes client code too. Server Components can still be passed through as `children`. Props over the border must be serialisable, so no functions except Server Actions.' } }
      ] },
      { title: 'Files: questions 4 and 5', body: [
        { word: ['App Router', 'Folders are the address. Special files have fixed tasks.'] },
        { lines: { title: 'The files of one segment', lang: 'text', rows: [
          ['page.tsx', 'The page of this address.'],
          ['layout.tsx', 'The frame around it. Stays mounted while moving between its pages.'],
          ['loading.tsx', 'A Suspense fallback around the page.'],
          ['error.tsx', 'An error boundary. Must be a Client Component.'],
          ['not-found.tsx', 'Shown after `notFound()`.'],
          ['route.ts', 'An HTTP endpoint instead of a page.']
        ] } },
        { think: { q: '4. What do `loading.tsx` and `error.tsx` do behind the scenes?', a: '`loading.tsx` wraps the page in `Suspense`, so the layout is sent at once and the page is streamed later. `error.tsx` wraps it in an error boundary with a reset function. An error in the layout of the same segment is not caught by it, but by the one above.' } },
        { word: ['Streaming', 'The first bytes leave before all data are there. That is good for the time to first byte.'] },
        { think: { q: '5. What is `proxy.ts`?', a: 'It is the new name of `middleware.ts` since Next.js 16. It runs before a request reaches the pages: for redirects, rewrites and headers. I keep it quick. It may send people without a session to the login, but the real check happens where the data are read.' } }
      ] },
      { title: 'Data: questions 6 and 7', body: [
        { think: { q: '6. Where do you fetch data?', a: 'In the Server Component that needs them, directly with `await`. Requests that do not depend on each other start together with `Promise.all`, or each part gets its own `Suspense`. In the browser I fetch only what depends on interaction, for example with TanStack Query.' } },
        { play: { id: 'waterfall', title: 'Try it: one after another or together', wait: 900, task: 'Which version is a waterfall? Change it, and look at the time.', js: 'const load = (name, ms) => new Promise(r => setTimeout(r, ms, name));\nasync function slow() { const a = await load(\'user\', 60); const b = await load(\'orders\', 60); return [a, b]; }\nasync function fast() { return Promise.all([load(\'user\', 60), load(\'orders\', 60)]); }\n(async () => {\n  for (const f of [slow, fast]) {\n    const start = performance.now();\n    const result = await f();\n    console.log(f.name, result, performance.now() - start < 110 ? \'about 60 ms\' : \'about 120 ms\');\n  }\n})();' } },
        { word: ['Cache Components', 'Switched on with `cacheComponents: true`, which new apps have from the start. A function or component with `use cache` is cached, with `cacheLife` for the time and `cacheTag` for a label.'] },
        { think: { q: '7. What does Next.js cache by default?', a: 'It depends on the version. In 14, `fetch` was cached by default. Since 15 it is not. In 16 with Cache Components, everything is dynamic unless I write `use cache`. The arguments become part of the cache key. Personal data never go into this shared cache.' } }
      ] },
      { title: 'Changes: questions 8 to 10', body: [
        { word: ['Server Action', 'An async function with `"use server"`. In the network it is a POST request.'] },
        { think: { q: '8. What must every Server Action do first?', a: 'Treat itself as a public endpoint: anybody can send the request. So it checks the session, validates the input, and checks the permission for exactly this thing. Then it writes, invalidates the cache, and returns expected errors as values.' } },
        { think: { q: '9. `updateTag` or `revalidateTag`?', a: '`updateTag` in a Server Action: the entry expires at once, and the person sees their own change. `revalidateTag(tag, "max")` is for changes from outside, such as a webhook: visitors get the old version while the new one is being made. Always save first, and invalidate afterwards.' } },
        { think: { q: '10. Server Action or Route Handler?', a: 'A Server Action for changes from my own pages. A Route Handler, `route.ts`, for everybody else: phone apps, webhooks, files, or a public API. Both call the same function underneath, so rules exist only once.' } }
      ] },
      { title: 'Quality: questions 11 to 15', body: [
        { word: ['Hydration', 'React expects the same output in the browser as on the server.'] },
        { play: { id: 'hydrate', title: 'Try it: why do the two differ?', task: 'Which three usual causes does this small program contain? Make both renders equal.', js: 'const page = env => \'<p>\' + (env.window ? \'phone\' : \'unknown\') + \', \' + env.date.toLocaleDateString(env.locale) + \', \' + env.random + \'</p>\';\nconst date = new Date(2026, 11, 29);\nconst server = page({ window: false, date, locale: \'en-GB\', random: 4 });\nconst browser = page({ window: true, date, locale: \'en-US\', random: 9 });\nconsole.log(server); console.log(browser); console.log(\'same?\', server === browser);' } },
        { think: { q: '11. What causes a hydration mismatch, and how do you repair it?', a: 'The first render in the browser differs from the server HTML: `window` checks, dates with a local time zone, random values, invalid HTML, or a browser extension. I make the first render equal, and read browser values in an effect or with `useSyncExternalStore`. `suppressHydrationWarning` is only for one known text.' } },
        { think: { q: '12. How do you do metadata?', a: 'Export `metadata` or `generateMetadata` from a layout or page: title, description, canonical, Open Graph. They are merged from the outside in, but shallowly, so `openGraph` replaces the whole object. `sitemap.ts` and `robots.ts` make the two files for search engines.' } },
        { think: { q: '13. What does `<Image>` do for you?', a: 'It makes several sizes and modern formats, writes `srcset`, loads lazily and reserves the place through width and height, so nothing shifts. I must give a correct `sizes`, and the LCP image must load at once and not lazily. `next/font` hosts fonts myself and avoids a layout shift.' } },
        { think: { q: '14. How do you protect a page?', a: 'I check at the data: a small data access layer reads the session and returns only what this person may see. The proxy and the layout are only for comfort, since a layout is not rendered again on each navigation and an action can be called directly.' } },
        { think: { q: '15. What changes when you go live on several servers?', a: 'They must share the cache, run the same build, and have the same key for Server Actions. `NEXT_PUBLIC_` values are fixed at build time. After a release, old tabs still ask for old files, so I keep them or set a `deploymentId`.' } }
      ] }
    ],
    deeper: [
      { title: 'Pages Router questions', body: [
        'Many companies still have the `pages` folder. `getServerSideProps` corresponds to a dynamic Server Component, `getStaticProps` with `revalidate` to ISR, `getStaticPaths` to `generateStaticParams`, and `_app` to the root layout. Both routers can live in one project, which allows moving route by route.'
      ] },
      { title: 'params and cookies are promises', body: [
        'Since Next.js 15, `params`, `searchParams`, `cookies()` and `headers()` are asynchronous, so you write `const { id } = await params`. The reason: Next.js can prepare everything that does not depend on the request, and waits only where such a value is really read.'
      ] },
      { title: 'Prefetching', body: [
        '`<Link>` loads the next page when the link becomes visible, in production only. For dynamic pages it loads only the part up to the nearest loading state. So a click shows something at once. A page with 200 links can switch it off with `prefetch={false}`.'
      ] },
      { title: 'When not to use Next.js', body: [
        'An internal tool behind a login, without SEO and with an existing API, is simpler as an SPA with Vite. Next.js brings a server, a cache and rules that a team must understand. Saying this makes your other answers more believable.'
      ] }
    ],
    walk: [
      'A page that contains most of the 15 answers. Explain each line aloud:',
      { code: { label: 'app/products/[id]/page.tsx', lang: 'tsx', src: 'import { cacheLife, cacheTag } from \'next/cache\';\nimport { notFound } from \'next/navigation\';\nimport { Suspense } from \'react\';\nimport { AddToCart } from \'./add-to-cart\';                 // "use client"\n\nasync function getProduct(id: string) {\n  \'use cache\';\n  cacheLife(\'hours\');\n  cacheTag(\'product-\' + id);\n  return db.product.find(id);\n}\n\nexport async function generateMetadata({ params }) {\n  const product = await getProduct((await params).id);\n  return { title: product?.name };\n}\n\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);\n  if (!product) notFound();\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <AddToCart id={id} />\n      <Suspense fallback={<p>Loading stock…</p>}><Stock id={id} /></Suspense>\n    </main>\n  );\n}', notes: ['**`use cache`** with time and tag: shared by all visitors, so nothing personal goes in here.', '**`generateMetadata`** calls the same function. The result comes from the cache.', '**Only `AddToCart`** is sent as JavaScript.', '**`Stock` is dynamic** and is streamed, so it does not hold up the page.'] } }
    ],
    mistakes: [
      { wrong: '"Server Components are the new name for SSR."', right: 'SSR makes HTML. Server Components never send their code.' },
      { wrong: '`"use client"` at the top of the page.', right: 'At the smallest interactive part.' },
      { wrong: '"Next.js caches every `fetch`."', right: 'That was version 14. Name the version.' },
      { wrong: 'Checking the login only in `proxy.ts`.', right: 'Check at the data, in every action too.' }
    ],
    say: [
      'I choose the rendering mode per part of the page with two questions: who may see it, and how stale may it be?',
      'Server Components are the default. They fetch data close to where it is used and send no JavaScript. "use client" goes to the smallest interactive leaf.',
      'In Next.js 16, caching is explicit: use cache, cacheLife and cacheTag. After my own change I call updateTag, and for changes from outside revalidateTag.',
      'A Server Action is a public endpoint, so it validates input and checks the session and the permission every time.'
    ],
    follow: [
      ['How do you share state between Server and Client Components?', 'Server data go down as props. The state of the page that others should see goes into the URL. For state only in the browser, a provider as a Client Component in the layout, with `children` from the server.'],
      ['How do you find out why a page is slow?', 'First the time to first byte: slow data or a missing cache. Then the size of the client code with the bundle analyser. Then the LCP element: is it lazy, or does it wait for JavaScript?'],
      ['Can a Client Component render a Server Component?', 'Not by importing it. But it can receive one as `children` or as another prop, because the server has already rendered it.'],
      ['Which version do you use at work, and what would you change when upgrading?', 'Answer honestly. Typical steps: asynchronous `params`, the new name `proxy.ts`, and going through all places that relied on cached `fetch`. The official codemods do a part of it.']
    ],
    quiz: [
      ['What is the default in the `app` folder: Server or Client Component?', 'Server Component'],
      ['What is the new name of `middleware.ts`?', '`proxy.ts`'],
      ['What does `loading.tsx` create?', 'A Suspense boundary around the page.'],
      ['Which call shows the person their own change at once?', '`updateTag`'],
      ['What kind of request is a Server Action?', 'A POST request.'],
      ['What must be the same on server and browser?', 'The first render.']
    ],
    takeaways: [
      'Name the version.',
      'Server first, client at the leaves.',
      'Cache on purpose, with time and tag.',
      'Every action is public.',
      'Check permission at the data.'
    ],
    figures: [
      { id: 'tree', viewBox: '0 0 360 170', title: 'One page, two kinds of components', desc: 'Layout and page on the server, button in the browser, stock streamed.', caption: 'Green runs only on the server. Only the yellow part is sent as JavaScript.',
        svg: `${B(120, 4, 120, 38, 'f-green', 'layout')}${A('M180 44 V62')}${B(120, 66, 120, 38, 'f-green', 'page')}${A('M140 106 L80 126')}${A('M220 106 L280 126')}${B(10, 128, 140, 38, 'f-yellow', 'AddToCart')}${B(210, 128, 140, 38, 'f-green d-dash', 'Stock, later')}` }
    ],
    steppers: [
      { id: 'request', viewBox: '0 0 360 130', title: 'The way of a request', desc: 'proxy, cached shell, streamed parts, hydration.',
        svg: frames([['proxy', 'The request first meets `proxy.ts`: a redirect to the login, or on it goes.'], ['shell', 'The prepared part of the page is sent at once: layout, name, picture.'], ['stream', 'The slow part, the stock, follows on the same connection as soon as it is ready.'], ['hydrate', 'The browser loads the code of the Client Components and connects the button. Only now does it react.']].map(([s, t]) => [t, `${['proxy', 'shell', 'stream', 'hydrate'].map((x, i, l) => B(4 + i * 90, 40, 78, 46, x === s ? 'f-yellow' : i < l.indexOf(s) ? 'f-green' : 'f-grey', x) + (i < 3 ? A(`M${84 + i * 90} 63 H${91 + i * 90}`) : '')).join('')}`])) }
    ],
    after: [{ stepper: 'request' }],
    demos: [],
    prereqs: [['rendering-modes', 'CSR, SSR, SSG, ISR'], ['app-router-rendering', 'Server Components and streaming'], ['routing-and-proxy', 'files and `proxy.ts`'], ['caching-revalidation-next16', '`use cache` and tags'], ['server-actions-route-handlers', 'changing data'], ['nextjs-production', 'going live']],
    related: ['caching-revalidation-next16', 'server-vs-client-components', 'hydration-mismatch-production', 'auth-security-nextjs', 'react-rapid-fire', 'nextjs-production'],
    staff: ['Say what the framework costs: a server, a cache, upgrades.', 'Name the version in which something changed.', 'Have one story about a caching mistake.'],
    sources: [
      ['Next.js: Caching', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js: Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components'],
      ['Next.js: Proxy', 'https://nextjs.org/docs/app/getting-started/proxy'],
      ['Next.js: Upgrading to version 16', 'https://nextjs.org/docs/app/guides/upgrading/version-16']
    ],
    portal: { good: ['Server Components are the default and send no code; `"use client"` marks a border at the smallest interactive part. `loading` is Suspense, `error` a boundary, `proxy.ts` the former middleware.', 'Next.js 16 with Cache Components caches only with `use cache`, `cacheLife` and `cacheTag`. `updateTag` for your own change, `revalidateTag` for others. Every Server Action checks session, input and permission.'], code: { lang: 'tsx', tags: ['next.js', 'revision'], src: 'async function getProduct(id: string) {\n  \'use cache\';\n  cacheLife(\'hours\');\n  cacheTag(\'product-\' + id);\n  return db.product.find(id);\n}\n\n\'use server\';\nexport async function rename(id: string, form: FormData) {\n  const user = await requireUser();                 // who?\n  const name = NameSchema.parse(form.get(\'name\'));  // valid?\n  await db.product.renameIfOwner(id, user.id, name);// may they?\n  updateTag(\'product-\' + id);                       // save first, then invalidate\n}' } }
  });
})();
