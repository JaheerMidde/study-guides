(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('specificity-calculation', {
    schema: 3,
    id: 'specificity-calculation',
    track: 'css',
    order: 4,
    level: 'Easy',
    title: 'How CSS specificity is calculated',
    concepts: ['css', 'specificity', 'selectors', 'cascade'],
    verified: '2026-12-29',
    goal: 'After this guide you can calculate the strength of every CSS selector in your head and say which rule wins.',
    ask: ['How do you calculate the specificity of `#nav .item a:hover`?', 'Can ten or eleven classes beat one id?', 'What do `:where()`, `:is()`, `:not()` and `:has()` count?', 'Where do inline styles, `!important` and cascade layers fit in?'],
    plain: 'Two CSS rules want to give the same element a different colour. How do I calculate which one wins?',
    start: {
      know: 'You know selectors with elements, classes and ids. The guide before searched for the reason. This one trains only the counting.',
      need: 'It is only counting. You need three numbers and one rule for comparing. After five examples you can do it without paper.'
    },
    words: [
      ['Specificity', 'The strength of a selector, written as three numbers.'], ['Type selector', 'The name of an element, such as `p`.'], ['Attribute selector', 'Square brackets, such as `[disabled]`.'], ['Pseudo-class', 'A state with one colon, such as `:hover`.'], ['Pseudo-element', 'A part of an element with two colons, such as `::before`.'], ['Combinator', 'What stands between two selectors: a space, `>`, `+`, `~`.'], ['Cascade layer', 'A named group of rules with a fixed order.']
    ],
    big: [
      'Each selector gets three numbers. Count what is in it:',
      { figure: 'columns' },
      'Then compare **from left to right**. The first difference decides. If all three are the same, the later rule wins.',
      { table: { title: 'Three examples', head: ['Selector', 'Numbers', 'Counted'], rows: [['`p`', '0, 0, 1', 'one element'], ['`.card p`', '0, 1, 1', 'one class, one element'], ['`#nav .item a:hover`', '1, 2, 1', 'one id, a class and `:hover`, one element']] } }
    ],
    lesson: [
      {
        title: 'Counting the three numbers',
        body: [
          { word: ['Specificity', 'Some people write it 1,2,1, others (1,2,1). Both mean the same.'] },
          { word: ['Attribute selector', 'Counts like a class.'] },
          { word: ['Pseudo-class', 'Counts like a class too.'] },
          { word: ['Type selector', 'Counts in the third column.'] },
          { word: ['Pseudo-element', 'Counts there too.'] },
          { lines: { title: 'Count along', lang: 'css', rows: [
            ['h2', '0, 0, 1'],
            ['.title', '0, 1, 0'],
            ['h2.title', '0, 1, 1'],
            ['input[type="email"]', '0, 1, 1: the bracket counts like a class.'],
            ['a:hover', '0, 1, 1'],
            ['p::before', '0, 0, 2: two colons, so the third column.'],
            ['#menu li.active a', '1, 1, 2']
          ] } },
          { demo: 0 },
          { think: { q: 'What does `ul li a.link:focus` have?', a: '0, 2, 3. `.link` and `:focus` in the second column, `ul`, `li` and `a` in the third.' } }
        ]
      },
      {
        title: 'Let a program count',
        body: [
          'You really understand a rule when you can write it down as code. This small function counts most selectors. It takes one piece after the other away from the text:',
          { play: { id: 'count', title: 'Try it: a specificity calculator', task: 'Add `nav:hover > a[href]::after`. Count it yourself first.', js: "function count(selector) {\n  let ids = 0, classes = 0, elements = 0, s = selector;\n  const take = (pattern, add) => { s = s.replace(pattern, () => { add(); return ' '; }); };\n\n  take(/::[\\w-]+/g, () => elements++);            // ::before, first, because of the two colons\n  take(/\\[[^\\]]*\\]/g, () => classes++);           // [type=\"email\"]\n  take(/#[\\w-]+/g, () => ids++);                  // #menu\n  take(/\\.[\\w-]+/g, () => classes++);             // .active\n  take(/:[\\w-]+/g, () => classes++);              // :hover\n  take(/[a-z][\\w-]*/gi, () => elements++);        // what is left: li, a\n  return [ids, classes, elements];\n}\nfor (const s of ['p', '.card p', '#nav .item a:hover', 'input[type=\"email\"]', 'p::before', '* > .a']) {\n  console.log(count(s).join(', '), '  ', s);\n}" } },
          { lines: { title: 'Why this order?', lang: 'js', rows: [
            ['take(/::[\\w-]+/g, …)', 'Two colons must go first. Otherwise the rule for one colon would find them.'],
            ['take(/\\[[^\\]]*\\]/g, …)', 'Then the brackets, because a dot or a `#` can stand in them: `[href="#top"]`.'],
            ['take(/[a-z][\\w-]*/gi, …)', 'At the end only names of elements are left. `*`, `>` and spaces do not fit any pattern, so they count nothing.']
          ] } },
          'It cannot do `:is()`, `:not()`, `:has()` and `:where()`. For those one would have to count the inside as well and take the strongest. That is the next step of this guide.',
          { think: { q: 'Why does the function give three numbers and not one sum?', a: 'Because the columns are never added. For comparing, look at the first number, then at the second, then at the third.' } }
        ]
      },
      {
        title: 'Comparing from left to right',
        body: [
          'You compare the ids first. Only if they are equal do you look at the classes. Only if these are equal too do you look at the elements.',
          { figure: 'compare' },
          'So the famous question has a clear answer: **eleven classes never beat one id.** 0, 11, 0 loses against 1, 0, 0. The columns are not added, and there is no carrying over as with normal numbers.',
          { play: { id: 'eleven', title: 'Try it: eleven classes against one id', height: 100, task: 'The text is green. Remove the rule with the id, and see what happens.', html: "<style>\n  #x { color: green; }\n  .a.a.a.a.a.a.a.a.a.a.a { color: red; }\n</style>\n\n<p id=\"x\" class=\"a\">Which colour do I have?</p>" } },
          { think: { q: 'Some people calculate 100 for an id, 10 for a class and 1 for an element. Why is this dangerous?', a: 'With 11 classes this gives 110, so more than an id. That is wrong. The three numbers must stay separate.' } }
        ]
      },
      {
        title: 'The same element, two files',
        body: [
          'Exactly equal numbers are more frequent than one thinks, above all with one class per rule. Then the **order** decides. But which order, if there are several files?',
          'The order in which the browser reads them: the `<link>` elements from the top to the bottom, and `@import` at its place. It does **not** matter which file arrives first over the network. And the order in the `class` attribute does not matter either.',
          { play: { id: 'order', title: 'Try it: who is later?', task: 'Change `class="b a"` to `class="a b"`. Then exchange the two rules in the CSS.', html: "<style>\n  .a { color: green; }\n  .b { color: red; }\n</style>\n<p class=\"b a\">Which colour?</p>" } },
          'With code splitting this becomes a trap: the CSS of a page that is loaded later comes to the end, so it is "later". Rules that were equal can then suddenly win on some ways through the app and not on others.',
          'There are two remedies. Two components never set the same property on the same element. Or a `@layer` order decides, which does not depend on the loading.',
          { think: { q: 'A button is blue when you open the page directly, and grey when you come from the start page. What do you suspect?', a: 'Two equally strong rules in two CSS files that are loaded in another order, depending on the way. Put both into layers with a fixed order.' } }
        ]
      },
      {
        title: 'What does not count',
        body: [
          { word: ['Combinator', 'A space, `>`, `+` and `~` count nothing. `.a .b` and `.a > .b` are equally strong.'] },
          { table: { title: 'Zero', head: ['Part', 'Example'], rows: [['The star', '`*`'], ['Combinators', '`.a > .b`'], ['`:where(…)` with everything in it', '`:where(#menu) a`'], ['The order in the `class` attribute', '`class="b a"`'], ['How near an element is', '`body p` and `.x p`: only the count matters']] } },
          'An inherited value is weaker than everything. It does not even have 0, 0, 0. So `* { color: black }` beats a colour that comes from the parent.',
          { think: { q: '`#box { color: red }` is on the parent, `p { color: blue }` on the paragraph in it. Which colour does the paragraph have?', a: 'Blue. The id rule fits only the parent. The paragraph would inherit red, but it has a rule of its own.' } }
        ]
      },
      {
        title: ':is(), :not(), :has() and :where()',
        body: [
          'These four contain other selectors. The question is what the content counts:',
          { table: { title: 'What counts?', head: ['Selector', 'Numbers', 'Rule'], rows: [['`:is(.a, #b)`', '1, 0, 0', 'The **strongest** in the bracket, also if another one fits'], ['`:not(.a)`', '0, 1, 0', 'The same: the content counts'], ['`:has(img)`', '0, 0, 1', 'The same'], ['`:where(.a, #b)`', '0, 0, 0', '**Always zero**']] } },
          'The words `:is`, `:not` and `:has` themselves count nothing, only their content.',
          { play: { id: 'where', title: 'Try it: :where() is weak', height: 120, task: 'Both paragraphs fit two rules. Replace `:where` with `:is`, and look at the first one.', html: "<style>\n  :where(#main) p { color: green; }\n  .note { color: red; }\n</style>\n\n<div id=\"main\">\n  <p class=\"note\">First</p>\n  <p>Second</p>\n</div>", solution: "<style>\n  :is(#main) p { color: green; }\n  .note { color: red; }\n</style>\n\n<div id=\"main\">\n  <p class=\"note\">First</p>\n  <p>Second</p>\n</div>" } },
          { think: { q: 'What is `:where()` good for?', a: 'For basic styles that everybody should be able to overwrite easily. A component library writes `:where(.button) { … }`, and one class of yours is enough to change it.' } }
        ]
      },
      {
        title: 'What is asked before',
        body: [
          'Specificity is only the fourth question. The browser asks these first:',
          { ordered: ['Is it `!important`?', 'Is it in the `style` attribute?', 'Which cascade layer is it in?', '**Which selector is stronger?**', 'Which one is later?'] },
          { word: ['Cascade layer', 'With `@layer base, components;` you say: everything in `components` beats everything in `base`. The strength of the selectors does not matter then.'] },
          { lines: { lang: 'css', rows: [
            ['@layer base, components;', 'The order: later is stronger.'],
            ['@layer base { #nav a { color: blue; } }', '1, 0, 1, but in the weaker layer.'],
            ['@layer components { .link { color: red; } }', '0, 1, 0, and it **wins**.']
          ] } },
          'Rules without a layer beat all layers. With `!important`, the order of the layers is the other way round.',
          { think: { q: '`style="color: red"` is on the element, and the file contains `p { color: blue !important }`. Which one wins?', a: 'Blue. `!important` is asked before the `style` attribute.' } }
        ]
      },
      {
        title: 'Keeping the numbers low',
        body: [
          'If you write a strong selector today, you need an even stronger one tomorrow. That is how large projects get stylesheets that nobody can change any more. So:',
          { ordered: ['Usually **one class** per rule: 0, 1, 0.', 'No ids in CSS. If you have only the id, `[id="menu"]` counts like a class.', 'No element name in front: `.button` and not `button.button`.', 'Large groups with `@layer`, basic styles with `:where()`.'] },
          'In an emergency you can write a class twice: `.button.button` is 0, 2, 0 and still fits the same element. It is ugly, but better than `!important`.',
          { think: { q: 'A foreign library styles with `#widget .title`. How do you overwrite it without an id?', a: 'Load its CSS into a layer: `@import url("widget.css") layer(widget);`. Then every normal rule of yours wins.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A list with commas', body: [
        'In `h1, .title { … }`, each part has its own strength. For an `<h1>` without a class, 0, 0, 1 counts.'
      ] },
      { title: 'CSS nesting', body: [
        'In nested CSS, `&` counts like `:is()` with the outer selectors. For `.card, #hero { & p { … } }`, the inner rule has 1, 0, 1, also for the paragraph in `.card`.'
      ] },
      { title: ':nth-child with "of"', body: [
        '`:nth-child(2 of .active)` counts 0, 2, 0: one for the pseudo-class, plus the content after "of".'
      ] },
      { title: 'DevTools does it for you', body: [
        'In Chrome, move the mouse over a selector in the Styles tab. A small box shows "Specificity: (1,2,1)".'
      ] }
    ],
    walk: [
      'Four rules, one element: `<a id="home" class="link" href="/">`. It lies in `<nav class="menu">`. Work out the numbers before you read on.',
      { code: { label: 'four rules', lang: 'css', src: "a { color: gray; }                /* A */\n.link { color: blue; }            /* B */\n.menu a.link { color: green; }    /* C */\n.menu .link { color: red; }       /* D */", notes: [
        '**A:** 0, 0, 1. **B:** 0, 1, 0. **C:** 0, 2, 1. **D:** 0, 2, 0.',
        '**First column:** all 0. Continue.',
        '**Second column:** C and D have 2. A and B are out.',
        '**Third column:** C has 1, D has 0. **C wins, the link is green**, although D is later.'
      ] } },
      { play: { id: 'four', title: 'Check it', height: 110, task: 'Now make D win without `!important`.', html: "<style>\n  a { color: gray; }\n  .link { color: blue; }\n  .menu a.link { color: green; }\n  .menu .link { color: red; }\n</style>\n\n<nav class=\"menu\">\n  <a id=\"home\" class=\"link\" href=\"#home\">Home</a>\n</nav>", solution: "<style>\n  a { color: gray; }\n  .link { color: blue; }\n  .menu a.link { color: green; }\n  .menu .link.link { color: red; }\n</style>\n\n<nav class=\"menu\">\n  <a id=\"home\" class=\"link\" href=\"#home\">Home</a>\n</nav>" } }
    ],
    mistakes: [
      { wrong: 'Eleven classes beat one id, because 110 is more than 100.', right: 'The columns are compared separately. One id always wins.' },
      { wrong: 'The later rule wins.', right: 'Only when all three numbers are equal.' },
      { wrong: '`:where(#a)` is as strong as `#a`.', right: '`:where()` is always zero. `:is(#a)` has the strength.' },
      { wrong: '`!important` is part of the specificity.', right: 'It is a question of its own, and it is asked earlier.' },
      { wrong: '`::before` counts like a class.', right: 'It counts like an element. One colon: class column. Two colons: element column.' },
      { wrong: 'Believing that the order in the `class` attribute decides.', right: 'The order of the rules in the CSS decides.' }
    ],
    say: [
      'I count three numbers: ids, then classes with attributes and pseudo-classes, then elements with pseudo-elements. #nav .item a:hover has one id, two in the middle and one element, so 1, 2, 1.',
      'I compare from left to right, and the first difference decides. Nothing is carried over, so any number of classes loses against one id. If all are equal, the later rule wins.',
      'is, not and has count their strongest argument, where counts zero. Before specificity, the browser asks for important, the style attribute and the layer. I keep my selectors at one class, so I rarely have to calculate.'
    ],
    follow: [
      ['Does it matter in which order you write `.a.b` or `.b.a`?', 'No. Both have 0, 2, 0 and fit the same elements.'],
      ['How do you overwrite a foreign style with an id?', 'I load the foreign CSS into a layer. Then my rules without a layer win.'],
      ['Why should you avoid ids in CSS?', 'They are very strong. To overwrite one, you need another id or `!important`.'],
      ['Is the strength a property of the element?', 'No, of the selector. The same element can fit weak and strong rules.']
    ],
    quiz: [
      ['`.menu > li a`', '0, 1, 2.'],
      ['`#top .title::after`', '1, 1, 1.'],
      ['`button:not(.big)`', '0, 1, 1. The content of `:not` counts.'],
      ['`:where(.menu) a`', '0, 0, 1.'],
      ['`.a .b` stands in the file before `.c.d`. Both fit. Which one wins?', '`.c.d`. Both have 0, 2, 0, so the later one.'],
      ['Which is stronger: `[type="text"]` or `input`?', '`[type="text"]`: 0, 1, 0 against 0, 0, 1.'],
      ['`class="b a"` with `.a { color: green }` and later `.b { color: red }`. Which colour?', 'Red. `.b` stands later in the CSS.']
    ],
    takeaways: [
      'Three numbers: ids, classes, elements.',
      'Compare from left to right, never add.',
      '`:is()`, `:not()`, `:has()`: the strongest content. `:where()`: zero.',
      '`!important`, the `style` attribute and layers are asked first.',
      'One class per rule keeps everything simple.'
    ],
    figures: [
      {
        id: 'columns', viewBox: '0 0 360 190', title: 'The three columns',
        desc: 'First column: ids. Second: classes, attributes, pseudo-classes. Third: elements and pseudo-elements.',
        caption: 'Everything in a selector belongs to one of these columns, or counts nothing.',
        svg: `${B(6, 10, 108, 44, 'f-red', 'ids')}${B(126, 10, 108, 44, 'f-yellow', 'classes')}${B(246, 10, 108, 44, 'f-blue', 'elements')}${B(6, 62, 108, 36, 'f-grey', '#menu')}${B(126, 62, 108, 36, 'f-grey', '.card')}${B(126, 104, 108, 36, 'f-grey', '[href]')}${B(126, 146, 108, 36, 'f-grey', ':hover')}${B(246, 62, 108, 36, 'f-grey', 'p')}${B(246, 104, 108, 36, 'f-grey', '::before')}`
      },
      {
        id: 'compare', viewBox: '0 0 360 160', title: 'One id against eleven classes',
        desc: '#menu has 1, 0, 0. Eleven classes have 0, 11, 0. The first column is different, so #menu wins.',
        caption: 'The first column already decides. The others are no longer looked at.',
        svg: `${B(6, 14, 130, 52, 'f-green', '#menu', 'wins')}${B(160, 14, 56, 52, 'f-green', '1')}${B(226, 14, 56, 52, 'f-grey', '0')}${B(292, 14, 56, 52, 'f-grey', '0')}${B(6, 84, 130, 52, 'f-red', '11 classes')}${B(160, 84, 56, 52, 'f-red', '0')}${B(226, 84, 56, 52, 'f-grey', '11')}${B(292, 84, 56, 52, 'f-grey', '0')}`
      }
    ],
    demos: [
      {
        title: 'Count it yourself',
        intro: 'How strong is this selector? Set the three numbers and check them.',
        markup: `<div class="demo-stage"><p>Selector: <b class="ct-q"></b></p></div><div class="demo-controls"><label>ids <input type="number" class="ct-a" min="0" max="5" value="0"></label><label>classes <input type="number" class="ct-b" min="0" max="5" value="0"></label><label>elements <input type="number" class="ct-c" min="0" max="5" value="0"></label><button type="button" class="ct-g">Check</button><button type="button" class="ct-n">Next</button></div><p class="demo-readout ct-r" aria-live="polite"></p>`,
        css: '.demo-controls input[type=number]{width:4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['.card p', 0, 1, 1, 'one class, one element'], ['#menu li', 1, 0, 1, 'one id, one element'], ['a[href]:hover', 0, 2, 1, 'the bracket and :hover both count in the middle'], ['ul > li + li', 0, 0, 3, '> and + count nothing'], ['p::first-line', 0, 0, 2, 'two colons: element column'], [':where(#menu) .link', 0, 1, 0, ':where is always zero'], [':is(#menu, nav) a', 1, 0, 1, 'the strongest in the bracket counts'], ['button.big:not(.old)', 0, 2, 1, 'the content of :not counts']];
          let at = 0;
          function draw() { G.put($('.ct-q'), Q[at][0]); G.put($('.ct-r'), 'Selector ' + (at + 1) + ' of ' + Q.length); for (const c of ['a', 'b', 'c']) $('.ct-' + c).value = 0; }
          $('.ct-g').addEventListener('click', () => { const q = Q[at], ok = ['a', 'b', 'c'].every((c, i) => +$('.ct-' + c).value === q[i + 1]); G.put($('.ct-r'), (ok ? 'Right: ' : 'Not quite. It is ') + q.slice(1, 4).join(', ') + '. ' + q[4] + '.'); });
          $('.ct-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If you get the last three right, you know more than most people in an interview.'
      }
    ],
    prereqs: [['css-basics', 'selectors and the order of the cascade'], ['html-basics', 'ids, classes and nested elements'], ['specificity', 'the five questions']],
    related: ['specificity', 'css-basics', 'cascade-layers-third-party', 'css-layout', 'box-model'],
    staff: [
      'Set a maximum specificity in the linter and tighten it over time.',
      'Put third-party CSS in an early layer instead of editing or out-scoring it.',
      'Write defaults of shared styles inside `:where()` so that users can override them.',
      'Use the specificity tooltip in DevTools before you write an override.'
    ],
    sources: [
      ['W3C: Selectors Level 4, calculating specificity', 'https://drafts.csswg.org/selectors-4/#specificity-rules'],
      ['W3C: CSS Cascading and Inheritance Level 5, cascade layers', 'https://www.w3.org/TR/css-cascade-5/'],
      ['W3C: CSS Cascading and Inheritance Level 6, the full sorting order', 'https://www.w3.org/TR/css-cascade-6/'],
      ['W3C: CSS Nesting Module', 'https://www.w3.org/TR/css-nesting-1/'],
      ['W3C: CSS Shadow Module Level 1', 'https://drafts.csswg.org/css-shadow-1/'],
      ['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity'],
      ['MDN: :where()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:where'],
      ['MDN: :is()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:is'],
      ['Chrome DevTools: CSS features reference', 'https://developer.chrome.com/docs/devtools/css/reference'],
      ['Stylelint: selector-max-specificity', 'https://stylelint.io/user-guide/rules/selector-max-specificity']
    ],
    portal: {
      good: ['Count ids, classes and types, compare from the left without carrying over, and remember `:where()` is zero while `:is()`, `:not()` and `:has()` count their strongest argument.', 'Importance, the style attribute and layers are asked first. Keep selectors at one class and lower old strong ones.'],
      code: { lang: 'css', tags: ['css', 'specificity', 'cascade'], src: ':where(#menu) a { color: green; } /* (0,0,1) */\n.link           { color: red; }   /* (0,1,0) wins */' }
    }
  });
})();
