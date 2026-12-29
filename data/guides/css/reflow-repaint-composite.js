(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('reflow-repaint-composite', {
    schema: 3,
    id: 'reflow-repaint-composite',
    track: 'css',
    order: 10,
    level: 'Medium',
    title: 'Reflow vs repaint vs composite, and fixing layout thrashing',
    concepts: ['css', 'rendering pipeline', 'performance', 'layout thrashing', 'animation'],
    verified: '2026-12-29',
    goal: 'After this guide you know which changes on a page are expensive, and can repair code that makes the browser calculate again and again.',
    ask: ['What is the difference between **reflow**, **repaint** and **composite**?', 'Which properties can be **animated cheaply**?', 'What is **layout thrashing**, and how do you repair it?', 'How do you **find** it?'],
    plain: 'You move a box, and it jerks. You move it in another way, and it is smooth. Why?',
    start: {
      know: 'You know that the browser builds a page out of HTML and CSS.',
      need: 'After **every change** the browser has to work again. Some changes make a lot of work, some almost none. When you know which is which, you write smooth pages.'
    },
    words: [
      ['Frame', 'One picture on the screen. Usually 60 per second.'], ['Layout', 'Calculate size and position of all elements. Also called reflow.'], ['Paint', 'Draw colours, text and borders. Also called repaint.'], ['Layer', 'A picture of its own that can be moved.'], ['Composite', 'Put the finished layers together.'], ['Main thread', 'The one thread on which your JavaScript and the layout run.'], ['Forced layout', 'A calculation in the middle of your script, because you ask for a size.'], ['Layout thrashing', 'Many forced layouts in a loop.'],
      ['Compositor thread', 'A thread of the browser beside the main thread. It moves finished layers, so `transform` stays smooth even while JavaScript is running.'],
      ['contain', 'A promise to the browser: what happens in here has no effect outside.']
    ],
    big: [
      { stepper: 'pipe' },
      { table: { title: 'What does a change cost?', head: ['You change', 'Layout', 'Paint', 'Composite'], rows: [['`width`, `top`, `margin`, text', 'yes', 'yes', 'yes'], ['`color`, `background`, `box-shadow`', 'no', 'yes', 'yes'], ['`transform`, `opacity` (on their own layer)', 'no', 'no', 'yes']] } }
    ],
    lesson: [
      {
        title: 'Sixty pictures per second',
        body: [
          { word: ['Frame', 'For a smooth movement, the browser needs a new picture about every 16 milliseconds. In this time everything must be finished: your JavaScript, the calculation and the drawing.'] },
          { word: ['Main thread', 'Almost all of it runs one after the other on the same thread. If something takes 50 milliseconds, three pictures are missing. You see a jerk.'] },
          { think: { q: 'A screen shows 120 pictures per second. How much time is there then?', a: 'About 8 milliseconds.' } }
        ]
      },
      {
        title: 'Layout, paint, composite',
        body: [
          { word: ['Layout', '"Where does everything stand, and how large is it?" If one box becomes wider, others move. So a small change can affect the whole page.'] },
          { word: ['Paint', '"What does it look like?" Colours, text, shadows are drawn.'] },
          { word: ['Layer', 'Some elements get a picture of their own, for example during an animation of `transform`.'] },
          { word: ['Composite', '"Put the pictures on top of each other." This is done by another thread, often on the graphics card. It is very fast.'] },
          { figure: 'cost' },
          { demo: 0 },
          { think: { q: 'Why does `transform` not move the neighbours?', a: 'It only moves the finished picture. For the layout, the element still stands in its old place.' } }
        ]
      },
      {
        title: 'Move and fade cheaply',
        body: [
          'The rule for animations: **`transform` and `opacity`**.',
          { table: { title: 'Instead of', head: ['Expensive', 'Cheap'], rows: [['`top`, `left`', '`transform: translate(…)`'], ['`width`, `height` for growing', '`transform: scale(…)`'], ['`display` for fading', '`opacity`']] } },
          { play: { id: 'move', title: 'Try it: both ways', html: "<div class=\"a\">left</div>\n<div class=\"b\">transform</div>\n\n<style>\n  div { width: 90px; padding: 6px; margin: 6px; background: lightblue; color: black; position: relative; }\n  .a { animation: byLeft 2s infinite alternate; }\n  .b { animation: byTransform 2s infinite alternate; }\n  @keyframes byLeft { to { left: 160px; } }\n  @keyframes byTransform { to { transform: translateX(160px); } }\n  @media (prefers-reduced-motion: reduce) { div { animation: none !important; } }\n</style>", task: 'Both look the same here. On a full page with a busy main thread, only the second one stays smooth.', height: 110 } },
          { think: { q: 'JavaScript calculates for 500 milliseconds. Which of the two animations goes on?', a: 'The one with `transform`. It runs on the other thread. The one with `left` stands still.' } }
        ]
      },
      {
        title: 'Forced layout: do not ask in between',
        body: [
          'The browser is clever: if you change ten styles, it does not calculate ten times. It waits until your script is finished, and calculates **once**.',
          { word: ['Forced layout', 'Unless you ask for a size in between! Then it must give the right answer, so it has to calculate **at once**.'] },
          { lines: { title: 'These questions force a layout after a change', lang: 'js', rows: [
            ['element.offsetHeight', 'Height, width, position.'],
            ['element.getBoundingClientRect()', 'The exact place.'],
            ['element.scrollTop, clientWidth', 'Scroll position and inner size.'],
            ['getComputedStyle(element).width', 'The calculated value.']
          ] } },
          { think: { q: 'Is `offsetHeight` always slow?', a: 'No. If nothing has been changed since the last calculation, the answer is ready. It is only expensive **after a change**.' } }
        ]
      },
      {
        title: 'Layout thrashing: the loop',
        body: [
          { word: ['Layout thrashing', 'Write, read, write, read … Each read forces a calculation, and each write makes it useless again.'] },
          { code: { label: 'slow: 100 calculations', lang: 'js', src: "for (const box of boxes) {\n  const width = parent.offsetWidth;     // read: forces a layout\n  box.style.width = width / 2 + 'px';   // write: makes it useless\n}" } },
          { code: { label: 'fast: 1 calculation', lang: 'js', src: "const width = parent.offsetWidth;       // read once\nfor (const box of boxes) {\n  box.style.width = width / 2 + 'px';   // only write\n}" } },
          'The rule: **first read everything, then write everything.** If each box needs its own value, use two loops.',
          { demo: 1 },
          { think: { q: 'Does it help to put the slow loop into `requestAnimationFrame`?', a: 'No. It only says **when** the code runs. Inside, reading and writing still alternate.' } }
        ]
      },
      {
        title: 'Make the area smaller',
        body: [
          'So far we have reduced **how often** the browser calculates. There is a second screw: **how much** it has to look at.',
          'If a number changes in a live counter, the browser asks: does the box become larger? Then does its neighbour move? And the one below? In the worst case it checks the whole page with 5,000 elements.',
          { word: ['contain', 'With `contain: content` you promise: "Nothing in here moves anything outside." The browser then only calculates inside this box.'] },
          { play: { id: 'area', title: 'Try it: how many elements must be checked?', task: 'Put `contain` on the list as well. Which numbers change?', js: "const node = (name, contain, ...children) => ({ name, contain, children });\nconst fill = n => Array.from({ length: n }, (_, i) => node('p' + i));\nconst counter = node('counter', false, node('number'));\nconst page = node('page', false, node('list', false, ...fill(5000)), node('side', false, counter));\n\nconst size = n => 1 + n.children.reduce((sum, c) => sum + size(c), 0);\nfunction checked(target, n = page, fence = page) {\n  if (n.contain) fence = n;\n  if (n === target) return size(fence);\n  for (const c of n.children) { const r = checked(target, c, fence); if (r) return r; }\n}\nconst number = counter.children[0];\nconsole.log('without a fence:', checked(number), 'elements');\ncounter.contain = true;\nconsole.log('with contain:   ', checked(number), 'elements');" } },
          'The model exaggerates: real browsers are cleverer and often stop earlier. But the principle is right, and with chats, tickers and maps you can measure it.',
          'Beware of one thing: with `contain: content`, everything that sticks out is cut off, for example an opened menu.',
          '**Fewer elements** is the most effective screw of all. A list with 5,000 rows costs time at every layout, even if only 20 rows are visible. Three ways, from simple to difficult:',
          { table: { title: 'Make less of it', head: ['Way', 'What does it save?'], rows: [
            ['pages, or "Show more"', 'elements, layout, paint. The simplest'],
            ['`content-visibility: auto`', 'layout and paint for invisible parts. Elements remain'],
            ['virtual list', 'elements too: only the visible rows exist']
          ] } },
          { think: { q: 'Does it help to put `contain: content` on every element?', a: 'No. A fence only helps around something that changes often by itself. On every element it is work without a gain, and things are cut off.' } }
        ]
      },
      {
        title: 'Find it',
        body: [
          { ordered: ['Open DevTools, tab **Performance**.', 'Set the CPU to "4x slowdown". Your computer is much faster than most phones.', 'Record while you scroll or click.', 'Purple means layout, green means paint. Look for many purple bars below **one** function.', 'Click on one: "Forced reflow" shows the line in your code.'] },
          'And in the tab **Rendering** you can switch on "Paint flashing": everything that is newly drawn lights up green.',
          { think: { q: 'Everything is smooth on your laptop. Are you finished?', a: 'No. Test with a slowed CPU, or on a real, cheap phone.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Compositor thread', 'A thread of the browser beside the main thread. It moves finished layers, so `transform` stays smooth even while JavaScript is running.'] }
    ],
    deeper: [
      { title: 'will-change', body: [
        '`will-change: transform` gives an element its own layer in advance. Each layer costs memory. So use it only for a few elements, shortly before an animation.'
      ] },
      { title: 'content-visibility', body: [
        '`content-visibility: auto` leaves out layout and paint for parts that are far below the window. On long pages this saves a lot.'
      ] },
      { title: 'Measure without asking', body: [
        'A `ResizeObserver` tells you the size **after** the layout has been calculated. So nothing is forced.'
      ] },
      { title: 'Animate a size', body: [
        'If the position changes through a layout (for example a list is sorted), the FLIP trick helps: calculate the new position once, then move there with `transform`. View transitions do something similar for you.'
      ] }
    ],
    walk: [
      'We make a small browser that counts how often it has to calculate. So you see the effect without DevTools:',
      { play: { id: 'count', title: 'Count the calculations', js: "let dirty = false;      // was something changed since the last layout?\nlet layouts = 0;\n\nfunction write() { dirty = true; }\nfunction read() {\n  if (dirty) { layouts++; dirty = false; }   // must calculate now\n}\nfunction endOfFrame() { read(); }\n\nfunction measure(name, code) {\n  layouts = 0; dirty = false;\n  code();\n  endOfFrame();\n  console.log(name, layouts);\n}\n\nmeasure('alternating', () => { for (let i = 0; i < 100; i++) { read(); write(); } });\nmeasure('first read, then write', () => {\n  for (let i = 0; i < 100; i++) read();\n  for (let i = 0; i < 100; i++) write();\n});\nmeasure('only write', () => { for (let i = 0; i < 100; i++) write(); });", task: 'What happens if you read once more after the 100 writes?' } },
      'And here is a real function, before and after. All cards should become as high as the highest one:',
      { code: { label: 'equalHeight.js', lang: 'js', src: "function equalHeight(cards) {\n  const heights = cards.map(card => card.offsetHeight);   // all reads\n  const highest = Math.max(...heights);\n  for (const card of cards) {\n    card.style.minHeight = highest + 'px';                // all writes\n  }\n}", notes: [
        '**Two phases.** No matter how many cards there are, only one layout is calculated for the reads.',
        '**Even better: no JavaScript.** In a CSS grid, all cards of a row are equally high by themselves. The fastest code is the one you do not need.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Animating `top` or `width`.', right: 'Take `transform` and `opacity`.' },
      { wrong: 'Reading and writing alternately in a loop.', right: 'First read everything, then write everything.' },
      { wrong: '`requestAnimationFrame` prevents thrashing.', right: 'It only decides when the code runs.' },
      { wrong: '`will-change` on every element.', right: 'Each layer costs memory. Only for a few.' },
      { wrong: 'It is smooth on my laptop.', right: 'Test with a slowed CPU.' },
      { wrong: 'Optimising the loop although the page has 20,000 elements.', right: 'First make fewer elements. Then each single layout is cheap.' }
    ],
    say: [
      'After a change the browser does layout, paint and compositing. Width or top need all three steps, a colour starts at paint, and transform and opacity on their own layer only need the last one.',
      'Layout thrashing is reading and writing alternately. After a write, every read of a size forces a calculation. I read everything first, and then write. So it is one layout instead of a hundred.',
      'I find it in the Performance panel with a slowed CPU: many purple bars below one function. And for animations I take transform and opacity, because the compositor thread handles them without the main thread.'
    ],
    follow: [
      ['Is a forced layout always bad?', 'No. One is often necessary, for example to place a tooltip. Only many in a loop are the problem.'],
      ['What does this have to do with INP?', 'INP measures how fast the page reacts to a click. A long layout after the click makes it worse.'],
      ['How does it look in React?', 'Do not measure while rendering. Measure in `useLayoutEffect`, first all, then set the state once.'],
      ['Which parts affect the layout the most?', 'A very large DOM. The more elements there are, the longer every calculation takes.'],
      ['What does `contain: content` do?', 'It promises that nothing inside has an effect outside. So a change inside does not make the browser check the whole page.']
    ],
    quiz: [
      ['What is another word for layout?', 'Reflow.'],
      ['Which two properties are cheap to animate?', '`transform` and `opacity`'],
      ['Which step does `background` start with?', 'Paint.'],
      ['What forces a layout?', 'Reading a size after a change.'],
      ['How do you repair layout thrashing?', 'First read everything, then write everything.'],
      ['How long does the browser have for one picture at 60 per second?', 'About 16 milliseconds.'],
      ['Which way also saves elements: `content-visibility` or a virtual list?', 'The virtual list.']
    ],
    takeaways: [
      'Layout is expensive, paint is medium, composite is cheap.',
      'Animate `transform` and `opacity`.',
      'First read, then write.',
      'Measure with a slowed CPU.',
      'What CSS can do by itself needs no measuring.'
    ],
    figures: [
      {
        id: 'cost', viewBox: '0 0 360 150', title: 'Where does the work begin?',
        desc: 'width starts at layout. background starts at paint. transform starts at composite.',
        caption: 'The further to the right you begin, the less there is to do.',
        svg: `${B(8, 8, 108, 40, 'f-red', 'Layout')}${B(126, 8, 108, 40, 'f-yellow', 'Paint')}${B(244, 8, 108, 40, 'f-green', 'Composite')}${A('M62 96 V54')}${T(62, 114, 'width, top', 'd-bold d-mid')}${A('M180 96 V54')}${T(180, 114, 'background', 'd-bold d-mid')}${A('M298 96 V54')}${T(298, 114, 'transform', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'pipe', viewBox: '0 0 360 160', title: 'Three steps after a change',
        desc: 'Layout calculates places, paint draws, composite puts the layers together.',
        svg: frames([
          ['Something has changed. Step 1, layout: where does everything stand, and how large is it?', `${B(8, 20, 100, 60, 'f-yellow', 'Layout', 'where?')}${B(130, 20, 100, 60, 'f-grey', 'Paint')}${B(252, 20, 100, 60, 'f-grey', 'Composite')}${T(180, 120, 'x: 20, y: 60, width: 300', 'd-text d-mid')}`],
          ['Step 2, paint: draw text, colours and borders.', `${B(8, 20, 100, 60, 'f-green', 'Layout', 'where?')}${A('M108 50 H126')}${B(130, 20, 100, 60, 'f-yellow', 'Paint', 'what?')}${B(252, 20, 100, 60, 'f-grey', 'Composite')}${T(180, 120, 'blue background, white text', 'd-text d-mid')}`],
          ['Step 3, composite: put the finished layers on top of each other. Now you see it.', `${B(8, 20, 100, 60, 'f-green', 'Layout', 'where?')}${A('M108 50 H126')}${B(130, 20, 100, 60, 'f-green', 'Paint', 'what?')}${A('M230 50 H248')}${B(252, 20, 100, 60, 'f-yellow', 'Composite', 'together')}${T(180, 120, 'page + menu + dialog', 'd-text d-mid')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Where does the work begin?',
        intro: 'Choose a property. Which steps are necessary?',
        markup: `<div class="demo-controls"><label>Change <select class="pr-s"><option value="0">width</option><option value="0">font-size</option><option value="0">top</option><option value="1">background-color</option><option value="1">box-shadow</option><option value="2">transform (running animation)</option><option value="2">opacity (running animation)</option></select></label></div><div class="demo-stage"><p>Layout: <b class="pr-a"></b></p><p>Paint: <b class="pr-b"></b></p><p>Composite: <b class="pr-c"></b></p></div><p class="demo-readout pr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const v = +$('.pr-s').value; $('.pr-a').textContent = v < 1 ? 'yes' : 'skipped'; $('.pr-b').textContent = v < 2 ? 'yes' : 'skipped'; $('.pr-c').textContent = 'yes'; G.put($('.pr-r'), $('.pr-s').selectedOptions[0].textContent + ': ' + ['Everything again. Neighbours can move, too.', 'The place stays the same, only the pixels are new.', 'The finished picture is only moved or made transparent.'][v]); }
          $('.pr-s').addEventListener('change', draw); draw();
        },
        read: 'For something that changes 60 times per second, this makes the difference.'
      },
      {
        title: 'Read and write',
        intro: 'Press the buttons in any order. The counter shows how often the browser has to calculate.',
        markup: `<div class="demo-controls"><button type="button" class="lt-w">Write a style</button><button type="button" class="lt-r">Read a size</button><button type="button" class="lt-x">From the beginning</button></div><div class="demo-stage"><p>Calculations: <b class="lt-n">0</b></p><p class="lt-l"></p></div><p class="demo-readout lt-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let dirty = false, n = 0, log = [];
          function show(t) { $('.lt-n').textContent = n; $('.lt-l').textContent = log.slice(-12).join(' '); G.put($('.lt-o'), t); }
          $('.lt-w').addEventListener('click', () => { dirty = true; log.push('W'); show('Written. The browser waits with the calculation.'); });
          $('.lt-r').addEventListener('click', () => { log.push('R'); if (dirty) { n++; dirty = false; show('Something was changed before, so it must calculate now.'); } else show('Nothing has changed. The answer is ready.'); });
          $('.lt-x').addEventListener('click', () => { dirty = false; n = 0; log = []; show('Try W R W R W R, and then W W W R.'); }); show('Try W R W R W R, and then W W W R.');
        },
        read: 'The same number of steps, but only the order decides how expensive it is.'
      }
    ],
    prereqs: [['page-load', 'how a page is built'], ['event-loop', 'why only one thing runs at a time'], ['box-model', 'what a width consists of']],
    related: ['uselayouteffect-tooltip-flicker', 'inp-5000-filter-optimization', 'catalog-5000-dom-gpu-heap', 'critical-rendering-path', 'gpu-layers-will-change-containment'],
    staff: [
      'The tools have limits: 30 ms for the insight, 50 ms for long animation frames. Count layouts instead.',
      'Animate only inside `prefers-reduced-motion: no-preference`, and offer a way to stop endless movement.',
      'Containment is a contract. Put it into shared components, and measure whether it helps.',
      'Decide by the budget of the frame.'
    ],
    sources: [
      ['web.dev: Rendering performance', 'https://web.dev/articles/rendering-performance'],
      ['web.dev: Avoid large, complex layouts and layout thrashing', 'https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing'],
      ['Chrome for Developers: Forced reflow (performance insight)', 'https://developer.chrome.com/docs/performance/insights/forced-reflow'],
      ['Chrome for Developers: Performance panel, features reference', 'https://developer.chrome.com/docs/devtools/performance/reference'],
      ['Chrome for Developers: Long Animation Frames API', 'https://developer.chrome.com/docs/web-platform/long-animation-frames'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Web Platform Status: scroll-driven animations', 'https://webstatus.dev/features/scroll-driven-animations'],
      ['W3C: Understanding 2.2.2 Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html']
    ],
    portal: {
      good: ['Style, layout (reflow), paint, composite: a change is cheap if it skips steps. `top` needs layout, a colour only paint, a running `transform` animation only the compositor, which goes on while the main thread is blocked.', 'Layout thrashing is reading a size right after writing a style, in a loop. Read everything first, then write. Look for forced reflows in the Performance panel with a slowed CPU.'],
      code: { lang: 'js', tags: ['css', 'performance', 'layout thrashing'], src: "function equalHeight(cards) {\n  const heights = cards.map(card => card.offsetHeight);   // all reads\n  const highest = Math.max(...heights);\n  for (const card of cards) {\n    card.style.minHeight = highest + 'px';                // then all writes\n  }\n}" }
    }
  });
})();
