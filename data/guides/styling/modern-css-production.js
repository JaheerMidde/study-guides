(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: two small pages side by side (old and new browser), below the step.
  const pg = (x, bar, pics, err, c) => `<rect class="f-none" x="${x}" y="24" width="200" height="104" rx="5"/>${bar ? `<rect class="f-blue" x="${x + 1}" y="25" width="${bar}" height="6"/>` : ''}${[0, 1, 2].map(i => `<rect class="${pics ? c : 'f-none d-dash'}" x="${x + 12 + i * 62}" y="40" width="52" height="36" rx="3"/>`).join('')}${err ? T(x + 100, 102, err, 'd-bad d-small d-mid') : `<line class="d-line" x1="${x + 12}" y1="96" x2="${x + 188}" y2="96"/><line class="d-line" x1="${x + 12}" y1="108" x2="${x + 150}" y2="108"/>`}`;
  const fr = (o, n, what, line, k = 'd-dim') => `${T(114, 16, 'browser of last year', S + ' d-mid')}${T(334, 16, 'browser of today', S + ' d-mid')}${pg(14, ...o)}${pg(234, ...n)}${B(456, 24, 250, 104, 'f-blue', ...what.map(w => [w, S]))}${T(360, 154, line, k + ' d-small d-mid')}`;

  registerGuide('modern-css-production', {
    schema: 2,
    id: 'modern-css-production', track: 'styling', order: 6, level: 'Hard',
    title: 'Scroll-driven animations, nesting, :has() and other modern CSS in production',
    concepts: ['styling', 'modern css', 'progressive enhancement', 'browser support'],
    verified: '2026-12-26',
    goal: 'The online magazine of Elderholt has pictures that fade in when you scroll to them. Godfrey has replaced 90 lines of JavaScript by five lines of CSS, and on Godfrey’s computer it looks lovely. On Monday Matilda from the letters department reports that some readers see an article with **empty places** instead of pictures. No error, no message, nothing in the log. By the end of this guide you will be able to decide which new CSS you may use, build it in such a way that nobody sees half a page, and look at your own page through the eyes of an older browser, without having one.',
    question: ['Which new CSS features do you use in production, and how do you decide whether one is ready?'],
    ask: [
      'What does a browser do with CSS that it does **not know**?',
      'What does the page look like without the feature: the same, uglier, or broken?',
      'Which number counts, the one for the world or that of **your** visitors?',
      'What can `:has()` do that needed JavaScript before?'
    ],
    plain: 'The browser can do more and more by itself, but not every browser can do the same. How do you use what is new without anybody being left standing before a broken page?',
    expects: [
      'That you build a **basis** that works everywhere, and the extra on top.',
      'That you know Baseline and the visitors of your own page.',
      'That you use `@supports`, and know when it is not needed.',
      'That you **test** the case without support.',
      'That you delete old scripts when their time is over.'
    ],
    words: [
      ['Baseline', 'A common statement of the browser makers: does it work in all the large ones, and since when?'],
      ['Newly available', 'It works in the current versions of Chrome, Edge, Firefox and Safari.'],
      ['Widely available', 'It has worked everywhere for 30 months.'],
      ['Progressive enhancement', 'First a page that works everywhere. Then extras for those who can use them.'],
      ['Fallback', 'What people see without the extra.'],
      ['@supports', 'A question to the browser in CSS: do you know this?'],
      [':has()', 'Chooses an element by what is **inside** it or comes after it.'],
      ['Nesting', 'Rules inside rules. `&` stands for the selector outside.'],
      ['Scroll-driven animation', 'The movement does not depend on the clock but on how far one has scrolled.'],
      ['Shorthand', 'One line for many properties, such as animation. Resets everything that is not mentioned.'],
      ['Forgiving list', 'A list of selectors in which one unknown one does no harm. A normal one is not like that.']
    ],
    prereqs: [['css-animation', 'transform, opacity and less movement'], ['container-queries', 'another feature with the same question'], ['specificity-calculation', 'which rule wins, also with & and :has()']],
    analogy: {
      title: 'a letter with difficult words',
      paras: [
        'You are writing to forty relatives. Some read fluently, some skip words that they do not know, and if a sentence contains a word they do not know, they skip the **whole sentence**. They never write back that they have not understood something.',
        'So you do not write: "The party is cancelled, unless it is ..." followed by a rare word. Because then some will read only "The party is cancelled". You write first, in simple words: "The party is on Saturday at three." And then: "If you know what a *gazebo* is: we will be sitting in it." Whoever does not know it misses nothing important. This is precisely how one writes CSS. The browser skips and says nothing.'
      ]
    },
    figures: [
      {
        id: 'skip', viewBox: '0 0 720 204', title: 'What the older browser makes of it',
        desc: 'Written: opacity 0, animation with auto, animation-timeline, animation-range. Three lines are thrown away. What is left is opacity 0. The pictures stay invisible.',
        caption: 'Four lines, three of which are unknown. The one that remains is the worst of all to be left on its own.',
        svg: `${T(180, 22, 'written', 'd-bold d-small d-mid')}${T(540, 22, 'read', 'd-bold d-small d-mid')}${['opacity: 0;', 'animation: appear auto linear both;', 'animation-timeline: view();', 'animation-range: entry 0% entry 60%;'].map((l, i) => `${B(14, 32 + i * 34, 332, 28, 'f-grey', [l, M])}${A(`M346 ${46 + i * 34} H382`, i ? '-bad' : '')}${B(386, 32 + i * 34, 320, 28, i ? 'f-none d-dash' : 'f-red', [i ? 'not known, thrown away' : 'opacity: 0;', i ? S : M])}`).join('')}${T(540, 190, 'invisible, for ever, without an error', 'd-bad d-small d-mid')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 196', title: 'Basis and extra',
        desc: 'Below: the basis, everything visible, for all 120,000 readers. On top: the extra, inside @supports, for 104,300 readers.',
        caption: 'The order matters. The basis stands on its own feet. If you take the upper layer away, nothing is missing that anybody would look for.',
        svg: `${B(14, 24, 604, 60, 'f-green', ['@supports (animation-timeline: view())', M], ['pictures fade in, a bar shows how far one has read', S])}${T(630, 50, '104,300', 'd-bold d-small')}${T(630, 68, 'readers', S)}${B(14, 96, 692, 60, 'f-blue', ['the basis, without any condition', 'd-bold d-small'], ['pictures visible, no bar, everything can be read: 120,000 readers', S])}${T(360, 182, 'the difference: 15,700 readers, 13.1 per cent', 'd-dim d-small d-mid')}`
      },
      {
        id: 'decide', viewBox: '0 0 720 214', title: 'Two questions decide',
        desc: 'What is the page like without it? Nothing missing: use it as an extra. Uglier: with @supports and a basis. Broken: wait or build it differently, unless fewer than one in two hundred are affected.',
        caption: 'The percentage is only the second question. The first one is what the others see.',
        svg: `${B(14, 78, 160, 50, 'f-blue', ['without it, the', R], ['page is …', R])}${[['nobody misses anything', 'use it as an extra', 'f-green', 14], ['uglier', '@supports and a basis', 'f-yellow', 82], ['broken', 'wait, or build it differently', 'f-red', 150]].map(([a, b, c, y]) => `${A(`M174 103 L216 ${y + 24}`)}${B(220, y, 200, 48, 'f-grey', [a, R])}${A(`M420 ${y + 24} H456`)}${B(460, y, 246, 48, c, [b, R])}`).join('')}`
      },
      {
        id: 'has', viewBox: '0 0 720 200', title: ':has() looks into the element',
        desc: 'A field with an input that is wrong. field:has(:user-invalid) chooses the field, not the input. So the label and the error text beside it can react.',
        caption: 'Until now a rule could only look downwards or forwards. For "the parent of an element that …" a script was needed that put a class on it.',
        svg: `<rect class="f-yellow" x="14" y="24" width="300" height="130" rx="6"/>${T(28, 44, '.field', M)}${B(40, 56, 248, 34, 'f-red', [':user-invalid', M])}${B(40, 102, 248, 34, 'f-none', ['.error', M])}${A('M288 73 H342 V20 H164 V24', '-bad')}${T(356, 50, '.field:has(:user-invalid)', M)}${T(356, 70, 'chooses the FIELD, because something', S)}${T(356, 86, 'inside it is wrong', S)}${T(356, 122, '.field:has(:user-invalid) .error', M)}${T(356, 142, 'and so also what stands next to it', S)}${T(360, 184, 'one unknown word in a list of selectors throws the whole rule away', 'd-warn d-small d-mid')}`
      },
      {
        id: 'time', viewBox: '0 0 720 210', title: 'When was it ready everywhere?',
        desc: 'Timeline 2023 to 2026. Nesting and :has() December 2023, widely since June 2026. @scope December 2025. Scroll-driven animations 27 October 2026. Anchor positioning 8 December 2026.',
        caption: 'As of December 2026, from the overview of the browser makers. Look it up again before you decide: two of these five were not finished three months ago.',
        svg: `<line class="d-line" x1="40" y1="100" x2="700" y2="100"/>${[['2024', 40], ['2025', 252], ['2026', 464], ['2027', 676]].map(([y, x]) => `<line class="d-line" x1="${x}" y1="94" x2="${x}" y2="106"/>${T(x, 122, y, S + ' d-mid')}`).join('')}<rect class="f-green" x="30" y="44" width="526" height="26" rx="4"/>${T(290, 62, 'nesting, :has(): from December 2023, widely since June 2026', S + ' d-mid')}<circle class="f-yellow" cx="450" cy="100" r="6"/>${T(450, 90, '@scope', S + ' d-mid')}<circle class="f-orange" cx="638" cy="100" r="6"/><circle class="f-orange" cx="662" cy="100" r="6"/>${A('M638 108 L600 142')}${T(470, 156, 'scroll-driven animations: 27 October 2026', S + ' d-mid')}${A('M662 108 L650 172')}${T(500, 188, 'anchor positioning: 8 December 2026', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'build', viewBox: '0 0 720 166', title: 'The same change, built properly this time',
      desc: 'Seven frames with an old and a new browser. 1: before with script. 2: Godfrey’s version, old one empty. 3: basis. 4: extra in @supports. 5: less movement. 6: tested with old glasses. 7: script deleted.',
      svg: `<g class="step-frame" data-caption="Step 1: before. A script listens to scrolling and puts a class on each picture. Works everywhere, costs 90 lines, and stutters when the page is busy.">${fr([110, 1, '', 'f-grey'], [110, 1, '', 'f-grey'], ['90 lines of JavaScript', 'listens to every scroll'], 'works in both, but the script has to do it')}</g>
        <g class="step-frame" data-caption="Step 2: Godfrey’s version. opacity: 0 stands there without a condition, the movement is unknown to the older browser. On the right it is lovely. On the left there are empty places.">${fr([0, 0, '', 'f-grey'], [110, 1, '', 'f-green'], ['five lines of CSS', 'opacity: 0', 'without a condition'], 'nobody in the team has a browser like the one on the left', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: Leonora begins at the other end. What does the page look like without any extra? Pictures visible, no bar. That is a complete page. It is finished first, and tested.">${fr([0, 1, '', 'f-grey'], [0, 1, '', 'f-grey'], ['the basis', 'everything visible', 'no condition'], 'if we stopped here, it would be a good page', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the extra comes into @supports. And the zero moves from the rule into the keyframes: from { opacity: 0 }. So it exists only while the movement exists.">${fr([0, 1, '', 'f-grey'], [110, 1, '', 'f-green'], ['@supports ( … )', 'the 0 is only in', 'the @keyframes'], 'the dangerous line cannot be left on its own any more', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: inside it a second condition: only if the person has not asked for less movement. The bar may stay, since it moves only when one scrolls oneself.">${fr([0, 1, '', 'f-grey'], [110, 1, '', 'f-grey'], ['prefers-reduced-motion', 'no fading in'], 'two conditions, one inside the other', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the test puts on old glasses. It removes from the CSS everything that such a browser does not know, and then checks: is each picture visible? With the version from step 2 it fails.">${fr([0, 1, '', 'f-yellow'], [110, 1, '', 'f-green'], ['oldGlasses(css, unknown)', 'opacity is not 0?'], 'checked with every change, not only once', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: now the script can go. And there is a note with a date: in April 2029 this will be widely available. Then the @supports goes too.">${fr([0, 1, '', 'f-grey'], [110, 1, '', 'f-green'], ['script deleted', 'note: look again', 'in April 2029'], '90 lines less, and nobody misses anything', 'd-good')}</g>`
    }],
    bigPicture: [
      'CSS has one property that makes all this possible and at the same time dangerous: a browser **skips what it does not know, and says nothing**. This is why you may write new things today. And this is why you do not notice when something goes wrong for others.',
      { figure: 'skip' },
      'So the question is never only "Does it work?" but "What is left if it does **not** work?" If what is left is a good page, you may use almost anything, on the day on which it appears. If what is left is an empty place, not even 99 per cent support will help you.'
    ],
    stepsIntro: ['Elderholt, its people and the numbers of visitors are invented. The programs are real and have nine tests. For them PostCSS 8 takes the CSS apart, and jsdom 31 calculates what is visible. A real old browser was not used, and scrolling itself could not be tested here. The dates of the browsers come from the overview "Web features" and from MDN, read in December 2026.'],
    steps: [
      {
        title: 'find scripts that CSS can take over',
        body: [
          { stepper: 'build' },
          'Do not begin with the features but with your code. Search for listeners to `scroll`, for places that put a class on a parent, for calculated positions of small windows, for `resize`. Behind each of these there is something today that the browser can do by itself.',
          'This is worthwhile for two reasons. Less code. And the browser does it beside your program: the Chrome team showed a progress bar with a script that got stuck when the page was busy, while the one in CSS ran on without being affected.'
        ]
      },
      {
        title: 'ask what is missing without it',
        body: [
          { figure: 'decide' },
          'Three answers are possible. **Nobody misses anything**: a picture fades in, a bar grows. Use it. **It is uglier**: a menu does not sit exactly at the button. Then you need a basis that is good enough. **It is broken**: without it one cannot press "Buy". Then it has to work for everybody, and you wait or build it differently.',
          'With the same feature the answer can turn out differently. `:has()` for a different colour of the frame is an extra. `:has()` as the only way to see an error text is not. That is why on this page there is also `[data-wrong]`, which the script sets when sending.'
        ]
      },
      {
        title: 'look up support twice',
        body: [
          { figure: 'time' },
          'First **Baseline**. "Newly available" means: it works in the current versions of all the large browsers. "Widely available" means: that has been so for 30 months, and most sites can simply use it.',
          'Then **your own visitors**. World numbers know nothing about your readers. For scroll-driven animations, `without` gives 13.1 per cent at Elderholt, that is 15,700 people. Mostly iPads from 2019, since they are read on the sofa, and they get no newer system. In a tool for programmers it might be 3 per cent.',
          'Watch out for one thing: people whose browser cannot open the page at all do not appear in your numbers. They are gone before they are counted.',
          { callout: { kind: 'version', paras: ['As of December 2026: nesting and `:has()` have been widely available since June 2026. `@scope` works everywhere since Firefox 146 (December 2025), scroll-driven animations since Firefox 159 (27 October 2026, Safari 26, Chrome 115), anchor positioning since Firefox 162 (8 December 2026, Safari 27, Chrome 157).'] } }
        ]
      },
      {
        title: 'first the basis, then the extra',
        body: [
          { figure: 'layers' },
          'The mistake at Elderholt was not that somebody used something new. It was one line: `opacity: 0` stood **outside**. The older browser did not know `auto` as a duration and threw away the animation. The zero remained.',
          'Two habits protect you. Write the basis first and look at it. And put the beginning of a movement into the `@keyframes` and never into the rule: `from { opacity: 0 }`. If the movement is missing, the zero is missing as well.',
          'By the way, without the word `auto` it would have gone well **by chance**: then the older browser would have played the animation by the clock, in zero seconds, and stopped at the end. It is good to know, but do not build on it. With the progress bar the same thing leads to a full bar that never moves.'
        ]
      },
      {
        title: 'three traps in new CSS',
        body: [
          '**The shorthand resets.** `animation: …` sets `animation-timeline` back too. So the timeline has to stand **after** it. The other way round it is simply gone, without a message. `lint` finds this.',
          { figure: 'has' },
          '**One unknown selector throws away the whole rule.** `.a:has(b), .c { … }` does not apply to `.c` either if the browser does not know `:has()`. Write two rules, or `:is(…)`, whose list is forgiving.',
          '**`:has()` can become expensive.** `body:has(.sidebar)` has to be looked at again with every change in the page. MDN recommends taking a close container instead of `body`, `:root` or `*`, and restricting it with `>`. `lint` reports such rules too. For an open dialog, `body:has(> dialog[open])` is a good compromise.'
        ]
      },
      {
        title: 'put on old glasses',
        body: [
          'Hardly any team has a browser of last year at hand. But one can calculate what it sees: `oldGlasses(css, unknown)` throws out exactly what such a browser throws out. Whole rules with unknown selectors, single lines with unknown words, and `@supports` blocks which do not apply.',
          'With what is left, one checks a few sentences: is each picture visible? Can one see the button? Is there an error text if something is wrong? With Godfrey’s version, the first one fails. The check needs a tenth of a second and runs with each change.',
          'It does not replace a real device. It does not know about errors in old browsers, and whether it is pretty it does not know either. Once before each larger release, open the page on a real old iPad. But it finds the case in which something is **gone**, and this is the bad one.'
        ]
      },
      {
        title: 'tidy up',
        body: [
          'An extra is only finished when the old way is gone. So delete the script in the **same** change. Otherwise two things want to move the same picture, and nobody dares to touch either of them.',
          'And write down when `@supports` can go. For scroll-driven animations the overview expects "widely available" in April 2029. Until then it costs you two lines, afterwards it is only in the way.',
          { table: { title: 'New CSS and what it replaces (December 2026)', head: ['Feature', 'Replaces', 'Without it'], rows: [
            ['Nesting', 'Sass, for this one purpose', 'widely available: just use it'],
            [':has()', 'classes on the parent', 'widely available; watch the cost'],
            ['Container queries', 'ResizeObserver', 'widely available'],
            ['@scope', 'long class names', 'newly: rules would be missing, so not yet for everything'],
            ['Scroll-driven animations', 'scroll listeners', 'newly: extra in @supports'],
            ['Anchor positioning', 'calculating positions', 'newly: a basis in the middle of the page']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, name two features that you really use, and for each say what is left without it. That is stronger than a list of ten names.',
      'If you are asked for a percentage: "It depends on what is missing. For something decorative 80 per cent is enough for me, for the payment button 99 is not." After that, talk about the two questions.'
    ],
    staffIntro: 'A staff-level answer turns individual decisions into a rule: which level is allowed, where that is written, who may decide on exceptions, and who cleans up.',
    staffPoints: [
      { title: 'One rule instead of forty discussions', body: [
        'Write down three sentences. "Widely available: use it. Newly available: only with a basis, inside `@supports`, or as an extra. Everything else: ask, with a reason." In addition, the number for your own visitors, renewed each quarter by a script. That ends most of the discussions in reviews. And it makes the team quicker, not slower: whoever is unsure today mostly takes the old way, and it costs more.',
        { callout: { kind: 'staff', paras: ['Say on whose behalf you are deciding. "13 per cent do not have it" sounds like technology. "These are 15,700 readers, most of them with an old iPad on the sofa" is a sentence with which the editorial department can join in the discussion.'] } }
      ] },
      { title: 'One list for all tools', body: [
        'The list of supported browsers belongs in **one** file, for example in Browserslist. The compiler, the CSS build, the lint and the text on your help page all read it. There are now entries such as "Baseline widely available" for it. If everybody has a list of their own, the compiler still translates nesting while the rest of the page has long since required it. Look once a year at what the translation still costs. Often half of it is for browsers that nobody comes with any more.'
      ] },
      { title: 'Compiling, imitating or doing without', body: [
        'For new CSS there are three kinds of aid. **Compiling** is good if the result is the same: nesting becomes flat rules. **Imitating** with a script (a polyfill) is seldom good with CSS: it has to read all the style sheets, and so the slowest devices do the most work. **Doing without** is mostly the best. Then the weak device gets the simple page, and that one is also the fastest. Before somebody adds a polyfill, ask: would the people with these devices prefer the effect or the seconds?'
      ] },
      { title: 'Somebody has to take things away', body: [
        'Adding is fun, taking away is nobody’s job. After three years there are in the same project: the scroll script, its replacement, a polyfill for it, and an `@supports` around it. So write a date next to each safety net, and let the lint report it when it has passed. Once a quarter, a morning for tidying up. The best number for this is simple: how many kilobytes of CSS and script for things that the browser does by itself today? At Elderholt it was 31, and nobody had known.'
      ] }
    ],
    walks: [
      { label: 'before.css and page.css: the fault and the solution', lang: 'css',
        code: `/* This is how it was. A browser that does not know \`auto\` here throws
   the whole animation line away. What is left is opacity: 0, for ever. */
.picture {
  opacity: 0;
  animation: appear auto linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 60%;
}
@keyframes appear { to { opacity: 1; } }

/* ------------------------------------------------ page.css */
/* 1. The basis: everything is visible and can be used. */
.progress { display: none; }
.field .error { display: none; }
.field[data-wrong] .error { display: block; }        /* set by the script */

/* 2. The extra: only where the browser knows it. */
@supports (animation-timeline: view()) {
  .progress {
    display: block;
    position: fixed; inset: 0 0 auto; height: 4px;
    background: var(--action); transform-origin: left;
    animation: grow linear;
    animation-timeline: scroll(root);                /* AFTER animation */
  }
  @media (prefers-reduced-motion: no-preference) {
    .picture {
      animation: appear linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 60%;
    }
  }
}
@keyframes grow { from { scale: 0 1; } }
@keyframes appear { from { opacity: 0; } }           /* only here: 0 */

/* 3. Widely available: without a safety net. */
.field {
  display: grid;
  gap: .25rem;

  &:has(:user-invalid) .error { display: block; }
  @media (width >= 40rem) { grid-template-columns: 10rem 1fr; }
}`,
        notes: [
          'The `0` has moved: from the rule into `from { … }`. This is the entire repair.',
          'Part 3 stands without `@supports`, since nesting and `:has()` are widely available. The error text has a second way nevertheless.'
        ] },
      { label: 'glasses.js: looking as an older browser does', lang: 'js',
        code: `import postcss from 'postcss';

// Look at your CSS as a browser does that does NOT know \`unknown\`,
// for example ['animation-timeline', 'animation-range', 'auto linear'].
// Such a browser throws away what it does not understand. So do we.
export function oldGlasses(css, unknown) {
  const strange = s => unknown.some(u => s.includes(u));
  const root = postcss.parse(css);
  root.walkAtRules('supports', at => {
    const no = /^not\\b/.test(at.params);
    if (strange(at.params) !== no) at.remove();          // does not apply here
    else at.replaceWith(at.nodes);                       // applies: take it out
  });
  root.walkRules(r => { if (strange(r.selector)) r.remove(); });  // the WHOLE rule
  root.walkDecls(d => {
    if (strange(d.prop + ':') || strange(d.prop) || strange(d.value)) d.remove();
  });
  return root.toString();
}`,
        notes: [
          'With an unknown selector the whole rule goes, with an unknown value only the line. CSS works exactly like this.',
          '`unknown` is a list for one browser. Best of all, keep one for each browser that you promise to support.'
        ] },
      { label: 'lint.js: three mistakes that one does not see', lang: 'js',
        code: `import postcss from 'postcss';

// Three mistakes that one does not see in one's own browser.
export function lint(css, extras = ['animation-timeline']) {
  const found = [];
  const say = (node, text) => found.push(\`\${node.source.start.line}: \${text}\`);
  const net = (node, prop) => {
    for (let p = node.parent; p; p = p.parent) {
      if (p.name === 'supports' && p.params.includes(prop)) return true;
    }
    return false;
  };
  postcss.parse(css).walkDecls(d => {
    if (extras.includes(d.prop) && !net(d, d.prop)) say(d, \`\${d.prop} without @supports\`);
    if (d.prop === 'animation') {
      const i = d.parent.index(d);
      if (d.parent.nodes.slice(0, i).some(x => x.prop === 'animation-timeline')) {
        say(d, 'animation after animation-timeline: resets it');
      }
    }
  });
  postcss.parse(css).walkRules(r => {
    if (/(^|,|\\s)(\\*|body|html|:root):has\\(/.test(r.selector) && !/:has\\(\\s*>/.test(r.selector)) {
      say(r, \`\${r.selector}: watches the whole page\`);
    }
  });
  return found;
}`,
        notes: [
          'The first one is reported if the line does not stand in an `@supports` that asks for exactly this feature.',
          'It is meant as an example. In a project, one would write this as a rule for Stylelint.'
        ] },
      { label: 'share.js: your visitors and what follows', lang: 'js',
        code: `// How many of YOUR visitors do not have it?
// since: { chrome: 115, safari: 26, firefox: 159 }
export function without(visitors, since) {
  let all = 0, lacking = 0;
  for (const { browser, version, people } of visitors) {
    all += people;
    if (!(version >= since[browser])) lacking += people;    // unknown browser too
  }
  return lacking / all;
}

// What follows from that? \`missing\`: what is the page like without it?
export function decide(share, missing) {
  if (missing === 'broken') return share < 0.005 ? 'use it' : 'wait, or build it differently';
  if (missing === 'ugly') return share < 0.02 ? 'use it' : 'with @supports and a basis';
  return 'use it as an extra';                                // nobody misses anything
}`,
        notes: [
          '`!(version >= since)` instead of `version < since`: unknown browsers count as "does not have it".',
          'The limits 0.5 and 2 per cent are a proposal. Discuss them in your team, and then write them down.'
        ] }
    ],
    demos: [
      {
        title: 'What does an older browser read?',
        intro: 'Untick what the browser does not know. You see what is left of the CSS, and what the page looks like with it.',
        markup: `<div class="demo-controls"><label>Version <select class="gl-v"><option value="a">Godfrey’s</option><option value="b">Leonora’s</option></select></label><label><input type="checkbox" class="gl-k" checked> knows scroll-driven animations</label></div>
          <div class="demo-stage"><p class="gl-out"></p><p class="gl-pic"></p></div><p class="demo-readout gl-read" aria-live="polite"></p>`,
        css: '.gl-out{margin:0 0 .75rem;font:14px ui-monospace,monospace;white-space:pre-wrap}.gl-pic{margin:0;font-size:26px;letter-spacing:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const V = { a: [['.picture {', 0], ['  opacity: 0;', 0], ['  animation: appear auto linear both;', 1], ['  animation-timeline: view();', 1], ['}', 0]], b: [['@supports (animation-timeline: view()) {', 1], ['  .picture {', 1], ['    animation: appear linear both;', 1], ['    animation-timeline: view();', 1], ['  }', 1], ['}', 1], ['@keyframes appear { from { opacity: 0; } }', 0]] };
          function show() { const v = $('.gl-v').value, k = $('.gl-k').checked, left = V[v].filter(([, x]) => k || !x).map(([l]) => l), hidden = !k && left.some(l => l.trim() === 'opacity: 0;'); G.put($('.gl-out'), V[v].map(([l, x]) => (k || !x ? '  ' : '✕ ') + l).join('\n')); G.put($('.gl-pic'), hidden ? '□ □ □' : '■ ■ ■'); G.put($('.gl-read'), k ? 'The pictures fade in when scrolling.' : hidden ? 'The pictures are there but invisible. No error is reported.' : 'The pictures are simply there. Nobody misses the fading in.'); }
          for (const s of ['.gl-v', '.gl-k']) $(s).addEventListener('input', show); show();
        },
        read: 'In both versions the same lines are crossed out. The difference is the line that is left over.'
      },
      {
        title: 'May we use it?',
        intro: 'Whose browser has it? And what is the page like without it? The limits come from share.js.',
        markup: `<div class="demo-controls"><label>Visitors a month <input type="number" class="ma-n" min="1000" max="10000000" step="1000" value="120000"></label><label>Without it, in per cent <input type="range" class="ma-p" min="0" max="30" step="0.1" value="13.1"></label><label>Then the page is <select class="ma-m"><option value="nothing">just as good</option><option value="ugly">uglier</option><option value="broken">broken</option></select></label></div>
          <p class="demo-readout ma-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = Math.max(0, +$('.ma-n').value || 0), p = +$('.ma-p').value, m = $('.ma-m').value, s = p / 100, who = Math.round(n * s).toLocaleString('en-GB'), what = m === 'broken' ? s < .005 ? 'Use it, and offer these few another way.' : 'Wait, or build it differently.' : m === 'ugly' ? s < .02 ? 'Use it.' : 'Use it with @supports and a basis.' : 'Use it as an extra, today.'; G.put($('.ma-read'), `${p.toFixed(1)} per cent are ${who} people. ${what}`); }
          for (const x of ['.ma-n', '.ma-p', '.ma-m']) $(x).addEventListener('input', show); show();
        },
        read: 'Leave the 13.1 per cent and change only the last field. The same number, three answers.'
      }
    ],
    mistakes: [
      { wrong: '`opacity: 0` in the rule, the movement in new CSS.', right: 'The 0 only in `from { … }`, everything inside `@supports`.' },
      { wrong: '"It works for me."', right: 'Put on old glasses, and look at a real old device now and then.' },
      { wrong: 'Only looking at the world average.', right: 'Your own visitors, renewed each quarter.' },
      { wrong: '`animation` after `animation-timeline`.', right: 'The shorthand first. It resets the timeline.' },
      { wrong: '`.a:has(b), .c { … }` in one rule.', right: 'Two rules, or a forgiving list with `:is()`.' },
      { wrong: '`body:has(…)` for everything.', right: 'A close container, and `>` if possible.' },
      { wrong: 'Leaving the old script in, to be on the safe side.', right: 'Delete it in the same change. And a date for the `@supports`.' }
    ],
    say: [
      'I first look for scripts that the browser can take over: scroll listeners, classes on the parent, calculated positions. Then I ask what the page is like without the new feature: just as good, uglier or broken.',
      'For support I look at Baseline and at our own visitors. What is widely available I use without a safety net, such as nesting and `:has()`. What is newly available I put into `@supports`, on top of a basis that works by itself.',
      'The reason is that a browser skips unknown CSS without saying anything. If an `opacity: 0` is left over, there are empty places. So I put the beginning of a movement into the keyframes and never into the rule.',
      'And I test the case without support: a small program throws out what an older browser does not know, and then I check whether everything is visible. When the extra is there, the old script goes in the same change.'
    ],
    follow: [
      ['How do you build a progress bar for reading without JavaScript?', 'A `div` at the top, fixed, as wide as the window, with `transform-origin: left`. The keyframes go from `scale: 0 1` to normal. Then `animation: grow linear` and **after it** `animation-timeline: scroll(root)`. All that inside `@supports`, and outside it `display: none`, since otherwise a full bar stands there in an older browser. It is decoration, so `aria-hidden`. With less movement it may stay in my opinion, because it only moves when somebody scrolls. If the bar has to show how far one is in the **article** and not in the page, I take a named timeline on the article, with `view-timeline`.'],
      ['When would you take @scope or CSS nesting instead of CSS Modules?', 'Nesting does not replace them. It tidies up the writing but the names stay global. `@scope` really limits rules to a part of the page, and with a lower limit even "up to here, but not into this part". That is new. But since December 2025 it has only been newly available: in an older browser all the rules in it would be missing, and that is the entire design of a component. So at the moment I would only use it for something additional. In a project with CSS Modules I see no reason to move. In one with plain CSS files and many naming rules I would try it out in 2028.'],
      ['Does nesting have an effect on specificity?', 'Yes, one that catches people out. `&` behaves like `:is()` with the whole list from outside. If outside it says `.card, #main { & p { … } }`, then `& p` has the weight of `#main p` for **both**, since `:is()` takes the heaviest in the list. Sass wrote out two separate rules there. Therefore the result can change when moving from Sass. The remedy: no ids in lists, and layers with `@layer`, then the weight of a single selector matters less.'],
      ['How do you check on the server which browser it is, and deliver different CSS?', 'I would not do that if I can avoid it. The name of the browser in the request is often wrong, and the CDN then has to keep a separate version for each. `@supports` asks the browser itself, and it is right. There is one exception, and it is coarse: a single additional file for old browsers, chosen when building and not when delivering. But even that I have hardly needed since nesting has been widely available. The simple page as a basis is less work than two versions.'],
      ['What do you do if design insists on an effect that only 80 per cent see?', 'Gladly. I show two pictures: with it and without it. If the one without it is all right, we build it today. Mostly that is the end of the discussion, since people had thought there was only yes or no. It gets difficult if the picture without it "looks broken". Then together we look for a basis that is good on its own. In my view this makes most designs better. And I ask for one sentence in the ticket: "Without support: pictures appear at once." Then nobody reports it as a fault later on.']
    ],
    quiz: [
      ['What does a browser do with a CSS property that it does not know?', 'It skips the line and does not report anything.'],
      ['And with an unknown selector in a list?', 'It throws away the whole rule, also for the others in the list. Exception: in `:is()` and `:where()`.'],
      ['Why were the pictures empty?', '`opacity: 0` stood outside, and the animation that would have changed it was unknown.'],
      ['What does "widely available" mean?', 'It has worked in all the large browsers for at least 30 months.'],
      ['Where does animation-timeline have to stand?', 'After `animation`. The shorthand resets it.'],
      ['What does .field:has(:user-invalid) choose?', 'The field, not the input: the parent in which something is wrong.'],
      ['Which question comes before the percentage?', 'What is the page like without the feature?']
    ],
    takeaways: [
      'CSS skips, and says nothing.',
      'What is left if it does not work?',
      'Basis first, extra on top.',
      'The 0 belongs in the keyframes.',
      'Baseline and your own visitors.',
      'Shorthand first, timeline after it.',
      'Put on old glasses with every change.',
      'Whoever adds an extra takes the old way out.'
    ],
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
      good: [
        'A browser **skips CSS it does not know, without a message**. So ask first: what is the page like without it? Just as good: use it today. Uglier: a basis plus `@supports`. Broken: wait. Then Baseline (newly = all the large ones, widely = 30 months) **and your own visitors**. December 2026: nesting, `:has()`, container queries widely; `@scope`, scroll-driven animations, anchor positioning newly.',
        'Typical fault: `opacity: 0` in the rule, movement unknown, so invisible for ever. Put the 0 into `from { }` and everything into `@supports`. `animation-timeline` **after** `animation`. An unknown selector throws away the whole rule. `:has()` close and with `>`, not on `body`. Test: throw out of the CSS what older browsers do not know, and check whether everything is visible. Delete the old script in the same change.'
      ],
      code: { lang: 'css', tags: ['css', 'has', 'nesting', 'scroll-driven', 'supports', 'baseline'], src: ".progress { display: none; }                         /* basis: no bar, pictures visible */\n\n@supports (animation-timeline: view()) {\n  .progress {\n    display: block; position: fixed; inset: 0 0 auto; height: 4px;\n    transform-origin: left;\n    animation: grow linear;\n    animation-timeline: scroll(root);                /* AFTER the shorthand */\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .picture {\n      animation: appear linear both;\n      animation-timeline: view();\n      animation-range: entry 0% entry 60%;\n    }\n  }\n}\n@keyframes grow { from { scale: 0 1; } }\n@keyframes appear { from { opacity: 0; } }           /* the 0 only here, never in the rule */\n\n.field {\n  & .error { display: none; }\n  &:has(:user-invalid) .error { display: block; }    /* the parent reacts */\n}\nbody:has(> dialog[open]) { overflow: hidden; }       /* close, with > */" }
    }
  });
})();
