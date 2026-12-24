(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The row of three stall signs, drawn at 0.85 unit for each CSS pixel from x 20.
  const K = 0.85, X = 20;
  const sign = (x, w, c, a, b) => B(X + x * K, 64, w * K, 56, c, [a, 'd-bold'], [b, M]);
  const gap = x => R(X + x * K, 64, 20 * K, 56, 'f-grey');
  const frame = w => R(X, 56, w * K, 72, 'f-none');

  registerGuide('flexbox-grid-centering', {
    schema: 2,
    id: 'flexbox-grid-centering', track: 'css', order: 5, level: 'Easy',
    title: 'Flexbox vs Grid, and how to centre anything',
    concepts: ['css', 'flexbox', 'grid', 'layout', 'centering'],
    verified: '2026-12-24',
    goal: 'A flea market publishes a page with its stalls. The row of signs gets squashed on a phone, one stall with a long web address takes half the row, and the "Closed today" sticker will not sit in the middle of its box. By the end of this guide you will know when to use Flexbox and when Grid, work out what each item gets by hand, centre things in every sensible way, and keep content reachable when it is bigger than its box.',
    question: ['Flexbox vs Grid, and how to centre anything.'],
    ask: [
      'What is the main difference between **Flexbox** and **Grid**?',
      'What do `justify`, `align` and `place` mean, and on which axis do they act?',
      'How do `flex-grow`, `flex-shrink` and `flex-basis` share out space?',
      'How do you centre something, and what happens when it is **larger** than its box?'
    ],
    plain: 'A row or a table of boxes has to share out the room it gets. Which tool should do it, how does the browser do the sums, and how do you put one thing exactly in the middle?',
    expects: [
      'That you choose by **how many directions** you control, and by whether content or layout decides sizes.',
      'That you can name the **main** and the **cross** axis of a flex container.',
      'That you can calculate a small example of growing and shrinking.',
      'That you offer a centring method that **fits the situation**, not just one you memorised.',
      'That you know what happens when content does not fit, and how to make it safe.'
    ],
    words: [
      ['Flexbox', 'A layout method for one line of items, set with `display: flex`.'],
      ['Grid', 'A layout method with rows and columns at once, set with `display: grid`.'],
      ['Container', 'The element that has `display: flex` or `grid`. It decides how its children are placed.'],
      ['Item', 'A direct child of such a container.'],
      ['Main axis', 'The direction in which flex items are lined up. With the default `row`, it runs across.'],
      ['Cross axis', 'The direction at right angles to the main axis.'],
      ['Basis', 'The starting size of a flex item, set with `flex-basis`, before room is shared out.'],
      ['Free space', 'The room that is left after all bases and gaps are taken away. It can be negative.'],
      ['Track', 'One row or one column of a grid.'],
      ['fr', 'A grid unit that stands for one share of the free space.'],
      ['Gap', 'The space between items, set with `gap`. It is not added outside the first or last item.'],
      ['Min-content width', 'The narrowest width a box can have without its content sticking out, often the longest word.'],
      ['Overflow', 'Content that is bigger than the box that holds it.'],
      ['Containing block', 'The box that an absolutely positioned element is measured from.']
    ],
    prereqs: [['css-layout', 'normal flow, position and a first look at Flexbox and Grid'], ['css-basics', 'selectors, units and the box model'], ['html-basics', 'how elements nest']],
    analogy: {
      title: 'the long table and the chalk squares',
      paras: [
        'At a flea market some sellers share one long trestle table. Each brings goods and says how much room they would like. If the table is longer than that, the spare length is split by agreement. If it is shorter, everybody gives some up, and the one with the most gives up the most. This is **Flexbox**: one line, where what people bring shapes the result.',
        'Other organisers chalk squares on the ground first: so many across, so wide. Whoever arrives takes the next square, big goods or small. This is **Grid**: the layout is decided first, and the content goes into it. Neither is better. The long table is good for a row of signs, and the chalk squares are good for a whole yard of stalls.'
      ]
    },
    figures: [
      {
        id: 'axes', viewBox: '0 0 720 250', title: 'The two axes of a flex container',
        desc: 'On the left a container with flex-direction row: the main axis runs across and justify-content moves items along it, and the cross axis runs down and align-items moves them along it. On the right a container with flex-direction column: the main axis runs down and the cross axis runs across, so the same two properties swap direction.',
        caption: '**justify** works on the main axis, **align** on the cross axis. In a column they **turn with the axis**.',
        svg: `${T(180, 22, 'flex-direction: row', 'd-mono d-mid')}${R(30, 40, 300, 150, 'f-none')}${[0, 1, 2].map(i => R(48 + i * 90, 90, 80, 46, 'f-blue')).join('')}${A('M50 164 H300', '-good')}${T(175, 184, 'main: justify-content', 'd-good d-mid d-small')}${A('M340 54 V180')}${T(180, 222, 'cross runs down: align-items', 'd-dim d-mid d-small')}
          ${T(540, 22, 'flex-direction: column', 'd-mono d-mid')}${R(440, 40, 200, 150, 'f-none')}${[0, 1, 2].map(i => R(465, 52 + i * 44, 110, 36, 'f-yellow')).join('')}${A('M610 50 V176', '-good')}${T(540, 214, 'main: justify-content runs down', 'd-good d-mid d-small')}${A('M450 232 H630')}${T(540, 248, 'cross: align-items runs across', 'd-dim d-mid d-small')}`
      },
      {
        id: 'flexmath', viewBox: '0 0 720 250', title: 'The same three signs at two widths',
        desc: 'Drawn to scale. Three signs with bases 100, 200 and 300 pixels and grow values 1, 2 and 1, with gaps of 20 pixels. In a row 760 pixels wide they become 130, 260 and 330. In a row 520 pixels wide they become 80, 160 and 240.',
        caption: 'Extra room is shared by **grow**. Missing room is taken by **shrink times basis**, so the big one gives up most.',
        svg: `${T(20, 24, '760px: 120px spare, shared 1 : 2 : 1', 'd-good')}${[[0, 130, 'f-blue', 'Buttons', '130'], [150, 260, 'f-green', 'Records', '260'], [430, 330, 'f-yellow', 'Lamps', '330']].map(([x, w, c, n, v]) => B(X + x * K, 36, w * K, 56, c, [n, 'd-bold'], [v, M])).join('')}
          ${T(20, 140, '520px: 120px too little, taken as 20 : 40 : 60', 'd-bad')}${[[0, 80, 'f-blue', 'Buttons', '80'], [100, 160, 'f-green', 'Records', '160'], [280, 240, 'f-yellow', 'Lamps', '240']].map(([x, w, c, n, v]) => B(X + x * K, 152, w * K, 56, c, [n, 'd-bold'], [v, M])).join('')}
          ${T(360, 236, 'drawn to scale, gaps of 20px', 'd-dim d-mid d-small')}`
      },
      {
        id: 'wrap', viewBox: '0 0 720 300', title: 'Five stalls: wrapping flex against grid',
        desc: 'Two layouts of five stall cards in 720 pixels with a gap of 12, drawn to scale at nine tenths. Flex wrap with basis 160 puts four cards of 171 pixels in the first row and stretches the fifth to 720. Grid with auto-fit and a minimum of 160 makes four columns of 171 and keeps the fifth card at 171 in the first column of the second row.',
        caption: 'Flex lines are **independent**, so the last card stretches. Grid columns **line up** in every row.',
        svg: `${T(36, 22, 'display: flex; flex-wrap: wrap', 'd-mono')}${[0, 1, 2, 3].map(i => B(36 + i * 164.7, 32, 153.9, 40, 'f-blue', ['171', M])).join('')}${B(36, 82, 648, 40, 'f-red', ['the fifth: 720', M])}
          ${T(36, 160, 'display: grid; repeat(auto-fit, minmax(160px, 1fr))', 'd-mono')}${[0, 1, 2, 3].map(i => B(36 + i * 164.7, 172, 153.9, 40, 'f-green', ['171', M])).join('')}${B(36, 222, 153.9, 40, 'f-green', ['171', M])}${[1, 2, 3].map(i => R(36 + i * 164.7, 222, 153.9, 40, 'f-none')).join('')}${T(360, 290, 'drawn to scale', 'd-dim d-mid d-small')}`
      },
      {
        id: 'centres', viewBox: '0 0 720 250', title: 'Four ways to the middle of a box',
        desc: 'Four boxes of 300 by 200 pixels drawn at half size, each with a small sticker of 100 by 40 in the middle. Under them: flex with justify-content and align-items, grid with place-items, margin auto in a flex or grid container, and absolute positioning with inset 0 and margin auto. All four give a left offset of 100 and a top offset of 80.',
        caption: 'All four give **left 100, top 80**. They differ in what else they do to the box and its other children.',
        svg: `${['flex', 'grid', 'margin auto', 'absolute'].map((n, i) => { const x = 10 + i * 180; return R(x, 30, 150, 100, 'f-none') + B(x + 50, 70, 50, 20, 'f-red', ['', M]) + T(x + 75, 154, n, 'd-bold d-mid'); }).join('')}
          ${T(85, 178, 'justify-content', S + ' d-mid')}${T(85, 196, '+ align-items', S + ' d-mid')}${T(265, 178, 'place-items', S + ' d-mid')}${T(445, 178, 'on the child', S + ' d-mid')}${T(625, 178, 'inset: 0', S + ' d-mid')}${T(625, 196, '+ margin: auto', S + ' d-mid')}${T(360, 232, 'box 300 x 200, sticker 100 x 40, drawn at half size', 'd-dim d-mid')}`
      },
      {
        id: 'overflow', viewBox: '0 0 720 300', title: 'A poster larger than its box',
        desc: 'A box 300 by 200 pixels and a poster 400 by 240 pixels, drawn to scale at 0.7. On the left, centred with plain centre alignment, the poster starts 50 pixels left of the box and 20 above it, and those parts cannot be scrolled to. On the right, with safe center, it starts at the box corner and everything can be reached by scrolling.',
        caption: '`center` splits the excess **on both sides**. `safe center` keeps the start edge, so nothing is **lost**.',
        svg: `${T(180, 24, 'justify-content: center', 'd-mono d-mid')}${R(75, 72, 210, 140, 'f-none')}${R(40, 58, 280, 168, 'f-red')}${R(75, 72, 210, 140, 'f-none')}${T(180, 148, 'left -50, top -20', 'd-mono d-mid')}${T(180, 254, 'the left and top are lost', 'd-bad d-mid')}
          ${T(540, 24, 'justify-content: safe center', 'd-mono d-mid')}${R(420, 72, 280, 168, 'f-green')}${R(420, 72, 210, 140, 'f-none')}${T(560, 162, 'left 0, top 0', 'd-mono d-mid')}${T(560, 268, 'all of it can be scrolled', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'share', viewBox: '0 0 720 230', title: 'How three signs share a row',
      desc: 'Seven frames about three stall signs with flex bases 100, 200 and 300, grow values 1, 2 and 1, shrink 1, and gaps of 20 pixels. First a row of 760: bases 600 plus gaps 40 leave 120 spare, shared as 30, 60 and 30, giving 130, 260 and 330. Then a row of 520: 120 too little, taken in proportion to shrink times basis, 100, 200 and 300, giving cuts of 20, 40 and 60 and widths 80, 160 and 240.',
      svg: `<g class="step-frame" data-caption="Step 1: each sign starts from its flex-basis: 100px for the buttons, 200px for the records and 300px for the lamps. That is 600px of wishes.">${T(360, 24, 'bases', 'd-dim d-mid')}${sign(0, 100, 'f-blue', 'Buttons', '100')}${sign(100, 200, 'f-green', 'Records', '200')}${sign(300, 300, 'f-yellow', 'Lamps', '300')}${T(360, 180, '100 + 200 + 300 = 600', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 2: two gaps of 20px are taken as well, so the signs and gaps together want 640px.">${T(360, 24, 'bases and gaps', 'd-dim d-mid')}${sign(0, 100, 'f-blue', 'Buttons', '100')}${gap(100)}${sign(120, 200, 'f-green', 'Records', '200')}${gap(320)}${sign(340, 300, 'f-yellow', 'Lamps', '300')}${T(360, 180, '600 + 20 + 20 = 640', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 3: the row is 760px wide, so there are 120px spare. The grow values 1, 2 and 1 add up to 4, and one share is 30px.">${T(360, 24, 'row of 760px', 'd-dim d-mid')}${frame(760)}${sign(0, 100, 'f-blue', 'Buttons', 'grow 1')}${gap(100)}${sign(120, 200, 'f-green', 'Records', 'grow 2')}${gap(320)}${sign(340, 300, 'f-yellow', 'Lamps', 'grow 1')}${B(X + 640 * K, 64, 120 * K, 56, 'f-none', ['spare 120', 'd-good'])}${T(360, 180, '760 - 640 = 120, then 120 / 4 = 30', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 4: buttons get one share, records two and lamps one: 130px, 260px and 330px. With the gaps that is 760px.">${T(360, 24, 'row of 760px', 'd-dim d-mid')}${frame(760)}${sign(0, 130, 'f-blue', 'Buttons', '100+30')}${gap(130)}${sign(150, 260, 'f-green', 'Records', '200+60')}${gap(410)}${sign(430, 330, 'f-yellow', 'Lamps', '300+30')}${T(360, 180, '130 + 20 + 260 + 20 + 330 = 760', M + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 5: now the row is 520px. The signs want 640px, so 120px have to go. Grow is not used when there is too little room.">${T(360, 24, 'row of 520px', 'd-dim d-mid')}${frame(520)}${sign(0, 100, 'f-blue', 'Buttons', '100')}${gap(100)}${sign(120, 200, 'f-green', 'Records', '200')}${gap(320)}${sign(340, 300, 'f-yellow', 'Lamps', '300')}${T(360, 180, '640 - 520 = 120 too many', M + ' d-mid d-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the cut is weighted by shrink times basis. All shrink values are 1, so the weights are 100, 200 and 300, which add up to 600. The cuts are 20px, 40px and 60px.">${T(360, 24, 'how much each gives up', 'd-dim d-mid')}${frame(520)}${sign(0, 100, 'f-blue', 'Buttons', '- 20')}${gap(100)}${sign(120, 200, 'f-green', 'Records', '- 40')}${gap(320)}${sign(340, 300, 'f-yellow', 'Lamps', '- 60')}${T(360, 180, 'cuts: 120 x 100/600 = 20, 120 x 200/600 = 40, 120 x 300/600 = 60', M + ' d-mid d-small')}</g>
        <g class="step-frame" data-caption="Step 7: the signs end at 80px, 160px and 240px. With the two gaps of 20px that is exactly 520px.">${T(360, 24, 'row of 520px', 'd-dim d-mid')}${frame(520)}${sign(0, 80, 'f-blue', 'Buttons', '80')}${gap(80)}${sign(100, 160, 'f-green', 'Records', '160')}${gap(260)}${sign(280, 240, 'f-yellow', 'Lamps', '240')}${T(360, 180, '80 + 20 + 160 + 20 + 240 = 520', M + ' d-mid d-good')}</g>`
    }],
    bigPicture: [
      'Flexbox and Grid are two ways to tell a container how to place its children. The guide `css-layout` introduced both. Here we go further: the exact sums, what happens when room runs out, and the many ways to put one thing in the middle.',
      { figure: 'axes' },
      'The story is the page of the **Tinsmith Yard Flea Market**. It has a row of three signs for Dot\'s buttons, Anwar\'s records and Bea\'s lamps, a map of five stalls below them, and on each stall card a small sticker that says "Closed" when a seller is away. All widths below were measured in Chrome with `box-sizing: border-box` and no margins.'
    ],
    stepsIntro: ['We choose the tool first, then do the sums for Flexbox and Grid, and then centre the sticker in every sensible way.'],
    steps: [
      {
        title: 'choose by direction, and by who decides the size',
        body: [
          'The short rule is this. **Flexbox** works on one line, a row or a column. **Grid** works on rows and columns at the same time. A row of signs or a menu bar is one line. A yard of stalls with aligned columns is two.',
          'There is a second rule that matters just as much. In Flexbox the **content** has a big say: each item starts from its own size and the line is shared out around that. In Grid the **layout** has the say: you describe the columns first, and the items go into them.',
          'The difference shows when a row wraps. With `flex-wrap: wrap`, each new line is shared out on its own, without looking at the lines above.',
          { figure: 'wrap' },
          'On the market page, five cards of `flex: 1 1 160px` in 720px with gaps of 12px give four cards of 171px and a fifth that stretches to the whole 720px. A grid with four columns keeps the fifth in the first column, 171px wide. Use the grid when items should line up, and wrapping flex when each line may look different, as with a list of tags.',
          'Both can be nested. A grid for the page areas, with a flex row inside one area, is an ordinary design. You do not have to pick one for the whole site.'
        ]
      },
      {
        title: 'learn the two axes and the words justify, align and place',
        body: [
          'A flex container has a **main axis**, along which items are lined up, and a **cross axis** at right angles to it. `flex-direction: row` makes the main axis run across. `column` makes it run down.',
          '`justify-content` shares out room along the main axis. `align-items` places the items on the cross axis, and `align-self` does it for one item only. `align-content` acts on the lines of a wrapping container, when there is more than one line.',
          'In a grid the names describe fixed directions: `justify` is along the row, `align` is down the column, in a normal left-to-right page. `justify-items` and `align-items` place each item inside its cell. `justify-content` and `align-content` move the whole set of tracks inside the container.',
          '**place** is a shorthand for both: `place-items: center` sets `align-items` and `justify-items`, and `place-content` sets `align-content` and `justify-content`. In a flex container `justify-items` has no effect, so write `justify-content` there.',
          'Before you guess why something does not move, ask two questions: which is my main axis, and is there any spare room? If the items already fill the line, there is nothing for `justify-content` to share.'
        ]
      },
      {
        title: 'do the sums for grow, shrink and basis',
        body: [
          '`flex` is a shorthand for three values: grow, shrink and basis. `flex: 1 1 100px` means: start at 100px, take a share of spare room, and give up room when there is too little. The default is `0 1 auto`: do not grow, may shrink, start at the content or `width`.',
          'Two presets are useful. `flex: 1` means `1 1 0%`: ignore the content size and split all room in equal shares. `flex: auto` means `1 1 auto`: start at the content size and share what is left.',
          { stepper: 'share' },
          'Note the asymmetry. Growing uses the grow values alone. Shrinking uses **shrink times basis**, so a large item gives up more pixels than a small one with the same shrink value. That is why, at 520px, the lamps lose 60px and the buttons only 20px.',
          { figure: 'flexmath' },
          'If a shrinking item reaches its minimum size, it stops and the others give up more. A grow total below 1 is a special case too: then only that fraction of the spare room is handed out.'
        ]
      },
      {
        title: 'know why an item refuses to shrink',
        body: [
          'By default the minimum width of a flex item is `auto`, which means about its **min-content** width: an item will not be squeezed below its content. That is usually good. Text does not overlap.',
          'But Bea adds her web address, `vintagelampsandshadesfromtheseaside.example`, with `white-space: nowrap`. It is one long piece of text of about 353px. In the row of 520px, her sign stays 353px wide instead of 240px, and the other two are squeezed to about 56 and 70px.',
          'At 420px there is not even that much room to squeeze, and the row sticks out of its container. The fix is `min-width: 0` on the item. A value of `overflow` other than `visible`, such as `hidden` or `auto`, does the same to the minimum, and with `text-overflow: ellipsis` it cuts the text neatly. If the address may break, `overflow-wrap: anywhere` also helps. With the minimum out of the way, the signs go back to 80, 160 and 240px at 520px.',
          'The same trap exists in Grid, where `1fr` means `minmax(auto, 1fr)`. With the long address in the third of three columns in 720px, the columns became 171, 171 and 353px. With `minmax(0, 1fr)` they are 232px each.'
        ]
      },
      {
        title: 'lay out the yard with grid',
        body: [
          'A grid starts with its tracks. `grid-template-columns: repeat(3, 1fr)` makes three equal columns. The **fr** unit shares what remains **after** fixed tracks and gaps are taken off.',
          'That is why `fr` is safer than percent. In 720px with a gap of 12px, `repeat(3, 1fr)` gives three columns of 232px. `repeat(3, 33.333%)` gives columns of 240px plus 24px of gaps, so the grid is 744px wide and sticks out by 24px.',
          '`minmax(160px, 1fr)` says a column is at least 160px and may grow. With `repeat(auto-fill, ...)` or `repeat(auto-fit, ...)` the browser works out **how many** columns fit. With five stalls in 720px there are four columns of 171px, and a second row. At 320px there is one column.',
          'The two words differ only when there are few items. With two stalls in 720px, `auto-fill` keeps the empty columns, so each card stays 171px wide. `auto-fit` collapses the empty columns, so the two cards grow to 354px each.',
          { h3: 'Subgrid, in short' },
          'A card is often a little grid of its own: title, description, price. The prices of neighbouring cards then sit at different heights, because one title takes two lines. Give each card `grid-row: span 3; display: grid; grid-template-rows: subgrid`, and the cards borrow the rows of the parent.',
          'On the market page the price lines stood at 48, 72 and 48px from the top, and with subgrid all three at 72px. Subgrid has been in the main browsers since September 2023.'
        ]
      },
      {
        title: 'centre it, in the way that fits',
        body: [
          'The "Closed" sticker is 100 by 40px, inside a stall card of 300 by 200px. Exactly in the middle means 100px from the left and 80px from the top.',
          { figure: 'centres' },
          { table: { title: 'Which way, when', head: ['Method', 'Good for', 'Watch out'], rows: [['`display: flex` + `justify-content` + `align-items`', 'centring one thing or a row of things', 'all children join the flex row'], ['`display: grid; place-items: center`', 'the shortest way for one child', 'several children stack in separate rows'], ['`margin: auto` on a flex or grid child', 'centring one child without changing its siblings\' alignment', 'the child takes its content width'], ['`align-content: center` on a normal block', 'down only, no flex or grid needed', 'add `margin-inline: auto` for across'], ['`position: absolute; inset: 0; margin: auto`', 'overlays and badges on top of content', 'needs a size, and a positioned parent'], ['`text-align: center`', 'text and inline boxes', 'does nothing for a block child\'s position']] } },
          '`align-content` on a block is newer. It works in the main browsers since April 2024, and it moved the sticker down to 80px but left it on the left edge. With `margin-inline: auto` it was at 100 and 80.',
          'For absolute positioning, the old trick `top: 50%; left: 50%; translate: -50% -50%` still works and is found in older code. A plain block child with `margin: auto` centres only across: it stayed at the top.',
          'Text is different. `text-align: center` moves the words inside their line, not the box. It put a `span` about 125px from the left of the 300px card.'
        ]
      },
      {
        title: 'keep centred content reachable',
        body: [
          'Now put a poster of 400 by 240px in the card of 300 by 200px, with `overflow: auto`. A centred item that is too large sticks out equally on both sides. Scrolling cannot go left of the start, so the first 50px and the top 20px are **lost**.',
          { figure: 'overflow' },
          'The keyword **safe** changes this: `justify-content: safe center` centres when it fits, and falls back to the start edge when it does not. It works in flex and grid since Chrome 115, Firefox 63 and Safari 17.6.',
          '`margin: auto` on a flex child is safe already: an auto margin never becomes negative in flex layout, so the poster starts at the corner. In Chrome, `display: grid; place-items: center` was safe too, because the grid column grew to fit the poster. But `place-content: center` on a grid lost the left side.',
          'The absolute trick is not safe: with `inset: 0; margin: auto` the poster started at the left edge but lost 20px at the top, and the `translate` version lost both.',
          'Test with long text, a narrow screen and a large default text size. A design that is centred beautifully with four words may hide its first line with forty.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A recipe to say aloud' },
      { ordered: ['One line or two directions? Flex or Grid.', 'Should content decide or the layout?', 'For Flexbox: basis, then spare room, then grow or shrink.', 'If something will not shrink: `min-width: 0`.', 'To centre: flex or grid place, `margin: auto`, or absolute for overlays.', 'If it may be larger than its box: `safe center`.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: choosing by the nature of the component, respecting reading order, testing with real content, and keeping the layout code small.',
    staffPoints: [
      { title: 'Choose per component, and write it down', body: [
        'A team that uses Flexbox for everything ends with wrapper elements and width percentages. A team that uses Grid for everything writes explicit tracks for a menu that should follow its content. Agree on the rule of thumb and put examples in the design system.',
        'The question in review is: who should decide the size here, the content or the layout? That settles more arguments than "which is newer".'
      ] },
      { title: 'Keep reading order equal to visual order', body: [
        '`order`, `flex-direction: row-reverse` and grid placement can move things on screen without changing the order in the HTML. Keyboard focus and screen readers follow the HTML. The two can then disagree badly.',
        'Put the HTML in the order that makes sense to read, and use layout only for the look. If you find that you need to reorder a lot, the HTML is probably wrong.'
      ] },
      { title: 'Test with hostile content', body: [
        'Real data contains very long names, long web addresses, a single card, twenty cards, and translated words that are much longer. Each breaks a different assumption.',
        { callout: { kind: 'warn', paras: ['Set `min-width: 0` where items must shrink, and decide what happens to long text: wrap, cut with an ellipsis, or scroll. Not deciding means the browser decides, and it decides to stick out.'] } }
      ] },
      { title: 'Prefer few lines that say what they mean', body: [
        'A centred layout should not need negative margins or calculated offsets. Such code breaks when a size changes. `gap` replaces margins between items, and `safe` states that reachability matters.',
        { callout: { kind: 'version', paras: ['Some of these are newer: `subgrid` since September 2023, `align-content` on blocks since April 2024, and `safe` alignment in Safari since 17.6. Check them against the browsers that you support.'] } }
      ] }
    ],
    walks: [
      { label: 'signs.html: the row of three stall signs', lang: 'html',
        code: `<!-- signs.html: Tinsmith Yard Flea Market -->
<style>
  * { box-sizing: border-box; margin: 0; }
  .signs { display: flex; gap: 20px; width: 760px; }
  .buttons { flex: 1 1 100px; }
  .records { flex: 2 1 200px; }
  .lamps   { flex: 1 1 300px;
             overflow: hidden;       /* lets it shrink */
             text-overflow: ellipsis;
             white-space: nowrap; }
</style>
<div class="signs">
  <div class="buttons">Buttons</div>
  <div class="records">Records</div>
  <div class="lamps">vintagelampsandshadesfromtheseaside.example</div>
</div>`,
        notes: [
          'At `width: 760px` the three signs are 130, 260 and 330px wide. Change it to `520px` and they are 80, 160 and 240px.',
          '`overflow: hidden` lets the lamps sign become narrower than its long address, because a box that clips or scrolls has an automatic minimum of zero. Remove that line, and at `520px` the sign is wider than 240px again.',
          '`text-overflow: ellipsis` shows three dots where the text is cut. It needs `overflow: hidden` and, here, `nowrap`.'
        ] },
      { label: 'yard.css: stalls in a grid, with subgrid', lang: 'css',
        code: `/* yard.css: the map of stalls */
.yard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.stall {
  display: grid;
  grid-row: span 3;                /* title, text, price */
  grid-template-rows: subgrid;
}`,
        notes: [
          'The browser makes as many columns of at least 160px as fit, then shares what is left. At 720px that is four of 171px.',
          'Each stall covers three rows of the yard. `subgrid` makes its three parts use those rows, so titles, texts and prices line up across.',
          'With `auto-fill` instead of `auto-fit`, two lonely stalls would stay 171px wide.'
        ] },
      { label: 'sticker.css: four ways to the middle', lang: 'css',
        code: `/* sticker.css: a .closed sticker (100 x 40) in a .card (300 x 200) */
.card-a { display: flex; justify-content: center; align-items: center; }
.card-b { display: grid; place-items: center; }
.card-c { display: flex; }
.card-c .closed { margin: auto; }
.card-d { position: relative; }
.card-d .closed { position: absolute; inset: 0; margin: auto; }`,
        notes: [
          'Each of the four cards puts the sticker at 100px from the left and 80px from the top.',
          'In `.card-d` the parent needs `position: relative`, or the sticker is placed against the page.',
          'In `.card-d` the sticker needs a size of its own, or `inset: 0` makes it fill the card.'
        ] },
      { label: 'poster.css: centred, and never lost', lang: 'css',
        code: `/* poster.css: a box that may get too-large content */
.frame {
  display: flex;
  overflow: auto;
  justify-content: safe center;
  align-items: safe center;
}

.frame > img { flex-shrink: 0; }`,
        notes: [
          '`safe` falls back to the start edge when the picture is wider or taller than the frame, so scrolling reaches all of it.',
          '`flex-shrink: 0` stops the picture from being squeezed. A picture with its own size keeps its proportions this way.'
        ] }
    ],
    demos: [
      {
        title: 'The sign calculator',
        intro: 'Change the width of the row of signs. The numbers below are measured from the real row, and the sums are shown beside them.',
        markup: `<div class="demo-controls"><label>Width of the row <input type="range" class="fx-w" min="400" max="900" step="20" value="760"> <output class="fx-wv"></output></label></div>
          <div class="demo-controls fx-checks"><label><input type="checkbox" class="fx-long"> long address on the lamps sign</label><label><input type="checkbox" class="fx-min"> min-width: 0 and overflow: hidden on it</label></div>
          <div class="demo-stage"><div class="fx-scroll"><div class="fx-row"><div>Buttons</div><div>Records</div><div>Lamps</div></div></div></div><p class="demo-readout fx-read" aria-live="polite"></p>`,
        css: '.fx-scroll{overflow-x:auto;max-width:100%}.fx-row{display:flex;gap:20px;overflow-wrap:normal;word-break:normal;font:16px system-ui,sans-serif;box-sizing:border-box}.fx-row>div{box-sizing:border-box;margin:0;background:#1e3a5f;color:#fff;border-radius:6px;padding:10px 0;text-align:center}:root[data-theme="light"] .fx-row>div{background:#dbeafe;color:#111827}.fx-checks label{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), row = $('.fx-row'), items = [...row.children];
          const basis = [100, 200, 300], grow = [1, 2, 1];
          items.forEach((e, i) => { e.style.flex = grow[i] + ' 1 ' + basis[i] + 'px'; });
          function draw() {
            const w = Number($('.fx-w').value), long = $('.fx-long').checked;
            row.style.width = w + 'px'; $('.fx-wv').textContent = w + 'px';
            const lamps = items[2];
            G.put(lamps, long ? 'vintagelampsandshadesfromtheseaside.example' : 'Lamps');
            lamps.style.whiteSpace = long ? 'nowrap' : ''; lamps.style.minWidth = $('.fx-min').checked ? '0' : '';
            lamps.style.overflow = $('.fx-min').checked ? 'hidden' : '';
            const free = w - 640;
            const plain = free >= 0 ? basis.map((b, i) => b + free * grow[i] / 4) : basis.map(b => b + free * b / 600);
            const real = items.map(e => Math.round(e.getBoundingClientRect().width * 10) / 10);
            const r = v => Math.round(v * 10) / 10;
            const sum = free >= 0 ? 'Spare room ' + free + 'px is shared 1 : 2 : 1, so the plain sum gives ' : 'Too little by ' + -free + 'px, cut in shares of 1 : 2 : 3, so the plain sum gives ';
            const same = plain.every((v, i) => Math.abs(v - real[i]) < 1);
            G.put($('.fx-read'), sum + plain.map(r).join(', ') + 'px. Measured: ' + real.join(', ') + 'px. ' + (same ? 'They agree.' : 'They differ, because a sign will not go below its content.') + (row.scrollWidth > w + 1 ? ' The row is too wide by ' + (row.scrollWidth - w) + 'px.' : ''));
          }
          $('.fx-w').addEventListener('input', draw); $('.fx-long').addEventListener('change', draw); $('.fx-min').addEventListener('change', draw);
          draw();
        },
        read: 'At 760px the sum and the measurement agree: 130, 260, 330. Move down to 520px for 80, 160, 240. Tick the long address: the lamps sign keeps the width of the address and the others are squeezed. At 420px the row becomes too wide. Then tick the second box and the plain sum holds again.'
      },
      {
        title: 'The centring workshop',
        intro: 'A box of 300 by 200px and one child. Pick a method and a child size, and read where the child ends up.',
        markup: `<div class="demo-controls"><label>Method <select class="ce-m"><option value="flex">flex, justify and align</option><option value="auto">flex, margin: auto</option><option value="items">grid, place-items</option><option value="content">grid, place-content</option><option value="block">block, align-content</option><option value="abs">absolute, inset 0</option><option value="translate">absolute, translate</option></select></label><label>Child <select class="ce-s"><option value="small">sticker 100 x 40</option><option value="big">poster 400 x 240</option></select></label></div>
          <div class="demo-controls ce-checks"><label><input type="checkbox" class="ce-safe"> use safe</label></div>
          <div class="demo-stage"><div class="ce-scroll"><div class="ce-box"><div class="ce-kid"></div></div></div></div><p class="demo-readout ce-read" aria-live="polite"></p>`,
        css: '.ce-scroll{overflow-x:auto;max-width:100%}.ce-box{width:300px;height:200px;overflow:auto;background:#1e293b;margin:0 auto}.ce-kid{box-sizing:border-box;overflow-wrap:normal;word-break:normal;background:#dc2626;color:#fff;border:2px solid #fca5a5;font:14px system-ui,sans-serif;flex-shrink:0}:root[data-theme="light"] .ce-box{background:#e2e8f0}.ce-checks label{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.ce-box'), kid = $('.ce-kid');
          function draw() {
            const m = $('.ce-m').value, big = $('.ce-s').value === 'big', usesSafe = ['flex', 'items', 'content', 'block'].includes(m);
            $('.ce-safe').disabled = !usesSafe;
            const s = $('.ce-safe').checked && usesSafe ? 'safe ' : '';
            box.removeAttribute('style'); kid.removeAttribute('style');
            kid.style.width = (big ? 400 : 100) + 'px'; kid.style.height = (big ? 240 : 40) + 'px';
            G.put(kid, big ? 'Poster' : 'Closed');
            if (m === 'flex') { box.style.display = 'flex'; box.style.justifyContent = s + 'center'; box.style.alignItems = s + 'center'; }
            if (m === 'auto') { box.style.display = 'flex'; kid.style.margin = 'auto'; }
            if (m === 'items') { box.style.display = 'grid'; box.style.placeItems = s + 'center'; }
            if (m === 'content') { box.style.display = 'grid'; box.style.placeContent = s + 'center'; }
            if (m === 'block') { box.style.alignContent = s + 'center'; kid.style.marginInline = 'auto'; }
            if (m === 'abs') { box.style.position = 'relative'; kid.style.position = 'absolute'; kid.style.inset = '0'; kid.style.margin = 'auto'; }
            if (m === 'translate') { box.style.position = 'relative'; kid.style.position = 'absolute'; kid.style.top = '50%'; kid.style.left = '50%'; kid.style.translate = '-50% -50%'; }
            box.scrollLeft = 0; box.scrollTop = 0;
            const b = box.getBoundingClientRect(), k = kid.getBoundingClientRect(), x = Math.round(k.left - b.left), y = Math.round(k.top - b.top);
            const lost = [x < 0 ? -x + 'px on the left' : '', y < 0 ? -y + 'px at the top' : ''].filter(Boolean);
            G.put($('.ce-read'), 'The child is ' + x + 'px from the left and ' + y + 'px from the top. ' + (lost.length ? 'Scrolling cannot reach ' + lost.join(' and ') + '.' : big ? 'Everything can be reached by scrolling.' : 'It is in the middle.'));
          }
          ['.ce-m', '.ce-s', '.ce-safe'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'With the sticker, all seven methods say 100 and 80. Pick the poster: flex, grid `place-content` and the `translate` method hide parts on the left and top, `absolute` hides 20px at the top, and the rest keep everything reachable. Tick safe on flex or `place-content` to fix them. In Chrome, `place-items` and `align-content` were safe even without it.'
      }
    ],
    mistakes: [
      { wrong: 'Grid is newer, so it replaces Flexbox.', right: 'They solve different shapes. A row whose sizes follow the content is still a job for Flexbox.' },
      { wrong: '`justify-content` always means across.', right: 'It follows the main axis. In `flex-direction: column` it works from top to bottom.' },
      { wrong: 'Growing and shrinking use the same sum.', right: 'Shrinking multiplies the shrink value by the basis. Growing does not.' },
      { wrong: 'A flex item with `flex-shrink: 1` can always shrink.', right: 'Not below its min-content width, unless you set `min-width: 0` or an `overflow` value such as `hidden`.' },
      { wrong: '`repeat(3, 33.333%)` is the same as `repeat(3, 1fr)`.', right: 'Percent ignores the gaps and sticks out. `fr` shares what is left after them.' },
      { wrong: 'To centre, I set `margin-top: 50%`.', right: 'A percentage margin is measured from the width. Use alignment properties or `margin: auto`.' },
      { wrong: 'Centring is always safe.', right: 'A too-large centred item can lose its start. Use `safe center` or `margin: auto`.' }
    ],
    say: [
      'Flexbox lays out one line, and the content has a say in the sizes. Grid lays out rows and columns together, and the layout decides first. I use Flexbox for navigation and groups of buttons, and Grid for page areas and card galleries, and often both together.',
      'For Flexbox I start from the basis, subtract the gaps to get the free space, and share it by grow, or take it away by shrink times basis. Items stop at their min-content width unless I set `min-width: 0` or give them an `overflow` value such as `hidden`.',
      'For centring one thing I use `display: grid; place-items: center`, or flex with `justify-content` and `align-items`. For an overlay I use `position: absolute; inset: 0; margin: auto`. For text I use `text-align`.',
      'If the content can be larger than the box, I use `safe center`, or `margin: auto` in a flex container, so that nothing becomes unreachable.'
    ],
    follow: [
      ['When would you not use Grid for a card gallery?', 'When the rows are meant to look different, such as tags of different lengths that wrap naturally. Then wrapping Flexbox is simpler, because each line shares its own room. For cards that should line up, Grid is the better fit.'],
      ['What does `flex: 1` really do?', 'It means grow 1, shrink 1 and basis 0%. The items then ignore their content size and split the room equally, unless one has a min-content width bigger than its share. It is not the same as `flex: auto`, which starts from the content.'],
      ['How do you centre something over an image?', 'I make the parent `position: relative` and the overlay `position: absolute; inset: 0`, then either set `display: grid; place-items: center` on the overlay or give a sized child `margin: auto`. The first copes with text of any length.'],
      ['Why does my `height: 100%` centring fail?', 'A percentage height needs a parent with a definite height. Often the parent is only as tall as its content, so 100% is nothing. I set `min-height` on the parent and centre with flex or grid instead.'],
      ['Does `gap` work in Flexbox?', 'Yes, in all main browsers since April 2021. It puts space between items and lines and none outside, which avoids the old negative-margin trick.']
    ],
    quiz: [
      ['A row of 500px has two items with `flex: 1 1 100px` and no gap. How wide is each?', '250px. The free space is 300px, and each takes one half of it.'],
      ['The same items in a row of 150px, with no content limit. How wide is each?', '75px. 50px are missing, and the shares of shrink times basis are equal.'],
      ['Two items with bases 100px and 300px and shrink 1 lose 80px. How much does each give up?', '20px and 60px, in proportion to the basis, because shrink is the same.'],
      ['Which property centres the items of a `flex-direction: column` container across?', '`align-items: center`. Across is the cross axis there.'],
      ['In 720px with a gap of 12px, how wide are the columns of `repeat(3, 1fr)`?', '232px each: 720 minus 24 for the two gaps is 696, divided by three.'],
      ['A grid of `repeat(auto-fill, minmax(160px, 1fr))` in 720px has two items. How wide are they?', 'About 171px each. The two empty columns stay. With `auto-fit` they would be 354px.'],
      ['A 400px poster in a 300px flex box with `justify-content: center`. What is lost?', '50px on the left, which scrolling cannot reach. Add `safe` or use `margin: auto`.']
    ],
    takeaways: [
      'Flexbox is one line and follows content. Grid is rows and columns and follows the layout.',
      '`justify` acts on the main axis, `align` on the cross axis, and `place` sets both.',
      'Spare room is shared by grow, and missing room by shrink times basis.',
      'Flex items do not shrink below their content unless `min-width: 0`, or `overflow` other than `visible`, says so.',
      '`fr` shares what is left after fixed sizes and gaps, and percent does not.',
      '`auto-fill` keeps empty columns and `auto-fit` collapses them.',
      'Centre with flex or grid alignment, `margin: auto`, or `absolute` for overlays.',
      'Use `safe center` when the content may be larger than its box.'
    ],
    related: ['css-layout', 'flex-sizing-intrinsic-subgrid', 'flex-grid-overflow-debugging', 'box-model', 'css-basics'],
    staff: [
      'Write down who decides the size, content or layout, for each shared component.',
      'Keep the HTML order equal to the reading order, and reorder only for looks in small ways.',
      'Test layouts with very long text, one item, many items and a narrow screen.',
      'Use `gap` and alignment instead of margin offsets.'
    ],
    sources: [
      ['W3C: CSS Flexible Box Layout Module', 'https://www.w3.org/TR/css-flexbox-1/'],
      ['W3C: CSS Grid Layout Module Level 2', 'https://www.w3.org/TR/css-grid-2/'],
      ['W3C: CSS Box Alignment Module', 'https://www.w3.org/TR/css-align-3/'],
      ['MDN: flex', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex'],
      ['MDN: Controlling ratios of flex items', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Controlling_flex_item_ratios'],
      ['MDN: min-width', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/min-width'],
      ['MDN: Subgrid', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid'],
      ['MDN: repeat()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat'],
      ['MDN: align-content', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/align-content'],
      ['MDN: justify-content', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/justify-content']
    ],
    portal: {
      good: [
        'Flexbox shares one line and lets content influence sizes. Grid defines rows and columns first. Choose by the number of directions and by who decides the size.',
        'Centre with flex or grid alignment, `margin: auto` or absolute with inset 0, and use `safe center` when content can overflow.'
      ],
      code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: '.box { display: grid; place-items: center; }\n.row { display: flex; justify-content: safe center; align-items: center; gap: 1rem; }' }
    }
  });
})();
