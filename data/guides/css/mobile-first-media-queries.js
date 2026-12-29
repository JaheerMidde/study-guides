(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('mobile-first-media-queries', {
    schema: 3,
    id: 'mobile-first-media-queries',
    track: 'css',
    order: 6,
    level: 'Easy',
    title: 'Mobile-first media queries and the viewport meta tag',
    concepts: ['css', 'responsive design', 'media queries', 'viewport', 'mobile first'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a page that looks right on a phone and on a large screen, and explain why you begin with the phone.',
    ask: ['What does `<meta name="viewport" content="width=device-width, initial-scale=1">` do, and what happens **without** it?', 'What does **mobile-first** mean in CSS, and why use `min-width`?', 'How do you pick **breakpoints**?', 'What else should a page respect: **zoom**, touch, motion, colour scheme?'],
    plain: 'How do I write one page that fits on every screen?',
    start: {
      know: 'You know flexbox and grid a little.',
      need: 'While you read, make your browser window narrow now and then, on any website. Watch at which width something changes. That is a media query at work.'
    },
    words: [
      ['Viewport', 'The visible part of the page.'], ['CSS pixel', 'The pixel in which you write. It can contain several real ones.'], ['Media query', 'CSS that applies only under a condition, such as a certain width.'], ['Breakpoint', 'The width at which the layout changes.'], ['Mobile-first', 'First write the narrow layout, then add things for wider screens.'], ['Responsive', 'The page adapts to the screen.'], ['Container query', 'Asks for the width of a parent and not of the window.'], ['clamp()', 'A size with a smallest and a largest value.'],
      ['Print styles', 'CSS that applies only when the page is printed or saved as a PDF.']
    ],
    big: [
      'You need two things. One line in the HTML, so that the phone tells the truth about its width:',
      { code: { label: 'in the head', lang: 'html', src: '<meta name="viewport" content="width=device-width, initial-scale=1">' } },
      'And CSS that begins small and **adds** something when there is more space:',
      { figure: 'grow' },
      'The narrow layout is the simplest one: everything below each other. This is what the browser does by itself. So mobile-first means less work and not more.'
    ],
    lesson: [
      {
        title: 'The line for the phone',
        body: [
          { word: ['Viewport', 'On a computer it is as wide as the window.'] },
          'On a phone it is different. The first smartphones had to show pages that were made for computers. So they pretend to be about **980 pixels** wide, and make everything smaller. The result: tiny text, and you have to zoom.',
          { figure: 'viewport' },
          { lines: { lang: 'html', rows: [
            ['width=device-width', 'Use your real width, for example 390 pixels.'],
            ['initial-scale=1', 'Do not make anything smaller at the beginning.']
          ] } },
          { word: ['CSS pixel', 'A modern phone has about 1200 real pixels side by side. But it reports 390, because three real ones form one CSS pixel. You always calculate with the CSS pixels.'] },
          { think: { q: 'Your media queries work on the computer when you make the window narrow. On the real phone they do nothing. What is missing?', a: 'The viewport line. Without it the phone reports about 980 pixels, so your rules for small screens never apply.' } }
        ]
      },
      {
        title: 'The first media query',
        body: [
          { word: ['Media query', 'An "if" in CSS.'] },
          { word: ['Breakpoint', 'Here it is 600 pixels.'] },
          { lines: { lang: 'css', rows: [
            ['.cards { display: grid; gap: 16px; }', 'Applies always. One column.'],
            ['@media (min-width: 600px) {', 'If the window is **at least** 600 wide:'],
            ['  .cards { grid-template-columns: 1fr 1fr; }', 'two columns. The rest stays as it was.'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          'Modern browsers also understand a shorter form: `@media (width >= 600px)`. It means the same.',
          { think: { q: 'Is a rule in a media query stronger than one outside?', a: 'No. The strength of the selector stays the same. That is why media queries stand **below** the normal rules: with equal strength, the later one wins.' } }
        ]
      },
      {
        title: 'Why mobile-first?',
        body: [
          { word: ['Mobile-first', 'The basic rules are for narrow screens. `min-width` adds something.'] },
          'Compare both ways:',
          { code: { label: 'desktop-first: take away again', lang: 'css', src: ".page { display: grid; grid-template-columns: 240px 1fr; }\n.menu { position: sticky; top: 0; }\n\n@media (max-width: 599px) {\n  .page { display: block; }\n  .menu { position: static; }\n}" } },
          { code: { label: 'mobile-first: only add', lang: 'css', src: "@media (min-width: 600px) {\n  .page { display: grid; grid-template-columns: 240px 1fr; }\n  .menu { position: sticky; top: 0; }\n}" } },
          'The second one is shorter, because the browser already does the narrow layout by itself. In the first one you write rules and take them back again.',
          { think: { q: 'Does mobile-first mean that the phone is more important?', a: 'No. It is about the order in which you write. But it also helps with thinking: on a small screen you must decide what is really important.' } }
        ]
      },
      {
        title: 'Finding breakpoints',
        body: [
          'Do not think of devices ("iPhone", "iPad"). There are hundreds of widths. Think of your **content**:',
          { ordered: ['Begin with a narrow window, about 320 pixels.', 'Make it wider slowly.', 'As soon as it looks bad, for example lines that are too long, set a breakpoint **there**.', 'Usually two or three are enough.'] },
          'Write them in `em` rather than in pixels: `@media (min-width: 40em)`. 1em is 16 pixels here. If somebody has set a larger font in their browser, the layout changes later and has enough space for it.',
          'And often you need no breakpoint at all:',
          { lines: { lang: 'css', rows: [
            ['grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));', 'As many columns as fit.'],
            ['max-width: 65ch;', 'Lines are never longer than about 65 letters.'],
            ['display: flex; flex-wrap: wrap;', 'What does not fit goes into the next line.']
          ] } },
          { think: { q: 'Which width must a page support at least?', a: '320 pixels without scrolling sideways. This is also the width that remains when somebody zooms a window of 1280 to 400%.' } }
        ]
      },
      {
        title: 'Sizes that grow along',
        body: [
          { word: ['Responsive', 'Not only the layout but also texts and pictures.'] },
          { word: ['clamp()', 'Three values: smallest, wished, largest.'] },
          { lines: { lang: 'css', rows: [
            ['font-size: clamp(1.5rem, 1rem + 2vw, 3rem);', 'Never smaller than 1.5rem, never larger than 3rem. In between it grows with the window.'],
            ['img { max-width: 100%; height: auto; }', 'A picture never sticks out, and keeps its proportions.'],
            ['min-height: 100svh;', 'As high as the visible area. With `100vh`, the address bar of the phone would cover the bottom part.']
          ] } },
          { play: { id: 'fluid', title: 'Try it: a picture that is too wide', height: 170, task: 'The box is as wide as a phone. The picture sticks out. Repair it with one rule.', html: "<style>\n  .phone { width: 200px; border: 2px solid gray; padding: 8px; }\n  .picture { background: lightblue; height: 60px; width: 300px; }\n</style>\n\n<div class=\"phone\">\n  <p>Text</p>\n  <div class=\"picture\"></div>\n</div>", solution: "<style>\n  .phone { width: 200px; border: 2px solid gray; padding: 8px; }\n  .picture { background: lightblue; height: 60px; width: 300px; max-width: 100%; }\n</style>\n\n<div class=\"phone\">\n  <p>Text</p>\n  <div class=\"picture\"></div>\n</div>" } },
          { think: { q: 'Why `1rem + 2vw` and not only `4vw`?', a: 'A size only in `vw` does not grow when the user zooms or sets a larger font. The part in `rem` does.' } }
        ]
      },
      {
        title: 'More than the width',
        body: [
          'Media queries can also ask what the user has and wants:',
          { table: { title: 'Useful questions', head: ['Query', 'Meaning'], rows: [['`(hover: hover)`', 'Is there a mouse? Only then use hover effects.'], ['`(pointer: coarse)`', 'A finger: make buttons larger, about 44 pixels'], ['`(prefers-reduced-motion: reduce)`', 'The user wants fewer animations'], ['`(prefers-color-scheme: dark)`', 'The user has chosen dark mode']] } },
          { callout: { kind: 'warn', title: 'Never forbid zooming', paras: ['`user-scalable=no` or `maximum-scale=1` in the viewport line prevents people with weak eyes from reading your page.'] } },
          { word: ['Container query', 'A card should adapt to **its place** and not to the window. In a narrow sidebar it needs the narrow layout, also on a large screen.'] },
          { lines: { lang: 'css', rows: [
            ['.place { container-type: inline-size; }', 'The parent says: my width may be asked for.'],
            ['@container (min-width: 400px) {', 'If the **parent** is at least 400 wide:'],
            ['  .card { display: flex; }', 'picture and text next to each other.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'A tooltip appears only with `:hover`. What happens on a phone?', a: 'There is no real hover there. The user never sees the content, or it stays open after a tap. Important things must be reachable without hover.' } }
        ]
      },
      {
        title: 'On paper: print styles',
        body: [
          'People still print pages: a ticket, an invoice, a recipe. Or they choose "Save as PDF", which is the same for the browser. Without a line of CSS, they get menus, cookie banners and white text on white paper.',
          { word: ['Print styles', 'Everything in `@media print` applies only for printing. The screen does not notice it.'] },
          { lines: { title: 'What belongs in it', lang: 'css', rows: [
            ['@media print {', 'Only on paper.'],
            ['  nav, .banner, .chat, video { display: none; }', 'Nobody can click on paper.'],
            ['  body { color: black; background: white; font-size: 11pt; }', 'Browsers leave out background colours. White text would then be invisible.'],
            ['  a[href^="http"]::after { content: " (" attr(href) ")"; }', 'Write the address behind the link. On paper one cannot click.'],
            ['  .invoice-row { break-inside: avoid; }', 'Do not cut this row in the middle at the end of a page.'],
            ['  h2 { break-after: avoid; }', 'A heading must not stand alone at the bottom.'],
            ['  thead { display: table-header-group; }', 'Repeat the head of a table on every page.'],
            ['}', 'The end.'],
            ['@page { margin: 2cm; }', 'The edge of the paper. Stands outside of the media query.']
          ] } },
          'You do not need any paper for testing. Open DevTools, then "Rendering", and choose "print" under "Emulate CSS media type". Or press Ctrl + P and look at the preview.',
          'If a colour is really important, for example in a chart, write `print-color-adjust: exact` on this element. Otherwise the browser saves ink and leaves it out.',
          { think: { q: 'A page is printed, and the second half of the list is missing. What is the reason?', a: 'The list lies in a box with a fixed height and `overflow: auto`. Paper cannot scroll. Set `height: auto; overflow: visible` for printing. A virtual list needs a page of its own for printing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Pictures in the right size', body: [
        'With `srcset` and `sizes`, you offer several files, and the browser chooses. So a phone does not load a picture of 2000 pixels.'
      ] },
      { title: 'Phones with a notch', body: [
        'With `viewport-fit=cover`, the page goes to the edge. Then use `padding: env(safe-area-inset-bottom)`, so that a button does not lie under the bar of the phone.'
      ] },
      { title: 'Tables', body: [
        'A wide table may scroll sideways, but only the table and not the page: put it into a `<div>` with `overflow-x: auto`.'
      ] },
      { title: 'How to test', body: [
        { list: ['The device toolbar in DevTools shows different widths.', 'Zoom to 200% and 400%.', 'Switch on dark mode and reduced motion in DevTools under "Rendering".', 'At the end, take a real phone in your hand. The toolbar does not show the keyboard and your thumb.'] }
      ] }
    ],
    walk: [
      'A complete small stylesheet, mobile-first:',
      { code: { label: 'styles.css', lang: 'css', src: "/* 1. for everybody */\nbody { font-size: 1rem; line-height: 1.5; padding: 16px; }\nimg  { max-width: 100%; height: auto; }\nh1   { font-size: clamp(1.5rem, 1rem + 2vw, 3rem); }\n\n.button { min-height: 44px; padding: 0 16px; }\n\n/* 2. from about 640px: menu beside the content */\n@media (min-width: 40em) {\n  .page { display: grid; grid-template-columns: 200px 1fr; gap: 24px; }\n}\n\n/* 3. only with a mouse */\n@media (hover: hover) {\n  .button:hover { background: #ddd; }\n}\n\n/* 4. respect wishes */\n@media (prefers-reduced-motion: reduce) {\n  * { animation: none !important; transition: none !important; }\n}", notes: [
        '**Part 1** is already a complete page for the phone.',
        '**Part 2** only adds. If this part were missing, the page would still work.',
        '**Part 3**: with a finger, hover effects would stay on after tapping.',
        '**Part 4** is one of the few good places for `!important`.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'No viewport line in the HTML.', right: 'The phone pretends to be 980 pixels wide. Always add the line.' },
      { wrong: 'A breakpoint for each device.', right: 'Set it where your content looks bad.' },
      { wrong: '`user-scalable=no`, so that the layout does not break.', right: 'You lock people out. Let everybody zoom.' },
      { wrong: 'Media queries at the top of the file.', right: 'The normal rules after them would overwrite them. Put them below.' },
      { wrong: 'Fixed widths such as `width: 600px`.', right: 'Use `max-width: 600px`. Then the box can get narrower.' },
      { wrong: 'Never testing an invoice in the print preview.', right: 'Hide the menu, black on white, and avoid breaks inside rows.' }
    ],
    say: [
      'The viewport line tells the phone to use its real width. Without it, it lays the page out about 980 pixels wide and makes everything small, and my queries for narrow screens never apply.',
      'Mobile-first means that the basic rules are for the narrow screen, and min-width adds the rest. The narrow layout is what the browser does anyway, so I have less code and nothing to take back.',
      'I set breakpoints where the content looks bad, not for devices, and in em. I also use auto-fit and clamp, container queries for components, and I respect zoom, reduced motion and dark mode.'
    ],
    follow: [
      ['When do you use a container query and not a media query?', 'When a component is used in places of different width. For the layout of the whole page I use media queries.'],
      ['Why `em` in media queries?', 'It follows the font size that the user has set in the browser. So large text gets enough space.'],
      ['Why is `100vh` a problem on phones?', 'It counts the area without the address bar. As long as the bar is there, the lower part is covered. `100svh` or `100dvh` helps.'],
      ['Do you have to load less on a phone?', 'CSS does not change what is loaded: a hidden picture is often still loaded. Use `srcset` and `loading="lazy"`.'],
      ['What do you change for printing?', 'I hide everything one can click, take black on white, write out the addresses of links, avoid breaks in rows, and let boxes with their own scrolling show everything.']
    ],
    quiz: [
      ['How wide does a phone pretend to be without the viewport line?', 'About 980 pixels.'],
      ['Which query belongs to mobile-first: `min-width` or `max-width`?', '`min-width`.'],
      ['How do you prevent a picture from sticking out?', '`max-width: 100%; height: auto;`'],
      ['Where do you set a breakpoint?', 'Where the content begins to look bad.'],
      ['What does `clamp(1rem, 4vw, 2rem)` mean?', 'It grows with the window, but stays between 1rem and 2rem.'],
      ['How do you ask whether somebody wants less animation?', '`@media (prefers-reduced-motion: reduce)`.'],
      ['Which rule prevents a page break in the middle of a row?', '`break-inside: avoid`.']
    ],
    takeaways: [
      'Never forget the viewport line.',
      'First the narrow layout, then add with `min-width`.',
      'Breakpoints follow the content, not the device.',
      'Often `auto-fit`, `wrap` and `clamp()` are enough without a query.',
      'Respect zoom, fingers, reduced motion and dark mode.'
    ],
    figures: [
      {
        id: 'grow', viewBox: '0 0 360 200', title: 'Begin small, then add',
        desc: 'Three screens. Narrow: one column. From 600: two columns. From 1000: three columns.',
        caption: 'Each step only adds something.',
        svg: `<rect class="f-grey" x="6" y="8" width="64" height="150" rx="8"/>${[0, 1, 2].map(i => B(14, 18 + i * 46, 48, 38, 'f-blue')).join('')}<rect class="f-grey" x="88" y="8" width="112" height="150" rx="8"/>${[0, 1, 2, 3].map(i => B(97 + (i % 2) * 48, 18 + Math.floor(i / 2) * 46, 44, 38, 'f-yellow')).join('')}<rect class="f-grey" x="218" y="8" width="136" height="150" rx="8"/>${[0, 1, 2].map(i => B(226 + i * 41, 18, 37, 38, 'f-green')).join('')}${T(38, 182, 'always', 'd-dim d-small d-mid')}${T(144, 182, 'from 600px', 'd-dim d-small d-mid')}${T(286, 182, 'from 1000px', 'd-dim d-small d-mid')}`
      },
      {
        id: 'viewport', viewBox: '0 0 360 210', title: 'With and without the viewport line',
        desc: 'Left without: the page is laid out 980 wide and made small, the text is tiny. Right with: 390 wide, the text is readable.',
        caption: 'The same phone, the same page. Only one line is different.',
        svg: `<rect class="f-red" x="36" y="8" width="100" height="160" rx="12"/>${[0, 1, 2].map(i => `<rect class="f-grey" x="${44 + i * 29}" y="20" width="26" height="18" rx="2"/>`).join('')}${T(86, 62, 'tiny text', 'd-dim d-small d-mid')}${T(86, 192, 'without: 980', 'd-text d-mid')}<rect class="f-green" x="224" y="8" width="100" height="160" rx="12"/>${B(234, 20, 80, 40, 'f-grey', 'Title')}${B(234, 68, 80, 40, 'f-grey', 'Text')}${B(234, 116, 80, 40, 'f-grey', 'Button')}${T(274, 192, 'with: 390', 'd-text d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Change the width of the window',
        intro: 'This page has two breakpoints: 300 and 480 pixels (so that it fits here). Move the slider.',
        markup: `<div class="demo-controls"><label>Width <input type="range" class="mq-w" min="200" max="560" value="220"> <span class="mq-v"></span></label></div><div class="demo-stage"><div class="mq-o"><div class="mq-p"><span>1</span><span>2</span><span>3</span></div></div></div><p class="demo-readout mq-r" aria-live="polite"></p>`,
        css: '.mq-o{overflow-x:auto}.mq-p{display:grid;gap:8px;border:2px solid var(--line);border-radius:8px;padding:8px;box-sizing:border-box}.mq-p span{background:color-mix(in srgb,var(--accent) 35%,transparent);border-radius:6px;padding:14px;text-align:center}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const w = +$('.mq-w').value, n = w >= 480 ? 3 : w >= 300 ? 2 : 1; $('.mq-v').textContent = w + 'px';
            $('.mq-p').style.width = w + 'px'; $('.mq-p').style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
            G.put($('.mq-r'), n === 1 ? 'Only the basic rules apply: one column.' : n === 2 ? '(min-width: 300px) applies too: two columns.' : 'Both queries apply. The later one wins: three columns.');
          }
          $('.mq-w').addEventListener('input', draw); draw();
        },
        read: 'At 500 pixels, **both** queries are true. That is why the one with the larger number must stand further down.'
      },
      {
        title: 'What does your device say?',
        intro: 'These are the real answers of your browser right now. Change the window or the settings of your system.',
        markup: `<div class="demo-stage"><p>Width: <b class="md-w"></b></p><p>Real pixels per CSS pixel: <b class="md-d"></b></p><p>Mouse or finger: <b class="md-h"></b></p><p>Dark mode: <b class="md-c"></b></p><p>Less animation: <b class="md-m"></b></p></div><p class="demo-readout md-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), ask = q => typeof matchMedia === 'function' && matchMedia(q).matches;
          function draw() {
            $('.md-w').textContent = innerWidth + 'px'; $('.md-d').textContent = Math.round(devicePixelRatio * 100) / 100;
            $('.md-h').textContent = ask('(hover: hover)') ? 'mouse' : 'finger'; $('.md-c').textContent = ask('(prefers-color-scheme: dark)') ? 'yes' : 'no'; $('.md-m').textContent = ask('(prefers-reduced-motion: reduce)') ? 'yes' : 'no';
          }
          addEventListener('resize', draw); draw(); G.put($('.md-r'), 'CSS can ask for all of this with a media query.');
        },
        read: 'Open this page on your phone too and compare the first two lines.'
      }
    ],
    prereqs: [['css-basics', 'selectors, units and the cascade'], ['flexbox-grid-centering', 'arranging things in rows and columns'], ['html-basics', 'the `head` of a page']],
    related: ['css-layout', 'container-queries-product-card', 'fluid-typography-clamp', 'css-basics', 'performance-basics'],
    staff: [
      'Prefer fluid layouts with few breakpoints, and comment each breakpoint.',
      'Make zoom, keyboard and target size part of the definition of done.',
      'Use field data to decide what to test, not to set breakpoints.',
      'Budget the images and load heavy parts late on phone pages.'
    ],
    sources: [
      ['MDN: the viewport meta tag', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport'],
      ['MDN: Using media queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using'],
      ['W3C: Media Queries Level 5', 'https://www.w3.org/TR/mediaqueries-5/'],
      ['MDN: Container queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries'],
      ['MDN: clamp()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp'],
      ['MDN: CSS length units, including dynamic viewport units', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length'],
      ['MDN: env() and safe areas', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env'],
      ['MDN: the img element, srcset and sizes', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['W3C: Understanding Target Size (Minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
      ['W3C: Understanding Resize Text', 'https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html'],
      ['W3C: Understanding Reflow', 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html'],
      ['Chrome DevTools: device mode', 'https://developer.chrome.com/docs/devtools/device-mode']
    ],
    portal: {
      good: ['Add `width=device-width, initial-scale=1`, or a phone lays the page out about 980px wide. Write mobile-first: base styles for narrow screens, then `min-width` queries chosen by content.', 'Never block zoom, keep a `rem` in fluid text, ask about hover, pointer, motion and theme, and use container queries for components.'],
      code: { lang: 'css', tags: ['css', 'responsive', 'media-queries'], src: '.cards { display: grid; gap: 16px; }\n@media (min-width: 40em) { .cards { grid-template-columns: 1fr 1fr; } }' }
    }
  });
})();
