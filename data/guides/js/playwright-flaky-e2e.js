registerGuide("playwright-flaky-e2e", {
  id: "playwright-flaky-e2e",
  track: "js",
  order: 32,
  level: "Hard",
  title: "Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie",
  concepts: ["testing", "playwright", "reliability", "ci"],
  goal: "You will be able to diagnose and eliminate the real root causes behind a **7% flaky E2E suite** — replacing non-retrying assertions with **web-first auto-retrying assertions**, understanding **actionability checks**, guaranteeing **per-test isolation** (DB/state/localStorage/storageState), killing `waitForTimeout`, and stopping **CI retries** from masking broken products.",
  expects: "Senior interviewers treat a 7% flake rate as a severe engineering health problem (at 30 specs, `1 - 0.93^30 ≈ 89%` chance of a false red CI run!). They expect root-cause taxonomy, Playwright's auto-waiting/actionability model, strict test isolation, and a clear policy on retries & quarantine.",
  ask: [
    "Why is a 7% per-test flake rate catastrophic on a 30-test E2E suite?",
    "What is the difference between `expect(await loc.isVisible()).toBe(true)` and `await expect(loc).toBeVisible()`?",
    "What exact actionability checks does Playwright perform before clicking?",
    "Why do `retries: 2` hurt teams if you don't track flaky passes separately?"
  ],
  words: [
    ["Flaky test", "A test that passes and fails intermittently on the **exact same code commit** — destroys engineer trust in CI."],
    ["Web-first assertion", "Async Playwright assertion like `await expect(locator).toHaveText('Saved')` that **auto-retries** until the condition holds or times out."],
    ["Non-retrying assertion", "Instant check like `expect(await locator.textContent()).toBe('Saved')` — evaluates **once** with zero waiting, causing classic flakes."],
    ["Actionability checks", "Playwright's built-in pre-click guards: **attached, visible, stable (not animating), receives events (not covered), enabled**."],
    ["Hydration race", "Clicking a server-rendered button *before* React attaches JS event handlers — Playwright sees it 'enabled' yet the click does nothing!"],
    ["Test isolation", "Each test runs in its own fresh **`BrowserContext`** (cookies, storage, cache) AND uses isolated backend data (unique IDs/seeded users)."],
    ["`waitForTimeout(ms)`", "Hard-coded sleep — either too short on busy CI (flaky) or needlessly slow on fast machines (wastes CI minutes)."],
    ["Pass-on-retry (flaky)", "A test that fails Attempt 1 and passes Attempt 2 — CI turns green, hiding a real race condition or product bug!"],
    ["Trace viewer (`on-first-retry`)", "Playwright recording containing DOM snapshots, screenshots, console logs, network waterfall and exact action timing for post-mortem debugging."],
    ["Quarantine policy", "Temporarily pulling confirmed flaky tests out of the blocking gate with an owner + ticket + SLA so real PRs aren't held hostage."],
    ["Shared mutable state", "Two parallel workers editing the same seeded user's cart or deleting the same DB row concurrently."],
    ["Compounding flake math", "If each test has `p = 0.93` pass rate, a suite of 30 tests passes cleanly only `0.93^30 ≈ 11.3%` of the time!"]
  ],
  like: [
    "Taking a photo of a moving runner vs waiting for them to cross the finish line",
    "One mental picture instantly separates web-first assertions from flaky ones.",
    [
      ["Non-retrying assertion (`isVisible()`)", "Snapping one blind photo at `t = 0 ms` — if the runner is 10 cm shy, you declare them 'missing' forever."],
      ["Web-first assertion (`await expect(loc).toBeVisible()`)", "Keeping the camera rolling until the runner actually crosses the line (or the timeout expires)."],
      ["Retries that lie", "Letting the referee keep re-shooting until one lucky frame looks okay — while never reporting that the runner tripped on attempt 1!"]
    ]
  ],
  flow: [
    "Quantify compounding flake rate (measure pass-on-retry!)",
    "Replace instant checks & `waitForTimeout` with web-first assertions",
    "Fix hydration races & animation instability (actionability)",
    "Isolate browser context + backend test data per worker",
    "Track flaky rate; quarantine with owner + deadline"
  ],
  who: ["web-first `expect`", "actionability", "data isolation", "`on-first-retry` trace", "no silent retries"],
  read: "Fix flakes at the **root** — web-first assertions, real readiness signals, and isolated data — because `retries: 2` without tracking turns a **7% flake** into a **silent production bug**.",
  explain: [
    "First, do the math: **7% per test sounds tiny, yet across 30 tests `0.93^30` is only `11%` clean first-try passes** — meaning **89% of CI runs fail or need retries!** Once engineers learn to blindly click 'Retry pipeline', real bugs slip straight into production.",
    "Most Playwright flakes fall into **4 buckets**: (1) **Non-retrying assertions & sleeps** (`expect(await el.isVisible()).toBe(true)` or `waitForTimeout(500)`) instead of auto-retrying web-first assertions (`await expect(el).toBeVisible()`); (2) **Actionability / hydration gaps** — e.g. SSR button is visible before React attaches its listener, sticky banners overlap clicks, or CSS transitions shift elements mid-click; (3) **Shared mutable state** across parallel workers (same email/cart/order ID); (4) **Uncontrolled external dependencies** (timezones, `Date.now()`, unmocked APIs, animations).",
    "Retries (`retries: 1` or `2` in CI) are fine *only* as a short-term safety net paired with **`trace: 'on-first-retry'`** and **strict flaky telemetry** (`flaky` status alerted in Slack/dashboard, never silently counted green)."
  ],
  steps: [
    [
      "Measure the true flake rate (not green-after-retry)",
      "Compute `0.93^N` to show leadership why 7% destroys velocity, and configure CI reporters to track **`expected` (clean pass) vs `flaky` (passed on retry) vs `unexpected` (failed)** separately.",
      "Never let a test passing on attempt 2 look identical to a clean pass."
    ],
    [
      "Ban non-retrying assertions & `waitForTimeout`",
      "Replace `expect(await loc.textContent()).toBe('Saved')` with `await expect(loc).toHaveText('Saved')`, and `expect(await loc.isVisible()).toBe(true)` with `await expect(loc).toBeVisible()`.",
      "Playwright polls web-first assertions automatically until they match or hit timeout — zero brittle sleeps needed."
    ],
    [
      "Understand Playwright's actionability (and where it stops)",
      "Before clicking, Playwright checks **Visible, Stable, Receives Events, Enabled** — wait! That does **NOT** guarantee React **hydration** finished on an SSR page!",
      "If a click occasionally does nothing right after load, assert a real readiness signal (hydrated `data-hydrated='true'`, interactive state, or response completed) rather than sleeping 500 ms."
    ],
    [
      "Guarantee strict isolation across parallel workers",
      "Playwright isolates `BrowserContext` per test automatically — **you** must isolate backend data! Use unique per-test IDs (`workerInfo.parallelIndex` + UUID), clean API seeding, and avoid shared mutable user carts.",
      "Never make test B depend on test A creating an item first (`test.describe.serial` is a last resort)."
    ],
    [
      "Eliminate time, viewport & CSS animation drift",
      "Freeze clocks with `page.clock.install()` for countdown/date tests, set explicit `timezoneId` / `locale`, and consider `reducedMotion: 'reduce'` in test config so animations don't make elements 'unstable' mid-click.",
      "Use accessible role locators (`getByRole`, `getByLabel`) instead of fragile nth-child CSS selectors."
    ],
    [
      "Use `trace: 'on-first-retry'` + time-boxed quarantine",
      "Keep `retries: 1` (not 3!) with `trace: 'on-first-retry'` so failures automatically capture DOM snapshots, screenshots and network waterfalls without slowing green runs.",
      "Quarantine chronic offenders out of the blocking gate *with an owner and SLA* — delete dead tests, fix real races, and re-admit only after 50+ consecutive clean runs."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "What Playwright checks before clicking",
      boxes: {
        find: ["Locator matches 1", 0, 1],
        vis: ["Visible", 1, 0],
        stable: ["Stable box", 1, 1],
        recv: ["Receives events", 1, 2],
        en: ["Enabled", 1, 3],
        click: ["Click dispatched", 2, 1]
      },
      arrows: [
        ["find", "vis"],
        ["find", "stable"],
        ["find", "recv"],
        ["find", "en"],
        ["vis", "click"],
        ["stable", "click"],
        ["recv", "click"],
        ["en", "click"]
      ],
      frames: [
        {
          caption: "When you call `await locator.click()`, Playwright runs actionability checks automatically until the timeout.",
          on: ["find"],
          hide: ["vis", "stable", "recv", "en", "click"]
        },
        {
          caption: "It waits until the element is visible (non-empty box, not `visibility: hidden`).",
          on: ["vis"],
          hide: ["stable", "recv", "en", "click"]
        },
        {
          caption: "It checks the bounding box is the same across two animation frames — catching buttons sliding during CSS transitions.",
          on: ["stable"],
          hide: ["recv", "en", "click"]
        },
        {
          caption: "It checks no sticky header, cookie banner or spinner intercepts pointer events at the click point.",
          on: ["recv"],
          hide: ["en", "click"]
        },
        {
          caption: "It checks the element is enabled (not `disabled`). Passing `{ force: true }` skips all four checks and hides real UX bugs.",
          on: ["en", "click"]
        }
      ]
    },
    gives: "Fast, boring, trustworthy E2E CI where a red build means a **real regression**, not 're-run it and pray'.",
    not: "Setting `retries: 5` or adding `force: true` to clicks does **not** fix flakes — `force: true` skips actionability checks and hides real UI overlap bugs!"
  },
  tables: [
    {
      at: 2,
      title: "Flaky pattern → Reliable Playwright replacement",
      head: ["Flaky code", "Reliable replacement", "Why it fixes the flake"],
      rows: [
        ["`expect(await loc.isVisible()).toBe(true)`", "`await expect(loc).toBeVisible()`", "Auto-retries until visible or timeout"],
        ["`expect(await loc.count()).toBe(3)`", "`await expect(loc).toHaveCount(3)`", "Waits for async list rendering"],
        ["`await page.waitForTimeout(500)`", "`await expect(toast).toHaveText(...)`", "Reacts immediately on condition; zero wasted sleep"],
        ["`await btn.click({ force: true })`", "Fix covering banner / wait for ready", "Keeps real overlap & disabled checks intact"],
        ["Shared seeded user `test@app.com`", "Unique per-test user / API seed", "Eliminates parallel worker collisions"]
      ],
      note: "Enable ESLint rule `playwright/no-wait-for-timeout` and `playwright/prefer-web-first-assertions` to stop regressions automatically!"
    }
  ],
  more: {
    1: {
      how: "See the brutal compounding math of a 7% per-test flake rate in Node:",
      lang: "js",
      code: "for (const n of [1, 10, 30, 50]) {\n  const clean = Math.pow(0.93, n) * 100;\n  console.log(`${n} tests -> ${clean.toFixed(1)}% clean pass (${(100 - clean).toFixed(1)}% flaky run!)`);\n}",
      out: "1 tests -> 93.0% clean pass (7.0% flaky run!)\n10 tests -> 48.4% clean pass (51.6% flaky run!)\n30 tests -> 11.3% clean pass (88.7% flaky run!)\n50 tests -> 2.7% clean pass (97.3% flaky run!)",
      see: "At 30 tests, a 'tiny' **7% flake rate** causes **88.7%** of CI runs to fail at least one test on the first try!"
    }
  },
  staff: [
    "Track **flaky test metrics in CI** (pass-on-retry % per spec, top 5 offenders weekly). Treat **retries** as an *observability signal*, never as a green-badge generator!",
    "Never allow **`click({ force: true })`** in PRs without a written comment explaining why — it masks z-index overlays and disabled-button bugs that real users actually hit.",
    "Distinguish **test flake** (bad wait/shared DB) from **real intermittent product bug** (hydration race, uncancelled fetch, non-deterministic sort). Half of 'flaky tests' reveal genuine user-facing bugs!",
    "Run a **burn-down & stress-test** command on every flake fix: `npx playwright test spec.ts --repeat-each=20 --workers=4` to prove it stays green under CPU contention."
  ],
  deeper: {
    titles: [
      "Reproducing CI-only flakes with `--repeat-each=20` & CPU throttling",
      "Enforcing `playwright/prefer-web-first-assertions` in ESLint",
      "SSR hydration races & readiness contracts",
      "Building a flaky-test quarantine SLA policy"
    ],
    next: ["testing-basics", "playwright-network-mocking", "playwright-gitlab-ci"]
  },
  practice: {
    title: "Diagnosing one flaky test in 10 minutes",
    after: 1,
    points: [
      ["Open the Playwright trace", "`npx playwright show-trace trace.zip` — inspect the exact DOM snapshot & network waterfall right before failure."],
      ["Classify the bucket", "Assertion timing, hydration/overlap, shared state, or external/time drift?"],
      ["Verify under load", "Run `--repeat-each=20` with `--workers=4` before closing the ticket."]
    ]
  },
  senior: {
    layers: {
      title: "Playwright reliability playbook",
      head: ["Layer", "Fix"],
      rows: [
        ["Assertions", "100% web-first `await expect(loc)...` (enforce via ESLint)"],
        ["Actionability", "Never mask overlays with `force: true`; guard SSR hydration readiness"],
        ["Isolation", "Fresh `BrowserContext` + unique API-seeded data per worker"],
        ["Determinism", "Mock external APIs, freeze clocks (`page.clock`), `reducedMotion: 'reduce'`"],
        ["CI Policy", "`retries: 1`, `trace: 'on-first-retry'`, alert on pass-on-retry, time-boxed quarantine"]
      ],
      note: "A flaky pass can hide a real 1-in-15 race condition affecting real checkout users."
    },
    groups: [
      [
        "Stress-test command before merging a flake fix",
        [
          ["Repeat under parallelism", "`npx playwright test checkout.spec.ts --repeat-each=20 --workers=4`"]
        ]
      ]
    ],
    measure: [
      "**Target KPI:** `< 1%` flaky rate, `flaky` count explicitly charted separately from `failed` and `passed`."
    ],
    code: {
      lang: "js",
      src: "const rate = 0.93;\nconsole.log('30 tests clean pass %:', (Math.pow(rate, 30) * 100).toFixed(1) + '%');",
      see: "`30 tests clean pass %: 11.3%` — proof that 7% per-test flakes paralyse an entire suite!"
    },
    add: "Senior engineers show the **compounding flake math (`0.93^30 = 11.3%`)**, distinguish **web-first vs non-retrying assertions**, note that **actionability doesn't detect SSR hydration**, enforce **data isolation**, and treat **retries** as telemetry — not a hiding place."
  },
  scenario: {
    title: "a 'mostly green' suite that nobody trusts",
    text: [
      "Your Playwright suite has 30 end-to-end tests. Each test passes 93% of the time on the first try — a 7% flake rate sounds harmless. To keep deploys moving, someone set `retries: 2`.",
      "Three months later, CI is 'green' almost every day, yet checkout bugs keep reaching production. Developers click Re-run automatically whenever a job goes yellow or red."
    ],
    code: {
      lang: "ts",
      src: "test('checkout completes', async ({ page }) => {\n  await page.goto('/checkout');\n  await page.waitForTimeout(500);                       // arbitrary sleep\n  expect(await page.getByText('Pay now').isVisible()).toBe(true); // no retry!\n  await page.getByText('Pay now').click({ force: true }); // bypasses checks\n});"
    },
    asks: [
      "With 7% flake per test across 30 tests, how often is a run clean on the first try?",
      "What is the exact difference between `expect(await loc.isVisible()).toBe(true)` and `await expect(loc).toBeVisible()`?",
      "How do you use retries without letting flaky tests hide forever?"
    ]
  },
  prereqs: ["playwright-gitlab-ci", "playwright-network-mocking", "test-what"],
  edge: [
    {
      q: "How bad is a 7% per-test flake rate mathematically?",
      a: "It compounds exponentially. `0.93^30` is roughly 11.3% clean runs — almost 9 out of 10 CI pipelines fail or need a retry.",
      code: "for (const flake of [0.07, 0.02, 0.005]) {\n  const clean = ((1 - flake) ** 30 * 100).toFixed(1);\n  console.log((flake * 100).toFixed(1) + '% per test -> ' + clean + '% clean 30-test runs');\n}",
      out: "7.0% per test -> 11.3% clean 30-test runs\n2.0% per test -> 54.5% clean 30-test runs\n0.5% per test -> 86.0% clean 30-test runs"
    },
    {
      q: "Why doesn't actionability catch a hydration gap on SSR pages?",
      a: "A server-rendered button can be visible, stable, uncovered and enabled before React attaches its click listener. Wait for an observable ready state (or keep the control disabled until interactive) instead of sleeping."
    },
    {
      q: "What Playwright CLI flag stops retries from hiding flaky tests on `main`?",
      a: "`--fail-on-flaky-tests`. A test that fails once and passes on retry still triggers a failure in that job so the team sees and fixes it right away."
    },
    {
      q: "What does `reducedMotion: 'reduce'` in `playwright.config.ts` fix?",
      a: "It emulates `prefers-reduced-motion: reduce` in the browser context, calming CSS transitions and keyframe animations that otherwise shift elements mid-click."
    },
    {
      q: "Why is `page.waitForTimeout(500)` worse than a long assertion timeout?",
      a: "It wastes 500 ms even when the app responds in 40 ms, and still fails when CI is slow and takes 650 ms. Web-first assertions finish the moment the condition is true and wait up to the configured timeout when needed."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Playwright Docs: Actionability (Auto-waiting)", "https://playwright.dev/docs/actionability"],
    ["Playwright Docs: Web-first Assertions", "https://playwright.dev/docs/test-assertions"],
    ["Playwright Docs: Test Isolation & Retries", "https://playwright.dev/docs/test-retries"]
  ],
  code: `import { test, expect } from '@playwright/test';

// playwright.config.ts defaults:
// retries: process.env.CI ? 1 : 0,
// use: { trace: 'on-first-retry', reducedMotion: 'reduce' }

test('adds item to an isolated cart (no flakes)', async ({ page }, testInfo) => {
  // 1. Unique data per parallel worker — zero shared mutable state
  const cartId = \`cart-\${testInfo.workerIndex}-\${Date.now()}\`;
  await page.route(\`**/api/carts/\${cartId}\`, (r) =>
    r.fulfill({ json: { items: [] } })
  );

  await page.goto(\`/shop?cart=\${cartId}\`);

  // 2. Role-based locator + actionability (no force: true, no waitForTimeout!)
  const addBtn = page.getByRole('button', { name: 'Add to cart' });
  await addBtn.click();

  // 3. Web-first auto-retrying assertion (polls until updated or timeout)
  await expect(page.getByRole('status')).toHaveText('1 item in cart');
});`,
  walk: [
    "Unique `cartId` per worker prevents two parallel CI jobs from colliding on the same backend cart row.",
    "`getByRole('button', { name: 'Add to cart' })` triggers Playwright's actionability checks (visible, stable, receives events, enabled).",
    "`await expect(status).toHaveText('1 item in cart')` retries automatically — replacing flaky instant reads and `waitForTimeout`.",
    "`trace: 'on-first-retry'` keeps fast green runs lightweight while capturing full DOM+network traces the moment any test retries."
  ],
  blocks: {
    main: ["typescript", "Isolated, web-first Playwright spec"],
    intro: "Also configure retries + trace + ESLint guardrails so flakes stay visible and never sneak back.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "playwright.config.ts retry & trace settings",
        src: "export default defineConfig({\n  retries: process.env.CI ? 1 : 0,\n  use: {\n    trace: 'on-first-retry',\n    screenshot: 'only-on-failure',\n    reducedMotion: 'reduce',\n  },\n  reporter: [['html', { open: 'never' }], ['json', { outputFile: 'results.json' }]],\n});",
        notes: [
          "Exporting `results.json` lets CI count **`flaky` (passed on retry)** tests separately and alert on regressions!"
        ]
      },
      {
        lang: "js",
        title: "measuring true flake rate from Playwright JSON output",
        src: "function summarizeFlakes(report) {\n  let passed = 0, flaky = 0, failed = 0;\n  const walk = (suite) => {\n    for (const spec of suite.specs || []) {\n      for (const t of spec.tests || []) {\n        if (t.status === 'flaky') flaky++;\n        else if (t.status === 'expected') passed++;\n        else failed++;\n      }\n    }\n    for (const child of suite.suites || []) walk(child);\n  };\n  walk(report);\n  const total = passed + flaky + failed;\n  return { total, passed, flaky, failed, flakePct: total ? +(flaky / total * 100).toFixed(1) : 0 };\n}\n\nconsole.log(summarizeFlakes({\n  specs: [{ tests: [{ status: 'expected' }, { status: 'expected' }, { status: 'flaky' }, { status: 'unexpected' }] }]\n}));",
        out: "{ total: 4, passed: 2, flaky: 1, failed: 1, flakePct: 25 }",
        notes: [
          "Count `status === 'flaky'` separately from `'expected'`. If you only check the exit code, flaky tests look green.",
          "Post the weekly top 5 flaky specs and give quarantined tests a ticket and an expiry date."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "flakePct", label: "Per-test flake rate (%)", min: 0, max: 20, value: 7 },
      { id: "tests", label: "Number of E2E tests in suite", min: 1, max: 60, value: 30 }
    ],
    run: v => {
      const p = 1 - v.flakePct / 100;
      const clean = Math.pow(p, v.tests) * 100;
      return `Clean first-try suite pass probability: <b>${clean.toFixed(1)}%</b><br>
        Chance at least 1 test flakes: <b>${(100 - clean).toFixed(1)}%</b>
        ${100 - clean > 50 ? " — CI is effectively a coin flip (or worse)!" : ""}`;
    }
  },
  exercises: [
    [
      "Fix a classic non-retrying flake",
      "Why does `expect(await page.getByText('Done').isVisible()).toBe(true)` flake even though `Done` renders 80 ms later?",
      "Does `isVisible()` wait?",
      "`isVisible()` returns an instant boolean at that millisecond (zero retrying). Use `await expect(page.getByText('Done')).toBeVisible()`."
    ],
    [
      "Spot the actionability blind spot",
      "On a Next.js SSR page, Playwright clicks a visible, enabled button right on load and nothing happens. Why?",
      "JS event listeners vs HTML markup.",
      "The HTML painted before React **hydration** finished attaching click handlers — Playwright actionability can't see unhydrated SSR buttons!"
    ],
    [
      "Explain why `retries: 3` can be harmful",
      "What goes wrong if CI turns green on Attempt 3 without reporting the flaky pass?",
      "Hidden bugs & slow feedback.",
      "Engineers ignore real race conditions (including real user bugs) and CI runtime multiplies whenever flakes hit."
    ]
  ],
  myths: [
    ["A 7% per-test flake rate is minor.", "Across 30 tests, `0.93^30 = 11.3%` — **88.7%** of CI runs flake!"],
    ["`expect(await loc.isVisible()).toBe(true)` auto-retries.", "It evaluates **once** instantly; only `await expect(loc).toBeVisible()` auto-retries."],
    ["Playwright's actionability checks guarantee an SSR button is hydrated.", "Actionability checks DOM state (visible/enabled/stable/uncovered), **not** JS event-handler attachment."],
    ["`click({ force: true })` is a clean fix for flaky clicks.", "It disables overlap/stability checks and hides real UI bugs users experience."],
    ["Green CI with `retries: 2` means the suite is healthy.", "Silent pass-on-retry hides real product races and trains devs to ignore red builds."]
  ],
  mistakes: [
    "Writing `await page.waitForTimeout(1000)` to 'stabilise' a slow step.",
    "Using `force: true` instead of removing the overlapping toast/banner.",
    "Sharing one mutable seeded account across parallel Playwright workers.",
    "Hiding `flaky` pass-on-retry counts instead of tracking and quarantining offenders."
  ],
  say: "A seven percent per-test flake rate sounds small, but across thirty tests the suite only passes cleanly on the first try eleven percent of the time, so engineers lose trust in CI. I fix flakes in four categories: first, replace instant assertions and waitForTimeout with web-first auto-retrying assertions enforced by ESLint. Second, respect actionability — never paper over overlaps with force: true, and guard SSR hydration races explicitly. Third, isolate backend data per parallel worker, not just the BrowserContext. Fourth, freeze time and reduce motion. Retries stay at one with trace on-first-retry strictly as telemetry — reporting pass-on-retry separately and quarantining chronic offenders with an owner and deadline.",
  follow: [
    "After fixing a flake, I verify it with npx playwright test spec --repeat-each=20 --workers=4 to recreate CI CPU contention before marking the issue resolved.",
    ["Why can Playwright click an SSR button and have nothing happen?", "HTML rendered before React hydration attached the event listener — actionability only checks DOM visibility/stability/enabled state."],
    ["What ESLint rule stops non-retrying assertions?", "`playwright/prefer-web-first-assertions` (and `playwright/no-wait-for-timeout`)."],
    ["When is `retries: 1` acceptable?", "When paired with `trace: 'on-first-retry'` and **explicit flaky reporting** so pass-on-retry never hides silently."],
    ["How should quarantine work?", "Tag/remove the test from the blocking gate with an owner, ticket and SLA, fixing root cause or deleting stale coverage."]
  ],
  check: [
    ["Roughly what % of runs pass cleanly for 30 tests at a 7% flake rate?", "`~11.3%` (`0.93^30`) — ~89% fail at least once."],
    ["Which assertion auto-retries: `expect(await loc.isVisible()).toBe(true)` or `await expect(loc).toBeVisible()`?", "`await expect(loc).toBeVisible()`."]
  ],
  quiz: [
    ["Name 4 Playwright actionability checks before clicking.", "Attached, visible, stable (not animating), receives events (not obscured), enabled."],
    ["Why is `click({ force: true })` discouraged?", "It bypasses actionability checks and hides real UI overlap/disabled bugs."],
    ["What trace setting keeps green runs fast while debugging flakes?", "`trace: 'on-first-retry'`."],
    ["What CLI flag proves a flake fix survives contention?", "`--repeat-each=20 --workers=4`."]
  ],
  keys: [
    "**Compounding flake math:** `0.93^30 = 11.3%` clean passes — 7% flakes break CI trust.",
    "Always use **web-first assertions** (`await expect(loc)...`) and ban `waitForTimeout`.",
    "Actionability does **not** detect SSR hydration; never mask overlaps with `force: true`.",
    "Isolate backend data per worker; track **pass-on-retry** separately with `trace: 'on-first-retry'`."
  ],
  moreKeys: [
    "Half of 'flaky E2E tests' reveal real intermittent race conditions in production code.",
    "Verify every flake fix with `--repeat-each=20 --workers=4`."
  ],
  rule: "Replace guesses with web-first assertions, isolate every worker, and never let retries hide a flake.",
  portal: {
    good: [
      "`0.93^30 = 11.3%` clean runs! Replace `waitForTimeout`/instant checks with web-first assertions.",
      "Isolate worker data, guard SSR hydration, keep `retries: 1` + `trace: 'on-first-retry'` and track `flaky` separately."
    ],
    code: {
      lang: "typescript",
      tags: ["testing", "playwright", "reliability", "ci"],
      src: "await expect(page.getByRole('status')).toHaveText('Saved');\n// NOT: expect(await loc.textContent()).toBe('Saved')"
    }
  }
});
