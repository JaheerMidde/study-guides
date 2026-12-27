(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('css-layout', {
    schema: 3,
    id: 'css-layout',
    track: 'web',
    order: 6,
    level: 'Easy',
    title: 'CSS layout: normal flow, position, Flexbox and Grid',
    concepts: ['css', 'layout', 'responsive'],
    verified: '2026-12-24',
    goal: 'After this guide you can put elements next to each other, build a grid, pin an element to the edge, and make a page fit both a phone and a wide screen.',
    ask: ['What is normal flow?', 'What do the values of `position` do?', 'When do you use Flexbox, and when Grid?', 'How does a layout adapt to the screen?'],
    plain: 'How do I decide where each part of a page goes?',
    start: {
      know: 'You know CSS rules, classes and the box model.',
      need: 'Layout is best learned by trying. Change the values in the boxes, one at a time.'
    },
    words: [
      ['Layout', 'The size and position of the elements on a page.'], ['Normal flow', 'The layout that you get without any layout CSS.'], ['Block', 'An element that starts on a new line, such as `<p>`.'], ['Inline', 'An element that stays in the line, such as `<a>`.'], ['Flexbox', 'Layout for elements in one row or one column.'], ['Grid', 'Layout with rows and columns.'], ['Media query', 'CSS that only applies on certain screen sizes.']
    ],
    big: [
      { word: ['Layout', 'It decides how large each element is and where it goes.'] },
      'CSS has several layout systems. You do not choose one for the whole page. You choose one for each **container**, which means an element with other elements inside.',
      { figure: 'three' },
      'Start with normal flow. Use Flexbox for one row or column. Use Grid when you need rows and columns together. And use `position` only for special cases, such as a header that stays at the top.'
    ],
    lesson: [
      {
        title: 'Normal flow',
        body: [
          { word: ['Normal flow', 'What the browser does if you write no layout CSS at all.'] },
          'In normal flow there are two kinds of elements:',
          { word: ['Block', 'Starts on a new line and takes the full width. Examples: `<p>`, `<h1>`, `<div>`.'] },
          { word: ['Inline', 'Stays in the line and is only as wide as its content. Examples: `<a>`, `<strong>`, `<span>`.'] },
          { play: { id: 'flow', title: 'Try it', task: 'The `<p>` is a block and the `<strong>` is inline. Add `display: block;` to the rule for `strong` and see what changes.', height: 150, html: '<style>\n  p { background: lightblue; }\n  strong { background: gold; }\n</style>\n\n<p>First paragraph with a <strong>strong word</strong> in it.</p>\n<p>Second paragraph.</p>', solution: '<style>\n  p { background: lightblue; }\n  strong { background: gold; display: block; }\n</style>\n\n<p>First paragraph with a <strong>strong word</strong> in it.</p>\n<p>Second paragraph.</p>' } },
          'Normal flow is the right choice for text. It adapts to every screen without any work from you.',
          { think: { q: 'You write three `<div>` elements without any CSS. Are they next to each other or below each other?', a: 'Below each other. A `<div>` is a block, so each one starts on a new line.' } }
        ]
      },
      {
        title: 'Flexbox: elements in one row',
        body: [
          { word: ['Flexbox', 'You switch it on with `display: flex` on the **parent**. Its children then stand in a row.'] },
          { lines: { lang: 'css', rows: [
            ['.menu {', 'The parent.'],
            ['  display: flex;', 'The children stand next to each other.'],
            ['  gap: 16px;', 'The space between the children.'],
            ['  justify-content: space-between;', 'How the children are distributed along the row.'],
            ['  align-items: center;', 'How they are aligned across the row, here in the middle.'],
            ['}', 'The end of the rule.']
          ] } },
          { figure: 'axes' },
          { demo: 0 },
          'With `flex-direction: column` the children stand below each other. Then `justify-content` works from top to bottom, and `align-items` from left to right.',
          { think: { q: 'You want a logo at the left and a menu at the right of a header. Which value of `justify-content` do you need?', a: '`space-between`. It puts the first child at the start, the last one at the end, and the free space between them.' } }
        ]
      },
      {
        title: 'Flexbox: sharing the space',
        body: [
          'A child can also grow into the free space. For that, you write `flex: 1` on the **child**.',
          { lines: { lang: 'css', rows: [
            ['.search { flex: 1; }', 'This child takes all the free space.'],
            ['.item { flex: 1; }', 'If all children have it, they normally get the same width.']
          ] } },
          { play: { id: 'grow', title: 'Try it', task: 'Add `flex: 1;` to the rule for `input`. The field then fills the free space.', height: 80, html: '<style>\n  .bar { display: flex; gap: 8px; }\n  input { min-width: 0; }\n</style>\n\n<div class="bar">\n  <input aria-label="Search">\n  <button>Go</button>\n</div>', solution: '<style>\n  .bar { display: flex; gap: 8px; }\n  input { min-width: 0; flex: 1; }\n</style>\n\n<div class="bar">\n  <input aria-label="Search">\n  <button>Go</button>\n</div>' } },
          'If there is too little space, the children shrink. With `flex-wrap: wrap` on the parent, they move to the next line instead.',
          { think: { q: 'Where do you write `gap`, and where do you write `flex: 1`?', a: '`gap` goes on the parent. `flex: 1` goes on the child.' } }
        ]
      },
      {
        title: 'Grid: rows and columns',
        body: [
          { word: ['Grid', 'You switch it on with `display: grid` on the parent, and say how many columns you want.'] },
          { lines: { lang: 'css', rows: [
            ['.cards {', 'The parent.'],
            ['  display: grid;', 'The children are placed in a grid.'],
            ['  grid-template-columns: 1fr 1fr 1fr;', 'Three columns with equal width. `fr` means a share of the free space.'],
            ['  gap: 16px;', 'The space between rows and columns.'],
            ['}', 'The end of the rule.']
          ] } },
          'You do not have to say where each child goes. The grid fills the first row from left to right, then the second one.',
          { play: { id: 'grid', title: 'Try it', task: 'Change the columns to `2fr 1fr`. Then try `repeat(3, 1fr)`, which is a short form of `1fr 1fr 1fr`.', height: 130, html: '<style>\n  .cards {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    gap: 8px;\n  }\n  .cards div { background: lightblue; padding: 8px; }\n</style>\n\n<div class="cards">\n  <div>1</div> <div>2</div> <div>3</div>\n  <div>4</div> <div>5</div> <div>6</div>\n</div>', solution: '<style>\n  .cards {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 8px;\n  }\n  .cards div { background: lightblue; padding: 8px; }\n</style>\n\n<div class="cards">\n  <div>1</div> <div>2</div> <div>3</div>\n  <div>4</div> <div>5</div> <div>6</div>\n</div>' } },
          { think: { q: 'A toolbar with five buttons in one row: Flexbox or Grid?', a: 'Flexbox. There is only one row, and each button should be as wide as its text.' } }
        ]
      },
      {
        title: 'position: special cases',
        body: [
          'With `position` you can move an element away from its normal place.',
          { table: { title: 'The five values', head: ['Value', 'What happens'], rows: [['`static`', 'The normal case. The element is in the flow.'], ['`relative`', 'It keeps its place, but you can shift it a little. It also becomes the reference for `absolute` children.'], ['`absolute`', 'It leaves the flow and is placed inside the nearest parent that has a `position`.'], ['`fixed`', 'It stays at the same place of the window, also when you scroll.'], ['`sticky`', 'It scrolls with the page until it reaches an edge, and then stays there.']] } },
          'The most common combination is a small badge in the corner of a card:',
          { lines: { lang: 'css', rows: [
            ['.card { position: relative; }', 'The card is the reference.'],
            ['.badge { position: absolute; top: 0; right: 0; }', 'The badge goes to the top right corner **of the card**.']
          ] } },
          { play: { id: 'badge', title: 'Try it', task: 'Delete `position: relative;` and see where the badge goes.', height: 130, html: '<style>\n  .card { position: relative; background: lightblue; padding: 16px; margin: 24px; }\n  .badge { position: absolute; top: 0; right: 0; background: gold; }\n</style>\n\n<div class="card">\n  A card <span class="badge">New</span>\n</div>' } },
          { think: { q: 'Why does the badge jump to the corner of the page when you delete `position: relative`?', a: 'Because no parent has a `position` any more. Then the page is the reference.' } }
        ]
      },
      {
        title: 'Adapting to the screen',
        body: [
          'A phone is about 400 pixels wide, a laptop often more than 1400. Three columns do not fit on both.',
          { word: ['Media query', 'A condition in CSS. The rules inside only apply when the condition is true.'] },
          'Write the CSS for the small screen first. Then add rules for larger screens:',
          { lines: { lang: 'css', rows: [
            ['.cards { display: grid; gap: 16px; }', 'For all screens: one column.'],
            ['@media (min-width: 700px) {', 'Only if the window is at least 700 pixels wide:'],
            ['  .cards { grid-template-columns: 1fr 1fr 1fr; }', 'three columns.'],
            ['}', 'The end of the media query.']
          ] } },
          'For this to work on a phone, the page needs the viewport line in the `<head>`: `<meta name="viewport" content="width=device-width">`.',
          { demo: 1 },
          { think: { q: 'How many columns does the example have on a window that is 500 pixels wide?', a: 'One. The condition `min-width: 700px` is false, so only the first rule applies.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A grid that needs no media query', body: [
        '`grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))` means: make as many columns as fit, and each one is at least 220 pixels wide. On a phone you get one column, on a laptop several.'
      ] },
      { title: 'grow, shrink and basis', body: [
        '`flex: 1` is short for three values: `flex-grow: 1`, `flex-shrink: 1` and `flex-basis: 0%`.',
        { list: ['**Basis** is the size at the start.', '**Grow** says how much of the free space the child gets.', '**Shrink** says how much it gives away when there is too little space.'] },
        'A flex child does not get smaller than its longest word, because its `min-width` is `auto`. If a long word breaks your layout, write `min-width: 0` on the child.'
      ] },
      { title: 'Container queries', body: [
        'A media query asks for the width of the **window**. A container query asks for the width of the **parent**. That is better for a component that is sometimes in a wide area and sometimes in a narrow one. You write `container-type: inline-size` on the parent and `@container (min-width: 400px)` for the rules.'
      ] }
    ],
    walk: [
      'This is the layout of a typical page: a header that stays at the top, and cards below it.',
      { code: { label: 'layout.css', lang: 'css', src: '.header {\n  position: sticky;\n  top: 0;\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.cards {\n  display: grid;\n  gap: 16px;\n}\n\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}', notes: [
        '**The header** uses Flexbox, because logo and menu stand in one row. `sticky` with `top: 0` keeps it at the top while you scroll.',
        '**The cards** use Grid. On a small screen there is one column, from 700 pixels on there are three.'
      ] } },
      { play: { id: 'own', title: 'Build it yourself', task: 'Put the title and the button into one row: the title at the left, the button at the right, both in the middle of the height.', height: 110, html: '<style>\n  .top {\n    background: lightblue;\n  }\n</style>\n\n<div class="top">\n  <h2>Title</h2>\n  <button>Menu</button>\n</div>', solution: '<style>\n  .top {\n    background: lightblue;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n  }\n</style>\n\n<div class="top">\n  <h2>Title</h2>\n  <button>Menu</button>\n</div>' } }
    ],
    mistakes: [
      { wrong: 'Writing `display: flex` on the children.', right: 'It goes on the parent. It arranges the children.' },
      { wrong: 'Placing everything with `position: absolute`.', right: 'Absolute elements leave the flow, and longer text then overlaps them. Use Flexbox or Grid.' },
      { wrong: 'My badge is in the corner of the page and not of the card.', right: 'The card needs `position: relative`.' },
      { wrong: '`position: sticky` does not work.', right: 'It needs an edge, such as `top: 0`. It also stays only as long as its parent is visible.' },
      { wrong: 'Flexbox is for small things and Grid for whole pages.', right: 'The size does not matter. One row or column: Flexbox. Rows and columns together: Grid.' }
    ],
    say: [
      'By default the browser uses normal flow: blocks stand below each other, and inline elements stay in the line. I keep that for text.',
      'I use Flexbox for one row or column, where the content decides the sizes, and Grid when rows and columns must line up. I use position only for special cases: sticky for headers, and absolute for something on top of a parent with position relative.',
      'For different screens I start with one column and add media queries for wider windows. For components that are used in different places, I use container queries.'
    ],
    follow: [
      ['How do you centre an element in its parent?', 'On the parent: `display: grid; place-items: center`. With Flexbox: `justify-content: center` and `align-items: center`. The parent needs a height to centre from top to bottom.'],
      ['What is the difference between `fixed` and `sticky`?', '`fixed` is always at the same place of the window. `sticky` is first at its normal place and only stays at the edge when you scroll past it.'],
      ['Why does a long word break my flex layout?', 'A flex child does not get smaller than its longest word. I set `min-width: 0` on it and let the text break with `overflow-wrap: anywhere`.'],
      ['Can you change the order of elements with CSS?', 'Yes, with `order`. But the keyboard and screen readers still follow the HTML. So I change the HTML if the order matters.']
    ],
    quiz: [
      ['Is a `<p>` a block or an inline element?', 'A block. It starts on a new line.'],
      ['Which property sets the space between flex or grid children?', '`gap`, on the parent.'],
      ['What does `grid-template-columns: 1fr 3fr` mean?', 'Two columns. The second one gets three times the share of the free space.'],
      ['Which `position` keeps a header at the top while you scroll?', '`sticky` with `top: 0`, or `fixed`.'],
      ['When do the rules in `@media (min-width: 600px)` apply?', 'When the window is 600 pixels wide or wider.'],
      ['Photo gallery with rows and columns: Flexbox or Grid?', 'Grid.']
    ],
    takeaways: [
      'Without layout CSS, blocks stand below each other. That is normal flow.',
      'Flexbox is for one row or column, Grid for rows and columns.',
      '`display: flex` and `display: grid` go on the parent.',
      '`justify-content` works along the row, `align-items` across it.',
      '`absolute` needs a parent with `position: relative`.',
      'Start with the small screen and add media queries for larger ones.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 170', title: 'Three ways to arrange the same boxes',
        desc: 'Left: normal flow with three boxes below each other. Middle: Flexbox with three boxes in one row. Right: Grid with six boxes in two rows and three columns.',
        caption: 'Normal flow goes down, Flexbox goes in one direction, Grid goes in two.',
        svg: `${[0, 1, 2].map(i => `<rect class="f-grey" x="10" y="${34 + i * 38}" width="96" height="30" rx="5"/>`).join('')}${[0, 1, 2].map(i => `<rect class="f-blue" x="${128 + i * 36}" y="34" width="30" height="106" rx="5"/>`).join('')}${[0, 1, 2, 3, 4, 5].map(i => `<rect class="f-green" x="${252 + (i % 3) * 34}" y="${34 + Math.floor(i / 3) * 56}" width="28" height="50" rx="5"/>`).join('')}${T(58, 22, 'normal flow', 'd-small d-text d-mid')}${T(179, 22, 'Flexbox', 'd-small d-text d-mid')}${T(300, 22, 'Grid', 'd-small d-text d-mid')}`
      },
      {
        id: 'axes', viewBox: '0 0 360 160', title: 'Along the row and across the row',
        desc: 'A container with three boxes in a row. A horizontal arrow is labelled justify-content, a vertical arrow is labelled align-items.',
        caption: 'For a row, `justify-content` works from left to right and `align-items` from top to bottom.',
        svg: `<rect class="f-none" x="60" y="40" width="290" height="100" rx="8"/>${[0, 1, 2].map(i => `<rect class="f-blue" x="${76 + i * 60}" y="70" width="48" height="40" rx="5"/>`).join('')}${A('M64 26 H344')}${T(204, 18, 'justify-content', 'd-small d-text d-mid')}${A('M44 44 V136')}<text class="d-small d-text d-mid" x="26" y="92" transform="rotate(-90 26 92)">align-items</text>`
      }
    ],
    demos: [
      {
        title: 'Flexbox in one row',
        intro: 'Change the two properties of the parent.',
        markup: `<div class="demo-controls"><label>justify-content <select class="fx-j"><option>flex-start</option><option>center</option><option>flex-end</option><option>space-between</option><option>space-around</option></select></label><label>align-items <select class="fx-a"><option>stretch</option><option>flex-start</option><option>center</option><option>flex-end</option></select></label></div><div class="demo-stage"><div class="fx-box"><span>A</span><span>B</span><span>C</span></div></div><p class="demo-readout fx-read" aria-live="polite"></p>`,
        css: '.fx-box{display:flex;gap:8px;height:120px;background:color-mix(in srgb,#3b82f6 15%,transparent)}.fx-box span{background:#1d4ed8;color:#fff;padding:8px 14px;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const J = { 'flex-start': 'at the start of the row', center: 'in the middle of the row', 'flex-end': 'at the end of the row', 'space-between': 'spread out, with the free space between them', 'space-around': 'spread out, with space around each one' };
          const I = { stretch: 'as high as the parent', 'flex-start': 'at the top', center: 'in the middle of the height', 'flex-end': 'at the bottom' };
          function draw() {
            const j = $('.fx-j').value, a = $('.fx-a').value;
            $('.fx-box').style.justifyContent = j; $('.fx-box').style.alignItems = a;
            G.put($('.fx-read'), 'The children are ' + J[j] + ', and ' + I[a] + '.');
          }
          $('.fx-j').addEventListener('change', draw); $('.fx-a').addEventListener('change', draw); draw();
        },
        read: '`stretch` is the normal value of `align-items`. That is why flex children are equally high if you write nothing.'
      },
      {
        title: 'One layout, many widths',
        intro: 'Change the width of the window. From 700 pixels on, the rule in the media query applies.',
        markup: `<div class="demo-controls"><label>Width of the window <input type="range" class="mq-w" min="320" max="1100" step="20" value="400"></label></div><div class="demo-stage"><div class="mq-page" aria-hidden="true"></div></div><p class="demo-readout mq-read" aria-live="polite"></p>`,
        css: '.mq-page{display:grid;gap:6px;border:2px solid #64748b;border-radius:8px;padding:8px;max-width:100%}.mq-page i{background:#1d4ed8;border-radius:4px;height:34px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          G.put($('.mq-page'), [1, 2, 3].map(() => G.el('i')));
          function draw() {
            const w = Number($('.mq-w').value), wide = w >= 700;
            $('.mq-page').style.width = Math.round(w / 1100 * 100) + '%';
            $('.mq-page').style.gridTemplateColumns = wide ? '1fr 1fr 1fr' : '1fr';
            G.put($('.mq-read'), w + 'px: ' + (wide ? 'the media query applies, so there are three columns.' : 'the media query does not apply, so there is one column.'));
          }
          $('.mq-w').addEventListener('input', draw); draw();
        },
        read: 'The HTML is the same at every width. Only the CSS rule changes.'
      }
    ],
    prereqs: [['css-basics', 'rules, classes and the box model']],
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
    portal: { good: ['Start from normal flow, use Flexbox for one line and Grid for rows and columns, and use `position` only to overlay or pin things.', 'Explain basis, grow and shrink with numbers, and remember `min-width: auto` on flex and grid items.'], code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: '.bar { display: flex; gap: 12px; }\n.search { flex: 2 1 100px; min-width: 0; }\n.board { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }' } },
  });
})();
