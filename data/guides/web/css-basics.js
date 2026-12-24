(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the competing declarations for the notice, and what the screen shows.
  // Each row is [selector, value, score, state, remark]; state: 'win', 'out' or 'in'.
  const fr = (rows, result, k) => `${T(20, 22, 'selector', 'd-dim')}${T(250, 22, 'colour', 'd-dim')}${T(372, 22, 'score', 'd-dim')}${T(470, 22, 'at this moment', 'd-dim')}
    ${rows.map(([sel, val, sc, state, why], i) => { const y = 34 + i * 38; return `<rect class="${state === 'win' ? 'f-green' : state === 'out' ? 'f-grey' : 'f-blue'}" x="8" y="${y}" width="704" height="32" rx="6"/>${T(20, y + 21, sel, M)}${T(250, y + 21, val, M)}${T(372, y + 21, sc, M)}${T(470, y + 21, why, state === 'out' ? 'd-dim' : state === 'win' ? 'd-good' : 'd-text')}`; }).join('')}
    ${T(360, 250, 'on screen: ' + result, k + ' d-mid d-bold')}`;

  registerGuide('css-basics', {
    schema: 2,
    id: 'css-basics', track: 'web', order: 5, level: 'Easy',
    title: 'CSS basics: selectors, the cascade, units and colour',
    concepts: ['css', 'styling', 'accessibility'],
    verified: '2026-12-24',
    goal: 'The secretary of a chess club writes `.notice { color: darkred }` so that an important message turns red. It stays dark blue. Nothing is broken: the browser followed its rules exactly. By the end of this guide you will be able to say which of several rules wins and why, choose between `px`, `rem`, `em`, `%`, `vw` and `ch`, understand the box around every element, and give a page a dark mode with colours that can still be read.',
    question: ['CSS basics: selectors, the cascade, units and colour.'],
    ask: [
      'How does a **selector** choose elements, and how does the browser decide which rule **wins**?',
      'What is **inherited** from a parent element, and what is not?',
      'What is the difference between `px`, `rem`, `em`, `%`, `vw` and `ch`?',
      'How do **custom properties**, `oklch()` colours and a dark mode work together?'
    ],
    plain: 'Several instructions can apply to the same thing on a page. How does the browser choose between them, how big does it draw things, and how do you pick colours that people can read?',
    expects: [
      'That you explain the cascade in its **order**, and do not jump straight to specificity.',
      'That you can count specificity as **three numbers** and compare them from left to right.',
      'That you know a direct rule beats an **inherited** value, however weak its selector is.',
      'That you know why text sizes in `rem` respect a reader\'s settings.',
      'That you fix a conflict by changing the rules, and not by adding `!important`.'
    ],
    words: [
      ['CSS', 'Cascading Style Sheets, the language that says how an HTML page looks.'],
      ['Rule', 'A selector and a block of declarations in braces, such as `p { color: navy; }`.'],
      ['Selector', 'The part before the braces. It says which elements the rule applies to.'],
      ['Declaration', 'One pair of a property and a value, such as `color: navy;`.'],
      ['Cascade', 'The method by which the browser picks one value when several declarations apply.'],
      ['Specificity', 'A score of three numbers that says how precise a selector is.'],
      ['Cascade layer', 'A named group of rules, made with `@layer`. Layers have an order of their own.'],
      ['Inheritance', 'A child element taking over a value from its parent when no rule gives it one.'],
      ['Box model', 'Each element is a box: content, then padding, border and margin around it.'],
      ['CSS pixel', 'The `px` unit. It is not always one dot of the screen: sharp screens use several dots for it.'],
      ['Root element', 'The `<html>` element. `rem` is measured from its font size.'],
      ['Viewport', 'The visible area of the browser window.'],
      ['Custom property', 'A name of your own that holds a value, such as `--accent`. Often called a CSS variable.'],
      ['Contrast ratio', 'A number from 1:1 to 21:1 for how much text and background differ in lightness.']
    ],
    prereqs: [['html-basics', 'elements, classes and ids'], ['devtools', 'looking at the rules of an element'], ['accessibility-basics', 'why contrast matters']],
    analogy: {
      title: 'notes on the club noticeboard',
      paras: [
        'A chess club has a noticeboard. One note says "Members wear a badge". Another says "Juniors wear a blue badge". A third, with Sam\'s name on it, says "Sam wears a red badge". Sam is a junior and a member, so all three apply. Nobody is confused: the note that names him most precisely wins. That is **specificity**.',
        'Some things come before precision. A rule from the national chess federation outranks a club note, however detailed the note is. That is **origin and importance**, and layers work in a similar way. And if two notes are equally precise and have equal rank, people follow the one pinned up last. CSS works through these questions in a fixed order and stops at the first one that gives a winner.'
      ]
    },
    figures: [
      {
        id: 'anatomy', viewBox: '0 0 720 230', title: 'The parts of a CSS rule',
        desc: 'The rule .card p, opening brace, color: dimgray, margin: 0, closing brace. The part .card p is the selector. The part in braces is the declaration block. color is a property, dimgray is its value, and the pair with the semicolon is one declaration.',
        caption: 'The **selector** says *which* elements. The **declarations** say *what* they look like.',
        svg: `${B(230, 30, 260, 150, 'f-grey')}${T(250, 62, '.card p {', 'd-mono d-title')}${T(278, 98, 'color: dimgray;', 'd-mono d-title')}${T(278, 132, 'margin: 0;', 'd-mono d-title')}${T(250, 164, '}', 'd-mono d-title')}
          ${T(20, 56, 'selector', 'd-accent d-bold')}${T(20, 76, 'which elements', S)}${A('M140 56 H244')}
          ${T(20, 98, 'property', 'd-good d-bold')}${T(20, 118, 'what to change', S)}${A('M140 98 L272 94', '-good')}
          ${T(530, 98, 'value', 'd-warn d-bold')}${T(530, 118, 'what to set it to', S)}${A('M524 92 H452')}
          ${T(530, 140, 'declaration', 'd-bold')}${T(530, 160, 'property and value', S)}${A('M524 134 H428')}
          ${T(360, 214, 'everything between { and } is the declaration block', 'd-dim d-mid')}`
      },
      {
        id: 'family', viewBox: '0 0 720 330', title: 'Who matches? Four selectors, one card',
        desc: 'A tree. An article with class card has four children: an h2, a paragraph with class notice, a second paragraph, and a div with class tip which contains a third paragraph. .card p matches all three paragraphs. .card > p matches the notice and the second paragraph. h2 + p matches only the notice. h2 ~ p matches the notice and the second paragraph.',
        caption: 'A space means **anywhere inside**, `>` means **directly inside**, `+` means **right after**, `~` means **somewhere after**.',
        svg: `${B(150, 8, 180, 38, 'f-blue', ['article.card', M])}${L('M240 46 V64')}${L('M60 64 H410')}${[60, 170, 290, 410].map(x => L(`M${x} 64 V82`)).join('')}
          ${B(14, 82, 90, 38, 'f-grey', ['h2', M])}${B(114, 82, 112, 38, 'f-yellow', ['p.notice', M])}${B(245, 82, 90, 38, 'f-yellow', ['p', M])}${B(360, 82, 100, 38, 'f-grey', ['div.tip', M])}${L('M410 120 V142')}${B(360, 142, 100, 38, 'f-yellow', ['p', M])}
          ${[['.card p', 'notice, p, p in div'], ['.card > p', 'notice, p'], ['h2 + p', 'notice'], ['h2 ~ p', 'notice, p']].map(([s, m], i) => `${B(120, 200 + i * 32, 180, 28, 'f-green', [s, M])}${A(`M304 ${214 + i * 32} H336`)}${T(344, 219 + i * 32, m, M)}`).join('')}`
      },
      {
        id: 'score', viewBox: '0 0 720 280', title: 'Three numbers, compared from the left',
        desc: 'A table of selectors with three columns: ids, classes, elements. p scores 0 0 1. .notice scores 0 1 0. .card p scores 0 1 1. .card .notice scores 0 2 0. #news p scores 1 0 1. The ids column is compared first, so #news p is the strongest.',
        caption: 'Compare the **left** column first. Only if it is a tie, look at the next one.',
        svg: `${T(130, 26, 'selector', 'd-dim d-mid')}${T(330, 26, 'ids', 'd-bold d-mid')}${T(450, 26, 'classes', 'd-bold d-mid')}${T(570, 26, 'elements', 'd-bold d-mid')}
          ${[['p', 0, 0, 1], ['.notice', 0, 1, 0], ['.card p', 0, 1, 1], ['.card .notice', 0, 2, 0], ['#news p', 1, 0, 1]].map(([s, ...n], i) => { const y = 42 + i * 44; return `${B(30, y, 200, 36, i === 4 ? 'f-green' : 'f-grey', [s, M])}${n.map((v, j) => B(290 + j * 120, y, 80, 36, v ? (j === 0 ? 'f-red' : j === 1 ? 'f-yellow' : 'f-blue') : 'f-none', [String(v), v ? 'd-bold' : 'd-faint'])).join('')}${T(690, y + 23, i === 4 ? 'wins' : '', 'd-good d-mid')}`; }).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 310', title: 'The questions the browser asks, in order',
        desc: 'Five boxes from top to bottom. First origin and importance: who wrote it, and is there !important. Second the style attribute. Third cascade layers. Fourth specificity. Fifth order of appearance. The browser goes down only while there is still a tie.',
        caption: 'An earlier question **settles the matter**. Specificity is asked only if the three above it left a tie.',
        svg: `${[['1  origin and importance', 'browser, user or you? !important?', 'f-red'], ['2  style attribute', 'written on the element itself?', 'f-orange'], ['3  cascade layers', 'which @layer? or none?', 'f-yellow'], ['4  specificity', 'ids, classes, elements', 'f-blue'], ['5  order of appearance', 'the later declaration wins', 'f-green']].map(([a, b, k], i) => `${B(80, 8 + i * 60, 260, 42, k, [a, 'd-bold'])}${T(370, 34 + i * 60, b, 'd-dim')}${i < 4 ? A(`M210 ${50 + i * 60} V${66 + i * 60}`) : ''}`).join('')}${T(40, 154, 'tie?', 'd-dim d-mid')}${A('M40 40 V130')}${A('M40 170 V262')}`
      },
      {
        id: 'box', viewBox: '0 0 720 300', title: 'Two ways to measure a card of width 300px',
        desc: 'Two nested-box drawings with padding of 20 pixels and a border of 4 pixels. With content-box, width 300 is the content alone, so the visible box is 300 plus 40 plus 8, which is 348 pixels. With border-box, width 300 is the whole visible box, so the content is 300 minus 40 minus 8, which is 252 pixels. Margin lies outside both.',
        caption: '`box-sizing: border-box` makes `width` mean what most people expect: the **visible** width.',
        svg: `${[[0, 'content-box (default)', 'content: 300', 'visible: 348', 'f-red', 296], [360, 'border-box', 'content: 252', 'visible: 300', 'f-green', 255]].map(([x, title, inner, total, k, w]) => { const l = x + 180 - w / 2; return `${T(x + 180, 24, title, 'd-title d-mid')}<rect class="f-none" x="${l - 22}" y="40" width="${w + 44}" height="210" rx="6"/>${T(l - 12, 58, 'margin 16', S)}${B(l, 66, w, 160, k)}${T(l + 10, 84, 'border 4', S)}<rect class="f-grey" x="${l + 10}" y="92" width="${w - 20}" height="124" rx="4"/>${T(l + 20, 110, 'padding 20', S)}${B(l + 34, 118, w - 68, 74, 'f-blue', [inner, 'd-bold'])}${T(x + 180, 280, total, (x ? 'd-good' : 'd-bad') + ' d-mid d-bold')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'fight', viewBox: '0 0 720 262', title: 'Why the notice stayed blue',
      desc: 'Seven frames about the colour of the notice paragraph. Four author rules match it: p, .card p, #news p and .notice. The body colour is only inherited and loses at once. Origin and layers do not decide. Specificity gives #news p the win, so the text is navy. Adding .card .notice still loses. Changing #news p to .news p lowers it, and .card .notice then wins, so the text is dark red.',
      svg: `<g class="step-frame" data-caption="Step 1: the browser collects every declaration of the text colour that could reach the notice. Four rules match the paragraph directly. The body rule matches only the body.">${fr([['p', 'black', '0,0,1', 'in', 'matches'], ['.card p', 'dimgray', '0,1,1', 'in', 'matches'], ['#news p', 'navy', '1,0,1', 'in', 'matches'], ['.notice', 'darkred', '0,1,0', 'in', 'matches'], ['body', '#1f2937', '0,0,1', 'in', 'matches the body']], 'not decided yet', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the colour of body could reach the paragraph only by inheritance. Inheritance is used only when no rule applies to the element itself, so body is out.">${fr([['p', 'black', '0,0,1', 'in', 'direct rule'], ['.card p', 'dimgray', '0,1,1', 'in', 'direct rule'], ['#news p', 'navy', '1,0,1', 'in', 'direct rule'], ['.notice', 'darkred', '0,1,0', 'in', 'direct rule'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'not decided yet', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 3: all four rules are written by the club, none has !important, there is no style attribute and no layer. The first three questions give a tie.">${fr([['p', 'black', '0,0,1', 'in', 'tie so far'], ['.card p', 'dimgray', '0,1,1', 'in', 'tie so far'], ['#news p', 'navy', '1,0,1', 'in', 'tie so far'], ['.notice', 'darkred', '0,1,0', 'in', 'tie so far'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'not decided yet', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 4: now specificity. The ids column comes first: #news p has 1 and the others have 0. It wins, and nothing else is looked at. Being written last did not help .notice.">${fr([['p', 'black', '0,0,1', 'out', 'ids: 0'], ['.card p', 'dimgray', '0,1,1', 'out', 'ids: 0'], ['#news p', 'navy', '1,0,1', 'win', 'ids: 1, wins'], ['.notice', 'darkred', '0,1,0', 'out', 'ids: 0'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'navy', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 5: the secretary makes her selector stronger: .card .notice scores 0,2,0. It still has 0 in the ids column, so it cannot beat 1,0,1.">${fr([['p', 'black', '0,0,1', 'out', 'weaker'], ['.card p', 'dimgray', '0,1,1', 'out', 'weaker'], ['#news p', 'navy', '1,0,1', 'win', 'still wins'], ['.card .notice', 'darkred', '0,2,0', 'out', 'ids: 0'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'navy', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 6: the real fix is to weaken the strong rule. The main element gets class=news, and #news p becomes .news p, which scores 0,1,1.">${fr([['p', 'black', '0,0,1', 'in', 'matches'], ['.card p', 'dimgray', '0,1,1', 'in', 'matches'], ['.news p', 'navy', '0,1,1', 'in', 'was #news p'], ['.card .notice', 'darkred', '0,2,0', 'in', 'matches'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'compare again', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: all have 0 ids, so the classes column decides. .card .notice has 2 and the others have at most 1. The notice is dark red, and no !important was needed.">${fr([['p', 'black', '0,0,1', 'out', 'classes: 0'], ['.card p', 'dimgray', '0,1,1', 'out', 'classes: 1'], ['.news p', 'navy', '0,1,1', 'out', 'classes: 1'], ['.card .notice', 'darkred', '0,2,0', 'win', 'classes: 2, wins'], ['body', '#1f2937', '0,0,1', 'out', 'only inherited']], 'dark red', 'd-bad')}</g>`
    }],
    bigPicture: [
      'For every property of every element, the browser needs exactly **one** value. It gathers all declarations that apply and runs them through a fixed list of questions. This is the **cascade**. If no declaration applies at all, the value is inherited from the parent or falls back to the default.',
      { figure: 'anatomy' },
      'The rest of this guide follows the website of **Rookfield Chess Club**. Its front page has a card with this week\'s news: a heading, a notice "Club night moves to Room 4.", a line about clocks, a tip for beginners and a link to join.'
    ],
    stepsIntro: ['Wren, the club secretary, wants the notice to be red. Somebody else wrote the style sheet long ago. We learn the pieces in order, and solve her problem on the way.'],
    steps: [
      {
        title: 'read a rule and write it correctly',
        body: [
          'A rule has a selector and a block of declarations. Each declaration is a property, a colon, a value and a semicolon. You can put rules in a `<style>` element or, more often, in a file that the page loads with `<link rel="stylesheet" href="club.css">`.',
          'CSS is forgiving. If the browser does not understand a declaration, for example because of a typing mistake such as `colr: red`, it skips that one and carries on. There is no error message on the page. In the developer tools, the Styles panel marks it, which makes it the first place to look when a rule "does nothing".',
          'You can also write declarations directly on an element with `style="color: red"`. It is quick, but it mixes content with design and is hard to override, as step 4 shows.'
        ]
      },
      {
        title: 'choose elements with selectors',
        body: [
          'There are a few basic kinds. `p` picks every paragraph. `.card` picks every element with `class="card"`. `#news` picks the element with `id="news"`, which should exist only once on a page. `[href]` picks elements that have that attribute.',
          'A **pseudo-class** picks by state or position, such as `a:hover`, `button:focus-visible` or `li:first-child`. A **pseudo-element** styles a part, such as `p::first-line`. A comma means "or": `h1, h2` gives both the same rule.',
          'A **combinator** joins selectors and describes how the elements are related.',
          { figure: 'family' },
          'Read a selector from right to left to find what it styles. In `.card p`, the thing styled is the `p`. `.card` only says where it must be.',
          'Watch the space. `.card.notice` means one element that has **both** classes. `.card .notice` means an element with class notice **inside** an element with class card.'
        ]
      },
      {
        title: 'count specificity as three numbers',
        body: [
          'The style sheet of the club contained `#news p { color: navy; }`. Wren added `.notice { color: darkred; }` at the bottom. The notice stayed navy. To see why, count each selector.',
          'Count the **ids**. Then count the **classes**, attribute selectors and pseudo-classes together. Then count the **element names** and pseudo-elements. The universal selector `*` and the combinators count for nothing.',
          { figure: 'score' },
          'Compare from the left. A higher number of ids wins, however many classes the other side has. Ten classes, `0,10,0`, still lose to one id, `1,0,0`. The numbers are three separate columns, not the digits of one number.',
          'Three pseudo-classes have their own rule. `:is()`, `:not()` and `:has()` count as the strongest selector inside their brackets. `:where()` always counts as zero, which makes it handy for defaults that should be easy to override.',
          { table: { title: 'Count these yourself first', head: ['Selector', 'ids, classes, elements', 'Why'], rows: [['`ul li a:hover`', '`0,1,3`', 'three elements and one pseudo-class'], ['`a[href^="https"]`', '`0,1,1`', 'an attribute selector counts like a class'], ['`#news .card h2`', '`1,1,1`', 'one of each'], ['`:where(#news) p`', '`0,0,1`', '`:where()` adds nothing'], ['`p:not(#news)`', '`1,0,1`', '`:not()` counts what is inside']] } }
        ]
      },
      {
        title: 'ask the questions in the right order',
        body: [
          'Specificity is only one of the questions, and not the first.',
          { figure: 'order' },
          '**Origin** means who wrote the rule: the browser (its default styles), the user, or you, the author of the page. For normal declarations your rules beat the browser\'s. `!important` turns this order round, so that a user\'s important rule beats yours. That protects people who need, for example, larger text. CSS animations and transitions have their own places in this order.',
          'A `style` attribute beats normal rules from any selector. In a style sheet, only `!important` can override it.',
          '**Layers** come next. You declare their order once, for example `@layer base, components;`. For normal declarations, a later layer beats an earlier one, and a rule that is in **no** layer beats all layers. Specificity is not asked between layers. With `!important` this order is reversed.',
          'Only if all of this is a tie does specificity count, and only if specificity ties too, **order**: the declaration that appears later wins. (If you use the newer `@scope` rule, how near the scope is counts just before order. You will rarely need that at the start.) The order of names in `class="a b"` means nothing.',
          { callout: { kind: 'warn', paras: ['`!important` does not make a selector more specific. It moves the declaration to a different, stronger group. The next person can only answer with another `!important`, and soon nobody can change anything.'] } },
          'Step through the case of the notice.',
          { stepper: 'fight' }
        ]
      },
      {
        title: 'know what children inherit',
        body: [
          'Some properties pass from parent to child, and most do not. Text properties are the usual heirs: `color`, `font-family`, `font-size`, `font-weight`, `line-height`, `text-align` and `list-style`. Box properties such as `margin`, `padding`, `border`, `width` and `background` do not pass down.',
          'That is why one `font-family` on `body` styles the whole page, and one `border` on a card does not draw a box round every word inside it. A child with no background of its own is transparent, so you see the parent\'s colour through it, which only looks like inheritance.',
          'The important point: an inherited value is **weaker than any direct rule**. `* { color: black; }` has a specificity of zero, yet it beats the colour that a paragraph would inherit from a parent with an id.',
          'Links and buttons surprise beginners. The browser\'s own style sheet gives them a colour or a font directly, so they do not take the parent\'s. Write `color: inherit` for a link or `font: inherit` for a button to make them follow. The keyword `inherit` works on any property.'
        ]
      },
      {
        title: 'size the box, and pick the right unit',
        body: [
          'Every element is a box: the content, then **padding** around it, then the **border**, then the **margin**, which is the space to the neighbours. By default `width` sets only the content.',
          { figure: 'box' },
          'With padding of 20px and a border of 4px on both sides, a card of `width: 300px` is really 348px wide. On a phone 320px wide, it sticks out. `box-sizing: border-box` includes padding and border in the width, so the card is 300px. One more thing: the vertical margins of two blocks that touch often merge into the larger one instead of adding up.',
          'Now the units. A `px` is a fixed CSS pixel. `rem` is a multiple of the font size of the root element, which is 16px unless the reader or the style sheet changed it. `em` is a multiple of the element\'s own font size, and in `font-size` of the parent\'s.',
          { table: { title: 'Units on the club page, with a root size of 16px', head: ['Unit', 'Measured from', 'Example', 'Result'], rows: [['`px`', 'nothing, it is fixed', '`border: 4px solid`', '4px'], ['`rem`', 'root font size', '`font-size: 1.25rem`', '20px'], ['`em`', 'own font size', '`padding: 1em` in that card', '20px'], ['`%`', 'usually the parent', '`width: 50%` in a 600px column', '300px'], ['`vw`', 'viewport width', '`5vw` on a 360px screen', '18px'], ['`ch`', 'width of the character 0', '`max-width: 65ch`', 'about 65 characters']] } },
          'Why prefer `rem` for text? A reader who sets the browser\'s default text size to 20px gets 25px for `1.25rem`. A size written as `20px` ignores that setting, although zooming the page still enlarges it. A font size in `vw` alone follows the window and barely reacts to zoom, so never use it without a `rem` part.',
          '`em` compounds. In a list with `li { font-size: 0.8em }` inside a 20px card, the first level is 16px, a list inside it 12.8px, and one inside that 10.24px.',
          '`line-height` is best written as a plain number, such as `1.5`. Each element then multiplies its own font size. `1.5em` calculates once on the parent and passes down that fixed length.'
        ]
      },
      {
        title: 'name your colours, and add a dark mode',
        body: [
          'CSS has several ways to write a colour. A name such as `darkred`. A hex code such as `#1f2937`, two digits each for red, green and blue. `rgb(31 41 55)`, the same in decimal, with `/ 50%` added for half transparency. `hsl()` uses hue, saturation and lightness.',
          '`oklch()` uses **lightness** from 0 to 1, **chroma** (how much colour, usually below 0.4) and **hue** (an angle on the colour wheel). Its lightness follows what the eye sees much better than `hsl()` does. In `hsl()`, pure yellow and pure blue both have a lightness of 50%, yet on white their contrast is 1.07:1 and 8.59:1. In `oklch()`, colours with the same L look about equally light. You still have to measure contrast.',
          'Write each colour once in a **custom property**, `--accent: oklch(0.45 0.09 160);`, and use it with `var(--accent)`. Custom properties inherit, so a change on one element changes everything inside it. A second value in `var(--accent, green)` is used if the name is not defined. Names are case-sensitive.',
          'For a dark mode, the media query `@media (prefers-color-scheme: dark)` matches when the reader\'s system asks for dark. Redefine the properties inside it, and no other rule has to change. Add `color-scheme: light dark;` on `:root` as well, so that scroll bars and form controls follow.',
          'The newer function `light-dark(light, dark)` puts both values in one line. It needs `color-scheme` to be set. It has been widely available in current browsers since November 2026, so check who your readers are.',
          'Check both themes for contrast: at least 4.5:1 for normal text. A pair that is fine in light can fail in dark.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a style does not appear: a short order of checks' },
      { ordered: ['Open the developer tools and select the element. Is your rule listed? If not, the selector does not match or the file is not loaded.', 'Is the declaration crossed out? Then something else won. Read the rule that did.', 'Is it marked as invalid? Look for a typing mistake.', 'Is the value inherited? A direct rule on the element will beat it.', 'Fix the winner or your selector. Do not reach for `!important`.'] }
    ],
    staffIntro: 'A stronger answer adds four points about keeping a style sheet easy to change for years.',
    staffPoints: [
      { title: 'Keep specificity low and flat', body: [
        'Most fights start with one selector that is too strong. Style with single classes, keep ids for links and scripts, and avoid long chains such as `#app .page .card p`.',
        'A rule that is easy to override is a kindness to the next person. `:where()` lets you write precise defaults that count as zero.'
      ] },
      { title: 'Order the parts with layers', body: [
        'With `@layer reset, base, components, utilities;` at the top, the order of files no longer decides who wins. A utility class can beat a component without being more specific.',
        { callout: { kind: 'version', paras: ['Cascade layers are widely available in current browsers. Remember that old styles outside any layer beat everything inside layers. When you move a large sheet into layers, that is the usual surprise.'] } },
        'Third-party CSS can be imported into an early layer, so that your own rules always win over it.'
      ] },
      { title: 'Name tokens by purpose', body: [
        'A property called `--blue` becomes a lie in dark mode or after a redesign. `--accent`, `--notice` and `--paper` stay true.',
        'Keep one short list of tokens, and let components use only those. Then a theme is a matter of a few lines, and contrast can be checked in one place.'
      ] },
      { title: 'Let tools watch the sheet', body: [
        'Style sheets tend to grow, because adding feels safe and deleting does not. A linter can forbid ids in selectors and `!important`.',
        { callout: { kind: 'staff', paras: ['Make the rule about `!important` explicit, with a comment for the rare case that needs it, such as overriding styles that you cannot edit.'] } }
      ] }
    ],
    walks: [
      { label: 'club.html: the page that all the rules talk about', lang: 'html',
        code: `<!-- club.html: the news card of Rookfield Chess Club -->
<link rel="stylesheet" href="club.css">
<link rel="stylesheet" href="layout.css">
<link rel="stylesheet" href="theme.css">
<header><h1>Rookfield Chess Club</h1></header>
<main id="news" class="news">
  <article class="card">
    <h2>This week</h2>
    <p class="notice">Club night moves to Room 4.</p>
    <p>Bring your own clock.</p>
    <div class="tip"><p>Beginners start at 6 pm.</p></div>
    <a class="join" href="/join">Join the club</a>
  </article>
</main>`,
        notes: [
          'The `main` element has both `id="news"` and `class="news"`. The id is useful for a link to this part of the page. The class is for styling.',
          'The notice has a class that says what it **is**, not how it looks. If the club later prefers orange, the name is still right.'
        ] },
      { label: 'club.css: the fix, with low specificity', lang: 'css',
        code: `/* club.css: who decides the colour of the notice */
body          { color: #1f2937; }
p             { color: black; }
.card p       { color: dimgray; }

/* was: #news p { color: navy; }   (1,0,1) */
.news p       { color: navy; }     /* (0,1,1) */

.card .notice { color: darkred; }  /* (0,2,0) wins for the notice */

.join         { color: inherit; }`,
        notes: [
          'Weakening the old rule is better than writing `#news .notice`, which scores `1,1,0` and forces the next person to go higher still.',
          'For the other two paragraphs, `.card p` and `.news p` both score `0,1,1`. The later one, `.news p`, wins, so they are navy.',
          '`.join` takes the colour of its parent. Without this line, the link keeps the browser\'s link colour.'
        ] },
      { label: 'layout.css: box, units and readable lines', lang: 'css',
        code: `/* layout.css: sizes that follow the reader's settings */
*, *::before, *::after { box-sizing: border-box; }

body  { font-family: system-ui, sans-serif; line-height: 1.5; }
.news { margin: 0 auto; padding: 1rem; max-width: 65ch; }

.card {
  width: 300px;
  max-width: 100%;
  margin: 1rem 0;
  padding: 1em;
  border: 4px solid;
  font-size: 1.25rem;
}`,
        notes: [
          'The first rule changes the box model for every element, so that `width` includes padding and border.',
          '`max-width: 65ch` keeps lines short enough to read. `ch` follows the font, so the measure grows with larger text.',
          'The card is `width: 300px`, but `max-width: 100%` lets it shrink on a narrow screen. `border: 4px solid` without a colour uses the text colour.',
          'With a root of 16px, the card text is 20px and `padding: 1em` is 20px. The visible width is 300px, so the content is 252px.'
        ] },
      { label: 'theme.css: colour tokens for light and dark', lang: 'css',
        code: `/* theme.css: each pair is light first, dark second */
:root {
  color-scheme: light dark;
  --paper:  light-dark(#ffffff, oklch(0.22 0.02 260));
  --ink:    light-dark(#1f2937, oklch(0.93 0.01 260));
  --accent: light-dark(oklch(0.45 0.09 160), oklch(0.78 0.11 160));
  --notice: light-dark(oklch(0.48 0.17 25), oklch(0.76 0.12 25));
}
body          { background: var(--paper); color: var(--ink); }
.news p       { color: var(--ink); }
.card .notice { color: var(--notice); }
.join         { color: var(--accent); }`,
        notes: [
          '`color-scheme: light dark` says that the page supports both. `light-dark()` then picks the side that matches the reader.',
          'These rules replace the fixed colours of the second block. On the paper colour, ink, accent and notice have about 14.6, 7.1 and 7.1 to 1 in light, and about 14.0, 9.0 and 7.6 in dark.',
          'For browsers without `light-dark()`, set the light values as plain properties and change them in a `prefers-color-scheme: dark` media query.'
        ] }
    ],
    demos: [
      {
        title: 'Who wins? Let the browser decide',
        intro: 'These rules are really applied to a small page. Turn them on and off, and see which declaration the browser picks for the notice.',
        markup: `<div class="demo-controls cf-rules"></div><div class="demo-controls cf-flags"><label><input type="checkbox" class="cf-imp"> !important on .notice</label><label><input type="checkbox" class="cf-layer"> put #news p in @layer base</label></div>
          <div class="demo-stage"><div class="cf-host"></div></div><p class="demo-readout cf-read" aria-live="polite"></p>`,
        css: '.cf-rules label,.cf-flags label{flex-direction:row;align-items:center;gap:6px;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const rules = [['p', 'black', true], ['.card p', 'dimgray', true], ['#news p', 'navy', true], ['.notice', 'darkred', true], ['.card .notice', 'darkred', false]];
          const score = s => [(s.match(/#/g) || []).length, (s.match(/\./g) || []).length, s.split(/\s+/).filter(p => /^[a-z]/.test(p)).length];
          const boxes = rules.map(([sel, col, on]) => {
            const input = G.el('input', { type: 'checkbox', checked: on, 'data-rule': sel, onchange: () => draw() });
            G.put($('.cf-rules'), ...$('.cf-rules').childNodes, G.el('label', {}, input, ' ' + sel + ' { ' + col + ' }  ' + score(sel).join(',')));
            return input;
          });
          const shadow = $('.cf-host').attachShadow({ mode: 'open' }), style = G.el('style', {}), notice = G.el('p', { class: 'notice' }, 'Club night moves to Room 4.');
          G.put(shadow, style, G.el('div', { class: 'page' }, G.el('div', { id: 'news' }, G.el('div', { class: 'card' }, notice, G.el('p', {}, 'Bring your own clock.')))));
          function draw() {
            const imp = $('.cf-imp').checked, layer = $('.cf-layer').checked;
            const text = rules.map(([sel, col], i) => {
              if (!boxes[i].checked) return '';
              const bang = imp && sel === '.notice' ? ' !important' : '';
              const rule = sel + ' { color: ' + col + bang + '; --winner: "' + sel + '"' + bang + '; }';
              return layer && sel === '#news p' ? '@layer base { ' + rule + ' }' : rule;
            }).join('\n');
            style.textContent = '.page{background:#fff;color:#1f2937;padding:4px 14px;border-radius:8px;font:16px system-ui,sans-serif}\n' + text;
            const won = getComputedStyle(notice).getPropertyValue('--winner').trim().replace(/"/g, '');
            if (!won) { G.put($('.cf-read'), 'No rule applies to the notice. It inherits #1f2937 from the body.'); return; }
            const col = rules.find(r => r[0] === won)[1];
            const others = rules.filter((r, i) => boxes[i].checked && r[0] !== won);
            const why = imp && won === '.notice' ? '!important beats every normal declaration'
              : layer && won === '#news p' ? 'it is the only rule that applies'
              : layer && others.some(r => r[0] === '#news p') ? 'a rule outside all layers beats the layered #news p, and then specificity ' + score(won).join(',') + ' decides among the rest'
              : others.length ? 'its specificity ' + score(won).join(',') + ' is the highest' : 'it is the only rule that applies';
            G.put($('.cf-read'), 'Winner: ' + won + ', colour ' + col + ', because ' + why + '.');
          }
          $('.cf-imp').addEventListener('change', draw); $('.cf-layer').addEventListener('change', draw);
          draw();
        },
        read: 'At the start `#news p` wins. Untick it, and `.card p` wins with `0,1,1`, so `.notice` with `0,1,0` is still not enough. Tick `#news p` again and put it in a layer: it drops out of the fight although it has an id. Ticking `!important` on `.notice` beats everything here. The second paragraph changes with the `p` rules too.'
      },
      {
        title: 'What size is it really?',
        intro: 'Change the reader\'s default text size and see which sizes follow it.',
        markup: `<div class="demo-controls"><label>Reader's default size <select class="su-root"><option value="16">16px</option><option value="20">20px</option><option value="24">24px</option></select></label><label>Card font-size <select class="su-card"><option value="rem">1.25rem</option><option value="px">20px</option></select></label><label>List depth (0.8em) <select class="su-depth"><option>1</option><option>2</option><option>3</option></select></label></div>
          <div class="demo-stage"><p class="su-body">Body text, 1rem</p><p class="su-head">Card text</p><p class="su-item">Nested list item</p></div><p class="demo-readout su-read" aria-live="polite"></p>`,
        css: '.su-body,.su-head,.su-item{margin:6px 0;line-height:1.3}',
        js(root, G) {
          const $ = s => root.querySelector(s), fmt = n => Math.round(n * 100) / 100 + 'px';
          function draw() {
            const base = Number($('.su-root').value), card = $('.su-card').value === 'rem' ? 1.25 * base : 20;
            const item = card * Math.pow(0.8, Number($('.su-depth').value));
            $('.su-body').style.fontSize = base + 'px'; $('.su-head').style.fontSize = card + 'px'; $('.su-item').style.fontSize = item + 'px';
            G.put($('.su-read'), 'Body (1rem): ' + fmt(base) + '. Card text: ' + fmt(card) + '. Card padding (1em): ' + fmt(card) + '. List item: ' + fmt(item) + '.');
          }
          ['.su-root', '.su-card', '.su-depth'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'The sizes are calculated with the same rules as CSS and drawn in px. Set the default to 20px: with `1.25rem` the card grows to 25px, but with `20px` it stays at 20px while the body text grows to the same size. Then raise the list depth and watch `em` shrink the item again and again.'
      }
    ],
    mistakes: [
      { wrong: 'My rule is further down the file, so it wins.', right: 'Order is only the last question. Origin, importance, layers and specificity come first.' },
      { wrong: 'Ten classes are stronger than one id.', right: 'Specificity has separate columns. One id beats any number of classes.' },
      { wrong: 'I just add `!important`.', right: 'It starts a race that nobody wins. Lower the strong selector or use layers.' },
      { wrong: 'The order of names in `class="a b"` decides.', right: 'It does not. Only the order of rules in the style sheet counts.' },
      { wrong: 'All properties pass down to children.', right: 'Mostly text properties do. Margin, padding, border and width do not.' },
      { wrong: '`rem` and `em` are the same thing.', right: '`rem` follows the root size. `em` follows the element\'s own size and compounds when nested.' },
      { wrong: 'Dark mode just needs a dark background.', right: 'Text, links and notices need new colours too, and each pair needs its own contrast check.' }
    ],
    say: [
      'When two declarations clash, the browser follows the cascade. First origin and importance, then a style attribute, then cascade layers, then specificity, and only at the end the order in the file.',
      'Specificity is three numbers: ids, then classes with attributes and pseudo-classes, then elements. They are compared from the left, so one id beats many classes. A direct rule also beats an inherited value.',
      'For sizes I use rem for text so that the reader\'s settings work, em for spacing that should grow with the text, and px for thin lines. I set box-sizing to border-box so that widths include padding.',
      'For colour I keep tokens in custom properties, redefine them for dark mode, and check the contrast in both themes. When I have a conflict, I lower the stronger selector instead of adding !important.'
    ],
    follow: [
      ['What happens with two rules of equal specificity?', 'The one that appears later wins, counting in the order in which the style sheets are loaded. So moving a `<link>` can change the look of a page. I do not want to depend on that, so for groups of rules I use layers and state the order once.'],
      ['Does `!important` in your sheet always win?', 'No. An important declaration of the user or of the browser beats an important one of the author, and a running transition beats all of them. Among my own important declarations, the order of layers is turned round: the earliest layer wins.'],
      ['Why not write all sizes in px?', 'Because a reader\'s default text size is then ignored. Zoom still works, but people who set a larger default expect it to apply. `rem` costs nothing more. For borders and shadows `px` is fine.'],
      ['How is a custom property different from a variable in Sass?', 'A Sass variable is replaced when the style sheet is built, and the browser never sees it. A custom property exists in the page. It inherits, can differ from element to element, can change in a media query and can be set by script.'],
      ['What if `var()` gets a value that makes no sense?', 'If `--x` holds `20px` and you write `color: var(--x)`, the browser finds out late, when it computes the element. The declaration then acts like `unset`, not like the earlier rule. So an earlier declaration does not save you.']
    ],
    quiz: [
      ['Which wins for a paragraph: `#news p` or `.card .notice`?', '`#news p`. Its score is `1,0,1` against `0,2,0`, and the ids column is compared first.'],
      ['What is the specificity of `ul li.active a:hover`?', '`0,2,3`: the class `.active` and `:hover` give 2, and `ul`, `li` and `a` give 3.'],
      ['A `div` has `color: red` through an id. A rule `* { color: black; }` also exists. What colour is a paragraph inside the div?', 'Black. The `*` rule applies to the paragraph directly, and any direct rule beats an inherited value.'],
      ['A normal rule `.a { color: red; }` in no layer, and `#x { color: blue; }` in `@layer base`. An element matches both.', 'Red. For normal declarations, unlayered rules beat layered ones before specificity is asked.'],
      ['A box has `width: 200px`, `padding: 10px`, `border: 5px solid`, default sizing. How wide is it on screen?', '230px: 200 plus 10 and 10 of padding plus 5 and 5 of border.'],
      ['Root size is 16px. A parent has `font-size: 20px`. A child has `font-size: 2em; margin-top: 1em`. What is the margin?', '40px. The child\'s font is 2 times 20px, which is 40px, and in other properties `em` uses the element\'s own size.'],
      ['Why does a link keep its blue colour inside a red card?', 'The browser\'s style sheet gives links a colour directly, which beats inheritance. `a { color: inherit; }` changes that.']
    ],
    takeaways: [
      'The cascade asks: origin and importance, style attribute, layers, specificity, then order.',
      'Specificity is three numbers compared from the left, and `:where()` counts as zero.',
      'A direct rule, even a weak one, beats an inherited value.',
      'Text properties mostly inherit, and box properties mostly do not.',
      'Use `box-sizing: border-box` so that `width` includes padding and border.',
      'Use `rem` for text, `em` for spacing that follows it, `px` for thin lines.',
      'Keep colours in custom properties named by purpose, and check contrast in light and dark.',
      'Fix a conflict by lowering the stronger selector, not with `!important`.'
    ],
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
      ['MDN: CSS length units', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length'],
      ['MDN: oklch()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch'],
      ['MDN: light-dark()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark'],
      ['MDN: Using CSS custom properties', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties']
    ],
    portal: {
      good: [
        'The cascade asks origin and importance, then the style attribute, layers, specificity and order, and stops at the first answer.',
        'Keep selectors weak, size text in `rem`, keep colours in custom properties, and check contrast in both themes.'
      ],
      code: { lang: 'css', tags: ['css', 'cascade', 'specificity'], src: "@layer base, components;\n:root { color-scheme: light dark; --ink: light-dark(#1f2937, #e4e8ef); }\n*, *::before, *::after { box-sizing: border-box; }\n.news p { color: var(--ink); }" }
    }
  });
})();
