registerGuide("test-what", {
  id: "test-what",
  track: "testing",
  level: "Easy",
  title: "What should you test?",
  concepts: ["testing", "accessibility"],
  goal: "You will be able to decide what deserves a test and at which level.",
  expects: "They want judgement. Show that you think about risk and cost, not a coverage number.",
  ask: ["How do you decide what to test?", "What makes a test brittle?", "What do you do about flaky tests?"],
  words: [
    ["Assertion", "A statement that must be true for the test to pass."],
    ["Regression", "Something that used to work and no longer does."],
    ["Mock", "A stand-in for a real part, such as a fake server."],
    ["Flaky test", "A test that passes and fails without any code change."],
    ["Coverage", "How much code the tests run. It does not say how well they check it."],
    ["Unit test", "Checks one function or component alone."],
    ["Integration test", "Checks several parts working together."],
    ["End-to-end test", "Drives the real app in a browser."]
  ],
  like: [
    "Checking a car",
    "You test at different levels for different reasons.",
    [
      ["Unit tests", "check one part on the bench."],
      ["Integration tests", "check that the engine turns the wheels."],
      ["End-to-end tests", "are a drive on a real road. Convincing, but slow."]
    ]
  ],
  flow: ["Unit: many, fast", "Integration: most of the confidence", "End-to-end: a few key journeys"],
  plain: true,
  read: "These are levels, not steps. A healthy project uses all three in different amounts.",
  explain: [
    "Tests buy confidence, and cost time to write and run. Spend them where a failure would hurt.",
    "Test behaviour the user can see, not internal details, so refactoring does not break tests."
  ],
  steps: [
    [
      "List what must not break",
      "Write down the journeys that cost money or trust.",
      "It tells you where tests earn their keep."
    ],
    [
      "Pick the cheapest level",
      "Use the lowest level that would really catch the problem.",
      "Cheaper tests run more often and point closer to the cause."
    ],
    [
      "Test from outside",
      "Act like a user and check what appears.",
      "You can change the code inside without rewriting the tests."
    ]
  ],
  detail: {
    gives: "Confidence to change code, and an early warning when something breaks.",
    not: "It does not prove there are no bugs, or that you built the right thing."
  },
  tables: [
    {
      at: 2,
      title: "Levels side by side",
      head: ["Level", "Speed", "Finds", "How many"],
      rows: [
        ["Types and lint", "Instant", "Typos and wrong shapes", "All code"],
        ["Unit", "Very fast", "Wrong logic", "Many"],
        ["Integration", "Fast", "Parts that do not fit together", "Most of your effort"],
        ["End-to-end", "Slow", "Broken journeys", "A few"]
      ],
      note: "When a bug escapes, ask which level should have caught it, and add the test there."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const total = items => items.reduce((sum, i) => sum + i.price * i.qty, 0);\nconst check = (name, got, want) => console.log(got === want ? 'pass' : 'FAIL', name);\ncheck('adds items', total([{ price: 5, qty: 2 }, { price: 1, qty: 1 }]), 11);\ncheck('empty basket', total([]), 0);",
      out: "pass adds items\npass empty basket",
      see: "Change `0` to `1` in `total` and run it again. A useful test fails when the code is wrong.",
      trade: "Low-level tests are fast but can pass while the app is broken. High-level tests prove more and cost more."
    }
  },
  staff: [
    "Take flaky tests out of the blocking set quickly, with an owner and a date. Ignored failures teach people to ignore real ones.",
    "Contract tests catch frontend and backend drifting apart without a full end-to-end run.",
    "Speed is a feature. People stop running slow suites."
  ],
  deeper: {
    titles: ["Flaky tests", "Contracts", "Speed"],
    next: ["unknown", "migration", "autocomplete-build"],
    fails: [
      ["Tests know too much", "A small refactor breaks fifty", "Test what the user sees"],
      ["Everything is mocked", "Green tests, broken app", "Mock only the network edge"],
      ["The suite is slow", "People merge without waiting", "Run in parallel and move checks to lower levels"]
    ]
  },
  practice: {
    title: "How teams decide",
    points: [
      ["Follow the money", "Sign-in, payment and saving data deserve the first tests."],
      ["Write the test with the fix", "Make it fail first. Then you know it would have caught the bug."],
      ["Read coverage backwards", "A high number proves little, but a file with none is worth a look."]
    ]
  },
  senior: {
    measure: ["How often tests fail without a real bug.", "Time from push to result, and bugs that still reach users."],
    add: "They link tests to risk and cost. They are also willing to delete a test that no longer earns its time."
  },
  sources: [
    ["Testing Library: Guiding principles", "https://testing-library.com/docs/guiding-principles"],
    ["Node: assert", "https://nodejs.org/api/assert.html"]
  ],
  code: "render(<Login />);\nawait user.type(screen.getByLabelText('Email'), 'a@b.co');\nawait user.click(screen.getByRole('button', { name: 'Sign in' }));\nexpect(await screen.findByText('Welcome')).toBeVisible();",
  walk: [
    "Finding the field by its label also proves the label exists.",
    "Clicking by role and name works the way a person would.",
    "`findByText` waits for the result, so there is no fixed sleep."
  ],
  blocks: {
    main: ["jsx", "test like a user"],
    intro: "The first block tests a form the way a person uses it. The second is a small unit test for a pure rule. Run it with Node.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "a small unit test",
        src: "const assert = require('node:assert');\nconst total = items => items.reduce((sum, i) => sum + i.price * i.count, 0);\n\nassert.equal(total([]), 0);\nassert.equal(total([{ price: 5, count: 2 }, { price: 1, count: 3 }]), 13);\nconsole.log('all good');",
        out: "all good",
        notes: [
          "The empty list comes first, because edge cases break most often.",
          "Change a number and run it again. A test you have never seen fail proves little."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "n",
        label: "End-to-end tests",
        min: 1,
        max: 200,
        value: 20
      },
      {
        id: "f",
        label: "Each one flakes (%)",
        min: 0,
        max: 5,
        step: 0.5,
        value: 1
      }
    ],
    run: v => `If failures are independent, the whole suite fails by chance <b>${((1 - (1 - v.f / 100) ** v.n) * 100).toFixed(0)}%</b> of the time.`
  },
  demos: [],
  exercises: [
    [
      "Choose the level",
      "Pick a level for: a) a discount rule, b) a form that shows errors, c) paying for an order.",
      "Use the cheapest level that could catch the bug.",
      "a) unit, b) integration, c) end-to-end, with the many small cases covered lower down."
    ],
    [
      "Improve a test",
      "A test looks for `.btn-primary` and waits two seconds. What would you change?",
      "How would a person find the button? What are they waiting for?",
      "Find it by role and name, and wait for the result to appear. Then new styles do not break it and slow machines do not either."
    ]
  ],
  myths: [
    ["100% coverage means no bugs.", "It means every line ran. It does not mean anyone checked the result."],
    [
      "End-to-end tests are the most real, so write mostly those.",
      "They are slow and break for many reasons. Keep a few for the journeys that matter most."
    ],
    [
      "A flaky test is harmless if it passes the second time.",
      "People learn to ignore red. Fix it, or take it out with an owner and a date."
    ]
  ],
  mistakes: ["Chasing 100% coverage.", "Fixed sleeps instead of waiting for something visible."],
  say: "I test by risk. Fast unit tests for logic, integration tests for most user behaviour, and a few end-to-end tests for critical paths. I assert what users see and avoid implementation details.",
  follow: [
    "When I join a project, I look at which bugs reached users and ask which test would have caught them. That tells me where the gaps are better than a coverage number does. I keep the suite fast and reliable, because people stop trusting one that fails at random. When I fix a bug, I write the failing test first, so I know that it really covers the problem.",
    [
      "How do you deal with a flaky test?",
      "Take it out of the blocking set at once, give it an owner and find the cause. It is often a fixed wait, shared data or an unmocked clock."
    ],
    [
      "When do you mock?",
      "At the edges I do not control, such as the network and time. I avoid mocking my own modules, because the test then proves little."
    ],
    [
      "Are snapshot tests useful?",
      "Small ones can be. Large ones change all the time, and people approve them without reading."
    ]
  ],
  check: [
    ["Why query by role or label?", "It matches how users and screen readers find things."],
    ["What belongs in end-to-end?", "Critical journeys such as sign-in and checkout."]
  ],
  quiz: [
    [
      "Every test is green, but the page is blank in production. What kind of test was missing?",
      "One that opens the real page: a small end-to-end check of the main journey."
    ],
    ["Why should a new test fail first?", "It proves that the test can notice the problem."]
  ],
  keys: ["Test what would hurt if it broke.", "Check what users see.", "A few end-to-end tests, kept healthy."],
  moreKeys: [],
  rule: "Write the test that would have caught the bug you fear most.",
  portal: {}
});
