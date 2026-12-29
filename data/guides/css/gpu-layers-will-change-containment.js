(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('gpu-layers-will-change-containment', {
    schema: 3,
    id: 'gpu-layers-will-change-containment',
    track: 'css',
    order: 15,
    level: 'Hard',
    title: 'GPU layers, will-change misuse, and CSS containment',
    concepts: ['css', 'performance', 'compositing', 'will-change', 'contain', 'content-visibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can say why some animations are smooth, what a layer costs, and how you tell the browser which work it may save itself.',
    ask: ['What jerks: an animation, scrolling, or typing?', 'On which device? A weak phone, or everywhere?', 'Which property is being animated?', 'How long is the page?'],
    plain: 'A side menu slides in and jerks. On the internet you read: "Write `will-change: transform`, then it is quick." You write it on all elements. Now the phone gets hot, and everything has become **slower**. What does this line really do?',
    start: {
      know: 'You know that the browser calculates positions (layout), draws colours (paint), and puts everything together (composite).',
      need: 'Some parts get a **picture of their own**, a layer. The graphics chip can move such a picture without anything being drawn anew. That is quick. But each picture costs **memory**. So a few layers help, and hundreds harm.'
    },
    words: [
      ['Layout', 'Calculate where everything is and how large.'], ['Paint', 'Fill in the pixels.'], ['Composite', 'Put the finished layers together.'], ['Layer', 'A picture of its own for a part of the page.'], ['Compositor', 'The part of the browser that moves layers, beside your JavaScript.'], ['will-change', 'Tells the browser: this will change soon.'], ['Device pixel ratio', 'How many real pixels per CSS pixel.'], ['Containment', 'The promise: nothing in here has an effect outside.'], ['content-visibility', 'Skip what nobody sees.'], ['Jank', 'Visible jerking.'],
      ['View transition', 'The browser makes a picture of before and after and moves one into the other.']
    ],
    big: [
      { figure: 'work' },
      { ordered: ['Animate the right properties.', 'What a layer costs.', 'will-change: borrowed, not owned.', 'A fence around independent parts.', 'Skip what nobody sees.', 'Measure on a weak device.'] }
    ],
    lesson: [
      {
        title: 'The right properties',
        body: [
          'With each picture (60 times a second) the browser goes through up to three steps:',
          { word: ['Layout', 'Where is everything? If you animate `left`, `top`, `width` or `height`, this has to be calculated anew each time.'] },
          { word: ['Paint', 'Fill the pixels. Necessary for `background` or `box-shadow`.'] },
          { word: ['Composite', 'Only put finished pictures together. For `transform` and `opacity` this step is enough.'] },
          { word: ['Compositor', 'And this last step does not even run in the same place as your JavaScript. So the menu goes on sliding even if a calculation is running.'] },
          { code: { label: 'side menu', lang: 'css', src: ".menu {\n  transform: translateX(-100%);        /* not: left: -300px */\n  transition: transform 200ms;\n}\n.menu.open { transform: none; }" } },
          { word: ['Jank', 'If a picture takes longer than 16.7 ms, it is left out. That is the jerking.'] },
          { think: { q: 'You want to let a box grow. `width` is expensive. What can you do?', a: 'Often `transform: scale()`. The picture is then stretched. If the content must not look stretched, accept the expensive way, with a small box and only briefly.' } }
        ]
      },
      {
        title: 'What a layer costs',
        body: [
          { word: ['Layer', 'A finished picture of a part of the page, kept in memory. Each pixel needs 4 bytes: red, green, blue and transparency.'] },
          { word: ['Device pixel ratio', 'On a phone with ratio 3 there are 3 times 3, so **9** real pixels per CSS pixel. That multiplies:'] },
          { play: { id: 'memory', title: 'Try it: calculate the memory', js: "const megabytes = (width, height, ratio) => width * height * ratio ** 2 * 4 / 1_000_000;\n\nfor (const ratio of [1, 2, 3]) {\n  const one = megabytes(320, 400, ratio);\n  console.log('ratio', ratio, '| one card:', one.toFixed(1), 'MB | 200 cards:', Math.round(one * 200), 'MB');\n}", task: 'What does a layer cost that covers the whole phone (390 x 844, ratio 3)?' } },
          'On your computer with ratio 1 you do not notice this. On a phone, the browser closes the tab because of too much memory.',
          { demo: 0 },
          'And one more trap: something lies **on top of** a layer. Then it often has to become a layer itself, so that the order is right. So one moving element at the very bottom can create dozens of others.',
          { think: { q: 'An animated background lies behind 50 cards. What happens, and how do you prevent it?', a: 'All 50 cards may become layers, since they lie above it. Give the background a container of its own with `isolation: isolate`, or put it on top of nothing.' } }
        ]
      },
      {
        title: 'Borrowed, not owned',
        body: [
          { word: ['will-change', 'Says: "This is going to change soon." The browser then makes the layer **in advance**, so that the first picture of the movement does not falter. No more.'] },
          'During an animation of `transform` the browser makes the layer by itself anyway. So you mostly do not need the line at all.',
          'If the beginning really falters: set it shortly before and take it away afterwards.',
          { code: { label: 'menu.js', lang: 'js', src: "const button = document.querySelector('.menu-button');\nconst menu = document.querySelector('.menu');\n\nconst prepare = () => { menu.style.willChange = 'transform'; };\nbutton.addEventListener('pointerenter', prepare);       // the mouse is coming\nbutton.addEventListener('focus', prepare);\nmenu.addEventListener('transitionend', () => { menu.style.willChange = ''; });" } },
          { stepper: 'borrow' },
          { think: { q: 'Somebody writes `* { will-change: transform }`, "to be on the safe side". What do you say?', a: 'Then everything becomes a layer: hundreds of megabytes and a lot of managing. If everything is special, nothing is. A browser may even ignore such hints if they become too many.' } }
        ]
      },
      {
        title: 'A fence around a part',
        body: [
          'Now the other kind of saving: not moving faster but **working less**.',
          { word: ['Containment', 'If something changes in a live counter, the browser does not know whether the whole page moves because of it. So it looks at everything. With `contain` you promise it: "Nothing in here has an effect outside."'] },
          { table: { title: 'What do you promise?', head: ['Value', 'Promise'], rows: [
            ['`layout`', 'positions inside do not shift anything outside'],
            ['`paint`', 'nothing sticks out (otherwise it is cut off)'],
            ['`style`', 'counters stay inside'],
            ['`size`', 'my size does not depend on my content'],
            ['`content`', 'the first three together: the usual choice']
          ] } },
          { code: { label: 'a chat window', lang: 'css', src: ".chat, .live-counter, .widget { contain: content; }" } },
          'Beware of two things: menus and tooltips that stick out are **cut off**. And `size` (contained in `strict`) lets a box without a fixed height collapse to zero.',
          { think: { q: 'For which part of a page is it worth it most?', a: 'One that changes often and is independent: chat, ticker, editor, a map. For a paragraph that never changes it brings nothing.' } }
        ]
      },
      {
        title: 'View transitions: layers for free',
        body: [
          'A list becomes a detail page, and the small picture should grow into the large one. In the past this meant: measure both places, calculate the difference, move with `transform`, clear up. Now the browser does it.',
          { word: ['View transition', 'You say: "I am going to change something." The browser takes a **picture** of the old state, lets you change the page, takes a picture of the new one, and fades between both. These pictures are layers, so the movement needs neither layout nor paint.'] },
          { lines: { title: 'Three lines', lang: 'js', rows: [
            ['document.startViewTransition(() => {', '1. Picture of the old page. Then this function runs.'],
            ['  list.replaceWith(detail);', '2. Change the page as always. Nobody sees this moment.'],
            ['});', '3. Picture of the new page, then a soft change between both.']
          ] } },
          'So that the photo **moves** and does not only fade, both photos get the same name:',
          { code: { label: 'which one belongs to which?', lang: 'css', src: ".small.chosen, .large { view-transition-name: photo; }\n\n::view-transition-old(root),\n::view-transition-new(root) { animation-duration: 200ms; }\n\n@media (prefers-reduced-motion: reduce) {\n  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }\n}", notes: ['Each name may exist **only once** on the page at a time. If ten small pictures have the name `photo`, the browser skips the whole transition.'] } },
          { play: { id: 'vt', title: 'Try it: a soft change', task: 'Press the button. Then remove the two lines with `view-transition-name`. What is different?', html: "<style>\n  .box { background: steelblue; color: white; width: 60px; height: 60px; display: grid; place-items: center; view-transition-name: box; }\n  .big { width: 200px; height: 120px; margin-left: 60px; }\n</style>\n<button>Change</button>\n<div class=\"box\">Pen</div>\n<script>\n  document.querySelector('button').onclick = () => {\n    const change = () => document.querySelector('.box').classList.toggle('big');\n    if (document.startViewTransition) document.startViewTransition(change); else change();\n  };\n</script>" } },
          'What does it cost? While it runs, there are two pictures for each name, and one of the whole page. On a phone these are some megabytes for a quarter of a second. So do not give fifty cards a name.',
          'And during the pictures the page **stands still**. If your function takes 500 ms because it loads data, the page looks frozen for this time. So load first, and then start the transition.',
          { think: { q: 'In a browser that does not know this function, what does your page do?', a: 'It changes at once, without a movement. That is why the line `if (document.startViewTransition)` stands there.' } }
        ]
      },
      {
        title: 'Skip what nobody sees',
        body: [
          'A long page with twenty sections. The visitor sees the first one. Nevertheless the browser calculates and draws all twenty.',
          { word: ['content-visibility', 'With `auto` it skips sections far outside the window and does the work only when they come near:'] },
          { code: { label: 'long page', lang: 'css', src: ".section {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 800px;      /* so tall it probably is */\n}" } },
          { lines: { title: 'Why the second line?', lang: 'css', rows: [
            ['800px', 'A skipped section has no height. Without an estimate the scroll bar jumps.'],
            ['auto', 'Once the section has been seen, its real height is remembered.']
          ] } },
          { play: { id: 'skip', title: 'Try it: how much work is saved?', js: "const sections = Array.from({ length: 20 }, (_, i) => ({ top: i * 800, cost: 12 }));      // 12 ms each\nconst windowHeight = 900, near = 500;\n\nconst isNear = (s, scroll) => s.top < scroll + windowHeight + near && s.top + 800 > scroll - near;\nconst work = scroll => sections.filter(s => isNear(s, scroll)).reduce((sum, s) => sum + s.cost, 0);\n\nconsole.log('without:', sections.reduce((s, x) => s + x.cost, 0), 'ms');\nconsole.log('with, at the top:', work(0), 'ms | in the middle:', work(6000), 'ms');", task: 'Imagine a page with 200 sections. What changes in both numbers?' } },
          { demo: 1 },
          { think: { q: 'Does the search in the page (Ctrl+F) still find text in skipped sections?', a: 'With `auto` yes, and the keyboard and screen readers get there as well. With `content-visibility: hidden` no.' } }
        ]
      },
      {
        title: 'Measure',
        body: [
          'All of this is guessing if you do not measure. In Chrome:',
          { ordered: ['**Performance:** record, with "CPU 4x slowdown". Do you see long purple (layout) or green (paint) blocks?', '**Rendering, "Paint flashing":** what lights up green is being drawn. During a sliding menu, nothing should light up.', '**Layers:** how many layers, how large, and why?', 'And finally on a **real, weak phone**.'] },
          'Change one thing, measure again. If a line brings nothing, take it out. `will-change` and `contain` are not decoration.',
          { think: { q: 'After `contain: content` everything is quicker, but the date picker in the box is cut off. What now?', a: 'Hang the date picker outside the box, for example as a popover or in a portal. Or remove `paint` from the promise: `contain: layout style`.' } }
        ]
      }
    ],
    deeper: [
      { title: '`position: fixed` suddenly does not stick', body: [
        'If an ancestor has `transform`, `filter`, `will-change: transform` or `contain: layout`, then "fixed" refers to it and not to the window. A frequent side effect.'
      ] },
      { title: 'Blurred text', body: [
        'A layer that is enlarged with `scale` is a stretched picture. During the movement this does not matter, afterwards the browser draws it sharply again. With a permanent `will-change` it can stay blurred.'
      ] },
      { title: 'Lazy loading or content-visibility?', body: [
        '`loading="lazy"` saves the **download** of pictures. `content-visibility` saves the calculating and drawing of what is there already. They complement each other.'
      ] },
      { title: '`translateZ(0)`', body: [
        'The old trick to force a layer. It costs exactly the same, only it says less clearly what is meant. Do not use it any more.'
      ] }
    ],
    walk: [
      'Compare two ways of moving. In the second a calculation blocks the page in between:',
      { play: { id: 'move', title: 'left against transform', height: 200, html: "<style>\n  .box { position: relative; width: 60px; height: 40px; margin: 8px 0; background: teal; color: white; font: 13px/40px sans-serif; text-align: center; }\n  .a { animation: a 2s infinite alternate ease-in-out; }\n  .b { animation: b 2s infinite alternate ease-in-out; }\n  @keyframes a { to { left: 220px; } }\n  @keyframes b { to { transform: translateX(220px); } }\n</style>\n<div class=\"box a\">left</div>\n<div class=\"box b\">transform</div>\n<button>Block for one second</button>\n<script>\n  document.querySelector('button').onclick = () => { const end = Date.now() + 1000; while (Date.now() < end); };\n</script>", run: true, task: 'Press the button. One of the two boxes stops. Which one, and why?' } },
      { lines: { title: 'What happens when blocking?', lang: 'text', rows: [
        ['left', 'Needs layout. That is done by the same thread as your JavaScript. It has to wait.'],
        ['transform', 'The compositor moves the finished picture. It does not need this thread.']
      ] } },
      'And the finished rules for a long shop page:',
      { code: { label: 'performance.css', lang: 'css', src: "/* movement: only transform and opacity */\n.menu { transform: translateX(-100%); transition: transform 200ms; }\n.menu.open { transform: none; }\n\n/* independent, frequently changing parts */\n.live-stock, .chat { contain: content; }\n\n/* everything from the second section on */\n.section:not(:first-of-type) {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 800px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .menu { transition: none; }\n}" } }
    ],
    mistakes: [
      { wrong: '"`will-change` makes an element quicker."', right: 'It only prepares the first picture of a movement, and costs memory.' },
      { wrong: '`* { will-change: transform }`.', right: 'Hundreds of layers. On phones the tab may be closed.' },
      { wrong: '"My animation of `left` jerks, so it needs a hint."', right: 'It needs another property: `transform`.' },
      { wrong: '`content-visibility: auto` without an estimated height.', right: 'The scroll bar jumps. Add `contain-intrinsic-size`.' },
      { wrong: '"It is smooth on my computer."', right: 'On a phone a layer weighs up to nine times as much.' },
      { wrong: 'The same `view-transition-name` on all cards of a list.', right: 'Each name only once. Give it to the clicked card shortly before, or use a name with the id.' }
    ],
    say: [
      'A layer is a picture of its own. The compositor can move it without layout and paint, and even while JavaScript is running. That is why `transform` and `opacity` are smooth.',
      'Each layer costs width times height times 4 bytes, times the square of the pixel ratio. So `will-change` only shortly before a movement, on few elements.',
      'With `contain` I save work: I promise that a part has no effect outside. With `content-visibility: auto` the browser skips sections that nobody sees, always with an estimated height.',
      'I measure with a slowed-down processor and on a weak phone.'
    ],
    follow: [
      ['How do you see how many layers there are?', 'In Chrome in the "Layers" panel, with size, memory and reason. I look for many layers with the reason "overlap" and for large ones that never move.'],
      ['Does containment help with React?', 'React decides **what** is changed in the DOM, containment **how far** the browser has to look afterwards. Both are independent of each other.'],
      ['Why does the browser not do this by itself?', 'It does much by itself. But it may not guess whether something sticks out of your box. That is what the promise is for.'],
      ['When is animating `height` all right?', 'With a small, rare change, such as opening an accordion with a little text. Measure it, and leave it if it is smooth.'],
      ['How do view transitions work?', 'The browser takes a picture before and after the change and moves one into the other as layers. Elements with the same `view-transition-name` are connected with each other.']
    ],
    quiz: [
      ['Which two properties need only composite?', '`transform` and `opacity`.'],
      ['Why do they go on during a blockade?', 'The compositor does not run in the thread of the JavaScript.'],
      ['How much memory does a pixel need?', '4 bytes.'],
      ['When does one set `will-change`?', 'Shortly before the movement, and takes it away afterwards.'],
      ['What does `contain: content` promise?', 'Nothing inside has an effect outside.'],
      ['What belongs to `content-visibility: auto`?', '`contain-intrinsic-size` as an estimated height.'],
      ['What must you not do inside `startViewTransition`?', 'Load for a long time. The page stands still until the function is finished.']
    ],
    takeaways: [
      'Move with transform and opacity.',
      'Layers cost memory.',
      'will-change is borrowed.',
      'contain: a fence for independent parts.',
      'Skip what nobody sees, and measure.'
    ],
    figures: [
      {
        id: 'work', viewBox: '0 0 360 180', title: 'Which steps are necessary?',
        desc: 'left: layout, paint, composite. background: paint, composite. transform: composite only.',
        caption: 'The fewer boxes, the smoother. Only the last one runs beside your JavaScript.',
        svg: `${[['left', 1, 1, 1], ['background', 0, 1, 1], ['transform', 0, 0, 1]].map(([n, a, b, c], r) => T(4, 36 + r * 56, n, 'd-text') + [[a, 'layout', 'f-red'], [b, 'paint', 'f-yellow'], [c, 'composite', 'f-green']].map(([on, l, k], i) => on ? B([92, 168, 238][i], 12 + r * 56, [70, 64, 116][i], 40, k, l) : '').join('')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'borrow', viewBox: '0 0 360 150', title: 'A layer on loan',
        desc: 'Rest: no layer. Mouse over button: will-change, layer made. Sliding. transitionend: removed.',
        svg: frames([['no layer', 'f-grey', '0 MB', 'At rest the menu is part of the page. It costs nothing in addition.'], ['layer ready', 'f-yellow', 'will-change is set', 'The mouse comes onto the button. Now the layer is made, before the click.'], ['is sliding', 'f-green', 'only composite', 'The click: the first picture is there without a delay.'], ['no layer', 'f-grey', 'will-change removed', 'The movement is over. The memory is given back.']].map(([a, c, b, t]) => [t, `${B(90, 30, 180, 54, c, a)}${T(180, 116, b, 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What do your layers weigh?',
        intro: 'Each card gets will-change: transform.',
        markup: `<div class="demo-controls"><label>Cards <input type="range" class="ml-n" min="1" max="300" value="100"></label><label>Device <select class="ml-r"><option value="1">simple monitor (1)</option><option value="2">laptop (2)</option><option value="3" selected>phone (3)</option></select></label></div><div class="demo-stage"><b class="ml-o"></b></div><p class="demo-readout ml-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.ml-n').value, r = +$('.ml-r').value, one = 320 * 400 * r * r * 4 / 1e6, all = Math.round(one * n); G.put($('.ml-o'), all + ' MB'); G.put($('.ml-t'), n + ' cards of 320 x 400, ' + one.toFixed(1) + ' MB each. ' + (all > 400 ? 'A phone may close the tab.' : all > 100 ? 'Noticeable on weak devices.' : 'Harmless.')); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Change only the device. That is why "it works on my computer" says nothing here.'
      },
      {
        title: 'Which line helps?',
        intro: 'Choose the right measure for the problem.',
        markup: `<div class="demo-stage"><b class="wl-q"></b></div><div class="demo-controls"><button type="button" data-a="0">transform</button><button type="button" data-a="1">contain: content</button><button type="button" data-a="2">content-visibility</button><button type="button" data-a="3">remove will-change</button><button type="button" class="wl-n">Next</button></div><p class="demo-readout wl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['transform. ', 'contain: content. ', 'content-visibility. ', 'Remove will-change. ']; const Q = [['A menu that is moved with left jerks', 0, 'Then neither layout nor paint is needed.'], ['A page with 80 sections loads sluggishly', 2, 'Only what is near is calculated.'], ['Every tick of a price list makes the whole page calculate', 1, 'The fence says: it stays in here.'], ['On phones the tab crashes while scrolling through cards', 3, 'Each card has a layer of several megabytes.'], ['A loading bar grows with width and falters', 0, 'With scaleX the compositor does it.']]; let at = 0;
          function draw() { G.put($('.wl-q'), Q[at][0]); G.put($('.wl-r'), 'Problem ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wl-r'), (+b.dataset.a === a ? 'Right. ' : N[a]) + w); });
          $('.wl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'First the problem, then the line. Never the other way round.'
      }
    ],
    prereqs: [['reflow-repaint-composite', 'layout, paint and composite'], ['z-index-stacking-contexts', 'stacking contexts'], ['core-web-vitals-lcp-inp-cls', 'how speed is measured']],
    related: ['reflow-repaint-composite', 'z-index-stacking-contexts', 'core-web-vitals-lcp-inp-cls', 'accessible-modal-dialog-element', 'intersection'],
    staff: [
      'Search for `translateZ(0)` and permanent hints, and remove them one by one.',
      'Fewer things first, then skipping, then a virtual list.',
      'Write `contain` into the documentation of a component.',
      'Put menus and tooltips into the top layer.'
    ],
    sources: [
      ['CSS Will Change Level 1', 'https://drafts.csswg.org/css-will-change-1/'],
      ['CSS Containment Level 2', 'https://drafts.csswg.org/css-contain-2/'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['MDN: Using CSS containment', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Using'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Chromium: the list of compositing reasons', 'https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/compositing_reasons.h'],
      ['Chrome DevTools: Layers panel', 'https://developer.chrome.com/docs/devtools/layers'],
      ['MDN: View Transition API', 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API']
    ],
    portal: {
      good: ['A layer is a stored picture that the compositor moves without layout or paint, even while JavaScript runs. That is why `transform` and `opacity` are smooth. Cost: width x height x 4 bytes x ratio squared. `will-change` only prepares the first picture: set it shortly before, on few elements, and remove it.', '`contain: content` promises that a part has no effect outside, and cuts off what sticks out. `content-visibility: auto` skips sections far from the window, always with `contain-intrinsic-size`, otherwise the scroll bar jumps.'],
      code: { lang: 'css', tags: ['css', 'performance', 'will-change', 'content-visibility'], src: ".menu { transform: translateX(-100%); transition: transform 200ms; }\n.menu.open { transform: none; }\n/* will-change only by script: on pointerenter and focus, removed on transitionend */\n\n.live-stock, .chat { contain: content; }\n\n.section:not(:first-of-type) {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 800px;       /* an estimated height, then the real one */\n}" }
    }
  });
})();
