(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('rendering-modes', {
    schema: 3,
    id: 'rendering-modes',
    track: 'next',
    order: 2,
    level: 'Medium',
    title: 'CSR, SSR, SSG and ISR: which and when?',
    concepts: ['nextjs', 'rendering', 'ssr', 'ssg', 'isr', 'performance', 'seo'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain the four ways in which a page gets its HTML, and choose the right one for each page.',
    ask: ['**When and where** is the HTML made in CSR, SSR, SSG and ISR?', 'How do you **prove** which one a running page uses?', 'In ISR: who starts the renewal, and who still gets the old page?', 'Which would you choose for an article, a price and a private account?'],
    plain: 'Someone has to turn your components into HTML. When does that happen, and who does it?',
    start: {
      know: 'You know that a page consists of HTML, and that React can create it. You have compared the four modes in general. New here is how Next.js chooses between them, and how to prove it.',
      need: 'The four abbreviations sound difficult. But they answer only two questions: **where** is the HTML made, and **when**?'
    },
    words: [
      ['CSR', 'Client-side rendering: the browser makes the content.'], ['SSR', 'Server-side rendering: the server makes it for each visit.'], ['SSG', 'Static site generation: made once in the build.'], ['ISR', 'Incremental static regeneration: stored, and renewed from time to time.'], ['Build', 'The step in which your app is prepared for the release.'], ['Stale', 'Outdated, but still usable.'], ['Tag', 'A name under which stored data can be thrown away.'], ['Shared cache', 'A store that gives the same copy to all visitors.'],
      ['Partial prerendering', 'One page consists of a stored frame and of holes that are filled at the visit.'],
      ['Edge runtime', 'A small, reduced environment for server code near the visitor.'],
      ['Draft mode', 'A switch with which editors see unpublished content.']
    ],
    big: [
      { figure: 'when' },
      { table: { title: 'The four in one sentence each', head: ['Name', 'Who makes the HTML, and when?'], rows: [['**CSR**', 'the browser, after loading'], ['**SSR**', 'the server, at every visit'], ['**SSG**', 'the build, once'], ['**ISR**', 'the build, and again later when it is outdated']] } }
    ],
    lesson: [
      {
        title: 'CSR: the browser does everything',
        body: [
          { word: ['CSR', 'The server sends an almost empty page and a script. The script fetches the data and creates the content.'] },
          { code: { label: 'what the browser gets first', lang: 'html', src: "<body>\n  <div id=\"root\"></div>\n  <script src=\"app.js\"></script>\n</body>" } },
          '**Good:** the server only has to deliver files. After the start, everything is quick. **Bad:** the first content comes late, and someone without JavaScript sees nothing.',
          'It fits a tool behind a login that people keep open for hours.',
          { think: { q: 'Is a component with `\'use client\'` automatically CSR?', a: 'No. Next.js renders it to HTML on the server first. CSR is only the content that the browser fetches **afterwards**.' } }
        ]
      },
      {
        title: 'SSG: once in the build',
        body: [
          { word: ['Build', '`npm run build` runs on your computer or on a build server before the release.'] },
          { word: ['SSG', 'During the build, all pages are created as finished HTML files. A visitor gets a file, nothing is calculated.'] },
          '**Good:** extremely fast, cheap, and it hardly ever fails. **Bad:** if a text changes, you must build again.',
          'It fits everything that is the same for all and changes rarely: help pages, a blog, "About us".',
          { think: { q: 'Your database is down. Does an SSG page still work?', a: 'Yes. It was finished long ago. It needs no database any more.' } }
        ]
      },
      {
        title: 'SSR: fresh at every visit',
        body: [
          { word: ['SSR', 'At each visit the server fetches the data and creates the HTML.'] },
          '**Good:** always up to date, and it can be personal: "Hello Asha". **Bad:** the visitor waits for the server, each visit costs computing time, and if the database is down, the page is down.',
          'It fits a private account page, and search results.',
          { demo: 0 },
          { think: { q: 'Is an SSR page always right?', a: 'At the moment it is sent, yes. But then it lies open in a tab and gets older. So check a price again when someone pays.' } }
        ]
      },
      {
        title: 'ISR: stored, but not for ever',
        body: [
          { word: ['ISR', 'Like SSG, but with an expiry date. `revalidate = 3600` means: "After one hour, this page counts as outdated."'] },
          { word: ['Stale', 'What happens then surprises many people:'] },
          { stepper: 'isr' },
          { play: { id: 'isr', title: 'Try it: ISR with a clock', wait: 100, js: "let price = 10;\nconst page = { html: 'price ' + price, madeAt: 0 };\nconst REVALIDATE = 60;\n\nfunction visit(now) {\n  const answer = page.html;\n  const old = now - page.madeAt > REVALIDATE;\n  if (old) {                      // renew in the background\n    page.html = 'price ' + price;\n    page.madeAt = now;\n  }\n  console.log('second', now, '->', answer, old ? '(old, renewal starts)' : '');\n}\n\nvisit(10);\nprice = 12;\nvisit(50);\nvisit(100);\nvisit(101);", task: 'What if nobody visits the page for a week? Which price does the next visitor see?' } },
          'So `revalidate = 60` does **not** mean "at most 60 seconds old". It means: "after 60 seconds, the next visit starts a renewal, and this visitor still gets the old page".',
          { think: { q: 'The renewal fails because the database is down. What do the visitors see?', a: 'The old page stays. But only if your code throws an error. If you turn the error into "no products", this empty page is stored.' } }
        ]
      },
      {
        title: 'Renew at the right moment: a signal',
        body: [
          'Instead of waiting for the time, you can say exactly when something has changed.',
          { word: ['Tag', 'You give the data a name, and throw it away under this name later:'] },
          { code: { label: 'tag and signal', lang: 'jsx', src: "// when loading\nconst response = await fetch(url, { next: { tags: ['product-7'], revalidate: 3600 } });\n\n// when the price is changed in the shop system\nrevalidateTag('product-7', 'max');" } },
          { lines: { title: 'Two ways to be on the safe side', lang: 'text', rows: [
            ['the signal', 'The page is renewed when something changes.'],
            ['the time', 'A safety net, in case a signal gets lost.'],
            ["'max'", 'The old page is still given out until the new one is finished.']
          ] } },
          { think: { q: 'You have three servers, each with its own store. What can go wrong with the signal?', a: 'It reaches only one of them. The other two still give out the old page. Then you need a common store for all.' } }
        ]
      },
      {
        title: 'Choose, and prove it',
        body: [
          'Two questions decide: **Who** may see it? And **how old** may it be?',
          { table: { title: 'The choice', head: ['Page', 'For whom?', 'How old?', 'So'], rows: [['Help, blog', 'all', 'days', 'SSG'], ['Product with a price', 'all', 'minutes', 'ISR with a signal'], ['Search', 'all', 'fresh', 'SSR'], ['My orders', 'only me', 'fresh', 'SSR, never in a shared store'], ['Dashboard, open all day', 'only me', 'live', 'CSR after the login']] } },
          { word: ['Shared cache', '**Never** put a personal page into a store that all visitors share. Otherwise Ravi sees the orders of Asha. It needs `Cache-Control: private, no-store`.'] },
          { ordered: ['Visit the finished page twice. Is a displayed time the same? Then it was stored.', 'Look at the response headers: `Cache-Control`, and `x-nextjs-cache: HIT` or `STALE`.', 'Look at the page source: is the content in it? If not, CSR.'] },
          { demo: 1 },
          { think: { q: 'Why test the **built** app and not `next dev`?', a: 'In development every page is created again at each visit. The decision is made only in the build.' } }
        ]
      },
      {
        title: 'What the visitor feels: TTFB and LCP',
        body: [
          'The four names describe the server. The visitor notices two moments: when does the first byte come (TTFB), and when is the main content visible (LCP)? Follow the time line of each mode:',
          { play: { id: 'timeline', title: 'Try it: which mode is visible first?', task: 'Make the database fast: 20 ms. Which mode profits most?', js: "const net = 80, db = 400, html = 30, script = 300, run = 150;         // milliseconds on a normal phone\n\nconst modes = {\n  'CSR': { ttfb: net,             lcp: net + script + run + net + db },    // page, script, then the data\n  'SSR': { ttfb: net + db + html, lcp: net + db + html + 50 },             // wait first, then all at once\n  'SSG': { ttfb: net / 4,         lcp: net / 4 + 50 },                     // a file from the nearest CDN\n  'ISR': { ttfb: net / 4,         lcp: net / 4 + 50 },                     // the same, a little older\n  'SSR + stream': { ttfb: net,    lcp: net + 50 },                         // frame at once, slow part later\n};\nfor (const [name, t] of Object.entries(modes)) console.log(name.padEnd(13), 'first byte', String(t.ttfb).padStart(4), ' content', String(t.lcp).padStart(4));" } },
          { table: { title: 'Read the lines', head: ['Mode', 'What holds the visitor up?'], rows: [
            ['CSR', 'first byte quick, content late: three trips one after the other'],
            ['SSR', 'both wait for the database'],
            ['SSG, ISR', 'hardly anything'],
            ['SSR with streaming', 'the frame is there at once. Only the slow part waits.']
          ] } },
          'In the last row the LCP is only good if the **largest** element belongs to the frame. If the big picture is in the slow part, streaming does not help this number.',
          'And one thing is the same for all: the buttons work only after hydration. Less JavaScript in the browser helps every mode.',
          { think: { q: 'A page has a TTFB of 900 ms. Where do you look first?', a: 'On the server: a slow query, several queries one after the other, or a page that could have been stored but is made again each time.' } }
        ]
      },
      {
        title: 'One page, two modes: partial prerendering',
        body: [
          'A product page has a description that is the same for all, and a cart that is personal. With the four modes you had to decide: all static or all dynamic. One personal word made the whole page slow.',
          { word: ['Partial prerendering', 'Often written **PPR**. The build stores everything that is the same for all, as a frame with **holes**. At the visit, the frame goes out at once, and the server fills the holes in the same answer.'] },
          { lines: { title: 'Where is the hole?', lang: 'jsx', rows: [
            ['<h1>{product.name}</h1>', 'Stored. Part of the frame.'],
            ['<Suspense fallback={<span>Cart</span>}>', 'The edge of the hole. The fallback is stored too.'],
            ['  <CartCount />', 'Reads a cookie. Is made at each visit and sent afterwards.'],
            ['</Suspense>', 'The end.']
          ] } },
          'In Next.js 16 you switch this on with `cacheComponents: true`. Then the question is no longer "Which mode does this **page** have?" but "Which mode does this **part** have?" The old names still apply, only to smaller pieces.',
          { think: { q: 'A page has no `Suspense` but reads a cookie at the top. What is stored?', a: 'Nothing useful. The whole page would be a hole. In the new model the build stops with an error so that you notice it.' } }
        ]
      },
      {
        title: 'Node or edge?',
        body: [
          'Your server code can run in two environments. In Next.js, the normal one is **Node.js**. The other one is small and starts quickly:',
          { word: ['Edge runtime', 'It knows only functions of the web, such as `fetch`, `Request` and `crypto`. There is no file system, and many npm packages do not run in it.'] },
          { table: { title: 'Compared', head: ['', 'Node.js', 'Edge'], rows: [
            ['Where?', 'in one or a few regions', 'in many cities'],
            ['Start after a pause', 'some hundred milliseconds', 'a few milliseconds'],
            ['npm packages, database drivers', 'all', 'only some'],
            ['Long calculations', 'yes', 'strictly limited']
          ] } },
          'Today Node.js is the right choice for nearly every page. The reason you know already: rendering near the visitor does not help if the database is far away. Besides, `cacheComponents` needs Node.js. And since Next.js 16 `proxy.ts` runs in Node.js too.',
          "You will still find the line `export const runtime = 'edge'` in older projects. Look at whether it still has a reason.",
          { think: { q: 'An image that is drawn from a title (for previews in chats): Node or edge?', a: 'Both work. It needs no database, so edge was often recommended for it. But store the picture afterwards, and the question hardly matters.' } }
        ]
      },
      {
        title: 'Show editors what is not published yet',
        body: [
          'Your blog is static. An editor writes a new article and wants to see it **before** it is published. But the page was built, and the article is not in it.',
          { word: ['Draft mode', 'A secret cookie. Anyone who has it gets each page made again, with the unpublished content. All others still get the stored page.'] },
          { lines: { title: 'app/api/draft/route.js', lang: 'js', rows: [
            ['export async function GET(request) {', 'The editing system opens this address.'],
            ['  const { searchParams } = new URL(request.url);', 'Read the values after the `?`.'],
            ["  if (searchParams.get('secret') !== process.env.DRAFT_SECRET) {", 'Only someone with the secret word.'],
            ["    return new Response('No', { status: 401 });", 'All others are refused.'],
            ['  }', 'The end of the check.'],
            ['  (await draftMode()).enable();', 'Sets the cookie. The function comes from `next/headers`.'],
            ["  redirect('/blog/' + encodeURIComponent(searchParams.get('slug') ?? ''));", 'Go to the article. Only within your own site.'],
            ['}', 'The end.']
          ] } },
          'In the page you ask `const { isEnabled } = await draftMode()` and load either the draft or the published version. Reading this does **not** make the page dynamic for normal visitors.',
          'Show the editor a bar: "You see a draft. End preview." Otherwise they send colleagues a link and wonder why nobody sees the article.',
          { think: { q: 'Why does the address need a secret word?', a: 'Without it, everybody could switch on the draft mode and read unpublished texts. Besides, each such visit is made again, so someone could slow down your server.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Several modes in one page', body: [
        'Today you decide per **part**: the description is stored, the greeting is fresh. In the App Router this works with `<Suspense>` and `\'use cache\'`. The old four names help you to talk about it.'
      ] },
      { title: 'Search engines', body: [
        'SSG, ISR and SSR all contain the content in the first answer. So for SEO you do not need SSR. For CSR, the search engine must run the script first, which is less reliable.'
      ] },
      { title: '10,000 product pages', body: [
        'Do not build all of them in advance. Build the 200 most visited, and create the others at their first visit. After that they are stored too.'
      ] },
      { title: 'Export as files', body: [
        'With `output: \'export\'` you get only files, without a server. Then only SSG and CSR exist.'
      ] }
    ],
    walk: [
      'The same product page in three variants. In the App Router it is mostly one line that makes the difference:',
      { code: { label: 'app/product/[id]/page.jsx', lang: 'jsx', src: "async function getProduct(id) {\n  const response = await fetch('https://api.example.com/products/' + id, {\n    next: { revalidate: 3600, tags: ['product-' + id] }\n  });\n  if (!response.ok) throw new Error('Status ' + response.status);\n  return response.json();\n}\n\nexport async function generateStaticParams() {\n  return [{ id: '7' }, { id: '8' }];\n}\n\nexport default async function ProductPage({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <p>{product.price} INR</p>\n    </main>\n  );\n}", notes: [
        '**`generateStaticParams`:** products 7 and 8 are created in the build. The others at their first visit.',
        '**`revalidate: 3600`** makes ISR out of it. Without it: SSG.',
        '**`cache: \'no-store\'`** instead of `next: …` makes SSR out of it.',
        '**`throw`** keeps the old page if the source has a problem.'
      ] } },
      'In the build, Next.js prints a table: `○` static, `●` created in advance with `generateStaticParams`, `ƒ` dynamic at each visit. Look at it before every release.'
    ],
    mistakes: [
      { wrong: '`\'use client\'` means CSR.', right: 'Client components are also rendered on the server first.' },
      { wrong: 'With `revalidate = 60` the page is at most a minute old.', right: 'After a minute the next visit starts the renewal, and still gets the old page.' },
      { wrong: 'SSR is needed for search engines.', right: 'SSG and ISR also have the content in the first answer.' },
      { wrong: 'A private page may be cached for a minute.', right: 'In a shared cache, all visitors get the same copy.' },
      { wrong: 'It is dynamic in `next dev`, so also in production.', right: 'Only the build shows the decision.' },
      { wrong: 'Making a whole page dynamic because of one personal word.', right: 'Put this part behind `Suspense`, or let the browser fetch it.' }
    ],
    say: [
      'The four differ in when and where the HTML is made. CSR: in the browser. SSR: on the server at each visit. SSG: once in the build. ISR: stored, and renewed after a while or on a signal.',
      'I choose with two questions: who may see it, and how old may it be? Public and rarely changed: SSG. A price: ISR with a tag. Private: SSR without a shared cache. A live tool behind a login: CSR.',
      'I prove it on the built app: visit twice, compare the headers, and look for the content in the page source.'
    ],
    follow: [
      ['A colleague wants `revalidate = 1`. What do you say?', 'Then you practically have SSR, with a page that is always one visit too old. Better: a longer time and a signal at each change.'],
      ['What is faster for the visitor: SSG or ISR?', 'The same. Both deliver a finished page. Only the visitor who starts a first creation has to wait.'],
      ['What does hydration have to do with it?', 'In all four, React makes the page interactive in the browser afterwards. The HTML alone cannot react to clicks.'],
      ['Which one do you begin with?', 'With static, and only as much dynamic as necessary.'],
      ['How do the modes affect TTFB and LCP?', 'SSG and ISR are good for both. SSR waits for the database before the first byte. CSR has a quick first byte but a late content. Streaming sends the frame at once.'],
      ['What is partial prerendering?', 'The frame of a page is stored, and personal parts behind `Suspense` are filled in at the visit, in the same answer.'],
      ['When would you take the edge runtime?', 'Rarely, for small tasks without a database. Node.js is the default, runs all packages, and stands near the data.'],
      ['How can an editor see an unpublished article on a static site?', 'With the draft mode. A secret cookie makes the pages for this person again, with the draft.']
    ],
    quiz: [
      ['Who makes the content in CSR?', 'The browser.'],
      ['When does SSG make the HTML?', 'In the build.'],
      ['Who gets the old page in ISR after the time is over?', 'The next visitor, who starts the renewal.'],
      ['Which mode for "My orders"?', 'SSR, without a shared cache.'],
      ['The database is down. Which modes keep working?', 'SSG and the stored pages of ISR.'],
      ['How do you test the mode?', 'Two visits to the built app, and the headers.'],
      ['Which mode has a quick first byte but late content?', 'CSR.']
    ],
    takeaways: [
      'Two questions: where and when is the HTML made?',
      'Static if possible, dynamic if necessary.',
      'ISR gives out the old page once more.',
      'Personal pages never go into a shared cache.',
      'Prove it on the finished build.'
    ],
    figures: [
      {
        id: 'when', viewBox: '0 0 360 220', title: 'When is the HTML made?',
        desc: 'Three columns: build, visit on the server, browser. SSG in the build, SSR at the visit, CSR in the browser, ISR in the build and again at a visit.',
        caption: 'ISR has two green fields: made once, and renewed later.',
        svg: `${['build', 'server', 'browser'].map((t, i) => T(120 + i * 96, 18, t, 'd-bold d-mid')).join('')}${[['SSG', 0], ['ISR', 0, 1], ['SSR', 1], ['CSR', 2]].map(([n, ...c], r) => `${T(8, 52 + r * 48, n, 'd-bold')}${[0, 1, 2].map(i => B(76 + i * 96, 28 + r * 48, 88, 38, c.includes(i) ? 'f-green' : 'f-grey', c.includes(i) ? (n === 'ISR' && i === 1 ? 'renewal' : n === 'SSR' ? 'each visit' : 'HTML') : '')).join('')}`).join('')}`
      }
    ],
    steppers: [
      {
        id: 'isr', viewBox: '0 0 360 160', title: 'ISR with 60 seconds',
        desc: 'Visit at 10 s gets the stored page. Price changes. Visit at 100 s gets the old page and starts a renewal. The visit after that gets the new page.',
        svg: frames([
          ['Second 10: the stored page is still fresh. Finished answer.', `${B(8, 20, 100, 48, 'f-blue', 'visitor 1')}${A('M108 44 H142')}${B(146, 20, 206, 48, 'f-green', 'price 10', 'stored, fresh')}`],
          ['Second 50: the price changes in the database to 12. The stored page knows nothing of it.', `${B(146, 20, 206, 48, 'f-green', 'price 10', 'stored, fresh')}${B(146, 96, 206, 48, 'f-grey', '12', 'database')}`],
          ['Second 100: the time is over. Visitor 2 still gets the old page at once, and starts the renewal.', `${B(8, 20, 100, 48, 'f-blue', 'visitor 2')}${A('M108 44 H142')}${B(146, 20, 206, 48, 'f-yellow', 'price 10', 'outdated, still given out')}${B(146, 96, 206, 48, 'f-grey', '12', 'database')}${A('M250 96 V72')}`],
          ['Second 101: the new page is stored. Visitor 3 sees the right price.', `${B(8, 20, 100, 48, 'f-blue', 'visitor 3')}${A('M108 44 H142')}${B(146, 20, 206, 48, 'f-green', 'price 12', 'stored, fresh')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The database is down',
        intro: 'What do visitors see now?',
        markup: `<div class="demo-controls"><label>Mode <select class="dd-m"><option value="csr">CSR</option><option value="ssr">SSR</option><option value="ssg">SSG</option><option value="isr">ISR</option></select></label><label><input type="checkbox" class="dd-d"> Database is down</label></div><div class="demo-stage"><p>Page: <b class="dd-p"></b></p></div><p class="demo-readout dd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const M = { csr: ['the frame, but no content', 'The frame is a file. The data is missing, so show a message.'], ssr: ['an error page', 'Each visit needs the database.'], ssg: ['complete', 'It was finished in the build.'], isr: ['complete, perhaps old', 'The stored page is given out. The renewal fails, and the old page stays.'] };
          function draw() { const d = $('.dd-d').checked, m = M[$('.dd-m').value]; G.put($('.dd-p'), d ? m[0] : 'complete'); G.put($('.dd-r'), d ? m[1] : 'Everything works. Now switch the database off.'); }
          $('.dd-m').addEventListener('change', draw); $('.dd-d').addEventListener('change', draw); draw();
        },
        read: 'Finished pages are not only fast, they are also robust.'
      },
      {
        title: 'Choose the mode',
        intro: 'Who may see it? How old may it be?',
        markup: `<div class="demo-stage"><b class="cm-q"></b></div><div class="demo-controls"><button type="button" data-a="SSG">SSG</button><button type="button" data-a="ISR">ISR</button><button type="button" data-a="SSR">SSR</button><button type="button" data-a="CSR">CSR</button><button type="button" class="cm-n">Next</button></div><p class="demo-readout cm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The page "About us"', 'SSG', 'Same for all, changes hardly ever.'], ['A news article that is corrected now and then', 'ISR', 'Stored, and renewed by a signal at each correction.'], ['The list of my invoices', 'SSR', 'Personal and fresh. No shared cache.'], ['A drawing program in the browser', 'CSR', 'It consists almost only of clicks.'], ['Search results for any word', 'SSR', 'Nobody can build all words in advance.']]; let at = 0;
          function draw() { G.put($('.cm-q'), Q[at][0]); G.put($('.cm-r'), 'Page ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.cm-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'I would take ' + Q[at][1] + '. ') + Q[at][2]));
          $('.cm-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In the interview the reason counts more than the abbreviation.'
      }
    ],
    prereqs: [['design-csr-ssr-ssg-isr', 'the four ways step by step'], ['nextjs-from-zero', 'pages, folders and the build'], ['http-caching-etag', 'what `Cache-Control` says']],
    related: ['app-router-rendering', 'design-csr-ssr-ssg-isr', 'gssp-to-app-router', 'use-hook-suspense', 'caching-revalidation-next16'],
    staff: [
      'Ask first what a visitor should see on a bad day. It often decides between ISR and SSR.',
      'Watch the age of stored pages: old ones answer with status 200 too.',
      'Keep a time limit as a net under every signal, and protect the signal with a secret.',
      'Decide which cache owns the freshness when there is also a CDN.'
    ],
    sources: [
      ['Next.js Docs: Incremental Static Regeneration', 'https://nextjs.org/docs/app/guides/incremental-static-regeneration'],
      ['Next.js Docs: Caching (Previous Model)', 'https://nextjs.org/docs/app/guides/caching-without-cache-components'],
      ['Next.js Docs: Caching with Cache Components', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: CDN Caching', 'https://nextjs.org/docs/app/guides/cdn-caching'],
      ['Next.js Docs: How Revalidation Works', 'https://nextjs.org/docs/app/guides/how-revalidation-works'],
      ['Next.js Docs: revalidateTag', 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag'],
      ['web.dev: Rendering on the Web', 'https://web.dev/articles/rendering-on-the-web'],
      ['Google: JavaScript SEO basics', 'https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['Next.js Docs: Draft Mode', 'https://nextjs.org/docs/app/guides/draft-mode']
    ],
    portal: {
      good: ['SSG: HTML from the build. ISR: a stored page, renewed by a visit after its limit or a signal. SSR: made per request. CSR: the browser fetches the content. Prove it with two visits and the headers.', 'Choose for each part by who sees it and how old it may be. Stored pages survive when the data source is down.'],
      code: { lang: 'jsx', tags: ['nextjs', 'rendering', 'isr'], src: "const response = await fetch(url, {\n  next: { revalidate: 3600, tags: ['product-7'] } // the net\n});\n\n// when the price changes, called with a secret:\nrevalidateTag('product-7', 'max'); // the old page once more, then the new one" }
    }
  });
})();
