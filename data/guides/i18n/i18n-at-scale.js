registerGuide("i18n-at-scale", {
  id: "i18n-at-scale",
  track: "i18n",
  order: 7,
  level: "Hard",
  title: "Internationalisation at scale: routing, SEO, caching, rollouts and translation operations",
  concepts: ["internationalisation", "architecture", "seo", "caching"],
  goal: "You will be able to design i18n for a large site: one URL for each language, correct signals for search engines, caches that never show the wrong language, safe releases, and a process that keeps texts current.",
  expects: "This is a system design question. They want URLs as the base, `hreflang`, a cache key that contains the locale, no forced redirects, and a translation process that does not block releases.",
  ask: [
    "How would you design i18n for a site in 30 languages?",
    "Should the language be in the URL, a cookie or a domain?",
    "How do you stop the CDN from serving the wrong language?",
    "How do you release a feature when some translations are missing?"
  ],
  words: [
    ["Locale routing", "The URL shows the language, such as `/de/` or `example.de`."],
    ["hreflang", "A hint for search engines that lists the same page in other languages."],
    ["x-default", "The `hreflang` value for the page to show when no language fits."],
    ["Canonical URL", "The main address of a page, if it is reachable at several addresses."],
    ["Cache key", "What a cache uses to decide whether two requests are the same."],
    ["Vary", "A response header that names request headers which change the answer."],
    ["CDN", "Servers around the world that keep copies of your pages."],
    ["Geo-redirect", "Sending people to another page because of their location."],
    ["TMS", "Translation management system: the tool where translators work."],
    ["Translation memory", "A store of earlier translations that can be used again."],
    ["Market", "A business region with its own prices, rules and payment methods."],
    ["Coverage", "The share of texts that are translated in one language."]
  ],
  like: [
    "An international chain of libraries",
    "Every edition of a book has its own number on the shelf, and the catalogue lists all editions. Nobody at the door takes your book away because of your passport. New chapters arrive in some languages earlier, and until then readers get the English page.",
    [
      ["A number for each edition", "One URL for each language."],
      ["The catalogue", "`hreflang`."],
      ["Nobody takes your book away", "No forced redirects."],
      ["The English page for now", "Fallback."],
      ["The translation office", "The translation process."]
    ]
  ],
  flow: [
    "1. The URL decides the language: `/de/boots`",
    "2. The edge removes noise and looks in the cache",
    "3. The server renders with the right messages and market",
    "4. Search engines read `lang` and `hreflang`",
    "5. New texts flow to translators and come back automatically"
  ],
  who: ["URL", "cache", "render", "search signals", "translation loop"],
  read: "When the URL contains the language, caching, sharing and search engines all become simple. Most other designs are harder because they break this rule.",
  explain: [
    "Start with the URL. If `/de/boots` always shows German, then a link shows everyone the same page, a search engine can index it, and a cache can store it. If one URL shows different languages depending on a cookie, all three become difficult. Use a path such as `/de/` in most cases. Separate domains such as `example.de` can build trust in a country, but cost more to run.",
    "Next come search engines and caches. Each page lists its other language versions with `hreflang`, including itself, and all versions must list each other. Do not redirect people by force because of their location. Search engines often visit from one country and would never see the other versions, and travellers get annoyed. Show a small hint instead: 'This page is also available in German'. In caches, the language must be part of the key. With the language in the path this happens by itself. Avoid `Vary: Accept-Language`, because browsers send hundreds of variations and the cache almost never finds a match.",
    "At this size, the process is as important as the code. Texts are extracted in CI, sent to a translation system, translated, checked and merged by pull request. A release never waits for the last language. Decide for each market: is a feature shown with English texts, or hidden until it is ready? Legal texts are never shown as a fallback. And separate the language from the market: prices, taxes and payment methods belong to the country, and someone in Germany may read in English and pay in euros."
  ],
  steps: [
    ["Put the language in the URL", "`/de/…`, with one fixed spelling. Redirect only the start page, once, based on choice or browser.", "Links, caches and search engines need a stable address."],
    ["Separate language and market", "`/en-de/` or a market setting for prices, taxes and payment.", "Language tells you how to write, and the market tells you what to sell."],
    ["Give search engines the right signals", "`<html lang>`, translated titles, `hreflang` for all versions and `x-default`.", "The right version then appears in each country."],
    ["Make the cache safe", "Language in the path or cache key, and ignore `Accept-Language` on pages with a language.", "The worst bug here is a page in the wrong language for thousands of people."],
    ["Automate the text process", "Extraction, TMS, checks and pull requests. Comments and screenshots for context.", "Copying by hand stops working after about three languages."],
    ["Release in steps", "Flags for each market, a minimum coverage, and a fallback rule for each type of text.", "New features do not wait for the slowest language."]
  ],
  detail: {
    gives: "A site where a new language is mostly configuration and translation work.",
    not: "It doesn't solve legal and cultural questions. A market needs local people who know prices, law and tone."
  },
  tables: [
    {
      at: 1,
      title: "Where to put the language",
      head: ["Way", "Example", "Good", "Less good"],
      rows: [
        ["Path", "`example.com/de/`", "Simple, one domain, easy to cache", "Less local feeling"],
        ["Subdomain", "`de.example.com`", "Separate hosting possible", "Cookies and analytics need more care"],
        ["Country domain", "`example.de`", "Strong local signal and trust", "Cost, and one domain is one country, not a language"],
        ["Query or cookie only", "`?lang=de`", "Quick to build", "Bad for search, links and caches"]
      ],
      note: "Choose the path unless the business has a clear reason for domains."
    },
    {
      at: 6,
      title: "What happens if a text is missing?",
      head: ["Type of text", "Rule"],
      rows: [
        ["Normal interface text", "Show the fallback language and report it"],
        ["New feature with many texts", "Keep the flag off until coverage is high enough"],
        ["Marketing page", "Do not publish the page in this language yet, and leave it out of `hreflang`"],
        ["Legal text, prices, safety", "Never use a fallback. Block the release in this market"]
      ],
      note: "Write these rules down with the business side, not only with developers."
    }
  ],
  more: {
    4: {
      how: "Why `Vary: Accept-Language` destroys the cache:",
      lang: "js",
      code: "const headers = ['de', 'de-DE,de;q=0.9', 'de-DE,de;q=0.9,en;q=0.8', 'de-AT,de;q=0.9,en;q=0.7', 'de', 'de,en;q=0.5'];\nconst hitRate = (keys) => Math.round((1 - new Set(keys).size / keys.length) * 100) + '%';\nconsole.log('key with Accept-Language:', hitRate(headers.map((h) => '/boots|' + h)));\nconsole.log('key with /de/ in the path:', hitRate(headers.map(() => '/de/boots')));",
      out: "key with Accept-Language: 17%\nkey with /de/ in the path: 83%",
      see: "All six people want German. Five different headers create five copies of the same page."
    }
  },
  staff: [
    "Once you're comfortable with the architecture, build a small i18n platform: one package with routing, formatting and checks, so that each team does not invent its own.",
    "Watch quality for each locale, not only overall: errors, conversion and Web Vitals. A broken checkout in one language disappears in the average.",
    "Machine translation is useful for a first version and for help pages. Define which texts need a person, and mark what was translated by a machine for later review.",
    "Plan the cost: every new text is multiplied by the number of languages. Reusing sentences and deleting old ones saves real money."
  ],
  deeper: {
    titles: ["A shared i18n platform", "Watching each locale", "Where machine translation fits", "The cost of every text"],
    next: ["translating-react-app", "rtl-layout", "i18n-basics"]
  },
  practice: {
    title: "Review a design",
    after: 4,
    points: [
      ["'The language is in a cookie'", "Ask about links, search engines and the CDN."],
      ["'We redirect by IP address'", "Ask about travellers and crawlers."],
      ["'We release when all 30 languages are ready'", "Ask for flags and fallback rules."]
    ]
  },
  senior: {
    layers: {
      title: "Incidents and their causes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Germans suddenly see a French page", "The language is not in the cache key", "Language in the path, and a test for cached pages"],
        ["Only the English site appears in search", "Forced redirects by IP", "No redirects, `hreflang`, a visible switch"],
        ["`hreflang` is ignored", "The pages do not link back to each other", "Create all links from one list"],
        ["A release waits two weeks", "Translation is a manual step before the release", "Flags for each market, continuous translation"],
        ["One language crashes", "A broken placeholder in a message", "Check messages in CI and test a page in every language"]
      ],
      note: "Pages with personal data must not be in a shared cache at all, whatever the language is."
    },
    groups: [["Order of decisions for the start page", [
      ["1. The URL", "If it contains a language, use it. Never override it."],
      ["2. The saved choice", "A cookie from the language switch."],
      ["3. The browser's languages", "`Accept-Language`, matched with what you offer."],
      ["4. The default", "The language with the widest use."]
    ]]],
    measure: ["Coverage for each language and release.", "Time from a new text to its release in all languages.", "Cache hit rate, errors and conversion for each locale."],
    code: {
      lang: "js",
      src: "const links = (path, locales, fallback) => [...locales.map((l) => [l, '/' + l + path]), ['x-default', '/' + fallback + path]]\n  .map(([lang, href]) => '<link rel=\"alternate\" hreflang=\"' + lang + '\" href=\"https://example.com' + href + '\">');\nconsole.log(links('/boots', ['en', 'de'], 'en').length, 'links, the same on every version');",
      see: "`3 links, the same on every version`. Created from one list, so no page forgets to link back."
    },
    add: "A strong answer bases everything on the URL, separates language and market, explains the cache key, avoids forced redirects, automates translation, and defines fallback rules for each type of text."
  },
  sources: [
    ["Google Search Central: Tell Google about localized versions of your page", "https://developers.google.com/search/docs/specialty/international/localized-versions"],
    ["Google Search Central: Managing multi-regional and multilingual sites", "https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites"],
    ["Next.js: Internationalization", "https://nextjs.org/docs/app/guides/internationalization"]
  ],
  code: `// config/locales.ts: the single list that everything uses
export const locales = {
  en: { dir: 'ltr', live: true },
  de: { dir: 'ltr', live: true },
  ar: { dir: 'rtl', live: true },
  ja: { dir: 'ltr', live: false },                // translated, but not public yet
} as const;
export type Locale = keyof typeof locales;
export const DEFAULT: Locale = 'en';
export const liveLocales = (Object.keys(locales) as Locale[]).filter((l) => locales[l].live);
const isLive = (l: string): l is Locale => (liveLocales as string[]).includes(l);

// proxy.ts (called middleware.ts in older Next.js versions)
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split('/')[1];
  if (isLive(first)) return NextResponse.next();  // the URL decides. Never override it.

  // No language in the URL: choose once, politely
  const saved = request.cookies.get('locale')?.value ?? '';
  const locale = isLive(saved) ? saved : matchLocale(request.headers.get('accept-language'), liveLocales, DEFAULT);
  const url = request.nextUrl.clone();
  url.pathname = '/' + locale + (pathname === '/' ? '' : pathname);
  const response = NextResponse.redirect(url, 307);          // temporary
  response.headers.set('Cache-Control', 'private, no-store'); // this answer depends on the person
  return response;
}

// app/[locale]/boots/page.tsx
export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getMessages(locale);
  return {
    title: t['boots.title'],
    alternates: {
      canonical: 'https://example.com/' + locale + '/boots',  // each version points to itself
      languages: {
        ...Object.fromEntries(liveLocales.map((l) => [l, 'https://example.com/' + l + '/boots'])),
        'x-default': 'https://example.com/' + DEFAULT + '/boots',
      },
    },
  };
}

// app/[locale]/layout.tsx
export default async function Layout({ children, params }) {
  const { locale } = await params;
  if (!isLive(locale)) notFound();
  return <html lang={locale} dir={locales[locale].dir}><body>{children}</body></html>;
}`,
  walk: [
    "One list describes all languages. Routing, links, metadata and the language switch use it. `live: false` hides a language until it is ready.",
    "If the URL contains a language, nothing else matters.",
    "Without a language, the saved choice comes first, then the browser. The redirect is temporary and must not be cached for others.",
    "Every page lists all live versions and a default. The canonical address points to the page itself, not to the English one.",
    "The layout sets `lang` and `dir`, and unknown languages give a 404."
  ],
  blocks: {
    main: ["ts", "Locale routing, hreflang and layout in Next.js"],
    intro: "Decide automatically which languages may get a feature:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Release rule based on coverage",
        src: "const source = ['title', 'pay', 'terms'];\nconst legal = new Set(['terms']);\nconst done = { de: ['title', 'pay', 'terms'], fr: ['title', 'terms'], ja: ['title', 'pay'] };\nconst decide = (texts) => {\n  const missing = source.filter((k) => !texts.includes(k));\n  if (missing.some((k) => legal.has(k))) return 'blocked: legal text missing';\n  return missing.length ? 'release with fallback for ' + missing.join(', ') : 'release';\n};\nfor (const [locale, texts] of Object.entries(done)) console.log(locale + ':', decide(texts));",
        out: "de: release\nfr: release with fallback for pay\nja: blocked: legal text missing",
        notes: ["Run this in CI and connect the result to the feature flag of each market."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "where", label: "Language comes from", options: ["the path (/de/)", "a cookie", "the IP address"] },
      { id: "cdn", label: "Pages cached on a CDN? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.where.startsWith("the path")) return "<b style='color:#4ade80'>Good base.</b> Links, search engines and caches all work with the address alone.";
      const cache = v.cdn ? " The CDN may also serve one person's language to everyone, unless the language is in the cache key." : "";
      return (v.where === "a cookie" ? "<b style='color:#f87171'>Weak.</b> Search engines see only one language, and a shared link can look different for a friend." : "<b style='color:#f87171'>Risky.</b> Travellers get the wrong language, and crawlers see only one version.") + cache;
    }
  },
  exercises: [
    ["Find the cause", "After a cache change, some users in Spain see Polish pages at `/boots`. What happened?", "What is in the cache key?", "The URL has no language, and the first visitor's version was stored for all. Put the language into the path, or into the cache key."],
    ["Language or market?", "A customer lives in Switzerland, reads English and pays in francs. How does your system describe this?", "How many settings?", "Two: language `en` and market `CH`. The currency and tax come from the market, and the texts and formats from the language and region."],
    ["Plan the release", "A new checkout is ready in 12 of 30 languages. What do you do?", "Which texts may use a fallback?", "Turn the flag on for markets with complete legal and payment texts, keep the old checkout elsewhere, and add markets as translations arrive."]
  ],
  myths: [
    ["Redirecting by IP is helpful.", "Location is not language. Offer a hint and let people choose."],
    ["`hreflang` improves your ranking.", "It helps search engines show the right version. It is not a ranking boost."],
    ["All translated pages should have the English page as canonical.", "Then the translated pages may disappear from search. Each points to itself."],
    ["`Vary: Accept-Language` is the correct way to cache.", "It is allowed, but it creates countless copies. Put the language in the URL."],
    ["Translate everything before a release.", "Use fallbacks, flags and clear rules, and release in steps."]
  ],
  mistakes: [
    "One URL for several languages.",
    "Mixing language, country and currency in one setting.",
    "Sharing one cached redirect between all visitors.",
    "Using a fallback for legal texts."
  ],
  say: "I start with the URL, usually a path like /de/. Then a link shows everyone the same page, search engines can index it, and the cache key is correct automatically. I keep language and market separate, because someone can read English in Germany and pay in euros. For search I set lang, translate titles and create hreflang links for all versions and x-default from one list, so every page links back. Each version is its own canonical. I don't redirect by IP. If the URL has a language, it wins. Only for the start page do I look at the saved choice and then the browser's languages, with a temporary redirect that isn't shared in caches. I avoid Vary on Accept-Language, because it destroys the hit rate. For texts, CI extracts them, a translation system handles them, and they come back as pull requests with checks for placeholders. Releases don't wait for the last language. Interface texts fall back to English, larger features have a flag for each market, and legal texts must never fall back. And I watch errors and conversion by locale, because one broken language disappears in the average.",
  follow: [
    "Draw the request: URL, edge, server, page. Then explain where the language is decided.",
    ["How do you add a new language safely?", "Hide it behind a setting, test with a pseudo-locale and native readers, then make it live and add it to `hreflang` and the sitemap."],
    ["How do you handle content from a CMS?", "Store one entry for each language with links between them, and decide for each type whether a fallback is allowed."],
    ["How do you translate URLs?", "Translated paths are good for users, but need a table and redirects when they change. Start with the language prefix only."],
    ["How do you cache personal pages?", "Cache the shared frame by language, and load personal parts separately with private caching."]
  ],
  check: [
    ["Why should the language be in the URL?", "Links, search engines and caches then work with the address alone."],
    ["Why avoid redirects by location?", "Location is not language, and crawlers may never see the other versions."]
  ],
  quiz: [
    ["What does `x-default` mean?", "The page to show if no listed language fits."],
    ["What is the problem with `Vary: Accept-Language`?", "Many different headers create many copies, so the cache rarely helps."],
    ["Which texts must never use a fallback?", "Legal texts, prices and safety information."],
    ["What is the difference between language and market?", "Language decides how you write. The market decides prices, taxes and payment."]
  ],
  keys: [
    "One URL for each language.",
    "Language is not market.",
    "Language in the cache key, never forced redirects.",
    "Automated translation, with clear fallback rules."
  ],
  moreKeys: ["Create `hreflang` from one list.", "Watch metrics for each locale."],
  rule: "Let the address decide the language, and let the process keep the texts alive.",
  portal: {
    good: [
      "Language in the path (`/de/…`), so links, search engines and caches work. Never force redirects by IP.",
      "`hreflang` for all versions plus `x-default`, each page canonical to itself. Language and market are separate.",
      "Translation runs through CI and a TMS. Fallback for interface texts, flags for features, and never a fallback for legal texts."
    ],
    code: { lang: "html", tags: ["i18n", "seo"], src: "<link rel=\"alternate\" hreflang=\"en\" href=\"https://example.com/en/boots\">\n<link rel=\"alternate\" hreflang=\"de\" href=\"https://example.com/de/boots\">\n<link rel=\"alternate\" hreflang=\"x-default\" href=\"https://example.com/en/boots\">" }
  }
});
