registerGuide("contract-tests-visual-regression", {
  id: "contract-tests-visual-regression",
  track: "testing",
  order: 6,
  level: "Hard",
  title: "Contract tests and visual regression: catching what unit tests miss",
  concepts: ["testing", "api", "css", "devops"],
  goal: "You will be able to close the **two biggest blind spots in frontend test suites** — **API schema drift (Consumer-Driven Contract Tests / OpenAPI + Zod)** and **broken CSS layout/pixels (Visual Regression Testing with Playwright / Chromatic)** — while keeping both **stable, deterministic, and low-noise in CI**!",
  expects: "Senior/Staff frontend quality question! Interviewers listen for **why mocked unit tests miss BOTH backend renames AND CSS overlap bugs**, **how Pact / OpenAPI schema validation replaces brittle end-to-end staging environments**, **fixing visual-diff flake (fonts, animations, clocks, dynamic avatars, pinned OS/Docker container!)**, and **PR screenshot approval workflow**!",
  ask: [
    "What **two big bug classes** slip straight past **green unit & RTL integration tests**?",
    "How do **contract tests** (`OpenAPI` / `Pact`) catch frontend↔backend drift *without* slow E2E?",
    "How do you keep **visual regression tests** from becoming a **noisy flake factory**?"
  ],
  words: [
    ["API drift", "Backend renames `price` → `priceCents` (or changes string → number) — **all MSW-mocked frontend tests stay 100% green while prod crashes!**"],
    ["Contract test", "Verifies **both frontend consumer & backend provider agree** on the exact API request/response shape — fast, no shared staging needed!"],
    ["Schema-first (`OpenAPI` / GraphQL)", "Single shared spec generates **TypeScript types + runtime Zod validators + MSW mock guards** (cheapest contract layer!)."],
    ["Consumer-driven contract (`Pact`)", "Frontend publishes exact **fields it actually reads**; backend CI replays those expectations against real handlers **before merging**!"],
    ["Breaking change check", "Automated diff (`oasdiff` / GraphQL Inspector) flagging removed fields or narrowed enums on **backend PRs**!"],
    ["Visual regression testing", "Taking rendered **pixel screenshots** and diffing against approved baselines to catch **overlap, clipping, alignment, dark mode, & responsive CSS breaks**!"],
    ["Baseline screenshot", "Approved golden image committed/stored in cloud (Chromatic, Percy, Playwright) representing how the UI *should* look."],
    ["Visual flake", "False-positive pixel diffs caused by **font anti-aliasing across macOS vs Linux**, **animations**, **live clocks**, or **random avatars**!"],
    ["Pinned Docker / OS rendering", "Always capturing & comparing screenshots inside the **exact same Linux Docker image** (same fonts, DPR, browser build!)."],
    ["Masking & deterministic data", "Freezing clock (`page.clock`), disabling CSS animations, waiting for `document.fonts.ready`, and **masking dynamic regions** (timestamps, charts, ads)!"],
    ["Component vs Page snapshots", "**Component stories (Storybook + Chromatic)** pinpoint design-system bugs fast; **full-page Playwright** catches layout/sticky/header composition bugs!"],
    ["Approval workflow", "Intentional UI change → reviewer visually approves new baseline diff right in PR (never auto-overwrite baselines blindly!)."]
  ],
  like: [
    "Checking electrical plug shapes AND checking the final painted wall",
    "Testing a lamp alone on a bench never reveals that the wall socket changed shape — or that the lampshade hangs crooked!",
    [
      ["Unit tests with mocks", "Testing the lamp with a **fake plastic plug** — stays green even after the city changes wall outlets!"],
      ["Contract test (`OpenAPI`/`Pact`)", "Both factories **measuring the exact same plug template** on every build (**zero drift!**)."],
      ["Visual regression", "Holding a **before-and-after photo** side-by-side so a crooked header or hidden button jumps right off the screen!"]
    ]
  ],
  flow: [
    "**Blind spot #1 — API drift:** green MSW mocks + renamed backend field → **FIX: OpenAPI/GraphQL codegen + breaking-change CI + `Pact`!**",
    "**Runtime safety net:** parse critical API boundaries with **Zod** (fails loudly in staging/telemetry instead of silent `NaN`!)",
    "**Blind spot #2 — CSS/pixels:** green jsdom tests + broken z-index/overlap → **FIX: Visual regression (Storybook/Chromatic + key Playwright pages)!**",
    "**Kill visual flake:** pin **Linux Docker browser**, freeze **clock/seed**, **disable animations**, wait for **`fonts.ready`**, **mask dynamic bits**, review diffs in PR!"
  ],
  who: ["Stop mock drift", "OpenAPI / Pact", "CSS blind spot", "Pin Docker + fonts", "Freeze + mask"],
  read: "**Contract tests** prove **mocks match the real backend**; **visual regression** proves **CSS didn't silently break the pixels** — make visual checks **deterministic or teams will mute them!**",
  explain: [
    "A test suite with **500 green RTL + MSW tests** still has **two glaring blind spots**: **(1) API Contract Drift** — your frontend mocks return `{ totalPrice: 42 }`, the backend renames it to `{ totalCents: 4200 }`, and **every single frontend & backend test stays green until production crashes!** **(2) Visual / CSS Regressions** — jsdom has no rendering engine, so `overflow: hidden`, broken dark-mode contrast, clipped German labels, or a sticky header covering the Buy button all **pass DOM assertions silently!**",
    "**Stop API drift cheaply first:** if you control both ends, **schema-first (`OpenAPI` / GraphQL / `tRPC`)** generates TypeScript types, MSW mock shapes, and runs **`oasdiff` / breaking-change checks** in backend CI — adding **runtime Zod checks** on critical boundaries. When many independent teams own backend microservices where a shared staging env is flaky, **Consumer-Driven Contract Testing (`Pact`)** has the frontend publish *only the fields it consumes*, and **backend CI verifies those exact contracts before merging!**",
    "**Make Visual Regression rock-solid (zero noise!):** test **design-system components in isolation** (Storybook + Chromatic) plus **a handful of key full-page views** (mobile + desktop + dark mode) in Playwright. The secret to avoiding noisy pixel alerts is **determinism**: capture **strictly inside one pinned Linux Docker container** (never compare macOS font rendering vs Linux CI!), wait for **`document.fonts.ready`**, **disable CSS animations**, **freeze system clock**, seed deterministic mock data, and **mask volatile regions** (charts, maps, timestamps)!"
  ],
  steps: [
    [
      "Pick **Schema-first (`OpenAPI`/`GraphQL`)** or **`Pact`** for contracts",
      "Same org + clean specs → **OpenAPI + codegen + `oasdiff`**. Many independent services/teams → **Pact consumer-driven contracts**.",
      "Catches broken API renames **in seconds on PR** — no brittle shared E2E staging env needed!"
    ],
    [
      "Wire **generated types straight into MSW mocks & Zod**",
      "If backend renames `status` or drops a field, **TypeScript fails your MSW handlers immediately**; Zod catches unexpected prod payloads at the edge.",
      "Closes the gap between mock assumptions and real production traffic."
    ],
    [
      "Enforce **Expand-and-Contract** for backend API changes",
      "Backend adds new field first → frontend migrates → backend deletes old field only after **0 contract consumers remain**!",
      "Independent deploys without lockstep frontend/backend release nights."
    ],
    [
      "Add **Visual Regression** where CSS hurts most",
      "Component variants (buttons, inputs, modals, RTL, dark mode) via **Storybook + Chromatic**; key composed pages (PDP, checkout, nav) via **Playwright `toHaveScreenshot()`**.",
      "Catches overlaps, clipping, missing fonts, and broken responsive grids in seconds."
    ],
    [
      "Eliminate **visual flake** ruthlessly (determinism!)",
      "**Pin OS/Docker image** (same fonts & anti-aliasing!), set **`animations: 'disabled'`**, freeze **clock & seeded MSW data**, wait for **`document.fonts.ready`**, and **`mask`** dynamic boxes.",
      "Stops false-positive diffs from training reviewers to rubber-stamp broken pixels!"
    ],
    [
      "Require **explicit PR diff review** (never auto-approve!)",
      "Reviewer inspects side-by-side before/after diff on intentional UI changes and clicks **Approve** — intentional change becomes the new golden baseline.",
      "Turns visual snapshots into a calm, fast design-review superpower."
    ]
  ],
  detail: {
    gives: "Catches renamed API fields before merge AND catches broken CSS/responsive/dark-mode pixels automatically.",
    not: "Contract tests prove **data shape**, **not** business logic correctness (e.g. wrong tax math still matches `number`!) — keep unit/integration tests too!"
  },
  tables: [
    {
      at: 1,
      title: "Choosing the right API contract approach",
      head: ["Approach", "Best fit", "Cost", "What it catches"],
      rows: [
        ["**TypeScript + `tRPC` / monorepo**", "Single full-stack TS repo", "**Lowest**", "Instant compile-time mismatch"],
        ["**`OpenAPI` / GraphQL codegen + diff**", "Same org, multi-repo APIs", "Low", "Renamed/removed fields, wrong types"],
        ["**`Pact` (consumer-driven)**", "Many independent backend/FE teams", "Medium", "Exact fields/status/headers FE relies on"],
        ["**Runtime `Zod` validation**", "All critical/external APIs", "Low", "Surprise prod shape drift!"]
      ],
      note: "Start with **schema-first codegen + breaking-change CI** — add **Pact** when multi-team API coupling hurts!"
    }
  ],
  more: {
    5: {
      how: "Compare the **Playwright `toHaveScreenshot` config** that eliminates 99% of visual pixel flake:",
      lang: "js",
      code: "const visualConfig = {\n  animations: 'disabled',\n  maxDiffPixelRatio: 0.01,\n  waitForFonts: true,\n  pinnedContainer: 'mcr.microsoft.com/playwright:v1.50.0-noble',\n  maskedSelectors: ['[data-testid=\"live-timestamp\"]', 'iframe.ads'],\n};\nconsole.log('deterministic keys:', Object.keys(visualConfig).length);",
      out: "deterministic keys: 5",
      see: "Pinning the **exact Docker container**, disabling animations, waiting for fonts, and masking live boxes eliminates false-positive noise!",
      trade: "When updating Playwright version, regenerate baselines **once in its own dedicated PR**!"
    }
  },
  staff: [
    "**NEVER generate visual baselines on a MacBook and compare them on Linux CI!** Font smoothing and subpixel anti-aliasing differ completely — **always generate & compare inside the exact same pinned Docker image** (or cloud runner like Chromatic)!",
    "**Don't screenshot 200 full pages!** Full pages churn constantly whenever copy changes; screenshot **Storybook components** broadly + **only 5–10 critical composed layouts** (mobile + desktop + dark + RTL)!",
    "**Pact vs OpenAPI honesty:** don't force heavy Pact Broker infrastructure on a 2-service startup where **OpenAPI codegen + `oasdiff`** gives 95% of the win in 10 minutes!",
    "**Watch `maxDiffPixelRatio`:** setting a giant threshold (`0.15` = 15% of pixels!) hides a completely missing Buy Now button! Keep thresholds tiny (`<= 0.01`) and fix flake with **determinism**, not loose thresholds!"
  ],
  deeper: {
    titles: [
      "**OpenAPI/GraphQL codegen** vs **Pact consumer-driven contracts**",
      "Why **macOS vs Linux font rendering** ruins visual baselines",
      "Fixing visual flake: **Docker pin, `fonts.ready`, clock freeze, masking**",
      "Component snapshots (Chromatic) vs Full-page snapshots (Playwright)"
    ],
    next: ["mock-network-msw", "frontend-testing-strategy", "accessibility-testing-ci-axe"]
  },
  practice: {
    title: "Closing the 2 blind spots",
    after: 1,
    points: [
      ["Stop API drift", "**OpenAPI/GraphQL codegen + `oasdiff`** (+ **Zod** edge check, **Pact** across many teams)."],
      ["Stop CSS breaks", "**Chromatic/Storybook** components + **5–10 Playwright** critical pages."],
      ["Keep visual quiet", "**Pinned Linux Docker**, `animations: 'disabled'`, `fonts.ready`, clock freeze, tight threshold!"]
    ]
  },
  senior: {
    layers: {
      title: "Contract + Visual testing stack",
      head: ["Blind spot", "Solution", "Anti-flake rule"],
      rows: [
        ["Backend renamed field", "**OpenAPI / GraphQL codegen + `oasdiff`**", "Wire types into MSW handlers!"],
        ["Multi-team API drift", "**Pact** consumer-driven contracts", "Verify exact consumed fields only"],
        ["Unexpected prod shape", "Runtime **Zod** boundary parse", "Fail loudly w/ telemetry"],
        ["Broken CSS / dark mode", "**Chromatic** + key **Playwright** shots", "**Pinned Docker**, `animations: 'disabled'`, mask"]
      ],
      note: "Keep visual thresholds **tight** — fix flake with **determinism**, never by raising `maxDiffPixelRatio` to 10%!"
    },
    groups: [
      [
        "Non-obvious visual trap",
        [
          ["Bumping Playwright/Chrome version", "A minor Chromium update slightly shifts font kerning and diffs **100% of baselines** — always bump + re-baseline in an **isolated chore PR**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** visual false-positive re-run rate (`< 2%`), API contract breaks caught *pre-merge*, and CSS regressions escaping to prod."
    ],
    code: {
      lang: "js",
      src: "await page.evaluate(() => document.fonts.ready);\nawait expect(page).toHaveScreenshot('pdp-mobile.png', {\n  animations: 'disabled',\n  mask: [page.getByTestId('live-clock')],\n});",
      see: "Deterministic, font-settled, animation-free screenshot diff!"
    },
    add: "Senior engineers identify **both MSW-drift & jsdom-CSS blind spots**, choose **pragmatically (`tRPC` → OpenAPI+`oasdiff` → `Pact` + `Zod`)**, pair **broad component visuals (Chromatic) with lean full-page shots**, fix **visual flake via pinned Docker + `fonts.ready` + frozen clock + `animations: 'disabled'` + tight thresholds**, and warn against **macOS-vs-Linux baselines**."
  },
  sources: [
    ["Playwright Docs: Visual Comparisons (`toHaveScreenshot`)", "https://playwright.dev/docs/test-snapshots"],
    ["Pact Docs: Introduction to Consumer-Driven Contract Testing", "https://docs.pact.io/"],
    ["Chromatic Docs: Visual Testing for Storybook", "https://www.chromatic.com/docs/"]
  ],
  code: `// Minimal Zod-style boundary contract guard catching backend drift cleanly!
function validateUserDto(raw) {
  const errors = [];
  if (!raw || typeof raw !== "object") return { ok: false, errors: ["not an object"] };
  if (typeof raw.id !== "string") errors.push("id must be string");
  if (typeof raw.displayName !== "string") errors.push("displayName must be string");
  return { ok: errors.length === 0, errors };
}

console.log("matching:", validateUserDto({ id: "u1", displayName: "Ada" }));
console.log("drifted:", validateUserDto({ id: "u1", fullName: "Ada" }));`,
  walk: [
    "Catches backend renaming `displayName` → `fullName` **immediately** instead of silently rendering blank UI!",
    "Pair with **OpenAPI / GraphQL codegen** so mismatches fail at **compile time** before shipping.",
    "Use **Pact** across independent microservice teams so backend CI verifies frontend expectations *before merging*.",
    "Remember: contract tests validate **shape & status**, NOT business math (keep unit/integration tests too!)."
  ],
  blocks: {
    main: ["js", "Runtime boundary contract guard (Zod pattern)"],
    intro: "And remember the **exact determinism checklist** turning visual regression from noisy to effortless:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Zero-flake visual regression checklist",
        src: "1. Pinned Linux Docker image (NEVER mix macOS local vs Linux CI!)\n2. await document.fonts.ready\n3. animations: 'disabled'\n4. Frozen clock + seeded deterministic MSW data\n5. Mask dynamic ads / live clocks / maps — keep threshold tight (<= 1%)!",
        notes: [
          "Isolate Playwright/Chromium version bumps in a dedicated **re-baseline PR**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sameOs", label: "Pinned Docker OS? (0=Mac vs Linux, 1=same Docker)", min: 0, max: 1, value: 1 },
      { id: "freeze", label: "Fonts ready + animations off + clock frozen? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "thresh", label: "Diff threshold % (1=tight, 10=loose)", min: 1, max: 10, value: 1 }
    ],
    run: v => {
      if (!v.sameOs) return "<b style='color:#f87171'>FALSE-POSITIVE STORM!</b> macOS vs Linux font anti-aliasing diffs <b>every screenshot!</b> Pin one Docker image!";
      if (!v.freeze) return "<b style='color:#fbbf24'>FLAKY VISUALS!</b> Moving clocks, spinners &amp; late fonts cause random pixel diffs on every run!";
      if (v.thresh >= 5) return `<b style='color:#fbbf24'>DANGEROUSLY LOOSE (${v.thresh}%):</b> A missing button or broken icon can hide inside a ${v.thresh}% threshold!`;
      return "<b style='color:#4ade80'>ROCK-SOLID VISUAL GATE:</b> Same Docker, frozen clock, fonts ready, tight 1% threshold — catches real CSS bugs cleanly!";
    }
  },
  exercises: [
    [
      "Why can **400 green MSW integration tests** still crash on deploy day when the backend changes `user.name` → `user.fullName`?",
      "Who updated the MSW mock?",
      "Mock drift.",
      "Mocks only reflect what the frontend *assumes*! Catch backend drift pre-merge with **OpenAPI/GraphQL codegen + `oasdiff`**, **Pact**, and runtime **Zod** validation."
    ],
    [
      "Your teammate saves Playwright baseline screenshots on a **MacBook**, and **Linux CI fails every single screenshot** by 2%. Why?",
      "What differs across OS graphics stacks?",
      "Font rendering.",
      "**Font smoothing & subpixel anti-aliasing** differ between macOS and Linux! Always generate and compare baselines inside the **exact same pinned Linux Docker image** (or Chromatic)."
    ],
    [
      "Why is raising `maxDiffPixelRatio` to **`0.15` (15%)** a terrible way to silence flaky visual tests?",
      "What % of pixels is a Buy Now button?",
      "Hidden real bugs!",
      "A whole **missing Buy Now button or broken badge** is often `< 3%` of pixels! Fix flake with **determinism**, NOT giant thresholds."
    ]
  ],
  myths: [
    ["100% green MSW tests mean your API integration is safe.", "False — **mocks drift!** Pair with **OpenAPI/GraphQL codegen, `Pact`, or Zod**."],
    ["Save Playwright visual baselines on your laptop and run them in CI.", "False — macOS vs Linux font rendering creates **endless fake diffs**! Pin a **single Docker image**."],
    ["Raise `maxDiffPixelRatio` to 10% whenever visual tests flake.", "False — hides real broken buttons/icons! **Fix determinism** (fonts, clock, animations, masks)."],
    ["You must set up a full Pact Broker even inside a small single-repo TS app.", "False — **`tRPC` or OpenAPI codegen** is far simpler and gives instant safety!"],
    ["Contract tests prove the backend calculates discounts correctly.", "False — they verify **shape/status/headers**, NOT business logic correctness."]
  ],
  mistakes: [
    "Skipping `await document.fonts.ready` before taking screenshots.",
    "Not disabling CSS animations/transitions during visual capture.",
    "Auto-updating golden screenshot baselines in CI without human PR review.",
    "Taking 200 full-page screenshots instead of focused Storybook components + 5–10 key pages."
  ],
  say: "Unit and RTL integration tests with MSW leave two huge blind spots: API contract drift where mocks stay green after a backend renames a field, and CSS layout regressions because jsdom has no real rendering engine. To stop API drift, I match the lightest tool to the org: tRPC in a single TS monorepo, OpenAPI or GraphQL codegen with breaking-change CI diffs across multi-repo APIs, Pact consumer-driven contracts when many independent backend teams need to verify exact fields the frontend reads before merging, and runtime Zod checks on critical boundaries. To stop CSS regressions without creating a noisy flake factory, I run broad component visuals in Storybook and Chromatic plus a handful of key Playwright full-page views across mobile, desktop, dark mode, and RTL. The key to visual stability is strict determinism: pin one Linux Docker image so Mac and Linux font smoothing never clash, wait for document.fonts.ready, disable animations, freeze clocks and seeded data, mask volatile regions, keep diff thresholds tight, and require explicit human PR approval on every baseline change.",
  follow: [
    "And whenever we upgrade Playwright or Chromium, I isolate the regenerated baselines in their own dedicated chore PR so real UI reviews never mix with tiny font-kerning shifts.",
    ["When should you use **`OpenAPI` codegen** vs **`Pact`**?", "**`OpenAPI` codegen + `oasdiff`** when one org shares clean specs (simpler!); **`Pact`** when many independent teams ship microservices and want backend CI verifying **only the fields consumers actually use**."],
    ["Why test **Storybook components** *plus* **5–10 full pages**?", "Components isolate states cheaply (variants, RTL, dark mode) with minimal churn; full pages catch **composition bugs** (sticky headers, z-index, page overflow)."],
    ["How do you handle **dynamic timestamps** in Playwright screenshots?", "**Freeze the clock** (`page.clock`) or **mask** the timestamp element — never raise the diff threshold!"],
    ["What does **Zod** catch that **TypeScript** alone cannot?", "TypeScript **erases types at runtime** — Zod validates real unexpected JSON shapes arriving from production servers!"]
  ],
  check: [
    ["What **2 major bug classes** pass green RTL + MSW tests?", "**API contract drift** (backend renamed field) and **CSS/visual layout breaks** (jsdom has no rendering engine)!"],
    ["Why must visual baselines be created in **one pinned Linux Docker image**?", "Different OSes (macOS vs Linux) render **font anti-aliasing differently**, causing false-positive diffs everywhere!"]
  ],
  quiz: [
    ["What is a **Consumer-Driven Contract test (`Pact`)**?", "Frontend publishes the **exact API shape it relies on**; backend CI verifies real responses match **before merging**!"],
    ["Name **3 settings** that make Playwright screenshots deterministic.", "**Pinned Docker OS**, **`animations: 'disabled'`**, **`document.fonts.ready`**, **frozen clock**, and **`mask`**!"],
    ["Why is a **10% `maxDiffPixelRatio`** dangerous?", "A **completely missing button or broken icon** is often `< 3%` of pixels — hides real bugs!"],
    ["What tool checks **runtime** JSON shapes when TypeScript types are erased?", "**Zod** (or Valibot/Ajv) boundary schema validation!"]
  ],
  keys: [
    "**Blind spot #1 (API drift):** `tRPC` → **OpenAPI/GraphQL codegen + `oasdiff`** → **`Pact`** + runtime **Zod**.",
    "**Blind spot #2 (CSS/layout):** **Chromatic/Storybook** components + **5–10 Playwright** full pages.",
    "**Zero visual flake:** **pinned Linux Docker**, **`fonts.ready`**, **`animations: 'disabled'`**, frozen clock, **`mask`**.",
    "**Keep thresholds tight (`<= 1%`)** + explicit human PR approval + isolate Chromium bump PRs!"
  ],
  moreKeys: [
    "Contract tests verify **shape/status**, not business calculation math.",
    "Expand-and-Contract makes backend API changes zero-downtime!"
  ],
  rule: "Prove mocks match the backend with contracts, prove pixels match intent with deterministic visuals, and never hide flake behind loose thresholds.",
  portal: {
    good: [
      "Close **API drift** (`OpenAPI`+`oasdiff`, `Pact`, runtime **Zod**) and **CSS breaks** (**Chromatic** + key **Playwright** shots).",
      "Kill visual flake: **pinned Linux Docker**, `fonts.ready`, `animations: 'disabled'`, frozen clock, **`mask`**, tight threshold!"
    ],
    code: {
      lang: "js",
      tags: ["testing", "api", "css"],
      src: "await page.evaluate(() => document.fonts.ready);\nawait expect(page).toHaveScreenshot('pdp.png', { animations: 'disabled' });"
    }
  }
});
