registerGuide("promise-combinators", {
  id: "promise-combinators",
  track: "js",
  order: 11,
  level: "Medium",
  title: "Promise.all, allSettled, race and any: pick the right one, then implement promiseAll",
  concepts: ["javascript", "promises", "async", "polyfills"],
  goal: "You will be able to pick the exact right combinator among `all`, `allSettled`, `race` and `any` in seconds, and write a spec-accurate `promiseAll` handling empty arrays, non-promise values, input order preservation and fail-fast rejection. The running example is loading dashboard widgets in parallel.",
  expects: "Interviewers ask *both* halves: first choosing the right combinator for a scenario (especially `all` vs `allSettled` and `race` vs `any`), then coding `promiseAll` live — checking the 4 classic edge cases: **order preservation**, **empty input `[]`**, **non-promise values**, and **rejecting once on first failure**.",
  ask: [
    "Compare `Promise.all`, `Promise.allSettled`, `Promise.race` and `Promise.any`.",
    "Implement `promiseAll(iterable)` from scratch.",
    "What happens if you pass `[]` or plain numbers `[1, 2, Promise.resolve(3)]` to `Promise.all`?",
    "Does `Promise.all` cancel remaining promises when one rejects?"
  ],
  words: [
    ["Combinator", "A helper accepting an iterable of promises/values and returning one combined Promise."],
    ["Fulfilled", "Promise succeeded with a value."],
    ["Rejected", "Promise failed with a reason (error)."],
    ["Settled", "Either fulfilled or rejected — final state, can never change again."],
    ["Fail-fast", "Rejecting immediately as soon as the *first* input rejects (`Promise.all`)."],
    ["`AggregateError`", "Special error holding `.errors` array, thrown by `Promise.any` when *every* input rejects."],
    ["Order preservation", "Results array matches the **input order**, NOT the order in which promises finished."],
    ["`Promise.resolve(x)`", "Safely wraps plain non-promise values (like `42` or `'hi'`) into a resolved promise."],
    ["Iterable", "Any collection workable with `for...of` — Arrays, Sets, generators, etc. (not just Arrays!)."],
    ["Short-circuit", "Returning/rejecting as soon as the outcome is decided, ignoring later settlements."],
    ["`AbortSignal`", "Cancellation token needed if you actually want to stop sibling HTTP requests when `Promise.all` fails."],
    ["Unhandled rejection", "A rejected promise nobody attached a `.catch()` handler to — crashes Node or logs warnings."]
  ],
  like: [
    "Ordering four courses for a dinner table",
    "Imagine four friends ordering dishes from different stalls.",
    [
      ["`Promise.all`", "is refusing to eat until **all 4** arrive — and calling the dinner off the instant *one* stall runs out."],
      ["`Promise.allSettled`", "is waiting patiently for all 4 stalls and writing down 'got it' or 'sold out' for every friend."],
      ["`Promise.race`", "is taking the **very first** stall response — whether it's food or 'we're closed'."],
      ["`Promise.any`", "is taking the **very first edible dish** — ignoring 'we're closed' unless *all 4* stalls are closed!"]
    ]
  ],
  flow: [
    "Convert iterable items with `Promise.resolve`",
    "Handle empty input `[]` → resolve `[]`",
    "Store value at original index `i`",
    "Track `remaining` count down to `0`",
    "Reject immediately on first error"
  ],
  who: ["handles plain values", "no hang!", "keeps input order", "not `results.length`!", "fail-fast"],
  read: "Never check `results.length === items.length`! Setting `results[5] = 'x'` makes `results.length` equal `6` immediately with empty holes at `0..4`. Always count with a dedicated `remaining` counter.",
  explain: [
    "All four built-in Promise combinators run their inputs **concurrently** (they don't start promises — the promises are already running by the time you pass them in!) and differ purely in **when they settle** and **how they handle failures**.",
    "When implementing `promiseAll`, four edge cases decide whether you pass the coding round: (1) wrapping every item in `Promise.resolve(item)` so plain values like `42` work, (2) resolving `[]` immediately when empty, (3) storing results by **index** (`results[i] = val`) with a separate `remaining` counter so fast item #2 doesn't finish early or scramble order, and (4) calling `reject` on the very first failure.",
    "One subtle production caveat: when `Promise.all` rejects early, **it does NOT cancel the other in-flight `fetch` calls**. Pass a shared `AbortController` signal if you want wasted network work aborted."
  ],
  steps: [
    [
      "Pick `all` vs `allSettled`",
      "Use `Promise.all` when every result is strictly required (missing one means the page cannot render). Use `Promise.allSettled` when partial results are useful (independent dashboard widgets).",
      "With `allSettled`, the returned promise **never rejects** — inspect `{ status: 'fulfilled', value }` vs `{ status: 'rejected', reason }`."
    ],
    [
      "Pick `race` vs `any`",
      "Use `Promise.race` when you care about the very first settlement (win *or* fail — e.g. racing a request against a timeout rejection). Use `Promise.any` when you want the first *success* (fastest mirror/CDN), throwing `AggregateError` only if *all* reject.",
      "Note what each does on an empty array `[]`: `race([])` stays **pending forever**, `any([])` rejects with `AggregateError`, `all([])` & `allSettled([])` resolve to `[]`!"
    ],
    [
      "Accept any iterable & handle `[]`",
      "Convert input via `const list = Array.from(iterable);` and immediately `if (list.length === 0) return resolve([]);`.",
      "Forgetting the empty-input check leaves `promiseAll([])` hanging pending forever."
    ],
    [
      "Wrap each entry in `Promise.resolve()`",
      "Inside the loop, call `Promise.resolve(list[i]).then(...)` instead of `list[i].then(...)`.",
      "Allows mixing plain primitives like `promiseAll([1, Promise.resolve(2), 3])` seamlessly."
    ],
    [
      "Preserve input order with `results[i]` + `remaining`",
      "Write `results[i] = value; if (--remaining === 0) resolve(results);`.",
      "Prevents sparse-array length bugs when index `2` resolves before index `0`."
    ],
    [
      "Reject fail-fast (and remember settle-once)",
      "Pass `reject` as the rejection handler on every `.then(..., reject)`. Because a Promise can settle **only once**, the first rejection wins and later settlements are ignored automatically.",
      "Watch out: if you catch rejections inside `Promise.all`, none of the others are cancelled unless you call `controller.abort()`."
    ]
  ],
  detail: {
    gives: "Exact combinator selection prevents lost partial UI, hanging empty arrays and silent unhandled rejections.",
    not: "`Promise.all` and `Promise.race` do **not** abort losing/remaining network requests when they settle.",
    cards: {
      2: {
        rows: [
          ["Promise.all([])", "Resolves `[]`", "Vacuously all succeeded."],
          ["Promise.allSettled([])", "Resolves `[]`", "All zero finished."],
          ["Promise.race([])", "Pending forever!", "No competitor ever finishes."],
          ["Promise.any([])", "Rejects AggregateError", "Zero fulfilled promises."]
        ],
        read: "Knowing the empty-array behaviour of all 4 combinators is a favourite senior interview bonus!"
      }
    }
  },
  tables: [
    {
      at: 2,
      title: "All 4 combinators at a glance",
      head: ["Method", "Resolves when", "Rejects when", "Empty `[]`"],
      rows: [
        ["`Promise.all`", "All fulfill → array of values", "First rejects (fail-fast)", "Resolves `[]`"],
        ["`Promise.allSettled`", "All settle → `{status, value|reason}[]`", "Never", "Resolves `[]`"],
        ["`Promise.race`", "First settles fulfilled", "First settles rejected", "**Pending forever**"],
        ["`Promise.any`", "First fulfills → single value", "All reject → `AggregateError`", "Rejects `AggregateError`"]
      ],
      note: "Memory hook: **`all`** = AND, **`any`** = OR, **`race`** = first to finish either way, **`allSettled`** = full report card."
    }
  ],
  more: {
    5: {
      how: "Prove why `results.length === list.length` is a bug!",
      lang: "js",
      code: "const results = [];\nresults[2] = 'fast last item';\nconsole.log('length:', results.length, 'has index 0?', 0 in results);",
      out: "length: 3 has index 0? false",
      see: "`length` jumped to `3` even though items `0` and `1` never resolved — always use a `remaining` counter!"
    },
    6: {
      trade: "If your `promiseAll` wraps 5 `fetch` calls and #1 fails with `401`, abort the other 4 with an `AbortController` to save bandwidth and server load."
    }
  },
  staff: [
    "Always attach a shared **`AbortController`** when cancelling sibling calls matters — native `Promise.all` and `Promise.race` reject early without stopping the losing requests.",
    "Remember **creating promises already starts the work**. Calling `const p1 = fetch('/a'); const p2 = fetch('/b');` starts both in parallel *even before* `Promise.all([p1, p2])` is invoked. For large lists (500 IDs), use a bounded concurrency pool (`mapLimit`) instead of firing all 500 at once!",
    "In Node/browsers, if a promise rejects *before* you pass it into `Promise.all` (for example after an unrelated `await`), it can trigger a temporary **unhandledRejection** event. Pass promises into `Promise.all` immediately in the same synchronous turn.",
    "When implementing `promiseAll` on an interview whiteboard, mention **iterable input** (`Array.from` or `for...of` with `try/catch` around iteration so a throwing generator rejects the returned promise instead of throwing synchronously!)."
  ],
  deeper: {
    titles: [
      "Abort sibling requests on fail-fast",
      "Bound concurrency instead of firing 500",
      "Avoid detached-rejection timing",
      "Handle throwing iterables safely"
    ],
    next: ["async-js", "event-loop", "async-await-waterfalls"]
  },
  practice: {
    title: "Interview checklist for coding `promiseAll`",
    after: 1,
    points: [
      ["Handle `[]` immediately", "Prevents hanging forever."],
      ["Wrap items with `Promise.resolve(item)`", "Handles plain numbers/strings/objects."],
      ["Use `results[i] = val` + `remaining` counter", "Preserves order and avoids sparse-array length bug."],
      ["Support any iterable safely", "Loop with `for...of` inside `try/catch` (calling `reject(err)` if iterator throws)."]
    ]
  },
  senior: {
    layers: {
      title: "Bugs in hand-rolled `promiseAll` implementations",
      head: ["Bug", "Test case that fails", "Fix"],
      rows: [
        ["Forgot empty check", "`promiseAll([])` hangs forever", "`if (list.length === 0) return resolve([]);`"],
        ["Used `results.push(v)`", "Slow item 0 comes *after* fast item 1", "Assign `results[i] = v`"],
        ["Checked `results.length === n`", "Fast last item resolves early with holes", "Track separate `remaining = list.length`"],
        ["Called `item.then(...)` directly", "`promiseAll([1, 2])` throws TypeError", "Wrap with `Promise.resolve(item)`"],
        ["Assumed Array input only", "`promiseAll(new Set([1, 2]))` fails", "Use `for...of` / `Array.from` inside `try/catch`"]
      ],
      note: "Testing all 5 rows above takes 20 seconds in your head and guarantees an interview-proof implementation."
    },
    groups: [
      [
        "Implementing `promiseAllSettled` in 5 lines",
        [
          ["Map into fulfilled/rejected objects", "Run `promiseAll` over `list.map(x => Promise.resolve(x).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason })))`!"]
        ]
      ]
    ],
    measure: [
      "**Verify with 5 tests:** normal order preservation, out-of-order resolution (slow index 0, fast index 1), fail-fast rejection, plain values, empty array `[]`."
    ],
    code: {
      lang: "javascript",
      src: "function promiseAll(iterable) {\n  return new Promise((resolve, reject) => {\n    let list;\n    try { list = Array.from(iterable); } catch (e) { return reject(e); }\n    if (!list.length) return resolve([]);\n    const out = new Array(list.length);\n    let left = list.length;\n    list.forEach((item, i) => {\n      Promise.resolve(item).then(v => {\n        out[i] = v;\n        if (--left === 0) resolve(out);\n      }, reject);\n    });\n  });\n}\npromiseAll([1, Promise.resolve(2), 3]).then(console.log);",
      see: "`[ 1, 2, 3 ]` — handles iterables, empty arrays, plain values, order preservation and fail-fast."
    },
    add: "Senior engineers pick the right combinator instantly (including empty-array quirks), avoid the sparse-array length bug in `promiseAll`, wrap throwing iterables cleanly, remember `Promise.all` doesn't cancel sibling requests, and avoid detached unhandled rejections."
  },
  sources: [
    ["MDN: `Promise.all()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all"],
    ["MDN: `Promise.allSettled()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled"],
    ["MDN: `Promise.any()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any"]
  ],
  code: `function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    let items;
    try {
      items = Array.from(iterable);
    } catch (err) {
      return reject(err);
    }
    if (items.length === 0) return resolve([]);

    const results = new Array(items.length);
    let remaining = items.length;

    items.forEach((item, index) => {
      Promise.resolve(item).then(
        value => {
          results[index] = value;
          if (--remaining === 0) resolve(results);
        },
        reject // fail-fast on very first rejection
      );
    });
  });
}

// Self-check: out-of-order resolution + mixed plain value
const delay = (ms, val) => new Promise(r => setTimeout(() => r(val), ms));
promiseAll([delay(30, 'first'), 'sync-second', delay(5, 'third')]).then(console.log);
promiseAll([]).then(r => console.log('empty:', r));`,
  walk: [
    "`Array.from(iterable)` inside `try/catch` supports Sets/generators and rejects cleanly if iteration throws.",
    "Empty input resolves `[]` right away instead of hanging forever.",
    "`Promise.resolve(item)` handles plain values like `'sync-second'` alongside promises.",
    "`results[index] = value` keeps input order even though `'third'` finishes before `'first'`.",
    "Passing `reject` directly implements fail-fast rejection (and promises settle strictly once)."
  ],
  blocks: {
    main: ["javascript", "spec-friendly promiseAll implementation"],
    intro: "Study `promiseAll` first, then see how `promiseAllSettled` reuses it cleanly.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "reuse promiseAll to implement promiseAllSettled",
        cont: true,
        src: "function promiseAllSettled(iterable) {\n  const wrapped = Array.from(iterable, item =>\n    Promise.resolve(item).then(\n      value => ({ status: 'fulfilled', value }),\n      reason => ({ status: 'rejected', reason })\n    )\n  );\n  return promiseAll(wrapped);\n}",
        notes: [
          "Every wrapped promise always fulfills with `{ status, value | reason }`, so `promiseAll` never fails fast and preserves exact order."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "comb", label: "Combinator", options: ["Promise.all", "Promise.allSettled", "Promise.race", "Promise.any"] },
      { id: "input", label: "Scenario", options: ["[OK 80ms, FAIL 20ms, OK 40ms]", "[OK 80ms, OK 20ms]", "[FAIL 20ms, FAIL 60ms]", "[] (empty array)"] }
    ],
    run: v => {
      const mat = {
        "Promise.all": {
          "[OK 80ms, FAIL 20ms, OK 40ms]": "<b>Rejects at 20 ms</b> with first error (fail-fast).",
          "[OK 80ms, OK 20ms]": "<b>Resolves at 80 ms</b> with <code>[val1, val2]</code> (input order!).",
          "[FAIL 20ms, FAIL 60ms]": "<b>Rejects at 20 ms</b> with first error.",
          "[] (empty array)": "<b>Resolves immediately</b> with <code>[]</code>."
        },
        "Promise.allSettled": {
          "[OK 80ms, FAIL 20ms, OK 40ms]": "<b>Resolves at 80 ms</b> with <code>[fulfilled, rejected, fulfilled]</code>.",
          "[OK 80ms, OK 20ms]": "<b>Resolves at 80 ms</b> with <code>[fulfilled, fulfilled]</code>.",
          "[FAIL 20ms, FAIL 60ms]": "<b>Resolves at 60 ms</b> with <code>[rejected, rejected]</code>.",
          "[] (empty array)": "<b>Resolves immediately</b> with <code>[]</code>."
        },
        "Promise.race": {
          "[OK 80ms, FAIL 20ms, OK 40ms]": "<b>Rejects at 20 ms</b> (first settled overall).",
          "[OK 80ms, OK 20ms]": "<b>Resolves at 20 ms</b> with <code>val2</code>.",
          "[FAIL 20ms, FAIL 60ms]": "<b>Rejects at 20 ms</b> with first error.",
          "[] (empty array)": "<b>Stays PENDING forever!</b>"
        },
        "Promise.any": {
          "[OK 80ms, FAIL 20ms, OK 40ms]": "<b>Resolves at 40 ms</b> with <code>val3</code> (first success!).",
          "[OK 80ms, OK 20ms]": "<b>Resolves at 20 ms</b> with <code>val2</code>.",
          "[FAIL 20ms, FAIL 60ms]": "<b>Rejects at 60 ms</b> with <code>AggregateError</code> containing both errors.",
          "[] (empty array)": "<b>Rejects immediately</b> with <code>AggregateError</code>."
        }
      };
      return mat[v.comb][v.input];
    }
  },
  exercises: [
    [
      "Fix the sparse-array bug",
      "In `promiseAll`, why does `results[i] = val; if (results.length === items.length) resolve(results);` fail?",
      "What is `[undefined, undefined, 'x'].length`?",
      "If the last item finishes first, `results.length` immediately jumps to `items.length` with empty holes! Track a separate `remaining` counter."
    ],
    [
      "Predict empty array results",
      "What do `Promise.all([])`, `Promise.race([])` and `Promise.any([])` each do?",
      "One resolves, one hangs, one rejects.",
      "`all([])` resolves `[]`; `race([])` stays **pending forever**; `any([])` rejects with `AggregateError`."
    ],
    [
      "Pick the fastest working mirror",
      "You fetch a config from 3 CDN mirrors and want the *first one that succeeds* (ignoring 1 failed mirror). Which combinator?",
      "First *fulfilled*, not first settled.",
      "`Promise.any`."
    ]
  ],
  myths: [
    ["`Promise.all` returns results in completion order.", "It always returns results in the exact **input order**."],
    ["`Promise.all` cancels the remaining HTTP requests when one rejects.", "It only rejects early; sibling requests keep running unless aborted via `AbortController`."],
    ["`Promise.race([])` resolves to `undefined`.", "It stays **pending forever** because nothing ever settles."],
    ["`Promise.all` only accepts arrays of Promises.", "It accepts any *iterable*, including Sets, and mixes plain non-promise values cleanly."],
    ["`Promise.race` returns the first *fulfilled* promise.", "It returns the first *settled* (win or fail). `Promise.any` waits for the first success."]
  ],
  mistakes: [
    "Using `results.push(v)` inside `promiseAll`, scrambling output order.",
    "Checking `results.length === items.length` instead of a `remaining` counter.",
    "Forgetting to wrap items with `Promise.resolve(item)`.",
    "Using `Promise.all` on 500 unthrottled requests instead of batching/limiting concurrency."
  ],
  say: "All four combinators run concurrently and differ in how they settle. Promise.all resolves with results in input order when all succeed, and rejects fast on the first error. Promise.allSettled waits for everything and never rejects, returning status objects for each item. Promise.race settles with whichever finishes first win or lose, while Promise.any resolves with the first success and throws AggregateError only if all fail. When implementing promiseAll I handle any iterable inside try/catch, resolve empty input immediately, wrap items in Promise.resolve, store by index with a separate remaining counter, and pass reject for fail-fast.",
  follow: [
    "I also call out two production subtleties: empty arrays hang forever in Promise.race and reject in Promise.any, and failing fast in Promise.all does not cancel sibling network requests — you need a shared AbortController signal for true cancellation, plus concurrency limits on large batches.",
    ["Why can't `promiseAll` check `results.length === items.length`?", "Assigning `results[lastIndex] = val` jumps `.length` to `items.length` immediately, resolving early with sparse empty holes."],
    ["What does `Promise.any([Promise.reject(1), Promise.reject(2)])` reject with?", "An `AggregateError` whose `.errors` array is `[1, 2]`."],
    ["What happens to other fetches when `Promise.all` rejects?", "They keep running in the background unless cancelled with an `AbortController` signal."],
    ["How do you write `promiseAllSettled` cleanly?", "Map each item to `Promise.resolve(item).then(v => ({status:'fulfilled', value:v}), r => ({status:'rejected', reason:r}))` and pass to `promiseAll`."]
  ],
  check: [
    ["In what order does `Promise.all` return its results?", "Always in the **input order**, regardless of which finished first."],
    ["Which combinator stays pending forever on an empty array `[]`?", "`Promise.race([])`."]
  ],
  quiz: [
    ["Which combinator resolves with the first *fulfilled* promise?", "`Promise.any`."],
    ["Why wrap items with `Promise.resolve(item)` in `promiseAll`?", "So plain non-promise values like `42` or `'hi'` work without throwing."],
    ["What error type does `Promise.any` throw when all promises reject?", "`AggregateError`."],
    ["Does `Promise.allSettled` ever reject?", "No (unless the iterable itself throws during iteration)."]
  ],
  keys: [
    "`all` = all fulfill (fail-fast); `allSettled` = wait all (report); `race` = first settled; `any` = first success.",
    "`promiseAll`: handle iterables, `[]` → `[]`, `Promise.resolve`, `out[i]`, separate `remaining` counter.",
    "Empty `[]`: `race` hangs forever; `any` throws `AggregateError`; `all`/`allSettled` resolve `[]`.",
    "`Promise.all` does **not** abort sibling requests — pass a shared `AbortSignal`."
  ],
  moreKeys: [
    "Results always keep input order, never completion order.",
    "Pass promises into combinators immediately to avoid temporary unhandled-rejection warnings."
  ],
  rule: "Pick the combinator that matches your failure policy — and never check `results.length` when writing `promiseAll`.",
  portal: {
    good: [
      "`all` (fail-fast, input order), `allSettled` (never rejects, full report), `race` (first settled), `any` (first success / `AggregateError`).",
      "Hand-rolled `promiseAll`: handle `[]`, wrap with `Promise.resolve`, assign by index, track `remaining` counter.",
      "`Promise.all` doesn't cancel sibling requests — pass a shared `AbortController`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "promises", "async", "polyfills"],
      src: "function promiseAll(it) {\n  return new Promise((res, rej) => {\n    const arr = Array.from(it); if (!arr.length) return res([]);\n    const out = new Array(arr.length); let left = arr.length;\n    arr.forEach((p, i) => Promise.resolve(p).then(v => { out[i] = v; if (!--left) res(out); }, rej));\n  });\n}"
    }
  }
});
