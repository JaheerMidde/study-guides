(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the server on the left, the browser on the right, a note below.
  const fr = (server, browser, note, k = 'd-dim', arrow = '') => `${T(170, 24, 'server: Node 26', 'd-title d-mid')}${T(550, 24, 'browser: Chrome 159', 'd-title d-mid')}${B(20, 40, 300, 100, server[0], ...server[1])}${B(400, 40, 300, 100, browser[0], ...browser[1])}${arrow}${T(360, 174, note, k + ' d-mid')}`;

  registerGuide('intl', {
    schema: 2,
    id: 'intl', track: 'i18n', order: 2, level: 'Easy',
    title: 'How do you format numbers and dates for any language?',
    concepts: ['internationalisation', 'browser APIs'],
    verified: '2026-12-24',
    goal: 'A city marathon has runners from all over the world. Its website shows the entry fee, the start time, finishing times, the ranking and the distance. Kenji\'s family in Tokyo tuned in at the wrong hour, and the entry form showed Sam\'s birthday one day early. By the end of this guide you will be able to show every one of these values correctly with the `Intl` tools built into JavaScript, and you will know where they stop.',
    question: ['How do you format numbers and dates for any language?'],
    ask: [
      'How do you show a **price** to readers in different countries, and who decides the currency?',
      'How do you show **one moment** to people in different time zones, and what about a date **without** a time?',
      'How do you write "3rd", "in 3 days", "2:58:07" or a list of names?',
      'Why do formatting **tests break**, and why can the server and the browser show **different text**?'
    ],
    plain: 'The same number or moment is written in many ways around the world. How does a program keep one true value and still show each reader the form they expect?',
    expects: [
      'That you store **plain values** and format only when you show them.',
      'That you use `Intl`, pass the **currency** and the **time zone** yourself, and do not build text by hand.',
      'That you know a date without a time is **not** a moment.',
      'That you know the output can differ between engines, so tests and **hydration** need care.',
      'That you can say what `Intl` does **not** do: converting money and reading typed numbers.'
    ],
    words: [
      ['Plain value', 'The number, date or code before it is written for a person, such as `45` or `\'EUR\'`.'],
      ['Intl', 'The part of JavaScript that writes numbers, dates, lists and more for a language.'],
      ['Formatter', 'An object such as `Intl.NumberFormat`, made for one locale and some options.'],
      ['Locale', 'A language with regional habits, written as a tag such as `en-IN`.'],
      ['Currency code', 'Three letters that name a currency, such as `EUR` or `JPY`.'],
      ['Instant', 'One moment in time, the same everywhere, such as the start of the race.'],
      ['UTC', 'The reference clock of the world. A `Z` after a time means UTC.'],
      ['Time zone', 'The rules for local time in a region, named like `Europe/Berlin`.'],
      ['Plain date', 'A day on the calendar with no time and no zone, such as a birthday.'],
      ['ICU and CLDR', 'The library and the language data that engines use to implement `Intl`.'],
      ['No-break space', 'A space that does not allow a line break, U+00A0. It looks like any space.'],
      ['Hydration', 'React in the browser taking over the HTML that the server rendered.'],
      ['Compact notation', 'A short form of a large number, such as `12K`.'],
      ['Numbering system', 'The set of digits used, such as `0-9` or the Arabic-Indic `٠-٩`.']
    ],
    prereqs: [['i18n-basics', 'locales, language tags and plural categories'], ['js-basics', 'numbers, strings and functions']],
    analogy: {
      title: 'the race announcer',
      paras: [
        'At the finish line the timing machine records one thing for each runner: the number of seconds. It does not record a sentence. The announcer then reads it out: in German to the German crowd, in Japanese to the Japanese crowd. Each announcer says it in the way that their listeners are used to, but all read from the **same number**.',
        'If the timing machine stored the announcer\'s words, "two hours fifty-eight", nobody could sort the results, add them up or say them in another language. So keep the number, and let the announcer do the speaking at the last moment. In a program the announcer is a **formatter**.'
      ]
    },
    figures: [
      {
        id: 'pipeline', viewBox: '0 0 720 230', title: 'One plain value, many texts',
        desc: 'The stored value, fee 45 with currency EUR, goes into an Intl formatter that also gets a locale. For de-DE it writes 45,00 € and for en-GB it writes €45.00.',
        caption: 'The value and its **currency** are stored together. The **locale** only decides how they are written.',
        svg: `${B(16, 80, 190, 70, 'f-blue', ['45, \'EUR\'', M], ['stored value', S])}${A('M210 115 H262')}${B(266, 80, 190, 70, 'f-purple', ['NumberFormat', M], ['locale + options', S])}${[['de-DE', '45,00 €', 30], ['en-GB', '€45.00', 160]].map(([l, v, y]) => B(550, y, 154, 46, 'f-green', [v, 'd-mono d-bold']) + T(627, y + 62, l, 'd-dim d-mid') + A(`M456 115 C500 115 500 ${y + 23} 546 ${y + 23}`)).join('')}`
      },
      {
        id: 'zones', viewBox: '0 0 720 260', title: 'One start, five clock times',
        desc: 'A line of one day from 00:00 to 24:00 local time, to scale. The race starts at one instant, 07:00 UTC. On that instant the clock shows 03:00 in New York, 08:00 in London, 09:00 in Berlin, 12:30 in Kolkata and 16:00 in Tokyo.',
        caption: 'The instant is **one**. Only the clocks differ. Positions on the line are to scale.',
        svg: `${L('M40 150 H680')}${[0, 6, 12, 18, 24].map(h => L(`M${40 + h * 640 / 24} 144 V156`) + T(40 + h * 640 / 24, 176, String(h).padStart(2, '0') + ':00', 'd-dim d-small d-mid')).join('')}${[['New York', '03:00', 3, 40], ['London', '08:00', 8, 40], ['Berlin', '09:00', 9, 90], ['Kolkata', '12:30', 12.5, 40], ['Tokyo', '16:00', 16, 90]].map(([c, t, h, y]) => { const x = 40 + h * 640 / 24; return L(`M${x} ${y + 34} V150`, ' d-dash') + T(x, y, c, 'd-bold d-mid') + T(x, y + 22, t, 'd-mono d-mid'); }).join('')}${B(210, 196, 300, 46, 'f-yellow', ['2027-04-11T07:00:00Z', M])}${T(360, 254, 'the one stored instant', 'd-dim d-small d-mid')}`
      },
      {
        id: 'birthday', viewBox: '0 0 720 230', title: 'How a birthday moves by a day',
        desc: 'new Date of 1990-05-04 means midnight UTC on 4 May. In New York, four hours behind UTC, that moment is still 3 May at 20:00. A formatter with time zone New York therefore writes 3 May. A formatter with time zone UTC writes 4 May.',
        caption: 'A date without a time is read as **midnight UTC**. Format it with `timeZone: \'UTC\'`, or use a plain date type.',
        svg: `${B(16, 20, 320, 60, 'f-grey', ["new Date('1990-05-04')", M], ['means 4 May, 00:00 UTC', S])}${A('M176 84 V112')}${A('M340 50 H400')}${B(404, 20, 300, 60, 'f-green', ['timeZone: \'UTC\'', M], ['4 May 1990', 'd-bold'])}${B(16, 116, 320, 60, 'f-red', ['timeZone: \'America/New_York\'', M], ['3 May, 20:00 on the clock', S])}${A('M340 146 H400', '-bad')}${B(404, 116, 300, 60, 'f-red', ['3 May 1990', 'd-bold'])}${T(360, 214, 'the stored day was 4 May', 'd-warn d-mid')}`
      },
      {
        id: 'parts', viewBox: '0 0 720 190', title: 'The pieces of a formatted price',
        desc: 'formatToParts for 1234.5 euros in de-DE returns seven pieces: integer 1, group dot, integer 234, decimal comma, fraction 50, a literal no-break space and the currency sign.',
        caption: '`formatToParts` gives you **named pieces**, so you can style or test one without cutting strings.',
        svg: `${[['integer', '1'], ['group', '.'], ['integer', '234'], ['decimal', ','], ['fraction', '50'], ['literal', 'U+00A0'], ['currency', '€']].map(([t, v], i) => B(10 + i * 101, 50, 94, 62, t === 'literal' ? 'f-yellow' : 'f-blue', [v, M]) + T(57 + i * 101, 134, t, 'd-dim d-small d-mid')).join('')}${T(360, 28, '1234.5 in de-DE: 1.234,50 €', 'd-title d-mid')}${T(360, 172, 'the yellow piece is a no-break space', 'd-warn d-mid')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 210', title: 'Making a formatter costs more than using it',
        desc: 'Bars to scale for 10,000 prices in Node 26. A new formatter for each price took 135 milliseconds, toLocaleString with options also 135 milliseconds, and one reused formatter 2.3 milliseconds.',
        caption: 'Build the formatter **once**, then call `format` many times. Bars are to scale.',
        svg: `${[['new formatter each time', 135, 'f-red', '135 ms'], ['toLocaleString(…, options)', 135, 'f-red', '135 ms'], ['one formatter, reused', 2.3, 'f-green', '2.3 ms']].map(([n, v, k, t], i) => T(12, 52 + i * 52, n, 'd-text') + `<rect class="${k}" x="260" y="${32 + i * 52}" width="${v * 2.8}" height="30" rx="2"/>` + T(268 + v * 2.8, 52 + i * 52, t, 'd-mono')).join('')}${T(360, 194, '10,000 prices, middle value of seven runs', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'hydration', viewBox: '0 0 720 192', title: 'Same code, same value, different text',
      desc: 'Seven frames. The server in Node 26 formats the start time for en-IN as 9:00 AM. Chrome 159 formats the same value as 9:00 am. React compares the two texts during hydration and reports a mismatch. Two repairs: format once on the server and send the text, or show the time only after the page is in the browser.',
      svg: `<g class="step-frame" data-caption="Step 1: the server and the browser get the same three things: the instant, the locale en-IN and the zone Europe/Berlin. The code is also the same on both sides.">${fr(['f-blue', [['07:00Z, en-IN', M], ['Europe/Berlin', M]]], ['f-blue', [['07:00Z, en-IN', M], ['Europe/Berlin', M]]], 'everything looks identical')}</g>
        <g class="step-frame" data-caption="Step 2: the server renders the page to HTML. Its copy of the language data writes the time as 9:00 AM, with capital letters.">${fr(['f-green', [['"9:00 AM"', 'd-mono d-bold'], ['in the HTML', S]]], ['f-grey', [['waiting', 'd-dim']]], 'the text is now part of the page')}</g>
        <g class="step-frame" data-caption="Step 3: the HTML reaches the browser, and the reader already sees 9:00 AM.">${fr(['f-grey', [['done', 'd-dim']]], ['f-green', [['shows "9:00 AM"', M], ['from the HTML', S]]], 'nothing has gone wrong yet', 'd-dim', A('M324 90 H394'))}</g>
        <g class="step-frame" data-caption="Step 4: React in the browser runs the same component again. This browser has its own language data, and it writes 9:00 am, with small letters.">${fr(['f-green', [['"9:00 AM"', 'd-mono d-bold']]], ['f-yellow', [['"9:00 am"', 'd-mono d-bold'], ['formatted again', S]]], 'two engines, two answers', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: React compares its text with the text in the HTML. They differ, so it reports a hydration error and renders that part again in the browser.">${fr(['f-red', [['"9:00 AM"', 'd-mono d-bold']]], ['f-red', [['"9:00 am"', 'd-mono d-bold']]], 'hydration mismatch', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: first repair. Format once, on the server, and send the finished text to the component. The browser does not format it again, so there is nothing to disagree about.">${fr(['f-green', [['format once', 'd-bold'], ['"9:00 AM"', M]]], ['f-green', [['receives the text', 'd-text'], ['"9:00 AM"', M]]], 'one side decides', 'd-good', A('M324 90 H394', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: second repair, when only the browser knows the answer, such as the reader's own zone. The server sends a neutral text, and the browser fills in the local time after hydration.">${fr(['f-green', [['"09:00 Berlin time"', M], ['safe for all', S]]], ['f-green', [['after mount:', 'd-text'], ['adds local time', S]]], 'the first render matches on both sides', 'd-good', A('M324 90 H394', '-good'))}</g>`
    }],
    bigPicture: [
      'A number or a date in your program has no language. It gets one only when you write it for a person. So a program keeps the **plain value** as long as possible, and turns it into text at the very end.',
      { figure: 'pipeline' },
      'Our marathon takes place in Berlin on Sunday 11 April 2027 and starts at 09:00 Berlin time. The entry fee is 45 euros, the distance 42.195 km, about 12,450 people run, and Lena finishes in 2 hours 58 minutes 7 seconds. We show these to readers with six locales: `de-DE`, `en-GB`, `en-US`, `en-IN`, `ar-EG` and `ja-JP`.'
    ],
    stepsIntro: ['All `Intl` formatters work the same way: you create one with a locale and options, then call `format` with a plain value. Every output in this guide was produced in Node 26.15.1, with some compared in Node 24.22.0 and Chrome 159.'],
    steps: [
      {
        title: 'keep plain values, format at the end',
        body: [
          'Store the fee as `45` with the code `\'EUR\'`, the start as an instant such as `2027-04-11T07:00:00Z`, the finishing time as `10687` seconds and the distance as `42.195`. Send these through your API. A text such as `"45,00 €"` cannot be added, sorted or shown to another reader.',
          'Store money in the smallest unit or as a decimal type on the server, because binary numbers are not exact for money. The currency belongs to the price. It is **not** derived from the locale: a German reader can pay a fee in Swiss francs. And `Intl` never **converts** money. `45` with `currency: \'USD\'` is written as 45 dollars, not as the dollar value of 45 euros. Conversion needs an exchange rate from your own system, and you must say which amount the runner is charged.',
          { table: { title: 'The same values in six locales (Node 26)', head: ['Locale', '1234567.5', '45 EUR', 'Date', 'Time', '12450 compact'], rows: [['`de-DE`', '1.234.567,5', '45,00 €', '11. April 2027', '09:00', '12.450'], ['`en-GB`', '1,234,567.5', '€45.00', '11 April 2027', '09:00', '12k'], ['`en-US`', '1,234,567.5', '€45.00', 'April 11, 2027', '9:00 AM', '12K'], ['`en-IN`', '12,34,567.5', '€45.00', '11 April 2027', '9:00 AM', '12K'], ['`ar-EG`', '١٬٢٣٤٬٥٦٧٫٥', '٤٥٫٠٠ €', '١١ أبريل ٢٠٢٧', '٩:٠٠ ص', '١٢ ألف'], ['`ja-JP`', '1,234,567.5', '€45.00', '2027年4月11日', '9:00', '1.2万']], note: 'Invisible characters: the de-DE price has a no-break space U+00A0 before €. The ar-EG price starts with the right-to-left mark U+200F and also has U+00A0. In Node 24 and Chrome 159 the en-IN time was written with am instead of AM.' } }
        ]
      },
      {
        title: 'write numbers, money and units with NumberFormat',
        body: [
          '`Intl.NumberFormat` does far more than separators. Choose a `style`: `decimal` (the default), `currency`, `percent` or `unit`. With `currency` you must give the code, or you get a `TypeError`.',
          'The number of decimals follows the currency, so do not fix it to two. In Node 26, `45` in `en-GB` is written as `€45.00`, `JP¥45` and `KWD 45.000`. `percent` multiplies by 100, so `0.025` becomes `2.5%`. With `signDisplay: \'exceptZero\'` a positive change gets a `+`, which suits "2.5% faster than last year". `notation: \'compact\'` gives `12K` for the runner count, or `1.2万` in Japanese. `style: \'unit\'` with `unit: \'kilometer\'` gives `42,195 km` in German. Up to three decimals are kept by default, so set `maximumFractionDigits` when you want fewer.',
          '**Rounding** happens in the formatter. By default halves go away from zero: `2.5` with no decimals becomes `3`. You can choose `roundingMode: \'halfEven\'`, which gives `2`, or round to steps with `roundingIncrement`. The formatter rounds the number as it prints: `1.005` with two decimals gives `1.01`, while `(1.005).toFixed(2)` gives `1.00`.',
          '**Digits and calendars** can be chosen inside the tag with a `-u-` extension. `ar-EG-u-nu-latn` writes `42.195` in ordinary digits, and `en-US-u-nu-arab` writes Arabic-Indic ones. For dates, `ja-JP-u-ca-japanese` gives `令和9年4月11日`, and `en-GB-u-ca-buddhist` gives `11 April 2570 BE`. A plain `fa-IR` already uses the Persian calendar.',
          '`formatToParts` returns the same text cut into named pieces. It lets you make the cents smaller, or test one piece.',
          { figure: 'parts' }
        ]
      },
      {
        title: 'show moments in a named time zone',
        body: [
          'For dates and times use `Intl.DateTimeFormat`. The options `dateStyle` and `timeStyle` take `full`, `long`, `medium` or `short` and let each locale choose a suitable layout. That is better than listing day, month and year yourself.',
          'Always say which **time zone** you mean, by its name, such as `Europe/Berlin`. A fixed offset like `+02:00` is wrong for half the year, because summer time comes and goes. Without the `timeZone` option the formatter uses the zone of the machine, which on a server is often UTC.',
          { figure: 'zones' },
          'Kenji\'s family saw "09:00" and tuned in at 09:00 Tokyo time, seven hours before the start. For an event in a place, show the **event\'s** time and name the zone: "09:00 Berlin time". You may add the reader\'s own time beside it, computed from the same instant.',
          'A **range** is one call, `formatRange(start, end)`, which gives `11 April, 09:00–15:30` without repeating the date. The spaces around the dash vary by engine, as you will see in the tests.'
        ]
      },
      {
        title: 'treat a date without a time as its own thing',
        body: [
          'A birthday is not a moment. It is a day on a calendar, the same day wherever you are. JavaScript `Date` is always a moment, and it reads the text `\'1990-05-04\'` as **midnight UTC**.',
          { figure: 'birthday' },
          'West of Greenwich that moment is still the evening before, so Sam in New York saw 3 May. The cure is to format such a value with `timeZone: \'UTC\'`, the same zone in which it was read, or not to turn it into a `Date` until then.',
          '**`Temporal`** is the newer date API and has a proper type, `Temporal.PlainDate`, as well as `ZonedDateTime` for a moment in a zone.',
          { callout: { kind: 'version', paras: ['In December 2026 Temporal is in Chrome and Edge 144, Firefox 139 and Safari 27.3, and webstatus.dev lists it as newly available since 14 December 2026. Many readers still have older browsers. In the lab, Node 26 had it and Node 24 did not. Check what you must support, or use a polyfill.'] } },
          'For "in 3 days", `Intl.RelativeTimeFormat` writes the words, but **you** compute the number. Count calendar days, not spans of 24 hours, or a race tomorrow morning can be called "today". With `numeric: \'auto\'` it says `tomorrow` instead of `in 1 day`, and German even has `übermorgen` for two days.'
        ]
      },
      {
        title: 'write durations, lists, ranks and names',
        body: [
          'A finishing time is a **length** of time, not a time of day. `Intl.DurationFormat` writes it: `2:58:07` with `style: \'digital\'`, or `2 Stunden, 58 Minuten und 7 Sekunden` with `long` in German. You must split the seconds into hours, minutes and seconds yourself: given `{ seconds: 10687 }` with `digital`, it printed `0:00:10687`.',
          { callout: { kind: 'version', paras: ['`Intl.DurationFormat` has worked in the main browsers since March 2025 (Chrome 129, Firefox 136, Safari 16.4). Older browsers do not have it, so test for it and keep a simple fallback, as the first walk does.'] } },
          '`Intl.ListFormat` joins names with the right word: `Priya, Kenji, and Lena` in US English, `Priya, Kenji und Lena` in German, `Priya、Kenji、Lena` in Japanese.',
          'For ranks, `new Intl.PluralRules(\'en\', { type: \'ordinal\' })` answers `one`, `two`, `few` or `other`, and you map these to `st`, `nd`, `rd`, `th`. It gets the traps right: `11th`, `12th`, `13th`, but `21st`, `22nd`. Each language needs its own words, so keep them in the messages.',
          'To sort runners use `Intl.Collator`. Swedish puts `Östberg` after `Zimmer`, German puts it near O. With `numeric: true`, bib numbers sort as `3, 21, 100` instead of `100, 21, 3`. `Intl.DisplayNames` turns codes into names: the region `KE` is `Kenia` in German. `Intl.Segmenter`, which splits text into words or characters, is a relative of these.'
        ]
      },
      {
        title: 'make each formatter once',
        body: [
          'Creating a formatter means loading the rules of a locale, and that costs far more than using it. A ranking table with thousands of rows that creates one per cell does the same work again and again.',
          { figure: 'cost' },
          'In Chrome 159 the same test gave about 93 ms against 1.3 ms. Note that `toLocaleString` with options was as slow as creating a new formatter each time. So keep formatters in a small cache with the locale and options as the key. Ten prices do not matter; ten thousand rows do.'
        ]
      },
      {
        title: 'test with care, and read typed numbers yourself',
        body: [
          'The text that `Intl` produces comes from data that changes. MDN says the output may vary between implementations, and that you should not compare it with hard-coded constants. Unicode\'s CLDR 42 changed many space characters and warned that tests with stored output may break.',
          'It happened in this lab too. The **same** call gave `10 – 11 Apr 2027` with a different space around the dash in Node 26 (U+2009) than in Chrome 159 (an ordinary space). In Node 24, for `en-US`, `formatRange` put a narrow no-break space, U+202F, before AM, although `format` did not.',
          'So test what your code decides: the right locale, currency and zone. Compare parts, or replace every kind of space before comparing, and keep one or two exact checks that show invisible characters as `<U+00A0>`.',
          'A server and a browser are two engines. The stepper shows the result when both format the same value.',
          { stepper: 'hydration' },
          'The last limit: `Intl` **writes** numbers but does not **read** them. `Number(\'1.234,5\')` is `NaN`, and `parseFloat` returns `1.234`, a thousand times too small. To read what a runner types, learn the separators and digits of the locale, check the text strictly, and show the value back before you charge it. Where you can, use a number input or separate fields instead.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which tool for which value' },
      { table: { title: 'Look here first', head: ['You have', 'Use'], rows: [['A number, price, percentage or unit', '`Intl.NumberFormat`'], ['An instant or a date', '`Intl.DateTimeFormat`'], ['"in 3 days"', '`Intl.RelativeTimeFormat`'], ['A finishing time', '`Intl.DurationFormat`'], ['A list of names', '`Intl.ListFormat`'], ['1st, 2nd, or "1 runner"', '`Intl.PluralRules`'], ['Names to sort', '`Intl.Collator`'], ['A code such as `KE`', '`Intl.DisplayNames`']], note: 'None of these translate your sentences.' } }
    ],
    staffIntro: 'A staff-level answer adds where the settings come from, how to keep server and browser in step, how to handle money, and how to test without being at the mercy of data updates.',
    staffPoints: [
      { title: 'Locale, zone and currency are three settings', body: [
        'Do not derive one from another. The locale can come from the address or a profile. The reader\'s zone comes from the browser, `Intl.DateTimeFormat().resolvedOptions().timeZone`, and is only a guess about where they are. The currency belongs to each price. For an event, the zone belongs to the **event**.',
        'Let people change the first two, and store the choice.'
      ] },
      { title: 'Send values, decide where to format', body: [
        'Server rendering is safest when one side formats. Either the server formats and sends text, or the browser formats and the server sends a neutral placeholder.',
        { callout: { kind: 'warn', paras: ['`suppressHydrationWarning` hides the warning for one element, and React will not try to patch the text. It suits a clock. It is not a repair for a price or a start time.'] } }
      ] },
      { title: 'Money needs more than formatting', body: [
        'Decide on the server which currency and amount will be charged, and show exactly that. If you show a converted amount as help, label it "about" and give the rate\'s date.',
        'Keep amounts as whole minor units or decimals, and remember that currencies differ: yen have no decimals, the Kuwaiti dinar has three.'
      ] },
      { title: 'Treat data updates as dependency updates', body: [
        'A new Node or browser brings new language data. So run the formatting tests in the same versions as production, and read a failing test before you accept it: it may be a real change that your readers will see.',
        'If two systems must agree on a text exactly, do not let both format it. Generate it once and pass it on.'
      ] }
    ],
    walks: [
      { label: 'format.js: one cache of formatters', lang: 'js', code: `// format.js: one place that turns plain values into text
const race = {
  fee: { amount: 45, currency: 'EUR' },
  start: new Date('2027-04-11T09:00:00+02:00'),
  timeZone: 'Europe/Berlin',
  km: 42.195
};

const cache = new Map();                     // formatters are built once per locale
function formatsFor(locale) {
  if (!cache.has(locale)) {
    const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
    const ordinal = new Intl.PluralRules('en', { type: 'ordinal' });
    cache.set(locale, {
      fee: new Intl.NumberFormat(locale, { style: 'currency', currency: race.fee.currency }),
      km: new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilometer', maximumFractionDigits: 3 }),
      start: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short', timeZone: race.timeZone }),
      time: typeof Intl.DurationFormat === 'function' ? new Intl.DurationFormat(locale, { style: 'digital' }) : null,
      place: n => n + suffix[ordinal.select(n)]         // English words only
    });
  }
  return cache.get(locale);
}

// Finishing time: seconds are stored; hours, minutes and seconds are shown
function finish(locale, total) {
  const parts = { hours: Math.floor(total / 3600), minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
  const f = formatsFor(locale).time;
  if (f) return f.format(parts);
  const two = n => String(n).padStart(2, '0');
  return \`\${parts.hours}:\${two(parts.minutes)}:\${two(parts.seconds)}\`;   // plain fallback
}

for (const locale of ['de-DE', 'en-GB', 'ja-JP']) {
  const f = formatsFor(locale);
  console.log(locale, '|', f.fee.format(race.fee.amount), '|', f.km.format(race.km), '|',
    f.start.format(race.start), '|', finish(locale, 10687));
}
console.log([1, 2, 3, 11, 21, 22].map(formatsFor('en-GB').place).join(' '));`,
        notes: [
          'It prints a line for `de-DE`, `en-GB` and `ja-JP`, each with fee, distance, start and `2:58:07`, then `1st 2nd 3rd 11th 21st 22nd`.',
          'The fee carries its own currency. The start is always shown in the zone of the race.',
          'The ordinal words are English, so this `place` function is for English text only.',
          'The fallback for duration is plain digits, which most readers understand.'
        ] },
      { label: 'times.js: zones, a birthday and "in 3 days"', lang: 'js', code: `// times.js: time zones, a date without a time, and "in 3 days"
const start = new Date('2027-04-11T09:00:00+02:00');          // one instant
console.log(start.toISOString());

const show = zone => new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone, timeZoneName: 'short'
}).format(start);
for (const zone of ['Europe/Berlin', 'Europe/London', 'America/New_York', 'Asia/Kolkata', 'Asia/Tokyo']) {
  console.log(zone.padEnd(17), show(zone));
}

// A birthday is a day, not an instant. new Date('1990-05-04') means midnight UTC.
const born = new Date('1990-05-04');
const day = zone => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: zone }).format(born);
console.log('New York:', day('America/New_York'), '| with UTC:', day('UTC'));

// Days until the race: count calendar days, not hours
const dayNumber = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;
const away = dayNumber('2027-04-11') - dayNumber('2027-04-08');
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
console.log(relative.format(away, 'day'), '|', relative.format(1, 'day'), '|', relative.format(0, 'day'));`,
        notes: [
          'It shows 09:00 in Berlin as 08:00 in London, 03:00 in New York, 12:30 in Kolkata and 16:00 in Tokyo.',
          'The birthday line prints `New York: 3 May 1990 | with UTC: 4 May 1990`.',
          'The last line is `in 3 days | tomorrow | today`.',
          'The day count uses UTC midnights, so summer time cannot make a day 23 hours long.'
        ] },
      { label: 'parse.js: reading what a person typed', lang: 'js', code: `// parse.js: read a number that a person typed. Intl cannot do this for you.
function parserFor(locale) {
  const format = new Intl.NumberFormat(locale);
  const parts = format.formatToParts(1234567.8);
  const find = type => parts.find(p => p.type === type).value;
  const digits = [...Array(10).keys()].map(d => new Intl.NumberFormat(locale, { useGrouping: false }).format(d));
  const group = find('group'), decimal = find('decimal');

  const toLatin = s => digits.reduce((t, d, i) => t.split(d).join(String(i)), s);   // ١٢ -> 12

  return typed => {
    let s = typed.trim();
    if (/\\s/.test(group)) s = s.replace(/\\s/g, group);      // accept an ordinary space
    const [whole, ...rest] = toLatin(s).split(decimal);
    if (rest.length > 1) return NaN;
    // group separators are allowed only where this locale puts them
    const plain = whole.split(group).join('');
    if (whole !== plain && whole !== toLatin(format.format(Number(plain)))) return NaN;
    const text = plain + (rest.length ? '.' + toLatin(rest[0]) : '');
    return /^\\d+(\\.\\d+)?$/.test(text) ? Number(text) : NaN;
  };
}

console.log('Number():', Number('1.234,5'), '| parseFloat():', parseFloat('1.234,5'), parseFloat('42,195'));
const tries = [['de-DE', '1.234,5'], ['de-DE', '42,195'], ['de-DE', '42.195'], ['de-DE', '4.5'],
  ['en-GB', '1,234.5'], ['en-IN', '1,23,456'], ['ar-EG', '١٢٫٥'], ['ar-EG', '12'], ['pl-PL', '12 450']];
for (const [locale, typed] of tries) console.log(locale, JSON.stringify(typed), '->', parserFor(locale)(typed));`,
        notes: [
          'In `de-DE`, `42,195` is read as 42.195 and `42.195` as 42195, so show the result back to the person.',
          '`4.5` in `de-DE` gives `NaN`, because the dot is not where a group separator can stand.',
          'It accepts Indian grouping and Arabic-Indic digits.',
          'It handles only plain positive numbers, with no minus sign or currency sign.'
        ] },
      { label: 'format.test.js: tests that survive data updates', lang: 'js', code: `// format.test.js: run with  node --test format.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');

// Make invisible characters visible in a failing test
const visible = s => s.replace(/[\\u00a0\\u061c\\u200e\\u200f\\u2009\\u202f]/g,
  c => '<U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0') + '>');
// Ignore the kind of space, which changes between ICU versions
const spaces = s => s.replace(/\\s/g, ' ');

const fee = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

test('the German fee has a no-break space before the euro sign', () => {
  assert.equal(visible(fee.format(45)), '45,00<U+00A0>€');
});

test('the same fee, without caring which space it is', () => {
  assert.equal(spaces(fee.format(45)), '45,00 €');
});

test('the parts that our code is responsible for', () => {
  const parts = Object.fromEntries(fee.formatToParts(45).map(p => [p.type, p.value]));
  assert.equal(parts.currency, '€');
  assert.equal(parts.integer + '.' + parts.fraction, '45.00');
});

test('the start is shown in the race time zone, on any machine', () => {
  const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
  assert.equal(f.format(new Date('2027-04-11T07:00:00Z')), '09:00');
});`,
        notes: [
          'All four tests pass in Node 26, also with the machine set to New York time.',
          'The first test is strict on purpose: it documents the invisible character.',
          'The second and third would still pass if only the kind of space changed.',
          'The last one sets the zone, so it does not depend on the machine.'
        ] }
    ],
    demos: [
      {
        title: 'The runner\'s page in six locales',
        intro: 'Pick a locale and where the reader is. Your own browser does the formatting, so small details may differ from the tables above.',
        markup: `<div class="demo-controls"><label>Locale <select class="nf-loc"><option>de-DE</option><option>en-GB</option><option>en-US</option><option>en-IN</option><option>ar-EG</option><option>ja-JP</option></select></label><label>Reader is in <select class="nf-zone"><option value="Europe/Berlin">Berlin</option><option value="Asia/Tokyo">Tokyo</option><option value="America/New_York">New York</option><option value="Asia/Kolkata">Kolkata</option></select></label><label><input type="checkbox" class="nf-show"> show invisible characters</label></div>
          <div class="demo-stage"><table><tbody class="nf-rows"></tbody></table></div><p class="demo-readout nf-read" aria-live="polite"></p>`,
        css: '.nf-rows th{text-align:start;padding-right:1em;white-space:nowrap}.nf-rows td{font-size:1.05em}',
        js(root, G) {
          const $ = s => root.querySelector(s), start = new Date('2027-04-11T07:00:00Z');
          const vis = s => $('.nf-show').checked ? s.replace(/[\u00a0\u061c\u200e\u200f\u2009\u202f]/g, c => '⟨U+' + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0') + '⟩') : s;
          function run() {
            const loc = $('.nf-loc').value, zone = $('.nf-zone').value;
            const when = z => new Intl.DateTimeFormat(loc, { dateStyle: 'medium', timeStyle: 'short', timeZone: z }).format(start);
            const rows = [
              ['Entry fee', new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR' }).format(45)],
              ['Distance', new Intl.NumberFormat(loc, { style: 'unit', unit: 'kilometer', maximumFractionDigits: 3 }).format(42.195)],
              ['Runners', new Intl.NumberFormat(loc).format(12450)],
              ['Start, Berlin time', when('Europe/Berlin')],
              ['Start, reader time', when(zone)],
              ['Lena', typeof Intl.DurationFormat === 'function' ? new Intl.DurationFormat(loc, { style: 'digital' }).format({ hours: 2, minutes: 58, seconds: 7 }) : '2:58:07']
            ];
            G.put($('.nf-rows'), rows.map(([k, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, k), G.el('td', { dir: 'auto' }, vis(v)))));
            G.put($('.nf-read'), zone === 'Europe/Berlin' ? 'The reader is in the race zone, so both start lines agree.' : 'One start, two clock times: the second line is in the reader\'s zone.');
          }
          root.querySelectorAll('select,input').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'Choose `ja-JP` and Tokyo: the reader time is 16:00. Then go back to `de-DE`, tick the box and look at the fee: a `⟨U+00A0⟩` appears before the euro sign.'
      },
      {
        title: 'What did the runner type?',
        intro: 'Type a number as a runner would, for a donation, and pick the locale. The box compares `parseFloat` with a reader that knows the locale.',
        markup: `<div class="demo-controls"><label>Locale <select class="ps-loc"><option>de-DE</option><option>en-GB</option><option>en-IN</option></select></label><label>Typed text <input class="ps-in" value="1.234,5" inputmode="decimal"></label></div>
          <div class="demo-stage"><p>parseFloat gives: <strong class="ps-pf"></strong></p><p>Locale-aware reader gives: <strong class="ps-own"></strong></p></div><p class="demo-readout ps-read" aria-live="polite"></p>`,
        css: '.ps-in{width:10em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const loc = $('.ps-loc').value, typed = $('.ps-in').value.trim();
            const f = new Intl.NumberFormat(loc), parts = f.formatToParts(1234567.8);
            const group = parts.find(p => p.type === 'group').value, decimal = parts.find(p => p.type === 'decimal').value;
            const bits = typed.split(decimal), plain = bits[0].split(group).join('');
            const grouped = bits[0] === plain || bits[0] === f.format(Number(plain));
            const text = plain + (bits.length > 1 ? '.' + bits[1] : '');
            const ok = bits.length < 3 && grouped && /^\d+(\.\d+)?$/.test(text);
            const pf = parseFloat(typed);
            G.put($('.ps-pf'), String(pf)); G.put($('.ps-own'), ok ? String(Number(text)) : 'not accepted');
            G.put($('.ps-read'), !ok ? 'Refused: the text does not have the form of a number in ' + loc + '. Ask the person to check.' : pf === Number(text) ? 'Both agree here.' : 'They disagree: parseFloat does not know the separators of ' + loc + '.');
          }
          $('.ps-in').addEventListener('input', run); $('.ps-loc').addEventListener('change', run); run();
        },
        read: 'Keep `1.234,5` and switch the locale: German reads one thousand two hundred and thirty four and a half, and the English locales refuse it. Then try `4.5` in German.'
      }
    ],
    mistakes: [
      { wrong: 'Format on the server and store the text "45,00 €".', right: 'Store `45` and `EUR`. Format when you show it.' },
      { wrong: 'The reader\'s locale is `en-US`, so the price is in dollars.', right: 'The currency belongs to the price. The locale only changes how it is written.' },
      { wrong: 'Show the start in the reader\'s zone and write nothing about it.', right: 'Show the event\'s time with its zone, and add the reader\'s time as help.' },
      { wrong: '`new Date(\'1990-05-04\')` is a safe way to hold a birthday.', right: 'It is midnight UTC. Format it in UTC or use a plain date.' },
      { wrong: 'Create a formatter inside every table cell.', right: 'Create it once per locale and options, and reuse it.' },
      { wrong: 'The test expects exactly `\'45,00 €\'`, typed with a normal space.', right: 'That space is U+00A0. Normalise spaces or compare parts.' },
      { wrong: '`parseFloat` reads any number a user types.', right: 'It knows only the dot. `parseFloat(\'1.234,5\')` gives `1.234`.' }
    ],
    say: [
      'I keep plain values, a number with its currency code, an instant in UTC, seconds for a duration, and format only at display with Intl, giving the locale, currency and time zone explicitly. Intl does not convert currencies, and the locale does not pick one.',
      'For moments I use DateTimeFormat with dateStyle and timeStyle and an IANA zone name. For a date without a time I avoid zone shifts by formatting in UTC or using Temporal.PlainDate where it is supported.',
      'I cache formatters, because creating one is far more expensive than using it, and I use RelativeTimeFormat, DurationFormat, ListFormat, PluralRules and Collator instead of hand-written rules.',
      'Output varies between ICU versions, so my tests check parts and normalise spaces, and in server rendering I let only one side format. Reading typed numbers is my job, because Intl has no parser.'
    ],
    follow: [
      ['How would you show "3 minutes ago" that stays current?', 'I compute the difference from the stored instant, choose a unit that suits its size, and format with RelativeTimeFormat. A timer updates it, perhaps once a minute. On the server I would render the absolute time, because the relative one is out of date as soon as it is sent.'],
      ['Where do you get the reader\'s time zone on the server?', 'The request does not contain it. The browser can report it with `resolvedOptions().timeZone`, and I can keep it in a cookie for the next request. For the first visit I show the event zone with its name, which is correct for everybody.'],
      ['Why not use a date library?', 'For writing values, `Intl` is already in the browser and adds no download. For heavy date arithmetic a library or Temporal helps, since `Date` is awkward with zones and months. I would still format with `Intl`, which many libraries do inside.'],
      ['How do you handle a locale that the engine does not know?', 'For a well-formed tag that it does not know, `Intl` falls back to the closest locale it has, or to its default, without an error. `resolvedOptions().locale` shows what was used, and `supportedLocalesOf` tells you beforehand. I log surprises, and I choose the fallback myself rather than leaving it to the machine.'],
      ['Should a CSV export use formatted numbers?', 'Usually no. Another program will read it, so I export plain numbers, ISO dates and currency codes in separate columns. If a person opens it in a spreadsheet with a comma as the decimal sign, I offer that as an explicit option.']
    ],
    quiz: [
      ['A price is stored as `45` with `EUR`. How is it written for `de-DE` and `en-GB`?', '`45,00 €` with a no-break space, and `€45.00`. The amount and currency do not change.'],
      ['What does `new Date(\'1990-05-04\')` mean?', 'Midnight at the start of 4 May in UTC. West of UTC a formatter shows 3 May.'],
      ['The start is `07:00Z`. What time is it in Tokyo?', '16:00, since Tokyo is nine hours ahead of UTC.'],
      ['Why does `(1.005).toFixed(2)` differ from `Intl.NumberFormat`?', '`toFixed` rounds the binary value, which is slightly below 1.005, and gives `1.00`. The formatter rounds the decimal form and gives `1.01`.'],
      ['Which tool gives "st", "nd", "rd" and "th"?', '`Intl.PluralRules` with `type: \'ordinal\'` gives the category, and you attach the word.'],
      ['A test compares with `\'9:00 AM\'` and fails after a Node update. What happened, probably?', 'The language data changed a space or the letters. Show the code points, then normalise or compare parts.'],
      ['What does `parseFloat(\'1.234,5\')` return?', '`1.234`. It stops at the comma and reads the dot as the decimal point.']
    ],
    takeaways: [
      'Keep plain values; format at the last moment.',
      'The currency belongs to the price, and `Intl` never converts it.',
      'Name the time zone; for events show the event\'s time and say so.',
      'A date without a time is not an instant.',
      'Use `Intl` for lists, ranks, durations, relative times and sorting.',
      'Create each formatter once and reuse it.',
      'Output varies between engines: test parts, and let one side format in server rendering.',
      '`Intl` does not read typed numbers; check them strictly yourself.'
    ],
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
      good: [
        'Keep plain values and format at display with `Intl`, passing locale, currency and time zone explicitly.',
        'Reuse formatters, expect output to vary between engines, and remember that `Intl` neither converts money nor parses input.'
      ],
      code: { lang: 'js', tags: ['internationalisation', 'browser APIs'], src: "const fee = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });\nconst start = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Berlin' });\nreturn [fee.format(45), start.format(new Date('2027-04-11T07:00:00Z'))];" }
    }
  });
})();
