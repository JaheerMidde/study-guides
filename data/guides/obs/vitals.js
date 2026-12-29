(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('vitals', {
    schema: 3,
    id: 'vitals',
    track: 'obs',
    order: 2,
    level: 'Medium',
    title: 'What are Core Web Vitals?',
    concepts: ['performance', 'monitoring'],
    verified: '2026-12-29',
    goal: 'After this guide you can say what the three Core Web Vitals measure, take a bad number apart into its pieces, and repair the right piece.',
    ask: ['Do the numbers come from **real visits** or from a test?', 'Which **page**, and which devices?', 'Is it the 75th percentile or an average?', 'Is it an app that changes pages without loading?', 'What has changed since the number was still good?'],
    plain: '"Our LCP is 4.1 seconds. What do you do?" Many people begin at once with smaller pictures. A good answer begins with a question: **where** do these 4.1 seconds go?',
    start: {
      know: 'You have heard the three letters LCP, INP and CLS, and you know that JavaScript can do only one thing at a time. The React stage explained what the three values are. New here is how to take a bad value apart.',
      need: 'Each of the three numbers consists of **pieces**. Anyone who knows the pieces does not have to guess what to repair.'
    },
    words: [
      ['LCP', 'When the largest thing in the window is visible.'], ['INP', 'How long the page needs to react to a click.'], ['CLS', 'How much the page jumps.'], ['75th percentile', 'Three out of four visits are at least this good.'], ['Field data', 'Measured with real visitors.'], ['Lab data', 'Measured in a test, for example with Lighthouse.'], ['TTFB', 'Time until the first byte from the server.'], ['Long task', 'Work that blocks the page for more than 50 milliseconds.'], ['Preload scanner', 'The part of the browser that searches the HTML for files in advance.'], ['Session window', 'A group of jumps shortly after one another.'],
      ['Input delay', 'The waiting time between the click and the start of the handler.'], ['Presentation delay', 'The time between the end of the handler and the next frame.'],
      ['FCP', 'The time until the **first** thing is visible, for example a text.'],
      ['TBT', 'How long the main thread was blocked in the lab.'],
      ['Soft navigation', 'A new page in an app without a reload.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'The limits (at the 75th percentile)', head: ['', 'Good', 'Poor'], rows: [['LCP', 'up to 2.5 s', 'above 4 s'], ['INP', 'up to 200 ms', 'above 500 ms'], ['CLS', 'up to 0.1', 'above 0.25']] } },
      { ordered: ['Look at real visits, and which page it is.', 'Take the number apart.', 'Repair the longest piece.', 'Look again.', 'Set a limit so that it does not come back.'] }
    ],
    lesson: [
      {
        title: 'Which number do you believe?',
        body: [
          { word: ['Field data', 'What real people have experienced, with their phones and networks. This counts, for users as well as for Google.'] },
          { word: ['Lab data', 'One single test on one computer. It does not say **whether** people suffer, but it helps to find **why**.'] },
          { word: ['75th percentile', 'Sort all visits from fast to slow. The value at three quarters is the one that is compared with the limit. Not the average: it hides those who wait long.'] },
          { play: { id: 'p75', title: 'Try it: average and p75', js: "const lcp = [1.1, 1.2, 1.2, 1.3, 1.3, 1.4, 1.5, 1.6, 4.8, 5.2, 5.9, 6.4];   // seconds\n\nconst average = lcp.reduce((a, b) => a + b) / lcp.length;\nconst p = (list, share) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * share) - 1];\n\nconsole.log('average', average.toFixed(1));\nconsole.log('p50', p(lcp, 0.5), '| p75', p(lcp, 0.75), '| p95', p(lcp, 0.95));", task: 'A third of the visitors wait about five seconds. Which of the numbers shows it?' } },
          { think: { q: 'Lighthouse says 98 points, but the field data say "poor". Who is right?', a: 'Both have measured something different. The field data decide. Probably the visitors have slower phones, or the slow page is another one than the one you tested.' } }
        ]
      },
      {
        title: 'The helpers: FCP, TTFB and TBT',
        body: [
          'There are only three Core Web Vitals. But in every report you find more abbreviations. They are not goals in themselves. They help you **find the cause**.',
          { table: { title: 'Five numbers in the order of time', head: ['Name', 'Question', 'Good', 'Field or lab?'], rows: [
            ['TTFB', 'when does the first byte arrive?', 'up to 0.8 s', 'both'],
            ['FCP', 'when is **anything** to be seen?', 'up to 1.8 s', 'both'],
            ['**LCP**', 'when is the **main thing** to be seen?', 'up to 2.5 s', 'both'],
            ['TBT', 'how long was the page deaf while loading?', 'up to 200 ms', '**only in the lab**'],
            ['**INP**', 'how quickly does it answer to people?', 'up to 200 ms', '**only in the field**']
          ] } },
          { word: ['FCP', 'First Contentful Paint. The white page ends. Often it is only a heading or a menu.'] },
          { word: ['TBT', 'Total Blocking Time. Every piece of work above 50 ms counts with the part **above** 50. All parts together are the TBT.'] },
          { play: { id: 'tbt', title: 'Try it: calculate TBT', task: 'Cut the 240 into five pieces of 48. What is TBT now? Has the work become less?', js: "const tasks = [30, 120, 45, 240, 70];                          // pieces of work on the main thread, in ms\nconst parts = tasks.map(t => Math.max(0, t - 50));             // only what is above 50 counts\nconsole.log('work altogether:', tasks.reduce((a, b) => a + b), 'ms');\nconsole.log('above 50:       ', parts.join(' + '));\nconsole.log('TBT:            ', parts.reduce((a, b) => a + b), 'ms');" } },
          'Why is there TBT if there is INP? In the lab nobody clicks, so INP cannot be measured. TBT is the replacement: if the thread is often blocked, a click would have had to wait.',
          'How do the numbers help together? Subtract them:',
          { list: ['TTFB large: the server or the way to it. Everything else is late too.', 'FCP far behind TTFB: CSS or JavaScript blocks the first picture.', 'LCP far behind FCP: the main picture is found late or is too large.'] },
          { think: { q: 'FCP is 0.9 seconds and LCP is 5. What has the visitor seen in the meantime?', a: 'The frame of the page: menu, heading, perhaps grey areas. The main thing came four seconds later. Look at the picture: when was it found, and how large is it?' } }
        ]
      },
      {
        title: 'LCP: four pieces',
        body: [
          { word: ['LCP', 'Mostly the large picture or the main heading. Its time consists of four pieces:'] },
          { stepper: 'lcp' },
          { word: ['TTFB', 'The first piece belongs to the server. If it alone is 2 seconds, no smaller picture will help.'] },
          { word: ['Preload scanner', 'The second piece, waiting, is most often the culprit. The browser finds a picture early only if it stands in the **HTML**. If it is inserted by JavaScript or stands in the CSS, it is found late.'] },
          { table: { title: 'Repair by piece', head: ['Longest piece', 'What helps'], rows: [['server', 'cache, CDN'], ['waiting', '`<img>` in the HTML, `fetchpriority="high"`, no `loading="lazy"`'], ['downloading', 'smaller, AVIF or WebP, `srcset`'], ['painting', 'less blocking CSS and JavaScript']] } },
          { demo: 0 },
          { think: { q: 'Why is `loading="lazy"` on the main picture a mistake?', a: 'The browser then waits until it knows that the picture is visible, that is, until the layout is finished. Lazy is only for what lies further down.' } }
        ]
      },
      {
        title: 'INP: three pieces',
        body: [
          { word: ['INP', 'From the click until the page shows a change. All clicks, taps and key presses of a visit count, and roughly the slowest one is taken.'] },
          { ordered: ['**Waiting:** the main thread is still busy with something else.', '**Working:** your handler runs.', '**Drawing:** layout and painting.'] },
          { word: ['Long task', 'If the handler works for 400 ms, the page is dead for 400 ms. The remedy: first show **something**, then work.'] },
          { play: { id: 'inp', title: 'Try it: answer first', height: 130, run: true, html: "<button id=\"bad\">Work at once</button> <button id=\"good\">Answer first</button>\n<p id=\"out\">Ready</p>\n\n<script>\nconst work = ms => { const end = performance.now() + ms; while (performance.now() < end); };\nconst pause = () => new Promise(done => setTimeout(done, 0));\n\nbad.onclick = () => {\n  out.textContent = 'Calculating …';      // nobody sees this\n  work(1200);\n  out.textContent = 'Finished';\n};\ngood.onclick = async () => {\n  out.textContent = 'Calculating …';      // visible\n  await pause();\n  await pause();\n  work(1200);\n  out.textContent = 'Finished';\n};\n</script>", task: 'Press both. With the first one, why does "Calculating …" never appear?' } },
          'In newer browsers there is `scheduler.yield()` for this pause. And really long work belongs in pieces or in a worker.',
          { think: { q: 'The handler takes only 5 ms, and yet INP is 600 ms. Where do you look?', a: 'At the waiting before it: another script is blocking just then, for example during loading. Or at the drawing after it: the click changes thousands of elements.' } }
        ]
      },
      {
        title: 'CLS: how one calculates it',
        body: [
          { word: ['CLS', 'A jump counts by two things: how much of the window is **affected**, and how far it was **moved**. Both as a share, multiplied.'] },
          { lines: { title: 'An example', lang: 'text', rows: [
            ['An advertisement pushes the text down.', 'It appears above the text, and everything below it moves.'],
            ['affected: 0.75', 'Three quarters of the window have moved.'],
            ['moved: 0.25', 'By a quarter of the height.'],
            ['0.75 × 0.25 = 0.19', 'Already above the limit of 0.1.']
          ] } },
          { word: ['Session window', 'Not all jumps of the whole visit are added up. They are put into groups (less than 1 second apart, at most 5 seconds long), and the **worst** group counts.'] },
          'What helps is always the same: **keep space free beforehand**. `width` and `height` at pictures, `min-height` for things that come later. And move with `transform`: it does not count.',
          { demo: 1 },
          { think: { q: 'You click on "Show more" and the page grows. Does this count?', a: 'No. What happens within half a second after a click or key press is expected and is not counted. (Scrolling does not count as such an action.)' } }
        ]
      },
      {
        title: 'Repair one thing, and look again',
        body: [
          'Now the way as a whole. It is the same for all three numbers:',
          { ordered: ['Which **page** and which **device** is it about? The number for the whole website hides it.', 'Take it apart. In the developer tools, "Performance" shows the pieces of LCP and INP directly.', 'Change **one** thing.', 'Look at the field data after the release. They need some days.', 'Set a limit in the build, for example "the start package at most 200 KB".'] },
          'Why only one thing? If you change five and it becomes better, you do not know what it was. And if one of them has made it worse, you do not notice it.',
          { think: { q: 'Your change went live yesterday. The report from Google shows no improvement. Why?', a: 'It collects over 28 days. Your own measurement shows it sooner.' } }
        ]
      },
      {
        title: 'Which element, which click? Ask the visitors',
        body: [
          '"INP is 480 ms" does not say what to do. **Which** button? The library `web-vitals` has a second version that sends the cause along. It is called the **attribution build**:',
          { lines: { title: 'with the cause', lang: 'js', rows: [
            ["import { onINP, onLCP, onCLS } from 'web-vitals/attribution';", 'Another address, the same functions. About 2 kB more.'],
            ['onINP(({ value, attribution }) => {', 'Runs with the slowest interaction.'],
            ['  send({ inp: value,', 'The number.'],
            ['    element: attribution.interactionTarget,', '**Which** element: for example `button#add-to-cart`.'],
            ['    waiting: attribution.inputDelay,', 'The three pieces that you know: waiting …'],
            ['    working: attribution.processingDuration,', '… working …'],
            ['    drawing: attribution.presentationDelay });', '… and drawing.'],
            ['});', 'The end.'],
            ['onLCP(({ attribution }) => send({ lcpElement: attribution.target }));', 'Which element was the largest?'],
            ['onCLS(({ attribution }) => send({ moved: attribution.largestShiftTarget }));', 'What has moved the furthest?']
          ] } },
          'Now you can group. For example: 60 percent of all bad INP values come from `button#filter`. The piece "working" is the longest one there. From this follows directly what is to be done.',
          { table: { title: 'From the longest piece to the repair', head: ['Longest piece', 'Meaning', 'First step'], rows: [
            ['waiting', 'something else was running', 'which script? Load it later or cut it up.'],
            ['working', 'your handler does too much', 'show the answer first, calculate afterwards'],
            ['drawing', 'the page is large, or much changes', 'fewer elements, `content-visibility`']
          ] } },
          { think: { q: 'Lighthouse finds nothing, but visitors have a bad INP. How does the attribution build help?', a: 'It names the element and the piece from real visits. Then I press exactly this button on a slowed-down computer and look at it in the developer tools.' } }
        ]
      },
      {
        title: 'What the numbers do not see',
        body: [
          'Three limits that you should know:',
          { list: ['**Page changes without loading:** in an app with one page, LCP mostly counts only for the first one. The change after a click has to be measured separately.', '**After the first drawing:** INP ends when something changes. If a loading wheel appears quickly and the result only after 6 seconds, INP is good.', '**Who left:** anyone who gives up after 5 seconds may not send any number at all.'] },
          'So the vitals are a good beginning, but no replacement for the question: can people do what they came for?',
          { think: { q: 'Are good vitals enough for a good place in the search?', a: 'They are one signal among many, and the content counts far more. The better reason for them is that people stay.' } }
        ]
      },
      {
        title: 'Pages that change without loading',
        body: [
          'In an app with a router, the page is loaded **once**. After that only parts are exchanged. For the classic measurement this whole visit is one single page. The slow page "Orders" is hidden in it.',
          { word: ['Soft navigation', 'A person presses something, the **address** changes, and something new is drawn. Only if all three come together, the browser counts it as a new page.'] },
          'Chrome and Edge can report this since version 151, other browsers not yet. The library helps from version 6 on:',
          { lines: { title: 'each page on its own', lang: 'js', rows: [
            ["import { onLCP, onINP } from 'web-vitals';", 'Version 6 or newer.'],
            ['onLCP(({ value, navigationURL }) => send({ lcp: value, page: navigationURL }), { reportSoftNavs: true });', 'Called for each new address. `navigationURL` says which one it belongs to.']
          ] } },
          'Three things to know. TTFB is always 0 there, because no page is requested. The numbers of real loading and of changing must be kept **apart**, otherwise the many quick changes make the slow first page look good.',
          'In Safari and Firefox measure it yourself. Note the time at the click, and once more when the main thing of the new page is there. `performance.mark` and `performance.measure` are made for this.',
          { think: { q: 'After changing to a router, the LCP of the website is suddenly better. Has the site become faster?', a: 'Not necessarily. Most page views no longer count, because they are changes without loading. The remaining ones are other pages with other visitors.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Input delay', 'The waiting time between the click and the start of the handler.'] },
      { word: ['Presentation delay', 'The time between the end of the handler and the next frame.'] }
    ],
    deeper: [
      { title: 'Which browsers measure?', body: [
        'LCP and INP are measured by Chrome, Edge, Firefox and newer versions of Safari. CLS only by browsers with Chromium. The report from Google contains only Chrome.'
      ] },
      { title: 'Foreign scripts', body: [
        'Chat windows and advertising are often the reason for a bad INP. Load them only after the page is usable, or only when someone clicks. And ask who needs them at all.'
      ] },
      { title: 'fetchpriority', body: [
        'Give `high` to exactly one picture. If everything is urgent, nothing is.'
      ] },
      { title: 'Fonts', body: [
        'If the real font arrives late, lines may break differently, and the page jumps. `font-display: swap` with a well-fitting replacement font (`size-adjust`) helps.'
      ] }
    ],
    walk: [
      'A page before and after. First the HTML with the typical mistakes repaired:',
      { code: { label: 'index.html', lang: 'html', src: "<!-- LCP: stands in the HTML, is loaded first. CLS: the space is reserved -->\n<img src=\"/shop-800.avif\"\n     srcset=\"/shop-800.avif 800w, /shop-1600.avif 1600w\" sizes=\"100vw\"\n     width=\"1600\" height=\"900\"\n     fetchpriority=\"high\"\n     alt=\"Notebooks in five colours\">\n\n<!-- comes later, but its place is kept free -->\n<div id=\"offers\" style=\"min-height: 120px\"></div>\n\n<!-- far below: here lazy is right -->\n<img src=\"/team.avif\" width=\"800\" height=\"450\" loading=\"lazy\" alt=\"Our team in Pune\">" } },
      { lines: { title: 'Line by line', lang: 'html', rows: [
        ['srcset, sizes', 'A phone fetches the small picture. Shortens the downloading.'],
        ['width, height', 'The browser knows the shape and keeps the space free.'],
        ['fetchpriority="high"', 'This picture before all the others. Shortens the waiting.'],
        ['min-height', 'What comes later does not push anything down.']
      ] } },
      'And measure yourself what the pieces are. This runs in the console of your browser:',
      { code: { label: 'lcp-parts.js', lang: 'js', src: "new PerformanceObserver(list => {\n  const entry = list.getEntries().at(-1);\n  const page = performance.getEntriesByType('navigation')[0];\n  const file = performance.getEntriesByName(entry.url)[0];       // only for pictures\n\n  const start = file?.requestStart || file?.startTime || page.responseStart;\n  const end = file?.responseEnd ?? page.responseStart;\n  console.table({\n    server: page.responseStart,\n    waiting: start - page.responseStart,\n    downloading: end - start,\n    painting: entry.startTime - end,\n  });\n  console.log(entry.element);\n}).observe({ type: 'largest-contentful-paint', buffered: true });" } }
    ],
    mistakes: [
      { wrong: '"LCP is slow, so make the picture smaller."', right: 'First look which of the four pieces is long.' },
      { wrong: '`loading="lazy"` on the main picture.', right: '`fetchpriority="high"`.' },
      { wrong: 'A Lighthouse score as proof.', right: 'Real visits, 75th percentile.' },
      { wrong: 'Taking an average.', right: 'It hides those who wait long.' },
      { wrong: 'Five changes in one release.', right: 'One, and then look.' },
      { wrong: 'Mixing first loads and page changes in one number.', right: 'Send along which kind it was, and look at both separately.' }
    ],
    say: [
      'Three questions: is it there, does it answer, does it stay still? LCP 2.5 seconds, INP 200 milliseconds, CLS 0.1. All at the 75th percentile of real visits.',
      'If a number is red, I take it apart first. LCP has four parts: TTFB, load delay, load duration and render delay. INP has three: input delay, processing and presentation delay.',
      'The lab tells me why. Real visits tell me whether.',
      'And I know what they do not see: a slow result after a quick loading wheel, for example.'
    ],
    follow: [
      ['Why the 75th percentile and not the 95th?', 'It is a compromise: most people are covered, and a few very slow networks do not decide everything. I myself also look at p95.'],
      ['How do you repair an INP that is caused by a foreign script?', 'Load it later, only on a click, or in an iframe. If that is not possible, talk to those who need it, with the number in hand.'],
      ['What was FID?', 'The predecessor of INP. It only measured the waiting before the **first** click. INP looks at all of them, and until something is drawn.'],
      ['How do you measure this in an app with one page?', 'I set a mark at the click on the link and one when the content is there: `performance.mark` and `performance.measure`.'],
      ['What are FCP and TBT for, if they are not Core Web Vitals?', 'They show where the time is lost. FCP: when does anything appear? TBT: in the lab, a replacement for INP.'],
      ['How do you find out which button has the bad INP?', 'With the attribution build of `web-vitals`. It sends the element and the three pieces waiting, working and drawing.'],
      ['How do you measure page changes in an app with a router?', 'Chrome and Edge know soft navigations, with `reportSoftNavs` in `web-vitals`. For the others I measure with `performance.measure`.']
    ],
    quiz: [
      ['What does each of the three measure?', 'LCP: is it there. INP: does it answer. CLS: does it stay still.'],
      ['What are the good limits?', '2.5 s, 200 ms, 0.1.'],
      ['Which four pieces does LCP have?', 'Server, waiting, downloading, painting.'],
      ['Which three pieces does INP have?', 'Waiting, working, drawing.'],
      ['How is one jump calculated?', 'Affected share times moved share.'],
      ['Which picture must not be lazy?', 'The largest one that is visible at once.'],
      ['Tasks of 30, 120 and 70 ms. How large is TBT?', '90 ms: 0 + 70 + 20. Only the part above 50 counts.']
    ],
    takeaways: [
      'Real visits decide, the lab explains.',
      'Take the number apart before you repair.',
      'The main picture in the HTML and first.',
      'First answer, then work.',
      'Keep the space free.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 190', title: 'Three numbers and their pieces',
        desc: 'LCP: server, waiting, downloading, painting. INP: waiting, working, drawing. CLS: affected times moved.',
        caption: 'First find the longest piece, then the remedy.',
        svg: `${B(4, 8, 60, 46, 'f-green', 'LCP')}${['server', 'wait', 'load', 'paint'].map((s, i) => B(72 + i * 71, 8, 67, 46, 'f-blue', s)).join('')}${B(4, 68, 60, 46, 'f-green', 'INP')}${['wait', 'work', 'draw'].map((s, i) => B(72 + i * 95, 68, 90, 46, 'f-blue', s)).join('')}${B(4, 128, 60, 46, 'f-green', 'CLS')}${B(72, 128, 124, 46, 'f-blue', 'affected')}${T(212, 156, 'x', 'd-bold d-mid')}${B(228, 128, 124, 46, 'f-blue', 'moved')}`
      }
    ],
    steppers: [
      {
        id: 'lcp', viewBox: '0 0 360 150', title: 'Where do 4.1 seconds go?',
        desc: 'Server 0.5, waiting 2.4, downloading 0.9, painting 0.3. After putting the image in the HTML waiting is 0.2 and LCP 1.9.',
        svg: frames([[1, 'The server needs 0.5 seconds. That is all right.'], [2, 'Then nothing happens for 2.4 seconds: the picture is only inserted by JavaScript, so the browser does not know about it.'], [4, 'Downloading 0.9, painting 0.3. Together 4.1.'], [5, 'The picture stands in the HTML now. Waiting: 0.2. LCP: 1.9 seconds, and the picture has not become smaller.']].map(([n, t]) => { const P = n === 5 ? [['server', 0.5], ['wait', 0.2], ['load', 0.9], ['paint', 0.3]] : [['server', 0.5], ['wait', 2.4], ['load', 0.9], ['paint', 0.3]]; let x = 8; return [t, `${P.slice(0, Math.min(n, 4)).map(([s, d], i) => { const w = d * 83; const r = `<rect class="${s === 'wait' && n !== 5 ? 'f-red' : s === 'wait' ? 'f-green' : 'f-blue'}" x="${x}" y="30" width="${w - 2}" height="46" rx="4"/>` + T(x + w / 2, s === 'wait' && n === 5 ? 92 : 22, s, 'd-dim d-small d-mid'); x += w; return r; }).join('')}${T(180, 116, n === 5 ? '1.9 seconds' : n === 4 ? '4.1 seconds' : n === 2 ? '0.5 + 2.4' : '0.5', 'd-bold d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'What do you repair first?',
        intro: 'Set the four pieces of LCP (in tenths of a second).',
        markup: `<div class="demo-controls"><label>Server <input type="range" class="lp" min="1" max="30" value="5"></label><label>Waiting <input type="range" class="lp" min="0" max="30" value="24"></label><label>Downloading <input type="range" class="lp" min="1" max="30" value="9"></label><label>Painting <input type="range" class="lp" min="1" max="30" value="3"></label></div><div class="demo-stage"><b class="lp-o"></b></div><p class="demo-readout lp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.lp')]; const H = ['The server: cache, CDN, fewer queries.', 'The waiting: put the picture in the HTML, with high priority.', 'The downloading: a smaller file, a better format.', 'The painting: less CSS and JavaScript that blocks.'];
          function draw() { const v = I.map(i => i.value / 10), s = v.reduce((a, b) => a + b), m = v.indexOf(Math.max(...v)); G.put($('.lp-o'), 'LCP ' + s.toFixed(1) + ' s: ' + (s <= 2.5 ? 'good' : s <= 4 ? 'needs work' : 'poor')); G.put($('.lp-r'), 'Longest piece: ' + v[m].toFixed(1) + ' s. ' + H[m]); }
          for (const i of I) i.addEventListener('input', draw); draw();
        },
        read: 'If you halve the shortest piece, hardly anything happens.'
      },
      {
        title: 'How bad is this jump?',
        intro: 'How much of the window is affected, and how far does it move?',
        markup: `<div class="demo-controls"><label>Affected <input type="range" class="cj-a" min="0" max="100" value="75"></label><label>Moved <input type="range" class="cj-m" min="0" max="100" value="25"></label></div><div class="demo-stage"><b class="cj-o"></b></div><p class="demo-readout cj-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.cj-a').value / 100, m = $('.cj-m').value / 100, c = a * m; G.put($('.cj-o'), a.toFixed(2) + ' × ' + m.toFixed(2) + ' = ' + c.toFixed(3)); G.put($('.cj-r'), c <= 0.1 ? 'Good, if it remains the only one.' : c <= 0.25 ? 'One single jump, and you are already above the limit.' : 'Poor. Probably someone has just clicked on the wrong thing.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Something small that jumps far is less bad than the whole page moving a little.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'the three numbers for the first time'], ['performance-basics', 'loading and drawing'], ['event-loop', 'why the main thread is busy']],
    related: ['core-web-vitals-lcp-inp-cls', 'real-user-monitoring', 'performance-basics', 'tame-third-party-scripts', 'frontend-observability', 'performance-rapid-fire', 'lcp-38s-nextjs-pdp'],
    staff: [
      'Sort by visits × pain.',
      'Would someone notice it?',
      'Add two measuring points of your own.',
      'Agree beforehand when work stops for it.'
    ],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: improving LCP', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: improving INP', 'https://web.dev/articles/optimize-inp'],
      ['web.dev: Cumulative Layout Shift', 'https://web.dev/articles/cls'],
      ['web.dev: LCP and INP are now Baseline', 'https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available'],
      ['web.dev: soft navigations in CrUX', 'https://web.dev/blog/crux-experimental-soft-navs/'],
      ['Chrome: Soft navigations', 'https://developer.chrome.com/docs/web-platform/soft-navigations']
    ],
    portal: {
      good: ['LCP (there) 2.5 s / 4 s, INP (answers) 200 / 500 ms, CLS (still) 0.1 / 0.25, at p75 of real visits. LCP = server + waiting + downloading + painting. INP = waiting + working + drawing, roughly the slowest interaction. CLS = affected × moved, worst window (1 s pause, 5 s).', 'Repairs: main image in HTML with fetchpriority high, never lazy; answer first, then scheduler.yield; width, height, min-height. Lab explains, field decides. CLS is measured only by Chromium.'],
      code: { lang: 'html', tags: ['performance', 'web vitals'], src: "<!-- LCP: found at once, loaded first. CLS: space is kept free -->\n<img src=\"/shop-800.avif\" srcset=\"/shop-800.avif 800w, /shop-1600.avif 1600w\" sizes=\"100vw\"\n     width=\"1600\" height=\"900\" fetchpriority=\"high\" alt=\"Notebooks in five colours\">\n<div id=\"offers\" style=\"min-height: 120px\"></div>\n\n<script type=\"module\">\n  // INP: answer first, let the browser draw, then do the work\n  const nextTurn = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(done => setTimeout(done, 0));\n  search.addEventListener('click', async () => {\n    answer.textContent = 'Searching …';\n    await nextTurn();\n    answer.textContent = findProducts().length + ' products found.';\n  });\n</script>" }
    }
  });
})();
