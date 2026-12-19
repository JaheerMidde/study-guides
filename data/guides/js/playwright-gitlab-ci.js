registerGuide("playwright-gitlab-ci", {
  id: "playwright-gitlab-ci",
  track: "js",
  order: 33,
  level: "Hard",
  title: "Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts",
  concepts: ["testing", "playwright", "gitlab-ci", "devops"],
  goal: "You will be able to run a large Playwright suite **fast, reproducibly and debuggably in GitLab CI** — using **parallel matrix sharding (`parallel: 4`)**, **matching official Docker browser images**, **`blob` report merging** into one unified HTML report, and **lightweight trace artifacts** (`when: always` / `on-first-retry`) with smart expiry.",
  expects: "This Hard CI/CD question checks real-world GitLab CI mastery: why you pin the exact Playwright Docker image tag to `package.json`, how GitLab `parallel: N` maps cleanly to `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`, why HTML reports per shard must become **`blob` reports merged in a downstream job**, and how to control artifact storage costs.",
  ask: [
    "How do you shard Playwright tests across 4 parallel jobs in GitLab CI?",
    "Why do you emit `--reporter=blob` per shard instead of `html` directly?",
    "Why must the Playwright Docker image tag match the `@playwright/test` version in `package-lock.json`?",
    "How do you save trace & report artifacts reliably without blowing up GitLab storage?"
  ],
  words: [
    ["Sharding (`--shard=X/Y`)", "Splitting the test suite evenly across `Y` parallel CI containers — each container runs slice `X` (1-indexed)."],
    ["`parallel: N` (GitLab CI)", "GitLab keyword that spawns `N` identical jobs automatically, injecting `$CI_NODE_INDEX` (`1..N`) and `$CI_NODE_TOTAL` (`N`)."],
    ["`blob` reporter", "Playwright's compact machine-readable shard output (`.zip`) designed specifically to be **merged** across shards into one HTML/JUnit report."],
    ["`playwright merge-reports`", "CLI command combining all `blob-report/*.zip` artifacts into one unified `playwright-report/` HTML view and JUnit summary."],
    ["Official browser image", "`mcr.microsoft.com/playwright:vX.Y.Z-jammy` (or `-noble`) — comes preloaded with matching Chromium/Firefox/WebKit + OS libs."],
    ["Version pinning", "Keeping the Docker image tag **identical** to `@playwright/test` in `package-lock.json` so CI skips downloading 500 MB of browsers every run!"],
    ["`artifacts: when: always`", "GitLab setting ensuring reports/traces are uploaded **even when tests fail** (the exact moment you need them most!)."],
    ["`expire_in`", "Artifact retention TTL (e.g. `7 days` for traces, `3 days` for `blob-report`) to prevent GitLab disk exhaustion."],
    ["`needs:` (DAG)", "GitLab keyword wiring the `merge-reports` job directly to the shard jobs with `when: always` so merge runs even if shard 2 failed."],
    ["`--fully-parallel` / workers", "Controls intra-container parallelism (match container CPU cores, e.g. `workers: 2` on 2-vCPU runners — avoid thrashing!)."],
    ["`CI_NODE_INDEX` / `CI_NODE_TOTAL`", "Built-in GitLab env vars that map 1-to-1 onto Playwright's `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`."],
    ["`cache:` vs `artifacts:`", "`cache` speeds up repeated `npm ci` across pipelines (best-effort); `artifacts` passes guaranteed outputs (`blob-report/`, traces) between jobs in one pipeline."]
  ],
  like: [
    "Four chefs chopping vegetables for one dinner report",
    "Sharding + blob merging makes sense immediately with one kitchen metaphor.",
    [
      ["`parallel: 4` (`--shard=1/4..4/4`)", "Four chefs each chopping 1/4 of the ingredients at the same time — **4× faster**!"],
      ["`blob` reports", "Each chef hands in a tidy labeled prep bowl (not four separate printed menus!)."],
      ["`merge-reports` job", "The head chef pours all 4 bowls together into **one unified HTML report** — even if chef #2 burned a dish (`when: always`)!"],
      ["Pinned Playwright Docker image", "Kitchen already stocked with the exact knives — no waiting 2 minutes for delivery on every meal."]
    ]
  ],
  flow: [
    "Pin `mcr.microsoft.com/playwright:vX.Y.Z-noble` to `package.json`",
    "Run `parallel: 4` with `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`",
    "Emit `blob` reporter + upload `blob-report/` (`when: always`)",
    "Merge job (`needs:` + `when: always`) runs `playwright merge-reports`",
    "Expire traces & blobs cleanly (`expire_in: 7 days`)"
  ],
  who: ["`parallel: 4`", "pinned image", "`blob` → merge", "`when: always`", "`expire_in`"],
  read: "Pin the **exact Playwright Docker image**, shard via **`--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`**, emit **`blob` reports** per shard, and merge them with **`when: always`** so failures stay one click away.",
  explain: [
    "Running Playwright sequentially in one CI job turns a 16-minute suite into a merge-request bottleneck. In **GitLab CI**, `parallel: 4` spawns 4 jobs automatically with `$CI_NODE_INDEX` (`1..4`) and `$CI_NODE_TOTAL` (`4`) — matching Playwright's `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` directly.",
    "Always use Microsoft's **official Playwright Docker image** pinned to the **exact version** of `@playwright/test` in `package-lock.json` (`mcr.microsoft.com/playwright:v1.50.0-noble`). A version mismatch causes Playwright to either fail immediately or re-download browsers slowly on every job. Also cap `workers` to the runner's actual vCPUs so Chrome tabs don't OOM or thrash CPU.",
    "Don't emit 4 separate `html` reports — instead pass **`--reporter=blob`** in each shard job (uploading `blob-report/` with `when: always`), then add a lightweight **`merge-reports`** job with `when: always` that runs **`npx playwright merge-reports --reporter=html ./all-blob-reports`**! Set short `expire_in` windows so trace ZIPs don't fill GitLab storage."
  ],
  steps: [
    [
      "Pin the official Playwright Docker image version",
      "Use `image: mcr.microsoft.com/playwright:vX.Y.Z-noble` matching `@playwright/test` in `package.json` **exactly** (use Dependabot/Renovate regex rules to bump both in one MR!).",
      "Includes Chromium/Firefox/WebKit + system fonts & OS libraries — zero `npx playwright install` download overhead."
    ],
    [
      "Shard across runners with `parallel: N`",
      "Set `parallel: 4` in `.gitlab-ci.yml` and run `npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`.",
      "Note: shard by *spec file* balance — if one mega-spec takes 6 minutes while 10 specs take 30 s, split the mega-spec so all 4 shards finish together!"
    ],
    [
      "Tune `workers` to runner CPU/RAM (avoid thrashing)",
      "A 2-vCPU / 4 GB runner launching 6 Chromium instances will OOM and introduce fake timeout flakes.",
      "Benchmark `workers: 1` vs `2` vs `4` and pin it explicitly in `playwright.config.ts` when `process.env.CI` is true."
    ],
    [
      "Switch CI shard reporter to `blob`",
      "In CI, set `reporter: [['blob']]` (plus `dot`/`list` for logs) so each shard writes a compact `.zip` under `blob-report/`.",
      "Upload `blob-report/` as an artifact with **`when: always`** — otherwise a failing shard hides the very report you need!"
    ],
    [
      "Add a `merge-reports` job with `when: always`",
      "Wire `merge-reports` with `needs: [{ job: 'e2e', artifacts: true }]` and `when: always` so GitLab still merges all 4 shard reports even when shard 2 fails!",
      "Run `npx playwright merge-reports --reporter=html ./blob-report` (and optionally `junit` so GitLab MR widget displays failed tests inline!)."
    ],
    [
      "Manage trace & artifact storage + `fail-fast` tradeoff",
      "Use `trace: 'on-first-retry'` + `screenshot: 'only-on-failure'` + `video: 'off'` (or `'retain-on-failure'`) and `expire_in: 7 days` (`3 days` for raw blobs).",
      "Keep `allow_failure: false` on blocking smoke/E2E gates; put `merge-reports` as a fast final job posting the unified HTML report link."
    ]
  ],
  detail: {
    gives: "Sub-5-minute sharded Playwright CI with one unified HTML report, GitLab JUnit widget integration and zero browser-install bloat.",
    not: "Sharding does **not** fix slow per-test setup or mega-spec imbalance — always keep individual tests fast and split giant spec files."
  },
  tables: [
    {
      at: 4,
      title: "Artifact & retention plan for GitLab CI",
      head: ["Artifact", "Produced by", "`when:`", "`expire_in:`"],
      rows: [
        ["`blob-report/`", "`e2e` shard jobs", "`always`", "`2 days` (intermediate)"],
        ["`playwright-report/` (HTML + traces)", "`merge-reports` job", "`always`", "`1 week` (or `2 weeks` on `main`)"],
        ["`junit.xml` (GitLab Tests tab)", "`merge-reports` job", "`always` (`reports: junit:`)", "`1 week`"]
      ],
      note: "Expiring raw `blob-report/` quickly avoids storing every trace twice!"
    }
  ],
  more: {
    2: {
      how: "Check sharding speed-up with real numbers (including fixed startup overhead):",
      lang: "js",
      code: "const startupSec = 45, testsSec = 480;\nfor (const shards of [1, 2, 4, 8]) {\n  const total = startupSec + testsSec / shards;\n  console.log(`${shards} shard(s) -> ${total.toFixed(0)}s (${(total/60).toFixed(1)} min)`);\n}",
      out: "1 shard(s) -> 525s (8.8 min)\n2 shard(s) -> 285s (4.8 min)\n4 shard(s) -> 165s (2.8 min)\n8 shard(s) -> 105s (1.8 min)",
      see: "Going `1 → 4` shards cuts **8.8 min → 2.8 min**; going `4 → 8` only saves **1 minute** because container startup dominates (diminishing returns!)."
    }
  },
  staff: [
    "Automate **Docker image + `@playwright/test` lockstep bumps** via Renovate/Dependabot custom manager so version drift never breaks CI on Monday morning.",
    "Check **GitLab runner cost vs wall-clock gain**: sharding `4 → 8` wastes CI minutes once container boot + `npm ci` exceeds the test slice itself (Amdahl's law!).",
    "Always pass **both `html` and `junit` reporters** to `merge-reports` so engineers see failing test names directly inside the GitLab MR **Tests** tab — clicking into the full HTML Trace Viewer only when debugging.",
    "Watch **shard skew**: if shard 3 takes 5 min while shards 1/2/4 finish in 1 min, split the heaviest spec file or pass balanced file tags."
  ],
  deeper: {
    titles: [
      "Renovate regex for keeping Playwright image & npm version in sync",
      "Adding GitLab MR `reports: junit:` integration",
      "Eliminating shard skew across unbalanced spec files",
      "Caching `npm` vs pinning Docker image layers"
    ],
    next: ["playwright-flaky-e2e", "gitlab-ci-mfe-pipeline", "testing-basics"]
  },
  practice: {
    title: "GitLab sharding smoke checklist",
    after: 1,
    points: [
      ["Exact image tag", "`mcr.microsoft.com/playwright:vX.Y.Z-noble` matches `package-lock.json`."],
      ["`when: always` on both jobs", "Shards upload `blob-report/`; `merge-reports` runs even after failures."],
      ["JUnit + HTML output", "Unified report in one click + inline MR test failures."]
    ]
  },
  senior: {
    layers: {
      title: "Playwright + GitLab CI blueprint",
      head: ["Concern", "Choice"],
      rows: [
        ["Container", "Pinned `mcr.microsoft.com/playwright:vX.Y.Z-noble` (auto-bumped with npm)"],
        ["Parallelism", "`parallel: 4` + `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` (tuned for Amdahl's law)"],
        ["Reporting", "`blob` per shard -> `merge-reports` (`html` + `junit`)"],
        ["Failure safety", "`when: always` on shard artifacts **and** `merge-reports` job"],
        ["Storage", "`trace: 'on-first-retry'`, short `expire_in` on blobs (`2 days`)"]
      ],
      note: "Forgetting `when: always` on `merge-reports` means the unified HTML report is ONLY built when everything passed — completely useless!"
    },
    groups: [
      [
        "Blob merge command",
        [
          ["One-liner", "`npx playwright merge-reports --reporter=html --reporter=junit ./blob-report`"]
        ]
      ]
    ],
    measure: [
      "**CI metrics:** track median wall-clock time per shard (spot skew!) and `total_ci_minutes = shards × avg_duration`."
    ],
    code: {
      lang: "js",
      src: "const startup = 45, suite = 480;\nconsole.log('4 shards:', ((startup + suite / 4) / 60).toFixed(1), 'min | 8 shards:', ((startup + suite / 8) / 60).toFixed(1), 'min');",
      see: "`4 shards: 2.8 min | 8 shards: 1.8 min` — pick the knee of the cost/speed curve."
    },
    add: "Senior engineers tie the **Playwright Docker tag** tightly to `package-lock.json`, calculate the **Amdahl's-law knee** for shard counts, use **`blob` reports + `when: always` merge**, expose **JUnit inline in GitLab MRs**, and expire duplicate trace storage aggressively."
  },
  sources: [
    ["Playwright Docs: Sharding & `merge-reports`", "https://playwright.dev/docs/test-sharding"],
    ["Playwright Docs: Docker Images", "https://playwright.dev/docs/docker"],
    ["GitLab Docs: `parallel` Keyword & CI Variables", "https://docs.gitlab.com/ci/yaml/#parallel"]
  ],
  code: `# .gitlab-ci.yml — sharded Playwright + blob merge + traces
stages: [test, report]

e2e:
  stage: test
  image: mcr.microsoft.com/playwright:v1.50.0-noble # MUST match @playwright/test
  parallel: 4
  script:
    - npm ci
    - npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL --reporter=blob
  artifacts:
    when: always       # keep blobs/traces even when a test fails!
    expire_in: 2 days
    paths:
      - blob-report/

merge-playwright-reports:
  stage: report
  image: mcr.microsoft.com/playwright:v1.50.0-noble
  needs:
    - job: e2e
      artifacts: true
  when: always         # MUST run even if shard 2 failed!
  script:
    - npx playwright merge-reports --reporter=html ./blob-report
  artifacts:
    when: always
    expire_in: 7 days
    paths:
      - playwright-report/`,
  walk: [
    "Exact Docker image tag (`v1.50.0-noble`) matches `@playwright/test` — zero slow browser downloads in CI.",
    "`parallel: 4` sets `$CI_NODE_INDEX` (`1..4`) and `$CI_NODE_TOTAL` (`4`) automatically for Playwright `--shard`.",
    "`--reporter=blob` emits compact shard ZIPs into `blob-report/`, uploaded with `when: always` and short `2 days` expiry.",
    "`merge-playwright-reports` runs with `when: always` and `needs: [{ job: e2e, artifacts: true }]` so one unified HTML report is always available even when a shard fails!"
  ],
  blocks: {
    main: ["yaml", "GitLab CI sharded Playwright + blob merge"],
    intro: "Also keep CI workers right-sized in `playwright.config.ts` so containers never OOM.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "CI-aware playwright.config.ts reporter & trace",
        src: "export default defineConfig({\n  workers: process.env.CI ? 2 : undefined,\n  retries: process.env.CI ? 1 : 0,\n  reporter: process.env.CI ? [['list'], ['blob']] : [['html']],\n  use: { trace: 'on-first-retry', screenshot: 'only-on-failure' }\n});",
        notes: [
          "Pairing `list` with `blob` gives readable live CI logs *and* a mergeable full trace report."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "shards", label: "GitLab parallel shards", min: 1, max: 12, value: 4 },
      { id: "overhead", label: "Per-job startup + npm ci (sec)", min: 15, max: 120, value: 45 }
    ],
    run: v => {
      const testTotal = 480;
      const wall = v.overhead + testTotal / v.shards;
      const billedMin = (v.shards * wall) / 60;
      return `Wall-clock duration: <b>${(wall / 60).toFixed(1)} min</b> (${wall.toFixed(0)}s)<br>
        Total billed runner minutes: <b>${billedMin.toFixed(1)} min</b>`;
    }
  },
  exercises: [
    [
      "Fix a missing report on failure",
      "A team says 'Our merged Playwright HTML report only appears when all shards pass!'. Which single YAML keyword is missing?",
      "Check both jobs.",
      "`when: always` on the `merge-playwright-reports` job (and on `artifacts:` of the `e2e` job!)."
    ],
    [
      "Why pin the Playwright Docker image tag?",
      "Why not use `mcr.microsoft.com/playwright:latest` in GitLab CI?",
      "Reproducibility & version match.",
      "`:latest` silently updates browser versions, causing unexpected diffs and mismatching `@playwright/test` in `package-lock.json`."
    ],
    [
      "Calculate shard diminishing returns",
      "Tests take 8 min total; container boot + `npm ci` takes 1 min. How fast are 4 shards vs 8 shards?",
      "`overhead + suite / N`.",
      "4 shards = `1 + 2 = 3 min` (4×3 = 12 billed min). 8 shards = `1 + 1 = 2 min` (8×2 = 16 billed min — marginal gain for higher cost!)."
    ]
  ],
  myths: [
    ["Each shard should emit its own `html` report.", "Emit **`blob`** reports per shard and combine them into **one** HTML report via `merge-reports`."],
    ["`mcr.microsoft.com/playwright:latest` is fine for CI.", "Always pin the exact tag matching `@playwright/test` in `package-lock.json`."],
    ["More shards always means cheaper, better CI.", "Fixed startup + `npm ci` overhead causes diminishing returns (Amdahl's law)."],
    ["`when: always` on `artifacts:` automatically runs downstream `merge-reports` on failure.", "You must set **`when: always` on the merge job itself** too!"],
    ["Keeping `trace: 'on'` with no `expire_in` is harmless.", "Traces contain DOM snapshots + images and rapidly exhaust GitLab artifact disk."]
  ],
  mistakes: [
    "Forgetting `when: always` on `merge-playwright-reports` (only merges green runs!).",
    "Using `latest` Docker tag or mismatching `@playwright/test` vs image version.",
    "Cranking `workers` above container vCPU/RAM and causing flaky OOM timeouts.",
    "Setting `expire_in` to forever on heavy `blob-report/` + trace artifacts."
  ],
  say: "In GitLab CI I pin the official Playwright Docker image to the exact version in package-lock.json so builds stay reproducible with zero browser downloads. I shard with parallel: 4 and --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL, sizing the shard count at the knee of the startup-overhead curve. Each shard runs with the blob reporter and uploads blob-report/ using when: always and a short expire_in. A downstream merge-reports job also uses when: always so it merges every shard into one unified HTML report and JUnit summary even when a shard fails — while trace: on-first-retry keeps storage under control.",
  follow: [
    "I pair Renovate or Dependabot rules to bump @playwright/test and the GitLab Docker image tag in the exact same MR, and monitor per-shard wall-clock times to catch skew early.",
    ["Why `blob` instead of `html` on sharded jobs?", "`blob` is Playwright's mergeable archive format; `merge-reports` produces one unified HTML report (and JUnit XML) across all shards."],
    ["What happens if you omit `when: always` on the merge job?", "GitLab skips `merge-reports` whenever any shard fails — losing the report on the exact run you need to debug."],
    ["Difference between `cache:` and `artifacts:` in GitLab?", "`cache:` is best-effort optimization across pipelines (e.g. `.npm`); `artifacts:` reliably passes outputs (`blob-report/`, HTML) between jobs in the same pipeline."],
    ["How do you avoid OOM inside Playwright CI containers?", "Pin `workers` to the container's vCPU/memory limits rather than letting Playwright auto-spawn too many browsers."]
  ],
  check: [
    ["Which GitLab variables feed Playwright's `--shard` flag?", "`$CI_NODE_INDEX/$CI_NODE_TOTAL`."],
    ["Which reporter must shards emit to combine reports cleanly?", "`blob` (merged via `npx playwright merge-reports`)."]
  ],
  quiz: [
    ["Why pin `mcr.microsoft.com/playwright:vX.Y.Z-noble` instead of `:latest`?", "Matches `@playwright/test` exactly, avoids unexpected browser upgrades and skips downloads."],
    ["Why must `when: always` appear on `merge-playwright-reports`?", "So the merged HTML report is still built when a shard fails."],
    ["Which artifact setting prevents GitLab storage bloat?", "`expire_in` (plus `trace: 'on-first-retry'`)."],
    ["What causes diminishing returns when going from 4 shards to 16?", "Fixed per-job startup + `npm ci` overhead (Amdahl's law)."]
  ],
  keys: [
    "Pin **`mcr.microsoft.com/playwright:vX.Y.Z-noble`** to `@playwright/test` in lockstep.",
    "Use **`parallel: N`** + **`--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`** tuned for startup overhead.",
    "Emit **`blob`** per shard -> **`merge-reports`** with **`when: always`** on both artifacts and merge job.",
    "Use **`trace: 'on-first-retry'`** + short **`expire_in`** (2d blobs, 7d HTML)."
  ],
  moreKeys: [
    "Add `--reporter=junit` to `merge-reports` for inline GitLab MR failure summaries.",
    "Watch shard skew — one bloated spec file can dominate total pipeline time."
  ],
  rule: "Pin the image, shard at the curve's knee, merge `blob` reports with `when: always`, and expire traces.",
  portal: {
    good: [
      "Pin Docker tag to `@playwright/test`; shard with `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`.",
      "Emit `blob` per shard and run `playwright merge-reports` with `when: always` + short `expire_in`."
    ],
    code: {
      lang: "yaml",
      tags: ["testing", "playwright", "gitlab-ci", "devops"],
      src: "npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL --reporter=blob\nnpx playwright merge-reports --reporter=html ./blob-report"
    }
  }
});
