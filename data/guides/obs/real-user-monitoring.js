registerGuide("real-user-monitoring", {
  id: "real-user-monitoring",
  track: "obs",
  order: 3,
  level: "Medium",
  title: "Real-user monitoring and performance telemetry: collecting Web Vitals, percentiles and sampling",
  concepts: ["performance", "monitoring", "web vitals", "statistics"],
  goal: "You will be able to collect performance data from real visits, send it without slowing the page, read it with percentiles instead of averages, and find the group of users who have a problem.",
  expects: "They want to hear why lab tests are not enough, when the final values are known, why p75 is used, and how you split the data. Good sampling and attribution show experience.",
  ask: [
    "How do you collect Web Vitals from real users?",
    "Why do you use percentiles and not averages?",
    "When do you send the data?",
    "How do you find the cause of a bad INP?"
  ],
  words: [
    ["RUM", "Real-user monitoring: measuring real visits in real browsers."],
    ["Lab test", "A measurement on a test machine, such as Lighthouse."],
    ["Field data", "Another word for data from real visits."],
    ["Percentile", "A position in a sorted list. p75 means that 75% of values are the same or better."],
    ["p75, p95", "The 75th and 95th percentile."],
    ["Distribution", "How values are spread, from very good to very bad."],
    ["Sampling", "Recording only a part of the visits, such as 10%."],
    ["Attribution", "Extra data that says why, such as which element was slow."],
    ["Beacon", "A small request that is sent even when the page is closing."],
    ["Segment", "A group of visits, such as 'phones in India'."],
    ["Soft navigation", "A page change inside a single-page app, without loading a new document."],
    ["CrUX", "Public data from Chrome users, used by Google."]
  ],
  like: [
    "Measuring waiting time at a hospital",
    "A test patient on a quiet morning waits five minutes. That tells you little. You ask real patients all week. The average says twenty minutes, but it hides that most wait ten and some wait two hours. So you ask: how long do three out of four wait at most? And who waits longest?",
    [
      ["The test patient", "A lab test."],
      ["Asking real patients", "RUM."],
      ["'Three out of four wait at most…'", "p75."],
      ["'Who waits longest?'", "Segments."],
      ["Asking every tenth person", "Sampling."]
    ]
  ],
  flow: [
    "1. The browser measures while the person uses the page",
    "2. Page, device and release are added",
    "3. One beacon is sent when the page is hidden",
    "4. The server calculates percentiles for each group",
    "5. You compare releases and look at the worst group"
  ],
  who: ["measure", "add context", "send once", "percentile", "compare"],
  read: "The sending happens late on purpose. INP and CLS can get worse until the person leaves, so only then is the value final.",
  explain: [
    "A lab test such as Lighthouse runs on one machine, with one network and no person. It is repeatable, so it is good for finding causes and for checks in CI. But your users have old phones, full trains and browser extensions. Real-user monitoring measures them directly. Google's `web-vitals` library does the difficult part and calls your function with LCP, INP and CLS.",
    "You then have thousands of values, and you need one number. The average is a bad choice, because a few extreme values move it, and it describes nobody. Sort the values instead, and take the one at 75%. Three of four visits are as good as this or better. This is p75, the usual measure for Web Vitals. Look at p95 too, to see the people with the worst experience. And percentiles cannot be averaged: the p75 of a week is not the average of seven daily values.",
    "The number alone does not help you fix anything. Add context: the type of page, the device, the country, the release. Then split. Often the total looks fine, but one page on cheap phones is bad. The attribution version of the library also tells you which element was the LCP and which button was slow. At high traffic, you do not need every visit. A random 10% gives nearly the same percentile at a tenth of the cost. Decide by visit and not by event, so that the data of one visit stays together."
  ],
  steps: [
    ["Collect with web-vitals", "`onLCP`, `onINP`, `onCLS` from `web-vitals/attribution`.", "Measuring these correctly yourself is surprisingly hard."],
    ["Add a little context", "Page type (not the full URL), device class, connection, release.", "Without it you cannot find the group with the problem."],
    ["Send once, at the right moment", "On `visibilitychange` to hidden, with `sendBeacon`.", "`unload` is not reliable on phones, and the values are final only at the end."],
    ["Sample by visit", "Decide once per visit, and store the rate with the data.", "It lowers cost and keeps one visit complete. You can calculate the totals later."],
    ["Read percentiles for each group", "p75 by page type and device, compared by release.", "One total number hides the problem."],
    ["Close the loop", "Reproduce in the lab, fix, release, and compare the same group again.", "Only the field shows that the fix helped real people."]
  ],
  detail: {
    gives: "The truth about speed for your own users, and a way to prove that a fix worked.",
    not: "It shows where the problem is, but not always why. And people who left before the page loaded may be missing from the data."
  },
  tables: [
    {
      at: 1,
      title: "Lab and field",
      head: ["", "Lab (Lighthouse)", "Field (RUM)"],
      rows: [
        ["Who", "One test machine", "Real people"],
        ["Same result each time?", "Nearly", "No, you need many visits"],
        ["Before the release?", "Yes", "No"],
        ["INP", "Only with scripted clicks", "Yes"],
        ["Good for", "Finding causes, CI budgets", "Setting priorities, proving success"]
      ],
      note: "If they disagree, believe the field, and use the lab to find the reason."
    },
    {
      at: 5,
      title: "Which number to use?",
      head: ["Number", "Tells you", "Be careful"],
      rows: [
        ["Average", "Total time, for cost questions", "A few extreme visits change it"],
        ["p50", "The typical visit", "Half of the people are slower"],
        ["p75", "What most people get", "The target for Web Vitals"],
        ["p95", "The worst experiences", "Needs more data to be stable"]
      ],
      note: "With fewer than a few hundred visits in a group, do not trust small changes."
    }
  ],
  more: {
    5: {
      how: "The same visits, three numbers, three stories:",
      lang: "js",
      code: "const lcp = [1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2.0, 2.2, 9.0, 12.0]; // seconds\nconst p = (list, q) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * q) - 1];\nconst average = lcp.reduce((a, b) => a + b) / lcp.length;\nconsole.log('average:', average.toFixed(1), '| p50:', p(lcp, 0.5), '| p75:', p(lcp, 0.75), '| p95:', p(lcp, 0.95));",
      out: "average: 3.4 | p50: 1.6 | p75: 2.2 | p95: 12",
      see: "No visit took about 3.4 seconds. p75 says that most are fine, and p95 shows that some people wait very long."
    }
  },
  staff: [
    "Once you're comfortable with the basics, connect speed and business: compare the conversion of fast and slow visits. Say 'is connected with', not 'causes', until an experiment proves it.",
    "Make performance part of every release: compare p75 of the new and the old version in the first hours, and stop the rollout if it gets clearly worse.",
    "Store histograms and not finished percentiles. Histograms can be added together for any period or group.",
    "In a single-page app, page changes do not create a new LCP. Measure your own time from the click to the finished view."
  ],
  deeper: {
    titles: ["Speed and business numbers", "Performance in each release", "Storing distributions", "Single-page apps"],
    next: ["vitals", "frontend-observability", "shipping-safely"]
  },
  practice: {
    title: "Read the data",
    after: 5,
    points: [
      ["Total p75 LCP: 2.3 s", "Good. Do not stop here."],
      ["Phones, product page: 4.4 s", "This is the problem."],
      ["LCP element: the main photo, requested late", "This is the cause. Put it in the HTML with high priority."]
    ]
  },
  senior: {
    layers: {
      title: "Traps in performance data",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["LCP got worse after you made a slow page usable", "People on slow phones now stay and are counted", "Look at the number of visits in each group, too"],
        ["INP is missing for many visits", "Nobody clicked", "Normal. Count how many have a value"],
        ["LCP of 60 seconds", "The page was opened in a background tab", "`web-vitals` handles this. Check your own measurements"],
        ["The numbers differ from CrUX", "Other browsers and other periods", "Compare trends, not exact values"],
        ["p75 jumps every day", "Too few visits in this group", "Use a longer period or a larger group"]
      ],
      note: "The first row is called survivorship bias: you only measure those who stayed."
    },
    groups: [["What to send, and what not", [
      ["Yes", "Metric, value, page type, device class, release, sample rate, slow element."],
      ["No", "Full URLs with ids or tokens, names, text typed by users."]
    ]]],
    measure: ["p75 and number of visits for each page type and device.", "Size and time cost of the monitoring script itself."],
    code: {
      lang: "js",
      src: "let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;\nconst all = Array.from({ length: 50000 }, () => 800 + 1500 * -Math.log(random()));\nconst p75 = (l) => [...l].sort((a, b) => a - b)[Math.ceil(l.length * 0.75) - 1];\nconst full = p75(all), sample = p75(all.filter(() => random() < 0.1));\nconsole.log('difference below 3%:', Math.abs(sample - full) / full < 0.03);",
      see: "`difference below 3%: true`. One visit in ten gives nearly the same p75."
    },
    add: "A strong answer explains when values are final, uses p75 with segments, samples by visit, uses attribution to find the cause, and knows that those who left are missing."
  },
  sources: [
    ["web-vitals library", "https://github.com/GoogleChrome/web-vitals"],
    ["web.dev: Why lab and field data can be different", "https://web.dev/articles/lab-and-field-data-differences"],
    ["MDN: Navigator.sendBeacon()", "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon"]
  ],
  code: `import { onLCP, onINP, onCLS } from 'web-vitals/attribution';

const RATE = 0.1;                                          // 10% of visits

// Decide once for each visit, so its data stays together
function isSampled() {
  let value = sessionStorage.getItem('rum');
  if (value === null) {
    value = Math.random() < RATE ? '1' : '0';
    sessionStorage.setItem('rum', value);
  }
  return value === '1';
}

const pageType = () =>                                     // a type, not the full URL
  location.pathname.startsWith('/product/') ? 'product' : location.pathname === '/' ? 'home' : 'other';

if (isSampled()) {
  const latest = new Map();                                // the newest value of each metric

  const keep = (why) => (metric) => latest.set(metric.name, {
    name: metric.name,
    value: Math.round(metric.value * 1000) / 1000,
    rating: metric.rating,                                 // good, needs-improvement, poor
    why: why(metric.attribution),
  });
  onLCP(keep((a) => a.target));                            // which element was the largest?
  onINP(keep((a) => a.interactionTarget));                 // which button was slow?
  onCLS(keep((a) => a.largestShiftTarget));                // what jumped?

  addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || latest.size === 0) return;
    navigator.sendBeacon('/rum', JSON.stringify({
      page: pageType(),
      device: matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop',
      network: navigator.connection?.effectiveType ?? 'unknown',
      release: window.__RELEASE__,
      rate: RATE,                                          // one visit stands for 1 / rate
      metrics: [...latest.values()],
    }));
    latest.clear();
  });
}

/* On the server (PostgreSQL)
SELECT page, device, release, count(*) AS visits,
       percentile_cont(0.75) WITHIN GROUP (ORDER BY value) AS p75
FROM rum WHERE metric = 'LCP' AND day > now() - interval '7 days'
GROUP BY page, device, release HAVING count(*) > 300 ORDER BY p75 DESC; */`,
  walk: [
    "The decision to sample is made once and stored for the visit.",
    "`attribution` says which element or button is responsible. This saves hours of searching.",
    "A metric can be reported more than once. The Map keeps the newest value.",
    "Everything is sent in one beacon when the page is hidden. If people come back and something changes, a second one follows.",
    "The query calculates p75 for each group and ignores groups with too few visits."
  ],
  blocks: {
    main: ["js", "Collect, sample and send Web Vitals"],
    intro: "One total number can hide the problem:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Split before you decide",
        src: "const visits = [\n  ...Array(80).fill({ device: 'desktop', lcp: 1.6 }),\n  ...Array(20).fill({ device: 'phone', lcp: 5.1 }),\n];\nconst p75 = (list) => list.map((v) => v.lcp).sort((a, b) => a - b)[Math.ceil(list.length * 0.75) - 1];\nconsole.log('all:', p75(visits));\nfor (const [device, list] of Object.entries(Object.groupBy(visits, (v) => v.device)))\n  console.log(device + ':', p75(list), '(' + list.length + ' visits)');",
        out: "all: 1.6\ndesktop: 1.6 (80 visits)\nphone: 5.1 (20 visits)",
        notes: ["The total is green, while every phone user has a bad experience."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "visits", label: "Visits each day (thousands)", min: 1, max: 500, value: 200 },
      { id: "rate", label: "Sampling rate (%)", min: 1, max: 100, value: 10 }
    ],
    run: v => {
      const n = Math.round(v.visits * 1000 * v.rate / 100);
      return `You store <b>${n.toLocaleString("en")}</b> visits a day. ${n < 1000 ? "<b style='color:#f87171'>That is little once you split it by page and device.</b>" : n > 100000 ? "<b style='color:#facc15'>Probably more than you need.</b> A lower rate costs less." : "<b style='color:#4ade80'>A good amount</b> for percentiles in several groups."}`;
    }
  },
  exercises: [
    ["Find the mistake", "A report says: 'The p75 for the week is 2.4 s, the average of the seven daily p75 values.' What is wrong?", "Can percentiles be averaged?", "No. Days have different numbers of visits and distributions. Calculate p75 from all visits or from combined histograms."],
    ["Surprising result", "You make the page 40% smaller. Now many more visits from slow countries appear, and p75 becomes worse. Was it a mistake?", "Who was missing before?", "No. People who used to leave are now included. Compare the same groups and look at the number of visits."],
    ["Choose the moment", "Why not send INP two seconds after the page has loaded?", "Can it still change?", "The slowest interaction may come later. Send the last known value when the page is hidden."]
  ],
  myths: [
    ["A green Lighthouse score means fast for users.", "It is one test on one machine."],
    ["You need data from every visit.", "A random part gives nearly the same percentile for much less money."],
    ["The average is good enough.", "It can describe a visit that nobody had."],
    ["`unload` is the right time to send.", "It often does not run on phones. Use `visibilitychange`."],
    ["Percentiles can be averaged.", "They cannot. Combine the raw data or histograms."]
  ],
  mistakes: [
    "Looking only at the total.",
    "Storing full URLs with personal data.",
    "Deciding about sampling separately for each event.",
    "Changing many things at once, so nobody knows what helped."
  ],
  say: "Lab tests are good for finding causes and for CI, but they don't tell me what real people experience. So I collect Web Vitals in the browser with the web-vitals library. INP and CLS can change until the end of the visit, so I keep the latest values and send them in one beacon when the page becomes hidden, not on unload. I add page type, device class and release, but no personal data. I read the results with percentiles. An average is moved by a few extreme visits, and p75 tells me what three of four people get or better. I also look at p95. Then I split by page and device, because a good total can hide that all phone users are slow. Attribution tells me which element or button was responsible. With high traffic I sample, for example, ten percent, decided once for each visit. After a fix I compare the same group by release. And I remember that people who left early are missing, so a better page can even make the numbers look worse at first.",
  follow: [
    "Use the example with ten visits: an average that nobody experienced.",
    ["How do you find the cause of a bad INP?", "Attribution gives the button and the phase: waiting, running the handler, or painting. Then reproduce it with a slowed-down CPU."],
    ["How do you measure page changes in a single-page app?", "Set a mark at the click and another when the new content is painted, and send the difference as your own metric."],
    ["How much data is enough?", "A few hundred visits for a first p75 in a group, and more for p95."],
    ["Do you need consent?", "It depends on the law and what you store. Ask the privacy team, and collect as little as possible."]
  ],
  check: [
    ["What does p75 = 2.2 s mean?", "Three out of four visits took 2.2 seconds or less."],
    ["When are INP and CLS final?", "When the person leaves or hides the page."]
  ],
  quiz: [
    ["Why use `sendBeacon`?", "The data is sent in the background, even while the page is closing."],
    ["How should you sample?", "Randomly and once for each visit, and store the rate."],
    ["What is attribution?", "Extra data that says which element or interaction caused the value."],
    ["Which wins if lab and field disagree?", "The field. Use the lab to find out why."]
  ],
  keys: [
    "Measure real visits, and send when the page is hidden.",
    "p75 for most people, p95 for the worst.",
    "Split by page, device and release.",
    "Sample by visit."
  ],
  moreKeys: ["Never average percentiles.", "People who left are missing from the data."],
  rule: "Ask real visits, sort the answers, and look at who waits longest.",
  portal: {
    good: [
      "Collect LCP, INP and CLS with `web-vitals/attribution`, and send them on `visibilitychange` with `sendBeacon`.",
      "Use p75 (and p95), never averages, and split by page type, device and release.",
      "Sample once for each visit, store the rate, and don't send personal data."
    ],
    code: { lang: "js", tags: ["performance", "monitoring"], src: "const p = (list, q) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * q) - 1];\np(visits, 0.75); // what three of four people get, or better" }
  }
});
