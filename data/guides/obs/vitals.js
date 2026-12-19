registerGuide("vitals", {
  id: "vitals",
  track: "obs",
  level: "Medium",
  title: "What are Core Web Vitals?",
  concepts: ["performance", "monitoring"],
  goal: "You will be able to name the three vitals, their targets, and a likely fix for each.",
  expects: "They want meaning before numbers: loading, responsiveness, stability. Then how you would find the cause on a real site.",
  ask: [
    "What are LCP, INP and CLS?",
    "What is the difference between lab and field data?",
    "How would you fix a slow LCP?"
  ],
  words: [
    ["Metric", "A number you track over time."],
    ["Lab data", "Measured on a test machine under fixed conditions."],
    ["Field data", "Measured on real visitors’ devices."],
    ["75th percentile", "The value that three out of four visits meet or beat."],
    ["Main thread", "Where the page’s scripts, layout and input handling mostly run."],
    ["LCP", "Largest Contentful Paint: when the main content appears."],
    ["INP", "Interaction to Next Paint: how quickly the page responds."],
    ["CLS", "Cumulative Layout Shift: how much things jump around."]
  ],
  like: [
    "Judging a café",
    "Three things decide how the visit feels.",
    [
      ["LCP", "is how soon your main dish arrives."],
      ["INP", "is how quickly staff react when you wave."],
      ["CLS", "is whether the table moves while you eat."]
    ]
  ],
  flow: [
    "Measure in real browsers",
    "Send to your monitoring",
    "Look at p75 by page and device",
    "Fix, release, compare"
  ],
  read: "It is a circle. After the last box, measure again to see whether the fix worked.",
  explain: [
    "Three numbers that describe how a page feels: loading, responsiveness and stability.",
    "Measure real users, and judge at the 75th percentile. Lab tools help you debug but are not the same thing."
  ],
  steps: [
    [
      "Measure real visits",
      "Send the three numbers from the browser, with page and device.",
      "Your own laptop is faster than most visitors’ phones."
    ],
    [
      "Find the worst page",
      "Sort by the 75th percentile and by traffic.",
      "A small gain on a busy page beats a big one nobody sees."
    ],
    [
      "Find the cause",
      "Reproduce it with DevTools and slowed-down settings.",
      "Lab tools show why. Field data only shows that."
    ],
    [
      "Fix and compare",
      "Release one change and watch the field numbers.",
      "Field data covers several weeks in some tools, so give it time."
    ]
  ],
  detail: {
    gives: "A shared language for how fast a page feels, based on real visits.",
    not: "It does not say whether people can finish their task. A quick page can still be confusing."
  },
  tables: [
    {
      at: 3,
      title: "Targets and likely causes",
      head: ["Metric", "Good", "Poor", "Often caused by"],
      rows: [
        ["LCP", "2.5 s or less", "Over 4 s", "Slow server, or a main image found late"],
        ["INP", "200 ms or less", "Over 500 ms", "Long JavaScript tasks"],
        ["CLS", "0.1 or less", "Over 0.25", "Images, ads or fonts with no space reserved"]
      ],
      note: "Anything between good and poor is rated “needs improvement”."
    }
  ],
  more: {
    "1": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "new PerformanceObserver(list => {\n  const last = list.getEntries().at(-1);\n  console.log('LCP', Math.round(last.startTime), 'ms', last.element);\n}).observe({ type: 'largest-contentful-paint', buffered: true });",
      see: "The time in milliseconds and the element that counted as the main content. Safari and Firefox need a recent version.",
      trade: "One good number is easy to chase. Watch all three, because fixing one can hurt another."
    }
  },
  staff: [
    "Split LCP into parts: server time, time until the file is requested, download, then render. Each has a different fix.",
    "Connect vitals to a business measure, so the work gets time on the plan.",
    "Set budgets in CI to catch regressions, and alert on field data to catch everything else."
  ],
  deeper: {
    titles: ["Split LCP", "Link it to the business", "Guard against regressions"],
    next: ["page-load", "rendering-modes", "event-loop"],
    fails: [
      ["The lab is green, users are slow", "Field data disagrees", "Test on a slow phone and network"],
      ["The main image loads late", "A high LCP", "Put it in the HTML and raise its priority"],
      ["A new script slows clicks", "INP rises after a release", "Delay it, or remove it"]
    ]
  },
  practice: {
    title: "How teams improve them",
    points: [
      ["Start with field data", "It tells you which page and which metric. The lab then helps you find the cause."],
      ["Fix one thing at a time", "Otherwise you cannot tell what helped."],
      [
        "Wait for the result",
        "Google’s public field data covers the last 28 days, so a fix shows up slowly. Your own measurements show it sooner."
      ]
    ]
  },
  senior: {
    measure: [
      "The 75th percentile for each metric, split by phone and desktop.",
      "Which element was the LCP, and which click was slow."
    ],
    add: "They go from a number to a cause to a fix, then return later to show that real visitors noticed."
  },
  sources: [
    ["web.dev: Web Vitals", "https://web.dev/articles/vitals"],
    ["web-vitals library", "https://github.com/GoogleChrome/web-vitals"]
  ],
  code: "import { onLCP, onINP, onCLS } from 'web-vitals';\nconst send = m => navigator.sendBeacon('/vitals',\n  JSON.stringify({ name: m.name, value: m.value }));\nonLCP(send); onINP(send); onCLS(send);",
  walk: [
    "Each function calls you back when its metric is ready to report.",
    "`sendBeacon` still delivers the data when the user leaves the page.",
    "Add the page and device type in real use, or you cannot tell where the problem is."
  ],
  blocks: {
    main: ["javascript", "collect them"],
    intro: "The first block collects the numbers. The second shows how to read them.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "find the 75th percentile",
        src: "const visits = [2100, 5200, 1800, 2300]; // LCP in ms\nconst sorted = [...visits].sort((a, b) => a - b);\nconst p75 = sorted[Math.ceil(sorted.length * 0.75) - 1];\n\nconsole.log('average:', visits.reduce((a, b) => a + b) / visits.length);\nconsole.log('p75:', p75);",
        out: "average: 2850\np75: 2300",
        notes: [
          "One very slow visit pulls the average up. The percentile says what most people get.",
          "`sort` needs the function, because without it numbers are sorted as text."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "l",
        label: "LCP (seconds)",
        min: 0.5,
        max: 6,
        step: 0.1,
        value: 2.2
      },
      {
        id: "i",
        label: "INP (ms)",
        min: 50,
        max: 800,
        step: 10,
        value: 180
      },
      {
        id: "c",
        label: "CLS",
        min: 0,
        max: 0.5,
        step: 0.01,
        value: 0.05
      }
    ],
    run: v => { const rate = (x, g, p) => x <= g ? 'good' : x <= p ? 'needs improvement' : 'poor'; return `LCP: <b>${rate(v.l, 2.5, 4)}</b><br>INP: <b>${rate(v.i, 200, 500)}</b><br>CLS: <b>${rate(v.c, 0.1, 0.25)}</b>`; }
  },
  demos: [],
  exercises: [
    [
      "Match the fix",
      "Which metric does each help most? a) set image sizes, b) split a long click handler, c) make the server faster.",
      "Jumping, reacting, appearing.",
      "a) CLS, b) INP, c) LCP."
    ],
    [
      "Read the numbers",
      "LCP is 1.9 s in the lab and 4.6 s at the 75th percentile for real users. What do you do first?",
      "Who are the slow visitors?",
      "Split the field data by device, country and page. Then repeat the test with a slow phone and network until the lab shows the same problem."
    ]
  ],
  myths: [
    ["A score of 100 in Lighthouse means users are happy.", "It is one test on one machine. Real visits decide."],
    [
      "INP measures how fast the page loads.",
      "It measures how quickly the page reacts when people click, tap or type."
    ],
    [
      "CLS counts every movement.",
      "Movement right after a click or tap is normally excluded. Surprises are what count."
    ]
  ],
  mistakes: ["Quoting only an average.", "Optimising a lab score while real users are still slow."],
  say: "The vitals are LCP for loading, INP for responsiveness and CLS for stability, with good thresholds of 2.5 seconds, 200 milliseconds and 0.1 at the 75th percentile. I collect field data and use lab tools to debug.",
  follow: [
    "When a number is bad, I go from field data to a cause. I find the page and the device group that suffer, then repeat it on a slow phone in the lab. For LCP I split the time into server, waiting, download and render, because each part has its own fix. After the release I wait for field data before I call it done, and I set a budget so it does not slip back.",
    [
      "Why the 75th percentile?",
      "It means that at least three out of four visits were as good or better. An average can look fine while many people have a slow page."
    ],
    [
      "What replaced FID?",
      "INP, in March 2024. FID measured only the delay before the first interaction was handled. INP looks at interactions during the whole visit."
    ],
    [
      "What would you fix first?",
      "The metric that fails for the most people on the most important page. Then I choose the change with the best effect for the least work."
    ]
  ],
  check: [
    ["What usually hurts CLS?", "Images, ads or fonts that change size after first paint."],
    ["What hurts INP?", "Long tasks on the main thread."]
  ],
  quiz: [
    [
      "The lab says green and the field says red. Which do you believe?",
      "The field, because those are real visits. Use the lab to find out why."
    ],
    [
      "Why can a page with a good LCP still feel slow?",
      "It may react slowly to clicks, which INP measures, or jump around, which CLS measures."
    ]
  ],
  keys: [
    "LCP 2.5 s, INP 200 ms, CLS 0.1.",
    "Judge real users at the 75th percentile.",
    "Lab finds causes. Field shows the truth."
  ],
  moreKeys: [],
  rule: "Believe real visits first, and use the lab to explain them.",
  portal: {}
});
