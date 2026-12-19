registerGuide("intl-apis", {
  id: "intl-apis",
  track: "i18n",
  order: 3,
  level: "Medium",
  title: "The Intl APIs: formatting dates, numbers, plurals, lists and sorting correctly",
  concepts: ["internationalisation", "browser APIs", "formatting"],
  goal: "You will be able to choose the right `Intl` object for each job, set its important options, reuse formatters for speed, and avoid surprises between the server and the browser.",
  expects: "They want you to know more than `NumberFormat`: plural rules, lists, relative times and sorting. Then practical points: passing the time zone, reusing formatters, and not comparing the output letter by letter in tests.",
  ask: [
    "Which Intl APIs have you used?",
    "How do you choose the right plural form?",
    "Why is sorting names with `sort()` wrong?",
    "Why can formatted dates cause hydration errors?"
  ],
  words: [
    ["Intl", "A built-in JavaScript object with tools for languages and regions."],
    ["Formatter", "An object you create once, such as `new Intl.NumberFormat('de')`, and use many times."],
    ["Options", "Settings for the formatter, such as `style: 'currency'`."],
    ["Plural category", "A group such as one, few, many or other. Each language uses its own set."],
    ["Ordinal", "A position: 1st, 2nd, 3rd."],
    ["Collation", "The sorting order of a language."],
    ["Relative time", "A time compared with now, such as 'yesterday' or 'in 3 days'."],
    ["Compact notation", "Short numbers, such as 1.2M."],
    ["formatToParts", "Returns the pieces of the output, so you can style or read each one."],
    ["formatRange", "Formats two dates or numbers as a range, such as Mar 4 – 9."],
    ["CLDR", "The large public collection of language data that `Intl` is based on."],
    ["Hydration mismatch", "The server and the browser produce different text for the same component."]
  ],
  like: [
    "A team of local assistants",
    "You have one assistant for money, one for dates, one for lists and one for sorting. You give them plain facts, and they write them the way people in that place expect. You hire each of them once, not again for every letter.",
    [
      ["The assistants", "The `Intl` objects."],
      ["Plain facts", "Numbers and dates without formatting."],
      ["The way people expect", "The locale."],
      ["Hired once", "Reuse the formatter."]
    ]
  ],
  flow: [
    "1. Keep the raw value",
    "2. Choose the object for the job",
    "3. Pass the locale, and for dates the time zone",
    "4. Reuse the formatter",
    "5. Show the result, and never read it back as data"
  ],
  who: ["raw value", "right tool", "locale and zone", "reuse", "display only"],
  read: "Formatting is a one-way street. Once a number has become text for people, do not calculate with it again.",
  explain: [
    "`Intl` is built into browsers and Node. It knows the habits of hundreds of locales, so you do not need a big library for most formatting. You create a formatter with a locale and options, and call `format`. `new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(1234.5)` gives '1.234,50 €'.",
    "Less known, but just as useful: `PluralRules` tells you which plural form a number needs. English has two forms, Polish has four, and Arabic has six. `ListFormat` writes 'A, B und C'. `RelativeTimeFormat` writes 'yesterday'. `Collator` sorts as people expect: in German ä comes next to a, but in Swedish it comes after z. With `numeric: true`, 'item 2' comes before 'item 10'.",
    "In practice three details matter. Creating a formatter is much slower than using it, so create it once and not for each row of a table. Dates need a time zone. Without one, the server uses its own zone and the browser the user's, and React reports a hydration mismatch. And the exact output may change with new language data, including special spaces that you cannot see. So don't use formatted text as a key, and don't test it letter by letter."
  ],
  steps: [
    ["Numbers and money", "`style: 'currency'`, `'percent'` or `'unit'`, and `notation: 'compact'` for short numbers.", "The currency is an option, because it belongs to the price and not to the locale."],
    ["Dates and times", "Use `dateStyle` and `timeStyle`, and pass `timeZone`.", "The locale chooses the order, and you choose whose clock to use."],
    ["Plurals", "`new Intl.PluralRules(locale).select(n)` returns a category. Use it to pick a full sentence.", "`n === 1` works for English only."],
    ["Lists and relative times", "`ListFormat` and `RelativeTimeFormat` with `numeric: 'auto'`.", "Joining with ', ' and 'and' is wrong in most languages."],
    ["Sorting and searching", "`names.sort(new Intl.Collator(locale).compare)`.", "Plain `sort` compares code numbers, so Z comes before a."],
    ["Reuse and keep stable", "Cache formatters by locale and options. Use the same locale and time zone on server and client.", "It is faster and prevents hydration errors."]
  ],
  detail: {
    gives: "Correct formats for hundreds of locales, with no download.",
    not: "It does not translate, convert currencies or know your business rules, such as when to round."
  },
  tables: [
    {
      at: 1,
      title: "The right tool for the job",
      head: ["Job", "Object", "Example result"],
      rows: [
        ["Price", "`NumberFormat`", "€1,234.50 (en-US), 1.234,50 € (de-DE)"],
        ["Short number", "`NumberFormat` with `notation: 'compact'`", "1.2M"],
        ["Date", "`DateTimeFormat`", "Mar 4, 2026 (en-US), 4 Mar 2026 (en-GB)"],
        ["Date range", "`DateTimeFormat.formatRange`", "Mar 4 – 9, 2026"],
        ["One or many", "`PluralRules`", "one, few, many, other"],
        ["A, B and C", "`ListFormat`", "A, B und C (de)"],
        ["Yesterday", "`RelativeTimeFormat`", "ayer (es)"],
        ["Names of languages and countries", "`DisplayNames`", "Deutsch, Japan"],
        ["Sorting", "`Collator`", "a, ä, z (de)"]
      ],
      note: "Two more: `Segmenter` for words and characters, and `DurationFormat` for '1 hr 20 min' in newer browsers."
    },
    {
      at: 3,
      title: "Plural categories for the same numbers",
      head: ["Language", "0", "1", "2", "5", "22"],
      rows: [
        ["English", "other", "one", "other", "other", "other"],
        ["Polish", "many", "one", "few", "many", "few"],
        ["Arabic", "zero", "one", "two", "few", "many"],
        ["Japanese", "other", "other", "other", "other", "other"]
      ],
      note: "`other` always exists, so it is your safe default."
    }
  ],
  more: {
    5: {
      how: "Three ways to sort the same names:",
      lang: "js",
      code: "const names = ['Zoe', 'Ärzte', 'anna', 'Bo'];\nconsole.log('plain:  ', [...names].sort().join(' '));\nconsole.log('German: ', [...names].sort(new Intl.Collator('de').compare).join(' '));\nconsole.log('Swedish:', [...names].sort(new Intl.Collator('sv').compare).join(' '));\nconsole.log(['item 10', 'item 2'].sort(new Intl.Collator('en', { numeric: true }).compare).join(', '));",
      out: "plain:   Bo Zoe anna Ärzte\nGerman:  anna Ärzte Bo Zoe\nSwedish: anna Bo Zoe Ärzte\nitem 2, item 10",
      see: "Plain sorting puts capital letters first and ä last. German and Swedish readers expect different orders."
    }
  },
  staff: [
    "Once you're comfortable with the objects, hide them behind a small module: `formatPrice(money, locale)`. Options are then decided in one place.",
    "With server rendering, send the locale and the time zone from the server to the client, or show relative times only after the page is connected.",
    "Remember that Node and browsers may have different versions of the language data. Test meaning, such as 'contains 1234', not exact characters.",
    "Watch `Temporal`, the new date API. It works together with `Intl` and has real types for dates without times and for time zones. Check support."
  ],
  deeper: {
    titles: ["One module for formats", "Same output on server and client", "Testing formatted text", "Intl and Temporal"],
    next: ["intl", "dates-time-zones", "translating-react-app"]
  },
  practice: {
    title: "Name the object",
    after: 4,
    points: [
      ["'3 files', '1 file'", "`PluralRules`."],
      ["'Sold by Ana, Bo and Cem'", "`ListFormat`."],
      ["'1.2M views'", "`NumberFormat` with compact notation."]
    ]
  },
  senior: {
    layers: {
      title: "Surprises with Intl",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["A test fails although both texts look the same", "A special space between number and symbol", "Compare without spaces, or use `formatToParts`"],
        ["A date is one day earlier for some users", "`new Date('2026-03-04')` is midnight UTC", "Pass `timeZone: 'UTC'` for dates without times"],
        ["Hydration error", "Different zone on server and client", "Pass the same zone"],
        ["A table with 5,000 rows is slow", "A new formatter for each cell", "Create it once outside"],
        ["¥ with two decimals", "Digits were set by hand", "Let the currency decide"]
      ],
      note: "The first two appear in nearly every project."
    },
    groups: [["Options people miss", [
      ["`signDisplay: 'exceptZero'`", "Shows +5 and −5, good for changes."],
      ["`formatToParts`", "Put the cents in smaller text without cutting strings."],
      ["`localeMatcher` and several locales", "`['de-AT', 'de']` is a list of preferences."]
    ]]],
    measure: ["Time spent creating formatters in the Performance panel.", "Number of own format functions that could be removed."],
    code: {
      lang: "js",
      src: "const parts = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).formatToParts(1234.5);\nconsole.log(parts.map((p) => p.type).join(' '));",
      see: "`currency integer group integer decimal fraction`. You can wrap the fraction in its own element, in any locale."
    },
    add: "A strong answer names the right object for each job, gives a plural example outside English, passes the time zone, caches formatters, and keeps formatted text out of data and tests."
  },
  sources: [
    ["MDN: Intl", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl"],
    ["MDN: Intl.PluralRules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules"],
    ["Unicode CLDR: Language plural rules", "https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html"]
  ],
  code: `// One module for the whole app. Formatters are created once and reused.
const cache = new Map();
function get(Type, locale, options = {}) {
  const key = Type.name + locale + JSON.stringify(options);
  if (!cache.has(key)) cache.set(key, new Type(locale, options));
  return cache.get(key);
}

export const formatPrice = ({ cents, currency }, locale) => {
  const f = get(Intl.NumberFormat, locale, { style: 'currency', currency });
  const digits = f.resolvedOptions().maximumFractionDigits;   // 2 for EUR, 0 for JPY
  return f.format(cents / 10 ** digits);                      // amount is in the smallest unit
};

export const formatDay = (isoDay, locale) =>                  // '2026-03-04', no time
  get(Intl.DateTimeFormat, locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(isoDay));

export const formatMoment = (date, locale, timeZone) =>       // a real moment in time
  get(Intl.DateTimeFormat, locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(date);

export function formatAgo(date, locale, now = Date.now()) {
  const seconds = (date - now) / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  const [unit, size] = units.find(([, s]) => Math.abs(seconds) >= s) ?? ['second', 1];
  return get(Intl.RelativeTimeFormat, locale, { numeric: 'auto' }).format(Math.round(seconds / size), unit);
}

const files = {
  en: { one: '{n} file', other: '{n} files' },
  pl: { one: '{n} plik', few: '{n} pliki', many: '{n} plików', other: '{n} pliku' },
};
export function formatFiles(n, locale) {
  const form = get(Intl.PluralRules, locale).select(n);
  return (files[locale][form] ?? files[locale].other)
    .replace('{n}', get(Intl.NumberFormat, locale).format(n));
}

export const sortNames = (names, locale) => names.toSorted(get(Intl.Collator, locale).compare);`,
  walk: [
    "`get` creates each formatter once. The key contains the type, the locale and the options.",
    "`formatPrice` asks the formatter how many digits a currency has, so yen and euros both work.",
    "`formatDay` is for dates without a time, such as a birthday. UTC prevents it from moving to the day before.",
    "`formatMoment` is for real moments and needs the user's time zone.",
    "`formatFiles` picks a full text by plural category. Polish needs more forms than English."
  ],
  blocks: {
    main: ["js", "A small formatting module"],
    intro: "Plural forms and lists in action:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "The same numbers in two languages",
        src: "const texts = {\n  en: { one: 'file', other: 'files' },\n  pl: { one: 'plik', few: 'pliki', many: 'plików', other: 'pliku' },\n};\nfor (const locale of ['en', 'pl']) {\n  const rules = new Intl.PluralRules(locale);\n  console.log([1, 2, 5, 22].map((n) => n + ' ' + texts[locale][rules.select(n)]).join(', '));\n}\nconsole.log(new Intl.ListFormat('de').format(['A', 'B', 'C']));\nconsole.log(new Intl.RelativeTimeFormat('es', { numeric: 'auto' }).format(-1, 'day'));",
        out: "1 file, 2 files, 5 files, 22 files\n1 plik, 2 pliki, 5 plików, 22 pliki\nA, B und C\nayer",
        verify: false,
        notes: ["In Polish, 2 and 22 use the same form, and 5 uses another."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "l", label: "Locale", options: ["en-US", "de-DE", "pl-PL", "ar-EG", "ja-JP", "hi-IN"] },
      { id: "n", label: "Count", min: 0, max: 30, value: 2 }
    ],
    run: v => `Number: <b>${new Intl.NumberFormat(v.l).format(v.n)}</b><br>Plural form: <b>${new Intl.PluralRules(v.l).select(v.n)}</b> (this language uses ${new Intl.PluralRules(v.l).resolvedOptions().pluralCategories.length})<br>List: <b>${new Intl.ListFormat(v.l).format(["A", "B", "C"])}</b>`
  },
  exercises: [
    ["One day too early", "`new Intl.DateTimeFormat('en-US').format(new Date('2026-03-04'))` shows March 3 in New York. Why?", "What time does the text mean?", "A date without a time is read as midnight UTC, which is still March 3 in New York. Pass `timeZone: 'UTC'`."],
    ["Speed it up", "A table creates `new Intl.NumberFormat(...)` in every cell. What do you change?", "Which part is slow?", "Create the formatter once outside the rows, or take it from a cache. Then only call `format` in each cell."],
    ["Test it well", "A test expects '1.234,50 €' and fails, although the output looks the same. What is going on?", "Look at the space.", "The output has a non-breaking space before €. Replace all spaces before comparing, or check the parts."]
  ],
  myths: [
    ["You need a date library for formatting.", "`Intl.DateTimeFormat` covers most display needs. Libraries help with calculations."],
    ["`count === 1` is enough for plurals.", "Only in a few languages. Use `PluralRules`."],
    ["The locale decides the currency.", "A German reader can look at a price in dollars. Pass the currency with the price."],
    ["`toLocaleString()` is always fine.", "It is fine for one value. In loops, a reused formatter is much faster."],
    ["The output is the same everywhere.", "Language data changes between versions, so small differences are normal."]
  ],
  mistakes: [
    "Forgetting the time zone.",
    "Creating formatters inside loops.",
    "Reading a number back from formatted text.",
    "Setting two decimals for every currency."
  ],
  say: "Intl is built in, so I check it before I add a library. I use NumberFormat for prices, percentages, units and compact numbers, with the currency coming from the price and not from the locale. DateTimeFormat handles dates, and I always think about the time zone. A date without a time is formatted in UTC, and a real moment in the user's zone. For plurals I use PluralRules, which gives a category, because Polish has four forms and Arabic six, and I pick a whole sentence for it. ListFormat and RelativeTimeFormat write lists and words like yesterday. For sorting I use Collator, because plain sort puts capital letters first and ä after z. I create formatters once and reuse them, as creating them is the slow part. With server rendering I use the same locale and time zone on both sides to avoid hydration errors. And I treat the result as display text only: I never parse it back, and I don't test it letter by letter.",
  follow: [
    "Use the Polish or Arabic plural example. It shows at once why `=== 1` is not enough.",
    ["How do you read a number the user typed as '1.234,5'?", "`Intl` doesn't parse. Use a numeric input, or a tested library that knows the locale's separators."],
    ["How do you show 1st, 2nd, 3rd?", "`PluralRules` with `type: 'ordinal'`, and a text for each category."],
    ["How do you get the user's time zone?", "`Intl.DateTimeFormat().resolvedOptions().timeZone`. Let people change it in their settings."],
    ["Does Node have all locales?", "Yes, current versions include the full data by default."]
  ],
  check: [
    ["Which object sorts names correctly?", "`Intl.Collator`."],
    ["Why reuse a formatter?", "Creating one is much slower than using it."]
  ],
  quiz: [
    ["What does `PluralRules.select(5)` return in Polish?", "`many`."],
    ["Which option prevents a birthday from moving by one day?", "`timeZone: 'UTC'`."],
    ["What is `formatToParts` for?", "It returns the pieces of the result, so you can style or inspect them."],
    ["Why can a formatted date cause a hydration error?", "The server and the browser may use different time zones or locales."]
  ],
  keys: [
    "There is an Intl object for nearly every format.",
    "Plural category, then a whole sentence.",
    "Pass the currency and the time zone yourself.",
    "Create once, use often, never parse back."
  ],
  moreKeys: ["Use `Collator` with `numeric: true` for 'item 10'.", "Expect special spaces in the output."],
  rule: "Give Intl the raw value, the locale and the zone, and let it do the writing.",
  portal: {
    good: [
      "`NumberFormat`, `DateTimeFormat`, `PluralRules`, `ListFormat`, `RelativeTimeFormat`, `Collator`: one tool for each job.",
      "Currency and time zone are options you pass. Dates without a time need `timeZone: 'UTC'`.",
      "Reuse formatters, use the same settings on server and client, and never parse or exactly test the output."
    ],
    code: { lang: "js", tags: ["i18n", "Intl"], src: "const rules = new Intl.PluralRules('pl');\nrules.select(1);  // one\nrules.select(2);  // few\nrules.select(5);  // many\nnames.sort(new Intl.Collator('de').compare);" }
  }
});
