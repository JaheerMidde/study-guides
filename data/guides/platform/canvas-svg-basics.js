(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');

  registerGuide('canvas-svg-basics', {
    schema: 3,
    id: 'canvas-svg-basics',
    track: 'platform',
    order: 6,
    level: 'Easy',
    title: 'Canvas and SVG: two ways to draw in the browser, and how to choose',
    concepts: ['browser-apis', 'graphics', 'performance', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can draw simple shapes with SVG and with canvas, explain the difference between them, keep canvas sharp on high-resolution screens, and choose the right one for charts, icons or games.',
    ask: ['What is the difference between **SVG** and **canvas**?', 'Why does a canvas look blurry on a phone, and how do you fix it?', 'How do you make a chart drawn with either one accessible?', 'When do you choose which?'],
    plain: 'I need to draw a chart, a signature pad or a small game. Should I use SVG or canvas, and what is the difference?',
    start: {
      know: 'You know HTML, CSS and DOM events.',
      need: 'Remember one sentence: **SVG keeps a list of shapes, canvas keeps only pixels.** Nearly every difference between them follows from that.'
    },
    words: [
      ['SVG', 'Scalable Vector Graphics: shapes written as elements, such as `<circle>` and `<path>`, that live in the DOM.'],
      ['Canvas', 'A `<canvas>` element is a box of pixels. You draw on it with JavaScript, and the browser forgets the shapes once they are painted.'],
      ['viewBox', 'The coordinate system of an SVG. It lets the drawing scale to any size and stay sharp.'],
      ['Drawing context', 'The object from `canvas.getContext(\'2d\')` that has all the drawing methods.'],
      ['Device pixel ratio', '`window.devicePixelRatio`: how many real screen pixels make one CSS pixel. It is 2 or 3 on many phones.'],
      ['Hit testing', 'Finding which shape the user clicked. SVG does it for you, canvas does not.']
    ],
    big: [
      { figure: 'compare' },
      { table: { title: 'SVG or canvas?', head: ['', 'SVG', 'Canvas'], rows: [['What it keeps', 'a tree of shapes', 'pixels only'], ['Click on one shape', 'normal DOM events', 'you work it out yourself'], ['Style with CSS', 'yes', 'no'], ['Thousands of moving things', 'slow', 'fast'], ['Screen readers', 'can read titles and text', 'see nothing by default'], ['Scaling', 'sharp at any size', 'redraw at the new size']] } }
    ],
    lesson: [
      {
        title: 'SVG: shapes in the DOM',
        body: [
          { word: ['SVG', 'You write shapes as markup. Each one is an element, so you can style it with CSS, listen for clicks on it, and change its attributes later.'] },
          { word: ['viewBox', '`viewBox="0 0 100 100"` says "my drawing is 100 by 100 units". Give the SVG any width in CSS, and the drawing scales to fit.'] },
          { play: { id: 'svg', title: 'Try it: an SVG bar chart', height: 200, task: 'Change the third bar\'s height to 80. Then add `:hover { opacity: .6 }` to the CSS.', html: "<style>\n  svg { width: 100%; max-width: 320px; }\n  rect { fill: steelblue; }\n</style>\n<svg viewBox=\"0 0 120 100\" role=\"img\" aria-labelledby=\"t\">\n  <title id=\"t\">Sales per month: 40, 70 and 55</title>\n  <rect x=\"10\" y=\"60\" width=\"25\" height=\"40\"/>\n  <rect x=\"45\" y=\"30\" width=\"25\" height=\"70\"/>\n  <rect x=\"80\" y=\"45\" width=\"25\" height=\"55\"/>\n</svg>" } },
          'The y axis points **down**: y=0 is the top. That is why a taller bar has a smaller `y`.',
          { think: { q: 'Why does the SVG stay sharp when you zoom the page to 300 percent?', a: 'The browser draws the shapes again at the new size from their numbers. Nothing is stored as pixels.' } }
        ]
      },
      {
        title: 'Canvas: paint and forget',
        body: [
          { word: ['Canvas', 'You get a drawing surface and paint on it step by step. After `fillRect`, the canvas holds coloured pixels, not a rectangle object.'] },
          { word: ['Drawing context', 'Set a style, then draw: `ctx.fillStyle = \'tomato\'; ctx.fillRect(x, y, w, h);`. Paths use `beginPath`, `moveTo`, `lineTo`, `arc` and then `fill` or `stroke`.'] },
          { play: { id: 'canvas', run: true, height: 220, title: 'Try it: draw and animate on a canvas', task: 'Make the ball twice as fast. Then remove `clearRect` and watch what happens.', html: "<canvas id=\"c\" width=\"300\" height=\"150\" style=\"border:1px solid #999\"></canvas>\n<script>\n  const ctx = document.getElementById('c').getContext('2d');\n  let x = 20, dx = 2;\n  function frame() {\n    ctx.clearRect(0, 0, 300, 150);          // wipe the last picture\n    ctx.fillStyle = 'tomato';\n    ctx.beginPath();\n    ctx.arc(x, 75, 15, 0, Math.PI * 2);\n    ctx.fill();\n    x += dx;\n    if (x > 285 || x < 15) dx = -dx;\n    requestAnimationFrame(frame);\n  }\n  frame();\n</script>" } },
          'To move something, you clear the canvas and draw everything again, about 60 times a second, with `requestAnimationFrame`.',
          { think: { q: 'Without `clearRect`, the ball leaves a trail. Why?', a: 'The canvas keeps every pixel you painted. Nothing knows that the old ball was a separate thing, so it stays until you paint over it.' } }
        ]
      },
      {
        title: 'Sharp canvas on high-resolution screens',
        body: [
          { word: ['Device pixel ratio', 'On a phone with a ratio of 3, a 300 by 150 canvas is stretched over 900 by 450 real pixels, so it looks blurry.'] },
          { code: { label: 'make the canvas sharp', lang: 'js', src: "function setup(canvas, cssWidth, cssHeight) {\n  const ratio = window.devicePixelRatio || 1;\n  canvas.width = cssWidth * ratio;          // real pixels\n  canvas.height = cssHeight * ratio;\n  canvas.style.width = cssWidth + 'px';     // size on the page\n  canvas.style.height = cssHeight + 'px';\n  const ctx = canvas.getContext('2d');\n  ctx.scale(ratio, ratio);                  // keep drawing in CSS pixels\n  return ctx;\n}", notes: ['The `width` and `height` **attributes** set the number of pixels. CSS only sets the size on screen.', 'After `scale`, your drawing code can keep using CSS pixel numbers.'] } },
          { figure: 'ratio' },
          { think: { q: 'Why not simply set the canvas size in CSS to make it bigger?', a: 'CSS stretches the same pixels, which makes them blurry. The attributes must grow to add real pixels.' } }
        ]
      },
      {
        title: 'Clicks and accessibility',
        body: [
          { word: ['Hit testing', 'In SVG, each shape gets its own `click` event. In canvas you get one click for the whole box and must check the position against your own list of shapes.'] },
          { play: { id: 'hit', title: 'Try it: hit testing by hand', task: 'Add a third circle and click at its centre.', js: "const shapes = [\n  { name: 'red dot', x: 50, y: 50, r: 20 },\n  { name: 'blue dot', x: 120, y: 60, r: 30 }\n];\n\nfunction hit(px, py) {\n  // Check from the top shape down, so the one drawn last wins.\n  for (let i = shapes.length - 1; i >= 0; i--) {\n    const s = shapes[i];\n    if ((px - s.x) ** 2 + (py - s.y) ** 2 <= s.r ** 2) return s.name;\n  }\n  return 'nothing';\n}\n\nconsole.log(hit(55, 45));\nconsole.log(hit(120, 85));\nconsole.log(hit(200, 10));" } },
          'Screen readers cannot see canvas pixels. Give a chart a text equivalent: a heading, a short summary, and the numbers in a table next to it or inside the canvas element as fallback content.',
          { think: { q: 'An SVG icon inside a button already has a text label. What should the icon get?', a: '`aria-hidden="true"`, so it is not read twice. The button\'s text is the name.' } }
        ]
      },
      {
        title: 'Choosing',
        body: [
          { list: ['**Icons and logos:** SVG. Sharp, small, styled with `currentColor`.', '**Charts with tens or hundreds of points:** SVG. Tooltips and clicks come free.', '**Thousands of points, heat maps, games, signature pads:** canvas. One surface is cheap to repaint.', '**3D or millions of points:** WebGL or WebGPU, often through a library.'] },
          { think: { q: 'A live chart shows 50,000 points and updates every second. SVG or canvas?', a: 'Canvas. Fifty thousand SVG elements make the DOM heavy, and each update must change them all.' } }
        ]
      }
    ],
    deeper: [
      { title: 'OffscreenCanvas', body: [
        'A canvas can hand its drawing to a Web Worker with `transferControlToOffscreen()`, so heavy drawing does not block the main thread.'
      ] },
      { title: 'SVG paths', body: [
        'The `d` attribute of `<path>` is a small language: `M` moves, `L` draws a line, `C` draws a curve, `Z` closes the shape. Icon libraries are mostly paths.'
      ] }
    ],
    walk: [
      'A signature pad: canvas fits, because it collects many small lines and never needs to click on one of them.',
      { code: { label: 'signature.js', lang: 'js', src: "const canvas = document.querySelector('canvas');\nconst ctx = setup(canvas, 320, 160);\nlet drawing = false;\n\ncanvas.addEventListener('pointerdown', e => {\n  drawing = true;\n  canvas.setPointerCapture(e.pointerId);\n  ctx.beginPath();\n  ctx.moveTo(e.offsetX, e.offsetY);\n});\ncanvas.addEventListener('pointermove', e => {\n  if (!drawing) return;\n  ctx.lineTo(e.offsetX, e.offsetY);\n  ctx.stroke();\n});\ncanvas.addEventListener('pointerup', () => { drawing = false; });\n\nconst image = () => canvas.toDataURL('image/png');", notes: ['**Pointer events** work for mouse, pen and touch with one set of code.', '**`setPointerCapture`** keeps the line going when the finger leaves the box for a moment.', 'Add `touch-action: none` in CSS, so the page does not scroll while signing.'] } }
    ],
    mistakes: [
      { wrong: 'Sizing a canvas only with CSS.', right: 'Set the width and height attributes, multiplied by devicePixelRatio, and scale the context.' },
      { wrong: 'Expecting a click event per shape on canvas.', right: 'Do hit testing yourself, or use SVG.' },
      { wrong: 'A chart in canvas with no text for screen readers.', right: 'Add a summary and the data as a table or fallback content.' },
      { wrong: 'Thousands of animated SVG elements.', right: 'Use canvas when the number of moving things is large.' },
      { wrong: 'Forgetting that y grows downwards.', right: 'In both SVG and canvas, y=0 is the top edge.' }
    ],
    say: [
      'SVG is a tree of shapes in the DOM: it scales sharply, can be styled with CSS, gets events per shape and can carry titles for screen readers. Canvas is a pixel surface that I paint with JavaScript and that forgets the shapes, so I redraw for every change and do hit testing myself.',
      'For a sharp canvas I set its width and height attributes to the CSS size times devicePixelRatio and scale the context.',
      'I choose SVG for icons and charts with up to a few hundred points, and canvas for thousands of points, games and signature pads, with WebGL beyond that. In both cases I give charts a text equivalent.'
    ],
    follow: [
      ['How do you export a canvas as an image?', '`canvas.toDataURL(\'image/png\')` or `canvas.toBlob(callback)`.'],
      ['Can CSS change the colour of an SVG icon?', 'Yes, if the icon uses `fill="currentColor"` and is inline, it takes the text colour.'],
      ['Why is inline SVG better than an `<img src="icon.svg">` for icons?', 'Inline SVG can be styled with CSS and reacts to `currentColor`. An image cannot be styled from outside.'],
      ['How do you animate on canvas smoothly?', 'Draw in a `requestAnimationFrame` callback and move things by the time passed, not by a fixed step.']
    ],
    quiz: [
      ['Which one keeps a tree of shapes?', 'SVG.'],
      ['How do you get the drawing methods of a canvas?', '`canvas.getContext(\'2d\')`.'],
      ['Why is a canvas blurry on a phone?', 'Its pixel size is too small for the device pixel ratio.'],
      ['Does canvas give click events per shape?', 'No. You do hit testing yourself.'],
      ['Which one fits a game with 5,000 moving sprites?', 'Canvas.'],
      ['What does `viewBox` do?', 'It sets the drawing\'s own coordinates, so it scales to any size.']
    ],
    takeaways: [
      'SVG keeps shapes, canvas keeps pixels.',
      'SVG: CSS, events per shape, sharp at any size.',
      'Canvas: fast for many things, redraw every frame, hit test yourself.',
      'Scale canvas by devicePixelRatio to keep it sharp.',
      'Give every chart a text equivalent.'
    ],
    figures: [
      {
        id: 'compare', viewBox: '0 0 360 160', title: 'Shapes or pixels',
        desc: 'Left: an SVG with three shape elements in a tree. Right: a canvas that holds only a grid of pixels after drawing.',
        caption: 'After drawing, SVG still knows its shapes. Canvas does not.',
        svg: `${B(10, 20, 160, 110, 'f-blue', 'SVG')}${T(90, 82, '&lt;circle&gt; &lt;rect&gt;', 'd-dim d-small d-mid')}${T(90, 102, '&lt;path&gt;: in the DOM', 'd-dim d-small d-mid')}${B(190, 20, 160, 110, 'f-green', 'canvas')}${T(270, 82, 'pixels only', 'd-dim d-small d-mid')}${T(270, 102, 'shapes are forgotten', 'd-dim d-small d-mid')}${T(180, 152, 'one sentence explains most differences', 'd-dim d-small d-mid')}`
      },
      {
        id: 'ratio', viewBox: '0 0 360 130', title: 'Device pixel ratio',
        desc: 'A 300 by 150 canvas on a screen with ratio 3 covers 900 by 450 real pixels. Setting the attributes to 900 by 450 fills them.',
        caption: 'More real pixels, same size on the page.',
        svg: `${B(10, 30, 150, 64, 'f-red', '300 x 150', 'stretched: blurry')}${B(200, 30, 150, 64, 'f-green', '900 x 450', 'scaled: sharp')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['dom-events', 'DOM events'], ['html-basics', 'HTML elements']],
    related: ['web-workers-offscreencanvas', 'design-realtime-dashboard', 'reflow-repaint-composite', 'aria-roles-names'],
    staff: [
      'Pick one chart library per product and keep accessibility in its contract.',
      'Measure frame times before moving a chart from SVG to canvas.',
      'Keep icons as inline SVG with currentColor in the design system.'
    ],
    sources: [
      ['MDN: Canvas tutorial', 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial'],
      ['MDN: SVG tutorials', 'https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials'],
      ['MDN: Window.devicePixelRatio', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio'],
      ['MDN: Pointer events', 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events']
    ],
    portal: {
      good: ['SVG is a DOM tree of shapes: CSS, events per shape, sharp scaling, titles for screen readers. Canvas is a pixel surface: redraw each frame, hit test yourself, fast for thousands of things.', 'Scale canvas by devicePixelRatio (attributes x ratio, ctx.scale). SVG for icons and small charts, canvas for big data, games and signature pads, WebGL beyond.'],
      code: { lang: 'js', tags: ['canvas', 'svg', 'graphics'], src: "const r = devicePixelRatio;\ncanvas.width = 300 * r; canvas.height = 150 * r;\nctx.scale(r, r);" }
    }
  });
})();
