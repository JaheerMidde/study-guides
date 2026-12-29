(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('flexbox-grid-centering', {
    schema: 3,
    id: 'flexbox-grid-centering',
    track: 'css',
    order: 5,
    level: 'Easy',
    title: 'Flexbox vs Grid, and how to centre anything',
    concepts: ['css', 'flexbox', 'grid', 'layout', 'centring'],
    verified: '2026-12-29',
    goal: 'After this guide you can choose between flexbox and grid, and centre anything in two lines.',
    ask: ['What is the main difference between **Flexbox** and **Grid**?', 'What do `justify`, `align` and `place` mean, and on which axis do they act?', 'How do `flex-grow`, `flex-shrink` and `flex-basis` share out space?', 'How do you centre something, and what happens when it is **larger** than its box?'],
    plain: 'There are two modern ways to arrange things in CSS. Which one do I take when, and how do I put something in the middle?',
    start: {
      know: 'You know the box model and have seen `display: flex` before.',
      need: 'Try every example. Layout is something that you understand with your eyes and not by reading.'
    },
    words: [
      ['Flexbox', 'Arranges things in **one** direction: a row or a column.'], ['Grid', 'Arranges things in rows **and** columns.'], ['Container', 'The parent with `display: flex` or `grid`.'], ['Item', 'A direct child of the container.'], ['Main axis', 'The direction in which flexbox arranges.'], ['Cross axis', 'The direction across it.'], ['gap', 'The distance between the items.'], ['fr', 'A share of the free space in the grid.'],
      ['align-content', 'Shares the free space between **lines**, not inside a line.']
    ],
    big: [
      { figure: 'both' },
      { table: { title: 'Flexbox or grid?', head: ['', 'Flexbox', 'Grid'], rows: [['Directions', 'One', 'Two'], ['Who decides the size?', 'The content', 'You define the columns first'], ['Good for', 'Menu, row of buttons, icon with text', 'Page layout, gallery, form']] } },
      'You do not have to decide for one of them. Real pages use both: a grid for the page, and flexbox inside the header.'
    ],
    lesson: [
      {
        title: 'Flexbox: one direction',
        body: [
          { word: ['Flexbox', 'You switch it on at the **parent**. The children then stand next to each other.'] },
          { word: ['Container', 'The element with `display: flex`.'] },
          { word: ['Item', 'Only **direct** children are arranged, not the grandchildren.'] },
          { word: ['gap', 'Space only between the items, not at the edge.'] },
          { play: { id: 'row', title: 'Try it', height: 130, task: 'Change `row` to `column`. Then remove `display: flex` altogether.', html: "<style>\n  .box { display: flex; flex-direction: row; gap: 10px; }\n  .box > * { background: lightblue; color: black; padding: 10px; }\n</style>\n\n<div class=\"box\">\n  <div>One</div>\n  <div>Two</div>\n  <div>Three</div>\n</div>" } },
          { word: ['Main axis', 'With `row` it goes from left to right, with `column` from top to bottom.'] },
          { word: ['Cross axis', 'Always across the main axis.'] },
          { think: { q: 'With `flex-direction: column`, in which direction does the main axis go?', a: 'From top to bottom. So `justify-content` then moves things up and down. This is the most frequent confusion.' } }
        ]
      },
      {
        title: 'justify and align',
        body: [
          'Two words, two directions:',
          { figure: 'axes' },
          { lines: { lang: 'css', rows: [
            ['justify-content: center;', 'Along the **main** axis. For a row: left and right.'],
            ['align-items: center;', 'Along the **cross** axis. For a row: up and down.'],
            ['justify-content: space-between;', 'The first at the start, the last at the end, the rest evenly between them.'],
            ['align-items: stretch;', 'The default: all items are equally high.']
          ] } },
          { demo: 0 },
          'In a grid, the directions are fixed: `justify` is always left and right, `align` always up and down. `place-items` sets both at once.',
          { think: { q: '`align-items: center` does nothing in your row. Why?', a: 'The container is probably only as high as its content. Then there is no free space to share. Give it a height, for example `min-height: 200px`.' } }
        ]
      },
      {
        title: 'align-items or align-content?',
        body: [
          'These two names look nearly the same, and with one single line you see no difference at first. As soon as there are several lines, they do different things:',
          { word: ['align-content', 'It moves **all lines together** in the free height. `align-items` moves each item within **its own** line.'] },
          { play: { id: 'content', title: 'Try it: several lines', task: 'Change `align-content` to `space-between`, and then `align-items` to `start`. Which one moves whole lines?', html: "<style>\n  .box { display: flex; flex-wrap: wrap; gap: 6px; width: 180px; height: 170px; border: 1px solid grey;\n         align-content: center; align-items: center; }\n  .box div { background: lightblue; color: black; width: 50px; padding: 4px; }\n  .tall { height: 40px; }\n</style>\n<div class=\"box\">\n  <div>1</div><div class=\"tall\">2</div><div>3</div>\n  <div>4</div><div>5</div>\n</div>" } },
          { table: { title: 'All six words in one table', head: ['', 'the whole content (lines, columns)', 'each item in its place', 'one single item'], rows: [
            ['main axis, or left and right', '`justify-content`', '`justify-items` (only grid)', '`justify-self` (only grid)'],
            ['cross axis, or up and down', '`align-content`', '`align-items`', '`align-self`']
          ] } },
          'So the second word says **what** is moved: `content` everything together, `items` each one in its place, `self` only this one.',
          'In flexbox, `align-content` has an effect only with `flex-wrap: wrap`. Without it, there is one line, and it is always as high as the container.',
          'And something new: in current browsers `align-content: center` also works in a **normal block**, without flex and grid. It is the shortest way to centre something vertically: `height: 200px; align-content: center`.',
          { think: { q: 'Your grid has three columns of 100 pixels and is 500 pixels wide. How do you get the columns into the middle?', a: '`justify-content: center`. The columns together are the content. `justify-items` would only move the things inside each column.' } }
        ]
      },
      {
        title: 'Growing and shrinking',
        body: [
          'Three properties on the **item** decide who gets the free space:',
          { lines: { lang: 'css', rows: [
            ['flex-basis: 200px;', 'The size at the beginning.'],
            ['flex-grow: 1;', 'If there is space left: take one share of it. 0 is the default.'],
            ['flex-shrink: 1;', 'If there is too little space: get smaller. 1 is the default, 0 means never.'],
            ['flex: 1;', 'Short for `1 1 0%`: start at zero and share everything evenly.']
          ] } },
          { play: { id: 'grow', title: 'Try it', height: 150, task: 'Give only the second item `flex: 1`. Then all three. Then the first one `flex: 2`.', html: "<style>\n  .box { display: flex; gap: 10px; }\n  .box > * { background: lightblue; color: black; padding: 10px; }\n  .a { }\n  .b { }\n  .c { }\n</style>\n\n<div class=\"box\">\n  <div class=\"a\">A</div>\n  <div class=\"b\">B</div>\n  <div class=\"c\">C</div>\n</div>", solution: "<style>\n  .box { display: flex; gap: 10px; }\n  .box > * { background: lightblue; color: black; padding: 10px; }\n  .a { flex: 2; }\n  .b { flex: 1; }\n  .c { flex: 1; }\n</style>\n\n<div class=\"box\">\n  <div class=\"a\">A</div>\n  <div class=\"b\">B</div>\n  <div class=\"c\">C</div>\n</div>" } },
          'An example with numbers: the container is 600 wide, and there are three items with `flex-basis: 100px`. 300 are left over. With `flex-grow` 1, 1 and 2, there are four shares of 75. So they become 175, 175 and 250.',
          { think: { q: 'A long web address pushes an item far out of the container, although it may shrink. Why?', a: 'An item does not get smaller than its longest word. Give it `min-width: 0`, and let the text break with `overflow-wrap: anywhere`.' } }
        ]
      },
      {
        title: 'Grid: rows and columns',
        body: [
          { word: ['Grid', 'First you define the columns. Then the items fill them one after the other.'] },
          { word: ['fr', 'Short for "fraction". `1fr 2fr` means: the second column gets twice as much of the free space.'] },
          { lines: { lang: 'css', rows: [
            ['display: grid;', 'Switch it on, again at the parent.'],
            ['grid-template-columns: 200px 1fr;', 'A fixed column of 200 pixels, and the rest.'],
            ['grid-template-columns: repeat(3, 1fr);', 'Three equal columns.'],
            ['grid-column: span 2;', 'On an item: be two columns wide.']
          ] } },
          { play: { id: 'cards', title: 'Try it: cards that adapt', height: 220, task: 'This one line makes a gallery without any media query. Change 90px to 150px.', html: "<style>\n  .cards {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));\n    gap: 10px;\n  }\n  .cards > * { background: lightblue; color: black; padding: 16px; }\n</style>\n\n<div class=\"cards\">\n  <div>1</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>" } },
          'Read the long line like this: "as many columns as fit, each at least 90 pixels, and share the rest evenly".',
          { think: { q: 'Why is grid better than flexbox with `wrap` for cards?', a: 'In flexbox, each line shares its space alone. So the cards in the last line often have a different width. In the grid, all columns stay the same.' } }
        ]
      },
      {
        title: 'Centring',
        body: [
          'In both directions, this is the shortest way:',
          { lines: { title: 'With grid', lang: 'css', rows: [
            ['display: grid;', 'At the parent.'],
            ['place-items: center;', 'Both directions at once. Done.']
          ] } },
          { lines: { title: 'With flexbox', lang: 'css', rows: [
            ['display: flex;', 'At the parent.'],
            ['justify-content: center;', 'Main axis.'],
            ['align-items: center;', 'Cross axis.']
          ] } },
          { play: { id: 'center', title: 'Try it', height: 190, task: 'Put the box into the middle. Then do it in the other way.', html: "<style>\n  .parent { height: 150px; border: 2px dashed gray; }\n  .box { background: lightblue; color: black; padding: 12px; }\n</style>\n\n<div class=\"parent\">\n  <div class=\"box\">Middle?</div>\n</div>", solution: "<style>\n  .parent { height: 150px; border: 2px dashed gray; display: grid; place-items: center; }\n  .box { background: lightblue; color: black; padding: 12px; }\n</style>\n\n<div class=\"parent\">\n  <div class=\"box\">Middle?</div>\n</div>" } },
          { table: { title: 'Which one when?', head: ['You want to centre', 'You write'], rows: [['Text in its box', '`text-align: center`'], ['A block left and right', '`margin: 0 auto` with a width'], ['Something in both directions', '`display: grid; place-items: center`'], ['Something above the page', '`position: absolute; inset: 0; margin: auto` with a size']] } },
          { think: { q: 'You centre a login form in the whole window. What does the parent still need?', a: 'A height: `min-height: 100svh`. Otherwise it is only as high as the form.' } }
        ]
      },
      {
        title: 'When the content is too large',
        body: [
          'A trap that few people know: a large dialog is centred, and the window is small. Then it sticks out **at the top and at the bottom**. You can scroll down, but never to the part above the top edge. The user cannot reach the heading.',
          { lines: { lang: 'css', rows: [
            ['align-items: safe center;', '"Centre it, but only if it fits. Otherwise begin at the top."'],
            ['margin: auto;', 'On the item, in a flex or grid parent: the same effect, also in old browsers.']
          ] } },
          { think: { q: 'With which test do you find this mistake?', a: 'Make the window very low, or zoom to 200%. Can you still reach the top and the bottom?' } }
        ]
      }
    ],
    deeper: [
      { title: 'auto margins in flexbox', body: [
        '`margin-left: auto` on one item takes all the free space on the left. That is how the login button gets to the right edge while the logo and the menu stay on the left.'
      ] },
      { title: 'Naming areas', body: [
        'With `grid-template-areas: "header header" "menu main";` you draw the layout as text. Each item says `grid-area: main`. This is very readable for a whole page.'
      ] },
      { title: 'subgrid', body: [
        'With `grid-template-rows: subgrid`, a card uses the rows of the outer grid. So the headings, texts and buttons of all cards are at the same height.'
      ] },
      { title: 'The order for the keyboard', body: [
        '`order` and grid positions change only the picture. The Tab key and screen readers follow the HTML. So put the HTML into the right order first.'
      ] }
    ],
    walk: [
      'A complete page with both methods, each where it fits:',
      { code: { label: 'page.css', lang: 'css', src: ".page {\n  display: grid;\n  grid-template-rows: auto 1fr auto;\n  min-height: 100svh;\n}\n\n.header {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n}\n.header .login {\n  margin-left: auto;\n}\n\n.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n  gap: 16px;\n}\n\n.empty {\n  display: grid;\n  place-items: center;\n}", notes: [
        '**`.page`**: header and footer are as high as their content, and `1fr` gives the rest to the middle. So the footer is always at the bottom.',
        '**`.header`**: one direction, so flexbox. `margin-left: auto` pushes the login to the right.',
        '**`.cards`**: rows and columns, so grid.',
        '**`.empty`**: the message "Nothing found" in the middle.'
      ] } },
      { play: { id: 'header', title: 'Try it: a header', height: 100, task: 'Logo and menu on the left, "Login" on the right, all at the same height.', html: "<style>\n  header { border: 1px solid gray; padding: 8px; }\n  .logo { font-size: 24px; }\n</style>\n\n<header>\n  <span class=\"logo\">Shop</span>\n  <a href=\"#a\">Products</a>\n  <a href=\"#b\">About</a>\n  <a href=\"#c\" class=\"login\">Login</a>\n</header>", solution: "<style>\n  header { border: 1px solid gray; padding: 8px; display: flex; align-items: center; gap: 12px; }\n  .logo { font-size: 24px; }\n  .login { margin-left: auto; }\n</style>\n\n<header>\n  <span class=\"logo\">Shop</span>\n  <a href=\"#a\">Products</a>\n  <a href=\"#b\">About</a>\n  <a href=\"#c\" class=\"login\">Login</a>\n</header>" } }
    ],
    mistakes: [
      { wrong: '`display: flex` on the element that should be centred.', right: 'It belongs on the parent.' },
      { wrong: '`justify-content` is always left and right.', right: 'In flexbox it follows the main axis. With `column` it is up and down.' },
      { wrong: 'Grid replaces flexbox.', right: 'Grid for two directions, flexbox for one. Most pages use both.' },
      { wrong: 'Centring from top to bottom without a height.', right: 'Without free space nothing moves. Give the parent a `min-height`.' },
      { wrong: '`margin` on each item in place of `gap`.', right: '`gap` leaves the edges free and is one line.' },
      { wrong: '`align-content` in a flex row without `flex-wrap`.', right: 'It has no effect with a single line. Use `align-items`.' }
    ],
    say: [
      'Flexbox arranges things in one direction, and the content decides the sizes. Grid arranges things in rows and columns, and I define the columns first. For a menu I take flexbox, for a gallery or the page layout grid.',
      'In flexbox, justify works along the main axis and align across it. If I change the direction to column, both turn too. In a grid, justify is always horizontal and align always vertical.',
      'For centring I make the parent a grid and set place-items. If the content can be larger than the parent, I add the word safe or use margin auto, so that nobody loses the top part.'
    ],
    follow: [
      ['What does `flex: 1` mean exactly?', 'Grow 1, shrink 1, basis 0%. So all items share the space evenly, no matter how long their content is.'],
      ['What is the difference between `auto-fit` and `auto-fill`?', 'With few items, `auto-fit` stretches them over the whole width. `auto-fill` keeps empty columns free.'],
      ['Why does centring with `height: 100%` often fail?', 'The parent has no fixed height, so 100% of it is nothing. `min-height: 100svh` on the outer element helps.'],
      ['Does `gap` work in flexbox?', 'Yes, in all browsers since 2021.'],
      ['What is the difference between `align-items` and `align-content`?', '`align-items` places each item in its line. `align-content` shares the free space between the lines.']
    ],
    quiz: [
      ['A row of five buttons. Flexbox or grid?', 'Flexbox.'],
      ['Which property moves things along the main axis?', '`justify-content`.'],
      ['How do you make three equal columns in a grid?', '`grid-template-columns: repeat(3, 1fr)`.'],
      ['Centre in both directions with two lines.', '`display: grid; place-items: center;`'],
      ['How do you push one item in a row to the right edge?', '`margin-left: auto`.'],
      ['What does `flex-shrink: 0` do?', 'The item never gets smaller than its basis.'],
      ['Does `justify-items` do anything in flexbox?', 'No, only in a grid.']
    ],
    takeaways: [
      'One direction: flexbox. Rows and columns: grid.',
      '`justify`: main axis. `align`: cross axis.',
      '`flex: 1` shares the space evenly.',
      '`repeat(auto-fit, minmax(200px, 1fr))` makes a gallery without media queries.',
      'Centre: `display: grid; place-items: center`. For large content: `safe`.'
    ],
    figures: [
      {
        id: 'both', viewBox: '0 0 360 190', title: 'One direction or two',
        desc: 'Left flexbox: three boxes of different width in a row. Right grid: six boxes in two rows and three columns.',
        caption: 'Flexbox arranges a line. Grid arranges an area.',
        svg: `${T(86, 18, 'flexbox', 'd-bold d-mid')}${B(6, 60, 36, 50, 'f-blue', 'a')}${B(48, 60, 70, 50, 'f-blue', 'long')}${B(124, 60, 42, 50, 'f-blue', 'b')}${A('M10 134 H162')}${T(274, 18, 'grid', 'd-bold d-mid')}${[0, 1, 2, 3, 4, 5].map(i => B(196 + (i % 3) * 54, 36 + Math.floor(i / 3) * 56, 48, 50, 'f-green', String(i + 1))).join('')}${A('M196 160 H352')}${A('M184 38 V142')}`
      },
      {
        id: 'axes', viewBox: '0 0 360 200', title: 'The two axes',
        desc: 'Left with row: main axis to the right, cross axis down. Right with column: main axis down, cross axis to the right.',
        caption: 'justify follows the main axis. If the direction changes, it turns too.',
        svg: `${T(86, 18, 'row', 'd-bold d-mid')}${B(34, 40, 44, 40, 'f-blue', '1')}${B(84, 40, 44, 40, 'f-blue', '2')}${A('M30 100 H160')}${T(94, 122, 'justify', 'd-text d-mid')}${A('M14 40 V96')}${T(34, 118, 'align', 'd-text d-mid')}${T(274, 18, 'column', 'd-bold d-mid')}${B(236, 36, 60, 34, 'f-green', '1')}${B(236, 76, 60, 34, 'f-green', '2')}${A('M216 36 V124')}${T(228, 146, 'justify', 'd-text d-mid')}${A('M236 130 H336')}${T(320, 118, 'align', 'd-text d-mid')}`
      }
    ],
    demos: [
      {
        title: 'justify and align in flexbox',
        intro: 'Change the direction and the two values.',
        markup: `<div class="demo-controls"><label>direction <select class="fx-d"><option>row</option><option>column</option></select></label><label>justify-content <select class="fx-j"><option>flex-start</option><option>center</option><option>flex-end</option><option>space-between</option><option>space-around</option></select></label><label>align-items <select class="fx-a"><option>stretch</option><option>flex-start</option><option>center</option><option>flex-end</option></select></label></div><div class="demo-stage"><div class="fx-b"><span>1</span><span>2</span><span>3</span></div></div><p class="demo-readout fx-r" aria-live="polite"></p>`,
        css: '.fx-b{display:flex;gap:8px;height:190px;border:2px dashed var(--line);border-radius:8px;padding:6px}.fx-b span{background:color-mix(in srgb,var(--accent) 35%,transparent);border-radius:6px;padding:8px 16px;text-align:center}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const d = $('.fx-d').value, b = $('.fx-b').style; b.flexDirection = d; b.justifyContent = $('.fx-j').value; b.alignItems = $('.fx-a').value;
            G.put($('.fx-r'), d === 'row' ? 'row: justify moves left and right, align moves up and down.' : 'column: justify moves up and down, align moves left and right.');
          }
          for (const s of ['.fx-d', '.fx-j', '.fx-a']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Set both to `center`, and then change the direction. The group stays in the middle, only the arrangement turns.'
      }
    ],
    prereqs: [['css-layout', 'normal flow, position and a first look at both'], ['box-model', 'width, padding and margin'], ['html-basics', 'how elements lie inside each other']],
    related: ['css-layout', 'flex-sizing-intrinsic-subgrid', 'flex-grid-overflow-debugging', 'box-model', 'css-basics', 'holy-grail-layout'],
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
    portal: { good: ['Flexbox shares one line and lets content influence sizes. Grid defines rows and columns first. Choose by the number of directions and by who decides the size.', 'Centre with flex or grid alignment, `margin: auto` or absolute with inset 0, and use `safe center` when content can overflow.'], code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: '.box { display: grid; place-items: center; }\n.row { display: flex; justify-content: safe center; align-items: center; gap: 1rem; }' } },
  });
})();
