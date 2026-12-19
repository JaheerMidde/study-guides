registerGuide("intl", {
  id: "intl",
  track: "i18n",
  order: 2,
  level: "Easy",
  title: "How do you format numbers and dates for any language?",
  concepts: ["internationalisation", "browser APIs"],
  goal: "You will be able to show numbers, dates and prices correctly for any reader.",
  expects: "They want you to reach for `Intl`, and to know that translation is only one part of the work.",
  ask: [
    "How do you format a price for different countries?",
    "How do you handle plurals?",
    "What breaks in right-to-left languages?"
  ],
  words: [
    ["Translation", "Putting the words into another language."],
    ["Localisation", "Adapting everything for a region: words, formats, images and layout."],
    ["UTC", "The shared world clock that local times are measured from."],
    ["Plural rule", "How a language changes words by number. Some have one form, others up to six."],
    ["Message catalogue", "A file of texts, one set per language."],
    ["Locale", "A language plus region, such as en-IN or de-DE."],
    ["Internationalisation", "Preparing an app so it can be adapted to locales."],
    ["Intl", "A tool built into browsers that writes numbers, dates and lists the way each locale expects."],
    ["Formatter", "An `Intl` object you create once with a locale and options, and then use many times."],
    ["Raw value", "The plain number or date before formatting, such as `1234.5`."],
    ["Currency code", "Three letters for a currency: EUR, USD, INR."],
    ["Right-to-left (RTL)", "Languages such as Arabic and Hebrew that are read from right to left."]
  ],
  like: [
    "Telling people the time",
    "Friends around the world ask when the call is.",
    [
      ["UTC", "is the one true time written in your notebook."],
      ["The locale", "is how each friend likes it written."],
      ["`Intl`", "is the friend who knows everybody’s habits."]
    ]
  ],
  flow: ["Store number or UTC time", "Get the user’s locale", "Format with Intl", "Display"],
  read: "Formatting happens only at the end. Everything before it works with plain values.",
  explain: [
    "The number 1234.5 is the same everywhere, but people write it differently. In the US it is 1,234.5, and in Germany 1.234,5. So '1.234' means a little more than one to an American, and more than a thousand to a German. Never build dates or prices by gluing strings together. Order, separators and symbols differ.",
    "Your browser already knows these habits. You create an `Intl` formatter with a locale, such as `de-DE`, and give it the plain number or date. It returns a text for people. You do not need a library or a list of rules.",
    "The most important habit is to keep the plain value as long as possible. Calculate, store and send plain numbers and UTC times. Format only at the last moment, when you show them. And remember that the locale says how to write, not which currency: the currency belongs to the price."
  ],
  steps: [
    [
      "Keep plain values",
      "Save numbers, currency codes and UTC times.",
      "You cannot safely calculate with “1.234,50 €”."
    ],
    [
      "Find the locale",
      "Use the person’s choice first, then the browser’s language.",
      "Where someone is does not tell you what they read."
    ],
    ["Format on display", "Create an `Intl` formatter and reuse it.", "Making a new one for every row is slow."],
    ["Pass the currency and the time zone", "Give them as options. Do not guess them from the locale.", "A German reader can look at a price in dollars or at a meeting in Tokyo."],
    ["Choose plural forms with a tool", "`Intl.PluralRules` tells you which form a number needs. Keep a whole sentence for each form.", "Some languages have one form, and others up to six."],
    ["Test with other locales", "Look at your page in German, Arabic and Hindi.", "Longer texts, other digits and the other reading direction show problems early."]
  ],
  detail: {
    gives: "Correct numbers, dates, lists and plural rules, already in the browser.",
    not: "It does not translate your text or convert between currencies."
  },
  tables: [
    {
      at: 3,
      title: "Which formatter?",
      head: ["You have", "Use"],
      rows: [
        ["A number, price or percentage", "`Intl.NumberFormat`"],
        ["A date or time", "`Intl.DateTimeFormat`"],
        ["“3 days ago”", "`Intl.RelativeTimeFormat`"],
        ["“a, b and c”", "`Intl.ListFormat`"],
        ["One item or many", "`Intl.PluralRules`"],
        ["Names to sort", "`Intl.Collator`"]
      ],
      note: "Look here before adding a library."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "for (const locale of ['en-GB', 'de-DE', 'en-IN']) {\n  console.log(locale, new Intl.NumberFormat(locale).format(1234567.5));\n}\nconst rule = new Intl.PluralRules('en-GB', { type: 'ordinal' });\nconsole.log([1, 2, 3, 4].map(n => rule.select(n)).join());",
      out: "en-GB 1,234,567.5\nde-DE 1.234.567,5\nen-IN 12,34,567.5\none,two,few,other",
      see: "The same number is written three ways. Plural rules choose between 1st, 2nd, 3rd and 4th.",
      trade: "Built-in formatting costs no download, but exact output can change a little between browser versions, so avoid testing it letter by letter."
    }
  },
  staff: [
    "Once you're comfortable with formatting, look at sentences. Never join translated pieces. Word order changes, so translate whole sentences with placeholders.",
    "Text can grow by a third or more in some languages. Test with fake long strings before paying for translation.",
    "A future meeting needs a local time and a time zone, not only UTC, because clock rules change."
  ],
  deeper: {
    titles: ["Whole sentences", "Room for longer text", "Future times"],
    next: ["intl-apis", "dates-time-zones", "i18n-basics"],
    fails: [
      ["Text is cut off", "German buttons overflow", "Let boxes grow and test with long text"],
      ["The date is a day out", "Only some countries report it", "Keep dates without times as plain dates"],
      ["A text is missing", "A key name on screen", "Fall back to a default language and log it"]
    ]
  },
  practice: {
    title: "How teams prepare",
    points: [
      ["Reuse formatters", "Creating one costs more than using it. Make it once, outside the loop."],
      ["Use logical CSS", "`margin-inline-start` switches sides by itself in right-to-left languages."],
      [
        "Separate language from country",
        "Someone may read English and pay in euros. Do not guess one from the other."
      ]
    ]
  },
  senior: {
    measure: ["Missing translations in each release.", "Screens checked with long text and from right to left."],
    layers: {
      title: "Common problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["A calculation gives NaN", "It used formatted text such as '1.234,50'", "Calculate with the raw value"],
        ["Prices in dollars appear with €", "The currency was taken from the locale", "Store the currency with the price"],
        ["A long table is slow", "A new formatter for every cell", "Create it once and reuse it"],
        ["A date is a day early in America", "A day without a time was read as UTC", "Format it with `timeZone: 'UTC'`"]
      ],
      note: "All four come from mixing the value with the way it is shown."
    },
    groups: [["The same value, three readers", [
      ["en-US", "€1,234.50 and Mar 4, 2026"],
      ["de-DE", "1.234,50 € and 04.03.2026"],
      ["en-IN", "12,34,567.5 for a larger number, with groups of two"]
    ]]],
    code: {
      lang: "js",
      src: "const price = { amount: 1234.5, currency: 'EUR' };\nconst show = (locale) => new Intl.NumberFormat(locale, { style: 'currency', currency: price.currency }).format(price.amount);\nconsole.log(show('en-US'), '|', show('en-IN'));",
      see: "`€1,234.50 | €1,234.50`. The locale changes, but the currency stays, because it comes from the price."
    },
    add: "They plan for languages before the first sentence is written, because adding them later touches every screen."
  },
  sources: [
    ["MDN: Intl", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl"],
    ["MDN: Intl.NumberFormat", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat"],
    ["MDN: Intl.DateTimeFormat", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat"]
  ],
  code: "new Intl.NumberFormat('en-IN',\n  { style: 'currency', currency: 'INR' }).format(1234567);\nnew Intl.DateTimeFormat('de-DE',\n  { dateStyle: 'long' }).format(new Date());",
  walk: [
    "The locale sets the format. The currency is passed separately, because it belongs to the price.",
    "`dateStyle: \"long\"` lets the locale choose the order of day, month and year."
  ],
  blocks: {
    main: ["javascript", "money and dates"],
    intro: "The first block formats a price and a date. The second writes a list and a relative day.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "lists and days",
        src: "const list = new Intl.ListFormat('en', { type: 'conjunction' });\nconsole.log(list.format(['boots', 'hats', 'socks']));\n\nconst ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });\nconsole.log(ago.format(-1, 'day'));",
        out: "boots, hats, and socks\nyesterday",
        notes: [
          "Change `en` to `de` or `hi` and the joining words change too.",
          "`numeric: \"auto\"` gives “yesterday” where the language has a word for it."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "l",
        label: "Locale",
        options: ["en-US", "en-IN", "de-DE", "ja-JP", "ar-EG"]
      },
      {
        id: "n",
        label: "Number",
        min: 1000,
        max: 10000000,
        step: 1000,
        value: 1234000
      }
    ],
    run: v => `Number: <b>${new Intl.NumberFormat(v.l).format(v.n)}</b><br>Date: <b>${new Intl.DateTimeFormat(v.l, { dateStyle: 'full' }).format(new Date())}</b>`
  },
  demos: [],
  exercises: [
    [
      "Predict the price",
      "How does `new Intl.NumberFormat(\"de-DE\", { style: \"currency\", currency: \"EUR\" })` write 1234.5?",
      "German swaps the point and the comma.",
      "`1.234,50 €`"
    ],
    [
      "Fix the sentence",
      "What is wrong with `count + \" item\" + (count === 1 ? \"\" : \"s\")`?",
      "Does every language have exactly two forms?",
      "It builds English grammar into the code. Some languages have more forms and another word order. Keep whole sentences for each form and choose with `Intl.PluralRules`."
    ]
  ],
  myths: [
    [
      "Translating the words is enough.",
      "Dates, numbers, plurals, sorting, text direction and length change too."
    ],
    [
      "Each country has one language.",
      "Many have several, and people travel. Let them choose language and region separately."
    ],
    [
      "Storing UTC solves every time problem.",
      "It suits things that have happened. Future plans also need the local time and the time zone."
    ],
    [
      "The locale tells you the currency.",
      "It only tells you how to write it. The currency is part of the price."
    ],
    [
      "You need a library to format dates.",
      "`Intl.DateTimeFormat` is built in and covers most cases."
    ]
  ],
  mistakes: ["Assuming the locale decides the currency. Currency is data.", "Plurals handled with `count === 1` only."],
  say: "I keep raw values and format at display time with Intl, keep text in message catalogues with plural rules, use logical CSS properties for right-to-left, and store times in UTC.",
  follow: [
    "The mistakes I watch for are joined sentences and guessed settings. Word order differs, so I translate whole sentences with placeholders. Language, region and currency are three separate choices, and I let people set them. I test early with long fake text and with right-to-left layout, because both break designs. For future events I also store the local time and the time zone, since clock rules can change.",
    [
      "How do you find the user’s language?",
      "Use their saved choice first, then the browser’s preference. Always offer a visible way to change it."
    ],
    [
      "How would you load translations?",
      "Only the language in use, split by page if it is large, and with a fallback for missing texts."
    ],
    [
      "What changes for right-to-left?",
      "The layout is mirrored. Logical properties such as `margin-inline-start` handle most of it. Arrows may need to flip, but logos and numbers do not."
    ]
  ],
  check: [
    ["Which object handles plural forms?", "`Intl.PluralRules`."],
    ["What should you store for a moment in time?", "UTC, then format in the user’s time zone."]
  ],
  quiz: [
    [
      "Why not build “3 items” as number + space + word?",
      "Word order and plural forms differ by language. Use a whole sentence for each form."
    ],
    ["When should you format a value?", "At the last moment, when you show it. Calculate and store the plain value."],
    [
      "Should the currency follow from the language?",
      "No. It belongs to the price. A German reader may be looking at a price in dollars."
    ]
  ],
  keys: ["Store plain values and format at the end.", "Locale is not currency.", "Whole sentences, never fragments."],
  moreKeys: ["Reuse formatters.", "Pass the currency and the time zone yourself."],
  rule: "Keep the raw value, and format it as late as possible.",
  portal: {
    good: [
      "Keep raw numbers and UTC times, and format with `Intl` only when you show them.",
      "The locale decides how to write. The currency and the time zone are passed as options.",
      "Use `Intl.PluralRules` with whole sentences, and logical CSS for right-to-left languages."
    ],
    code: { lang: "js", tags: ["i18n", "Intl"], src: "new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(1234.5); // 1.234,50 €\nnew Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date());" }
  }
});
