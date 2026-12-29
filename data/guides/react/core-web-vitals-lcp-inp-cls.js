(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('core-web-vitals-lcp-inp-cls', {
    schema: 3,
    id: 'core-web-vitals-lcp-inp-cls',
    track: 'react',
    order: 10,
    level: 'Easy',
    title: 'Core Web Vitals: what LCP, INP and CLS measure, and how to collect them',
    concepts: ['performance', 'web-vitals', 'rum', 'browser'],
    verified: '2026-12-29',
    goal: 'After this guide you know the three numbers with which Google measures a page, and you know where to begin when one of them is bad.',
    ask: ['What do LCP, INP, and CLS measure, and what are the "Good" thresholds for each?', 'Why did **INP** replace **FID**?', 'Why does **lab data** (Lighthouse) often disagree with **field data** (CrUX / RUM)?', 'How do you collect Core Web Vitals reliably in production using JS?'],
    plain: 'How do you measure whether a page feels fast?',
    start: {
      know: 'You know how a page loads, and that JavaScript can block it.',
      need: 'Remember three questions of a user: **Is it here? Does it answer? Does it stay still?** Each of the three numbers belongs to one question.'
    },
    words: [
      ['Core Web Vitals', 'Three numbers for the quality of a page: LCP, INP and CLS.'], ['LCP', 'The time until the largest visible content is there.'], ['INP', 'The time until the page shows an answer to a click or a key.'], ['CLS', 'A number for how much the page jumps.'], ['TTFB', 'The time until the first byte of the answer arrives.'], ['Lab data', 'Measured on one computer, in a test.'], ['Field data', 'Measured with real users.'], ['p75', 'The value that 75 of 100 visits reach or beat.'],
      ['Input delay', 'The first part of INP: from the click until the event handler starts, because the main thread is still busy.'], ['Processing time', 'The second part of INP: how long the event handlers run.'], ['Presentation delay', 'The third part of INP: from the end of the handlers until the next frame is on the screen.'],
      ['Session window', 'A group of jumps that follow each other closely. The worst group counts.'],
      ['FCP', 'The time until anything at all is visible.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'The limits', head: ['Number', 'Good', 'Poor'], rows: [['**LCP**', 'up to 2.5 seconds', 'more than 4 seconds'], ['**INP**', 'up to 200 milliseconds', 'more than 500 milliseconds'], ['**CLS**', 'up to 0.1', 'more than 0.25']] } },
      'Between them lies "needs improvement". A page passes when all three are good for at least 75 of 100 visits.'
    ],
    lesson: [
      {
        title: 'LCP: is it here?',
        body: [
          { word: ['Core Web Vitals', 'Google chose them, because they are about what users notice and not about technical details.'] },
          { word: ['LCP', 'Largest Contentful Paint. The browser looks at the largest image or text block in the visible part and notes when it was drawn.'] },
          'Often this is the large picture at the top, or the heading. The time consists of four parts:',
          { figure: 'parts' },
          { word: ['TTFB', 'The first part: how long the server takes to answer.'] },
          { table: { title: 'Which part is long?', head: ['Part', 'Typical reason', 'Repair'], rows: [['Server answer', 'Slow server, redirects', 'Cache, CDN'], ['Waiting for the start', 'JavaScript inserts the image late', 'Put the `<img>` into the HTML'], ['Loading', 'The file is too large', 'Smaller size, AVIF or WebP'], ['Drawing', 'CSS or JavaScript blocks', 'Less of it, `defer`']] } },
          { think: { q: 'The large picture has `loading="lazy"`. Is this good for LCP?', a: 'No. The browser then waits before it loads the picture. Use it only for images further down. For the main picture, use `fetchpriority="high"`.' } }
        ]
      },
      {
        title: 'FCP: is anything there at all?',
        body: [
          { word: ['FCP', 'First Contentful Paint. The time until the browser draws the **first** text or picture. Good is up to 1.8 seconds. It is not one of the three main numbers, but a helper for searching.'] },
          'FCP and LCP together tell you **where** the time goes. TTFB, FCP and LCP lie one behind the other on the same line:',
          { table: { title: 'Read the three together', head: ['TTFB', 'FCP', 'LCP', 'What is slow?'], rows: [
            ['1.8 s', '2.0 s', '2.4 s', 'The **server**. The browser is quick as soon as it has something.'],
            ['0.3 s', '2.6 s', '2.8 s', '**CSS or JavaScript** in the head. The HTML is there, but may not be drawn.'],
            ['0.3 s', '0.8 s', '3.9 s', 'The **main picture**: found late, or too large.'],
            ['0.3 s', '0.6 s', '1.1 s', 'Nothing. Everything is fine.']
          ] } },
          { play: { id: 'read', title: 'Try it: which part is long?', task: 'Enter the numbers of your own page. You find them in Lighthouse.', js: "function diagnose({ ttfb, fcp, lcp }) {\n  const parts = {\n    'server (TTFB)': ttfb,\n    'blocked by CSS or JS (FCP - TTFB)': fcp - ttfb,\n    'main content late (LCP - FCP)': lcp - fcp,\n  };\n  const [worst] = Object.entries(parts).sort((a, b) => b[1] - a[1]);\n  return worst[0] + ': ' + worst[1].toFixed(1) + ' s';\n}\n\nconsole.log(diagnose({ ttfb: 1.8, fcp: 2.0, lcp: 2.4 }));\nconsole.log(diagnose({ ttfb: 0.3, fcp: 2.6, lcp: 2.8 }));\nconsole.log(diagnose({ ttfb: 0.3, fcp: 0.8, lcp: 3.9 }));" } },
          'A loading circle makes FCP look good, although the visitor cannot read anything yet. That is the reason why Google does not judge by FCP, but by LCP.',
          { think: { q: 'FCP and LCP are exactly the same, 1.2 seconds. Is something wrong with the measurement?', a: 'No. The largest thing was drawn at the first moment, for example a large heading. This is the best case.' } }
        ]
      },
      {
        title: 'INP: does it answer?',
        body: [
          { word: ['INP', 'Interaction to Next Paint. The time from the click until the page shows something new.'] },
          'Every click, every tap and every key press is measured. In the end, one of the slowest counts.',
          { ordered: ['**Waiting:** other JavaScript is still running.', '**Working:** your event function runs.', '**Drawing:** the browser calculates and draws the new page.'] },
          { play: { id: 'busy', title: 'Try it: a blocked page', run: true, height: 170, task: 'Press "Slow" and look when the text changes. Then press "Better": the page answers at once and calculates afterwards.', html: "<button id=\"slow\">Slow</button> <button id=\"better\">Better</button>\n<p id=\"out\">Ready</p>\n\n<script>\nconst out = document.querySelector('#out');\n\nfunction work(ms) {\n  const end = performance.now() + ms;\n  while (performance.now() < end) {}\n}\n\ndocument.querySelector('#slow').addEventListener('click', () => {\n  work(800);\n  out.textContent = 'Slow: done';\n});\n\ndocument.querySelector('#better').addEventListener('click', () => {\n  out.textContent = 'Better: working…';\n  requestAnimationFrame(() => setTimeout(() => {\n    work(800);\n    out.textContent = 'Better: done';\n  }));\n});\n</script>" } },
          'The rule: **first show something, then calculate**. And split long work into small pieces.',
          { think: { q: 'A request takes 3 seconds after the click. Is INP then 3 seconds?', a: 'No. Only the time until the next drawing counts. If you show "Loading…" at once, INP is good. The waiting time for the network is not part of it.' } }
        ]
      },
      {
        title: 'Why INP replaced FID',
        body: [
          'Until March 2024 there was FID, First Input Delay. It had two weaknesses:',
          { table: { title: 'Comparing', head: ['', 'FID (old)', 'INP'], rows: [['Which clicks?', 'Only the first one', 'All during the visit'], ['Which part?', 'Only the waiting', 'Waiting, working and drawing']] } },
          'With FID, nearly all pages were good, also those that felt slow. So the number was not very useful.',
          { think: { q: 'A page opens a menu, and this takes one second each time. What does FID say, and what INP?', a: 'FID can be good, because the page only had to wait for a short time before the first click. INP is bad, because it also counts the work and the drawing.' } }
        ]
      },
      {
        title: 'CLS: does it stay still?',
        body: [
          { word: ['CLS', 'Cumulative Layout Shift. A number without a unit. 0 means: nothing has jumped.'] },
          'You know this: you want to press a button, an advertisement appears above it, and you hit something else. For each jump, the browser multiplies two values: how large is the area that moved, and how far did it move?',
          { demo: 0 },
          'The most frequent reasons and their repairs:',
          { list: ['Images without a size: always write `width` and `height`.', 'Advertisements and videos: reserve the place with `min-height` or `aspect-ratio`.', 'Banners that push everything down: lay them over the page.', 'Fonts that load late: use a similar fallback font.'] },
          'What moves within half a second after a click does not count. The user has expected it.',
          { think: { q: 'Why does a skeleton screen help CLS only if it has the right size?', a: 'If it is smaller than the real content, everything below still jumps when the content appears.' } }
        ]
      },
      {
        title: 'How the jumps are added up',
        body: [
          'First one single jump. The browser calculates two shares of the visible window and multiplies them: how much **area** was affected, and how **far** it moved.',
          { lines: { title: 'An example: a banner of 25 % pushes a block of 50 % down', lang: 'text', rows: [
            ['affected area: 0.75', 'The block took up 50 % before. Together with its new place, 75 % are affected.'],
            ['distance: 0.25', 'It moved by a quarter of the height.'],
            ['0.75 × 0.25 = 0.1875', 'So this one jump alone is over the good limit of 0.1.']
          ] } },
          'What if there are several? At first all of them were simply added up. This was unfair to pages that stay open for hours, such as a mailbox. So today it is done in groups:',
          { word: ['Session window', 'Jumps with less than **1 second** between them belong to one group. A group lasts **5 seconds** at most. The sum of the **worst** group is the CLS of the page.'] },
          { play: { id: 'win', title: 'Try it: calculate CLS', task: 'Move the third jump from 9.0 to 2.5. Why does the CLS rise, although no jump became larger?', js: "const shifts = [                       // time in seconds, size\n  { at: 1.0, size: 0.06 },\n  { at: 1.8, size: 0.03 },\n  { at: 9.0, size: 0.05 },\n];\n\nlet worst = 0, sum = 0, start = -Infinity, last = -Infinity;\nfor (const { at, size } of shifts) {\n  const sameGroup = at - last < 1 && at - start < 5;\n  if (!sameGroup) { sum = 0; start = at; }        // a new group begins\n  sum += size;\n  last = at;\n  worst = Math.max(worst, sum);\n  console.log(at.toFixed(1) + ' s', sameGroup ? 'same group' : 'new group ', 'sum', sum.toFixed(2));\n}\nconsole.log('CLS =', worst.toFixed(2));\nconsole.log('all added up:', shifts.reduce((s, x) => s + x.size, 0).toFixed(2));" } },
          'This helps you when searching. Do not look at all jumps of the visit. Find the **one** group that decides, and repair what happens in those few seconds. Mostly it is the loading of the page.',
          { think: { q: 'A page loads more articles while you scroll, and each time there is a small jump of 0.04. Can this become bad?', a: 'Yes, if you scroll quickly. Then the jumps lie less than a second apart and count as one group: after three of them, the limit of 0.1 is passed.' } }
        ]
      },
      {
        title: 'Lab and field',
        body: [
          { word: ['Lab data', 'Lighthouse loads the page once, on your computer, with a simulated slow connection. Good for searching and comparing.'] },
          { word: ['Field data', 'Real users with their devices and connections. **This counts for Google.** You find it in PageSpeed Insights, if the page has enough visitors.'] },
          { word: ['p75', 'Sort all visits from fast to slow. Take the one at place 75 of 100. So the slow quarter is also taken seriously.'] },
          { table: { title: 'Why they differ', head: ['', 'Lab', 'Field'], rows: [['Device', 'Your computer', 'Often a cheap phone'], ['Clicks', 'None, so no INP', 'Many'], ['Cache', 'Always empty', 'Often filled'], ['Scrolling', 'No', 'Yes, so more jumps']] } },
          'Lighthouse shows TBT instead of INP: the time for which JavaScript blocked the page while it was loading. It is a hint, but not the same.',
          { think: { q: 'Lighthouse gives 98 points, but Google says "INP is poor". Who is right?', a: 'Both. Lighthouse did not click. Look for the slow click with real users.' } }
        ]
      },
      {
        title: 'Measuring with your own users',
        body: [
          'Google has a small library, `web-vitals`. It measures as Chrome does:',
          { lines: { lang: 'js', rows: [
            ["import { onLCP, onINP, onCLS } from 'web-vitals';", 'One function for each number.'],
            ['function send(metric) {', 'Is called when a value is final.'],
            ['  const body = JSON.stringify({', 'What we want to know:'],
            ['    name: metric.name, value: metric.value,', 'Which number, and how large.'],
            ['    page: location.pathname', 'On which page.'],
            ['  });', 'The end.'],
            ["  navigator.sendBeacon('/vitals', body);", 'Sends it safely, also when the user is just leaving the page.'],
            ['}', 'The end.'],
            ['onLCP(send); onINP(send); onCLS(send);', 'Start measuring.']
          ] } },
          'INP and CLS can still change until the end of the visit. So they are reported when the page is hidden. A normal `fetch` would often be cancelled at that moment. `sendBeacon` is not.',
          { think: { q: 'Why not the event `unload`?', a: 'On phones it often does not come, for example when the user only switches to another app. `visibilitychange` is reliable. The library uses it itself.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Input delay', 'The first part of INP: from the click until the event handler starts, because the main thread is still busy.'] },
      { word: ['Processing time', 'The second part of INP: how long the event handlers run.'] },
      { word: ['Presentation delay', 'The third part of INP: from the end of the handlers until the next frame is on the screen.'] }
    ],
    deeper: [
      { title: 'Which browsers measure this?', body: [
        'Chrome and other Chromium browsers measure all three. Safari and Firefox have added LCP and INP. CLS is still missing there. So check the current state before you compare browsers.'
      ] },
      { title: 'Finding the slow click', body: [
        'Import from `web-vitals/attribution`. Then each report also says which element it was, and which of the three parts took how long. Without this, you only know that something is slow.'
      ] },
      { title: 'Single-page apps', body: [
        'LCP is measured only at the real loading of the page. When the user changes the view inside the app, there is no new LCP. INP and CLS continue. So measure the change of view yourself with `performance.mark`.'
      ] },
      { title: 'Does it help in the search?', body: [
        'Google uses these numbers as one of many signals. Good content is more important. The better reason is: users leave slow pages.'
      ] }
    ],
    walk: [
      'A page start with several mistakes, and the repaired one:',
      { code: { label: 'before', lang: 'html', src: "<script src=\"app.js\"></script>\n<img src=\"hero.jpg\" loading=\"lazy\">\n<div id=\"ad\"></div>\n<h1>Welcome</h1>", notes: ['**`app.js`** blocks the page: bad for LCP.', '**`loading="lazy"`** on the main picture: bad for LCP.', '**No size, no reserved place**: the heading jumps twice, bad for CLS.'] } },
      { code: { label: 'after', lang: 'html', src: "<script src=\"app.js\" defer></script>\n<img src=\"hero.avif\" width=\"1200\" height=\"600\" alt=\"\" fetchpriority=\"high\">\n<div id=\"ad\" style=\"min-height: 250px\"></div>\n<h1>Welcome</h1>", notes: ['**`defer`**: the script waits until the HTML has been read.', '**`fetchpriority="high"`**: this picture first.', '**`width` and `height`**: the browser knows the proportions and keeps the place free.', '**`min-height`**: the place for the advertisement is there from the beginning.'] } }
    ],
    mistakes: [
      { wrong: 'A good Lighthouse score means good Core Web Vitals.', right: 'Real users count. Look at the field data.' },
      { wrong: '`loading="lazy"` on every image.', right: 'Not on the large one at the top.' },
      { wrong: 'INP measures how long the request takes.', right: 'It measures until the next drawing. Show something at once.' },
      { wrong: 'Looking at the average.', right: 'It hides the slow visits. Use p75.' },
      { wrong: 'Making the picture smaller without looking at the four parts.', right: 'Maybe the server is slow, or the browser finds the picture late.' }
    ],
    say: [
      'LCP measures when the largest content is visible, good up to 2.5 seconds. INP measures how fast the page answers a click or key, good up to 200 milliseconds. CLS measures how much the page jumps, good up to 0.1. What counts is the 75th percentile of real visits.',
      'INP replaced FID in March 2024, because FID looked only at the first click, and only at the waiting time. INP looks at all interactions, and at all three parts: input delay, processing time and presentation delay.',
      'Lighthouse is a test on one device and does not click. That is good for searching mistakes. To judge a page I use field data, from Google or from my own measurement with the web-vitals library and sendBeacon.'
    ],
    follow: [
      ['The picture is small, but LCP is 4 seconds. Where do you look?', 'At the four parts: is the server slow, is the picture found late, or is the drawing blocked?'],
      ['How do you improve INP?', 'I show something at once, split long work into pieces, and load scripts of other companies later or not at all.'],
      ['What is the difference between TBT and INP?', 'TBT is measured in the lab while the page loads. INP is measured with real clicks.'],
      ['How do you prevent it from getting worse again?', 'With limits in the build, for example for the size of the JavaScript, and by watching the field data after each release.'],
      ['How is CLS calculated from several jumps?', 'Jumps with less than one second between them form a session window, of at most five seconds. The window with the largest sum is the CLS.'],
      ['What does FCP tell you that LCP does not?', 'Where the time goes. If FCP is late, CSS or JavaScript is blocking. If FCP is early and LCP late, the main content is the problem.']
    ],
    quiz: [
      ['Which number belongs to "The page jumps"?', 'CLS.'],
      ['Up to which value is LCP good?', '2.5 seconds.'],
      ['Up to which value is INP good?', '200 milliseconds.'],
      ['What does p75 of 2 seconds mean?', '75 of 100 visits needed 2 seconds or less.'],
      ['Why does Lighthouse not show INP in its normal test?', 'Nobody clicks there. It shows TBT.'],
      ['How do you prevent an image from causing a jump?', 'Write `width` and `height`.'],
      ['Two jumps lie 3 seconds apart. Are they added up?', 'No. They belong to different session windows.'],
      ['TTFB 0.3 s, FCP 2.6 s. What do you suspect?', 'CSS or JavaScript that blocks the drawing.']
    ],
    takeaways: [
      'LCP: is it here? INP: does it answer? CLS: does it stay still?',
      'Good: 2.5 s, 200 ms, 0.1, for 75 of 100 visits.',
      'Split LCP and INP into parts first, then repair.',
      'Lab for searching, field for judging.',
      'Measure your own users with `web-vitals` and `sendBeacon`.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 130', title: 'Three questions, three numbers',
        desc: 'Is it here? LCP. Does it answer? INP. Does it stay still? CLS.',
        caption: 'Each number belongs to a question that users have.',
        svg: `${B(6, 10, 108, 46, 'f-blue', 'Is it here?')}${B(122, 10, 116, 46, 'f-yellow', 'An answer?')}${B(246, 10, 108, 46, 'f-purple', 'Is it still?')}${A('M60 60 V76')}${A('M180 60 V76')}${A('M300 60 V76')}${B(6, 80, 108, 42, 'f-blue', 'LCP')}${B(122, 80, 116, 42, 'f-yellow', 'INP')}${B(246, 80, 108, 42, 'f-purple', 'CLS')}`
      },
      {
        id: 'parts', viewBox: '0 0 360 110', title: 'The four parts of LCP',
        desc: 'A bar with four parts: server, waiting, loading, drawing. At the end the content is visible.',
        caption: 'First find out which part is long.',
        svg: `${B(6, 20, 84, 50, 'f-grey', 'server')}${B(94, 20, 84, 50, 'f-yellow', 'waiting')}${B(182, 20, 84, 50, 'f-blue', 'loading')}${B(270, 20, 84, 50, 'f-purple', 'drawing')}${T(8, 96, 'click', 'd-dim d-small')}${T(312, 96, 'visible', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'A page that jumps',
        intro: 'Load the page and look at the heading.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="cl-s"> width and height are set</label><button type="button" class="cl-g">Load the page</button></div><div class="demo-stage"><div class="cl-p"><div class="cl-i"></div><b>The heading</b><p>And a text below it.</p></div></div><p class="demo-readout cl-r" aria-live="polite">Load the page.</p>`,
        css: '.cl-p{min-height:190px}.cl-i{height:0;border-radius:8px}.cl-i.res{height:110px;border:2px dashed var(--line)}.cl-i.img{height:110px;background:var(--accent)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          $('.cl-g').addEventListener('click', () => {
            const res = $('.cl-s').checked, i = $('.cl-i'); i.className = 'cl-i' + (res ? ' res' : ''); $('.cl-g').disabled = true;
            G.put($('.cl-r'), 'The text is here. The image is still loading…');
            setTimeout(() => { i.className = 'cl-i img'; $('.cl-g').disabled = false; G.put($('.cl-r'), res ? 'The image filled its reserved place. Nothing jumped: CLS 0.' : 'The image pushed the heading and the text down. This counts for CLS.'); }, 1200);
          });
        },
        read: 'Imagine that you wanted to click on a link in the text at exactly this moment.'
      }
    ],
    prereqs: [['html-basics', 'pages, images and attributes'], ['async-js', 'why JavaScript can block'], ['performance-basics', 'loading and drawing in general']],
    related: ['lcp-38s-nextjs-pdp', 'inp-5000-filter-optimization', 'cls-regression-nextjs-catalog', 'lighthouse-ci-pipeline', 'instant-back-forward', 'vitals', 'performance-rapid-fire'],
    staff: [
      'Put each metric beside a result that the product team follows, and prove cause and effect with an A/B test if it matters.',
      'Gate releases on steady lab values such as script size, and judge success by the field p75 per page type.',
      'Remember the blind spots: view changes in single-page apps, slow results behind a spinner, and pages that fail.',
      'Sample, store the rate, ignore tiny groups, and send route patterns instead of addresses that may hold personal data.'
    ],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp'],
      ['web.dev: LCP and its four parts', 'https://web.dev/articles/optimize-lcp'],
      ['GitHub: the web-vitals library', 'https://github.com/GoogleChrome/web-vitals'],
      ['web.dev: Cumulative Layout Shift (CLS)', 'https://web.dev/articles/cls'],
      ['web.dev: First Contentful Paint (FCP)', 'https://web.dev/articles/fcp']
    ],
    portal: { good: ['At the p75 of real visits: LCP up to 2.5 s, INP up to 200 ms (it replaced FID), CLS up to 0.1.', 'Split LCP and INP into parts before repairing. Send values with `sendBeacon` when the page is hidden.'], code: { lang: 'javascript', tags: ['performance', 'web-vitals', 'rum'], src: 'import { onCLS, onINP, onLCP } from \'web-vitals/attribution\';\nonLCP(add); onINP(add); onCLS(add); // queue the latest value\ndocument.addEventListener(\'visibilitychange\', () => {\n  if (document.visibilityState === \'hidden\') flush(); // navigator.sendBeacon\n});' } },
  });
})();
