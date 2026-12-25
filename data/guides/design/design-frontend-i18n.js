(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: address, the server's decision, the file that is loaded, the sentence on the page.
  const fr = (what, address, decide, file, page, note, fk = 'f-blue', pk = 'f-green') => `${T(12, 20, what, 'd-warn')}
    ${T(12, 50, 'address', 'd-dim')}${B(110, 32, 230, 30, 'f-grey', [address, M])}${T(362, 50, 'decision', 'd-dim')}${B(450, 32, 258, 30, 'f-yellow', [decide, 'd-small'])}
    ${T(12, 94, 'words', 'd-dim')}${B(110, 76, 230, 30, file ? fk : 'f-none d-dash', [file || 'nothing loaded', file ? M : S])}${T(362, 94, 'page', 'd-dim')}${B(450, 76, 258, 30, page ? pk : 'f-none d-dash', [page || 'nothing yet', page ? 'd-small' : S])}${T(12, 150, note)}`;

  registerGuide('design-frontend-i18n', {
    schema: 2,
    id: 'design-frontend-i18n', track: 'design', order: 21, level: 'Medium',
    title: 'Design i18n for a frontend: message loading, Intl formatting, plurals and RTL',
    concepts: ['i18n', 'architecture', 'css', 'accessibility'],
    verified: '2026-12-25',
    goal: '"Slow Hoof" offers walks with donkeys, with nights in a tent. The page was made in English, and then somebody "added Polish" in two weeks. Now it says "5 noc" where it must be "5 nocy", the button "Book" is cut off in German, everybody downloads all seven languages, and guests from Vienna see the page in English although there is a German one. By the end of this guide you will be able to design a frontend for many languages: who gets which, how sentences are stored and loaded, what the browser formats for you, how the page turns round for Arabic, and how mistakes are found before a guest finds them.',
    question: ['Design internationalisation for a frontend.'],
    ask: [
      'A guest opens the page. How do you decide in **which language** it appears?',
      'How is a sentence like **"3 nights in the tent"** stored, so that it is right in Polish and in Arabic?',
      'The app has **2,000 sentences in seven languages**. What does the browser load?',
      'What changes in the **layout** when a language is longer, or runs from right to left?'
    ],
    plain: 'The page speaks your language, and you can change it. Numbers, dates and sentences look as they should there. Only the words that you need are loaded. And if a sentence is missing, you see it in another language that you probably know, and never an empty button.',
    expects: [
      'That the **address** holds the language, and that a guess is only a first offer.',
      'That **whole sentences** are translated, with gaps, and never pieces.',
      'That you know: the number of forms depends on the language, and "one" is not always 1.',
      'That each guest loads one language, **complete**, because gaps are filled at build time.',
      'That the layout uses **start and end** instead of left and right, and that all of this is tested with an invented language.'
    ],
    words: [
      ['i18n', 'Short for internationalisation: to build an app so that it can speak many languages.'],
      ['Locale', 'A language, often with a script or a country: `de`, `zh-Hant`, `pt-BR`.'],
      ['Message', 'A sentence with an id and gaps: `Good evening, {name}.`'],
      ['Catalogue', 'All messages of one language.'],
      ['Plural category', 'A form for a number: `one`, `few`, `many`, `other`. Each language has its own set.'],
      ['ICU MessageFormat', 'A common way to write messages with forms and gaps.'],
      ['`Intl`', 'The tools of the browser for numbers, dates, lists and plural forms.'],
      ['Fallback', 'What is used if something is missing: another language.'],
      ['RTL', 'From right to left: Arabic, Hebrew, Persian, Urdu.'],
      ['Logical properties', 'CSS with start and end, such as `margin-inline-start`.'],
      ['Bidi', 'A text with both directions in it.'],
      ['Isolate', 'To wrap a foreign piece so that it does not mix up the text around it.'],
      ['Pseudolocale', 'An invented language for testing: longer, with accents, still readable.'],
      ['`hreflang`', 'A line that tells search engines which address belongs to which language.']
    ],
    prereqs: [
      ['i18n-basics', 'locales, tags, and why words cannot simply be exchanged'],
      ['intl', 'how the browser writes numbers and dates'],
      ['lazy-loading-code-splitting', 'loading only what is needed']
    ],
    analogy: {
      title: 'the box with the sentence cards',
      paras: [
        'Selim leads the walks. Selim speaks two languages, and the guests speak seven. So there is a **box of cards** for each language, and on each card stands a **whole sentence** with a gap: "Tonight we sleep in ___." There are no cards with single words. Selim tried it once, with "we", "sleep", "three" and "night", and the Polish guests laughed until the donkeys turned round.',
        'For sentences with a number there are several cards. The English box has two, "one night" and "many nights". The Arabic box has six. For a walk, Selim takes only the **one box** that is needed, not all seven. If a card is missing, somebody has already put the English one into its place, at home, before the walk. And for Arabic, the map and the pointing hand are turned round, because these guests read from the other side.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 208', title: 'Five decisions, in this order',
        desc: 'Five boxes from left to right: which language, decided by the address. Which words, one complete file. Which form, decided by plural rules. How numbers and dates look, done by Intl. Which direction, done by dir and logical CSS. Below each box, who does the work: server, build, a small function, browser, CSS.',
        caption: 'Only the third box needs code of your own, and even that is usually a library. The rest is **deciding**.',
        svg: `${[['language', 'the address', 'server', 'f-yellow'], ['words', 'one full file', 'build', 'f-blue'], ['form', 'n nights', 'small function', 'f-green'], ['numbers', '1.234,50', 'browser: Intl', 'f-grey'], ['direction', 'start, end', 'CSS', 'f-grey']].map(([a, b, c, f], i) => `${B(12 + i * 142, 40, 128, 70, f, [a, 'd-bold'], [b, S])}${i < 4 ? A(`M${142 + i * 142} 75 H${150 + i * 142}`) : ''}${T(76 + i * 142, 142, c, 'd-dim d-mid')}`).join('')}${T(12, 24, 'for each page', S)}${T(12, 188, 'If the first decision is wrong, the other four do not matter.', 'd-dim')}`
      },
      {
        id: 'forms', viewBox: '0 0 720 236', title: 'How many forms does a number need?',
        desc: 'A table made with Intl.PluralRules. Japanese one form for all. English one for 1, other for the rest. French one for 0 and 1, other, and many for a million. Polish one, few for 2, 3, 22, many for 0, 5, 11, 21. Arabic six forms.',
        caption: 'Printed by `Intl.PluralRules` in Node 24. In French **0 is "one"**, and in Polish 21 is not the same as 22.',
        svg: `${['', '0', '1', '2', '3', '5', '21', '22', '100', '1 million'].map((t, i) => T(i ? 130 + (i - 1) * 66 : 12, 22, t, 'd-dim d-mid')).join('')}${[['Japanese', 'ooooooooo'], ['English', 'o1ooooooo'], ['French', '11oooooom'], ['Polish', 'm1ffmmfmm'], ['Arabic', 'z12ffmmoo']].map(([n, row], r) => `${T(12, 56 + r * 40, n, 'd-bold')}${[...row].map((c, i) => B(100 + i * 66, 36 + r * 40, 60, 30, { o: 'f-grey', 1: 'f-green', 2: 'f-blue', f: 'f-yellow', m: 'f-red', z: 'f-none d-line' }[c], [{ o: 'other', 1: 'one', 2: 'two', f: 'few', m: 'many', z: 'zero' }[c], 'd-small'])).join('')}`).join('')}`
      },
      {
        id: 'load', viewBox: '0 0 720 214', title: 'One complete file for each language',
        desc: 'At build time the files of fr-CA, fr and en are laid on top of each other, and the result is one complete file fr-CA with a hash in its name. The guest loads only this one. Beside it: all languages in the program would be 630 kilobytes, one is 90.',
        caption: 'The chain fr-CA, fr, en is worked out **at build time**. The browser never has to ask twice.',
        svg: `${T(12, 24, 'at build time', 'd-dim')}${B(12, 36, 150, 34, 'f-yellow', ['fr-CA: 40 sentences', 'd-small'])}${B(12, 78, 150, 34, 'f-blue', ['fr: 1,950', 'd-small'])}${B(12, 120, 150, 34, 'f-grey', ['en: 2,000', 'd-small'])}${A('M166 53 L244 88')}${A('M166 95 H244')}${A('M166 137 L244 102')}${B(248, 70, 200, 50, 'f-green', ['fr-CA.3f9a.js', M], ['2,000, complete', S])}
          ${A('M450 95 H512', '-good')}${B(516, 70, 192, 50, 'f-grey', ['guest from Montreal', 'd-small'], ['loads one file', S])}${T(12, 200, 'About 45 bytes for a sentence: 90 KB for one language, 630 KB for all seven, before compression.', 'd-dim')}`
      },
      {
        id: 'mirror', viewBox: '0 0 720 206', title: 'What turns round, and what does not',
        desc: 'Left the page from left to right: picture at the left, text, price at the right, arrow to the right. Right the page from right to left: picture at the right, price at the left, arrow to the left. The clock, the phone number and the play button stay as they are.',
        caption: 'With **start and end** in the CSS, the page turns by itself. Only arrows and pictures with a direction need care.',
        svg: `${T(12, 22, 'dir="ltr"', 'd-mono')}${B(12, 34, 320, 78, 'f-none d-line')}${B(22, 46, 64, 54, 'f-yellow', ['photo', 'd-small'])}${B(96, 46, 150, 24, 'f-grey', ['title', 'd-small'])}${B(256, 46, 66, 24, 'f-green', ['price', 'd-small'])}${A('M264 90 H314')}${T(388, 22, 'dir="rtl"', 'd-mono')}${B(388, 34, 320, 78, 'f-none d-line')}${B(634, 46, 64, 54, 'f-yellow', ['photo', 'd-small'])}${B(474, 46, 150, 24, 'f-grey', ['title', 'd-small'])}${B(398, 46, 66, 24, 'f-green', ['price', 'd-small'])}${A('M456 90 H406')}
          ${T(12, 148, 'turns round:', 'd-bold')}${T(130, 148, 'order, margins, arrows for next and back, progress bars')}${T(12, 180, 'stays:', 'd-bold')}${T(130, 180, 'clocks, phone numbers, the play button, logos, photos')}`
      },
      {
        id: 'longer', viewBox: '0 0 720 202', title: 'The same button in five languages',
        desc: 'Bars in the length of the word: Save in English has 4 letters, Zapisz in Polish 6, Speichern in German 9, Enregistrer in French 11. The invented language makes it 9 characters with brackets.',
        caption: 'Short words grow the most. Leave the width to the **text**, and test with a language that is always longer.',
        svg: `${[['English', 'Save', 4, 'f-green'], ['Polish', 'Zapisz', 6, 'f-grey'], ['German', 'Speichern', 9, 'f-grey'], ['French', 'Enregistrer', 11, 'f-yellow'], ['test', '[Šàvé~~]', 8, 'f-blue']].map(([l, w, n, f], i) => `${T(12, 32 + i * 38, l, 'd-bold')}${B(110, 12 + i * 38, n * 14 + 30, 30, f, w)}${T(150 + n * 14 + 6, 32 + i * 38, n + ' characters', S)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'guest', viewBox: '0 0 720 160', title: 'A guest from Vienna, and a missing sentence',
      desc: 'Seven frames with address, decision, loaded words and page. The browser prefers de-AT, the server sends the guest to the German address, one file is loaded, a sentence with a number is shown, the guest chooses Polish, the Polish file has an English sentence in a gap, and the check in the pipeline reports it.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody in Vienna opens the address without a language. The browser says: de-AT, then English.">${fr('the first visit', '/walks', 'header: de-AT, en', '', '', 'There is no de-AT, but there is de. Language and script fit.')}</g>
        <g class="step-frame" data-caption="Step 2: the server sends the guest on to the German address. From now on the address says what it is.">${fr('sent on', '/de/walks', 'the address: de', '', '', 'A guess is used once, for the address without a language.')}</g>
        <g class="step-frame" data-caption="Step 3: the page is drawn on the server, in German, with lang and dir. The browser loads one file with words.">${fr('one file', '/de/walks', 'lang de, dir ltr', 'de.81c2.js', 'Guten Abend, Selim.', 'The other six languages are not loaded.')}</g>
        <g class="step-frame" data-caption="Step 4: a sentence with a number. The rules for German know two forms, and 3 needs the second one.">${fr('a number', '/de/walks/7', '3 is other', 'de.81c2.js', '3 Nächte im Zelt', 'The whole sentence was chosen, not only the last letters.')}</g>
        <g class="step-frame" data-caption="Step 5: the guest chooses Polish from the list. The address changes and the choice is stored. 5 needs the form many.">${fr('another language', '/pl/walks/7', '5 is many', 'pl.b07e.js', '5 nocy w namiocie', 'The link goes to the same walk, not to the start page.')}</g>
        <g class="step-frame" data-caption="Step 6: a new sentence has no Polish translation yet. The build has put the English one into the gap.">${fr('a gap', '/pl/walks/7/dinner', 'filled at build time', 'pl.b07e.js', 'Dinner for 2 guests', 'Not nice, but the guest can go on.', 'f-blue', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 7: the check in the pipeline had reported it: dinner is missing in pl. The team has decided that this gap may wait until Friday.">${fr('nobody is surprised', 'pipeline', 'pl: dinner is missing', 'pl.b07e.js', '1 gap in 2,000', 'A known gap is a decision. An unknown one is a mistake.', 'f-blue', 'f-yellow')}</g>`
    }],
    bigPicture: [
      'The first idea is a table: English word, Polish word. Then each word in the page is exchanged. It works for "Save" and "Back" and breaks at the first real sentence, because languages differ in order, in forms, in length and in direction.',
      { figure: 'parts' },
      'So the design is a list of decisions, and most of the work has been done already, by the browser and by libraries. In the interview, go through the five boxes, and stay longest with the first three. They are hard to change later. The last two can be repaired in a week.',
      'Other guides go deeper: "How do you format numbers and dates for any language?" for `Intl`, and later ones for React and for right-to-left layouts. This one shows how the parts fit together.'
    ],
    stepsIntro: [
      'Slow Hoof has seven languages: English, German, French, Polish, Arabic, and Chinese in two scripts.'
    ],
    steps: [
      {
        title: 'let the address say the language',
        body: [
          '`/de/walks` is German for everybody, always. The page can be shared, stored by the CDN and found by search engines. A language that is only in a cookie has none of this: the same address shows different pages, and a link sent to a friend surprises them.',
          'If the address has no language, the server makes **one** offer: first the earlier choice of this guest, then the header `Accept-Language`, then English. And it sends the guest on to the address with the language.',
          'Compare languages carefully. Somebody in Vienna sends `de-AT`. You have no `de-AT`, but `de` is right. For Chinese, cutting off the country is **wrong**: `zh-TW` needs the traditional script and `zh-SG` the simplified one. The browser and Node know this: `new Intl.Locale("zh-TW").maximize()` says `zh-Hant-TW`. So compare language and script.',
          'Never choose by the country of the network address. A Polish guest in Paris still speaks Polish. And the list for changing the language is on each page, with the names in their own language: "Deutsch", "Polski". No flags, because a flag is a country and not a language.'
        ]
      },
      {
        title: 'store whole sentences',
        body: [
          '`"You have booked " + n + " nights"` cannot be translated. In German, the verb goes to the end. In Japanese, the number stands elsewhere. A translator who gets only "You have booked" cannot do anything about it.',
          'So a message is a **whole sentence** with named gaps: `You have booked {n} nights.` The translator may move the gaps. Names help: `{day}` says more than `{0}`.',
          'If a word in the sentence is a link, it stays in the sentence as well, with a sign: `Read the <rules>rules for donkeys</rules>.` The program puts a real link there. Never put HTML from a translation file into the page. These files come from outside, and one day there is a script in them.',
          'And give the translators context. "Book" can be a thing or an action. One line of comment, or a picture of the page, saves three questions and a wrong button.'
        ]
      },
      {
        title: 'ask the language for the form',
        body: [
          { figure: 'forms' },
          'English has two forms, and so programmers write `n === 1 ? … : …`. Polish has four, Arabic six, Japanese one. The rules are strange, and you do not need to know them. `Intl.PluralRules` knows them for all languages.',
          'The names mislead a little. `one` does not mean 1. It means "the form that this language uses for 1", and in French this is also the form for 0. So never write "One night" without the number into the form `one`, unless you know that the form is used only for 1. In Arabic it is.',
          'For "no nights", use a message of its own, with its own idea: "You have not booked yet". This is not a plural but another thing to say.',
          'The common way to write forms into one text is **ICU MessageFormat**: `{n, plural, one {# night} other {# nights}}`. Translators\' tools know it. In our small example the forms are an object. For all numbers up to 1,000 and four languages, it gives the same sentences as the ICU library.'
        ]
      },
      {
        title: 'load one language, and load it complete',
        body: [
          { figure: 'load' },
          'If all languages are in the program, each guest downloads six that they never see. So there is one file for each language, with a hash in its name, and the page asks only for its own. For a large app, split it further: words for the booking are loaded with the booking.',
          'What if a sentence is missing? The usual answer is a chain. Suppose that you also had French for Canada: look in `fr-CA`, then in `fr`, then in `en`. If the browser does this, it needs three files. So do it **at build time**: lay the files on top of each other, and write one that is complete.',
          'Load the words **before** the page is drawn. On the server this is natural. In the browser, load them together with the code of the page, or the guest sees `trip.title` for a moment. And when somebody changes the language, a normal page load is good enough. It happens once in a year.'
        ]
      },
      {
        title: 'let the browser write numbers and dates',
        body: [
          '1,234.50 or 1.234,50 or 1 234,50? 05/06 is in May or in June, depending on where you live. Do not put such patterns into the messages. Give the browser the value and the locale: `new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" })`. It costs no kilobytes, and it knows more than any table that you would write.',
          'Three things are often mixed up. The **language** of the page, the **currency** of the price and the **time zone** of the walk are independent. A guest who reads Polish still pays in euros, and the donkeys leave at nine o\'clock French time.',
          'If the page is drawn on the server and again in the browser, both must use the same locale **and** the same time zone, or React finds two different texts. Always give both, and never rely on what the machine has set.'
        ]
      },
      {
        title: 'build pages that can grow and turn',
        body: [
          { figure: 'longer' },
          'German is often a third longer than English, and short words can be three times as long. So no button has a fixed width, no line a fixed height, and no text is part of a picture. If a heading must fit, let it break, and do not cut it with three dots.',
          { figure: 'mirror' },
          'For Arabic and Hebrew, the page turns round. `<html lang="ar" dir="rtl">` does most of it, if the CSS says **start and end**: `margin-inline-start`, `text-align: start`, `inset-inline-end`. All current browsers have known these since September 2021. Flexbox and grid follow by themselves. Use them from the first day, also if nobody has asked for Arabic. It costs nothing, and a change later touches each file.',
          'A trap is hidden inside of sentences. "Selim (2)" in an Arabic sentence can show its bracket on the wrong side, because the browser does not know where the foreign piece ends. Wrap such values: `<bdi>` in HTML, or two invisible characters around the value. Our small function does the second one for all texts that go into a gap.'
        ]
      },
      {
        title: 'find the mistakes before the guests do',
        body: [
          { stepper: 'guest' },
          'A person who speaks only English cannot see that a Polish form is missing. A machine can. A small check in the pipeline goes through all languages: is each sentence there? Are all gaps there, with the right names? Is there a form for **each** category that this language has? It asks `Intl.PluralRules` for the list.',
          'And there is a language that nobody speaks: the **pseudolocale**. It is made from the English file by a machine: `[Šàvé~~]`. Longer, with accents, in brackets. Everybody in the team can read it, and one look at the page shows three kinds of mistakes. Text without accents was written directly into the program. A missing bracket was cut off. And a sentence with brackets in the middle was glued together from pieces.',
          'What no machine finds: whether it **sounds** right. Let somebody who speaks the language go through the most important journey once before the release, on the real page and not in a table.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What belongs where?' },
      { table: { title: 'Six kinds of text, six owners', head: ['Text', 'Where it lives', 'Who changes it'], rows: [['buttons, labels, errors', 'catalogue in the repository or a translation tool', 'team and translators'], ['descriptions of walks', 'content system, one text per language', 'editors'], ['what guests write', 'as it was written, with its `lang` if known', 'nobody'], ['numbers, dates, names of countries', '`Intl`', 'the browser'], ['error texts of the server', 'the server sends a **code**, the page has the sentence', 'team'], ['mails', 'the same catalogue, used on the server', 'team and translators']] } },
      'The line about errors is often forgotten. If the server sends "Seat already taken", it appears in English in the middle of a Polish page. A code such as `seat_taken` becomes a sentence in the catalogue.'
    ],
    staffIntro: 'A senior answer adds four things: the way of a sentence through the company, quick repairs, search engines, and saying which languages you really have.',
    staffPoints: [
      { title: 'The way of a sentence', body: [
        'A developer writes a new sentence on Monday. When is it Arabic? If the release waits for all seven languages, each small change takes a week. If nobody waits, guests see mixed pages. Agree on it: the start page and the booking are released only complete, everything else may show English for some days. Changed sentences get a **new id**, or an old translation stays under a new meaning, and no check finds it.'
      ] },
      { title: 'Repairs without a release', body: [
        'A wrong word in Arabic should not wait for the next release of the program. If the words are files of their own with a hash, a repair is a new file and a new line in the list of files. But then somebody can change the page without a review of the code. So the same check runs there too, and the old file can be brought back with one press.',
        { callout: { kind: 'staff', paras: ['Words are code, as far as mistakes are concerned: one lost `{price}` and a guest does not see what they pay.'] } }
      ] },
      { title: 'Search engines', body: [
        'Each language has its own address, and each page lists its sisters with `hreflang`, itself included, with one `x-default` for all others. The robots of search engines usually send no `Accept-Language`, so a page that decides only by this header is English for them, for ever. And do not translate only the text of the page: title, description and the text of the pictures belong to it.'
      ] },
      { title: 'A language is a promise', body: [
        'If the page is in Polish, guests write their questions in Polish, and call in Polish. Who answers? A half language, where the booking is Polish and the cancellation English, is worse than none. So a language is on the list when the whole **journey** works, with mails and help. Before that, call it a trial and say so on the page.'
      ] }
    ],
    walks: [
      { label: 'choose.js: address, choice, browser', lang: 'js',
        code: `// choose.js: which language does this page have? Address, then choice, then browser
export const LOCALES = ['en', 'de', 'fr', 'pl', 'ar', 'zh-Hans', 'zh-Hant'];

const kind = tag => { const { language, script } = new Intl.Locale(tag).maximize(); return \`\${language}-\${script}\`; };
const OURS = new Map(LOCALES.map(tag => [kind(tag), tag]));    // 'zh-Hant' for zh-Hant, zh-TW and zh-HK

export function match(tag) {                                   // the language and the script must fit, the country need not
  try { return OURS.get(kind(tag)) ?? null; } catch { return null; }     // '*' or nonsense
}
export function fromHeader(header = '') {                      // 'de-AT,de;q=0.9,en;q=0.8'
  return header.split(',').map(part => { const [tag, q] = part.trim().split(/;\\s*q=/); return { tag, q: q === undefined ? 1 : Number(q) }; })
    .filter(({ tag, q }) => tag && q > 0).sort((a, b) => b.q - a.q).map(({ tag }) => match(tag)).find(Boolean) ?? null;
}
export function choose({ path, saved, header }) {
  const first = path.split('/')[1];
  if (LOCALES.includes(first)) return { locale: first };       // the address decides, always
  return { locale: match(saved) ?? fromHeader(header) ?? LOCALES[0], redirect: true };
}
export const direction = locale => (['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo', 'Adlm'].includes(new Intl.Locale(locale).maximize().script) ? 'rtl' : 'ltr');`,
        notes: [
          '`maximize()` adds what is usual: `zh-TW` becomes `zh-Hant-TW`, `zh-SG` becomes `zh-Hans-SG`, `de-AT` becomes `de-Latn-AT`.',
          'If you have both `pt-PT` and `pt-BR`, language and script are not enough. Then look for the exact tag first.'
        ] },
      { label: 'words/pl.js: four forms, and one gap', lang: 'js',
        code: `export default {
  hello: 'Dobry wieczór, {name}.',
  nights: { count: 'n', one: '{n} noc w namiocie', few: '{n} noce w namiocie', many: '{n} nocy w namiocie', other: '{n} nocy w namiocie' },
  arrives: 'Przyjazd {day} o {time}.',
};`,
        notes: [
          '`count` names the gap that decides the form. `dinner` is missing on purpose.',
          'The sentences in German, Polish and Arabic were written for this example. No native speaker has checked them, so do not copy them into a product.'
        ] },
      { label: 'message.js: gaps and forms', lang: 'js',
        code: `// message.js: whole sentences with gaps, and the right form for a number
const numbers = new Map(), plurals = new Map();
const once = (store, key, make) => { if (!store.has(key)) store.set(key, make()); return store.get(key); };

export function createText(locale, words, { missing = () => {} } = {}) {
  const number = once(numbers, locale, () => new Intl.NumberFormat(locale));
  const plural = once(plurals, locale, () => new Intl.PluralRules(locale));

  return function text(id, values = {}) {
    let message = words[id];
    if (!message) { missing(id, locale); return id; }          // never an empty button
    if (typeof message === 'object') message = message[plural.select(values[message.count])] ?? message.other;
    return message.replace(/\\{(\\w+)\\}/g, (gap, name) => {
      const value = values[name];
      if (value === undefined) { missing(\`\${id}.\${name}\`, locale); return gap; }
      return typeof value === 'number' ? number.format(value) : \`\\u2068\${value}\\u2069\`;     // a name keeps its own direction
    });
  };
}`,
        notes: [
          'A number in a gap is written in the way of the language, so 1234 becomes 1.234 in German. For a year or a house number, give the value as text.',
          'The two characters `\\u2068` and `\\u2069` are invisible. They tell the browser where a foreign piece begins and ends.',
          'In a project, take a library: FormatJS with ICU texts, or i18next. They do the same and also links in sentences and choices such as "guest" or "host".'
        ] },
      { label: 'check.js: before anybody sees a gap', lang: 'js',
        code: `// check.js: in the pipeline, before anybody sees a gap
const gaps = message => new Set((typeof message === 'string' ? message : Object.entries(message).filter(([key]) => key !== 'count').map(([, form]) => form).join(' ')).match(/\\{\\w+\\}/g) ?? []);

export function check(source, words, locale) {
  const problems = [];
  const forms = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
  for (const [id, original] of Object.entries(source)) {
    const message = words[id];
    if (!message) { problems.push(\`\${id}: missing\`); continue; }
    for (const gap of gaps(original)) if (!gaps(message).has(gap) && typeof message === 'string') problems.push(\`\${id}: \${gap} is lost\`);
    for (const gap of gaps(message)) if (!gaps(original).has(gap)) problems.push(\`\${id}: \${gap} is unknown\`);
    if (typeof original === 'object') for (const form of forms) if (!message[form]) problems.push(\`\${id}: no form for "\${form}"\`);
  }
  for (const id of Object.keys(words)) if (!source[id]) problems.push(\`\${id}: not used any more\`);
  return problems;
}
// At build time each language becomes complete, so the browser loads one file and no chain
export const complete = (...chain) => Object.assign({}, ...chain.toReversed());      // complete(frCA, fr, en)`,
        notes: [
          'A form may leave out the number, as in "one guest". So for messages with forms, only unknown gaps are reported.',
          '`complete(frCA, fr, en)` writes the last one first and lays the others on top.'
        ] },
      { label: 'pseudo.js: a language that nobody speaks', lang: 'js',
        code: `// pseudo.js: a language for testing. Longer, with accents, in brackets, and still readable
const LETTERS = Object.fromEntries([...'aceinosuyACEINOSUY'].map((letter, i) => [letter, [...'àçéîñöšûýÀÇÉÎÑÖŠÛÝ'][i]]));
const longer = text => \`[\${text.split(/(\\{\\w+\\})/).map((part, i) => (i % 2 ? part : part.replace(/[a-z]/gi, letter => LETTERS[letter] ?? letter))).join('')}\${'~'.repeat(Math.ceil(text.length * 0.4))}]\`;

export const pseudo = words => Object.fromEntries(Object.entries(words).map(([id, message]) => [id,
  typeof message === 'string' ? longer(message) : Object.fromEntries(Object.entries(message).map(([key, form]) => [key, key === 'count' ? form : longer(form)]))]));`,
        notes: ['The gaps stay as they are. `Good evening, {name}.` becomes `[Gööd évéñîñg, {name}.~~~~~~~~~]`. A second one with `dir="rtl"` shows what does not turn round.'] },
      { label: 'forms.mjs: how many forms?', lang: 'js',
        code: `// forms.mjs: how many forms does a number need?
for (const locale of ['ja', 'en', 'fr', 'pl', 'ar']) {
  const rules = new Intl.PluralRules(locale);
  const found = [0, 1, 2, 3, 5, 11, 21, 22, 100, 1_000_000].map(n => \`\${n} \${rules.select(n)}\`);
  console.log(\`\${locale}: \${rules.resolvedOptions().pluralCategories.length} forms: \${found.join(', ')}\`);
}`,
        notes: ['The line for French on Node 24: `fr: 3 forms: 0 one, 1 one, 2 other, 3 other, 5 other, 11 other, 21 other, 22 other, 100 other, 1000000 many`.'] },
      { label: 'lang.test.js: languages, forms, gaps', lang: 'js',
        code: `// @vitest-environment node
// lang.test.js
import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, test, vi } from 'vitest';
import { check, complete } from './check.js';
import { choose, direction, fromHeader, match } from './choose.js';
import { createText } from './message.js';
import { pseudo } from './pseudo.js';
import ar from './words/ar.js';
import de from './words/de.js';
import en from './words/en.js';
import pl from './words/pl.js';

const plain = text => text.replace(/[\\u2068\\u2069]/g, '');

describe('which language', () => {
  test('the address wins, and without one somebody is sent on', () => {
    expect(choose({ path: '/pl/trips', saved: 'de', header: 'fr' })).toEqual({ locale: 'pl' });
    expect(choose({ path: '/trips', saved: 'de', header: 'fr' })).toEqual({ locale: 'de', redirect: true });
    expect(choose({ path: '/trips', header: 'xx,*;q=0.1' })).toEqual({ locale: 'en', redirect: true });
  });
  test('near languages are found, and the script decides, not the country', () => {
    expect(['de-AT', 'pl-PL', 'zh-TW', 'zh-HK', 'zh-SG', 'zh', 'nl', '*', ''].map(match)).toEqual(['de', 'pl', 'zh-Hant', 'zh-Hant', 'zh-Hans', 'zh-Hans', null, null, null]);
    expect(fromHeader('nl;q=0.9, fr-CA;q=0.8, en;q=0.85, de;q=0')).toBe('en');
    expect(['en', 'ar', 'pl'].map(direction)).toEqual(['ltr', 'rtl', 'ltr']);
  });
});

describe('sentences', () => {
  test('the form for a number is a matter of the language', () => {
    const text = createText('pl', pl);
    expect([1, 2, 5, 22, 112].map(n => plain(text('nights', { n })))).toEqual(['1 noc w namiocie', '2 noce w namiocie', '5 nocy w namiocie', '22 noce w namiocie', '112 nocy w namiocie']);
  });

  test('the same as the ICU library, for all numbers up to 1,000', () => {
    for (const [locale, words] of Object.entries({ en, de, pl, ar })) {
      const { count, ...forms } = words.nights, text = createText(locale, words);
      const icu = new IntlMessageFormat(\`{n, plural, \${Object.entries(forms).map(([form, sentence]) => \`\${form} {\${sentence.replace('{n}', '#')}}\`).join(' ')}}\`, locale);
      for (let n = 0; n <= 1000; n++) expect(text('nights', { n })).toBe(icu.format({ n }));
    }
  });

  test('a name in the other direction does not mix up the sentence', () => {
    expect(createText('ar', ar)('hello', { name: 'Selim (2)' })).toContain('\\u2068Selim (2)\\u2069');
  });

  test('missing words: something readable, and a message to us', () => {
    const missing = vi.fn(), text = createText('pl', pl, { missing });
    expect(text('dinner', { guests: 2 })).toBe('dinner');
    expect(text('hello')).toBe('Dobry wieczór, {name}.');
    expect(missing.mock.calls).toEqual([['dinner', 'pl'], ['hello.name', 'pl']]);
  });
});

describe('before the release', () => {
  test('finds what is missing, lost and out of date', () => {
    expect(check(en, de, 'de')).toEqual([]);
    expect(check(en, pl, 'pl')).toEqual(['dinner: missing']);
    const broken = { ...pl, dinner: { count: 'guests', one: 'x', other: '{gosci} x' }, arrives: 'Przyjazd {day}.', old: 'x' };
    expect(check(en, broken, 'pl')).toEqual(['arrives: {time} is lost', 'dinner: {gosci} is unknown', 'dinner: no form for "few"', 'dinner: no form for "many"', 'old: not used any more']);
  });
  test('the gaps are filled at build time', () => {
    expect(complete(pl, en)).toMatchObject({ hello: pl.hello, dinner: en.dinner });
  });
  test('the language for testing keeps the gaps and is longer', () => {
    const text = createText('en', pseudo(en));
    expect(plain(text('hello', { name: 'Selim' }))).toBe('[Gööd évéñîñg, Selim.~~~~~~~~~]');
    expect(check(en, pseudo(en), 'en')).toEqual([]);
  });
});`,
        notes: [
          'These 9 tests passed with Vitest 5.1.2 on Node 24, compared with intl-messageformat 13.0.0.',
          'How the page looks when it turns round, and how screen readers speak it, was not tested here.'
        ] }
    ],
    demos: [
      {
        title: 'The right form',
        intro: 'Choose a language and a number. Compare the English rule "1 or not 1" with the rules of the language.',
        markup: `<div class="demo-controls"><label>Language <select class="in-lang"><option value="en">English</option><option value="de">German</option><option value="pl" selected>Polish</option><option value="ar">Arabic</option></select></label><label>Nights <input type="number" class="in-n" min="0" max="1000000" value="5"></label></div>
          <div class="demo-stage"><div class="in-out"></div><p class="in-forms"></p></div><p class="demo-readout in-read" aria-live="polite"></p>`,
        css: '.in-out{display:grid;gap:10px}.in-box{border:1px solid #64748b;border-radius:10px;padding:10px 14px}.in-box strong{display:block;font-size:.85em}.in-box span{font-size:1.25em}.in-bad{border-color:#f87171;border-width:2px}.in-good{border-color:#4ade80;border-width:2px}:root[data-theme="light"] .in-bad{border-color:#b91c1c}:root[data-theme="light"] .in-good{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), words = { en: { one: '# night in the tent', other: '# nights in the tent' }, de: { one: '# Nacht im Zelt', other: '# Nächte im Zelt' }, pl: { one: '# noc w namiocie', few: '# noce w namiocie', many: '# nocy w namiocie', other: '# nocy w namiocie' }, ar: { zero: 'بلا ليالٍ في الخيمة', one: 'ليلة واحدة في الخيمة', two: 'ليلتان في الخيمة', few: '# ليالٍ في الخيمة', many: '# ليلة في الخيمة', other: '# ليلة في الخيمة' } };
          function draw() {
            const lang = $('.in-lang').value, n = Math.max(0, Math.floor(+$('.in-n').value || 0)), w = words[lang], rules = new Intl.PluralRules(lang), form = rules.select(n), num = new Intl.NumberFormat(lang).format(n), right = (w[form] || w.other).replace('#', num), simple = (n === 1 ? w.one : lang === 'pl' ? w.few : w.other).replace('#', num);
            const box = (t, s, c) => G.el('div', { class: 'in-box ' + c }, G.el('strong', {}, t), G.el('span', { lang, dir: lang === 'ar' ? 'rtl' : 'ltr' }, s));
            G.put($('.in-out'), box('One form for 1, one for all others', simple, simple === right ? 'in-good' : 'in-bad'), box('The rules of the language', right, 'in-good'));
            G.put($('.in-forms'), 'Forms in this language: ' + rules.resolvedOptions().pluralCategories.join(', ') + '.'); G.put($('.in-read'), num + ' has the form "' + form + '". ' + (simple === right ? 'Here the simple rule is right too.' : 'The simple rule is wrong here.'));
          }
          ['.in-lang', '.in-n'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'In Polish, try 2, 5, 12, 22 and 25. In Arabic, try 0, 1, 2, 3, 11 and 100. The rules come from your browser, not from this page.'
      },
      {
        title: 'The page in other languages',
        intro: 'Change the language of the card. Then switch to CSS with left and right, and to a button with a fixed width.',
        markup: `<div class="demo-controls"><label>Language <select class="ip-lang"><option value="en">English</option><option value="de">German</option><option value="ar">Arabic</option><option value="test">test language</option></select></label><label class="ip-check"><input type="checkbox" class="ip-logic" checked> CSS with start and end</label><label class="ip-check"><input type="checkbox" class="ip-free" checked> the button grows with its text</label></div>
          <div class="demo-stage"><div class="ip-card"></div></div><p class="demo-readout ip-read" aria-live="polite"></p>`,
        css: '.ip-check{flex-direction:row!important;align-items:center;gap:6px!important}.ip-card{position:relative;border:1px solid #8791a7;border-radius:12px;max-width:420px;min-height:150px;padding:16px;box-sizing:border-box}.ip-logic-on{padding-inline-start:100px}.ip-logic-on .ip-pic{inset-inline-start:16px}.ip-logic-on{text-align:start}.ip-logic-off{padding-left:100px;text-align:left}.ip-logic-off .ip-pic{left:16px}.ip-pic{position:absolute;top:16px;width:68px;height:68px;border-radius:10px;background:#a16207;color:#fff;display:grid;place-items:center;font-size:.75em}.ip-card h4{margin:0 0 6px}.ip-card p{margin:0 0 12px}.ip-fixed{width:78px;overflow:hidden;white-space:nowrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), pseudo = t => '[' + [...t].map(c => ({ a: 'à', e: 'é', i: 'î', o: 'ö', u: 'û', s: 'š', n: 'ñ', S: 'Š', B: 'B' })[c] || c).join('') + '~'.repeat(Math.ceil(t.length * 0.4)) + ']';
          const words = { en: ['Three days in the hills', 'With Selim and the donkey Olive.', 'Book now', 'photo'], de: ['Drei Tage in den Hügeln', 'Mit Selim und dem Esel Olive.', 'Jetzt verbindlich buchen', 'Foto'], ar: ['ثلاثة أيام في التلال', 'مع سليم والحمار أوليف.', 'احجز الآن', 'صورة'] }; words.test = words.en.map(pseudo);
          function draw() {
            const lang = $('.ip-lang').value, logic = $('.ip-logic').checked, free = $('.ip-free').checked, w = words[lang], card = $('.ip-card');
            card.className = 'ip-card ' + (logic ? 'ip-logic-on' : 'ip-logic-off'); card.dir = lang === 'ar' ? 'rtl' : 'ltr'; card.lang = lang === 'test' ? 'en' : lang;
            G.put(card, G.el('div', { class: 'ip-pic' }, w[3]), G.el('h4', {}, w[0]), G.el('p', {}, w[1]), G.el('button', { type: 'button', class: free ? '' : 'ip-fixed' }, w[2]));
            const bad = []; if (!logic && lang === 'ar') bad.push('the photo stays at the left, where the lines end'); if (!free && w[2].length > 8) bad.push('the button is cut off');
            G.put($('.ip-read'), bad.length ? 'Mistakes: ' + bad.join(', and ') + '.' : 'Everything fits.' + (!logic || !free ? ' In this language. Try the others.' : ''));
          }
          ['.ip-lang', '.ip-logic', '.ip-free'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'With the test language you find the cut button without knowing any German: the closing bracket is missing. For the direction, Arabic is needed, or a test language with `dir="rtl"`.'
      }
    ],
    mistakes: [
      { wrong: '`t("you.have") + n + t("nights")`.', right: 'No translator can repair the order of pieces. Store one sentence with a gap.' },
      { wrong: '`n === 1 ? singular : plural` is enough.', right: 'Polish needs four forms, Arabic six. Ask `Intl.PluralRules`.' },
      { wrong: 'The language comes from the country of the network address.', right: 'People travel. Take the address of the page, the earlier choice, then the header, and offer a list.' },
      { wrong: 'I cut `zh-TW` to `zh`.', right: 'Then readers in Taiwan get the other script. Compare language and script.' },
      { wrong: 'If a sentence is missing, the browser loads the next language.', right: 'Fill the gaps at build time. The browser loads one complete file.' },
      { wrong: 'For Arabic we write a second style sheet.', right: 'Use start and end from the first day, and the page turns by itself.' },
      { wrong: 'The server sends the error text.', right: 'It sends a code. The sentence stands in the catalogue, in all languages.' }
    ],
    say: [
      'I go through five decisions: language, words, form, numbers and dates, direction. The address holds the language. Without one, the server uses the earlier choice or the header once, and sends the guest on.',
      'Messages are whole sentences with named gaps. The form for a number comes from `Intl.PluralRules`, because languages have between one and six. Numbers and dates are written by `Intl`, with locale and time zone given.',
      'Each guest loads one file for one language. Gaps are filled at build time with a near language or English, so there is no chain in the browser.',
      'The CSS uses start and end, and nothing has a fixed width. A check in the pipeline finds missing sentences, lost gaps and missing forms, and a pseudolocale shows text that is cut off or not translated at all.'
    ],
    follow: [
      ['How do you bring this into an app that has English everywhere in the code?', 'In slices. First the frame: address, `lang`, one catalogue, and the pseudolocale. Then page by page, beginning with the booking. A lint rule forbids new texts in the code, and the pseudolocale shows what is left. At the same time I replace left and right by start and end in the files that I touch. The first real language comes when one whole journey is free of plain text.'],
      ['Do you use the English sentence as the id, or a name such as `trip.nights`?', 'A name. With the sentence as the id, correcting a comma breaks all translations, and "Book" cannot be both a thing and an action. The disadvantage is that the code is harder to read, so I write the English text into a comment or use a tool that shows it in the editor. For a very small app, the sentence as id is fine.'],
      ['How do you sort a list of walks by name?', 'With `Intl.Collator` and the language of the page. In German, "Ä" belongs to "A", in Swedish it comes after "Z". If the list is long and paged, the server must sort by the same rules, because the page sees only one part. For searching, the option `sensitivity: "base"` lets "zurich" find "Zürich".'],
      ['What about fonts?', 'One font rarely has all scripts. I use a list of fonts in the CSS, and `unicode-range` in `@font-face`, so a guest loads Arabic letters only when they appear on the page. Chinese fonts have several megabytes. There I take the fonts of the system. The height of a line needs more space for some scripts, so I never cut lines tightly.'],
      ['Can a language model do the translations?', 'It gives a good first draft, if it gets context: where the sentence stands, who reads it, which words are fixed. The same check for gaps and forms runs over its output, because it can lose a `{price}` as well as a person can. For prices, rules and safety, somebody who speaks the language reads it before it goes out. I would mark such sentences in the catalogue as "not read yet".']
    ],
    quiz: [
      ['The address is `/pl/walks`, the browser prefers German. Which language does the page have?', 'Polish. The address decides. The header is used only when there is no language in the address.'],
      ['You have `zh-Hans` and `zh-Hant`. A browser sends `zh-HK`. Which one fits?', '`zh-Hant`. Hong Kong usually writes in the traditional script, and `maximize()` knows it.'],
      ['Which form does French use for 0?', '`one`, the same as for 1.'],
      ['The Polish file has `one` and `other`. What does the check say?', 'That the forms `few` and `many` are missing.'],
      ['A sentence exists in `fr` but not in `fr-CA`. What does a guest from Montreal load?', 'One file. At build time, the French sentence was put into the file for `fr-CA`.'],
      ['Which CSS property replaces `margin-left` for the beginning of a line?', '`margin-inline-start`. In a page from right to left it is on the right side.'],
      ['In the test language, one button says "Book" without accents and brackets. What does this mean?', 'The text was written directly into the program and not taken from the catalogue.']
    ],
    takeaways: [
      'The address holds the language. A guess is an offer, made once.',
      'Compare language and script, not language and country.',
      'Whole sentences with named gaps, never pieces.',
      'The language knows its forms. Ask `Intl.PluralRules`.',
      'One complete file per language, filled at build time.',
      'Let `Intl` write numbers and dates, with locale and time zone.',
      'Start and end, and no fixed widths, from the first day.',
      'A check for gaps and a language that nobody speaks find most mistakes.'
    ],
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
      good: [
        'Address holds the locale (choice, then `Accept-Language` only as a one-time redirect; match language + script via `Intl.Locale().maximize()`). Whole sentences with named gaps, forms from `Intl.PluralRules` (1 to 6), `Intl` for numbers and dates.',
        'One complete hashed file per language, fallback chain merged at build time; logical CSS + `dir`, isolate inserted names; pipeline check for missing sentences, gaps and plural forms; pseudolocale; server sends error codes, not texts.'
      ],
      code: { lang: 'js', tags: ['i18n', 'architecture'], src: "// Whole sentences with gaps, and the form that the language asks for\nconst pl = {\n  nights: { count: 'n', one: '{n} noc', few: '{n} noce', many: '{n} nocy', other: '{n} nocy' },\n};\nfunction createText(locale, words) {\n  const number = new Intl.NumberFormat(locale), plural = new Intl.PluralRules(locale);\n  return (id, values = {}) => {\n    let message = words[id] ?? id;\n    if (typeof message === 'object') message = message[plural.select(values[message.count])] ?? message.other;\n    return message.replace(/\\{(\\w+)\\}/g, (gap, name) => {\n      const value = values[name] ?? gap;\n      return typeof value === 'number' ? number.format(value) : `\\u2068${value}\\u2069`;   // isolate names\n    });\n  };\n}\n\n// de-AT finds de, zh-TW finds zh-Hant: compare language and script\nconst kind = tag => { const { language, script } = new Intl.Locale(tag).maximize(); return `${language}-${script}`; };\nconst match = (tag, ours) => ours.find(one => kind(one) === kind(tag)) ?? null;" }
    }
  });
})();
