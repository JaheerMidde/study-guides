registerGuide("async-await-waterfalls", {
  id: "async-await-waterfalls",
  track: "js",
  order: 12,
  level: "Medium",
  title: "async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures",
  concepts: ["javascript", "async", "promises", "errors"],
  goal: "You will be able to spot and eliminate hidden `await` waterfalls (sequential awaits, `for` loops, nested fetches), run independent async work in parallel safely, fix the sneaky `return fn()` vs `return await fn()` bug, and stop swallowing errors in `try/catch` or `forEach(async ...)`. The running example is loading a user's profile page.",
  expects: "Interviewers expect practical production instincts: spotting `await` waterfalls right away, knowing `array.forEach(async ...)` does **not** wait, explaining why `return fn()` escapes `try/catch`, preserving original error causes (`{ cause: err }`), and avoiding unhandled rejections when starting promises early.",
  ask: [
    "How do accidental waterfalls happen with `async`/`await`, and how do you fix them?",
    "Why does `items.forEach(async item => ...)` fail silently?",
    "What is the difference between `return fn()` and `return await fn()` inside `try/catch`?",
    "How do you handle errors in `async`/`await` without swallowing failures or losing context?"
  ],
  words: [
    ["Waterfall", "Running independent async operations sequentially (`await a; await b;`), so total time is the *sum* instead of the *max*."],
    ["Parallel / concurrent start", "Calling `a()` and `b()` *before* awaiting them (or via `Promise.all`) so they overlap on the network."],
    ["Dependent request", "Call B genuinely needs a value returned by Call A (e.g. `user.orgId`) — must wait."],
    ["Independent request", "Call B does NOT need Call A's result — should start together."],
    ["`forEach(async ...)` trap", "`forEach` ignores returned promises, so surrounding code moves on before async work finishes and rejections escape."],
    ["`return await`", "Awaiting a promise inside `try` before returning so a rejection is caught by that `catch` block."],
    ["Swallowed error", "Catching an exception and returning `null`/`[]` silently with no log, metric or user error state."],
    ["Error cause (`{ cause: err }`)", "Standard JS feature wrapping a lower-level error in a higher-level message *without* losing the original stack trace."],
    ["Fail-open vs fail-closed", "Deciding intentionally whether a failed call falls back gracefully or stops the whole action."],
    ["Partial failure", "One widget request fails while others succeed (handled with `Promise.allSettled`)."],
    ["Concurrency limit", "Running at most `k` requests at once (e.g. 5) instead of flooding the server with 1,000 simultaneously."],
    ["Unhandled rejection", "A promise rejected with no `.catch` attached anywhere — triggers global errors/crashes."]
  ],
  like: [
    "Cooking pasta and chopping salad",
    "You have one stove and one cutting board.",
    [
      ["Sequential waterfall", "is boiling water, waiting 10 minutes staring at the pot, *then* starting to chop the salad (15 minutes total)."],
      ["Parallel async", "is putting the pot on the stove first, chopping the salad while it boils, and waiting for both (`Promise.all` → 10 minutes total)."],
      ["`forEach(async ...)`", "is sending five waiters off with orders and immediately announcing 'dinner is served!' before anyone reaches the kitchen."],
      ["Swallowed `catch {}`", "is throwing away a broken fire alarm battery instead of calling maintenance."]
    ]
  ],
  flow: [
    "Separate dependent vs independent calls",
    "Start independent promises together",
    "Wait with `Promise.all` / `allSettled`",
    "Use `return await` inside `try/catch`",
    "Re-throw with `{ cause: err }` or log"
  ],
  who: ["dependency check", "no waterfall", "parallel wait", "catch works", "keeps stack trace"],
  read: "Read every `await` line and ask: *does the line below actually need this value?* If not, you just found a waterfall.",
  explain: [
    "`async`/`await` reads like clean synchronous code, which is both its greatest strength and its biggest trap: writing `const a = await getA(); const b = await getB();` looks innocent yet cuts throughput in half compared to starting both together.",
    "The second classic trap is **`items.forEach(async ...)`**: `forEach` throws away every promise your callback returns, so errors become unhandled rejections and the outer function finishes before the work even completes. Use `Promise.all(items.map(...))` for parallel or `for...of` for intentionally sequential work.",
    "For error handling, always use **`return await`** when returning a promise inside `try/catch` (otherwise rejections skip `catch`!), preserve root stack traces with `new Error('Failed...', { cause: err })`, and never silently swallow errors inside empty `catch {}` blocks."
  ],
  steps: [
    [
      "Eliminate sequential `await` waterfalls",
      "Check dependencies: `const [user, promos] = await Promise.all([getUser(id), getPromos()])` starts both immediately. Only `await` sequentially when B truly needs A's output (e.g. `getOrg(user.orgId)`).",
      "On a page with 4 × 250 ms calls, removing the waterfall drops load time from **1,000 ms** straight to **250 ms**."
    ],
    [
      "Stop using `await` inside `for` loops (unless intentional)",
      "Replace `for (const id of ids) out.push(await load(id))` with `Promise.all(ids.map(load))` when calls are independent (and bound concurrency for huge lists!).",
      "Use sequential `for...of` strictly when order/rate-limiting demands one-at-a-time execution."
    ],
    [
      "Never write `array.forEach(async ...)`",
      "`forEach` does not await promises. Replace with `await Promise.all(arr.map(async ...))` (parallel) or `for (const x of arr) await ...` (sequential).",
      "Avoids premature completion AND silently escaped rejections."
    ],
    [
      "Remember `return await` inside `try/catch`",
      "`try { return risky(); } catch (e) { ... }` **never catches** `risky()`'s rejection — it hands the still-pending promise straight out to the caller! Write `return await risky();`.",
      "Outside `try/catch`, plain `return risky();` is fine (and skips an unnecessary microtask)."
    ],
    [
      "Keep stack traces intact with `{ cause: err }`",
      "When wrapping a low-level error with user-facing context, write `throw new Error('Could not load cart', { cause: err });`.",
      "Gives monitoring both the clean contextual message *and* the exact underlying failure stack."
    ],
    [
      "Stop swallowing failures silently",
      "Never write `catch { return []; }` on critical calls with zero logging. Either let the error bubble to an Error Boundary, return a typed Result `{ ok: false, error }`, or log/report intentionally if degrading gracefully.",
      "An empty `catch` turns a 5-second outage diagnosis into a 3-hour mystery."
    ]
  ],
  detail: {
    gives: "Parallel starts, `Promise.all`, `return await` inside `try/catch` and `{ cause: err }` make async code both dramatically faster and debuggable.",
    not: "Starting 500 requests in parallel via `Promise.all(huge.map(fetch))` is not free — bound concurrency to protect browsers and backends.",
    bars: {
      title: "Loading 3 independent 200 ms API calls",
      rows: [
        ["Sequential awaits (waterfall)", [["Users", 200], ["Cart", 200], ["Promos", 200]]],
        ["Parallel Promise.all", [["All3", 200]]]
      ],
      read: "Identical backend endpoints, **600 ms → 200 ms** just by starting all three calls before awaiting."
    }
  },
  tables: [
    {
      at: 3,
      title: "Looping over async calls",
      head: ["Pattern", "Runs how?", "Waits for all?", "Verdict"],
      rows: [
        ["`arr.forEach(async x => ...)`", "Parallel, fire-and-forget", "**No**", "Avoid (silent bugs!)"],
        ["`for (const x of arr) await fn(x)`", "One by one (sequential)", "Yes", "Good when order/limit required"],
        ["`await Promise.all(arr.map(fn))`", "All at once (parallel)", "Yes", "Best for small independent sets"],
        ["Concurrency pool (`mapLimit(arr, 5, fn)`)", "Up to 5 in flight", "Yes", "Best for large batches (50+ items)"]
      ],
      note: "Notice ESLint's `@typescript-eslint/no-misused-promises` catches `forEach(async ...)` automatically."
    }
  ],
  more: {
    4: {
      how: "Prove `return` vs `return await` in Node/Console right now.",
      lang: "js",
      code: "async function bad() { try { return Promise.reject('err'); } catch { return 'caught'; } }\nasync function good() { try { return await Promise.reject('err'); } catch { return 'caught'; } }\nPromise.all([bad().catch(e => 'escaped:' + e), good()]).then(console.log);",
      see: "`[ 'escaped:err', 'caught' ]` — only `return await` runs the `catch` block!"
    },
    5: {
      trade: "Wrapping errors with `{ cause: err }` keeps clean messages for callers *while* preserving the original stack trace for Sentry/Datadog."
    }
  },
  staff: [
    "In real React/Next.js apps, **waterfalls hide across component boundaries** too: a parent awaits `getUser()`, renders `<Dashboard>`, which mounts and *then* fires `getMetrics()`. Hoist independent fetches to the route loader/Server Component and run them together with `Promise.all` (or React `<Suspense>` streaming!).",
    "Beware **the hidden unhandled rejection when starting promises early**: if you write `const a = getA(); const b = getB(); await a; await b;` and `a` throws before you ever `await b`, `b` rejecting later triggers an `unhandledrejection`! Prefer `Promise.all([getA(), getB()])` so both are attached immediately.",
    "Distinguish **expected vs unexpected errors**: an intentional `AbortError` or a `404` on an optional widget should degrade cleanly; a `500` or schema mismatch must surface clearly to monitoring and the user.",
    "Never let a `finally` block `return` a value or `throw` blindly — a `return` inside `finally` silently erases the original thrown error!"
  ],
  deeper: {
    titles: [
      "Component-level waterfalls (parent → child)",
      "Early-start unhandled rejection trap",
      "Expected vs unexpected errors",
      "Never `return` inside `finally`"
    ],
    next: ["promise-combinators", "event-loop", "async-js"]
  },
  practice: {
    title: "Quick PR review scan for async code",
    after: 0,
    points: [
      ["Look for stacked `await`s", "Check whether line 2 truly depends on line 1."],
      ["Flag `forEach(async ...)`", "Replace with `Promise.all(map)` or `for...of`."],
      ["Flag `try { return fn(); }`", "Ensure `return await fn()` is used if `catch` should handle it."]
    ]
  },
  senior: {
    layers: {
      title: "Async/await bugs & fixes",
      head: ["Bug", "Effect", "Fix"],
      rows: [
        ["Stacked independent `await`s", "Total wait = sum of latencies", "Use `Promise.all([a(), b()])`"],
        ["`items.forEach(async ...)`", "Moves on early + unhandled rejections", "`Promise.all(items.map(...))` or `for...of`"],
        ["`try { return p(); } catch {}`", "Rejection skips `catch` completely", "Use `return await p()`"],
        ["`catch { return []; }`", "Outages hidden as 'no data'", "Log/report + surface typed error state"],
        ["`throw new Error('fail')` in catch", "Original error stack destroyed", "Pass `{ cause: err }`"],
        ["`return 'ok'` in `finally`", "Silently swallows original thrown exception", "Keep `finally` strictly for cleanup"]
      ],
      note: "A `return` inside `finally` is one of the hardest-to-spot silent error swallowers in JavaScript."
    },
    groups: [
      [
        "Avoiding premature rejection crashes",
        [
          ["Attach immediately", "Always hand concurrent promises straight to `Promise.all` / `allSettled` instead of awaiting `p1` before touching `p2`."]
        ]
      ]
    ],
    measure: [
      "**DevTools Network waterfall:** independent endpoints should start at the same left edge, not stair-stepped."
    ],
    code: {
      lang: "js",
      src: "function load() {\n  try { throw new Error('disk full'); }\n  finally { return 'silently swallowed!'; }\n}\nconsole.log(load());",
      see: "`silently swallowed!` — returning inside `finally` completely erases the thrown error!"
    },
    add: "Senior engineers spot both code-level and component-level waterfalls, avoid the `await a; await b;` unhandled-rejection trap via `Promise.all`, preserve stacks with `{ cause: err }`, enforce `return await` inside `try/catch`, and never return inside `finally`."
  },
  sources: [
    ["MDN: `async function`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function"],
    ["MDN: `Error` `cause` option", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause"],
    ["javascript.info: Error handling with promises", "https://javascript.info/promise-error-handling"]
  ],
  code: `const wait = (ms, val) => new Promise(r => setTimeout(() => r(val), ms));

// BAD: accidental waterfall (40 ms total)
async function loadSlow() {
  const user = await wait(20, { id: 1 });
  const promos = await wait(20, ['SALE']); // did NOT need user!
  return { user, promos };
}

// GOOD: start independent work together (20 ms total!)
async function loadFast() {
  try {
    const [user, promos] = await Promise.all([
      wait(20, { id: 1 }),
      wait(20, ['SALE'])
    ]);
    return { user, promos };
  } catch (err) {
    throw new Error('Failed to load profile page', { cause: err });
  }
}

// GOOD: return await keeps rejection inside try/catch
async function safeCall(fn) {
  try {
    return await fn();
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

loadFast().then(console.log);
safeCall(() => Promise.reject(new Error('timeout'))).then(console.log);`,
  walk: [
    "`loadSlow` wastes 20 ms because `promos` does not depend on `user`.",
    "`loadFast` runs both together via `Promise.all` (half the latency) and preserves original error context via `{ cause: err }`.",
    "`safeCall` uses `return await fn()` so rejections are caught instead of slipping past `catch`."
  ],
  blocks: {
    main: ["javascript", "parallel Promise.all + { cause } + return await"],
    intro: "Study the main pattern, then verify the `finally` error-swallowing trap.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "never return inside finally (erases thrown errors!)",
        src: "function badFinally() {\n  try {\n    throw new Error('real failure');\n  } finally {\n    return 'looks totally fine';\n  }\n}\nconsole.log(badFinally());",
        out: "looks totally fine",
        notes: [
          "Use `finally` strictly for cleanup (releasing locks, hiding spinners), never `return`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pattern", label: "Code pattern", options: ["await a(); await b(); (independent)", "Promise.all([a(), b()])", "arr.forEach(async x => ...)", "try { return fn(); } catch {}", "try { return await fn(); } catch {}", "try { throw e; } finally { return 1; }"] }
    ],
    run: v => {
      const m = {
        "await a(); await b(); (independent)": "<b>Waterfall bug!</b> Total time = <code>a + b</code> instead of <code>max(a, b)</code>.",
        "Promise.all([a(), b()])": "<b>Good!</b> Runs concurrently; total time = <code>max(a, b)</code> and attaches rejection handlers immediately.",
        "arr.forEach(async x => ...)": "<b>Silent bug!</b> Does NOT wait for async work and risks unhandled rejections.",
        "try { return fn(); } catch {}": "<b>Escapes <code>catch</code>!</b> Missing <code>await</code> returns the pending promise before it rejects.",
        "try { return await fn(); } catch {}": "<b>Caught properly!</b> Waits inside <code>try</code> so rejections enter <code>catch</code>.",
        "try { throw e; } finally { return 1; }": "<b>Swallows error!</b> Returning in <code>finally</code> completely erases the thrown exception."
      };
      return m[v.pattern];
    }
  },
  exercises: [
    [
      "Eliminate a mixed waterfall",
      "Given `const user = await getUser(); const prefs = await getPrefs(); const org = await getOrg(user.orgId);`, speed it up.",
      "`prefs` doesn't need `user`, while `org` does.",
      "`const [user, prefs] = await Promise.all([getUser(), getPrefs()]); const org = await getOrg(user.orgId);`"
    ],
    [
      "Fix `forEach(async ...)`",
      "Rewrite `ids.forEach(async id => { await save(id); }); console.log('All saved');` so `'All saved'` prints only after all complete.",
      "Use `Promise.all` + `map`.",
      "`await Promise.all(ids.map(id => save(id))); console.log('All saved');`"
    ],
    [
      "Preserve error stack when re-throwing",
      "Improve `catch (err) { throw new Error('Cart failed'); }` so monitoring keeps the root stack trace.",
      "Pass the standard options object to `Error`.",
      "`catch (err) { throw new Error('Cart failed', { cause: err }); }`"
    ]
  ],
  myths: [
    ["`await a(); await b();` runs `a` and `b` in parallel.", "It is a sequential waterfall — `b()` doesn't even start until `a()` finishes."],
    ["`items.forEach(async fn)` waits for every item before continuing.", "`forEach` ignores returned promises completely."],
    ["`try { return fn(); } catch` catches rejections from `fn()`.", "Without `return await fn()`, the rejection bypasses `catch`."],
    ["`const p = a(); const q = b(); await p; await q;` is identical to `Promise.all`.", "If `p` rejects first, `q` has no rejection handler yet and can trigger `unhandledrejection`."],
    ["Returning a fallback value inside `finally` is harmless.", "It silently destroys any exception thrown inside `try` or `catch`."]
  ],
  mistakes: [
    "Writing stacked `await` statements for independent network calls.",
    "Using `forEach(async ...)` instead of `Promise.all(map)` or `for...of`.",
    "Swallowing errors inside `catch { return null; }` with zero telemetry.",
    "Forgetting `{ cause: err }` when re-throwing wrapped errors."
  ],
  say: "With async/await, the easiest slowdown is an accidental waterfall — awaiting independent calls one after another or inside a loop instead of starting them together with Promise.all. I never use forEach with async because it ignores returned promises, preferring Promise.all with map for parallel work or for-of for sequential work. For error handling, I use return await inside try/catch so rejections don't escape, wrap errors with the standard cause option to preserve stack traces, avoid silent empty catches, and never return inside finally.",
  follow: [
    "I also look for hidden component waterfalls — parent fetching, mounting a child, and only then starting the child's fetch — and hoist independent fetches up to run together. And when starting promises early, I pass them straight into Promise.all or allSettled so a rejecting second promise never goes unhandled.",
    ["Why does `return await` matter inside `try/catch`?", "Without `await`, the function returns the promise immediately and leaves the `try` block before it rejects, so `catch` never executes."],
    ["Why avoid `forEach(async ...)`?", "`forEach` discards returned promises, so outer code continues early and errors escape as unhandled rejections."],
    ["Why prefer `Promise.all([a(), b()])` over `const p=a(); const q=b(); await p; await q;`?", "If `p` throws, `q` never gets awaited and can fire an `unhandledrejection` event."],
    ["How do you wrap an error without losing its original stack trace?", "`throw new Error('Context message', { cause: err });`."]
  ],
  check: [
    ["Does `items.forEach(async x => ...)` wait for all items?", "No — `forEach` ignores returned promises."],
    ["What must you write inside `try { ... } catch` when returning a promise you want caught?", "`return await fn();`."]
  ],
  quiz: [
    ["If 3 independent 200 ms calls run in `Promise.all`, roughly how long does it take?", "~200 ms (max, not sum)."],
    ["What happens if a `finally` block executes `return 'ok'` after `try` throws?", "The thrown error is completely erased and `'ok'` is returned."],
    ["What option on `new Error(msg, ...)` preserves the original error?", "`{ cause: err }`."],
    ["When IS sequential `await` inside `for...of` actually right?", "When step `i+1` depends on step `i`, or when order/rate-limiting strictly requires one at a time."]
  ],
  keys: [
    "Start independent calls together with `Promise.all` (avoid `await` waterfalls).",
    "Never use `forEach(async ...)` — use `Promise.all(map)` or `for...of`.",
    "Use `return await` inside `try/catch` so rejections are caught.",
    "Wrap errors with `{ cause: err }`, never swallow silently, never `return` in `finally`."
  ],
  moreKeys: [
    "Watch component-tree waterfalls (parent → child fetches).",
    "Pass early-started promises immediately to `Promise.all` to avoid unhandled rejections."
  ],
  rule: "At every `await`, ask *does the next line truly need this value?* — and never let `try/catch` swallow or miss a rejection.",
  portal: {
    good: [
      "Start independent calls together with `Promise.all` (no `await` waterfalls).",
      "Never use `forEach(async ...)` — use `Promise.all(map)` or `for...of`.",
      "Use `return await` inside `try/catch`, preserve stacks with `{ cause: err }`, never `return` in `finally`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "async", "promises", "errors"],
      src: "const [user, promos] = await Promise.all([getUser(id), getPromos()]);\nasync function safe(fn) { try { return await fn(); } catch (e) { return { ok: false, e }; } }"
    }
  }
});
