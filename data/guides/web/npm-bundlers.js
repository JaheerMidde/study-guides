registerGuide("npm-bundlers", {
  id: "npm-bundlers",
  track: "web",
  order: 13,
  level: "Easy",
  title: "npm, package.json, Node and bundlers",
  concepts: ["npm", "node", "bundlers", "versions"],
  goal: "You will be able to read `package.json`, explain `dependencies` vs `devDependencies`, semver (`^` vs `~`), lockfiles (`npm ci` vs `npm install`), what Node does, and what modern bundlers like Vite actually ship to the browser. The running example is a React + Vite app config.",
  expects: "Interviewers check practical engineering hygiene: knowing why lockfiles are committed, why secrets cannot live in client bundles, what `^` and `~` allow, and treating every third-party package as an ongoing security and bundle-size cost.",
  ask: [
    "What is the difference between `dependencies` and `devDependencies`?",
    "What do `^` and `~` mean in a version number like `^19.2.1`?",
    "Why commit `package-lock.json`, and when do you run `npm ci` vs `npm install`?",
    "What does a bundler (like Vite/Rollup/esbuild/Webpack) actually do?"
  ],
  words: [
    ["Node.js", "A runtime that executes JavaScript outside the browser (build tools, tests, servers, scripts)."],
    ["npm", "Node Package Manager: downloads reusable libraries from the registry and runs project scripts."],
    ["`package.json`", "The project manifest listing name, scripts, version rules and dependencies."],
    ["`dependencies`", "Packages needed when the app **runs** (e.g. `react`, `zod`)."],
    ["`devDependencies`", "Packages needed only to **build, lint or test** (e.g. `vite`, `vitest`, `eslint`)."],
    ["Semantic versioning (semver)", "`MAJOR.MINOR.PATCH`: breaking change, new backwards-compatible feature, or bug fix."],
    ["Caret (`^`)", "For `>=1.0.0`, allows newer `MINOR` and `PATCH` updates (`^1.2.3` → `<2.0.0`)."],
    ["Tilde (`~`)", "Allows only newer `PATCH` updates (`~1.2.3` → `<1.3.0`)."],
    ["Lockfile (`package-lock.json`)", "Records the *exact* resolved version and integrity hash of every package and sub-dependency."],
    ["`npm ci`", "Clean Install: deletes `node_modules` and installs the **exact** versions from the lockfile (fails if out of sync)."],
    ["`node_modules/`", "The huge generated folder holding downloaded packages — gitignored, never committed."],
    ["Bundler", "A build tool that follows imports, transforms code (TS/JSX/CSS), drops unused code and emits browser-ready files."],
    ["Tree shaking", "Dropping unused ES module exports from the final production bundle."],
    ["Code splitting", "Breaking output into smaller chunks loaded lazily when a route or feature is needed."],
    ["Supply-chain risk", "Malicious code entering your machine or app via a compromised package or install script."]
  ],
  like: [
    "Packing a flat-pack kit vs reading the recipe",
    "Imagine running a bakery with shared ingredient suppliers.",
    [
      ["`package.json`", "is your recipe card: 'flour (any fresh batch this year)', 'mixing bowl (kitchen only)'."],
      ["`package-lock.json`", "is the exact delivery receipt with batch numbers so every branch bakes the *identical* loaf."],
      ["`dependencies` vs `devDependencies`", "flour goes *inside* the cake; the whisk stays in the kitchen."],
      ["`node_modules/`", "is the pantry — never mail the pantry in Git; send the receipt so others restock identically."],
      ["Bundler", "is the oven + packaging line turning raw ingredients into small labelled boxes customers can pick up quickly."]
    ]
  ],
  flow: [
    "Write app code + `package.json`",
    "Install & pin with lockfile",
    "Bundler walks import graph",
    "Transform, tree-shake & split",
    "Emit hashed public assets"
  ],
  who: ["source", "exact versions", "Vite / Rollup", "smaller chunks", "CDN + browser"],
  read: "Everything inside the final browser bundle is **public**. Anyone can open DevTools and read every string — never put API secrets in frontend env vars!",
  explain: [
    "**Node.js** lets JavaScript run build scripts, dev servers and tests outside the browser. **npm** manages third-party packages declared in `package.json`.",
    "Because `^19.0.0` allows newer minor updates, two developers installing on different days could get different versions. **Always commit `package-lock.json`** (or `pnpm-lock.yaml` / `yarn.lock`) and run **`npm ci`** in CI so every build installs the exact same dependency tree.",
    "A **bundler** starts at your entry file (`main.jsx`), follows every `import`, compiles TypeScript/JSX/CSS, **tree-shakes** unused exports, **code-splits** dynamic `import()` routes, minifies output and adds content hashes (`app.4c1d9e.js`) for safe long-term caching."
  ],
  steps: [
    [
      "Read `package.json` at a glance",
      "Check `type` (`\"module\"` enables ES modules in Node), `scripts` (`dev`, `build`, `test`), `dependencies` and `devDependencies`.",
      "Knowing `scripts` immediately tells you how to start, build and verify any unfamiliar repo."
    ],
    [
      "Separate `dependencies` from `devDependencies`",
      "Runtime packages go in `dependencies`; compilers, test runners and linters go in `devDependencies`.",
      "Note that for client-only SPAs, bundlers still only include what your code actually *imports* — the split matters most for libraries, servers, Docker layers and reader clarity."
    ],
    [
      "Decode semver (`MAJOR.MINOR.PATCH`), `^` and `~`",
      "`MAJOR` signals breaking changes, `MINOR` adds features safely, `PATCH` fixes bugs. `^1.2.3` allows `<2.0.0`; `~1.2.3` allows `<1.3.0`. (Before `1.0.0`, `^0.2.3` locks the minor and only bumps patch!)",
      "That `0.x` caveat trips up many developers during upgrades.",
      [
        ["^1.2.3", "1.x.x (<2.0.0)", "minor + patch"],
        ["~1.2.3", "1.2.x (<1.3.0)", "patch only"],
        ["^0.2.3", "0.2.x (<0.3.0)", "patch only!"]
      ]
    ],
    [
      "Commit the lockfile & use `npm ci` in CI",
      "Commit `package-lock.json`; gitignore `node_modules/`. Use `npm install` locally when updating dependencies, and `npm ci` in CI pipelines.",
      "`npm ci` is faster, stricter and reproducible — it refuses to install if `package.json` and the lockfile disagree."
    ],
    [
      "Understand what a bundler does",
      "Follows `import`s → compiles TS/JSX/CSS → drops unused exports (tree shaking) → splits routes (code splitting) → minifies → hashes filenames.",
      "Turns hundreds of modular source files into a small set of fast, cacheable assets browsers load efficiently."
    ],
    [
      "Never put secrets in browser bundles",
      "Any env var exposed to the client (`VITE_API_KEY`, `NEXT_PUBLIC_*`) is literally baked as plain text into the downloaded JS file.",
      "Keep private keys strictly on the backend server or serverless proxy; treat client env vars as public config only."
    ]
  ],
  detail: {
    gives: "npm, lockfiles and bundlers give reproducible builds, instant script automation, TypeScript/JSX compilation, dead-code removal and hashed cache-busting files.",
    not: "Frontend env prefixes (`VITE_*`, `NEXT_PUBLIC_*`) do not keep secrets hidden — everything shipped to a browser can be read by anyone.",
    cards: {
      4: {
        rows: [
          ["npm install", "Updates lockfile", "Use locally when adding or bumping packages."],
          ["npm ci", "Strict exact match", "Use in CI/CD; fails if lockfile & package.json differ."],
          ["node_modules/", "Generated", "Always in `.gitignore`, never committed."]
        ],
        read: "Reproducible builds save hours of chasing 'works on my laptop, breaks in CI'."
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "Semver ranges at a glance",
      head: ["Written", "Allows", "Does NOT allow"],
      rows: [
        ["`1.4.2`", "Only `1.4.2`", "Any other version"],
        ["`~1.4.2`", "`1.4.2` up to `<1.5.0`", "`1.5.0`, `2.0.0`"],
        ["`^1.4.2`", "`1.4.2` up to `<2.0.0`", "`2.0.0`"],
        ["`^0.4.2`", "`0.4.2` up to `<0.5.0`", "`0.5.0` (0.x minor can break!)"]
      ],
      note: "The lockfile overrides ranges on install, pinning one exact version for every engineer and CI job."
    },
    {
      at: 5,
      title: "What modern bundlers do for you",
      head: ["Step", "Why it matters"],
      rows: [
        ["Module graph", "Traces every `import` starting from entry points"],
        ["Transform", "Compiles TypeScript, JSX, modern JS and CSS"],
        ["Tree shaking", "Drops unused exports from libraries"],
        ["Code splitting", "Emits lazy chunks for routes/modals via `import()`"],
        ["Minification & hashing", "Shrinks bytes and names files `app.4c1d9e.js` for 1-year caching"]
      ],
      note: "In dev mode, tools like **Vite** serve native ES modules directly without bundling everything upfront, which is why startup is instant."
    }
  ],
  more: {
    3: {
      how: "List every top-level installed dependency and its exact resolved version in any npm project.",
      lang: "terminal",
      code: "npm ls --depth=0",
      see: "The exact installed versions resolved from `package-lock.json`."
    },
    5: {
      trade: "Adding a 200 KB library for a 5-line helper inflates every visitor's download and parse time; check bundle impact before installing."
    },
    6: {
      trade: "Even `ignore-scripts` won't save you from malicious *runtime* packages — review maintainer health, downloads and diffs before adding new dependencies."
    }
  },
  staff: [
    "Every dependency is a **recurring tax**: download size, parse time, security patches and upgrade effort. Before running `npm install`, ask what built-in browser/Node API replaces it, who maintains it, and how big its transitive tree is.",
    "Update dependencies **little and often** via automated PRs (Dependabot / Renovate) backed by fast CI tests. Waiting two years turns simple bumps into risky quarter-long migrations.",
    "Enforce **bundle-size budgets** in CI so regressions fail the PR that introduced them, and inspect the bundle treemap whenever a chunk jumps unexpectedly.",
    "Treat **install scripts (`postinstall`)** as arbitrary code execution on developer laptops and CI runners. Audit new packages, restrict lifecycle scripts where possible (`--ignore-scripts` / allowlists) and pin integrity hashes via lockfiles."
  ],
  deeper: {
    titles: [
      "Every package is a long-term cost",
      "Upgrade continuously, not yearly",
      "Enforce bundle budgets in CI",
      "Guard against supply-chain scripts"
    ],
    next: ["page-load", "git-basics", "js-objects-arrays"]
  },
  practice: {
    title: "How teams keep dependencies healthy",
    after: 1,
    points: [
      ["Audit before adding", "Check bundlephobia/size, recent releases, zero-dependency alternatives and license."],
      ["Separate app vs build deps", "Avoid accidentally shipping test tools or heavy Node libraries into client bundles."],
      ["Use `npm ci` + lockfile checks", "Never ship unpinned builds to production."]
    ]
  },
  senior: {
    layers: {
      title: "Common npm & bundler problems",
      head: ["Symptom", "Likely cause", "Fix"],
      rows: [
        ["Works locally, breaks in CI", "Local `node_modules` drifted from lockfile", "Commit lockfile & run `npm ci` in CI"],
        ["Secret found in browser bundle", "Used `VITE_*` / `NEXT_PUBLIC_*` for API key", "Rotate key; move call behind a backend proxy"],
        ["Bundle doubled after 1 PR", "Imported whole library or barrel instead of subpath", "Check bundle report + import/code-split"],
        ["Unexpected breaking bump", "`^0.x` or misbehaving package bumped", "Pin exact version / rely on lockfile + tests"],
        ["`postinstall` vulnerability worry", "Untrusted package executes arbitrary code", "Review new deps + restrict install scripts"],
        ["Stale cached JS after deploy", "Filenames lacked content hashes", "Use hashed filenames + revalidate HTML"]
      ],
      note: "A bundler never protects secrets — if the browser needs to call a keyed API, proxy it through your server."
    },
    groups: [
      [
        "Smart caching pairing",
        [
          ["Hashed assets + revalidated HTML", "Give `app.4c1d9e.js` `Cache-Control: public, max-age=31536000, immutable`, and serve `index.html` with revalidation so new releases appear instantly."]
        ]
      ]
    ],
    measure: [
      "**Initial JS budget:** gzipped/brotli kilobytes per route tracked in CI.",
      "**Audit & outdated report:** regular `npm audit` / Renovate checks with automated test runs.",
      "**Clean install test:** verify `npm ci && npm run build` passes from scratch."
    ],
    code: {
      lang: "bash",
      src: "npm ci && npm run build\n# Clean, reproducible install followed by production bundle output",
      see: "Identical versions from `package-lock.json` and hashed production files under `dist/`."
    },
    add: "Senior engineers view npm and bundlers through cost and risk: every dependency carries security, size and upgrade overhead; lockfiles and `npm ci` guarantee reproducibility; bundle budgets catch bloat in PRs; and browser bundles are strictly public."
  },
  sources: [
    ["npm Docs: `package.json`", "https://docs.npmjs.com/cli/v11/configuring-npm/package-json"],
    ["npm Docs: `npm ci`", "https://docs.npmjs.com/cli/v11/commands/npm-ci"],
    ["Vite Guide: Why Vite & Building for Production", "https://vite.dev/guide/build.html"]
  ],
  code: `{
  "name": "trail-guide",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "vite": "^7.0.0",
    "vitest": "^3.0.0"
  }
}`,
  walk: [
    "`\"private\": true` stops anyone accidentally publishing this app to the public npm registry.",
    "`\"type\": \"module\"` enables standard `import`/`export` syntax in Node scripts.",
    "`scripts` defines short repeatable commands (`npm run dev`, `npm run build`, `npm test`).",
    "`dependencies` holds runtime libraries (`react`); `devDependencies` holds build/test tools (`vite`, `vitest`)."
  ],
  blocks: {
    main: ["json", "minimal React + Vite package.json"],
    intro: "Read the `package.json` manifest first, then compare local vs CI installs and caching output.",
    blocks: [
      "main",
      {
        lang: "bash",
        title: "CI-safe install vs adding a package",
        src: "npm install zod        # adds to dependencies and updates package-lock.json\nnpm install -D eslint  # adds to devDependencies\nnpm ci                 # in CI: clean, exact install from lockfile",
        notes: [
          "`-D` is short for `--save-dev`.",
          "Always commit *both* `package.json` and `package-lock.json` together."
        ]
      },
      {
        lang: "javascript",
        title: "why client env vars are NOT secrets",
        src: "// In Vite, anything prefixed with VITE_ is embedded publicly in the built JS!\nconst apiBase = 'https://api.trails.example'; // safe (public URL)\n// const stripeSecret = 'sk_live_...';        // NEVER put secret keys in frontend code\nconsole.log('Public config only:', apiBase);",
        out: "Public config only: https://api.trails.example",
        notes: [
          "Always keep secret keys on your backend server and expose only public URLs or publishable keys to the browser."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "range", label: "Semver range", options: ["^1.2.3", "~1.2.3", "1.2.3", "^0.2.3"] },
      { id: "cand", label: "New version released", options: ["1.2.4", "1.3.0", "2.0.0", "0.2.4", "0.3.0"] }
    ],
    run: v => {
      const rules = {
        "^1.2.3": x => x === "1.2.4" || x === "1.3.0",
        "~1.2.3": x => x === "1.2.4",
        "1.2.3": () => false,
        "^0.2.3": x => x === "0.2.4"
      };
      const ok = rules[v.range](v.cand);
      return `Does <code>${esc(v.range)}</code> match <b>${esc(v.cand)}</b>? <b>${ok ? "Yes — allowed" : "No — blocked"}</b>.${v.range === "^0.2.3" && v.cand === "0.3.0" ? "<br>Note: before <code>1.0.0</code>, <code>^</code> locks the minor version because minor bumps can break!" : ""}`;
    }
  },
  exercises: [
    [
      "Pick `npm install` vs `npm ci`",
      "Your GitLab/GitHub CI build should fail if someone edited `package.json` without updating `package-lock.json`. Which command do you put in CI?",
      "Which command strictly verifies the lockfile?",
      "`npm ci` — it installs exact pinned versions and fails immediately if the lockfile is out of sync."
    ],
    [
      "Spot the secret leak",
      "A teammate puts `VITE_STRIPE_SECRET_KEY=sk_live_123` in `.env` and reads it inside a React component. Is it hidden from users?",
      "Remember where the React component actually executes.",
      "No! Vite replaces it inline into the public JS bundle sent to every browser. Rotate the key and move Stripe calls to the server."
    ],
    [
      "Compare `^2.1.0` vs `~2.1.0`",
      "Does `~2.1.0` allow `2.2.0`? Does `^2.1.0`?",
      "Tilde = patch; caret = minor + patch (for `>=1.0.0`).",
      "`~2.1.0` does **not** allow `2.2.0` (only `2.1.x`). `^2.1.0` **does** allow `2.2.0` (anything `<3.0.0`)."
    ]
  ],
  myths: [
    ["`node_modules/` should be committed so deploys are faster.", "Never commit it — commit the tiny lockfile and run `npm ci` in CI."],
    ["`VITE_*` or `NEXT_PUBLIC_*` env vars stay secret on the browser.", "They are plain strings baked into the public JS bundle anyone can view."],
    ["`^0.4.2` allows `0.5.0`.", "Before `1.0.0`, `^` treats minor bumps as potentially breaking, so `^0.4.2` only allows `0.4.x`."],
    ["`npm install` and `npm ci` are identical.", "`npm install` can modify the lockfile; `npm ci` wipes `node_modules` and enforces the exact lockfile."],
    ["Bundlers automatically remove secrets and unused CommonJS code.", "Secrets remain plain text, and tree shaking works reliably only on static ES modules."],
    ["Adding a tiny package has zero ongoing cost.", "Every dependency adds maintenance, transitive sub-dependencies and supply-chain exposure."]
  ],
  mistakes: [
    "Adding `node_modules/` to git instead of `.gitignore`.",
    "Putting private API secrets inside frontend env vars.",
    "Using `npm install` instead of `npm ci` in CI pipelines.",
    "Installing a large utility library for one trivial function."
  ],
  say: "Node runs JavaScript outside the browser, and npm installs packages listed in package.json. Runtime libraries go in dependencies while build and test tools go in devDependencies. Versions use major.minor.patch: caret allows minor and patch updates for 1.0 and up, while tilde allows only patch updates. I always commit the lockfile and run npm ci in CI for reproducible builds. A bundler follows imports, transforms files, tree-shakes unused code and splits chunks — and because browser bundles are public, secrets never belong there.",
  follow: [
    "In production I treat every dependency as an ongoing security, size and upgrade cost, updating frequently via automated PRs rather than giant yearly upgrades. I track bundle-size budgets in CI, emit hashed asset names for long-term caching while revalidating HTML, and watch out for untrusted install scripts.",
    ["Why commit `package-lock.json`?", "It pins exact versions and hashes for the entire dependency tree so every developer and CI run builds identical code."],
    ["What does `^0.5.2` allow?", "Only `0.5.x` (`<0.6.0`). For pre-1.0 versions, caret locks the minor version."],
    ["Why do bundlers add content hashes like `app.4c1d9e.js`?", "So files can be cached forever (`immutable`); a new build gets a new filename, while HTML revalidates to reference it."],
    ["What is a supply-chain risk in npm?", "A compromised package or malicious `postinstall` script running arbitrary code on dev machines, CI or in users' browsers."]
  ],
  check: [
    ["Difference between `dependencies` and `devDependencies`?", "`dependencies` are required to run the app; `devDependencies` are only for building, linting and testing."],
    ["Why must secret keys never go in `VITE_*` / `NEXT_PUBLIC_*`?", "Client env vars are baked directly into public JavaScript bundles sent to every user's browser."]
  ],
  quiz: [
    ["Which command should CI run to match the lockfile exactly?", "`npm ci`."],
    ["For `^1.2.3`, what is the highest minor version bump allowed?", "Anything strictly below `2.0.0` (e.g. `1.9.9`)."],
    ["What is tree shaking?", "A bundler removing unused ES module exports from the final output."],
    ["Should `node_modules/` be committed to Git?", "No — gitignore it and commit the lockfile instead."]
  ],
  keys: [
    "`dependencies` = runtime; `devDependencies` = build/test/lint.",
    "Semver `MAJOR.MINOR.PATCH`: `^` allows minor+patch (`>=1.0`), `~` patch only.",
    "Commit the lockfile; use `npm ci` in CI; never commit `node_modules/`.",
    "Bundlers compile, tree-shake, code-split and hash — and all client code is public."
  ],
  moreKeys: [
    "Every dependency adds bundle, security and upgrade cost — add sparingly and update often.",
    "Never put private secrets in frontend environment variables."
  ],
  rule: "Pin everything with a lockfile, ship only what the browser needs, and keep every secret off the client.",
  portal: {
    good: [
      "`dependencies` are needed to run the app. `devDependencies` are needed only to build and test it.",
      "Versions are major.minor.patch. For 1.0.0 and above, `^` allows minor and patch updates; `~` allows patch updates.",
      "The lockfile gives everyone the same versions. Use `npm ci` in CI to install exactly those.",
      "A bundler can split code, so a page loads only what it needs.",
      "Anything bundled for the browser is public, so never put secrets there."
    ],
    code: {
      lang: "json",
      tags: ["npm", "node", "bundlers", "versions"],
      src: "{\n  \"name\": \"trail-guide\",\n  \"private\": true,\n  \"type\": \"module\",\n  \"scripts\": {\n    \"dev\": \"vite\",\n    \"build\": \"vite build\",\n    \"test\": \"vitest run\"\n  },\n  \"dependencies\": {\n    \"react\": \"^19.0.0\",\n    \"react-dom\": \"^19.0.0\"\n  },\n  \"devDependencies\": {\n    \"vite\": \"^7.0.0\",\n    \"vitest\": \"^3.0.0\"\n  }\n}"
    }
  }
});
