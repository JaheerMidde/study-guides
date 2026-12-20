registerGuide("monorepos", {
  id: "monorepos",
  track: "obs",
  order: 6,
  level: "Hard",
  title: "Monorepos: workspaces, task graphs, remote caching and keeping boundaries clean",
  concepts: ["monorepo", "tooling", "architecture", "ci"],
  goal: "You will be able to explain what a monorepo is, how workspaces connect packages, how a task graph and a cache make builds fast, and how to keep it from becoming one big tangle.",
  expects: "They want reasons and costs, not enthusiasm. Explain what becomes easier (one change across packages), what becomes harder (build time, boundaries, ownership), and how tools such as Turborepo or Nx help.",
  ask: [
    "When would you use a monorepo?",
    "How does Turborepo or Nx make builds faster?",
    "How do you stop packages from depending on everything?",
    "What are the disadvantages?"
  ],
  words: [
    ["Monorepo", "One repository with several projects and packages."],
    ["Polyrepo", "A separate repository for each project."],
    ["Package", "A folder with its own `package.json`, such as `ui` or `web`."],
    ["Workspace", "A package manager feature that links the packages in one repository."],
    ["Dependency graph", "The map of which package uses which."],
    ["Task graph", "The order of tasks, based on that map: build `ui` before `web`."],
    ["Cache", "Stored results, so that the same work is not done twice."],
    ["Remote cache", "A cache shared by all developers and CI."],
    ["Affected", "Packages that changed, plus everything that depends on them."],
    ["Boundary", "A rule about which package may use which."],
    ["Lockfile", "The file with the exact versions of all dependencies."],
    ["CODEOWNERS", "A file that says who must review which folders."]
  ],
  like: [
    "One big kitchen instead of five small ones",
    "Five restaurants share one kitchen. A better sauce reaches everyone at once, and nobody cooks the same stock twice, because there is a shared fridge with labels. But without clear areas and rules, everybody stands in everybody's way.",
    [
      ["The big kitchen", "The monorepo."],
      ["A better sauce for everyone", "One change across all packages."],
      ["The fridge with labels", "The remote cache."],
      ["'Soup before the main course'", "The task graph."],
      ["Areas and rules", "Boundaries and ownership."]
    ]
  ],
  flow: [
    "You change the `ui` package",
    "The tool looks in the graph: who depends on it?",
    "It orders the tasks: first `ui`, then `web` and `admin`",
    "It calculates a key for each task and looks in the cache",
    "It runs only what is new, at the same time where possible"
  ],
  who: ["change", "who is affected", "order", "cached?", "run the rest"],
  read: "The speed comes from doing less, not from doing it faster. Step 4 is where most of the time is saved.",
  explain: [
    "Imagine a design system and three apps in four repositories. To rename a button property, you release the design system, update the version in three places, and make three pull requests. For a while, every app has another version. In a monorepo it is one change: the button and all three apps in one pull request, tested together. That is the main reason for a monorepo.",
    "Workspaces make this work. The package manager links local packages, so `web` can import `@shop/ui` directly from the neighbouring folder. The problem is time. If each change builds and tests everything, CI takes an hour. Tools such as Turborepo and Nx know the graph. They run tasks in the right order and at the same time where possible, and they cache results. For each task they calculate a key from everything that can change the result: the files, the dependencies, the settings. If the key is known, they take the stored result. With a remote cache, your colleague's build from this morning is your cache.",
    "The danger is the missing wall. In separate repositories you cannot simply import a file from another team. In a monorepo it is one line. After two years, everything depends on everything, and each small change affects all projects. So set rules early: apps may use packages, but not other apps. Packages export through a public entry, and a lint rule checks it. Every folder has an owner. A monorepo does not mean one big app, and it does not mean that everything is released together."
  ],
  steps: [
    ["Check the reason", "Do several projects share code and often change together?", "If not, a monorepo brings cost without benefit."],
    ["Set up workspaces", "`apps/*` and `packages/*`, with pnpm, npm or Yarn.", "Local packages are linked, and there is one lockfile."],
    ["Describe the tasks", "Say which tasks need others, and which files they create.", "The tool can order them and run them at the same time."],
    ["Turn on caching", "First on your machine, then shared with CI.", "Unchanged packages cost seconds instead of minutes."],
    ["Protect the boundaries", "Public entries with `exports`, rules for imports, and CODEOWNERS.", "Without rules the graph becomes a tangle, and the cache stops helping."],
    ["Run only what is affected", "In pull requests, test the changed packages and those that depend on them.", "The time depends on the size of the change and not of the repository."]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Workspace task graph and remote cache",
      boxes: {
        ui: ["packages/ui-kit", 0, 1],
        utils: ["packages/utils", 0, 2],
        shop: ["apps/web-shop", 2, 0],
        admin: ["apps/admin", 2, 1],
        cache: ["Remote cache (hash)", 1, 2]
      },
      arrows: [["ui", "shop"], ["ui", "admin"], ["utils", "ui"], ["ui", "cache"], ["utils", "cache"]],
      frames: [
        {
          caption: "One workspace root manages dependencies and links `packages/*` directly into `apps/*` without publishing to npm.",
          on: ["ui", "utils", "shop", "admin"],
          hide: ["cache"]
        },
        {
          caption: "Declaring `dependsOn: [\"^build\"]` tells the runner to build dependencies (`utils` -> `ui-kit`) before building apps that consume them.",
          on: ["utils", "ui", "shop", "admin"],
          hide: ["cache"]
        },
        {
          caption: "Before running a task, the tool hashes its inputs: source files, dependency hashes, lockfile and env vars listed in `env`.",
          on: ["utils", "ui", "cache"],
          hide: ["shop", "admin"]
        },
        {
          caption: "If a teammate or CI already built that exact hash, the tool downloads `dist/` from the remote cache in under a second — a cache hit.",
          on: ["ui", "cache", "shop"],
          hide: ["admin"]
        },
        {
          caption: "Boundary lint rules enforce one-way arrows: apps may import packages, never the reverse, and two apps cannot import each other.",
          on: ["utils", "ui", "shop", "admin"]
        }
      ]
    },
    gives: "Changes across packages in one step, shared tools, and one version of the truth.",
    not: "It doesn't create good architecture. It makes both good and bad structure easier to spread."
  },
  tables: [
    {
      at: 1,
      title: "Monorepo or several repositories?",
      head: ["", "Monorepo", "Several repositories"],
      rows: [
        ["A change across packages", "One pull request", "Release, update and repeat"],
        ["Shared tools and settings", "Once", "Copied and slowly different"],
        ["Time in CI", "Needs a graph and a cache", "Small by itself"],
        ["Access for single teams", "Difficult: everyone sees everything", "Simple"],
        ["Independence", "Needs rules", "Natural"],
        ["Finding code", "One search", "Many places"]
      ],
      note: "Many companies use both: one monorepo for the web, and other repositories for the rest."
    },
    {
      at: 4,
      title: "What belongs in the cache key?",
      head: ["Part", "If it is missing"],
      rows: [
        ["Source files of the package", "Old results after a change"],
        ["Keys of the packages it uses", "`web` ignores a change in `ui`"],
        ["Environment variables that change the result", "A test build with the production address, or the other way round"],
        ["Versions of tools and the lockfile", "Different results after an update"],
        ["The task's settings", "A changed command has no effect"]
      ],
      note: "A wrong cache hit is worse than a slow build, because you release something that nobody built."
    }
  ],
  more: {
    4: {
      how: "How a key decides what must run again:",
      lang: "js",
      code: "const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16);\nconst uses = { ui: [], utils: [], web: ['ui', 'utils'], docs: ['ui'], api: ['utils'] };\nconst key = (name, src) => hash(src[name] + uses[name].map((d) => key(d, src)).join());\nconst before = { ui: 'v1', utils: 'v1', web: 'v1', docs: 'v1', api: 'v1' };\nconst after = { ...before, ui: 'v2' };\nfor (const name of Object.keys(uses)) console.log(name.padEnd(5), key(name, before) === key(name, after) ? 'from cache' : 'run again');",
      out: "ui    run again\nutils from cache\nweb   run again\ndocs  run again\napi   from cache",
      see: "Only `ui` and the packages that use it run again. The key of `web` contains the key of `ui`."
    }
  },
  staff: [
    "Once you're comfortable with the tools, look after the graph: show it regularly, and watch for packages that everything depends on. Each change there runs everything.",
    "Protect the remote cache. Only trusted CI jobs should write to it, because a bad result would be used by everyone.",
    "Plan versions: inside the repository all use the newest code. For packages that you publish, use a tool such as Changesets.",
    "Give someone the job. A monorepo with a hundred developers needs a team that owns tools, CI time and updates."
  ],
  deeper: {
    titles: ["Looking after the graph", "A safe remote cache", "Versions and publishing", "A team for the platform"],
    next: ["bundlers", "shipping-safely", "solid-patterns"]
  },
  practice: {
    title: "Draw your graph",
    after: 2,
    points: [
      ["Boxes", "One for each app and package."],
      ["Arrows", "From the user to the thing it uses."],
      ["Look", "For circles, for apps that use apps, and for one box that everyone points to."]
    ]
  },
  senior: {
    layers: {
      title: "Problems in large monorepos",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Every change runs everything", "A huge `shared` package", "Split it by topic"],
        ["It works locally but not in the Docker image", "A dependency is used but not listed", "pnpm's strict linking, and a lint rule"],
        ["Two copies of React", "Packages list different versions", "Peer dependencies and one version for all"],
        ["The cache never hits", "Output contains the time, or the key contains changing variables", "Make builds repeatable, and limit the variables"],
        ["An update takes months", "All apps must move together", "Automatic code changes, in small steps"]
      ],
      note: "The first row is the most common. 'shared', 'common' and 'utils' attract everything."
    },
    groups: [["Useful rules for boundaries", [
      ["Apps use packages", "Never the other way round, and never another app."],
      ["Public entry only", "`@shop/ui`, not `@shop/ui/src/internal/button`."],
      ["Layers", "Features may use `ui` and `utils`, but `ui` knows nothing about features."]
    ]]],
    measure: ["CI time for a typical pull request (p50 and p95).", "Cache hit rate.", "Average number of affected packages for each change."],
    code: {
      lang: "js",
      src: "const uses = { web: ['ui', 'cart'], cart: ['ui', 'user'], user: ['cart'], ui: [] };\nfunction circle(name, path = []) {\n  if (path.includes(name)) return [...path.slice(path.indexOf(name)), name].join(' -> ');\n  for (const d of uses[name]) { const c = circle(d, [...path, name]); if (c) return c; }\n  return null;\n}\nconsole.log(circle('web'));",
      see: "`cart -> user -> cart`. Circles break the order of tasks. Move the shared part into a third package."
    },
    add: "A strong answer gives the reason (changes across packages), explains graph and cache key, warns about the missing walls, limits CI to affected packages, and names who looks after it."
  },
  scenario: {
    title: "a shared button rename takes four pull requests and breaks one app",
    text: [
      "Your company keeps `ui-kit`, `web-shop`, `admin` and `docs` in four separate repositories. Renaming a single prop means publishing `ui-kit@4.0.0`, opening three upgrade PRs, waiting on three CI runs, and discovering `docs` broke because it still expected the old prop name.",
      "You combine them into one monorepo — and two months later, CI takes 28 minutes because every typo change rebuilds all four apps, and `ui-kit` accidentally started importing from `web-shop`."
    ],
    code: {
      lang: "json",
      src: "{\n  \"tasks\": {\n    \"build\": { \"outputs\": [\"dist/**\"] }\n    // missing dependsOn: [\"^build\"] -> apps build before ui-kit finishes!\n  }\n}"
    },
    asks: [
      "When does a monorepo actually help, and when is a single repo or separate repos simpler?",
      "How does `dependsOn: [\"^build\"]` plus remote caching make builds fast?",
      "How do you stop packages from creating spaghetti cross-imports?"
    ]
  },
  prereqs: ["bundlers", "shipping-safely", "gitlab-ci-mfe-pipeline"],
  edge: [
    {
      q: "A build reads `process.env.API_URL`, and the remote cache serves a staging bundle in production. Why?",
      a: "The build tool only hashes environment variables you explicitly declare (for example `env: [\"API_URL\"]` in `turbo.json`). An undeclared env var change produces the same hash and returns a stale artifact."
    },
    {
      q: "What breaks when every developer shares a writable remote cache key?",
      a: "A poisoned cache entry from an untrusted branch or local machine could affect CI builds. Let only CI write to the shared cache (or separate keys per branch/trust level), while developer machines pull read-only."
    },
    {
      q: "How do you stop `packages/ui-kit` from importing `apps/web-shop/cart`?",
      a: "Enforce module boundaries with ESLint rules (`no-restricted-imports`, `import/no-internal-modules`, or Nx's `@nx/enforce-module-boundaries` tag matrix) and fail CI on violations. Conventions alone erode within weeks."
    },
    {
      q: "Does a monorepo automatically mean faster CI?",
      a: "No! Without affected-only selection, task caching and clean boundaries, a monorepo is *slower* than separate repos because every commit triggers everything."
    },
    {
      q: "Should `CODEOWNERS` still exist in a monorepo?",
      a: "Yes. Assign folder ownership (`packages/ui-kit/ @design-systems`, `apps/web-shop/ @checkout`) so teams keep review control without blocking unrelated PRs."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Turborepo: Caching", "https://turborepo.com/docs/crafting-your-repository/caching"],
    ["pnpm: Workspaces", "https://pnpm.io/workspaces"],
    ["Nx: Enforce module boundaries", "https://nx.dev/docs/features/enforce-module-boundaries"]
  ],
  code: `# The structure
shop/
  apps/web/            # Next.js shop
  apps/admin/          # internal tool
  packages/ui/         # shared components
  packages/config/     # shared settings for TypeScript and ESLint
  pnpm-workspace.yaml  turbo.json  package.json

# pnpm-workspace.yaml
packages: ["apps/*", "packages/*"]

// apps/web/package.json: use the neighbouring package
{
  "name": "@shop/web",
  "scripts": { "build": "next build", "test": "vitest run", "lint": "eslint ." },
  "dependencies": { "@shop/ui": "workspace:*", "next": "^16.0.0" }
}

// packages/ui/package.json: a clear public door
{
  "name": "@shop/ui",
  "type": "module",
  "exports": { ".": "./dist/index.js", "./styles.css": "./dist/styles.css" },
  "sideEffects": ["*.css"],
  "scripts": { "build": "tsup src/index.ts --format esm --dts" },
  "peerDependencies": { "react": "^19.0.0" }
}

// turbo.json: which task needs what, and what it creates
{
  "globalDependencies": ["tsconfig.base.json"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],                     // ^ = first the packages I use
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"],
      "env": ["NEXT_PUBLIC_API_URL"]               // changes the result, so part of the key
    },
    "test": { "dependsOn": ["^build"] },
    "lint": {},
    "dev": { "cache": false, "persistent": true }
  }
}

# In CI for a pull request: only what changed, and what depends on it
pnpm install --frozen-lockfile
pnpm turbo run lint test build --affected`,
  walk: [
    "`apps` are things you release, and `packages` are things they share.",
    "`workspace:*` means: use the version in this repository. There is nothing to publish.",
    "`exports` opens only the public entry. Importing an internal file then fails.",
    "`^build` means that the packages you use are built first. `outputs` says what is stored in the cache.",
    "`env` adds a variable to the key. `--affected` limits the work to the changed part of the graph."
  ],
  blocks: {
    main: ["json", "Workspaces, a public entry and a task graph"],
    intro: "Let a tool protect the boundaries:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "A small check for forbidden imports",
        src: "const layer = { app: 3, feature: 2, ui: 1, utils: 0 };\nconst imports = [\n  ['app/web', 'feature/cart'],\n  ['feature/cart', 'ui/button'],\n  ['ui/button', 'feature/cart'],     // the wrong direction\n  ['app/web', 'app/admin'],          // an app uses another app\n];\nconst type = (p) => p.split('/')[0];\nfor (const [from, to] of imports) {\n  const ok = layer[type(from)] > layer[type(to)];\n  if (!ok) console.log('not allowed:', from, '->', to);\n}",
        out: "not allowed: ui/button -> feature/cart\nnot allowed: app/web -> app/admin",
        notes: ["Real projects use an ESLint rule, such as the Nx module boundaries rule, or dependency-cruiser."]
      },
      {
        lang: "json",
        title: "production turbo.json with safe env inputs and task dependencies",
        src: "{\n  \"$schema\": \"https://turbo.build/schema.json\",\n  \"tasks\": {\n    \"build\": {\n      \"dependsOn\": [\"^build\"],\n      \"inputs\": [\"$TURBO_DEFAULT$\", \".env*\"],\n      \"env\": [\"VITE_API_URL\", \"NODE_ENV\"],\n      \"outputs\": [\"dist/**\", \".next/**\", \"!.next/cache/**\"]\n    },\n    \"test\": {\n      \"dependsOn\": [\"^build\"],\n      \"outputs\": [\"coverage/**\"]\n    },\n    \"typecheck\": {\n      \"dependsOn\": [\"^build\"]\n    },\n    \"lint\": {}\n  }\n}",
        notes: [
          "The `^` in `^build` means 'run `build` in my dependencies first', not just in the current package.",
          "Excluding `.next/cache/**` avoids uploading gigabytes of internal compiler cache into the remote artifact store."
        ]
      },
      {
        lang: "js",
        title: "boundary rule checker (runnable example)",
        src: "const RULES = {\n  app: ['ui', 'util'],\n  ui: ['util'],\n  util: [],\n};\n\nfunction checkImports(edges) {\n  const violations = [];\n  for (const [from, to] of edges) {\n    const allowed = RULES[from.layer] || [];\n    if (!allowed.includes(to.layer)) {\n      violations.push(from.name + ' (' + from.layer + ') cannot import ' + to.name + ' (' + to.layer + ')');\n    }\n  }\n  return violations;\n}\n\nconst edges = [\n  [{ name: 'web-shop', layer: 'app' }, { name: 'ui-kit', layer: 'ui' }],\n  [{ name: 'ui-kit', layer: 'ui' }, { name: 'web-shop', layer: 'app' }],\n  [{ name: 'web-shop', layer: 'app' }, { name: 'admin', layer: 'app' }],\n];\nconsole.log(checkImports(edges));",
        out: "[\n  'ui-kit (ui) cannot import web-shop (app)',\n  'web-shop (app) cannot import admin (app)'\n]",
        notes: [
          "Only downward imports are allowed (`app -> ui -> util`). Sideways app-to-app imports and upward imports fail immediately."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "packages", label: "Packages in the repository", min: 2, max: 60, value: 30 },
      { id: "affected", label: "Affected by a typical change (%)", min: 2, max: 100, value: 15 },
      { id: "min", label: "Minutes for each package", min: 1, max: 10, value: 2 }
    ],
    run: v => {
      const all = v.packages * v.min, some = Math.max(1, Math.round(v.packages * v.affected / 100)) * v.min;
      return `Everything: <b style='color:#f87171'>${all} minutes of work</b>. Only what is affected: <b style='color:${some > all / 2 ? "#facc15" : "#4ade80"}'>${some} minutes</b>. ${v.affected > 50 ? "Most packages depend on each other, so the tool can't help much." : "Good boundaries keep this number small."}`;
    }
  },
  exercises: [
    ["Wrong address", "A build for testing uses the production API address, although the variable is set correctly. The build took one second. What happened?", "Where did the result come from?", "It came from the cache. The variable is not part of the key. Add it to `env` in the task settings."],
    ["Everything runs", "Every small change runs the tests of all 30 packages. What do you look for?", "What do they all use?", "One package that everyone depends on, often `shared`. Split it by topic, so that a change reaches only its real users."],
    ["Give advice", "Two teams have nothing in common except the logo. Should they share a monorepo?", "Do they change together?", "Probably not. Publish the logo as a small package. A monorepo pays off when code is shared and changes together."]
  ],
  myths: [
    ["A monorepo is a monolith.", "It describes where code is stored. Apps can still be released separately."],
    ["You need special tools from the first day.", "Workspaces are enough for a few packages. Add a task tool when CI gets slow."],
    ["Everything must be released together.", "Each app can have its own schedule."],
    ["Caching is always safe.", "Only if the key contains everything that changes the result."],
    ["Sharing more code is always good.", "Shared code connects teams. Share what is stable and really the same."]
  ],
  mistakes: [
    "One large `shared` package.",
    "Importing internal files of another package.",
    "Forgetting environment variables in the cache key.",
    "Letting every developer's machine write to the shared cache."
  ],
  say: "A monorepo is one repository for several apps and packages. I'd choose it when they share code and often change together. Then one pull request can update the button and all apps that use it, tested together. Workspaces link the local packages. The challenge is time, so tools like Turborepo or Nx use the dependency graph. They run tasks in the right order, at the same time where possible, and cache results. The key for a task contains its files, the keys of the packages it uses, the settings and relevant environment variables. If nothing has changed, the result comes from the cache, even from a colleague's build. In pull requests we run only the affected packages. The risk is that the walls disappear. So apps may use packages but not each other, packages have one public entry, a lint rule checks the direction, and CODEOWNERS says who reviews. I'd avoid a big shared package, because then every change affects everything. And I'd say honestly that it needs someone to look after it. If teams share little, separate repositories are simpler.",
  follow: [
    "Name one real cost. An answer with only advantages sounds inexperienced.",
    ["How do you move several repositories into one?", "One at a time, keeping the Git history, with CI running in both places until it works."],
    ["How do you deploy only what has changed?", "Use the same graph: deploy apps that are affected, and keep their releases independent."],
    ["What about very large repositories?", "Partial clones and sparse checkouts in Git, and tools such as Bazel for extreme sizes."],
    ["How do you update a dependency everywhere?", "One version for all, for example with pnpm catalogs, and automatic code changes for large updates."]
  ],
  check: [
    ["What is the main benefit of a monorepo?", "One change can cover several packages and is tested together."],
    ["What does `^build` mean in Turborepo?", "First build the packages that this one depends on."]
  ],
  quiz: [
    ["What does 'affected' mean?", "The changed packages and everything that depends on them."],
    ["What must be in the cache key?", "Everything that can change the result: files, dependencies, settings and environment variables."],
    ["Why are circles in the graph bad?", "There is no valid order for the tasks, and the packages can't be separated."],
    ["How do you stop imports of internal files?", "With `exports` in `package.json` and a lint rule."]
  ],
  keys: [
    "For code that is shared and changes together.",
    "Graph for the order, key for the cache.",
    "Run only what is affected.",
    "Rules, public entries and owners."
  ],
  moreKeys: ["Avoid the big `shared` package.", "A wrong cache hit is worse than a slow build."],
  rule: "Share one kitchen, but mark the areas on the floor.",
  portal: {
    good: [
      "A monorepo makes changes across packages one pull request. Workspaces link local packages.",
      "Turborepo and Nx order tasks by graph, cache by a key (files, dependencies, settings, env), and run only what is affected.",
      "Keep boundaries: apps don't import apps, `exports` as the public door, lint rules, CODEOWNERS, and no giant `shared`."
    ],
    code: { lang: "json", tags: ["monorepo", "ci"], src: "{\n  \"tasks\": {\n    \"build\": { \"dependsOn\": [\"^build\"], \"outputs\": [\"dist/**\"], \"env\": [\"API_URL\"] }\n  }\n}" }
  }
});
