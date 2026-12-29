(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('specificity', {
    schema: 3,
    id: 'specificity',
    track: 'css',
    order: 3,
    level: 'Easy',
    title: 'Why is my CSS rule not applying?',
    concepts: ['css', 'cascade', 'specificity', 'debugging', 'devtools'],
    verified: '2026-12-29',
    goal: 'After this guide you have a fixed list of questions with which you find every CSS rule that does not work.',
    ask: ['Which **questions** do you ask, and in which order?', 'How does the browser decide which of two declarations **wins**?', 'Which mistakes make the browser **drop** a rule without any message?', 'How can a rule be correct, and matching, and still have **no effect**?'],
    plain: 'I have written a CSS rule, and nothing changes. How do I find out why?',
    start: {
      know: 'You know selectors, classes and simple CSS properties.',
      need: 'Do not guess, and do not write `!important`. CSS gives no error messages, but DevTools shows you the reason each time. You only have to know where to look.'
    },
    words: [
      ['Selector', 'The part before the bracket: which elements are meant.'], ['Declaration', 'One line in the rule: `color: red`.'], ['Invalid', 'The browser does not understand it and leaves it out.'], ['Cascade', 'The rules by which the browser chooses the winner.'], ['Specificity', 'How strong a selector is.'], ['Inheritance', 'A child takes a value from its parent.'], ['Styles tab', 'The place in DevTools where you see all rules of an element.']
    ],
    big: [
      'Between your rule and the page there are five hurdles. Ask in this order, and stop at the first "no":',
      { figure: 'five' },
      'The tool for it: right-click on the element, "Inspect", and look at the **Styles** tab. What you see there already tells you which question it is:',
      { table: { title: 'Reading the Styles tab', head: ['You see', 'It means'], rows: [['The rule is not there', 'File missing, or the selector does not fit'], ['Crossed out, **with** a warning sign', 'Invalid'], ['Crossed out, **without** a sign', 'Another rule has won'], ['Pale, with an info sign', 'Has no effect on this element']] } }
    ],
    lesson: [
      {
        title: 'Question 1: is the file there?',
        body: [
          'Does **no** rule from the file work at all? Then the selector is not the problem.',
          { ordered: ['Open the tab **Network** and load the page again. Is the CSS file red, with 404? Then the path is wrong.', 'Is `rel="stylesheet"` in the `<link>`?', 'Do you see an old version? Switch on "Disable cache" and load again.'] },
          'A quick test: write this rule at the top of the file. If you see no red lines, your file is not being read.',
          { lines: { lang: 'css', rows: [
            ['* { outline: 1px solid red; }', 'Every element gets a line. An outline takes no space, so nothing moves.']
          ] } },
          { think: { q: '`<link rel="stylesheet" href="styles.css">` works on the start page but not on `/products/pen`. Why?', a: 'The path is relative. On the second page, the browser looks for `/products/styles.css`. With `/styles.css` it works everywhere.' } }
        ]
      },
      {
        title: 'Question 2: does the selector fit?',
        body: [
          { word: ['Selector', 'If your rule is not in the Styles tab, the selector does not fit this element.'] },
          { table: { title: 'Looks right, fits nothing', head: ['You wrote', 'It means', 'You wanted'], rows: [['`.Card`', 'A class with a capital C', '`.card`'], ['`card`', 'An element `<card>`', '`.card`'], ['`.card .active`', '`.active` **inside** `.card`', '`.card.active`: both on one element'], ['`.card > p`', 'Only a direct child', '`.card p`: at any depth']] } },
          'Test it in the console: `document.querySelectorAll(\'.card.active\')`. An empty list means: the selector is wrong, or the element does not exist yet.',
          { play: { id: 'match', title: 'Try it: repair the selector', height: 130, task: '"Pen" should be green. A single character is wrong.', html: "<style>\n  .item .active { color: green; font-weight: bold; }\n</style>\n\n<p class=\"item active\">Pen</p>\n<p class=\"item\">Bag</p>", solution: "<style>\n  .item.active { color: green; font-weight: bold; }\n</style>\n\n<p class=\"item active\">Pen</p>\n<p class=\"item\">Bag</p>" } },
          { think: { q: 'How do you test a rule with `:hover` in DevTools?', a: 'In the Styles tab, click on ":hov" and tick `:hover`. Then the state stays on while you look.' } }
        ]
      },
      {
        title: 'Question 3: is it valid?',
        body: [
          { word: ['Declaration', 'The browser reads each one separately.'] },
          { word: ['Invalid', 'If it does not understand one, it leaves it out **silently** and continues.'] },
          { lines: { title: 'Typical mistakes', lang: 'css', rows: [
            ['width: 100;', 'The unit is missing: `100px`.'],
            ['margin: 8 px;', 'There must be no space.'],
            ['colour: red;', 'The property is called `color`.'],
            ['// a comment', 'This does not exist in CSS. Use `/* … */`.'],
            ['color: red', 'Without a semicolon, the **next** line is lost too.']
          ] } },
          { play: { id: 'semi', title: 'Try it: one missing character', height: 130, task: 'Neither the colour nor the size works. Find the one mistake.', html: "<style>\n  p {\n    color: green\n    font-size: 30px;\n  }\n</style>\n\n<p>Hello</p>", solution: "<style>\n  p {\n    color: green;\n    font-size: 30px;\n  }\n</style>\n\n<p>Hello</p>" } },
          { think: { q: 'In `.a:hovr, .b { color: red }`, `:hover` is written wrongly. Does `.b` get the colour?', a: 'No. If one selector in the list is invalid, the browser drops the whole rule.' } }
        ]
      },
      {
        title: 'Question 4: who wins?',
        body: [
          { word: ['Cascade', 'If two rules set the same property, the browser compares in a fixed order. It stops at the first difference.'] },
          { ordered: ['`!important` beats normal.', 'The `style` attribute beats selectors.', 'Then the **stronger selector** wins.', 'If both are equally strong, the **later** one wins.'] },
          { word: ['Specificity', 'Count three numbers: ids, classes, elements. Compare from left to right.'] },
          { table: { title: 'Counting', head: ['Selector', 'ids, classes, elements'], rows: [['`p`', '0, 0, 1'], ['`.active`', '0, 1, 0'], ['`.list p`', '0, 1, 1'], ['`.list .active`', '0, 2, 0'], ['`#menu`', '1, 0, 0']] } },
          { figure: 'fight' },
          { demo: 0 },
          'So one class beats ten elements, and one id beats ten classes. The next guide is only about counting.',
          { think: { q: '`.list td { color: black }` and later `.active { color: red }`. Which colour does an active cell have?', a: 'Black. 0,1,1 is more than 0,1,0. Being later does not help, because the order counts only if both are equal.' } }
        ]
      },
      {
        title: 'The whole order at a glance',
        body: [
          'The four points above are the short version. The complete order has more steps, and each one explains a puzzle that you will meet:',
          { table: { title: 'From strong to weak', head: ['Who?', 'The puzzle that it explains'], rows: [
            ['1. A running transition', 'while it runs, not even `!important` helps'],
            ['2. `!important` rules, first those of the browser and of the user, then yours', 'a person can force large text or contrast'],
            ['3. A running animation (`@keyframes`)', 'your class has no effect as long as the animation holds its last state'],
            ['4. Your normal rules: `style`, then layers, specificity, order', 'the everyday case'],
            ['5. Rules of the user', 'settings and extensions'],
            ['6. Rules of the browser', 'why a heading is bold without any CSS']
          ] } },
          'The browser goes through this list **for each property separately**. So one rule can win with `color` and lose with `margin`. In the Styles tab you see this: in the same rule, one line is crossed out and the next one is not.',
          { play: { id: 'steps', title: 'Try it: look for the first difference', task: 'Give the second rule `important: true`. At which question is it decided now?', js: "const rules = [\n  { from: '.list td',  color: 'black', important: false, inline: false, spec: [0, 1, 1], order: 1 },\n  { from: '.active',   color: 'red',   important: false, inline: false, spec: [0, 1, 0], order: 2 },\n];\nconst questions = [\n  ['!important', r => [+r.important]],\n  ['style attribute', r => [+r.inline]],\n  ['specificity', r => r.spec],\n  ['order', r => [r.order]],\n];\nconst [a, b] = rules;\nfor (const [name, value] of questions) {\n  const va = value(a), vb = value(b);\n  const i = va.findIndex((v, k) => v !== vb[k]);\n  if (i === -1) { console.log(name + ': equal, next question'); continue; }\n  const winner = va[i] > vb[i] ? a : b;\n  console.log(name + ': decided. ' + winner.from + ' wins, colour ' + winner.color);\n  break;\n}" } },
          { think: { q: 'After a fade-in animation with `forwards`, `opacity: 0.5` in a class does nothing. Why?', a: 'The animation holds its last value, and animations stand above your normal rules. Take `forwards` away, or end the animation, and write the final value into the class.' } }
        ]
      },
      {
        title: 'Question 5: can it work here?',
        body: [
          'Your rule fits, is valid, and has won. And still nothing happens, because this property does not work on this element:',
          { table: { title: 'Has no effect', head: ['Declaration', 'Why', 'What helps'], rows: [['`width` on a `<span>`', 'Inline elements ignore it', '`display: inline-block`'], ['`z-index` on a normal element', 'It needs a position', '`position: relative`'], ['`top: 10px`', 'The same', '`position: relative`'], ['`justify-content`', 'Only in flex or grid', '`display: flex` on the **parent**'], ['`height: 100%`', 'The parent has no fixed height', 'Give the parent a height']] } },
          'Chrome shows such lines in pale, with a small info sign. Move the mouse over it, and it tells you the reason.',
          { word: ['Inheritance', 'Text properties such as `color` and `font-size` go from the parent to the child. But **any** rule directly on the child is stronger.'] },
          { play: { id: 'inherit', title: 'Try it: the link stays blue', height: 120, task: 'The parent is red, but the link is not. The browser has its own rule for links. Add `a { color: inherit; }`.', html: "<style>\n  .note { color: red; }\n</style>\n\n<p class=\"note\">Read <a href=\"#x\">this page</a> first.</p>", solution: "<style>\n  .note { color: red; }\n  a { color: inherit; }\n</style>\n\n<p class=\"note\">Read <a href=\"#x\">this page</a> first.</p>" } },
          { think: { q: 'You set a background on the parent, and it is also behind the child. Was it inherited?', a: 'No. Backgrounds are not inherited. The child is transparent, and you see the parent through it.' } }
        ]
      },
      {
        title: 'And if it is still not solved',
        body: [
          { ordered: ['**Media query:** is the window as wide as the rule wants?', '**Variable:** does `var(--main)` really exist here? Use a fallback: `var(--main, navy)`.', '**Script:** is there something under `element.style`? Then JavaScript has set it.', '**Animation:** a running animation beats your normal rules.', '**Web component:** rules from outside do not get into a shadow root.'] },
          { word: ['Styles tab', 'If you are not sure which value counts, open the tab **Computed** next to it. There you see the final value and where it comes from.'] },
          { think: { q: 'Your rule works only with `!important`. Is the problem solved?', a: 'No, only hidden. Another rule is stronger, and you do not know which one. The next person will need a second `!important` against yours.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Cascade layers', body: [
        'With `@layer base, components;` you set an order of groups. A later layer beats an earlier one, no matter how strong the selectors are. Rules **without** a layer beat all layers. So you hardly need strong selectors any more.'
      ] },
      { title: 'Where !important is right', body: [
        'For helper classes that must always win, such as `.hidden`, and against styles of a foreign widget that you cannot change. Otherwise it is a sign that somebody did not look for the reason.'
      ] },
      { title: 'A wrong variable', body: [
        'If `var(--x)` contains something unsuitable, the browser notices it too late. Then the property gets its starting value, and **not** the value of an earlier rule.'
      ] },
      { title: 'It works for me but not for the user', body: [
        'Ask for the browser, the width of the window and extensions. Then think of the cache: maybe they still have an old file.'
      ] }
    ],
    walk: [
      'A real search from the beginning to the end. The active row should be red, but it is black:',
      { code: { label: 'the page', lang: 'css', src: "/* 0,1,1 */\n.list td { color: black; }\n\n/* 0,1,0 */\n.active  { color: red; text-decoration: underline; }", notes: [
        '**Question 1:** the underline is there. So the file is loaded.',
        '**Question 2:** for the same reason, the selector fits.',
        '**Question 3:** `color: red` is valid. There is no warning sign.',
        '**Question 4:** `color: red` is crossed out. `.list td` has won, with 0,1,1 against 0,1,0. **Found.**'
      ] } },
      { code: { label: 'the repair', lang: 'css', src: ".list .active { color: red; text-decoration: underline; } /* 0,2,0 */", notes: ['**Two classes** beat one class and one element. No `!important` is needed.'] } },
      { play: { id: 'case', title: 'Try it yourself', height: 170, task: 'Make "Bag" red without `!important`.', html: "<style>\n  .list td { color: black; background: white; padding: 6px; }\n  .active { color: red; text-decoration: underline; }\n</style>\n\n<table class=\"list\">\n  <tr><td>Pen</td></tr>\n  <tr><td class=\"active\">Bag</td></tr>\n  <tr><td>Book</td></tr>\n</table>", solution: "<style>\n  .list td { color: black; background: white; padding: 6px; }\n  .list .active { color: red; text-decoration: underline; }\n</style>\n\n<table class=\"list\">\n  <tr><td>Pen</td></tr>\n  <tr><td class=\"active\">Bag</td></tr>\n  <tr><td>Book</td></tr>\n</table>" } }
    ],
    mistakes: [
      { wrong: 'Writing `!important` as soon as something does not work.', right: 'Look in the Styles tab for the rule that wins, and change the weaker side.' },
      { wrong: 'The last rule always wins.', right: 'Only if both selectors are equally strong.' },
      { wrong: 'The order in `class="a b"` matters.', right: 'No. Only the order in the CSS file counts.' },
      { wrong: 'CSS reports typing mistakes in the console.', right: 'It leaves the line out silently. You see it in the Styles tab.' },
      { wrong: 'A colour on the parent always reaches the child.', right: 'Only if no rule stands directly on the child, not even one from the browser.' }
    ],
    say: [
      'I go through five questions: is the file loaded, does the selector fit, is the declaration valid, does another rule win, and can the property work on this element? The Styles tab in DevTools shows me which one it is.',
      'For two rules, the browser compares importance first, then the style attribute, then layers, then specificity, and at the end the order. Specificity is counted in ids, classes and elements.',
      'The browser drops invalid lines without a message, for example with a missing unit or semicolon. And a valid rule can have no effect, such as width on a span. I use important only when I really want to beat everything.'
    ],
    follow: [
      ['When is `!important` right?', 'For helper classes that must always win, or against a foreign widget that I cannot change.'],
      ['How do cascade layers change this?', 'The later layer wins, no matter how strong the selector is. Rules without a layer beat all layers.'],
      ['How do you style the inside of a web component?', 'Through what it offers: custom properties or `::part()`. Normal selectors do not get in.'],
      ['How do you prevent such problems in a team?', 'With simple selectors, usually one class, with layers or CSS Modules, and with a linter such as Stylelint.']
    ],
    quiz: [
      ['The rule does not appear in the Styles tab at all. Which two questions do you ask?', 'Is the file loaded? Does the selector fit?'],
      ['A line is crossed out and has a warning sign. What does this mean?', 'It is invalid.'],
      ['A line is crossed out without a sign. What does this mean?', 'Another rule has won.'],
      ['Which is stronger: `.a .b` or `.a p`?', '`.a .b`: 0,2,0 against 0,1,1.'],
      ['Why does `width: 200px` on a `<span>` do nothing?', 'Inline elements ignore the width.'],
      ['What is the difference between `.a .b` and `.a.b`?', 'With a space: `.b` inside `.a`. Without: one element with both classes.'],
      ['Can a rule win with one property and lose with another?', 'Yes. The cascade decides for each property by itself.']
    ],
    takeaways: [
      'Loaded? Fits? Valid? Winner? Possible here?',
      'The Styles tab shows the answer.',
      'Invalid lines disappear silently.',
      'Stronger beats later. Later counts only if both are equal.',
      'Look for the reason, do not write `!important`.'
    ],
    figures: [
      {
        id: 'five', viewBox: '0 0 360 262', title: 'Five questions',
        desc: 'From top to bottom: is the file loaded, does the selector fit, is it valid, does it win, can it work here. Only then does the rule work.',
        caption: 'Go from top to bottom. At the first "no" you have found the reason.',
        svg: ['1. Is the file loaded?', '2. Does the selector fit?', '3. Is the line valid?', '4. Does it win?', '5. Can it work here?'].map((t, i) => B(60, 6 + i * 52, 240, 38, ['f-blue', 'f-blue', 'f-yellow', 'f-yellow', 'f-green'][i], t) + (i < 4 ? A(`M180 ${46 + i * 52} V${54 + i * 52}`) : '')).join('')
      },
      {
        id: 'fight', viewBox: '0 0 360 170', title: '.list td against .active',
        desc: 'Two rows with three numbers. .list td has 0, 1, 1. .active has 0, 1, 0. The last column is different, so .list td wins.',
        caption: 'Compare from left to right. Here the third number decides.',
        svg: `${T(172, 18, 'ids', 'd-dim d-small d-mid')}${T(240, 18, 'classes', 'd-dim d-small d-mid')}${T(316, 18, 'elements', 'd-dim d-small d-mid')}${B(6, 30, 116, 48, 'f-green', '.list td', 'wins')}${B(144, 30, 56, 48, 'f-grey', '0')}${B(212, 30, 56, 48, 'f-grey', '1')}${B(288, 30, 56, 48, 'f-green', '1')}${B(6, 96, 116, 48, 'f-red', '.active')}${B(144, 96, 56, 48, 'f-grey', '0')}${B(212, 96, 56, 48, 'f-grey', '1')}${B(288, 96, 56, 48, 'f-red', '0')}`
      }
    ],
    demos: [
      {
        title: 'Which rule wins?',
        intro: 'An element fits both rules. Rule B stands later in the file. Choose the two selectors.',
        markup: `<div class="demo-controls"><label>Rule A <select class="wh-a"></select></label><label>Rule B (later) <select class="wh-b"></select></label></div><div class="demo-stage"><p>A: <b class="wh-x"></b></p><p>B: <b class="wh-y"></b></p></div><p class="demo-readout wh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const S = [['p', [0, 0, 1]], ['.active', [0, 1, 0]], ['.list p', [0, 1, 1]], ['.list .active', [0, 2, 0]], ['p.active', [0, 1, 1]], ['#menu', [1, 0, 0]], ['#menu .active', [1, 1, 0]]];
          for (const c of ['.wh-a', '.wh-b']) S.forEach(([n], i) => { const o = document.createElement('option'); o.value = i; o.textContent = n; $(c).append(o); });
          function draw() {
            const a = S[$('.wh-a').value], b = S[$('.wh-b').value], names = ['ids', 'classes', 'elements'];
            G.put($('.wh-x'), a[1].join(', ')); G.put($('.wh-y'), b[1].join(', '));
            const i = a[1].findIndex((v, k) => v !== b[1][k]);
            G.put($('.wh-r'), i < 0 ? 'Equally strong. B wins, because it is later.' : (a[1][i] > b[1][i] ? 'A' : 'B') + ' wins. The first difference is in the number of ' + names[i] + '.');
          }
          for (const c of ['.wh-a', '.wh-b']) $(c).addEventListener('change', draw); $('.wh-a').value = '2'; $('.wh-b').value = '1'; draw();
        },
        read: 'You compare from left to right and stop at the first difference. The numbers are never added together.'
      }
    ],
    prereqs: [['css-basics', 'selectors, units and a first look at the cascade'], ['box-model', 'width, margin and inline elements'], ['css-layout', 'position, flex and grid']],
    related: ['specificity-calculation', 'cascade-layers-third-party', 'css-basics', 'box-model', 'devtools'],
    staff: [
      'Keep selectors flat and lint the maximum specificity.',
      'Declare the layer order in one place.',
      'Run a CSS linter, because mistakes are silent.',
      'Agree custom properties and parts as the styling interface of components.'
    ],
    sources: [
      ['W3C: CSS Cascading and Inheritance Level 5', 'https://www.w3.org/TR/css-cascade-5/'],
      ['W3C: CSS Syntax Module Level 3', 'https://www.w3.org/TR/css-syntax-3/'],
      ['W3C: CSS Custom Properties Level 1', 'https://www.w3.org/TR/css-variables-1/'],
      ['W3C: CSS Scoping Module Level 1', 'https://www.w3.org/TR/css-scoping-1/'],
      ['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity'],
      ['MDN: Inheritance', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance'],
      ['MDN: the ::part pseudo-element', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::part'],
      ['MDN: CSS container queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries'],
      ['MDN: z-index', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/z-index'],
      ['Chrome DevTools: find invalid, overridden and inactive CSS', 'https://developer.chrome.com/docs/devtools/css/issues']
    ],
    portal: {
      good: ['Ask in order: file loaded, selector matches, declaration valid, cascade winner, property works here, condition true, script or animation.', 'In DevTools: crossed out with a warning is invalid, crossed out without is overridden, pale with an icon has no effect.'],
      code: { lang: 'css', tags: ['css', 'cascade', 'debugging'], src: '.list td      { color: black; } /* 0,1,1 */\n.active       { color: red; }   /* 0,1,0 loses */\n.list .active { color: red; }   /* 0,2,0 wins */' }
    }
  });
})();
