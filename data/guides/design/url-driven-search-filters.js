registerGuide("url-driven-search-filters", {
  id: "url-driven-search-filters",
  track: "design",
  order: 14,
  level: "Medium",
  title: "Design a search results page whose filters live in the URL",
  concepts: ["routing", "state", "performance", "accessibility"],
  goal: "You will be able to design a **URL-driven search & filter page** where **every shareable link, page refresh, and Back/Forward click works seamlessly** — mastering **schema parsing & validation, `pushState` vs `replaceState`, debounce + `AbortController` race protection, SSR/SEO canonical URLs, and faceted empty/error states**!",
  expects: "Interviewers love this real-world problem because it tests **single source of truth (URL!)**, **preventing Back-button traps (`replaceState` while typing!)**, **stale-response races (`AbortController`)**, **resetting `page=1` on filter changes**, and **SEO canonicalization**!",
  ask: [
    "Design a **search results page** where query, filters, sort, and page all live in the **URL**.",
    "Should typing in the search box call **`pushState`** or **`replaceState`** — and why?",
    "How do you handle **out-of-order responses**, **invalid URL params**, and **resetting pagination**?"
  ],
  words: [
    ["URL as single source of truth", "UI reads filters **directly from `window.location.search`**, never duplicating a separate React `useState` copy that drifts!"],
    ["`URLSearchParams`", "Standard Web API for cleanly parsing, repeating (`?tag=red&tag=blue`), sorting, and encoding query parameters."],
    ["`replaceState` vs `pushState`", "**`replaceState`** updates URL **without** adding a History entry (typing!); **`pushState`** adds a History entry (toggling filter/sort/page!)."],
    ["Back-button trap", "Calling `pushState` on every keystroke forces users to press **Back 12 times** to escape typing `'running shoe'`!"],
    ["Debounce (`250–300ms`)", "Waiting briefly after the last keystroke before fetching / syncing so you don't spam 12 API calls per word."],
    ["`AbortController`", "Cancels the previous in-flight `fetch()` when a new filter/query arrives so a slow old response **never overwrites** fresh results!"],
    ["Filter reset rule", "Changing **query, category, price, or sort** MUST reset **`page=1`** (otherwise you stay stranded on empty `?page=8`!)."],
    ["Schema validation & clamping", "Parsing untrusted URL params safely (`priceMin >= 0`, valid `sort` enum, integer `page >= 1`) so edited URLs never crash UI."],
    ["Faceted search", "Sidebar filter counts (`Nike (14)`, `Running (9)`) that update based on the *current* query/filters."],
    ["Canonical URL (SEO)", "`<link rel='canonical'>` preventing search engines from indexing **10,000 duplicate** `?sort=price&color=red&page=2` combos!"],
    ["Stable query key", "Sorting param keys alphabetically before caching (`color=red&q=shoe`) so different param orders hit the **same cache entry**!"],
    ["Keep previous data", "Dimming old cards gently while new filtered results load (instead of flashing a blank white spinner every checkbox!)."]
  ],
  like: [
    "Writing the recipe order straight on a shareable receipt",
    "Hand the receipt to a friend and they get the **exact same plate**!",
    [
      ["URL query string", "The **single source of truth** receipt (`?q=boots&size=10&sort=price_asc&page=2`)."],
      ["`replaceState` while typing", "Erasing & rewriting on the **same line** instead of tearing off 12 new receipts!"],
      ["`AbortController`", "Telling the kitchen *'Cancel order #1 — customer switched to size 10!'* so order #1 doesn't arrive late."]
    ]
  ],
  flow: [
    "**Parse & validate URL:** `URLSearchParams` → coerce/clamp `{ q, brands[], sort, page }` (drop junk params!)",
    "**User clicks filter / sort / page:** reset **`page=1`** (if filter/sort changed) → **`pushState`** new URL",
    "**User types search query:** keep crisp local input box + debounce `250ms` → **`replaceState`** (NO Back-button trap!)",
    "**Fetch safely:** sorted **cache key** + **`AbortController`** cancels stale request + dim previous results smoothly!",
    "**Edge UX:** `0 results` + *'Clear filters'* button, **canonical SEO tag**, live-region count announcement (`aria-live='polite'`)!"
  ],
  who: ["URL = truth", "`replace` vs `push`", "Reset `page=1`", "`AbortController`", "Validate params"],
  read: "**Derive UI from the URL**, **`replaceState` when typing**, **`pushState` on deliberate filters**, **always reset `page=1`**, **validate every param**, and **cancel stale fetches**!",
  explain: [
    "Putting filters in the URL unlocks **sharing, bookmarking, SSR, refresh survival, and native Back/Forward** for free — *only* if the URL is the **single source of truth**! Never mirror `filters` in a separate `useState` synchronized by two fighting `useEffect`s (classic infinite loop!). Instead, write a pure **`parseFilters(search)`** helper that validates & clamps untrusted URL strings (`sort` checked against an allowlist, `page >= 1`, `min <= max`) and a pure **`serializeFilters(filters)`** helper that strips defaults and **sorts keys alphabetically** for deterministic caching.",
    "Get **browser History UX** right: toggling a checkbox, picking a sort order, or clicking Page 2 should call **`pushState`** so **Back** steps cleanly to the previous filter state. Typing into the search box should keep a responsive local controlled input value and **debounce `250–300ms` before calling `replaceState`** — otherwise pressing Back pops one letter at a time (**Back-button trap**!). Whenever *any* filter, query, or sort changes, **always delete/reset `page` back to `1`** so users don't land on an empty `?page=7`.",
    "On the network side, pass an **`AbortController.signal`** (or use **TanStack Query** keyed by the normalized filter object!) so a slow earlier response never overwrites newer results. Keep the previous list dimmed (`placeholderData`) while loading, announce updated counts via **`aria-live='polite'`** for screen readers, and emit a **`<link rel='canonical'>`** (plus `noindex` on deep multi-facet combinations) so crawlers don't burn crawl budget on infinite filter permutations!"
  ],
  steps: [
    [
      "Make **`parseFilters(search)`** your pure single source of truth",
      "Parse `URLSearchParams`, allowlist `sort`, clamp `page >= 1`, swap `min`/`max` if inverted, ignore unknown junk values.",
      "Users can paste or hand-edit any URL without crashing React or sending invalid SQL params!"
    ],
    [
      "Write **`serializeFilters(state)`** cleanly (strip defaults + sort keys)",
      "Omit `page=1`, `sort=relevance`, empty `q`; repeat array keys (`?brand=a&brand=b`); **sort keys alphabetically**.",
      "Keeps URLs short, readable, and maximizes **CDN + client cache hit rates**!"
    ],
    [
      "Split **`pushState`** (discrete) vs **`replaceState`** (typing)",
      "Checkboxes, price apply, sort, pagination → **`pushState`**. Search box keystrokes → **debounce + `replaceState`**.",
      "Natural Back-button navigation with zero letter-by-letter Back trap!"
    ],
    [
      "Always reset **`page=1`** when filters or query change",
      "Exception: clicking Page 2 itself keeps filters intact.",
      "Prevents landing on `0 results` simply because the user filtered down from 10 pages to 2."
    ],
    [
      "Guard fetches with **`AbortController`** + keep previous results",
      "Abort prior request on new params; ignore `AbortError`; softly dim old cards while new data streams.",
      "Eliminates out-of-order flicker and harsh blank-screen spinners!"
    ],
    [
      "Cover **empty states, SEO canonicals, and accessibility**",
      "Show exact active filter chips + *'Clear all'* on 0 results; announce `'14 results'` with `aria-live='polite'`; add `<link rel='canonical'>` for SEO.",
      "Helps both human shoppers and search engines navigate faceted pages cleanly."
    ]
  ],
  detail: {
    gives: "Shareable, bookmarkable, refresh-safe, race-free search & filtering with spotless Back/Forward behavior.",
    not: "Sensitive personal data (email, SSN, auth token) must **never** go into URL query strings (leaks in logs, history, and `Referer` headers!)."
  },
  tables: [
    {
      at: 3,
      title: "History method choice per user action",
      head: ["Action", "Method", "Reset `page=1`?", "Why"],
      rows: [
        ["Typing in search box", "**`replaceState`** (debounced)", "**Yes**", "Avoids Back-button letter trap"],
        ["Click brand checkbox", "**`pushState`**", "**Yes**", "Back undoes last filter toggle"],
        ["Change price slider drag", "`replaceState` while dragging → `pushState` on drop", "**Yes**", "Clean history without 30 slider ticks"],
        ["Change sort dropdown", "**`pushState`**", "**Yes**", "Back restores old sort"],
        ["Click Page 3", "**`pushState`**", "No", "Back returns to Page 2"]
      ],
      note: "Same **`replaceState`** rule applies while dragging a continuous **price slider**!"
    }
  ],
  more: {
    1: {
      how: "Run this pure **`parseFilters` + `serializeFilters`** pair (safe against junk URLs & deterministic cache keys!):",
      lang: "js",
      code: "const VALID_SORTS = new Set(['relevance', 'price_asc', 'price_desc']);\nfunction parseFilters(search) {\n  const p = new URLSearchParams(search);\n  const sort = VALID_SORTS.has(p.get('sort')) ? p.get('sort') : 'relevance';\n  const page = Math.max(1, parseInt(p.get('page') || '1', 10) || 1);\n  const brands = [...new Set(p.getAll('brand').filter(Boolean))].sort();\n  return { q: (p.get('q') || '').trim(), sort, page, brands };\n}\nconsole.log(parseFilters('?page=-9&sort=HACK&brand=nike&brand=adidas&brand=nike'));",
      out: "{ q: '', sort: 'relevance', page: 1, brands: [ 'adidas', 'nike' ] }",
      see: "Invalid `page=-9` clamped to **`1`**, unknown `sort=HACK` fell back to **`relevance`**, duplicate `nike` deduped & sorted!",
      trade: "10 lines of pure code eliminate an entire class of URL-edge bugs."
    }
  },
  staff: [
    "**Don't forget multi-value params & URL length:** use repeated keys (`?tag=a&tag=b`), enforce sane max lengths (e.g. cap 20 filters) because browsers/proxies choke above ~2–8 KB URLs.",
    "**Avoid syncing `input` directly on every keystroke if cursor jumps!** Hold `draftQuery` in local state for 60 fps typing, sync to URL on debounce/submit, and resync `draftQuery` when URL changes via **Back/Forward** (`popstate`!).",
    "**Faceted search SEO trap:** exposing crawlable links to every combo of `(color × size × brand × price × sort)` creates **millions of thin duplicate URLs** — mark filter combinations `noindex` or point `canonical` to the base category!",
    "**Privacy rule:** never put PII (user email, phone, token) in `?query=` strings — URLs are stored in browser history, CDN access logs, analytics, and `Referer` headers!"
  ],
  deeper: {
    titles: [
      "Deterministic cache keys (sorting params + stripping defaults)",
      "Handling `input` cursor + Back/Forward (`popstate`) sync cleanly",
      "SEO canonical tags & faceted crawl-budget traps",
      "Using `AbortController` + TanStack Query `placeholderData`"
    ],
    next: ["frontend-api-client", "offset-vs-cursor-pagination", "cdn-cache-key"]
  },
  practice: {
    title: "URL-filter golden rules",
    after: 1,
    points: [
      ["One source of truth", "Validate `URLSearchParams` into state — never duplicate fighting `useState`s."],
      ["Smart History", "`replaceState` for typing/dragging; `pushState` for clicks/pages."],
      ["Reset & abort", "Filter change → **`page=1`** + **`AbortController`** cancels stale responses!"]
    ]
  },
  senior: {
    layers: {
      title: "Search results architecture",
      head: ["Concern", "Solution", "Prevents"],
      rows: [
        ["Shared URLs / refresh", "Pure `parseFilters` / `serializeFilters`", "State drift & broken links"],
        ["Typing in search", "Local `draft` + debounce + **`replaceState`**", "12-step Back-button trap"],
        ["Out-of-order responses", "**`AbortController`** (ignore `AbortError`)", "Old slow response flashing back"],
        ["Bad/huge URLs", "Allowlist + clamp + max length", "Crashes & `414 URI Too Long`"],
        ["SEO explosion", "`<link rel='canonical'>` + `noindex` facets", "Duplicate crawl-budget waste"]
      ],
      note: "Normalize query param order before hitting the CDN or client cache!"
    },
    groups: [
      [
        "Non-obvious UX trap",
        [
          ["Back button after typing", "Users type `'jacket'` → press Back expecting the **previous category page**, NOT `'jacke'`! Always **`replaceState`** on debounced keystrokes!"]
        ]
      ]
    ],
    measure: [
      "**Test checklist:** (1) Copy URL → open in incognito = **exact same results**, (2) filter on Page 4 → resets to **Page 1**, (3) type word → 1 Back press exits page, (4) throttle slow network → **no stale flash**!"
    ],
    code: {
      lang: "js",
      src: "let ctrl;\nasync function fetchResults(qs) {\n  ctrl?.abort();\n  ctrl = new AbortController();\n  const res = await fetch('/api/search?' + qs, { signal: ctrl.signal });\n  return res.json();\n}",
      see: "Every new filter cancels the previous request so **only the latest URL wins**!"
    },
    add: "Senior engineers enforce **URL as single source of truth**, **pure schema validation + sorted cache keys**, **`replaceState` on typing/sliders vs `pushState` on discrete clicks**, **resetting `page=1`**, **`AbortController` + dimmed previous results**, **SEO canonical/facet control**, and **`aria-live` result announcements**."
  },
  sources: [
    ["MDN: `URLSearchParams`", "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"],
    ["MDN: History API (`pushState` / `replaceState`)", "https://developer.mozilla.org/en-US/docs/Web/API/History_API"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `// Complete pure URL serializer: strips defaults + sorts keys + resets page on filter change
function serializeFilters(f) {
  const p = new URLSearchParams();
  if (f.q?.trim()) p.set("q", f.q.trim());
  if (f.sort && f.sort !== "relevance") p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  [...(new Set(f.brands || []))].sort().forEach(b => p.append("brand", b));
  // Sort param keys deterministically for CDN & client cache hits!
  p.sort();
  const s = p.toString();
  return s ? "?" + s : "";
}

function updateFilter(current, patch) {
  const resetsPage = "q" in patch || "sort" in patch || "brands" in patch;
  return { ...current, ...patch, page: resetsPage ? 1 : (patch.page ?? current.page) };
}

const next = updateFilter({ q: "shoe", sort: "relevance", page: 5, brands: ["nike"] }, { brands: ["nike", "adidas"] });
console.log(serializeFilters(next));`,
  walk: [
    "`serializeFilters` omits defaults (`page=1`, `sort=relevance`), dedupes `brands`, and calls **`p.sort()`** so `?q=shoe&brand=a` and `?brand=a&q=shoe` share **one cache entry**!",
    "`updateFilter` automatically resets **`page: 1`** whenever query, sort, or brands change.",
    "Pass the output to `history.replaceState` (typing) or `history.pushState` (discrete clicks).",
    "Never forget to re-sync your local `draftQuery` input when **`popstate`** fires on Back/Forward!"
  ],
  blocks: {
    main: ["js", "Pure URL serializer + auto page-reset"],
    intro: "Compare what happens when `AbortController` isn't used on slow/fast typing:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Stale response guard (works even alongside AbortController!)",
        src: "let latestReqId = 0;\nfunction shouldApplyResponse(reqId) { return reqId === latestReqId; }\nconst r1 = ++latestReqId; // slow query 's'\nconst r2 = ++latestReqId; // fast query 'shoe'\nconsole.log('apply r1 (stale):', shouldApplyResponse(r1));\nconsole.log('apply r2 (fresh):', shouldApplyResponse(r2));",
        out: "apply r1 (stale): false\napply r2 (fresh): true",
        notes: [
          "Pair **`AbortController`** (saves bandwidth) with a **`reqId` guard** (guarantees safety even if a server/cache ignores abort)!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "q", label: "Search text length (0=none, 5='shoes')", min: 0, max: 5, value: 5 },
      { id: "typing", label: "Action (0=filter click, 1=typing keystroke)", min: 0, max: 1, value: 1 },
      { id: "oldPage", label: "Current page before action", min: 1, max: 8, value: 4 }
    ],
    run: v => {
      const hist = v.typing ? "replaceState (debounced 250ms — NO Back trap!)" : "pushState (Back undoes filter!)";
      return `History: <b style='color:#60a5fa'>${hist}</b><br>Page reset: <b>${v.oldPage} → 1</b> (prevents empty stranded page!)<br>Network: <b>AbortController</b> cancels prior request!`;
    }
  },
  exercises: [
    [
      "Why does typing `'boots'` create a terrible Back-button UX if you call `pushState` on every keystroke?",
      "What happens when the user clicks Back once?",
      "History stack.",
      "Back goes to **`?q=boot`**, then `?q=boo`, `?q=bo`… forcing 5 Back clicks just to leave! Use **debounced `replaceState`** while typing."
    ],
    [
      "User is on `?q=shoes&page=5` and checks `Brand: Puma` (only 12 results total). What breaks if you keep `page=5`?",
      "How many items are on page 5?",
      "Zero!",
      "They see **'No products found'** even though 12 match! Always reset **`page=1`** when any filter, query, or sort changes."
    ],
    [
      "Why call `params.sort()` before using the query string as a cache key?",
      "Compare `?a=1&b=2` vs `?b=2&a=1`.",
      "Cache fragmentation.",
      "Without sorting, two **identical searches** hit **two separate CDN/client cache keys**, cutting hit rate in half!"
    ]
  ],
  myths: [
    ["Keep filters in `useState` and sync them to the URL in a `useEffect`.", "Creates **two sources of truth**, subtle loops, and stale Back/Forward! **Read directly from the URL**."],
    ["Every URL change should call `pushState`.", "False — **typing & slider drags** must use **`replaceState`** to avoid trapping the Back button!"],
    ["Debouncing alone stops out-of-order search responses.", "False — a slow earlier fetch can still resolve *after* a faster newer one! Use **`AbortController`** + `reqId`."],
    ["Never validate URL query params because your own UI generated them.", "False — users edit, bookmark old versions, and share broken links! Always **allowlist & clamp**."],
    ["It's safe to put search emails or tokens in query params.", "False — URLs leak into **logs, browser history, analytics, and `Referer` headers**!"]
  ],
  mistakes: [
    "Forgetting to reset `page=1` when changing filters/query/sort.",
    "Calling `pushState` on every keystroke (Back-button trap).",
    "Leaving stale slow responses free to overwrite fresh search results.",
    "Flashing a blank white screen on every checkbox click instead of dimming old results."
  ],
  say: "I treat the URL itself as the single source of truth — never mirroring filters in a second fighting useState. I write a pure parseFilters function that validates and clamps untrusted URLSearchParams (allowlisting sort enums, clamping page >= 1, deduping multi-value filters), and a pure serializeFilters function that strips defaults and sorts keys alphabetically so CDNs and client caches share one canonical key. For History UX, deliberate clicks like checkboxes, sort, or page changes use pushState, while typing and slider drags debounce and use replaceState so users never hit a Back-button trap. Any filter, query, or sort change resets page back to 1. On the network side, I abort previous fetches with AbortController (plus a latest-request guard), softly dim previous results while loading, announce new counts with aria-live, and emit canonical SEO tags so crawlers don't index endless facet permutations.",
  follow: [
    "I also keep a local draftQuery string solely for smooth cursor behavior in the text box, resyncing it when popstate fires on Back/Forward, and never put PII or auth tokens into query params.",
    ["Difference between **`pushState`** and **`replaceState`**?", "`pushState` adds a new **History entry** (Back returns to previous state); `replaceState` updates the **current entry** in place."],
    ["What if you ignore **`AbortError`**?", "Always check `err.name === 'AbortError'` in `catch` so cancelled requests don't show fake red error banners!"],
    ["Why add **`<link rel='canonical'>`** on faceted search pages?", "Prevents Google/crawlers from wasting crawl budget indexing thousands of near-duplicate `?sort=&color=&page=` URLs."],
    ["How do you handle **`0 results`** gracefully?", "Show active filter **chips** with one-click removal + a **'Clear all filters'** button (never a dead-end!)."]
  ],
  check: [
    ["Should debounced **typing** call `pushState` or `replaceState`?", "**`replaceState`** (prevents the letter-by-letter Back-button trap!)."],
    ["When a user toggles a brand filter on **`page=4`**, what must happen to `page`?", "**Reset to `page=1`** (omit `page` from URL)!"]
  ],
  quiz: [
    ["What prevents a **slow earlier search response** from overwriting newer results?", "**`AbortController`** (plus ignoring `AbortError` / `reqId` guard)."],
    ["Why call **`URLSearchParams.sort()`** before caching?", "So `?a=1&b=2` and `?b=2&a=1` hit the **same cache key**!"],
    ["What ARIA attribute politely announces updated search counts?", "**`aria-live='polite'`**."],
    ["Why shouldn't user emails or tokens live in `?query=` URLs?", "They leak into **browser history, server logs, analytics, and `Referer` headers**."]
  ],
  keys: [
    "**URL = single source of truth** via pure **`parseFilters`** (validated!) + **`serializeFilters`** (sorted, defaults stripped).",
    "**History UX:** **`replaceState`** for typing/dragging; **`pushState`** for checkboxes/sort/pages.",
    "**Reset `page=1`** on filter/query/sort change + **`AbortController`** (ignore `AbortError`!).",
    "**Polish:** dim previous results, active filter chips + Clear all, `aria-live`, SEO **`canonical`**."
  ],
  moreKeys: [
    "Cap total filter length to avoid `414 URI Too Long` errors.",
    "Never put PII or secrets inside query strings."
  ],
  rule: "One source of truth in the URL, validated at the door, `replaceState` while typing, reset `page=1`, and always abort stale fetches.",
  portal: {
    good: [
      "Pure `parseFilters`/`serializeFilters` (allowlist, clamp, sort keys). `replaceState` while typing; `pushState` on clicks.",
      "Reset `page=1` on filter changes, cancel stale fetches with `AbortController`, add SEO `canonical` + `aria-live`."
    ],
    code: {
      lang: "js",
      tags: ["routing", "state", "performance"],
      src: "ctrl?.abort(); ctrl = new AbortController();\nconst res = await fetch('/api/search?' + qs, { signal: ctrl.signal });"
    }
  }
});
