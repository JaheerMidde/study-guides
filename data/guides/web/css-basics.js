(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('css-basics', {
    schema: 3,
    id: 'css-basics',
    track: 'web',
    order: 5,
    level: 'Easy',
    title: 'CSS basics: selectors, the cascade, units and colour',
    concepts: ['css', 'styling', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can write CSS rules, choose the right selector and unit, and explain why one rule wins over another.',
    ask: ['How does a selector choose elements, and what are combinators, pseudo-classes and pseudo-elements?', 'How does the browser decide which rule wins?', 'What do children inherit from their parent?', 'What is the difference between `px`, `rem`, `em` and `%`?', 'What does `display` change, and how do you hide an element?'],
    plain: 'How do I give a page colours, sizes and spacing, and why is my rule sometimes ignored?',
    start: {
      know: 'You know how to write HTML elements and attributes.',
      need: 'In the boxes, the part inside `<style>` is the CSS. Change it and watch the result.'
    },
    words: [
      ['CSS', 'The language for the design of a page.'], ['Rule', 'A selector with the styles for it.'], ['Selector', 'The part of a rule that chooses the elements.'], ['Property', 'What you want to change, such as `color`.'], ['Declaration', 'One property with its value, such as `color: blue`.'], ['Combinator', 'The sign between two selectors, such as `>`.'], ['Pseudo-class', 'Chooses an element by its state or place, such as `:hover`.'], ['Pseudo-element', 'Chooses or adds a part of an element, such as `::before`.'], ['Cascade', 'The way the browser decides which rule wins.'], ['Specificity', 'How strong a selector is.'], ['Inheritance', 'Children take over some styles of their parent.'], ['Box model', 'The four layers of each box: content, padding, border, margin.'], ['Custom property', 'A name for a value that you use often.'], ['Hue', 'The colour itself, given as an angle on a circle.']
    ],
    big: [
      'HTML says what each part of a page is. CSS says **how it looks**: colours, sizes, spacing and positions.',
      'You write CSS as a list of rules. Each rule chooses some elements and changes them:',
      { figure: 'rule' },
      'Three questions are enough to understand CSS. Which elements does the rule choose? What does it change? And which rule wins if two of them want something different?'
    ],
    lesson: [
      {
        title: 'Your first rule',
        body: [
          { word: ['CSS', 'The letters stand for Cascading Style Sheets.'] },
          { lines: { lang: 'css', rows: [
            ['p {', 'The selector. This rule is for all `<p>` elements.'],
            ['  color: blue;', 'The text gets blue.'],
            ['  font-size: 20px;', 'The text is 20 pixels high.'],
            ['}', 'The rule ends.']
          ] } },
          { word: ['Rule', 'The selector and everything inside the curly brackets.'] },
          { word: ['Property', 'The name before the colon. After the colon comes the value, and at the end a semicolon.'] },
          { word: ['Declaration', 'One property together with its value, such as `color: blue`.'] },
          '**What if you make a typing mistake?** CSS never shows an error message on the page. If the browser does not know a property or a value, it skips this one declaration and goes on. A missing semicolon is worse, because the next line is lost too.',
          'The CSS stands in its own file. In the `<head>` of the HTML you connect it: `<link rel="stylesheet" href="style.css">`.',
          { play: { id: 'first', title: 'Try it', task: 'Change `blue` to `green`. Then add a line for the background: `background: lightyellow;`', html: '<style>\n  p {\n    color: blue;\n    font-size: 20px;\n  }\n</style>\n\n<h2>A heading</h2>\n<p>A paragraph.</p>', solution: '<style>\n  p {\n    color: green;\n    font-size: 20px;\n    background: lightyellow;\n  }\n</style>\n\n<h2>A heading</h2>\n<p>A paragraph.</p>' } },
          { think: { q: 'Why does the heading in the box not change?', a: 'Because the selector is `p`. The rule only applies to `<p>` elements.' } }
        ]
      },
      {
        title: 'Selectors',
        body: [
          { word: ['Selector', 'It says which elements a rule is for.'] },
          'Usually you do not want to change **all** paragraphs. So you give some elements a class in the HTML, and choose that class in the CSS:',
          { lines: { lang: 'html', rows: [
            ['<p class="note">Important!</p>', 'A paragraph with the class `note`. You choose the name yourself.'],
            ['.note { color: red; }', 'The rule for all elements with this class. A class selector starts with a dot.']
          ] } },
          { table: { title: 'The most important selectors', head: ['Selector', 'What it chooses'], rows: [['`p`', 'All `<p>` elements'], ['`.note`', 'All elements with `class="note"`'], ['`#top`', 'The element with `id="top"`'], ['`nav a`', 'All links inside a `<nav>`'], ['`a:hover`', 'A link while the mouse is over it'], ['`h1, h2`', 'All `<h1>` and all `<h2>`']] } },
          'In daily work you use classes for nearly everything. You can use a class as often as you like, and an element can have several: `class="note big"`.',
          { think: { q: 'What is the difference between `nav a` and `nav, a`?', a: '`nav a` means links **inside** a nav. `nav, a` means all navs **and** all links. The comma makes a list.' } }
        ]
      },
      {
        title: 'Combinators: choosing by position',
        body: [
          'The space in `nav a` is a sign with a meaning. There are four such signs. They say how two elements must be related in the DOM tree.',
          { word: ['Combinator', 'The sign between two selectors. It says where the second element must be, seen from the first.'] },
          { table: { title: 'The four combinators', head: ['Selector', 'What it chooses'], rows: [
            ['`nav a`', 'Every link **somewhere inside** the nav, however deep.'],
            ['`ul > li`', 'Only items that are **direct children** of the list. Items of a list inside the list are not meant.'],
            ['`h2 + p`', 'The one paragraph that comes **directly after** an `<h2>`, with the same parent.'],
            ['`h2 ~ p`', '**All** paragraphs that come after an `<h2>`, with the same parent.']
          ] } },
          'The last part is always the one that gets the style. In `h2 + p` the paragraph changes, and not the heading.',
          { play: { id: 'comb', title: 'Try it', task: 'Guess which lines are red. Then change `>` to a space and look again. After that, try `h3 + p`.', height: 210, html: '<style>\n  .box > p { color: red; }\n</style>\n\n<div class="box">\n  <h3>Title</h3>\n  <p>One</p>\n  <div>\n    <p>Two, one level deeper</p>\n  </div>\n  <p>Three</p>\n</div>' } },
          { think: { q: 'You want space between list items, but not above the first one. Which selector helps?', a: '`li + li`. It chooses each item that comes directly after another item. The first one has no item before it.' } }
        ]
      },
      {
        title: 'Attributes, states and parts',
        body: [
          'You can also choose an element by an attribute that it already has. Then you need no class. The attribute goes into square brackets:',
          { table: { title: 'Attribute selectors', head: ['Selector', 'What it chooses'], rows: [
            ['`[required]`', 'Everything that has the attribute, with any value'],
            ['`[type="email"]`', 'Fields with exactly this value'],
            ['`a[href^="https"]`', 'Links whose address **starts** with `https`'],
            ['`a[href$=".pdf"]`', 'Links whose address **ends** with `.pdf`'],
            ['`a[href*="shop"]`', 'Links whose address **contains** `shop`']
          ] } },
          { word: ['Pseudo-class', 'It starts with one colon and chooses an element by its state or its place, such as `:hover`.'] },
          { lines: { lang: 'css', rows: [
            ['button:hover { … }', 'While the mouse is over it.'],
            ['button:focus-visible { … }', 'While it has the focus and the user needs to see that, for example with the keyboard.'],
            ['li:first-child { … }', 'An item that is the first child of its parent.'],
            ['tr:nth-child(even) { … }', 'Every second row: 2, 4, 6. Good for striped tables.'],
            ['input:not([required]) { … }', 'Fields that are **not** required. `:not()` turns a selector around.'],
            [':is(h1, h2, h3) a { … }', 'Links inside any of the three headings. It is a short form for three selectors.']
          ] } },
          { word: ['Pseudo-element', 'It starts with two colons and means only a **part** of an element, or something that CSS adds to it.'] },
          { lines: { lang: 'css', rows: [
            ['.required::after { content: " *"; }', 'Adds a star after the text. Without `content`, nothing appears, not even an empty box.'],
            ['p::first-line { font-weight: bold; }', 'Only the first line of the paragraph, as it is broken on this screen.'],
            ['::selection { background: yellow; }', 'The text that the user has marked.']
          ] } },
          'Remember it like this: **one colon asks "when or which one?", two colons ask "which part?"**.',
          'Do not put important text into `content`. It is not part of the HTML. The user cannot select it, and not every screen reader treats it in the same way.',
          { think: { q: 'How do you mark all links to PDF files with the word "(PDF)" without touching the HTML?', a: 'With `a[href$=".pdf"]::after { content: " (PDF)"; }`. The attribute selector finds the links, and the pseudo-element adds the text.' } }
        ]
      },
      {
        title: 'Which rule wins?',
        body: [
          'Two rules can want something different for the same element. Then the browser must decide.',
          { word: ['Cascade', 'The fixed order of questions with which the browser finds the winner.'] },
          { word: ['Specificity', 'The strength of a selector. The more exact selector is stronger.'] },
          'For your daily work, these two questions are enough:',
          { ordered: ['**Which selector is stronger?** An id is stronger than any number of classes. A class is stronger than any number of element names.', '**Are both equally strong?** Then the rule that comes later wins.'] },
          { figure: 'strength' },
          { play: { id: 'wins', title: 'Try it', task: 'Guess the colour first. Then delete the rule for `.note` and see which rule wins now.', height: 90, html: '<style>\n  .note { color: red; }\n  p { color: blue; }\n  p { color: green; }\n</style>\n\n<p class="note">Which colour do I have?</p>' } },
          { think: { q: 'Why is the text red at first, although the rule with green comes last?', a: 'Because `.note` is a class, and a class is stronger than the element name `p`. The order only counts when both selectors are equally strong.' } },
          '**But I wrote no rule, and the heading is still big.** Every browser has its own style sheet for all pages. It makes headings large and links blue. Your rules win over it, even with a weak selector. So the first question of the cascade is where a rule comes from.',
          'The complete list of questions is in "Going deeper". In practice, look into the developer tools. Press **F12**, choose an element, and open **Styles**. You see every rule that fits it. The ones that lost are crossed out.'
        ]
      },
      {
        title: 'Inheritance',
        body: [
          { word: ['Inheritance', 'An element gets some styles from its parent if it has no rule of its own.'] },
          'Text properties are inherited: `color`, `font-family`, `font-size`, `line-height`. So you can set the font once, for the whole page:',
          { lines: { lang: 'css', rows: [
            ['body {', 'The parent of everything that you see.'],
            ['  font-family: sans-serif;', 'All elements inside inherit this font.'],
            ['  color: #222;', 'And this text colour.'],
            ['}', 'The end of the rule.']
          ] } },
          'Properties of the box are **not** inherited: `margin`, `padding`, `border`, `width`. That is useful. Otherwise each border would appear again on every child.',
          'An inherited value is weaker than any rule. Even `* { color: black; }`, the weakest selector of all, wins over a colour from the parent. That is because the rule speaks about the element itself.',
          'Buttons and fields are a surprise. They do **not** take the font of the page, because the browser has its own rule for them. So many projects write `button, input { font: inherit; }`. The word `inherit` says: take the value of the parent.',
          { think: { q: 'You write `div { border: 1px solid; color: blue; }`. A `<p>` is inside the `<div>`. What does the `<p>` get?', a: 'The blue colour, because it is inherited. Not the border.' } }
        ]
      },
      {
        title: 'The box model',
        body: [
          'For the browser, each element is a rectangular box. The box has four layers:',
          { figure: 'box' },
          { word: ['Box model', 'Content in the middle, then padding, border and margin.'] },
          { list: ['**Padding** is the space inside the border. The background colour covers it.', '**Border** is the line around it.', '**Margin** is the space to other elements. It is always transparent.'] },
          'Normally, `width` is only the width of the content. Padding and border are added to it. That makes boxes wider than you expect. Nearly every project changes this with one rule:',
          { lines: { lang: 'css', rows: [
            ['* { box-sizing: border-box; }', '`*` means all elements. Now `width` includes padding and border.']
          ] } },
          { demo: 0 },
          { think: { q: 'A box has `width: 200px`, `padding: 20px` and no border. How wide is it with the normal setting, and how wide with `border-box`?', a: 'Normally 240 pixels, because 20 are added on each side. With `border-box` it is exactly 200.' } },
          '**Margins can melt together.** Two paragraphs stand one below the other. The first has 20 pixels of margin below, the second has 30 above. The gap is 30, and not 50. The larger one wins. This is called **margin collapsing**. It happens only up and down, never left and right.'
        ]
      },
      {
        title: 'display: how a box behaves',
        body: [
          'In the HTML guide you met block and inline elements. That is not fixed for ever. It is only the starting value of a CSS property: `display`.',
          { table: { title: 'The values you need first', head: ['Value', 'How the box behaves', 'Do `width` and `height` work?'], rows: [
            ['`block`', 'Starts on a new line and takes the full width', 'Yes'],
            ['`inline`', 'Stays in the line of text', 'No, they are ignored'],
            ['`inline-block`', 'Stays in the line, but is a real box', 'Yes'],
            ['`none`', 'The box is gone', 'There is no box'],
            ['`flex`, `grid`', 'Arranges the children. The next guide is about them.', 'Yes']
          ] } },
          'This explains a common problem: you give a link `width: 200px`, and nothing happens. A link is `inline`. With `display: inline-block` it works.',
          'And there are several ways to make something invisible. They are not the same:',
          { table: { title: 'Three ways to hide', head: ['Declaration', 'Is there an empty space?', 'Can it be clicked or focused?', 'Screen reader'], rows: [
            ['`display: none`', 'No, the others move up', 'No', 'skips it'],
            ['`visibility: hidden`', 'Yes', 'No', 'skips it'],
            ['`opacity: 0`', 'Yes', '**Yes**', 'reads it']
          ] } },
          { play: { id: 'hide', title: 'Try it', task: 'Change `display: none` to `visibility: hidden`, then to `opacity: 0`. Watch the space between A and C, and try to press the place of B.', height: 110, html: '<style>\n  .b { display: none; }\n</style>\n\n<button>A</button>\n<button class="b">B</button>\n<button>C</button>' } },
          { think: { q: 'A closed menu was hidden with `opacity: 0`. Keyboard users say that the focus disappears for a few steps. Why?', a: 'The links are only transparent. They are still there and still get the focus. With `visibility: hidden` or `display: none`, the Tab key skips them.' } }
        ]
      },
      {
        title: 'Units',
        body: [
          { table: { title: 'The units you need first', head: ['Unit', 'Meaning', 'Good for'], rows: [['`px`', 'A fixed size', 'Borders, small details'], ['`rem`', 'Relative to the font size of the page, normally 16px', 'Font sizes, spacing'], ['`em`', 'Relative to the font size of the element', 'Spacing that grows with the text'], ['`%`', 'Relative to the parent', 'Widths'], ['`vw`, `vh`', '1 percent of the width or height of the window', 'Large areas']] } },
          'Why `rem` for text? Some users choose a larger font size in their browser. With `rem`, your page follows their choice. With `px`, it ignores it.',
          '**How `em` adds up.** `em` looks at the font size of the element itself, and for the property `font-size` at the one of its parent. Say a list has `font-size: 1.2em`. A list inside this list is 1.2 times 1.2, which is 1.44 times as large. `rem` always looks at the page, so nothing adds up.',
          '**How `%` works.** For `width` it is a part of the width of the parent. A `height` in percent often does nothing. The height of the parent usually depends on its content, so there is no fixed number to take a part of.',
          { lines: { title: 'Units and numbers that belong together', lang: 'css', rows: [
            ['p { max-width: 65ch; }', '`ch` is the width of the digit 0. About 65 letters in a line are easy to read.'],
            ['p { line-height: 1.5; }', 'The height of a line. No unit means: 1.5 times the font size of each element. That is why it also fits larger text.'],
            ['.top { min-height: 100vh; }', 'At least as high as the window. On phones, `100dvh` is better, because it follows the address bar when it moves away.']
          ] } },
          { think: { q: 'The font size of the page is 16px. How large is `1.5rem`?', a: '24 pixels, because 1.5 times 16 is 24.' } }
        ]
      },
      {
        title: 'Colours and custom properties',
        body: [
          'A screen mixes every colour from red, green and blue light. So the oldest way to write a colour says how much of each there is: `rgb(29 78 216)`. Each number goes from 0 (off) to 255 (full).',
          'The code `#1d4ed8` is the same colour, only written in another way. It has two digits each for red, green and blue. They are counted in base 16: after 9 come the letters a to f, for 10 to 15.',
          { table: { title: 'Reading #1d4ed8', head: ['Part', 'Calculated', 'Value'], rows: [['`1d` red', '1 × 16 + 13', '29'], ['`4e` green', '4 × 16 + 14', '78'], ['`d8` blue', '13 × 16 + 8', '216']] } },
          'From the code you cannot see how light a colour is. Two newer ways are easier to change by hand:',
          { word: ['Hue', 'The colour itself, such as red or blue. It is given as an angle on a circle.'] },
          { lines: { lang: 'css', rows: [
            ['color: hsl(224 76% 48%);', 'Hue, saturation, lightness. 0 is red, 120 is green, 240 is blue. Then how strong the colour is, and how light.'],
            ['color: oklch(0.49 0.22 264);', 'Lightness, strength (chroma) and hue. The same lightness number looks equally light to the eye for every hue. With `hsl` it does not.'],
            ['color: rgb(29 78 216 / 50%);', 'The part after the slash is the **alpha** value: 100% is solid, 0% is invisible.']
          ] } },
          'Yellow and blue show the difference. With `hsl`, both can have 50% lightness, and yet the yellow looks far lighter. So if you need several colours of equal lightness, use `oklch`.',
          'Whatever you choose, check the **contrast** between text and background, as you learned in the accessibility guide. Normal text needs at least 4.5:1.',
          'A website uses the same few colours again and again. Give them a name, so that you can change them in one place:',
          { word: ['Custom property', 'A value with your own name. The name starts with two hyphens. You use it with `var()`.'] },
          { lines: { lang: 'css', rows: [
            [':root {', 'The `<html>` element. What is defined here can be used on the whole page.'],
            ['  --main: #1d4ed8;', 'The custom property `--main` with a blue.'],
            ['}', 'The end of the rule.'],
            ['h1 { color: var(--main); }', 'Use the value.'],
            ['button { background: var(--main); }', 'Use it again.']
          ] } },
          { think: { q: 'The main colour of the website changes from blue to green. What do you have to change?', a: 'Only the one line with `--main`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Specificity in numbers', body: [
        'The strength of a selector is written as three numbers: ids, classes, elements. The browser compares them from the left.',
        { table: { title: 'Examples', head: ['Selector', 'Ids', 'Classes', 'Elements'], rows: [['`p`', '0', '0', '1'], ['`.note`', '0', '1', '0'], ['`nav .link:hover`', '0', '2', '1'], ['`#top`', '1', '0', '0']] } },
        'Attributes such as `[type="text"]` and states such as `:hover` count like a class. Pseudo-elements such as `::before` count like an element.',
        'Three pseudo-classes are special. `:not()` and `:is()` count as much as the strongest selector inside their brackets. So `:is(#top, p)` is as strong as an id, even when it chooses a `<p>`.',
        '`:where()` does the same job as `:is()` but always counts as **zero**. Use it for general rules that everybody should be able to change easily, for example `:where(ul) { padding: 0; }`.'
      ] },
      { title: 'All questions of the cascade', body: [
        { ordered: ['Where does the rule come from, and is it marked with `!important`? Your rules win over those of the browser. With `!important`, a rule wins over all normal ones.', 'Is it written directly on the element, with `style="…"`?', 'In which layer is it? Layers are groups of rules, made with `@layer`. Rules outside any layer win over rules inside one.', 'Which selector is stronger?', 'Which rule comes later?'] },
        'The browser stops at the first question that has an answer. Avoid `!important`, because the next person then needs `!important` too. Make the stronger selector weaker instead.'
      ] },
      { title: 'Dark mode', body: [
        'With custom properties, a dark mode is short. You only give the names new values: `@media (prefers-color-scheme: dark) { :root { --text: #eee; --page: #111; } }`. Check the contrast in both modes.'
      ] }
    ],
    walk: [
      'Here is a small page with a complete style sheet. Read the CSS from top to bottom.',
      { code: { label: 'style.css', lang: 'css', src: '* { box-sizing: border-box; }\n\n:root {\n  --main: #1d4ed8;\n  --page: #f8fafc;\n}\n\nbody {\n  font-family: sans-serif;\n  background: var(--page);\n  color: #222;\n}\n\nh1 {\n  color: var(--main);\n  font-size: 2rem;\n}\n\n.card {\n  background: white;\n  border: 1px solid #ccc;\n  padding: 1rem;\n  margin-bottom: 1rem;\n}', notes: [
        '**First the general things:** the box model for all elements, then the colours with names.',
        '**Then `body`:** font and text colour. All elements inside inherit them.',
        '**Then the single parts:** the heading by its element name, and the card by its class.'
      ] } },
      { play: { id: 'card', title: 'Style this card', task: 'Give `.card` a padding of 1rem and a border. Then make the class `price` bold and green.', height: 170, html: '<style>\n  * { box-sizing: border-box; }\n  .card {\n    background: lightyellow;\n  }\n</style>\n\n<div class="card">\n  <h2>Notebook</h2>\n  <p>120 pages, lined.</p>\n  <p class="price">3.50</p>\n</div>', solution: '<style>\n  * { box-sizing: border-box; }\n  .card {\n    background: lightyellow;\n    padding: 1rem;\n    border: 1px solid gray;\n  }\n  .price {\n    color: green;\n    font-weight: bold;\n  }\n</style>\n\n<div class="card">\n  <h2>Notebook</h2>\n  <p>120 pages, lined.</p>\n  <p class="price">3.50</p>\n</div>' } }
    ],
    mistakes: [
      { wrong: 'My rule comes last, so it always wins.', right: 'The order only counts when the selectors are equally strong.' },
      { wrong: 'Ten classes are stronger than one id.', right: 'One id is stronger than any number of classes.' },
      { wrong: 'Solving every problem with `!important`.', right: 'Find the stronger selector and make it weaker.' },
      { wrong: 'Forgetting the dot: `note { … }`', right: '`.note { … }`. Without the dot, the browser looks for an element `<note>`.' },
      { wrong: '`width` on a link or a `<span>`.', right: 'They are inline, so the width is ignored. Write `display: inline-block` first.' },
      { wrong: 'Hiding a menu only with `opacity: 0`.', right: 'It can still be clicked and focused. Use `display: none` or `visibility: hidden`.' },
      { wrong: '`ul li` when you mean only the items of the outer list.', right: '`ul > li` chooses direct children only.' },
      { wrong: 'Confusing `rem` and `em`.', right: '`rem` depends on the page. `em` depends on the element itself, and it adds up when elements are nested.' }
    ],
    say: [
      'A CSS rule has a selector and declarations. When two rules conflict, the browser follows the cascade: origin and importance, inline style, layers, specificity, and at the end the order.',
      'Specificity has three numbers, for ids, classes and elements, and they are compared from the left. So one id beats many classes.',
      'Text properties are inherited, box properties are not. I set box-sizing to border-box, use rem for font sizes, and keep colours in custom properties. When I have a conflict, I make the stronger selector weaker and do not use !important.'
    ],
    follow: [
      ['What happens when two selectors are equally strong?', 'The rule that comes later wins. That also counts across files, in the order in which they are loaded.'],
      ['Why not write all sizes in `px`?', 'Because the user can choose a larger default font size in the browser. `rem` follows it, `px` does not.'],
      ['What is the difference between `margin` and `padding`?', 'Padding is inside the border and shows the background. Margin is outside and keeps other elements away.'],
      ['How is a custom property different from a variable in Sass?', 'A Sass variable is replaced when the CSS file is built. A custom property exists in the browser. It is inherited and can change while the page is open.'],
      ['What is the difference between a pseudo-class and a pseudo-element?', 'A pseudo-class has one colon and chooses a whole element by its state or place, such as `:hover`. A pseudo-element has two colons and means a part of it, such as `::before`.'],
      ['What is the difference between `display: none` and `visibility: hidden`?', 'With `display: none` the box is gone and the others move up. With `visibility: hidden` the space stays empty. In both cases, the element cannot be focused and a screen reader skips it.'],
      ['What is the difference between `:is()` and `:where()`?', 'Both choose the same elements. `:is()` takes over the specificity of the strongest selector in its list. `:where()` always counts zero, so it is easy to override.'],
      ['Why would you use `oklch` for colours?', 'Because equal lightness numbers look equally light. So I can build a row of colours, or a hover colour, by changing one number, and the contrast stays predictable.']
    ],
    quiz: [
      ['What does `.menu a` choose?', 'All links inside an element with the class `menu`.'],
      ['Which is stronger, `#title` or `.big.red.new`?', '`#title`, because one id beats any number of classes.'],
      ['Which of these are inherited: `color`, `margin`, `font-family`, `border`?', '`color` and `font-family`.'],
      ['What is between content and border?', 'The padding.'],
      ['What does `box-sizing: border-box` change?', '`width` and `height` then include padding and border.'],
      ['How do you define and use a custom property?', 'Define it with `--main: blue;` and use it with `var(--main)`.'],
      ['What does `ul > li` choose, and what does `ul li` choose?', '`ul > li` chooses only direct children of the list. `ul li` chooses items at any depth.'],
      ['Which declaration hides an element but leaves its space empty and makes it impossible to press?', '`visibility: hidden`.'],
      ['Why does `a { width: 200px; }` not work?', 'A link is `inline`, and inline boxes ignore `width`. Use `display: inline-block` or `block`.'],
      ['What does the `d8` in `#1d4ed8` mean?', 'It is the amount of blue in base 16: 13 times 16 plus 8, which is 216 of 255.']
    ],
    takeaways: [
      'A rule is a selector plus properties with values.',
      'Use classes for nearly everything.',
      'The stronger selector wins: id, then class, then element. If they are equal, the later rule wins.',
      'Combinators choose by position: a space for inside, `>` for a direct child, `+` for the next one.',
      'One colon is a state (`:hover`), two colons are a part (`::before`).',
      'Text styles are inherited, box styles are not.',
      '`display` decides how a box behaves. `none` removes it, `visibility: hidden` leaves the space.',
      'Use `box-sizing: border-box` and `rem` for font sizes.',
      'Put your colours into custom properties.'
    ],
    figures: [
      {
        id: 'rule', viewBox: '0 0 360 130', title: 'The parts of a rule',
        desc: 'The rule h1 color blue. h1 is the selector, color is the property, blue is the value.',
        caption: 'Choose the elements, say what changes, and give the new value.',
        svg: `${B(10, 16, 72, 46, 'f-blue', 'h1')}${T(98, 45, '{', 'd-mono d-bold d-mid')}${B(114, 16, 104, 46, 'f-yellow', 'color')}${T(228, 45, ':', 'd-mono d-bold d-mid')}${B(238, 16, 86, 46, 'f-green', 'blue')}${T(342, 45, '; }', 'd-mono d-bold d-mid')}${L('M46 64 V84')}${L('M166 64 V84')}${L('M281 64 V84')}${T(46, 102, 'selector')}${T(166, 102, 'property')}${T(281, 102, 'value')}`
      },
      {
        id: 'strength', viewBox: '0 0 360 180', title: 'How strong is a selector?',
        desc: 'Three bars from strong to weak: id such as #top, class such as .note, element such as p.',
        caption: 'The browser compares ids first, then classes, then elements.',
        svg: `${B(10, 10, 330, 44, 'f-red', '#top')}${B(10, 66, 230, 44, 'f-yellow', '.note')}${B(10, 122, 130, 44, 'f-green', 'p')}${T(300, 94, 'class')}${T(200, 150, 'element')}${T(312, 37, 'id')}`
      },
      {
        id: 'box', viewBox: '0 0 360 230', title: 'The box model',
        desc: 'Four rectangles inside each other. Outside margin, then border, then padding, and content in the middle.',
        caption: 'From the inside to the outside: content, padding, border, margin.',
        svg: `<rect class="f-none" x="10" y="8" width="340" height="214" rx="8"/><rect class="f-yellow" x="44" y="38" width="272" height="154" rx="6"/><rect class="f-green" x="66" y="62" width="228" height="106" rx="4"/><rect class="f-blue" x="104" y="92" width="152" height="46" rx="4"/>${T(180, 28, 'margin')}${T(180, 55, 'border')}${T(180, 82, 'padding')}${T(180, 120, 'content', 'd-bold d-mid')}`
      }
    ],
    demos: [
      {
        title: 'How wide is the box?',
        intro: 'The CSS says `width: 200px`. Change padding, border and `box-sizing`.',
        markup: `<div class="demo-controls"><label>Padding <input type="range" class="bm-p" min="0" max="30" value="20"></label><label>Border <input type="range" class="bm-b" min="0" max="10" value="5"></label><label>box-sizing <select class="bm-s"><option value="content-box">content-box (normal)</option><option value="border-box">border-box</option></select></label></div><div class="demo-stage"><div class="bm-box">content</div></div><p class="demo-readout bm-read" aria-live="polite"></p>`,
        css: '.bm-box{width:200px;border-style:solid;border-color:#1d4ed8;background:#bfdbfe;color:#111}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const p = Number($('.bm-p').value), b = Number($('.bm-b').value), all = $('.bm-s').value, box = $('.bm-box');
            box.style.padding = p + 'px'; box.style.borderWidth = b + 'px'; box.style.boxSizing = all;
            G.put($('.bm-read'), all === 'border-box' ? 'The whole box is 200px wide. The content gets ' + (200 - 2 * p - 2 * b) + 'px.' : 'The box is 200 + ' + 2 * p + ' (padding) + ' + 2 * b + ' (border) = ' + (200 + 2 * p + 2 * b) + 'px wide.');
          }
          for (const s of ['.bm-p', '.bm-b', '.bm-s']) $(s).addEventListener('input', draw); draw();
        },
        read: 'With `border-box`, the box always has the width that you wrote.'
      }
    ],
    prereqs: [['html-basics', 'elements, attributes and nesting']],
    related: ['specificity-calculation', 'specificity', 'box-model', 'css-layout', 'cascade-layers-third-party'],
    staff: [
      'Keep selectors short and weak, so that the next rule can override them.',
      'Set the order of layers once, and put third-party CSS into an early one.',
      'Name tokens by purpose, so that themes stay true.',
      'Let a linter forbid ids in selectors and unexplained `!important`.'
    ],
    sources: [
      ['MDN: Introduction to the CSS cascade', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction'],
      ['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity'],
      ['MDN: Inheritance', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance'],
      ['MDN: CSS selectors and combinators', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Selectors/Selectors_and_combinators'],
      ['MDN: Pseudo-elements', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Pseudo-elements'],
      ['MDN: display', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/display'],
      ['MDN: visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/visibility'],
      ['MDN: CSS length units', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length'],
      ['MDN: oklch()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch'],
      ['MDN: light-dark()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark'],
      ['MDN: Using CSS custom properties', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties']
    ],
    portal: {
      good: [
        'The cascade asks origin and importance, then the style attribute, layers, specificity and order, and stops at the first answer.',
        'Keep selectors weak, size text in `rem`, use `border-box`, and keep colours in custom properties.'
      ],
      code: { lang: 'css', tags: ['css', 'cascade', 'specificity'], src: '* { box-sizing: border-box; }\n:root { --main: #1d4ed8; }\np { color: black; }              /* element: weak */\n.note { color: var(--main); }    /* class: wins over p */\n#top { color: green; }           /* id: wins over every class */' }
    }
  });
})();
