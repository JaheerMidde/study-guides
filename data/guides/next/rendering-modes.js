(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s = 'd-text d-small', bold = 'd-bold d-small';
  // One stepper frame: the market office on top, the five pages below it.
  const PAGES = ['/history', 'Old Thornley', 'Ash Goat', '/stall', '/stall/stock'];
  const fr = (time, office, cells, note, k = 'd-dim') => `${T(12, 26, time, 'd-bold')}${B(230, 8, 260, 34, office ? 'f-green' : 'f-red', 'market office: ' + (office ? 'answers' : 'down'))}
    ${PAGES.map((p, i) => T(76 + i * 142, 72, p, bold + ' d-mid')).join('')}
    ${cells.map(([c, a, b], i) => B(9 + i * 142, 82, 134, 62, c, [a, s], [b, S])).join('')}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('rendering-modes', {
    schema: 2,
    id: 'rendering-modes', track: 'next', order: 2, level: 'Medium',
    title: 'CSR, SSR, SSG and ISR: which and when?',
    concepts: ['nextjs', 'rendering', 'ssr', 'ssg', 'isr', 'performance', 'seo'],
    verified: '2026-12-25',
    goal: 'A cheese market has a history page, a page for each cheese with today\'s price, and a private page for each stallholder. You know the four names already. The next interview questions are harder: how do you prove which one you got, and what does each page do when the source of the prices fails? By the end of this guide you will be able to read the mode from two visits, predict every page during a failure, and choose with two questions.',
    question: ['CSR, SSR, SSG and ISR: which and when?'],
    ask: [
      '**When and where** is the HTML made in CSR, SSR, SSG and ISR, and how do you **prove** it for a running site?',
      'What does each page show while the **data source is down**?',
      'In ISR, who starts a rebuild, and what does a **signal** do on **several servers**?',
      'Which would you choose for a public text, a price and a private page, and what is the name in the **App Router** today?'
    ],
    plain: 'Some pages are written before anybody asks, some only when somebody stands there. How do you see from outside which is which, and what happens on a bad day?',
    expects: [
      'That you prove the mode from **evidence**: a time in the page and the response headers.',
      'That you know which pages survive when the **data source fails**, and which do not.',
      'That you know an ISR page is rebuilt by a **visit**, and that a failed rebuild is **not repeated at once**.',
      'That you never let a **shared cache** keep a page made for one person.',
      'That you choose by **who sees it** and **how old it may be**, for each part of a page.'
    ],
    words: [
      ['CSR', 'Client-side rendering. The browser fetches the data and makes this content.'],
      ['SSR', 'Server-side rendering. The server makes the HTML for each request.'],
      ['SSG', 'Static site generation. The HTML is made once, during the build.'],
      ['ISR', 'Incremental static regeneration. A stored page that is made again while the site runs.'],
      ['Build', 'The command `next build`, which prepares the site before a release.'],
      ['Prerender', 'Make HTML before a visitor asks for it.'],
      ['Response header', 'A line of information that the server sends before the page itself.'],
      ['`Cache-Control`', 'The header that says who may keep a copy, and for how long.'],
      ['`s-maxage`', 'A part of `Cache-Control`: the seconds for which a **shared** cache may use its copy.'],
      ['Shared cache', 'A store between the server and many visitors, such as a CDN. It gives one copy to all of them.'],
      ['Stale', 'Older than its limit. A stale copy may still be sent.'],
      ['Tag', 'A label on stored data, so that code can say "this one is out of date".'],
      ['Dynamic segment', 'A folder such as `[slug]`: one page file for many addresses.'],
      ['Cache Components', 'The present caching model of Next.js. You mark what may be stored, and one page can mix stored and live parts.']
    ],
    prereqs: [
      ['design-csr-ssr-ssg-isr', 'the four ways step by step, with times in the browser'],
      ['nextjs-from-zero', 'folders, pages, and what a build does'],
      ['hydration-mismatch-production', 'what React does with HTML from the server']
    ],
    analogy: {
      title: 'the boards of the market',
      paras: [
        'At the gate hangs a painted board with the history of the market. It was painted once. Each cheese has a chalk board with its price. A helper wipes and rewrites it, but only when a customer has looked at it and it is older than a minute. That customer still reads the old price. The rent of a stallholder is on no board at all: the clerk looks it up while you wait, and says it quietly.',
        'Now the market office closes for an hour. The painted board is still there. The chalk boards keep the last price. But a cheese that **never had a board** has nothing to show, and the clerk has nothing to say. What a page does on a bad day follows from **when it was written**.'
      ]
    },
    figures: [
      {
        id: 'first', viewBox: '0 0 720 262', title: 'The first answer of four pages',
        desc: 'Four panels show what is in the first HTML response. History, SSG: heading and text, made at the build. Old Thornley, ISR: name and price 2.40 pounds, made at the build or at the last rebuild. Stall, SSR: Hello Merryn, rent 45 pounds, made for this visit. Stock, CSR: only the heading Your stock and the word Counting. The number of wheels comes later, from a request by the browser.',
        caption: 'Look at the **first answer**, not at the finished screen. Only in the last panel is the content missing.',
        svg: `${[['/history', 'SSG', 'f-green', ['Cheese on this', 'square since 1871'], 'made: at the build'], ['/cheeses/…', 'ISR', 'f-green', ['Old Thornley', '£2.40 for 100 g'], 'made: last rebuild'], ['/stall', 'SSR', 'f-orange', ['Hello, Merryn', 'Rent: £45'], 'made: for this visit'], ['/stall/stock', 'CSR', 'f-grey', ['Your stock', 'Counting…'], 'frame: at the build']].map(([p, m, c, t, w], i) => { const x = 12 + i * 176; return `${T(x + 84, 24, m, 'd-title d-mid')}${T(x + 84, 48, p, 'd-mono d-mid')}${B(x, 60, 168, 110, c, t[0], t[1])}${T(x + 84, 196, w, S + ' d-mid')}`; }).join('')}${T(624, 224, '18 wheels: fetched', 'd-warn d-small d-mid')}${T(624, 242, 'later by the browser', 'd-warn d-small d-mid')}`
      },
      {
        id: 'servers', viewBox: '0 0 720 250', title: 'A signal reaches one server',
        desc: 'The office sends the signal that the price of Old Thornley has changed. It arrives at server A only. Server A makes a new page with 2.60 pounds. Server B has its own copy with 2.40 pounds and heard nothing. It keeps the old page until its own limit has passed and somebody visits.',
        caption: 'By default each server has **its own** stored pages. Which price you see depends on which server answers.',
        svg: `${B(12, 92, 140, 66, 'f-blue', ['market office', 'd-bold'], ['new price: £2.60', S])}${A('M152 112 L262 70', '-good')}${T(196, 62, 'signal', 'd-good d-mid')}${B(270, 24, 200, 86, 'f-green', ['server A', 'd-bold'], '£2.60', ['made again', S])}${B(270, 146, 200, 86, 'f-red', ['server B', 'd-bold'], '£2.40', ['heard nothing', S])}${A('M470 67 H560', '-good')}${A('M470 189 H560', '-bad')}${B(568, 42, 140, 50, 'f-grey', 'visitor 1: £2.60')}${B(568, 164, 140, 50, 'f-grey', 'visitor 2: £2.40')}${T(638, 236, 'at the same moment', S + ' d-mid')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 214', title: 'Questions to the office on one market day',
        desc: 'A bar chart, drawn to scale, for 6,000 visits to one cheese page in ten hours. SSR asks the office 6,000 times. ISR with a limit of 60 seconds asks at most 600 times. ISR with a limit of one hour plus a signal at two price changes asks at most 12 times.',
        caption: 'With SSR the number follows the **visitors**. With ISR it follows the **clock**, and with a signal almost only the **changes**.',
        svg: `${[['SSR', 'at each visit', 6000, 'f-red', '6,000'], ['ISR, 60 s', 'at most once a minute', 600, 'f-yellow', '600 at most'], ['ISR, 1 h + signal', '10 hours + 2 changes', 12, 'f-green', '12 at most']].map(([a, b, n, c, t], i) => { const y = 14 + i * 62, w = Math.max(2, n / 6000 * 420); return `${T(12, y + 18, a, 'd-bold')}${T(12, y + 36, b, S)}<rect class="${c}" x="190" y="${y}" width="${w}" height="40" rx="3"/>${T(200 + w, y + 25, t)}`; }).join('')}${L('M190 6 V200')}`
      },
      {
        id: 'mix', viewBox: '0 0 720 268', title: 'One page with a stored part and a live part',
        desc: 'Left, the older model: the browser gets a stored page with the price 2.40 pounds. Then the script in the browser asks for the wheels and fills in 12 wheels left. Two requests. Right, with Cache Components: one request. The stored part with the price and the text Counting wheels arrives at once, and the server sends 12 wheels left in the same answer when it has asked the office.',
        caption: 'Both show the price at once. Left, the **browser** asks a second time. Right, the **server** finishes the same answer.',
        svg: `${T(176, 24, 'stored page + browser', 'd-title d-mid')}${T(544, 24, 'Cache Components', 'd-title d-mid')}${L('M360 10 V258')}
          ${B(16, 42, 320, 62, 'f-green', '£2.40 for 100 g', ['request 1: the stored page', S])}${A('M176 104 V122')}${B(16, 130, 320, 48, 'f-grey', ['the script loads and starts', s])}${A('M176 178 V196')}${B(16, 204, 320, 50, 'f-cyan', '12 wheels left', ['request 2: the browser asks', S])}
          ${B(384, 42, 320, 62, 'f-green', '£2.40, "Counting wheels…"', ['first piece: stored', S])}${A('M544 104 V122')}${B(384, 130, 320, 48, 'f-grey', ['the server asks the office', s])}${A('M544 178 V196')}${B(384, 204, 320, 50, 'f-orange', '12 wheels left', ['last piece of the same answer', S])}`
      },
      {
        id: 'decide', viewBox: '0 0 720 266', title: 'Two questions decide',
        desc: 'A table with two columns, the same for everybody and for one person only, and three rows for how old the content may be. Until the next release: public is SSG, like the history page; personal is never stored for others, only the frame is stored. Some minutes or until a signal: public is ISR, like the cheese pages; personal is SSR. Right now: public is SSR or a live part, like the wheels left; personal is SSR, or CSR behind a login, like the stock.',
        caption: 'Ask it for each **part** of a page. In the right column nothing may lie in a shared cache.',
        svg: `${T(330, 24, 'same for everybody', 'd-bold d-mid')}${T(588, 24, 'for one person only', 'd-bold d-mid')}${[['until the next', 'release', ['f-green', 'SSG', '/history'], ['f-grey', 'store only the frame', 'heading, menu']], ['some minutes, or', 'until a signal', ['f-green', 'ISR', 'the price of a cheese'], ['f-orange', 'SSR', 'the rent on /stall']], ['right now', '', ['f-orange', 'SSR, or a live part', 'wheels left'], ['f-orange', 'SSR, or CSR', '/stall/stock']]].map(([a, b, p, q], i) => { const y = 38 + i * 74; return `${T(12, y + 28, a, 'd-bold')}${T(12, y + 46, b, 'd-bold')}${B(206, y, 248, 64, p[0], p[1], [p[2], S])}${B(464, y, 244, 64, q[0], q[1], [q[2], S])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'failure', viewBox: '0 0 720 190', title: 'The office is down: five pages, one hour',
      desc: 'Seven frames. On top the market office, below it five pages: history, Old Thornley, Ash Goat, stall and stock. After the build only Ash Goat has no stored page. The office fails. History answers as before. Old Thornley sends its old page while the rebuild fails, and waits 30 seconds before the next attempt. Ash Goat and the stall answer with status 500. The stock page sends its frame, and the browser shows a message. When the office is back, one more visitor gets the old price, and the next one the new price.',
      svg: `<g class="step-frame" data-caption="Step 1: 09:00, the release. The build has asked the office for the listed cheeses. History, Old Thornley and the frame of the stock page are stored. Ash Goat was not listed, and nobody has visited it yet.">${fr('09:00', true, [['f-green', 'stored', 'made 09:00'], ['f-green', '£2.40 stored', 'made 09:00'], ['f-grey', 'no page yet', 'not listed'], ['f-orange', 'made per visit', 'nothing stored'], ['f-green', 'frame stored', 'no number in it']], 'the limit for the cheese pages is 60 seconds')}</g>
        <g class="step-frame" data-caption="Step 2: 10:00, the price rises to 2.60 pounds, and shortly after that the office stops answering. No page has changed, because nobody has visited.">${fr('10:00', false, [['f-green', 'stored', 'made 09:00'], ['f-green', '£2.40 stored', 'made 09:00'], ['f-grey', 'no page yet', 'not listed'], ['f-orange', 'made per visit', 'nothing stored'], ['f-green', 'frame stored', 'no number in it']], 'the site looks healthy from outside', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: somebody opens the history page. It is a stored page and needs no office. Status 200, x-nextjs-cache: HIT.">${fr('10:01', false, [['f-green', '200, HIT', 'nothing to ask'], ['f-green', '£2.40 stored', 'made 09:00'], ['f-grey', 'no page yet', 'not listed'], ['f-orange', 'made per visit', 'nothing stored'], ['f-green', 'frame stored', 'no number in it']], 'SSG does not notice the failure', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: a visitor opens Old Thornley. The page is older than 60 seconds, so it is sent as STALE and a rebuild starts behind it. The rebuild fails. The old page stays, and Next.js waits 30 seconds before a visit may start another attempt.">${fr('10:02', false, [['f-green', '200, HIT', 'nothing to ask'], ['f-yellow', '200, STALE', 'old price £2.40'], ['f-grey', 'no page yet', 'not listed'], ['f-orange', 'made per visit', 'nothing stored'], ['f-green', 'frame stored', 'no number in it']], 'old, but no error: next attempt after 30 seconds', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: Ash Goat has no stored page, and Merryn's page is never stored. Both must be made now, and both answer with status 500.">${fr('10:03', false, [['f-green', '200, HIT', 'nothing to ask'], ['f-yellow', '200, STALE', 'old price £2.40'], ['f-red', '500', 'no copy to send'], ['f-red', '500', 'no copy to send'], ['f-green', 'frame stored', 'no number in it']], 'what must be made now, fails now', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the stock page answers with 200, because its frame is stored. Then the browser asks for the number and gets an error. What Merryn sees now is your own error message, if you wrote one.">${fr('10:04', false, [['f-green', '200, HIT', 'nothing to ask'], ['f-yellow', '200, STALE', 'old price £2.40'], ['f-red', '500', 'no copy to send'], ['f-red', '500', 'no copy to send'], ['f-yellow', '200, then alert', 'your own message']], 'a monitor that reads only the status sees 200 here', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: 10:20, the office is back. The next visitor of Old Thornley still gets 2.40 pounds and starts the rebuild. The one after that sees 2.60 pounds. Ash Goat is made at its first visit and then stored.">${fr('10:20', true, [['f-green', '200, HIT', 'made 09:00'], ['f-green', '£2.60 stored', 'after one old answer'], ['f-green', '£2.80 stored', 'made at a visit'], ['f-green', '200', 'made per visit'], ['f-green', '18 wheels', 'the browser asked']], 'nobody had to release anything', 'd-good')}</g>`
    }],
    bigPicture: [
      'The four names describe one thing: at which moment the HTML is made, and by which machine. The guide "CSR, SSR, SSG and ISR: what each one is and when to pick it" explains them slowly. Here we look at the evidence.',
      { figure: 'first' },
      'A page can only show what was known **when it was made**, and it can only fail **while it is being made**. A page made long ago is old but steady. A page made now is fresh but depends on everything it asks.'
    ],
    stepsIntro: ['The Thornley Cheese Market has 180 cheeses. Its site was built twice with **Next.js 16.5.3** and React 19.3.1. Steps 1 to 6 use the older caching model, because the four names fit it exactly. Step 7 shows the present model. The prices come from the market office, a small program that needs 0.3 seconds for each answer and can be switched off. All results come from the production build on one computer.'],
    steps: [
      {
        title: 'build one app with all four',
        body: [
          'Each page prints the time at which it was made. After `next build`, the route table already gives a first answer:',
          { table: { title: 'What the build said about our pages', head: ['Page', 'Mark', 'Meaning', 'Classic name'], rows: [['`/history`', '`○`', 'Prerendered, no data', 'SSG'], ['`/cheeses/old-thornley`', '`●`', 'Prerendered from the list in `generateStaticParams`', 'ISR, because the file has `revalidate = 60`'], ['`/stall`', '`ƒ`', 'Made on the server for each request', 'SSR'], ['`/stall/stock`', '`○`', 'Prerendered **frame**', 'CSR for the number inside']], note: 'The build marks a page as `○` or `●` no matter whether it will be renewed later. The word ISR does not appear. For routes without a dynamic segment, a column "Revalidate" shows the limit.' } },
          'Two things surprise people. The page that we call CSR is marked as static. That is right: Next.js renders client components to HTML too, so the heading and "Counting…" are in the first answer. Only what an effect fetches is missing.',
          'And no page has a line that says "I am SSR". `/stall` reads a cookie, and a cookie exists only when somebody asks. The next guide in this track, "Rendering in the App Router", shows which lines have this effect.'
        ]
      },
      {
        title: 'prove the mode with two visits and the headers',
        body: [
          'A running site can differ from its build table, for example because of a CDN in front of it. So visit the page **twice**, compare the time in the page, and read two headers.',
          { table: { title: 'Reading the evidence', head: ['Time in the page', '`x-nextjs-cache`', '`Cache-Control`', 'So it is'], rows: [['Same both times', '`HIT`', '`s-maxage=31536000`', 'SSG: a year, until the next release'], ['Same, and later a new one', '`HIT`, `STALE`, `MISS`', '`s-maxage=60, stale-while-revalidate=…`', 'ISR'], ['Different at each visit', 'missing', '`private, no-cache, no-store, …`', 'SSR'], ['Content not in the HTML', '`HIT`', '`s-maxage=31536000`', 'CSR inside a stored frame']] } },
          '`HIT`: the stored page was sent. `STALE`: it was sent although it was too old, and a new one is being made. `MISS`: there was no stored page, so this visitor waited. The first visit to Ash Goat was a `MISS` and took 345 ms, the second a `HIT` and took 1 ms.',
          'Do this with `next build` and `next start`, never with `next dev`. In development, pages are rendered at each request, so every page looks like SSR.'
        ]
      },
      {
        title: 'know exactly how ISR renews a page',
        body: [
          '**A visit starts the rebuild.** The price rose to £2.60, and nobody came for a minute. Then twenty visitors came at the same moment. All twenty got the old £2.40 at once, and the office was asked **one** time. A second later everybody saw £2.60. After a day without visits, the first visitor sees a price that is a day old.',
          '**A page that was not built** is made at its first visit and then stored, like Ash Goat. A 404 is stored too: `/cheeses/nope` was a `MISS` first and then a `HIT` with status 404. So "not found" can be out of date too.',
          '**A signal** is better than a short limit. The office calls an address of ours when a price changes. There are two strengths:',
          { table: { title: 'What the next visitor gets after a signal', head: ['Call', 'Next visitor', 'If the office is down'], rows: [['`revalidateTag(tag, \'max\')`', 'Old page at once, the new one is made behind it', 'Old page stays, status 200'], ['`revalidateTag(tag, { expire: 0 })`', 'Waits 0.3 s and gets the new page', 'Status 500'], ['`revalidatePath(path)`', 'Waits 0.3 s and gets the new page', 'Status 500']] } },
          'The two hard signals give the old page up, and with it your safety net. For prices on a board, `\'max\'` is the calm choice.',
          { figure: 'servers' },
          '**Several servers** do not know of each other. We started the same build twice and sent the signal to one of them. That one had £2.60, the other still sent £2.40. You need a shared store (a cache handler in the configuration), or a platform that brings one. A CDN in front is one more copy, which the signal does not reach either.'
        ]
      },
      {
        title: 'switch the data source off',
        body: [
          'First the **build**. With the office down, `next build` stopped with `Export encountered an error on /cheeses/[slug]/page`. No release happens, and the running site stays as it is.',
          { stepper: 'failure' },
          'The documentation says that after a failed rebuild Next.js tries again at the next request. In our test it waited: the header changed to `s-maxage=30`, and visits in the next 30 seconds were plain `HIT`s. The source code keeps this pause between 3 and 30 seconds. So after a repair, give the site half a minute.',
          { callout: { kind: 'warn', paras: ['A rebuild counts as failed only if your code **throws**. `fetch` does not throw for a status of 500. In a page without a check of `res.ok`, the error answer of the office was treated as a cheese, and the page with the price "NaN" replaced the good one with status 200.'] } }
        ]
      },
      {
        title: 'keep personal data out of every shared copy',
        body: [
          'Merryn pays £45 rent and Ansel pays £60. Because `/stall` reads a cookie, Next.js sent it with `private, no-cache, no-store`. A small shared cache in front of the app stored nothing, and each of the two got the right page.',
          'Then a colleague wants the page faster and sets `public, s-maxage=60` for it in `next.config.mjs`. Next.js obeys. In the test Merryn came first, and the cache then greeted Ansel with "hello merryn". The server never heard of the second visit.',
          'A cache of your own can do the same. In the test, a cached function that took the user from outside, instead of as a parameter, gave Ansel the data of Merryn, because the key was the same for both.',
          'So make personal pages per request, and whatever is stored must have the person in its key, or no person in it.'
        ]
      },
      {
        title: 'count the cost, and be honest about search engines',
        body: [
          'Old Thornley gets 6,000 visits on a market day of ten hours. With SSR that is 6,000 renders and 6,000 questions to the office.',
          { figure: 'cost' },
          'We also measured the work of the server. 3,000 visits to the stored cheese page cost about **0.2 ms** of processor time each, and 3,000 visits to the small `/stall` page about **2.2 ms** each. That is a good reason not to use SSR for something that is the same for everybody. It is no reason to store a personal page.',
          'And search engines? Google runs JavaScript, in a queue after crawling, so "Google cannot see CSR pages" is wrong. But its documentation still recommends server rendering or prerendering, because it is faster, and because **not all bots can run JavaScript**. So search can rule out CSR for a public page, but it does not choose between the other three: all have the content in the first answer.'
        ]
      },
      {
        title: 'choose for each part, and know today\'s names',
        body: [
          { figure: 'decide' },
          'For the market: history SSG. Cheese pages ISR, with a signal and a limit of one hour as a net. `/stall` SSR. The stock CSR, because Merryn keeps that screen open all day and nobody searches for it.',
          'Now the cheese page should also show how many wheels are left, right now. Do not make the whole page SSR for one number. **Mix** instead.',
          { figure: 'mix' },
          'In the older model, a small client component asks for the number. With **Cache Components**, the default in new projects, the server does it in one answer: what is marked with `\'use cache\'` is stored, and the live part inside `<Suspense>` is made per visit. The build marks such a page with `◐`. In our test the price arrived after about 5 ms and the wheels after about 315 ms.',
          { table: { title: 'The same ideas under three sets of names', head: ['Idea', 'Pages Router', 'App Router, older model', 'App Router with Cache Components'], rows: [['SSG', '`getStaticProps`', 'Nothing to write', 'Nothing, or `\'use cache\'` for data'], ['ISR', '`getStaticProps` with `revalidate`', '`export const revalidate = 60`', '`\'use cache\'` with `cacheLife` and `cacheTag`'], ['SSR', '`getServerSideProps`', 'Reading `cookies()`, or data without a cache', 'The same, inside `<Suspense>`']], note: 'Interviewers still use the names of the Pages Router.' } },
          { callout: { kind: 'version', paras: ['A `◐` page is sent with `no-store` and without `x-nextjs-cache`, so the time in the page is your evidence. In 16.5.3, after `revalidatePath` or `{ expire: 0 }`, the next visitors waited and got the new page, in all 120 visits of our test. After `\'max\'`, the first one still got the old page.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order for an interview' },
      { ordered: ['Who may see this part: everybody or one person?', 'How old may it be, and who knows when it changes?', 'Name the mode, and when the HTML is made.', 'Say what the visitor sees while the source is down.', 'Say how you will prove it: two visits and the headers.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: failure as a design question, the signal as a contract, two caches in a row, and defaults for the team.',
    staffPoints: [
      { title: 'Choose the behaviour on a bad day first', body: [
        'I would ask the market: "If the office is down on Saturday, should a visitor see the price of an hour ago, or an error?" For a board, the old price is right. For the amount at the till, an error is right. This often decides between ISR and SSR.',
        { callout: { kind: 'staff', paras: ['Stored pages hide failures: the site shows old prices with status 200. So watch the **age** of the pages, with a check that raises an alarm when a price is older than two hours.'] } }
      ] },
      { title: 'Treat the signal as a contract', body: [
        'A signal can get lost: a restart, a broken network. So the limit of one hour stays as a net under it.',
        'Its address also needs a secret. Otherwise a stranger can make you rebuild pages all day.'
      ] },
      { title: 'Two caches in a row add up', body: [
        'Next.js says `s-maxage=60`, and a CDN that obeys it stores the page for 60 seconds as well. If it takes a copy that is already 59 seconds old, the visitor can see a price of nearly two minutes ago.',
        'So decide who owns the freshness, and let the signal clear the CDN as well.'
      ] },
      { title: 'Agree on defaults, not on taste', body: [
        'I would write three lines for the team. Public pages are stored. Personal pages are never stored. Every exception has a reason in the pull request.',
        'And if the cheese pages change from `●` to `ƒ` in the build table, somebody should have meant it.'
      ] }
    ],
    walks: [
      { label: 'ISR: the cheese page, its questions and the signal', lang: 'jsx',
        code: `// lib/desk.js: every question to the market office goes through here
export async function ask(path, options) {
  const res = await fetch(process.env.DESK_URL + path, options);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(\`the market office answered \${res.status}\`);
  return res.json();
}

export const clock = () => new Date().toISOString().slice(11, 19);

// app/cheeses/[slug]/page.js: ISR, one stored page per cheese
import { notFound } from 'next/navigation';
import { ask, clock } from '@/lib/desk';

export const revalidate = 60;

export function generateStaticParams() {
  return [{ slug: 'old-thornley' }, { slug: 'blue-fell' }];
}

export default async function Cheese({ params }) {
  const { slug } = await params;
  const cheese = await ask(\`/cheeses/\${slug}\`, { next: { tags: [\`cheese-\${slug}\`] } });
  if (!cheese) notFound();
  return (
    <main>
      <h1>{cheese.name}</h1>
      <p>Today: £{(cheese.pence / 100).toFixed(2)} for 100 g</p>
      <p>Page made at {clock()}</p>
    </main>
  );
}

// app/api/changed/route.js: the office calls this after a price change
import { revalidateTag } from 'next/cache';

export async function POST(request) {
  if (request.headers.get('x-secret') !== process.env.CHANGED_SECRET) {
    return new Response('no', { status: 401 });
  }
  const { slug } = await request.json();
  revalidateTag(\`cheese-\${slug}\`, 'max');        // the old page once more, then the new one
  return Response.json({ ok: true });
}`,
        notes: [
          'Three files. `ask` returns `null` for an unknown cheese and **throws** for every other bad answer, so a failed rebuild keeps the old page.',
          '`generateStaticParams` names the cheeses that the build makes in advance. All others are made at their first visit.',
          'The tag `cheese-old-thornley` connects the page with the signal. Without the secret the answer is 401.',
          'Without the `revalidate` line the page would be SSG.'
        ] },
      { label: 'SSR and CSR: the private pages', lang: 'jsx',
        code: `// app/stall/page.js: SSR, made for one person at each visit
import { cookies } from 'next/headers';
import { ask, clock } from '@/lib/desk';

export default async function Stall() {
  const id = (await cookies()).get('stall')?.value;
  const stall = id && await ask(\`/stalls/\${id}\`);
  if (!stall) return <p>Please sign in.</p>;
  return (
    <main>
      <h1>Hello, {stall.name}</h1>
      <p>Rent for Saturday: £{stall.rent}</p>
      <p>Page made at {clock()}</p>
    </main>
  );
}

// app/stall/stock/page.js: CSR, the browser fetches the content
'use client';
import { useEffect, useState } from 'react';

export default function Stock() {
  const [stock, setStock] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('/api/stock')
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(setStock, () => setFailed(true));
  }, []);
  if (failed) return <p role="alert">The stock could not be loaded.</p>;
  return <main><h1>Your stock</h1><p>{stock ? \`\${stock.wheels} wheels\` : 'Counting…'}</p></main>;
}

// app/api/stock/route.js: the browser asks here, with the cookie
import { cookies } from 'next/headers';
import { ask } from '@/lib/desk';

export async function GET() {
  const id = (await cookies()).get('stall')?.value;
  const stall = id && await ask(\`/stalls/\${id}\`);
  if (!stall) return Response.json({}, { status: 401 });
  return Response.json({ wheels: stall.stock });
}`,
        notes: [
          'The cookie here is a short name, which is enough for a test. A real page must check a signed session.',
          '`/stall/stock` starts with `null` and shows "Counting…". This is what the build stores. The effect runs only in the browser.',
          'The route handler reads the cookie itself. The browser must not say **whose** stock it wants.',
          'Without the line with `role="alert"`, the page would say "Counting…" for ever when the office is down.'
        ] },
      { label: 'visits.mjs: prove it from outside', lang: 'js',
        code: `// visits.mjs: visit each page twice, two seconds apart, and compare
const site = process.argv[2] ?? 'http://localhost:3000';
const pages = ['/history', '/cheeses/old-thornley', '/cheeses/ash-goat', '/stall', '/stall/stock'];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function visit(path) {
  const res = await fetch(site + path, { headers: { cookie: 'stall=merryn' } });
  const text = (await res.text()).replace(/<!--.*?-->/g, '');
  return {
    status: res.status,
    cache: res.headers.get('x-nextjs-cache') ?? '-',
    madeAt: text.match(/Page made at ([\\d:]+)/)?.[1] ?? 'no content yet',
    rule: res.headers.get('cache-control')
  };
}

for (const path of pages) {
  const first = await visit(path);
  await wait(2000);
  const second = await visit(path);
  console.log(\`\${path}\\n  \${first.status}  \${first.cache} \${first.madeAt}  then  \${second.cache} \${second.madeAt}\\n  \${second.rule}\`);
}`,
        notes: [
          'Run it with `node visits.mjs https://your-site.example` after a release.',
          'For our build it printed `HIT 05:46:16 then HIT 05:46:16` for `/history`, `MISS 05:46:26 then HIT 05:46:26` for Ash Goat, `- 05:46:28 then - 05:46:31` for `/stall`, and `HIT no content yet` twice for the stock.',
          'React writes small comments between pieces of text, such as `at <!-- -->05:46:16`. The `replace` removes them.'
        ] },
      { label: 'Cache Components: a stored price and a live number in one page', lang: 'jsx',
        code: `// lib/desk.js: the same questions, now each with its own rule
import { cacheLife, cacheTag } from 'next/cache';

async function ask(path) {
  const res = await fetch(process.env.DESK_URL + path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(\`the market office answered \${res.status}\`);
  return res.json();
}

const clock = () => new Date().toISOString().slice(11, 19);

export async function getCheese(slug) {
  'use cache';
  cacheLife({ stale: 300, revalidate: 60, expire: 86400 });
  cacheTag(\`cheese-\${slug}\`);
  const cheese = await ask(\`/cheeses/\${slug}\`);
  return cheese && { ...cheese, madeAt: clock() };
}

export async function getWheelsLeft(slug) {      // no rule: asked at each visit
  const left = await ask(\`/left/\${slug}\`);
  return { ...left, madeAt: clock() };
}

// app/cheeses/[slug]/page.js: a stored price and a live number in one page
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCheese, getWheelsLeft } from '@/lib/desk';

export function generateStaticParams() {
  return [{ slug: 'old-thornley' }, { slug: 'blue-fell' }];
}

async function WheelsLeft({ slug }) {
  const { wheels, madeAt } = await getWheelsLeft(slug);
  return <p>{wheels} wheels left, counted at {madeAt}</p>;
}

export default async function Cheese({ params }) {
  const { slug } = await params;
  const cheese = await getCheese(slug);
  if (!cheese) notFound();
  return (
    <main>
      <h1>{cheese.name}</h1>
      <p>Today: £{(cheese.pence / 100).toFixed(2)} for 100 g, made at {cheese.madeAt}</p>
      <Suspense fallback={<p>Counting wheels…</p>}>
        <WheelsLeft slug={slug} />
      </Suspense>
    </main>
  );
}`,
        notes: [
          'The project has `cacheComponents: true`. The limit has moved from the page to the **data**: `getCheese` is stored, `getWheelsLeft` is not.',
          'The time is taken inside the stored function, so it shows when the price was fetched.',
          '`cacheLife` takes the place of `export const revalidate`, and `expire: 86400` adds a second limit of one day.',
          'Two visits in the test: "made at 05:41:59" both times, but "counted at 05:42:01" and "counted at 05:42:02". One page, two modes.'
        ] }
    ],
    demos: [
      {
        title: 'Switch the market office off',
        intro: 'The site has just been built, and the price of Old Thornley is £2.40. Visit pages, change the price, let time pass, and close the office. The rules are those seen in the test, in the older model.',
        markup: `<div class="demo-controls"><label>Page <select class="mo-page"><option value="history">/history (SSG)</option><option value="old">/cheeses/old-thornley (ISR)</option><option value="ash">/cheeses/ash-goat (ISR, not built)</option><option value="stall">/stall (SSR)</option><option value="stock">/stall/stock (CSR)</option></select></label><button type="button" class="mo-visit">Visit</button><button type="button" class="mo-wait">Wait 30 seconds</button></div>
          <div class="demo-controls"><button type="button" class="mo-office" aria-pressed="false">Close the office</button><button type="button" class="mo-price">Raise Old Thornley by 10p</button><button type="button" class="mo-soft">Signal: 'max'</button><button type="button" class="mo-hard">Signal: revalidatePath</button><button type="button" class="mo-reset">Build again</button></div>
          <div class="demo-stage"><p class="mo-state"></p><ol class="mo-log"></ol></div><p class="demo-readout mo-read" aria-live="polite"></p>`,
        css: '.mo-log{margin:0;padding-left:1.4em;font-family:ui-monospace,Menlo,monospace;font-size:.9em}.mo-log .is-err{color:#f87171}.mo-log .is-old{color:#fbbf24}:root[data-theme="light"] .mo-log .is-err{color:#b91c1c}:root[data-theme="light"] .mo-log .is-old{color:#92400e}',
        js(root, G) {
          const $ = s => root.querySelector(s), pounds = p => '£' + (p / 100).toFixed(2);
          let t, open, price, pages, log, n;
          const fresh = p => ({ price: p, until: t + 60 });
          function draw(text) {
            const o = pages.old;
            $('.mo-state').textContent = t + ' s after the build. Office: ' + (open ? 'open' : 'closed') + '. Real price: ' + pounds(price.old) + '. Stored: ' + (o ? pounds(o.price) : 'no page') + '.';
            G.put($('.mo-log'), log.slice(-7).map(l => G.el('li', { class: l[1], value: l[2] }, l[0])));
            $('.mo-office').textContent = open ? 'Close the office' : 'Open the office'; $('.mo-office').setAttribute('aria-pressed', String(!open));
            $('.mo-read').textContent = text;
          }
          function reset() { t = 0; open = true; price = { old: 240, ash: 280 }; pages = { old: fresh(240), ash: null }; log = []; n = 0; draw('Built. Ash Goat was not in the list, so it has no page yet.'); }
          function visit() {
            const k = $('.mo-page').value; let line, cls = null, text;
            if (k === 'history') { line = '/history 200 HIT'; text = 'A stored page. It asks nobody.'; }
            else if (k === 'stall') { line = '/stall ' + (open ? '200 Hello, Merryn' : '500'); cls = open ? null : 'is-err'; text = open ? 'Made for this visit.' : 'It must be made now, and the office does not answer.'; }
            else if (k === 'stock') { line = '/stall/stock 200 HIT, then ' + (open ? '18 wheels' : 'an error message'); cls = open ? null : 'is-err'; text = open ? 'The frame was stored. The browser asked for the number.' : 'The frame arrives with status 200. Only the browser knows that something is missing.'; }
            else {
              const p = pages[k], path = '/cheeses/' + (k === 'old' ? 'old-thornley' : 'ash-goat');
              if (!p) {
                if (open) { pages[k] = fresh(price[k]); line = path + ' 200 MISS ' + pounds(price[k]); text = 'No stored page: this visitor waited, and the page is now stored.'; }
                else { line = path + ' 500'; cls = 'is-err'; text = 'No stored page and no office: there is nothing to send.'; }
              } else if (t < p.until) { line = path + ' 200 HIT ' + pounds(p.price); text = 'The stored page is within its limit.'; }
              else {
                line = path + ' 200 STALE ' + pounds(p.price);
                if (open) { pages[k] = fresh(price[k]); text = 'The visitor got the old page. A new one has been made behind it.'; }
                else { p.until = t + 30; text = 'The rebuild failed. The old page stays, and the next attempt comes after 30 seconds at the earliest.'; }
              }
              if (p && p.price !== price[k]) cls = 'is-old';
            }
            log.push([line, cls, ++n]); draw(text);
          }
          $('.mo-visit').addEventListener('click', visit);
          $('.mo-wait').addEventListener('click', () => { t += 30; draw('30 seconds have passed. No page was rebuilt, because nobody visited.'); });
          $('.mo-office').addEventListener('click', () => { open = !open; draw(open ? 'The office answers again.' : 'The office is closed. Visit all five pages.'); });
          $('.mo-price').addEventListener('click', () => { price.old += 10; draw('The office knows the new price. The stored page does not.'); });
          $('.mo-soft').addEventListener('click', () => { if (pages.old) pages.old.until = t; draw('Old Thornley is marked as out of date. The old page is still there.'); });
          $('.mo-hard').addEventListener('click', () => { pages.old = null; draw('The stored page of Old Thornley has been given up.'); });
          $('.mo-reset').addEventListener('click', () => { if (!open) { draw('The build stops: the office does not answer. The old release stays.'); return; } reset(); });
          reset();
        },
        read: 'Close the office and visit all five pages: only Ash Goat and the stall answer with 500. Now send `revalidatePath` and visit Old Thornley: it fails as well. With the signal `\'max\'` it would have kept its old page. Orange lines show a price that is no longer true.'
      },
      {
        title: 'Which mode is it?',
        intro: 'You see two visits to an unknown page, as a script would show them. Choose the mode, then check your answer.',
        markup: `<div class="demo-controls"><label>Your answer <select class="hd-pick"><option value="ssg">SSG</option><option value="isr">ISR</option><option value="ssr">SSR</option><option value="csr">CSR in a stored frame</option></select></label><button type="button" class="hd-check">Check</button><button type="button" class="hd-next">Next page</button></div>
          <div class="demo-stage"><p class="hd-no"></p><table><thead><tr><th scope="col"></th><th scope="col">First visit</th><th scope="col">20 seconds later</th></tr></thead><tbody class="hd-rows"></tbody></table></div><p class="demo-readout hd-read" aria-live="polite"></p>`,
        css: '.hd-rows td{font-family:ui-monospace,Menlo,monospace;font-size:.88em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let i = 0;
          const cases = [
            [['STALE', 'HIT'], 's-maxage=60, stale-while-revalidate=31535940', ['made at 09:00:00', 'made at 09:20:11'], 'isr', 'The first visitor got the old page and started a rebuild. The second got the new page.'],
            [['none', 'none'], 'private, no-cache, no-store', ['made at 09:20:11', 'made at 09:20:31'], 'ssr', 'A new time at each visit, and nobody may store it.'],
            [['HIT', 'HIT'], 's-maxage=31536000', ['made at 09:00:00', 'made at 09:00:00'], 'ssg', 'The time never moves, and the limit is a year.'],
            [['HIT', 'HIT'], 's-maxage=31536000', ['"Counting…"', '"Counting…"'], 'csr', 'The frame is stored, but the content is not in the HTML. The browser fetches it.'],
            [['MISS', 'HIT'], 's-maxage=60, stale-while-revalidate=31535940', ['made at 09:20:11', 'made at 09:20:11'], 'isr', 'It had not been built. The first visit made it, and the second got the stored page.'],
            [['none', 'none'], 'public, s-maxage=60', ['Hello, Merryn', 'Hello, Merryn'], 'ssr', 'Made per request, but somebody has changed the header: a shared cache may now give this page to others. Repair it at once.']
          ];
          const names = { ssg: 'SSG', isr: 'ISR', ssr: 'SSR', csr: 'CSR in a stored frame' };
          function draw() {
            const [c, rule, time] = cases[i];
            $('.hd-no').textContent = 'Page ' + (i + 1) + ' of ' + cases.length;
            G.put($('.hd-rows'), [['x-nextjs-cache', c], ['Cache-Control', [rule, rule]], ['In the HTML', time]].map(([h, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, h), G.el('td', {}, v[0]), G.el('td', {}, v[1]))));
            $('.hd-read').textContent = 'Look at the content first, then at the headers.';
          }
          $('.hd-check').addEventListener('click', () => { const [, , , good, why] = cases[i]; $('.hd-read').textContent = ($('.hd-pick').value === good ? 'Yes, ' : 'No, it is ') + names[good] + '. ' + why; });
          $('.hd-next').addEventListener('click', () => { i = (i + 1) % cases.length; draw(); });
          draw();
        },
        read: 'Pages 3 and 4 have the same headers. Only the HTML shows the difference, so headers alone are not enough. Page 6 is the dangerous one: the mode is right and the header is wrong. The times are examples, the headers are those of the test app.'
      }
    ],
    mistakes: [
      { wrong: 'My page has `\'use client\'`, so it is CSR.', right: 'Client components are rendered to HTML as well. CSR is only the content that the browser fetches afterwards.' },
      { wrong: 'With `revalidate = 60` the page is never older than a minute.', right: 'After a minute the next **visit** starts a rebuild, and that visitor still gets the old page.' },
      { wrong: 'ISR protects us when the prices are down.', right: 'Only pages that are already stored, and only if your code throws on a bad answer. New pages answer with 500.' },
      { wrong: '`revalidatePath` is the safe choice.', right: 'It gives up the old page. If the source is down at that moment, visitors get an error. With `\'max\'` the old page stays until the new one exists.' },
      { wrong: 'SSR is needed for search engines.', right: 'SSG and ISR also have the content in the first answer.' },
      { wrong: 'We put the private page behind the CDN for one minute, nobody will notice.', right: 'A shared cache gives one copy to everybody. Personal pages keep `private, no-store`.' },
      { wrong: 'The build table says `●`, so production is fine.', right: 'Visit the released page twice. A CDN, a second server or a changed header do not appear in the build table.' }
    ],
    say: [
      'SSG makes the HTML once in the build. ISR makes it in the build or at the first visit, and again later. SSR makes it for each request. With CSR the browser fetches the content into a stored frame.',
      'I choose with two questions for each part: who may see it, and how old may it be. A public text is static. A price that changes twice a day is ISR with a signal and a limit as a safety net. A private page is made per request with no-store. A screen behind a login that people keep open can be CSR.',
      'When the source is down, stored pages go on answering, and pages that must be made now fail. In ISR a failed rebuild keeps the old page, but only if my code throws, and a hard invalidation gives that protection away.',
      'I prove it on the running site with two visits and the headers. In the present App Router one page can mix the modes: use cache for the stored parts, and Suspense around what is made per visit.'
    ],
    follow: [
      ['Is SSR always fresher than ISR?', 'At the moment of the answer, yes. But then the page lies open in a tab and grows old there. So for money, check the price again when somebody pays.'],
      ['Would you build all pages in advance or only some?', 'With 180 cheeses all of them: it takes seconds, and then every page has a copy for a bad day. With 100,000 products the build becomes long, so I would build the popular ones. Rare pages then have nothing to fall back on during a failure.'],
      ['When is CSR the right choice?', 'For screens behind a login that people keep open, such as the stock. The server only answers small data requests. The price is a later first content, an error case that you must write yourself, and nothing for robots that run no scripts.'],
      ['How does ISR work if we export the site as plain files?', 'It does not. With `output: \'export\'` there is no server that could make a page again, so only SSG and CSR remain.'],
      ['A colleague wants `revalidate = 1`, "so that it is nearly live". What do you say?', 'For a quiet page that is as many rebuilds as SSR, and each visitor sees the result of the visit before. The documentation recommends a high limit, such as one hour, together with a signal. If the value must be live, I make that small part live.']
    ],
    quiz: [
      ['`/stall/stock` is marked `○` in the build table, but the number changes all the time. Is that a mistake?', 'No. The mark is about the HTML of the frame. The browser fetches the number.'],
      ['Two visits show `HIT` and the same time. Is it SSG or ISR?', 'You cannot tell yet. Read `s-maxage`: a year means SSG, a short number such as 60 means ISR inside its limit.'],
      ['The office was down for ten minutes and is back. A visitor sees the old price with `HIT`. Is something broken?', 'Not necessarily. After a failed rebuild Next.js waits up to 30 seconds, and the visit that starts the next attempt still gets the old page.'],
      ['The office answers with status 500, and a page suddenly shows "NaN". Why did ISR not keep the old page?', 'Because nothing was thrown. `fetch` does not fail on a 500. Check `res.ok` and throw.'],
      ['Three servers, one signal. A customer reloads and sees £2.60, £2.40, £2.60. What is wrong?', 'Only one server heard the signal, and each has its own stored pages. Use a shared cache handler, or send the signal to all.'],
      ['Why does `/stall` need no line that says "SSR"?', 'It reads a cookie. A cookie exists only in a request, so the page cannot be made earlier.'],
      ['A cheese page gets 10 visits a day, with `revalidate = 60`. How many questions does ISR save compared with SSR?', 'Almost none: nearly every visit finds an old page and starts a rebuild. Take a longer limit and a signal.']
    ],
    takeaways: [
      'Prove the mode with two visits, the time in the page and the headers.',
      'A page can fail only while it is being made. Stored pages survive a failure, pages made now do not.',
      'ISR is started by a visit, sends the old page first, and asks the source once for many visitors.',
      'After a failed rebuild the old page stays, and the next attempt waits up to 30 seconds.',
      'Throw on a bad answer, or ISR stores the error as if it were content.',
      '`revalidateTag(tag, \'max\')` keeps the old page as a safety net, `revalidatePath` gives it up.',
      'What belongs to one person never goes into a shared copy.',
      'Decide for each part: who sees it, and how old may it be?'
    ],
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
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control']
    ],
    portal: {
      good: [
        'SSG: HTML from the build. ISR: a stored page, renewed by a visit after its limit or a signal. SSR: made per request. CSR: the browser fetches the content. Prove it with two visits and the headers.',
        'Choose for each part by who sees it and how old it may be. Stored pages survive when the data source is down.'
      ],
      code: { lang: 'jsx', tags: ['nextjs', 'rendering', 'isr'], src: "export const revalidate = 3600; // the net\n\nconst cheese = await ask(`/cheeses/${slug}`, { next: { tags: [`cheese-${slug}`] } });\n\n// when the price changes, called with a secret:\nrevalidateTag(`cheese-${slug}`, 'max'); // the old page once more, then the new one" }
    }
  });
})();
