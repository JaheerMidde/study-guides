(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-ssr-versions-hydration-cache', {
    schema: 3,
    id: 'mfe-ssr-versions-hydration-cache',
    track: 'design',
    order: 30,
    level: 'Hard',
    title: 'Server-side rendering with federated remotes: versions, hydration, and cache invalidation',
    concepts: ['microfrontends', 'ssr', 'caching', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why a page that comes ready from the server only continues properly in the browser with exactly the same versions, and how to cache such pages in spite of releases.',
    ask: ['Which parts are drawn on the server?', 'How long is a finished page kept?', 'How often does each team release?', 'Is there something personal on the page?'],
    plain: 'The server draws a page from parts of four teams and keeps the finished HTML for a day. At noon the team of the reviews releases version 42. Somebody gets the kept page from the morning: the HTML is from version **41**, but the browser loads the script of version **42**. For a moment all looks well. Then the reviews flicker, and the text that the person was just typing is gone.',
    start: {
      know: 'You know that the server can send finished HTML, that React then "hydrates" it, and what a CDN cache is.',
      need: 'Two sentences carry everything. Each page **remembers** with which versions it was drawn, and the browser takes exactly these. And the files of old versions **stay**, as long as a page that needs them can still turn up somewhere.'
    },
    words: [
      ['SSR', 'The server draws the page and sends finished HTML.'], ['Hydration', 'React connects itself to the HTML that is already there.'], ['Mismatch', 'HTML and script do not say the same.'], ['Plan', 'The list of versions with which this page was drawn.'], ['Suspense boundary', 'React repairs at most up to here.'], ['Retention', 'How long old files are kept.'], ['Cache tag', 'A label on a kept page, for example `part:reviews`.'], ['Stale-while-revalidate', 'Still give out the old one, and draw a new one in the background.'],
      ['ESI', 'Marks in the HTML at which the CDN puts in another piece.'],
      ['Edge rendering', 'Building the page in a data centre close to the visitor.']
    ],
    big: [
      { figure: 'plan' },
      { ordered: ['What happens if it does not fit.', 'One plan per page.', 'Pass on data safely.', 'Keep the old files.', 'Mark pages instead of throwing them away.', 'Nothing personal in it.'] }
    ],
    lesson: [
      {
        title: 'If it does not fit',
        body: [
          { word: ['SSR', 'The server sends HTML that can be seen at once. But no button works yet.'] },
          { word: ['Hydration', 'Then the script comes. React draws the page once more in memory, compares it with the HTML, and attaches the click handlers.'] },
          { word: ['Mismatch', 'If both do not agree, React does **not** crash. It repairs. And that is precisely why nobody notices it:'] },
          { table: { title: 'What React does', head: ['Difference', 'Reaction'], rows: [
            ['another text or element', 'throws the HTML away and draws anew'],
            ['only another attribute, such as `class`', 'leaves it **wrong**, without a word in production']
          ] } },
          { word: ['Suspense boundary', 'It throws away everything up to the next `<Suspense>`. If there is none, the whole page. Whatever has been typed there is lost.'] },
          { play: { id: 'repair', title: 'Try it: how much is redrawn?', js: "const page = { name: 'page', parts: ['header', 'product', 'reviews', 'footer'] };\nfunction hydrate(html, script, boundaries) {\n  const wrong = page.parts.filter(p => html[p] !== script[p]);\n  if (!wrong.length) return 'everything fits, nothing is redrawn';\n  return 'redrawn: ' + (wrong.every(p => boundaries.includes(p)) ? wrong.join(', ') : 'THE WHOLE PAGE');\n}\nconst v41 = { header: 1, product: 7, reviews: 41, footer: 1 }, v42 = { ...v41, reviews: 42 };\nconsole.log(hydrate(v41, v41, []));\nconsole.log(hydrate(v41, v42, []));\nconsole.log(hydrate(v41, v42, ['product', 'reviews']));", task: 'What does this mean for parts of different teams?' } },
          { think: { q: 'So each part gets its own `<Suspense>`. Does this solve the problem?', a: 'No, it only limits the damage. The reviews still flicker. The cause is that HTML and script come from different versions.' } }
        ]
      },
      {
        title: 'One plan per page',
        body: [
          { word: ['Plan', 'When drawing, the server asks **once** which versions count now, holds on to this list, draws with it, and writes it into the page.'] },
          { stepper: 'match' },
          'The browser reads this list and loads **exactly these** files. It never asks for the newest version. That comes with the next page.',
          { play: { id: 'plan', title: 'Try it: the plan travels along', js: "let live = { reviews: 41 };\nfunction draw() {\n  const plan = Object.freeze({ ...live });                     // asked once\n  return { html: 'reviews v' + plan.reviews, plan };\n}\nfunction browser(page, how) {\n  const script = how === 'newest' ? live.reviews : page.plan.reviews;\n  return page.html + ' + script v' + script + (page.html.endsWith('v' + script) ? '  fits' : '  MISMATCH');\n}\nconst kept = draw();                                            // lies in the cache from now on\nlive = { reviews: 42 };                                         // release at noon\nconsole.log('newest:', browser(kept, 'newest'));\nconsole.log('plan:  ', browser(kept, 'plan'));\nconsole.log('new page:', browser(draw(), 'plan'));", task: 'Why does the server have to ask once at the beginning and not anew for each part?' } },
          { think: { q: 'Next.js with a single app: why does one not have this problem there?', a: 'There the HTML and all scripts come from **one** build, and the file names stand in the HTML. The plan is therefore already in it. Only with several independent builds does one have to do it oneself.' } }
        ]
      },
      {
        title: 'Who puts the pieces together?',
        body: [
          'Each team has a server that delivers its piece of HTML. Somebody has to make **one** page out of it. There are three places for that:',
          { table: { title: 'Three places', head: ['Place', 'How', 'Price'], rows: [
            ['your own server', 'asks all teams at the same time and writes the page', 'the way from a far country is long'],
            ['the CDN with **ESI**', 'the page contains marks, the CDN replaces them', 'only simple things, not every CDN can do it'],
            ['the CDN with a program (**edge**)', 'a small worker does what the server did, only closer', 'small memory, short time, no usual Node packages']
          ] } },
          { word: ['ESI', '"Edge Side Includes". In the HTML there is `<esi:include src="/reviews/pen" />`. The CDN fetches this piece and puts it in. Each piece may have its own storing time.'] },
          { play: { id: 'esi', title: 'Try it: a tiny CDN', task: 'Give the reviews 0 seconds. How often are they fetched then?', js: "const origin = { '/pen': () => '<h1>Pen</h1><esi:include src=\"/reviews/pen\" onerror=\"continue\"/><esi:include src=\"/also/pen\" onerror=\"continue\"/>', '/reviews/pen': () => '<p>4.6 stars</p>', '/also/pen': () => { throw new Error('down'); } };\nconst seconds = { '/pen': 3600, '/reviews/pen': 60, '/also/pen': 600 };\nconst kept = new Map(); let now = 0, fetched = [];\nfunction get(path) {\n  const k = kept.get(path);\n  if (k && now - k.at < seconds[path]) return k.html;\n  fetched.push(path);\n  const html = origin[path]();\n  kept.set(path, { html, at: now });\n  return html;\n}\nconst page = path => get(path).replace(/<esi:include src=\"([^\"]+)\" onerror=\"continue\"\\/>/g, (_, src) => { try { return get(src); } catch { return ''; } });\nconsole.log(page('/pen'));\nnow = 120; fetched = [];\npage('/pen');\nconsole.log('two minutes later fetched:', fetched);" } },
          'You see the advantage: the page itself stays for an hour, only the reviews are renewed. And the failed part simply disappears.',
          'And the disadvantage for our topic: ESI knows nothing of versions. The plan has to travel along anyway. So each piece brings a small block with its version, and the browser collects these blocks instead of **one** list.',
          { word: ['Edge rendering', 'A worker in the CDN fetches the pieces, writes the plan and sends the page as a stream. The first bytes are with the visitor after 30 instead of 200 milliseconds.'] },
          'It is only worth it if the **data** are close as well. If the worker in Mumbai has to ask a database in Frankfurt four times, it is slower than a server in Frankfurt. So: put finished pieces at the edge, leave calculating with the data.',
          { think: { q: 'When do you take ESI, and when a worker at the edge?', a: 'ESI if only finished pieces have to be put in and the CDN can do it. A worker if there has to be a decision: a plan, an experiment, a time limit per part.' } }
        ]
      },
      {
        title: 'Pass on data safely',
        body: [
          'The browser also needs the **data** with which the server has drawn. If it fetched them anew, they might be different by now, and again it would not fit. So they are written into the page as JSON.',
          'There is a trap. A review contains the text `</script><script>…`. If one simply writes this into the page, the browser closes the block there and runs what follows:',
          { play: { id: 'escape', title: 'Try it: harmless JSON', js: "const data = { text: 'Nice </script><script>steal()</script>' };\nconst simple = JSON.stringify(data);\nconst safe = JSON.stringify(data).replace(/</g, '\\\\u003c');\nconsole.log('simple contains </script>:', simple.includes('</script>'));\nconsole.log('safe contains </script>:  ', safe.includes('</script>'));\nconsole.log('and read again it is the same:', JSON.parse(safe).text === data.text);", task: 'Why is it enough to replace the sign <?' } },
          'And a second thing: `useId` numbers its ids. If each part is a React root of its own, all begin with the same ones. So give each root an `identifierPrefix`, the **same** one on the server and in the browser.',
          { think: { q: 'The page becomes twice as large, since the text is in it as HTML and as data. What can you do?', a: 'Only give the interactive parts their data. What nobody can press needs no hydration. This is what Server Components do.' } }
        ]
      },
      {
        title: 'Keep the old files',
        body: [
          'The page from the morning wants to load `/reviews/41/client.js` in the evening. If the release at noon has deleted it, there is a 404, and no button of the reviews works.',
          { word: ['Retention', 'So how long must version 41 stay? As long as somebody could still have a page from it:'] },
          { play: { id: 'keep', title: 'Try it: how long?', js: "const hours = { 'page fresh in the CDN': 24, 'still given out as old': 12, 'tab left open': 7 * 24 };\nconst sum = Object.values(hours).reduce((a, b) => a + b, 0);\nfor (const [k, v] of Object.entries(hours)) console.log(k.padEnd(24), v, 'h');\nconsole.log('keep for at least', (sum / 24).toFixed(1), 'days');", task: 'Which of these numbers can you set, and which one can you only guess?' } },
          'Files in a storage service cost almost nothing. 30 or 90 days are a calm value.',
          { think: { q: 'And if a file is missing nevertheless?', a: 'The part catches the error and reloads the page once, so that it gets a new plan. Only once, otherwise it reloads for ever.' } }
        ]
      },
      {
        title: 'Mark, not throw away',
        body: [
          'After the release of the reviews all product pages are "old". 40,000 pages. If one throws them all away, the next 40,000 visitors all hit the server at once, and it breaks down.',
          { word: ['Cache tag', 'So each page carries labels: `part:reviews`, `product:17`. With this, one can address exactly the ones concerned.'] },
          { word: ['Stale-while-revalidate', 'And do not throw them away, but **mark them as old**. They are still given out. In the background they are drawn anew, a few at a time.'] },
          { play: { id: 'tags', title: 'Try it: mark by label', js: "const cache = new Map([\n  ['/pen', { tags: ['product:1', 'part:reviews'], old: false }], ['/bag', { tags: ['product:2', 'part:reviews'], old: false }],\n  ['/help', { tags: [], old: false }],\n]);\nconst mark = tag => { let n = 0; for (const p of cache.values()) if (p.tags.includes(tag)) { p.old = true; n++; } return n; };\nconst jobs = [];\nfunction visit(path) {\n  const p = cache.get(path);\n  if (p.old) { p.old = false; jobs.push(path); return path + ': old page, at once; new one is being drawn'; }\n  return path + ': fresh';\n}\nconsole.log('release of the reviews marks', mark('part:reviews'), 'pages');\nconsole.log(visit('/pen')); console.log(visit('/pen')); console.log(visit('/help'));\nconsole.log('to be drawn:', jobs);", task: 'Why is it harmless to give out the old page a few minutes longer? Think of step 2.' } },
          'Because the old page brings its plan with it, it works completely. It is just not the newest. Only with **wrong** content, such as a wrong price, do you really throw it away.',
          { demo: 0 },
          { think: { q: 'Which releases need no marking at all?', a: 'Those that change nothing in the HTML, for example only a click handler. The pages get them when they expire by themselves.' } }
        ]
      },
      {
        title: 'Nothing personal',
        body: [
          'A kept page is given to **everybody**. If the server writes "Hello Asha" into it, Ravi reads "Hello Asha". This has happened to large companies.',
          'So: the server that draws for the cache gets **no cookies** at all. Then it cannot make this mistake. Name and basket are added in the browser afterwards.',
          'One last thing about the server. If it loads the code of the parts itself with `import()`, each new version stays in memory for ever, since modules are never released. So restart it regularly.',
          'Better still: each team runs a small server of its own that returns finished HTML for its part.',
          { play: { id: 'memory', title: 'Try it: modules stay', js: "const loaded = new Map();                                    // that is how import() behaves\nfunction load(url) { if (!loaded.has(url)) loaded.set(url, { mb: 2.5 }); return loaded.get(url); }\nfor (let v = 1; v <= 50; v++) load('/reviews/' + v + '/server.js');\nconst mb = [...loaded.values()].reduce((s, m) => s + m.mb, 0);\nconsole.log('after 50 releases:', loaded.size, 'versions in memory,', mb, 'MB');\nconsole.log('needed: 1 version, 2.5 MB');", task: 'What does this mean if six teams release five times a day?' } },
          { demo: 1 },
          { think: { q: 'The reviews are too slow on the server today. What is in the page then?', a: 'A replacement, and the part is loaded in the browser. Keep such a page only for a short time, or tomorrow it will still be missing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Different language or time zone', body: [
        '"3 minutes ago" is always different on the server. For such a single place there is `suppressHydrationWarning`. It is not a cure for different versions: it only silences the message.'
      ] },
      { title: 'Notice it', body: [
        '`hydrateRoot` has `onRecoverableError`. Report each one, with the plan. Then one sees at once which part and which two versions were involved.'
      ] },
      { title: 'React itself', body: [
        'Server and browser also need the same React version. So it stands in the plan as well.'
      ] },
      { title: 'Going back', body: [
        'If version 42 has a mistake, the plan says 41 again. Pages with 42 are marked. Since the files of both are there, everything works during the change.'
      ] }
    ],
    walk: [
      'The server side: one plan, one page, labels.',
      { code: { label: 'server.jsx', lang: 'jsx', src: "import { renderToString } from 'react-dom/server';\n\nconst inScript = value => JSON.stringify(value).replace(/</g, '\\\\u003c');\n\nexport async function drawPage({ product, getPlan, loadServer, loadData, order }) {\n  const plan = Object.freeze(await getPlan());                          // asked once\n  const data = await loadData(product);                                 // no cookies here: the page is for all\n  const boxes = await Promise.all(order.map(async name => {\n    const { default: Part } = await loadServer(plan[name].server);\n    const html = renderToString(<Part {...data[name]} />, { identifierPrefix: name + '-' });\n    return `<div data-part=\"${name}\">${html}</div>`;\n  }));\n  return {\n    html: boxes.join('')\n      + `<script type=\"application/json\" id=\"plan\">${inScript(plan)}</script>`\n      + `<script type=\"application/json\" id=\"data\">${inScript(data)}</script>`,\n    headers: {\n      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=43200',\n      'Cache-Tag': [`product:${product}`, ...order.map(name => `part:${name}`)].join(','),\n    },\n  };\n}" } },
      'And the browser goes on with exactly this plan:',
      { code: { label: 'browser.jsx', lang: 'jsx', src: "import { hydrateRoot } from 'react-dom/client';\n\nexport async function start({ load, report }) {\n  const read = id => JSON.parse(document.getElementById(id).textContent);\n  const plan = read('plan'), data = read('data');\n  await Promise.all([...document.querySelectorAll('[data-part]')].map(async box => {\n    const name = box.dataset.part;\n    try {\n      const { default: Part } = await load(plan[name].client);           // never the newest\n      hydrateRoot(box, <Part {...data[name]} />, {\n        identifierPrefix: name + '-',\n        onRecoverableError: error => report({ name, version: plan[name].version, message: error.message }),\n      });\n    } catch (error) {\n      report({ name, version: plan[name].version, message: error.message });   // the HTML stays readable\n    }\n  }));\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['Object.freeze(await getPlan())', 'If a release comes while drawing, it does not change this page.'],
        ['one hydrateRoot per part', 'A mismatch in one part does not touch the others.'],
        ["identifierPrefix: name + '-'", 'The same on both sides.']
      ] } }
    ],
    mistakes: [
      { wrong: 'The browser loads the newest version.', right: 'It loads what stands in the plan of this page.' },
      { wrong: '"If it did not fit, we would notice."', right: 'React repairs quietly. Report `onRecoverableError`.' },
      { wrong: 'Deleting old files when releasing.', right: 'Cache time plus tab time.' },
      { wrong: 'Throwing away all pages with each release.', right: 'Mark them as old and draw a few at a time.' },
      { wrong: 'Reading a cookie while drawing a kept page.', right: 'This server gets no cookies.' }
    ],
    say: [
      'Each page carries a plan: the versions with which it was drawn. The browser hydrates with exactly these files and never with the newest. So HTML and script always fit, even if the page has lain in the cache for a day.',
      'If they do not fit, React does not crash. It draws anew up to the next Suspense boundary, and typed text is lost. Wrong attributes even stay. So each part has a boundary of its own, and I report recoverable errors with the plan.',
      'Old files stay for the cache time plus the time for which people leave tabs open.',
      'A release marks the pages by label as old. They are still given out and drawn anew in the background, a few at a time. Nothing personal is in them, since the drawing server gets no cookies.'
    ],
    follow: [
      ['How long should a page be kept?', 'As long as its content may be old. Since one can mark by label, a day is all right. Without labels rather a few minutes.'],
      ['What does the CDN need for this?', 'Labels and marking as old (soft purge). Fastly and Cloudflare have it. Without it, a small own table from label to addresses helps.'],
      ['How do you test it?', 'Draw a page with version 41, change the live list to 42, and only then open it in the browser. There must be no request for 42 and no recoverable error.'],
      ['Is it worth it for parts that nobody can press?', 'No. They need no script and no hydration. Then only the HTML is sent, and versions no longer matter there.'],
      ['What is ESI?', 'Marks in the HTML that the CDN replaces by another piece. Each piece has its own storing time, and a missing one can be left out.'],
      ['Is rendering at the edge always faster?', 'No. Only if the data are close too. Many round trips to a distant database eat up the gain.']
    ],
    quiz: [
      ['What does React do with a mismatch?', 'It draws anew up to the next Suspense boundary, and leaves wrong attributes.'],
      ['What stands in the plan?', 'The exact versions with which this page was drawn.'],
      ['Which version does the browser load?', 'The one in the plan, never the newest.'],
      ['How long do old files stay?', 'Cache time plus the time of open tabs.'],
      ['Why mark instead of throwing away?', 'Otherwise all visitors hit the server at once.'],
      ['Why does the drawing server get no cookies?', 'The page is kept for everybody.'],
      ['What does `onerror="continue"` do at an ESI mark?', 'If the piece fails, the page is delivered without it.']
    ],
    takeaways: [
      'HTML and script are a pair.',
      'The page remembers its versions.',
      'Old files are cheap.',
      'Old pages are not wrong pages.',
      'For all means nothing personal.'
    ],
    figures: [
      {
        id: 'plan', viewBox: '0 0 360 180', title: 'The plan travels with the page',
        desc: 'Server reads list, draws with 41, page carries plan 41, browser loads 41 though live is 42.',
        caption: 'The live list is already at 42. This page stays with 41, and everything fits.',
        svg: `${B(4, 12, 96, 46, 'f-yellow', 'live list', 'now 42')}${B(4, 110, 96, 50, 'f-grey', 'server', 'drew with 41')}${A('M102 135 H128')}${B(132, 100, 104, 70, 'f-blue', 'page', 'plan: 41')}${A('M238 135 H260')}${B(264, 104, 92, 62, 'f-green', 'browser', 'loads 41')}${B(180, 12, 80, 46, 'f-green', 'files 41')}${B(270, 12, 86, 46, 'f-grey', 'files 42')}${A('M222 60 L286 100')}`
      }
    ],
    steppers: [
      {
        id: 'match', viewBox: '0 0 360 120', title: 'A release in between',
        desc: 'Draw 41 keep; release 42; browser newest mismatch; browser plan ok.',
        svg: frames([['HTML 41', '', '', 'Morning: the server draws with version 41. The page is kept.'], ['HTML 41', '', 'live: 42', 'Noon: version 42 is released. The kept page stays as it is.'], ['HTML 41', 'script 42', 'mismatch', 'If the browser takes the newest script, both do not fit. The part is drawn anew, and typed text is lost.'], ['HTML 41', 'script 41', 'fits', 'If it follows the plan in the page, both fit.']].map(([a, b, r, t]) => [t, `${B(10, 24, 130, 52, 'f-blue', a)}${b ? B(150, 24, 130, 52, r === 'fits' ? 'f-green' : 'f-red', b) : ''}${r ? T(b ? 180 : 260, b ? 108 : 56, r, 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'After the release',
        intro: '1,000 pages are kept. The server manages 20 drawings per second. A release concerns all of them.',
        markup: `<div class="demo-controls"><label>Way <select class="ar-m"><option value="0">throw all away</option><option value="1">mark as old, 5 at a time</option></select></label><label>Visitors per second <input type="range" class="ar-v" min="10" max="200" step="10" value="100"></label></div><div class="demo-stage"><p>Longest waiting time: <b class="ar-w"></b></p><p>All pages new after: <b class="ar-a"></b></p></div><p class="demo-readout ar-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const v = +$('.ar-v').value, hard = $('.ar-m').value === '0'; if (hard) { let queue = 0, left = 1000, worst = 0, t = 0; while (left > 0 && t < 900) { const miss = v * left / 1000; queue += miss; const done = Math.min(20, queue); queue -= done; left -= done; worst = Math.max(worst, queue / 20); t++; if (left < 3) break; } G.put($('.ar-w'), worst < 1 ? 'under 1 second' : Math.round(worst) + ' seconds'); G.put($('.ar-a'), Math.round(t) + ' seconds'); G.put($('.ar-r'), worst > 3 ? 'The server cannot keep up. Many leave.' : 'Just about all right with so few visitors.'); } else { G.put($('.ar-w'), 'none, there is always a finished page'); G.put($('.ar-a'), Math.round(1000 / 5) + ' seconds'); G.put($('.ar-r'), 'Some see the old page a little longer. It works completely.'); } }
          root.addEventListener('input', draw); draw();
        },
        read: 'A simplified calculation. It shows the difference: with one way people wait, with the other one the server does.'
      },
      {
        title: 'May this be in the kept page?',
        intro: 'The page is given to all visitors for a day.',
        markup: `<div class="demo-stage"><b class="kp-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Yes, draw it on the server</button><button type="button" data-a="0">No, add it in the browser</button><button type="button" class="kp-n">Next</button></div><p class="demo-readout kp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The name of the product', 1, 'The same for all.'], ['"Hello Asha"', 0, 'Ravi would read it, too.'], ['The number in the basket', 0, 'Different for each person.'], ['The reviews', 1, 'The same for all. With a label they can be marked.'], ['The number in stock', 0, 'It changes within minutes. Or keep the page only briefly.'], ['The language, from the address /en/', 1, 'It is part of the address, so each language has its own page.']]; let at = 0;
          const draw = () => { G.put($('.kp-q'), Q[at][0]); G.put($('.kp-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.kp-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Yes, it may. ' : 'Better not. ')) + w); });
          $('.kp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: would it be right if a stranger saw exactly this page tomorrow?'
      }
    ],
    prereqs: [['app-router-rendering', 'how a page is drawn on the server'], ['mfe-fault-isolation-degradation', 'slow and broken parts'], ['mfe-react-version-skew', 'one React for all']],
    related: ['mfe-remote-entry-contracts', 'mfe-fault-isolation-degradation', 'mfe-cut-lcp-pdp', 'mfe-independent-deploys-canaries', 'app-router-rendering'],
    staff: [
      'Two buttons: mark as old, and really throw away.',
      'The plan holds for as long as the page lives.',
      'Many parts, many releases: keep pieces, not pages.',
      'Test yesterday\'s page with today\'s files.'
    ],
    sources: [
      ['React: hydrateRoot, and what happens with a mismatch', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['React: useId and identifierPrefix', 'https://react.dev/reference/react/useId'],
      ['React: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['MDN: Cache-Control, stale-while-revalidate', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['Cloudflare: purge cache by cache tags', 'https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-tags/'],
      ['Fastly: soft purges', 'https://www.fastly.com/documentation/guides/full-site-delivery/purging/soft-purges/'],
      ['Node.js: ES modules', 'https://nodejs.org/api/esm.html']
    ],
    portal: {
      good: ['Each page carries a **plan** with the exact versions with which it was drawn. The browser hydrates with these and never with the newest. With a mismatch, React draws anew up to the next `Suspense` boundary (typed text is lost), and wrong **attributes stay**. Replace `<` in JSON inside a script.', 'Old files stay for the cache time plus open tabs. A release marks pages by label as old: they are still given out and drawn anew, a few at a time. No cookies for the drawing server. `import()` never releases modules, so restart it or use one small server per team.'],
      code: { lang: 'jsx', tags: ['ssr', 'hydration', 'cache tags', 'microfrontends'], src: "// server: ask once, hold on to it, draw with it, write it into the page\nconst plan = Object.freeze(await getPlan());          // { reviews: { version: 41, client: '…/41/client.js' } }\nconst inScript = v => JSON.stringify(v).replace(/</g, '\\\\u003c');\nhtml += `<script type=\"application/json\" id=\"plan\">${inScript(plan)}</script>`;\n\n// browser: go on with exactly these versions, one root per part\nconst plan = JSON.parse(document.getElementById('plan').textContent);\nconst { default: Reviews } = await import(plan.reviews.client);\nhydrateRoot(box, <Reviews {...data.reviews} />, {\n  identifierPrefix: 'reviews-',\n  onRecoverableError: e => report('reviews', plan.reviews.version, e),\n});" }
    }
  });
})();
