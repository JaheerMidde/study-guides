registerGuide("i18n-basics", {
  id: "i18n-basics",
  track: "i18n",
  order: 1,
  level: "Easy",
  title: "Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings",
  concepts: ["internationalisation", "unicode", "locales"],
  goal: "You will be able to explain what internationalisation really includes, read a language tag such as `zh-Hant-TW`, avoid the usual text bugs with Unicode, and show why translating word by word does not work.",
  expects: "They want to hear that translation is only one part. Then they listen for three things: a locale is not a country, text length in JavaScript is surprising, and sentences must not be built from pieces.",
  ask: [
    "What is the difference between internationalisation and localisation?",
    "What does a tag like `en-GB` or `zh-Hant-TW` mean?",
    "Why does an emoji have a length of more than 1?",
    "Why can't you just translate each string?"
  ],
  words: [
    ["Internationalisation (i18n)", "Preparing the app so it can work in many languages. There are 18 letters between i and n."],
    ["Localisation (l10n)", "Adapting it to one language and region: texts, formats, images."],
    ["Locale", "A language plus regional habits, such as German in Austria."],
    ["Language tag (BCP 47)", "The standard text form of a locale: `de-AT`, `zh-Hant-TW`."],
    ["Script", "The writing system: Latin, Cyrillic, Arabic, Han."],
    ["Unicode", "One big list that gives a number to every character in the world."],
    ["Code point", "The number of one character, such as U+00E9 for é."],
    ["UTF-8", "The usual way to store Unicode as bytes. Use it everywhere."],
    ["Code unit", "The pieces JavaScript counts with `.length`. Some characters need two."],
    ["Grapheme", "What a person sees as one character. It can have several code points."],
    ["Normalisation", "Turning different spellings of the same character into one form."],
    ["Fallback", "The language to use when a text is missing."]
  ],
  like: [
    "Cooking a recipe in another country",
    "Translating the recipe is not enough. The oven uses other units, the shop sells other flour, and guests eat at another time. A good cookbook leaves space for these differences from the start.",
    [
      ["The translated recipe", "Translation."],
      ["Units, shops and times", "Formats, plurals and reading direction."],
      ["A book with space for differences", "Internationalisation."],
      ["The edition for one country", "Localisation."]
    ]
  ],
  flow: [
    "1. Take all texts out of the code",
    "2. Work out the user's locale, and let them change it",
    "3. Load the texts for that locale, with a fallback",
    "4. Format numbers and dates with `Intl`",
    "5. Set `lang` and `dir` on the page"
  ],
  who: ["texts out", "locale", "load", "format", "lang and dir"],
  read: "Only step 3 is about translation. The other four are engineering work, and you can do them before the first translation exists.",
  explain: [
    "Internationalisation means building an app that does not assume one language. Localisation is the work you do afterwards for each language. If you do the first part early, the second is mostly filling in texts. If you do it late, you have to touch nearly every screen.",
    "A locale is written as a language tag. `en` is English, and `en-GB` is English as used in the United Kingdom. `zh-Hant-TW` has three parts: Chinese, in traditional characters, as used in Taiwan. The region changes formats, such as the order of day and month. A locale is not a country: Switzerland has four national languages, and Spanish is used in about twenty countries. It is also not a currency. That belongs to the price.",
    "Texts have two traps. The first is building sentences from pieces, such as `'Delete ' + count + ' files'`. Other languages need another word order, other endings, and more plural forms. Always translate complete sentences with named gaps. The second is Unicode. What you see as one character may be several code points, so the length of a family emoji is 8 in JavaScript. And é can be stored in two ways that look the same but are not equal. If you cut, count or compare text, use the tools made for it."
  ],
  steps: [
    ["Move texts out of the code", "Give each text a key and store it in a file for each language.", "Translators should not need to read code."],
    ["Write whole sentences with gaps", "`'Delete {count} files'`, never pieces joined with `+`.", "Each language can then choose its own word order."],
    ["Choose the locale politely", "First the saved choice, then the URL, then the browser's languages. Always show a switch.", "A person in Berlin may prefer English, so location is a bad hint."],
    ["Use UTF-8 everywhere", "`<meta charset='utf-8'>`, the database and all files.", "Otherwise names like Zoë turn into strange characters."],
    ["Count and cut by grapheme", "Use `Intl.Segmenter`, not `slice`, for text that people typed.", "Cutting an emoji in half shows a broken symbol."],
    ["Tell the browser the language", "Set `<html lang='de' dir='ltr'>`.", "Screen readers, hyphenation and translation tools depend on it."]
  ],
  detail: {
    gives: "An app that can get a new language without changes to the code.",
    not: "It does not make texts good. You still need real translators, and they need context, such as where a text appears."
  },
  tables: [
    {
      at: 3,
      title: "Reading a language tag",
      head: ["Tag", "Language", "Script", "Region"],
      rows: [
        ["`en`", "English", "Not given (Latin)", "Not given"],
        ["`pt-BR`", "Portuguese", "Not given (Latin)", "Brazil"],
        ["`zh-Hant-TW`", "Chinese", "Traditional", "Taiwan"],
        ["`sr-Latn`", "Serbian", "Latin (it is also written in Cyrillic)", "Not given"]
      ],
      note: "Use the script when a language is written in more than one way."
    },
    {
      at: 2,
      title: "Why pieces don't work",
      head: ["Assumption from English", "Reality"],
      rows: [
        ["There are two forms: 1 file, 2 files", "Arabic has six, Polish has four, Japanese has one"],
        ["The verb comes at the start", "In German and Japanese it can be at the end"],
        ["One word for 'Open'", "The button and the state ('is open') need different words"],
        ["Names have a first and last part", "Many cultures write names in another way"],
        ["Texts have a similar length", "German is often a third longer, and Chinese is shorter"]
      ],
      note: "Give translators the whole sentence and a note about where it appears."
    }
  ],
  more: {
    5: {
      how: "What you see and what JavaScript counts are different things:",
      lang: "js",
      code: "const family = '👨‍👩‍👧';\nconst people = (s) => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].length;\nconsole.log('length:', family.length);\nconsole.log('code points:', [...family].length);\nconsole.log('what people see:', people(family));\nconst a = '\\u00e9', b = 'e\\u0301';\nconsole.log('both look like é, equal?', a === b, '| after normalize:', a.normalize() === b.normalize());",
      out: "length: 8\ncode points: 5\nwhat people see: 1\nboth look like é, equal? false | after normalize: true",
      see: "A limit of '10 characters' should count what people see. A search should compare normalised text."
    }
  },
  staff: [
    "Once you're comfortable with the basics, make it hard to do it wrong: a lint rule that reports texts written directly in components.",
    "Use a pseudo-locale in development, such as '[Ŝéţţîñĝš one two]'. It shows missing keys, boxes that are too small, and joined sentences, without any translation.",
    "Keep language, region, currency and time zone as four separate settings. One person can need any combination.",
    "Plan who is responsible for texts. Technology is the smaller part of keeping twenty languages correct."
  ],
  deeper: {
    titles: ["Lint rules for texts", "Pseudo-localisation", "Four separate settings", "Owning the texts"],
    next: ["intl", "intl-apis", "translating-react-app"]
  },
  practice: {
    title: "Look at one screen of your app",
    after: 2,
    points: [
      ["Find", "Every text written directly in the code, including `alt`, `title` and error messages."],
      ["Find", "Every sentence built with `+` or with a count."],
      ["Imagine", "The same screen with texts that are 40% longer."]
    ]
  },
  senior: {
    layers: {
      title: "Typical bugs in a first version",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["'Zoë' appears as 'ZoÃ«'", "The text was read with the wrong encoding", "UTF-8 in every place"],
        ["A search for 'José' finds nothing", "Two forms of é", "`normalize()` before saving and searching"],
        ["'1 files'", "English grammar in the code", "Plural rules"],
        ["A user in Belgium always gets French", "The region was used as a language", "Use the browser's languages and a switch"],
        ["A screen reader reads German with an English voice", "`lang` is wrong", "Set `lang` from the current locale"]
      ],
      note: "None of these are translation mistakes."
    },
    groups: [["Small facts worth knowing", [
      ["Upper case", "'straße' becomes 'STRASSE', and Turkish 'i' becomes 'İ'. Use `toLocaleUpperCase` for shown text."],
      ["Flags", "A flag stands for a country, not a language. Show language names in their own language: Deutsch, 日本語."],
      ["Accept-Language", "The browser sends a list in order of preference. Check it in order."]
    ]]],
    measure: ["Number of texts written directly in the code.", "Missing translations for each release.", "Screens that break with the pseudo-locale."],
    code: {
      lang: "js",
      src: "const pick = (wanted, available, fallback) => {\n  for (const tag of wanted) {\n    const parts = tag.split('-');\n    while (parts.length) { const t = parts.join('-'); if (available.includes(t)) return t; parts.pop(); }\n  }\n  return fallback;\n};\nconsole.log(pick(['de-AT', 'en'], ['en', 'de', 'fr'], 'en'), pick(['ja'], ['en', 'de'], 'en'));",
      see: "`de en`. Austrian German falls back to German. Japanese is not available, so the default is used. In a real app use a tested library for this."
    },
    add: "A strong answer separates preparing from translating, reads tags correctly, gives a Unicode example, insists on whole sentences, and sets `lang` and `dir`."
  },
  sources: [
    ["W3C: Language tags in HTML and XML", "https://www.w3.org/International/articles/language-tags/"],
    ["W3C: Localization vs. Internationalization", "https://www.w3.org/International/questions/qa-i18n"],
    ["MDN: Intl.Segmenter", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter"]
  ],
  code: `// Texts are outside the code: one object for each language
const messages = {
  en: { greeting: 'Hello {name}', 'files.delete': 'Delete the selected files?' },
  de: { greeting: 'Hallo {name}' },                   // one text is still missing
};

// 1. Choose a locale: the user's choice first, then the browser
function chooseLocale({ saved, browser, available, fallback }) {
  for (const tag of [saved, ...browser].filter(Boolean)) {
    if (available.includes(tag)) return tag;
    const language = tag.split('-')[0];               // de-AT -> de
    if (available.includes(language)) return language;
  }
  return fallback;
}

// 2. Find the text, fill the gaps, and report what is missing
function createT(locale, fallback = 'en') {
  return (key, values = {}) => {
    const text = messages[locale]?.[key] ?? messages[fallback][key];
    if (messages[locale]?.[key] === undefined) console.log('missing in ' + locale + ':', key);
    if (text === undefined) return key;
    return text.replace(/\\{(\\w+)\\}/g, (_, name) => values[name] ?? '{' + name + '}');
  };
}

const locale = chooseLocale({ saved: null, browser: ['de-AT', 'en'], available: ['en', 'de'], fallback: 'en' });
const t = createT(locale);
console.log(locale, '|', t('greeting', { name: 'Zoë' }));
console.log(t('files.delete'));

// 3. In the browser, also tell the page:
// document.documentElement.lang = locale;`,
  walk: [
    "The texts are data. The code knows only their keys.",
    "`chooseLocale` respects a saved choice first, then the browser's list. `de-AT` falls back to `de`.",
    "`createT` uses the text of the current language or the fallback, and reports missing ones.",
    "The gap `{name}` can be anywhere in the sentence, so translators can move it.",
    "The example prints the German greeting, then reports the missing text and shows the English one."
  ],
  blocks: {
    main: ["js", "Choosing a locale and finding texts"],
    intro: "Two text bugs you can avoid:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Cut text without breaking characters",
        src: "const name = 'Ana 👩‍🚀 Lee';\nconsole.log('slice breaks it:', name.slice(0, 5).length, 'units, last one is half an emoji');\n\nconst shorten = (text, max) => {\n  const parts = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);\n  return parts.length <= max ? text : parts.slice(0, max).join('') + '…';\n};\nconsole.log(shorten(name, 5));",
        out: "slice breaks it: 5 units, last one is half an emoji\nAna 👩‍🚀…",
        verify: false,
        notes: ["For display only, CSS with `text-overflow: ellipsis` is even simpler."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tag", label: "Browser language", options: ["en-GB", "de-AT", "pt-BR", "zh-Hant-TW", "ar-EG"] },
      { id: "n", label: "Number", min: 1000, max: 2000000, step: 1000, value: 1234000 }
    ],
    run: v => {
      const [lang, ...rest] = v.tag.split("-");
      const script = rest.find(p => p.length === 4), region = rest.find(p => p.length === 2);
      return `Language: <b>${lang}</b>${script ? `, script: <b>${script}</b>` : ""}, region: <b>${region}</b><br>The same number here: <b>${new Intl.NumberFormat(v.tag).format(v.n)}</b>`;
    }
  },
  exercises: [
    ["Repair the sentence", "`'You have ' + n + ' new messages from ' + name` should be translated. What do you change?", "Who decides the word order?", "Use one text with gaps, 'You have {count} new messages from {name}', and plural forms for `count`."],
    ["Read the tag", "What does `sr-Latn-RS` mean?", "Language, script, region.", "Serbian, written in Latin letters, as used in Serbia."],
    ["Choose a language", "A user has an IP address in Canada, and the browser asks for `fr-CA, en`. What do you show?", "Which hint comes from the person?", "French, because the browser setting comes from the person. Add a visible switch and remember the choice."]
  ],
  myths: [
    ["i18n means translating the texts.", "It also includes formats, plurals, sorting, direction, time zones and layout."],
    ["One country, one language.", "Many countries have several, and many languages are used in several countries."],
    ["`.length` is the number of characters.", "It counts code units. An emoji can count as 8."],
    ["You can add languages at the end.", "Joined sentences and fixed widths are then everywhere, so it costs much more."],
    ["A flag is a good symbol for a language.", "Flags stand for countries. Write the language's own name."]
  ],
  mistakes: [
    "Joining pieces of sentences.",
    "Guessing the language from the location.",
    "Forgetting `lang` on the page.",
    "Cutting user text with `slice`."
  ],
  say: "Internationalisation is preparing the app so it can work in any language, and localisation is adapting it to one. Translation is only a part of it. Formats, plurals, sorting, reading direction and text length change too. A locale is written as a tag: a language, sometimes a script, and a region, like zh-Hant-TW. It's not a country, and it doesn't decide the currency. I take texts out of the code and translate whole sentences with named gaps, because word order and plural forms differ. I choose the language from the user's saved choice, then the browser's list, never only from the location, and always offer a switch. With Unicode I'm careful: what people see as one character can be several code points, so a family emoji has a length of eight. I use Intl.Segmenter to count or cut, and normalise text before comparing. I also set lang and dir on the page, so screen readers use the right voice. And I test with a pseudo-locale before we pay for translations.",
  follow: [
    "Give one Unicode example. It is short and people remember it.",
    ["How do you add i18n to an old app?", "Screen by screen: first a lint rule for new code, then the most used pages, with a pseudo-locale to find what is left."],
    ["Should keys be English sentences or ids?", "Ids are stable when the English text changes. Sentences are easier to read. Choose one and stay with it."],
    ["What is a pseudo-locale?", "A fake language made by a script, with accents and longer texts. It shows problems without translators."],
    ["How do you sort names?", "With `Intl.Collator` for the user's locale. Plain sorting puts ä after z."]
  ],
  check: [
    ["What are the parts of `zh-Hant-TW`?", "Language (Chinese), script (traditional) and region (Taiwan)."],
    ["Why should sentences not be joined from pieces?", "Word order, endings and plural forms are different in each language."]
  ],
  quiz: [
    ["What is the difference between i18n and l10n?", "i18n prepares the app for many languages. l10n adapts it to one."],
    ["Which hint should decide the language first?", "The user's saved choice, then the browser's language list."],
    ["How do you compare two texts that look the same?", "Normalise both with `normalize()` first."],
    ["Why set `lang` on the html element?", "For the right voice in screen readers, hyphenation and translation tools."]
  ],
  keys: [
    "Translation is one part of the work.",
    "Tag: language, script, region.",
    "Whole sentences with gaps.",
    "People see graphemes, and JavaScript counts code units."
  ],
  moreKeys: ["Language, region, currency and time zone are separate.", "Test with a pseudo-locale."],
  rule: "Do not assume your own language anywhere in the code.",
  portal: {
    good: [
      "i18n prepares the app, l10n adapts it to a locale. A tag is language-script-region (`zh-Hant-TW`). It is not a country or a currency.",
      "Keep texts outside the code as whole sentences with named gaps and plural forms.",
      "Use UTF-8, `normalize()` to compare and `Intl.Segmenter` to count or cut. Set `lang` and `dir`."
    ],
    code: { lang: "js", tags: ["i18n", "unicode"], src: "'👨‍👩‍👧'.length;                    // 8\n[...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment('👨‍👩‍👧')].length; // 1" }
  }
});
