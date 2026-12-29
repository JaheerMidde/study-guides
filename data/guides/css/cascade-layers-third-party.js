(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('cascade-layers-third-party', {
    schema: 3,
    id: 'cascade-layers-third-party',
    track: 'css',
    order: 12,
    level: 'Hard',
    title: 'Taming third-party CSS with cascade layers (@layer)',
    concepts: ['css', 'cascade layers', '@layer', 'third-party css', 'architecture', 'specificity'],
    verified: '2026-12-29',
    goal: 'After this guide you can use foreign CSS without fighting against it with ever longer selectors and `!important`.',
    ask: ['Which foreign CSS is there, and how does it get into the page?', 'Are there already `!important` rules against it?', 'Do we want to change its look, or keep it out altogether?'],
    plain: 'You use a finished dialog from a library. Its title should be red, so you write `.my-title { color: red }`. Nothing happens. The library has `.dialog .dialog-header h2.title { … }`, which weighs more. So you write a longer selector, and at the next update the game begins again. How do you end it?',
    start: {
      know: 'You know that with several rules for the same thing the more specific selector wins.',
      need: 'There is a step **before** specificity: **layers**. You put the foreign CSS into a lower layer. Then every rule from a higher layer wins, however short its selector is.'
    },
    words: [
      ['Cascade', 'The rules by which the browser chooses among several values.'], ['Specificity', 'The weight of a selector.'], ['Cascade layer', 'A group of rules with a rank.'], ['Unlayered', 'CSS without a layer. It is stronger than all layers.'], ['Third-party CSS', 'CSS from a library or another provider.'], ['!important', 'Reverses the order.'], ['Reset', 'Rules that take back the look of the browser.'], ['Utility class', 'A small class for one thing, such as `.mt-4`.'], ['revert-layer', 'Go back to the value from the layer below.']
    ],
    big: [
      { figure: 'stack' },
      { ordered: ['The cascade asks in a fixed order.', 'Write down the order of the layers.', 'Put the library into its layer.', 'Close the other doors.', '!important turns everything round.', 'Move an old project.'] }
    ],
    lesson: [
      {
        title: 'In which order does the browser ask?',
        body: [
          { word: ['Cascade', 'If several rules set the same property, the browser asks these questions one after the other. The first one that decides ends the matter:'] },
          { ordered: ['Is one of them `!important`?', 'Which **layer** does it come from?', 'Which selector is heavier?', 'Which one comes last?'] },
          { word: ['Specificity', 'So it is only question 3. If the layers differ, nobody ever looks at the selector:'] },
          { play: { id: 'cascade', title: 'Try it: a small cascade', js: "const LAYERS = ['reset', 'vendor', 'components', 'utilities'];         // later is stronger\nconst rank = rule => rule.layer ? LAYERS.indexOf(rule.layer) : LAYERS.length;   // without a layer: on top\n\nfunction winner(rules) {\n  return rules.map((r, i) => ({ ...r, i })).reduce((a, b) => {\n    if (rank(a) !== rank(b)) return rank(a) > rank(b) ? a : b;\n    if (a.weight !== b.weight) return a.weight > b.weight ? a : b;\n    return a.i > b.i ? a : b;\n  });\n}\nconst library = { selector: '.dialog .dialog-header h2.title', weight: 31, color: 'black' };\nconst mine = { selector: '.my-title', weight: 10, color: 'red' };\n\nconsole.log('without layers:', winner([library, mine]).selector);\nconsole.log('with layers:   ', winner([{ ...library, layer: 'vendor' }, { ...mine, layer: 'components' }]).selector);", task: 'Give only your rule a layer and not the library. Who wins now, and why?' } },
          { think: { q: 'Your colleague writes `.my-title.my-title.my-title` to get more weight. Works. What is the disadvantage?', a: 'The next one needs four. Layers end this race, because weight no longer matters between two layers.' } }
        ]
      },
      {
        title: 'Write down the order',
        body: [
          { word: ['Cascade layer', 'A group of rules with a name. You fix the order in **one line at the very beginning**:'] },
          { code: { label: 'app.css', lang: 'css', src: "@layer reset, vendor, components, utilities;\n\n@layer reset {\n  * { box-sizing: border-box; }\n}\n@layer components {\n  .my-title { color: red; }\n}\n@layer utilities {\n  .text-green { color: green; }\n}" } },
          { lines: { title: 'The four layers', lang: 'text', rows: [
            ['reset', 'The weakest. A clean beginning.'],
            ['vendor', 'Foreign CSS.'],
            ['components', 'Your own components.'],
            ['utilities', 'The strongest: anyone who writes a small class on an element means it.']
          ] } },
          { word: ['Reset', 'Belongs at the bottom, so that everything can override it.'] },
          { word: ['Utility class', 'Belongs at the top. `class="my-title text-green"` thus really becomes green.'] },
          'The **first** mention of a name counts. So one line with all names, before everything else. A later one changes nothing.',
          { think: { q: 'What happens if each file simply writes `@layer components { … }` and the first line is missing?', a: 'Then the order depends on which file is loaded first. That can be different after every build.' } }
        ]
      },
      {
        title: 'The library into its layer',
        body: [
          { word: ['Third-party CSS', 'You do not have to change its file. You import it **into** a layer:'] },
          { code: { label: 'app.css', lang: 'css', src: "@layer reset, vendor, components, utilities;\n@import \"some-library/dialog.css\" layer(vendor);" } },
          'That is everything. From now on, `.my-title` beats each of its selectors, however long.',
          { stepper: 'move' },
          'Where nobody contradicts, the library still applies. A layer only decides in case of a **conflict**. So it still looks finished, only you have the last word.',
          { demo: 0 },
          { think: { q: 'The next update of the library has even longer selectors. What do you have to do?', a: 'Nothing. That is the real gain.' } }
        ]
      },
      {
        title: 'Close the other doors',
        body: [
          { word: ['Unlayered', 'CSS that lies in **no** layer is stronger than all layers. That is intended: so old CSS continues to work. But it is also the most frequent trap.'] },
          'If foreign CSS gets in through another door, it has no layer and beats everything of yours again:',
          { table: { title: 'Doors', head: ['Door', 'Solution'], rows: [
            ['`import \'lib/dialog.css\'` in a JavaScript file', 'import it in the CSS, with `layer(vendor)`'],
            ['the library writes `<style>` itself', 'look for a setting ("CSS layer", "unstyled")'],
            ['`<link>` from a foreign address', 'your own CSS file with `@import url(…) layer(vendor)`'],
            ['`style="…"` on the element', 'layers do not help here, only `!important` or a setting']
          ] } },
          { demo: 1 },
          { think: { q: 'How do you find out in the developer tools whether a rule lies in a layer?', a: 'In the "Styles" tab the name of the layer stands above the rule, for example "Layer vendor". If nothing is there, it has none.' } }
        ]
      },
      {
        title: 'When layers are not enough: @scope',
        body: [
          'Layers order who wins. They do not limit **where** a rule applies. If a library writes `button { border-radius: 0 }`, all your buttons lose their corners, at every place where you have not set anything.',
          'For this there is a second tool. It says: "These rules apply only below this element."',
          { lines: { title: 'Fence off a library', lang: 'css', rows: [
            ['@scope (.vendor-dialog) to (.my-content) {', 'From `.vendor-dialog` downwards, but not inside of `.my-content`.'],
            ['  button { border-radius: 0; }', 'Only buttons in this ring.'],
            ['  :scope { padding: 8px; }', '`:scope` is the starting element itself.'],
            ['}', 'The end.']
          ] } },
          'The second part, `to (…)`, is new for many people. It makes a **hole**: your own content in the foreign dialog is spared. With normal selectors this is hardly possible.',
          'You can even fetch a whole file into it:',
          { code: { label: 'all of the library only inside the dialog', lang: 'css', src: "@layer vendor, components;\n@import url(\"library.css\") layer(vendor) scope((.vendor-dialog));", notes: ['The part `scope(…)` at `@import` is very new. If your browsers do not know it, let the build tool wrap the file, for example with nesting: `.vendor-dialog { … }`.'] } },
          { table: { title: 'Three tools, three questions', head: ['Tool', 'It answers'], rows: [
            ['`@layer`', '**Who wins** if two rules contradict each other?'],
            ['`@scope`', '**Where** does a rule apply at all?'],
            ['Shadow DOM', 'Nothing gets in and nothing gets out']
          ] } },
          { think: { q: 'In `@scope`, two rules have the same specificity. Is there something that decides before the order?', a: 'Yes, the distance. The rule whose starting element is **nearer** wins. So a light card in a dark card stays light, no matter which rule was written later.' } }
        ]
      },
      {
        title: '!important turns it round',
        body: [
          { word: ['!important', 'With it the order of the layers is **reversed**: the lowest layer wins, and CSS without a layer is the weakest.'] },
          { play: { id: 'important', title: 'Try it: reversed', js: "const ORDER = ['reset', 'vendor', 'components', 'utilities', '(no layer)'];\nconst strongest = important => important ? ORDER[0] : ORDER.at(-1);\nconst table = [...ORDER];\n\nconsole.log('normal,     from weak to strong:', table.join(' < '));\nconsole.log('!important, from weak to strong:', table.toReversed().join(' < '));\nconsole.log('strongest normally:', strongest(false), '| with !important:', strongest(true));", task: 'A library in `vendor` has `!important`. Which layer must you write in to beat it with `!important`?' } },
          'It sounds absurd but has a purpose. A low layer can **protect** something: `[hidden] { display: none !important }` in `reset` may be cancelled by nobody.',
          'If the library itself uses `!important`, you must go into a layer **below** it. Give yourself one: `@layer reset, overrides, vendor, …`.',
          { word: ['revert-layer', 'And one more helper: "as if my layer said nothing here." The value from the layer below applies again.'] },
          { think: { q: 'After introducing layers, do you still need `!important`?', a: 'Hardly ever. Mostly only for protecting (`hidden`) and against a foreign `style="…"`.' } }
        ]
      },
      {
        title: 'Move an old project',
        body: [
          'Not everything at once. The rule "without a layer is strongest" helps you here:',
          { ordered: ['Only put the **library** into `vendor`. Your own CSS has no layer and therefore wins everywhere.', 'Delete the first long selectors and `!important` rules that were only there against the library.', 'Put your own CSS into layers, from the **weakest** to the strongest: reset, components, utilities.', 'At the end a check (Stylelint) that reports CSS without a layer.'] },
          'Compare the pages with screenshots after each step.',
          { think: { q: 'Why from the weakest to the strongest and not the other way round?', a: 'Whatever has no layer yet is stronger than everything in a layer. If you begin with the reset, it goes down where it belongs, and the rest stays above it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What layers cannot do', body: [
        'If a library styles **all** `button` elements, they are changed in your page as well, wherever you set nothing. Layers order, they do not fence off. For this there is `@scope (.dialog) { … }`.'
      ] },
      { title: 'Layers within layers', body: [
        '`@layer components.base, components.dialog;` sorts within a layer. Useful in large projects, unnecessary in small ones.'
      ] },
      { title: 'Media queries', body: [
        'They do not change the rank. A rule in `@media` counts as if it stood there without it.'
      ] },
      { title: 'Browsers', body: [
        'All have known layers since the beginning of 2022. An older one ignores the whole block, so everything in it would be missing.'
      ] }
    ],
    walk: [
      'Everything in one page. Run it, then change the first line:',
      { play: { id: 'page', title: 'Library against your own class', height: 210, html: "<style>\n  @layer reset, vendor, components, utilities;\n\n  @layer vendor {               /* stands for the library */\n    .dialog { border: 1px solid gray; padding: 12px; max-width: 260px; }\n    .dialog .dialog-header h2.title { color: black; background: gold; font-size: 20px; }\n  }\n  @layer components {\n    .my-title { color: crimson; }\n  }\n  @layer utilities {\n    .plain { background: none; }\n  }\n</style>\n<div class=\"dialog\">\n  <div class=\"dialog-header\"><h2 class=\"title my-title plain\">Delete this?</h2></div>\n  <button>Yes</button>\n</div>", task: 'Remove the line `@layer vendor {` and its closing bracket. Which colour does the title have now, and why?' } },
      { lines: { title: 'Who decides what?', lang: 'text', rows: [
        ['color', 'vendor against components: components wins.'],
        ['background', 'vendor against utilities: utilities wins.'],
        ['font-size', 'Only the library says something, so it applies.'],
        ['the frame', 'Nobody contradicts.']
      ] } },
      { code: { label: 'after some time in a real project', lang: 'css', src: "@layer reset, vendor, base, components, utilities;\n\n@import \"modern-reset.css\" layer(reset);\n@import \"some-library/dialog.css\" layer(vendor);\n@import \"some-library/table.css\" layer(vendor);\n@import \"./base.css\" layer(base);\n@import \"./components/index.css\" layer(components);\n@import \"./utilities.css\" layer(utilities);" } },
      'In this file you see at a glance which CSS there is and who has the last word.'
    ],
    mistakes: [
      { wrong: 'Putting only your own CSS into a layer.', right: 'Then the library, without a layer, is always stronger. The library first.' },
      { wrong: 'A longer selector against another layer.', right: 'Weight counts only within the same layer.' },
      { wrong: '"`!important` in the topmost layer is the strongest."', right: 'It is reversed: the lowest one is.' },
      { wrong: '`import \'lib.css\'` in the JavaScript.', right: 'It gets no layer. Import it in the CSS.' },
      { wrong: 'A second `@layer` line with a better order.', right: 'The first mention counts.' },
      { wrong: 'Expecting that a layer keeps foreign rules away from your page.', right: 'It only orders conflicts. `@scope` or a prefix limits where they apply.' }
    ],
    say: [
      'The browser first asks for importance, then for the layer, and only then for the weight of the selector. So I put the library into a lower layer, and my simple class wins.',
      'One line at the beginning fixes the order: reset, vendor, components, utilities. The library is imported with `layer(vendor)`, its file stays untouched.',
      'Two things surprise people: CSS without a layer beats all layers, and `!important` reverses the order.',
      'In an old project I begin only with the library. My own CSS still has no layer and wins. Then I move the rest from weak to strong.'
    ],
    follow: [
      ['Why is CSS without a layer the strongest?', 'So that you can begin gradually. If you put a library into a layer, all existing CSS still wins over it.'],
      ['How does this go together with CSS Modules?', 'Well. You write `@layer components { .title { … } }` in the module. The names stay local, the layers are global.'],
      ['And with Tailwind?', 'From version 4 it uses real layers itself: theme, base, components, utilities. Foreign CSS then goes into a layer of its own before them.'],
      ['When would you use Shadow DOM instead?', 'If the foreign CSS must not touch my page at all, for example with an embedded widget. That is a fence, layers are only a ranking.'],
      ['What is the difference between `@layer` and `@scope`?', '`@layer` decides who wins. `@scope` decides where a rule applies, with an upper and a lower border.']
    ],
    quiz: [
      ['What does the browser check before specificity?', 'Importance and layer.'],
      ['Which layer in `@layer a, b, c` is the strongest?', '`c`, the last one.'],
      ['How strong is CSS without a layer?', 'Stronger than all layers.'],
      ['How do you put a library into a layer?', '`@import "…" layer(vendor)`.'],
      ['What does `!important` do with the order?', 'It reverses it.'],
      ['What do you move first in an old project?', 'The library.'],
      ['What does `to (.my-content)` mean in `@scope`?', 'The rules stop there. Inside of `.my-content` they do not apply.']
    ],
    takeaways: [
      'First the layer, then the selector.',
      'One line fixes the order.',
      'Foreign CSS always into a layer.',
      'Without a layer means: on top.',
      '`!important` reverses everything.'
    ],
    figures: [
      {
        id: 'stack', viewBox: '0 0 360 200', title: 'Who has the last word?',
        desc: 'From bottom to top: reset, vendor, components, utilities, without a layer.',
        caption: 'Anyone who is higher wins, however short the selector is.',
        svg: `${[['no layer', 'f-grey d-dash'], ['utilities', 'f-green'], ['components', 'f-green'], ['vendor', 'f-yellow'], ['reset', 'f-grey']].map(([n, c], i) => B(30, 8 + i * 38, 180, 34, c, n)).join('')}${A('M240 190 V14')}${T(254, 26, 'strong', 'd-text')}${T(254, 186, 'weak', 'd-text')}${T(254, 106, '(normal rules)', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'move', viewBox: '0 0 360 150', title: 'The same two rules',
        desc: 'Without layers weights 31 vs 10: library wins. With layers: vendor vs components, mine wins.',
        svg: frames([['31', '10', 0, 'Without layers the weight decides: 31 against 10. The library wins.'], ['vendor', 'components', 1, 'With layers nobody looks at the weight. components is higher than vendor.']].map(([a, b, w, t]) => [t, `${B(16, 30, 156, 60, w ? 'f-grey' : 'f-green', 'library', a)}${B(188, 30, 156, 60, w ? 'f-green' : 'f-grey', '.my-title', b)}${T(w ? 266 : 94, 122, 'wins', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Who colours the title?',
        intro: 'Put the two rules into layers.',
        markup: `<div class="demo-controls"><label>Library lies in <select class="wc-l"><option value="9">no layer</option><option value="1">vendor</option></select></label><label>Your class lies in <select class="wc-m"><option value="9">no layer</option><option value="2">components</option></select></label><label><input type="checkbox" class="wc-i"> both with !important</label></div><div class="demo-stage"><b class="wc-o">Title</b></div><p class="demo-readout wc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = +$('.wc-l').value, m = +$('.wc-m').value, i = $('.wc-i').checked; let me; let why; if (l !== m) { me = i ? m < l : m > l; why = i ? 'With !important the lower layer wins.' : 'The higher layer wins. Nobody looks at the selector.'; } else { me = false; why = 'The same layer: the heavier selector wins, that is the library.'; } $('.wc-o').style.color = me ? 'var(--bad)' : 'var(--text)'; G.put($('.wc-r'), (me ? 'Your class wins. ' : 'The library wins. ') + why); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'The first step in an old project: library in vendor, yourself without a layer. You win at once.'
      },
      {
        title: 'Does it get a layer?',
        intro: 'Foreign CSS comes into the page like this.',
        markup: `<div class="demo-stage"><code class="gl-q"></code></div><div class="demo-controls"><button type="button" data-a="1">In a layer</button><button type="button" data-a="0">Without one</button><button type="button" class="gl-n">Next</button></div><p class="demo-readout gl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['@import "lib.css" layer(vendor);', 1, 'Exactly so.'], ["import 'lib.css'   // in main.js", 0, 'The bundler appends it as it is. It beats all your layers.'], ['@import "lib.css";', 0, 'Imported, but nobody has named a layer.'], ['@layer vendor { .dialog { … } }', 1, 'Copied in by hand works as well, but it is out of date after the next update.'], ['<div style="color: black">', 0, 'Inline styles stand above all layers.']]; let at = 0;
          function draw() { G.put($('.gl-q'), Q[at][0]); G.put($('.gl-r'), 'Way ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.gl-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'In a layer. ' : 'Without one. ')) + w); });
          $('.gl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'One forgotten import is enough, and the library wins again.'
      }
    ],
    prereqs: [['specificity', 'how a selector is weighed'], ['specificity-calculation', 'counting specificity step by step'], ['z-index-stacking-contexts', 'another case where groups beat single values']],
    related: ['specificity', 'specificity-calculation', 'z-index-stacking-contexts', 'mfe-design-system-distribution', 'accessible-modal-dialog-element'],
    staff: [
      'Keep the line with the order in one place, with an owner.',
      'Check the finished file for rules without a layer.',
      'Look at the element selectors of a library before you choose it.',
      'Deliver your own library in a layer, without `!important`.'
    ],
    sources: [
      ['CSS Cascading and Inheritance Level 5: Cascade Layers', 'https://drafts.csswg.org/css-cascade-5/#layering'],
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer'],
      ['MDN: revert-layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/revert-layer'],
      ['MDN: @import', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@import'],
      ['web-platform-tests: layer-basic', 'https://github.com/web-platform-tests/wpt/blob/master/css/css-cascade/layer-basic.html'],
      ['web-platform-tests: layer-important', 'https://github.com/web-platform-tests/wpt/blob/master/css/css-cascade/layer-important.html'],
      ['Tailwind CSS: Adding custom styles', 'https://tailwindcss.com/docs/adding-custom-styles']
    ],
    portal: {
      good: ['The cascade asks for importance, then for the layer, and only then for specificity. One line `@layer reset, vendor, components, utilities;` and `@import "lib.css" layer(vendor)`: now a single class beats the longest selector of the library.', 'CSS without a layer beats all layers, so an import in JavaScript is a hole. `!important` reverses the order: the lowest layer wins. In an old project move the library first, then your own CSS from weak to strong.'],
      code: { lang: 'css', tags: ['css', 'cascade layers', 'specificity', 'third-party css'], src: "@layer reset, vendor, components, utilities;\n@import \"some-library/dialog.css\" layer(vendor);\n\n@layer components {\n  .my-title { color: crimson; }        /* beats .dialog .dialog-header h2.title */\n}\n@layer utilities {\n  .text-green { color: green; }        /* beats components */\n}" }
    }
  });
})();
