registerGuide("translating-react-app", {
  id: "translating-react-app",
  track: "i18n",
  order: 5,
  level: "Medium",
  title: "Translating a React app: message catalogs, ICU MessageFormat, loading locales and fallbacks",
  concepts: ["internationalisation", "react", "message catalogs", "code splitting"],
  goal: "You will be able to set up translations in a React app: texts in catalogs, plurals and gaps in ICU format, only one language loaded, a safe fallback, and links inside sentences without cutting them into pieces.",
  expects: "They want to see that you treat texts as data with rules, that you don't send all languages to every user, and that a missing translation never shows an empty button.",
  ask: [
    "How do you organise translations in a React app?",
    "What is ICU MessageFormat?",
    "How do you load only the language that is needed?",
    "How do you translate a sentence with a link in it?"
  ],
  words: [
    ["Message", "One text the user sees, usually a whole sentence."],
    ["Message catalog", "All messages for one language, usually a JSON file."],
    ["Key", "The name of a message in the code, such as `cart.items`."],
    ["Placeholder", "A named gap in a message: `Hello {name}`."],
    ["ICU MessageFormat", "A common way to write messages with gaps, plurals and choices."],
    ["plural", "The ICU part that chooses a form by number."],
    ["select", "The ICU part that chooses by a value, such as a role."],
    ["Rich text", "A message with marked parts, such as `<link>terms</link>`."],
    ["Namespace", "A group of messages, for example for one page."],
    ["Fallback", "What you show if a message is missing: usually another language."],
    ["Extraction", "A tool collects all messages from the code into a file for translators."],
    ["Provider", "A component that gives the current language and messages to the whole app."]
  ],
  like: [
    "Sheet music for an orchestra",
    "The musicians do not invent the notes. Each gets a sheet for the same piece, written for their instrument. You hand out only the sheet each player needs, not the whole library. If a page is missing, they play from a simpler version instead of stopping.",
    [
      ["The piece", "Your app."],
      ["A sheet for each instrument", "A catalog for each language."],
      ["Only the sheet they need", "Load one language."],
      ["The simpler version", "The fallback language."]
    ]
  ],
  flow: [
    "1. Find the language from the URL or the user's setting",
    "2. Load the catalog for this language and page",
    "3. A provider passes it to the app",
    "4. Components ask for a message by key, with values",
    "5. Missing messages use the fallback and are reported"
  ],
  who: ["language", "load", "provide", "ask by key", "fallback"],
  read: "Components know keys and values. They never know which language is active.",
  explain: [
    "In a translated app, a component does not contain text. It asks for a message: `t('cart.items', { count: 3 })`. The messages are in one file for each language, called a catalog. A provider at the top loads the right catalog and gives the function `t` to all components. Libraries such as FormatJS (react-intl), i18next, next-intl and Lingui do this work. They differ in details, but the idea is the same.",
    "Messages need rules. ICU MessageFormat writes these rules inside the message: `{count, plural, one {# item} other {# items}}`. The `#` becomes the number. A Polish translator can add `few` and `many` without any change in the code. With `select` you choose by a word, for example a role. Links inside sentences work with tags: `I accept the <link>terms</link>`. The translator moves the tag to the right place, and your code decides what the link is.",
    "Then think about loading. Twenty languages with 200 KB each should not be in your bundle. Load only the active one with a dynamic import, and split it by page if it is large. On a server you can choose the messages for each request and send only what client components need. Finally, plan for missing texts. New features are often released before all translations are ready. Show the fallback language, report the key, and let the build fail only if the source language itself has a gap."
  ],
  steps: [
    ["Use a library", "Choose one that supports ICU, TypeScript and your framework.", "Plurals, caching and loading are solved and tested."],
    ["Write messages as whole sentences", "With named gaps, a plural where there is a number, and a comment for translators.", "'Open' could be a verb or a state. Only context makes it clear."],
    ["Handle links with tags", "`t.rich('terms', { link: (text) => <a href='/terms'>{text}</a> })`.", "Cutting the sentence into three messages forces English word order on everyone."],
    ["Load one language", "`await import('./messages/' + locale + '.json')`.", "Users do not pay for nineteen languages they can't read."],
    ["Define the fallback", "For example `de-AT` → `de` → `en`, and report each missing key.", "A button with English text is better than a button with no text."],
    ["Check it automatically", "Typed keys, a check for equal placeholders, and a pseudo-locale in tests.", "A typo in a key should fail in the build and not in front of a user."]
  ],
  detail: {
    gives: "Texts that translators can change without developers, and small downloads for every user.",
    not: "A library does not give you good translations. Screenshots, comments and a review by a native speaker do."
  },
  tables: [
    {
      at: 2,
      title: "ICU MessageFormat in five examples",
      head: ["Need", "Message"],
      rows: [
        ["Gap", "`Hello {name}`"],
        ["Plural", "`{count, plural, =0 {No items} one {# item} other {# items}}`"],
        ["Choice", "`{role, select, admin {Manage users} other {View users}}`"],
        ["Number and date", "`{price, number, ::currency/EUR}` and `{day, date, medium}`"],
        ["Link", "`I accept the <link>terms</link>`"]
      ],
      note: "`other` is required in plural and select. `=0` is an exact number and wins over the categories."
    },
    {
      at: 4,
      title: "Where should the messages come from?",
      head: ["Way", "Good", "Less good"],
      rows: [
        ["All languages in the bundle", "Simple", "Every user downloads everything"],
        ["Dynamic import for each language", "Small, cached, works offline later", "New texts need a deployment"],
        ["From a server or CDN at run time", "Texts change without a deployment", "One more request, and it can fail"],
        ["Rendered on the server", "Text is already in the HTML", "Client components still need their messages"]
      ],
      note: "Start with the second row, or the fourth in a framework such as Next.js."
    }
  ],
  more: {
    2: {
      how: "A tiny version of the plural rule, to see what the library does:",
      lang: "js",
      code: "const messages = {\n  en: { zero: 'Your cart is empty', one: '# item', other: '# items' },\n  pl: { zero: 'Koszyk jest pusty', one: '# produkt', few: '# produkty', many: '# produktów', other: '# produktu' },\n};\nconst items = (locale, n) => {\n  const m = messages[locale];\n  const text = n === 0 ? m.zero : m[new Intl.PluralRules(locale).select(n)] ?? m.other;\n  return text.replace('#', n);\n};\nfor (const n of [0, 1, 3, 5]) console.log(items('en', n), '|', items('pl', n));",
      out: "Your cart is empty | Koszyk jest pusty\n1 item | 1 produkt\n3 items | 3 produkty\n5 items | 5 produktów",
      see: "The code never mentions English or Polish grammar. All of it is in the messages."
    }
  },
  staff: [
    "Once you're comfortable with the setup, connect it to a translation platform: extraction in CI sends new texts out, and finished ones come back as a pull request.",
    "Delete unused messages regularly. Old keys cost money in every language.",
    "Keep messages on the server where possible. With Server Components, most texts never need to reach the browser as JSON.",
    "Treat messages as code for security. A translated text should not be able to insert HTML."
  ],
  deeper: {
    titles: ["Automatic exchange with translators", "Removing old messages", "Messages on the server", "Safe rich text"],
    next: ["intl-apis", "i18n-basics", "i18n-at-scale"]
  },
  practice: {
    title: "Turn these into messages",
    after: 3,
    points: [
      ["`'Hi ' + name + '!'`", "`Hi {name}!`"],
      ["`n + ' result' + (n === 1 ? '' : 's')`", "`{n, plural, one {# result} other {# results}}`"],
      ["`Read our <a>guide</a> first`", "`Read our <link>guide</link> first`"]
    ]
  },
  senior: {
    layers: {
      title: "What goes wrong in translated apps",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["`cart.items` is shown as text", "Missing key and no fallback", "Fallback language, typed keys"],
        ["A short flash of English", "The catalog is loaded after the first render", "Load it before rendering, or render on the server"],
        ["'{nmae}' appears", "The translator changed a placeholder", "Compare placeholders in CI"],
        ["The bundle grew by 1 MB", "All catalogs were imported", "Dynamic import for each language"],
        ["The date stays English after switching", "`Intl` was called without the locale", "Use the library's formatters"]
      ],
      note: "The third row is easy to check with a small script and saves many bugs."
    },
    groups: [["Key or sentence as the id?", [
      ["Key: `checkout.pay`", "Stable when the English text changes. You need to look up the text."],
      ["Sentence: `Pay now`", "Easy to read. A small change in English creates a new message."],
      ["Same English, different meaning", "Use two messages: 'Order' as a noun and as a verb."]
    ]]],
    measure: ["Missing messages for each language and release.", "KB of messages for each page.", "Days from a new text to its translation."],
    code: {
      lang: "js",
      src: "const names = (s) => [...s.matchAll(/\\{(\\w+)/g)].map((m) => m[1]).sort().join();\nconst en = { hi: 'Hello {name}', left: '{days} days left' };\nconst de = { hi: 'Hallo {nmae}', left: 'Noch {days} Tage' };\nfor (const key in en) if (names(en[key]) !== names(de[key])) console.log('check', key + ':', names(en[key]), '!=', names(de[key]));",
      see: "`check hi: name != nmae`. Run a check like this for every language before merging."
    },
    add: "A strong answer uses a library with ICU messages, loads one language, plans the fallback chain, keeps links inside the sentence, and checks keys and placeholders automatically."
  },
  sources: [
    ["FormatJS: ICU Message syntax", "https://formatjs.github.io/docs/core-concepts/icu-syntax/"],
    ["next-intl: Rendering translations", "https://next-intl.dev/docs/usage/translations"],
    ["i18next: Fallback", "https://www.i18next.com/principles/fallback"]
  ],
  code: `// messages/en.json
// {
//   "cart.title": "Your cart",
//   "cart.items": "{count, plural, =0 {Your cart is empty} one {# item} other {# items}}",
//   "cart.terms": "By ordering you accept our <link>terms</link>."
// }

import { IntlProvider, FormattedMessage, useIntl } from 'react-intl';
import en from './messages/en.json';                       // the fallback is always there

// 1. Only the active language is loaded
const loaders = {
  en: () => Promise.resolve({ default: en }),
  de: () => import('./messages/de.json'),
  pl: () => import('./messages/pl.json'),
};

export async function loadMessages(locale) {
  const language = locale.split('-')[0];                   // de-AT -> de
  const load = loaders[locale] ?? loaders[language] ?? loaders.en;
  try {
    const { default: messages } = await load();
    return { ...en, ...messages };                         // English fills the gaps
  } catch (error) {
    reportError(error);                                    // file could not be loaded
    return en;
  }
}

// 2. Load before the first render, so there is no flash
export async function start(root, locale) {
  const messages = await loadMessages(locale);
  document.documentElement.lang = locale;
  root.render(
    <IntlProvider locale={locale} messages={messages} defaultLocale="en">
      <Cart count={3} />
    </IntlProvider>,
  );
}

// 3. Components know only keys and values
function Cart({ count }) {
  const intl = useIntl();
  return (
    <section aria-label={intl.formatMessage({ id: 'cart.title' })}>
      <h2><FormattedMessage id="cart.title" /></h2>
      <p><FormattedMessage id="cart.items" values={{ count }} /></p>
      <small>
        <FormattedMessage
          id="cart.terms"
          values={{ link: (text) => <a href="/terms">{text}</a> }}   // the translator places it
        />
      </small>
    </section>
  );
}`,
  walk: [
    "The messages are complete sentences. The plural rule and the place of the link are in the message.",
    "Each language has its own file and is downloaded only when needed.",
    "`loadMessages` mixes English with the active language, so a missing text appears in English. If the file cannot be loaded, the app still works.",
    "The messages are loaded before the first render, and `lang` is set at the same time.",
    "The component contains no text. The link is given as a function, so it can stand anywhere in the sentence."
  ],
  blocks: {
    main: ["jsx", "react-intl with lazy loading and a fallback"],
    intro: "The fallback chain on its own:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "From the most exact language to the safest",
        src: "const catalogs = {\n  en: { pay: 'Pay now', help: 'Help' },\n  de: { pay: 'Jetzt bezahlen', help: 'Hilfe' },\n  'de-CH': { help: 'Hilfe & Kontakt' },\n};\nconst chain = (locale) => [...new Set([locale, locale.split('-')[0], 'en'])];\nfunction t(locale, key) {\n  for (const l of chain(locale)) if (catalogs[l]?.[key]) return catalogs[l][key] + ' (' + l + ')';\n  return key;\n}\nconsole.log(chain('de-CH').join(' -> '));\nconsole.log(t('de-CH', 'help'), '|', t('de-CH', 'pay'), '|', t('fr', 'pay'));",
        out: "de-CH -> de -> en\nHilfe & Kontakt (de-CH) | Jetzt bezahlen (de) | Pay now (en)",
        notes: ["Swiss German needs only the few texts that are different."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "langs", label: "Languages", min: 1, max: 30, value: 12 },
      { id: "kb", label: "KB of messages for each language", min: 10, max: 300, step: 10, value: 80 },
      { id: "lazy", label: "Load only the active one? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const kb = v.lazy ? v.kb : v.kb * v.langs;
      return `Each user downloads <b style='color:${kb > 300 ? "#f87171" : "#4ade80"}'>${kb} KB</b> of messages. ${v.lazy ? "Only their own language." : `They can read only ${v.kb} KB of it.`}`;
    }
  },
  exercises: [
    ["Write the message", "Show 'No results', '1 result' or '5 results'. Write it in ICU format.", "Three cases, one message.", "`{count, plural, =0 {No results} one {# result} other {# results}}`"],
    ["Fix the link", "Three messages are joined: 'Please read our', 'privacy policy', 'before you continue.'. What is the problem, and what is better?", "Can a translator change the order?", "The order is fixed to English. Use one message: `Please read our <link>privacy policy</link> before you continue.`"],
    ["Find the flash", "Users with German settings see English for half a second. Why?", "When is the catalog loaded?", "It is loaded in an effect after the first render. Load it before rendering, or render the right language on the server."]
  ],
  myths: [
    ["Translation means a JSON file with words.", "It needs whole sentences, plural rules, context and a process."],
    ["You should reuse 'Open' everywhere.", "The same English word can need different translations. Use one message for each meaning."],
    ["A missing translation should stop the release.", "Use a fallback and report it. Only the source language must be complete."],
    ["Developers should write plural logic in components.", "Put it into the message, because translators know the forms."],
    ["All languages can be in the bundle, text is small.", "Twelve languages with 80 KB are almost 1 MB."]
  ],
  mistakes: [
    "Cutting a sentence into pieces around a link.",
    "Sending keys to translators without context.",
    "Loading messages after the first render.",
    "Putting translated text into `dangerouslySetInnerHTML`."
  ],
  say: "I keep all texts in catalogs, one file for each language, and components ask for a message by key with values. I use a library like react-intl or next-intl, because plurals and loading are solved there. Messages are whole sentences in ICU format, so the plural rule is inside the message. English has one and other, and a Polish translator adds few and many without touching the code. For links I use tags inside the sentence, so the translator can move them, and the code decides what the tag renders. I load only the active language with a dynamic import, before the first render, or render it on the server, so there's no flash and no extra languages in the bundle. For missing texts there's a fallback chain, like de-CH, then de, then English, and each missing key is reported. In CI I check typed keys and compare placeholders between languages, and I test with a pseudo-locale to find hard-coded texts. Translators also get context, because a word like Open can be a verb or a state.",
  follow: [
    "Show one ICU plural message. It proves you have really done this.",
    ["How does this work with Server Components?", "Load messages for each request on the server and render text there. Pass only the few messages that client components need."],
    ["How do you get typed keys?", "Create the key type from the source catalog: `type Key = keyof typeof en`."],
    ["How do you translate error messages from an API?", "The API sends a code and values. The client maps the code to a message."],
    ["How do you switch the language without a reload?", "Load the new catalog, then update the provider, `lang`, `dir` and the URL."]
  ],
  check: [
    ["What does `#` mean in an ICU plural?", "The formatted number."],
    ["How do you keep a link inside a translated sentence?", "With a tag in the message and a function in the code that renders it."]
  ],
  quiz: [
    ["Which plural form must always be there?", "`other`."],
    ["Why load messages before the first render?", "Otherwise users see a flash of the wrong language or of keys."],
    ["What is a fallback chain?", "The order of languages to try, such as `de-CH`, `de`, `en`."],
    ["Why do translators need context?", "The same English word can have several meanings."]
  ],
  keys: [
    "Keys and values in components, sentences in catalogs.",
    "ICU: gaps, plural, select, tags.",
    "Load one language, before the first render.",
    "Fallback and report, never an empty button."
  ],
  moreKeys: ["Check placeholders in CI.", "One message for each meaning."],
  rule: "Components ask, catalogs answer, and translators decide how the sentence is built.",
  portal: {
    good: [
      "One catalog for each language. Components use keys and values through a provider (react-intl, next-intl, i18next).",
      "ICU messages hold plurals, choices and link tags, so grammar stays out of the code.",
      "Load only the active language before rendering, with a fallback chain (`de-CH` → `de` → `en`) and reports for missing keys."
    ],
    code: { lang: "jsx", tags: ["i18n", "react"], src: "// \"{count, plural, =0 {Empty} one {# item} other {# items}}\"\n<FormattedMessage id=\"cart.items\" values={{ count }} />" }
  }
});
