(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s = 'd-text d-small', bold = 'd-bold d-small';
  // One stepper frame: Berit's screen on the left, the one answer of the server on the right.
  const fr = (time, screen, pieces, note, k = 'd-dim') => `${T(12, 24, time, 'd-bold')}${T(176, 24, 'the screen of Berit', S + ' d-mid')}${T(530, 24, 'the answer of the server', S + ' d-mid')}
    <rect class="f-none" x="12" y="34" width="328" height="146" rx="8"/>
    ${screen.map(([c, t], i) => (t ? B(24, 44 + i * 44, 304, 36, c, [t, i === 1 ? 'd-bold' : 'd-text']) : '')).join('')}
    ${pieces.map(([c, a, b], i) => B(360, 34 + i * 38, 340, 32, c) + T(372, 55 + i * 38, a, bold) + T(688, 55 + i * 38, b, S + ' d-end')).join('')}${T(360, 206, note, k + ' d-mid')}`;
  // A time line with parts to scale: x0 190, 0.56 units for one millisecond.
  const tx = ms => 190 + ms * 0.56;
  const seg = (y, a, b, c, label) => `<rect class="${c}" x="${tx(a)}" y="${y}" width="${Math.max(3, tx(b) - tx(a))}" height="26" rx="3"/>${label ? T((tx(a) + tx(b)) / 2, y + 18, label, s + ' d-mid') : ''}`;
  const axis = (y0, y1) => [0, 200, 400, 600, 800].map(m => L(`M${tx(m)} ${y0} V${y1}`, '') + T(tx(m), y1 + 16, m + ' ms', S + ' d-mid')).join('');

  registerGuide('app-router-rendering', {
    schema: 2,
    id: 'app-router-rendering', track: 'next', order: 3, level: 'Medium',
    title: 'Rendering in the App Router: static, dynamic and streaming, and what decides which',
    concepts: ['nextjs', 'app router', 'rendering', 'streaming', 'suspense', 'partial prerendering'],
    verified: '2026-12-25',
    goal: 'A tidal swimming pool has a small web site: the opening rules, the tide table, the number of people in the water, and a greeting for season ticket holders. One day somebody adds the greeting, and every page is suddenly made anew for every visitor. Nothing warns the team. By the end of this guide you will be able to say which line decides how a page is rendered, put a waiting part in the right place, and stop such an accident before it is released.',
    question: [
      'Which lines make a route **dynamic**, and which only look as if they do?',
      'What changes with **Cache Components**, and what does the build then refuse?',
      'Where must a **Suspense boundary** be, so that the page does not wait?',
      'What happens to the **status code** when a page has begun to stream?'
    ],
    ask: [
      'How does Next.js **decide** whether a route is static or dynamic?',
      'We added a greeting to the **layout**, and the whole site became dynamic. Why, and how do you repair it?',
      'What is the difference between **`loading.js`** and your own `<Suspense>`?',
      'How do you make sure in **CI** that a page stays static?'
    ],
    plain: 'Which part of a page can be made before anybody asks, which part must wait for the visitor, and who decides that: you, or a line you did not notice?',
    expects: [
      'That you explain the rule by its reason: some values exist only **in a request**.',
      'That you know the older model decides for the **whole route**, and Cache Components for each **part**.',
      'That you read the marks of **`next build`** and do not guess.',
      'That you put the boundary **above the component that waits**.',
      'That you know a stream has already sent **status 200**.'
    ],
    words: [
      ['Static', 'Made before anybody asks, then sent to everybody.'],
      ['Dynamic', 'Made on the server for each request.'],
      ['Route', 'One address of the site, with its page and all the layouts around it.'],
      ['Prerender', 'Run the components before a visitor comes, and store the HTML.'],
      ['Request API', '`cookies()`, `headers()`, `searchParams` and `connection()`: things that need a real visitor.'],
      ['Segment config', 'An exported line such as `export const revalidate = 60` in a page or layout.'],
      ['Cache Components', 'The present caching model, switched on with `cacheComponents: true`.'],
      ['Static shell', 'The stored part of a page, with placeholders where something is still missing.'],
      ['Suspense boundary', 'The place of `<Suspense>` in the tree. What is inside may come later.'],
      ['Fallback', 'What a boundary shows while its content is not ready.'],
      ['Streaming', 'Sending one answer in several pieces, each as soon as it is ready.'],
      ['Status code', 'The number at the start of an answer: 200 is fine, 404 is not found.'],
      ['Prefetch', 'Load something for a link before it is clicked.'],
      ['CI', 'The automatic checks that run before a release.']
    ],
    prereqs: [
      ['nextjs-from-zero', 'pages, layouts, and `loading.js` as a file'],
      ['rendering-modes', 'what static, ISR and per request mean for a visitor'],
      ['use-hook-suspense', 'how `<Suspense>` works in React itself']
    ],
    analogy: {
      title: 'the board at the pool gate',
      paras: [
        'At the gate of the Penhallow tidal pool stands a board with the rules and the tide table, printed long before you came, with one empty window. When you arrive, somebody counts the swimmers and puts the number 23 into it. You read the rules at once and see the number a moment later. That is a **stored shell with a streamed part**.',
        'Now somebody wants the board to say "Hello, Berit". In the older way of working, one personal word means that the **whole board** is printed again for each visitor. In the new way you must cut a window for the word, or the printer refuses the job.'
      ]
    },
    figures: [
      {
        id: 'models', viewBox: '0 0 720 250', title: 'The unit of the decision',
        desc: 'Left, the older model: the page of today is one block. Greeting, tide and number are all made at each visit, because one of them needs the visitor. Right, Cache Components: the tide heading is stored in the shell. The greeting and the number are two windows, filled at each visit.',
        caption: 'Older model: **one** line decides for the whole route. Cache Components: each part is decided **alone**.',
        svg: `${T(176, 24, 'older model: the whole route', 'd-title d-mid')}${T(544, 24, 'Cache Components: each part', 'd-title d-mid')}${L('M360 10 V240')}
          <rect class="f-orange" x="16" y="38" width="320" height="196" rx="10"/>${T(176, 62, '/ is made at each visit', bold + ' d-mid')}${B(34, 74, 284, 40, 'f-none', 'Hello, Berit')}${B(34, 124, 284, 40, 'f-none', 'High tide at 05:48 and 18:14')}${B(34, 174, 284, 40, 'f-none', '23 people in the water')}
          <rect class="f-green" x="384" y="38" width="320" height="196" rx="10"/>${T(544, 62, 'the shell is stored', bold + ' d-mid')}${B(402, 74, 284, 40, 'f-orange', 'Hello, Berit')}${T(544, 149, 'High tide at 05:48 and 18:14', 'd-text d-mid')}${B(402, 174, 284, 40, 'f-orange', '23 people in the water')}`
      },
      {
        id: 'layout', viewBox: '0 0 720 300', title: 'One greeting in the layout, three pages',
        desc: 'A table of build marks for three pages: today, rules and one tide page. Older model without it: dynamic, static, static. Greeting in the layout, with or without Suspense: all three dynamic. Greeting fetched by the browser: dynamic, static, static again. Cache Components: greeting without a boundary, the build stops. Greeting in Suspense: all three are partly prerendered. Greeting fetched by the browser: partly prerendered, static, static.',
        caption: 'The marks come from seven builds of the same site. `/` shows the live number, so it is not static in any of them.',
        svg: `${T(420, 22, '/', 'd-bold d-mid')}${T(526, 22, '/rules', 'd-bold d-mid')}${T(642, 22, '/tides/2027-06-12', bold + ' d-mid')}
          ${[['Older model, no greeting', 'ƒ○●'], ['Older model, greeting in the layout', 'ƒƒƒ'], ['Older model, greeting in Suspense', 'ƒƒƒ'], ['Older model, the browser asks for it', 'ƒ○●'], ['Cache Components, no boundary', ''], ['Cache Components, greeting in Suspense', '◐◐◐'], ['Cache Components, the browser asks', '◐○○']].map(([t, m], i) => { const y = 34 + i * 37; return T(12, y + 20, t) + (m ? [...m].map((c, j) => B(372 + j * 110, y, 100, 30, c === 'ƒ' ? 'f-orange' : c === '◐' ? 'f-cyan' : 'f-green', [c, 'd-bold'])).join('') : B(372, y, 320, 30, 'f-red', 'the build stops')); }).join('')}`
      },
      {
        id: 'boundary', viewBox: '0 0 720 262', title: 'The same boundary in two places',
        desc: 'Two component trees. Left: the page Today itself waits 800 milliseconds for the number, and the Suspense boundary is inside it, below the wait. The first piece arrives after 829 milliseconds. Right: the boundary is above the component Swimmers, which waits. The first piece arrives after 28 milliseconds.',
        caption: 'React can show a fallback only for something that waits **below** the boundary.',
        svg: `${T(176, 22, 'the wait is above', 'd-bad d-mid')}${T(544, 22, 'the wait is below', 'd-good d-mid')}${L('M360 10 V252')}
          ${B(46, 34, 260, 50, 'f-red', ['Today', 'd-bold'], ['await getSwimmers()', 'd-mono d-small'])}${A('M176 84 V104')}${B(46, 106, 260, 40, 'f-grey', '&lt;Suspense&gt;')}${A('M176 146 V166')}${B(46, 168, 260, 40, 'f-grey', 'a paragraph, waits for nothing')}${T(176, 238, 'first piece: 829 ms', 'd-bad d-mid')}
          ${B(414, 34, 260, 50, 'f-green', ['Today', 'd-bold'], ['shows the heading', s])}${A('M544 84 V104')}${B(414, 106, 260, 40, 'f-cyan', '&lt;Suspense&gt;')}${A('M544 146 V166')}${B(414, 168, 260, 50, 'f-orange', ['Swimmers', 'd-bold'], ['await getSwimmers()', 'd-mono d-small'])}${T(544, 244, 'first piece: 28 ms', 'd-good d-mid')}`
      },
      {
        id: 'pieces', viewBox: '0 0 720 246', title: 'What the visitor has, and when',
        desc: 'Four time lines, drawn to scale, from 0 to about 830 milliseconds. No boundary: white until 830 milliseconds, then everything. loading.js: a loading text from 31 milliseconds, heading and number at 823. Own Suspense around the number: heading from 28, number at 828. Cache Components: the stored shell with the heading from 23, number at 826.',
        caption: 'The number comes at the same time in all four. The difference is what stands there **before** it.',
        svg: `${axis(14, 212)}${[['no boundary', [[0, 830, 'f-grey', 'nothing']]], ['loading.js', [[0, 31, 'f-grey'], [31, 823, 'f-yellow', 'only a loading text']]], ['own Suspense', [[0, 28, 'f-grey'], [28, 828, 'f-green', 'heading, number still missing']]], ['stored shell', [[0, 23, 'f-grey'], [23, 826, 'f-green', 'heading, number still missing']]]].map(([n, p], i) => { const y = 24 + i * 46; return T(12, y + 18, n, 'd-bold') + p.map(q => seg(y, q[0], q[1], q[2], q[3])).join('') + T(tx(840), y + 18, '23', 'd-good'); }).join('')}`
      },
      {
        id: 'click', viewBox: '0 0 720 290', title: 'After a click on a link',
        desc: 'Five time lines, drawn to scale, after a click with 200 milliseconds of network delay. Rules, static: complete after 6 milliseconds. Dynamic with loading.js: loading text after 8, content at 815. Dynamic with own Suspense only: the old page stays until 215, then the heading, number at 810. Dynamic without a boundary: the old page stays until 815. Cache Components, today: heading after 6, number at 814.',
        caption: 'Grey means that the **old page** is still there and nothing seems to happen.',
        svg: `${axis(14, 258)}${[['○ /rules', [[0, 6, 'f-green'], [6, 830, 'f-green', 'complete page']]], ['ƒ with loading.js', [[0, 8, 'f-grey'], [8, 815, 'f-yellow', 'only a loading text']]], ['ƒ own Suspense', [[0, 215, 'f-grey', 'old page'], [215, 810, 'f-green', 'heading, number missing']]], ['ƒ no boundary', [[0, 815, 'f-grey', 'old page']]], ['◐ stored shell', [[0, 6, 'f-grey'], [6, 814, 'f-green', 'heading, number still missing']]]].map(([n, p], i) => { const y = 24 + i * 46; return T(12, y + 18, n, 'd-bold') + p.map(q => seg(y, q[0], q[1], q[2], q[3])).join('') + (i ? T(tx(840), y + 18, '23', 'd-good') : ''); }).join('')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 222', title: 'One visit, one answer, several pieces',
      desc: 'Seven frames. The build stores the shell of the page. Berit opens the page. After 23 milliseconds the shell arrives with status 200. Two questions run at the same time. After 325 milliseconds the greeting arrives, after 826 the number of swimmers, and after 830 the answer ends.',
      svg: `<g class="step-frame" data-caption="Step 1: the build. Next.js runs the page without any visitor. It keeps the heading, and at each boundary it stops and keeps the fallback. This is the shell.">${fr('next build', [['f-grey', 'Season tickets'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-grey', 'Counting swimmers…']], [['f-green', 'the shell', 'stored']], 'nobody has asked yet')}</g>
        <g class="step-frame" data-caption="Step 2: Berit opens the page. The browser sends the cookie ticket=berit. The screen is still white.">${fr('0 ms', [], [['f-grey', 'request for /', 'cookie: ticket=berit']], 'one request, and it will be the only one for this HTML')}</g>
        <g class="step-frame" data-caption="Step 3: after 23 ms the shell arrives. The status line has gone out with it, so it is 200 from now on, whatever happens later.">${fr('23 ms', [['f-grey', 'Season tickets'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-grey', 'Counting swimmers…']], [['f-green', 'status 200 and the shell', '23 ms']], 'the heading can be read')}</g>
        <g class="step-frame" data-caption="Step 4: behind the shell, the server renders the two windows. Both questions run at the same time, because neither component stands above the other: 300 ms for the ticket, 800 ms for the swimmers.">${fr('about 25 ms', [['f-grey', 'Season tickets'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-grey', 'Counting swimmers…']], [['f-green', 'status 200 and the shell', '23 ms'], ['f-orange', 'whose ticket is this?', 'takes 300 ms'], ['f-orange', 'how many swimmers?', 'takes 800 ms']], 'the answer stays open')}</g>
        <g class="step-frame" data-caption="Step 5: after 325 ms the greeting is ready. It arrives as hidden HTML at the end of the same answer, with a small script that puts it in the place of its fallback.">${fr('325 ms', [['f-orange', 'Hello, Berit'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-grey', 'Counting swimmers…']], [['f-green', 'status 200 and the shell', '23 ms'], ['f-orange', 'the greeting', '325 ms'], ['f-orange', 'how many swimmers?', 'still open']], 'the faster part did not wait for the slower one')}</g>
        <g class="step-frame" data-caption="Step 6: after 826 ms the number arrives in the same way.">${fr('826 ms', [['f-orange', 'Hello, Berit'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-orange', '23 people in the water']], [['f-green', 'status 200 and the shell', '23 ms'], ['f-orange', 'the greeting', '325 ms'], ['f-orange', 'the number', '826 ms']], 'the page is complete')}</g>
        <g class="step-frame" data-caption="Step 7: after 830 ms the answer ends. If the counting had failed at 826 ms, the error would sit inside a page with status 200.">${fr('830 ms', [['f-orange', 'Hello, Berit'], ['f-green', 'High tide at 05:48 and 18:14'], ['f-orange', '23 people in the water']], [['f-green', 'status 200 and the shell', '23 ms'], ['f-orange', 'the greeting', '325 ms'], ['f-orange', 'the number', '826 ms'], ['f-grey', 'end of the answer', '830 ms']], 'one answer, four moments', 'd-good')}</g>`
    }],
    bigPicture: [
      'You do not tell Next.js "make this page static". During `next build` it simply **runs your components without a visitor**. If they finish, the HTML can be stored. If they ask for something that only a visitor has, it cannot.',
      { figure: 'models' },
      'Then the older model gives up the whole route. Cache Components keeps everything that was finished, and wants you to mark the rest.'
    ],
    stepsIntro: ['Corin looks after the pool site. It was built in both models with **Next.js 16.5.3** (Turbopack) and React 19.3.1 on Node 26. The counting machine at the gate needs 800 ms, the ticket list 300 ms. Times are the middle of several runs of `next start` on one computer. When to **want** which mode is the subject of "CSR, SSR, SSG and ISR: which and when?". Here we look at what **decides** it.'],
    steps: [
      {
        title: 'read the marks, and know what tips a route',
        body: [
          'We made one small page for each cause and built them in the older model. The table at the end of `next build` has a mark for each route: `○` static, `●` static from a list, `ƒ` dynamic.',
          { table: { title: 'Lines that gave the mark ƒ (older model)', head: ['Line in the page', 'Why it cannot be made earlier'], rows: [['`await cookies()`, `await headers()`', 'They belong to one request'], ['`await searchParams`', 'The part after `?` is known only when somebody asks'], ['`await connection()`', 'It means: wait for a visitor'], ['`fetch(url, { cache: \'no-store\' })` or `next: { revalidate: 0 }`', 'You forbid a stored answer'], ['`export const dynamic = \'force-dynamic\'` or `revalidate = 0`', 'You order it'], ['`[day]` without `generateStaticParams`', 'The build does not know the days']] } },
          'The mark belongs to the **route**: the page, every layout above it, and every component that is rendered. One such line anywhere is enough. It does not help to put it in `try` and `catch`, or inside `<Suspense>`: both probes were still `ƒ`.'
        ]
      },
      {
        title: 'throw away the wrong beliefs',
        body: [
          'These lines are often blamed, and all of them gave `○`:',
          { table: { title: 'Lines that did not tip the route (older model)', head: ['Line', 'What really happens'], rows: [['`\'use client\'` with `useState`', 'Client components are prerendered too'], ['`searchParams` in the signature, never awaited', 'Only reading it counts'], ['A component with `cookies()` that is not rendered', 'Next.js runs code, it does not search the text'], ['A server action that reads a cookie', 'It runs later, in its own request'], ['`loading.js` alone', 'A fallback is not a reason'], ['`new Date()`, `Math.random()`', 'Static: the time of the **build** stays in the page'], ['`fetch(url)` without options, or a database call', 'Static: the answer of the build stays in the page']] } },
          'The last two rows are the opposite accident. Corin first wrote the page with a plain `fetch` to the counting machine. The build asked it once, and the site said "23 people in the water" day and night. No warning, only `○` in the table. In `next dev` it had looked right, because pages are rendered at each request there.',
          'So **an uncached request is not automatically dynamic** in the older model. If the value must be live, say it: `cache: \'no-store\'` for a `fetch`, or `await connection()` before a database call.',
          '`useSearchParams` in a client component does not tip the route, but it needs a boundary. Without one the build stops.'
        ]
      },
      {
        title: 'learn the new rule: finished, stored, or behind a boundary',
        body: [
          'With `cacheComponents: true`, live data is no longer frozen in silence. When the prerender meets something that waits for a request or for the network, there are two ways out: store it with `\'use cache\'`, or put it behind `<Suspense>`. If you do neither, the build stops. This is what it says about a cookie in the layout without a boundary:',
          { callout: { kind: 'warn', paras: ['`Error: Route "/rules": Next.js encountered uncached or runtime data during prerendering.`', 'The text goes on: "`fetch(...)`, `cookies()`, `headers()`, `params`, `searchParams`, or `connection()` accessed outside of `<Suspense>` prevents the route from being prerendered, blocking the page load and leading to a slower user experience." Then it names three repairs: **[stream]**, **[cache]** and **[block]**. The last one is `export const instant = false`, which makes the route `ƒ`.'] } },
          { table: { title: 'The same line in both models', head: ['Line', 'Older model', 'Cache Components, no boundary', 'Inside `<Suspense>`'], rows: [['`cookies()`, `searchParams`, `connection()`', '`ƒ`', 'Build stops', '`◐`'], ['plain `fetch(url)`', '`○`, frozen', 'Build stops', '`◐`'], ['`fetch` in a `\'use cache\'` function', 'not available', '`○`', '`○`'], ['`new Date()`', '`○`, frozen', 'Build stops', 'Build stops'], ['`dynamic`, `dynamicParams`, `revalidate`', 'Work', 'Not allowed', 'Not allowed']], note: '◐ means: a stored shell with parts that are streamed at each visit.' } },
          'For `new Date()` a boundary alone is not enough, because the build cannot know that you want the time of the visit. Write `await connection()` before it, inside the boundary, and the mark is `◐`.',
          '`next build --debug-prerender` adds the file and line to the error. How long stored data lives is the subject of the guide "Caching and revalidation in Next.js 16".'
        ]
      },
      {
        title: 'find the accident in the layout, and repair it',
        body: [
          'In spring Corin added `<Greeting />` to the root layout. It reads the ticket cookie and says "Hello, Berit". The build passed. But the layout is part of **every** route, so now even the rules were made anew at each visit and sent with `no-store`.',
          { figure: 'layout' },
          'Look at the third row. Many people advise `<Suspense>` around the greeting, so that the rest stays static. In the older model that is **not true**: the page is still `ƒ`. In the new model it is half true: the shell is stored, but every page becomes `◐`. The server still works at each visit, and the answer still says `no-store`.',
          'The repair that brings `○` back is to take the visitor **out of the HTML**. The greeting becomes a small client component, which asks `/api/ticket` after the page is there. The price: one more request, and a name that comes later. For a page that is personal anyway, streaming from the server is better.',
          'To find such a line, compare the build table with the one of the last release. If **many** routes changed at once, look in the layouts first. For one route, add `export const dynamic = \'error\'` for a moment. The build then stops and names the cause: "because it used `cookies()`".'
        ]
      },
      {
        title: 'put the boundary above the wait',
        body: [
          'A `<Suspense>` helps only if the component that waits is **inside** it. When the page itself awaits, React has not even reached the boundary that the page returns.',
          { figure: 'boundary' },
          'So move the `await` into a small component, and wrap that component. A file `loading.js` is the same thing, done by Next.js: one boundary around the whole page. But it hides everything, also the heading that was ready long ago. And it does not cover the layout beside it: with Cache Components, a cookie in the layout stopped the build although the page had a `loading.js`.',
          { figure: 'pieces' },
          'Use `loading.js` for a page where nothing is ready early, and your own boundaries where something is. Give the fallback the size of the content, or the page jumps.',
          { stepper: 'visit' }
        ]
      },
      {
        title: 'decide about unknown days before the first piece leaves',
        body: [
          '`/tides/[day]` lists two days in `generateStaticParams`, so the build makes these two pages. In the older model every other day is made at its first visit and then stored. An empty list `[]` means "store all of them, but build none", and `export const dynamicParams = false` means "404 for all others". With Cache Components the list must have at least one entry, and `dynamicParams` is refused.',
          'What if somebody asks for a day without a tide table? The page calls `notFound()`. But a status code travels in front of the first piece and cannot be called back:',
          { table: { title: 'A day that does not exist, first visit', head: ['Page', 'First piece', 'Status'], rows: [['Older model, no boundary', '227 ms', '**404**'], ['Older model, with `loading.js`', '28 ms', '**200**, and `noindex` at 230 ms'], ['Cache Components', 'status at 20 ms, HTML at 227 ms', '**200** with `noindex`; 404 from the second visit'], ['Cache Components, `ensureStatic`', '292 ms', '**404**']] } },
          'The visitor sees the not-found page each time, and `noindex` keeps it out of search engines. But a script that reads only the status believes that all is well. `redirect()` inside a boundary became status 200 with a `<meta>` refresh, not a real 307. An error after the first piece is status 200 as well, and `error.js` takes over in the browser.',
          'So if the status matters, decide "exists or not" **before** the first boundary. With Cache Components that is not enough: our tides page had no boundary at all, and the 200 still left first. `ensureStatic`, which you meet in the next step, made the server wait.'
        ]
      },
      {
        title: 'test the click, and guard the result in CI',
        body: [
          'Many page changes are clicks, not first visits. In a production build, `<Link>` loads something in advance when it becomes visible. For a static route that is the page. For a dynamic one in the older model it is only the part up to `loading.js`.',
          { figure: 'click' },
          'Here `loading.js` wins: with your own `<Suspense>` alone, the first visit is good, but after a click nothing moves for 215 ms. With both, the loading text came after 9 ms and the heading after 315 ms: once a loading text is shown, React keeps it for about 0.3 s, so that nothing flickers. With Cache Components and `partialPrefetching: true`, the shell is there at once. What the browser keeps for the way back is the subject of "Make back/forward instant".',
          'Last, make sure that nobody repeats the accident. Three guards, from the source to the running site:',
          { list: ['**Cache Components:** `export const ensureStatic = \'navigation\'` in the page (new in 16.4). With the greeting in the layout, the build stopped: "encountered uncached or runtime data on a route that must be fully static".', '**Older model:** `export const dynamic = \'error\'`. It stops the build for a cookie. It does **not** find a plain `fetch`: that probe was built as `○`.', '**Both:** a script that visits the built site with a cookie and reads `Cache-Control`. It also sees what a proxy or a header rule did.'] },
          { callout: { kind: 'version', paras: ['Do not read `.next/prerender-manifest.json` for this. In 16.5.3 its field `renderingMode` said `PARTIALLY_STATIC` for fully static pages too.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order for an interview' },
      { ordered: ['Say which model the project uses.', 'Read the mark of the route in `next build`.', 'Look for the line: first the layouts, then the page, then its components.', 'Decide for this part: store it, stream it, or let the browser ask.', 'Put the boundary above the wait, and settle the status before it.', 'Add a guard, so that the answer stays true.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: a promise with an owner, failures inside a 200, the whole way to the browser, and a calm move to the new model.',
    staffPoints: [
      { title: 'Make "static" a written promise', body: [
        'Everybody can change the layout, so everybody can break every page. I would write down which routes must be static, put the guard into those pages, and let the check fail with the name of the route.',
        { callout: { kind: 'staff', paras: ['Say why it matters in numbers of the product. For the pool: on the first hot Saturday everybody opens the rules. As a dynamic page, that is one server render for each visitor.'] } }
      ] },
      { title: 'Watch for errors that say 200', body: [
        'With streaming, a graph of status codes stays green while the counting machine is down. So report errors from the server render and from `error.js`, and count how often a visitor saw only the fallback.'
      ] },
      { title: 'Check the whole way, not only Next.js', body: [
        'A proxy that collects the answer before it passes it on turns streaming back into waiting. The documentation says that nginx does this by default, and shows the header `X-Accel-Buffering: no` against it. So run the script with the pieces against the public address.'
      ] },
      { title: 'Move to Cache Components with a list', body: [
        'The switch is for the whole project, and the build then stops at each open question. Each stop is a decision that nobody had made. `instant = false` is the way to postpone a route. I would keep those routes in a list with owners, or the exception becomes the rule.'
      ] }
    ],
    walks: [
      { label: 'The probes and the real build table', lang: 'text',
        code: `// app/t/cookies/page.js: one small page for each cause
import { cookies } from 'next/headers';

export default async function P() {
  const c = await cookies();
  return <p>{c.get('ticket')?.value}</p>;
}

$ next build        (older model, some lines left out)

Route (app)                      Revalidate  Expire
├ ƒ /t/connection
├ ƒ /t/cookies
├ ○ /t/cookies-notrendered
├ ƒ /t/cookies-suspense
├ ƒ /t/cookies-trycatch
├ ○ /t/date-random
├ ○ /t/fetch-plain
├ ○ /t/fetch-revalidate60                1m      1y
├ ƒ /t/force-dynamic
├ ƒ /t/headers
├ ○ /t/loading-only
├ ƒ /t/nostore
├ ƒ /t/revalidate0
├ ƒ /t/searchparams
├ ○ /t/searchparams-declared
├   /t/slug-listed/[slug]
│ ├ ● /t/slug-listed/a
│ └ ● /t/slug-listed/b
├ ƒ /t/slug-none/[slug]`,
        notes: [
          'Each page has only the line in its name. `cookies-notrendered` contains a component with `cookies()`, but never shows it.',
          '`date-random` and `fetch-plain` are static. Their values were fixed by the build.',
          '`slug-listed` has two entries in `generateStaticParams`, `slug-none` has no such function.',
          '`1m` and `1y`: how long the stored page is good, and when it is thrown away.'
        ] },
      { label: 'The greeting: before, and the repair', lang: 'jsx',
        code: `// app/layout.js: before, one line for the whole site
import Link from 'next/link';
import { Greeting } from './greeting';

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/">Today</Link> <Link href="/rules">Rules</Link> <Greeting /></nav>
        {children}
      </body>
    </html>
  );
}

// app/greeting.js: the only part of the frame that needs a visitor
import { cookies } from 'next/headers';
import { getTicket } from '@/lib/pool';

export async function Greeting() {
  const id = (await cookies()).get('ticket')?.value;
  const ticket = id && await getTicket(encodeURIComponent(id));
  return <span>{ticket ? \`Hello, \${ticket.name}\` : 'Season tickets'}</span>;
}

// app/greeting.js: the browser asks after the page is there
'use client';
import { useEffect, useState } from 'react';

export function Greeting() {
  const [name, setName] = useState(null);
  useEffect(() => {
    fetch('/api/ticket')
      .then(res => (res.ok ? res.json() : null))
      .then(ticket => setName(ticket?.name ?? null), () => {});
  }, []);
  return <span>{name ? \`Hello, \${name}\` : 'Season tickets'}</span>;
}

// app/api/ticket/route.js: one small answer for one person
import { cookies } from 'next/headers';
import { getTicket } from '@/lib/pool';

export async function GET() {
  const id = (await cookies()).get('ticket')?.value;
  const ticket = id && await getTicket(encodeURIComponent(id));
  if (!ticket) return Response.json({}, { status: 401 });
  return Response.json({ name: ticket.name });
}`,
        notes: [
          'The first two files are the accident. The layout looks innocent: the cookie is one file away.',
          'The third file **replaces** the second. The layout does not change.',
          'Marks before: `ƒ /`, `ƒ /rules`, `ƒ /tides/[day]`. After: `ƒ /`, `○ /rules`, `● /tides/2027-06-12`.',
          'The cookie here is a short name, which is enough for a test. A real site checks a signed session in the route handler.',
          'If the request fails, the text "Season tickets" stays. For a greeting that is enough.'
        ] },
      { label: 'Cache Components: today at the pool', lang: 'jsx',
        code: `// lib/pool.js: three questions, each with its own rule
import { cacheLife } from 'next/cache';

async function ask(path) {
  const res = await fetch(process.env.GATE_URL + path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(\`the pool answered \${res.status}\`);
  return res.json();
}

export async function getTides(day) {            // the same for everybody, known long before
  'use cache';
  cacheLife('days');
  return ask(\`/tides/\${day}\`);
}

export const getSwimmers = () => ask('/swimmers');        // must be true now: 800 ms
export const getTicket = id => ask(\`/tickets/\${id}\`);     // one person: 300 ms

// app/page.js: today at the pool
import { Suspense } from 'react';
import { getSwimmers, getTides } from '@/lib/pool';

const TODAY = '2027-06-12';                      // fixed, so that every test sees the same day

async function Swimmers() {
  const { now } = await getSwimmers();
  return <p>{now} people in the water</p>;
}

export default async function Today() {
  const tides = await getTides(TODAY);
  return (
    <main>
      <h1>High tide at {tides.high.join(' and ')}</h1>
      <Suspense fallback={<p>Counting swimmers…</p>}>
        <Swimmers />
      </Suspense>
    </main>
  );
}`,
        notes: [
          '`getTides` is stored, so the page may await it above the boundary. The build finishes that part.',
          '`getSwimmers` is not stored. It is awaited in `Swimmers`, below the boundary.',
          'Without the `<Suspense>` the build stops with the error of step 3.',
          'The mark is `◐ /`, with `1d` and `1w` from `cacheLife(\'days\')`.'
        ] },
      { label: 'Two scripts: when do the pieces come, and is it still static?', lang: 'js',
        code: `// chunks.mjs: when does which piece of the page arrive?
const [url, cookie = '', agent = 'Mozilla/5.0'] = process.argv.slice(2);
const words = ['High tide at', 'Counting swimmers', 'people in the water', 'Season tickets', 'Hello, Berit', 'noindex'];

const start = performance.now();
const ms = () => String(Math.round(performance.now() - start)).padStart(5) + ' ms';
const res = await fetch(url, { headers: { cookie, 'user-agent': agent, 'accept-encoding': 'identity' } });
console.log(ms(), 'status', res.status, res.headers.get('cache-control'));

const decoder = new TextDecoder();
for await (const piece of res.body) {
  const text = decoder.decode(piece, { stream: true }).replace(/<!--.*?-->/g, '').replace(/<script>self\\.__next_f[\\s\\S]*?<\\/script>/g, '');
  console.log(ms(), String(piece.length).padStart(6) + ' bytes', words.filter(w => text.includes(w)).join(' | '));
}
console.log(ms(), 'end');

// check-static.mjs: these pages must come from the store, or the release stops
const site = process.argv[2] ?? 'http://localhost:3000';
const mustBeStored = ['/rules', '/tides/2027-06-12', '/tides/2027-06-13'];
let failed = 0;

for (const path of mustBeStored) {
  const res = await fetch(site + path, { headers: { cookie: 'ticket=berit' } });
  const rule = res.headers.get('cache-control') ?? '';
  const stored = res.status === 200 && rule.includes('s-maxage') && !rule.includes('no-store');
  if (!stored) failed++;
  console.log(\`\${stored ? 'ok  ' : 'FAIL'} \${path}  \${res.status}  \${rule}\`);
}
process.exit(failed ? 1 : 0);`,
        notes: [
          '`node chunks.mjs http://localhost:3000/ ticket=berit` printed `22 ms status 200`, `22 ms 1166 bytes High tide at | Counting swimmers | Season tickets`, `328 ms 987 bytes Hello, Berit` and `827 ms 97 bytes people in the water`, with some smaller pieces between.',
          'The second script printed `FAIL /rules  200  private, no-cache, no-store, …` before the repair and ended with 1. After it: `ok   /rules  200  s-maxage=31536000`, and 0.',
          'In CI: `next build`, start `next start` in the background, wait until it answers, run the script.'
        ] }
    ],
    demos: [
      {
        title: 'What will the build say?',
        intro: 'Put one line into the pool site and build it. The answers are those of real builds with Next.js 16.5.3.',
        markup: `<div class="demo-controls"><label>Model <select class="rb-model"><option value="old">older model</option><option value="cc">Cache Components</option></select></label><label>Line <select class="rb-line"><option value="cookies">await cookies()</option><option value="search">await searchParams</option><option value="connection">await connection()</option><option value="plain">fetch, no options</option><option value="nostore">fetch with no-store</option><option value="usecache">fetch in a 'use cache' function</option><option value="date">new Date()</option><option value="state">'use client' and useState</option></select></label></div>
          <div class="demo-controls"><label>Place <select class="rb-place"><option value="page">the page /rules</option><option value="layout">the root layout</option></select></label><label class="rb-check"><input type="checkbox" class="rb-susp"> inside &lt;Suspense&gt;</label></div>
          <div class="demo-stage"><p class="rb-mark"></p><p class="rb-who"></p></div><p class="demo-readout rb-read" aria-live="polite"></p>`,
        css: '.demo-controls .rb-check{flex-direction:row;align-items:center}.rb-mark{font-family:ui-monospace,Menlo,monospace;font-size:1.15em;font-weight:700;margin:0 0 .4em}.rb-mark.is-good{color:#4ade80}.rb-mark.is-mid{color:#67e8f9}.rb-mark.is-dyn{color:#fdba74}.rb-mark.is-bad{color:#f87171}:root[data-theme="light"] .rb-mark.is-good{color:#166534}:root[data-theme="light"] .rb-mark.is-mid{color:#155e75}:root[data-theme="light"] .rb-mark.is-dyn{color:#9a3412}:root[data-theme="light"] .rb-mark.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = q => root.querySelector(q);
          function draw() {
            const old = $('.rb-model').value === 'old', line = $('.rb-line').value, layout = $('.rb-place').value === 'layout', susp = $('.rb-susp').checked;
            const request = ['cookies', 'search', 'connection'].includes(line);
            let mark, cls, text;
            if (line === 'search' && layout) { mark = 'not possible'; cls = 'is-bad'; text = 'A layout gets no searchParams. Only a page does.'; }
            else if (old && line === 'usecache') { mark = 'build stops'; cls = 'is-bad'; text = 'The build asks you to enable the feature flag cacheComponents first.'; }
            else if (line === 'state') { mark = '○ static'; cls = 'is-good'; text = 'Client components are prerendered as well. State changes nothing about it.'; }
            else if (line === 'usecache') { mark = '○ static'; cls = 'is-good'; text = 'The answer is stored, so the prerender can finish. A boundary is not needed.'; }
            else if (old && (request || line === 'nostore')) { mark = 'ƒ dynamic'; cls = 'is-dyn'; text = (request ? 'The value exists only in a request.' : 'You forbid a stored answer.') + (susp ? ' The boundary lets the page stream, but the mark stays.' : ' The older model gives up the whole route.'); }
            else if (old) { mark = '○ static'; cls = 'is-good'; text = 'Careful: the ' + (line === 'date' ? 'time' : 'answer') + ' of the build is now fixed in the page. If it must be live, this is a bug without a message.'; }
            else if (line === 'date') { mark = 'build stops'; cls = 'is-bad'; text = 'An unstable value while prerendering. ' + (susp ? 'The boundary alone is not enough: write await connection() before it.' : 'Store it, or make it wait for the visitor behind a boundary.'); }
            else if (susp) { mark = '◐ partly prerendered'; cls = 'is-mid'; text = 'The shell with the fallback is stored. This part is made at each visit.'; }
            else { mark = 'build stops'; cls = 'is-bad'; text = 'Uncached or runtime data during prerendering, outside of Suspense.'; }
            const m = $('.rb-mark'); m.textContent = mark; m.className = 'rb-mark ' + cls;
            $('.rb-who').textContent = mark === 'not possible' ? 'Choose the page.' : layout ? 'This is true for every page under the layout.' : 'This is true for /rules only.';
            $('.rb-read').textContent = text;
          }
          ['.rb-model', '.rb-line', '.rb-place', '.rb-susp'].forEach(q => $(q).addEventListener('change', draw));
          draw();
        },
        read: 'Choose `await cookies()` in the root layout and tick the box: in the older model the mark stays `ƒ` for every page. Then choose the plain fetch: the older model freezes it without a word, and Cache Components stops the build. `new Date()` stops the new build even inside a boundary.'
      },
      {
        title: 'Where does the boundary go?',
        intro: 'A page in the older model: the heading is ready at once, the number takes time. The bars follow a simple calculation close to the measured times: 28 ms for a first piece, 200 ms of network after a click.',
        markup: `<div class="demo-controls"><label>Boundary <select class="wb-where"><option value="none">none</option><option value="load">loading.js</option><option value="own">own, around the number</option><option value="inside">own, but the page itself awaits</option></select></label><label>The visitor <select class="wb-how"><option value="visit">opens the address</option><option value="click">clicks a link</option></select></label></div>
          <div class="demo-controls"><label>Counting takes <input type="range" class="wb-slow" min="100" max="2000" step="100" value="800"> <span class="wb-ms"></span></label></div>
          <div class="demo-stage"><div class="wb-rows"></div><p class="wb-status"></p></div><p class="demo-readout wb-read" aria-live="polite"></p>`,
        css: '.wb-row{display:grid;grid-template-columns:8.5em 1fr 5.5em;gap:.6em;align-items:center;margin:.35em 0}.wb-track{height:14px;border-radius:4px;background:rgba(127,127,127,.22)}.wb-bar{height:14px;border-radius:4px;background:#fbbf24}.wb-row.is-first .wb-bar{background:#38bdf8}:root[data-theme="light"] .wb-bar{background:#b45309}:root[data-theme="light"] .wb-row.is-first .wb-bar{background:#0369a1}@media (max-width:520px){.wb-row{grid-template-columns:1fr 5em}.wb-track{grid-column:1/-1;order:3}}',
        js(root, G) {
          const $ = q => root.querySelector(q);
          function draw() {
            const where = $('.wb-where').value, click = $('.wb-how').value === 'click', slow = Number($('.wb-slow').value);
            const ready = click ? Math.max(200, slow) + 15 : slow + 28, piece = click ? 215 : 28;
            const waits = where === 'none' || where === 'inside';
            const first = waits ? ready : where === 'load' && click ? 8 : piece;
            const heading = where === 'own' ? piece : ready;
            $('.wb-ms').textContent = slow + ' ms';
            G.put($('.wb-rows'), [['First change', first, true], ['Heading', heading], ['Number', ready]].map(([name, ms, f]) => G.el('div', { class: 'wb-row' + (f ? ' is-first' : '') },
              G.el('span', {}, name), G.el('div', { class: 'wb-track' }, G.el('div', { class: 'wb-bar', style: 'width:' + Math.max(1, ms / 2028 * 100) + '%' })), G.el('span', {}, ms + ' ms'))));
            $('.wb-status').textContent = click ? 'After a click there is no page status to look at.' : waits ? 'If the page then calls notFound(): status 404, nothing has been sent yet.' : 'If the slow part then calls notFound(): status 200, it has already been sent.';
            $('.wb-read').textContent = where === 'none' ? 'Everything waits for the slowest part.'
              : where === 'inside' ? 'The same times as without a boundary: the wait is above it.'
              : where === 'load' ? (click ? 'The loading text was prefetched, so the click is answered at once. The heading waits with the number.' : 'Something is there early, but the heading is hidden behind the loading text.')
              : (click ? 'The heading does not wait for the number, but the click waits for the network first.' : 'The heading is there early. Only the number waits.');
          }
          ['.wb-where', '.wb-how'].forEach(q => $(q).addEventListener('change', draw)); $('.wb-slow').addEventListener('input', draw);
          draw();
        },
        read: 'With "none" and with "the page itself awaits" the bars are the same: that boundary does nothing. For a first visit, your own boundary wins. For a click, `loading.js` gives the first change, but only your own boundary shows the heading early.'
      }
    ],
    mistakes: [
      { wrong: 'The page is dynamic because it has `\'use client\'`.', right: 'Client components are prerendered too. Look for a line that needs the request.' },
      { wrong: 'I use `fetch` without a cache option, so the number is live.', right: 'In the older model such a page is static, and the number is from the build. Add `cache: \'no-store\'`.' },
      { wrong: 'I put the cookie part in `<Suspense>`, so the rest is static.', right: 'Older model: the whole route stays `ƒ`. Cache Components: the shell is stored, but the route is `◐`, not `○`.' },
      { wrong: 'There is a `<Suspense>` in the page, so it streams.', right: 'Only if the waiting component is **inside** it. An `await` in the page itself is above it.' },
      { wrong: 'Unknown days give a 404, I call `notFound()`.', right: 'After the first piece the status is 200. Check before the first boundary.' },
      { wrong: 'I tested it in `next dev`, it is dynamic.', right: 'In development pages are rendered at each request. Only `next build` shows the decision.' },
      { wrong: 'The build stops, so I write `instant = false`.', right: 'That gives the stored shell away. First ask: can this part be stored, or can it wait behind a boundary?' }
    ],
    say: [
      'Next.js runs the page in the build without a visitor. If it finishes, the route is static. Cookies, headers, searchParams, connection, a no-store fetch or a config line make it dynamic. The build table shows it.',
      'In the older model the decision is for the whole route, and Suspense does not change it. With Cache Components it is for each part: finished parts are the shell, stored data needs use cache, and everything else must be behind Suspense, or the build stops.',
      'The boundary must be above the component that waits. loading.js is one boundary around the page, and it also answers a click at once. My own boundaries let the heading come early. After the first piece, the status is fixed at 200.',
      'If a whole site becomes dynamic, I look in the layout. I let the browser ask for the personal bit, and add a guard: ensureStatic or dynamic error, and a script that reads the headers of the built site.'
    ],
    follow: [
      ['Is a dynamic page slow?', 'Not by itself: with a good boundary the first piece came after 28 ms, almost like the stored shell on the same computer. But the server works for each visitor, and no shared cache helps.'],
      ['Would you always use Cache Components?', 'For a new project yes: it does not freeze live data in silence, and one page can mix stored and live parts. For an old project I would first count the build errors.'],
      ['Why not stream the greeting instead of a client component?', 'In a project with Cache Components that is a good choice when most pages have personal parts anyway. If the public pages should come from a CDN as complete files, one streamed word in the layout is too expensive.'],
      ['Do search engines get the streamed parts?', 'They are in the same HTML answer. Next.js also knows some robots by name. With the name of the Twitter robot, our page came without the stored shell: the first piece after 230 ms, the number later in the same answer.'],
      ['What is wrong with one big boundary around everything?', 'Then nothing useful is in the shell. The build passes, and the visitor looks at a loading text for as long as before.']
    ],
    quiz: [
      ['A page has `cookies()` inside `try` and `catch`. Static or dynamic in the older model?', 'Dynamic. The build notices the call, whether you catch something or not.'],
      ['The table says `○` for a page with the number of swimmers. Good news?', 'No. A live number in a static page is frozen. It must be `no-store`, or come from the browser.'],
      ['After a pull request all routes are `ƒ`. Where do you look first?', 'In the root layout and the components it renders. It is part of every route.'],
      ['With Cache Components you write `<Suspense><p>{new Date().toISOString()}</p></Suspense>`. What does the build do?', 'It stops. Put it into a component that first does `await connection()`, inside the boundary.'],
      ['`/tides/2031-01-01` answers with 200 and shows the not-found page. Why?', 'The answer had already begun. The status goes out first, and `notFound()` came later.'],
      ['The first visit streams well, but after a click nothing happens for 200 ms. What is missing?', 'In the older model a `loading.js`. Its fallback is prefetched, the one of your own boundary is not.'],
      ['Two parts of a page need 300 and 800 ms. When is the page complete?', 'After about 800 ms if each has its own component and boundary. After about 1,100 ms if one component awaits both, one after the other.']
    ],
    takeaways: [
      'The build runs your page without a visitor. What needs a visitor decides.',
      'Older model: one line tips the whole route, also from a layout, also inside Suspense.',
      'Older model: a plain fetch or `new Date()` is frozen, without a warning.',
      'Cache Components: store it, or put it behind a boundary, or the build stops.',
      'The boundary belongs above the component that waits.',
      '`loading.js` answers the click, your own boundaries show the content early.',
      'The status goes out with the first piece. Decide 404 and redirects before it.',
      'Guard static pages in the build and with a script on the running site.'
    ],
    related: ['rendering-modes', 'caching-revalidation-next16', 'use-hook-suspense', 'instant-back-forward', 'gssp-to-app-router'],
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
      good: [
        'Next.js prerenders a route unless it needs the request or data that you forbid to store. In the older model one such line makes the whole route dynamic. With Cache Components it must be behind Suspense, and the rest is a stored shell.',
        'Put the Suspense boundary above the component that waits. After the first piece the status is fixed at 200, so decide about 404 and redirects before it.'
      ],
      code: { lang: 'jsx', tags: ['nextjs', 'streaming', 'suspense'], src: "async function Swimmers() {              // the wait is in here\n  const { now } = await getSwimmers();\n  return <p>{now} people in the water</p>;\n}\n\nexport default async function Today() {\n  const tides = await getTides(TODAY);   // stored with 'use cache'\n  return (\n    <main>\n      <h1>High tide at {tides.high.join(' and ')}</h1>\n      <Suspense fallback={<p>Counting swimmers…</p>}>\n        <Swimmers />\n      </Suspense>\n    </main>\n  );\n}" }
    }
  });
})();
