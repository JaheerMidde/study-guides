registerGuide("frontend-error-monitoring", {
  id: "frontend-error-monitoring",
  track: "obs",
  order: 4,
  level: "Medium",
  title: "Frontend error monitoring: global handlers, error boundaries, source maps, release tagging and noise control",
  concepts: ["monitoring", "error handling", "react", "source maps"],
  goal: "You will be able to catch errors in every place where they can happen, make them readable with source maps, see which release caused them, and keep the list short enough that people still read it.",
  expects: "They want more than 'we use Sentry'. Explain which errors each handler catches and misses, why error boundaries are not enough, how source maps stay private, and how you control noise.",
  ask: [
    "How do you find out about errors in production?",
    "Which errors does an error boundary not catch?",
    "How do you read an error from minified code?",
    "The tool reports 50,000 errors a day. What do you do?"
  ],
  words: [
    ["Uncaught error", "An error that no `try/catch` handled."],
    ["Global handler", "A listener on `window` that hears about uncaught errors."],
    ["Unhandled rejection", "A failed promise that nobody handled."],
    ["Error boundary", "A React component that shows a fallback when its children fail while rendering."],
    ["Stack trace", "The list of functions that led to the error."],
    ["Minified code", "Shortened code for production, with names like `a` and `t`."],
    ["Source map", "A file that connects minified code with your original code."],
    ["Release", "The version of the code, often the commit id."],
    ["Fingerprint", "What the tool uses to decide that two errors are the same problem."],
    ["Breadcrumbs", "The steps before the error: clicks, pages, requests."],
    ["Noise", "Reports that nobody can or should act on."],
    ["Regression", "An error that was fixed and has come back."]
  ],
  like: [
    "Smoke detectors in a building",
    "One detector in the kitchen is not enough. You need them in several rooms, and each must say where it is. If they also react to toast every morning, people take out the battery, and nobody notices the real fire.",
    [
      ["Several detectors", "Global handlers, error boundaries and checks of requests."],
      ["'Second floor, room 12'", "Stack trace with a source map, and the release."],
      ["The toast", "Noise, such as errors from extensions."],
      ["Taking out the battery", "People ignore the alerts."]
    ]
  ],
  flow: [
    "1. An error happens in rendering, an event, a promise or a request",
    "2. A handler catches it and adds context",
    "3. The tool uses the source map to find the original line",
    "4. Equal errors become one issue, with a count and a release",
    "5. New or growing issues alert the team that owns the code"
  ],
  who: ["happens", "caught", "readable", "grouped", "owned"],
  read: "Each arrow can lose information. Most teams lose it at step 3 (no source maps) and step 5 (no owner).",
  explain: [
    "Errors happen in four places, and each needs its own net. Errors while React renders go to the nearest error boundary, which can show a friendly message. Errors in event handlers, timers and other code go to the global `error` event. Failed promises go to `unhandledrejection`. And failed requests often go nowhere, because `fetch` does not throw for a 500. You must check `res.ok` yourself.",
    "A report such as `t is not a function at app.9f3.js:1:48211` helps nobody. Production code is minified. A source map translates this place back to `PayButton.tsx:42`. Create source maps in the build, upload them to the monitoring tool together with the release, and do not serve them publicly, if you want to keep your code private. The release id is just as important. It tells you that an error began with version 41, so the cause is in that small list of changes.",
    "The hardest part is noise. Browser extensions, bots, lost connections and very old browsers produce thousands of reports. If the list is full of them, people stop reading it. So filter what you cannot fix, group equal errors, and count affected users and not events, because one broken tab can send a thousand. Then alert only on new errors, errors that grow quickly, and errors on important pages. Each issue gets an owner and a decision: fix, ignore with a reason, or watch."
  ],
  steps: [
    ["Set up the nets", "Global `error` and `unhandledrejection`, error boundaries, and a wrapper for requests.", "Each net catches something the others miss."],
    ["Give users a way forward", "A boundary for each part of the page, with 'Try again'.", "One broken widget should not turn the whole page white."],
    ["Make reports readable", "Upload source maps in CI for exactly this release.", "Without them you see only minified code."],
    ["Add the right context", "Release, page, browser, feature flags, and the last steps.", "Most questions are answered before you start debugging."],
    ["Remove the noise", "Ignore extensions and known harmless errors. Limit repeats for each visit.", "A short list is read. A long one is not."],
    ["Create a routine", "Alert on new and growing issues, send them to the owner, and look at the rest every week.", "A tool without a routine changes nothing."]
  ],
  detail: {
    gives: "You know about a broken release in minutes, with the line of code and the number of affected people.",
    not: "It cannot see problems without an error, such as a wrong price or a dead button. Measure success rates for those."
  },
  tables: [
    {
      at: 1,
      title: "Which net catches what?",
      head: ["Where the error happens", "Error boundary", "`window` error", "`unhandledrejection`"],
      rows: [
        ["While React renders, and in effects", "Yes", "Reported by React, depending on the version", "No"],
        ["In a click handler", "No", "Yes", "No"],
        ["In `setTimeout`", "No", "Yes", "No"],
        ["In an async function without `catch`", "No", "No", "Yes"],
        ["`fetch` answers with 500", "No", "No", "No: you must check `res.ok`"],
        ["An image or script does not load", "No", "Yes, but only with `capture: true`", "No"]
      ],
      note: "React 19 adds `onUncaughtError`, `onCaughtError` and `onRecoverableError` to `createRoot`, which are good places for reporting."
    },
    {
      at: 5,
      title: "What to do with a report",
      head: ["Report", "Decision"],
      rows: [
        ["New since the last release, many users", "Roll back or fix now"],
        ["`ChunkLoadError` after a deployment", "Reload once, and keep old files longer"],
        ["Stack points to `chrome-extension://`", "Ignore it, not your code"],
        ["`Script error.` without details", "Load that script with `crossorigin` and CORS headers"],
        ["`ResizeObserver loop` message", "Usually harmless, ignore it"],
        ["`AbortError`", "Expected when you cancel, do not report it"]
      ],
      note: "Write down why something is ignored, so that nobody has to ask again."
    }
  ],
  more: {
    5: {
      how: "A small filter that limits repeats and ignores what you can't fix:",
      lang: "js",
      code: "const ignore = [/chrome-extension:/, /AbortError/, /ResizeObserver loop/];\nconst seen = new Map();\nfunction shouldSend(error) {\n  const text = error.name + ': ' + error.message + '\\n' + (error.stack ?? '');\n  if (ignore.some((r) => r.test(text))) return false;\n  const key = error.name + error.message;\n  const n = (seen.get(key) ?? 0) + 1;\n  seen.set(key, n);\n  return n <= 3;                       // three of the same are enough for one visit\n}\nlet sent = 0;\nfor (let i = 0; i < 1000; i++) if (shouldSend({ name: 'TypeError', message: 'x is undefined' })) sent++;\nconsole.log('sent', sent, 'of 1000');\nconsole.log(shouldSend({ name: 'AbortError', message: 'The user aborted a request.' }));",
      out: "sent 3 of 1000\nfalse",
      see: "One broken loop no longer fills the list or the monthly quota."
    }
  },
  staff: [
    "Once you're comfortable with the setup, define a target, such as 99.9% of visits without an error. If it is missed, stability goes before new features.",
    "Connect ownership: map folders to teams, so that each issue goes directly to the right one.",
    "Compare the error rate of a new release with the old one during the rollout, and stop automatically if it is clearly higher.",
    "Protect personal data: no form contents, no tokens in URLs, and masked text in session replays."
  ],
  deeper: {
    titles: ["A target for error-free visits", "Issues that find their owner", "Automatic stop in a rollout", "Privacy"],
    next: ["frontend-observability", "shipping-safely", "event-loop"]
  },
  practice: {
    title: "Which net?",
    after: 1,
    points: [
      ["`onClick={() => user.name.length}` with no user", "The global `error` event."],
      ["A component reads a missing field while rendering", "The error boundary."],
      ["`await save()` fails and nobody catches it", "`unhandledrejection`."]
    ]
  },
  senior: {
    layers: {
      title: "Problems with error monitoring",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The stack shows `a.b.c`", "Source maps are missing or belong to another build", "Upload them in the same CI job, with the same release id"],
        ["One problem appears as 200 issues", "Ids in the message: 'Order 4711 failed'", "Put the id into the extra data, not into the message"],
        ["Nothing arrives from some users", "A blocker, or an error before the tool has loaded", "Send through your own domain, and a tiny early handler"],
        ["Fixed errors return", "Old tabs still run the old version", "Filter by release before you open the issue again"],
        ["The fallback hides errors", "The boundary shows a message, but nobody reports it", "Report in `componentDidCatch` or `onCaughtError`"]
      ],
      note: "The second row is easy to fix and makes the list shorter at once."
    },
    groups: [["Good error messages in code", [
      ["Cause", "`throw new Error('Could not save cart', { cause: error })` keeps the original error."],
      ["Type", "Own classes such as `ApiError` with a status make grouping and filtering easy."],
      ["Never", "An empty `catch {}`. If you handle it, say how. If not, report it."]
    ]]],
    measure: ["Share of visits without an error.", "Time from a release to the first alert.", "Number of open issues without an owner."],
    code: {
      lang: "js",
      src: "const group = (messages) => new Set(messages.map((m) => m.replace(/\\d+/g, '#'))).size;\nconst messages = ['Order 4711 failed', 'Order 4712 failed', 'Order 9 failed'];\nconsole.log(new Set(messages).size, 'issues before,', group(messages), 'after');",
      see: "`3 issues before, 1 after`. Numbers in messages split one problem into many."
    },
    add: "A strong answer knows what each net misses, ties errors to releases, keeps source maps private, counts users instead of events, and describes the routine that keeps the list useful."
  },
  sources: [
    ["React: Catching rendering errors with an error boundary", "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary"],
    ["MDN: unhandledrejection event", "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event"],
    ["Sentry: Source maps for JavaScript", "https://docs.sentry.io/platforms/javascript/sourcemaps/"]
  ],
  code: `// 1. Net for everything outside rendering
export function report(error, extra = {}) {
  const e = error instanceof Error ? error : new Error(String(error));
  if (!shouldSend(e)) return;                                  // noise filter, see above
  navigator.sendBeacon('/errors', JSON.stringify({
    name: e.name,
    message: e.message,
    stack: e.stack,
    cause: e.cause ? String(e.cause) : undefined,
    release: window.__RELEASE__,                               // the same id as the source maps
    page: location.pathname,
    steps: lastSteps(),
    ...extra,
  }));
}
window.addEventListener('error', (e) => { if (e.error) report(e.error); });
window.addEventListener('unhandledrejection', (e) => report(e.reason));

// 2. Net for requests: fetch does not throw for a 500
export class ApiError extends Error {
  constructor(url, status) { super('Request failed: ' + status); this.name = 'ApiError'; this.url = url; this.status = status; }
}
export async function getJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new ApiError(url, res.status);
  return res.json();
}

// 3. Net for rendering, with a way forward for the user
export class Boundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) {
    report(error, { area: this.props.area, componentStack: info.componentStack });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert">
        <p>This part could not be shown.</p>
        <button onClick={() => this.setState({ error: null })}>Try again</button>
      </div>
    );
  }
}

// One boundary for each independent part
<Boundary area="recommendations"><Recommendations /></Boundary>

# 4. In CI: one release id for the code and its source maps
RELEASE=$(git rev-parse --short HEAD)
npm run build                                     # creates dist/*.js and dist/*.js.map
npx sentry-cli sourcemaps inject dist
npx sentry-cli sourcemaps upload --release "$RELEASE" dist
find dist -name '*.map' -delete                   # do not publish them`,
  walk: [
    "`report` is the only place that sends errors. It filters noise and adds release, page and the last steps.",
    "Two global handlers catch errors from events, timers and promises.",
    "`getJson` turns a bad status into a real error. The message has no id in it, so grouping works.",
    "The boundary reports the error and gives the user a button. Each independent part has its own, so the rest of the page stays usable.",
    "CI uses one release id for the code and the source maps, uploads them, and removes them before publishing."
  ],
  blocks: {
    main: ["jsx", "Three nets, and source maps in CI"],
    intro: "After a deployment, old tabs ask for files that no longer exist. Handle this once:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Reload once when a chunk is missing",
        src: "const isChunkError = (e) => /ChunkLoadError|dynamically imported module|Importing a module script failed/i.test(e.name + ' ' + e.message);\n\nfunction recover(error, storage, reload) {\n  if (!isChunkError(error)) return 'report';\n  if (storage.get('reloaded')) return 'report';        // it did not help: a real problem\n  storage.set('reloaded', '1');\n  reload();\n  return 'reloading';\n}\nconst storage = new Map();\nconst error = { name: 'TypeError', message: 'Failed to fetch dynamically imported module: /pay.js' };\nconsole.log(recover(error, storage, () => {}));\nconsole.log(recover(error, storage, () => {}));",
        out: "reloading\nreport",
        notes: ["The stored mark prevents an endless reload. Delete it after the app has started well.", "In the app, pass a small wrapper around `sessionStorage`."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "where", label: "Where does it fail?", options: ["while rendering", "in a click handler", "in an async function", "fetch returns 500"] }
    ],
    run: v => ({
      "while rendering": "<b>Error boundary.</b> Show a fallback and report the error.",
      "in a click handler": "<b>The global `error` event.</b> The boundary does not see it.".replace(/`(.*?)`/, "<code>$1</code>"),
      "in an async function": "<b><code>unhandledrejection</code></b>, unless you catch it yourself.",
      "fetch returns 500": "<b style='color:#f87171'>Nobody.</b> Check <code>res.ok</code> and throw your own error."
    }[v.where])
  },
  exercises: [
    ["Why didn't we know?", "A page stays empty because an API returns 500. The monitoring tool shows nothing. Why?", "Does `fetch` throw?", "`fetch` fails only for network problems. Check `res.ok` in one shared function and throw an error."],
    ["Clean up the list", "50,000 reports a day, of which 70% come from extensions and 20% from one broken loop in a few tabs. What do you do?", "What can you fix?", "Filter extension errors, limit repeats for each visit, fix the loop, and sort the rest by affected users."],
    ["Read the stack", "All stacks show names like `t.n`. Source maps are uploaded. What could be wrong?", "Do they belong to this build?", "The release ids are different, or the files come from another build. Build once, and upload and publish exactly these files."]
  ],
  myths: [
    ["An error boundary catches everything in React.", "Not errors in event handlers, timers, promises or on the server."],
    ["Source maps must be public to be useful.", "Upload them to the tool, and delete them before publishing."],
    ["Fewer reports mean a better app.", "Perhaps the tool is blocked or the filter is too strong. Test it with a deliberate error."],
    ["Every error needs a fix.", "Some come from extensions or lost connections. Decide, and write down why."],
    ["`catch (e) { console.error(e) }` is handling.", "Nobody sees the user's console. Report it, or handle it properly."]
  ],
  mistakes: [
    "Putting ids into error messages.",
    "One boundary around the whole app.",
    "Reporting without a release.",
    "Alerts for every single error."
  ],
  say: "I use several nets, because each one misses something. Error boundaries catch errors while rendering and show a fallback for that part. The global error event catches event handlers and timers, and unhandledrejection catches failed promises. And fetch doesn't throw for a 500, so a shared request function checks the status and throws. Every report has the release, the page, the browser and the last steps. Source maps are uploaded in the same CI job with the same release id, and then deleted, so stacks are readable but our code isn't public. Then I control the noise: I filter extensions and cancelled requests, limit repeats for each visit, keep ids out of messages so grouping works, and count affected users, not events. Alerts are only for new errors, fast growth and important pages, and each issue has an owner. During a rollout I compare the error rate of the new release with the old one. And since a dead button creates no error, I also watch success rates.",
  follow: [
    "Give the list of what an error boundary misses. It is the most common follow-up.",
    ["How do you test the monitoring itself?", "Throw a test error after each deployment, and check that it arrives with a readable stack."],
    ["How do you handle errors in Server Components?", "`error.tsx` shows the fallback. The browser gets only a digest, and the server log contains the details under the same digest."],
    ["What is `Script error.`?", "A script from another origin failed, and the browser hides the details. Add `crossorigin` and CORS headers."],
    ["Should users see the error text?", "No. Show what they can do, and perhaps a short code for support."]
  ],
  check: [
    ["Which errors does an error boundary miss?", "Those in event handlers, timers, promises and server rendering."],
    ["What does a source map do?", "It connects minified code to the original file and line."]
  ],
  quiz: [
    ["Why add the release to each error?", "You can see which version caused it and limit the search to its changes."],
    ["Why not put an order number into the error message?", "Each number would create a separate issue. Put it in the extra data."],
    ["What do you do about a `ChunkLoadError` after a deployment?", "Reload once, and keep old files available for a while."],
    ["What should you count: events or users?", "Affected users. One tab can send thousands of events."]
  ],
  keys: [
    "Four nets: boundary, `error`, `unhandledrejection`, `res.ok`.",
    "Source maps: same release, uploaded, not public.",
    "Count users, and filter what you can't fix.",
    "New, growing, important: only then alert."
  ],
  moreKeys: ["Keep ids out of messages.", "Reload once for missing chunks."],
  rule: "Catch it everywhere, make it readable, and keep the list short enough to read.",
  portal: {
    good: [
      "Error boundaries for rendering, `error` for events and timers, `unhandledrejection` for promises, and `res.ok` for requests.",
      "Use one release id for code and source maps. Upload the maps in CI, and don't publish them.",
      "Filter noise, group by message without ids, count users, and alert on new or growing issues."
    ],
    code: { lang: "js", tags: ["monitoring", "errors"], src: "addEventListener('error', (e) => report(e.error));\naddEventListener('unhandledrejection', (e) => report(e.reason));\nif (!res.ok) throw new ApiError(url, res.status);" }
  }
});
