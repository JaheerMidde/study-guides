(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('catalog-5000-dom-gpu-heap', {
    schema: 3,
    id: 'catalog-5000-dom-gpu-heap',
    track: 'react',
    order: 23,
    level: 'Hard',
    title: 'Render a 5,000-product catalog without drowning the DOM, the GPU or the heap',
    concepts: ['react', 'performance', 'memory', 'graphics'],
    verified: '2026-12-29',
    goal: 'After this guide you can say why a long product list makes a phone crash, calculate how much memory the pictures need, and keep all four kinds of memory small.',
    ask: ['Do people really need 5,000 products in **one** view?', 'Which devices? A cheap phone decides.', 'How large are the pictures as they are delivered?', 'Do all cards have the same height?'],
    plain: '5,000 products on one page, each with a picture. On the laptop it works. On an iPhone the tab simply reloads after some scrolling. The data are only 2 MB. Where does the memory go?',
    start: {
      know: 'You know `map` for a list in React, and `<img>`.',
      need: 'A page uses memory in **four** places: elements, pictures, layers and data. Anyone who knows only one of them repairs the wrong thing. For pictures there is a simple formula that surprises almost everybody.'
    },
    words: [
      ['DOM', 'The elements of the page.'], ['Decoding', 'Unpacking a picture into its single dots.'], ['Bitmap', 'The unpacked picture in memory.'], ['GPU', 'The graphics chip that puts the page together.'], ['Layer', 'A part of the page that lies on the GPU as a picture of its own.'], ['Heap', 'The memory for the data of JavaScript.'], ['Virtual list', 'Only what is visible exists as an element.'], ['Overscan', 'A few rows in reserve above and below.'], ['srcset', 'Several sizes of the same picture to choose from.'], ['content-visibility', 'CSS: skip drawing what is not visible.'],
      ['LRU cache', 'A store with a limit. What was not used for the longest time is thrown out first.']
    ],
    big: [
      { figure: 'four' },
      { ordered: ['Is it necessary at all?', 'Pictures: calculate.', 'Pictures in the size of the card.', 'Elements: only the visible ones.', 'Layers: leave them alone.', 'Data: only what is shown.', 'Measure all four.'] }
    ],
    lesson: [
      {
        title: 'First the question',
        body: [
          'Nobody looks at 5,000 products. Pages of 48 with a good filter are often the better solution. Each page has an address, the back button works, and search engines find everything.',
          'So ask first. If the answer is "Yes, people want to scroll on and on", the rest of the guide applies.',
          { demo: 0 },
          { think: { q: 'What do you gain in the interview with this question?', a: 'You show that you do not simply build what is written there. And it often leads to a solution that needs a tenth of the code.' } }
        ]
      },
      {
        title: 'Pictures: the formula',
        body: [
          { word: ['Decoding', 'A picture file is packed. To show it, the browser must unpack it completely.'] },
          { word: ['Bitmap', 'Unpacked, each dot needs 4 bytes: red, green, blue and transparency. So:'] },
          { code: { label: 'the formula', lang: 'text', src: "memory = width × height × 4 bytes" } },
          { play: { id: 'mb', title: 'Try it: how large is a picture really?', js: "const mb = (width, height) => (width * height * 4 / 1e6).toFixed(1) + ' MB';\n\nconsole.log('photo 2400 x 2400: file 0.35 MB, unpacked', mb(2400, 2400));\nconsole.log('photo  480 x  480: file 0.03 MB, unpacked', mb(480, 480));\n\nfor (const visible of [12, 40, 200]) {\n  console.log(visible, 'large ones:', (visible * 2400 * 2400 * 4 / 1e6).toFixed(0), 'MB | small ones:', (visible * 480 * 480 * 4 / 1e6).toFixed(0), 'MB');\n}", task: 'A phone gives a tab a few hundred megabytes. From how many large pictures on does it crash?' } },
          'This is the answer to the riddle. The **file** is small, but the unpacked picture is not. And it does not matter how large it is shown: `width: 240px` in CSS changes nothing about it.',
          { think: { q: 'The photo is shown at 240 pixels. Why does the browser not unpack it smaller?', a: 'Some do this in part, but you cannot rely on it. What is certain is only: a smaller file needs less.' } }
        ]
      },
      {
        title: 'Deliver the right size',
        body: [
          { word: ['srcset', 'Offer several sizes. The browser takes the one that fits. For this it needs two pieces of information:'] },
          { lines: { title: 'A picture for a card', lang: 'html', rows: [
            ['srcset="pen-240.avif 240w, pen-480.avif 480w, pen-720.avif 720w"', 'These files exist, and this is how wide they are.'],
            ['sizes="240px"', 'This is how wide it is shown.'],
            ['width="240" height="240"', 'Keeps the space free, so that nothing jumps.'],
            ['loading="lazy"', 'Only when it comes near. **Not** for the first row.'],
            ['alt=""', 'Empty, because the name stands beside it.']
          ] } },
          'A phone has two or three screen dots per CSS pixel. For 240 pixels it takes the file with 480 or 720. That is still at least eleven times less than 2400.',
          { think: { q: 'What happens if you forget `sizes`?', a: 'The browser assumes that the picture is as wide as the window, and takes the largest file. All the effort was for nothing.' } }
        ]
      },
      {
        title: 'Elements: only the visible ones',
        body: [
          { word: ['DOM', '5,000 cards with ten elements each are 50,000 elements. Each one costs memory, and with each change the browser has to calculate more.'] },
          { word: ['Virtual list', 'So only build the rows that can be seen at the moment. A tall empty box makes sure that the scrollbar is right.'] },
          { word: ['Overscan', 'And two rows in reserve above and below, so that nothing flashes white when scrolling quickly.'] },
          { play: { id: 'grid', title: 'Try it: which rows?', js: "function visible({ scrollTop, height, width, count, card = 240, row = 340, gap = 16, reserve = 2 }) {\n  const columns = Math.max(1, Math.floor((width + gap) / (card + gap)));\n  const rows = Math.ceil(count / columns);\n  const first = Math.max(0, Math.floor(scrollTop / row) - reserve);\n  const last = Math.min(rows - 1, Math.floor((scrollTop + height) / row) + reserve);\n  return { columns, rows, first, last, cards: (last - first + 1) * columns, total: rows * row };\n}\n\nconsole.log('phone ', visible({ scrollTop: 0, height: 700, width: 380, count: 5000 }));\nconsole.log('laptop', visible({ scrollTop: 50000, height: 900, width: 1300, count: 5000 }));", task: 'How many of the 5,000 cards exist at the same time on the phone?' } },
          'With a grid one counts in **rows** and not in cards. The number of columns comes from the width, measured with a `ResizeObserver`.',
          { word: ['content-visibility', 'A simpler way for some hundred cards: `content-visibility: auto`. The elements exist, but the browser skips calculating and drawing them.'] },
          { think: { q: 'What does a virtual list cost the visitor?', a: 'Ctrl+F finds only what is visible at the moment. Screen readers do not know the number. The scroll position has to be restored after going back. You must build this yourself, or take a library.' } }
        ]
      },
      {
        title: 'Reuse elements instead of making new ones',
        body: [
          'With quick scrolling, a virtual list makes and throws away perhaps 200 cards per second. Each thrown away card is rubbish that the browser has to clear up. Clearing up stops the page for some milliseconds, and the scrolling jerks.',
          'One trick from games helps: do not throw anything away. Keep the cards that have left at the top, and use them again at the bottom with other contents. This is called an **object pool**.',
          'In React you do this with one small change, the `key`:',
          { lines: { title: 'Two kinds of key', lang: 'jsx', rows: [
            ['key={product.id}', 'Normal: each product has its own card. Leaving means: throw away. Coming means: make a new one.'],
            ['key={index % visible}', 'Pool: there are only as many cards as places. React **changes** text and picture of an existing card.']
          ] } },
          { play: { id: 'pool', title: 'Try it: how many cards are created?', task: 'Set `visible` to 50. When does the pool save more?', js: "const visible = 20, scrolled = 2000;\nlet created = 0;\nconst count = keyOf => {\n  created = 0;\n  let alive = new Set();\n  for (let first = 0; first <= scrolled; first++) {\n    const now = new Set(Array.from({ length: visible }, (_, i) => keyOf(first + i)));\n    for (const key of now) if (!alive.has(key)) created++;\n    alive = now;\n  }\n  return created;\n};\nconsole.log('key = product.id:       ', count(i => i), 'cards created');\nconsole.log('key = index % visible:  ', count(i => i % visible), 'cards created');" } },
          'The price: a card keeps its **state**. If someone has opened "Details" in a card, the next product in this card appears open as well. And the old photo is visible until the new one has loaded.',
          'So use a pool only for cards without a state of their own, and only if the measurement shows a problem.',
          { think: { q: 'When is `key={index}` normally a mistake, and why is it all right here?', a: 'Normally the state of a row would land at the wrong entry. Here the cards have no state, and we want exactly this: the same card with other contents.' } }
        ]
      },
      {
        title: 'Layers: do nothing',
        body: [
          { word: ['GPU', 'It puts the finished page together out of pictures.'] },
          { word: ['Layer', 'An element with `will-change: transform` receives a picture of its own on the GPU. It can then be moved very quickly, but the picture needs memory by the same formula.'] },
          'On the internet you read: "Put `will-change` on every card, then it scrolls smoothly." With 5,000 cards this is the opposite of help. When scrolling, the browser moves the whole area anyway.',
          'So: no `will-change` on cards, no `backdrop-filter: blur`, no 3D tricks. Only on the **one** element that is really moving at the moment.',
          { think: { q: 'How do you see how many layers there are?', a: 'In the developer tools in the "Layers" panel. There each one also has its memory beside it.' } }
        ]
      },
      {
        title: 'Data: only what is shown',
        body: [
          { word: ['Heap', 'The card shows a name, a price and a picture. But the server delivers the whole product with description, reviews and delivery details: perhaps 8 KB instead of 200 bytes.'] },
          'So a query of its own for the list, with only the fields that a card shows. And in portions: load the next 100 when the end comes nearer.',
          { stepper: 'budget' },
          { think: { q: 'Does it help to put the products in a `useMemo`?', a: 'Not against memory: they are still there. It only saves calculating.' } }
        ]
      },
      {
        title: 'Set a limit: what may stay in memory?',
        body: [
          'Someone scrolls for ten minutes through all 5,000 products. With "load the next 100", everything that was ever loaded stays in the list. After ten minutes you have the same problem as at the beginning, only later.',
          'So a store needs an **upper limit**, and a rule for who has to go:',
          { word: ['LRU cache', 'Short for "least recently used". When it is full, the entry goes that nobody has touched for the longest time.'] },
          { play: { id: 'lru', title: 'Try it: a store with a limit', task: 'Read `p1` before `p4` is stored. Who has to go then?', js: "class Lru {\n  constructor(limit) { this.limit = limit; this.map = new Map(); }\n  get(key) {\n    if (!this.map.has(key)) return undefined;\n    const value = this.map.get(key);\n    this.map.delete(key);                         // take it out and put it back at the end:\n    this.map.set(key, value);                     // now it is the newest\n    return value;\n  }\n  set(key, value) {\n    this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);   // the oldest\n  }\n}\n\nconst pages = new Lru(3);\nfor (const p of ['p1', 'p2', 'p3', 'p4']) pages.set(p, '100 products');\nconsole.log([...pages.map.keys()].join(' '));" } },
          'It works because a `Map` remembers the order in which entries were put in. The first key is always the oldest one.',
          'If the person scrolls back to a page that was thrown out, it is loaded again. The browser usually still has the answer in its own cache, so this costs hardly anything. TanStack Query can do this for you: `maxPages: 5` at `useInfiniteQuery`.',
          { think: { q: 'Why not simply a limit of 5,000, then nothing is ever loaded twice?', a: 'Then it is no limit. Take the number from the measurement: how much may this part use on a cheap phone? With 8 KB per product, 1,000 products are already 8 MB.' } }
        ]
      },
      {
        title: 'Measure each one by itself',
        body: [
          'One single tool does not show everything. Many people look only at the heap and say "12 MB, all good", while the pictures need 900 MB:',
          { table: { title: 'What shows what?', head: ['Memory', 'Tool'], rows: [
            ['elements', '`document.querySelectorAll(\'*\').length`'],
            ['pictures', 'task manager of Chrome, or calculate'],
            ['layers', 'Layers panel'],
            ['data', 'Memory panel, heap snapshot']
          ] } },
          'The most important test: a **cheap phone**, scroll for three minutes, and the numbers must not climb.',
          { demo: 1 },
          { think: { q: 'How do you notice in live operation that tabs crash?', a: 'A crashed tab reports nothing. But you can note at the start "visit is running", and remove the note when leaving. If it is still there at the next start, the previous visit ended by force.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Cards of different heights', body: [
        'If a name needs two lines, the calculation is no longer right. Simplest: keep two lines free for all, and shorten the rest with `line-clamp`. Otherwise a library that measures each row.'
      ] },
      { title: 'Restore the position', body: [
        'Remember the first visible product, not the pixels. After going back, the window may have another width and thus other columns.'
      ] },
      { title: 'Everything on one canvas?', body: [
        'Then there is only one element. But you lose links, focus, copying text and screen readers. Right for a map with 50,000 points, wrong for a shop.'
      ] },
      { title: '`decoding="async"`', body: [
        'Lets the browser unpack a picture without holding up the text. Useful for the many small ones, unnecessary for the first large one.'
      ] }
    ],
    walk: [
      'The grid in React:',
      { code: { label: 'ProductGrid.jsx', lang: 'jsx', src: "const CARD = 240, ROW = 340, GAP = 16, RESERVE = 2;\n\nexport function ProductGrid({ products }) {\n  const box = useRef(null);\n  const [view, setView] = useState({ top: 0, height: 800, width: 1000 });\n\n  useEffect(() => {\n    const el = box.current;\n    const measure = () => setView({ top: el.scrollTop, height: el.clientHeight, width: el.clientWidth });\n    const observer = new ResizeObserver(measure);\n    observer.observe(el);\n    el.addEventListener('scroll', measure, { passive: true });\n    return () => { observer.disconnect(); el.removeEventListener('scroll', measure); };\n  }, []);\n\n  const columns = Math.max(1, Math.floor((view.width + GAP) / (CARD + GAP)));\n  const rows = Math.ceil(products.length / columns);\n  const first = Math.max(0, Math.floor(view.top / ROW) - RESERVE);\n  const last = Math.min(rows - 1, Math.floor((view.top + view.height) / ROW) + RESERVE);\n  const shown = products.slice(first * columns, (last + 1) * columns);\n\n  return (\n    <div ref={box} className=\"box\" tabIndex={0} role=\"region\" aria-label={products.length + ' products'}>\n      <div style={{ height: rows * ROW, position: 'relative' }}>\n        <ul className=\"grid\" style={{\n          position: 'absolute', top: first * ROW, left: 0, right: 0,\n          gridTemplateColumns: `repeat(${columns}, 1fr)`, gridAutoRows: ROW,\n        }}>\n          {shown.map((p, i) => <Card key={p.id} product={p} early={first === 0 && i < columns} />)}\n        </ul>\n      </div>\n    </div>\n  );\n}" } },
      { code: { label: 'Card.jsx', lang: 'jsx', src: "const Card = memo(function Card({ product, early }) {\n  const file = size => `/img/${product.id}-${size}.avif`;\n  return (\n    <li>\n      <a href={'/products/' + product.id}>\n        <img\n          src={file(480)} srcSet={`${file(240)} 240w, ${file(480)} 480w, ${file(720)} 720w`} sizes=\"240px\"\n          width=\"240\" height=\"240\" alt=\"\" loading={early ? 'eager' : 'lazy'} />\n        <span className=\"name\">{product.name}</span>\n        <span>₹{product.price}</span>\n      </a>\n    </li>\n  );\n});" } },
      { lines: { title: 'Which memory does which line protect?', lang: 'jsx', rows: [
        ['products.slice(…)', 'Elements: some dozen instead of 5,000.'],
        ['srcSet, sizes', 'Pictures: 1 MB instead of 23.'],
        ['no will-change', 'Layers: what is not there costs nothing.'],
        ['product.name, product.price', 'Data: only the fields that the server has to deliver.'],
        ['height: rows * ROW', 'So that the scrollbar has the right length.']
      ] } }
    ],
    mistakes: [
      { wrong: '"The photo has 350 KB, so it needs 350 KB."', right: 'Width × height × 4. Here 23 MB.' },
      { wrong: 'Making it smaller only with CSS.', right: 'Deliver a smaller file.' },
      { wrong: '`will-change` on every card.', right: 'Only on something that is moving at the moment.' },
      { wrong: '`loading="lazy"` for all pictures.', right: 'Not for the first row.' },
      { wrong: '"The heap is small, so everything is fine."', right: 'Pictures and layers are not in it.' },
      { wrong: 'Keeping every page that was ever loaded in the list.', right: 'Set a limit, for example with an LRU store or `maxPages`.' }
    ],
    say: [
      'First I would ask whether pages with a filter are not better. If endless scrolling is really wanted, I separate four kinds of memory: elements, pictures, layers, data.',
      'For pictures I calculate width × height × 4. A photo with 2,400 pixels needs 23 MB unpacked. That is mostly what makes phones crash. With `srcset` and `sizes` it becomes one.',
      'Of the elements only the visible rows exist, plus two in reserve. I put no `will-change` on cards, and the server delivers only what a card shows.',
      'I measure each of the four with its own tool, on a cheap phone, after minutes of scrolling.'
    ],
    follow: [
      ['Would you write the virtual grid yourself?', 'To explain it, yes. In a project I take TanStack Virtual, because of different heights, focus and restoring the position.'],
      ['When is `content-visibility` enough?', 'For some hundred cards. Everything stays findable and usable, only drawing is skipped. The elements and their memory remain.'],
      ['How do you deal with Ctrl+F?', 'A search field of our own above the list, because the browser finds only what exists.'],
      ['What do you do first if you have only one day?', 'The pictures. It is the smallest change with the greatest effect.'],
      ['How do you keep the memory of an endless list small?', 'The elements by a virtual list, the data by a limit: a few pages stay, the least recently used go. Going back loads them again.']
    ],
    quiz: [
      ['How much memory does a picture with 1000 × 1000 dots need?', '4 MB.'],
      ['Does `width: 100px` in CSS change that?', 'No.'],
      ['What does `sizes` say?', 'How wide the picture is shown.'],
      ['Which cards exist in a virtual list?', 'The visible ones and a few in reserve.'],
      ['Why no `will-change` on 5,000 cards?', 'Each one would get a layer of its own, and that costs memory.'],
      ['What is missing in the heap snapshot?', 'Pictures and layers.'],
      ['What does LRU throw out?', 'The entry that was not used for the longest time.']
    ],
    takeaways: [
      'Ask first whether it is needed.',
      'Width × height × 4.',
      'Pictures in the size of the card.',
      'Build only what is visible.',
      'Measure all four, on a cheap phone.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 190', title: 'Four kinds of memory',
        desc: 'Naive: elements 60 MB, pictures 900 MB, layers 300, data 40. Repaired: 1, 40, 5, 1.',
        caption: 'Example values for a naive page. The pictures are nearly always the largest part.',
        svg: `${[['elements', 60, 'visible rows'], ['pictures', 900, 'right size'], ['layers', 300, 'no will-change'], ['data', 40, 'few fields']].map(([n, v, r], i) => T(6, 28 + i * 44, n, 'd-text') + `<rect class="${v > 500 ? 'f-red' : 'f-yellow'}" x="84" y="${12 + i * 44}" width="${v / 900 * 150 + 6}" height="26" rx="4"/>` + T(246, 28 + i * 44, r, 'd-dim d-small')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'budget', viewBox: '0 0 360 160', title: 'From 1300 MB to under 50',
        desc: 'Start 1300 MB. Pictures in the right size: 440. Virtual rows: 345. No layers: 45. Only needed fields: about 40.',
        svg: frames([[1300, 'The naive page: all four together.'], [440, 'Pictures in the size of the card. By far the largest step.'], [345, 'Only visible rows. Fewer elements, and fewer pictures at the same time.'], [45, 'will-change is gone from the cards.'], [40, 'The server delivers only name, price and picture. The phone breathes again.']].map(([v, t]) => [t, `${T(180, 34, 'about ' + v + ' MB', 'd-bold d-mid')}<rect class="f-grey" x="20" y="54" width="320" height="34" rx="6"/><rect class="${v > 300 ? 'f-red' : 'f-green'}" x="20" y="54" width="${Math.max(8, v / 1300 * 320)}" height="34" rx="6"/>${L('M94 46 V96')}${T(94, 116, 'limit of a phone', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Pages, everything, or virtual?',
        intro: 'What is important for your list?',
        markup: `<div class="demo-controls"><label>Number of products <input type="range" class="pv-n" min="50" max="10000" step="50" value="5000"></label><label><input type="checkbox" class="pv-s"> people search for something definite</label><label><input type="checkbox" class="pv-e"> search engines shall find it</label></div><div class="demo-stage"><b class="pv-o"></b></div><p class="demo-readout pv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.pv-n').value, s = $('.pv-s').checked, e = $('.pv-e').checked; const o = n <= 200 ? 0 : s || e ? 1 : n <= 800 ? 2 : 3; G.put($('.pv-o'), ['Simply show all', 'Pages with a filter', 'All, with content-visibility', 'Virtual grid'][o]); G.put($('.pv-r'), ['Up to about 200 cards nothing special is needed, if the pictures have the right size.', 'Every page has an address, and the back button works.', 'Everything stays findable, only drawing is skipped.', 'Only the visible rows exist. Restoring the position and the focus are now your task.'][o]); }
          for (const x of root.querySelectorAll('input')) x.addEventListener('input', draw); draw();
        },
        read: 'The virtual grid is the last resort and not the first idea.'
      },
      {
        title: 'Does the phone survive?',
        intro: 'A tab may use about 300 MB here. How much do the pictures need?',
        markup: `<div class="demo-controls"><label>File width (dots) <input type="range" class="ps-w" min="240" max="2400" step="240" value="2400"></label><label>Pictures in memory <input type="range" class="ps-n" min="4" max="200" step="4" value="40"></label></div><div class="demo-stage"><b class="ps-o"></b></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.ps-w').value, n = +$('.ps-n').value, one = w * w * 4 / 1e6, all = one * n; G.put($('.ps-o'), n + ' × ' + one.toFixed(1) + ' MB = ' + all.toFixed(0) + ' MB'); G.put($('.ps-r'), all <= 100 ? 'Plenty of room.' : all <= 300 ? 'Just about fits, if nothing else is large.' : 'Too much: the tab reloads by itself. Half the width would need only a quarter: ' + (all / 4).toFixed(0) + ' MB.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'The width counts twice, the number only once. So first make the files smaller.'
      }
    ],
    prereqs: [['virtualisation', 'a virtual list with one column'], ['memo-usememo-usecallback', 'skipping cards that have not changed'], ['core-web-vitals-lcp-inp-cls', 'why the first picture must not wait']],
    related: ['virtualisation', 'inp-5000-filter-optimization', 'memory-leak-8hr-retail-session', 'lcp-38s-nextjs-pdp', 'react-profiler-slow-device-list'],
    staff: [
      'Say what a virtual grid takes away: find in page, focus, printing, and the scroll position.',
      'Offer `content-visibility: auto` as the middle way for a few hundred cards.',
      'Turn the four limits into a test that scrolls first and counts afterwards.',
      'Hide the picture sizes in one shared component, so that nobody can forget them.'
    ],
    sources: [
      ['MDN: Using responsive images in HTML', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility'],
      ['web.dev: Browser-level image lazy loading', 'https://web.dev/articles/browser-level-image-lazy-loading'],
      ['TanStack Virtual: Introduction', 'https://tanstack.com/virtual/latest/docs/introduction']
    ],
    portal: {
      good: ['Four kinds of memory: elements (virtual rows), pictures (width × height × 4, files in the size of the card), layers (no blanket `will-change`), data (only the shown fields, in portions). Ask first whether pages with a filter are enough.', 'A photo with 2,400 px needs 23 MB unpacked, one with 480 px 0.9 MB. The heap snapshot shows neither pictures nor layers. First row not lazy. Test on a cheap phone, minutes of scrolling.'],
      code: { lang: 'jsx', tags: ['react', 'performance', 'memory'], src: "const columns = Math.max(1, Math.floor((width + GAP) / (CARD + GAP)));\nconst rows = Math.ceil(products.length / columns);\nconst first = Math.max(0, Math.floor(scrollTop / ROW) - 2);\nconst last = Math.min(rows - 1, Math.floor((scrollTop + height) / ROW) + 2);\nconst shown = products.slice(first * columns, (last + 1) * columns);     // some dozen of 5,000\n\n<img src={file(480)} srcSet={`${file(240)} 240w, ${file(480)} 480w, ${file(720)} 720w`} sizes=\"240px\"\n     width=\"240\" height=\"240\" alt=\"\" loading={early ? 'eager' : 'lazy'} />" }
    }
  });
})();
