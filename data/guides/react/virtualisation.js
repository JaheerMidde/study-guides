(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('virtualisation', {
    schema: 3,
    id: 'virtualisation',
    track: 'react',
    order: 21,
    level: 'Medium',
    title: 'How do you render a list of 10,000 rows?',
    concepts: ['react', 'performance', 'rendering', 'virtualisation'],
    verified: '2026-12-29',
    goal: 'After this guide you can show a list with 10,000 rows without a slow page, and you know what this costs and when something simpler is enough.',
    ask: ['Why is it slow to put **10,000 rows** into the page?', 'Show the **calculation**: from `scrollTop` to the rows that must exist.', 'What changes if the rows have **different heights**?', 'What does a virtual list **break**, and when do you take pages or `content-visibility` instead?'],
    plain: 'Nobody sees 10,000 rows at the same time. So why should the browser build them all?',
    start: {
      know: 'You can render a list with `map` and `key`, and store a value with `useState`.',
      need: 'The trick is a small calculation with division. We do it once by hand, then it becomes code.'
    },
    words: [
      ['Virtual list', 'A list in which only the visible rows really exist.'], ['DOM', 'All elements of the page in the memory of the browser.'], ['scrollTop', 'How many pixels a box is scrolled down.'], ['Spacer', 'An empty element with the height of the whole list.'], ['Overscan', 'A few extra rows above and below as a reserve.'], ['Estimate', 'A guessed height, until the real one has been measured.'], ['content-visibility', 'A line of CSS with which the browser skips what cannot be seen.'],
      ['Sticky header', 'A heading that stays at the top as long as its group is visible.']
    ],
    big: [
      { figure: 'window' },
      'A box with a scrollbar shows perhaps 10 rows. Only these, and a few more as a reserve, are created. When scrolling, they are exchanged.',
      { ordered: ['An empty element as high as **all** rows, so that the scrollbar is right.', 'Calculate which rows are visible.', 'Create only these, and put each in its place.'] }
    ],
    lesson: [
      {
        title: 'Where does the time go?',
        body: [
          { word: ['DOM', 'A row often consists of six elements. So 10,000 rows are 60,000 elements.'] },
          'React creates them, and the browser must calculate the position of each one and keep it in the memory. That takes seconds on a weak phone. And afterwards everything else is slower too.',
          'So React is not the main problem. Another framework would have to create the same 60,000 elements. The solution is: **create fewer**.',
          { demo: 0 },
          { think: { q: 'What should you ask first in the interview?', a: 'Whether anybody really needs 10,000 rows in one list. Often a search with pages is simpler and better.' } }
        ]
      },
      {
        title: 'The calculation',
        body: [
          { word: ['scrollTop', '`box.scrollTop` is 0 at the top. After scrolling by 400 pixels it is 400.'] },
          'Each row is 40 pixels high, the box 400. What is the first visible row at `scrollTop = 1000`?',
          { lines: { title: 'Calculate along', lang: 'js', rows: [
            ['first = Math.floor(1000 / 40)', '25. So row 25 is at the top (we count from 0).'],
            ['fit = Math.ceil(400 / 40)', '10 rows fit into the box.'],
            ['from = 25 - 5', 'With a reserve of 5 above: from row 20.'],
            ['to = 25 + 10 + 1 + 5', 'And below: up to row 41, not included. That is 21 rows instead of 10,000.']
          ] } },
          { word: ['Overscan', 'The reserve. Without it, empty places flash when scrolling quickly. Too much reserve is again too much work. 5 is a good start.'] },
          { play: { id: 'calc', title: 'Try it: which rows must exist?', wait: 100, js: "const ROW = 40, BOX = 400, SPARE = 5, COUNT = 10000;\n\nfunction range(scrollTop) {\n  const first = Math.floor(scrollTop / ROW);\n  const fit = Math.ceil(BOX / ROW);\n  return {\n    from: Math.max(0, first - SPARE),\n    to: Math.min(COUNT, first + fit + 1 + SPARE)\n  };\n}\n\nfor (const top of [0, 1000, 399600]) {\n  const { from, to } = range(top);\n  console.log('scrollTop', top, '-> rows', from, 'to', to - 1, '=', to - from);\n}", task: 'What are `Math.max` and `Math.min` for? Remove them and look at the first and last line.' } },
          { think: { q: 'Why the `+ 1`?', a: 'If you scroll by half a row, half a row is visible at the top and half a row at the bottom. So one more than fits exactly.' } }
        ]
      },
      {
        title: 'From the calculation to the list',
        body: [
          { word: ['Virtual list', 'To the user it looks like 10,000 rows. In truth 21 rows change places all the time.'] },
          { word: ['Spacer', '10,000 × 40 = 400,000 pixels. An empty element with this height makes the scrollbar right, although it contains only 21 rows.'] },
          { lines: { title: 'Three layers', lang: 'jsx', rows: [
            ['<div style={{ height: 400, overflow: \'auto\' }} onScroll={…}>', 'The box with the scrollbar.'],
            ['  <div style={{ height: count * ROW, position: \'relative\' }}>', 'The spacer.'],
            ['    <Row style={{ position: \'absolute\', top: index * ROW }} />', 'Each row stands at its own place: number times height.']
          ] } },
          { stepper: 'scroll' },
          'One detail matters: do not store `scrollTop`, but the **number of the first row**. It changes only every 40 pixels. If the state gets the same number again, React does not render.',
          { think: { q: 'Which `key` does a row get: the index or its id?', a: 'Its id. Otherwise a checkbox or a typed text moves to the wrong row when you sort or insert something.' } }
        ]
      },
      {
        title: 'Headings that stay at the top',
        body: [
          'An address book has groups: A, B, C. The letter should stay at the top while its names scroll past. In a normal list, one line of CSS does it: `position: sticky; top: 0`.',
          { word: ['Sticky header', 'In a virtual list this fails for two reasons. The rows are `position: absolute`, so `sticky` has no effect on them. And worse: the heading "A" is **far above**. It is removed as soon as it leaves the window.'] },
          'So calculate which heading is needed at the moment, and render it **in addition** to the visible rows:',
          { play: { id: 'sticky', title: 'Try it: which heading stands at the top?', task: 'What appears at first = 2? And why does the list go through the headings from the back?', js: "const rows = ['A', 'Asha', 'Amit', 'B', 'Bina', 'Balu', 'Bela', 'C', 'Chitra'];\nconst headings = rows.flatMap((r, i) => r.length === 1 ? [i] : []);\nconsole.log('headings at', headings.join(', '));\n\nconst activeHeading = first => headings.findLast(i => i <= first);\n\nfor (const first of [0, 2, 4, 8]) {\n  const at = activeHeading(first);\n  console.log('first visible row', first, '(' + rows[first] + ') -> at the top:', rows[at]);\n}" } },
          { lines: { title: 'In the list', lang: 'jsx', rows: [
            ['const heading = activeHeading(first);', 'The last heading that is not behind the first visible row.'],
            ['const wanted = new Set([heading, ...visible]);', 'Always create it as well, even if it is far away.'],
            ["style={i === heading ? { position: 'sticky', top: 0, zIndex: 1 } : { position: 'absolute', top: i * ROW }}", 'The active one sticks. All others lie at their calculated place.']
          ] } },
          'It must also stand **first** in the page, before the absolute rows. Otherwise `sticky` calculates its place from the wrong position. And it needs a background colour, or the names shine through.',
          'TanStack Virtual has an option for exactly this: `rangeExtractor`. You get the visible range and return the numbers that you want to have, so with the heading added.',
          'For a **table** the head is simpler. It stands outside of the virtual rows, at the beginning of the scroll box, and is always there. There `position: sticky` works as usual.',
          { think: { q: 'With many headings (10,000 groups), what do you improve in `findLast`?', a: 'It goes through all of them each time. The list is sorted, so a binary search needs only about 14 steps.' } }
        ]
      },
      {
        title: 'Rows with different heights',
        body: [
          'With comments, one is one line long and the next ten. Then "divide by 40" no longer works.',
          { word: ['Estimate', 'You begin with a guess, for example 80 pixels. As soon as a row appears, you measure it and store the real height.'] },
          { ordered: ['Keep a list of the start positions: each is the start of the previous one plus its height.', 'Search in it for `scrollTop`. Because it is sorted, a binary search finds it in about 14 steps.', 'If a row **above** the visible area is different from the guess, add the difference to `scrollTop`. Otherwise the content jumps.'] },
          'This is the point at which you take a library: **TanStack Virtual** or **react-window** have solved all of this.',
          { think: { q: 'How do you notice that a row has changed its height, for example because a picture has loaded?', a: 'With a `ResizeObserver`. It reports every change of size.' } }
        ]
      },
      {
        title: 'What it breaks',
        body: [
          'What does not exist in the page cannot be found. That has consequences:',
          { table: { title: 'The price', head: ['What breaks', 'What helps'], rows: [['Ctrl+F finds only visible rows', 'a search field of your own'], ['Printing shows only a few rows', 'a separate print view or an export'], ['Screen readers count wrongly', '`aria-rowcount` and `aria-rowindex`'], ['The focused row disappears when scrolling', 'always keep the row with the focus'], ['Going back lands at the top', 'store the position']] } },
          'Say this in the interview without being asked. It shows that you have really used such a list.',
          { think: { q: 'How could a user with a keyboard get lost?', a: 'They are on a button in row 20 and scroll on. Row 20 is removed, and with it the focus. The next Tab begins at the very top of the page.' } }
        ]
      },
      {
        title: 'Is there something simpler?',
        body: [
          { word: ['content-visibility', 'One line of CSS: the elements exist, but the browser calculates and draws only the visible ones.'] },
          { code: { label: 'only CSS', lang: 'css', src: ".row {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 40px;   /* guessed height */\n}" } },
          'The big advantage: Ctrl+F, printing and screen readers still work, because everything is there. But React must still create all the elements.',
          { table: { title: 'What do you take?', head: ['Number of rows', 'Good choice'], rows: [['up to about 200', 'simply render them'], ['a few hundred to 1,000', '`content-visibility`'], ['thousands, in one list', 'virtual list with a library'], ['thousands, but people are searching for something', 'search and pages']] } },
          { demo: 1 },
          { think: { q: 'Does a virtual list make the download smaller?', a: 'No. If all 10,000 entries are sent, they are still sent. For this you need to load in portions.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A real table?', body: [
        '`position: absolute` does not work well with `<tr>`. Instead, one uses an empty row above and one below, each with the height of the missing rows.'
      ] },
      { title: 'Loading in portions', body: [
        'If the last visible row comes near the end of the loaded data, load the next 100. TanStack Query has `useInfiniteQuery` for this. If you know the total number, show placeholders.'
      ] },
      { title: 'The limit of the height', body: [
        'Browsers have a maximum height for an element, a few million up to about 33 million pixels. With a million rows of 40 pixels you would exceed it. Libraries offer a way around this.'
      ] },
      { title: 'Horizontally too', body: [
        'With large tables, the columns can also be virtual. The calculation is the same, with `scrollLeft` and the width.'
      ] }
    ],
    walk: [
      'The complete list for rows of the same height:',
      { code: { label: 'VirtualList.jsx', lang: 'jsx', src: "const ROW = 40;\nconst SPARE = 5;\n\nfunction VirtualList({ items, height = 400, renderRow }) {\n  const [first, setFirst] = useState(0);\n  const fit = Math.ceil(height / ROW);\n  const from = Math.max(0, first - SPARE);\n  const to = Math.min(items.length, first + fit + 1 + SPARE);\n\n  return (\n    <div\n      role=\"list\"\n      tabIndex={0}\n      aria-label=\"Products\"\n      style={{ height, overflow: 'auto' }}\n      onScroll={e => setFirst(Math.floor(e.currentTarget.scrollTop / ROW))}\n    >\n      <div role=\"presentation\" style={{ height: items.length * ROW, position: 'relative' }}>\n        {items.slice(from, to).map((item, i) => (\n          <div\n            key={item.id}\n            role=\"listitem\"\n            aria-posinset={from + i + 1}\n            aria-setsize={items.length}\n            style={{ position: 'absolute', top: (from + i) * ROW, height: ROW, left: 0, right: 0 }}\n          >\n            {renderRow(item)}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}", notes: [
        '**`slice(from, to)`:** only these rows are created.',
        '**`from + i`** is the real number of the row in the whole list.',
        '**`aria-posinset` and `aria-setsize`:** "row 26 of 10,000" for screen readers. In a table they are called `aria-rowindex` and `aria-rowcount`.',
        '**`tabIndex={0}`:** so that one can scroll the box with the keyboard.'
      ] } },
      'And the same with TanStack Virtual, as you would do it in a project:',
      { code: { label: 'with a library', lang: 'js', src: "const boxRef = useRef(null);\nconst list = useVirtualizer({\n  count: items.length,\n  getScrollElement: () => boxRef.current,\n  estimateSize: () => 40,\n  overscan: 5\n});\n\nlist.getTotalSize();      // height of the spacer\nlist.getVirtualItems();   // the rows: { index, start, key }" } }
    ],
    mistakes: [
      { wrong: 'React is too slow for 10,000 rows.', right: 'The many elements are the problem. Create fewer.' },
      { wrong: 'Storing `scrollTop` in the state.', right: 'Then it renders at every pixel. Store the number of the first row.' },
      { wrong: 'The index as the `key`.', right: 'Use the id, otherwise state gets into the wrong row.' },
      { wrong: 'A lot of reserve is always better.', right: 'Then you draw too much again. Begin with 5.' },
      { wrong: 'It scrolls smoothly, so it is finished.', right: 'Test keyboard, search, printing and going back.' },
      { wrong: 'Only `position: sticky` on the headings of a virtual list.', right: 'The heading is removed once it is out of view. Calculate the active one, and always render it.' }
    ],
    say: [
      'First I ask whether somebody really needs 10,000 rows in one list. Often a search with pages is better, because every page has an address and Ctrl+F works.',
      'If yes, I create only the visible rows. An empty element has the height of all rows. From scrollTop divided by the row height I get the first row, plus a few as a reserve, and I put each one at its number times the height.',
      'I name the price: search, printing, screen readers and focus. For different heights I take TanStack Virtual, and for a few hundred rows one line with content-visibility is enough.'
    ],
    follow: [
      ['How do you jump to row 5,000?', '`box.scrollTop = 5000 * ROW`. With different heights: jump to the estimate, measure, and correct.'],
      ['Should the rows be wrapped in `memo`?', 'Yes, if they are expensive. When scrolling by one row, 20 of 21 rows stay the same.'],
      ['Is a scroll listener not slow?', 'React registers it in a way that does not hold up the scrolling. And we calculate only one division.'],
      ['How would you test it?', 'The calculation as a function with a few numbers. And in the browser: jump to the end, and count the elements.'],
      ['How do you build sticky group headings in a virtual list?', 'I calculate the last heading before the first visible row, always render it as well, and make only this one sticky. In TanStack Virtual this goes into `rangeExtractor`.']
    ],
    quiz: [
      ['`scrollTop` 800, row height 40: what is the first row?', '20.'],
      ['What is the empty high element for?', 'So that the scrollbar has the right size.'],
      ['What is the reserve for?', 'Against empty places when scrolling quickly.'],
      ['Why does Ctrl+F not find everything?', 'The other rows do not exist in the page.'],
      ['What do you do with different heights?', 'Estimate, measure, correct, or simply take a library.'],
      ['What is the advantage of `content-visibility`?', 'All elements exist, so search and printing work.'],
      ['Why does a sticky heading disappear in a virtual list?', 'Its row is removed from the page as soon as it is outside of the window.']
    ],
    takeaways: [
      'Create only what is visible.',
      'First row = `scrollTop` divided by the row height.',
      'A high empty element for the scrollbar.',
      'Name the price: search, print, focus, screen reader.',
      'First check whether pages or `content-visibility` are enough.'
    ],
    figures: [
      {
        id: 'window', viewBox: '0 0 360 230', title: 'Only the green rows exist',
        desc: 'A tall list. The visible window covers three rows, one reserve row above and below. All others are empty space.',
        caption: 'Dashed: only calculated, not created.',
        svg: `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => B(20, 8 + i * 27, 170, 24, i === 2 || i === 6 ? 'f-yellow' : i > 2 && i < 6 ? 'f-green' : 'f-grey d-dash', i === 2 || i === 6 ? 'reserve' : i > 2 && i < 6 ? 'row ' + (22 + i) : '')).join('')}<rect class="d-line" fill="none" x="10" y="86" width="190" height="84" rx="8"/>${A('M250 128 H206')}${T(300, 124, 'the box with', 'd-text d-mid')}${T(300, 142, 'the scrollbar', 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'scroll', viewBox: '0 0 360 160', title: 'Scrolling exchanges rows',
        desc: 'At 0: rows 0 to 15. At 400: rows 5 to 25. At 1000: rows 20 to 40.',
        svg: frames([
          ['scrollTop 0: first row 0. There is no reserve above. Rows 0 to 15 exist.', `${B(8, 14, 100, 48, 'f-blue', '0', 'scrollTop')}${A('M108 38 H128')}${B(132, 14, 98, 48, 'f-yellow', '0', 'first row')}${A('M230 38 H248')}${B(252, 14, 100, 48, 'f-green', '0 to 15', 'exist')}`],
          ['scrollTop 400: 400 / 40 = 10. Rows 5 to 25 exist.', `${B(8, 14, 100, 48, 'f-blue', '400', 'scrollTop')}${A('M108 38 H128')}${B(132, 14, 98, 48, 'f-yellow', '10', 'first row')}${A('M230 38 H248')}${B(252, 14, 100, 48, 'f-green', '5 to 25', 'exist')}${T(8, 108, 'Rows 0 to 4 were removed, 16 to 25 are new.', 'd-text')}`],
          ['scrollTop 410: still 10. Same number, so no new render.', `${B(8, 14, 100, 48, 'f-blue', '410', 'scrollTop')}${A('M108 38 H128')}${B(132, 14, 98, 48, 'f-grey', '10', 'the same')}${A('M230 38 H248')}${B(252, 14, 100, 48, 'f-green', '5 to 25', 'exist')}${T(8, 108, 'React has nothing to do.', 'd-text')}`],
          ['scrollTop 1000: first row 25. Rows 20 to 40 exist.', `${B(8, 14, 100, 48, 'f-blue', '1000', 'scrollTop')}${A('M108 38 H128')}${B(132, 14, 98, 48, 'f-yellow', '25', 'first row')}${A('M230 38 H248')}${B(252, 14, 100, 48, 'f-green', '20 to 40', 'exist')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'How many elements?',
        intro: 'Six elements per row. Compare the normal list with the virtual one.',
        markup: `<div class="demo-controls"><label>Rows <input type="range" class="vn-n" min="0" max="4" value="2"> <span class="vn-v"></span></label></div><div class="demo-stage"><p>Normal list: <b class="vn-a"></b> elements</p><p>Virtual list: <b class="vn-b"></b> elements</p></div><p class="demo-readout vn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = [10, 100, 1000, 10000, 100000];
          function draw() { const n = N[+$('.vn-n').value], v = Math.min(n, 16); $('.vn-v').textContent = n.toLocaleString('en'); G.put($('.vn-a'), (n * 6).toLocaleString('en')); G.put($('.vn-b'), (v * 6).toLocaleString('en')); G.put($('.vn-r'), n <= 100 ? 'Here a virtual list is not worth it.' : n === 1000 ? 'The borderline. Try content-visibility first.' : 'The virtual list stays the same size, however long it gets.'); }
          $('.vn-n').addEventListener('input', draw); draw();
        },
        read: 'The number of the virtual list depends only on the height of the box.'
      },
      {
        title: 'A real small virtual list',
        intro: '10,000 rows. Scroll and watch how many exist.',
        markup: `<div class="vl-b demo-stage" tabindex="0" role="group" aria-label="Virtual list"><div class="vl-s"></div></div><p class="demo-readout vl-r" aria-live="polite"></p>`,
        css: `[data-demo] .vl-b { height: 160px; overflow: auto; padding: 0; } [data-demo] .vl-s { position: relative; height: 280000px; } [data-demo] .vl-s div { position: absolute; left: 12px; right: 12px; height: 28px; line-height: 28px; border-bottom: 1px solid var(--line); }`,
        js(root, G) {
          const box = root.querySelector('.vl-b'), sp = root.querySelector('.vl-s'); let old = -1;
          function draw() { const first = Math.floor(box.scrollTop / 28); if (first === old) return; old = first; const from = Math.max(0, first - 3), to = Math.min(10000, first + 10); sp.replaceChildren(...Array.from({ length: to - from }, (_, i) => { const d = document.createElement('div'); d.style.top = (from + i) * 28 + 'px'; d.textContent = 'Product ' + (from + i + 1).toLocaleString('en'); return d; })); G.put(root.querySelector('.vl-r'), 'Only ' + (to - from) + ' of 10,000 rows exist: ' + (from + 1).toLocaleString('en') + ' to ' + to.toLocaleString('en') + '.'); }
          box.addEventListener('scroll', draw); draw();
        },
        read: 'Drag the scrollbar to the end. It has the right size, although hardly anything is there.'
      }
    ],
    prereqs: [['virtual-dom-reconciliation-keys', 'why each row needs a `key`'], ['usestate-vs-useref', 'state and rendering'], ['performance-basics', 'why many elements are slow']],
    related: ['catalog-5000-dom-gpu-heap', 'virtual-dom-reconciliation-keys', 'inp-5000-filter-optimization', 'memo-usememo-usecallback', 'react-profiler-slow-device-list', 'virtualized-list-dynamic-heights'],
    staff: [
      'Write the fixed-height version by hand, and take a library as soon as rows are measured.',
      'Test the number of rows, the focus, the Tab key and `aria-rowindex` in a real browser.',
      'Know the limit: in Chrome an element ends at about 33.5 million pixels.',
      'See a virtual list as a loan: speed now, care for focus, search and printing for years.'
    ],
    sources: [
      ['TanStack Virtual: Virtualizer', 'https://tanstack.com/virtual/latest/docs/api/virtualizer'],
      ['MDN: aria-rowcount', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowcount'],
      ['MDN: aria-rowindex', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowindex'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility'],
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['React Docs: incompatible-library', 'https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library']
    ],
    portal: {
      good: ['Keep an element with the full height, calculate the first row from `scrollTop`, and render only the visible rows plus a small reserve, with stable keys.', 'Name the price: find in page, printing, focus and row numbers. Use `aria-rowcount`, `aria-rowindex` and a kept focused row, or choose pages or `content-visibility`.'],
      code: { lang: 'jsx', tags: ['react', 'performance', 'virtualisation'], src: "const from = Math.max(0, first - SPARE);\nconst to = Math.min(items.length, first + FIT + 1 + SPARE);\n\n<div className=\"box\" onScroll={e => setFirst(Math.floor(e.currentTarget.scrollTop / ROW))}>\n  <div style={{ height: items.length * ROW, position: 'relative' }}>\n    {items.slice(from, to).map((item, i) => <Row key={item.id} item={item} index={from + i} />)}\n  </div>\n</div>" }
    }
  });
})();
