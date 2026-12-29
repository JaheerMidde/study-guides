(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('container-queries', {
    schema: 3,
    id: 'container-queries',
    track: 'styling',
    order: 2,
    level: 'Medium',
    title: 'Media queries or container queries?',
    concepts: ['styling', 'responsive design', 'container queries'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide for each part of a page whether it needs no query at all, a media query or a container query, and give the reason.',
    ask: ['Does the component stand in **one** place or in several?', 'Is this about the layout of the page or about a part of it?', 'Which browsers have to be supported?', 'Would Grid or Flexbox manage it **without** any query at all?', 'Is it perhaps not about width at all, but about printing, motion or dark mode?'],
    plain: '"Media queries or container queries?" The question sounds as if one had to choose one of them. In fact both ask **different** questions. And often the best answer is: neither of the two.',
    start: {
      know: 'You know `@media (min-width: …)`, and you have used Grid or Flexbox. You have built one card with it. New here is when to take which, in a whole design.',
      need: 'The questions above help you to sort. In the interview, ask one or two of them before you answer. That already shows that you do not simply take the newest thing.'
    },
    words: [
      ['Viewport', 'The visible part of the window.'], ['Media query', 'Asks the window or the settings of the user.'], ['Container query', 'Asks the box around the component.'], ['Breakpoint', 'The width at which the design changes.'], ['Container', 'A box that may be asked.'], ['Containment', 'The width of the box no longer depends on its content.'], ['auto-fit', 'Grid puts as many columns as fit.'], ['clamp()', 'A value between a smallest and a largest one.'], ['cqi', 'One percent of the width of the container.'], ['User preference', 'A setting of the person, for example less motion.']
    ],
    big: [
      { figure: 'who' },
      { ordered: ['First try it **without** a query.', 'The layout of the page asks the **window**.', 'The inside of a component asks its **container**.', 'Motion, dark mode and printing ask the **person** or the medium.'] }
    ],
    lesson: [
      {
        title: 'First without a query',
        body: [
          'Many breakpoints exist only because somebody counted columns. Grid can count by itself:',
          { word: ['auto-fit', 'As many columns as fit, but none narrower than 9 rem.'] },
          { play: { id: 'auto', title: 'Try it: drag the box narrower', height: 230, html: "<style>\n  .frame { resize: horizontal; overflow: auto; border: 2px dashed #888; padding: 8px; max-width: 100%; }\n  .grid { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); }\n  .grid > * { background: #4a78c9; color: white; padding: 14px; border-radius: 8px; }\n</style>\n\n<div class=\"frame\"><div class=\"grid\"><div>Pen</div><div>Bag</div><div>Book</div><div>Lamp</div></div></div>\n<p>On a phone: change 9rem to 14rem.</p>", task: 'How many breakpoints does this list have? What does `min(9rem, 100%)` prevent in a very narrow box?' } },
          { word: ['clamp()', 'Sizes can grow without steps, too: `font-size: clamp(1.2rem, 1rem + 2vw, 2rem)`. Never smaller than the first, never larger than the last value.'] },
          'And `flex-wrap: wrap` lets things slip into the next row when there is no room.',
          { think: { q: 'Why is a solution without a query better, if it is possible?', a: 'It is right for **every** width and not only at the three you have tested. And there is no number that somebody has to maintain.' } }
        ]
      },
      {
        title: 'The page asks the window',
        body: [
          { word: ['Viewport', 'If the arrangement of the whole page changes, for example a side column appears, then the window decides.'] },
          { word: ['Media query', 'Exactly for this it was made. Begin with the narrow design and add the wider one:'] },
          { code: { label: 'layout of the page', lang: 'css', src: "body { display: grid; gap: 1rem; }              /* narrow: one below the other */\n\n@media (min-width: 60rem) {\n  body { grid-template-columns: 1fr 18rem; }    /* wide: side column */\n}" } },
          { word: ['Breakpoint', 'Do not choose 768 because some tablet has this width. Make the window wider until the design looks bad. **There** is your breakpoint.'] },
          { think: { q: 'Why `60rem` and not `960px`?', a: 'If somebody has set larger text in the browser, the breakpoint moves with it. Then the side column comes only when there is really room for the larger text.' } }
        ]
      },
      {
        title: 'The component asks its box',
        body: [
          'Now the same card stands in the wide middle **and** in the narrow side column. The window has only one width, but the card needs two designs. A media query cannot solve this.',
          { word: ['Container query', 'So the card asks the box in which it stands:'] },
          { lines: { title: 'Two parts', lang: 'css', rows: [
            ['.place { container-type: inline-size; }', 'This box may be asked.'],
            ['@container (min-width: 25rem) {', 'Is the box at least this wide?'],
            ['  .card { grid-template-columns: 8rem 1fr; }', 'Then picture and text side by side.'],
            ['}', 'The end of `@container (min-width: 25rem)`.']
          ] } },
          { word: ['Container', 'It must be a box **around** the card. No element can ask itself: its width would depend on the design, and the design on its width.'] },
          { stepper: 'places' },
          { think: { q: 'You used to help yourself with a class `card--small` for the side column. What is the disadvantage?', a: 'Everybody who uses the card must know where it stands and choose the right class. If the column becomes wider, it is wrong.' } }
        ]
      },
      {
        title: 'What it costs',
        body: [
          { word: ['Containment', 'With `container-type: inline-size` the box promises: my width does not depend on my content. In most places it does not matter, because the width comes from outside anyway.'] },
          'In a flex row, however, the content often gives the width. Then the box becomes 0 wide. The remedy: `flex: 1` or a fixed width.',
          { play: { id: 'zero', title: 'Try it: where is the card?', height: 120, html: "<style>\n  .row { display: flex; gap: 8px; align-items: center; }\n  .place { container-type: inline-size; }\n  .card { border: 2px solid seagreen; border-radius: 8px; padding: 10px; }\n</style>\n\n<div class=\"row\">\n  <div class=\"place\"><div class=\"card\">Pen, blue</div></div>\n  <button>Buy</button>\n</div>", task: 'Repair it with one line at `.place`.' } },
          { word: ['cqi', 'As a reward there is a unit: `4cqi` is 4 percent of the width of the container. Best inside `clamp()`, together with `rem`.'] },
          { think: { q: 'Your `@container` rule does nothing at all, and there is no error message. What do you check first?', a: 'Whether there is a box with `container-type` around it. If there is none, the condition is simply never true.' } }
        ]
      },
      {
        title: 'Why must the box not depend on its content?',
        body: [
          '"Containment" sounds like a rule that somebody made up. But without it a circle would arise. Think it through:',
          { ordered: ['The box is 300 pixels wide. The rule says: from 250 on, show the picture beside the text.', 'The picture beside the text makes the content narrower. The box would shrink to 200.', 'At 200 the rule no longer applies. The picture goes on top, the content becomes wider.', 'The box grows to 300. Back to 1.'] },
          { play: { id: 'circle', title: 'Try it: an endless argument', task: 'Set `contained` to true. After how many steps is it calm?', js: "function layout(contained) {\n  let width = 300;\n  const seen = [];\n  for (let round = 1; round <= 6; round++) {\n    const beside = width >= 250;                       // the @container rule\n    const content = beside ? 200 : 300;                // what the inside would like to have\n    const next = contained ? 300 : content;            // contained: the inside is not asked\n    seen.push(`${width} ${beside ? 'beside' : 'below'}`);\n    if (next === width) return seen.join(' -> ') + ' -> calm';\n    width = next;\n  }\n  return seen.join(' -> ') + ' -> … never calm';\n}\nconsole.log('without:', layout(false));\nconsole.log('with:   ', layout(true));" } },
          'So the browser demands: the **width** of the container may not depend on its content. Then it can calculate from outside to inside, once, and is finished.',
          'From this you can derive all the peculiarities yourself:',
          { table: { title: 'Why is it like this?', head: ['Observation', 'Reason'], rows: [
            ['a container cannot ask itself', 'it would change itself. Only what lies **inside** can react.'],
            ['`inline-size` and not `size`', 'the height may still depend on the content. With `size` you would have to give a height.'],
            ['in a flex row the box becomes 0 wide', 'nobody gives it a width from outside, and the content is not asked']
          ] } },
          'The first line is the most frequent mistake: people write `container-type` on the card and want to change the card itself. It does not work. An element **around** it has to be the container.',
          { think: { q: 'Why did it take so long until browsers had this?', a: 'Because of the circle. For years it was considered unsolvable. The solution was to require that the width comes only from outside.' } }
        ]
      },
      {
        title: 'And the person?',
        body: [
          { word: ['User preference', 'Some questions have nothing to do with width. They remain with `@media`:'] },
          { table: { title: 'Questions to the person and the medium', head: ['Query', 'Asks'], rows: [['`(prefers-reduced-motion: reduce)`', 'Should less move?'], ['`(prefers-color-scheme: dark)`', 'Dark?'], ['`(hover: hover)`', 'Is there a mouse that can hover?'], ['`print`', 'Is it being printed?']] } },
          'Especially the third one is often wrongly guessed from the width. A small window on a laptop has a mouse, a large tablet has none.',
          { demo: 0 },
          { think: { q: 'A menu opens on hovering. On a tablet nobody can open it. What do you change?', a: 'It also opens with a click and with the keyboard. Hovering is only an addition, inside `@media (hover: hover)`.' } }
        ]
      },
      {
        title: 'Units of the container',
        body: [
          'Apart from the rule there are also units. `1cqi` is one percent of the width of the container. With `clamp()` a heading grows smoothly with its box:',
          { play: { id: 'cqi', title: 'Try it: the heading follows its box', task: 'Drag the box at its lower right corner. Then replace `cqi` by `vw`. What does the heading go by now?', html: "<style>\n  .box { container-type: inline-size; resize: horizontal; overflow: hidden; border: 2px solid #888; padding: 8px; width: 300px; max-width: 100%; }\n  .box h2 { font-size: clamp(1rem, 8cqi, 2.5rem); margin: 0; }\n  @container (min-width: 260px) { .box p { columns: 2; } }\n</style>\n<div class=\"box\"><h2>Large in a wide box</h2><p>The text gets two columns as soon as there is room for them. Pull the corner.</p></div>" } },
          'If there is no container around it, `cqi` goes by the window. So a component with `cqi` also works outside a container, only less precisely.',
          'One warning: a font size only in `cqi` or `vw` does not grow when somebody enlarges the page. So always combine it with `rem`, as in the `clamp()` above.',
          { think: { q: 'When `cqi` and when `@container`?', a: '`cqi` for smooth changes, such as a font size. `@container` if the arrangement changes at one point, such as one column to two.' } }
        ]
      },
      {
        title: 'Decide',
        body: [
          'Three questions, in this order:',
          { ordered: ['Does it work without a query (Grid, wrapping, `clamp`)? Then **none**.', 'Does it change with the arrangement of the **page**? Then `@media`.', 'Does it change with the **place** in which the component stands? Then `@container`.'] },
          { demo: 1 },
          'In a finished project you therefore often find: three or four media queries for the whole page, a container query in some components, and many places without any.',
          { think: { q: 'A colleague wants to replace all media queries by container queries. What do you say?', a: '"Which question does this one ask? For the layout of the page the window is the right one. If it is about the card, I am with you."' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which browsers?', body: [
        'Container queries have been in all current browsers since 2023. In older ones the rule is skipped. If the narrow design is the basis, everything can still be used there.'
      ] },
      { title: 'Several containers', body: [
        'The **nearest** one answers. With a name you make sure that it is the right one: `container: card / inline-size` and `@container card (…)`.'
      ] },
      { title: 'Asking for a style', body: [
        '`@container style(--kind: compact)` asks for the value of a variable. Look up the browser support before you rely on it.'
      ] },
      { title: 'Newer notation', body: [
        '`@media (width >= 60rem)` means the same as `min-width` and is easier to read. It also works with `@container`, and with two limits: `(20rem <= width < 40rem)`.'
      ] }
    ],
    walk: [
      'One page with all four kinds. Next to each rule you see whom it asks:',
      { code: { label: 'page.css', lang: 'css', src: "/* nobody: Grid counts by itself */\n.products {\n  display: grid;\n  gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));\n}\n\n/* the window: layout of the page */\n@media (min-width: 60rem) {\n  body { display: grid; grid-template-columns: 1fr 20rem; gap: 2rem; }\n}\n\n/* the place: inside the card */\n.place { container: card / inline-size; }\n.card { display: grid; gap: 0.75rem; }\n@container card (min-width: 25rem) {\n  .card { grid-template-columns: 8rem 1fr; }\n}\n.card h3 { font-size: clamp(1rem, 0.8rem + 2cqi, 1.5rem); }\n\n/* the person and the paper */\n@media (prefers-reduced-motion: no-preference) {\n  .card { transition: translate 200ms; }\n}\n@media (hover: hover) {\n  .card:hover { translate: 0 -2px; }\n}\n@media print {\n  aside, .buy { display: none; }\n}" } },
      { lines: { title: 'Why like this?', lang: 'css', rows: [
        ['minmax(min(16rem, 100%), 1fr)', 'At least 16 rem, but never wider than the box itself.'],
        ['.card { display: grid; … }', 'The basis is narrow. The query only adds something.'],
        ['container: card / inline-size', 'With a name, so that no other container answers.'],
        ['no-preference', 'Motion only for those who have nothing against it.']
      ] } },
      { code: { label: 'page.html', lang: 'html', src: "<main>\n  <ul class=\"products\">\n    <li class=\"place\"><article class=\"card\">…</article></li>\n  </ul>\n</main>\n<aside>\n  <div class=\"place\"><article class=\"card\">…</article></div>\n</aside>" } },
      'The same card, once in the list and once in the side column. In HTML nobody has to say which size it is to have.'
    ],
    mistakes: [
      { wrong: '"Container queries replace media queries."', right: 'They ask something else. Page, person and paper stay with `@media`.' },
      { wrong: '`container-type` on the card itself.', right: 'On a box around it.' },
      { wrong: 'A breakpoint of 768 because of some device.', right: 'Where **your** design begins to look bad.' },
      { wrong: 'A query for the number of columns.', right: 'First try `auto-fit`.' },
      { wrong: 'Recognising a phone by its width.', right: '`(hover: hover)` asks for the mouse directly.' },
      { wrong: 'Putting `container-type` on the card and changing the card itself.', right: 'Only what is inside can ask. Make the element around it the container.' }
    ],
    say: [
      'The page asks the window, the component asks its place. That is the whole difference.',
      'I first try it without any query: auto-fit, wrapping, clamp. Only then do I write one.',
      'The container promises that its width does not depend on its content. So in a flex row it needs a width.',
      'Motion, dark mode and printing are questions to the person, so there it stays with media queries.'
    ],
    follow: [
      ['Are container queries slow?', 'No. The browser calculates them together with the layout. Without need I would nevertheless not make every element a container.'],
      ['Can I use a CSS variable in the condition?', 'No, neither with `@media` nor with `@container` for sizes. Write a number, or let a tool insert it while building.'],
      ['How do you test it?', 'I change the width of the box and not of the window, for example in a page that shows the component in three boxes.'],
      ['How does it change a design system?', 'Components no longer need a prop `size` for the layout. They fit in by themselves.'],
      ['Why does a container query need containment?', 'Otherwise the content could change the width of the box, the width would change the rule, and the rule the content again. So the width has to come from outside.']
    ],
    quiz: [
      ['Whom does a media query ask?', 'The window, or the settings of the person.'],
      ['Whom does a container query ask?', 'The nearest container around the element.'],
      ['What do you try first?', 'Grid, wrapping and `clamp`, without any query.'],
      ['Where do you put a breakpoint?', 'Where the design begins to look bad.'],
      ['How do you find out whether there is a mouse?', '`@media (hover: hover)`'],
      ['Why does a container in a flex row disappear?', 'Its content no longer gives it a width. It needs `flex: 1`.'],
      ['Can an element ask for its own size with `@container`?', 'No. It always asks the nearest container **above** it.']
    ],
    takeaways: [
      'First without a query.',
      'Page: window. Component: container.',
      'Person and paper: `@media`.',
      'The container is a box around it.',
      'Narrow is the basis.'
    ],
    figures: [
      {
        id: 'who', viewBox: '0 0 360 220', title: 'Whom do you ask?',
        desc: 'Nobody: Grid, clamp. The window: @media for the page. The place: @container for the component. The person: @media for motion and dark mode.',
        caption: 'Go through it from top to bottom, and stop at the first line that fits.',
        svg: `${[['nobody', 'Grid, wrap, clamp', 'f-green'], ['the window', 'media: layout of the page', 'f-blue'], ['the place', 'container: the component', 'f-yellow'], ['the person', 'media: motion, dark, print', 'f-grey']].map(([a, b, c], i) => B(6, 6 + i * 53, 112, 44, c, a) + A('M118 ' + (28 + i * 53) + ' H136') + B(140, 6 + i * 53, 214, 44, 'f-grey', '') + T(247, 33 + i * 53, b, 'd-text d-mid')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'places', viewBox: '0 0 360 220', title: 'One window, two places',
        desc: 'The window is wide. Card in the main column gets wide design. Card in the side column: with media query also wide and squeezed, with container query narrow.',
        svg: frames([[0, 'The page has a wide column and a narrow one.'], [1, 'With a media query, both cards get the wide design, because the **window** is wide. On the right it is squeezed.'], [2, 'With a container query, each one asks its own box. On the right the narrow design appears.']].map(([n, t]) => [t.replace(/\*\*/g, ''), `<rect class="f-grey" x="6" y="6" width="228" height="200" rx="8"/><rect class="f-grey" x="246" y="6" width="108" height="200" rx="8"/>${T(120, 28, 'wide', 'd-dim d-small d-mid')}${T(300, 28, 'narrow', 'd-dim d-small d-mid')}${n ? B(18, 44, 80, 70, 'f-blue', 'picture') + B(104, 44, 118, 70, 'f-green', 'text') : ''}${n === 1 ? B(254, 44, 44, 70, 'f-red', '') + B(302, 44, 44, 70, 'f-red', '') + T(300, 140, 'squeezed', 'd-bold d-mid') : ''}${n === 2 ? B(256, 44, 88, 56, 'f-blue', 'picture') + B(256, 108, 88, 56, 'f-green', 'text') + T(300, 190, 'fits', 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Who answers this question?',
        intro: 'Choose the right one to ask.',
        markup: `<div class="demo-stage"><b class="wa-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Nobody</button><button type="button" data-a="1">Window</button><button type="button" data-a="2">Container</button><button type="button" data-a="3">Person</button><button type="button" class="wa-n">Next</button></div><p class="demo-readout wa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['nobody', 'the window', 'the container', 'the person']; const Q = [['Pictures in as many columns as fit', 0, 'auto-fit counts by itself.'], ['The menu moves from the top to the side', 1, 'The whole page is arranged differently.'], ['A card that stands in the list and in the side column', 2, 'Its place decides, not the window.'], ['An animation that makes some people feel sick', 3, 'prefers-reduced-motion is a setting.'], ['A heading that grows smoothly with the window', 0, 'clamp with vw, without any step.']]; let at = 0;
          function draw() { G.put($('.wa-q'), Q[at][0]); G.put($('.wa-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wa-r'), (+b.dataset.a === a ? 'Right. ' : 'I would ask ' + N[a] + '. ') + w); });
          $('.wa-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If two seem to fit, take the one further up in the picture.'
      },
      {
        title: 'Window and place',
        intro: 'Set the width of the window and choose the place of the card.',
        markup: `<div class="demo-controls"><label>Window <input type="range" class="wp-w" min="320" max="1400" step="20" value="1200"></label><label>The card stands in <select class="wp-p"><option value="0">the main column</option><option value="1">the side column</option></select></label></div><div class="demo-stage"><p>the card has <b class="wp-c"></b> of room</p><p>media query: <b class="wp-m"></b></p><p>container query: <b class="wp-k"></b></p></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.wp-w').value, side = +$('.wp-p').value, two = w >= 960, room = !two ? w - 32 : side ? 300 : w - 32 - 300 - 32, m = w >= 600, k = room >= 400; G.put($('.wp-c'), room + ' px'); G.put($('.wp-m'), m ? 'wide design' : 'narrow design'); G.put($('.wp-k'), k ? 'wide design' : 'narrow design'); G.put($('.wp-r'), 'Window ' + w + ' px. ' + (m === k ? 'Both agree here.' : 'The media query is wrong: it knows only the window.')); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'In the main column they agree almost always. That is why the mistake is noticed so late.'
      }
    ],
    prereqs: [['mobile-first-media-queries', 'media queries, small first'], ['css-layout', 'Grid and Flexbox'], ['css-basics', 'the box and its width']],
    related: ['container-queries-product-card', 'mobile-first-media-queries', 'custom-properties-tokens', 'styling-approaches', 'css-layout'],
    staff: [
      'The component brings its own container.',
      'Two page breakpoints, in one place.',
      'Take pictures at the limits of the tile.',
      'Delete the special classes first.'
    ],
    sources: [
      ['MDN: CSS container queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries'],
      ['MDN: container-type', 'https://developer.mozilla.org/en-US/docs/Web/CSS/container-type'],
      ['MDN: Using media queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries'],
      ['MDN: Container size and style queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_size_and_style_queries'],
      ['web-features: container queries, browser versions', 'https://github.com/web-platform-dx/web-features/blob/main/features/container-queries.yml.dist'],
      ['web.dev: Learn CSS, container queries', 'https://web.dev/learn/css/container-queries']
    ],
    portal: {
      good: ['Layout of the page: @media (min-width). Inside of a component: @container, with .place { container: card / inline-size } around it. Person and paper: @media (prefers-…), hover, print. As many as fit: auto-fit, wrap, clamp, no query.', 'An element never asks itself; the nearest container answers unless named. inline-size: the width must come from outside, so flex: 1 in a flex row or it collapses. 1cqi = 1 % of the container (window if none). Write narrow first.'],
      code: { lang: 'css', tags: ['css', 'responsive'], src: "/* nobody: Grid counts by itself */\n.products { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); }\n\n/* the window: layout of the page */\n@media (min-width: 60rem) { body { grid-template-columns: 1fr 20rem; } }\n\n/* the place: inside the component */\n.place { container: card / inline-size; }               /* name / type, on a box AROUND the card */\n.card  { display: grid; gap: 0.75rem; }                 /* narrow first */\n@container card (min-width: 25rem) { .card { grid-template-columns: 8rem 1fr; } }\n.card h3 { font-size: clamp(1rem, 0.8rem + 2cqi, 1.5rem); }\n\n/* in a flex row the container needs a width */\n.row > .place { flex: 1; }\n\n/* the person and the paper */\n@media (prefers-reduced-motion: reduce) { .card { transition: none; } }\n@media print { aside { display: none; } }" }
    }
  });
})();
