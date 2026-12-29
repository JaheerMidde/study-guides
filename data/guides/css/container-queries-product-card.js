(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('container-queries-product-card', {
    schema: 3,
    id: 'container-queries-product-card',
    track: 'css',
    order: 9,
    level: 'Medium',
    title: 'Container queries for a reusable product card',
    concepts: ['css', 'container queries', 'responsive components', 'design systems'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a card that adapts to the space it gets, wherever it is placed.',
    ask: ['Why are **media queries** not enough for a card that appears in several places?', 'How do you make an element a **container**, and why does the card need a **wrapper**?', 'What are units such as **`cqi`**?', 'What can **go wrong**?'],
    plain: 'The same product card stands in a wide list and in a narrow column at the side. How does it know how much space it has?',
    start: {
      know: 'You know media queries such as `@media (width >= 600px)`, Flexbox and Grid.',
      need: 'A media query asks: "How wide is the **window**?" But the card needs another answer: "How wide is **my place**?" For this there are container queries.'
    },
    words: [
      ['Viewport', 'The visible window of the browser.'], ['Media query', 'Asks about the window or the device.'], ['Container', 'An element that may be asked for its size.'], ['Container query', 'Asks about the size of the container.'], ['inline-size', 'The width, in languages that are written horizontally.'], ['Wrapper', 'An element around another one.'], ['cqi', '1 % of the width of the container.'], ['clamp', '`clamp(min, wish, max)`: a value between two limits.']
    ],
    big: [
      { figure: 'places' },
      { lines: { title: 'All you need', lang: 'css', rows: [
        ['.slot { container-type: inline-size; }', 'This element may be asked for its width.'],
        ['@container (width >= 400px) {', 'If it is at least 400px wide …'],
        ['  .card { display: flex; }', '… picture and text stand next to each other.'],
        ['}', 'The end of the condition.']
      ] } }
    ],
    lesson: [
      {
        title: 'Why the window gives the wrong answer',
        body: [
          { word: ['Viewport', 'The window is perhaps 1200 pixels wide.'] },
          { word: ['Media query', 'With `@media (width >= 600px)`, every card switches to "wide". The one in the narrow column at the side, too. There it has only 240 pixels.'] },
          'It gets even stranger: if the window becomes a little wider, a grid may fit in one more column. Then each card becomes **narrower**.',
          { demo: 0 },
          { think: { q: 'Could you give the card at the side a class such as `card--small`?', a: 'Yes, this was the way in the past. But then every place must know which class is right, and it does not adapt by itself.' } }
        ]
      },
      {
        title: 'Make a container',
        body: [
          { word: ['Container', 'You decide which element may be asked. This happens with `container-type`.'] },
          { word: ['inline-size', 'That is the width. You almost always need only this one.'] },
          { word: ['Container query', '`@container (width >= 400px)` looks for the **nearest** container above the element and asks for its width.'] },
          { play: { id: 'first', title: 'Try it: pull the box narrower', html: "<div class=\"slot\">\n  <article class=\"card\">\n    <div class=\"picture\">Picture</div>\n    <div><h3>Pen</h3><p>Writes in blue.</p></div>\n  </article>\n</div>\n\n<style>\n  .slot { container-type: inline-size; resize: horizontal; overflow: auto; width: 100%; border: 1px dashed; }\n  .card { padding: 8px; }\n  .picture { background: lightblue; color: black; height: 60px; }\n  h3, p { margin: 4px 0; }\n\n  @container (width >= 260px) {\n    .card { display: grid; grid-template-columns: 90px 1fr; gap: 10px; }\n  }\n</style>", task: 'Drag the lower right corner of the dashed box. Or write `width: 200px` into `.slot`.', height: 170 } },
          { think: { q: 'What happens if there is no container above the card?', a: 'The rule does not apply. There is no error message. So if nothing happens, first check whether the container exists.' } }
        ]
      },
      {
        title: 'Why the wrapper?',
        body: [
          { word: ['Wrapper', 'An element **cannot ask itself**. The card asks its container, and this must be an element around it.'] },
          { stepper: 'loop' },
          'So you need two elements: one that is asked, and one that adapts.',
          { code: { label: 'the usual form', lang: 'html', src: "<div class=\"slot\">          <!-- is asked -->\n  <article class=\"card\">   <!-- adapts -->\n    …\n  </article>\n</div>" } },
          { think: { q: 'In a list, what can be the wrapper?', a: 'The `<li>` that you have anyway. The card lies inside it.' } }
        ]
      },
      {
        title: 'The price: a container ignores its content',
        body: [
          'So that the question always has a clear answer, the browser calculates the width of the container **as if it were empty**. The content can no longer make it wide.',
          'In most cases you do not notice this, because a block or a grid cell gets its width from outside. But in a flex row the width often comes from the content, and then the container becomes 0 wide:',
          { play: { id: 'zero', title: 'Try it: the vanished card', html: "<div class=\"row\">\n  <div class=\"slot\"><div class=\"card\">Pen</div></div>\n  <button>Buy</button>\n</div>\n\n<style>\n  .row { display: flex; gap: 8px; }\n  .slot { container-type: inline-size; }\n  .card { border: 2px solid; padding: 8px; }\n</style>", task: 'The card is squeezed to nothing. Give `.slot` the line `flex: 1`.', solution: "<div class=\"row\">\n  <div class=\"slot\"><div class=\"card\">Pen</div></div>\n  <button>Buy</button>\n</div>\n\n<style>\n  .row { display: flex; gap: 8px; }\n  .slot { container-type: inline-size; flex: 1; }\n  .card { border: 2px solid; padding: 8px; }\n</style>", height: 90 } },
          { think: { q: 'There is also `container-type: size` (width and height). Why is it rarely right?', a: 'Then the height is calculated as if it were empty, too. Without a fixed height, the container is 0 high.' } }
        ]
      },
      {
        title: 'Four questions if nothing happens',
        body: [
          'A container query fails **silently**. No red line, no message. Go through these four questions in this order:',
          { ordered: ['**Is there a container above?** Select the card in DevTools. An element with `container-type` has a small badge "container". If you do not see one above it, the rule can never apply.', '**Is it the right one?** Move the mouse over `@container` in the Styles tab. Chrome shows the container that was asked, with its present width.', '**Is it wide enough?** Perhaps the container is 0 or 380 pixels wide, and you ask for 400.', '**Do I ask about the element itself?** `.slot { container-type: inline-size }` and `@container (width >= 400px) { .slot { … } }` never works for `.slot`. It looks for a container **further up**.'] },
          { play: { id: 'nearest', title: 'Try it: which container answers?', task: 'Give the inner container no name and ask without a name. Who answers then?', js: "const above = [                                       // from the card upwards\n  { name: 'image', width: 120 },\n  { name: 'card', width: 420 },\n  { name: 'page', width: 1200 },\n];\nfunction ask(minWidth, name) {\n  const c = above.find(x => !name || x.name === name);\n  if (!c) return 'no container: the rule does not apply';\n  return c.name + ' is ' + c.width + ' wide -> ' + (c.width >= minWidth ? 'applies' : 'does not apply');\n}\nconsole.log('without a name:', ask(400));\nconsole.log('with \"card\":   ', ask(400, 'card'));\nconsole.log('with \"crad\":   ', ask(400, 'crad'));" } },
          'The third line shows the price of names: a typing mistake is silent as well.',
          { think: { q: 'In the DevTools the container is 0 pixels wide. What do you check?', a: 'Whether it stands in a flex row or is `inline-block`. There its width would come from the content, and a container ignores its content. Give it `flex: 1` or a width.' } }
        ]
      },
      {
        title: 'Names and nested containers',
        body: [
          'A rule asks the nearest container. If you put a new container in between somewhere, it suddenly asks the wrong one. A name makes it certain:',
          { code: { label: 'with a name', lang: 'css', src: ".slot { container: card / inline-size; }   /* name / type */\n\n@container card (width >= 400px) {\n  .card { grid-template-columns: 10rem 1fr; }\n}" } },
          'Begin with the narrow design **without** any query. Then add the wider ones. It is the same idea as mobile first.',
          { think: { q: 'What is the advantage of the narrow design as a basis?', a: 'If there is no container, or if the browser does not know the rule, the narrow design appears. It works everywhere.' } }
        ]
      },
      {
        title: 'Text that grows along',
        body: [
          { word: ['cqi', '`5cqi` is 5 % of the width of the container. In a container of 400 pixels that is 20 pixels.'] },
          { word: ['clamp', 'Always put it between two limits, so that the text becomes neither tiny nor huge:'] },
          { code: { label: 'heading of the card', lang: 'css', src: ".card h3 {\n  font-size: clamp(1rem, 0.8rem + 2cqi, 1.6rem);\n}" } },
          'The part in `rem` is important: if somebody has set a larger text in the browser, it grows with it. With `cqi` alone it would not.',
          { demo: 1 },
          { think: { q: 'What does `5cqi` count from if there is no container?', a: 'From the window. The text suddenly becomes much larger than planned.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When do you still use media queries?', body: [
        'For the layout of the whole page, for printing, for `prefers-reduced-motion` and the dark theme. These are questions about the window and the user, not about a place.'
      ] },
      { title: 'Which one costs less?', body: [
        'Both are fast. A container query is calculated by the browser together with the layout. A `ResizeObserver` in JavaScript would come one step later and flicker.'
      ] },
      { title: 'Pictures', body: [
        '`sizes` of an `<img>` only knows the window, not the container. For pictures that load late, `sizes="auto"` helps in newer browsers.'
      ] },
      { title: 'Asking for a style', body: [
        'With `@container style(--kind: small)` you can ask for the value of a variable. Not all browsers know it yet.'
      ] }
    ],
    walk: [
      'One card, three designs, for every place:',
      { play: { id: 'card', title: 'The complete card', html: "<ul class=\"list\">\n  <li class=\"slot\">\n    <article class=\"card\">\n      <div class=\"picture\">Pen</div>\n      <div class=\"text\"><h3>Pen</h3><p>Writes in blue.</p></div>\n      <button>Buy for 20</button>\n    </article>\n  </li>\n</ul>\n\n<style>\n  .list { margin: 0; padding: 0; list-style: none; }\n  .slot { container: card / inline-size; }\n  .card { display: grid; gap: 8px; border: 2px solid; padding: 8px; }\n  .picture { background: lightblue; color: black; height: 50px; display: grid; place-items: center; }\n  .card h3 { margin: 0; font-size: clamp(1rem, 0.8rem + 2cqi, 1.6rem); }\n  .card p { margin: 0; }\n\n  @container card (width >= 240px) {\n    .card { grid-template-columns: 80px 1fr; }\n    .card button { grid-column: 1 / -1; }\n  }\n  @container card (width >= 420px) {\n    .card { grid-template-columns: 120px 1fr auto; align-items: center; }\n    .card button { grid-column: auto; }\n  }\n</style>", task: 'Set `.list { width: 200px }`, then 300px. The card changes, although the window stays the same.', height: 190 } },
      { lines: { title: 'The three stages', lang: 'css', rows: [
        ['no query', 'Narrow: everything one below the other.'],
        ['>= 240px', 'Picture next to the text, button below.'],
        ['>= 420px', 'Everything in one row.']
      ] } },
      'In a test you do not change the window, but the **slot**:',
      { code: { label: 'card.spec.js', lang: 'js', src: "for (const width of [200, 300, 500]) {\n  await page.locator('.slot').evaluate((el, w) => { el.style.width = w + 'px'; }, width);\n  await expect(page.locator('.card')).toHaveScreenshot(`card-${width}.png`);\n}" } }
    ],
    mistakes: [
      { wrong: '`container-type` on the card, and the card asks it.', right: 'No element can ask itself. Put a wrapper around it.' },
      { wrong: 'My rule does nothing, so the browser does not know it.', right: 'Usually the container is missing. There is no error message.' },
      { wrong: 'The container in a flex row is 0 wide. That is a bug.', right: 'It is calculated as if it were empty. Give it `flex: 1`.' },
      { wrong: '`font-size: 5cqi`', right: 'Use `clamp` with a part in `rem`, so that zoom and settings work.' },
      { wrong: 'From now on only container queries.', right: 'Page layout, printing and user settings remain with `@media`.' },
      { wrong: 'Asking `@container` for the element that is itself the container.', right: 'It asks only elements above it. Put a wrapper around it.' }
    ],
    say: [
      'A media query asks for the window, but my card stands in places of different widths. So it has to ask for its own place.',
      'I put a wrapper around it with container-type inline-size and a name. The basis is the narrow design, and @container adds the wider ones. The wrapper is necessary because an element cannot ask itself.',
      'The price: the container is calculated as if it were empty, so it needs its width from outside. And I use cqi only in clamp together with rem.'
    ],
    follow: [
      ['Why can an element not ask itself?', 'If its width changed the design, and the design changed the width, the browser would go round in circles.'],
      ['Would you use a `ResizeObserver`?', 'Only if JavaScript needs the size, for example for a chart. For design, CSS is better.'],
      ['How does this change a design system?', 'Components no longer need sizes such as `small` and `large` for the layout. They fit in by themselves.'],
      ['Which browsers can do it?', 'All current ones since 2023. In older ones the narrow design appears.']
    ],
    quiz: [
      ['What does a container query ask for?', 'The size of the nearest container.'],
      ['Which property makes an element a container?', '`container-type: inline-size`'],
      ['Why is a wrapper needed?', 'Because an element cannot ask itself.'],
      ['What happens without a container?', 'The rule does not apply, without a message.'],
      ['How large is `10cqi` in a container of 300 pixels?', '30 pixels.'],
      ['For what do you still use `@media`?', 'Page layout, printing, settings of the user.'],
      ['A name in `@container` is misspelt. What happens?', 'Nothing at all. The rule never applies, without a message.']
    ],
    takeaways: [
      'The card asks for its place, not for the window.',
      'Two elements: one is asked, one adapts.',
      'The container needs its width from outside.',
      'Narrow first, then wider.',
      '`cqi` only in `clamp`, together with `rem`.'
    ],
    figures: [
      {
        id: 'places', viewBox: '0 0 360 200', title: 'One window, two places',
        desc: 'A window with a wide main part and a narrow side column. The same card stands in both, once wide, once narrow.',
        caption: 'The window is the same for both. The place is not.',
        svg: `${B(6, 6, 348, 188, 'f-grey', '')}${T(18, 28, 'window: 1200 px', 'd-dim d-small')}${B(18, 40, 220, 142, 'f-grey d-dash', '')}${T(28, 60, 'main part: 880 px', 'd-dim d-small')}${B(30, 74, 80, 92, 'f-blue', 'picture')}${B(118, 74, 108, 92, 'f-green', 'text', 'beside it')}${B(250, 40, 92, 142, 'f-grey d-dash', '')}${T(258, 60, '240 px', 'd-dim d-small')}${B(258, 74, 76, 40, 'f-blue', 'picture')}${B(258, 122, 76, 44, 'f-green', 'text')}`
      }
    ],
    steppers: [
      {
        id: 'loop', viewBox: '0 0 360 170', title: 'Why nobody may ask themselves',
        desc: 'If the card asked itself, its design would change its width, and the width the design: an endless circle. With a wrapper, the question goes to the outside, whose width does not depend on the card.',
        svg: frames([
          ['Suppose the card could ask itself: "I am 410 wide, so I choose the wide design."', `${B(8, 20, 150, 56, 'f-yellow', 'Card', '410 wide')}${A('M158 48 H198')}${B(202, 20, 150, 56, 'f-blue', 'wide design')}`],
          ['In the wide design it only needs 380. So the condition is no longer true: back to the narrow design. And again from the beginning …', `${B(8, 20, 150, 56, 'f-yellow', 'Card', '410, 380, 410 …')}${A('M158 40 H198')}${B(202, 20, 150, 56, 'f-red', 'design', 'changes back')}${A('M202 62 H162')}`],
          ['With a wrapper, the question goes to the outside. Its width does not depend on the card. One question, one answer.', `${B(8, 20, 150, 110, 'f-green', '')}${T(20, 42, 'slot: 410', 'd-bold')}${B(20, 56, 126, 60, 'f-yellow', 'Card', 'asks the slot')}${A('M158 76 H198')}${B(202, 48, 150, 56, 'f-blue', 'wide design')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Window or place?',
        intro: 'Both cards change to "wide" at 300. One asks for the window, the other for its place.',
        markup: `<div class="demo-controls"><label>Window <input type="range" class="cq-w" min="320" max="1200" step="20" value="900"></label><label><input type="checkbox" class="cq-s"> the card stands in the side column (a quarter)</label></div><div class="demo-stage"><p>Place of the card: <b class="cq-p"></b></p><p>With @media: <b class="cq-m"></b></p><p>With @container: <b class="cq-c"></b></p></div><p class="demo-readout cq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.cq-w').value, p = $('.cq-s').checked ? w / 4 : w - 40; const m = w >= 300, c = p >= 300; $('.cq-p').textContent = Math.round(p) + ' px'; G.put($('.cq-m'), m ? 'wide' : 'narrow'); G.put($('.cq-c'), c ? 'wide' : 'narrow'); G.put($('.cq-r'), 'Window ' + w + ' px. ' + (m === c ? 'Both choose the same.' : 'The media query chooses the wide design, although the place is much too narrow.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'In the side column, the window says nothing about the place.'
      },
      {
        title: 'Size with cqi and clamp',
        intro: 'font-size: clamp(16px, 12px + 2cqi, 26px)',
        markup: `<div class="demo-controls"><label>Width of the container <input type="range" class="cl-w" min="100" max="900" step="10" value="300"></label></div><div class="demo-stage"><p>12 + 2 % of the width = <b class="cl-a"></b></p><p class="cl-t">Pen</p></div><p class="demo-readout cl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.cl-w').value, v = 12 + w * 0.02, r = Math.min(26, Math.max(16, v)); $('.cl-a').textContent = v.toFixed(1) + ' px'; $('.cl-t').style.fontSize = r + 'px'; G.put($('.cl-r'), 'Result: ' + r.toFixed(1) + ' px' + (r !== v ? ', held by the limit.' : '.')); }
          $('.cl-w').addEventListener('input', draw); draw();
        },
        read: 'Below 200 and above 700 pixels the limits hold the size.'
      }
    ],
    prereqs: [['mobile-first-media-queries', 'media queries and `clamp`'], ['flexbox-grid-centering', 'Flexbox and Grid'], ['flex-grid-overflow-debugging', 'how items get their width']],
    related: ['mobile-first-media-queries', 'flex-grid-overflow-debugging', 'fluid-typography-clamp', 'responsive-product-image-gallery', 'z-index-stacking-contexts', 'container-queries'],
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
      good: ['A card should ask its slot and not the window: `container: card / inline-size` on a wrapper, narrow layout first, then `@container card (width >= 26rem)`.', 'The container is sized as if it were empty, so it needs a width from outside. No container: the rule does not apply, and `cqi` counts from the window.'],
      code: { lang: 'css', tags: ['css', 'container queries'], src: ".slot { container: card / inline-size; }\n.card { display: grid; gap: 12px; }\n@container card (width >= 26rem) {\n  .card { grid-template-columns: 10rem 1fr; }\n}" }
    }
  });
})();
