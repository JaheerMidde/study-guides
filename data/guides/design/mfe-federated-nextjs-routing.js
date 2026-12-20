registerGuide("mfe-federated-nextjs-routing", {
  id: "mfe-federated-nextjs-routing",
  track: "design",
  order: 24,
  level: "Hard",
  title: "Who owns the URL? Routing in a federated Next.js platform",
  concepts: ["microfrontends", "nextjs", "routing", "architecture"],
  goal: "You will be able to design **clean, conflict-free URL ownership across a federated Next.js platform** — **single shell route table (Multi-Zones vs Runtime Federation), prefix exclusivity, active/canonical link contracts, soft vs hard nav boundaries, `basePath` / `assetPrefix` isolation, and preventing `404`/redirect loops**!",
  expects: "Nuanced Next.js platform architecture question! Interviewers expect you to know **Next.js Multi-Zones (`rewrites` + `assetPrefix`) vs runtime Module Federation**, **ONE owner per URL prefix (no overlapping regex fights!)**, **why `<Link>` across zones needs `<a>` (hard nav) or a typed route helper**, **sharing query/locale params cleanly**, and **handling `404`/auth redirects at the shell/edge**!",
  ask: [
    "**Who owns the URL** in a federated Next.js platform with 5 product teams?",
    "Compare **Next.js Multi-Zones** vs **runtime client-side federated routing**.",
    "How do you prevent **route collisions, infinite redirect loops, and broken Back/Forward**?"
  ],
  words: [
    ["Single URL owner", "Rule: **exactly ONE** team/app owns each path prefix (`/checkout/*`, `/search/*`, `/account/*`) — **zero overlapping ownership**!"],
    ["Next.js Multi-Zones", "Official Vercel pattern composing **independent Next.js apps** under one domain via **edge `rewrites` + unique `assetPrefix`**!"],
    ["`assetPrefix` / `basePath`", "Stops Zone A's `/_next/static/*` assets from colliding with Zone B's `/_next/static/*` on the shared domain!"],
    ["Shell-owned router", "In runtime federation, the **Host owns `window.location` & History API**; remotes receive a base path / sub-route and emit `navigate(to)` intents!"],
    ["Cross-zone navigation", "Navigating from Zone A → Zone B uses a standard **`<a>` hard nav** (clean teardown, fresh SSR/JS) — NOT Next's internal `<Link>` (which `404`s locally!)."],
    ["Named route registry", "Shared typed helper (`routes.product(slug)`) so teams never hardcode brittle string URLs across 5 repos!"],
    ["Edge route manifest", "CI-validated JSON config ensuring **no two zones claim overlapping paths** (reject duplicate prefixes in CI!)."],
    ["Trailing slash & locale normalization", "Handled **once** at the edge (`/fr/checkout` → normalized) so zones never ping-pong `308` redirects!"],
    ["Auth / `404` ownership", "Edge/Shell handles global `401 → /login?returnTo=` (same-origin allowlisted!) and branded `404` fallback."],
    ["`returnTo` open-redirect guard", "Validating `returnTo` is a **relative same-origin path** (`/account`), rejecting `https://evil.com`!"],
    ["Relative sub-router", "Remote mounts sub-routes *relative* to its assigned prefix (`/settings` → `/settings/security`) — never hijacks root `/`!"],
    ["Prefetch across zones", "Opt-in `<link rel='prefetch'>` or speculation rules on high-value hops (e.g. Cart → Checkout) to make hard navs feel instant!"]
  ],
  like: [
    "A single city post office assigning street ZIP codes to neighborhoods",
    "Two neighborhoods can't both claim '123 Main St' — mail loops forever!",
    [
      ["Edge route manifest", "The **master ZIP code map** — CI rejects two teams claiming `/orders/*`!"],
      ["`assetPrefix`", "Putting **`/checkout-assets/`** on every parcel so trucks never deliver to the wrong depot."],
      ["Host-owned History", "Only **one driver** holds the steering wheel (`window.history`); remotes request *'turn left to `/cart`'*, never grabbing the wheel!"]
    ]
  ],
  flow: [
    "**Edge / Gateway (single route owner!):** normalizes locale + trailing slash → dispatches **exclusive prefix** (`/search/*` → Zone B!)",
    "**Unique asset namespace:** each Next.js zone sets **`assetPrefix: '/checkout-static'`** (zero `/_next/static` collisions!)",
    "**Within a zone:** normal **Next.js App Router `<Link>`** soft nav (instant SPA!).",
    "**Across zones:** **`<a>` hard nav** (+ Speculation Rules / prefetch for speed!) OR **Shell-owned `navigate(path)`** callback!",
    "**Guard rails:** CI **overlap linter**, single **`404`/auth redirect owner** (`returnTo` sanitized!), and **typed route registry**!"
  ],
  who: ["1 owner / prefix", "Multi-Zones + `assetPrefix`", "Shell owns History", "`<a>` across zones", "CI overlap check"],
  read: "**One owner per URL prefix**, **one owner of `window.history`**, unique **`assetPrefix` per Next.js zone**, **`<a>` across zones** (or shell `navigate()`), and **CI checks blocking overlapping routes**!",
  explain: [
    "In any federated platform, the golden rule is simple: **only ONE system owns `window.location` and History, and only ONE team owns each URL prefix!** If two remotes both mutate `history.pushState` directly or claim overlapping wildcards (`/shop/*` vs `/shop/deals`), users hit broken Back buttons, duplicate fetches, and infinite `301`/`308` redirect loops.",
    "For **Next.js specifically**, start by weighing **Multi-Zones** (Vercel's recommended, battle-tested default!) against runtime **Module Federation**: with Multi-Zones, each team deploys its own clean standalone Next.js app behind an **edge rewrite layer** (Cloudflare/Vercel/Nginx), setting a unique **`assetPrefix`** (e.g. `/checkout-zone/_next/...`) so static chunks never collide! Inside one zone you get instant `<Link>` soft navigation; **between** zones you use a plain **`<a>`** (zero dual-React crashes, clean memory teardown!) warmed with **Speculation Rules / prefetch** for snappy transitions.",
    "When two teams **must** share one persistent shell with zero reload (e.g. persistent video/audio player), use **Shell-owned routing**: the Host owns the top-level router, mounts the remote at `/account/*`, and passes a **`basePath` + `onNavigate(to)`** contract — remotes **only** push relative sub-routes inside their prefix and emit intents for cross-domain jumps. Enforce **trailing-slash & locale normalization once at the edge**, run a **CI overlap linter** on the route table, and sanitize `returnTo` redirects!"
  ],
  steps: [
    [
      "Choose **Multi-Zones** (default) vs **Shell-owned runtime routing**",
      "Multi-Zones when separate pages can hard-nav cleanly (e-commerce PDP → Cart → Checkout). Shell runtime routing *only* when a persistent header/player must never reload!",
      "Multi-Zones avoids complex federated Next.js SSR/App Router internals while keeping full independent deploys!"
    ],
    [
      "Assign **strictly exclusive URL prefixes** (CI-enforced!)",
      "Store one `routes.manifest.json` mapping `/search/*`, `/p/*`, `/cart/*`, `/account/*`. Run a **CI check rejecting overlaps or conflicting redirects**!",
      "Stops Team A's catch-all `/:slug` from silently hijacking Team B's `/checkout`!"
    ],
    [
      "Isolate static assets with unique **`assetPrefix`**",
      "Configure `assetPrefix: '/checkout-assets'` (or zone subdomain) in each Next.js zone's `next.config.js`.",
      "Without this, Zone A's HTML requests `/_next/static/...` which the edge routes to Zone B → **`404` white screen!**"
    ],
    [
      "Define **soft-nav vs hard-nav link rules** cleanly",
      "Same zone → Next `<Link>`. Cross-zone → plain **`<a>`** (never Next `<Link>`, which tries client-fetching missing zone RSC payloads!).",
      "Wrap links in a typed **`<PlatformLink href={routes.cart()} />`** so devs don't memorize which zone owns which route!"
    ],
    [
      "Normalize **trailing slashes, locales & auth redirects** ONCE",
      "Handle `/fr/`, trailing slashes, and `401 → /login?returnTo=<safe-path>` at the **single Edge/Shell layer**.",
      "Prevents two zones ping-ponging `308 /checkout ↔ 308 /checkout/` redirect loops!"
    ],
    [
      "Make cross-zone transitions feel instant safely",
      "Add **Speculation Rules** (`prerender`/`prefetch` on hover for top journeys like Cart → Checkout) and keep header/footer visually matched via shared design tokens.",
      "Delivers near-SPA perceived speed with **100% clean runtime isolation**!"
    ]
  ],
  detail: {
    gives: "Zero route collisions, clean independent Next.js deploys, working Back/Forward, and isolated `/_next/static` assets.",
    not: "Remotes must **never** call `window.history.pushState('/other-team/page')` directly or assume they control the root `/`!"
  },
  tables: [
    {
      at: 1,
      title: "Next.js Multi-Zones vs Runtime Federated Routing",
      head: ["Dimension", "**Next.js Multi-Zones** (edge)", "Runtime Federation (Shell router)"],
      rows: [
        ["**Next.js App Router fit**", "**Native & official!**", "Complex (SSR + hydration quirks)"],
        ["**Cross-team nav**", "Hard nav `<a>` (+ prefetch!)", "Soft SPA nav (no shell reload)"],
        ["**Isolation**", "**Full** (separate JS/CSS/React!)", "Shared window/React/memory"],
        ["**Setup complexity**", "**Low–Medium** (`assetPrefix` + rewrites)", "**High** (shared router + contracts)"],
        ["**Best for**", "Most web platforms (PDP/Cart/Account)", "Persistent player/workspace shells"]
      ],
      note: "Start with **Next.js Multi-Zones** — adopt runtime shell federation only when a persistent shell is a hard product requirement!"
    }
  ],
  more: {
    2: {
      how: "Run this **CI route-overlap & prefix-collision validator** across all 5 teams' route manifests:",
      lang: "js",
      code: "function findRouteConflicts(entries) {\n  const conflicts = [];\n  const sorted = [...entries].sort((a, b) => a.prefix.localeCompare(b.prefix));\n  for (let i = 0; i < sorted.length; i++) {\n    for (let j = i + 1; j < sorted.length; j++) {\n      if (sorted[j].prefix.startsWith(sorted[i].prefix)) {\n        conflicts.push(`${sorted[i].owner}(${sorted[i].prefix}) overlaps ${sorted[j].owner}(${sorted[j].prefix})`);\n      }\n    }\n  }\n  return conflicts;\n}\nconsole.log(findRouteConflicts([\n  { owner: 'catalog', prefix: '/shop' },\n  { owner: 'deals', prefix: '/shop/deals' },\n  { owner: 'cart', prefix: '/cart' }\n]));",
      out: "[ 'catalog(/shop) overlaps deals(/shop/deals)' ]",
      see: "One tiny CI gate blocks Team A's `/shop` wildcard from silently colliding with Team B's `/shop/deals` — unless explicitly carved out by **longest-prefix-wins** rule!",
      trade: "Document explicit sub-prefix exceptions in the shared manifest instead of hiding them in Nginx regexes."
    }
  },
  staff: [
    "**Don't forget Next.js `<Image>` optimizer routes & API paths!** Each zone's `/_next/image` or `/api/*` needs unique scoping (or shared gateway rule) just like `/_next/static`.",
    "**`<PlatformLink>` abstraction:** instead of asking devs to remember whether `/wishlist` is in their zone or another team's zone, ship a 15-line `<PlatformLink>` that checks the route manifest and renders `<Link>` (same zone) vs `<a>` (cross zone)!",
    "**Preserve UTM / attribution / query params** on redirects at the edge — dropping `?gclid=` during a locale `308` redirect silently breaks marketing attribution!",
    "**Validate `returnTo` on `/login` redirects:** only allow paths starting with single `/` (not `//evil.com` or `https://evil.com`) to prevent **open-redirect phishing**!"
  ],
  deeper: {
    titles: [
      "Next.js Multi-Zones: `assetPrefix`, `/_next/static` & `<PlatformLink>`",
      "CI route-conflict detection & **longest-prefix-wins** routing",
      "Speculation Rules API to make cross-zone hard navs feel instant",
      "Preventing `308` redirect loops & `returnTo` open-redirect bugs"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-cross-communication", "migrate-monolith-to-mfe"]
  },
  practice: {
    title: "URL-ownership rules",
    after: 1,
    points: [
      ["1 owner per prefix", "CI rejects overlapping routes; normalize slash/locale **once** at edge."],
      ["Isolate assets", "Unique **`assetPrefix`** per Next.js zone (no `/_next/static` fights!)."],
      ["`<PlatformLink>`", "Auto-picks `<Link>` (same zone) vs `<a>` (cross zone) + `returnTo` sanitized!"]
    ]
  },
  senior: {
    layers: {
      title: "Federated Next.js routing stack",
      head: ["Layer", "Owner", "Prevents"],
      rows: [
        ["Slash / Locale / `returnTo`", "Edge Gateway (single!)", "`308` loops & open redirects"],
        ["Prefix dispatch", "Route manifest (CI-linted!)", "Team route hijacking"],
        ["Static assets", "Zone **`assetPrefix`**", "`/_next/static` `404` collisions"],
        ["Intra-zone links", "Next.js `<Link>`", "Unnecessary full reloads"],
        ["Cross-zone links", "`<a>` via `<PlatformLink>` (+ prefetch)", "Broken RSC client fetches"]
      ],
      note: "In runtime shell federation, remotes receive **`basePath` + `onNavigate(to)`** — only the **Host** touches `window.history`!"
    },
    groups: [
      [
        "Non-obvious security bug",
        [
          ["`//evil.com` open redirect", "Checking `returnTo.startsWith('/')` is **not enough** — browsers treat **`//evil.com`** as protocol-relative external redirect! Reject `//` too!"]
        ]
      ]
    ],
    measure: [
      "**Track:** cross-zone `404` rate, `308` redirect chains (`> 1` hop!), `/_next/static` `404`s, and cross-zone LCP/INP."
    ],
    code: {
      lang: "js",
      src: "function safeReturnTo(path) {\n  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : '/';\n}",
      see: "Blocks `https://evil.com` **and** protocol-relative `//evil.com` open redirects!"
    },
    add: "Senior engineers default to **Next.js Multi-Zones (`assetPrefix` + edge rewrites)** over fragile federated App Router internals, enforce **1 owner per URL prefix via CI lint**, wrap links in **`<PlatformLink>`**, normalize **slashes/locales once at the edge**, warm hops with **Speculation Rules**, and guard **`//evil.com` open redirects**."
  },
  sources: [
    ["Next.js Official Docs: Multi-Zones", "https://nextjs.org/docs/app/guides/multi-zones"],
    ["MDN: Speculation Rules API (prefetch / prerender)", "https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API"]
  ],
  code: `// Shared <PlatformLink> decision logic + safe returnTo validator
const ZONES = [
  { prefix: "/checkout", zone: "checkout" },
  { prefix: "/account", zone: "account" },
  { prefix: "/", zone: "storefront" },
];

function resolveZone(pathname) {
  // Longest-prefix wins so /checkout/review beats /
  const match = [...ZONES]
    .sort((a, b) => b.prefix.length - a.prefix.length)
    .find(z => pathname.startsWith(z.prefix));
  return match?.zone ?? "storefront";
}

function linkMode(currentZone, targetPath) {
  return resolveZone(targetPath) === currentZone ? "soft-next-link" : "hard-anchor-a";
}

console.log("same zone:", linkMode("checkout", "/checkout/shipping"));
console.log("cross zone:", linkMode("storefront", "/checkout/cart"));`,
  walk: [
    "`resolveZone` sorts longest-prefix-first so `/checkout/review` cleanly beats `/`.",
    "`linkMode` tells `<PlatformLink>` whether to render Next's **`<Link>`** (same zone) or a plain **`<a>`** (cross zone).",
    "Eliminates the classic Multi-Zone bug where Next `<Link>` tries to client-navigate into another team's app and fails!",
    "Pair with **`Speculation Rules`** on high-intent links so hard navs still feel instantaneous."
  ],
  blocks: {
    main: ["js", "Zone resolver & <PlatformLink> mode picker"],
    intro: "Compare the required `next.config.js` **`assetPrefix`** isolation for every zone:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Zone next.config.js preventing /_next/static collisions",
        src: "// apps/checkout/next.config.js\nconst nextConfig = {\n  assetPrefix: '/checkout-static',\n  // Edge routes /checkout-static/_next/* straight to checkout zone!\n};\nconsole.log('isolated prefix:', nextConfig.assetPrefix);",
        out: "isolated prefix: /checkout-static",
        notes: [
          "Without unique **`assetPrefix`**, Zone B's browser requests hit Zone A's server and return **`404` for JS/CSS chunks!**"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sameZone", label: "Target in same zone? (0=cross-zone, 1=same zone)", min: 0, max: 1, value: 0 },
      { id: "assetPrefix", label: "Unique assetPrefix set? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.assetPrefix) return "<b style='color:#f87171'>404 COLLISION!</b> Shared <code>/_next/static/*</code> causes JS/CSS chunks to hit the wrong Next.js zone!";
      return v.sameZone
        ? "<b style='color:#4ade80'>SOFT <code>&lt;Link&gt;</code> NAV:</b> Instant Next.js App Router transition within the same zone!"
        : "<b style='color:#60a5fa'>HARD <code>&lt;a&gt;</code> NAV (+ Speculation prefetch):</b> Clean memory teardown, fresh zone JS/CSS, zero router conflicts!";
    }
  },
  exercises: [
    [
      "Two Next.js zones share `example.com`, and `/checkout` loads broken CSS with `/_next/static/... 404`. What config is missing?",
      "How do you namespace each zone's static bundle URLs?",
      "Unique prefix.",
      "Each zone needs its own **`assetPrefix`** (e.g. `/checkout-static`) wired at the edge so `/_next/static/*` requests route to the owning zone!"
    ],
    [
      "Why shouldn't Zone A link to Zone B using Next.js `<Link href='/checkout'>`?",
      "What does `<Link>` try to fetch on hover/click?",
      "RSC payload.",
      "Zone A's client router doesn't have Zone B's route manifest or RSC handler — use a plain **`<a>`** (via **`<PlatformLink>`**) for cross-zone jumps!"
    ],
    [
      "Why is `if (returnTo.startsWith('/'))` vulnerable to an open redirect?",
      "Try `returnTo='//evil.com'`.",
      "Protocol-relative URL.",
      "Browsers treat **`//evil.com`** as `https://evil.com`! Also require **`!returnTo.startsWith('//')`**."
    ]
  ],
  myths: [
    ["Let every remote call `window.history.pushState('/anywhere')` directly.", "False — causes **fighting routers & broken Back buttons**! Only the **Host/Edge** owns global routing."],
    ["Use Next.js `<Link>` everywhere across Multi-Zones.", "False — cross-zone links must use **`<a>`** (or `<PlatformLink>` wrapper!)."],
    ["Default `/_next/static` works fine when composing multiple Next.js apps.", "False — chunks collide across zones unless each sets a unique **`assetPrefix`**!"],
    ["Always start with runtime federated Next.js App Router over Multi-Zones.", "False — **Multi-Zones** is dramatically simpler and officially supported; only federate runtime if a persistent shell demands it."],
    ["Each zone should handle trailing-slash redirects itself.", "False — conflicting rules trigger infinite **`308` ping-pong loops**! Normalize **once at the edge**."]
  ],
  mistakes: [
    "No CI conflict check on the shared route ownership manifest.",
    "Forgetting `assetPrefix` on secondary Next.js zones.",
    "Dropping query params (`?gclid=`, `?utm_source=`) during edge locale/slash redirects.",
    "Allowing `//evil.com` in `/login?returnTo=` redirects."
  ],
  say: "In a federated Next.js platform my golden rule is single ownership: one team owns each URL prefix, and one layer — the edge or shell — owns window.history and global normalization. I default to Next.js Multi-Zones over runtime federated App Router internals because Multi-Zones gives full JS, CSS, and React isolation with independent deploys. Each zone sets a unique assetPrefix so /_next/static chunks never collide, and a shared CI-linted route manifest rejects overlapping prefixes. Inside one zone, links use Next's soft Link; across zones, links use a plain anchor tag — wrapped in a tiny PlatformLink helper so devs never have to guess — warmed with Speculation Rules prefetch for instant feel. Only when a persistent shell like a media player must never reload do I use Shell-owned runtime routing where remotes receive a basePath and emit onNavigate intents. Finally, trailing slashes, locales, 404s, and sanitized returnTo auth redirects live in one edge layer to prevent redirect loops and open redirects.",
  follow: [
    "I also remember to scope /_next/image and /api/* paths per zone and preserve marketing query params like utm_source or gclid during any edge 308 normalization redirect.",
    ["Why use a **`<PlatformLink>`** helper?", "Checks the shared route manifest automatically — renders `<Link>` within the same zone and **`<a>`** across zones, eliminating developer guesswork!"],
    ["How do you stop **`308` redirect ping-pong loops** between zones?", "Disable conflicting per-zone slash/locale redirects and handle normalization **once at the single Edge layer**."],
    ["When is **runtime shell routing** better than Multi-Zones?", "When a **persistent media player, WebSocket chat bar, or shell state** must survive transitions with zero reload."],
    ["How do you prevent **`//evil.com`** in login `returnTo`?", "Require `path.startsWith('/') && !path.startsWith('//')` (and optionally parse against `location.origin`)."]
  ],
  check: [
    ["What Next.js config prevents `/_next/static/*` **collisions across Multi-Zones**?", "A unique **`assetPrefix`** per zone!"],
    ["Should a **cross-zone** link use Next's **`<Link>`** or a plain **`<a>`**?", "A plain **`<a>`** (automated cleanly via a shared **`<PlatformLink>`** helper)!"]
  ],
  quiz: [
    ["What prevents two teams from accidentally claiming `/shop` and `/shop/deals`?", "A **single CI-linted route ownership manifest** (longest-prefix-wins where intended)."],
    ["Who should normalize **trailing slashes and locales**?", "**One** edge/gateway layer — never every zone independently (`308` loops!)."],
    ["What check blocks protocol-relative **`//evil.com`** open redirects?", "`startsWith('/') && !startsWith('//')`."],
    ["What browser API warms cross-zone `<a>` navigations so they feel instant?", "**Speculation Rules API** (`prefetch` / `prerender`)."]
  ],
  keys: [
    "**1 owner / URL prefix** (CI-linted!) + **1 owner of `window.history`** + single edge normalization.",
    "**Default to Next.js Multi-Zones** + unique **`assetPrefix`** (avoid `/_next/static` `404`s!).",
    "**`<PlatformLink>`:** `<Link>` inside same zone; **`<a>`** (+ Speculation Rules) across zones!",
    "**Guard edge cases:** preserve `utm_`/`gclid`, sanitize `returnTo` (block `//evil.com`), scope `/api/*`."
  ],
  moreKeys: [
    "In runtime shell routing, pass remotes `basePath` + `onNavigate(to)` — never let them mutate root history.",
    "Match header/footer design tokens so cross-zone hard navs look visually seamless."
  ],
  rule: "One owner per URL prefix, one owner of History, unique `assetPrefix` per zone, and `<a>` across zone walls.",
  portal: {
    good: [
      "Default to **Next.js Multi-Zones** + unique **`assetPrefix`** + CI-linted single-owner route manifest.",
      "Use `<PlatformLink>` (`<Link>` intra-zone, `<a>` cross-zone + Speculation Rules), normalize once at edge, block `//evil.com`."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "nextjs", "routing"],
      src: "const safe = p => p?.startsWith('/') && !p.startsWith('//') ? p : '/';\n// Zone next.config.js: { assetPrefix: '/checkout-static' }"
    }
  }
});
