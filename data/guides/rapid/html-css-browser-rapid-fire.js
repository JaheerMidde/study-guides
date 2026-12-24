(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s0 = 'd-small d-text', M = 'd-mono d-small';
  // One numbered tag that marks where a question shows on the page.
  const N = (x, y, n, c) => `<rect class="${c}" x="${x}" y="${y}" width="30" height="22" rx="11"/>` + T(x + 15, y + 16, String(n), 'd-small d-bold d-mid');
  // One stepper frame: the HTML parser, the three downloads and the screen.
  const fr = (time, parser, pk, rows, screen, sk, mid = 'files') => `${T(20, 26, time, 'd-title')}
    ${T(130, 56, 'HTML parser', 'd-dim d-mid')}${B(16, 68, 228, 90, pk, ...parser)}
    ${T(375, 56, mid, 'd-dim d-mid')}${rows.map(([n, st, k], i) => B(268, 68 + i * 44, 214, 36, k, [n + ': ' + st, 'd-small'])).join('')}
    ${T(604, 56, 'screen', 'd-dim d-mid')}${B(506, 68, 198, 124, sk, ...screen)}`;
  const files = (css, count, prog) => [['programme.css', ...css], ['counter.js', ...count], ['programme.js', ...prog]];

  registerGuide('html-css-browser-rapid-fire', {
    schema: 2,
    id: 'html-css-browser-rapid-fire', track: 'rapid', order: 2, level: 'Easy',
    title: 'HTML, CSS and browser rapid-fire: 15 quick questions',
    concepts: ['html', 'css', 'browser', 'revision'],
    verified: '2026-12-25',
    goal: 'You will be able to answer fifteen common HTML, CSS and browser questions in two or three spoken sentences each, answer the small question that usually comes next, and hear the difference between a right answer and one that only sounds right. All fifteen answers can be seen on one small web page.',
    question: ['HTML, CSS and browser rapid-fire: fifteen quick questions.'],
    ask: [
      'What does the **doctype** do, and what makes an element **semantic**? What is `alt` for, and when is it a **button or a link**?',
      'What is the **box model**, how do `display: none`, `visibility: hidden` and `opacity: 0` differ, and what does `position` measure from?',
      'How does **specificity** work, why can `z-index: 9999` fail, and what are `px`, `em` and `rem`?',
      'What do **`defer` and `async`** do, what **blocks rendering**, what are reflow and repaint, where do you **store** things, and what is the **same-origin policy**?'
    ],
    plain: 'Somebody asks many small questions, one after another. Can you give a short, true answer to each one, and stop?',
    expects: [
      'That the **main point comes first**, in one sentence.',
      'That you add **one reason or one example**, and then stop.',
      'That your words are **exact**: "after the HTML is parsed" and not "later".',
      'That you can take **one step further** when they ask "and why?".',
      'That you say **"I am not sure"** when you are not, and how you would find out.'
    ],
    words: [
      ['Doctype', 'The first line of the page, `<!doctype html>`.'],
      ['Quirks mode', 'A way of drawing pages that copies very old browsers. A page without a doctype gets it.'],
      ['Semantic element', 'An element whose name says what the content is, such as `nav`, `main` or `button`.'],
      ['Accessible name', 'The words a screen reader says for an element, such as the label of a field.'],
      ['Focus', 'The place where key presses go at this moment.'],
      ['Box model', 'Every element is a box: content, padding, border and margin.'],
      ['Containing block', 'The box that a positioned element measures from.'],
      ['Specificity', 'The score of a selector, used when two rules set the same property.'],
      ['Stacking context', 'A group of layers. `z-index` compares elements inside one group.'],
      ['Parser', 'The part of the browser that reads the HTML from top to bottom.'],
      ['Render-blocking', 'A file the browser waits for before it shows anything.'],
      ['Reflow', 'Calculating sizes and positions again. Also called layout.'],
      ['Origin', 'Scheme, host and port together, such as `https://festival.example`.'],
      ['Cookie', 'A small piece of text that the browser stores and sends back with requests.']
    ],
    prereqs: [['html-basics', 'elements, attributes, links and images'], ['css-basics', 'selectors, the cascade and units'], ['page-load', 'what happens between the address and the picture']],
    analogy: {
      title: 'the steward at the street festival',
      paras: [
        'At a street theatre festival, visitors walk up to a steward with quick questions: "When is the next show?" "Is it off if it rains?" A good steward answers in one breath, with one useful detail. The visitor can ask more.',
        'A steward who explains the history of the square loses the queue. A steward who guesses sends people the wrong way. A rapid-fire round is the same. The interviewer has many questions and little time, and wants to know whether your directions are right.'
      ]
    },
    figures: [
      {
        id: 'page', viewBox: '0 0 720 400', title: 'One page, fifteen questions',
        desc: 'A sketch of the Saturday programme page of the Cobble Street Festival. It has a header with a Map link and a Days button, a days menu, a yellow banner about a changed time, a card for the show The Paper Whale with two images, a rain note and a Save show button, and an email form. Numbered tags 1 to 15 mark where each question can be seen.',
        caption: 'Every answer in this guide points at something on this **one page**.',
        svg: `${R(16, 14, 420, 372, 'f-none')}
          ${B(32, 26, 388, 28, 'f-grey', ['&lt;!doctype html&gt;', M])}${N(428, 29, 1, 'f-blue')}
          ${B(32, 62, 388, 34, 'f-cyan', ['header: Map (link)  Days (button)', s0])}${N(428, 68, 2, 'f-blue')}${N(462, 68, 4, 'f-blue')}
          ${B(32, 102, 388, 30, 'f-yellow', ['banner: Two Chairs moves to 13:30', s0])}${N(428, 106, 9, 'f-purple')}
          ${R(48, 140, 356, 180, 'f-none')}${B(64, 148, 154, 40, 'f-green', ['whale photo', s0])}${B(226, 148, 162, 40, 'f-grey', ['bunting (decor)', s0])}${N(428, 156, 3, 'f-blue')}
          ${T(64, 212, 'The Paper Whale, 15:30', 'd-bold')}${N(428, 196, 8, 'f-purple')}${N(462, 196, 10, 'f-purple')}
          ${B(64, 226, 324, 30, 'f-orange', ['rain note: Town Hall [button]', s0])}${N(428, 230, 6, 'f-orange')}
          ${B(250, 270, 138, 36, 'f-pink', ['Save show', 'd-bold'])}${N(428, 276, 5, 'f-orange')}${N(462, 276, 7, 'f-orange')}
          ${B(48, 332, 356, 40, 'f-grey', ['form: Email me changes [field]', s0])}${N(428, 341, 14, 'f-red')}${N(462, 341, 15, 'f-red')}
          ${T(520, 90, 'numbers:', 'd-bold')}${[['1 to 4', 'HTML', 'f-blue'], ['5 to 7', 'size and place', 'f-orange'], ['8 to 10', 'who wins', 'f-purple'], ['11 to 13', 'loading', 'f-green'], ['14, 15', 'storage, safety', 'f-red']].map(([a, b, k], i) => B(510, 104 + i * 44, 196, 36, k, [a + ': ' + b, 'd-small'])).join('')}
          ${N(510, 340, 11, 'f-green')}${N(544, 340, 12, 'f-green')}${N(578, 340, 13, 'f-green')}${T(510, 384, 'the files in the head', S)}`
      },
      {
        id: 'box', viewBox: '0 0 720 220', title: 'The same 300 px, two results',
        desc: 'Two bars drawn to scale for a card with width 300 pixels, 20 pixels of padding on each side and a 1 pixel border. With content-box the content is 300 and the whole box is 342 pixels wide. With border-box the whole box is 300 and the content is 258 pixels.',
        caption: 'Drawn to scale: **342 px** against **300 px**. Only `box-sizing` differs.',
        svg: `${T(20, 34, 'content-box (the default): width is the content', 'd-bold')}${R(20, 46, 1.6, 40, 'f-red')}${R(21.6, 46, 32, 40, 'f-yellow')}${R(53.6, 46, 480, 40, 'f-blue')}${R(533.6, 46, 32, 40, 'f-yellow')}${R(565.6, 46, 1.6, 40, 'f-red')}${T(293, 71, 'content 300', 'd-mid d-text')}${T(580, 71, '= 342 px', 'd-bold d-bad')}
          ${T(20, 128, 'border-box: width is the whole box', 'd-bold')}${R(20, 140, 1.6, 40, 'f-red')}${R(21.6, 140, 32, 40, 'f-yellow')}${R(53.6, 140, 412.8, 40, 'f-blue')}${R(466.4, 140, 32, 40, 'f-yellow')}${R(498.4, 140, 1.6, 40, 'f-red')}${T(260, 165, 'content 258', 'd-mid d-text')}${T(580, 165, '= 300 px', 'd-bold d-good')}
          ${T(20, 208, 'yellow: padding 20 px on each side. The thin outer edge: border 1 px.', S)}`
      },
      {
        id: 'hide', viewBox: '0 0 720 262', title: 'Three ways to make the rain note disappear',
        desc: 'Three rows. With display none the note leaves no gap, its button cannot get focus and screen readers do not get it. With visibility hidden an empty gap stays, the button cannot get focus and screen readers do not get it. With opacity 0 an empty-looking gap stays, but the button can still get focus and be clicked, and screen readers still get it.',
        caption: '**Looks the same, behaves differently.** Only `opacity: 0` leaves a working button that nobody can see.',
        svg: `${[['display: none', 'no gap', 'no', 'no'], ['visibility: hidden', 'gap stays', 'no', 'no'], ['opacity: 0', 'gap stays', 'yes!', 'yes']].map(([n, gap, f, sr], i) => { const y = 40 + i * 72, k = i === 2 ? 'f-red' : 'f-grey'; return `${T(16, y + 35, n, 'd-mono d-bold')}${B(206, y, 180, 58, i === 0 ? 'f-none d-dash' : 'f-none d-dash', [gap, S])}${B(404, y, 144, 58, k, ['focus: ' + f, 'd-small'])}${B(564, y, 142, 58, k, ['read aloud: ' + sr, 'd-small'])}`; }).join('')}${T(296, 24, 'place on the page', 'd-dim d-mid')}${T(476, 24, 'keyboard', 'd-dim d-mid')}${T(635, 24, 'screen reader', 'd-dim d-mid')}`
      },
      {
        id: 'stack', viewBox: '0 0 720 300', title: 'Why 9999 loses to 2',
        desc: 'Two stacking contexts in the page. The header has z-index 1 and contains the days menu with z-index 9999. The banner has z-index 2. The page compares 1 with 2 first, so the banner is drawn above the header and everything in it. Raising the header to 3 puts the menu on top.',
        caption: 'The page compares the **groups** first. The 9999 counts only inside the header.',
        svg: `${T(160, 24, 'as written', 'd-title d-mid')}${R(16, 40, 290, 130, 'f-blue')}${T(30, 64, 'header  z-index: 1', M)}${B(48, 90, 230, 60, 'f-none', ['menu  z-index: 9999', M], ['only inside the header', S])}${B(16, 190, 290, 46, 'f-yellow', ['banner  z-index: 2', M])}${T(160, 264, '2 is above 1: banner on top', 'd-bad d-mid')}
          ${L('M360 20 V285')}${T(560, 24, 'header raised', 'd-title d-mid')}${B(416, 40, 290, 46, 'f-yellow', ['banner  z-index: 2', M])}${R(416, 106, 290, 130, 'f-blue')}${T(430, 130, 'header  z-index: 3', M)}${B(448, 156, 230, 60, 'f-none', ['menu  z-index: 9999', M])}${T(560, 264, '3 is above 2: menu on top', 'd-good d-mid')}
          ${T(16, 290, 'drawn from front (top of the picture) to back', S)}`
      },
      {
        id: 'load', viewBox: '0 0 720 290', title: 'The load of the programme page, to scale',
        desc: 'A time line drawn to scale from a test with set delays. programme.css arrives after 300 ms, counter.js, an async script, after 200 ms, and programme.js, a deferred script, after 600 ms. counter.js runs at 200 ms, the first paint is at about 320 ms, programme.js runs at 600 ms and DOMContentLoaded follows at about 610 ms.',
        caption: 'The page is **visible before the deferred script** has arrived. The delays were set by the test server.',
        svg: `${[['programme.css', 300, 'f-purple'], ['counter.js (async)', 200, 'f-orange'], ['programme.js (defer)', 600, 'f-green']].map(([n, t, k], i) => { const y = 40 + i * 48; return `${T(12, y + 22, n, s0)}${R(180, y, t * 0.8, 32, k)}${T(188, y + 21, t + ' ms', 'd-small d-text')}`; }).join('')}
          ${L('M340 82 V188', ' d-dash')}${L('M340 212 V214', ' d-dash')}${L('M436 40 V236', ' d-dash')}${L('M660 130 V188', ' d-dash')}${L('M660 214 V236', ' d-dash')}
          ${T(340, 228, 'counter.js runs', s0 + ' d-mid')}${T(436, 250, 'first paint ≈ 320', s0 + ' d-mid')}${T(664, 250, 'defer runs', s0 + ' d-end')}${T(664, 270, 'then DOMContentLoaded', s0 + ' d-end')}
          ${L('M180 190 H690')}${[0, 200, 400, 600].map(t => T(180 + t * 0.8, 207, String(t), S + ' d-mid')).join('')}${T(690, 24, 'milliseconds', S + ' d-end')}`
      }
    ],
    steppers: [{
      id: 'loadsteps', viewBox: '0 0 720 210', title: 'The programme page loads',
      desc: 'Seven frames showing the parser, the three files and the screen: the HTML starts to arrive, the stylesheet is found, the two scripts are found, the async script runs, the styles arrive and the page is painted, the deferred script runs, and finally a click changes one button.',
      svg: `<g class="step-frame" data-caption="Step 1: the HTML arrives and the parser starts at the top. The first line is the doctype, so the page will use standards mode. The screen is still empty.">${fr('start', [['reads the doctype', 'd-text']], 'f-blue', files(['not seen', 'f-grey'], ['not seen', 'f-grey'], ['not seen', 'f-grey']), [['empty', S]], 'f-none')}</g>
        <g class="step-frame" data-caption="Step 2: the parser finds the stylesheet link. The browser asks for the file and goes on reading, but it will not paint until the CSS is here.">${fr('head', [['goes on reading', 'd-text']], 'f-blue', files(['asked for', 'f-yellow'], ['not seen', 'f-grey'], ['not seen', 'f-grey']), [['empty', S], ['waits for CSS', S]], 'f-none')}</g>
        <g class="step-frame" data-caption="Step 3: the parser finds two scripts. One has defer and one has async, so neither stops the parser. Both are asked for.">${fr('head', [['goes on reading', 'd-text']], 'f-blue', files(['asked for', 'f-yellow'], ['asked for', 'f-yellow'], ['asked for', 'f-yellow']), [['empty', S]], 'f-none')}</g>
        <g class="step-frame" data-caption="Step 4: at 200 ms counter.js arrives and runs at once. In this small page the HTML had already been read. In a large page the parser would pause while the script runs.">${fr('200 ms', [['HTML all read', 'd-text']], 'f-grey', files(['asked for', 'f-yellow'], ['runs', 'f-orange'], ['asked for', 'f-yellow']), [['empty', S], ['waits for CSS', S]], 'f-none')}</g>
        <g class="step-frame" data-caption="Step 5: at 300 ms the CSS arrives. The browser calculates styles and layout and paints, at about 320 ms. programme.js is not here yet.">${fr('about 320 ms', [['HTML all read', 'd-text']], 'f-grey', files(['here', 'f-green'], ['done', 'f-green'], ['asked for', 'f-yellow']), [['programme visible', 'd-text'], ['Save not working yet', 'd-small d-warn']], 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 6: at 600 ms programme.js arrives. The HTML is parsed, so it runs, and after it the DOMContentLoaded event fires. The Save show button now works.">${fr('about 610 ms', [['DOMContentLoaded', 'd-text']], 'f-green', files(['here', 'f-green'], ['done', 'f-green'], ['done', 'f-green']), [['programme visible', 'd-text'], ['Save works', 'd-small d-good']], 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 7: a visitor presses Save show. The script changes an attribute and stores one value in localStorage. Only what the change touches has to be styled and drawn again.">${fr('later: a click', [['finished', S]], 'f-grey', [['aria-pressed', 'true', 'f-green'], ['localStorage', 'paper-whale', 'f-green'], ['server', 'not asked', 'f-grey']], [['button shows saved', 'd-small d-text']], 'f-blue', 'what changes')}</g>`
    }],
    bigPicture: [
      'The fifteen questions look unrelated. On one page they are not. A browser receives the programme of the **Cobble Street Festival**, reads it, styles it, paints it and stores a few values.',
      { figure: 'page' },
      'When your mind goes empty, picture the page and find the place where the question shows.'
    ],
    stepsIntro: [
      'The page has one show card for **The Paper Whale**, at 15:30 in the Old Yard, in a list that also has The Tall Gardener at 11:00 and Two Chairs at 13:00. A banner says that Two Chairs moves to 13:30. Each question below has three parts: what to **say**, the question that **comes next**, and what a **wrong answer** sounds like.'
    ],
    steps: [
      {
        title: 'learn the shape of a quick answer',
        body: [
          'A rapid-fire round tests whether the basics are ready without searching. Each answer should take about twenty seconds. The shape never changes: point, reason, silence.',
          { table: { title: 'The shape, on one example', head: ['Part', 'What you say'], rows: [['Point', '"A link goes somewhere, a button does something."'], ['Reason or example', '"So Map is a link and Save show is a button."'], ['Stop', 'You wait. The interviewer chooses what comes next.']] } },
          'Do not fill the silence. A long answer to question two takes the time of question nine.',
          'If you do not know, say what you do know and how you would check: "I am not sure. I would look it up on MDN."'
        ]
      },
      {
        title: 'HTML, questions 1 to 4',
        body: [
          { h3: '1. What does the doctype do?' },
          '**Say:** "It tells the browser to draw the page in standards mode. Without it the browser uses quirks mode, which copies old behaviour, so some CSS works differently."',
          '**Comes next:** *How can you see the mode?* `document.compatMode` gives `CSS1Compat` with the doctype and `BackCompat` without it. In a test, `style="width:100"` with no unit made a box 100 px wide in quirks mode, and was ignored in standards mode.',
          '**Wrong sounds like:** "It loads HTML5, and without it the page does not work." Nothing is loaded, and the page still shows. See "HTML basics".',
          { h3: '2. What is semantic HTML?' },
          '**Say:** "I choose the element that says what the content is, such as `nav`, `main` or `button`. The browser then knows the role, so screen reader users can jump between parts, and buttons work from the keyboard."',
          '**Comes next:** *When is a `div` right?* When the box is only there for layout or styling and means nothing. A `div` is not a mistake by itself.',
          '**Wrong sounds like:** "It means using HTML5 tags, for search engines." It misses the people who use the page. See "Semantic HTML5 landmarks, and button vs clickable div".',
          { h3: '3. What is `alt` text for?' },
          '**Say:** "It is the text that stands in for an image: a screen reader reads it, and it shows if the image fails. It says what the image does in that place. Decoration gets an empty `alt`, so that it is skipped."',
          '**Comes next:** *What if `alt` is missing?* Then the image is not marked as decoration, and some screen readers may read the file name. On the page the whale photo has words, and the bunting has `alt=""`.',
          'A close cousin of this question is *how do you name a form field?* With a `label` whose `for` matches the `id` of the field. The label gives the field its accessible name, and clicking it puts focus in the field. A placeholder is not a label, because it disappears when you type.',
          '**Wrong sounds like:** "Every image needs a long description with keywords." A decorative line described aloud is noise. See "Accessibility: pages everyone can use".',
          { h3: '4. Button or link?' },
          '**Say:** "A link goes to an address, and a button does something here. Map is a link, Save show is a button. Enter follows a link, and Enter or Space presses a button."',
          '**Comes next:** *Why not a `div` with `onclick`?* It cannot get focus by keyboard, Enter and Space do nothing, and nothing says it is a button. Also, a `button` inside a form **submits** the form unless it has `type="button"`.',
          '**Wrong sounds like:** "They are the same, I style them as I need." Looks are not behaviour.'
        ]
      },
      {
        title: 'CSS size and place, questions 5 to 7',
        body: [
          { h3: '5. What is the box model?' },
          '**Say:** "Each element is a box: content, padding, border, then margin. By default `width` sets only the content. With `box-sizing: border-box` it includes padding and border."',
          { figure: 'box' },
          '**Comes next:** *What happens to two margins that meet?* Vertical margins of blocks in normal flow **collapse**: 30 px below one and 20 px above the next give a gap of 30 px, not 50. In flex and grid containers they do not collapse.',
          '**Wrong sounds like:** "With `border-box` the width includes the margin too." Margin is always outside. See "Box model: content-box vs border-box".',
          { h3: '6. `display: none`, `visibility: hidden`, `opacity: 0`?' },
          '**Say:** "`display: none` removes the box, so there is no gap. `visibility: hidden` keeps the gap but the content cannot be focused or read. `opacity: 0` only makes it see-through: it can still be focused, clicked and read aloud."',
          { figure: 'hide' },
          '**Comes next:** *Can a child show itself again?* Only with `visibility`: a child with `visibility: visible` appears inside a hidden parent. It cannot undo `display: none` or `opacity: 0` of a parent.',
          '**Wrong sounds like:** "They all hide it, so I pick any." The invisible "Map of the hall" button of the rain note would still catch a tap with `opacity: 0`.',
          { h3: '7. What does `position` do?' },
          '**Say:** "`static` is the normal place. `relative` shifts from that place and keeps the gap. `absolute` leaves the flow and measures from the nearest positioned ancestor, `fixed` from the window, and `sticky` scrolls until a limit and then stays."',
          '**Comes next:** *Is it always the positioned ancestor?* An ancestor with `transform` or `filter` also becomes the containing block, even for `fixed` children. And `sticky` stays only inside its parent.',
          'A related favourite is *how do you centre a box?* On the parent, `display: grid` with `place-items: center`, or `display: flex` with `justify-content: center` and `align-items: center`. For a block with a set width, `margin-inline: auto` centres it sideways only.',
          '**Wrong sounds like:** "`absolute` measures from the parent." Only if the parent is positioned. See "CSS layout: normal flow, position, Flexbox and Grid" and "Flexbox vs Grid, and how to centre anything".'
        ]
      },
      {
        title: 'CSS who wins, questions 8 to 10',
        body: [
          { h3: '8. How does specificity work?' },
          '**Say:** "A selector is scored in three columns: ids, then classes, attributes and pseudo-classes, then elements. The columns are compared from the left, and on a tie the later rule wins. So one id beats any number of classes."',
          '**Comes next:** *`:is()`, `:where()` and layers?* `:is()` counts as its most specific argument, and `:where()` counts as zero. Cascade layers are compared **before** specificity: a later layer beats an earlier one, and styles outside any layer beat all layers. With `!important` this order turns round.',
          { table: { title: 'What is compared first', head: ['Order', 'Question'], rows: [['1', 'Where does the rule come from, and is it `!important`?'], ['2', 'Is it written in a `style` attribute?'], ['3', 'Which cascade layer is it in?'], ['4', 'What is its specificity?'], ['5', 'Which rule comes later?']], note: 'This is a short form of the cascade that is enough for an interview.' } },
          '**Wrong sounds like:** "An id is 100 points and a class 10, so eleven classes beat an id." The columns never carry over. See "How CSS specificity is calculated" and "Why is my CSS rule not applying?".',
          { h3: '9. Why does `z-index: 9999` not work?' },
          '**Say:** "`z-index` only compares elements in the same stacking context. If a parent forms a group that sits below something else, no number inside the group can get out. I fix the parent, not the child."',
          { figure: 'stack' },
          '**Comes next:** *What creates a stacking context?* A positioned element with a `z-index` other than `auto`, any `fixed` or `sticky` element, `opacity` below 1, `transform`, `filter`, `isolation: isolate`, and a flex or grid item with a `z-index`.',
          '**Wrong sounds like:** "I would use 999999 or add `!important`." A bigger number stays inside the same group. See the guide about `z-index` and stacking contexts.',
          { h3: '10. `px`, `em` or `rem`?' },
          '**Say:** "`px` is a fixed CSS pixel. `em` follows the font size of the element, and on `font-size` itself that of the parent. `rem` follows the root font size, so it follows the reader\'s browser setting."',
          '**Comes next:** *Show me.* With a default size of 24 px set in the browser, the heading at `1.25rem` became 30 px, and a text at `20px` stayed 20. Two nested boxes with `1.5em` multiply: the inner one is 2.25 times its starting size.',
          '**Wrong sounds like:** "`px` cannot be zoomed." Page zoom enlarges `px` too. It is the **font size setting** that `px` ignores. See "CSS basics".'
        ]
      },
      {
        title: 'browser loading, questions 11 to 13',
        body: [
          { stepper: 'loadsteps' },
          { h3: '11. What do `defer` and `async` do?' },
          '**Say:** "Both download the script while the parser goes on. `defer` runs it after the HTML is parsed, in the order of the page. `async` runs it as soon as it arrives, in any order."',
          '**Comes next:** *And modules?* A `type="module"` script is deferred by default. In the test, the deferred scripts and a module ran in page order although the first one arrived last. All of them ran before `DOMContentLoaded`, and `async` may run before or after it.',
          '**Wrong sounds like:** "`defer` runs after the page has loaded." The `load` event waits for images too. `defer` does not.',
          { h3: '12. What blocks rendering?' },
          '**Say:** "A stylesheet in the head: the browser does not paint before it has it, so nobody sees an unstyled page. A plain script in the head stops the parser, so the content after it cannot be shown either."',
          { figure: 'load' },
          '**Comes next:** *Does all CSS block?* No. A stylesheet whose `media` does not match, such as `media="print"` on a screen, does not block the first paint. And a script that follows a stylesheet waits for it, because the script may read styles.',
          '**Wrong sounds like:** "CSS is loaded in parallel, so it does not block." It downloads in parallel **and** it blocks painting. See "How does a browser load a page?" and "Walk through the critical rendering path from URL to pixels".',
          { h3: '13. What are reflow and repaint?' },
          '**Say:** "Reflow calculates sizes and positions again. Repaint draws pixels again without a new layout. Changing a width causes both, changing a background colour only repaints, and `transform` and `opacity` can usually be animated without either."',
          '**Comes next:** *What is a forced reflow?* Reading a size, such as `offsetWidth`, right after changing a style makes the browser calculate the layout at once. Doing this in a loop is called layout thrashing.',
          'In the test, only the first change from no transform to a transform counted a layout.',
          '**Wrong sounds like:** "Repaint is the expensive one." Usually reflow costs more, because it may move many boxes. See the guide about reflow, repaint and compositing.'
        ]
      },
      {
        title: 'storage and safety, questions 14 and 15',
        body: [
          { h3: '14. Cookies, `localStorage` or `sessionStorage`?' },
          '**Say:** "A cookie is small and goes to the server with requests. `localStorage` stays in the browser until it is removed. `sessionStorage` belongs to one tab and ends when the tab closes. A login session goes in an `HttpOnly` cookie."',
          { table: { title: 'On the festival site', head: ['Value', 'Place', 'Why'], rows: [['Saved shows', '`localStorage`', 'still there tomorrow, server does not need it'], ['Day you are looking at', '`sessionStorage`', 'two tabs can show two days'], ['Volunteer login', 'cookie with `HttpOnly`, `Secure`, `SameSite`', 'the server needs it, scripts must not read it']], note: 'A cookie holds about 4 KB, and web storage about 5 MiB for each origin and type.' } },
          '**Comes next:** *Does `HttpOnly` stop attacks?* It stops scripts from **reading** the cookie. An injected script can still send requests from the page, and the browser attaches the cookie. Also, a reload keeps `sessionStorage`, and cookies are not separated by port, while web storage is.',
          '**Wrong sounds like:** "`localStorage` is safe because only my site can read it." Every script that runs on your page can, including a harmful one. Read "Cookies, localStorage, sessionStorage and IndexedDB" and "Where to store auth tokens".',
          { h3: '15. What is the same-origin policy?' },
          '**Say:** "An origin is scheme, host and port. A script may not freely read data from another origin. The other server can allow it with CORS headers."',
          '**Comes next:** *Does CORS protect the server?* Not by itself. In the test, the page asked a second server without the allowing header. The server **received** the request, and only the reading in the page failed with a `TypeError`. A server still needs its own checks. Before some requests, such as one with a custom header, the browser first sends a preflight question with `OPTIONS`.',
          '**Wrong sounds like:** "CORS blocks other people from calling my API." A program outside a browser ignores it. See "Same-origin policy and CORS".'
        ]
      },
      {
        title: 'practise out loud, with a clock',
        body: [
          'Reading an answer feels like knowing it. Saying it shows whether you do. Use the drill below: read the question, answer aloud, then open the short answer and mark yourself honestly.',
          'First answer all fifteen and mark the shaky ones. Read the full guide for each marked topic, and try again a day later.',
          'Learn the reason behind each answer and not the sentences.'
        ]
      }
    ],
    staffIntro: 'A senior answer is not longer. It adds the one consequence that matters in real work.',
    staffPoints: [
      { title: 'Connect each fact to an effect', body: [
        'For `defer`, say that the first view appears sooner and that the Save button works only a little later, so it should look right before that. For `alt`, say who is hurt if it is wrong. One sentence of effect shows that you have met the problem.'
      ] },
      { title: 'Know where the simple rule ends', body: [
        'The specificity rule has layers above it. `position: fixed` has the transform exception. CORS has preflight. You do not need every exception, but you should not say "always" where there is one.',
        { callout: { kind: 'warn', paras: ['Say "usually" when the thing is usual and "always" only when the specification says so. In a fast round an interviewer often tests exactly the word "always".'] } }
      ] },
      { title: 'Using the round as an interviewer', body: [
        'If you ask these questions yourself, use them to find where to go deeper, and do not score memory.'
      ] },
      { title: 'Saying "I do not know" well', body: [
        'Give your best guess and mark it as a guess: "I think `filter` also creates a stacking context, but I would check." A confident wrong answer costs more trust than a marked guess.'
      ] }
    ],
    walks: [
      { label: 'index.html: the Saturday programme (shortened)', lang: 'html',
        code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cobble Street Festival: Saturday</title>
  <link rel="stylesheet" href="programme.css">
  <script src="programme.js" defer></script>
  <script src="counter.js" async></script>
</head>
<body>
  <header class="top">
    <nav><a href="map.html">Map</a> <button type="button" class="days">Days</button></nav>
    <ul class="menu"><li>Saturday</li><li>Sunday</li></ul>
  </header>
  <p class="banner">Today: Two Chairs moves to 13:30</p>
  <main>
    <h1>Saturday programme</h1>
    <article class="card">
      <img src="whale.jpg" alt="A paper whale carried above the crowd" width="256" height="144">
      <img src="bunting.svg" alt="" width="256" height="16">
      <h2>The Paper Whale</h2>
      <p>15:30, Old Yard</p>
      <p class="rain">If it rains: Town Hall <button type="button">Map of the hall</button></p>
      <button type="button" class="star">Save show</button>
    </article>
    <form action="/subscribe" method="post">
      <label for="email">Email me changes</label>
      <input id="email" name="email" type="email">
      <button>Send</button>
    </form>
  </main>
</body>
</html>`,
        notes: [
          'Line 1 is question 1. `header`, `nav`, `main` and `article` are question 2. The two `img` elements are question 3, and the link and buttons are question 4.',
          'The Send button has no `type`, so it submits the form, which is what we want there. The other buttons say `type="button"`.',
          '`width` and `height` on images let the browser keep room before the pictures arrive.',
          'The other two shows are left out to keep the file short. `programme.js` only toggles `aria-pressed` on Save show and remembers it in `localStorage`.'
        ] },
      { label: 'programme.css: size, place and layers', lang: 'css',
        code: `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: sans-serif; }

/* The card: 300px is the whole width, padding and border included. */
.card { position: relative; width: 300px; padding: 20px 20px 72px; border: 1px solid; }
.card h2 { font-size: 1.25rem; }
.card img { max-width: 100%; }
.star { position: absolute; right: 1rem; bottom: 1rem; }

/* The days menu under the header. */
.top { position: relative; z-index: 1; height: 40px; }
.menu { position: absolute; top: 30px; left: 0; z-index: 9999; margin: 0; background: white; }
.banner { position: relative; z-index: 2; margin: 0; height: 40px; background: gold; }`,
        notes: [
          '`.star` measures from `.card`, because `.card` is `position: relative`. The extra bottom padding keeps the text clear of the button.',
          'The last three rules contain the classic bug: `.menu` has 9999, yet the banner covers it.',
          'The fix is one number: give `.top` a `z-index` above the banner, such as 3, or remove its `z-index`.',
          '`1.25rem` is 20 px at the usual root size of 16 px.'
        ] },
      { label: 'checks.js: paste into the console and predict first', lang: 'js',
        code: `// Paste into the console of the programme page.
const $ = s => document.querySelector(s);
const tidy = () => ['.rain', '.top'].forEach(s => $(s).removeAttribute('style'));
console.log('mode', document.compatMode);
console.log('card width', $('.card').offsetWidth);
console.log('heading', getComputedStyle($('.card h2')).fontSize);

for (const [name, value] of [['display', 'none'], ['visibility', 'hidden'], ['opacity', '0']]) {
  const note = $('.rain'), button = note.querySelector('button');
  note.style[name] = value;
  button.focus();
  console.log(\`\${name}: \${value} | height \${Math.round(note.offsetHeight)} | focus \${document.activeElement === button}\`);
  button.blur();
  tidy();
}

const menu = $('.menu').getBoundingClientRect();
const onTop = () => document.elementFromPoint(menu.left + 45, menu.top + 25).closest('.menu, .banner').className;
window.scrollTo(0, 0);
console.log('header z-index 1, on top:', onTop());
$('.top').style.zIndex = 3;
console.log('header z-index 3, on top:', onTop());
tidy();`,
        notes: [
          'Run in headless Chrome on the page above, it printed `mode CSS1Compat`, `card width 300`, `heading 20px`.',
          'Then `display: none | height 0 | focus false`, `visibility: hidden | height 21 | focus false` and `opacity: 0 | height 21 | focus true`. The height 21 depends on the fonts.',
          'Then `header z-index 1, on top: banner` and `header z-index 3, on top: menu`.',
          'Say your prediction for each line before you run it. A wrong prediction tells you which question to study.'
        ] },
      { label: 'answers.txt: the fifteen in one breath each', lang: 'text',
        code: `1  doctype     standards mode, else quirks
2  semantic    the element says what it is
3  alt         text for the image; empty = decoration
4  link/button goes somewhere / does something
5  box         content, padding, border, margin
6  hide        no box / empty gap / see-through but live
7  position    what it measures from
8  specificity ids, classes, elements; then order
9  z-index     only inside its own stacking context
10 units       px fixed, em own size, rem root size
11 scripts     defer in order after parsing; async at once
12 blocking    CSS blocks paint, plain script blocks parser
13 reflow      layout again; repaint is drawing only
14 storage     cookie travels; local stays; session per tab
15 origin      scheme + host + port; CORS allows reading`,
        notes: [
          'This is a memory aid, not an answer. In the interview make a full sentence.',
          'Cover the right column and speak each line from the number and the word.',
          'Where a line feels thin, open the full guide for that topic.'
        ] }
    ],
    demos: [
      {
        title: 'Fifteen-question drill',
        intro: 'Read the question, answer it aloud, then show the short answer and mark yourself. The timer gives 20 seconds as a guide and never stops you.',
        markup: `<div class="dr-box"><p class="dr-q" aria-live="polite">Press Start when you are ready.</p><div aria-live="polite"><p class="dr-a"></p></div><p class="dr-time"></p><div class="demo-controls"><button type="button" class="dr-start">Start</button><button type="button" class="dr-show" hidden>Show answer</button><button type="button" class="dr-yes" hidden>I knew it</button><button type="button" class="dr-no" hidden>Not yet</button></div></div><p class="demo-readout dr-read" aria-live="polite">Known: 0. Not yet: 0.</p>`,
        css: '.dr-box [hidden]{display:none!important}.dr-q{font-weight:700;font-size:1.1em}.dr-time{font-variant-numeric:tabular-nums;opacity:.8}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const list = [
            ['What does the doctype do?', 'Standards mode. Without it, quirks mode.'],
            ['What is semantic HTML?', 'Elements that say what the content is, so that roles and keyboard support come with them.'],
            ['What is alt text for?', 'Text in place of the image. Empty for decoration.'],
            ['Button or link?', 'A link goes somewhere, a button does something.'],
            ['What is the box model?', 'Content, padding, border, margin. border-box includes padding and border in the width.'],
            ['display none, visibility hidden, opacity 0?', 'No box; gap but not focusable; see-through but still focusable and read.'],
            ['What does position do?', 'static, relative, absolute (nearest positioned ancestor), fixed (window), sticky.'],
            ['How does specificity work?', 'Ids, then classes, then elements. A tie goes to the later rule.'],
            ['Why does z-index 9999 fail?', 'It only counts inside its stacking context. Raise the parent.'],
            ['px, em or rem?', 'Fixed, the element\'s own font size, the root font size.'],
            ['What do defer and async do?', 'Both download while parsing. defer runs after parsing in order; async runs on arrival.'],
            ['What blocks rendering?', 'Stylesheets in the head. A plain script stops the parser.'],
            ['Reflow and repaint?', 'New sizes and positions; drawing pixels again.'],
            ['Cookies, localStorage, sessionStorage?', 'Cookie goes to the server; local stays; session ends with the tab.'],
            ['What is the same-origin policy?', 'Scripts cannot freely read another origin (scheme, host, port). CORS allows it.']
          ];
          let i = 0, known = 0, unknown = [], started = 0, asked = 0, timer = null;
          const q = $('.dr-q'), a = $('.dr-a'), time = $('.dr-time'), read = $('.dr-read');
          const show = (sel, on) => { $(sel).hidden = !on; };
          const stop = () => { clearInterval(timer); timer = null; };
          const tick = () => {
            if (!root.isConnected) return stop();
            const left = Math.ceil(20 - (Date.now() - asked) / 1000);
            G.put(time, left > 0 ? left + ' s left' : 'Time is up. Finish your sentence.');
          };
          const count = () => G.put(read, 'Known: ' + known + '. Not yet: ' + unknown.length + '.');
          function ask() {
            G.put(q, 'Question ' + (i + 1) + ' of ' + list.length + ': ' + list[i][0]);
            G.put(a, '');
            asked = Date.now(); stop(); timer = setInterval(tick, 250); tick();
            show('.dr-show', true); show('.dr-yes', false); show('.dr-no', false);
            $('.dr-show').focus();
          }
          function mark(ok) {
            if (ok) known++; else unknown.push(i + 1);
            count(); i++;
            if (i < list.length) return ask();
            stop();
            G.put(q, 'Done in ' + Math.round((Date.now() - started) / 1000) + ' seconds. ' + (unknown.length ? 'Study questions ' + unknown.join(', ') + '.' : 'All marked as known.'));
            G.put(a, ''); G.put(time, '');
            show('.dr-show', false); show('.dr-yes', false); show('.dr-no', false);
            G.put($('.dr-start'), 'Start again'); show('.dr-start', true); $('.dr-start').focus();
          }
          $('.dr-start').addEventListener('click', () => { i = 0; known = 0; unknown = []; started = Date.now(); count(); show('.dr-start', false); ask(); });
          $('.dr-show').addEventListener('click', () => { stop(); G.put(a, list[i][1]); G.put(time, 'Now mark yourself.'); show('.dr-show', false); show('.dr-yes', true); show('.dr-no', true); $('.dr-yes').focus(); });
          $('.dr-yes').addEventListener('click', () => mark(true));
          $('.dr-no').addEventListener('click', () => mark(false));
        },
        read: 'Start shows question 1 and moves the keyboard focus to Show answer. After the answer you mark "I knew it" or "Not yet", and at the end the numbers of the unsure questions are listed. Nothing is saved.'
      },
      {
        title: 'The festival page with two switches',
        intro: 'A small copy of the programme page. Switch how the rain note is hidden, and give the header another z-index.',
        markup: `<div class="demo-controls"><label>Rain note <select class="fp-hide"><option value="">shown</option><option value="display">display: none</option><option value="visibility">visibility: hidden</option><option value="opacity">opacity: 0</option></select></label><label>Header z-index <select class="fp-z"><option value="1">1</option><option value="3">3</option></select></label><button type="button" class="fp-try">Try to focus the hall button</button></div>
          <div class="demo-stage fp-stage"><div class="fp-head">Map and days<div class="fp-menu">menu (z-index 9999): Saturday, Sunday</div></div><div class="fp-banner">banner (z-index 2): Two Chairs moves to 13:30</div><div class="fp-card"><b>The Paper Whale</b><div class="fp-rain">If it rains: Town Hall <button type="button" class="fp-hall">Map of the hall</button></div><div class="fp-next">Next line of the card</div></div></div><p class="demo-readout fp-read" aria-live="polite"></p>`,
        css: '.fp-stage{isolation:isolate;text-align:left}.fp-head{position:relative;z-index:1;height:34px;border:1px solid #64748b;padding:4px 8px}.fp-menu{position:absolute;top:30px;left:8px;z-index:9999;background:#1e3a5f;color:#fff;padding:4px 10px;width:max-content;max-width:90%}.fp-banner{position:relative;z-index:2;background:#facc15;color:#111827;padding:8px;min-height:40px}.fp-card{border:1px solid #64748b;padding:12px;margin-top:8px}.fp-rain{margin:8px 0}:root[data-theme="light"] .fp-menu{background:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const rain = $('.fp-rain'), hall = $('.fp-hall'), head = $('.fp-head'), read = $('.fp-read');
          let focusNote = '';
          function state() {
            const h = $('.fp-hide').value, z = Number($('.fp-z').value);
            const gap = h === 'display' ? 'leaves no gap' : h === '' ? 'is visible' : 'keeps its gap';
            const sr = h === 'display' || h === 'visibility' ? 'Screen readers do not get it.' : h === 'opacity' ? 'Screen readers still get it.' : 'Screen readers get it.';
            G.put(read, 'The rain note ' + gap + '. ' + sr + ' Top of the overlap: ' + (z > 2 ? 'the menu.' : 'the banner.') + (focusNote ? ' ' + focusNote : ''));
          }
          function apply() {
            const h = $('.fp-hide').value;
            rain.style.display = h === 'display' ? 'none' : '';
            rain.style.visibility = h === 'visibility' ? 'hidden' : '';
            rain.style.opacity = h === 'opacity' ? '0' : '';
            head.style.zIndex = $('.fp-z').value;
            focusNote = ''; state();
          }
          $('.fp-hide').addEventListener('change', apply);
          $('.fp-z').addEventListener('change', apply);
          $('.fp-try').addEventListener('click', () => {
            hall.focus();
            const got = document.activeElement === hall;
            focusNote = got ? 'The hall button took the focus.' : 'The hall button could not take the focus.';
            $('.fp-try').focus(); state();
          });
          apply();
        },
        read: 'With display none the next line moves up. With visibility hidden and opacity 0 the gap stays, but only with opacity 0 does the focus test succeed. The menu is covered by the yellow banner until the header has z-index 3.'
      }
    ],
    mistakes: [
      { wrong: 'I answer each question with everything I know.', right: 'Point, one reason, stop. The interviewer asks for more if they want it.' },
      { wrong: '`async` and `defer` are the same, both are "non-blocking".', right: 'Both download in parallel, but only `defer` waits for the parser and keeps the order.' },
      { wrong: 'A higher `z-index` always wins.', right: 'It is compared only inside one stacking context. Look at the parents.' },
      { wrong: 'Every image needs a description.', right: 'Decorative images get `alt=""`. Meaningful ones say what they do there.' },
      { wrong: '`opacity: 0` removes the element.', right: 'It stays in the layout, takes clicks and focus, and is read aloud.' },
      { wrong: '`localStorage` is a safe place for a login token.', right: 'Any script on the page can read it. Use an `HttpOnly` cookie for the session.' },
      { wrong: 'CORS protects my server from other sites.', right: 'CORS tells browsers who may **read** an answer. The server must check every request itself.' }
    ],
    say: [
      'The doctype puts the browser in standards mode. I choose semantic elements, so that screen readers and the keyboard work, and a link goes somewhere while a button does something.',
      'By default width sets only the content of a box, and border-box includes padding and border. Display none removes the box, visibility hidden keeps its space, and opacity zero only makes it see-through.',
      'Specificity compares ids, then classes, then elements, and z-index only works inside its stacking context. Defer runs after parsing and in order, async runs when it arrives, and CSS in the head blocks the first paint.',
      'A login session goes in an HttpOnly cookie. The same-origin policy compares scheme, host and port, and CORS lets a server allow another origin to read its answer.'
    ],
    follow: [
      ['How long should an answer be?', 'Two or three sentences, about twenty seconds. Then stop and let them choose the next question.'],
      ['What if I mix up two answers in the middle?', 'Say so and repeat: "Sorry, I swapped them. `defer` keeps the order, `async` does not." A calm correction is fine.'],
      ['What if they ask about something I have not used, such as cascade layers?', 'Say what you know and what you do not: "I know layers are compared before specificity, but I have not used them in a project."'],
      ['Should I give code?', 'One short line such as `alt=""`, not a block.'],
      ['Do they expect numbers such as storage limits?', 'Rough ones are enough: about 4 KB for a cookie and about 5 MiB for web storage. Say "about".']
    ],
    quiz: [
      ['A page has no doctype. How can you tell which mode it is in?', '`document.compatMode` gives `BackCompat`, which is quirks mode. With `<!doctype html>` it gives `CSS1Compat`.'],
      ['A card has `width: 300px`, `padding: 20px`, a 1 px border and the default `box-sizing`. How wide is it?', '300 + 40 + 2 = 342 px. With `border-box` it is 300 px.'],
      ['Which hiding method still lets a visitor click the button?', '`opacity: 0`. The button is only see-through.'],
      ['`.top` has `z-index: 1`, its menu 9999, and the banner 2. What is on top?', 'The banner. The page compares 1 with 2, and the 9999 counts only inside `.top`.'],
      ['Does `#nav a` or `.x.y.z.w` win?', '`#nav a`. One id beats any number of classes.'],
      ['A deferred script arrives after 600 ms and the CSS after 300 ms. Can the page be painted in between?', 'Yes. Deferred scripts do not block painting. In the test the first paint was at about 320 ms.'],
      ['A page calls another origin that sends no CORS header. Did the server get the request?', 'For a simple GET, yes. The browser only stops the page from reading the answer.']
    ],
    takeaways: [
      'Point first, one reason, then stop.',
      'The right element gives role and keyboard behaviour for free.',
      'Ask what a box measures from, and which stacking context it is in.',
      'Cascade layers are compared before specificity.',
      '`defer` keeps order and runs after parsing, `async` runs on arrival.',
      'A stylesheet in the head blocks painting, and a plain script blocks parsing.',
      'An `HttpOnly` cookie hides the value from scripts, not the requests.',
      'CORS controls reading in the browser. It is not a lock on your server.'
    ],
    related: ['js-rapid-fire', 'page-load', 'specificity-calculation', 'z-index-stacking-contexts', 'browser-storage-options'],
    staff: [
      'Add one real effect to each fact, and stop there.',
      'Say "usually" where a rule has exceptions.',
      'Mark a guess as a guess.',
      'Use a rapid-fire round to choose where to go deeper, not to score memory.'
    ],
    sources: [
      ['MDN: Quirks mode and standards mode', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Quirks_mode_and_standards_mode'],
      ['MDN: The img element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['MDN: The button element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: Introduction to the box model', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Introduction'],
      ['MDN: visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/visibility'],
      ['MDN: position', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position'],
      ['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity'],
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer'],
      ['MDN: Stacking context', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context'],
      ['MDN: The script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
      ['web.dev: Understanding the critical path', 'https://web.dev/learn/performance/understanding-the-critical-path'],
      ['web.dev: How to create high-performance CSS animations', 'https://web.dev/articles/animations-guide'],
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['MDN: sessionStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
      ['MDN: Same-origin policy', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy']
    ],
    portal: {
      good: [
        'Give the point, one reason, then stop.',
        'Know the pairs: none/hidden/opacity, defer/async, cookie/localStorage/sessionStorage, rem/em/px, link/button.'
      ],
      code: { lang: 'html', tags: ['html', 'css', 'browser'], src: '<script src="programme.js" defer></script>  <!-- after parsing, in order -->\n<script src="counter.js" async></script>    <!-- as soon as it arrives -->' }
    }
  });
})();
