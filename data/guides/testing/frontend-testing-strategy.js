registerGuide("frontend-testing-strategy", {
  id: "frontend-testing-strategy",
  track: "testing",
  order: 2,
  level: "Medium",
  title: "A testing strategy for a frontend: pyramid, trophy and what to test where",
  concepts: ["testing", "architecture", "devops", "quality"],
  goal: "You will be able to design a **complete frontend testing strategy** — comparing the **Testing Pyramid vs Testing Trophy**, allocating exact checks across **Static (TS/ESLint), Unit, Integration (RTL+MSW), Contract, Visual, A11y, and E2E (Playwright)**, and balancing **CI speed, cost, and production confidence**!",
  expects: "Classic senior frontend strategy question! Interviewers listen for **why the Testing Trophy puts the biggest investment in Integration tests** (frontend value lives in wiring DOM + state + network!), **how Static analysis forms the zero-cost base**, **keeping E2E lean (5–15 critical journeys!)**, and **PR vs nightly CI pipelines**!",
  ask: [
    "Compare the **Testing Pyramid** and the **Testing Trophy** — which fits modern frontends better?",
    "Design a **full CI testing strategy** for a medium/large React or Next.js app.",
    "Which tests run on **every PR** vs **before/after deploy**?"
  ],
  words: [
    ["Testing Pyramid", "Classic model (Mike Cohn): wide base of **unit tests**, fewer service/integration tests, tiny peak of **E2E tests**."],
    ["Testing Trophy", "Kent C. Dodds' frontend model: **Static** base → small **Unit** → **thickest Integration** → thin **E2E** peak!"],
    ["Static analysis", "TypeScript, ESLint, Stylelint, Prettier, dep checks — **catches bugs before code even runs** (`0 ms` flake!)."],
    ["Ice-cream cone anti-pattern", "**Upside-down pyramid:** tons of slow brittle E2E tests, few unit/integration tests → 45-min flaky CI nightmare!"],
    ["Integration test (UI)", "Renders real feature/page tree with **MSW** faking HTTP — tests components, state, routing, validation, & error UI *together*!"],
    ["Contract test", "Verifies frontend API assumptions match backend responses (**OpenAPI/Zod/Pact**) — beats slow full-stack E2E!"],
    ["Visual regression", "Screenshot diffs (Playwright/Chromatic) catching broken CSS/overlap/overflow that **DOM assertions completely miss**!"],
    ["Smoke test (post-deploy)", "2–5 tiny real-browser checks hitting staging/prod right after deploy verifying login/checkout didn't die in real config!"],
    ["PR vs Nightly split", "Fast deterministic tests (`< 8 min`) gate **every PR**; heavy cross-browser/visual/load suites run **nightly or sharded**!"],
    ["Sharding & affected runs", "Running **only tests affected** by the PR diff + splitting Playwright across parallel CI runners (`--shard=1/4`)."],
    ["Ephemeral preview env", "Spinning up a dedicated preview URL per PR so E2E/QA checks run against exact isolated code."],
    ["Shift-left + Shift-right", "**Shift-left:** catch bugs early (TS/unit/PR). **Shift-right:** catch real-world surprises with **RUM, synthetic probes & error monitoring**!"]
  ],
  like: [
    "Layered home security: locks, motion sensors, cameras, and neighborhood watch",
    "Never spend your entire budget on one giant slow moat while leaving windows unlocked!",
    [
      ["Static (`TS` / `ESLint`)", "Solid **door frames** — impossible to build the wrong shape in the first place."],
      ["Integration (`RTL` + `MSW`)", "Testing that the **alarm triggers when the door opens** (**highest confidence per dollar!**)."],
      ["E2E (`Playwright`)", "A quick **walk around the block** verifying the real gate, keys, and lights work together!"]
    ]
  ],
  flow: [
    "**Base — Static (`0 flake`):** TypeScript strict, ESLint (+ `jsx-a11y`), Stylelint on **every PR**",
    "**Unit (fast pure logic):** pricing, date/i18n helpers, reducers, validators, URL parsers",
    "**Integration (BIGGEST slice!):** **RTL + MSW** covering loading, empty, validation, `4xx`/`5xx`, and keyboard flows",
    "**Specialized layers:** **Contract** (OpenAPI/Zod), **A11y** (`axe`), **Visual** (Storybook/Playwright key screens)",
    "**Peak — E2E (`5–15` flows!) + Post-deploy smoke:** real Playwright auth/checkout + **RUM / Sentry** (shift-right!)"
  ],
  who: ["Trophy > Pyramid", "Static base (`TS`)", "Integration thickest", "5–15 E2E peak", "No ice-cream cone"],
  read: "Follow the **Testing Trophy** for frontends: **Static** catches typos for free, **Integration (RTL + MSW)** buys the most confidence per minute, and **lean sharded E2E** proves critical real-browser journeys!",
  explain: [
    "The classic **Testing Pyramid** came from backend/service architectures with lots of isolated business algorithms. Modern frontends are different: most real bugs live in the **glue between components, hooks, forms, routers, CSS, and HTTP calls** — not inside a single isolated helper! That's why the **Testing Trophy** fits frontends so well: **Static** (strict TS + ESLint) wipes out typos and null bugs instantly; **Unit** stays focused on tricky pure logic; **Integration** (`React Testing Library + MSW`) carries the **thickest weight**; and **E2E** (`Playwright`) covers a thin, high-value peak of real journeys!",
    "**Watch out for the Ice-Cream Cone anti-pattern:** teams skip integration tests, build 400 slow E2E tests, and end up with a **45-minute flaky CI suite** everybody merges past! Flip it around: run **fast PR checks in `< 8 min`** (Static + Unit + affected Integration + core sharded E2E), and push **heavy cross-browser/visual matrix runs** to nightly or targeted labels.",
    "**Remember two blind spots code tests never cover alone:** **(1)** **API drift** (solved by OpenAPI/Zod **contract tests**) and **broken CSS/layout** (solved by **visual regression snapshots**). **(2)** Real production configs, CDNs, and devices — always close the loop (**shift-right**) with **post-deploy smoke checks, RUM Core Web Vitals, and error monitoring**!"
  ],
  steps: [
    [
      "Build an ironclad **Static base** first (cheapest layer!)",
      "TypeScript **`strict: true`**, ESLint (hooks + `jsx-a11y` + no-raw-`innerHTML`), Stylelint, and `knip` dead-code checks.",
      "Zero flake, instant IDE feedback, eliminates whole classes of bugs before tests run."
    ],
    [
      "Reserve **Unit tests** for genuinely tricky **pure logic**",
      "Pricing/discounts, URL parsers, date/timezone helpers, state-machine reducers, sorting, and validators.",
      "Ultra-fast feedback on dense branching math — **don't** unit-test trivial passthrough wrappers!"
    ],
    [
      "Invest **heaviest in Integration tests** (`RTL` + `MSW`)",
      "Render full feature trees with real providers/router, mocking **only HTTP via MSW** — cover happy path, loading, empty, validation, and `401`/`500` errors!",
      "Highest **confidence-to-runtime ratio** in frontend engineering."
    ],
    [
      "Cover **blind spots** with **Contract, A11y & Visual checks**",
      "Schema/OpenAPI contract checks stop backend drift; **`axe`** catches obvious a11y bugs; key **Playwright/Chromatic** screenshots catch overlapping/clipped CSS.",
      "Stops the classic *'all 300 unit tests passed, yet Buy Now is off-screen!'* failure."
    ],
    [
      "Keep **E2E lean (`5–15` critical journeys)** & sharded",
      "Login, search→PDP→cart→checkout, core CRUD create/edit/delete, critical permissions. Run **sharded (`--shard=1/4`)** in Playwright with zero `sleep()`s!",
      "Catches real browser, cookie, CORS, SSR, and bundle issues without turning CI into an ice-cream cone."
    ],
    [
      "Split **PR gate vs Nightly** + close the loop **post-deploy**",
      "PR (`< 8 min`): Static + affected Unit/Integration + core Chromium E2E. Nightly: Firefox/Safari matrix + full visual/a11y. Post-deploy: 3-minute **smoke test + RUM/Sentry**!",
      "Fast developer velocity *and* full multi-browser confidence."
    ]
  ],
  detail: {
    gives: "Sub-8-minute PR gates, high confidence against real UI/API/CSS breaks, and zero ice-cream-cone flake sprawl.",
    not: "No single test layer replaces the others — a balanced **portfolio** beats 100% of any one type!"
  },
  tables: [
    {
      at: 2,
      title: "Testing Pyramid vs Testing Trophy vs Ice-Cream Cone",
      head: ["Model", "Biggest slice", "Typical speed", "Frontend verdict"],
      rows: [
        ["**Testing Pyramid**", "Unit tests", "Very fast", "Great for dense backend/math apps"],
        ["**Testing Trophy ✅**", "**Integration (`RTL` + `MSW`)**", "Fast (`< 5m`)", "**Best fit for modern React/web UIs!**"],
        ["**Ice-Cream Cone ❌**", "Slow E2E + manual QA", "`30–60 min`, flaky!", "**Anti-pattern — invert immediately!**"]
      ],
      note: "Always pair the Trophy with **lean Contract + Visual + A11y** checks to cover DOM-assertion blind spots!"
    }
  ],
  more: {
    6: {
      how: "Compare a clean **PR vs Nightly CI test budget** keeping PR wait times snappy:",
      lang: "js",
      code: "const CI_PLAN = {\n  pr: ['typecheck', 'lint', 'unit-affected', 'integration-msw', 'e2e-chromium-core-sharded'],\n  nightly: ['e2e-firefox-webkit', 'visual-full', 'axe-full-matrix', 'lighthouse-ci'],\n  postDeploy: ['smoke-prod-readonly', 'rum-canary-alerts']\n};\nconsole.log('PR gates:', CI_PLAN.pr.length, '| nightly:', CI_PLAN.nightly.length, '| postDeploy:', CI_PLAN.postDeploy.length);",
      out: "PR gates: 5 | nightly: 4 | postDeploy: 2",
      see: "Every test runs **where its cost-to-signal ratio fits best** — fast PRs without sacrificing deep coverage!",
      trade: "On high-risk checkout PRs, run the **full visual + WebKit check** via a targeted CI label!"
    }
  },
  staff: [
    "**Don't test the same behavior 3 times!** If a thorough Playwright E2E verifies full checkout coupon flow *and* unit tests cover edge-case coupon math, you don't need 10 duplicate brittle wrappers testing mocks in between.",
    "**Design for testability from Day 1:** separate **pure domain helpers** (easy unit tests!) from **thin UI adapters**, and inject deterministic clocks/IDs!",
    "**Affected-test execution in monorepos (Nx / Turborepo):** running *all* 4,000 tests on a 1-line docs PR kills velocity — run only **impacted packages** on PRs, full suite on `main`!",
    "**Never skip shift-right:** staged rollouts, **synthetic canary checks**, **Sentry error monitoring**, and **RUM Core Web Vitals** catch real-world ISP/device bugs no CI box ever sees!"
  ],
  deeper: {
    titles: [
      "**Testing Trophy** vs Pyramid vs Ice-Cream Cone",
      "Splitting **PR gate (`< 8m`)** vs **Nightly** vs **Post-deploy smoke**",
      "Covering blind spots: **Contract**, **Visual**, and **A11y** checks",
      "Shift-left (TS/CI) + **Shift-right (RUM/Sentry/canaries)**"
    ],
    next: ["test-what", "rtl-jest-vitest-behaviour", "contract-tests-visual-regression"]
  },
  practice: {
    title: "Frontend test portfolio",
    after: 1,
    points: [
      ["Static base", "Strict **TS + ESLint (`jsx-a11y`)** catches typos & hooks for `0` flake."],
      ["Thickest middle", "**RTL + MSW integration** for UI + state + error flows; Unit for dense pure math."],
      ["Thin peak + shift-right", "`5–15` sharded **Playwright E2E**, Contract/Visual/A11y, + **RUM/canaries**!"]
    ]
  },
  senior: {
    layers: {
      title: "Complete CI testing matrix",
      head: ["Layer", "Tooling", "Runs when"],
      rows: [
        ["Static", "TypeScript `strict`, ESLint, `jsx-a11y`", "Every PR (`< 1m`)"],
        ["Unit", "Vitest / Jest", "Every PR (`< 1m`)"],
        ["Integration", "React Testing Library + **MSW**", "Every PR (`2–4m`)"],
        ["Contract / A11y / Visual", "OpenAPI/Zod, `axe`, Chromatic/Playwright", "PR (key) + Nightly (full)"],
        ["E2E & Smoke", "Playwright (`--shard`) + prod read-only", "PR (core) + Post-deploy"]
      ],
      note: "Keep total **PR CI under ~8 minutes** or developers batch giant risky PRs to avoid waiting!"
    },
    groups: [
      [
        "Non-obvious CSS blind spot",
        [
          ["Passing RTL tests ≠ unbroken page", "jsdom has **no real CSS layout engine** — a button with `display: none` via CSS class or overlapping z-index can **still pass** jsdom tests! Verify critical flows in **Playwright + Visual diffs**."]
        ]
      ]
    ],
    measure: [
      "**Track:** PR CI p95 duration (`< 8m`), flake rate (`< 1%`), escaped prod bugs categorized by *'missing layer'*, and E2E runtime."
    ],
    code: {
      lang: "text",
      src: "        [ E2E ]            5-15 critical journeys (Playwright)\n    [ Integration ]        MOST UI tests (RTL + MSW)\n       [ Unit ]            dense pure logic (Vitest)\n      [ Static ]           TS strict + ESLint + jsx-a11y",
      see: "The **Testing Trophy** — maximum real-world confidence per minute of CI!"
    },
    add: "Senior engineers favor the **Testing Trophy** (Static base → Unit math → **thickest Integration via RTL+MSW** → lean sharded E2E), warn against the **Ice-Cream Cone anti-pattern**, flag **jsdom's no-layout blind spot**, split **PR (`< 8m`) vs Nightly vs Post-deploy**, and close the loop with **Contract/Visual/A11y + Shift-right RUM**."
  },
  sources: [
    ["Kent C. Dodds: The Testing Trophy and Testing Classifications", "https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications"],
    ["Playwright Docs: Sharding & CI Best Practices", "https://playwright.dev/docs/test-sharding"],
    ["Martin Fowler: The Practical Test Pyramid", "https://martinfowler.com/articles/practical-test-pyramid.html"]
  ],
  code: `// Simple PR test-time budget planner to prevent Ice-Cream Cone creep!
function auditSuite(counts) {
  const estMinutes =
    counts.unit * 0.001 +
    counts.integration * 0.015 +
    counts.e2e * 0.35;
  const coneRisk = counts.e2e > counts.integration;
  return { estMinutes: Number(estMinutes.toFixed(1)), coneRisk };
}

console.log("Trophy:", auditSuite({ unit: 120, integration: 180, e2e: 10 }));
console.log("Ice-cream cone:", auditSuite({ unit: 10, integration: 15, e2e: 120 }));`,
  walk: [
    "Healthy **Trophy** (`120` unit, `180` integration, `10` E2E) finishes in **`~6.3` minutes** unsharded (`< 2 min` sharded!).",
    "Classic **Ice-Cream Cone** (`120` E2E, `15` integration) balloons past **`42` minutes** with rampant flake!",
    "Pair the Trophy with **TypeScript `strict`**, **OpenAPI contract checks**, and **visual diffs** for layout blind spots.",
    "Remember **jsdom does not compute real CSS layout** — only real Playwright browsers catch CSS overlap/clipping!"
  ],
  blocks: {
    main: ["js", "Trophy vs Ice-Cream Cone CI runtime audit"],
    intro: "Compare the **classic root-cause question** to run during every frontend postmortem:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Postmortem test-layer triage",
        src: "Wrong API field name?   -> Static / Contract test (OpenAPI/Zod)\nBad discount rounding?  -> Unit test\nMissing error banner?   -> Integration test (RTL + MSW 500)\nClipped mobile button?  -> Visual regression / Playwright\nBroken OAuth redirect?  -> Core E2E / post-deploy smoke",
        notes: [
          "Always place the new test at the **lowest layer that truly catches that bug class**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "e2e", label: "Number of E2E tests", min: 5, max: 150, value: 12 },
      { id: "integration", label: "Number of RTL+MSW integration tests", min: 10, max: 300, value: 160 }
    ],
    run: v => {
      const mins = (v.integration * 0.015 + v.e2e * 0.35).toFixed(1);
      const isCone = v.e2e > v.integration * 0.4;
      return isCone
        ? `<b style='color:#f87171'>ICE-CREAM CONE (~${mins}m unsharded)!</b> Too many slow E2E tests — push flows down into <b>RTL + MSW integration</b>!`
        : `<b style='color:#4ade80'>HEALTHY TROPHY (~${mins}m unsharded)!</b> Fast PR feedback, strong integration core, lean Playwright peak!`;
    }
  },
  exercises: [
    [
      "Why does the **Testing Trophy** usually fit React apps better than the classic **Testing Pyramid**?",
      "Where do most real frontend bugs actually hide?",
      "Wiring & state!",
      "Most UI bugs happen in the **integration** between components, state, forms, routing, and network calls — not inside isolated 5-line pure helpers!"
    ],
    [
      "What is the **Ice-Cream Cone anti-pattern**?",
      "Draw the shape upside down.",
      "Too much E2E!",
      "Hundreds of **slow, flaky E2E tests** and almost no unit/integration tests — leading to 45-min CI suites nobody trusts!"
    ],
    [
      "A mobile checkout button gets hidden off-screen by `overflow: hidden` — yet all 250 RTL tests pass. Why?",
      "Does jsdom run a real browser CSS engine?",
      "No layout engine.",
      "**jsdom doesn't compute real CSS layout or pixel overlap!** You need **Playwright** and **visual regression snapshots** for layout safety."
    ]
  ],
  myths: [
    ["Replace all unit and integration tests with Playwright E2E.", "False — creates a slow, flaky **Ice-Cream Cone** that slows every PR down!"],
    ["Integration tests in jsdom catch broken CSS layouts.", "False — jsdom lacks real layout/rendering; pair with **Playwright / Visual regression**!"],
    ["Skip TypeScript if you write lots of unit tests.", "False — **Static analysis (`TS`)** is the cheapest, zero-flake base layer!"],
    ["Run the entire 40-minute cross-browser matrix on every single PR commit.", "False — keep **PR gate `< 8 min`** (sharded + affected); run full cross-browser **nightly**!"],
    ["Once CI is green, monitoring in production doesn't matter.", "False — **shift-right** (RUM, synthetic smoke, error alerts) catches real devices/networks CI never sees!"]
  ],
  mistakes: [
    "No clear distinction between fast PR gates and heavy nightly cross-browser runs.",
    "Testing the same trivial feature redundantly across unit, integration, AND E2E.",
    "Forgetting OpenAPI/contract tests (backend silently renames a field, mocks stay green!).",
    "Not enforcing Playwright sharding once E2E exceeds ~10 tests."
  ],
  say: "For modern frontends I follow the Testing Trophy rather than the classic Pyramid because most real UI bugs live in the wiring between components, state, forms, and API calls — not isolated helper functions. At the base, strict TypeScript and ESLint including jsx-a11y catch whole classes of bugs instantly with zero flake. Above that, fast unit tests cover dense pure logic like pricing, parsers, and reducers. The thickest layer is integration testing with React Testing Library and MSW mocking only the network boundary — covering loading, empty, validation, and error states. To catch jsdom's blind spots, I add lightweight contract tests against OpenAPI or Zod schemas so mocks can't drift from the real backend, axe checks for accessibility, and visual regression snapshots for CSS layout. At the peak sit just 5 to 15 sharded Playwright E2E journeys for critical flows, keeping PR CI under 8 minutes while running full cross-browser matrices nightly — closed out post-deploy with smoke checks and RUM monitoring.",
  follow: [
    "In postmortems I always route escaped bugs to the lowest layer that would have caught them — that keeps the suite from slowly morphing into an Ice-Cream Cone over time.",
    ["Why keep **PR CI under ~8 minutes**?", "Slow suites encourage engineers to batch giant risky PRs, context-switch away, or merge past red flakes."],
    ["What is **Shift-left** vs **Shift-right** testing?", "**Shift-left** catches bugs *before merge* (TS, ESLint, unit, RTL); **Shift-right** catches real-world issues *after deploy* (canaries, smoke probes, RUM, Sentry)."],
    ["Why pair **MSW** with **contract tests**?", "Hand-written MSW mocks can silently stay green after the backend renames a field — **contract/schema tests** catch that drift immediately!"],
    ["What fixes a **slow 20-minute Playwright suite**?", "**Push non-critical permutations down to RTL+MSW**, run **Playwright `--shard=1/4`**, and reuse authenticated `storageState`!"]
  ],
  check: [
    ["In the **Testing Trophy**, which layer holds the **thickest investment** for React apps?", "**Integration tests** (`React Testing Library` + `MSW`)!"],
    ["What anti-pattern happens when a team writes **mostly slow E2E tests** and few unit/integration tests?", "The **Ice-Cream Cone** anti-pattern!"]
  ],
  quiz: [
    ["Which layer is the **cheapest, zero-flake base** of the Testing Trophy?", "**Static analysis** (`TypeScript strict`, `ESLint`, `jsx-a11y`)."],
    ["Why can't **jsdom / RTL tests** catch an overlapping CSS z-index bug?", "jsdom has **no real CSS layout/rendering engine** — pair with **Playwright / Visual regression**!"],
    ["How should you speed up a growing **Playwright** suite in CI?", "**Shard** across parallel workers (`--shard=1/4`), reuse auth `storageState`, keep E2E strictly to **5–15 core flows**."],
    ["What keeps **MSW mocks** from drifting silently out of sync with the real backend?", "**Contract / OpenAPI / Zod schema tests**!"]
  ],
  keys: [
    "**Testing Trophy > Pyramid:** **Static** base → Unit math → **thickest Integration (RTL+MSW)** → lean **E2E (5–15 flows)**.",
    "**Avoid Ice-Cream Cone:** push permutations down to RTL+MSW; **shard** Playwright.",
    "**Close blind spots:** **Contract** (API drift), **Visual** (CSS layout), **A11y** (`axe` + keyboard).",
    "**Fast loop:** PR gate **`< 8 min`** | Nightly cross-browser | **Post-deploy smoke + RUM**!"
  ],
  moreKeys: [
    "Use affected-package execution (Nx/Turborepo) in monorepos.",
    "During every postmortem, add the regression test at the **lowest catching layer**."
  ],
  rule: "Put static checks at the base, most confidence in integration, only vital journeys in E2E, and real metrics in production.",
  portal: {
    good: [
      "**Testing Trophy:** Static (`TS strict`, ESLint) → Unit (pure logic) → **thickest Integration (`RTL`+`MSW`)** → `5–15` sharded Playwright E2E.",
      "Close blind spots with **Contract, Visual & A11y** checks; keep PR `< 8m`, full matrix nightly, + **shift-right RUM/smoke**."
    ],
    code: {
      lang: "text",
      tags: ["testing", "architecture", "devops"],
      src: "[E2E 5-15] -> [Integration RTL+MSW (MOST)] -> [Unit] -> [Static TS/ESLint]"
    }
  }
});
