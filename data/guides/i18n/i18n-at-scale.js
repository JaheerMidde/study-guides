(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('i18n-at-scale', {
    schema: 3,
    id: 'i18n-at-scale',
    track: 'i18n',
    order: 7,
    level: 'Hard',
    title: 'Internationalisation at scale: routing, SEO, caching, rollouts and translation operations',
    concepts: ['internationalisation', 'architecture', 'seo', 'caching'],
    verified: '2026-12-29',
    goal: 'After this guide you can plan a website in many languages: its addresses, its cache, what search engines see, and how translations arrive without everybody waiting.',
    ask: ['Does the language belong in the address, in a cookie, or do you ask the browser?', 'How do you prevent the cache from serving the **wrong language**?', 'What does a search engine need so that it shows the right version?', 'One of 30 translations is missing. Does everybody wait?'],
    plain: 'Translating a page into one second language is manageable. With 30 languages, new questions appear that have little to do with words. Which address does the Hindi page have? What does the cache deliver if one visitor reads German and the next one Hindi? How does Google know that the two pages belong together? And who makes sure that the texts are ready? This guide answers these four questions in order.',
    start: {
      know: 'You know that texts for other languages come from a file, and that a CDN keeps finished answers near the visitors.',
      need: 'One sentence is the key to the whole guide: **a different language is a different page**. So it gets a different address. Nearly everything else follows from this.'
    },
    words: [
      ['Locale', 'A language, perhaps with a region, such as `hi` or `en-GB`.'], ['Market', 'What one sells where, and in which currency.'], ['CDN', 'Computers around the world that keep copies of your pages.'], ['Cache key', 'What the CDN uses to decide whether two requests are the same.'], ['Accept-Language', 'A line in the request: the languages this browser prefers.'], ['Vary', 'A line in the answer: "this answer also depends on …".'], ['hreflang', 'Tells search engines which pages are versions of each other.'], ['x-default', 'The version for everybody whose language is missing.'], ['Fallback', 'What is shown if a translation is missing.'], ['TMS', 'Translation management system: the program in which translators work.'], ['Coverage', 'How many of the texts have been translated.'],
      ['CMS', 'A system in which editors write content without programming.'],
      ['Sitemap', 'A file for search engines that lists all pages of a site.']
    ],
    big: [
      { figure: 'route' },
      { ordered: ['The language in the address.', 'Language and market are two things.', 'Do not confuse the cache.', 'Tell the search engines.', 'Move the texts automatically.', 'Each language goes live by itself.'] }
    ],
    lesson: [
      {
        title: 'The language in the address',
        body: [
          { word: ['Locale', 'Each language gets a short, fixed name: `en`, `de`, `hi`. If the region matters, it is added: `en-GB`, `pt-BR`.'] },
          'This name stands at the beginning of the path: `/hi/shoes`. Three things then work by themselves. You can share a link, and the other person sees the same language. A search engine finds each version. And the cache can tell them apart.',
          'And anyone who comes to the start page `/`, without a language? Only **there** do you have to guess:',
          { ordered: ['Has the person chosen a language before? Then this one.', 'Otherwise: what does the browser prefer?', 'Otherwise: the default language.'] },
          { word: ['Accept-Language', 'The browser sends its wishes with every request, for example `hi, en;q=0.8`. The `q` says how much a language is wanted, 1 is the highest.'] },
          { play: { id: 'choose', title: 'Try it: which language for the start page?', js: "const live = ['en', 'de', 'hi'];\n\nfunction wished(header) {\n  return header.split(',')\n    .map(part => { const [name, q] = part.trim().split(';q='); return { name: name.split('-')[0].toLowerCase(), q: q ? Number(q) : 1 }; })\n    .sort((a, b) => b.q - a.q)\n    .map(x => x.name);\n}\nfunction choose(saved, header) {\n  return [saved, ...wished(header)].find(l => live.includes(l)) ?? 'en';\n}\nconsole.log(choose(undefined, 'hi, en;q=0.8'));\nconsole.log(choose(undefined, 'ja, de-AT;q=0.7, en;q=0.3'));\nconsole.log(choose('en', 'hi'));\nconsole.log(choose(undefined, 'ja'));", task: 'Why does the third line show `en`, although the browser prefers Hindi?' } },
          'On all other pages, the address decides, and nobody overrules it. Anyone who opens `/de/shoes` gets German, whatever the browser says. At most a small bar suggests: "This page is also available in Hindi."',
          { think: { q: 'Asha is in Berlin on a trip. Should the site switch to German because of the country?', a: 'No. The place says nothing about the language that someone reads. The browser and the person\'s own choice are much better clues.' } }
        ]
      },
      {
        title: 'Language and market are two things',
        body: [
          { word: ['Market', 'The language says **how** I write something. The market says **what** I sell: which products, which currency, which taxes, which delivery times.'] },
          'They often go together, but not always. Someone in Germany may want to read in English and still pay in euros. Anyone who puts both into one setting makes this impossible.',
          { table: { title: 'Two settings', head: ['Setting', 'Decides about'], rows: [
            ['language `en`, `de`, `hi`', 'texts, spelling of numbers and dates'],
            ['market India, Germany, …', 'products, currency, tax, delivery, legal texts']
          ] } },
          'That is also why there should be **no flags** for languages. A flag stands for a country. Which flag would you take for English, or for Hindi and Tamil? Write the name of the language, in its own language: "Deutsch", "हिन्दी".',
          { think: { q: 'Where does the market stand in the address?', a: 'If pages really differ, it belongs in there too, such as `/en-in/…` and `/en-de/…`. If only the price is different, it is often enough to load it separately, so that not every page exists once per market.' } }
        ]
      },
      {
        title: 'Do not confuse the cache',
        body: [
          { word: ['CDN', 'It stores the answer to the first request. For the next request of the same kind it does not ask your server any more.'] },
          { word: ['Cache key', 'But when are two requests "the same"? Usually if they have the same **address**. The CDN does not look at the languages of the browser.'] },
          'Suppose now that the address is always `/shoes`, and your server chooses the language by `Accept-Language`. Watch what happens:',
          { stepper: 'wrong' },
          { word: ['Vary', 'You could answer `Vary: Accept-Language`. Then the CDN stores one copy for each different line. That is correct, but there are hundreds of different lines: `hi`, `hi-IN, en`, `hi, en;q=0.9` and so on. Nearly every visitor is then a new case, and the cache hardly helps.'] },
          { play: { id: 'cache', title: 'Try it: three ways', js: "const lines = ['hi-IN,hi;q=0.9', 'hi,en;q=0.8', 'de-DE,de;q=0.9', 'de', 'en-IN,en;q=0.9', 'en-GB', 'en-US,en;q=0.5', 'hi-IN,en;q=0.7'];\nconst lang = line => line.slice(0, 2);\nfunction run(name, key) {\n  const cache = new Map(); let hits = 0, wrong = 0;\n  for (let i = 0; i < 400; i++) {\n    const line = lines[(i * 7) % lines.length];\n    const k = key(line);\n    if (cache.has(k)) hits++; else cache.set(k, lang(line));\n    if (cache.get(k) !== lang(line)) wrong++;\n  }\n  console.log(name, '| copies:', cache.size, '| from the cache:', hits, '| wrong language:', wrong);\n}\nrun('one address      ', () => '/shoes');\nrun('Vary             ', line => '/shoes ' + line);\nrun('language in path ', line => '/' + lang(line) + '/shoes');", task: 'Here there are only 8 different lines. What happens to the second row with 300 of them?' } },
          'With the language in the address, the problem disappears: `/hi/shoes` and `/de/shoes` are two addresses, so two copies. Only the redirect from the start page `/` depends on the person. It must **not** be stored: `Cache-Control: private, no-store`.',
          { demo: 0 },
          { think: { q: 'Which test would have found this fault?', a: 'Two requests in a row for the same address, with different languages. If the answers differ in language although the address is the same, the page must not be stored like that.' } }
        ]
      },
      {
        title: 'Tell the search engines',
        body: [
          { word: ['hreflang', 'For a search engine, `/en/shoes` and `/hi/shoes` are at first two different pages. With this line in the `<head>` you say that they are versions of the same page:'] },
          { code: { label: 'head of each version', lang: 'html', src: "<link rel=\"alternate\" hreflang=\"en\" href=\"https://example.com/en/shoes\">\n<link rel=\"alternate\" hreflang=\"hi\" href=\"https://example.com/hi/shoes\">\n<link rel=\"alternate\" hreflang=\"x-default\" href=\"https://example.com/en/shoes\">" } },
          { word: ['x-default', 'This version is for everybody whose language does not exist.'] },
          'The rules are simple, but strict:',
          { list: ['Each version names **all** of them, also itself.', 'The way back must exist: if English points to Hindi, Hindi must point to English.', 'Complete addresses, with `https://`.', 'The right names. British English is `en-GB`, not `en-UK`.'] },
          'By hand, this goes wrong with the third language. So generate the lines from **one list** of languages, the same one that your router uses. And check the finished pages after the build.',
          { play: { id: 'hreflang', title: 'Try it: check the way back', js: "// page -> the versions that it names\nconst pages = {\n  '/en/shoes': { en: '/en/shoes', hi: '/hi/shoes', 'x-default': '/en/shoes' },\n  '/hi/shoes': { hi: '/hi/shoes', 'x-default': '/en/shoes' },\n};\nfor (const [page, versions] of Object.entries(pages)) {\n  for (const [lang, to] of Object.entries(versions)) {\n    if (lang === 'x-default') continue;                          // counts for neither direction\n    const back = Object.entries(pages[to]).some(([l, p]) => l !== 'x-default' && p === page);\n    console.log(page, '->', to, back ? 'ok' : 'NO WAY BACK');\n  }\n}", task: 'Repair the second page, so that everything is ok.' } },
          { think: { q: 'The page also has `<link rel="canonical">`. Where does it point on the Hindi page?', a: 'To the Hindi page itself. If it pointed to English, you would tell the search engine to forget the Hindi one.' } }
        ]
      },
      {
        title: 'Many pages: put it into the sitemap',
        body: [
          'With seven languages each page needs eight lines `hreflang` in the head. With 40,000 products this makes each page heavier, and one mistake in the program is on all pages. There is a second place for it:',
          { word: ['Sitemap', 'An XML file, mostly `/sitemap.xml`. It names all pages for search engines. For each page you can also say which translations it has.'] },
          { lines: { title: 'sitemap.xml, one page', lang: 'xml', rows: [
            ['<url>', 'One entry for each address. The Hindi page gets an entry of its own.'],
            ['  <loc>https://example.com/en/shoes</loc>', 'The address of this page, complete.'],
            ['  <xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/shoes"/>', 'Also names itself, as in the head.'],
            ['  <xhtml:link rel="alternate" hreflang="hi" href="https://example.com/hi/shoes"/>', 'The translation. The Hindi entry must point back.'],
            ['  <lastmod>2026-12-20</lastmod>', 'Last **real** change. If every page is "new" every day, search engines stop believing it.'],
            ['</url>', 'The end.']
          ] } },
          { play: { id: 'sitemap', title: 'Try it: make it from one list', task: 'Set `hi` for `/about` to true. Which two entries change?', js: "const site = 'https://example.com';\nconst pages = [ { path: '/shoes', langs: { en: true, hi: true } }, { path: '/about', langs: { en: true, hi: false } } ];\nconst entries = pages.flatMap(({ path, langs }) => {\n  const live = Object.keys(langs).filter(l => langs[l]);\n  return live.map(l => ({ loc: `${site}/${l}${path}`, alternates: live.length > 1 ? live.map(x => `${x}: ${site}/${x}${path}`) : [] }));\n});\nfor (const e of entries) console.log(e.loc, '\\n   ', e.alternates.join('  ') || '(no translation, so no hreflang)');\nconst LIMIT = 50_000;\nconsole.log('files needed for 40000 products x 7 languages:', Math.ceil(40_000 * 7 / LIMIT));" } },
          'A sitemap may contain at most 50,000 addresses. Then you need several, and a file that lists them (a sitemap index). Choose **one** way for `hreflang`: head or sitemap. If both contradict each other, nobody knows which one is right.',
          'Only list pages that really exist and answer with 200. A page that has not been translated yet does not belong in it.',
          { think: { q: 'Which pages do not belong in the sitemap?', a: 'Those that redirect, that are missing, that carry `noindex`, and those whose language is not live yet.' } }
        ]
      },
      {
        title: 'Move the texts automatically',
        body: [
          { word: ['TMS', 'Translators do not work in your code. They use a program of their own. With 30 languages, nobody should send files by hand. A usual circle:'] },
          { ordered: ['A new English text is in the code, with a short **note**: where does it stand, what does it mean?', 'A job in CI sends new texts to the TMS.', 'People translate them there, perhaps with a machine suggestion.', 'A job checks the result and brings it back as a pull request.'] },
          'What can a program check? Whether placeholders such as `{name}` are still there, whether all plural forms exist, and whether a text is much too long.',
          'One case is often forgotten. The English text is **corrected**: "Free delivery" becomes "Free delivery from ₹500". All translations still exist, but now they are wrong. So store with each translation **which** English text it belongs to:',
          { play: { id: 'stale', title: 'Try it: which translations are out of date?', js: "const english = { hello: 'Hello {name}', delivery: 'Free delivery from \u20b9500', buy: 'Buy' };\nconst german = {\n  hello:    { text: 'Hallo {nam}', from: 'Hello {name}' },\n  delivery: { text: 'Kostenlose Lieferung', from: 'Free delivery' },\n};\nconst holes = t => (t.match(/\\{\\w+\\}/g) ?? []).sort().join();\n\nfor (const [key, source] of Object.entries(english)) {\n  const t = german[key];\n  const state = !t ? 'missing'\n    : t.from !== source ? 'out of date'\n    : holes(t.text) !== holes(source) ? 'placeholder is wrong'\n    : 'ok';\n  console.log(key.padEnd(9), state);\n}", task: 'Repair the three texts until all of them are ok.' } },
          { think: { q: 'A translator asks: "Is *Book* the thing or the action?" Whose fault is this?', a: 'Ours. The note was missing. A sentence with each text, or a picture of the page, costs a minute and saves wrong words in 30 languages.' } }
        ]
      },
      {
        title: 'Texts of editors: the CMS',
        body: [
          'So far it was about texts in the **code**: buttons, errors. But most words on a page come from editors: product descriptions, articles, campaigns. They change ten times a day and lie elsewhere.',
          { word: ['CMS', 'Content management system. Editors write there, your page fetches the content through an address.'] },
          { table: { title: 'Two kinds of texts', head: ['', 'Texts of the interface', 'Content'], rows: [
            ['where?', 'in the repository', 'in the CMS'],
            ['who writes?', 'developers, with designers', 'editors'],
            ['when live?', 'with a release', 'at once'],
            ['missing translation?', 'English instead', '**do not show it**, or name the language openly']
          ] } },
          'The last line is important. An English word on a Hindi button is acceptable. An English article of three pages in the middle of a Hindi site is not.',
          'How does a CMS store several languages? There are two ways, and you should know which one yours has:',
          { table: { title: 'Two models', head: ['Way', 'How it looks', 'Good for'], rows: [
            ['per **field**', 'one product, `title: { en, hi }`', 'things that are the same everywhere: products'],
            ['per **document**', 'one article for each language, linked with each other', 'things that differ: campaigns, blog']
          ] } },
          { play: { id: 'content', title: 'Try it: ask for one language', task: 'Which product would be missing on the Hindi page? What do you show instead?', js: "const products = [\n  { id: 1, title: { en: 'Pen', hi: 'कलम' }, text: { en: 'Blue.', hi: 'नीला।' } },\n  { id: 2, title: { en: 'Bag', hi: 'थैला' }, text: { en: 'With two pockets.' } },\n];\nfunction inLanguage(item, lang, must = ['title', 'text']) {\n  const missing = must.filter(f => !item[f][lang]);\n  return missing.length ? { id: item.id, hidden: true, missing } : { id: item.id, title: item.title[lang], text: item.text[lang] };\n}\nfor (const p of products) console.log(inLanguage(p, 'hi'));" } },
          'And do not forget the changes. When an editor corrects the English text, the Hindi one is out of date, exactly as with texts in the code. A good CMS shows this. Otherwise store beside each translation from which version it was made.',
          'Editors also need a **preview** per language. A heading that fits in English may break the layout in German, and nobody but the editor sees it in time.',
          { think: { q: 'Texts of buttons also into the CMS, so that everything is in one place?', a: 'Rather not. A button text belongs to its code: if someone deletes the gap `{count}`, the page breaks. In the repository a check sees this before it goes live.' } }
        ]
      },
      {
        title: 'Each language goes live by itself',
        body: [
          'If everybody waits for the last language, nothing is ever finished. So give each language a **switch**, and rules for when it may be on.',
          { word: ['Coverage', 'Such a rule is a number: 95 per cent of the texts are translated.'] },
          { word: ['Fallback', 'What is missing is shown in English for the time being. That is acceptable for a help text. For some texts it is not:'] },
          { table: { title: 'A rule for each kind of text', head: ['Text', 'When may the language go live?'], rows: [
            ['legal texts, prices, order button', 'only when **everything** is there and checked by a person'],
            ['menus and pages', 'from 95 per cent, the rest in English'],
            ['blog and help', 'at any time. If it is missing, do not show the link']
          ] } },
          { demo: 1 },
          'Mark an English text in a Hindi page with `lang="en"`, so that a screen reader pronounces it correctly.',
          'And look at your figures **per language**: orders, errors, loading time. A broken Tamil checkout disappears completely in the average of all visitors.',
          { think: { q: 'When is all of this too much?', a: 'With two languages and a small site. Then the language in the address, one file per language and a check in CI are enough. A TMS pays off when several people translate regularly.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Folder, subdomain or own domain?', body: [
        '`example.com/hi/` is the simplest: one site, one certificate, one reputation with search engines. `hi.example.com` separates the technology. `example.in` makes sense if the business in a country really stands on its own.'
      ] },
      { title: 'Load only the texts of this page', body: [
        'Do not send all texts in all languages. One file per language and area is enough: `hi/checkout.json`. Pages from the server need only the texts for interactive parts in the browser.'
      ] },
      { title: 'Changing the language in the middle', body: [
        'Go to the same page in the other language, and not to the start page. The basket stays, because it belongs to the person and not to the language. Typed text in a form must stay as well.'
      ] },
      { title: 'From /shoes to /en/shoes', body: [
        'If a site has had no language in its addresses so far, redirect the old ones permanently (status 308) to the English version. Do it for all pages at once, and keep the redirects for years, because links live long.'
      ] }
    ],
    walk: [
      'One list for everything. The router, the redirect and the `hreflang` lines all use it:',
      { code: { label: 'locales.js', lang: 'js', src: "export const locales = {\n  en: { live: true },\n  de: { live: true },\n  hi: { live: true },\n  pt: { live: false },          // translated in part, not yet visible\n};\nexport const DEFAULT = 'en';\nexport const live = Object.keys(locales).filter(l => locales[l].live);\n\nfunction wished(header = '') {\n  return header.split(',')\n    .map(part => {\n      const [name, q] = part.trim().split(';q=');\n      return { name: name.split('-')[0].toLowerCase(), q: q === undefined ? 1 : Number(q) };\n    })\n    .filter(x => x.q > 0)\n    .sort((a, b) => b.q - a.q)\n    .map(x => x.name);\n}\n\nexport function route({ path, saved, accept }) {\n  const first = path.split('/')[1] ?? '';\n  if (live.includes(first)) return { page: path, cache: 'public, s-maxage=300' };        // the address decides\n  if (live.includes(first.toLowerCase()))                                                // /HI/shoes: one spelling\n    return { redirect: path.replace(first, first.toLowerCase()), status: 308 };\n  if (path !== '/') return { status: 404 };\n\n  const choice = [saved, ...wished(accept)].find(l => live.includes(l)) ?? DEFAULT;\n  return { redirect: `/${choice}/`, status: 307, cache: 'private, no-store' };           // depends on the person\n}\n\n// `rest` is the path without the language, for example /shoes\nexport const alternates = (site, rest) => [\n  ...live.map(l => ({ lang: l, href: `${site}/${l}${rest}` })),\n  { lang: 'x-default', href: `${site}/${DEFAULT}${rest}` },\n];" } },
      { code: { label: 'coverage.js', lang: 'js', src: "// english:      { key: text }\n// translations: { key: { text, from } }   from = the English text that was translated\n// strict:       keys that must be complete, such as legal texts\nexport function coverage(english, translations, strict = []) {\n  const open = Object.keys(english).filter(key => translations[key]?.from !== english[key]);\n  const share = 1 - open.length / Object.keys(english).length;\n  const missing = open.filter(key => strict.includes(key));\n  return { share, open, ready: missing.length === 0 && share >= 0.95 };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['status: 307', 'Temporary. Tomorrow the answer may be another one.'],
        ["cache: 'private, no-store'", 'Nobody may store the choice of this person for others.'],
        ['status: 308', 'Permanent: there is exactly one spelling.'],
        ['?.from !== english[key]', 'Missing and out of date are treated alike: both are open.']
      ] } }
    ],
    mistakes: [
      { wrong: 'The same address for all languages.', right: 'The language in the path. Otherwise the first visitor decides for all.' },
      { wrong: 'Sending people elsewhere because of their country.', right: 'The address counts. At most a small suggestion.' },
      { wrong: 'Storing the redirect of the start page in the CDN.', right: '`private, no-store` and status 307.' },
      { wrong: 'A flag for a language.', right: 'Its name, in its own language.' },
      { wrong: 'Writing `hreflang` by hand.', right: 'Generate it from the list, and check the finished pages.' },
      { wrong: 'Waiting for the 30th language.', right: 'A switch for each language, and rules by the kind of text.' },
      { wrong: 'Filling long content with English when the translation is missing.', right: 'Short interface texts yes. Whole articles you leave out, or link to them with the language named.' }
    ],
    say: [
      'The language is in the address, and nobody overrules it. Only the start page asks for the saved choice and for the browser. Its redirect is temporary and is never stored.',
      'This makes the cache simple: each language is an address of its own. If the page depended on `Accept-Language`, the first visitor would decide for all. `Vary` would be correct, but it makes the cache nearly useless.',
      'For search engines each version names all the others and itself, with complete addresses and `x-default`. I generate that from the same list as the routes. And I separate language from market.',
      'Texts travel automatically to the translators and back as a pull request. Each translation knows its English source. And each language goes live by itself: legal texts complete, of the rest 95 per cent.'
    ],
    follow: [
      ['Why not decide by the country of the visitor?', 'People travel, and many countries have several languages. Besides, search engines often visit from one country only and would then see just one version.'],
      ['What do you do if a CDN rule needs the language anyway?', 'I reduce the line first: from `Accept-Language` I make one of my few languages, and only this short value goes into the cache key.'],
      ['How do you handle texts from a database?', 'They need a language as well: a table with product, language and text. The fallback is decided in one place, not in each page.'],
      ['Can you let a machine translate everything?', 'For help texts often as a first version. For legal texts, prices and the order button a person should check it. And one should be able to report a bad translation.'],
      ['Where do you put `hreflang` with 40,000 pages?', 'Into the sitemap, generated from the same list as the router. Then the pages stay light, and there is one place for mistakes. Not in both places.'],
      ['How do you treat texts from a CMS?', 'They go live without a release, so checks have to run in the CMS or when fetching. If a translation is missing, I do not show the content instead of mixing languages.']
    ],
    quiz: [
      ['Where does the language belong?', 'In the address.'],
      ['Which page has to guess the language?', 'Only the start page without a language.'],
      ['Why is `Vary: Accept-Language` not a good solution?', 'There are so many different lines that hardly anything comes from the cache.'],
      ['What must every version name with `hreflang`?', 'All versions, including itself, and `x-default`.'],
      ['How do you notice that a translation is out of date?', 'The stored English source no longer matches.'],
      ['Is language the same as market?', 'No. One is how I write, the other what I sell.'],
      ['How many addresses may you sitemap file contain?', '50,000. For more there is a sitemap index.']
    ],
    takeaways: [
      'Another language is another address.',
      'The choice of one person is never stored for all.',
      'One list for routes and `hreflang`.',
      'Each translation knows its source.',
      'Every language has its own switch.'
    ],
    figures: [
      {
        id: 'route', viewBox: '0 0 360 200', title: 'Who decides about the language?',
        desc: 'With a language in the address the page is delivered. Only the start page asks the person.',
        caption: 'Only the way on the right depends on the person. So only this one must not be stored.',
        svg: `${B(110, 6, 140, 38, 'f-grey', 'a request')}${A('M150 48 L96 72')}${A('M210 48 L264 72')}${B(10, 76, 160, 46, 'f-green', '/hi/shoes', 'the address decides')}${B(190, 76, 160, 46, 'f-yellow', '/', 'saved, then browser')}${A('M90 124 V146')}${A('M270 124 V146')}${B(10, 150, 160, 44, 'f-blue', 'page', 'may be stored')}${B(190, 150, 160, 44, 'f-red', 'redirect', 'never stored')}`
      }
    ],
    steppers: [
      {
        id: 'wrong', viewBox: '0 0 360 150', title: 'The first visitor decides for all',
        desc: 'One address for all languages and a cache in front of it.',
        svg: frames([
          ['Ravi asks for /shoes. His browser prefers Hindi. The cache is empty.', 'Ravi', 'wants Hindi', 'cache', 'empty', 'f-grey', 'server', 'writes Hindi', 1],
          ['The answer goes to Ravi, and the cache keeps it under the address /shoes.', 'Ravi', 'gets Hindi', 'cache', '/shoes: Hindi', 'f-yellow', 'server', 'finished', 0],
          ['Tom asks for /shoes, too. His browser prefers German. The cache sees only the address.', 'Tom', 'wants German', 'cache', '/shoes: Hindi', 'f-yellow', 'server', 'is not asked', 0],
          ['Tom gets the Hindi page. So does everybody after him, until the copy is too old.', 'Tom', 'gets Hindi', 'cache', '/shoes: Hindi', 'f-red', 'server', 'is not asked', 0]
        ].map(([t, a, a2, b, b2, k, c, c2, on]) => [t, B(4, 46, 104, 56, 'f-blue', a, a2) + B(130, 46, 104, 56, k, b, b2) + B(256, 46, 100, 56, on ? 'f-green' : 'f-grey', c, c2)]))
      }
    ],
    demos: [
      {
        title: 'Two visitors, one cache',
        intro: 'Choose how the language is decided. Then send two visitors in a row.',
        markup: `<div class="demo-controls"><label>Decided by <select class="ia-w"><option value="0">browser, same address</option><option value="1">browser, with Vary</option><option value="2">language in the address</option></select></label><button type="button" class="ia-g">Next visitor</button></div><div class="demo-stage"><ul class="ia-l"></ul></div><p class="demo-readout ia-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), V = [['Ravi', 'hi-IN', 'Hindi'], ['Tom', 'de-DE', 'German'], ['Asha', 'hi, en', 'Hindi'], ['Meena', 'hi-IN', 'Hindi']]; let cache, n, out, bad, hit;
          const reset = () => { cache = {}; n = bad = hit = 0; out = []; $('.ia-l').replaceChildren(); G.put($('.ia-r'), 'The cache is empty.'); };
          $('.ia-g').addEventListener('click', () => { const w = +$('.ia-w').value, [who, line, want] = V[n++ % 4], key = w === 0 ? '/shoes' : w === 1 ? '/shoes + ' + line : (want === 'Hindi' ? '/hi' : '/de') + '/shoes', had = key in cache; if (!had) cache[key] = want; else hit++; const got = cache[key]; if (got !== want) bad++; out.push(who + ' wants ' + want + ', gets ' + got + (had ? ' (from the cache)' : ' (from the server)')); const li = document.createElement('li'); li.textContent = out[out.length - 1]; $('.ia-l').append(li); if (out.length > 6) { out.shift(); $('.ia-l').firstChild.remove(); } G.put($('.ia-r'), n + ' visitors, ' + hit + ' from the cache, ' + bad + ' in the wrong language, ' + Object.keys(cache).length + ' copies.'); });
          $('.ia-w').addEventListener('change', reset); reset();
        },
        read: 'Only the third way is right and quick at the same time.'
      },
      {
        title: 'May this language go live?',
        intro: 'Move the numbers. Legal texts have to be complete.',
        markup: `<div class="demo-controls"><label>Translated, in per cent <input type="range" class="ib-p" min="50" max="100" value="96"></label> <output class="ib-o"></output><label><input type="checkbox" class="ib-l"> Legal texts are complete</label></div><p class="demo-readout ib-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const draw = () => { const p = +$('.ib-p').value, l = $('.ib-l').checked; G.put($('.ib-o'), p); G.put($('.ib-r'), !l ? 'Not yet: a legal text is missing. An English one would not be enough here.' : p < 95 ? 'Not yet: too much would be in English.' : p < 100 ? 'Yes. The missing ' + (100 - p) + ' per cent are shown in English for the time being.' : 'Yes, everything is there.'); };
          $('.ib-p').addEventListener('input', draw); $('.ib-l').addEventListener('change', draw); draw();
        },
        read: 'Two rules instead of one feeling. And no language waits for another.'
      }
    ],
    prereqs: [['i18n-basics', 'choosing a language politely, whole sentences'], ['translating-react-app', 'how texts get into the program'], ['cdn-cache-key', 'how a CDN decides what is the same']],
    related: ['i18n-basics', 'rtl-layout', 'translating-react-app', 'cdn-cache-key', 'design-frontend-i18n'],
    staff: [
      'Reading Accept-Language is only allowed in one package.',
      'Delete unused texts: each one costs thirty times.',
      'Store who translated it: a person or a machine.',
      'Compare each language with itself a week ago.'
    ],
    sources: [
      ['Google Search Central: Localized versions of your page', 'https://developers.google.com/search/docs/specialty/international/localized-versions'],
      ['Google Search Central: Multi-regional and multilingual sites', 'https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites'],
      ['Next.js: Internationalization', 'https://nextjs.org/docs/app/guides/internationalization'],
      ['MDN: Vary', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary'],
      ['MDN: Accept-Language', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language'],
      ['MDN: Intl.getCanonicalLocales()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/getCanonicalLocales'],
      ['W3C: Language tags in HTML and XML', 'https://www.w3.org/International/articles/language-tags/']
    ],
    portal: {
      good: ['**Language in the address** (`/hi/shoes`, one spelling), and nobody overrules it. Only `/` asks: saved choice, browser, default, with 307 and `private, no-store`. Otherwise the worst fault: the page depends on `Accept-Language`, the CDN looks only at the address, and the **first visitor decides for all**. `Vary` is correct but makes the cache nearly useless. Language is not market.', '**hreflang**: each version names itself and all the others, with complete addresses, a way back and `x-default`, from one list, checked after the build (`en-GB`, not `en-UK`). Texts travel automatically: with a note, a check of placeholders and plurals, and the **English source stored with every translation**. Live per language: legal texts complete, of the rest 95 per cent, gaps in English. Figures per language.'],
      code: { lang: 'js', tags: ['i18n', 'routing', 'hreflang', 'cdn', 'cache'], src: "export const locales = { en: { live: true }, de: { live: true }, hi: { live: true }, pt: { live: false } };\nconst live = Object.keys(locales).filter(l => locales[l].live), DEFAULT = 'en';\n\nfunction route({ path, saved, accept }) {\n  const first = path.split('/')[1] ?? '';\n  if (live.includes(first)) return { page: path, cache: 'public, s-maxage=300' };   // decides\n  if (live.includes(first.toLowerCase()))\n    return { redirect: path.replace(first, first.toLowerCase()), status: 308 };\n  if (path !== '/') return { status: 404 };\n  const choice = [saved, ...wished(accept)].find(l => live.includes(l)) ?? DEFAULT;\n  return { redirect: `/${choice}/`, status: 307, cache: 'private, no-store' };       // the person\n}\n\nconst alternates = (site, rest) => [\n  ...live.map(l => ({ lang: l, href: `${site}/${l}${rest}` })),                      // itself too\n  { lang: 'x-default', href: `${site}/${DEFAULT}${rest}` },\n];\n\n// { key: { text, from } }: if `from` is not the English text of today, it is open again.\n// Test: the same address with two languages must give the same page." }
    }
  });
})();
