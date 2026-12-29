(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('modern-css-production', {
    schema: 3,
    id: 'modern-css-production',
    track: 'styling',
    order: 6,
    level: 'Hard',
    title: 'Scroll-driven animations, nesting, :has() and other modern CSS in production',
    concepts: ['styling', 'modern css', 'progressive enhancement', 'browser support'],
    verified: '2026-12-29',
    goal: 'After this guide you can use a new CSS feature on a real site without breaking the page for people with an older browser.',
    ask: ['What does a browser do with CSS that it does **not know**?', 'What does the page look like without the feature: the same, uglier, or broken?', 'Which number counts: the one for the world, or that of **your** visitors?', 'What can `:has()` do that needed JavaScript before?'],
    plain: 'CSS gets new abilities every year. Things that needed a script before now take two lines: marking a field with an error, a bar that shows how far one has read, a style that depends on what is inside. But not every visitor has the newest browser. This guide shows the most useful new features, and above all how to decide whether you may use one **today**, and how to protect the others.',
    start: {
      know: 'You know selectors, media queries and simple keyframe animations.',
      need: 'One fact on which everything else rests: a browser **skips CSS that it does not know**. It reports no error, and it does not stop. It simply goes on with the next line.'
    },
    words: [
      ['Baseline', 'A common list: since when can all the large browsers do something?'], ['Newly available', 'All of them can do it in their newest version.'], ['Widely available', 'All of them have been able to for at least 30 months.'], ['Progressive enhancement', 'First a page that works everywhere, then extras for those who can.'], ['Fallback', 'What people see if the feature is missing.'], ['@supports', 'A block that applies only if the browser knows something.'], [':has()', 'Selects an element by what is inside it.'], ['Nesting', 'Rules inside rules, without Sass.'], ['Scroll-driven animation', 'A movement that depends on scrolling instead of on time.'], ['Shorthand', 'One property that sets several, such as `animation`.'], ['Forgiving list', 'A list of selectors in which one unknown entry does no harm.'],
      ['Cascade layer', 'A named group of rules. Later groups win over earlier ones, whatever the selectors.'],
      ['Subgrid', 'An inner grid uses the lines of the outer one.'],
      ['Popover', 'An element that the browser itself opens on top of everything and closes again.']
    ],
    big: [
      { figure: 'decide' },
      { ordered: ['What happens with unknown CSS.', 'Nesting and `:has()`.', 'May I use it? Baseline and your own visitors.', 'First the basis, then the extra.', 'An animation that follows the scrolling.', 'Test without the feature, and tidy up.'] }
    ],
    lesson: [
      {
        title: 'What happens with unknown CSS',
        body: [
          'Suppose a browser does not know the property `corner-shape`. Then it throws away this **one line**. All the others stay:',
          { lines: { title: 'How much is lost?', lang: 'css', rows: [
            ['.card { padding: 1rem; corner-shape: bevel; }', 'Unknown property: only this line is missing. `padding` stays.'],
            ['.a:unknown { color: red; }', 'Unknown selector: the **whole rule** is missing.'],
            ['.a:unknown, .b { color: red; }', 'One unknown entry in the list: `.b` loses its rule too!'],
            ['@unknown { .b { color: red; } }', 'Unknown block: everything inside is missing.']
          ] } },
          { play: { id: 'skip', title: 'Try it: one unknown word', height: 150, html: "<style>\n  p { padding: 8px; }\n  .one { background: lightgreen; nonsense: 5px; font-weight: bold; }\n  .two:nonsense, .three { background: lightgreen; }\n  .four:is(:nonsense, .yes) { background: lightgreen; }\n</style>\n<p class=\"one\">one: only the unknown line is missing</p>\n<p class=\"three\">three: loses its rule because of .two</p>\n<p class=\"four yes\">four: :is() forgives</p>", task: 'Make a rule of its own for `.three`. What changes?' } },
          { word: ['Forgiving list', 'Inside `:is()` and `:where()` an unknown selector is ignored, and the rest counts. In a normal list with commas it is not.'] },
          { think: { q: 'Why is it good that the browser says nothing?', a: 'So an old page still works in a new browser, and a new page mostly works in an old one. The price is that you do not notice it. Hence the test in the last step.' } }
        ]
      },
      {
        title: 'Nesting and :has()',
        body: [
          { word: ['Nesting', 'You may write rules inside other rules. `&` stands for the outer selector. This saves repeating names, and what belongs together stands together:'] },
          { lines: { title: 'Nested', lang: 'css', rows: [
            ['.card {', 'The outer rule. Everything inside refers to it.'],
            ['  padding: 1rem;', 'An ordinary declaration, as before.'],
            ['  &:hover { background: #eee; }', 'Means `.card:hover`.'],
            ['  & .title { font-weight: bold; }', 'Means `.card .title`.'],
            ['  @media (min-width: 40rem) { padding: 2rem; }', 'Even media queries may stand inside.'],
            ['}', 'The end of `.card`.']
          ] } },
          { word: [':has()', 'Until now a selector could only look downwards: "a field inside a form". `:has()` looks the other way: "a form **that contains** an invalid field".'] },
          { play: { id: 'has', title: 'Try it: the parent reacts', height: 190, html: "<style>\n  .field { border: 2px solid #999; border-radius: 8px; padding: 10px; margin: 8px 0; }\n  .field .hint { display: none; color: crimson; }\n  .field:has(:user-invalid) {\n    border-color: crimson;\n    & .hint { display: block; }\n  }\n  .field:has(input:focus) { border-color: steelblue; }\n</style>\n<div class=\"field\">\n  <label>Email <input type=\"email\" required></label>\n  <p class=\"hint\">Please enter an address such as asha@example.com.</p>\n</div>", task: 'Type \"asha\" and leave the field with Tab. Before, this needed a script that set a class on the parent.' } },
          'Keep `:has()` close: `.field:has(…)`, and with `>` where possible. `body:has(…)` works too, but then the browser has to check a lot after every change in the page.',
          { think: { q: 'How do you style a card **without** a picture?', a: '`.card:not(:has(img))`. It means: a card for which it is not true that it contains a picture.' } }
        ]
      },
      {
        title: 'Order with layers, and lines that go through',
        body: [
          'Two more tools that you may use today without worry. Both have been in all browsers for years.',
          { word: ['Cascade layer', '`@layer base, components, extra;` The order is fixed in this line. A rule in `extra` wins against one in `base`, even if that one has an id in its selector.'] },
          { lines: { title: 'Layers', lang: 'css', rows: [
            ['@layer reset, library, app;', 'The first line of the page. It decides who wins: `app` over `library` over `reset`.'],
            ['@layer library { #menu a { color: blue; } }', 'A strong selector, but in an earlier layer.'],
            ['@layer app { a { color: green; } }', 'A weak selector in a later layer. **It wins.**'],
            ['a { color: red; }', 'No layer at all. That beats all layers! So put everything into layers, or nothing.'],
            ['@import url("library.css") layer(library);', 'Put a foreign file into a layer from outside. It must stand right at the top of a file, after the first `@layer` line.']
          ] } },
          'In this way the war of selectors ends: nobody needs `!important` any more to override a library.',
          { word: ['Subgrid', '`grid-template-rows: subgrid`. A child does not make lines of its own but uses those of the parent. So things in **different** cards stand at the same height.'] },
          { play: { id: 'subgrid', title: 'Try it: prices at one height', task: 'Delete the line with `subgrid`. What happens to the prices?', html: "<style>\n  .list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .card { display: grid; grid-row: span 3; grid-template-rows: subgrid; gap: 4px; border: 1px solid #888; padding: 6px; }\n  h4, p { margin: 0; }\n</style>\n<div class=\"list\">\n  <div class=\"card\"><h4>Pen</h4><p>Blue.</p><b>₹20</b></div>\n  <div class=\"card\"><h4>A very long name for a notebook</h4><p>120 pages.</p><b>₹90</b></div>\n  <div class=\"card\"><h4>Bag</h4><p>With two pockets and a long strap for the shoulder.</p><b>₹900</b></div>\n</div>" } },
          'Without `subgrid` each card calculates for itself, and the prices jump. Formerly one measured the heights with JavaScript.',
          { think: { q: 'A library has written its CSS without layers, and yours lies in `@layer app`. Who wins?', a: 'The library, always. Rules without a layer beat all layers. So import it with `layer(library)`.' } }
        ]
      },
      {
        title: 'May I use it?',
        body: [
          'Before you look at any number, ask a question about the page: **what is missing if the browser does not know it?**',
          { table: { title: 'Three answers', head: ['Without the feature', 'What to do'], rows: [
            ['just as good, a bit plainer', 'use it today'],
            ['uglier or less comfortable', 'a basis, and the extra inside `@supports`'],
            ['something cannot be seen or used', 'wait, or build another way']
          ] } },
          { word: ['Baseline', 'Then look up the support. Baseline is shown on MDN and in many tools. It knows two steps:'] },
          { word: ['Newly available', 'All the large browsers can do it, in their newest version. Anyone who does not update has nothing.'] },
          { word: ['Widely available', 'This has been so for 30 months. Then nearly everybody has it.'] },
          { table: { title: 'As of December 2026', head: ['Feature', 'Status'], rows: [
            ['nesting, `:has()`, container queries', 'widely available'],
            ['`@scope`, scroll-driven animations, anchor positioning', 'newly available']
          ] } },
          'And the second look: **your own visitors**. A shop with many old phones is not the average of the world. Your analytics show which browsers and versions come to you.',
          { demo: 0 },
          { think: { q: '92 per cent of your visitors can do it. Is that enough?', a: 'That depends on the first question. If the others only miss a nice movement: yes. If they cannot find the button "Buy": no, not even at 99 per cent.' } }
        ]
      },
      {
        title: 'First the basis, then the extra',
        body: [
          { word: ['Progressive enhancement', 'Write the page so that it is complete **without** the new feature. Then add the extra.'] },
          { word: ['Fallback', 'What works without it is the fallback. It is not an emergency solution, but a normal, good page.'] },
          { word: ['@supports', 'With this you ask the browser. The block only applies if the answer is yes:'] },
          { lines: { title: 'Asking first', lang: 'css', rows: [
            ['.list { display: flex; flex-wrap: wrap; }', 'The basis, for everybody.'],
            ['@supports (animation-timeline: view()) { … }', 'Does the browser know this property with this value?'],
            ['@supports selector(:has(a)) { … }', 'Does it know this selector?']
          ] } },
          'The most common mistake with new CSS is this one. Can you see it?',
          { code: { label: 'dangerous', lang: 'css', src: ".picture {\n  opacity: 0;                         /* every browser knows this */\n  animation: appear linear both;\n  animation-timeline: view();         /* only some know this */\n}\n@keyframes appear { to { opacity: 1; } }" } },
          'If the movement does not run, for whatever reason, the picture stays **invisible for ever**. So the zero does not belong in the rule, but in the first step of the movement: `from { opacity: 0 }`. Without the movement there is then no zero.',
          { stepper: 'zero' },
          { think: { q: 'Does this only apply to new CSS?', a: 'No. The same trap exists if JavaScript is supposed to make something visible. If the script does not load, the content stays away. So hide things only from the place that shows them again.' } }
        ]
      },
      {
        title: 'An animation that follows the scrolling',
        body: [
          { word: ['Scroll-driven animation', 'Normally time drives an animation: after 200 ms it is finished. With `animation-timeline`, scrolling drives it: at the top of the page it is at 0 per cent, at the bottom at 100.'] },
          { play: { id: 'bar', title: 'Try it: a bar for reading, without a script', height: 220, html: "<style>\n  .progress { display: none; }                      /* basis: no bar */\n  @supports (animation-timeline: scroll()) {\n    .progress {\n      display: block; position: fixed; top: 0; left: 0; right: 0; height: 8px; background: seagreen;\n      transform-origin: left;\n      animation: grow linear;\n      animation-timeline: scroll(root);             /* AFTER the shorthand */\n    }\n  }\n  @keyframes grow { from { transform: scaleX(0); } }\n  p { margin: 20px 8px; }\n</style>\n<div class=\"progress\"></div>\n<p>Scroll down.</p><p>Text</p><p>Text</p><p>Text</p><p>Text</p><p>Text</p><p>Text</p><p>Text</p><p>The end.</p>", task: 'Put the line `animation-timeline` in front of `animation`. Why does the bar no longer follow you?' } },
          { word: ['Shorthand', 'The answer: `animation` sets **all** its parts, also those that you do not mention. It sets the timeline back to normal time. So write the short form first and the special line after it.'] },
          'With `view()` instead of `scroll()`, an element counts by itself: from the moment it enters the window until it leaves. So pictures can fade in as you scroll to them.',
          'And think of people who want less movement. A bar for reading does not disturb. Pictures that fly in do, so they belong inside `@media (prefers-reduced-motion: no-preference)`.',
          { think: { q: 'Why is this better than a scroll listener?', a: 'A listener runs in your JavaScript for every small movement, together with everything else. With `transform` and `opacity` the browser can do this beside it. And you have less code to look after.' } }
        ]
      },
      {
        title: 'Things for which you no longer need a script',
        body: [
          { word: ['Popover', '`<button popovertarget="menu">` and `<div popover id="menu">`. The browser opens it on top of everything, closes it with Escape or a click beside it, and gives the focus back.'] },
          { play: { id: 'popover', title: 'Try it: a menu without a line of JavaScript', task: 'Open it, then press Escape. Then click beside it. What would you have had to write for this by hand?', html: "<style>\n  [popover] { border: 1px solid #888; border-radius: 8px; padding: 12px; }\n  [popover]:popover-open { animation: in 150ms ease-out; }\n  @keyframes in { from { opacity: 0; translate: 0 -6px; } }\n</style>\n<button popovertarget=\"menu\">Menu</button>\n<div popover id=\"menu\"><a href=\"#a\">Profile</a><br><a href=\"#b\">Sign out</a></div>" } },
          'It lies in the so-called top layer, above every `z-index`. No `overflow: hidden` cuts it off. For a real dialog that blocks the rest of the page, take `<dialog>` with `showModal()`. A popover does not lock anything.',
          { lines: { title: 'Three small lines with a large effect', lang: 'css', rows: [
            ['h1, h2 { text-wrap: balance; }', 'The lines of a heading become about equally long. Only up to a few lines, since it has to try out.'],
            ['p { text-wrap: pretty; }', 'No single word alone in the last line. Slower, so only for reading texts.'],
            ['@view-transition { navigation: auto; }', 'When going from page to page on the same site, the browser blends over. Without a script. If it does not know this, the page simply changes.']
          ] } },
          'All three are pure extras: without them nothing is missing. You can write them today without any `@supports`. This is the best kind of new CSS.',
          'With view transitions you can also give one element a name on both pages, `view-transition-name: photo`. Then the small photo of the list grows into the large one of the detail page. In a single page application the same happens with `document.startViewTransition(update)`.',
          { think: { q: 'Popover or `<dialog>`?', a: 'Popover for things beside the work: menu, hint, selection. `showModal()` when someone has to decide before it goes on. Then the rest of the page is locked.' } }
        ]
      },
      {
        title: 'Test without the feature, and tidy up',
        body: [
          '"It works for me" only says that **your** browser is new. You have to see the page as the others see it. The simplest way: take out of the CSS what an older browser would not know, and look at the page.',
          { play: { id: 'old', title: 'Try it: put on old glasses', js: "const css = `.picture { width: 100%; }\n@supports (animation-timeline: view()) { .picture { animation: appear both; } }\n.card { opacity: 0; animation: appear both; animation-timeline: view(); }`;\n\n// what does a browser keep that does not know animation-timeline?\nfunction oldBrowser(css) {\n  return css\n    .split('\\n')\n    .filter(line => !line.startsWith('@supports (animation-timeline'))\n    .map(line => line.replace(/ animation-timeline:[^;]+;/g, ''))\n    .join('\\n');\n}\nconst rest = oldBrowser(css);\nconsole.log(rest);\nconst hidden = rest.split('\\n').filter(l => /opacity: 0/.test(l)).map(l => l.split(' ')[0]);\nconsole.log('check these by hand:', hidden);", task: 'Repair `.card`, so that the last line shows an empty list.' } },
          'Do this check with a real older device as well, now and then. A small program cannot see whether a page looks good.',
          'And then tidy up. If CSS has taken over something, **delete the old script in the same change**. Otherwise both run, and after a year nobody dares to touch it. Put a date to an `@supports` block: "widely available from June 2028, then remove".',
          { demo: 1 },
          { think: { q: 'What should stand in the ticket, so that nobody reports the plain version as a fault?', a: 'One sentence: "Without support: pictures appear at once, without a movement." Then design, testers and developers expect the same.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Asking in JavaScript', body: [
        '`CSS.supports(\'animation-timeline\', \'view()\')` answers `true` or `false`. Use it if a script should only load where CSS cannot do something by itself.'
      ] },
      { title: 'Nesting and which rule wins', body: [
        '`&` behaves like `:is()` around the outer selectors. With `#a, .b { & p { … } }` the stronger one counts for both, that is `#a`. So do not mix ids and classes in an outer list.'
      ] },
      { title: '@scope', body: [
        '`@scope (.card) to (.content) { … }` applies from `.card` down to `.content`, but not inside it. If it is missing, the browser drops the entire design in it. So for the time being only for extras.'
      ] },
      { title: 'Do not send different CSS from the server', body: [
        'You could look at the browser name in the request. But this name is often wrong, and the cache then needs a version for each. `@supports` asks the browser itself, and one file is enough for all.'
      ] }
    ],
    walk: [
      'A small stylesheet for an article, built in the right order:',
      { code: { label: 'article.css', lang: 'css', src: "/* 1. The basis: complete without anything new */\n.progress { display: none; }\n.picture  { width: 100%; }\n\n/* 2. :has() and nesting: widely available, no safety net needed */\n.field {\n  & .hint { display: none; }\n  &:has(:user-invalid) .hint { display: block; }\n}\n\n/* 3. The extra. Widely available from about 2028, then remove @supports */\n@supports (animation-timeline: view()) {\n  .progress {\n    display: block;\n    position: fixed;\n    inset: 0 0 auto;\n    height: 4px;\n    transform-origin: left;\n    animation: grow linear;\n    animation-timeline: scroll(root);          /* after the shorthand */\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .picture {\n      animation: appear linear both;\n      animation-timeline: view();\n      animation-range: entry 0% entry 60%;     /* finished soon after coming in */\n    }\n  }\n}\n\n@keyframes grow   { from { transform: scaleX(0); } }\n@keyframes appear { from { opacity: 0; } }       /* the zero only here */" } },
      'And a check that looks for the dangerous zero. It uses PostCSS, which reads CSS into a tree:',
      { code: { label: 'find-hidden.js', lang: 'js', src: "import postcss from 'postcss';\n\n// Reports rules that hide something and count on an animation to show it again.\nexport function findHidden(css) {\n  const found = [];\n  postcss.parse(css).walkRules(rule => {\n    if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;    // steps are fine\n    let hides = false, moves = false;\n    rule.each(node => {\n      if (node.type !== 'decl') return;\n      if (node.prop === 'opacity' && Number(node.value) === 0) hides = true;\n      if (node.prop.startsWith('animation') && node.value !== 'none') moves = true;\n    });\n    if (hides && moves) found.push(rule.selector);\n  });\n  return found;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['/keyframes$/', 'Inside `@keyframes` a zero is just right.'],
        ['hides && moves', 'Both in the same rule. That is the trap from step 4.'],
        ['rule.each', 'Only the lines of this rule, not those of nested ones.']
      ] } }
    ],
    mistakes: [
      { wrong: '`opacity: 0` in the rule, the movement in new CSS.', right: 'The zero only in `from { }`, and everything inside `@supports`.' },
      { wrong: '"It works for me."', right: 'Take the feature out and look at the page.' },
      { wrong: 'Looking only at the world average.', right: 'Your own visitors, checked again regularly.' },
      { wrong: '`animation` after `animation-timeline`.', right: 'The shorthand first. It resets the timeline.' },
      { wrong: 'A new selector in one list with old ones.', right: 'Two rules, or `:is()`.' },
      { wrong: 'Leaving the old script in, to be on the safe side.', right: 'Delete it in the same change.' },
      { wrong: 'Your own rules in a layer, and a library without one.', right: 'The library always wins. Import it with `layer(…)`.' }
    ],
    say: [
      'My first question is what the page is like without the feature: just as good, uglier or broken. Only then do I look at numbers.',
      'For the numbers I take Baseline and our own visitors. What is widely available, such as nesting and `:has()`, I use directly. What is newly available goes into `@supports`, on top of a basis that is complete.',
      'The reason is that a browser skips unknown CSS without a message. If an `opacity: 0` is left over, content stays invisible. So the zero belongs in the keyframes.',
      'I test the case without support by taking the new lines out. And when CSS takes over from a script, the script goes in the same change.'
    ],
    follow: [
      ['Does nesting change how strong a selector is?', '`.card { & .title { } }` is as strong as `.card .title`. Only with a list outside does the strongest entry count for all of them.'],
      ['What if design wants an effect that only 80 per cent see?', 'I show both versions next to each other and ask whether the plain one is acceptable. If not, we look for a basis that is good on its own.'],
      ['When would you use @scope?', 'If a style should end at a certain place inside, for example at foreign content. For now only for extras, because older browsers drop the whole block.'],
      ['Is :has() slow?', 'Usually not, if it is close to the element. It becomes expensive if it stands high up and the page changes often. Then measure, and move it further down.'],
      ['What are cascade layers good for?', 'I fix the order once: reset, library, app. After that the later layer wins, no matter how strong the selector is. So I can override a library without `!important`.'],
      ['What does `subgrid` do?', 'An inner grid uses the lines of the outer one. So titles and prices of different cards stand at the same height.'],
      ['How do you build a menu that closes by itself today?', 'With `popover` and `popovertarget`. Escape, a click beside it and lying on top come from the browser.']
    ],
    quiz: [
      ['What does a browser do with an unknown property?', 'It skips this line without a message.'],
      ['And with an unknown selector in a list with commas?', 'It drops the whole rule.'],
      ['What does "widely available" mean?', 'All the large browsers have been able to do it for at least 30 months.'],
      ['Where does `opacity: 0` belong?', 'In the first step of the keyframes.'],
      ['Which stands first: `animation` or `animation-timeline`?', '`animation`, because it resets the timeline.'],
      ['What does `.field:has(:user-invalid)` select?', 'A field that contains an invalid input.'],
      ['Who wins: `#menu a` in `@layer base` or `a` in a later layer?', 'The `a` in the later layer.'],
      ['Does a popover lock the rest of the page?', 'No. For that there is `<dialog>` with `showModal()`.']
    ],
    takeaways: [
      'Unknown CSS is skipped without a message.',
      'Ask first: what is missing without it?',
      'The basis is a complete page.',
      'The zero belongs in the keyframes.',
      'Test without the feature, then delete the old script.'
    ],
    figures: [
      {
        id: 'decide', viewBox: '0 0 360 200', title: 'May I use it today?',
        desc: 'The question what is missing without it leads to three answers.',
        caption: 'The first question is about your page, not about browsers.',
        svg: `${B(60, 8, 240, 40, 'f-blue', 'What is missing without it?')}${A('M110 50 L64 78')}${A('M180 50 V78')}${A('M250 50 L296 78')}${B(6, 82, 110, 46, 'f-green', 'nothing', 'only plainer')}${B(125, 82, 110, 46, 'f-yellow', 'uglier', 'still works')}${B(244, 82, 110, 46, 'f-red', 'broken', 'cannot be used')}${A('M61 130 V150')}${A('M180 130 V150')}${A('M299 130 V150')}${T(61, 172, 'use it', 'd-bold d-mid')}${T(180, 172, '@supports', 'd-bold d-mid')}${T(299, 172, 'wait', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'zero', viewBox: '0 0 360 150', title: 'Where does the zero stand?',
        desc: 'The picture in a new and in an old browser.',
        svg: frames([
          ['The zero is in the rule. New browser: the movement runs and shows the picture.', 'in the rule', 'new browser', 1],
          ['The zero is in the rule. Old browser: no movement. The picture stays invisible.', 'in the rule', 'old browser', 0],
          ['The zero is in from. New browser: the picture fades in as before.', 'in from { }', 'new browser', 1],
          ['The zero is in from. Old browser: no movement, so no zero either. The picture is there.', 'in from { }', 'old browser', 1]
        ].map(([t, where, who, ok]) => [t, B(10, 20, 130, 46, 'f-yellow', where, 'opacity: 0') + B(10, 86, 130, 46, 'f-blue', who) + A('M146 76 H196') + (ok ? B(204, 30, 146, 92, 'f-green', 'picture', 'can be seen') : B(204, 30, 146, 92, 'f-red', 'empty place', 'never appears'))]))
      }
    ],
    demos: [
      {
        title: 'Use it, protect it, or wait?',
        intro: 'Decide for each case.',
        markup: `<div class="demo-stage"><b class="mc-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Use it today</button><button type="button" data-a="1">Basis and @supports</button><button type="button" data-a="2">Wait</button><button type="button" class="mc-n">Next</button></div><p class="demo-readout mc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['use it today', 'a basis and @supports', 'wait']; const Q = [['Nesting in your stylesheet. Widely available, and your visitors are up to date.', 0, 'Nearly everybody has it. Look at your own numbers once.'], ['Pictures fade in while scrolling. Newly available.', 1, 'Without it the pictures simply appear. That is a good basis.'], ['The whole layout of a component inside @scope, and many visitors have old phones.', 2, 'Without it the component would have no design at all.'], ['A corner of the card gets another shape. Only some browsers can do it.', 0, 'The others see round corners. Nothing is missing.']]; let at = 0;
          const draw = () => { G.put($('.mc-q'), Q[at][0]); G.put($('.mc-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.mc-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + N[a] + '. ') + w); });
          $('.mc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The same status can lead to different answers. What counts is what would be missing.'
      },
      {
        title: 'Old glasses',
        intro: 'Switch the feature off and see what is left of the page.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="mg-o"> Old browser</label><label>Written <select class="mg-w"><option value="0">zero in the rule</option><option value="1">zero in from</option></select></label></div><div class="demo-stage mg-s"><div class="mg-p">Picture 1</div><div class="mg-p">Picture 2</div></div><p class="demo-readout mg-r" aria-live="polite"></p>`,
        css: '.mg-s{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-height:70px}.mg-p{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:20px 8px;text-align:center}@keyframes mg-a{from{opacity:0}}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const draw = () => { const old = $('.mg-o').checked, bad = $('.mg-w').value === '0'; for (const p of root.querySelectorAll('.mg-p')) { p.style.animation = 'none'; void p.offsetWidth; p.style.opacity = old && bad ? 0 : 1; if (!old) p.style.animation = 'mg-a 600ms ease-out'; } G.put($('.mg-r'), old ? (bad ? 'Two empty places. Nobody gets an error message.' : 'The pictures are there at once. Only the fading is missing.') : 'The pictures fade in. Both ways look the same.'); };
          $('.mg-o').addEventListener('change', draw); $('.mg-w').addEventListener('change', draw); draw();
        },
        read: 'In your own browser both versions look the same. Only the old glasses show the difference.'
      }
    ],
    prereqs: [['css-animation', 'transform, opacity and less movement'], ['container-queries', 'another feature with the same question'], ['specificity-calculation', 'which rule wins, also with & and :has()']],
    related: ['css-animation', 'container-queries', 'specificity-calculation', 'custom-properties-tokens', 'styling-approaches'],
    staff: [
      'Three sentences as a rule, and a number for your visitors each quarter.',
      'One list of browsers for all tools.',
      'Rather do without than imitate: weak devices get the light page.',
      'Every safety net gets a date.'
    ],
    sources: [
      ['MDN: :has()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has'],
      ['MDN: CSS scroll-driven animations', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations'],
      ['web.dev: Baseline', 'https://web.dev/baseline'],
      ['Web features: scroll-driven animations', 'https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations'],
      ['Web features: anchor positioning', 'https://web-platform-dx.github.io/web-features-explorer/features/anchor-positioning'],
      ['Web features: nesting', 'https://web-platform-dx.github.io/web-features-explorer/features/nesting'],
      ['Chrome: a case study on scroll-driven animation performance', 'https://developer.chrome.com/blog/scroll-animation-performance-case-study']
    ],
    portal: {
      good: ['A browser **skips CSS it does not know, without a message**. So ask first: what is the page like without it? Just as good: use it. Uglier: a basis plus `@supports`. Broken: wait. Then look at Baseline (newly = all the large ones, widely = 30 months) **and at your own visitors**. December 2026: nesting, `:has()` and container queries are widely available; `@scope`, scroll-driven animations and anchor positioning newly.', 'Typical fault: `opacity: 0` in the rule and the movement unknown, so invisible for ever. Put the 0 into `from { }` and everything into `@supports`. `animation-timeline` stands **after** `animation`. An unknown selector drops the whole rule, `:is()` forgives. `:has()` close to the element, not on `body`. Test without the feature, and delete the old script in the same change.'],
      code: { lang: 'css', tags: ['css', 'has', 'nesting', 'scroll-driven', 'supports', 'baseline'], src: "/* basis: complete without anything new */\n.progress { display: none; }\n\n@supports (animation-timeline: view()) {\n  .progress {\n    display: block; position: fixed; inset: 0 0 auto; height: 4px;\n    transform-origin: left;\n    animation: grow linear;\n    animation-timeline: scroll(root);                /* AFTER the shorthand */\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .picture {\n      animation: appear linear both;\n      animation-timeline: view();\n      animation-range: entry 0% entry 60%;\n    }\n  }\n}\n@keyframes grow   { from { transform: scaleX(0); } }\n@keyframes appear { from { opacity: 0; } }           /* the 0 only here */\n\n.field {\n  & .hint { display: none; }\n  &:has(:user-invalid) .hint { display: block; }     /* the parent reacts */\n}" }
    }
  });
})();
