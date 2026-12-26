(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the same parcel card twice, left to right and right to left. o = what is right on the RTL side.
  const card = (x, o, rtl) => { const at = (dx, w) => rtl ? x + 330 - dx - w : x + dx; return `<rect class="f-none" x="${x}" y="28" width="330" height="86" rx="5"/><rect class="${o.edge ? 'f-green' : rtl ? 'f-red' : 'f-blue'}" x="${rtl && !o.edge ? x : at(0, 7)}" y="28" width="7" height="86"/>${B(rtl && !o.pic ? x + 18 : at(18, 60), 40, 60, 60, rtl && !o.pic ? 'f-red' : 'f-grey', ['picture', S])}${B(rtl && !o.pic ? x + 90 : at(90, 130), 42, 130, 26, rtl && !o.name ? 'f-red' : 'f-grey', [rtl && !o.name ? 'name 3 ( )' : rtl ? '(3) name' : 'name (3)', S])}${B(rtl && !o.pic ? x + 250 : at(250, 68), 74, 68, 26, rtl && !o.icon ? 'f-red' : 'f-blue', [rtl && o.icon ? '&lt; more' : 'more >', S])}`; };
  const fr = (o, line, k = 'd-dim') => `${T(179, 18, 'left to right', S + ' d-mid')}${T(541, 18, 'right to left', S + ' d-mid')}${card(14, { edge: 0, pic: 1, name: 1, icon: 1 }, false)}${card(376, o, true)}${T(360, 144, line, k + ' d-small d-mid')}`;

  registerGuide('rtl-layout', {
    schema: 2,
    id: 'rtl-layout', track: 'i18n', order: 6, level: 'Hard',
    title: 'Layout for any language: RTL, bidirectional text, logical CSS properties and text expansion',
    concepts: ['internationalisation', 'css', 'rtl', 'layout'],
    verified: '2026-12-26',
    goal: 'The parcel service in Foxley now has an Arabic page. The texts have been translated, `dir="rtl"` is set, and Dashiell is content. Then Leila, who reads Arabic, opens it. The picture sticks to the wrong side, the arrow points backwards, and next to the sender’s name the number of parcels stands on the wrong side of the brackets. In addition, the German word does not fit into the button. By the end of this guide you will be able to build a page that works in both directions and with long words, and to find nearly all the mistakes **without** reading Arabic.',
    question: ['How do you support languages that are written from right to left, and what has to be considered with mixed text and long words?'],
    ask: [
      'What does `dir="rtl"` turn round by itself, and what not?',
      'Why do numbers and brackets jump to the wrong side?',
      'Which icons are mirrored, and which are not?',
      'How do you test this if nobody in the team reads Arabic?'
    ],
    plain: 'Some languages are read from right to left, and some words are three times as long as in English. How do you build one page that is right for all of them?',
    expects: [
      'That the direction stands in the **HTML** and not in the CSS.',
      'That you say `start` and `end` instead of left and right.',
      'That you isolate names and everything that people have typed.',
      'That you know that not everything is mirrored.',
      'That texts have room to grow.'
    ],
    words: [
      ['LTR, RTL', 'From left to right, from right to left. Arabic, Hebrew, Persian and Urdu are written RTL.'],
      ['dir', 'The attribute in HTML that sets the direction: ltr, rtl or auto.'],
      ['Logical property', 'CSS in the direction of reading: inline-start instead of left.'],
      ['inline, block', 'Along the line, and across it from line to line.'],
      ['Bidirectional text, bidi', 'Text in which both directions occur, such as an English name in an Arabic sentence.'],
      ['Strong character', 'A letter with a fixed direction. Digits, spaces and brackets do not have one.'],
      ['Isolate', 'Putting a piece of text into a box, so that it does not influence what stands beside it.'],
      ['<bdi>', 'The HTML tag that does this. Works out the direction by itself.'],
      ['Mirroring', 'Turning an icon round, as in a mirror.'],
      ['Text expansion', 'Translations are mostly longer than the English text.'],
      ['Trial language', 'Artificially lengthened texts for testing. Also called a pseudo-locale.']
    ],
    prereqs: [['i18n-basics', 'languages, whole sentences and formats'], ['css-basics', 'margin, padding and flex'], ['translating-react-app', 'where the texts come from']],
    analogy: {
      title: 'the door in the mirror',
      paras: [
        'You are explaining to somebody on the phone how to furnish a room. "The cupboard goes on the left, next to the door." In the neighbouring flat, which is built as a mirror image, this sentence is wrong. If you had said "the cupboard goes **next to the door**, the table by the window", it would be right in both flats. That is logical CSS: do not say left, say "at the beginning".',
        'But not everything in the flat is mirrored. The clock runs in the same direction in both, and the writing on the books is not turned round. If somebody simply held a mirror in front of the whole flat, it would be wrong as well. One has to know for each thing whether it hangs on the **room** or on **itself**.'
      ]
    },
    figures: [
      {
        id: 'logical', viewBox: '0 0 720 206', title: 'Left and right, or start and end',
        desc: 'margin-left: on the left in both directions, wrong in RTL. margin-inline-start: on the left in LTR, on the right in RTL, always at the beginning of reading.',
        caption: 'Flex, grid and text turn round by themselves with dir. What you have written with left and right stays where it is.',
        svg: `${T(230, 20, 'dir="ltr"', M + ' d-mid')}${T(560, 20, 'dir="rtl"', M + ' d-mid')}${T(14, 62, 'border-left', M)}${T(14, 142, 'border-', M)}${T(14, 158, 'inline-start', M)}${[[120, 34, 0, 'f-blue'], [450, 34, 0, 'f-red'], [120, 114, 0, 'f-blue'], [450, 114, 1, 'f-green']].map(([x, y, r, c]) => `<rect class="f-none" x="${x}" y="${y}" width="220" height="54" rx="4"/><rect class="${c}" x="${r ? x + 212 : x}" y="${y}" width="8" height="54"/>`).join('')}${A('M140 61 H310')}${A('M650 61 H480')}${A('M140 141 H310')}${A('M640 141 H480')}${T(560, 102, 'at the end of the line: wrong', 'd-bad d-small d-mid')}${T(560, 190, 'at the beginning: right', 'd-good d-small d-mid')}${T(230, 102, 'the arrow shows the direction of reading', S + ' d-mid')}`
      },
      {
        id: 'bidi', viewBox: '0 0 720 214', title: 'Why the number jumps',
        desc: 'An RTL name, then " (3) parcels" in an LTR line. Without isolation, the bracket and the 3 are pulled into the right-to-left piece. With bdi, the name is a box, and everything after it stays in place.',
        caption: 'Digits and brackets have no direction of their own. They go along with the strong letter before them. A box around the name puts an end to it.',
        svg: `${T(14, 28, 'in memory', S)}${[['NAME', 'f-yellow', 130], ['(', 'f-none', 40], ['3', 'f-none', 40], [')', 'f-none', 40], ['parcels', 'f-grey', 120]].reduce(([x, o], [t, c, w]) => [x + w + 6, o + B(x, 10, w, 30, c, [t, R])], [140, ''])[1]}${T(14, 98, 'without <bdi>'.replace('<', '&lt;'), S)}${[['3', 'f-red', 40], ['(', 'f-red', 40], ['EMAN', 'f-yellow', 130], [')', 'f-red', 40], ['parcels', 'f-grey', 120]].reduce(([x, o], [t, c, w]) => [x + w + 6, o + B(x, 80, w, 30, c, [t, R])], [140, ''])[1]}${T(540, 99, 'number before the name', 'd-bad d-small')}${T(14, 168, 'with <bdi>'.replace('<', '&lt;'), S)}<rect class="f-none d-dash" x="134" y="144" width="142" height="42" rx="5"/>${[['EMAN', 'f-yellow', 130], ['(', 'f-green', 40], ['3', 'f-green', 40], [')', 'f-green', 40], ['parcels', 'f-grey', 120]].reduce(([x, o], [t, c, w]) => [x + w + 6, o + B(x, 150, w, 30, c, [t, R])], [140, ''])[1]}${T(540, 169, 'everything in place', 'd-good d-small')}`
      },
      {
        id: 'icons', viewBox: '0 0 720 178', title: 'Mirror it or not?',
        desc: 'Mirror: forward, back, progress, list with indents, magnifying glass. Do not mirror: play, clock, tick, logo, numbers.',
        caption: 'The question is: does the picture show the direction of reading? The lists follow the guidelines of Firefox.',
        svg: `${B(14, 20, 340, 128, 'f-green')}${T(34, 46, 'mirror', 'd-bold d-small')}${['forward, back, "next page"', 'progress bar, sliding in', 'icons with lines of text', 'the magnifying glass (held in the hand)'].map((t, i) => T(34, 70 + i * 20, t, R)).join('')}${B(366, 20, 340, 128, 'f-grey')}${T(386, 46, 'leave as it is', 'd-bold d-small')}${['play, pause, rewind', 'clock, tick, cross', 'logo, photographs', 'everything with writing or digits'].map((t, i) => T(386, 70 + i * 20, t, R)).join('')}`
      },
      {
        id: 'longer', viewBox: '0 0 720 210', title: 'The shorter the word, the more it grows',
        desc: 'views in English 1. Korean 0.8, Portuguese and French 2.6, German 2.8, Italian 3. Short texts up to 10 characters: 200 to 300 per cent, over 70: 130.',
        caption: 'Lengths from the W3C article "Text size in translation". Buttons and menus have the shortest words, and so they suffer the most.',
        svg: `${[['Korean', '조회', 0.8, 'f-green'], ['English', 'views', 1, 'f-blue'], ['French', 'consultations', 2.6, 'f-yellow'], ['German', '-mal angesehen', 2.8, 'f-orange'], ['Italian', 'visualizzazioni', 3, 'f-red']].map(([l, w, n, c], i) => `${T(14, 34 + i * 34, l, S)}<rect class="${c}" x="90" y="${16 + i * 34}" width="${n * 130}" height="26" rx="4"/>${T(100 + n * 130, 34 + i * 34, l === 'Korean' ? `x ${n}` : `${w}, x ${n}`, R)}`).join('')}${T(360, 198, 'up to 10 characters: 200 to 300 per cent. Over 70: about 130.', 'd-dim d-small d-mid')}`
      },
      {
        id: 'sorts', viewBox: '0 0 720 196', title: 'Who does which part of the work?',
        desc: 'dir turns round text, flex, grid, tables, lists. Logical CSS turns round spacing, borders, positions. By hand: transform, shadows, gradients, scrolling, arrow keys, icons.',
        caption: 'Three layers. The first one costs you one attribute, the second one a search and replace, the third one thinking.',
        svg: `${[['by itself, with dir', 'text, flex, grid, tables, lists', 'f-green', 14], ['with start and end', 'spacing, borders, positions, corners, float', 'f-blue', 70], ['by hand', 'transform, shadows, gradients, scrollLeft, arrow keys, icons', 'f-yellow', 126]].map(([a, b, c, y]) => B(14, y, 692, 48, c, [a, 'd-bold d-small'], [b, S])).join('')}`
      }
    ],
    steppers: [{
      id: 'card', viewBox: '0 0 720 158', title: 'The parcel card is repaired step by step',
      desc: 'Seven frames, on the left the LTR card, on the right the RTL card. What is wrong is red. Border, picture, name, icon are put right one after another.',
      svg: `<g class="step-frame" data-caption="Step 1: dir=&quot;rtl&quot; is set. The text runs properly. But border, picture and button are written with left and right, and so they stay where they were. Everything red is wrong.">${fr({ edge: 0, pic: 0, name: 0, icon: 0 }, 'only the attribute: half of it is right', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: border-left becomes border-inline-start. A program does this for the entire stylesheet. In English nothing changes, that is the beauty of it.">${fr({ edge: 1, pic: 0, name: 0, icon: 0 }, 'border-inline-start: the bar is at the beginning of the line')}</g>
        <g class="step-frame" data-caption="Step 3: float: left becomes inline-start, and margin: 0 1rem 0 0 becomes margin-inline: 0 1rem. Now the picture stands on the right, with the space on its left.">${fr({ edge: 1, pic: 1, name: 0, icon: 0 }, 'float, margin and position likewise')}</g>
        <g class="step-frame" data-caption="Step 4: the name of the sender is in Latin letters, in the middle of an Arabic line. The number in brackets is torn away. A bdi around the name, and everything is in its place.">${fr({ edge: 1, pic: 1, name: 1, icon: 0 }, '&lt;bdi> around everything that people have typed', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the arrow for &quot;more&quot; points forwards, so now it has to point to the left. CSS has no logical word for this. A sign helps: --on is 1 or -1.">${fr({ edge: 1, pic: 1, name: 1, icon: 1 }, 'scale: var(--on) 1, only for icons with a direction', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the trial language. All the texts become three times as long. Two buttons with a fixed width burst. They get a minimum width instead, and the row may wrap.">${fr({ edge: 1, pic: 1, name: 1, icon: 1 }, 'width: 90px becomes min-inline-size: 90px', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: Leila looks at it. One thing nobody else had noticed: the word for &quot;delivered&quot; is right but too formal. That is what one needs people for. Everything else had been found without them.">${fr({ edge: 1, pic: 1, name: 1, icon: 1 }, 'programs find the layout, people find the language', 'd-good')}</g>`
    }],
    bigPicture: [
      'Right to left is not a special case for a few customers. Several hundred million people read in this direction. And the work for it does good to all the others too: whoever says "at the beginning" instead of "left" has a stylesheet that also copes with long words, large writing and narrow screens.',
      { figure: 'sorts' },
      'The three layers are worth remembering. The browser does most of it if you tell it the direction. A search and replace does the next part. Only with the last one do you have to think, and that part is small enough to go through it once by hand.'
    ],
    stepsIntro: ['Foxley and its people are invented. The programs are real and have eight tests: rewriting CSS with PostCSS 8, working out the direction of a text, isolating names, scrolling and arrow keys, the trial language. How a browser really puts mixed text in order you can see in the second demo. In the tests there was no browser.'],
    steps: [
      {
        title: 'say the direction in the HTML',
        body: [
          { stepper: 'card' },
          '`<html lang="ar" dir="rtl">`, already from the server. With that the text begins on the right, flex rows and grids turn round, tables and lists too. The scrollbar of a box moves to the left.',
          'Not in the CSS. The W3C says so clearly: do not use CSS to set the direction of a page. The direction belongs to the content. A reading aid, a print view or a page without styles have to know about it as well.',
          'What hangs outside your page needs its own `dir`: an iframe, an e-mail, a window that a library attaches to `body` in another place. If the direction is on `html`, this mostly takes care of itself.'
        ]
      },
      {
        title: 'write start and end',
        body: [
          { figure: 'logical' },
          '`margin-left` becomes `margin-inline-start`, `right: 1rem` becomes `inset-inline-end: 1rem`, `text-align: left` becomes `start`. In English nothing changes. So you can do it any time, in small pieces, long before the first Arabic page.',
          '`toLogical` does it for a whole file. With the five rules from Foxley there were eight changes. More interesting are the four lines that it **could not** change, and which it reports: a `transform`, a shadow, corners in the short form, and a fixed width.',
          'After that, a rule for Stylelint that forbids `left` and `right`. Otherwise the old spelling is back in three weeks, out of pure habit.'
        ]
      },
      {
        title: 'put a box around names',
        body: [
          { figure: 'bidi' },
          'The browser puts mixed text in order by looking at the letters. Letters have a direction. Digits, spaces and brackets have **none**, they go along with their neighbours. So with "NAME (3)" the number can end up in front of the name, if the name is in the other direction than the line.',
          'The solution is a box: `<bdi>` around everything whose content you do not know. Names, titles, search words, file names. It works out the direction itself and separates it from what stands around it. For whole paragraphs or input fields that people fill in, there is `dir="auto"`: the first letter with a direction decides. `direction` in this guide does the same for a test.',
          'Telephone numbers, product numbers and code are always written from left to right: `dir="ltr"`.',
          { callout: { kind: 'warn', paras: ['In places without HTML, such as the title of the window, a notification or a text message, invisible characters do the same job: U+2068 before and U+2069 after. But then remove such characters from the name **beforehand**. With them, a malicious name can turn round the text next to it, and "gpj.exe" looks like a harmless picture. `isolate` does both.'] } }
        ]
      },
      {
        title: 'decide about each icon',
        body: [
          { figure: 'icons' },
          'Does the picture show the direction of reading? Then mirror it: forward, back, a progress bar. If it shows a thing or has a meaning that is the same everywhere, leave it: a play button, a tick, a clock, a logo. The Firefox guidelines give one surprising case: the magnifying glass is mirrored, since one holds it in the hand.',
          'Technically a sign is enough: `--on: 1`, and with `[dir="rtl"]` it is `-1`. With this you can also turn round `translateX`, shadows and gradients. Give the class to the **icon** (`icon-forward`), not to the place. Then each designer decides it once.'
        ]
      },
      {
        title: 'scrolling, keys, movements',
        body: [
          'Here are the mistakes that one does not see in a picture. `scrollLeft` is 0 at the beginning on the right and then runs into the **minus**. So a "next" button with `scrollBy({ left: 200 })` does nothing at all in Arabic. `forward` turns the sign round, `travelled` takes the amount without a sign.',
          'With the arrow keys, what counts is what one **sees**. In a row of tabs from right to left, the next one is on the left. So ArrowLeft goes forward. The Firefox guidelines name this as a typical fault: pressing left and landing on the right.',
          'And whatever slides in comes from the other side. If a drawer sits at the end of the line, it slides in from the left in Arabic.'
        ]
      },
      {
        title: 'leave room for long words',
        body: [
          { figure: 'longer' },
          'Short texts grow the most. The W3C names 200 to 300 per cent of the length for up to ten characters. "views" becomes "visualizzazioni" in Italian. And buttons, menus and tabs consist of nothing but short words.',
          'So: no fixed widths and heights for things with text in them. `min-inline-size` instead of `width`. Rows may wrap: `flex-wrap: wrap`. In flex rows, `min-inline-size: 0`, so that something can become narrower. And `overflow-wrap: anywhere` for one single very long word.',
          'Be careful with cutting off by "…". In English it hits the end of a long name, in German half of the button.'
        ]
      },
      {
        title: 'test without knowing the language',
        body: [
          'A **trial language** makes long texts out of the English ones: "views" becomes "[víéws lorem i]". You can still read it, and see at once three things: where the text does not fit, where it has been cut off (the bracket is missing), and what has **not** been translated at all (no accents). `trial` leaves gaps such as `{name}` alone.',
          'In addition a switch for `dir` in your component library, and pictures for comparison in both directions. Most of the mistakes are seen there by people who do not read a word of Arabic.',
          'At the end, somebody who does read it. Not for the layout, but for everything else: the tone, the wrong word, the picture that means something different.',
          { table: { title: 'What was wrong, and who finds it?', head: ['Mistake', 'What finds it', 'Cost'], rows: [
            ['`left` in the CSS', 'lint rule', 'none'],
            ['Text does not fit', 'trial language', 'one look'],
            ['Text not translated', 'trial language', 'one look'],
            ['Arrow points backwards', 'pictures in RTL', 'one look'],
            ['Number next to the name', 'trial name in Hebrew in the test data', 'one entry'],
            ['Arrow key goes the wrong way', 'test with `dir="rtl"`', 'a few lines'],
            ['Wrong tone', 'a person who reads it', 'one hour, and worth it']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, name the three layers: what `dir` does, what logical CSS does, what you do by hand. Then give the example with the name and the number. It shows that you have really seen such a page.',
      'If you are asked where you would begin: with new CSS in `start` and `end`, today, even if no Arabic page is planned. It costs nothing, and it is the largest part of the later work.'
    ],
    staffIntro: 'A staff-level answer makes sure that nobody has to think of it: in the design system, in the lint, in the test data. And it knows where the limits of mirroring are.',
    staffPoints: [
      { title: 'Prevent it, do not repair it', body: [
        'A move to right to left costs months if it comes at the end, and almost nothing if it is there from the beginning. Three rules are enough: a lint rule against `left` and `right`, both directions for each component in the library, and trial names in the test data. Among the test customers of each project there should be one with a Hebrew or Arabic name, one with a name of 60 letters, and one with a single letter. These three people find more mistakes than many a tester.',
        { callout: { kind: 'staff', paras: ['Do not write "supports RTL" in the plan as a project of its own. Write: "New CSS uses start and end, from Monday." That is a decision that needs no budget.'] } }
      ] },
      { title: 'Components from outside', body: [
        'Your own CSS is mostly the smaller part. The date picker, the map, the chart, the editor come from others. Before choosing a library, open its example, type `document.documentElement.dir = "rtl"` into the console, and use the keyboard. That takes a minute and saves months. Charts are a question of their own: many Arabic readers are used to time running from left to right in diagrams. Do not decide that at your desk. Ask three people.'
      ] },
      { title: 'More than turning round', body: [
        'Arabic needs more height: many letters go far above and below the line, so `line-height` should be larger, and spacing between letters tears connected letters apart. Capital letters do not exist, therefore `text-transform: uppercase` has no effect and highlighting has to happen in another way. Italics are not usual either. And digits: some countries use 1 2 3, others ١ ٢ ٣. `Intl.NumberFormat` knows that, provided one hands over the region too, such as `ar-EG`.'
      ] },
      { title: 'One place decides about the direction', body: [
        'The direction follows from the language, so there is **one** list: language, name, direction. No component may guess by itself. When somebody changes the language while the page is open, `lang` and `dir` change together, in one step. And cached pages need the language in the address. Otherwise somebody gets an Arabic text with `dir="ltr"`, and this is the ugliest of all combinations. In React, pass the direction on through a context for the few places which need it in JavaScript. All the others take it from the CSS.'
      ] }
    ],
    walks: [
      { label: 'card.html: direction, name, number', lang: 'html',
        code: `<html lang="ar" dir="rtl">

<li class="parcel">
  <h3>طرد من <bdi>Foxley Seeds (2)</bdi></h3>      <!-- a name: isolate it -->
  <p dir="auto">Please ring twice!</p>              <!-- written by a customer -->
  <a class="phone" href="tel:+441632960011" dir="ltr">+44 1632 960011</a>
  <button class="more">تفاصيل <svg class="icon-forward" aria-hidden="true">…</svg></button>
</li>`,
        notes: [
          'Three different cases: `bdi` for a name in the sentence, `auto` for a text by somebody else, `ltr` for a number.',
          'The SVG is for the eyes only. The meaning is in the word next to it.'
        ] },
      { label: 'after.css: rewritten, and four lines by hand', lang: 'css',
        code: `.parcel { padding-inline-start: 1rem; border-inline-start: 4px solid var(--action); text-align: start; }
.parcel .picture { float: inline-start; margin-block: 0 0; margin-inline: 0 1rem; }
.parcel .time { position: absolute; inset-inline-end: 1rem; top: .5rem; }
.parcel .more { margin-inline-start: auto; }
.parcel .more { border-radius: 0; border-start-end-radius: 8px; border-end-end-radius: 8px; width: auto; min-inline-size: 90px; }

/* What has no start and no end gets a sign of its own. */
:root { --on: 1; }
[dir="rtl"] { --on: -1; }
.drawer { inset-inline-end: 0; transform: translateX(calc(100% * var(--on)));
          box-shadow: calc(-4px * var(--on)) 0 12px #0003; }
.icon-forward { scale: var(--on) 1; }           /* arrows yes, play and clock no */
.number, .phone { direction: ltr; unicode-bidi: isolate; }`,
        notes: [
          'The first four rules came out of the program. The rest are the four lines that it had reported.',
          '`--on` is the only place at which the CSS asks about the direction.'
        ] },
      { label: 'logical.js: left becomes start', lang: 'js',
        code: `import postcss from 'postcss';

const NAME = [
  [/^(margin|padding|border)-left/, '$1-inline-start'],
  [/^(margin|padding|border)-right/, '$1-inline-end'],
  [/^left$/, 'inset-inline-start'], [/^right$/, 'inset-inline-end'],
  [/^border-top-left-radius$/, 'border-start-start-radius'],
  [/^border-top-right-radius$/, 'border-start-end-radius'],
  [/^border-bottom-left-radius$/, 'border-end-start-radius'],
  [/^border-bottom-right-radius$/, 'border-end-end-radius'],
];
// There is no logical spelling for these. A person has to look.
const LOOK = [
  ['transform', /translate(X|3d)?\\(|skew|rotate/], ['translate', /./],
  ['box-shadow', /(^|,)\\s*(inset\\s+)?-?[1-9.]/], ['text-shadow', /^-?[1-9.]/],
  ['background', /to (left|right)|\\b(left|right)\\b/],
  ['background-position', /left|right|%/], ['transform-origin', /left|right/],
];

// left and right become start and end. Returns the CSS and what is left over.
export function toLogical(css) {
  const root = postcss.parse(css), look = [];
  let changed = 0;
  root.walkDecls(d => {
    const { prop, value } = d;
    for (const [from, to] of NAME) if (from.test(d.prop)) d.prop = d.prop.replace(from, to);
    if (/^(text-align|float|clear)$/.test(prop)) {
      const [start, end] = prop === 'text-align' ? ['start', 'end'] : ['inline-start', 'inline-end'];
      d.value = value.replace(/\\bleft\\b/, start).replace(/\\bright\\b/, end);
    }
    const four = value.split(/\\s+/);                     // margin: top right bottom left
    if (/^(margin|padding)$/.test(prop) && four.length === 4 && four[1] !== four[3]) {
      d.before({ prop: \`\${prop}-block\`, value: \`\${four[0]} \${four[2]}\` });
      d.prop = \`\${prop}-inline\`; d.value = \`\${four[3]} \${four[1]}\`;
    }
    if (prop === 'border-radius' && four.length === 4 && new Set(four).size > 1) {
      look.push(\`\${prop}: \${value}\`);
    }
    if (LOOK.some(([p, v]) => p === prop && v.test(value))) look.push(\`\${prop}: \${value}\`);
    if (/^(width|height)$/.test(prop) && /px$/.test(value)) look.push(\`\${prop}: \${value} (fixed)\`);
    if (d.prop !== prop || d.value !== value) changed++;
  });
  return { css: root.toString(), changed, look };
}`,
        notes: [
          '`look` is worth more than `changed`. It is the list of the things that need a person.',
          'Running it twice changes nothing more. So it can also be used as a check in the build.'
        ] },
      { label: 'names.js, sideways.js, trial.js: the rest', lang: 'js',
        code: `const RTL = /[\\p{Script=Arabic}\\p{Script=Hebrew}\\p{Script=Syriac}\\p{Script=Thaana}\\p{Script=Nko}\\p{Script=Adlam}]/u;

// What dir="auto" does: the first letter that has a direction decides.
export function direction(text, otherwise = 'ltr') {
  for (const c of text) {
    if (!/\\p{L}/u.test(c)) continue;              // digits and signs do not count
    return RTL.test(c) ? 'rtl' : 'ltr';
  }
  return otherwise;
}

// For places without HTML: title of the window, notification, file, SMS.
// The invisible brackets keep the name together. In a page, take <bdi>.
export function isolate(name) {
  const clean = name.replace(/[\\u202A-\\u202E\\u2066-\\u2069]/g, '');  // nobody may turn us round
  return \`\\u2068\${clean}\\u2069\`;
}

const rtl = el => getComputedStyle(el).direction === 'rtl';

// How far from the beginning? From right to left, scrollLeft runs into the minus.
export const travelled = el => Math.abs(el.scrollLeft);

// "forward" means on in the reading direction, whichever way that is.
export function forward(el, by) {
  el.scrollBy({ left: rtl(el) ? -by : by });
}

// The arrow keys mean what one SEES. In a row from right to left,
// the next entry is on the left.
export function step(key, el) {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  return (key === 'ArrowRight') !== rtl(el) ? 1 : -1;
}

// A trial language: as long as a long translation, and everybody can read it.
// Figures: averages from W3C, "Text size in translation".
const factor = n => (n <= 10 ? 3 : n <= 20 ? 2 : n <= 30 ? 1.8 : n <= 50 ? 1.6 : n <= 70 ? 1.7 : 1.3);
const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', O: 'Ó' };

export function trial(message) {
  const parts = message.split(/(\\{[^}]*\\})/);            // leave {name} alone
  const text = parts.map((p, i) => (i % 2 ? p : p.replace(/[aeiouAEO]/g, c => ACCENT[c]))).join('');
  const length = message.replace(/\\{[^}]*\\}/g, '').length;
  const more = Math.max(0, Math.round(length * factor(length)) - length - 2);
  return \`[\${text}\${' lorem ipsum dolor'.repeat(20).slice(0, more)}]\`;
}`,
        notes: [
          '`direction("+49 30")` finds no letter. Then the page decides, and that is right.',
          'The trial language uses the average figures of the W3C. So a five-letter word becomes 15 characters long.'
        ] }
    ],
    demos: [
      {
        title: 'Turn the card round',
        intro: 'Real CSS in your browser. Switch over the direction, and then the way the CSS is written. The words stay English on purpose.',
        markup: `<div class="demo-controls"><label>Direction <select class="tc-d"><option value="ltr">left to right</option><option value="rtl">right to left</option></select></label><label>CSS with <select class="tc-c"><option value="phys">left and right</option><option value="logi">start and end</option></select></label><label>Text length, times <input type="range" class="tc-l" min="1" max="3" step="0.5" value="1"></label></div>
          <div class="demo-stage"><div class="tc-card phys" dir="ltr"><span class="tc-pic" aria-hidden="true">▦</span><span class="tc-t"></span><span class="tc-m"></span></div></div><p class="demo-readout tc-read" aria-live="polite"></p>`,
        css: '.tc-card{display:flow-root;max-width:24rem;border:1px solid var(--border,#8888);border-radius:6px;padding:.6rem}.tc-pic{font-size:34px;line-height:1}.tc-m{display:block;width:fit-content;border:1px solid currentColor;border-radius:6px;padding:.2rem .5rem;margin-top:.4rem}.tc-card.phys{border-left:6px solid #2563eb;text-align:left}.phys .tc-pic{float:left;margin-right:.75rem}.phys .tc-m{width:90px;overflow:hidden;white-space:nowrap;margin-left:auto}.tc-card.logi{border-inline-start:6px solid #2563eb;text-align:start}.logi .tc-pic{float:inline-start;margin-inline-end:.75rem}.logi .tc-m{margin-inline-start:auto;min-inline-size:90px}',
        js(root, G) {
          const $ = s => root.querySelector(s), long = (t, n) => { const more = Math.round(t.length * (n - 1)); return more ? `${t} ${'lorem ipsum dolor sit amet '.repeat(6).slice(0, more).trim()}` : t; };
          function show() { const c = $('.tc-card'), rtl = $('.tc-d').value === 'rtl', logi = $('.tc-c').value === 'logi', n = +$('.tc-l').value; c.dir = rtl ? 'rtl' : 'ltr'; c.className = `tc-card ${logi ? 'logi' : 'phys'}`; G.put($('.tc-t'), long('Parcel from Foxley', n)); G.put($('.tc-m'), `${long('Show more', n)} ${rtl && logi ? '←' : '→'}`); const bad = []; if (rtl && !logi) bad.push('The bar and the picture are at the end of the line, and the arrow points backwards.'); if (!logi && n > 1) bad.push('The button cuts off its text.'); G.put($('.tc-read'), bad.length ? bad.join(' ') : rtl ? 'Everything begins on the right, with the same CSS.' : n > 1 ? 'Longer texts fit.' : 'In English both look the same. That is why nobody notices.'); }
          for (const s of ['.tc-d', '.tc-c', '.tc-l']) $(s).addEventListener('input', show); show();
        },
        read: 'Begin with "left to right" and change only the CSS: no difference. Then turn the direction round.'
      },
      {
        title: 'Where does the number go?',
        intro: 'Your browser puts this line in order itself. Choose a name, and switch the box around it on and off.',
        markup: `<div class="demo-controls"><label>Sender <select class="bd-n"><option>ليلى</option><option>ליאת</option><option>Augustina</option></select></label><label>Line runs <select class="bd-d"><option value="ltr">left to right</option><option value="rtl">right to left</option></select></label><label><input type="checkbox" class="bd-b"> with bdi</label></div>
          <div class="demo-stage"><p class="bd-out"></p></div><p class="demo-readout bd-read" aria-live="polite"></p>`,
        css: '.bd-out{margin:0;font-size:22px}',
        js(root, G) {
          const $ = s => root.querySelector(s), RTL = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;
          function show() { const n = $('.bd-n').value, box = $('.bd-b').checked, out = $('.bd-out'), d = $('.bd-d').value; out.dir = d; out.replaceChildren(box ? G.el('bdi', {}, n) : document.createTextNode(n), document.createTextNode(' (3): 17 kg')); const other = RTL.test(n) !== (d === 'rtl'); G.put($('.bd-read'), box ? 'The name is in a box. The number stands after it, whichever way the name runs.' : other ? 'The name runs against the line. Look at where the 3 has gone.' : 'The name runs with the line. Without a box it is right too, by chance.'); }
          for (const s of ['.bd-n', '.bd-d', '.bd-b']) $(s).addEventListener('input', show); show();
        },
        read: 'In the memory there is always the same thing: name, bracket, 3, bracket, colon, 17 kg. Only the order in the picture changes.'
      }
    ],
    mistakes: [
      { wrong: '`direction: rtl` in the CSS.', right: '`dir="rtl"` on `<html>`, from the server.' },
      { wrong: 'A second stylesheet for Arabic with everything the other way round.', right: 'One stylesheet with `start` and `end`.' },
      { wrong: 'Writing a name straight into the sentence.', right: '`<bdi>`, or invisible brackets in plain text.' },
      { wrong: 'Mirroring all the icons.', right: 'Only those which show the direction of reading.' },
      { wrong: '`scrollBy({ left: 200 })` for "next".', right: 'Ask about the direction. In RTL it goes into the minus.' },
      { wrong: 'Fixed widths for buttons.', right: '`min-inline-size`, and let rows wrap.' },
      { wrong: 'Beginning to test when the translation comes.', right: 'A trial language and a switch for `dir`, from the first day.' }
    ],
    say: [
      'I set the direction in the HTML, with `lang` and `dir` on `html`. So text, flex, grid and tables already turn round. In the CSS I write `inline-start` and `inline-end` instead of left and right, then one stylesheet works for both.',
      'By hand there is a rest: transforms, shadows, scrolling, arrow keys and icons. I only mirror icons that show the direction of reading, so arrows but not the play button or the clock.',
      'With mixed text I put names and everything that people have typed into `bdi`, since digits and brackets have no direction of their own and otherwise jump to the wrong side. Input fields get `dir="auto"`, telephone numbers `ltr`.',
      'Texts need room: short words can become three times as long. I test with a trial language and with `dir="rtl"` in the component library. That finds almost everything without anybody reading Arabic. For the language itself I ask somebody who does.'
    ],
    follow: [
      ['You are given an existing large application and are to make it work in Arabic. How do you go about it?', 'First count: how many lines with `left` and `right`, how many libraries from outside, which pages do the first customers need? Then in this order. Rewrite the CSS automatically, in several small changes, with pictures for comparison in English: nothing may move. Switch on the lint rule on the same day. Then turn on `dir="rtl"` and go through the most important pages with a list. The libraries are the unknown quantity, so I look at them in the first week and not at the end. And from the beginning I look for one person who reads Arabic, for one hour a week.'],
      ['What do :dir(rtl) and [dir="rtl"] have in common, and what is different?', '`[dir="rtl"]` looks at an **attribute**, so it only finds the element on which it stands. In order to reach something inside, one writes `[dir="rtl"] .icon`, and this goes wrong if there is an English part in the Arabic page. `:dir(rtl)` looks at the direction that really applies to the element, also with `dir="auto"`. That is more accurate, and it is in all the large browsers since the end of 2023. In this guide I set a variable at the attribute, because it is inherited. With an English island, one has to set it back there too, `[dir="ltr"] { --on: 1 }`.'],
      ['How do you deal with input fields?', '`dir="auto"`, so the field turns round as soon as the first letter has been typed. For e-mail, web addresses and card numbers always `ltr`, but with the text at the side where the reader begins. The placeholder is a trap: with `auto` the content counts, not the placeholder, so an Arabic placeholder can stand on the wrong side in an empty field. And if you want to know the direction on the server, there is `dirname`: then the browser sends the direction along with the text. This is an old and little known attribute.'],
      ['Does vertical writing belong to it too?', 'With logical properties you get it almost for nothing, since `inline` and `block` turn along with `writing-mode`. For Japanese and Chinese most websites are horizontal though, so I would not plan it unless somebody asks. In Mongolian it is the ordinary direction. What is useful now: thinking in `inline` and `block` instead of "width and height". Then the vertical heading in a narrow table column is no special case any more either.'],
      ['Why not simply generate a second stylesheet automatically?', 'This has been done for many years, with tools which write `right` for each `left`. It works. But there are two files that have to be loaded and kept apart, and one cannot have both directions on one page, such as an English quotation in an Arabic article. Logical properties do it in one file. If an old application uses such a tool and it runs, I would leave it and write only the new things logically. There is no prize for the move alone.']
    ],
    quiz: [
      ['Where does the direction belong?', 'In the HTML, `dir` on `<html>`. Not in the CSS.'],
      ['What does margin-right become?', '`margin-inline-end`.'],
      ['Why does "(3)" end up before the name?', 'Digits and brackets have no direction of their own and go along with the letters next to them.'],
      ['What does <bdi> do?', 'It isolates the text and works out its direction from the first letter that has one.'],
      ['Which of these is mirrored: play, forward arrow, clock?', 'Only the forward arrow.'],
      ['How does scrollLeft behave in RTL?', '0 at the beginning on the right, and then increasingly negative.'],
      ['How much longer do words of up to ten characters become on average?', 'Two to three times as long, according to the W3C.']
    ],
    takeaways: [
      'Direction in the HTML.',
      'At the beginning, not on the left.',
      'A box around every name.',
      'Only what shows the reading direction is mirrored.',
      'Scrolling and arrow keys need a sign.',
      'Short words grow the most.',
      'A trial language finds most of it.',
      'For the language itself you need a person.'
    ],
    related: ['i18n-basics', 'i18n-at-scale', 'translating-react-app', 'tabs-widget', 'modern-css-production'],
    staff: [
      'Forbid left and right by lint, from Monday on.',
      'Three test customers: Hebrew name, 60 letters, one letter.',
      'Try out each library with dir="rtl" before choosing it.',
      'One list decides about language and direction.'
    ],
    sources: [
      ['W3C: Structural markup and right-to-left text in HTML', 'https://www.w3.org/International/questions/qa-html-dir'],
      ['W3C: Inline markup and bidirectional text in HTML', 'https://w3.org/International/articles/inline-bidi-markup/index.en.html'],
      ['W3C: Text size in translation', 'https://www.w3.org/International/articles/article-text-size/index.en'],
      ['MDN: CSS logical properties and values', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values'],
      ['Firefox: RTL guidelines', 'https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html'],
      ['MDN: Element.scrollLeft', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft'],
      ['MDN: The bdi element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/bdi']
    ],
    portal: {
      good: [
        '`<html lang="ar" dir="rtl">` from the server, never via CSS. Text, flex, grid and tables turn round by themselves. In the CSS **start and end**: `margin-inline-start`, `inset-inline-end`, `text-align: start`. By hand: `transform`, shadows, `scrollLeft` (runs into the minus), arrow keys (what one sees counts), icons. Mirror only what shows the reading direction: arrows yes; play, clock, tick, logo no.',
        '**Names in `<bdi>`**, since digits and brackets have no direction and otherwise jump. Input fields `dir="auto"`, telephone numbers `ltr`. Without HTML: U+2068 … U+2069, and remove such characters from the name first. Short words become 2 to 3 times as long: `min-inline-size` instead of `width`, `flex-wrap`. Test with a trial language, `dir="rtl"` in the component library and a lint rule against `left`/`right`.'
      ],
      code: { lang: 'css', tags: ['i18n', 'rtl', 'bidi', 'logical-properties'], src: "/* <html lang=\"ar\" dir=\"rtl\">   <bdi>{name}</bdi>   <textarea dir=\"auto\">   <a dir=\"ltr\">+44 …</a> */\n:root { --on: 1; }\n[dir=\"rtl\"] { --on: -1; }                 /* for what has no start and end */\n\n.card {\n  display: flex; flex-wrap: wrap; gap: 1rem;\n  padding-inline: 1rem;\n  border-inline-start: 4px solid var(--action);\n  text-align: start;\n}\n.card > .text { flex: 1 1 12rem; min-inline-size: 0; overflow-wrap: anywhere; }\n.card > .more { margin-inline-start: auto; min-inline-size: 6rem; }   /* not width */\n.icon-forward { scale: var(--on) 1; }\n.drawer { inset-inline-end: 0; translate: calc(100% * var(--on)); }\n\n/* JavaScript\n   const rtl = el => getComputedStyle(el).direction === 'rtl';\n   next:      el.scrollBy({ left: rtl(el) ? -200 : 200 })\n   position:  Math.abs(el.scrollLeft)\n   ArrowLeft in a row = forward in RTL\n   title:     '\\u2068' + name + '\\u2069'                                      */" }
    }
  });
})();
