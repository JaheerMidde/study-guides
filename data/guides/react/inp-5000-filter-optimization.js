(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('inp-5000-filter-optimization', {
    schema: 3,
    id: 'inp-5000-filter-optimization',
    track: 'react',
    order: 24,
    level: 'Hard',
    title: 'Bring INP on a 5,000-product filter from 620 ms to under 200 ms',
    concepts: ['react', 'performance', 'inp', 'concurrency'],
    verified: '2026-12-29',
    goal: 'After this guide you can find out why a filter field feels slow, and repair it in a sensible order: less work first, then React.',
    ask: ['Where does the 620 ms come from: real visits or a test?', 'How many products are shown, and how many searched?', 'Is a debounce already in it?', 'What else runs on the page, for example advertising or statistics?'],
    plain: 'A search field above 5,000 products. With every letter the page hangs for more than half a second. The letters appear in jerks. Someone has already built in a debounce, and it hardly helps. What do you do?',
    start: {
      know: 'You know `useState`, `filter`, and that JavaScript can do only one thing at a time.',
      need: 'INP measures the time from the key press until the page **shows** something. This time consists of three parts. First find out which one is long, and then make the work smaller. The clever hooks come last.'
    },
    words: [
      ['INP', 'From the key press until something is drawn.'], ['Waiting', 'The main thread is still busy with something else.'], ['Working', 'Your handler and React run.'], ['Drawing', 'The browser calculates and paints.'], ['Debounce', 'Wait until nobody types any more.'], ['Search text', 'Prepared text of a product for comparing.'], ['Transition', 'An update that may be interrupted.'], ['useDeferredValue', 'A copy of a value that may lag behind.'], ['memo', 'Skips a component if its props are the same.'], ['Long task', 'Work of more than 50 ms in one piece.'],
      ['Input delay', 'The waiting time before the handler starts. Here 40 ms.'], ['Presentation delay', 'The time from the end of the handler until the new picture is visible. Here 200 ms.'],
      ['content-visibility', 'A CSS setting. The browser skips arranging and painting for parts that nobody can see.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['Measure and take apart.', 'Why the debounce does not help.', 'Show less.', 'Make the filter itself cheap.', 'Let the letter go first.', 'Check with real visitors.'] },
      'Remember the order. The first three steps bring the most, and need no special hook.'
    ],
    lesson: [
      {
        title: 'Take the 620 ms apart',
        body: [
          { word: ['INP', 'From the click or the key press until the next picture on the screen. Good is up to 200 ms.'] },
          { word: ['Waiting', 'Part 1: the key press has to wait because another script is running.'] },
          { word: ['Working', 'Part 2: `onChange` runs, React calculates the new page.'] },
          { word: ['Drawing', 'Part 3: the browser arranges the elements and paints.'] },
          { lines: { title: 'Our example', lang: 'text', rows: [
            ['waiting     40 ms', 'A statistics script.'],
            ['working    380 ms', 'Filter, and calculate 5,000 cards in React.'],
            ['drawing    200 ms', '5,000 cards are arranged.'],
            ['together   620 ms', 'Poor.']
          ] } },
          'You get these numbers from the developer tools ("Performance", with a slowed-down processor), or from real visits with `web-vitals/attribution`.',
          { think: { q: 'If you make the filter itself infinitely fast, what is left?', a: 'At least the 240 ms of waiting and drawing. And React still calculates 5,000 cards. So one single measure is not enough.' } }
        ]
      },
      {
        title: 'Why the debounce hardly helps',
        body: [
          { word: ['Debounce', 'It waits until nobody has typed for 300 ms, and only then filters. So the work happens less often, but it **does not become shorter**.'] },
          { stepper: 'debounce' },
          'Anyone who types slowly runs into the block with every letter. And anyone who taps on a product just then waits as well. INP takes roughly the **slowest** interaction of the visit, so it hardly gets better.',
          'In addition, everybody now waits 300 ms longer for the result.',
          { think: { q: 'What is a debounce good for, then?', a: 'For **requests** to a server: they cost something each time, and only the last one counts. Not for calculations on the page.' } }
        ]
      },
      {
        title: 'Show less',
        body: [
          'Nobody reads 5,000 hits. Show the first 40 and the number: "1,234 hits". Then a button "Show more", or a virtual list.',
          { play: { id: 'less', title: 'Try it: where is the time?', height: 170, run: true, html: "<label>Cards <select id=\"n\"><option>40</option><option>5000</option></select></label>\n<button id=\"go\">Draw</button>\n<p id=\"out\">Press Draw.</p>\n<div id=\"list\" style=\"height: 60px; overflow: auto\"></div>\n\n<script>\ngo.onclick = () => {\n  const t0 = performance.now();\n  list.replaceChildren(...Array.from({ length: Number(n.value) }, (_, i) => {\n    const card = document.createElement('div');\n    card.append(Object.assign(document.createElement('b'), { textContent: 'Product ' + i }), ' ₹' + i);\n    return card;\n  }));\n  const t1 = performance.now();\n  list.scrollHeight;                       // forces the browser to arrange everything\n  const t2 = performance.now();\n  out.textContent = 'build ' + (t1 - t0).toFixed(1) + ' ms, arrange ' + (t2 - t1).toFixed(1) + ' ms';\n};\n</script>", task: 'Compare 40 with 5000. Which of the two parts of INP becomes smaller?' } },
          'This is the greatest step: it makes **working and drawing** smaller at the same time. After it our example is at about 150 instead of 620.',
          { think: { q: 'Why is this better than `memo` on every card?', a: '`memo` also has to compare 5,000 times, and the browser still has 5,000 elements. What is not there costs nothing.' } }
        ]
      },
      {
        title: 'If all cards must be there: content-visibility',
        body: [
          'Sometimes you may not leave cards out. Search with Ctrl + F should find everything, or the page must be printable. Then you can at least make the third part, **drawing**, small:',
          { word: ['content-visibility', 'With `auto`, the browser looks: is this card near the window? If not, it neither arranges nor paints its contents. The elements still exist.'] },
          { lines: { title: 'Two lines of CSS', lang: 'css', rows: [
            ['.card {', 'Each card of the list.'],
            ['  content-visibility: auto;', 'Skip the contents as long as nobody sees it.'],
            ['  contain-intrinsic-size: auto 340px;', '"Assume 340 pixels of height." After the first display the browser remembers the real one.'],
            ['}', 'The end.']
          ] } },
          'Without the second line, every skipped card would count as 0 pixels high. The scrollbar would then be wrong and would jump while scrolling.',
          { play: { id: 'cv', title: 'Try it: which part becomes smaller?', task: 'Compare "40 cards" with "content-visibility". Which part remains?', js: "const all = 5000, seen = 12;\nconst react = 0.076, layout = 0.04;              // ms per card, on a slow phone\n\nconst variants = {\n  'all 5,000':           { working: all * react, drawing: all * layout },\n  'content-visibility':  { working: all * react, drawing: seen * layout + all * 0.001 },\n  '40 cards':            { working: 40 * react, drawing: 40 * layout },\n};\nfor (const [name, v] of Object.entries(variants)) {\n  console.log(name.padEnd(20), 'working', Math.round(v.working), ' drawing', Math.round(v.drawing), 'ms');\n}" } },
          'You see the limit at once: React still calculates 5,000 cards. So it is not a replacement for "show less". It is good for long pages with much **content** that rarely changes: a long article, a list of comments, a printed report.',
          { table: { title: 'Which way for a long list?', head: ['Way', 'Elements', 'Ctrl + F', 'Effort'], rows: [
            ['Show 40', 'few', 'only the visible ones', 'none'],
            ['Virtual list', 'few', 'only the visible ones', 'large'],
            ['`content-visibility`', 'all', '**finds everything**', 'two lines']
          ] } },
          { think: { q: 'After switching it on, a tooltip is cut off at the edge of its card. Why?', a: 'A card with `content-visibility` keeps its contents inside, like `overflow: clip`. Put the tooltip outside of the card, for example with the Popover API.' } }
        ]
      },
      {
        title: 'Prepare the search text',
        body: [
          'What does the filter do with each letter? For each product it puts name and category together, makes small letters out of them, removes accents, and only then compares. 5,000 times, for every letter.',
          { word: ['Search text', 'But the products do not change while typing. So prepare a finished text **once**, and afterwards only `includes` is left:'] },
          { play: { id: 'prep', title: 'Try it: prepared and not', js: "const words = ['Café', 'Pen', 'Bag', 'Book', 'Lamp', 'Crème'];\nconst products = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: words[i % 6] + ' ' + i, group: words[(i * 5) % 6] }));\nconst clean = text => text.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase();\n\nconst time = (name, f) => {\n  let hits; const t0 = performance.now();\n  for (let i = 0; i < 20; i++) hits = f();\n  console.log(name, ((performance.now() - t0) / 20).toFixed(2), 'ms per letter,', hits.length, 'hits');\n};\n\ntime('calculated each time:', () => products.filter(p => clean(p.name + ' ' + p.group).includes(clean('cafe'))));\n\nconst ready = products.map(p => ({ p, text: clean(p.name + ' ' + p.group) }));      // once\ntime('prepared:      ', () => { const q = clean('cafe'); return ready.filter(r => r.text.includes(q)); });", task: 'How many times faster is it on your device? On a cheap phone multiply both by about 5.' } },
          'In React the preparation is in a `useMemo` with `[products]`. Not with the query in it, otherwise it runs with every letter again.',
          { think: { q: 'And why does `useMemo(() => filter(…), [products, query])` not help?', a: 'With each letter `query` is new, so it is calculated each time. The memo never has a hit.' } }
        ]
      },
      {
        title: 'Let the letter go first',
        body: [
          'Now to React. The letter in the field is **urgent**. The list may come a moment later.',
          { word: ['useDeferredValue', 'Gives a copy of the value that may lag behind. React first draws the field with the new letter, and then the list, interruptible:'] },
          { word: ['Transition', 'This second drawing is a transition: if another letter comes, React throws it away and begins again.'] },
          { lines: { title: 'Search.jsx', lang: 'jsx', rows: [
            ["const [query, setQuery] = useState('');", 'Changes at once.'],
            ['const late = useDeferredValue(query);', 'Follows.'],
            ['<input value={query} onChange={e => setQuery(e.target.value)} />', 'Never waits.'],
            ['<Results query={late} />', '**Must** be in `memo`.']
          ] } },
          { word: ['memo', 'Without `memo`, `Results` would also be calculated in the first, urgent drawing. Then nothing is gained, on the contrary: twice the work.'] },
          'And while `late !== query`, show the list slightly paler, so that everybody sees: something is still coming.',
          { demo: 0 },
          { think: { q: 'Why does this step come so late?', a: 'React can pause only **between** components. A long loop in one single component, or arranging 5,000 elements, cannot be interrupted. First the work must be small.' } }
        ]
      },
      {
        title: 'The rest, and real visitors',
        body: [
          { word: ['Long task', 'The 40 ms of waiting come from third-party scripts. Load them later, or only when someone needs them.'] },
          'And afterwards look at the right number: the **75th percentile of real visits**, not your laptop. A cheap phone is about five times slower.',
          { play: { id: 'sum', title: 'The calculation once more', js: "const steps = [\n  ['at the beginning', 40, 380, 200],\n  ['only 40 cards', 40, 90, 20],\n  ['text prepared', 40, 45, 20],\n  ['letter goes first', 40, 12, 14],\n  ['statistics later', 8, 12, 14],\n];\nfor (const [name, wait, work, draw] of steps) {\n  const all = wait + work + draw;\n  console.log(name.padEnd(18), String(all).padStart(4), 'ms', all <= 200 ? 'good' : all <= 500 ? 'needs work' : 'poor');\n}", task: 'After which step were we below 200? What are the others still good for?' } },
          'If there will one day be 500,000 products, all this is not enough any more. Then the search belongs on the server or in a worker.',
          { demo: 1 },
          { think: { q: 'In the test 90 ms, with real visitors 350. What do you look at?', a: 'Which device, and which **part** of the three. Often it is the waiting: in the test the advertising and the statistics were not running.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Input delay', 'The waiting time before the handler starts. Here 40 ms.'] },
      { word: ['Presentation delay', 'The time from the end of the handler until the new picture is visible. Here 200 ms.'] }
    ],
    deeper: [
      { title: '`useTransition` or `useDeferredValue`?', body: [
        'Both do the same thing. `useTransition` if you call the state setter yourself. `useDeferredValue` if you only receive the value, for example as a prop.'
      ] },
      { title: 'Never the field itself', body: [
        'If you put `setQuery` in a `startTransition`, the letter in the field lags behind the typing. That feels worse than before.'
      ] },
      { title: '`scheduler.yield()`', body: [
        'If you have a long loop of your own outside React, give way after every few hundred entries. Then a click can come in between.'
      ] },
      { title: 'React Compiler', body: [
        'It does the work of `memo` by itself. Preparing the text and showing less it does not do for you.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'ProductSearch.jsx', lang: 'jsx', src: "import { memo, useDeferredValue, useMemo, useState } from 'react';\n\nexport const clean = text => text.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase().trim();\nconst SHOWN = 40;\n\nexport function ProductSearch({ products }) {\n  const [query, setQuery] = useState('');\n  const late = useDeferredValue(query);\n  const ready = useMemo(\n    () => products.map(p => ({ p, text: clean(p.name + ' ' + p.group) })),\n    [products],\n  );\n\n  return (\n    <section>\n      <label>Search <input type=\"search\" value={query} onChange={e => setQuery(e.target.value)} /></label>\n      <div style={{ opacity: late === query ? 1 : 0.6 }}>\n        <Results ready={ready} query={late} />\n      </div>\n    </section>\n  );\n}\n\nconst Results = memo(function Results({ ready, query }) {\n  const hits = useMemo(() => {\n    const q = clean(query);\n    return q ? ready.filter(r => r.text.includes(q)) : ready;\n  }, [ready, query]);\n\n  return (\n    <>\n      <p role=\"status\">{hits.length} products</p>\n      <ul>\n        {hits.slice(0, SHOWN).map(({ p }) => <li key={p.id}>{p.name} ₹{p.price}</li>)}\n      </ul>\n    </>\n  );\n});" } },
      { lines: { title: 'Which line saves what?', lang: 'jsx', rows: [
        ['hits.slice(0, SHOWN)', 'Working and drawing. The most effective line.'],
        ['ready = useMemo(…, [products])', 'Working: the preparation runs once.'],
        ['useDeferredValue + memo', 'The letter does not wait for the list.'],
        ["role=\"status\"", 'Screen readers hear the new number.']
      ] } },
      'And how you look at the parts with real visitors:',
      { code: { label: 'measure.js', lang: 'js', src: "import { onINP } from 'web-vitals/attribution';\n\nonINP(({ value, attribution: a }) => {\n  send({\n    inp: Math.round(value),\n    waiting: Math.round(a.inputDelay),\n    working: Math.round(a.processingDuration),\n    drawing: Math.round(a.presentationDelay),\n    where: a.interactionTarget,\n  });\n});" } }
    ],
    mistakes: [
      { wrong: 'A debounce against a slow calculation.', right: 'Make the calculation smaller.' },
      { wrong: '`useDeferredValue` without `memo`.', right: 'Only together do they bring something.' },
      { wrong: '`setQuery` in a transition.', right: 'The field is urgent, the list may wait.' },
      { wrong: '`useMemo` with the query for the filter, and nothing else.', right: 'Prepare what does **not** depend on the query.' },
      { wrong: 'Looking only at your own handler.', right: 'Waiting and drawing count as well.' },
      { wrong: '`content-visibility: auto` without `contain-intrinsic-size`.', right: 'Give an estimated height, otherwise the scrollbar jumps.' }
    ],
    say: [
      'First I split the 620 ms: 40 input delay, 380 processing time, 200 presentation delay. A debounce only moves the block, it does not make it shorter.',
      'Then I make the work smaller: show 40 cards and the number of hits, and prepare a finished search text for each product. This alone brings us below 200.',
      'Only then do I mark the list as non-urgent, with `useDeferredValue` and `memo`. React can pause only between components, so this does not help against a single long loop.',
      'At the end I look at the 75th percentile of real visits, with the three parts separately.'
    ],
    follow: [
      ['Would you filter on the server right away?', 'With 5,000 products no: in the browser it is quicker and works without a request. With a hundred thousand yes.'],
      ['Does a worker help?', 'It takes the filtering off the main thread. But drawing the cards remains. So it is only worth it when the calculation itself is really large.'],
      ['How do you prevent it from becoming slow again?', 'A test with 5,000 products and a slowed-down processor in the pipeline, and an alarm on the number from real visits.'],
      ['Does a virtual list help as well?', 'Yes, it is the elegant form of "show less". For a search I would still begin with 40 hits, because nobody scrolls through 3,000.'],
      ['What does `content-visibility` do for INP?', 'It makes the drawing cheap, because invisible cards are neither arranged nor painted. The work of React stays the same. So I first show fewer cards.']
    ],
    quiz: [
      ['Which three parts does INP have?', 'Waiting, working, drawing.'],
      ['What does a debounce not do?', 'Make the work shorter.'],
      ['Which measure brings the most here?', 'Showing fewer cards.'],
      ['On what does the prepared text depend?', 'Only on the products.'],
      ['What belongs to `useDeferredValue`?', '`memo` around the list.'],
      ['What must not go into a transition?', 'The text of the field.'],
      ['Does Ctrl + F find text in a card with `content-visibility: auto`?', 'Yes. The elements exist.']
    ],
    takeaways: [
      'Take the number apart first.',
      'What is not shown costs nothing.',
      'Prepare what does not change.',
      'The letter first, then the list.',
      'Real visits have the last word.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 180', title: 'From 620 to 34 ms',
        desc: 'Before: 40 waiting, 380 working, 200 drawing. After: 8, 12, 14.',
        caption: 'Above before, below after all steps. Limit: 200 ms.',
        svg: `${T(8, 20, 'before: 620 ms', 'd-dim d-small')}<rect class="f-yellow" x="8" y="28" width="22" height="44" rx="4"/><rect class="f-red" x="32" y="28" width="206" height="44" rx="4"/><rect class="f-blue" x="240" y="28" width="108" height="44" rx="4"/>${T(135, 55, 'working', 'd-bold d-mid')}${T(294, 55, 'drawing', 'd-bold d-mid')}${T(8, 104, 'after: 34 ms', 'd-dim d-small')}<rect class="f-green" x="8" y="112" width="20" height="44" rx="4"/>${L('M118 84 V166')}${T(124, 140, 'limit: 200 ms', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'debounce', viewBox: '0 0 360 160', title: 'The block only comes later',
        desc: 'Without: each letter 300 ms block. Debounce, fast typing: one block after the last letter. Debounce, slow typing: block after each letter.',
        svg: frames([['Without a debounce: a block after each letter.', [20, 90, 160], [24, 94, 164]], ['With a debounce and quick typing: only one block, after the last letter. Good.', [20, 50, 80], [150]], ['With a debounce and slow typing: again a block after each letter, only later. The next letter runs right into it.', [20, 130, 240], [90, 200]]].map(([t, ks, bs]) => [t, `${L('M12 100 H348')}${bs.map(x => `<rect class="f-red" x="${x}" y="48" width="62" height="40" rx="4"/>` + T(x + 31, 73, 'block', 'd-small d-mid')).join('')}${ks.map((x, i) => A(`M${x} 134 V104`) + T(x, 150, 'pen'[i], 'd-bold d-mid')).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Which measure brings how much?',
        intro: 'Tick what you do. The numbers are those of our example.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="mb-d"> debounce of 300 ms</label><label><input type="checkbox" class="mb-s"> show only 40</label><label><input type="checkbox" class="mb-p"> prepare the text</label><label><input type="checkbox" class="mb-u"> useDeferredValue + memo</label><label><input type="checkbox" class="mb-t"> third-party scripts later</label></div><div class="demo-stage"><b class="mb-o"></b></div><p class="demo-readout mb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = k => $('.mb-' + k).checked; const wait = c('t') ? 8 : 40; const filter = c('p') ? 5 : 50, cards = c('s') ? 40 : 330; let work = filter + cards, paint = c('s') ? 20 : 200; const block = Math.max(c('s') ? 0 : cards / 5, filter); if (c('u')) { work = 12; paint = c('s') ? 14 : 200; } const all = Math.round(wait + work + paint); G.put($('.mb-o'), 'slowest letter: ' + all + ' ms, ' + (all <= 200 ? 'good' : all <= 500 ? 'needs work' : 'poor')); G.put($('.mb-r'), c('u') && !c('s') ? 'React can calculate in pieces, but the browser still has to arrange 5,000 cards at once.' : c('d') && !c('s') && !c('p') ? 'The debounce changes nothing about this number: the block only comes later.' : 'waiting ' + wait + ', working ' + Math.round(work) + ', drawing ' + paint + (block > 50 ? '.' : '. No piece is longer than 50 ms.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'Tick only the fourth box, then only the second one.'
      },
      {
        title: 'Where does it belong?',
        intro: 'How many products are searched?',
        markup: `<div class="demo-controls"><label>Products <select class="wb-n"><option value="0">500</option><option value="1" selected>5,000</option><option value="2">50,000</option><option value="3">5,000,000</option></select></label></div><div class="demo-stage"><b class="wb-o"></b></div><p class="demo-readout wb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Simple filter', 'Nothing of all this is needed. Do not make it complicated.'], ['Prepared text, 40 shown, letter first', 'The case of this guide.'], ['The same in a worker', 'Loading the data becomes the problem now. Ask whether all of them must be in the browser.'], ['On the server, with a search index', 'Here a debounce is right: each letter would be a request.']];
          function draw() { const [o, r] = R[$('.wb-n').value]; G.put($('.wb-o'), o); G.put($('.wb-r'), r); }
          $('.wb-n').addEventListener('change', draw); draw();
        },
        read: 'So the right answer depends on the number. Ask for it at the beginning.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what INP is'], ['react-profiler-slow-device-list', 'finding out where React spends its time'], ['memo-usememo-usecallback', 'why `memo` belongs to a late value']],
    related: ['core-web-vitals-lcp-inp-cls', 'catalog-5000-dom-gpu-heap', 'react-profiler-slow-device-list', 'custom-hooks-debounce-fetch', 'tame-third-party-scripts'],
    staff: [
      'Choose `useTransition` when you own the setter, and `useDeferredValue` when you only receive the value.',
      'Name the next stations in advance: a worker for heavy searching, the server for large data.',
      'Measure the time until the right list as well, because INP does not see it.',
      'Collect long animation frames where they exist, so that a release with a slow script is found at once.'
    ],
    sources: [
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp'],
      ['web.dev: How to improve INP', 'https://web.dev/articles/optimize-inp'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['React Docs: useTransition', 'https://react.dev/reference/react/useTransition'],
      ['MDN: Long animation frame timing', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility']
    ],
    portal: {
      good: ['Split INP into waiting, working and drawing. A debounce only moves the block. First show fewer cards (helps working and drawing) and prepare one clean search text per product.', 'Then `useDeferredValue` plus `memo`, so that the letter does not wait for the list. React pauses only between components. Check the 75th percentile of real visits, with the three parts.'],
      code: { lang: 'jsx', tags: ['react', 'performance', 'inp'], src: "const [query, setQuery] = useState('');\nconst late = useDeferredValue(query);                        // may lag behind\nconst ready = useMemo(() => products.map(p => ({ p, text: clean(p.name + ' ' + p.group) })), [products]);\n\n<input type=\"search\" aria-label=\"Search\" value={query} onChange={e => setQuery(e.target.value)} />\n<Results ready={ready} query={late} />\n\nconst Results = memo(function Results({ ready, query }) {     // without memo nothing is gained\n  const q = clean(query);\n  const hits = q ? ready.filter(r => r.text.includes(q)) : ready;\n  return <ul>{hits.slice(0, 40).map(({ p }) => <li key={p.id}>{p.name}</li>)}</ul>;\n});" }
    }
  });
})();
