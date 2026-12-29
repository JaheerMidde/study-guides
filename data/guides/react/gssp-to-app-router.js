(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('gssp-to-app-router', {
    schema: 3,
    id: 'gssp-to-app-router',
    track: 'react',
    order: 35,
    level: 'Hard',
    title: 'Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes',
    concepts: ['react', 'nextjs', 'data-fetching', 'caching', 'migration'],
    verified: '2026-12-29',
    goal: 'After this guide you can move an old Next.js page to the App Router so that it becomes quicker, shows no old prices, and does not bring the API down.',
    ask: ['Which data does the page need, and how old may each of them be?', 'Which version of Next.js?', 'How many servers run at the same time?', 'Who tells us when a price changes?'],
    plain: 'A product page is built with `getServerSideProps`. It fetches the text, the reviews and the price, one after the other, and takes 1.5 seconds. It should be moved to the App Router. If you simply copy the code, it is just as slow as before. What must you really change?',
    start: {
      know: 'You know `await`, and that server components run on the server and may fetch data themselves.',
      need: 'Moving is not translating. Three questions decide: **what waits for what**, **how old may each thing be**, and **what happens if a hundred people come at once**. The new syntax is the easy part.'
    },
    words: [
      ['getServerSideProps', 'Old function: runs on each request and gives data to the page.'], ['Waterfall', 'One request waits for another for no reason.'], ['Streaming', 'The page is sent in pieces, finished ones first.'], ['Suspense', 'A border with a placeholder for something slow.'], ['use cache', 'Keep the result of this function.'], ['cacheLife', 'How long it may be kept.'], ['Tag', 'A label with which you can declare results out of date.'], ['Stale', 'Out of date, but still shown.'], ['Cache stampede', 'Many people ask for the same missing thing at once.'], ['Jitter', 'A little chance in the time, so that not everything expires at once.'],
      ['Deduplicate', 'Equal requests at the same time share one answer, so only one of them is really sent.']
    ],
    big: [
      { figure: 'before' },
      { ordered: ['Write down how old each thing may be.', 'Translate the old function.', 'Remove the waterfalls.', 'Keep what may be old.', 'Protect the price when buying.', 'Prevent the stampede, and move page by page.'] }
    ],
    lesson: [
      {
        title: 'A list, before the code',
        body: [
          { word: ['getServerSideProps', 'It fetched **everything** again on **each** visit. That was simple but wasteful: the product text changes once a month.'] },
          'So first ask for each thing how old it may be:',
          { table: { title: 'Agreed with the shop', head: ['Data', 'May be old'], rows: [
            ['name, text, photos', 'one day'],
            ['reviews', 'one hour'],
            ['price and stock, on the page', 'not at all: always fetch'],
            ['price, when buying', 'the server decides at that moment']
          ] } },
          { word: ['Stale', 'Out of date, but still shown. With a text nobody minds. With a price it is expensive.'] },
          { think: { q: 'Why does this list belong at the beginning and not at the end?', a: 'It decides how the page is cut into pieces. What may be old goes into the cache, what must be fresh gets its own `Suspense`.' } }
        ]
      },
      {
        title: 'Translate the old function',
        body: [
          'The function disappears. The page itself becomes `async` and fetches:',
          { lines: { title: 'From old to new', lang: 'js', rows: [
            ['context.params', '`const { id } = await params`'],
            ['context.query', '`await searchParams`'],
            ['context.req.cookies', '`await cookies()`'],
            ['return { notFound: true }', '`notFound()`'],
            ['return { redirect: … }', '`redirect(\'/other\')`'],
            ['return { props }', 'not needed: simply draw it']
          ] } },
          { lines: { title: 'app/products/[id]/page.jsx, first version', lang: 'jsx', rows: [
            ['export default async function Page({ params }) {', 'A page in the App Router may be `async` and load data itself.'],
            ['  const { id } = await params;', 'The number from the address.'],
            ['  const product = await getProduct(id);', 'The first request. The code waits 400 milliseconds here.'],
            ['  if (!product) notFound();', 'No such product: show the 404 page.'],
            ['  const reviews = await getReviews(id);', 'Only then does the second one start: 600 milliseconds.'],
            ['  const price = await getPrice(id);', 'And then the third: 500 milliseconds. All three times add up.'],
            ['  return <Product product={product} reviews={reviews} price={price} />;', 'The page appears only when everything has arrived.'],
            ['}', '']
          ] } },
          'It works. And it takes exactly 1.5 seconds, as before.',
          { think: { q: 'A colleague says the App Router is quicker by itself. What do you answer?', a: 'It gives you the **tools** for it: streaming, caching per function, less JavaScript. If you do not use them, nothing changes.' } }
        ]
      },
      {
        title: 'The other functions of the Pages Router',
        body: [
          '`getServerSideProps` is only one of four. In a real move you meet all of them, and an interviewer likes to ask for the whole list:',
          { table: { title: 'From old to new', head: ['Pages Router', 'What did it do?', 'App Router'], rows: [
            ['`getStaticProps`', 'fetches while **building**', "an `async` component. Say with `'use cache'` that the result is kept."],
            ['`getStaticProps` with `revalidate: 60`', 'builds, and renews after 60 seconds (ISR)', '`cacheLife({ revalidate: 60 })`, or `next: { revalidate: 60 }` at `fetch`'],
            ['`getStaticPaths`', 'names the ids for the build', '`generateStaticParams`'],
            ['`fallback: false` in it', 'unknown ids give a 404', '`dynamicParams = false` (older model), or `notFound()` in the page'],
            ['`pages/api/hello.js`', 'an address for data', '`app/api/hello/route.js`']
          ] } },
          'The last one looks different inside. It used to be one function for all methods, with `req` and `res` from Node.js. Now there is one function per method, with the `Request` and `Response` of the web:',
          { lines: { title: 'pages/api/orders.js becomes app/api/orders/route.js', lang: 'js', rows: [
            ["if (req.method === 'POST') { … }", '`export async function POST(request) { … }`. Unknown methods answer 405 by themselves.'],
            ['req.body', '`await request.json()`'],
            ['req.query.page', "`new URL(request.url).searchParams.get('page')`"],
            ['req.cookies.session', "`(await cookies()).get('session')?.value`"],
            ['res.status(201).json(order)', '`return Response.json(order, { status: 201 })`']
          ] } },
          'And now the good news: you do not have to move most of these addresses at all. Many existed only because the page itself needed data. A server component reads them directly. Forms use a Server Action. What remains are addresses that **others** call: the phone app, a payment service.',
          { think: { q: 'A page used `getStaticProps` without `revalidate`. You change it to a plain `await fetch(…)` in the page. What is different now?', a: "In the older model the page is still made while building. With Cache Components it is fetched at each visit, and without `Suspense` the build stops. Say `'use cache'`, then it is as before." } }
        ]
      },
      {
        title: 'Remove the waterfalls',
        body: [
          { word: ['Waterfall', 'Three `await` one below the other: each waits for the one before, although they have nothing to do with each other. Start first, wait afterwards:'] },
          { play: { id: 'fall', title: 'Try it: start first, wait afterwards', js: "const wait = (value, ms) => new Promise(done => setTimeout(() => done(value), ms));\nconst getProduct = () => wait('Pen', 80), getReviews = () => wait('4.5', 120), getPrice = () => wait('₹20', 100);\nconst clock = async (name, f) => { const t = Date.now(); await f(); console.log(name, 'about', Math.round((Date.now() - t) / 20) * 20, 'ms'); };\n\nasync function main() {\n  await clock('one after the other:', async () => {\n    await getProduct(); await getReviews(); await getPrice();\n  });\n  await clock('started together:   ', async () => {\n    const reviews = getReviews(), price = getPrice();     // no await: they are running\n    await getProduct(); await reviews; await price;\n  });\n}\nmain();", task: 'What does the whole thing now depend on? Make the reviews three times as slow.' } },
          { word: ['Suspense', 'Even better: do not wait for the slow ones at all. Put a border with a placeholder around them.'] },
          { word: ['Streaming', 'Then the server sends the finished part at once and the rest later, in the same answer:'] },
          { stepper: 'stream' },
          'There is a **hidden** waterfall as well. The page waits for the product and only then draws `<Reviews id={id} />`, which fetches by itself. So the reviews begin only then. Better start the request in the page and hand over the **promise**.',
          { demo: 0 },
          { think: { q: '`const reviews = getReviews(id)` without `await`. Where do you wait for it?', a: 'In the child: `const list = await reviews`. It has its own `Suspense`, so only this part waits.' } }
        ]
      },
      {
        title: 'Keep what may be old',
        body: [
          'In Next.js 16 **nothing** is kept unless you say so. With Cache Components (`cacheComponents: true` in the configuration) you say it directly at the function:',
          { word: ['use cache', '"Keep the result." The arguments belong to the key: `getProduct(7)` and `getProduct(8)` are two entries.'] },
          { word: ['cacheLife', 'How long: `\'hours\'`, `\'days\'`, or your own numbers.'] },
          { word: ['Tag', 'A label, so that you can throw away exactly this entry when something changes.'] },
          { code: { label: 'data/product.js', lang: 'js', src: "import { cacheLife, cacheTag } from 'next/cache';\n\nexport async function getProduct(id) {\n  'use cache';\n  cacheLife('days');\n  cacheTag('product-' + id);\n  return api('/products/' + id);\n}\n\nexport async function getPrice(id) {          // no 'use cache': fresh each time\n  return api('/prices/' + id);\n}" } },
          { lines: { title: 'When something has changed', lang: 'js', rows: [
            ["updateTag('product-7')", 'In a server action, after your own change: the next one sees the new version for certain.'],
            ["revalidateTag('product-7', 'max')", 'After a message from another system: still show the old one, fetch the new one meanwhile.']
          ] } },
          { think: { q: 'Someone puts `\'use cache\'` on a function that shows the name of the signed-in person. What happens?', a: 'If the person is not among the arguments, all would see the same name. Next.js therefore forbids reading cookies in there.' } }
        ]
      },
      {
        title: 'The price when buying',
        body: [
          'The price is fetched fresh. So is it always right? No. It was right **when the page was drawn**. Afterwards the tab lies open for an hour.',
          'So the browser sends along which price the person has **seen**, and the server compares:',
          { play: { id: 'buy', title: 'Try it: the seen price', js: "const prices = { pen: 20 };\n\nfunction buy({ id, seenPrice }) {\n  const price = prices[id];                         // the truth, now\n  if (price !== seenPrice) {\n    return { ok: false, message: 'The price is now ₹' + price + '. Buy anyway?', price };\n  }\n  return { ok: true, paid: price };\n}\n\nconst tab = { id: 'pen', seenPrice: 20 };           // opened an hour ago\nconsole.log(buy(tab));\nprices.pen = 25;\nconst answer = buy(tab);\nconsole.log(answer);\nconsole.log(buy({ ...tab, seenPrice: answer.price }));     // the person has agreed", task: 'Leave out the comparison. Which amount would be charged, and what would the person think?' } },
          { think: { q: 'Why not simply charge `seenPrice`?', a: 'It comes from the browser, and anybody can change it there. It serves only for comparing, never as the price.' } }
        ]
      },
      {
        title: 'The stampede, and page by page',
        body: [
          { word: ['Cache stampede', 'A popular entry expires, and at this moment two hundred people come. All find nothing, and all ask the API at once. It breaks down.'] },
          { play: { id: 'stampede', title: 'Try it: ask only once', js: "let calls = 0;\nconst api = () => { calls++; return new Promise(done => setTimeout(() => done('text'), 50)); };\n\nconst running = new Map();\nfunction once(key, load) {\n  if (!running.has(key)) running.set(key, load().finally(() => running.delete(key)));\n  return running.get(key);\n}\n\nasync function main() {\n  await Promise.all(Array.from({ length: 200 }, () => api()));\n  console.log('without protection:', calls);\n  calls = 0;\n  await Promise.all(Array.from({ length: 200 }, () => once('product-7', api)));\n  console.log('with `once`:', calls);\n}\nmain();", task: 'Imagine five servers. How many calls are there then with `once`?' } },
          'Next.js does this joining itself for `\'use cache\'`, but only **within one process**. With several servers you need a shared store, and you should prepare popular pages after each release.',
          { word: ['Jitter', 'And do not let everything expire at the same second: 60 minutes plus or minus a few.'] },
          'Finally the move itself: **one route at a time**. `app/` and `pages/` run side by side. Send first a small share to the new page and compare content, speed, calls to the API and purchases. Then delete the old one.',
          { demo: 1 },
          { think: { q: 'Why is the moment after a release especially dangerous?', a: 'The memory is empty for **all** pages at once. That is the largest stampede of all.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Deduplicate', 'Equal requests at the same time share one answer, so only one of them is really sent.'] }
    ],
    deeper: [
      { title: 'What does `revalidate: 60` really mean?', body: [
        'Not "never older than a minute". After a minute the next visitor starts the renewal, but still sees the old version. The hard limit is called `expire`.'
      ] },
      { title: 'Are equal requests joined during one drawing?', body: [
        'Yes, `fetch` with the same address runs only once per request. For database calls there is `cache` from React.'
      ] },
      { title: 'Without Cache Components', body: [
        'There you write `fetch(url, { next: { revalidate: 3600, tags: [\'product-7\'] } })` or `unstable_cache`. The idea is the same: say it at each request.'
      ] },
      { title: 'When does a page stay where it is?', body: [
        'If it is seldom visited and works. Both routers will be supported for a long time. Move what gains by it.'
      ] }
    ],
    walk: [
      'The finished page:',
      { code: { label: 'app/products/[id]/page.jsx', lang: 'jsx', src: "import { Suspense } from 'react';\nimport { notFound } from 'next/navigation';\n\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const price = getPrice(id);                    // started, not waited for\n  const reviews = getReviews(id);\n  const product = await getProduct(id);          // almost always from the cache\n  if (!product) notFound();\n\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <p>{product.text}</p>\n      <Suspense fallback={<p>Loading price …</p>}><Price price={price} /></Suspense>\n      <Suspense fallback={<p>Loading reviews …</p>}><Reviews reviews={reviews} /></Suspense>\n    </main>\n  );\n}\n\nasync function Price({ price }) {\n  const { amount } = await price;\n  return <BuyForm seenPrice={amount} />;\n}" } },
      { lines: { title: 'Line by line', lang: 'jsx', rows: [
        ['const price = getPrice(id);', 'Runs at once. Nobody waits here.'],
        ['await getProduct(id)', 'Only this is needed for the heading.'],
        ['<Suspense fallback=…>', 'The slow parts come later. The placeholder should have the same height.'],
        ['await price', 'Waits only here, in the small part.']
      ] } },
      { table: { title: 'What has it brought?', head: ['', 'Before', 'After'], rows: [
        ['heading visible', '1500 ms', 'about 50 ms (from the cache)'],
        ['everything visible', '1500 ms', '600 ms'],
        ['calls to the API per visit', '3', '1 (the price), the others now and then']
      ] } },
      'One detail: if the page starts requests and then `notFound()` ends it, a failing promise has no receiver. Give it one with `price.catch(() => {})`.'
    ],
    mistakes: [
      { wrong: '"The App Router is quicker by itself."', right: 'Three `await` in a row are just as slow there.' },
      { wrong: '"Each component fetches for itself, so everything runs in parallel."', right: 'A child begins only when the parent has finished waiting.' },
      { wrong: '"Next.js keeps every `fetch`."', right: 'That was version 14. Since 15 only what you say.' },
      { wrong: '"The price is not cached, so it is right."', right: 'It gets old in the open tab. Compare when buying.' },
      { wrong: '"With `use cache` there is no stampede."', right: 'Only within one process.' },
      { wrong: 'Moving every file from `pages/api` one to one.', right: 'First ask who calls it. If only your own page does, read the data in the server component.' }
    ],
    say: [
      'I begin with a list: which data, and how old may each be?',
      'Then I start independent requests before the first `await`, hand over promises, and put `Suspense` around what is slow. The dangerous waterfall is the one between parent and child.',
      'What may be old gets `use cache` with a time and a tag. The price stays fresh, and when buying the server compares it with the price that was seen.',
      'Against a cache stampede I deduplicate equal calls, use a shared store with several servers, and prepare popular pages. I move route by route and compare.'
    ],
    follow: [
      ['What is the difference between `updateTag` and `revalidateTag`?', '`updateTag`: throw away, the next one waits for the new version. For someone who has just changed something. `revalidateTag` with `max`: the old one is still shown while the new one is fetched.'],
      ['Why not keep the price for ten seconds?', 'With many visitors that can be sensible, if the shop agrees. The comparison when buying is necessary either way.'],
      ['How do you find waterfalls?', 'With the trace of the server or simple `console.time` around each request. If one begins exactly when another ends, I ask why.'],
      ['How do you send only a part to the new page?', 'In the proxy with a cookie: 5 percent get the new route, and stay there.'],
      ['What do `getStaticProps` and `getStaticPaths` become?', "An async component whose data function has `'use cache'` and a `cacheLife`, and `generateStaticParams` for the list of ids."]
    ],
    quiz: [
      ['What comes before the code?', 'The list: how old may each thing be?'],
      ['How do you avoid a waterfall?', 'Start the requests before the first `await`.'],
      ['What does `Suspense` do here?', 'It lets the slow part come later.'],
      ['What is kept in Next.js 16 by default?', 'Nothing.'],
      ['What is `seenPrice` for?', 'Only for comparing.'],
      ['What is a cache stampede?', 'Many ask for the same missing entry at once.'],
      ['Which file takes the place of `pages/api/orders.js`?', '`app/api/orders/route.js`, with one function per method.']
    ],
    takeaways: [
      'First the age of the data, then the code.',
      'Start first, wait afterwards.',
      'Say for each function what may be kept.',
      'Compare the price when buying.',
      'Move one route at a time.'
    ],
    figures: [
      {
        id: 'before', viewBox: '0 0 360 190', title: 'Before and after',
        desc: 'Before: product, reviews, price one after the other, 1500 ms. After: all start together; 600 ms.',
        caption: 'The same requests. Only the beginning is different.',
        svg: `${T(4, 16, 'one after the other: 1500 ms', 'd-dim d-small')}${[[0, 400, 'text'], [400, 600, 'reviews'], [1000, 500, 'price']].map(([s, d, n]) => B(4 + s * .23, 24, d * .23 - 2, 40, 'f-red', n)).join('')}${T(4, 90, 'started together: 600 ms', 'd-dim d-small')}${[[400, 'text', 'f-green'], [600, 'reviews', 'f-green'], [500, 'price', 'f-green']].map(([d, n, c], i) => B(4, 98 + i * 30, d * .23 - 2, 26, c, n)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'stream', viewBox: '0 0 360 180', title: 'The page comes in pieces',
        desc: 'First text with placeholders, then price, then reviews.',
        svg: frames([[1, 'At once: heading and text from the cache. The two slow parts have a placeholder.'], [2, 'The price is ready. It takes the place of its placeholder.'], [3, 'Finally the reviews. Nobody had to wait for them.']].map(([n, t]) => [t, `${B(60, 8, 240, 48, 'f-green', 'name and text')}${B(60, 64, 240, 44, n > 1 ? 'f-green' : 'f-grey d-dash', n > 1 ? '₹20' : 'loading price')}${B(60, 116, 240, 44, n > 2 ? 'f-green' : 'f-grey d-dash', n > 2 ? 'reviews' : 'loading reviews')}`]))
      }
    ],
    demos: [
      {
        title: 'When is what visible?',
        intro: 'Text takes 400 ms, reviews 600, price 500.',
        markup: `<div class="demo-controls"><label>Requests <select class="gv-m"><option value="0">await one after the other</option><option value="1">started together</option><option value="2">together, with Suspense</option></select></label><label><input type="checkbox" class="gv-c"> text from the cache (20 ms)</label></div><div class="demo-stage"><p>First something visible: <b class="gv-a"></b></p><p>Everything visible: <b class="gv-b"></b></p></div><p class="demo-readout gv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = +$('.gv-m').value, t = $('.gv-c').checked ? 20 : 400; const all = m === 0 ? t + 1100 : Math.max(t, 600), first = m === 2 ? t : all; G.put($('.gv-a'), first + ' ms'); G.put($('.gv-b'), all + ' ms'); G.put($('.gv-r'), m === 0 ? 'The cache helps, but the other two still wait for each other.' : m === 1 ? 'The slowest one decides, for the first as for the last thing.' : 'The heading does not wait for anything slow.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'Only all three together (parallel, Suspense, cache) bring the great leap for the first impression.'
      },
      {
        title: 'How large is the stampede?',
        intro: 'A popular entry has just expired.',
        markup: `<div class="demo-controls"><label>Visitors in this second <input type="range" class="sp-v" min="10" max="500" step="10" value="200"></label><label>Servers <input type="range" class="sp-s" min="1" max="20" value="5"></label><label>Protection <select class="sp-p"><option value="0">none</option><option value="1">joined per process</option><option value="2">shared store and a lock</option></select></label></div><div class="demo-stage"><b class="sp-o"></b></div><p class="demo-readout sp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const v = +$('.sp-v').value, s = +$('.sp-s').value, p = $('.sp-p').value; const n = p === '0' ? v : p === '1' ? Math.min(v, s) : 1; G.put($('.sp-o'), n + ' calls to the API'); G.put($('.sp-r'), v + ' visitors, ' + s + ' servers. ' + ['Everybody asks for themselves.', 'One call per server. That is mostly enough.', 'One for all. Needed only if the API is very weak or the calls are expensive.'][+p]); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'The step from none to "per process" brings by far the most.'
      }
    ],
    prereqs: [['app-router-rendering', 'how the App Router puts a page together'], ['server-vs-client-components', 'which code runs on the server'], ['caching-revalidation-next16', 'the caches of Next.js in detail']],
    related: ['caching-revalidation-next16', 'instant-back-forward', 'lcp-38s-nextjs-pdp', 'zustand-cross-user-ssr-leak', 'nextjs-production'],
    staff: [
      'Keep all access to data in one folder, with the agreed age in each function.',
      'Never put personal data into a shared cache, and beware of arguments that make each entry unique.',
      'Test under load with a cold cache, and limit the calls to the system behind it.',
      'Write down before the start which numbers make you go back to the old page.'
    ],
    sources: [
      ['Next.js Docs: Migrating from Pages to the App Router', 'https://nextjs.org/docs/app/guides/migrating/app-router-migration'],
      ['Next.js Docs: Fetching data', 'https://nextjs.org/docs/app/getting-started/fetching-data'],
      ['Next.js Docs: Caching', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: cacheLife', 'https://nextjs.org/docs/app/api-reference/functions/cacheLife'],
      ['Next.js Docs: revalidateTag', 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag'],
      ['Next.js Docs: updateTag', 'https://nextjs.org/docs/app/api-reference/functions/updateTag'],
      ['Next.js Docs: Caching without Cache Components', 'https://nextjs.org/docs/app/guides/caching-without-cache-components']
    ],
    portal: {
      good: ['First agree on how old each piece of data may be. Texts get `use cache`, `cacheLife` and a tag, prices stay fresh inside `<Suspense>`. Start independent requests before the first `await` and pass promises down, because a child starts only after its parent has waited.', 'The price ages in the open tab: send the seen price and compare it on the server when buying. `use cache` joins equal calls per process; several servers need a shared store and prepared pages. Move route by route.'],
      code: { lang: 'jsx', tags: ['nextjs', 'caching', 'migration'], src: "export default async function Page({ params }) {\n  const { id } = await params;\n  const price = getPrice(id);                  // starts now, never cached\n  const product = await getProduct(id);        // 'use cache', cacheLife('days'), cacheTag('product-' + id)\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <Suspense fallback={<p>Loading price …</p>}><Price price={price} /></Suspense>\n    </main>\n  );\n}" }
    }
  });
})();
