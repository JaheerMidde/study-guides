(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('box-model', {
    schema: 3,
    id: 'box-model',
    track: 'css',
    order: 2,
    level: 'Easy',
    title: 'Box model: content-box vs border-box',
    concepts: ['css', 'box model', 'box-sizing', 'layout', 'margins'],
    verified: '2026-12-29',
    goal: 'After this guide you can calculate how wide a box really is, and explain why nearly every project uses `border-box`.',
    ask: ['What are the four **areas** of a box, from the inside out?', 'What does `width` measure with `content-box`, and with `border-box`?', 'Why do many projects set `border-box` on **everything**, and why include `::before` and `::after`?', 'When do two vertical margins **collapse**, and when do they not?'],
    plain: 'I write width: 200px, but the box is wider on the page. Why?',
    start: {
      know: 'You know simple CSS rules such as `width`, `padding` and `margin`.',
      need: 'For the browser, **every** element is a rectangle, also a round button or a single word. This guide is about this rectangle.'
    },
    words: [
      ['Content', 'The text or the picture in the middle.'], ['Padding', 'The space between the content and the border.'], ['Border', 'The line around it.'], ['Margin', 'The distance to other boxes.'], ['content-box', '`width` measures only the content. This is the default.'], ['border-box', '`width` measures everything up to the border.'], ['Margin collapse', 'Two vertical margins become one.'], ['Outline', 'A line outside that takes no space.'],
      ['Negative margin', 'A margin below zero. It pulls the box or its neighbour closer.']
    ],
    big: [
      'Each box has four areas:',
      { figure: 'areas' },
      'The question in the interview is nearly always the same: **what does `width` measure?** The answer depends on one property, `box-sizing`.',
      { table: { title: 'width: 200px, padding: 20px, border: 5px', head: ['', 'content-box', 'border-box'], rows: [['`width` is', 'the content', 'content + padding + border'], ['Content', '200', '150'], ['The whole box', '**250**', '**200**']] } }
    ],
    lesson: [
      {
        title: 'The four areas',
        body: [
          { word: ['Content', 'The innermost area.'] },
          { word: ['Padding', 'Inside the box. The background colour fills it too.'] },
          { word: ['Border', 'The edge of the box.'] },
          { word: ['Margin', 'Outside of the box. It is always transparent.'] },
          { play: { id: 'areas', title: 'Try it', height: 220, task: 'Change `padding` to 40px, and then `margin` to 40px. Which one makes the blue area larger?', html: "<style>\n  .box {\n    width: 120px;\n    padding: 20px;\n    border: 5px solid black;\n    margin: 20px;\n    background: lightblue;\n    color: black;\n  }\n</style>\n\n<div class=\"box\">Content</div>\n<p>Next paragraph</p>" } },
          { lines: { title: 'Writing it shorter', lang: 'css', rows: [
            ['padding: 10px;', 'All four sides.'],
            ['padding: 10px 20px;', 'Top and bottom 10, left and right 20.'],
            ['padding: 1px 2px 3px 4px;', 'Top, right, bottom, left: like a clock.'],
            ['padding-left: 10px;', 'Only one side.']
          ] } },
          { think: { q: 'A button is too tight, the text touches its edge. Padding or margin?', a: 'Padding. It makes space inside. Margin would only push other elements away.' } }
        ]
      },
      {
        title: 'What does width measure?',
        body: [
          { word: ['content-box', 'The default of CSS. Padding and border come **on top**.'] },
          { word: ['border-box', 'The box is exactly as wide as you write. The content gets what is left.'] },
          { figure: 'sizing' },
          { demo: 0 },
          'The margin **never** belongs to the width, in both cases.',
          { think: { q: '`width: 300px; padding: 30px; border: 10px solid`. How wide is the box in both cases?', a: 'content-box: 300 + 60 + 20 = 380. border-box: 300, and the content has 300 - 60 - 20 = 220.' } }
        ]
      },
      {
        title: 'Why border-box for everything',
        body: [
          'With the default, simple things go wrong:',
          { play: { id: 'sizing', title: 'Try it: the field is too wide', height: 170, task: 'The blue box sticks out of its frame, although it has `width: 100%`. Repair it with one line.', html: "<style>\n  .frame { width: 220px; border: 2px dashed gray; padding: 0; }\n  .child {\n    width: 100%;\n    padding: 20px;\n    background: lightblue;\n    color: black;\n  }\n</style>\n\n<div class=\"frame\">\n  <div class=\"child\">width: 100%</div>\n</div>", solution: "<style>\n  * { box-sizing: border-box; }\n  .frame { width: 220px; border: 2px dashed gray; padding: 0; }\n  .child {\n    width: 100%;\n    padding: 20px;\n    background: lightblue;\n    color: black;\n  }\n</style>\n\n<div class=\"frame\">\n  <div class=\"child\">width: 100%</div>\n</div>" } },
          'So nearly every project begins with this rule:',
          { lines: { lang: 'css', rows: [
            ['*, *::before, *::after {', '`*` means all elements, but **not** `::before` and `::after`. So they are listed too.'],
            ['  box-sizing: border-box;', '`width` measures up to the border everywhere.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'Why did CSS not make `border-box` the default?', a: 'The rule with `content-box` is from the beginning of CSS. If the default changed today, millions of old pages would look different.' } }
        ]
      },
      {
        title: 'Vertical margins collapse',
        body: [
          { word: ['Margin collapse', 'Two vertical margins that touch are not added. The larger one wins.'] },
          { figure: 'collapse' },
          { play: { id: 'collapse', title: 'Try it', height: 210, task: 'The first box has 30px below it, the second one 20px above it. How large is the gap? Then add `display: flex; flex-direction: column;` to `.list`.', html: "<style>\n  .a, .b { background: lightblue; color: black; padding: 8px; }\n  .a { margin-bottom: 30px; }\n  .b { margin-top: 20px; }\n  .list { }\n</style>\n\n<div class=\"list\">\n  <div class=\"a\">First</div>\n  <div class=\"b\">Second</div>\n</div>" } },
          'It also happens between a **parent and its first child**. The margin of the child then moves out, and the whole parent moves down. This confuses many people.',
          { table: { title: 'Does it collapse?', head: ['Case', 'Collapses?'], rows: [['Two paragraphs below each other', 'Yes'], ['Parent and first child, nothing in between', 'Yes'], ['The parent has padding or a border at this edge', 'No'], ['The parent has `display: flow-root`', 'No'], ['In flexbox or grid', 'No, never'], ['Left and right margins', 'No, never']] } },
          { think: { q: 'How do you avoid this topic altogether?', a: 'Let the parent set the distances: `display: flex` or `grid` with `gap`. Then nothing collapses.' } }
        ]
      },
      {
        title: 'Margins below zero',
        body: [
          'Padding and width can never be negative, but a margin can. This looks like a mistake at first, but you meet it in many real layouts.',
          { word: ['Negative margin', 'It pulls. What happens depends on the side: at the **top** and **left**, the box itself moves there. At the **bottom** and **right**, the neighbours come closer.'] },
          { table: { title: 'Which side does what?', head: ['You write', 'Effect'], rows: [
            ['`margin-top: -20px`', 'the box moves up and lies over the one before'],
            ['`margin-left: -20px`', 'the box moves to the left'],
            ['`margin-bottom: -20px`', 'the box stays, the **next** one moves up'],
            ['`margin-inline: -16px`, without a width', 'the box becomes **wider**: 16 pixels on each side']
          ] } },
          'The last row is the most useful one. A page has a padding of 16 pixels, but one picture should go right up to the edge:',
          { play: { id: 'bleed', title: 'Try it: a picture from edge to edge', task: 'Remove the negative margin. Then use `-32px`: what sticks out now?', html: "<style>\n  body { margin: 0; font-family: sans-serif; }\n  .page { padding: 16px; border: 1px solid grey; width: 240px; }\n  .wide { margin-inline: -16px; background: lightblue; color: black; padding: 12px 16px; }\n</style>\n<div class=\"page\">\n  <p>Normal text</p>\n  <div class=\"wide\">From edge to edge</div>\n  <p>Normal text</p>\n</div>" } },
          'Why does it get wider? A block without a width fills its place: width of the parent minus both margins. Minus a negative number is plus.',
          'With vertical collapsing there is an extra rule: a positive and a negative margin are **added**. 30 and -10 give 20.',
          'In the past, people built whole column layouts with negative margins. Today `gap`, grid and `position: relative` do this more clearly. Keep them for the picture from edge to edge and for boxes that overlap on purpose.',
          { think: { q: 'Two avatars in a row should overlap by 8 pixels. What do you write?', a: '`margin-left: -8px` on every avatar except the first one: `.avatar + .avatar { margin-left: -8px }`.' } }
        ]
      },
      {
        title: 'Percent, and centring',
        body: [
          'A percentage in `width` means: of the width of the parent. That is what you expect. But for `padding` and `margin`, **top and bottom** are also calculated from the **width**. This surprises nearly everybody.',
          { lines: { lang: 'css', rows: [
            ['width: 50%;', 'Half of the width of the parent.'],
            ['padding-top: 10%;', '10% of the **width** of the parent.'],
            ['height: 50%;', 'Works only if the parent has a fixed height.'],
            ['aspect-ratio: 16 / 9;', 'The modern way to keep a proportion.'],
            ['margin: 0 auto;', 'Shares the free space left and right: the box is in the middle.']
          ] } },
          '`margin: 0 auto` needs a `width` or a `max-width`. Without it, a block is as wide as its parent, and there is no free space to share.',
          { think: { q: 'Does `margin: auto 0` centre a box from top to bottom?', a: 'Not in a normal block. There, `auto` at the top and bottom means 0. In a flex or grid parent, it does work.' } }
        ]
      },
      {
        title: 'What takes no space',
        body: [
          { word: ['Outline', 'It is drawn around the box but moves nothing. Good for the focus ring and for finding mistakes: `* { outline: 1px solid red; }`'] },
          '`box-shadow` takes no space either.',
          'And inline elements such as `<span>` and `<a>` are special:',
          { play: { id: 'inline', title: 'Try it: width on a span', height: 190, task: '`width` and `margin-top` do nothing here. Add `display: inline-block` to `.tag`.', html: "<style>\n  .tag {\n    width: 120px;\n    margin-top: 30px;\n    padding: 6px;\n    background: lightblue;\n    color: black;\n  }\n</style>\n\n<p>A line above.</p>\n<p>Some text <span class=\"tag\">New</span> and more text.</p>\n<p>A line below.</p>", solution: "<style>\n  .tag {\n    display: inline-block;\n    width: 120px;\n    margin-top: 30px;\n    padding: 6px;\n    background: lightblue;\n    color: black;\n  }\n</style>\n\n<p>A line above.</p>\n<p>Some text <span class=\"tag\">New</span> and more text.</p>\n<p>A line below.</p>" } },
          { think: { q: 'A box is a few pixels too wide, and you do not know why. What do you do?', a: 'Select it in DevTools. In the tab "Styles" or "Computed" you see a drawing of the box with all four areas and their numbers.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The content cannot be smaller than 0', body: [
        '`border-box` with `width: 100px` and 80px of padding on both sides is not 100 wide but at least 160. The padding does not get smaller.'
      ] },
      { title: 'min-width in flexbox', body: [
        'A flex item does not get narrower than its longest word, because its `min-width` is `auto`. If a long text pushes the layout apart, `min-width: 0` helps.'
      ] },
      { title: 'Measuring with JavaScript', body: [
        '`offsetWidth` is the box up to the border. `clientWidth` is the box without the border and the scrollbar. `getBoundingClientRect().width` is what you see, also after `transform: scale()`.'
      ] },
      { title: 'Names without left and right', body: [
        '`margin-inline` and `padding-block` follow the direction of the writing. In Arabic, `margin-inline-start` is on the right. Use them if your page is translated.'
      ] }
    ],
    walk: [
      'A typical card, written cleanly:',
      { code: { label: 'card.css', lang: 'css', src: "*, *::before, *::after {\n  box-sizing: border-box;\n}\n\n.card {\n  width: 100%;\n  max-width: 320px;\n  margin: 0 auto;\n  padding: 24px;\n  border: 1px solid #ccc;\n  border-radius: 12px;\n\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.card > * {\n  margin: 0;\n}", notes: [
        '**`border-box`**: the card is at most 320px wide, with padding and border.',
        '**`width` and `max-width`** together: narrow on a phone, never wider than 320px.',
        '**`margin: 0 auto`** puts it in the middle.',
        '**`gap`** sets the distances. So the children need no margins, and nothing collapses.'
      ] } }
    ],
    mistakes: [
      { wrong: '`width` is always the width of the whole box.', right: 'Only with `border-box`. The default measures the content.' },
      { wrong: '`* { box-sizing: border-box }` also covers `::before`.', right: 'No. Write `*::before, *::after` too.' },
      { wrong: 'Margins of 20 and 30 give 50.', right: 'Vertically in normal flow, they give 30.' },
      { wrong: '`width` on a `<span>`.', right: 'It has no effect. Use `inline-block` or `block`.' },
      { wrong: '`padding-top: 50%` is half of the height.', right: 'It is half of the width of the parent.' },
      { wrong: '`width: calc(100% + 32px)` and a shift to the left for a full-width picture.', right: '`margin-inline: -16px` without a width does both.' }
    ],
    say: [
      'A box has four areas: content, padding, border and margin. With content-box, the default, width measures only the content, and padding and border come on top. With border-box, width measures everything up to the border.',
      'That is why most projects set border-box on everything, also on the pseudo-elements. Then 100 percent plus padding still fits into the parent.',
      'Vertical margins collapse in normal flow: the larger one wins. It also happens between a parent and its first child. In flexbox and grid it never happens, so I like to use gap.'
    ],
    follow: [
      ['The top margin of a child moves the whole parent. Why?', 'The two margins touch and collapse. Padding on the parent or `display: flow-root` prevents this.'],
      ['How do you make a square that adapts to the width?', '`aspect-ratio: 1`.'],
      ['What is the difference between `outline` and `border`?', 'A border takes space and belongs to the box. An outline is only drawn, and nothing moves.'],
      ['Does `box-sizing` also change `max-width`?', 'Yes. `min-width`, `max-width` and the heights measure the same area as `width`.'],
      ['What does a negative margin do?', 'At the top and left it pulls the box itself, at the bottom and right it pulls the neighbours closer. A block without a width becomes wider with negative side margins.']
    ],
    quiz: [
      ['Name the four areas from the inside to the outside.', 'Content, padding, border, margin.'],
      ['`content-box`, width 100, padding 10, border 2. How wide is the box?', '100 + 20 + 4 = 124.'],
      ['The same with `border-box`?', '100.'],
      ['Margins of 40 below and 10 above meet in normal flow. How large is the gap?', '40.'],
      ['And in a flex column?', '50.'],
      ['Which one does the background colour fill: padding or margin?', 'Padding.'],
      ['Margins of 30px and -10px touch vertically. How large is the gap?', '20px. Positive and negative ones are added.']
    ],
    takeaways: [
      'Content, padding, border, margin.',
      '`content-box`: padding and border come on top. `border-box`: they are included.',
      'Set `border-box` on `*`, `*::before` and `*::after`.',
      'Vertical margins collapse, but not in flex and grid.',
      'Use `gap` for distances.'
    ],
    figures: [
      {
        id: 'areas', viewBox: '0 0 360 220', title: 'The four areas of a box',
        desc: 'Four rectangles inside each other: margin outside, then border, padding and content in the middle.',
        caption: 'From the inside to the outside: content, padding, border, margin.',
        svg: `<rect class="f-grey" x="10" y="8" width="340" height="204" rx="6" stroke-dasharray="6 5"/>${T(180, 30, 'margin', 'd-text d-mid')}<rect class="f-yellow" x="46" y="42" width="268" height="138" rx="6"/>${T(180, 62, 'border', 'd-text d-mid')}<rect class="f-green" x="66" y="72" width="228" height="92" rx="6"/>${T(180, 92, 'padding', 'd-text d-mid')}${B(110, 102, 140, 44, 'f-blue', 'content')}`
      },
      {
        id: 'sizing', viewBox: '0 0 360 200', title: 'width: 200px in both kinds',
        desc: 'Above, content-box: the content is 200 wide, the box 250. Below, border-box: the box is 200 wide, the content 150.',
        caption: 'The arrow shows what the 200 pixels measure.',
        svg: `${T(180, 16, 'content-box: box 250', 'd-bold d-mid')}<rect class="f-green" x="55" y="24" width="250" height="46" rx="6"/>${B(80, 32, 200, 30, 'f-blue', 'content 200')}<path class="d-line" d="M80 82 H280 M80 76 V88 M280 76 V88"/>${T(180, 100, 'width', 'd-dim d-small d-mid')}${T(180, 126, 'border-box: box 200', 'd-bold d-mid')}<rect class="f-green" x="80" y="134" width="200" height="40" rx="6"/>${B(105, 140, 150, 28, 'f-blue', 'content 150')}<path class="d-line" d="M80 184 H280 M80 178 V190 M280 178 V190"/>`
      },
      {
        id: 'collapse', viewBox: '0 0 360 180', title: '30 and 20 give 30',
        desc: 'Left: normal flow, the gap between two boxes is 30. Right: flex, the gap is 50.',
        caption: 'In normal flow the larger margin wins. In flex both are added.',
        svg: `${T(86, 16, 'normal flow', 'd-bold d-mid')}${B(16, 24, 140, 36, 'f-blue', 'First')}${T(86, 80, '30', 'd-text d-mid')}${B(16, 90, 140, 36, 'f-blue', 'Second')}${T(274, 16, 'flex or grid', 'd-bold d-mid')}${B(204, 24, 140, 36, 'f-blue', 'First')}${T(274, 90, '30 + 20 = 50', 'd-text d-mid')}${B(204, 112, 140, 36, 'f-blue', 'Second')}`
      }
    ],
    demos: [
      {
        title: 'How wide is the box?',
        intro: 'Change the values and switch between the two kinds.',
        markup: `<div class="demo-controls"><label>width <input type="range" class="bm-w" min="100" max="220" value="160"> <span class="bm-wv"></span></label><label>padding <input type="range" class="bm-p" min="0" max="40" value="20"> <span class="bm-pv"></span></label><label>border <input type="range" class="bm-b" min="0" max="12" value="4"> <span class="bm-bv"></span></label><label>box-sizing <select class="bm-s"><option>content-box</option><option>border-box</option></select></label></div><div class="demo-stage"><div class="bm-x"><div class="bm-c">content</div></div></div><p class="demo-readout bm-r" aria-live="polite"></p>`,
        css: '.bm-x{border-style:solid;border-color:var(--accent);background:color-mix(in srgb,var(--good) 25%,transparent)}.bm-c{background:color-mix(in srgb,var(--accent) 35%,transparent);text-align:center;overflow:hidden}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const w = +$('.bm-w').value, p = +$('.bm-p').value, b = +$('.bm-b').value, bb = $('.bm-s').value === 'border-box', x = $('.bm-x');
            $('.bm-wv').textContent = w; $('.bm-pv').textContent = p; $('.bm-bv').textContent = b;
            x.style.boxSizing = $('.bm-s').value; x.style.width = w + 'px'; x.style.padding = p + 'px'; x.style.borderWidth = b + 'px';
            const e = 2 * p + 2 * b;
            G.put($('.bm-r'), bb ? 'Box ' + Math.max(w, e) + ' wide. Content ' + w + ' - ' + 2 * p + ' - ' + 2 * b + ' = ' + Math.max(0, w - e) + '.' : 'Content ' + w + '. Box ' + w + ' + ' + 2 * p + ' + ' + 2 * b + ' = ' + (w + e) + ' wide.');
          }
          for (const s of ['.bm-w', '.bm-p', '.bm-b', '.bm-s']) $(s).addEventListener('input', draw); draw();
        },
        read: 'With `border-box`, the outer edge stays where it is when you change the padding. This is why layouts are much easier with it.'
      }
    ],
    prereqs: [['css-basics', 'rules, selectors and properties'], ['css-layout', 'normal flow and flex'], ['html-basics', 'block and inline elements']],
    related: ['css-basics', 'css-layout', 'flex-sizing-intrinsic-subgrid', 'specificity', 'reflow-repaint-composite', 'block-formatting-context', 'display-types'],
    staff: [
      'One reset in one place; no second convention in the same code base.',
      'Let containers own spacing with `gap`, and give components no outer margin.',
      'Read sizes in one batch before writing styles.',
      'Test long words, translations and zoom.'
    ],
    sources: [
      ['W3C: CSS Box Model Module Level 3', 'https://www.w3.org/TR/css-box-3/'],
      ['W3C: CSS Box Sizing Module Level 3', 'https://www.w3.org/TR/css-sizing-3/'],
      ['W3C: CSS 2.1, the box model and collapsing margins', 'https://www.w3.org/TR/CSS2/box.html'],
      ['MDN: box-sizing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing'],
      ['MDN: Mastering margin collapsing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing'],
      ['MDN: padding', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/padding'],
      ['MDN: HTMLElement.offsetWidth', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetWidth'],
      ['MDN: Element.clientWidth', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/clientWidth'],
      ['MDN: scrollbar-gutter', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter'],
      ['Chrome DevTools: CSS features reference', 'https://developer.chrome.com/docs/devtools/css/reference']
    ],
    portal: {
      good: ['content-box adds padding and border to width; border-box includes them. Reset with *, *::before, *::after.', 'Percent padding uses the containing block width; vertical margins collapse in normal flow, not in flex or grid.'],
      code: { lang: 'css', tags: ['css', 'box-model'], src: '*, *::before, *::after { box-sizing: border-box; }\n.card { width: 100%; max-width: 320px; padding: 24px; }' }
    }
  });
})();
