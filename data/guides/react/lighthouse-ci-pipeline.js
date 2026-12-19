registerGuide("lighthouse-ci-pipeline", {
  id: "lighthouse-ci-pipeline",
  track: "react",
  order: 37,
  level: "Hard",
  title: "Build a Lighthouse CI pipeline engineers trust instead of ignoring",
  concepts: ["performance", "lighthouse", "ci", "core-web-vitals", "testing"],
  goal: "You will be able to explain what Lighthouse and Lighthouse CI are, why a naive setup produces noisy results that everyone learns to ignore, and how to build a pipeline whose failures are rare, real and easy to act on: multiple runs, stable metrics, sensible budgets and clear reports.",
  expects: "The interviewer is testing judgement more than tools. They want to hear that lab tests vary from run to run, that a red build must mean something, and that CI results are compared with real-user data. Explain the setup simply, then explain how you keep people trusting it.",
  ask: [
    "What does Lighthouse measure, and what does Lighthouse CI add?",
    "Why does the performance score change between runs of the same commit?",
    "Which assertions would you fail the build on, and which would only warn?",
    "How do you connect lab results in CI to what real users experience?"
  ],
  words: [
    ["Lighthouse", "A tool built into Chrome that loads a page in a controlled way and reports performance, accessibility, SEO and best-practice scores."],
    ["Lighthouse CI (LHCI)", "A command-line tool (`@lhci/cli`) that runs Lighthouse automatically on every pull request and can fail the build when results get worse."],
    ["Lab data", "Measurements from a test run on a known machine and network, such as Lighthouse. Repeatable, but not real users."],
    ["Field data", "Measurements from real users' browsers, collected by RUM tools or Chrome's CrUX report."],
    ["Variance", "How much results change between runs of the same code, because of CPU load, network jitter or timers."],
    ["Median run", "Running Lighthouse several times (for example 5) and using the middle result, which ignores one-off slow or fast runs."],
    ["Assertion", "A rule in the LHCI config, such as 'LCP must be under 2,500 ms', that marks the run as passed, warned or failed."],
    ["Performance budget", "An agreed limit, such as 'no more than 170 kB of JavaScript' or 'LCP under 2.5 s', that the team commits to keep."],
    ["Total Blocking Time (TBT)", "How long the main thread was blocked during load in the lab. It is the lab stand-in for INP, which needs real user input."],
    ["Throttling", "Slowing the CPU and network on purpose to imitate a mid-range phone, so results reflect real users instead of a fast laptop."],
    ["lighthouserc", "The config file (`lighthouserc.js` or `.json`) that lists URLs, number of runs, assertions and where to upload reports."],
    ["Flaky check", "A check that sometimes fails on unchanged code. Flaky checks teach people to click Retry and ignore results."]
  ],
  like: [
    "A bathroom scale that shows a different weight every time you step on it",
    "If your scale says 70, then 73, then 68 within a minute, you stop believing it. Weigh three or five times and take the middle number, use a decent scale, and only worry when the trend really moves.",
    [
      ["One Lighthouse run", "Stepping on the scale once."],
      ["Median of 5 runs", "Weighing five times and taking the middle number."],
      ["Dedicated, stable runner", "Always using the same good scale on a hard floor."],
      ["Field data from real users", "How your clothes actually fit, which is what really matters."]
    ]
  ],
  flow: [
    "1. Pick 3 to 5 key pages and test a production build",
    "2. Run Lighthouse several times per page and use the median",
    "3. Assert on a few stable metrics and budgets; warn on the rest",
    "4. Post a clear report link on the pull request",
    "5. Compare with real-user data and adjust budgets over time"
  ],
  who: ["production build", "median of runs", "few hard fails", "clear report", "check against field"],
  read: "Test a production build of a few key pages, run Lighthouse several times and use the median, fail only on a small set of stable metrics and budgets, warn on the rest, show a clear report on every pull request, and keep checking that the lab matches real-user data.",
  explain: [
    "Lighthouse loads a page on a simulated mid-range phone and slow network, then reports metrics like Largest Contentful Paint (when the main content appears), Total Blocking Time (how long the page was too busy to respond) and Cumulative Layout Shift (how much things jump around), plus an overall score. Lighthouse CI runs that automatically for every pull request and can fail the build if things get worse. The idea is simple: catch a slow change before it reaches users.",
    "The problem is that a single run is noisy. CI machines share CPUs, networks jitter, and the same commit can score 92 on one run and 78 on the next. If the build fails randomly, engineers learn to press Retry, then to ignore the check, and soon it is turned off. So the first job is reducing noise: run each URL several times (3 to 5) and use the median, use a consistent runner, test a production build rather than a dev server, and assert on concrete metrics such as LCP, TBT, CLS and JavaScript size rather than the overall score, which combines many things.",
    "The second job is making failures meaningful. Fail the build only on a few rules the team agreed on, for example LCP under 2.5 s on the product page, CLS under 0.1, and a JavaScript budget, and make everything else a warning. Post the report link in the pull request so people can see exactly what got worse. Finally, remember Lighthouse is a lab test. It cannot measure INP because nobody is clicking, and it does not know your users' phones. Compare the lab numbers with field data from real users (RUM or CrUX) and adjust budgets when they disagree."
  ],
  steps: [
    [
      "Choose a few pages that matter",
      "Pick 3 to 5 URLs that represent the business: home, a listing page, a product page, the cart. Testing 40 pages makes the pipeline slow and noisy without adding much.",
      "Use stable test data (a fixed product id) so content does not change between runs."
    ],
    [
      "Test a production build the same way every time",
      "Configure `startServerCommand: 'npm run start'` after `npm run build`, so LHCI tests real minified code. Use the same runner type for every job, and keep Lighthouse's default simulated throttling so results reflect a mid-range phone.",
      "Never test `next dev` or a dev server: it is unminified and much slower, so the numbers mean nothing."
    ],
    [
      "Run several times and use the median",
      "Set `numberOfRuns: 5` in `collect`. LHCI then uses a representative run for assertions, which removes most one-off spikes.",
      "This one setting usually turns a flaky check into a trustworthy one."
    ],
    [
      "Assert on a few stable rules",
      "Fail (`error`) on: `largest-contentful-paint` max 2500 ms, `cumulative-layout-shift` max 0.1, `total-blocking-time` max 300 ms, and a resource budget for script size. Warn (`warn`) on the overall score and on audits that are informative but noisy.",
      "Agree the numbers with the team, starting from today's values plus a small margin, then tighten over time."
    ],
    [
      "Make the result easy to act on",
      "Upload reports (to an LHCI server or temporary public storage) and post a status check with a link on the pull request. Show the change compared with the main branch, not just a score.",
      "A failure should answer 'what got worse, on which page, by how much' in one click."
    ],
    [
      "Connect the lab to real users",
      "Collect field Core Web Vitals with a RUM library such as `web-vitals`, or check CrUX. Every month, compare: if field LCP is much worse than lab LCP, your lab setup is too generous (for example, the test page has no ads or personalisation).",
      "Lighthouse has no INP. Use TBT as an early warning in CI, and INP from the field as the real measure."
    ]
  ],
  detail: {
    gives: "A performance check that rarely fails without reason, so when it is red, engineers stop and fix the regression instead of pressing Retry.",
    not: "Lighthouse CI does not guarantee good real-user performance. It catches regressions in the lab; field data tells you how users actually experience the site."
  },
  tables: [
    {
      at: 4,
      title: "What to fail on and what to warn on",
      head: ["Check", "Level", "Why"],
      rows: [
        ["Largest Contentful Paint (max 2500 ms)", "error", "Core Web Vital, fairly stable with median runs"],
        ["Cumulative Layout Shift (max 0.1)", "error", "Very stable in the lab, real user pain"],
        ["Total Blocking Time (max 300 ms)", "error", "Lab stand-in for INP"],
        ["JavaScript size budget", "error", "Completely stable, catches bundle mistakes"],
        ["Overall performance score", "warn", "Combines many metrics, moves more between runs"],
        ["Individual best-practice audits", "warn", "Useful hints, not worth blocking a release"]
      ],
      note: "Few errors, many warnings. Every error must be something the team agreed to stop the line for."
    },
    {
      at: 3,
      title: "Single run versus median of five",
      head: ["Run", "LCP (ms)"],
      rows: [
        ["1", "2900"],
        ["2", "2410"],
        ["3", "2380"],
        ["4", "3600 (noisy neighbour on the CI machine)"],
        ["5", "2450"],
        ["Median", "2450"]
      ],
      note: "A single run could have reported 3600 ms and failed the build for nothing."
    }
  ],
  more: {
    3: {
      how: "Calculate the median of five runs and compare it with one unlucky run:",
      lang: "js",
      code: "const runs = [2900, 2410, 2380, 3600, 2450];\nconst sorted = [...runs].sort((a, b) => a - b);\nconsole.log('single run could say:', runs[3], 'ms');\nconsole.log('median of 5 runs:', sorted[2], 'ms');",
      out: "single run could say: 3600 ms\nmedian of 5 runs: 2450 ms",
      see: "The median ignores the one noisy run, so the build only fails when the page really got slower."
    }
  },
  staff: [
    "Once you're comfortable with the setup, treat trust as the metric. Track how often the check fails, how often failures are 'retried and passed', and how often a real regression slipped through. A high retry-pass rate means the check is too noisy.",
    "Give budgets an owner and a review date. Budgets set once and never revisited either block everything or catch nothing.",
    "Store historical results (an LHCI server) so you can see slow drift. Many small regressions under the threshold add up to a big one over a quarter.",
    "Pair lab and field: alert on field Core Web Vitals per route from RUM, and when the field degrades without a CI failure, add an assertion that would have caught it."
  ],
  deeper: {
    titles: [
      "Measuring trust: failure and retry-pass rates",
      "Budgets with owners and review dates",
      "Historical results to catch slow drift",
      "Closing the loop between field alerts and CI assertions"
    ],
    next: ["core-web-vitals-lcp-inp-cls", "lcp-38s-nextjs-pdp", "tame-third-party-scripts"]
  },
  practice: {
    title: "Is our check trustworthy?",
    after: 3,
    points: [
      ["Run main 5 times", "If the same commit passes and fails, add runs or loosen noisy assertions."],
      ["Count retries", "Frequent 'retry fixed it' means people will soon ignore it."],
      ["Compare with field", "Lab and field LCP should tell a similar story."]
    ]
  },
  senior: {
    layers: {
      title: "Why Lighthouse CI gets ignored, and the fix",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Same commit passes and fails", "Single runs on noisy machines", "5 runs, median, consistent runner"],
        ["Scores far worse than production", "Testing a dev server", "Build and start a production server"],
        ["Builds fail on harmless audits", "Everything set to error", "Few errors, many warnings"],
        ["Nobody knows what broke", "No report link or comparison", "Post report and diff against main on the PR"],
        ["CI green but users unhappy", "Lab does not match real conditions", "Compare with RUM or CrUX; adjust pages and budgets"]
      ],
      note: "The goal is not maximum strictness. It is that a red check is always worth stopping for."
    },
    groups: [
      [
        "Lab versus field",
        [
          ["Lab (Lighthouse)", "Repeatable, runs before release, has TBT but no INP."],
          ["Field (RUM, CrUX)", "Real users and devices, has INP, but only after release."]
        ]
      ]
    ],
    measure: [
      "Retry-pass rate of the Lighthouse CI check.",
      "Gap between lab LCP in CI and field LCP at the 75th percentile."
    ],
    code: {
      lang: "js",
      src: "const failures = 20;\nconst passedOnRetry = 14;\nconsole.log('retry-pass rate:', Math.round((passedOnRetry / failures) * 100) + '%');",
      see: "`retry-pass rate: 70%`. Most failures were noise, so engineers will stop trusting the check until it is fixed."
    },
    add: "A senior answer reduces noise (production build, median of several runs, stable runner), fails only on agreed, stable rules, makes reports easy to act on, measures trust itself, and keeps the lab honest by comparing it with field data."
  },
  sources: [
    ["Lighthouse CI: Getting Started", "https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md"],
    ["Lighthouse CI: Configuration (assertions and collect)", "https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md"],
    ["Lighthouse: Score variability", "https://developer.chrome.com/docs/lighthouse/performance/performance-scoring"]
  ],
  code: `// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run start',     // production server, after npm run build
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/laptops',
        'http://localhost:3000/laptops/demo-product',
      ],
      numberOfRuns: 5,                         // use a representative (median) run
    },
    assert: {
      assertions: {
        // Hard fails: agreed with the team, stable with 5 runs
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }],
        'resource-summary:script:size': ['error', { maxNumericValue: 170000 }],
        // Warnings: useful, but too noisy or minor to block a merge
        'categories:performance': ['warn', { minScore: 0.9 }],
        'uses-responsive-images': 'warn',
      },
    },
    upload: {
      target: 'temporary-public-storage',      // or your own LHCI server for history
    },
  },
};

// .github/workflows/lighthouse.yml (steps)
// - run: npm ci
// - run: npm run build
// - run: npx @lhci/cli autorun`,
  walk: [
    "`startServerCommand` starts the production server, so Lighthouse measures the real minified build.",
    "Three representative URLs are tested with fixed demo data, which keeps content the same between runs.",
    "`numberOfRuns: 5` runs each page five times and uses a representative run, which removes most noise.",
    "Only four agreed rules are errors; the overall score and minor audits are warnings, so a red build always means a real regression.",
    "`upload` makes a report link available for every pull request, so people can see what changed."
  ],
  blocks: {
    main: ["js", "lighthouserc.js with median runs, few hard fails and warnings"],
    intro: "Why the median matters, in numbers:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "One unlucky run versus the median",
        src: "const runs = [2900, 2410, 2380, 3600, 2450]; // LCP in ms, same commit\nconst sorted = [...runs].sort((a, b) => a - b);\nconsole.log('single run could say:', runs[3], 'ms');\nconsole.log('median of 5 runs:', sorted[2], 'ms');",
        out: "single run could say: 3600 ms\nmedian of 5 runs: 2450 ms",
        notes: [
          "With a 2,500 ms budget, the single run fails the build for nothing; the median correctly passes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "runs", label: "Runs per URL", min: 1, max: 5, value: 1 },
      { id: "errors", label: "Rules set to error (1 = few agreed, 2 = everything)", min: 1, max: 2, value: 2 },
      { id: "prod", label: "Tests a production build (0 = dev server, 1 = production)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const noise = v.runs === 1 ? 30 : v.runs < 5 ? 12 : 4;
      const extra = v.errors === 2 ? 15 : 0;
      const dev = v.prod ? 0 : 40;
      const falseFails = Math.min(95, noise + extra + dev);
      const colour = falseFails <= 5 ? '#4ade80' : '#f87171';
      return `<b style='color:${colour}'>About ${falseFails}% of failures are false alarms.</b> ` +
        (falseFails <= 5 ? 'Engineers can trust a red build.' : 'People will start pressing Retry and ignoring the check.');
    }
  },
  exercises: [
    [
      "Why does it flip between red and green?",
      "The same commit passes and fails Lighthouse CI on different runs. What are the first two changes you make?",
      "Think about noise.",
      "Run each URL 5 times and use the median, and make sure it tests a production build on a consistent runner. Then check that the failing assertion is a stable metric, not the overall score."
    ],
    [
      "Which metric for responsiveness?",
      "A colleague wants to assert on INP in Lighthouse CI. What do you tell them?",
      "What does INP need that a lab test does not have?",
      "INP needs real user interactions, so Lighthouse cannot measure it during a page load. Use Total Blocking Time as the lab stand-in, and track INP from real users."
    ],
    [
      "CI is green but users complain",
      "CI LCP is 1.8 s, but field LCP at the 75th percentile is 4.2 s. Name two likely reasons.",
      "How is the test page different from real visits?",
      "For example: the test page has no ads, third-party scripts or personalisation; real users have slower phones or networks than the throttling assumes; or the tested URL is not the most visited one. Make the test closer to reality and adjust budgets."
    ]
  ],
  myths: [
    ["A single Lighthouse run is accurate.", "Results vary between runs. Use the median of several runs."],
    ["The overall score is the best thing to assert on.", "It combines many metrics and moves more. Assert on specific metrics and budgets."],
    ["Lighthouse measures INP.", "It cannot, because there is no real user input. It reports TBT as a lab proxy."],
    ["Stricter rules mean better performance.", "Too many hard failures cause noise, retries and an ignored check."],
    ["A green Lighthouse CI means users are happy.", "It is lab data. Confirm with field data from real users."]
  ],
  mistakes: [
    "Running Lighthouse against a dev server.",
    "Using a single run per URL.",
    "Failing the build on the overall score.",
    "Testing dozens of pages and making the pipeline slow.",
    "Never comparing CI results with real-user data."
  ],
  say: "Lighthouse measures a page load in a controlled lab, and Lighthouse CI runs it on every pull request so regressions are caught before release. The trap is noise: a single run on a shared CI machine can swing a lot, people learn to retry, and the check gets ignored. So I test a production build of a few representative pages with stable data, run each URL five times and use the median, and assert on specific stable metrics, LCP, CLS, TBT and a JavaScript budget, as errors, while the overall score and minor audits are warnings. Every pull request gets a report link showing what changed. Because Lighthouse is lab data and cannot measure INP, I compare it with field Core Web Vitals from RUM or CrUX and adjust pages and budgets when they disagree. I also track the check's retry-pass rate, because trust is the real goal.",
  follow: [
    "Close with: the aim is a check where red always means stop, not maximum strictness.",
    ["What does numberOfRuns do?", "Runs Lighthouse several times per URL and uses a representative run for assertions, reducing noise."],
    ["Why not test every page?", "It makes the pipeline slow and noisy. A few representative pages catch most regressions."],
    ["How do you set the first budgets?", "Start from current median values plus a small margin, so the check passes today and catches regressions, then tighten over time."],
    ["What is the difference between lab and field data?", "Lab is a controlled test before release; field is real users after release. You need both."]
  ],
  check: [
    ["Why use the median of several Lighthouse runs?", "Single runs are noisy; the median ignores one-off slow or fast runs."],
    ["Which metric does Lighthouse use in place of INP?", "Total Blocking Time (TBT)."]
  ],
  quiz: [
    ["Which LHCI setting controls how many times each URL is tested?", "`numberOfRuns` in `collect`."],
    ["Should Lighthouse CI test a dev server?", "No, a production build."],
    ["Name a metric that is very stable in the lab and good to fail on.", "Cumulative Layout Shift, or a JavaScript size budget."],
    ["Where do you get field Core Web Vitals?", "RUM (for example the web-vitals library) or Chrome's CrUX report."]
  ],
  keys: [
    "Test a production build of a few key pages with stable data.",
    "Run several times and use the median to remove noise.",
    "Fail only on agreed, stable metrics; warn on the rest.",
    "Compare lab results with real-user field data."
  ],
  moreKeys: [
    "Post a clear report link on each pull request.",
    "Track the retry-pass rate as a measure of trust."
  ],
  rule: "Fewer, stabler, agreed checks; red must always mean stop.",
  portal: {
    good: [
      "Production build, few representative URLs, numberOfRuns 5, assert errors only on LCP, CLS, TBT and a JS budget, warn on the rest.",
      "Post report links on PRs, compare with field data (RUM/CrUX), and track retry-pass rate."
    ],
    code: {
      lang: "js",
      tags: ["performance", "lighthouse", "ci"],
      src: "assertions: {\n  'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],\n  'categories:performance': ['warn', { minScore: 0.9 }],\n}"
    }
  }
});
