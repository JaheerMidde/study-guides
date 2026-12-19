registerGuide("promise-all-allsettled-polyfills", {
  id: "promise-all-allsettled-polyfills",
  track: "vanilla",
  order: 6,
  level: "Medium",
  title: "Promise.all and Promise.allSettled polyfills",
  concepts: ["async", "promises", "polyfills"],
  goal: "You will be able to implement both **`Promise.all`** and **`Promise.allSettled`** from scratch — preserving **input order** (not completion order!), handling **non-promise values & iterables**, **empty arrays (`[]`)**, **fail-fast rejection** vs **wait-for-every-outcome**, and tracking **completion count instead of `results.length`**.",
  expects: "A staple Medium JS interview task. Interviewers watch closely for **5 classic bugs**: forgetting `Promise.resolve(item)` for plain values, using `results.push()` instead of `results[i]`, hanging forever on `[]`, forgetting `remaining` counter (checking `results.length` breaks on sparse arrays!), and not converting generic iterables (like `Set`).",
  ask: [
    "Implement `promiseAll(iterable)` without calling `Promise.all`.",
    "Implement `promiseAllSettled(iterable)` returning `{ status, value | reason }`.",
    "Why does `results.push(val)` break `Promise.all`?",
    "Why does checking `results.length === items.length` fail even when you assign `results[i] = val`?"
  ],
  words: [
    ["`Promise.all(iterable)`", "Resolves with an array of values in **input order** once **all** fulfill; **rejects immediately** on the first rejection."],
    ["`Promise.allSettled(iterable)`", "Waits for **every** promise to finish and **always resolves** with `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`."],
    ["Fail-fast", "`Promise.all` rejects as soon as the *first* rejection arrives — it does **not** cancel the other still-running promises!"],
    ["Input order vs settlement order", "If item `[0]` takes `200 ms` and item `[1]` takes `10 ms`, `results` must still be `[val0, val1]`, **not** `[val1, val0]`!"],
    ["Sparse-length trap", "Assigning `results[2] = 'c'` sets `results.length === 3` immediately even though slots `0` and `1` haven't settled yet!"],
    ["`remaining` / `settledCount`", "Dedicated integer counter incremented on each settlement — the **only** reliable way to know when all items finished."],
    ["`Promise.resolve(item)`", "Normalizes non-promise values (`42`, `'hi'`), native Promises, and foreign thenables into a proper Promise."],
    ["Iterable (`Array.from` / `for..of`)", "Spec accepts *any* iterable (`Array`, `Set`, `Map`, generator), not just arrays!"],
    ["Empty iterable (`[]`)", "`Promise.all([])` and `Promise.allSettled([])` must resolve immediately to `[]` (not hang forever!)."],
    ["`Symbol.iterator`", "What makes a value iterable — wrapping the loop in `try/catch` turns a bad non-iterable input into a rejected promise!"],
    ["`{ status: 'fulfilled', value }`", "Exact outcome object shape emitted by `Promise.allSettled` on success."],
    ["`{ status: 'rejected', reason }`", "Exact outcome object shape emitted by `Promise.allSettled` on rejection."]
  ],
  like: [
    "Ordering 3 dishes at a restaurant table",
    "One table metaphor explains `all` vs `allSettled` and input order instantly.",
    [
      ["`Promise.all`", "Wait until **all 3 plates** arrive — place them in each guest's chair order (`results[i]`), even if dish #3 comes out first! If the kitchen drops *any* plate, cancel waiting and tell the table immediately."],
      ["`Promise.allSettled`", "Wait until the kitchen finishes **every order**, then write a status card for each guest: *'Delivered: Pasta'* or *'Out of stock: Soup'* — never throws!"],
      ["Empty order (`[]`)", "Zero guests ordered — serve an empty tray immediately, don't wait forever!"]
    ]
  ],
  flow: [
    "Convert iterable safely (reject synchronously inside `new Promise` if invalid)",
    "Empty input (`items.length === 0`)? Resolve `[]` immediately",
    "Loop `i = 0..len-1` (capture `i` via `let`/`forEach`)",
    "Wrap each item in `Promise.resolve(item)`",
    "Store at `results[i]`, increment `done`; resolve when `done === total`"
  ],
  who: ["`results[i]` order", "`done` counter", "`Promise.resolve`", "handles `[]`", "non-cancelling"],
  read: "Assign by **index (`results[i]`)**, count with **`done++`** (never `results.length`!), wrap items in **`Promise.resolve()`**, and handle **`[]`** right up front.",
  explain: [
    "Both `Promise.all` and `Promise.allSettled` accept **any iterable** (arrays, `Set`, generators) — not just arrays! Wrapping `Array.from(iterable)` inside the `new Promise((resolve, reject) => { ... })` executor guarantees that passing `null` or `123` returns a **rejected Promise** instead of throwing a synchronous exception.",
    "Three classic bugs kill naive implementations: (1) **`results.push(value)`** saves results in *completion* order instead of *input* order; (2) **`if (results.length === items.length)`** resolves **too early** because writing `results[2] = x` jumps `.length` straight to `3` while `[0]` and `[1]` are still empty holes! Always track a separate **`completed`** counter; (3) **`[]` hangs forever** because the loop executes 0 times and never hits `resolve([])`.",
    "Once `promiseAll` clicks, `promiseAllSettled` is effortless: instead of rejecting on the first failure, both `.then` and `.catch` record an outcome object at `results[i]` and increment `completed`, resolving once `completed === total`. Remember also: **`Promise.all` does NOT cancel remaining requests** when one rejects — pass an `AbortController` signal if you want real cancellation!"
  ],
  steps: [
    [
      "Wrap in `new Promise((resolve, reject) => { ... })`",
      "Convert `const items = Array.from(iterable);` *inside* the executor (so passing a non-iterable like `null` rejects cleanly instead of throwing synchronously!).",
      "Matches native `Promise.all(null)` which returns a rejected Promise (`TypeError`)."
    ],
    [
      "Handle empty iterable immediately",
      "If `items.length === 0`, call `return resolve([]);` right away.",
      "Without this guard, the promise stays pending **forever**!"
    ],
    [
      "Allocate `results = new Array(items.length)` and `completed = 0`",
      "Never check `results.length` — always increment `completed` inside each settlement callback.",
      "Prevents early resolution when the *last* promise finishes first!"
    ],
    [
      "Normalize every entry with `Promise.resolve(item)`",
      "Accepts plain primitives (`42`, `'ok'`), native Promises, and custom thenables seamlessly.",
      "Loop with `items.forEach((item, i) => ...)` or `for (let i = 0; i < items.length; i++)` so each callback captures its own index `i`."
    ],
    [
      "`promiseAll`: store `results[i] = val` or pass `reject` straight through",
      "First rejection calls `reject(err)` immediately (native Promises ignore subsequent `resolve`/`reject` calls automatically — settle-once invariant!).",
      "Resolve with `results` only when `completed === items.length`."
    ],
    [
      "`promiseAllSettled`: record outcome objects in both branches",
      "Fulfilled → `{ status: 'fulfilled', value }`; rejected → `{ status: 'rejected', reason }`. Always increment `completed` and resolve when `completed === items.length`.",
      "Fun bonus: show the 3-line version built right on top of `Promise.all`!"
    ]
  ],
  detail: {
    gives: "Exact spec semantics for input ordering, plain values, generic iterables (`Set`, generators), empty inputs, and fail-fast vs wait-for-all.",
    not: "Neither combinator cancels in-flight HTTP requests when one rejects (nor catches **sync** errors thrown *before* the Promise is even created inside an array literal!)."
  },
  tables: [
    {
      at: 3,
      title: "`Promise.all` vs `Promise.allSettled` at a glance",
      head: ["Trait", "`Promise.all`", "`Promise.allSettled`"],
      rows: [
        ["All succeed", "Resolves `[v0, v1, ...]`", "Resolves `[{ status:'fulfilled', value }, ...]`"],
        ["One rejects", "**Rejects immediately** (fail-fast)", "Waits for all; marks failed item `{ status:'rejected', reason }`"],
        ["Empty input `[]`", "Resolves `[]`", "Resolves `[]`"],
        ["Plain values `[1, 'a']`", "Normalized via `Promise.resolve`", "Wrapped as `{ status:'fulfilled', value }`"],
        ["Best use case", "All-or-nothing (page needs user + cart)", "Independent work (batch uploads, dashboards)"]
      ],
      note: "For `Promise.all`, pass **`AbortController.signal`** if one failure should actually cancel sibling network requests."
    }
  ],
  more: {
    3: {
      how: "Prove why `results.length === items.length` fails immediately when index 2 resolves first:",
      lang: "js",
      code: "const results = [];\nresults[2] = 'finished-first';\nconsole.log('length:', results.length, '| actual items:', results);\nconsole.log('WRONG check (length === 3):', results.length === 3);",
      out: "length: 3 | actual items: [ <2 empty items>, 'finished-first' ]\nWRONG check (length === 3): true",
      see: "Slot `0` and `1` are still empty holes, yet `results.length === 3` lied and returned `true`! Always use a dedicated `completed` counter."
    }
  },
  staff: [
    "In **Node & browsers**, unhandled rejections from items `[1]` and `[2]` *after* item `[0]` already rejected `Promise.all` don't crash — because `Promise.all` **attached rejection handlers** to every item upfront!",
    "Remember **`Promise.allSettled` can be built cleanly on `Promise.all`**: `Promise.all(items.map(p => Promise.resolve(p).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason }))))`!",
    "Mention **concurrency limits**: firing `promiseAll` on 5,000 URLs opens 5,000 simultaneous requests (crashing browsers/APIs). Use a bounded worker pool (e.g. concurrency = 6) for large batches.",
    "Always note the **no-cancellation fact**: rejecting `Promise.all` ignores later settlements, yet underlying `fetch()` calls keep running unless aborted via `AbortSignal`."
  ],
  deeper: {
    titles: [
      "Building `promiseAllSettled` in 4 lines on top of `Promise.all`",
      "Bounded concurrency pool (`mapWithConcurrency`)",
      "Pairing `Promise.all` with `AbortController` for true cancellation",
      "Why `Array.from(iterable)` rejects cleanly on invalid input"
    ],
    next: ["promise-combinators", "promise-internals", "cancellation-abort-backpressure"]
  },
  practice: {
    title: "Interview test checklist",
    after: 1,
    points: [
      ["Out-of-order timers", "`[slow('A'), fast('B')]` resolves `['A', 'B']`, NOT `['B', 'A']`."],
      ["Plain values & `Set`", "`promiseAll(new Set([1, Promise.resolve(2), 3]))` → `[1, 2, 3]`."],
      ["Empty & non-iterable", "`promiseAll([])` → `[]`; `promiseAll(null)` → rejected `TypeError`."]
    ]
  },
  senior: {
    layers: {
      title: "5 bugs interviewers test in `promiseAll`",
      head: ["Bug", "Fix"],
      rows: [
        ["`results.push(v)` breaks order", "Assign **`results[i] = v`**"],
        ["`results.length === len` resolves early", "Track **`completed++`** counter"],
        ["`[]` hangs forever", "`if (items.length === 0) return resolve([]);`"],
        ["Plain value crashes `.then`", "Wrap with **`Promise.resolve(item)`**"],
        ["Non-iterable throws sync", "Run `Array.from(iterable)` **inside** `new Promise(...)`"]
      ],
      note: "The exact same 5 invariants apply to `promiseAllSettled`!"
    },
    groups: [
      [
        "Non-obvious quirk",
        [
          ["What if `item` is a throwing getter on an array?", "Keeping the loop inside `new Promise` catches synchronous throws and turns them into a clean rejected Promise!"]
        ]
      ]
    ],
    measure: [
      "**Verification:** verify with mixed plain values, `Set`, `[]`, `null`, slow-before-fast timers, and multiple rejections."
    ],
    code: {
      lang: "js",
      src: "const a = Promise.resolve(1), b = 2;\nPromise.all([a, b]).then(r => console.log('all:', r));\nconsole.log('Sync check ran before microtask');",
      see: "`Sync check ran before microtask` then `all: [ 1, 2 ]` — native settlement is always async via microtask."
    },
    add: "Senior engineers handle **generic iterables (`Array.from` inside executor)**, use **`completed` counter** (explaining the sparse-length bug), note **Promise.all doesn't cancel sibling fetches**, and mention **bounded concurrency** for large batches."
  },
  sources: [
    ["MDN: `Promise.all()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all"],
    ["MDN: `Promise.allSettled()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled"],
    ["MDN: Iterables & `Array.from()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from"]
  ],
  code: `function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    let items;
    try {
      items = Array.from(iterable); // supports Array, Set, generators; catches non-iterable!
    } catch (err) {
      return reject(err);
    }

    if (items.length === 0) return resolve([]);

    const results = new Array(items.length);
    let completed = 0;

    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        completed += 1;
        if (completed === items.length) resolve(results);
      }, reject); // fail-fast: first rejection rejects the whole Promise
    });
  });
}

function promiseAllSettled(iterable) {
  return new Promise((resolve, reject) => {
    let items;
    try {
      items = Array.from(iterable);
    } catch (err) {
      return reject(err);
    }

    if (items.length === 0) return resolve([]);

    const results = new Array(items.length);
    let completed = 0;

    const record = (index, outcome) => {
      results[index] = outcome;
      completed += 1;
      if (completed === items.length) resolve(results);
    };

    items.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => record(index, { status: 'fulfilled', value }),
        (reason) => record(index, { status: 'rejected', reason })
      );
    });
  });
}`,
  walk: [
    "`Array.from(iterable)` runs inside `try/catch` inside `new Promise` so passing `null` or `42` returns a rejected `TypeError` Promise cleanly (matching the spec!).",
    "`if (items.length === 0) return resolve([]);` avoids hanging forever on empty inputs.",
    "`results[index] = value` preserves **input order**, and `completed += 1` prevents the sparse `.length` early-resolution bug.",
    "`Promise.resolve(item)` handles plain values, native Promises and custom thenables seamlessly."
  ],
  blocks: {
    main: ["javascript", "Spec-faithful promiseAll & promiseAllSettled"],
    intro: "Compare the clean standalone `promiseAllSettled` with the 4-line version built right on top of `promiseAll`:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Bonus: 4-line promiseAllSettled built on Promise.all",
        src: "const allSettledShort = (iterable) =>\n  Promise.all(\n    Array.from(iterable, (item) =>\n      Promise.resolve(item).then(\n        (value) => ({ status: 'fulfilled', value }),\n        (reason) => ({ status: 'rejected', reason })\n      )\n    )\n  );",
        notes: [
          "Because every inner promise catches its own rejection and returns `{ status: 'rejected', reason }`, `Promise.all` never rejects — wait: wrap in `Promise.resolve().then(...)` or `try/catch` if you also want non-iterable `null` to return a rejected promise instead of throwing synchronously!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "p1Fail", label: "Task #1 fails? (0=ok, 1=reject)", min: 0, max: 1, value: 1 },
      { id: "p0Delay", label: "Task #0 delay (ms)", min: 50, max: 500, step: 50, value: 300 },
      { id: "p1Delay", label: "Task #1 delay (ms)", min: 50, max: 500, step: 50, value: 100 }
    ],
    run: v => {
      const all = v.p1Fail
        ? `<b>REJECTS at ${v.p1Delay} ms</b> (Task #0 still keeps running in background!)`
        : `<b>RESOLVES at ${Math.max(v.p0Delay, v.p1Delay)} ms</b> with <code>['val0', 'val1']</code> (input order!)`;
      const settled = `<b>RESOLVES at ${Math.max(v.p0Delay, v.p1Delay)} ms</b> with <code>[{status:'fulfilled', value:'val0'}, {status:'${v.p1Fail ? "rejected" : "fulfilled"}', ...}]</code>`;
      return `• <code>Promise.all</code>: ${all}<br>• <code>Promise.allSettled</code>: ${settled}`;
    }
  },
  exercises: [
    [
      "Find the early-resolve bug",
      "A dev writes `results[i] = val; if (results.length === items.length) resolve(results);`. Item 2 resolves first in 10 ms; items 0 and 1 take 500 ms. What happens?",
      "What is `[ , , 'x' ].length`?",
      "`results.length` jumps to **`3`** immediately, so `Promise.all` resolves prematurely with **`[empty, empty, 'x']`**! Always use a `completed` counter."
    ],
    [
      "Fix synchronous throw on `promiseAll(null)`",
      "What must `promiseAll(null)` do: throw synchronously or return a rejected Promise?",
      "Matches native `Promise.all(null)`.",
      "Return a **rejected Promise** with `TypeError` — that's why `Array.from(iterable)` goes *inside* `new Promise(...)`."
    ],
    [
      "Does `Promise.all` abort sibling fetches?",
      "You call `Promise.all([fetch('/a'), fetch('/b')])`. `/a` fails in 20 ms while `/b` takes 2 s. Is `/b` aborted?",
      "Does `Promise.all` know about `fetch`?",
      "**No!** `Promise.all` rejects immediately at 20 ms, yet `/b` keeps running until completion unless you explicitly abort via `AbortController`."
    ]
  ],
  myths: [
    ["`Promise.all` returns results in the order promises finished.", "Always **input order** (`results[i]`), regardless of which finished first."],
    ["When `Promise.all` rejects, it cancels all other running promises.", "No — JS Promises aren't cancellable by default; use `AbortController` for `fetch`."],
    ["`results.length === items.length` tells you every promise settled.", "Setting `results[last] = v` jumps `.length` immediately leaving empty holes — use a `completed` counter!"],
    ["`Promise.all([])` hangs forever because nothing settles.", "Native spec resolves immediately to `[]`."],
    ["Only arrays can be passed to `Promise.all`.", "Any **iterable** works (`Set`, `Map.values()`, generators, strings)."]
  ],
  mistakes: [
    "Using `results.push(value)` instead of `results[index] = value`.",
    "Checking `results.length === items.length` instead of a dedicated `completed` counter.",
    "Forgetting the `items.length === 0` early return.",
    "Forgetting `Promise.resolve(item)` when mixing raw primitives with Promises."
  ],
  say: "Both promiseAll and promiseAllSettled run inside new Promise, convert any iterable with Array.from inside try/catch so invalid inputs reject cleanly, and resolve [] immediately for empty inputs. I store outcomes by index in results[i] to preserve input order, wrap every item with Promise.resolve to support plain values and thenables, and track a dedicated completed counter because checking results.length breaks when the last index settles first. promiseAll passes reject straight through for fail-fast behaviour while noting sibling fetches are not cancelled unless wired to AbortController; promiseAllSettled records fulfilled or rejected outcome objects and always resolves once completed equals total.",
  follow: [
    "For large batches of 500+ URLs I never pass them all into Promise.all at once — I use a bounded concurrency pool so I don't overwhelm the browser connection limit or backend rate limits.",
    ["Why use a `completed` counter instead of `results.length`?", "Assigning `results[2] = x` sets `results.length` to 3 while indices 0 and 1 are still unsettled holes."],
    ["Why put `Array.from(iterable)` inside `new Promise`?", "Ensures passing `null` or a non-iterable returns a rejected Promise (`TypeError`) instead of throwing synchronously."],
    ["How does `Promise.allSettled` behave on rejections?", "It waits for every promise to finish and always resolves with `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`."],
    ["Can you pass a `Set` of numbers to `Promise.all`?", "Yes — any iterable works, and `Promise.resolve` wraps each plain number."]
  ],
  check: [
    ["In what order does `Promise.all` return resolved values?", "**Input order** (matching the iterable), not settlement order."],
    ["What does `Promise.all([])` resolve to?", "`[]` (empty array) immediately."]
  ],
  quiz: [
    ["What happens if you check `results.length === items.length` when assigning `results[i]`?", "Resolves prematurely with sparse empty holes the moment the *last* item finishes first."],
    ["Does `Promise.all` cancel remaining `fetch()` requests after one rejects?", "No — wire `AbortController` if you need actual network cancellation."],
    ["What are the exact two shapes returned by `Promise.allSettled`?", "`{ status: 'fulfilled', value }` and `{ status: 'rejected', reason }`."],
    ["Why wrap items in `Promise.resolve(item)`?", "Normalizes plain values, native Promises, and custom thenables."]
  ],
  keys: [
    "Convert any iterable **inside `new Promise`** (`Array.from` + `try/catch`).",
    "Handle **`[]`** immediately (`resolve([])`).",
    "Assign **`results[i]`** (input order) + count **`completed++`** (never `results.length`!).",
    "Wrap items with **`Promise.resolve()`**; remember `Promise.all` **does NOT cancel** siblings."
  ],
  moreKeys: [
    "Watch out for firing thousands of promises at once — use a bounded concurrency pool.",
    "You can build `allSettled` concisely on top of `Promise.all` by catching each item into an outcome object."
  ],
  rule: "Index for order, counter for done, `Promise.resolve` for inputs, and handle `[]` first.",
  portal: {
    good: [
      "Assign `results[i]` (input order), track `completed++` (not `results.length`), handle `[]` up front.",
      "Wrap items with `Promise.resolve()`, convert iterables inside `new Promise`, and note no auto-cancel."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "promises", "polyfills"],
      src: "Promise.resolve(item).then((v) => {\n  results[i] = v;\n  if (++completed === items.length) resolve(results);\n}, reject);"
    }
  }
});
