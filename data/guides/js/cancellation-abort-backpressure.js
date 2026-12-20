registerGuide("cancellation-abort-backpressure", {
  id: "cancellation-abort-backpressure",
  track: "js",
  order: 27,
  level: "Hard",
  title: "Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure",
  concepts: ["javascript", "async", "streams", "abortcontroller"],
  goal: "You will be able to design **real** cancellation (not just ignoring stale UI replies!) using `AbortSignal.any()` / `AbortSignal.timeout()`, `for await...of` async generators with `return()` cleanup, and **backpressure** so fast producers never exhaust browser memory when consumers are slow.",
  expects: "Senior interviews distinguish *ignoring* a result from *actually freeing work, sockets and memory*. Expect concrete mastery of `AbortController`, combining signals with `AbortSignal.any`, cleaning up inside async generators' `finally` blocks when `break` invokes `.return()`, and pull-based **backpressure**.",
  ask: [
    "Why is 'ignoring the stale response' weaker than real cancellation with `AbortSignal`?",
    "How do you combine a user-cancel signal and a timeout signal cleanly?",
    "What happens inside an `async function*` generator when a `for await` loop executes `break`?",
    "What is backpressure, and how do pull-based async streams prevent OOM crashes?"
  ],
  words: [
    ["True cancellation", "Stopping upstream sockets, timers, loops and listeners so resources are actually released — not just ignoring the answer."],
    ["`AbortController` / `AbortSignal`", "The standard JS cancellation pair: controller calls `.abort(reason)`; signal notifies listeners & APIs."],
    ["`AbortSignal.timeout(ms)`", "Creates a signal that aborts automatically with `TimeoutError` after `ms` milliseconds."],
    ["`AbortSignal.any([s1, s2])`", "Combines multiple signals into one that aborts as soon as *any* input aborts (propagating its reason!)."],
    ["`signal.throwIfAborted()`", "Throws `signal.reason` immediately inside loops/steps when already cancelled."],
    ["`{ once: true }` abort listener", "Attaching abort listeners cleanly and removing them on completion to avoid leaking signals!"],
    ["Async generator (`async function*`)", "Produces values asynchronously one chunk at a time via `yield` (consumed with `for await...of`)."],
    ["Generator `.return()`", "Called automatically when a `for await` loop runs `break` or `return`, running the generator's `finally` cleanup!"],
    ["Backpressure", "Letting a slow consumer slow down a fast producer so unread chunks don't pile up in RAM."],
    ["Push vs Pull", "Push (`EventEmitter`/sockets) floods consumers regardless of speed; Pull (`for await` / `ReadableStream`) asks for the next chunk only when ready."],
    ["`ReadableStream` / `reader.cancel()`", "Standard web stream API exposing built-in backpressure and cancellation down to the network layer."],
    ["Leak on long-lived signal", "Attaching listeners to a global `AbortSignal` without removing them when each request finishes leaks memory forever!"]
  ],
  like: [
    "A conveyor belt with a pause button and a stop cord",
    "Think of streaming a giant log or AI response into a slow laptop.",
    [
      ["Ignoring stale result", "is letting the truck keep driving to your house and dumping parcels in the bin when it arrives."],
      ["`AbortSignal`", "is calling the driver to **turn around right now** and save fuel + bandwidth."],
      ["Async generator `finally`", "is shutting off the water tap automatically when you step out (`break` calls `.return()`)."],
      ["Backpressure (pull)", "is asking the baker for **one tray at a time** only after your shelf has space — instead of letting trays bury the kitchen floor!"]
    ]
  ],
  flow: [
    "Create controller + `AbortSignal.any([user, timeout])`",
    "Pass `signal` straight down every layer",
    "Check `throwIfAborted()` & detach abort listeners",
    "Pull chunks lazily (`for await` / streams)",
    "On `break` → `.return()` runs `finally` cleanup"
  ],
  who: ["single standard", "no lost link", "zero signal leaks", "built-in backpressure", "real release"],
  read: "Cancellation must be **cooperative end-to-end**: pass the same `signal` from the UI button through `fetch`, timers, streams and async loops — and always detach abort listeners once work finishes!",
  explain: [
    "Simply checking `if (!isCancelled) setData(res)` only hides stale UI — the browser still wastes TCP connections, downloads 10 MB of JSON, parses it, and leaves background loops running. **Real cancellation** threads **`AbortSignal`** through `fetch`, `addEventListener`, streams and custom async helpers so sockets abort immediately.",
    "**Async generators (`async function*`)** naturally give you **pull-based backpressure**: the producer *pauses* at each `yield` until the consumer's `for await` loop finishes processing the previous chunk — so memory stays bounded! And when the consumer exits early with `break`, JS calls **`gen.return()`**, running the generator's `finally` block to close readers/sockets cleanly.",
    "One sneaky leak seniors always watch: attaching `signal.addEventListener('abort', onAbort)` onto a **long-lived app-wide signal** without removing it when an operation succeeds pins every completed request closure in RAM forever!"
  ],
  steps: [
    [
      "Thread one `AbortSignal` through every layer",
      "Pass `{ signal }` to `fetch()`, `addEventListener()` and custom async helpers. Check `signal.throwIfAborted()` before expensive work.",
      "Always pass an explicit reason (`controller.abort(new DOMException('Cancelled', 'AbortError'))` or custom reason) for clear debugging."
    ],
    [
      "Compose user-cancel + timeout with `AbortSignal.any()`",
      "`const signal = AbortSignal.any([userController.signal, AbortSignal.timeout(5000)]);`",
      "Whichever fires first aborts the request with its exact reason (`AbortError` vs `TimeoutError`)."
    ],
    [
      "Remove abort listeners on completion (prevent leaks!)",
      "When wrapping a timer or custom promise with `signal`, remove the `'abort'` listener inside `finally` / `onDone` — otherwise a long-lived signal leaks every completed promise forever!",
      "A classic subtle bug in shared cancellation tokens."
    ],
    [
      "Use async generators (`async function*`) with `finally`",
      "Yield chunks lazily (`yield chunk`). Wrap setup/reader locks inside `try { ... } finally { await reader.cancel(); }`.",
      "When the consumer calls `break`, JS calls `.return()`, guaranteeing `finally` releases the underlying stream immediately!"
    ],
    [
      "Apply pull-based backpressure",
      "With `for await (const chunk of stream)`, the producer pauses at `yield` until the consumer finishes the current chunk and asks for the next.",
      "Unlike push-based `EventEmitter` (which fires 10,000 events into RAM even if UI renders at 60 fps), pull keeps memory flat."
    ],
    [
      "Still guard UI updates right before committing state",
      "Even after `abort()`, a response already buffered in the browser can resolve one microtask later — check `if (!signal.aborted) setState(data)` right before updating UI.",
      "Combines real resource cancellation with race-free React state."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "One signal stops everything",
      boxes: {
        user: ["User leaves the page", 0, 1],
        ctl: ["AbortController", 1, 1],
        fetch: ["fetch", 2, 0],
        loop: ["Export loop", 2, 1],
        timer: ["Retry timer", 2, 2],
        server: ["Server", 3, 0]
      },
      arrows: [["ctl", "fetch"], ["ctl", "loop"], ["ctl", "timer"], ["fetch", "server"]],
      frames: [
        { caption: "All three jobs receive the same `signal`. Nobody needs to know the others.", on: ["ctl"] },
        {
          caption: "The user leaves, and the page calls `controller.abort()` once.",
          on: ["user", "ctl"],
          arrows: [["user", "ctl"], ["ctl", "fetch"], ["ctl", "loop"], ["ctl", "timer"], ["fetch", "server"]]
        },
        {
          caption: "`fetch` rejects with an AbortError, and the browser closes the download. An answer that is still on its way is thrown away.",
          on: ["fetch"],
          gone: ["fetch"]
        },
        {
          caption: "The loop checks `signal.throwIfAborted()` before the next page, so page 38 is never requested.",
          on: ["loop"],
          gone: ["fetch", "loop"]
        },
        {
          caption: "The retry timer is cleared by its own abort listener. Nothing is left running in the browser.",
          on: ["timer"],
          gone: ["fetch", "loop", "timer"]
        },
        {
          caption: "The server may still finish what it started. Aborting stops waiting for the answer. It does not undo the work.",
          on: ["server"],
          gone: ["fetch", "loop", "timer"]
        }
      ]
    },
    gives: "Cooperative `AbortSignal` + `for await` async generators + pull backpressure actually close sockets, stop timers, free memory and survive early `break` cleanly.",
    not: "Calling `controller.abort()` does **not** magically interrupt a synchronous `while (true)` loop — your code must check `signal.aborted` / `throwIfAborted()` cooperatively."
  },
  tables: [
    {
      at: 5,
      title: "Push vs Pull streams (Backpressure)",
      head: ["", "Push (`EventEmitter` / raw WS)", "Pull (`for await` / `ReadableStream`)"],
      rows: [
        ["Who sets the pace?", "Producer (fast!)", "**Consumer (safe!)**"],
        ["Slow UI / fast server", "Chunks pile up in RAM → lag/OOM", "Producer pauses at `yield` until requested"],
        ["Early exit cleanup", "Manual `off()` easy to forget", "`break` triggers `.return()` → `finally`"],
        ["Best for", "Small discrete UI events", "Large downloads, AI token streams, pagination"]
      ],
      note: "Think of pull-based streaming as *natural flow control* — zero manual queue throttling needed for single consumers."
    }
  ],
  more: {
    4: {
      how: "Verify `break` automatically runs `finally` inside an async generator!",
      lang: "js",
      code: "async function* gen() {\n  try { yield 1; yield 2; yield 3; }\n  finally { console.log('CLEANUP RAN ON BREAK'); }\n}\n(async () => {\n  for await (const v of gen()) { console.log('got:', v); break; }\n})();",
      see: "`got: 1` followed immediately by `CLEANUP RAN ON BREAK` — JS invoked `.return()` automatically!"
    }
  },
  staff: [
    "Always watch **listener leaks on long-lived `AbortSignal`s** (e.g. a page-wide shutdown signal passed into 5,000 fetches). Always call `signal.removeEventListener('abort', onAbort)` when each fetch finishes!",
    "Remember **`AbortSignal.abort()` cannot undo server side effects already sent** (like a `POST /charge` that already reached Stripe). Cancellation protects the *client* and stops extra work; idempotency keys and server checks protect state.",
    "Distinguish **`AbortError`** (user navigated away / typed again — silent) from **`TimeoutError`** (server too slow — show Retry!). Checking `err.name` or `signal.reason` lets telemetry ignore harmless cancels.",
    "For huge AI/file streams where *even one* chunk arrives faster than rendering, batch UI updates with `requestAnimationFrame` on top of pull backpressure."
  ],
  deeper: {
    titles: [
      "Prevent leaks on long-lived `AbortSignal`s",
      "Client abort doesn't undo server writes",
      "Separate `AbortError` vs `TimeoutError`",
      "Batch fast stream updates per frame"
    ],
    next: ["async-js", "async-errors-boundaries", "streaming"]
  },
  practice: {
    title: "Cancellation checklist",
    after: 1,
    points: [
      ["Pass `{ signal }` everywhere", "`fetch`, `addEventListener`, custom sleep/retry helpers."],
      ["Clean up custom abort listeners", "Always remove listener inside `finally` when wrapping a signal."],
      ["Use `try/finally` in async generators", "So `break` releases underlying readers/sockets cleanly."]
    ]
  },
  senior: {
    layers: {
      title: "Cancellation & streaming failures",
      head: ["Bug", "Effect", "Fix"],
      rows: [
        ["Boolean `let cancelled = true` only", "Browser still downloads & parses 10 MB", "Pass `AbortSignal` to `fetch` + readers"],
        ["No `removeEventListener` on shared signal", "Every completed call leaks in memory", "Clean up abort listener in `finally`"],
        ["No `try/finally` inside `async function*`", "Breaking `for await` leaks open stream lock", "Wrap `yield` loop in `try/finally`"],
        ["Push buffer with no cap on fast stream", "Tab memory balloons to GBs", "Use pull (`for await` / `ReadableStream`)"],
        ["`AbortError` logged as P1 outage", "Monitoring spammed by normal navigation", "Filter expected `AbortError` vs `TimeoutError`"]
      ],
      note: "A custom `cancellableSleep(ms, signal)` that forgets `signal.removeEventListener` is one of the most common interview bugs."
    },
    groups: [
      [
        "Checking `signal.aborted` before starting",
        [
          ["Guard upfront", "Call `signal?.throwIfAborted()` at function entry so already-cancelled work exits immediately without allocating timers."]
        ]
      ]
    ],
    measure: [
      "**DevTools Network tab:** confirm aborted fetches show red `(canceled)` instead of downloading full bodies."
    ],
    code: {
      lang: "js",
      src: "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => { clearTimeout(id); reject(signal.reason); };\n    const id = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);\n    signal?.addEventListener('abort', onAbort, { once: true });\n  });\n}\nconst ac = new AbortController(); ac.abort(new Error('stopped'));\nsleep(1000, ac.signal).catch(e => console.log('cancelled:', e.message));",
      see: "`cancelled: stopped` — zero leaked timer and zero leaked abort listener!"
    },
    add: "Senior engineers deliver *real* cooperative cancellation: composing `AbortSignal.any` + `timeout`, detaching abort listeners to prevent leaks on long-lived signals, using `try/finally` inside async generators so `break` invokes `.return()`, and applying pull-based backpressure."
  },
  scenario: {
    title: "the search page that never stops working",
    text: [
      "A shop has a search box, and an 'Export all orders' button that loads 400 pages of data. Support reports two problems. Typing fast sometimes shows results for an older word. And after leaving the export page, the laptop fan keeps running.",
      "The Network panel shows why: 12 search requests run to the end, although only the last one matters. The export keeps loading pages for a screen that is gone. A teammate suggests an `isCancelled` flag."
    ],
    code: {
      lang: "js",
      src: "let isCancelled = false;\nasync function exportOrders() {\n  for (let page = 1; page <= 400; page++) {\n    const rows = await (await fetch('/api/orders?page=' + page)).json();\n    if (!isCancelled) addRows(rows);   // hides the result, the work goes on\n  }\n}"
    },
    asks: [
      "What does the flag fix, and what does it not fix?",
      "How do you stop the request, the loop and the listeners with one signal?",
      "The table can't draw rows as fast as they arrive. How do you slow the loading down?"
    ]
  },
  prereqs: ["async-js", "event-loop", "fix-fetch-race"],
  edge: [
    {
      q: "How do you tell a timeout from a user who cancelled?",
      a: "By the name of the error. `AbortSignal.timeout()` gives a `TimeoutError`, and a plain `abort()` gives an `AbortError`. Show a message for the first and stay silent for the second.",
      code: "const wait = (signal) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));\nconst user = new AbortController();\nwait(AbortSignal.any([user.signal, AbortSignal.timeout(5)])).catch((e) => console.log(e.name));\nconst other = new AbortController();\nwait(AbortSignal.any([other.signal, AbortSignal.timeout(5000)])).catch((e) => { console.log(e.name); process.exit(); });\nsetTimeout(() => other.abort(), 20);",
      out: "TimeoutError\nAbortError"
    },
    {
      q: "The headers have arrived, then you abort. What happens?",
      a: "`fetch` itself has already succeeded, but reading the body fails: `await res.json()` rejects with the abort error. So put both lines inside the same `try`."
    },
    {
      q: "You cancel a POST that creates an order. Is the order gone?",
      a: "You can't know. The server may have received it. Send an idempotency key with the request, so that a second try does not create a second order, and ask the server for the state before you tell the user anything."
    },
    {
      q: "What happens to a generator when the consumer uses `break`?",
      a: "JavaScript calls its `return()` method, and the `finally` block runs. That is the right place to release things. If you step through a generator by hand with `next()`, you must call `return()` yourself.",
      code: "async function* rows() {\n  try { yield 1; yield 2; yield 3; } finally { console.log('released'); }\n}\n(async () => {\n  for await (const row of rows()) { console.log(row); if (row === 2) break; }\n})();",
      out: "1\n2\nreleased"
    },
    {
      q: "Why can an app-wide signal leak memory?",
      a: "Each `addEventListener('abort', fn)` stays in its list until the signal aborts. If the signal lives as long as the app, thousands of finished jobs stay in memory. Remove the listener when the job is done, or give each job its own controller."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: `AbortSignal.any()`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static"],
    ["MDN: `async function*` & `return()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function*"],
    ["MDN: Streams API & Backpressure", "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Concepts#backpressure"]
  ],
  code: `// Cancellable async generator with automatic finally cleanup + pull backpressure
async function* pagedItems(fetchPage, { signal } = {}) {
  let cursor = null;
  try {
    do {
      signal?.throwIfAborted();
      const page = await fetchPage(cursor, signal);
      for (const item of page.items) {
        signal?.throwIfAborted();
        yield item; // PAUSES here until consumer asks for the next item (backpressure!)
      }
      cursor = page.nextCursor;
    } while (cursor);
  } finally {
    // Runs on normal end, thrown error, OR consumer 'break' (via generator.return()!)
    console.log('stream resources released');
  }
}

// Combining user cancellation + timeout cleanly:
// const signal = AbortSignal.any([userController.signal, AbortSignal.timeout(5000)]);`,
  walk: [
    "`signal?.throwIfAborted()` short-circuits immediately if already aborted before fetching or yielding.",
    "`yield item` pauses the producer completely until the consumer finishes the current item (natural pull backpressure!).",
    "`finally` runs automatically even if the consumer exits halfway via `break` (JS invokes `.return()`).",
    "`AbortSignal.any([user, timeout])` merges manual cancellation and timeout into one clean signal."
  ],
  blocks: {
    main: ["javascript", "cancellable async generator with backpressure & finally cleanup"],
    intro: "Study the async generator pattern above, then inspect leak-free `cancellableDelay`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "leak-free AbortSignal timer wrapper",
        src: "function delay(ms, signal) {\n  return new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };\n    const timer = setTimeout(() => {\n      signal?.removeEventListener('abort', onAbort); // CRITICAL: prevents signal leak!\n      resolve('ok');\n    }, ms);\n    signal?.addEventListener('abort', onAbort, { once: true });\n  });\n}\nconst ac = new AbortController();\nac.abort(new Error('user left'));\ndelay(5000, ac.signal).catch(e => console.log('clean cancel:', e.message));",
        notes: [
          "Always remove the `'abort'` listener when the timer finishes normally, or a shared signal pins every completed timer closure forever."
        ]
      },
      {
        lang: "js",
        title: "a request helper for real projects",
        src: "export class HttpError extends Error {\n  constructor(status, url) {\n    super('Request failed with ' + status);\n    this.name = 'HttpError';\n    this.status = status;\n    this.url = url;\n  }\n}\n\n// One place decides about timeouts, cancelling and status codes\nexport async function getJson(url, { signal, timeout = 8000, ...options } = {}) {\n  const limit = AbortSignal.timeout(timeout);\n  const both = signal ? AbortSignal.any([signal, limit]) : limit;\n  const res = await fetch(url, { ...options, signal: both });\n  if (!res.ok) throw new HttpError(res.status, url);\n  return res.json();                 // still inside the same signal\n}\n\n// What should the user see?\nexport function explain(error) {\n  if (error.name === 'AbortError') return null;             // they asked for it: say nothing\n  if (error.name === 'TimeoutError') return 'This takes longer than usual. Try again.';\n  if (error instanceof HttpError && error.status >= 500) return 'We have a problem. Try again in a minute.';\n  return 'Could not load this. Check your connection.';\n}\n\n// React: a new search cancels the one before it, and so does leaving the page\nfunction useSearch(query) {\n  const [state, setState] = useState({ items: [], message: null });\n  useEffect(() => {\n    const controller = new AbortController();\n    getJson('/api/search?q=' + encodeURIComponent(query), { signal: controller.signal })\n      .then((items) => setState({ items, message: null }))\n      .catch((error) => {\n        const message = explain(error);\n        if (message) setState((old) => ({ ...old, message }));\n      });\n    return () => controller.abort();\n  }, [query]);\n  return state;\n}",
        notes: [
          "The caller's signal and the time limit are joined with `AbortSignal.any`. Whichever comes first wins.",
          "A cancelled request is not an error for the user, so `explain` returns nothing.",
          "The effect's cleanup cancels the old search before the next one starts. This fixes both the wrong results and the wasted work."
        ]
      },
      {
        lang: "js",
        title: "backpressure you can count",
        src: "const pause = (ms) => new Promise((r) => setTimeout(r, ms));\nlet loaded = 0, shown = 0, most = 0;\n\nasync function* pages(total) {\n  for (let page = 1; page <= total; page++) {\n    await pause(1);                       // a fast server\n    loaded++;\n    most = Math.max(most, loaded - shown);\n    yield page;                           // waits here until the consumer wants more\n  }\n}\n\n(async () => {\n  for await (const page of pages(20)) {\n    await pause(4);                       // a slow table\n    shown++;\n  }\n  console.log('pull, one at a time: at most', most, 'page waiting');\n\n  loaded = shown = most = 0;\n  const queue = [];\n  const producer = (async () => {         // push: loads without asking\n    for (let page = 1; page <= 20; page++) { await pause(1); loaded++; queue.push(page); most = Math.max(most, queue.length); }\n  })();\n  while (shown < 20) { if (queue.length) { queue.shift(); shown++; } await pause(4); }\n  await producer;\n  console.log('push without limit: more than 8 pages waiting:', most > 8);\n})();",
        out: "pull, one at a time: at most 1 page waiting\npush without limit: more than 8 pages waiting: true",
        notes: [
          "With a generator, the slow side sets the speed. Memory stays flat, whether there are 20 pages or 20,000.",
          "The price is that nothing is prepared in advance. A small buffer of two or three pages is a good middle way."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "action", label: "Event", options: ["User cancels search (AbortController)", "Request hits 5 s timeout", "Consumer runs `break` in `for await`", "Fast server + slow consumer", "Long-lived signal + no removeEventListener"] }
    ],
    run: v => {
      const m = {
        "User cancels search (AbortController)": "Socket aborts immediately (<code>AbortError</code>). Safe to ignore silently — don't show error banner!",
        "Request hits 5 s timeout": "<code>AbortSignal.timeout(5000)</code> aborts with <code>TimeoutError</code> — show user Retry message and track latency.",
        "Consumer runs `break` in `for await`": "JS calls <code>generator.return()</code> automatically, executing the generator's <b><code>finally</code></b> block to release readers/locks!",
        "Fast server + slow consumer": "Pull-based <code>yield</code> pauses the producer until the consumer asks for the next item — bounded RAM (<b>backpressure</b>).",
        "Long-lived signal + no removeEventListener": "<b>Memory leak!</b> Completed request closures stay pinned inside the signal's internal listener list forever."
      };
      return m[v.action];
    }
  },
  exercises: [
    [
      "Why isn't `let ignore = false` real cancellation?",
      "If a user leaves a slow report download, what keeps wasting resources with only a boolean flag?",
      "Think network socket, JSON parsing and memory.",
      "The browser keeps the HTTP connection open, downloads the full payload, parses it and burns CPU/RAM before discarding the result. Pass an `AbortSignal` to `fetch` instead."
    ],
    [
      "Fix the signal memory leak",
      "Inside `delay(ms, signal)`, what happens if 10,000 requests finish normally without `signal.removeEventListener('abort', onAbort)`?",
      "Where does `onAbort` stay stored?",
      "A long-lived shared `signal` retains all 10,000 `onAbort` closures in memory! Remove the listener when the timer resolves."
    ],
    [
      "Combine cancel + timeout",
      "Write one line combining `userAc.signal` and a 3-second timeout.",
      "Static helper on `AbortSignal`.",
      "`const signal = AbortSignal.any([userAc.signal, AbortSignal.timeout(3000)]);`"
    ]
  ],
  myths: [
    ["Checking `if (!cancelled)` in React `useEffect` cancels the `fetch`.", "It only skips `setState`; pass `AbortController.signal` to actually abort the network request."],
    ["`AbortController.abort()` rolls back a `POST` request on the server.", "If the server already processed it, aborting only drops the client connection — use idempotency keys for writes."],
    ["`break` inside `for await` skips the async generator's `finally` block.", "JS invokes `generator.return()`, running `finally` automatically so resources release."],
    ["Attaching `{ once: true }` to a shared `AbortSignal` prevents all leaks.", "If the operation succeeds *without* aborting, the listener still stays attached until explicitly removed!"],
    ["`AbortSignal` can forcibly kill a synchronous `while (true)` loop.", "JS cancellation is cooperative — your loop must poll `signal.aborted` / `throwIfAborted()`."]
  ],
  mistakes: [
    "Forgetting `signal.removeEventListener('abort', onAbort)` when operations finish normally.",
    "Not guarding `if (!signal.aborted)` before committing final UI state.",
    "Treating `AbortError` and `TimeoutError` identically in error banners and alerts.",
    "Using push-based buffers with no cap on huge streaming responses."
  ],
  say: "Real cancellation stops work and releases sockets, timers and memory rather than just ignoring stale replies. I thread one AbortSignal through fetch, listeners and custom helpers — composing user cancels and timeouts with AbortSignal.any and AbortSignal.timeout — and always remove abort listeners when work succeeds so long-lived signals don't leak closures. For streams, async generators with for await give natural pull-based backpressure because yield pauses the producer until the consumer is ready, and breaking out calls .return() automatically so finally cleans up readers and locks.",
  follow: [
    "I also keep two practical nuances in mind: JS cancellation is cooperative and cannot undo a POST write the server already processed, and I separate silent AbortError user cancels from actionable TimeoutError alerts in monitoring.",
    ["Difference between `{ once: true }` and `removeEventListener` on a shared signal?", "`once` removes the listener only if the signal *aborts*. If the operation finishes normally, you must call `removeEventListener` explicitly or it leaks."],
    ["What does `break` inside `for await` call on an async generator?", "`generator.return()`, which executes the generator's `finally` cleanup block."],
    ["What is backpressure?", "A slow consumer pacing a fast producer so unread chunks don't accumulate endlessly in memory."],
    ["How do you combine a manual abort and a timeout?", "`AbortSignal.any([controller.signal, AbortSignal.timeout(ms)])`."]
  ],
  check: [
    ["Does `controller.abort()` cancel a synchronous `while` loop automatically?", "No — cancellation is cooperative; code must check `signal.aborted` or call `signal.throwIfAborted()`."],
    ["Which static method combines multiple `AbortSignal`s?", "`AbortSignal.any([s1, s2])`."]
  ],
  quiz: [
    ["What runs when you `break` out of a `for await` loop over an async generator?", "`.return()` triggers the generator's `finally` block."],
    ["Which error name indicates `AbortSignal.timeout()` fired?", "`TimeoutError`."],
    ["Why do push-based streams risk OOM when consumers are slow?", "Fast producers keep pushing chunks into memory without waiting."],
    ["Must you remove an abort listener even when `{ once: true }` was passed?", "Yes — if the task finishes without aborting, the listener remains attached to the signal."]
  ],
  keys: [
    "Real cancellation aborts work via `AbortSignal` (not just ignoring stale results).",
    "Combine manual cancel + timeout with `AbortSignal.any([s, AbortSignal.timeout(ms)])`.",
    "Always remove `'abort'` listeners on normal completion (prevents signal leaks!).",
    "`async function*` + `for await`: pull backpressure + `break` calls `.return()` → `finally`."
  ],
  moreKeys: [
    "Separate silent `AbortError` from alertable `TimeoutError`.",
    "Client abort cannot undo writes already processed by the server."
  ],
  rule: "Thread one `AbortSignal` end to end, detach listeners on completion, and let pull streams pace memory.",
  portal: {
    good: [
      "Thread `AbortSignal` end to end (compose with `AbortSignal.any` + `AbortSignal.timeout`).",
      "Remove abort listeners on normal finish so long-lived signals never leak.",
      "`async function*` + `for await` gives pull backpressure and runs `finally` on `break` via `.return()`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "async", "streams", "abortcontroller"],
      src: "const signal = AbortSignal.any([ac.signal, AbortSignal.timeout(5000)]);"
    }
  }
});
