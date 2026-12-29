(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('rtl-layout', {
    schema: 3,
    id: 'rtl-layout',
    track: 'i18n',
    order: 6,
    level: 'Hard',
    title: 'Layout for any language: RTL, bidirectional text, logical CSS properties and text expansion',
    concepts: ['internationalisation', 'css', 'rtl', 'layout'],
    verified: '2026-12-29',
    goal: 'After this guide you can build one layout that works for English as well as for Arabic, without a second stylesheet.',
    ask: ['What does `dir="rtl"` turn round by itself, and what not?', 'Why do numbers and brackets jump to the wrong side?', 'Which icons are mirrored, and which are not?', 'How do you test this if nobody in the team reads Arabic?'],
    plain: 'English is read from left to right. Arabic, Hebrew and Urdu are read from right to left. For these readers a page begins at the **right**: the menu is there, the text starts there, and "next" points to the left. Does one have to build everything twice? No. The browser does most of it by itself, if you say the direction and stop writing "left" and "right" in your CSS. The rest is a short list, and this guide goes through it.',
    start: {
      know: 'You know margin, padding and flex in CSS, and that texts for other languages come from a file.',
      need: 'One change in thinking: do not say **left** and **right**, but **start** and **end**. The start is where one begins to read. In English that is the left, in Arabic the right.'
    },
    words: [
      ['LTR', 'Left to right, such as English and Hindi.'], ['RTL', 'Right to left, such as Arabic, Hebrew and Urdu.'], ['dir', 'The attribute that says the direction.'], ['inline', 'The direction in which a line of text runs.'], ['block', 'The direction in which paragraphs follow each other, usually downwards.'], ['Logical property', 'A CSS property with start and end instead of left and right.'], ['Bidirectional text', 'Both directions in one line, "bidi" for short.'], ['Isolate', 'To pack a piece of text so that it does not disturb its surroundings.'], ['<bdi>', 'The HTML element that does this.'], ['Mirroring', 'To turn a picture round, left becomes right.'], ['Text expansion', 'Translated texts are longer.'], ['Trial language', 'An artificial translation for testing.'],
      ['Fallback font', 'The next font in the list, if the first one does not have a character.'],
      ['unicode-range', 'Says which characters a font file contains. The browser only loads it if one of them occurs.']
    ],
    big: [
      { figure: 'both' },
      { ordered: ['Say the direction in the HTML.', 'Write start and end in the CSS.', 'Mixed text: pack names.', 'Icons, movements and keys.', 'Leave room for longer words.', 'Test without knowing the language.'] }
    ],
    lesson: [
      {
        title: 'Say the direction in the HTML',
        body: [
          { word: ['LTR', 'Most languages run from left to right. It is the default.'] },
          { word: ['RTL', 'For the others you have to tell the browser.'] },
          { word: ['dir', 'The attribute goes on `<html>`, next to the language:'] },
          { code: { label: 'page.html', lang: 'html', src: "<html lang=\"ar\" dir=\"rtl\">" } },
          'With this one word, a lot turns round by itself. Text begins at the right. The columns of flex, grid and tables start there too. Even the scroll bar can change sides.',
          { play: { id: 'dir', title: 'Try it: one word turns the page', height: 210, html: "<style>\n  .row { display: flex; gap: 8px; }\n  .row div { padding: 10px; background: #dbe9ff; color: #111; border-radius: 8px; }\n  .late { position: relative; } \n  .late b { position: absolute; left: 0; }\n</style>\n<button onclick=\"const p = document.querySelector('#page'); p.dir = p.dir === 'rtl' ? 'ltr' : 'rtl'\">Turn round</button>\n<div id=\"page\" dir=\"ltr\">\n  <h3>Your basket</h3>\n  <div class=\"row\"><div>1. Pen</div><div>2. Bag</div><div>3. Book</div></div>\n  <p class=\"late\"><b>I am fixed at the left</b></p>\n</div>", task: 'What stays where it is? Look at its line in the CSS.' } },
          'The direction belongs in the **HTML**, not in the CSS (`direction: rtl`). It is part of the content. A screen reader, a search engine and a page without CSS need it as well. And the server should send it, otherwise the page turns round in front of the reader\'s eyes.',
          { think: { q: 'An English quotation is in an Arabic page. What do you do?', a: 'Give this part its own `lang="en" dir="ltr"`. The attribute works on every element, not only on `<html>`.' } }
        ]
      },
      {
        title: 'Write start and end',
        body: [
          'What does not turn round is what you have fixed with "left" and "right". For everything of this kind there is a second name:',
          { word: ['inline', 'The direction along a line of text. In English from left to right, in Arabic from right to left.'] },
          { word: ['block', 'The direction from paragraph to paragraph, so usually from top to bottom.'] },
          { word: ['Logical property', 'These properties speak of start and end in these two directions:'] },
          { table: { title: 'Old and new', head: ['Instead of', 'write'], rows: [
            ['`margin-left`', '`margin-inline-start`'],
            ['`padding-right`', '`padding-inline-end`'],
            ['`left: 0` (position)', '`inset-inline-start: 0`'],
            ['`text-align: left`', '`text-align: start`'],
            ['`border-left`', '`border-inline-start`'],
            ['`width`, `height`', '`inline-size`, `block-size`']
          ] } },
          { play: { id: 'logical', title: 'Try it: physical and logical', height: 230, html: "<style>\n  .box { padding: 10px; margin: 8px 0; background: #eee; color: #111; }\n  .old { border-left: 6px solid crimson; text-align: left; padding-left: 20px; }\n  .new { border-inline-start: 6px solid seagreen; text-align: start; padding-inline-start: 20px; }\n</style>\n<button onclick=\"const p = document.querySelector('#page'); p.dir = p.dir === 'rtl' ? 'ltr' : 'rtl'\">Turn round</button>\n<div id=\"page\" dir=\"ltr\">\n  <div class=\"box old\">left and right</div>\n  <div class=\"box new\">start and end</div>\n</div>", task: 'Turn it round. Which box is now wrong for an Arabic reader?' } },
          'There is no disadvantage for English pages: `margin-inline-start` is there the same as `margin-left`. So write it like this from the first day, even if no Arabic is planned.',
          { think: { q: 'A shadow, `box-shadow: 4px 0 8px`, falls to the right. Is there a logical name for it?', a: 'No. Shadows and `transform` do not know start and end. For them you need a small aid, which comes in step 4.' } }
        ]
      },
      {
        title: 'Mixed text',
        body: [
          { word: ['Bidirectional text', 'In an Arabic sentence there are often English names, web addresses and numbers. The browser sorts such lines by itself: each letter knows its direction.'] },
          'But some characters have **no** direction of their own: brackets, colons, hyphens, full stops. Digits have only a weak one. They follow their neighbours, and that sometimes puts them in the wrong place. If a name comes from a person, you cannot foresee it.',
          { stepper: 'bidi' },
          { word: ['Isolate', 'The solution is to wrap the piece that runs the other way in its own element, for example `<bdi>`. Then the browser sorts it by itself, and it does not influence what is around it.'] },
          { word: ['<bdi>', 'That is what this HTML element does. Use it for everything that people have typed: names, titles, comments.'] },
          { play: { id: 'bdi', title: 'Try it: a name with and without bdi', height: 170, html: "<style>li { margin: 10px 0; }</style>\n<ul>\n  <li>\u0645\u064a\u0646\u0627: 3 orders</li>\n  <li><bdi>\u0645\u064a\u0646\u0627</bdi>: 3 orders</li>\n  <li>Asha: 3 orders</li>\n</ul>", task: 'Compare the first two lines. On which side of the name does the 3 appear?' } },
          { lines: { title: 'Three more helpers', lang: 'html', rows: [
            ['<textarea dir="auto"></textarea>', 'The first letter that is typed decides the direction.'],
            ['<input type="tel" dir="ltr">', 'Telephone numbers always run from left to right.'],
            ['\\u2068 name \\u2069', 'The same as `<bdi>`, as invisible characters, for places without HTML such as the page title.']
          ] } },
          { think: { q: 'Why does the fault not appear in the test with "Asha"?', a: 'Because Asha is written from left to right, like the text around it. It only appears if both directions meet. So your test data need at least one Arabic name.' } }
        ]
      },
      {
        title: 'Icons, movements and keys',
        body: [
          { word: ['Mirroring', 'An arrow for "next" points to the right in English, and has to point to the left in Arabic. But not every picture may be turned round:'] },
          { table: { title: 'Mirror it?', head: ['Yes: it shows the direction of reading', 'No'], rows: [
            ['arrows for next and back', 'play and pause'],
            ['a list with bullets, indent', 'a clock: it runs the same way everywhere'],
            ['a progress bar', 'a tick, a logo, a photo'],
            ['a speech bubble at the side', 'a picture with text in it']
          ] } },
          'For `transform` and shadows you need a number that knows the direction. A CSS variable is enough: 1 or -1.',
          { lines: { title: 'A helper for the rest', lang: 'css', rows: [
            [':root { --way: 1; }', 'Normal.'],
            ['[dir="rtl"] { --way: -1; }', 'Turned round. It is inherited by everything inside.'],
            ['.icon-next { transform: scaleX(var(--way)); }', 'Mirrors the icon in RTL.'],
            ['.drawer { transform: translateX(calc(100% * var(--way))); }', 'Pushes the closed drawer out on the right side.']
          ] } },
          'In JavaScript there are two things. **Scrolling:** in RTL `scrollLeft` begins at 0 and goes into the **minus**. So "next" is `scrollBy({ left: -200 })`. **Arrow keys:** the left key means "next" in RTL, because the next element is seen on the left.',
          { play: { id: 'keys', title: 'Try it: one function for both', js: "const step = (key, rtl) => {\n  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';\n  const back = rtl ? 'ArrowRight' : 'ArrowLeft';\n  return key === forward ? 1 : key === back ? -1 : 0;\n};\nfor (const rtl of [false, true])\n  console.log(rtl ? 'rtl' : 'ltr', '| ArrowRight:', step('ArrowRight', rtl), '| ArrowLeft:', step('ArrowLeft', rtl));\n\n// in the page:  const rtl = getComputedStyle(element).direction === 'rtl';", task: 'Add `ArrowUp` and `ArrowDown`. Do they depend on the direction?' } },
          { demo: 0 },
          { think: { q: 'A bar for the volume: does it grow from the right in Arabic?', a: 'Yes, usually. It is a progress in the direction of reading. But the timeline of a video stays from left to right, just as the play button does not change.' } }
        ]
      },
      {
        title: 'Leave room for longer words',
        body: [
          { word: ['Text expansion', 'Translations are rarely as long as the English text. The shorter the text, the greater the difference. "Buy" may become two or three times as long, a paragraph perhaps a third longer.'] },
          'So a button with a fixed width breaks. Better let the text decide, with a lower limit:',
          { lines: { title: 'A button that can grow', lang: 'css', rows: [
            ['.button { min-inline-size: 6rem; padding-inline: 1rem; }', 'At least this wide, and wider if necessary.'],
            ['.row { display: flex; flex-wrap: wrap; gap: 0.5rem; }', 'If it does not fit, the last one goes into the next line.'],
            ['.text { min-inline-size: 0; overflow-wrap: anywhere; }', 'Very long words may be broken.']
          ] } },
          { play: { id: 'long', title: 'Try it: a longer word', height: 200, html: "<style>\n  .bar { display: flex; gap: 8px; margin: 10px 0; width: 260px; border: 1px dashed #999; padding: 6px; }\n  .bar b { background: #dbe9ff; color: #111; padding: 8px; border-radius: 8px; }\n  .fixed b { width: 70px; overflow: hidden; white-space: nowrap; }\n  .free { flex-wrap: wrap; }\n  .free b { min-width: 70px; }\n</style>\n<div class=\"bar fixed\"><b>Add to basket</b><b>Remember</b><b>Back</b></div>\n<div class=\"bar free\"><b>Add to basket</b><b>Remember</b><b>Back</b></div>", task: 'Write a longer word instead of \"Back\". What happens in each of the two rows?' } },
          'Arabic letters also need more **height**. So no fixed heights for text, and a line height of about 1.6 instead of 1.2.',
          { think: { q: 'Is it a good idea to cut long texts off with three dots?', a: 'Only where the rest can be seen elsewhere, such as in a list with a detail page. Never for buttons. "Delete acc…" might mean "account" or "accessory".' } }
        ]
      },
      {
        title: 'Fonts for other scripts',
        body: [
          'Your brand font has 300 characters: Latin letters. What happens with `नमस्ते`?',
          { word: ['Fallback font', 'The browser goes through the list `font-family` for **each character** and takes the first font that has it. At the end it takes any font of the system. If there is none, small boxes appear.'] },
          'So the result depends on the device. On your computer it looks fine, on a cheap phone different. If you want to decide yourself, provide a font for each script:',
          { lines: { title: 'A font for Devanagari', lang: 'css', rows: [
            ['@font-face {', 'A font file is announced here. It is not loaded yet.'],
            ['  font-family: "Shop";', 'The **same** name as the Latin file. For the CSS it is then one font.'],
            ['  src: url("/fonts/shop-devanagari.woff2") format("woff2");', 'The file for this script.'],
            ['  unicode-range: U+0900-097F, U+200C-200D, U+20B9;', 'Devanagari, two invisible characters that it needs, and ₹.'],
            ['  font-display: swap;', 'Show the text at once with a font of the system, and exchange it later.'],
            ['}', 'The end.']
          ] } },
          { word: ['unicode-range', 'A statement about which characters are in the file. The browser loads it only if the page contains at least one of them. So an English reader does not load the 80 kB for Hindi.'] },
          { play: { id: 'range', title: 'Try it: which files are loaded?', task: 'Write "Hello नमस्ते" on an English page. Which files now?', js: "const files = { latin: [[0x20, 0x17f]], devanagari: [[0x900, 0x97f], [0x20b9, 0x20b9]], arabic: [[0x600, 0x6ff]] };\nconst needed = text => Object.keys(files).filter(f => [...text].some(c => files[f].some(([from, to]) => c.codePointAt(0) >= from && c.codePointAt(0) <= to)));\nfor (const text of ['Hello', 'नमस्ते', 'Price: ₹20', 'سلام']) console.log(text.padEnd(12), '->', needed(text).join(' + ') || 'none, system font');" } },
          'Look at the third line. A single ₹ on an English page loads the whole Hindi file, if ₹ appears only there. So look which file such single characters belong to.',
          'Letters are also built differently. Hindi has a line at the top and signs above and below it. Arabic has long loops downwards. With `line-height: 1.2` they touch or are cut off.',
          { lines: { title: 'A bit more air', lang: 'css', rows: [
            [':lang(hi), :lang(ar) { line-height: 1.7; }', 'Goes by the `lang` attribute, also for a single paragraph.'],
            [':lang(ar) { letter-spacing: 0; font-style: normal; }', 'Arabic letters are connected. Extra distance tears them apart. Slanted text is not usual there.'],
            ['.badge { min-block-size: 1.5rem; }', 'A minimum and no fixed height, so that it can grow.']
          ] } },
          'Bold and italic are Latin habits as well. In Arabic one emphasises with weight or colour, in Chinese hardly ever with slanted letters.',
          { think: { q: 'A Hindi page shows boxes instead of letters on an old device. What is missing?', a: 'No font on the device has these characters, and you supply none. Provide a file with Devanagari and check its `unicode-range`.' } }
        ]
      },
      {
        title: 'Test without knowing the language',
        body: [
          { word: ['Trial language', 'You do not need a translation for testing. A small program turns the English texts into longer ones with accents and brackets. You can still read them.'] },
          { play: { id: 'trial', title: 'Try it: build a trial language', js: "const marks = { a: '\u00e4', e: '\u00eb', i: '\u00ef', o: '\u00f6', u: '\u00fc' };\nfunction trial(text) {\n  const long = text.replace(/[aeiou]/g, c => marks[c]);\n  const more = '~'.repeat(Math.ceil(text.length * 0.4));\n  return '[' + long + more + ']';\n}\nconsole.log(trial('Buy'));\nconsole.log(trial('Add to basket'));\nconsole.log(trial('Your basket is empty'));", task: 'On the page there is a text without brackets. What does this tell you? And what if the last bracket is missing?' } },
          'Together with `dir="rtl"` this finds nearly everything:',
          { list: ['A text without brackets does not come from the translations. It is fixed in the code.', 'A missing last bracket: the text has been cut off.', 'Something on the wrong side: there is still a "left" or "right" in the CSS.'] },
          'Put a switch for the direction into your component library, and let picture tests run in both. A lint rule can forbid `margin-left` and its relatives. For the language itself, ask a person who reads it, ideally before the first release.',
          { demo: 1 },
          { think: { q: 'When should you begin with this?', a: 'On the first day, because it costs almost nothing then. Later you have to look through every file.' } }
        ]
      }
    ],
    deeper: [
      { title: 'An English part in an Arabic page', body: [
        'The helper `--way` is inherited. So in an English part inside an Arabic page you have to set it back: `[dir="ltr"] { --way: 1; }`. The selector `:dir(rtl)` asks for the direction that really applies, also with `dir="auto"`.'
      ] },
      { title: 'Why not mirror the stylesheet automatically?', body: [
        'There are tools that produce a second file with left and right exchanged. That works for old projects. But then there are two files to load and to check, and mixed pages are difficult. With start and end, one file is enough.'
      ] },
      { title: 'Numbers', body: [
        'A number is read from left to right in Arabic as well. Depending on the country, other digits are used. Leave that to `Intl.NumberFormat` with the right locale, and do not replace digits by hand.'
      ] },
      { title: 'An existing large app', body: [
        'First count the places with a search for `left` and `right`. A tool can exchange most of them. Then set `dir="rtl"` and go through the most important pages. Look at third-party libraries early, because you cannot change these yourself.'
      ] }
    ],
    walk: [
      'A card with a picture, a text and a button, for both directions:',
      { code: { label: 'card.css', lang: 'css', src: ":root        { --way: 1; }\n[dir=\"rtl\"]  { --way: -1; }\n[dir=\"ltr\"]  { --way: 1; }            /* an English part inside an Arabic page */\n\n.card {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 1rem;\n  padding-inline: 1rem;\n  border-inline-start: 4px solid var(--accent);\n  text-align: start;\n}\n.card > .text { flex: 1 1 12rem; min-inline-size: 0; overflow-wrap: anywhere; }\n.card > .more { margin-inline-start: auto; min-inline-size: 6rem; }\n\n.icon-next { transform: scaleX(var(--way)); }" } },
      'And the small helpers for JavaScript:',
      { code: { label: 'direction.js', lang: 'js', src: "export const isRtl = el => getComputedStyle(el).direction === 'rtl';\n\n// +1 = forward, -1 = back, 0 = neither\nexport function step(key, rtl) {\n  if (key === 'ArrowRight') return rtl ? -1 : 1;\n  if (key === 'ArrowLeft') return rtl ? 1 : -1;\n  return 0;\n}\n\n// Scrolls one step forward, whichever side that is.\nexport const next = (el, by = 200) => el.scrollBy({ left: isRtl(el) ? -by : by, behavior: 'smooth' });\n\n// How far one has scrolled, always as a positive number\nexport const scrolled = el => Math.abs(el.scrollLeft);\n\n// Packs a name for places without HTML: page title, notification, alt text.\nexport const isolate = name => '\\u2068' + name.replace(/[\\u2066-\\u2069\\u202a-\\u202e]/g, '') + '\\u2069';" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['getComputedStyle(el).direction', 'Asks the element itself, not the whole page. There may be English parts.'],
        ['Math.abs(el.scrollLeft)', 'In RTL the number is negative.'],
        ['.replace(/[\\u2066-…]/g, \'\')', 'Such invisible characters might already be in the name, and would break the packing.']
      ] } }
    ],
    mistakes: [
      { wrong: '`direction: rtl` in the CSS.', right: '`dir="rtl"` on `<html>`, sent by the server.' },
      { wrong: 'A second stylesheet for Arabic.', right: 'One stylesheet with start and end.' },
      { wrong: 'Writing a name straight into the sentence.', right: '`<bdi>`, or invisible characters in plain text.' },
      { wrong: 'Mirroring all the icons.', right: 'Only those that show the direction of reading.' },
      { wrong: 'Always `scrollBy({ left: 200 })` for "next".', right: 'Ask about the direction. In RTL it goes into the minus.' },
      { wrong: 'Fixed widths for buttons.', right: '`min-inline-size`, and let rows wrap.' },
      { wrong: 'One line height for all languages.', right: 'Scripts such as Hindi and Arabic need more. Set it with `:lang(…)`.' }
    ],
    say: [
      'I set `lang` and `dir` on `<html>`, from the server. Then text, flex, grid and tables turn round by themselves. In the CSS I write start and end instead of left and right, so one stylesheet is enough.',
      'A rest has to be done by hand: transforms, shadows, scrolling, arrow keys and icons. I mirror only icons that show the direction of reading, not the play button or the clock.',
      'Everything that people have typed goes into `<bdi>`, because digits and brackets have no strong direction of their own and otherwise jump. Text fields get `dir="auto"`, telephone numbers `ltr`.',
      'Buttons may grow, since short words can become two or three times as long. I test with a trial language and `dir="rtl"` in the component library, and ask someone who reads the language.'
    ],
    follow: [
      ['How would you bring Arabic into an existing app?', 'Exchange left and right with a tool, set `dir="rtl"`, go through the most important pages, and look at third-party libraries in the first week. A lint rule keeps new places out.'],
      ['What is the difference between [dir="rtl"] and :dir(rtl)?', 'The first looks at the attribute, so it finds only the element that has it. The second looks at the direction that really applies to an element, inherited or automatic.'],
      ['How do you handle input fields?', '`dir="auto"` for free text. Always `ltr` for email, web addresses, telephone and card numbers.'],
      ['Does this also cover vertical writing?', 'Partly. Logical properties work there too, because inline and block then turn by a quarter. A real layout still has to be checked by someone who reads it.'],
      ['How do you provide fonts for several scripts?', 'One file per script with the same `font-family` and its own `unicode-range`. The browser only loads what occurs on the page.']
    ],
    quiz: [
      ['Where does the direction belong?', 'On `<html>`, as `dir="rtl"`.'],
      ['What is the logical name for `margin-left`?', '`margin-inline-start`.'],
      ['Why do you need `<bdi>`?', 'So that a name in another direction does not move digits and brackets around it.'],
      ['Is the play button mirrored?', 'No.'],
      ['Which sign does `scrollLeft` have in RTL?', 'It is zero at the start and then negative.'],
      ['What does a text without brackets show in the trial language?', 'It is fixed in the code and does not come from the translations.'],
      ['Why `letter-spacing: 0` for Arabic?', 'The letters are connected. An extra distance would tear them apart.']
    ],
    takeaways: [
      'Start and end, not left and right.',
      '`dir` belongs in the HTML.',
      'Pack every name in `<bdi>`.',
      'Mirror only what shows the direction of reading.',
      'Test with a trial language from the first day.'
    ],
    figures: [
      {
        id: 'both', viewBox: '0 0 360 190', title: 'The same page in both directions',
        desc: 'In LTR the menu is on the left, in RTL on the right.',
        caption: 'Start and end stay the same. Only the side on which they are changes.',
        svg: `${T(88, 20, 'ltr', 'd-bold d-mid')}${T(272, 20, 'rtl', 'd-bold d-mid')}${[0, 1].map(r => { const x = r ? 188 : 4, m = r ? x + 104 : x + 6, c = r ? x + 6 : x + 72; return `<rect class="f-grey" x="${x}" y="30" width="168" height="112" rx="8"/>` + B(m, 40, 58, 92, 'f-yellow', 'menu') + B(c, 40, 90, 40, 'f-blue', 'text') + B(r ? c : c + 28, 92, 62, 38, 'f-green', 'next') + T(x + 12, 166, r ? 'end' : 'start', 'd-dim d-small') + T(x + (r ? 130 : 136), 166, r ? 'start' : 'end', 'd-dim d-small'); }).join('')}${A('M50 162 H132')}${A('M308 162 H232')}`
      }
    ],
    steppers: [
      {
        id: 'bidi', viewBox: '0 0 360 130', title: 'Why the number jumps',
        desc: 'A name in Arabic followed by a colon and a number.',
        svg: frames([
          ['You write: name, colon, number, word. This is how it should be read.', [['name', 'f-yellow'], [':', 'f-grey'], ['3', 'f-grey'], ['orders', 'f-blue']], 'as you wrote it'],
          ['The name runs from right to left. Colon and number have no strong direction and follow it.', [['name', 'f-yellow'], [':', 'f-yellow'], ['3', 'f-yellow'], ['orders', 'f-blue']], 'they join the name'],
          ['So this whole group is turned round. Now the 3 is in front of the name.', [['3', 'f-red'], [':', 'f-red'], ['name', 'f-yellow'], ['orders', 'f-blue']], 'as people see it'],
          ['With bdi the name is packed. Colon and number belong to the English text again.', [['name', 'f-green'], [':', 'f-blue'], ['3', 'f-blue'], ['orders', 'f-blue']], 'with bdi']
        ].map(([t, list, note]) => { let x = 14; return [t, list.map(([n, c]) => { const w = n.length > 2 ? 100 : 44, s = B(x, 24, w, 44, c, n); x += w + 12; return s; }).join('') + T(180, 104, note, 'd-bold d-mid')]; }))
      }
    ],
    demos: [
      {
        title: 'Mirror it or not?',
        intro: 'The page is in Arabic. Decide for each icon.',
        markup: `<div class="demo-stage"><b class="rl-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Mirror</button><button type="button" data-a="0">Leave it</button><button type="button" class="rl-n">Next</button></div><p class="demo-readout rl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['An arrow for the next page', 1, 'It shows the direction of reading.'], ['The play button of a video', 0, 'It stands for a device, and is the same everywhere.'], ['A clock', 0, 'Clocks run the same way in every country.'], ['A progress bar', 1, 'It fills up in the direction of reading.'], ['The logo of the company', 0, 'A mirrored logo is another logo.'], ['An arrow for undo, bent to the left', 1, 'It means "back", and back is on the right here.']]; let at = 0;
          const draw = () => { G.put($('.rl-q'), Q[at][0]); G.put($('.rl-r'), 'Icon ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rl-r'), (+b.dataset.a === a ? 'Right. ' : a ? 'Better mirror it. ' : 'Better leave it. ') + w); });
          $('.rl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'One question decides: does it show the direction of reading?'
      },
      {
        title: 'Test a small card',
        intro: 'Switch the direction and the trial language. The card has two faults.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="rt-d"> Right to left</label><label><input type="checkbox" class="rt-t"> Trial language</label><label><input type="checkbox" class="rt-f"> Faults repaired</label></div><div class="demo-stage"><div class="rt-c"><b class="rt-h"></b><span class="rt-b"></span></div></div><p class="demo-readout rt-r" aria-live="polite"></p>`,
        css: '.rt-c{display:flex;flex-wrap:wrap;gap:10px;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:12px}.rt-b{background:var(--accent);color:var(--card);border-radius:8px;padding:6px 10px;white-space:nowrap;overflow:hidden}',
        js(root, G) {
          const $ = s => root.querySelector(s), t = (s, on) => on ? '[' + s.replace(/[aeiou]/g, c => ({ a: 'ä', e: 'ë', i: 'ï', o: 'ö', u: 'ü' })[c]) + '~'.repeat(Math.ceil(s.length * 0.4)) + ']' : s;
          const draw = () => { const d = $('.rt-d').checked, l = $('.rt-t').checked, f = $('.rt-f').checked, c = $('.rt-c'), b = $('.rt-b'); c.dir = d ? 'rtl' : 'ltr'; G.put($('.rt-h'), t('Your basket', l)); G.put(b, t('Checkout', l)); c.style.borderLeft = f ? '' : '6px solid var(--accent)'; c.style.borderInlineStart = f ? '6px solid var(--accent)' : ''; if (f) c.style.borderLeft = d ? '' : c.style.borderLeft; b.style.width = f ? 'auto' : '84px'; const p = []; if (d && !f) p.push('The coloured edge is still on the left. It should be at the start.'); if (l && !f) p.push('The last bracket is missing on the button. The text is cut off.'); G.put($('.rt-r'), p.join(' ') || (f && (d || l) ? 'Edge and button are right.' : 'In English and from left to right one sees no fault.')); };
          for (const s of ['.rt-d', '.rt-t', '.rt-f']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Nobody has to read Arabic to find these two faults.'
      }
    ],
    prereqs: [['i18n-basics', 'languages, whole sentences and formats'], ['css-basics', 'margin, padding and flex'], ['translating-react-app', 'where the texts come from']],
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
      good: ['`<html lang="ar" dir="rtl">` from the server, never via CSS. Text, flex, grid and tables turn round by themselves. In the CSS **start and end**: `margin-inline-start`, `inset-inline-end`, `text-align: start`. By hand: `transform`, shadows, `scrollLeft` (goes into the minus), arrow keys and icons. Mirror only what shows the direction of reading: arrows yes; play, clock, tick, logo no.', '**Names in `<bdi>`**, since digits and brackets have no strong direction and otherwise jump. Text fields `dir="auto"`, telephone numbers `ltr`. Without HTML: U+2068 … U+2069, and remove such characters from the name first. Short words become 2 to 3 times as long: `min-inline-size` instead of `width`, `flex-wrap`. Test with a trial language, `dir="rtl"` in the component library, and a lint rule against `left` and `right`.'],
      code: { lang: 'css', tags: ['i18n', 'rtl', 'bidi', 'logical-properties'], src: "/* <html lang=\"ar\" dir=\"rtl\">   <bdi>{name}</bdi>   <textarea dir=\"auto\"> */\n:root { --way: 1; }\n[dir=\"rtl\"] { --way: -1; }                /* for what has no start and end */\n[dir=\"ltr\"] { --way: 1; }\n\n.card {\n  display: flex; flex-wrap: wrap; gap: 1rem;\n  padding-inline: 1rem;\n  border-inline-start: 4px solid var(--accent);\n  text-align: start;\n}\n.card > .text { flex: 1 1 12rem; min-inline-size: 0; overflow-wrap: anywhere; }\n.card > .more { margin-inline-start: auto; min-inline-size: 6rem; }   /* not width */\n.icon-next { transform: scaleX(var(--way)); }\n\n/* JavaScript\n   const rtl = el => getComputedStyle(el).direction === 'rtl';\n   next:      el.scrollBy({ left: rtl(el) ? -200 : 200 })\n   position:  Math.abs(el.scrollLeft)\n   ArrowLeft in a row = forward in RTL\n   title:     '\\u2068' + name + '\\u2069'                    */" }
    }
  });
})();
