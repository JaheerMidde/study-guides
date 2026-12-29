(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('translating-react-app', {
    schema: 3,
    id: 'translating-react-app',
    track: 'i18n',
    order: 5,
    level: 'Medium',
    title: 'Translating a React app: message catalogs, ICU MessageFormat, loading locales and fallbacks',
    concepts: ['internationalisation', 'react', 'message catalogs', 'code splitting'],
    verified: '2026-12-29',
    goal: 'After this guide you can translate a React app: messages in files, plurals inside the message, only one language loaded, and a replacement when something is missing.',
    ask: ['How many languages, and who translates: people in the team or an agency?', 'Is the page rendered on the server too?', 'May people **change** the language, and should the address show it?', 'What should happen if a translation is not ready yet?', 'Are there already messages in some format?'],
    plain: 'Your shop is in English, and now Hindi and German are to be added. How do the texts get out of the components, how does the right language get in, and what happens if a translation is missing?',
    start: {
      know: 'You know that one stores whole sentences with gaps, and that `Intl.PluralRules` knows the plural forms.',
      need: 'Now we build this into a React app. The basic idea: a component knows only a **key**. Which sentence belongs to it is decided elsewhere.'
    },
    words: [
      ['Message', 'One translatable text, a whole sentence.'], ['Key', 'The name of a message, for example `cart.count`.'], ['Catalogue', 'A file with all messages of one language.'], ['ICU MessageFormat', 'A way of writing for gaps, plurals and choices.'], ['plural', 'Chooses by number.'], ['select', 'Chooses by word.'], ['Rich text', 'A message with a link or bold text in it.'], ['Provider', 'Hands language and messages to all components.'], ['Fallback', 'The language that is taken if a text is missing.'], ['Extraction', 'A tool collects all messages from the code.'], ['Pseudo-locale', 'An invented language for testing.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Take the sentences out and give them keys.', 'Write plurals and links **in** the message.', 'Load only one language.', 'Have a chain for missing texts.', 'Change the language without flickering.', 'Check everything before the release.'] }
    ],
    lesson: [
      {
        title: 'Keys instead of sentences',
        body: [
          { word: ['Key', 'In the component there is only the name. The sentence stands in a file:'] },
          { word: ['Catalogue', 'One file for each language, all with the same keys:'] },
          { code: { label: 'en.json, de.json and a component', lang: 'jsx', src: "// en.json\n{ \"cart.title\": \"Your cart\", \"cart.greeting\": \"Hello {name}!\" }\n\n// de.json\n{ \"cart.title\": \"Ihr Warenkorb\", \"cart.greeting\": \"Hallo {name}!\" }\n\n// Cart.jsx\n<h1><FormattedMessage id=\"cart.title\" /></h1>\n<p><FormattedMessage id=\"cart.greeting\" values={{ name }} /></p>" } },
          { word: ['Message', 'Always a **whole** sentence. Never `t(\'you.have\') + count + t(\'items\')`: in other languages the words stand in a different order.'] },
          'We use react-intl here (`FormattedMessage`). i18next and next-intl work in the same way, only the names are different.',
          { think: { q: 'Why `cart.title` and not simply the English sentence as the key?', a: 'If you improve the English sentence, all translations would lose their key. And one word such as "Order" may be two different ones in German.' } }
        ]
      },
      {
        title: 'Plurals inside the message',
        body: [
          { word: ['ICU MessageFormat', 'A widely used way of writing. Almost all libraries and translation tools understand it.'] },
          { word: ['plural', 'The forms stand **in the message**. So Polish may have four and English two, without the component knowing:'] },
          { lines: { title: 'Reading a message', lang: 'text', rows: [
            ['{count, plural,', 'Decide by the number `count`.'],
            ['  =0 {Your cart is empty.}', 'Exactly 0.'],
            ['  one {# article}', 'The form "one". `#` is the number.'],
            ['  other {# articles}}', 'Everything else. This one must always exist.']
          ] } },
          { word: ['select', 'The same with words: `{status, select, sent {Sent} packed {Packed} other {Open}}`.'] },
          { play: { id: 'icu', title: 'Try it: a tiny ICU for plurals', js: "function format(message, values, locale) {\n  return message\n    .replace(/\\{(\\w+), plural,((?:\\s*[=\\w]+ \\{[^}]*\\})+)\\s*\\}/g, (_, name, forms) => {\n      const table = Object.fromEntries([...forms.matchAll(/([=\\w]+) \\{([^}]*)\\}/g)].map(m => [m[1], m[2]]));\n      const n = values[name];\n      const text = table['=' + n] ?? table[new Intl.PluralRules(locale).select(n)] ?? table.other;\n      return text.replace('#', n);\n    })\n    .replace(/\\{(\\w+)\\}/g, (_, name) => values[name]);\n}\n\nconst en = '{name}: {count, plural, =0 {nothing yet} one {# article} other {# articles}}';\nconst pl = '{name}: {count, plural, one {# produkt} few {# produkty} many {# produktów} other {# produktu}}';\nfor (const count of [0, 1, 3, 5]) {\n  console.log(format(en, { name: 'Asha', count }, 'en'), '|', format(pl, { name: 'Asha', count }, 'pl'));\n}", task: 'Add `=1 {exactly one}` to the English message. Which one wins, `=1` or `one`?' } },
          { think: { q: 'A translator deletes `other`. What happens?', a: 'With all numbers for which there is no form, there is no text. So a check before the release must find this.' } }
        ]
      },
      {
        title: 'What happens to a message inside?',
        body: [
          '`{count, plural, one {# article} other {# articles}}` is a small language. The library reads it like any other language: first divide it into pieces, then build a tree, then walk through it.',
          { code: { label: 'the tree of the message', lang: 'js', src: "[\n  { type: 'plural', name: 'count', options: {\n    one:   [{ type: 'number' }, { type: 'text', value: ' article' }],\n    other: [{ type: 'number' }, { type: 'text', value: ' articles' }],\n  } }\n]" } },
          'Reading costs time, writing out is cheap. So a library reads each message only once and keeps the tree. Or even better: a tool reads all of them **when building**, and the browser gets finished trees. Then the reader does not need to be sent along at all.',
          { play: { id: 'compile', title: 'Try it: read once, use often', task: 'Count how often `parse` runs. Then remove the cache.', js: "let parsed = 0;\nfunction parse(message) {                                  // only {name} gaps, no plurals\n  parsed++;\n  return message.split(/(\\{\\w+\\})/).filter(Boolean).map(p => p[0] === '{' ? { gap: p.slice(1, -1) } : { text: p });\n}\nconst cache = new Map();\nfunction format(message, values) {\n  if (!cache.has(message)) cache.set(message, parse(message));\n  return cache.get(message).map(p => p.text ?? (p.gap in values ? values[p.gap] : `{${p.gap}}`)).join('');\n}\nfor (const name of ['Asha', 'Ravi', 'Meena']) console.log(format('Hello {name}, welcome to {city}!', { name, city: 'Pune' }));\nconsole.log(format('Hello {Name}!', { name: 'Asha' }), '<- a wrong gap stays visible');\nconsole.log('read:', parsed, 'times');" } },
          'Two messages, two times reading, although four texts were written. With 300 messages on a page one notices this difference.',
          'And the last but one line shows why checks before the release are important. `{Name}` and `{name}` are two different gaps. No error, only a strange text on the page of somebody whose language nobody in the team reads.',
          "A detail for translators: whoever needs a real bracket in the text writes it in single quotes, `'{'`. And an apostrophe as in \"don't\" can surprise. In ICU it is doubled if necessary: `don''t`.",
          { think: { q: 'Why does the message with the gap `{count, plural, …}` contain the whole sentence in each branch, and not only the word?', a: 'Because in many languages other words change too: "is" and "are", endings, articles. The translator needs the whole sentence.' } }
        ]
      },
      {
        title: 'Links in the middle of a sentence',
        body: [
          { word: ['Rich text', '"By ordering you accept the **terms**." The word "terms" should be a link. Do not cut the sentence into three pieces. Put a tag into the message:'] },
          { code: { label: 'tags as placeholders', lang: 'jsx', src: "// \"order.terms\": \"By ordering you accept the <link>terms</link>.\"\n// \"order.terms\": \"Mit der Bestellung akzeptieren Sie die <link>AGB</link>.\"\n\n<FormattedMessage\n  id=\"order.terms\"\n  values={{ link: text => <a href=\"/terms\">{text}</a> }}\n/>" } },
          'The translator decides **which words** are the link and where they stand. You decide **what** a link is. The address does not belong in the translation.',
          'For attributes such as `aria-label` and `placeholder` you need text and not an element: `const intl = useIntl()` and `intl.formatMessage({ id: \'search.label\' })`.',
          { think: { q: 'Which texts are most often forgotten when translating?', a: 'Those that one does not see: `aria-label`, `alt`, the title of the page, error messages and mails.' } }
        ]
      },
      {
        title: 'Load only one language',
        body: [
          { word: ['Provider', 'At the very top a component hands language and messages to all others:'] },
          { code: { label: 'App.jsx', lang: 'jsx', src: "<IntlProvider locale={locale} messages={messages} defaultLocale=\"en\">\n  <Shop />\n</IntlProvider>" } },
          'If you import all catalogues, everybody loads all languages. With `import()` only the chosen one comes:',
          { lines: { title: 'loadMessages.js', lang: 'js', rows: [
            ['const cache = new Map();', 'Language to promise. It lies outside the component, so that it survives each render.'],
            ['export function loadMessages(locale) {', 'Called at each render with the present language.'],
            ['  if (!cache.has(locale)) {', 'Only the first time.'],
            ['    cache.set(locale, import(`./messages/${locale}.json`)', 'The build tool makes one file per language.'],
            ['      .then(module => module.default));', 'A JSON file arrives as a module. The content is in `default`.'],
            ['  }', 'The end of `if (!cache.has(locale))`.'],
            ['  return cache.get(locale);', 'Always the **same** promise. Important for `use`.'],
            ['}', 'The end of `export function loadMessages(locale)`.']
          ] } },
          { stepper: 'load' },
          { think: { q: 'In a component you write `use(loadMessages(locale))`. Why must it be the same promise?', a: 'React remembers by the promise whether it is finished. A new one with each drawing would mean waiting for ever.' } }
        ]
      },
      {
        title: 'When a text is missing',
        body: [
          { word: ['Fallback', 'A new sentence is finished in English, but not yet in German. Nobody should see an empty place. So the languages are laid over each other like sheets:'] },
          { play: { id: 'chain', title: 'Try it: the chain', js: "const files = {\n  en: { title: 'Your cart', pay: 'Pay now', gift: 'Gift wrapping' },\n  de: { title: 'Ihr Warenkorb', pay: 'Jetzt bezahlen' },\n  'de-AT': { pay: 'Jetzt zahlen' },\n};\n\nfunction messagesFor(locale) {\n  const chain = [...new Set([locale, locale.split('-')[0], 'en'])];\n  console.log(locale + ':', chain.join(' -> '));\n  return Object.assign({}, ...chain.reverse().map(name => files[name] ?? {}));\n}\n\nconsole.log(messagesFor('de-AT'));\nconsole.log(messagesFor('fr'));", task: 'Which three of the Austrian texts come from which file? What does somebody see who wants French?' } },
          'Report a missing text to yourselves (`onError` in the provider), but do not stop the page because of it.',
          { demo: 0 },
          { think: { q: 'Is it better to show the English sentence or the key `cart.gift`?', a: 'For customers the sentence. During development the key, highlighted in colour, so that one notices it.' } }
        ]
      },
      {
        title: 'Change, and check',
        body: [
          'When changing the language three things belong together: load the messages, keep the old page visible until they are there (`startTransition`), and set `lang` on `<html>`. Otherwise a screen reader reads German with an English voice.',
          { word: ['Extraction', 'A tool such as `formatjs extract` goes through the code and writes all keys into a file. The translators get exactly this one.'] },
          'A check before the release then compares the languages:',
          { table: { title: 'What does it find?', head: ['Finding', 'Consequence'], rows: [['a key is missing in German', 'warning: the fallback applies'], ['`{name}` is spelt `{Name}`', '**stop**: the gap stays empty'], ['`other` is missing in a plural', '**stop**'], ['a key is no longer used', 'warning: delete it']] } },
          { word: ['Pseudo-locale', 'And an invented language such as "[Ýôûr çårt ~~~]" shows you at once which texts are not yet translatable, and where longer texts do not fit.'] },
          { demo: 1 },
          { think: { q: 'Should the language stand in the address, `/de/cart`?', a: 'For pages that are to be found, yes: then each language has its own address, and one can send a link. In an app behind a sign-in the setting is enough.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Server Components', body: [
        'With next-intl the server renders the texts, and the browser does not load any catalogue at all for them. Only client components that translate themselves need their messages.'
      ] },
      { title: 'Safe keys', body: [
        'With TypeScript you can derive the type from the English file: `keyof typeof en`. Then a spelling mistake in a key is an error while writing.'
      ] },
      { title: 'Notes for translators', body: [
        'With "Order" nobody knows whether it is a verb or a noun. Give a description along: `description: "Button: sends the order"`. This is the cheapest way to better translations.'
      ] },
      { title: 'A choice of languages', body: [
        'Write each language in its own name: Deutsch, हिन्दी, English. No flags: they stand for countries, and not for languages.'
      ] }
    ],
    walk: [
      'The whole thing for a small cart, with react-intl:',
      { code: { label: 'messages.js', lang: 'jsx', src: "import { IntlProvider, FormattedMessage, useIntl } from 'react-intl';\n\nconst cache = new Map();\nexport function loadMessages(locale, load) {\n  if (!cache.has(locale)) {\n    const chain = [...new Set([locale, locale.split('-')[0], 'en'])];     // de-AT, de, en\n    cache.set(locale, Promise.all(chain.map(name => load(name).catch(() => ({}))))\n      .then(files => Object.assign({}, ...files.reverse())));             // en first, de-AT on top\n  }\n  return cache.get(locale);\n}\n\nexport function Messages({ locale, load, children }) {\n  const messages = use(loadMessages(locale, load));\n  useEffect(() => { document.documentElement.lang = locale; }, [locale]);\n  return (\n    <IntlProvider locale={locale} defaultLocale=\"en\" messages={messages}\n      onError={error => console.warn(error.message)}>\n      {children}\n    </IntlProvider>\n  );\n}" } },
      { code: { label: 'Shop.jsx', lang: 'jsx', src: "export function Shop({ load }) {\n  const [locale, setLocale] = useState('en');\n  const [waiting, startTransition] = useTransition();\n  return (\n    <>\n      <label>\n        Language{' '}\n        <select value={locale} disabled={waiting}\n          onChange={event => startTransition(() => setLocale(event.target.value))}>\n          <option value=\"en\">English</option>\n          <option value=\"de\">Deutsch</option>\n          <option value=\"hi\">हिन्दी</option>\n        </select>\n      </label>\n      <Suspense fallback={<p>…</p>}>\n        <Messages locale={locale} load={load}><Cart count={3} /></Messages>\n      </Suspense>\n    </>\n  );\n}\n\nexport function Cart({ count }) {\n  const intl = useIntl();\n  return (\n    <section aria-label={intl.formatMessage({ id: 'cart.title' })}>\n      <h1><FormattedMessage id=\"cart.title\" /></h1>\n      <p><FormattedMessage id=\"cart.count\" values={{ count }} /></p>\n      <p>\n        <FormattedMessage id=\"cart.terms\"\n          values={{ link: text => <a key=\"terms\" href=\"/terms\">{text}</a> }} />\n      </p>\n    </section>\n  );\n}\n\n// load = name => import(`./messages/${name}.json`).then(module => module.default)" } },
      { lines: { title: 'The important lines', lang: 'jsx', rows: [
        ['.catch(() => ({}))', 'If a file does not exist, the next one in the chain applies.'],
        ['files.reverse()', 'The later one wins. So the most exact language comes last.'],
        ['startTransition(…)', 'The old language stays visible until the new one is there.'],
        ['document.documentElement.lang', 'For screen readers, hyphenation and the translation function of the browser.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Putting sentences together from pieces.', right: 'One message with gaps and tags.' },
      { wrong: '`if (locale === \'de\')` in a component.', right: 'Components know only keys.' },
      { wrong: 'Importing all catalogues.', right: '`import()` with the language in the name.' },
      { wrong: 'An empty place when a translation is missing.', right: 'A chain down to English, and a report.' },
      { wrong: 'Forgetting `lang` on `<html>` when changing.', right: 'Set it as well.' },
      { wrong: 'A flag for a language.', right: 'The name of the language: Deutsch, हिन्दी.' }
    ],
    say: [
      'Components know keys and values. The sentences stand in one file per language.',
      'Plurals and choices are in the message itself, in ICU. So Polish may have four forms without my changing any code.',
      'I load only one language and lay it over its fallbacks: de-AT over de over English.',
      'A missing translation is a warning, a broken one stops the release.'
    ],
    follow: [
      ['What about languages from right to left?', 'The messages are only text. I set `dir="rtl"` together with `lang`, and use `margin-inline-start` instead of `margin-left` in CSS.'],
      ['Texts change often. Do we have to release each time?', 'If they come from the code repository, yes. One can also load them from a translation service. Then one needs a cache and a finished copy in case the service fails.'],
      ['Do the finished libraries make the page large?', 'The part that reads ICU is the largest. One can compile the messages while building and leave this part out.'],
      ['How do you begin with an old app?', 'One page at a time. A lint rule forbids new fixed texts, and the pseudo-locale shows what is still missing.'],
      ['How does a message format work inside?', 'The text is read into a tree once: fixed parts, gaps, plural branches. Then only the values are filled in. The reading can already happen when building, then the browser saves both time and code.']
    ],
    quiz: [
      ['What does a component know?', 'The key and the values, not the sentence.'],
      ['Which form must exist in every plural?', '`other`.'],
      ['How does a link get into a message?', 'As a tag, for which the component hands in a function.'],
      ['How do you load only one language?', 'With `import()` and the language in the file name.'],
      ['What does the chain look like for de-AT?', 'de-AT, de, en.'],
      ['What do you set on `<html>`?', '`lang`, and `dir` if necessary.'],
      ['How often should one message be read (parsed)?', 'Once. Then the finished tree is used again and again.']
    ],
    takeaways: [
      'Keys in the code, sentences in the file.',
      'Plurals belong in the message.',
      'Load one language, keep the promise.',
      'A chain for what is missing.',
      'Check gaps and forms before the release.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 200', title: 'From the key to the sentence',
        desc: 'Component gives key and value. The catalogue of the language gives the message. The library fills it: 3 Artikel.',
        caption: 'Changing the language only exchanges the box in the middle.',
        svg: `${B(6, 14, 130, 52, 'f-blue', 'cart.count', 'key, count: 3')}${A('M136 40 H158')}${B(162, 14, 192, 52, 'f-yellow', 'de.json', 'one, other')}${A('M258 66 V96')}${B(162, 100, 192, 44, 'f-grey', 'fill the gaps')}${A('M162 122 H140')}${B(6, 100, 130, 44, 'f-green', '3 Artikel')}${T(180, 180, 'component, catalogue, library, screen', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'load', viewBox: '0 0 360 180', title: 'Changing without flickering',
        desc: 'English shown. Choose German: file is loaded, English stays. File there: German shown at once.',
        svg: frames([['English', 'f-green', ['en'], 'The page is in English. Only en.json has been loaded.'], ['English', 'f-yellow', ['en', 'de …'], 'You choose Deutsch. The file is being loaded, and the old page stays visible.'], ['Deutsch', 'f-green', ['en', 'de'], 'It is there. React changes everything at once.'], ['English', 'f-green', ['en', 'de'], 'Back to English: nothing is loaded any more.']].map(([p, c, f, t]) => [t, `${T(80, 20, 'on the screen', 'd-dim d-small d-mid')}${B(10, 32, 140, 100, c, p)}${T(270, 20, 'loaded', 'd-dim d-small d-mid')}${f.map((s, i) => B(200, 32 + i * 54, 140, 46, s.includes('…') ? 'f-yellow d-dash' : 'f-blue', s.replace(' …', '') + '.json', ...(s.includes('…') ? ['is loading'] : []))).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Where does the text come from?',
        intro: 'Choose a language and a key.',
        markup: `<div class="demo-controls"><label>Language <select class="wf-l"><option>de-AT</option><option>de</option><option>hi</option><option>fr</option></select></label><label>Key <select class="wf-k"><option value="title">cart.title</option><option value="pay">cart.pay</option><option value="gift">cart.gift</option></select></label></div><div class="demo-stage"><b class="wf-o"></b></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const F = { en: { title: 'Your cart', pay: 'Pay now', gift: 'Gift wrapping' }, de: { title: 'Ihr Warenkorb', pay: 'Jetzt bezahlen' }, 'de-AT': { pay: 'Jetzt zahlen' }, hi: { title: 'आपका कार्ट' } };
          function draw() { const l = $('.wf-l').value, k = $('.wf-k').value, chain = [...new Set([l, l.split('-')[0], 'en'])], hit = chain.find(c => F[c]?.[k]); $('.wf-o').lang = hit; G.put($('.wf-o'), F[hit][k]); G.put($('.wf-r'), 'Looked in ' + chain.slice(0, chain.indexOf(hit) + 1).join(', then ') + '.' + (hit === 'en' ? ' Report: a translation is missing.' : ' Found in ' + hit + '.')); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'English is complete, because it is the language in which you write. So there is always something.'
      },
      {
        title: 'Warning or stop?',
        intro: 'The check before the release finds this. What should happen?',
        markup: `<div class="demo-stage"><b class="ws-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Warning</button><button type="button" data-a="1">Stop</button><button type="button" class="ws-n">Next</button></div><p class="demo-readout ws-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The Hindi text for a new button is missing', 0, 'The English one appears. Not nice, but usable.'], ['In German it says {Name} instead of {name}', 1, 'The name would be missing in the sentence, or the text would not appear at all.'], ['The closing </link> is missing', 1, 'The message cannot be read. It is broken.'], ['The Polish plural has no "few"', 1, 'With 2, 3 and 4 the grammar would be wrong.'], ['A key is no longer used anywhere', 0, 'It disturbs nobody. Delete it when there is time.']]; let at = 0;
          function draw() { G.put($('.ws-q'), Q[at][0]); G.put($('.ws-r'), 'Finding ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ws-r'), (+b.dataset.a === a ? 'I agree. ' : 'I would take ' + (a ? 'stop' : 'warning') + '. ') + w); });
          $('.ws-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Missing is bearable, broken is not.'
      }
    ],
    prereqs: [['intl-apis', 'plurals, dates, numbers'], ['react-lazy-code-splitting', 'load a part later'], ['i18n-basics', 'language, region, direction']],
    related: ['intl-apis', 'i18n-at-scale', 'design-frontend-i18n', 'react-lazy-code-splitting', 'rtl-layout'],
    staff: [
      'New meaning, new key.',
      'Money and law need all languages, the rest may wait.',
      'Notes and pictures prevent bad translations.',
      'ICU is the way out of any library.'
    ],
    sources: [
      ['FormatJS: react-intl components', 'https://formatjs.github.io/docs/react-intl/components'],
      ['FormatJS: message syntax', 'https://formatjs.github.io/docs/core-concepts/icu-syntax'],
      ['Unicode ICU: formatting messages', 'https://unicode-org.github.io/icu/userguide/format_parse/messages/'],
      ['React: use', 'https://react.dev/reference/react/use'],
      ['React: useTransition', 'https://react.dev/reference/react/useTransition'],
      ['W3C: working with language in HTML', 'https://www.w3.org/International/questions/qa-html-language-declarations']
    ],
    portal: {
      good: ['Components know keys and values. Catalogue per locale, whole sentences, ICU plural/select with other, rich text tags for links (`link: text => <a>`), notes for translators.', 'Load one locale with `import(`./messages/${locale}.json`)`, keep the promise for `use`, merge de-AT over de over en, useTransition when switching, set lang (and dir) on html. Before the release: missing = warning, broken (names, tags, plural forms) = stop. Precompile messages to drop the parser.'],
      code: { lang: 'jsx', tags: ['i18n', 'react'], src: "const cache = new Map();\nfunction loadMessages(locale) {                                     // the same promise each time\n  if (!cache.has(locale)) {\n    const chain = [...new Set([locale, locale.split('-')[0], 'en'])];   // de-AT, de, en\n    cache.set(locale, Promise.all(chain.map(l => import(`./messages/${l}.json`).then(m => m.default)))\n      .then(files => Object.assign({}, ...files.toReversed())));\n  }\n  return cache.get(locale);\n}\n\nfunction Messages({ locale, children }) {\n  const messages = use(loadMessages(locale));                       // Suspense above, startTransition when switching\n  useEffect(() => { document.documentElement.lang = locale; }, [locale]);\n  return <IntlProvider locale={locale} defaultLocale=\"en\" messages={messages} onError={report}>{children}</IntlProvider>;\n}\n\n// \"cart.count\": \"{count, plural, =0 {Your cart is empty.} one {# article} other {# articles}}\"\n// \"cart.terms\": \"By ordering you accept the <link>terms</link>.\"\n<FormattedMessage id=\"cart.count\" values={{ count: 3 }} />\n<FormattedMessage id=\"cart.terms\" values={{ link: text => <a href=\"/terms\">{text}</a> }} />" }
    }
  });
})();
