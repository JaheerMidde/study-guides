(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Nested frame drawn to scale k (px of the page per unit). m mount, f frame, g gap, cw/ch picture.
  const nest = (x, y, k, cw, ch, m, f, g, hi) => {
    const W = cw + 2 * (m + f + g), H = ch + 2 * (m + f + g);
    const r = (i, c) => `<rect class="${c}" x="${x + i * k}" y="${y + i * k}" width="${(W - 2 * i) * k}" height="${(H - 2 * i) * k}"/>`;
    return (g ? r(0, hi === 'gap' ? 'f-yellow' : 'f-none d-dash') : '') + r(g, hi === 'frame' ? 'f-yellow' : 'f-orange') + r(g + f, hi === 'mount' ? 'f-yellow' : 'f-grey') + r(g + f + m, hi === 'picture' ? 'f-yellow' : 'f-blue');
  };
  // One stepper frame: the frame drawn at 0.55 (480 wide = 264 units), numbers on the right.
  const fr = (parts, hi, cw, ch, m, f, g, lines, k = 'd-text') => `${nest(30, 16, 0.55, cw, ch, m, f, g, hi)}${lines.map((s, i) => T(380, 60 + i * 28, s, i === lines.length - 1 ? k + ' d-bold' : 'd-text d-mono')).join('')}`;

  registerGuide('box-model', {
    schema: 2,
    id: 'box-model', track: 'css', order: 2, level: 'Easy',
    title: 'Box model: content-box vs border-box',
    concepts: ['css', 'box model', 'box-sizing', 'layout', 'margins'],
    verified: '2026-12-24',
    goal: 'A picture framing shop shows a preview of each order on its website: the picture, the mount around it, the frame and the gap on the wall. The preview says the finished frame is 300 pixels wide, and on the screen it is 420. By the end of this guide you will be able to calculate the size of any box, explain what `width` means under each `box-sizing`, say when two margins become one, and check every number in your own browser.',
    question: ['Box model: content-box vs border-box.'],
    ask: [
      'What are the four **areas** of a box, from the inside out?',
      'What does `width` measure with `content-box`, and with `border-box`?',
      'Why do many projects set `border-box` on **everything**, and why include `::before` and `::after`?',
      'When do two vertical margins **collapse**, and when do they not?'
    ],
    plain: 'Every element is a rectangle with layers around the content. The number you write as `width` is only one of the layers, unless you say otherwise. Which one is it, how wide is the box really, and why do two gaps sometimes give one?',
    expects: [
      'That you name **content, padding, border and margin** in order.',
      'That you can do the arithmetic for both values of `box-sizing` without guessing.',
      'That you know `%` padding follows the **width of the containing block**.',
      'That you can explain **margin collapsing** and how to stop it.',
      'That you know how to **measure** a box instead of arguing about it.'
    ],
    words: [
      ['Box', 'The rectangle the browser draws for one element.'],
      ['Content box', 'The inside area, where the text or picture is.'],
      ['Padding', 'The space between the content and the border. The background shows there.'],
      ['Border', 'The line around the padding. It takes up room.'],
      ['Margin', 'The space outside the border, towards the neighbours. It is transparent.'],
      ['box-sizing', 'The property that says what `width` and `height` measure.'],
      ['content-box', 'The default: `width` measures only the content.'],
      ['border-box', '`width` measures content, padding and border together.'],
      ['Containing block', 'The box that percentages are measured against. Usually the content box of the parent.'],
      ['Margin collapsing', 'Two vertical margins that touch become one.'],
      ['Block element', 'An element that starts on a new line and takes a width, such as a `<div>` or a `<p>`.'],
      ['Inline element', 'An element that sits inside a line of text, such as a `<span>`.'],
      ['Scroll container', 'A box that can scroll its own content.'],
      ['CSS pixel', 'The unit of length in CSS. A zoomed page or a sharp screen can use several screen dots for one.']
    ],
    prereqs: [
      ['css-basics', 'how rules and selectors set a property'],
      ['css-layout', 'normal flow and what a flex item is'],
      ['html-basics', 'what block and inline content look like']
    ],
    analogy: {
      title: 'a framed picture on the wall',
      paras: [
        'A customer brings a print 300 pixels wide to the framing shop. Around it goes a **mount**, a band of card. Around the mount goes the wooden **frame**. And on the wall, a framed picture needs a **gap** to the next one.',
        'These are the four layers of every box. The print is the content, the mount is the padding, the wood is the border and the gap is the margin. Ask the shop "how wide is it?" and the answer depends on what you mean: the print, or the print with mount and wood. CSS has the same question, and `box-sizing` is the answer you choose.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 340', title: 'The four areas of one framed picture',
        desc: 'Nested rectangles drawn to scale. In the middle the picture, 300 by 200 pixels. Around it the mount, padding of 40 pixels. Around that the frame, a border of 20 pixels. Around that the gap on the wall, a margin of 30 pixels. The frame itself is 420 by 320 and with the gap it needs 480 by 380.',
        caption: 'Content, **padding**, **border**, **margin**: from the inside out. Drawn to scale.',
        svg: `${nest(20, 6, 0.85, 300, 200, 40, 20, 30, '')}
          ${T(224, 165, 'picture 300 × 200', 'd-bold d-mid')}
          ${[['margin 30: gap on the wall', 24, 'f-none d-dash'], ['border 20: the frame', 72, 'f-orange'], ['padding 40: the mount', 120, 'f-grey'], ['content: the picture', 168, 'f-blue']].map(([s, y, c]) => `<rect class="${c}" x="460" y="${y}" width="26" height="22"/>${T(496, y + 16, s, 'd-text')}`).join('')}
          ${T(460, 240, 'frame: 420 × 320', 'd-mono d-bold')}${T(460, 268, 'with the gap: 480 × 380', 'd-mono d-bold')}`
      },
      {
        id: 'sizing', viewBox: '0 0 720 300', title: 'The same width: 300 under two values',
        desc: 'Two frames drawn to the same scale. With content-box, width 300 is the picture, and the whole frame is 420 wide. With border-box, width 300 is the whole frame, and the picture is only 180 wide.',
        caption: '`width: 300px`: under **content-box** it is the picture, under **border-box** the whole frame.',
        svg: `${T(180, 22, 'content-box', 'd-title d-mid')}${T(540, 22, 'border-box', 'd-title d-mid')}
          ${nest(54, 40, 0.6, 300, 200, 40, 20, 0, '')}${nest(450, 40, 0.6, 180, 200, 40, 20, 0, '')}
          ${L('M54 244 V254 H306 V244', ' d-line')}${T(180, 270, 'outer width 420', 'd-mono d-mid d-warn')}${T(180, 290, 'picture 300', S + ' d-mid')}
          ${L('M450 244 V254 H630 V244')}${T(540, 270, 'outer width 300', 'd-mono d-mid d-good')}${T(540, 290, 'picture 180', S + ' d-mid')}`
      },
      {
        id: 'percent', viewBox: '0 0 720 254', title: 'Padding in percent follows the width of the parent',
        desc: 'A wall 600 pixels wide and 900 pixels high holds a mount of 300 pixels with 10 percent padding. The padding is 60 pixels on all four sides, because 10 percent is taken from the 600 pixel width, also at the top and bottom. The content is 140 wide.',
        caption: 'Even the **top** and **bottom** padding are 10% of the parent\'s **width**, not of its height.',
        svg: `<rect class="f-none d-dash" x="40" y="20" width="360" height="214"/>${T(220, 250, 'wall 600 × 900, not to scale', S + ' d-mid')}
          <rect class="f-orange" x="100" y="40" width="180" height="102"/><rect class="f-grey" x="112" y="52" width="156" height="78"/><rect class="f-blue" x="148" y="88" width="84" height="6"/>
          ${T(440, 62, 'mount: width 300', 'd-bold')}${T(440, 90, 'padding: 10% of 600 = 60', 'd-mono d-warn')}${T(440, 118, 'border 20', M)}${T(440, 146, 'content 300 - 40 - 120 = 140', M)}${T(440, 188, 'height: 900 is ignored', 'd-dim')}`
      },
      {
        id: 'collapse', viewBox: '0 0 720 250', title: 'Two margins of 30: one gap or two',
        desc: 'Two pairs of frames, one above the other. In a normal block the bottom margin 30 of the first and the top margin 30 of the second become one gap of 30. In a flex column both count and the gap is 60.',
        caption: 'In a normal block the two margins **collapse** to 30. In a flex or grid column they **add** up to 60.',
        svg: `${T(180, 22, 'normal block', 'd-title d-mid')}${T(540, 22, 'flex column', 'd-title d-mid')}
          ${B(100, 34, 160, 60, 'f-orange', 'print 1')}${B(100, 124, 160, 60, 'f-orange', 'print 2')}${L('M276 94 V124')}${T(288, 114, '30', 'd-mono d-warn')}
          ${B(460, 34, 160, 60, 'f-orange', 'print 1')}${B(460, 154, 160, 60, 'f-orange', 'print 2')}${L('M636 94 V154')}${T(648, 128, '60', 'd-mono d-warn')}
          ${T(180, 236, 'the larger of 30 and 30', 'd-dim d-mid')}${T(540, 236, '30 + 30', 'd-dim d-mid')}`
      },
      {
        id: 'measure', viewBox: '0 0 720 290', title: 'What three properties report',
        desc: 'One framed picture with border 20, mount 40 and picture 300. clientWidth is 380 and covers padding and content. offsetWidth is 420 and covers border, padding and content. getBoundingClientRect also gives 420, but after transforms. None of them includes the margin.',
        caption: 'None of the three counts the **margin**.',
        svg: `${nest(80, 16, 0.6, 300, 200, 40, 20, 30, '')}
          ${L('M110 252 V262 H338 V252')}${T(224, 282, 'clientWidth 380', 'd-mono d-mid d-small')}
          ${T(420, 56, 'offsetWidth: 420', M)}${T(420, 80, 'border + padding + content', S)}${T(420, 120, 'clientWidth: 380', M)}${T(420, 144, 'padding + content', S)}${T(420, 184, 'getBoundingClientRect: 420', M)}${T(420, 208, 'same here; follows transforms', S)}`
      }
    ],
    steppers: [{
      id: 'build', viewBox: '0 0 720 250', title: 'Building one framed print, width by width',
      desc: 'Seven frames. The picture is 300 wide. The mount makes it 380, the frame 420, the gap 480. With border-box and width 300, the whole frame is 300 and the picture 180. With width 420 the picture is 300 again. With a second print below, the gap between them is 30 and not 60.',
      svg: `<g class="step-frame" data-caption="Step 1: the print. With content-box, width: 300px is exactly this area.">${fr('', 'picture', 300, 200, 0, 0, 0, ['content: 300', 'outer width 300'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: a mount of 40px on every side is padding. It adds 40 on the left and 40 on the right.">${fr('', 'mount', 300, 200, 40, 0, 0, ['content: 300', 'padding: 40 + 40', 'outer width 380'], 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: a frame of 20px is border. Now the box is 420 wide, although width still says 300.">${fr('', 'frame', 300, 200, 40, 20, 0, ['content: 300', 'padding: 40 + 40', 'border: 20 + 20', 'outer width 420'], 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: a gap of 30px on the wall is margin. It is outside the box, and the space used is 480.">${fr('', 'gap', 300, 200, 40, 20, 30, ['frame: 420', 'margin: 30 + 30', 'space used 480'], 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: change to border-box and keep width: 300px. Now the frame is 300, and the print must shrink to 180.">${fr('', 'picture', 180, 200, 40, 20, 30, ['border-box, width 300', '300 - 80 - 40', 'content: 180'], 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: say the width of the finished frame instead: width: 420px. The print is 300 wide again, and the frame is 420.">${fr('', 'frame', 300, 200, 40, 20, 30, ['border-box, width 420', '420 - 80 - 40', 'content: 300'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: hang a second print below the first. Each has a margin of 30, and the gap between them is 30, not 60.">${nest(30, 8, 0.25, 300, 200, 40, 20, 30, '')}${nest(30, 95.5, 0.25, 300, 200, 40, 20, 30, '')}${T(380, 80, 'bottom margin 30', 'd-text d-mono')}${T(380, 108, 'top margin 30', 'd-text d-mono')}${T(380, 136, 'gap between them: 30', 'd-warn d-bold')}${T(380, 176, 'they collapse in normal flow', 'd-dim')}</g>`
    }],
    bigPicture: [
      'Everything you see on a page is a box. The browser lays out boxes, and your CSS decides their sizes. Most layout surprises come from one of two things: the box is wider than the number you wrote, or two margins did not add up.',
      { figure: 'layers' },
      'This guide uses one box all the way: the preview of a print with a mount of 40px, a frame of 20px, a gap of 30px and a picture 300 by 200. The shop owner, **Ruta**, wrote `width: 300px` and was surprised. The guides `web/css-basics` and `web/css-layout` show the start. Here every number is taken apart.',
      'All numbers were measured in Chrome with a test page. You can repeat each one.'
    ],
    stepsIntro: ['Begin with the layers, then choose what `width` means, and only then worry about the gaps.'],
    steps: [
      {
        title: 'know the four areas',
        body: [
          'From the inside out: **content**, **padding**, **border**, **margin**. The first three belong to the box. The margin is the distance to other boxes.',
          'Padding is inside the border, so the background colour fills it. A margin is outside and is always transparent. This is one quick test: give the element a background and see where it stops.',
          'Strictly, the background is painted under the border as well, because the default of `background-clip` is `border-box`. With a solid frame you never notice. With a dashed or a half transparent border, the colour of the mount shows through the gaps. `background-clip: padding-box` stops it at the inner edge of the border.',
          'Each of the three outer layers has four sides, and you can set them one by one, such as `padding-left`, or with a shorthand: `padding: 10px 20px` means 10 top and bottom, 20 left and right. With four values the order is top, right, bottom, left, clockwise.',
          { table: { title: 'The framed print', head: ['Layer', 'CSS', 'On the wall', 'Width added'], rows: [['content', 'picture 300', 'the print', '300'], ['padding', '`padding: 40px`', 'the mount', '40 + 40'], ['border', '`border: 20px solid`', 'the wooden frame', '20 + 20'], ['margin', '`margin: 30px`', 'the gap', '30 + 30 outside']], note: 'The border-box is 300 + 80 + 40 = 420 wide; with its margins it uses 480.' } }
        ]
      },
      {
        title: 'say what width measures',
        body: [
          'With the default, `box-sizing: content-box`, `width` and `height` size the **content** only. Padding and border are added outside. So `width: 300px` with the mount and frame gives a box of 300 + 40 + 40 + 20 + 20 = **420**.',
          'With `box-sizing: border-box`, `width` sizes content, padding and border **together**. The box is exactly the number you wrote, and the content gets what is left: 300 - 80 - 40 = **180**. The margin is never included.',
          { figure: 'sizing' },
          { stepper: 'build' },
          'So Ruta has two good choices: keep `content-box` and write `width: 300px` for the print, or use `border-box` and write `width: 420px` for the finished frame. The second says what the shop sells, so it is what she picks.',
          'What if you write no width at all? Then a block fills its parent, and margin, border, padding and content share that space between them. In a parent of 600px, with a margin of 30, a padding of 40 and a border of 20, the box is 540 wide and the content 420. So a block rarely needs `width: 100%`, and adding it with margins or `content-box` can make it too wide.',
          '`min-width` and `max-width` measure the same thing as `width`. With `border-box`, `max-width: 300px` keeps the whole frame at 300. With `content-box`, the same line allows 420 with this mount and frame.',
          'One limit: the content cannot become smaller than zero. A `border-box` of `width: 100px` with 80px padding on each side and a 5px border is **not** 100 wide. Padding and border add up to 170, so the box is 170 wide.'
        ]
      },
      {
        title: 'use border-box for everything',
        body: [
          'With `border-box`, you can give a column `width: 50%` and add padding, and it stays half. With `content-box`, `width: 100%` plus 20px padding on each side and a 5px border becomes 50px wider than its parent: 800 becomes 850, and the page scrolls sideways. So most projects begin with one rule.',
          { callout: { kind: 'staff', paras: ['The usual reset is `*, *::before, *::after { box-sizing: border-box; }`. The `*` matches elements and **not** pseudo-elements. A `::before` with `width: 100px` and 20px padding would stay `content-box` and be 140 wide.'] } },
          'A variation sets `html { box-sizing: border-box }` and then `*, *::before, *::after { box-sizing: inherit }`. Then a widget written for `content-box` can be switched back on its own root and everything inside follows. That only matters if you mix such code.',
          'Some controls are already `border-box` in the browser. In Chrome, `<button>`, `<select>`, checkboxes, `<table>` and search fields are; a text `<input>` and a `<textarea>` are `content-box`. So a text field with `width: 100%` and padding sticks out until you reset it.'
        ]
      },
      {
        title: 'calculate percentages from the width',
        body: [
          'A percentage in `width` is measured from the width of the **containing block**, usually the content box of the parent. That feels natural. The surprise is this: `padding` and `margin` in percent are measured from that **width** too, on all four sides, also at the top and bottom.',
          { figure: 'percent' },
          'Why? If the height of a parent depends on its children, a child that asked for a percentage of that height would ask for a number that is not decided yet. The width is usually known first, so CSS uses it everywhere. (In vertical writing modes the roles turn round: the inline size is used.)',
          'Old code used `padding-top: 25%` to keep a box in a ratio: the top padding is 25% of the parent width. In a wall of 600px that is 150px, whatever the box\'s own width. Today `aspect-ratio: 4 / 1` says the same thing more clearly.',
          'Percentages of **height** are different. `height: 50%` needs a parent with a set height. If the parent\'s height comes from its content, the percentage is treated as `auto`: in a test the child stayed one line tall. This is why a "full height" column often does nothing until the parents above it have a height, or until you use flex or grid.'
        ]
      },
      {
        title: 'predict when margins join',
        body: [
          'In normal flow, **vertical** margins of block boxes that touch become one. Two siblings with 20px and 30px end up 30px apart, not 50. The rule for Ruta\'s two prints, 30 and 30, gives 30.',
          { figure: 'collapse' },
          'It also happens between a parent and its **first child** (and its last child, when the parent\'s height is auto): the child\'s top margin escapes and moves the parent. And an empty block with no height or border has its own top and bottom margin joined.',
          { table: { title: 'Does this collapse?', head: ['Case', 'Collapses?', 'Why'], rows: [['Two paragraphs, one after the other', 'yes', 'adjoining blocks'], ['Parent and first child, nothing between', 'yes', 'the margins touch'], ['Parent has `padding` or `border` at that edge', 'no', 'something separates them'], ['Parent has `display: flow-root` or `overflow: hidden`', 'no', 'it starts a new formatting context'], ['Items in a flex or grid container', 'no', 'their margins never collapse'], ['Floated, `position: absolute` or `inline-block` boxes', 'no', 'not in the normal block flow'], ['Left and right margins', 'never', 'only vertical ones']], note: '`display: flow-root` is made for this and has no side effects. `position: relative` on the parent does not stop it.' } },
          'The result of mixed signs: 30 and -10 give 20. Two negative ones, -30 and -10, give -30, the most negative. A negative margin pulls a box towards its neighbour, or over it. On a block with `width: auto`, negative left and right margins make it **wider**: in a 400px parent, `margin: 0 -20px` gives 440.',
          'The value `auto` is the other useful trick. `margin: 0 auto` on a block with a set width shares the free room on both sides, so the box sits in the middle: a 400px box in a window 1000px wide starts at 300. It does not work for vertical centring of a normal block. Use flex or grid for that.'
        ]
      },
      {
        title: 'see what takes no space',
        body: [
          'An `outline` and a `box-shadow` are drawn around the box but take **no room**. Neighbours do not move and no size changes. This is why `outline` is good for focus rings and for debugging: add `outline: 1px solid red` and nothing jumps.',
          'An **inline** element such as a `<span>` ignores `width`, `height` and vertical margins. Its left and right margin, border and padding push the text. Its top and bottom padding are painted, but they do **not** make the line taller. In a test, a span with 10px padding, a 5px border and 30px margin on a line of 24px was 57 wide, 48 high, and the paragraph stayed 24 high. Use `display: inline-block` when you need the size. Images are different: they take `width` and `height` although they are inline.',
          'A **flex item** has another limit: its `min-width` is `auto`, so it cannot get narrower than its longest word. Two frames share a row of 600px; one has a long web address as a caption. They came out 274 and 326 wide instead of 300 each. `min-width: 0` with `overflow-wrap: anywhere` gave 300 and 300. `web/css-layout` explains flex sizing.',
          'Modern CSS can name sides by direction of writing: `margin-inline` is the left and right in English, `padding-block` the top and bottom, and `inline-size` the width. In a right-to-left language, `margin-inline-start` is the right side. Use these if your site is translated.'
        ]
      },
      {
        title: 'measure it instead of arguing',
        body: [
          'In DevTools, pick an element, stay in the **Styles** tab and open its sidebar: it shows the box as nested rectangles with the numbers of each layer.',
          { figure: 'measure' },
          'In JavaScript there are three main readings. `offsetWidth` is border-box width, a whole number. `clientWidth` is padding plus content, without border and without a scrollbar, and it is 0 for an inline element. `getBoundingClientRect().width` is the box as drawn on screen, with fractions.',
          'Transforms change what you see, not the layout. A 220px box with `transform: scale(1.5)` reports `offsetWidth` 220 and a rect width of 330. A box asked to be `100.4px` wide with 0.3px padding each side is laid out close to 101, and `offsetWidth` says 101.',
          { callout: { kind: 'warn', paras: ['A **scrollbar** may take room. In a Chrome with classic scrollbars, a 300px box that scrolls had a `clientWidth` of 285, so 15px went to the bar. With overlay scrollbars, as on phones and often on macOS, it takes none. `scrollbar-gutter: stable` keeps the space free all the time, so that the content does not jump when a bar appears.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A method for a box that is the wrong size' },
      { ordered: ['Open the box diagram in DevTools and read the four layers.', 'Check `box-sizing`: does `width` include padding and border?', 'For a percentage, find the containing block and use its width.', 'For a gap, ask whether the margins touch and collapse.', 'For an inline or flex element, check the special rules.'] }
    ],
    staffIntro: 'A staff-level answer adds what matters in a large code base: a shared reset, predictable spacing, and measurement that does not slow the page.',
    staffPoints: [
      { title: 'Decide the reset once', body: [
        'Set `border-box` in one base file, and load it first. Mixing two conventions in one code base is where the sharp bugs come from: a component copied from elsewhere changes size in your page.'
      ] },
      { title: 'Give spacing one owner', body: [
        'Collapsing margins make the space between two parts depend on both of them. Many teams avoid this: the **parent** sets the spacing with `gap` in a flex or grid, and components have no outer margin. Then a component behaves the same in any place.',
        { callout: { kind: 'version', paras: ['`gap` works in grid and flex in all current browsers. It does not collapse, so what you write is what you get.'] } }
      ] },
      { title: 'Measure with care in scripts', body: [
        'Reading a size after changing styles makes the browser calculate the layout at once. In a loop this is slow. Read all sizes first, then write. For a size that changes, use a `ResizeObserver` instead of polling.'
      ] },
      { title: 'Test with long content and zoom', body: [
        'Sizes that are right with a short word break with a long one, a translated one, or a larger default font. Test a narrow window, a long web address and 200% zoom before you call the layout done.'
      ] }
    ],
    walks: [
      { label: 'shop.html: two prints on the wall', lang: 'html',
        code: `<!doctype html>
<!-- shop.html: the preview of one framed picture -->
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="frame.css">
<div class="wall">
  <figure class="framed" id="print">
    <img src="boats.jpg" alt="Fishing boats at low tide">
  </figure>
  <figure class="framed" id="second">
    <img src="hill.jpg" alt="A hill farm in snow">
  </figure>
</div>`,
        notes: [
          'The `viewport` line makes a phone use its own width, not a pretend wide one.',
          'Two `<figure>` elements stand one above the other. Each is a block box.'
        ] },
      { label: 'frame.css: picture, mount, frame and gap', lang: 'css',
        code: `/* frame.css: picture, mount, frame and the gap on the wall */
*, *::before, *::after { box-sizing: border-box; }
body    { margin: 0; }
.wall   { width: 600px; }
.framed {
  width: 420px;                 /* the finished frame */
  padding: 40px;                /* the mount */
  border: 20px solid #6b4423;   /* the frame */
  margin: 30px;                 /* the gap on the wall */
}
.framed img { display: block; width: 100%; height: 200px; }`,
        notes: [
          'The first rule is the reset, with the pseudo-elements.',
          '`width: 420px` is the finished frame. 420 - 2 × 40 - 2 × 20 leaves 300 for the print.',
          'The image is `display: block`, so that no small space appears under it as it does under inline content.',
          '`margin: 30px` gives each print a gap, and the two gaps between the prints collapse into one.'
        ] },
      { label: 'measure.js: the numbers from the browser', lang: 'js',
        code: `// measure.js: paste into the console of shop.html
const box = document.querySelector('#print');
const style = getComputedStyle(box);
const second = document.querySelector('#second');

console.log('box-sizing', style.boxSizing);
console.log('offsetWidth', box.offsetWidth);
console.log('offsetHeight', box.offsetHeight);
console.log('clientWidth', box.clientWidth);
console.log('picture width', box.querySelector('img').offsetWidth);
console.log('rect width', box.getBoundingClientRect().width);
console.log('gap between frames',
  second.getBoundingClientRect().top - box.getBoundingClientRect().bottom);`,
        notes: [
          'Run on this page it printed: `box-sizing border-box`, `offsetWidth 420`, `offsetHeight 320`, `clientWidth 380`, `picture width 300`, `rect width 420`, `gap between frames 30`.',
          'offsetHeight 320 is 200 of picture, 80 of mount and 40 of frame.',
          'The gap is 30 and not 60: the margins of the two figures collapsed.'
        ] },
      { label: 'percent.css: padding follows the width', lang: 'css',
        code: `/* percent.css: padding in percent follows the width of the containing block */
*, *::before, *::after { box-sizing: border-box; }
body        { margin: 0; }
.wall       { width: 600px; height: 900px; }
.mount      { width: 300px; padding: 10%; border: 20px solid; }
.ratio      { width: 300px; padding-top: 25%; }`,
        notes: [
          '`padding: 10%` is 60px on all four sides, because the wall is 600 wide. Its height of 900 does not matter.',
          'The content of `.mount` is 300 - 40 - 120 = 140 wide.',
          '`.ratio` gets 150px of top padding, 25% of 600, not of its own 300.'
        ] }
    ],
    demos: [
      {
        title: 'Build the frame',
        intro: 'Set the width, mount, frame and gap, choose the sizing, and read what the browser really measures. The box on the stage is a real element.',
        markup: `<div class="demo-controls"><label>box-sizing <select class="bx-mode"><option value="content-box">content-box</option><option value="border-box">border-box</option></select></label><label>width <input class="bx-w" type="range" min="200" max="480" step="10" value="300"></label><label>mount (padding) <input class="bx-p" type="range" min="0" max="60" step="5" value="40"></label><label>frame (border) <input class="bx-b" type="range" min="0" max="40" step="5" value="20"></label><label>gap (margin) <input class="bx-m" type="range" min="0" max="60" step="5" value="30"></label></div>
          <div class="demo-stage"><div class="bx-wall"><div class="bx-frame"><div class="bx-pic">print</div></div></div></div><p class="demo-readout bx-read" aria-live="polite"></p>`,
        css: '.bx-wall{display:flow-root;width:max-content;outline:1px dashed currentColor}.bx-frame{border-style:solid;border-color:#b45309;background:#78716c}.bx-pic{height:100px;background:#1d4ed8;color:#fff;display:flex;align-items:center;justify-content:center}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.bx-frame'), pic = $('.bx-pic');
          function show() {
            const mode = $('.bx-mode').value, w = $('.bx-w').value, p = +$('.bx-p').value, b = +$('.bx-b').value, m = +$('.bx-m').value;
            box.style.cssText = 'box-sizing:' + mode + ';width:' + w + 'px;padding:' + p + 'px;border-width:' + b + 'px;margin:' + m + 'px';
            const outer = box.offsetWidth, inner = pic.offsetWidth;
            G.put($('.bx-read'), 'width: ' + w + ' (' + mode + '). Frame ' + outer + ' wide, print ' + inner + ' wide, space with gap ' + (outer + 2 * m) + '.');
          }
          ['.bx-mode', '.bx-w', '.bx-p', '.bx-b', '.bx-m'].forEach(s => $(s).addEventListener('input', show));
          show();
        },
        read: 'The readout is measured from the element, not calculated. With the start values it says frame 420 and print 300. Switch to `border-box`: the frame becomes 300 and the print 180. The space with gap is the frame plus the margin on both sides.'
      },
      {
        title: 'Do the margins add up?',
        intro: 'Two prints stand one above the other. Set the bottom margin of the upper one and the top margin of the lower one, pick the container, and read the gap.',
        markup: `<div class="demo-controls"><label>Container <select class="mg-kind"><option value="block">normal block</option><option value="flex">flex column</option><option value="grid">grid</option></select></label><label>upper: margin-bottom <input class="mg-a" type="number" min="-40" max="60" value="30"></label><label>lower: margin-top <input class="mg-b" type="number" min="-40" max="60" value="30"></label></div>
          <div class="demo-stage"><div class="mg-box"><div class="mg-one">print 1</div><div class="mg-two">print 2</div></div></div><p class="demo-readout mg-read" aria-live="polite"></p>`,
        css: '.mg-box{width:220px;padding:40px 0}.mg-box>div{height:44px;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;background:rgba(127,127,127,.18)}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.mg-box'), one = $('.mg-one'), two = $('.mg-two');
          const num = c => { const v = Number($(c).value); return Number.isFinite(v) ? Math.max(-40, Math.min(60, Math.round(v))) : 0; };
          function show() {
            const kind = $('.mg-kind').value, a = num('.mg-a'), b = num('.mg-b');
            box.style.display = kind === 'block' ? 'block' : kind; box.style.flexDirection = 'column';
            one.style.marginBottom = a + 'px'; two.style.marginTop = b + 'px';
            const gap = Math.round(two.getBoundingClientRect().top - one.getBoundingClientRect().bottom);
            let why = 'They add: ' + a + ' + ' + b + '.';
            if (kind === 'block') why = a >= 0 && b >= 0 ? 'They collapse to the larger one.' : a < 0 && b < 0 ? 'They collapse to the more negative one.' : 'They collapse: the positive plus the negative.';
            G.put($('.mg-read'), 'Measured gap: ' + gap + 'px. ' + why);
          }
          ['.mg-kind', '.mg-a', '.mg-b'].forEach(s => $(s).addEventListener('input', show));
          show();
        },
        read: 'With 30 and 30 the block gives a gap of 30, the flex column and grid give 60. In a block, try 30 and -10 (gap 20), then -30 and -10 (gap -30, so the boxes overlap).'
      }
    ],
    mistakes: [
      { wrong: '`width: 300px` means the box is 300 wide.', right: 'Only with `border-box`. With the default `content-box`, padding and border are added.' },
      { wrong: 'The margin is part of the box size.', right: 'Margin is outside the box. `offsetWidth` does not count it.' },
      { wrong: 'I set `border-box` with `*`, so `::before` is covered.', right: '`*` does not match pseudo-elements. Add `*::before` and `*::after`.' },
      { wrong: '`padding-top: 10%` is 10% of the height.', right: 'It is 10% of the width of the containing block, for all four sides.' },
      { wrong: 'Two margins of 30 always make 60.', right: 'In normal flow vertical margins collapse to the larger one. In flex and grid they add.' },
      { wrong: 'My `<span>` needs `width` and `height`.', right: 'Inline elements ignore them. Use `display: inline-block` or a block element.' },
      { wrong: 'An outline moves the neighbours like a border does.', right: 'Outline and box-shadow take no space.' },
      { wrong: '`height: 50%` is always half of the parent.', right: 'Only when the parent has a set height. With an automatic height the percentage is treated as `auto`.' }
    ],
    say: [
      'Every element is a box with content, padding, border and margin. The margin is outside the box. By default width sizes only the content, so padding and border are added. With border-box, width includes them and the content shrinks.',
      'For a width of 200 with padding 20 and border 5, content-box gives 250 and border-box gives 200 with 150 of content. I set border-box on everything with *, *::before and *::after, because percentages plus padding then stay inside the parent.',
      'Padding in percent is measured from the width of the containing block, even top and bottom. Vertical margins of blocks in normal flow collapse, also between a parent and its first child, and not in flex or grid or when padding or border separates them.',
      'When a size is wrong I open the box diagram in DevTools and measure, and I remember that offsetWidth includes border and clientWidth does not.'
    ],
    follow: [
      ['An element has `width: 200px; padding: 20px; border: 5px`. How wide is it in each case?', 'With content-box, 200 + 40 + 10 = 250. With border-box, 200, and the content is 200 - 40 - 10 = 150.'],
      ['Why does my child\'s top margin move the parent?', 'The child\'s margin touches the parent\'s top edge and they collapse, so the margin appears outside the parent. Add padding to the parent, or `display: flow-root`.'],
      ['How do you make a square that follows the width?', 'With `aspect-ratio: 1`. The older way was `padding-top: 100%` on an empty block, which works because percentage padding uses the width.'],
      ['Should you use margins between components?', 'Many teams let the parent set spacing with `gap`. Then a component has no outer margin and does not depend on what is next to it.'],
      ['Why is `offsetWidth` different from what you see on screen?', 'A transform scales or rotates the drawing but not the layout. `getBoundingClientRect` includes it and `offsetWidth` does not.'],
      ['Does `box-sizing` change what `max-width` means?', 'Yes. `min-width`, `max-width`, `min-height` and `max-height` measure the same box as `width` and `height`. With `border-box` they include padding and border.']
    ],
    quiz: [
      ['Content-box, width 300, padding 40, border 20. How wide is the box?', '420.'],
      ['The same with border-box. How wide is the content?', '300 - 80 - 40 = 180.'],
      ['A parent is 600 wide. What is `padding-top: 10%` of a child?', '60px, because it uses the width of the containing block.'],
      ['Block siblings have margins 20 and 30. What is the gap?', '30.'],
      ['The same two in a flex column?', '50.'],
      ['What does `*` leave out in the box-sizing reset?', 'Pseudo-elements such as `::before` and `::after`.'],
      ['Which includes the border, `clientWidth` or `offsetWidth`?', '`offsetWidth`. `clientWidth` stops at the padding.']
    ],
    takeaways: [
      'From the inside out: content, padding, border, margin.',
      '`content-box` adds padding and border to `width`; `border-box` includes them.',
      'Reset with `*, *::before, *::after { box-sizing: border-box; }`.',
      'Percent padding and margin follow the width of the containing block.',
      'Vertical margins collapse in normal flow; in flex and grid they add.',
      'Outline and box-shadow take no space.',
      'Inline elements ignore width, height and vertical margin.',
      'Measure with DevTools, `offsetWidth`, `clientWidth` and `getBoundingClientRect`.'
    ],
    related: ['css-basics', 'css-layout', 'flex-sizing-intrinsic-subgrid', 'specificity', 'reflow-repaint-composite'],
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
      good: [
        'content-box adds padding and border to width; border-box includes them. Reset with *, *::before, *::after.',
        'Percent padding uses the containing block width; vertical margins collapse in normal flow, not in flex or grid.'
      ],
      code: { lang: 'css', tags: ['css', 'box-model'], src: "*, *::before, *::after { box-sizing: border-box; }\n.framed { width: 420px; padding: 40px; border: 20px solid; margin: 30px; }" }
    }
  });
})();
