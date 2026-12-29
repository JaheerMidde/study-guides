(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('holy-grail-layout', {
    schema: 3,
    id: 'holy-grail-layout',
    track: 'css',
    order: 19,
    verified: '2026-12-29',
    level: 'Easy',
    title: 'Build the holy grail layout: header, footer and three columns',
    concepts: ['css', 'grid', 'flexbox', 'responsive design', 'coding round'],
    build: { time: '20 min', needs: ['Header on top, footer always at the bottom', 'Left and right column with a fixed width, the middle takes the rest', 'All three columns have the same height', 'On a phone, everything stands below each other with the content first'], hints: ['Use one grid for the whole page. Name the areas with `grid-template-areas`.', 'Rows: `auto 1fr auto` with `min-height: 100dvh` on the body. So the middle row takes what is left.', 'Begin with one column for the phone, and add the three columns in a media query.'] },
    goal: 'After this guide you can build a classic page layout with Grid in fifteen lines and with Flexbox as a second way, and explain every line.',
    ask: ['How does the footer stay at the **bottom** of a short page?', 'How do the columns get the **same height**?', 'Why can a long word or a table make the page **too wide**?', 'In which order should the parts stand in the **HTML**?'],
    plain: 'A header, a footer, and between them a menu, the content and a sidebar. For many years this was so difficult in CSS that people called it the holy grail. Today it is a warm-up question. What should you still think of?',
    start: {
      know: 'You know Flexbox, Grid and media queries.',
      need: 'Write the HTML without any thought of the layout, in the order in which it makes sense when read. Then let CSS place the parts. A good layout never forces you to change the HTML.'
    },
    words: [
      ['Landmark', 'An element that names a main part of the page: `header`, `nav`, `main`, `aside`, `footer`. Screen readers can jump to it.'], ['Grid area', 'A named region of a grid.'], ['fr', 'A unit for a share of the free space in a grid.'], ['minmax', 'A minimum and a maximum for a grid track: `minmax(0, 1fr)`.'], ['Sticky footer', 'A footer that stands at the bottom of the window if the page is short, and below the content if it is long.'], ['dvh', 'Dynamic viewport height: one hundredth of the height that is really visible, even while the bars of a phone browser come and go.'], ['Source order', 'The order of the elements in the HTML. The Tab key and screen readers follow it.'],
      ['Media query', 'CSS that only applies under a condition, such as a minimum width.'],
      ['Track', 'One row or one column of a grid.']
    ],
    big: [
      { figure: 'areas' },
      { word: ['Grid area', 'You draw the page as text, and each element says where it belongs. The browser does the rest.'] },
      'We build it twice: with Grid, which fits best, and with Flexbox, because interviewers often forbid one of the two.'
    ],
    lesson: [
      {
        title: 'The HTML',
        body: [
        { word: ['Landmark', 'With these elements, no `div` with a class name such as "header" is needed.'] },
        { lines: { title: 'Five parts', lang: 'html', rows: [
          ['<header>Shop</header>', 'The head of the page.'],
          ['<main>…</main>', 'The content. Exactly one per page.'],
          ['<nav aria-label="Categories">…</nav>', 'A menu. The label distinguishes it from other menus.'],
          ['<aside>…</aside>', 'Something beside the topic.'],
          ['<footer>…</footer>', 'The end.']
        ] } },
        { word: ['Source order', 'Here `main` stands before `nav`. So on a phone and in a screen reader, the content comes first. On a wide screen, CSS puts the menu on the left.'] },
        { think: { q: 'What is the danger if the visible order differs from the HTML?', a: 'The Tab key follows the HTML. If the focus jumps from the header to the middle, then to the left and then to the right, people lose their way. With whole regions, as here, it is still acceptable. For single cards or buttons, never do it.' } }
        ]
      },
      {
        title: 'Columns and rows',
        body: [
        { word: ['fr', '`1fr` means "the space that is left". Fixed columns are subtracted first.'] },
        { play: { id: 'grid', title: 'Try it: the grid', height: 260, task: 'Exchange `nav` and `aside` in `grid-template-areas`. You need not touch the HTML.', html: '<style>\n  body { margin: 0; min-height: 100vh; display: grid; gap: 4px;\n    grid-template: "head head head" auto\n                   "nav  main side" 1fr\n                   "foot foot foot" auto / 90px minmax(0, 1fr) 90px; }\n  header { grid-area: head; } nav { grid-area: nav; } main { grid-area: main; }\n  aside { grid-area: side; } footer { grid-area: foot; }\n  body > * { background: #dbeafe; padding: 8px; }\n</style>\n<header>Header</header>\n<main>Content</main>\n<nav>Menu</nav>\n<aside>Aside</aside>\n<footer>Footer</footer>' } },
        'All three columns are equally tall, although nobody said so. In a grid, `align-items` is `stretch` by default, so each element fills its area.',
        { think: { q: 'What does the slash in `grid-template` separate?', a: 'Before it stand the rows: a text for the areas and a height for each row. After it stand the widths of the columns. It is the short form for `grid-template-areas`, `grid-template-rows` and `grid-template-columns`.' } }
        ]
      },
      {
        title: 'How does the browser share out the width?',
        body: [
          '`grid-template-columns: 14rem 1fr 14rem` in a window of 1,000 pixels. What does the browser calculate? Do it once by hand, and `fr` is no longer a mystery:',
          { play: { id: 'tracks', title: 'Try it: share out the space', task: 'Replace `1fr` by `2fr`. Does anything change? And with two columns of `1fr`?', js: "function tracks(total, gap, cols) {\n  const free = total - gap * (cols.length - 1) - cols.filter(c => c.px).reduce((s, c) => s + c.px, 0);\n  const parts = cols.filter(c => c.fr).reduce((s, c) => s + c.fr, 0);\n  return cols.map(c => c.px ?? Math.max(c.min ?? 0, free * c.fr / parts));\n}\nconst rem = 16;\nconsole.log('1000 wide:', tracks(1000, 16, [{ px: 14 * rem }, { fr: 1 }, { px: 14 * rem }]));\nconsole.log(' 600 wide:', tracks(600, 16, [{ px: 14 * rem }, { fr: 1 }, { px: 14 * rem }]));\nconsole.log('long word:', tracks(600, 16, [{ px: 14 * rem }, { fr: 1, min: 400 }, { px: 14 * rem }]), '<- wider than the window!');" } },
          { word: ['Track', 'One row or one column. First the fixed tracks and the gaps get their share. What is **left** is divided among the `fr`.'] },
          'Look at the second line. At 600 pixels only 120 are left for the main part. This is far too narrow to read. So the three columns need a minimum width of the window, and that is the reason for the media query in a later step.',
          'The third line shows the trap that comes next. `1fr` really means `minmax(auto, 1fr)`: it never becomes narrower than its content. One long word is enough, and the page is wider than the window.',
          { think: { q: 'Why `14rem` for the side columns and not `20%`?', a: 'A menu needs room for its words, no matter how wide the window is. 20 percent are too narrow on a small laptop and far too wide on a large screen.' } }
        ]
      },
      {
        title: 'The footer at the bottom',
        body: [
        { word: ['Sticky footer', 'The grid must be at least as tall as the window, and the middle row must take the free space.'] },
        { stepper: 'footer' },
        { word: ['dvh', '`100vh` on a phone is the height **without** the address bar. While the bar is visible, the page is too tall, and the footer lies below the edge. `100dvh` follows the bar.'] },
        { think: { q: 'Why `min-height` and not `height`?', a: 'With `height: 100dvh`, a long text would stick out of the grid, and the footer would lie in the middle of it. `min-height` sets only the lower limit. The page may grow.' } }
        ]
      },
      {
        title: 'The content must not push',
        body: [
        { word: ['minmax', '`1fr` really means `minmax(auto, 1fr)`. The minimum `auto` is the width of the widest thing that cannot break: a long address, a table, a code block.'] },
        { play: { id: 'push', title: 'Try it: a word that is too long', height: 200, task: 'Replace `1fr` by `minmax(0, 1fr)`. What happens to the right column?', html: '<style>\n  body { margin: 0; display: grid; grid-template-columns: 70px 1fr 70px; gap: 4px; }\n  body > * { background: #fde68a; padding: 6px; }\n  pre { overflow-x: auto; margin: 0; }\n</style>\n<nav>Menu</nav>\n<main><pre>const aVeryLongLineOfCode = thatCannotBreakAnywhere(becauseItIsPreformatted, andSoOn, andSoOn);</pre></main>\n<aside>Aside</aside>' } },
        { think: { q: 'Why does `overflow-x: auto` on the `pre` not help alone?', a: 'The column asks "how narrow may you become?", and the answer is the width of the whole line. So the column is made wide enough, and nothing overflows inside the `pre`. Only when the column may become narrower does the scrollbar of the `pre` have something to do.' } }
        ]
      },
      {
        title: 'From the phone upwards',
        body: [
        { lines: { title: 'Mobile first', lang: 'css', rows: [
          ['body { display: grid; grid-template-rows: auto 1fr; min-height: 100dvh; }', 'One column. The elements stand in the order of the HTML, so the content comes first.'],
          ['@media (min-width: 48rem) {', 'From 768px on, if nobody has changed the font size.'],
          ['  body { grid-template: … / 14rem minmax(0, 1fr) 14rem; }', 'Three columns.'],
          ['}', 'No second media query is needed. Between the two sizes, the middle column adapts.']
        ] } },
        { think: { q: 'Why `rem` in the media query and not `px`?', a: 'Some people set a larger default font in the browser. With `rem`, they get the single column earlier, which is right, because the text needs more room. In media queries, `1rem` is the default font size of the browser.' } }
        ]
      },
      {
        title: 'Test it like an interviewer',
        body: [
          'You have finished, and everything looks good. The interviewer now drags the window and changes the content. Do this yourself **before**, it takes one minute:',
          { table: { title: 'Six tests', head: ['Do this', 'What should happen'], rows: [
            ['delete almost all the text', 'the footer stays at the bottom'],
            ['fill in three pages of text', 'the footer moves down, nothing lies on top of anything'],
            ['put in one very long word', 'the main part breaks or scrolls inside, the page does not get wider'],
            ['make the window 320 pixels wide', 'one column, no scrolling sideways'],
            ['set the font size of the browser to 200 %', 'nothing is cut off'],
            ['press Tab from the beginning', 'the order fits what one sees']
          ] } },
          'How do you find what sticks out when the page scrolls sideways? A small script in the console finds it at once:',
          { lines: { title: 'Who is too wide?', lang: 'js', rows: [
            ["[...document.querySelectorAll('*')]", 'All elements of the page, as a real array.'],
            ['  .filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth)', 'Those whose right edge lies outside the window.'],
            ["  .forEach(el => { el.style.outline = '2px solid red'; console.log(el); });", 'Mark and print them. `outline` does not change the layout, `border` would.']
          ] } },
          'Almost always the last one in the list is the culprit: a wide table, a picture without `max-width: 100%`, a `<pre>`, or a fixed width.',
          'The test with the font size is the one that is most often forgotten. A person with weak eyes sets 200 percent. If you have used `rem` for the columns and in the media query, the page then switches to one column by itself. With `px` it stays at three narrow columns with huge letters.',
          { word: ['Media query', '`@media (min-width: 48rem)`. The condition is checked again each time the window changes. `rem` in it depends on the font size of the **browser**, and not on that of your `html` rule.'] },
          { think: { q: 'Someone sets `html { font-size: 62.5% }` so that 1rem is 10 pixels. What does `48rem` mean in the media query then?', a: 'Still 48 × 16 = 768 pixels, because media queries go by the browser setting. In the rest of the CSS it is 480. This confuses everybody, so leave it out.' } }
        ]
      },
      {
        title: 'The same with Flexbox',
        body: [
        'Flexbox knows only one direction at a time, so two containers are needed: one for top to bottom, one for the three columns.',
        { lines: { title: 'Two flex containers', lang: 'css', rows: [
          ['body { display: flex; flex-direction: column; min-height: 100dvh; }', 'Header, middle and footer from top to bottom.'],
          ['.middle { flex: 1; display: flex; }', '`flex: 1` takes the free height. Inside, three columns stand side by side.'],
          ['.middle main { flex: 1; min-width: 0; }', 'The content takes the rest. `min-width: 0` corresponds to `minmax(0, 1fr)`.'],
          ['.middle nav { flex: 0 0 14rem; order: -1; }', 'Do not grow, do not shrink, 14rem. `order` moves it to the front.']
        ] } },
        { think: { q: 'What is the disadvantage compared with Grid?', a: 'You need the additional element `.middle` in the HTML only for the layout. And you do not see the picture of the page in the CSS. For a page in two dimensions, Grid is made. Flexbox is right for a row of things.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A menu that stays visible', body: [
        '`nav { position: sticky; top: 0; align-self: start; max-height: 100dvh; overflow-y: auto; }`. Without `align-self: start`, the menu is stretched to the full height of the row. Then it has no room to move, and `sticky` seems not to work.'
      ] },
      { title: 'Without fixed breakpoints', body: [
        'For cards, `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))` decides itself how many columns fit. For a page with different columns, this is not suitable, because each column has its own task. There, a media query is clearer.'
      ] },
      { title: 'How it was done before', body: [
        'Before Flexbox, one used floats with negative margins, or `display: table`. Equal heights were faked with a background picture that was repeated downwards. If you see such code, you may replace it completely.'
      ] },
      { title: 'Logical directions', body: [
        'Grid follows the writing direction. With `dir="rtl"`, as in Arabic, the menu stands on the right without any change. Use `padding-inline-start` instead of `padding-left` in the columns, so that the details follow as well.'
      ] }
    ],
    walk: [
      'The complete CSS:',
      { code: { label: 'layout.css', lang: 'css', src: '*, *::before, *::after { box-sizing: border-box; }\n\nbody {\n  margin: 0;\n  min-height: 100vh;\n  min-height: 100dvh;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  grid-template-rows: auto 1fr;\n}\n\n@media (min-width: 48rem) {\n  body {\n    grid-template:\n      "head head head" auto\n      "nav  main side" 1fr\n      "foot foot foot" auto\n      / 14rem minmax(0, 1fr) 14rem;\n  }\n  header { grid-area: head; }\n  nav    { grid-area: nav; }\n  main   { grid-area: main; }\n  aside  { grid-area: side; }\n  footer { grid-area: foot; }\n}', notes: ['**`100vh` before `100dvh`:** a browser that does not know `dvh` ignores the second line and keeps the first.', '**`auto 1fr` on the phone:** header, then the content with the free space. All further rows are created automatically with the height of their content.', '**The names of the areas** are only set in the media query. On the phone, everything falls into place in the order of the HTML.'] } },
      { play: { id: 'own', title: 'Build it yourself', height: 260, task: 'Build the three columns with **Flexbox**. The menu must stand on the left.', html: '<style>\n  body { margin: 0; min-height: 100vh; }\n  header, footer, nav, main, aside { background: #bbf7d0; padding: 8px; border: 1px solid #fff; }\n</style>\n<header>Header</header>\n<div class="middle">\n  <main>Content</main>\n  <nav>Menu</nav>\n  <aside>Aside</aside>\n</div>\n<footer>Footer</footer>', solution: '<style>\n  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; }\n  header, footer, nav, main, aside { background: #bbf7d0; padding: 8px; border: 1px solid #fff; }\n  .middle { flex: 1; display: flex; }\n  main { flex: 1; min-width: 0; }\n  nav, aside { flex: 0 0 80px; }\n  nav { order: -1; }\n</style>\n<header>Header</header>\n<div class="middle">\n  <main>Content</main>\n  <nav>Menu</nav>\n  <aside>Aside</aside>\n</div>\n<footer>Footer</footer>' } }
    ],
    mistakes: [
      { wrong: '`height: 100vh` for the page.', right: '`min-height: 100dvh`, so that it may grow.' },
      { wrong: '`1fr` for the content.', right: '`minmax(0, 1fr)`, so that a wide table cannot push the sidebar away.' },
      { wrong: '`position: fixed` for the footer.', right: 'A row `auto` below a row `1fr`. A fixed footer covers content.' },
      { wrong: 'The menu first in the HTML because it stands on the left.', right: 'The content first. CSS places the menu.' },
      { wrong: 'Testing only with your own sample text.', right: 'Try very little text, very much text, one long word, 320 pixels and a font size of 200 %.' }
    ],
    say: [
      'I use one grid on the body with named areas. The rows are auto, 1fr, auto, and with a min-height of 100dvh the middle row takes the free space, so the footer stays at the bottom.',
      'The columns are fixed, minmax zero to 1fr, and fixed. The zero matters: otherwise a long word sets the minimum width and pushes the layout.',
      'I write it mobile first: one column in source order, and three columns from 48rem on. The main content comes first in the HTML.',
      'With Flexbox I would need an extra wrapper, because it only lays out one direction.'
    ],
    follow: [
      ['How do you make the sidebar collapsible?', 'With a custom property for its width: `--side: 14rem` or `0px`, set by a class or a `data` attribute. `grid-template-columns` can also be animated in current browsers.'],
      ['How do you keep the header visible while scrolling?', '`position: sticky; top: 0` on the header, with a `z-index`. In addition `scroll-padding-top` on the `html` element, so that jump links do not end up behind it.'],
      ['What about very wide screens?', 'I limit the text in `main` with `max-width: 70ch`, or give the grid two outer columns with `1fr`. Lines of more than about 80 characters are hard to read.'],
      ['How would you test the layout?', 'With a very long word, an empty page, a page of ten screens, a font of 200% and a width of 320px. These five cases find nearly all mistakes.'],
      ['How does the browser calculate `1fr`?', 'First it subtracts the fixed columns and the gaps. The rest is divided among the `fr`. But a column never becomes narrower than its content, therefore `minmax(0, 1fr)`.'],
      ['The page scrolls sideways. How do you find the reason?', 'I look for elements whose right edge lies outside the window, with a short script or in the developer tools. Usually it is a table, a picture, a `<pre>` or a missing `minmax(0, 1fr)`.']
    ],
    quiz: [
      ['Which row gets `1fr`?', 'The middle one.'],
      ['What is the minimum of `1fr`?', '`auto`, the smallest width of the content.'],
      ['Why does the content stand before the menu in the HTML?', 'So that it comes first on phones and in screen readers.'],
      ['What is `100dvh`?', 'The height that is currently visible, with or without the bars of the browser.'],
      ['Which property gives grid columns the same height?', '`align-items: stretch`, which is the default.'],
      ['On which font size does `rem` in a media query depend?', 'On the setting of the browser, not on the `font-size` that you give to `html`.']
    ],
    takeaways: [
      'HTML in reading order, CSS for the place.',
      '`auto 1fr auto` and `min-height: 100dvh`.',
      '`minmax(0, 1fr)` for the content.',
      'Mobile first, one media query.',
      'Flexbox needs one wrapper more.'
    ],
    figures: [
      { id: 'areas', viewBox: '0 0 360 200', title: 'The page as a grid', desc: 'Header over three columns; nav, main, side; footer over three columns.', caption: 'The middle row and the middle column have the unit 1fr. Everything else is fixed or as large as its content.',
        svg: `${B(4, 4, 352, 36, 'f-blue', 'head')}${B(4, 46, 80, 106, 'f-green', 'nav', '14rem')}${B(90, 46, 180, 106, 'f-yellow', 'main', '1fr')}${B(276, 46, 80, 106, 'f-green', 'side', '14rem')}${B(4, 158, 352, 36, 'f-blue', 'foot')}` }
    ],
    steppers: [
      { id: 'footer', viewBox: '0 0 360 170', title: 'How the footer gets to the bottom', desc: 'Without min-height the footer is right under the content. With min-height but no 1fr rows are stretched. With 1fr the middle takes the space.',
        svg: frames([[30, 0, 'The page is short. The footer follows directly after the content, in the middle of the window.'], [30, 1, 'min-height: 100dvh on the body. The grid is now as tall as the window, but the free space is not given to anybody on purpose.'], [84, 1, 'The middle row gets 1fr. It takes all the free space, and the footer stands at the bottom.']].map(([m, g, t]) => [t, `<rect class="f-grey${g ? '' : ' d-dash'}" x="90" y="4" width="180" height="160" rx="8"/>${B(98, 12, 164, 28, 'f-blue', 'header')}${B(98, 44, 164, m, 'f-yellow', 'content')}${B(98, 48 + m, 164, 28, 'f-blue', 'footer')}`])) }
    ],
    demos: [],
    prereqs: [['flexbox-grid-centering', 'Flexbox and Grid'], ['mobile-first-media-queries', 'from small to large'], ['semantic-html-landmarks', 'the main parts of a page']],
    related: ['flexbox-grid-centering', 'flex-grid-overflow-debugging', 'mobile-first-media-queries', 'semantic-html-landmarks', 'flex-sizing-intrinsic-subgrid'],
    staff: ['The layout is one component of the design system, and pages only fill its areas.', 'Test with ugly content, not with "Lorem ipsum".', 'Explain the zero in `minmax(0, 1fr)`. Few people can.'],
    sources: [
      ['MDN: grid-template-areas', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-areas'],
      ['web.dev: Ten modern layouts in one line of CSS', 'https://web.dev/articles/one-line-layouts'],
      ['MDN: Relative length units based on the viewport', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length']
    ],
    portal: { good: ['One grid on the body with named areas, rows `auto 1fr auto`, `min-height: 100dvh`, columns `14rem minmax(0, 1fr) 14rem`.', 'Content first in the HTML, one column on phones, three from a media query. With Flexbox you need an extra wrapper and `min-width: 0`.'], code: { lang: 'css', tags: ['css', 'grid', 'layout'], src: 'body { margin: 0; min-height: 100dvh; display: grid; grid-template-rows: auto 1fr; }\n@media (min-width: 48rem) {\n  body {\n    grid-template:\n      "head head head" auto\n      "nav  main side" 1fr\n      "foot foot foot" auto / 14rem minmax(0, 1fr) 14rem;\n  }\n  header { grid-area: head; } nav { grid-area: nav; } main { grid-area: main; }\n  aside { grid-area: side; } footer { grid-area: foot; }\n}' } }
  });
})();
