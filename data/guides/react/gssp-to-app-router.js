(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Time axis of the loading figure: 0.32 units per millisecond, starting at x = 190.
  const ms = t => 190 + t * 0.32;
  const bar = (y, from, to, c, s) => `<rect class="${c}" x="${ms(from)}" y="${y}" width="${(to - from) * 0.32}" height="24" rx="4"/>${T(ms((from + to) / 2), y + 16, s, 'd-small d-text d-mid')}`;
  // One stepper frame: Mia's page, our server, the hotel system.
  const fr = (time, page, server, hotel, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(108, 44, 'Mia\'s page', 'd-bold d-mid')}${T(360, 44, 'our server', 'd-bold d-mid')}${T(612, 44, 'hotel system', 'd-bold d-mid')}
    ${B(12, 56, 192, 84, page[0], ...page[1])}${B(264, 56, 192, 84, server[0], ...server[1])}${B(516, 56, 192, 84, hotel[0], ...hotel[1])}${arrows}${T(360, 172, note, k + ' d-mid')}`;

  registerGuide('gssp-to-app-router', {
    schema: 2,
    id: 'gssp-to-app-router', track: 'react', order: 35, level: 'Hard',
    title: 'Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes',
    concepts: ['react', 'nextjs', 'data-fetching', 'caching', 'migration'],
    verified: '2026-12-24',
    goal: 'The page of a hotel shows nothing for 1.5 seconds, because one function first collects everything. It is to move to the App Router. A quick copy brings three new dangers: requests that wait for each other in secret, a price from yesterday, and a hotel system that falls over when a cache expires. By the end of this guide you will be able to decide for each piece of data how old it may be, load in parallel, protect the price at the moment of booking, stop a stampede, and move route by route while comparing old and new.',
    question: ['Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes.'],
    ask: [
      'Where does the code from **`getServerSideProps`** go, and what replaces its parameters?',
      'How does a **waterfall** arise in Server Components, and how do you avoid it?',
      'Which data may be **stale**, and how do you make sure that nobody books at an old price?',
      'What is a **cache stampede**, what does Next.js do against it, and what do you have to do yourself?'
    ],
    plain: 'One big function that fetches everything becomes many small ones. Which of them may remember their answer, for how long, and what happens when all of them forget at the same time?',
    expects: [
      'That you begin with a **list of the data**, and not with moving code.',
      'That you find waterfalls that are **hidden** between parent and child.',
      'That you separate the price that is **shown** from the price that is **booked**.',
      'That you know caching as it works **today**: `use cache`, `cacheLife`, tags.',
      'That you migrate **step by step** and compare old and new with numbers.'
    ],
    words: [
      ['`getServerSideProps`', 'A function of the Pages Router. It runs for each request, collects all data, and hands them to the page.'],
      ['Server Component', 'A component that runs only on the server. It may be `async` and load its data itself.'],
      ['Waterfall', 'Requests that wait for each other although they do not need each other.'],
      ['Streaming', 'The server sends the finished parts of a page first and the others later.'],
      ['Suspense', 'A border around a part of the page. Until this part is ready, a placeholder stands there.'],
      ['Static shell', 'The part of the page that is prepared before anybody asks for it.'],
      ['Cache Components', 'The caching model of Next.js 16. Nothing is cached until you say so.'],
      ['`use cache`', 'A line at the top of a function. Its result is then remembered for each set of arguments.'],
      ['`cacheLife`', 'Says how long this result may be used.'],
      ['Tag', 'A label on a cached result, so that you can throw it away on purpose.'],
      ['Memoisation', 'Equal requests during the rendering of one page run only once.'],
      ['Stale-while-revalidate', 'Show the old answer at once and fetch the new one in the background.'],
      ['Cache stampede', 'An entry expires, and everybody fetches the same thing at the same moment.'],
      ['Jitter', 'A little chance in the expiry time, so that not everything expires together.']
    ],
    prereqs: [['app-router-rendering', 'how the App Router puts a page together'], ['server-vs-client-components', 'which code runs on the server'], ['caching-revalidation-next16', 'the caches of Next.js in detail']],
    analogy: {
      title: 'the hotel reception',
      paras: [
        'In the old hotel there is **one** porter. For each guest he goes to the archive for the brochure, then to the office for the prices, then to the guest book for the reviews. Only when he has all three does he say the first word.',
        'In the new hotel the brochures lie **on the counter**. They change twice a year, so a copy is enough. For the price the porter calls the office each time, while the guest already reads. And whatever was said, the price that counts is the one in the **contract**, which is checked again before signing. One danger remains. If the last brochure is gone and a hundred guests come at once, a hundred of them must not run to the printer. One goes, and the others wait for him.'
      ]
    },
    figures: [
      {
        id: 'where', viewBox: '0 0 720 250', title: 'One function becomes three rules',
        desc: 'Left: the old page. One function getServerSideProps loads texts, prices and reviews, and only then is the page drawn. Right: the new page. Texts have the rule one day plus a tag, reviews have the rule one hour, and prices are asked fresh each time. Each piece of data belongs to one part of the page.',
        caption: 'The work is not moving the code. It is giving **each piece of data its own rule**.',
        svg: `${T(150, 24, 'before', 'd-title d-mid')}${T(526, 24, 'after', 'd-title d-mid')}${L('M320 10 V240')}
          ${B(20, 44, 260, 108, 'f-orange', ['getServerSideProps', M], 'texts, prices, reviews', ['fresh for each request', S])}${A('M150 152 V182')}${B(20, 190, 260, 44, 'f-grey', 'the whole page')}
          ${[['texts', 'one day, with a tag', 'f-green'], ['prices', 'always fresh', 'f-red'], ['reviews', 'one hour', 'f-blue']].map(([a, b, k], i) => `${B(340, 44 + i * 66, 170, 54, k, [a, 'd-bold'], [b, S])}${A(`M510 ${71 + i * 66} H548`)}${B(556, 44 + i * 66, 152, 54, 'f-grey', ['part: ' + a, 'd-small'])}`).join('')}`
      },
      {
        id: 'time', viewBox: '0 0 720 318', title: 'The same three requests, drawn to scale',
        desc: 'A time axis from 0 to 1.5 seconds with three groups. Old page: texts for 0.3 seconds, then prices for 0.4, then reviews for 0.8, so the page appears after 1.5 seconds. All at once with Promise.all: the page appears after 0.8 seconds, when the slowest is ready. New page: texts and reviews come from the cache at once, and only the prices take 0.4 seconds.',
        caption: 'Loading in parallel saves the sum. Caching and streaming also save the wait for **the slowest one**.',
        svg: `${[0, 500, 1000, 1500].map(t => `${L(`M${ms(t)} 26 V286`, ' d-dash')}${T(ms(t), 306, t / 1000 + ' s', S + ' d-mid')}`).join('')}
          ${T(12, 52, 'one after another', 'd-bold')}${T(12, 70, 'page after 1.5 s', 'd-bad d-small')}${bar(38, 0, 300, 'f-green', 'texts 0.3')}${bar(38, 300, 700, 'f-red', 'prices 0.4')}${bar(38, 700, 1500, 'f-blue', 'reviews 0.8')}
          ${T(12, 118, 'all together', 'd-bold')}${T(12, 136, 'page after 0.8 s', 'd-warn d-small')}${bar(90, 0, 300, 'f-green', 'texts 0.3')}${bar(120, 0, 400, 'f-red', 'prices 0.4')}${bar(150, 0, 800, 'f-blue', 'reviews 0.8')}
          ${T(12, 222, 'new page', 'd-bold')}${T(12, 240, 'text at once', 'd-good d-small')}<rect class="f-green" x="190" y="200" width="6" height="24" rx="2"/>${T(204, 217, 'texts, reviews: cache', 'd-small d-text')}${bar(232, 0, 400, 'f-red', 'prices 0.4')}`
      },
      {
        id: 'life', viewBox: '0 0 720 196', title: 'The life of a cached text with cacheLife(\'days\')',
        desc: 'A time axis of eight days, drawn to scale. During the first day the copy is used without asking. From day one to day seven the old copy is shown at once and a new one is fetched in the background. After seven days without a visit the next visitor has to wait.',
        caption: 'After `revalidate` the copy is still shown. Only `expire` says how old it can **really** become.',
        svg: `${B(20, 50, 84, 56, 'f-green', ['use it', 'd-small'])}${B(104, 50, 504, 56, 'f-yellow', 'show the old one, fetch a new one', ['the first visitor after day 1 starts this', S])}${B(608, 50, 92, 56, 'f-red', ['wait', 'd-small'])}
          ${[0, 1, 2, 3, 4, 5, 6, 7].map(d => `${L(`M${20 + d * 84} 106 V116`)}${T(20 + d * 84, 134, d ? String(d) : '0', S + ' d-mid')}`).join('')}${T(320, 154, 'days since the text was fetched', 'd-dim d-mid')}${T(104, 36, 'revalidate', 'd-mono d-mid')}${T(608, 36, 'expire', 'd-mono d-mid')}${T(20, 184, 'A tag can end the green time early, for example when the hotel changes its text.', S)}`
      },
      {
        id: 'crowd', viewBox: '0 0 720 226', title: 'Calls to the hotel system when the copy is gone',
        desc: 'A bar chart, drawn to scale. 500 visitors come per second, and fetching the text takes 0.3 seconds. Without protection 150 visitors start a call before the first answer is there. With use cache on five servers there are 5 calls, one for each server. With use cache on one server there is 1 call.',
        caption: 'Size of a stampede: **visitors per second × seconds for one answer**. Here that is 500 × 0.3 = 150.',
        svg: `${[['no protection', 'each visitor asks', 150, 'f-red', 'd-bad'], ['use cache, 5 servers', 'one call for each', 5, 'f-yellow', 'd-warn'], ['use cache, 1 server', 'the others wait for it', 1, 'f-green', 'd-good']].map(([a, b, n, k, t], i) => { const y = 24 + i * 60; return `${T(12, y + 16, a, 'd-bold')}${T(12, y + 34, b, S)}<rect class="${k}" x="200" y="${y}" width="${n * 3}" height="38" rx="2"/>${T(210 + n * 3, y + 24, n + (n === 1 ? ' call' : ' calls'), t)}`; }).join('')}${L('M200 14 V196')}${T(200, 216, 'drawn to scale, starting at 0', S)}`
      },
      {
        id: 'split', viewBox: '0 0 720 226', title: 'Old and new side by side',
        desc: 'Visitors open the address hotel/dune. The proxy looks at a cookie and sends one in ten to the new page in the app folder and nine in ten to the old page in the pages folder. The address in the browser stays the same for both. Both send their measurements to the same place, marked old or new.',
        caption: 'The address stays the same. Only the **proxy** knows that there are two pages.',
        svg: `${B(12, 80, 150, 56, 'f-blue', ['/hotel/dune', M], ['the same for all', S])}${A('M162 108 H200')}${B(208, 72, 130, 72, 'f-purple', ['proxy.js', M], ['asks a cookie', S])}${A('M338 92 C380 92 376 48 414 48', '-good')}${A('M338 124 C380 124 376 168 414 168')}
          ${B(422, 20, 176, 56, 'f-green', ['/hotel-new/dune', M], ['app folder', S])}${B(422, 140, 176, 56, 'f-grey', ['/hotel/dune', M], ['pages folder', S])}${T(616, 44, '1 in 10', 'd-good')}${T(616, 62, 'measured', S)}${T(616, 164, '9 in 10', 'd-dim')}${T(616, 182, 'measured', S)}`
      }
    ],
    steppers: [{
      id: 'booking', viewBox: '0 0 720 190', title: 'A price rises while Mia is thinking',
      desc: 'Seven frames with Mia\'s page, our server and the hotel system. At 10:00 the page shows the text from the cache and the fresh price of 140 euros. At 10:12 the hotel raises the price to 160. At 10:20 Mia books with the 140 she has seen. The hotel system compares and refuses. Mia sees the new price and agrees. The booking is made at 160 euros.',
      svg: `<g class="step-frame" data-caption="Step 1: at 10:00 Mia opens the page of the Dune Hotel. The text comes from the cache and is there at once. For the price, our server asks the hotel system.">${fr('10:00', ['f-green', ['text is there', ['price: loading …', S]]], ['f-blue', ['asks for prices']], ['f-orange', ['sea view: 140 €']], 'the text may be old, the price may not', 'd-dim', A('M456 98 H508'))}</g>
        <g class="step-frame" data-caption="Step 2: after 0.4 seconds the price is there too: 140 euros for the room with a sea view. At this moment it is completely right.">${fr('10:00', ['f-green', ['sea view: 140 €', ['correct', S]]], ['f-grey', [['done', S]]], ['f-orange', ['sea view: 140 €']], 'fresh when it was shown', 'd-good', A('M264 98 H212', '-good'))}</g>
        <g class="step-frame" data-caption="Step 3: Mia calls a friend. In the meantime the hotel raises the price to 160 euros because of a festival. Her page knows nothing about it. No cache is to blame.">${fr('10:12', ['f-yellow', ['sea view: 140 €', ['12 minutes old', S]]], ['f-grey', [['knows nothing', S]]], ['f-orange', ['sea view: 160 €', ['changed just now', S]]], 'even without any cache the page is wrong now', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: she presses Book. The form sends the price that she has seen. It only says what she has agreed to, and not what is to be paid.">${fr('10:20', ['f-blue', ['presses Book', ['has seen: 140 €', S]]], ['f-blue', ['action runs']], ['f-orange', ['sea view: 160 €']], 'expectedPrice: 140', 'd-mono d-dim', A('M204 98 H256'))}</g>
        <g class="step-frame" data-caption="Step 5: our server passes the booking on together with the expected price. The hotel system compares both in one single step and refuses: 409, the price is now 160.">${fr('10:20', ['f-grey', [['waits', S]]], ['f-blue', ['140 expected']], ['f-red', ['140 is not 160', ['refused: 409', S]]], 'compare and book in one step', 'd-bad', A('M456 86 H508') + A('M516 112 H464', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 6: Mia sees a clear message. Nothing has been booked. The form now contains the new price, and she decides again.">${fr('10:20', ['f-yellow', ['now 160 €.', 'Still book?']], ['f-grey', [['nothing booked', S]]], ['f-orange', ['sea view: 160 €']], 'no surprise on the invoice', 'd-good', A('M264 98 H212'))}</g>
        <g class="step-frame" data-caption="Step 7: she agrees. Now the expected price and the real price are the same, and the booking is made. The number on the invoice is the one she has seen.">${fr('10:21', ['f-green', ['booked: 160 €']], ['f-green', ['160 expected']], ['f-green', ['160 = 160', ['booked', S]]], 'seen = agreed = paid', 'd-good', A('M456 86 H508', '-good') + A('M516 112 H464', '-good'))}</g>`
    }],
    bigPicture: [
      '`getServerSideProps` was simple. It ran for each request, everything was fresh, and there was one place to look. It paid with time, because the page began only when the last answer was there.',
      { figure: 'where' },
      'In the App Router this function no longer exists. Each component can load its own data, and each piece of data can have its own age. Whoever only copies the lines gets the same page with new names. Whoever caches without thinking sells rooms at the price of yesterday.'
    ],
    stepsIntro: ['The website `stay.example` shows hotels. For the page of the Dune Hotel it asks a hotel system for texts (0.3 seconds), prices (0.4 seconds) and reviews (0.8 seconds). The code was tried out with Next.js 16.5.3 and an imitation of this hotel system with exactly these times.'],
    steps: [
      {
        title: 'write down how old each thing may be',
        body: [
          'Begin with a list and go through it with the people from the business. Ask: "What happens if a visitor sees the state of an hour ago?"',
          { table: { title: 'How old may it be?', head: ['Data', 'Allowed age', 'What happens if it is older?', 'Rule'], rows: [['Texts, photos', 'A day', 'Hardly anybody notices', '`cacheLife(\'days\')` and a tag'], ['Reviews', 'An hour', 'One review is missing', '`cacheLife(\'hours\')`'], ['"from 140 €" in the search', 'Some minutes', 'A click leads to another price', 'Short life, with the word "from"'], ['Price on the hotel page', 'Fresh when it is shown', 'Annoyance', 'No cache'], ['Price when booking', 'Not one second', 'Money and trust', 'The hotel system decides'], ['Name and bookings of Mia', 'Belongs to nobody else', 'Data leak', 'Never in a shared cache']], note: 'The old function treated all six rows as if they were the fifth one. That made it slow.' } }
        ]
      },
      {
        title: 'translate the old function',
        body: [
          'The function becomes an `async` component. What came in through `context` now has its own functions:',
          { table: { title: 'Old and new', head: ['Pages Router', 'App Router'], rows: [['`context.params`', '`await params`'], ['`context.query`', '`await searchParams`'], ['`context.req.cookies`', '`await cookies()`'], ['`return { notFound: true }`', '`notFound()`'], ['`return { redirect: … }`', '`redirect(\'/login\')`'], ['`res.setHeader(\'Cache-Control\', …)`', '`cacheLife(…)` for each piece of data']], note: '`params`, `searchParams` and `cookies()` are promises. It is easy to forget the `await`.' } },
          'With `cacheComponents: true`, Next.js prepares a static shell for each page. Whatever is neither cached nor known in advance needs a `<Suspense>` around it. If it is missing, Next.js complains during development.',
          { callout: { kind: 'version', paras: ['Cache Components are switched on in new projects from `create-next-app`, and in old ones by you. Without them the older model applies: `fetch(url, { next: { revalidate: 3600 } })`, `unstable_cache` and `export const revalidate`. There, `fetch` was cached **by default** in version 14 and no longer is since 15. This is how many teams suddenly showed old prices.'] } }
        ]
      },
      {
        title: 'find the waterfalls',
        body: [
          { figure: 'time' },
          'The visible waterfall consists of several `await` lines one below the other. If they do not need each other, start them together with `Promise.all`. The old function could have done this too.',
          'The hidden one lies between parent and child. If the page waits for the texts and then renders `<Rooms />`, which loads the prices itself, the prices start only after the texts. In our test, a hotel without prepared texts had its prices after 0.7 seconds instead of 0.4.',
          'The repair is one line: start the request in the page **before** the first `await`, and pass the promise to the child. The child waits for it inside its Suspense border.',
          'Equal `fetch` requests with GET run only once while one page is rendered. For a database there is `cache` from React: in our test two components made one query with it and two without it. This memory lasts for **one** page and is not a cache between visitors.'
        ]
      },
      {
        title: 'cache what may be old',
        body: [
          'Write `use cache` in the function that loads the texts, and next to it how long they live. The arguments become the key, so each hotel has its own entry.',
          { figure: 'life' },
          'The figure shows a trap. With the profile `minutes`, a copy is renewed after one minute, but only when somebody comes. If nobody comes for 50 minutes, the next visitor may see a text that is 50 minutes old. So for "no older than", look at `expire`.',
          'If the hotel changes its text, it should not have to wait a day. A tag helps. When the hotel system reports a change, a route calls `revalidateTag(\'hotel-dune\', \'max\')`. The next visitor still gets the old text, and it is renewed in the background. If an employee changes the text in **our** app, a Server Action calls `updateTag(\'hotel-dune\')`, and she sees her own change at once.',
          { callout: { kind: 'version', paras: ['The second argument of `revalidateTag` says how long the old copy may still be shown. The form with only one argument is deprecated since version 16. If something has to go at once, from a route: `revalidateTag(tag, { expire: 0 })`. `updateTag` works only in Server Actions.'] } }
        ]
      },
      {
        title: 'protect the price when booking',
        body: [
          { stepper: 'booking' },
          '"No cache" does not make the price safe. The page is fresh when it is drawn. After that it lies open in a tab.',
          'So send the price that Mia has **seen** along with the booking. The hotel system compares it with the real one and books in the same step. In two steps, the price could change in between.',
          { callout: { kind: 'warn', paras: ['Never use the number from the form for the invoice. Anybody can change a hidden field to 1 €. It serves only for comparing.'] } }
        ]
      },
      {
        title: 'stop the stampede',
        body: [
          'A travel magazine writes about the Dune Hotel, and 500 visitors come per second. At this moment the text is thrown away. The new one takes 0.3 seconds. Until then 150 more visitors have arrived, and all of them find nothing.',
          { figure: 'crowd' },
          'With `use cache`, Next.js does the most important thing itself: equal calls that are running at the same time are joined. In our test, 100 simultaneous requests led to **one** call to the hotel system. The other 99 waited for it. With the older `fetch` and `revalidate` in a dynamic page there were 100.',
          'Three limits remain. The memory belongs to one process, so five servers make five calls. In a serverless environment it often does not even last until the next request. And a release empties it, so everything is cold at once. For this there is `use cache: remote`, with a store that all servers share.',
          { callout: { kind: 'version', paras: ['Prepared pages show the old copy while they are renewed. But an entry that exists only in the working memory is dropped in production when `revalidate` has passed. In our test with 16.5.3 all visitors then waited 0.3 seconds for the one shared call. So prepare the most visited hotels with `generateStaticParams`.'] } },
          'If you have a cache of your own, for example in Redis, you have to build both yourself: one shared call per key, and jitter. If you fill 40 hotels in the same second and give all of them 60 seconds, all 40 expire together. With ten per cent more or less, they spread over twelve seconds.'
        ]
      },
      {
        title: 'move route by route, and compare',
        body: [
          'Both routers work in the same project. But the same address may not exist in both: then the build stops with an error. So the new page first gets another folder, `app/hotel-new/[id]`, and the proxy decides who sees it.',
          { figure: 'split' },
          'Before the first visitor sees it, let a script fetch both versions of the 50 most visited hotels and compare name, text and prices. Afterwards compare three numbers: time until the first text, time until the price, and calls per minute to the hotel system. In our test the first text came after a few hundredths of a second instead of 1.5 seconds, and the price after 0.4.',
          'Between the two routers each click loads a new document, and links do not prefetch across this border. So move the search and the hotel together, because people jump between them a lot.',
          'When everything is right, delete the old page, rename the folder, and remove the proxy.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The checklist for each page' },
      { ordered: ['List all data with their allowed age.', 'Start everything that is independent before the first `await`.', 'Texts: `use cache`, `cacheLife` and a tag.', 'Prices: no cache, inside `<Suspense>`.', 'Booking: compare and book in one step, in the system that owns the price.', 'Prepare the most visited pages, and test an empty cache under load.', 'Compare old and new, then delete the old one.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: where the rules live, what must never be shared, how the emergency is practised, and what the migration costs.',
    staffPoints: [
      { title: 'One place for all rules', body: [
        'If each component writes its own `fetch`, after a year nobody knows how old anything may be. So all access goes through one folder, `lib/`, with one function per kind of data. The rule stands directly in the function.',
        'I would forbid `fetch` to the hotel system everywhere else with a lint rule.'
      ] },
      { title: 'What belongs to one person is not shared', body: [
        'The key of a cache consists of the arguments. Next.js prevents the worst mistake: inside `use cache`, `cookies()` and `headers()` throw an error.',
        { callout: { kind: 'warn', paras: ['A price for regular guests is personal too. If the discount is an argument, there is one entry for each discount, and that is fine. If the argument is the user, you fill the memory with entries that are used once. Then do not cache at all.'] } }
      ] },
      { title: 'Practise with an empty cache', body: [
        'A cache hides how weak the system behind it is. Perhaps it survives only because 98 per cent of the requests never arrive there. Then a release empties the memory.',
        { callout: { kind: 'staff', paras: ['So I would run a load test **with a cold cache** before each season, and limit the calls to the hotel system. If the limit is reached, the page shows texts and "price on request" instead of an error.'] } }
      ] },
      { title: 'Which page first?', body: [
        'I take a page with much traffic and little risk, here the hotel page without the booking. We learn a lot from it, and an error does not cost a booking.',
        'I also write down in advance when we go back: for example, if the hotel system gets more than twice as many calls, or if bookings fall by two per cent. Then nobody has to argue about it at night.'
      ] }
    ],
    walks: [
      { label: 'pages/hotel/[id].jsx: before, everything waits', lang: 'jsx',
        code: `// pages/hotel/[id].jsx: before, one function for everything
export async function getServerSideProps({ params }) {
  const get = path => fetch(process.env.HOTEL_API + path).then(r => r.json());

  const hotel = await get(\`/hotels/\${params.id}\`);
  const rooms = await get(\`/hotels/\${params.id}/rooms\`);
  const reviews = await get(\`/hotels/\${params.id}/reviews\`);

  return { props: { hotel, rooms, reviews } };
}`,
        notes: [
          'Three `await` lines in a row: 0.3 + 0.4 + 0.8 = 1.5 seconds. None of them needs the result of another.',
          'Until `return`, the browser has not received a single letter.',
          'But nothing is ever old here. Do not lose this for the prices.'
        ] },
      { label: 'lib/hotel.js: after, one rule per function', lang: 'js',
        code: `// lib/hotel.js: one function per kind of data, each with its own rule
import { cacheLife, cacheTag } from 'next/cache';

async function get(path) {
  const res = await fetch(process.env.HOTEL_API + path);
  if (!res.ok) throw new Error(\`\${path} answered \${res.status}\`);
  return res.json();
}

export async function getHotel(id) {
  'use cache';
  cacheLife('days');
  cacheTag(\`hotel-\${id}\`);
  return get(\`/hotels/\${id}\`);
}

export async function getReviews(id) {
  'use cache';
  cacheLife('hours');
  return get(\`/hotels/\${id}/reviews\`);
}

// Never cached: a price must come from the hotel system.
export async function getRooms(id) {
  return get(\`/hotels/\${id}/rooms\`);
}`,
        notes: [
          '`id` is an argument, so it is part of the key. The texts of two hotels can never be mixed up.',
          '`cacheTag` puts the label on the entry. A route for messages from the hotel system calls `revalidateTag` with the same label. Check a secret there first, or anybody can empty your cache.',
          'The check of `res.ok` is important with a cache. Without it an error page would be remembered for a day.',
          '`getRooms` has no rule, and with Cache Components this means: fresh each time. The comment says that this is on purpose.'
        ] },
      { label: 'app/hotel-new/[id]/page.jsx: start early, show early', lang: 'jsx',
        code: `// app/hotel-new/[id]/page.jsx: texts at once, prices when they are ready
import { Suspense } from 'react';
import { getHotel, getReviews, getRooms } from '@/lib/hotel';
import { BookingForm } from './booking-form';

export function generateStaticParams() {
  return [{ id: 'dune' }];
}

export default async function HotelPage({ params }) {
  const { id } = await params;
  const rooms = getRooms(id);
  const hotel = await getHotel(id);

  return (
    <main>
      <h1>{hotel.name}</h1>
      <p>{hotel.text}</p>
      <Suspense fallback={<p>Loading prices …</p>}>
        <Rooms id={id} rooms={rooms} />
      </Suspense>
      <Suspense fallback={<p>Loading reviews …</p>}>
        <Reviews id={id} />
      </Suspense>
    </main>
  );
}

async function Rooms({ id, rooms }) {
  return (await rooms).map(room => (
    <BookingForm key={room.id} hotelId={id} room={room} />
  ));
}

async function Reviews({ id }) {
  const reviews = await getReviews(id);
  return <ul>{reviews.map(r => <li key={r.id}>{r.text}</li>)}</ul>;
}`,
        notes: [
          '`getRooms(id)` without `await` starts the request. Only `<Rooms>` waits for the result. This prevents the hidden waterfall.',
          '`generateStaticParams` names the hotels that are prepared during the build. Put the most visited ones here. All others are prepared at the first visit.',
          'Each `<Suspense>` is a decision about what the visitor may see earlier. The prices do not wait for the reviews.',
          'If the reviews fail, the rest of the page should stay. For that you need an error boundary as well.'
        ] },
      { label: 'app/hotel-new/[id]/actions.js: the hotel system decides', lang: 'js',
        code: `// app/hotel-new/[id]/actions.js: the page asks, the hotel system decides
'use server';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/session';

export async function book(previous, formData) {
  const user = await getUser();
  if (!user) return { message: 'Please log in first.' };

  const res = await fetch(\`\${process.env.HOTEL_API}/bookings\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: user.id,
      hotelId: formData.get('hotelId'),
      roomId: formData.get('roomId'),
      expectedPrice: Number(formData.get('seenPrice'))
    })
  });

  if (res.status === 409) {
    const { price } = await res.json();
    return { price, message: \`The price is now \${price} €. Do you still want to book?\` };
  }
  if (!res.ok) return { message: 'That did not work. Nothing was booked.' };

  const booking = await res.json();
  redirect(\`/booking/\${booking.id}\`);
}`,
        notes: [
          'The user comes from the session and never from the form.',
          '`expectedPrice` is what Mia has seen. The hotel system compares it and books in one transaction.',
          '`409` means conflict: the world has changed since. This is not an error but a question to Mia. The form uses `useActionState` and puts the new price into its hidden field.',
          'One thing is still missing here. If the answer gets lost on the way, a second click might book twice. A real booking also needs a key that makes repeating safe.'
        ] },
      { label: 'lib/shared-cache.js: if the cache is your own', lang: 'js',
        code: `// lib/shared-cache.js: one shared call per key, and a little jitter
const flights = new Map();

export function once(key, load) {
  if (!flights.has(key)) {
    flights.set(key, load().finally(() => flights.delete(key)));
  }
  return flights.get(key);
}

export async function cached(store, key, seconds, load) {
  const hit = await store.get(key);
  if (hit) return JSON.parse(hit);

  return once(key, async () => {
    const value = await load();
    const spread = 0.9 + Math.random() * 0.2;
    await store.set(key, JSON.stringify(value), Math.round(seconds * spread));
    return value;
  });
}`,
        notes: [
          'The map does not keep results. It keeps **running calls**. Whoever comes while one is running gets the same promise.',
          '`finally` removes the call even if it fails. Otherwise the error would stay for ever.',
          'In a test with 150 simultaneous calls, `load` ran once. The 60 seconds became values from 54 to 66.',
          'You need this only for your own cache. With `use cache`, Next.js joins the calls itself.'
        ] }
    ],
    demos: [
      {
        title: 'Five ways to load the same page',
        intro: 'The bars show when each request runs, drawn to scale. Change the way of loading, and then make the reviews slow.',
        markup: `<div class="demo-controls"><label>Way of loading <select class="lw-way"><option value="old">one after another (old page)</option><option value="all">Promise.all in the page</option><option value="nested">page waits, children load themselves</option><option value="early">started early, with Suspense</option><option value="cache">texts and reviews from the cache</option></select></label><label>Reviews take <select class="lw-slow"><option value="800">0.8 s</option><option value="3000">3 s</option></select></label></div>
          <div class="demo-stage lw-rows"></div><p class="demo-readout lw-read" aria-live="polite"></p>`,
        css: '.lw-row{display:grid;grid-template-columns:5.5em 1fr 8.5em;gap:10px;align-items:center;margin:6px 0}.lw-track{position:relative;height:22px;border-left:1px solid var(--line)}.lw-bar{position:absolute;top:0;height:22px;border-radius:4px;background:#60a5fa;min-width:4px}.lw-bar.is-price{background:#f87171}.lw-bar.is-text{background:#4ade80}:root[data-theme="light"] .lw-bar{background:#2563eb}:root[data-theme="light"] .lw-bar.is-text{background:#15803d}:root[data-theme="light"] .lw-bar.is-price{background:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), sec = t => (t / 1000).toFixed(1) + ' s';
          function draw() {
            const way = $('.lw-way').value, r = Number($('.lw-slow').value);
            const run = { old: [[0, 300], [300, 700], [700, 700 + r]], all: [[0, 300], [0, 400], [0, r]], nested: [[0, 300], [300, 700], [300, 300 + r]], early: [[0, 300], [0, 400], [0, r]], cache: [[0, 0], [0, 400], [0, 0]] }[way];
            const end = Math.max(...run.map(x => x[1])), whole = way === 'old' || way === 'all', seen = run.map(x => whole ? end : x[1]);
            G.put($('.lw-rows'), ...['texts', 'prices', 'reviews'].map((n, i) => { const b = G.el('div', { class: 'lw-bar ' + ['is-text', 'is-price', 'is-review'][i] }); b.style.left = run[i][0] / 40 + '%'; b.style.width = (run[i][1] - run[i][0]) / 40 + '%'; return G.el('div', { class: 'lw-row' }, G.el('span', {}, n), G.el('div', { class: 'lw-track' }, b), G.el('span', {}, 'visible: ' + sec(seen[i]))); }));
            const why = { old: 'The times add up.', all: 'The slowest one decides for everybody.', nested: 'The prices start only after the texts: a hidden waterfall.', early: 'No part waits for a request that it does not need.', cache: 'Only the prices are asked for. The slow reviews no longer matter.' }[way];
            G.put($('.lw-read'), 'First text after ' + sec(seen[0]) + ', price after ' + sec(seen[1]) + '. ' + why);
          }
          root.querySelectorAll('select').forEach(x => x.addEventListener('change', draw)); draw();
        },
        read: 'With reviews of 3 seconds, `Promise.all` in the page is almost as bad as the old page. Parallel loading alone is not enough: the page must also be allowed to show something earlier. For the cached case, the demo counts the time from memory as zero.'
      },
      {
        title: 'The moment when the copy is gone',
        intro: 'The text of the Dune Hotel has just been thrown away. The new one takes 0.3 seconds. The demo lets the visitors of one second arrive one by one and counts.',
        markup: `<div class="demo-controls"><label>Visitors per second <select class="st-rate"><option value="500">500</option><option value="50">50</option></select></label><label>Protection <select class="st-how"><option value="none">none: each visitor asks</option><option value="shared">one shared call per server</option><option value="stale">show the old copy, one call per server</option></select></label><label>Servers <select class="st-servers"><option value="1">1</option><option value="5">5</option></select></label></div>
          <div class="demo-stage"><div class="st-track"><div class="st-bar"></div></div><ul class="st-list"></ul></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-track{height:26px;border:1px solid var(--line);border-radius:6px;overflow:hidden}.st-bar{height:100%;background:#f87171;min-width:2px}.st-list{margin:10px 0 0;padding-left:1.2em}:root[data-theme="light"] .st-bar{background:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const rate = Number($('.st-rate').value), how = $('.st-how').value, n = Number($('.st-servers').value), gap = 1000 / rate;
            const servers = Array.from({ length: n }, () => ({ readyAt: Infinity, running: false })); let calls = 0, waiting = 0, longest = 0, old = 0;
            for (let i = 0; i < rate; i++) {
              const now = i * gap, s = servers[i % n];
              if (now >= s.readyAt) continue;
              if (how === 'none' || !s.running) { calls++; if (!s.running) { s.running = true; s.readyAt = now + 300; } }
              if (how === 'stale') { old++; continue; }
              waiting++; longest = Math.max(longest, how === 'none' ? 300 : s.readyAt - now);
            }
            $('.st-bar').style.width = calls / 1.5 + '%';
            G.put($('.st-list'), G.el('li', {}, 'Calls to the hotel system: ' + calls), G.el('li', {}, 'Visitors who had to wait: ' + waiting + (waiting ? ', up to ' + (longest / 1000).toFixed(1) + ' s' : '')), G.el('li', {}, 'Visitors who saw the old text: ' + old));
            G.put($('.st-read'), calls > 20 ? calls + ' calls for one and the same text. This is the stampede.' : how === 'none' ? calls + ' calls. With few visitors nobody notices the problem.' : calls + (calls === 1 ? ' call' : ' calls') + ' instead of ' + Math.round(rate * 0.3) + '. ' + (waiting ? 'But the visitors still wait.' : 'And nobody waits.'));
          }
          root.querySelectorAll('select').forEach(x => x.addEventListener('change', run)); run();
        },
        read: 'A full bar means 150 calls. More servers do not make the stampede bigger, but with protection they decide how many calls are left. The last kind of protection needs an old copy that may still be shown. For a text that is fine, for a price it is not.'
      }
    ],
    mistakes: [
      { wrong: 'The App Router is faster than `getServerSideProps`.', right: 'Not by itself. With the same three `await` lines the page takes the same 1.5 seconds.' },
      { wrong: 'Each component loads its own data, so everything runs in parallel.', right: 'A child starts only when its parent has finished waiting. Start requests before the first `await` and pass the promise on.' },
      { wrong: 'The price has no cache, so it is always right.', right: 'It is right when the page is drawn. After that it grows old in the open tab. Compare it again when booking.' },
      { wrong: '`revalidate` of one minute means: never older than one minute.', right: 'After one minute the next visitor starts the renewal and may still see the old copy. The real limit is `expire`.' },
      { wrong: 'Next.js caches `fetch` by itself.', right: 'That was version 14. Since 15 nothing is cached unless you say so. Write the rule next to the function.' },
      { wrong: 'With `use cache` a stampede is impossible.', right: 'Calls are joined within one process. Several servers, serverless functions and an empty cache after a release still need a plan.' },
      { wrong: 'The new page is live and quick, so the migration is done.', right: 'Compare contents, calls to the hotel system and bookings with the old page. Then delete the old one.' }
    ],
    say: [
      'I would not begin with the code but with a list: which data does the page need, and how old may each of them be? Texts may be a day old, reviews an hour. The price is fetched fresh, and at the moment of booking only the hotel system decides.',
      'Then getServerSideProps becomes async Server Components. I start independent requests before the first await, pass promises to the children, and put Suspense around the slow parts. The dangerous waterfall is the hidden one: a child starts to load only after its parent has finished waiting.',
      'For caching in Next.js 16 I use Cache Components. Functions with use cache get a cacheLife and a tag. A message from the hotel system calls revalidateTag with max, so the old text is shown while the new one is fetched. Our own editors get updateTag, so that they see their change at once.',
      'Against stampedes, Next.js joins equal calls within one process. For several servers I take a shared store, prepare popular pages, and test with a cold cache. I migrate route by route behind a proxy, compare content, speed and load, and delete the old page at the end.'
    ],
    follow: [
      ['When would you leave a page in the Pages Router?', 'If it is fast enough, rarely changes, and nobody works on it. A migration without a benefit is only a risk. But each page that stays costs something: two ways of doing layouts, and a full page load at each border.'],
      ['Why not simply cache the price for ten seconds?', 'That can be a good idea if the hotel system is weak. Then ten seconds is a decision of the business, and not a trick of the developers. It works only because the price is compared at booking anyway. With `use cache` such a short life is not put into the prepared shell, so the price still needs a Suspense border.'],
      ['How do you make a deployment safe if the memory is empty after it?', 'First, the most visited hotels are prepared during the build, so their texts are there from the start. Second, I replace the servers one after another and not all at once. Third, a shared store with `use cache: remote` can survive the release, as long as the code of the function has not changed.'],
      ['What is the difference between `revalidateTag` and `updateTag`?', '`updateTag` throws the entry away at once, and the next request waits for the new one. It works only in Server Actions and is meant for people who want to see their own change. `revalidateTag` with `max` marks the entry as old. Visitors still get it while the new one is being fetched. For messages from outside I take this one, because nobody has to wait.'],
      ['Does this also work with several servers?', 'Not without help. In the standard setting each process has its own memory and also its own knowledge about tags. If a message reaches only one server, the others go on showing the old text until its time is over. So you need a cache handler that shares entries and tags, for example through Redis.']
    ],
    quiz: [
      ['A page awaits `getHotel` (0.3 s), then renders `<Rooms>`, which awaits `getRooms` (0.4 s). Nothing is cached. When is the price there?', 'After 0.7 seconds. The child starts only when the parent is ready. Started before the first `await`, it would be 0.4.'],
      ['A cached text has `revalidate` of one hour and `expire` of one day. The last visit was five hours ago. What does the next visitor of the prepared page see?', 'The old text, at once. This visit starts the renewal, and later visitors see the new text.'],
      ['200 visitors come per second, and an answer takes 2 seconds. How big is the stampede without protection?', 'About 400 calls: 200 × 2. So a slow system gets the bigger stampede.'],
      ['Two components on the same page call the same `fetch` for the reviews. How many requests are there?', 'One. Equal GET requests are joined while a page is being rendered. For the database you need `cache` from React.'],
      ['Mia sends 1 € as `seenPrice` with the developer tools. What happens?', 'Nothing bad. The hotel system compares 1 with 160 and refuses. The number from the form is never charged.'],
      ['Somebody writes `(await cookies()).get(\'user\')` inside a function with `use cache`. What happens?', 'An error. Read the value outside and pass it as an argument. For personal data, first ask whether you should cache at all.'],
      ['After the migration, the hotel system suddenly gets three times as many calls. What do you check first?', 'Prefetching and the missing cache rules. A function without `use cache` runs for each request, and the servers may have separate memories.']
    ],
    takeaways: [
      'Begin with the allowed age of each piece of data, and not with moving code.',
      'A child starts to load only when its parent has finished waiting.',
      'Start independent requests before the first `await`, and show each part when it is ready.',
      'In Next.js 16 nothing is cached until you write `use cache`, and then it needs a `cacheLife`.',
      '`expire` is the real limit for the age, not `revalidate`.',
      'The price that counts is checked when booking, in one step, by the system that owns it.',
      'Size of a stampede: visitors per second times seconds for one answer.',
      'Move route by route, compare with numbers, and delete the old page at the end.'
    ],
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
      good: [
        'Give each piece of data an agreed age: texts with `use cache`, `cacheLife` and a tag, prices uncached inside `<Suspense>`. Start independent requests before the first `await`, because a child waits for its parent.',
        'The price is compared and booked in one step by the system that owns it. `use cache` joins equal calls per process. Several servers need a shared store, and popular pages should be prepared.'
      ],
      code: { lang: 'jsx', tags: ['nextjs', 'caching', 'migration'], src: "const rooms = getRooms(id);          // starts now, never cached\nconst hotel = await getHotel(id);    // 'use cache', cacheLife('days')\n\n<Suspense fallback={<p>Loading prices …</p>}>\n  <Rooms id={id} rooms={rooms} />\n</Suspense>" }
    }
  });
})();
