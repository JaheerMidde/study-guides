registerGuide("async-errors-boundaries", {
  id: "async-errors-boundaries",
  track: "js",
  order: 26,
  level: "Hard",
  title: "Errors across async boundaries: lost stack traces, swallowed failures and finally overrides",
  concepts: ["javascript", "async", "errors", "observability"],
  goal: "You will be able to diagnose why async errors lose their original stack traces, spot every silent swallowing path (`return` in `try`, `finally` override, detached promises, `forEach(async)`), chain root causes with `{ cause: err }` / `AggregateError`, and wire reliable end-to-end error reporting in production.",
  expects: "This Hard diagnostic question tests real production debugging scars. Interviewers expect you to trace **how** an error disappears or loses its caller stack across `setTimeout`, `Promise`, `try/catch/finally` and React Error Boundaries — and know **Error Boundaries do NOT catch async errors**!",
  ask: [
    "Why do stack traces get truncated or lost across async boundaries?",
    "Name five places where JavaScript silently swallows errors.",
    "How do `finally` overrides and `return` without `await` hide real root causes?",
    "Why don't React Error Boundaries catch `fetch` or event-handler errors, and what should?"
  ],
  words: [
    ["Async boundary", "A jump from one JS turn/call stack to another (e.g. `setTimeout`, `fetch`, `Promise.then`, event listener)."],
    ["Call stack truncation", "When an async callback runs on a *fresh empty stack*, losing the lines that originally scheduled it."],
    ["Error chaining (`{ cause }`)", "Attaching the original error inside `new Error('msg', { cause: err })` so debugging tools walk the whole chain."],
    ["`AggregateError`", "Built-in error wrapping *multiple* errors inside `.errors` (used by `Promise.any` and `Promise.allSettled` summaries)."],
    ["Swallowed failure", "A failure converted silently into `undefined`/`null`/`[]` or lost because no handler was attached."],
    ["`finally` override", "Returning a value or throwing inside `finally` replaces the pending exception from `try`/`catch`."],
    ["Lost rejection", "A rejected promise created without `.catch()` or `await` attached in the same turn."],
    ["`unhandledrejection`", "Global browser/Node event firing for unhandled rejected promises (use for telemetry!)."],
    ["`window.onerror`", "Global handler catching uncaught synchronous errors and event-handler exceptions."],
    ["React Error Boundary", "Catches errors thrown during **render / lifecycle** only — **NOT** inside `onClick`, timers or `fetch`!"],
    ["Structured logging", "Attaching `{ requestId, route, userId, cause }` instead of raw strings so incidents correlate across services."],
    ["Source map", "Maps minified production stack line numbers back to exact TypeScript/JSX source lines."]
  ],
  like: [
    "A relay race where the baton drops the address label",
    "When an error jumps across a timer or network turn, the original stack disappears unless you carry the context forward.",
    [
      ["Stack truncation", "is receiving a returned damaged parcel with no note saying *which* warehouse packed it."],
      ["`{ cause: err }`", "is stapling the original warehouse slip onto your new report so nobody loses the root trace."],
      ["`finally` override", "is a janitor writing `'all clean!'` over a fire alarm report before anyone reads it."],
      ["React Error Boundary", "is a guard watching the **render stage** only — they cannot see errors thrown in the parking lot (`onClick`, `setTimeout`, `fetch`)."]
    ]
  ],
  flow: [
    "Error occurs across async turn",
    "Keep root stack via `{ cause: err }`",
    "Avoid `finally` return/throw overrides",
    "Catch explicitly OR let global telemetry see",
    "Correlate via `requestId` + source maps"
  ],
  who: ["fresh stack", "chain intact", "no masking", "`unhandledrejection`", "debuggable prod"],
  read: "Every `catch` block must answer one question: **am I recovering deliberately, enriching with `{ cause }`, or re-throwing?** Anything else silently creates blind spots.",
  explain: [
    "When JavaScript invokes a `setTimeout` callback or DOM handler, the **call stack is completely fresh** — the lines that scheduled the callback have already popped. Modern engines attach async stack traces for `async/await` chains inside DevTools, yet **manual callbacks, `return` without `await`, and re-throwing bare `new Error(e.message)`** wipe out the root cause!",
    "Watch five classic silent swallowers: (1) `try { return fn(); } catch` (missing `await`), (2) `finally { return fallback; }` erasing thrown errors, (3) empty `catch {}`, (4) `forEach(async ...)` dropping returned promises, and (5) throwing a plain `new Error('Failed')` without **`{ cause: err }`**.",
    "In React, remember **Error Boundaries catch render-phase errors only** — async `fetch` errors, timers and `onClick` handlers bypass them unless you catch and store error state (or re-throw during render / use TanStack Query's `throwOnError`)."
  ],
  steps: [
    [
      "Preserve root stacks with `{ cause: err }`",
      "Replace `throw new Error('Save failed: ' + err.message)` with `throw new Error('Save failed', { cause: err })`.",
      "Sentry, Datadog and Node automatically print the full linked `cause` chain."
    ],
    [
      "Eliminate `try { return promise; }` misses",
      "Inside `try`, always write **`return await promise;`**. Outside `try`, plain `return promise;` is cleaner and skips an extra tick.",
      "Ensures `catch` actually runs before the function exits."
    ],
    [
      "Protect `finally` from overriding real errors",
      "Never write `return` inside `finally`. Wrap risky cleanup (`try { close(); } catch (cleanupErr) { log(cleanupErr); }`) so a cleanup crash cannot overwrite the original failure from `try`!",
      "A single `finally` throw hides a 500 database outage behind a misleading 'socket already closed' error."
    ],
    [
      "Catch unawaited fire-and-forget promises",
      "Avoid dangling async calls; if genuinely fire-and-forget (analytics beacon), attach `.catch(report)` explicitly.",
      "Stops silent unhandled rejections and noisy console crashes."
    ],
    [
      "Bridge async errors into React intentionally",
      "Remember Error Boundaries skip `fetch`, timers and event handlers. Use explicit error state (`status: 'error'`), TanStack Query `throwOnError`, or `use()` + `<Suspense>` + `<ErrorBoundary>`.",
      "Gives users a local Retry card instead of a dead button or blank page."
    ],
    [
      "Wire global safety nets + correlation IDs",
      "Register both `window.addEventListener('error', ...)` and `window.addEventListener('unhandledrejection', ...)`, attach `requestId` / `traceId` headers, and upload private **source maps**.",
      "Connects a single frontend stack frame straight to the exact backend log line."
    ]
  ],
  detail: {
    gives: "Chained `{ cause }`, guarded `finally` blocks, explicit `return await`, React async error state and global telemetry eliminate blind production failures.",
    not: "Global `unhandledrejection` handlers are a **last-resort safety net for monitoring**, not a replacement for contextual UI error handling."
  },
  tables: [
    {
      at: 3,
      title: "The 5 silent error swallowers",
      head: ["Pattern", "What gets lost", "Fix"],
      rows: [
        ["`try { return p(); } catch {}`", "Rejection skips `catch`", "`return await p();`"],
        ["`finally { return x; }`", "Erases thrown error completely", "Never `return` in `finally`"],
        ["`finally { riskyCleanup(); }`", "Cleanup throw overwrites root error", "Guard cleanup inside its own `try/catch`"],
        ["`catch (e) { throw new Error('bad'); }`", "Original stack trace destroyed", "Pass `{ cause: e }`"],
        ["`items.forEach(async ...)`", "Errors escape unawaited", "`Promise.all(items.map(...))` or `for...of`"]
      ],
      note: "Also watch `catch (e) { console.log(e); }` — logging in prod with no UI state leaves users staring at frozen spinners."
    }
  ],
  more: {
    1: {
      how: "Inspect how Node prints linked `{ cause }` chains cleanly!",
      lang: "js",
      code: "const root = new Error('ECONNREFUSED');\nconst top = new Error('Checkout failed', { cause: root });\nconsole.log(top.message, '<- caused by ->', top.cause.message);",
      out: "Checkout failed <- caused by -> ECONNREFUSED",
      see: "Error trackers automatically display *both* messages and stack traces."
    }
  },
  staff: [
    "Always **standardise an error taxonomy** at the API layer (`NetworkError`, `HttpError(status)`, `ValidationError`, `AbortError`). UI code can then branch cleanly ('retryable?' vs 'sign in again?' vs 'expected cancel') instead of regex-matching `err.message` strings!",
    "Remember **React Error Boundaries miss async/event errors** — and even inside React 19, make sure teams know *where* async failures render (route `error.tsx`, `use()` + `<ErrorBoundary>`, or query `isError`).",
    "Beware **non-Error throws** (`throw 'oops'` or `Promise.reject(404)`): always normalise unknown caught values (`err instanceof Error ? err : new Error(String(err))`) before reading `.stack` or `.message`.",
    "Preserve **`requestId` / W3C `traceparent`** across `fetch` calls so frontend Sentry events link straight to backend distributed traces."
  ],
  deeper: {
    titles: [
      "Build a typed error taxonomy",
      "React Error Boundaries skip async/events",
      "Normalise non-`Error` thrown values",
      "Correlate frontend errors with `traceparent`"
    ],
    next: ["async-await-waterfalls", "promise-internals", "testing-basics"]
  },
  practice: {
    title: "Error-handling audit checklist",
    after: 1,
    points: [
      ["No empty `catch {}`", "Every catch either recovers meaningfully, logs, or re-throws with `{ cause }`."],
      ["Guard `finally` cleanups", "Never let a failed `close()` overwrite the original root exception."],
      ["Check ESLint rules", "Enable `no-unsafe-finally`, `no-return-await` (specifically `return-await: 'in-try-catch'`) and `no-floating-promises`."]
    ]
  },
  senior: {
    layers: {
      title: "Production async error failures",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Sentry shows `'Failed to load'` with no stack", "Re-threw `new Error('...')` without `{ cause }`", "Attach `{ cause: err }`"],
        ["Real 500 hidden by `'close failed'`", "Unguarded cleanup threw inside `finally`", "Wrap cleanup in inner `try/catch`"],
        ["ErrorBoundary never caught failed `fetch`", "ErrorBoundary catches render phase only", "Store error state / use `throwOnError` / `use()`"],
        ["`err.stack` crashes logger", "Someone threw a string or `null`", "Normalise unknown caught values to `Error`"],
        ["Silent failed checkout button", "Unawaited promise / missing `catch`", "Await + show actionable Retry UI"]
      ],
      note: "ESLint's `no-unsafe-finally` rule catches `return` and `throw` inside `finally` automatically before review."
    },
    groups: [
      [
        "Two global listeners for frontend apps",
        [
          ["Sync + Async", "Attach both `error` and `unhandledrejection` on `window` and forward with private source maps."]
        ]
      ]
    ],
    measure: [
      "**Verify `cause` & source maps:** trigger a synthetic staging error and confirm readable TS lines + full `cause` chain appear in monitoring."
    ],
    code: {
      lang: "js",
      src: "function toError(raw) {\n  return raw instanceof Error ? raw : new Error(String(raw));\n}\nconsole.log(toError('boom').message, toError(new TypeError('bad')).name);",
      see: "`boom TypeError` — safe even when third-party code rejects with a plain string or object."
    },
    add: "Senior engineers trace every place async errors vanish or lose stacks, enforce `no-unsafe-finally` and `return await` in `try/catch`, preserve chains with `{ cause }`, normalise non-Error throws, handle React Error Boundary blind spots, and connect frontend logs to backend traces."
  },
  sources: [
    ["MDN: `Error` `cause`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause"],
    ["React Docs: `Component` Error Boundaries", "https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary"],
    ["MDN: `unhandledrejection`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event"]
  ],
  code: `class HttpError extends Error {
  constructor(status, message, options) {
    super(message, options);
    this.name = 'HttpError';
    this.status = status;
  }
}

async function runWithCleanup(work, cleanup) {
  let primaryError;
  try {
    return await work(); // return await keeps rejections inside try!
  } catch (err) {
    primaryError = new Error('Operation failed', { cause: err });
    throw primaryError;
  } finally {
    try {
      await cleanup();
    } catch (cleanupErr) {
      // Do NOT let cleanup override primaryError!
      if (!primaryError) throw cleanupErr;
      console.warn('cleanup warning (original error preserved):', cleanupErr.message);
    }
  }
}

runWithCleanup(
  async () => { throw new HttpError(500, 'DB down'); },
  async () => { throw new Error('socket already closed'); }
).catch(err => console.log('SURVIVED:', err.message, '| cause:', err.cause.message));`,
  walk: [
    "`return await work()` ensures rejections stay inside `try/catch`.",
    "`new Error('Operation failed', { cause: err })` preserves the exact original `HttpError` stack and status.",
    "The inner `try/catch` inside `finally` logs cleanup failures *without* masking `primaryError` — while still throwing `cleanupErr` if `work()` succeeded!"
  ],
  blocks: {
    main: ["javascript", "error chaining + safe finally cleanup without masking root errors"],
    intro: "Study the safe cleanup pattern above, then see how bare `throw` inside `finally` destroys root causes.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why unguarded finally throws erase the root error",
        src: "function broken() {\n  try { throw new Error('ROOT: DB down'); }\n  finally { throw new Error('MASK: socket closed'); }\n}\ntry { broken(); } catch (e) { console.log('only saw:', e.message); }",
        out: "only saw: MASK: socket closed",
        notes: [
          "The real outage (`ROOT: DB down`) disappeared completely from logs!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "case", label: "Failure pattern", options: ["try { return fn(); } catch {}", "finally { return fallback; }", "finally { failingCleanup(); }", "React ErrorBoundary + failed fetch", "throw new Error('fail') in catch"] }
    ],
    run: v => {
      const m = {
        "try { return fn(); } catch {}": "<b>Bug:</b> Rejection escapes <code>catch</code>.<br><b>Fix:</b> Use <code>return await fn();</code> inside <code>try</code>.",
        "finally { return fallback; }": "<b>Bug:</b> Silently erases the exception!<br><b>Fix:</b> Never <code>return</code> inside <code>finally</code>.",
        "finally { failingCleanup(); }": "<b>Bug:</b> Cleanup error masks the real root error.<br><b>Fix:</b> Wrap cleanup in inner <code>try/catch</code> when a primary error is active.",
        "React ErrorBoundary + failed fetch": "<b>Blind spot:</b> ErrorBoundary catches <i>render</i> errors only.<br><b>Fix:</b> Store error state, use TanStack Query <code>throwOnError</code>, or <code>use()</code>.",
        "throw new Error('fail') in catch": "<b>Bug:</b> Truncates root stack trace.<br><b>Fix:</b> Pass <code>{ cause: err }</code>."
      };
      return m[v.case];
    }
  },
  exercises: [
    [
      "Why didn't ErrorBoundary show my fallback?",
      "An async `fetch` inside `onClick` throws `new Error('500')`, yet the nearest `<ErrorBoundary>` never catches it. Why?",
      "Which phase does an ErrorBoundary wrap?",
      "Error Boundaries catch errors only during **render, lifecycle and constructors** — never event handlers, timers or async callbacks."
    ],
    [
      "Preserve root error over cleanup error",
      "Inside `try { await save(); } finally { await releaseLock(); }`, if both throw, how do you ensure `save`'s error isn't lost?",
      "Track whether `try` already failed.",
      "Wrap `releaseLock()` in `try/catch` inside `finally`, logging the cleanup warning if a primary error already exists."
    ],
    [
      "Chain context cleanly",
      "Rewrite `catch (e) { throw new Error('Payment error'); }` keeping full debugging history.",
      "ES2022 `Error` option.",
      "`catch (e) { throw new Error('Payment error', { cause: e }); }`"
    ]
  ],
  myths: [
    ["React Error Boundaries catch every error inside child components.", "They miss event handlers, timers, `useEffect` async errors and failed `fetch` calls."],
    ["`finally` runs cleanup harmlessly even if it throws.", "An uncaught throw or `return` inside `finally` silently destroys the original error from `try`."],
    ["Caught values in `catch (err)` are always `Error` instances.", "JS allows throwing strings, numbers or `null` — always normalise before reading `.stack`."],
    ["Wrapping `new Error('msg: ' + e.message)` keeps the original stack trace.", "It destroys the original stack! Use `{ cause: e }`."],
    ["`window.onerror` catches unhandled rejected Promises.", "Only `window.addEventListener('unhandledrejection', ...)` catches unhandled Promise rejections."]
  ],
  mistakes: [
    "Writing `return` inside `finally`.",
    "Omitting `{ cause: err }` when re-throwing domain errors.",
    "Assuming React Error Boundaries catch `onClick` or `fetch` errors.",
    "Attaching only `window.onerror` without `unhandledrejection`."
  ],
  say: "Async errors lose context across timer and promise turns, and silently disappear in five classic places: returning a promise inside try without await, returning or throwing unguarded inside finally which overwrites the root error, empty catch blocks, forEach with async callbacks, and re-throwing a bare Error without the standard cause option. In React, Error Boundaries catch only render-phase errors — never event handlers or async fetches — so I surface those explicitly with error state, throwOnError or use(). And globally I register both error and unhandledrejection handlers with source maps and request correlation IDs.",
  follow: [
    "I also enforce ESLint rules like no-unsafe-finally and return-await in-try-catch, normalise unknown caught values since JS can throw strings, and define small typed error classes so UI logic branches cleanly instead of parsing message strings.",
    ["Why does `finally` throw mask the root error?", "By spec, an abrupt completion (`return`/`throw`) in `finally` replaces any pending exception from `try` or `catch`."],
    ["Do React Error Boundaries catch `onClick` errors?", "No — only errors thrown during rendering, lifecycle methods and constructors."],
    ["How do you catch unhandled Promise rejections globally?", "`window.addEventListener('unhandledrejection', event => ...)`."],
    ["What does `new Error('msg', { cause: err })` preserve?", "The full linked original error object and its stack trace."]
  ],
  check: [
    ["Does `window.onerror` catch unhandled Promise rejections?", "No — listen for `unhandledrejection` too."],
    ["What option preserves the original error stack when re-throwing?", "`{ cause: err }`."]
  ],
  quiz: [
    ["What happens if `try` throws `E1` and `finally` throws `E2`?", "`E2` wins and `E1` is completely erased."],
    ["Do React Error Boundaries catch failed `fetch` calls inside `useEffect`?", "No."],
    ["Why normalise `err` inside `catch (err)`?", "Any value (string, number, `null`) can be thrown or rejected in JS, not just `Error` instances."],
    ["Which ESLint rule catches `return` inside `finally`?", "`no-unsafe-finally`."]
  ],
  keys: [
    "Chain errors with `{ cause: err }` — never drop original stack traces.",
    "Always `return await` inside `try/catch`; never `return`/unguarded-`throw` in `finally`.",
    "React Error Boundaries catch **render** errors only, not async/events.",
    "Wire both `error` and `unhandledrejection` globally + private source maps."
  ],
  moreKeys: [
    "Normalise unknown thrown values (`err instanceof Error ? err : new Error(...)`).",
    "Use typed errors (`HttpError`, `AbortError`) instead of matching `.message` text."
  ],
  rule: "Never mask the root failure — chain `{ cause }`, guard `finally`, and monitor both sync and promise errors.",
  portal: {
    good: [
      "Avoid the 5 swallowers: `return` w/o `await` in `try`, `finally` return/throw override, empty `catch`, `forEach(async)`, dropping `{ cause }`.",
      "React Error Boundaries skip async/events; wire both `window` `error` and `unhandledrejection`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "async", "errors", "observability"],
      src: "throw new Error('Checkout failed', { cause: err });"
    }
  }
});
