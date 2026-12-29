(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('app-router-rendering', {
    schema: 3,
    id: 'app-router-rendering',
    track: 'next',
    order: 3,
    level: 'Medium',
    title: 'Rendering in the App Router: static, dynamic and streaming, and what decides which',
    concepts: ['nextjs', 'app router', 'rendering', 'streaming', 'suspense', 'partial prerendering'],
    verified: '2026-12-29',
    goal: 'After this guide you can say why a Next.js page became static or dynamic, repair an accident in the layout, and stream slow parts.',
    ask: ['How does Next.js **decide** whether a page is static or dynamic?', 'We added a greeting to the **layout**, and the whole site became dynamic. Why, and how do you repair it?', 'What is the difference between **`loading.js`** and your own `<Suspense>`?', 'How do you make sure that a page **stays** static?'],
    plain: 'You did not write anywhere "make this page fresh at each visit". So who decided it?',
    start: {
      know: 'You know the four words SSG, ISR, SSR and CSR, and `<Suspense>`.',
      need: 'In the App Router you do not choose a mode from a list. Next.js looks at your **code** and concludes it from that. So you must know what it looks at.'
    },
    words: [
      ['Static', 'Finished in the build. The same for everybody.'], ['Dynamic', 'Made at each visit.'], ['Request API', 'A function that needs the visitor: `cookies()`, `headers()`, `searchParams`.'], ['Route', 'One address with its page and layouts.'], ['Shell', 'The part of the page that can be sent at once.'], ['Streaming', 'Late parts follow in the same answer.'], ['Cache Components', 'The newer model: each part decides for itself.'], ['CI', 'The computer that checks your code before a release.']
    ],
    big: [
      { figure: 'question' },
      'In the build there is no visitor. So Next.js simply **tries** to run each page. If it gets to the end, the page is static. If the code asks for something that only a visitor has, it is dynamic.',
      { lines: { title: 'The table at the end of the build', lang: 'text', rows: [
        ['○  /about', 'Static: finished.'],
        ['●  /product/[id]', 'Static, created in advance for a list of ids.'],
        ['ƒ  /account', 'Dynamic: at each visit.'],
        ['◐  /shop', 'A stored shell with dynamic parts in it.']
      ] } }
    ],
    lesson: [
      {
        title: 'What makes a page dynamic?',
        body: [
          { word: ['Request API', 'Everything that belongs to **one** visitor. In the build nobody can know it.'] },
          { ordered: ['`cookies()` and `headers()`', '`searchParams`: the part after the `?`', '`fetch(url, { cache: \'no-store\' })`: "never store it"', 'A line such as `export const dynamic = \'force-dynamic\'`'] },
          { word: ['Dynamic', 'One of them is enough.'] },
          { word: ['Static', 'If none of them appears, the page is finished in the build. Even if it loads data! Then the data is that of the **build**.'] },
          { think: { q: 'A page shows the number of visitors with a normal `fetch(url)`. In production the number never changes. Why?', a: 'The page is static. The number is from the build. Add `cache: \'no-store\'` or a `revalidate`.' } }
        ]
      },
      {
        title: 'Folders with an id: generateStaticParams',
        body: [
          'In the table of the build there was a `●` in front of `/product/[id]`. How does a page with an unknown id get into the build?',
          { word: ['generateStaticParams', 'You export a function with this name from the page. It runs in the build and returns the ids that should be prepared.'] },
          { code: { label: 'app/product/[id]/page.jsx', lang: 'jsx', src: "export async function generateStaticParams() {\n  const popular = await db.products.mostVisited(200);\n  return popular.map(p => ({ id: String(p.id) }));\n}" } },
          'And the other 9,800 products? That depends on what you say:',
          { table: { title: 'An id that is not in the list', head: ['Setting', 'What happens?'], rows: [
            ['nothing (the normal case)', 'the page is made at the first visit and then stored'],
            ['`export const dynamicParams = false`', '404. Only without Cache Components.'],
            ['no function at all', 'in the older model the page is dynamic at each visit']
          ] } },
          'The last row is a frequent trap. The page contains no cookie, and still it is made at every visit. The only reason: nobody has told Next.js that the ids may be stored.',
          'An empty list `[]` is enough in the older model to change this: nothing in the build, but everything stored after the first visit.',
          'With Cache Components the list needs **at least one** entry. Next.js uses it to test in the build whether the page reads something that only a visitor has.',
          { play: { id: 'params', title: 'Try it: what is made when?', task: 'Set `list` to an empty array. How many pages are made in the build, and how many later?', js: "const list = ['7', '8'];                                  // from generateStaticParams\nconst store = new Map();\nconst make = (id, when) => { store.set(id, 'page ' + id); return when; };\n\nfor (const id of list) console.log('build:', id, make(id, 'made in the build'));\nfor (const id of ['7', '99', '99']) {\n  console.log('visit:', id, store.has(id) ? 'from the store' : make(id, 'made now, then stored'));\n}" } },
          { think: { q: 'You release a new version. What happens to the pages that were stored at a first visit?', a: 'They belong to the old build and are made again. After a release, the first visitors of rare pages wait once more.' } }
        ]
      },
      {
        title: 'Common wrong beliefs',
        body: [
          { table: { title: 'What does not decide it', head: ['Belief', 'In truth'], rows: [['`\'use client\'` makes it dynamic', 'No. Client components are also created in the build.'], ['`async` makes it dynamic', 'No. Next.js waits in the build.'], ['Loading data makes it dynamic', 'Only with `no-store`.'], ['It is dynamic in `next dev`', 'There everything is always fresh. Only the build decides.']] } },
          { demo: 0 },
          { think: { q: 'Which command do you use to see the decision?', a: '`npm run build`, and then you read the table at the end.' } }
        ]
      },
      {
        title: 'The accident in the layout',
        body: [
          { word: ['Route', 'It consists of the page **and all layouts** above it. If one of them reads a cookie, the whole route is dynamic.'] },
          { lines: { title: 'app/layout.jsx: a small line with a large effect', lang: 'jsx', rows: [
            ['export default async function Layout({ children }) {', 'The layout surrounds every page of the app.'],
            ['  const name = (await cookies()).get(\'name\')?.value;', 'The mistake. `cookies()` reads something that only exists when a visitor asks. So nothing can be prepared in advance.'],
            ['  return (', ''],
            ['    <body>', ''],
            ['      <header>Hello {name}</header>', 'The name of the visitor in the head of the page.'],
            ['      {children}', 'The page itself is drawn here.'],
            ['    </body>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'The root layout stands above **every** page. So from now on, all pages are dynamic: the blog, the help, everything. The site gets slower and more expensive, and nobody sees an error.',
          'The repair: let the browser fetch the personal part. The layout remains static.',
          { lines: { title: 'Greeting.jsx', lang: 'jsx', rows: [
            ['\'use client\';', 'This small part runs in the browser.'],
            ['export function Greeting() {', 'The greeting as a component of its own.'],
            ['  const [name, setName] = useState(\'\');', 'Empty at the beginning, on the server and in the browser. So the first drawing fits.'],
            ['  useEffect(() => {', 'An effect runs only in the browser, after the page is visible.'],
            ['    fetch(\'/api/me\').then(r => r.json()).then(me => setName(me.name));', 'Now ask for the name of the visitor. The cookie travels along by itself.'],
            ['  }, []);', 'The empty list means: only once.'],
            ['  return <p>{name ? \'Hello \' + name : \'Hello\'}</p>;', 'First a neutral greeting, then the one with the name.'],
            ['}', '']
          ] } },
          { think: { q: 'Would it help to put the cookie part into `<Suspense>`?', a: 'In the older model no: the decision is made for the whole route. With Cache Components yes, see the next step.' } }
        ]
      },
      {
        title: 'The newer model: each part decides',
        body: [
          { word: ['Cache Components', 'You switch it on in `next.config` with `cacheComponents: true`. Then it is no longer about the whole route, but about each part.'] },
          'Each part must be one of three things. If it is none of them, the build stops with an error:',
          { ordered: ['**Finished:** plain text and components without data.', '**Stored:** a function with `\'use cache\'`.', '**Waiting:** behind a `<Suspense>` boundary.'] },
          { word: ['Shell', 'The first two make up the shell. It is sent at once. The third follows.'] },
          { lines: { title: 'three kinds of parts in one page', lang: 'jsx', rows: [
            ['async function getProduct(id) {', 'The first kind: data that is the same for all visitors.'],
            ['  \'use cache\';', 'The result of this function is stored.'],
            ['  return db.products.find(id);', 'The database is only asked if there is no stored result.'],
            ['}', ''],
            ['async function Greeting() {', 'The second kind: a part that needs the visitor.'],
            ['  const name = (await cookies()).get(\'name\')?.value;', 'It reads a cookie, so it can only run when someone asks.'],
            ['  return <p>Hello {name}</p>;', 'Only this one line depends on the visitor.'],
            ['}', ''],
            ['export default async function Page() {', 'The page puts all parts together.'],
            ['  const product = await getProduct(7);', 'This comes from the store, so it can be prepared in advance.'],
            ['  return (', ''],
            ['    <main>', ''],
            ['      <Suspense fallback={<p>Hello</p>}><Greeting /></Suspense>', 'The boundary round the personal part. The prepared page contains "Hello", and the rest is sent later.'],
            ['      <h1>{product.name}</h1>', 'The third kind: normal content that is fixed at the build.'],
            ['    </main>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { think: { q: 'What is the advantage of the build stopping with an error?', a: 'The accident from the last step can no longer happen quietly. You must decide consciously: store it, or let it wait.' } }
        ]
      },
      {
        title: 'Streaming: put the boundary above the waiting',
        body: [
          { word: ['Streaming', 'The server sends the shell and keeps the answer open. Slow parts follow.'] },
          { stepper: 'above' },
          { lines: { title: 'loading.js or Suspense?', lang: 'text', rows: [
            ['loading.js', 'One boundary around the **whole page**. Appears at once after a click on a link. Very easy.'],
            ['<Suspense>', 'Around **one part**. The heading is there at once, only the reviews are waiting.']
          ] } },
          'Both together make sense: `loading.js` for the click, and `<Suspense>` for individual slow parts.',
          { think: { q: 'The first piece has already been sent. Only then does the server notice that the product does not exist. Which status code does the visitor get?', a: '200. It went out with the first piece and cannot be changed any more. So check first whether the product exists, **before** the first boundary.' } }
        ]
      },
      {
        title: 'What does a slow part block?',
        body: [
          'Where you write `await` decides who waits. Look at three versions of the same page. The product takes 100 ms, the reviews take 1,000 ms:',
          { play: { id: 'where', title: 'Try it: the position of await', task: 'Add a third request of 300 ms to each version.', js: "const product = 100, reviews = 1000;\n\nconst versions = {\n  'one after the other at the top':  { heading: product + reviews, reviews: product + reviews },\n  'together at the top (Promise.all)': { heading: Math.max(product, reviews), reviews: Math.max(product, reviews) },\n  'reviews in a part with Suspense': { heading: product, reviews: Math.max(product, reviews) },\n};\nfor (const [name, t] of Object.entries(versions)) console.log(name.padEnd(35), 'heading', t.heading, ' reviews', t.reviews);" } },
          'The second version is quicker than the first, but the heading still waits for the slowest part. Only the third one separates them.',
          'To get 1,000 and not 1,100 in the third version, the request for the reviews must begin **before** the `await` for the product. Start it without `await`, and hand the promise down:',
          { lines: { title: 'Start early, wait late', lang: 'jsx', rows: [
            ['const reviewsPromise = getReviews(id);', 'Start. No `await`, so nobody waits here.'],
            ['const product = await getProduct(id);', 'The heading needs this.'],
            ['return <Suspense fallback={<Bars />}><Reviews promise={reviewsPromise} /></Suspense>;', 'The part waits for the promise itself.']
          ] } },
          { think: { q: 'The reviews fail before anybody waits for the promise. What can happen?', a: 'Node.js may report an "unhandled rejection". Attach an empty `reviewsPromise.catch(() => {})`. The error still arrives where the promise is awaited.' } }
        ]
      },
      {
        title: 'Make sure it stays that way',
        body: [
          { word: ['CI', 'Someone will add a `cookies()` to a layout again. So let a computer watch.'] },
          { code: { label: 'say it in the page', lang: 'jsx', src: "export const dynamic = 'error';   // build stops if the page would become dynamic" } },
          'And a small script that starts the built app and checks the header:',
          { lines: { title: 'check.mjs', lang: 'js', rows: [
            ['for (const path of [\'/\', \'/about\', \'/blog\']) {', 'The pages that must remain static.'],
            ['  const response = await fetch(\'http://localhost:3000\' + path);', 'Fetch each one from the finished app, which is running on this computer.'],
            ['  const cache = response.headers.get(\'cache-control\') ?? \'\';', 'This header says whether the answer may be stored. If it is missing, take an empty text.'],
            ['  if (cache.includes(\'no-store\')) {', '`no-store` is the sign that the page is made at each visit.'],
            ['    console.error(path + \' has become dynamic\');', 'Say which page it is.'],
            ['    process.exitCode = 1;', 'The script ends with an error at the end, but checks the other pages first. The pipeline becomes red.'],
            ['  }', ''],
            ['}', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Is a dynamic page always bad?', a: 'No. For a private account it is exactly right. Only the **accident** is bad: dynamic without need, and without anybody knowing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'searchParams', body: [
        'Reading them makes the page dynamic. If only a small filter needs them, read them in a client component with `useSearchParams`, with `<Suspense>` around it. The rest stays static.'
      ] },
      { title: 'Prefetching', body: [
        'For a `<Link>` that becomes visible, Next.js already loads the static part. That is why static pages open at once after a click. For dynamic ones it loads at least the part up to `loading.js`.'
      ] },
      { title: 'One large boundary?', body: [
        '`<Suspense>` around the entire page satisfies the build, but then the shell contains nothing useful. The visitor stares at "Loading…" just as long as before.'
      ] },
      { title: 'connection()', body: [
        'If a part should be made at each visit although it reads nothing from the request (for example a random number), write `await connection()` before it.'
      ] }
    ],
    walk: [
      'A page with a heading at once, reviews later, and a correct 404:',
      { code: { label: 'app/product/[id]/page.jsx', lang: 'jsx', src: "import { Suspense } from 'react';\nimport { notFound } from 'next/navigation';\n\nasync function Reviews({ id }) {\n  const reviews = await getReviews(id);        // slow: 1 second\n  return <p>{reviews.length} reviews</p>;\n}\n\nexport default async function ProductPage({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);        // fast and stored\n  if (!product) notFound();                    // before the first boundary\n\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <Suspense fallback={<p>Loading reviews…</p>}>\n        <Reviews id={id} />\n      </Suspense>\n    </main>\n  );\n}", notes: [
        '**The `await` for the reviews** stands in `Reviews`, so **below** the boundary.',
        '**`notFound()`** comes before anything is sent. So the status is a real 404. For this there must be no `loading.js` above it.',
        '**The heading** does not wait for the reviews.'
      ] } }
    ],
    mistakes: [
      { wrong: 'The page is dynamic because of `\'use client\'`.', right: 'Look for `cookies`, `headers`, `searchParams` or `no-store`.' },
      { wrong: 'I load with `fetch`, so the number is live.', right: 'Without `no-store` or `revalidate` it comes from the build.' },
      { wrong: 'There is a `<Suspense>`, so it streams.', right: 'Only if the waiting component stands **inside** it.' },
      { wrong: '`notFound()` always gives a 404.', right: 'After the first piece the status is already 200.' },
      { wrong: 'I tested it in `next dev`.', right: 'There everything is fresh. Only the build shows the truth.' },
      { wrong: 'A page with `[id]` but without `generateStaticParams`, and nobody knows why it is dynamic.', right: 'Export the function. Then Next.js prepares the ids and stores the others after their first visit.' }
    ],
    say: [
      'Next.js runs each page in the build, without a visitor. If it gets to the end, it is static. Cookies, headers, searchParams or a no-store fetch make it dynamic, and in the older model this applies to the whole route including the layouts.',
      'So a cookie in the root layout makes the whole site dynamic. I let the browser fetch the personal part, or with Cache Components I put it behind Suspense.',
      'I put the boundary above the component that waits, and decide about 404 before the first piece goes out. In the CI, a script checks that the important pages stay static.'
    ],
    follow: [
      ['How do you find the culprit when a page has become dynamic?', 'Set `dynamic = \'error\'`. The build then names the place. Then look at the layouts too.'],
      ['Would you always switch on Cache Components?', 'For a new project, gladly. In an old one it changes the basic rules, so step by step and with tests.'],
      ['Do search engines see the late parts?', 'Yes, they belong to the same HTML answer.'],
      ['Where does ISR fit in?', 'It is static with an expiry date: `revalidate` or, in the newer model, `cacheLife`.'],
      ['What does `generateStaticParams` change?', 'The page with an id becomes static for the ids in the list. The others are made at their first visit and then stored.']
    ],
    quiz: [
      ['When is a page static?', 'If it can be finished in the build without a visitor.'],
      ['Name two things that make it dynamic.', '`cookies()` and `cache: \'no-store\'`. Also `headers()` and `searchParams`.'],
      ['Why does a cookie in the root layout hit all pages?', 'The layout belongs to every route.'],
      ['Where must the slow `await` stand so that Suspense helps?', 'In a component inside the boundary.'],
      ['What does `ƒ` mean in the build table?', 'Dynamic at each visit.'],
      ['Which status does a page have after the first streamed piece?', '200, and it can no longer be changed.'],
      ['What does the `●` in the build table mean?', 'Created in advance for a list of ids.']
    ],
    takeaways: [
      'Your code decides, not a switch.',
      'Look at the table after every build.',
      'No cookies in the root layout.',
      'The boundary belongs above the waiting.',
      'Let the CI guard your static pages.'
    ],
    figures: [
      {
        id: 'question', viewBox: '0 0 360 210', title: 'How the build decides',
        desc: 'Next.js runs the page. Does it need the visitor? No: static, finished HTML. Yes: dynamic, at each visit.',
        caption: 'One single question.',
        svg: `${B(90, 8, 180, 44, 'f-blue', 'next build', 'runs the page')}${A('M180 52 V72')}${B(60, 76, 240, 44, 'f-yellow', 'Does it need the visitor?', 'cookies, headers, no-store …')}${A('M120 120 L92 150')}${A('M240 120 L268 150')}${T(76, 140, 'no', 'd-bold d-mid')}${T(286, 140, 'yes', 'd-bold d-mid')}${B(8, 154, 164, 48, 'f-green', '○ static', 'finished HTML')}${B(188, 154, 164, 48, 'f-red', 'ƒ dynamic', 'at each visit')}`
      }
    ],
    steppers: [
      {
        id: 'above', viewBox: '0 0 360 180', title: 'Where does the await stand?',
        desc: 'First wrong: await in the page, above Suspense, nothing is sent. Then right: await in the inner component, the shell goes out at once.',
        svg: frames([
          ['Wrong: the page itself waits for the reviews. The boundary is below. Nothing can be sent.', `${B(8, 8, 200, 160, 'f-red', '')}${T(20, 30, 'Page', 'd-bold')}${T(20, 52, 'await reviews', 'd-text')}${B(24, 70, 168, 82, 'f-grey', 'Suspense', 'too far down')}${B(238, 50, 114, 60, 'f-grey', 'empty', 'browser')}`],
          ['Right: the page does not wait. The await stands in the component inside the boundary.', `${B(8, 8, 200, 160, 'f-blue', '')}${T(20, 30, 'Page', 'd-bold')}${B(24, 48, 168, 108, 'f-yellow', '')}${T(36, 68, 'Suspense', 'd-bold')}${B(40, 84, 136, 56, 'f-grey', 'Reviews', 'await in here')}${B(238, 50, 114, 60, 'f-grey', 'empty', 'browser')}`],
          ['The shell goes out at once: heading and the fallback.', `${B(8, 8, 200, 160, 'f-green', '')}${T(20, 30, 'Page', 'd-bold')}${B(24, 48, 168, 108, 'f-yellow', '')}${T(36, 68, 'Suspense', 'd-bold')}${B(40, 84, 136, 56, 'f-grey', 'Reviews', 'still waiting')}${A('M208 80 H234')}${B(238, 50, 114, 60, 'f-green', 'heading', 'Loading…')}`],
          ['When the reviews are ready, they follow in the same answer.', `${B(8, 8, 200, 160, 'f-green', '')}${T(20, 30, 'Page', 'd-bold')}${B(24, 48, 168, 108, 'f-green', '')}${T(36, 68, 'Suspense', 'd-bold')}${B(40, 84, 136, 56, 'f-green', 'Reviews', 'ready')}${A('M208 80 H234')}${B(238, 50, 114, 60, 'f-green', 'heading', '3 reviews')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'You are the build',
        intro: 'Tick what the route contains. What does Next.js decide (older model)?',
        markup: `<div class="demo-controls"><label><input type="checkbox" data-w=""> 'use client'</label><label><input type="checkbox" data-w=""> loading data normally</label><label><input type="checkbox" data-w="cookies() needs the visitor"> cookies() in the page</label><label><input type="checkbox" data-w="the layout belongs to the route"> cookies() in the layout</label><label><input type="checkbox" data-w="searchParams come from the address of the visitor"> searchParams</label><label><input type="checkbox" data-w="no-store forbids storing"> fetch with no-store</label></div><div class="demo-stage"><b class="yb-o"></b></div><p class="demo-readout yb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const boxes = [...root.querySelectorAll('[data-w]')];
          function draw() { const why = boxes.filter(b => b.checked && b.dataset.w).map(b => b.dataset.w); G.put(root.querySelector('.yb-o'), why.length ? 'ƒ dynamic' : '○ static'); G.put(root.querySelector('.yb-r'), why.length ? 'Reason: ' + why.join('; ') + '.' : 'Can be finished in the build. The data is from the moment of the build.'); }
          boxes.forEach(b => b.addEventListener('change', draw)); draw();
        },
        read: 'The first two change nothing. That is what most people get wrong.'
      },
      {
        title: 'One line in the layout',
        intro: 'A site with 200 pages. What happens if the root layout reads a cookie?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ly-c"> cookies() in the root layout</label></div><div class="demo-stage"><p>Static pages: <b class="ly-s"></b></p><p>Dynamic pages: <b class="ly-d"></b></p><p>First answer of the blog: <b class="ly-t"></b> ms</p></div><p class="demo-readout ly-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = $('.ly-c').checked; $('.ly-s').textContent = c ? 0 : 195; $('.ly-d').textContent = c ? 200 : 5; $('.ly-t').textContent = c ? 240 : 30; G.put($('.ly-r'), c ? 'All 200 pages are now created at each visit. There was no error message.' : 'Only the five private pages are dynamic.'); }
          $('.ly-c').addEventListener('change', draw); draw();
        },
        read: 'The numbers are an example. The effect is real, and it is quiet.'
      }
    ],
    prereqs: [['nextjs-from-zero', 'pages, layouts and `loading.js`'], ['rendering-modes', 'what static and dynamic mean for a visitor'], ['use-hook-suspense', 'how `<Suspense>` works']],
    related: ['rendering-modes', 'caching-revalidation-next16', 'use-hook-suspense', 'instant-back-forward', 'gssp-to-app-router', 'design-csr-ssr-ssg-isr'],
    staff: [
      'Write down which routes must be static, and let the build enforce it.',
      'Report errors inside streamed pages. Their status is 200.',
      'Test the pieces through the real proxy and CDN.',
      'Keep a list with owners for every `instant = false`.'
    ],
    sources: [
      ['Next.js Docs: Caching (Previous Model)', 'https://nextjs.org/docs/app/guides/caching-without-cache-components'],
      ['Next.js Docs: Caching with Cache Components', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: Uncached data outside Suspense (error page)', 'https://nextjs.org/docs/messages/blocking-prerender-dynamic'],
      ['Next.js Docs: Streaming', 'https://nextjs.org/docs/app/guides/streaming'],
      ['Next.js Docs: loading.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/loading'],
      ['Next.js Docs: generateStaticParams', 'https://nextjs.org/docs/app/api-reference/functions/generate-static-params'],
      ['Next.js Docs: Keeping pages static', 'https://nextjs.org/docs/app/guides/keeping-pages-static'],
      ['Next.js Docs: Prefetching', 'https://nextjs.org/docs/app/guides/prefetching'],
      ['React: Suspense', 'https://react.dev/reference/react/Suspense']
    ],
    portal: {
      good: ['Next.js prerenders a route unless it needs the request or data that you forbid to store. In the older model one such line makes the whole route dynamic. With Cache Components it must be behind Suspense, and the rest is a stored shell.', 'Put the Suspense boundary above the component that waits. After the first piece the status is fixed at 200, so decide about 404 and redirects before it.'],
      code: { lang: 'jsx', tags: ['nextjs', 'streaming', 'suspense'], src: "async function Reviews({ id }) {          // the wait is in here\n  const reviews = await getReviews(id);\n  return <p>{reviews.length} reviews</p>;\n}\n\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);   // stored\n  if (!product) notFound();               // before the first boundary\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <Suspense fallback={<p>Loading reviews…</p>}><Reviews id={id} /></Suspense>\n    </main>\n  );\n}" }
    }
  });
})();
