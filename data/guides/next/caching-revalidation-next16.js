(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the database, the entry in the cache, what the visitor sees, how often the database was read.
  const fr = (db, entry, sees, reads, note, k = 'd-dim') => `${[['database', db], ['cache on the server', entry], ['the visitor sees', sees], ['reads of cod', reads]].map(([t, v], i) => `${T(92 + i * 179, 22, t, 'd-dim d-small d-mid')}${B(12 + i * 179, 34, 160, 80, v[0], [v[1], 'd-bold'], [v[2], S])}`).join('')}${T(360, 150, note, k + ' d-mid')}`;

  registerGuide('caching-revalidation-next16', {
    schema: 2,
    id: 'caching-revalidation-next16', track: 'next', order: 7, level: 'Hard',
    title: 'Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate',
    concepts: ['nextjs', 'caching', 'revalidation', 'use cache', 'cache components', 'performance'],
    verified: '2026-12-25',
    goal: 'At a fish market, the price of cod is changed from £8 to £10. The seller sees £10, the first customer sees £8, the second one sees £10, and on another server it stays £8 until the evening. Nothing is broken: every one of these answers was ordered by a line of code. By the end of this guide you will be able to say what Next.js 16 keeps, where and for how long, make a page with a fast shell and a personal part, choose between the ways to throw an old answer away, and predict who sees which price.',
    question: ['Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate.'],
    ask: [
      'Which **caches** are there, and which of them is shared by all visitors?',
      'What do `\'use cache\'`, `cacheLife` and `cacheTag` do, and what is cached **without** them?',
      'The price has changed. `updateTag`, `revalidateTag` or `revalidatePath`, and **who sees what**?',
      'What must **never** go into a shared cache, and what changes with a second server?'
    ],
    plain: 'A page needs data that is slow to get. You keep the answer and use it again. How long is it still true? Who else may see it? And how do you get rid of it at the moment when it becomes wrong?',
    expects: [
      'That you can list the **four places** and say how long each one lives.',
      'That you know the rule of version 16: with Cache Components, nothing is cached **unless you say so**.',
      'That you explain "stale, then new" with the **first** and the second visitor.',
      'That personal data gets its own key, or no shared cache at all.',
      'That you ask how many **servers** there are, before you promise that a tag is enough.'
    ],
    words: [
      ['Cache', 'A place for answers that were expensive to get, so that they can be used again.'],
      ['Stale', 'Old, and perhaps no longer true.'],
      ['Revalidate', 'To get a new answer for something that is in the cache.'],
      ['Invalidate', 'To declare an answer as old before its time is over.'],
      ['`\'use cache\'`', 'A line at the start of an async function, component or file: keep the result.'],
      ['`cacheLife`', 'Says how long a result may be used. It has names such as `hours`, or your own numbers.'],
      ['`cacheTag`', 'A label on a result, so that it can be found and declared as old later.'],
      ['Prerender', 'To produce the HTML before anybody asks, usually during the build.'],
      ['Static shell', 'The part of a page that is the same for all, and is produced in advance.'],
      ['Hole', 'A part of the page that is filled in for each request. In the code it stands inside `Suspense`.'],
      ['Server Action', 'A function on the server that a form or a button on the page calls.'],
      ['Webhook', 'A call from another system to yours: "something has changed".'],
      ['Read your own writes', 'Whoever changes something sees the change at once.'],
      ['Instance', 'One running copy of your server. Many apps have several.']
    ],
    prereqs: [['rendering-modes', 'static, dynamic and streamed pages'], ['server-actions-route-handlers', 'Server Actions and Route Handlers'], ['http-caching-etag', 'fresh, stale and Cache-Control']],
    analogy: {
      title: 'the price board at the quay',
      paras: [
        'At Silver Quay, Morwenna does not run into the cold store for every question about the price. She writes the prices on a board. The board is right for most of the day, and it is much faster than walking. Under each price stands a small label, "cod" or "crab", so that one of them can be wiped without the others.',
        'When the price changes, there are two ways. She wipes the line, and the next customer has to wait until she has been in the cold store. Or she leaves the old price for the customer who is standing there, sends the apprentice, and the next one gets the new price. Both are fine, if you know which one you chose. And there is a second board at the other end of the quay. Nobody has told that one anything.'
      ]
    },
    figures: [
      {
        id: 'places', viewBox: '0 0 720 262', title: 'Four places that remember something',
        desc: 'Four rows. One render on the server: for one request, belongs to this visitor. The server cache with use cache: as long as cacheLife says, shared by all visitors. The static shell, HTML made in advance: until its data is revalidated or a new version is deployed, shared by all. The memory of the browser: visited and prefetched pages, for this visitor only.',
        caption: 'Two of the four are **shared by all visitors**. These are the ones in which a mistake shows one person\'s data to another.',
        svg: `${T(14, 24, 'place', 'd-bold d-small')}${T(300, 24, 'how long', 'd-bold d-small')}${T(570, 24, 'for whom', 'd-bold d-small')}
          ${[['one render on the server', 'this request', 'this visitor', 'f-blue'], ["server cache, 'use cache'", 'what cacheLife says', 'ALL visitors', 'f-orange'], ['static shell: HTML in advance', 'until its data is renewed', 'ALL visitors', 'f-orange'], ['memory of the browser', 'some minutes, or until told', 'this visitor', 'f-blue']].map(([a, b, c, k], i) => `${B(12, 38 + i * 54, 266, 42, k, [a, 'd-bold d-small'])}${T(300, 64 + i * 54, b, R)}${T(570, 64 + i * 54, c, k === 'f-orange' ? 'd-warn d-bold d-small' : R)}`).join('')}`
      },
      {
        id: 'time', viewBox: '0 0 720 210', title: 'The profile "hours", on a line',
        desc: 'A time line. From 0 to 1 hour: everybody gets the stored answer. From 1 hour to 1 day: the next visitor still gets the old answer and causes a new one. After 1 day without a visit: the next visitor waits for a new answer. In the browser, the answer may be used for 5 minutes without asking the server.',
        caption: 'Nothing happens by itself when the hour is over. A new answer is fetched only when **somebody asks**.',
        svg: `${B(12, 50, 200, 60, 'f-green', ['use it', 'd-bold d-small'], ['no question asked', S])}${B(216, 50, 300, 60, 'f-yellow', ['give the old one, fetch a new one', 'd-bold d-small'], ['the visitor after that gets it', S])}${B(520, 50, 188, 60, 'f-red', ['the visitor waits', 'd-bold d-small'], ['too old to show', S])}
          ${T(12, 136, '0', 'd-dim d-small')}${T(214, 136, '1 hour: revalidate', 'd-dim d-small d-mid')}${T(518, 136, '1 day: expire', 'd-dim d-small d-mid')}${T(360, 30, 'age of the answer on the server', 'd-dim d-small d-mid')}
          ${B(12, 156, 66, 34, 'f-blue', ['5 min', R])}${T(92, 178, 'stale: the browser may use it without asking the server', R)}`
      },
      {
        id: 'who', viewBox: '0 0 720 272', title: 'The price changes. Who sees what?',
        desc: 'Measured on a running app. Nobody told the cache: first visitor old price, second visitor old price. revalidateTag with max: first visitor old, second new, both fast. revalidateTag with expire 0: first visitor new after 181 milliseconds, second new. updateTag in a Server Action: first visitor new after 177 milliseconds, second new.',
        caption: 'The database in the test needs 150 ms. Somebody has to pay them: the first visitor, or **nobody**, at the price of one old answer.',
        svg: `${T(330, 22, 'first visitor', 'd-bold d-small d-mid')}${T(560, 22, 'second visitor', 'd-bold d-small d-mid')}
          ${[['nobody told the cache', ['old', '11 ms', 'f-red'], ['old', '12 ms', 'f-red']], ["revalidateTag(tag, 'max')", ['old', '20 ms', 'f-yellow'], ['new', '11 ms', 'f-green']], ['revalidateTag, expire: 0', ['new', '181 ms', 'f-orange'], ['new', '8 ms', 'f-green']], ['updateTag(tag)', ['new', '177 ms', 'f-orange'], ['new', 'fast', 'f-green']]].map(([n, a, b], i) => `${T(14, 66 + i * 58, n, M)}${B(245, 38 + i * 58, 170, 46, a[2], [`${a[0]}, ${a[1]}`, 'd-bold d-small'])}${B(475, 38 + i * 58, 170, 46, b[2], [`${b[0]}, ${b[1]}`, 'd-bold d-small'])}${A(`M415 ${61 + i * 58} H471`)}`).join('')}`
      },
      {
        id: 'shell', viewBox: '0 0 720 230', title: 'One page, two kinds of content',
        desc: 'The page fish. The prices of cod and crab come from the server cache and are part of the static shell. The basket depends on a cookie and stands in Suspense. It is a hole that is filled for each request. The build marks the page as partial prerender.',
        caption: 'The prices are in the HTML before anybody asks. Only the **basket** waits for the request, and it holds up nothing else.',
        svg: `${B(12, 14, 420, 202, 'f-none', ['', R])}${T(30, 40, '/fish', 'd-mono d-small')}${B(30, 54, 384, 44, 'f-green', ['cod £8, crab £12', 'd-bold d-small'])}${B(30, 108, 384, 40, 'f-green', ['heading, menu, footer', R])}${B(30, 158, 384, 44, 'f-orange', ['basket: 3', 'd-bold d-small'])}
          ${A('M470 76 H436')}${T(480, 72, 'server cache, one hour', R)}${T(480, 90, 'made during the build', S)}${A('M470 180 H436')}${T(480, 176, 'reads a cookie', R)}${T(480, 194, 'for each request, in Suspense', S)}`
      },
      {
        id: 'two', viewBox: '0 0 720 228', title: 'The same app on two servers',
        desc: 'A webhook reaches server A and invalidates the tag there. Server A reads the database and shows 30. Server B heard nothing and shows 8, also half a second later. Both read the same database.',
        caption: 'Without a shared cache handler, each server has **its own memory**. The visitor\'s price depends on which one answers.',
        svg: `${B(12, 84, 130, 56, 'f-blue', ['webhook', 'd-bold d-small'], ['price is 30', S])}${A('M142 100 C170 80 176 60 206 56')}
          ${B(210, 26, 210, 60, 'f-green', ['server A', 'd-bold d-small'], ['tag declared old', S])}${B(210, 142, 210, 60, 'f-grey', ['server B', 'd-bold d-small'], ['heard nothing', S])}
          ${A('M420 56 H476', '-good')}${B(480, 26, 100, 60, 'f-green', ['30', 'd-bold'])}${A('M420 172 H476', '-bad')}${B(480, 142, 100, 60, 'f-red', ['8', 'd-bold'])}${T(594, 60, 'right', 'd-good d-small')}${T(594, 176, 'up to a day old', 'd-bad d-small')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 166', title: 'The price of cod through one morning',
      desc: 'Seven frames with the database, the cache entry, what a visitor sees and the number of reads. 1: the build reads 8 once. 2: three visits, no further read. 3: the database changes to 10, visitors still see 8. 4: a webhook calls revalidateTag with max, the entry is marked. 5: the first visitor sees 8 and causes a second read. 6: the second visitor sees 10. 7: Morwenna changes the price to 20 in the admin page, updateTag, and she sees 20 after a short wait.',
      svg: `<g class="step-frame" data-caption="Step 1: the build renders the page in advance. For that it needs the price, reads the database once, and stores the answer under the function and its argument, cod.">${fr(['f-grey', '£8', 'the truth'], ['f-green', '£8', 'just stored'], ['f-none', '', 'nobody yet'], ['f-grey', '1', 'during the build'], 'made in advance')}</g>
        <g class="step-frame" data-caption="Step 2: visitors come. The page answers from the shell in about 12 milliseconds. In the test, the number of reads stayed at 1 however often the page was opened.">${fr(['f-grey', '£8', 'the truth'], ['f-green', '£8', 'fresh'], ['f-green', '£8', '12 ms'], ['f-grey', '1', 'no further read'], 'fast, and right')}</g>
        <g class="step-frame" data-caption="Step 3: another program writes a new price into the database. Next.js cannot know that. Everybody sees the old price until somebody tells the cache, or until the hour of the profile is over.">${fr(['f-orange', '£10', 'changed'], ['f-red', '£8', 'does not know'], ['f-red', '£8', 'wrong'], ['f-grey', '1', 'no reason to read'], 'the cache has not been told', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the program calls the webhook, and the webhook calls revalidateTag with the tag fish-cod and the profile max. Nothing is read now. The entry only gets a mark: old, renew it when somebody asks.">${fr(['f-orange', '£10', 'changed'], ['f-yellow', '£8', 'marked as old'], ['f-none', '', 'nobody asks yet'], ['f-grey', '1', 'still'], 'a mark, not a read')}</g>
        <g class="step-frame" data-caption="Step 5: the first visitor asks. The profile max says that an old answer may be shown while a new one is fetched. So this visitor gets 8 pounds, quickly, and causes the second read in the background.">${fr(['f-orange', '£10', 'changed'], ['f-yellow', '£8', 'being renewed'], ['f-yellow', '£8', 'fast, but old'], ['f-orange', '2', 'in the background'], 'the first one gets the old answer')}</g>
        <g class="step-frame" data-caption="Step 6: the second visitor gets 10 pounds. For a price list this small delay is usually fine. For somebody who has just changed the price, it looks like a bug.">${fr(['f-grey', '£10', 'the truth'], ['f-green', '£10', 'fresh'], ['f-green', '£10', '11 ms'], ['f-grey', '2', 'no further read'], 'the second one gets the new answer', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Morwenna sets 20 pounds in the admin page. The Server Action calls updateTag. The entry is gone at once, and the page she lands on waits for the database: 177 milliseconds, and the right price.">${fr(['f-orange', '£20', 'saved by Morwenna'], ['f-green', '£20', 'read again at once'], ['f-green', '£20', '177 ms'], ['f-orange', '3', 'she waited for it'], 'read your own writes', 'd-good')}</g>`
    }],
    bigPicture: [
      'Every cache question has three parts: **how long** may an answer be used, **who** may use it, and **who says** when it has become wrong? If you can answer these three for a piece of data, the code writes itself. If you cannot, no directive will help you.',
      { figure: 'places' },
      'Next.js used to answer the first question for you, and many teams were surprised by old data. Version 16 with Cache Components turns this around. Data is fetched again for each request, unless you write `\'use cache\'`. So the interesting part of the code is now visible: you can search for the directive and read, function by function, what is kept, for how long, and under which label.'
    ],
    stepsIntro: ['Silver Quay Fish Market sells online at `fishmarket.example`. Morwenna sets the prices, and Piet looks after the site. For this guide, a small version of it was built and started with Next.js 16.5.3 and React 19.3.1 on Node 24.24.0, with a stand-in database that needs 150 ms and counts how often it is read. All prices, times and counts come from requests to this running app. **No browser was used**, so what is said about the memory of the browser comes from the documentation.'],
    steps: [
      {
        title: 'say what is cached, and how it is found again',
        body: [
          'Switch on `cacheComponents` in the configuration. Then write a function for each kind of data and put `\'use cache\'` in its first line. The result is stored under the function and its arguments: `getFish(\'cod\')` and `getFish(\'crab\')` are two entries.',
          'That is why arguments are the most important design decision here. Everything the result depends on must come in as an argument. In the test, reading a cookie inside a cached function stopped the build with a clear message: "`cookies()` can\'t be read inside `"use cache"`". Arguments and results must be plain data. An instance of a class does not work.',
          { callout: { kind: 'version', paras: ['In version 14, `fetch` was cached by default. In version 15, it was not any more. In version 16, `cacheComponents` is a setting. The app here printed a note on starting: Cache Components and Partial Prefetching "will be enabled everywhere in the next major release". In an older project you will still see `fetch(url, { next: { revalidate, tags } })` and `unstable_cache`. Say which version you mean.'] } }
        ]
      },
      {
        title: 'say how long',
        body: [
          { figure: 'time' },
          '`cacheLife` has three numbers. `stale`: how long may the browser use the answer without asking the server? `revalidate`: from what age on should a visit cause a new answer? `expire`: from what age on is the old answer not shown at all? The names `seconds`, `minutes`, `hours`, `days`, `weeks` and `max` are ready-made sets of three.',
          'The middle zone is often misunderstood. If an entry is older than `revalidate`, the next visitor still gets the **old** answer. Only the one after gets the new one. In the test with 2 seconds, the visit after 2.3 seconds showed the old tide, and the next visit the new one.',
          'Without `cacheLife`, the profile `default` applies: 15 minutes, and never too old to be shown. Write the profile in every cached function, so that nobody has to look that up.'
        ]
      },
      {
        title: 'separate the shell from the personal part',
        body: [
          { figure: 'shell' },
          'The prices are the same for everybody, the basket is not. So the prices come from a cached function, and the basket stands inside `Suspense` and reads its cookie there. During the build, Next.js produced the page with a hole. The visitor gets the prices at once, and the basket follows in the same response.',
          'If you forget the `Suspense`, the build stops and says so: "Next.js encountered uncached or runtime data during prerendering". This is a helpful error. It asks you to decide: may this be cached, or does it need a placeholder?',
          'A very short life also makes a hole. Entries with `expire` under five minutes, such as the profile `seconds`, are not put into the shell. They are still used again on the server for their short time.'
        ]
      },
      {
        title: 'say when it is wrong',
        body: [
          { stepper: 'life' },
          'Time alone is seldom enough. Whoever changes the data should say so. For that, the cached function carries tags, `cacheTag(\'fish\', \'fish-cod\')`, one for the kind and one for the single item. Three functions use them.',
          { figure: 'who' },
          '`updateTag(tag)` can be called only in a Server Action. The entry is gone, and the next request waits for a new answer. It is made for the person who has just saved something. `revalidateTag(tag, \'max\')` also works in a Route Handler. It allows the old answer once more and renews it in the background. `revalidateTag(tag, { expire: 0 })` is for a webhook when an old answer would do harm, for example a recalled product.',
          'Nothing is read when you call them. In the test, the counter moved only when somebody opened the page.'
        ]
      },
      {
        title: 'choose between a tag and a path',
        body: [
          '`revalidatePath(\'/fish\')` renews a page, not a piece of data. It is handy if exactly one page shows something. But the price of cod is on the list, on its own page, in the search and in the recipe of the week. With a tag, you do not have to know these places.',
          { table: { title: 'Which function, when', head: ['Situation', 'Function', 'Who waits'], rows: [
            ['somebody saves in your app and looks at it', '`updateTag(tag)`', 'the next visitor'],
            ['another system reports a change', '`revalidateTag(tag, \'max\')`', 'nobody, one visitor sees the old value'],
            ['the old value would do harm', '`revalidateTag(tag, { expire: 0 })`', 'the next visitor'],
            ['one page, no tags', '`revalidatePath(path)`', 'the next visitor'],
            ['a live value outside the cache changed', '`refresh()` in the action', 'the one who acted']
          ], note: '`revalidateTag(tag)` with one argument is the old form. It is deprecated and behaves like `expire: 0`.' } },
          'Put the names of the tags into one small file with functions such as `fishTag(id)`. A typing error in a tag is not an error for the program. The price just stays old.'
        ]
      },
      {
        title: 'keep personal data apart',
        body: [
          'You may cache data that belongs to one person, if the person is part of the **key**. Read the session outside, and pass the id in: `getOrders(userId)`. In the test, Ada and Ben got their own entries.',
          'It goes wrong when the id is missing in the arguments, for example because a helper inside reads a global variable. Then the first visitor fills the entry, and all others get it. So test with two accounts, one directly after the other.',
          'Often it is better not to cache such data in the shared cache at all. Every person has their own entry, so it is hardly ever used twice, and it takes up memory. Leave it in a hole of the page. For the same question several times **within one request**, use `cache` from React: it forgets everything after the request.'
        ]
      },
      {
        title: 'count your servers',
        body: [
          { figure: 'two' },
          'By default, entries live in the memory of one running server. In the test, two copies of the app ran side by side. A webhook told A that the price of cod had changed. A showed 30, and B went on showing 8, also later. Which price a customer saw depended on chance.',
          'After a restart, the shell of `/fish` was still right, because it is stored on the disk of that server. But the entry for the page of a single crab was gone and had to be read again. On platforms that start a new instance for each request, entries made while running are hardly ever used twice.',
          'So with more than one instance you need a common place: a cache handler that you configure under `cacheHandlers`, for example with Redis, or what your platform offers. `\'use cache: remote\'` stores an entry there on purpose. It costs a trip over the network for each look, so use it only for answers that are clearly slower to get.'
        ]
      }
    ],
    stepsAfter: ['Piet\'s rule for the team fits on a card: the first line says `\'use cache\'`, the second says how long, the third says under which label. If one of the three is missing, the review asks for it.'],
    staffIntro: 'A staff-level answer adds four points: what an old answer costs, how to test it, what happens under load, and what else sits in front of your server.',
    staffPoints: [
      { title: 'Begin with the price of a wrong answer', body: [
        'Ask for each kind of data: what happens if somebody sees a value that is ten minutes old? For the description of a fish, nothing. For the price, somebody is annoyed. For "in stock", an order fails. For a permission, it is a security problem.',
        'Write the answer next to the profile. And whatever the page shows, check the truth again at the moment when it counts: the price and the stock when the order is placed, the permission when the data is read.'
      ] },
      { title: 'Test the change, not the page', body: [
        'A test that opens a page and sees a price proves nothing about caching. The useful test changes the price, opens the page twice, and says what the first and the second visit must show. It needs a production build, because development behaves differently.',
        { callout: { kind: 'staff', paras: ['Count the reads of the database in such a test, as was done for this guide. It finds both kinds of mistakes: a number that does not move after a change means old data, and a number that moves with every visit means that the cache does nothing.'] } }
      ] },
      { title: 'Think of the moment after the wipe', body: [
        'If one tag sits on everything, one call makes everything old. The next visitors then ask the database for all pages at the same time. With `max`, they at least do not wait. So use narrow tags for single changes, and keep the wide tag for real emergencies.',
        'The same applies after a deployment: part of the stored answers does not fit the new code any more. Plan for more load in the first minutes.'
      ] },
      { title: 'There are caches outside of Next.js', body: [
        'A CDN in front of your server, the browser itself and the cache of your data provider follow other rules. `updateTag` does not reach all of them by itself. Find out what your platform connects, and draw it once for the team.',
        'In the test, the page with the basket was sent with `private, no-cache, no-store`. So nobody in between keeps it. Look at this header first when somebody reports an old price: it tells you whether the old answer can come from outside at all.'
      ] }
    ],
    walks: [
      { label: 'the data, the page and what the build said', lang: 'jsx',
        code: `// next.config.mjs
export default { cacheComponents: true, partialPrefetching: true };

// lib/fish.js
import { cacheLife, cacheTag } from 'next/cache';

export async function getFish(id) {
  'use cache';
  cacheLife('hours');                               // revalidate 1 hour, expire 1 day
  cacheTag('fish', \`fish-\${id}\`);
  return db.read(id);
}

// app/fish/page.js
export default async function Page() {
  const [cod, crab] = await Promise.all([getFish('cod'), getFish('crab')]);
  return <main>
    <p>Cod £{cod.price}</p>
    <p>Crab £{crab.price}</p>
    <Suspense fallback={<b>Basket: ...</b>}><Basket /></Suspense>
  </main>;
}

async function Basket() {
  const n = (await cookies()).get('basket')?.value ?? '0';
  return <b>Basket: {n}</b>;
}

// next build
// Route (app)       Revalidate  Expire
// ├ ○ /admin                1h      1d       static
// ├ ◐ /fish                 1h      1d       static HTML with a part that is filled in for each request
// ├ ƒ /hook                                  on demand
// reads of the database after the build: cod 1, crab 1    after 4 visits: cod 1, crab 1`,
        notes: [
          'The table of the build is the quickest check. If a page that should be static carries an ƒ, something in it reads the request.',
          'The metadata of a page may call `getFish` as well. The page of a single fish needed one read for the title and the content together.'
        ] },
      { label: 'the price changes: the log of the test', lang: 'js',
        code: `// app/hook/route.js: called by the program that manages the stock
export async function POST(request) {
  if (request.headers.get('x-hook-key') !== process.env.HOOK_KEY) return new Response(null, { status: 401 });
  const { id } = await request.json();
  revalidateTag(fishTag(id), 'max');
  return Response.json({ ok: true });
}

//                                    visit 1             visit 2            reads of cod
// before                             8     66 ms         8    12 ms         1
// database says 9, nobody told       8     11 ms         8    12 ms         1
// 10, revalidateTag(tag, 'max')      8     20 ms        10    11 ms         2     visit 2 was half a second later
// 11, revalidateTag(tag, {expire:0}) 11   181 ms        11     8 ms         3
// 12, revalidatePath('/fish')        12   182 ms        12    23 ms         4
//     /fish/cod after that: 12`,
        notes: [
          'The check of the key was not part of the test. Without it, anybody could make your whole cache old, again and again.',
          'If two visitors come at the same moment after `max`, both can get the old price. "The first visitor" means everybody who comes before the new answer is ready.'
        ] },
      { label: 'the admin page: read your own writes', lang: 'jsx',
        code: `// app/admin/page.js
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

async function save(form) {
  'use server';
  await requireSeller();                            // an action is a public address: check who is calling
  const id = form.get('id');
  await setPrice(id, Number(form.get('price')));
  updateTag(fishTag(id));                           // after the write, before the redirect
  redirect('/fish');
}

export default function Admin() {
  return <form action={save}>
    <label>Fish <input name="id" /></label>
    <label>Price <input name="price" inputMode="decimal" /></label>
    <button>Save</button>
  </form>;
}

// the form was sent without JavaScript, then the page of the redirect was opened
// updateTag:                   303 to /fish     20    177 ms      the new price
// revalidateTag(tag, 'max'):   303 to /fish     20      8 ms      the old price, although 21 was saved`,
        notes: [
          'With `max`, the seller lands on the page and sees the old price. The usual reaction is to save again. That is why `updateTag` exists.',
          'First write, then invalidate. In the other order, a visitor in between fills the cache with the old value, and it stays there for an hour.'
        ] },
      { label: 'personal data, two mistakes, two servers', lang: 'jsx',
        code: `// the id comes in from outside and is part of the key
async function getOrders(userId) {
  'use cache';
  cacheLife('minutes');
  cacheTag(\`orders-\${userId}\`);
  return db.orders(userId);
}

async function Orders() {                           // stands inside <Suspense>
  const userId = await requireUser();
  return <OrderList orders={await getOrders(userId)} />;
}
// ada: read 1     ben: read 1 of his own     ada again: no read

// a cookie inside a cached function
//   Error: Route "/bad": \`cookies()\` can't be read inside \`"use cache"\`.
//   Read it outside the cached function and pass what you need as an argument.

// fetch without 'use cache' and without Suspense
//   Error: Route "/bad": Next.js encountered uncached or runtime data during prerendering.

// two copies of the app, both started from the same build
//   before                         A: 8     B: 8
//   webhook to A, price is 30      A: 30    B: 8
//   half a second later            A: 30    B: 8`,
        notes: [
          'Both errors came during the build and not at three in the morning. That is the real progress compared with older versions.',
          'For the two servers, there was no error at all. Only the question "how many instances do we have?" finds this one.'
        ] }
    ],
    demos: [
      {
        title: 'Run the fish market',
        intro: 'A model of one cache entry with the profile "hours". Change the price, tell the cache or do not, and let visitors come. The rules are those of the documentation and of the test.',
        markup: `<div class="demo-controls"><button type="button" class="fm-price">Price +£1</button><button type="button" class="fm-max">revalidateTag(tag, 'max')</button><button type="button" class="fm-upd">updateTag(tag)</button><button type="button" class="fm-hour">70 minutes pass</button><button type="button" class="fm-day">2 days pass</button><button type="button" class="fm-visit">A visitor comes</button></div>
          <div class="demo-stage"><p>Database: <strong class="fm-db"></strong>. Cache: <strong class="fm-cache"></strong></p><p>Reads of the database: <strong class="fm-reads"></strong></p></div><ol class="fm-log"></ol><p class="demo-readout fm-read" aria-live="polite"></p>`,
        css: '.fm-log{font-size:.9rem;padding-left:1.6em;min-height:5em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let db = 8, entry = { price: 8, age: 0, mark: '' }, reads = 1, log = [];
          const age = m => m < 60 ? `${m} minutes` : m < 1440 ? `${Math.round(m / 60 * 10) / 10} hours` : `${Math.round(m / 1440 * 10) / 10} days`;
          const state = () => !entry ? 'empty' : `£${entry.price}, ${age(entry.age)} old` + (entry.mark ? ', marked as old' : entry.age >= 1440 ? ', too old to show' : entry.age >= 60 ? ', due for renewal' : '');
          function show(text) {
            G.put($('.fm-db'), '£' + db); G.put($('.fm-cache'), state()); G.put($('.fm-reads'), String(reads));
            G.put($('.fm-log'), log.slice(-5).map(l => G.el('li', {}, l))); G.put($('.fm-read'), text);
          }
          const fresh = () => { reads++; entry = { price: db, age: 0, mark: '' }; };
          $('.fm-price').addEventListener('click', () => { db++; show('The database knows the new price. The cache does not.'); });
          $('.fm-max').addEventListener('click', () => { if (entry) entry.mark = 'max'; show('The entry has a mark. Nothing was read.'); });
          $('.fm-upd').addEventListener('click', () => { entry = null; show('The entry is gone. The next visitor will wait for the database.'); });
          for (const [s, m] of [['.fm-hour', 70], ['.fm-day', 2880]]) $(s).addEventListener('click', () => { if (entry) entry.age += m; show('Time alone reads nothing.'); });
          $('.fm-visit').addEventListener('click', () => {
            if (!entry || entry.age >= 1440) { fresh(); log.push(`waited, saw £${entry.price}`); return show('This visitor had to wait, and got the right price.'); }
            const seen = entry.price, renew = entry.mark || entry.age >= 60;
            if (renew) fresh();
            log.push(`fast, saw £${seen}`);
            show(seen === db ? 'Fast, and the right price.' : renew ? `Fast, but the old price. The next visitor will see £${db}.` : 'Fast, but the old price, and nobody has told the cache.');
          });
          show('The build has read the price once.');
        },
        read: 'Raise the price and let two visitors come. Then do it again with each of the two functions in between. Count who sees the old price.'
      },
      {
        title: 'Which function do you call?',
        intro: 'Describe the change, and compare the answer with your own.',
        markup: `<div class="demo-controls"><label>Where does the change arrive? <select class="wf-where"><option value="action">in a Server Action of this app</option><option value="route">in a Route Handler, from another system</option><option value="none">nowhere, the data just changes</option></select></label><label>An old value for one more visitor is <select class="wf-old"><option value="ok">fine</option><option value="bad">not acceptable</option></select></label><label>The value is <select class="wf-kind"><option value="cached">in a cached function</option><option value="live">read live, not cached</option></select></label><label>Servers <select class="wf-n"><option value="1">one</option><option value="2">several</option></select></label></div>
          <p>Call: <strong class="wf-out"></strong></p><p class="demo-readout wf-read" aria-live="polite"></p>`,
        css: '.demo-stage .wf-out{font-family:ui-monospace,Menlo,Consolas,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => $(s).value;
          function run() {
            const where = v('.wf-where'), bad = v('.wf-old') === 'bad';
            let [call, why] = v('.wf-kind') === 'live' ? where === 'action' ? ['refresh()', 'Nothing is cached, so there is nothing to throw away. The page only has to render again.'] : ['nothing', 'The next request reads the live value anyway.']
              : where === 'none' ? [`cacheLife('${bad ? 'seconds' : 'minutes'}')`, bad ? 'Nobody tells you about the change, so only a short life helps. Ask whether this value should be cached at all.' : 'Nobody tells you about the change, so its age has to decide.']
              : where === 'action' ? bad ? ['updateTag(tag)', 'The person who saved sees the change at once. The next request waits for it.'] : ["revalidateTag(tag, 'max')", 'Allowed in an action, too. But if the same person looks at the page now, they may see the old value.']
              : bad ? ['revalidateTag(tag, { expire: 0 })', 'updateTag is not available in a Route Handler. With expire: 0, no old value is shown.'] : ["revalidateTag(tag, 'max')", 'One visitor may still get the old value, and nobody waits.'];
            if (v('.wf-n') === '2' && /Tag|cacheLife/.test(call)) why += /Tag/.test(call) ? ' With several servers, this reaches only the one that was called, unless they share a cache handler.' : ' With several servers, each one has its own copy with its own age.';
            G.put($('.wf-out'), call); G.put($('.wf-read'), why);
          }
          for (const s of ['.wf-where', '.wf-old', '.wf-kind', '.wf-n']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Change only the first field and see which functions are possible. updateTag exists only in Server Actions.'
      }
    ],
    mistakes: [
      { wrong: 'After `revalidateTag(tag, \'max\')`, the next visitor sees the new value.', right: 'The next one still sees the old value and causes the renewal. The one after sees the new value.' },
      { wrong: 'When the hour is over, Next.js fetches the new price.', right: 'Nothing happens until somebody asks. And that visitor may still get the old price.' },
      { wrong: 'I read the cookie in the cached function, then it is personal.', right: 'That is an error. Read it outside and pass the id as an argument, so that it is part of the key.' },
      { wrong: '`updateTag` in the webhook.', right: 'It works only in Server Actions. In a Route Handler, use `revalidateTag`.' },
      { wrong: 'It works on my machine, so the invalidation is right.', right: 'You have one server. With two, only the one that was called knows about it.' },
      { wrong: 'First invalidate, then save.', right: 'A visitor in between stores the old value again. Save first.' },
      { wrong: 'One tag for everything is simple.', right: 'One changed price then makes every page old at the same moment. Use one tag for the kind and one for the item.' }
    ],
    say: [
      'I would name four places. Within one render, the same call is made once. The server cache keeps results of functions with use cache. The static shell is HTML that was made in advance. And the browser remembers pages for a while. The second and the third are shared by all visitors, so nothing personal may get in there by accident.',
      'With Cache Components in version 16, nothing is cached unless I write it. In the function I say use cache, how long with cacheLife, and a label with cacheTag. What depends on the request, such as a basket, stands in Suspense. So the page has a fast shell with a hole.',
      'When a price changes, I look at who made the change. In a Server Action I call updateTag, so the seller sees the new price at once, after a short wait. From a webhook I call revalidateTag with max. Then one visitor still gets the old price, quickly, and the next one gets the new price.',
      'And I ask how many servers there are. By default, each one has its own memory. I tried it with two copies: the one that got the webhook was right, and the other one kept the old price. Then we need a shared cache handler. And the order itself always checks the price in the database.'
    ],
    follow: [
      ['Would you cache the number of pieces in stock?', 'For the page, with a short life or live in a hole, because an old number leads to disappointment. More important is the order: there I read the real number in the same transaction that takes the pieces. So the page may be a little wrong, and the shop never sells what it does not have.'],
      ['How is this different from TanStack Query?', 'They sit on different sides. `use cache` saves work on the server and is shared by everybody. TanStack Query keeps copies in one browser and renews them while the page is open. For data that changes under the eyes of the visitor, I use both: the first value comes with the HTML, and the client keeps it up to date.'],
      ['What do you do if an update shows old data only in production?', 'I look at the response headers first, to see whether it comes from a CDN. Then I ask each server directly. If they disagree, it is the missing shared cache. If they agree and are wrong, I check whether the tag in the function and in the call is really the same text.'],
      ['When would you use `revalidatePath`?', 'When one page belongs to one thing and there are no tags yet, for example a page from a content system. Or in an old project as a first step. I would not use it for something that is shown in many places, because sooner or later somebody forgets a path.'],
      ['Is a cache the right answer to a slow query?', 'Not as the first one. A cache hides the query from most visitors, and the first one after each renewal still waits. If the query needs three seconds, I look at the index first. When it is as fast as it can be and still asked a thousand times for the same answer, I cache it.']
    ],
    quiz: [
      ['What is part of the key of a cached function?', 'The function itself, including its code, and its arguments.'],
      ['An entry with `hours` is 70 minutes old. What does the next visitor get?', 'The old answer. The visit causes a new one for the visitors after.'],
      ['A seller saves a price in a Server Action and is sent to the list. Which function?', '`updateTag`. With `max`, the seller would see the old price.'],
      ['Why does a page with a cookie need `Suspense` around that part?', 'So that the rest can be made in advance. The part with the cookie is filled in for each request.'],
      ['`revalidateTag` was called. How many reads of the database does that cause?', 'None. The read comes with the next visit.'],
      ['A webhook reaches one of two servers. What does the other one show?', 'The old value, until its own time is over, unless both share a cache handler.'],
      ['Where do you check the price for the last time?', 'On the server, when the order is placed, in the database and not in the cache.']
    ],
    takeaways: [
      'For each piece of data: how long, for whom, and who says when it is wrong?',
      'With Cache Components, nothing is cached without `\'use cache\'`.',
      'Everything the result depends on must be an argument.',
      '`max` shows one more old answer and lets nobody wait; `updateTag` lets one visitor wait and shows no old answer.',
      '`updateTag` is for Server Actions, `revalidateTag` also for Route Handlers.',
      'Personal parts stand in a hole of the page, or have the person in the key.',
      'Each server has its own memory unless you give them a common one.',
      'Save first, invalidate afterwards, and check the truth again when it counts.'
    ],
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
      ['Next.js: Caching', 'https://nextjs.org/docs/app/getting-started/caching']
    ],
    portal: {
      good: [
        'With Cache Components nothing is cached unless you write `\'use cache\'`; add `cacheLife` (how long) and `cacheTag` (label). Personal or request data stays outside, in `Suspense`, or its id is an argument.',
        '`updateTag` in a Server Action: next request waits, sees new. `revalidateTag(tag, \'max\')`: first visitor old, second new. Default memory is per server: several instances need a shared cache handler.'
      ],
      code: { lang: 'js', tags: ['nextjs', 'caching', 'revalidation', 'use cache'], src: "export async function getFish(id) {\n  'use cache';\n  cacheLife('hours');              // how long\n  cacheTag('fish', `fish-${id}`);  // which label\n  return db.read(id);\n}\n// Server Action: await setPrice(id, price); updateTag(`fish-${id}`);\n// Webhook:       revalidateTag(`fish-${id}`, 'max');" }
    }
  });
})();
