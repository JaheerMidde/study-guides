(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('lcp-38s-nextjs-pdp', {
    schema: 3,
    id: 'lcp-38s-nextjs-pdp',
    track: 'react',
    order: 26,
    level: 'Hard',
    title: 'Break down and fix a 3.8 s LCP on a Next.js App Router product page',
    concepts: ['react', 'nextjs', 'lcp', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can take a slow product page apart into four pieces, and repair each piece in Next.js in the right order.',
    ask: ['Which element is measured? Really the product photo?', 'Do the 3.8 seconds come from real visits, at the 75th percentile?', 'Which data does the page need, and from how many places?', 'Is the photo in the first HTML, or does a component add it?'],
    plain: 'The product page needs 3.8 seconds until the photo is visible. The first suggestion in the team: "Compress the picture more." Good idea? Perhaps the picture is only a small part of the 3.8 seconds.',
    start: {
      know: 'You know that LCP is the moment when the largest thing is visible, and you have seen a `page.tsx` with `await`.',
      need: 'The photo has a long way behind it before it appears: the server calculates, the browser **finds** it, loads it, and shows it. These are four pieces. Often most of the time is spent on **waiting** and not on loading.'
    },
    words: [
      ['LCP', 'When the largest visible thing is there. Good is up to 2.5 s.'], ['TTFB', 'Until the first byte from the server.'], ['Load delay', 'From the first byte until the photo begins to load.'], ['Load duration', 'The loading itself.'], ['Render delay', 'Loaded, but not visible yet.'], ['Waterfall', 'Requests that wait for each other.'], ['Streaming', 'Send the finished parts first, the rest later.'], ['Suspense', 'A border: this may come later.'], ['fetchPriority', 'Tells the browser how important a picture is.'], ['sizes', 'How wide the picture will be shown.'],
      ['Resource load delay', 'From the first byte until the browser starts to load the picture. It is long if the picture is found late.'], ['Resource load duration', 'The transfer of the picture itself.'], ['Element render delay', 'The picture has arrived, but it is not visible yet.'],
      ['Speculation Rules', 'A list in the page that tells the browser which pages it may load or draw before the click.']
    ],
    big: [
      { figure: 'pieces' },
      { ordered: ['What is measured?', 'Take it apart.', 'The server.', 'Let the photo be found.', 'Do not hold it back.', 'Only now the file itself.'] }
    ],
    lesson: [
      {
        title: 'What is measured?',
        body: [
          { word: ['LCP', 'The largest text or picture in the first window. Look which one it is, before you repair anything:'] },
          { code: { label: 'console', lang: 'js', src: "new PerformanceObserver(list => {\n  const last = list.getEntries().at(-1);\n  console.log(last.element, Math.round(last.startTime), 'ms');\n}).observe({ type: 'largest-contentful-paint', buffered: true });" } },
          'Surprises are frequent. Sometimes it is not the photo but a cookie banner with a lot of text, or a heading. Then all the work on the photo is for nothing.',
          { think: { q: 'With some visits it is the photo, with others the description. How can this be?', a: 'The screen size. On a narrow phone the text can take up more area than the photo. So look separately at phone and computer.' } }
        ]
      },
      {
        title: 'Four pieces',
        body: [
          { word: ['TTFB', 'Piece 1: the server is thinking.'] },
          { word: ['Load delay', 'Piece 2: the HTML is there, but the browser is not loading the photo yet.'] },
          { word: ['Load duration', 'Piece 3: the photo is being loaded.'] },
          { word: ['Render delay', 'Piece 4: it is loaded, but not to be seen.'] },
          { play: { id: 'parts', title: 'Try it: which piece first?', js: "const pieces = { server: 1100, finding: 1300, loading: 500, showing: 900 };\nconst all = Object.values(pieces).reduce((a, b) => a + b);\nconsole.log('together', all, 'ms');\nfor (const [name, ms] of Object.entries(pieces)) {\n  console.log(name.padEnd(8), String(ms).padStart(5), 'ms', '#'.repeat(ms / 50), Math.round(ms / all * 100) + ' %');\n}\n\nconst half = { ...pieces, loading: pieces.loading / 2 };\nconsole.log('photo half as large:', Object.values(half).reduce((a, b) => a + b), 'ms');", task: 'The team wants to halve the file. How much does that bring? Which piece would you take first?' } },
          'So the good idea from the beginning would have saved 250 of 3,800 ms.',
          { think: { q: 'Which two pieces should ideally be almost 0?', a: 'Finding and showing. There nobody is working, one is only waiting.' } }
        ]
      },
      {
        title: 'Piece 1: the server',
        body: [
          { word: ['Waterfall', 'In the page there are three `await`, one below the other. Each waits for the one before, although they have nothing to do with each other:'] },
          { lines: { title: 'before', lang: 'jsx', rows: [
            ['const product = await getProduct(id);', '300 ms'],
            ['const price = await getPrice(id);', '250 ms, begins only now'],
            ['const reviews = await getReviews(id);', '450 ms, begins only now']
          ] } },
          'Together 1,000 ms. Two changes:',
          { word: ['Streaming', 'Next.js can send the finished part of the page first and the rest afterwards.'] },
          { word: ['Suspense', 'It says where the border is. The reviews are far below, nobody needs them for the photo:'] },
          { lines: { title: 'after', lang: 'jsx', rows: [
            ['export default async function Page({ params }) {', 'The product page.'],
            ['  const { id } = await params;', 'The number from the address.'],
            ['  const [product, price] = await Promise.all([getProduct(id), getPrice(id)]);', 'Both requests start at the same time. So we wait only for the slower one, about 300 milliseconds.'],
            ['  return (', ''],
            ['    <>', ''],
            ['      <MainPhoto photo={product.photo} />', 'The large photo is in the first HTML.'],
            ['      <h1>{product.name}</h1>', 'The name as well.'],
            ['      <p>₹{price}</p>', 'And the price.'],
            ['      <Suspense fallback={<ReviewsSkeleton />}>', 'The reviews are allowed to come later. Until then there is a placeholder.'],
            ['        <Reviews id={id} />', 'This component loads its data itself, so it does not hold up the rest.'],
            ['      </Suspense>', ''],
            ['    </>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { think: { q: 'With a `loading.tsx` the first byte comes after 80 ms. Is LCP solved with it?', a: 'No. The grey placeholder comes quickly, the photo as late as before. LCP waits for the photo. TTFB looks good and hides the problem.' } }
        ]
      },
      {
        title: 'How far away is the server?',
        body: [
          'Before the server can think at all, the request has to reach it. This way is also in piece 1, and no change in the code makes it shorter.',
          { play: { id: 'trips', title: 'Try it: how long is the way?', task: 'Set `connections` to 0 (the connection is already open). What does that save in Sydney?', js: "const connections = 2;                          // trips for TCP and TLS, before the question itself\nconst thinking = 400;\n\nconst places = { 'Mumbai, server in Mumbai': 10, 'Delhi, server in Mumbai': 35, 'Sydney, server in Mumbai': 220 };\nfor (const [name, trip] of Object.entries(places)) {\n  const way = (connections + 1) * trip;\n  console.log(name.padEnd(26), 'way', String(way).padStart(4), '+ thinking', thinking, '=', way + thinking, 'ms');\n}" } },
          'Three remedies, from the strongest to the weakest:',
          { ordered: ['**Let the page come from the CDN.** The stored frame lies near the visitor. Both the way and the thinking disappear.', '**The connection ends near the visitor.** A CDN in front of your server saves the trips for the encryption, even if the page itself is not stored.', '**A second region.** Your server also runs in Sydney. This only helps if the **database** has a copy there too.'] },
          'How do you see whether the way is the problem? Divide real visits by country. If TTFB is good in India and bad in Australia, it is the way. If it is bad everywhere, it is the thinking.',
          { think: { q: 'TTFB is 90 ms at noon and 1,400 ms at night. Is this the way?', a: 'No, the way is always the same. At night hardly anybody comes, so the server has gone to sleep or the store has expired. Look at cold starts and at the time limit of your cache.' } }
        ]
      },
      {
        title: 'Piece 2: let it be found',
        body: [
          'The browser reads the incoming HTML in advance and looks for pictures. What it does **not** find there, it learns only much later. Three frequent reasons:',
          { ordered: ['The photo is in a client component that is drawn only in the browser.', 'It is a CSS background.', 'It has `loading="lazy"`. With `next/image` this is the **default**!'] },
          { stepper: 'find' },
          { word: ['fetchPriority', 'So into the HTML, load immediately, and with high priority:'] },
          { lines: { title: 'MainPhoto.jsx', lang: 'jsx', rows: [
            ['import Image from \'next/image\';', 'The image component of Next.js. It offers the photo in several sizes.'],
            ['export function MainPhoto({ photo }) {', 'The large photo of the product.'],
            ['  return (', ''],
            ['    <div style={{ position: \'relative\', aspectRatio: \'1\' }}>', 'The box has a fixed shape: as high as it is wide. So the space is reserved before the photo arrives.'],
            ['      <Image src={photo.url} alt={photo.text} fill', '`fill` makes the picture fill its box. `alt` describes it for people who cannot see it.'],
            ['        sizes="(max-width: 768px) 100vw, 50vw"', 'On small screens the photo is as wide as the window, otherwise half as wide. From this, the browser chooses the right file.'],
            ['        loading="eager" fetchPriority="high" />', 'Load it at once and before other pictures.'],
            ['    </div>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'Only **this one** picture. If ten pictures are urgent, they take the line away from each other.',
          { think: { q: 'In old code it says `priority`. Is this wrong?', a: 'It was the way until Next.js 15. Since version 16 it is out of date, and you write what one means: `loading="eager"` and `fetchPriority="high"`, or `preload`.' } }
        ]
      },
      {
        title: 'Piece 4: do not hold it back',
        body: [
          'The photo is loaded, and still it is not visible. What is holding it up?',
          { list: ['A **fade-in** that begins only when React is running: `opacity: 0` in the HTML.', 'A **gallery** that waits for all photos before it shows the first one.', 'A large **script or CSS** in the head that blocks drawing.', 'A **variant test** that hides the page until it has decided.'] },
          'Here is a trap that many overlook: if you improve only piece 2, the time often **moves** into piece 4. The photo is there sooner, but waits longer until it may be shown.',
          { demo: 0 },
          { think: { q: 'You have saved 1,200 ms at "finding", but LCP has become only 100 ms better. What do you do?', a: 'Look at the four pieces again. "Showing" has grown by 1,100. There something is waiting for another thing, for example for hydration.' } }
        ]
      },
      {
        title: 'If the largest thing is a text: fonts',
        body: [
          'On pages without a photo, the LCP is a heading. Then nothing has to be loaded, and still it can be late: the browser waits for the **font**.',
          'A browser hides text for up to three seconds if its font is missing. For our four pieces this is "showing": the text is there but invisible.',
          { lines: { title: 'The setting that decides', lang: 'css', rows: [
            ['@font-face {', 'Describes the font.'],
            ["  font-family: 'Shop';", 'Its name.'],
            ["  src: url('/shop.woff2') format('woff2');", 'The file.'],
            ['  font-display: swap;', '**Show the text at once** in a similar font, and exchange it later.'],
            ['}', 'The end.']
          ] } },
          { table: { title: 'What does font-display do?', head: ['Value', 'Text until the font arrives', 'For what?'], rows: [
            ['`block`', 'invisible, up to 3 seconds', 'only for icons'],
            ['`swap`', 'visible in the replacement font', 'headings, texts'],
            ['`optional`', 'visible. If the font is late, it is not exchanged at all on this visit', 'when nothing may jump']
          ] } },
          'With `swap` the LCP is good, but the exchange can move the lines (CLS). `next/font` solves both: it puts the file on your own server, and it stretches the replacement font so that it takes up exactly the same space.',
          "Load only what is visible: one or two weights and only the letters that you need (`subsets: ['latin']`). Six weights are six files, and they take the line away from the photo.",
          { think: { q: 'The LCP element is a heading, and the font comes from another domain. What do you change first?', a: 'Put the font on your own server, for example with `next/font`. This saves a whole connection. Then `swap`, so that the text does not wait at all.' } }
        ]
      },
      {
        title: 'Before the click: speculation',
        body: [
          'Most product pages are not opened directly but from a list. While the visitor is still looking at the list, the browser has time. Why not begin then?',
          'For links **within** your app, `<Link>` of Next.js does this. For pages that load completely, for example from the search page of an older system, there is a function of the browser:',
          { word: ['Speculation Rules', 'A piece of JSON in the page. With `prefetch` the browser only fetches the HTML. With `prerender` it draws the **whole page** in the background, and at the click it appears immediately.'] },
          { code: { label: 'in the page with the list', lang: 'html', src: "<script type=\"speculationrules\">\n{\n  \"prerender\": [{\n    \"where\": { \"href_matches\": \"/products/*\" },\n    \"eagerness\": \"moderate\"\n  }]\n}\n</script>", notes: ['**`moderate`** means: begin when the mouse stays on the link for about 200 ms, or when the finger touches it.'] } },
          'Then even an LCP of 0 is possible, because everything is finished before the click. But only Chrome and Edge know this so far. Others ignore the piece, so it does no harm.',
          'And beware: a page drawn in advance also **runs**. Your statistics would count a visit that never happened. Let it wait for `document.prerendering` to become false, with the event `prerenderingchange`.',
          { think: { q: 'Why not `"eagerness": "immediate"` for all links in the list?', a: 'Then the browser would load 40 complete pages, although one person opens one of them. This costs data on the phone and load on your server.' } }
        ]
      },
      {
        title: 'Piece 3: now the file',
        body: [
          'Only now is it worth looking at the photo itself.',
          { word: ['sizes', 'The most important thing: it says how wide the picture will be. Without it, with `fill` the browser assumes the whole window width and loads far too much.'] },
          { play: { id: 'pick', title: 'Try it: which file does the browser take?', js: "const files = [384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];\nconst pick = (shownWidth, density) => files.find(w => w >= shownWidth * density) ?? files.at(-1);\n\nconst laptop = { window: 1440, density: 2 };\nconsole.log('without sizes:', pick(laptop.window, laptop.density));\nconsole.log('sizes 50vw:   ', pick(laptop.window / 2, laptop.density));\nconsole.log('phone, 100vw: ', pick(390, 3));", task: 'How many times more dots does the first file have than the second?' } },
          'Then the format: `next/image` delivers WebP by default, and AVIF if you switch it on. And do not set the quality to 100: hardly anybody sees the difference to 75.',
          { demo: 1 },
          { think: { q: 'The photo comes from another domain. What does that cost, and what helps?', a: 'A connection of its own, 100 to 300 ms. `next/image` fetches it through your own domain. Otherwise `<link rel="preconnect">`.' } }
        ]
      }
    ],
    after: [
      'At the end you check two things. **Real visits**, 75th percentile, after some days. And that it stays good: a limit for each of the four pieces, not only for the sum. Then you see at once **where** something has become worse.',
      'In the interview, these things have names of their own:',
      { word: ['Resource load delay', 'From the first byte until the browser starts to load the picture. It is long if the picture is found late.'] },
      { word: ['Resource load duration', 'The transfer of the picture itself.'] },
      { word: ['Element render delay', 'The picture has arrived, but it is not visible yet.'] }
    ],
    deeper: [
      { title: 'A price that must always be fresh', body: [
        'It must not make the whole page slow. Put the price in a `Suspense` of its own with a placeholder of the same size. The photo does not wait for it.'
      ] },
      { title: 'Prerendered pages', body: [
        'If product pages are built in advance and kept in the store, TTFB falls to under 100 ms. The simplest way to make piece 1 disappear, where it fits.'
      ] },
      { title: 'Change of page inside the app', body: [
        'After a click on a link the page does not reload, and LCP is not measured again. For visitors it is still noticeable. Measure it with a mark of your own.'
      ] },
      { title: 'When do you stop?', body: [
        'If real visits lie clearly below 2.5 seconds and the next step would cost a week. Then something else is more important.'
      ] }
    ],
    walk: [
      'The whole way in numbers:',
      { play: { id: 'steps', title: 'From 3,800 to 780', js: "const steps = [\n  ['at the beginning',            1100, 1300, 500, 900],\n  ['Promise.all and Suspense',     400, 1300, 500, 900],\n  ['photo in HTML, eager, high',   400,   50, 500, 1350],\n  ['no fade-in, no waiting',       400,   50, 500, 60],\n  ['sizes and AVIF',               400,   50, 270, 60],\n];\nfor (const [name, ...p] of steps) {\n  const all = p.reduce((a, b) => a + b);\n  console.log(name.padEnd(28), p.map(n => String(n).padStart(5)).join(''), ' =', all, all <= 2500 ? 'good' : '');\n}", task: 'In line 3 the finding becomes 1,250 ms shorter, but the sum only 800. Where did the rest go?' } },
      { lines: { title: 'What was done', lang: 'text', rows: [
        ['server 1100 to 400', 'Two requests at the same time, the reviews later.'],
        ['finding 1300 to 50', 'The photo is in the HTML and is loaded at once.'],
        ['showing 900 to 60', 'Nothing hides it any more.'],
        ['loading 500 to 270', 'The right size, a better format.']
      ] } },
      'And to see the four pieces from real visits:',
      { code: { label: 'measure.js', lang: 'js', src: "import { onLCP } from 'web-vitals/attribution';\n\nonLCP(({ value, attribution: a }) => send({\n  lcp: Math.round(value),\n  server: Math.round(a.timeToFirstByte),\n  finding: Math.round(a.resourceLoadDelay),\n  loading: Math.round(a.resourceLoadDuration),\n  showing: Math.round(a.elementRenderDelay),\n  what: a.target,\n}));" } }
    ],
    mistakes: [
      { wrong: 'First compressing the picture.', right: 'First take it apart. Loading is often the smallest piece.' },
      { wrong: 'Trusting that `next/image` does everything by itself.', right: 'It loads lazily by default. The main photo needs `eager`.' },
      { wrong: 'High priority for all pictures at the top.', right: 'For one.' },
      { wrong: 'Being pleased about a good TTFB because of `loading.tsx`.', right: 'LCP waits for the photo.' },
      { wrong: 'Looking only at one piece.', right: 'Always at the sum: time can move.' },
      { wrong: 'Six weights of a font, all loaded at the start.', right: 'One or two weights, only the needed letters, from your own server.' }
    ],
    say: [
      'First I check which element is measured. Then I split the 3.8 seconds: TTFB, resource load delay, resource load duration, element render delay. In our case the load duration is only 500 ms.',
      'On the server I make one `Promise.all` out of three `await`, and put the reviews in a `Suspense`.',
      'The photo goes into the first HTML, with `eager` and high priority. And nothing may hold it back afterwards, no fade-in and no gallery that waits for all.',
      'Only then do I look at the file: `sizes`, format. Afterwards I check the 75th percentile and give each piece a limit.'
    ],
    follow: [
      ['How do you find out what makes "showing" so long?', 'In the performance panel I look at what is running between the end of loading and LCP. Mostly it is hydration or a large script.'],
      ['Would you preload the photo of the next product?', 'When the mouse is over the link, yes. Not for all links on the page, because that costs data volume.'],
      ['Is LCP also measured in Safari?', 'In newer versions, yes. Google\'s report, however, contains only Chrome.'],
      ['What if the API itself needs two seconds?', 'Then keep the answer (cache with a tag), and renew it in the background. A visitor should never wait for a slow API.'],
      ['The LCP is a heading. What can still be slow?', 'The font. Without `font-display: swap` the text stays invisible until the font is there. I also put the file on my own server.'],
      ['How can you see whether the distance to the server is the problem?', 'I divide TTFB of real visits by country. If it is good near the server and bad far away, a CDN helps. If it is bad everywhere, the server is slow.']
    ],
    quiz: [
      ['Which four pieces are there?', 'Server, finding, loading, showing.'],
      ['How do you save time with three independent `await`?', '`Promise.all`, and put unimportant things in `Suspense`.'],
      ['Why does the browser find the photo late?', 'It is not in the first HTML, or is `lazy`.'],
      ['What does `next/image` do by default?', 'Load lazily.'],
      ['What does `sizes` prevent?', 'That a much too large file is loaded.'],
      ['Why look at the sum after each step?', 'Saved time can move into another piece.'],
      ['What does `font-display: swap` do?', 'It shows the text at once in a replacement font and exchanges it later.']
    ],
    takeaways: [
      'Which element is it?',
      'Four pieces, the longest first.',
      'Fetch at the same time, the unimportant later.',
      'The photo in the HTML, and at once.',
      'Nothing may hold it back.'
    ],
    figures: [
      {
        id: 'pieces', viewBox: '0 0 360 170', title: 'Where do 3.8 seconds go?',
        desc: 'Server 1.1, finding 1.3, loading 0.5, showing 0.9. Only loading depends on the file size.',
        caption: 'A smaller photo makes only the green piece shorter.',
        svg: `${[['server', 1100, 'f-yellow', '1.1'], ['finding', 1300, 'f-red', '1.3'], ['load', 500, 'f-green', '0.5'], ['showing', 900, 'f-red', '0.9']].reduce((o, [n, ms, c, t]) => { const w = ms / 3800 * 344; o.s += `<rect class="${c}" x="${o.x}" y="50" width="${w - 3}" height="54" rx="5"/>` + T(o.x + w / 2 - 1, 38, n, 'd-dim d-small d-mid') + T(o.x + w / 2 - 1, 82, t, 'd-bold d-mid'); o.x += w; return o; }, { x: 8, s: '' }).s}${T(180, 140, 'waiting: 3.3 s, loading: 0.5 s', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'find', viewBox: '0 0 360 170', title: 'Two ways to the photo',
        desc: 'Client component: HTML, JS loaded, React draws, then photo is found. In HTML: photo found at once.',
        svg: frames([[0, 1, 'The HTML arrives. There is no photo in it, only an empty place.'], [0, 2, 'The JavaScript must be loaded and run first.'], [0, 3, 'Only now does the browser learn that there is a photo, and begins to load it.'], [1, 2, 'With the photo in the HTML: found at once. JavaScript loads at the same time.']].map(([g, n, t]) => { const S = g ? ['HTML', 'photo'] : ['HTML', 'JavaScript', 'photo']; return [t, S.slice(0, n).map((s, i) => B(10 + i * 120, 40, 104, 50, s === 'photo' ? 'f-green' : s === 'JavaScript' ? 'f-red' : 'f-blue', s) + (i ? A(`M${i * 120 - 6} 65 H${6 + i * 120}`) : '')).join('') + T(180, 136, g ? 'found after 0 ms' : n === 3 ? 'found after 1,300 ms' : 'not found yet', 'd-dim d-small d-mid')]; }))
      }
    ],
    demos: [
      {
        title: 'Where does the time go?',
        intro: 'Tick what you repair. Watch the sum and the piece "showing".',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wt-a"> Promise.all and Suspense</label><label><input type="checkbox" class="wt-b"> photo in the HTML, eager</label><label><input type="checkbox" class="wt-c"> no fade-in after hydration</label><label><input type="checkbox" class="wt-d"> sizes and AVIF</label></div><div class="demo-stage"><b class="wt-o"></b></div><p class="demo-readout wt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const [a, b, c, d] = ['a', 'b', 'c', 'd'].map(k => $('.wt-' + k).checked); const s = a ? 400 : 1100, f = b ? 50 : 1300, l = d ? 270 : 500; const ready = s + 1900; const w = c ? 60 : Math.max(60, Math.min(1350, ready - (s + f + l))) + (b ? 0 : 800); const all = s + f + l + w; G.put($('.wt-o'), 'LCP ' + (all / 1000).toFixed(2) + ' s: ' + (all <= 2500 ? 'good' : all <= 4000 ? 'needs work' : 'poor')); G.put($('.wt-r'), 'server ' + s + ', finding ' + f + ', loading ' + l + ', showing ' + w + ' ms.' + (b && !c ? ' The photo is there early, but is invisible until React runs.' : '')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'Tick only the second one, and then the third one as well. Only together do they bring something.'
      },
      {
        title: 'Which piece does it make shorter?',
        intro: 'Assign the measure.',
        markup: `<div class="demo-stage"><b class="wm-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Server</button><button type="button" data-a="1">Finding</button><button type="button" data-a="2">Loading</button><button type="button" data-a="3">Showing</button><button type="button" class="wm-n">Next</button></div><p class="demo-readout wm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Server', 'Finding', 'Loading', 'Showing']; const Q = [['Keep the product data in a cache', 0, 'The server has to wait for less.'], ['CSS background replaced by <img>', 1, 'Now it is in the HTML, and the browser sees it early.'], ['AVIF instead of JPEG', 2, 'A smaller file.'], ['Gallery shows the first photo without waiting for the others', 3, 'Nothing holds back what is ready.'], ['loading="lazy" removed', 1, 'The browser no longer waits for the layout.'], ['Large script in the head with defer', 3, 'It no longer blocks drawing.']]; let at = 0;
          function draw() { G.put($('.wm-q'), Q[at][0]); G.put($('.wm-r'), 'Measure ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wm-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wm-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Only one of the six has to do with the size of the file.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what LCP measures and what is good'], ['gssp-to-app-router', 'how a page in the App Router gets its data']],
    related: ['core-web-vitals-lcp-inp-cls', 'cls-regression-nextjs-catalog', 'use-client-bundle-bloat', 'instant-back-forward', 'lighthouse-ci-pipeline', 'vitals', 'performance-rapid-fire', 'design-product-page'],
    staff: [
      'Do not accept a better TTFB as proof: with streaming, time moves from the server to the finding.',
      'Give high priority to exactly one picture, and never preload an address that `next/image` does not use.',
      'Prepare the next page before the click, but only on a clear sign of interest.',
      'Set a budget for each of the four parts, with an owner who gets the alarm.'
    ],
    sources: [
      ['web.dev: Largest Contentful Paint and its four sub-parts', 'https://web.dev/articles/optimize-lcp'],
      ['Next.js Docs: Image component', 'https://nextjs.org/docs/app/api-reference/components/image'],
      ['Next.js Docs: Fetching data and streaming', 'https://nextjs.org/docs/app/getting-started/fetching-data'],
      ['web-vitals: attribution of LCP', 'https://github.com/GoogleChrome/web-vitals#lcpattribution'],
      ['MDN: Speculation Rules API', 'https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API']
    ],
    portal: {
      good: ['Split LCP into server, finding, loading and showing. Loading is often the smallest piece, and saved time can move into the next one, so look at the sum.', '`Promise.all` and `Suspense` on the server, the main photo in the first HTML with `loading="eager"` and `fetchPriority="high"` (only one), nothing that hides it until hydration, then `sizes` and AVIF. A quick `loading.tsx` improves TTFB, not LCP.'],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'lcp'], src: "export default async function Page({ params }) {\n  const { id } = await params;\n  const [product, price] = await Promise.all([getProduct(id), getPrice(id)]);\n  return (\n    <>\n      <div style={{ position: 'relative', aspectRatio: '1' }}>\n        <Image src={product.photo.url} alt={product.photo.text} fill\n          sizes=\"(max-width: 768px) 100vw, 50vw\" loading=\"eager\" fetchPriority=\"high\" />\n      </div>\n      <h1>{product.name}</h1><p>₹{price}</p>\n      <Suspense fallback={<ReviewsSkeleton />}><Reviews id={id} /></Suspense>\n    </>\n  );\n}" }
    }
  });
})();
