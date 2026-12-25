(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the card in its slot, drawn to scale (0.6). Boxes are [x, y, width, height] as measured in Chrome.
  const at = ([x, y, w, h], c, s) => { const H = Math.max(24, h * 0.6); return B(20 + x * 0.6, 48 + y * 0.6 - (H - h * 0.6) / 2, w * 0.6, H, c, [s, 'd-small']); };
  const fr = (w, h, img, text, buy, cols, size, k) => `<rect class="f-none d-dash" x="14" y="42" width="${w * 0.6 + 12}" height="${h * 0.6 + 12}" rx="6"/>${T(20, 26, 'slot: ' + w + ' px', 'd-bold')}
    ${at(img, 'f-yellow', 'photo')}${at(text, 'f-blue', 'name, text')}${at(buy, 'f-green', w > 703 ? '€120' : '€120, button')}${T(640, 90, cols + (cols > 1 ? ' columns' : ' column'), k + ' d-bold d-mid')}${T(640, 114, 'name: ' + size + ' px', 'd-dim d-small d-mid')}`;

  registerGuide('container-queries-product-card', {
    schema: 2,
    id: 'container-queries-product-card', track: 'css', order: 9, level: 'Medium',
    title: 'Container queries for a reusable product card',
    concepts: ['css', 'container queries', 'responsive components', 'design systems'],
    verified: '2026-12-25',
    goal: 'Anselm makes lamps and sells them on a page. The same card stands in a wide grid, in a narrow side column and in the cart, and in the side column it falls apart. By the end of this guide you will be able to let a card ask for the width of its own place, say what the browser demands in return, find out why a query is silent, and test the card at every width that matters.',
    question: ['Container queries for a reusable product card'],
    ask: [
      'Why are **media queries** a poor fit for a card that stands in several places?',
      'How do you make an element a **query container**, and why does it need a **wrapper**?',
      'What are **container query units** such as `cqi`?',
      'What can **go wrong** when you introduce container queries?'
    ],
    plain: 'One lamp card, three places on the same page. How does the card find out how much room it really has, so that it looks right in each of them?',
    expects: [
      'That you say why the **window** is the wrong thing to ask.',
      'That you know the **price**: the container can no longer take its width from its content.',
      'That you can say **which ancestor** answers, and what happens if none does.',
      'That you keep **`rem`** in fluid text, because of zoom.',
      'That you first check whether the **grid** can do it without any query.'
    ],
    words: [
      ['Viewport', 'The visible area of the page. A media query measures it.'],
      ['Slot', 'In this guide: the element that holds one card. The layout of the page decides its width.'],
      ['Query container', 'An ancestor that answers a `@container` rule.'],
      ['Container query', 'Rules that apply only if the container fulfils a condition.'],
      ['container-type', 'Says which questions an element answers: `inline-size`, `size`, `scroll-state`, or `normal` for none about size.'],
      ['Inline size', 'The size along the line of text. In English this is the width.'],
      ['Containment', 'A promise that something inside an element does not influence the outside.'],
      ['Shrink-to-fit', 'An element becomes as wide as its content needs, like a button.'],
      ['Content box', 'The inner area of an element, without padding and border.'],
      ['cqi', 'One per cent of the inline size of the container.'],
      ['Range syntax', 'A condition with `>=` or `<`, such as `(width >= 26rem)`.'],
      ['Style query', 'Asks for the value of a custom property and not for a size.'],
      ['Fluid text', 'Text whose size follows the room, usually within limits set by `clamp`.'],
      ['Subgrid', 'A grid that takes over the rows or columns of the grid around it.']
    ],
    prereqs: [['mobile-first-media-queries', 'media queries, `clamp` and why `rem` matters for zoom'], ['flexbox-grid-centering', '`auto-fill`, `minmax` and how items get their width'], ['box-model', 'content box and padding']],
    analogy: {
      title: 'a lamp for this room',
      paras: [
        'A customer asks Anselm for a lamp and says: "I live in a big house." Anselm sends a floor lamp two metres high. It is meant for a small reading corner under the stairs, and it does not even stand upright there. The size of the **house** was a true answer to the wrong question.',
        'Next time Anselm asks how wide the **corner** is. For this the corner needs fixed walls. If the walls moved whenever a lamp was put in, nobody could measure anything. A container query is the same agreement: the card may ask for the width of its place, and in return the place must not take its width from the card.'
      ]
    },
    figures: [
      {
        id: 'shop', viewBox: '0 0 720 262', title: 'One window, three places',
        desc: 'The page in a window of 1200 pixels, drawn to scale. The grid has two cards of 428 pixels each, with the photo on the left. The side column is 240 pixels wide, and its card has the photo on top. The cart is 880 pixels wide, and its card has three columns: photo, text and price.',
        caption: 'The window is 1200 px wide for all of them. The places are **428, 240 and 880** px wide.',
        svg: `${T(26, 24, 'grid', 'd-bold')}${T(556, 24, 'side column', 'd-bold')}
          ${[26, 288].map(x => `<rect class="f-none d-dash" x="${x}" y="34" width="248" height="70" rx="5"/>${B(x, 34, 93, 70, 'f-yellow', ['photo', 'd-small'])}${B(x + 100, 34, 148, 38, 'f-blue', ['name, text', 'd-small'])}${B(x + 100, 80, 148, 24, 'f-green', ['€120', 'd-small'])}`).join('')}${T(150, 124, '428 px', 'd-mono d-mid')}${T(412, 124, '428 px', 'd-mono d-mid')}
          <rect class="f-none d-dash" x="556" y="34" width="139" height="186" rx="5"/>${B(556, 34, 139, 104, 'f-yellow', ['photo', 'd-small'])}${B(556, 146, 139, 42, 'f-blue', ['name, text', 'd-small'])}${B(556, 196, 139, 24, 'f-green', ['€120', 'd-small'])}${T(626, 242, '240 px', 'd-mono d-mid')}
          ${T(26, 148, 'cart', 'd-bold')}<rect class="f-none d-dash" x="26" y="158" width="510" height="84" rx="5"/>${B(26, 158, 130, 84, 'f-yellow', ['photo', 'd-small'])}${B(164, 180, 286, 40, 'f-blue', ['name, text', 'd-small'])}${B(458, 188, 78, 24, 'f-green', ['€120', 'd-small'])}${T(281, 258, '880 px', 'd-mono d-mid')}`
      },
      {
        id: 'windows', viewBox: '0 0 720 290', title: 'A wider window, a narrower card',
        desc: 'Six pairs of bars, drawn to scale. Window 390, card in the grid 342. Window 640, card 592. Window 700, card 314. Window 960, card 308. Window 1200, card 428. Window 1600, card 302. A line marks 416 pixels, from where the card can put its photo on the left. Only the cards at 640 and 1200 reach it.',
        caption: 'From 640 to 700 px the window grows, and the card **shrinks from 592 to 314 px**, because a second column fits in.',
        svg: `${[[390, 342], [640, 592], [700, 314], [960, 308], [1200, 428], [1600, 302]].map(([w, c], i) => { const y = 30 + i * 40; return `${T(76, y + 18, String(w), 'd-mono d-end')}<rect class="f-grey" x="90" y="${y}" width="${w * 0.36}" height="10" rx="3"/><rect class="${c >= 416 ? 'f-green' : 'f-yellow'}" x="90" y="${y + 12}" width="${c * 0.36}" height="16" rx="3"/>${T(100 + Math.max(c * 0.36, c < 416 ? 160 : 0), y + 26, 'card ' + c, 'd-small d-text')}`; }).join('')}${L('M239.8 22 V268', ' d-dash')}${T(240, 284, '416 px: the photo fits on the left', 'd-good d-mid')}${T(90, 16, 'window (grey) and card in the grid, in px', S)}`
      },
      {
        id: 'loop', viewBox: '0 0 720 232', title: 'Why the slot must not listen to the card',
        desc: 'Above, without containment: the slot is wide, so the rule applies. The card becomes flat and needs less width. The slot shrinks with it, so the rule no longer applies, and the card needs more width again. This would never end. Below, with containment: the page gives the slot its width, the slot answers the card, and there is no way back from the card to the slot.',
        caption: 'Containment removes one arrow: the one **from the card back to the slot**.',
        svg: `${T(12, 24, 'without: a circle', 'd-bad d-bold')}${B(12, 40, 150, 48, 'f-grey', 'slot is wide')}${A('M162 64 H192')}${B(200, 40, 150, 48, 'f-grey', 'rule applies')}${A('M350 64 H380')}${B(388, 40, 150, 48, 'f-grey', 'card gets smaller')}${A('M538 64 H568')}${B(576, 40, 132, 48, 'f-grey', 'slot shrinks')}${A('M642 88 V112 H87 V96', '-bad')}${T(364, 106, 'rule no longer applies, card grows, slot grows ...', 'd-bad d-small d-mid')}
          ${T(12, 152, 'with containment', 'd-good d-bold')}${B(12, 168, 200, 48, 'f-blue', 'page gives the width')}${A('M212 192 H252', '-good')}${B(260, 168, 180, 48, 'f-green', 'slot answers')}${A('M440 192 H480', '-good')}${B(488, 168, 220, 48, 'f-yellow', 'card chooses its layout')}`
      },
      {
        id: 'who', viewBox: '0 0 720 250', title: 'Who answers?',
        desc: 'On the left two containers, one inside the other: page with 1152 pixels, and in it card with 428 pixels. Both have the type inline-size. On the right four questions from an element inside the card. The width without a name is answered by card with 428, so more than 700 is false. The width with the name page is answered by page with 1152, so it is true. The name cart exists nowhere, and height is answered by nobody. Those two rules do not apply.',
        caption: 'Without a name, the **nearest** container that can answer is asked. If nobody can, the rule does not apply.',
        svg: `${B(12, 24, 240, 200, 'f-blue')}${T(28, 50, 'page', 'd-mono d-bold')}${T(236, 50, '1152 px', 'd-dim d-small d-end')}${B(36, 70, 192, 130, 'f-green')}${T(52, 96, 'card', 'd-mono d-bold')}${T(214, 96, '428 px', 'd-dim d-small d-end')}${B(68, 120, 128, 50, 'f-yellow', 'who asks')}
          ${[['(width &gt; 700px)', 'card: 428, no', 'd-bad'], ['page (width &gt; 700px)', 'page: 1152, yes', 'd-good'], ['cart (width &gt; 1px)', 'nobody', 'd-warn'], ['(height &gt; 1px)', 'nobody', 'd-warn']].map(([q, a, k], i) => `${B(280, 24 + i * 52, 230, 40, 'f-grey', [q, M])}${A(`M510 ${44 + i * 52} H540`)}${T(552, 49 + i * 52, a, k)}`).join('')}`
      },
      {
        id: 'files', viewBox: '0 0 720 262', title: 'Which file does the browser load?',
        desc: 'Three slots with 240, 428 and 880 pixels, on a screen with the ratio 1 and a window of 1200 pixels. With sizes 100vw, the browser loads the file with 1920 pixels three times. With sizes auto and lazy loading it loads the files with 240, 480 and 960 pixels. The bars are drawn to scale.',
        caption: 'With `sizes="auto"` the browser waits for the layout, and then takes the file that fits **this** slot.',
        svg: `${[[240, 240], [428, 480], [880, 960]].map(([s, f], i) => { const y = 30 + i * 78; return `${T(94, y + 26, 'slot ' + s, 'd-bold d-end')}<rect class="f-red" x="110" y="${y}" width="${1920 * 0.26}" height="24" rx="4"/>${T(120, y + 17, '100vw: file with 1920', 'd-small d-text')}<rect class="f-green" x="110" y="${y + 30}" width="${f * 0.26}" height="24" rx="4"/>${T(120 + f * 0.26, y + 47, 'auto: file with ' + f, 'd-small d-text')}`; }).join('')}${T(110, 18, 'width of the loaded file, in px', S)}`
      }
    ],
    steppers: [{
      id: 'widen', viewBox: '0 0 720 316', title: 'The slot gets wider, the card answers',
      desc: 'Seven frames, drawn to scale. In a slot of 240 pixels the photo is on top. At 415 it is still on top and very large. At 416 the photo goes to the left, and the card is much flatter. 428 is the width in the grid. At 703 there are still two columns, at 704 the price gets a column of its own. 880 is the cart.',
      svg: `<g class="step-frame" data-caption="Step 1: the side column. The slot is 240 pixels wide, and no rule applies. This is the basic layout: photo, text, price, one below the other.">${fr(240, 311, [0, 0, 240, 180], [0, 192, 240, 83], [0, 287, 240, 24], 1, '18', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 2: at 415 pixels it is still the same layout. The photo has grown to 415 by 311 and is far too large. So a change is due here.">${fr(415, 422, [0, 0, 415, 311], [0, 323, 415, 62], [0, 398, 415, 24], 1, '20.2', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: 416 pixels are 26rem. The first rule applies, and the photo goes to the left. The card was 422 pixels high and is now 122.">${fr(416, 122, [0, 0, 160, 120], [172, 0, 244, 86], [172, 98, 244, 24], 2, '20.2', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: 428 pixels, the card in the grid. The rule belongs to the card and knows nothing about the window, which is 1200 pixels wide here.">${fr(428, 120, [0, 0, 160, 120], [172, 0, 256, 73], [172, 90, 256, 30], 2, '20.4', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: 703 pixels. Still two columns, and a lot of empty room to the right of the price.">${fr(703, 120, [0, 0, 160, 120], [172, 0, 531, 76], [172, 90, 531, 30], 2, '24.2', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: 704 pixels are 44rem. The second rule applies: a larger photo, and the price with its button in a column of its own.">${fr(704, 168, [0, 0, 224, 168], [236, 50, 332, 68], [580, 72, 124, 24], 3, '24.3', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: 880 pixels, the cart. Nobody has written a rule for the cart. It is only a wide slot.">${fr(880, 168, [0, 0, 224, 168], [236, 48, 508, 72], [756, 72, 124, 24], 3, '26.7', 'd-good')}</g>`
    }],
    bigPicture: [
      'The page has a grid with all lamps, a side column "last seen" and a cart. The card is the same everywhere. In a window of 1200 px it has three very different places.',
      { figure: 'shop' },
      'The first version used `@media (width >= 48rem)`: a wide window, so the photo goes to the left. In the side column, 73 px were left for the text. The name broke into three lines, and the card stuck out by 5 px. The window was wide. The place was not.'
    ],
    stepsIntro: ['All numbers were measured in Chrome 159, with the usual text size of 16 px. So `26rem` is 416 px and `44rem` is 704 px.'],
    steps: [
      {
        title: 'ask for the place and not for the window',
        body: [
          'Better numbers in the media query cannot help, because the width of the card does not even grow together with the window.',
          { figure: 'windows' },
          'The usual way out, classes such as `card--sidebar` and `card--cart`, only moves the problem: now every place has to know the inside of the card.',
          'But first ask whether you need **any** query. The number of columns in the grid follows from `repeat(auto-fill, minmax(min(100%, 18rem), 1fr))`, without a condition. A query is right when the card should change its **arrangement** at a certain width.'
        ]
      },
      {
        title: 'make a slot, and let the card ask it',
        body: [
          '`container: card / inline-size` gives an element a name and says: I answer questions about my width. Inside it you write `@container card (width >= 26rem) { … }`, with the same range syntax as in media queries.',
          { stepper: 'widen' },
          'An element never answers **itself**. If `.card` were the container, a rule for `.card` would skip it and ask the next container further out, or nobody. That is why there is a slot around the card. Often it exists already: the `li` in a list, the cell of a grid. A small exception: `.card::before` may ask `.card`.',
          'Two details decide about a few pixels. The **content box** is measured: a slot of 428 px with 16 px padding on each side offers only 396, and the rule for 416 stays silent. And `rem` follows the text size of the `html` element. In a media query it does not: there only the setting of the reader counts.'
        ]
      },
      {
        title: 'pay the price: the slot no longer listens',
        body: [
          { figure: 'loop' },
          'With `inline-size`, the browser calculates the width of the slot as if it were **empty**. In a normal block or in a grid column with `1fr` you do not notice, because the width comes from outside. But where the content decides, the slot collapses.',
          'It happened in the cart. The slot was a flex item beside the total. Its width was **0**, the card hung out by 70 px, and the total was printed across the photo.',
          { table: { title: 'Where does the slot get its width?', head: ['The slot is', 'Width', 'Repair'], rows: [['a block, or a cell of `1fr`', 'fills the place', 'none needed'], ['a flex item', '0', '`flex: 1` or a `width`'], ['`float`, `inline-block`, `position: absolute`', '0', 'a `width`'], ['in a grid column of `max-content`, or with `justify-self: start`', '0', 'another column, or `stretch`'], ['`width: max-content`', '0', 'a real width']], note: 'If the content really has to decide, the slot cannot be a container. `contain-intrinsic-inline-size: 20rem` gives it at least a substitute: it was then 320 px wide.' } },
          '`container-type: size` also answers questions about the height. In return the height is calculated as if the slot were empty as well. A slot without a fixed height was 0 px high. So take `inline-size`, unless the height is set from outside.',
          { callout: { kind: 'warn', paras: ['Two smaller side effects: the margins of the card no longer reach through the slot (a box with one line and margins of 20 px grew from 24 to 64 px), and `subgrid` stops at a container. If the prices of neighbouring cards line up through `subgrid`, a slot with `container-type` breaks that. In return, a container is no longer a stacking context in Chrome 159: see `z-index-stacking-contexts`.'] } }
        ]
      },
      {
        title: 'know who answers, and what silence means',
        body: [
          { figure: 'who' },
          'Without a name, the nearest ancestor that can answer **this kind** of question is asked. An `inline-size` container is skipped if you ask for the height. With a name, only containers with that name count. In a component, always use a name. Otherwise your card asks the wrong one as soon as somebody puts another container in between.',
          'If nobody can answer, the result is not "false" but **unknown**. The difference shows with `not`: `@container not (width > 9999px)` does not apply either if there is no container. You get no error message. So a rule that never applies often has one of three reasons: no container above it, a wrong name, or a query to itself.',
          'A fourth one is common: `@container (width >= var(--wide))`. A custom property in the size condition was not accepted, and the rule stayed silent. `calc(20rem + 5px)` works. Write the numbers out, or let your build step fill them in.'
        ]
      },
      {
        title: 'let the text grow, but not only with cqi',
        body: [
          '`1cqi` is one per cent of the width of the container. The name of the lamp has `clamp(1.125rem, 0.9rem + 1.4cqi, 1.75rem)`. That gives 18 px in the side column, 20.4 in the grid and 26.7 in the cart.',
          'Why the `rem` in the middle? If somebody zooms to 200%, the window has only half as many CSS pixels, and `cqi` shrinks with it. With `3cqi` alone, the name in the cart grew by a factor of only 1.25. With the `clamp` it was 1.66. `mobile-first-media-queries` explains the rule behind this.',
          'If there is no container, `cqi` counts from the **window**: `10cqi` was 100 px in a window of 1000 px. So text that is suddenly gigantic is a sign of a missing slot. The same happens on the container itself. Its own `padding: 10cqi` is measured from the next container outside.'
        ]
      },
      {
        title: 'help the pictures, because sizes looks at the window',
        body: [
          'The browser chooses a picture early, before it knows the layout. The attribute `sizes` tells it the width in advance, but in terms of the **window**. It knows nothing about containers: `sizes="50cqi"` was counted as half of the window.',
          { figure: 'files' },
          '`sizes="auto"` solves this. It works only together with `loading="lazy"`, because then the browser has the layout before it loads. Without `lazy` it took the file for the fallback.',
          { callout: { kind: 'version', paras: ['`sizes="auto"`: Chrome and Edge 126, Firefox 150, not yet in Safari 27.3 (December 2026). So write a normal value after it: `auto, (width >= 60rem) 55rem, 100vw`. Older browsers skip the word `auto` and use the rest. Give the width of the **widest** slot there: a file that is too large costs time, and one that is too small looks blurred.'] } },
          'The first large picture of the page should not be `lazy`. It needs an honest `sizes` by hand. `<picture>` does not help either, because its `media` also asks the window.'
        ]
      },
      {
        title: 'use the other questions, and keep the media queries',
        body: [
          { table: { title: 'What you can ask a container', head: ['Question', 'Needs', 'Support on 25 December 2026'], rows: [['`(width >= 26rem)`', '`container-type: inline-size`', 'everywhere since February 2023'], ['only the name: `@container card`', 'a name', 'everywhere since 7 May 2026'], ['`style(--tone: sale)`', 'nothing', 'everywhere since 19 May 2026, only custom properties'], ['`style(--stock < 5)`', 'nothing', 'Chrome and Edge 142'], ['`scroll-state(stuck: top)`', '`container-type: scroll-state`', 'Chrome and Edge 144']], note: 'Dates from webstatus.dev. All five were tried out in Chrome 159. For the comparison with `<`, the data of MDN also name Firefox 151; it was not tested here.' } },
          'A **style query** is good for a decision that somebody else makes. The shop sets `--tone: sale` on a shelf, and all cards in it change their colours, without a class on each one. `scroll-state` knows, for example, whether a sticky header is stuck. Use it only for decoration: Firefox and Safari ignore it.',
          'Media queries keep their work. The **page** still decides with `@media` when the side column appears. And some questions are about the reader and not about room: `prefers-reduced-motion`, `prefers-color-scheme`, `pointer: coarse`, `print`. You may nest them inside `@container`. When printing, the containers are measured again on the paper. A slot from a window of 1200 px was "narrow" on a page six inches wide.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'If the rule stays silent' },
      { ordered: ['Is there a container above the element, and not only the element itself?', 'Is the name right, and does this container answer this kind of question?', 'Is the content box really as wide as you think?', 'Is there a `var()` in the condition?', 'Is the slot 0 px wide?'] }
    ],
    staffIntro: 'A staff-level answer adds who owns the slot, what the whole thing costs, what happens in old browsers, and how you prove that the card really does not care about the window.',
    staffPoints: [
      { title: 'The layout owns the slot, the card owns the numbers', body: [
        'If each card brings its own container, somebody will put it in a flex row, and it collapses. If the layout provides the slot, it can also guarantee the width. So I would have one small building block for this: a list or grid whose cells are containers with the name `card`.',
        { callout: { kind: 'staff', paras: ['The numbers belong to the component, because only it knows when its text gets too narrow. I would document them, as you do with props: "one column below 26rem, three from 44rem". `flex-grid-overflow-debugging` shows how to find the element that is too wide if it still sticks out.'] } }
      ] },
      { title: 'What it costs', body: [
        'Measured with 2,000 cards, each time the median of nine runs. The first layout took 28 ms with and without queries. When the width changed so that all cards switched, media queries took about 21 ms and container queries 22. The old way with a `ResizeObserver` and a class took 42 ms, because the page is laid out twice.',
        'One difference was visible. If the width changed by only 10 px and no card switched, it took 14 ms with a media query and 20 with ours. This came from the `cqi` in the text size: without it, it was 13. For 40 lamps that does not matter. In a table with thousands of cells I would leave it out.'
      ] },
      { title: 'Old browsers and the developer tools', body: [
        'Size queries have been in all big browsers since February 2023. An older one ignores the whole `@container` block and shows the basic layout, and that is a complete card. So write the **narrow** version as the basis. If you need more, put a media query into `@supports not (container-type: inline-size)`.',
        'In the Elements panel, Chrome marks each container with a badge, and a click on it draws its outline. The Styles tab names the container above the rule and links to it. So you see **who** has answered.'
      ] },
      { title: 'Test the slot and not the window', body: [
        'The test below sets the width of the **slot**, and it takes the numbers just before and at each change: 415 and 416, 703 and 704. Three more tests change the window and expect **no** effect.',
        'It needs a real browser, because jsdom calculates no layout. Two more checks by hand: 200% zoom, and a long name such as "Extendable architect lamp".'
      ] }
    ],
    walks: [
      { label: 'page.css and card.css: the first version', lang: 'css', code: `/* page.css: the page decides where the slots are, with one media query */
body  { margin: 0; padding: 24px; }
.main { display: grid; gap: 32px; }
@media (width >= 60rem) { .main { grid-template-columns: 1fr 240px; } }

.shelf { display: grid; gap: 24px; margin: 0; padding: 0; list-style: none;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr)); }

/* card.css: before. The card asks how wide the window is */
.card { display: grid; gap: 12px; }
.card img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }

@media (width >= 48rem) {
  .card { grid-template-columns: 10rem 1fr; }
  .card img { grid-row: span 2; }
}`,
        notes: [
          'The upper part stays. The page asks the window whether there is room for a side column, and the grid finds the number of columns by itself.',
          'The mistake is in the lower part. From 48rem on, **all** cards get two columns, also the one in 240 px.',
          'At 1200 px the text there had 73 px. In a window of 640 px it was the other way round: the slot had 592 px, and the photo still filled it completely.'
        ] },
      { label: 'card.css: the card asks its slot', lang: 'css', code: `/* card.css: after. The card asks how wide its slot is */
.slot { container: card / inline-size; }

.card { display: grid; gap: 12px; }
.card img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
.card h3 { margin: 0; font-size: clamp(1.125rem, 0.9rem + 1.4cqi, 1.75rem); }

@container card (width >= 26rem) {
  .card { grid-template-columns: 10rem 1fr; }
  .card img { grid-row: span 2; }
}

@container card (width >= 44rem) {
  .card { grid-template-columns: 14rem 1fr auto; align-items: center; }
  .card img { grid-row: auto; }
}`,
        notes: [
          '`.slot` is the container, `.card` is what changes. The rule for `.slot` contains nothing about looks.',
          'The basis is the narrowest layout. The two blocks add to it, from narrow to wide. `@container` adds no specificity, so the order in the file counts, as with media queries.',
          'At 44rem the first block still applies. So the second one has to take back `grid-row`.',
          'No word about the cart, the grid or the side column. A fourth place would need no change here.'
        ] },
      { label: 'slot.html: one lamp, with a picture that fits', lang: 'html', code: `<!-- slot.html: one lamp. The list item is the slot, the article is the card -->
<li class="slot">
  <article class="card">
    <img src="brass-960.jpg" alt="Brass reading lamp with a linen shade"
         srcset="brass-240.jpg 240w, brass-480.jpg 480w, brass-960.jpg 960w, brass-1920.jpg 1920w"
         sizes="auto, (width >= 60rem) 55rem, 100vw"
         loading="lazy" width="960" height="720">
    <div class="text">
      <h3>Reading lamp, brass</h3>
      <p>Turned by hand, with a linen shade.</p>
    </div>
    <div class="buy"><strong>€120</strong> <button>Add to cart</button></div>
  </article>
</li>`,
        notes: [
          'The `li` is the slot. No additional element was needed.',
          '`sizes` begins with `auto`. After it stands the fallback: from 60rem on, the widest slot is the cart, and below that the whole window.',
          '`width` and `height` reserve the right room before the picture is there.',
          'With a ratio of 2, as on most phones, the three slots of 240, 428 and 880 px loaded the files with 480, 960 and 1920 px.'
        ] },
      { label: 'card.spec.js: every width, and no influence from the window', lang: 'js', code: `// card.spec.js: the same card in slots of different widths, in a real browser
import { test, expect } from '@playwright/test';

async function cardIn(page, slotWidth) {
  await page.goto('/');
  return page.locator('.slot .card').first().evaluate((card, width) => {
    card.parentElement.style.width = width + 'px';
    return {
      columns: getComputedStyle(card).gridTemplateColumns.split(' ').length,
      sticksOut: card.scrollWidth > card.clientWidth
    };
  }, slotWidth);
}

for (const [width, columns] of [[240, 1], [415, 1], [416, 2], [703, 2], [704, 3], [880, 3]]) {
  test(\`slot of \${width}px: \${columns} column(s)\`, async ({ page }) => {
    expect(await cardIn(page, width)).toEqual({ columns, sticksOut: false });
  });
}

for (const width of [390, 700, 1600]) {
  test(\`the window (\${width}px) does not matter\`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    expect(await cardIn(page, 240)).toEqual({ columns: 1, sticksOut: false });
  });
}`,
        notes: [
          'The test sets the width directly on the slot and reads the number of columns that the browser has calculated.',
          '`sticksOut` finds the 5 px by which the first version was too wide.',
          'All nine tests passed with the new `card.css` (Playwright 1.66, Chrome 159). With the first version, five failed.',
          '`getComputedStyle` calculates the layout at once, including the container queries. So the test needs no waiting.'
        ] }
    ],
    demos: [
      {
        title: 'Pull the slot wider',
        intro: 'This is a real card with real rules, the same numbers as in the text. Change the width of its slot. Then let it ask the window instead.',
        markup: `<div class="demo-controls"><label>Width of the slot: <span class="cs-val"></span><input type="range" class="cs-w" min="200" max="900" step="1" value="240"></label><button type="button" data-w="240">240</button><button type="button" data-w="415">415</button><button type="button" data-w="416">416</button><button type="button" data-w="704">704</button><button type="button" data-w="880">880</button><label class="cs-row"><input type="checkbox" class="cs-media"> The card asks the window (48rem) instead</label></div>
          <div class="demo-stage"><div class="cs-slot"><div class="cs-card"><div class="cs-img" aria-hidden="true"></div><div class="cs-text"><strong>Reading lamp, brass</strong><span>Turned by hand, with a linen shade.</span></div><div class="cs-buy">€120 <span class="cs-btn">Add to cart</span></div></div></div></div><p class="demo-readout cs-read" aria-live="polite"></p>`,
        css: `.demo-controls .cs-row{flex-direction:row;align-items:center}.cs-slot{container:cs-card / inline-size;outline:2px dashed #8a93a8;outline-offset:3px;margin:4px}.cs-card{display:grid;gap:12px}.cs-img{width:100%;aspect-ratio:4/3;border-radius:4px;background:linear-gradient(#e8c27a,#b97f2b)}.cs-text strong{display:block;font-size:clamp(1.125rem,.9rem + 1.4cqi,1.75rem);line-height:1.3}.cs-btn{display:inline-block;border:1px solid currentColor;border-radius:4px;padding:0 6px}
@container cs-card (width >= 26rem){.cs-card:not(.is-media){grid-template-columns:10rem 1fr}.cs-card:not(.is-media) .cs-img{grid-row:span 2}}
@container cs-card (width >= 44rem){.cs-card:not(.is-media){grid-template-columns:14rem 1fr auto;align-items:center}.cs-card:not(.is-media) .cs-img{grid-row:auto}}
@media (width >= 48rem){.cs-card.is-media{grid-template-columns:10rem 1fr}.cs-card.is-media .cs-img{grid-row:span 2}}`,
        js(root, G) {
          const $ = s => root.querySelector(s), card = $('.cs-card');
          function show() {
            const w = +$('.cs-w').value, media = $('.cs-media').checked;
            $('.cs-slot').style.width = w + 'px'; card.classList.toggle('is-media', media); G.put($('.cs-val'), w + ' px');
            const cols = getComputedStyle(card).gridTemplateColumns.split(' ').length, text = Math.round($('.cs-text').getBoundingClientRect().width);
            G.put($('.cs-read'), 'The card has ' + cols + (cols > 1 ? ' columns' : ' column') + ', and the text gets ' + text + ' px. ' + (media ? 'It has asked the window, which is ' + innerWidth + ' px wide.' : 'It has asked the slot, which is ' + w + ' px wide.') + (text < 120 ? ' That is too narrow.' : ''));
          }
          $('.cs-w').addEventListener('input', show); $('.cs-media').addEventListener('change', show); addEventListener('resize', show);
          root.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { $('.cs-w').value = b.dataset.w; show(); }));
          show();
        },
        read: 'Compare 415 with 416: one pixel, and the card changes. With the box checked and a wide browser window, 240 squeezes the text into a strip, and pulling the slot wider changes nothing about the number of columns.'
      },
      {
        title: 'Where does the slot get its width?',
        intro: 'Put the slot into different places, and switch the container on and off. The dashed line is the slot, and the grey box is its place.',
        markup: `<div class="demo-controls"><label>The slot is <select class="cc-kind"><option value="block">a normal block</option><option value="cell">a grid cell of 1fr</option><option value="flex">a flex item</option><option value="flex1">a flex item with flex: 1</option><option value="float">a float</option><option value="inline">an inline-block</option><option value="abs">position: absolute</option></select></label><label class="cc-row"><input type="checkbox" class="cc-on" checked> container-type: inline-size</label><label class="cc-row"><input type="checkbox" class="cc-hint"> contain-intrinsic-inline-size: 15rem</label></div>
          <div class="demo-stage"><div class="cc-place"><div class="cc-slot"><div class="cc-card">Reading lamp, brass, with a linen shade</div></div><div class="cc-next">Total €120</div></div></div><p class="demo-readout cc-read" aria-live="polite"></p>`,
        css: '.demo-controls .cc-row{flex-direction:row;align-items:center}.cc-place{position:relative;width:480px;min-height:190px;padding:8px;box-sizing:border-box;background:#8883;border-radius:6px}.cc-slot{outline:2px dashed #e06c1f;outline-offset:2px}.cc-card{min-width:min-content;overflow-wrap:normal;word-break:normal;background:#ffe08a;color:#222;padding:6px}.cc-place.is-cell{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:12px}.cc-place.is-flex,.cc-place.is-flex1{display:flex;align-items:start;gap:12px}.is-flex1 .cc-slot{flex:1}.is-float .cc-slot{float:left;margin-right:12px}.is-inline .cc-slot{display:inline-block;margin-right:12px}.is-inline .cc-next{display:inline-block}.is-abs .cc-slot{position:absolute;top:50px;left:12px}.cc-place:is(.is-flex,.is-flex1) .cc-next{flex:none}',
        js(root, G) {
          const $ = s => root.querySelector(s), slot = $('.cc-slot');
          function show() {
            const on = $('.cc-on').checked;
            $('.cc-place').className = 'cc-place is-' + $('.cc-kind').value; slot.style.containerType = on ? 'inline-size' : 'normal'; slot.style.containIntrinsicInlineSize = $('.cc-hint').checked ? '15rem' : '';
            const w = Math.round(slot.getBoundingClientRect().width), out = Math.round($('.cc-card').getBoundingClientRect().width) - w;
            const outside = ['block', 'cell', 'flex1'].includes($('.cc-kind').value);
            G.put($('.cc-read'), 'The slot is ' + w + ' px wide. ' + (w === 0 ? 'It is calculated as if it were empty, and the card hangs out by ' + out + ' px.' : outside ? 'The width comes from outside, so the container changes nothing.' : on ? 'This is the substitute width. The content still has no say.' : 'The width comes from the content. So it cannot be a container.'));
          }
          for (const s of ['.cc-kind', '.cc-on', '.cc-hint']) $(s).addEventListener('change', show);
          show();
        },
        read: 'Choose "a flex item": the slot has 0 px, and the total slides into the card. This was the mistake in the cart. `flex: 1` repairs it, because then the width comes from outside again. The substitute width repairs it too, but it is only a fixed number.'
      }
    ],
    mistakes: [
      { wrong: 'I write `container-type` on `.card` and then `@container { .card { … } }`.', right: 'An element does not answer itself. The rule asks the next container outside, or nobody. Put a slot around the card.' },
      { wrong: 'The card needs more breakpoints for the window.', right: 'The width of the card does not grow with the window. At 640 px the slot had 592, and at 700 px it had 314.' },
      { wrong: 'My slot is 0 px wide, so container queries are broken.', right: 'The slot is calculated as if it were empty. Give it a width from outside, such as `flex: 1`.' },
      { wrong: 'I take `container-type: size`, then I can ask for everything.', right: 'Then the height collapses as well, unless it is set from outside. `inline-size` is almost always enough.' },
      { wrong: '`font-size: 4cqi` is modern and adapts to everything.', right: 'It hardly grows with zoom, and without a container it counts from the window. Use `clamp` with a part in `rem`.' },
      { wrong: 'Container queries replace media queries.', right: 'The page layout, printing, motion and the kind of pointer remain questions for `@media`.' },
      { wrong: 'It looks right at three window sizes, so it is done.', right: 'Set the width of the slot in the test, just before and at each change, and check that nothing sticks out.' }
    ],
    say: [
      'A media query asks for the width of the window. Our card stands in a grid, a side column and a cart, and in a window of 1200 pixels these are 428, 240 and 880 pixels wide. The card can even get narrower when the window grows, because one more column fits in. So the card has to ask for its own place.',
      'I make the element around it a container, with a name and the type inline-size. The basis is the narrow layout, and container queries add the wider ones. The wrapper is needed because an element cannot query itself.',
      'The price is containment. The container is sized as if it were empty in that direction, so in a flex row or a float it collapses to zero, unless the layout gives it a width. If no container is found, the rule silently does not apply, and the units fall back to the window.',
      'For text I use cqi only inside clamp, together with rem, so that zoom still works. Pictures need sizes auto with lazy loading, because sizes otherwise only knows the window. The page layout, print and the preferences of the reader stay in media queries. And I test the card by setting the width of the slot in a real browser.'
    ],
    follow: [
      ['Why did it take so long until browsers could do this?', 'Because of the circle. If a rule changes the content, and the content changes the width, the width can switch the rule off again. The answer was to forbid one direction. With containment, the browser can lay out the container first, evaluate the rules, and go on inside. The price of this order is the collapse to zero in places where the content used to decide.'],
      ['Would you use a `ResizeObserver` instead?', 'For looks, no. It runs in JavaScript after the layout, so the page is laid out twice, and on the first view from the server the class is missing. I would take it if the width changes something that CSS cannot do, for example how many points a chart draws, or which component is mounted at all. Then I measure the slot, and not the window, for the same reason.'],
      ['How does this work with a design system?', 'The component documents the widths at which it changes, and the system offers slots that guarantee a width. I would keep the names of containers in one short list, because they are shared like an interface. In a test page each component stands in slots of several widths side by side. The price is one more element for some components.'],
      ['Can a container react to its own size at all?', 'Not with a rule about size. But its pseudo-elements can, and its children. A `display: grid` on the slot with `auto-fit` also reacts to its width, completely without a query. If I need more, I put another container around it.'],
      ['When do you still use a class such as `card--compact`?', 'When the difference is a decision and not a question of room. A compact card in a comparison may be wanted even if there is plenty of room. Then I would set a custom property on the list and use a style query, or simply a class for older browsers, since style queries have been in all big browsers only since May 2026.']
    ],
    quiz: [
      ['A slot is 428 px wide and has 16 px padding on each side. Does `(width >= 26rem)` apply, with 16 px text?', 'No. The content box is measured, and it has 396 px. 26rem are 416.'],
      ['`@container not (width > 500px)` has no effect, although the place is narrow. There is no container. Why?', 'The result is unknown and not false. `not` does not turn unknown into true, so the rule never applies.'],
      ['Two containers lie inside each other, both `inline-size`. You ask `(height > 100px)`. Who answers?', 'Nobody. Neither of them answers questions about the height. One with `container-type: size` would be needed.'],
      ['The heading is enormous on one page only. It has `font-size: 5cqi`. What do you suspect?', 'The slot is missing there. Without a container, `cqi` counts from the window.'],
      ['A gallery should have one, two or three equal columns, depending on the room. Do you need a container query?', 'No. `auto-fill` with `minmax` finds the number of columns by itself. A query is for a change inside the card.'],
      ['You add `sizes="auto"` to the large picture at the top, and the largest file is still loaded. Why?', '`auto` works only with `loading="lazy"`. The first large picture should not be lazy, so write its real width in `sizes`.'],
      ['After `container-type` on the list items, the prices of neighbouring cards no longer line up. What happened?', 'They were aligned through `subgrid`, and that stops at a container. Use another way to align them, or another element as the container.']
    ],
    takeaways: [
      'A media query asks the window, a container query asks an ancestor.',
      'Write the narrow layout as the basis, and add wider ones with `@container`.',
      'An element cannot query itself, so the card stands in a slot.',
      'A container is sized as if it were empty: give it a width from outside.',
      'The nearest container that can answer is asked. A name makes sure it is the right one.',
      'No container means that the rule does not apply, also with `not`, and that `cqi` counts from the window.',
      'Use `cqi` only in `clamp`, together with `rem`.',
      'Test at several widths of the slot, in a real browser.'
    ],
    related: ['mobile-first-media-queries', 'flex-grid-overflow-debugging', 'fluid-typography-clamp', 'responsive-product-image-gallery', 'z-index-stacking-contexts'],
    staff: [
      'Let the layout provide slots with a guaranteed width, and the component own its numbers.',
      'Measure before you worry: 2,000 cards switched as fast as with media queries.',
      'Make the basic layout complete, because it is the fallback.',
      'Set the width of the slot in tests, and check that the window has no influence.'
    ],
    sources: [
      ['W3C: CSS Conditional Rules Level 5, container queries', 'https://drafts.csswg.org/css-conditional-5/'],
      ['MDN: CSS container queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries'],
      ['MDN: container-type', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/container-type'],
      ['MDN: container size and style queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_size_and_style_queries'],
      ['MDN: the img element, sizes and auto', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['web.dev: Learn CSS, container queries', 'https://web.dev/learn/css/container-queries'],
      ['Web platform status: container queries', 'https://webstatus.dev/features/container-queries'],
      ['Web platform status: container style queries', 'https://webstatus.dev/features/container-style-queries'],
      ['Web platform status: container scroll-state queries', 'https://webstatus.dev/features/container-scroll-state-queries'],
      ['Web platform status: sizes="auto"', 'https://webstatus.dev/features/sizes-auto'],
      ['Chrome DevTools: inspect container queries', 'https://developer.chrome.com/docs/devtools/css/container-queries']
    ],
    portal: {
      good: [
        'A card should ask its slot and not the window: `container: card / inline-size` on a wrapper, narrow layout first, then `@container card (width >= 26rem)`.',
        'The container is sized as if it were empty, so it needs a width from outside. No container: the rule does not apply, and `cqi` counts from the window.'
      ],
      code: { lang: 'css', tags: ['css', 'container queries'], src: ".slot { container: card / inline-size; }\n.card { display: grid; gap: 12px; }\n@container card (width >= 26rem) {\n  .card { grid-template-columns: 10rem 1fr; }\n}" }
    }
  });
})();
