(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Arabic inside SVG needs its own reading direction, or the full stop lands on the wrong side.
  const AR = (x, y, s, c = 'd-text') => `<text class="${c} d-mid" direction="rtl" x="${x}" y="${y}">${s}</text>`;
  // One stepper frame: a heading, a row of up to three boxes joined by arrows, a sentence below.
  const fr = (head, boxes, out, k = 'd-text', arrows = true) => `${T(360, 24, head, 'd-title d-mid')}${boxes.map(([c, a, b], i) => B(12 + i * 246, 46, 204, 70, c, [a, M], [b, S]) + (arrows && i < boxes.length - 1 ? A(`M${218 + i * 246} 81 H${250 + i * 246}`) : '')).join('')}${B(60, 140, 600, 50, 'f-none')}${/[\u0600-\u06ff]/.test(out) ? AR(360, 171, out, k) : T(360, 171, out, k + ' d-mid')}`;

  registerGuide('i18n-basics', {
    schema: 2,
    id: 'i18n-basics', track: 'i18n', order: 1, level: 'Easy',
    title: 'Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings',
    concepts: ['internationalisation', 'unicode', 'locales'],
    verified: '2026-12-24',
    goal: 'A night train runs across several countries, and its booking page must work for Jonas who reads German, Ola who reads Polish, Samir who reads Arabic and Yuki who reads Japanese. The first version translated the English words one by one. Ola was offered "2 biletów", which is wrong Polish, and Samir saw the page laid out backwards. By the end you will be able to prepare such a page properly.',
    question: ['Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings.'],
    ask: [
      'What is the difference between **internationalisation** and **localisation**?',
      'What do tags such as `zh-Hant-TW`, `sr-Latn` and `de-CH` mean, and how do you **choose** a language for a visitor?',
      'Why can you not build a sentence by **joining pieces**, and how do **plural** forms work?',
      'Why is the `length` of a string not the number of characters that a person sees?'
    ],
    plain: 'A website was written for one language. What has to change so that people who read other languages, in other scripts and other directions, can use it properly?',
    expects: [
      'That you separate **preparing** the code from **translating** it.',
      'That you can read a language tag and know that a **locale is not a country**.',
      'That you translate **whole sentences** with named gaps and use real plural rules.',
      'That you can say what a **code point**, a code unit and a grapheme are.',
      'That you think about **right-to-left** layout, names that do not fit a form, and testing before the first translation exists.'
    ],
    words: [
      ['Internationalisation (i18n)', 'Preparing a product so that it can be adapted to any language. 18 letters stand between i and n.'],
      ['Localisation (l10n)', 'Adapting the prepared product to one language and region: texts, formats, pictures.'],
      ['Language tag', 'A short code for a language and its variant, such as `de-CH`. The rules are called BCP 47.'],
      ['Locale', 'A language with regional habits.'],
      ['Script', 'A writing system, such as Latin, Cyrillic, Arabic or Han.'],
      ['Fallback', 'What is used when the exact thing that was asked for is not there.'],
      ['Message', 'One whole text with a name, such as `ticketsBooked`, with gaps for changing values.'],
      ['Plural category', 'One of the names `zero`, `one`, `two`, `few`, `many`, `other` that tells which form of a sentence a number needs.'],
      ['Right to left (RTL)', 'Scripts such as Arabic and Hebrew, whose lines start at the right.'],
      ['Unicode', 'The standard that gives a number to every character of the world\'s writing systems.'],
      ['Code point', 'One Unicode number, such as U+0119 for the Polish ę.'],
      ['Code unit', 'The 16-bit piece that JavaScript counts with `.length`. Some code points need two.'],
      ['Grapheme', 'What a reader sees as one character. It can be made of several code points.'],
      ['Pseudo-locale', 'A made-up language generated from English to find problems early.']
    ],
    prereqs: [['html-basics', 'attributes such as `lang` and `dir` sit on HTML elements'], ['js-basics', 'strings, objects and functions in JavaScript']],
    analogy: {
      title: 'the train and its sleeping cars',
      paras: [
        'A sleeper train crosses four borders. Nobody builds a new train at each border. It builds one train that is **ready** for every country: sockets that accept several plugs, signs with room for longer words, a dining car that can change its menu. That preparation is internationalisation. It is done once, by the people who build.',
        'Before the train leaves for Poland, somebody puts in the Polish menu, the Polish signs and a steward who speaks Polish. That is localisation. It is done once for each language, and it is quick **only if** the train was built ready. A sign that is painted onto the wall, the size of the English word, has to be rebuilt for every country. In code, that sign is a text written into a button that fits only English.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 278', title: 'Prepare once, adapt many times',
        desc: 'On the left one box, the booking page prepared once: texts outside the code, sentences with gaps, a layout that works in both directions, Unicode everywhere. Arrows lead to five boxes on the right, one for each language: English, German, Polish, Arabic and Japanese.',
        caption: 'Internationalisation is done **once**. Localisation is done **for each language**.',
        svg: `${T(170, 24, 'internationalisation', 'd-title d-mid')}${T(590, 24, 'localisation', 'd-title d-mid')}${B(20, 44, 300, 220, 'f-blue', ['booking page, prepared', 'd-bold'], 'texts outside the code', 'sentences with gaps', 'layout for both directions', 'Unicode everywhere')}
          ${['en: English', 'de: German', 'pl: Polish', 'ar: Arabic', 'ja: Japanese'].map((n, i) => B(490, 40 + i * 46, 200, 36, 'f-green', n) + A(`M320 154 C400 154 400 ${58 + i * 46} 486 ${58 + i * 46}`)).join('')}`
      },
      {
        id: 'tag', viewBox: '0 0 720 260', title: 'The parts of a language tag',
        desc: 'Three tags cut into parts. zh-Hant-TW is Chinese, in traditional characters, as used in Taiwan. sr-Latn is Serbian written in Latin script, with no region. de-CH is German as used in Switzerland, with no script.',
        caption: 'The order is always **language, script, region**. Script and region are optional.',
        svg: `${['language', 'script', 'region'].map((h, i) => T(245 + i * 170, 26, h, 'd-title d-mid')).join('')}${[['zh-Hant-TW', ['zh', 'Chinese'], ['Hant', 'traditional'], ['TW', 'Taiwan']], ['sr-Latn', ['sr', 'Serbian'], ['Latn', 'Latin letters'], null], ['de-CH', ['de', 'German'], null, ['CH', 'Switzerland']]].map(([tag, ...parts], r) => T(20, 76 + r * 72, tag, 'd-mono d-bold') + parts.map((p, i) => p ? B(170 + i * 170, 44 + r * 72, 150, 56, ['f-blue', 'f-purple', 'f-yellow'][i], [p[0], 'd-mono d-bold'], [p[1], S]) : B(170 + i * 170, 44 + r * 72, 150, 56, 'f-none d-dash', ['not given', 'd-dim d-small'])).join('')).join('')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 250', title: 'Who decides the language of a page?',
        desc: 'Four questions in order. First: does the address name a language, such as /pl/? Second: did the visitor save a choice? Third: does the browser list in Accept-Language contain an offered language, after shortening tags such as de-CH to de? Fourth: otherwise the default, English.',
        caption: 'The first question that has an answer **wins**. The visitor\'s country is not in the list.',
        svg: `${[['address', '/pl/berths', 'f-green'], ['saved choice', 'cookie: ja', 'f-blue'], ['browser list', 'de-CH → de', 'f-yellow'], ['default', 'en', 'f-grey']].map(([a, b, k], i) => B(14 + i * 178, 50, 158, 80, k, [a, 'd-bold'], [b, M]) + T(93 + i * 178, 34, String(i + 1), 'd-dim d-mid') + (i < 3 ? A(`M${172 + i * 178} 90 H${190 + i * 178}`) : '')).join('')}
          ${T(360, 170, 'move right only when a box has no answer', 'd-dim d-mid')}${B(190, 190, 340, 46, 'f-red', ['country from the IP address: not used', 'd-text'])}`
      },
      {
        id: 'units', viewBox: '0 0 720 300', title: 'One family emoji, counted four ways',
        desc: 'The emoji of a man, a woman and a girl is one grapheme. It is five code points: U+1F468, U+200D, U+1F469, U+200D, U+1F467. It is eight UTF-16 code units, two for each person and one for each joiner. It is eighteen UTF-8 bytes, four for each person and three for each joiner.',
        caption: 'One character on screen, `length` 8 in JavaScript, **18 bytes** on the wire. All widths are to scale in bytes.',
        svg: (() => {
          const parts = [['U+1F468', 'man', 4, 2], ['U+200D', 'join', 3, 1], ['U+1F469', 'woman', 4, 2], ['U+200D', 'join', 3, 1], ['U+1F467', 'girl', 4, 2]];
          let x = 162, out = T(12, 50, '1 grapheme', 'd-bold') + B(162, 30, 540, 34, 'f-green', '👨‍👩‍👧') + T(12, 116, '5 code points', 'd-bold') + T(12, 182, '8 code units', 'd-bold') + T(12, 248, '18 bytes (UTF-8)', 'd-bold');
          for (const [cp, name, bytes, units] of parts) {
            const w = bytes * 30;
            out += B(x + 1, 84, w - 2, 52, name === 'join' ? 'f-grey' : 'f-blue', [cp, 'd-mono d-small'], [name, S]);
            for (let i = 0; i < units; i++) out += B(x + 1 + i * w / units, 158, w / units - 2, 38, 'f-yellow');
            for (let i = 0; i < bytes; i++) out += B(x + 1 + i * 30, 224, 28, 38, 'f-purple');
            x += w;
          }
          return out + T(432, 290, 'each person: 2 code units, 4 bytes. each joiner: 1 code unit, 3 bytes', 'd-dim d-mid');
        })()
      },
      {
        id: 'mirror', viewBox: '0 0 720 246', title: 'What turns around in a right-to-left page',
        desc: 'Two rows of the same booking line. In the left-to-right row the back arrow is at the left and points left, then the label, then the berth button. In the right-to-left row the back arrow is at the right and points right, then the label, then the button. The telephone number keeps the order of its digits in both rows, and the play triangle of the safety video still points right.',
        caption: 'The **order** and the arrows of movement turn around. Numbers and media controls do **not**.',
        svg: `${T(12, 24, 'dir="ltr"', 'd-mono d-bold')}${B(12, 34, 70, 46, 'f-blue', ['←', 'd-title'])}${B(92, 34, 250, 46, 'f-grey', 'Lower berth, car 7')}${B(352, 34, 110, 46, 'f-green', 'Book')}${B(512, 34, 150, 46, 'f-none', ['+48 22 555 01 23', M])}${B(668, 34, 40, 46, 'f-purple', '▶')}
          ${T(708, 124, 'dir="rtl"', 'd-mono d-bold d-end')}${B(638, 134, 70, 46, 'f-blue', ['→', 'd-title'])}${B(378, 134, 250, 46, 'f-grey')}${AR(503, 162, 'السرير السفلي، العربة 7')}${B(258, 134, 110, 46, 'f-green')}${AR(313, 162, 'احجز')}${B(58, 134, 150, 46, 'f-none', ['+48 22 555 01 23', M])}${B(12, 134, 40, 46, 'f-purple', '▶')}
          ${T(360, 222, 'the digits and the play triangle look the same in both rows', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'sentence', viewBox: '0 0 720 204', title: 'From joined pieces to a sentence that can be translated',
      desc: 'Seven frames. English pieces are joined with a plus and an s. In Polish the same code prints 2 biletów, which is wrong. Then one whole sentence is stored for each plural category, and Intl.PluralRules picks: 1 gives one and bilet, 2 gives few and bilety, 5 gives many and biletów. In Arabic 2 gives two, and the sentence has no digit at all.',
      svg: `<g class="step-frame" data-caption="Step 1: the first version joins pieces. A number, the word ticket, and an s when the number is above 1. For 1, 2 and 5 the English is right, so nobody notices anything.">${fr('joined pieces, English', [['f-grey', 'n = 2', 'two tickets'], ['f-blue', "n + ' ticket'", 'piece one'], ['f-blue', "n > 1 ? 's' : ''", 'piece two']], '2 tickets', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: somebody translates the pieces into Polish: bilet, and ów for more than one. For 2 people the page now says 2 biletów, but Polish needs 2 bilety. No translator can repair this, because the grammar is in the code.">${fr('joined pieces, Polish', [['f-grey', 'n = 2', 'two tickets'], ['f-blue', "n + ' bilet'", 'piece one'], ['f-red', "n > 1 ? 'ów' : ''", 'piece two']], '2 biletów   (wrong)', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: the repair. The code holds no grammar. For Polish it stores four whole sentences, one for each plural category, and each has a gap {n}. Translators write them.">${fr('whole sentences, Polish', [['f-yellow', 'one: {n} bilet', 'for 1'], ['f-yellow', 'few: {n} bilety', 'for 2, 3, 4'], ['f-yellow', 'many: {n} biletów', 'for 5, 11, 25']], 'a fourth form, other, is for fractions such as 1,5 biletu', 'd-dim', false)}</g>
        <g class="step-frame" data-caption="Step 4: one traveller. The code asks Intl.PluralRules for Polish about the number 1. The answer is the category one, and the page takes that sentence.">${fr('count = 1', [['f-blue', "select(1)", 'PluralRules pl'], ['f-purple', "'one'", 'category'], ['f-green', "{n} bilet", 'sentence']], 'Zarezerwowano 1 bilet.', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: two travellers. The same call answers few, so the page takes the few sentence. The code did not change.">${fr('count = 2', [['f-blue', "select(2)", 'PluralRules pl'], ['f-purple', "'few'", 'category'], ['f-green', "{n} bilety", 'sentence']], 'Zarezerwowano 2 bilety.', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: five travellers. The answer is many, and the page shows biletów. This is the same word that was wrong for 2.">${fr('count = 5', [['f-blue', "select(5)", 'PluralRules pl'], ['f-purple', "'many'", 'category'], ['f-green', "{n} biletów", 'sentence']], 'Zarezerwowano 5 biletów.', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Arabic has six categories. For 2 the category is two, and the word itself carries the number: the sentence needs no digit. So a translator must be free to leave the gap out.">${fr('Arabic, count = 2', [['f-blue', "select(2)", 'PluralRules ar'], ['f-purple', "'two'", 'category'], ['f-green', "two: …", 'no {n} inside']], 'حجزت تذكرتين.', 'd-good')}</g>`
    }],
    bigPicture: [
      'Translation is only the last and most visible part of the work. Before a translator can do anything useful, the code has to be ready.',
      { figure: 'layers' },
      'Our example is the booking page of a sleeper train at `sleeper.example`. It is offered in English, German, Polish, Arabic and Japanese. A traveller books a berth for 1, 2 or 5 people. Jonas is in Switzerland, Ola lives in Warsaw, Samir reads Arabic and Yuki reads Japanese.'
    ],
    stepsIntro: ['Numbers and dates are the subject of the next guide, on `Intl`.'],
    steps: [
      {
        title: 'name the language properly',
        body: [
          'HTML, HTTP and JavaScript all name a language with a **language tag**. It is a row of short parts joined with hyphens. The first part is the language: `de`, `pl`, `ar`, `ja`.',
          'A second part may name the **script**, with four letters. Serbian is written in both Cyrillic and Latin letters, so `sr-Latn` says which. Chinese is written in simplified characters (`zh-Hans`) or traditional ones (`zh-Hant`). A part with two letters, or three digits, is the **region**: `de-CH` is German as used in Switzerland, and `es-419` is Spanish of Latin America.',
          { figure: 'tag' },
          'Only add a part that you need. Case does not matter to the rules, but the habit is `zh-Hant-TW`.',
          'A **locale** is what you get when the tag is used to decide habits, such as how a date is written. It is not a country. Switzerland has four national languages, and a person in Warsaw may prefer English. Keep **language**, **region**, **currency** and **time zone** as separate settings, because one traveller can need any combination.'
        ]
      },
      {
        title: 'choose the language politely, with fallback',
        body: [
          'The server has four sources to choose from, and their order matters.',
          { figure: 'choose' },
          'If the **address** names a language (`/pl/berths`), show that language. A link that Ola sends to a friend then shows the same page. Next comes a **choice the visitor saved** with the language switch, usually in a cookie. Then comes the browser\'s own list, sent in the request header **`Accept-Language`**, for example `de-CH, fr;q=0.8, en;q=0.5`. The numbers after `q=` are weights: a higher one is preferred, and no number means 1. Only if all of these give nothing does the default apply.',
          'Do **not** use the country of the IP address: a visitor abroad then gets a language they cannot read. Many people never change their browser list, so a visible switch is always needed.',
          'What if the browser asks for `de-CH` and you only have `de`? The standard method is called **lookup**: take the first wish, and if it is not there, cut off the last part and try again. `zh-Hant-TW` is tried, then `zh-Hant`, then `zh`, and only then the next wish. This chain is the **fallback**. Single texts fall back too: if a German message is missing, show the English one and record it. Lookup is simple, and libraries with better matching tables exist.',
          { table: { title: 'The language switch', head: ['Do', 'Do not'], rows: [['Write each language in its own name: Deutsch, polski, العربية, 日本語', 'Write them all in the language of the current page'], ['Use words as the labels', 'Use flags: a flag stands for a country, not a language'], ['Keep the visitor on the same page', 'Send them to the home page'], ['Remember the choice', 'Ask again on each visit']] } }
        ]
      },
      {
        title: 'give each language its own address',
        body: [
          'With only a cookie, five pages share one address, so people cannot share the version they read, and search engines may see only one. Give each language its own, most simply a path such as `/de/berths`.',
          'Then tell search engines that these pages are versions of each other, with `hreflang` links in the head of **every** version: one line for each language, including the page itself, plus one called `x-default` for visitors whose language you do not offer. Google\'s documentation says that if two pages do not point to each other, the links are ignored.',
          'Do not redirect a visitor away from an address that already names a language. If Jonas opens `/pl/berths`, show it, and at most offer "Auf Deutsch ansehen" in a quiet bar.'
        ]
      },
      {
        title: 'write whole sentences with gaps',
        body: [
          'The first version built its line like this: `n + \' ticket\' + (n > 1 ? \'s\' : \'\')`. That code contains English grammar: the number first, and two forms.',
          { stepper: 'sentence' },
          'Keep each sentence **whole**, with named gaps: `Zarezerwowano {n} bilety.` The translator can then move the gap, change the words around it, or drop it. Word order differs: "Berth 12 in car 7" becomes `7号車の12番寝台` in Japanese, with the car **first**. A sentence built with `+` cannot do that.',
          'Which form does a number need? The rules come from **CLDR**, Unicode\'s database of language data, and JavaScript gives them to you: `new Intl.PluralRules(\'pl\').select(2)` answers `\'few\'`. The categories are names, not numbers. In Polish, `one` is only the number 1, `few` covers numbers such as 2, 3, 4 and 22, `many` covers 0, 5, 11 and 25, and `other` is for fractions. Do not test `n === 1` yourself.',
          { table: { title: 'What Intl.PluralRules answers (run in Node 26)', head: ['Number', 'en', 'de', 'pl', 'ar', 'ja'], rows: [['0', 'other', 'other', 'many', 'zero', 'other'], ['1', 'one', 'one', 'one', 'one', 'other'], ['2', 'other', 'other', 'few', 'two', 'other'], ['5', 'other', 'other', 'many', 'few', 'other'], ['11', 'other', 'other', 'many', 'many', 'other'], ['22', 'other', 'other', 'few', 'many', 'other'], ['100', 'other', 'other', 'many', 'other', 'other']], note: 'Always supply `other`. The set of categories depends on the language.' } },
          '**Gender** is the second trap. Polish "you booked" differs for a woman and a man: *Zarezerwowała Pani*, *Zarezerwował Pan*. A message can have a choice for this, or the translator uses an impersonal form, *Zarezerwowano*, as our page does.',
          'The foreign sentences here are examples. In a product, native speakers write and check them.'
        ]
      },
      {
        title: 'use a message format, not your own',
        body: [
          'Message formats put the choices for plurals and gender **inside the text**, where translators can edit them. The widely used one is **ICU MessageFormat**: `{count, plural, one {# bilet} few {# bilety} many {# biletów} other {# biletu}}`. The `#` stands for the number. Libraries such as FormatJS `intl-messageformat` read it in JavaScript.',
          'Its successor, **MessageFormat 2** (MF2), is a Unicode standard, published as part 9 of UTS #35. Its syntax declares values first and then matches on them.',
          { table: { title: 'The Polish ticket line in the two formats', head: ['', 'ICU MessageFormat', 'MessageFormat 2'], rows: [['gap', '`{count}`', '`{$count}`'], ['choice', '`{count, plural, few {…} other {…}}`', '`.input {$count :number}` then `.match $count`'], ['catch-all', '`other`', '`*`'], ['in JavaScript', 'library, long in use', 'library (`messageformat` 4)']] } },
          { callout: { kind: 'version', paras: ['State in December 2026: the MF2 specification is stable, with some functions still marked as draft. The browser API `Intl.MessageFormat` is only a TC39 proposal at stage 1, so no browser has it. The ICU user guide still describes the Java and C++ version as a technical preview. By default the `messageformat` library wraps each inserted value in two invisible characters (U+2068 and U+2069) that keep its reading direction apart, which surprises tests that compare strings.'] } },
          'Whichever you choose, give each message a **key** that says what it is for (`berths.booked`), not what it says in English, with a note for the translator: where it appears and what `{n}` can be. "Open" on a button and "Open" as a state of the ticket office need two keys.'
        ]
      },
      {
        title: 'lay the page out for longer text and both directions',
        body: [
          'The W3C quotes figures from IBM: an English text of up to 10 characters often becomes two to three times as long in European languages, and longer texts grow less. So do not give buttons a fixed width. Let them grow, let lines wrap, and avoid text inside pictures.',
          'For Arabic, set `lang="ar"` and **`dir="rtl"`** on the `html` element. `lang` alone does not change the direction. With `dir="rtl"`, flex rows and text start at the right without new CSS. What breaks is CSS that says "left" and "right". Use the **logical properties** instead: `margin-inline-start` is the left margin in German and the right margin in Arabic. The same family has `padding-inline-end`, `inset-inline-start`, `border-inline-start` and `text-align: start`.',
          { figure: 'mirror' },
          'Mirror what shows **direction of movement or order**: a back arrow, a progress bar, the step markers of the booking. Do not mirror digits, telephone numbers, logos, photographs or the controls of a player, which show the direction of a tape and not of reading.',
          'Mixed text needs care. A passenger named سمير in an English list can pull the following number to the wrong side. It was tried in Chrome 159: the line `Passenger: سمير - 2 tickets` was displayed with the **2 before the name**. Wrapping the name in **`<bdi>`** (bidirectional isolate) repairs it. In the other direction, the number `+48 22 555 01 23` in a right-to-left paragraph was displayed as `23 01 555 22 48+`. Give numbers and codes `dir="ltr"`.'
        ]
      },
      {
        title: 'treat text as text of the whole world, then test it',
        body: [
          'Use **UTF-8** for files, database and pages (`<meta charset="utf-8">`). Unicode gives every character a number, the **code point**. JavaScript counts **code units** of UTF-16, and a code point above U+FFFF, such as most emoji, needs two. What a reader calls one character is a **grapheme**, and it can be several code points joined.',
          { figure: 'units' },
          'So `slice` can cut a character in half. To count or shorten what people see, use `Intl.Segmenter`. The same letter can also be stored in two ways: `é` as one code point, or `e` followed by a combining accent. They look alike but are not `===`. **Normalise** with `normalize()` (the form called NFC is usual) before you compare, search or store.',
          'Upper and lower case depend on the language. In Turkish, `i` becomes `İ` and `I` becomes `ı`, so `toLocaleUpperCase(\'tr\')` differs from `toUpperCase()`. And **sorting** by code points puts `Łódź` after `Zürich`. Use `Intl.Collator` with the reader\'s language: German files `Ärzen` near A, and Swedish puts it after Z.',
          'Names do not fit a first and last field: some people have one name or several family names, and Japanese names put the family name first. Offer one "full name" field unless you truly need the parts, accept any letters, hyphens and apostrophes, and do not demand a postcode, since some places have none. Keep telephone numbers as text with a `+` and spaces allowed.',
          'Lines and fonts differ too. Japanese has no spaces between words, so browsers break between characters, but not before punctuation such as `。`. Set **`lang`** on the page and on any part in another language: a screen reader chooses its voice by it, the browser picks a font that suits it, and `hyphens: auto` needs it. In a test with a box 60 px wide, a long German word was hyphenated and became 126 px tall with `lang="de"`, and stayed on one 18 px line without it.',
          'Finally, test **before** translation with a **pseudo-locale**: generate `[Yööüü böööökééd {n} tîîckééts.]` from the English. The brackets show cut-off text, the doubled letters simulate length, and any text that stays in plain English was written into the code.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Working with translators' },
      { ordered: ['Keep every text in a message file, never in components.', 'Give each key a note and, if possible, a screenshot.', 'Send whole sentences, with the gaps explained and a sample value.', 'Never reuse a key just because the English is the same.', 'Have a second native speaker review, ideally in the running page.', 'Make a missing text visible in logs, so that it is not found by customers.'] }
    ],
    staffIntro: 'A staff-level answer adds how to keep this working as the product grows: rules that the build enforces, loading only what is needed, the server and the client agreeing, and who owns the words.',
    staffPoints: [
      { title: 'Let the build find untranslatable code', body: [
        'Add a lint rule that reports text written directly in markup, including `alt`, `title`, `aria-label` and error messages. Add a build step that fails when a message has a gap in one language that the others do not have, or lacks the `other` form.',
        'Run the pseudo-locale in the end-to-end tests and take screenshots.'
      ] },
      { title: 'Load one language, not five', body: [
        'With all message files in one bundle, every visitor downloads texts they cannot read. Split them by language, and for a large app also by screen, and load the file of the chosen language.',
        { callout: { kind: 'warn', paras: ['Server and browser must use the **same** language for the first view. If the server picks from the address and the browser picks from `navigator.languages`, the two render different text and React reports a hydration error. Decide once, on the server, and pass the result down.'] } }
      ] },
      { title: 'Cache by address, not by header', body: [
        'If one address serves different languages according to a header or a cookie, a shared cache can give a Japanese page to a German visitor. A `Vary` header prevents that but splits the cache into many copies. A language in the path is simpler and safer.'
      ] },
      { title: 'Words need an owner', body: [
        'At twenty languages, the hard part is knowing who may change a text and how a change in English reaches the translators.',
        'Write down which missing texts may hold back a release, such as a safety notice, and which may fall back to English.'
      ] }
    ],
    walks: [
      { label: 'choose-language.js: address, saved choice, then the browser', lang: 'js',
        code: `// choose-language.js: decide the language of the booking page
const offered = ['en', 'de', 'pl', 'ar', 'ja'];

// 'de-CH, fr;q=0.8, en;q=0.5' -> ['de-CH', 'fr', 'en'], best first
function parseAcceptLanguage(header = '') {
  return header.split(',')
    .map(part => {
      const [tag, q] = part.trim().split(';q=');
      return { tag, q: q === undefined ? 1 : Number(q) };
    })
    .filter(x => x.tag && x.tag !== '*' && x.q > 0)
    .sort((a, b) => b.q - a.q)
    .map(x => x.tag);
}

// Lookup: try the tag, then cut one part off the end and try again
function lookup(wanted) {
  for (const tag of wanted) {
    const parts = tag.split('-');
    while (parts.length) {
      const candidate = parts.join('-').toLowerCase();
      const hit = offered.find(o => o.toLowerCase() === candidate);
      if (hit) return hit;
      parts.pop();
    }
  }
  return null;
}

function chooseLanguage({ saved, path, header }) {
  const fromPath = path.split('/')[1];                 // '/pl/berths' -> 'pl'
  if (offered.includes(fromPath)) return [fromPath, 'the address'];
  if (offered.includes(saved)) return [saved, 'the saved choice'];
  const fromBrowser = lookup(parseAcceptLanguage(header));
  if (fromBrowser) return [fromBrowser, 'Accept-Language'];
  return ['en', 'the default'];
}

const visits = [
  { saved: null, path: '/', header: 'de-CH, fr;q=0.8, en;q=0.5' },
  { saved: 'ja', path: '/', header: 'en-GB, en;q=0.9' },
  { saved: 'ja', path: '/pl/berths', header: 'en' },
  { saved: null, path: '/', header: 'ar-EG, en;q=0.6' },
  { saved: null, path: '/', header: 'zh-Hant-TW, zh;q=0.9' }
];
for (const v of visits) {
  const [lang, why] = chooseLanguage(v);
  console.log(\`\${v.path.padEnd(11)} saved=\${v.saved}  \${v.header.padEnd(28)} -> \${lang} (\${why})\`);
}`,
        notes: [
          'It prints `de (Accept-Language)` for Jonas, `ja (the saved choice)`, `pl (the address)`, `ar (Accept-Language)` and, for a Chinese browser, `en (the default)`.',
          'The address wins over the saved choice, so a shared link shows what was shared.',
          'It is a teaching version. It does not handle every form of the header, so a real server should use a tested library.'
        ] },
      { label: 'tickets.js: one whole sentence for each category', lang: 'js',
        code: `// tickets.js: one whole sentence for each plural category
const messages = {
  en: { one: 'You booked {n} ticket.', other: 'You booked {n} tickets.' },
  de: { one: 'Sie haben {n} Ticket gebucht.', other: 'Sie haben {n} Tickets gebucht.' },
  pl: {
    one: 'Zarezerwowano {n} bilet.',
    few: 'Zarezerwowano {n} bilety.',
    many: 'Zarezerwowano {n} biletów.',
    other: 'Zarezerwowano {n} biletu.'
  },
  ar: {
    zero: 'لم تحجز أي تذكرة.',
    one: 'حجزت تذكرة واحدة.',
    two: 'حجزت تذكرتين.',
    few: 'حجزت {n} تذاكر.',
    many: 'حجزت {n} تذكرة.',
    other: 'حجزت {n} تذكرة.'
  },
  ja: { other: '切符を{n}枚予約しました。' }
};

function tickets(lang, n) {
  const category = new Intl.PluralRules(lang).select(n);
  const sentence = messages[lang][category] ?? messages[lang].other;
  return [category, sentence.replace('{n}', n)];
}

for (const lang of ['en', 'de', 'pl', 'ar', 'ja']) {
  for (const n of [1, 2, 5]) console.log(lang, n, ...tickets(lang, n));
}
for (const n of [0, 22, 25]) console.log('pl', n, ...tickets('pl', n));`,
        notes: [
          'For 1, 2 and 5 it prints Polish `bilet`, `bilety`, `biletów`, and Arabic with the categories `one`, `two`, `few`.',
          'For Polish 0, 22 and 25 it prints the categories `many`, `few` and `many`.',
          'Only the data differ between languages.'
        ] },
      { label: 'names.js: characters, case and order', lang: 'js',
        code: `// names.js: text that people typed
const count = s => [...new Intl.Segmenter('en').segment(s)].length;   // graphemes
const family = '👨‍👩‍👧';
console.log('units', family.length, 'code points', [...family].length, 'graphemes', count(family));
console.log('UTF-8 bytes', new TextEncoder().encode(family).length);

const a = 'Zo\\u00eb', b = 'Zoe\\u0308';                   // both look like Zoë
console.log(a, b, a === b, a.normalize() === b.normalize());

console.log('istanbul'.toUpperCase(), 'istanbul'.toLocaleUpperCase('tr'));
console.log('DIYARBAKIR'.toLocaleLowerCase('tr'), 'straße'.toUpperCase());

const stations = ['Zürich', 'Łódź', 'Lublin', 'Arnhem', 'Ärzen', 'Mainz'];
console.log('sort()  ', [...stations].sort().join(' '));
for (const lang of ['de', 'sv', 'pl']) {
  console.log(lang.padEnd(8), [...stations].sort(new Intl.Collator(lang).compare).join(' '));
}`,
        notes: [
          'It prints `units 8 code points 5 graphemes 1`, then `UTF-8 bytes 18`.',
          'The two forms of Zoë are `false` with `===` and `true` after `normalize()`.',
          'The case lines print `ISTANBUL İSTANBUL` and `dıyarbakır STRASSE`: a letter can even become two.',
          '`sort()` gives `Arnhem Lublin Mainz Zürich Ärzen Łódź`. Swedish puts `Ärzen` last, German puts it second, and Polish places `Łódź` after `Lublin`.'
        ] },
      { label: 'page.js: direction, hreflang, isolation and a pseudo-locale', lang: 'js',
        code: `// page.js: the parts of the page that depend on the language
const offered = ['en', 'de', 'pl', 'ar', 'ja'];
const rightToLeft = ['ar'];
const site = 'https://sleeper.example';

function head(lang) {
  const dir = rightToLeft.includes(lang) ? 'rtl' : 'ltr';
  const links = [...offered, 'x-default'].map(l =>
    \`<link rel="alternate" hreflang="\${l}" href="\${site}/\${l === 'x-default' ? '' : l + '/'}berths">\`);
  return [\`<html lang="\${lang}" dir="\${dir}">\`, ...links].join('\\n');
}

// A passenger's name can be in any script: keep it apart from the text around it
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const row = (name, seats) => \`<li><bdi>\${escape(name)}</bdi> - \${seats} berths</li>\`;

// Pseudo-localisation: longer, accented, in brackets, gaps untouched
const accents = { a: 'å', e: 'é', i: 'î', o: 'ö', u: 'ü', y: 'ý' };
function pseudo(message) {
  const text = message.split(/(\\{\\w+\\})/)
    .map(piece => piece.startsWith('{') ? piece : piece.replace(/[aeiouy]/g, v => accents[v] + accents[v]))
    .join('');
  return '[' + text + ']';
}

console.log(head('ar'));
console.log(row('سمير', 2));
console.log(pseudo('You booked {n} tickets.'));`,
        notes: [
          'It prints `<html lang="ar" dir="rtl">`, six `hreflang` lines, the row with `<bdi>`, and `[Yööüü böööökééd {n} tîîckééts.]`.',
          'The name is escaped, because it was typed by a person.',
          '`pseudo` leaves `{n}` alone. A pseudo-locale that damaged gaps would report faults that do not exist.'
        ] }
    ],
    demos: [
      {
        title: 'Which language does this visitor get?',
        intro: 'Set the address, the saved choice and the browser list. The page shows every step that was tried and the language and direction that result.',
        markup: `<div class="demo-controls"><label>Address <select class="il-path"><option value="">/berths</option><option value="pl">/pl/berths</option><option value="ar">/ar/berths</option></select></label><label>Saved choice <select class="il-saved"><option value="">none</option><option value="ja">ja</option><option value="de">de</option></select></label><label>Browser list <select class="il-head"><option value="de-CH,fr,en">de-CH, fr, en</option><option value="zh-Hant-TW,zh">zh-Hant-TW, zh</option><option value="ar-EG,en">ar-EG, en</option><option value="fr-BE,nl">fr-BE, nl</option></select></label></div>
          <div class="demo-stage"><ol class="il-steps"></ol><p class="il-page"></p></div><p class="demo-readout il-read" aria-live="polite"></p>`,
        css: '.il-steps{margin:0;padding-left:1.4em}.il-steps .is-hit{font-weight:700}.il-page{border:1px solid currentColor;border-radius:6px;padding:.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s), offered = ['en', 'de', 'pl', 'ar', 'ja'];
          const hello = { en: 'Book a berth', de: 'Bett buchen', pl: 'Zarezerwuj miejsce', ar: 'احجز سريرًا', ja: '寝台を予約する' };
          function run() {
            const steps = []; let lang = null, why = '';
            const path = $('.il-path').value, saved = $('.il-saved').value;
            steps.push(['Address: ' + (path ? 'names ' + path : 'names no language'), !!path]);
            if (path) { lang = path; why = 'the address'; }
            if (!lang) { steps.push(['Saved choice: ' + (saved || 'none'), !!saved]); if (saved) { lang = saved; why = 'the saved choice'; } }
            if (!lang) {
              for (const tag of $('.il-head').value.split(',')) {
                const parts = tag.split('-');
                while (parts.length && !lang) { const t = parts.join('-'), hit = offered.indexOf(t) >= 0; steps.push(['Browser list: try ' + t + (hit ? ', offered' : ', not offered'), hit]); if (hit) { lang = t; why = 'Accept-Language'; } parts.pop(); }
                if (lang) break;
              }
            }
            if (!lang) { lang = 'en'; why = 'the default'; steps.push(['Nothing matched: default en', true]); }
            const dir = lang === 'ar' ? 'rtl' : 'ltr';
            G.put($('.il-steps'), steps.map(([s, hit]) => G.el('li', { class: hit ? 'is-hit' : null }, s)));
            G.put($('.il-page'), hello[lang]); $('.il-page').setAttribute('lang', lang); $('.il-page').setAttribute('dir', dir);
            G.put($('.il-read'), 'Language ' + lang + ', direction ' + dir + ', decided by ' + why + '.');
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', run)); run();
        },
        read: 'Choose `zh-Hant-TW, zh` with no address and no saved choice: none of the tags that are tried is offered, so English is used. With `de-CH, fr, en`, the first cut already finds `de`. A visitor\'s country appears nowhere.'
      },
      {
        title: 'One ticket line in five languages',
        intro: 'Pick a language and a number of travellers. Then switch from whole sentences to joined pieces and see what goes wrong.',
        markup: `<div class="demo-controls"><label>Language <select class="tk-lang"><option value="pl">polski</option><option value="en">English</option><option value="de">Deutsch</option><option value="ar">العربية</option><option value="ja">日本語</option></select></label><label>Travellers <select class="tk-n"><option>1</option><option selected>2</option><option>5</option><option>0</option><option>22</option><option>25</option></select></label><label>Method <select class="tk-how"><option value="whole">whole sentences and plural rules</option><option value="joined">joined pieces</option></select></label></div>
          <div class="demo-stage"><p class="tk-line"></p></div><p class="demo-readout tk-read" aria-live="polite"></p>`,
        css: '.tk-line{font-size:1.4em;margin:0;padding:.4em;border:1px solid currentColor;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const m = {
            en: { one: 'You booked {n} ticket.', other: 'You booked {n} tickets.' },
            de: { one: 'Sie haben {n} Ticket gebucht.', other: 'Sie haben {n} Tickets gebucht.' },
            pl: { one: 'Zarezerwowano {n} bilet.', few: 'Zarezerwowano {n} bilety.', many: 'Zarezerwowano {n} biletów.', other: 'Zarezerwowano {n} biletu.' },
            ar: { zero: 'لم تحجز أي تذكرة.', one: 'حجزت تذكرة واحدة.', two: 'حجزت تذكرتين.', few: 'حجزت {n} تذاكر.', many: 'حجزت {n} تذكرة.', other: 'حجزت {n} تذكرة.' },
            ja: { other: '切符を{n}枚予約しました。' }
          };
          const pieces = { en: ['You booked ', ' ticket', 's', '.'], de: ['Sie haben ', ' Ticket', 's', ' gebucht.'], pl: ['Zarezerwowano ', ' bilet', 'ów', '.'], ar: ['حجزت ', ' تذكرة', '', '.'], ja: ['切符を', '枚', '', '予約しました。'] };
          function run() {
            const lang = $('.tk-lang').value, n = Number($('.tk-n').value), whole = $('.tk-how').value === 'whole';
            const cat = new Intl.PluralRules(lang).select(n), right = (m[lang][cat] || m[lang].other).replace('{n}', n);
            const p = pieces[lang], joined = p[0] + n + p[1] + (n > 1 ? p[2] : '') + p[3];
            const line = whole ? right : joined;
            G.put($('.tk-line'), line); $('.tk-line').setAttribute('lang', lang); $('.tk-line').setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
            G.put($('.tk-read'), whole ? 'Category for ' + n + ' in ' + lang + ': ' + cat + '. The whole sentence for that category is shown.' : line === right ? 'Joined pieces happen to give the right sentence here.' : 'Joined pieces give a wrong sentence here. It should be: ' + right);
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', run)); run();
        },
        read: 'With joined pieces, English and German look right for 1, 2 and 5 but fail at 0, and Polish and Arabic fail much sooner. Testing only in English proves nothing.'
      }
    ],
    mistakes: [
      { wrong: 'We translate the strings, so the app is internationalised.', right: 'Translation comes last. Formats, plurals, layout, direction and text handling must be prepared in the code first.' },
      { wrong: 'The visitor is in Switzerland, so show German.', right: 'A country is not a language. Use the address, the saved choice and `Accept-Language`, and offer a switch.' },
      { wrong: 'A flag is a clear button for a language.', right: 'A flag stands for a country. Write the name of the language in that language.' },
      { wrong: '`count + \' ticket\' + (count > 1 ? \'s\' : \'\')` is enough.', right: 'Other languages have other categories and word orders. Store a whole message and choose the form with plural rules.' },
      { wrong: 'For Arabic I set `lang="ar"` and the layout flips.', right: '`lang` does not set direction. Set `dir="rtl"` and use logical CSS properties.' },
      { wrong: '`name.slice(0, 10)` gives the first ten characters.', right: 'It gives ten code units and may cut a character in half. Count graphemes with `Intl.Segmenter`.' },
      { wrong: 'Everybody has a first name and a last name.', right: 'Many people do not fit that. Ask for a full name unless you really need the parts.' }
    ],
    say: [
      'Internationalisation prepares the code once; localisation adapts it for each locale. Locales are BCP 47 tags: language, optional script and region. A locale is not a country.',
      'For the choice of language I take the address first, then a saved choice, then Accept-Language with lookup and fallback, then a default. I never decide from the country, I offer a switch with the language names, and each language has its own address with hreflang links.',
      'I keep whole messages with named gaps and select plural forms with Intl.PluralRules or an ICU message format, because Polish has four categories and Arabic six. Then lang and dir on the page, logical properties, and bdi around names.',
      'For text I remember that length counts UTF-16 code units, so I segment by grapheme, normalise before comparing, and sort with a collator. And I test with a pseudo-locale before any translation arrives.'
    ],
    follow: [
      ['Where do you store the chosen language?', 'In a cookie, so that the server can read it on the first request, and for a signed-in user also in the profile, so that emails use it. `localStorage` alone is not enough, because the server cannot see it.'],
      ['How do you handle a sentence with a link inside it?', 'One message with markers, such as "Read the <terms>conditions</terms> first". MessageFormat 2 and FormatJS support this. Splitting it into three strings would freeze the English word order.'],
      ['What do you do if a translation is missing?', 'Fall back to the base language and then English, and log the key. For legal or safety texts I would rather block the release.'],
      ['How do you test right-to-left without reading Arabic?', 'A pseudo-locale with `dir="rtl"` shows left and right CSS, unmirrored arrows and broken mixed text. It does not show whether the Arabic is good, so a reader of the language still has to look.'],
      ['Is the server or the browser better for formatting?', 'Either, as long as both agree. The server needs the language and time zone of the reader, or the browser formats differently and hydration fails.']
    ],
    quiz: [
      ['What are the parts of `zh-Hant-TW`?', 'Language `zh` (Chinese), script `Hant` (traditional characters), region `TW` (Taiwan).'],
      ['A browser sends `de-CH`. The site has `de` and `en`. What does lookup give?', '`de`. It tries `de-CH`, then cuts the region and finds `de`.'],
      ['Why is `n === 1 ? one : many` wrong for Polish?', 'Polish needs a different form for numbers such as 2, 3, 4 and 22 than for 5 or 25. That is three whole-number categories, `one`, `few`, `many`, plus `other` for fractions.'],
      ['What does `"👨‍👩‍👧".length` give, and why?', '8. There are five code points; the three people need two code units each and the two joiners one each. A reader sees one grapheme.'],
      ['Which CSS property gives a margin on the side where a line starts?', '`margin-inline-start`: left in left-to-right text, right in right-to-left text.'],
      ['Two strings both show "Zoë" but are not equal. Why?', 'One stores ë as a single code point, the other as e plus a combining mark. `normalize()` makes them the same.'],
      ['Why should each language have its own address?', 'So that people can share the version they read, search engines can find each one and link them with `hreflang`, and caches do not mix languages.']
    ],
    takeaways: [
      'Internationalisation prepares the code once; localisation adapts it for each language.',
      'A tag is language, then optional script and region. A locale is not a country.',
      'Choose by address, saved choice, then `Accept-Language` with fallback; never by country alone and never with flags.',
      'Translate whole messages with named gaps, never joined pieces.',
      'Use plural rules: Polish and Arabic need more than two forms.',
      'Set `lang` and `dir`, use logical properties, and isolate typed text with `bdi`.',
      'Count graphemes, normalise before comparing, sort with a collator.',
      'Test with a pseudo-locale, and give translators context.'
    ],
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
      good: [
        'Internationalisation prepares the code; localisation fills in each language. Messages are whole sentences with gaps, and plural rules choose the form.',
        'Choose the language from address, saved choice and `Accept-Language`, set `lang` and `dir`, use logical CSS, and treat text by grapheme.'
      ],
      code: { lang: 'js', tags: ['internationalisation', 'unicode', 'locales'], src: "const category = new Intl.PluralRules('pl').select(n); // 'one', 'few', 'many' or 'other'\nconst sentence = messages.pl[category] ?? messages.pl.other;\nreturn sentence.replace('{n}', n);" }
    }
  });
})();
