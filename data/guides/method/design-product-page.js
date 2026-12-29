(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-product-page', {
    schema: 3,
    id: 'design-product-page',
    track: 'method',
    order: 9,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Design a product page for a shop: fast, findable and always right',
    concepts: ['system design', 'e-commerce', 'rendering', 'caching', 'performance'],
    goal: 'After this guide you can design a product page in 45 minutes: what is rendered where, what is cached for how long, and how price, stock and variants stay right.',
    ask: ['Which parts of the page are the **same for everybody**, and which are not?', 'Why may the **price** be cached differently from the description?', 'How do **variants** such as size and colour work, and where are they stored?', 'What happens at "Add to cart" if the price **has just changed**?'],
    plain: 'A person searches for a bag, finds your page in a search engine and opens it on a phone. The page must appear in about two seconds. It must show the right price. And a click on "Add to cart" must work at once. How do you design it?',
    start: {
      know: 'You know the plan for a design interview, the ways of rendering a page, HTTP caching and Core Web Vitals.',
      need: 'The central idea: a product page consists of parts that **age at different speeds**. A description is right for weeks, a price for minutes, the stock for seconds. Design each part by its age, and most decisions follow by themselves.'
    },
    words: [
      ['Variant', 'One version of a product that can be bought, for example "blue, size M".'], ['SKU', 'Stock keeping unit: the number that identifies one variant in the warehouse.'], ['LCP', 'Largest Contentful Paint: the moment at which the largest element in the window is visible. Good is 2.5 seconds or less.'], ['Static shell', 'The part of a page that is generated in advance and is the same for everybody.'], ['Revalidate', 'Ask or build again after some time, while the old version is still being served.'], ['Structured data', 'A description of the page for search engines, written as JSON in the HTML.'], ['Hydration', 'React connects its event handlers with the HTML that came from the server.'], ['Optimistic update', 'Show the result of an action before the server has confirmed it.']
    ],
    big: [
      { figure: 'page' },
      { table: { title: 'Every part has an age', head: ['Part', 'May be old for', 'So'], rows: [['name, text, pictures', 'hours', 'generated in advance, cached at the CDN'], ['price', 'about a minute', 'revalidated often, checked again in the cart'], ['stock', 'seconds', 'fetched after the page, checked again at the order'], ['reviews', 'an hour', 'loaded when they come near'], ['cart, name, "seen before"', 'not at all, personal', 'fetched in the browser, never in a shared cache']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['How many products, and how often do prices change? **500,000 products, prices some times a day.**', 'Must search engines find the page? **Yes. Half of the visitors come from there.**', 'Which devices? **80 per cent phones, many with a slow connection.**', 'What is not part of it today? **Payment, search, recommendations.**'] },
        { word: ['LCP', 'The goal as a number: LCP below 2.5 seconds for 75 per cent of the visits on phones. The largest element is nearly always the product picture.'] },
        { think: { q: 'Which of the four answers decides most of the design?', a: 'The second one. If search engines are to find the page, name, price and description must be in the HTML that the server sends. That excludes a page that is built only in the browser. The first answer then decides **when** this HTML is made.' } }
      ] },
      { title: 'Rendering: when is the HTML made?', body: [
        { word: ['Static shell', 'Name, text, pictures and price are the same for everybody. So one version per product is enough, and a CDN near the person can answer in about 50 milliseconds.'] },
        { word: ['Revalidate', 'Building 500,000 pages in advance would take hours. Build the 5,000 most visited ones, and the others at the first visit. After that they are cached.'] },
        { stepper: 'cache' },
        'If somebody changes a price, the shop system calls an address of the page server: "product 42 has changed". Only this one page is built again. This is called invalidation by tag.',
        { think: { q: 'Why not simply render every visit on the server?', a: 'It would work, and every price would be fresh. But each visit then needs a database, and the first byte comes after perhaps 400 instead of 50 milliseconds. On a day with ten times more visitors, all of them hit the database. A cache makes the normal case fast and the busy day harmless.' } }
      ] },
      { title: 'The data model: product and variants', body: [
        { word: ['Variant', 'A shirt in three sizes and two colours has up to six variants. Each has its own SKU, its stock and perhaps its own price.'] },
        { word: ['SKU', 'The cart stores the SKU, never "blue shirt, size M" as a text.'] },
        { play: { id: 'variants', title: 'Try it: which choices are still possible?', task: 'Choose `{ colour: "red" }`. Which size remains? Then add a red M with a stock of 0.', js: 'const variants = [\n  { sku: \'S1\', colour: \'blue\', size: \'S\', stock: 4 },\n  { sku: \'S2\', colour: \'blue\', size: \'M\', stock: 0 },\n  { sku: \'S3\', colour: \'red\',  size: \'S\', stock: 2 }\n];\nfunction options(name, chosen) {\n  const others = Object.entries(chosen).filter(([key]) => key !== name);\n  return [...new Set(variants.map(v => v[name]))].map(value => {\n    const fits = variants.filter(v => v[name] === value && others.every(([k, x]) => v[k] === x));\n    return { value, exists: fits.length > 0, buyable: fits.some(v => v.stock > 0) };\n  });\n}\nfor (const o of options(\'size\', { colour: \'blue\' })) console.log(o.value, \'exists\', o.exists, \'buyable\', o.buyable);\nfor (const o of options(\'colour\', { colour: \'blue\', size: \'M\' })) console.log(o.value, \'exists\', o.exists, \'buyable\', o.buyable);' } },
        'The chosen variant belongs into the URL: `/bag/42?colour=blue&size=M`. Then a link shows the same choice, the back button works, and a reload loses nothing.',
        { think: { q: 'With `?colour=blue`, the shared cache would keep a separate version for every combination. How do you avoid this?', a: 'Serve the same HTML for all combinations, and let the cache ignore these parameters. The HTML contains all variants, and the browser chooses one from the URL. A `<link rel="canonical">` without parameters tells search engines that it is one and the same page.' } }
      ] },
      { title: 'Loading: what comes first', body: [
        { word: ['Hydration', 'Only a few parts need JavaScript: the gallery, the choice of a variant, the button. The description needs none.'] },
        { ordered: ['**In the HTML:** name, price, main picture, variants, button, description.', '**At once, with priority:** the main picture with `fetchpriority="high"`, in the right size through `srcset`, and never `loading="lazy"`.', '**After that:** stock and cart, each in one small request.', '**When they come near:** reviews, similar products.'] },
        { figure: 'time' },
        { think: { q: 'The stock comes later than the page. What does the button show until then?', a: 'It is active from the beginning. Nearly all products are in stock, so waiting would slow down everybody because of a few. If the answer then says "sold out", the button changes and the reason stands beside it. The place for this line is reserved from the start, so that nothing jumps.' } }
      ] },
      { title: 'Deep dive: add to cart', body: [
        { word: ['Optimistic update', 'The number on the cart grows at once. In the background, the request runs.'] },
        { play: { id: 'cart', title: 'Try it: the server has the last word', wait: 500, task: 'Set the price in the shop to 499. What does the person see now?', js: 'const shop = { S1: { price: 549, stock: 1 } };\nconst server = async ({ sku, count, seenPrice }) => {\n  await new Promise(r => setTimeout(r, 30));\n  const item = shop[sku];\n  if (item.stock < count) return { ok: false, reason: \'only \' + item.stock + \' left\' };\n  return { ok: true, price: item.price, priceChanged: item.price !== seenPrice };\n};\nlet shown = 0;\nasync function add(sku, count, seenPrice) {\n  shown += count;\n  console.log(\'at once:\', shown);\n  const answer = await server({ sku, count, seenPrice });\n  if (!answer.ok) { shown -= count; console.log(\'taken back:\', shown, answer.reason); }\n  else if (answer.priceChanged) console.log(\'the price is now\', answer.price, \'instead of\', seenPrice);\n  else console.log(\'confirmed\');\n}\n(async () => { await add(\'S1\', 1, 499); await add(\'S1\', 2, 549); })();' } },
        'The browser sends the SKU, the number and the price **that it has shown**. It never decides the price. The server compares, and the person is told about a difference before paying.',
        { think: { q: 'Somebody clicks twice because nothing seems to happen. How do you prevent two bags?', a: 'With an idempotency key: the browser creates a random id per click intention and sends it along. If the same id comes again, the server gives the first answer once more and adds nothing. A blocked button helps too, but not against a repeated request after a broken connection.' } }
      ] },
      { title: 'Quality', body: [
        { word: ['Structured data', 'A `Product` with name, picture, price, currency and availability as JSON-LD. Search engines can then show price and stars directly in the results. It must contain the same as the visible page.'] },
        { ordered: ['**Accessibility:** colours and sizes are radio buttons with visible names, not coloured `div`s. A sold-out size stays reachable and says so. Pictures have useful alt texts.', '**Layout:** width and height for all pictures, reserved space for stock and reviews.', '**Security:** reviews come from strangers. Show them as text, never as HTML.', '**Measuring:** LCP and INP of real visitors, plus the share of visits with "Add to cart".', '**Tests:** the choice of variants as pure functions, one end-to-end test from page to cart.'] },
        { think: { q: 'The marketing team wants to add five external scripts. What do you say?', a: 'I ask what each one is for, and load them after the page has become usable. I agree on a budget, for example 100 kilobytes and no task longer than 50 milliseconds, and I measure each script separately. A script that costs 300 milliseconds LCP should earn more than it costs in sales.' } }
      ] }
    ],
    deeper: [
      { title: 'Prices per country or customer', body: [
        'If the price depends on the country, the country becomes part of the cache key: one version per country, not per person. If it depends on the single customer, take the price out of the static part and load it separately, with a reserved place. Search engines then see the normal price.'
      ] },
      { title: 'A sale at midnight', body: [
        'At 0:00 thousands of prices change at the same time, and thousands of pages become invalid. If all are rebuilt at once, the database is overloaded. Build the sale pages in advance with a start time in the data, or stagger the invalidation, and serve the old page in the meantime. The cart always calculates with the right price.'
      ] },
      { title: 'Products that no longer exist', body: [
        'If it comes back, show the page with "sold out" and similar products. If it is gone for ever, answer with status 404 or 410, or redirect with 301 to the successor. A page that says "not found" with status 200 stays in the search engine for months.'
      ] },
      { title: 'Instant navigation from the list', body: [
        'In the list, the browser already knows name, picture and price. When a link comes into view or is touched, load the page in advance. With the View Transitions API, the picture can move from the list to its place on the product page, which makes the change feel shorter.'
      ] }
    ],
    walk: [
      'The page as a component tree with the decision for each part. This is what you would draw:',
      { code: { label: 'product page', lang: 'text', src: 'ProductPage                 static, per product, revalidated by tag "product:42"\n├─ Breadcrumb               static\n├─ Gallery                  static HTML, small script for swiping; first picture has priority\n├─ BuyBox                   static HTML with price and all variants\n│   ├─ VariantPicker        client; state in the URL\n│   ├─ StockLine            client; GET /stock/42, 5 s cache, reserved height\n│   └─ AddToCart            client; POST /cart/items, optimistic, idempotency key\n├─ Description              static, no script\n├─ Reviews                  loaded when near; first page of 10, cursor\n└─ JsonLd                   static, same values as visible', notes: ['**Server first:** without JavaScript, everybody can still read name, price and description.', '**Only three client parts:** picker, stock and button.', '**The tag** connects a change in the shop system with exactly one page.'] } },
      'And the two requests that matter:',
      { code: { label: 'interfaces', lang: 'text', src: 'GET /api/stock/42\n200  Cache-Control: public, max-age=5\n{ "S1": 4, "S2": 0, "S3": 2 }\n\nPOST /api/cart/items\nIdempotency-Key: 5f1c…\n{ "sku": "S1", "count": 1, "seenPrice": { "amount": 54900, "currency": "INR" } }\n\n200 { "cart": { "count": 3 }, "priceChanged": false }\n409 { "error": "not_enough_stock", "available": 1 }', notes: ['**54900** is the price in paise. Whole numbers avoid rounding mistakes such as `0.1 + 0.2`.', '**5 seconds of cache** for the stock mean that 1,000 visitors cause one question to the warehouse and not 1,000.', '**409** says "your request is fine, but it conflicts with the present state".'] } }
    ],
    mistakes: [
      { wrong: 'The whole page is rendered in the browser.', right: 'Name, price and picture stand in the HTML from the server.' },
      { wrong: 'One cache time for everything.', right: 'Each part by its age.' },
      { wrong: 'The main picture is lazy-loaded.', right: 'It gets priority. Everything below is lazy.' },
      { wrong: 'The browser sends the price that is to be paid.', right: 'It sends the price it has seen. The server decides.' },
      { wrong: 'The chosen size only in state.', right: 'In the URL, so that links, reload and back button work.' }
    ],
    say: [
      'I would split the page by how quickly each part goes stale. Name, description and price are the same for everyone, so I pre-render them, cache them at the CDN and revalidate by tag when the product changes.',
      'Stock and cart are fetched on the client after the first paint, because they change by the second or belong to one person. Personal data never goes into a shared cache.',
      'The LCP element is the product image, so it is in the HTML with high fetch priority and the right size. Only the variant picker, the stock line and the button hydrate.',
      'Add to cart is optimistic with an idempotency key. The server owns price and stock, and if the price has changed, we say so before checkout.'
    ],
    follow: [
      ['How would you handle 100 variants?', 'I send a compact table of SKU, options, price and stock with the page. That is a few kilobytes. For thousands of combinations, such as a configurable laptop, I would ask the server for the possible options after each choice.'],
      ['How do you know that the page is fast enough?', 'Real user monitoring: the 75th percentile of LCP, INP and CLS, separated by device and country. In addition, a budget in the build pipeline that fails a pull request which adds too much JavaScript.'],
      ['What does the page do if the stock service is down?', 'It stays usable. The line says nothing about the stock, the button remains active, and the cart checks again. An optional service must never block the purchase.'],
      ['Server Components or a classic page with hydration?', 'Server Components fit well: most of the page never becomes interactive, so its code need not be sent. The three client parts are small islands. The idea also works without them, for example with Astro or plain templates.']
    ],
    quiz: [
      ['Which part ages fastest: description, price or stock?', 'The stock.'],
      ['Why is the first picture not lazy?', 'It is the LCP element and should come as early as possible.'],
      ['Where is the chosen variant stored?', 'In the URL.'],
      ['What does the cart store?', 'The SKU and the number.'],
      ['Which status fits "not enough in stock"?', '409, Conflict.'],
      ['Why does the browser send the price it has seen?', 'So that the server can notice a difference and tell the person.']
    ],
    takeaways: [
      'Design each part by its age.',
      'Static for everybody, separate for personal things.',
      'The picture first, everything else later.',
      'Variants in the URL, SKU in the cart.',
      'The server decides price and stock.'
    ],
    figures: [
      { id: 'page', viewBox: '0 0 360 230', title: 'The page, coloured by age', desc: 'Picture, name and description static; price revalidated; stock and cart live; reviews loaded later.', caption: 'Green: hours. Yellow: a minute. Red: seconds or personal. Grey: loaded later.',
        svg: `${B(4, 4, 270, 30, 'f-green', 'shop, search')}${B(280, 4, 76, 30, 'f-red', 'cart')}${B(4, 42, 172, 120, 'f-green', 'picture')}${B(184, 42, 172, 28, 'f-green', 'name')}${B(184, 76, 172, 28, 'f-yellow', 'price')}${B(184, 110, 82, 24, 'f-green', 'sizes')}${B(274, 110, 82, 24, 'f-red', 'stock')}${B(184, 140, 172, 22, 'f-purple', 'add to cart')}${B(4, 170, 172, 54, 'f-green', 'description')}${B(184, 170, 172, 54, 'f-grey', 'reviews')}` },
      { id: 'time', viewBox: '0 0 360 130', title: 'What the person sees, and when', desc: 'HTML at 0.3 s, picture at 1.4 s, stock at 1.7 s, button works at 1.9 s.', caption: 'Assumed values for a phone with a slow connection. The picture does not wait for any JavaScript.',
        svg: `${L('M10 60 H350')}${[[40, 'HTML', '0.3 s'], [150, 'picture', '1.4 s'], [225, 'stock', '1.7 s'], [310, 'button', '1.9 s']].map(([x, a, b], i) => `<circle class="${['f-green', 'f-green', 'f-red', 'f-purple'][i]}" cx="${x}" cy="60" r="9"/>${T(x, 38, a)}${T(x, 92, b, 'd-dim d-small d-mid')}`).join('')}` }
    ],
    steppers: [
      { id: 'cache', viewBox: '0 0 360 130', title: 'A price changes', desc: 'Visitor gets the cached page; price changes; tag invalidates; next visitor gets new page.',
        svg: frames([[['page: 499', 'price 499'], 'The CDN has the page with 499. Visitors get it in about 50 ms.'], [['page: 499', 'price 549'], 'Somebody changes the price in the shop system. The page is old for a moment.'], [['invalid', 'price 549'], 'The shop system reports "product:42". The CDN marks exactly this page as old.'], [['page: 549', 'price 549'], 'The page is built again. From now on, everybody gets 549.']].map(([[a, b], t]) => [t, `${B(4, 40, 80, 46, 'f-blue', 'visitor')}${A('M86 63 H114')}${B(118, 40, 110, 46, a === 'invalid' ? 'f-red' : 'f-green', a, 'CDN')}${A('M230 63 H258')}${B(262, 40, 94, 46, 'f-yellow', b, 'shop')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['design-csr-ssr-ssg-isr', 'when HTML is made'], ['cdn-cache-key', 'what a CDN stores'], ['responsive-product-image-gallery', 'pictures in the right size'], ['optimistic-add-to-cart-server-actions', 'the button']],
    related: ['design-method', 'lcp-38s-nextjs-pdp', 'optimistic-add-to-cart-server-actions', 'url-driven-search-filters', 'seo-metadata-assets'],
    staff: ['Name the owners: who may add a script, who invalidates the cache, who watches the numbers.', 'Say what you would build in the first two weeks: static page, button, measuring. Reviews later.', 'Connect speed with money: agree on an experiment before a large rebuild.'],
    sources: [
      ['web.dev: Largest Contentful Paint', 'https://web.dev/articles/lcp'],
      ['Next.js: Incremental Static Regeneration', 'https://nextjs.org/docs/app/guides/incremental-static-regeneration'],
      ['Google Search Central: Product structured data', 'https://developers.google.com/search/docs/appearance/structured-data/product'],
      ['MDN: fetchpriority', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/fetchPriority']
    ],
    portal: { good: ['Split the page by how fast each part goes stale: static name, text and pictures at the CDN, price revalidated by tag, stock and cart fetched on the client, reviews when near.', 'The LCP image is in the HTML with high priority; only picker, stock and button hydrate; the variant lives in the URL. Add to cart is optimistic with an idempotency key, and the server decides price and stock.'], code: { lang: 'jsx', tags: ['system design', 'e-commerce'], src: 'export const revalidate = 3600;\nexport default async function ProductPage({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);        // cached, tag "product:" + id\n  return (\n    <main>\n      <img src={product.image} fetchPriority="high" width={800} height={800} alt={product.imageAlt} />\n      <h1>{product.name}</h1>\n      <Price amount={product.price} />\n      <BuyBox variants={product.variants} />   {/* client: URL state, stock, add to cart */}\n      <Suspense fallback={<ReviewsSkeleton />}><Reviews id={id} /></Suspense>\n    </main>\n  );\n}' } }
  });
})();
