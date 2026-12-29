(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('fluid-typography-clamp', {
    schema: 3,
    id: 'fluid-typography-clamp',
    track: 'css',
    order: 14,
    level: 'Hard',
    title: 'Zoom-safe fluid typography with clamp()',
    concepts: ['css', 'typography', 'clamp', 'responsive design', 'accessibility', 'zoom'],
    verified: '2026-12-29',
    goal: 'After this guide you can calculate a text size that grows with the window and still becomes larger when someone zooms.',
    ask: ['How large should the heading be on a phone, and how large on a desktop?', 'Between which two widths should it grow?', 'Is it about the window, or about the box in which the text stands?'],
    plain: 'The designer wants the heading 28 pixels on a phone and 48 on a large screen, and softly growing in between. You write `font-size: 4vw`. It looks good. Then someone who does not see well zooms to 200 %, and the heading does not become larger. Why, and how is it done properly?',
    start: {
      know: 'You know `px` and media queries. `1vw` is one hundredth of the width of the window.',
      need: 'You need three things: a **smallest** size, a **largest** size, and in between a line that rises. `clamp()` holds all three. And so that zooming works, the line must consist partly of `rem`, because only that grows when zooming.'
    },
    words: [
      ['vw', 'One hundredth of the width of the window.'], ['rem', 'The text size set in the browser, usually 16 px.'], ['clamp', '`clamp(smallest, wish, largest)`.'], ['Fluid', 'Growing smoothly instead of in jumps.'], ['Slope', 'How much larger per pixel of window width.'], ['Zoom', 'The person enlarges the page, for example to 200 %.'], ['WCAG 1.4.4', 'The rule: text must be enlargeable to double its size.'], ['cqi', 'Like `vw`, but for the box instead of the window.'], ['Type scale', 'A series of sizes that fit together.']
    ],
    big: [
      { figure: 'line' },
      { ordered: ['Read clamp.', 'Calculate the wish in the middle.', 'Why zooming does nothing with vw.', 'Check it with one division.', 'A small scale.', 'The rest of the text.'] }
    ],
    lesson: [
      {
        title: 'Read clamp',
        body: [
          { word: ['Fluid', 'Instead of three media queries with three jumps: a size that grows along smoothly.'] },
          { word: ['vw', 'With a window 400 px wide, `1vw` is 4 px. With 1200 px it is 12 px. So it grows with the window.'] },
          { word: ['clamp', 'Three values: at least this, preferably this, at most this.'] },
          { play: { id: 'clamp', title: 'Try it: clamp by hand', js: "const clamp = (min, wish, max) => Math.max(min, Math.min(wish, max));\n\nfor (const windowWidth of [320, 600, 900, 1200, 2000]) {\n  const wish = windowWidth * 0.04;                 // 4vw\n  console.log(String(windowWidth).padStart(4), '| 4vw =', String(wish).padEnd(4), '| clamp(28, 4vw, 48) =', clamp(28, wish, 48));\n}", task: 'From which width on does the wish count, and up to which one?' } },
          'So read it from the middle outwards: "Preferably 4vw, but never below 28 and never above 48."',
          { think: { q: 'What is missing if you only write `font-size: 4vw`?', a: 'The limits. On a phone with 320 px the heading would be 12.8 px, on a huge screen 100 px.' } }
        ]
      },
      {
        title: 'Calculate the wish',
        body: [
          'The designer gives two points: **28 px at 360** and **48 px at 1280**. In between a straight line. You know this from school: a straight line needs a slope and a beginning.',
          { word: ['Slope', 'How much larger does the text become per pixel of window? Difference in size divided by difference in width.'] },
          { word: ['rem', 'The unit for the beginning. Divide by 16.'] },
          { play: { id: 'fluid', title: 'Try it: a function for it', js: "function fluid(fromWidth, fromSize, toWidth, toSize) {\n  const slope = (toSize - fromSize) / (toWidth - fromWidth);\n  const start = fromSize - slope * fromWidth;                 // size at width 0\n  const r = (n, d = 4) => Number(n.toFixed(d));\n  return `clamp(${r(fromSize / 16)}rem, ${r(start / 16)}rem + ${r(slope * 100)}vw, ${r(toSize / 16)}rem)`;\n}\nconst rule = fluid(360, 28, 1280, 48);\nconsole.log('font-size:', rule);\n\n// check: the line in the middle, at 360, 820 and 1280\nfor (const w of [360, 820, 1280]) console.log(w, '->', (1.2609 * 16 + 0.021739 * w).toFixed(1) + 'px');", task: 'Calculate a body text: 16 px at 360, 18 px at 1280.' } },
          { lines: { title: 'The three steps', lang: 'text', rows: [
            ['slope = (48 - 28) / (1280 - 360)', '= 0.0217. Times 100 gives 2.17vw.'],
            ['start = 28 - 0.0217 * 360', '= 20.2 px. Through 16 gives 1.26rem.'],
            ['clamp(1.75rem, 1.26rem + 2.17vw, 3rem)', 'Finished.']
          ] } },
          { think: { q: 'Why not simply try out numbers until it looks right?', a: 'Two points give exactly **one** line. Calculating is quicker, and you hit both sizes of the designer precisely.' } }
        ]
      },
      {
        title: 'Why zooming does nothing',
        body: [
          { word: ['Zoom', 'With 200 % the browser draws every CSS pixel twice as large. So only half as many fit into the window: 1200 become **600**.'] },
          'Now calculate `4vw`: at 1200 it is 48 px. After zooming, the window is 600 "wide", so `4vw` is 24 px, and each one is drawn twice as large. 24 times 2 is 48. **Nothing has changed.**',
          { play: { id: 'zoom', title: 'Try it: what the eye sees', js: "const seen = (screen, zoom, size) => size(screen / zoom) * zoom;       // CSS size times enlargement\nconst clamp = (a, b, c) => Math.max(a, Math.min(b, c));\n\nconst only = w => w * 0.04;                                              // 4vw\nconst mixed = w => clamp(28, 1.2609 * 16 + 0.021739 * w, 48);           // with a rem part\n\nfor (const zoom of [1, 2, 4]) {\n  console.log(zoom * 100 + ' %', '| 4vw:', seen(1200, zoom, only) + ' px', '| clamp with rem:', Math.round(seen(1200, zoom, mixed)) + ' px');\n}", task: 'From which of the three levels on is the mixed one at least twice as large as at the beginning?' } },
          { word: ['WCAG 1.4.4', 'The rule for accessibility says: text must be enlargeable to **double** its size, without anything getting lost.'] },
          'So the wish needs a part in `rem`. That grows when zooming, and also if someone has set a larger text in the browser.',
          { stepper: 'zoom' },
          { think: { q: 'Is `clamp(1rem, 4vw, 3rem)` safe? There is rem in it.', a: 'Not in the middle. There the pure `4vw` applies, and between the limits zooming does nothing. The wish itself needs the rem part.' } }
        ]
      },
      {
        title: 'Check it with one division',
        body: [
          'Must you now test all sizes with all zoom levels? No. There is a simple rule:',
          '**The largest size divided by the smallest: at most 2.5.**',
          'The reason: browsers zoom up to 500 %. In the worst case the text falls from the largest to the smallest size meanwhile. If the largest is at most 2.5 times the smallest, then 5 / 2.5 = 2 remains. So double is reached with some zoom level. Not necessarily at 200 %.',
          { play: { id: 'check', title: 'Try it: safe or not?', js: "const check = (min, max) => {\n  const ratio = max / min;\n  return min + ' to ' + max + ': ' + ratio.toFixed(2) + (ratio <= 2.5 ? ' safe' : ' NOT safe, at most ' + min * 2.5);\n};\nconsole.log(check(28, 48));\nconsole.log(check(16, 18));\nconsole.log(check(32, 120));", task: 'The designer insists on 120. What is the smallest size you may offer?' } },
          'And then look for yourself as well: Ctrl and plus until 200 %, then 400 %. Is anything cut off? Does something overlap?',
          { demo: 0 },
          { think: { q: 'Why should the limits also be in `rem` and not in `px`?', a: 'If someone has set the text to 20 instead of 16 in the browser, `1.75rem` grows along. `28px` ignores this wish.' } }
        ]
      },
      {
        title: 'Where does the 2.5 come from?',
        body: [
          'Do not just believe the rule. Let us zoom step by step and see how large the text really becomes. Zooming makes two things: the window counts fewer pixels, and each pixel is drawn larger.',
          { play: { id: 'proof', title: 'Try it: zoom in steps', task: 'Change `max` to 72 (72 / 28 = 2.57). Does any step still reach double?', js: "const min = 28, max = 48, px = 16;\nconst wish = width => 1.26 * px + 0.0217 * width;              // 1.26rem + 2.17vw\nconst size = width => Math.min(max, Math.max(min, wish(width)));\n\nconst window = 1280, before = size(window);\nfor (const zoom of [1, 1.5, 2, 3, 4, 5]) {\n  const seen = size(window / zoom) * zoom;\n  console.log(String(zoom * 100).padStart(3) + ' %', 'seen as', Math.round(seen), 'px =', (seen / before).toFixed(2), 'times');\n}" } },
          'At 200 % the text is not yet twice as large, because the formula has given back a part of it. At 300 % it is still a little below, and at 400 % it is more than double. This is allowed: the rule says that double must be **reachable**.',
          'The most unfavourable case is the jump from the largest value to the smallest. At 500 % the text is `min * 5` large on the screen. Compared with `max` this must be at least 2: `min * 5 / max >= 2`. Turned round: `max / min <= 2.5`.',
          { think: { q: 'The user does not zoom but sets the text size of the browser to 32 instead of 16. What happens with `clamp(1.75rem, 1.26rem + 2.17vw, 3rem)`?', a: 'All parts in `rem` double. The part in `vw` stays. Both limits double as well, so the text becomes clearly larger, and this is what the person wants.' } }
        ]
      },
      {
        title: 'A small scale',
        body: [
          { word: ['Type scale', 'Not one size but a series: body, h3, h2, h1. They are linked by a factor, for example 1.2 on the phone and 1.25 on the desktop:'] },
          { play: { id: 'scale', title: 'Try it: the whole scale at once', js: "const r = n => Number(n.toFixed(3));\nfunction fluid(a, b, from = 360, to = 1280) {\n  const slope = (b - a) / (to - from);\n  return `clamp(${r(a / 16)}rem, ${r((a - slope * from) / 16)}rem + ${r(slope * 100)}vw, ${r(b / 16)}rem)`;\n}\n['text', 'h3', 'h2', 'h1'].forEach((name, step) => {\n  const small = 16 * 1.2 ** step, large = 18 * 1.25 ** step;\n  console.log('--' + name + ': ' + fluid(small, large) + ';   /* ' + r(small) + ' to ' + r(large) + ', ratio ' + (large / small).toFixed(2) + ' */');\n});", task: 'Raise the second factor to 1.5. Does h1 remain safe?' } },
          'Put these four lines into `:root` as variables, and write only `font-size: var(--h1)` everywhere.',
          { think: { q: 'Why is the factor smaller on the phone?', a: 'There a heading has little space. With a large factor it would break into five lines.' } }
        ]
      },
      {
        title: 'Not everything has to be fluid',
        body: [
          'A formula for everything looks modern, but it costs something: nobody knows any more how large a text is at a certain width. The designer sees 31.7 pixels. So decide deliberately:',
          { table: { title: 'Fluid or fixed?', head: ['What', 'Recommendation', 'Why'], rows: [
            ['large headings, hero text', 'fluid', 'here the difference between phone and desktop is large'],
            ['h3, h4', 'fixed or hardly fluid', '20 to 22 pixels: nobody sees it'],
            ['body text', 'fixed, 1rem to 1.125rem', 'reading comfort depends on the eye, not on the window'],
            ['buttons, labels, small text', 'fixed', 'they must not get smaller'],
            ['gaps between sections', 'fluid', 'looks calm at all widths']
          ] } },
          'With body text there is a trap. If the largest value is `1.25rem` and the smallest `0.875rem`, the text on the phone is **14 pixels**. This is small, and iPhones zoom in by themselves when someone touches an input field with less than 16 pixels.',
          'Write a comment beside each formula with the two points: `/* 28px at 360, 48px at 1280 */`. In half a year nobody can read them out of `1.26rem + 2.17vw`.',
          { think: { q: 'The designer wants all twelve text sizes fluid. What do you suggest?', a: 'Only the three largest ones. For the others I show both widths side by side: nobody notices the difference, but the CSS stays simple.' } }
        ]
      },
      {
        title: 'The rest of the text',
        body: [
          'The size alone does not make a text readable. Three more lines belong to it:',
          { lines: { title: 'around it', lang: 'css', rows: [
            ['h1 {', 'The main heading.'],
            ['  font-size: var(--h1);', 'Takes the size that we calculated above.'],
            ['  line-height: 1.1;', 'A number without a unit is multiplied by the font size. So the line height grows with the text.'],
            ['  text-wrap: balance;', 'The browser breaks the heading into lines of about the same length. No single word is left alone in the last line.'],
            ['}', ''],
            ['p {', 'Normal paragraphs.'],
            ['  font-size: var(--text);', 'The fluid size for normal text.'],
            ['  line-height: 1.5;', 'Long text needs more space between the lines than a heading.'],
            ['  max-width: 65ch;', '`ch` is the width of the character `0`. So a line has about 65 characters and is easy to read.'],
            ['}', '']
          ] } },
          { word: ['cqi', 'And if a heading stands in a **card** that is sometimes narrow and sometimes wide, the window is the wrong measure. `cqi` measures the box:'] },
          { code: { label: 'measured by the box', lang: 'css', src: ".card { container-type: inline-size; }\n.card h2 { font-size: clamp(1.125rem, 0.9rem + 1.5cqi, 1.75rem); }" } },
          { demo: 1 },
          { think: { q: 'Someone writes `line-height: 28px` for a paragraph. What happens with larger text?', a: 'The height remains 28 px, and the lines run into each other. `1.5` without a unit always calculates from the present size.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Two rules that sound similar', body: [
        '1.4.4: text to 200 % without loss. 1.4.10 (reflow): at 400 % one must be able to read without scrolling sideways. For the second one a layout with one column is needed, not a text size.'
      ] },
      { title: 'Do you need `calc()` in `clamp()`?', body: [
        'No. In `clamp()`, `min()` and `max()` you may calculate directly: `clamp(1rem, 0.8rem + 1vw, 2rem)`.'
      ] },
      { title: 'Not only text', body: [
        'Gaps can grow in the same way: `padding: clamp(1rem, 0.5rem + 2vw, 3rem)`. There the rule for zooming does not apply, but the `rem` part still looks better.'
      ] },
      { title: 'Is a media query wrong then?', body: [
        'No. Two fixed sizes with one breakpoint are simple and safe. Fluid is worth it if there are many different widths, or if jumps disturb.'
      ] }
    ],
    walk: [
      'Everything together, to try out. Drag the field to change its size, if your browser allows it:',
      { play: { id: 'page', title: 'Three headings compared', height: 260, html: "<style>\n  :root { --h1: clamp(1.75rem, 1.2609rem + 2.1739vw, 3rem); }\n  h1 { margin: 0 0 6px; line-height: 1.1; }\n  .fixed { font-size: 48px; }\n  .only { font-size: 8vw; }\n  .good { font-size: var(--h1); text-wrap: balance; }\n  small { color: gray; }\n</style>\n<small>48px</small><h1 class=\"fixed\">New pens in Pune</h1>\n<small>8vw</small><h1 class=\"only\">New pens in Pune</h1>\n<small>clamp with rem and vw</small><h1 class=\"good\">New pens in Pune</h1>", task: 'Zoom the whole page to 200 % with Ctrl and plus. Which of the three does not grow?' } },
      { lines: { title: 'What to look for', lang: 'text', rows: [
        ['48px', 'Grows when zooming, but is too large on a phone.'],
        ['8vw', 'Fits everywhere, but does not grow when zooming.'],
        ['clamp', 'Fits and grows.']
      ] } },
      'A test that checks this automatically: set the window to half the width (that is what 200 % does) and compare the size.',
      { code: { label: 'zoom.spec.js (Playwright)', lang: 'js', src: "test('the heading doubles at 200 percent', async ({ page }) => {\n  const size = () => page.locator('h1').evaluate(el => parseFloat(getComputedStyle(el).fontSize));\n  await page.setViewportSize({ width: 1280, height: 900 });\n  await page.goto('/');\n  const normal = await size();\n\n  let best = 0;\n  for (const zoom of [2, 3, 4, 5]) {                       // the rule: reachable with some zoom level\n    await page.setViewportSize({ width: Math.round(1280 / zoom), height: 900 });\n    best = Math.max(best, await size() * zoom);\n  }\n  expect(best / normal).toBeGreaterThanOrEqual(2);\n});" } }
    ],
    mistakes: [
      { wrong: '`font-size: 4vw`.', right: 'Does not react to zooming. Add a `rem` part and limits.' },
      { wrong: '`clamp(1rem, 4vw, 3rem)`, "there is rem in it".', right: 'The middle value itself needs a rem part.' },
      { wrong: 'Limits in `px`.', right: 'In `rem`, so that the setting of the browser counts.' },
      { wrong: 'From 32 to 120 px.', right: 'More than 2.5 times. Not safe.' },
      { wrong: '`line-height: 28px`.', right: '`1.5` without a unit.' },
      { wrong: 'A fluid body text that falls to 14 pixels on the phone.', right: 'Keep body text at 1rem or more, and make only large headings fluid.' }
    ],
    say: [
      '`clamp` has three values: smallest, wish, largest. The wish is a straight line through two points, and I calculate it: slope in `vw`, the beginning in `rem`.',
      '`vw` alone is a problem: when zooming, the window becomes narrower by the same factor, so the text stays as it is. The `rem` part grows along.',
      'I check it with one division: largest through smallest, at most 2.5.',
      'Then I test with 200 and 400 percent. For components in boxes of different widths I use `cqi` instead of `vw`.'
    ],
    follow: [
      ['Why exactly 2.5?', 'Browsers zoom up to 500 %. Meanwhile the size can fall from the largest to the smallest. 5 divided by 2.5 is 2, so double is still reached.'],
      ['Do you calculate this by hand each time?', 'No, once in a small function or a generator. But I must be able to explain what comes out.'],
      ['What about very wide screens?', 'There the upper limit applies. In addition I limit the width of the text with `max-width` in `ch`.'],
      ['Would you use it for body text?', 'Only slightly, for example from 16 to 18 px. Body text must above all be readable, and never below 16.']
    ],
    quiz: [
      ['What does the middle value in `clamp` mean?', 'The wish. It applies between the two limits.'],
      ['How do you get the slope?', 'Difference in size divided by difference in width.'],
      ['Why does `4vw` not grow when zooming?', 'The window becomes narrower by the same factor.'],
      ['What makes it grow?', 'The part in `rem`.'],
      ['How large may the ratio be?', 'At most 2.5.'],
      ['When `cqi` instead of `vw`?', 'If the box and not the window decides.'],
      ['Why should an input field have at least 16 pixels of text?', 'Otherwise iPhones zoom into the page when someone touches it.']
    ],
    takeaways: [
      'Smallest, wish, largest.',
      'Two points give one line.',
      'Never `vw` alone.',
      'At most 2.5 times.',
      'Test with 200 percent.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 200', title: 'Two points and a line',
        desc: 'Size over window width: flat 28 until 360, rising to 48 at 1280, then flat.',
        caption: 'On the left and right the limits hold it. In between it rises evenly.',
        svg: `${L('M40 170 H350')}${L('M40 20 V170')}${L('M40 130 H110 L270 50 H350')}<circle class="f-blue" cx="110" cy="130" r="6"/><circle class="f-green" cx="270" cy="50" r="6"/>${T(110, 118, '28', 'd-bold d-mid')}${T(270, 38, '48', 'd-bold d-mid')}${T(110, 188, '360', 'd-dim d-small d-mid')}${T(270, 188, '1280', 'd-dim d-small d-mid')}${T(190, 112, 'wish', 'd-dim d-small')}${T(44, 16, 'size', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'zoom', viewBox: '0 0 360 150', title: 'What happens at 200 %?',
        desc: 'Window 1200 wide, 4vw 48. Zoom: window 600, 4vw 24, times 2 = 48. With rem: grows.',
        svg: frames([['window 1200', '4vw = 48', 'seen: 48', 'f-blue', 'At 100 %: the window has 1200 pixels, 4vw is 48.'], ['window 600', '4vw = 24', 'seen: 24 x 2 = 48', 'f-red', 'At 200 %: only 600 pixels fit in. 4vw is 24, drawn twice as large: again 48.'], ['window 600', 'rem part + vw', 'seen: 33 x 2 = 66', 'f-green', 'With a rem part more is left over: 33 times 2 makes 66. It grows.']].map(([a, b, c, k, t]) => [t, `${B(16, 24, 150, 56, 'f-grey', a)}${A('M166 52 H190')}${B(196, 24, 150, 56, k, b)}${T(180, 116, c, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Calculate your own rule',
        intro: 'Enter the two points of the designer.',
        markup: `<div class="demo-controls"><label>Smallest (px) <input type="number" class="ft-a" value="28" min="10" max="80"></label><label>Largest (px) <input type="number" class="ft-b" value="48" min="10" max="200"></label></div><div class="demo-stage"><p><code class="ft-o"></code></p></div><p class="demo-readout ft-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const r = n => Number(n.toFixed(3));
          function draw() { const a = +$('.ft-a').value, b = +$('.ft-b').value; if (!(a > 0) || !(b >= a)) { G.put($('.ft-o'), '…'); G.put($('.ft-r'), 'The largest must be at least as large as the smallest.'); return; } const s = (b - a) / 920; G.put($('.ft-o'), 'clamp(' + r(a / 16) + 'rem, ' + r((a - s * 360) / 16) + 'rem + ' + r(s * 100) + 'vw, ' + r(b / 16) + 'rem)'); const q = b / a; G.put($('.ft-r'), 'Ratio ' + q.toFixed(2) + (q <= 2.5 ? ': safe when zooming.' : ': not safe. At most ' + a * 2.5 + ' px.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Try 32 and 120. The rule still comes out, but the division warns you.'
      },
      {
        title: 'Safe or not?',
        intro: 'Does this text grow to double when zooming?',
        markup: `<div class="demo-stage"><code class="sn-q"></code></div><div class="demo-controls"><button type="button" data-a="1">Safe</button><button type="button" data-a="0">Not safe</button><button type="button" class="sn-n">Next</button></div><p class="demo-readout sn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['font-size: 5vw', 0, 'Pure vw never grows.'], ['font-size: 1.5rem', 1, 'Fixed in rem always grows.'], ['clamp(1.75rem, 1.26rem + 2.17vw, 3rem)', 1, 'Ratio 1.71, and with a rem part.'], ['clamp(1rem, 6vw, 5rem)', 0, 'Ratio 5, and pure vw in the middle.'], ['clamp(1rem, 0.9rem + 0.5vw, 1.25rem)', 1, 'Ratio 1.25.']]; let at = 0;
          function draw() { G.put($('.sn-q'), Q[at][0]); G.put($('.sn-r'), 'Rule ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sn-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Safe. ' : 'Not safe. ')) + w); });
          $('.sn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two looks are enough: is there rem in the middle, and is the ratio below 2.5?'
      }
    ],
    prereqs: [['mobile-first-media-queries', 'breakpoints and how a phone sees the page'], ['box-model', 'pixels, em and rem'], ['accessibility-basics', 'why people enlarge text']],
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
      good: ['`clamp(smallest, rem + vw, largest)` from two points: slope = difference in size / difference in width, times 100 gives `vw`; the beginning is smallest minus slope times width, divided by 16 gives `rem`.', 'Zooming to 200 % halves the CSS width of the window, so `vw` alone never grows (WCAG 1.4.4). Put a `rem` part into the wish, limits in `rem`, and keep largest / smallest at most 2.5.'],
      code: { lang: 'css', tags: ['css', 'clamp', 'typography', 'accessibility'], src: "/* 28px at a width of 360, 48px at 1280\n   slope = (48 - 28) / (1280 - 360) = 0.0217   -> 2.17vw\n   start = 28 - 0.0217 * 360 = 20.2px          -> 1.26rem */\nh1 {\n  font-size: clamp(1.75rem, 1.26rem + 2.17vw, 3rem);\n  line-height: 1.1;\n}\n/* in a card: measure the box, not the window */\n.card { container-type: inline-size; }\n.card h2 { font-size: clamp(1.125rem, 0.9rem + 1.5cqi, 1.75rem); }" }
    }
  });
})();
