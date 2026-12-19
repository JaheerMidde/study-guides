registerGuide("test-what", {
  id: "test-what",
  track: "testing",
  order: 1,
  level: "Easy",
  title: "What should you test?",
  concepts: ["testing", "architecture", "quality"],
  goal: "You will be able to decide **what deserves a test — and at which level** — judging by **user risk, change frequency, and maintenance cost** rather than chasing a vanity **100% code coverage** number!",
  expects: "Interviewers want **pragmatic engineering judgment**! Show that you test **observable user behavior** (not implementation details), spend tests on **revenue/trust-critical journeys first**, write a **failing test for every bug fix**, and **quarantine flaky tests** quickly!",
  ask: [
    "How do you decide **what to test** — and what **NOT** to test?",
    "Why isn't **100% code coverage** a good goal by itself?",
    "What makes a test **brittle** or **flaky**, and how do you handle it?"
  ],
  words: [
    ["Unit test", "Tests one **pure function or isolated rule** (fast, millisecond feedback, pinpoint failures)."],
    ["Integration test", "Tests **multiple components/modules together** with realistic user actions (highest confidence-per-dollar on UIs!)."],
    ["End-to-end (E2E) test", "Drives the **real built app inside a real browser** (Playwright) — most realistic, slowest, highest flake risk."],
    ["Assertion", "Exact condition that must hold true (`expect(total).toBe(11)`) — no assertions = useless test!"],
    ["Regression", "Something that **used to work** and broke after a later code change."],
    ["Code coverage", "Measures which lines **executed** during tests — does **NOT** prove assertions actually checked correctness!"],
    ["Implementation detail", "Testing *private state names* or *internal helper calls* instead of **what the user sees** — breaks on harmless refactors!"],
    ["Brittle test", "A test that turns red during safe refactors even though **user behavior never broke**."],
    ["Flaky test", "A test that passes and fails **randomly with zero code changes** (timeouts, animations, shared DB state, clocks!)."],
    ["Quarantine", "Moving a flaky test out of the blocking CI gate immediately with an **owner + expiry date** so devs never learn to ignore red CI!"],
    ["Risk-based testing", "Prioritizing tests by **Impact × Likelihood** — auth, payments, data loss, and complex pricing rules come **first**!"],
    ["Red-Green regression test", "Reproducing a production bug in a **failing test first**, then fixing it — proving the test actually guards that bug!"]
  ],
  like: [
    "Safety-checking a car before selling it",
    "You check the brakes before counting how many screws are inside the cupholder!",
    [
      ["Unit tests", "Testing the **brake caliper math** on the workbench in 1 millisecond."],
      ["Integration tests", "Pressing the **brake pedal** and verifying the wheels actually stop (**most confidence!**)."],
      ["End-to-end tests", "Taking **3 key road drives** in a real car — convincing, yet too slow for every tiny bolt!"]
    ]
  ],
  flow: [
    "**1. Follow money & trust:** auth, checkout, permissions, data persistence, complex calculations first!",
    "**2. Pick the cheapest level that catches the bug:** pure math → **Unit** | UI + state + MSW → **Integration** | core flows → **E2E**",
    "**3. Test from the outside:** click buttons, read screen text/roles — **never** test private `useState` names!",
    "**4. Bug escaped?** Write a **failing test first** at the **lowest level** that would have caught it, then fix!",
    "**5. Keep CI fast & honest:** quarantine flaky tests immediately with an owner + fix deadline!"
  ],
  who: ["Risk × Value", "Behavior > internals", "Lowest catching level", "Fail-first bug fix", "Quarantine flakes"],
  read: "**Tests buy confidence, not percentages** — test **what breaks trust or money**, assert **observable behavior**, and **keep CI fast & flake-free**!",
  explain: [
    "Every test has **two prices**: the time to write it and the time spent maintaining it forever. So **never chase 100% coverage blindly** — hitting 100% on a static marketing footer wastes time, while **0% on discount math or auth redirects costs real money**! Instead, rank by **risk**: auth, checkout, permissions, saving drafts, complex date/currency rules, and tricky state transitions get tests first.",
    "Always pick the **cheapest level that still gives real confidence**: pure business rules (tax math, URL parsing, validators) belong in **fast unit tests**. Most React screens shine in **integration tests** (React Testing Library + MSW mocking only the network edge!). Reserve slow **Playwright E2E tests** for the **5–15 critical revenue/onboarding journeys** running against real browsers.",
    "Two rules keep teams loving their test suite: **(1) Test behavior, not internals** — if renaming a private helper breaks 12 tests while the UI still works identically, the tests are brittle. **(2) Never tolerate flaky tests** — one random red CI run teaches engineers to blindly click *'Re-run'*, hiding real production bugs!"
  ],
  steps: [
    [
      "List **what must not break** (business risk first)",
      "Payments, sign-in/permissions, saving user work, search/filtering, and accessibility basics deserve the very first tests.",
      "Maximizes real confidence per hour invested instead of vanity coverage metrics."
    ],
    [
      "Skip **low-value vanity tests**",
      "Don't unit-test trivial CSS classes, static constants, 3rd-party libraries (`react-router`), or simple one-line getters already covered by **TypeScript**.",
      "Less noise to maintain means faster refactors and cleaner PR reviews."
    ],
    [
      "Pick the **cheapest level** that would catch the failure",
      "Static typos/shapes → **TS + ESLint**. Pure math/parsers → **Unit**. Interactive components/forms → **Integration (RTL + MSW)**. Full critical flows → **E2E (Playwright)**.",
      "Lower-level tests run in milliseconds and point straight to the broken line!"
    ],
    [
      "Test **observable user behavior** from the outside",
      "Interact via accessible roles/labels (`getByRole('button', { name: 'Save' })`), assert visible UI & side effects — **not** internal state variables.",
      "Survives complete internal refactors with zero rewritten tests!"
    ],
    [
      "Use **Red → Green** for every escaped bug",
      "Write the regression test **before** the fix and **watch it fail** — then apply the fix and watch it pass.",
      "Guarantees the test *actually* reproduces the bug (never a false-green assertion!)."
    ],
    [
      "Defend **suite speed & zero-flake trust**",
      "Control clocks (`vi.useFakeTimers()`), avoid arbitrary `sleep(500)`, isolate state per test, and **quarantine** flaky tests immediately with an owner + SLA.",
      "A 3-minute trusted suite gets run every PR; a 30-minute flaky suite gets ignored!"
    ]
  ],
  detail: {
    gives: "High refactoring confidence, fast feedback loops, and real bugs caught before reaching customers.",
    not: "Tests **never** prove zero bugs exist or that you built the right product — pair with **RUM, error monitoring, and manual/a11y checks**!"
  },
  tables: [
    {
      at: 3,
      title: "Choosing the right test level",
      head: ["Level", "Speed", "Catches best", "Relative count"],
      rows: [
        ["**Static (TS + ESLint)**", "Instant", "Types, nulls, bad hooks, imports", "100% of code"],
        ["**Unit**", "`~1 ms`", "Pure math, parsers, reducers, edge cases", "Many"],
        ["**Integration (RTL + MSW)**", "`~50–300 ms`", "Forms, API error/loading states, UI flows", "**Most UI confidence!**"],
        ["**E2E (Playwright)**", "`~2–10 s`", "Real auth, routing, CSS, browser quirks", "Few critical journeys"]
      ],
      note: "Whenever a bug escapes to production, ask: **'What is the LOWEST level that should have caught this?'**"
    }
  ],
  more: {
    3: {
      how: "Press F12 (Inspect → Console) or run in Node — a crisp **behavior-focused unit check**:",
      lang: "js",
      code: "const total = items => items.reduce((sum, i) => sum + i.price * i.qty, 0);\nconst check = (name, got, want) => console.log(got === want ? 'pass' : 'FAIL', name);\ncheck('adds items', total([{ price: 5, qty: 2 }, { price: 1, qty: 1 }]), 11);\ncheck('empty basket', total([]), 0);",
      out: "pass adds items\npass empty basket",
      see: "Change `0` to `1` in `total` — a good test **fails loudly** when the rule breaks!",
      trade: "Unit tests prove the formula right, NOT that the checkout button actually wires up to it (that's integration/E2E!)."
    }
  },
  staff: [
    "**Read code coverage backwards:** `95%` coverage can still have **zero real assertions** (or miss edge cases!) — use coverage to spot **untested critical files**, never as a blind merge target!",
    "**Don't mock everything:** if you mock the child component, the hook, *and* the formatter, you only proved your mock returned what you hardcoded! Mock **only at system boundaries** (network via MSW, clock, randomness).",
    "**Flaky tests are a team-trust tax:** quarantine flaky tests within 24 hours (with a ticket + owner) — **ignored red builds let real bugs ship straight to prod!**",
    "**Don't forget edge & negative paths:** empty state, `500` server error, double-click submit, permission denied, and keyboard-only interaction often matter more than the happy path!"
  ],
  deeper: {
    titles: [
      "Risk-based testing vs vanity **100% coverage**",
      "Testing **observable behavior** vs brittle implementation details",
      "Mocking **only system boundaries** (network via MSW, clock, random)",
      "Handling **flaky tests** without destroying CI trust"
    ],
    next: ["frontend-testing-strategy", "rtl-jest-vitest-behaviour", "mock-network-msw"]
  },
  practice: {
    title: "How strong teams spend testing time",
    after: 1,
    points: [
      ["Follow money & trust", "Auth, checkout, data saving, pricing rules, and error states first."],
      ["Watch it fail first", "Write a regression test **before** fixing the bug (proves it catches it!)."],
      ["Read coverage backwards", "High % proves little; **0% on a critical file** is a red flag!"]
    ]
  },
  senior: {
    layers: {
      title: "High-ROI testing priorities",
      head: ["Priority", "Test it?", "Why"],
      rows: [
        ["Checkout / auth / permissions", "**YES (Integration + E2E)**", "Highest business & security blast radius"],
        ["Complex pure rules (tax, dates)", "**YES (Unit)**", "Tiny fast tests catch subtle edges"],
        ["Error, empty & loading states", "**YES (Integration + MSW)**", "Where real prod bugs hide!"],
        ["Static types / simple getters", "**Skip (TS covers it)**", "Low value, noisy maintenance"],
        ["Private state / hook internals", "**NO (brittle!)**", "Breaks on harmless refactors"]
      ],
      note: "Quarantine flaky tests with an **owner & deadline** — never teach devs to ignore red CI!"
    },
    groups: [
      [
        "Non-obvious testing truth",
        [
          ["Coverage ≠ confidence", "Executing every line with `expect(result).toBeDefined()` hits **100% coverage** while catching **almost zero logic bugs**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** CI wall-clock time (target **`< 5–10 min`**), **flake rate (`< 1%`)**, escaped prod bug count, and critical-journey coverage."
    ],
    code: {
      lang: "js",
      src: "// Test behavior, NOT internal variable names!\n// GOOD: screen.getByRole('button', { name: 'Submit' }) -> visible 'Saved'\n// BAD:  expect(wrapper.state('isSubmitting')).toBe(false)",
      see: "Refactoring state from `useState` to `useReducer` keeps the GOOD test green!"
    },
    add: "Senior engineers **judge tests by risk and cost**, reject **vanity 100% coverage**, pick the **cheapest effective level**, **test observable behavior**, **mock only boundaries (MSW/clock)**, require **Red→Green bug regression tests**, and **quarantine flakes aggressively**."
  },
  sources: [
    ["Kent C. Dodds: Write tests. Not too many. Mostly integration.", "https://kentcdodds.com/blog/write-tests"],
    ["Testing Library: Guiding Principles", "https://testing-library.com/docs/guiding-principles/"]
  ],
  code: `// Focused example: test pure rules & edge cases (zero fluff!)
function applyDiscount(priceCents, pct) {
  if (pct < 0 || pct > 100) throw new RangeError("Invalid discount");
  return Math.round(priceCents * (1 - pct / 100));
}

function assertEq(label, got, want) {
  if (got !== want) throw new Error(\`FAIL \${label}: got \${got}, want \${want}\`);
  console.log("PASS:", label);
}

assertEq("20% off $10", applyDiscount(1000, 20), 800);
assertEq("0% off", applyDiscount(999, 0), 999);
assertEq("100% off", applyDiscount(500, 100), 0);`,
  walk: [
    "Tests **happy path + boundary edges (`0%`, `100%`)** in milliseconds — zero browser spin-up needed.",
    "Pairs naturally with a negative check asserting **`applyDiscount(100, 150)` throws `RangeError`**.",
    "Never asserts internal helper names — only the **observable contract (`input → output`)**.",
    "When a UI uses this function, cover the **form interaction + error banner** in one integration test!"
  ],
  blocks: {
    main: ["js", "High-value pure unit test with boundary cases"],
    intro: "Compare a **brittle test** vs a **refactor-proof behavior test**:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Brittle implementation test vs resilient user-behavior test",
        src: "BAD:  expect(spyOnInternalSetter).toHaveBeenCalledWith(true)   # breaks on refactor!\nGOOD: expect(await screen.findByText('Order placed')).toBeVisible() # proves real UX!",
        notes: [
          "Good tests give you **freedom to refactor fearlessly**!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "risk", label: "Business risk (1=trivial CSS, 5=checkout/auth)", min: 1, max: 5, value: 5 },
      { id: "pure", label: "Pure math/logic? (0=UI flow, 1=pure function)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.risk === 1) return "<b style='color:#fbbf24'>SKIP OR SNAPSHOT LIGHTLY:</b> Let TypeScript/visual checks handle trivial static UI — save test time for real risk!";
      if (v.pure) return `<b style='color:#4ade80'>UNIT TEST (risk ${v.risk}/5):</b> Fast millisecond tests covering happy + boundary + error inputs!`;
      return v.risk >= 4
        ? `<b style='color:#60a5fa'>INTEGRATION + E2E (risk ${v.risk}/5):</b> RTL + MSW for all states (loading/error/success) + 1 Playwright happy-path journey!`
        : `<b style='color:#a78bfa'>INTEGRATION TEST (risk ${v.risk}/5):</b> RTL + MSW testing observable roles, inputs &amp; server errors!`;
    }
  },
  exercises: [
    [
      "Why can a repo have **`98%` code coverage** and still ship a broken checkout coupon?",
      "What does coverage measure vs miss?",
      "Execution ≠ verification.",
      "Coverage only checks whether **lines ran**, NOT whether **assertions verified the math, edge cases (`0%`, `100%`, expired coupon), or error UI**!"
    ],
    [
      "A harmless refactor from `useState` to `useReducer` broke 18 tests even though the UI looks identical. Why?",
      "What were the tests coupled to?",
      "Implementation details.",
      "The tests asserted **internal state/hook details** instead of **observable user behavior** (roles, labels, visible text, network requests)!"
    ],
    [
      "One E2E test fails randomly 1 out of 5 CI runs. Should you tell devs *'just re-run CI'*?",
      "What happens to team trust after 2 weeks?",
      "Alarm fatigue.",
      "**No!** Engineers stop investigating *real* failures! **Quarantine it** with an owner + deadline, fix the root cause (timing/clock/shared state), and re-enable."
    ]
  ],
  myths: [
    ["Aim for 100% code coverage on every frontend repo.", "False — wastes maintenance on trivial code while **still missing missing-assertion bugs**!"],
    ["Mock child components and internal hooks in every component test.", "False — proves only your mocks work! **Mock only at system boundaries** (network via MSW, clock)."],
    ["Write mostly slow Playwright E2E tests for everything.", "False — slow, flaky, and hard to diagnose! Keep E2E strictly to **critical journeys**."],
    ["Ignore occasional flaky tests — just hit Re-run CI.", "False — destroys team trust and hides real regressions! **Quarantine + fix root cause**."],
    ["Happy-path tests are enough.", "False — real production outages hide in **error states, empty states, double submits, and permissions**!"]
  ],
  mistakes: [
    "Writing bug-fix tests *after* fixing (never watching the test actually fail!).",
    "Testing private state variable names or CSS class names.",
    "Using arbitrary `setTimeout(500)` waits inside tests (instant flake factory!).",
    "Skipping TypeScript and trying to cover type shapes with unit tests."
  ],
  say: "I decide what to test based on user risk and maintenance cost, never chasing a vanity 100 percent coverage number — because coverage only tracks executed lines, not strong assertions. I put tests first where failures cost money or trust: authentication, checkout, permissions, saving user work, and tricky pricing or date rules, covering error, empty, and edge cases alongside the happy path. I pick the cheapest level that still catches the bug: TypeScript and lint for static shapes, fast unit tests for pure logic, integration tests with React Testing Library and MSW for most UI behavior, and a small set of Playwright E2E tests for critical user journeys. I test observable behavior rather than internal state so refactors stay painless, mock only at boundaries like the network or clock, always write a failing regression test before fixing an escaped bug, and quarantine flaky tests immediately so CI stays fast and trusted.",
  follow: [
    "Whenever a bug does slip into production, I ask which is the lowest test level that would have caught it, and add the failing test there so the suite stays fast over time.",
    ["How do you handle **code coverage** usefully?", "Read it **backwards** — ignore chasing `100%`, and use it to spot **critical files stuck at `0%`**!"],
    ["What is a **Red→Green** regression test?", "Write the test reproducing the bug **first**, watch it **fail**, then fix the code and watch it pass — proving the test really guards that exact bug!"],
    ["Should you mock `useCart()` in a checkout component test?", "Prefer rendering the **real provider/hook** and mocking only the **network boundary (MSW)** — far higher confidence!"],
    ["Why **quarantine** flaky tests right away?", "Keeps CI blocking gate trustworthy while giving the flaky test a clear **owner + fix deadline**."]
  ],
  check: [
    ["Should you test **internal React state names** or **observable user behavior**?", "**Observable user behavior** (roles, labels, visible outcomes, network requests)!"],
    ["What should you do when a **bug escapes to production**?", "Add a **failing-first regression test** at the **lowest level** that would have caught it, then fix!"]
  ],
  quiz: [
    ["Why isn't **100% code coverage** proof of bug-free code?", "Coverage tracks **lines executed**, NOT whether **assertions checked real behavior or edge cases**!"],
    ["What should you **mock** in most frontend integration tests?", "**Only system boundaries** (network via **MSW**, clock, randomness) — not child components/hooks!"],
    ["Why is telling devs to *'just re-run flaky CI'* dangerous?", "Causes **alarm fatigue** — teams start ignoring *real* regression failures!"],
    ["Which level usually gives the **best confidence-per-second** for React UIs?", "**Integration tests** (React Testing Library + MSW)!"]
  ],
  keys: [
    "**Risk over vanity %:** test auth, checkout, permissions, edge/error states — **read coverage backwards**!",
    "**Lowest catching level:** TS/lint → **Unit** (pure) → **Integration** (RTL+MSW, best ROI!) → **E2E** (few core flows).",
    "**Refactor-proof tests:** assert **observable behavior**, mock **only boundaries**, write **fail-first bug tests**.",
    "**Trust CI:** keep it fast and **quarantine flaky tests** immediately with an owner + SLA."
  ],
  moreKeys: [
    "Avoid arbitrary `sleep(500)` waits — use deterministic async queries (`findBy*`, fake timers).",
    "Skip testing trivial wrappers or third-party libraries themselves."
  ],
  rule: "Test what would hurt your users, assert what they can see, and pick the cheapest level that proves it.",
  portal: {
    good: [
      "Risk-based testing (auth, money, errors, edges) > vanity 100% coverage. Test **observable behavior**, not internals!",
      "Lowest level that catches it: TS/lint → Unit → **Integration (RTL + MSW)** → few Playwright E2E; **quarantine flakes**!"
    ],
    code: {
      lang: "js",
      tags: ["testing", "architecture", "quality"],
      src: "expect(await screen.findByText('Order placed')).toBeVisible();\n// Fail-first regression test for every escaped bug!"
    }
  }
});
