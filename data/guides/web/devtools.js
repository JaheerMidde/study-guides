registerGuide("devtools", {
  id: "devtools",
  track: "web",
  order: 11,
  level: "Easy",
  title: "Browser DevTools: inspect, debug and measure",
  concepts: ["devtools", "debugging", "performance"],
  goal: "You will be able to pick the right DevTools panel for any bug — CSS conflicts, JS crashes, failing API requests, slow loads or storage issues — and debug step by step without guessing. The running example is investigating a slow, broken storefront checkout.",
  expects: "Interviewers love hearing practical debugging discipline: reading the Computed styles panel instead of guessing, setting conditional breakpoints instead of spamming `console.log`, throttling CPU/network to simulate real phones, and measuring before and after every change.",
  ask: [
    "How do you find out why a CSS style is not being applied?",
    "How do you debug JavaScript without scattering `console.log` everywhere?",
    "How do you diagnose a failed or slow network request?",
    "How do you find out what is making a page feel slow or janky?"
  ],
  words: [
    ["DevTools", "The built-in toolbox inside every browser (open with `F12` or `Cmd+Option+I` on Mac)."],
    ["Elements panel", "Shows the live DOM tree (after JavaScript runs), active CSS rules and box-model spacing."],
    ["Styles vs Computed", "Styles shows every matching rule (crossed out = lost). Computed shows the single final winning value."],
    ["Console", "Shows errors, warnings and logs, and lets you run live JavaScript against the current page."],
    ["Sources panel", "Shows loaded files where you can pause code using breakpoints and step line by line."],
    ["Breakpoint", "A pause marker on a line of JS so you can inspect exact variable values right as it runs."],
    ["Conditional breakpoint", "A breakpoint that pauses *only* when an expression (like `id === 42`) is true."],
    ["Call stack", "The chain of functions that called each other to reach the currently paused line."],
    ["Network panel", "Records every HTTP request, its status, headers, payload, response body and timing bar."],
    ["Waterfall", "The staggered timeline of network bars showing which requests waited on earlier ones."],
    ["Throttling", "Artificially slowing CPU and network in DevTools to simulate an ordinary phone on mobile data."],
    ["Performance panel", "Records main-thread work, frames, layout/paint steps and long tasks over time."],
    ["Long task", "Any chunk of main-thread work lasting over `50 ms`, which delays clicks and scrolling."],
    ["Application panel", "Inspects `localStorage`, `sessionStorage`, `IndexedDB`, cookies, cache and service workers."],
    ["Source map", "A file mapping minified production code back to your original readable source lines."]
  ],
  like: [
    "A mechanic's diagnostic bay for a car",
    "When a car makes a strange noise, a good mechanic does not randomly swap tyres.",
    [
      ["Elements", "is popping the bonnet to see the live wiring after everything is assembled."],
      ["Console", "is the dashboard warning-light readout."],
      ["Sources breakpoints", "is stopping the engine in slow motion at the exact millisecond a valve fires."],
      ["Network", "is checking the fuel line — what left, what returned, and how long it waited."],
      ["Performance", "is a telemetry chart showing where the engine spent all its time."]
    ]
  ],
  flow: [
    "Reproduce the bug reliably",
    "Pick the matching DevTools panel",
    "Pause or measure on a clean profile",
    "Change one thing at a time",
    "Verify the fix with the same check"
  ],
  who: ["minimal steps", "right tool", "no extensions noise", "isolated cause", "proof"],
  read: "Debugging is a loop: start from a clear question and a baseline measurement, narrow to the right panel, change one variable, and confirm the result.",
  explain: [
    "Most beginners live in `Console` and sprinkle `console.log` everywhere. That works for tiny scripts, yet wastes time on real apps where a single breakpoint or Network inspection exposes the bug in ten seconds.",
    "Learn the job of each core panel: **Elements** (live DOM + winning CSS), **Console** (errors + quick scripts), **Sources** (step-through debugging), **Network** (status, payloads, waterfall timing), **Performance** (long tasks + frames), **Memory** (leaks) and **Application** (storage/cookies/service workers).",
    "When measuring speed, always use a **clean/incognito profile** with **CPU and network throttling** enabled. Browser extensions and fast developer laptops routinely hide slowness real visitors hit daily."
  ],
  steps: [
    [
      "Inspect DOM and CSS in Elements",
      "Right-click the element → Inspect. Look at **Styles** for crossed-out rules (overridden by the cascade) and **Computed** for the final pixel value and winning file line.",
      "Shows the exact *live* DOM created by React or JS — not just the initial HTML file."
    ],
    [
      "Check Console errors first",
      "Open Console and read the **first** red error from the top, clicking the filename link on the right to jump straight to the failing line.",
      "Later errors are often ripple effects from the first uncaught exception."
    ],
    [
      "Debug step by step with Sources breakpoints",
      "Click a line number in Sources to pause execution, then use Step Over (`F10`), Step Into (`F11`) and Watch/Scope panes to inspect live variables.",
      "Right-click a line number to add a **conditional breakpoint** (`item.id === 99`) or a **logpoint** (logs without editing source code!).",
      [
        ["Breakpoint", "Pauses here", "inspect all variables"],
        ["Conditional", "Pauses if true", "skip 999 boring iterations"],
        ["Logpoint", "Logs without pause", "no source edit / rebuild"]
      ]
    ],
    [
      "Trace requests in Network",
      "Filter by `Fetch/XHR`, tick **Preserve log** for redirects or reloads, and inspect Status, Headers, Payload, Response and Timing.",
      "Tick **Disable cache** while debugging so you always see fresh responses instead of stale copies."
    ],
    [
      "Simulate real users with throttling",
      "In Network choose Slow/Fast 4G; in Performance choose `4×` or `6×` CPU slowdown; in Device toolbar check narrow phone widths.",
      "A bundle that parses in 80 ms on a MacBook Pro can block input for 500 ms on a mid-range Android phone."
    ],
    [
      "Find slowness in Performance",
      "Record the slow interaction (click, scroll or reload), then look for red-cornered **Long Tasks** (> 50 ms) and purple **Layout / Forced reflow** markers.",
      "Clicking a bar shows the bottom-up call tree pointing directly to the expensive function."
    ],
    [
      "Inspect state in Application and Memory",
      "Use **Application** to view/clear cookies, `localStorage`, `IndexedDB` and service workers. Use **Memory → Heap snapshot** to catch detached DOM leaks.",
      "Stale service workers or old cached storage explain countless 'works on my machine' bug reports."
    ],
    [
      "Read production traces with private source maps",
      "Upload source maps directly to your error tracker (like Sentry) and **do not** serve `.map` files publicly if you don't want source code exposed.",
      "Gives engineers readable stack traces pointing to real files and line numbers without exposing internals to everyone."
    ]
  ],
  detail: {
    gives: "DevTools lets you inspect exact live state, step through logic, read real HTTP traffic and pinpoint CPU bottlenecks with zero guesswork.",
    not: "DevTools lab recordings on one laptop do not replace real-user monitoring (RUM) across varied phones, countries and networks.",
    cards: {
      1: {
        rows: [
          ["Elements", "DOM & CSS", "Why is this box misaligned or invisible?"],
          ["Sources", "JS debugger", "What value does `price` hold right here?"],
          ["Network", "HTTP traffic", "Did the API return `401`, `404` or slow JSON?"],
          ["Performance", "Main thread", "Why did clicking this tab freeze for 400 ms?"],
          ["Application", "Storage", "What cookie or service worker is cached?"]
        ],
        read: "Match the symptom to the panel before editing a single line of code."
      }
    },
    points: {
      4: [
        "Right-click any request → **Copy as cURL** to replay or share the exact request with a backend teammate.",
        "Open **Timing** to separate DNS, TCP/TLS, Waiting for server response (TTFB) and Content Download.",
        "Enable **Preserve log** before reproducing login or redirect bugs so earlier requests don't vanish."
      ]
    }
  },
  tables: [
    {
      at: 3,
      title: "Faster debugging than `console.log`",
      head: ["Feature", "Where", "Why it beats `console.log`"],
      rows: [
        ["Conditional breakpoint", "Sources → right-click line", "Stops only when `user.role === 'admin'`"],
        ["Logpoint", "Sources → Add logpoint", "Prints values without editing code or rebuilding"],
        ["Pause on exceptions", "Sources → octagon icon", "Stops at the exact crashing line with full stack"],
        ["`console.table(arr)`", "Console", "Renders arrays of objects as readable columns"],
        ["`$0`", "Console", "Refers to the element currently selected in Elements"]
      ],
      note: "Combine `console.log({ age, total })` (curly braces!) when you *do* log so values are printed with their variable names automatically."
    },
    {
      at: 6,
      title: "Reading a Performance trace quickly",
      head: ["Colour in flame chart", "Meaning", "Typical fix"],
      rows: [
        ["Yellow", "JavaScript execution", "Do less work, memoise, split or move to worker"],
        ["Purple", "Layout / Style recalculation", "Batch reads/writes, simplify selectors, virtualise"],
        ["Green", "Paint & compositing", "Animate `transform`/`opacity` instead of `top`/`left`"],
        ["Red corner triangle", "Long task (> 50 ms)", "Break into chunks or defer non-urgent work"]
      ],
      note: "Do not guess what is slow: record, zoom into the biggest yellow/purple bar, and fix the *widest* task first."
    }
  ],
  more: {
    1: {
      how: "Click any element in Elements, then run this in Console.",
      lang: "js",
      code: "console.log($0?.tagName, getComputedStyle($0).display);",
      see: "`$0` is a built-in DevTools shortcut for the currently selected DOM node."
    },
    5: {
      trade: "Testing in a regular browser profile with 10 extensions adds fake script time and skewed network timings; always use an incognito/clean profile for perf recordings."
    },
    6: {
      how: "Paste in Console to list the 5 slowest files loaded on the current page.",
      lang: "js",
      code: "console.table(performance.getEntriesByType('resource').sort((a,b) => b.duration - a.duration).slice(0,5).map(r => ({ file: r.name.split('/').pop(), ms: Math.round(r.duration) })));",
      see: "A neat table highlighting which assets took the longest to fetch."
    }
  },
  staff: [
    "Follow the scientific loop: **question → baseline measurement → single change → re-measure**. Changing three things at once leaves you unable to tell which change helped or hurt.",
    "In Performance recordings, zoom straight to **long tasks (> 50 ms)** during the slow interaction and trace down the flame chart to the exact function causing JS or layout cost — and focus only on the biggest bottlenecks.",
    "Always benchmark inside a **clean profile** (no extensions) with representative CPU/network throttling so results reflect real users rather than a developer workstation.",
    "Treat **source maps** as production infrastructure: upload them privately during CI builds to your error monitoring service so stack traces point to real TypeScript/React lines without publicly shipping raw source."
  ],
  deeper: {
    titles: [
      "Measure, change one thing, re-measure",
      "Follow long tasks to root cause",
      "Isolate from extensions & fast laptops",
      "Private source maps for production"
    ],
    next: ["page-load", "vitals", "dom-events"]
  },
  practice: {
    title: "How senior engineers debug faster",
    after: 1,
    points: [
      ["Reproduce on the smallest case", "Use Network 'Copy as cURL' or a minimal code snippet to split frontend vs backend bugs in seconds."],
      ["Keep DevTools open cleanly", "Toggle `Shift+Esc` in Chrome to see tab memory/CPU usage, and watch the Network Status column before reading frontend code."],
      ["Use Coverage to find dead code", "Open Command Menu (`Cmd+Shift+P`) → **Show Coverage** to see how much shipped JS/CSS never even ran on load."]
    ]
  },
  senior: {
    layers: {
      title: "Debugging traps to watch for",
      head: ["Trap", "Why it misleads you", "Better habit"],
      rows: [
        ["Testing without throttling", "Hides slow JS/image loads on mid-tier phones", "Enable `4×` CPU + 4G throttling"],
        ["Debugging with extensions on", "Injected scripts bloat Performance traces", "Use an incognito / clean Chrome profile"],
        ["Reading only DevTools cache-hit load", "Gives fake 0 ms network timings", "Test both cold (`Disable cache`) & warm visits"],
        ["Reading the *last* Console error", "Usually a side effect of the first throw", "Fix the very first error at the top"],
        ["Forgetting `Preserve log`", "Redirects clear the failing API request", "Tick `Preserve log` in Network & Console"],
        ["Shipping `.map` files publicly", "Exposes full unminified source on public CDN", "Upload source maps privately to error tracker"]
      ],
      note: "The single biggest time-saver in DevTools is checking **Network** and **the first Console error** before reading your own code."
    },
    groups: [
      [
        "Power shortcuts worth knowing",
        [
          ["`Cmd+Shift+P` (Command Menu)", "Jump straight to Coverage, Rendering (paint flashing / layout shifts), or screenshot capture."],
          ["DOM breakpoints", "Right-click a node → Break on → subtree modifications to find *what code* moved or deleted an element."]
        ]
      ]
    ],
    measure: [
      "**Before/after numbers:** always record TTFB, LCP or task duration before editing code.",
      "**Heap snapshot diff:** take Snapshot 1 → open/close modal 5 times → Snapshot 2 → compare retained detached nodes.",
      "**Coverage report:** percentage of unused bytes on initial load."
    ],
    code: {
      lang: "js",
      src: "const [nav] = performance.getEntriesByType('navigation');\nconsole.log('TTFB:', Math.round(nav.responseStart), 'ms | DCL:', Math.round(nav.domContentLoadedEventEnd), 'ms');",
      see: "Two baseline timings in milliseconds for the current page load (TTFB and DOMContentLoaded)."
    },
    add: "Senior engineers debug systematically with measurements, clean profiles, throttling, conditional/DOM breakpoints and private source maps — and confirm every fix with a matching before/after trace."
  },
  sources: [
    ["Chrome DevTools official docs", "https://developer.chrome.com/docs/devtools"],
    ["MDN: What are browser developer tools?", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools"],
    ["web.dev: Performance analysis reference", "https://developer.chrome.com/docs/devtools/performance/reference"]
  ],
  code: `// Paste into the Console of any page
// 1. Which files took longest to load?
const slow = performance.getEntriesByType('resource')
  .sort((a, b) => b.duration - a.duration)
  .slice(0, 5)
  .map(r => ({ file: r.name.split('/').pop().slice(0, 40), ms: Math.round(r.duration) }));
console.table(slow);

// 2. How long did the first byte of the page take?
const [page] = performance.getEntriesByType('navigation');
console.log('First byte:', Math.round(page.responseStart), 'ms');

// 3. Time your own code
performance.mark('start');
document.querySelectorAll('*').length;
console.log('Took', performance.measure('count', 'start').duration.toFixed(2), 'ms');`,
  walk: [
    "`performance.getEntriesByType('resource')` gives exact timing entries for every script, CSS file and image loaded.",
    "Sorting by `duration` and calling `console.table` spots the top 5 slowest assets immediately.",
    "`navigation[0].responseStart` measures Time to First Byte (TTFB) directly from the browser.",
    "`performance.mark` and `performance.measure` create named timings that even show up inside the Performance panel!"
  ],
  blocks: {
    main: ["javascript", "measure slowest files, TTFB and custom marks"],
    intro: "Paste the first block into any browser Console to inspect real timings, then try the two quick inspection snippets.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "object-shorthand logging with names",
        src: "const items = 3, subtotal = 1200, discount = 200;\nconsole.log({ items, subtotal, discount, total: subtotal - discount });",
        out: "{ items: 3, subtotal: 1200, discount: 200, total: 1000 }",
        notes: [
          "Wrapping values in `{ ... }` labels every value automatically — far easier to scan than `console.log(3, 1200, 200)`."
        ]
      },
      {
        lang: "javascript",
        title: "group related logs neatly",
        src: "console.group('Checkout calc');\nconsole.log('items:', 3);\nconsole.log('total:', 1000);\nconsole.groupEnd();",
        notes: [
          "Use `console.groupCollapsed(...)` to keep noisy diagnostic output folded cleanly until needed."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sym", label: "What broke?", options: ["CSS rule ignored / wrong colour", "JS variable has wrong value", "API returned error or hangs", "Clicking button freezes screen", "Old data stuck after logout", "Memory grows over time"] }
    ],
    run: v => {
      const m = {
        "CSS rule ignored / wrong colour": "<b>Elements → Styles &amp; Computed.</b> Look for crossed-out rules and click the file link on the winning declaration.",
        "JS variable has wrong value": "<b>Sources → Breakpoint (or Conditional breakpoint).</b> Inspect Scope &amp; Call stack live instead of editing in <code>console.log</code>.",
        "API returned error or hangs": "<b>Network → Fetch/XHR.</b> Check Status, Payload, Response and Timing (use Preserve log for redirects).",
        "Clicking button freezes screen": "<b>Performance panel.</b> Record the click with 4× CPU throttling and zoom into the longest yellow/purple task (> 50 ms).",
        "Old data stuck after logout": "<b>Application panel.</b> Inspect cookies, <code>localStorage</code>, Cache Storage and registered service workers.",
        "Memory grows over time": "<b>Memory → Heap snapshot.</b> Capture before and after repeating the action and filter for <code>Detached</code> nodes."
      };
      return m[v.sym];
    }
  },
  demos: [
    {
      title: "Throttle reality check",
      read: "Estimate how a 300 KB JS bundle feels on a fast laptop vs a real mobile phone.",
      controls: [
        { id: "mb", label: "JS download size (KB, compressed)", min: 50, max: 1500, step: 50, value: 300 },
        { id: "net", label: "Network profile", options: ["Office Wi-Fi (50 Mbps)", "Fast 4G (9 Mbps)", "Slow 4G (1.6 Mbps)", "Slow 3G (0.4 Mbps)"] }
      ],
      run: v => {
        const mbps = { "Office Wi-Fi (50 Mbps)": 50, "Fast 4G (9 Mbps)": 9, "Slow 4G (1.6 Mbps)": 1.6, "Slow 3G (0.4 Mbps)": 0.4 }[v.net];
        const ms = Math.round((v.mb * 8) / (mbps * 1000) * 1000);
        return `Download time alone on <b>${esc(v.net)}</b>: <b>~${ms} ms</b> (plus DNS/TLS/TTFB and mobile CPU parsing time!).`;
      }
    }
  ],
  exercises: [
    [
      "Debug a 10,000-row loop without 10,000 logs",
      "A loop crashes only when `order.id === 'BAD-9'`. Which DevTools feature pauses on just that item?",
      "Right-click the line number in Sources.",
      "A **conditional breakpoint** with expression `order.id === 'BAD-9'` (or enable Pause on Exceptions)."
    ],
    [
      "Stop a redirect wiping your failing request",
      "Clicking Sign In fails and redirects back to `/login`, wiping the Network tab before you can read the `401`. What checkbox fixes this?",
      "Look at the top toolbar of the Network tab.",
      "Tick **Preserve log** so requests stay visible across navigations."
    ],
    [
      "Find why an unrequested change happened to the DOM",
      "Something removes a `<div id=\"toast\">` unexpectedly. Which feature pauses JS the moment a node is deleted?",
      "Check the right-click menu inside Elements.",
      "A **DOM breakpoint**: right-click `#toast` → Break on → node removal."
    ]
  ],
  myths: [
    ["`console.log` is always faster than setting a breakpoint.", "Breakpoints let you inspect the entire scope and call stack instantly without editing, saving and reloading."],
    ["If it feels fast in my normal browser tab, it is fast for users.", "Fast laptops and unthrottled Wi-Fi hide slow JS parsing and big downloads experienced on mid-range phones."],
    ["Browser extensions don't affect DevTools Performance traces.", "Ad-blockers and password managers inject JS and skew timings — always profile in a clean/incognito window."],
    ["The Computed tab only shows properties you wrote yourself.", "It shows every final resolved CSS property value, including inherited and browser-default values."],
    ["Source maps must be served publicly to work in error trackers.", "Upload `.map` files privately to your monitoring tool so users don't download raw source."],
    ["DevTools Network shows `0 ms` means the server is instant.", "Usually it means the browser reused a local memory/disk cache entry."]
  ],
  mistakes: [
    "Reading the bottom Console error instead of the first error that triggered it.",
    "Profiling performance with extensions enabled and no CPU throttling.",
    "Forgetting to check **Disable cache** when debugging headers or fresh deploys.",
    "Leaving temporary `console.log` statements inside committed PR code."
  ],
  say: "I match the bug to the right DevTools panel: Elements with Styles and Computed for CSS, Console for the first error, Sources with conditional breakpoints and logpoints to step through logic without editing code, Network with Preserve log and Timing for API requests, Application for storage and service workers, and Performance for long tasks over 50 milliseconds. I always test on a clean profile with CPU and network throttling.",
  follow: [
    "My workflow is to start from a question and a baseline measurement, change one thing at a time, and re-measure. In production, I upload source maps privately to error monitoring so stack traces stay readable without exposing source code, and verify memory leaks with before-and-after heap snapshots.",
    ["Difference between Styles and Computed panels?", "Styles lists every matching rule and crosses out losers; Computed displays the single final resolved value and links to the winning line."],
    ["What is a logpoint?", "A Sources marker that logs an expression to Console whenever that line executes — no code edits, rebuilds or pausing."],
    ["How do you spot a memory leak in DevTools?", "Take a Heap Snapshot, repeat the suspect action (open/close view), take a second snapshot and filter for `Detached` DOM nodes or growing retained arrays."],
    ["Why use `Copy as cURL` in Network?", "It copies the exact URL, method, headers and body so you can reproduce or share the request directly from a terminal."]
  ],
  check: [
    ["What does a crossed-out rule in the Elements Styles panel mean?", "It matched the element, but lost the cascade to a higher-priority or later declaration."],
    ["What counts as a 'long task' in the Performance panel?", "Main-thread work taking longer than `50 ms`."]
  ],
  quiz: [
    ["How do you stop JS only on iteration `id === 42` without changing source code?", "Set a conditional breakpoint (`id === 42`) in Sources."],
    ["Which panel inspects cookies, `localStorage` and service workers?", "The Application panel."],
    ["Why record Performance traces in a clean/incognito profile?", "Browser extensions inject scripts that distort timings and flame charts."],
    ["Which checkbox keeps Network requests visible after a page redirect?", "`Preserve log`."]
  ],
  keys: [
    "Elements (Styles vs Computed) for CSS; Sources (breakpoints/logpoints) for JS.",
    "Network (Status, Timing, Preserve log, Disable cache) for HTTP requests.",
    "Performance (long tasks > 50 ms) with CPU/network throttling on a clean profile.",
    "Application for storage/cookies/service workers; Memory for heap-snapshot leaks."
  ],
  moreKeys: [
    "Start with a measurement, change one thing, and measure again.",
    "Upload source maps privately to your error tracker for readable production stack traces."
  ],
  rule: "Never guess what the browser is doing — open the matching panel, measure a baseline, change one thing, and verify.",
  portal: {
    good: [
      "The Styles panel crosses out rules that lost, and Computed shows the final value.",
      "Set a breakpoint, reload, then step through and read variables. Conditional breakpoints stop only when you need them.",
      "In Network, check the status, the request body, the response and the timing.",
      "Slow the network and CPU to get closer to an ordinary phone.",
      "The Application panel shows storage, cookies and service workers."
    ],
    code: {
      lang: "javascript",
      tags: ["devtools", "debugging", "performance"],
      src: "// Paste into the Console of any page\n// 1. Which files took longest to load?\nconst slow = performance.getEntriesByType('resource')\n  .sort((a, b) => b.duration - a.duration)\n  .slice(0, 5)\n  .map(r => ({ file: r.name.split('/').pop().slice(0, 40), ms: Math.round(r.duration) }));\nconsole.table(slow);\n\n// 2. How long did the first byte of the page take?\nconst [page] = performance.getEntriesByType('navigation');\nconsole.log('First byte:', Math.round(page.responseStart), 'ms');\n\n// 3. Time your own code\nperformance.mark('start');\ndocument.querySelectorAll('*').length;\nconsole.log('Took', performance.measure('count', 'start').duration.toFixed(2), 'ms');"
    }
  }
});
