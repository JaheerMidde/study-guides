(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-frontend-i18n', {
    schema: 3,
    id: 'design-frontend-i18n',
    track: 'design',
    order: 21,
    level: 'Medium',
    title: 'Design i18n for a frontend: message loading, Intl formatting, plurals and RTL',
    concepts: ['i18n', 'architecture', 'css', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a website for several languages: choosing the language, storing texts, plurals, numbers, and writing from right to left.',
    ask: ['A visitor opens the page. How do you decide in **which language** it appears?', 'How is a sentence like **"3 products in the cart"** stored, so that it is right in Polish and in Arabic?', 'The app has **2,000 sentences in seven languages**. What does the browser load?', 'What changes in the **layout** when a language is longer, or runs from right to left?'],
    plain: 'Your English website is to appear in Hindi, German and Arabic as well. It is not enough to exchange words. What must be planned from the start?',
    start: {
      know: 'You know JavaScript objects and a little CSS.',
      need: 'There are five decisions: which language, where are the texts, how do sentences with numbers work, how are numbers and dates written, and which direction does the page run. We take one after the other.'
    },
    words: [
      ['i18n', 'Short for "internationalisation": an i, 18 letters, an n.'], ['Locale', 'Language and region, for example `en-IN` or `hi-IN`.'], ['Message', 'A whole sentence with an id, for example `cart.count`.'], ['Catalogue', 'All messages of one language in one file.'], ['Plural form', 'The form that a language needs for a number.'], ['Intl', 'Tools of the browser for numbers, dates and plurals.'], ['RTL', 'From right to left, for example Arabic and Hebrew.'], ['Logical properties', 'CSS with "start" and "end" instead of "left" and "right".'], ['Pseudolocale', 'An invented language for testing.']
    ],
    big: [
      { figure: 'five' },
      { word: ['i18n', 'This is the name of the whole subject. Not translating is meant, but building the code so that translations fit in.'] },
      'The basic idea: the **code contains no sentences**, only ids. Everything that depends on the language comes from the catalogue, from `Intl`, or from the direction of the page.'
    ],
    lesson: [
      {
        title: 'Which language?',
        body: [
          { word: ['Locale', 'A short code: `en`, `hi`, `en-IN`. Put it in the **address**: `/en/products`, `/hi/products`.'] },
          'Then a link can be shared, search engines find every language, and the CDN can store the pages separately.',
          'And when somebody comes to `/` without a language? Ask in this order:',
          { ordered: ['What did the person choose earlier (cookie)?', 'Which languages does the browser prefer (`Accept-Language`)?', 'Otherwise the standard language.'] },
          { play: { id: 'choose', title: 'Try it: choose the language', js: "const OURS = ['en', 'hi', 'de'];\n\nfunction choose(cookie, accept) {\n  if (OURS.includes(cookie)) return cookie;\n  const wanted = accept.split(',').map(part => part.split(';')[0].trim());\n  for (const tag of wanted) {\n    const found = OURS.find(ours => ours === tag || ours === tag.split('-')[0]);\n    if (found) return found;\n  }\n  return 'en';\n}\n\nconsole.log(choose('hi', 'en-IN,en;q=0.9'));\nconsole.log(choose(undefined, 'de-AT,de;q=0.9,en;q=0.8'));\nconsole.log(choose(undefined, 'fr-FR,fr;q=0.9'));", task: 'Why does the cookie win against the browser?' } },
          { think: { q: 'Why not use the country of the visitor?', a: 'People travel, and many countries have several languages. In India one would not know whether to take Hindi, English or Tamil.' } }
        ]
      },
      {
        title: 'Store whole sentences',
        body: [
          { word: ['Message', 'A sentence with an id and gaps with names: `"welcome": "Hello {name}, your order is on its way."`'] },
          { word: ['Catalogue', 'One file per language, with the same ids: `en.json`, `hi.json`, `de.json`.'] },
          { play: { id: 'text', title: 'Try it: t()', js: "const catalogues = {\n  en: { greeting: 'Hello {name}', moved: '{name} moved {file} to the bin' },\n  de: { greeting: 'Hallo {name}', moved: '{name} hat {file} in den Papierkorb verschoben' },\n};\n\nfunction createT(locale) {\n  const words = catalogues[locale];\n  return (id, values = {}) =>\n    (words[id] ?? id).replace(/\\{(\\w+)\\}/g, (gap, name) => values[name] ?? gap);\n}\n\nconst t = createT('de');\nconsole.log(t('greeting', { name: 'Asha' }));\nconsole.log(t('moved', { name: 'Ravi', file: 'plan.pdf' }));\nconsole.log(t('missing.id'));", task: 'Look at the order of the words in German. What would `name + \' moved \' + file` give?' } },
          'Never put a sentence together from pieces. Other languages have a different order, and a translator must see the whole sentence.',
          { think: { q: 'Should the id be the English sentence?', a: 'Better a name such as `cart.empty`. Otherwise correcting a comma breaks all translations.' } }
        ]
      },
      {
        title: 'One, two, many',
        body: [
          'In English there are two forms: "1 product", "3 products". `n === 1 ? … : …` works there. But Polish has four forms and Arabic six.',
          { word: ['Plural form', 'The browser knows the rules. `Intl.PluralRules` tells you which form a number needs:'] },
          { play: { id: 'plural', title: 'Try it: plural forms', js: "for (const locale of ['en', 'pl', 'ar', 'ja']) {\n  const rules = new Intl.PluralRules(locale);\n  console.log(locale, [0, 1, 2, 5, 11, 100].map(n => n + ' ' + rules.select(n)).join(', '));\n}\n\nconst pl = { one: '{n} produkt', few: '{n} produkty', many: '{n} produktów', other: '{n} produktu' };\nconst rules = new Intl.PluralRules('pl');\nfor (const n of [1, 3, 5, 22]) console.log(pl[rules.select(n)].replace('{n}', n));", task: 'Which forms does Japanese need?' } },
          'So the catalogue contains one sentence per form, and the code only passes on the number.',
          { demo: 0 },
          { think: { q: 'And "0 products"?', a: 'Often a sentence of its own is nicer: "Your cart is empty". That is a decision about the text, not a plural form.' } }
        ]
      },
      {
        title: 'Numbers and dates',
        body: [
          { word: ['Intl', 'Never write numbers and dates by hand. The same value looks different in every language:'] },
          { play: { id: 'intl', title: 'Try it: Intl', js: "const day = new Date(Date.UTC(2027, 2, 4));\nfor (const locale of ['en-IN', 'en-US', 'de-DE']) {\n  const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR' });\n  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });\n  console.log(locale, '|', price.format(150000), '|', date.format(day));\n}", task: 'Which currency do you see in each line? Does the language change it?' } },
          'The **language** decides how a price looks. The **currency** is part of the price itself. 1,500 rupees never become 1,500 euros because somebody chooses German.',
          { think: { q: 'Why do you give the time zone as well?', a: 'Otherwise the server and the browser can write different days, and hydration fails.' } }
        ]
      },
      {
        title: 'What does the browser load?',
        body: [
          'All seven languages would be a waste, because everybody reads only one. So: **one language, but that one completely.**',
          { stepper: 'gaps' },
          'What if a sentence has not been translated yet? Fill the gap when **building**, with English. Then the browser never has to load a second file.',
          { code: { label: 'when building', lang: 'js', src: "const en = readJson('en.json');\nfor (const locale of ['hi', 'de', 'ar']) {\n  const own = readJson(locale + '.json');\n  const missing = Object.keys(en).filter(id => !(id in own));\n  if (missing.length) console.warn(locale, 'is missing:', missing);\n  write(locale, { ...en, ...own });          // gaps are filled with English\n}" } },
          'With very many sentences you divide by pages: `products.hi.json`, `account.hi.json`. With Server Components the catalogue can even stay on the server entirely.',
          { think: { q: 'An error text comes from the server. In which language?', a: 'The server sends a code, for example `card_expired`. The sentence for it is in the catalogue.' } }
        ]
      },
      {
        title: 'Who translates, and how does it come back?',
        body: [
          'A design without this part is only half a design. The interviewer asks: "A developer adds a new sentence. How does it get to the Hindi page?" Draw this circle:',
          { ordered: ['**Code**: the developer adds `cart.empty` to `en.json`, with a note for the translator.', '**Send**: after the merge a job sends new and changed sentences to the translation tool.', '**Translate**: people do this there, with a picture of the place if possible.', '**Bring back**: a job opens a pull request with the finished files. The check looks for lost gaps and plural forms.', '**Release**: with the next build. Until then the English sentence stands there.'] },
          { table: { title: 'Decisions in this circle', head: ['Question', 'A good default'], rows: [
            ['Does the feature wait for all languages?', 'no, but for legal texts and prices yes'],
            ['Who may correct a mistake?', 'the translator, without a developer'],
            ['English changed, translation old?', 'store from which English text it was made, and mark it'],
            ['Machine translation?', 'as a first suggestion. A person looks over everything that is about money or law.']
          ] } },
          'How long does the circle take? Two to five days are usual. So a sentence should be fixed before the code is finished. If designers change words on the last day, all languages are late.',
          { think: { q: 'Why bring translations back as a pull request and not load them directly from the tool while the page runs?', a: 'Then your page would depend on a foreign service. With a pull request the check runs, one sees the difference, and going back is easy.' } }
        ]
      },
      {
        title: 'Longer, and from right to left',
        body: [
          'German is often a third longer than English. So: no fixed widths for buttons, let texts wrap, and nothing is cut off.',
          { word: ['RTL', 'With `<html lang="ar" dir="rtl">` the whole page turns: text, flexbox, grid. Only what says "left" and "right" stays where it is.'] },
          { word: ['Logical properties', 'So write "start" and "end":'] },
          { table: { title: 'Left becomes start', head: ['Instead of', 'write'], rows: [['`margin-left`', '`margin-inline-start`'], ['`padding-right`', '`padding-inline-end`'], ['`text-align: left`', '`text-align: start`'], ['`left: 0`', '`inset-inline-start: 0`']] } },
          { play: { id: 'dir', title: 'Try it: turn the page', height: 200, html: "<style>\n  .row { display: flex; gap: 10px; border: 1px solid #888; padding: 10px; margin-block: 8px; }\n  .badge { background: gold; color: black; padding: 2px 8px; }\n  .good { margin-inline-start: auto; }\n  .bad { margin-left: auto; }\n</style>\n<div dir=\"ltr\" class=\"row\"><span>Notebook</span><span class=\"badge good\">new</span></div>\n<div dir=\"rtl\" class=\"row\"><span>دفتر</span><span class=\"badge good\">جديد</span></div>\n<div dir=\"rtl\" class=\"row\"><span>دفتر</span><span class=\"badge bad\">جديد</span></div>", task: 'In the third row the label stays beside the word. Why? Correct the class.' } },
          { word: ['Pseudolocale', 'And how do you find mistakes before the translations exist? With an invented language: "Save" becomes "[Šàvé one two]". It is longer and has accents. Whatever still looks normal was written directly into the code.'] },
          { demo: 1 },
          { think: { q: 'Must icons be mirrored as well?', a: 'Arrows for "back" and "next" yes. A play button, a clock or a logo no.' } }
        ]
      },
      {
        title: 'Fonts: the forgotten kilobytes',
        body: [
          'In the design discussion it is often about the 20 kB of texts. A font for another script weighs much more. Think of it from the beginning:',
          { table: { title: 'How heavy is a font?', head: ['Script', 'Characters', 'About'], rows: [
            ['Latin', '200 to 400', '20 to 30 kB'],
            ['Devanagari, Arabic', '200 to 900, with many joined forms', '50 to 150 kB'],
            ['Chinese, Japanese', 'more than 7,000', 'several **megabytes**']
          ] } },
          'So three decisions belong in the design:',
          { ordered: ['**One file per script**, with `unicode-range`. The browser only loads those whose characters occur on the page.', 'For Chinese and Japanese: the font of the system, or a file cut into a hundred small pieces. A single large file is out of the question.', "**Preload** only the font of the page's language. The server knows it from the address."] },
          { play: { id: 'fonts', title: 'Try it: what does which visitor load?', task: 'A Hindi page with an English brand name: which files?', js: "const files = { latin: { kb: 25, test: /[A-Za-z]/ }, devanagari: { kb: 90, test: /[\\u0900-\\u097F]/ }, arabic: { kb: 110, test: /[\\u0600-\\u06FF]/ } };\nconst load = text => Object.entries(files).filter(([, f]) => f.test.test(text));\nfor (const text of ['Buy now', 'अभी खरीदें', 'Shop अभी खरीदें']) {\n  const got = load(text);\n  console.log(text.padEnd(18), got.map(([n]) => n).join(' + '), got.reduce((s, [, f]) => s + f.kb, 0), 'kB');\n}\nconsole.log('one large file for everybody:', Object.values(files).reduce((s, f) => s + f.kb, 0), 'kB');" } },
          'Plan the line height as well: Hindi and Arabic need more height than Latin. A card with a fixed height cuts off their signs. So no fixed heights for anything that contains text.',
          { think: { q: 'The Chinese market comes next year. What do you decide today about fonts?', a: 'Nothing to build, but nothing to block either. The font family stands in one variable per language, `--font-text`. No page demands a certain font. For Chinese it is then the font of the system.' } }
        ]
      }
    ],
    deeper: [
      { title: 'ICU format', body: [
        'Many tools write plurals directly into the message: `{n, plural, one {# product} other {# products}}`. That is a common standard, and translation programs understand it.'
      ] },
      { title: 'Names in other directions', body: [
        'A Latin name inside an Arabic sentence can mix up the punctuation. `<bdi>` or `dir="auto"` keeps it apart.'
      ] },
      { title: 'Search engines', body: [
        'With `<link rel="alternate" hreflang="hi" href="…">` you say which pages are translations of each other.'
      ] },
      { title: 'Finished libraries', body: [
        'In React projects one takes `react-i18next`, `react-intl` or `next-intl`. They contain exactly what you have built here in small.'
      ] }
    ],
    walk: [
      'A small `createT` with gaps, plural forms and correct numbers:',
      { play: { id: 'full', title: 'createT', js: "const en = {\n  title: 'Your cart',\n  hello: 'Hello {name}',\n  count: { one: '{n} product in the cart', other: '{n} products in the cart' },\n};\nconst pl = {\n  title: 'Twój koszyk',\n  count: { one: '{n} produkt w koszyku', few: '{n} produkty w koszyku', many: '{n} produktów w koszyku', other: '{n} produktu w koszyku' },\n};\n\nfunction createT(locale, words) {\n  const plural = new Intl.PluralRules(locale);\n  const number = new Intl.NumberFormat(locale);\n\n  return function t(id, values = {}) {\n    let message = words[id];\n    if (message === undefined) return id;                         // visible, but no crash\n    if (typeof message === 'object') message = message[plural.select(values.n)] ?? message.other;\n    return message.replace(/\\{(\\w+)\\}/g, (gap, name) => {\n      const value = values[name];\n      if (value === undefined) return gap;\n      return typeof value === 'number' ? number.format(value) : value;\n    });\n  };\n}\n\nconst tEn = createT('en', en);\nconst tPl = createT('pl', { ...en, ...pl });        // gaps filled with English\n\nfor (const n of [1, 3, 5, 12000]) console.log(tEn('count', { n }), '|', tPl('count', { n }));\nconsole.log(tPl('title'), '|', tPl('hello', { name: 'Asha' }), '|', tPl('unknown'));", task: 'Add Hindi with `one` and `other`. Which form does Hindi use for 0? Ask `Intl.PluralRules`.' } },
      { lines: { title: 'Where does what come from?', lang: 'js', rows: [
        ['words[id]', 'The sentence: from the catalogue.'],
        ['plural.select(values.n)', 'The form: from the browser.'],
        ['number.format(value)', 'The number with the right separators.'],
        ['{ ...en, ...pl }', 'Gaps: filled with English when building.']
      ] } },
      'And a check that runs with every change. It finds missing sentences and lost gaps:',
      { code: { label: 'check.js', lang: 'js', src: "const gaps = text => (JSON.stringify(text).match(/\\{\\w+\\}/g) ?? []);\n\nfor (const id of Object.keys(en)) {\n  if (!(id in hi)) console.error('missing:', id);\n  else for (const gap of new Set(gaps(en[id]))) {\n    if (!gaps(hi[id]).includes(gap)) console.error(id, 'has lost', gap);\n  }\n}" } }
    ],
    mistakes: [
      { wrong: '`t(\'you.have\') + n + t(\'products\')`', right: 'One whole sentence with a gap. The order is different in every language.' },
      { wrong: '`n === 1 ? singular : plural`', right: '`Intl.PluralRules` knows the forms of every language.' },
      { wrong: 'Choosing the language by country.', right: 'Address, earlier choice, then the languages of the browser.' },
      { wrong: 'Loading all languages, or missing sentences afterwards.', right: 'One complete file. Fill the gaps when building.' },
      { wrong: 'A second style sheet for Arabic.', right: '"start" and "end" from the beginning. Then the page turns by itself.' }
    ],
    say: [
      'I go through five decisions: language, texts, plurals, numbers and direction. The language is in the address. Without it, the earlier choice counts, then Accept-Language, then the standard.',
      'Texts are whole sentences with ids and named gaps. The plural form comes from Intl.PluralRules, numbers and dates from Intl with a fixed time zone. The browser loads one complete file for one language.',
      'The CSS uses start and end and no fixed widths, so Arabic works with dir="rtl". A check finds missing sentences and lost gaps, and a pseudolocale finds text that is still in the code.'
    ],
    follow: [
      ['The app is ten years old, and everything is in English in the code. How do you start?', 'Page by page, starting with the most important one. A lint rule forbids new sentences in the code. The pseudolocale shows what is left.'],
      ['How do you sort a list of names?', 'With `Intl.Collator` and the language of the page. In Swedish "Ä" comes after "Z", in German near "A".'],
      ['Who checks the translations?', 'People who speak the language, best with a picture of the place where the text appears. A machine can make a first version.'],
      ['How do you change the language without losing the page?', 'A link to the same page with another language in the address, and remember the choice in a cookie. Write the languages in their own names: "हिन्दी", "Deutsch".'],
      ['Which fonts do you load for seven languages?', 'One file per script with `unicode-range`, so that each visitor only loads what occurs. For Chinese and Japanese the font of the system or a font in many small pieces.'],
      ['How does a new sentence reach all languages?', 'Merge, a job sends it to the translation tool, people translate, a pull request brings it back, a check looks at gaps and plurals. Until then English stands there.']
    ],
    quiz: [
      ['Where is the language stated?', 'In the address.'],
      ['Why whole sentences?', 'The order of the words is different in every language.'],
      ['Who knows the plural forms?', '`Intl.PluralRules`'],
      ['Does the language change the currency?', 'No, only the way it is written.'],
      ['What does the browser load?', 'One complete file for one language.'],
      ['What do you write instead of `margin-left`?', '`margin-inline-start`'],
      ['Which weighs more: the texts of one language or the font for Devanagari?', 'Mostly the font. So it belongs in the design.']
    ],
    takeaways: [
      'No sentences in the code.',
      'Whole sentences, never pieces.',
      '`Intl` for plurals, numbers and dates.',
      'One language, complete.',
      'Start and end, not left and right.'
    ],
    figures: [
      {
        id: 'five', viewBox: '0 0 360 190', title: 'From the id to the sentence',
        desc: 'The code calls t with cart.count and 3. The locale comes from the address. The catalogue gives the sentence, Intl the form and the number.',
        caption: 'The code stays the same for every language.',
        svg: `${B(8, 60, 120, 56, 'f-blue', "t('count')", 'n = 3')}${A('M128 88 H158')}${B(162, 54, 40, 68, 'f-yellow', 't')}${B(100, 6, 160, 32, 'f-grey', 'address: /pl/cart')}${A('M182 38 V52')}${B(100, 142, 72, 40, 'f-grey', 'words')}${A('M146 142 L166 124')}${B(196, 142, 72, 40, 'f-grey', 'Intl')}${A('M222 142 L200 124')}${A('M202 88 H232')}${B(236, 60, 116, 56, 'f-green', '3 produkty', 'w koszyku')}`
      }
    ],
    steppers: [
      {
        id: 'gaps', viewBox: '0 0 360 170', title: 'Fill the gaps',
        desc: 'English has three sentences, Hindi two. When building, the missing one is filled in from English. The browser loads one file.',
        svg: frames([[['title', 'hello', 'bye'], ['title', 'hello', null], 'English is complete. In Hindi one sentence is still missing.', 'hi.json'], [['title', 'hello', 'bye'], ['title', 'hello', 'bye'], 'When building, the gap is filled with the English sentence.', 'hi.json'], [null, ['title', 'hello', 'bye'], 'The browser loads only this one file. It is complete.', 'loaded']].map(([a, b, t, n]) => [t, `${a ? T(90, 18, 'en.json', 'd-bold d-mid') + a.map((x, i) => B(26, 28 + i * 44, 128, 36, 'f-blue', x)).join('') : ''}${T(270, 18, n, 'd-bold d-mid')}${b.map((x, i) => B(206, 28 + i * 44, 128, 36, x ? (i === 2 ? 'f-yellow' : 'f-green') : 'f-red d-dash', x || 'missing')).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'The form for a number',
        intro: 'Choose a language and a number.',
        markup: `<div class="demo-controls"><label>Language <select class="pf-l"><option value="en">English</option><option value="de">German</option><option value="pl">Polish</option><option value="ar">Arabic</option><option value="ja">Japanese</option></select></label><label>Number <input type="number" class="pf-n" value="3" min="0" max="999"></label></div><div class="demo-stage"><b class="pf-o"></b></div><p class="demo-readout pf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.pf-l').value, n = Math.max(0, Number($('.pf-n').value) || 0), r = new Intl.PluralRules(l); G.put($('.pf-o'), n + ' needs the form "' + r.select(n) + '"'); const c = r.resolvedOptions().pluralCategories; G.put($('.pf-r'), 'This language has ' + c.length + (c.length === 1 ? ' form: ' : ' forms: ') + c.join(', ') + '.'); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Try 1, 2, 5 and 22 with Polish.'
      },
      {
        title: 'The invented language',
        intro: 'Switch on the pseudolocale. Which text was forgotten, and where is it too narrow?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ps-c"> pseudolocale</label></div><div class="demo-stage"><p class="ps-t"></p><p><span class="ps-b1"></span> <span class="ps-b2"></span></p></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '.ps-b1,.ps-b2{display:inline-block;border:1px solid var(--accent);border-radius:6px;padding:4px 8px;vertical-align:middle}.ps-b1{width:80px;overflow:hidden;white-space:nowrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); const M = { a: 'à', e: 'é', i: 'î', o: 'ö', u: 'û', S: 'Š', c: 'ç' };
          const p = (x, on) => on ? '[' + [...x].map(c => M[c] || c).join('') + ' one two]' : x;
          function draw() { const on = $('.ps-c').checked; $('.ps-t').textContent = p('Save your changes?', on); $('.ps-b1').textContent = p('Save', on); $('.ps-b2').textContent = 'Cancel'; G.put($('.ps-r'), on ? 'The first button has a fixed width and cuts off the text. "Cancel" has not changed: it is written directly in the code.' : 'In English everything looks right.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Two mistakes, found without a single translation.'
      }
    ],
    prereqs: [['i18n-basics', 'locales, and why words cannot simply be exchanged'], ['intl', 'how the browser writes numbers and dates'], ['lazy-loading-code-splitting', 'loading only what is needed']],
    related: ['i18n-basics', 'intl', 'translating-react-app', 'rtl-layout', 'lazy-loading-code-splitting'],
    staff: [
      'Agree which journeys must be complete and where English may wait.',
      'Give a changed sentence a new id.',
      'Let repairs of words go through the same check as the release.',
      'Offer a language only when mails and help speak it too.'
    ],
    sources: [
      ['W3C: Language tags in HTML and XML', 'https://www.w3.org/International/articles/language-tags/'],
      ['MDN: Intl.PluralRules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules'],
      ['MDN: Intl.Locale.prototype.maximize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/maximize'],
      ['Unicode CLDR: Language plural rules', 'https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html'],
      ['ICU: Formatting messages', 'https://unicode-org.github.io/icu/userguide/format_parse/messages/'],
      ['MDN: CSS logical properties and values', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values'],
      ['W3C: Inline markup and bidirectional text', 'https://www.w3.org/International/articles/inline-bidi-markup/'],
      ['Google Search Central: localised versions and hreflang', 'https://developers.google.com/search/docs/specialty/international/localized-versions']
    ],
    portal: {
      good: ['The address holds the locale (earlier choice, then `Accept-Language`, then the standard, only for a one-time redirect). Whole sentences with ids and named gaps; forms from `Intl.PluralRules`, numbers and dates from `Intl`.', 'One complete file per language, gaps filled with English at build time; `dir` and logical CSS, no fixed widths; a check for missing sentences and lost gaps; a pseudolocale; the server sends error codes, not texts.'],
      code: { lang: 'js', tags: ['i18n', 'architecture'], src: "const pl = {\n  count: { one: '{n} produkt', few: '{n} produkty', many: '{n} produktów', other: '{n} produktu' }\n};\n\nfunction createT(locale, words) {\n  const plural = new Intl.PluralRules(locale);\n  const number = new Intl.NumberFormat(locale);\n  return (id, values = {}) => {\n    let message = words[id];\n    if (message === undefined) return id;                    // visible, but no crash\n    if (typeof message === 'object') message = message[plural.select(values.n)] ?? message.other;\n    return message.replace(/\\{(\\w+)\\}/g, (gap, name) => {\n      const value = values[name] ?? gap;\n      return typeof value === 'number' ? number.format(value) : value;\n    });\n  };\n}\nconst t = createT('pl', { ...en, ...pl });                  // gaps filled with English" }
    }
  });
})();
