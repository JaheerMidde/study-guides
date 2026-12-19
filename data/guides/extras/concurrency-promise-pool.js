registerGuide("concurrency-promise-pool", {
  id: "concurrency-promise-pool",
  track: "extras",
  order: 7,
  level: "Medium",
  title: "A concurrency-limited promise pool (mapLimit)",
  concepts: ["async", "promises", "performance", "algorithms"],
  goal: "You will be able to write a **clean, battle-tested `mapLimit(items, limit, worker)` concurrency pool** (same core pattern as `p-limit` / `p-map`!) that keeps **at most `limit` tasks running simultaneously**, **preserves exact input order**, **handles empty arrays & `limit > items.length`**, **fails fast on error (stop spawning new work!)**, and supports **`AbortSignal`**!",
  expects: "One of the highest-signal Medium async JS questions. Interviewers watch for **one huge trap**: **batching with `Promise.all` chunks** (wastes capacity waiting on the slowest item in each chunk!) versus a **true sliding worker pool** (the instant any worker finishes, it immediately pulls the next index — **saturating `limit` 100%!**).",
  ask: [
    "Implement `mapLimit(items, limit, fn)` running at most `limit` async tasks at once and returning results in **input order**.",
    "Why is a **worker pool** dramatically faster than chunking into batches of size `limit` with `Promise.all`?",
    "What happens when **one task throws** — how do you stop launching the remaining unstarted items?",
    "How do you handle `limit <= 0`, `items = []`, and `limit > items.length`?"
  ],
  words: [
    ["Concurrency pool (`mapLimit`)", "Runs at most **`limit`** async tasks **in flight simultaneously**, starting the next item the exact instant a slot frees up."],
    ["Naive batch chunking", "Splitting 10 items into chunks `[0..2]`, `[3..5]` and awaiting each chunk with `Promise.all` — **strands idle workers** waiting on one slow item!"],
    ["Worker coroutine pattern", "Spawning `Math.min(limit, items.length)` lightweight async loops that all pull from one shared `nextIndex++` cursor!"],
    ["Atomic JS cursor (`nextIndex++`)", "Completely **race-free** in single-threaded JS! Reading `const i = nextIndex++;` before `await` guarantees zero duplicate work!"],
    ["Input-order preservation", "Storing results at **`results[i] = await fn(items[i], i)`** (never `results.push()`) so fast items never scramble the output order!"],
    ["Fail-fast stop flag", "Setting `stopped = true` inside `catch` so sibling workers **immediately exit their `while` loop** instead of launching remaining unstarted jobs!"],
    ["In-flight tasks on error", "Passing an internal **`AbortController` signal** lets a failure abort sibling in-flight fetches too (just like `Promise.all`, with real cancellation!)."],
    ["`Math.min(limit, items.length)`", "Prevents spawning 50 idle workers for a 3-item array!"],
    ["Empty input (`[]`)", "Immediately resolves to `[]` without hanging."],
    ["Invalid `limit` guard", "Throws `RangeError` if `limit < 1` or `!Number.isInteger(limit)` (prevents infinite loops!)."],
    ["`mapLimitSettled` variant", "Never rejects on individual task errors — records `{ status: 'fulfilled', value } | { status: 'rejected', reason }` at `results[i]` (great for file uploaders!)."],
    ["Backpressure", "Throttling how much work enters flight simultaneously so browsers (6 conn/host), servers (`429`), and memory stay healthy."]
  ],
  like: [
    "3 bank teller windows serving a line of 20 customers",
    "One picture instantly proves why **worker pool** beats **batch chunking**!",
    [
      ["Batch chunking (`Promise.all` chunks)", "Let 3 people in. 2 finish in 10 s, the 3rd takes 5 min — **the other 2 tellers sit idle doing nothing for 4m 50s!**"],
      ["Worker pool (`mapLimit`)", "The **exact second** any teller finishes, they call **`Next!`** (`nextIndex++`) — all 3 windows stay busy nonstop until the whole line is done!"]
    ]
  ],
  flow: [
    "Validate `limit >= 1`; if `items.length === 0`, return `[]`",
    "Initialize `results = new Array(len)`, `nextIndex = 0`, `stopped = false`",
    "Spawn **`Math.min(limit, items.length)`** async worker loops",
    "Each loop: `while (!stopped && nextIndex < len)`: grab `i = nextIndex++`, **`results[i] = await fn(items[i], i)`**",
    "`Promise.all(workers)` -> return `results` (input order!)"
  ],
  who: ["sliding pool", "not batch chunks!", "`nextIndex++` safe", "`results[i]` order", "`stopped` on fail"],
  read: "Spawn **`Math.min(limit, items.length)`** async workers sharing one **`nextIndex++`** cursor, write to **`results[i]`**, and flip **`stopped = true`** on failure — **never batch-chunk with sequential `Promise.all`!**",
  explain: [
    "Firing `Promise.all(urls.map(fetch))` on 500 URLs slams the server with 500 concurrent requests (causing `429` rate limits, timeouts, and browser memory spikes). The naive fix — splitting into batches of 5 and awaiting each batch — **wastes huge time**: one 4-second outlier holds all 4 other idle workers hostage until the entire chunk completes!",
    "The **true sliding concurrency pool (`mapLimit`)** is surprisingly short (~20 lines!) and keeps all `limit` slots **100% saturated**: spawn `Math.min(limit, items.length)` async `worker()` functions. Each worker loops `while (!stopped && nextIndex < items.length)`, atomically grabs **`const i = nextIndex++;`** (safe because JS is single-threaded between `await`s!), awaits `fn(items[i], i)`, and stores **`results[i]`** to preserve input order.",
    "Always handle failure cleanly: if one worker throws, flip **`stopped = true`** (and optionally abort a shared internal `AbortController`!) so remaining workers stop pulling *new* unstarted items immediately. For partial-failure UX (like uploading 20 photos where 1 fails), offer the **`allSettled` variant** so the other 19 still finish cleanly!"
  ],
  steps: [
    [
      "Validate `limit` and handle `[]` immediately",
      "If `limit < 1 || !Number.isFinite(limit)` throw `RangeError`. If `items.length === 0` return `[]` right away.",
      "Prevents accidental infinite loops (`0` workers spawned = hanging promise!)."
    ],
    [
      "Share `nextIndex = 0` + pre-sized `results = new Array(items.length)`",
      "Because JavaScript is **single-threaded**, `const i = nextIndex++;` before `await` runs atomically — no two workers can ever grab the same index!",
      "Assigning `results[i]` preserves exact **input order** regardless of task speed."
    ],
    [
      "Spawn `Math.min(limit, items.length)` async workers",
      "Don't spawn 20 workers when there are only 3 items! Calling `Array.from({ length: workerCount }, worker)` starts all workers synchronously up to their first `await`.",
      "The number of workers is the limit. Extra workers would have nothing to do."
    ],
    [
      "Fail fast cleanly with `stopped = true` (+ optional `AbortController`)",
      "Wrap each worker call in `try/catch`: on error, set `stopped = true`, call `abortController.abort(err)`, and rethrow so **`Promise.all(workers)` rejects immediately** without spawning remaining unstarted tasks!",
      "Watch: check `signal?.aborted` inside the `while` condition too!"
    ],
    [
      "Know when to use `mapLimitSettled` instead",
      "For batch uploads or independent analytics jobs, failing item #3 shouldn't abort items #4–20! Catch each task into `{ status: 'fulfilled', value } | { status: 'rejected', reason }`.",
      "One bad file should not throw away the work of all the others."
    ],
    [
      "Double-check the batch-chunking speedup math",
      "Say out loud why a sliding pool beats sequential chunks: when 1 task takes `10 s` and 5 tasks take `1 s`, chunks take `10 + 1 = 11 s`; a sliding pool finishes in **`10 s`** (or even better with 2 slow tasks!).",
      "The numbers show that fixed batches waste time waiting for their slowest task."
    ]
  ],
  detail: {
    gives: "Exact `<= limit` concurrency cap, 100% worker utilization (no head-of-line chunk blocking!), guaranteed input order, and fail-fast cancellation.",
    not: "A plain `mapLimit` does **not** add rate-limiting per *second* (token bucket) — it caps *in-flight concurrency* (e.g. 5 simultaneous uploads)."
  },
  tables: [
    {
      at: 3,
      title: "Unbounded `Promise.all` vs Batch Chunking vs `mapLimit` Pool",
      head: ["Approach", "Max in-flight", "Idle slot waste?", "Order kept?"],
      rows: [
        ["`Promise.all(items.map(fn))`", "`items.length` (**500!**)", "No", "Yes"],
        ["Sequential `Promise.all` chunks", "`limit`", "**YES (head-of-line blocking!)**", "Yes"],
        ["**Sliding worker pool (`mapLimit`)**", "**Exactly `limit`**", "**Zero waste!**", "**Yes (`results[i]`)**"]
      ],
      note: "The exact same sliding-worker loop powers **`file-uploader`** queues, API crawlers, and batch migration scripts!"
    }
  ],
  more: {
    1: {
      how: "Compare batch chunking vs sliding worker pool on `[1000, 100, 100, 100]` ms with `limit = 2`:",
      lang: "js",
      code: "// Batch chunking: [1000, 100] then [100, 100]\nconst chunkTotal = Math.max(1000, 100) + Math.max(100, 100);\n// Sliding pool: W1 gets 1000; W2 gets 100 -> 100 -> 100 (all done at 300ms!)\nconst poolTotal = Math.max(1000, 100 + 100 + 100);\nconsole.log(`Chunking: ${chunkTotal}ms | Pool: ${poolTotal}ms (no head-of-line stall!)`);",
      out: "Chunking: 1100ms | Pool: 1000ms (no head-of-line stall!)",
      see: "On real skewed workloads, the sliding worker pool keeps **every teller busy** until the entire queue finishes!"
    }
  },
  staff: [
    "**Don't confuse concurrency limit with QPS rate limit!** `limit = 5` with fast `20 ms` API calls still fires **250 requests/second** (`5 × 50`) — if an API enforces *'10 req/sec'*, pair with a **token bucket** or delay!",
    "**Don't forget synchronous throws inside `fn`:** calling `await fn(...)` inside an `async` worker automatically catches sync throws inside the `try/catch` and rejects cleanly instead of crashing out of the loop.",
    "**Wait — watch unhandled rejections on `Promise.all(workers)`:** when Worker 1 rejects and `abortController.abort()` triggers Worker 2 to reject too, `Promise.all` attaches handlers to **all** worker promises so Node never warns about `UnhandledPromiseRejection`!",
    "**Link external `signal`:** using `AbortSignal.any([userSignal, ac.signal])` (when supported) handles both caller abort AND fail-fast abort seamlessly."
  ],
  deeper: {
    titles: [
      "Why `nextIndex++` is race-free in JS (no mutex needed!)",
      "Concurrency limit (`in-flight`) vs QPS rate limit (token bucket)",
      "Fail-fast `stopped = true` + internal `AbortController`",
      "`mapLimitSettled` for resilient multi-file uploads"
    ],
    next: ["retry-backoff-jitter", "promise-all-allsettled-polyfills", "cancellation-abort-backpressure"]
  },
  practice: {
    title: "Quick `mapLimit` verification tests",
    after: 1,
    points: [
      ["Peak concurrency check", "Track `active++; maxActive = Math.max(maxActive, active);` — assert `maxActive <= limit`!"],
      ["Order preservation", "Pass slow-first `[300, 50, 10]` — assert results equal `[300, 50, 10]`!"],
      ["Fail-fast check", "Fail item 1 of 10 with `limit = 2` — assert items 4..10 **never even start**!"]
    ]
  },
  senior: {
    layers: {
      title: "`mapLimit` engineering invariants",
      head: ["Invariant", "How guaranteed"],
      rows: [
        ["Peak in-flight `<= limit`", "Spawns exactly `Math.min(limit, items.length)` worker loops"],
        ["Zero head-of-line blocking", "Shared `nextIndex++` cursor (not sequential chunk batches!)"],
        ["Exact input order", "`results[i] = await fn(...)` (never `push`!)"],
        ["Stop new work on error", "`stopped = true` + `AbortController.abort(err)`"],
        ["Safe edge inputs", "Validates `limit >= 1`, handles `[]` and `limit > items.length`"]
      ],
      note: "Always distinguish **concurrency cap** (simultaneous in-flight) from **rate limit** (requests per second)."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Sync error inside `fn(items[i])`", "Because `worker` is `async` and wraps `fn` inside `try/catch`, sync throws reject cleanly through `Promise.all(workers)`."]
        ]
      ]
    ],
    measure: [
      "**Test:** assert `maxActive === Math.min(limit, items.length)`, exact input order, `[] → []`, and unstarted items skipped on fail-fast."
    ],
    code: {
      lang: "js",
      src: "const items = [10, 20, 30]; let next = 0;\nconsole.log('Atomic grabs:', [next++, next++, next++]);",
      see: "`Atomic grabs: [ 0, 1, 2 ]` — single-threaded JS guarantees no two workers grab the same index!"
    },
    add: "Senior engineers **reject batch chunking** (head-of-line blocking!), explain **why `nextIndex++` is atomic in JS**, preserve **input order (`results[i]`)**, stop unstarted work on error (**`stopped = true` + `AbortController`**), offer **`mapLimitSettled`**, and distinguish **concurrency vs QPS rate limits**."
  },
  sources: [
    ["MDN: `Promise.all()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all"],
    ["GitHub: `p-limit` / `p-map` (industry-standard reference)", "https://github.com/sindresorhus/p-map"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `export async function mapLimit(items, limit, worker, { signal } = {}) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('limit must be a positive integer');
  }
  if (items.length === 0) return [];
  if (signal?.aborted) throw signal.reason ?? new DOMException('Aborted', 'AbortError');

  const results = new Array(items.length);
  let nextIndex = 0;
  let stopped = false;

  const internalAc = new AbortController();
  const onExternalAbort = () => {
    stopped = true;
    internalAc.abort(signal.reason);
  };
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  async function runWorker() {
    while (!stopped && nextIndex < items.length) {
      const i = nextIndex++; // atomic in single-threaded JS!
      try {
        results[i] = await worker(items[i], i, internalAc.signal);
      } catch (err) {
        if (!stopped) {
          stopped = true;
          internalAc.abort(err); // stop unstarted & signal siblings!
        }
        throw err;
      }
    }
  }

  try {
    const count = Math.min(limit, items.length);
    await Promise.all(Array.from({ length: count }, runWorker));
    return results;
  } finally {
    signal?.removeEventListener('abort', onExternalAbort); // zero listener leak!
  }
}`,
  walk: [
    "Validates `limit` is a positive integer, returns `[]` immediately for empty arrays, and respects an already-aborted `signal`.",
    "Spawns **`Math.min(limit, items.length)`** workers sharing one `nextIndex++` cursor — zero head-of-line blocking and strictly `<= limit` concurrent tasks!",
    "`results[i] = await worker(...)` preserves exact **input order** regardless of which task finishes first.",
    "`finally` removes the external `'abort'` listener so long-lived `AbortSignal`s never leak closures!"
  ],
  blocks: {
    main: ["javascript", "Production mapLimit concurrency pool"],
    intro: "Need partial-success semantics (like uploading 20 photos where 1 fails)? Use the `Settled` sibling:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Bonus: mapLimitSettled (never stops on 1 bad upload!)",
        src: "export async function mapLimitSettled(items, limit, worker, opts) {\n  return mapLimit(items, limit, async (item, i, sig) => {\n    try {\n      return { status: 'fulfilled', value: await worker(item, i, sig) };\n    } catch (reason) {\n      return { status: 'rejected', reason };\n    }\n  }, opts);\n}",
        notes: [
          "Reuses `mapLimit` in 8 lines — every item runs to completion and returns exact `Promise.allSettled` outcome shapes!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "items", label: "Total tasks", min: 4, max: 20, value: 8 },
      { id: "limit", label: "Concurrency limit", min: 1, max: 8, value: 3 }
    ],
    run: v => {
      const workers = Math.min(v.limit, v.items);
      return `With <b>${v.items} tasks</b> and <code>limit = ${v.limit}</code>:<br>
        • Workers spawned: <b>${workers}</b> (at most ${workers} in-flight simultaneously!)<br>
        • Result order: <b>exact input order <code>0..${v.items - 1}</code></b> via <code>results[i]</code>.`;
    }
  },
  exercises: [
    [
      "Why is `const i = nextIndex++;` safe without a lock?",
      "Two async workers run concurrently in JS. Why can't both grab index `3`?",
      "JavaScript execution model.",
      "JavaScript is **single-threaded** — code runs to completion synchronously between `await` points, so `const i = nextIndex++;` executes atomically!"
    ],
    [
      "Batch chunking vs worker pool",
      "Tasks take `[900, 100, 100, 100]` ms with `limit = 2`. Compute total time for sequential chunks vs `mapLimit`.",
      "When does task #2 start?",
      "Chunks: `max(900, 100) + max(100, 100) =` **`1000 ms`**. Pool: W1 runs `900 ms`, W2 runs `100 + 100 + 100 = 300 ms` → **`900 ms`**! (Even bigger gap on many skewed jobs!)"
    ],
    [
      "Spot the infinite hang",
      "Caller calls `mapLimit(urls, 0, fetch)`. What happens if you omit `if (limit < 1) throw new RangeError(...)`?",
      "How many workers spawn?",
      "`Math.min(0, urls.length) = 0` workers spawn — `Promise.all([])` silently resolves `[empty, empty, ...]` **without running a single task!**"
    ]
  ],
  myths: [
    ["Batching with a `for` loop + `Promise.all(chunk)` is optimal concurrency.", "One slow task in a chunk leaves all other workers **sitting idle** (head-of-line blocking)!"],
    ["You need a mutex/lock around `nextIndex++` in JS async workers.", "Single-threaded JS executes `nextIndex++` atomically before hitting `await`."],
    ["`mapLimit(items, 5, fn)` guarantees ≤ 5 requests per second.", "No — concurrency limit ≠ **QPS rate limit**! Fast 20 ms calls still hit ~250 req/sec."],
    ["Spawning `limit` workers always creates `limit` OS threads.", "They are lightweight **JS async coroutines** sharing the single event loop."],
    ["`mapLimit` automatically cancels sibling in-flight fetches on failure.", "Only if you pass and honor an **`AbortSignal`** inside `worker`!"]
  ],
  mistakes: [
    "Writing sequential `Promise.all` chunks instead of a sliding worker pool.",
    "Using `results.push()` instead of `results[i]` (scrambles order!).",
    "Forgetting to set `stopped = true` when a worker throws (keeps launching remaining items!).",
    "Forgetting `signal.removeEventListener('abort', ...)` inside `finally`."
  ],
  say: "Instead of chunking into sequential Promise.all batches — which strands idle workers whenever one item in a batch is slow — I write mapLimit as a sliding worker pool. I validate limit is a positive integer, return [] immediately for empty inputs, and spawn Math.min(limit, items.length) async worker coroutines sharing a single nextIndex cursor. Because JavaScript runs single-threaded between awaits, nextIndex++ is atomic without locks. Each worker assigns results[i] to preserve input order. On error I set stopped = true and trigger an internal AbortController so unstarted tasks never launch and cooperative in-flight tasks cancel, while finally removes any external abort listener. I also distinguish concurrency cap from QPS rate limiting and offer a mapLimitSettled wrapper when partial failures should not abort the batch.",
  follow: [
    "Note how clean mapLimitSettled is: it wraps the worker to return fulfilled/rejected outcome objects so all 20 uploads finish even if photo #3 fails.",
    ["Why does a sliding worker pool beat sequential `Promise.all` chunks?", "When one task in a chunk is slow, chunking leaves all other slots idle until it finishes; a pool pulls the next item immediately when any slot frees up."],
    ["Is `mapLimit(items, 5, fn)` a rate limiter (5 req/sec)?", "No — it caps **in-flight concurrency** (5 active at once). Fast 20 ms tasks can still fire 250 req/sec; use a token bucket for QPS limits."],
    ["Why isn't a lock needed for `const i = nextIndex++`?", "JS executes synchronously on one thread between `await` points, so grabbing and incrementing `nextIndex` is atomic."],
    ["What if `limit` exceeds `items.length`?", "Spawn only `Math.min(limit, items.length)` workers so no useless idle coroutines are created."]
  ],
  check: [
    ["Why does a sliding worker pool beat chunking with `Promise.all`?", "Eliminates **head-of-line blocking** — the instant any worker finishes, it immediately pulls the next item."],
    ["Why assign `results[i]` instead of `results.push()`?", "Preserves exact **input order** even when tasks finish out of order."]
  ],
  quiz: [
    ["How many workers should `mapLimit(3Items, 10, fn)` spawn?", "**`3`** (`Math.min(limit, items.length)`)."],
    ["If `mapLimit` limits concurrency to `5` and each request takes `100 ms`, roughly how many req/sec fire?", "**~50 req/sec** (concurrency ≠ QPS rate limit!)."],
    ["What happens inside `mapLimit` when one worker throws (fail-fast)?", "Sets **`stopped = true`** + aborts internal `AbortController` so unstarted items don't launch."],
    ["How do you prevent leaking an external `AbortSignal` listener?", "Call `signal.removeEventListener('abort', onExternalAbort)` in **`finally`**."]
  ],
  keys: [
    "Spawn **`Math.min(limit, items.length)`** async workers sharing **`nextIndex++`** (zero chunk waste!).",
    "Store **`results[i]`** for exact input order; validate `limit >= 1` & handle `[]`.",
    "Fail fast with **`stopped = true` + `AbortController`**; remove external listener in **`finally`**.",
    "Concurrency cap ≠ **QPS rate limit**; wrap in **`mapLimitSettled`** for partial-success batches."
  ],
  moreKeys: [
    "`const i = nextIndex++;` before `await` is atomic in single-threaded JS.",
    "Powers file uploaders, image processors, and rate-friendly API batch jobs."
  ],
  rule: "Pull the next task the instant one finishes, store by index, stop on error, and know concurrency ≠ QPS.",
  portal: {
    good: [
      "Sliding worker pool (`Math.min(limit, len)` sharing `nextIndex++`) beats sequential `Promise.all` chunks.",
      "Store `results[i]`, fail-fast w/ `stopped` + `AbortController`, remove listener in `finally`."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "promises", "performance"],
      src: "while (!stopped && nextIndex < items.length) {\n  const i = nextIndex++;\n  results[i] = await worker(items[i], i, ac.signal);\n}"
    }
  }
});
