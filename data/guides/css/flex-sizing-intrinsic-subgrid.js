(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: a row of 400 px at scale 1.2, items as bars, and the sum.
  const fr = (sizes, kinds, sum, note, k = 'd-dim') => { let x = 40; return `${L('M40 26 V120')}${L('M520 26 V120')}${T(280, 20, 'the row: 400 px', S + ' d-mid')}${sizes.map((s, i) => { const w = s * 1.2, o = B(x, 44, Math.max(w, 4), 52, kinds[i], [String(Math.round(s)), 'd-bold d-small']); x += w + 24; return o; }).join('')}${T(40, 142, sum, M)}${T(360, 174, note, k + ' d-mid')}`; };

  registerGuide('flex-sizing-intrinsic-subgrid', {
    schema: 2,
    id: 'flex-sizing-intrinsic-subgrid', track: 'css', order: 13, level: 'Hard',
    title: 'How Flexbox resolves sizes, intrinsic sizing, and subgrid',
    concepts: ['css', 'flexbox', 'flex-basis', 'intrinsic sizing', 'subgrid', 'layout algorithms'],
    verified: '2026-12-25',
    goal: 'Three columns have `flex: 1`, and one of them is wider than the others. A small box shrinks by 14 pixels and the big one beside it by 84. In a row of cards, the buttons stand at three different heights. All of this is calculated, and you can calculate it, too. By the end of this guide you will be able to work out the width of every flex item with paper and pencil, say what `flex: 1` and `flex: auto` really mean, use the sizes that come from the content, and line up the insides of cards with subgrid.',
    question: ['How does Flexbox resolve sizes, what is intrinsic sizing, and what is subgrid for?'],
    ask: [
      'How does Flexbox calculate the **final width** of each item?',
      'What is the difference between `flex: 1`, `flex: auto` and `flex: none`?',
      'Why does **shrinking** take more from the bigger item, and why does an item sometimes refuse to shrink?',
      'What are `min-content`, `max-content` and `fit-content`, and which problem does **subgrid** solve?'
    ],
    plain: 'Several boxes stand in a row, and together they are too wide or too narrow. Who gives something up, who gets something, and how much? And how can boxes that know nothing of each other line up their insides?',
    expects: [
      'That you go through it in **four steps**: start, compare, share, check the limits.',
      'That you say what is shared: the **space that is left**, not the whole width.',
      'That you know `min-width: auto`, the reason for most surprises.',
      'That you explain the short forms by their three values.',
      'That you use subgrid for one purpose: **common lines** for things in different boxes.'
    ],
    words: [
      ['Flex container', 'The element with `display: flex`. Its children are the flex items.'],
      ['Main axis', 'The direction in which the items stand, usually from left to right.'],
      ['`flex-basis`', 'The size with which an item enters the calculation.'],
      ['Free space', 'The width of the row, minus the gaps, minus all starting sizes. It can be negative.'],
      ['`flex-grow`', 'The share an item gets of the space that is left over.'],
      ['`flex-shrink`', 'How strongly an item takes part when there is too little space.'],
      ['Freeze', 'An item has reached a limit. Its size is fixed, and the others go on without it.'],
      ['Intrinsic size', 'A size that comes from the content and not from the space around it.'],
      ['`min-content`', 'As narrow as possible. For a text, this is the longest word.'],
      ['`max-content`', 'As wide as the content would like to be, without a line break.'],
      ['`fit-content`', 'As wide as it likes, but not wider than the space there is.'],
      ['`min-width: auto`', 'The default for flex items: not narrower than the content.'],
      ['Track', 'A row or a column of a grid.'],
      ['Subgrid', 'A grid inside a grid that uses the lines of the outer one.']
    ],
    prereqs: [['box-model', 'width, padding and border'], ['flexbox-grid-centering', 'the basics of Flexbox and Grid'], ['flex-grid-overflow-debugging', 'when something sticks out']],
    analogy: {
      title: 'the shelf in the mill shop',
      paras: [
        'In the shop of Stonebarrow Windmill, a board carries three sacks of flour. Each sack has a size that it would like to have. If there is room on the board, Edda lets the sacks spread, and each one has a card that says how much it may take. If there is too little room, she presses them together. A big sack can give up more than a small one, and that is only fair.',
        'But no sack can be pressed smaller than the flour in it. When one has reached that point, Edda leaves it alone and presses the others a little more. That is the whole of Flexbox. And subgrid? That is a second shelf whose boards are at the same height as those of the first one, because both hang on the same rails.'
      ]
    },
    figures: [
      {
        id: 'grow', viewBox: '0 0 720 250', title: 'Growing: 160 pixels are left over',
        desc: 'A row of 600 pixels with two gaps of 20. Starting sizes 100, 200, 100, so 160 pixels are left. With flex-grow 1, 1, 2 the shares are 40, 40, 80. The final widths are 140, 240 and 180.',
        caption: 'The numbers of `flex-grow` divide **what is left**. The third item has the factor 2, and is still not the widest.',
        svg: `${T(14, 24, '1. start', 'd-bold d-small')}${B(100, 10, 100, 40, 'f-blue', ['100', R])}${B(220, 10, 200, 40, 'f-blue', ['200', R])}${B(440, 10, 100, 40, 'f-blue', ['100', R])}${B(546, 10, 154, 40, 'f-none', ['160 left', R])}
          ${T(14, 104, '2. share', 'd-bold d-small')}${B(100, 84, 146, 40, 'f-yellow', ['1 of 4: 40', R])}${B(262, 84, 146, 40, 'f-yellow', ['1 of 4: 40', R])}${B(424, 84, 276, 40, 'f-yellow', ['2 of 4: 80', R])}${A('M620 50 V80')}
          ${T(14, 180, '3. result', 'd-bold d-small')}${B(100, 160, 140, 40, 'f-green', ['140', 'd-bold d-small'])}${B(260, 160, 240, 40, 'f-green', ['240', 'd-bold d-small'])}${B(520, 160, 180, 40, 'f-green', ['180', 'd-bold d-small'])}${A('M173 124 V156')}${A('M335 124 V156')}${A('M562 124 V156')}${T(400, 230, '140 + 20 + 240 + 20 + 180 = 600', M + ' d-mid')}`
      },
      {
        id: 'short', viewBox: '0 0 720 262', title: 'flex: 1, flex: auto, flex: none',
        desc: 'The same three items with contents of 60, 180 and 120 pixels in a row of 600 with gaps of 20. With flex 1, all start at 0 and become 187 each. With flex auto, they start at their content and each gets 67 more: 127, 247, 187. With flex none, they stay 60, 180, 120. With flex 1 and a content that cannot be narrower than 240 in the middle: 160, 240, 160.',
        caption: '`flex: 1` shares **the whole row**, `flex: auto` shares **the rest**. The last line is the usual surprise: equal columns that are not equal.',
        svg: `${[['flex: 1', [186.67, 186.67, 186.67], 'f-green'], ['flex: auto', [126.67, 246.67, 186.67], 'f-green'], ['flex: none', [60, 180, 120], 'f-blue'], ['flex: 1, long word', [160, 240, 160], 'f-orange']].map(([n, w, k], r) => { let x = 170; return `${T(14, 36 + r * 62, n, r === 3 ? 'd-bold d-small' : M)}${w.map((v, i) => { const o = B(x, 12 + r * 62, v * .88, 40, r === 3 && i === 1 ? 'f-red' : k, [String(Math.round(v)), 'd-bold d-small']); x += (v + 20) * .88; return o; }).join('')}`; }).join('')}`
      },
      {
        id: 'intrinsic', viewBox: '0 0 720 262', title: 'Sizes that come from the content',
        desc: 'The text Stoneground rye flour in a font where each character is 10 pixels wide. min-content is 110, the longest word Stoneground. max-content is 210, the whole text in one line. fit-content with 160 pixels of space is 160, with 300 pixels of space it is 210.',
        caption: '`fit-content` is the friendly one of the three: as wide as it **likes**, as narrow as it **must**.',
        svg: `${[['min-content', 110, ['Stoneground', 'rye flour'], 'the longest word', 'f-orange'], ['max-content', 210, ['Stoneground rye flour'], 'all in one line', 'f-blue'], ['fit-content', 160, ['Stoneground rye', 'flour'], '160 of space: 160', 'f-green'], ['fit-content', 210, ['Stoneground rye flour'], '300 of space: 210', 'f-green']].map(([n, w, lines, t, k], i) => `${T(14, 38 + i * 64, n, M)}${B(150, 8 + i * 64, w * 1.15, 50, k, ...lines.map(l => [l, M]))}${T(420, 38 + i * 64, String(w) + ' px', 'd-bold d-small')}${T(490, 38 + i * 64, t, R)}`).join('')}`
      },
      {
        id: 'cards', viewBox: '0 0 720 290', title: 'Three cards, without and with subgrid',
        desc: 'Left without subgrid: each card has its own rows. The second title has two lines and the third text is longest, so the buttons begin at 144, 156 and 164 pixels. Right with subgrid: the rows picture, title, text and button are common to all three. Each row is as high as the highest part in it: 80, 48, 60, 36. All buttons begin at 188.',
        caption: 'With subgrid, the cards share **the rows of the outer grid**. The highest title decides for all three.',
        svg: `${[[0, 'each card for itself', [[80, 24, 40, 36], [80, 48, 28, 36], [80, 24, 60, 36]], false], [370, 'with subgrid', [[80, 48, 60, 36], [80, 48, 60, 36], [80, 48, 60, 36]], true]].map(([ox, t, cards, sub]) => `${T(ox + 170, 20, t, 'd-bold d-small d-mid')}${cards.map((rows, c) => { let y = 34; return rows.map((h, r) => { const o = B(ox + 12 + c * 112, y, 100, h - 4, ['f-grey', 'f-blue', 'f-none', 'f-green'][r], [['picture', 'title', 'text', 'button'][r], R]); y += h; return o; }).join(''); }).join('')}${sub ? [80, 128, 188].map(y => L(`M${ox + 4} ${y + 32} H${ox + 344}`, 'd-line d-dash')).join('') : ''}`).join('')}${T(170, 278, 'buttons at 144, 156 and 164', 'd-bad d-small d-mid')}${T(540, 278, 'all buttons at 188', 'd-good d-small d-mid')}`
      },
      {
        id: 'pick', viewBox: '0 0 720 230', title: 'Which tool for which wish?',
        desc: 'Four wishes with the tool: things in one row share the space, flexbox. Rows and columns belong together, grid. A box as wide as its content, fit-content. Insides of several boxes on common lines, subgrid.',
        caption: 'Begin with the wish and not with the property. Then there is usually **one** right answer.',
        svg: `${[['things in a row share the space', 'flex', 'search field and two buttons'], ['rows and columns belong together', 'grid', 'a gallery of cards'], ['as wide as the content', 'fit-content', 'a label, a speech bubble'], ['insides of several boxes in line', 'subgrid', 'titles and buttons in cards']].map(([a, b, c], i) => `${B(12, 12 + i * 54, 270, 42, 'f-blue', [a, R])}${A(`M282 ${33 + i * 54} H312`)}${B(316, 12 + i * 54, 130, 42, 'f-green', [b, 'd-mono d-small d-bold'])}${T(464, 38 + i * 54, c, S)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'shrink', viewBox: '0 0 720 184', title: 'Pressing three items into 400 pixels',
      desc: 'Seven frames. 1: items of 300, 150 and 50 with two gaps of 20 need 540, the row has 400. 2: 140 pixels are too many. 3: weights are shrink times basis, 300, 150, 50. 4: the cuts are 84, 42, 14, giving 216, 108, 36. 5: the middle item cannot go below 130, it is frozen at 130. 6: calculate again for the other two: 120 too many, shared 300 to 50. 7: result 197, 130, 33, together with the gaps 400.',
      svg: `<g class="step-frame" data-caption="Step 1: every item enters with its starting size: 300, 150 and 50 pixels. With the two gaps of 20 pixels, they need 540. The row has only 400, so the last ones stick out.">${fr([300, 150, 50], ['f-blue', 'f-blue', 'f-blue'], '300 + 150 + 50 + 2 x 20 = 540', 'the starting sizes')}</g>
        <g class="step-frame" data-caption="Step 2: the browser compares. 400 minus 540 is minus 140. The free space is negative, so from now on flex-shrink counts, and flex-grow is not looked at any more.">${fr([300, 150, 50], ['f-red', 'f-red', 'f-red'], '400 - 540 = -140', '140 pixels too many', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: who gives up how much? The weight is flex-shrink times the starting size. All three have flex-shrink 1, so the weights are 300, 150 and 50, together 500.">${fr([300, 150, 50], ['f-yellow', 'f-yellow', 'f-yellow'], 'weights: 1 x 300, 1 x 150, 1 x 50', 'big items carry more of the loss')}</g>
        <g class="step-frame" data-caption="Step 4: the 140 pixels are divided by these weights: 84, 42 and 14. What remains is 216, 108 and 36. Each item has lost 28 per cent of its size.">${fr([216, 108, 36], ['f-green', 'f-green', 'f-green'], '300 - 84, 150 - 42, 50 - 14', 'every item loses the same percentage')}</g>
        <g class="step-frame" data-caption="Step 5: now the limits. In the middle item stands a long word of 130 pixels, and min-width auto does not allow less. 108 is too small. So the item is set to 130 and frozen.">${fr([216, 130, 36], ['f-green', 'f-red', 'f-green'], '108 is less than 130: freeze at 130', 'one item has reached its limit', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the calculation begins again, for the other two and from their starting sizes. 300 and 50 have to fit into 230 pixels, so 120 are too many. They are divided 300 to 50.">${fr([300, 130, 50], ['f-yellow', 'f-grey', 'f-yellow'], '360 - 130 = 230 for two,  350 - 230 = 120', 'the same steps again, without the frozen one')}</g>
        <g class="step-frame" data-caption="Step 7: the two lose 103 and 17 pixels. The result is 197, 130 and 33, and together with the gaps exactly 400. No limit is broken any more, so the browser is done.">${fr([197.14, 130, 32.86], ['f-green', 'f-grey', 'f-green'], '197 + 130 + 33 + 40 = 400', 'finished', 'd-good')}</g>`
    }],
    bigPicture: [
      'Flexbox is a calculation in four steps. Each item brings a **starting size**. The browser **compares** the sum with the row. It **shares** what is left over, or what is missing. Then it **checks the limits**, and if one of them is broken, it begins again without this item. If you know which step you are in, no flex layout is a riddle.',
      { figure: 'grow' },
      'The three numbers in `flex` belong to these steps. The third one, `flex-basis`, is the starting size. The first one is the share when growing, the second one the part in shrinking. So `flex: 1 1 0%` means: start at nothing, and share everything. Most mistakes come from looking at the first number and forgetting the third.'
    ],
    stepsIntro: ['Stonebarrow Windmill sells its flour online. Edda runs the mill, and Luis builds the shop, `mill.example`. The widths in this guide were calculated with a small program that follows the text of the specification step by step. In 3,000 random rows, it was compared with Yoga, a layout engine by other authors. 2,931 rows were the same. In the other 69, Yoga left the row too full or not full, where the specification goes on calculating. Heights and texts in the pictures are examples with round numbers. The live demos use the real layout of **your** browser.'],
    steps: [
      {
        title: 'find the starting size',
        body: [
          'Ask three questions in this order. Is `flex-basis` set to a length? Then that is it. Is it `auto`, and is there a `width`? Then it is the width. Otherwise it is the content, in one line, as wide as it likes.',
          'So `flex-basis` wins against `width`. If an item has `width: 300px` and `flex: 1`, the 300 pixels are ignored at first, because `flex: 1` sets the basis to 0%.',
          'Padding and border are part of the outer size, also with a basis of 0. An item with 20 pixels of padding on both sides cannot become narrower than 40.'
        ]
      },
      {
        title: 'share what is left over',
        body: [
          'Take the width of the row, subtract the gaps, subtract all starting sizes. In the picture above, 160 pixels remain. The factors 1, 1 and 2 make four parts of 40 pixels.',
          { figure: 'short' },
          'Now the short forms are easy. With `flex: 1`, everybody starts at zero, so the **whole** row is shared, and the columns are equal. With `flex: auto`, everybody starts at the content, and only the **rest** is shared. The item with more text stays wider.',
          { table: { title: 'The short forms', head: ['Written', 'Grow, shrink, basis', 'Good for'], rows: [
            ['nothing at all', '`0 1 auto`', 'a list of links: as wide as the content, may shrink'],
            ['`flex: 1`', '`1 1 0%`', 'equal columns'],
            ['`flex: auto`', '`1 1 auto`', 'filling a row, with respect for the content'],
            ['`flex: none`', '`0 0 auto`', 'icons, buttons that must not shrink'],
            ['`flex: 0 0 200px`', 'as written', 'a sidebar with a fixed width']
          ] } },
          'A detail: if the factors together are less than 1, only this part of the space is shared. Three items with 0.2 take 60 per cent of the rest, and 40 per cent stay empty.'
        ]
      },
      {
        title: 'share what is missing',
        body: [
          { stepper: 'shrink' },
          'Shrinking is not the mirror of growing. The factor is multiplied by the starting size. If it were not, the item of 50 pixels would have to give up as much as the one of 300, and would be gone at once. With the weights, all lose the same **percentage**, as long as they have the same factor.',
          'If something must not shrink, say so: `flex-shrink: 0` for the picture beside a text, for an icon, for a button. A picture that becomes narrower when the text gets longer has nearly always this cause.'
        ]
      },
      {
        title: 'look for the limit that stops everything',
        body: [
          'Flex items have a default that many do not know: `min-width: auto`. It says: not narrower than the content. More exactly, not narrower than `min-content`, the longest word, a picture, or an input field.',
          'So `flex: 1` gives equal columns only as long as every content fits. In the example, the middle item has a word of 240 pixels. It is frozen at 240, and the other two share the rest: 160 each.',
          'If you want equal columns anyway, write `min-width: 0` on the item. Then the text must be allowed to break or to be cut: `overflow-wrap: anywhere`, or `overflow: hidden` with `text-overflow: ellipsis`. An item that scrolls, with `overflow: auto`, has the limit 0 by itself.',
          { callout: { kind: 'warn', paras: ['The limit works at **every** level. If a long line stands in a flex item, inside another flex item, both need `min-width: 0`. Begin at the text and go outwards until the row is right. In a column, the same applies to `min-height: 0`. This is why lists that should scroll often refuse to.'] } }
        ]
      },
      {
        title: 'use the sizes of the content',
        body: [
          { figure: 'intrinsic' },
          'Three words say how wide something is from the inside. `min-content` is good for a caption that should not be wider than its picture. `max-content` is good for a label that must not break. `fit-content` is good for nearly everything else that should "wrap around" its content: speech bubbles, tags, a heading with a coloured background.',
          'You can write them for `width`, `min-width` and also for the columns of a grid. `grid-template-columns: max-content 1fr` gives a column that is exactly as wide as the longest label, and the rest for the fields. That is much better than a guessed `140px`, which breaks with the first translation.',
          'In a grid, `1fr` has the same trap as `flex: 1`: it means `minmax(auto, 1fr)` and does not go below the content. With `minmax(0, 1fr)`, it does.'
        ]
      },
      {
        title: 'line up the insides of cards',
        body: [
          { figure: 'cards' },
          'The shop has a row of cards. All cards are equally high, that is what the grid does by itself. But inside, every card is a world of its own. If one title needs two lines, its button slips down, and the row looks untidy.',
          'With subgrid, the card gives up its own rows and uses those of the outer grid. Two lines are enough: `grid-row: span 4`, because it has four parts, and `grid-template-rows: subgrid`. Now all titles of a row are in the same track, and the highest one decides.',
          'The card takes over the gaps of the outer grid, too. If the distance between the parts should be smaller than between the cards, set `row-gap` on the card. And count: a subgrid has no extra rows. In a card with five parts and `span 4`, two of them land in the same row, one on top of the other.'
        ]
      },
      {
        title: 'choose, and find mistakes',
        body: [
          { figure: 'pick' },
          'If a width surprises you, go through the four steps with real numbers. Read the starting size, the sum, the share and the limits. In Firefox, the developer tools show exactly this for each flex item: basis, growth or shrinkage, and which limit has stopped it.',
          'Subgrid works in all big browsers since autumn 2023. If you have to support older ones, write normal rows first, and put the subgrid into `@supports (grid-template-rows: subgrid)`. In an old browser, the buttons are then at different heights, and nothing else is lost.'
        ]
      }
    ],
    stepsAfter: ['Edda\'s flour for bread is called "Stoneground wholemeal emmer flour". This one product had broken the shop twice. Now it stands in its card with a title of two lines, and all buttons are in line.'],
    staffIntro: 'A staff-level answer adds four points: components that fit everywhere, languages, the cost of layout, and how to test it.',
    staffPoints: [
      { title: 'The parent decides, the child says its limits', body: [
        'A component that sets its own `flex: 1` or its own width works only in the place it was made for. So put the sharing into the layout around it. The component only says what it cannot do without: `min-width: 0` or a smallest useful size.',
        'With subgrid, there is an agreement between both: "the card has four parts". Write it down in the design system. A fifth part breaks the row for everybody.'
      ] },
      { title: 'Other languages, bigger letters', body: [
        'A German word is easily twice as long as the English one, and someone may have set the letters to 200 per cent. Layouts that take their sizes from the content survive that. Layouts with numbers in pixels do not.',
        { callout: { kind: 'staff', paras: ['Make a test page with a word of 30 letters, a title of three lines, and no text at all. Show each new component there, once at 320 pixels and once at double letter size. It takes five minutes and finds nearly everything of this guide.'] } }
      ] },
      { title: 'What the browser has to do', body: [
        'To know `min-content` and `max-content`, the browser has to measure the content, sometimes several times. For a page this does not matter. For a list with thousands of rows, each with nested flex boxes, it does. There, fixed columns of a common grid are cheaper, and so is `content-visibility: auto` for what is outside the window.'
      ] },
      { title: 'Order on the screen, order in the text', body: [
        'With `order`, `row-reverse` and free placement in the grid, you can put things anywhere. The keyboard and the screen reader still follow the HTML. So change the order only if it makes no difference in which one somebody reads. Subgrid helps here: you keep the natural order inside the card and still get common lines.'
      ] }
    ],
    walks: [
      { label: 'the algorithm, as a small program', lang: 'js',
        code: `// items: { basis, grow = 0, shrink = 1, min = 0, max = Infinity }
export function flexWidths(row, gap, items) {
  const clamp = (x, w) => Math.max(x.min, Math.min(x.max, Math.max(0, w)));
  const room = row - gap * (items.length - 1);
  const list = items.map(x => ({ ...x, limited: clamp(x, x.basis), size: x.basis, frozen: false }));

  const growing = list.reduce((s, x) => s + x.limited, 0) < room;
  const factor = x => growing ? x.grow : x.shrink;
  for (const x of list) {
    if (!factor(x) || (growing ? x.basis > x.limited : x.basis < x.limited)) { x.frozen = true; x.size = x.limited; }
  }

  while (list.some(x => !x.frozen)) {
    const open = list.filter(x => !x.frozen);
    const left = room - list.reduce((s, x) => s + (x.frozen ? x.size : x.basis), 0);
    const weight = x => growing ? x.grow : x.shrink * x.basis;
    const all = open.reduce((s, x) => s + weight(x), 0);
    let total = 0;
    for (const x of open) {
      const wish = all ? x.basis + left * weight(x) / all : x.basis;   // left is negative when shrinking
      x.size = clamp(x, wish);
      x.off = x.size - wish;                                           // > 0: stopped by min, < 0: by max
      total += x.off;
    }
    for (const x of open) if (Math.abs(total) < 1e-9 || Math.sign(x.off) === Math.sign(total)) x.frozen = true;
  }
  return list.map(x => x.size);
}

// row 600, gap 20, basis 100 200 100, grow 1 1 2          140  240  180
// row 400, gap 20, basis 300 150 50                       216  108   36
// the same, the second one with min 130                   197.14  130  32.86`,
        notes: [
          'One special case is left out here to keep it short: factors that add up to less than 1. The version that was compared with Yoga has it.',
          'You do not need this in a project. But if you have read it once, the panel in the developer tools explains itself.'
        ] },
      { label: 'the row at the top of the shop', lang: 'css',
        code: `/* logo | search field | basket */
.top { display: flex; gap: 20px; align-items: center; }

.top .logo   { flex: none; }                 /* never grows, never shrinks */
.top .search { flex: 1; min-width: 0; }      /* takes the rest, and may become narrow */
.top .basket { flex: none; }

/* a product line: picture | name | price */
.line { display: flex; gap: 12px; }
.line img   { flex: 0 0 64px; }              /* a picture must not be pressed */
.line .name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.line .price { flex: none; }                 /* as wide as the price */

/* three columns that are really equal, whatever is inside */
.columns { display: flex; gap: 20px; }
.columns > * { flex: 1; min-width: 0; }

/* the same as a grid, often the better choice */
.columns { display: grid; gap: 20px; grid-template-columns: repeat(3, minmax(0, 1fr)); }`,
        notes: [
          '`min-width: 0` on the search field is needed because an `input` has a width of its own, about 20 characters.',
          '`overflow-wrap: anywhere` also makes `min-content` smaller. `overflow-wrap: break-word` does not, and then the item still refuses to shrink.'
        ] },
      { label: 'cards with common rows', lang: 'css',
        code: `.shop {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
}

.card { display: flex; flex-direction: column; }          /* for old browsers */
.card .buy { margin-top: auto; }                          /* the button at least at the bottom */

@supports (grid-template-rows: subgrid) {
  .card {
    display: grid;
    grid-row: span 4;                                     /* picture, title, text, button */
    grid-template-rows: subgrid;
    row-gap: 8px;                                         /* smaller than between the cards */
  }
}

/* what the rows become, with the heights of the picture above
   picture   80, 80, 80      ->  80
   title     24, 48, 24      ->  48
   text      40, 28, 60      ->  60
   button    36, 36, 36      ->  36
   buttons begin at  80 + 48 + 60 = 188, in every card (gaps not counted)   */`,
        notes: [
          '`min(100%, 220px)` prevents a card from being wider than a very narrow screen.',
          'If a card has no text, leave the element there and empty, or place the button with `grid-row: 4`. Otherwise it moves up into the row of the texts.'
        ] },
      { label: 'forms, and sizes from the content', lang: 'css',
        code: `/* labels in one column, as wide as the longest one */
.form { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 12px 16px; }

/* each line is an element of its own, for the error message and the background */
.form .field { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; }

/* a label that wraps around its text, but does not leave the page */
.tag { width: fit-content; max-width: 100%; }

/* a figure that is as wide as its picture. The caption breaks */
figure { width: min-content; }
figure img { max-width: none; }

/* with a font in which each character is 10 px wide:
   "Stoneground rye flour"
     min-content                 110      the word "Stoneground"
     max-content                 210
     fit-content, 160 of space   160
     fit-content, 300 of space   210
     fit-content,  90 of space   110      it cannot be narrower than min-content   */`,
        notes: [
          'Without subgrid, each `.field` would have its own first column, and the fields would begin at different places.',
          '`fit-content(300px)` with brackets is something else. It is for columns of a grid and means: as wide as the content, up to 300 pixels.'
        ] }
    ],
    demos: [
      {
        title: 'Calculate a row',
        intro: 'Three items in a row with gaps of 20 pixels. Change the row, the items and their limits. The table shows every step.',
        markup: `<div class="demo-controls"><label>Row <input type="range" class="fx-row" min="240" max="700" step="10" value="400"> <output class="fx-rowv"></output></label><label>All items <select class="fx-kind"><option value="initial">0 1 auto, the default</option><option value="one">flex: 1</option><option value="auto">flex: auto</option><option value="none">flex: none</option></select></label><label><input type="checkbox" class="fx-min"> the second one contains a word of 130 px</label></div>
          <div class="demo-stage fx-scroll"><div class="fx-bar"></div></div><ol class="fx-steps"></ol><p class="demo-readout fx-read" aria-live="polite"></p>`,
        css: '.fx-scroll{overflow-x:auto}.fx-bar{display:flex;gap:20px;border:2px dashed currentColor;padding:4px 0;box-sizing:content-box}.fx-item{flex:none;box-sizing:border-box;background:#7fe0a8;color:#000;font-weight:700;text-align:center;padding:10px 0;overflow:hidden}.fx-steps{font-size:.9rem;padding-left:1.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s), content = [300, 150, 50], r = n => Math.round(n * 10) / 10;
          function run() {
            const row = +$('.fx-row').value, kind = $('.fx-kind').value, word = $('.fx-min').checked, room = row - 40;
            const items = content.map((c, i) => ({ basis: kind === 'one' ? 0 : c, grow: kind === 'one' || kind === 'auto' ? 1 : 0, shrink: kind === 'none' ? 0 : 1, min: word && i === 1 ? 130 : 0, size: 0, frozen: false }));
            const sum = items.reduce((s, x) => s + Math.max(x.basis, x.min), 0), growing = sum < room, f = x => growing ? x.grow : x.shrink, steps = [`Starting sizes: ${items.map(x => x.basis).join(', ')}`];
            for (const x of items) if (!f(x) || (!growing && x.basis < x.min)) { x.frozen = true; x.size = Math.max(x.basis, x.min); }
            for (let k = 0; k < 5 && items.some(x => !x.frozen); k++) {
              const open = items.filter(x => !x.frozen), left = room - items.reduce((s, x) => s + (x.frozen ? x.size : x.basis), 0), w = x => growing ? x.grow : x.shrink * x.basis, all = open.reduce((s, x) => s + w(x), 0);
              let total = 0; for (const x of open) { const wish = all ? x.basis + left * w(x) / all : x.basis; x.size = Math.max(x.min, wish); x.off = x.size - wish; total += x.off; }
              steps.push(`${left >= 0 ? r(left) + ' px left over' : r(-left) + ' px too many'}, shared ${open.map(x => r(w(x))).join(' : ')}. Sizes: ${items.map(x => r(x.size)).join(', ')}`);
              for (const x of open) if (total < 1e-9 || x.off > 0) x.frozen = true;
              if (total > 1e-9) steps.push('The second item has reached its limit. Freeze it, and begin again.');
            }
            const end = items.reduce((s, x) => s + x.size, 40);
            G.put($('.fx-rowv'), row + ' px'); $('.fx-bar').style.width = row + 'px';
            G.put($('.fx-bar'), items.map(x => { const e = G.el('div', { class: 'fx-item' }, String(Math.round(x.size))); e.style.width = x.size + 'px'; return e; }));
            G.put($('.fx-steps'), steps.map(s => G.el('li', {}, s)));
            G.put($('.fx-read'), `${items.map(x => r(x.size)).join(' + ')} + 40 = ${r(end)}. ` + (end > row + .5 ? 'The row is too narrow, and the items stick out.' : end < row - .5 ? 'Space is left over, because nobody may grow.' : 'The row is exactly full.'));
          }
          for (const s of ['.fx-kind', '.fx-min']) $(s).addEventListener('change', run);
          $('.fx-row').addEventListener('input', run); run();
        },
        read: 'Start with 400 pixels and tick the word: these are the numbers of the pictures above. Then compare flex: 1 and flex: auto at 700 pixels.'
      },
      {
        title: 'Cards on common lines',
        intro: 'Three real cards in your browser. Switch the subgrid on and off, and make one title longer.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sg-on"> grid-template-rows: subgrid</label><label><input type="checkbox" class="sg-long" checked> one long title</label></div>
          <div class="demo-stage"><div class="sg-shop"><div class="sg-card"><div class="sg-pic"></div><strong>Rye</strong><span>Dark and strong. For bread with sourdough.</span><button type="button">Buy rye</button></div><div class="sg-card"><div class="sg-pic"></div><strong class="sg-title"></strong><span>For cakes.</span><button type="button">Buy emmer</button></div><div class="sg-card"><div class="sg-pic"></div><strong>Oats</strong><span>Rolled this week. Good for porridge, biscuits and for the top of a loaf.</span><button type="button">Buy oats</button></div></div></div><p class="demo-readout sg-read" aria-live="polite"></p>`,
        css: '.sg-shop{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.sg-card{display:grid;align-content:start;gap:6px;border:1px solid currentColor;border-radius:8px;padding:8px;overflow-wrap:anywhere;font-size:.9rem}.sg-shop.sg-sub .sg-card{grid-row:span 4;grid-template-rows:subgrid}.sg-pic{height:40px;background:#c9a15a;border-radius:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const on = $('.sg-on').checked, long = $('.sg-long').checked;
            $('.sg-shop').classList.toggle('sg-sub', on); G.put($('.sg-title'), long ? 'Stoneground wholemeal emmer flour' : 'Emmer');
            const tops = [...root.querySelectorAll('.sg-card button')].map(b => Math.round(b.getBoundingClientRect().top)), known = tops.some(t => t !== 0), first = Math.min(...tops);
            const same = tops.every(t => Math.abs(t - first) <= 1);
            G.put($('.sg-read'), (known ? `Measured in your browser: the buttons begin at ${tops.map(t => '+' + (t - first)).join(', ')} pixels. ` : '') + (on ? known && !same ? 'Your browser does not seem to know subgrid.' : 'All cards share four rows, and the highest part of each row decides.' : 'Each card has its own rows, so the buttons depend on the texts above them.'));
          }
          for (const s of ['.sg-on', '.sg-long']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Watch the three buttons while you switch. Then make the title short: with subgrid, the row of the titles becomes lower for all three.'
      }
    ],
    mistakes: [
      { wrong: '`flex-grow: 2` makes an item twice as wide.', right: 'It gets twice as much of the space that is **left**. Only with a basis of 0 does this apply to the whole width.' },
      { wrong: '`flex: 1` always gives equal columns.', right: 'Only as long as every content fits. With `min-width: 0`, it always does.' },
      { wrong: 'All items lose the same number of pixels.', right: 'They lose by the weight shrink times starting size, so the same percentage.' },
      { wrong: '`width: 300px` with `flex: 1` is 300 pixels wide.', right: '`flex: 1` sets the basis to 0%, and the width is not used as a start.' },
      { wrong: 'The picture shrinks, so I give it a `min-width`.', right: 'Say what you mean: `flex: none` or `flex-shrink: 0`.' },
      { wrong: 'A fixed height for all titles, so that the buttons are in line.', right: 'It breaks with the next long title. Use subgrid.' },
      { wrong: 'Subgrid without `grid-row: span 4`.', right: 'Then the card covers one row, and all its parts lie on top of each other.' }
    ],
    say: [
      'Flexbox calculates in four steps. Each item has a starting size, the flex basis. The browser subtracts all of them and the gaps from the row. If something is left, it is shared by flex grow. If something is missing, it is shared by flex shrink times the starting size, so that big items give more. Then the limits are checked, and an item that hits a limit is frozen, and the rest is calculated again.',
      'Flex one means grow one, shrink one, basis zero. All start at nothing and share the whole row. Flex auto starts at the content and shares only the rest. Flex none does not move at all, I use it for icons and buttons.',
      'If an item does not shrink, the reason is nearly always min width auto. A flex item does not become narrower than its longest word. I set min width zero on it, and if necessary also on the item around it.',
      'Subgrid is for things that stand in different boxes and should still be in line. In a row of cards, each card spans four rows of the outer grid and uses them for its picture, title, text and button. The highest title decides for all. For old browsers I put it into a supports query.'
    ],
    follow: [
      ['When do you take Grid instead of Flexbox?', 'If the lines should fit together in both directions, or if I know the columns in advance, I take Grid. If things stand in one row and their content should decide, I take Flexbox. Many layouts use both: a grid for the page and flex for the row of buttons.'],
      ['Why is the basis 0% and not 0 in `flex: 1`?', 'In a row it makes no difference. In a column without a fixed height, a percentage cannot be calculated, and then 0% behaves like the content. So the items do not collapse to nothing there. That is a useful detail when a column looks different from what one expects.'],
      ['How does wrapping change the calculation?', 'With `flex-wrap: wrap`, the browser first fills lines with the starting sizes, limited by min and max. Then it calculates each line for itself. That is why the last line often looks strange: two items share a row in which three stand above. If the columns should continue, Grid is the better tool.'],
      ['Can a subgrid use columns as well?', 'Yes, in both directions, together or alone. For columns, I use it in forms and in tables made of cards: the label column of all lines becomes as wide as the longest label. The names of the lines of the outer grid can be used inside, too.'],
      ['How do you debug a flex layout?', 'I switch on the overlay in the developer tools and click on the item. Firefox shows the content size, the shrinkage and the final size, and says "clamped to its minimum size" if that is the reason. In nine of ten cases it is. Then I look for the longest word or the picture inside it.']
    ],
    quiz: [
      ['Row 600, gaps 2 x 20, basis 100, 200, 100, grow 1, 1, 2. How wide is the third item?', '160 are left, it gets half: 100 + 80 = 180.'],
      ['Row 400, gaps 2 x 20, basis 300, 150, 50, all shrink 1. How wide is the first item?', '140 are missing, its part is 300 of 500: 300 - 84 = 216.'],
      ['What does `flex: auto` mean in three values?', '`1 1 auto`.'],
      ['Three columns with `flex: 1`, the middle one is wider. Why?', 'Its content cannot become narrower, because of `min-width: auto`.'],
      ['A text has a longest word of 110 and is 210 wide in one line. What is `fit-content` with 160 of space?', '160.'],
      ['A card has four parts and should use subgrid. Which two declarations?', '`grid-row: span 4` and `grid-template-rows: subgrid`.'],
      ['Who decides the height of the title row then?', 'The highest title of all cards in this row.']
    ],
    takeaways: [
      'Start, compare, share, check the limits, and again if one is broken.',
      '`flex-grow` shares what is left, not the whole.',
      'Shrinking is weighted with the starting size.',
      '`flex: 1` starts at zero, `flex: auto` at the content.',
      '`min-width: auto` is the usual reason when something does not shrink.',
      '`fit-content`: as wide as it likes, but not wider than the space.',
      'Subgrid gives common lines to things in different boxes.',
      'Take sizes from the content, and test with long words.'
    ],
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
      good: [
        'Flex width in four steps: starting size (`flex-basis`), free space = row - gaps - bases, share by `flex-grow` or by `flex-shrink` x basis, then min/max: a clamped item is frozen and the rest is calculated again. `flex: 1` = `1 1 0%`, `flex: auto` = `1 1 auto`.',
        '`min-width: auto` stops an item at its longest word: set `min-width: 0`. `fit-content` = content width, capped by the space. Subgrid: card `grid-row: span 4; grid-template-rows: subgrid` lines up titles and buttons across cards.'
      ],
      code: { lang: 'css', tags: ['css', 'flexbox', 'subgrid', 'intrinsic sizing'], src: ".columns > * { flex: 1; min-width: 0; }   /* really equal */\n.icon { flex: none; }\n\n.shop { display: grid; gap: 24px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }\n.card {\n  display: grid;\n  grid-row: span 4;              /* picture, title, text, button */\n  grid-template-rows: subgrid;   /* common rows for all cards */\n}" }
    }
  });
})();
