registerGuide("testing-basics", {
  id: "testing-basics",
  track: "web",
  order: 16,
  level: "Easy",
  title: "Testing basics: unit, integration and end-to-end tests",
  concepts: ["testing", "vitest", "playwright", "quality"],
  goal: "You will be able to explain what unit, integration and end-to-end (E2E) tests each catch, decide what to test (and what NOT to), pick the right mix for a frontend app, and write clean Arrange–Act–Assert tests that survive refactors. The running example is testing a discount calculator and checkout flow.",
  expects: "Interviewers want judgement, not dogma: knowing the speed-vs-confidence trade-off across the three layers, testing user-visible *behaviour* instead of internal implementation details, keeping E2E focused on critical revenue/user journeys, and avoiding brittle mocks.",
  ask: [
    "What is the difference between unit, integration and end-to-end tests?",
    "How do you decide how much of each test type to write?",
    "What makes a frontend test brittle — and how do you avoid it?",
    "What should you mock (and what should you avoid mocking)?"
  ],
  words: [
    ["Unit test", "A tiny fast test checking one isolated function or module (like `ticketPrice(12)`)."],
    ["Integration test", "A test checking several pieces working together (like a React form + validation + mocked HTTP response)."],
    ["End-to-end (E2E) test", "A test driving a real browser against the running app, clicking and typing like a real user."],
    ["Arrange–Act–Assert", "The 3-step test shape: set up inputs, trigger the action, verify the visible outcome."],
    ["Test runner", "The tool that discovers, executes and reports tests (e.g. Vitest or Jest for unit/integration; Playwright for E2E)."],
    ["Mocking", "Replacing a slow or unpredictable dependency (like `fetch` or `Date.now()`) with controlled test behaviour."],
    ["Implementation detail", "Internal code structure (private helper names, exact state shape) that users never see."],
    ["Flaky test", "A test that randomly passes and fails without any code change, eroding team trust."],
    ["Test trophy / pyramid", "Mental models balancing many cheap lower-level tests with fewer high-confidence E2E journeys."],
    ["Code coverage", "Percentage of lines/branches executed by tests — useful to spot *untested* code, useless as a blind target."],
    ["Regression", "A bug where something that previously worked silently breaks after a new change."],
    ["Contract test", "A check verifying frontend expectations match what the backend API actually returns."]
  ],
  like: [
    "Checking a new bicycle before a race",
    "You would not test every bolt only by riding 100 km through traffic — and you wouldn't skip riding it altogether either.",
    [
      ["Unit test", "is spinning one wheel on a stand to verify the brake pad grabs cleanly (milliseconds, tiny blast radius)."],
      ["Integration test", "is shifting gears while pedalling on a trainer — confirming chain, levers and brakes cooperate."],
      ["E2E test", "is riding the whole bicycle around the real block — slowest, yet proves everything actually works together."],
      ["Brittle test", "is checking whether the spoke is painted a specific shade instead of checking whether the wheel rolls."]
    ]
  ],
  flow: [
    "Pure logic → Unit tests",
    "Components + API → Integration",
    "Critical journeys → E2E browser",
    "Run fast checks on every PR",
    "Track flake rate & real regressions"
  ],
  who: ["Vitest (ms)", "RTL + MSW", "Playwright", "CI gate", "trust metric"],
  read: "As you move right, **confidence rises** while **speed drops** and **flake risk rises**. Write the lowest-level test that proves the behaviour you fear breaking.",
  explain: [
    "Automated tests exist to give you **confidence to ship and refactor** without clicking through 30 screens manually before every release.",
    "The three layers solve different problems: **unit tests** verify pure calculations in milliseconds; **integration tests** verify components, state, accessibility roles and mocked network replies together (the sweet spot for frontend apps — often called the *Testing Trophy*); **E2E tests** launch a real browser to confirm critical paths like login, search and checkout work end to end.",
    "The #1 rule for maintainable tests: **test behaviour, not implementation**. Query elements by accessible role/label like a real user (`getByRole('button', { name: 'Buy' })`) so renaming a CSS class or refactoring `useState` to `useReducer` never breaks your suite."
  ],
  steps: [
    [
      "Unit-test pure business logic",
      "Put pricing, filtering, formatting and validation rules into pure functions and cover normal inputs, boundaries (`0`, negative, empty) and edge cases.",
      "Zero DOM, zero network — 100 unit tests run in under a second and pinpoint exact math mistakes."
    ],
    [
      "Integration-test components the way users use them",
      "Render the component (e.g. React Testing Library), simulate typing/clicking with `userEvent`, mock only the **network boundary** (e.g. MSW), and assert visible DOM outcomes.",
      "Catches bugs between child components, hooks, form validation and API shapes — the exact seams where real UI bugs hide."
    ],
    [
      "Reserve E2E tests for critical user journeys",
      "Use Playwright on a small focused set of golden paths: sign in, browse/search, add to cart, checkout, permissions.",
      "Real browsers catch CSS clipping, redirects, cookies, CORS and hydration issues unit tests *cannot* see — while keeping runtime manageable."
    ],
    [
      "Structure every test with Arrange–Act–Assert",
      "Keep each test focused on **one** clear behaviour with a descriptive name (`'shows inline error when email is missing'`).",
      "When a test fails in CI at 5 pm, a readable name tells you what broke without opening the file."
    ],
    [
      "Mock only the boundaries you don't own",
      "Mock HTTP (`MSW` / `page.route`), clock (`vi.useFakeTimers()`), randomness or payment SDKs. Do *not* mock your own helper modules or React hooks.",
      "Mocking your own internals creates 'testing the mocks' — green tests that fail completely in production."
    ],
    [
      "Fix or quarantine flaky tests immediately",
      "Use web-first retrying assertions (`expect(locator).toBeVisible()`) instead of `sleep(2000)`, isolate test data per run, and fix flaky tests right away.",
      "A single flaky test teaches the whole team to hit 'Retry' blindly until a real bug slips into production."
    ]
  ],
  detail: {
    gives: "A balanced unit + integration + E2E suite catches regressions early, documents expected behaviour and lets teams refactor confidently.",
    not: "100% line coverage does **not** guarantee zero bugs — you can execute every line without asserting meaningful outcomes.",
    cards: {
      3: {
        rows: [
          ["Unit", "Fastest (ms)", "Pure logic, edge cases, formatters."],
          ["Integration", "Sweet spot", "Forms, hooks, UI + mocked API (MSW)."],
          ["E2E", "Highest confidence", "Auth, checkout, real browser + routing."]
        ],
        read: "Notice the frontend **Testing Trophy**: put the largest share in integration tests, backed by fast units and critical E2Es."
      }
    },
    points: {
      5: [
        "Prefer MSW (Mock Service Worker) over stubbing `window.fetch` directly — MSW intercepts real `fetch` requests cleanly across tests.",
        "Wait for visible UI state (`findByRole`, `toBeVisible`) instead of arbitrary `setTimeout` sleeps."
      ]
    }
  },
  tables: [
    {
      at: 3,
      title: "Unit vs Integration vs E2E compared",
      head: ["", "Unit", "Integration", "E2E"],
      rows: [
        ["Scope", "1 function / module", "Component tree + state (+ mocked API)", "Full app in real browser"],
        ["Speed", "1–5 ms", "20–200 ms", "1–15 s"],
        ["Reliability", "Very high", "High", "Lower if poorly isolated"],
        ["Catches CSS/routing/cookies?", "No", "Mostly no", "**Yes**"],
        ["Typical tool", "Vitest / Jest", "Vitest + Testing Library + MSW", "Playwright / Cypress"]
      ],
      note: "Static checks (TypeScript + ESLint) form the base underneath all three layers for almost zero runtime cost."
    },
    {
      at: 5,
      title: "What to mock vs keep real",
      head: ["Safe to mock", "Keep real"],
      rows: [
        ["External HTTP APIs (at network level)", "Your own child components"],
        ["Current time / timers / random IDs", "Pure utilities & validators"],
        ["Third-party email / payment providers", "Browser routing & state updates in E2E"],
        ["Slow file/hardware APIs", "Accessible DOM queries & events"]
      ],
      note: "Rule of thumb: mock at the **network / clock / external boundary**, not between your own files."
    }
  ],
  more: {
    1: {
      trade: "Putting calculations in pure functions outside React turns a 200 ms component render test into a 1 ms unit test."
    },
    4: {
      trade: "One clear test per behaviour reads like documentation; a 120-line kitchen-sink test hides *which* rule broke."
    },
    6: {
      how: "Run a quick Node assertion right in your terminal with built-in `node:assert/strict` (zero packages needed!).",
      lang: "terminal",
      code: "node -e \"const assert=require('node:assert/strict'); assert.equal(2+2, 4); console.log('PASS');\"",
      see: "`PASS` — every test framework builds on the same idea: run code, assert expected result, exit non-zero on mismatch."
    }
  },
  staff: [
    "Optimise your test suite for **confidence per second**. A 45-minute flaky E2E suite hurts delivery more than a smaller, rock-solid 6-minute suite covering critical journeys plus fast integration tests.",
    "Track **escaped regressions** rather than chasing arbitrary 90%+ line coverage. When a production bug hits, write the lowest-level test that would have caught it before shipping the fix.",
    "Fight flake ruthlessly: forbid arbitrary `sleep()` calls, run E2E tests with isolated accounts/data, save Playwright traces/screenshots on CI failure, and quarantine flaky specs with an owner instead of silently retrying forever.",
    "Keep testing and accessibility aligned: querying by `getByRole` and accessible name verifies **both** functionality and screen-reader usability in a single test."
  ],
  deeper: {
    titles: [
      "Optimise for confidence per second",
      "Write regression tests, not coverage vanity",
      "Zero tolerance for flaky tests",
      "Accessibility comes free with role queries"
    ],
    next: ["test-what", "js-basics", "git-basics"]
  },
  practice: {
    title: "How teams keep tests trustworthy",
    after: 1,
    points: [
      ["Static layer first", "Let TypeScript, ESLint and Prettier kill typos and null bugs before any test runner even starts."],
      ["Query by role/label", "Avoid `.btn-blue` or `data-testid` unless no semantic role/label applies."],
      ["Verify your test can fail", "Briefly break the implementation once when writing a critical test to prove you didn't write a false green assertion."]
    ]
  },
  senior: {
    layers: {
      title: "Why test suites fail teams",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Refactor breaks 30 green tests", "Tests asserted internal state/hook calls", "Assert user-visible output via `getByRole`"],
        ["Tests pass, prod crashes on API change", "Mock returned stale hand-typed JSON", "Contract test / shared schema + MSW"],
        ["Team ignores red CI & hits retry", "Flaky sleeps & shared mutable test DB", "Web-first assertions + isolated data"],
        ["95% coverage, critical checkout broke", "Tested trivial getters, skipped real flows", "Cover critical user risks across layers"],
        ["E2E takes 40 min per PR", "Used browser E2E for every form edge case", "Push edge cases down to unit/integration"],
        ["False-green async test", "Forgot `await` on assertion / `findByRole`", "Enable ESLint `testing-library` + `playwright` rules"]
      ],
      note: "A test suite should make refactoring feel **safer**, not harder. If a refactor that keeps behaviour breaks tests, fix the tests."
    },
    groups: [
      [
        "Picking the right assertion",
        [
          ["Avoid snapshots for huge markup", "People blindly run `-u` to update noisy diffs; assert specific meaningful text, roles and states instead."]
        ]
      ]
    ],
    measure: [
      "**CI runtime:** fast unit/integration checks (< 2 min) and focused E2E (< 8–10 min).",
      "**Flake rate:** retries needed / total runs; investigate anything over ~1%.",
      "**Escaped bugs:** verify every critical incident adds one regression test."
    ],
    code: {
      lang: "javascript",
      src: "const assert = require('node:assert/strict');\nconst applyDiscount = (pence, pct) => Math.round(pence * (1 - pct / 100));\nassert.equal(applyDiscount(1000, 20), 800);\nassert.equal(applyDiscount(1000, 0), 1000);\nconsole.log('All assertions passed');",
      see: "`All assertions passed` — fast, clear and zero mocking required."
    },
    add: "Senior engineers trade coverage vanity for confidence per second: static checks at the base, fast unit tests for logic, rich integration tests with MSW mocking only the boundary, small rock-solid E2E suites for critical revenue flows, and zero tolerance for flaky tests."
  },
  sources: [
    ["Kent C. Dodds: The Testing Trophy", "https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications"],
    ["Testing Library: Guiding Principles", "https://testing-library.com/docs/guiding-principles/"],
    ["Playwright: Best Practices", "https://playwright.dev/docs/best-practices"]
  ],
  code: `// Run with: node discount.test.js
const assert = require('node:assert/strict');

function applyDiscount(pence, percent) {
  if (pence < 0 || percent < 0 || percent > 100) throw new RangeError('Invalid input');
  return Math.round(pence * (1 - percent / 100));
}

// Arrange -> Act -> Assert
assert.equal(applyDiscount(1000, 20), 800);
assert.equal(applyDiscount(1000, 0), 1000);
assert.equal(applyDiscount(1000, 100), 0);
assert.throws(() => applyDiscount(-100, 10), RangeError);

console.log('4/4 unit checks passed');`,
  walk: [
    "`node:assert/strict` ships inside Node, showing how unit tests need zero magic.",
    "The pure `applyDiscount` helper has no DOM or network dependencies, so tests finish in ~1 ms.",
    "Assertions cover the happy path (`20%`), boundaries (`0%`, `100%`) and invalid input (`RangeError`)."
  ],
  blocks: {
    main: ["javascript", "unit test with Arrange–Act–Assert using built-in node:assert"],
    intro: "Start with the runnable unit test, then compare how an integration test reads with Testing Library roles.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "integration test shape (user-centric queries)",
        src: "// Example using Vitest + @testing-library/react\n// render(<NewsletterForm />);\n// await user.type(screen.getByLabelText(/email/i), 'bad');\n// await user.click(screen.getByRole('button', { name: /join/i }));\n// expect(screen.getByRole('alert')).toHaveTextContent(/sam@example.com/i);",
        notes: [
          "Notice zero class names, zero `data-testid` and zero state-hook assertions — if the markup stays accessible, this test survives refactors."
        ]
      },
      {
        lang: "javascript",
        title: "E2E test shape (Playwright web-first assertions)",
        src: "// Example using Playwright\n// await page.goto('/checkout');\n// await page.getByRole('button', { name: 'Pay now' }).click();\n// await expect(page.getByText('Order confirmed')).toBeVisible(); // auto-waits!",
        notes: [
          "Web-first assertions retry until the timeout expires, eliminating brittle `waitForTimeout(3000)` sleeps."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "case", label: "What are you testing?", options: ["Tax/discount calculation", "Form validation + error message", "Full login → add to cart → checkout", "Typo in prop name", "Third-party Stripe API down"] }
    ],
    run: v => {
      const m = {
        "Tax/discount calculation": "<b>Unit test (Vitest):</b> fast, pure input → output check including 0, rounding and negative edge cases.",
        "Form validation + error message": "<b>Integration test (Vitest + Testing Library):</b> type, submit, assert visible <code>role=\"alert\"</code>.",
        "Full login → add to cart → checkout": "<b>E2E test (Playwright):</b> real browser verifies cookies, routing, API calls and UI together.",
        "Typo in prop name": "<b>Static check (TypeScript + ESLint):</b> catches it instantly while you type — no runtime test needed.",
        "Third-party Stripe API down": "<b>Integration test with mocked network (MSW / route):</b> simulate <code>503</code> and verify user-friendly retry UI."
      };
      return m[v.case];
    }
  },
  exercises: [
    [
      "Pick the right test layer",
      "You want to verify 14 edge cases of a postcode formatter *and* prove users can log in and place an order. Which layer handles each?",
      "Fast logic vs critical real-browser journey.",
      "14 unit tests for the pure postcode formatter, and 1–2 Playwright E2E tests for login → order."
    ],
    [
      "Fix a brittle query",
      "A test uses `container.querySelector('.sc-bdfBwQ > div:nth-child(2)')`. Why is it bad and what replaces it?",
      "Query the way a user finds it.",
      "It breaks on any CSS refactor or styling change. Replace with `getByRole('button', { name: /save/i })` or `getByLabelText(...)`."
    ],
    [
      "Stop mocking too much",
      "A form test mocks `validateEmail` to return `true`. What bug slips straight past it?",
      "What happens if `validateEmail` itself is broken or wired backwards?",
      "A real bug in `validateEmail` or the form calling it with wrong arguments passes silently. Keep your own helper real!"
    ]
  ],
  myths: [
    ["100% code coverage means zero bugs.", "Coverage measures *executed* lines, not whether assertions checked real requirements or edge cases."],
    ["Every single feature needs its own E2E browser test.", "Overusing E2E creates slow, flaky CI pipelines — test edge cases lower down and keep E2E for critical paths."],
    ["Mocking internal helpers makes unit tests 'purer'.", "Over-mocking couples tests to implementation and hides real integration bugs."],
    ["`sleep(2000)` fixes flaky async tests.", "It slows suites down and still fails on busy CI runners — use retrying web-first assertions."],
    ["Testing React internal state hooks is better than checking visible DOM.", "Users never see state names — assert what renders on screen so refactors stay painless."],
    ["A test that breaks during a harmless refactor is helpful.", "It is friction — tests should fail when *behaviour* breaks, not when code gets cleaner."]
  ],
  mistakes: [
    "Writing `expect(...)` without `await` on `findByRole` / Playwright assertions.",
    "Using brittle CSS selectors instead of semantic `getByRole` / `getByLabelText`.",
    "Leaving flaky tests with `retries: 5` instead of fixing root causes.",
    "Testing third-party framework internals instead of your own app behaviour."
  ],
  say: "Unit tests check one isolated piece of logic very fast, integration tests verify components and mocked network calls working together, and end-to-end tests drive a real browser across critical journeys like login and checkout. In frontend apps I put most effort into integration tests backed by fast unit tests for pure logic and a small, reliable Playwright E2E suite for key flows. I test user-visible behaviour with accessible role queries, mock only external boundaries like HTTP or time, and rely on TypeScript and linting underneath.",
  follow: [
    "I measure a test suite by confidence per second rather than vanity line coverage. Whenever a production bug escapes, I add the lowest-level test that would have caught it. I treat flakiness seriously — eliminating arbitrary sleeps with web-first assertions and isolating test data — because flaky tests teach teams to stop trusting CI.",
    ["Difference between unit and integration tests?", "Unit tests isolate a single function; integration tests exercise multiple real modules together (such as a form component, validation and state with mocked HTTP)."],
    ["What is the Testing Trophy?", "Static analysis at the base, some fast unit tests, the largest share in integration tests, and a focused set of critical E2E tests on top."],
    ["Why mock at the network layer (MSW) instead of mocking your own hook?", "Network mocking keeps your component, hook, fetch wrapper and parsing logic all running for real."],
    ["How do you handle a flaky Playwright test?", "Replace fixed sleeps with web-first assertions, isolate test state/data, inspect trace artifacts on failure, and fix or quarantine it quickly."]
  ],
  check: [
    ["What are the three steps of Arrange–Act–Assert?", "Set up inputs/state (Arrange), trigger the action (Act), and verify the visible result (Assert)."],
    ["Why prefer `getByRole('button', { name: 'Save' })` over `.save-btn`?", "It verifies both functionality and accessibility, and survives CSS/class refactors."]
  ],
  quiz: [
    ["Which test layer gives the highest confidence across routing, cookies and real CSS?", "End-to-end (E2E) tests in a real browser."],
    ["Why is 100% code coverage misleading?", "Executing a line doesn't prove you checked the right outcome or edge case."],
    ["What should you mock in a frontend integration test?", "External boundaries (HTTP via MSW, timers/clock, third-party SDKs) — not your own helpers."],
    ["Why is `waitForTimeout(2000)` bad in E2E tests?", "Slow when fast, still flaky under CI load — use retrying web-first assertions instead."]
  ],
  keys: [
    "Unit = isolated fast logic; Integration = real components + boundary mocks; E2E = real browser critical paths.",
    "Test user-visible behaviour via accessible roles, never internal implementation details.",
    "Arrange–Act–Assert, one clear behaviour per test.",
    "Mock external boundaries (network, clock), not your own modules."
  ],
  moreKeys: [
    "Optimise for confidence per second, not vanity 100% line coverage.",
    "Fix or quarantine flaky tests immediately so CI stays trustworthy."
  ],
  rule: "Write the lowest-level test that proves the behaviour you fear breaking — and assert only what a user can observe.",
  portal: {
    good: [
      "Unit tests verify pure logic fast; integration tests check components + state together; E2E tests drive real browsers on critical flows.",
      "Query elements like a user (`getByRole`, `getByLabelText`) so refactors don't break tests.",
      "Mock external boundaries (HTTP via MSW, time), not your own helpers.",
      "Use web-first retrying assertions instead of arbitrary `sleep` calls."
    ],
    code: {
      lang: "javascript",
      tags: ["testing", "vitest", "playwright", "quality"],
      src: "const assert = require('node:assert/strict');\nfunction applyDiscount(pence, percent) {\n  if (pence < 0 || percent < 0 || percent > 100) throw new RangeError('Invalid input');\n  return Math.round(pence * (1 - percent / 100));\n}\nassert.equal(applyDiscount(1000, 20), 800);\nassert.equal(applyDiscount(1000, 0), 1000);\nassert.throws(() => applyDiscount(-100, 10), RangeError);\nconsole.log('All unit checks passed');"
    }
  }
});
