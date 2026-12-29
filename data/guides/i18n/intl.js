(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('intl', {
    schema: 3,
    id: 'intl',
    track: 'i18n',
    order: 2,
    level: 'Easy',
    title: 'How do you format numbers and dates for any language?',
    concepts: ['internationalisation', 'browser APIs'],
    verified: '2026-12-29',
    goal: 'After this guide you can show prices, dates and lists correctly for every language, without a library, with what is built into the browser.',
    ask: ['How do you show a **price** to people in different countries, and who decides the currency?', 'How do you show **one moment** in different time zones, and what about a date **without** a time?', 'How do you write "in 3 days" or a list of names?', 'Why do **tests** of this break, and why can server and browser show **different text**?'],
    plain: 'The same number is written `1,234.5` in one country and `1.234,5` in another. How do you show it correctly to everybody?',
    start: {
      know: 'You know that `en-IN` means "English in India", and you can work with numbers and strings.',
      need: 'One rule goes through the whole guide: **calculate with plain values, and format only at the very end**, when you show it.'
    },
    words: [
      ['Intl', 'The object in the browser with the rules of all languages.'], ['Format', 'To turn a value into text for people.'], ['Formatter', 'An object that you make once and use often.'], ['Currency code', 'Three letters: `INR`, `EUR`, `USD`.'], ['UTC', 'The common world time without summer time.'], ['Time zone', 'The rules for the clock at a place: `Asia/Kolkata`.'], ['Moment', 'One exact point in time, the same for the whole world.']
    ],
    big: [
      { figure: 'end' },
      { lines: { title: 'It is always the same pattern', lang: 'js', rows: [
        ["const f = new Intl.NumberFormat('en-IN', { … })", '1. Make a formatter: language, then settings.'],
        ['f.format(1234567)', '2. Use it: gives `12,34,567`.']
      ] } },
      { table: { title: 'What is there?', head: ['Name', 'For'], rows: [['`NumberFormat`', 'Numbers, money, percent, units'], ['`DateTimeFormat`', 'Date and time'], ['`RelativeTimeFormat`', '"in 3 days"'], ['`ListFormat`', '"Pen, Bag and Book"'], ['`PluralRules`', 'The right plural form'], ['`Collator`', 'Sorting']] } }
    ],
    lesson: [
      {
        title: 'Numbers and money',
        body: [
          { word: ['Intl', 'It is in every browser and in Node.js. You do not install anything.'] },
          { word: ['Format', 'The value itself does not change.'] },
          { word: ['Currency code', 'You must always give it when you format money.'] },
          { play: { id: 'num', title: 'Try it: one number, several countries', wait: 100, js: "const price = 1234567.5;\n\nfor (const locale of ['en-IN', 'en-US', 'de-DE', 'hi-IN']) {\n  const f = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR' });\n  console.log(locale, f.format(price));\n}", task: 'Change the currency to `JPY`. What happens to the places after the decimal point?' } },
          'The most important sentence: **the language does not decide the currency.** A price of 100 rupees stays 100 rupees, also for a visitor from Germany. `Intl` only changes the way of writing and does not convert anything.',
          { think: { q: 'You store prices in paise as whole numbers: 129900. What do you give to `format`?', a: '`129900 / 100`. Format wants rupees. Divide only for showing, and go on calculating with paise.' } }
        ]
      },
      {
        title: 'Percent, units, short numbers',
        body: [
          'Many small things that people like to build by hand are already there:',
          { play: { id: 'more', title: 'Try it: more kinds of numbers', wait: 100, js: "const show = (options, n) => console.log(new Intl.NumberFormat('en-IN', options).format(n));\n\nshow({ style: 'percent' }, 0.18);\nshow({ style: 'unit', unit: 'kilometer' }, 12.5);\nshow({ notation: 'compact' }, 2500000);\nshow({ maximumFractionDigits: 1 }, 3.14159);\nshow({ minimumFractionDigits: 2 }, 5);", task: 'Replace `en-IN` with `en-US`. What becomes of the 25 lakh?' } },
          'With `percent`, 0.18 is 18%. If you give 18, you get 1,800%.',
          { think: { q: 'You use `toFixed(2)` for prices. What is missing?', a: 'The separators for thousands, the currency sign, and the right comma or point for the language. `toFixed` always writes a point.' } }
        ]
      },
      {
        title: 'One moment, many clocks',
        body: [
          { word: ['Moment', 'For example the start of a video call. It is the same for everybody, only the clocks show something different.'] },
          { word: ['UTC', 'Store moments like this: `2027-01-15T09:30:00Z`. The `Z` stands for UTC.'] },
          { word: ['Time zone', 'Write its full name. `IST` alone can mean India, Israel or Ireland.'] },
          { play: { id: 'zone', title: 'Try it: one call, three cities', wait: 100, js: "const start = new Date('2027-01-15T09:30:00Z');\n\nfor (const timeZone of ['Asia/Kolkata', 'Europe/Berlin', 'America/New_York']) {\n  const f = new Intl.DateTimeFormat('en-GB', {\n    dateStyle: 'medium',\n    timeStyle: 'short',\n    timeZone\n  });\n  console.log(timeZone, f.format(start));\n}", task: 'Change the date to July. Which clocks shift, and why does the one in India not?' } },
          'With `dateStyle` and `timeStyle` you say only "short" or "long". The order of day and month follows from the language.',
          { figure: 'zones' },
          { think: { q: 'A concert begins at 7 pm in Pune. A visitor looks at the page from London. What do you show?', a: '7 pm, and "Pune time" beside it. They must be in Pune at 7 pm. For an online call, on the other hand, you show their own time.' } }
        ]
      },
      {
        title: 'From when to when: formatRange',
        body: [
          "A course from 5 to 8 March. Many people write `f.format(a) + ' - ' + f.format(b)`. This gives \"5 Mar 2027 - 8 Mar 2027\". No person writes like this. We leave out what is the same in both.",
          { play: { id: 'range', title: 'Try it: leave out what is the same', task: 'Let the course begin on 28 February. What appears now?', js: "const f = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });\nconst a = new Date('2027-03-05'), b = new Date('2027-03-08'), c = new Date('2028-01-02');\nconsole.log(f.formatRange(a, b));\nconsole.log(f.formatRange(a, c));\nconsole.log(f.formatRange(a, a));\nconst de = new Intl.DateTimeFormat('de', { day: 'numeric', month: 'long', timeZone: 'UTC' });\nconsole.log(de.formatRange(a, b));\nconst time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });\nconsole.log(time.formatRange(new Date('2027-03-05T09:00Z'), new Date('2027-03-05T11:30Z')));\nconst money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });\nconsole.log(money.formatRange(500, 900));" } },
          { word: ['Format', '`formatRange(from, to)` takes two values and gives **one** text. It knows what may be left out, which dash is usual, and in which order the parts stand.'] },
          'Look at the third line: if both are the same day, only one date appears. By hand you would have needed an `if` for it. For prices there is the same function.',
          { think: { q: 'How do you find out which part belongs to the beginning and which to the end, for example to colour them?', a: 'With `formatRangeToParts`. Each piece has a `source`: `startRange`, `endRange` or `shared`.' } }
        ]
      },
      {
        title: 'A date without a time',
        body: [
          'A birthday is **not a moment**. It is the 4th of May everywhere, whatever the clock shows.',
          { play: { id: 'bday', title: 'Try it: the birthday moves', wait: 100, js: "const birthday = new Date('1990-05-04');   // midnight in UTC!\n\nconst show = timeZone => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone }).format(birthday);\n\nconsole.log('in India:   ', show('Asia/Kolkata'));\nconsole.log('in New York:', show('America/New_York'));\nconsole.log('in UTC:     ', show('UTC'));", task: 'Which of the three outputs is wrong, and why?' } },
          '`new Date(\'1990-05-04\')` means midnight in **UTC**. In New York it is still the evening before at that time. So: store it as the text `1990-05-04`, and always format it with `timeZone: \'UTC\'`.',
          { callout: { kind: 'info', title: 'Temporal', paras: ['A new part of JavaScript has a type of its own for this: `Temporal.PlainDate`. Not every browser has it yet, so check before you use it.'] } },
          { think: { q: 'Which of these are moments: a birthday, a sent message, a public holiday, a login?', a: 'The message and the login. Birthday and public holiday are dates without a time.' } }
        ]
      },
      {
        title: '"In 3 days", and lists',
        body: [
          { play: { id: 'rel', title: 'Try it: relative times and lists', wait: 100, js: "const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });\nconsole.log(rtf.format(3, 'day'));\nconsole.log(rtf.format(-1, 'day'));\nconsole.log(rtf.format(-2, 'hour'));\n\nconst list = new Intl.ListFormat('en-GB', { type: 'conjunction' });\nconsole.log(list.format(['Pen']));\nconsole.log(list.format(['Pen', 'Bag']));\nconsole.log(list.format(['Pen', 'Bag', 'Book']));", task: 'Replace both languages with `hi`. You do not have to know any Hindi for that.' } },
          '`RelativeTimeFormat` does **not** calculate. You must decide yourself whether you say "120 minutes" or "2 hours":',
          { demo: 0 },
          { think: { q: 'Why not simply `items.join(\', \')`?', a: 'The "and" before the last one is missing, and it is different in every language. In some languages the commas are different too.' } }
        ]
      },
      {
        title: 'Make once, and test carefully',
        body: [
          { word: ['Formatter', 'Making one is expensive, using it is cheap. So not in every line of a table.'] },
          { lines: { title: 'Good and bad', lang: 'js', rows: [
            ['rows.map(r => new Intl.NumberFormat(…).format(r.price))', '**Bad:** 1,000 formatters for 1,000 rows.'],
            ['const money = new Intl.NumberFormat(…)', '**Good:** one, at the top of the file.'],
            ['rows.map(r => money.format(r.price))', 'And use it often.']
          ] } },
          'Two traps that you should be able to name:',
          { list: ['**Invisible spaces.** In German there is a special space between number and €, on which no line breaks. A test with a normal space fails.', '**Server and browser.** If the server formats in UTC and the browser in India, the two texts differ, and React reports a hydration mismatch. So always give `locale` and `timeZone`.'] },
          { play: { id: 'space', title: 'Try it: why does the test fail?', wait: 100, js: "const text = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(45);\n\nconsole.log(text);\nconsole.log(text === '45,00 €');\nconsole.log(text.replace(/\\s/g, ' ') === '45,00 €');", task: 'Which character is at place 5? Try `text.charCodeAt(5)`.' } },
          { demo: 1 },
          { think: { q: 'A user types "1.234,5" into a field. Does `Intl` read that?', a: 'No, `Intl` only writes. `parseFloat` gives 1.234. Take `<input type="number">`, or say which way of writing you expect and check it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which language is really used?', body: [
        '`f.resolvedOptions().locale` tells you. If the browser does not know a language, it takes a similar one or its default, without an error.'
      ] },
      { title: 'Single parts', body: [
        '`formatToParts` returns the pieces separately: whole number, separator, currency. So you can make the currency sign smaller, without taking the text apart.'
      ] },
      { title: 'Digits', body: [
        'Some locales use digits of their own. If you want to force the usual ones, write `ar-EG-u-nu-latn`.'
      ] },
      { title: 'Do you still need a library?', body: [
        'Not for showing. For **calculating** with dates ("three months later"), date-fns or Temporal help, because `Date` is cumbersome there.'
      ] }
    ],
    walk: [
      'A small file that you can use in any project. Everything in one place, and each formatter made only once:',
      { play: { id: 'file', title: 'format.js', wait: 100, js: "const cache = new Map();\n\nfunction get(Kind, locale, options) {\n  const key = Kind.name + locale + JSON.stringify(options);\n  if (!cache.has(key)) cache.set(key, new Kind(locale, options));\n  return cache.get(key);\n}\n\nconst money = (paise, locale) =>\n  get(Intl.NumberFormat, locale, { style: 'currency', currency: 'INR' }).format(paise / 100);\n\nconst moment = (iso, locale, timeZone) =>\n  get(Intl.DateTimeFormat, locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(new Date(iso));\n\nconst day = (iso, locale) =>\n  get(Intl.DateTimeFormat, locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));\n\nconsole.log(money(129900, 'en-IN'));\nconsole.log(money(50, 'en-IN'));\nconsole.log(moment('2027-01-15T09:30:00Z', 'en-GB', 'Asia/Kolkata'));\nconsole.log(day('1990-05-04', 'en-GB'));\nconsole.log('formatters made:', cache.size);", task: 'Add a function `percent`. How many formatters are made if you call it twice?' } },
      { lines: { title: 'The decisions', lang: 'js', rows: [
        ['paise / 100', 'Calculate with whole numbers, divide only for showing.'],
        ['moment(iso, locale, timeZone)', 'A moment always needs a time zone. So it is a parameter that nobody can forget.'],
        ["day(iso, locale) … timeZone: 'UTC'", 'A date without a time must not move.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Storing "₹1,299.00" in the database.', right: 'Store 129900 and `INR`. Format when showing.' },
      { wrong: 'Visitor from the USA, so dollars.', right: 'The currency belongs to the price. The language only changes the way of writing.' },
      { wrong: 'A birthday as a moment.', right: 'As the text `1990-05-04`, formatted in UTC.' },
      { wrong: 'A new formatter in every row.', right: 'Make it once.' },
      { wrong: 'Leaving out the time zone.', right: 'Then the server and the browser show different things.' }
    ],
    say: [
      'I calculate with plain values and format only at the end with Intl. I always give the language, the currency and the time zone. Intl converts nothing, and the language does not decide the currency.',
      'I store moments in UTC and show them in a named time zone. A date without a time, such as a birthday, I store as text and format in UTC, so that it does not move.',
      'I make each formatter once, because making it is expensive. In tests I pay attention to special spaces, and with server rendering both sides must use the same language and time zone.'
    ],
    follow: [
      ['How do you learn the time zone of the visitor on the server?', 'It is not in the request. The browser knows it through `Intl.DateTimeFormat().resolvedOptions().timeZone` and can put it in a cookie. At the first visit I show the zone in words.'],
      ['How do you keep "3 minutes ago" up to date?', 'With a timer once per minute. The server sends the exact time, because "3 minutes ago" is already wrong when it arrives.'],
      ['How do you sort names correctly?', "With `Intl.Collator`: `names.sort(new Intl.Collator('de').compare)`. The setting `numeric: true` puts \"file 2\" before \"file 10\"."],
      ['Do you format numbers for a CSV export?', 'No. Another program reads it. So plain numbers and dates such as `2027-01-15`.'],
      ['How do you write "5 to 8 March" in every language?', 'With `formatRange` of `Intl.DateTimeFormat`. It leaves out what is the same in both dates and uses the usual dash.']
    ],
    quiz: [
      ['When do you format?', 'At the very end, when showing.'],
      ['Who decides the currency?', 'The price, not the language of the visitor.'],
      ['What does the `Z` in `2027-01-15T09:30:00Z` mean?', 'UTC.'],
      ['With which time zone do you format a birthday?', '`UTC`.'],
      ['What does `percent` make of 0.18?', '18%.'],
      ['Why one formatter for the whole table?', 'Making it is expensive, using it is cheap.'],
      ['What does `formatRange` give if both dates are the same?', 'One single date.']
    ],
    takeaways: [
      'Plain values inside, formatting only at the end.',
      'Always give the language, currency and time zone.',
      'A moment is not a date without a time.',
      'Make a formatter once and use it often.',
      '`Intl` writes, but it neither converts nor reads.'
    ],
    figures: [
      {
        id: 'end', viewBox: '0 0 360 180', title: 'Format only at the end',
        desc: 'The value 129900 paise is stored and calculated. Only at the end does Intl make different texts from it.',
        caption: 'One value, many texts. Never the other way round.',
        svg: `${B(6, 58, 104, 60, 'f-green', '129900', 'paise')}${A('M114 88 H138')}${B(142, 58, 80, 60, 'f-yellow', 'Intl')}${A('M226 74 L252 38')}${A('M226 88 H252')}${A('M226 102 L252 138')}${B(256, 8, 98, 46, 'f-grey', '₹1,299.00', 'en-IN')}${B(256, 64, 98, 46, 'f-grey', '1.299,00 ₹', 'de-DE')}${B(256, 120, 98, 46, 'f-grey', '₹1,299.00', 'hi-IN')}`
      },
      {
        id: 'zones', viewBox: '0 0 360 160', title: 'One moment, three clocks',
        desc: '09:30 UTC is 15:00 in India, 10:30 in Berlin and 04:30 in New York.',
        caption: 'Store the one on the left. Show the right one.',
        svg: `${B(6, 48, 118, 60, 'f-green', '09:30', 'UTC, stored')}${A('M128 66 L204 30')}${A('M128 78 H204')}${A('M128 90 L204 128')}${B(208, 6, 146, 44, 'f-blue', '15:00', 'Kolkata')}${B(208, 56, 146, 44, 'f-blue', '10:30', 'Berlin')}${B(208, 106, 146, 44, 'f-blue', '04:30', 'New York')}`
      }
    ],
    demos: [
      {
        title: 'How long ago?',
        intro: 'Move the time. The code looks for the right unit.',
        markup: `<div class="demo-controls"><label>Minutes ago <input type="range" class="ra-m" min="0" max="100" value="30"> <span class="ra-v"></span></label><label>Language <select class="ra-l"><option value="en">English</option><option value="hi">Hindi</option><option value="de">German</option><option value="ja">Japanese</option></select></label></div><div class="demo-stage"><p><b class="ra-o"></b></p></div><p class="demo-readout ra-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const min = Math.round(1.12 ** +$('.ra-m').value) - 1, U = [[1440 * 30, 'month'], [1440 * 7, 'week'], [1440, 'day'], [60, 'hour'], [1, 'minute']], [size, unit] = U.find(u => min >= u[0]) || U[4], n = Math.floor(min / size); $('.ra-v').textContent = min.toLocaleString('en'); G.put($('.ra-o'), new Intl.RelativeTimeFormat($('.ra-l').value, { numeric: 'auto' }).format(-n, unit)); G.put($('.ra-r'), 'format(' + -n + ", '" + unit + "')"); }
          $('.ra-m').addEventListener('input', draw); $('.ra-l').addEventListener('change', draw); draw();
        },
        read: 'The unit is chosen by our code, the text comes from the browser.'
      },
      {
        title: 'Server and browser do not agree',
        intro: 'The server is in UTC, the user in India. The moment is 15 January, 20:00 UTC.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="hy-z"> give the time zone: Asia/Kolkata</label></div><div class="demo-stage"><p>Server writes: <b class="hy-s"></b></p><p>Browser writes: <b class="hy-b"></b></p></div><p class="demo-readout hy-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), d = new Date('2027-01-15T20:00:00Z'), f = z => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: z }).format(d);
          function draw() { const on = $('.hy-z').checked, a = f(on ? 'Asia/Kolkata' : 'UTC'), b = f('Asia/Kolkata'); $('.hy-s').textContent = a; $('.hy-b').textContent = b; G.put($('.hy-r'), a === b ? 'Both write the same. React is content.' : 'Even the day is different. React reports a hydration mismatch.'); }
          $('.hy-z').addEventListener('change', draw); draw();
        },
        read: 'Without `timeZone`, each computer takes its own.'
      }
    ],
    prereqs: [['i18n-basics', 'languages, regions and tags'], ['js-basics', 'numbers and strings'], ['js-objects-arrays', 'objects with settings']],
    related: ['dates-time-zones', 'intl-apis', 'translating-react-app', 'rtl-layout', 'hydration-mismatch-production'],
    staff: [
      'Keep locale, time zone and currency as separate settings with clear owners.',
      'Let one side format in server rendering.',
      'Run formatting tests in the same engine versions as production.',
      'Export and exchange plain values, never formatted text.'
    ],
    sources: [
      ['MDN: Intl', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl'],
      ['MDN: Intl.NumberFormat() options', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat'],
      ['MDN: Intl.DateTimeFormat() options', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat'],
      ['MDN: Date.parse and date-only strings', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/parse'],
      ['MDN: toLocaleDateString, output varies', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString'],
      ['MDN: Intl.DurationFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat'],
      ['MDN: Temporal', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal'],
      ['webstatus.dev: Temporal', 'https://webstatus.dev/features/temporal'],
      ['webstatus.dev: Intl.DurationFormat', 'https://webstatus.dev/features/intl-duration-format'],
      ['CLDR 42 release notes (space changes)', 'https://cldr.unicode.org/downloads/cldr-42'],
      ['Node.js issue 45171: narrow no-break space', 'https://github.com/nodejs/node/issues/45171'],
      ['React: hydrateRoot and hydration errors', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['ECMA-402: the Intl specification', 'https://tc39.es/ecma402/']
    ],
    portal: {
      good: ['Keep plain values and format at display with `Intl`, passing locale, currency and time zone explicitly.', 'Reuse formatters, expect output to vary between engines, and remember that `Intl` neither converts money nor parses input.'],
      code: { lang: 'js', tags: ['internationalisation', 'browser APIs'], src: "const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR' });\nconst start = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kolkata' });\nreturn [money.format(1299), start.format(new Date('2027-01-15T09:30:00Z'))];" }
    }
  });
})();
