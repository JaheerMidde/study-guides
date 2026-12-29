(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('intl-apis', {
    schema: 3,
    id: 'intl-apis',
    track: 'i18n',
    order: 3,
    level: 'Medium',
    title: 'The Intl APIs: formatting dates, numbers, plurals, lists and sorting correctly',
    concepts: ['internationalisation', 'browser APIs', 'formatting'],
    verified: '2026-12-29',
    goal: 'After this guide you can format money, dates, plurals and lists for each language, sort correctly, and avoid the typical traps with Intl.',
    ask: ['Which **languages** are there today, and which are planned?', 'Is it only about showing, or do people also **type in** numbers and dates?', 'In which **time zone** should times be shown: the reader\'s or the shop\'s?', 'Is the page also rendered on the server?', 'Do prices come in one currency or in several?'],
    plain: 'You already know `Intl.NumberFormat`. In a real project the difficult questions come afterwards: currencies without decimals, plural forms, sorting with umlauts, and a server that writes something different from the browser.',
    start: {
      know: 'You know the pattern `new Intl.Something(language, options).format(value)`.',
      need: 'One rule carries this whole guide: **calculate with raw values, and format only at the very end.** A formatted text is for people. Never calculate with it.'
    },
    words: [
      ['Locale', 'Language and region, like `en-IN`.'], ['Raw value', 'The value before formatting: a number, a moment.'], ['Minor unit', 'The smallest unit of a currency: paise, cents.'], ['Plural category', 'The form a language takes for a number: `one`, `few`, `other` …'], ['PluralRules', 'Says which form belongs to a number.'], ['Collator', 'Compares texts as people of this language do.'], ['ListFormat', 'Joins things: "A, B and C".'], ['Segmenter', 'Cuts text into characters, words or sentences.'], ['formatToParts', 'Gives the result in single pieces.'], ['Hydration mismatch', 'Server and browser have written different texts.'],
      ['DurationFormat', 'Writes a length of time, such as "1 hr 5 min".'],
      ['Intl.Locale', 'An object that takes a language tag apart and knows something about it.']
    ],
    big: [
      { figure: 'end' },
      { ordered: ['Money: the currency belongs to the price.', 'Dates: always name the time zone.', 'Plurals: whole sentences for each form.', 'Lists and names: let the browser join them.', 'Sorting: with a Collator.', 'Make formatters once, and the same on both sides.'] }
    ],
    lesson: [
      {
        title: 'Money',
        body: [
          { word: ['Locale', 'The language decides about **the way of writing**: points, commas, the place of the sign.'] },
          'The **currency**, however, does not come from the language. A price of 500 rupees stays 500 rupees, even if a German reads it. So it belongs to the price: `{ minor: 50000, currency: \'INR\' }`.',
          { word: ['Minor unit', 'Store money as a whole number in the smallest unit. But careful: not every currency has 100 of them. The yen has none, the Kuwaiti dinar has 1000.'] },
          { play: { id: 'money', title: 'Try it: three currencies', js: "function price({ minor, currency }, locale) {\n  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });\n  const digits = formatter.resolvedOptions().maximumFractionDigits;   // INR 2, JPY 0, KWD 3\n  return formatter.format(minor / 10 ** digits);\n}\n\nfor (const p of [{ minor: 12345678, currency: 'INR' }, { minor: 5000, currency: 'JPY' }, { minor: 12500, currency: 'KWD' }]) {\n  console.log(price(p, 'en-IN'), '|', price(p, 'de-DE'));\n}", task: 'Replace `10 ** digits` by `100`. Which two prices are now wrong?' } },
          { think: { q: 'Someone derives the currency from the language: German means euro. What happens?', a: 'A product for 500 rupees suddenly costs 500 euros. That is about a hundred times too much.' } }
        ]
      },
      {
        title: 'Dates with a time zone',
        body: [
          { word: ['Raw value', 'A moment, for example `2027-03-05T18:30:00Z`. Which day this is depends on the place.'] },
          { play: { id: 'zones', title: 'Try it: which day is it?', js: "const moment = new Date('2027-03-05T18:30:00Z');\nconst show = (locale, timeZone) => new Intl.DateTimeFormat(locale, {\n  dateStyle: 'medium', timeStyle: 'short', timeZone,\n}).format(moment);\n\nconsole.log('Delhi ', show('en-IN', 'Asia/Kolkata'));\nconsole.log('Berlin', show('de-DE', 'Europe/Berlin'));\n\nconst birthday = new Date('2001-06-25');              // means midnight UTC\nconst day = timeZone => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', timeZone }).format(birthday);\nconsole.log('New York:', day('America/New_York'), '| UTC:', day('UTC'));", task: 'Why does the birthday suddenly fall on the 24th? Which line repairs it?' } },
          'So **always** write `timeZone`. Without it the zone of the computer is taken, and on the server that is another one.',
          'A mere day without a time (birthday, holiday) you show with `timeZone: \'UTC\'`. More about this in the next guide.',
          { think: { q: 'How do you write "5 to 8 March" correctly in each language?', a: 'With `formatter.formatRange(from, to)`. It leaves out what is the same in both.' } }
        ]
      },
      {
        title: 'Plurals',
        body: [
          { word: ['Plural category', 'English has two forms. Hindi has two, but 0 belongs to the first. Polish has four, Arabic six. `count === 1 ? … : …` is wrong in most languages.'] },
          { word: ['PluralRules', 'The browser knows the rules. You only ask which form it is, and have a whole sentence ready for each one:'] },
          { play: { id: 'plural', title: 'Try it: one, few, many', js: "const texts = {\n  en: { one: '# parcel is on its way', other: '# parcels are on their way' },\n  pl: { one: '# paczka w drodze', few: '# paczki w drodze', many: '# paczek w drodze', other: '# paczki w drodze' },\n};\n\nfunction parcels(count, locale) {\n  const form = new Intl.PluralRules(locale).select(count);\n  return texts[locale][form].replace('#', new Intl.NumberFormat(locale).format(count)) + '  (' + form + ')';\n}\n\nfor (const n of [1, 2, 5, 22]) console.log(parcels(n, 'en'), '|', parcels(n, 'pl'));", task: 'In Polish 2 and 22 have the same form, but 5 another one. Could you have guessed this?' } },
          'Why whole sentences? In the English example not only the noun changes, but also "is" and "are".',
          { think: { q: 'How do you get "1st, 2nd, 3rd"?', a: 'With `new Intl.PluralRules(\'en\', { type: \'ordinal\' })`: `one` for 1 and 21, `two` for 2, `few` for 3, `other` for the rest.' } }
        ]
      },
      {
        title: 'Lists, relative times, characters',
        body: [
          { word: ['ListFormat', 'Never `names.join(\', \')`. In English there is an "and" before the last one, in other languages something else.'] },
          { word: ['Segmenter', '`text.length` does not count what people see. Many emojis and Hindi characters consist of several parts. With Segmenter you count and cut correctly.'] },
          { play: { id: 'mix', title: 'Try it: three helpers', js: "const names = ['Asha', 'Ravi', 'Meena'];\nfor (const locale of ['en-GB', 'de', 'hi']) {\n  console.log(new Intl.ListFormat(locale).format(names));\n}\n\nconst ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });\nconsole.log(ago.format(-1, 'day'), '|', ago.format(-3, 'week'), '|', ago.format(2, 'hour'));\n\nconst text = 'नमस्ते 👨‍👩‍👧';\nconst cut = [...new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(text)].map(s => s.segment);\nconsole.log(text.length, 'units,', cut.length, 'characters');\nconsole.log(cut.slice(0, 3).join(''));", task: 'Compare with `text.slice(0, 3)`. What is wrong with it?' } },
          'RelativeTimeFormat does not calculate anything. You have to decide yourself whether it is "90 minutes" or "2 hours".',
          { demo: 0 },
          { think: { q: 'You show only the first 100 characters of a comment. Why not `text.slice(0, 100)`?', a: 'It can cut an emoji or a Hindi character in the middle. Then a strange sign appears at the end. Cut with Segmenter.' } }
        ]
      },
      {
        title: 'How long: DurationFormat',
        body: [
          'A video is 3,905 seconds long. "1:05:05" or "1 hr, 5 min and 5 sec"? For a **length** neither `DateTimeFormat` nor `RelativeTimeFormat` is right. The first shows a moment, the second a distance from now.',
          { word: ['DurationFormat', '`new Intl.DurationFormat(locale, { style })`. It takes an object such as `{ hours: 1, minutes: 5 }` and writes it out. In all current browsers since March 2025.'] },
          { play: { id: 'duration', title: 'Try it: the length of a video', task: 'Leave out the seconds if there are more than 0 hours.', js: "function split(seconds) {                       // Intl does not divide, you do\n  return { hours: Math.floor(seconds / 3600), minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };\n}\nconst video = split(3905);\nconsole.log(video);\nif (Intl.DurationFormat) {\n  for (const [locale, style] of [['en', 'long'], ['en', 'short'], ['en', 'digital'], ['de', 'long'], ['hi', 'short']])\n    console.log(locale, style.padEnd(8), new Intl.DurationFormat(locale, { style }).format(video));\n} else console.log('not known here, so build it yourself or take a polyfill');" } },
          'As always with Intl: it does not calculate. If you give `{ minutes: 90 }`, it writes "90 minutes" and not "1 hour 30 minutes".',
          { think: { q: '"2 hours ago" and "2 hours long": which formatter for which?', a: '"ago" is `RelativeTimeFormat` with -2. "long" is `DurationFormat` with `{ hours: 2 }`.' } },
          '# What does the browser know about a language?',
          'You build a calendar. On which day does the week begin? Which languages are read from right to left? You do not have to collect this. It is already in the browser.',
          { word: ['Intl.Locale', "`new Intl.Locale('en-IN')` takes the tag apart: `language` is \"en\", `region` is \"IN\". And it answers questions about it."] },
          { play: { id: 'locale', title: 'Try it: ask the language', task: "Ask for 'fa-IR' and 'pt-BR'. On which day does the week begin?", js: "for (const tag of ['en-US', 'en-IN', 'de', 'ar-EG']) {\n  const l = new Intl.Locale(tag);\n  const week = l.getWeekInfo?.() ?? l.weekInfo, text = l.getTextInfo?.() ?? l.textInfo;\n  console.log(tag.padEnd(6), l.language, l.region ?? '-', '| first day', week?.firstDay ?? '?', '| weekend', week?.weekend?.join(',') ?? '?', '| direction', text?.direction ?? '?');\n}\nconsole.log(new Intl.Locale('zh-TW').maximize().toString(), '|', new Intl.Locale('en-Latn-US').minimize().toString());" } },
          '1 is Monday, 7 is Sunday. In the USA the week begins on Sunday, in Egypt on Saturday, and the weekend there is Friday and Saturday. A calendar that always begins with Monday is wrong for many people.',
          'These two questions (`getWeekInfo`, `getTextInfo`) are younger than the rest. In some browsers they are missing or are called `weekInfo` without brackets. So ask with `?.` and have a default ready.',
          '`maximize` fills in what is meant: `zh-TW` becomes `zh-Hant-TW`. This helps when choosing a catalogue, because then you can compare the script as well.',
          { think: { q: 'Why not take the first day of the week from the country in which the server stands?', a: 'The server knows nothing of the reader. The setting belongs to the language and region that the person has chosen.' } }
        ]
      },
      {
        title: 'Sort and search',
        body: [
          { word: ['Collator', '`[…].sort()` sorts by the number of the characters. Then "Z" comes before "a", and "Ä" comes after "z".'] },
          { play: { id: 'sort', title: 'Try it: put it in order', js: "const names = ['Zebra', 'apfel', 'Ärmel', 'Box 10', 'Box 9'];\n\nconsole.log('sort()    ', [...names].sort());\nconst german = new Intl.Collator('de', { numeric: true });\nconsole.log('German    ', [...names].sort(german.compare));\nconst swedish = new Intl.Collator('sv', { numeric: true });\nconsole.log('Swedish   ', [...names].sort(swedish.compare));\n\nconst search = new Intl.Collator('de', { sensitivity: 'base' });\nconsole.log('found:', names.filter(n => search.compare(n, 'armel') === 0));", task: 'Where does "Ärmel" stand in Swedish, and why is this not a mistake?' } },
          '`numeric: true` puts "Box 9" before "Box 10". `sensitivity: \'base\'` ignores capital letters and accents. This is what people expect when searching.',
          { think: { q: 'Should the database sort, or the browser?', a: 'Anyone who cuts into pages must also sort. If the server delivers page 1 of 50, it must sort in the language of the reader. Then the browser does not sort again.' } }
        ]
      },
      {
        title: 'Once, and the same on both sides',
        body: [
          'Making a formatter is expensive, using it is cheap. So make it once for each language and set of options, and keep it. In a table with 1000 rows you notice the difference.',
          { word: ['Hydration mismatch', 'If the server writes "5 Mar" and the browser "Mar 5", React complains. The reasons are always the same ones: another language, another time zone, another "now".'] },
          { stepper: 'mismatch' },
          'So give all three from **outside**: the language from the address, the zone explicitly, and "now" once from the server.',
          { word: ['formatToParts', 'And if you want to show a part of the result differently: do not cut the text apart, but ask for the pieces. Each one says what it is: `integer`, `decimal`, `currency`.'] },
          { demo: 1 },
          { think: { q: 'Why not simply `text.split(\'.\')` to get the digits after the point?', a: 'In German it is a comma, and the point separates the thousands. In other languages there are quite different signs and digits.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Reading typed numbers', body: [
        'Intl works only in one direction. For input take `<input type="number">` or a field with `inputmode="decimal"`, and show what you have understood: "You mean 1,234.50?"'
      ] },
      { title: 'Names of countries', body: [
        '`new Intl.DisplayNames(\'hi\', { type: \'region\' }).of(\'DE\')` gives the name of the country in Hindi. This saves you translating 250 names.'
      ] },
      { title: 'Short numbers', body: [
        '`{ notation: \'compact\' }` turns 1,200,000 into "1.2M" and with `en-IN` into "12L". Lakh and crore are considered automatically.'
      ] },
      { title: 'Tests that break', body: [
        'The results may change slightly with a new version of the browser or Node, for example another kind of space. So in tests compare the parts, or replace all spaces beforehand.'
      ] }
    ],
    walk: [
      'All of it in **one** file. The rest of the app never calls `Intl` directly:',
      { code: { label: 'format.js', lang: 'js', src: "const cache = new Map();\n\nfunction get(Kind, locale, options = {}) {\n  const key = Kind.name + locale + JSON.stringify(options);\n  if (!cache.has(key)) cache.set(key, new Kind(locale, options));\n  return cache.get(key);\n}\n\nexport function createFormat({ locale, timeZone, now }) {\n  return {\n    price({ minor, currency }) {\n      const f = get(Intl.NumberFormat, locale, { style: 'currency', currency });\n      return f.format(minor / 10 ** f.resolvedOptions().maximumFractionDigits);\n    },\n    dateTime: moment =>\n      get(Intl.DateTimeFormat, locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(new Date(moment)),\n    day: iso =>\n      get(Intl.DateTimeFormat, locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso)),\n    plural: (count, texts) =>\n      (texts[get(Intl.PluralRules, locale).select(count)] ?? texts.other)\n        .replace('#', get(Intl.NumberFormat, locale).format(count)),\n    list: items => get(Intl.ListFormat, locale).format(items),\n    sort: (items, by = x => x) =>\n      [...items].sort((a, b) => get(Intl.Collator, locale, { numeric: true }).compare(by(a), by(b))),\n    ago(moment) {\n      const minutes = Math.round((new Date(moment) - new Date(now)) / 60_000);\n      const f = get(Intl.RelativeTimeFormat, locale, { numeric: 'auto' });\n      if (Math.abs(minutes) < 60) return f.format(minutes, 'minute');\n      if (Math.abs(minutes) < 24 * 60) return f.format(Math.round(minutes / 60), 'hour');\n      return f.format(Math.round(minutes / 1440), 'day');\n    },\n  };\n}" } },
      { lines: { title: 'The decisions', lang: 'js', rows: [
        ['createFormat({ locale, timeZone, now })', 'All three from outside. So server and browser write the same.'],
        ['get(Kind, locale, options)', 'Each formatter is made only once.'],
        ["day: … timeZone: 'UTC'", 'A day stays a day, wherever the reader is.'],
        ['?? texts.other', '`other` exists in every language. So nothing is ever empty.']
      ] } },
      { play: { id: 'use', title: 'Use it', js: "const cache = new Map();\nfunction get(Kind, locale, options = {}) {\n  const key = Kind.name + locale + JSON.stringify(options);\n  if (!cache.has(key)) cache.set(key, new Kind(locale, options));\n  return cache.get(key);\n}\nconst createFormat = ({ locale, now }) => ({\n  list: items => get(Intl.ListFormat, locale).format(items),\n  ago(moment) {\n    const minutes = Math.round((new Date(moment) - new Date(now)) / 60000);\n    const f = get(Intl.RelativeTimeFormat, locale, { numeric: 'auto' });\n    if (Math.abs(minutes) < 60) return f.format(minutes, 'minute');\n    if (Math.abs(minutes) < 1440) return f.format(Math.round(minutes / 60), 'hour');\n    return f.format(Math.round(minutes / 1440), 'day');\n  },\n});\n\nfor (const locale of ['en-IN', 'de-DE', 'hi-IN']) {\n  const f = createFormat({ locale, now: '2027-03-05T12:00:00Z' });\n  console.log(f.list(['Pen', 'Bag', 'Book']), '|', f.ago('2027-03-05T11:20:00Z'), '|', f.ago('2027-03-04T09:00:00Z'));\n}\nconsole.log('formatters made:', cache.size);", task: 'Add your own language. How many formatters are made now?' } }
    ],
    mistakes: [
      { wrong: '`count === 1 ? "parcel" : "parcels"`', right: '`PluralRules`, and a sentence for each form.' },
      { wrong: 'Deriving the currency from the language.', right: 'It stands beside the price.' },
      { wrong: '`minor / 100` for every currency.', right: 'Ask the formatter for the number of digits.' },
      { wrong: 'Showing a time without `timeZone`.', right: 'Always name it, otherwise the server decides.' },
      { wrong: 'A new formatter in every row of the table.', right: 'Once for each language and set of options.' },
      { wrong: 'Cutting the finished text apart with `split`.', right: '`formatToParts`' },
      { wrong: 'Building "1 h 5 min" by hand from pieces.', right: '`Intl.DurationFormat` knows the words, their plural and the order in each language.' }
    ],
    say: [
      'I keep values raw and format only when showing. All of it goes through one file.',
      'The currency belongs to the price, the time zone to the moment, and the language to the reader.',
      'For plurals I ask PluralRules and take whole sentences, because in Polish 22 has another form than 25.',
      'Formatters are expensive to make and cheap to use. So I keep them.'
    ],
    follow: [
      ['Is all of that in Node as well?', 'Yes, since version 13 with all languages. But the version of the language data may differ from that of the browser. That is one of the reasons for small differences.'],
      ['How do you deal with a hydration mismatch?', 'First remove the causes: language, zone, now. For relative times I let the server write the exact date and turn it into "5 minutes ago" only in the browser.'],
      ['When do you still need a library?', 'For calculating with dates, until Temporal is everywhere, and for whole translated messages. For formatting alone, no longer.'],
      ['How do you test for many languages?', 'Three are enough for most mistakes: one with a comma as the decimal sign, one with more than two plural forms, and one from right to left.'],
      ['How do you show the length of a video in many languages?', 'I divide the seconds into hours, minutes and seconds and give the object to `Intl.DurationFormat`.'],
      ['How does your calendar know on which day the week begins?', 'From `new Intl.Locale(tag).getWeekInfo()`, with a default for browsers that do not know it.']
    ],
    quiz: [
      ['What does the currency depend on?', 'On the price, not on the language.'],
      ['What do you always give with a time?', 'The `timeZone`.'],
      ['How many plural forms does Polish have?', 'Four categories: one, few, many, other.'],
      ['With what do you sort names?', 'With `Intl.Collator`.'],
      ['Why keep formatters?', 'Making them is expensive.'],
      ['Which three things must be the same on server and browser?', 'Language, time zone, now.'],
      ['Does `DurationFormat` turn 90 minutes into 1 hour 30?', 'No. It only writes out what you give it.']
    ],
    takeaways: [
      'Calculate raw, format at the end.',
      'The currency belongs to the price.',
      'Never a time without a zone.',
      'Whole sentences for each plural form.',
      'One file for all of it, with a cache.'
    ],
    figures: [
      {
        id: 'end', viewBox: '0 0 360 200', title: 'Raw until the last moment',
        desc: 'Raw values 12345678 INR go through calculation, then in the last step the formatter makes text for en-IN and de-DE.',
        caption: 'Everything to the left of the formatter is for the program, everything to the right for people.',
        svg: `${B(4, 70, 92, 54, 'f-blue', '1234.50', 'raw value')}${A('M96 97 H112')}${B(116, 70, 92, 54, 'f-yellow', 'formatter', 'at the end')}${[['1,234.50', 'en-IN'], ['1.234,50', 'de-DE'], ['1 234,50', 'fr-FR']].map(([a, b], i) => B(248, 8 + i * 64, 106, 48, 'f-green', a, b) + A(`M208 ${88 + i * 9} L244 ${32 + i * 64}`)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'mismatch', viewBox: '0 0 360 190', title: 'Why React complains',
        desc: 'Server in UTC writes 5 Mar 18:30. Browser in Delhi writes 6 Mar 00:00. With explicit zone both write the same.',
        svg: frames([[1, 'The server has no zone given. It takes its own: UTC.'], [2, 'The browser in Delhi takes its own, too. It writes another day.'], [3, 'React compares, finds two texts, and has to draw again.'], [4, 'If the zone is given explicitly, both write the same.']].map(([n, t]) => [t, `${T(90, 20, 'server', 'd-dim d-small d-mid')}${B(10, 30, 160, 54, n === 4 ? 'f-green' : 'f-blue', n === 4 ? '6 Mar, 00:00' : '5 Mar, 18:30', n === 4 ? 'Asia/Kolkata' : 'its own: UTC')}${n > 1 ? T(270, 20, 'browser', 'd-dim d-small d-mid') + B(190, 30, 160, 54, n === 4 ? 'f-green' : 'f-blue', '6 Mar, 00:00', 'Asia/Kolkata') : ''}${n > 2 ? B(90, 120, 180, 48, n === 4 ? 'f-green' : 'f-red', n === 4 ? 'the same' : 'different') + A('M90 84 L140 116') + A('M270 84 L220 116') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'One value, many languages',
        intro: 'Choose what and for whom.',
        markup: `<div class="demo-controls"><label>What <select class="iv-w"><option value="0">1234567.5 rupees</option><option value="1">a date</option><option value="2">three names</option><option value="3">3 days ago</option></select></label><label>Language <select class="iv-l"><option>en-IN</option><option>en-US</option><option>de-DE</option><option>hi-IN</option><option>ar-EG</option><option>ja-JP</option></select></label></div><div class="demo-stage"><b class="iv-o"></b></div><p class="demo-readout iv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.iv-l').value, w = +$('.iv-w').value; const F = [() => new Intl.NumberFormat(l, { style: 'currency', currency: 'INR' }).format(1234567.5), () => new Intl.DateTimeFormat(l, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date('2027-03-05')), () => new Intl.ListFormat(l).format(['Asha', 'Ravi', 'Meena']), () => new Intl.RelativeTimeFormat(l).format(-3, 'day')]; const N = ['NumberFormat', 'DateTimeFormat', 'ListFormat', 'RelativeTimeFormat']; $('.iv-o').lang = l; G.put($('.iv-o'), F[w]()); G.put($('.iv-r'), 'Intl.' + N[w] + ' with ' + l + '. The value is always the same.'); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Your browser calculates this right now. Nothing is written into the page beforehand.'
      },
      {
        title: 'The pieces of a price',
        intro: 'See what formatToParts gives.',
        markup: `<div class="demo-controls"><label>Language <select class="fp-l"><option>en-IN</option><option>de-DE</option><option>fr-FR</option></select></label></div><div class="demo-stage"><p class="fp-o"></p></div><p class="demo-readout fp-r" aria-live="polite"></p>`,
        css: '.fp-o span { display: inline-block; border: 1px solid var(--line); border-radius: 6px; padding: 4px 8px; margin: 2px; } .fp-o small { display: block; color: var(--muted); }',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.fp-l').value, parts = new Intl.NumberFormat(l, { style: 'currency', currency: 'INR' }).formatToParts(1234.5); $('.fp-o').textContent = ''; for (const p of parts) { const s = document.createElement('span'), m = document.createElement('small'); s.textContent = p.value.trim() || '(space)'; m.textContent = p.type; s.append(m); $('.fp-o').append(s); } G.put($('.fp-r'), parts.length + ' pieces with ' + l + '. The currency stands ' + (parts[0].type === 'currency' ? 'at the front.' : 'at the back.')); }
          $('.fp-l').addEventListener('change', draw); draw();
        },
        read: 'So you can show the currency in small without knowing where it stands.'
      }
    ],
    prereqs: [['i18n-basics', 'language, region, direction'], ['intl', 'first steps with Intl'], ['dates-time-zones', 'moments and days']],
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
      good: ['One pattern: `new Intl.X(locale, options)`, made once per locale and options. NumberFormat (currency from the price, minor units by maximumFractionDigits), DateTimeFormat (always timeZone; days with UTC; formatRange), PluralRules (category, whole sentences, always other).', 'Collator for sort (de: Ä with A, sv: after Z; numeric: true), ListFormat, RelativeTimeFormat (does not calculate), Segmenter for cutting, DisplayNames for countries, formatToParts for styling. Same locale, zone and now on server and client.'],
      code: { lang: 'js', tags: ['i18n', 'browser'], src: "const cache = new Map();\nconst get = (Kind, locale, options = {}) => {                     // make once, use often\n  const key = Kind.name + locale + JSON.stringify(options);\n  if (!cache.has(key)) cache.set(key, new Kind(locale, options));\n  return cache.get(key);\n};\n\nfunction price({ minor, currency }, locale) {                     // the currency comes with the price\n  const f = get(Intl.NumberFormat, locale, { style: 'currency', currency });\n  return f.format(minor / 10 ** f.resolvedOptions().maximumFractionDigits);   // INR 2, JPY 0, KWD 3\n}\nconst day = (iso, locale) =>                                      // a day without a time: UTC\n  get(Intl.DateTimeFormat, locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));\n\nconst texts = { one: '# paczka w drodze', few: '# paczki w drodze', many: '# paczek w drodze', other: '# paczki w drodze' };\nconst parcels = n => texts[get(Intl.PluralRules, 'pl').select(n)].replace('#', n);   // 2 few, 5 many, 22 few\n\nnames.toSorted(get(Intl.Collator, 'de', { numeric: true }).compare);   // Box 9 before Box 10, Ä with A\nget(Intl.ListFormat, 'en-GB').format(['Pen', 'Bag', 'Book']);          // Pen, Bag and Book\nget(Intl.RelativeTimeFormat, 'de', { numeric: 'auto' }).format(-1, 'day');   // gestern" }
    }
  });
})();
