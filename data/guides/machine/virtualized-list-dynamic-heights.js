(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('virtualized-list-dynamic-heights', {
    schema: 3,
    id: 'virtualized-list-dynamic-heights',
    track: 'machine',
    order: 26,
    level: 'Hard',
    title: 'Virtualized List with Dynamic Row Heights',
    concepts: ['react', 'virtualization', 'performance', 'ResizeObserver', 'algorithms', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '75 min', needs: ['Only visible rows are in the page', 'Rows may have any height', 'No jumping when heights are measured', 'Scroll to a row, and keyboard support'], hints: ['Start with a guessed height for every row, and store the measured height as soon as a row is rendered.', 'Calculate where each row starts with a running sum, and find the first visible row with a binary search.', 'Remember which row is at the top and how far into it, not `scrollTop`. Calculate `scrollTop` from that after every change.'] },
    goal: 'After this guide you can show a list with ten thousand rows of different heights without drawing them all and without anything jumping.',
    ask: ['How many rows are there, and is a virtual list really necessary?', 'Are the heights known, or do they come from the content?', 'Does something get added at the top?', 'Must one be able to jump to a certain row?'],
    plain: 'Ten thousand messages in one list. If you draw them all, the page freezes. So you only draw those in the window. With rows of equal height that is easy: row 7,000 begins at 7,000 times 40. But messages have one line or twenty. Where does row 7,000 begin, if nobody has ever drawn the ones before it?',
    start: {
      know: 'You know the simple virtual list: a high empty box, and only the visible rows in it. New here compared with the 10,000 rows guide: rows with different heights that are measured while scrolling.',
      need: 'You do not know the heights, so you **guess** them first and **measure** each row as soon as it is drawn. With this, guessed values become real ones by and by. The difficulty is that nothing may jump meanwhile. For this you do not remember pixels, but an **entry**: "message 812, and 20 pixels into it".'
    },
    words: [
      ['Virtual list', 'Draws only the rows near the window.'], ['Spacer', 'An empty box as high as the whole list, so that the scroll bar is right.'], ['Estimate', 'A guessed height until it is measured.'], ['ResizeObserver', 'Reports the real size of an element, and each change.'], ['Row starts', 'A list: at which pixel each row begins.'], ['Binary search', 'Halve again and again. 14 looks for 10,000 rows.'], ['Overscan', 'A few rows more above and below.'], ['Place', 'An entry and a distance in it, instead of `scrollTop`.'], ['Scroll anchoring', 'The browser itself tries to prevent jumping.'], ['aria-setsize', 'Tells the real number of entries.']
    ],
    big: [
      { figure: 'window' },
      { ordered: ['Calculate where each row begins.', 'Find the first visible one by halving.', 'Draw, measure, store.', 'Keep the place, not the pixels.', 'Keyboard and screen reader.', 'Is it necessary at all?'] }
    ],
    lesson: [
      {
        title: 'Where does each row begin?',
        body: [
          { word: ['Virtual list', 'Instead of 10,000 rows only about 20 are in the page: those in the window and a few around it.'] },
          { word: ['Spacer', 'So that the scroll bar is right, they lie in an empty box as high as all together. Each row is moved to its place in it.'] },
          { word: ['Estimate', 'For the height one needs numbers. Take the measured one if there is one, otherwise a guess, for example 60.'] },
          { word: ['Row starts', 'From this calculate where each row begins: each one begins where the one before it ends.'] },
          { play: { id: 'starts', title: 'Try it: calculate the starts', js: "const measured = new Map([['m1', 40], ['m3', 200]]);      // already drawn once\nconst ESTIMATE = 60;\n\nfunction rowStarts(ids) {\n  const starts = [0];\n  for (const id of ids) starts.push(starts.at(-1) + (measured.get(id) ?? ESTIMATE));\n  return starts;                                         // the last one is the total height\n}\nconst ids = ['m1', 'm2', 'm3', 'm4', 'm5'];\nconsole.log(rowStarts(ids));\n\nconst many = Array.from({ length: 10000 }, (_, i) => 'x' + i);\nconst t = performance.now(); rowStarts(many);\nconsole.log('10,000 rows in under 20 ms:', performance.now() - t < 20);", task: 'Row m2 is now measured: 90 instead of 60. Which starts change?' } },
          'The loop is so quick that you can simply calculate everything anew after each measurement. A clever tree is not needed.',
          { think: { q: 'Why store the heights under the **id** and not under the position?', a: 'If a message is added at the top, all positions shift. The ids stay the same.' } }
        ]
      },
      {
        title: 'Find the first visible one',
        body: [
          'Somebody has scrolled 41,300 pixels. Which row is there? Going through from the beginning would be up to 10,000 comparisons for each scroll event.',
          { word: ['Binary search', 'The starts are sorted. So look in the middle: too far? Then only the lower half remains. After 14 halvings one is left.'] },
          { play: { id: 'search', title: 'Try it: count the looks', js: "function rowAt(starts, y) {\n  let low = 0, high = starts.length - 2, looks = 0;\n  while (low < high) {\n    looks++;\n    const middle = Math.ceil((low + high) / 2);\n    if (starts[middle] <= y) low = middle; else high = middle - 1;\n  }\n  return { row: low, looks };\n}\nconsole.log(rowAt([0, 40, 100, 300, 360, 420], 250));\n\nconst starts = Array.from({ length: 10001 }, (_, i) => i * 60);\nconsole.log(rowAt(starts, 41300));", task: 'What does it give for y = 100 exactly? And why `Math.ceil` and not `Math.floor`? Try it.' } },
          { word: ['Overscan', 'Then go on until the window is full, and take a few rows more above and below. Otherwise one sees white when scrolling quickly.'] },
          { think: { q: 'How many looks are necessary with a million rows?', a: 'About 20. With each doubling only one more is added.' } }
        ]
      },
      {
        title: 'Draw, measure, store',
        body: [
          { word: ['ResizeObserver', 'Reports how high a drawn row really is, also later when a picture loads or the window becomes narrower.'] },
          { lines: { title: 'The circle', lang: 'text', rows: [
            ['1. calculate the starts', 'with measured and guessed heights'],
            ['2. draw the visible rows', 'each at its start'],
            ['3. the observer reports heights', 'store under the id'],
            ['4. has something changed?', 'then again from 1']
          ] } },
          { stepper: 'measure' },
          'After one or two rounds it is quiet, because the visible rows are all measured.',
          { think: { q: 'Would it not be simpler to measure all rows once at the beginning, invisibly?', a: 'Then you would have drawn all ten thousand. Exactly this is what you wanted to avoid.' } }
        ]
      },
      {
        title: 'Follow the numbers once',
        body: [
          'Take the first screen of a list: window 200 pixels high, 1,000 rows, guess 50 each. What happens in the first moments?',
          { table: { title: 'The first rounds', head: ['Round', 'Known heights', 'Rows drawn', 'Total height'], rows: [
            ['1', 'none, all guessed 50', '0 to 3', '50,000'],
            ['after measuring', 'rows 0 to 3: 80, 30, 120, 60', '0 to 2 (230 is enough)', '50,090'],
            ['2', 'nothing new', 'the same', '50,090. **Quiet.**']
          ] } },
          'You see why it comes to rest: each round can only measure rows that were not known before. If nothing new comes, nothing changes.',
          'And how good must the guess be? If it is far too small, the scroll bar shrinks while scrolling. If it is right on average, one hardly notices anything.',
          { play: { id: 'guess', title: 'Try it: a better guess', task: 'Let the list learn: use the average of all measured rows as the guess for the others.', js: "const real = Array.from({ length: 1000 }, (_, i) => 40 + (i * 37) % 80);   // the true heights\nconst truth = real.reduce((a, b) => a + b);\nfor (const guess of [20, 50, 80, 200]) {\n  const seen = 100;                                                         // rows measured so far\n  const total = real.slice(0, seen).reduce((a, b) => a + b) + (1000 - seen) * guess;\n  console.log('guess', String(guess).padStart(3), '-> total', total, 'off by', Math.round((total / truth - 1) * 100) + ' %');\n}" } },
          { think: { q: 'Is it bad if the total height is wrong at first?', a: 'Not for reading, because the visible rows are always right. Only the scroll bar changes its size a little. If somebody pulls it to 70 %, they land near row 700, not exactly on it.' } }
        ]
      },
      {
        title: 'The place, not the pixels',
        body: [
          'Now the real problem. Somebody is reading message 812. Above it, a row is measured: 200 instead of the guessed 60. All starts below move by 140. If `scrollTop` stays the same, the text jumps down by 140 pixels in the middle of reading.',
          { word: ['Place', 'So do not remember `scrollTop`, but **what** is at the top edge: an entry, and how far into it. The pixels are calculated from this:'] },
          { play: { id: 'place', title: 'Try it: nothing jumps', js: "const heights = { a: 60, b: 60, c: 60, d: 60 };\nconst order = ['a', 'b', 'c', 'd'];\nconst start = id => order.slice(0, order.indexOf(id)).reduce((s, x) => s + heights[x], 0);\nconst seenAt = (id, scrollTop) => start(id) - scrollTop;           // distance from the top edge\n\nconst place = { id: 'c', offset: 20 };                              // 20 px into message c\nlet scrollTop = start(place.id) + place.offset;\nconsole.log('before:          c at', seenAt('c', scrollTop));\n\nheights.a = 200;                                                    // measured: higher than guessed\nconsole.log('pixels kept:     c at', seenAt('c', scrollTop), '<- jumps');\nscrollTop = start(place.id) + place.offset;\nconsole.log('place kept:      c at', seenAt('c', scrollTop));", task: 'Add a new message at the top (`order.unshift`, with a height). Which of the two ways survives this as well?' } },
          'With this, several things are solved at once: measuring above, new entries at the top, a narrower window. And **jumping to a row** is simply: set the place.',
          { word: ['Scroll anchoring', 'Browsers try something similar themselves. Two correctors disturb each other, so switch theirs off: `overflow-anchor: none`.'] },
          { demo: 0 },
          { think: { q: 'When must the correction of `scrollTop` happen so that nobody sees the jump?', a: 'Before the browser paints: in `useLayoutEffect`. In `useEffect` it would flicker for one picture.' } }
        ]
      },
      {
        title: 'Sideways, and in two directions',
        body: [
          'A row of cards, a calendar with many days, or a table with 200 columns: there you scroll sideways. Is this a new component? No. Exchange the words, and the calculation stays the same:',
          { table: { title: 'Down or sideways', head: ['Down', 'Sideways'], rows: [
            ['`scrollTop`', '`scrollLeft`'],
            ['height of a row', 'width of a column'],
            ['`clientHeight`', '`clientWidth`'],
            ['`translateY`', '`translateX`']
          ] } },
          'So write the core without the words "height" and "top". It gets **sizes** and an **offset**. Then it can be used for both.',
          'In a page from right to left, `scrollLeft` is 0 at the beginning and then **negative**. Take `Math.abs(scrollLeft)`, and set `inset-inline-start` instead of `translateX`.',
          'And a **grid**, for example a large table? Use the core twice, once for the rows and once for the columns. Drawn is only where both overlap:',
          { play: { id: 'grid', title: 'Try it: how many cells are drawn?', task: 'Add an overscan of 2 on each side. How many cells are there then?', js: "function range(sizes, offset, view) {                       // knows nothing about rows or columns\n  let start = 0, sum = 0;\n  while (start < sizes.length && sum + sizes[start] <= offset) sum += sizes[start++];\n  let end = start, seen = sum;\n  while (end < sizes.length && seen < offset + view) seen += sizes[end++];\n  return { start, end };                                    // from start up to, but not including, end\n}\nconst rows = Array(10_000).fill(40);                        // 40 pixels high\nconst cols = Array.from({ length: 200 }, (_, i) => (i % 3 === 0 ? 180 : 100));\n\nconst r = range(rows, 41_300, 600);\nconst c = range(cols, 2_500, 1_000);\nconsole.log('rows   ', r.start, 'to', r.end - 1);\nconsole.log('columns', c.start, 'to', c.end - 1);\nconsole.log('drawn', (r.end - r.start) * (c.end - c.start), 'cells of', (rows.length * cols.length).toLocaleString('en'));" } },
          { table: { title: 'What is different in a grid?', head: ['Question', 'Answer'], rows: [
            ['who sets the height of a row?', 'the highest cell, but you only know the visible ones. Better take **fixed** heights in a grid.'],
            ['where do the headings stay?', 'the first row and column are always drawn, with `position: sticky`'],
            ['what does a screen reader learn?', '`role="grid"` with `aria-rowcount`, `aria-colcount`, and the real position in `aria-rowindex` and `aria-colindex`'],
            ['overscan?', 'small. Two more on each side already means many more cells.']
          ] } },
          'A **gallery with pictures** of the same width is simpler. Several pictures form one row. If five fit side by side, 10,000 pictures become 2,000 rows, and you use the normal list for the rows.',
          'If the window becomes narrower, only four fit. Then picture 812 stands in another row. If you have remembered the **place** ("picture 812 at the top") and not the pixels, you calculate the new row and are at the right picture again.',
          { think: { q: 'Why are cells with a free height so difficult in a grid?', a: 'A column that is not drawn could hold the highest cell of the row. When you scroll sideways, the row would suddenly grow, and everything below would jump.' } }
        ]
      },
      {
        title: 'Keyboard and screen reader',
        body: [
          'Rows that are not there cannot have the focus, and a screen reader does not know about them. So three things:',
          { ordered: ['**The row with the focus stays** in the page, even if it is scrolled far away. Otherwise the focus is gone and the next key goes nowhere.', '**Tell the real numbers.** The browser only counts 20.', '**Let the box itself be focusable** (`tabIndex={0}`) so that one can scroll with the arrow keys.'] },
          { word: ['aria-setsize', 'With `aria-posinset` it says: "entry 812 of 10,000".'] },
          { think: { q: 'What else no longer works, and you can hardly do anything about it?', a: 'The search in the page (Ctrl+F) and printing. They only find what is drawn. So offer a search of your own.' } }
        ]
      },
      {
        title: 'Is it necessary?',
        body: [
          'A virtual list costs a lot: code, search, printing, care. So first try the simpler ways:',
          { table: { title: 'From simple to complicated', head: ['Rows', 'Way'], rows: [
            ['up to a few hundred', 'draw them all'],
            ['some thousand', '`content-visibility: auto` on each row'],
            ['a very long list to look through', 'pages or a search'],
            ['tens of thousands, really scrolled', 'virtual list, from a library']
          ] } },
          { demo: 1 },
          'For real work take TanStack Virtual or react-virtuoso. Build it yourself in the interview, and to understand what the library does.',
          { think: { q: 'What does `content-visibility: auto` not save?', a: 'The elements themselves: React still creates all of them, and they need memory. It only saves layout and paint.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A chat that grows at the bottom', body: [
        'The place gets a second form: "at the very bottom". If somebody is there, new messages pull the list along. If somebody has scrolled up, the place is an entry as usual, and a button says "3 new".'
      ] },
      { title: 'Pictures in the rows', body: [
        'Give them width and height, or `aspect-ratio`. Otherwise each row is measured twice: without and with the picture.'
      ] },
      { title: 'When is a tree worth it?', body: [
        'From about a hundred thousand rows on, when heights change constantly. There is a structure (Fenwick tree) that updates sums in few steps. Measure first whether you need it.'
      ] },
      { title: 'A very large total height', body: [
        'Browsers have a limit: at about 17 to 33 million pixels it ends. Beyond this one has to scale the scroll bar. Ask rather whether anyone really scrolls through half a million rows.'
      ] }
    ],
    walk: [
      'The calculation in a hook-free core, then the component:',
      { code: { label: 'VirtualList.jsx', lang: 'jsx', src: "import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';\n\nexport function rowStarts(ids, heights, estimate) {\n  const starts = [0];\n  for (const id of ids) starts.push(starts.at(-1) + (heights.get(id) ?? estimate));\n  return starts;\n}\nexport function rowAt(starts, y) {\n  let low = 0, high = Math.max(0, starts.length - 2);\n  while (low < high) {\n    const middle = Math.ceil((low + high) / 2);\n    if (starts[middle] <= y) low = middle; else high = middle - 1;\n  }\n  return low;\n}\n\nexport function VirtualList({ items, renderItem, height, estimate = 60, overscan = 3 }) {\n  const box = useRef(null);\n  const observer = useRef(null);\n  const [heights, setHeights] = useState(() => new Map());\n  const [place, setPlace] = useState({ id: items[0]?.id, offset: 0 });\n  const [focused, setFocused] = useState(null);\n\n  const ids = useMemo(() => items.map(i => i.id), [items]);\n  const starts = useMemo(() => rowStarts(ids, heights, estimate), [ids, heights, estimate]);\n  const scrollTop = starts[Math.max(0, ids.indexOf(place.id))] + place.offset;\n\n  useLayoutEffect(() => {                                       // before painting: pixels from the place\n    if (Math.abs(box.current.scrollTop - scrollTop) > 1) box.current.scrollTop = scrollTop;\n  }, [scrollTop]);\n\n  useEffect(() => {\n    observer.current = new ResizeObserver(entries => {\n      setHeights(old => {\n        const next = new Map(old);\n        for (const e of entries) if (e.target.isConnected) next.set(e.target.dataset.id, e.target.offsetHeight);\n        return [...next].every(([id, h]) => old.get(id) === h) ? old : next;       // nothing new: no drawing\n      });\n    });\n    for (const row of box.current.querySelectorAll('[data-id]')) observer.current.observe(row);\n    return () => observer.current.disconnect();\n  }, []);\n\n  function measure(element) {\n    if (!element) return;\n    observer.current?.observe(element);\n    return () => observer.current?.unobserve(element);\n  }\n  function onScroll(event) {\n    const y = event.currentTarget.scrollTop, row = rowAt(starts, y);\n    setPlace({ id: ids[row], offset: y - starts[row] });\n  }\n\n  const first = Math.max(0, rowAt(starts, scrollTop) - overscan);\n  const last = Math.min(ids.length - 1, rowAt(starts, scrollTop + height) + overscan);\n  const visible = new Set(Array.from({ length: last - first + 1 }, (_, i) => first + i));\n  if (focused !== null && ids.includes(focused)) visible.add(ids.indexOf(focused));     // never remove this one\n\n  return (\n    <div ref={box} onScroll={onScroll} tabIndex={0} role=\"region\" aria-label=\"Messages\"\n      style={{ height, overflow: 'auto', overflowAnchor: 'none' }}>\n      <ul style={{ position: 'relative', height: starts.at(-1), margin: 0, padding: 0 }}>\n        {[...visible].sort((a, b) => a - b).map(i => (\n          <li key={ids[i]} data-id={ids[i]} ref={measure} aria-posinset={i + 1} aria-setsize={ids.length}\n            onFocus={() => setFocused(ids[i])} onBlur={() => setFocused(null)}\n            style={{ position: 'absolute', insetInline: 0, transform: `translateY(${starts[i]}px)` }}>\n            {renderItem(items[i])}\n          </li>\n        ))}\n      </ul>\n    </div>\n  );\n}" } },
      { lines: { title: 'The four important lines', lang: 'jsx', rows: [
        ['const scrollTop = starts[…] + place.offset', 'The pixels follow from the place, never the other way round.'],
        ['useLayoutEffect(…)', 'Corrects before anything is painted.'],
        ['? old : next', 'If nothing has changed, the same Map: React does not draw again.'],
        ['visible.add(…focused)', 'The row with the focus stays.']
      ] } },
      'The ids must be texts here, because `dataset.id` always gives a text.'
    ],
    mistakes: [
      { wrong: 'Remember `scrollTop` and repair it.', right: 'Remember an entry and a distance.' },
      { wrong: 'Store heights by position.', right: 'By id. Otherwise they belong to the wrong ones after adding.' },
      { wrong: 'Measure all rows in advance.', right: 'Then all have been drawn. Guess, and measure what is visible.' },
      { wrong: 'Leave the anchor of the browser switched on.', right: '`overflow-anchor: none`, otherwise two correct at the same time.' },
      { wrong: 'A virtual list for 300 rows.', right: 'Draw them all, or `content-visibility`.' }
    ],
    say: [
      'I draw only the rows near the window. A box has the height of all together, and each row is moved to its place. I begin with guessed heights and measure each drawn row with a ResizeObserver, stored by id.',
      'From the heights I calculate where each row begins, a simple loop. The first visible one I find with binary search.',
      'The most important decision is scroll anchoring: I do not store `scrollTop` but an item and an offset. After each change I calculate the pixels from it, before painting. So nothing jumps.',
      'The row with the focus stays in the page, and `aria-setsize` tells the real number. But first I ask whether `content-visibility` is enough.'
    ],
    follow: [
      ['How do you jump to message 7,000?', 'I set the place to its id with offset 0. The list draws there, measures, and since the place stays, it remains exactly there, although the heights above were only guessed.'],
      ['How do you test it?', '`rowStarts` and `rowAt` are pure functions. The jumping I test in a real browser: remember the position of a row, add something at the top, compare.'],
      ['Why not `position: sticky` or padding instead of `transform`?', 'Two empty boxes above and below also work. With `transform` rows can stand anywhere, for example the one with the focus far away.'],
      ['What if the content of a row unfolds?', 'The observer reports the new height, the rows below move, and what is above stays. No code of its own is necessary.'],
      ['Does the same list work sideways, or as a grid?', 'The core only knows sizes and an offset, so yes. For a grid I use it twice, for rows and columns, and draw where both overlap. There I prefer fixed heights.']
    ],
    quiz: [
      ['Where do the heights come from?', 'First guessed, then measured with a ResizeObserver.'],
      ['How do you find the first visible row?', 'With binary search in the row starts.'],
      ['What do you remember instead of `scrollTop`?', 'An entry and the distance into it.'],
      ['Under what do you store the heights?', 'Under the id.'],
      ['Which row must never disappear?', 'The one with the focus.'],
      ['What do you try first with a few thousand rows?', '`content-visibility: auto`.'],
      ['10,000 rows and 200 columns: why does one draw only some dozens of cells?', 'About 15 rows and about 9 columns are in view. Only these are in the page.']
    ],
    takeaways: [
      'Guess, draw, measure.',
      'Starts by loop, search by halving.',
      'The place is the truth, pixels are calculated.',
      'Correct before painting.',
      'First ask whether it is necessary.'
    ],
    figures: [
      {
        id: 'window', viewBox: '0 0 360 200', title: 'Only what is near the window',
        desc: 'Total box with rows of different heights; window over the middle; drawn rows blue; others guessed grey dashed.',
        caption: 'Yellow is the window. Blue is drawn and measured. Grey exists only as a guessed number.',
        svg: `<rect class="f-yellow" x="8" y="66" width="174" height="78" rx="6"/>${[[8, 20, 0], [32, 20, 0], [56, 34, 1], [94, 14, 1], [112, 40, 1], [156, 20, 0], [180, 16, 0]].map(([y, h, d]) => `<rect class="${d ? 'f-blue' : 'f-grey d-dash'}" x="20" y="${y}" width="150" height="${h}" rx="4"/>`).join('')}${T(200, 24, 'guessed: 60 px', 'd-dim d-small')}${T(200, 80, 'window', 'd-bold')}${T(200, 100, 'drawn and measured', 'd-dim d-small')}${T(200, 172, 'guessed: 60 px', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'measure', viewBox: '0 0 360 170', title: 'From guess to number',
        desc: 'Three rows guessed 60. First measured 40, then second 120. Starts change.',
        svg: frames([[[60, 60, 60], [0, 0, 0], 'All guessed: 60 each. The rows begin at 0, 60 and 120.'], [[40, 60, 60], [1, 0, 0], 'The first is measured: 40. The others move up by 20.'], [[40, 120, 60], [1, 1, 0], 'The second is measured: 120. The third now begins at 160.']].map(([h, m, t]) => { let y = 0; return [t, h.map((v, i) => { const s = y; y += v; return `<rect class="${m[i] ? 'f-blue' : 'f-grey d-dash'}" x="90" y="${8 + s * .66}" width="160" height="${v * .66 - 3}" rx="4"/>` + T(170, 8 + s * .66 + v * .33 + 4, v + ' px', 'd-text d-mid') + T(50, 8 + s * .66 + 14, 'at ' + s, 'd-dim d-small d-mid'); }).join('')]; }))
      }
    ],
    demos: [
      {
        title: 'Does the text jump?',
        intro: 'You are reading the marked message. Above it a height is measured.',
        markup: `<div class="demo-controls"><label>Remembered is <select class="pj-m"><option value="0">scrollTop</option><option value="1">the place (entry and distance)</option></select></label><button type="button" class="pj-g">Measure a row above</button><button type="button" class="pj-r">Begin again</button></div><div class="demo-stage"><div class="pj-b" tabindex="0" role="region" aria-label="Messages"></div></div><p class="demo-readout pj-t" aria-live="polite"></p>`,
        css: `.pj-b{height:150px;overflow:auto;border:1px solid var(--line);overflow-anchor:none}.pj-b div{border-bottom:1px solid var(--line);padding:4px 10px;box-sizing:border-box}.pj-b .now{background:var(--accent);color:var(--card)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.pj-b'); let h;
          function draw() { box.replaceChildren(...h.map((v, i) => { const d = document.createElement('div'); d.style.height = v + 'px'; d.textContent = 'Message ' + (i + 1) + (i === 6 ? ' (you are reading this)' : ''); if (i === 6) d.className = 'now'; return d; })); }
          const top = () => h.slice(0, 6).reduce((a, b) => a + b, 0);
          function reset() { h = Array(14).fill(40); draw(); box.scrollTop = top() - 40; G.put($('.pj-t'), 'The marked message is in the window.'); }
          $('.pj-g').addEventListener('click', () => { const old = box.scrollTop, before = top() - old; h[Math.floor(Math.random() * 4)] += 50; draw(); box.scrollTop = $('.pj-m').value === '1' ? top() - before : old; G.put($('.pj-t'), $('.pj-m').value === '1' ? 'A row above has grown by 50 px. You notice nothing.' : 'A row above has grown by 50 px, and your text has jumped down by 50.'); });
          $('.pj-r').addEventListener('click', reset); $('.pj-m').addEventListener('change', reset); reset();
        },
        read: 'Press several times with the first setting, until the marked message is gone.'
      },
      {
        title: 'What is drawn?',
        intro: 'Ten thousand rows, a window of 600 pixels.',
        markup: `<div class="demo-controls"><label>Average height of a row <input type="range" class="wd-h" min="20" max="200" step="10" value="60"></label><label>Overscan (rows more on each side) <input type="range" class="wd-o" min="0" max="30" value="3"></label></div><div class="demo-stage"><b class="wd-n"></b></div><p class="demo-readout wd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = +$('.wd-h').value, o = +$('.wd-o').value, v = Math.ceil(600 / h) + 1, n = v + 2 * o; G.put($('.wd-n'), n + ' of 10,000 rows'); G.put($('.wd-r'), v + ' visible, ' + 2 * o + ' in reserve. ' + (o === 0 ? 'When scrolling quickly one sees white.' : o > 15 ? 'More reserve than window: work for nothing.' : 'A good measure.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'The number does not depend on how long the list is. That is the whole trick.'
      }
    ],
    prereqs: [['virtualisation', 'the idea, with rows of the same height'], ['infinite-scroll-feed', 'loading more at the end'], ['reflow-repaint-composite', 'layout and paint']],
    related: ['virtualisation', 'infinite-scroll-feed', 'gpu-layers-will-change-containment', 'data-table', 'chat-ui-autoscroll-optimistic'],
    staff: [
      'Estimate from the content, or let the server deliver it.',
      'Test with the real content of a row, on the slowest device.',
      'With a library, check: unmeasured target, new at the top, focus.',
      'On a phone, do not set `scrollTop` in the middle of a swing.'
    ],
    sources: [
      ['MDN: ResizeObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver'],
      ['W3C: Resize Observer', 'https://drafts.csswg.org/resize-observer/'],
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['React: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['MDN: aria-setsize', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-setsize'],
      ['TanStack Virtual', 'https://tanstack.com/virtual/latest'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility']
    ],
    portal: {
      good: ['Remember a place (id of an entry and the distance into it) and not `scrollTop`. Heights: guess, then measure with a `ResizeObserver`, stored by id. Row starts are a running sum, the first visible row comes from binary search (14 looks for 10,000 rows).', 'After each change calculate `scrollTop` from the place in a layout effect. So measuring above, adding at the top and jumping to a row are solved together. Keep the row with the focus, set `overflow-anchor: none`, and try `content-visibility: auto` first.'],
      code: { lang: 'js', tags: ['react', 'virtualization', 'ResizeObserver', 'machine coding'], src: "// place = { id, offset } is the truth, pixels are calculated from it\nconst scrollTop = starts[ids.indexOf(place.id)] + place.offset;\n\nfunction rowAt(starts, y) {\n  let low = 0, high = starts.length - 2;\n  while (low < high) {\n    const middle = Math.ceil((low + high) / 2);\n    if (starts[middle] <= y) low = middle; else high = middle - 1;\n  }\n  return low;\n}\n// on scroll: const row = rowAt(starts, y); place = { id: ids[row], offset: y - starts[row] }" }
    }
  });
})();
