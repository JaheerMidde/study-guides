registerGuide("gitlab-ci-mfe-pipeline", {
  id: "gitlab-ci-mfe-pipeline",
  track: "js",
  order: 35,
  level: "Hard",
  title: "Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository",
  concepts: ["ci", "gitlab-ci", "micro-frontends", "architecture"],
  goal: "You will be able to **architect a complete, fast, trustworthy GitLab CI pipeline for a micro-frontend (MFE) monorepo** — using **`rules: changes:`** (affected-only builds), **DAG `needs:`** (no stage-wall bottlenecks), **content-hashed caching** (`npm ci` + build cache), **sharded Playwright + contract tests**, **SonarQube + security gates**, **atomic versioned deployments**, and **fast rollback**.",
  expects: "This capstone Hard/Staff tooling question synthesizes every prior CI/testing topic into one clean architecture. Interviewers want to see **speed** (skip unaffected MFEs, DAG parallelism, tight caching, sharding), **trustworthiness** (lockfiles, deterministic builds, contract checks, zero flaky gates, Sonar wait), and **safe delivery** (immutable artifacts, preview envs, atomic manifest swap, instant rollback).",
  ask: [
    "How do you avoid rebuilding & retesting all 10 micro-frontends when a PR only changes `mfe-cart`?",
    "Why is a DAG (`needs:`) dramatically faster than classic strict GitLab stages?",
    "How do you verify `mfe-cart` won't break the `app-shell` host before deploying to production?",
    "How do you build once, promote safely, and roll back a broken micro-frontend in under 60 seconds?"
  ],
  words: [
    ["Micro-frontend (MFE)", "Independently buildable, deployable slice of a web app (e.g. `shell`, `catalog`, `cart`, `checkout`) composed together at runtime."],
    ["Affected-only (`rules: changes:`)", "Running lint/test/build **only** for the MFE(s) touched by the MR — plus **shared packages** (triggering dependents!)."],
    ["DAG (`needs:`)", "Directed Acyclic Graph: lets `e2e-cart` start the instant `build-cart` finishes instead of waiting for unrelated `build-catalog`!"],
    ["Child pipeline (`trigger:`)", "Dynamically generated per-MFE pipeline keeping the root `.gitlab-ci.yml` tiny, readable and independently parallel."],
    ["Shared dependency fan-out", "Changing `packages/ui-kit` affects **every** MFE that imports it — CI must detect transitive dependents, not just direct folder diffs!"],
    ["Immutable artifact / content hash", "Build outputs (`cart.a8f31c.js`) uploaded once under a unique version/SHA — never rebuilt between staging and prod!"],
    ["Atomic manifest / import-map swap", "Deploying by flipping a tiny JSON pointer (`cart -> /cdn/cart/v142/`) so users get a consistent version instantaneously (and rollback = flip back to `v141`!)."],
    ["Contract test", "Verifying shared boundaries between host `shell` and remote MFE (shared React/Router versions, exposed module exports, props/event shapes)."],
    ["`interruptible: true`", "GitLab flag that auto-cancels obsolete pipelines when a developer pushes a new commit to the same MR — massive runner savings!"],
    ["Preview environment", "Temporary URL per MR serving *that branch's* remote MFE pointed at staging shell/backends for quick visual review."],
    ["`resource_group`", "GitLab lock preventing two deployments to the same environment (`prod-manifest`) from racing and overwriting each other."],
    ["Build once, promote everywhere", "Compiling the exact artifact in CI once, verifying it in preview/staging, then promoting **that identical artifact** to prod."]
  ],
  like: [
    "An airport terminal with independent gates instead of one single-file line",
    "This makes the whole MFE pipeline architecture click immediately.",
    [
      ["Strict stages (slow)", "Every passenger waits for *all 10 planes* to finish boarding before *any* plane can taxi."],
      ["DAG (`needs:`) + `rules: changes:`", "If only Gate B (`mfe-cart`) changed, **only Gate B** boards, passes security, and takes off!"],
      ["Changing `packages/ui-kit`", "That's the runway/fuel truck — every plane depending on it gets re-checked."],
      ["Atomic manifest swap & rollback", "Flipping the departure board from `cart-v141` → `cart-v142` (and back in 10 seconds if anything looks wrong!)."]
    ]
  ],
  flow: [
    "Install & cache once (`npm ci`, `interruptible: true`)",
    "Affected detection (`rules: changes:` + shared pkg fan-out)",
    "Parallel DAG fan-out: lint, typecheck, unit+lcov, build (per MFE)",
    "Verify: contract checks, SonarQube gate, sharded Playwright E2E, SCA",
    "Build once -> preview env -> atomic manifest swap prod (10s rollback)"
  ],
  who: ["DAG `needs:`", "affected-only", "contract tests", "immutable CDN", "instant rollback"],
  read: "A trustworthy MFE pipeline **skips unaffected work safely**, runs checks in a **parallel DAG**, tests **host-remote contracts**, **builds once**, and deploys via an **atomic pointer flip** so rollback takes seconds.",
  explain: [
    "Naive monorepo pipelines run `lint → test → build → e2e → deploy` sequentially for all 10 micro-frontends on every commit — turning a 4-minute MR into a 35-minute queue. Fix **speed** with three moves: (1) **`interruptible: true`** so new pushes cancel stale runs; (2) **affected-only selection** (`rules: changes:` / Nx / Turborepo graph — critically fanning out whenever a *shared package* like `packages/ui-kit` or root `package-lock.json` changes!); (3) **DAG `needs:`** (or dynamic child pipelines) so `e2e-cart` starts the moment `build-cart` ends, never blocked behind unrelated jobs.",
    "Fix **trustworthiness** by layering fast, deterministic checks: strict lockfile (`npm ci`), typecheck + lint + unit tests exporting **`lcov.info`**, **host↔remote contract tests** (verifying shared singletons like React versions and remote export signatures), **SonarQube blocking New Code gate**, **SCA/secret scanning**, and **sharded Playwright E2E** (pinned image, `blob` merge, `<1%` flake rate) — plus a periodic full `main`/nightly run so transitive surprises never accumulate.",
    "Fix **deployment safety** with **build once, promote everywhere**: upload content-hashed bundles to CDN under an immutable version folder, smoke-test on a preview/staging shell, then update the **runtime manifest / import map atomically** inside a GitLab **`resource_group`** (serialized prod deploys). Rollback = flipping the manifest pointer back to the previous immutable version in **< 60 seconds**!"
  ],
  steps: [
    [
      "Fast baseline: `interruptible: true`, `npm ci` & keyed cache",
      "Cancel superseded MR pipelines automatically (`default: interruptible: true`), lock dependencies with `npm ci --prefer-offline`, and key caches on `package-lock.json` hash (plus `node`/Turbo/Nx build cache).",
      "On a 20-MR/day team, `interruptible: true` alone often saves **30–40%** of CI minutes!"
    ],
    [
      "Detect affected MFEs (+ transitive shared-package fan-out!)",
      "Use `rules: changes:` (or a dependency-graph tool like Nx/Turborepo/pnpm `--filter`) so touching `apps/mfe-cart/**` skips `mfe-catalog`, while touching `packages/ui-kit/**` or root `package-lock.json` automatically triggers **all dependents**.",
      "Also keep a scheduled **nightly full-matrix run** on `main` to catch subtle integration drift."
    ],
    [
      "Break stage walls with DAG `needs:` (or child pipelines)",
      "Wire each MFE's `unit`, `typecheck`, `lint`, `build`, `sonar`, `e2e` jobs with explicit **`needs:`** rather than forcing everyone to wait on the slowest unrelated stage.",
      "For 8+ MFEs, generate **dynamic child pipelines** per affected MFE to keep root `.gitlab-ci.yml` tiny and readable."
    ],
    [
      "Verify boundaries: contract tests, Sonar, SCA & sharded E2E",
      "Run: (1) shared-dependency & remote-export **contract checks** (confirming `shell` + `mfe-cart` agree on React version & API exports); (2) **Vitest `lcov` → SonarQube** (`qualitygate.wait=true`); (3) **SCA + secret scanning**; (4) **sharded Playwright** (`blob` merge, `when: always`) testing the changed MFE mounted inside the real shell!",
      "Keep blocking MR gates fast (< 8–10 min p95) and non-flaky."
    ],
    [
      "Build once -> immutable CDN artifacts + preview env",
      "Compile production bundles **once** with content hashes (`/cdn/mfe-cart/v142/remoteEntry.a8f31c.js`). Deploy the MR branch to an ephemeral **preview URL** (overriding just *one* remote URL in the staging shell via query param/cookie/import-map!).",
      "Never re-run `vite build` separately for staging vs prod — you must ship the **exact bytes you tested**!"
    ],
    [
      "Atomic deploy, `resource_group` & instant rollback",
      "Serialize prod manifest updates with **`resource_group: prod-manifest`** so two parallel merges can't overwrite each other. Flip the JSON manifest/import-map atomically (`v141 → v142`) with a short cache TTL on the manifest (`max-age=30` / CDN purge) and long immutable caching on bundles (`max-age=31536000, immutable`).",
      "Run post-deploy synthetic smoke test; if error rate/LCP spikes, **roll back in < 60 s** by pointing the manifest back to `v141` — zero rebuild required!"
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Strict stages vs DAG pipeline",
      boxes: {
        bCart: ["build-cart", 0, 0],
        bSlow: ["build-search (slow)", 0, 2],
        uCart: ["unit-cart", 1, 0],
        eCart: ["e2e-cart", 2, 0],
        up: ["upload /v142/", 3, 0],
        map: ["flip import-map", 4, 0]
      },
      arrows: [["bCart", "eCart"], ["uCart", "eCart"], ["eCart", "up"], ["up", "map"]],
      frames: [
        {
          caption: "Strict stages force `e2e-cart` to wait for `build-search` even though cart does not depend on search.",
          on: ["bCart", "bSlow", "eCart"],
          hide: ["uCart", "up", "map"]
        },
        {
          caption: "Adding `needs: [build-cart, unit-cart]` turns the pipeline into a DAG. `e2e-cart` starts the second cart's own jobs finish.",
          on: ["bCart", "uCart", "eCart"],
          hide: ["bSlow", "up", "map"]
        },
        {
          caption: "When `packages/ui-kit` changes, affected-only rules fan out to every MFE that imports it — never skipping transitive consumers.",
          on: ["bCart", "bSlow"],
          hide: ["uCart", "eCart", "up", "map"]
        },
        {
          caption: "After tests pass, CI uploads the exact tested `dist/` bundle to an immutable versioned CDN path (`/cdn/mfe-cart/v142/`).",
          on: ["eCart", "up"],
          hide: ["bSlow", "map"]
        },
        {
          caption: "Deploy updates the import-map pointer inside a `resource_group` so two deploys cannot overwrite each other. Rollback flips it back to `v141`.",
          on: ["up", "map"]
        }
      ]
    },
    gives: "Sub-10-minute MR feedback, strong cross-MFE safety, zero surprise runtime breaks and 60-second immutable rollbacks.",
    not: "Affected-only CI is **not** a substitute for integration testing — always mount the changed MFE against the real shell (or pinned contract) and run nightly full verification!"
  },
  tables: [
    {
      at: 3,
      title: "MFE GitLab CI pipeline stages & budgets",
      head: ["Phase", "Jobs (parallel DAG)", "Target budget", "Blocking?"],
      rows: [
        ["**1. Checks**", "Lint, `tsc --noEmit`, contract check, secret scan", "`1–2 min`", "Yes"],
        ["**2. Test + Build**", "Vitest (+ `lcov`), `vite build` (affected MFEs)", "`2–3 min`", "Yes"],
        ["**3. Quality + Security**", "SonarQube (`wait=true`), SCA (npm audit/Trivy)", "`1–2 min`", "Yes (New Code / High+)"],
        ["**4. E2E**", "Sharded Playwright (`blob` merge, `when: always`)", "`3–4 min`", "Yes (smoke/affected)"],
        ["**5. Deploy**", "Upload immutable assets -> atomic manifest swap + smoke", "`1–2 min`", "Yes (`resource_group`)"]
      ],
      note: "With DAG `needs:`, phases 2–4 overlap across MFEs — total MR critical path stays **~6–9 min** instead of **35 min**!"
    }
  ],
  more: {
    2: {
      how: "Compare naive sequential MFE CI vs affected-only DAG parallelism:",
      lang: "js",
      code: "const mfes = 8;\nconst seqMin = mfes * (1 + 2 + 2 + 4); // lint+unit+build+e2e per MFE serialized\nconst dagAffectedMin = 1 + 2.5 + 3.5 + 1; // install + parallel unit/build + sharded e2e + gate\nconsole.log(`Naive: ${seqMin} min | Affected DAG: ${dagAffectedMin} min (${(seqMin/dagAffectedMin).toFixed(1)}x faster!)`);",
      out: "Naive: 72 min | Affected DAG: 8 min (9.0x faster!)",
      see: "Combining affected-only selection + DAG parallelism + sharding turns a **72-minute** nightmare into an **8-minute** pipeline!"
    }
  },
  staff: [
    "Include **shared-package dependency graphs** explicitly: changing `packages/design-system`, `tsconfig.base.json`, or root `package-lock.json` **must** trigger downstream MFEs — silent stale caches are the #1 monorepo CI bug.",
    "Track **pipeline health metrics** like a product: p50/p95 MR wall-clock time, flake rate (`<1%`), deploy lead time, rollback MTTR (`<60s`) and wasted CI minutes.",
    "Separate **immutable bundle caching** (`Cache-Control: public, max-age=31536000, immutable`) from the **tiny mutable manifest/import-map** (`max-age=30` or instant CDN invalidation) — otherwise rollbacks fail for cached users!",
    "Pair **atomic deploy** with **observability & canarying** (10% → 100% traffic split or cookie/header preview) so bad MFE releases are caught automatically before hitting all shoppers."
  ],
  deeper: {
    titles: [
      "Dynamic GitLab child pipelines for 15+ micro-frontends",
      "Host ↔ remote contract testing (Module Federation / import maps)",
      "Safe CDN caching headers for immutable bundles vs runtime manifest",
      "Automated post-deploy smoke test & instant rollback job"
    ],
    next: ["playwright-gitlab-ci", "sonarqube-quality-gates-security", "vitest-sonarqube-coverage", "vite-dev-works-build-breaks"]
  },
  practice: {
    title: "Whiteboard checklist for designing MFE CI",
    after: 1,
    points: [
      ["Speed", "`interruptible: true`, keyed cache, affected-only (+ shared fan-out), DAG `needs:`, sharded E2E."],
      ["Trust", "`npm ci`, contract tests, `lcov` -> Sonar (`wait=true`), SCA + secret scan, non-flaky E2E."],
      ["Safety", "Build once -> immutable CDN -> `resource_group` atomic manifest flip -> <60s rollback."]
    ]
  },
  senior: {
    layers: {
      title: "Complete MFE GitLab CI architecture",
      head: ["Concern", "Design choice"],
      rows: [
        ["Cancellation", "`default: interruptible: true` kills superseded MR runs"],
        ["Selection", "`rules: changes:` + transitive fan-out when `packages/*` or lockfile changes"],
        ["Topology", "DAG `needs:` (or dynamic child pipelines) per MFE"],
        ["Quality gates", "Lint/tsc + contract test + Vitest (`lcov`) -> Sonar (`wait=true`) + SCA + secret scan"],
        ["E2E", "Sharded Playwright (`blob` merge, `when: always`), pinned image, `<1%` flake"],
        ["Deploy/Rollback", "Build once -> immutable hashed CDN -> `resource_group` atomic manifest swap (`v142 <-> v141`)"]
      ],
      note: "The golden invariant: **you deploy the exact compiled bytes that passed staging/preview** — never rebuild on `prod`!"
    },
    groups: [
      [
        "Rollback time math",
        [
          ["Rebuild rollback vs manifest flip", "Rebuilding prod takes **8–15 min** (and fails if npm is down!). Flipping the manifest pointer back to immutable `v141` takes **~15 seconds**."]
        ]
      ]
    ],
    measure: [
      "**Pipeline SLOs:** p95 MR feedback `< 10 min`, flake rate `< 1%`, rollback MTTR `< 60 s`."
    ],
    code: {
      lang: "js",
      src: "const naive = 8 * 9, dag = 8;\nconsole.log('Speedup:', (naive / dag).toFixed(1) + 'x', '| 72 min ->', dag, 'min');",
      see: "`Speedup: 9.0x | 72 min -> 8 min` — affected-only + DAG + sharding pays back immediately."
    },
    add: "Senior/Staff engineers connect **every layer into one coherent design**: runner efficiency (`interruptible`, caching, affected-only with shared-package fan-out, DAG `needs:`), strict trustworthiness (contract tests, Sonar `wait=true`, SCA, secret scan, non-flaky sharded Playwright), and **safe delivery** (build once, immutable CDN bundles, `resource_group` atomic manifest swap, `<60s` rollback)."
  },
  scenario: {
    title: "a 35-minute pipeline for a one-line cart fix",
    text: [
      "Ten micro-frontends live in one monorepo. A developer changes one typo in `apps/mfe-cart`, pushes, and GitLab CI rebuilds and tests all ten apps in strict stages: `lint -> unit -> build -> e2e -> deploy`.",
      "Total wait: 35 minutes. Worse, when a teammate edits `packages/ui-kit`, nobody re-tested the nine other apps that depend on it — and a broken production release takes 20 minutes to roll back because it has to rebuild."
    ],
    code: {
      lang: "yaml",
      src: "stages: [lint, unit, build, e2e, deploy]\n\n# Problem 1: every app runs even when only mfe-cart changed\n# Problem 2: e2e-cart waits for ALL 10 builds to finish\n# Problem 3: deploy-prod rebuilds instead of promoting the tested artifact"
    },
    asks: [
      "How do you select only affected MFEs without missing shared-package changes?",
      "Why does `needs:` cut wall-clock time dramatically compared to strict stages?",
      "How do you promote once and roll back a bad release in under a minute?"
    ]
  },
  prereqs: ["monorepos", "playwright-gitlab-ci", "mfe-independent-deploys-canaries"],
  edge: [
    {
      q: "How do you stop two simultaneous merges from clobbering the shared import map?",
      a: "Give the manifest-flip job a GitLab `resource_group` (for example `resource_group: prod-manifest`). GitLab guarantees only one job in that group runs at a time across pipelines."
    },
    {
      q: "Should `rules: changes:` alone handle a shared package five levels deep?",
      a: "No, manually listing deep dependencies drifts quickly. For more than a handful of packages, generate the affected list with Nx or Turborepo (or a small graph walk) and pass it into a dynamic child pipeline."
    },
    {
      q: "Why must the CDN cache headers differ between bundles and the import map?",
      a: "Versioned JS/CSS files never change, so cache them for a year with `immutable`. The import map pointer changes on every deploy and rollback, so give it a short TTL (`max-age=30, must-revalidate`) or users stay stuck on the old version."
    },
    {
      q: "What stops an old merge-request push from wasting runners?",
      a: "`default: { interruptible: true }` combined with GitLab's auto-cancel redundant pipelines setting. A new commit cancels the superseded MR pipeline automatically."
    },
    {
      q: "If every MR runs only affected apps, how do you catch subtle cross-MFE breakage?",
      a: "Run contract tests between host and remote on every MR (checking shared singleton versions and exported signatures), plus a scheduled nightly pipeline that builds and tests everything."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["GitLab Docs: Start jobs earlier with `needs`", "https://docs.gitlab.com/ci/yaml/needs/"],
    ["GitLab Docs: `rules:changes` & Downstream/Child Pipelines", "https://docs.gitlab.com/ci/pipelines/downstream_pipelines/"],
    ["GitLab Docs: `resource_group` (Preventing Concurrent Deploys)", "https://docs.gitlab.com/ci/resource_groups/"]
  ],
  code: `# .gitlab-ci.yml — fast, trustworthy MFE pipeline pattern
default:
  image: node:22-alpine
  interruptible: true # auto-cancel stale MR pipelines!
  cache:
    key:
      files: [package-lock.json]
    paths: [.npm/]

stages: [check, test, deploy]

.mfe-cart-changes: &cart-changes
  changes:
    - apps/mfe-cart/**/*
    - packages/ui-kit/**/*     # transitive shared-package fan-out!
    - package-lock.json

build-cart:
  stage: check
  rules: [*cart-changes]
  script:
    - npm ci --cache .npm --prefer-offline
    - npm run build --workspace=mfe-cart
  artifacts:
    expire_in: 1 day
    paths: [apps/mfe-cart/dist/]

unit-cart:
  stage: test
  rules: [*cart-changes]
  needs: []                    # DAG: runs in parallel with build-cart!
  script:
    - npm ci --cache .npm --prefer-offline
    - npm run test:coverage --workspace=mfe-cart
  artifacts:
    expire_in: 1 day
    paths: [apps/mfe-cart/coverage/lcov.info]

deploy-cart-prod:
  stage: deploy
  resource_group: prod-manifest # prevents concurrent manifest clobbering!
  needs: [build-cart, unit-cart] # immutable artifact from build-cart (never rebuilds!)
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      <<: *cart-changes
  script:
    - ./scripts/upload-immutable.sh apps/mfe-cart/dist/ "$CI_COMMIT_SHORT_SHA"
    - ./scripts/flip-manifest.sh mfe-cart "$CI_COMMIT_SHORT_SHA"`,
  walk: [
    "`default: interruptible: true` cancels outdated MR pipelines immediately on new pushes, saving huge runner spend.",
    "`*cart-changes` triggers on `apps/mfe-cart/**` **AND** shared `packages/ui-kit/**` / `package-lock.json` so transitive changes are never missed.",
    "`unit-cart` has `needs: []` (DAG) so tests run in parallel with `build-cart` instead of stalling behind stage walls.",
    "`deploy-cart-prod` uses `resource_group: prod-manifest` and promotes the **exact immutable artifact** built earlier via an atomic manifest flip (`<60s` rollback!)."
  ],
  blocks: {
    main: ["yaml", "Affected-only DAG MFE GitLab CI skeleton"],
    intro: "Compare caching rules for bundles vs the mutable runtime manifest:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "CDN cache headers required for instant rollback",
        src: "/cdn/mfe-cart/v142/main.a8f31c.js  -> Cache-Control: public, max-age=31536000, immutable\n/cdn/import-map.json                -> Cache-Control: public, max-age=30, must-revalidate",
        notes: [
          "Bundles are cached **forever** (safe because SHA changes); the tiny import-map manifest expires fast so flipping `v142 → v141` takes effect immediately!"
        ]
      },
      {
        lang: "js",
        title: "finding all transitively affected MFEs from changed files",
        src: "function affectedApps(deps, changedPackages) {\n  const reverse = {};\n  for (const [pkg, list] of Object.entries(deps)) {\n    for (const d of list) (reverse[d] ||= []).push(pkg);\n  }\n  const seen = new Set(changedPackages);\n  const queue = [...changedPackages];\n  while (queue.length) {\n    const cur = queue.shift();\n    for (const parent of reverse[cur] || []) {\n      if (!seen.has(parent)) { seen.add(parent); queue.push(parent); }\n    }\n  }\n  return [...seen].filter((p) => p.startsWith('mfe-')).sort();\n}\n\nconst deps = {\n  'mfe-cart': ['ui-kit', 'pricing'],\n  'mfe-search': ['ui-kit'],\n  'mfe-profile': ['auth'],\n  'pricing': ['money'],\n};\nconsole.log('ui-kit changed:', affectedApps(deps, ['ui-kit']));\nconsole.log('money changed :', affectedApps(deps, ['money']));",
        out: "ui-kit changed: [ 'mfe-cart', 'mfe-search' ]\nmoney changed : [ 'mfe-cart' ]",
        notes: [
          "Walking the reverse dependency graph catches indirect consumers (`money -> pricing -> mfe-cart`) that hand-written `changes:` globs often miss.",
          "In real repos, let Nx or Turborepo compute this graph from `package.json` workspaces."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "totalMfes", label: "Total MFEs in monorepo", min: 2, max: 16, value: 8 },
      { id: "affected", label: "MFEs affected by this MR", min: 1, max: 16, value: 1 }
    ],
    run: v => {
      const aff = Math.min(v.affected, v.totalMfes);
      const naiveMin = v.totalMfes * 9;
      const smartMin = 1 + 2.5 + 3.5 + (aff > 4 ? 3 : 1);
      return `Naive sequential pipeline: <b>${naiveMin} min</b><br>
        Affected-only DAG + sharding (${aff}/${v.totalMfes} MFEs): <b>${smartMin.toFixed(1)} min</b> — <b>${(naiveMin / smartMin).toFixed(1)}× faster</b>!`;
    }
  },
  exercises: [
    [
      "Catch the silent monorepo bug",
      "`apps/mfe-cart` only watches `apps/mfe-cart/**/*`. A PR breaks a button prop in `packages/ui-kit`. What happens?",
      "Transitive dependency fan-out.",
      "Cart's CI is completely skipped, merges green, and breaks in production! Always include shared packages & root lockfiles in change triggers."
    ],
    [
      "Prevent concurrent manifest overwrites",
      "Both `mfe-cart` and `mfe-search` finish deploying within 1 second and write `import-map.json`. What GitLab keyword prevents a lost update?",
      "Mutual exclusion lock.",
      "`resource_group: prod-manifest` serializes the manifest update jobs cleanly."
    ],
    [
      "Why never rebuild in the `deploy-prod` job?",
      "A team runs `vite build` again inside `deploy-prod`. What risk does that introduce?",
      "Tested bytes vs shipped bytes.",
      "A non-pinned dependency or env diff can produce *different bytes* than what passed staging/E2E — always **build once, promote everywhere**."
    ]
  ],
  myths: [
    ["Running every check for every MFE on every PR is safest.", "It makes CI so slow devs bypass checks or bundle huge risky MRs — use affected-only + shared fan-out + nightly full runs."],
    ["Watching only `apps/mfe-cart/**/*` is enough for `rules: changes:`.", "Changes to shared packages (`packages/ui-kit`, lockfiles) MUST fan out to all dependents."],
    ["GitLab `stages:` already gives maximum parallelism.", "Only **`needs:` (DAG)** breaks cross-stage waits so fast jobs move straight into E2E/deploy."],
    ["Rolling back means reverting Git and running a full production rebuild.", "With immutable CDN artifacts + atomic manifest flip, rollback takes **< 60 seconds**."],
    ["Long cache headers on `import-map.json` make rollbacks faster.", "They **trap** users on the broken version! Keep the manifest TTL short (`max-age=30`) and bundles `immutable`."]
  ],
  mistakes: [
    "Omitting `interruptible: true` (wasting runners on abandoned commits).",
    "Forgetting shared packages & `package-lock.json` inside `rules: changes:`.",
    "Rebuilding JS bundles separately in staging and production jobs.",
    "Omitting `resource_group` on manifest/import-map deploy jobs."
  ],
  say: "I design a micro-frontend GitLab CI pipeline around three goals: speed, trust and safe delivery. For speed, I enable interruptible: true, keyed npm ci caches, affected-only rules that also fan out when shared packages or the lockfile change, DAG needs: instead of strict stage walls, and sharded Playwright — keeping MR feedback under ten minutes. For trust, I run contract checks between the shell and remote, Vitest exporting lcov into a blocking SonarQube New Code gate with qualitygate.wait=true, SCA and secret scanning, plus non-flaky E2E mounted against the real shell. For safe delivery, I build once into immutable hashed CDN bundles, verify in a preview env, and flip the runtime import map atomically inside a resource_group — making rollback under sixty seconds.",
  follow: [
    "I also keep a scheduled nightly full-matrix pipeline across all MFEs so cross-package drift can never hide behind affected-only PR optimization, and monitor p95 pipeline duration, flake rate and rollback MTTR.",
    ["Why is `resource_group` essential on MFE manifest deploys?", "Without it, two simultaneous MFE merges can read/overwrite `import-map.json` and silently revert each other's release."],
    ["How should CDN cache headers differ for bundles vs the manifest?", "Versioned bundles get `max-age=31536000, immutable`; the mutable manifest gets short TTL (`max-age=30`) so rollbacks propagate immediately."],
    ["Why build once and promote everywhere?", "Guarantees the exact compiled bytes that passed staging/preview/E2E are the bytes served in production."],
    ["When should you move from one `.gitlab-ci.yml` to dynamic child pipelines?", "Once 8+ MFEs make the root YAML hard to maintain or hit job limits — generate one clean child pipeline per affected MFE."]
  ],
  check: [
    ["Which GitLab flag auto-cancels stale MR pipelines when a new commit is pushed?", "`interruptible: true`."],
    ["Which GitLab keyword stops two prod manifest deploys from racing?", "`resource_group`."]
  ],
  quiz: [
    ["When must affected-only CI fan out to *all* dependent MFEs?", "Whenever a shared package (e.g. `packages/ui-kit`) or root `package-lock.json` changes."],
    ["How do you roll back a broken MFE in under 60 seconds without rebuilding?", "Flip the runtime manifest / import-map pointer back to the previous immutable version folder."],
    ["Which artifact should get `max-age=31536000, immutable`?", "Content-hashed bundle assets (NOT the mutable `import-map.json` manifest!)."],
    ["How do you get fast MR feedback without sacrificing cross-MFE safety?", "DAG `needs:` + affected-only + contract tests + nightly full-matrix run."]
  ],
  keys: [
    "**Speed:** `interruptible: true`, keyed cache, affected-only (**+ shared fan-out!**), DAG `needs:`.",
    "**Trust:** `npm ci`, contract tests, Sonar (`wait=true`), SCA/secrets, non-flaky sharded Playwright.",
    "**Safe delivery:** build once -> immutable hashed CDN -> **`resource_group`** atomic manifest flip.",
    "**Instant rollback:** short TTL on manifest (`30s`), `immutable` on bundles -> flip back in `<60s`."
  ],
  moreKeys: [
    "Keep a **nightly full-matrix run** alongside affected-only MR pipelines.",
    "Track p95 MR duration, flake rate (`<1%`) and rollback MTTR (`<60s`)."
  ],
  rule: "Skip unaffected work safely, test the contracts in a parallel DAG, build once, and roll back by flipping a pointer.",
  portal: {
    good: [
      "`interruptible: true` + affected-only (w/ shared fan-out) + DAG `needs:` + sharded E2E.",
      "Build once -> immutable CDN bundles + `resource_group` atomic manifest flip (<60s rollback)."
    ],
    code: {
      lang: "yaml",
      tags: ["ci", "gitlab-ci", "micro-frontends", "architecture"],
      src: "deploy-cart-prod:\n  resource_group: prod-manifest\n  needs: [build-cart, unit-cart]\n  script: [./scripts/flip-manifest.sh mfe-cart $CI_COMMIT_SHORT_SHA]"
    }
  }
});
