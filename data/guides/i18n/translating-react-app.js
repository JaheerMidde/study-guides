(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the menu, what React waits for, the page, a note.
  const fr = (menu, wait, page, note, f = [gr, no, ok]) => `${T(12, 18, 'chosen language', S)}${B(12, 26, 150, 60, f[0], [menu, 'd-bold'])}${A('M166 56 H200')}${T(208, 18, 'the files', S)}${B(208, 26, 230, 60, f[1], ...wait.map(w => [w, 'd-small']))}${A('M442 56 H476')}${T(484, 18, 'on the page', S)}${B(484, 26, 224, 60, f[2], ...page.map((p, i) => [p, i ? S : 'd-bold']))}${T(12, 126, note)}`;

  registerGuide('translating-react-app', {
    schema: 2,
    id: 'translating-react-app', track: 'i18n', order: 5, level: 'Medium',
    title: 'Translating a React app: message catalogs, ICU MessageFormat, loading locales and fallbacks',
    concepts: ['internationalisation', 'react', 'message catalogs', 'code splitting'],
    verified: '2026-12-26',
    goal: 'Torben and Winifred run a darts evening with a small app: how many darts are left, who throws next, and which salad there is. Now guests come from Berlin, Vienna and Gdańsk. By the end of this guide you will be able to take the text out of the components, write messages with plurals and links, load **only one** language, and make sure that a missing translation never shows an empty button.',
    question: ['How do you organise translations in a React app?', 'How do you translate a sentence with a link in it?'],
    ask: [
      'How many languages, and who translates: people in the team or an agency?',
      'Is the page rendered on the server too?',
      'May people **change** the language, and should the address show it?',
      'What should happen if a translation is not ready yet?',
      'Are there already messages in some format?'
    ],
    plain: 'They want to hear that text is **data**, which comes from other people and at other times than the code. So it needs a clear format, a place of its own, a check in the pipeline, and a plan for gaps.',
    expects: [
      'Components know **keys** and values, never the language.',
      'Whole sentences, with named gaps.',
      'ICU for plurals and choices.',
      'Links as tags **in** the sentence, not three pieces.',
      'Only the chosen language is loaded.',
      'Fallback: `de-AT`, then `de`, then `en`.',
      'Gaps are found in the pipeline and not by guests.'
    ],
    words: [
      ['Message', 'One text for the user, usually a whole sentence.'],
      ['Catalog', 'All messages of one language, mostly a JSON file.'],
      ['Key', 'The name of a message in the code: `round.left`.'],
      ['Gap', 'A place for a value: `{count}`.'],
      ['ICU MessageFormat', 'A common way of writing messages that nearly all translation tools can read.'],
      ['plural', 'The ICU part that chooses by number.'],
      ['select', 'The ICU part that chooses by a word.'],
      ['Rich text', 'A message with tags: `<link>house rules</link>`.'],
      ['Provider', 'The component at the top that hands the words to all others.'],
      ['Source language', 'The one in which the texts are written first. Here English.'],
      ['Fallback', 'What steps in when something is missing.'],
      ['Chunk', 'A file of its own that the bundler makes for loading later.'],
      ['Extraction', 'A tool collects the messages from the code.'],
      ['Transition', 'React keeps the old page until the new one is ready.']
    ],
    prereqs: [
      ['intl-apis', 'plurals, dates, numbers'],
      ['react-lazy-code-splitting', 'load a part later'],
      ['i18n-basics', 'language, region, direction']
    ],
    analogy: {
      title: 'the breakfast card in a guest house',
      paras: [
        'In a small guest house, there is a drawer with breakfast cards, one for each language. On your table lies **one** card, yours, and not the whole pile. The kitchen does not know which card you had. It hears only "number 4, with two eggs". That is the key with its values.',
        'If a line is missing on the Austrian card, the host has written it in from the German one. And if it is missing there too, it stands there in English. Nobody gets an empty line and has to guess. In the evening, the host goes through all the cards and writes down which lines are still to be translated. The guests never do that work.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 210', title: 'Who knows what?',
        desc: 'A component knows the key round.left and the value count 3. The provider knows the language and has the words. The German file has the sentence with its two forms. Together they give: Noch 3 Pfeile.',
        caption: 'No component asks which language it is. That is why a new language needs no new code.',
        svg: `${B(12, 24, 200, 72, bl, ['component', 'd-bold'], ['round.left, count: 3', M])}${A('M216 60 H252')}${B(260, 24, 200, 72, ye, ['provider', 'd-bold'], ['knows the language: de', S])}${A('M464 60 H500')}${B(508, 24, 200, 72, ok, ['on the page', 'd-bold'], ['Noch 3 Pfeile', 'd-small'])}${A('M360 140 V104')}${B(140, 146, 440, 50, gr, ['de.json', 'd-bold'], ['{count, plural, one {Noch # Pfeil} other {Noch # Pfeile}}', M])}`
      },
      {
        id: 'link', viewBox: '0 0 720 190', title: 'A sentence with a link',
        desc: 'Three pieces: By joining you accept the, house rules, full stop. In German there must be a word after the link, for which there is no place. One message with a tag: English, By joining you accept the link house rules. German, Mit dem Beitritt nimmst du die link Hausregeln an.',
        caption: 'In German, a word comes **after** the link. Whoever has cut the sentence into three has no place for it.',
        svg: `${T(12, 20, 'cut into pieces', S)}${B(12, 28, 280, 44, bad, ['Mit dem Beitritt nimmst du die', 'd-small'])}${B(300, 28, 140, 44, bad, ['Hausregeln', 'd-small'])}${B(448, 28, 60, 44, bad, ['.', 'd-small'])}${T(524, 55, 'and where does "an" go?', 'd-small')}
          ${T(12, 104, 'one message with a tag', S)}${B(12, 112, 696, 32, ok, ['By joining you accept the &lt;link>house rules&lt;/link>.', M])}${B(12, 150, 696, 32, ok, ['Mit dem Beitritt nimmst du die &lt;link>Hausregeln&lt;/link> an.', M])}`
      },
      {
        id: 'load', viewBox: '0 0 720 196', title: 'One file per language, and only the needed ones',
        desc: 'The app is one file. en, de, de-AT and pl are files of their own. A guest with German loads de and en. A guest with English loads only en. The Polish file stays on the server.',
        caption: '`import()` with the language in the name makes the bundler cut one file for each language.',
        svg: `${B(12, 66, 150, 60, bl, ['the app', 'd-bold'], ['knows no text', S])}${A('M166 96 H208')}${T(216, 24, 'for a guest from Vienna', S)}${[['de-AT', '1 word', ok], ['de', '5 messages', ok], ['en', '5 messages', ok], ['pl', '3 messages', no]].map(([l, n, f], i) => B(216, 34 + i * 40, 180, 34, f, [l + ': ' + n, 'd-small'])).join('')}${A('M400 90 H448')}${B(456, 60, 252, 66, gr, ['Erdäpfelsalat', 'd-bold'], ['from de-AT, everything else from de', S])}${T(456, 176, 'pl is not loaded at all', S)}`
      },
      {
        id: 'chain', viewBox: '0 0 720 178', title: 'Where does the word come from?',
        desc: 'Potato salad: de-AT has Erdäpfelsalat, de Kartoffelsalat, en Potato salad. The first one found counts. Darts left: missing in de-AT, found in de.',
        caption: 'So the file for Austria contains only what is different there. Here it is a single line.',
        svg: `${['de-AT', 'de', 'en'].map((l, i) => T(260 + i * 178, 20, l, 'd-bold d-mid')).join('')}${[['menu.salad', ['Erdäpfelsalat', 'Kartoffelsalat', 'Potato salad'], 0], ['round.left', ['missing', 'Noch 3 Pfeile', '3 darts left'], 1], ['new.message', ['missing', 'missing', 'New today'], 2]].map(([k, w, hit], j) => T(12, 57 + j * 50, k, 'd-mono') + w.map((s, i) => B(176 + i * 178, 32 + j * 50, 168, 40, i === hit ? ok : s === 'missing' ? no : gr, [s, 'd-small'])).join('')).join('')}`
      },
      {
        id: 'work', viewBox: '0 0 720 178', title: 'The way of a new sentence',
        desc: 'A developer writes it in English, with a note. It is collected. Translators work on it. The pipeline checks gaps, names and forms. It is released, if needed with English in the gap.',
        caption: 'The code does not wait for the translation, and the translation does not wait for the code.',
        svg: `${[['write it', 'English + a note', bl], ['collect', 'a tool does it', gr], ['translate', 'people, elsewhere', ye], ['check', 'forms, names, tags', ok], ['release', 'a gap is English', gr]].map(([a, b, f], i) => B(12 + i * 142, 40, 128, 64, f, [a, 'd-bold'], [b, S]) + (i < 4 ? A(`M${142 + i * 142} 72 H${152 + i * 142}`) : '')).join('')}${A('M502 108 V136 H360 V112', ' d-dash')}${T(376, 160, 'a broken message goes back, not a guest\'s complaint', S)}`
      }
    ],
    steppers: [{
      id: 'change', viewBox: '0 0 720 140', title: 'A guest changes the language',
      desc: 'Seven frames. English is on the page. The guest chooses German. The files are loaded, the old page stays. When both are there, everything changes in one go. Then Austrian: only one small file is missing. Back to English: nothing has to be loaded.',
      svg: `<g class="step-frame" data-caption="Step 1: the page is in English. Only the English words have been loaded.">${fr('English', ['en is there'], ['3 darts left', 'lang=en'], 'Everybody loads English here, because it fills all gaps.')}</g>
        <g class="step-frame" data-caption="Step 2: the guest chooses German. React begins a transition. The menu still shows English, but is marked as busy.">${fr('Deutsch …', ['de is loading'], ['3 darts left', 'the old page stays'], 'No empty page and no turning wheel.', [ye, ye, gr])}</g>
        <g class="step-frame" data-caption="Step 3: the file is there. All texts change in one go, never half and half.">${fr('Deutsch', ['de, en are there'], ['Noch 3 Pfeile', 'lang=de'], 'And lang changes too, so that a screen reader speaks German.')}</g>
        <g class="step-frame" data-caption="Step 4: now Austria. Only de-AT is missing, one line long.">${fr('Österreich …', ['de-AT is loading', 'de, en are there'], ['Kartoffelsalat', 'the old page stays'], 'The browser keeps the other two.', [ye, ye, gr])}</g>
        <g class="step-frame" data-caption="Step 5: the word from Austria lies on top, the rest comes from below.">${fr('Österreich', ['de-AT, de, en'], ['Erdäpfelsalat', 'Noch 3 Pfeile'], 'Three files, laid over each other.')}</g>
        <g class="step-frame" data-caption="Step 6: Polish. Here a sentence has not been translated yet, and so English steps in.">${fr('Polski', ['pl, en are there'], ['Zostały 3 lotki', 'Welcome! You throw last.'], 'Not pretty, but nobody stands before an empty button.', [gr, no, ye])}</g>
        <g class="step-frame" data-caption="Step 7: back to English. The promise is still there, so nothing is loaded.">${fr('English', ['nothing to load'], ['3 darts left', 'lang=en'], 'That is why loadWords gives back the same promise each time.')}</g>`
    }],
    bigPicture: [
      'At first, Torben had written `lang === \'de\' ? \'Noch\' : \'left\'` into the components. With two languages that just about worked. For the guests from Gdańsk, every component would have had to be opened again, and for Vienna once more.',
      { figure: 'parts' },
      'So the text moves out. The component says only **what** it wants to say: `round.left`, with `count: 3`. How that sounds stands in a file which people can work on who have never seen React.'
    ],
    stepsIntro: ['We use `react-intl` from FormatJS, version 13. With i18next, next-intl or Lingui, the names are different, but the seven steps are the same.'],
    steps: [
      {
        title: 'whole sentences with keys',
        body: [
          'Every text gets a key and stands whole in the source language. Not "darts" + "left", but `3 darts left`. Only then can a translator put the words in another order.',
          'Write a note to it, if it is short. "Open" can be a request or a state, and in German these are two different words.'
        ]
      },
      {
        title: 'plurals and choices in ICU',
        body: [
          'ICU puts the rule **into** the message: `{count, plural, one {# dart left} other {# darts left}}`. The `#` becomes the number, written in the way of the language. The Polish file has four forms and the English one two. The code does not notice.',
          'For words there is `select`: captain, guest, other. That is also the clean way if a sentence depends on the gender of a person **and** this person has told you. `other` must always be there.'
        ]
      },
      {
        title: 'links as tags',
        body: [
          { figure: 'link' },
          'The translator moves the tag, and your code says what it is: `link: text => <a href="/rules">{text}</a>`. So nobody has to put HTML into the messages, and nobody **can** smuggle any in.'
        ]
      },
      {
        title: 'load only one language',
        body: [
          { figure: 'load' },
          'For five messages it does not matter. Our build made four small files: 381 bytes for English, 416 for German, 259 for Polish and 59 for Austria. With 3,000 messages in twenty languages, it is the difference between a hundred kilobytes and two megabytes.',
          'If the app is large, cut by area as well: `checkout.de.json` is loaded with the checkout.'
        ]
      },
      {
        title: 'lay the languages over each other',
        body: [
          { figure: 'chain' },
          'We do this by hand with `Object.assign`, from the most general to the most special. In production you can do it when building, and then everybody loads exactly one finished file. If there are gaps, the reader still gets a sentence. If a key is missing **everywhere**, `react-intl` shows the key itself and calls `onError`.'
        ]
      },
      {
        title: 'change the language without flickering',
        body: [
          { stepper: 'change' },
          '`useTransition` does this for us: React keeps the old page until the words are there. In our test we wrote down every state: English and busy, then German and ready. Nothing in between.',
          'If the language stands in the address (`/de/evening`), which is better for searching and sharing, then changing it is an ordinary navigation. The rest stays the same.'
        ]
      },
      {
        title: 'check before release',
        body: [
          { figure: 'work' },
          'A test run compares each file with the source: missing keys, lost gaps, unknown names, missing plural forms. A **missing** translation is a warning, a **broken** one stops the release. Otherwise one late translator can stop the whole team.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which library?' },
      { table: { title: 'Four well-known ones', head: ['Library', 'Suits', 'Know before'], rows: [['react-intl (FormatJS)', 'ICU from the ground up, good tools for collecting', 'reads messages in the browser, unless you prepare them'], ['i18next', 'many frameworks, loads areas, large choice of plug-ins', 'a format of its own, ICU as a plug-in'], ['next-intl', 'Next.js with server components', 'made for Next.js'], ['Lingui', 'text stays in the code, small', 'needs a step when building']] } },
      { h3: 'How much weight does it add?' },
      'We measured `react-intl` 13 without React: 51.6 kB, and 15.1 kB with gzip. Half of this is the reader for ICU messages. If you prepare the messages when building (`formatjs compile --ast`, one flag more if your files look like ours: `--format simple`) and leave the reader out, 25.1 kB remain, 7.7 kB with gzip. Worth it for a shop on telephones, hardly noticeable for an office tool. On a server it goes further: a server component turns the message into finished text, and neither library nor words travel to the browser.',
      { callout: { kind: 'staff', paras: ['Draw the German sentence with "an" at the end. It shows in one line why one does not cut sentences, why tags exist, and that you have really worked with translators.'] } }
    ],
    staffIntro: 'The technology is finished in two days. What decides is whether the texts of thirty people in ten languages are still right in a year.',
    staffPoints: [
      { title: 'Names that will survive', body: [
        'A key names the **place and the purpose**: `join.rules`, not `by_joining_you_accept`. If the text changes, the key stays. If the **meaning** changes, I take a new key, because otherwise the old translations stand under a new sentence and look right. And I do not share short texts: "Open" in the menu and "Open" as the state of a case get two keys, although it is one word in English.'
      ] },
      { title: 'Translation must not stop a release', body: [
        'I agree on three classes with the product. Texts about money, law and safety must be there in all languages, otherwise the feature stays switched off for that language. Everything else may go out with English in the gap, for at most two weeks. And a list shows every morning which gaps are open and how old. Without this rule there are only two ways: everybody waits, or nobody looks any more.'
      ] },
      { title: 'Give translators eyes', body: [
        'Most bad translations are not mistakes in the language. The person simply did not see where the text stands. So each message gets a note, and if possible a picture of the page. Before that, a pseudo-language finds a lot: `[!!! Ńōčħ 3 Đåŕţš !!!]` shows at once which texts are still in the code and where a button is too narrow for a third more length.'
      ] },
      { title: 'Think of the exit', body: [
        'The most expensive thing is not the library but the messages. So I insist on ICU, because every translation tool and nearly every library reads it. And our components do not import `react-intl` directly but a small file of our own. If we want another library one day, only this file and the provider are touched, and none of the 4,000 messages.'
      ] }
    ],
    walks: [
      { label: 'words/de.json and words/pl.json', lang: 'json',
        code: `{
  "round.left": "{count, plural, one {Noch # Pfeil} other {Noch # Pfeile}}",
  "round.next": "{role, select, captain {Du beginnst, Kapitän.} guest {Willkommen! Du wirfst zuletzt.} other {Bitte warte, bis du an der Reihe bist.}}",
  "join.rules": "Mit dem Beitritt nimmst du die <link>Hausregeln</link> an.",
  "menu.salad": "Kartoffelsalat",
  "evening.when": "Nächster Abend: {when, date, ::EEEEdMMMM}"
}
{
  "round.left": "{count, plural, one {Została # lotka} few {Zostały # lotki} many {Zostało # lotek} other {Zostało # lotki}}",
  "join.rules": "Dołączając, akceptujesz <link>regulamin</link>.",
  "menu.salad": "Sałatka ziemniaczana"
}`,
        notes: [
          'These are two files. The keys are the same as in `en.json`.',
          '`::EEEEdMMMM` says **which** parts the date has. The order comes from the language: "Friday, April 3" and "Freitag, 3. April".',
          'Two messages are missing in Polish on purpose. They show the fallback.',
          '`de-AT.json` has one line only: `"menu.salad": "Erdäpfelsalat"`.'
        ] },
      { label: 'load.js: the chain of languages', lang: 'js',
        code: `// load.js: one language, and under it the ones that fill its gaps
export const LOCALES = ['en', 'de', 'de-AT', 'pl'];
const SOURCE = 'en';
const file = locale => import(\`./words/\${locale}.json\`).then(module => module.default);   // the bundler makes one file for each language

export function chain(locale) {                       // de-AT -> de-AT, de, en
  const [language] = locale.split('-');
  return [...new Set([locale, language, SOURCE])].filter(l => LOCALES.includes(l));
}

const loaded = new Map();
export function loadWords(locale) {                   // the same promise each time, so that React can wait for it
  if (!loaded.has(locale)) {
    const words = Promise.all(chain(locale).map(file)).then(files => Object.assign({}, ...files.toReversed()));
    words.catch(() => loaded.delete(locale));         // a failed load may be tried again
    loaded.set(locale, words);
  }
  return loaded.get(locale);
}`,
        notes: [
          'The bundler sees `./words/${locale}.json` and makes a chunk for every file in the folder.',
          'The map keeps the **promise**. If each call made a new one, `use` would wait for ever.',
          'After a mistake in the network the promise is thrown away, so that a second try is possible.'
        ] },
      { label: 'words.jsx: the provider', lang: 'jsx',
        code: `// words.jsx: the provider at the top of the app
import { createContext, use, useEffect, useState, useTransition } from 'react';
import { IntlProvider } from 'react-intl';
import { loadWords } from './load.js';

const LanguageContext = createContext(null);
export const useLanguage = () => use(LanguageContext);

export function Words({ first, report = console.error, children }) {
  const [locale, setLocale] = useState(first);
  const [changing, startTransition] = useTransition();
  const messages = use(loadWords(locale));            // waits, the nearest Suspense shows something meanwhile

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  return (
    <LanguageContext value={{ locale, changing, change: next => startTransition(() => setLocale(next)) }}>
      <IntlProvider locale={locale} defaultLocale="en" messages={messages} onError={report}>{children}</IntlProvider>
    </LanguageContext>
  );
}`,
        notes: [
          '`use` waits for the promise. The first time, the `Suspense` above it shows something.',
          'When changing, `startTransition` keeps the old page.',
          '`onError` goes to your error monitoring. An unknown key arrives there as `MISSING_TRANSLATION`.'
        ] },
      { label: 'Evening.jsx: the components', lang: 'jsx',
        code: `import { FormattedMessage, useIntl } from 'react-intl';
import { useLanguage } from './words.jsx';

export function Evening({ count, role, when }) {
  const intl = useIntl();
  return (
    <main>
      <p><FormattedMessage id="round.left" values={{ count }} /></p>
      <p><FormattedMessage id="round.next" values={{ role }} /></p>
      <p><FormattedMessage id="evening.when" values={{ when }} /></p>
      <p><FormattedMessage id="join.rules" values={{ link: text => <a href="/rules">{text}</a> }} /></p>
      <img src="/salad.jpg" alt={intl.formatMessage({ id: 'menu.salad' })} />
    </main>
  );
}

const NAMES = { en: 'English', de: 'Deutsch', 'de-AT': 'Deutsch (Österreich)', pl: 'Polski' };   // each in its own language
export function LanguageMenu() {
  const { locale, changing, change } = useLanguage();
  return (
    <label aria-busy={changing}>Language / Sprache / Język
      <select value={locale} onChange={event => change(event.target.value)}>
        {Object.entries(NAMES).map(([tag, name]) => <option key={tag} value={tag} lang={tag}>{name}</option>)}
      </select>
    </label>
  );
}`,
        notes: [
          'For attributes such as `alt` you need text, not an element. There, `intl.formatMessage` helps.',
          'In the menu, each language bears its own name. Whoever does not understand English still finds "Polski".'
        ] },
      { label: 'gaps.js: the check in the pipeline', lang: 'js',
        code: `// gaps.js: runs in the pipeline. What does a translation lack, and what does it have too much of?
import { parse } from '@formatjs/icu-messageformat-parser';

function look(parts, found = { names: new Set(), plurals: [] }) {      // walk through the parsed message
  for (const part of parts) {
    if (part.type === 0 || part.type === 7) continue;                  // plain text, or the # sign
    found.names.add(part.type === 8 ? \`<\${part.value}>\` : part.value);
    if (part.type === 6) found.plurals.push(Object.keys(part.options));
    for (const option of Object.values(part.options ?? {})) look(option.value, found);
    if (part.children) look(part.children, found);
  }
  return found;
}
export function gaps(source, words, locale) {
  const problems = [], needed = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
  for (const [key, text] of Object.entries(source)) {
    if (!words[key]) { problems.push(\`\${key}: not translated yet\`); continue; }
    let theirs; try { theirs = look(parse(words[key])); } catch (error) { problems.push(\`\${key}: broken, \${error.message}\`); continue; }
    const ours = look(parse(text));
    for (const name of ours.names) if (!theirs.names.has(name)) problems.push(\`\${key}: \${name} is lost\`);
    for (const name of theirs.names) if (!ours.names.has(name)) problems.push(\`\${key}: \${name} is unknown\`);
    for (const forms of theirs.plurals) for (const form of needed) if (!forms.includes(form)) problems.push(\`\${key}: no form for "\${form}"\`);
  }
  return problems;
}`,
        notes: [
          'It reads the messages with the same reader as the library, not with a search pattern.',
          'The numbers are the kinds of parts: 0 text, 6 plural, 7 the `#`, 8 a tag.',
          'For our Polish file it reported: `round.next: not translated yet` and `evening.when: not translated yet`. FormatJS also has a finished tool, `formatjs verify`, which named the same two.'
        ] },
      { label: 'darts.test.jsx', lang: 'jsx',
        code: `// darts.test.jsx
import { act, cleanup, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { Evening, LanguageMenu } from './Evening.jsx';
import { gaps } from './gaps.js';
import { chain, loadWords } from './load.js';
import { Words } from './words.jsx';
import de from './words/de.json';
import en from './words/en.json';
import pl from './words/pl.json';

afterEach(cleanup);
const when = new Date('2026-04-03T12:00:00Z');
async function open(first, props = {}) {
  const report = vi.fn();
  const app = p => <Suspense fallback="…"><Words first={first} report={report}><LanguageMenu /><Evening count={3} role="guest" when={when} {...props} {...p} /></Words></Suspense>;
  let page; await act(async () => { page = render(app()); await loadWords(first); });
  return { report, lines: () => [...document.querySelectorAll('main p')].map(p => p.textContent), salad: () => screen.getByRole('img').alt, again: p => page.rerender(app(p)) };
}

test('changing the language keeps the old page until the new words are there', async () => {
  const { lines } = await open('en');
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;                 // let React run as in the browser, and write down every state
  const seen = [], look = new MutationObserver(() => seen.push([lines()[0], document.querySelector('label')?.getAttribute('aria-busy')]));
  look.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  screen.getByRole('combobox').value = 'de';
  screen.getByRole('combobox').dispatchEvent(new Event('change', { bubbles: true }));
  await vi.waitFor(() => expect(lines()[0]).toBe('Noch 3 Pfeile'));
  look.disconnect(); globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  expect(seen).toEqual([['3 darts left', 'true'], ['Noch 3 Pfeile', 'false']]);
});
test('English: a plural, a choice, a date and a link in one page', async () => {
  const { lines, salad, again, report } = await open('en');
  expect(lines()).toEqual(['3 darts left', 'Welcome! You throw last.', 'Next evening: Friday, April 3', 'By joining you accept the house rules.']);
  expect(screen.getByRole('link', { name: 'house rules' }).getAttribute('href')).toBe('/rules');
  expect(salad()).toBe('Potato salad');
  again({ count: 1, role: 'someone else' });
  expect(lines().slice(0, 2)).toEqual(['1 dart left', 'Please wait for your turn.']);
  expect(report).not.toHaveBeenCalled();
});
test('German: the link stands in another place, and no component has changed', async () => {
  const { lines } = await open('de');
  expect(lines()).toEqual(['Noch 3 Pfeile', 'Willkommen! Du wirfst zuletzt.', 'Nächster Abend: Freitag, 3. April', 'Mit dem Beitritt nimmst du die Hausregeln an.']);
  expect(document.documentElement.lang).toBe('de');
});
test('Austria takes one word of its own and the rest from German', async () => {
  const { lines, salad } = await open('de-AT');
  expect([chain('de-AT'), salad(), lines()[0]]).toEqual([['de-AT', 'de', 'en'], 'Erdäpfelsalat', 'Noch 3 Pfeile']);
});
test('Polish has four forms, and where a sentence is missing English steps in', async () => {
  const { lines, again } = await open('pl', { count: 1 });
  const seen = [lines()[0]];
  for (const count of [2, 5, 22]) { again({ count }); seen.push(lines()[0]); }
  expect(seen).toEqual(['Została 1 lotka', 'Zostały 2 lotki', 'Zostało 5 lotek', 'Zostały 22 lotki']);
  expect(lines()[1]).toBe('Welcome! You throw last.');
});
test('a missing key shows the key and reports it', async () => {
  const report = vi.fn();
  const { IntlProvider, FormattedMessage } = await import('react-intl');
  render(<IntlProvider locale="en" messages={en} onError={report}><FormattedMessage id="round.lost" /></IntlProvider>);
  expect(document.body.textContent).toBe('round.lost');
  expect(report.mock.calls[0][0].code).toBe('MISSING_TRANSLATION');
});
test('the check in the pipeline names every gap', () => {
  expect(gaps(en, de, 'de')).toEqual([]);
  expect(gaps(en, pl, 'pl')).toEqual(['round.next: not translated yet', 'evening.when: not translated yet']);
  expect(gaps(en, { ...pl, 'round.left': '{number, plural, one {#} other {#}}', 'join.rules': 'Akceptujesz regulamin.' }, 'pl')).toEqual(['round.left: count is lost', 'round.left: number is unknown', 'round.left: no form for "few"', 'round.left: no form for "many"', 'round.next: not translated yet', 'join.rules: <link> is lost', 'evening.when: not translated yet']);
  expect(gaps({ a: '{n}' }, { a: '{n' }, 'de')[0]).toMatch(/^a: broken/);
});`,
        notes: [
          'All 7 tests passed, with Vitest 5.1, React 19.3 and react-intl 13.0 in jsdom.',
          'The first one writes down every state while the language changes.'
        ] }
    ],
    demos: [
      {
        title: 'One page, four languages',
        intro: 'Choose the language and the number of darts. Below you see from which file each text comes.',
        markup: `<div class="demo-controls"><label>Language <select class="tr-l"><option value="en">English</option><option value="de">Deutsch</option><option value="de-AT">Deutsch (Österreich)</option><option value="pl">Polski</option></select></label><label>Darts left <input type="range" class="tr-n" min="0" max="25" value="3"></label><label><input type="checkbox" class="tr-f" checked> With fallback</label></div><div class="demo-stage"><table class="tr-t"><thead><tr><th scope="col">Key</th><th scope="col">On the page</th><th scope="col">From</th></tr></thead><tbody class="tr-b"></tbody></table></div><p class="demo-readout tr-read" aria-live="polite"></p>`,
        css: '.tr-t{width:100%;border-collapse:collapse}.tr-t th,.tr-t td{text-align:start;padding:6px 8px;border-bottom:1px solid #3a4150}.tr-far{color:#facc15}.tr-gone{color:#f87171}html[data-theme="light"] .tr-far{color:#854d0e}html[data-theme="light"] .tr-gone{color:#b91c1c}html[data-theme="light"] .tr-t th,html[data-theme="light"] .tr-t td{border-color:#cbd5e1}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const W = { en: { 'round.left': { one: '# dart left', other: '# darts left' }, 'round.next': 'Welcome! You throw last.', 'menu.salad': 'Potato salad' }, de: { 'round.left': { one: 'Noch # Pfeil', other: 'Noch # Pfeile' }, 'round.next': 'Willkommen! Du wirfst zuletzt.', 'menu.salad': 'Kartoffelsalat' }, 'de-AT': { 'menu.salad': 'Erdäpfelsalat' }, pl: { 'round.left': { one: 'Została # lotka', few: 'Zostały # lotki', many: 'Zostało # lotek', other: 'Zostało # lotki' }, 'menu.salad': 'Sałatka ziemniaczana' } };
          function draw() {
            const locale = $('.tr-l').value, n = +$('.tr-n').value, chain = $('.tr-f').checked ? [...new Set([locale, locale.split('-')[0], 'en'])] : [locale]; let other = 0, gone = 0, form = '';
            G.put($('.tr-b'), ...Object.keys(W.en).map(key => {
              const from = chain.find(l => W[l][key]), m = from && W[from][key]; let text = m;
              if (from && typeof m === 'object') { form = new Intl.PluralRules(from).select(n); text = m[form].replace('#', n); }
              if (!from) gone++; else if (from.split('-')[0] !== locale.split('-')[0]) other++;
              return G.el('tr', {}, G.el('td', {}, key), G.el('td', from ? { lang: from } : { class: 'tr-gone' }, text || key), G.el('td', { class: from ? (from === locale ? '' : 'tr-far') : 'tr-gone' }, from || 'missing'));
            }));
            G.put($('.tr-read'), 'Order: ' + chain.join(', then ') + '. ' + (form ? 'For ' + n + ' the form is "' + form + '". ' : '') + (gone ? gone + ' of 3 show only their key.' : other ? other + ' of 3 are in English for now.' : 'All 3 are in the chosen language.'));
          }
          $('.tr-l').addEventListener('change', draw); $('.tr-n').addEventListener('input', draw); $('.tr-f').addEventListener('change', draw); draw();
        },
        read: 'Choose Austria and take the fallback away. Then you see how little stands in this file.'
      },
      {
        title: 'What is wrong with this message?',
        intro: 'Six messages from a review. Fine or not?',
        markup: `<div class="demo-stage"><p><code class="tq-q"></code></p><p class="tq-a"></p></div><div class="demo-controls"><button type="button" class="tq-yes">Fine</button><button type="button" class="tq-no">Send it back</button><button type="button" class="tq-next">Next message</button></div><p class="demo-readout tq-read" aria-live="polite"></p>`,
        css: '.tq-a{min-height:3em}.tq-q{white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['en: "You have " + count + " darts"', false, 'It is put together in the code. The order of words cannot be changed, and one dart is "1 darts".'], ['pl: {count, plural, one {# lotka} other {# lotki}}', false, 'few and many are missing. Then 5 gets the form for 1.5.'], ['de: Hallo {name}, schön, dass du da bist!', true, 'A whole sentence with a named gap. Perhaps with a note who is speaking.'], ['de: Hallo {Name}, schön, dass du da bist!', false, 'The gap has been translated as well: Name instead of name. The value is then not found.'], ['en: Read the <link>house rules</link> first.', true, 'The tag stands in the sentence, and the code decides where the link leads.'], ['key: button.green  en: Join', false, 'The key names the look. When the button turns blue, it is a lie. Better: join.submit.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.tq-q'), 'Finished.'); G.put($('.tq-a'), right + ' of 6 right.'); G.put($('.tq-read'), 'Whole sentences, all forms, names unchanged, keys by purpose.'); G.put($('.tq-next'), 'Once more'); return; } G.put($('.tq-next'), 'Next message'); G.put($('.tq-q'), Q[i][0]); G.put($('.tq-a'), ''); G.put($('.tq-read'), 'Message ' + (i + 1) + ' of 6.'); }
          const answer = v => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === v; if (ok) right++; G.put($('.tq-a'), Q[i][2]); G.put($('.tq-read'), (ok ? 'Right: ' : 'Not quite: ') + (Q[i][1] ? 'fine.' : 'send it back.')); };
          $('.tq-yes').addEventListener('click', () => answer(true)); $('.tq-no').addEventListener('click', () => answer(false));
          $('.tq-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.tq-read'), 'First decide.'); return; } i++; show(); }); show();
        },
        read: 'A program can find two of these four faults by itself. The other two need a person.'
      }
    ],
    mistakes: [
      { wrong: 'Putting sentences together from pieces.', right: 'One message with gaps and tags.' },
      { wrong: 'Asking for the language inside a component.', right: 'Only ask for keys.' },
      { wrong: 'Taking all languages into the main bundle.', right: '`import()` with the language in the name.' },
      { wrong: 'An empty text when a translation is missing.', right: 'A chain down to the source language, and a report.' },
      { wrong: 'A new promise in each render for `use`.', right: 'Keep it in a map.' },
      { wrong: 'Forgetting `lang` on `<html>` when changing.', right: 'Set it too, or the screen reader speaks German with an English voice.' },
      { wrong: 'A flag as the sign for a language.', right: 'The name of the language: Deutsch, Polski.' }
    ],
    say: [
      'Components know keys and values. The sentences stand in one file per language.',
      'Plurals and choices are in the message itself, in ICU. So Polish may have four forms without my changing any code.',
      'I load only one language and lay it over its fallbacks: de-AT over de over English.',
      'A missing translation is a warning, a broken one stops the release.'
    ],
    follow: [
      ['How does this work with server components in Next.js?', 'The language stands in the address, so the server knows it for each request. There, a server component fetches the messages and turns them into finished text. The words then do not go to the browser at all. Only client components need messages, and I hand down just their areas and not the whole file. next-intl is made for this. What I take care of: the same time zone and the same "now" on both sides, or there will be a hydration mismatch.'],
      ['Key or the English text as the key?', 'Both can work. With the text as the key, the code is easy to read, and one never has to think of a name. But then a corrected comma in English makes a new key, and all translations seem to be missing. And two equal English words cannot get different translations. I prefer names of my own, and put the English text beside them in the code as `defaultMessage`, from which a tool collects the source file.'],
      ['How do you make the keys safe with TypeScript?', 'I derive a type from the English file: `type Key = keyof typeof en`. My own small function `t(key: Key, …)` then refuses a wrong key while I am still typing. Some libraries can also check the values, so that `round.left` without `count` is an error. That replaces the test for forgotten keys, but not the one for the translations, because these arrive later and from elsewhere.'],
      ['What about languages from right to left?', 'The messages are no problem, they are only text. I set `dir="rtl"` on `<html>` together with `lang`, and use logical properties in CSS, such as `margin-inline-start`. In the messages, one has to take care when a Latin name stands in an Arabic sentence. Then I put the value into `<bdi>`, so that punctuation does not jump to the wrong side.'],
      ['Texts change often. Do we have to release each time?', 'Not necessarily. The files can lie on a CDN with a version in the name, and be loaded at runtime. Then a correction is there without a build. But that has a price: the check has to run there too, and a broken file reaches everybody at once. So I would begin with files in the repository, where every change is reviewed and can be taken back. I would only change if the texts people really have to wait.']
    ],
    quiz: [
      ['Why not cut a sentence with a link into three messages?', 'Because in other languages the order is different. In German a word follows after the link.'],
      ['What does `#` mean in an ICU plural?', 'The number, written in the way of the language.'],
      ['Which form must every plural and every select have?', '`other`.'],
      ['A key is missing in `de-AT`. What do guests see?', 'The word from `de`, and if it is missing there too, from `en`.'],
      ['Why does `loadWords` keep the promise?', 'So that `use` gets the same one in every render.'],
      ['What does `useTransition` do when changing the language?', 'The old page stays until the new words are there.'],
      ['How can the ICU reader be left out of the bundle?', 'By preparing the messages when building.']
    ],
    takeaways: [
      'Text is data.',
      'Keys by place and purpose.',
      'Whole sentences.',
      'Plurals in ICU.',
      'Links as tags.',
      'Load one language.',
      'de-AT over de over en.',
      'Check gaps in the pipeline.'
    ],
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
      good: [
        'Components know keys and values. Catalog per locale, whole sentences, ICU plural/select with other, rich text tags for links (`link: text => <a>`), notes for translators.',
        'Load one locale with `import(`./words/${locale}.json`)`, keep the promise for `use`, merge de-AT over de over en, useTransition when switching, set lang (and dir) on html. Pipeline: missing = warning, broken (names, tags, plural forms) = stop. Precompile messages to drop the parser.'
      ],
      code: { lang: 'jsx', tags: ['i18n', 'react'], src: "const loaded = new Map();\nfunction loadWords(locale) {                                        // the same promise each time\n  if (!loaded.has(locale)) {\n    const chain = [...new Set([locale, locale.split('-')[0], 'en'])];   // de-AT, de, en\n    loaded.set(locale, Promise.all(chain.map(l => import(`./words/${l}.json`).then(m => m.default)))\n      .then(files => Object.assign({}, ...files.toReversed())));\n  }\n  return loaded.get(locale);\n}\n\nfunction Words({ locale, children }) {\n  const messages = use(loadWords(locale));                          // Suspense above, startTransition when switching\n  useEffect(() => { document.documentElement.lang = locale; }, [locale]);\n  return <IntlProvider locale={locale} defaultLocale=\"en\" messages={messages} onError={report}>{children}</IntlProvider>;\n}\n\n// \"round.left\": \"{count, plural, one {# dart left} other {# darts left}}\"\n// \"join.rules\": \"By joining you accept the <link>house rules</link>.\"\n<FormattedMessage id=\"round.left\" values={{ count: 3 }} />\n<FormattedMessage id=\"join.rules\" values={{ link: text => <a href=\"/rules\">{text}</a> }} />" }
    }
  });
})();
