(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The kiosk toolbar, drawn at one unit for each CSS pixel, starting at x 60.
  const bar = R(60, 62, 600, 72, 'f-none');
  const it = (x, w, c, a, b) => B(60 + x, 70, w, 56, c, [a, 'd-bold'], [b, M]);
  const gap = x => R(60 + x, 70, 12, 56, 'f-grey');

  registerGuide('css-layout', {
    schema: 2,
    id: 'css-layout', track: 'web', order: 6, level: 'Easy',
    title: 'CSS layout: normal flow, position, Flexbox and Grid',
    concepts: ['css', 'layout', 'responsive'],
    verified: '2026-12-24',
    goal: 'A campsite has a touch screen kiosk by the gate. Its page shows a notice board, a row of buttons and a map of the pitches. On the kiosk it looks fine, until a wide map pushes half of the screen out of sight. By the end of this guide you will know how the browser places boxes by itself, what each value of `position` does, how Flexbox and Grid share out space, and how to make one page work on a phone and on the kiosk.',
    question: ['CSS layout: normal flow, position, Flexbox and Grid.'],
    ask: [
      'What is **normal flow**, and how do block and inline boxes differ?',
      'What do the five values of `position` do, and what is a **containing block**?',
      'How does **Flexbox** share out space, and when is **Grid** the better choice?',
      'How does a page adapt to the size of the screen, or of the space it is in?'
    ],
    plain: 'A page is made of boxes. Who decides where each box goes and how wide it is, what happens when there is too much or too little room, and how can one page suit a small phone and a wide screen?',
    expects: [
      'That you start from **normal flow**, and add other tools only where it is not enough.',
      'That you can say which box an `absolute` element is placed against.',
      'That you can explain `flex-grow`, `flex-shrink` and `flex-basis` with numbers.',
      'That you pick Flexbox for **one line** of items and Grid for **rows and columns** together.',
      'That you know why a flex item can refuse to become narrower, and how to allow it.'
    ],
    words: [
      ['Layout', 'Working out the size and the place of every box on the page.'],
      ['Normal flow', 'The way the browser places boxes when you ask for nothing special.'],
      ['Block box', 'A box that starts on a new line and, by default, is as wide as the space it is in. A heading or a paragraph makes one.'],
      ['Inline box', 'A box that sits inside a line of text, such as a link or `<span>`. It can break across lines.'],
      ['Containing block', 'The rectangle that an element is measured and placed against.'],
      ['Positioned element', 'An element whose `position` is anything other than `static`.'],
      ['Flex container', 'An element with `display: flex`. Its children are **flex items**.'],
      ['Main axis', 'The direction in which flex items are lined up. In a `row` it runs across.'],
      ['Cross axis', 'The direction at right angles to the main axis.'],
      ['Flex basis', 'The starting size of a flex item, before spare space is shared out.'],
      ['Track', 'One column or one row of a grid.'],
      ['fr', 'A grid unit meaning one share of the space that is left over.'],
      ['Media query', 'CSS that applies only when the screen or window matches a condition, such as a minimum width.'],
      ['Container query', 'CSS that applies only when a chosen parent element matches a condition.']
    ],
    prereqs: [['css-basics', 'selectors, units and the box model'], ['html-basics', 'elements and how they nest'], ['devtools', 'inspecting a box on the page']],
    analogy: {
      title: 'the board in the campsite office',
      paras: [
        'The warden writes a list on a sheet of paper. She does not plan where each line goes. Words run along a line, and a new item starts underneath. This is **normal flow**, and for most text it is exactly right. Sometimes she sticks a small red dot on the corner of one card. The dot is placed by measuring from that card, not from the wall. That is **absolute positioning**.',
        'For the leaflets she has a single shelf. She decides which leaflets get the spare room and which give some up when the shelf is crowded. That is **Flexbox**: one line, shared out. For the big board she draws columns and rows first, and then pins each card into the squares. That is **Grid**. The fix for a crowded board is rarely to measure every card by hand. It is to tell the board its rules.'
      ]
    },
    figures: [
      {
        id: 'flow', viewBox: '0 0 720 250', title: 'Normal flow: blocks stack, inline boxes follow the text',
        desc: 'On the left a heading block with a bottom margin of 24 pixels and a paragraph block with a top margin of 16 pixels. The space between them is one gap of 24 pixels, not 40. On the right a paragraph in which the words run along lines and a highlighted link breaks across two lines.',
        caption: 'Blocks **stack downwards**, and their vertical margins **merge**. Inline boxes run along the line and wrap with the text.',
        svg: `${T(170, 24, 'block boxes', 'd-title d-mid')}${B(30, 40, 280, 44, 'f-blue', ['h2  margin-bottom: 24px', M])}${R(30, 84, 280, 24, 'f-yellow')}${T(170, 101, 'one gap of 24px', 'd-mid d-small')}${B(30, 108, 280, 60, 'f-green', ['p  margin-top: 16px', M])}${T(170, 196, '24 and 16 merge into 24, not 40', 'd-dim d-mid')}
          ${T(540, 24, 'inline boxes', 'd-title d-mid')}${R(390, 40, 300, 128, 'f-none')}${T(404, 70, 'Quiet hours start at ten.', M)}${T(404, 102, 'Please read the', M)}${R(534, 86, 112, 22, 'f-yellow')}${T(538, 102, 'full list of', M)}${R(400, 118, 112, 22, 'f-yellow')}${T(404, 134, 'site rules', M)}${T(518, 134, 'at the gate.', M)}${T(540, 196, 'the link (shaded) breaks with the line', 'd-dim d-mid')}
          ${T(360, 232, 'a sketch, not to scale', S + ' d-mid')}`
      },
      {
        id: 'badge', viewBox: '0 0 720 340', title: 'Where the New badge is measured from',
        desc: 'A notice card 256 pixels wide with a border of 2 pixels and padding of 16 pixels, drawn at twice the size. The card has position relative. A badge 48 by 20 pixels has position absolute, top 8 and right 8. It is measured from the inner edge of the border, so its left side is 198 pixels from the outer left side of the card.',
        caption: 'An absolute box is measured from the **padding box** of the nearest positioned ancestor, here the card. The drawing is at **twice** the real size.',
        svg: `${T(356, 24, 'article.card  { position: relative }   width 256px', 'd-mono d-mid')}${R(100, 56, 512, 210, 'f-grey')}${R(104, 60, 504, 202, 'f-blue')}${R(136, 92, 440, 138, 'f-none')}${T(150, 122, 'Quiet hours', 'd-title')}${T(150, 160, 'From 22:00 to 07:00.')}${T(150, 214, 'content box (inside 16px of padding)', S)}
          ${B(496, 76, 96, 40, 'f-red', ['New', 'd-bold'])}${L('M544 60 V76', ' d-dash')}${T(620, 72, 'top: 8px', M)}${L('M592 96 H608', ' d-dash')}${T(620, 102, 'right: 8px', M)}
          ${A('M100 290 H492')}${L('M496 116 V298', ' d-dash')}${T(296, 314, '198px from the card\'s outer left side', 'd-mid')}`
      },
      {
        id: 'push', viewBox: '0 0 720 290', title: 'The map that pushed the row too wide',
        desc: 'Two rows drawn at one unit for each pixel, each in a container 600 pixels wide. In the first, the Today column is 200 pixels, the gap 16 pixels and the site map item 480 pixels, because it refuses to be narrower than its picture. The total is 696 pixels, so 96 pixels stick out. In the second, with min-width 0, the item is 384 pixels and the row fits.',
        caption: 'A flex item will not shrink below its content unless you write **`min-width: 0`** or let it scroll.',
        svg: `${T(12, 24, 'by default: the item is as wide as its 480px map', 'd-bad')}${B(12, 40, 200, 56, 'f-grey', ['Today 200', M])}${B(228, 40, 480, 56, 'f-red', ['site map 480', M])}${L('M612 32 V120', ' d-dash')}${T(660, 116, '96 too far', 'd-bad d-mid')}
          ${T(12, 156, 'with min-width: 0 and overflow: auto', 'd-good')}${B(12, 172, 200, 56, 'f-grey', ['Today 200', M])}${B(228, 172, 384, 56, 'f-green', ['site map 384', M], ['map scrolls inside', S])}${L('M612 164 V244', ' d-dash')}
          ${T(312, 264, 'container: 600px  =  200 + 16 gap + 384', 'd-mono d-mid')}`
      },
      {
        id: 'tracks', viewBox: '0 0 720 210', title: 'Three columns: 200px, 1fr and 2fr',
        desc: 'A grid 800 pixels wide with a gap of 12 pixels, drawn to scale. The first column is fixed at 200 pixels. The two gaps take 24 pixels. The 576 pixels left are three shares of 192. The 1fr column gets 192 pixels and the 2fr column gets 384 pixels.',
        caption: 'Fixed sizes and gaps come off **first**. The `fr` tracks share **what is left**.',
        svg: `${T(360, 24, '.home  width 800px, gap 12px  (drawn to scale)', 'd-mono d-mid')}${B(20, 40, 170, 80, 'f-grey', ['Menu', 'd-bold'], ['200px', M])}${B(200.2, 40, 163.2, 80, 'f-blue', ['Tonight', 'd-bold'], ['1fr = 192', M])}${B(373.6, 40, 326.4, 80, 'f-green', ['Site map', 'd-bold'], ['2fr = 384', M])}
          ${T(360, 156, '800 - 200 - 12 - 12 = 576 left over', 'd-mono d-mid')}${T(360, 184, '576 / 3 shares = 192 for each share', 'd-mono d-mid')}`
      },
      {
        id: 'autofit', viewBox: '0 0 720 300', title: 'The same board rule at four widths',
        desc: 'Bars drawn to scale show the columns made by repeat auto-fit with minmax 220 pixels and 1fr and a gap of 16. At 360 pixels there is one column of 360. At 600 there are two of 292. At 800 there are three of 256. At 960 there are four of 228.',
        caption: 'One line of CSS gives **1, 2, 3 or 4 columns**, with no media query.',
        svg: `${T(360, 22, 'repeat(auto-fit, minmax(220px, 1fr)), gap 16px', 'd-mono d-mid')}${[[360, 1, 360, 'phone'], [600, 2, 292, ''], [800, 3, 256, 'kiosk'], [960, 4, 228, '']].map(([w, n, c, name], i) => { const y = 40 + i * 60, k = 0.6; return T(10, y + 26, w + 'px', 'd-bold') + (name ? T(64, y + 26, name, S) : '') + Array.from({ length: n }, (_, j) => B(120 + j * (c + 16) * k, y, c * k, 42, 'f-blue', [String(c), M])).join(''); }).join('')}
          ${T(360, 290, 'columns = whole part of (width + 16) / (220 + 16)', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'share', viewBox: '0 0 720 210', title: 'How the toolbar shares out 600 pixels',
      desc: 'Seven frames, drawn at one unit for each pixel. A row 600 pixels wide holds Map with flex 0 0 120px, Search with flex 2 1 100px and Help with flex 1 1 80px, with gaps of 12 pixels. The bases add up to 300, the gaps to 24, leaving 276. The grow values add up to 3, so one share is 92. Map stays at 120, Search becomes 284 and Help 172. The sum with gaps is 600.',
      svg: `${T(360, 24, '.bar  { display: flex; gap: 12px; width: 600px }', 'd-mono d-mid')}${bar}
        <g class="step-frame" data-caption="Step 1: the row is 600px wide. It has three items to place, and two gaps of 12px between them.">${T(360, 104, '600px of space', 'd-dim d-mid')}${T(360, 172, 'Map: flex 0 0 120px    Search: flex 2 1 100px    Help: flex 1 1 80px', M + ' d-mid d-small')}</g>
        <g class="step-frame" data-caption="Step 2: each item starts at its flex-basis: 120px, 100px and 80px. That is 300px together.">${it(0, 120, 'f-grey', 'Map', '120')}${it(120, 100, 'f-blue', 'Search', '100')}${it(220, 80, 'f-yellow', 'Help', '80')}${T(360, 172, '120 + 100 + 80 = 300', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 3: the two gaps take 24px. Now 324px of the row are used.">${it(0, 120, 'f-grey', 'Map', '120')}${gap(120)}${it(132, 100, 'f-blue', 'Search', '100')}${gap(232)}${it(244, 80, 'f-yellow', 'Help', '80')}${T(360, 172, '300 + 12 + 12 = 324 used', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 4: what is left over is the free space: 600 minus 324 is 276px.">${it(0, 120, 'f-grey', 'Map', '120')}${gap(120)}${it(132, 100, 'f-blue', 'Search', '100')}${gap(232)}${it(244, 80, 'f-yellow', 'Help', '80')}${B(384, 70, 276, 56, 'f-green', ['free: 276', M])}${T(360, 172, '600 - 324 = 276 free', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 5: the grow values are 0, 2 and 1. They add up to 3, so one share of the free space is 276 divided by 3, which is 92px.">${it(0, 120, 'f-grey', 'Map', 'grow 0')}${gap(120)}${it(132, 100, 'f-blue', 'Search', 'grow 2')}${gap(232)}${it(244, 80, 'f-yellow', 'Help', 'grow 1')}${[0, 1, 2].map(i => B(384 + i * 92, 70, 92, 56, 'f-green', ['92', M])).join('')}${T(360, 172, '276 / (0 + 2 + 1) = 92 per share', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 6: Map gets no share. Search gets two shares, 184px, and becomes 284px. Help gets one share, 92px, and becomes 172px.">${it(0, 120, 'f-grey', 'Map', '120')}${gap(120)}${it(132, 284, 'f-blue', 'Search', '100 + 184 = 284')}${gap(416)}${it(428, 172, 'f-yellow', 'Help', '80 + 92 = 172')}${T(360, 172, 'spare space is added on top of the basis', 'd-dim d-mid')}</g>
        <g class="step-frame" data-caption="Step 7: check the sum: 120 plus 12 plus 284 plus 12 plus 172 is 600px. The row is exactly full.">${it(0, 120, 'f-grey', 'Map', '120')}${gap(120)}${it(132, 284, 'f-blue', 'Search', '284')}${gap(416)}${it(428, 172, 'f-yellow', 'Help', '172')}${T(360, 172, '120 + 12 + 284 + 12 + 172 = 600', 'd-mono d-mid d-good')}</g>`
    }],
    bigPicture: [
      'A real page mixes several layout systems: normal flow for text, Grid for the main areas, Flexbox for a row of buttons and `position` for things that float.',
      { figure: 'flow' },
      'This guide follows the kiosk of **Willow Bank Campsite**. Its screen is 800px wide. The page has a header, a toolbar with Map, Search and Help, a notice board, and below it a menu, tonight\'s events and a map of the pitches.'
    ],
    stepsIntro: ['We build the kiosk page from the simplest tool to the richest one. The numbers assume `box-sizing: border-box` and no body margin.'],
    steps: [
      {
        title: 'let normal flow do the easy work',
        body: [
          'If you write HTML and no layout CSS at all, you already get a readable page. This is **normal flow**. There are two main kinds of box in it.',
          'A **block** box begins on a new line. Its width is, by default, all the width of its containing block. Headings, paragraphs, lists and `div` elements are blocks. They stack from top to bottom in the order of the HTML.',
          'An **inline** box sits in a line of text. Links, `strong` and `span` are inline. When the line is full, an inline box simply continues on the next line. `width` and `height` have no effect on such a box, and neither do top and bottom margins. Padding does apply, but it does not push the lines apart. If you want a box that sits in a line **and** obeys a width, use `display: inline-block`.',
          'One surprise: the vertical margins of blocks that follow each other **merge**. The kiosk heading has `margin-bottom: 24px` and the paragraph under it has `margin-top: 16px`. The space between them is 24px, the larger one, and not 40px. Flex and grid items do not merge their margins.',
          'To centre a block that has a width, write `margin-inline: auto`. The browser splits the spare width between the left and right sides.'
        ]
      },
      {
        title: 'move a box with position, and know what it is measured from',
        body: [
          '`position` takes a box out of its usual place, or lets it stay and then nudges it. The offsets `top`, `right`, `bottom` and `left` say by how much. There are five values.',
          { table: { title: 'The five values of position', head: ['Value', 'Keeps its space in the flow?', 'Offsets are measured from', 'On the kiosk'], rows: [['`static` (default)', 'yes', 'offsets are ignored', 'almost everything'], ['`relative`', 'yes', 'its own normal place', 'the card, to hold its badge'], ['`absolute`', 'no', 'nearest positioned ancestor', 'the New badge'], ['`fixed`', 'no', 'the window (viewport)', 'Call the warden'], ['`sticky`', 'yes', 'the edge of its scrolling area', 'the header']] } },
          'The **containing block** of an absolute element is the padding box of its nearest ancestor that is positioned. The padding box is the area inside the border. If no ancestor is positioned, the element is placed against the first screenful of the page, called the initial containing block. So a badge flies off to the corner of the page when you forget `position: relative` on the card.',
          { figure: 'badge' },
          'A `fixed` element is measured from the window and stays put while you scroll. There is a trap here. If an ancestor has a `transform`, a `filter` or a few other properties, that ancestor becomes the containing block, and your "fixed" button scrolls away with it.',
          'A `sticky` element behaves like a relative one until you scroll it to the offset you gave, such as `top: 0`. Then it stays there. It needs an offset, or nothing happens. It can never leave its parent: when the parent scrolls out of view, the sticky element goes with it. It sticks inside the nearest ancestor that scrolls, and an ancestor with `overflow: hidden` counts as one.',
          'Where boxes overlap, `z-index` decides which is in front.'
        ]
      },
      {
        title: 'line items up with Flexbox',
        body: [
          'Write `display: flex` on a parent, and its children become **flex items** in one line. By default the line is a row. The **main axis** is the direction of the line. The **cross axis** is at right angles to it. With `flex-direction: column` the two swap.',
          '`justify-content` shares out spare room along the main axis: for example `flex-start`, `center` or `space-between`. `align-items` places the items on the cross axis. Its default behaves as `stretch`, so items in a row are all as tall as the tallest one. `gap` puts a fixed space between items, without any margins at the ends.',
          'To centre one thing in both directions, the warden needs two lines on the parent besides `display: flex`: `justify-content: center` and `align-items: center`. The grid version is shorter: `display: grid; place-items: center`. Both need a parent with some height.',
          'With `flex-wrap: wrap`, items that do not fit move to a new line, and each line shares out its own space.'
        ]
      },
      {
        title: 'share out space with basis, grow and shrink',
        body: [
          'Three numbers decide how wide a flex item ends up. `flex-basis` is where it **starts**. `flex-grow` says how large a share of **spare** room it takes. `flex-shrink` says how much it gives up when there is **too little**. The short form `flex: 2 1 100px` sets grow, shrink and basis in that order.',
          'The kiosk toolbar is 600px wide, with a gap of 12px. Map has `flex: 0 0 120px`, so it never changes. Search has `flex: 2 1 100px` and Help has `flex: 1 1 80px`. Step through the sum.',
          { stepper: 'share' },
          'Grow does not mean "twice as wide". Search is not twice as wide as Help: it is 284px against 172px. It gets twice as much of the **spare** room.',
          'Now the opposite case. Two buttons sit in a row of 400px with a gap of 20px. "Book a shower" has `flex: 0 1 300px` and "Report a problem" has `flex: 0 1 200px`. They want 300 + 200 + 20 = 520px, which is 120px too much. Shrinking is weighted by **shrink times basis**: 1 × 300 and 1 × 200. So the first gives up 120 × 300 / 500 = 72px and the second 48px. They end up 228px and 152px wide.',
          'You will meet these shortcuts in other people\'s code.',
          { table: { title: 'Common flex values', head: ['You write', 'It means', 'Effect'], rows: [['nothing (`initial`)', '`0 1 auto`', 'as wide as its content, can shrink, does not grow'], ['`flex: 1`', '`1 1 0%`', 'starts from zero, so equal items get equal widths'], ['`flex: auto`', '`1 1 auto`', 'starts from its content, then grows or shrinks'], ['`flex: none`', '`0 0 auto`', 'never grows, never shrinks']] } }
        ]
      },
      {
        title: 'stop an item from refusing to shrink',
        body: [
          'Below the board, the warden tried a row first: a Today column of `flex: 0 0 200px`, a gap of 16px and the site map with `flex: 1 1 0`, in a row of 600px. The map is a drawing 480px wide. She expected the map item to get 600 - 200 - 16 = 384px. It became 480px, and the row stuck out by 96px.',
          'The reason is `min-width`. For a flex item its default is `auto`, and that means: no narrower than the smallest size of the content. A long word, a wide table, an image or an unbroken web address all set this floor. `flex-shrink` cannot go below it.',
          { figure: 'push' },
          'The fix is one of two lines on the **item**. `min-width: 0` removes the floor. Or `overflow: auto` (or `hidden`), which makes the item a scroll container, and then the automatic floor is zero as well. With only `min-width: 0`, the item is 384px but the drawing still sticks out of it, so use both when the content should scroll.',
          { callout: { kind: 'warn', paras: ['Grid items have the same automatic floor. A `1fr` column is really `minmax(auto, 1fr)`, so wide content can stretch it. `minmax(0, 1fr)` stops that.'] } },
          'This often causes a page to scroll sideways on a phone. In the developer tools, find the box that is wider than its parent.'
        ]
      },
      {
        title: 'draw rows and columns with Grid',
        body: [
          'With `display: grid` you describe the **tracks** first, and the children then fill the cells in order. `grid-template-columns: 200px 1fr 2fr` makes three columns. An `fr` is one share of the space that is left after the fixed tracks and the gaps.',
          'The lower part of the kiosk page uses exactly this. It is 800px wide with `gap: 12px`. The menu takes 200px, the two gaps take 24px, and 576px remain. There are 3 shares of 192px, so Tonight is 192px and the site map is 384px.',
          { figure: 'tracks' },
          'Rows are usually left to the browser: it adds them as needed, each as tall as its tallest item. You can place an item by hand with lines, such as `grid-column: 1 / -1` to stretch across all columns.',
          'For a board of many equal cards, use `repeat(auto-fit, minmax(220px, 1fr))`. Read it as: make as many columns as fit, each at least 220px, and share the rest equally. On the 800px kiosk that gives 3 columns of 256px.',
          { figure: 'autofit' },
          'There are two words to choose from. With `auto-fill`, empty columns stay. With `auto-fit`, empty columns collapse to nothing and the cards stretch. With only 2 notices on the 800px screen, `auto-fill` gives two cards of 256px and a hole, while `auto-fit` gives two cards of 392px.',
          'One weakness: if the space is narrower than 220px, the single column still insists on 220px. `minmax(min(220px, 100%), 1fr)` avoids that.'
        ]
      },
      {
        title: 'adapt to the screen and to the space',
        body: [
          'First, tell the phone not to pretend it is a desktop: `<meta name="viewport" content="width=device-width, initial-scale=1">` in the head. Without it, a phone lays the page out on a wide imaginary screen and then shrinks the picture.',
          'A **media query** asks about the window. The kiosk page starts with one column, which suits a phone, and then adds the three columns for wide screens: `@media (min-width: 700px) { .home { grid-template-columns: 200px 1fr 2fr; } }`.',
          'A media query cannot know how wide one **part** of the page is. A notice card is 256px wide on the 800px kiosk but 360px wide on a 360px phone, because the phone has one column. So the bigger screen has the narrower card. A **container query** asks the right question. You mark a parent with `container-type: inline-size`, and then write `@container (min-width: 300px)`. A container cannot query itself, so the kiosk wraps each card in a slot and the slot is the container.',
          'With that rule, a card of 360px or 392px puts the big time beside the text, and a card of 256px or 292px stacks them.',
          { callout: { kind: 'version', paras: ['Flexbox, Grid and `gap` have been safe to use for years. Container size queries have been widely available in current browsers since August 2025. Check older devices, such as an old kiosk that is never updated.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which tool? A short order of questions' },
      { ordered: ['Is it text and headings that should just follow each other? Leave it in normal flow.', 'One row or one column of items whose sizes come from their content? Flexbox.', 'Rows and columns that must line up with each other? Grid.', 'One thing that must sit on top of another, or stay on screen? `position`.', 'Does the answer depend on the room available? Add a container query for a part of the page, or a media query for the whole window.'] }
    ],
    staffIntro: 'A stronger answer adds four points about layouts that still work after the content changes.',
    staffPoints: [
      { title: 'Let content size things', body: [
        'A fixed `height` on a card is a bug waiting for a longer notice. Prefer `min-height`, and let rows grow. Widths such as `minmax()` and `max-width: 100%` state a range, so the browser can adapt.'
      ] },
      { title: 'Keep the order of the HTML', body: [
        '`order`, `flex-direction: row-reverse` and grid placement change what you **see**. In general they do not change the order in which a screen reader reads or the Tab key moves. A keyboard user then jumps about the screen. Write the HTML in reading order.'
      ] },
      { title: 'Watch what sticks and floats', body: [
        'A sticky header and a fixed button cover part of the page. On a small screen they can cover most of it, or hide the field that has keyboard focus.',
        { callout: { kind: 'staff', paras: ['Add `scroll-padding-top` equal to the header height to the scrolling element, so that a jump to a link or a focused field does not end up hidden underneath.'] } }
      ] },
      { title: 'Choose queries by ownership', body: [
        'The page owns the big areas, so media queries fit them. A reusable card does not know where it will be placed, so it should ask its container, at the cost of an extra wrapper.'
      ] }
    ],
    walks: [
      { label: 'kiosk.html: the parts of the home screen', lang: 'html',
        code: `<!-- kiosk.html: the home screen of the Willow Bank Campsite kiosk -->
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="place.css">
<link rel="stylesheet" href="rows.css">
<link rel="stylesheet" href="board.css">
<header class="top">Willow Bank Campsite. Reception closes at 18:00.</header>
<nav class="bar">
  <a class="map" href="#map">Map</a>
  <input class="search" type="search" aria-label="Search notices">
  <a class="help" href="#help">Help</a>
</nav>
<div class="pair"><a class="shower" href="#shower">Book a shower</a><a class="report" href="#report">Report a problem</a></div>
<ul class="board">
  <li class="slot"><article class="card"><span class="badge">New</span>
    <p class="when">22:00</p><p>Quiet hours start.</p></article></li>
  <li class="slot"><article class="card">
    <p class="when">19:00</p><p>Campfire in field B.</p></article></li>
  <li class="slot"><article class="card">
    <p class="when">08:00</p><p>The shop opens.</p></article></li>
</ul>
<div class="home">
  <nav class="menu">Menu</nav>
  <section class="tonight">Tonight</section>
  <section class="site"><img src="pitches.svg" alt="Map of the pitches"></section>
</div>
<button class="warden" type="button">Call the warden</button>`,
        notes: [
          'The HTML is written in reading order: header, tools, notices, the lower part and the help button. No layout is described here.',
          'Each card sits inside a `li` with class `slot`. The slot is there so that the card can ask how much room it has.'
        ] },
      { label: 'place.css: the header, the badge and the warden button', lang: 'css',
        code: `/* place.css: the three positioned things on the kiosk */
*, *::before, *::after { box-sizing: border-box; }
body    { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; }

.top    { position: sticky; top: 0; height: 48px; padding: 12px 16px;
          background: Canvas; z-index: 1; }
.card   { position: relative; padding: 16px; border: 2px solid; }
.badge  { position: absolute; top: 8px; right: 8px;
          width: 48px; height: 20px; font-size: 12px; line-height: 20px;
          text-align: center; background: firebrick; color: white; }
.warden { position: fixed; right: 16px; bottom: 16px; }`,
        notes: [
          'The header stays at the top once you scroll. `background: Canvas` is the page\'s own background colour, so notices do not show through it, and `z-index: 1` keeps it above the positioned cards.',
          'The card is `relative` without any offset. Its only job is to be the containing block of the badge. On a card 256px wide, the badge starts 198px from the card\'s left side.'
        ] },
      { label: 'rows.css: the toolbar, the two buttons and the map row', lang: 'css',
        code: `/* rows.css: every one of these is a single line, so Flexbox */
.bar     { display: flex; gap: 12px; width: 600px; max-width: 100%; }
.map     { flex: 0 0 120px; }
.search  { flex: 2 1 100px; min-width: 0; }
.help    { flex: 1 1 80px; }

.pair    { display: flex; gap: 20px; width: 400px; max-width: 100%; }
.shower  { flex: 0 1 300px; }   /* ends at 228px */
.report  { flex: 0 1 200px; }   /* ends at 152px */

/* the map row the warden tried before the grid */
.row     { display: flex; gap: 16px; width: 600px; }
.today   { flex: 0 0 200px; }
.pitches { flex: 1 1 0; min-width: 0; overflow: auto; }
.plan    { width: 480px; }`,
        notes: [
          'At 600px the toolbar gives Map 120px, Search 284px and Help 172px. A form field has a width of its own built in, which counts as its content, so `min-width: 0` lets it shrink on a phone.',
          'The shrink sum uses the basis without padding and border. These two buttons have none, so the result is exactly 228px and 152px.',
          'Remove the last two declarations of `.pitches` and it becomes 480px wide again.'
        ] },
      { label: 'board.css: the grid, the board and the two kinds of query', lang: 'css',
        code: `/* board.css: rows and columns, so Grid */
.board { display: grid; gap: 16px; margin: 0; padding: 0; list-style: none;
         grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }

.slot  { container-type: inline-size; }
.card  { height: 100%; }
@container (min-width: 300px) {
  .card { display: flex; gap: 12px; }
}

.home  { display: grid; gap: 12px; }
.site img { max-width: 100%; }
@media (min-width: 700px) {
  .home { grid-template-columns: 200px 1fr 2fr; }
}`,
        notes: [
          'The board needs no query: the number of columns follows from the width. The card asks its slot whether there is room to put the time beside the text.',
          'The `.home` grid is one column until the window is 700px wide. At 800px its columns are 200px, 192px and 384px.',
          '`max-width: 100%` lets the map picture shrink with its column. Without it, a wide picture would stretch the `2fr` column.'
        ] }
    ],
    demos: [
      {
        title: 'Share out the toolbar',
        intro: 'This row is laid out by your browser with the same flex values as the kiosk. Change the width and the grow values, and read the widths it computed.',
        markup: `<div class="demo-controls"><label>Row width <select class="fl-w"><option value="600">600px</option><option value="480">480px</option><option value="360">360px</option><option value="300">300px</option></select></label><label>Search flex-grow <select class="fl-s"><option>2</option><option>1</option><option>0</option></select></label><label>Help flex-grow <select class="fl-h"><option>1</option><option>2</option><option>0</option></select></label></div>
          <div class="demo-stage"><div class="fl-row"><span class="fl-map">Map</span><span class="fl-search">Search</span><span class="fl-help">Help</span></div></div><p class="demo-readout fl-read" aria-live="polite"></p>`,
        css: '.fl-row{display:flex;gap:12px;font:14px system-ui,sans-serif;color:#111827}.fl-row span{display:block;padding:10px 0;text-align:center;min-width:0;border-radius:6px}.fl-map{flex:0 0 120px;background:#d1d5db}.fl-search{flex:2 1 100px;background:#bfdbfe}.fl-help{flex:1 1 80px;background:#fde68a}',
        js(root, G) {
          const $ = s => root.querySelector(s), fmt = n => Math.round(n * 100) / 100;
          function draw() {
            const w = Number($('.fl-w').value);
            $('.fl-row').style.width = w + 'px';
            $('.fl-search').style.flexGrow = $('.fl-s').value;
            $('.fl-help').style.flexGrow = $('.fl-h').value;
            const got = ['.fl-map', '.fl-search', '.fl-help'].map(s => fmt(parseFloat(getComputedStyle($(s)).width)));
            const free = w - 24 - 300;
            const note = free < 0 ? 'Too little room by ' + -free + 'px, so Search and Help shrink.'
              : $('.fl-s').value === '0' && $('.fl-h').value === '0' ? 'Free space ' + free + 'px, and nobody takes it.'
              : 'Free space ' + free + 'px, shared by the grow values.';
            G.put($('.fl-read'), 'Map ' + got[0] + 'px, Search ' + got[1] + 'px, Help ' + got[2] + 'px. ' + note);
          }
          ['.fl-w', '.fl-s', '.fl-h'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'At 600px with grow 2 and 1 you see 120, 284 and 172. Set both grow values to 1 and the 276px splits evenly: 238 and 218. Set both to 0 and the items stay at 100 and 80, leaving space at the end. Choose 300px: the row is 24px short, and Search gives up more than Help (to 86.67 and 69.33) because its basis is larger. Grow values then make no difference.'
      },
      {
        title: 'How many columns fit?',
        intro: 'A real grid with the rule of the notice board. Change the width, the number of notices and the keyword.',
        markup: `<div class="demo-controls"><label>Board width <select class="gr-w"><option value="360">360px</option><option value="600">600px</option><option value="800" selected>800px</option><option value="960">960px</option></select></label><label>Notices <select class="gr-n"><option>2</option><option selected>3</option><option>5</option></select></label><label>Keyword <select class="gr-k"><option>auto-fit</option><option>auto-fill</option></select></label></div>
          <div class="demo-stage"><div class="gr-board"></div></div><p class="demo-readout gr-read" aria-live="polite"></p>`,
        css: '.gr-board{display:grid;gap:16px;font:14px system-ui,sans-serif;color:#111827}.gr-board div{background:#bfdbfe;border-radius:6px;padding:12px 8px;text-align:center}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['Quiet hours', 'Campfire', 'Shop opens', 'Lost torch', 'Bin day'];
          function draw() {
            const board = $('.gr-board'), w = Number($('.gr-w').value), n = Number($('.gr-n').value);
            board.style.width = w + 'px';
            board.style.gridTemplateColumns = 'repeat(' + $('.gr-k').value + ', minmax(220px, 1fr))';
            G.put(board, ...names.slice(0, n).map(t => G.el('div', {}, t)));
            const tracks = getComputedStyle(board).gridTemplateColumns.split(' ').map(parseFloat);
            const used = tracks.filter(t => t > 0), card = Math.round(used[0] * 100) / 100;
            const empty = used.length - Math.min(used.length, n);
            G.put($('.gr-read'), used.length + (used.length === 1 ? ' column' : ' columns') + ' of ' + card + 'px. ' + (empty ? empty + ' of them empty.' : 'No empty column.'));
          }
          ['.gr-w', '.gr-n', '.gr-k'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'The board starts at 800px with 3 notices: 3 columns of 256px. Choose 2 notices: with `auto-fit` they stretch to 392px each, and with `auto-fill` they stay 256px with 1 empty column. At 960px with 3 notices, `auto-fill` keeps a fourth column of 228px, while `auto-fit` gives 3 columns of 309.33px. Wide boards scroll sideways inside the dashed box if your screen is narrower.'
      }
    ],
    mistakes: [
      { wrong: 'I position every box with `absolute` so it is exactly where I want.', right: 'Absolute boxes leave the flow, so nothing makes room for them. Longer text then overlaps. Use Flexbox or Grid for the arrangement.' },
      { wrong: 'My badge should be on the card, but it is in the corner of the page.', right: 'No ancestor is positioned. Add `position: relative` to the card.' },
      { wrong: '`position: sticky` is broken.', right: 'Give it an offset such as `top: 0`, and check for a parent that is no taller than it, or an ancestor with `overflow: hidden`.' },
      { wrong: '`flex: 2` makes an item twice as wide.', right: 'It gives twice the share of spare room. With basis `0%` and no content limit the result happens to be twice as wide.' },
      { wrong: '`flex: 1` items are always equal.', right: 'They start from zero, but the automatic minimum width can keep one item wider. `min-width: 0` removes that floor.' },
      { wrong: 'Grid is for pages and Flexbox is for components.', right: 'Size does not decide. Ask whether you need one line, or rows and columns that line up.' },
      { wrong: 'Media queries are enough to make components responsive.', right: 'They see the window, not the space the component got. A narrow column on a wide screen needs a container query.' }
    ],
    say: [
      'By default the browser uses normal flow: block boxes stack and take the available width, inline boxes run along lines. I keep that for text and add layout only where I need it.',
      'For position, static is the default, relative nudges a box and keeps its space, absolute is taken out of the flow and placed against the nearest positioned ancestor, fixed against the viewport, and sticky switches between relative and stuck at an offset.',
      'I use Flexbox for one row or column, where content decides the sizes, and Grid when rows and columns must line up. In flex, the basis is the start, grow shares spare space and shrink shares the shortage, weighted by basis.',
      'If something overflows, I check min-width, which is auto for flex and grid items. For responsive work I start with one column, add media queries for page areas and container queries for reusable parts.'
    ],
    follow: [
      ['How do you centre a box in its parent?', 'On the parent, `display: grid; place-items: center`, and give it a height. To centre a block only across, `margin-inline: auto` is enough.'],
      ['Why did a long web address break my flex layout?', 'The item cannot be narrower than its longest unbreakable piece, because its `min-width` is `auto`. I set `min-width: 0` on the item and let the text wrap with `overflow-wrap: anywhere`, or make it scroll.'],
      ['When would you not use Grid?', 'For a simple row whose items should be as wide as their content, such as a toolbar or a set of tags that wraps. Grid would force them into shared column widths. Flexbox is simpler there.'],
      ['What is the difference between `auto-fit` and `auto-fill`?', 'Both make as many tracks as fit. `auto-fill` keeps the empty ones, so a few items stay small. `auto-fit` collapses empty tracks, so the items stretch across the row.'],
      ['Do CSS reordering properties affect accessibility?', 'They can. The visual order can stop matching the order of the HTML, which the keyboard and screen readers normally follow. I change the HTML instead when the order matters.']
    ],
    quiz: [
      ['A heading has `margin-bottom: 30px` and the next paragraph `margin-top: 20px`. Both are in normal flow. How big is the gap?', '30px. Vertical margins of adjacent blocks merge into the larger one.'],
      ['A badge has `position: absolute` inside a card with no `position`. No other ancestor is positioned or transformed. Where does `top: 8px; right: 8px` put it?', 'Near the top right of the first screenful of the page. The containing block is the initial containing block.'],
      ['A row is 600px with `gap: 12px`. Items: `0 0 120px`, `1 1 100px`, `1 1 80px`. How wide is each?', '120px, 238px and 218px. 276px are free, and each of the two growing items gets 138px.'],
      ['A row is 400px with a 20px gap, and two items `0 1 300px` and `0 1 200px`. Why is it not 60px off each?', 'Shrinking is weighted by shrink times basis. The first gives up 72px and the second 48px, so they are 228px and 152px.'],
      ['A grid 800px wide has `200px 1fr 2fr` and `gap: 12px`. How wide is the `1fr` column?', '192px: 800 minus 200 minus 24 is 576, divided by 3 shares.'],
      ['How many columns does `repeat(auto-fit, minmax(220px, 1fr))` make at 600px with `gap: 16px` and 5 items?', 'Two, each 292px. Three would need 3 × 220 + 2 × 16 = 692px.'],
      ['Why is a container query on `.card` itself not allowed to change the card?', 'A container query looks at ancestors. The container must be a parent, here the slot, so that the card\'s own styles cannot change the size being asked about.']
    ],
    takeaways: [
      'Normal flow is the base: blocks stack, inline boxes run along lines, and vertical margins between blocks merge.',
      'An absolute box is placed against the nearest positioned ancestor, and a fixed box against the window.',
      'Sticky needs an offset and never leaves its parent.',
      'Flexbox lays out one line, and Grid lays out rows and columns together.',
      'Grow shares spare room, and shrink shares the shortage in proportion to shrink times basis.',
      'Flex and grid items have `min-width: auto`, so set `min-width: 0` when content must not widen them.',
      '`repeat(auto-fit, minmax(220px, 1fr))` gives a responsive board with no query.',
      'Use media queries for the window and container queries for a component\'s own room.'
    ],
    related: ['box-model', 'flex-sizing-intrinsic-subgrid', 'flex-grid-overflow-debugging', 'container-queries-product-card', 'z-index-stacking-contexts'],
    staff: [
      'Let content size boxes, and state ranges instead of fixed numbers.',
      'Keep the HTML in reading order and do not repair it with `order`.',
      'Leave room for sticky and fixed parts with `scroll-padding`.',
      'Give reusable parts container queries, and page areas media queries.'
    ],
    sources: [
      ['MDN: Normal flow', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Flow_layout'],
      ['MDN: position', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position'],
      ['MDN: Containing block', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Containing_block'],
      ['MDN: flex', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex'],
      ['MDN: min-width', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/min-width'],
      ['MDN: repeat()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat'],
      ['MDN: @container', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@container'],
      ['web.dev: Learn CSS, Layout', 'https://web.dev/learn/css/layout']
    ],
    portal: {
      good: [
        'Start from normal flow, use Flexbox for one line and Grid for rows and columns, and use `position` only to overlay or pin things.',
        'Explain basis, grow and shrink with numbers, and remember `min-width: auto` on flex and grid items.'
      ],
      code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: ".bar { display: flex; gap: 12px; }\n.search { flex: 2 1 100px; min-width: 0; }\n.board { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }" }
    }
  });
})();
