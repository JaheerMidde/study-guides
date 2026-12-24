(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const Q = ['file loaded?', 'selector matches?', 'kept by browser?', 'who wins?', 'does it work here?', 'condition true?', 'script or animation?'];
  // One stepper frame: the seven questions on the left, the finding on the right. at = question index.
  const fr = (at, lines, k = 'd-text') => `${Q.map((q, i) => B(14, 8 + i * 34, 206, 28, i === at ? 'f-yellow' : i < at ? 'f-green' : 'f-grey', [(i + 1) + '. ' + q, 'd-small'])).join('')}
    ${lines.map((s, i) => T(250, 60 + i * 28, s, i === 0 ? k + ' d-bold' : 'd-text d-mono')).join('')}`;

  registerGuide('specificity', {
    schema: 2,
    id: 'specificity', track: 'css', order: 3, level: 'Easy',
    title: 'Why is my CSS rule not applying?',
    concepts: ['css', 'cascade', 'specificity', 'debugging', 'devtools'],
    verified: '2026-12-24',
    goal: 'Dana looks after the timetable page of a dance school. She adds a rule that should make the cancelled Tango class red and crossed out. The crossing out appears, the red does not. This guide is detective work: a fixed order of seven questions that finds the reason for a rule with no effect, from a file that never arrived to a rule inside a shadow root. By the end you will have a method, not a guess.',
    question: ['Why is my CSS rule not applying?'],
    ask: [
      'Which **questions** do you ask, and in which order?',
      'How does the browser decide which of two declarations **wins**?',
      'Which mistakes make the browser **drop** a rule without any message?',
      'How can a rule be correct, and matching, and still have **no effect**?'
    ],
    plain: 'You write a CSS rule and nothing happens. There are only a handful of reasons: the file did not arrive, the rule does not point at the element, the browser could not read it, another rule won, the property does nothing on this kind of element, a condition is false, or a script or animation decides instead. How do you find out which one, quickly?',
    expects: [
      'That you work **in order**, and do not add `!important` to see what happens.',
      'That you use the **Styles** and **Computed** tabs and know what crossed out and pale text mean.',
      'That you explain the **cascade**: origin and importance, layers, specificity, order.',
      'That you know **invalid** CSS is skipped silently.',
      'That you think of **inheritance**, properties that need flex or position, media queries and custom properties.'
    ],
    words: [
      ['Declaration', 'One property with its value, such as `color: red`.'],
      ['Rule', 'A selector and its declarations in curly brackets.'],
      ['Selector', 'The part that says which elements the rule is for.'],
      ['Cascade', 'The steps by which the browser picks one value when several declarations compete.'],
      ['Specificity', 'Three counts (ids, classes, elements) that compare two selectors.'],
      ['Inheritance', 'A child takes the value of its parent for some properties, such as `color`.'],
      ['Origin', 'Where a rule comes from: the browser, the user, or the page author.'],
      ['Cascade layer', 'A named group of rules whose order you set with `@layer`.'],
      ['Computed value', 'The value the browser actually uses after all the rules.'],
      ['Media query', 'A condition on the window or device, such as a maximum width.'],
      ['Container query', 'A condition on the size of an ancestor that is marked as a container.'],
      ['Custom property', 'A variable such as `--brand: navy`, used with `var(--brand)`.'],
      ['Shadow root', 'A closed-off part of a page, built by a component, with its own styles.'],
      ['Inactive declaration', 'A declaration that is valid and wins, but does nothing on this element.']
    ],
    prereqs: [
      ['css-basics', 'selectors, units and the first look at the cascade'],
      ['box-model', 'width, margin and inline elements'],
      ['css-layout', 'position, flex and grid']
    ],
    analogy: {
      title: 'the missing class on the noticeboard',
      paras: [
        'A dancer comes to the school on Tuesday evening. The class was cancelled, and nobody told her. Dana does not guess why. She checks in order: was the notice printed at all? Is it on the right noticeboard? Is it readable? Did a newer notice cover it? Was it written for a different week?',
        'CSS debugging is the same work. Each question rules out a whole group of causes, and the order matters, because an answer of "no" early on makes the later questions pointless. Changing things at random is like pinning up more notices: soon nobody knows which one counts.'
      ]
    },
    figures: [
      {
        id: 'order', viewBox: '0 0 720 362', title: 'Seven questions, always in this order',
        desc: 'A column of seven questions, each with the tool that answers it: is the file loaded, does the selector match, did the browser keep the declaration, who wins the cascade, does the property work on this element, is a condition true, and is a script or animation deciding.',
        caption: 'Go down the list and stop at the first **no** or the first surprise.',
        svg: `${[['1. Is the file loaded?', 'Network tab', 'f-blue'], ['2. Does the selector match?', 'Styles tab, querySelectorAll', 'f-blue'], ['3. Did the browser keep it?', 'crossed out with a warning', 'f-blue'], ['4. Who wins?', 'crossed out, overridden', 'f-yellow'], ['5. Does it work here?', 'pale text with an icon', 'f-yellow'], ['6. Is a condition true?', 'window width, @container, var()', 'f-orange'], ['7. Script or animation?', 'style attribute, Animations', 'f-orange']].map(([q, t, c], i) => `${B(14, 8 + i * 50, 320, 34, c, [q, 'd-bold'])}${i < 6 ? A(`M174 ${42 + i * 50} V${56 + i * 50}`) : ''}${T(362, 30 + i * 50, t, 'd-dim')}`).join('')}`
      },
      {
        id: 'fight', viewBox: '0 0 720 210', title: 'Why the red colour lost',
        desc: 'Two rules meet on the Tango cell. The rule .timetable td has no ids, one class and one element: 0,1,1. The rule .cancelled has one class: 0,1,0. The first wins the colour. The fix .timetable .cancelled has two classes: 0,2,0, and wins.',
        caption: 'The columns are compared from the left. One extra element is enough to beat `.cancelled`.',
        svg: `${T(150, 26, 'selector', 'd-title d-mid')}${T(430, 26, 'ids, classes, elements', 'd-title d-mid')}
          ${[['.timetable td', '0, 1, 1', 'wins', 'f-green'], ['.cancelled', '0, 1, 0', 'loses the colour', 'f-red'], ['.timetable .cancelled', '0, 2, 0', 'the fix wins', 'f-green']].map(([s, n, w, c], i) => `${B(14, 44 + i * 54, 272, 42, c, [s, M])}${B(330, 44 + i * 54, 200, 42, 'f-grey', [n, 'd-mono d-bold'])}${T(556, 70 + i * 54, w, i === 1 ? 'd-bad' : 'd-good')}`).join('')}`
      },
      {
        id: 'semicolon', viewBox: '0 0 720 176', title: 'One missing semicolon takes two declarations',
        desc: 'The text color red with no semicolon, followed by font-weight bold, is read as one declaration: color red font-weight bold. That value is not a colour, so it is dropped. Only margin remains.',
        caption: 'The browser reads up to the next `;` or `}`. Everything before it is one declaration, and a bad one is thrown away.',
        svg: `${T(14, 24, 'you write', 'd-title')}${B(14, 36, 420, 40, 'f-blue', ['color: red  font-weight: bold;', M])}${B(454, 36, 250, 40, 'f-green', ['margin: 0;', M])}
          ${A('M224 76 V106', '-bad')}${A('M579 76 V106', '-good')}${B(14, 112, 420, 42, 'f-red', ['colour with a strange value: dropped', 'd-bold'])}${B(454, 112, 250, 42, 'f-green', ['kept', 'd-bold'])}`
      },
      {
        id: 'inherit', viewBox: '0 0 720 200', title: 'Inherited values lose to any direct rule',
        desc: 'A note with colour green holds a link. The link has no colour from the author, but the browser stylesheet sets a link colour directly on it. A direct value beats an inherited one, so the link is blue, not green.',
        caption: 'The parent\'s value is only a **fallback**. A rule that names the child itself, even the browser\'s own, comes first.',
        svg: `<rect class="f-none d-dash" x="14" y="14" width="300" height="160" rx="8"/>${T(164, 40, '.note { color: green }', M + ' d-mid')}
          ${B(64, 74, 200, 52, 'f-blue', ['&lt;a href&gt;', M], ['room list', S])}
          ${A('M272 100 H346', '-bad')}${B(354, 40, 350, 44, 'f-grey', ['inherited green: a fallback', 'd-text'])}${B(354, 108, 350, 44, 'f-green', ['browser rule on a:link: blue wins', 'd-bold'])}`
      },
      {
        id: 'var', viewBox: '0 0 720 208', title: 'A bad variable does not fall back to the earlier rule',
        desc: 'A paragraph has a first rule color green and a second, stronger rule color var(--brnad) with a spelling mistake. The second rule wins the cascade, and at computed time the variable does not exist. The property becomes unset, so it takes the inherited colour, not green.',
        caption: 'The winner is chosen **before** the variable is looked up. When it then fails, the losing rule does not come back.',
        svg: `${B(14, 20, 320, 44, 'f-grey', ['p { color: green }', M])}${B(14, 86, 320, 44, 'f-blue', ['#t { color: var(--brnad) }', M])}
          ${A('M334 108 H392')}${B(400, 84, 304, 48, 'f-yellow', ['wins, then the variable is missing', 'd-small'])}${A('M550 132 V152', '-bad')}${B(400, 158, 304, 40, 'f-red', ['colour of the parent, not green', 'd-bold'])}${T(350, 47, 'loses the cascade first', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'case', viewBox: '0 0 720 252', title: 'The cancelled Tango class',
      desc: 'Seven frames. The questions are listed on the left and get ticked off. The file is loaded, the selector matches, the browser kept the declaration. The colour loses to .timetable td, the fix uses .timetable .cancelled, the computed colour is checked, and Dana writes down what she learned.',
      svg: `<g class="step-frame" data-caption="Step 1: is the file loaded? Yes. The crossing out is visible, so the file with the rule arrived and was read.">${fr(0, ['the line-through is there', 'timetable.css arrived'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: does the selector match? Yes. In the Styles tab the .cancelled rule is listed for the Tango cell.">${fr(1, ['yes, the rule is listed', '.cancelled matches the cell'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: did the browser keep it? Yes. No warning icon next to the colour: the value is valid.">${fr(2, ['yes, the value is valid', 'color: #b00020'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: who wins? The colour is crossed out. .timetable td has one class and one element, which beats one class alone.">${fr(3, ['found: it is overridden', '.timetable td   0,1,1', '.cancelled      0,1,0'], 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the fix. Write .timetable .cancelled. Two classes, 0,2,0, beat 0,1,1. No !important needed.">${fr(3, ['the fix', '.timetable .cancelled', '0,2,0 beats 0,1,1'], 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: check it. The computed colour of the cell is rgb(176, 0, 32), and it is still crossed out. The other cells stay dark.">${fr(3, ['checked in the Computed tab', 'color: rgb(176, 0, 32)'], 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: note the reason for the next time: a part of the rule worked, so the file and selector were fine, and the fight was in the cascade.">${fr(3, ['one part worked', 'so look in the cascade'], 'd-warn')}</g>`
    }],
    bigPicture: [
      'A browser never shows an error for CSS. It skips what it cannot read and picks one winner from the rest, and the page looks as if your rule were not there. Debugging CSS therefore means finding which of a few places said no.',
      { figure: 'order' },
      'The story of this guide is the timetable of **Quickstep Dance School**. Dana keeps it in two files, `timetable.html` and `timetable.css`. The colour of the cancelled class is the first mystery. Many others follow from the same seven questions.',
      'How specificity is counted in full, with `:is()`, `:not()` and `:where()`, belongs to `css/specificity-calculation`. Here you only need the short form, which `web/css-basics` also gives.'
    ],
    stepsIntro: ['Open DevTools on the element (right click, Inspect). Then answer the questions from top to bottom.'],
    steps: [
      {
        title: 'make sure the file arrived',
        body: [
          'If **no** rule of the file works, do not look at selectors yet. Open the **Network** tab, reload, and find the stylesheet. A **404** means the path is wrong. A relative path such as `styles.css` is measured from the folder of the page, `/styles.css` from the root of the site.',
          'A file can also arrive and still not count. If a server answers a missing file with an HTML error page or serves CSS with the type `text/html`, a page with `<!doctype html>` refuses it. In a test, the same link worked only on a page without the doctype line, which puts the browser in an old "quirks" mode.',
          'Other quick causes: the `<link>` needs `rel="stylesheet"`; a `media` attribute such as `media="print"` switches the file off on screen; an old copy may come from the cache, so reload with the cache disabled.',
          'In the Console, `document.styleSheets` lists what the page has. If your file is not there, the page does not have it.',
          'A quick test that the file is read at all is to add one rule that nobody can miss, such as `* { outline: 1px solid red }`, at the top. Outlines take no room, so nothing moves. If no outline appears, the problem is not your selector. Remove the line again afterwards.'
        ]
      },
      {
        title: 'see whether the selector points at it',
        body: [
          'In the **Styles** tab, the rule for your element is missing if the selector does not match. In the Console, `document.querySelectorAll(\'.cancelled\')` tells you how many elements it finds. Zero means the selector is wrong, or the element is not there yet.',
          { table: { title: 'Selectors that look right and match nothing', head: ['You wrote', 'What it means', 'The mistake'], rows: [['`.Cancelled`', 'a class with a capital C', 'class names are case sensitive'], ['`.row .cancelled`', 'a `.cancelled` **inside** a `.row`', 'you wanted `.row.cancelled`, one element'], ['`cancelled`', 'an element called cancelled', 'the dot is missing'], ['`#note p`', 'a `p` inside `id="note"`', 'the page uses a class'], ['`.done`', 'a class that a script adds later', 'it does not exist yet, so nothing matches']], note: 'A space and no space mean very different things.' } },
          'If a class is added by a script, check the element while the page is in that state. A selector with `:hover` or `:focus` only matches while the state is true; DevTools can force a state with the **:hov** button.',
          'One more trap is time. A script may run before the element exists, or a list may be drawn again a moment later and lose the class. So test the selector at the moment you see the wrong result, not only just after the page opens. If `querySelectorAll` finds the element then, the selector is innocent.'
        ]
      },
      {
        title: 'check that the browser kept the declaration',
        body: [
          'CSS is forgiving. When the browser meets something it does not understand, it throws that part away and goes on, without a message in the Console. The Styles tab is where you see it: a bad declaration is **crossed out with a warning icon**.',
          { figure: 'semicolon' },
          'A missing semicolon joins two declarations into one, so **two** of them disappear. A space in `8 px` or a number without a unit, such as `width: 100`, is invalid. A `//` comment does not exist in CSS; it becomes part of the next selector, and that rule vanishes.',
          'A selector list is all or nothing. In `.four:hovr, .five`, the unknown `:hovr` makes the browser drop the **whole** rule, so `.five` gets no style either. Also check for a missing `}`. Modern CSS allows rules inside rules, so the next rule is read as part of the first one and then applies only to elements inside it.',
          'To check a value without a page, run `CSS.supports(\'color\', \'reed\')` in the Console. It answers `false`.',
          'The question to ask is always "which part did the browser not understand?" Read the line above the broken one as well, because an unclosed bracket, quote or comment often starts earlier than the place where the damage shows. The Styles tab lists only what survived, so a whole missing rule is a sign of exactly this.'
        ]
      },
      {
        title: 'find out who won',
        body: [
          'If the declaration is there but **crossed out** without a warning, another declaration beat it. The browser decides in this order and stops at the first difference.',
          { table: { title: 'The cascade, short form', head: ['Step', 'Question', 'Wins'], rows: [['1. Origin and importance', 'who wrote it, and is it `!important`?', 'transitions, then `!important`, then animations, then normal rules; yours beat the browser\'s'], ['2. Style attribute', 'is it on the element itself?', 'the `style` attribute beats selectors, but not `!important`'], ['3. Layers', 'which `@layer`?', 'normal: later layers, and rules with no layer beat all layers'], ['4. Specificity', 'ids, then classes, then elements', 'the higher count in the first column that differs'], ['5. Order', 'which came later?', 'the later one']], note: 'With `!important`, the order of layers turns round: an important rule in a layer beats an important rule with no layer. Rules in `@scope` are also compared by how near the scope is, just before order.' } },
          { figure: 'fight' },
          { stepper: 'case' },
          'Notice the clue that solved it: the line was there, the colour was not. `text-decoration` had no competitor, `color` had one. When part of a rule works, the file and the selector are innocent.',
          'Now a second case, without any mistake in the counts. Two rules of equal specificity, `.cancelled { color: red }` first and `.special { color: blue }` later, give blue for an element with both classes, because order decides last. Changing the order of names in `class="…"` changes nothing: only the order in the style sheet counts.',
          'Do not stop at the first crossed out line you see. A property may be beaten by one rule and then another, so open the **Computed** tab, expand the property and see which rule supplied the value in use.',
          'To win, raise your own specificity a little, move the weaker rule into a lower layer, or delete the competing rule if it is wrong. Avoid `!important`: it moves you to another group, and only another `!important` can answer.'
        ]
      },
      {
        title: 'ask whether the property can work here',
        body: [
          'A rule can win and still do nothing. First, **inheritance**: a value set on a parent only reaches a child that has no value of its own. Any direct rule on the child, even one of the browser, comes first.',
          { figure: 'inherit' },
          'This is why a link ignores the colour of its parent, and why a button keeps its own font. Say it: `color: inherit`.',
          'Which properties inherit at all? Mostly those about text: `color`, `font` settings, `line-height`, `text-align`. Those about boxes, such as `margin`, `padding`, `border`, `width` and `background`, do not. So a background set on a parent is **seen** through the child only because the child is transparent, not because it was copied.',
          'Second, some properties only work on some kinds of box. Chrome shows these in **pale text with an information icon**.',
          { table: { title: 'Valid and winning, yet no effect', head: ['Declaration', 'Why', 'What to do'], rows: [['`width: 200px` on a `<span>`', 'inline boxes ignore width', '`display: inline-block`'], ['`z-index: 5` on a static box', 'z-index needs a positioned box', '`position: relative`, or a flex or grid item'], ['`top: 50px` on a static box', 'offsets need `position`', 'set `position`'], ['`align-items: center` on a block', 'needs flex or grid', '`display: flex`'], ['`margin-top` on an inline box', 'no vertical margin there', 'block or inline-block'], ['`text-align: center` on a span', 'it sets the line in a block', 'put it on the parent']], note: 'The value can still be reported: `getComputedStyle` says `200px` for an inline span that is not 200 wide.' } }
        ]
      },
      {
        title: 'test the conditions and the variables',
        body: [
          'A rule inside `@media (max-width: 600px)` does nothing on a wide window. A `@container` rule needs an ancestor with `container-type`; an element cannot be styled by a query about **itself**, only by one about an ancestor. A rule in `@supports (display: gird)` is never true, because of the typo.',
          'Custom properties have their own trap. A `var()` that names a missing variable, or one with a value of the wrong kind such as `12px` for a colour, is still accepted when the file is read. The browser finds out too late.',
          { figure: 'var' },
          'The property then becomes `unset`: a property that inherits, such as `color`, takes the parent\'s value, and one that does not, such as `margin-left`, takes its starting value of 0. The earlier declaration does **not** return. Write a fallback, `var(--brand, navy)`, when a variable may be absent. A variable is inherited only from ancestors, not from a sibling.'
        ]
      },
      {
        title: 'look for a script, a shadow root or an animation',
        body: [
          'A script can write a `style` attribute on the element, which beats every normal selector. It appears in the Styles tab as **element.style**. The page above has none, but sliders and libraries often add it. A class name may also be removed by a script, so check the element as it is now.',
          'To find the script that does it, right click the element in the Elements panel and choose **Break on**, then **attribute modifications**. The page stops at the line that changes it, and you can read who called it.',
          'A component may keep its content in a **shadow root**. Page rules do not reach inside, apart from inherited values such as `color` and custom properties, and apart from `::part()` when the component offers parts. In the Elements panel such content sits under a `#shadow-root` line.',
          'Finally, animations and transitions. A running animation beats your normal declarations (an `!important` rule still beats it), and an animation with `forwards` keeps its last value afterwards. A transition is on its way, so a value read in the middle is neither the old one nor the new one.',
          { callout: { kind: 'warn', paras: ['A rule that only works after you add `!important` has not been explained. Find the winner in the Styles tab and change the weaker side.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What DevTools shows for each case' },
      { table: { title: 'Read the Styles tab', head: ['You see', 'Meaning'], rows: [['the rule is not listed, or the selector is pale', 'it does not match this element'], ['crossed out, with a warning icon', 'invalid: the browser dropped it'], ['crossed out, no icon', 'overridden by a stronger declaration'], ['pale, with an information icon', 'no effect on this element'], ['**Inherited from** a parent', 'comes from an ancestor'], ['the Computed tab', 'the value in use, and where it came from']], note: 'As described in the Chrome DevTools documentation.' } }
    ],
    staffIntro: 'A staff-level answer also asks how a team stops the problem from happening again: predictable layers, low specificity, and tools.',
    staffPoints: [
      { title: 'Keep specificity flat', body: [
        'A code base where selectors are single classes is easy to override. Ids and long chains start an arms race. A lint rule, for instance in Stylelint, can limit the maximum specificity.'
      ] },
      { title: 'Order your layers on purpose', body: [
        'With `@layer reset, vendor, components, utilities;` the order is visible in one line, and third-party CSS goes in a low layer where your own rules beat it without tricks. `css/cascade-layers-third-party` goes into this.',
        { callout: { kind: 'staff', paras: ['Remember that unlayered rules beat all layered ones. A single leftover unlayered rule can silently win against a whole system of layers.'] } }
      ] },
      { title: 'Let the build catch silent mistakes', body: [
        'Because CSS fails silently, a CSS linter and a validator are cheap and useful: they report unknown properties, `//` comments and unclosed brackets before a user sees a broken page.'
      ] },
      { title: 'Watch what you cannot control', body: [
        'Inline styles from scripts, widgets in shadow roots and animations from libraries are outside your selectors. Agree an interface with their owners: custom properties and `::part` names are the usual two.'
      ] }
    ],
    walks: [
      { label: 'timetable.html: the page of the dance school', lang: 'html',
        code: `<!doctype html>
<!-- timetable.html: the week at Quickstep Dance School -->
<link rel="stylesheet" href="timetable.css">
<h1>This week</h1>
<table class="timetable">
  <tr><td>Monday 18:00</td><td>Ballet</td></tr>
  <tr><td class="cancelled">Tuesday 19:00</td>
      <td class="cancelled">Tango</td></tr>
  <tr><td>Wednesday 17:00</td><td>Hip-hop</td></tr>
</table>
<p class="note">The <a href="/rooms">room list</a> is on the door.</p>`,
        notes: [
          'The `<link>` sits before the content and names a file in the same folder.',
          'Tango has the class `cancelled` on both of its cells.',
          'The link to the room list will show how inherited colour works.'
        ] },
      { label: 'timetable.css: the fix', lang: 'css',
        code: `/* timetable.css: the colours of the timetable */
.timetable td { color: #222222; padding: 6px 12px; }

/* before: .cancelled { ... }  (0,1,0) lost the colour to (0,1,1) */
.timetable .cancelled {                      /* (0,2,0) wins */
  color: #b00020;
  text-decoration: line-through;
}

.note a { color: inherit; }   /* links have a browser colour of their own */`,
        notes: [
          'Before the fix the two classes were written as `.cancelled` alone. The line-through worked and the colour stayed `rgb(34, 34, 34)`.',
          'With `.timetable .cancelled` the computed colour is `rgb(176, 0, 32)` and the text stays crossed out.',
          'Without the last rule the link would keep the browser\'s link colour.'
        ] },
      { label: 'broken.css: four mistakes that stay silent', lang: 'css',
        code: `/* broken.css: four mistakes that fail without any message */
.one   { color: red
         font-weight: bold; margin: 0; }
.two   { padding: 8 px; color: red; }
// three: this is not a comment in CSS
.three { color: red; }
.four:hovr, .five { color: red; }
.six   { color: green; }`,
        notes: [
          'Chrome kept only three rules from this file: `.one { margin: 0px; }`, `.two { color: red; }` and `.six { color: green; }`.',
          '`.one` lost the colour and the weight to the missing semicolon. `.two` lost the padding to the space.',
          '`.three` was swallowed by the `//` line, and `.four:hovr, .five` was dropped whole.'
        ] },
      { label: 'detective.js: ask the page', lang: 'js',
        code: `// detective.js: paste into the console, then call why('.cancelled', 'color')
function why(selector, property) {
  for (const sheet of document.styleSheets) {
    console.log('stylesheet:', sheet.href ? sheet.href.split('/').pop() : '<style>');
  }
  const found = document.querySelectorAll(selector);
  console.log('matches:', found.length);
  if (!found.length) return;
  const el = found[0];
  console.log('computed ' + property + ':', getComputedStyle(el).getPropertyValue(property));
  console.log('style attribute:', el.getAttribute('style'));
  console.log('animations:', el.getAnimations().length);
  console.log('inside a shadow root:', el.getRootNode() !== document);
}
why('.cancelled', 'color');`,
        notes: [
          'On the fixed page it printed the stylesheet name, 2 matches, `computed color: rgb(176, 0, 32)`, `style attribute: null`, 0 animations and `false` for the shadow root.',
          '`getComputedStyle` answers what the browser uses, not what you wrote.',
          'Zero matches ends the run early: then the selector is the problem.'
        ] }
    ],
    demos: [
      {
        title: 'Find the fault',
        intro: 'Each case is a small page inside its own shadow root. Read the CSS and the result, decide what is wrong, then ask for the reason.',
        markup: `<div class="demo-controls"><label>Case <select class="ff-case"></select></label><button type="button" class="ff-why">Show the reason</button></div>
          <div class="demo-stage"><div class="ff-code"></div><div class="ff-host"></div></div><p class="demo-readout ff-read" aria-live="polite"></p><p class="ff-reason" aria-live="polite"></p>`,
        css: '.ff-host{display:block;color-scheme:light;background:#fff;border-radius:6px;padding:10px;margin-top:8px}.ff-code{white-space:pre-wrap;margin:0;font-family:ui-monospace,monospace;font-size:.85rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cases = [
            ['selector typo', '.canceled { color: rgb(176, 0, 32); }', '<p class="cancelled" id="t">Tango, cancelled</p>', 'color', 'The class is spelled with two l in the page and one in the rule, so nothing matches.'],
            ['missing semicolon', '#t { color: rgb(176, 0, 32)\n     font-weight: bold; }', '<p id="t">Tango, cancelled</p>', 'color', 'Without the semicolon both lines are one invalid declaration.'],
            ['stronger rule', '.timetable td { color: rgb(34, 34, 34); }\n.cancelled { color: rgb(176, 0, 32); }', '<table class="timetable"><tr><td class="cancelled" id="t">Tango, cancelled</td></tr></table>', 'color', 'One class and one element, 0,1,1, beat one class, 0,1,0.'],
            ['link in a note', '.note { color: rgb(0, 100, 0); }', '<p class="note"><a href="#x" id="t">room list</a></p>', 'color', 'The browser sets a colour on links directly, and that beats the value inherited from the note.'],
            ['width on a span', '#t { width: 200px; background: rgb(255, 230, 150); }', '<p><span id="t">Tango</span></p>', 'width', 'An inline box ignores width. The computed value still says 200px, but look at the yellow area.'],
            ['z-index alone', '#a, #t { width: 60px; height: 40px; }\n#a { background: rgb(176, 0, 32); }\n#t { margin-top: -20px; background: rgb(30, 90, 200); }\n#a { z-index: 5; }', '<div id="a">A</div><div id="t">B</div>', 'z-index', 'z-index needs a positioned box or a flex or grid item, so B stays on top.'],
            ['media query', '@media (max-width: 1px) {\n  #t { color: rgb(176, 0, 32); }\n}', '<p id="t">Tango, cancelled</p>', 'color', 'The window is wider than 1px, so the whole block is off.'],
            ['misspelled variable', 'p { color: rgb(0, 100, 0); }\n#t { --brand: rgb(176, 0, 32); color: var(--brnad); }', '<p id="t">Tango, cancelled</p>', 'color', 'The variable does not exist, so color is unset and inherits. The green rule does not come back.'],
            ['inline style', '#t { color: rgb(176, 0, 32); }', '<p id="t" style="color: rgb(0, 0, 0)">Tango, cancelled</p>', 'color', 'A style attribute beats selectors.']
          ];
          const sel = $('.ff-case'); cases.forEach((c, i) => sel.append(G.el('option', { value: String(i) }, c[0])));
          const host = $('.ff-host'), shadow = host.attachShadow({ mode: 'open' });
          function make(html) {
            const t = document.createElement('template');
            const doc = new DOMParser().parseFromString(html, 'text/html');
            [...doc.body.childNodes].forEach(n => t.content.append(document.importNode(n, true)));
            return t.content;
          }
          function show() {
            const [, css, html, prop] = cases[+sel.value];
            const style = document.createElement('style'); style.textContent = ':host{color:#222;display:block} p{margin:4px 0}' + css;
            shadow.replaceChildren(style, make(html));
            G.put($('.ff-code'), css);
            const el = shadow.querySelector('#t');
            let text = 'Computed ' + prop + ': ' + getComputedStyle(el).getPropertyValue(prop) + '.';
            if (sel.value === '5') { const a = getComputedStyle(shadow.querySelector('#a')); text = 'Box A has z-index ' + a.zIndex + ' and position ' + a.position + '. In the picture, B still covers it.'; }
            if (sel.value === '4') text += ' Real width: ' + Math.round(el.getBoundingClientRect().width) + 'px.';
            G.put($('.ff-read'), text);
            G.put($('.ff-reason'), '');
          }
          sel.addEventListener('change', show);
          $('.ff-why').addEventListener('click', () => G.put($('.ff-reason'), cases[+sel.value][4]));
          show();
        },
        read: 'The first case shows the computed colour `rgb(34, 34, 34)`, the colour of the page, so the rule did not match. In "link in a note" the computed colour is the browser\'s link colour, not the green of the note. In "width on a span" the computed width says `200px` while the real width is much smaller.'
      },
      {
        title: 'What did the browser keep?',
        intro: 'Type or pick some CSS. The demo gives it to the browser\'s own parser and prints what survived.',
        markup: `<div class="demo-controls"><label>Example <select class="kp-ex"><option value="ok">a correct rule</option><option value="semi">missing semicolon</option><option value="unit">number without unit</option><option value="slash">// as a comment</option><option value="list">unknown pseudo-class in a list</option><option value="brace">missing closing brace</option></select></label></div>
          <div class="demo-stage"><label class="kp-label">CSS to parse<textarea class="kp-in" rows="5" spellcheck="false"></textarea></label></div><p class="demo-readout kp-read" aria-live="polite"></p><div class="kp-out"></div>`,
        css: '.kp-label{display:flex;flex-direction:column;gap:4px}.kp-in{width:100%;box-sizing:border-box;font-family:monospace}.kp-out{white-space:pre-wrap;margin:6px 0;font-family:ui-monospace,monospace;font-size:.85rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const ex = { ok: '.cancelled { color: red; text-decoration: line-through; }', semi: '.a { color: red\n  font-weight: bold; margin: 0; }', unit: '.a { width: 100; color: red; }', slash: '// note\n.a { color: red; }\n.b { color: blue; }', list: '.a:hovr, .b { color: red; }', brace: '.a { color: red;\n.b { color: blue; }' };
          function parse() {
            const sheet = new CSSStyleSheet(); sheet.replaceSync($('.kp-in').value);
            const kept = [...sheet.cssRules].map(r => r.cssText);
            G.put($('.kp-read'), 'Rules kept: ' + kept.length + '.');
            G.put($('.kp-out'), kept.join('\n') || '(nothing)');
          }
          $('.kp-ex').addEventListener('change', () => { $('.kp-in').value = ex[$('.kp-ex').value]; parse(); });
          $('.kp-in').addEventListener('input', parse);
          $('.kp-in').value = ex.ok; parse();
        },
        read: 'Pick "// as a comment": only `.b` survives. Pick "unknown pseudo-class in a list": nothing survives, not even `.b`. Pick "missing closing brace" and see the second rule end up inside the first.'
      }
    ],
    mistakes: [
      { wrong: 'It does not work, so I add `!important`.', right: 'First find which declaration wins. `!important` hides the reason and makes the next change harder.' },
      { wrong: 'My CSS has no error message, so it is correct.', right: 'Browsers skip bad CSS silently. Look for crossed-out lines in the Styles tab.' },
      { wrong: '`.row .cancelled` and `.row.cancelled` mean the same.', right: 'With a space it is a descendant; without, one element with both classes.' },
      { wrong: 'The later rule always wins.', right: 'Only if origin, layer and specificity are equal.' },
      { wrong: 'A value on the parent beats a browser style on the child.', right: 'Inherited values lose to any direct declaration, even the browser\'s.' },
      { wrong: 'A broken variable falls back to the earlier declaration.', right: 'The property becomes `unset`. Write a fallback in `var()`.' },
      { wrong: 'My stylesheet must reach everything on the page.', right: 'Content in a shadow root has its own styles. Use inherited values, custom properties or `::part`.' }
    ],
    say: [
      'I work in order. First the file: is it loaded, with the right type? Then the selector: does it match the element? Then validity: did the browser drop the declaration? Then the cascade: origin and importance, the style attribute, layers, specificity and order.',
      'If the declaration wins and nothing happens, I ask whether the property works on this kind of box, such as width on inline or z-index without position, and whether a media or container query or a custom property is the problem.',
      'DevTools answers most of it: crossed out with a warning is invalid, crossed out without is overridden, pale with an icon is inactive, and the Computed tab gives the value in use.',
      'Then I fix the cause, usually a slightly more specific selector or a lower layer, and not an !important.'
    ],
    follow: [
      ['Why does `.a.b` beat `.a` although both come from one file?', 'It has two classes against one, so its count is 0,2,0 against 0,1,0. Specificity is compared before order.'],
      ['When is `!important` the right choice?', 'For utility classes that must always win, for user style sheets for accessibility, or to override inline styles of a third-party widget that you cannot change. It should be rare and documented.'],
      ['How do you override a style inside a web component?', 'Through the interface it offers: custom properties, which pass the shadow boundary by inheritance, or `::part()`. Without one you cannot reach in with page CSS.'],
      ['A rule works on your computer and not for a user. What do you ask?', 'Their window width and browser, because of media queries and support, and whether an extension or an old cached file is involved.'],
      ['What is different with cascade layers?', 'Between layers, specificity is not compared. A later layer wins for normal declarations, and unlayered rules beat layered ones. With `!important` the order turns round.']
    ],
    quiz: [
      ['A declaration is crossed out and has a warning icon. What does it mean?', 'The browser could not read it, so it was dropped.'],
      ['Which wins: `.timetable td` or `.cancelled` for a cell that matches both?', '`.timetable td`, 0,1,1 against 0,1,0.'],
      ['A `<span>` has `width: 200px` and nothing changes. Why?', 'Inline boxes ignore `width`.'],
      ['`color: var(--typo)` is the winner. What colour do you get?', 'The inherited colour, because the property becomes `unset`.'],
      ['Why is `z-index` useless on a normal block?', 'It needs a positioned element, or a flex or grid item.'],
      ['A file is served with the type `text/html`. What happens on a page with `<!doctype html>`?', 'The stylesheet is not applied.'],
      ['What does a `//` line do in a stylesheet?', 'It is not a comment. It is read as part of the next selector, so the following rule is dropped.']
    ],
    takeaways: [
      'Ask the questions in order: file, selector, validity, winner, effect, condition, script.',
      'CSS fails silently: look in the Styles tab.',
      'Part of a rule working means the file and the selector are fine.',
      'Cascade: origin and importance, style attribute, layers, specificity, order.',
      'Inherited values lose to any direct declaration.',
      'A broken `var()` gives `unset`, not the earlier value.',
      'Some properties need flex, grid or position to do anything.',
      'Fix the cause instead of adding `!important`.'
    ],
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
      good: [
        'Ask in order: file loaded, selector matches, declaration valid, cascade winner, property works here, condition true, script or animation.',
        'In DevTools: crossed out with a warning is invalid, crossed out without is overridden, pale with an icon has no effect.'
      ],
      code: { lang: 'css', tags: ['css', 'cascade', 'debugging'], src: ".timetable td        { color: #222; }      /* 0,1,1 */\n.cancelled           { color: #b00020; }   /* 0,1,0 loses */\n.timetable .cancelled { color: #b00020; }  /* 0,2,0 wins */" }
    }
  });
})();
