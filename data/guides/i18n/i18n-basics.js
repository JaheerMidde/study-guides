(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('i18n-basics', {
    schema: 3,
    id: 'i18n-basics',
    track: 'i18n',
    order: 1,
    level: 'Easy',
    title: 'Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings',
    concepts: ['internationalisation', 'unicode', 'locales'],
    verified: '2026-12-29',
    goal: 'After this guide you know what has to be prepared in the code before an app can appear in several languages.',
    ask: ['What is the difference between **internationalisation** and **localisation**?', 'What do tags such as `en-IN` and `zh-Hant-TW` mean, and how do you **choose** the language for a visitor?', 'Why can you not build a sentence by **joining pieces**, and how do **plurals** work?', 'Why is the `length` of a text not the number of characters that a person sees?'],
    plain: 'Your app is in English. Now it should also appear in Hindi and Arabic. Is it enough to translate the texts?',
    start: {
      know: 'You know HTML, and strings and objects in JavaScript.',
      need: 'Translating is the **last** step. Before it, the code must get rid of some assumptions: that text runs from left to right, that there are two plural forms, that dates look like in English.'
    },
    words: [
      ['Internationalisation (i18n)', 'Preparing the code so that other languages are possible.'], ['Localisation (l10n)', 'Adapting it for one language and region.'], ['Locale', 'Language plus region, for example English in India.'], ['Language tag', 'The short name for it: `en-IN`.'], ['Fallback', 'What is used if something is missing.'], ['Plural category', 'The form that a language uses for a number.'], ['RTL', 'Right to left, as in Arabic and Hebrew.'], ['Unicode', 'The list of all characters in the world with numbers.'], ['Grapheme', 'What a person sees as one character.'],
      ['Input method', 'A program with which one types characters that are not on the keyboard, for example for Hindi or Japanese.'],
      ['Code point', 'The number of a character in Unicode.'],
      ['UTF-8', 'The way in which these numbers are stored as bytes.']
    ],
    big: [
      { figure: 'two' },
      'The numbers in the abbreviations are only the letters left out: **i18n** = i + 18 letters + n.',
      { table: { title: 'What changes from language to language?', head: ['Topic', 'English', 'Another language'], rows: [['Date', '12/27/2026 (USA)', '27/12/2026 (India)'], ['Number', '1,234.5', '1.234,5 (German)'], ['Plural forms', '2', '1 in Japanese, 6 in Arabic'], ['Direction', 'left to right', 'right to left in Arabic'], ['Length of the text', 'short', 'German often a third longer']] } }
    ],
    lesson: [
      {
        title: 'Naming a language',
        body: [
          { word: ['Internationalisation (i18n)', 'You do it **once**, in the code.'] },
          { word: ['Localisation (l10n)', 'You do it for **each** language.'] },
          { word: ['Language tag', 'Built from up to three parts:'] },
          { lines: { title: 'Reading a tag', lang: 'text', rows: [
            ['en', 'Only the language: English.'],
            ['en-IN', 'Language and region: English in India. Dates, currency and digits as usual there.'],
            ['zh-Hant-TW', 'Language, script, region: Chinese, traditional script, Taiwan.']
          ] } },
          { word: ['Locale', 'So a language is **not** a country. In India people speak many languages, and Spanish is spoken in more than 20 countries.'] },
          { think: { q: 'Why is a flag a bad button for a language?', a: 'It stands for a country. Which flag would you take for English, and which for Hindi and Tamil? Write the name in its own language: "हिन्दी".' } }
        ]
      },
      {
        title: 'Which language does the visitor get?',
        body: [
          'Ask in this order and take the first answer:',
          { ordered: ['The **address**: `/hi/products`. Whoever shares a link shares the language as well.', 'What the user has **chosen** before (cookie or profile).', 'What the **browser** prefers: the header `Accept-Language`.', 'Your default language.'] },
          { word: ['Fallback', 'Somebody wants `en-AU`, but you have only `en`. Then take `en`.'] },
          { play: { id: 'pick', title: 'Try it: choose a language', wait: 100, js: "const available = ['en', 'hi', 'ar'];\n\nfunction choose(wanted) {\n  for (const tag of wanted) {\n    if (available.includes(tag)) return tag;\n    const language = tag.split('-')[0];\n    if (available.includes(language)) return language;\n  }\n  return 'en';\n}\n\nconsole.log(choose(['hi-IN', 'en']));\nconsole.log(choose(['ta-IN', 'en-IN']));\nconsole.log(choose(['fr']));", task: 'Add `\'fr\'` to the available ones. What changes?' } },
          'And always offer a visible button to change it. Never choose by the country of the visitor: whoever travels to Japan does not suddenly read Japanese.',
          { think: { q: 'Why is `localStorage` alone not enough for the choice?', a: 'The server cannot read it. At the first request it would not know in which language to send the page. A cookie or the address works.' } }
        ]
      },
      {
        title: 'Whole sentences with gaps',
        body: [
          'This looks harmless and is the most frequent mistake:',
          { code: { label: 'wrong', lang: 'js', src: "const text = t('Hello') + ' ' + name + ', ' + t('you have') + ' ' + n + ' ' + t('messages');" } },
          'In other languages the **order** is different. In Hindi, for example, the verb comes at the end. The translator gets four scraps and cannot make a sentence of them.',
          'The solution: a whole sentence with named gaps. The translator can move them:',
          { play: { id: 'gap', title: 'Try it: gaps in a sentence', wait: 100, js: "const messages = {\n  en: 'Hello {name}, your order {id} is on its way.',\n  hi: '{name}, आपका ऑर्डर {id} रास्ते में है।'\n};\n\nfunction t(locale, values) {\n  return messages[locale].replace(/\\{(\\w+)\\}/g, (all, key) => values[key] ?? all);\n}\n\nconsole.log(t('en', { name: 'Asha', id: 42 }));\nconsole.log(t('hi', { name: 'Asha', id: 42 }));", task: 'Add a third language in which the order number comes first.' } },
          { think: { q: 'The English text "Open" exists twice: on a button and as "The shop is open". May both use the same key?', a: 'No. In other languages these are two different words. Give them two keys and a note for the translator.' } }
        ]
      },
      {
        title: 'Plurals',
        body: [
          { word: ['Plural category', 'English has two: one message, two messages. Polish and Russian have more, Arabic has six, Japanese one.'] },
          'So `n === 1 ? \'message\' : \'messages\'` is only right for English. The browser knows the rules of all languages:',
          { play: { id: 'plural', title: 'Try it: the browser knows the rules', wait: 100, js: "for (const locale of ['en', 'pl', 'ar', 'ja']) {\n  const rules = new Intl.PluralRules(locale);\n  const list = [0, 1, 2, 3, 5, 11].map(n => n + ' ' + rules.select(n));\n  console.log(locale + ':', list.join(', '));\n}", task: 'Add `hi`. Look at the number 0 there.' } },
          'You store one text for each category. In practice a library does it, such as next-intl, react-i18next or FormatJS:',
          { code: { label: 'a message with plural', lang: 'text', src: '{count, plural,\n  =0 {No messages}\n  one {# message}\n  other {# messages}\n}', notes: ['This way of writing is called **ICU MessageFormat**. `#` is the number.'] } },
          { demo: 0 },
          { think: { q: 'Which form does every language have?', a: '`other`. So this text must always exist.' } }
        ]
      },
      {
        title: 'Direction and layout',
        body: [
          { word: ['RTL', 'The whole page is mirrored: the menu is on the right, the text begins on the right.'] },
          { lines: { title: 'At the very top of the page', lang: 'html', rows: [
            ['<html lang="ar" dir="rtl">', '`lang`: for screen readers and hyphenation. `dir`: for the direction. One does not replace the other.']
          ] } },
          'And in the CSS, do not write "left" and "right", but "start" and "end":',
          { play: { id: 'rtl', title: 'Try it: turn the page round', height: 110, task: 'Change `dir="ltr"` to `dir="rtl"`. The line moves by itself. Then replace `border-inline-start` with `border-left` and try again.', html: "<style>\n  .note {\n    border-inline-start: 6px solid steelblue;\n    padding-inline-start: 12px;\n  }\n</style>\n\n<div dir=\"ltr\">\n  <p class=\"note\">A note with a line at the beginning</p>\n</div>" } },
          'Also leave **space**: other languages are often longer. A button with a fixed width of 80 px breaks at the first translation.',
          { figure: 'mirror' },
          { think: { q: 'Which arrow must be mirrored in Arabic: "next" or "play"?', a: '"Next", because "forward" goes to the left there. The play symbol stays as it is.' } }
        ]
      },
      {
        title: 'Characters, and testing',
        body: [
          { word: ['Unicode', 'JavaScript stores strings in small units. Some characters need two or more of them.'] },
          { word: ['Grapheme', 'For a person it is one character, for `length` perhaps eight.'] },
          { play: { id: 'len', title: 'Try it: how long is it?', wait: 100, js: "const count = text => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].length;\n\nfor (const text of ['Pen', '👍', '👨‍👩‍👧', 'नमस्ते']) {\n  console.log(text, 'length', text.length, 'seen', count(text));\n}", task: 'What does `\'👍\'.slice(0, 1)` give?' } },
          'So do not cut texts with `slice` if they come from people. Use `Intl.Segmenter`, or let CSS do it with `text-overflow: ellipsis`.',
          'How do you test before a translation is there? With a **pretend language**: "Save" becomes "[Šàvé ~~~]". What still appears in normal English is written directly in the code. What is cut off has too little space.',
          { demo: 1 },
          { think: { q: 'A form has the fields "First name" and "Last name". What is the problem?', a: 'Many people in the world have only one name or another order. One field "Full name" fits everybody.' } }
        ]
      },
      {
        title: 'From the number to the byte',
        body: [
          '"Unicode" and "UTF-8" are often used as if they were the same. They are two steps:',
          { word: ['Code point', 'Unicode gives each character a number. `A` is 65, `₹` is 8377, `👍` is 128077. One writes them as U+20B9, in the sixteen system.'] },
          { word: ['UTF-8', 'The rule for turning this number into bytes. Small numbers need one byte, larger ones two to four.'] },
          { play: { id: 'bytes', title: 'Try it: one character, several lengths', task: "Add 'नि' and 'é'. Which three numbers can differ?", js: "for (const text of ['A', 'é', '₹', '👍', 'नि']) {\n  const points = [...text].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase());\n  const bytes = new TextEncoder().encode(text);\n  console.log(text, '| length', text.length, '| code points', points.join(' '), '| bytes', bytes.length, '|', [...bytes].map(b => b.toString(16)).join(' '));\n}" } },
          'Three numbers for one character: `length` counts pieces of 16 bits, `[...text]` counts code points, and the encoder counts bytes. The one that a person would say stands in none of them. For the reader `नि` is **one** character, and it consists of two code points. Only `Intl.Segmenter` counts like a person.',
          'What do you need which one for? A limit in the database is often meant in bytes. A limit in a form should count what people see.',
          'Now you can also explain the best known mistake. `Ã©` instead of `é` means: the text was stored as UTF-8 and read as something else. The two bytes `c3 a9` became two characters. The remedy: `<meta charset="utf-8">` as the first thing in the `<head>`, and the same in every file and database.',
          { think: { q: 'A database column has room for 20 bytes. How many Hindi characters fit in?', a: 'Hardly seven: each code point needs three bytes, and many visible characters consist of two of them. So count bytes before you store, or take a type that counts characters.' } },
          '# Typing in other languages',
          'Not everybody has a key for each of their letters. Japanese has thousands of characters. How does one type them?',
          { word: ['Input method', 'One types sounds, for example "nihon", and a small window suggests characters. With Enter or the space bar one chooses. This is also called an IME.'] },
          'For your code this has a consequence that few people know. The **Enter** with which somebody chooses a word also arrives in your `keydown`. If your chat sends at Enter, half words are sent!',
          { lines: { title: 'Send with Enter, but correctly', lang: 'js', rows: [
            ["field.addEventListener('keydown', event => {", 'Runs with each key.'],
            ["  if (event.key !== 'Enter' || event.shiftKey) return;", 'Other keys, and a new line with Shift.'],
            ['  if (event.isComposing) return;', 'The person is just choosing a word. This Enter is not for us.'],
            ['  event.preventDefault();', 'No new line in the field.'],
            ['  send(field.value);', 'Only now send.'],
            ['});', 'The end.']
          ] } },
          'With live search it is the same. During the choosing `input` comes with half words. Wait for `compositionend`, or ignore `input` while `isComposing` is true.',
          'Shortcuts are another trap. `event.key` is the character, `event.code` the place of the key. On a French keyboard, A and Q are exchanged. For "Ctrl + S" one means the letter, so `key`. For the movement keys W A S D in a game one means the place, so `code`.',
          { table: { title: 'Three more differences', head: ['Language', 'What is different'], rows: [
            ['German', '`[` and `{` need a combination of keys. So do not use them as a shortcut.'],
            ['Hindi, Arabic', 'many people switch between two keyboards. `event.key` may give `स` instead of `s`.'],
            ['phone', 'often no real keys at all. `key` may be "Unidentified". React to `input`.']
          ] } },
          { think: { q: 'Your chat sends unfinished words with Japanese users. What is missing?', a: 'The check `event.isComposing`. The Enter that only confirms a word must not send.' } },
          '# Upper and lower case are not the same everywhere',
          "`'title'.toUpperCase()` gives \"TITLE\". Always? In Turkish there are two different letters i: one with a dot, `i` and `İ`, and one without, `ı` and `I`.",
          { play: { id: 'case', title: 'Try it: the Turkish i', task: "Compare `'FILE'.toLowerCase()` with `'FILE'.toLocaleLowerCase('tr')`.", js: "console.log('title'.toUpperCase(), '|', 'title'.toLocaleUpperCase('tr'));\nconsole.log('IŞIK'.toLowerCase(), '|', 'IŞIK'.toLocaleLowerCase('tr'));\nconsole.log('straße'.toUpperCase(), 'length', 'straße'.length, '->', 'straße'.toUpperCase().length);\nconst same = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;\nconsole.log(same('Asha', 'ASHA'), same('resume', 'résumé'));" } },
          'Two rules follow from this:',
          { list: ['**For people**: `toLocaleUpperCase(language)`, or leave it to CSS with `text-transform: uppercase`. CSS goes by the `lang` of the page.', "**For machines** (keys, file names, comparisons in the code): `toLowerCase()` without a language. Otherwise `'FILE'` suddenly becomes `'fıle'` on a Turkish server, and the comparison fails."] },
          'And many scripts have no capital letters at all: Hindi, Arabic, Chinese, Japanese. If your design makes something important **only** by capitals, nothing remains of it there.',
          { think: { q: 'Why does the German word become longer in capitals?', a: '`ß` has no usual capital of its own there and becomes "SS". So never assume that a text has the same length afterwards.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Search engines', body: [
        'Each language gets an address of its own. With `<link rel="alternate" hreflang="hi" href="…">` you tell the search engine which pages belong together.'
      ] },
      { title: 'A link inside a sentence', body: [
        'Do not cut it into three texts. Libraries know markers for this: "Read our <terms>conditions</terms>." The translator can move the marked part.'
      ] },
      { title: 'Sorting and comparing', body: [
        '`sort()` puts "ä" after "z". `Intl.Collator` sorts as people in this language expect. And "é" can be stored in two ways, so use `normalize()` before comparing.'
      ] },
      { title: 'Names in the middle of a sentence', body: [
        'An Arabic name in an English sentence can mix up the punctuation. Put names of users into `<bdi>`, then the directions stay separate.'
      ] }
    ],
    walk: [
      'A small translation function with everything that matters: fallback, gaps and plurals:',
      { play: { id: 'mini', title: 'A mini library', wait: 100, js: "const texts = {\n  en: {\n    greeting: 'Hello {name}',\n    messages: { one: '{n} message', other: '{n} messages' }\n  },\n  pl: {\n    messages: { one: '{n} wiadomość', few: '{n} wiadomości', many: '{n} wiadomości', other: '{n} wiadomości' }\n  }\n};\n\nfunction translator(locale) {\n  const plural = new Intl.PluralRules(locale);\n  const number = new Intl.NumberFormat(locale);\n\n  return function t(key, values = {}) {\n    let text = texts[locale]?.[key];\n    if (text === undefined) {\n      console.log('missing:', locale, key);\n      text = texts.en[key];\n    }\n    if (typeof text === 'object') text = text[plural.select(values.n)] ?? text.other;\n    return text.replace(/\\{(\\w+)\\}/g, (all, k) =>\n      typeof values[k] === 'number' ? number.format(values[k]) : values[k] ?? all);\n  };\n}\n\nconst en = translator('en');\nconst pl = translator('pl');\n\nconsole.log(en('messages', { n: 1 }));\nconsole.log(en('messages', { n: 1234 }));\nconsole.log(pl('messages', { n: 3 }));\nconsole.log(pl('greeting', { name: 'Asha' }));", task: 'Add the Polish greeting: `Cześć {name}`. Then the message "missing" disappears.' } },
      { lines: { title: 'The four ideas', lang: 'js', rows: [
        ['texts[locale]?.[key]', 'Look for the text in the right language.'],
        ['texts.en[key]', 'If it is missing: note it, and take English.'],
        ['text[plural.select(values.n)] ?? text.other', 'The right plural form, otherwise `other`.'],
        ['number.format(values[k])', 'Numbers as is usual in this language.']
      ] } },
      'In a real project take a finished library. But now you know what it does for you.'
    ],
    mistakes: [
      { wrong: 'We translate the texts, then we are finished.', right: 'Before that: plurals, direction, dates, lengths and characters.' },
      { wrong: 'Choosing the language by country.', right: 'Address, own choice, `Accept-Language`, default.' },
      { wrong: 'Joining a sentence from pieces.', right: 'A whole sentence with named gaps.' },
      { wrong: "`n > 1 ? 's' : ''`", right: '`Intl.PluralRules`, or a library.' },
      { wrong: '`margin-left` everywhere.', right: '`margin-inline-start`, so that it also fits in Arabic.' },
      { wrong: 'Sending at every Enter.', right: 'Check `event.isComposing`. Otherwise half words are sent in Japanese or Chinese.' }
    ],
    say: [
      'Internationalisation prepares the code once, localisation adapts it for each language. A locale is language plus region, for example en-IN, and not the same as a country.',
      'I choose the language by the address, then the saved choice, then Accept-Language, with a fallback. Texts are whole sentences with gaps, and Intl.PluralRules chooses the plural form.',
      'I set lang and dir, use logical properties such as margin-inline-start, and leave space for longer texts. I count characters with Intl.Segmenter, and test early with a pretend language.'
    ],
    follow: [
      ['Where do you store the chosen language?', 'In the address or in a cookie, so that the server knows it. For logged-in users also in the profile, for mails.'],
      ['What do you do if a translation is missing?', 'Show English and note the key. For legal texts I would rather not publish.'],
      ['How do you test RTL without knowing Arabic?', 'Set `dir="rtl"` and look at everything: is something still on the wrong side? For the texts themselves I need somebody who reads the language.'],
      ['Does everybody load all languages?', 'No, only the texts of the chosen language, as a separate piece.'],
      ['What is the difference between Unicode and UTF-8?', 'Unicode gives each character a number. UTF-8 says how this number is stored as one to four bytes.'],
      ['What do you have to think of with Enter in a chat?', 'People with an input method confirm a word with it. So I ignore Enter as long as `isComposing` is true.']
    ],
    quiz: [
      ['What does i18n mean?', 'Internationalisation: i, 18 letters, n.'],
      ['What does `en-IN` say?', 'English as used in India.'],
      ['Which source comes first when choosing the language?', 'The address.'],
      ['Which plural form does every language have?', '`other`.'],
      ['Which attribute turns the direction round?', '`dir="rtl"`.'],
      ['How do you count characters that a person sees?', 'With `Intl.Segmenter`.'],
      ['How many bytes does `₹` have in UTF-8?', 'Three. In JavaScript its `length` is 1.'],
      ['`event.key` or `event.code` for a shortcut with a letter?', '`key`. `code` is the place of the key, not the letter.']
    ],
    takeaways: [
      'First prepare the code, then translate.',
      'A language is not a country, and a flag is not a language.',
      'Whole sentences with gaps, plurals by rule.',
      '`lang`, `dir`, and "start/end" instead of "left/right".',
      '`length` does not count what people see.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 180', title: 'Once in the code, then for each language',
        desc: 'One box "i18n: the code" at the top. Below it three boxes for English, Hindi and Arabic.',
        caption: 'If the top is missing, every language below becomes hard work.',
        svg: `${B(60, 10, 240, 56, 'f-green', 'i18n: prepare the code', 'once')}${A('M120 70 L70 106')}${A('M180 70 V106')}${A('M240 70 L290 106')}${B(6, 110, 110, 56, 'f-blue', 'English', 'l10n')}${B(125, 110, 110, 56, 'f-blue', 'Hindi', 'l10n')}${B(244, 110, 110, 56, 'f-blue', 'Arabic', 'l10n, RTL')}`
      },
      {
        id: 'mirror', viewBox: '0 0 360 130', title: 'The same page in two directions',
        desc: 'Left to right: menu left, text right. Right to left: mirrored.',
        caption: 'With "start" and "end" in the CSS, this happens by itself.',
        svg: `${T(86, 18, 'dir="ltr"', 'd-bold d-mid')}${T(274, 18, 'dir="rtl"', 'd-bold d-mid')}${B(6, 28, 50, 90, 'f-yellow', 'menu')}${B(60, 28, 108, 90, 'f-grey', 'text →')}${B(192, 28, 108, 90, 'f-grey', '← text')}${B(304, 28, 50, 90, 'f-yellow', 'menu')}`
      }
    ],
    demos: [
      {
        title: 'How many forms does a language have?',
        intro: 'Choose a language and move the number.',
        markup: `<div class="demo-controls"><label>Language <select class="pr-l"><option value="en">English</option><option value="hi">Hindi</option><option value="pl">Polish</option><option value="ar">Arabic</option><option value="ja">Japanese</option></select></label><label>Number <input type="range" class="pr-n" min="0" max="30" value="1"> <span class="pr-v"></span></label></div><div class="demo-stage"><p>Category: <b class="pr-c"></b></p><p>All of this language: <span class="pr-a"></span></p></div><p class="demo-readout pr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const r = new Intl.PluralRules($('.pr-l').value), n = +$('.pr-n').value, all = r.resolvedOptions().pluralCategories; $('.pr-v').textContent = n; G.put($('.pr-c'), r.select(n)); $('.pr-a').textContent = all.join(', '); G.put($('.pr-r'), all.length === 1 ? 'One form is enough for all numbers.' : 'The translator needs ' + all.length + ' texts here.'); }
          $('.pr-l').addEventListener('change', draw); $('.pr-n').addEventListener('input', draw); draw();
        },
        read: 'In Hindi, 0 belongs to the same category as 1. In Polish, 22 is "few" and 25 "many".'
      },
      {
        title: 'Make a pretend language',
        intro: 'Type an English text. The box is as narrow as a button.',
        markup: `<div class="demo-controls"><label>Text <input class="ps-t" value="Save changes"></label></div><div class="demo-stage"><p class="ps-o"></p></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '.ps-o{border:1px solid var(--line);border-radius:6px;padding:6px 10px;width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        js(root, G) {
          const $ = s => root.querySelector(s), M = { a: 'à', e: 'é', i: 'î', o: 'ö', u: 'ü', c: 'ç', n: 'ñ', s: 'š', y: 'ý' };
          function draw() { const t = $('.ps-t').value, o = '[' + [...t].map(c => M[c.toLowerCase()] ? (c === c.toLowerCase() ? M[c] : M[c.toLowerCase()].toUpperCase()) : c).join('') + ' ' + '~'.repeat(Math.ceil(t.length * .35)) + ']'; $('.ps-o').textContent = o; G.put($('.ps-r'), t.length > 10 ? 'Too long for this box. In German or Tamil it would be cut off as well.' : 'It still fits.'); }
          $('.ps-t').addEventListener('input', draw); draw();
        },
        read: 'If the closing bracket is missing on the page, the space is not enough.'
      }
    ],
    prereqs: [['html-basics', 'attributes such as `lang`'], ['js-basics', 'strings and functions'], ['css-basics', 'margin and padding']],
    related: ['intl', 'rtl-layout', 'translating-react-app', 'intl-apis', 'i18n-at-scale'],
    staff: [
      'Make untranslatable code fail the build: lint for literal text and check that all gaps match.',
      'Ship one language per visitor, decided once on the server.',
      'Put the language in the path so that caches and shared links stay correct.',
      'Name an owner for the texts and decide in advance what may fall back.'
    ],
    sources: [
      ['W3C: Localization vs. internationalization', 'https://www.w3.org/International/questions/qa-i18n'],
      ['W3C: Language tags in HTML and XML', 'https://www.w3.org/International/articles/language-tags/'],
      ['RFC 5646: Tags for identifying languages (BCP 47)', 'https://www.rfc-editor.org/rfc/rfc5646.html'],
      ['RFC 4647: Matching of language tags (lookup)', 'https://www.rfc-editor.org/rfc/rfc4647.html'],
      ['W3C: When to use language negotiation', 'https://www.w3.org/International/questions/qa-when-lang-neg'],
      ['W3C: Accept-Language used for locale setting', 'https://www.w3.org/International/questions/qa-accept-lang-locales'],
      ['W3C: Using select to link to localised content', 'https://www.w3.org/International/questions/qa-navigation-select'],
      ['Google Search: localised versions of a page (hreflang)', 'https://developers.google.com/search/docs/specialty/international/localized-versions'],
      ['CLDR: Plural rules', 'https://cldr.unicode.org/index/cldr-spec/plural-rules'],
      ['UTS #35 Part 9: MessageFormat', 'https://www.unicode.org/reports/tr35/tr35-messageFormat.html'],
      ['TC39 proposal: Intl.MessageFormat', 'https://github.com/tc39/proposal-intl-messageformat'],
      ['ICU user guide: MessageFormat 2.0', 'https://unicode-org.github.io/icu/userguide/format_parse/messages/mf2.html'],
      ['W3C: Text size in translation', 'https://www.w3.org/International/articles/article-text-size'],
      ['W3C: Inline markup and bidirectional text', 'https://www.w3.org/International/articles/inline-bidi-markup/'],
      ['RTL Styling 101 (mirroring of icons and components)', 'https://rtlstyling.com/posts/rtl-styling/'],
      ['MDN: the bdi element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/bdi'],
      ['MDN: CSS logical properties and values', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values'],
      ['MDN: hyphens', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/hyphens'],
      ['Unicode UAX #29: Text segmentation', 'https://www.unicode.org/reports/tr29/'],
      ['Unicode UAX #15: Normalisation forms', 'https://www.unicode.org/reports/tr15/'],
      ['W3C: Personal names around the world', 'https://www.w3.org/International/questions/qa-personal-names'],
      ['W3C: Why use the language attribute?', 'https://www.w3.org/International/questions/qa-lang-why'],
      ['W3C: Approaches to line breaking', 'https://www.w3.org/International/articles/typography/linebreak']
    ],
    portal: {
      good: ['Internationalisation prepares the code; localisation fills in each language. Messages are whole sentences with gaps, and plural rules choose the form.', 'Choose the language from address, saved choice and `Accept-Language`, set `lang` and `dir`, use logical CSS, and treat text by grapheme.'],
      code: { lang: 'js', tags: ['internationalisation', 'unicode', 'locales'], src: "const category = new Intl.PluralRules('pl').select(n); // 'one', 'few', 'many' or 'other'\nconst sentence = messages.pl[category] ?? messages.pl.other;\nreturn sentence.replace('{n}', n);" }
    }
  });
})();
