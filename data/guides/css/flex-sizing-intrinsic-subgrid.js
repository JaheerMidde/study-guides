(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('flex-sizing-intrinsic-subgrid', {
    schema: 3,
    id: 'flex-sizing-intrinsic-subgrid',
    track: 'css',
    order: 13,
    level: 'Hard',
    title: 'How Flexbox resolves sizes, intrinsic sizing, and subgrid',
    concepts: ['css', 'flexbox', 'flex-basis', 'intrinsic sizing', 'subgrid', 'layout algorithms'],
    verified: '2026-12-29',
    goal: 'After this guide you can calculate by hand how wide a flex item becomes, say why one refuses to shrink, and line up the insides of cards with subgrid.',
    ask: ['Should all be **equally** wide, or as wide as their content?', 'What may shrink, and what never?', 'Should things in different boxes stand in one line?'],
    plain: 'Three columns with `flex: 1`, and still one is wider than the others. An icon is squashed although it has `width: 24px`. And in a row of cards the buttons stand at different heights. Flexbox seems to do what it likes. In truth it calculates, always in the same steps.',
    start: {
      know: 'You know `display: flex` and that `flex: 1` makes things grow.',
      need: 'Flexbox asks each item: **How large would you like to be?** Then it compares the sum with the space. If there is something left, it hands it out. If something is missing, it takes it away. At the end it respects the limits. These are four steps, and you can do them with pencil and paper.'
    },
    words: [
      ['flex-basis', 'The starting size of an item.'], ['Free space', 'Width of the row minus all starting sizes and gaps.'], ['flex-grow', 'Share of the space that is left.'], ['flex-shrink', 'How much an item gives if space is missing.'], ['Intrinsic size', 'A size that comes from the content.'], ['min-content', 'As narrow as possible: the longest word.'], ['max-content', 'As wide as everything in one line.'], ['fit-content', 'Like the content, but at most the space there is.'], ['min-width: auto', 'The hidden limit: not narrower than the longest word.'], ['Subgrid', 'An inner grid uses the lines of the outer one.']
    ],
    big: [
      { figure: 'steps' },
      { ordered: ['The starting size.', 'Hand out what is left.', 'Take away what is missing.', 'The limits.', 'Sizes from the content.', 'Subgrid: line up the insides.'] }
    ],
    lesson: [
      {
        title: 'The starting size',
        body: [
          { word: ['flex-basis', 'With this size each item begins. If `auto` stands there, `width` applies, and if that is missing, the content.'] },
          { word: ['Free space', 'Now the browser subtracts: width of the row, minus all starting sizes, minus the gaps. If the result is positive, something is left. If it is negative, something is missing.'] },
          'The three short forms differ exactly in the starting size:',
          { table: { title: 'flex: grow shrink basis', head: ['Short', 'Long', 'Meaning'], rows: [
            ['`flex: 1`', '`1 1 0%`', 'begin at **zero**, share everything'],
            ['`flex: auto`', '`1 1 auto`', 'begin at the content, share the rest'],
            ['`flex: none`', '`0 0 auto`', 'as large as the content, never change']
          ] } },
          { think: { q: 'An item has `width: 300px` and `flex: 1`. Does it begin with 300?', a: 'No. `flex: 1` sets the basis to 0%. The `width` is then ignored. If you want 300 as a beginning, write `flex: 1 1 300px`.' } }
        ]
      },
      {
        title: 'Hand out what is left',
        body: [
          { word: ['flex-grow', 'Says how many **shares** of the free space an item gets. Not how large it becomes!'] },
          { play: { id: 'grow', title: 'Try it: calculate it', js: "function grow(row, items) {\n  const free = row - items.reduce((s, i) => s + i.basis, 0);\n  const shares = items.reduce((s, i) => s + i.grow, 0);\n  return items.map(i => i.basis + free * i.grow / shares);\n}\n\n// a row of 600, contents 100 and 200 wide\nconsole.log('flex: auto     ', grow(600, [{ basis: 100, grow: 1 }, { basis: 200, grow: 1 }]));\nconsole.log('flex: 1        ', grow(600, [{ basis: 0, grow: 1 }, { basis: 0, grow: 1 }]));\nconsole.log('grow 2, auto   ', grow(600, [{ basis: 100, grow: 2 }, { basis: 200, grow: 1 }]));\nconsole.log('grow 2, basis 0', grow(600, [{ basis: 0, grow: 2 }, { basis: 0, grow: 1 }]));", task: 'Look at the third line: grow 2, and still not twice as wide. Why?' } },
          'So `flex-grow: 2` means "twice as much **of the rest**". Only if all begin at zero does it also mean "twice as wide".',
          { think: { q: 'Two buttons in one row should be equally wide, although one has a longer text. `flex: 1` or `flex: auto`?', a: '`flex: 1`. Both begin at zero and get the same amount. With `auto` the longer text keeps its advantage.' } }
        ]
      },
      {
        title: 'Take away what is missing',
        body: [
          { word: ['flex-shrink', 'If the sum is larger than the row, everybody has to give something. But **not equally much**: large ones give more. It is weighted with the starting size:'] },
          { play: { id: 'shrink', title: 'Try it: who gives how much?', js: "function shrink(row, items) {\n  const missing = items.reduce((s, i) => s + i.basis, 0) - row;\n  const weight = items.reduce((s, i) => s + i.shrink * i.basis, 0);\n  return items.map(i => {\n    const gives = missing * i.shrink * i.basis / weight;\n    return i.basis + ' - ' + Math.round(gives) + ' = ' + Math.round(i.basis - gives);\n  });\n}\nconsole.log('both 1:       ', shrink(300, [{ basis: 300, shrink: 1 }, { basis: 100, shrink: 1 }]));\nconsole.log('icon never:   ', shrink(300, [{ basis: 300, shrink: 1 }, { basis: 100, shrink: 0 }]));", task: 'What percentage do both lose in the first line? Compare.' } },
          'Without the weight, a small item would disappear altogether, while a large one hardly noticed anything.',
          'And here is the squashed icon: `width: 24px` is only a starting size. By default everybody has `flex-shrink: 1`. So write `flex: none` on everything that must not become smaller: icons, pictures, buttons.',
          { think: { q: 'Why is `min-width: 24px` on the icon the worse solution?', a: 'It works, but it says something else. `flex: none` says what you mean: do not grow, do not shrink.' } }
        ]
      },
      {
        title: 'The limits',
        body: [
          'At the end the browser checks `min-width` and `max-width`. An item that meets a limit is **fixed**, and the rest is calculated again.',
          { word: ['min-width: auto', 'And now the hidden limit from which almost all surprises come. A flex item has it by default: **not narrower than its longest word** (or its picture).'] },
          { stepper: 'limit' },
          'So `flex: 1` does not give equal columns if a long word stands in one. The solution is one line:',
          { code: { label: 'really equal', lang: 'css', src: ".columns > * {\n  flex: 1;\n  min-width: 0;                  /* takes the hidden limit away */\n  overflow-wrap: anywhere;       /* and the long word may break */\n}" } },
          { demo: 0 },
          { think: { q: 'You set `min-width: 0`, and it still does not help. Where do you look next?', a: 'One level up. If the item itself lies in a flex item, that one has the hidden limit as well.' } }
        ]
      },
      {
        title: 'Sizes from the content',
        body: [
          { word: ['Intrinsic size', 'The content itself has sizes. You can also use them directly:'] },
          { word: ['min-content', 'As narrow as possible: every place for a line break is used. What is left is the longest word.'] },
          { word: ['max-content', 'Everything in one line, however long.'] },
          { word: ['fit-content', 'As wide as the content, but at most as wide as there is space. Exactly what you want for a badge or a button.'] },
          { play: { id: 'intrinsic', title: 'Try it: the three sizes', height: 220, html: "<style>\n  p { background: gold; padding: 4px 8px; margin: 0 0 8px; }\n  .min { width: min-content; }\n  .max { width: max-content; }\n  .fit { width: fit-content; }\n  .box { width: 220px; border: 1px dashed gray; padding: 8px; }\n</style>\n<div class=\"box\">\n  <p class=\"min\">min content of this text</p>\n  <p class=\"max\">max content of this text, very long</p>\n  <p class=\"fit\">fit content</p>\n  <p class=\"fit\">fit content with a much longer text in it</p>\n</div>", task: 'Which of the four sticks out of the box? Make the box 400px wide.' } },
          'In Grid they are used for columns, for example for labels in a form. `grid-template-columns: max-content 1fr` makes the first one as wide as its longest entry.',
          { think: { q: 'A badge "New" stretches over the whole width of the card. What is the shortest repair?', a: '`width: fit-content`. A block element otherwise takes the whole width.' } }
        ]
      },
      {
        title: 'The same hidden limit in a grid',
        body: [
          'You know the limit from flexbox: `min-width: auto`. Grid has it as well, only better hidden. It sits in the unit `fr`:',
          { word: ['min-content', '`1fr` is short for `minmax(auto, 1fr)`. The first value is the lower limit, and `auto` means here: not narrower than the smallest size of the content.'] },
          { play: { id: 'fr', title: 'Try it: two columns that are not equal', task: 'Replace both `1fr` with `minmax(0, 1fr)`. What must you add so that the long word does not stick out?', html: "<style>\n  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 260px; font-family: sans-serif; }\n  .grid div { background: lightblue; color: black; padding: 4px; }\n</style>\n<div class=\"grid\">\n  <div>Pneumonoultramicroscopicsilico</div>\n  <div>Short</div>\n</div>\n<script>\n  const show = [...document.querySelectorAll('.grid div')].map(d => Math.round(d.offsetWidth));\n  console.log('widths:', show.join(' and '));\n</script>" } },
          'With `minmax(0, 1fr)` you say: the lower limit is zero. Now the columns are really equal. The word sticks out until you allow it to break with `overflow-wrap: anywhere`.',
          { table: { title: 'Three ways to write a column', head: ['You write', 'Lower limit', 'Use it for'], rows: [
            ['`1fr`', 'the longest word', 'texts that must not be cut off'],
            ['`minmax(0, 1fr)`', '0', 'really equal columns, tables, code'],
            ['`minmax(200px, 1fr)`', '200 pixels', 'cards with `auto-fit`']
          ] } },
          'The same applies in the other direction. A chat fills the window, and the list of messages should scroll. The row must be `minmax(0, 1fr)`. Otherwise it grows with the content, and the whole page scrolls instead of the list.',
          { think: { q: 'A `<pre>` with long lines of code destroys your page grid, although it has `overflow: auto`. Why, and what helps?', a: 'The column `1fr` grows up to the longest line, so nothing is left to scroll. With `minmax(0, 1fr)` the column stays narrow, and the `<pre>` scrolls inside.' } }
        ]
      },
      {
        title: 'Subgrid: line up the insides',
        body: [
          'Three cards side by side, each with title, text and button. If one title has two lines, everything below it moves down. The buttons are no longer in line. Flexbox cannot help, because each card only knows **itself**.',
          { word: ['Subgrid', 'The card uses the **rows of the outer grid** for its contents. So the highest title determines the height for all:'] },
          { lines: { title: 'cards in line', lang: 'css', rows: [
            ['.cards {', 'The outer box with all the cards.'],
            ['  display: grid;', 'It becomes a grid.'],
            ['  grid-template-columns: repeat(3, 1fr);', 'Three columns of equal width.'],
            ['  gap: 16px;', '16 pixels between the cards.'],
            ['}', ''],
            ['.card {', 'Each single card.'],
            ['  display: grid;', 'The card is a grid too, so that it can take over rows.'],
            ['  grid-row: span 3;', 'Each card takes up three rows of the outer grid: title, text and button.'],
            ['  grid-template-rows: subgrid;', '`subgrid` means: do not make rows of your own, use the three outer ones. So all titles in one line get the same height.'],
            ['  row-gap: 8px;', 'A smaller gap inside the card than between the cards.'],
            ['}', '']
          ] } },
          { play: { id: 'subgrid', title: 'Try it: with and without subgrid', height: 250, html: "<style>\n  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font: 14px sans-serif; }\n  .card { border: 1px solid gray; padding: 8px; display: grid; grid-row: span 3;\n    grid-template-rows: subgrid; row-gap: 6px; }\n  .card * { margin: 0; }\n</style>\n<div class=\"cards\">\n  <div class=\"card\"><h3>Pen</h3><p>Writes blue.</p><button>Buy</button></div>\n  <div class=\"card\"><h3>Bag with two large pockets</h3><p>For school.</p><button>Buy</button></div>\n  <div class=\"card\"><h3>Book</h3><p>Has 200 pages and many pictures in it.</p><button>Buy</button></div>\n</div>", task: 'Delete `grid-template-rows: subgrid;` and look at the buttons. Then put it back.' } },
          { demo: 1 },
          { think: { q: 'What happens if you forget `grid-row: span 3`?', a: 'The card then lies in **one** row of the outer grid. All three parts share this one row and lie on top of each other.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why 0% and not 0?', body: [
        'With `0%` a container **without** a fixed height (in a column) falls back to the content. That is mostly what you want. In a row there is no difference.'
      ] },
      { title: 'With line breaks', body: [
        'With `flex-wrap: wrap` the browser first decides, by the starting sizes, what goes into which line. Then it calculates each line separately. That is why a single last item suddenly becomes very wide.'
      ] },
      { title: 'Flexbox or Grid?', body: [
        'Flexbox: the **content** decides about the sizes, in one direction. Grid: **you** decide about the columns and rows, and the content fits in.'
      ] },
      { title: 'Older browsers', body: [
        'All have known subgrid since the end of 2023. For older ones: `@supports (grid-template-rows: subgrid) { … }`. Without it the cards are complete, only not in line.'
      ] }
    ],
    walk: [
      'The whole calculation, with limits. That is what the browser does for every row:',
      { play: { id: 'full', title: 'Flexbox in twenty-five lines', js: "function flex(row, items, gap = 0) {\n  const open = items.map(i => ({ min: 0, max: Infinity, ...i, done: null }));\n  const space = row - gap * (items.length - 1);\n  const start = open.reduce((s, i) => s + i.basis, 0);\n  const growing = start < space;\n\n  while (open.some(i => i.done === null)) {\n    const free = space - open.reduce((s, i) => s + (i.done ?? i.basis), 0);\n    const active = open.filter(i => i.done === null);\n    const weight = i => growing ? i.grow : i.shrink * i.basis;\n    const total = active.reduce((s, i) => s + weight(i), 0);\n    const wish = active.map(i => i.basis + (total ? free * weight(i) / total : 0));\n    const allowed = active.map((i, n) => Math.min(i.max, Math.max(i.min, wish[n])));\n    const difference = allowed.reduce((s, a, n) => s + a - wish[n], 0);\n\n    active.forEach((i, n) => {                      // fix those at a limit, then calculate again\n      const hitMin = allowed[n] > wish[n], hitMax = allowed[n] < wish[n];\n      if (difference === 0 || (difference > 0 && hitMin) || (difference < 0 && hitMax)) i.done = allowed[n];\n    });\n  }\n  return open.map(i => Math.round(i.done));\n}\n\nconst one = { basis: 0, grow: 1, shrink: 1 };\nconsole.log('three equal ones:          ', flex(600, [one, one, one]));\nconsole.log('the 2nd has a long word:   ', flex(600, [one, { ...one, min: 300 }, one]));\nconsole.log('with min-width 0:          ', flex(600, [one, { ...one, min: 0 }, one]));\nconsole.log('text next to an icon:      ', flex(300, [{ basis: 24, grow: 0, shrink: 0 }, { basis: 400, grow: 1, shrink: 1 }], 8));\nconsole.log('at most 100:               ', flex(600, [{ ...one, max: 100 }, one, one]));", task: 'In the second line: how much was left for the other two, and why exactly 150 each?' } },
      { lines: { title: 'The four steps in the code', lang: 'js', rows: [
        ['i.basis', '1. The starting size.'],
        ['const free = …', '2. What is left or missing?'],
        ['weight(i)', '3. Hand it out: by grow, or by shrink times basis.'],
        ['allowed, done', '4. Limits. An item that meets one is fixed, and it starts again.']
      ] } },
      'In the developer tools you see the same if you press the "flex" badge at the container. Firefox even lists starting size, shrinking and limit one below the other.'
    ],
    mistakes: [
      { wrong: '"`flex-grow: 2` is twice as wide."', right: 'Twice as much of the **rest**. Only with basis 0 twice as wide.' },
      { wrong: '"`flex: 1` always gives equal columns."', right: 'Only with `min-width: 0`.' },
      { wrong: '`width: 24px` on an icon, and done.', right: 'Plus `flex: none`, otherwise it shrinks.' },
      { wrong: 'A fixed height for titles, so that the buttons are in line.', right: 'Breaks with the next long title. Subgrid.' },
      { wrong: 'Subgrid without `grid-row: span`.', right: 'Then everything lies in one row.' },
      { wrong: '`grid-template-columns: 1fr 1fr` for columns that must be exactly equal.', right: '`repeat(2, minmax(0, 1fr))`. Plain `1fr` cannot get narrower than its content.' }
    ],
    say: [
      'Flexbox calculates in four steps: starting size, free space, hand out or take away, check the limits. An item that meets a limit is fixed, and the rest is calculated again.',
      '`flex: 1` begins at zero, `flex: auto` at the content, `flex: none` does not move.',
      'If something does not shrink, it is nearly always the hidden limit `min-width: auto`: not narrower than the longest word. `min-width: 0` takes it away.',
      'With subgrid, cards share the rows of the outer grid. So titles and buttons are in line across all cards.'
    ],
    follow: [
      ['Why do large ones give more when shrinking?', 'So that small ones do not disappear. If all gave the same number of pixels, an icon of 24 pixels would be gone first.'],
      ['How do you make a text with three dots in a flex item?', '`min-width: 0` on the item, and on the text `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`.'],
      ['Can subgrid also take over columns?', 'Yes, `grid-template-columns: subgrid`. Useful for forms or lists whose columns should be the same in each line.'],
      ['What about a header with logo, search and icons?', 'Logo and icons `flex: none`, the search `flex: 1` with `min-width: 0` and perhaps a `max-width`.'],
      ['Why are two `1fr` columns sometimes not equally wide?', '`1fr` means `minmax(auto, 1fr)`. The content sets the lower limit. With `minmax(0, 1fr)` this limit is gone.']
    ],
    quiz: [
      ['What is `flex: 1` written out in full?', '`flex: 1 1 0%`.'],
      ['How is the free space calculated?', 'Row minus starting sizes minus gaps.'],
      ['By what is it weighted when shrinking?', '`flex-shrink` times starting size.'],
      ['Why does an item not become narrower?', '`min-width: auto`: the longest word.'],
      ['What is `fit-content`?', 'As the content, but at most the space there is.'],
      ['Which two lines make a card a subgrid?', '`grid-row: span n` and `grid-template-rows: subgrid`.'],
      ['What is `1fr` short for?', '`minmax(auto, 1fr)`.']
    ],
    takeaways: [
      'Starting size, rest, share, limits.',
      'grow shares the rest, not the width.',
      '`flex: none` for icons.',
      '`min-width: 0` if something does not shrink.',
      'Subgrid puts the insides in line.'
    ],
    figures: [
      {
        id: 'steps', viewBox: '0 0 360 180', title: 'The calculation in one picture',
        desc: 'Row 600. Bases 100 and 200, 300 left. Shared one to one: 250 and 350.',
        caption: 'flex: auto with contents of 100 and 200 in a row of 600.',
        svg: `${T(6, 16, '1. starting sizes: 300 of 600', 'd-dim d-small')}${B(6, 22, 58, 40, 'f-blue', '100')}${B(64, 22, 116, 40, 'f-green', '200')}${B(180, 22, 174, 40, 'f-grey d-dash', '300 free')}${A('M180 68 V88')}${T(6, 104, '2. shared: 150 each', 'd-dim d-small')}${B(6, 110, 145, 40, 'f-blue', '250')}${B(151, 110, 203, 40, 'f-green', '350')}`
      }
    ],
    steppers: [
      {
        id: 'limit', viewBox: '0 0 360 150', title: 'Three equal columns, one long word',
        desc: 'Row 600. Wish 200 each. Second needs 300. Fixed; others 150. With min-width 0: 200 each.',
        svg: frames([[[200, 200, 200], 'The wish: 600 through 3, so 200 each.', 1], [[200, 300, 200], 'The word in the middle needs 300. The hidden limit says: not less.', 1], [[150, 300, 150], 'So 300 is fixed, and the other two share the remaining 300.', 1], [[200, 200, 200], 'With min-width: 0 there is no limit. All get 200.', 0]].map(([w, t, long], k) => { let x = 4; const f = k === 1 ? .5 : .583; return [t, w.map((v, i) => { const r = B(x, 40, v * f - 4, 56, i === 1 && k > 0 && k < 3 ? 'f-yellow' : 'f-blue', String(v)); x += v * f; return r; }).join('') + T(180, 126, k === 1 ? 'together 700: too much' : 'together 600', 'd-dim d-small d-mid')]; }))
      }
    ],
    demos: [
      {
        title: 'Pull the row narrower',
        intro: 'An icon and a text with one long word.',
        markup: `<div class="demo-controls"><label>Width <input type="range" class="fx-w" min="90" max="340" value="300"></label><label><input type="checkbox" class="fx-n"> icon: flex none</label><label><input type="checkbox" class="fx-m"> text: min-width 0</label></div><div class="demo-stage"><div class="fx-row"><span class="fx-i">i</span><span class="fx-t">A few words and internationalisation</span></div></div><p class="demo-readout fx-r" aria-live="polite"></p>`,
        css: `.fx-row{display:flex;gap:8px;border:1px dashed var(--line);padding:6px}.fx-i{width:40px;background:var(--accent);color:var(--card);text-align:center}.fx-t{background:var(--card);overflow-wrap:anywhere}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { $('.fx-row').style.width = $('.fx-w').value + 'px'; $('.fx-i').style.flex = $('.fx-n').checked ? 'none' : ''; $('.fx-t').style.minWidth = $('.fx-m').checked ? '0' : 'min-content'; $('.fx-t').style.overflowWrap = $('.fx-m').checked ? 'anywhere' : 'normal'; const i = Math.round($('.fx-i').getBoundingClientRect().width), o = $('.fx-row').scrollWidth > $('.fx-row').clientWidth + 1; G.put($('.fx-r'), 'Icon: ' + i + ' of 40 px. ' + (i && i < 40 ? 'It is being squashed. ' : '') + (o ? 'The long word sticks out.' : 'Everything fits.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw(); requestAnimationFrame(draw);
        },
        read: 'Pull it to about 200. First the icon suffers, then the word sticks out. Then set the two ticks.'
      },
      {
        title: 'Which tool?',
        intro: 'What do you take for this task?',
        markup: `<div class="demo-stage"><b class="ft-q"></b></div><div class="demo-controls"><button type="button" data-a="0">flex: 1 + min-width: 0</button><button type="button" data-a="1">flex: none</button><button type="button" data-a="2">fit-content</button><button type="button" data-a="3">subgrid</button><button type="button" class="ft-n">Next</button></div><p class="demo-readout ft-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['flex: 1 + min-width: 0. ', 'flex: none. ', 'fit-content. ', 'subgrid. ']; const Q = [['Three columns, certainly equally wide', 0, 'Begin at zero, without the hidden limit.'], ['An avatar beside a long name', 1, 'It must not be squashed.'], ['Buttons of all cards in one line', 3, 'Only so do the cards know of each other.'], ['A badge just as wide as its text', 2, 'As the content, but never wider than the card.'], ['A search field that takes the rest', 0, 'It grows, and may also become narrow.']]; let at = 0;
          function draw() { G.put($('.ft-q'), Q[at][0]); G.put($('.ft-r'), 'Task ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ft-r'), (+b.dataset.a === a ? 'Right. ' : N[a]) + w); });
          $('.ft-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'These four solve most of the questions one has with rows and cards.'
      }
    ],
    prereqs: [['box-model', 'width, padding and border'], ['flexbox-grid-centering', 'the basics of Flexbox and Grid'], ['flex-grid-overflow-debugging', 'when something sticks out']],
    related: ['flexbox-grid-centering', 'flex-grid-overflow-debugging', 'container-queries-product-card', 'box-model', 'fluid-typography-clamp'],
    staff: [
      'Let the layout share the space, and let components only name their limits.',
      'Test with long words, three lines, no text, and double letter size.',
      'Write down how many parts a card with subgrid has.',
      'Keep the order of the HTML the same as the one on the screen.'
    ],
    sources: [
      ['CSS Flexible Box Layout: Resolving Flexible Lengths', 'https://drafts.csswg.org/css-flexbox-1/#resolve-flexible-lengths'],
      ['CSS Flexible Box Layout: Automatic Minimum Size', 'https://drafts.csswg.org/css-flexbox-1/#min-size-auto'],
      ['CSS Grid Layout Level 2: Subgrids', 'https://drafts.csswg.org/css-grid-2/#subgrids'],
      ['CSS Box Sizing Level 3', 'https://drafts.csswg.org/css-sizing-3/'],
      ['MDN: Subgrid', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid'],
      ['MDN: flex', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex'],
      ['Yoga, a layout engine', 'https://www.yogalayout.dev/']
    ],
    portal: {
      good: ['Four steps: starting size (`flex-basis`), free space, share it by `flex-grow` or take it away by `flex-shrink` times basis, check the limits. An item that meets a limit is fixed, and the rest is calculated again. `flex: 1` is `1 1 0%`, `flex: auto` is `1 1 auto`.', '`min-width: auto` stops an item at its longest word, so `min-width: 0` for really equal columns, and `flex: none` for icons. Subgrid: `grid-row: span 3` and `grid-template-rows: subgrid` put titles and buttons of all cards in line.'],
      code: { lang: 'css', tags: ['css', 'flexbox', 'subgrid', 'intrinsic sizing'], src: ".columns > * { flex: 1; min-width: 0; }     /* really equal */\n.icon { flex: none; }                        /* never squashed */\n.badge { width: fit-content; }\n\n.cards { display: grid; gap: 16px; grid-template-columns: repeat(3, 1fr); }\n.card {\n  display: grid;\n  grid-row: span 3;                /* title, text, button */\n  grid-template-rows: subgrid;     /* the same rows for all cards */\n}" }
    }
  });
})();
