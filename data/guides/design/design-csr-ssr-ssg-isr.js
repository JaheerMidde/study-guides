(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-csr-ssr-ssg-isr', {
    schema: 3,
    id: 'design-csr-ssr-ssg-isr',
    track: 'design',
    order: 2,
    level: 'Easy',
    title: 'CSR, SSR, SSG and ISR: what each one is and when to pick it',
    concepts: ['architecture', 'rendering', 'seo', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain four abbreviations and choose the right way for each page of a website.',
    ask: ['What happens in **CSR, SSR, SSG and ISR** on the server, on the network and in the browser?', 'What is **hydration**, and why can a page be visible but not yet usable?', 'In **ISR**, who gets the old page, and when is the new one made?', 'Which way would you choose for each page of a real site, and why?'],
    plain: 'Someone has to turn data into finished HTML. Who does it, and when?',
    start: {
      know: 'You know React components, and that the browser needs HTML to show something.',
      need: 'All four abbreviations answer the same two questions: **where** is the HTML made, and **when**? Keep these two questions in mind.'
    },
    words: [
      ['CSR', 'Client-side rendering: the browser makes the HTML.'], ['SSR', 'Server-side rendering: the server makes it on every visit.'], ['SSG', 'Static site generation: it is made once, during the build.'], ['ISR', 'Incremental static regeneration: made in advance and renewed now and then.'], ['Hydration', 'The browser connects finished HTML with the JavaScript.'], ['TTFB', 'The time until the first byte of the answer arrives.'], ['CDN', 'Servers all over the world that keep copies.'], ['Revalidate', 'To check or renew a stored copy.'],
      ['Stale-while-revalidate', 'Serve the old copy at once, and fetch a new one in the background for the next visitor. ISR works in this way.'],
      ['Edge rendering', 'Making the HTML on small servers near the visitor and not in one place.']
    ],
    big: [
      { figure: 'where' },
      { table: { title: 'Where and when?', head: ['', 'Where?', 'When?', 'Data is from'], rows: [['**CSR**', 'Browser', 'On each visit', 'now'], ['**SSR**', 'Server', 'On each visit', 'now'], ['**SSG**', 'Server, during the build', 'Once', 'the last build'], ['**ISR**', 'Server', 'Once, then renewed', 'a little earlier']] } },
      'There is no best way. A website can use a different one for **each page**. This is the most important sentence for the interview.'
    ],
    lesson: [
      {
        title: 'CSR: the browser does everything',
        body: [
          { word: ['CSR', 'What you get with Vite and React.'] },
          'The server sends a nearly empty page:',
          { code: { label: 'what the server sends', lang: 'html', src: '<body>\n  <div id="root"></div>\n  <script type="module" src="/app.js"></script>\n</body>' } },
          'Now three trips follow **one after the other**: fetch the page, fetch the JavaScript, fetch the data. Only then can something be seen.',
          { table: { title: 'CSR', head: ['Good', 'Bad'], rows: [['Simple: only files, no server that calculates', 'White page at the beginning'], ['Quick changes from view to view', 'Slow phones have to work hard'], ['Good behind a login', 'Search engines and link previews often see nothing']] } },
          { think: { q: 'For which kind of page is CSR a good choice?', a: 'For an app behind a login, for example a mail program or an admin area. There, no search engine has to read anything, and people stay for a long time.' } }
        ]
      },
      {
        title: 'SSR: the server, on every visit',
        body: [
          { word: ['SSR', 'The server gets the data, builds the HTML and sends it.'] },
          { word: ['TTFB', 'It is longer here, because the server must work first. But when the answer comes, there is already something to see in it.'] },
          { table: { title: 'SSR', head: ['Good', 'Bad'], rows: [['Content is visible early', 'The server works on each visit'], ['Always new, and personal content is possible', 'A slow database makes every page slow'], ['Search engines see everything', 'You need a running server']] } },
          { think: { q: 'The database needs 2 seconds. What does the user see during this time with SSR?', a: 'Nothing at all, the old page stays. With streaming you can improve this: send the frame at once, and the slow part later.' } }
        ]
      },
      {
        title: 'SSG: once, for all',
        body: [
          { word: ['SSG', 'At `npm run build`, all pages are made and stored as files.'] },
          { word: ['CDN', 'It keeps the files near the users. Faster is not possible.'] },
          { table: { title: 'SSG', head: ['Good', 'Bad'], rows: [['Very fast and cheap', 'Old until the next build'], ['Hardly anything can fail', 'With 100,000 pages, the build takes very long'], ['Good for search engines', 'The same for everybody, nothing personal']] } },
          { think: { q: 'You find a typing mistake on an SSG page. What do you have to do?', a: 'Correct it, build again and publish. For a blog that is fine. For a shop with prices that change every hour it is not.' } }
        ]
      },
      {
        title: 'ISR: static, but it renews itself',
        body: [
          { word: ['ISR', 'The page is stored as with SSG, and gets a time limit, for example one hour.'] },
          { word: ['Revalidate', 'After this time, the page is renewed. But **not by a clock**. A visit starts it.'] },
          { stepper: 'isr' },
          'Remember: the visitor who comes **after** the hour still gets the old page. They only start the renewal. The next one gets the new page.',
          { demo: 0 },
          'You can also start it yourself. When someone saves a new price, the system tells your website: "this page is out of date". Then you do not have to wait for the hour.',
          { think: { q: 'The limit is one hour. For three days nobody visits the page. How old is what the next visitor sees?', a: 'Three days old. The limit only says when a renewal **may** start. Someone has to come first.' } }
        ]
      },
      {
        title: 'Hydration: visible is not usable',
        body: [
          'With SSR, SSG and ISR, the user gets finished HTML. But buttons do nothing yet, because the JavaScript is missing.',
          { word: ['Hydration', 'React runs the components once more in the browser, compares the result with the HTML that is there, and connects the click functions.'] },
          { figure: 'gap' },
          'Between "I see it" and "I can use it" there is a gap. On a slow phone it can be several seconds long. The user presses a button, and nothing happens.',
          'It gets shorter with **less JavaScript**. This is exactly what Server Components do: their code does not come to the browser at all.',
          { think: { q: 'A component shows `new Date().toLocaleTimeString()`. What happens at the hydration?', a: 'Server and browser give different times, and React reports a "hydration mismatch". Show the time only after an effect has run, so only in the browser.' } }
        ]
      },
      {
        title: 'Choosing for each page',
        body: [
          'Ask these four questions in this order:',
          { ordered: ['Is it **personal**? Then SSR, or CSR behind the login.', 'Must a **search engine** read it? Then not CSR alone.', 'How **old** may it be? Not at all: SSR. An hour: ISR. Until the next build: SSG.', 'How **many** pages are there? Very many: ISR, because the build does not have to make all of them.'] },
          { table: { title: 'An online shop', head: ['Page', 'Way', 'Reason'], rows: [['About us', 'SSG', 'Hardly ever changes'], ['Product page', 'ISR', 'Many, public, may be some minutes old'], ['Search results', 'SSR', 'Different for each question'], ['Cart, account', 'SSR or CSR', 'Personal']] } },
          { demo: 1 },
          { callout: { kind: 'warn', title: 'Never store personal pages in a common cache', paras: ['Otherwise the next visitor sees the account of someone else. Send such pages with `Cache-Control: private, no-store`.'] } },
          { think: { q: 'The product page is ISR, but the price must always be right when buying. What do you do?', a: 'Show the stored price, and check it again on the server when someone pays. If it is different, say so.' } }
        ]
      },
      {
        title: 'What does it cost?',
        body: [
          'The four ways differ not only in speed but also in **money and risk**. An interviewer likes this question, because many people only talk about the user.',
          { play: { id: 'cost', title: 'Try it: how often does the server work?', task: 'Set `minutes` to 60. How much changes for ISR, and how much for SSR?', js: "const visits = 1_000_000;          // per day\nconst pages = 500;\nconst minutes = 10;                // ISR: how long a copy is fresh\n\nconst work = {\n  'CSR ': visits,                                          // one call for the data each time\n  'SSR ': visits,                                          // data and HTML each time\n  'ISR ': Math.min(visits, pages * (24 * 60) / minutes),   // at most once per page and period\n  'SSG ': pages,                                           // once per build\n};\nfor (const [name, n] of Object.entries(work)) {\n  console.log(name, n.toLocaleString('en'), 'times per day', '(' + (n / 86400).toFixed(2) + ' per second)');\n}" } },
          { table: { title: 'What do you pay for?', head: ['Way', 'Runs all the time?', 'If the server fails'], rows: [
            ['SSG', 'nothing, only files', 'the pages are still there'],
            ['ISR', 'a little, for renewing', 'the last copy is still shown'],
            ['SSR', 'a server for **every** visit', '**no page at all**'],
            ['CSR', 'a server for the data', 'the frame appears, but it stays empty']
          ] } },
          'The last column is often more important than the money. With SSR, a slow database slows down every page. With SSG and ISR, visitors do not even notice it for a while.',
          'And remember the peak, not the average. A million visits per day are 12 per second. But at 8 pm it may be 100 per second, and the server must be able to do this.',
          { think: { q: 'A mail goes to 200,000 customers with a link to one product. SSR or ISR?', a: 'ISR. All of them get the same stored page. With SSR, the server would have to make the same HTML 200,000 times within minutes.' } }
        ]
      },
      {
        title: 'Where does the server stand?',
        body: [
          'An SSR server usually stands in **one** place, for example in Ireland. A visitor in Sydney waits about 250 milliseconds for each trip, before any work has begun.',
          { word: ['Edge rendering', 'A CDN has small servers in many cities. They can also run code. So the HTML is made near the visitor.'] },
          'That sounds as if it were always better. But look at the way of the **data**:',
          { table: { title: 'Visitor in Sydney, database in Ireland, three queries', head: ['Where is the HTML made?', 'Visitor to server', 'Server to database', 'Together'], rows: [
            ['Ireland', '250 ms', '3 × 1 ms', '**about 250 ms**'],
            ['Sydney (edge)', '10 ms', '3 × 250 ms', '**about 760 ms**']
          ] } },
          'The server is near the visitor now, but far from the database. If it asks three times, it pays for the long way three times. So the rule is: **render near the data**, not near the visitor.',
          'When is the edge right? If the page needs no far database: choose a language, send to another address, an A/B test, or data that is copied to all places.',
          'The best mixture for most pages: the finished frame comes from the CDN near the visitor. Only the personal part is made near the database and sent afterwards.',
          { think: { q: 'You must render in Sydney and need three queries that depend on each other. What can you do?', a: 'Put the queries together: one call to a small service that is next to the database and does all three there. Then the long way is paid only once.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Stale-while-revalidate', 'Serve the old copy at once, and fetch a new one in the background for the next visitor. ISR works in this way.'] }
    ],
    deeper: [
      { title: 'Everything in one page', body: [
        'Today a page does not have to be only one kind. In Next.js with Cache Components, the frame is prepared during the build, and personal parts in `Suspense` arrive at the visit. This is called partial prerendering.'
      ] },
      { title: 'Streaming', body: [
        'The server sends the page in pieces: first the header and a placeholder, then the slow part. So a slow query no longer holds up the whole page.'
      ] },
      { title: 'What about Google and CSR?', body: [
        'Google can run JavaScript, but does it later, and it does not always work completely. Previews in chats usually do not run any JavaScript. So title and picture belong in the HTML from the server.'
      ] },
      { title: 'Islands', body: [
        'Astro goes another way: the whole page is static, and only single parts ("islands") get JavaScript. That is good for pages with much text and few buttons.'
      ] }
    ],
    walk: [
      'The four ways as code, in Next.js with Cache Components. The difference is only a few lines:',
      { code: { label: 'SSG: nothing special', lang: 'tsx', src: "export default function About() {\n  return <h1>About us</h1>;\n}", notes: ['Nothing changes here, so Next.js makes the page during the build.'] } },
      { code: { label: 'ISR: stored, with a lifetime', lang: 'tsx', src: "async function getProducts() {\n  'use cache';\n  cacheLife('hours');\n  const res = await fetch('https://api.example.com/products');\n  return res.json();\n}\n\nexport default async function Products() {\n  const products = await getProducts();\n  return <ul>{products.map(p => <li key={p.id}>{p.name}</li>)}</ul>;\n}", notes: ["**`'use cache'`** stores the result, and **`cacheLife('hours')`** says how long."] } },
      { code: { label: 'SSR: on every visit', lang: 'tsx', src: "async function Orders() {\n  const user = (await cookies()).get('user');\n  const orders = await getOrders(user?.value);\n  return <ul>{orders.map(o => <li key={o.id}>{o.date}</li>)}</ul>;\n}\n\nexport default function Account() {\n  return (\n    <Suspense fallback={<p>Loading…</p>}>\n      <Orders />\n    </Suspense>\n  );\n}", notes: ['**`cookies()`** exists only on a visit. So this part cannot be made in advance.'] } },
      { code: { label: 'CSR: in the browser', lang: 'tsx', src: "'use client';\n\nexport function Suggestions({ query }) {\n  const { data } = useQuery({\n    queryKey: ['suggest', query],\n    queryFn: () => fetch('/api/suggest?q=' + encodeURIComponent(query)).then(r => r.json())\n  });\n  return <ul>{data?.map(s => <li key={s}>{s}</li>)}</ul>;\n}", notes: ['Good for something that changes while the user is typing.'] } }
    ],
    mistakes: [
      { wrong: 'One way for the whole website.', right: 'Decide for each page.' },
      { wrong: 'ISR renews the page every hour.', right: 'A visit after the hour starts it, and this visitor still sees the old page.' },
      { wrong: 'With SSR the page is usable at once.', right: 'It is visible. It is usable only after the hydration.' },
      { wrong: 'SSR is always faster than CSR.', right: 'The first byte comes later. Only the content is visible earlier.' },
      { wrong: 'Putting personal pages into a CDN.', right: '`private, no-store`, or others will see them.' },
      { wrong: 'Moving the rendering to the edge while the database is in one place.', right: 'Then each query travels the long way. Render near the data, and send only the stored frame from the edge.' }
    ],
    say: [
      'The question is where and when the HTML is made. CSR: in the browser. SSR: on the server on every visit. SSG: once during the build. ISR: stored, and renewed after some time.',
      'ISR is stale-while-revalidate: the first visitor after the time limit still gets the stale page and starts the regeneration. The next one gets the new one. With finished HTML the page is visible early, but usable only after hydration.',
      'I decide for each page. About us is SSG, a product page ISR, search results SSR, and an account is personal, so SSR or CSR and never in a shared cache.'
    ],
    follow: [
      ['How do you make the gap until the hydration smaller?', 'Less JavaScript: Server Components, code splitting, and no large libraries for small things.'],
      ['What happens in ISR if the database is down?', 'The old page stays, and the next visit tries it again. That is an advantage over SSR.'],
      ['When would you choose CSR on purpose?', 'For an app behind a login with many interactions, when I do not want to run a server.'],
      ['What is the difference between ISR and a CDN with `stale-while-revalidate`?', 'The idea is the same: show the old one and renew it behind the scenes. ISR does it in the framework, the CDN with a header.'],
      ['When does edge rendering make a page slower?', 'When the page needs several queries to a database in one region. Each one makes the long trip. Then I render beside the database.'],
      ['Which way is the cheapest to run?', 'SSG, only files. ISR works at most once per page and period. SSR and the data calls of CSR work on each visit.']
    ],
    quiz: [
      ['Where is the HTML made in CSR?', 'In the browser.'],
      ['Which way needs no server that calculates on a visit?', 'SSG. CSR too, if only files are served.'],
      ['ISR with one hour. A visitor comes after 70 minutes. What do they see?', 'The old page. The renewal starts now.'],
      ['Which way fits a personal account page?', 'SSR or CSR.'],
      ['What does hydration do?', 'It connects the finished HTML with the JavaScript.'],
      ['100,000 product pages. SSG or ISR?', 'ISR. The build would otherwise take too long.'],
      ['The SSR server is down. What does a visitor see?', 'Nothing or an error page. With SSG or ISR they still get the stored copy.']
    ],
    takeaways: [
      'Two questions: where and when is the HTML made?',
      'CSR browser, SSR each visit, SSG during the build, ISR stored and renewed.',
      'ISR: the visitor after the limit still gets the old page.',
      'Visible is not usable. Less JavaScript helps.',
      'Choose for each page: personal? search engine? how old? how many?'
    ],
    figures: [
      {
        id: 'where', viewBox: '0 0 360 220', title: 'Where and when is the HTML made?',
        desc: 'A time line with build, visit on the server, and browser. SSG and ISR during the build, SSR at the visit on the server, CSR in the browser.',
        caption: 'The green box shows where the HTML is made.',
        svg: `${T(120, 18, 'build', 'd-dim d-small d-mid')}${T(210, 18, 'visit: server', 'd-dim d-small d-mid')}${T(306, 18, 'visit: browser', 'd-dim d-small d-mid')}${[['SSG', 0], ['ISR', 0], ['SSR', 1], ['CSR', 2]].map(([n, k], i) => T(10, 52 + i * 48, n, 'd-bold') + [0, 1, 2].map(j => B(72 + j * 96, 28 + i * 48, 88, 38, j === k ? 'f-green' : 'f-grey', j === k ? 'HTML' : (n === 'ISR' && j === 1 ? 'renew' : ''))).join('')).join('')}`
      },
      {
        id: 'gap', viewBox: '0 0 360 150', title: 'Visible and usable',
        desc: 'CSR: white for a long time, then visible and usable at the same time. SSR: visible early, then a gap, then usable.',
        caption: 'Yellow: you see the button, but it does not react yet.',
        svg: `${T(8, 40, 'CSR', 'd-bold')}${B(60, 20, 180, 36, 'f-grey', 'white page')}${B(244, 20, 108, 36, 'f-green', 'usable')}${T(8, 96, 'SSR', 'd-bold')}${B(60, 76, 72, 36, 'f-grey', 'white')}${B(136, 76, 104, 36, 'f-yellow', 'only visible')}${B(244, 76, 108, 36, 'f-green', 'usable')}${T(200, 140, 'time', 'd-dim d-small d-mid')}${A('M224 136 H350')}`
      }
    ],
    steppers: [
      {
        id: 'isr', viewBox: '0 0 360 130', title: 'ISR with a limit of one hour',
        desc: 'Visit after 10 minutes: the stored page. Visit after 70 minutes: still the old one, the renewal starts. Next visit: the new one.',
        svg: frames([
          ['12:00. The page is made and stored. The price is 10.', `${B(20, 30, 140, 64, 'f-blue', 'stored', 'price 10')}`],
          ['12:10. Asha comes. The page is only 10 minutes old. She gets it at once.', `${B(20, 30, 140, 64, 'f-blue', 'stored', 'price 10')}${B(200, 30, 140, 64, 'f-green', 'Asha', 'sees 10')}${A('M164 62 H196')}`],
          ['12:30. The price changes to 12 in the database. Nothing happens to the page.', `${B(20, 30, 140, 64, 'f-blue', 'stored', 'price 10')}${B(200, 30, 140, 64, 'f-yellow', 'database', 'price 12')}`],
          ['13:10. Ravi comes. The page is older than an hour. He still gets the old one, and the renewal starts.', `${B(20, 30, 140, 64, 'f-yellow', 'renewing…', 'price 10')}${B(200, 30, 140, 64, 'f-red', 'Ravi', 'sees 10')}${A('M164 62 H196')}`],
          ['13:11. Meena comes. She gets the new page.', `${B(20, 30, 140, 64, 'f-green', 'stored', 'price 12')}${B(200, 30, 140, 64, 'f-green', 'Meena', 'sees 12')}${A('M164 62 H196')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Your own ISR page',
        intro: 'The limit is 60 minutes. Move the clock, change the price, and visit the page.',
        markup: `<div class="demo-controls"><button type="button" class="ir-v">Visit the page</button><button type="button" class="ir-c">+ 30 minutes</button><button type="button" class="ir-p">Change the price</button></div><div class="demo-stage"><p>Clock: <b class="ir-t"></b></p><p>Price in the database: <b class="ir-d"></b></p><p>Stored page: <b class="ir-s"></b></p></div><p class="demo-readout ir-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t = 0, price = 10, page = { price: 10, at: 0 };
          const clock = m => 12 + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
          function draw(x) { $('.ir-t').textContent = clock(t); $('.ir-d').textContent = price; $('.ir-s').textContent = 'price ' + page.price + ', made at ' + clock(page.at); G.put($('.ir-r'), x); }
          $('.ir-v').addEventListener('click', () => { const age = t - page.at, seen = page.price; if (age > 60) { page = { price, at: t }; draw('You see ' + seen + '. The page was ' + age + ' minutes old, so it is being renewed now for the next visitor.'); } else draw('You see ' + seen + '. The page is ' + age + ' minutes old, so nothing is renewed.'); });
          $('.ir-c').addEventListener('click', () => { t += 30; draw('Time passes. By itself, the page does not change.'); });
          $('.ir-p').addEventListener('click', () => { price += 2; draw('The new price is only in the database.'); }); draw('Visit the page.');
        },
        read: 'Change the price, move the clock by 90 minutes, and visit twice. Only the second visit shows the new price.'
      },
      {
        title: 'Which way fits?',
        intro: 'Choose for each page.',
        markup: `<div class="demo-stage"><b class="wr-q"></b></div><div class="demo-controls"><button type="button" data-a="CSR">CSR</button><button type="button" data-a="SSR">SSR</button><button type="button" data-a="SSG">SSG</button><button type="button" data-a="ISR">ISR</button><button type="button" class="wr-n">Next</button></div><p class="demo-readout wr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The page "Privacy" of a company', ['SSG'], 'It hardly ever changes and is the same for all.'], ['50,000 product pages, prices change once a day', ['ISR'], 'Many pages, public, and some minutes of delay are fine.'], ['A mail program behind a login', ['CSR'], 'No search engine, many interactions. SSR would work too, but brings little.'], ['Results of a search: /search?q=pen', ['SSR'], 'Endless many questions, so nothing can be made in advance.'], ['A blog with 40 articles', ['SSG', 'ISR'], 'Both are right. SSG is the simplest.'], ['"My orders" in a shop', ['SSR', 'CSR'], 'Personal. Never put it into a common cache.']];
          let at = 0;
          function draw() { G.put($('.wr-q'), Q[at][0]); G.put($('.wr-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wr-r'), (a.includes(b.dataset.a) ? 'Right. ' : 'Better: ' + a.join(' or ') + '. ') + w); });
          $('.wr-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In the interview the reason counts more than the abbreviation.'
      }
    ],
    prereqs: [['page-load', 'what the browser does with HTML'], ['react-basics', 'components and state'], ['nextjs-from-zero', 'server and client components']],
    related: ['rendering-modes', 'app-router-rendering', 'caching-revalidation-next16', 'http-caching-etag', 'cdn-cache-key'],
    staff: [
      'Ask where stored pages live and how a signal reaches all copies.',
      'Protect the revalidation address with a secret.',
      'Check the build output and the production headers.'
    ],
    sources: [
      ['web.dev: Rendering on the web', 'https://web.dev/articles/rendering-on-the-web'],
      ['web.dev: Time to First Byte', 'https://web.dev/articles/ttfb'],
      ['Google Search Central: JavaScript SEO basics', 'https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics'],
      ['Google Search Central: Dynamic rendering as a workaround', 'https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering'],
      ['Meta: A guide to sharing for webmasters', 'https://developers.facebook.com/docs/sharing/webmasters'],
      ['React Docs: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['React Docs: Server Components', 'https://react.dev/reference/rsc/server-components'],
      ['React Docs: renderToPipeableStream', 'https://react.dev/reference/react-dom/server/renderToPipeableStream'],
      ['Next.js Docs: Caching with Cache Components', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: ISR with Cache Components', 'https://nextjs.org/docs/app/guides/incremental-static-regeneration-cache-components'],
      ['Next.js Docs: ISR without Cache Components', 'https://nextjs.org/docs/app/guides/incremental-static-regeneration'],
      ['Next.js Docs: revalidateTag', 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag'],
      ['Next.js Docs: cacheLife', 'https://nextjs.org/docs/app/api-reference/functions/cacheLife'],
      ['Astro Docs: On-demand rendering', 'https://docs.astro.build/en/guides/on-demand-rendering/'],
      ['Nuxt Docs: Rendering modes', 'https://nuxt.com/docs/guide/concepts/rendering'],
      ['SvelteKit Docs: Page options', 'https://svelte.dev/docs/kit/page-options'],
      ['React Router Docs: Pre-rendering', 'https://reactrouter.com/how-to/pre-rendering']
    ],
    portal: {
      good: ['CSR builds in the browser, SSR per request, SSG once at build, ISR serves the stored page and rebuilds behind the visitor. Choose per page.', 'Visible is not usable, the first visitor after the limit gets the old page, and personal answers are `private, no-store`.'],
      code: { lang: 'text', tags: ['architecture', 'rendering', 'seo'], src: '/about      SSG\n/products/* ISR + signal on save\n/search     SSR\n/account    shared frame + SSR part (private, no-store)' }
    }
  });
})();
