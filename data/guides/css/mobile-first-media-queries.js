(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the van page drawn at half a unit for each CSS pixel, in a window w pixels wide.
  const page = (w, cols, side, note, k = 'd-dim') => {
    const s = 0.5, x = 360 - w * s / 2, W = w * s, inner = W - 16, mainW = side ? (inner - 8) * 2 / 3 : inner;
    const card = (i) => { const cw = cols === 2 ? (mainW - 6) / 2 : mainW; return R(x + 8 + (cols === 2 ? (i % 2) * (cw + 6) : 0), 80 + (cols === 2 ? Math.floor(i / 2) * 28 : i * 20), cw, cols === 2 ? 22 : 16, 'f-blue'); };
    const below = cols === 2 ? 136 : 160;
    return `${T(360, 20, 'window ' + w + 'px wide', M + ' d-mid')}${R(x, 30, W, 156, 'f-none')}${R(x + 8, 38, inner, 36, 'f-pink')}${T(360, 61, 'name and call button', 'd-mid d-small')}${[0, 1, 2, 3].map(card).join('')}${side ? R(x + 8 + mainW + 8, 80, inner - mainW - 8, 98, 'f-green') + T(x + 8 + mainW + 8 + (inner - mainW - 8) / 2, 133, 'map', 'd-mid d-small') : R(x + 8, below, inner, 182 - below, 'f-green') + T(360, (below + 182) / 2 + 4, 'map', 'd-mid d-small')}${T(360, 210, note, k + ' d-mid')}`;
  };

  registerGuide('mobile-first-media-queries', {
    schema: 2,
    id: 'mobile-first-media-queries', track: 'css', order: 6, level: 'Easy',
    title: 'Mobile-first media queries and the viewport meta tag',
    concepts: ['css', 'responsive design', 'media queries', 'viewport', 'mobile first'],
    verified: '2026-12-24',
    goal: 'An ice cream van has a small web page with its flavours, its prices and where it stands today. People open it in the street, on a phone, in bright sun, with one hand. By the end of this guide you will know what the viewport meta tag does, why you start with the small screen and add `min-width` queries, how to choose a breakpoint, and how to respect zoom, touch, motion and dark mode.',
    question: ['Mobile-first media queries and the viewport meta tag.'],
    ask: [
      'What does `<meta name="viewport" content="width=device-width, initial-scale=1">` do, and what happens **without** it?',
      'What does **mobile-first** mean in CSS, and why use `min-width`?',
      'How do you pick **breakpoints**?',
      'What else should a page respect: **zoom**, touch, motion, colour scheme?'
    ],
    plain: 'The same page is read on a small phone and on a big screen. How does the browser know which size to lay it out for, and how do you write CSS that suits both without doing everything twice?',
    expects: [
      'That you can explain the **layout viewport** of about 980px that a phone uses without the meta tag.',
      'That you write the **small screen first** and add rules for more room.',
      'That you choose breakpoints where the **content** needs them, not where a phone model is.',
      'That you never **block zoom** and that you know what zoom does to `vw` text.',
      'That you use media features for input and preferences, and container queries for components.'
    ],
    words: [
      ['Viewport', 'The area in which the page is laid out and shown. On a phone there is a layout viewport and a visual one.'],
      ['Layout viewport', 'The width that the browser uses to arrange the page and to answer media queries.'],
      ['Visual viewport', 'The part of the page that is visible on the screen right now, which pinch zoom can make smaller.'],
      ['CSS pixel', 'The unit `px`. It is a measure for design, not one dot of the screen.'],
      ['Device pixel ratio', 'How many dots of the screen stand for one CSS pixel in each direction.'],
      ['Media query', 'A condition in CSS, such as a minimum width, under which rules apply.'],
      ['Breakpoint', 'A width at which the layout changes.'],
      ['Mobile-first', 'Writing the styles for small screens first and adding rules for wider ones.'],
      ['Container query', 'A condition on the size of a parent element instead of the window.'],
      ['Zoom', 'Making the page larger in the browser. It makes the layout viewport narrower in CSS pixels.'],
      ['Target', 'Anything that can be tapped or clicked, such as a button or a link.'],
      ['Preference query', 'A media query about what the reader has asked for, such as less motion or a dark theme.'],
      ['Safe area', 'The part of a screen not covered by notches, rounded corners or system bars.'],
      ['rem and em', '`rem` follows the text size of the root element. `em` in a media query follows the reader\'s default text size.']
    ],
    prereqs: [['css-basics', 'selectors, units and the cascade'], ['css-layout', 'Flexbox, Grid and a first media query'], ['html-basics', 'the `head` of a page and images']],
    analogy: {
      title: 'the folding chalkboard',
      paras: [
        'Pip, who runs the van, has a small chalkboard that fits on the counter. On a quiet lane it carries the flavours in **one list**, which is all there is room for. On a big market day a wider board is unfolded. Pip does not start again, but **adds** a second column and a little map beside the list.',
        'This is **mobile-first**: the small board is the whole, correct menu, and extra room only adds to it. The opposite would be to paint a huge board first and then cross things out to make it fit on the counter. Every new smaller board means more crossing out.'
      ]
    },
    figures: [
      {
        id: 'viewport', viewBox: '0 0 720 280', title: 'Without the tag and with it',
        desc: 'Two phone screens 390 pixels wide. Without the viewport meta tag the page is laid out 980 pixels wide and then shrunk to fit, at about 40 percent, so a 16 pixel text looks about 6 pixels tall. With width=device-width the page is laid out 390 pixels wide at full size.',
        caption: 'The same phone, two layouts. **980px shrunk to 390** makes 16px text look like about **6px**.',
        svg: `${T(180, 24, 'no viewport tag', 'd-title d-mid')}${R(20, 40, 320, 48, 'f-grey')}${T(180, 69, 'laid out 980px wide', 'd-mid d-mono')}${A('M180 92 V116')}${R(116, 122, 128, 140, 'f-red')}${T(180, 156, 'screen 390px', 'd-mid d-small')}${T(180, 186, '40% size', 'd-mid d-bold')}${T(180, 214, '16px looks', 'd-mid d-small')}${T(180, 232, 'about 6px', 'd-mid d-small d-bad')}
          ${T(540, 24, 'width=device-width', 'd-title d-mid')}${R(476, 40, 128, 48, 'f-grey')}${T(540, 69, '390px wide', 'd-mid d-mono')}${A('M540 92 V116')}${R(476, 122, 128, 140, 'f-green')}${T(540, 156, 'screen 390px', 'd-mid d-small')}${T(540, 186, '100% size', 'd-mid d-bold')}${T(540, 214, '16px is', 'd-mid d-small')}${T(540, 232, '16px', 'd-mid d-small d-good')}`
      },
      {
        id: 'pixels', viewBox: '0 0 720 250', title: 'CSS pixels and device pixels',
        desc: 'A phone screen of 1170 device pixels across with a device pixel ratio of 3 is 390 CSS pixels wide. One CSS pixel is a square of 3 by 3 device pixels.',
        caption: 'CSS counts in **390**, the screen has **1170** dots. The ratio is the **device pixel ratio**, here 3.',
        svg: `${B(40, 30, 300, 150, 'f-blue', ['390 CSS px', 'd-bold'], ['what CSS sees', S])}${A('M350 105 H388')}${B(394, 30, 300, 150, 'f-green', ['1170 device px', 'd-bold'], ['what the screen has', S])}
          ${[0, 1, 2].map(r => [0, 1, 2].map(c => R(120 + c * 22, 196 + r * 16, 20, 14, 'f-yellow')).join('')).join('')}${T(290, 226, '1 CSS px = 3 x 3 device px', 'd-mono')}`
      },
      {
        id: 'breakpoints', viewBox: '0 0 720 200', title: 'Two breakpoints chosen by the page',
        desc: 'A line of window widths from 320 to 1200 pixels. Up to 575 pixels the flavours are in one column. From 576, which is 36em, they are in two columns. From 960, which is 60em, a map stands beside them.',
        caption: 'Each breakpoint is where the **content** has room for something new, not the size of a phone.',
        svg: `${R(24, 60, 209, 56, 'f-blue')}${R(233, 60, 314, 56, 'f-green')}${R(547, 60, 149, 56, 'f-yellow')}${T(128, 93, '1 column', 'd-mid d-bold')}${T(390, 93, '2 columns', 'd-mid d-bold')}${T(621, 93, '2 + map', 'd-mid d-bold')}
          ${[[320, 24], [576, 233], [960, 547], [1200, 700]].map(([w, x]) => L(`M${x} 52 V126`) + T(x > 650 ? 678 : x, 146, w + 'px', 'd-mid d-mono d-small')).join('')}${T(233, 40, '36em', 'd-accent d-mid')}${T(547, 40, '60em', 'd-accent d-mid')}${T(360, 180, 'width of the window, to scale', 'd-dim d-mid d-small')}`
      },
      {
        id: 'zoom', viewBox: '0 0 720 260', title: 'What 200% zoom does to three font sizes',
        desc: 'Bars for a heading in a window 1000 pixels wide, at 100 percent and at 200 percent zoom, as seen on the screen. A font size of 2.5rem goes from 40 to 80. A font size of clamp 1.5rem, 1rem plus 3vw, 2.5rem goes from 40 to 62. A font size of 3vw stays at 30.',
        caption: 'Text sized only in **`vw` does not grow** when zoomed. Mixing `vw` with `rem` grows, but less than plain `rem`.',
        svg: `${T(12, 24, 'on screen, window 1000px wide', 'd-dim')}${[['2.5rem', 40, 80, 'f-green'], ['clamp(1.5rem, 1rem + 3vw, 2.5rem)', 40, 62, 'f-yellow'], ['3vw', 30, 30, 'f-red']].map(([n, a, b, k], i) => { const y = 44 + i * 68; return `${T(12, y + 14, n, M + ' d-small')}${R(12, y + 22, a * 3, 14, 'f-grey')}${T(12 + a * 3 + 8, y + 34, '100%: ' + a + 'px', S)}${R(12, y + 40, b * 3, 14, k)}${T(12 + b * 3 + 8, y + 52, '200%: ' + b + 'px', S)}`; }).join('')}`
      },
      {
        id: 'targets', viewBox: '0 0 720 220', title: 'Two small buttons and the 24px circles',
        desc: 'Two pairs of 16 pixel square buttons drawn large. In the first pair the gap is 4 pixels and the circles of 24 pixels around their middles overlap, so they fail. In the second the gap is 8 pixels and the circles only touch, so they pass by spacing.',
        caption: 'An undersized button can still pass when its **24px circle** keeps clear of its neighbours.',
        svg: `${[[180, 4, 'f-red', '4px gap: circles overlap', 'd-bad'], [540, 8, 'f-green', '8px gap: circles touch, passes', 'd-good']].map(([cx, gap, k, label, c]) => { const s = 5, a = cx - (16 + gap) * s / 2, b = cx + (16 + gap) * s / 2; return [a, b].map(x => `<circle class="f-none d-dash" cx="${x}" cy="100" r="${12 * s}"/>${R(x - 8 * s, 100 - 8 * s, 16 * s, 16 * s, k)}${T(x, 106, '16px', 'd-mid d-small')}`).join('') + T(cx, 196, label, c + ' d-mid'); }).join('')}${T(360, 24, 'circle diameter 24px, drawn 5 times larger', 'd-dim d-mid d-small')}`
      }
    ],
    steppers: [{
      id: 'widen', viewBox: '0 0 720 224', title: 'The van page as the window gets wider',
      desc: 'Seven frames of the same page at widths 360, 390, 575, 576, 700, 960 and 1000 pixels. It has one column of flavours up to 575 and two columns from 576. The map is below them until 960, and then beside them. The drawing is at half size.',
      svg: `<g class="step-frame" data-caption="Step 1: at 360px, a small phone. Everything is in one column: the name and call button first, then the four flavours, then the map. This is the base CSS with no media query at all.">${page(360, 1, false, 'base styles only')}</g>
        <g class="step-frame" data-caption="Step 2: at 390px, a common phone width. Nothing new happens. The same rules stretch a little, which is why the base must be fluid.">${page(390, 1, false, 'same rules, a bit more room')}</g>
        <g class="step-frame" data-caption="Step 3: at 575px the window is one pixel short of 36em, which is 576px. The page is still one column.">${page(575, 1, false, 'one pixel before the breakpoint')}</g>
        <g class="step-frame" data-caption="Step 4: at 576px the query (width &gt;= 36em) becomes true. It adds one declaration: the flavour list is now a grid with two columns.">${page(576, 2, false, '(width &gt;= 36em) is true', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: at 700px the two columns simply get wider. No other rule is needed.">${page(700, 2, false, 'the grid stretches')}</g>
        <g class="step-frame" data-caption="Step 6: at 960px, which is 60em, the second query applies too. A map takes a third of the width, beside the flavours.">${page(960, 2, true, '(width &gt;= 60em) is true too', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: at 1000px the page is the same, a little wider. Each query only added to what was already there, and nothing had to be undone.">${page(1000, 2, true, 'every rule below is still in force')}</g>`
    }],
    bigPicture: [
      'A browser has to know two things to lay a page out: how wide the space is, and what the reader needs. The viewport meta tag answers the first on phones. Media queries answer both, by switching rules on and off.',
      { figure: 'viewport' },
      'This guide follows the page of **Pip\'s Ice Cream Van**. It has the name, a "Call Pip" button, four flavours with prices, a photo of the van and a small map of where it stands today. Customers read it in the street, on a phone.'
    ],
    stepsIntro: ['We begin with the meta tag, write the small-screen styles first, add two breakpoints, and then make the page pleasant for every reader and every device.'],
    steps: [
      {
        title: 'tell the phone how wide the page is',
        body: [
          'When phones arrived, almost every page was made for desktop screens. So a phone browser lays a page without instructions out on an imaginary wide page, about **980px**, and then shrinks it to fit. The reader sees everything, but tiny.',
          'The fix is one line in the `head`: `<meta name="viewport" content="width=device-width, initial-scale=1">`. `width=device-width` makes the layout viewport as wide as the screen in CSS pixels. `initial-scale=1` sets the first zoom to 100%.',
          'In Chrome\'s device emulation of a 390px phone, a page without the tag had a layout width of 980px and was shown at a scale of about 0.40. Text of 16px then looks like about 6px. With the tag, the width was 390px and the scale 1.',
          'Without the tag your media queries are useless on phones. `(min-width: 600px)` was **true** on the 390px phone without it, and false with it.',
          'You may see `user-scalable=no` or `maximum-scale=1` added. Do not add them. They stop people with weak sight from zooming. Safari on iPhone ignores them by default, but other browsers may obey.'
        ]
      },
      {
        title: 'know what a pixel is',
        body: [
          'The `px` in CSS is a unit for designing, and not one dot on the screen. A sharp phone screen uses several dots for one CSS pixel. The number is the **device pixel ratio**.',
          { figure: 'pixels' },
          'On the van phone the screen has 1170 dots across and a ratio of 3, so it is 390 CSS pixels wide. A button 48px wide uses 144 dots and is about the same physical size as on a phone with a ratio of 2.',
          'This matters for pictures. A photo shown 390px wide on that phone needs 1170 dots of detail to look sharp. A file of 400 pixels looks soft. Step 7 shows how the browser picks a file.',
          'It also explains why "the screen is 1170 wide" is never the answer for CSS. Media queries count CSS pixels, so the phone is 390 wide.'
        ]
      },
      {
        title: 'write the small screen first, then add',
        body: [
          'Write the base styles so that they work on the narrowest screen: one column, comfortable text, big buttons. Then add rules for more room with `min-width` queries, from small to large. This is **mobile-first**.',
          'The other way, desktop-first, writes the wide layout and then takes it apart with `max-width` queries. Each smaller step has to **undo** what came before: a grid back to one column, padding back to small, a float back to nothing.',
          'With mobile-first, most narrow layouts are what normal flow gives for free. So there is less CSS, and a browser that ignores a query still shows something readable.',
          'Order matters. A media query adds **no specificity**, so of two rules with the same selector the later wins. Put the base first and the queries after it, in growing width.',
          { stepper: 'widen' },
          'The newer **range syntax** says the same with fewer words: `@media (width >= 36em)` is the same as `(min-width: 36em)`, and `(36em <= width < 60em)` gives a range. It has been in the main browsers since March 2023.'
        ]
      },
      {
        title: 'choose breakpoints by the content, in em',
        body: [
          'Do not collect the widths of phone models. There are too many, and next year there are more. Make the window slowly wider in your developer tools and add a breakpoint where the page starts to look wasteful or cramped.',
          { figure: 'breakpoints' },
          'For Pip, two flavour cards fit side by side from about 36em. A map beside them fits from 60em.',
          'Write them in `em`. In a media query, `em` means the reader\'s **default** text size, not the size set by your style sheet. With the default of 16px, 36em is 576px. A reader who sets 32px gets the one-column layout until 1152px, because there is less room for text.',
          'This was checked in Chrome: a rule `html { font-size: 32px }` did not move a query at `40em`, but changing the browser\'s default text size to 32px did. A query in `px` ignores that setting.',
          'Two or three breakpoints are usually enough. Fluid tools such as `flex-wrap`, `auto-fit` grids and `max-width` handle the widths in between.'
        ]
      },
      {
        title: 'ask about the pointer and the preferences',
        body: [
          'A wide screen does not mean a mouse, and a narrow one does not mean touch. Ask directly. `(hover: hover)` says that the main pointer can hover, and `(pointer: coarse)` says that it is imprecise, like a finger.',
          { table: { title: 'Useful media features', head: ['Feature', 'Question', 'On the van page'], rows: [['`hover: hover`', 'can it hover?', 'flavours get an outline on hover only there'], ['`pointer: coarse`', 'is it a finger?', 'taller flavour rows'], ['`prefers-reduced-motion: reduce`', 'less movement?', 'the little van does not drive'], ['`prefers-color-scheme: dark`', 'dark theme?', 'dark background, light text']] } },
          'In Chrome, an emulated touch phone reported `hover: none` and `pointer: coarse`, and a desktop window reported the opposite. Never hide something that is only reachable by hovering.',
          '**Reduced motion** is for people who get dizzy or ill from movement. Turn off large or repeating animation, and keep small fades if they help. **Colour scheme** follows the system theme. Set `color-scheme: light dark` so that form controls match, and check contrast in both themes. In bright sun, strong contrast matters even more.'
        ]
      },
      {
        title: 'size text with clamp, and keep components to themselves',
        body: [
          '`clamp(min, preferred, max)` picks the middle value but keeps it within limits. `h1 { font-size: clamp(1.5rem, 1rem + 3vw, 2.5rem) }` gives the van name about 27.7px at 390px and 40px from 800px on.',
          'Keep a `rem` in the middle part. Zoom makes the layout viewport narrower, so a value in `vw` alone shrinks by the same amount as zoom grows it. On screen nothing changes. Then people who need large text get none.',
          { figure: 'zoom' },
          'Success criterion 1.4.4 of the accessibility guidelines asks that text can be enlarged to 200%. So test at 200% zoom and see that headings really grow. A second criterion, **reflow**, asks that a page works at a width of 320 CSS pixels without sideways scrolling, which is what 1280px looks like at 400% zoom.',
          'A **container query** asks how wide the **parent** is, not the window. Mark the parent with `container-type: inline-size` and write `@container (width >= 22em)`. A price card can then be tall in a narrow side column and wide in the main column of the same screen. Media queries are still right for the page layout and for reader preferences. Containers are right for reusable components.'
        ]
      },
      {
        title: 'finish for real phones: height, edges, pictures, fingers',
        body: [
          'A phone\'s address bar slides away as you scroll, so the height of the window changes. `100vh` is the **large** height, with the bar away, so the bottom of a full-screen panel can hide behind the bar. `100svh` uses the small height, and `100dvh` follows the current one, which can make content jump while scrolling. On a desktop browser with no sliding bar they are equal.',
          'On phones with a notch or a home indicator, content can sit under them. Add `viewport-fit=cover` to the meta tag only if you also pad with `env(safe-area-inset-bottom)` and the other sides, for example `padding-bottom: max(1rem, env(safe-area-inset-bottom))`.',
          'For pictures, give the browser a choice with `srcset` and tell it the shown width with `sizes`. It then picks a file for the width **and** the pixel ratio. On the van page, the photo is shown full width on a phone and half width from 36em. In Chrome\'s emulation a 390px phone at ratio 3 took the 1600px file, and a 1200px window at ratio 1 took the 800px file. Without `sizes`, that window took 1600px.',
          'Buttons and links should be at least **24 by 24 CSS pixels** (WCAG 2.2, criterion 2.5.8). Exceptions exist: a small target passes if a 24px circle on its middle meets no other target or circle, if another large control does the same job, if it is a link inside a sentence, if the browser chooses its size, or if the size is essential.',
          { figure: 'targets' },
          'For two 16px buttons that means a gap of at least 8px. Aim much larger in practice. The stricter level asks for 44px.',
          'Last, try the page on a real phone. Emulation imitates width and ratio, but not the sliding bar, the sun, a thumb, or a slow network.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A checklist for any new page' },
      { ordered: ['Viewport meta tag, without blocking zoom.', 'Base styles for one narrow column.', 'Breakpoints where the content asks, in `em`, with `min-width`.', 'Hover, pointer, motion and colour scheme.', 'Test at 320px, at 200% zoom, and on a real phone.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: designing without fixed breakpoints where possible, making accessibility a release gate, measuring what real readers use, and keeping the image budget.',
    staffPoints: [
      { title: 'Prefer layouts that need no query', body: [
        'A grid with `repeat(auto-fit, minmax(14rem, 1fr))`, `flex-wrap`, `max-width` and `clamp()` adapt smoothly. Each breakpoint you do not write is one you need not maintain or test.',
        'When you do write one, give it a comment that says what it solves, such as "two cards fit from here".'
      ] },
      { title: 'Make zoom and touch part of the definition of done', body: [
        'Zoom to 200% and to 400% on a desktop window, and tab through the page. These checks cost minutes and find most problems. Add automated checks for the meta tag and for target sizes, but do not treat a green tool as proof.',
        { callout: { kind: 'warn', paras: ['A `maximum-scale=1` is often copied from an old template. Remove it, and fix whatever layout problem it was meant to hide, so that readers can zoom.'] } }
      ] },
      { title: 'Look at the readers you have', body: [
        'Analytics show which widths and ratios really arrive, and field data show how slow the pages are on phones. A van page is opened on the move, so weight matters: compress the photo, and do not load a map script before it is wanted.',
        'Do not copy the numbers into breakpoints, though. Use them to decide where to test.'
      ] },
      { title: 'Check support before you rely on it', body: [
        'Range syntax and container queries are widely supported in current browsers, but older phones may not have them. If a layout only improves with a query, an old browser still gets the plain column, which is a fair fallback.',
        { callout: { kind: 'version', paras: ['Range syntax: main browsers since March 2023. Container size queries: since February 2023. The units `svh`, `lvh` and `dvh`: since December 2022.'] } }
      ] }
    ],
    walks: [
      { label: 'van.html: the head and the content', lang: 'html',
        code: `<!-- van.html: Pip's Ice Cream Van -->
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="van.css">
<header>
  <h1>Pip's Ice Cream Van <span class="van-icon" aria-hidden="true">&#9658;</span></h1>
  <a class="call" href="tel:+441234567890">Call Pip</a>
</header>
<main>
  <ul class="flavours">
    <li>Vanilla £2.50</li>
    <li>Strawberry £2.50</li>
    <li>Mint choc £3.00</li>
    <li>Lemon sorbet £2.80</li>
  </ul>
  <aside class="map">Today: Quay Steps, until 5 pm</aside>
</main>`,
        notes: [
          'The meta tag is the first thing to check on any page that looks tiny on a phone.',
          'The order of the content is also the order in which it is read on a narrow screen: name, call button, flavours, place.',
          'The telephone number is made up for the example.'
        ] },
      { label: 'van.css: mobile-first with two breakpoints', lang: 'css',
        code: `/* van.css: base first, then only additions */
*, *::before, *::after { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; }
h1   { font-size: clamp(1.5rem, 1rem + 3vw, 2.5rem); }
.call {
  display: block;
  padding: .75rem;
  text-align: center;
  border: 2px solid;
}
.flavours { list-style: none; padding: 0; }
.flavours li { padding: .75rem 0; }

@media (width >= 36em) {
  .flavours { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
}

@media (width >= 60em) {
  main { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
}`,
        notes: [
          'Up to 575px only the base rules apply: a single column made by normal flow.',
          'The call link is a block with padding, so it is a large target for a thumb.',
          'Each query adds declarations and undoes none.'
        ] },
      { label: 'preferences.css: pointer, motion and colour', lang: 'css',
        code: `/* preferences.css: what the reader and the device ask for */
:root { color-scheme: light dark; }

@media (hover: hover) {
  .flavours li:hover { outline: 2px solid; }
}

@media (pointer: coarse) {
  .flavours li { min-height: 3rem; }
}

@keyframes drive { to { translate: 2rem 0; } }
.van-icon { display: inline-block; animation: drive 2s infinite alternate; }

@media (prefers-reduced-motion: reduce) {
  .van-icon { animation: none; }
}`,
        notes: [
          '`color-scheme: light dark` lets the browser draw its own controls and default colours in the theme of the reader.',
          'The hover outline exists only where a pointer can hover, so it does not "stick" after a tap.',
          'The last query comes after the animation, so it wins. The icon stays where it is.'
        ] },
      { label: 'photo.html: one picture, the right file', lang: 'html',
        code: `<!-- photo.html: the van photo -->
<style>
  .photo { width: 100%; height: auto; }
  @media (width >= 36em) { .photo { width: 50vw; } }
</style>
<img class="photo"
  src="van-800.jpg"
  srcset="van-400.jpg 400w, van-800.jpg 800w, van-1600.jpg 1600w"
  sizes="(min-width: 36em) 50vw, 100vw"
  width="800" height="500"
  alt="Pip's pink van with the hatch open">`,
        notes: [
          '`srcset` lists the files with their real widths. `sizes` says how wide the picture will be shown: half the window from 36em, the whole window before. The CSS must say the same, because `sizes` changes only the choice of file here, not the layout.',
          '`width` and `height` give the browser the shape, so the page does not jump when the file arrives. `height: auto` keeps the shape when the width shrinks.'
        ] }
    ],
    demos: [
      {
        title: 'Widen the van page',
        intro: 'The box below holds a real little page with its own window. Change its width and see which queries are true.',
        markup: `<div class="demo-controls"><label>Window width <input type="range" class="vw-w" min="320" max="1100" step="1" value="390"> <output class="vw-wv"></output></label><button type="button" class="vw-b1">575px</button><button type="button" class="vw-b2">576px</button><button type="button" class="vw-b3">960px</button></div>
          <div class="demo-stage"><div class="vw-clip"></div></div><p class="demo-readout vw-read" aria-live="polite"></p>`,
        css: '.vw-clip{overflow:hidden;max-width:100%;border:1px solid #64748b;border-radius:6px}.vw-clip iframe{border:0;max-width:none;display:block;transform-origin:0 0;background:#fff}',
        js(root, G) {
          const $ = s => root.querySelector(s), clip = $('.vw-clip');
          const css = '*{box-sizing:border-box}body{font:16px system-ui,sans-serif;margin:0;padding:12px;background:#fff;color:#111}h1{font-size:clamp(1.5rem,1rem + 3vw,2.5rem);margin:0 0 8px}.call{display:block;padding:8px;text-align:center;border:2px solid #be185d;color:#be185d}ul{list-style:none;padding:0;margin:8px 0}li{padding:6px;border:1px solid #94a3b8;margin-bottom:4px}.map{background:#dcfce7;padding:12px}@media (width >= 36em){ul{display:grid;grid-template-columns:1fr 1fr;gap:8px}li{margin:0}}@media (width >= 60em){main{display:grid;grid-template-columns:2fr 1fr;gap:16px}}';
          const doc = '<!doctype html><style>' + css + '</style><h1>Pip\'s Ice Cream Van</h1><a class="call">Call Pip</a><main><ul><li>Vanilla £2.50</li><li>Strawberry £2.50</li><li>Mint choc £3.00</li><li>Lemon sorbet £2.80</li></ul><div class="map">Today: Quay Steps, until 5 pm</div></main>';
          const frame = G.el('iframe', { title: 'The van page at the chosen width' });
          G.put(clip, frame);
          function draw() {
            const w = Number($('.vw-w').value); $('.vw-wv').textContent = w + 'px';
            const room = clip.clientWidth || 600, k = Math.min(1, room / w), h = 340;
            frame.style.width = w + 'px'; frame.style.height = h + 'px'; frame.style.transform = 'scale(' + k + ')'; clip.style.height = h * k + 'px';
            const d = frame.contentDocument, ul = d && d.querySelector('ul');
            if (!ul) return;
            const win = frame.contentWindow, cols = win.getComputedStyle(ul).gridTemplateColumns.split(' ').length, isGrid = win.getComputedStyle(ul).display === 'grid';
            const map = win.getComputedStyle(d.querySelector('main')).display === 'grid';
            const size = Math.round(parseFloat(win.getComputedStyle(d.querySelector('h1')).fontSize) * 10) / 10;
            const q = [win.matchMedia('(width >= 36em)').matches, win.matchMedia('(width >= 60em)').matches];
            G.put($('.vw-read'), 'At ' + w + 'px: (width >= 36em) is ' + q[0] + ', (width >= 60em) is ' + q[1] + '. Flavours in ' + (isGrid ? cols : 1) + (isGrid ? ' columns' : ' column') + ', map ' + (map ? 'beside them' : 'below them') + ', heading ' + size + 'px.' + (k < 1 ? ' Shown at ' + Math.round(k * 100) + '% to fit.' : ''));
          }
          frame.addEventListener('load', draw); frame.srcdoc = doc;
          $('.vw-w').addEventListener('input', draw);
          [['.vw-b1', 575], ['.vw-b2', 576], ['.vw-b3', 960]].forEach(([s, w]) => $(s).addEventListener('click', () => { $('.vw-w').value = w; draw(); }));
          draw();
        },
        read: 'Press 575px and then 576px: one pixel turns the list into two columns. At 960px the map moves beside it. The browser inside the box applies real media queries to the width of its own window. A meta viewport tag makes no difference inside a box like this, so the demo does not show step 1.'
      },
      {
        title: 'Zoom and the heading',
        intro: 'Choose a font size for the heading, a window width and a zoom level. The demo works out the size for the narrower window that zoom creates, with a root size of 16px.',
        markup: `<div class="demo-controls"><label>Font size <select class="zm-f"><option value="mix">clamp with rem and vw</option><option value="rem">2.5rem</option><option value="vw">3vw only</option></select></label><label>Window <select class="zm-w"><option value="1000">1000px</option><option value="1280">1280px</option></select></label><label>Zoom <select class="zm-z"><option value="1">100%</option><option value="2" selected>200%</option><option value="4">400%</option></select></label></div>
          <div class="demo-stage"><p class="zm-sample">Pip's van</p></div><p class="demo-readout zm-read" aria-live="polite"></p>`,
        css: '.zm-sample{margin:4px 0;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const size = { mix: w => Math.min(Math.max(24, 16 + 0.03 * w), 40), rem: () => 40, vw: w => 0.03 * w };
          function draw() {
            const f = size[$('.zm-f').value], w = Number($('.zm-w').value), z = Number($('.zm-z').value);
            const base = f(w), css = f(w / z), seen = css * z, r = n => Math.round(n * 100) / 100;
            $('.zm-sample').style.fontSize = Math.min(seen, 96) + 'px';
            G.put($('.zm-read'), 'Window ' + w + 'px at ' + z * 100 + '% is laid out ' + w / z + 'px wide. The size is ' + r(css) + ' CSS px, which appears as ' + r(seen) + 'px on screen: ' + r(seen / base) + ' times the size at 100% (' + r(base) + 'px).');
          }
          ['.zm-f', '.zm-w', '.zm-z'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'At 200% on a 1000px window the `clamp` heading appears 62px, 1.55 times its normal 40px. `2.5rem` is exactly 2 times, and `3vw` stays at 1 time. Try 400% to see `clamp` pass 2 times. The sample text is drawn at the screen size, up to 96px.'
      }
    ],
    mistakes: [
      { wrong: 'My media queries do not work on phones, so phones are broken.', right: 'The viewport meta tag is missing. Without it the phone lays the page out about 980px wide.' },
      { wrong: 'I will write breakpoints for each iPhone model.', right: 'Models change. Choose widths where your content needs room.' },
      { wrong: '`user-scalable=no` makes the page feel like an app.', right: 'It blocks people who need to zoom. Never add it.' },
      { wrong: 'A media query is more specific, so it wins anywhere in the file.', right: 'It adds no specificity. A later rule of the same strength wins.' },
      { wrong: 'Font size in `vw` is the responsive way.', right: 'Zoom cannot enlarge it. Mix it with `rem` inside `clamp()`.' },
      { wrong: 'Small screens have touch, large screens have a mouse.', right: 'Ask with `pointer` and `hover`. Laptops can have touch screens.' },
      { wrong: 'It looks fine in device emulation, so it is fine.', right: 'Emulation does not imitate the address bar, a thumb or sunlight. Try a real phone.' }
    ],
    say: [
      'The viewport meta tag makes the phone lay the page out at its real width. Without it the layout width is about 980px and everything is shrunk, and media queries do not apply as intended.',
      'Mobile-first means that the base CSS serves the narrow screen, and `min-width` queries add layout as room appears. I choose breakpoints by watching the content, and I write them in em so that a larger default text size moves them.',
      'Beyond width, I check hover and pointer, reduced motion and dark mode, keep targets at least 24 pixels, and never disable zoom. For text sizes I use clamp with a rem part.',
      'For a reusable card I prefer a container query, because it depends on where the card is placed and not on the whole window.'
    ],
    follow: [
      ['Why `min-width` rather than `max-width`?', 'Because the queries then only add. With `max-width` I must undo desktop rules for each smaller screen. The narrow layout is also closest to what the browser does by itself, so the base is short.'],
      ['What does `em` in a media query refer to?', 'To the initial font size of the browser, which the reader can change. It does not follow the font size that my style sheet sets on `html`. So a large default text size makes the breakpoints apply later.'],
      ['When is a container query better than a media query?', 'When a component is used in places of different widths, such as a card in a sidebar and in a main column. The window width cannot tell them apart. The page layout and preferences stay with media queries.'],
      ['How do you test the responsive layout?', 'I resize the window slowly, try 320px and large widths, zoom to 200% and 400%, turn on reduced motion and dark mode in the developer tools, and then try at least one real phone.'],
      ['Why is `100vh` a problem on phones?', 'It is the height with the address bar hidden. While the bar is shown, the bottom of the panel is behind it. `100svh` or `100dvh` follow the visible space, each with its own trade-off.']
    ],
    quiz: [
      ['A phone shows the page tiny, and `(min-width: 600px)` styles apply. What is missing?', 'The viewport meta tag. The page is laid out about 980px wide.'],
      ['A screen has 1170 device pixels across and a ratio of 3. How wide is it in CSS?', '390px.'],
      ['At 16px default text, where does `(width >= 36em)` start? And with 32px?', 'At 576px, and at 1152px.'],
      ['Two rules `.a { color: red }` and `@media (width >= 1px) { .a { color: blue } }`, in that order. Which colour?', 'Blue, because the query matches and the rule comes later. The query adds no specificity.'],
      ['A heading is `font-size: 3vw`. What happens to it at 200% zoom?', 'It looks the same size on screen, because the layout width halves. Mix in `rem`.'],
      ['Two 16px buttons have a gap of 4px. Do they pass 2.5.8 by spacing?', 'No. Their middles are 20px apart, so the 24px circles overlap. A gap of at least 8px passes.'],
      ['A card must be wide in the main column and tall in a sidebar of the same window. What do you use?', 'A container query on the parent, with `container-type: inline-size`.']
    ],
    takeaways: [
      'Always add `width=device-width`. Without it a phone lays out about 980px wide.',
      'CSS pixels are not screen dots. The ratio between them matters for pictures.',
      'Write the narrow layout first, and add with `min-width` queries in growing order.',
      'Choose breakpoints from the content and write them in `em`.',
      'Ask `hover` and `pointer` about input, and respect motion and colour preferences.',
      'Keep `rem` in fluid text, and never block zoom.',
      'Give touch targets at least 24 by 24 CSS pixels.',
      'Use container queries for components and test on a real phone.'
    ],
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
      good: [
        'Add `width=device-width, initial-scale=1`, or a phone lays the page out about 980px wide. Write mobile-first: base styles for narrow screens, then `min-width` queries chosen by content.',
        'Never block zoom, keep a `rem` in fluid text, ask about hover, pointer, motion and theme, and use container queries for components.'
      ],
      code: { lang: 'css', tags: ['css', 'responsive', 'media-queries'], src: '.flavours { display: block; }\n@media (width >= 36em) { .flavours { display: grid; grid-template-columns: 1fr 1fr; } }' }
    }
  });
})();
