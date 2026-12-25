(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', N = 'd-mono d-small', S = 'd-dim d-small', D = 'd-bold';
  // Stepper: the page to scale, 1 CSS pixel = 0.92 units. The edge of the phone is at 360.
  const X = px => 8 + px * 0.92, W = px => px * 0.92;
  const fr = (code, page, o, note, kn = 'd-dim', edge = 360) => {
    const info = o.info, book = 100 + info + 12, right = book + 64.5, inner = edge - 32;
    return `${T(8, 24, code, M)}${T(712, 24, 'page: ' + page + ' px', D + ' d-end ' + (page > edge ? 'd-bad' : 'd-good'))}
      ${B(X(16), 48, W(72), 44, 'f-grey')}${T(X(52), 75, 'picture', 'd-small d-text d-mid')}${B(X(100), 48, W(info), 44, right > edge ? 'f-red' : 'f-blue')}${o.two ? T(X(106), 66, 'Schattenfiguren-', 'd-small d-text') + T(X(106), 84, 'werkstatt', 'd-small d-text') : ''}${B(X(book), 48, W(64.5), 44, right > edge ? 'f-red' : 'f-grey')}${T(X(book + 32), 85, 'Book', 'd-small d-text d-mid')}${o.two ? '' : `<text class="${info < 240 ? 'd-bad' : 'd-text'}" x="${X(101)}" y="68" textLength="${W(238)}">Schattenfigurenwerkstatt</text>`}
      ${B(X(16), 112, W(o.table ? inner : 713.7), 34, o.table ? 'f-green' : 'f-red')}${T(X(26), 134, 'table, 714 px', 'd-small d-text')}${o.table ? `<rect class="f-none d-dash" x="${X(16)}" y="112" width="${W(713.7)}" height="34" rx="6"/>` + T(X(500), 134, 'can be scrolled to', S) : ''}
      ${B(X(16), 160, W(o.plan ? inner : 640), 34, o.plan ? 'f-green' : 'f-red')}${T(X(26), 182, 'plan, ' + (o.plan ? inner : 640) + ' px', 'd-small d-text')}
      <path class="d-line d-dash" d="M${X(edge)} 36 V206"/>${T(X(edge), 222, 'edge of the phone, ' + edge, S + ' d-mid')}${T(712, 246, note, kn + ' d-end')}`;
  };

  registerGuide('flex-grid-overflow-debugging', {
    schema: 2,
    id: 'flex-grid-overflow-debugging', track: 'css', order: 7, level: 'Medium',
    title: 'Debugging Flexbox overflow and responsive Grid tracks',
    concepts: ['css', 'flexbox', 'grid', 'overflow', 'debugging', 'min-width'],
    verified: '2026-12-25',
    goal: 'A puppet theatre festival has put its programme online. On a phone 360 pixels wide, the page can be pushed sideways, because it is 730 pixels wide. Three things cause this: a long title, a wide table and a picture. By the end of this guide you will have a method to find each cause, and you will know why flex and grid items refuse to get smaller, why one `min-width: 0` is often not enough, and how to let a wide thing scroll without locking anybody out.',
    question: ['A page scrolls sideways on phones. How do you find the cause, and how do you repair Flexbox and Grid layouts that are too wide?'],
    ask: [
      'How do you find the element that is too wide, and **what does your method miss**?',
      'When exactly does a flex or grid item refuse to shrink below its content?',
      'Why is `1fr` not the same as `minmax(0, 1fr)`?',
      'Why is `overflow: hidden` the **last** choice, and what is different with `clip`?'
    ],
    plain: 'Something on the page is wider than the screen. Which thing is it, why does it not become narrower, and what should happen to it instead?',
    expects: [
      'That you **measure first** and do not begin with a repair.',
      'That you explain the **automatic minimum size**, and when it does not apply.',
      'That you follow a **chain of nested items** up to the page.',
      'That you decide what happens to long content: **wrap, cut or scroll**.',
      'That you think of the **keyboard, zoom and other languages**.'
    ],
    words: [
      ['Overflow', 'Content that does not fit in its box and sticks out.'],
      ['Viewport', 'The part of the page that the window shows.'],
      ['Flex item, grid item', 'A direct child of a flex or grid container.'],
      ['Track', 'A column or a row of a grid.'],
      ['`fr`', 'A share of the room that is left in a grid.'],
      ['Min-content width', 'The narrowest width without overflow. For text: the longest piece that may not be broken.'],
      ['Automatic minimum size', 'What `min-width: auto` means for flex and grid items: usually the min-content width.'],
      ['Scroll container', 'A box with `overflow` set to `auto`, `scroll` or `hidden`.'],
      ['Implicit track', 'A column that the grid makes by itself when you have not described one. Its size is `auto`.'],
      ['Replaced element', 'An element whose content comes from elsewhere and has its own size, such as an image or a video.'],
      ['Soft hyphen', '`&shy;`: a place where a word may be divided. It is invisible until it is needed.'],
      ['Classic scrollbar', 'A scrollbar that takes room from the page, often 15 px. On phones it lies above the page.'],
      ['Sticky', '`position: sticky`: an element that stops at the edge of its scroll container.'],
      ['Reflow', 'Success criterion 1.4.10 of WCAG: the page works at a width of 320 px without scrolling in two directions.']
    ],
    prereqs: [['flexbox-grid-centering', 'how Flexbox and Grid share out room, and a first `min-width: 0`'], ['box-model', 'what `width` measures, and `box-sizing`'], ['mobile-first-media-queries', 'the viewport tag and zoom']],
    analogy: {
      title: 'the cases in the festival van',
      paras: [
        'The festival packs its puppets in soft bags. One puppet has a very long wooden arm. Its bag cannot be pressed together, so the shelf bends outward, then the side wall, and at last the door of the van does not close.',
        'If you want to repair this, begin at the door and go inward: which wall sticks out, which shelf pushes it, which bag pushes the shelf? Then decide about the **arm**: fold it, or put it in a tube that may stand out of a hatch. And the bag, the shelf and the wall must all be allowed to stay narrow. Hanging a cloth over the gap, which is `overflow: hidden`, only means that nobody sees the arm any more.'
      ]
    },
    figures: [
      {
        id: 'sees', viewBox: '0 0 720 250', title: 'What a search by right edges finds',
        desc: 'Four small phones, each with a dashed line at the right edge. First: a box that ends beyond the edge is found. Second: the box is narrow, but its text sticks out; it is found only if the text itself is measured. Third: a decoration made with a pseudo-element sticks out; it is not found, because it is no element. Fourth: a table inside a scroll area ends beyond the edge; it must be skipped, because it is harmless.',
        caption: 'Two finds, one **miss** and one false alarm. Know them before you trust a script.',
        svg: [['a box', 'found', 'd-good'], ['only the text', 'measure the text', 'd-good'], ['a ::after', 'missed', 'd-bad'], ['in a scroll area', 'skip it', 'd-dim']].map(([a, b, k], i) => { const x = 12 + i * 178, y = 40; return `<rect class="f-grey" x="${x}" y="${y}" width="112" height="160" rx="10"/><path class="d-line d-dash" d="M${x + 112} 30 V210"/>${T(x + 56, 22, a, D + ' d-mid')}${T(x + 78, 236, b, k + ' d-mid')}` + [B(x + 12, y + 50, 138, 40, 'f-red', ['640 px', N]), B(x + 12, y + 50, 88, 40, 'f-blue') + `<text class="d-small d-bad" x="${x + 16}" y="${y + 75}" textLength="132">Schattenfigurenwerkstatt</text>`, B(x + 12, y + 50, 88, 40, 'f-blue', ['heading', 'd-small']) + B(x + 90, y + 40, 56, 14, 'f-red'), `<rect class="f-green" x="${x + 8}" y="${y + 46}" width="96" height="48" rx="6"/><rect class="f-none d-dash" x="${x + 14}" y="${y + 52}" width="140" height="36" rx="4"/>` + T(x + 56, y + 75, 'table', 'd-small d-text d-mid')][i]; }).join('')
      },
      {
        id: 'min', viewBox: '0 0 720 240', title: 'Which values of overflow switch the minimum off?',
        desc: 'Five bars to scale show the width of the box info in a row of 328 pixels. With overflow visible it is 240 pixels, with clip also 240. With hidden, auto and scroll it is 167.5 pixels, which is the room that is left. A dashed line marks 167.5.',
        caption: 'Measured in Chrome 159. The line is the room that the row has left. `clip` does **not** switch the minimum off.',
        svg: `${[['visible', 240], ['clip', 240], ['hidden', 167.5], ['auto', 167.5], ['scroll', 167.5]].map(([v, w], i) => T(12, 34 + i * 40, 'overflow: ' + v, M) + B(200, 14 + i * 40, w * 1.8, 30, w > 200 ? 'f-red' : 'f-green', [w + ' px', M])).join('')}<path class="d-line d-dash" d="M${200 + 167.5 * 1.8} 6 V212"/>${T(200 + 167.5 * 1.8, 230, 'room in the row', 'd-dim d-mid')}`
      },
      {
        id: 'chain', viewBox: '0 0 720 262', title: 'One stiff box is enough',
        desc: 'Four rows to scale. Each shows the box show and the end of its content, against a page with room for 328 pixels. Without any repair the box and its content are 400 pixels wide. With min-width 0 on info only, still 400. With minmax 0 1fr on shows only, the box is 328 wide but its content reaches 400. With both, box and content are 328 pixels wide.',
        caption: 'Each box between the page and the long word must **allow** itself to be narrow.',
        svg: `${[['nothing', 400.5, 400.5], ['.info only', 400.5, 400.5], ['.shows only', 328, 400.5], ['both', 328, 328]].map(([a, box, content], i) => { const y = 16 + i * 54, x = 150, k = 1.3; return T(12, y + 25, a, M) + `<rect class="${box > 330 ? 'f-red' : 'f-green'}" x="${x}" y="${y}" width="${box * k}" height="40" rx="6"/>` + `<rect class="${content > 330 ? 'f-orange' : 'f-blue'}" x="${x + 6}" y="${y + 10}" width="${content * k - 12}" height="20" rx="4"/>` + T(x + 16, y + 25, 'content ' + Math.floor(content) + ' px', 'd-small d-text'); }).join('')}<path class="d-line d-dash" d="M${150 + 328 * 1.3} 6 V228"/>${T(150 + 328 * 1.3, 250, 'room on the page, 328', 'd-dim d-mid')}`
      },
      {
        id: 'fr', viewBox: '0 0 720 210', title: 'Two equal columns, or not',
        desc: 'Two grids to scale in a container of 328 pixels with a gap of 16. With 1fr 1fr the columns are 240 and 113 pixels wide, together with the gap 369, so the grid sticks out by 41. With minmax 0 1fr twice, both are 156 pixels wide and fit exactly.',
        caption: '`1fr` means `minmax(auto, 1fr)`: **at least** as wide as the longest word.',
        svg: `${T(12, 24, 'grid-template-columns: 1fr 1fr', M)}${B(12, 36, 240 * 1.7, 48, 'f-red', ['240', M])}${B(12 + 256 * 1.7, 36, 113 * 1.7, 48, 'f-orange', ['113', M])}${T(12, 122, 'grid-template-columns: repeat(2, minmax(0, 1fr))', M)}${B(12, 134, 156 * 1.7, 48, 'f-green', ['156', M])}${B(12 + 172 * 1.7, 134, 156 * 1.7, 48, 'f-green', ['156', M])}<path class="d-line d-dash" d="M${12 + 328 * 1.7} 30 V190"/>${T(12 + 328 * 1.7, 206, '328', 'd-dim d-mid')}`
      },
      {
        id: 'hide', viewBox: '0 0 720 250', title: 'A link outside the visible part, reached with Tab',
        desc: 'Three panels with a wide area in which a link stands at 560 pixels. With overflow hidden, the browser moves the content by 280 pixels, the link is visible, but the beginning is now cut off and there is no scrollbar. With clip nothing moves, and the focused link stays invisible at 560 pixels. With auto the content moves as well, and the reader can scroll back.',
        caption: 'Hiding does not take the content away. The keyboard still gets there.',
        svg: [['hidden', 'moved, no way back', 'd-warn', 1], ['clip', 'focus is invisible', 'd-bad', 0], ['auto', 'moved, can scroll back', 'd-good', 1]].map(([v, note, k, moved], i) => { const x = 12 + i * 240, w = 132; return T(x, 24, 'overflow: ' + v, M) + `<rect class="f-none d-dash" x="${moved ? x - 0 : x}" y="60" width="${moved ? w : 212}" height="84" rx="6"/><rect class="f-grey" x="${x}" y="50" width="${w}" height="104" rx="8"/>` + (moved ? T(x + 10, 84, '...y, Boat House', 'd-small d-text') + B(x + 74, 100, 48, 28, 'f-blue', ['Book', 'd-small']) : T(x + 10, 84, 'Saturday, Boat', 'd-small d-text') + B(x + 160, 100, 48, 28, 'f-red', ['Book', 'd-small'])) + (v === 'auto' ? `<rect class="f-green" x="${x + 58}" y="142" width="66" height="7" rx="3"/>` : '') + T(x, 186, note, k); }).join('') + T(12, 226, 'In the measurement the link stood at 560 px, and hidden and auto moved the content by 280 px.', 'd-dim')
      }
    ],
    steppers: [{
      id: 'repair', viewBox: '0 0 720 256', title: 'One repair after another',
      desc: 'Seven frames show the page to scale beside the edge of a phone 360 pixels wide. At first the page is 730 pixels wide because of the table. When the table gets a scroll area, the picture is the widest thing with 656. When the picture is limited, the title row remains with 417. min-width 0 on info changes nothing. minmax 0 1fr on the list lets the row fit, but the title runs over the link. With hyphens the title takes two lines. At 320 pixels the page still fits.',
      svg: `<g class="step-frame" data-caption="Step 1: the page as it is. Three things end to the right of the edge. The page is as wide as the widest of them, the table: 16 + 714 = 730.">${fr('before', 730, { info: 240.1 }, 'the widest thing decides', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: the table gets an area of its own that can scroll. The page is still too wide, but the number has changed: 656. Now the picture is the widest thing.">${fr('.times { overflow-x: auto; }', 656, { info: 240.1, table: 1 }, 'one cause hides the next', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the picture may not be wider than its container. The page is 417 wide. The row with the long title remains.">${fr('.plan { max-width: 100%; height: auto; }', 417, { info: 240.1, table: 1, plan: 1 }, 'two of three are repaired', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the well-known repair for flex items, and nothing happens. The info box is now allowed to shrink. But the row around it is a grid item in a column of the size auto, and this column still grows with the longest word.">${fr('.info { min-width: 0; }', 417, { info: 240.1, table: 1, plan: 1 }, 'right, but not enough', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the column of the grid may shrink too. The row fits and the page is 360 wide. But look at the title: its box has 167.5 pixels, the word needs 240, so it runs across the link.">${fr('.shows { grid-template-columns: minmax(0, 1fr); }', 360, { info: 167.5, table: 1, plan: 1 }, 'the boxes fit, the text does not', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the title is German and marked with lang. With hyphens the browser may divide it, and it takes two lines.">${fr('.info h2 { hyphens: auto; }', 360, { info: 167.5, table: 1, plan: 1, two: 1 }, 'boxes and text fit', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the last check at 320 pixels. This is what a reader sees who zooms a window of 1280 pixels to 400 percent.">${fr('window: 320 px', 320, { info: 127.5, table: 1, plan: 1, two: 1 }, 'still fits', 'd-good', 320)}</g>`
    }],
    bigPicture: [
      'A block box normally takes the width of its parent, so a page fits by itself. It becomes too wide only if something insists on **more** room: a fixed width, a long word, a picture, a table. Flexbox and Grid add a rule of their own: their items are not allowed to get smaller than their content.',
      'So ask two questions. What is too wide? And who on the way up **passes it on**?',
      { figure: 'chain' },
      'Philippa looks after the programme page. It has a list `.shows` with one row `.show` for each performance. In a row there are a picture, the box `.info` with title and time, and a link "Book". Below follow a table with four stages, and a plan of the town.'
    ],
    stepsIntro: ['All numbers were measured in **Chrome 159** on a Mac, with Arial, in a window 360 px wide if nothing else is said. The page has a padding of 16 px, so there is room for 328. `css/flexbox-grid-centering` explains how free room is shared. How a component reacts to its own width is the topic of the guide about container queries and a product card.'],
    steps: [
      {
        title: 'find the box before you repair anything',
        body: [
          'Choose a width of 360 px in the device toolbar of DevTools. Then compare two numbers in the console: `document.documentElement.scrollWidth` is 730, and `clientWidth` is 360.',
          'To see the boxes, give everything a line that takes no room: `* { outline: 1px solid red }`. A script is quicker. It asks each element for its right edge, and the walk `overflow.js` reports only the **first** box on the way down that ends outside. For our page it names four: the two rows with 417, the table with 730, and the plan with 656.',
          { figure: 'sees' },
          'Know its blind spots. A **pseudo-element** is no element, so a decoration in `::after` is missed. An absolutely positioned child can leave a parent with `overflow: hidden`, and the script does not look there. It does report a `position: fixed` box that causes no scrolling at all. What sticks out on the **left** causes no scrolling in a left-to-right page.',
          'DevTools helps too. According to its documentation, the Elements panel puts badges beside scroll, grid and flex containers. If you still do not see the cause, delete elements in DevTools one after another, and watch the width.',
          { callout: { kind: 'warn', paras: ['Do not compare with `window.innerWidth`. In the emulation of a 390 px phone, with a box of 640 px on the page, `innerWidth` was 640 as well, because the phone zooms out. `clientWidth` stayed 390.'] } }
        ]
      },
      {
        title: 'know when an item refuses to shrink',
        body: [
          'The initial value of `min-width` is `auto`. For a normal block this means 0. For a flex item, along the main axis, it means "not smaller than the content": the **automatic minimum size**. The row has 167.5 px left for `.info`, the word "Schattenfigurenwerkstatt" needs 240, and so the row becomes 400 px wide.',
          { figure: 'min' },
          'The rule has exact borders.',
          { list: ['It is switched off if the item is a **scroll container**: `hidden`, `auto` or `scroll`. "Any value except `visible`" is wrong: `clip` does not do it.', 'A definite **`width`** puts a cap on it. With `width: 100px` the item may shrink to 100. `flex-basis: 100px` does not do that.', 'It works along the **main axis**. In a column it is the height. A list that should scroll inside a column needs `min-height: 0`: in a test it was 900 px high in a frame of 300, and 250 with the repair.', 'For a **grid item** it needs a track whose minimum is `auto`. If the item covers several columns and one of them is flexible, the minimum is 0.'] },
          '`min-width: 0` therefore does not make anything narrow. It only takes a prohibition away. On a button it would be wrong, because its text would then stick out.'
        ]
      },
      {
        title: 'follow the chain up to the page',
        body: [
          'Philippa wrote `min-width: 0` on `.info`, and the page stayed 417 px wide.',
          { stepper: 'repair' },
          'The reason is one level higher. `.shows` is a grid without described columns. It makes one by itself, and its size is `auto`: as wide as the content demands. The row `.show` is an item in it and passes the 400 px on. So the repair is needed at **every** flex or grid container between the word and the page.',
          'Repairing only the outer one is not enough either. Then the content sticks out of the row.',
          'So go from the word upward. For each ancestor ask whether its parent is a flex or a grid container. If yes, it needs `min-width: 0`, or a track with a minimum of 0. A normal block needs nothing.',
          'An area that scrolls ends the chain, because its own minimum is 0. But an ordinary `<div>` around it, as a grid item, brings the problem back: a line of code with 80 characters made a grid 768 px wide, although the `pre` inside had `overflow: auto`. A child grid with three fixed columns does the same: 452 px in a parent of 328.'
        ]
      },
      {
        title: 'give the tracks a minimum',
        body: [
          'In the wide version, Philippa wanted two equal columns and wrote `1fr 1fr`. With the long title in one of them, they were 240 and 113 px wide.',
          { figure: 'fr' },
          '`1fr` stands for `minmax(auto, 1fr)`. The `auto` in it is the content of the track. `minmax(0, 1fr)` removes it, and the shares are really equal. `min-width: 0` on the item gave the same result, but the version in the track also covers items that are added later.',
          'For cards, `repeat(auto-fit, minmax(16rem, 1fr))` creates as many columns as fit. But 16rem is a **fixed** minimum. In a card of 240 px, the column was 256 px wide. And with a text size of 32 px, 16rem are 512 px, so the page on the phone became 528 px wide.',
          'The cure is `minmax(min(100%, 16rem), 1fr)`: 16rem, but never more than the container. With it, both cases fitted. The minimum is now a length and not `auto`, so the chain from step 3 ends here too.',
          '`auto-fit` and `auto-fill` differ only if there are too few cards for a row. With three cards in 1200 px, `auto-fit` made them 389 px wide. `auto-fill` kept a fourth, empty column and made them 288.'
        ]
      },
      {
        title: 'decide what long text should do',
        body: [
          'Now the boxes fit, but the word runs over the link.',
          { table: { title: 'The title in the row, without min-width: 0', head: ['On the text', 'Width of `.info`', 'Page', 'What you see'], rows: [['nothing', '240', '417', 'too wide'], ['`overflow-wrap: break-word`', '240', '417', 'no difference'], ['`overflow-wrap: anywhere`', '167.5', '360', 'broken at any letter'], ['`hyphens: auto` with `lang="de"`', '167.5', '360', 'Schattenfiguren-werkstatt'], ['ellipsis', '240', '417', 'nothing is cut']], note: 'With `min-width: 0` on `.info`, all of them fit, except the first.' } },
          'Both values of `overflow-wrap` break a word that does not fit on a line. The difference lies in the **calculation before that**. `anywhere` counts each possible break for the min-content width, which falls to 16 px, one letter. `break-word` does not count it, so the item still insists on 240.',
          'This makes `anywhere` strong, but dangerous. A table of five columns fitted into 328 px, and "Friday" stood in a column of 39 px, broken into pieces. A good rule: `break-word` for the whole page, and `anywhere` only for web addresses and codes from users.',
          '`hyphens: auto` gives the best result. It needs the correct `lang`, and a browser with a dictionary for that language. With `lang="en"` the German word was not divided. For other names, `&shy;` marks the place by hand.',
          'An ellipsis needs three declarations on the text, and an item that may shrink. It also takes information away, so the full title must be available elsewhere.'
        ]
      },
      {
        title: 'check the usual suspects',
        body: [
          'If the cause is not a word, look here.',
          { table: { title: 'Measured in a page with 360 px', head: ['Suspect', 'What happened', 'Repair'], rows: [['Picture, 640 px', 'Page 656', '`max-width: 100%`. As a direct flex item also `min-width: 0`'], ['`pre`, long command', 'As wide as the line', '`overflow-x: auto` on it, chain in order'], ['`select` in a flex row', 'As wide as its longest option, 326', '`min-width: 0`'], ['`input` in a flex row', '153, and 253 for a file', '`min-width: 0`'], ['`fieldset`', '628 in a box of 328', '`min-width: 0`: its default is min-content, also as a block'], ['`width: 100vw` with padding around it', 'Page 376', '`width: 100%`, or nothing at all'], ['Margin of -24 in a padding of 16', 'Page 368', 'Not more than the padding'], ['`position: absolute; right: -40px`', 'Page 400', 'Keep it inside, or `overflow: clip` around the decoration']], note: 'Elements with `opacity: 0` or `visibility: hidden` count as well, such as a closed menu beside the page. A `box-shadow` and an `outline` do not.' } },
          '`100vw` has a second trap that you do not see on a phone. In a window of 1280 px with a classic scrollbar, a long page had 1265 px. `100vw` was 1280, so the page scrolled by 15 px. If the scrollbar is always there, through `html { overflow-y: scroll }` or `scrollbar-gutter: stable`, Chrome 159 subtracted it, as the specification now demands.'
        ]
      },
      {
        title: 'let it scroll in its own place, and hide it last',
        body: [
          'A timetable with four stages cannot be 328 px wide. It may scroll in an area of its own: `overflow-x: auto` on a wrapper. `tabindex="0"` lets the keyboard in, and `role="region"` with `aria-label` gives the place a name.',
          'Chrome puts scroll areas in the tab order by itself since version 132, if nothing in them can take the focus. MDN warns that not all browsers do this, so write the `tabindex`.',
          '`overflow-x: hidden` on the page removes the symptom, and three things break.',
          { figure: 'hide' },
          { list: ['**The focus** still goes to links in the hidden part. The browser moves the content there, and there is no scrollbar to go back.', '**Sticky** fails. A box with `overflow-x: hidden` becomes a scroll container in both directions. The heading of the day simply scrolled away. On `body` alone this did not happen, because the browser passes the value on to the window. With the popular `html, body { overflow-x: hidden }` it did.', '**Your measurement** goes blind. With `html, body` the page reports a width of 360, and the table is still cut off.'] },
          '`overflow: clip` cuts too, but creates no scroll container, so sticky went on working. A focused link in the clipped part stays invisible. So `clip` is right for **decoration**, and wrong for content.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order in an emergency' },
      { ordered: ['Compare `scrollWidth` with `clientWidth` at 360 px.', 'Repair the widest box, and measure again.', 'From a long word, go up and let each flex and grid item shrink.', 'Decide: wrap, divide, cut, or scroll.', 'Write a test at 320 px.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: the requirement behind 320 pixels, good defaults, an automatic test, and content that nobody has seen yet.',
    staffPoints: [
      { title: 'It is a requirement, not only a blemish', body: [
        'WCAG 2.2 demands in criterion 1.4.10, level AA, that content can be read at a width of 320 CSS pixels without scrolling in two directions. That is a window of 1280 px at 400% zoom.',
        { callout: { kind: 'staff', paras: ['Data tables, maps and diagrams are an exception, and may scroll. The exception is for the table and not for the page around it.'] } }
      ] },
      { title: 'Put the defaults into the base', body: [
        'Three lines prevent most cases: `box-sizing: border-box` for everything, `max-width: 100%; height: auto` for pictures, and `overflow-wrap: break-word` on `body`. In shared layout components, add `min-width: 0` and `minmax(0, 1fr)`.',
        'I would not write `* { min-width: 0 }`. It also allows buttons to shrink, and their text then sticks out silently.'
      ] },
      { title: 'Test it in a real browser', body: [
        'jsdom cannot find this: it does not calculate widths. The walk `reflow.spec.js` opens the page in Chrome at four widths. With the old style sheet, only 320 and 360 failed, because the page breaks below 730 px.',
        { callout: { kind: 'warn', paras: ['A comparison of `scrollWidth` does not notice cut content or a title that runs over a link. Look at a screenshot as well.'] } }
      ] },
      { title: 'Expect the words of others', body: [
        'The page was built with "The Clockmaker". German, Finnish and Dutch build long words, and users paste web addresses. Put such texts into the examples of your components, and one word of 60 letters into a test.'
      ] }
    ],
    walks: [
      { label: 'overflow.js: find what sticks out', lang: 'js', code: `// overflow.js: paste it into the console. What ends to the right of the page?
function findOverflow() {
  const edge = document.documentElement.clientWidth;
  const rightOf = x => Math.round(x.getBoundingClientRect().right + scrollX);
  const found = [];

  function visit(el) {
    const right = rightOf(el);
    if (right > edge) {
      found.push({ what: 'box', el, right });       // its parent still ends inside
      return;
    }
    if (getComputedStyle(el).overflowX !== 'visible') return; // it scrolls or cuts its content
    for (const child of el.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE) visit(child);
      if (child.nodeType !== Node.TEXT_NODE || !child.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(child);
      if (rightOf(range) > edge) found.push({ what: 'text', el, right: rightOf(range) });
    }
  }

  for (const el of document.body.children) visit(el);
  return found;
}

console.table(findOverflow().map(({ what, el, right }) =>
  ({ what, element: el.localName + (el.className && '.' + el.className), right })));`,
        notes: [
          'It walks down from the body and stops at the first box that ends outside. Its children are outside only because of it.',
          'A box that scrolls or cuts is not searched, because its normal content does not widen the page.',
          'A `Range` measures the text itself. That finds a word that sticks out of a narrow box.',
          'Run it again after each repair. It showed `li.show`, `li.show`, `table` and `img.plan`, and in the end an empty list.'
        ] },
      { label: 'programme.html: the page', lang: 'html', code: `<!-- programme.html: the main part -->
<main class="page">
  <h1>Festival of Strings</h1>
  <ul class="shows">
    <li class="show">
      <img class="thumb" src="figure.svg" alt="" width="72" height="72">
      <div class="info">
        <h2 lang="de">Schattenfigurenwerkstatt</h2>
        <p>Saturday 14:00, Old Dairy</p>
      </div>
      <a class="book" href="#book-1">Book</a>
    </li>
    <li class="show">
      <img class="thumb" src="figure.svg" alt="" width="72" height="72">
      <div class="info">
        <h2>The Clockmaker</h2>
        <p>Sunday 11:00, Boat House</p>
      </div>
      <a class="book" href="#book-2">Book</a>
    </li>
  </ul>
  <div class="times" role="region" aria-label="Times and stages" tabindex="0">
    <table>
      <tr><th scope="col">Day</th><th scope="col">Old Dairy</th><th scope="col">Boat House</th><th scope="col">Market Tent</th><th scope="col">Library</th></tr>
      <tr><th scope="row">Friday</th><td>18:00 Opening</td><td>19:30 Lunar Fox</td><td>17:00 Glove Puppets</td><td>16:00 Paper Birds</td></tr>
      <tr><th scope="row">Saturday</th><td>14:00 Workshop</td><td>20:00 Night Heron</td><td>15:00 Glove Puppets</td><td>11:00 Paper Birds</td></tr>
      <tr><th scope="row">Sunday</th><td>10:00 Workshop</td><td>11:00 The Clockmaker</td><td>13:00 Parade</td><td>14:00 Farewell</td></tr>
    </table>
  </div>
  <img class="plan" src="plan.svg" alt="Plan: the four stages lie along the river" width="640" height="400">
</main>`,
        notes: [
          '`lang="de"` stands on the title, not on the page. It is needed for the hyphens, and a screen reader changes its pronunciation.',
          'The wrapper `.times` scrolls, and not the table. So the table keeps its meaning for a screen reader.',
          '`width` and `height` on the pictures reserve the room before they are loaded.'
        ] },
      { label: 'programme.css: after the repair', lang: 'css', code: `/* programme.css: after */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 Arial, sans-serif; overflow-wrap: break-word; }
img { max-width: 100%; height: auto; }

.page { padding: 1rem; }
.shows {
  display: grid; gap: 1rem; margin: 0 0 1.5rem; padding: 0; list-style: none;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
}

.show { display: flex; gap: 0.75rem; align-items: center; }
.show > .thumb, .show > .book { flex: none; }
.info { flex: 1; min-width: 0; }
.info h2 { margin: 0; font-size: 1.25rem; line-height: 1.3; hyphens: auto; }
.info p { margin: 0; }
.book { padding: 10px 14px; }

.times { overflow-x: auto; }
.times th, .times td { padding: 8px; text-align: left; white-space: nowrap; }`,
        notes: [
          '`.shows` has a minimum that is never larger than the container. This is the link of the chain that was missing.',
          'The picture and the link must not shrink. Only `.info` gives way.',
          'Two rules act on the title. `hyphens` is the nice one, `overflow-wrap` on `body` is the safety net for a word without a dictionary.',
          'With this file the page was exactly as wide as the window at 320, 360, 768 and 1280 px.'
        ] },
      { label: 'reflow.spec.js: so that it stays repaired', lang: 'js', code: `// reflow.spec.js: the page at several widths, in a real browser
import { test, expect } from '@playwright/test';

const address = process.env.PAGE ?? 'http://localhost:8080/programme.html';

async function sideways(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;      // not innerWidth: a phone makes it larger
  });
}

for (const width of [320, 360, 768, 1280]) {
  test(\`no sideways scrolling at \${width}px\`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(address);
    expect(await sideways(page)).toBe(0);
  });
}

test('a title without any hyphenation still fits', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(address);
  await page.locator('.info h2').first().evaluate(h2 => {
    h2.removeAttribute('lang');
    h2.textContent = 'x'.repeat(60);
  });
  expect(await sideways(page)).toBe(0);
  const text = await page.locator('.info h2').first().evaluate(h2 => h2.scrollWidth - h2.clientWidth);
  expect(text).toBe(0);
});

test('the table scrolls with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(address);
  const area = page.getByRole('region', { name: 'Times and stages' });
  await area.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => area.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});`,
        notes: [
          'All six tests pass with the repaired file, with Playwright 1.66.1 and Chrome 159. With the old one, four fail.',
          'The fifth test looks at the text as well. A word of 60 letters must break somewhere.',
          'The last test uses the keyboard, and `expect.poll` waits until the area has moved.'
        ] }
    ],
    demos: [
      {
        title: 'One row, two decisions',
        intro: 'This is the row of the workshop, built from real elements. Change its width, the rule for the box, and the rule for the text. All numbers are measured while you look.',
        markup: `<div class="demo-controls"><label>Width of the row <input type="range" class="fo-w" min="240" max="480" step="8" value="328"> <output class="fo-wv"></output></label><label>On .info <select class="fo-box"><option value="">nothing</option><option value="min-width:0">min-width: 0</option><option value="overflow:hidden">overflow: hidden</option><option value="overflow:clip">overflow: clip</option><option value="width:100px;flex:0 1 auto">width: 100px, no flex-grow</option></select></label><label>On the title <select class="fo-text"><option value="">nothing</option><option value="overflow-wrap:break-word">overflow-wrap: break-word</option><option value="overflow-wrap:anywhere">overflow-wrap: anywhere</option><option value="hyphens:auto">hyphens: auto</option><option value="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">ellipsis</option></select></label></div>
          <div class="demo-stage"><div class="fo-scroll" tabindex="0" role="region" aria-label="The row"><div class="fo-row"><div class="fo-pic"></div><div class="fo-info"><div class="fo-title" lang="de">Schattenfigurenwerkstatt</div></div><div class="fo-book">Book</div></div></div><p>Row <strong class="fo-n1"></strong>, room for .info <strong class="fo-n2"></strong>, .info <strong class="fo-n3"></strong>, content of the row <strong class="fo-n4"></strong></p></div><p class="demo-readout fo-read" aria-live="polite"></p>`,
        css: '.fo-scroll{overflow-x:auto;padding:6px 0 14px}.fo-row{display:flex;gap:12px;align-items:center;box-sizing:border-box;outline:2px dashed #8791a7;font:16px/1.5 Arial,sans-serif;overflow-wrap:normal}.fo-row>div{box-sizing:border-box}.fo-pic{flex:none;width:72px;height:56px;border-radius:6px;background:#0f766e}.fo-info{background:#1e3a5f;color:#fff}.fo-title{font-weight:700;font-size:20px;line-height:1.3}.fo-book{flex:none;box-sizing:border-box;width:64.5px;text-align:center;padding:10px 0;border-radius:6px;background:#475569;color:#fff}:root[data-theme="light"] .fo-info{background:#dbeafe;color:#111827}',
        js(root, G) {
          const $ = s => root.querySelector(s), r1 = v => Math.round(v * 10) / 10;
          function draw() {
            const w = Number($('.fo-w').value), row = $('.fo-row'), info = $('.fo-info'), title = $('.fo-title');
            G.put($('.fo-wv'), w + ' px'); row.style.width = w + 'px';
            info.setAttribute('style', 'flex:1;' + $('.fo-box').value); title.setAttribute('style', $('.fo-text').value);
            const room = w - 72 - 64.5 - 24, real = info.getBoundingClientRect().width;
            // The content of the row ends where the link ends.
            const content = $('.fo-book').getBoundingClientRect().right - row.getBoundingClientRect().left;
            const cut = /hidden|clip/.test($('.fo-box').value) || $('.fo-text').value.includes('ellipsis');
            const text = title.scrollWidth > Math.ceil(real);
            G.put($('.fo-n1'), w + ' px'); G.put($('.fo-n2'), room + ' px'); G.put($('.fo-n3'), r1(real) + ' px'); G.put($('.fo-n4'), r1(content) + ' px');
            G.put($('.fo-read'), content > w + 0.5 ? 'Too wide by ' + r1(content - w) + ' px. The box refuses to go below its content.' : !text ? 'Box and text fit.' : cut ? 'The box fits, and the end of the title is cut off.' : 'The box fits, but the title sticks out of it.');
          }
          ['.fo-box', '.fo-text'].forEach(s => $(s).addEventListener('change', draw)); $('.fo-w').addEventListener('input', draw); draw();
        },
        read: 'Try `overflow-wrap: break-word` and then `anywhere`, both without a rule for the box. Then set `min-width: 0` and compare again: now they do the same. `overflow: clip` keeps the row too wide. The hyphens need a German dictionary in your browser. Without Arial, the numbers differ a little.'
      },
      {
        title: 'Repair the programme page',
        intro: 'A small copy of the page in a frame 360 px wide. Push it sideways, let the script search, and repair one thing after another.',
        markup: `<div class="demo-controls ff-checks"><label><input type="checkbox" class="ff-table"> table in a scroll area</label><label><input type="checkbox" class="ff-img"> max-width: 100% on the plan</label><label><input type="checkbox" class="ff-min"> min-width: 0 on .info</label><label><input type="checkbox" class="ff-track"> minmax(0, 1fr) on .shows</label><label><input type="checkbox" class="ff-hyph"> hyphens: auto on the title</label><label><input type="checkbox" class="ff-line"> outline on everything</label></div>
          <div class="demo-stage"><div class="ff-out"><div class="ff-frame" tabindex="0" role="region" aria-label="The programme page"><div class="ff-page"><div class="ff-shows"><div class="ff-show"><div class="ff-pic"></div><div class="ff-info"><div class="ff-title" lang="de">Schattenfigurenwerkstatt</div><div>Saturday 14:00</div></div><div class="ff-book">Book</div></div></div><div class="ff-times"><table><tbody class="ff-body"></tbody></table></div><div class="ff-plan">Plan, 640 px</div></div></div></div><p>Width of the page: <strong class="ff-width"></strong> in a frame of 360 px. The script finds:</p><ul class="ff-found"></ul></div><p class="demo-readout ff-read" aria-live="polite"></p>`,
        css: '.demo-controls.ff-checks label{flex-direction:row;align-items:center;gap:6px}.ff-out{overflow-x:auto}.ff-frame{box-sizing:content-box;width:360px;overflow-x:auto;border:2px solid #8791a7;border-radius:10px}.ff-page{box-sizing:border-box;width:360px;padding:16px;font:16px/1.5 Arial,sans-serif;overflow-wrap:normal}.ff-shows{display:grid;margin-bottom:16px}.ff-show{display:flex;gap:12px;align-items:center}.ff-pic{flex:none;width:72px;height:56px;border-radius:6px;background:#0f766e}.ff-info{flex:1}.ff-title{font-weight:700;font-size:20px;line-height:1.3}.ff-book{flex:none;box-sizing:border-box;width:64.5px;padding:10px 0;text-align:center;border-radius:6px;background:#475569;color:#fff}.ff-times table{border-collapse:collapse;width:714px;margin:0;font-size:14px}.ff-times td{padding:8px;white-space:nowrap;border:1px solid #8791a7}.ff-plan{box-sizing:border-box;width:640px;height:70px;margin-top:16px;padding:20px;border-radius:6px;background:#1e3a5f;color:#fff}.ff-page.is-lined *{outline:1px solid #f87171}:root[data-theme="light"] .ff-plan{background:#dbeafe;color:#111827}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          [['Day', 'Old Dairy', 'Boat House', 'Market Tent', 'Library'], ['Saturday', '14:00 Workshop', '20:00 Night Heron', '15:00 Glove Puppets', '11:00 Paper Birds']].forEach(r => $('.ff-body').append(G.el('tr', {}, r.map(c => G.el('td', {}, c)))));
          function search() {
            const page = $('.ff-page'), left = page.getBoundingClientRect().left, found = [];
            const visit = el => {
              const right = Math.round(el.getBoundingClientRect().right - left);
              if (right > 360) { found.push((el.className ? '.' + el.className.replace('ff-', '') : el.localName) + ' ends at ' + right); return; }
              if (getComputedStyle(el).overflowX !== 'visible') return;
              [...el.children].forEach(visit);
            };
            [...page.children].forEach(visit); return found;
          }
          function draw() {
            $('.ff-times').style.overflowX = on('.ff-table') ? 'auto' : ''; $('.ff-plan').style.maxWidth = on('.ff-img') ? '100%' : '';
            $('.ff-info').style.minWidth = on('.ff-min') ? '0' : ''; $('.ff-shows').style.gridTemplateColumns = on('.ff-track') ? 'minmax(0, 1fr)' : '';
            $('.ff-title').style.hyphens = on('.ff-hyph') ? 'auto' : ''; $('.ff-page').classList.toggle('is-lined', on('.ff-line'));
            const width = $('.ff-frame').scrollWidth, found = search(), title = $('.ff-title'), text = title.scrollWidth > Math.ceil(title.getBoundingClientRect().width);
            G.put($('.ff-width'), width + ' px'); G.put($('.ff-found'), found.length ? found.map(f => G.el('li', {}, f)) : G.el('li', {}, 'no box'));
            G.put($('.ff-read'), found.length ? 'Too wide by ' + (width - 360) + ' px. The widest thing decides, so repair it and look again.' : text ? 'All boxes fit. But the title runs over the link: it needs a rule for the text.' : 'Box and text fit. Now it can go online.');
          }
          root.querySelectorAll('.ff-checks input').forEach(i => i.addEventListener('change', draw)); draw();
        },
        read: 'Tick the boxes from left to right and watch the width: 730, 656, 417, 417, 360. Then begin again, with `minmax(0, 1fr)` but without `min-width: 0`: now the link alone sticks out of the row. The search is the one from the first walk, without the part for texts.'
      }
    ],
    mistakes: [
      { wrong: '`flex: 1` makes the item as narrow as necessary.', right: 'Only down to its content. The text box also needs `min-width: 0`.' },
      { wrong: 'I set `min-width: 0` and nothing changed, so that was not the cause.', right: 'It may be right and not enough. Each flex or grid item above has the same minimum.' },
      { wrong: '`1fr 1fr` gives two equal columns.', right: 'Each is at least as wide as its longest word. Write `repeat(2, minmax(0, 1fr))`.' },
      { wrong: '`overflow-wrap: break-word` and `anywhere` are the same.', right: 'They break in the same way, but only `anywhere` makes the min-content width small.' },
      { wrong: '`overflow-x: hidden` on `html, body` solves it for the whole page.', right: 'Content is cut off, sticky fails, and your measurement no longer sees the problem.' },
      { wrong: 'The table must fit, so I make the text in it smaller.', right: 'Give it an area that scrolls, with a name and `tabindex="0"`.' },
      { wrong: 'It fits on my phone, so we are done.', right: 'Test at 320 px, with large default text, with long words, and keep an automatic test.' }
    ],
    say: [
      'First I measure. At 360 pixels I compare scrollWidth with clientWidth, and a short script reports the first box on the way down whose right edge lies outside. I know that it misses pseudo-elements.',
      'If the cause is a flex or grid item, I think of the automatic minimum size. An item does not get narrower than its longest word, unless it is a scroll container or has min-width 0. In a grid the same is hidden in 1fr, which means minmax of auto and 1fr. In nested layouts, each level needs the permission.',
      'Then I decide about the content. Text may wrap or be divided with hyphens. Pictures get a max-width. A table may scroll in an area of its own that the keyboard can reach.',
      'I do not hide the overflow, because that breaks sticky and focus. In the end I write a browser test at 320 pixels, which is also what WCAG asks for.'
    ],
    follow: [
      ['Why did the CSS working group choose this default, if it causes so much trouble?', 'Without it, a row with too little room would press each item down to nothing, and texts would lie on top of each other. Now content stays readable, and a mistake is visible.'],
      ['`min-width: 0` or `overflow: hidden` on the item: which one?', '`min-width: 0`, because it says exactly what I mean. `overflow: hidden` has the same effect on the minimum, but it also cuts focus outlines, menus and shadows, and makes a scroll container.'],
      ['When is `overflow: clip` a good choice?', 'For decoration that sticks out on purpose, such as a turned puppet at the edge of a header. It cuts without creating a scroll container, so sticky goes on working.'],
      ['Should a wide table become a list of cards on a phone?', 'It depends on what people do with it. To compare stages and times, they need the columns, so I let it scroll and fix the first column with sticky. To look up one show, cards are easier.'],
      ['How would you find such a problem in production?', 'I would let a small part of the visitors report the difference between `scrollWidth` and `clientWidth`, with the window width and the page.']
    ],
    quiz: [
      ['A flex item has `overflow: clip` and contains a long word. Can it become narrower than the word?', 'No. `clip` creates no scroll container, so the automatic minimum still applies.'],
      ['The text box has `flex: 0 0 100px` and a word of 240 px. How wide is it?', '240 px. `flex-basis` does not limit the automatic minimum. `width: 100px` with a flex-basis of `auto` would.'],
      ['`.list` is `display: grid` without columns. A child contains a `pre` with `overflow: auto`. The page is still too wide. Why?', 'The `pre` is not the grid item. The child around it has the automatic minimum, and the implicit column is `auto`. Write `grid-template-columns: minmax(0, 1fr)`.'],
      ['Why does `minmax(20rem, 1fr)` fail for a reader with a default text size of 32 px on a phone?', '20rem are then 640 px, and the minimum of a track is not reduced. Use `min(100%, 20rem)`.'],
      ['The page test compares `scrollWidth` with `innerWidth` and is green in the phone emulation. The page slides. What is wrong?', 'The emulated phone zooms out, so `innerWidth` grows with the content. Compare with `document.documentElement.clientWidth`.'],
      ['A sticky heading no longer sticks since somebody wrote `overflow-x: hidden` on its `main` element. Why?', 'The `main` became a scroll container, also vertically. The heading sticks to it and no longer to the window.'],
      ['A picture has `max-width: 100%` and is a direct flex item beside a text. The row is still too wide. What is missing?', '`min-width: 0`. The 100% are the whole row, and the automatic minimum keeps the picture from making room for the text.']
    ],
    takeaways: [
      'Measure first: `scrollWidth` against `clientWidth`, then the first box whose right edge lies outside.',
      'The page is as wide as its widest part. After each repair, look for the next.',
      'Flex and grid items do not go below their content, unless they are scroll containers or have `min-width: 0`.',
      'In nested layouts, every flex or grid level up to the page must allow the shrinking.',
      '`1fr` has a minimum of `auto`. Equal columns need `minmax(0, 1fr)`, and cards `minmax(min(100%, 16rem), 1fr)`.',
      '`anywhere` lowers the min-content width, `break-word` does not. Hyphens need the right `lang`.',
      'Wide tables scroll in a named area that the keyboard can reach. Hiding is for decoration only.',
      'Test at 320 px in a real browser: that is 1280 px at 400% zoom.'
    ],
    related: ['flexbox-grid-centering', 'container-queries-product-card', 'flex-sizing-intrinsic-subgrid', 'box-model', 'mobile-first-media-queries'],
    staff: [
      'Treat 320 px without sideways scrolling as a requirement (WCAG 1.4.10), with an exception only for tables, maps and the like.',
      'Put `minmax(0, 1fr)` and `min-width: 0` into shared layout components, and not on `*`.',
      'Test several narrow widths in a real browser. A desktop width proves nothing.',
      'Use long foreign words and pasted addresses in component examples.'
    ],
    sources: [
      ['CSS Flexible Box Layout: Automatic minimum size of flex items', 'https://www.w3.org/TR/css-flexbox-1/#min-size-auto'],
      ['CSS Grid Layout: Automatic minimum size of grid items', 'https://www.w3.org/TR/css-grid-1/#min-size-auto'],
      ['CSS Text: overflow-wrap', 'https://www.w3.org/TR/css-text-3/#overflow-wrap-property'],
      ['CSS Values: viewport units and scrollbars', 'https://drafts.csswg.org/css-values-4/#large-viewport-size'],
      ['MDN: overflow', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow'],
      ['MDN: hyphens', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/hyphens'],
      ['Chrome DevTools: Badges reference', 'https://developer.chrome.com/docs/devtools/elements/badges'],
      ['Chrome: Keyboard focusable scrollers', 'https://developer.chrome.com/blog/keyboard-focusable-scrollers'],
      ['web.dev: Ten modern layouts in one line of CSS', 'https://web.dev/articles/one-line-layouts'],
      ['W3C WAI: Understanding reflow (1.4.10)', 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html']
    ],
    portal: {
      good: [
        'Find the first box whose right edge lies outside `documentElement.clientWidth`. Flex items and `1fr` tracks have an automatic minimum of their content, and every nested level must give it up with `min-width: 0` or `minmax(0, 1fr)`.',
        'Then decide about the content: hyphens or `overflow-wrap`, `max-width: 100%`, or a named scroll area for tables. Do not hide it, and test at 320 px.'
      ],
      code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: ".shows {\n  display: grid; gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));\n}\n.info { flex: 1; min-width: 0; overflow-wrap: break-word; }\n.times { overflow-x: auto; } /* tabindex=\"0\" role=\"region\" aria-label */" }
    }
  });
})();
