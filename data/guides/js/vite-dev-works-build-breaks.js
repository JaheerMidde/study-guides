registerGuide("vite-dev-works-build-breaks", {
  id: "vite-dev-works-build-breaks",
  track: "js",
  order: 29,
  level: "Hard",
  title: "Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification",
  concepts: ["vite", "bundlers", "esm", "debugging"],
  goal: "You will be able to diagnose the **5 exact failure classes** where `vite dev` works smoothly yet `vite build` breaks — CJS/ESM default-export interop, `import.meta.env` replacement & leaks, unanalysable dynamic imports, minification breaking `fn.name`, and circular TDZ — and prevent all 5 in CI.",
  expects: "This Hard tooling question separates engineers who debug build pipelines from those who blindly clear `node_modules`. Interviewers want the **dual-engine root cause** (**esbuild** pre-bundling + native ESM in dev vs **Rollup** bundling + minification in prod) mapped cleanly to concrete fixes.",
  ask: [
    "Why can an app run cleanly in `vite dev` and break right after `vite build`?",
    "Give 4 concrete reasons: CJS/ESM interop, env vars, dynamic imports and minification.",
    "Why does relying on `component.name` or `err.constructor.name` break in minified builds?",
    "How do you configure CI so prod-only build bugs never reach real users?"
  ],
  words: [
    ["Dual-engine gap", "Vite runs **esbuild + native ESM** in dev, and **Rollup + minifier** in production — subtle differences exist."],
    ["CJS/ESM interop", "How a bundler resolves `import pkg from 'cjs-pkg'` (`pkg` vs `pkg.default` wrapper object)."],
    ["`__esModule` flag", "Marker compiled CommonJS packages set to signal whether `.default` should be unwrapped."],
    ["Static env replacement", "Vite text-replaces `import.meta.env.VITE_FOO` literally at build time — bracket access `env[key]` returns `undefined`!"],
    ["Dynamic import glob", "Rollup can split `import(\\`./pages/\${name}.js\\`)` only when prefix/extension are statically known."],
    ["Minification mangling", "Production minifiers rename local functions/classes to 1-letter names (`Fe`, `t`), breaking `fn.name` checks!"],
    ["Dead-code elimination", "Minifiers stripping branches like `if (false)` after `PROD` / env constant folding."],
    ["`optimizeDeps`", "Vite dev's esbuild pre-bundler config — hides CJS quirks until Rollup's `@rollup/plugin-commonjs` runs in build."],
    ["`vite preview`", "Built-in local HTTP server serving the exact compiled `dist/` bundle for smoke & E2E tests."],
    ["`import.meta.glob`", "Vite helper returning a statically analysable map of matching dynamic module loaders."],
    ["Runtime config", "Loading environment settings at startup (e.g. `window.__CONFIG__` or `/config.json`) instead of baking into bundles."],
    ["Hidden source maps", "`sourcemap: 'hidden'` emitting `.map` files for private error trackers without linking them publicly."]
  ],
  like: [
    "Rehearsing in street clothes vs performing under stage lighting",
    "What feels fine in the rehearsal room (`vite dev`) goes through heavy packaging (`vite build`) before meeting real audiences.",
    [
      ["CJS interop", "is two couriers wrapping the same parcel differently — one opens the outer box automatically, the other hands you `.default`."],
      ["Env replacement", "is printing today's phone number permanently onto 10,000 flyers instead of putting a live lookup number."],
      ["Minification", "is abbreviating every employee's nametag to `'A'` or `'B'` — anyone calling `person.name === 'CheckoutForm'` suddenly fails!"],
      ["Dynamic import", "is asking a shipping robot to grab `'./' + unknownFile` when the robot only packed files named in its manifest."]
    ]
  ],
  flow: [
    "`vite dev`: esbuild + native ESM",
    "`vite build`: Rollup + CJS plugin + minify",
    "Check 5 culprits: interop, env, glob, minify, cycles",
    "Run E2E against `vite preview` in CI",
    "Verify `tsc --noEmit` & bundle report"
  ],
  who: ["rehearsal", "real shipping", "triage list", "zero surprises", "complete gate"],
  read: "Always treat `vite build && vite preview` as the **real** app under test in CI — never trust `vite dev` alone.",
  explain: [
    "In **Vite 7 and earlier**, dev used esbuild + native ESM while prod used Rollup + minification. **Vite 8** unifies bundling on **Rolldown + Oxc**, which cuts drift and introduces consistent CommonJS interop, yet **dev is still unbundled** while **prod is bundled, statically replaced and minified** — so the same five failure modes still matter.",
    "Almost every 'works in dev, breaks in prod' bug comes from five exact causes: (1) **CJS/ESM default-export interop** (`pkg` is `{ default: fn }` in Rollup), (2) **env var replacement** (dynamic `import.meta.env[k]` returns `undefined`, or secrets/staging URLs baked into `dist/`), (3) **unanalysable dynamic `import(path)`**, (4) **minification mangling `fn.name` / `constructor.name`**, and (5) **circular ESM TDZ** exposed by chunk concatenation.",
    "The permanent fix is simple: run **`npx tsc --noEmit && npm run build`** plus Playwright smoke/E2E tests directly against **`vite preview`** (or the real built container) in CI."
  ],
  steps: [
    [
      "Culprit 1: CJS/ESM interop (`pkg.default is not a function`)",
      "esbuild and `@rollup/plugin-commonjs` occasionally disagree on `__esModule` default-export wrapping for older CommonJS packages.",
      "Fix by preferring modern ESM packages, checking named imports, or tuning `build.commonjsOptions` / upgrading the package."
    ],
    [
      "Culprit 2: `import.meta.env` static replacement & leaks",
      "Vite replaces exact expressions like `import.meta.env.VITE_API` statically at build time. Writing `const k = 'VITE_API'; import.meta.env[k]` works *never* in prod (returns `undefined`!), and any `VITE_*` value is public.",
      "Destructuring `const { VITE_API } = import.meta.env` can also fail in some configs — read `import.meta.env.VITE_API` literally!"
    ],
    [
      "Culprit 3: Dynamic `import(variable)` fails to bundle",
      "In dev, Vite's HTTP server happily serves `/src/pages/${name}.js` directly! In prod, Rollup cannot know which arbitrary files to bundle.",
      "Replace with `import.meta.glob('./pages/*.tsx')` or an explicit `switch` / loader map."
    ],
    [
      "Culprit 4: Minification breaks `fn.name` / `constructor.name`",
      "Checking `if (err.constructor.name === 'ValidationError')` or mapping analytics by `Component.name` passes in dev and silently fails when minified to `'t'` or `'Fe'`!",
      "Use `instanceof`, explicit `.displayName` / static `type` strings, or explicit string IDs."
    ],
    [
      "Culprit 5: Circular ESM TDZ & missing CSS/asset paths",
      "Chunk merging flips module eval order (exposing TDZ cycles), and hard-coded `/public/img.png` paths break when deployed under a subpath (`base: '/app/'`).",
      "Always import assets via ES `import img from './img.png'` or prefix with `import.meta.env.BASE_URL`."
    ],
    [
      "Close the gap permanently in CI",
      "Run `tsc --noEmit`, `vite build`, and run Playwright E2E against **`vite preview`** (or your built Docker nginx container) on every PR.",
      "Turns 'prod-only surprise at 6 pm' into a 2-minute PR check."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Why dev hides what prod breaks",
      boxes: {
        src: ["Your source file", 0, 1],
        dev: ["vite dev (ESM)", 1, 0],
        prod: ["vite build (bundle)", 1, 2],
        env: ["env[key] -> undefined", 2, 1],
        min: ["fn.name mangled", 2, 2],
        prev: ["vite preview + E2E", 3, 2]
      },
      arrows: [["src", "dev"], ["src", "prod"], ["prod", "env"], ["prod", "min"], ["min", "prev"]],
      frames: [
        {
          caption: "The same file enters two very different pipelines: unbundled files in dev, bundled chunks in prod.",
          on: ["src", "dev", "prod"],
          hide: ["env", "min", "prev"]
        },
        {
          caption: "`vite dev` serves modules one by one without minifying names or concatenating scopes.",
          on: ["dev"],
          hide: ["env", "min", "prev"]
        },
        {
          caption: "`vite build` replaces literal `import.meta.env.VITE_*` references at build time. Dynamic `env[key]` misses the replacement.",
          on: ["prod", "env"],
          hide: ["min", "prev"]
        },
        {
          caption: "Minification renames functions and classes to single letters like `a` or `t`. Checks on `err.constructor.name` break silently.",
          on: ["prod", "min"],
          hide: ["prev"]
        },
        {
          caption: "Running Playwright smoke tests against `vite preview` tests the real built chunks before deployment.",
          on: ["prev"]
        }
      ]
    },
    gives: "A sharp 5-point diagnostic checklist resolves 'works in vite dev, breaks in vite build' bugs in minutes instead of hours.",
    not: "`vite dev` and `vite preview` still differ slightly from real CDNs (compression, headers, CSP, caching) — smoke-test staging too."
  },
  tables: [
    {
      at: 5,
      title: "5 causes of 'works in vite dev, breaks in vite build'",
      head: ["Symptom in prod", "Cause", "Exact fix"],
      rows: [
        ["`fn is not a function` / `fn.default`", "CJS/ESM interop (esbuild vs Rollup)", "Upgrade to ESM pkg / fix import / `commonjsOptions`"],
        ["`env[key]` is `undefined` / secret leaked", "Static literal replacement of `import.meta.env.*`", "Read property literally; keep secrets server-side"],
        ["`Failed to fetch dynamically imported module`", "Unanalysable `import(var)` or stale chunk after deploy", "Use `import.meta.glob` + chunk-reload handler"],
        ["`err.constructor.name` check broke", "Minifier mangled function/class names", "Use `instanceof` or explicit string `name`/`code`"],
        ["`Cannot access 'Fe' before init`", "Circular ESM TDZ exposed by chunking", "Decode source map; extract leaf module"]
      ],
      note: "Notice **`Failed to fetch dynamically imported module`** can *also* happen after a new deploy replaces old hashed chunks (deploy skew)!"
    }
  ],
  more: {
    2: {
      how: "Remember: in prod builds Vite literally substitutes the exact string token!",
      lang: "js",
      code: "// SAFE: import.meta.env.VITE_API_URL  -> replaced with \"https://api.example\"\n// BROKEN in prod: const k = 'VITE_API_URL'; import.meta.env[k] -> undefined!",
      see: "Always read `import.meta.env.VITE_*` with dot notation directly."
    }
  },
  staff: [
    "Think about **build-once, deploy-many** containers: because Vite bakes `VITE_*` statically at build time, baking staging URLs breaks promoting the same image to production. Inject runtime config via a tiny `/config.json` or `<script>` written by the server on boot.",
    "Remember **`base` subpath URLs**: hard-coding `fetch('/logo.png')` works on `localhost:5173/` and breaks with `404` when hosted at `example.com/portal/` — use `import logo from './logo.png'` or `import.meta.env.BASE_URL`.",
    "Add a **`vite:preloadError` listener** (or Error Boundary retry) so users on an open tab during a new deploy cleanly reload instead of hitting a broken lazy chunk 404.",
    "Always run **E2E tests against the real built `dist/` bundle** in CI — it catches all 5 failure classes plus CSP/header issues simultaneously."
  ],
  deeper: {
    titles: [
      "Build-once Docker images need runtime config",
      "Watch `base` subpath asset URLs",
      "Handle deploy-skew chunk 404s cleanly",
      "Run CI E2E on the built `dist/` output"
    ],
    next: ["vite-dev-vs-prod", "esm-cycles-tdz-prod", "esm-vs-cjs"]
  },
  practice: {
    title: "Fast triage when prod build breaks",
    after: 0,
    points: [
      ["Reproduce with `npm run build && npm run preview`", "If it reproduces locally, you have a 10-second feedback loop."],
      ["Temporarily inspect with `minify: false`", "Instantly separates minification/name-mangling bugs from bundler/interop bugs."],
      ["Decode minified stacks via source maps", "Don't guess what `'Fe'` was!"]
    ]
  },
  senior: {
    layers: {
      title: "Debugging prod-only build issues",
      head: ["Quick test", "What it confirms"],
      rows: [
        ["`build: { minify: false }`", "If bug disappears → minification / `fn.name` / dead-code issue"],
        ["Run `vite preview` locally", "Reproduces Rollup chunking, env replacement & asset paths"],
        ["Check `typeof importedPkg`", "Reveals `{ default: fn }` CJS interop wrapping"],
        ["Run `madge --circular src`", "Catches latent ESM TDZ cycles"]
      ],
      note: "Toggling `minify: false` for one local build takes 5 seconds and immediately halves the search space."
    },
    groups: [
      [
        "Handling `fn.name` safely in minified code",
        [
          ["Explicit property", "Set `static code = 'VALIDATION_ERROR'` or `Component.displayName = 'CartDrawer'` — minifiers preserve string literals!"]
        ]
      ]
    ],
    measure: [
      "**CI gate:** `tsc --noEmit` + `vite build` + Playwright E2E against `vite preview`."
    ],
    code: {
      lang: "js",
      src: "// Explicit string survives minification (unlike constructor.name!)\nclass AppError extends Error { code = 'APP_ERR'; }\nconsole.log(new AppError('x').code);",
      see: "`APP_ERR` — string literals are never mangled by Rollup/Terser/esbuild."
    },
    add: "Senior engineers tie dev-vs-prod bugs directly to Vite's dual-engine architecture (esbuild vs Rollup+minify), diagnose fast with `vite preview` + `minify: false`, know `import.meta.env` literal replacement and runtime config for Docker, catch `import.meta.glob` / `vite:preloadError` deploy skew, and test the real built bundle in CI."
  },
  scenario: {
    title: "green on localhost, blank screen on staging",
    text: [
      "A new feature works without a single warning in `vite dev`. You push it, CI runs `vitest` and `eslint`, everything is green, and the staging deploy shows a blank page.",
      "The console says `TypeError: formatPrice is not a function` — and on a second page, clicking a tab silently fails because `import.meta.env[envKey]` returned `undefined`."
    ],
    code: {
      lang: "js",
      src: "const envKey = 'VITE_' + region + '_API';\nconst apiUrl = import.meta.env[envKey];     // undefined after build replacement\n\nasync function loadPanel(name) {\n  return import('./panels/' + name);        // bundler cannot see every target file\n}"
    },
    asks: [
      "Why does `vite dev` behave differently from `vite build` even when both are fast?",
      "Why can't you read `import.meta.env[dynamicKey]` after a build?",
      "What is the cheapest CI step that catches these bugs before they reach staging?"
    ]
  },
  prereqs: ["vite-dev-vs-prod", "esm-vs-cjs", "esm-cycles-tdz-prod"],
  edge: [
    {
      q: "How do you safely look up an env var by region or mode?",
      a: "Map literal accesses once in a config file so the build can statically replace every property.",
      code: "const API_BY_REGION = {\n  EU: 'https://eu.example.com',\n  US: 'https://us.example.com',\n};\nconst pickApi = (region) => API_BY_REGION[region] ?? API_BY_REGION.EU;\nconsole.log(pickApi('EU'), pickApi('UNKNOWN'));",
      out: "https://eu.example.com https://eu.example.com"
    },
    {
      q: "What happens when you put a secret in `VITE_STRIPE_SECRET_KEY`?",
      a: "Vite embeds every `VITE_*` variable straight into the browser bundle as plain text. Only public configuration belongs there. Secrets stay on the server."
    },
    {
      q: "A user keeps a tab open across a deploy and clicks a lazy route. What happens?",
      a: "The old HTML asks for a chunk hash that no longer exists on the CDN, causing a dynamic import error. Listen for `vite:preloadError` and reload once (with a `sessionStorage` guard so a broken deploy doesn't loop forever)."
    },
    {
      q: "Did Vite 8 completely remove CJS/ESM interop bugs?",
      a: "No, it made them consistent and predictable. If an old package fails with `x is not a function`, check its `exports`/`default` shape or inspect the built chunk rather than guessing."
    },
    {
      q: "Does `base: '/app/'` break hardcoded `/logo.png` paths?",
      a: "Yes. Root-relative strings in JSX/HTML bypass the `base` prefix when served under a subpath. Import assets (`import logo from './logo.png'`) or prefix with `import.meta.env.BASE_URL`."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Vite Docs: Env Variables and Modes", "https://vite.dev/guide/env-and-mode.html"],
    ["Vite Docs: Glob Import (`import.meta.glob`)", "https://vite.dev/guide/features.html#glob-import"],
    ["Vite Docs: Load Error Handling (`vite:preloadError`)", "https://vite.dev/guide/build.html#load-error-handling"]
  ],
  code: `// Safe Vite prod patterns (survive Rollup bundling & minification!)

// 1. Dynamic route imports -> explicit map or import.meta.glob
// const pages = import.meta.glob('./pages/*.tsx');

// 2. Env var -> literal dot access ONLY (never dynamic env[key]!)
// const apiBase = import.meta.env.VITE_API_URL;

// 3. Error / component checks -> explicit string code (never constructor.name!)
class ValidationError extends Error {
  constructor(msg) {
    super(msg);
    this.code = 'VALIDATION_ERROR'; // survives minification!
  }
}

const err = new ValidationError('Bad email');
console.log(err.code === 'VALIDATION_ERROR');

// 4. Deploy-skew recovery in browser entry:
// window.addEventListener('vite:preloadError', () => window.location.reload());`,
  walk: [
    "`import.meta.glob` gives Rollup a statically known list of dynamic modules to emit as split chunks.",
    "Literal dot access (`import.meta.env.VITE_API_URL`) is required for Vite's static text replacement.",
    "Explicit string `err.code` survives minification even when class names get mangled to `'Fe'`.",
    "`vite:preloadError` recovers cleanly when a deploy removes old hashed chunks while a user's tab is open."
  ],
  blocks: {
    main: ["javascript", "four prod-safe Vite patterns"],
    intro: "Compare the prod-safe patterns above, then remember the fast `vite preview` + `tsc` CI sequence.",
    blocks: [
      "main",
      {
        lang: "bash",
        title: "CI check catching dev-vs-prod gaps before merge",
        src: "npm ci\nnpx tsc --noEmit\nnpm run build\n# Point Playwright baseURL at vite preview (NOT vite dev!)\nnpx vite preview --port 4173",
        notes: [
          "Testing the compiled `dist/` bundle catches interop, env, chunking and minification issues automatically."
        ]
      },
      {
        lang: "js",
        title: "loop-safe vite:preloadError recovery on deploy skew",
        src: "window.addEventListener('vite:preloadError', (event) => {\n  const key = 'vite-preload-reloaded';\n  if (sessionStorage.getItem(key) === '1') return; // avoid infinite reload loop\n  sessionStorage.setItem(key, '1');\n  event.preventDefault();\n  window.location.reload();\n});\n\n// Clear the guard once the app boots cleanly\nwindow.addEventListener('load', () => {\n  sessionStorage.removeItem('vite-preload-reloaded');\n});",
        notes: [
          "Without the `sessionStorage` guard, a genuinely missing asset causes an endless reload loop for every user.",
          "Calling `event.preventDefault()` stops the unhandled rejection noise while the page refreshes to the new `index.html`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "bug", label: "Prod-only symptom", options: ["pkg is not a function (works in dev)", "import.meta.env[key] is undefined", "import('./pages/' + name) 404s", "err.constructor.name === 'AuthError' is false", "Cannot access 't' before initialization", "Old open tab hits chunk 404 after deploy"] }
    ],
    run: v => {
      const m = {
        "pkg is not a function (works in dev)": "<b>CJS/ESM interop:</b> esbuild and Rollup disagree on <code>.default</code> unwrapping. Upgrade to ESM build or adjust <code>commonjsOptions</code>.",
        "import.meta.env[key] is undefined": "<b>Static replacement:</b> Vite only replaces literal dot access <code>import.meta.env.VITE_FOO</code> — never dynamic bracket access!",
        "import('./pages/' + name) 404s": "<b>Dynamic import:</b> Rollup can't guess arbitrary paths. Use <code>import.meta.glob('./pages/*.tsx')</code> or an explicit map.",
        "err.constructor.name === 'AuthError' is false": "<b>Minification mangling:</b> Class renamed to <code>'t'</code>. Use <code>instanceof</code> or an explicit string <code>err.code</code>.",
        "Cannot access 't' before initialization": "<b>ESM circular TDZ:</b> Chunk merge flipped module order. Decode source map → extract leaf module.",
        "Old open tab hits chunk 404 after deploy": "<b>Deploy skew:</b> New release replaced old hashed chunk. Handle <code>vite:preloadError</code> (reload once safely) + keep old chunks briefly if possible."
      };
      return m[v.bug];
    }
  },
  exercises: [
    [
      "Why does `import.meta.env[name]` break in prod?",
      "A helper reads `const getEnv = name => import.meta.env[name];`. Why does it return `undefined` after `vite build`?",
      "How does Vite inject env vars?",
      "Vite performs **static text replacement** on literal expressions like `import.meta.env.VITE_API` — it cannot substitute a dynamic key variable."
    ],
    [
      "Isolate a minification bug fast",
      "A bug appears in `vite build` but not `vite dev`. What single config flag proves whether minification caused it?",
      "Turn off renaming/dead-code removal temporarily.",
      "Set `build: { minify: false }` temporarily and rebuild."
    ],
    [
      "Replace `component.name` analytics tracking",
      "Your analytics sends `Component.name`, which suddenly became `'a'`, `'b'`, `'c'` in prod. Fix it.",
      "Use something minifiers never rename.",
      "Add an explicit string literal property (e.g. `displayName` or `trackId = 'CheckoutForm'`)."
    ]
  ],
  myths: [
    ["If `vite dev` runs with zero errors, `vite build` is guaranteed safe.", "Dev uses esbuild + native ESM; prod uses Rollup + minification + chunking."],
    ["`import.meta.env` is a normal runtime object supporting dynamic keys.", "Vite statically replaces literal `import.meta.env.VITE_*` tokens at build time."],
    ["`constructor.name` stays intact after production minification.", "Minifiers shorten class and function names to single letters — use `instanceof` or explicit string codes."],
    ["Hard-coded `/images/logo.png` works on every deploy path.", "Breaks under subpaths (`base: '/app/'`) — use ES imports or `import.meta.env.BASE_URL`."],
    ["Only code bugs cause dynamic-import 404s in prod.", "Deploy skew (user holds an old `index.html` after new hashed chunks deploy) also causes chunk 404s."]
  ],
  mistakes: [
    "Running Playwright E2E only against `vite dev`.",
    "Checking `err.constructor.name` or `fn.name` strings in production logic.",
    "Accessing `import.meta.env[dynamicKey]`.",
    "Ignoring `vite:preloadError` on active tabs during deployments."
  ],
  say: "Vite uses esbuild with native ESM in development and Rollup with minification in production, so five exact failure classes can pass in dev and break in build: CommonJS default-export interop differences, dynamic import.meta.env bracket reads failing static replacement, unanalysable dynamic import(variable) calls, minification mangling fn.name or constructor.name, and circular ESM TDZ errors exposed by chunk merging. To catch all of them early, I run tsc --noEmit and Playwright E2E directly against vite preview in CI, use explicit string codes and import.meta.glob, and handle deploy-skew chunk 404s via vite:preloadError.",
  follow: [
    "When a prod-only bug appears, my fastest triage step is toggling minify false for one build to isolate mangling vs bundler issues, and decoding minified stack frames with source maps. For Docker deployments that promote one image across environments, I also inject runtime config instead of baking VITE_* URLs at build time.",
    ["Why does `import.meta.env[key]` fail after `vite build`?", "Vite performs static literal substitution on `import.meta.env.VITE_*` at build time rather than creating a runtime env map."],
    ["How do you quickly test whether minification caused a prod bug?", "Rebuild once with `build: { minify: false }`."],
    ["How do you handle chunk 404s right after deploying a new release?", "Listen for `vite:preloadError` (or retry in an Error Boundary) with a guarded single reload — and retain previous hashed assets briefly on the CDN if possible."],
    ["What replaces `import('./pages/' + name)` safely?", "`import.meta.glob('./pages/*.tsx')` or an explicit switch/object loader map."]
  ],
  check: [
    ["What two engines power `vite dev` vs `vite build`?", "esbuild + native ESM in dev; Rollup (or Rolldown) + minifier in prod."],
    ["Why does `err.constructor.name === 'MyError'` fail in production?", "Production minification renames class identifiers to short letters like `'Fe'`."]
  ],
  quiz: [
    ["How must you access Vite env vars so static replacement works?", "Literal dot notation: `import.meta.env.VITE_NAME`."],
    ["Which Vite helper safely handles dynamic directory imports?", "`import.meta.glob(...)`."],
    ["What event fires when a lazy-loaded chunk fails (e.g. deploy skew)?", "`vite:preloadError`."],
    ["Which command should CI point E2E tests at instead of `vite dev`?", "`vite preview` (serving built `dist/`)."]
  ],
  keys: [
    "Dual engine: esbuild/ESM (`dev`) vs Rollup/minify (`build`).",
    "Top 5 culprits: CJS interop, `env[key]`, `import(var)`, mangled `fn.name`, ESM TDZ.",
    "Use `import.meta.glob`, literal `env.VITE_*`, explicit string codes, `vite:preloadError`.",
    "Gate CI on `tsc --noEmit` + `vite build` + E2E against `vite preview`."
  ],
  moreKeys: [
    "Toggle `minify: false` once to isolate mangling bugs instantly.",
    "Use runtime config for build-once Docker images across environments."
  ],
  rule: "Never trust `vite dev` alone — verify the real built, minified `dist/` bundle in CI.",
  portal: {
    good: [
      "Dual-engine gap causes 5 prod-only bugs: CJS interop, `env[key]`, `import(var)`, mangled `fn.name`, ESM TDZ cycles.",
      "Fix with `import.meta.glob`, literal `env.VITE_*`, explicit error codes, `vite:preloadError`, and E2E on `vite preview`."
    ],
    code: {
      lang: "bash",
      tags: ["vite", "bundlers", "esm", "debugging"],
      src: "npx tsc --noEmit && npm run build && npx vite preview --port 4173"
    }
  }
});
