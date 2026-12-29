(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('display-types', {
    schema: 3,
    id: 'display-types',
    track: 'css',
    order: 17,
    verified: '2026-12-29',
    level: 'Easy',
    title: 'display: block, inline, inline-block, none and contents',
    concepts: ['css', 'display', 'layout', 'accessibility'],
    goal: 'After this guide you can say for every element how it takes part in the layout, and explain why `width` sometimes has no effect.',
    ask: ['What is the difference between **block**, **inline** and **inline-block**?', 'Why does `width` do nothing on a `<span>`?', 'Where does the small **gap** between two inline-blocks come from?', '`display: none`, `visibility: hidden` or `opacity: 0`: what is the difference?'],
    plain: 'Two elements stand side by side, two others stand below each other. One accepts a width, the other one ignores it. All of this is decided by a single property. How does it work?',
    start: {
      know: 'You know the box model: content, padding, border and margin.',
      need: '`display` answers two questions at once. How does this element behave among its **neighbours**? And how are its **children** arranged? Always ask both.'
    },
    words: [
      ['Normal flow', 'How the browser arranges elements if you say nothing else: blocks from top to bottom, text in lines.'], ['Block', 'Takes a line of its own and, without a width, the whole available width.'], ['Inline', 'Flows in a line like a word. It has no width and no height of its own.'], ['Inline-block', 'Stands in a line like a word, but has a box with width and height.'], ['Line box', 'The invisible rectangle around one line of text.'], ['Outer and inner display type', 'Outside: block or inline. Inside: how the children are arranged, for example `flow`, `flex` or `grid`.'], ['Accessibility tree', 'What the browser tells a screen reader about the page.'],
      ['Anonymous box', 'A box that the browser adds itself, for example around loose text.'],
      ['Baseline', 'The line on which letters stand. Inline elements are lined up on it.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'The three classic values', head: ['', 'block', 'inline', 'inline-block'], rows: [['Starts a new line', 'yes', 'no', 'no'], ['`width` and `height`', 'work', 'are ignored', 'work'], ['Margin and padding above and below', 'push others away', 'push nobody away', 'push others away'], ['Examples', '`div`, `p`, `h1`, `ul`', '`span`, `a`, `strong`', '`button`, by default']] } }
    ],
    lesson: [
      {
        title: 'Block',
        body: [
        { word: ['Normal flow', 'Without any layout CSS, a page is already readable. That is the normal flow.'] },
        { word: ['Block', 'It fills the width of its parent. So two blocks never stand side by side, even if both are narrow.'] },
        { play: { id: 'block', title: 'Try it: narrow, and still alone', task: 'Change `display` of `.a` to `inline-block`, and do the same for `.b`.', html: '<style>\n  .a, .b { background: #dbeafe; border: 1px solid #1d4ed8; padding: 8px; }\n  .a { width: 80px; }\n  .b { width: 80px; }\n</style>\n<div class="a">one</div>\n<div class="b">two</div>' } },
        { think: { q: 'Do you need `width: 100%` for a block?', a: 'No, and it can do harm. `auto` means: take the available width **including** padding and border. With `width: 100%` and `box-sizing: content-box`, padding and border are added, and the element sticks out of its parent.' } }
        ]
      },
      {
        title: 'Inline',
        body: [
        { word: ['Inline', 'It belongs to the text. A long link breaks over two lines and then consists of two pieces. What should its "width" be? That is why the browser ignores it.'] },
        { word: ['Line box', 'Its height comes from the `line-height`. Padding of an inline element is painted above and below, but it does not change the height of the line.'] },
        { play: { id: 'inline', title: 'Try it: padding that covers the neighbours', task: 'Why does the yellow colour cover the line above? Repair it with `inline-block`.', html: '<style>\n  p { width: 220px; line-height: 1.5; }\n  span { background: #fde68a; padding: 14px 6px; width: 300px; height: 80px; margin: 30px 4px; }\n</style>\n<p>This is a line of text, and here is <span>a span with padding</span> in the middle of the paragraph.</p>' } },
        { think: { q: 'Which three declarations of the span have no effect on the layout?', a: '`width` and `height` are ignored. The margin of 30px above and below also has no effect, while the 4px on the left and right do. The padding is visible, but it pushes nobody away vertically.' } }
        ]
      },
      {
        title: 'Inline-block, and the strange gap',
        body: [
        { word: ['Inline-block', 'From outside it is one large word. From inside it is a block. It does not break over two lines.'] },
        { play: { id: 'gap', title: 'Try it: where does the gap come from?', task: 'Remove the line break between the two `<i>` in the HTML. Then try `display: flex` on the `div` instead.', html: '<style>\n  div { width: 200px; border: 1px solid #999; font-size: 16px; }\n  i { display: inline-block; width: 50%; box-sizing: border-box; background: #bbf7d0; border: 1px solid #15803d; }\n</style>\n<div>\n  <i>one</i>\n  <i>two</i>\n</div>' } },
        { think: { q: 'Why do two boxes with 50% each not fit into one line?', a: 'The line break in the HTML counts as a space, as it does between two words. This space is about 4px wide, so the sum is more than 100%. It is one reason why Flexbox replaced this technique: between flex items, white space has no effect.' } }
        ]
      },
      {
        title: 'The gap under a picture',
        body: [
          'Another classic: you put a picture into a box, and below it there are four or five pixels of nothing. No margin, no padding. Where does it come from?',
          { word: ['Baseline', 'Letters stand on an invisible line. Some of them, such as g and p, reach below it. An `<img>` is **inline**, so it stands on this line like a large letter. The place for the lower parts of the letters stays free below it.'] },
          { play: { id: 'picture', title: 'Try it: the gap below', task: 'Try each of the three solutions on the picture: `display: block`, `vertical-align: bottom`, or `line-height: 0` on the box.', html: "<style>\n  .box { background: gold; width: 160px; }\n  .box img { width: 160px; height: 60px; background: seagreen; }\n</style>\n<div class=\"box\"><img alt=\"\"></div>\n<p>The yellow strip below the picture is the space for g, p and y.</p>" } },
          'The usual solution is `img { display: block; }`. Many projects have this line in their basic CSS. The picture is then no longer part of a line, so there is no baseline.',
          'If the picture should stay in a line of text, for example a small icon, use `vertical-align: middle`. Or better: make the parent a flex container with `align-items: center`.',
          { table: { title: 'Two gaps, two reasons', head: ['Gap', 'Reason', 'Solution'], rows: [
            ['**between** two inline-blocks', 'the line break in the HTML becomes a space', 'flex with `gap`'],
            ['**below** a picture', 'room for g, p and y', '`display: block`']
          ] } },
          { think: { q: 'Why does `vertical-align: middle` do nothing on a `<div>`?', a: 'It only works for inline elements and table cells, that is, for things that stand in a line. For a block use flex or grid.' } }
        ]
      },
      {
        title: 'Outside and inside',
        body: [
        { word: ['Outer and inner display type', '`display: flex` is short for `display: block flex`. Outside it is a block, inside its children are flex items.'] },
        { table: { title: 'The short form and what it means', head: ['You write', 'Outside', 'Inside'], rows: [['`block`', 'block', 'normal flow'], ['`inline`', 'inline', 'normal flow'], ['`inline-block`', 'inline', 'a separate flow (`flow-root`)'], ['`flex`', 'block', 'flex'], ['`inline-flex`', 'inline', 'flex'], ['`grid`', 'block', 'grid']] } },
        { think: { q: 'A `<span>` is a child of a flex container. Does `width` work on it?', a: 'Yes. Children of a flex or grid container become blocks from outside, whatever they were before. In the DevTools you see `display: block` as the computed value. The same happens with `position: absolute` and with `float`.' } }
        ]
      },
      {
        title: 'What happens when a block is inside a span?',
        body: [
          '`<span>Hello <div>World</div></span>`: is this allowed? The HTML rules say no, but the browser shows it anyway. What does it do?',
          { word: ['Anonymous box', 'The browser needs clean lines and blocks. So it breaks the span into pieces and puts invisible boxes around the loose text. You cannot select these boxes in CSS.'] },
          { play: { id: 'anon', title: 'Try it: one element, three pieces', task: 'Give the span `display: block`. How many borders do you see now?', html: "<style>\n  span { border: 2px solid crimson; }\n  div { background: #8ecae6; }\n</style>\n<span>Hello <div>World, I am a block</div> and more text</span>" } },
          'You see the border torn apart: the span has two pieces, and the block stands between them without a border on the sides. If you ever see such a broken frame, look for a block inside an inline element.',
          'You see the same in flex. Loose text directly in a flex container becomes an item of its own, although there is no element around it. That is why `gap` also works between an icon and text.',
          'And a rule for HTML: `<p>` may not contain a `<div>`. Here the browser is even stricter. It **closes** the paragraph before the div. The tree in the developer tools then looks different from your file. In React this leads to a warning about invalid nesting, and to a hydration mismatch.',
          { table: { title: 'Which `display` for which need?', head: ['You want …', 'Take'], rows: [
            ['a whole row for itself', '`block`'],
            ['part of a sentence', '`inline`'],
            ['a button or a label with padding within a text', '`inline-block`, or `inline-flex` if there is an icon in it'],
            ['children side by side or one below the other with even distances', '`flex`'],
            ['rows **and** columns', '`grid`']
          ] } },
          { think: { q: 'A link should be a large click area with padding above and below. What do you set?', a: '`inline-block`, or `block` in a menu. With `inline` the padding is painted, but it does not push the lines apart and covers the neighbours.' } }
        ]
      },
      {
        title: 'Hiding',
        body: [
        { word: ['Accessibility tree', 'Hiding something for the eyes does not always hide it for a screen reader, and the other way round.'] },
        { table: { title: 'Four ways to hide something', head: ['', 'Takes space', 'Can be clicked or focused', 'Read aloud'], rows: [['`display: none`, `hidden`', 'no', 'no', 'no'], ['`visibility: hidden`', 'yes', 'no', 'no'], ['`opacity: 0`', 'yes', '**yes**', '**yes**'], ['a class "visually hidden"', 'almost none', 'yes', 'yes']] } },
        { stepper: 'hide' },
        { think: { q: 'A menu is closed with `opacity: 0`. What goes wrong?', a: 'Its links are still in the Tab order. The keyboard focus disappears somewhere for a while, and a click on the empty area may hit a link. Add `visibility: hidden`, which can also be animated, or use `display: none`.' } }
        ]
      },
      {
        title: 'contents',
        body: [
        '`display: contents` removes the box of an element, but not its children. They take part in the layout of the grandparent as if the element were not there.',
        { play: { id: 'contents', title: 'Try it: a wrapper that disturbs the grid', task: 'Give `.wrap` the declaration `display: contents`. How many columns are filled now?', html: '<style>\n  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }\n  .grid span { background: #e9d5ff; padding: 8px; }\n  .wrap { }\n</style>\n<div class="grid">\n  <span>1</span>\n  <div class="wrap"><span>2</span><span>3</span></div>\n</div>' } },
        { think: { q: 'What is the risk with a `<button>` or a `<ul>`?', a: 'Without a box there is no focus ring, and several browser versions could not focus such a button at all, or dropped the role of a list or table for screen readers. Use `contents` only on elements without a meaning, such as a `div`. Often `subgrid` is the better solution.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Replaced elements', body: [
        'An `<img>` is inline, but `width` works on it. Images, videos and form fields are "replaced elements": their content comes from outside and has a size of its own. Because an image is inline, it stands on the baseline of the text. That is the small gap below it. `display: block` removes it.'
      ] },
      { title: 'display and tables', body: [
        '`display: table-cell` was the trick for vertical centring before Flexbox. You still find it in emails, because some mail programs know neither Flexbox nor Grid. In web pages, use tables only for tabular data.'
      ] },
      { title: 'Animating display', body: [
        '`display` cannot be interpolated between two values. So a fade-out was cut off at once. With `transition-behavior: allow-discrete`, the browser switches to `none` only at the end of the transition. For fading in, `@starting-style` gives the first values.'
      ] },
      { title: 'content-visibility', body: [
        '`content-visibility: auto` lets the browser skip layout and painting of parts outside the screen. In contrast to `display: none`, the content can still be found with the search of the browser and read aloud. Give it a size with `contain-intrinsic-size`, or the scrollbar jumps.'
      ] }
    ],
    walk: [
      'A navigation from a list. Each `display` has a reason:',
      { code: { label: 'nav.css', lang: 'css', src: '.nav ul {\n  display: flex;\n  gap: 4px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.nav a {\n  display: block;\n  padding: 12px 16px;\n}\n.nav .badge {\n  display: inline-block;\n  min-width: 1.5em;\n  text-align: center;\n}\n.nav [hidden] {\n  display: none;\n}', notes: ['**`ul` as flex:** the items stand side by side, and `gap` replaces the accidental space.', '**`a` as block:** the whole area with its padding becomes clickable, not only the text.', '**`.badge` as inline-block:** a number in the text that needs a minimum width.', '**`[hidden]`**: any `display` of yours wins over the rule of the browser for `hidden`. So this line is needed as soon as you set `display` on such elements.'] } },
      { play: { id: 'own', title: 'Build it yourself', task: 'Make three equally tall "tiles" stand in one line, with 8px between them, without a gap that comes from the HTML. The links should be clickable over their whole area.', html: '<style>\n  ul { padding: 0; list-style: none; }\n  a { background: #dbeafe; padding: 16px; }\n</style>\n<ul>\n  <li><a href="#a">Home</a></li>\n  <li><a href="#b">Orders</a></li>\n  <li><a href="#c">Help</a></li>\n</ul>', solution: '<style>\n  ul { padding: 0; list-style: none; display: flex; gap: 8px; }\n  a { background: #dbeafe; padding: 16px; display: block; }\n</style>\n<ul>\n  <li><a href="#a">Home</a></li>\n  <li><a href="#b">Orders</a></li>\n  <li><a href="#c">Help</a></li>\n</ul>' } }
    ],
    mistakes: [
      { wrong: '`width` on a `<span>` or `<a>`.', right: 'Set `display: inline-block` or `block` first.' },
      { wrong: '`opacity: 0` to close a menu.', right: '`display: none`, or additionally `visibility: hidden`.' },
      { wrong: 'A negative margin against the gap between inline-blocks.', right: 'Flexbox with `gap`.' },
      { wrong: '`display: contents` on a button or a list.', right: 'Only on elements without a meaning of their own.' },
      { wrong: 'Looking for a margin that causes the gap below a picture.', right: 'It is the space for letters below the baseline. Set `display: block` on the picture.' }
    ],
    say: [
      'Display has an outer and an inner part. The outer part says how the element behaves among its siblings, block or inline. The inner part says how its children are laid out, for example flow, flex or grid.',
      'A block takes its own line and the available width. An inline element flows with the text, so width, height and vertical margins have no effect. Inline-block sits in the line but has a real box.',
      'To hide something, display none removes it from layout and from the accessibility tree. Visibility hidden keeps the space. Opacity zero is only invisible, it can still be focused and clicked.'
    ],
    follow: [
      ['How do you hide a text only from the eyes?', 'With a "visually hidden" class: position absolute, a size of 1px, `overflow: hidden` and `clip-path: inset(50%)`. A screen reader still reads it. I use it for labels of icon buttons.'],
      ['Which display does an unknown element have, for example `<my-card>`?', '`inline`. So custom elements usually need `:host { display: block }`, or they do not take a width.'],
      ['Does `display: none` prevent an image from loading?', 'For an `<img>`, no: it is loaded anyway, unless it has `loading="lazy"`. A CSS background image on an element with a hidden parent is usually not loaded.'],
      ['Why does a `<button>` accept a width?', 'Browsers style it as `inline-block`. So it stands in the text and still has a box.'],
      ['Why is there a small gap under an image?', 'The image is inline and stands on the baseline of the line. The room for letters such as g and p stays free below it. `display: block` removes it.'],
      ['What happens with a `<div>` inside a `<span>`?', 'The browser breaks the span into pieces and puts the block between them. In a `<p>` it even closes the paragraph beforehand.']
    ],
    quiz: [
      ['Which value ignores `width`?', '`inline`.'],
      ['Where does the gap between inline-blocks come from?', 'From the white space in the HTML.'],
      ['What is `display: grid` from outside?', 'A block.'],
      ['Does `visibility: hidden` keep the space?', 'Yes.'],
      ['Can an element with `opacity: 0` get the focus?', 'Yes.'],
      ['What does `display: contents` remove?', 'The box of the element, not its children.'],
      ['For which elements does `vertical-align` work?', 'For inline elements and table cells, not for blocks.']
    ],
    takeaways: [
      'Two questions: outside and inside.',
      'Inline: no width, no height, no vertical margin.',
      'Inline-block: a word with a box.',
      'Children of flex and grid are blocks from outside.',
      '`opacity: 0` hides only for the eyes.'
    ],
    figures: [
      { id: 'three', viewBox: '0 0 360 210', title: 'Three ways to stand in the page', desc: 'Block takes the whole line. Inline flows in the text. Inline-block stands in the text with its own height.', caption: 'Only the first one begins a new line. Only the second one has no size of its own.',
        svg: `${T(4, 16, 'block', 'd-bold')}${B(4, 24, 352, 34, 'f-blue', 'the whole width')}${T(4, 86, 'inline', 'd-bold')}${T(4, 114, 'some text and', 'd-text')}${B(100, 98, 60, 24, 'f-yellow', 'span')}${T(168, 114, 'and more text', 'd-text')}${T(4, 146, 'inline-block', 'd-bold')}${T(4, 198, 'some text and', 'd-text')}${B(100, 154, 90, 50, 'f-green', 'box')}${T(198, 198, 'and more text', 'd-text')}` }
    ],
    steppers: [
      { id: 'hide', viewBox: '0 0 360 120', title: 'What remains of the second box?', desc: 'display none: gone and the others move up. visibility hidden: space stays. opacity 0: space, focus and click stay.',
        svg: frames([['f-blue', 'box 2', 1, 'Three boxes, all visible.'], ['', '', 0, 'display: none. The box is gone, and box 3 moves up. Nobody can reach it.'], ['f-grey d-dash', 'empty', 1, 'visibility: hidden. The space stays, but nothing can be clicked or focused.'], ['f-grey d-dash', 'still clickable', 1, 'opacity: 0. The space stays, and the box still reacts to clicks and to the Tab key.']].map(([c, s, keep, t]) => [t, `${B(4, 36, 110, 46, 'f-blue', 'box 1')}${keep ? B(124, 36, 110, 46, c, s) + B(244, 36, 110, 46, 'f-blue', 'box 3') : B(124, 36, 110, 46, 'f-blue', 'box 3')}`])) }
    ],
    demos: [],
    prereqs: [['box-model', 'content, padding, border and margin'], ['css-layout', 'first steps with layout']],
    related: ['box-model', 'block-formatting-context', 'flexbox-grid-centering', 'semantic-html-landmarks', 'flex-sizing-intrinsic-subgrid'],
    staff: ['Look at the computed value in the DevTools before you guess.', 'Give a design system one component for hiding text visually, so that nobody invents a second one.', 'Remember that `[hidden]` is weak, and define it once in the reset.'],
    sources: [
      ['MDN: display', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/display'],
      ['MDN: Block and inline layout in normal flow', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Block_and_inline_layout'],
      ['MDN: visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/visibility'],
      ['CSS Display Module Level 3', 'https://www.w3.org/TR/css-display-3/']
    ],
    portal: { good: ['`display` has an outer part (block or inline among siblings) and an inner part (flow, flex, grid for the children). Inline ignores `width`, `height` and vertical margins; inline-block has a box and stands in the line.', '`display: none` removes from layout and accessibility tree, `visibility: hidden` keeps the space, `opacity: 0` can still be focused and clicked.'], code: { lang: 'css', tags: ['css', 'display'], src: '.nav ul { display: flex; gap: 4px; }        /* no white-space gaps */\n.nav a { display: block; padding: 12px; }   /* the whole area is clickable */\n.badge { display: inline-block; min-width: 1.5em; }\n[hidden] { display: none !important; }      /* your own display would win */' } }
  });
})();
