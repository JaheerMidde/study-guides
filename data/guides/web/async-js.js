registerGuide("async-js", {
  id: "async-js",
  track: "web",
  order: 10,
  level: "Easy",
  title: "Asynchronous JavaScript: callbacks, promises, async/await and fetch",
  concepts: ["async", "promises", "fetch", "errors"],
  goal: "You will be able to explain how promises and `async`/`await` handle work that finishes later, run independent requests in parallel instead of accidental waterfalls, handle HTTP errors and timeouts on `fetch`, and pick the right combinator (`all`, `allSettled`, `race`, `any`). The running example is a reliable JSON fetch helper.",
  expects: "Interviewers check four things right away: that you know `async` functions always return a promise, avoid sequential `await` waterfalls in loops, check `res.ok` because `fetch` does not reject on `404`/`500`, and cancel/timeout requests with `AbortController`.",
  ask: [
    "What is a promise and what are its three states?",
    "How do you handle errors cleanly with `async`/`await`?",
    "How do you run multiple independent requests in parallel?",
    "Why does `fetch` not throw on a `404` or `500`, and how do you cancel it?"
  ],
  words: [
    ["Synchronous", "Code running line by line where each step waits for the previous one to finish."],
    ["Asynchronous", "Work started now (like a network call or timer) that finishes later without blocking the page."],
    ["Callback", "A function passed into another function to be called once later work finishes."],
    ["Promise", "An object representing a future result in one of three states: `pending`, `fulfilled` or `rejected`."],
    ["Settled", "A promise that is no longer pending — it has either fulfilled or rejected (and can never change again)."],
    ["`async` function", "A function that always returns a promise and lets you use `await` inside."],
    ["`await`", "Pauses *only that `async` function* until the promise settles, while the rest of the page stays responsive."],
    ["Waterfall", "Accidentally running independent async calls one after another (`await a; await b;`), multiplying total wait time."],
    ["Combinator", "A helper combining multiple promises: `Promise.all`, `Promise.allSettled`, `Promise.race`, `Promise.any`."],
    ["`fetch()`", "The browser's built-in HTTP client, returning a promise that resolves to a `Response` object."],
    ["`res.ok`", "`true` when the HTTP status is `200–299`; `false` for `4xx` and `5xx` replies."],
    ["`AbortController`", "A standard object whose `signal` lets you cancel an in-flight `fetch` or event listener."],
    ["`AbortSignal.timeout(ms)`", "A built-in signal that automatically aborts a request if it takes longer than `ms` milliseconds."],
    ["Stale response / race condition", "An older slower request arriving *after* a newer faster request and overwriting fresh UI state."]
  ],
  like: [
    "Ordering coffee with a buzzer",
    "Think of a café that gives you a buzzer instead of locking the till until your latte is poured.",
    [
      ["Callback", "is shouting your name when the cup hits the counter — simple for one order, messy when three drinks depend on each other."],
      ["Promise", "is the buzzer itself: `pending` (waiting), `fulfilled` (drink ready) or `rejected` (out of oat milk)."],
      ["`await`", "is *you* sitting at your table checking your buzzer while the barista keeps serving everyone else in line."],
      ["`Promise.all`", "is waiting for *both* your coffee and your toast together instead of ordering toast only after finishing your coffee."],
      ["`AbortController`", "is cancelling your order because you have to catch a bus."]
    ]
  ],
  flow: [
    "Start async work (returns Promise)",
    "Browser waits off main thread",
    "Run independent calls together",
    "Check `res.ok` & parse JSON",
    "Handle errors, timeouts & cancels"
  ],
  who: ["JS", "network / timer", "`Promise.all`", "`fetch` guard", "`catch` + `AbortSignal`"],
  read: "Do not wait blindly: start independent work together, inspect `res.ok`, attach a timeout/cancel signal, and always handle the rejection path.",
  explain: [
    "JavaScript on a page runs on one main thread. Slow network requests or timers cannot freeze the whole screen, so JS hands you a **promise** — a placeholder for a value that arrives later.",
    "`async` and `await` are cleaner syntax built right on top of promises. One common misconception: `await` does **not** freeze the browser; it only pauses that single `async` function and frees the event loop to handle clicks and painting.",
    "With `fetch()`, remember the #1 trap: `fetch` rejects only on **network** failure or abort — a `404` or `500` is still a valid HTTP answer, so you must check `if (!res.ok) throw ...` yourself."
  ],
  steps: [
    [
      "Move from callbacks to Promises",
      "A promise settles **once** — moving from `pending` to either `fulfilled` (with a value) or `rejected` (with an error).",
      "Unlike deeply nested callbacks ('callback hell'), promises chain flatly with `.then()` and unify error handling with `.catch()`."
    ],
    [
      "Write readable code with `async` / `await`",
      "Mark a function `async` to unlock `await` inside it, and wrap awaited calls in `try / catch`.",
      "Every `async` function **always** returns a promise — even `async () => 42` returns a fulfilled promise holding `42`."
    ],
    [
      "Stop accidental sequential waterfalls",
      "If request B does **not** depend on request A, start both first and wait with `Promise.all([a, b])` instead of `await a; await b;`.",
      "Two 300 ms calls in sequence take 600 ms; together they take 300 ms. Awaiting inside a `for` loop is a classic hidden slowdown."
    ],
    [
      "Pick the right Promise combinator",
      "Use `Promise.all` when all must succeed, `Promise.allSettled` when you want every outcome even if some fail, `Promise.race` for first settled (win or fail), and `Promise.any` for first *success*.",
      "Choosing the wrong combinator causes either dropped partial UI or unhandled rejections.",
      [
        ["Promise.all", "All succeed", "fails fast on first error"],
        ["Promise.allSettled", "All finish", "reports every status"],
        ["Promise.race", "First settled", "value or error"],
        ["Promise.any", "First fulfilled", "ignores errors unless all fail"]
      ]
    ],
    [
      "Check `res.ok` on every `fetch()` call",
      "`fetch` only rejects when the network fails, DNS breaks, CORS blocks or the request aborts — **not** for HTTP `404`, `401` or `500`.",
      "Always write `if (!res.ok) throw new Error('HTTP ' + res.status)` before calling `res.json()`."
    ],
    [
      "Add timeouts and cancellation with `AbortController`",
      "Pass `{ signal: AbortSignal.timeout(5000) }` for a timeout, or `{ signal: controller.signal }` to cancel an earlier search request when the user types again.",
      "A plain `fetch()` has no built-in timeout in browsers — a hung server leaves spinners spinning forever."
    ],
    [
      "Handle failures visibly (never swallow errors)",
      "Ignore intentional `AbortError` cancellations, catch real failures, report unexpected ones to monitoring, and show the user a clear recovery action (like Retry).",
      "An empty `catch {}` hides outages for weeks while users stare at empty screens."
    ]
  ],
  detail: {
    gives: "Promises, `async`/`await`, parallel combinators and `AbortSignal` give you clean readable async flows with explicit error, timeout and cancellation paths.",
    not: "`fetch()` defaults do not give you timeouts, automatic retries, HTTP-status throwing or concurrency limits — your API client wrapper must add them.",
    code: {
      5: {
        lang: "javascript",
        src: "const res = await fetch('/api/shoes', { signal: AbortSignal.timeout(5000) });\nif (!res.ok) throw new Error(`HTTP ${res.status}`);\nconst data = await res.json();"
      }
    },
    points: {
      6: [
        "Combine a user cancel signal and a timeout with `AbortSignal.any([userController.signal, AbortSignal.timeout(5000)])`.",
        "When aborted, `fetch` rejects with `err.name === 'AbortError'` (or `'TimeoutError'` for `AbortSignal.timeout`).",
        "Don't show a scary red error banner for an intentional user-initiated abort!"
      ]
    }
  },
  tables: [
    {
      at: 4,
      title: "Which Promise combinator fits?",
      head: ["Combinator", "Resolves when", "Rejects when", "Typical use"],
      rows: [
        ["`Promise.all`", "All fulfill", "First rejects (fail-fast)", "Loading page data that all must exist"],
        ["`Promise.allSettled`", "All finish (always fulfills)", "Never", "Dashboard widgets where partial data is okay"],
        ["`Promise.race`", "First settles (ok or err)", "First settles with error", "Racing a task against a timeout"],
        ["`Promise.any`", "First fulfills", "All reject (`AggregateError`)", "Fetching fastest mirror / CDN"]
      ],
      note: "With `Promise.all`, if one promise fails the other in-flight promises are **not** automatically cancelled — pass a shared `AbortSignal` if you want them stopped."
    },
    {
      at: 5,
      title: "When does `fetch()` reject vs resolve?",
      head: ["Outcome", "`fetch()` promise", "`res.ok`"],
      rows: [
        ["`200 OK` / `201` / `204`", "Resolves", "`true`"],
        ["`404 Not Found` / `401` / `500`", "**Resolves!**", "`false`"],
        ["Offline / DNS error / CORS block", "Rejects (`TypeError`)", "n/a"],
        ["`controller.abort()`", "Rejects (`AbortError`)", "n/a"],
        ["`AbortSignal.timeout(ms)`", "Rejects (`TimeoutError`)", "n/a"]
      ],
      note: "Also check `204 No Content` before calling `res.json()` — parsing an empty body throws a `SyntaxError`."
    }
  ],
  more: {
    3: {
      how: "Time sequential vs parallel waits directly in your Console.",
      lang: "js",
      code: "const wait = ms => new Promise(r => setTimeout(r, ms));\n(async () => {\n  console.time('seq'); await wait(100); await wait(100); console.timeEnd('seq');\n  console.time('par'); await Promise.all([wait(100), wait(100)]); console.timeEnd('par');\n})();",
      see: "`seq` prints ~200 ms; `par` prints ~100 ms — double the speed with the exact same waits."
    },
    5: {
      trade: "Checking `res.ok` once inside a shared `apiFetch` helper avoids duplicating status checks across 40 components."
    },
    6: {
      trade: "Retries help transient `503`s on safe `GET`s (with backoff + jitter), but retrying a non-idempotent `POST` blindly can double-charge a user."
    }
  },
  staff: [
    "Every production HTTP call needs four explicit decisions that browser defaults omit: a **timeout**, a **cancel path**, a **retry rule** (safe methods or idempotency keys only, with exponential backoff + jitter), and **typed error handling** distinguishing offline vs `4xx` vs `5xx`.",
    "Always guard against **stale replies** in search, tabs and filters: when query `'s'` returns after query `'shoes'`, `'s'` must never overwrite `'shoes'`. Cancel the previous request with `AbortController` or ignore stale responses using a request ID.",
    "Bound concurrency when triggering many requests (`items.map(...)` with 500 items). Firing 500 fetches at once saturates browser connection pools and hammers your backend — use a small pool (e.g. 4–6 in flight) or a batch endpoint.",
    "Monitor `unhandledrejection` globally and map technical failures into clear, actionable messages ('Check your connection and retry') instead of raw stack traces or silent failures."
  ],
  deeper: {
    titles: [
      "Four defaults `fetch` omits",
      "Prevent stale-response races",
      "Limit concurrency (no request storms)",
      "Monitor rejections globally"
    ],
    next: ["event-loop", "page-load", "dom-events"]
  },
  practice: {
    title: "How teams build a dependable async layer",
    after: 0,
    points: [
      ["Centralise `apiFetch`", "Handle base URL, `res.ok`, timeouts, auth headers, `204` empty bodies and JSON parsing in one helper."],
      ["Use TanStack Query / SWR for server state", "Stop re-implementing caching, deduplication, cancellation and retry logic inside raw `useEffect`s."],
      ["Remember `return await` in `try/catch`", "Inside `try { return await fn(); } catch { ... }`, dropping `await` lets the rejected promise escape the `catch` block!"]
    ]
  },
  senior: {
    layers: {
      title: "Async bugs that hit production",
      head: ["Bug", "Symptom", "Fix"],
      rows: [
        ["No `res.ok` check", "`404` HTML error page crashes `res.json()`", "Check `if (!res.ok) throw ...`"],
        ["`await` inside a `for` loop", "Page takes 5× longer than needed", "Start promises together + `Promise.all`"],
        ["No timeout on `fetch`", "Spinner hangs forever on stalled server", "Pass `AbortSignal.timeout(ms)`"],
        ["Stale search reply wins", "UI flashes old results after typing stops", "Abort previous request or check latest id"],
        ["`return fn()` in `try/catch`", "`catch` block never runs on rejection", "Use `return await fn()` inside `try`"],
        ["Swallowed `catch {}`", "Silent blank screen during outages", "Report error + show user retry state"]
      ],
      note: "The most subtle `async/await` bug is returning a promise inside `try` without `await` — the rejection bypasses your `catch`."
    },
    groups: [
      [
        "Race-free UI updates",
        [
          ["Cancel or ignore stale", "Even with `AbortController`, a reply can arrive right as you abort — always guard state updates with the latest request id or `signal.aborted`."]
        ]
      ],
      [
        "Retry hygiene",
        [
          ["Backoff + jitter", "Never retry immediately in a tight loop during an outage; wait longer each try with slight randomness, and honour `Retry-After` on `429`."]
        ]
      ]
    ],
    measure: [
      "**Network waterfall:** inspect DevTools Network tab to confirm independent calls overlap instead of stair-stepping.",
      "**Unhandled rejections:** track `window.addEventListener('unhandledrejection', ...)` in error monitoring.",
      "**Retry/timeout rate:** watch how often requests abort or retry by endpoint."
    ],
    code: {
      lang: "js",
      src: "async function bad() { try { return Promise.reject('oops'); } catch { return 'caught'; } }\nasync function good() { try { return await Promise.reject('oops'); } catch { return 'caught'; } }\nPromise.all([bad().catch(e => 'escaped:' + e), good()]).then(console.log);",
      see: "`[ 'escaped:oops', 'caught' ]` — `await` is required inside `try` for `catch` to catch a returned promise."
    },
    add: "Senior engineers never stop at syntax: they eliminate sequential waterfalls, wrap `fetch` with `res.ok`, timeouts and cancellation, guard against stale replies and request storms, and know subtle traps like `return` vs `return await` inside `try/catch`."
  },
  sources: [
    ["MDN: Using Promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"],
    ["MDN: Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"],
    ["MDN: `AbortSignal.timeout()`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static"]
  ],
  code: `// Run with: node async.js
const wait = (ms, value) => new Promise(done => setTimeout(done, ms, value));

async function getJson(url, { timeout = 5000 } = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error('HTTP ' + res.status); // fetch will not do this for you
  return res.json();
}

async function main() {
  console.time('one by one');
  await wait(100); await wait(100);
  console.timeEnd('one by one');   // about 200 ms

  console.time('together');
  await Promise.all([wait(100), wait(100)]);
  console.timeEnd('together');     // about 100 ms

  const results = await Promise.allSettled([wait(10, 'ok'), Promise.reject(new Error('no'))]);
  console.log(results.map(r => r.status)); // [ 'fulfilled', 'rejected' ]
}

main();`,
  walk: [
    "`AbortSignal.timeout(timeout)` ensures a stalled request eventually stops instead of hanging forever.",
    "`if (!res.ok) throw new Error(...)` converts HTTP `4xx`/`5xx` answers into rejected promises.",
    "The first block awaits two 100 ms waits sequentially (~200 ms total).",
    "`Promise.all([wait(100), wait(100)])` starts both together (~100 ms total).",
    "`Promise.allSettled` waits for both and reports `['fulfilled', 'rejected']` without failing fast."
  ],
  blocks: {
    main: ["javascript", "reliable getJson + parallel vs sequential timing"],
    intro: "Study the main `getJson` helper and timing comparison, then check the two subtle traps: `return await` in `try/catch` and `Promise.all` fail-fast.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why `return await` matters inside try/catch",
        src: "async function broken() {\n  try { return Promise.reject('boom'); }\n  catch { return 'recovered'; }\n}\nasync function fixed() {\n  try { return await Promise.reject('boom'); }\n  catch { return 'recovered'; }\n}\nbroken().catch(e => console.log('broken escaped:', e));\nfixed().then(v => console.log('fixed returned:', v));",
        notes: [
          "Without `await`, `broken()` returns the rejected promise straight out of `try` before it settles, so `catch` never runs.",
          "Adding `await` pauses inside `try`, catches the rejection, and returns `'recovered'`."
        ]
      },
      {
        lang: "javascript",
        title: "cancelling a stale request when input changes",
        src: "let active;\nasync function search(query) {\n  active?.abort();                   // cancel previous in-flight request\n  active = new AbortController();\n  try {\n    const res = await fetch('/search?q=' + encodeURIComponent(query), { signal: active.signal });\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    return await res.json();\n  } catch (err) {\n    if (err.name === 'AbortError') return null; // expected cancellation\n    throw err;\n  }\n}",
        notes: [
          "Ignoring `AbortError` prevents harmless cancellations from triggering error banners.",
          "Re-throwing every *other* error ensures real outages stay visible."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "count", label: "Independent requests", min: 1, max: 6, value: 4 },
      { id: "ms", label: "Time per request (ms)", min: 50, max: 500, step: 50, value: 200 }
    ],
    run: v => {
      const seq = v.count * v.ms;
      const par = v.ms;
      return `Sequential (<code>await</code> in loop): <b>${seq} ms</b><br>
        Parallel (<code>Promise.all</code>): <b>${par} ms</b><br>
        Time saved: <b>${seq - par} ms</b> (${v.count}× faster).`;
    }
  },
  demos: [
    {
      title: "Compare Promise combinators",
      read: "Imagine 3 requests finish as: OK (100 ms), FAIL (50 ms), OK (200 ms). Pick a combinator to see the exact outcome.",
      controls: [
        { id: "comb", label: "Combinator", options: ["Promise.all", "Promise.allSettled", "Promise.race", "Promise.any"] }
      ],
      run: v => {
        const out = {
          "Promise.all": "<b>Rejects at 50 ms</b> with the failure (fail-fast). The other two results are discarded.",
          "Promise.allSettled": "<b>Fulfills at 200 ms</b> with <code>[fulfilled, rejected, fulfilled]</code> — you keep every outcome.",
          "Promise.race": "<b>Rejects at 50 ms</b> because the failure settled first.",
          "Promise.any": "<b>Fulfills at 100 ms</b> with the first <i>successful</i> result, ignoring the earlier failure!"
        };
        return out[v.comb];
      }
    }
  ],
  exercises: [
    [
      "Fix a silent 404 bug",
      "A developer writes `try { const r = await fetch('/missing'); const d = await r.json(); } catch { showError(); }`. Why doesn't `404` trigger `catch` cleanly?",
      "`fetch` treats a `404` as a resolved response.",
      "`fetch` only rejects on network/abort errors. Add `if (!r.ok) throw new Error('HTTP ' + r.status);` before `r.json()`."
    ],
    [
      "Eliminate a loop waterfall",
      "Rewrite `const out = []; for (const id of ids) out.push(await fetchUser(id));` so all users load together.",
      "Map to an array of promises first, then pass to `Promise.all`.",
      "`const out = await Promise.all(ids.map(id => fetchUser(id)));` (and consider concurrency limits if `ids` has hundreds of items)."
    ],
    [
      "Pick the right combinator",
      "A dashboard loads 4 independent widgets. If 1 fails, the other 3 should still display. Which combinator do you use?",
      "Which combinator never fails fast and reports every result?",
      "`Promise.allSettled` — check each entry's `status === 'fulfilled'` vs `'rejected'`."
    ]
  ],
  myths: [
    ["`await` freezes the entire browser tab until the request finishes.", "It pauses *only* that `async` function; clicks, scrolling and painting continue normally."],
    ["`fetch()` throws automatically on HTTP `404` or `500`.", "It resolves with `res.ok === false` because the server *did* reply. Check `res.ok` yourself."],
    ["`Promise.all` cancels the other requests when one rejects.", "It rejects immediately, leaving the other requests running unless you pass a shared `AbortSignal`."],
    ["`try { return somePromise(); } catch {}` catches rejections.", "Without `await` (`return await somePromise()`), the rejection escapes the `catch` block."],
    ["`Promise.race` returns the first *successful* promise.", "It returns the first *settled* promise (even if it rejected). `Promise.any` waits for the first success."],
    ["Browser `fetch()` automatically times out after 30 seconds.", "It has no built-in default JS timeout — pass `AbortSignal.timeout(ms)`."]
  ],
  mistakes: [
    "Awaiting independent requests one by one inside a `for` loop.",
    "Calling `res.json()` on `204 No Content` or without checking `res.ok` first.",
    "Showing an error banner for an intentional `AbortError`.",
    "Leaving empty `catch {}` blocks that swallow real production failures."
  ],
  say: "A promise represents work that finishes later in one of three states: pending, fulfilled or rejected. Async functions always return a promise, and await pauses only that function — not the whole page — while try/catch handles failures. When requests are independent, I run them together with Promise.all instead of awaiting in a loop, or Promise.allSettled when partial results are okay. With fetch, I always check res.ok because 404 and 500 still resolve, and cancel or timeout requests with AbortController.",
  follow: [
    "In production I centralise HTTP calls in one helper covering timeouts, cancellation, safe retries with backoff and jitter, and empty 204 bodies. I guard against stale responses winning races in search or filters, limit concurrency so a loop cannot fire hundreds of simultaneous requests, and report unhandled rejections to monitoring.",
    ["Difference between `Promise.all` and `Promise.allSettled`?", "`Promise.all` rejects as soon as one promise rejects. `Promise.allSettled` always waits for all of them and returns `{ status, value | reason }` for each."],
    ["Difference between `Promise.race` and `Promise.any`?", "`race` settles with whichever finishes first (even a rejection). `any` fulfills with the first *success* and rejects only if *all* fail."],
    ["Why does `return await` inside `try/catch` matter?", "Without `await`, the function returns the pending promise directly and the `catch` block never runs if it rejects."],
    ["What if a user types 'a', then 'ab', and 'a' returns last?", "Cancel the previous request via `AbortController` or track a request counter so stale replies never overwrite newer results."]
  ],
  check: [
    ["What are the three states of a Promise?", "`pending`, `fulfilled` and `rejected`."],
    ["Why does `fetch('/404')` NOT jump straight to `catch`?", "A `404` is still a valid HTTP response from the server; check `res.ok` and throw manually."]
  ],
  quiz: [
    ["What does an `async` function always return?", "A Promise (wrapping any plain return value automatically)."],
    ["Which combinator waits for every promise and returns each status without failing fast?", "`Promise.allSettled`."],
    ["How do you give a `fetch` call a 5-second timeout in modern browsers?", "Pass `{ signal: AbortSignal.timeout(5000) }`."],
    ["Why is `await` inside a `for` loop often slow?", "Each iteration waits for the previous one to finish (waterfall), even when requests are independent."]
  ],
  keys: [
    "A promise is `pending`, `fulfilled` or `rejected` — and settles only once.",
    "`await` pauses only its own `async` function, not the browser.",
    "Run independent work together with `Promise.all` (or `allSettled` for partial success).",
    "Always check `res.ok` on `fetch()`, and add timeouts/cancels with `AbortController`."
  ],
  moreKeys: [
    "Guard against stale replies winning races and limit concurrency on large batches.",
    "Use `return await` inside `try/catch` so rejections are actually caught."
  ],
  rule: "Start independent work together, check `res.ok`, and never send a request without a timeout, cancel path and real error handler.",
  portal: {
    good: [
      "An `async` function always returns a promise. Wrap `await` in `try`/`catch` to handle failure.",
      "Awaiting in a loop runs one at a time. Start them together and use `Promise.all` when they are independent.",
      "`Promise.all` fails as soon as one fails. `Promise.allSettled` waits and reports each result.",
      "A 404 is still a reply from the server, so `fetch` succeeds. Check `res.ok`.",
      "Cancel with an `AbortController`."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "promises", "fetch", "errors"],
      src: "// Run with: node async.js\nconst wait = (ms, value) => new Promise(done => setTimeout(done, ms, value));\n\nasync function getJson(url, { timeout = 5000 } = {}) {\n  const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });\n  if (!res.ok) throw new Error('HTTP ' + res.status); // fetch will not do this for you\n  return res.json();\n}\n\nasync function main() {\n  console.time('one by one');\n  await wait(100); await wait(100);\n  console.timeEnd('one by one');   // about 200 ms\n\n  console.time('together');\n  await Promise.all([wait(100), wait(100)]);\n  console.timeEnd('together');     // about 100 ms\n\n  const results = await Promise.allSettled([wait(10, 'ok'), Promise.reject(new Error('no'))]);\n  console.log(results.map(r => r.status)); // [ 'fulfilled', 'rejected' ]\n}\n\nmain();"
    }
  }
});
