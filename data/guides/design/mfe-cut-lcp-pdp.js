(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-cut-lcp-pdp', {
    schema: 3,
    id: 'mfe-cut-lcp-pdp',
    track: 'design',
    order: 31,
    level: 'Hard',
    title: 'Cut LCP on a PDP composed of four federated remotes',
    concepts: ['microfrontends', 'performance', 'cwv', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can find out why the main picture of a product page made of several parts appears late, and get it on the screen earlier step by step.',
    ask: ['How slow is it for real visitors, and on which devices?', 'What is the largest element: a picture or a text?', 'Is the page drawn on the server?', 'Who owns the page as a whole?'],
    plain: 'A product page is put together from four parts of four teams. Each team says: "Our part is quick." But for visitors the photo of the product only appears after five seconds. Nobody is lying. The time is lost **between** the parts: the shell loads a list, the list names a file, the file loads another one, and only at the very end does somebody know which photo it is.',
    start: {
      know: 'You know the Core Web Vitals, and that LCP measures when the largest element is visible.',
      need: 'Do not begin with improving. **Divide** the time first: into four pieces that add up to the whole. Nearly always one piece is far larger than the others. Only there is it worth doing something.'
    },
    words: [
      ['LCP', 'When the largest element in view has appeared.'], ['TTFB', 'Time until the first byte of the page arrives.'], ['Load delay', 'From the first byte until the browser asks for the picture.'], ['Load time', 'While the picture is on its way.'], ['Render delay', 'The picture is there but not yet shown.'], ['Round trip', 'To the server and back once.'], ['Preload scanner', 'Looks through the HTML in advance for files.'], ['fetchpriority', 'Tells the browser what is more important.'], ['Budget', 'How many kilobytes a part may have.']
    ],
    big: [
      { figure: 'four' },
      { ordered: ['Divide the time.', 'See the chain.', 'The picture belongs in the first HTML.', 'Say what is important.', 'Make it smaller and closer.', 'Keep it quick.'] }
    ],
    lesson: [
      {
        title: 'Divide the time',
        body: [
          { word: ['LCP', 'Below 2.5 seconds is good, measured with 75 of 100 real visitors. The number consists of four pieces:'] },
          { word: ['TTFB', '1. Until the first byte of the HTML is there.'] },
          { word: ['Load delay', '2. Until the browser **asks** for the picture. In this time it does not know yet that it needs it.'] },
          { word: ['Load time', '3. Until the picture has been loaded.'] },
          { word: ['Render delay', '4. Until it is really visible.'] },
          { play: { id: 'split', title: 'Try it: divide', js: "function pieces({ firstByte, asked, loaded, shown }) {\n  return { TTFB: firstByte, 'load delay': asked - firstByte, 'load time': loaded - asked, 'render delay': shown - loaded };\n}\nconst p = pieces({ firstByte: 0.6, asked: 3.4, loaded: 4.7, shown: 5.0 });\nconst all = Object.values(p).reduce((a, b) => a + b, 0);\nfor (const [k, v] of Object.entries(p)) console.log(k.padEnd(13), v.toFixed(1) + ' s ', '#'.repeat(Math.round(v / all * 40)));", task: 'Somebody suggests compressing the picture. How much could that bring at most here?' } },
          { think: { q: 'A team proposes making its script half as large. By which piece does it get quicker?', a: 'At most a little by the load delay. Look at the largest piece before you begin. Otherwise one works for a week for 0.05 seconds.' } }
        ]
      },
      {
        title: 'See the chain',
        body: [
          { word: ['Round trip', 'On a phone, one way to the server and back takes 100 to 200 ms, no matter how small the file is.'] },
          'With parts that are loaded in the browser, each step only knows the next one when it has finished:',
          { stepper: 'chain' },
          { play: { id: 'chain', title: 'Try it: count the steps', js: "const chain = ['HTML', 'shell.js', 'list of versions', 'remoteEntry.js', 'code of the gallery', 'data of the product', 'the picture'];\nconst trip = 0.17, work = 0.25;                          // seconds: way, and loading plus running\nlet t = 0;\nfor (const step of chain) { t += trip + work; console.log(t.toFixed(1) + ' s', step); }\nconsole.log('of this only for the ways:', (chain.length * trip).toFixed(1) + ' s');", task: 'Which of these steps does the picture really need?' } },
          'No single team sees this chain. Each measures its own piece, and this is short. So **one** person has to own the page as a whole.',
          { think: { q: 'Where do you see the chain?', a: 'In the network tab with a slow line: the bars form a staircase. Each step waits for the one before.' } }
        ]
      },
      {
        title: 'Into the first HTML',
        body: [
          { word: ['Preload scanner', 'As soon as the first piece of HTML arrives, the browser quickly looks through it and asks for everything it finds, even before any script runs.'] },
          'So the picture has to **stand in the HTML** as an ordinary `<img>`. Then the whole chain is no longer needed for it. This is the largest step of all.',
          { table: { title: 'What hides it from the browser', head: ['Mistake', 'Why'], rows: [
            ['drawn only by JavaScript', 'the scanner finds nothing'],
            ['as `background-image` in the CSS', 'only known when the CSS is there'],
            ['inside a `<Suspense>` that waits', 'comes later and hidden'],
            ['`loading="lazy"`', 'asked for only when the layout is clear']
          ] } },
          'The gallery with swiping may come later. It takes over the picture that is already there.',
          { play: { id: 'scan', title: 'Try it: what does the scanner find?', js: "const pages = {\n  'script draws it': '<div id=\"app\"></div><script src=\"shell.js\"></script>',\n  'background': '<div class=\"photo\"></div>',\n  'lazy': '<img src=\"pen.avif\" loading=\"lazy\">',\n  'right': '<img src=\"pen.avif\" fetchpriority=\"high\" width=\"600\" height=\"600\" alt=\"Pen\">',\n};\nfor (const [name, html] of Object.entries(pages)) {\n  const img = html.match(/<img[^>]*>/)?.[0];\n  console.log(name.padEnd(16), !img ? 'finds nothing' : /lazy/.test(img) ? 'finds it, but waits' : 'asks for it at once');\n}", task: 'Why do `width` and `height` belong to it? Think of another of the three vitals.' } },
          { think: { q: 'Who delivers this picture: the shell, or the team of the gallery?', a: 'The gallery team writes the HTML, but on the **server**. The shell puts it into the first piece and does not wait for the others.' } }
        ]
      },
      {
        title: 'Send the head before the answer is ready',
        body: [
          'The server needs 400 ms, because it asks for price and stock. In this time the browser sits there and waits. But the server already knows at the first millisecond **which** picture will be needed. Why not say it?',
          { table: { title: 'Two ways to say it early', head: ['Way', 'How', 'Condition'], rows: [
            ['**stream**', 'send the `<head>` and the picture first, everything else afterwards', 'the frame of the page must not depend on slow data'],
            ['**103 Early Hints**', 'the server or CDN sends a pre-answer with `Link: </img/pen.avif>; rel=preload; as=image`, then calculates', 'the CDN has to support it. It remembers the header from last time.']
          ] } },
          { play: { id: 'early', title: 'Try it: what does it bring?', task: 'Set the server to 80 ms. Is Early Hints still worth it?', js: "const server = 400, trip = 100, image = 300;                     // ms\nconst ways = {\n  'wait for everything':  server + trip + image,\n  'stream the head':      Math.max(20 + trip + image, 0),\n  '103 Early Hints':      Math.max(0 + trip + image, server),\n};\nfor (const [name, ms] of Object.entries(ways)) console.log(name.padEnd(22), 'picture there after', ms, 'ms', '#'.repeat(ms / 25));" } },
          'With hints the picture is there after 400 ms, but it can only be shown when the HTML has come. That is why the maximum stands in the calculation. Streaming has the advantage that the HTML with the `<img>` is already there.',
          'A trap when streaming: as soon as the first byte is out, the **status code** is fixed. If you notice afterwards that the product does not exist, you can no longer send a 404. So first ask quickly whether it exists (a small, stored question), and only then begin.',
          { think: { q: 'Which data may the first piece depend on?', a: 'Only on those that are there within a few milliseconds: name and picture of the product from the cache. Price and stock come later in the stream.' } }
        ]
      },
      {
        title: 'Say what is important',
        body: [
          { word: ['fetchpriority', 'The browser first takes pictures for unimportant, since it does not know which one is large. With `fetchpriority="high"` you tell it.'] },
          'But only for **one**. If everything is important, nothing is. All pictures further down get `loading="lazy"`.',
          { play: { id: 'prio', title: 'Try it: who gets the line first?', js: "function load(files, line = 200) {                       // KB per second, one after the other\n  let t = 0; const done = {};\n  for (const f of files.toSorted((a, b) => b.prio - a.prio)) { t += f.kb / line; done[f.name] = t.toFixed(1) + ' s'; }\n  return done;\n}\nconst f = p => [{ name: 'scripts', kb: 300, prio: 5 }, { name: 'picture', kb: 180, prio: p }, { name: 'others', kb: 200, prio: 0 }];\nconsole.log('without:', load(f(1)));\nconsole.log('high:   ', load(f(9)));", task: 'What got worse in the second line?' } },
          'You see the price: the scripts come later, so the buttons work later. Watch both. Therefore the "Buy" button should be a form that works without a script.',
          { think: { q: 'There is also `<link rel="preload">`. When do you need it?', a: 'If the picture cannot stand in the HTML as `<img>`, for example because it is a background. Otherwise the `<img>` itself is enough.' } }
        ]
      },
      {
        title: 'Smaller and closer',
        body: [
          'Now the browser asks early. Next the load time:',
          { list: ['**AVIF** or WebP instead of JPEG: often half the size.', '`srcset` and `sizes`: a phone gets a small picture.', '**The same address** as the page: every foreign host first needs a connection, which is two to three round trips.', 'From the CDN near the visitor.'] },
          { play: { id: 'size', title: 'Try it: which picture does a phone take?', js: "const srcset = { 400: 28, 800: 70, 1600: 210 };                 // width: KB\nfunction choose(cssWidth, dpr) {\n  const need = cssWidth * dpr;\n  const w = Object.keys(srcset).map(Number).find(w => w >= need) ?? 1600;\n  return 'needs ' + need + ' px, takes ' + w + ' (' + srcset[w] + ' KB)';\n}\nconsole.log('phone, sizes right: ', choose(360, 2));\nconsole.log('phone, sizes missing:', choose(980, 2));\nconsole.log('laptop:             ', choose(600, 1));", task: 'Without `sizes` the browser assumes the full width of the window. When is this wrong?' } },
          'The first byte comes last. It gets quicker if the page is kept ready in the CDN and the server does not wait for the slowest part.',
          { demo: 0 },
          { think: { q: 'Why the first byte only at the end? It comes first in time.', a: 'Because the effort is large (cache, labels, nothing personal), and on most such pages the load delay costs far more. Go by the size of the pieces, not by their order.' } }
        ]
      },
      {
        title: 'Keep it quick',
        body: [
          'In three months somebody adds a carousel, and all is as before. So watch it:',
          { word: ['Budget', 'Each part gets a limit: how many kilobytes of script may it bring at the **start**? The reviews: zero. They are only loaded when somebody scrolls there. If it is exceeded, the pipeline turns red.'] },
          { play: { id: 'budget', title: 'Try it: a check for the pipeline', js: "const firstHtml = '<h1>Pen</h1><img src=\"/pen.avif\" fetchpriority=\"high\" width=\"600\" height=\"600\" alt=\"Pen\"><form>…</form>';\nconst start = { gallery: 38, buy: 12, reviews: 0, also: 26 }, budget = { gallery: 40, buy: 15, reviews: 0, also: 0 };\nconst bad = [];\nconst img = firstHtml.match(/<img[^>]*fetchpriority=\"high\"[^>]*>/g) ?? [];\nif (img.length !== 1) bad.push('exactly one important picture is needed, found ' + img.length);\nif (/lazy/.test(img[0] ?? '')) bad.push('the main picture is lazy');\nfor (const p of Object.keys(start)) if (start[p] > budget[p]) bad.push(p + ': ' + start[p] + ' KB, allowed ' + budget[p]);\nconsole.log(bad.length ? 'RED\\n' + bad.join('\\n') : 'green');", task: 'Which team has to do something, and what?' } },
          'And measure with real visitors: all four pieces, together with the version of each part. Then one sees which release has made it slower.',
          { demo: 1 },
          { think: { q: 'The laboratory says 1.8 seconds, real visitors 3.4. Who is right?', a: 'The visitors. They have older phones and worse lines. The laboratory is good for comparing two versions.' } }
        ]
      },
      {
        title: 'Who gives way? The conversation between the teams',
        body: [
          'The technology is known. What is difficult is this: four teams share 2.5 seconds, and each finds its own part important. How do you divide?',
          { ordered: ['**Agree on the goal in one sentence**: "For 75 percent of visitors on a phone the picture is there after 2.5 seconds."', '**Divide the time into pieces**, not among teams. First byte 600, finding 100, loading 900, drawing 200. This leaves 700 as air.', '**Each part has a budget** for what it does before the picture: kilobytes of script, requests, long tasks. Usually this is 0.', '**Whoever wants more says what goes for it.** Not "is it allowed?", but "instead of what?"'] },
          { table: { title: 'Typical wishes', head: ['Wish', 'Answer'], rows: [
            ['"We only need one small script in the head."', 'How many ms does it cost before the picture? If it is not zero, after the picture.'],
            ['"Our carousel has to be there at once."', 'The first picture yes. The swiping comes with the script afterwards.'],
            ['"Marketing needs its tag at the top."', 'What is lost if it starts two seconds later? Measure it for a week.'],
            ['"It is only 30 kB."', 'Of how many? Show the list with all "only 30 kB" of this year.']
          ] } },
          'And tell the result as a story in numbers, not in milliseconds alone: "0.9 seconds quicker, and 2 percent more people reached the basket". Say honestly if you do not know whether one comes from the other. An A/B test in which half of the visitors get the slower version shows it.',
          { think: { q: 'One team exceeds its budget and has a good reason. What do you do?', a: 'Raise it openly and take it away somewhere else, with a name and a date. A budget that silently grows is none.' } }
        ]
      }
    ],
    deeper: [
      { title: 'If the largest element is a text', body: [
        'Then there is no loading. What counts is the first byte, the CSS, and the font: `font-display: swap`, and load it early.'
      ] },
      { title: 'A carousel at the top', body: [
        'The first picture as described, all others `lazy` or with `fetchpriority="low"`. If the first one depends on the visitor, decide it on the server.'
      ] },
      { title: 'From page to page', body: [
        'Whoever comes from the list can have the product page loaded in advance (Speculation Rules). Then LCP is almost zero. This is often easier than the last half second.'
      ] },
      { title: 'Without the parts at all?', body: [
        'One app would be quicker still. But first try what has been described here: the order of loading is the problem, and hardly the fact that there are several teams.'
      ] }
    ],
    walk: [
      'The first piece of HTML that the server sends. It does not wait for any other part:',
      { code: { label: 'product.html', lang: 'html', src: "<main>\n  <h1>Pen</h1>\n  <div data-part=\"gallery\">\n    <img src=\"/img/pen-800.avif\"\n         srcset=\"/img/pen-400.avif 400w, /img/pen-800.avif 800w, /img/pen-1600.avif 1600w\"\n         sizes=\"(max-width: 700px) 100vw, 600px\"\n         width=\"800\" height=\"800\" alt=\"Blue pen, seen from the side\"\n         fetchpriority=\"high\">\n  </div>\n  <form data-part=\"buy\" method=\"post\" action=\"/basket\">…</form>\n  <!-- the rest follows as soon as it is ready -->" } },
      'And the measurement with real visitors:',
      { code: { label: 'lcp.js', lang: 'js', src: "export function explain(entry, nav, resources, versions) {\n  const at = t => Math.max(0, t - (nav.activationStart ?? 0));        // loaded in advance: count from showing\n  const file = entry.url && resources.find(r => r.name === entry.url);\n  const ttfb = at(nav.responseStart);\n  const asked = Math.max(ttfb, file ? at(file.requestStart || file.startTime) : 0);\n  const loaded = Math.max(asked, file ? at(file.responseEnd) : 0);\n  const shown = Math.max(loaded, at(entry.startTime));\n  const part = entry.element?.closest?.('[data-part]')?.dataset.part ?? 'page';\n  return {\n    part, version: versions[part] ?? null,\n    ttfb, loadDelay: asked - ttfb, loadTime: loaded - asked, renderDelay: shown - loaded, lcp: shown,\n  };\n}\n\nexport function watchLcp(versions, send) {\n  let last;\n  const watch = new PerformanceObserver(list => { last = list.getEntries().at(-1); });\n  watch.observe({ type: 'largest-contentful-paint', buffered: true });\n  addEventListener('visibilitychange', () => {                        // the last one counts\n    if (document.visibilityState !== 'hidden' || !last) return;\n    const [nav] = performance.getEntriesByType('navigation');\n    send(explain(last, nav, performance.getEntriesByType('resource'), versions));\n    last = null;\n  });\n}" } },
      { lines: { title: 'What to notice', lang: 'html', rows: [
        ['fetchpriority="high"', 'Exactly once per page.'],
        ['width, height', 'Keep the room free, so that nothing jumps.'],
        ['<form method="post">', 'Buying works before any script.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Beginning with `React.memo` and smaller scripts.', right: 'Divide first. Then work on the largest piece.' },
      { wrong: '`loading="lazy"` for the main picture.', right: 'Lazy for all others.' },
      { wrong: 'The gallery is in a `Suspense` that waits.', right: 'The picture belongs in the first piece of HTML.' },
      { wrong: '`fetchpriority="high"` for five pictures.', right: 'For one.' },
      { wrong: 'Each team measures its own part.', right: 'Somebody owns the whole page.' },
      { wrong: 'Beginning to stream before you know whether the product exists.', right: 'The status code is fixed with the first byte. First ask quickly, then begin.' }
    ],
    say: [
      'I first divide LCP into four pieces: first byte, load delay, load time and render delay. On a page made of parts, the load delay is mostly the largest, because the picture only becomes known at the end of a chain.',
      'So the first step is to put the picture as an ordinary `<img>` into the first piece of HTML, not lazy, not in a waiting `Suspense`, with `fetchpriority="high"`.',
      'Then its size: AVIF, `srcset`, the right `sizes`, and the same host. The first byte comes last.',
      'At the same time I watch when one can use the page, since the scripts now come later. And so that it stays quick, there is a check of the first HTML, a budget per part, and measurements from real visitors with the versions.'
    ],
    follow: [
      ['How do you convince four teams?', 'With one picture: the staircase of the page, with the name of a team on each step. Then it is no longer about who is to blame, but about the gaps in between.'],
      ['What is the quickest success?', 'The `<img>` in the HTML. Often it is a matter of a day and brings more than a second.'],
      ['What does it do to INP?', 'Little by itself. But if all parts hydrate at the same time, the page hangs. So hydrate in pieces, first what is visible.'],
      ['How do you prove that it was your change?', 'Give it to half of the visitors, and compare both halves at the same time. A comparison with last week also measures the weather and the advertising.'],
      ['The server needs 400 ms. How does the picture come earlier nevertheless?', 'I stream the head and the `<img>` first and send slow data afterwards. Or the CDN sends 103 Early Hints with a preload.'],
      ['How do you divide a time budget among teams?', 'First into pieces of the loading, then per part what it may do before the picture. Whoever needs more says what goes for it.']
    ],
    quiz: [
      ['What are the four pieces of LCP?', 'First byte, load delay, load time, render delay.'],
      ['Why is the load delay large with several parts?', 'The picture is only known at the end of a chain.'],
      ['What does the preload scanner look through?', 'The HTML that has arrived, before any script.'],
      ['How many pictures get `fetchpriority="high"`?', 'One.'],
      ['What is the price of it?', 'The scripts come later.'],
      ['What keeps the page quick?', 'A check of the first HTML, budgets, and real measurements.'],
      ['Why can one not send a 404 any more after beginning to stream?', 'The status code is sent before the first byte of the content.']
    ],
    takeaways: [
      'Divide before you improve.',
      'The time is lost between the parts.',
      'What matters stands in the first HTML.',
      'One thing is important, not five.',
      'Somebody owns the whole page.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 170', title: 'Five seconds, divided',
        desc: 'Before: 0.6 2.8 1.3 0.3; after: 0.6 0.1 0.6 0.1.',
        caption: 'The large yellow piece is where the browser does not yet know that it needs the picture.',
        svg: `${T(8, 18, 'before: 5.0 s', 'd-bold')}${[[0, 0.6, 'f-grey'], [0.6, 2.8, 'f-yellow'], [3.4, 1.3, 'f-blue'], [4.7, 0.3, 'f-red']].map(([s, w, c]) => `<rect class="${c}" x="${8 + s * 68}" y="26" width="${w * 68 - 2}" height="30" rx="3"/>`).join('')}${T(8, 88, 'after: 1.4 s', 'd-bold')}${[[0, 0.6, 'f-grey'], [0.6, 0.1, 'f-yellow'], [0.7, 0.6, 'f-blue'], [1.3, 0.1, 'f-red']].map(([s, w, c]) => `<rect class="${c}" x="${8 + s * 68}" y="96" width="${w * 68 - 2}" height="30" rx="2"/>`).join('')}${[['first byte', 'f-grey'], ['load delay', 'f-yellow'], ['load time', 'f-blue'], ['render', 'f-red']].map(([t, c], i) => `<rect class="${c}" x="${8 + i * 90}" y="144" width="12" height="12" rx="2"/>` + T(24 + i * 90, 154, t, 'd-dim d-small')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'chain', viewBox: '0 0 360 170', title: 'The staircase',
        desc: 'Steps shell, list, entry, code, data, picture; then picture direct from HTML.',
        svg: frames([[1, 'The HTML is there. It only contains a script.'], [3, 'The shell loads the list, the list names the file of the gallery.'], [6, 'The file loads its code, and this loads the data. Only now is it known which picture it is.'], [0, 'With the picture in the HTML: it is asked for at once. The rest takes its time beside it.']].map(([n, t]) => [t, (n ? ['HTML', 'shell', 'list', 'entry', 'code', 'data', 'picture'].slice(0, n + 1) : ['HTML', 'picture', 'shell', 'the rest']).map((x, i) => `<rect class="${x === 'picture' ? 'f-green' : x === 'HTML' ? 'f-blue' : 'f-grey'}" x="${n ? 6 + i * 46 : (i ? 60 : 6) + (i === 3 ? 60 : 0)}" y="${4 + i * 23}" width="${n ? 72 : i === 1 ? 72 : 60 + (i === 3 ? 40 : 0)}" height="20" rx="4"/>` + T((n ? 42 + i * 46 : i === 0 ? 36 : i === 1 ? 96 : i === 2 ? 90 : 170), 18 + i * 23, x, 'd-dim d-small d-mid')).join('')]))
      }
    ],
    demos: [
      {
        title: 'Step by step to a quick picture',
        intro: 'Switch on improvements. In which order do they bring the most?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="lp" value="h"> picture in the first HTML</label><label><input type="checkbox" class="lp" value="p"> fetchpriority="high"</label><label><input type="checkbox" class="lp" value="a"> AVIF in the right size</label><label><input type="checkbox" class="lp" value="c"> HTML from the CDN</label><label><input type="checkbox" class="lp" value="s"> half as much script</label></div><div class="demo-stage"><div class="lp-b" role="img" aria-label="The four pieces"></div><b class="lp-o"></b></div><p class="demo-readout lp-r" aria-live="polite"></p>`,
        css: `.lp-b{display:flex;height:28px;margin-bottom:8px}.lp-b i{height:100%}`,
        js(root, G) {
          const $ = s => root.querySelector(s), C = ['var(--muted)', 'var(--accent)', 'var(--good)', 'var(--bad)'];
          function draw() { const on = new Set([...root.querySelectorAll('.lp:checked')].map(x => x.value)), h = on.has('h'), p = on.has('p'); const v = [on.has('c') ? .25 : .6, h ? (p ? .1 : .7) : on.has('s') ? 2.6 : 2.8, (on.has('a') ? .5 : 1.3) * (p && h ? .8 : 1), h ? .1 : .3], sum = v.reduce((a, b) => a + b, 0); $('.lp-b').replaceChildren(...v.map((x, i) => { const e = document.createElement('i'); e.style.width = x / 5 * 100 + '%'; e.style.background = C[i]; return e; })); G.put($('.lp-o'), sum.toFixed(2) + ' s'); G.put($('.lp-r'), (sum <= 2.5 ? 'Good, under 2.5 seconds.' : 'Still too slow.') + (p && !h ? ' The priority does nothing as long as the picture is unknown.' : '') + ' Pieces: ' + v.map(x => x.toFixed(1)).join(' + ')); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Grey: first byte, blue: load delay, green: load time, red: render delay. The numbers are an example.'
      },
      {
        title: 'Which piece does it help?',
        intro: 'A colleague makes a suggestion.',
        markup: `<div class="demo-stage"><b class="wp-q"></b></div><div class="demo-controls"><button type="button" data-a="0">First byte</button><button type="button" data-a="1">Load delay</button><button type="button" data-a="2">Load time</button><button type="button" data-a="3">Render delay</button><button type="button" class="wp-n">Next</button></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['first byte', 'load delay', 'load time', 'render delay']; const Q = [['"Let us deliver AVIF."', 2, 'The picture gets smaller.'], ['"The server should not wait for the reviews."', 0, 'The HTML begins earlier.'], ['"Put the img into the HTML."', 1, 'The browser learns of it at once.'], ['"Fade the picture in softly for half a second."', 3, 'And it makes it worse!'], ['"Take loading=lazy off the main picture."', 1, 'It is asked for earlier.']]; let at = 0;
          const draw = () => { G.put($('.wp-q'), Q[at][0]); G.put($('.wp-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wp-r'), (+b.dataset.a === a ? 'Right. ' : 'It is the ' + N[a] + '. ') + w); });
          $('.wp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A suggestion is only as good as the piece that it shortens is large.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what is measured and what is good'], ['mfe-ssr-versions-hydration-cache', 'pages from the server with a plan'], ['mfe-remote-entry-contracts', 'how a part is loaded']],
    related: ['mfe-ssr-versions-hydration-cache', 'mfe-observability-team-attribution', 'mfe-fault-isolation-degradation', 'mfe-concurrent-ab-experiments', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      'One owner for the page, not only for the parts.',
      'Budgets by swapping: 10 KB more, 10 KB less.',
      'Prove the benefit with half of the visitors.',
      'The tag manager gets a budget too.'
    ],
    sources: [
      ['web.dev: how to improve Largest Contentful Paint', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: Fetch Priority API', 'https://web.dev/articles/fetch-priority'],
      ['MDN: LargestContentfulPaint', 'https://developer.mozilla.org/en-US/docs/Web/API/LargestContentfulPaint'],
      ['MDN: rel=modulepreload', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload'],
      ['MDN: 103 Early Hints', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103'],
      ['React: Suspense and streaming', 'https://react.dev/reference/react/Suspense'],
      ['web-vitals: the library with attribution', 'https://github.com/GoogleChrome/web-vitals']
    ],
    portal: {
      good: ['Divide LCP into first byte, load delay, load time and render delay. With several parts, the **load delay** is the largest: shell, list, entry, code, data, picture, each a round trip. The greatest step is an ordinary `<img fetchpriority="high">` in the first piece of HTML, not lazy and not in a waiting `Suspense`.', 'Then AVIF, `srcset` with the right `sizes`, the same host, and last the HTML from the CDN. The price: scripts come later, so "Buy" should be a form that works without them. Keep it with a check of the first HTML, a budget per part, and real measurements with versions.'],
      code: { lang: 'js', tags: ['lcp', 'fetchpriority', 'rum', 'microfrontends'], src: "function explain(entry, nav, resources) {              // the four pieces of LCP\n  const file = resources.find(r => r.name === entry.url);\n  const ttfb = nav.responseStart;\n  const asked = Math.max(ttfb, file ? file.requestStart || file.startTime : 0);\n  const loaded = Math.max(asked, file?.responseEnd ?? 0);\n  const shown = Math.max(loaded, entry.startTime);\n  return {\n    ttfb,\n    loadDelay: asked - ttfb,          // large? the picture is known too late\n    loadTime: loaded - asked,         // large? too big, or another host\n    renderDelay: shown - loaded,      // large? hidden, or the main thread is busy\n  };\n}" }
    }
  });
})();
