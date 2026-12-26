(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: visitor, CDN, server; what is in the store; what is delivered.
  const fr = (who, store, server, gets, line, bad, k = 'd-dim') => `${B(14, 20, 170, 60, 'f-blue', [who[0], 'd-bold d-small'], [who[1], M])}${A('M184 50 H212')}${B(216, 20, 200, 60, 'f-yellow', ['CDN keeps', 'd-bold d-small'], [store, M])}${server ? A('M416 50 H444') : ''}${B(448, 20, 258, 60, server ? 'f-grey' : 'f-none d-dash', ['server', 'd-bold d-small'], [server || 'is not asked', S])}${B(14, 96, 692, 40, bad ? 'f-red' : 'f-green', [gets, R])}${T(360, 164, line, k + ' d-small d-mid')}`;

  registerGuide('i18n-at-scale', {
    schema: 2,
    id: 'i18n-at-scale', track: 'i18n', order: 7, level: 'Hard',
    title: 'Internationalisation at scale: routing, SEO, caching, rollouts and translation operations',
    concepts: ['internationalisation', 'architecture', 'seo', 'caching'],
    verified: '2026-12-26',
    goal: 'Coldwater sells hiking boots in 30 languages. On Monday at eleven, German customers suddenly see the shop in Japanese. For 40 minutes. The translation is perfect, the server has done nothing wrong, and in the test it cannot be repeated. The same week, the new returns page does not go live, since one language out of 30 is missing. And in Google the English page turns up in Switzerland. By the end of this guide you will be able to build a site for many languages in such a way that these three things cannot happen, and that the 31st language is a line in a list.',
    question: ['How would you design internationalisation for a site in 30 languages: addresses, search engines, caching, releases and the translations themselves?'],
    ask: [
      'Does the language belong in the address, in a cookie, or does one ask the browser?',
      'How do you prevent the CDN from serving the **wrong language**?',
      'What does a search engine need so that it shows the right version?',
      'One of 30 translations is missing. Does everybody wait?'
    ],
    plain: 'With two languages one can do a lot by hand. With thirty, every small mistake happens thirty times. How do you organise it so that each person gets the right language, quickly, and new things do not wait for the slowest?',
    expects: [
      'That the **address** decides about the language, and nothing else.',
      'That you separate language and market.',
      'That everything that depends on the person is not kept in the CDN.',
      'That there is **one** list which everybody reads.',
      'That each language goes live by itself, with a rule for gaps.'
    ],
    words: [
      ['Locale', 'A name for language and region, such as de or de-CH.'],
      ['Market', 'Where one sells: currency, taxes, delivery. Not the same as the language.'],
      ['CDN', 'Computers all over the world which keep finished pages and hand them out.'],
      ['Cache key', 'What the CDN considers to be "the same request". Mostly the address.'],
      ['Accept-Language', 'What the browser says about the wishes of the person, for example de-CH, fr;q=0.8.'],
      ['Vary', 'A note to the cache: keep a separate version for each value of this header.'],
      ['hreflang', 'A tag that tells search engines which address is for which language.'],
      ['x-default', 'The version for everybody whose language is not there.'],
      ['Fallback', 'What people see if a translation is missing.'],
      ['TMS', 'Translation management system: where translators work.'],
      ['Coverage', 'The share of the texts that are finished in a language.']
    ],
    prereqs: [['i18n-basics', 'choosing a language politely, whole sentences'], ['translating-react-app', 'how texts get into the program'], ['cdn-cache-key', 'how a CDN decides what is the same']],
    analogy: {
      title: 'the copy shop next to the museum',
      paras: [
        'A museum hands out guides to the exhibition. In front of the door there is a copy shop, so that not everybody has to go in. The first visitor of the day comes from Japan and asks for "the guide". The copy shop fetches one, Japanese, and keeps a copy. The next one also says "the guide, please", and gets the copy. In Japanese. The museum has made no mistake. The copy shop has made no mistake. The **question** was wrong: it did not contain the language.',
        'If everybody asks for "the German guide", there are thirty piles, and everything is right. And if one asks the copy shop to look closely at each visitor and to keep a pile of its own for every combination of hat, coat and accent, it is right too. But then it has two thousand piles with one sheet each, and has to run into the museum for almost everybody.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 200', title: 'Who is allowed to decide about the language?',
        desc: 'Address /de/boots: decides everywhere, can be shared, can be kept. Cookie and browser: only on the start page, once. IP address: never the language.',
        caption: 'One link, one language. If a friend sends you a link to a German page, you see German, whatever your browser wishes for.',
        svg: `${B(14, 24, 220, 116, 'f-green', ['the address', 'd-bold'], ['/de/boots', M], ['always, on every page', S], ['can be shared and kept', S])}${B(250, 24, 220, 116, 'f-yellow', ['choice, browser', 'd-bold'], ['only at /', M], ['once, and then never again', S], ['the answer is not kept', S])}${B(486, 24, 220, 116, 'f-red', ['the place (IP)', 'd-bold'], ['never for the language', S], ['at most to suggest', S], ['the market', S])}${T(360, 172, 'a German on holiday in Tokyo still reads German', 'd-dim d-small d-mid')}`
      },
      {
        id: 'hits', viewBox: '0 0 720 190', title: 'Two cures, one of them expensive',
        desc: 'Simulation with 5,000 requests for 60 pages in five languages. Vary Accept-Language: 240 different headers, 30 per cent from the cache. Language in the address: 94 per cent.',
        caption: 'Both deliver the right language. But with Vary, "de" and "de-CH, en;q=0.9" are two different things, and almost everybody goes to the server.',
        svg: `${T(14, 56, 'Vary: Accept-Language', M)}<rect class="f-none" x="230" y="32" width="400" height="38" rx="4"/><rect class="f-red" x="230" y="32" width="120" height="38" rx="4"/>${T(362, 56, '30 per cent from the cache', R)}${T(14, 122, '/de/boots', M)}<rect class="f-none" x="230" y="98" width="400" height="38" rx="4"/><rect class="f-green" x="230" y="98" width="376" height="38" rx="4"/>${T(418, 122, '94 per cent from the cache', R + ' d-mid')}${T(360, 170, 'simulation: 5,000 requests, 60 pages, 240 different headers', 'd-dim d-small d-mid')}`
      },
      {
        id: 'links', viewBox: '0 0 720 210', title: 'hreflang: everybody names everybody',
        desc: 'Three pages en, de, ja. Arrows in both directions between all. Each also points to itself. One arrow without a way back: Google ignores the statement.',
        caption: 'With 30 languages, each page has 31 of these lines, itself and x-default included. Nobody can keep that right by hand.',
        svg: `${B(60, 30, 130, 44, 'f-green', ['/en/boots', M])}${B(290, 30, 130, 44, 'f-green', ['/de/boots', M])}${B(175, 140, 130, 44, 'f-green', ['/ja/boots', M])}${A('M190 44 H286', '-good')}${A('M290 62 H194', '-good')}${A('M130 74 L206 136', '-good')}${A('M192 136 L112 78', '-good')}${A('M350 74 L282 136', '-good')}${A('M268 136 L332 78', '-good')}<line class="d-line d-dash" x1="450" y1="20" x2="450" y2="196"/>${B(476, 30, 96, 44, 'f-yellow', ['/en/a', M])}${B(610, 30, 96, 44, 'f-red', ['/de/a', M])}${A('M572 52 H606', '-bad')}${T(590, 102, 'no way back:', 'd-bad d-small d-mid')}${T(590, 120, 'is ignored', 'd-bad d-small d-mid')}${T(590, 156, 'en-UK is wrong too:', S + ' d-mid')}${T(590, 174, 'the code is en-GB', S + ' d-mid')}`
      },
      {
        id: 'flow', viewBox: '0 0 720 184', title: 'The way of a text',
        desc: 'English in the code, with a note and a picture. Collected at night. Translators. Checked: gaps, plurals, length. Pull request. Live per language.',
        caption: 'Nobody copies anything by hand. The machine checks form, people check meaning.',
        svg: `${[['English', 'text, note, picture', 'f-blue'], ['collected', 'every night', 'f-grey'], ['translated', 'people, machine', 'f-yellow'], ['checked', 'gaps, plurals', 'f-grey'], ['live', 'per language', 'f-green']].map(([a, b, c], i) => `${B(14 + i * 142, 30, 122, 58, c, [a, 'd-bold d-small'], [b, S])}${i < 4 ? A(`M${136 + i * 142} 59 H${152 + i * 142}`) : ''}`).join('')}${A('M75 122 V92')}<path class="d-line" fill="none" d="M501 88 V122 H75"/>${T(288, 142, '{name} is missing: back, before anybody sees it', 'd-warn d-small d-mid')}${T(360, 172, 'if the English text changes, 29 translations become old at the same moment', 'd-dim d-small d-mid')}`
      },
      {
        id: 'gaps', viewBox: '0 0 720 192', title: 'What if a translation is missing?',
        desc: 'Legal text: the page does not go live in this language. Ordinary text: up to five per cent may stay English. Help: machine translation, marked. Never: an empty place or the name of the key.',
        caption: 'The kind of text decides, and not the person who happens to be on duty.',
        svg: `${B(14, 20, 222, 100, 'f-red', ['legal, price', 'd-bold d-small'], ['language waits', S], ['nobody may agree to', S], ['something not translated', S])}${B(249, 20, 222, 100, 'f-yellow', ['ordinary text', 'd-bold d-small'], ['up to 5 per cent', S], ['may stay English', S], ['for the time being', S])}${B(484, 20, 222, 100, 'f-green', ['help, tips', 'd-bold d-small'], ['machine translation,', S], ['marked as such,', S], ['a person reads it later', S])}${T(360, 156, 'never: an empty place, or boots.title.new', 'd-bad d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'monday', viewBox: '0 0 720 178', title: 'Monday, eleven o’clock: why the Germans saw Japanese',
      desc: 'Seven frames with visitor, CDN, server and result. The old page /boots without a language, first visitor from Japan. Then the cure.',
      svg: `<g class="step-frame" data-caption="Step 1, 10:59: for four years there has been the address /boots, without a language. The server looks at Accept-Language. It works well, since nothing is kept: each request goes to the server.">${fr(['Germany', '/boots'], '(nothing)', 'reads the header: de', 'boots in German', 'right, but slow')}</g>
        <g class="step-frame" data-caption="Step 2, 11:00: Ferdinand switches on the cache for this page, five minutes long. A sensible change, the page becomes quicker. Nobody thinks of the language, since it cannot be seen in the address.">${fr(['nobody', '-'], '(empty)', 'Cache-Control: s-maxage=300', 'the change is tested with one browser: German', 'one language cannot show the fault', false, 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3, 11:01: the first visitor after that comes from Japan. The CDN has nothing yet, asks the server and keeps the answer under the name /boots.">${fr(['Japan', '/boots'], '/boots: ja', 'reads the header: ja', 'boots in Japanese', 'right, for this one person')}</g>
        <g class="step-frame" data-caption="Step 4, 11:02: a German asks for /boots. For the CDN that is the same thing. It hands out what it has. The server does not hear of it, and therefore there is nothing in its log.">${fr(['Germany', '/boots'], '/boots: ja', '', 'boots in Japanese', 'the first one decides for all, every five minutes anew', true, 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5, 11:41: cache switched off, everything is right and slow again. Zuleika does not want to add a Vary but to put the language where it belongs.">${fr(['Germany', '/boots'], '(off)', 'reads the header: de', 'boots in German', 'back first, reasons afterwards')}</g>
        <g class="step-frame" data-caption="Step 6, three weeks later: each language has its own address. For the CDN /de/boots and /ja/boots are two different things. Without any special rule.">${fr(['Germany', '/de/boots'], '/de/boots, /ja/boots', '', 'boots in German, straight from the cache', 'the mistake can no longer happen', false, 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: only the start page still asks who is coming. Its answer depends on the person, so it says: private, no-store. The CDN lets it through and does not keep it.">${fr(['Germany', '/'], '(not kept)', 'saved? browser? then /de/', 'a redirect to /de/, only for this person', 'one single place that asks', false, 'd-good')}</g>`
    }],
    bigPicture: [
      'With two languages, internationalisation is a question of texts. With thirty, it is a question of **operation**. The difficult things are no longer plurals but: who gets which page from which cache? Who knows that the Polish terms are out of date? How does a new function go live if nobody can read all the versions?',
      { figure: 'who' },
      'One single decision takes away most of this work: the language is in the address. After that, links, caches, search engines and statistics work by themselves, since they all think in addresses anyway. Everything else in this guide builds on it.'
    ],
    stepsIntro: ['Coldwater and its people are invented. The programs are real and have nine tests: choosing the way, a small CDN on which the Monday fault can be repeated, checking the hreflang tags, and deciding whether a language may go live. The hit rates come from a simulation and not from a real CDN. What search engines do is taken from Google’s documentation.'],
    steps: [
      {
        title: 'put the language into the address',
        body: [
          { stepper: 'monday' },
          '`/de/boots`. With exactly one spelling: `/DE/boots` is redirected permanently. A language that does not exist gives 404, and not secretly English.',
          'If the language is in the address, **nobody overrules it**: not the cookie, not the browser, not the country. Google expressly advises against automatically redirecting people from one language version to another, because then visitors and search engines cannot see all the versions. If the browser wishes for something else, show a small bar: "This page is also available in German."',
          'Only the start page `/` asks: is there a saved choice? Otherwise the browser. Otherwise English. It answers with a **temporary** redirect (307) and `private, no-store`. In Next.js the place for this is `proxy.ts`, formerly `middleware.ts`.'
        ]
      },
      {
        title: 'separate language and market',
        body: [
          'In Switzerland people speak four languages and pay in francs. In Austria one reads German and pays in euros, with different taxes from Germany. So these are two questions: **how do I write?** and **what do I sell?**',
          'Two ways work well. Both in the address: `/de-ch/`. That is good for shops, but multiplies the pages. Or only the language in the address, and the market as a setting that applies to price and delivery. Then these parts must not be in the cached page but have to be loaded separately, or else you have the Monday fault again, only with prices.',
          'Do not use flags for languages. A flag is a country. Which one should stand for Arabic?'
        ]
      },
      {
        title: 'the CDN must not have to think',
        body: [
          { figure: 'hits' },
          'The fault on Monday is the worst one in this field, since one person’s language goes to thousands. It always arises in the same way: the answer depends on something that is not in the cache key.',
          'There are two cures. `Vary: Accept-Language` makes the CDN keep a separate version for each header. That is correct, but there are hundreds of different headers. In the simulation there were 240 for 5,000 requests, and only 30 per cent came from the cache. With the language in the address it was 94.',
          'So a rule for the whole team: a page with a language in its address may not read `Accept-Language` or the cookie for it. And whatever depends on the person is `private`.',
          { callout: { kind: 'warn', paras: ['Test caches with **two** languages, one straight after the other, on the same address. Ferdinand’s test with one browser had to go well. A test of four lines would have found it: ask in Japanese, ask in German, compare.'] } }
        ]
      },
      {
        title: 'tell the search engines',
        body: [
          { figure: 'links' },
          'Each page names all its language versions, **itself included**, with complete addresses. And each of them has to link back. Google ignores the statement if the way back is missing. For everybody else there is `x-default`.',
          'The codes are a frequent mistake: first the language, then if needed the country. `en-UK` does not exist, it is `en-GB`. A country alone is not enough either. `checkAlternates` finds such things with `Intl.getCanonicalLocales`, and it finds missing ways back and pages that do not exist.',
          'With 30 languages and 2,000 pages, that makes almost 1.9 million such lines. They come from the one list, never from a person. And a language that is not public yet must not appear in them.'
        ]
      },
      {
        title: 'move the texts automatically',
        body: [
          { figure: 'flow' },
          'By hand it works for about three languages. After that you need a circuit: collect new English texts every night, send them to the translators, check them, bring them back as a pull request.',
          'Two things decide the quality. A **note** for each text: "Button, 12 characters at most, opens the size table", and a picture of the place. Without it, translators guess whether "Order" is a verb or a noun. And a **check** by the machine: are all the gaps there? All the plural forms that the language needs? Is it far too long?',
          'The most frequent fault later on is a different one: somebody improves the English text, and 29 translations go on saying the old thing. So `state` keeps, with every translation, the English text it was made from. If that has changed, it counts as open.'
        ]
      },
      {
        title: 'let each language go live by itself',
        body: [
          { figure: 'gaps' },
          'If everybody waits for the last language, the slowest one decides about the business. So there is a switch per language, and a rule instead of a discussion. `mayGoLive` asks two things. Are all the **legal** texts there and up to date? And are at least 95 per cent of the others finished?',
          'What is missing after that appears in English, for the time being. Not as an empty place, and not as `boots.title.new`. This only works if the rule depends on the **kind** of text. With terms and prices there is no English substitute, since nobody can agree to something that they cannot read.',
          'And look at the figures for each language separately. On average everything can be fine while in Polish nobody has been able to order for two days.'
        ]
      },
      {
        title: 'one list for everything',
        body: [
          '`locales.js` is read by the routing, the tags, the build, the language switch and the checks. The 31st language begins with one line: `live: false`. Then it is built, checked and visible to colleagues. When it is good enough, `true`.',
          'Without this list there are five, and one is always out of date. At Coldwater the language switch had shown Portuguese for three weeks, while the pages did not exist yet.',
          { table: { title: 'What goes wrong with 30 languages, and what prevents it', head: ['What happens', 'Why', 'What prevents it'], rows: [
            ['Wrong language from the CDN', 'answer depends on the header', 'language in the address'],
            ['Everybody lands on English', 'redirect kept in the cache', 'private, no-store at /'],
            ['Wrong version in Google', 'no way back, wrong code', 'tags from the list, checked'],
            ['Old terms in 4 languages', 'only the English text changed', 'keep the source with it'],
            ['Release waits', 'one language is missing', 'switch per language, rule for gaps'],
            ['Ordering broken in Polish', 'hidden in the average', 'figures per language']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview begin with the address and derive the rest from it: "Because the language is in the address, the CDN, search engines and statistics work without special rules." Then tell the Monday fault. It takes one minute and shows that you have thought about operation.',
      'After that ask back: "How many languages, and how many markets?" With three languages I would build much less of this.'
    ],
    staffIntro: 'A staff-level answer sees the platform behind it: one package for all teams, costs per text, quality measured per language, and an honest place for machine translation.',
    staffPoints: [
      { title: 'A small platform instead of thirty solutions', body: [
        'If five teams each build their own routing, there are five Mondays. One package with four things is enough: the list, choosing the way, the tags, the formatting. In addition, two checks that every team gets without doing anything: a trial language in the component library and `checkAlternates` in the build. Do not make it larger. What a team does with its texts is its own affair, as long as they go through the same circuit.',
        { callout: { kind: 'staff', paras: ['Forbid reading `Accept-Language` outside this package, by lint. It is one line, and it prevents the most expensive fault in this guide. Whoever really needs it comes and asks, and that conversation is always worth it.'] } }
      ] },
      { title: 'Each text costs thirty times', body: [
        'A new sentence is written in a minute and then costs thirty translations, thirty checks, and thirty more with every change. So deleting and reusing is worth more than any discount. Measure once: how many texts are not used anywhere any more? At Coldwater it was 1,100 of 6,400. And reuse whole sentences, not words: "Save" as a button and "Save" as in "save 10 per cent" are two different texts in almost every language. They need two keys, although they look the same.'
      ] },
      { title: 'Machine translation, but honestly', body: [
        'For help pages, reviews and the first version, machine translation today is mostly good enough. For the name of a product, for the button that costs money, and for everything legal it is not, at least not without a person. So decide by the kind of text, and store with it **who** translated it. Then you can go through the most-read machine texts first. And watch out: the machine is weakest where you do not notice it, namely in languages that nobody in the company reads. That is precisely where you need somebody from outside, once a quarter.'
      ] },
      { title: 'Measure per language, and act per language', body: [
        'Three figures for each language, next to each other: errors, loading time, how many reach the end. Loading time is often different, because Japanese and Chinese need larger fonts and because the CDN has fewer copies of rarely used pages. An alarm on the total does not notice a small language. So compare each language **with itself a week ago**. And be prepared to take one back: a language in which 60 per cent is missing for a year is a promise that is broken every day. An honest English page is better than that.'
      ] }
    ],
    walks: [
      { label: 'locales.js and route.js: one list, one decision', lang: 'js',
        code: `// The ONE list. Routing, tags, build and language switch all read it.
export const locales = {
  en: { live: true },  de: { live: true },  fr: { live: true },
  ja: { live: true },  ar: { live: true, dir: 'rtl' },
  pt: { live: false },                         // translated, not yet public
};
export const DEFAULT = 'en';
export const live = Object.keys(locales).filter(l => locales[l].live);

import { live, DEFAULT } from './locales.js';

const wished = header => (header ?? '').split(',')
  .map(p => { const [tag, q] = p.trim().split(';q='); return [tag.toLowerCase(), q === undefined ? 1 : +q || 0]; })
  .filter(([tag, q]) => tag && q > 0).sort((a, b) => b[1] - a[1])
  .map(([tag]) => tag.split('-')[0]);

// What happens with an address? The address decides, and nobody else.
export function route({ path, saved, accept }) {
  const [, first = ''] = path.split('/');
  if (live.includes(first)) return { page: path, locale: first, cache: 'public, s-maxage=300' };
  if (live.includes(first.toLowerCase())) {                 // /DE/boots: one spelling only
    return { redirect: path.replace(first, first.toLowerCase()), status: 308, cache: 'public, s-maxage=300' };
  }
  if (path !== '/') return { status: 404, locale: DEFAULT };
  const choice = [saved, ...wished(accept)].find(l => live.includes(l)) ?? DEFAULT;
  return { redirect: \`/\${choice}/\`, status: 307, cache: 'private, no-store' };   // depends on the PERSON
}`,
        notes: [
          'The first `if` is the most important line: a known language in the address, and nothing else is asked.',
          'Portuguese is in the list but gives 404. It becomes public with one word.'
        ] },
      { label: 'cdn.js: the Monday fault, small enough for a test', lang: 'js',
        code: `// A very small CDN. \`keyOf\` decides what counts as "the same request".
export function cdn(origin, keyOf) {
  const store = new Map(), count = { hits: 0, all: 0 };
  return {
    count,
    get(request) {
      count.all++;
      const key = keyOf(request);
      if (store.has(key)) { count.hits++; return store.get(key); }
      const answer = origin(request);
      if (!/no-store|private/.test(answer.cache ?? '')) store.set(key, answer);
      return answer;
    },
  };
}`,
        notes: [
          'With `r => r.path` and a page that reads the header, the second visitor gets the language of the first.',
          '`keyOf` is the whole secret of a CDN. If something is missing in it, people get what belongs to others.'
        ] },
      { label: 'alternates.js: making tags and checking them', lang: 'js',
        code: `import { live, DEFAULT } from './locales.js';

export const alternates = (site, path) => [
  ...live.map(l => ({ lang: l, href: \`\${site}/\${l}\${path}\` })),
  { lang: 'x-default', href: \`\${site}/\${DEFAULT}\${path}\` },
];

// pages: { address: [{ lang, href }] }, collected from the finished HTML.
export function checkAlternates(pages) {
  const found = [];
  for (const [url, tags] of Object.entries(pages)) {
    const say = t => found.push(\`\${url}: \${t}\`);
    if (!tags.some(t => t.href === url)) say('does not name itself');
    for (const { lang, href } of tags) {
      if (!/^https:\\/\\//.test(href)) say(\`\${href} is not a complete address\`);
      if (lang !== 'x-default') {
        let right;
        try { [right] = Intl.getCanonicalLocales(lang); } catch { right = null; }
        if (right !== lang) say(\`\${lang} \${right ? \`should be \${right}\` : 'is not a language'}\`);
      }
      if (href === url) continue;
      if (!pages[href]) say(\`\${href} does not exist\`);
      else if (!pages[href].some(t => t.href === url)) say(\`\${href} does not link back\`);
    }
  }
  return [...new Set(found)];
}`,
        notes: [
          'Check the **finished** pages after the build, not the function. Mistakes arise when putting things together.',
          '`Intl.getCanonicalLocales("en-UK")` gives `en-GB`. So the browser and Node already know the correct codes.'
        ] },
      { label: 'release.js: may this language go live?', lang: 'js',
        code: `// texts: { key: { en, kind: 'legal' | 'normal' | 'help' } }
// done:  { key: { text, from } }   \`from\`: the English text it was made from
export function state(texts, done) {
  const open = [];
  for (const [key, { en, kind }] of Object.entries(texts)) {
    const t = done[key];
    if (!t) open.push({ key, kind, why: 'missing' });
    else if (t.from !== en) open.push({ key, kind, why: 'English has changed' });
  }
  return { share: 1 - open.length / Object.keys(texts).length, open };
}

// May the new thing go live in this language?
export function mayGoLive({ share, open }, { enough = 0.95 } = {}) {
  const stop = open.filter(o => o.kind === 'legal');
  if (stop.length) return { go: false, because: stop.map(o => \`\${o.key}: \${o.why}\`) };
  if (share < enough) return { go: false, because: [\`only \${Math.floor(share * 100)} per cent\`] };
  return { go: true, inEnglish: open.map(o => o.key) };          // a few may stay English
}`,
        notes: [
          '`from` keeps the English text with it. Without it, nobody knows which translations are out of date.',
          'The answer contains reasons. "terms: English has changed" helps more than a red cross.'
        ] }
    ],
    demos: [
      {
        title: 'The Monday fault',
        intro: 'Send visitors to the page and see what they get. Then change how the site is built.',
        markup: `<div class="demo-controls"><label>Built with <select class="mo-k"><option value="path">/boots, cache looks at the address</option><option value="vary">/boots, with Vary: Accept-Language</option><option value="lang">/de/boots, language in the address</option></select></label></div>
          <div class="demo-controls"><button type="button" class="mo-ja">Visitor from Japan</button><button type="button" class="mo-de">Visitor from Germany</button><button type="button" class="mo-ch">Visitor from Switzerland (de-CH)</button></div>
          <div class="demo-stage"><p class="mo-out"></p></div><p class="demo-readout mo-read" aria-live="polite"></p>`,
        css: '.mo-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let store, log, wrong, server;
          function reset() { store = new Map(); log = []; wrong = server = 0; G.put($('.mo-out'), '(nobody has been here yet)'); G.put($('.mo-read'), 'The cache is empty.'); }
          function visit(accept) { const lang = accept.slice(0, 2), k = $('.mo-k').value, path = k === 'lang' ? `/${lang}/boots` : '/boots', key = k === 'vary' ? `${path} | ${accept}` : path, hit = store.has(key); if (!hit) { store.set(key, lang); server++; } const got = store.get(key); if (got !== lang) wrong++; log.push(`${accept.padEnd(6)} ${path.padEnd(10)} ${hit ? 'from the cache' : 'from the server'}: ${got}${got !== lang ? '   WRONG' : ''}`); log = log.slice(-7); G.put($('.mo-out'), log.join('\n')); G.put($('.mo-read'), `${wrong ? `${wrong} got the wrong language.` : 'Everybody has got the right language.'} ${store.size} ${store.size === 1 ? 'version' : 'versions'} in the cache, ${server} times asked the server.`); }
          for (const [s, a] of [['.mo-ja', 'ja'], ['.mo-de', 'de'], ['.mo-ch', 'de-CH']]) $(s).addEventListener('click', () => visit(a)); $('.mo-k').addEventListener('input', reset); reset();
        },
        read: 'First Japan, then Germany. Then the same with Vary: right, but Germany and Switzerland each need a version of their own.'
      },
      {
        title: 'May Polish go live?',
        intro: '40 texts, 3 of them legal. Set what is missing, and what the rule is.',
        markup: `<div class="demo-controls"><label>Ordinary texts missing <input type="range" class="li-n" min="0" max="37" value="1"></label><label>Legal texts out of date <input type="range" class="li-l" min="0" max="3" value="0"></label><label>At least finished, per cent <input type="range" class="li-e" min="50" max="100" step="5" value="95"></label></div>
          <p class="demo-readout li-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = +$('.li-n').value, l = +$('.li-l').value, e = +$('.li-e').value, share = (40 - n - l) / 40 * 100; G.put($('.li-read'), l ? `No. ${l} legal ${l === 1 ? 'text is' : 'texts are'} out of date. There is no English substitute for that, whatever the percentage.` : share < e ? `Not yet: ${Math.floor(share)} per cent, and ${e} are needed. The other languages do not wait.` : n ? `Yes. ${n} ${n === 1 ? 'text appears' : 'texts appear'} in English for the time being.` : 'Yes, everything is translated.'); }
          for (const s of ['.li-n', '.li-l', '.li-e']) $(s).addEventListener('input', show); show();
        },
        read: 'One legal text out of date weighs more than ten ordinary ones that are missing. That is the entire point of the rule.'
      }
    ],
    mistakes: [
      { wrong: 'The same address for all languages.', right: 'The language in the path. Otherwise the first visitor decides.' },
      { wrong: 'Sending people elsewhere because of browser or country.', right: 'The address counts. At most a small bar with a suggestion.' },
      { wrong: 'Keeping the redirect of the start page in the CDN.', right: '`private, no-store` and 307.' },
      { wrong: 'A flag for a language, a language for a market.', right: 'Two questions, two settings.' },
      { wrong: 'Writing hreflang by hand, or `en-UK`.', right: 'Out of the list, and check the finished pages.' },
      { wrong: 'Waiting for the 30th language.', right: 'A switch per language, and a rule by the kind of text.' },
      { wrong: 'Correcting the English text and forgetting the rest.', right: 'Store the source with every translation. Changed means open.' }
    ],
    say: [
      'The language is in the address, with one fixed spelling, and nobody overrules it. Only the start page asks for the saved choice and for the browser, and its redirect is temporary and is not kept in the cache.',
      'For the CDN this makes it simple: each language is an address of its own. If the page depended on Accept-Language, the first visitor would decide for all the others. Vary would be correct, but there are hundreds of different headers, and then hardly anything comes from the cache.',
      'For search engines, each page names all its versions including itself, with complete addresses and x-default, generated from one list and checked after the build. Language and market are two different things: how I write, and what I sell.',
      'Texts run automatically: collected, translated, checked, back as a pull request. Each translation knows which English text it comes from. And each language goes live by itself: legal texts must be complete, of the others 95 per cent, the rest stays English for the time being.'
    ],
    follow: [
      ['Path, subdomain or a domain for each country: which one?', 'Mostly the path. One domain, one certificate, one set of rules in the CDN, and the reputation with search engines stays together. A domain for each country is worth it if there really are different businesses: their own prices, their own legal texts, their own teams. In some countries people also trust the local ending more. Subdomains are in between and seldom have an advantage of their own. Google accepts all three and only advises against parameters such as `?lang=de`. The most important thing is that you do not change it every two years, since each move costs months in the search results.'],
      ['How do you load only the texts that a page needs?', 'If pages are produced on the server, the problem hardly exists: the texts are in the HTML, and only what interactive parts need goes to the browser. For those: a separate file for each language **and** each area, with a fingerprint in the name, so that it can be kept for ever. A typical mistake is one file per language with all 6,400 texts, 300 kilobytes, for a page with 40 sentences. The other one is a hundred tiny files. In between, by route, is mostly right. And have the build report it if a language package grows above a limit.'],
      ['Someone changes the language in the middle of the checkout. What happens?', 'The address changes to the same page in the other language, and the basket has to come along. So the basket must not depend on the language: it contains product numbers and amounts, never translated names. What people have typed must remain, too. That is why the switch is a link to **this** page and not to the start page. The choice is saved, for the next visit to `/`. If the page does not exist in the other language, say so, and offer the nearest one that does. And test this case with the back button. It is almost always forgotten.'],
      ['How would you introduce this in a site which already has /boots without a language?', 'Slowly. First bring in the new addresses beside the old ones, with the same content, for one language. Check tags and caches. Then the others. The old addresses redirect to the language version, but not by browser: they go to the language that search engines know there, mostly English, permanently with 308. Otherwise the redirect depends on the person again and cannot be kept. The old links stay for ever. For some weeks watch the search results per language, since a dip is normal at first. And do not change design and addresses in the same month.'],
      ['When is all this too much?', 'With two or three languages, one team and no CDN with kept pages. Then a folder with files, the path in the address and the tags from a list are enough. I would do the address and the list from the beginning, because they are hard to change later and cost almost nothing. A translation system, the switch per language, and the figures per language can wait until somebody notices that they are missing. Mostly that is between the fourth and the sixth language.']
    ],
    quiz: [
      ['What decides about the language of a page?', 'The address. Browser and saved choice only on the start page.'],
      ['Why did Germans see the Japanese page?', 'The page depended on the header, but the cache key was only the address. The first visitor decided.'],
      ['Vary: Accept-Language is correct. Why is it nevertheless not a good solution?', 'There are hundreds of different headers, so there is hardly ever a hit.'],
      ['Which cache header does the redirect at / need?', '`private, no-store`, since it depends on the person.'],
      ['What are three rules for hreflang?', 'Name itself too, every link needs a way back, complete addresses. And x-default for the rest.'],
      ['When does a translation count as open although it exists?', 'When the English text from which it was made has changed.'],
      ['A legal text is missing in Polish, 99 per cent is finished. What happens?', 'Polish waits. The other languages go live.']
    ],
    takeaways: [
      'The language is in the address.',
      'Nobody overrules the address.',
      'What depends on the person is not kept.',
      'Language and market are two questions.',
      'One list, read by everybody.',
      'Every translation knows its source.',
      'Each language goes live by itself.',
      'Look at the figures per language.'
    ],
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
      good: [
        '**Language in the address** (`/de/boots`, one spelling), and nobody overrules it. Only `/` asks: saved choice, browser, English, with 307 and `private, no-store`. Otherwise the worst fault: the page depends on `Accept-Language`, the CDN looks only at the address, and the **first visitor decides for all**. `Vary` is correct but costs the cache (simulation: 30 instead of 94 per cent hits). Language is not market.',
        '**hreflang**: each version names itself and all the others, with complete addresses, way back and `x-default`, from one list, checked after the build (`en-GB`, not `en-UK`). Texts automatically: note and picture, check of gaps and plurals, the **English source stored with every translation**. Live per language: legal texts complete, of the rest 95 per cent, gaps in English. Figures per language.'
      ],
      code: { lang: 'js', tags: ['i18n', 'routing', 'hreflang', 'cdn', 'cache'], src: "export const locales = { en: { live: true }, de: { live: true }, pt: { live: false } };\nconst live = Object.keys(locales).filter(l => locales[l].live), DEFAULT = 'en';\n\nfunction route({ path, saved, accept }) {\n  const first = path.split('/')[1];\n  if (live.includes(first)) return { page: path, cache: 'public, s-maxage=300' };   // decides\n  if (live.includes(first.toLowerCase())) return { redirect: path.replace(first, first.toLowerCase()), status: 308 };\n  if (path !== '/') return { status: 404 };\n  const choice = [saved, ...wished(accept)].find(l => live.includes(l)) ?? DEFAULT;\n  return { redirect: `/${choice}/`, status: 307, cache: 'private, no-store' };       // the person\n}\n\nconst alternates = (site, path) => [\n  ...live.map(l => ({ lang: l, href: `${site}/${l}${path}` })),                      // itself too\n  { lang: 'x-default', href: `${site}/${DEFAULT}${path}` },\n];\n\n// The test that would have prevented the Monday:\n//   get('/boots', { accept: 'ja' }); get('/boots', { accept: 'de' })  -> must differ\n\n// { key: { text, from } }: if `from` is no longer the English text, it is open again" }
    }
  });
})();
