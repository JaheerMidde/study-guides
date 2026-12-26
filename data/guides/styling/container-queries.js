(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // A tile, drawn with the picture beside or above the text.
  const tile = (x, y, w, side) => `<rect class="${side ? ok : gr}" x="${x}" y="${y}" width="${w}" height="72" rx="6"/>` + (side ? `<rect class="${ye}" x="${x + 6}" y="${y + 6}" width="${w * .36}" height="60" rx="4"/><path class="d-line" d="M${x + w * .36 + 16} ${y + 24} H${x + w - 12} M${x + w * .36 + 16} ${y + 42} H${x + w * .8}"/>` : `<rect class="${ye}" x="${x + 6}" y="${y + 6}" width="${w - 12}" height="32" rx="4"/><path class="d-line" d="M${x + 8} ${y + 50} H${x + w - 10} M${x + 8} ${y + 62} H${x + w * .7}"/>`);
  // One stepper frame: the page at a window width, drawn at 0.42 px per px, with its three places.
  const fr = (win, note) => {
    const k = .42, two = win >= 900, inner = win - 32, n = Math.max(1, Math.floor((inner + 16) / 236)), main = two ? inner - 284 : inner, strip = (inner - 16 * (n - 1)) / n, p = 16 * k;
    let s = T(12, 20, 'window ' + win, 'd-bold') + `<rect class="${no}" x="12" y="30" width="${win * k}" height="${two ? 172 : 252}" rx="6"/>` + tile(12 + p, 38, main * k, main >= 420);
    s += tile(12 + p + (two ? (main + 24) * k : 0), two ? 38 : 118, (two ? 260 : inner) * k, !two && inner >= 420);
    for (let i = 0; i < Math.min(n, 9); i++) s += tile(12 + p + i * (strip + 16) * k, two ? 120 : 198, strip * k, strip >= 420);
    return s + T(12, 306, note);
  };

  registerGuide('container-queries', {
    schema: 2,
    id: 'container-queries', track: 'styling', order: 2, level: 'Medium',
    title: 'Media queries or container queries?',
    concepts: ['styling', 'responsive design', 'container queries'],
    verified: '2026-12-26',
    goal: 'A tourist office has a page with events. The same tile, "Lantern walk, Friday, 6 pm", stands large in the middle, narrow at the side and small in a strip at the bottom. It should have the picture beside the text if there is room, and above it if not. By the end of this guide you will be able to say **whom** to ask for that: the window, the place, the person or nobody. And you will have a number for why the window is the wrong one to ask.',
    question: ['Media queries or container queries: when do you take which?'],
    ask: [
      'Does the component stand in **one** place or in several?',
      'Is this about the skeleton of the page or about a part of it?',
      'Which browsers have to be supported?',
      'Would Grid or Flexbox manage it without any question at all?',
      'Is it perhaps not about width at all, but about printing, movement or dark mode?'
    ],
    plain: 'They do not want to hear "container queries are the new media queries". They want to hear that the two ask different things. One asks how big the window is. The other asks how much room I have here.',
    expects: [
      'One sentence that separates the two.',
      'An example in which the window gives the wrong answer.',
      '`container-type: inline-size` on a box **around** the component.',
      'The price: this box no longer grows with its content.',
      'That media queries stay, for the page, for people and for paper.',
      'That one often needs neither: `auto-fit`, wrapping, `clamp()`.'
    ],
    words: [
      ['Viewport', 'The visible part of the window.'],
      ['Media query', 'Asks about the window, the device or the person.'],
      ['Container query', 'Asks about a box further up.'],
      ['Breakpoint', 'A width at which the layout changes.'],
      ['`container-type`', 'Makes a box measurable. Mostly `inline-size`.'],
      ['`container-name`', 'A name, so that one asks the right box.'],
      ['Inline size', 'The size in the direction of the text, for us the width.'],
      ['Containment', 'A promise that the inside does not influence the outside.'],
      ['cqi', 'One hundredth of the inline size of the container.'],
      ['auto-fit', 'Grid fits in as many columns as there is room for.'],
      ['clamp()', 'A value with a lower and an upper limit.'],
      ['Collapse', 'A box shrinks to 0 because nobody gives it a width.'],
      ['Skeleton', 'The big areas of a page: header, main, side.'],
      ['Style query', 'Asks about a custom property of the box and not about its width.']
    ],
    prereqs: [
      ['mobile-first-media-queries', 'media queries, small first'],
      ['css-layout', 'Grid and Flexbox'],
      ['css-basics', 'the box and its width']
    ],
    analogy: {
      title: 'the tablecloth',
      paras: [
        'You buy a tablecloth. In the shop somebody asks: "How big is your **house**?" This is a strange question. In a big house there can be a small table, and on the terrace of a small one a long table. What counts is the **table**.',
        'A media query asks how big the house is. That is right if you want to know how many rooms you can furnish. For the tablecloth it is only a guess: big house, probably big table. For a long time CSS could ask nothing else, so we all guessed. Now it can measure the table.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 226', title: 'One window of 1000 pixels, three places',
        desc: 'A page in a window of 1000 pixels. Main place 684 wide: the picture beside the text. Side place 260 wide: picture above the text. Strip with four places of 230: picture above the text. The media query would say beside for all of them.',
        caption: 'The window has **one** width. The page has three. So one answer cannot be right for all of them.',
        svg: `${tile(12, 34, 460, true)}${tile(490, 34, 175, false)}${[0, 1, 2, 3].map(i => tile(12 + i * 166, 144, 155, false)).join('')}${T(12, 24, 'main: 684 px', 'd-small')}${T(490, 24, 'side: 260 px', 'd-small')}${T(12, 134, 'strip: four times 230 px', 'd-small')}`
      },
      {
        id: 'whom', viewBox: '0 0 720 230', title: 'Whom do I ask?',
        desc: 'Four rows. The skeleton of the page: the window, @media min-width. The inside of a component: its place, @container. Movement, dark mode, contrast, printing: the person or the paper, @media prefers. As many as fit in: nobody, auto-fit, wrap, clamp.',
        caption: 'Begin at the **bottom**. What needs no question cannot give a wrong answer.',
        svg: `${[['the skeleton: one column or two?', 'the window', '@media (min-width)', bl], ['the inside of a component', 'its place', '@container', ok], ['less movement, dark, on paper', 'the person', '@media (prefers-…), print', ye], ['as many as fit in', 'nobody', 'auto-fit, wrap, clamp()', gr]].map(([a, b, c, f], i) => B(12, 12 + i * 54, 270, 44, gr, [a, 'd-small']) + A(`M286 ${34 + i * 54} H312`) + B(318, 12 + i * 54, 130, 44, f, [b, 'd-bold']) + B(458, 12 + i * 54, 250, 44, no, [c, M])).join('')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 208', title: 'Why the box may not ask itself',
        desc: 'On the left a circle: the tile is wide, so the picture goes beside the text, so the content becomes narrower, so the tile becomes narrow, so the picture goes above, so the tile becomes wide again. On the right: the place has its width from outside, and the tile inside follows it.',
        caption: 'So the place promises: "My width does not depend on my content." This is what `inline-size` means.',
        svg: `${T(12, 22, 'the tile asks itself', 'd-bold')}${B(12, 36, 150, 48, bad, ['wide:', 'd-small'], ['picture beside', 'd-small'])}${A('M166 60 H206')}${B(212, 36, 130, 48, gr, ['becomes', 'd-small'], ['narrower', 'd-small'])}${A('M277 88 V128')}${B(192, 134, 150, 48, bad, ['narrow:', 'd-small'], ['picture above', 'd-small'])}${A('M188 158 H148')}${B(12, 134, 130, 48, gr, ['becomes', 'd-small'], ['wider again', 'd-small'])}${A('M77 130 V90')}<path class="d-line d-dash" d="M366 12 V196"/>${T(390, 22, 'the tile asks its place', 'd-bold')}${B(390, 36, 318, 146, ok)}${T(402, 58, '.place, width from outside', M)}${B(410, 72, 278, 96, gr, ['.tile', 'd-mono'], ['may do inside what it likes', S])}`
      },
      {
        id: 'wrong', viewBox: '0 0 720 176', title: 'How often is the window wrong?',
        desc: 'Bars. Media query at 600: 53 percent of the cases wrong. The best possible one, never: 42 percent wrong. Container query at 420: 0 percent.',
        caption: 'Worked out for all windows from 320 to 1600 pixels and the three places. We tried **every** breakpoint.',
        svg: `${[['@media at 600', 53, bad], ['the best one of all', 42, ye], ['@container at 420', 0, ok]].map(([n, v, f], i) => T(12, 40 + i * 46, n, 'd-small') + `<rect class="${f}" x="180" y="${20 + i * 46}" width="${Math.max(3, v * 7.6)}" height="32" rx="5"/>` + T(190 + v * 7.6, 41 + i * 46, v + ' % wrong', 'd-small')).join('')}${T(12, 164, 'the best one says "never beside", at every width', S)}`
      },
      {
        id: 'nearest', viewBox: '0 0 720 196', title: 'Without a name, the nearest one is asked',
        desc: 'Three nested boxes: page container, place, tile, and inside the tile a small box that is also a container. A question without a name from the button is answered by the small box. With the name place it goes past it to the place.',
        caption: 'As soon as two containers sit in one another, give them names.',
        svg: `${B(12, 12, 696, 172, gr)}${T(26, 34, 'main, a container too', 'd-small')}${B(30, 46, 660, 126, ok)}${T(44, 68, 'place: 684 px', 'd-bold')}${B(48, 82, 300, 76, ye)}${T(62, 104, 'small box: 280 px', 'd-bold')}${B(62, 116, 110, 32, bl, ['a button', 'd-small'])}${A('M176 126 H226')}${T(232, 131, '@container', M)}${T(380, 104, '@container place', M)}<path class="d-arrow" d="M176 142 C 300 168 420 150 440 114"/>`
      }
    ],
    steppers: [{
      id: 'grow', viewBox: '0 0 720 320', title: 'The window grows, and each place answers for itself',
      desc: 'Seven frames of the page at windows of 360, 430, 480, 700, 900, 1000 and 1400 pixels. The main tile puts its picture beside the text from 452 on. At 900 the side column appears and becomes narrow again. The strip fits in more and more small tiles.',
      svg: `<g class="step-frame" data-caption="Step 1: a phone with 360 pixels. All three places are 328 wide, so the picture is above the text.">${fr(360, 'Small first: this also works without any query.')}</g>
        <g class="step-frame" data-caption="Step 2: 430 pixels. Not quite enough yet, because the padding takes 32.">${fr(430, 'Place: 398. The question is about 420 in the place, not in the window.')}</g>
        <g class="step-frame" data-caption="Step 3: 480 pixels. Now each place has 448, and the picture moves beside the text. In the strip only one fits in, so it has the same room.">${fr(480, 'A media query at 600 would still say above. All three wrong.')}</g>
        <g class="step-frame" data-caption="Step 4: 700 pixels. The two big tiles stay as they are. In the strip two now fit in, and both are small.">${fr(700, 'The strip asked nobody. auto-fit found room for two.')}</g>
        <g class="step-frame" data-caption="Step 5: 900 pixels. The one breakpoint of the page: a side column of 260 appears.">${fr(900, 'The window has grown, and the side place has become narrower!')}</g>
        <g class="step-frame" data-caption="Step 6: 1000 pixels. The side tile has long gone back to picture above.">${fr(1000, 'Nobody wrote a rule for this. It simply measured its place.')}</g>
        <g class="step-frame" data-caption="Step 7: 1400 pixels. The main place becomes wider and wider, the others do not.">${fr(1400, 'One tile, one rule, three places.')}</g>`
    }],
    bigPicture: [
      'For fifteen years, we have guessed. "The window is wide, so there will be room for the tile." As long as each component stood in exactly one place, that was all right. Since we have been building with components, it is no longer true.',
      { figure: 'three' },
      'At 900 pixels something funny even happens on our page: the window becomes **wider**, a side column appears, and the tile in it becomes **narrower**. No question about the window can express this. So the answer in the interview is not "the new thing instead of the old thing". It is: page asks window, component asks place.'
    ],
    stepsIntro: [
      'We build the page of the tourist office in the order in which you should also think: first without any question, then the window, then the place, and at the end the person.'
    ],
    steps: [
      {
        title: 'ask nobody, as long as it works',
        body: [
          'The strip at the bottom should show as many tiles as there is room for. For this you need no query: `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))`. Grid counts for itself.',
          'Text grows with `clamp()`, and rows of buttons break with `flex-wrap`. Each query that you do not write cannot be forgotten when somebody adds a column.',
          { figure: 'whom' }
        ]
      },
      {
        title: 'let the window decide the skeleton',
        body: [
          'One column or two? Here the window is **right** to ask, because the page has nothing else around it. In our CSS there is exactly one such breakpoint, at 900. `@media (min-width: 900px)` gives the body a side column.',
          'If you have six breakpoints for the page, some of them are mostly meant for components. These move in the next step.'
        ]
      },
      {
        title: 'put a box around the tile and make it measurable',
        body: [
          '`.place { container: place / inline-size }`. This is the short form for the name and the type. From now on, everything inside may ask how wide this box is.',
          'It has to be a box **around** the tile. A box cannot ask itself, otherwise it would run in circles.',
          { figure: 'loop' }
        ]
      },
      {
        title: 'ask the place',
        body: [
          'First write the tile for little room, picture above the text. Then: `@container place (min-width: 420px)`, and in it the picture goes beside the text. It reads like a media query, but the 420 means the place.',
          'Where does the 420 come from? From the **tile**: from there on, the title fits beside the picture without breaking three times. Not from a list of phones.',
          { stepper: 'grow' }
        ]
      },
      {
        title: 'know the price',
        body: [
          'With `inline-size` the box promises that its width does not depend on its content. If its parent then asks "how wide would you like to be?", it says: zero. In an ordinary block or in a grid cell you do not notice this, because there the width comes from outside.',
          'In a Flexbox row, in an `inline-block` or with `width: fit-content`, the box **collapses**. So there you give it `flex: 1` or a width. If a tile suddenly disappears after you have added `container-type`, this is nearly always the reason.',
          'Take `inline-size` and not `size`. With `size`, the height would count too, and then the box would also have no height any more.'
        ]
      },
      {
        title: 'let sizes grow with the place',
        body: [
          'There are units for this too: `1cqi` is one hundredth of the place. `clamp(1.1rem, 0.8rem + 3cqi, 1.9rem)` gave a heading of 20.6 pixels in the side column and 30.4 in the middle.',
          'Always with a part in `rem`, so that it also grows if somebody enlarges the text in the browser. And if there is no container, `cqi` counts by the window. That looks nearly right, and so nobody notices it.',
          { figure: 'nearest' }
        ]
      },
      {
        title: 'and ask the person',
        body: [
          'Three questions belong neither to the page nor to the component, but to whoever is sitting in front of it: less movement, light or dark, more contrast. For these, `@media` stays, even deep inside a component. A place has no opinion on movement.',
          'Printing too: `@media print` hides the side column and the strip. Try it out once. Tourist offices print a lot.',
          'There are also questions about the device, like `(hover: hover)`: does the pointer stay above something at all? Enlarging the picture under the mouse is nice, but on a touch screen it hangs there after tapping.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How wrong is guessing?' },
      'We did not want to claim it, we wanted to count it. A small program works out how wide each of the three places is, for every window from 320 to 1600 pixels. Then it compares: what would be right in this place, and what does a media query say?',
      { figure: 'wrong' },
      'With the usual breakpoint at 600, the answer was wrong in 53 % of the cases. Then we tried every other one. The best was no breakpoint at all: "always put the picture above". Even so, 42 % were wrong. This is not a question of the right number. The **question** is the wrong one.',
      { h3: 'What the old way looked like' },
      'Before 2023, one helped oneself with classes: `tile--wide` in the middle, `tile--narrow` at the side. That works as long as somebody thinks of it. Then the editor moves an event from the middle to the side, the class stays, and the picture squashes the text into a column of eight letters. The place has changed and the class does not know it. Other teams measured with JavaScript, with a ResizeObserver on each tile. This is right, but it comes too late: first the wrong form is painted, and then it jumps. The container query is right **before** the first painting, because the browser itself measures while laying out.',
      { h3: 'Which one, then?' },
      { table: { title: 'Six ordinary cases', head: ['What should happen', 'Whom to ask', 'Why'], rows: [['The menu becomes a button', 'the window', 'it stands across the whole page'], ['The tile puts its picture beside', 'the place', 'it stands in several places'], ['Three tiles instead of two', 'nobody', 'auto-fit counts itself'], ['The heading gets bigger', 'the place, with cqi', 'it belongs to the tile'], ['Nothing moves any more', 'the person', 'it is a setting'], ['A compact kind of tile on purpose', 'a class or a style query', 'it is a decision, not a width']] } },
      { callout: { kind: 'staff', paras: ['A good sentence for the interview: "I write a component so that I could give it to another team. It must not know in which window it stands." After that, nobody asks whether you have understood container queries.'] } }
    ],
    staffIntro: 'Whoever writes components for others decides with this question whether these can be used anywhere, or only where they were made.',
    staffPoints: [
      { title: 'Who owns the box around it?', body: [
        'If the component brings its own container along, it works everywhere, but there is one more box in the page, and it can collapse in a Flexbox row. If the page provides the container, somebody forgets it. I prefer the first way for components in a library, with the box **inside** the component and a sentence in the documentation: "Takes the width that you give it." Then it is a contract, and not a surprise.'
      ] },
      { title: 'Breakpoints of the page belong to one team', body: [
        'With container queries, many page breakpoints become superfluous. That is the moment to tidy up: two or three for the skeleton, as fixed numbers in one place, and a lint rule that forbids `@media (min-width)` in the files of the components. `prefers-reduced-motion` and `print` stay allowed. In one project of mine, eleven breakpoints became two, and the arguments about "tablet" stopped.'
      ] },
      { title: 'Test the place, not the phone', body: [
        'A tile has three or four interesting widths: just under and just over its limit, very narrow, and very wide. Put it into boxes of exactly these widths on one page and compare pictures in the build. This is faster and finds more than twelve simulated phones. The page itself then needs only one test each on the left and on the right of its own breakpoint.'
      ] },
      { title: 'Bring the old ones over when you touch them', body: [
        'Nobody needs a big conversion project. Start with the component that stands in the most places, because that is where the special classes are: `tile--sidebar`, `tile--footer`. Each of them is a guess about the place. Write the container query, delete the classes, and compare pictures from before and after. Leave components that stand in only one place alone. Their media query is right.'
      ] }
    ],
    walks: [
      { label: 'page.html: the same tile in three places', lang: 'html',
        code: `<body>
  <main>
    <div class="place"><article class="tile"><img src="lanterns.jpg" alt=""><div><h2>Lantern walk</h2><p>Friday, 6 pm, from the old mill</p></div></article></div>
  </main>
  <aside>
    <div class="place"><!-- the same tile --></div>
  </aside>
  <footer>
    <div class="place"><!-- three or four of them in a row --></div>
  </footer>
</body>`,
        notes: [
          'The tile is the same everywhere, without any special class.',
          '`.place` is the box that is measured. It does nothing else.',
          'The picture has an empty `alt`, because the text beside it says everything.'
        ] },
      { label: 'tile.css: four questions in the right order', lang: 'css',
        code: `/* 1. The page asks the window. */
body { display: grid; gap: 24px; padding: 16px; }
@media (min-width: 900px) { body { grid-template-columns: minmax(0, 1fr) 260px; } footer { grid-column: 1 / -1; } }

/* 2. The strip asks nobody. It fits in as many as there is room for. */
footer { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); }

/* 3. The tile asks its place. */
.place { container: place / inline-size; }
.tile  { display: grid; gap: 12px; }                                   /* small first, so it is right without a query too */
.tile h2 { font-size: clamp(1.1rem, 0.8rem + 3cqi, 1.9rem); }          /* 1cqi is one hundredth of the place */
@container place (min-width: 420px) { .tile { grid-template-columns: 40% 1fr; align-items: center; } }

/* 4. And some questions are for the person or the paper. */
@media (prefers-reduced-motion: no-preference) { .tile img { transition: scale 200ms; } .tile:hover img { scale: 1.03; } }
@media print { aside, footer { display: none; } }`,
        notes: [
          '`minmax(0, 1fr)` lets the main column become narrower than its content. Without it, a long word pushes the page apart.',
          '`min(220px, 100%)` protects against a place that is itself narrower than 220.',
          'The grid is written small first. A browser that does not know `@container` shows the tile with the picture above, and that is all right.'
        ] },
      { label: 'widths.js: how often is the window wrong?', lang: 'js',
        code: `// How wide is each place really? The same sums as in tile.css, for every window.
import { readFileSync } from 'node:fs';
import { transform } from 'lightningcss';

export function places(win) {
  const inside = win - 32, two = win >= 900;                       // padding, and the one page breakpoint
  const n = Math.max(1, Math.floor((inside + 16) / (220 + 16)));   // auto-fit: how many of 220 fit in
  return { main: two ? inside - 24 - 260 : inside, side: two ? 260 : inside, strip: (inside - 16 * (n - 1)) / n };
}
export const beside = width => width >= 420;                        // from here on, the picture fits beside the text

console.log('window   main  side  strip   right for each place      a media query at 600 says');
for (const win of [360, 700, 1000, 1400]) {
  const p = places(win), show = w => (beside(w) ? 'beside' : 'below');
  console.log(String(win).padEnd(8), ...Object.values(p).map(w => String(Math.round(w)).padStart(4)), '  ', Object.values(p).map(show).join(', ').padEnd(25), win >= 600 ? 'beside, beside, beside' : 'below, below, below');
}

// Is there a better number than 600? We try them all.
const windows = Array.from({ length: 1281 }, (_, i) => 320 + i), wrongAt = limit => windows.reduce((sum, win) => sum + Object.values(places(win)).filter(w => beside(w) !== (win >= limit)).length, 0);
const all = Array.from({ length: 1400 }, (_, i) => 300 + i).map(limit => [wrongAt(limit), limit]).sort((a, b) => a[0] - b[0]);
console.log('best breakpoint:', all[0][1], 'wrong in', (all[0][0] / (windows.length * 3) * 100).toFixed(0) + ' %', ' at 600:', (wrongAt(600) / (windows.length * 3) * 100).toFixed(0) + ' %');

const size = place => Math.min(1.9 * 16, Math.max(1.1 * 16, 0.8 * 16 + 0.03 * place));
console.log('heading in px:', [260, 328, 684, 1084].map(w => \`\${w} -> \${size(w).toFixed(1)}\`).join(', '));
console.log('a parser accepts tile.css:', transform({ filename: 'tile.css', code: readFileSync(new URL('tile.css', import.meta.url)), minify: true }).code.toString().match(/@container[^{]+/)[0]);`,
        notes: [
          'Run with Node 24. It works out the widths with the same rules as the CSS. It does not draw anything.',
          'At 1000 pixels: 684, 260 and 230. Right would be beside, below, below. The media query says three times beside.',
          'It printed: `best breakpoint: 1601 wrong in 42 %   at 600: 53 %`. 1601 lies above our widest window, so it means never.',
          'Lightning CSS 1.33 accepted tile.css. We did not look at it in a real browser.'
        ] },
      { label: 'Finding out why a query is silent', lang: 'js',
        code: `// Paste into the console of the page: which box would be asked, and how wide is it?
function asked(element, name) {
  for (let box = element.parentElement; box; box = box.parentElement) {
    const { containerType, containerName } = getComputedStyle(box);
    if (containerType !== 'normal' && (!name || containerName.split(' ').includes(name))) return { box, width: box.clientWidth, name: containerName };
  }
  return 'nobody: no box further up has a container-type';
}
asked(document.querySelector('.tile'), 'place');`,
        notes: [
          'It begins at the **parent**. An element never asks itself.',
          'The width that counts is that of the content, without padding. `clientWidth` includes padding, so give the container none.',
          'The three usual causes: nobody is a container, the wrong name, or the box has collapsed to 0.'
        ] }
    ],
    demos: [
      {
        title: 'The page in a window that you can pull',
        intro: 'Pull the window. Compare what each place needs with what a media query at 600 would say.',
        markup: `<div class="demo-controls"><label>Window <input type="range" class="cq-win" min="320" max="1600" step="10" value="1000"></label></div><div class="demo-stage"><ul class="cq-list"></ul></div><p class="demo-readout cq-read" aria-live="polite"></p>`,
        css: '.cq-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}.cq-list li{display:grid;gap:4px}.cq-bar{height:22px;border-radius:5px;background:#334155;border:2px solid #34d399;box-sizing:border-box}.cq-bar.cq-bad{border-color:#f87171}:root[data-theme="light"] .cq-bar{background:#e2e8f0;border-color:#047857}:root[data-theme="light"] .cq-bar.cq-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const win = +$('.cq-win').value, inside = win - 32, two = win >= 900, n = Math.max(1, Math.floor((inside + 16) / 236));
            const p = [['Main', two ? inside - 284 : inside], ['Side', two ? 260 : inside], ['Strip, ' + n + (n > 1 ? ' tiles' : ' tile'), (inside - 16 * (n - 1)) / n]], word = b => b ? 'beside' : 'above'; let bad = 0;
            G.put($('.cq-list'), ...p.map(([name, w]) => { const right = w >= 420, guess = win >= 600; if (right !== guess) bad++; return G.el('li', {}, name + ': ' + Math.round(w) + ' px. Picture ' + word(right) + (right === guess ? '.' : ', but the window says ' + word(guess) + '.'), G.el('div', { class: 'cq-bar' + (right === guess ? '' : ' cq-bad'), style: 'width:' + Math.min(100, w / 13.2) + '%' })); }));
            G.put($('.cq-read'), 'Window ' + win + ': the media query is wrong in ' + bad + ' of 3 places. The container query in none.');
          }
          $('.cq-win').addEventListener('input', draw); draw();
        },
        read: 'Go slowly from 880 to 920. The window grows, and the side place shrinks.'
      },
      {
        title: 'Whom do you ask?',
        intro: 'Eight wishes. Decide for each who has the answer.',
        markup: `<div class="demo-stage"><p><b class="cw-q"></b></p><p class="cw-a"></p></div><div class="demo-controls cw-who"></div><div class="demo-controls"><button type="button" class="cw-next">Next wish</button></div><p class="demo-readout cw-read" aria-live="polite"></p>`,
        css: '.cw-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), who = ['the window', 'the place', 'the person', 'nobody'];
          const Q = [['On a big screen, the page gets a second column.', 0, 'The skeleton has only the window around it.'], ['The price in the tile moves beside the name if there is room.', 1, 'The tile stands in several places, and each has its own width.'], ['As many tiles in a row as fit in.', 3, 'repeat(auto-fit, minmax(…)) counts by itself.'], ['No animation for people who get dizzy.', 2, 'prefers-reduced-motion is a setting of the person.'], ['The heading of the tile is bigger in the middle than at the side.', 1, 'cqi grows with the place.'], ['Tags jump to the next line if the row is full.', 3, 'flex-wrap: wrap. No query at all.'], ['The main menu becomes a button on the phone.', 0, 'It stands across the whole page, so the window is its place.'], ['Dark at night, if the phone is dark.', 2, 'prefers-color-scheme, or light-dark().']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.cw-q'), 'Finished.'); G.put($('.cw-a'), right + ' of 8 right.'); G.put($('.cw-read'), 'Two for each: window, place, person, nobody.'); G.put($('.cw-next'), 'Once more'); return; } G.put($('.cw-next'), 'Next wish'); G.put($('.cw-q'), Q[i][0]); G.put($('.cw-a'), ''); G.put($('.cw-read'), 'Wish ' + (i + 1) + ' of 8. Who has the answer?'); }
          G.put($('.cw-who'), ...who.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.cw-a'), Q[i][2]); G.put($('.cw-read'), (ok ? 'Yes, ' : 'No, ') + who[Q[i][1]] + '.'); }); return b; }));
          $('.cw-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.cw-read'), 'First decide who has the answer.'); return; } i++; show(); }); show();
        },
        read: 'If you hesitate between window and place, ask: could the same thing stand somewhere else tomorrow?'
      }
    ],
    mistakes: [
      { wrong: '"Container queries replace media queries."', right: 'They ask something else. Page, person and paper stay with `@media`.' },
      { wrong: '`.tile { container-type: inline-size }` and then asking about `.tile` itself.', right: 'A box around it. Nobody asks themselves.' },
      { wrong: 'A container in a Flexbox row without a width.', right: '`flex: 1`, or it collapses to 0.' },
      { wrong: '`container-type: size` because it sounds more complete.', right: '`inline-size`. Otherwise the height is gone too.' },
      { wrong: 'Classes like `tile--sidebar`.', right: 'One tile that measures its place.' },
      { wrong: '420 because of some phone.', right: '420 because from there on the tile looks good.' },
      { wrong: 'A query for the number of columns.', right: 'First try `auto-fit`.' }
    ],
    say: [
      'The page asks the window, the component asks its place. That is the whole difference.',
      'I first try it without any question: auto-fit, wrapping, clamp. Only then do I write a query.',
      'The measured box promises that its width does not depend on its content. So in a Flexbox row it needs a width.',
      'Movement, dark mode and printing are questions for the person, so there it stays with media queries.'
    ],
    follow: [
      ['What are style queries?', 'They ask about a custom property of a container and not about its width: `@container style(--kind: compact)`. This is useful if the kind of the tile is a decision and has nothing to do with room. One does not even need a container-type for it. According to the web platform data they have worked in all large browsers since May 2026, Firefox 151 was the last. So on a public page I would still take a class today, or make sure that it also looks all right without it.'],
      ['What about old browsers?', 'Size queries came in Chrome 105, Safari 16 and Firefox 110, the last in February 2023. Since August 2025 they have counted as widely available. For older ones it is enough to write small first: they skip the block and show the simple form. I would not load a polyfill for this. It measures with JavaScript and makes exactly the devices slow that are already slow. If a layout really breaks without the query, `@supports (container-type: inline-size)` helps.'],
      ['Are container queries slow?', 'Not in an ordinary number. The browser has to know the width of the box before it can work out the style inside it, so it goes through such a piece in two rounds. It is allowed to do so because of the promise that the inside does not influence the outside. I would become attentive with hundreds of containers nested in one another. We did not measure that here. In such a case I would look at a recording in the Performance panel and make only the outer box a container.'],
      ['Can I use a variable in the condition of a media query?', 'No. `@media (min-width: var(--tablet))` does not work, because custom properties belong to elements, and a media query is not asked by any element. For breakpoints of the page I therefore use a fixed number, or Sass writes it in for me. This is one more reason to have few of them. In a component, the number stands right beside the rule anyway, and it belongs only to this component.'],
      ['How do you test it?', 'On a test page I put the tile into boxes of 260, 419, 420 and 700 pixels and compare pictures in a real browser. jsdom has no layout, so it does not notice anything. In addition a test at 200 % zoom, because then the place becomes half as wide, and many forget it. The logic behind it, how wide the places become, can be worked out in advance as we do here. That is how I find the window in which it becomes tight.']
    ],
    quiz: [
      ['The window grows from 899 to 900. What happens to the tile at the side?', 'It becomes narrower, because now a side column of 260 appears.'],
      ['What does 420 mean in `@container place (min-width: 420px)`?', 'The width of the box called place, not of the window.'],
      ['A tile disappears after `container-type` was added. Why?', 'It probably stands in a Flexbox row, and its box has collapsed to 0.'],
      ['Two containers sit in one another. Which one answers without a name?', 'The nearest one further up.'],
      ['`cqi` without a container?', 'It then counts by the window.'],
      ['Whom do you ask for less movement?', 'The person, with `@media (prefers-reduced-motion)`.'],
      ['What is the best breakpoint for a tile in three places?', 'None. The window is the wrong one to ask.']
    ],
    takeaways: [
      'Page asks window, component asks place.',
      'First try to ask nobody.',
      'The box around it is measured.',
      'Its width comes from outside.',
      'Names for nested containers.',
      'The limit comes from the tile, not from the phone.',
      'The person stays with @media.',
      'Small first, then no fallback is needed.'
    ],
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
      good: [
        'Page skeleton: @media (min-width). Inside of a component: @container, with .place { container: place / inline-size } around it. Person and paper: @media (prefers-…), print. As many as fit: auto-fit, wrap, clamp, no query.',
        'An element never asks itself; nearest container answers unless named. inline-size: width must come from outside, so flex: 1 in a flex row or it collapses. 1cqi = 1 % of the container (window if none). Write small first.'
      ],
      code: { lang: 'css', tags: ['css', 'responsive'], src: "/* nobody: Grid counts for itself */\n.strip { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); }\n\n/* the window: the skeleton of the page */\n@media (min-width: 900px) { body { grid-template-columns: minmax(0, 1fr) 260px; } }\n\n/* the place: the inside of the component */\n.place { container: place / inline-size; }              /* name / type, on a box AROUND the tile */\n.tile  { display: grid; gap: 12px; }                    /* small first */\n@container place (min-width: 420px) { .tile { grid-template-columns: 40% 1fr; } }\n.tile h2 { font-size: clamp(1.1rem, 0.8rem + 3cqi, 1.9rem); }\n\n/* in a flex row the container needs a width */\n.row > .place { flex: 1; }\n\n/* the person and the paper */\n@media (prefers-reduced-motion: reduce) { .tile { transition: none; } }\n@media print { aside { display: none; } }" }
    }
  });
})();
