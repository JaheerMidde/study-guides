registerGuide("hydration-mismatch-production", {
  id: "hydration-mismatch-production",
  track: "react",
  order: 32,
  level: "Hard",
  title: "Triage a hydration mismatch that only happens in production for some users",
  concepts: ["react", "ssr", "hydration", "nextjs", "debugging"],
  replacesTitle: "What causes a hydration mismatch?",
  goal: "You will be able to explain what hydration is in plain words, list the usual reasons the server's HTML and the browser's first render disagree, and work out why it only happens for some users in production, such as different time zones, languages, browser extensions or cached pages.",
  expects: "The interviewer wants a calm, step-by-step investigation rather than a guess. Start by defining hydration so they know you understand the mechanism, then narrow down what is different about the affected users, reproduce it, and fix the root cause instead of hiding the warning.",
  ask: [
    "What is hydration, and what exactly has to match?",
    "Why would a mismatch appear only in production and only for some users?",
    "How do you reproduce it on your own machine?",
    "When is `suppressHydrationWarning` acceptable, and when is it a cover-up?"
  ],
  words: [
    ["Server-side rendering (SSR)", "The server runs your React components and sends finished HTML, so the user sees content before any JavaScript runs."],
    ["Hydration", "React in the browser walks over that existing HTML and attaches event handlers to it, instead of building the page again. For this to work, its first render must produce the same HTML."],
    ["Hydration mismatch", "The browser's first render produces different text or elements from the server's HTML. React reports an error and may re-render that part on the client."],
    ["First client render", "The very first time components run in the browser, before any `useEffect` runs. This is the render that must match the server."],
    ["useEffect", "Code that runs after the page has hydrated. A safe place to read browser-only values like the user's time zone or screen width."],
    ["Time zone", "The user's local clock offset. The same moment can be 1 January on the server (UTC) and 2 January in India."],
    ["Locale", "The user's language and region, such as `en-US` or `de-DE`. It changes how numbers and dates are formatted, for example 1,299.00 versus 1.299,00."],
    ["suppressHydrationWarning", "A prop that tells React to stop warning about a text difference on one element, one level deep. It hides the warning; it does not fix the difference."],
    ["Browser extension injection", "Extensions such as translators, password managers or Grammarly can add attributes or elements to the HTML before React hydrates."],
    ["Invalid HTML nesting", "For example a `<div>` inside a `<p>`. The browser's HTML parser silently repairs it, so the DOM no longer matches what React expects."],
    ["Cached HTML", "A CDN may store one user's server-rendered page and serve it to others. If that HTML was personalised, the next user's browser renders something different."],
    ["Source map", "A file that maps minified production code back to your original code, so production error messages point to real component names."]
  ],
  like: [
    "Two people filling in the same form from two copies of the instructions",
    "The server fills in a form and posts it to you. Your browser fills in the same form from its own copy of the instructions and checks the two match. If its copy says to write today's date and it is already tomorrow where you live, the forms differ.",
    [
      ["Server HTML", "The form the server filled in and posted."],
      ["First client render", "Your browser filling in the same form to compare."],
      ["Time zone or locale differences", "The two copies of the instructions give different answers for 'today' or 'how to write a price'."],
      ["useEffect for browser-only values", "Leaving the date box blank on both forms, then writing your local date in afterwards."]
    ]
  ],
  flow: [
    "1. Read the exact error and the component it points to (use production source maps)",
    "2. Ask what is different about the affected users: time zone, language, extensions, A/B group, logged-in state",
    "3. Reproduce locally by copying that difference (time zone override, locale, extension, cookie)",
    "4. Find the value that differs between server and first client render",
    "5. Fix the root cause: render the same thing on both sides, then update in useEffect"
  ],
  who: ["what differs", "time zone and locale", "extensions", "cached HTML", "useEffect fix"],
  read: "A hydration mismatch means the server and the browser's first render produced different HTML. Find what differs for the affected users, reproduce that difference, and make the first render identical, then update browser-only values after hydration.",
  explain: [
    "First, the idea. With server-side rendering, the server runs your components and sends real HTML, so the page appears quickly. Then React loads in the browser and hydrates: it runs the same components again and expects to produce exactly the same HTML, so it can simply attach click handlers to what is already there. If its result differs, for example the server wrote 'Jan 1' and the browser computes 'Jan 2', React reports a hydration error and may throw away and rebuild that part of the page, which costs time and can make content flicker.",
    "Why only in production, and only for some users? Because the server and the user's browser are different machines. The server usually runs in UTC with an English locale. The user might be in India, with a German browser, a translation extension, or a cookie that puts them in an A/B test. Any code that reads the time, the locale, `window`, `localStorage`, random numbers or cookies during render can give different answers on each side. In development you test on one machine where server and browser share the same clock and language, so it never shows up.",
    "So the investigation is about finding the difference. Look at the error, which in React 19 shows a diff of the mismatched content, and use production source maps to see which component it comes from. Then ask what the affected users have in common, recreate that on your machine (Chrome DevTools can override time zone and locale), and fix it properly: render something both sides agree on, such as a UTC date or a placeholder, and switch to the user-specific value in `useEffect` after hydration. Use `suppressHydrationWarning` only for a single unavoidable text node like a timestamp."
  ],
  steps: [
    [
      "Read the error properly",
      "Collect the exact message from your error tracker. React 19 prints which text or attribute differed. Upload source maps for production builds so the stack points at real component names instead of `a.b.c`.",
      "Write down the server value and the client value if the error shows them. That alone often names the cause, for example two different dates."
    ],
    [
      "Find what the affected users share",
      "Group the error reports by country, browser language, browser, logged-in state and experiment group. A cluster in UTC+5:30 points at dates. A cluster on one browser with many extensions points at injected markup.",
      "This is the step that turns 'random' into 'reproducible'."
    ],
    [
      "Reproduce it on your machine",
      "In Chrome DevTools open the Sensors panel and set a different location to override the time zone and locale, or start the browser with a different `TZ`. Try the same extensions, the same cookies and a production build (`next build && next start`), since some differences appear only with production settings.",
      "If you can reproduce it, you can prove the fix."
    ],
    [
      "Fix dates, numbers and random values at the source",
      "During render, format dates with an explicit time zone and locale that both sides agree on, or render a neutral value first and switch to the user's local value in `useEffect`. Never call `Math.random()` or `Date.now()` during render for visible content; for stable IDs use `useId()`.",
      "Why: the first client render must be a pure copy of the server render. User-specific details can arrive one moment later."
    ],
    [
      "Fix browser-only reads and invalid HTML",
      "Move reads of `window`, `localStorage`, `matchMedia` and screen size into `useEffect`, or use `useSyncExternalStore` with a `getServerSnapshot`. Check for invalid nesting like `<div>` inside `<p>` or a `<table>` without `<tbody>`; the browser repairs it silently and then the DOM no longer matches.",
      "Avoid `typeof window !== 'undefined' ? A : B` inside render. It gives A on one side and B on the other by design."
    ],
    [
      "Check caching and personalisation",
      "If the HTML is cached by a CDN, make sure personalised pages are not cached for everyone, or vary the cache by the cookie that decides the experiment. Otherwise user B's browser hydrates HTML that was made for user A.",
      "Finally, add a test that renders the component on the server and on the client under two time zones, so the bug cannot quietly return."
    ]
  ],
  detail: {
    gives: "A page whose first browser render matches the server for every user, so hydration is fast and there is no flicker or wasted re-rendering.",
    not: "`suppressHydrationWarning` does not make the content match. It only silences the warning for one element's own text, and the user still sees the value change."
  },
  tables: [
    {
      at: 2,
      title: "Who sees it, and the likely cause",
      head: ["Pattern in the reports", "Likely cause", "Fix"],
      rows: [
        ["Users far from the server's time zone", "Dates formatted with the local clock during render", "Format with a fixed time zone, or show local time in useEffect"],
        ["Users with a non-English browser", "`toLocaleString()` without an explicit locale", "Pass the locale explicitly, decided on the server"],
        ["Only some Chrome users, random pages", "Extensions injecting attributes or elements", "Confirm with a clean profile; usually ignorable for the html and body tags"],
        ["Only users in an A/B experiment", "Experiment decided on the client, or cached HTML", "Decide on the server, vary the CDN cache by the cookie"],
        ["Everyone, but only on one page", "Invalid HTML nesting or `Math.random()` in render", "Fix the markup, use `useId()`"]
      ],
      note: "Next.js and React warn about extension attributes on `<html>` and `<body>`. Those you can safely silence there, because they are not caused by your code."
    }
  ],
  more: {
    4: {
      how: "See how the same moment becomes two different dates on the server and in the browser:",
      lang: "js",
      code: "const moment = new Date(Date.UTC(2026, 0, 1, 23, 30));\nconsole.log(moment.toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium' }));\nconsole.log(moment.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' }));",
      out: "Jan 1, 2026\nJan 2, 2026",
      see: "11:30 pm in UTC is already 5 am the next day in India. If render uses the local zone, server and browser disagree."
    }
  },
  staff: [
    "Once you're comfortable with the fix, make the root cause impossible: a shared `formatDate` and `formatPrice` helper that always takes an explicit locale and time zone, plus a lint rule against calling `toLocaleString()` with no arguments in components.",
    "Treat hydration errors as a product metric. Count them per route in your error tracker and alert on spikes after a deploy, since a new mismatch often ships with a harmless-looking date change.",
    "Decide user-specific things such as locale, currency and experiment group on the server (from headers or cookies) and pass them down. Then server and client start from the same facts.",
    "Be careful with CDN caching of server-rendered pages. Any personalised HTML must either not be cached or be cached per variant, otherwise you create mismatches and can even show one user's data to another."
  ],
  deeper: {
    titles: [
      "Shared formatters that always take locale and time zone",
      "Tracking hydration errors per route after each deploy",
      "Deciding locale and experiments on the server",
      "CDN caching of personalised server-rendered HTML"
    ],
    next: ["useeffect-deps-cleanup", "use-client-bundle-bloat", "zustand-cross-user-ssr-leak"]
  },
  practice: {
    title: "Five-minute reproduction recipe",
    after: 2,
    points: [
      ["DevTools Sensors", "Set a location in another time zone and reload a production build."],
      ["Clean profile", "Open the page in a guest window with no extensions to rule them out."],
      ["Locale", "Change the browser language to German and check prices and dates."]
    ]
  },
  senior: {
    layers: {
      title: "Hydration mismatch triage",
      head: ["Signal", "Root cause", "Fix"],
      rows: [
        ["Date text differs by one day", "Local time zone used during render", "Fixed zone in render, local zone in useEffect"],
        ["Number format differs", "Default locale differs between server and browser", "Explicit locale passed from the server"],
        ["Unexpected attributes on body", "Browser extension", "Ignore or suppress on html and body only"],
        ["Different component tree", "`typeof window` branch or experiment decided on client", "Same tree first, switch after hydration"],
        ["Elements moved or missing", "Invalid HTML nesting repaired by the parser", "Fix the markup"]
      ],
      note: "Every row has the same fix shape: make the first client render a copy of the server, then change it."
    },
    groups: [
      [
        "When hiding is acceptable",
        [
          ["Timestamp text like '3 minutes ago'", "`suppressHydrationWarning` on that one element is fine, because it is expected to differ."],
          ["Anything structural", "Never hide it. A different element tree will be thrown away and rebuilt by React."]
        ]
      ]
    ],
    measure: [
      "Hydration error count per route in the error tracker, before and after the fix.",
      "Interaction to Next Paint on the affected page, since client re-rendering after a mismatch adds work."
    ],
    code: {
      lang: "js",
      src: "const serverHtml = 'Price: 1,299.00';\nconst clientHtml = 'Price: 1.299,00';\nconsole.log(serverHtml === clientHtml ? 'hydrates cleanly' : 'mismatch: ' + clientHtml);",
      see: "`mismatch: Price: 1.299,00`. A German browser formats the same number differently from an English server."
    },
    add: "A senior answer explains hydration, groups the error reports to find what the affected users share, reproduces that difference, fixes the source so the first render matches, and adds guardrails such as shared formatters, server-decided locale and per-route error tracking."
  },
  sources: [
    ["React Docs: hydrateRoot (hydration mismatches)", "https://react.dev/reference/react-dom/client/hydrateRoot"],
    ["Next.js Docs: Text content does not match server-rendered HTML", "https://nextjs.org/docs/messages/react-hydration-error"],
    ["React Docs: useSyncExternalStore (getServerSnapshot)", "https://react.dev/reference/react/useSyncExternalStore"]
  ],
  code: `'use client';
import { useEffect, useState } from 'react';

// Both server and browser format with the SAME explicit settings
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' });

export function OrderDate({ isoDate }) {
  const date = new Date(isoDate);

  // First render: identical on server and client (UTC)
  const [label, setLabel] = useState(fmt.format(date));

  useEffect(() => {
    // Runs only in the browser, after hydration: now switch to local time
    setLabel(date.toLocaleDateString(undefined, { dateStyle: 'medium' }));
  }, [isoDate]);

  return <time dateTime={isoDate}>{label}</time>;
}

// BAD: reads the local clock during render, so server and browser disagree
// export function OrderDate({ isoDate }) {
//   return <time>{new Date(isoDate).toLocaleDateString()}</time>;
// }`,
  walk: [
    "`fmt` always uses `en-US` and `UTC`, so the server and the browser produce exactly the same text on the first render.",
    "`useState(fmt.format(date))` sets that shared value as the starting label, which means hydration finds matching HTML.",
    "`useEffect` only runs in the browser, after hydration has finished, so it is safe to read the user's real time zone and locale there.",
    "The commented-out version calls `toLocaleDateString()` with no settings during render. The server uses its own zone and the browser uses the user's, so the text differs."
  ],
  blocks: {
    main: ["jsx", "Render a stable date first, then switch to local time"],
    intro: "Run this to see the same timestamp turn into two different dates. This is the most common production-only mismatch:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Same moment, two different days",
        src: "const d = new Date(Date.UTC(2026, 0, 1, 23, 30));\n// The server usually runs in UTC\nconst server = d.toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium' });\n// A user in India renders the same component in their own zone\nconst client = d.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' });\nconsole.log('server HTML:', server);\nconsole.log('client render:', client);\nconsole.log('match?', server === client);",
        out: "server HTML: Jan 1, 2026\nclient render: Jan 2, 2026\nmatch? false",
        notes: [
          "You will never see this if your laptop and your dev server share a time zone, which is why it shows up only in production."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "offset", label: "User's time zone offset from UTC (hours)", min: -10, max: 12, value: 5 },
      { id: "hour", label: "Order time in UTC (hour of day)", min: 0, max: 23, value: 23 }
    ],
    run: v => {
      const local = v.hour + v.offset;
      const dayShift = local >= 24 ? 1 : local < 0 ? -1 : 0;
      if (dayShift === 0) {
        return "<b style='color:#4ade80'>Same day on both sides.</b> This user would not see the bug, which is why it looks random.";
      }
      return `<b style='color:#f87171'>Mismatch.</b> The server writes Jan 1 but this user's browser writes Jan ${1 + dayShift || 31}. React reports a hydration error for this user only.`;
    }
  },
  exercises: [
    [
      "Explain the pattern",
      "Errors come only from users in Australia and India, and only for orders placed late in the evening UTC. What is your first suspect?",
      "What changes at midnight?",
      "A date formatted with the local time zone during render. For those users it is already the next day, so the server's HTML and the browser's first render show different dates."
    ],
    [
      "Fix a theme toggle",
      "A component renders `localStorage.getItem('theme') === 'dark' ? <Moon /> : <Sun />` during render. Why does it mismatch, and how do you fix it?",
      "Does the server have localStorage?",
      "The server has no localStorage, so it renders Sun while dark-theme users render Moon. Render a neutral state first and read localStorage in useEffect, or store the theme in a cookie the server can read."
    ],
    [
      "Is this a real bug?",
      "The error says the `<body>` has an extra `data-gr-ext-installed` attribute. What is happening?",
      "Who added that attribute?",
      "A browser extension (Grammarly) added it before hydration. It is not caused by your code; adding `suppressHydrationWarning` to `<body>` is acceptable."
    ]
  ],
  myths: [
    ["Hydration mismatches are harmless warnings.", "React may discard and rebuild that part of the page on the client, which costs time and can cause flicker or lost input."],
    ["If it works in development, the code is fine.", "Development usually runs server and browser on one machine with the same time zone and language, so the difference never appears."],
    ["`suppressHydrationWarning` fixes the mismatch.", "It only hides the warning for one element's text. The content still differs."],
    ["`typeof window !== 'undefined'` is a safe check in render.", "It is the cause: it returns different results on the server and in the browser by design."],
    ["Every mismatch is caused by your own code.", "Browser extensions and CDN-cached personalised pages cause many of them."]
  ],
  mistakes: [
    "Calling `new Date().toLocaleString()` or `Date.now()` during render.",
    "Using `Math.random()` for IDs instead of `useId()`.",
    "Reading `window` or `localStorage` during render.",
    "Putting a `<div>` inside a `<p>`.",
    "Caching personalised server HTML for every user on a CDN."
  ],
  say: "Hydration is React in the browser re-running my components over the server's HTML and attaching event handlers, which only works if its first render produces exactly the same HTML. A mismatch that appears only in production for some users almost always means something differs between the server and those users' browsers: time zone, locale, browser extensions, an experiment cookie, or cached personalised HTML. I read the exact error with production source maps, group reports to see what the affected users share, and reproduce that difference with DevTools time zone and locale overrides or a clean profile. Then I fix the source: make the first render identical, for example by formatting dates with an explicit time zone and locale, and switch to user-specific values in useEffect. I keep suppressHydrationWarning for single timestamps and extension attributes on body, and I add shared formatters and per-route hydration error tracking so it does not come back.",
  follow: [
    "Close by saying the general rule: the first client render must be a copy of the server render, and anything user-specific arrives one step later.",
    ["Why does React 19 make this easier to debug?", "It reports a single error with a diff of the mismatched content, instead of many vague warnings."],
    ["How does useSyncExternalStore help?", "Its `getServerSnapshot` argument lets you give one value for server and hydration, and the real browser value afterwards, without a mismatch."],
    ["When would you use dynamic import with ssr: false in Next.js?", "For a widget that truly cannot render on the server, such as a map that needs `window`. It renders nothing on the server, so there is nothing to mismatch."],
    ["How can a CDN cause a mismatch?", "If it caches one user's personalised HTML and serves it to another, the second user's browser renders different content from the HTML it received."]
  ],
  check: [
    ["What must be true for hydration to succeed?", "The browser's first render must produce the same HTML as the server."],
    ["Where should you read browser-only values like the user's time zone?", "In `useEffect`, after hydration (or via `useSyncExternalStore` with a server snapshot)."]
  ],
  quiz: [
    ["Which hook gives stable IDs that match on server and client?", "`useId()`."],
    ["How far does `suppressHydrationWarning` reach?", "Only the element it is on, one level deep, and only for text content differences."],
    ["Name two reasons a mismatch only happens for some users.", "Any two of: time zone, locale, browser extensions, experiment cookies, cached personalised HTML."],
    ["How can you reproduce a time zone issue in Chrome?", "DevTools Sensors panel: override the location, which sets time zone and locale."]
  ],
  keys: [
    "Hydration needs the first browser render to match the server's HTML exactly.",
    "Production-only, some-users-only means something differs between the server and those browsers.",
    "Reproduce the difference: time zone, locale, extensions, cookies, cached HTML.",
    "Render a shared value first, then switch to user-specific values in useEffect."
  ],
  moreKeys: [
    "Use suppressHydrationWarning only for single timestamps and extension attributes.",
    "Shared formatters with explicit locale and time zone prevent repeats."
  ],
  rule: "Same first render on both sides; personal details after hydration.",
  portal: {
    good: [
      "Hydration fails when the first browser render differs from server HTML; for some users that means time zone, locale, extensions, cookies or cached HTML.",
      "Reproduce the difference, render a stable value first, update in useEffect, and only suppress single timestamps."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "ssr", "hydration"],
      src: "const [label, setLabel] = useState(fmtUTC(date));\nuseEffect(() => setLabel(date.toLocaleDateString()), [date]);"
    }
  }
});
