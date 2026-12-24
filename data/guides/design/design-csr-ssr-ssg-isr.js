(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame of ISR: a visitor, the page cache, the database of the garden.
  const fr = (time, vis, cache, data, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(100, 46, 'visitor', 'd-bold d-mid')}${T(360, 46, 'page cache', 'd-bold d-mid')}${T(620, 46, 'database', 'd-bold d-mid')}
    ${B(12, 58, 176, 76, vis[0], ...vis[1])}${B(264, 58, 192, 76, cache[0], ...cache[1])}${B(532, 58, 176, 76, data[0], ...data[1])}${arrows}${T(360, 170, note, k + ' d-mid')}`;
  // One bar of the timeline: waiting, visible but not usable, usable. 0.45 units per millisecond.
  const X = ms => +(150 + ms * 0.45).toFixed(1);
  const bar = (y, name, ttfb, seen, usable) => `${T(12, y + 17, name, 'd-bold')}${R(X(0), y, X(ttfb) - X(0), 24, 'f-grey')}${R(X(ttfb), y, X(seen) - X(ttfb), 24, 'f-red')}${R(X(seen), y, X(usable) - X(seen), 24, 'f-yellow')}${R(X(usable), y, X(1200) - X(usable), 24, 'f-green')}${T(X(0), y + 39, `first byte ${ttfb.toLocaleString('en-GB')} · content ${seen.toLocaleString('en-GB')} · usable ${usable.toLocaleString('en-GB')} ms`, S)}`;

  registerGuide('design-csr-ssr-ssg-isr', {
    schema: 2,
    id: 'design-csr-ssr-ssg-isr', track: 'design', order: 2, level: 'Easy',
    title: 'CSR, SSR, SSG and ISR: what each one is and when to pick it',
    concepts: ['architecture', 'rendering', 'seo', 'performance'],
    verified: '2026-12-24',
    goal: 'A botanical garden wants a new website. It needs the opening hours, one page for each of its 900 plants, a list of what is in bloom today, and a members\' area. By the end of this guide you will know what a server, the network and the browser do in CSR, SSR, SSG and ISR, what a visitor sees at which moment, how old the content can be, what it costs, and how to choose a way for each page and not one for the whole site.',
    question: ['CSR, SSR, SSG and ISR: what each one is and when to pick it.'],
    ask: [
      'What happens in **CSR, SSR, SSG and ISR** on the server, on the network and in the browser?',
      'What is **hydration**, and why can a page be visible but not yet usable?',
      'In **ISR**, who gets the old page, and when is the new one made?',
      'Which way would you choose for each page of a real site, and why?'
    ],
    plain: 'A web page is made of HTML. Somebody has to write that HTML, at some moment. Who writes it, and when? This one decision changes how fast the page appears, how fresh it is and what it costs.',
    expects: [
      'That you describe the four ways by **when** and **where** the HTML is made.',
      'That you keep apart the **first byte**, the **first paint** and the moment the page **answers**.',
      'That you choose **page by page**, from freshness, personal data and search.',
      'That you know that in ISR the **first visitor after the time limit** still gets the old page.',
      'That you never let a **shared cache** keep a page with personal data.'
    ],
    words: [
      ['HTML', 'The text that describes a page. The browser turns it into what you see.'],
      ['Rendering', 'Here: making HTML from data and components.'],
      ['Client and server', 'The client is the browser of the visitor. The server is the computer that answers it.'],
      ['CSR (client-side rendering)', 'The server sends an empty page and a script. The script makes the content in the browser.'],
      ['SSR (server-side rendering)', 'The server makes the HTML anew for each request.'],
      ['SSG (static site generation)', 'The HTML is made once, when the site is built, and then served as a file.'],
      ['ISR (incremental static regeneration)', 'A stored page is served, and is made again from time to time while the site runs.'],
      ['Build', 'The step that prepares the site before it goes online.'],
      ['Hydration', 'React in the browser takes over HTML from the server and attaches the behaviour.'],
      ['TTFB (time to first byte)', 'From the start of the visit until the first byte of the answer arrives.'],
      ['First paint', 'The first moment at which the visitor sees content.'],
      ['Stale', 'Older than allowed. A stale page can still be served.'],
      ['Revalidate', 'Mark a stored page as out of date, or make it again.'],
      ['CDN', 'Servers in many places that keep copies of files near the visitors.']
    ],
    prereqs: [['page-load', 'what a browser does from the address to the picture'], ['react-basics', 'components, state and buttons'], ['nextjs-from-zero', 'the framework used in the last code example']],
    analogy: {
      title: 'the signs in the garden',
      paras: [
        'The garden has to tell visitors about its plants. There are four ways. It can hand each visitor an empty card and a pencil, and tell them to ask at the desk and write the sign themselves. It can have a guide who writes a new sign by hand for every single person who asks. It can print all the signs once in spring and nail them beside the plants. Or it can print them, and when a sign is older than an hour, let the next visitor still read it while a new one is being printed.',
        'The printed sign is read at once, but can be out of date. The handwritten one is correct, but the visitor waits. None is the best for every sign.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 272', title: 'Who makes the HTML, and when',
        desc: 'A table with three moments: at build time, on the server for a request, and in the browser. CSR makes the content only in the browser. SSR makes it on the server for every request. SSG makes it at build time. ISR makes it at build time or at the first visit, and again later on the server.',
        caption: 'The four names answer one question: **when**, and **where**, is the HTML made?',
        svg: `${T(226, 24, 'at build time', 'd-dim d-mid')}${T(424, 24, 'on the server, per visit', 'd-dim d-mid')}${T(622, 24, 'in the browser', 'd-dim d-mid')}
          ${[['CSR', ['f-grey', 'empty shell'], ['f-grey', 'sends the files'], ['f-blue', 'makes content']], ['SSR', ['f-grey', 'nothing'], ['f-orange', 'makes the HTML'], ['f-blue', 'hydrates']], ['SSG', ['f-green', 'makes the HTML'], ['f-grey', 'sends the file'], ['f-blue', 'hydrates']], ['ISR', ['f-green', 'makes some HTML'], ['f-orange', 'now and then'], ['f-blue', 'hydrates']]].map(([n, ...c], i) => { const y = 40 + i * 56; return `${T(20, y + 28, n, 'd-bold')}${c.map(([k, s], j) => B(132 + j * 198, y, 188, 44, k, [s, s0])).join('')}`; }).join('')}`
      },
      {
        id: 'timeline', viewBox: '0 0 720 300', title: 'One plant page, four ways, measured',
        desc: 'Four bars to the same scale from 0 to 1,200 milliseconds. CSR: first byte 152, content and usable at 1,176. SSR: first byte 453, content 500, usable 997. SSG or a stored ISR page: first byte 152, content 200, usable 697. Streaming SSR: first byte 152, header shown at 188, content 488, usable 997.',
        caption: 'Drawn to scale. Grey: waiting for the first byte. Red: nothing of the plant to read. Yellow: readable, but the button is **dead**. Green: usable.',
        svg: `${[0, 300, 600, 900, 1200].map(v => `${[32, 96, 160, 224].map(y => L(`M${X(v)} ${y - 8} V${y + 24}`, ' d-dash')).join('')}${T(X(v), 16, v.toLocaleString('en-GB') + ' ms', S + ' d-mid')}`).join('')}
          ${bar(32, 'CSR', 152, 1176, 1176)}${bar(96, 'SSR', 453, 500, 997)}${bar(160, 'SSG, ISR', 152, 200, 697)}${bar(224, 'streaming', 152, 488, 997)}
          ${T(12, 294, 'round trip 150 ms · database 300 ms · JavaScript 69.6 KB at 200 KB per second', S)}`
      },
      {
        id: 'down', viewBox: '0 0 720 262', title: 'The server or the database is down',
        desc: 'Four rows. CSR: the empty page and the script may still arrive from a CDN, but the data request fails, so the visitor sees an empty or an error page. SSR: every visit fails. SSG: stored files keep being served. ISR: stored pages keep being served, old; pages that were never made fail.',
        caption: 'A page that was made **before** the failure can still be handed out. A page that must be made **now** cannot.',
        svg: `${[['CSR', 'shell and script may arrive, the data does not', 'f-red', 'empty page or error'], ['SSR', 'there is nobody to make the HTML', 'f-red', 'every visit fails'], ['SSG', 'the files are already on the CDN', 'f-green', 'pages keep working'], ['ISR', 'stored pages stay, new ones cannot be made', 'f-yellow', 'old, or failing']].map(([n, why, k, res], i) => { const y = 14 + i * 62; return `${T(16, y + 30, n, 'd-bold')}${T(80, y + 30, why, s0)}${B(520, y + 4, 188, 44, k, [res, s0])}`; }).join('')}`
      },
      {
        id: 'ppr', viewBox: '0 0 720 250', title: 'One page, two kinds of parts',
        desc: 'A members page. The outer frame with the heading and the menu is made in advance and sent at once. Inside it, a place for the tickets of this member shows a loading line first, and is filled by the server during the request.',
        caption: '**Partial prerendering**: the frame is ready before you ask, the personal hole is filled **for you**.',
        svg: `<rect class="f-green" x="20" y="14" width="420" height="220" rx="10"/>${T(36, 40, 'made at build time, same for all', 'd-small d-good')}${T(36, 72, 'Larkfield Botanic Garden', 'd-bold')}${T(36, 98, 'Hours · Plants · In bloom · Members', s0)}
          <rect class="f-orange d-dash" x="44" y="118" width="372" height="96" rx="8"/>${T(230, 148, 'made for this request', 'd-small d-warn d-mid')}${T(230, 172, '1. shows: Loading your tickets…', s0 + ' d-mid')}${T(230, 196, '2. then: Welcome back, Ines', s0 + ' d-mid')}
          ${A('M460 60 H448', '-good')}${T(470, 56, 'can come from a CDN', s0)}${T(470, 76, 'in a few milliseconds', S)}${A('M460 166 H424')}${T(470, 160, 'comes from the server,', s0)}${T(470, 180, 'must not be shared', 'd-small d-bad')}`
      },
      {
        id: 'pages', viewBox: '0 0 720 280', title: 'Four pages, four answers',
        desc: 'Opening hours: SSG. The 900 plant pages: ISR with a signal when a gardener saves. In bloom today: ISR with a short time limit and a signal, or SSR. Members area: a shared frame plus a personal part from SSR, never cached for others.',
        caption: 'The choice is made **per page**, and sometimes per part of a page.',
        svg: `${[['/hours', 'changes a few times a year', 'SSG', 'f-green'], ['/plants/witch-hazel', '900 pages, edited now and then', 'ISR + signal', 'f-blue'], ['/in-bloom', 'changes each morning', 'short ISR or SSR', 'f-yellow'], ['/members', 'personal tickets', 'frame + SSR part', 'f-orange']].map(([p, why, mode, k], i) => { const y = 14 + i * 66; return `${T(16, y + 22, p, 'd-mono d-bold')}${T(16, y + 44, why, S)}${A(`M330 ${y + 26} H470`)}${B(478, y + 2, 228, 48, k, mode)}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'isr', viewBox: '0 0 720 190', title: 'ISR, one visit at a time',
      desc: 'Seven frames with a visitor, the page cache and the database. The page of the witch hazel is built at 08:00 with bed north pond. A visit at 08:20 gets it. The gardener changes the bed to glasshouse at 08:40. A visit at 09:10 still gets north pond and starts a rebuild. The rebuild stores glasshouse. The next visit gets glasshouse. A later change to herb garden is followed by a signal that marks the page as out of date.',
      svg: `<g class="step-frame" data-caption="Step 1: 08:00, the page of the witch hazel is built. The limit is one hour.">${fr('08:00', ['f-grey', [['nobody yet', S]]], ['f-green', [['witch hazel', 'd-text'], ['north pond · 08:00', S]]], ['f-grey', [['north pond', 'd-text']]], 'revalidate: 3600 seconds', 'd-dim', A('M532 96 H464'))}</g>
        <g class="step-frame" data-caption="Step 2: 08:20, the page is 20 minutes old. It goes out at once.">${fr('08:20', ['f-green', [['gets north pond', 'd-text'], ['HIT', S]]], ['f-green', [['witch hazel', 'd-text'], ['north pond · 08:00', S]]], ['f-grey', [['not asked', S]]], 'fresh: 20 of 60 minutes', 'd-good', A('M264 96 H196', '-good'))}</g>
        <g class="step-frame" data-caption="Step 3: 08:40, a gardener moves the plant. The stored page knows nothing about it.">${fr('08:40', ['f-grey', [['nobody', S]]], ['f-yellow', [['witch hazel', 'd-text'], ['north pond · 08:00', S]]], ['f-blue', [['glasshouse', 'd-bold'], ['changed', S]]], 'page and database now disagree', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: 09:10, past the limit. The visitor still gets the old page, and this visit starts a rebuild.">${fr('09:10', ['f-yellow', [['gets north pond', 'd-text'], ['STALE', S]]], ['f-yellow', [['witch hazel', 'd-text'], ['north pond · 08:00', S]]], ['f-blue', [['glasshouse', 'd-text'], ['being read', S]]], 'the visitor does not wait for the rebuild', 'd-warn', A('M264 96 H196', '-bad') + A('M464 96 H524'))}</g>
        <g class="step-frame" data-caption="Step 5: the new page replaces the old one.">${fr('09:10, a moment later', ['f-grey', [['has left', S]]], ['f-green', [['witch hazel', 'd-text'], ['glasshouse · 09:10', S]]], ['f-grey', [['glasshouse', 'd-text']]], 'a failed rebuild keeps the old page', 'd-dim', A('M532 96 H464', '-good'))}</g>
        <g class="step-frame" data-caption="Step 6: 09:11, the next visitor gets the new page. It took two visits.">${fr('09:11', ['f-green', [['gets glasshouse', 'd-text'], ['HIT', S]]], ['f-green', [['witch hazel', 'd-text'], ['glasshouse · 09:10', S]]], ['f-grey', [['not asked', S]]], 'fresh again for one hour', 'd-good', A('M264 96 H196', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: 11:00, the bed changes again, and a signal marks the page as out of date at once.">${fr('11:00, on demand', ['f-grey', [['nobody yet', S]]], ['f-yellow', [['witch hazel', 'd-text'], ['marked out of date', S]]], ['f-blue', [['herb garden', 'd-bold'], ['sends signal', S]]], 'next visit: old once, then new', 'd-warn', A('M532 96 H464'))}</g>`
    }],
    bigPicture: [
      'Each page of a site must become HTML at some moment. If it happens **once, before anyone visits**, the work is cheap and the page is quick, but it shows the past. If it happens **at each visit**, the page is current, but the visitor waits and a server must be running. If it happens **in the browser**, the server has little to do, but the visitor first downloads a program. ISR sits between the first two.',
      { figure: 'who' },
      'One site can use all of them. Your task is to say what **this page** needs.'
    ],
    stepsIntro: ['The site is `garden.example`, of the Larkfield Botanic Garden. The address `/hours` has the opening hours, `/plants/witch-hazel` is one of **900** plant pages, `/in-bloom` lists what flowers today, and `/members` shows the tickets of one member. First we look at the four ways on the plant page, then we choose for all four pages.'],
    steps: [
      {
        title: 'follow one visit in each of the four ways',
        body: [
          'A visit has three places. The **server** reads the database. The **network** carries requests, and each trip there and back takes time. The **browser** draws the page. The four ways differ in which of these does the work. Read the table row by row: it is the same visit to the witch hazel, told four times.',
          { table: { title: 'The four ways side by side', head: ['Way', 'Server, at a visit', 'First answer on the network', 'Browser', 'Content is from'], rows: [['CSR', 'sends files and data', 'empty HTML and a script link', 'downloads, asks, builds', 'now'], ['SSR', 'reads data, makes HTML', 'full HTML, after the data', 'shows, then hydrates', 'now'], ['SSG', 'sends a file', 'full HTML, at once', 'shows, then hydrates', 'the last build'], ['ISR', 'sends a stored page', 'full HTML, at once', 'shows, then hydrates', 'the last rebuild']] } }
        ]
      },
      {
        title: 'keep three moments apart: first byte, first content, usable',
        body: [
          'People say "SSR is fast" or "SSG is fast" and mean different things. Separate three moments. **TTFB** is when the first byte of the answer arrives. **First content** is when the visitor can read about the plant. **Usable** is when a tap on a button does something.',
          'To see them, a small Node server served the same plant page in the four ways, and Chrome 159 without a window loaded each one seven times, on a MacBook with an Apple M5 chip, with React 19.3.1. The server added **150 ms** to every answer for the round trip and **300 ms** for each database read. Chrome limited the download to **200 KB per second** and made its processor four times slower. The script was 69.6 KB compressed. The times below are the middle value of the seven runs.',
          { figure: 'timeline' },
          'CSR has a first byte as quick as SSG, but its content comes last, after three trips one behind the other: page, script, data.',
          'SSR has the **slowest first byte**, because the server waits for the database. Still, its content comes far before that of CSR. SSG is quick in both.',
          'Then look at the yellow part. In SSR and SSG the visitor can read the page half a second before the button works, because the script is still on its way. A tap on "Add to my visit list" in this gap does nothing.',
          'web.dev gives 0.8 seconds or less as a rough guide for a good TTFB. It is not one of the Core Web Vitals.',
          { callout: { kind: 'warn', paras: ['One small page, one computer, an imitated network. The times show the **order** of events, not the speed of a method.'] } }
        ]
      },
      {
        title: 'understand hydration and its price',
        body: [
          'With SSR, SSG and ISR the browser receives finished HTML. React is not yet attached to it. **Hydration** is the step in which React runs your components again in the browser, compares them with the HTML that is there, and attaches the click handlers. The content is not built a second time, but the code runs a second time.',
          'Hydration has three costs: the **JavaScript** must be downloaded, the **data** is often sent twice (as HTML and for the script), and the browser must **run** the components.',
          'In the lab the wait was mainly the download: 69.6 KB at 200 KB per second is about 350 ms. Hydration itself took 13 ms for the plant page and 27 ms for a list of all 900 plants with a button each. A large app on a cheap phone can need far more.',
          'React expects the browser to produce the **same** result as the server, and calls differences bugs. A date or a random number in the first render is a usual cause. ',
          'CSR has no hydration, because there is no HTML from the server to take over.'
        ]
      },
      {
        title: 'walk through ISR visit by visit',
        body: [
          'The plant pages have a time limit of **one hour**. There is **no clock** in the server that rebuilds pages. A rebuild starts only when a visit finds the page too old.',
          { stepper: 'isr' },
          'Serving the old copy and making a new one behind it is called **stale-while-revalidate**.',
          'This has a surprise. If nobody looks at the witch hazel for three days, the next visitor gets a page that is **three days old**, although the limit is one hour. The limit says when a rebuild may be triggered, not how old a page can be. Some systems have a second limit, after which the old page is no longer used and the visitor waits. In Next.js it is called `expire`.',
          '**On-demand revalidation** removes the waiting for the hour. When the gardener saves, the editing system calls an address on your site, and that code marks the page as out of date. In the lab with Next.js 16.5.3 the call `revalidateTag(tag, \'max\')` behaved as in step 7: the next visit got the old page, and the one after it got the new page.',
          'The documentation describes `{ expire: 0 }`, after which the next visit should wait for the new page. In the same lab run, on a server of one\'s own, the first visit after that call still received an old page, and the second the new one. So try your own case before you promise "immediately".',
          'What if the database is down during a rebuild? The old page stays, and the next visit tries again. This was seen in the lab too. A plant page that was **never** made has no old copy, so its first visitor gets an error.',
          { figure: 'down' },
          'Old opening hours are better than an error page.'
        ]
      },
      {
        title: 'count the cost and ask how old the page may be',
        body: [
          'Say the plant pages get **20,000** views a day, and the witch hazel page alone gets **2,000**. With SSR that is 20,000 renders and 20,000 database reads each day. With SSG it is 900 renders per build and none per visit. With ISR and a limit of one hour, the witch hazel is rendered at most **24** times a day, however many people read it.',
          'But look at the long tail. 20,000 views over 900 pages is about 22 per page per day. A rare plant that is visited 10 times a day may be rebuilt almost at every visit, so ISR saves little there. A limit of one day together with a signal on each save is cheaper and still fresh.',
          'SSG has its own cost, **build time**. At 300 ms of data per page, one after the other, 900 pages take 270 seconds. ISR can build the popular pages only.',
          'For freshness, ask: what happens if a visitor sees something that is an hour old? For a plant description, nothing. For "in bloom today", yesterday\'s list in the morning is annoying. For the price of a ticket it is wrong, so the price is read again when the person pays.'
        ]
      },
      {
        title: 'think of search engines, link previews and personal data',
        body: [
          'Google says that it handles JavaScript pages in three phases: crawling, rendering and indexing. It runs the scripts with a current version of Chromium, after a wait in a queue. So a CSR page **can** be indexed. But Google also says that server-side rendering or pre-rendering is still a great idea, and that **not all bots can run JavaScript**.',
          'A CSR site often answers "200 OK" for a page that does not exist, which Google calls a soft 404. A `noindex` tag in the server\'s HTML may make Google skip rendering.',
          'When somebody pastes a link to a plant into a chat, a robot fetches the page to make the little preview with title and picture. It reads **Open Graph** tags such as `og:title`. Put these into the HTML that the server sends, and test with the checking tool of each platform. Giving robots a different page is called dynamic rendering. Google calls it a workaround and does not recommend it.',
          'Personal data is the other test. A **shared cache**, such as a CDN, hands one stored answer to many people. The tickets of Ines must never go into it. Send such pages with `Cache-Control: private, no-store`, and never build them at build time.',
          { figure: 'ppr' },
          'A page does not have to be one thing. **Streaming** sends the HTML in pieces: first the frame of the page with a loading line, then the slow part when its data is ready. In the lab the header appeared at 188 ms and the plant at 488 ms, while the first byte was at 152 ms. The answer status is already sent with the first piece, so a plant that turns out not to exist can no longer become a 404 in that answer.',
          '**Server components** run on the server or during the build, and their code is not sent to the browser. **Partial prerendering** combines a stored frame with parts made per request. In December 2026, with Next.js 16.5, it is the default in projects that have **Cache Components** switched on, which new projects made with `create-next-app` have.'
        ]
      },
      {
        title: 'decide page by page, and learn the names',
        body: [
          'Ask four questions of each page. Is it the **same for everybody**? How **old** may it be? Must **search engines and previews** read it? How **many** such pages are there? Then take the simplest way that answers them.',
          { figure: 'pages' },
          '`/hours` is the same for all and changes rarely: SSG, and build again when the hours change. The 900 plant pages are public and edited now and then: ISR with a signal from the editing system. `/in-bloom` changes each morning: ISR with a short limit and a signal, or SSR, if the first visitor of the morning must not see yesterday. `/members` is personal: a shared frame, and a personal part made per request. A staff tool behind a login, where no robot reads anything, can simply be CSR.',
          'In frameworks the names differ. In **Next.js** 16.5 with Cache Components, you mark what may be stored with `\'use cache\'` and give it a lifetime with `cacheLife`. What reads cookies or other data of the request goes inside `<Suspense>` and is made at each visit. Older projects without Cache Components write `export const revalidate = 60` for ISR.',
          { table: { title: 'The same ideas in other tools', head: ['Tool', 'Default', 'How you change one page'], rows: [['Astro', 'prerendered at build', '`export const prerender = false` renders on demand'], ['Nuxt', 'HTML on the server, then hydration', '`routeRules`: `ssr: false`, `swr`, `isr`, `prerender`'], ['SvelteKit', 'server first, then hydration', 'page options `prerender`, `ssr`, `csr`'], ['React Router, framework mode', 'server rendering', '`ssr: false` and `prerender` in the config']] } },
          'For Next.js itself, start with "Next.js from zero: what it adds to React, the App Router and its file conventions".'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A way to answer in an interview' },
      { ordered: ['For each page: personal or not, and how old may it be?', 'Choose the way, and say what the visitor sees and when the page works.', 'Say what happens when the database is down, and how you will check the headers.'] }
    ],
    staffIntro: 'A staff-level answer adds what happens at the edges.',
    staffPoints: [
      { title: 'One stored page on several servers', body: [
        'With five servers, a signal that reaches one may leave the other four with the old page, unless they share storage or the signal. A CDN in front is one more copy, which may need its own purge.'
      ] },
      { title: 'Protect the rebuild and the signal', body: [
        'Many visitors to one stale page must not start many rebuilds. The address that receives the signal must demand a secret, or a stranger can make your server rebuild all 900 pages again and again.'
      ] },
      { title: 'Watch what users get, not what you planned', body: [
        'One new line, such as reading a cookie in a shared layout, can change how many routes are made. Read the build output and the response headers in production: Next.js sends `x-nextjs-cache` with values such as `HIT` and `STALE`.',
        { callout: { kind: 'version', paras: ['Checked with Next.js 16.5.3 in December 2026. Caching names and defaults changed several times in Next.js.'] } }
      ] },
      { title: 'The cheapest server is the one you do not need', body: [
        'Static files are easy to host and survive much traffic. A running server brings scaling, patching and somebody who is called at night.'
      ] }
    ],
    walks: [
      { label: 'four-modes.mjs: one plant page, made in four ways', lang: 'js',
        code: `// four-modes.mjs: one plant page, made in four ways
import http from 'node:http';

const db = { bed: 'north pond' };
const readPlant = () => new Promise(r => setTimeout(() => r({ ...db }), 300));
const page = main => \`<!doctype html><meta charset="utf-8"><title>Witch hazel</title><main>\${main}</main>\`;
const plantHtml = p => \`<h1>Witch hazel</h1><p>Bed: \${p.bed}</p>\`;

const builtPage = page(plantHtml(await readPlant()));          // SSG: made once, now

const routes = {
  '/csr': () => page(\`<script>
    fetch('/api/plant').then(r => r.json()).then(p => {
      document.querySelector('main').textContent = 'Witch hazel, bed: ' + p.bed;
    });
  </script>\`),
  '/api/plant': async () => JSON.stringify(await readPlant()),
  '/ssr': async () => page(plantHtml(await readPlant())),       // made for every visit
  '/ssg': () => builtPage
};

http.createServer(async (req, res) => {
  const make = routes[req.url];
  if (!make) return res.writeHead(404).end('not found');
  res.setHeader('content-type', req.url.startsWith('/api') ? 'application/json' : 'text/html; charset=utf-8');
  res.end(await make());
}).listen(4610, () => console.log('http://localhost:4610/ssr'));`,
        notes: [
          'Run it with `node four-modes.mjs` and look at each address with `curl -w \' %{time_total}\'`. In a test run `/ssr` took about 0.30 s, `/ssg` under 0.01 s.',
          '`/csr` answers quickly too, but the answer holds no plant. Only a browser that runs the script will show it.',
          '`builtPage` is made before the server starts to listen. That is the whole idea of a build.',
          'ISR is missing here on purpose. It needs a cache with a clock, which is the next file.'
        ] },
      { label: 'isr.mjs: a page cache that works like ISR', lang: 'js',
        code: `// isr.mjs: a page cache that works like ISR
export function createIsr({ render, maxAge, now = Date.now }) {
  const pages = new Map();                        // path -> { html, madeAt, stale, job }

  function regenerate(path, entry) {
    entry.job ??= render(path)                    // only one rebuild at a time
      .then(html => Object.assign(entry, { html, madeAt: now(), stale: false }))
      .catch(err => console.error('kept the old page:', err.message))
      .finally(() => { entry.job = null; });
    return entry.job;
  }

  return {
    async get(path) {
      const entry = pages.get(path);
      if (!entry) {                               // never built: the visitor waits
        const html = await render(path);
        pages.set(path, { html, madeAt: now(), stale: false, job: null });
        return { state: 'MISS', html };
      }
      const old = entry.stale || now() - entry.madeAt >= maxAge;
      const answer = { state: old ? 'STALE' : 'HIT', html: entry.html };
      if (old) regenerate(path, entry);           // no await: the old page goes out now
      return answer;
    },
    revalidate(path) {                            // on demand: "this page is out of date"
      const entry = pages.get(path);
      if (entry) entry.stale = true;
    }
  };
}`,
        notes: [
          'It is a teaching model, not the code of Next.js. It shows the rules in a few lines.',
          '`answer` is built **before** the rebuild starts, so the visitor gets the old HTML.',
          '`??=` keeps one running rebuild per page, however many visitors arrive together. A first build (`MISS`) has no such protection here.',
          '`catch` keeps the old page when the database is down.'
        ] },
      { label: 'isr.test.mjs: the rules as a test', lang: 'js',
        code: `// isr.test.mjs: node --test isr.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createIsr } from './isr.mjs';

const HOUR = 3_600_000;
const tick = () => new Promise(r => setImmediate(r));

test('the old page goes out once, then the new one', async () => {
  let time = 0, bed = 'north pond', fail = false, renders = 0;
  const render = async () => {
    if (fail) throw new Error('database down');
    renders++;
    return 'Bed: ' + bed;
  };
  const isr = createIsr({ render, maxAge: HOUR, now: () => time });
  const see = async () => { const r = await isr.get('/plants/witch-hazel'); await tick(); return \`\${r.state} \${r.html}\`; };

  assert.equal(await see(), 'MISS Bed: north pond');
  bed = 'glasshouse';
  time = HOUR - 1;
  assert.equal(await see(), 'HIT Bed: north pond');
  time = HOUR;
  assert.equal(await see(), 'STALE Bed: north pond');
  assert.equal(await see(), 'HIT Bed: glasshouse');

  bed = 'herb garden';
  isr.revalidate('/plants/witch-hazel');
  assert.equal(await see(), 'STALE Bed: glasshouse');
  assert.equal(await see(), 'HIT Bed: herb garden');

  fail = true;
  time += 5 * HOUR;
  assert.equal(await see(), 'STALE Bed: herb garden');
  assert.equal(await see(), 'STALE Bed: herb garden');
  assert.equal(renders, 3);
});`,
        notes: [
          'The clock is passed in, so the test does not wait an hour.',
          '`tick` lets the background rebuild finish before the next visit.',
          'The last lines are the failure case: five hours later the old page is still handed out, twice.',
          'The test passed, and printed `kept the old page: database down` twice.'
        ] },
      { label: 'Next.js 16: a plant page, a members page and the signal', lang: 'js',
        code: `// next.config.mjs
export default { cacheComponents: true, partialPrefetching: true };

// lib/plants.js
import { cacheLife, cacheTag } from 'next/cache';
import { readFile } from 'node:fs/promises';

export async function getPlant(slug) {
  'use cache';
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag(\`plant-\${slug}\`);
  const data = JSON.parse(await readFile(process.cwd() + '/plants.json', 'utf8'));
  return data[slug] ?? null;
}

// app/plants/[slug]/page.js
import { notFound } from 'next/navigation';
import { getPlant } from '../../../lib/plants';

export function generateStaticParams() {
  return [{ slug: 'witch-hazel' }];          // built in advance; the others on their first visit
}

export default async function PlantPage({ params }) {
  const { slug } = await params;
  const plant = await getPlant(slug);
  if (!plant) notFound();
  return <main><h1>{plant.name}</h1><p>Bed: {plant.bed}</p></main>;
}

// app/members/page.js
import { cookies } from 'next/headers';
import { Suspense } from 'react';

async function Greeting() {
  const name = (await cookies()).get('member')?.value;   // only a request has this
  return <p>{name ? \`Welcome back, \${name}\` : 'Please sign in'}</p>;
}

export default function Members() {
  return <main><h1>Members</h1><Suspense fallback={<p>Loading your tickets…</p>}><Greeting /></Suspense></main>;
}

// app/api/revalidate/route.js
import { revalidateTag } from 'next/cache';

export async function POST(request) {
  if (request.headers.get('x-secret') !== process.env.REVALIDATE_SECRET) {
    return new Response('no', { status: 401 });
  }
  const { slug } = await request.json();
  revalidateTag(\`plant-\${slug}\`, 'max');   // old page once more, then the new one
  return Response.json({ ok: true });
}`,
        notes: [
          'The build output marked `/plants/witch-hazel` with ○ (static) and `/members` with ◐ (partial prerender).',
          'The first visit to a plant that was not listed, such as `snowdrop`, got a frame first. The next visit was answered with `x-nextjs-cache: HIT`.',
          'The members page was sent with `Cache-Control: private, no-cache, no-store`. A cookie in this example is not a login: a real page must check a session.',
          'For a slug that does not exist, the first answer was `200` with a `noindex` tag, and the second was `404`. Check this if search results matter.',
          'The file `plants.json` stands in for the database.'
        ] }
    ],
    demos: [
      {
        title: 'The ISR clock of the witch hazel',
        intro: 'The page was built at 08:00 with the bed "north pond", and the time limit is 60 minutes. Visit, let time pass, move the plant, send the signal and switch the database off.',
        markup: `<div class="demo-controls"><button type="button" class="ri-visit">Visit the page</button><button type="button" class="ri-wait">Wait 30 minutes</button><button type="button" class="ri-move">Gardener moves the plant</button><button type="button" class="ri-signal">Send the signal</button><button type="button" class="ri-db" aria-pressed="false">Database: on</button><button type="button" class="ri-reset">Start again</button></div>
          <div class="demo-stage"><p class="ri-state"></p><ol class="ri-log"></ol></div><p class="demo-readout ri-read" aria-live="polite"></p>`,
        css: '.ri-log{margin:0;padding-left:1.4em}.ri-log .is-old{color:#fbbf24}:root[data-theme="light"] .ri-log .is-old{color:#92400e}',
        js(root, G) {
          const $ = s => root.querySelector(s), beds = ['north pond', 'glasshouse', 'herb garden'];
          let t, bed, page, up, log, renders;
          const clock = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
          function draw(text) {
            $('.ri-state').textContent = 'Time ' + clock(t) + ' · database says "' + beds[bed] + '" · stored page says "' + page.bed + '", made ' + clock(page.at) + (page.marked ? ', marked out of date' : '') + ' · renders: ' + renders;
            G.put($('.ri-log'), log.slice(-6).map(l => G.el('li', { class: l.old ? 'is-old' : null }, l.text)));
            $('.ri-db').textContent = 'Database: ' + (up ? 'on' : 'off'); $('.ri-db').setAttribute('aria-pressed', String(!up));
            $('.ri-read').textContent = text;
          }
          function reset() { t = 480; bed = 0; page = { bed: beds[0], at: 480, marked: false }; up = true; log = []; renders = 1; draw('Built at 08:00. Press "Visit the page".'); }
          $('.ri-visit').addEventListener('click', () => {
            const old = page.marked || t - page.at >= 60, got = page.bed;
            let text = 'HIT: the stored page is ' + (t - page.at) + ' minutes old, inside the limit.';
            if (old && up) { page = { bed: beds[bed], at: t, marked: false }; renders++; text = 'STALE: the visitor got the old page, and a new one was made behind it.'; }
            else if (old) text = 'STALE: the rebuild failed, so the old page stays. The visitor saw no error.';
            log.push({ old: got !== beds[bed], text: clock(t) + ' visitor got "' + got + '"' + (got !== beds[bed] ? ' (no longer true)' : '') });
            draw(text);
          });
          $('.ri-wait').addEventListener('click', () => { t += 30; draw('30 minutes have passed. Nothing was rebuilt, because nobody visited.'); });
          $('.ri-move').addEventListener('click', () => { bed = (bed + 1) % 3; draw('The database changed. The stored page did not.'); });
          $('.ri-signal').addEventListener('click', () => { page.marked = true; draw('The page is marked. The next visit starts a rebuild.'); });
          $('.ri-db').addEventListener('click', () => { up = !up; draw(up ? 'The database is back.' : 'The database is down.'); });
          $('.ri-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Move the plant, press "Wait 30 minutes" six times, then visit: the page is three hours old, and this visitor still gets the old bed. The next visit shows the new one.'
      },
      {
        title: 'Change the network and the database',
        intro: 'A model fitted to the lab times. Change the network and the database.',
        markup: `<div class="demo-controls"><label>Round trip <select class="rt-rtt"><option value="50">50 ms</option><option value="150" selected>150 ms</option><option value="400">400 ms</option></select></label><label>Database read <select class="rt-db"><option value="20">20 ms</option><option value="300" selected>300 ms</option><option value="2000">2,000 ms</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Way</th><th scope="col">First byte</th><th scope="col">Plant readable</th><th scope="col">Usable</th></tr></thead><tbody class="rt-rows"></tbody></table></div><p class="demo-readout rt-read" aria-live="polite"></p>`,
        css: '.rt-rows th,.rt-rows td{white-space:nowrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), J = 348;
          const fmt = v => v.toLocaleString('en-GB') + ' ms';
          function draw() {
            const R = Number($('.rt-rtt').value), D = Number($('.rt-db').value);
            const csr = 3 * R + J + D + 78;
            const rows = [['CSR', R + 2, csr, csr], ['SSR', R + D + 3, R + D + 50, 2 * R + J + D + 49], ['SSG or stored ISR page', R + 2, R + 50, 2 * R + J + 49], ['Streaming SSR', R + 2, R + D + 38, 2 * R + J + D + 49]];
            G.put($('.rt-rows'), rows.map(([n, a, b, c]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, fmt(a)), G.el('td', {}, fmt(b)), G.el('td', {}, fmt(c)))));
            $('.rt-read').textContent = 'Stored page readable after ' + fmt(rows[2][2]) + ', SSR after ' + fmt(rows[1][2]) + ', CSR after ' + fmt(csr) + '.';
          }
          $('.rt-rtt').addEventListener('change', draw); $('.rt-db').addEventListener('change', draw);
          draw();
        },
        read: 'Set the database to 2,000 ms. The stored page does not change. SSR shows nothing for two seconds, and its first byte is just as late. Streaming has the early first byte, but the plant still arrives after the data.'
      }
    ],
    mistakes: [
      { wrong: 'SSR is the fastest because the server sends finished HTML.', right: 'A stored page is faster. SSR waits for the data, unless it streams.' },
      { wrong: 'The page is visible, so it is ready.', right: 'Until the script has arrived and hydrated it, buttons drawn by React may do nothing.' },
      { wrong: 'With a limit of one hour, no visitor sees a page older than one hour.', right: 'A rebuild starts only at a visit, and that visitor gets the old page, however old it is.' },
      { wrong: 'Search engines cannot read CSR pages at all.', right: 'Google can render JavaScript, later and in a queue. Other robots may not, so public pages are safer with HTML from the server.' },
      { wrong: 'We are an SSR shop, so every page is SSR.', right: 'Choose per page. Opening hours and a members area need different answers.' },
      { wrong: 'The members page is rendered on the server, so it is private.', right: 'What matters is who may keep the answer. A personal page needs `private, no-store` and no shared cache.' },
      { wrong: 'The signal to revalidate shows the change at once, everywhere.', right: 'Often one more visitor gets the old page, and other copies may stay. Test it.' }
    ],
    say: [
      'I choose per page, not per site, and I ask: is it personal, how fresh must it be, must robots read it, and how many pages are there.',
      'CSR suits tools behind a login. SSR is current, but waits for the data. SSG is quick and survives a database outage, but is as old as the build.',
      'ISR serves the stored page and rebuilds it behind the visitor. The first visitor after the limit still gets the old one. I add a signal from the editing system, protected by a secret, when a change must show soon.',
      'I also say that visible and usable are different moments, because of hydration, and that nothing personal goes into a shared cache.'
    ],
    follow: [
      ['A shop has a price that changes during the day. Which way?', 'A stored page with a signal when the price changes, or the price as a part read per request. In both cases the server checks the price again at checkout.'],
      ['SSG takes too long for 900,000 pages. What now?', 'Build the most visited pages only and let the others be made at their first visit, which is what ISR allows.'],
      ['How would you reduce the gap between visible and usable?', 'Send less JavaScript, keep parts without interaction on the server, and make important actions work as links or forms before the script arrives. Then measure on a slow phone.'],
      ['Is streaming the same as SSR?', 'It is SSR that sends the HTML in pieces. The frame arrives early and slow parts follow. Status and headers go with the first piece.'],
      ['What happens with ISR when the server is down?', 'Copies on a CDN can still be served and grow old. Pages that were never made cannot be served. A cache inside the dead server helps nobody.']
    ],
    quiz: [
      ['At which moment is the HTML of an SSG page made?', 'At build time.'],
      ['In the lab, why did the CSR page show its content last?', 'Three trips happen one after the other: the empty page, then the script, then the data.'],
      ['SSR had a first byte at 453 ms and SSG at 152 ms. What explains the difference?', 'SSR waited about 300 ms for the database before it could send anything.'],
      ['A stored page has a limit of one hour and was made three days ago. What does the next visitor get?', 'The three-day-old page, unless the system has a further limit such as `expire`. The visit starts a rebuild.'],
      ['What is hydration?', 'React in the browser runs the components again, matches them with the HTML from the server and attaches the handlers.'],
      ['Which header do you send with the tickets of one member?', '`Cache-Control: private, no-store`, so that no shared cache hands them to another person.'],
      ['The database is down. Which pages of the garden still work?', 'Those that were made before, the SSG pages and the stored ISR pages. The members part and never-built pages fail.']
    ],
    takeaways: [
      'CSR builds in the browser, SSR per request, SSG at build, ISR at build and later.',
      'First byte, first content and usable are three moments.',
      'Server HTML is visible before it is usable.',
      'ISR rebuilds only on a visit, and that visitor gets the old page.',
      'Test what a revalidation signal really does.',
      'Stored pages survive a failed database.',
      'Personal answers never go into a shared cache.',
      'Decide page by page.'
    ],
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
      good: [
        'CSR builds in the browser, SSR per request, SSG once at build, ISR serves the stored page and rebuilds behind the visitor. Choose per page.',
        'Visible is not usable, the first visitor after the limit gets the old page, and personal answers are `private, no-store`.'
      ],
      code: { lang: 'text', tags: ['architecture', 'rendering', 'seo'], src: '/hours    SSG\n/plants/* ISR + signal on save\n/in-bloom short ISR or SSR\n/members  shared frame + SSR part (private, no-store)' }
    }
  });
})();
