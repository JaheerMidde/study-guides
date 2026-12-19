registerGuide("design-frontend-i18n", {
  id: "design-frontend-i18n",
  track: "design",
  order: 21,
  level: "Medium",
  title: "Design i18n for a frontend: message loading, Intl formatting, plurals and RTL",
  concepts: ["i18n", "architecture", "css", "accessibility"],
  goal: "You will be able to design **production frontend internationalisation (`i18n`)** — **lazy per-locale message loading, fallback chains, ICU MessageFormat plurals/gender/select, native `Intl` formatting (dates/numbers/currency), CSS logical properties for RTL, text-expansion safety, and SEO `hreflang` + `<html lang dir>`**!",
  expects: "Comprehensive Medium system-design question! Interviewers listen for: **never concatenating translated sentence fragments**, **dynamic per-locale/route bundle splitting**, **ICU plurals (Arabic has 6 plural forms!)**, **native `Intl` APIs instead of moment/custom regex**, **CSS logical properties (`margin-inline-start`) for RTL**, and **setting `<html lang dir>`**!",
  ask: [
    "Design **internationalisation (i18n)** for a multi-region web app (English, French, Japanese, Arabic).",
    "How do you handle **loading translation files** without bloating your JS bundle?",
    "How do **plurals**, **dates/currencies**, and **right-to-left (`RTL`) layouts** work properly?"
  ],
  words: [
    ["Locale tag (BCP 47)", "Structured tag like `en-GB`, `fr-CA`, `zh-Hant-TW`, `ar` — **language ≠ country**!"],
    ["Fallback chain", "Missing key in `fr-CA` → try `fr` → try default `en` → log missing key (never crash or render blank!)."],
    ["Per-locale code splitting", "Loading **only the active language JSON** (and route namespace!) — never shipping 30 languages in `main.js`!"],
    ["ICU MessageFormat", "Standard template syntax handling **plurals, gender, ordinals, and variables** inside one complete translatable sentence."],
    ["Plural categories", "English has **2** (`one`/`other`); Arabic has **6** (`zero`, `one`, `two`, `few`, `many`, `other`)! Handled via **`Intl.PluralRules`**."],
    ["No string concatenation", "Never write `'You have ' + n + ' new ' + (n===1 ? 'item' : 'items')` — word order flips across languages!"],
    ["Native `Intl` APIs", "Built-in zero-KB formatting for **dates, numbers, currencies, relative time, lists, and sorting (`Intl.Collator`)**!"],
    ["CSS Logical Properties", "Direction-aware CSS: **`margin-inline-start`**, **`padding-inline-end`**, **`text-align: start`**, **`inset-inline-start`** — auto-flips for RTL!"],
    ["`<html lang dir>`", "Root attributes (`lang='ar' dir='rtl'`) driving CSS logical flip, screen-reader voice pronunciation, and bidi order!"],
    ["Bidi isolation (`<bdi>`)", "Wrapping mixed LTR numbers/handles inside RTL sentences (`<bdi>+1-555-0199</bdi>`) so punctuation doesn't scramble!"],
    ["Text expansion (`+30–40%`)", "German/French labels run **30–40% longer** than English — never use fixed-width buttons that clip!"],
    ["`hreflang` (SEO)", "`<link rel='alternate' hreflang='fr' href='.../fr/' />` telling search engines which regional page serves each language!"]
  ],
  like: [
    "Adapting a stage play to tour Tokyo, Paris, and Cairo — not just swapping words in Google Translate",
    "Even the seating direction, date signs, and stage width change!",
    [
      ["Lazy message bundles", "Shipping **only the French script** to the Paris theater — not hauling 30 languages in every suitcase."],
      ["ICU MessageFormat", "Translating the **whole sentence template** so translators control word order and plural rules."],
      ["CSS Logical Properties", "Using **'start/end'** instead of **'left/right'** so Arabic stages mirror themselves automatically!"]
    ]
  ],
  flow: [
    "**Detect locale:** URL prefix (`/fr/...`) → user pref → `Accept-Language` cookie/header (never IP-force without switcher!)",
    "**Load minimal JSON:** lazy-load **only `locale + route namespace`** with CDN content hash (`fr/checkout.a8f2.json`)",
    "**Set document root:** `<html lang='ar' dir='rtl'>` + **preload matching webfont subset** (Arabic/CJK!)",
    "**Render copy:** **ICU messages** (whole sentences + plural rules!) + **native `Intl.*`** for numbers/dates/currency",
    "**Layout safely:** **CSS logical properties** (`ms-`/`me-`), `<bdi>` for embedded LTR, flexible widths (`+40%` text!), **`hreflang`** SEO!"
  ],
  who: ["Lazy locale JSON", "ICU plurals", "Native `Intl`", "Logical CSS (`RTL`)", "`<html lang dir>`"],
  read: "**Load only the active locale**, **translate full ICU sentences**, **format with native `Intl`**, **write logical CSS (`inline-start/end`)**, and **always respect text expansion & `<html lang dir>`**!",
  explain: [
    "Good i18n splits cleanly into **4 layers**: **(1) Detection & loading:** prefer explicit **URL-based locales** (`/en/`, `/fr/`, `/ar/`) for SEO + shareability, paired with a visible language switcher (never trap a traveler in France on French forever via IP!). **Never** bundle all 30 translations into `main.js` — lazy-load **only the active locale + route namespace** with content-hashed CDN URLs and a safe **`fr-CA → fr → en` fallback chain**.",
    "**(2) Messages & plurals:** never concatenate English fragments (`'Saved ' + n + ' files'`), because Japanese/German/Arabic rearrange word order completely! Use **ICU MessageFormat** (`{count, plural, one {# file} other {# files}}`) so translators control exact grammar (remember **Arabic has 6 plural forms!**). Keep **translation IDs + translator context comments** stable rather than using raw English prose as brittle keys.",
    "**(3) Formatting with `Intl`:** skip heavy formatting libraries — modern browsers ship **`Intl.DateTimeFormat`**, **`Intl.NumberFormat`** (currencies, units, compact `1.2K`), **`Intl.RelativeTimeFormat`** (*'3 days ago'*), **`Intl.ListFormat`**, and **`Intl.Collator`** at **0 KB bundle cost**! **(4) Layout & RTL:** set **`<html lang='ar' dir='rtl'>`** (helps CSS **and** screen readers!), write **CSS logical properties** (`margin-inline-start`, `padding-inline`, `text-align: start`) so RTL mirrors automatically, wrap mixed phone numbers/usernames in **`<bdi>`**, and allow buttons/tabs to grow **30–40%** for German/French expansion!"
  ],
  steps: [
    [
      "Pick **URL-based locale routing** + explicit switcher",
      "Use `/fr/pricing` (or subdomain) with `Accept-Language` hint on first visit only; store explicit override + add **`hreflang`** tags.",
      "Shareable links, clean CDN caching per locale, and proper multilingual SEO!"
    ],
    [
      "Lazy-load **per-locale + per-route** message catalogs",
      "Fetch only `messages/fr/checkout.<hash>.json` on demand; resolve missing keys via fallback chain (`fr-CA → fr → en`).",
      "Keeps JS/JSON lean even at 30+ languages and never renders raw blank UI on missing translations."
    ],
    [
      "Use **ICU MessageFormat** for full sentences & plurals",
      "Never glue translated fragments or assume `n === 1` vs `other`; include **translator notes** (e.g., *'Button label, max 12 chars'*).",
      "Handles Arabic's **6 plural forms**, Polish/Russian grammar, gender, and reordered variables properly!"
    ],
    [
      "Format dates, numbers, currency & sorting with **`Intl`**",
      "Use `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, `Intl.Collator` — **never** `amount.toFixed(2) + '$'`!",
      "Zero bundle cost and respects `1.234,56 €` (DE) vs `$1,234.56` (US) vs `١٬٢٣٤` automatically!"
    ],
    [
      "Build **RTL-ready layouts** with **CSS logical properties**",
      "Set **`<html lang='ar' dir='rtl'>`**, replace `left`/`right` with **`inline-start`/`inline-end`**, flip **directional icons** (arrows — NOT clocks/checkmarks!), wrap mixed values in **`<bdi>`**.",
      "One stylesheet handles both LTR and RTL cleanly with zero brittle `[dir='rtl']` override sprawl!"
    ],
    [
      "Design for **text expansion, fonts & pseudolocalization**",
      "Allow **+30–40%** button/nav growth, subset **CJK/Arabic webfonts** so they don't add 5 MB, and run **pseudolocalization** in CI (`[Àççôûñţ Şéţţîñĝş !!!]`).",
      "Catches hardcoded strings and clipped boxes *before* translators ever touch the app!"
    ]
  ],
  detail: {
    gives: "Lean bundles at 30+ languages, grammatically accurate copy, automatic RTL mirroring, and 0-KB locale-aware formatting.",
    not: "Translating text doesn't localize **business rules** — remember postal codes, name order (family name first!), address forms, and currency rounding!"
  },
  tables: [
    {
      at: 5,
      title: "Physical CSS (avoid!) vs Logical CSS (auto-flips for RTL!)",
      head: ["Physical (breaks RTL)", "Logical (auto-mirrors!)", "Tailwind v4 / utility"],
      rows: [
        ["`margin-left: 12px`", "**`margin-inline-start: 12px`**", "`ms-3`"],
        ["`padding-right: 16px`", "**`padding-inline-end: 16px`**", "`pe-4`"],
        ["`text-align: left`", "**`text-align: start`**", "`text-start`"],
        ["`border-left: 2px solid`", "**`border-inline-start: 2px solid`**", "`border-s-2`"],
        ["`left: 0`", "**`inset-inline-start: 0`**", "`start-0`"]
      ],
      note: "Flip **directional** icons (`→`, `back arrow`, `progress bar`) in RTL — do **NOT** flip **clocks, checkmarks, media play, or brand logos**!"
    }
  ],
  more: {
    4: {
      how: "Run native **`Intl.NumberFormat` & `Intl.PluralRules`** right in Node/Console — **0 KB library cost**!",
      lang: "js",
      code: "console.log('US:', new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(1234.5));\nconsole.log('DE:', new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(1234.5));\nconst arPlural = new Intl.PluralRules('ar');\nconsole.log('ar 0,1,2,3,11:', [0,1,2,3,11].map(n => arPlural.select(n)).join(','));",
      out: "US: $1,234.50\nDE: 1.234,50 €\nar 0,1,2,3,11: zero,one,two,few,many",
      see: "Arabic uses **5 different plural forms** just between `0` and `11` (`other` is the 6th!) — `if (n === 1)` completely breaks!",
      trade: "Memoize/reuse `Intl.NumberFormat` instances in hot loops (constructing them repeatedly is slow!)."
    }
  },
  staff: [
    "**Reuse `Intl.*` formatters:** `new Intl.NumberFormat(...)` is relatively expensive inside a 500-row table — cache instances by `(locale, options)` key!",
    "**Never trust raw string interpolation for HTML (`dangerouslySetInnerHTML` on translations!):** a compromised translation vendor string = **stored XSS**! Use structured React rich-text slots (`{ link: chunks => <a href='...'>{chunks}</a> }`).",
    "**Pseudolocalization in CI:** a 20-line build script that expands every string +35% and wraps it in brackets (`[Sàvé Chàngés ···]`) immediately reveals **untranslated hardcoded strings** and **overflowing buttons**!",
    "**Explicit `timeZone` on SSR dates:** SSR servers run in `UTC` while users sit in `IST`/`PST` — mismatch causes **React hydration errors** unless you pass explicit `timeZone` or render relative/local time post-mount!"
  ],
  deeper: {
    titles: [
      "ICU MessageFormat & `Intl.PluralRules` across languages (6 Arabic forms!)",
      "CSS Logical Properties + selective RTL icon mirroring + `<bdi>`",
      "Caching `Intl` formatter instances & avoiding SSR timezone hydration mismatch",
      "Pseudolocalization & safe rich-text translations (no XSS!)"
    ],
    next: ["cdn-cache-key", "url-driven-search-filters", "lazy-loading-code-splitting"]
  },
  practice: {
    title: "4-pillar frontend i18n",
    after: 1,
    points: [
      ["Load lean", "Lazy-load **only `locale + route`** JSON with `fr-CA → fr → en` fallback."],
      ["Full ICU + `Intl`", "No fragment glue! Use **ICU plurals** + cached native **`Intl.*`**."],
      ["RTL + expansion", "**Logical CSS**, `<html lang dir>`, `<bdi>`, allow **+30–40%** width."]
    ]
  },
  senior: {
    layers: {
      title: "Frontend i18n architecture",
      head: ["Layer", "Design", "Prevents"],
      rows: [
        ["Routing/SEO", "`/fr/...` URLs + `hreflang` + switcher", "IP traps & wrong SEO index"],
        ["Bundles", "Lazy hashed JSON per `(locale, route)`", "30-language JS bloat"],
        ["Copy", "ICU MessageFormat + rich-text slots", "Broken grammar & **translation XSS**"],
        ["Formatting", "Cached native `Intl.*` (+ SSR `timeZone`)", "Wrong decimals & hydration errors"],
        ["Layout", "Logical CSS + `<bdi>` + pseudoloc CI", "Broken RTL & clipped German text"]
      ],
      note: "Never render raw HTML returned from translation files — use **React component tag slots**!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["SSR date hydration mismatch", "Server (`UTC`) formats `'Dec 19'` while browser (`PST`) formats `'Dec 18'` — pass explicit **`timeZone`** or format local dates client-side!"]
        ]
      ]
    ],
    measure: [
      "**Check:** missing-key telemetry rate, locale JSON gzip KB, **pseudoloc overflow audit**, and Lighthouse font payload on `ar`/`ja`/`zh`."
    ],
    code: {
      lang: "css",
      src: ".card {\n  margin-inline-start: 16px;\n  padding-inline-end: 12px;\n  text-align: start;\n}",
      see: "Automatically mirrors cleanly when `<html dir='rtl'>` is active — zero `[dir='rtl']` overrides!"
    },
    add: "Senior engineers separate **locale routing + lazy hashed JSON + fallback chains**, enforce **ICU full-sentence plurals (6 Arabic forms!)**, cache **native `Intl` formatters**, prevent **SSR timezone hydration bugs & translation XSS**, build **RTL via logical CSS + `<bdi>`**, and catch bugs early with **pseudolocalization**."
  },
  sources: [
    ["MDN: `Intl` JavaScript Internationalization API", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl"],
    ["MDN: CSS Logical Properties and Values", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values"],
    ["W3C: Structural markup and right-to-left text in HTML (`dir`, `bdi`)", "https://www.w3.org/International/questions/qa-html-dir"]
  ],
  code: `// Minimal fallback resolver + cached Intl formatter helper
const MESSAGES = {
  en: { save: "Save", items: "{count} items" },
  fr: { save: "Enregistrer" }, // intentionally missing 'items' -> falls back to 'en'!
};

function resolveMessage(locale, key) {
  const [lang] = locale.split("-");
  const chain = [locale, lang, "en"];
  for (const l of chain) {
    if (MESSAGES[l]?.[key]) return MESSAGES[l][key];
  }
  return key; // safe visible fallback (never blank/crash!)
}

const fmtCache = new Map();
function formatCurrency(locale, currency, amount) {
  const k = locale + ":" + currency;
  if (!fmtCache.has(k)) fmtCache.set(k, new Intl.NumberFormat(locale, { style: "currency", currency }));
  return fmtCache.get(k).format(amount);
}

console.log("fr-CA save:", resolveMessage("fr-CA", "save"));
console.log("fr-CA items fallback:", resolveMessage("fr-CA", "items"));
console.log("EUR:", formatCurrency("de-DE", "EUR", 99.5));`,
  walk: [
    "`resolveMessage` walks **`fr-CA → fr → en`** so regional tags inherit base translations cleanly and never crash.",
    "`fmtCache` reuses **`Intl.NumberFormat`** instances — huge speedup inside big tables or lists!",
    "Production apps swap the tiny lookup for **ICU MessageFormat** (`FormatJS` / `react-intl` / `i18next`) to evaluate plurals/selects.",
    "Pair with **`<html lang={locale} dir={isRtl ? 'rtl' : 'ltr'}>`** and **CSS logical properties**!"
  ],
  blocks: {
    main: ["js", "Locale fallback chain + cached Intl formatter"],
    intro: "And remember why **CSS logical properties** pair naturally with **`<bdi>`** for mixed numbers in RTL:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "RTL document root + bidi isolation for phone/order IDs",
        src: "<html lang=\"ar\" dir=\"rtl\">\n  <body>\n    <p>رقم الطلب: <bdi>ORDER-4821</bdi></p>\n  </body>\n</html>",
        notes: [
          "**`<bdi>`** isolates embedded LTR IDs/usernames/numbers so hyphens and punctuation never scramble visually!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "locale", label: "Locale (0=en-US, 1=de-DE, 2=ar RTL)", min: 0, max: 2, value: 2 },
      { id: "count", label: "Item count (test plurals!)", min: 0, max: 12, value: 2 }
    ],
    run: v => {
      const locs = ["en-US", "de-DE", "ar"];
      const loc = locs[v.locale];
      const dir = loc === "ar" ? "rtl" : "ltr";
      const cat = new Intl.PluralRules(loc).select(v.count);
      const num = new Intl.NumberFormat(loc).format(1234.56);
      return `<code>&lt;html lang="${loc}" dir="${dir}"&gt;</code><br>Plural category for <b>${v.count}</b>: <b style='color:#4ade80'>${cat}</b><br>Formatted 1234.56: <b>${num}</b>`;
    }
  },
  exercises: [
    [
      "Why does `'You have ' + n + (n === 1 ? ' item' : ' items')` break in Arabic, Polish, and Japanese?",
      "What 2 assumptions does that English snippet make?",
      "Order & plural rules.",
      "It hardcodes **English word order** AND **only 2 plural forms**! Arabic has **6 plural forms** (`zero/one/two/few/many/other`). Use **ICU MessageFormat**!"
    ],
    [
      "Which icons should **mirror** in RTL — and which should **NOT**?",
      "Compare a `'Back'` arrow vs a clock icon vs a checkmark.",
      "Direction of reading.",
      "**Mirror** directional flow icons (**Back/Next arrows, undo/redo, progress bars**). **Do NOT mirror** **clocks, checkmarks, media play buttons, or brand logos**!"
    ],
    [
      "Why did an SSR app throw a **hydration mismatch** showing a formatted order date?",
      "Where did server vs client run?",
      "Timezones!",
      "Server (`UTC`) rendered `'Dec 19'`; user browser (`PST`) rendered `'Dec 18'`! Pass explicit **`timeZone`** (or render local dates post-hydration)."
    ]
  ],
  myths: [
    ["Concatenating translated sentence fragments works fine.", "False — breaks **word order and grammar** in almost every non-English language! Use **ICU full sentences**."],
    ["All languages only have singular (`1`) and plural (`other`).", "False — Arabic has **6 plural categories** (`Intl.PluralRules`)."],
    ["You need `moment.js` or custom regexes to format dates/currencies.", "False — native **`Intl.*`** APIs handle all of it at **0 KB bundle cost**!"],
    ["Supporting RTL requires writing a separate stylesheet.", "False — **CSS logical properties** (`margin-inline-start`, `text-align: start`) auto-mirror one stylesheet!"],
    ["Rendering HTML from translation strings is completely safe.", "False — compromised vendor strings become **stored XSS**! Use structured React rich-text slots."]
  ],
  mistakes: [
    "Bundling every language's translation JSON into `main.js`.",
    "Hardcoding `margin-left`/`right` instead of CSS logical properties.",
    "Fixed-width buttons clipping **+30–40% longer** German/French labels.",
    "Creating `new Intl.NumberFormat()` repeatedly inside a huge table loop instead of caching it."
  ],
  say: "I design frontend i18n around four pillars. First, routing and loading: I use URL-based locales like /fr/ with an explicit switcher and hreflang tags for SEO, lazy-load only the active locale and route namespace as hashed JSON, and resolve missing keys through a fallback chain like fr-CA to fr to en. Second, messages: never concatenate fragments — I use ICU MessageFormat for whole sentences and plurals (since Arabic has six plural forms, not two) with structured React slots instead of raw HTML to prevent translation XSS. Third, formatting: I reuse cached native Intl formatters for dates, currencies, numbers, relative times, and sorting at zero bundle cost, keeping SSR timezones explicit to prevent hydration mismatches. Fourth, layout: I set lang and dir on html, write CSS logical properties like margin-inline-start so RTL mirrors automatically, isolate embedded IDs with bdi, only flip directional icons, leave room for 30 to 40 percent text expansion, and run pseudolocalization in CI.",
  follow: [
    "I also subset Arabic and CJK webfonts so non-Latin locales don't stall LCP with 5 MB fonts, and avoid IP-based redirects that lock travelers out of choosing their preferred language.",
    ["Why cache **`Intl.NumberFormat`** instances?", "Constructing an `Intl` formatter is comparatively slow; caching by `(locale, options)` makes rendering thousands of cells effortless."],
    ["What is **pseudolocalization**?", "A dev/CI transform expanding text ~35% and wrapping strings in markers (`[Sàvé !!!]`) to spot **hardcoded strings** and **overflow clipping** immediately!"],
    ["Why use **`<bdi>`** inside RTL pages?", "Isolates embedded LTR tokens (phone numbers, order IDs, handles) so the Unicode bidi algorithm doesn't scramble punctuation."],
    ["Why set **`lang`** on `<html>`, not just **`dir`**?", "Screen readers switch voice pronunciation, spell-checkers pick the right dictionary, and CSS `:lang()` rules apply accurately."]
  ],
  check: [
    ["What CSS property replaces `margin-left` so layouts auto-mirror in RTL?", "**`margin-inline-start`** (logical property)!"],
    ["How many plural categories does **Arabic** have in CLDR / `Intl.PluralRules`?", "**6** (`zero`, `one`, `two`, `few`, `many`, `other`)!"]
  ],
  quiz: [
    ["What zero-KB browser API handles currency, date, relative time, and plural formatting?", "**`Intl`** (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `PluralRules`)."],
    ["Which HTML element prevents LTR IDs/numbers from scrambling inside RTL text?", "**`<bdi>`** (Bidirectional Isolate)."],
    ["Why allow **+30–40%** button width headroom for i18n?", "Languages like **German and French** are typically 30–40% longer than English!"],
    ["Why avoid raw HTML inside translation strings?", "Prevents **stored XSS** if a translation vendor account or file is compromised."]
  ],
  keys: [
    "**Lazy load:** URL locales (`/fr/`) + `hreflang` + hashed `(locale, route)` JSON + fallback chain.",
    "**ICU + cached `Intl`:** full sentences (**6 Arabic plural forms!**), **0 KB** native formatting, safe rich-text slots.",
    "**RTL with 1 stylesheet:** `<html lang dir>`, **logical CSS** (`inline-start/end`), `<bdi>`, flip directional icons only.",
    "**Quality:** allow **+30–40%** expansion, subset CJK/Arabic fonts, run **pseudolocalization** in CI."
  ],
  moreKeys: [
    "Pass explicit `timeZone` on SSR dates to prevent hydration mismatches.",
    "Don't force IP-based language lock-in — always offer a visible switcher."
  ],
  rule: "Load one locale at a time, translate whole ICU sentences, format with cached `Intl`, and lay out with logical CSS.",
  portal: {
    good: [
      "URL locales + lazy `(locale, route)` JSON + fallback chain. ICU plurals (Arabic = 6!) + cached native `Intl.*`.",
      "`<html lang dir>` + CSS logical properties (`margin-inline-start`) + `<bdi>` + `+35%` expansion + pseudoloc CI."
    ],
    code: {
      lang: "css",
      tags: ["i18n", "css", "architecture"],
      src: ".row { margin-inline-start: 16px; text-align: start; }\n/* Auto-mirrors cleanly under <html lang=\"ar\" dir=\"rtl\">! */"
    }
  }
});
