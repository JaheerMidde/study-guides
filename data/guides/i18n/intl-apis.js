(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: number, language, the category, all sentences with the chosen one marked, a note.
  const fr = (n, lang, cat, list, note) => `${T(12, 20, 'the number', S)}${B(12, 28, 120, 48, bl, [n, 'd-bold'])}${T(152, 20, 'the language', S)}${B(152, 28, 120, 48, gr, [lang, 'd-bold'])}${A('M276 52 H314')}${T(322, 20, 'the category', S)}${B(322, 28, 120, 48, ye, [cat, 'd-bold'])}${A('M446 52 H474')}${list.map(([k, t], i) => B(482, 14 + i * 38, 226, 32, k === cat ? ok : gr, [k + ': ' + t, 'd-small'])).join('')}${T(12, 184, note)}`;
  const en = [['one', '# parcel is …'], ['other', '# parcels are …']], pl = [['one', '# paczka jest …'], ['few', '# paczki są …'], ['many', '# paczek jest …'], ['other', '# paczki jest …']];

  registerGuide('intl-apis', {
    schema: 2,
    id: 'intl-apis', track: 'i18n', order: 3, level: 'Medium',
    title: 'The Intl APIs: formatting dates, numbers, plurals, lists and sorting correctly',
    concepts: ['internationalisation', 'browser APIs', 'formatting'],
    verified: '2026-12-26',
    goal: 'Saskia makes kaleidoscopes and sends them all over the world. In the shop the price, the date, "2 parcels are on their way" and the list of customers must look right for people in Berlin, Kraków, Stockholm and Cairo. By the end of this guide you will be able to do all of this with what is already in the browser. You will have **one** small file for it, and you will know the four places where even experienced people go wrong: plurals, sorting, minor units and days without a time.',
    question: ['How do you format numbers, dates, plurals and lists for users in different countries?'],
    ask: [
      'Which **languages** are there today, and which are planned?',
      'Is it only about showing, or do people also **type in** numbers and dates?',
      'In which **time zone** should times be shown: the reader\'s or the shop\'s?',
      'Is the page also rendered on the server?',
      'Do prices come in one currency or in several?'
    ],
    plain: 'They want to see that you do not write any of it yourself. Nobody can know that 12,34,567 is right in India and that 5 parcels need another word in Polish than 2 do. The browser does know. You only have to ask the right part of it.',
    expects: [
      '`Intl.NumberFormat` and `Intl.DateTimeFormat`, with language **and** options.',
      '`PluralRules` with whole sentences, never `n === 1`.',
      '`Collator` for sorting, never plain `sort()`.',
      'The currency belongs to the **price**, not to the language.',
      'The time zone is always named.',
      'Formatters are made once and used again.',
      'The same language and zone on server and client, because of hydration.'
    ],
    words: [
      ['Locale', 'Language with region: `de-AT`, `en-IN`.'],
      ['Intl', 'The part of JavaScript that knows languages.'],
      ['Formatter', 'An object that turns a value into text.'],
      ['CLDR', 'The big collection of language rules that all browsers use.'],
      ['ICU', 'The library that works with this collection.'],
      ['Plural category', 'one, two, few, many, other. Which ones exist depends on the language.'],
      ['Collation', 'The order in which a language sorts.'],
      ['Minor unit', 'The smallest unit of a currency, such as cents.'],
      ['Compact', 'A short form: 1.2m.'],
      ['Grapheme', 'What a person sees as **one** sign, even if it consists of several.'],
      ['Range', 'From and to in one go: 3 – 17 April.'],
      ['Relative time', '"yesterday", "in 2 hours".'],
      ['formatToParts', 'The result in pieces, to style single ones.'],
      ['Hydration mismatch', 'Server and browser have written different text.']
    ],
    prereqs: [
      ['i18n-basics', 'language, region, direction'],
      ['intl', 'first steps with Intl'],
      ['dates-time-zones', 'moments and days']
    ],
    analogy: {
      title: 'the interpreter at the counter',
      paras: [
        'In a big post office there is an interpreter at the counter. You do not hand them finished sentences. You hand them the **matter**: "Twelve euros fifty. The customer is Polish." And they say it as one says it there. If you had written "€12.50" on the slip yourself, they could only read it out.',
        'Good interpreters also know things that you would never have asked about: that five parcels need another word than two do, and where Ä stands in the Swedish alphabet. And they should not be sent home and called back for each customer. They stay the whole day. That is why you make a formatter **once**.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 226', title: 'Which part of Intl do I ask?',
        desc: 'Eight pairs. Numbers and money: NumberFormat. Date and time: DateTimeFormat. How many: PluralRules. Yesterday, in 2 hours: RelativeTimeFormat. Red, blue and green: ListFormat. Sorting: Collator. Cutting text: Segmenter. Names of countries and languages: DisplayNames.',
        caption: 'Eight tools and one pattern: `new Intl.Something(locale, options)`.',
        svg: `${[['numbers, money, units', 'NumberFormat'], ['date and time', 'DateTimeFormat'], ['which plural?', 'PluralRules'], ['"in 2 hours"', 'RelativeTimeFormat'], ['"red, blue and green"', 'ListFormat'], ['sorting, searching', 'Collator'], ['cutting text', 'Segmenter'], ['names of countries', 'DisplayNames']].map(([a, b], i) => { const x = 12 + Math.floor(i / 4) * 354, y = 12 + (i % 4) * 53; return B(x, y, 162, 42, gr, [a, 'd-small']) + A(`M${x + 166} ${y + 21} H${x + 184}`) + B(x + 190, y, 152, 42, ok, [b, M]); }).join('')}`
      },
      {
        id: 'same', viewBox: '0 0 720 208', title: 'The same number, four habits',
        desc: '1234567.891. Great Britain 1,234,567.891. Germany 1.234.567,891. India 12,34,567.891. Switzerland, French, 1\'234\'567,891. Compact: 1.2m, 1,2 Mio., 12L, 1,2 M.',
        caption: 'Really printed, with Node 24. Look at India: there the commas are in other places, and "12L" means twelve lakh.',
        svg: `${T(172, 20, 'in full', S)}${T(494, 20, 'compact', S)}${[['en-GB', '1,234,567.891', '1.2m'], ['de-DE', '1.234.567,891', '1,2 Mio.'], ['en-IN', '12,34,567.891', '12L'], ['fr-CH', '1\'234\'567,891', '1,2 M']].map(([l, a, b], i) => T(12, 54 + i * 44, l, 'd-mono') + B(172, 32 + i * 44, 300, 36, i === 2 ? ye : gr, [a, 'd-mono']) + B(494, 32 + i * 44, 214, 36, i === 2 ? ye : gr, [b, 'd-mono'])).join('')}`
      },
      {
        id: 'minor', viewBox: '0 0 720 188', title: 'How much is 1250 of the smallest unit?',
        desc: 'Euro: two digits after the point, 12.50. Yen: none, 1,250. Kuwaiti dinar: three, 1.250. Dividing by 100 everywhere would be wrong for two of the three.',
        caption: 'The formatter knows the number of digits: `resolvedOptions().maximumFractionDigits`.',
        svg: `${[['EUR', '2 digits', '€12.50', ok], ['JPY', 'no digits', 'JP¥1,250', ye], ['KWD', '3 digits', 'KWD 1.250', ye]].map(([c, d, r, f], i) => B(12, 14 + i * 50, 110, 40, gr, ['1250 ' + c, 'd-bold']) + A(`M126 ${34 + i * 50} H164`) + B(172, 14 + i * 50, 150, 40, bl, [d, 'd-small']) + A(`M326 ${34 + i * 50} H364`) + B(372, 14 + i * 50, 150, 40, f, [r, 'd-mono']) + T(540, 39 + i * 50, i ? '/ 100 would be wrong' : '/ 100 fits', 'd-small')).join('')}${T(12, 180, 'en-GB', S)}`
      },
      {
        id: 'sort', viewBox: '0 0 720 190', title: 'Three times the same list',
        desc: 'Plain sort: Adler, Zorn, box 10, box 9, Ärmel, Öhrn. German: Adler, Ärmel, box 9, box 10, Öhrn, Zorn. Swedish: Adler, box 9, box 10, Zorn, Ärmel, Öhrn.',
        caption: 'Plain `sort()` goes by the number of the sign. In German, Ä belongs to A. In Swedish it is a letter of its own at the end.',
        svg: `${[['sort()', ['Adler', 'Zorn', 'box 10', 'box 9', 'Ärmel', 'Öhrn'], bad], ['de-DE', ['Adler', 'Ärmel', 'box 9', 'box 10', 'Öhrn', 'Zorn'], ok], ['sv-SE', ['Adler', 'box 9', 'box 10', 'Zorn', 'Ärmel', 'Öhrn'], ok]].map(([l, w, f], j) => T(12, 44 + j * 58, l, 'd-mono') + w.map((s, i) => B(96 + i * 103, 20 + j * 58, 96, 38, f, [s, 'd-small'])).join('')).join('')}`
      },
      {
        id: 'once', viewBox: '0 0 720 164', title: '10,000 prices',
        desc: 'With one formatter 34 milliseconds. With a new formatter each time 201 milliseconds, about six times as long.',
        caption: 'Node 24 on one computer, middle runs. The factor will be different for you, the direction will not.',
        svg: `${T(12, 46, 'one, used again', 'd-small')}<rect class="${ok}" x="170" y="24" width="84" height="36" rx="6"/>${T(266, 47, '34 ms', 'd-bold')}${T(12, 106, 'a new one each time', 'd-small')}<rect class="${bad}" x="170" y="84" width="440" height="36" rx="6"/>${T(622, 107, '201 ms', 'd-bold')}${T(12, 152, 'toLocaleString() with options, in a loop, belongs to the second group', S)}`
      }
    ],
    steppers: [{
      id: 'plural', viewBox: '0 0 720 196', title: 'How many parcels are on their way?',
      desc: 'Seven frames. English 1: one, 2: other. Polish 1: one, 2: few, 5: many, 22: few, 1.5: other. For each, the matching sentence is marked.',
      svg: `<g class="step-frame" data-caption="Step 1: one parcel, in English. PluralRules says one, and so we take the first sentence.">${fr('1', 'English', 'one', en, 'So far, n === 1 would have done too.')}</g>
        <g class="step-frame" data-caption="Step 2: two parcels. English has only two categories, so everything else is other.">${fr('2', 'English', 'other', en, 'Zero too: "0 parcels are on their way".')}</g>
        <g class="step-frame" data-caption="Step 3: now in Polish. One parcel is one here too.">${fr('1', 'Polish', 'one', pl, 'But Polish has four categories.')}</g>
        <g class="step-frame" data-caption="Step 4: two parcels are few. The noun changes, and so does the verb.">${fr('2', 'Polish', 'few', pl, 'That is why one stores whole sentences and not only words.')}</g>
        <g class="step-frame" data-caption="Step 5: five parcels are many. Another ending again.">${fr('5', 'Polish', 'many', pl, 'And 12 belongs here too, although it ends in 2.')}</g>
        <g class="step-frame" data-caption="Step 6: 22 is few again. Nobody guesses that.">${fr('22', 'Polish', 'few', pl, 'The rule stands in the CLDR collection. You do not have to know it.')}</g>
        <g class="step-frame" data-caption="Step 7: one and a half is other. For weights and lengths, this really happens.">${fr('1.5', 'Polish', 'other', pl, 'So other must never be missing, in any language.')}</g>`
    }],
    bigPicture: [
      'In many shops, there is a function called `formatPrice` that puts a euro sign in front and replaces a dot by a comma. It works until the first customer comes from a country that nobody had thought of. Then an `if` is added. And then another one.',
      { figure: 'who' },
      'All these rules have long been collected, by thousands of people over twenty years, and every browser carries them. So your work is a different one: hand over the **raw** value, choose the right tool, name language, currency and time zone, and do not cut up the result afterwards.'
    ],
    stepsIntro: [
      'We build one file, `format.js`, with eight small functions. The rest of the shop uses only these.'
    ],
    steps: [
      {
        title: 'keep values raw until the last moment',
        body: [
          'In the state, in the API and in the database there is `{ minor: 1250, currency: \'EUR\' }`, `\'2026-04-03\'` or a moment in UTC. Text comes into being only in the component. With this, switching the language is only a new drawing.',
          'And never go the way back. `Intl` does not read "1.234,5". If people type in numbers, take `<input type="number">` or `inputmode="decimal"` and a tested library.'
        ]
      },
      {
        title: 'numbers and money',
        body: [
          { figure: 'same' },
          'For money, the **currency belongs to the price**. A customer in Germany may look at a price in yen. Then it is written in the German way, but it stays yen. Whoever derives the currency from the language sells for 1,250 euros what should have cost 1,250 yen.',
          { figure: 'minor' }
        ]
      },
      {
        title: 'dates, with a named time zone',
        body: [
          'For a **moment** always give `timeZone`. The same parcel left on 4 April at 00:30 in Berlin, and in New York on 3 April at 18:30. Both are right. What would be wrong is to leave it to chance which one stands there.',
          'For a **day** without a time, such as a birthday, format with `timeZone: \'UTC\'`. Otherwise `2026-04-03` becomes 2 April in New York. And let the range be written in one go: `formatRange` gives "3 – 17 April", "April 3 – 17" or "3.–17. April".'
        ]
      },
      {
        title: 'plurals with whole sentences',
        body: [
          '`PluralRules` does not write anything. It only says the category. The sentences come from the translators, and they are whole sentences, because often more changes than the noun.',
          { stepper: 'plural' },
          'For Arabic there are six categories. In a real app you do not collect this by hand but write it into the messages in ICU form. That is the next guide.'
        ]
      },
      {
        title: 'lists, relative times, names',
        body: [
          '`ListFormat` knows that American English puts a comma before "and" and that German does not. `RelativeTimeFormat` with `numeric: \'auto\'` says "yesterday" instead of "1 day ago".',
          'Be careful: it does not calculate. **You** say which unit and how many. And "yesterday" by 24 hours is not always yesterday by the calendar. For a chat 24 hours are enough. For an invoice, work it out from the days.',
          'Names of countries, languages and currencies you get from `DisplayNames`. So you do not need a list of 200 countries in twelve languages.'
        ]
      },
      {
        title: 'sort and search as people do',
        body: [
          { figure: 'sort' },
          '`numeric: true` brings box 9 before box 10. For searching without attention to accents and capitals there is `sensitivity: \'base\'`: then "ARMEL" finds "Ärmel" too.',
          'And if you have to cut a text, use `Segmenter`. `slice(0, 2)` turned a family of three into a single woman, because the picture sign consists of eight pieces.'
        ]
      },
      {
        title: 'make once, and the same on both sides',
        body: [
          { figure: 'once' },
          'Making a formatter is the expensive part. So a small `Map` keeps them by language and options.',
          'If the page is also rendered on the server, both sides need the **same** language and the same zone. Otherwise the server writes 22:30 and the browser 00:30, and React reports a mismatch. Send the language along in the address and the zone in a cookie. For the first visit, take the zone of the shop and say which one it is.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What people often write by hand' },
      { table: { title: 'And what is better', head: ['By hand', 'Goes wrong with', 'Better'], rows: [['`n === 1 ? \'parcel\' : \'parcels\'`', 'Polish, Arabic, Russian', '`PluralRules` and whole sentences'], ['`\'€\' + n.toFixed(2)`', 'nearly everybody outside Ireland', '`style: \'currency\'`'], ['`cents / 100`', 'yen, Kuwaiti dinar', '`maximumFractionDigits`'], ['`names.sort()`', 'every letter with an accent', '`Collator`'], ['`list.join(\', \')`', 'the last "and"', '`ListFormat`'], ['`text.slice(0, 20)`', 'picture signs, many scripts', '`Segmenter`'], ['`date.toISOString().slice(0, 10)`', 'the evening in Berlin', '`DateTimeFormat` with a zone']] } },
      { h3: 'Why the result is not the same everywhere' },
      'The rules come from CLDR, and they are improved twice a year. So another browser version may write a narrow space where there was an ordinary one, or "3 Apr" instead of "3 Apr.". That is not a mistake. So do not compare such texts letter by letter in tests, or if you do, only with a fixed Node version. And never cut one apart with `split(\' \')`: the gap between 12,50 and € is not an ordinary space at all, but one that must not break. If you need the pieces, take `formatToParts`.',
      { callout: { kind: 'staff', paras: ['Show the Polish example. It needs ten seconds: "One paczka, two paczki, five paczek, and 22 is paczki again. That is why I never write n === 1." After that, everybody believes you that you have done this for real.'] } }
    ],
    staffIntro: 'One file with eight functions sounds small. It is a border: whoever keeps it has peace for years.',
    staffPoints: [
      { title: 'One border, checked by a rule', body: [
        'If 40 components each call `toLocaleString`, there are 40 places at which somebody forgets the time zone. So everything goes through `format.js`, and a lint rule forbids `Intl`, `toLocaleString` and `toFixed` everywhere else. When design later says "please prices without cents if they are round", it is one line (`trailingZeroDisplay: \'stripIfInteger\'`), and not a week.'
      ] },
      { title: 'Language and region are two questions', body: [
        'Somebody lives in Germany and reads English. Do they want 4/3 or 3 April? With `en-US` they get an American date. So let people choose the **language**, and derive habits for dates and numbers from the region, for example with `en-DE`, or offer a setting. At least never derive the currency or the delivery country from it. These are facts of the order and not taste.'
      ] },
      { title: 'Test with the difficult ones, not with all', body: [
        'I do not test 30 languages. I take five that find mistakes: German (long words, comma), Polish (plurals), Arabic (direction, other digits), Japanese (no spaces, other order of the date) and English from India (12,34,567). Added to this a time zone behind UTC and one far ahead of it. If the page is right for these, it mostly is for the rest.'
      ] },
      { title: 'Know the weight that you save', body: [
        'Whoever still has Moment or a similar library in the bundle often uses it only for showing. That is the easiest part to replace, because `Intl` costs zero bytes. For calculating with dates there is now `Temporal`, since December 2026 in all large browsers. So look once: what do we use the library for at all? Often three functions are left over, and these can be written in one afternoon and tested in two.'
      ] }
    ],
    walks: [
      { label: 'format.js: the whole border', lang: 'js',
        code: `// One place for all formatting. A formatter is made once for each language and each set of options.
const made = new Map();
const get = (Kind, locale, options = {}) => {
  const key = \`\${Kind.name}|\${locale}|\${JSON.stringify(options)}\`;
  if (!made.has(key)) made.set(key, new Kind(locale, options));
  return made.get(key);
};

export const number = (n, locale, options) => get(Intl.NumberFormat, locale, options).format(n);
export function price({ minor, currency }, locale) {                    // minor: cents, or yen, or fils
  const format = get(Intl.NumberFormat, locale, { style: 'currency', currency });
  return format.format(minor / 10 ** format.resolvedOptions().maximumFractionDigits);
}
export const moment = (when, locale, timeZone) => get(Intl.DateTimeFormat, locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(when);
export const day = (iso, locale) => get(Intl.DateTimeFormat, locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));       // '2026-03-04', a day without a time
export const days = (from, to, locale) => get(Intl.DateTimeFormat, locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(new Date(from), new Date(to));

const steps = [['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60], ['second', 1]];
export function ago(when, locale, now) {                                 // now comes from outside, so it can be tested
  const seconds = Math.round((when - now) / 1000), [unit, size] = steps.find(([, s]) => Math.abs(seconds) >= s) ?? steps.at(-1);
  return get(Intl.RelativeTimeFormat, locale, { numeric: 'auto' }).format(Math.round(seconds / size), unit);
}

const parcels = {                                                        // whole sentences, written by translators
  en: { one: '# parcel is on its way', other: '# parcels are on their way' },
  pl: { one: '# paczka jest w drodze', few: '# paczki są w drodze', many: '# paczek jest w drodze', other: '# paczki jest w drodze' },
};
export function onTheWay(n, locale) {
  const texts = parcels[locale.split('-')[0]] ?? parcels.en;
  return texts[get(Intl.PluralRules, locale).select(n)].replace('#', number(n, locale));
}
export const list = (things, locale, type = 'conjunction') => get(Intl.ListFormat, locale, { type }).format(things);
export const sorted = (names, locale) => names.toSorted(get(Intl.Collator, locale, { numeric: true }).compare);
export function shorten(text, max, locale) {                             // counts what a person sees as one sign
  const signs = [...get(Intl.Segmenter, locale, { granularity: 'grapheme' }).segment(text)].map(s => s.segment);
  return signs.length <= max ? text : signs.slice(0, max).join('') + '…';
}`,
        notes: [
          '`get` is the cache. The key contains the kind, the language and the options.',
          '`price` first asks the formatter how many digits the currency has, and only then divides.',
          'In `onTheWay` the number too goes through the formatter, so that 1.5 appears as 1,5 in Polish.',
          'In a real app the sentences come from the message files and not from here.'
        ] },
      { label: 'show.js: every result in this guide', lang: 'js',
        code: `import { ago, day, days, list, moment, number, onTheWay, price, shorten, sorted } from './format.js';
const row = (what, f, locales) => { console.log(what); for (const l of locales) console.log('  ', l.padEnd(6), f(l)); };

row('12.50 euros', l => price({ minor: 1250, currency: 'EUR' }, l), ['en-GB', 'de-DE', 'pl-PL', 'ar-EG']);
row('1250 of the smallest unit, in yen and in Kuwaiti dinars', l => price({ minor: 1250, currency: 'JPY' }, l) + '   ' + price({ minor: 1250, currency: 'KWD' }, l), ['en-GB']);
row('1234567.891', l => number(1234567.891, l) + '   ' + number(1234567, l, { notation: 'compact' }), ['en-GB', 'de-DE', 'en-IN', 'fr-CH']);
row('the 3rd of April, and a range', l => day('2026-04-03', l) + '   ' + days('2026-04-03', '2026-04-17', l), ['en-GB', 'en-US', 'de-DE', 'ja-JP']);
const sent = new Date('2026-04-03T22:30:00Z');
row('one moment, two time zones', l => moment(sent, l, 'Europe/Berlin') + '   ' + moment(sent, l, 'America/New_York'), ['en-GB', 'en-US']);
row('ago', l => ago(sent, l, +sent + 86_400_000) + '   ' + ago(+sent + 7_200_000, l, +sent), ['en-GB', 'de-DE', 'pl-PL']);
row('parcels in Polish', () => [1, 2, 5, 12, 22, 1.5].map(n => onTheWay(n, 'pl-PL')).join(' | '), ['pl-PL']);
row('list', l => list(['red', 'blue', 'green'], l) + '   ' + list(['red', 'blue'], l, 'disjunction'), ['en-GB', 'en-US', 'de-DE']);
const names = ['Zorn', 'Ärmel', 'Adler', 'Öhrn', 'box 10', 'box 9'];
console.log('sort()  ', names.toSorted().join(', ')); for (const l of ['de-DE', 'sv-SE']) console.log(l.padEnd(8), sorted(names, l).join(', '));
console.log('shorten ', shorten('👩‍👧‍👦👍🏽 lovely', 2, 'en-GB'), '  slice:', JSON.stringify('👩‍👧‍👦👍🏽 lovely'.slice(0, 2)), ' lengths:', '👩‍👧‍👦'.length);

const prices = Array.from({ length: 10_000 }, (_, i) => i * 7), time = f => { const t = performance.now(); for (const p of prices) f(p); return Math.round(performance.now() - t); };
time(p => price({ minor: p, currency: 'EUR' }, 'de-DE'));
console.log('10,000 prices: with one formatter', time(p => price({ minor: p, currency: 'EUR' }, 'de-DE')), 'ms, a new one each time', time(p => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(p)), 'ms');
console.log(process.version, 'ICU', process.versions.icu, 'CLDR', process.versions.cldr);`,
        notes: [
          'We ran it with Node 24.24, ICU 78.3 and CLDR 48. Another version may write single signs differently.',
          'Arabic (Egypt) printed ١٢٫٥٠ €, with digits and a decimal sign of its own.',
          'For Polish: `1 paczka jest w drodze | 2 paczki są w drodze | 5 paczek jest w drodze | 12 paczek jest w drodze | 22 paczki są w drodze | 1,5 paczki jest w drodze`.'
        ] },
      { label: 'In a React component', lang: 'jsx',
        code: `import { useLocale } from './locale.js';          // language and zone, the same on server and client
import * as format from './format.js';

export function Order({ order, now }) {
  const { locale, timeZone } = useLocale();
  return (
    <article>
      <h2>{format.price(order.total, locale)}</h2>
      <p>{format.onTheWay(order.parcels.length, locale)}</p>
      <p>
        Sent <time dateTime={order.sentAt.toISOString()} title={format.moment(order.sentAt, locale, timeZone)}>
          {format.ago(order.sentAt, locale, now)}
        </time>
      </p>
      <p>Colours: {format.list(order.colours, locale)}</p>
    </article>
  );
}`,
        notes: [
          '`now` comes from outside. If each side asks its own clock, "3 seconds ago" and "4 seconds ago" stand against each other.',
          '`<time dateTime>` keeps the exact moment for machines, the text is for people.',
          'The sentence "Sent …" belongs into a message too, with the time as a gap. Here it is only left like this so that the example stays short.'
        ] },
      { label: 'Styling only one piece', lang: 'jsx',
        code: `const formatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

function Price({ value }) {
  return formatter.formatToParts(value).map((part, i) =>
    part.type === 'fraction' ? <sup key={i}>{part.value}</sup> : <span key={i}>{part.value}</span>);
}
// formatToParts(12.5):
// integer 12 | decimal , | fraction 50 | literal (non-breaking space) | currency €`,
        notes: [
          'The order comes from the language. In English the sign stands in front, and the component does not notice.',
          'A screen reader may read split prices strangely. So add the whole price as hidden text.'
        ] }
    ],
    demos: [
      {
        title: 'One order, many countries',
        intro: 'Choose the language, the currency and the number of parcels. All of this comes from your own browser.',
        markup: `<div class="demo-controls"><label>Language <select class="ia-l"><option value="en-GB">English, Great Britain</option><option value="en-US">English, USA</option><option value="en-IN">English, India</option><option value="de-DE">German</option><option value="pl-PL">Polish</option><option value="sv-SE">Swedish</option><option value="ja-JP">Japanese</option><option value="ar-EG">Arabic, Egypt</option></select></label><label>Currency <select class="ia-c"><option>EUR</option><option>JPY</option><option>KWD</option><option>INR</option></select></label><label>Parcels <input type="range" class="ia-n" min="0" max="25" value="5"></label></div><div class="demo-stage"><dl class="ia-out"></dl></div><p class="demo-readout ia-read" aria-live="polite"></p>`,
        css: '.ia-out{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0}.ia-out dt{opacity:.8}.ia-out dd{margin:0;font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const l = $('.ia-l').value, c = $('.ia-c').value, n = +$('.ia-n').value, m = new Intl.NumberFormat(l, { style: 'currency', currency: c }), digits = m.resolvedOptions().maximumFractionDigits, cat = new Intl.PluralRules(l).select(n), all = new Intl.PluralRules(l).resolvedOptions().pluralCategories;
            const rows = [['125000 of the smallest unit', m.format(125000 / 10 ** digits)], ['A big number', new Intl.NumberFormat(l).format(1234567.891)], ['3 April 2026', new Intl.DateTimeFormat(l, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-04-03'))], ['A day ago', new Intl.RelativeTimeFormat(l, { numeric: 'auto' }).format(-1, 'day')], ['A list', new Intl.ListFormat(l).format(['A', 'B', 'C'])], ['Sorted', ['Zorn', 'Ärmel', 'Adler', 'Öhrn'].sort(new Intl.Collator(l).compare).join(', ')]];
            G.put($('.ia-out'), ...rows.flatMap(([a, b]) => [G.el('dt', {}, a), G.el('dd', { lang: l, dir: 'auto' }, b)]));
            G.put($('.ia-read'), n + (n === 1 ? ' parcel' : ' parcels') + ': the category is "' + cat + '". This language has ' + all.length + ': ' + ['zero', 'one', 'two', 'few', 'many', 'other'].filter(x => all.includes(x)).join(', ') + '. ' + c + ' has ' + digits + ' digits after the point.');
          }
          $('.ia-l').addEventListener('change', draw); $('.ia-c').addEventListener('change', draw); $('.ia-n').addEventListener('input', draw); draw();
        },
        read: 'Set Polish and pull the parcels from 1 to 25. Then the same with Arabic.'
      },
      {
        title: 'Which tool?',
        intro: 'Seven wishes from the shop. Which part of Intl do you take?',
        markup: `<div class="demo-stage"><p><b class="iw-q"></b></p><p class="iw-a"></p></div><div class="demo-controls iw-tools"></div><div class="demo-controls"><button type="button" class="iw-next">Next wish</button></div><p class="demo-readout iw-read" aria-live="polite"></p>`,
        css: '.iw-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), tools = ['NumberFormat', 'DateTimeFormat', 'PluralRules', 'ListFormat', 'Collator', 'Segmenter', 'DisplayNames'];
          const Q = [['Show 3 to 17 April in one go.', 1, 'formatRange leaves out what is the same.'], ['"5 parcels are on their way", in twelve languages.', 2, 'It names the category, the sentence comes from the translation.'], ['Put the customers in alphabetical order.', 4, 'compare is made to be handed to sort.'], ['"2.5 kg" and "12 %".', 0, 'With style unit or percent.'], ['Cut a review after 40 signs without breaking a picture sign.', 5, 'With granularity grapheme.'], ['A list of the countries to which you deliver, in the language of the reader.', 6, 'With type region: from DE it makes Germany, Deutschland or Niemcy.'], ['"red, blue and green".', 3, 'With type disjunction it is "or".']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.iw-q'), 'Finished.'); G.put($('.iw-a'), right + ' of 7 right.'); G.put($('.iw-read'), 'One pattern for all of them: new Intl.Tool(locale, options).'); G.put($('.iw-next'), 'Once more'); return; } G.put($('.iw-next'), 'Next wish'); G.put($('.iw-q'), Q[i][0]); G.put($('.iw-a'), ''); G.put($('.iw-read'), 'Wish ' + (i + 1) + ' of 7.'); }
          G.put($('.iw-tools'), ...tools.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.iw-a'), Q[i][2]); G.put($('.iw-read'), (ok ? 'Yes, ' : 'No, ') + tools[Q[i][1]] + '.'); }); return b; }));
          $('.iw-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.iw-read'), 'First choose a tool.'); return; } i++; show(); }); show();
        },
        read: 'If you know the seven names, you will find the options in the documentation.'
      }
    ],
    mistakes: [
      { wrong: '`count === 1 ? "parcel" : "parcels"`', right: '`PluralRules` and a sentence for each category.' },
      { wrong: 'Deriving the currency from the language.', right: 'It stands beside the price: `{ minor, currency }`.' },
      { wrong: '`cents / 100` for every currency.', right: 'Ask the formatter for the number of digits.' },
      { wrong: 'Showing a time without `timeZone`.', right: 'Always name it, or the server decides.' },
      { wrong: '`new Date("2026-04-03").toLocaleDateString()` for a birthday.', right: 'With `timeZone: "UTC"`, otherwise it is the day before in New York.' },
      { wrong: 'Making a new formatter in every row of the table.', right: 'Once for each language and set of options.' },
      { wrong: 'Cutting the finished text apart with `split`.', right: '`formatToParts`.' }
    ],
    say: [
      'I keep values raw and format only when showing. All of it goes through one file.',
      'The currency belongs to the price, the time zone to the moment, and the language to the reader.',
      'For plurals I ask PluralRules and take whole sentences, because in Polish, 22 is another form than 25.',
      'Formatters are expensive to make and cheap to use. So I keep them.'
    ],
    follow: [
      ['How do you read a number that somebody has typed in as 1.234,5?', 'Not with Intl, that only goes in one direction. For a field, I prefer `type="number"`, because the browser then takes the local decimal sign and gives me a clean value. If that is not possible, I ask `formatToParts` once with a sample number, and so learn which sign separates the groups and which the decimals. Then I remove the first and replace the second. And I show the number that I understood straight afterwards, so that the person can object.'],
      ['How do you do 1st, 2nd, 3rd?', 'With `new Intl.PluralRules("en", { type: "ordinal" })`. This says `one` for 1 and 21, `two` for 2 and 22, `few` for 3, and `other` for the rest, 11 to 13 included. For these I have the endings st, nd, rd and th. In other languages it is often only a full stop, or the ending depends on the gender of the noun. That is why this too belongs into the message, and not into the component.'],
      ['Is all of that in Node as well?', 'Yes, all languages have been included in the ordinary builds since version 13. Some very small container images are built without them, though, and then everything silently comes out in English. I therefore have one test in the build that formats a German number and compares it. The version of the data can be read from `process.versions.cldr`. If server and browser differ there, single signs can differ too, which can lead to a hydration mismatch.'],
      ['How do you deal with that mismatch?', 'First I remove the real causes: other language, other zone, another "now". That solves nearly all of it. What remains are tiny differences in the data. For a single text I then set `suppressHydrationWarning` on this one element, because it really is only the text. For relative times I let the server write the exact date and turn it into "5 minutes ago" after mounting. That is also better for people who have no JavaScript.'],
      ['When do you still need a library?', 'For messages with gaps and plurals: there I take one that understands ICU, because the translators\' tools use the same format. For calculating with dates, if I have to support browsers that do not know `Temporal` yet. And for reading in numbers and dates. For showing I do not need one any more. A test helps in the decision: is it only there for formatting? Then out with it.']
    ],
    quiz: [
      ['Why is `n === 1` not enough for plurals?', 'Because many languages have more than two forms. In Polish 2, 5 and 22 behave differently.'],
      ['A German reader sees a price in yen. Which currency sign is shown?', 'That of the yen, in the German way of writing.'],
      ['1250 of the smallest unit in Kuwaiti dinars: how much is that?', '1.250 dinars, because the dinar has three digits.'],
      ['Where does Ä stand in German and in Swedish?', 'In German with A, in Swedish after Z.'],
      ['`2026-04-03` appears as 2 April in New York. Why?', 'It was read as midnight in UTC and shown in local time. Format days with `timeZone: "UTC"`.'],
      ['Why should one keep formatters?', 'Making one is expensive. With 10,000 prices it was 34 against 201 ms.'],
      ['Which plural category must never be missing?', '`other`.']
    ],
    takeaways: [
      'Raw values, text only when showing.',
      'One file for all formats.',
      'Currency: from the price.',
      'Zone: always named.',
      'Plural: category plus whole sentence.',
      'Collator instead of sort().',
      'Make once, use often.',
      'Do not cut the result apart.'
    ],
    related: ['intl', 'dates-time-zones', 'translating-react-app', 'i18n-at-scale', 'hydration-mismatch-production'],
    staff: [
      'A lint rule guards the border.',
      'Language, region and currency are three things.',
      'Five difficult languages find most mistakes.',
      'Look at what the date library is still there for.'
    ],
    sources: [
      ['MDN: Intl', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl'],
      ['MDN: Intl.PluralRules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules'],
      ['MDN: Intl.NumberFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat'],
      ['MDN: Intl.Collator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator'],
      ['MDN: Intl.Segmenter', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter'],
      ['Unicode CLDR: plural rules', 'https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html']
    ],
    portal: {
      good: [
        'One pattern: `new Intl.X(locale, options)`, made once per locale and options. NumberFormat (currency from the price, minor units by maximumFractionDigits), DateTimeFormat (always timeZone; days with UTC; formatRange), PluralRules (category, whole sentences, always other).',
        'Collator for sort (de: Ä with A, sv: after Z; numeric: true), ListFormat, RelativeTimeFormat (does not calculate), Segmenter for cutting, DisplayNames for countries, formatToParts for styling. Same locale, zone and now on server and client.'
      ],
      code: { lang: 'js', tags: ['i18n', 'browser'], src: "const made = new Map();\nconst get = (Kind, locale, options = {}) => {                      // make once, use often\n  const key = Kind.name + locale + JSON.stringify(options);\n  if (!made.has(key)) made.set(key, new Kind(locale, options));\n  return made.get(key);\n};\n\nfunction price({ minor, currency }, locale) {                     // the currency comes with the price\n  const f = get(Intl.NumberFormat, locale, { style: 'currency', currency });\n  return f.format(minor / 10 ** f.resolvedOptions().maximumFractionDigits);   // EUR 2, JPY 0, KWD 3\n}\nconst day = (iso, locale) =>                                      // a day without a time: UTC\n  get(Intl.DateTimeFormat, locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));\n\nconst texts = { one: '# paczka jest w drodze', few: '# paczki są w drodze', many: '# paczek jest w drodze', other: '# paczki jest w drodze' };\nconst parcels = n => texts[get(Intl.PluralRules, 'pl').select(n)].replace('#', n);   // 2 few, 5 many, 22 few\n\nnames.toSorted(get(Intl.Collator, 'de', { numeric: true }).compare);   // Adler, Ärmel, box 9, box 10\nget(Intl.ListFormat, 'en-GB').format(['red', 'blue', 'green']);        // red, blue and green\nget(Intl.RelativeTimeFormat, 'de', { numeric: 'auto' }).format(-1, 'day');   // gestern" }
    }
  });
})();
