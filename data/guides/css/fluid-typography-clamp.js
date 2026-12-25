(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Coordinates for the curves: width 0 to 1600 on x, size 0 to 60 on y.
  const X = w => 60 + w * .4, Y = s => 220 - s * 3.4;
  const axes = () => `${L('M60 20 V220 H704')}${[360, 1280].map(w => `${L(`M${X(w)} 220 V${Y(52)}`, 'd-line d-dash')}${T(X(w), 238, String(w), S + ' d-mid')}`).join('')}${[28, 48].map(s => T(52, Y(s) + 4, String(s), S + ' d-end')).join('')}${T(382, 256, 'width of the window in px', S + ' d-mid')}`;
  // Stepper frame: window, CSS width, the size in CSS px, the size on the screen.
  const fr = (z, a, b, note, k = 'd-dim', first = 'font-size: 4vw') => { const row = (y, n, css, seen, kind) => `${T(14, y + 26, n, M)}${B(250, y, 130, 42, 'f-blue', [css + ' px', R])}${A(`M380 ${y + 21} H436`)}${T(408, y + 12, 'x ' + z, S + ' d-mid')}<rect class="${kind}" x="440" y="${y}" width="${seen * 1.5}" height="42" rx="6"/>${T(450 + seen * 1.5, y + 26, seen + ' px', 'd-bold d-small')}`; return `${T(315, 24, 'size in CSS', S + ' d-mid')}${T(500, 24, 'size on the screen', S + ' d-mid')}${row(36, first, a[0], a[1], a[2])}${row(96, 'clamp(rem + vw)', b[0], b[1], b[2])}${T(14, 24, `zoom ${z * 100}%, window ${Math.round(1280 / z)} px`, 'd-bold d-small')}${T(360, 170, note, k + ' d-mid')}`; };

  registerGuide('fluid-typography-clamp', {
    schema: 2,
    id: 'fluid-typography-clamp', track: 'css', order: 14, level: 'Hard',
    title: 'Zoom-safe fluid typography with clamp()',
    concepts: ['css', 'typography', 'clamp', 'responsive design', 'accessibility', 'zoom'],
    verified: '2026-12-25',
    goal: 'A heading is written with `font-size: 4vw`. It looks wonderful on every screen. Then somebody with weak eyes presses Ctrl and plus, and plus again, and the heading does not become one pixel bigger. By the end of this guide you will be able to let a text grow smoothly from the phone to the desktop, calculate the numbers for `clamp()` from two sizes, explain why the zoom fails with viewport units alone, and check with one division whether your heading is safe.',
    question: ['Zoom-safe fluid typography with `clamp()`: how do you calculate it, and why is a font size in `vw` alone a problem?'],
    ask: [
      'What do the **three values** in `clamp(MIN, PREFERRED, MAX)` mean?',
      'How do you calculate a size that is 28px on a phone and 48px on a desktop?',
      'Why does a text in `vw` **not grow** when somebody zooms?',
      'Why `rem` for the limits, and how do you **test** all this?'
    ],
    plain: 'A heading should be big on a big screen and small on a small one, without jumps. And if somebody needs bigger letters, they must get them. How do you do both with one line?',
    expects: [
      'That you read `clamp()` as "the middle one, but not below and not above".',
      'That you can calculate slope and starting value from **two points**.',
      'That you explain the zoom: the window becomes **narrower**, and `vw` with it.',
      'That you mix `rem` for the person with `vw` for the screen.',
      'That you know the simple rule: the biggest size at most **2.5 times** the smallest.'
    ],
    words: [
      ['Viewport', 'The window through which one sees the page. Its width is measured in CSS pixels.'],
      ['`vw`', 'One hundredth of the width of the viewport. At 1280 pixels, 1vw is 12.8 pixels.'],
      ['`rem`', 'The font size of the root element. It is 16 pixels unless somebody has changed it.'],
      ['`clamp(a, b, c)`', 'Takes b, but never less than a and never more than c.'],
      ['Fluid', 'A size that changes evenly with the width, without steps.'],
      ['Breakpoint', 'A width at which other rules begin to apply.'],
      ['Slope', 'By how many pixels the text grows when the window becomes one pixel wider.'],
      ['Zoom', 'The browser draws everything bigger. For the page, the window then has fewer CSS pixels.'],
      ['WCAG 1.4.4', 'A rule for accessible pages: text can be enlarged to 200 per cent without losing content.'],
      ['WCAG 1.4.10', 'At a width of 320 CSS pixels, nobody has to scroll in two directions.'],
      ['Type scale', 'A small set of sizes that fit together: text, small heading, big heading.'],
      ['`cqi`', 'One hundredth of the width of a container, in place of the window.'],
      ['`ch`', 'The width of the character 0. Good for the length of a line.'],
      ['Unitless line height', '`line-height: 1.5` without a unit. It grows together with the text.']
    ],
    prereqs: [['mobile-first-media-queries', 'breakpoints and how a phone sees the page'], ['box-model', 'pixels, em and rem'], ['accessibility-basics', 'why people enlarge text']],
    analogy: {
      title: 'the drawer of letters in the print shop',
      paras: [
        'In the letterpress on Inkwell Lane, Tamsin chooses the letters by the size of the paper. A small card gets small letters, a poster gets big ones. She has a rule for it: for each hand\'s width of paper, one size bigger. But there are two ends of the drawer. Below the smallest letters nobody can read, and there are none bigger than the biggest.',
        'One day a customer says: "Please make it bigger, I cannot read it." If Tamsin only looks at the paper, she says: "The paper is the same, so the letters are the same." That is `vw` alone. A good printer has a second rule: when somebody asks for bigger letters, they get bigger letters, whatever the paper.'
      ]
    },
    figures: [
      {
        id: 'curve', viewBox: '0 0 720 268', title: 'One line with two ends',
        desc: 'The font size of the heading over the width of the window. Up to 360 pixels it is 28. Then it rises evenly to 48 at 1280 pixels. From there on it stays at 48. The three parts belong to the three values in clamp.',
        caption: 'Three parts, three values: the **floor**, the **slope** and the **ceiling**.',
        svg: `${axes()}<path class="d-arrow-good" style="marker-end:none" d="M${X(0)} ${Y(28)} H${X(360)} L${X(1280)} ${Y(48)} H${X(1600)}"/>${T(X(90), Y(28) - 12, 'MIN 1.75rem', 'd-bold d-small')}${T(X(590), Y(47), '1.2609rem + 2.1739vw', M + ' d-mid')}${T(X(1330), Y(48) - 12, 'MAX 3rem', 'd-bold d-small')}${B(X(640) - 34, Y(34.1) + 14, 68, 28, 'f-blue', ['34.1', R])}<circle class="f-blue" cx="${X(640)}" cy="${Y(34.1)}" r="5"/>`
      },
      {
        id: 'points', viewBox: '0 0 720 226', title: 'From two points to the formula',
        desc: 'Point one: 360 pixels wide, 28 pixels high. Point two: 1280 wide, 48 high. Slope: 20 divided by 920 is 0.021739, that is 2.1739vw. Rest: 28 minus 0.021739 times 360 is 20.17 pixels, that is 1.2609rem.',
        caption: 'Two divisions and one subtraction. The rest is the size the line would have at width **zero**.',
        svg: `${B(12, 20, 170, 60, 'f-blue', ['phone', S], ['360 wide, 28 high', 'd-bold d-small'])}${B(12, 120, 170, 60, 'f-blue', ['desktop', S], ['1280 wide, 48 high', 'd-bold d-small'])}${A('M182 50 C210 50 210 60 236 60')}${A('M182 150 C214 150 208 78 236 74')}
          ${B(240, 30, 220, 74, 'f-yellow', ['(48 - 28) / (1280 - 360)', M], ['= 0.021739', 'd-bold d-small'])}${B(240, 134, 220, 74, 'f-yellow', ['28 - 0.021739 x 360', M], ['= 20.17 px', 'd-bold d-small'])}${A('M350 104 V130')}
          ${A('M460 67 H506', '-good')}${B(510, 38, 198, 58, 'f-green', ['2.1739vw', 'd-mono d-small d-bold'], ['times 100', S])}${A('M460 171 H506', '-good')}${B(510, 142, 198, 58, 'f-green', ['1.2609rem', 'd-mono d-small d-bold'], ['divided by 16', S])}`
      },
      {
        id: 'zoom', viewBox: '0 0 720 240', title: 'What the page notices when you zoom',
        desc: 'The same browser window. At 100 per cent it is 1280 CSS pixels wide, 1vw is 12.8 pixels. At 200 per cent it is 640 CSS pixels wide, 1vw is 6.4 pixels, and each pixel is drawn twice as big. 6.4 times 2 is 12.8 again.',
        caption: 'The zoom makes each pixel **twice as big** and `vw` **half as big**. Together, nothing happens.',
        svg: `${[[12, '100%', '1280 CSS pixels wide', '1vw = 12.8 px', 'drawn x 1', '12.8'], [372, '200%', '640 CSS pixels wide', '1vw = 6.4 px', 'drawn x 2', '12.8']].map(([x, z, w, v, d, r], i) => `${B(x, 30, 336, 150, 'f-none', ['', R])}${T(x + 168, 22, 'zoom ' + z, 'd-bold d-small d-mid')}${L(`M${x + 14} 58 H${x + 322}`)}${T(x + 168, 52, w, S + ' d-mid')}${B(x + 20, 76, 140, 40, i ? 'f-orange' : 'f-blue', [v, M])}${B(x + 180, 76, 136, 40, i ? 'f-orange' : 'f-blue', [d, R])}${B(x + 80, 130, 176, 38, 'f-red', ['on the screen: ' + r, 'd-bold d-small'])}`).join('')}${T(360, 214, 'the text stays as small as it was', 'd-bad d-mid')}`
      },
      {
        id: 'ratio', viewBox: '0 0 720 226', title: 'How much bigger does it get at 500%?',
        desc: 'Window of 1280 pixels. Body text 16 to 20, ratio 1.25: reaches 400 per cent of its size. Heading 28 to 48, ratio 1.71: 292 per cent. Heading 48 to 120, ratio 2.5: exactly 200 per cent. Poster 32 to 120, ratio 3.75: only 133 per cent.',
        caption: 'Browsers zoom up to 500 per cent. With a ratio of up to **2.5**, the text reaches double its size on every window.',
        svg: `${[['text, 16 to 20', '1.25', 400, 'f-green'], ['heading, 28 to 48', '1.71', 292, 'f-green'], ['big heading, 48 to 120', '2.5', 200, 'f-yellow'], ['poster, 32 to 120', '3.75', 133, 'f-red']].map(([n, q, v, k], i) => `${T(14, 43 + i * 46, n, R)}${T(200, 43 + i * 46, q, 'd-bold d-small')}<rect class="${k}" x="250" y="${22 + i * 46}" width="${v}" height="32" rx="6"/>${T(262 + v, 43 + i * 46, v + '%', 'd-bold d-small')}`).join('')}${L('M450 14 V200', 'd-line d-dash')}${T(450, 216, '200%: must be reached', S + ' d-mid')}${T(200, 14, 'MAX / MIN', S)}`
      },
      {
        id: 'two', viewBox: '0 0 720 200', title: 'Two people decide about the size',
        desc: 'The rem part listens to the person: font size in the browser settings, and zoom. The vw part listens to the screen: the width of the window. Both together give the size. MIN and MAX in rem listen to the person, too.',
        caption: 'If one of the two is missing, somebody is not heard: with `vw` alone the person, with `rem` alone the screen.',
        svg: `${B(12, 22, 230, 60, 'f-green', ['the person', 'd-bold d-small'], ['letters in the settings, zoom', S])}${B(12, 118, 230, 60, 'f-blue', ['the screen', 'd-bold d-small'], ['width of the window', S])}${A('M242 52 H316', '-good')}${A('M242 148 H316')}${B(320, 26, 150, 52, 'f-green', ['1.2609rem', M])}${B(320, 122, 150, 52, 'f-blue', ['2.1739vw', M])}${T(395, 106, '+', 'd-bold d-mid')}${A('M470 52 C510 56 514 80 536 90')}${A('M470 148 C510 144 514 120 536 110')}${B(540, 70, 168, 60, 'f-purple', ['the size', 'd-bold d-small'], ['between two rem limits', S])}`
      }
    ],
    steppers: [{
      id: 'plus', viewBox: '0 0 720 184', title: 'Somebody presses Ctrl and plus',
      desc: 'Seven frames with a window of 1280 pixels at different zoom levels. For 4vw, the size on the screen is always 51.2. For the clamp from 28 to 48: 100 per cent 48, 150 per cent 58, 200 per cent 68, 300 per cent 88, 400 per cent 112, 500 per cent 140.',
      svg: `<g class="step-frame" data-caption="Step 1: a window of 1280 pixels, no zoom. Both headings look nearly the same: 51.2 pixels with 4vw, and 48 pixels with clamp. In the design review, nobody sees a difference.">${fr(1, [51.2, 51.2, 'f-blue'], [48, 48, 'f-blue'], 'at 100 per cent, everything is fine')}</g>
        <g class="step-frame" data-caption="Step 2: zoom 150 per cent. For the page, the window is now only 853 pixels wide. 4vw is therefore 34.1 pixels. Drawn 1.5 times as big, it is 51.2 again. The other heading has grown to 58.">${fr(1.5, [34.1, 51.2, 'f-red'], [38.7, 58.1, 'f-green'], 'the first heading has not moved')}</g>
        <g class="step-frame" data-caption="Step 3: zoom 200 per cent, the value in the rule. 4vw still gives 51.2 pixels on the screen. The heading with clamp has 68, that is 142 per cent of its first size. Better, but not yet double.">${fr(2, [25.6, 51.2, 'f-red'], [34.1, 68.2, 'f-green'], 'fluid text grows more slowly than the zoom')}</g>
        <g class="step-frame" data-caption="Step 4: zoom 300 per cent. For the page, the window is as wide as a big phone. The clamp is close to its smallest value, and so the vw part hardly slows it down any more: 88 pixels.">${fr(3, [17.1, 51.2, 'f-red'], [29.5, 88.3, 'f-green'], 'the closer to MIN, the better it grows')}</g>
        <g class="step-frame" data-caption="Step 5: zoom 400 per cent. The window has 320 CSS pixels. The clamp has reached its floor of 28 pixels, drawn four times as big: 112. That is 233 per cent, so the double size has been passed.">${fr(4, [12.8, 51.2, 'f-red'], [28, 112, 'f-green'], 'more than double: the rule can be met', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: zoom 500 per cent, the most that common browsers offer. From the floor on, the text grows exactly with the zoom: 140 pixels. The heading in vw is still at 51.2, and beside it the normal text has become bigger than the heading.">${fr(5, [10.2, 51.2, 'f-red'], [28, 140, 'f-green'], 'the heading is now smaller than the text below it', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: back to 100 per cent, and Rafi changes the rule. Both headings now have a clamp with rem limits and a rem part. At 100 per cent nobody sees the change. The difference is only there for those who need it.">${fr(1, [48, 48, 'f-green'], [48, 48, 'f-green'], 'the same picture, for more people', 'd-good', 'clamp(rem + vw)')}</g>`
    }],
    bigPicture: [
      'Two parties have a say in the size of a text. The **screen** says how much room there is. The **person** says how big letters must be to read them. The screen speaks in `vw`, the person in `rem` and with the zoom. A good font size listens to both, and has a floor and a ceiling.',
      { figure: 'two' },
      '`clamp()` can say this in one line. But the line looks the same whether it is right or wrong. `clamp(1rem, 4vw, 3rem)` has rem limits and is still deaf in the middle. So the interesting question is never "do we use clamp?". It is "what happens when somebody presses plus?"'
    ],
    stepsIntro: ['The letterpress on Inkwell Lane prints cards and posters. Tamsin sets the letters, and Rafi builds the website, `inkwell.example`. The heading should be 28 pixels on a phone with 360 pixels of width, and 48 on a desktop with 1280. All numbers in this guide were calculated with a small program that does what the browser does with `clamp`, `rem` and `vw`, for all windows from 320 to 2560 pixels and for the zoom levels of a browser. The live demos use the same formulas. You can test the real zoom right here, with Ctrl and plus on this page.'],
    steps: [
      {
        title: 'read clamp from the inside out',
        body: [
          { figure: 'curve' },
          '`clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem)`. The middle value is the wish: it grows with the window. The first value is the floor, for small windows. The last one is the ceiling, for big ones.',
          'It is the same as `max(MIN, min(WISH, MAX))`, only easier to read. If the floor is by mistake higher than the ceiling, the floor wins.',
          'Between the floor and the ceiling, there is no breakpoint. A window of 640 pixels gets 34.1 pixels, one of 820 gets 38. This is the advantage over two media queries: tablets, halves of a screen and turned phones get a size that fits, without anybody having thought of them.'
        ]
      },
      {
        title: 'calculate the middle value',
        body: [
          { figure: 'points' },
          'You need two points, and the design usually has them: the size on the phone and the size on the desktop. The **slope** is the difference in size, divided by the difference in width: 20 / 920 = 0.021739. Times 100, this is the number in front of `vw`.',
          'Then the **rest**: which size would the line have if the window were 0 pixels wide? 28 minus 0.021739 times 360, that is 20.17 pixels, or 1.2609rem. That is the part that does not depend on the screen.',
          'Do not round too early. With `2vw` and `1.3rem`, the heading is 46.4 pixels at 1280 and not 48. Three or four digits after the point are enough. Best of all, let a function do it, as in the code below. Then the two points are in the code, and everybody can read them.'
        ]
      },
      {
        title: 'understand why the zoom fails',
        body: [
          { figure: 'zoom' },
          'The page never learns that somebody zooms. It only notices that the window is narrower. At 200 per cent, a window of 1280 pixels has 640 CSS pixels, and each of them is drawn double. For a text in `rem` that is perfect: 16 pixels become 32.',
          { stepper: 'plus' },
          'With `vw`, both effects cancel each other out exactly. The text stays as it is, whatever somebody presses. And the setting "bigger letters" in the browser is not heard at all, because it changes only `rem`.',
          'So the middle value always needs a part in `rem`. It does not make the problem disappear completely: at 200 per cent, our heading has grown only to 142 per cent. But it grows with every step, and at 400 per cent it has passed double its size.'
        ]
      },
      {
        title: 'check it with one division',
        body: [
          { figure: 'ratio' },
          'WCAG 1.4.4 demands that text can be enlarged to 200 per cent. The explanation of the rule says: with at least one of the ways that browsers offer. The common browsers zoom up to 500 per cent. At the latest there, the text sits on its floor: 5 times MIN. This should be at least 2 times MAX. So **MAX may be at most 2.5 times MIN**.',
          'The calculation over all windows confirms it. With 40 to 100 pixels, the worst window just reaches 200 per cent. With 32 to 90, it reaches only 178.',
          'A steep line can even make things worse. A poster title from 32 to 120 pixels needs a rest below zero: `-0.1522rem + 9.5652vw`. At 200 per cent it was drawn with 117.6 pixels instead of 120. It became **smaller**. A minus sign in front of the rem part is always a warning.',
          'The 2.5 is the outer limit, not the goal. Somebody who has to zoom to 400 per cent for a double-sized heading has a very big page around it. For normal headings, stay below 2.'
        ]
      },
      {
        title: 'write the limits in rem',
        body: [
          'A part of the people does not zoom. They have set bigger letters in the browser once, for all pages. This changes the size of the root element, for example from 16 to 20 pixels. Everything in `rem` follows, and everything in `px` does not.',
          'In the calculation, this gives a heading of 53 pixels instead of 48 at a width of 1280, and 35 instead of 28 on the phone. With limits in `px`, the ceiling would cut it off at 48, and the setting would have no effect.',
          { table: { title: 'Who is heard?', head: ['Font size', 'Screen', 'Zoom', 'Setting in the browser'], rows: [
            ['`16px`', 'no', 'yes', 'no'],
            ['`1rem`', 'no', 'yes', 'yes'],
            ['`4vw`', 'yes', 'no', 'no'],
            ['`clamp(1rem, 4vw, 3rem)`', 'yes', 'only at the ends', 'only at the ends'],
            ['`clamp(1.75rem, 1.26rem + 2.17vw, 3rem)`', 'yes', 'yes, more slowly', 'yes']
          ] } },
          'And never write `html { font-size: 62.5% }` together with sizes in `px` elsewhere, or `html { font-size: 10px }`. The second one switches off the setting of the user for the whole page.'
        ]
      },
      {
        title: 'build a small scale from it',
        body: [
          'Do not write a clamp for every element. Three or four steps are enough: text, small heading, heading, big heading. Each gets a name, for example `--step-0` to `--step-3`, and the components use only the names.',
          'Give the text a flatter line than the headings. From 16 to 20 pixels is plenty. Headings may grow more, because there is more room around them. So the difference between text and heading is small on a phone and big on a desktop, and that is exactly right.',
          'The same calculation works for distances. A padding that grows from 16 to 32 pixels fits better to fluid letters than one that jumps. But for distances, the zoom is not a problem in the same way, so there `vw` alone would be allowed, too.',
          { callout: { kind: 'version', paras: ['If a card should depend on its own width and not on that of the window, use `cqi` in place of `vw`, with `container-type: inline-size` on the element around it. The zoom problem is the same: the container becomes narrower as well. So the rem part stays.'] } }
        ]
      },
      {
        title: 'take care of the rest of the text',
        body: [
          'Big letters need less space between the lines, small ones need more. Write the line height without a unit, `1.1` for headings and `1.5` for text. A line height in `px` lets the lines run into each other as soon as somebody enlarges the text.',
          'Limit the length of the lines with `max-width: 65ch`. Because `ch` depends on the letters, the box grows with them. And let headings break well with `text-wrap: balance`.',
          'Then test like a person who needs it. Zoom to 200 and to 400 per cent. Set the letters in the browser to 20 or 24 pixels and look again. Watch for boxes with a fixed height, in which the text is cut off. They are the most frequent reason why enlarging fails, long before `clamp()`.'
        ]
      }
    ],
    stepsAfter: ['Rafi has put a sentence into the review list: "Press plus three times." It takes four seconds, and since then it has stopped two headings, one table and a cookie banner that covered the whole page.'],
    staffIntro: 'A staff-level answer adds four points: where the numbers live, when fluid is the wrong choice, how to test it automatically, and how to talk to designers about it.',
    staffPoints: [
      { title: 'Keep the points, not the result', body: [
        '`clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem)` cannot be changed by anybody without calculating backwards. So the source should say "28 to 48, from 360 to 1280", and the build makes the line. This can be a function in Sass, a small script for your design tokens, or a generator. In the finished file, both can be seen if the points stand in a comment beside it.'
      ] },
      { title: 'Not everything has to flow', body: [
        'In an app with tables, forms and many buttons, a fixed scale is better. People sit in front of it all day, and nothing should change when they make the window a little narrower. Fluid sizes are good for pages that are read: articles, start pages, shops.',
        { callout: { kind: 'staff', paras: ['Two fixed steps with a media query in `em` are a perfectly good answer as well. They pass every zoom test without any calculation. Choose the fluid line because the design profits from it, and not because it is modern.'] } }
      ] },
      { title: 'Let a machine calculate the worst case', body: [
        'The formula is known, so the check can be, too. A test reads all sizes of the scale and calculates, for each width from 320 to 2560 and for each zoom step, how big the text gets. If one of them does not reach double its size, the test fails. It needs no browser and runs in a few milliseconds.',
        'In addition, one test in a real browser with a window of 320 pixels finds what sticks out. That is the same as 400 per cent on a window of 1280.'
      ] },
      { title: 'Ask the design for two sizes, not for seven', body: [
        'Designs often come with a size for each device. The numbers in between are usually chance. Ask for the smallest and the biggest one and for the widths at which they apply, and show the line in between in a browser. That ends most discussions, because everybody can move the window and look.'
      ] }
    ],
    walks: [
      { label: 'the function', lang: 'js',
        code: `export function fluid(min, max, from = 360, to = 1280) {
  const slope = (max - min) / (to - from);
  const rest = min - slope * from;
  const rem = px => +(px / 16).toFixed(4);
  return \`clamp(\${rem(min)}rem, \${rem(rest)}rem + \${+(slope * 100).toFixed(4)}vw, \${rem(max)}rem)\`;
}

fluid(16, 20);    // clamp(1rem, 0.9022rem + 0.4348vw, 1.25rem)
fluid(20, 28);    // clamp(1.25rem, 1.0543rem + 0.8696vw, 1.75rem)
fluid(24, 36);    // clamp(1.5rem, 1.2065rem + 1.3043vw, 2.25rem)
fluid(28, 48);    // clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem)

fluid(32, 120);   // clamp(2rem, -0.1522rem + 9.5652vw, 7.5rem)     minus: too steep

// the heading, 28 to 48, in pixels
// window     320    360    640    820    1280    1600
// size      28.0   28.0   34.1   38.0    48.0    48.0`,
        notes: [
          'The 16 in the function is correct although somebody may have set 20: 1rem then becomes 20 pixels by itself. That is the purpose.',
          'If `from` and `to` are the same, the function divides by zero. For a fixed size, simply write `rem`.'
        ] },
      { label: 'the scale in CSS', lang: 'css',
        code: `:root {
  /* from 360 to 1280 px of window */
  --step-0: clamp(1rem, 0.9022rem + 0.4348vw, 1.25rem);        /* 16 to 20 */
  --step-1: clamp(1.25rem, 1.0543rem + 0.8696vw, 1.75rem);     /* 20 to 28 */
  --step-2: clamp(1.5rem, 1.2065rem + 1.3043vw, 2.25rem);      /* 24 to 36 */
  --step-3: clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem);        /* 28 to 48 */
}

body { font-size: var(--step-0); line-height: 1.5; }
h1   { font-size: var(--step-3); line-height: 1.1; text-wrap: balance; }
h2   { font-size: var(--step-2); line-height: 1.2; }
p    { max-width: 65ch; }

/* a card that depends on its own width */
.shelf { container-type: inline-size; }
.shelf .title { font-size: clamp(1.125rem, 0.9rem + 1.5cqi, 1.5rem); }

/* not like this */
h1 { font-size: 4vw; }                        /* does not react to the zoom */
h1 { font-size: clamp(1rem, 4vw, 3rem); }     /* reacts only at the ends */
h1 { font-size: clamp(28px, 1.26rem + 2.17vw, 48px); }   /* the limits ignore the settings */`,
        notes: [
          'Names with numbers such as `--step-2` are easier to extend than `--big` and `--bigger`.',
          '`text-wrap: balance` works only for a few lines and costs time in long texts. It belongs to headings.'
        ] },
      { label: 'the zoom, calculated', lang: 'js',
        code: `// a window of 1280 px. When zoomed by z, the page sees 1280 / z, and each pixel is drawn z times as big
const onScreen = (size, z, window = 1280) => z * size(window / z);

const vw4  = w => w * 4 / 100;
const head = w => Math.min(48, Math.max(28, 20.1739 + 2.1739 * w / 100));

// zoom        100%    150%    200%    300%    400%    500%
// 4vw         51.2    51.2    51.2    51.2    51.2    51.2
// 28 to 48    48.0    58.1    68.2    88.3   112.0   140.0
//             100%    121%    142%    184%    233%    292%
// 32 to 120  120.0   118.8   117.6   115.1   128.0   160.0       it shrinks first

// the best that can be reached in the worst window from 320 to 2560 px
// 16 to 20     MAX/MIN 1.25     400%
// 28 to 48             1.71     292%
// 40 to 100            2.50     200%
// 32 to 90             2.81     178%      not enough
// 32 to 120            3.75     133%      not enough`,
        notes: [
          'The zoom levels are those of a common desktop browser: 100, 110, 125, 150, 175, 200, 250, 300, 400 and 500 per cent.',
          'On a phone, two fingers enlarge the picture and not the layout. There, the setting of the letters in the system is more important.'
        ] },
      { label: 'the check for the pipeline', lang: 'js',
        code: `import { test } from 'node:test';
import assert from 'node:assert/strict';

const scale = { text: [16, 20], h3: [20, 28], h2: [24, 36], h1: [28, 48] };
const zooms = [1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

const size = (min, max, w) => {
  const slope = (max - min) / (1280 - 360);
  return Math.min(max, Math.max(min, min + slope * (w - 360)));
};

for (const [name, [min, max]] of Object.entries(scale)) {
  test(\`\${name} can be doubled in every window\`, () => {
    for (let w = 320; w <= 2560; w += 10) {
      const best = Math.max(...zooms.map(z => z * size(min, max, w / z) / size(min, max, w)));
      assert.ok(best >= 2, \`window \${w}: only \${Math.round(best * 100)}%\`);
    }
  });
}
// all four pass. With poster: [32, 120]
//   AssertionError: window 870: only 198%`,
        notes: [
          'The test checks the scale, not the page. That nothing is cut off can only be seen in a browser.',
          'Add a second line of thought: is the text at 200 per cent bigger than before at all? With a steep line, it is not.'
        ] }
    ],
    demos: [
      {
        title: 'Two points, one line',
        intro: 'Enter the two sizes. The demo calculates the line and shows the size for a window that you choose.',
        markup: `<div class="demo-controls"><label>Smallest size <input type="number" class="fl-min" value="28" min="8" max="200"> px</label><label>Biggest size <input type="number" class="fl-max" value="48" min="8" max="200"> px</label><label>Window <input type="range" class="fl-win" min="320" max="1600" step="10" value="820"> <output class="fl-winv"></output></label></div>
          <div class="demo-stage"><p class="fl-css"></p><p class="fl-text">Cards and posters</p></div><p class="demo-readout fl-read" aria-live="polite"></p>`,
        css: '.fl-min,.fl-max{width:5em}.fl-css{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem;overflow-wrap:anywhere}.fl-text{line-height:1.1;font-weight:700;margin:0;overflow:hidden;white-space:nowrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), f = n => String(+n.toFixed(4));
          function run() {
            const a = +$('.fl-min').value, b = +$('.fl-max').value, w = +$('.fl-win').value; G.put($('.fl-winv'), w + ' px');
            if (!(a > 0) || !(b >= a)) { G.put($('.fl-css'), ''); return G.put($('.fl-read'), 'The biggest size must be at least as big as the smallest.'); }
            const slope = (b - a) / 920, rest = a - slope * 360, size = Math.min(b, Math.max(a, rest + slope * w));
            G.put($('.fl-css'), `font-size: clamp(${f(a / 16)}rem, ${f(rest / 16)}rem + ${f(slope * 100)}vw, ${f(b / 16)}rem);`); $('.fl-text').style.fontSize = size + 'px';
            const q = b / a;
            G.put($('.fl-read'), `At ${w} px, the text is ${size.toFixed(1)} px. The biggest size is ${q.toFixed(2)} times the smallest: ` + (q > 2.5 ? 'more than 2.5, so the zoom cannot double it in every window.' : q > 2 ? 'allowed, but steep.' : 'fine.') + (rest < 0 ? ' The rem part is negative, a clear warning.' : ''));
          }
          for (const s of ['.fl-min', '.fl-max', '.fl-win']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Move the window from left to right: floor, slope, ceiling. Then try 32 and 120.'
      },
      {
        title: 'Press plus',
        intro: 'A window of 1280 pixels. Choose a rule for the heading and zoom in. The bars show the size on the screen.',
        markup: `<div class="demo-controls"><label>The heading <select class="zp-rule"><option value="vw">4vw</option><option value="mid">clamp(1.75rem, 4vw, 3rem)</option><option value="good">clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem)</option><option value="steep">clamp(2rem, -0.1522rem + 9.5652vw, 7.5rem)</option></select></label><button type="button" class="zp-minus">minus</button><button type="button" class="zp-plus">plus</button></div>
          <div class="demo-stage"><p>Zoom <strong class="zp-z"></strong>, the page sees <strong class="zp-w"></strong></p><div class="zp-row"><span>heading</span><div class="zp-bar zp-h"></div><strong class="zp-hv"></strong></div><div class="zp-row"><span>text, 1rem</span><div class="zp-bar zp-t"></div><strong class="zp-tv"></strong></div></div><p class="demo-readout zp-read" aria-live="polite"></p>`,
        css: '.zp-row{display:flex;align-items:center;gap:10px;margin:8px 0}.zp-row span{flex:0 0 6em}.zp-bar{height:22px;background:#6ea8fe;border-radius:4px;max-width:60%}.zp-t{background:#7fe0a8}',
        js(root, G) {
          const $ = s => root.querySelector(s), zooms = [1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5]; let at = 0;
          const rules = { vw: w => w * .04, mid: w => Math.min(48, Math.max(28, w * .04)), good: w => Math.min(48, Math.max(28, 20.1739 + .021739 * w)), steep: w => Math.min(120, Math.max(32, -2.4348 + .095652 * w)) };
          function run() {
            const z = zooms[at], f = rules[$('.zp-rule').value], h = z * f(1280 / z), t = 16 * z, p = Math.round(h / f(1280) * 100);
            G.put($('.zp-z'), Math.round(z * 100) + '%'); G.put($('.zp-w'), Math.round(1280 / z) + ' px'); G.put($('.zp-hv'), h.toFixed(1) + ' px'); G.put($('.zp-tv'), t.toFixed(1) + ' px');
            $('.zp-h').style.width = h * 2 + 'px'; $('.zp-t').style.width = t * 2 + 'px';
            G.put($('.zp-read'), z === 1 ? 'No zoom. Press plus.' : `The heading has ${p}% of its first size, the text ${Math.round(z * 100)}%. ` + (h <= t ? 'The heading is no longer bigger than the text.' : p < 100 ? 'It has become smaller.' : p <= 101 ? 'It has not moved.' : p >= 200 ? 'It has at least doubled.' : 'It grows, but more slowly than the zoom.'));
          }
          $('.zp-rule').addEventListener('change', run); $('.zp-plus').addEventListener('click', () => { at = Math.min(zooms.length - 1, at + 1); run(); }); $('.zp-minus').addEventListener('click', () => { at = Math.max(0, at - 1); run(); });
          run();
        },
        read: 'Go up to 500% with each of the four rules. Watch when the heading reaches 200%, and when the text overtakes it.'
      }
    ],
    mistakes: [
      { wrong: '`font-size: 4vw`, it looks good everywhere.', right: 'It does not react to the zoom at all. Add a part in `rem` and two limits.' },
      { wrong: '`clamp(1rem, 4vw, 3rem)` is safe, it has rem limits.', right: 'In the middle it is still pure `vw`. The wish itself needs a rem part.' },
      { wrong: 'Limits in `px`, because the design has pixels.', right: 'Then the letters from the browser settings are cut off. Divide by 16 and write `rem`.' },
      { wrong: 'I choose the numbers by trying until it looks right.', right: 'Two points give exactly one line. Calculate it, or let a function do it.' },
      { wrong: 'From 32 to 120 pixels, that is impressive.', right: 'MAX is more than 2.5 times MIN. When somebody zooms, the title even becomes smaller at first.' },
      { wrong: '`line-height: 28px` for the paragraph.', right: 'With bigger letters, the lines overlap. Write `1.5` without a unit.' },
      { wrong: 'A test at 100 per cent on three devices.', right: 'The mistake is only visible when somebody zooms. Press plus three times.' }
    ],
    say: [
      'Clamp has three values: a floor, a wish and a ceiling. The wish grows with the window, and the two limits hold it. So I get a size that fits every width, without breakpoints.',
      'I calculate the wish from two points, for example 28 pixels at 360 and 48 at 1280. The slope is the difference in size divided by the difference in width, times 100 for vw. The rest is the smallest size minus slope times the smallest width, and I write it in rem.',
      'Vw alone is a problem for people who zoom. The zoom draws each pixel bigger, but the window gets fewer pixels, so vw gets smaller by the same factor. The text does not move. The rem part grows with the zoom and also with the letters that somebody has chosen in the browser.',
      'There is an easy check. Browsers zoom up to 500 per cent, and the rule demands double the size. So the biggest size may be at most 2.5 times the smallest. I stay below 2 for normal headings. And I test it: zoom to 200 and 400 per cent, and look whether anything is cut off.'
    ],
    follow: [
      ['Would you use breakpoints instead?', 'For apps with forms and tables, yes. Two fixed sizes in rem are simple and pass every zoom test. For pages that are read, I like the fluid line, because nobody has to think about the widths in between. Both are fine, as long as the sizes are in rem.'],
      ['What is the difference between 1.4.4 and 1.4.10?', '1.4.4 is about the text: it can be enlarged to double its size. 1.4.10 is about the page: at 320 CSS pixels, nobody has to scroll in two directions. That is a window of 1280 at 400 per cent. In practice I test both at once, at 400 per cent.'],
      ['Does `calc()` need to be written inside `clamp()`?', 'No. Inside `clamp`, `min` and `max`, you can calculate directly, `1.26rem + 2.17vw`. Only the spaces around the plus sign are required. Without them, the whole line is invalid, and the browser takes the inherited size. That is a mistake that one looks for for a long time.'],
      ['How do container units change the calculation?', 'The widths are then those of the container, for example from 240 to 600 pixels, and `vw` becomes `cqi`. The rest is the same. I use it for cards that appear both in a narrow column and across the whole page. The rem part stays, because the container gets narrower with the zoom, too.'],
      ['How do you deal with very big screens?', 'The ceiling holds the text at 48 pixels, and I limit the width of the content as well. On a wall display from five metres away, that is too small. For that I would make a separate layout with its own points, and not push the ceiling up for everybody.']
    ],
    quiz: [
      ['28px at 360, 48px at 1280. What is the number in front of `vw`?', '20 / 920 x 100 = 2.1739.'],
      ['And the part in rem?', '28 - 0.021739 x 360 = 20.17 pixels, that is 1.2609rem.'],
      ['How many CSS pixels does a window of 1280 have at 200 per cent zoom?', '640.'],
      ['How big does a text with `4vw` get then?', 'As big as before. 25.6 pixels, drawn double, are 51.2.'],
      ['MIN is 32, MAX is 90. Is that safe?', 'No, 90 / 32 is 2.8, more than 2.5.'],
      ['Which setting of the user does `px` ignore?', 'The font size in the settings of the browser.'],
      ['`clamp(1rem, 0.9rem+0.4vw, 1.2rem)`: what is wrong?', 'The spaces around the plus sign are missing, so the line is invalid.']
    ],
    takeaways: [
      'Floor, wish, ceiling: `clamp(MIN, rem + vw, MAX)`.',
      'Slope = difference of sizes / difference of widths.',
      'The rest = MIN - slope x smallest width, in rem.',
      'The zoom makes the window narrower, so `vw` alone does not grow.',
      'MAX at most 2.5 times MIN, better below 2.',
      'Limits in rem, line height without a unit, lines in `ch`.',
      'Keep the two points in the code, not only the result.',
      'Press plus three times before every release.'
    ],
    related: ['mobile-first-media-queries', 'container-queries-product-card', 'flex-sizing-intrinsic-subgrid', 'accessibility-basics', 'box-model'],
    staff: [
      'Generate the line from the two points.',
      'Calculate the worst window and zoom level in a test.',
      'Choose fixed steps for apps in which people work all day.',
      'Ask the design for two sizes and two widths.'
    ],
    sources: [
      ['CSS Values and Units Level 4: clamp()', 'https://drafts.csswg.org/css-values-4/#calc-notation'],
      ['MDN: clamp()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp'],
      ['W3C: Understanding WCAG 1.4.4 Resize Text', 'https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html'],
      ['W3C: Understanding WCAG 1.4.10 Reflow', 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html'],
      ['Smashing Magazine: Addressing Accessibility Concerns With Using Fluid Type', 'https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/'],
      ['MDN: text-wrap', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap'],
      ['Utopia: fluid type scale calculator', 'https://utopia.fyi/type/calculator/']
    ],
    portal: {
      good: [
        '`clamp(MIN, rem + vw, MAX)` from two points: slope = (max - min) / (to - from), x 100 = vw; rest = min - slope x from, / 16 = rem. 28px at 360 to 48px at 1280: `clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem)`.',
        'Zoom halves the CSS width of the window, so `vw` alone never grows (WCAG 1.4.4). Needs a rem part, rem limits, and MAX at most 2.5 x MIN, because browsers zoom to 500%.'
      ],
      code: { lang: 'css', tags: ['css', 'clamp', 'typography', 'accessibility'], src: "/* 28px at 360px wide, 48px at 1280px wide\n   slope = (48 - 28) / (1280 - 360) = 0.021739  -> 2.1739vw\n   rest  = 28 - 0.021739 * 360 = 20.17px        -> 1.2609rem */\nh1 { font-size: clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem); line-height: 1.1; }\n\n/* never vw alone: it does not react to zoom */" }
    }
  });
})();
