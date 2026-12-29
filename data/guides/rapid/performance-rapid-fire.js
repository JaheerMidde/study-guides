(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('performance-rapid-fire', {
    schema: 3,
    id: 'performance-rapid-fire',
    track: 'rapid',
    order: 14,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Performance rapid-fire: 15 quick questions',
    concepts: ['performance', 'core web vitals', 'revision'],
    goal: 'After this guide you can answer 15 short questions about performance with the right words, numbers and one measure each.',
    ask: ['**Values:** What are LCP, INP and CLS, and which numbers are good?', '**Loading:** What do `preload`, `async`, `defer` and code splitting do?', '**Rendering:** What is a long task? Reflow, repaint, composite?', '**React:** When does `memo` help?', '**Method:** How do you find a slow place?'],
    plain: '"The page is slow. What do you do?" This question comes in nearly every interview. Behind it stand fifteen small questions, and each one has a number or a word that they want to hear.',
    start: {
      know: 'You know Core Web Vitals, the rendering pipeline, caching and the DevTools.',
      need: 'Each good answer follows one line: **measure, find the cause, change one thing, measure again.** Name a number whenever you can.'
    },
    words: [
      ['Core Web Vitals', 'Three values with which Google describes the experience of a page: LCP, INP and CLS.'], ['TTFB', 'Time to First Byte: from the request until the first byte of the answer.'], ['Long task', 'Work on the main thread that takes longer than 50 milliseconds.'], ['Main thread', 'The one thread on which JavaScript, style, layout and most events run.'], ['Reflow', 'The browser calculates sizes and positions again. Also called layout.'], ['Tree shaking', 'The bundler leaves out exports that nobody uses.'], ['Field data', 'Measured values of real visitors, in contrast to a test in the laboratory.'], ['75th percentile', 'The value that 75 per cent of the visits reach or beat.']
    ],
    big: [
      { figure: 'vitals' },
      { table: { title: 'The 15 questions', head: ['Values and method', 'Loading', 'Running'], rows: [['1. LCP', '6. The path to the first picture', '11. Long tasks'], ['2. INP', '7. `async`, `defer`, `module`', '12. Reflow, repaint, composite'], ['3. CLS', '8. `preload`, `preconnect`, `prefetch`', '13. Lists with 10,000 rows'], ['4. Lab or field', '9. Code splitting', '14. `memo` in React'], ['5. Where do you begin?', '10. Caching', '15. Memory leaks']] } }
    ],
    lesson: [
      { title: 'Values: questions 1 to 3', body: [
        { word: ['Core Web Vitals', 'Measured at the 75th percentile, separately for phones and computers.'] },
        { think: { q: '1. What is LCP?', a: 'Largest Contentful Paint: when the largest picture or text block in the window is visible. Good is 2.5 seconds or less. It has four parts: TTFB, resource load delay, resource load duration and element render delay. I look at which part is the largest before I change anything.' } },
        { think: { q: '2. What is INP?', a: 'Interaction to Next Paint: how long it takes from a click, tap or key press to the next frame, roughly the slowest interaction of the visit. Good is 200 milliseconds or less. It replaced FID in 2024. It consists of input delay, processing time and presentation delay.' } },
        { think: { q: '3. What is CLS?', a: 'Cumulative Layout Shift: how much content jumps without the person having done anything. Good is 0.1 or less. It has no unit. Usual causes: pictures without width and height, adverts, fonts, content that is inserted above. The repair is nearly always to reserve space.' } }
      ] },
      { title: 'Method: questions 4 and 5', body: [
        { word: ['Field data', 'From real visitors, for example through the `web-vitals` library or the Chrome UX Report.'] },
        { word: ['75th percentile', 'An average hides the slow quarter. This value does not.'] },
        { play: { id: 'p75', title: 'Try it: average or 75th percentile', task: 'Add two very slow visits. Which of the values reacts, and which one describes most people?', js: 'const lcp = [1.2, 1.4, 1.3, 1.5, 1.6, 2.0, 2.2, 4.8, 5.1, 1.4, 1.7, 3.9];\nconst sorted = lcp.toSorted((a, b) => a - b);\nconst percentile = p => sorted[Math.ceil(sorted.length * p) - 1];\nconst mean = lcp.reduce((sum, x) => sum + x, 0) / lcp.length;\nconsole.log(\'average\', mean.toFixed(1), \'median\', percentile(0.5), \'p75\', percentile(0.75));' } },
        { think: { q: '4. Lighthouse shows 98, and customers complain. How can that be?', a: 'Lighthouse is one test in a laboratory: one device, one network, no login, no interaction. Real visitors have older phones, other pages and full carts. Lab data help to find a cause and to test a repair. Field data decide whether there is a problem.' } },
        { think: { q: '5. A page is slow. Where do you begin?', a: 'With a sharper question: which page, which device, loading or reacting? Then I look at field data to find the value that is bad, record it in the Performance panel with a throttled CPU, name the largest part, change that, and measure again. I do not begin with `useMemo`.' } }
      ] },
      { title: 'Loading: questions 6 to 10', body: [
        { word: ['TTFB', 'Good is about 0.8 seconds or less. Everything else comes on top of it.'] },
        { think: { q: '6. How do you make the main picture appear sooner?', a: 'It must stand in the HTML, so that the browser finds it without JavaScript. Not lazy, `fetchpriority="high"`, the right size through `srcset`, a modern format, from a CDN. And nothing that blocks rendering in front of it.' } },
        { think: { q: '7. `async`, `defer` and `type="module"`?', a: 'A plain script stops the parser. `async` loads in parallel and runs as soon as it is there, in any order: for independent scripts such as analytics. `defer` runs after the HTML has been parsed, in order. Modules are deferred by default.' } },
        { think: { q: '8. `preconnect`, `preload` and `prefetch`?', a: '`preconnect` opens the connection to another domain in advance. `preload` loads something that **this** page surely needs soon, but that the browser would find late, such as a font. `prefetch` loads something for the **next** page with low priority. Too many preloads take bandwidth from the important things.' } },
        { word: ['Tree shaking', 'Works with ES modules only, and only if a module has no side effects.'] },
        { think: { q: '9. What do you split off, and what not?', a: 'By route first, then heavy parts that not everybody opens: an editor, a chart, a map. Not the content of the first screen, or it comes even later. In React with `lazy` and `Suspense`. Too many tiny files cost requests and compress worse.' } },
        { think: { q: '10. How do you set cache headers?', a: 'Files with a hash in their name: `max-age=31536000, immutable`, because a new content has a new name. HTML: `no-cache`, which means "ask every time", so a release is visible at once. Personal answers: `private` or `no-store`.' } }
      ] },
      { title: 'Running: questions 11 and 12', body: [
        { word: ['Main thread', 'While a function runs there, no click is processed and no frame is drawn.'] },
        { word: ['Long task', 'Anything over 50 milliseconds. Break it up, move it away, or leave it out.'] },
        { play: { id: 'yield', title: 'Try it: let a click through', wait: 900, task: 'Remove the line with `await`. When does the click come then?', js: 'const work = ms => { const end = performance.now() + ms; while (performance.now() < end); };\nconst pause = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r, 0));\nsetTimeout(() => console.log(\'click handled\'), 5);\n(async () => {\n  for (let part = 1; part <= 4; part++) {\n    work(10);\n    console.log(\'part\', part);\n    await pause();\n    if (part === 1) await new Promise(r => setTimeout(r, 5));     // so that the order is always the same here\n  }\n})();' } },
        { think: { q: '11. How do you shorten a long task?', a: 'First I look for unnecessary work. Then I break it into chunks and yield to the browser in between, for example with `scheduler.yield()`. Pure calculation goes into a web worker. In React, `useTransition` makes a render interruptible. And feedback for the click comes first, the expensive part after the next paint.' } },
        { word: ['Reflow', 'Expensive, because one changed width can move many other elements.'] },
        { think: { q: '12. Reflow, repaint and composite?', a: 'Changing `width` or `top` needs layout, paint and compositing. A colour needs paint and compositing. `transform` and `opacity` can be done by the compositor alone, without the main thread. So I animate these two. Layout thrashing means writing and reading sizes in turn, which forces a layout each time.' } }
      ] },
      { title: 'React and memory: questions 13 to 15', body: [
        { think: { q: '13. A list has 10,000 rows. What do you do?', a: 'Virtualise: render only the visible rows plus some reserve. Before that, I ask whether pages or a search would be better for people. `content-visibility: auto` is a cheap alternative that keeps all elements in the DOM, so that searching with Ctrl+F still works.' } },
        { think: { q: '14. When does `memo` help in React?', a: 'If a component renders often with the same props, and the render is expensive. All props must be stable, or it compares in vain. Often it is better to move state down, or to pass `children`. The React Compiler memoises automatically. I check with the Profiler, before and after.' } },
        { think: { q: '15. How do you find a memory leak?', a: 'Three heap snapshots: before, after doing something ten times, and after the garbage collection. What grows by ten each time is suspicious. The usual causes: listeners, timers and subscriptions without a cleanup, and caches without a limit. "Detached" DOM nodes point to them.' } }
      ] }
    ],
    deeper: [
      { title: 'Budgets', body: [
        'A budget is a limit that the pipeline checks: "at most 170 kilobytes of compressed JavaScript per route", "LCP in the test below 2.5 seconds". Without it, a page becomes slower with each feature, and nobody is responsible. A pull request that breaks it needs a reason.'
      ] },
      { title: 'Why the slow device decides', body: [
        'A cheap phone runs JavaScript four to six times slower than your laptop. 100 milliseconds on your desk are half a second there. So test with "CPU: 6x slowdown" in the DevTools, and even better once on a real phone.'
      ] },
      { title: 'Third-party scripts', body: [
        'Tag managers, chats and tests often cause most of the long tasks. Load them after the page has become usable, only on pages that need them, and measure each one alone. Partytown moves some of them into a worker, but not every script works there.'
      ] },
      { title: 'Feeling and fact', body: [
        'A skeleton does not make a page faster, but it makes waiting more bearable. An optimistic update hides 300 milliseconds. Say openly that this is perceived performance, and that it does not replace the real one.'
      ] }
    ],
    walk: [
      'The large question, answered in one minute. It uses nearly all small answers:',
      { code: { label: '"Our product page is slow. What do you do?"', lang: 'text', src: '"First I check the field data: which metric, which page, which devices?\n Let us say LCP at the 75th percentile is 4.1 seconds on phones.\n\n I split it into its four parts. If TTFB is 1.8 seconds, I look at the\n server and the CDN. If the resource load delay is large, the browser\n finds the picture too late: it is lazy, or JavaScript inserts it.\n\n I change that one thing: picture into the HTML, high fetch priority,\n correct sizes. I compare it in the lab with a throttled phone,\n release it, and look at the field data again after some days.\n\n At the end I add a budget, so that it stays that way."', notes: ['**It begins with a question and a number**, not with a tool.', '**One cause, one change.** Otherwise nobody knows what helped.', '**The end** shows that you think beyond the repair.'] } }
    ],
    mistakes: [
      { wrong: '"I would use `useMemo` everywhere."', right: 'First measure, then the largest part.' },
      { wrong: 'Quoting the Lighthouse score as proof.', right: 'Field data at the 75th percentile.' },
      { wrong: '"FID must be below 100 milliseconds."', right: 'INP replaced FID in 2024: 200 milliseconds.' },
      { wrong: '`loading="lazy"` on every picture.', right: 'Not on the LCP picture.' }
    ],
    say: [
      'I start from field data at the 75th percentile and find out which metric is bad: LCP for loading, INP for responsiveness, CLS for stability. The limits are 2.5 seconds, 200 milliseconds and 0.1.',
      'For LCP I split the time into TTFB, load delay, load duration and render delay, and fix the largest part. Usually the image is discovered too late.',
      'For INP I look for long tasks, break them up, yield to the main thread and give feedback before the expensive work.',
      'I change one thing at a time, verify it with a throttled profile and then in the field, and protect it with a budget in CI.'
    ],
    follow: [
      ['Which single change has helped you most?', 'Tell one real case with numbers before and after. If you have none, take a page of your own today, measure it, repair one thing and note the numbers.'],
      ['Is SSR always faster than CSR?', 'Content usually appears sooner. But TTFB grows, and with much hydration the page looks finished without reacting. So measure both, LCP and INP.'],
      ['How do you load fonts without a jump?', '`font-display: swap` shows text at once, and `size-adjust` on the fallback font gives it nearly the same width. Preload only the one or two files that the first screen needs, in WOFF2.'],
      ['How do you convince a team to invest time?', 'With their own data: conversion of fast and slow visits side by side. That is not a proof of a cause, so I suggest an experiment on one page.']
    ],
    quiz: [
      ['Which LCP is good?', '2.5 seconds or less.'],
      ['Which INP is good?', '200 milliseconds or less.'],
      ['Which CLS is good?', '0.1 or less.'],
      ['From how many milliseconds is a task "long"?', 'More than 50.'],
      ['Which two CSS properties are cheap to animate?', '`transform` and `opacity`.'],
      ['Which header fits a file with a hash in its name?', '`max-age=31536000, immutable`']
    ],
    takeaways: [
      'Measure, cause, one change, measure.',
      '2.5 s, 200 ms, 0.1 at the 75th percentile.',
      'The largest part first.',
      'Free the main thread.',
      'A budget keeps it fast.'
    ],
    figures: [
      { id: 'vitals', viewBox: '0 0 360 160', title: 'Three values, three limits', desc: 'LCP 2.5 and 4 s; INP 200 and 500 ms; CLS 0.1 and 0.25.', caption: 'Green is good, yellow needs improvement, red is poor.',
        svg: `${[['LCP', '2.5 s', '4 s'], ['INP', '200 ms', '500 ms'], ['CLS', '0.1', '0.25']].map(([n, a, b], i) => `${T(26, 34 + i * 50, n, 'd-bold d-mid')}<rect class="f-green" x="60" y="${16 + i * 50}" width="120" height="26"/><rect class="f-yellow" x="180" y="${16 + i * 50}" width="90" height="26"/><rect class="f-red" x="270" y="${16 + i * 50}" width="86" height="26"/>${T(180, 58 + i * 50, a, 'd-dim d-small d-mid')}${T(270, 58 + i * 50, b, 'd-dim d-small d-mid')}`).join('')}` }
    ],
    steppers: [
      { id: 'lcp', viewBox: '0 0 360 120', title: 'The four parts of LCP', desc: 'TTFB, load delay, load duration, render delay.',
        svg: frames([[0, 'TTFB: until the HTML begins to arrive. Repair: CDN, cache, faster server.'], [1, 'Resource load delay: the browser does not yet know the picture, or it has a low priority. Repair: into the HTML, not lazy, high priority.'], [2, 'Resource load duration: the transfer. Repair: smaller file, better format, near server.'], [3, 'Element render delay: the picture is there but not visible. Repair: less CSS and JavaScript that blocks.']].map(([n, t]) => [t, `${[[4, 70, 'TTFB'], [76, 110, 'delay'], [188, 104, 'load'], [294, 62, 'render']].map(([x, w, s], i) => B(x, 40, w, 44, i === n ? 'f-yellow' : 'f-grey', s)).join('')}`])) }
    ],
    after: [{ stepper: 'lcp' }],
    demos: [],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'the three values'], ['critical-rendering-path', 'from HTML to pixels'], ['lazy-loading-code-splitting', 'loading later'], ['http-caching-etag', 'cache headers'], ['reflow-repaint-composite', 'layout and paint'], ['vitals', 'measuring real visitors']],
    related: ['lcp-38s-nextjs-pdp', 'inp-5000-filter-optimization', 'cls-regression-nextjs-catalog', 'find-memory-leak', 'react-rapid-fire', 'core-web-vitals-lcp-inp-cls', 'vitals'],
    staff: ['Connect a value with an outcome for the business.', 'Say who watches the budget, and what happens when it is broken.', 'Name something that you deliberately left slow, and why.'],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: Optimise LCP', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: Optimise long tasks', 'https://web.dev/articles/optimize-long-tasks'],
      ['MDN: Resource hints and preload', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload']
    ],
    portal: { good: ['Good at the 75th percentile: LCP 2.5 s, INP 200 ms, CLS 0.1. Field data decide, the lab explains. Split LCP into TTFB, load delay, load duration and render delay, and repair the largest part.', 'Long tasks are over 50 ms: break up, yield, or move to a worker. Animate `transform` and `opacity`. Hashed files `immutable`, HTML `no-cache`. One change at a time, then a budget.'], code: { lang: 'html', tags: ['performance', 'revision'], src: '<link rel="preconnect" href="https://images.example.com">\n<img src="/bag-800.avif" srcset="/bag-400.avif 400w, /bag-800.avif 800w" sizes="100vw"\n     width="800" height="800" fetchpriority="high" alt="Blue bag">      <!-- the LCP picture: never lazy -->\n<img src="/similar.avif" width="400" height="400" loading="lazy" alt="Red bag">\n<script src="/app.4f2a.js" defer></script>\n<script src="https://stats.example.com/s.js" async></script>' } }
  });
})();
