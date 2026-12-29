(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('seo-metadata-assets', {
    schema: 3,
    id: 'seo-metadata-assets',
    track: 'next',
    order: 6,
    level: 'Medium',
    title: 'SEO, metadata and assets in Next.js: metadata API, images, fonts and scripts',
    concepts: ['nextjs', 'seo', 'metadata', 'next/image', 'next/font', 'next/script', 'core web vitals'],
    verified: '2026-12-29',
    goal: 'After this guide you can give every page a good title and description, control what search engines may show, and load pictures, fonts and scripts properly.',
    ask: ['How does Next.js **merge** the metadata of a layout and a page?', 'What is the difference between **`noindex`** and **`Disallow`** in `robots.txt`?', 'How do you give an unknown product a **real 404**?', 'What do **`next/image`**, **`next/font`** and **`next/script`** do for you?'],
    plain: 'Your page is finished. How do Google and a preview in a chat find out what it is about, and why does the picture jump while loading?',
    start: {
      know: 'You know pages, layouts and server components.',
      need: 'Every HTML page has a part that nobody sees: the `<head>`. Search engines and chat programs read it. This guide fills it, and then takes care of the heavy files.'
    },
    words: [
      ['SEO', 'Search engine optimisation: helping search engines to find and understand a page.'], ['Metadata', 'Information **about** the page: title, description, preview picture.'], ['Crawler', 'A program that visits pages for a search engine.'], ['Index', 'The list of pages that a search engine can show.'], ['Canonical address', 'The one official address if a page can be reached by several.'], ['Open Graph', 'The tags for the preview in chats and social networks.'], ['Sitemap', 'A file with a list of all your pages.'], ['Structured data', 'Facts for machines, for example price and rating, as JSON.'], ['Layout shift', 'Something jumps because space was not reserved.'],
      ['Core Web Vitals', 'Three measured numbers for loading, reacting and jumping: LCP, INP and CLS.']
    ],
    big: [
      { figure: 'readers' },
      'Three different readers need three different things. All of them are in the `<head>`:',
      { lines: { title: 'What stands in the head', lang: 'html', rows: [
        ['<title>Pen | Example Shop</title>', 'The tab, and the blue line in the search results.'],
        ['<meta name="description" content="…">', 'The two lines below it.'],
        ['<link rel="canonical" href="…">', 'The official address.'],
        ['<meta property="og:image" content="…">', 'The picture of the preview in a chat.']
      ] } }
    ],
    lesson: [
      {
        title: 'Metadata: export an object',
        body: [
          { word: ['SEO', 'The most important part is simple: useful content, a clear title, real headings, fast pages. The tags help with it.'] },
          { word: ['Metadata', 'In Next.js you do not write the tags yourself. You export an object, and Next.js builds the tags out of it.'] },
          { code: { label: 'app/layout.jsx', lang: 'jsx', src: "export const metadata = {\n  metadataBase: new URL('https://example.com'),\n  title: { default: 'Example Shop', template: '%s | Example Shop' },\n  description: 'Pens, bags and books.',\n};" } },
          { code: { label: 'app/about/page.jsx', lang: 'jsx', src: "export const metadata = { title: 'About us' };\n// result: <title>About us | Example Shop</title>" } },
          { lines: { title: 'The parts', lang: 'js', rows: [
            ['metadataBase', 'Makes full addresses out of `/pen.png`. Without it, previews point to `localhost`.'],
            ['template', '`%s` is replaced by the title of the page.'],
            ['default', 'For pages without a title of their own.']
          ] } },
          { think: { q: 'The about page has no `description` of its own. What appears?', a: 'The one from the layout. Fields that the page does not set are inherited.' } }
        ]
      },
      {
        title: 'Merged, but only on the first level',
        body: [
          { word: ['Open Graph', 'The preview in a chat uses the field `openGraph`. It is itself an object, and there lies a trap:'] },
          { stepper: 'merge' },
          'If the page sets `openGraph`, it replaces the **whole** object. So keep the common part in a variable and spread it in:',
          { code: { label: 'app/pen/page.jsx', lang: 'jsx', src: "import { sharedOpenGraph } from '@/lib/seo';\n\nexport const metadata = {\n  title: 'Pen',\n  openGraph: { ...sharedOpenGraph, title: 'Pen' },\n};" } },
          { play: { id: 'merge', title: 'Try it: the same rule in plain JavaScript', js: "const layout = { title: 'Shop', openGraph: { siteName: 'Example Shop', image: '/shop.png' } };\nconst page   = { title: 'Pen',  openGraph: { title: 'Pen' } };\n\nconsole.log({ ...layout, ...page });\n\nconst better = { ...page, openGraph: { ...layout.openGraph, title: 'Pen' } };\nconsole.log({ ...layout, ...better });", task: 'Which two fields are missing in the first result?' } },
          { think: { q: 'Where does this behaviour remind you of something?', a: 'Of `{ ...a, ...b }`. It is a shallow copy: only the first level is merged.' } }
        ]
      },
      {
        title: 'Metadata from data',
        body: [
          'For a product page, the title comes from the database. Then export a function:',
          { lines: { title: 'app/product/[id]/page.jsx', lang: 'jsx', rows: [
            ['import { cache } from \'react\';', 'The helper from React for the next line.'],
            ['const getProduct = cache(id => db.products.find(id));', '`cache` remembers the result during one visit. Both functions below need the product, but the database is asked once.'],
            ['export async function generateMetadata({ params }) {', 'Next.js calls this function to fill the `<head>`.'],
            ['  const { id } = await params;', '`params` is a promise in the newer versions, so it needs `await`.'],
            ['  const product = await getProduct(id);', 'Fetch the product.'],
            ['  if (!product) return {};', 'There is no such product, so there is no metadata. The page itself takes care of the 404.'],
            ['  return {', 'These values end up in the `<head>`.'],
            ['    title: product.name,', 'The title in the tab and in the search results.'],
            ['    description: product.summary,', 'The short text below it in the search results.'],
            ['    alternates: { canonical: \'/product/\' + id },', 'The main address of this page.'],
            ['  };', ''],
            ['}', ''],
            ['export default async function Page({ params }) {', 'The page itself.'],
            ['  const { id } = await params;', 'The same number from the address.'],
            ['  const product = await getProduct(id);', 'This call gets the remembered product.'],
            ['  if (!product) notFound();', 'Stops here and shows the 404 page, with the right status code.'],
            ['  return <h1>{product.name}</h1>;', 'The visible content.'],
            ['}', '']
          ] } },
          { word: ['Canonical address', '`/product/7`, `/product/7?ref=mail` and `/product/7?sort=new` show the same page. The canonical address says which one counts.'] },
          { think: { q: 'Why must you not write the canonical address into the root layout?', a: 'Every page would inherit it. Then all pages would say: "The official page is the home page." Search engines would drop them.' } }
        ]
      },
      {
        title: 'What does a search result consist of?',
        body: [
          'It helps to know the way backwards: from the line in the results to your code.',
          { table: { title: 'From the result to the code', head: ['What people see', 'Where does it come from?', 'Good length'], rows: [
            ['the blue line', '`title`', 'about 50 to 60 characters'],
            ['the grey text below', '`description`, or a passage that fits the search', 'about 150 characters'],
            ['the path above', 'the address, or `BreadcrumbList` in the JSON', 'short words'],
            ['stars, price', 'the structured data', 'only if they are also visible on the page']
          ] } },
          'Search engines may replace your title and your text if they think that another passage fits better. This often happens if all pages have the same title. So write for each page **what makes it different**: "Blue ballpoint pen, refillable" and not "Product | Shop".',
          'Each page needs exactly **one** clear `<h1>`, and links with real words. "Our blue pens" tells the crawler something about the target. "Click here" tells it nothing.',
          { think: { q: 'A shop has a filter: `/pens?colour=blue&sort=price`. Should each combination be in the results?', a: 'Hardly any of them. Give the important ones an address of their own, such as `/pens/blue`. For all others the canonical address points to `/pens`.' } }
        ]
      },
      {
        title: 'Fetch and list: two different things',
        body: [
          { word: ['Crawler', 'It works in two steps. First it **fetches** the page.'] },
          { word: ['Index', 'Then it decides whether the page goes **into the list**.'] },
          { table: { title: 'Two switches', head: ['Switch', 'What it says'], rows: [['`Disallow: /admin` in `robots.txt`', 'Do not **fetch** these pages.'], ['`robots: { index: false }` in the metadata (noindex)', 'Do not **show** this page.']] } },
          { demo: 0 },
          '`Disallow` does **not** hide a page. If someone links to it, it can still appear in the results, without a description. And anyone who may not fetch the page never sees the `noindex` in it. So for "do not show": allow fetching and set `noindex`.',
          { word: ['Sitemap', 'Create `app/sitemap.js`. It returns a list of addresses. Crawlers find new pages faster with it.'] },
          { think: { q: 'Is `noindex` enough for a page with private data?', a: 'No. Everybody with the address can still open it. Private data needs a login.' } }
        ]
      },
      {
        title: 'An honest 404 and facts for machines',
        body: [
          'A page that does not exist must say so with **status 404**. Otherwise search engines collect thousands of empty pages. Call `notFound()` before the first piece of the page has been sent. After that, the status is already 200; then Next.js at least adds a `noindex`.',
          { word: ['Structured data', 'With JSON you tell a search engine facts such as the price. The results can then show it.'] },
          { lines: { title: 'in the product page', lang: 'jsx', rows: [
            ['const data = {', 'An object that describes the product for machines.'],
            ['  \'@context\': \'https://schema.org\',', 'It says which vocabulary we use. Schema.org is a common one that search engines understand.'],
            ['  \'@type\': \'Product\',', 'The thing is a product.'],
            ['  name: product.name,', 'The same name as on the page. The facts must agree with what people see.'],
            ['  offers: { \'@type\': \'Offer\', price: product.price, priceCurrency: \'INR\' },', 'The offer, with price and currency.'],
            ['};', ''],
            ['<script', 'A `<script>` that does not run.'],
            ['  type="application/ld+json"', 'This type says that it only contains data.'],
            ['  dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, \'\\\\u003c\') }}', 'React would change the quotation marks in normal text, so we insert the text directly. `replace` makes every `<` harmless.'],
            ['/>', '']
          ] } },
          { think: { q: 'What is the `.replace(/</g, …)` for?', a: 'If a product name contains `</script>`, the element would end there, and the rest would run as HTML. This is an XSS hole.' } }
        ]
      },
      {
        title: 'Pictures, fonts and scripts',
        body: [
          { word: ['Layout shift', 'The text is there, then a picture appears and pushes everything down. The cure is always the same: reserve the space.'] },
          { lines: { title: 'next/image', lang: 'jsx', rows: [
            ['<Image src="/pen.jpg" alt="A blue pen"', 'Makes smaller versions and modern formats.'],
            ['  width={800} height={600}', 'Reserves the space with the right ratio.'],
            ['  sizes="(width < 600px) 100vw, 400px"', 'How wide will it be? Then the browser chooses the right version.'],
            ['  loading="eager" fetchPriority="high" />', 'Only for the **one** large picture at the top. All others load late.']
          ] } },
          { lines: { title: 'next/font and next/script', lang: 'jsx', rows: [
            ['import { Inter } from \'next/font/google\';', 'A Google font. It is downloaded at the build, not when someone visits.'],
            ['import Script from \'next/script\';', 'The component for scripts from elsewhere.'],
            ['const inter = Inter({ subsets: [\'latin\'] });', 'Take only the characters for Latin writing. This keeps the file small.'],
            ['// the font file lies on your own server, with a matching replacement font', 'So the browser of the visitor never talks to Google. The replacement font has almost the same width, so nothing jumps.'],
            ['<html lang="en" className={inter.className}>', '`className` switches the font on for the whole page.'],
            ['  <body>', ''],
            ['    {children}', 'The page.'],
            ['    <Script src="/chat.js" strategy="lazyOnload" />', '`lazyOnload` loads the chat only after everything else.'],
            ['  </body>', ''],
            ['</html>', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Does `next/script` make a slow script fast?', a: 'No. It only chooses **when** it runs. The work remains the same. The best script is the one you leave out.' } }
        ]
      },
      {
        title: 'What does speed have to do with the ranking?',
        body: [
          'Search engines want to send people to pages that do not annoy them. Google measures this on real devices, in the browsers of real visitors:',
          { word: ['Core Web Vitals', 'Three numbers. They are taken at the **75th percentile**: 75 of 100 visits must be at least this good.'] },
          { table: { title: 'The three numbers', head: ['Name', 'Question', 'Good'], rows: [
            ['**LCP**', 'When is the largest element visible?', 'up to 2.5 s'],
            ['**INP**', 'How long until the page reacts to a click?', 'up to 200 ms'],
            ['**CLS**', 'How much does the page jump?', 'up to 0.1']
          ] } },
          'Each tool from this guide helps one of them:',
          { table: { title: 'Which tool helps where?', head: ['Tool', 'Number'], rows: [
            ['`next/image` with `fetchPriority="high"` for the main picture', 'LCP'],
            ['`sizes` right, so that no picture is too large', 'LCP'],
            ['`width` and `height`, `next/font` with a matching replacement font', 'CLS'],
            ['`next/script` with `lazyOnload`, small client components', 'INP']
          ] } },
          'How important is it? Content comes first. A quick page with nothing on it does not rank. But between two equally good pages, speed can decide. And quite apart from Google: people leave slow pages.',
          { play: { id: 'p75', title: 'Try it: the 75th percentile', task: 'Two slow visits become quick. Does the number change?', js: "const lcp = [1.2, 1.4, 1.5, 1.8, 2.0, 2.1, 2.3, 2.6, 4.8, 7.0];       // seconds, ten visits\nconst p75 = list => [...list].sort((a, b) => a - b)[Math.ceil(list.length * 0.75) - 1];\nconst average = list => list.reduce((a, b) => a + b, 0) / list.length;\n\nconsole.log('average:', average(lcp).toFixed(2), 's');\nconsole.log('p75:    ', p75(lcp), 's', p75(lcp) <= 2.5 ? 'good' : 'too slow');" } },
          "Do not confuse the measurement on your computer (Lighthouse) with this one. Lighthouse simulates **one** visit and is good for finding causes. What counts for the search are the real visits of the last 28 days. You find them in Google's Search Console and in PageSpeed Insights.",
          { think: { q: 'You make the page faster today. When does Google see it?', a: 'Slowly, over the next 28 days, because old visits are still in the calculation. So measure real visits yourself as well, for example with `useReportWebVitals`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Late metadata', body: [
        'If `generateMetadata` is slow, Next.js sends the page already and adds the tags later. Browsers and Google can deal with that. For simple preview programs it waits, so that everything is in the head.'
      ] },
      { title: 'Can Google read a client-rendered page?', body: [
        'Usually yes, because it runs JavaScript. But later and less reliably. Many other programs do not run any. So public content belongs in the HTML.'
      ] },
      { title: 'Several languages', body: [
        'With `alternates: { languages: { en: \'/en\', hi: \'/hi\' } }` you say that pages belong together. Each language keeps its own canonical address.'
      ] },
      { title: 'Preview picture by code', body: [
        'A file `opengraph-image.jsx` in the folder of the page creates a picture with the name of the product at build time or on demand.'
      ] }
    ],
    walk: [
      'You can only be sure if you look at the finished pages. This script checks all addresses of the sitemap against the production build:',
      { code: { label: 'check-seo.mjs', lang: 'js', src: "const base = 'http://localhost:3000';\nconst xml = await (await fetch(base + '/sitemap.xml')).text();\nconst paths = [...xml.matchAll(/<loc>(.*?)<\\/loc>/g)].map(m => new URL(m[1]).pathname);\n\nconst titles = new Set();\nfor (const path of paths) {\n  const response = await fetch(base + path);\n  const html = await response.text();\n  const title = html.match(/<title>(.*?)<\\/title>/)?.[1];\n  const canonical = html.match(/rel=\"canonical\" href=\"(.*?)\"/)?.[1];\n\n  if (response.status !== 200) console.error(path, 'status', response.status);\n  if (!title || titles.has(title)) console.error(path, 'title missing or twice');\n  if (!canonical?.endsWith(path)) console.error(path, 'wrong canonical');\n  titles.add(title);\n}\nconsole.log(paths.length, 'pages checked');", notes: [
        '**The sitemap is the list.** So new pages are checked automatically.',
        '**Titles must be different.** The same title everywhere is the most common mistake.',
        '**Against the build**, not against `next dev`.'
      ] } },
      'And the function for the sitemap itself:',
      { code: { label: 'app/sitemap.js', lang: 'js', src: "export default async function sitemap() {\n  const products = await getProducts();\n  return [\n    { url: 'https://example.com/' },\n    ...products.map(p => ({ url: 'https://example.com/product/' + p.id, lastModified: p.updatedAt })),\n  ];\n}" } }
    ],
    mistakes: [
      { wrong: 'I set `openGraph.title`, and the rest comes from the layout.', right: 'The whole object is replaced. Spread the common part in.' },
      { wrong: '`Disallow` keeps a page out of Google.', right: 'It only forbids fetching. For not showing: `noindex`.' },
      { wrong: 'One canonical address in the root layout.', right: 'Every page needs its own.' },
      { wrong: 'All pictures with high priority.', right: 'Only the one large picture at the top.' },
      { wrong: 'The preview works on my computer.', right: 'Without `metadataBase` it points to `localhost`.' },
      { wrong: 'Looking only at the Lighthouse number on your own computer.', right: 'What counts are real visits. Look at the 75th percentile in the Search Console.' }
    ],
    say: [
      'I put the common metadata into the layout with a title template and metadataBase. Pages set their own, and generateMetadata uses the same cached function as the page. The merge is shallow, so I spread openGraph.',
      'Disallow stops fetching, noindex stops showing. Unknown addresses get a real 404. The canonical address belongs in each page, never in the layout.',
      'Pictures get their size and a good sizes value, the main picture loads at once, fonts come from our own server. And a script checks the sitemap against the build: status, title and canonical address.'
    ],
    follow: [
      ['A product is sold out for ever. Do you delete the page?', 'If there is a successor, redirect with 308. If people still look for it, keep it with a note. Otherwise 404.'],
      ['How do you keep a PDF out of the index?', 'It has no `<head>`. Send the header `X-Robots-Tag: noindex`.'],
      ['How do you see what Google knows?', 'In the Google Search Console: which pages are in the index, and which errors there are.'],
      ['Does `keywords` help?', 'No, search engines have ignored this tag for years.'],
      ['What do the Core Web Vitals have to do with SEO?', 'They are one of the signals. Content counts more, but between similar pages speed can decide. Google takes the 75th percentile of real visits.']
    ],
    quiz: [
      ['What does `%s | Example Shop` do?', 'It is the template: `%s` is replaced by the title of the page.'],
      ['The page sets `openGraph`. What happens to that of the layout?', 'It is replaced completely.'],
      ['How do you prevent a page from being shown in the results?', 'With `noindex`, and fetching must be allowed.'],
      ['What is a canonical address?', 'The official one, if a page can be reached by several.'],
      ['Why does `<Image>` need width and height?', 'To reserve the space, so that nothing jumps.'],
      ['Which picture gets high priority?', 'Only the large one at the top.'],
      ['Which of the three numbers does `width` and `height` on a picture help?', 'CLS.']
    ],
    takeaways: [
      'Every page: its own title, description and canonical address.',
      'Metadata is merged on the first level only.',
      'Fetching and showing are two different switches.',
      'Reserve the space for pictures.',
      'Check the finished pages with a script.'
    ],
    figures: [
      {
        id: 'readers', viewBox: '0 0 360 190', title: 'Three readers of the head',
        desc: 'The head is read by the search engine (title, description, canonical), the chat preview (Open Graph) and the browser (tab, fonts, styles).',
        caption: 'The visitor does not see the head, but all three depend on it.',
        svg: `${B(100, 8, 160, 48, 'f-yellow', 'The head', 'of your page')}${A('M130 56 L74 100')}${A('M180 56 V100')}${A('M230 56 L286 100')}${B(6, 104, 110, 66, 'f-blue', 'Search', 'title, canonical')}${B(125, 104, 110, 66, 'f-blue', 'Chat', 'picture, title')}${B(244, 104, 110, 66, 'f-blue', 'Browser', 'tab, fonts')}`
      }
    ],
    steppers: [
      {
        id: 'merge', viewBox: '0 0 360 190', title: 'What is left of the layout?',
        desc: 'Layout has title and openGraph with siteName and image. Page has title and openGraph with title. The result loses siteName and image. With spread, all three are there.',
        svg: frames([
          ['The layout has an openGraph object with two fields.', `${T(8, 18, 'Layout', 'd-bold')}${B(8, 28, 160, 40, 'f-blue', 'title: Shop')}${B(8, 80, 160, 60, 'f-blue', 'openGraph', 'siteName, image')}${T(192, 18, 'Page', 'd-bold')}${B(192, 28, 160, 40, 'f-grey', '…')}${B(192, 80, 160, 60, 'f-grey', '…')}`],
          ['The page has a title and an openGraph with only one field.', `${T(8, 18, 'Layout', 'd-bold')}${B(8, 28, 160, 40, 'f-blue', 'title: Shop')}${B(8, 80, 160, 60, 'f-blue', 'openGraph', 'siteName, image')}${T(192, 18, 'Page', 'd-bold')}${B(192, 28, 160, 40, 'f-yellow', 'title: Pen')}${B(192, 80, 160, 60, 'f-yellow', 'openGraph', 'title')}`],
          ['The result: the object of the page wins completely. siteName and image are gone.', `${T(8, 18, 'Result', 'd-bold')}${B(8, 28, 160, 40, 'f-green', 'title: Pen')}${B(8, 80, 160, 60, 'f-red', 'openGraph', 'title')}${T(192, 106, 'No picture in', 'd-text')}${T(192, 126, 'the preview!', 'd-text')}`],
          ['With { ...sharedOpenGraph, title } all three fields are there.', `${T(8, 18, 'Result', 'd-bold')}${B(8, 28, 160, 40, 'f-green', 'title: Pen')}${B(8, 80, 200, 60, 'f-green', 'openGraph', 'siteName, image, title')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Fetch? Show?',
        intro: 'Set the two switches and see what a search engine can do.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ro-d"> Disallow in robots.txt</label><label><input type="checkbox" class="ro-n"> noindex in the page</label></div><div class="demo-stage"><p>May fetch the page: <b class="ro-a"></b></p><p>Sees the noindex: <b class="ro-b"></b></p><p>Can appear in the results: <b class="ro-c"></b></p></div><p class="demo-readout ro-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const d = $('.ro-d').checked, n = $('.ro-n').checked; G.put($('.ro-a'), d ? 'no' : 'yes'); G.put($('.ro-b'), !n ? 'there is none' : d ? 'no' : 'yes'); G.put($('.ro-c'), n && !d ? 'no' : d ? 'yes, without a description' : 'yes'); G.put($('.ro-r'), d && n ? 'The classic mistake: the noindex is never read, because fetching is forbidden.' : n ? 'Right, if the page should not be found.' : d ? 'It is only not fetched. A link from outside is enough to list it.' : 'The normal case.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Only one combination really keeps the page out: noindex without Disallow.'
      },
      {
        title: 'Reserve the space',
        intro: 'Load the picture with and without a reserved space, and watch the text.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ls-c"> width and height are known</label><button type="button" class="ls-b">Load again</button></div><div class="demo-stage"><div class="ls-p"></div><p class="ls-t">You are just reading this line.</p></div><p class="demo-readout ls-r" aria-live="polite"></p>`,
        css: `.ls-p{width:200px;max-width:100%;background:var(--line);border-radius:8px}.ls-p.ls-on{background:var(--accent)}`,
        js(root, G) {
          const p = root.querySelector('.ls-p'), r = root.querySelector('.ls-r'), c = root.querySelector('.ls-c'); let t;
          function load() { clearTimeout(t); p.className = 'ls-p'; p.style.height = c.checked ? '100px' : '0'; G.put(r, 'The picture is loading…'); t = setTimeout(() => { p.classList.add('ls-on'); p.style.height = '100px'; G.put(r, c.checked ? 'The picture is there. The line has not moved.' : 'The picture is there, and the line jumped down by 100 pixels.'); }, 1200); }
          root.querySelector('.ls-b').addEventListener('click', load); c.addEventListener('change', load); load();
        },
        read: 'The browser only needs the ratio. So width and height are enough, even if CSS changes the size.'
      }
    ],
    prereqs: [['nextjs-from-zero', 'pages and layouts'], ['app-router-rendering', 'why the status is fixed after the first piece'], ['core-web-vitals-lcp-inp-cls', 'the numbers that pictures and fonts can spoil']],
    related: ['lcp-38s-nextjs-pdp', 'cls-regression-nextjs-catalog', 'tame-third-party-scripts', 'nextjs-from-zero', 'xss'],
    staff: [
      'Walk through the sitemap in the pipeline and check status, title, canonical and picture of each page.',
      'Keep the public address in one file, and remember that prerendered pages contain the value of the build.',
      'Protect test environments with a login, and fail the test if `noindex` reaches a page of the sitemap.',
      'Promise pages that can be found and understood, and never a ranking.'
    ],
    sources: [
      ['Next.js Docs: generateMetadata, merging and streaming', 'https://nextjs.org/docs/app/api-reference/functions/generate-metadata'],
      ['Next.js Docs: loading.js, status codes', 'https://nextjs.org/docs/app/api-reference/file-conventions/loading'],
      ['Next.js Docs: Image component', 'https://nextjs.org/docs/app/api-reference/components/image'],
      ['Next.js Docs: Font module', 'https://nextjs.org/docs/app/api-reference/components/font'],
      ['Next.js Docs: JSON-LD', 'https://nextjs.org/docs/app/guides/json-ld'],
      ['Google Search Central: Block indexing with noindex', 'https://developers.google.com/search/docs/crawling-indexing/block-indexing'],
      ['Google Search Central: Specify a canonical URL', 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls'],
      ['Google Search Central: Understanding page experience', 'https://developers.google.com/search/docs/appearance/page-experience'],
      ['Google Search Central: SEO starter guide', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide'],
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals']
    ],
    portal: {
      good: ['Metadata from layout to page is merged shallowly, so spread a shared `openGraph` object. `metadataBase` completes addresses, and the canonical belongs in each page.', '`Disallow` stops fetching, `noindex` stops listing. Check status, title and canonical of every page in the sitemap against a production build.'],
      code: { lang: 'jsx', tags: ['nextjs', 'seo', 'metadata'], src: "export async function generateMetadata({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);     // the same cached function as in the page\n  if (!product) return {};\n  return {\n    title: product.name,\n    description: product.summary,\n    alternates: { canonical: '/product/' + id },\n    openGraph: { ...sharedOpenGraph, title: product.name }\n  };\n}" }
    }
  });
})();
