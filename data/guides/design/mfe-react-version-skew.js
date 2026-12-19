registerGuide("mfe-react-version-skew", {
  id: "mfe-react-version-skew",
  track: "design",
  order: 27,
  level: "Hard",
  title: "React version skew across federated remotes: singleton negotiation and upgrade waves",
  concepts: ["microfrontends", "react", "bundling", "architecture"],
  goal: "You will be able to manage **React version skew across federated micro-frontends** — **`singleton: true` negotiation, why two React instances crash hooks (`Invalid hook call`), `requiredVersion` SemVer ranges vs `strictVersion`, host-first upgrade waves, compatibility testing across `18`/`19`, and temporary isolation via Web Component/bridge fallback**!",
  expects: "Deep Module Federation + React internals question! Interviewers listen for **why two React copies break Hooks & Context**, **how `singleton: true` picks the highest compatible SemVer version**, **why `strictVersion: true` causes outages vs safe minor ranges**, **rolling out React 18 → 19 in host-led waves**, and **avoiding accidental un-shared transitive React imports**!",
  ask: [
    "Why do **two React instances** in the same page break Hooks and Context?",
    "How does Module Federation **`singleton: true` negotiation** pick which React loads?",
    "How do you upgrade **6 federated remotes from React 18 to React 19** with **zero big-bang freeze**?"
  ],
  words: [
    ["`Invalid hook call`", "Classic crash when two React instances load on one page — hooks read an internal dispatcher (`__SECRET_INTERNALS` / `ReactCurrentDispatcher`) that is `null` in the second copy!"],
    ["`singleton: true`", "Module Federation rule guaranteeing **only ONE copy** of `react` and `react-dom` executes in the browser share scope at runtime!"],
    ["Share scope", "Runtime registry (`__webpack_share_scopes__.default`) where Host and remotes advertise `{ version, get, loaded }` for shared libraries."],
    ["`requiredVersion`", "SemVer range a remote declares (e.g. `^18.2.0`) — mismatch logs a warning (or throws if `strictVersion: true`!)."],
    ["`strictVersion: true`", "Refuses to load mismatched React majors — **safer correctness, higher outage risk** unless gated in CI!"],
    ["`eager: true`", "Bundling React synchronously into the Host entry (required if no async bootstrap boundary!) — **watch bundle bloat if set on remotes too!**"],
    ["Highest-version wins", "When multiple compatible copies exist, Module Federation normally picks the **highest loaded SemVer** (or Host's eagerly loaded copy!)."],
    ["Host-first upgrade wave", "Upgrade **Host** to accept `18 || 19` → migrate **1 remote at a time** to compatible code → **flip Host to 19** → remove 18 compat shims!"],
    ["Major-boundary isolation", "When 1 remote truly cannot upgrade yet, mount it via a **separate root (`createRoot` adapter / Web Component / iframe)** instead of crashing shared hooks!"],
    ["`react-jsx-runtime`", "Sub-entry that **must** be shared alongside `react` and `react-dom` — forgetting it creates subtle duplicate runtime crashes!"],
    ["Dual-version test matrix", "CI matrix testing every remote against **both** current React (`18.3`) and target React (`19.x`) *before* flipping production!"],
    ["Upgrade budget / SLO", "Giving straggler teams a clear deprecation window (e.g. 60 days) before falling back to isolated mount or escalation."]
  ],
  like: [
    "Six musicians playing in one orchestra with one conductor",
    "If two conductors wave different tempos on the same stage, everyone loses the beat!",
    [
      ["`singleton: true`", "Rule saying **only ONE conductor (`React`)** is allowed on stage at a time."],
      ["Host-first upgrade wave", "Teaching musicians the new sheet music **section by section** *before* swapping the conductor's score!"],
      ["`createRoot` adapter / iframe", "Putting a stubborn soloist in a **soundproof booth** with their own mini-conductor so the concert still goes on!"]
    ]
  ],
  flow: [
    "**Enforce singleton:** share **`react`**, **`react-dom`**, and **`react/jsx-runtime`** with **`singleton: true`**",
    "**Set honest ranges:** Host pins version (`eager: true` in entry); remotes declare **`^18.2.0`** (CI blocks `strictVersion` mismatches!)",
    "**Upgrade Wave 1 (Compat):** upgrade all 6 remotes to pass **React 18 AND React 19 CI matrix** (fix deprecated APIs!)",
    "**Upgrade Wave 2 (Host flips):** deploy Host on **React 19** (singleton!) — canary `5% → 100%` watching hydration & hook errors!",
    "**Straggler remote?** Temporary **isolated `createRoot` mount / Web Component / iframe** — never block 5 healthy teams for 1!"
  ],
  who: ["`singleton: true`", "Share `jsx-runtime`", "`Invalid hook call`", "Compat wave", "Isolated straggler"],
  read: "**One React per tree** (`singleton: true` for `react`, `react-dom`, `jsx-runtime`), **validate SemVer ranges in CI (not prod crashes!)**, and **upgrade major versions in host-led compatibility waves**!",
  explain: [
    "React's Hooks (`useState`, `useEffect`) and Context rely on a **module-level singleton dispatcher** inside the `react` package. If a Host loads React `18.3` and a remote accidentally bundles its own React `19.0` (or forgets to share `react/jsx-runtime`!), a component rendered by Host calls Hooks against Copy A while the remote reads Copy B — immediately throwing **`Invalid hook call`** or returning `null` from `useContext`!",
    "Module Federation fixes this via the **share scope** with **`singleton: true`** on **`react`**, **`react-dom`**, AND **`react/jsx-runtime`**! Always keep **`eager: false`** on remotes (only Host bootstraps React eagerly), declare honest `requiredVersion` SemVer ranges, and **enforce compatibility in CI** rather than flipping `strictVersion: true` blindly in production (which turns a minor bump into a hard white-screen!).",
    "For major upgrades like **React 18 → 19 across 6 independent repos**, run **4 calm upgrade waves**: **(1) Dual-compat prep:** publish a migration guide + CI matrix testing remotes against *both* 18 and 19 (fixing `defaultProps`, string refs, `ReactDOM.render`, `forwardRef` quirks). **(2) Host flips in canary:** Host upgrades singleton React to 19 (canary `5% → 100%` with ErrorBoundary attribution!). **(3) Handle stragglers:** mount any blocked legacy remote in a **separate `createRoot` / Web Component / iframe boundary** (paying temporary bytes rather than blocking 5 teams!). **(4) Cleanup:** drop React 18 compat matrix and delete isolated shims."
  ],
  steps: [
    [
      "Mark **`react`, `react-dom`, and `react/jsx-runtime`** as `singleton: true`",
      "Use identical share config via a **shared platform preset** (`@platform/mf-config`) so no remote accidentally omits one!",
      "Prevents silent duplicate React bundles and `Invalid hook call` crashes."
    ],
    [
      "Keep **`eager: true` only on Host** (never on remotes)",
      "Let Host bootstrap React synchronously (avoiding double network waterfall); remotes pull React straight from the Host's share scope.",
      "Setting `eager: true` on 6 remotes inflates every remote bundle with unused duplicate React bytes!"
    ],
    [
      "Enforce **SemVer compatibility in CI**, not hard prod throws",
      "Use `requiredVersion` ranges + a **CI compatibility check** before promoting `manifest.json`; prefer `strictVersion: false` in prod (or ErrorBoundary fallback!).",
      "Turns version skew bugs into **red CI checks**, never white-screen outages."
    ],
    [
      "Run **major upgrades in host-led compatibility waves**",
      "Wave 1: remotes become **18 + 19 compatible** in CI. Wave 2: Host canaries **React 19** (`1% → 10% → 100%`). Wave 3: remove 18 compat flags.",
      "Zero company-wide feature freeze, independent team schedules preserved!"
    ],
    [
      "Isolate stubborn **straggler remotes** explicitly",
      "If 1 legacy remote can't move off React 17/18 yet, mount it through a **DOM-container adapter (`mount(el, props)`)** or sandboxed **`iframe`** — never share Context directly across majors!",
      "Unblocks 5 ready teams cleanly while giving the straggler a clear retirement deadline."
    ],
    [
      "Audit **shared-scope version mismatches in RUM telemetry**",
      "Log `{ remote, requestedReact, loadedReact }` whenever a mismatch warning triggers; verify **exactly 1 React instance** in production via Playwright!",
      "Catches accidental un-shared transitive deps (`ui-lib` bundling its own React!) immediately."
    ]
  ],
  detail: {
    gives: "Zero `Invalid hook call` crashes, lean single-React bundles, and smooth zero-freeze major upgrades across 6 repos.",
    not: "Even with `singleton: true`, **major breaking APIs** (React 18 vs 19 removed APIs) can still crash — that's why CI dual-version matrices matter!"
  },
  tables: [
    {
      at: 2,
      title: "Module Federation `shared` options for React",
      head: ["Option", "Host value", "Remote value", "Why"],
      rows: [
        ["**`singleton`**", "**`true`**", "**`true`**", "Guarantees **1** React dispatcher & Context tree"],
        ["**`eager`**", "`true` (or async `bootstrap.js`)", "**`false`**", "Prevents shipping 6 unused React copies"],
        ["**`requiredVersion`**", "Pinned (`18.3.1`)", "`^18.2.0` (or `>=18 <20`)", "Explicit contract range"],
        ["**`strictVersion`**", "Careful (`false` + CI gate)", "`false` + CI gate", "Avoids surprise prod white-screen on minor bump"]
      ],
      note: "Always include **`react`**, **`react-dom`**, **AND** **`react/jsx-runtime`** in the exact same preset!"
    }
  ],
  more: {
    3: {
      how: "Test this **CI React-version compatibility gate** checking every remote before manifest promotion:",
      lang: "js",
      code: "function checkReactCompat(hostMajor, remotes) {\n  return remotes.map(r => ({\n    name: r.name,\n    ok: r.supportedMajors.includes(hostMajor),\n    action: r.supportedMajors.includes(hostMajor) ? 'share-singleton' : 'isolate-mount-or-block'\n  }));\n}\nconsole.log(checkReactCompat(19, [\n  { name: 'cart', supportedMajors: [18, 19] },\n  { name: 'legacy-help', supportedMajors: [18] }\n]));",
      out: "[ { name: 'cart', ok: true, action: 'share-singleton' }, { name: 'legacy-help', ok: false, action: 'isolate-mount-or-block' } ]",
      see: "Spots **`legacy-help`** *before* Host flips to React 19 — isolating it explicitly instead of crashing prod!",
      trade: "Requires each remote to declare & CI-test `supportedMajors` honestly."
    }
  },
  staff: [
    "**Don't forget `react/jsx-runtime` & `react-dom/client`!** Teams share `react` + `react-dom`, forget `react/jsx-runtime`, and spend 2 days debugging mysterious production crashes!",
    "**Don't share *everything* as a singleton!** Sharing `lodash` or `date-fns` globally locks teams together; keep `singleton: true` strictly for **stateful runtime globals** (`react`, `react-dom`, `react-router`, design-system context).",
    "**Watch host vs remote upgrade order:** remember **one major flip** happens at the **Host**! Getting remotes *dual-compatible first* makes the Host canary flip trivially reversible (`v19 → v18` in 1 pointer flip!).",
    "**Check `node_modules` hoisting in CI:** add a Playwright assertion checking `window.__REACT_INSTANCES__` or bundle stats confirming **only 1 React bundle executed**!"
  ],
  deeper: {
    titles: [
      "How Module Federation share-scope negotiation picks versions",
      "Host-led **React 18 → 19 upgrade waves** with dual-version CI matrix",
      "Why forgetting **`react/jsx-runtime`** causes subtle prod crashes",
      "Isolating a straggler remote (`mount(el, props)` adapter vs `iframe`)"
    ],
    next: ["mfe-remote-entry-contracts", "mfe-design-system-distribution", "mfe-fault-isolation-degradation"]
  },
  practice: {
    title: "React singleton & upgrade rules",
    after: 1,
    points: [
      ["Share the full trio", "`react`, `react-dom`, and `react/jsx-runtime` with **`singleton: true`**."],
      ["CI gate > `strictVersion`", "Check SemVer in CI before flip; keep `eager: false` on remotes."],
      ["Wave upgrades safely", "Remotes **dual-compat first** → Host canaries React 19 → isolate stragglers!"]
    ]
  },
  senior: {
    layers: {
      title: "React skew defense stack",
      head: ["Layer", "Practice", "Prevents"],
      rows: [
        ["Build preset", "Shared `@platform/mf-config` trio", "Missing `jsx-runtime` config drift"],
        ["Runtime", "`singleton: true` (Host `eager`, remote `false`)", "`Invalid hook call` & bloat"],
        ["CI gate", "Dual-major matrix (`18` + `19`)", "Breaking API surprises on Host flip"],
        ["Stragglers", "Explicit `mount(el)` / `iframe` adapter", "1 legacy team blocking 5 squads"],
        ["Observability", "Log `{ remote, requested, loaded }`", "Silent skew in prod"]
      ],
      note: "Keep `singleton: true` **only** for stateful runtimes (React, Router, ThemeContext) — NOT every npm package!"
    },
    groups: [
      [
        "Non-obvious footgun",
        [
          ["Double React inside a **design-system npm lib**", "If a UI package puts `react` inside `dependencies` instead of **`peerDependencies`**, bundlers sneak in a second React copy!"]
        ]
      ]
    ],
    measure: [
      "**Verify in CI + RUM:** assert **1** React bundle loaded per route, track **share-scope mismatch warnings**, and track `% remotes passing React 19 matrix`."
    ],
    code: {
      lang: "js",
      src: "shared: {\n  react: { singleton: true, requiredVersion: '^18.2.0' },\n  'react-dom': { singleton: true, requiredVersion: '^18.2.0' },\n  'react/jsx-runtime': { singleton: true, requiredVersion: '^18.2.0' },\n}",
      see: "One shared preset across all 6 repos keeps React's dispatcher & Context unified!"
    },
    add: "Senior engineers explain **why 2 Reacts break hooks/Context**, share the **full trio (`react`, `react-dom`, `jsx-runtime`)** with **`singleton: true` & remote `eager: false`**, check **design-system `peerDependencies`**, run **host-led dual-compat upgrade waves**, isolate **stragglers via `mount(el)`/`iframe`**, and **avoid over-sharing non-stateful libs**."
  },
  sources: [
    ["React Docs: Invalid Hook Call Warning (Duplicate React)", "https://react.dev/warnings/invalid-hook-call-warning"],
    ["Module Federation Docs: Shared Dependencies (`singleton`, `strictVersion`)", "https://module-federation.io/configure/shared.html"]
  ],
  code: `// Shared platform Module Federation preset helper (Host vs Remote!)
function createReactShared({ isHost, versionRange = "^18.2.0" }) {
  const entry = { singleton: true, eager: isHost, requiredVersion: versionRange };
  return {
    react: { ...entry },
    "react-dom": { ...entry },
    "react/jsx-runtime": { ...entry },
  };
}

console.log("Host:", createReactShared({ isHost: true }).react);
console.log("Remote:", createReactShared({ isHost: false }).react);`,
  walk: [
    "Returns the **full React trio** (`react`, `react-dom`, `react/jsx-runtime`) from one versioned config helper.",
    "`eager: isHost` keeps remotes lightweight — only the Host eagerly provides React at boot.",
    "`singleton: true` guarantees **1** dispatcher and **1** Context tree across every mounted remote.",
    "Always pair with a CI dual-version matrix before bumping the Host's major version!"
  ],
  blocks: {
    main: ["js", "Shared Host vs Remote React federation preset"],
    intro: "And here is the clean **4-wave React 18 → 19 upgrade timeline** across 6 independent repos:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Zero-freeze React major upgrade waves",
        src: "Wave 1: Fix deprecated APIs & pass BOTH React 18 + 19 in CI across all 6 repos\nWave 2: Canary Host on React 19 (5% -> 25% -> 100%, 1-flip rollback to 18!)\nWave 3: Isolate any unready straggler via DOM mount(el) / iframe temporarily\nWave 4: Drop React 18 compat matrix & remove temporary isolation adapters",
        notes: [
          "Every wave is **independently deployable** and **instant-rollback safe**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "singleton", label: "singleton: true on all 3 React entries? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "remoteMajor", label: "Remote React major (18 or 19)", min: 18, max: 19, value: 18 },
      { id: "hostMajor", label: "Host React major (18 or 19)", min: 18, max: 19, value: 19 }
    ],
    run: v => {
      if (!v.singleton) return "<b style='color:#f87171'>CRASH: Invalid hook call!</b> Two React copies loaded — Hooks &amp; Context break across Host/Remote boundary!";
      if (v.remoteMajor !== v.hostMajor) return `<b style='color:#fbbf24'>MAJOR SKEW (Host ${v.hostMajor} vs Remote ${v.remoteMajor}):</b> Verify dual-compat CI matrix — or temporarily isolate remote via <code>mount(el)</code> / <code>iframe</code>!`;
      return `<b style='color:#4ade80'>CLEAN SINGLETON (React ${v.hostMajor}):</b> 1 React instance shared across Host &amp; Remote — Hooks &amp; Context work seamlessly!`;
    }
  },
  exercises: [
    [
      "Why does forgetting to share `react/jsx-runtime` break production even when `react` and `react-dom` are singletons?",
      "What does the modern JSX transform import automatically?",
      "`jsx` / `jsxs` runtime.",
      "Compiled components import from **`react/jsx-runtime`** — leaving it un-shared can pull in a **second copy of React internals**, breaking Hooks/symbols!"
    ],
    [
      "Should you set `eager: true` for React on **all 6 remotes**?",
      "What happens to each remote's bundle size?",
      "Duplicate bloat.",
      "**No!** Only the **Host** sets `eager: true` (or uses an async bootstrap boundary). Remotes keep `eager: false` and reuse the Host's copy."
    ],
    [
      "5 of 6 remotes are ready for React 19, while 1 legacy remote is blocked for 2 months. What do you do?",
      "Freeze everyone or isolate one?",
      "Isolate the straggler.",
      "Upgrade the Host + 5 ready remotes on schedule, and mount the 1 straggler temporarily through an **isolated `mount(el, props)` DOM root / Web Component / iframe** with a clear migration deadline!"
    ]
  ],
  myths: [
    ["Sharing only `react` is enough (skip `react-dom` and `jsx-runtime`).", "False — always share the **full trio** (`react`, `react-dom`, `react/jsx-runtime`) as singletons!"],
    ["Set `strictVersion: true` everywhere so mismatches fail safely.", "False — throws **hard runtime white-screens** on harmless patch/minor skew! Enforce compatibility in **CI** instead."],
    ["Set `singleton: true` on *every* npm package (`lodash`, `zod`, `date-fns`).", "False — creates needless cross-team lock-in! Reserve `singleton: true` strictly for **stateful runtimes**."],
    ["Set `eager: true` on every remote for faster loading.", "False — bloats every remote bundle with unused copies of React!"],
    ["One team's blocked React upgrade must freeze the entire platform.", "False — temporarily isolate the straggler behind **`mount(el)` / Web Component / `iframe`**."]
  ],
  mistakes: [
    "Omitting `react/jsx-runtime` from Module Federation's `shared` config.",
    "Putting `react` in `dependencies` instead of `peerDependencies` inside shared UI packages.",
    "Flipping the Host to React 19 before testing remotes in a dual-version CI matrix.",
    "Never logging share-scope version mismatches in RUM telemetry."
  ],
  say: "Two React instances on the same page break Hooks and Context because both read a module-level singleton dispatcher. So across federated remotes I ship one shared Module Federation preset marking react, react-dom, and react/jsx-runtime all as singleton: true — with eager: true only on the Host so remotes don't bloat their bundles — and ensure internal UI packages list React in peerDependencies, never dependencies. I enforce SemVer compatibility in CI rather than relying on strictVersion: true in production, which turns minor skew into white-screens. For major upgrades like React 18 to 19, I run host-led compatibility waves: first make all six remotes pass a dual 18-and-19 CI matrix, then canary the Host flip with instant rollback, temporarily isolate any blocked straggler remote behind a DOM mount adapter or iframe rather than freezing five healthy teams, and finally retire the 18 matrix and adapters. Throughout, I reserve singleton strictly for stateful runtimes — not utility libs like lodash — and monitor share-scope mismatch warnings in telemetry.",
  follow: [
    "I also verify in Playwright that exactly one React instance executes per route so a sneaky transitive dependency can never re-introduce duplicate runtimes.",
    ["Why does `strictVersion: false` + **CI gate** beat `strictVersion: true` in prod?", "CI catches incompatibilities *before* users ever see them, while prod avoids turning a harmless patch bump into a hard white-screen."],
    ["What if a remote's **UI package** accidentally pulls in React?", "Keep `react` and `react-dom` in **`peerDependencies`** inside shared packages — and add a bundler check failing duplicate React chunks!"],
    ["Why **host-first** canary on React 19 (after dual-compat)?", "If any hidden bug appears at 5% traffic, flipping the Host pointer back to React 18 rolls back *everyone* in seconds!"],
    ["When is **`singleton: true`** the *wrong* choice?", "For **stateless utility libraries** (`lodash-es`, `zod`, `date-fns`) where independent tiny versions safely coexist with zero cross-team coupling."]
  ],
  check: [
    ["Which **3 React entries** must be marked `singleton: true` together?", "**`react`**, **`react-dom`**, and **`react/jsx-runtime`**!"],
    ["Why do **two React instances** throw `Invalid hook call`?", "Hooks/Context read a **module-level singleton dispatcher** inside React — mismatch breaks hook lookup!"]
  ],
  quiz: [
    ["Should `eager: true` be set on **Host**, **Remotes**, or **both**?", "**Host only** (remotes keep `eager: false`!)."],
    ["Where should shared UI libraries declare `react`: `dependencies` or `peerDependencies`?", "**`peerDependencies`** (prevents bundling a second React!)."],
    ["What should happen to **1 blocked straggler remote** during a React 19 wave?", "Temporarily isolate behind **`mount(el)` / Web Component / `iframe`** with a deadline."],
    ["Why shouldn't `lodash` or `date-fns` be `singleton: true`?", "Stateless libs don't break when duplicated — forcing singletons creates **unnecessary cross-team lock-in**!"]
  ],
  keys: [
    "**Full singleton trio:** `react`, `react-dom`, **`react/jsx-runtime`** (Host `eager`, remote `false`).",
    "**CI gates > prod `strictVersion` crashes**; UI libs must put React in **`peerDependencies`**.",
    "**4-wave upgrade:** dual-compat CI matrix → Host canary flip → **isolate stragglers** → cleanup.",
    "**Don't over-share:** reserve `singleton: true` for **stateful runtimes only** + monitor skew in RUM."
  ],
  moreKeys: [
    "Add a Playwright/bundle check asserting **1** React instance executed.",
    "Always leave a clear retirement deadline on any isolated straggler adapter."
  ],
  rule: "One React per tree, verified in CI, upgraded in dual-compatible waves — never freeze five teams for one straggler.",
  portal: {
    good: [
      "Share **`react`**, **`react-dom`**, **`react/jsx-runtime`** with **`singleton: true`** (Host `eager`, remotes `false`).",
      "Run **dual-compat CI waves** for major upgrades; isolate stragglers temporarily via `mount(el)` / `iframe`."
    ],
    code: {
      lang: "js",
      tags: ["microfrontends", "react", "bundling"],
      src: "shared: { react: { singleton: true }, 'react-dom': { singleton: true }, 'react/jsx-runtime': { singleton: true } }"
    }
  }
});
