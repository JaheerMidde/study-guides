(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: two selectors, each with its three numbers. hot is the column being compared (0, 1, 2 or -1).
  const fr = (rows, hot, verdict, k = 'd-dim') => `${T(24, 30, 'selector', 'd-dim')}${['ids', 'classes', 'types'].map((h, j) => T(440 + j * 100, 30, h, (j === hot ? 'd-accent d-bold' : 'd-dim') + ' d-mid')).join('')}
    ${rows.map(([sel, col, nums, win], i) => { const y = 46 + i * 64; return `${B(12, y, 360, 48, win === 'win' ? 'f-green' : 'f-grey', [sel, M], [col, S])}${nums.map((v, j) => B(400 + j * 100, y, 80, 48, v === '?' ? 'f-none' : j === hot ? 'f-yellow' : 'f-blue', [String(v), v === '?' ? 'd-faint' : 'd-bold'])).join('')}`; }).join('')}
    ${T(360, 204, verdict, k + ' d-mid d-bold')}`;

  registerGuide('specificity-calculation', {
    schema: 2,
    id: 'specificity-calculation', track: 'css', order: 4, level: 'Easy',
    title: 'How CSS specificity is calculated',
    concepts: ['css', 'specificity', 'selectors', 'cascade'],
    verified: '2026-12-24',
    goal: 'The page of a juggling club lists its evening sessions. The session on Friday is full and should be red. The new rule that says so is in the style sheet, and the line stays blue. By the end of this guide you will be able to give any selector its three numbers, compare two of them without a wrong shortcut, handle `:is()`, `:not()`, `:has()`, `:where()`, nesting and shadow parts, and know which questions the browser asks before it counts at all.',
    question: ['How CSS specificity is calculated'],
    ask: [
      'How do you calculate the specificity of `#nav .item a:hover`?',
      'Can ten or eleven classes beat one id?',
      'What do `:where()`, `:is()`, `:not()` and `:has()` count?',
      'Where do inline styles, `!important` and cascade layers fit in?'
    ],
    plain: 'Two instructions in a style sheet disagree about one element. The browser gives each selector a score. How is the score counted, how are two scores compared, and when does the score not matter at all?',
    expects: [
      'That you count **three separate numbers**: ids, classes, types.',
      'That you compare from the **left** and never carry a number over into the next column.',
      'That you know the special cases: `:where()` is zero, `:is()` and `:not()` take their strongest argument.',
      'That you say specificity is only asked **after** importance and layers, and before order.',
      'That you prefer to **lower** a strong selector over adding more weight to the other side.'
    ],
    words: [
      ['Selector', 'The part of a CSS rule before the braces. It says which elements the rule styles.'],
      ['Declaration', 'One property with its value, such as `color: navy`.'],
      ['Specificity', 'A score of three numbers for a selector. The browser uses it to choose between declarations that clash.'],
      ['Id selector', 'Picks the element with a given `id`, written with `#`, such as `#club`.'],
      ['Class selector', 'Picks elements with a given `class`, written with a dot, such as `.full`.'],
      ['Attribute selector', 'Picks elements by an attribute, written in square brackets, such as `[data-day]`.'],
      ['Type selector', 'Picks elements by their tag name, such as `li` or `main`.'],
      ['Pseudo-class', 'A word after one colon that picks by state or position, such as `:hover` or `:first-child`.'],
      ['Pseudo-element', 'A word after two colons that styles a part, such as `::before` or `::marker`.'],
      ['Combinator', 'The space, `>`, `+` or `~` between parts of a selector. It says how elements are related.'],
      ['Universal selector', 'The `*` sign. It matches every element.'],
      ['Cascade', 'The whole method by which the browser picks one value from several declarations.'],
      ['Cascade layer', 'A named group of rules, made with `@layer`. The layers have their own order.'],
      ['Shadow DOM', 'A private tree of elements inside a component, with its own style sheet.']
    ],
    prereqs: [['css-basics', 'selectors, units and the order of the cascade'], ['html-basics', 'ids, classes and nesting of elements'], ['devtools', 'reading the styles of one element']],
    analogy: {
      title: 'the medal table',
      paras: [
        'At a juggling festival, clubs are ranked like countries at the Olympic Games. **Gold** medals are compared first. Only if two clubs have the same number of gold do you look at **silver**, and only after that at **bronze**. A club with one gold stands above a club with no gold and eleven silver. Nobody adds the medals up, and eleven silver never turn into a gold.',
        'Specificity works like this table. Ids are gold, classes are silver and element names are bronze. So a rule with one id wins against a rule with any number of classes, and the cure is usually not to collect more silver. It is to take the gold away from the other rule.'
      ]
    },
    figures: [
      {
        id: 'columns', viewBox: '0 0 720 260', title: 'Sorting one selector into three columns',
        desc: 'The selector #nav .item a:hover is split into four parts. #nav goes into the ids column, which gets 1. .item and :hover go into the classes column, which gets 2. a goes into the types column, which gets 1. The space between the parts counts nothing. The score is 1, 2, 1.',
        caption: 'Every part of a selector falls into **one column or none**. Spaces count nothing.',
        svg: `${T(360, 26, '#nav .item a:hover', 'd-mono d-title d-mid')}${[[40, '#nav', 'f-red'], [215, '.item', 'f-yellow'], [390, 'a', 'f-blue'], [565, ':hover', 'f-yellow']].map(([x, s, k]) => B(x, 46, 115, 38, k, [s, M])).join('')}
          ${B(40, 160, 190, 60, 'f-red', ['ids', 'd-bold'], ['1', 'd-title'])}${B(265, 160, 190, 60, 'f-yellow', ['classes', 'd-bold'], ['2', 'd-title'])}${B(490, 160, 190, 60, 'f-blue', ['types', 'd-bold'], ['1', 'd-title'])}
          ${A('M97 84 L125 154')}${A('M272 84 L330 154')}${A('M448 84 L570 154')}${A('M622 84 L390 154')}${T(360, 248, 'score 1,2,1', 'd-mid d-bold')}`
      },
      {
        id: 'compare', viewBox: '0 0 720 290', title: 'Four selectors against the same list item',
        desc: 'A table of four selectors and their scores. #club li scores 1 id, 0 classes, 1 type. .full scores 0, 1, 0. .sessions li.full scores 0, 2, 1. A selector with .full written eleven times scores 0, 11, 0. The ids column is compared first, so #club li wins against all of the others.',
        caption: 'The **ids** column is compared first. Eleven classes are still **zero** ids.',
        svg: `${T(24, 26, 'selector', 'd-dim')}${['ids', 'classes', 'types'].map((h, j) => T(440 + j * 100, 26, h, 'd-dim d-mid')).join('')}
          ${[['#club li', 1, 0, 1, 'f-green'], ['.full', 0, 1, 0, 'f-grey'], ['.sessions li.full', 0, 2, 1, 'f-grey'], ['.full.full ... (11 times)', 0, 11, 0, 'f-grey']].map(([s, a, b, c, k], i) => { const y = 40 + i * 52; return `${B(12, y, 360, 40, k, [s, M])}${[a, b, c].map((v, j) => B(400 + j * 100, y, 80, 40, j === 0 ? (v ? 'f-red' : 'f-none') : 'f-blue', [String(v), 'd-bold'])).join('')}`; }).join('')}
          ${T(440, 276, 'decides first', 'd-bad d-mid')}`
      },
      {
        id: 'special', viewBox: '0 0 720 300', title: 'Pseudo-classes that hold other selectors',
        desc: 'Five rows. li:is(.full, #fri) scores 1, 0, 1 because #fri is its strongest argument. li:not(.full) scores 0, 1, 1. li:has(img) scores 0, 0, 2. li:where(.full, #fri) scores 0, 0, 1 because where counts nothing. li:nth-child(1 of .full) scores 0, 2, 1: one for the pseudo-class and one for .full.',
        caption: '`:where()` is **zero**. `:is()`, `:not()` and `:has()` count their **strongest** argument.',
        svg: `${T(24, 26, 'selector', 'd-dim')}${T(330, 26, 'score', 'd-dim')}${T(440, 26, 'where it comes from', 'd-dim')}
          ${[['li:is(.full, #fri)', '1,0,1', 'li, plus #fri', 'f-red'], ['li:not(.full)', '0,1,1', 'li, plus .full', 'f-yellow'], ['li:has(img)', '0,0,2', 'li, plus img', 'f-blue'], ['li:where(.full, #fri)', '0,0,1', 'li, and nothing else', 'f-green'], ['li:nth-child(1 of .full)', '0,2,1', 'li, :nth-child, .full', 'f-purple']].map(([s, n, why, k], i) => { const y = 40 + i * 50; return `${B(12, y, 290, 40, k, [s, M])}${B(318, y, 90, 40, 'f-none', [n, 'd-bold'])}${T(440, y + 25, why)}`; }).join('')}`
      },
      {
        id: 'questions', viewBox: '0 0 720 390', title: 'What is asked before and after specificity',
        desc: 'Seven questions in order from top to bottom: origin and importance, tree context, style attribute, cascade layers, specificity, scope proximity, order of appearance. The browser goes on only while there is a tie. Specificity is the fifth.',
        caption: 'Specificity is question **five**. The four above it can settle the matter without any counting.',
        svg: `${[['1  origin and importance', 'who wrote it, is it !important', 'f-red'], ['2  tree context', 'outside or inside a shadow tree', 'f-orange'], ['3  style attribute', 'written on the element', 'f-orange'], ['4  cascade layers', 'which @layer, or none', 'f-yellow'], ['5  specificity', 'ids, classes, types', 'f-green'], ['6  scope proximity', 'how close the @scope root is', 'f-blue'], ['7  order of appearance', 'the later one wins', 'f-grey']].map(([a, b, k], i) => `${B(60, 8 + i * 54, 280, 38, k, [a, 'd-bold'])}${T(370, 32 + i * 54, b, 'd-dim')}${i < 6 ? A(`M200 ${46 + i * 54} V${60 + i * 54}`) : ''}`).join('')}`
      },
      {
        id: 'fix', viewBox: '0 0 720 250', title: 'The fix: take the id out of the score',
        desc: 'Before: #club li has 1, 0, 1 and beats .full with 0, 1, 0, so the Friday line is navy. After: :where(#club) li has 0, 0, 1 and loses to .full with 0, 1, 0, so the Friday line is firebrick red. Both old selectors still pick the same elements.',
        caption: '`:where()` keeps **what** the rule matches and removes **its weight**.',
        svg: `${T(180, 24, 'before', 'd-title d-mid')}${T(540, 24, 'after', 'd-title d-mid')}
          ${B(30, 44, 300, 52, 'f-green', ['#club li', M], ['1,0,1  wins: navy', S])}${B(30, 108, 300, 52, 'f-grey', ['.full', M], ['0,1,0  loses', S])}
          ${B(390, 44, 300, 52, 'f-grey', [':where(#club) li', M], ['0,0,1  loses on Friday', S])}${B(390, 108, 300, 52, 'f-green', ['.full', M], ['0,1,0  wins: firebrick', S])}
          ${B(80, 190, 200, 42, 'f-blue', ['Friday is navy', 'd-bold'])}${B(440, 190, 200, 42, 'f-red', ['Friday is red', 'd-bold'])}${A('M180 160 V184')}${A('M540 160 V184')}`
      }
    ],
    steppers: [{
      id: 'count', viewBox: '0 0 720 220', title: 'Comparing column by column',
      desc: 'Seven frames that compare selectors for the Friday line. First #club li against .full: the ids column is 1 against 0 and decides. Then .sessions li.full and then a selector with eleven classes, both also with 0 ids. Last, :where(#club) li scores 0, 0, 1 and loses against .full in the classes column.',
      svg: `<g class="step-frame" data-caption="Step 1: two rules set the colour of the Friday line. The old one is #club li. The new one is .full. Both match, and neither has a score yet.">${fr([['#club li', 'navy, written first', ['?', '?', '?']], ['.full', 'firebrick, written later', ['?', '?', '?']]], -1, 'which one wins?')}</g>
        <g class="step-frame" data-caption="Step 2: count #club li. It has one id, no class, and one type name, li. The space between them counts nothing. The score is 1,0,1.">${fr([['#club li', 'navy, written first', [1, 0, 1]], ['.full', 'firebrick, written later', ['?', '?', '?']]], -1, 'one id and one type')}</g>
        <g class="step-frame" data-caption="Step 3: count .full. It is one class and nothing else, so the score is 0,1,0.">${fr([['#club li', 'navy, written first', [1, 0, 1]], ['.full', 'firebrick, written later', [0, 1, 0]]], -1, 'one class')}</g>
        <g class="step-frame" data-caption="Step 4: compare the ids column first: 1 against 0. That settles it. The classes and types columns are not looked at, and the order of the two rules does not matter.">${fr([['#club li', 'navy, written first', [1, 0, 1], 'win'], ['.full', 'firebrick, written later', [0, 1, 0]]], 0, '1 beats 0: Friday stays navy', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 5: a longer selector, .sessions li.full, scores 0,2,1. It has more parts in total, and it still has 0 ids, so it loses.">${fr([['#club li', 'navy', [1, 0, 1], 'win'], ['.sessions li.full', 'firebrick', [0, 2, 1]]], 0, '1 beats 0 again', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 6: the class .full written eleven times in a row scores 0,11,0. A repeated class is allowed and really does count. Eleven is still not carried over into the ids column.">${fr([['#club li', 'navy', [1, 0, 1], 'win'], ['.full.full ... 11 times', 'firebrick', [0, 11, 0]]], 0, '11 classes are not 1 id', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the fix changes the other side. :where(#club) li scores 0,0,1. Now the ids are 0 and 0, a tie, so the classes are compared: 0 against 1. The plain .full wins and Friday turns red.">${fr([[':where(#club) li', 'navy', [0, 0, 1]], ['.full', 'firebrick', [0, 1, 0], 'win']], 1, '1 class beats 0: Friday is red', 'd-good')}</g>`
    }],
    bigPicture: [
      'A browser often finds several declarations for one property of one element. It does not mix them. It takes exactly **one**, and it chooses by a fixed list of questions, called the cascade. One of those questions is how **specific** the selector of each rule is.',
      'Specificity says nothing about quality or length. It is a count. The guide `specificity` covers the detective work when a rule seems to have no effect. This guide is about the counting itself, and the guide `css-basics` shows how the whole cascade fits around it.',
      { figure: 'columns' },
      'The story for this guide is the page of the **Quayside Juggling Club**. It has a list with three evening sessions: balls on Monday, rings on Wednesday and clubs on Friday. The Friday list item has `class="full"`. An old rule, `#club li { color: navy; }`, colours all list items. Dara, who looks after the page, adds `.full { color: firebrick; }` at the bottom, and Friday stays navy.'
    ],
    stepsIntro: ['We count first, then compare, then meet the special cases, and finally use the result to repair the page of the club.'],
    steps: [
      {
        title: 'count the three numbers',
        body: [
          'Read the selector part by part and put each part into one of three columns. The browser never needs the words "weak" or "strong". It needs these three numbers.',
          'The **ids** column counts id selectors, such as `#club` or `#nav`. The **classes** column counts class selectors (`.full`), attribute selectors (`[data-day]`) and pseudo-classes (`:hover`, `:first-child`). The **types** column counts element names (`li`, `a`) and pseudo-elements (`::before`, `::marker`).',
          'Take `#nav .item a:hover`. There is one id, `#nav`. There is a class, `.item`, and a pseudo-class, `:hover`, which makes two. There is one element name, `a`. The score is **1,2,1**. It is often written `(1,2,1)` or `1-2-1`.',
          'You count the whole selector, not only its last part. In `#club li` the id belongs to the box around the list, not to the list item. It still counts for the list item that the rule styles.',
          'A comma list such as `h1, .title` is really two selectors that share a block. Each part has its own score. When the list matches an element, the specificity of the **strongest matching** part is used.',
          { table: { title: 'Count these yourself before you read the middle column', head: ['Selector', 'ids, classes, types', 'What is counted'], rows: [['`li`', '`0,0,1`', 'one element name'], ['`li.full`', '`0,1,1`', 'one class, one name'], ['`ul > li:first-child`', '`0,1,2`', 'one pseudo-class, two names'], ['`[data-day="fri"]`', '`0,1,0`', 'an attribute selector is like a class'], ['`#club .sessions li`', '`1,1,1`', 'one of each'], ['`li::marker`', '`0,0,2`', 'a name and a pseudo-element']] } }
        ]
      },
      {
        title: 'compare from the left, and never carry over',
        body: [
          'To compare two scores, look at the ids. The higher number wins and you stop. If the ids are equal, look at the classes. If those are equal too, look at the types. If all three are equal, specificity gives no answer and the later rule wins.',
          { figure: 'compare' },
          'The three numbers are **not** the digits of one number. It is tempting to read `1,0,1` as a hundred and one and `0,11,0` as a hundred and ten, and then to decide that eleven classes win. The browser does not do that. A column never fills up and spills into the next.',
          'This was tried in Chrome on the Friday line. A selector made of `.full` repeated 11 times lost against `#club li`. So did one repeated 1,000 times. The specification allows a browser to put a limit on a column, but says that the value must then stop at the limit and must not spill over.',
          { stepper: 'count' }
        ]
      },
      {
        title: 'know what counts nothing, and what counts twice',
        body: [
          'The universal selector `*` adds nothing. So `*` alone scores `0,0,0`, and `.card *` scores `0,1,0`. The combinators, which are the space, `>`, `+` and `~`, add nothing either. They narrow down which elements match, but not the score.',
          'This has a surprising result. `main > ul > li` and `li li li` have the same score, `0,0,3`, although the first looks more exact. Being more exact about **where** is not the same as being more specific in the scoring sense.',
          'Writing the same part twice does count. `.full.full` scores `0,2,0` and still matches the same elements. People use this as a small push, but it is a sign that something else needs to be tidied up.',
          'The attribute selector gives a handy trick. `#fri` scores `1,0,0`, while `[id="fri"]` picks the same element and scores only `0,1,0`. When you must match by id but cannot afford the weight, this form helps.',
          'Elements also inherit values from their parents, and that has no score at all. Any rule that matches an element itself, even `*`, beats a value that it would only inherit. So a parent with a very specific selector cannot force its colour on a child that has its own rule.'
        ]
      },
      {
        title: 'handle the pseudo-classes that hold selectors',
        body: [
          'Some pseudo-classes take other selectors in brackets. Their score is worked out from what is inside.',
          '`:is()`, `:not()` and `:has()` are replaced by the score of their **strongest** argument. They add nothing for their own name. So `li:not(.full)` scores `0,1,1`: the class inside, plus `li`. And `li:has(img)` scores `0,0,2`.',
          'The strongest argument counts even when it is not the one that matched. `:is(#nope, li)` scores `1,0,0` on a list item, although no element has the id `nope`. Long lists inside `:is()` can therefore make a rule much heavier than it looks.',
          '`:where()` is the exception on the other side. It scores **zero**, whatever it contains. `:where(#club) li` scores only `0,0,1`. `:nth-child()` with the word `of` is a mix: it counts one for the pseudo-class itself, plus the strongest selector after `of`. So `li:nth-child(1 of .full)` scores `0,2,1`.',
          { figure: 'special' },
          'These rules are in the Selectors specification. A short way to remember them: `:where` for weight zero, `:is`, `:not` and `:has` for the weight of the best argument, and everything else like one class.'
        ]
      },
      {
        title: 'count nesting and shadow trees',
        body: [
          'In **nested** CSS you can write a rule inside another. The `&` stands for the outer selector. For specificity `&` behaves like `:is(outer)`: it takes the strongest selector of the outer list, even if the element matched a weaker one.',
          'For example, `#club, ul { & li { ... } }` scores `1,0,1` on every list item inside a `ul`, also in a `ul` that is nowhere near `#club`. A nested rule without `&`, such as `.sessions { li { ... } }`, has an implied `&` and space in front, so it scores `0,1,1`.',
          'Components with a **shadow tree** have three more selectors. `:host` counts as one pseudo-class, `0,1,0`. `:host(.big)` counts one for `:host` plus what is inside, so `0,2,0`. That differs from `:is()`, which counts only the inside.',
          '`::slotted(.note)` counts as a pseudo-element, `0,0,1`, plus its argument, so `0,1,1` here. `::part(box)` is an ordinary pseudo-element: `x-club::part(box)` scores `0,0,2`, one for the element name and one for the part.',
          { callout: { kind: 'warn', paras: ['These scores only settle fights between rules in the **same** tree. Between a rule inside a component and a rule of the page, the context question comes first: for normal declarations the page wins, whatever the two scores are.'] } }
        ]
      },
      {
        title: 'ask the other questions first',
        body: [
          'Specificity is one question in a longer line. The browser asks them in order and stops at the first that gives a winner.',
          { figure: 'questions' },
          '**Origin and importance** comes first. Origin means who wrote the rule: the browser, the user or the page author. `!important` moves a declaration into a stronger group. An important declaration beats a normal one, however weak its selector is. A running transition or animation has its own place in this list too.',
          'A `style` attribute beats any selector of the same importance. That is why it is not counted in the three numbers. It is often drawn as a fourth column in front, but it is better to think of it as an earlier question.',
          '**Cascade layers** come next. With `@layer base, components;` you fix an order. For normal declarations, a later layer beats an earlier one, and rules outside any layer beat all layers. Specificity is **not** compared across layers. For `!important` declarations the order is turned round: the earliest layer wins, and important rules outside layers come last.',
          'Then specificity. After it, **scope proximity**, for rules written with `@scope`. If two such rules have equal scores, the one whose scope root is nearer to the element wins. The root in `@scope (#club)` adds nothing to the score of the rules inside. A rule without a scope counts as infinitely far away.',
          'At the very end, **order**: the declaration that appears later wins. The order of names in `class="session full"` means nothing.'
        ]
      },
      {
        title: 'keep the numbers low',
        body: [
          'Now repair the page of the club. You have four options, and only one of them leaves the style sheet easier to work with.',
          { ordered: ['Add `!important` to `.full`. It works today, and the next person who wants another colour needs a second `!important`.', 'Write `#club .full`, which scores `1,1,0`. It works too, and it pushes the level up by one more id.', 'Put the old sheet in a cascade layer. Then any rule outside it wins, at any score. This helps with code you cannot edit.', 'Remove the weight of the old rule with `:where(#club) li`. It matches the same items and scores only `0,0,1`.'] },
          'Dara takes the last one. The plain class `.full`, `0,1,0`, now beats the general rule, and Friday is red.',
          { figure: 'fix' },
          'The wider habit is this. Style with **one class** where you can. Keep ids for links and scripts, not for CSS. Do not chain names to be safe, as in `#club .sessions li.session.full`. Put defaults that should be easy to override in `:where()` or in an early layer.',
          'A colour alone is not enough to show that a session is full. The text of the line says "(full)" as well, so a person who cannot tell the colours apart still knows.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A short recipe for the whiteboard' },
      { ordered: ['Are both declarations of the same importance, context and layer? If not, that decides.', 'Is one of them in a `style` attribute? It wins over selectors.', 'Count ids, classes and types for both selectors.', 'Compare from the left. Stop at the first difference.', 'All equal: check `@scope`, then take the later one.'] }
    ],
    staffIntro: 'A staff-level answer adds four things: how a team keeps scores low, how third-party CSS is contained, how library defaults are written, and how problems are found.',
    staffPoints: [
      { title: 'Make the limit a rule of the project', body: [
        'Advice in a wiki fades. A linter does not. Stylelint has a rule named `selector-max-specificity` that rejects selectors above a limit you choose, for example `0,3,0`, and a rule named `selector-max-id` that can forbid ids altogether.',
        'Choose a limit that fits the code you have, and tighten it slowly. A strict limit on an old code base gives hundreds of warnings, and people learn to ignore them.'
      ] },
      { title: 'Contain code that you do not own', body: [
        'A date picker or a chat widget from outside often ships selectors with ids or long chains. You should not copy and edit them. Import that sheet into a low layer, for example with `@import url("widget.css") layer(vendor);`, and declare the order of your layers first.',
        'After that, your normal rules beat the widget at any score. Watch for `!important` inside the widget: it stays strong, and in the reversed order an early layer is even stronger.',
        { callout: { kind: 'version', paras: ['Cascade layers have been in the main browsers since March 2022, `@scope` only since March 2026. Check the support that you need before you rely on proximity.'] } }
      ] },
      { title: 'Write defaults that lose on purpose', body: [
        'A design system or a shared base sheet should be easy to override. Wrap the selectors in `:where()`: `:where(.button) { ... }` scores zero, so any class of the user of the library wins.',
        'Layers are the other tool, and they are stronger. A layer beats or loses as a whole, which is easier to explain to a team than a scheme of scores. Many teams use both: layers for the big order, and low scores inside each layer.'
      ] },
      { title: 'Find the problem in the tools, not by guessing', body: [
        'In Chrome DevTools, the Styles panel of an element shows the matching rules with overridden declarations struck through. Hovering over a selector there shows a tooltip with its specificity. That answers "why is it still navy?" in a few seconds.',
        'When the same conflict appears again and again, record the pattern, such as "the old layout sheet uses ids", and fix it at the source once. A pile of one-off overrides is the sign of a missing structure.'
      ] }
    ],
    walks: [
      { label: 'sessions.html: the page of the juggling club', lang: 'html',
        code: `<!-- sessions.html: Quayside Juggling Club -->
<link rel="stylesheet" href="club.css">
<main id="club" class="page">
  <h1>Quayside Juggling Club</h1>
  <ul class="sessions">
    <li class="session">Monday: balls</li>
    <li class="session">Wednesday: rings</li>
    <li class="session full">Friday: clubs (full)</li>
  </ul>
</main>

/* club.css, before */
#club li { color: navy; }       /* (1,0,1) */
.full    { color: firebrick; }  /* (0,1,0) */`,
        notes: [
          'The `main` element has the id `club`. The old rule uses it only to say "list items inside the club page".',
          'Both rules match the Friday item. The first has one id, so it wins, although the second is written later.',
          'The word "(full)" in the text does not depend on any colour.'
        ] },
      { label: 'club.css: the fix', lang: 'css',
        code: `/* club.css, after: the same elements, much lower weight */
:where(#club) li {          /* (0,0,1) */
  color: navy;
}

.full {                     /* (0,1,0) wins on the Friday item */
  color: firebrick;
}

li.session:not(.full) {     /* (0,2,1) */
  cursor: pointer;
}`,
        notes: [
          '`:where(#club)` still limits the rule to the club page. It only stops the id from counting.',
          'The other two items keep their navy text, because `0,0,1` is still enough against the default styles of the browser.',
          'The last rule scores `0,2,1`: `.session`, the `.full` inside `:not()`, and `li`. Note that `:not()` adds weight.'
        ] },
      { label: 'which-wins.js: ask the browser itself', lang: 'js',
        code: `// which-wins.js: paste into the console on sessions.html
const li = document.querySelector('.full');
const sheet = document.head.appendChild(document.createElement('style'));
const winner = (a, b) => {
  sheet.textContent = \`\${a} { outline-color: red } \${b} { outline-color: blue }\`;
  return getComputedStyle(li).outlineColor === 'rgb(255, 0, 0)' ? a : b;
};
console.log(winner('.full.full.full.full.full.full.full.full.full.full.full', '#club li'));
console.log(winner('.sessions li.full', '.full'));
console.log(winner(':where(#club) li', '.full'));
sheet.remove();

// output:
// #club li
// .sessions li.full
// .full`,
        notes: [
          'It adds two rules, reads which value the browser chose, and prints the winner. `outline-color` is used because the old sheet does not set it.',
          'The first line shows that eleven classes lose against one id. The second shows that `0,2,1` beats `0,1,0`, even though it is written first.',
          'If two scores are equal, the second rule wins, because it is later. So a result of `b` can mean "stronger" or "equal".'
        ] },
      { label: 'base.css: the old sheet inside a layer', lang: 'css',
        code: `/* base.css: another way, when you cannot edit the old rules */
@layer old, site;

@layer old {
  #club li { color: navy; }      /* (1,0,1), but in the early layer */
}

@layer site {
  .full { color: firebrick; }    /* (0,1,0) wins: later layer */
}`,
        notes: [
          'The first line fixes the order: `site` is later, so its normal declarations beat everything in `old`.',
          'The scores are not compared here, because the two rules are in different layers. In Chrome the Friday item turns firebrick.',
          'With `!important` on both, the result turns round and the rule in `old` wins.'
        ] }
    ],
    demos: [
      {
        title: 'The specificity calculator',
        intro: 'Type two selectors, or pick a pair. The calculator counts both, and the browser applies them to a real Friday line. The first rule is navy and is written first. The second is firebrick and is written later.',
        markup: `<div class="demo-controls"><label>Pick a pair <select class="sc-pick"></select></label></div>
          <div class="demo-controls"><label>First selector (navy) <input type="text" class="sc-a" spellcheck="false" autocomplete="off"></label><label>Second selector (firebrick) <input type="text" class="sc-b" spellcheck="false" autocomplete="off"></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Rule</th><th scope="col">ids</th><th scope="col">classes</th><th scope="col">types</th><th scope="col">Matches Friday?</th></tr></thead><tbody class="sc-rows"></tbody></table><div class="sc-host"></div></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-a,.sc-b{width:18em;max-width:100%;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
          const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
          const max = list => list.reduce((m, s) => (cmp(s, m) > 0 ? s : m), [0, 0, 0]);
          const split = text => { const out = []; let depth = 0, quote = '', cur = ''; for (const c of text) { if (quote) { if (c === quote) quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--; if (c === ',' && !depth && !quote) { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out; };
          function one(s) {
            let i = 0, total = [0, 0, 0];
            const name = () => { const m = /^(?:[A-Za-z_]|-[A-Za-z_-])[\w-]*/.exec(s.slice(i)); if (!m) throw new Error('a name is missing'); i += m[0].length; return m[0].toLowerCase(); };
            const inside = open => { const close = open === '(' ? ')' : ']'; let depth = 0, quote = '', start = i + 1; for (; i < s.length; i++) { const c = s[i]; if (quote) { if (c === quote) quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === open) depth++; else if (c === close && !--depth) return s.slice(start, i++); } throw new Error('a bracket is not closed'); };
            const best = text => max(split(text).map(x => one(x.trim())));
            while (i < s.length) {
              const c = s[i];
              if (/[\s>+~*]/.test(c)) { i++; continue; }
              if (c === '#') { i++; name(); total[0]++; }
              else if (c === '.') { i++; name(); total[1]++; }
              else if (c === '[') { inside('['); total[1]++; }
              else if (c === ':') {
                const element = s[i + 1] === ':'; i += element ? 2 : 1;
                const n = name(), arg = s[i] === '(' ? inside('(') : null;
                if (element) { total[2]++; if (n === 'slotted' && arg !== null) total = add(total, best(arg)); }
                else if (/^(before|after|first-line|first-letter)$/.test(n)) total[2]++;
                else if (n === 'where') continue;
                else if (n === 'is' || n === 'not' || n === 'has') { if (arg === null) throw new Error(':' + n + ' needs brackets'); total = add(total, best(arg)); }
                else {
                  total[1]++;
                  const of = arg !== null && /^nth-(last-)?child$/.test(n) ? /\sof\s+([\s\S]+)$/.exec(arg) : null;
                  if (of) total = add(total, best(of[1])); else if (arg !== null && /^host(-context)?$/.test(n)) total = add(total, best(arg));
                }
              }
              else if (/[A-Za-z_-]/.test(c)) { name(); total[2]++; }
              else throw new Error('the sign ' + c + ' is not handled here');
            }
            return total;
          }
          function score(text) { const s = text.trim(); if (!s) throw new Error('the box is empty'); if (split(s).length > 1) throw new Error('a comma list has one score for each part, so enter one part'); return one(s); }
          const pairs = [['#club li', '.full'], ['#club li', '.sessions li.full'], ['#club li', '.full.full.full.full.full.full.full.full.full.full.full'], [':where(#club) li', '.full'], ['.sessions li', 'li.full'], ['li:is(.full, #nope)', '#club li'], ['ul > li:nth-child(3)', 'li:nth-child(1 of .full)'], ['main li', 'ul li']];
          G.put($('.sc-pick'), pairs.map((p, i) => G.el('option', { value: String(i) }, p[0].length > 30 ? p[0].slice(0, 30) + '...' : p[0], ' against ', p[1].length > 30 ? '.full eleven times' : p[1])));
          const shadow = $('.sc-host').attachShadow({ mode: 'open' }), style = G.el('style', {});
          const friday = G.el('li', { class: 'session full', 'data-day': 'fri', id: 'fri' }, 'Friday: clubs (full)');
          G.put(shadow, style, G.el('main', { id: 'club', class: 'page' }, G.el('ul', { class: 'sessions' }, G.el('li', { class: 'session' }, 'Monday: balls'), G.el('li', { class: 'session' }, 'Wednesday: rings'), friday)));
          const base = 'main{display:block;background:#fff;color:#1f2937;padding:2px 14px;border-radius:8px;font:16px system-ui,sans-serif}\n';
          function draw() {
            style.textContent = base;
            const got = ['.sc-a', '.sc-b'].map(k => {
              const sel = $(k).value.trim(); let s = null, m = false, error = '';
              try { m = friday.matches(sel); } catch (e) { error = 'the browser does not accept this selector'; }
              if (!error) try { s = score(sel); } catch (e) { error = e.message; }
              return { sel, s, m, error };
            });
            G.put($('.sc-rows'), got.map((r, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, i ? 'second' : 'first'), ...[0, 1, 2].map(j => G.el('td', {}, r.s ? String(r.s[j]) : '?')), G.el('td', {}, r.error ? '?' : r.m ? 'yes' : 'no'))));
            const bad = got.findIndex(r => r.error);
            if (bad >= 0) { G.put($('.sc-read'), 'Cannot count the ' + (bad ? 'second' : 'first') + ' selector: ' + got[bad].error + '.'); return; }
            const [a, b] = got;
            style.textContent = base + a.sel + ' { color: navy }\n' + b.sel + ' { color: firebrick }';
            const shown = getComputedStyle(friday).color;
            const real = shown === 'rgb(178, 34, 34)' ? 'second' : shown === 'rgb(0, 0, 128)' ? 'first' : 'neither';
            if (!a.m || !b.m) { G.put($('.sc-read'), 'Not both rules match the Friday line, so there is no contest. The browser shows: ' + real + ' rule.'); return; }
            const d = cmp(a.s, b.s), mine = d > 0 ? 'first' : 'second';
            const why = d === 0 ? 'the scores are equal, so the later rule wins' : ['the ids differ', 'the ids are equal and the classes differ', 'ids and classes are equal and the types differ'][[0, 1, 2].find(j => a.s[j] !== b.s[j])];
            G.put($('.sc-read'), 'The ' + mine + ' rule wins: ' + why + '. The browser ' + (real === mine ? 'agrees.' : 'shows the ' + real + ' rule, so the calculator is wrong here.'));
          }
          $('.sc-pick').addEventListener('change', e => { const p = pairs[Number(e.target.value)]; $('.sc-a').value = p[0]; $('.sc-b').value = p[1]; draw(); });
          $('.sc-a').value = pairs[0][0]; $('.sc-b').value = pairs[0][1];
          $('.sc-a').addEventListener('input', draw); $('.sc-b').addEventListener('input', draw);
          draw();
        },
        read: 'The calculator handles ids, classes, attributes, types, pseudo-classes and pseudo-elements, `:is()`, `:not()`, `:has()`, `:where()` and `:nth-child(… of …)`. It was compared with headless Chrome on 4,000 random pairs made from ids, classes, attributes, types and those pseudo-classes, with no difference. It does not handle `&`, comma lists at the top, namespaces or escaped signs, and it says so or shows question marks. It does not look at layers or `!important`: the next demo does.'
      },
      {
        title: 'Which question decides?',
        intro: 'The same two rules as before, `#club li` in navy and `.full` in firebrick. Change their importance and layers, or add a green `style` attribute to the Friday line. The layers are declared as `@layer base, theme;`.',
        markup: `<div class="demo-controls"><label>Layer of #club li <select class="qd-la"><option value="">no layer</option><option>base</option><option>theme</option></select></label><label>Layer of .full <select class="qd-lb"><option value="">no layer</option><option>base</option><option>theme</option></select></label></div>
          <div class="demo-controls qd-checks"><label><input type="checkbox" class="qd-ia"> !important on #club li</label><label><input type="checkbox" class="qd-ib"> !important on .full</label><label><input type="checkbox" class="qd-st"> green style attribute on the line</label></div>
          <div class="demo-stage"><div class="qd-host"></div></div><p class="demo-readout qd-read" aria-live="polite"></p>`,
        css: '.qd-checks label{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const shadow = $('.qd-host').attachShadow({ mode: 'open' }), style = G.el('style', {}), friday = G.el('li', { class: 'full' }, 'Friday: clubs (full)');
          G.put(shadow, style, G.el('main', { id: 'club' }, G.el('ul', {}, friday)));
          function draw() {
            const rules = [{ sel: '#club li', col: 'navy', layer: $('.qd-la').value, imp: $('.qd-ia').checked }, { sel: '.full', col: 'firebrick', layer: $('.qd-lb').value, imp: $('.qd-ib').checked }];
            const css = r => { const t = r.sel + ' { color: ' + r.col + (r.imp ? ' !important' : '') + ' }'; return r.layer ? '@layer ' + r.layer + ' { ' + t + ' }' : t; };
            style.textContent = '@layer base, theme;\nmain{display:block;background:#fff;padding:2px 14px;border-radius:8px;font:16px system-ui,sans-serif}\n' + rules.map(css).join('\n');
            const inline = $('.qd-st').checked;
            if (inline) friday.setAttribute('style', 'color: green'); else friday.removeAttribute('style');
            const [a, b] = rules; let win, why;
            if (a.imp !== b.imp) { win = a.imp ? a : b; why = 'it is the only !important declaration'; }
            else if (!a.imp && inline) { win = null; why = 'a style attribute comes before layers and specificity'; }
            else {
              const rank = r => { const n = r.layer === 'base' ? 1 : r.layer === 'theme' ? 2 : 3; return r.imp ? -n : n; };
              if (rank(a) !== rank(b)) { win = rank(a) > rank(b) ? a : b; why = a.imp ? 'both are !important, so the order of layers is turned round' : 'its layer comes later, and no layer comes last of all'; }
              else { win = a; why = 'importance and layer are equal, so specificity decides: 1,0,1 against 0,1,0'; }
            }
            const real = getComputedStyle(friday).color, expected = { navy: 'rgb(0, 0, 128)', firebrick: 'rgb(178, 34, 34)', green: 'rgb(0, 128, 0)' }[win ? win.col : 'green'];
            G.put($('.qd-read'), 'Winner: ' + (win ? win.sel : 'the style attribute') + ', because ' + why + '.' + (real === expected ? '' : ' The browser disagrees: ' + real + '.'));
          }
          root.querySelectorAll('select, input').forEach(el => el.addEventListener('change', draw));
          draw();
        },
        read: 'At the start specificity decides and navy wins. Put `#club li` in `base` and `.full` in `theme`: now `.full` wins and the scores are not looked at. Then tick `!important` on both, and the earlier layer, `base`, wins. The green `style` attribute beats both normal rules, and loses as soon as one of them is `!important`.'
      }
    ],
    mistakes: [
      { wrong: 'Ten classes are worth more than one id.', right: 'The columns are compared one by one. One id beats any number of classes.' },
      { wrong: 'A longer selector is a stronger one.', right: 'Only the counted parts matter. `main > ul > li` scores `0,0,3`, less than a single class.' },
      { wrong: 'My rule is last, so it wins.', right: 'Order is the last question. It only counts when everything before it is equal.' },
      { wrong: '`:where(#club)` is a strong selector, because it has an id in it.', right: 'It scores zero. The id still limits what matches, but adds no weight.' },
      { wrong: '`:not()` and `:has()` are free, because they only filter.', right: 'They count the strongest selector in their brackets.' },
      { wrong: 'A `style` attribute is just a very high specificity, so I can beat it with enough ids.', right: 'It is decided before specificity. Only `!important` can beat it from a style sheet.' },
      { wrong: 'With layers, the higher specificity still wins.', right: 'Between layers, the layer order decides. Specificity is compared only inside the same layer.' }
    ],
    say: [
      'I count three numbers for a selector: ids, then classes with attributes and pseudo-classes, then element names with pseudo-elements. The universal selector and combinators add nothing.',
      'Two scores are compared from the left and nothing carries over, so one id beats any number of classes. For `#nav .item a:hover` the score is 1,2,1.',
      'For the special cases, `:is()`, `:not()` and `:has()` take the score of their strongest argument, `:where()` is zero, and `&` in nested CSS behaves like `:is()`.',
      'And specificity is not the first question. Importance and origin, the style attribute and cascade layers come before it, and layers are reversed for `!important`. In practice I keep selectors at one class and lower old strong ones instead of piling weight on top.'
    ],
    follow: [
      ['Why does `#club li` beat `.full` if `.full` is written later?', 'Because the browser compares specificity before order. `#club li` has one id and `.full` has none, so the ids column decides. Order is only used when all three numbers are equal and the earlier questions gave no winner.'],
      ['Is specificity about the element or about the rule?', 'About the selector that matched. The declaration gets the score of its rule. With a comma list, the strongest part that matches the element counts, so one rule can have different scores on different elements.'],
      ['How would you override a third-party style that uses ids?', 'I would put the third-party sheet into an early cascade layer. My rules then win without any ids of my own. If I cannot use layers, I would match the id through `[id="..."]` plus a class, rather than add `!important`.'],
      ['Does the order of pseudo-classes or classes in a selector matter?', 'Not for the score. `a.big:hover` and `a:hover.big` have the same three numbers and match the same elements. The order of rules in the file matters only for ties.'],
      ['Why is `&` in nesting scored like `:is()` and not like the part that matched?', 'The specification says it is for performance. If the browser had to remember which part of the outer list matched each element, one selector could have several scores. So it always takes the strongest.']
    ],
    quiz: [
      ['What is the score of `ul.sessions li.full::marker`?', '`0,2,3`: the classes `.sessions` and `.full`, and `ul`, `li` and `::marker` as types.'],
      ['Which wins on the Friday item: `#club li` or `.full.full.full`?', '`#club li`. Its score is `1,0,1` against `0,3,0`, and the ids column is compared first.'],
      ['What is the score of `li:not(#nope)`, and does it match the Friday item?', '`1,0,1`. It matches, because no element has that id, and `:not()` counts what is inside its brackets.'],
      ['Two rules have `0,1,0`, one in `@scope (.sessions)` and one in `@scope (#club)`. Which wins on a list item?', 'The one scoped to `.sessions`, because its root is nearer to the item. The ids in the scope root are not counted.'],
      ['`@layer a, b;` Layer `a` has `#x { color: red }` and layer `b` has `p { color: blue }`. What colour is `<p id="x">`?', 'Blue. The layer `b` is later, and specificity is not asked between layers.'],
      ['Now both declarations are `!important`. What colour is it?', 'Red. For important declarations the earlier layer wins.'],
      ['How can you select the element with `id="fri"` with a score of `0,1,0`?', 'With `[id="fri"]`. It is an attribute selector and counts like a class.']
    ],
    takeaways: [
      'Specificity is three numbers: ids, classes with attributes and pseudo-classes, then types with pseudo-elements.',
      'Compare from the left, and nothing carries over between columns.',
      '`*` and combinators count nothing, and a repeated class counts again.',
      '`:is()`, `:not()` and `:has()` count their strongest argument, and `:where()` counts zero.',
      '`&` in nested CSS counts like `:is()` of the outer selector list.',
      'Importance, context, the style attribute and layers come before specificity.',
      'Layer order is reversed for `!important` declarations.',
      'Lower the strong selector, for example with `:where()`, instead of adding weight to the other one.'
    ],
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
      good: [
        'Count ids, classes and types, compare from the left without carrying over, and remember `:where()` is zero while `:is()`, `:not()` and `:has()` count their strongest argument.',
        'Importance, the style attribute and layers are asked first. Keep selectors at one class and lower old strong ones.'
      ],
      code: { lang: 'css', tags: ['css', 'specificity', 'cascade'], src: ':where(#club) li { color: navy; }      /* (0,0,1) */\n.full            { color: firebrick; } /* (0,1,0) */' }
    }
  });
})();
