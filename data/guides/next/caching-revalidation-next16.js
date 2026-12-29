(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('caching-revalidation-next16', {
    schema: 3,
    id: 'caching-revalidation-next16',
    track: 'next',
    order: 7,
    level: 'Hard',
    title: 'Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate',
    concepts: ['nextjs', 'caching', 'revalidation', 'use cache', 'cache components', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can say for each piece of data where Next.js keeps it, how long, and who sees the new value when after a change.',
    ask: ['Which data are the same for all, and which belong to one person?', 'How old may each of them be?', 'Who changes them: our own page, or another system?', 'How many servers are running?'],
    plain: 'Asha changes the price of a pen from 20 to 25 in the admin page. She goes to the shop and sees: 20. She reloads: 20. Ravi, on another computer, sees 25. Where does the old price come from, and how do you throw it away at the right moment?',
    start: {
      know: 'You know that Next.js draws pages on the server, and that a server action changes data. You know the caches of the browser and the CDN. New here are those inside Next.js.',
      need: 'A cache **remembers** results, so that the work is not done again each time. There is more than one of them, and each has its own rules. With each change you must say **which** entry has become wrong.'
    },
    words: [
      ['Cache', 'A place that remembers finished results.'], ['use cache', 'The line that says: remember the result of this function.'], ['cacheLife', 'How long an entry counts.'], ['cacheTag', 'A label on an entry.'], ['Stale', 'Out of date.'], ['Invalidate', 'Declare an entry wrong.'], ['Revalidate', 'Calculate an entry again.'], ['Static shell', 'The part of the page that is the same for all.'], ['Read your own writes', 'Anyone who changes something sees the change at once.'], ['Instance', 'One of several servers that run at the same time.'],
      ['unstable_cache', 'The older function for remembering a result, from before `use cache`.']
    ],
    big: [
      { figure: 'places' },
      { ordered: ['Four places where something is kept.', 'Remember a function.', 'How long.', 'Separate shell and personal part.', 'After a change: which way?', 'Several servers.'] }
    ],
    lesson: [
      {
        title: 'Four places',
        body: [
          { word: ['Cache', 'A place that remembers results. Between the database and the eye there are several of them:'] },
          { table: { title: 'Who remembers what?', head: ['Place', 'For whom', 'How long'], rows: [
            ['during one drawing', 'this one page', 'until it is finished'],
            ['server cache (`use cache`)', '**everybody**', 'as you say'],
            ['static shell (finished HTML)', '**everybody**', 'as its contents'],
            ['router in the browser', 'one person', 'minutes']
          ] } },
          'The two in the middle are shared by all. So nothing personal may get in there. That is the most important sentence of this guide.',
          { word: ['Stale', 'Each of these places can hold an old value. So with "I see the old price" always ask first: **which** of them is it?'] },
          { think: { q: 'After a hard reload, Asha still sees 20. Which place can be ruled out?', a: 'The router in the browser. It is empty after a reload. So it is one of the places on the server, or the CDN.' } }
        ]
      },
      {
        title: 'Remember a function',
        body: [
          'In Next.js 16 with Cache Components **nothing** is remembered by itself. You say it where it belongs:',
          { word: ['use cache', 'The first line of an async function (or component, or file):'] },
          { word: ['cacheTag', 'A label. So you can later find exactly this entry.'] },
          { code: { label: 'data/products.js', lang: 'js', src: "import { cacheLife, cacheTag } from 'next/cache';\n\nexport async function getProduct(id) {\n  'use cache';\n  cacheLife('hours');\n  cacheTag('products', 'product-' + id);\n  return db.product.find(id);\n}" } },
          'How does Next.js know which result belongs to which call? The **arguments** are the key:',
          { play: { id: 'key', title: 'Try it: the arguments are the key', js: "// a small `use cache`\nconst cached = f => {\n  const entries = new Map();\n  return (...args) => {\n    const key = JSON.stringify(args);\n    const hit = entries.has(key);\n    if (!hit) entries.set(key, f(...args));\n    console.log(f.name, key, hit ? 'from the cache' : 'calculated');\n    return entries.get(key);\n  };\n};\n\nconst getProduct = cached(function getProduct(id, language) { return id + '/' + language; });\ngetProduct(7, 'en');\ngetProduct(7, 'en');\ngetProduct(7, 'hi');\ngetProduct(8, 'en');", task: 'What happens if you add `Date.now()` as a third argument?' } },
          { think: { q: 'Inside the function someone reads the cookie to greet the person. Why does Next.js report an error?', a: 'The cookie is not part of the key. Everybody would get the greeting of the first one. Read it outside, and hand over what you need as an argument.' } }
        ]
      },
      {
        title: 'The older spelling: unstable_cache',
        body: [
          'In projects from before Next.js 16 you find another way to remember a function. You should be able to read it, because interviewers ask how you would modernise it:',
          { word: ['unstable_cache', 'It wraps a function. In place of `cacheLife` and `cacheTag` it takes an object with settings. In Next.js 16 `use cache` takes its place.'] },
          { lines: { title: 'Old and new', lang: 'js', rows: [
            ['const getProduct = unstable_cache(', 'Wraps the function.'],
            ['  async id => db.product.find(id),', 'The work itself.'],
            ["  ['product'],", 'Parts of the key. The arguments are added by themselves.'],
            ["  { tags: ['products'], revalidate: 3600 }", 'Label and time.'],
            [');', 'The end of the old version.'],
            ['async function getProductNew(id) {', 'The new version: a normal function.'],
            ["  'use cache';", 'Remember it.'],
            ["  cacheLife('hours'); cacheTag('products');", 'Time and label.'],
            ['  return db.product.find(id);', 'The same work.'],
            ['}', 'The end of the new version.']
          ] } },
          'The dangerous place in the old version is the second argument. If the function uses a variable **from outside**, for example the language, it is not in the key by itself. You have to write it into the list. If someone forgets it, everybody gets the language of the first visitor.',
          'With `use cache` the compiler finds such variables and puts them into the key.',
          { play: { id: 'closure', title: 'Try it: the forgotten variable', task: 'Put `language` into the key. What is printed now?', js: "const store = new Map();\nconst remember = (work, keyParts) => (...args) => {\n  const key = JSON.stringify([keyParts, args]);\n  if (!store.has(key)) store.set(key, work(...args));\n  return store.get(key);\n};\n\nfunction page(language) {\n  const getTitle = remember(id => (language === 'hi' ? 'Kalam ' : 'Pen ') + id, ['title']);\n  return getTitle(7);\n}\nconsole.log('first visitor, English:', page('en'));\nconsole.log('second visitor, Hindi: ', page('hi'));" } },
          { think: { q: 'Do both spellings give the same types back?', a: "No. `unstable_cache` stores JSON, so a `Date` comes back as text. `use cache` can keep more, for example `Date` and `Map`, because it uses React's own format." } }
        ]
      },
      {
        title: 'How long?',
        body: [
          { word: ['cacheLife', 'Takes a name such as `\'minutes\'`, `\'hours\'`, `\'days\'`, or three numbers of your own:'] },
          { lines: { title: 'cacheLife({ … }) in seconds', lang: 'js', rows: [
            ['stale: 300', 'For so long the **browser** does not ask at all.'],
            ['revalidate: 3600', 'After this, the next visitor starts a renewal.'],
            ['expire: 86400', 'The hard end. After this, someone has to wait.']
          ] } },
          { word: ['Revalidate', '"After one hour" does not mean: "At 10:00 the new one is fetched." It means: the first visitor **after** one hour still gets the old value, and causes the renewal by it.'] },
          { stepper: 'swr' },
          'For pages with few visitors this is surprising: someone comes after three days and sees a three-day-old price. If that must not happen, set `expire`.',
          { think: { q: 'Why does the first visitor not simply wait for the new value?', a: 'So that nobody ever has to wait. That is the idea: a slightly old value quickly, instead of the exact one slowly.' } }
        ]
      },
      {
        title: 'Shell and personal part',
        body: [
          { word: ['Static shell', 'Next.js draws the page once in advance, with everything that is remembered. What depends on the visitor stays open as a **hole**. The hole is a `Suspense`:'] },
          { lines: { title: 'app/products/[id]/page.jsx', lang: 'jsx', rows: [
            ['export default function Page({ params }) {', 'The page itself fetches nothing. So its frame can be sent at once.'],
            ['  return (', ''],
            ['    <>', ''],
            ['      <Suspense fallback={<p>Loading …</p>}><Product params={params} /></Suspense>', 'The product has a boundary of its own.'],
            ['      <Suspense fallback={<span>Cart</span>}><CartCount /></Suspense>', 'The number in the cart has another one. So the two do not wait for each other.'],
            ['    </>', ''],
            ['  );', ''],
            ['}', ''],
            ['async function CartCount() {', 'This part is personal, so there is no `\'use cache\'` here.'],
            ['  const session = (await cookies()).get(\'session\')?.value;', 'Read the session of the visitor.'],
            ['  return <span>Cart ({await countItems(session)})</span>;', 'Count the products of this session and show the number.'],
            ['}', '']
          ] } },
          'If someone uses `cookies()` without a `Suspense` around it, the build stops with an error. That is good: otherwise the whole page would secretly become slow.',
          { demo: 0 },
          { think: { q: 'May you also remember personal data?', a: 'Yes, if the person is in the key: `getOrders(userId)`. But the gain is small, since only one single person uses the entry.' } }
        ]
      },
      {
        title: 'After a change',
        body: [
          { word: ['Invalidate', 'The price has changed. The entry is wrong before its time is over. So throw it away by its label.'] },
          { word: ['Read your own writes', 'There are two ways, and the question is: **who** has changed it?'] },
          { table: { title: 'Which one?', head: ['Who changes?', 'Call', 'The next visitor'], rows: [
            ['a person on our page (server action)', '`updateTag(\'product-7\')`', 'waits briefly, sees the **new** one'],
            ['another system (webhook)', '`revalidateTag(\'product-7\', \'max\')`', 'gets the **old** one at once, the one after it the new one']
          ] } },
          { lines: { title: 'both ways', lang: 'js', rows: [
            ['// server action', 'The first way: a person changes something in your own app.'],
            ['export async function setPrice(id, price) {', 'A server action for the new price.'],
            ['  await requireAdmin();', 'First check whether this person may do that.'],
            ['  await db.product.update(id, { price });', 'Save the change **first**.'],
            ['  updateTag(\'product-\' + id);', 'Then throw away the stored entry. `updateTag` makes sure that this user sees the new price at once.'],
            ['}', ''],
            ['// app/api/price-changed/route.js, called by the warehouse system', 'The second way: another system reports a change.'],
            ['export async function POST(request) {', 'A route handler that is called with `POST`.'],
            ['  const { id } = await checkSignature(request);', 'Check that the message really comes from the warehouse system.'],
            ['  revalidateTag(\'product-\' + id, \'max\');', 'Mark the entry as old. With `\'max\'`, visitors still get the old version for a moment, while the new one is made.'],
            ['  return Response.json({ ok: true });', 'A short answer, so that the sender knows that it arrived.'],
            ['}', '']
          ] } },
          { play: { id: 'order', title: 'Try it: the order matters', js: "let database, cache;\nconst read = () => cache ??= database;\nconst save = () => { database = 25; }, clear = () => { cache = undefined; };\n\nfor (const [name, first, second] of [['clear, save', clear, save], ['save, clear', save, clear]]) {\n  database = 20; cache = 20;\n  first();\n  read();                              // a visitor comes in between\n  second();\n  console.log(name.padEnd(12), '-> shop shows', read(), '| database', database);\n}", task: 'For how long would the shop show the wrong price in the first case?' } },
          { think: { q: 'Asha saves, and the page uses `revalidateTag(…, \'max\')`. What does she see?', a: 'The old price, and she thinks: it did not work. She is exactly the "next visitor". For her own changes use `updateTag`.' } }
        ]
      },
      {
        title: 'Several servers',
        body: [
          { word: ['Instance', 'If two servers run behind one address, each has by default **its own memory**. The webhook reaches only one of them:'] },
          { play: { id: 'two', title: 'Try it: two servers', js: "const database = { price: 20 };\nconst server = name => ({ name, cache: new Map(), read() { if (!this.cache.has('p')) this.cache.set('p', database.price); return this.cache.get('p'); } });\nconst a = server('A'), b = server('B');\na.read(); b.read();\n\ndatabase.price = 25;\na.cache.delete('p');                     // the webhook only reached A\n\nfor (let i = 0; i < 4; i++) { const s = [a, b][i % 2]; console.log('reload', i + 1, '-> server', s.name, 'shows', s.read()); }", task: 'Let both share the same `Map`. What changes?' } },
          'The price jumps back and forth on reloading. That is the typical sign. On Vercel this is solved for you. If you run it yourself, you enter a **common store** (`cacheHandlers`, for example with Redis).',
          { demo: 1 },
          'And whatever the cache shows: when someone **buys**, the price is read from the database again. The cache is for looking, never for charging.',
          { think: { q: 'Why does nobody notice this while developing?', a: 'There only one server is running. Test it with two on different ports.' } }
        ]
      }
    ],
    deeper: [
      { title: '`revalidatePath`', body: [
        'Throws away by address: `revalidatePath(\'/products/7\')`. Simple, but you must know all pages on which the price appears. A label finds them by itself.'
      ] },
      { title: 'Coarse and fine labels', body: [
        'Give each entry two: `products` for all and `product-7` for one. With a changed price throw away only the fine one. Otherwise all pages have to be calculated at the same time.'
      ] },
      { title: 'Without Cache Components', body: [
        'The older way still works: `fetch(url, { next: { revalidate: 3600, tags: [...] } })` and `export const revalidate = 3600`. Since Next.js 15 a plain `fetch` is not remembered.'
      ] },
      { title: 'TanStack Query in addition?', body: [
        'That is a cache in the browser of one person, good for data that change while you look. The server cache serves the first display for all. They complement each other.'
      ] }
    ],
    walk: [
      'All of it in a small model, with a clock you can set forward:',
      { play: { id: 'model', title: 'The server cache in thirty lines', js: "let now = 0, database = { price: 20 }, reads = 0;\nconst cache = new Map();\nconst load = () => { reads++; return database.price; };\n\nfunction get(key, tags, { revalidate, expire }) {\n  const e = cache.get(key);\n  const age = e ? now - e.at : Infinity;\n  if (!e || e.gone || age >= expire) {                  // nothing usable: wait for it\n    cache.set(key, { value: load(), at: now, tags });\n    return cache.get(key).value + ' (waited)';\n  }\n  if (e.old || age >= revalidate) {                     // old one at once, new one afterwards\n    const answer = e.value + ' (old, renewing)';\n    cache.set(key, { value: load(), at: now, tags });\n    return answer;\n  }\n  return e.value + ' (remembered)';\n}\nconst mark = (tag, how) => { for (const e of cache.values()) if (e.tags.includes(tag)) e[how] = true; };\nconst updateTag = tag => mark(tag, 'gone'), revalidateTag = tag => mark(tag, 'old');\nconst visit = () => get('product-7', ['products', 'product-7'], { revalidate: 60, expire: 3600 });\n\nconsole.log(visit()); console.log(visit());\ndatabase.price = 25; revalidateTag('product-7');\nconsole.log('webhook: ', visit(), '|', visit());\ndatabase.price = 30; updateTag('product-7');\nconsole.log('own page:', visit(), '|', visit());\nnow += 61; console.log('after 61 s:', visit());\nconsole.log('database was asked', reads, 'times');", task: 'Set `now` forward by two hours. Why does the visitor then wait?' } },
      { lines: { title: 'The three cases in `get`', lang: 'js', rows: [
        ['!e || e.gone || age >= expire', 'There is nothing one may show. Someone waits.'],
        ['e.old || age >= revalidate', 'Show the old one, renew afterwards.'],
        ['otherwise', 'Remembered. The normal case, and quick.']
      ] } },
      'When searching for an old value, go through it in this order. Reload hard (browser). Look at the header `x-nextjs-cache` or the CDN. Look at the label in the code. Ask how many servers there are.'
    ],
    mistakes: [
      { wrong: '"After `revalidateTag` the next one sees the new value."', right: 'With `max` the next one sees the old one, the one after that the new one.' },
      { wrong: '"After one hour the new price is there."', right: 'Only if someone has asked in the meantime.' },
      { wrong: 'Throwing away first, then saving.', right: 'Save first.' },
      { wrong: '`updateTag` in a webhook.', right: 'It only works in server actions. There use `revalidateTag`.' },
      { wrong: '"It works on my computer."', right: 'You have one server. Test with two.' },
      { wrong: 'A variable from outside in `unstable_cache` that is not in the key list.', right: 'Write it into the list, or change to `use cache`, which finds it by itself.' }
    ],
    say: [
      'I name four caches: request memoisation during one render, the server cache, the static shell, and the router cache in the browser. The two in the middle are shared by all, so nothing personal goes in there.',
      'In Next.js 16 I say it at the function: `use cache`, a time with `cacheLife`, labels with `cacheTag`. The personal part is in `Suspense`.',
      'After a mutation I invalidate, and I ask who made the change. In a server action `updateTag`, so that the person sees their own change. From a webhook `revalidateTag` with `max`.',
      'With several servers I need a common store, otherwise the price jumps. And when buying, the database always decides.'
    ],
    follow: [
      ['Would you remember the stock?', 'For the display briefly, a minute perhaps. Whether something can really be bought is checked at the moment of buying.'],
      ['Is a cache the right answer to a slow query?', 'Not the first. An index often makes it quick enough. A cache hides the slowness until it is empty.'],
      ['How do you find out whether something comes from the cache?', 'In development Next.js writes it in the terminal. In live operation I look at the headers and measure the share of hits.'],
      ['What if someone has the old page open?', 'They see the old price until the next click or reload. Therefore the comparison when buying.'],
      ['How do you move from `unstable_cache` to `use cache`?', 'Function by function: the time becomes `cacheLife`, the labels become `cacheTag`, and the key list disappears, because arguments and captured variables are the key.']
    ],
    quiz: [
      ['Which caches are shared by all visitors?', 'The server cache and the static shell.'],
      ['What is the key of a remembered function?', 'Its arguments.'],
      ['Who gets the old value after `revalidate`?', 'The first visitor afterwards. They cause the renewal.'],
      ['Which call for your own change?', '`updateTag`.'],
      ['Save or throw away first?', 'Save first.'],
      ['Why does the price jump on reloading?', 'Two servers, each with its own memory.'],
      ['What does the second argument of `unstable_cache` contain?', 'Additional parts of the key.']
    ],
    takeaways: [
      'First ask: which cache?',
      'Nothing personal in a shared cache.',
      'Time and label at each function.',
      'Own change: updateTag. Someone else\'s: revalidateTag.',
      'Several servers need a common store.'
    ],
    figures: [
      {
        id: 'places', viewBox: '0 0 360 200', title: 'From the database to the eye',
        desc: 'Database, server cache, static shell (shared by all), router cache in the browser (one person).',
        caption: 'Yellow is shared by everybody. An old value can sit in each of the three boxes on the way.',
        svg: `${B(110, 4, 140, 36, 'f-grey', 'database')}${A('M180 40 V54')}${B(80, 56, 200, 40, 'f-yellow', 'server cache', 'use cache')}${A('M180 96 V108')}${B(80, 110, 200, 40, 'f-yellow', 'static shell', 'finished HTML')}${A('M150 150 L104 164')}${A('M210 150 L256 164')}${B(10, 166, 150, 32, 'f-blue', 'browser Asha')}${B(200, 166, 150, 32, 'f-blue', 'browser Ravi')}`
      }
    ],
    steppers: [
      {
        id: 'swr', viewBox: '0 0 360 150', title: 'Who sees what?',
        desc: 'Within the hour 20. After: first visitor 20, renewal. Second: 25.',
        svg: frames([['20', 'fresh', 'visitor sees 20', 'f-green', 'Within the hour: remembered, everybody gets 20.'], ['20', 'over an hour', 'nobody comes', 'f-grey', 'The hour is over, and the price is now 25. But nobody asks, so nothing happens.'], ['20', 'renewing', 'visitor sees 20', 'f-yellow', 'The first visitor afterwards still gets 20. In the background the new one is fetched.'], ['25', 'fresh', 'visitor sees 25', 'f-green', 'Only the next one sees 25.']].map(([v, s, w, c, t]) => [t, `${B(30, 36, 130, 60, c, v, s)}${A('M160 66 H200')}${T(276, 70, w, 'd-text d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Where does it belong?',
        intro: 'Six pieces of data in a shop.',
        markup: `<div class="demo-stage"><b class="cw-q"></b></div><div class="demo-controls"><button type="button" data-a="0">use cache, days</button><button type="button" data-a="1">use cache, minutes</button><button type="button" data-a="2">not remembered</button><button type="button" class="cw-n">Next</button></div><p class="demo-readout cw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Days. ', 'Minutes. ', 'Do not remember it. ']; const Q = [['The text of a product', 0, 'It changes seldom, and then a label throws it away.'], ['The number of things in the cart', 2, 'Personal. It belongs in a hole.'], ['The list of the best sellers', 1, 'The same for all, and it may be a little old.'], ['The price at the moment of paying', 2, 'Here only the database counts.'], ['The opening hours', 0, 'With a label for the day on which they change.'], ['The name of the signed-in person', 2, 'Everybody would see the name of the first one.']]; let at = 0;
          function draw() { G.put($('.cw-q'), Q[at][0]); G.put($('.cw-r'), 'Thing ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.cw-r'), (+b.dataset.a === a ? 'Right. ' : N[a]) + w); });
          $('.cw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'First question: the same for all? Second question: how old may it be?'
      },
      {
        title: 'Change the price',
        intro: 'Then let visitors come and look at what they see.',
        markup: `<div class="demo-controls"><label>After saving <select class="cp-w"><option value="0">nothing</option><option value="1">revalidateTag(…, 'max')</option><option value="2">updateTag</option></select></label><label>Servers <select class="cp-s"><option>1</option><option>2</option></select></label><button type="button" class="cp-c">Raise the price by 5</button><button type="button" class="cp-v">A visitor comes</button></div><div class="demo-stage"><p>Database: <b class="cp-d"></b></p><p>Visitor sees: <b class="cp-o"></b></p></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let price, mem, n;
          function reset() { price = 20; mem = [{ v: 20 }, { v: 20 }]; n = 0; G.put($('.cp-d'), price); G.put($('.cp-o'), '…'); G.put($('.cp-r'), 'Everything is up to date.'); }
          $('.cp-c').addEventListener('click', () => { price += 5; const w = $('.cp-w').value; if (w === '1') mem[0].old = true; if (w === '2') mem[0].gone = true; G.put($('.cp-d'), price); G.put($('.cp-r'), w === '0' ? 'Saved, but nobody told the cache.' : 'Saved, and server A knows it.'); });
          $('.cp-v').addEventListener('click', () => { const two = $('.cp-s').value === '2', i = two ? n++ % 2 : 0, m = mem[i]; let s; if (m.gone) { mem[i] = { v: price }; s = 'waited briefly'; } else if (m.old) { mem[i] = { v: price }; G.put($('.cp-o'), m.v); G.put($('.cp-r'), 'Server ' + 'AB'[i] + ': still the old one, the new one is being fetched.'); return; } else s = 'remembered'; G.put($('.cp-o'), mem[i].v); G.put($('.cp-r'), 'Server ' + 'AB'[i] + ': ' + s + (mem[i].v === price ? '.' : ', and wrong!')); });
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', reset); reset();
        },
        read: 'With two servers let four visitors come: every second one sees the old price.'
      }
    ],
    prereqs: [['rendering-modes', 'static, dynamic and streamed pages'], ['server-actions-route-handlers', 'server actions and route handlers'], ['http-caching-etag', 'fresh, stale and Cache-Control']],
    related: ['rendering-modes', 'server-actions-route-handlers', 'http-caching-etag', 'app-router-rendering', 'nextjs-production'],
    staff: [
      'Write next to each profile what an old value costs, and who decided that.',
      'Test with a production build: change, visit twice, count the reads.',
      'Keep tags narrow and in one file, and protect the webhook that uses them.',
      'Draw all caches between the database and the eye once, with the ones outside of Next.js.'
    ],
    sources: [
      ['Next.js: use cache', 'https://nextjs.org/docs/app/api-reference/directives/use-cache'],
      ['Next.js: cacheLife', 'https://nextjs.org/docs/app/api-reference/functions/cacheLife'],
      ['Next.js: revalidateTag', 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag'],
      ['Next.js: updateTag', 'https://nextjs.org/docs/app/api-reference/functions/updateTag'],
      ['Next.js: revalidatePath', 'https://nextjs.org/docs/app/api-reference/functions/revalidatePath'],
      ['Next.js: cacheHandlers', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers'],
      ['Next.js: Caching', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: unstable_cache', 'https://nextjs.org/docs/app/api-reference/functions/unstable_cache']
    ],
    portal: {
      good: ['With Cache Components nothing is remembered unless a function says `use cache`, with `cacheLife` for the time and `cacheTag` for labels. The arguments are the key. Server cache and static shell are shared by everybody, so personal parts are in `Suspense`.', 'Save first, then throw away. `updateTag` in a server action: the next request waits and sees the new value. `revalidateTag(tag, "max")` from a webhook: the next one still gets the old value. Several servers need a common store.'],
      code: { lang: 'js', tags: ['nextjs', 'caching', 'revalidation', 'use cache'], src: "export async function getProduct(id) {\n  'use cache';\n  cacheLife('hours');\n  cacheTag('products', 'product-' + id);\n  return db.product.find(id);\n}\n// server action: the person must see their own change\nawait db.product.update(id, { price });\nupdateTag('product-' + id);\n// webhook: old value at once, renewed behind it\nrevalidateTag('product-' + id, 'max');" }
    }
  });
})();
