registerGuide("frontend-observability", {
  id: "frontend-observability",
  track: "obs",
  order: 1,
  level: "Easy",
  title: "What observability means for a frontend: logs, errors, metrics and traces, and why users cannot tell you what broke",
  concepts: ["observability", "monitoring", "production"],
  goal: "You will be able to explain how you find out what happens in other people's browsers: which signals to collect, what each one is good for, and how to go from 'something is wrong' to the cause.",
  expects: "They want a simple picture of the signals and a short story that connects them. It helps to say what makes the frontend special: the code runs on devices you do not own, and most users leave without telling you.",
  ask: [
    "What does observability mean for a frontend?",
    "What is the difference between logs, metrics and traces?",
    "A user says 'it doesn't work'. How do you find out why?",
    "What would you monitor first in a new app?"
  ],
  words: [
    ["Observability", "How well you can understand what happens inside a system from the data it sends out."],
    ["Monitoring", "Watching known numbers and warning when they are bad."],
    ["Signal", "A type of data you collect, such as an error or a metric."],
    ["Log", "A note about one event, with a time and details."],
    ["Error event", "A report about a failure, with the place in the code."],
    ["Metric", "A number measured over time, such as errors per minute."],
    ["Trace", "The path of one request through several systems, with the time spent in each."],
    ["Span", "One step in a trace, such as 'database query, 40 ms'."],
    ["Session", "Everything one visitor does in one visit."],
    ["Release", "The version of the code that was running."],
    ["Context", "Extra facts: page, browser, release, feature flags."],
    ["Alert", "A message that calls a person, because something needs action."]
  ],
  like: [
    "A car workshop without the car",
    "Imagine you repair cars that you never see. The driver says 'it makes a noise' or, more often, says nothing and buys another car. You can help only if the car itself records its speed, its warnings and the last kilometres.",
    [
      ["The driver who says nothing", "Most users. They just leave."],
      ["The speedometer", "Metrics."],
      ["A warning light with a code", "Error events."],
      ["The trip recorder", "Logs and session steps."],
      ["Following one part through the engine", "A trace."]
    ]
  ],
  flow: [
    "1. The browser records errors, timings and important steps",
    "2. It adds context: page, release, browser",
    "3. It sends small batches in the background",
    "4. Metrics show that something is wrong, and where",
    "5. Errors, traces and steps show why"
  ],
  who: ["record", "context", "send", "that", "why"],
  read: "Metrics answer 'is something wrong, and for how many?' The other signals answer 'why?' You need both.",
  explain: [
    "On a server you can read the logs of your own machine. Frontend code runs on thousands of devices you do not own, with other browsers, slow networks and extensions. When it fails, the error appears in a console that nobody opens. Very few users report a problem. Most try again or leave. So without data from the browser, you don't know that something is broken.",
    "There are four main signals. Errors tell you that code failed, and where. Metrics are numbers over time, such as how many checkouts succeed or how fast pages load. Logs, often called breadcrumbs in the browser, are small notes about what happened before: clicked 'Pay', request failed with 502. Traces follow one request from the click, through the API, to the database, and show where the time went.",
    "The value comes from connecting them. A good alert says: the share of successful payments fell from 97% to 80%. You open it and see that it affects only Safari and only the release from 14:05. The errors for that release show one new message, and the steps before it show that it happens after choosing a saved card. In ten minutes you go from a number to a line of code. This works only if every signal has the same context: page, release, browser and a session id."
  ],
  steps: [
    ["Name the most important user actions", "For a shop: search, open a product, pay.", "You watch what matters for people and not everything that can be measured."],
    ["Collect errors first", "Uncaught errors, rejected promises and failed requests, with the release.", "It has the best value for the least work."],
    ["Measure success, not only errors", "Payments started and payments completed.", "A button that does nothing produces no error at all."],
    ["Add speed", "Core Web Vitals from real visits.", "A page that is too slow is also broken for the user."],
    ["Connect browser and server", "Send a trace id with each request.", "You can then see whether the time was lost in the browser, the network or the API."],
    ["Alert on what needs a person", "For example a falling success rate. Everything else goes into a weekly review.", "If alerts come too often, people ignore them."]
  ],
  detail: {
    gives: "You notice problems before users complain, and you can explain them.",
    not: "It does not fix anything by itself. And collecting everything costs money, slows the page and can violate privacy."
  },
  tables: [
    {
      at: 2,
      title: "Four signals, four questions",
      head: ["Signal", "Question", "Example"],
      rows: [
        ["Metric", "Is something wrong? How much?", "Checkout success 80%, normally 97%"],
        ["Error", "What failed, and where in the code?", "TypeError in `pay.ts:42`, 312 users"],
        ["Log or breadcrumb", "What happened before?", "Opened cart → chose saved card → 502"],
        ["Trace", "Where was the time spent?", "Click 2.1 s: API 1.9 s, of which database 1.7 s"]
      ],
      note: "Session replay is a fifth, optional one. It shows what the user saw, so it needs strict privacy rules."
    },
    {
      at: 1,
      title: "What makes the frontend different",
      head: ["On a server", "In a browser"],
      rows: [
        ["Your machines", "Devices you don't own"],
        ["One version is running", "Old versions stay open in tabs for days"],
        ["Logs are there by default", "Nothing arrives unless you send it"],
        ["You control the environment", "Extensions, blockers and bad networks"],
        ["Data stays inside", "You are collecting data about people, so privacy rules apply"]
      ],
      note: "Some data never arrives, because the page was closed or a blocker stopped it. Compare trends, not exact counts."
    }
  ],
  more: {
    3: {
      how: "Why counting errors is not enough:",
      lang: "js",
      code: "const hours = [\n  { time: '13:00', started: 200, paid: 194, errors: 3 },\n  { time: '14:00', started: 210, paid: 120, errors: 2 },  // the button does nothing\n];\nfor (const h of hours) {\n  const rate = Math.round((h.paid / h.started) * 100);\n  console.log(h.time, 'errors:', h.errors, '| success:', rate + '%', rate < 90 ? '<- call someone' : '');\n}",
      out: "13:00 errors: 3 | success: 97%\n14:00 errors: 2 | success: 57% <- call someone",
      see: "The number of errors went down while almost half of the payments failed. Measure whether people reach their goal."
    }
  },
  staff: [
    "Once you're comfortable with the signals, agree on names and context for the whole company, so a search works across all teams. OpenTelemetry is a common standard for this.",
    "Set a budget for monitoring itself: size of the script, number of events and cost per month. It should not make the page slow.",
    "Decide with the privacy team what is never sent: passwords, full card numbers, free text. Remove it in the browser, before sending.",
    "After each incident, ask which signal would have shown it earlier. Add that one, and delete one nobody uses."
  ],
  deeper: {
    titles: ["One language for all teams", "A budget for monitoring", "Privacy in the browser", "Learning from incidents"],
    next: ["vitals", "real-user-monitoring", "frontend-error-monitoring"]
  },
  practice: {
    title: "Plan the first week",
    after: 2,
    points: [
      ["Day 1", "Errors with release and page."],
      ["Day 2", "Started and completed, for your most important action."],
      ["Day 3", "Web Vitals, and one alert that calls a person."]
    ]
  },
  senior: {
    layers: {
      title: "From a symptom to the right signal",
      head: ["What you hear", "Look first at", "Then"],
      rows: [
        ["'It doesn't work'", "Errors for this user's session", "The steps before the error"],
        ["'It is slow'", "Web Vitals for that page and device", "A trace of the slow request"],
        ["'Sales are down'", "Success rate by browser and release", "Errors in the group that fell"],
        ["Nobody says anything", "Alerts on success rates", "The release list"]
      ],
      note: "Splitting by release and browser solves a surprising number of cases."
    },
    groups: [["Common mistakes with the data", [
      ["Only averages", "They hide a small group with a terrible experience."],
      ["No release", "You cannot see whether the last deployment caused it."],
      ["Too much", "A thousand charts, and nobody looks at them."]
    ]]],
    measure: ["Time from the start of a problem until you notice it.", "Share of incidents found by monitoring and not by users."],
    code: {
      lang: "js",
      src: "const events = [{ release: 'v41', browser: 'Safari' }, { release: 'v41', browser: 'Safari' }, { release: 'v40', browser: 'Chrome' }, { release: 'v41', browser: 'Safari' }];\nconst by = (key) => Object.entries(Object.groupBy(events, (e) => e[key])).map(([k, v]) => k + ': ' + v.length).join(', ');\nconsole.log(by('release'), '|', by('browser'));",
      see: "`v41: 3, v40: 1 | Safari: 3, Chrome: 1`. Two simple groupings already point to the new release on Safari."
    },
    add: "A strong answer starts with what users want to do, explains each signal with its question, connects them through shared context, and mentions cost and privacy."
  },
  sources: [
    ["OpenTelemetry: Observability primer", "https://opentelemetry.io/docs/concepts/observability-primer/"],
    ["Google SRE Book: Monitoring Distributed Systems", "https://sre.google/sre-book/monitoring-distributed-systems/"],
    ["MDN: Performance APIs", "https://developer.mozilla.org/en-US/docs/Web/API/Performance_API"]
  ],
  code: `// telemetry.js: one small module that all signals go through
const context = {
  release: window.__RELEASE__,                         // written by the build
  session: crypto.randomUUID(),                        // random, not a person
};
const trail = [];                                      // the last steps
let queue = [];

function record(type, data = {}) {
  queue.push({ type, at: Date.now(), page: location.pathname, ...context, ...data });
  if (queue.length >= 20) flush();
}
function flush() {
  if (!queue.length) return;
  navigator.sendBeacon('/telemetry', JSON.stringify(queue));   // also works while leaving
  queue = [];
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flush();
});

// 1. Logs: short notes, kept in the browser until something fails
export const step = (message) => { trail.push(message); if (trail.length > 20) trail.shift(); };

// 2. Errors: with the steps before them
export const reportError = (error) =>
  record('error', { name: error.name, message: error.message, stack: error.stack, trail: [...trail] });
addEventListener('error', (e) => e.error && reportError(e.error));
addEventListener('unhandledrejection', (e) => reportError(e.reason instanceof Error ? e.reason : new Error(String(e.reason))));

// 3. Metrics: did people reach their goal?
export const count = (name) => record('metric', { name });

// 4. Traces: the same id in the browser and on the server
export async function tracedFetch(url, options = {}) {
  const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const trace = hex(16), start = performance.now();
  const headers = new Headers(options.headers);
  headers.set('traceparent', '00-' + trace + '-' + hex(8) + '-01');   // W3C format
  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) step(url + ' -> ' + res.status);
    return res;
  } finally {
    record('span', { trace, url, ms: Math.round(performance.now() - start) });
  }
}

// In the checkout
async function pay(cart) {
  count('payment_started');
  step('clicked Pay');
  const res = await tracedFetch('/api/pay', { method: 'POST', body: JSON.stringify(cart) });
  if (res.ok) count('payment_completed');
}`,
  walk: [
    "All signals share the same context: release, session and page. That makes it possible to connect them.",
    "Events are collected and sent in groups. `visibilitychange` sends the rest when the user leaves.",
    "Steps stay in the browser and are sent only together with an error. This saves data and protects privacy.",
    "`payment_started` and `payment_completed` show whether people reach their goal, even if no error appears.",
    "The trace id goes to the server in a header, so both sides can be shown together. Use it only for your own API."
  ],
  blocks: {
    main: ["js", "All four signals in one small module"],
    intro: "In a real project you would use a tool such as Sentry or OpenTelemetry. This example only shows the idea. Limit the notes to what you need:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Remove private data before sending",
        src: "const clean = (text) => text\n  .replace(/[\\w.+-]+@[\\w-]+\\.[\\w.]+/g, '[email]')\n  .replace(/\\b(?:\\d[ -]?){13,19}\\b/g, '[card]')\n  .replace(/([?&](?:token|key|code)=)[^&\\s]+/gi, '$1[hidden]');\nconsole.log(clean('Login failed for ana@example.com'));\nconsole.log(clean('GET /reset?token=abc123&lang=en'));",
        out: "Login failed for [email]\nGET /reset?token=[hidden]&lang=en",
        notes: ["Filters like this miss things. The safest data is data you never collect."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "q", label: "Your question", options: ["Is something wrong?", "Where in the code did it fail?", "What did the user do before?", "Which system was slow?"] }
    ],
    run: v => {
      const a = {
        "Is something wrong?": ["Metric", "a number over time, with an alert"],
        "Where in the code did it fail?": ["Error event", "message, stack and release"],
        "What did the user do before?": ["Logs or breadcrumbs", "the last steps before the error"],
        "Which system was slow?": ["Trace", "one request with the time for each step"]
      }[v.q];
      return `<b>${a[0]}</b>: ${a[1]}.`;
    }
  },
  exercises: [
    ["Silent failure", "After a release, the 'Subscribe' button does nothing, and there are no errors. How could monitoring find it?", "What number would change?", "Count clicks or form starts and completed subscriptions. The success rate falls although there are no errors."],
    ["Choose one alert", "You may create only one alert for a shop. Which one?", "What hurts users and the business most?", "The share of started payments that are completed, compared with its normal value. It includes errors, slowness and broken buttons."],
    ["Ask better questions", "Support says: 'A customer can't log in.' Which facts do you need?", "What would you filter by?", "The time, the page, the browser and, if available, the session id. Then look at errors and steps of this session and compare with other users of the same release."]
  ],
  myths: [
    ["Users will tell us if something is broken.", "Very few do. Most leave."],
    ["No errors means everything works.", "A dead button or a very slow page creates no error."],
    ["Observability is only for servers.", "Server logs can look perfect while the page is blank in the browser."],
    ["More data is always better.", "It costs money and time, and raises privacy questions. Collect what answers a question."],
    ["Monitoring and observability are the same.", "Monitoring watches known problems. Observability also lets you ask new questions."]
  ],
  mistakes: [
    "Collecting errors without the release.",
    "Looking only at averages.",
    "Sending personal data in logs.",
    "Creating alerts that nobody reacts to."
  ],
  say: "Observability means I can understand what happens in users' browsers from the data the app sends. That's important in the frontend, because the code runs on devices I don't own, and most people don't report problems. They leave. I use four signals. Metrics tell me that something is wrong and how much, like the share of completed payments. Errors tell me what failed and where in the code. Logs or breadcrumbs show the steps before it. Traces follow one request through browser, API and database, and show where the time went. The important part is shared context: page, release, browser and session on every signal, so I can go from a number to a cause. I'd start with errors and the success rate of the most important action, because a dead button creates no error. Then I'd add Web Vitals. I alert only on things that need a person, and I keep the cost, the size of the script and privacy in mind.",
  follow: [
    "Tell it as a short story: alert, filter by release, error, steps, fix.",
    ["Build it yourself or buy it?", "Buy or use open source for errors and replay. Your own work is choosing what to measure."],
    ["How do you avoid slowing down the page?", "Load the tool late, send groups of events with `sendBeacon`, and collect only a sample of the frequent ones."],
    ["What about ad blockers?", "Some data will be missing. Sending it through your own domain helps, but respect a user's choice not to be tracked."],
    ["How long do you keep the data?", "Only as long as you need it, often 30 to 90 days for details and longer for anonymous totals."]
  ],
  check: [
    ["Which signal tells you that something is wrong?", "A metric, such as a falling success rate."],
    ["Why is context important?", "It connects the signals, so you can filter by release, page and browser."]
  ],
  quiz: [
    ["What is a trace?", "The path of one request through several systems, with the time for each step."],
    ["Why measure completed payments and not only errors?", "Some failures create no error, such as a button that does nothing."],
    ["What are breadcrumbs?", "Short notes about the steps before an error."],
    ["What should happen to personal data?", "Do not collect it, or remove it in the browser before sending."]
  ],
  keys: [
    "Metrics show that, the other signals show why.",
    "Same context on everything: page, release, browser, session.",
    "Measure whether people reach their goal.",
    "Alert only if someone must act."
  ],
  moreKeys: ["Most users never report a problem.", "Protect privacy before sending."],
  rule: "If the browser doesn't tell you, nobody will.",
  portal: {
    good: [
      "Metrics: is something wrong? Errors: where? Breadcrumbs: what happened before? Traces: which system was slow?",
      "Give every signal the same context (page, release, browser, session), so you can connect them.",
      "Measure success rates, not only errors. Alert on what needs a person, and remove private data."
    ],
    code: { lang: "js", tags: ["observability", "monitoring"], src: "count('payment_started');\nconst res = await tracedFetch('/api/pay', options);\nif (res.ok) count('payment_completed');\n// alert when completed / started falls" }
  }
});
