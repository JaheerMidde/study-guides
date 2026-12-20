registerGuide("promise-internals", {
  id: "promise-internals",
  track: "js",
  order: 25,
  level: "Hard",
  title: "Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections",
  concepts: ["javascript", "promises", "spec", "async"],
  goal: "You will be able to explain the exact ECMAScript Promise internals: **settle-once locking**, why returning a **Promise/thenable** from `.then()` adds **2 extra microtask ticks**, how `.finally()` passes values through (except when it throws!), `Promise.resolve(p)` vs `new Promise(r => r(p))`, and unhandled-rejection tracking.",
  expects: "This Hard deep-dive separates people who merely *use* `async/await` from those who truly know the Promise/A+ and ECMAScript spec. Expect questions on **double ticks from returning a Promise**, **`.finally()` pass-through/override rules**, **settle-once immutability**, and **re-rejecting vs returning inside `.then`**.",
  ask: [
    "Why does returning `Promise.resolve(4)` inside `.then()` add **two extra microtask ticks**?",
    "How does `resolve(otherPromise)` differ from fulfilling with a plain value (settle-once)?",
    "What exactly does `.finally(cb)` return — when does it pass through vs override?",
    "How do browsers/Node detect `unhandledrejection` and `rejectionhandled`?"
  ],
  words: [
    ["Internal slots", "Spec state inside a Promise: `[[PromiseState]]` (`pending`/`fulfilled`/`rejected`), `[[PromiseResult]]`, reaction lists."],
    ["Settle-once", "Once `resolve` or `reject` locks a Promise (state changes from `pending`), all later calls are silently ignored."],
    ["Thenable", "Any object or function with a callable `.then` method (`{ then(res, rej) { ... } }`)."],
    ["Thenable adoption", "When resolving a promise `p` with another promise/thenable `t`, `p` adopts `t`'s eventual state — taking **extra microtask ticks**!"],
    ["Resolved vs Fulfilled", "**Resolved** means locked to a value *or* another promise (can still be pending/rejected!). **Fulfilled** means succeeded with a final value."],
    ["`finally(cb)` pass-through", "`cb` receives **no arguments**; if `cb` succeeds, the original value/rejection passes right through unchanged."],
    ["`finally(cb)` override", "If `cb` **throws** or returns a **rejected promise**, that new rejection *replaces* the original result!"],
    ["`Promise.resolve(p)`", "If `p` is already a genuine `Promise`, returns the **exact same `p` reference** (no wrapper!)."],
    ["`new Promise(r => r(p))`", "Always creates a **new** wrapper promise that adopts `p`, adding extra microtask ticks!"],
    ["`unhandledrejection`", "Event fired when a rejected promise finishes the microtask turn with zero rejection handlers attached."],
    ["`rejectionhandled`", "Event fired if a `.catch()` is attached *later* (in a subsequent task) to a previously unhandled rejection."],
    ["Re-throw in `.catch`", "Returning a value from `.catch()` **recovers** the chain into fulfilled; you must `throw` to keep it rejected."]
  ],
  like: [
    "Sealing an envelope with tamper-proof wax",
    "Think of a Promise's state lock like a courier pouch.",
    [
      ["Settle-once", "means the first stamp (`FULFILLED` or `REJECTED`) seals the wax permanently — a second `resolve()` or `reject()` bounces right off."],
      ["Thenable adoption (2 extra ticks)", "is receiving a *forwarding slip* pointing to another parcel: the clerk schedules one turn to read `.then` and a second turn to adopt its answer."],
      ["`.finally()`", "is a checklist reminder *'turn off the stove'* — it doesn't touch the meal passing through *unless* the reminder itself breaks (throws an error)."]
    ]
  ],
  flow: [
    "Create Promise (`pending`)",
    "First `resolve(x)` locks it (settle-once)",
    "If `x` is thenable → 2 adoption ticks",
    "Enqueue `.then`/`.catch`/`.finally` reactions",
    "End of turn: no handler? → `unhandledrejection`"
  ],
  who: ["internal slot", "ignores later calls", "spec subtle cost", "FIFO microtasks", "monitoring hook"],
  read: "Returning a **plain value** inside `.then()` fulfills immediately (0 extra ticks). Returning a **Promise or thenable** triggers spec adoption (**+2 microtask ticks**).",
  explain: [
    "Internally, a Promise is a tiny state machine with a **settle-once** lock: the very first call to `resolve` or `reject` decides its fate forever. Crucially, **resolved ≠ fulfilled**: calling `resolve(rejectedPromise)` *resolves* the outer promise into adopting the inner one — so the outer promise actually **rejects**!",
    "One famous ECMAScript spec detail: returning a Promise (like `return Promise.resolve(4)`) from an `async` function or `.then()` triggers **`NewPromiseResolveThenableJob`**, scheduling **two extra microtask ticks** compared to returning a plain value `4`. That's why two parallel promise chains can suddenly shift order when one returns `Promise.resolve(x)`!",
    "Finally, remember **`.finally(cb)`**: it receives zero arguments, waits if `cb` returns a promise, **passes the original value or error straight through**, and overrides the result **only if `cb` throws or returns a rejected promise** (never when `cb` returns `'hello'`!)."
  ],
  steps: [
    [
      "Separate *Resolved* from *Fulfilled*",
      "`new Promise(resolve => resolve(Promise.reject('no')))` is **resolved** immediately (locked to the inner promise) yet **rejects** with `'no'`.",
      "And any second `resolve('later')` or `reject('later')` call is completely ignored."
    ],
    [
      "Trace the 2 extra ticks of thenable adoption",
      "Tick A: outer `Promise.resolve().then(() => Promise.resolve(4))` runs. Spec schedules `PromiseResolveThenableJob` (extra tick 1) calling `.then` on the inner promise, which queues resolving the outer promise (extra tick 2)!",
      "That explains the famous puzzle: **`0 1 2 3 4 5 6`** printing in that exact surprising order!"
    ],
    [
      "Contrast `Promise.resolve(p)` vs `new Promise(r => r(p))`",
      "`Promise.resolve(p) === p` is **`true`** for a real Promise (no extra wrapper, 0 extra ticks). `new Promise(r => r(p)) === p` is **`false`** (always wraps and pays adoption ticks!).",
      "Another reason to prefer `Promise.resolve(x)` over `new Promise(r => r(x))`."
    ],
    [
      "Master `.finally(cb)` pass-through vs override",
      "`Promise.resolve('A').finally(() => 'B')` still resolves to **`'A'`**! `Promise.reject('E').finally(() => 'B')` still rejects with **`'E'`**! Only `throw` or returning a rejected promise inside `finally` overrides the outcome.",
      "And if `cb` returns a slow pending promise (`delay(100)`), `.finally()` **waits** for it before passing `'A'` along."
    ],
    [
      "Handle `.then(onFulfilled, onRejected)` vs `.then().catch()`",
      "`.then(ok, err)` catches rejections *only* from before it — NOT errors thrown inside `ok`! Chaining `.then(ok).catch(err)` catches errors from **both**.",
      "Always prefer `.catch()` at the end of a chain unless you deliberately want to keep `ok`'s errors separate."
    ],
    [
      "Understand `unhandledrejection` & `rejectionhandled`",
      "If a promise rejects and **no** rejection handler is attached by the end of the microtask checkpoint, the host fires `unhandledrejection` — great for global error reporting! Attaching `.catch()` later fires `rejectionhandled`.",
      "Remember throwing *synchronously* inside `new Promise(() => { throw e; })` becomes a rejection; throwing inside an async `setTimeout` inside it does **NOT** (it escapes as an uncaught exception!)."
    ]
  ],
  detail: {
    gives: "Spec-level Promise intuition lets you debug subtle ordering shifts, `.finally()` overrides, lost rejections and async wrapper overhead confidently.",
    not: "`try/catch` around `new Promise(() => setTimeout(() => { throw e; }, 0))` will **never** catch the async timer throw — call `reject(e)` inside the timer instead."
  },
  tables: [
    {
      at: 4,
      title: "`.finally(cb)` exact outcomes",
      head: ["Original promise", "`cb` does", "Resulting promise"],
      rows: [
        ["Fulfilled `'A'`", "Returns `'B'`", "Fulfilled **`'A'`** (pass-through!)"],
        ["Rejected `'E'`", "Returns `'B'`", "Rejected **`'E'`** (pass-through!)"],
        ["Fulfilled `'A'`", "Returns `Promise.resolve('B')` (waits)", "Fulfilled **`'A'`**"],
        ["Fulfilled `'A'`", "`throw 'BOOM'`", "Rejected **`'BOOM'`** (override!)"],
        ["Rejected `'E'`", "Returns `Promise.reject('BOOM')`", "Rejected **`'BOOM'`** (override!)"]
      ],
      note: "Notice `.finally()` never receives any argument — don't write `.finally(val => ...)`."
    }
  ],
  more: {
    2: {
      how: "Run the infamous ECMAScript 2-tick adoption puzzle in Node/Console right now!",
      lang: "js",
      code: "Promise.resolve().then(() => { console.log(0); return Promise.resolve(4); }).then(r => console.log(r));\nPromise.resolve().then(() => console.log(1)).then(() => console.log(2)).then(() => console.log(3)).then(() => console.log(5)).then(() => console.log(6));",
      out: "0\n1\n2\n3\n4\n5\n6",
      see: "`4` jumped **behind `1`, `2`, `3`** because returning `Promise.resolve(4)` spent **2 extra microtask ticks** in `PromiseResolveThenableJob`!"
    }
  },
  staff: [
    "Knowing **`0 1 2 3 4 5 6`** isn't about showing off — it explains why `return await p` inside an `async` function behaves differently in tick timing from `return p`, and why wrapping already-native Promises in `new Promise(r => r(p))` wastes microtask turns.",
    "Always watch **async exceptions inside `new Promise`**: `new Promise((res, rej) => setTimeout(() => { throw new Error('x'); }))` crashes globally instead of rejecting — always wrap async callbacks in `try { ... } catch (e) { rej(e); }`.",
    "Remember **`finally` overrides**: if your cleanup code inside `.finally(() => db.close())` throws, it **replaces** the original business error you wanted to see in logs! Guard cleanup carefully so root errors aren't masked.",
    "Register **`unhandledrejection`** in your frontend error-monitoring bootstrap (alongside `window.onerror`) so silent escaped promise failures reach Sentry/Datadog immediately."
  ],
  deeper: {
    titles: [
      "Why `0 1 2 3 4 5 6` matters in real code",
      "Sync throw vs async throw inside executor",
      "Don't let `finally` cleanup mask root errors",
      "Capture `unhandledrejection` globally"
    ],
    next: ["predict-event-loop-output", "promise-combinators", "async-await-waterfalls"]
  },
  practice: {
    title: "Spec-level Promise habits",
    after: 1,
    points: [
      ["Return `p` directly when possible", "Avoid wrapping a Promise inside `new Promise(r => r(p))`."],
      ["Use `.then(ok).catch(err)`", "Unlike `.then(ok, err)`, catches throws from `ok` too."],
      ["Use `Promise.resolve(x)`", "Returns the exact same reference if `x` is already a Promise."]
    ]
  },
  senior: {
    layers: {
      title: "Subtle Promise bugs",
      head: ["Bug", "What happens", "Fix"],
      rows: [
        ["`throw` inside `setTimeout` in `new Promise`", "Escapes promise as uncaught global crash", "Call `reject(err)` inside `try/catch`"],
        ["`.then(ok, err)` when `ok` throws", "`err` never catches `ok`'s error!", "Chain `.then(ok).catch(err)`"],
        ["`.finally(() => { cleanupThatThrows(); })`", "Overwrites the original error completely", "Guard cleanup or log without masking"],
        ["`new Promise(r => r(existingPromise))`", "Unnecessary wrapper + extra microtask ticks", "Return `existingPromise` or `Promise.resolve(p)`"],
        ["Expected `return Promise.resolve(v)` = `return v`", "Off-by-2 microtask ordering shift", "Return plain `v` directly inside `.then()`"]
      ],
      note: "Remember: calling `reject(new Error())` after an earlier `resolve()` is a **silent no-op** — the Promise already settled once."
    },
    groups: [
      [
        "Non-function arguments to `.then()`",
        [
          ["Value pass-through", "`Promise.resolve(1).then(2).then(console.log)` ignores `2` and logs **`1`**!"]
        ]
      ]
    ],
    measure: [
      "**Verify `0 1 2 3 4 5 6`** and `.finally` pass-through/override in Node."
    ],
    code: {
      lang: "js",
      src: "Promise.resolve('A').finally(() => 'B').then(v => console.log('pass:', v));\nPromise.resolve('A').finally(() => { throw new Error('override'); }).catch(e => console.log('err:', e.message));",
      see: "`pass: A` and `err: override` — `.finally` passes through returns and overrides only on throw/reject."
    },
    add: "Senior engineers distinguish *resolved* from *fulfilled*, trace the exact 2 extra microtask ticks from `PromiseResolveThenableJob` (`0 1 2 3 4 5 6`), compare `Promise.resolve(p)` vs `new Promise(r => r(p))`, know `.finally()` pass-through/override rules, and catch `.then(ok, err)` and async-executor-throw bugs."
  },
  sources: [
    ["MDN: `Promise.prototype.finally()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally"],
    ["ECMAScript Spec: `PromiseResolveThenableJob`", "https://tc39.es/ecma262/#sec-newpromiseresolvethenablejob"],
    ["MDN: `unhandledrejection` event", "https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event"]
  ],
  code: `// 1. Settle-once lock (later calls silently ignored)
const locked = new Promise((resolve, reject) => {
  resolve('first wins');
  reject(new Error('ignored'));
  resolve('also ignored');
});
locked.then(v => console.log('locked:', v));

// 2. Promise.resolve(p) reuses same instance; new Promise wraps!
const p = Promise.resolve(42);
console.log('same ref Promise.resolve:', Promise.resolve(p) === p);
console.log('same ref new Promise:    ', new Promise(r => r(p)) === p);

// 3. .finally() passes values through unless it throws/rejects
Promise.resolve('OK').finally(() => 'ignored').then(v => console.log('finally:', v));

// 4. Value pass-through when .then receives non-function
Promise.resolve('hello').then(999).then(v => console.log('non-fn then:', v));`,
  walk: [
    "Settle-once guarantees `'first wins'` locks `locked` forever — subsequent `reject` and `resolve` are no-ops.",
    "`Promise.resolve(p) === p` is `true`, whereas `new Promise(r => r(p))` always creates a fresh wrapper.",
    "`.finally(() => 'ignored')` passes `'OK'` straight through unchanged.",
    "Passing a non-function to `.then(999)` skips it and forwards `'hello'`."
  ],
  blocks: {
    main: ["javascript", "settle-once, Promise.resolve identity, finally & non-fn .then"],
    intro: "Run the 4 core spec behaviours first, then watch the famous 2-tick thenable adoption puzzle.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "the famous 2-tick thenable adoption puzzle (0 1 2 3 4 5 6)",
        src: "Promise.resolve().then(() => { console.log(0); return Promise.resolve(4); }).then(v => console.log(v));\nPromise.resolve().then(() => console.log(1)).then(() => console.log(2)).then(() => console.log(3)).then(() => console.log(5)).then(() => console.log(6));",
        out: "0\n1\n2\n3\n4\n5\n6",
        notes: [
          "Returning `Promise.resolve(4)` costs **2 extra microtask ticks** (`PromiseResolveThenableJob` + `.then` unwrap), placing `4` after `3`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "case", label: "Spec rule", options: ["resolve('A'); reject('B');", "resolve(Promise.reject('E'))", "return 4 inside .then()", "return Promise.resolve(4) inside .then()", "Promise.resolve('A').finally(() => 'B')", "Promise.resolve('A').finally(() => { throw 'X' })", "Promise.resolve('hi').then(123).then(log)"] }
    ],
    run: v => {
      const m = {
        "resolve('A'); reject('B');": "<b>Fulfilled with <code>'A'</code>.</b> Settle-once locks immediately; <code>reject('B')</code> is silently ignored.",
        "resolve(Promise.reject('E'))": "<b>Rejected with <code>'E'</code>!</b> <i>Resolved</i> means locked to the inner promise — it adopts the rejection.",
        "return 4 inside .then()": "<b>0 extra microtask ticks.</b> Next <code>.then</code> queues on the very next turn.",
        "return Promise.resolve(4) inside .then()": "<b>+2 extra microtask ticks!</b> Spec schedules <code>PromiseResolveThenableJob</code> to unwrap the thenable.",
        "Promise.resolve('A').finally(() => 'B')": "<b>Fulfilled with <code>'A'</code>.</b> Return value of <code>finally</code> is ignored (pass-through).",
        "Promise.resolve('A').finally(() => { throw 'X' })": "<b>Rejected with <code>'X'</code>!</b> Throwing or returning a rejected promise inside <code>finally</code> overrides the original result.",
        "Promise.resolve('hi').then(123).then(log)": "Logs <b><code>'hi'</code></b> — non-function arguments to <code>.then()</code> pass the value straight through."
      };
      return m[v.case];
    }
  },
  exercises: [
    [
      "Why does `return Promise.resolve(4)` run after `3`?",
      "In the `0 1 2 3 4 5 6` snippet, why didn't `4` print right after `1`?",
      "Count the adoption jobs scheduled by the spec.",
      "Returning a Promise from `.then()` schedules `PromiseResolveThenableJob` (+1 tick) which calls `.then` on the inner promise (+1 tick) — **2 extra ticks** total!"
    ],
    [
      "Fix `.then(ok, err)` missing throw",
      "Why does `fetchUser().then(u => { throw new Error('parse'); }, handleErr)` fail to call `handleErr`?",
      "Which promise does `handleErr` attach to?",
      "`handleErr` attaches only to `fetchUser()`. Chain `.then(ok).catch(handleErr)` to catch throws inside `ok` too."
    ],
    [
      "Spot the uncaught async executor throw",
      "Why doesn't `.catch()` catch `new Promise(() => setTimeout(() => { throw new Error('boom'); }, 0))`?",
      "When did the synchronous executor finish?",
      "The executor already returned cleanly; the timer throws later on a separate call stack. Call `reject(new Error('boom'))` inside the timer!"
    ]
  ],
  myths: [
    ["'Resolved' and 'fulfilled' mean the exact same thing.", "A promise resolved with a *rejected* inner promise is resolved immediately yet ultimately **rejects**."],
    ["`return Promise.resolve(x)` and `return x` inside `.then()` have identical timing.", "Returning a Promise/thenable adds **2 extra microtask ticks**."],
    ["`finally(val => ...)` receives the resolved value and replaces it with its return.", "`finally` takes zero args and passes the original result through — overriding *only* on throw/reject."],
    ["`.then(ok, err)` is identical to `.then(ok).catch(err)`.", "`.then(ok, err)` cannot catch errors thrown inside `ok`."],
    ["`new Promise(r => r(p))` returns `p` directly.", "Only `Promise.resolve(p)` returns the exact same Promise reference."]
  ],
  mistakes: [
    "Throwing inside a `setTimeout` inside `new Promise` instead of calling `reject()`.",
    "Letting cleanup errors inside `.finally()` silently overwrite the original error.",
    "Using `new Promise(r => r(p))` instead of returning `p` / `Promise.resolve(p)`.",
    "Omitting a global `unhandledrejection` listener for error telemetry."
  ],
  say: "Under the hood a Promise is a settle-once state machine: the first resolve or reject locks it permanently, though resolving with another Promise or thenable means adopting that inner promise's eventual state. Crucially, returning a Promise or thenable from .then adds two extra microtask ticks via PromiseResolveThenableJob — which explains the classic 0 1 2 3 4 5 6 interleaving. .finally takes no arguments and passes the original value or error through unless it throws or returns a rejection, Promise.resolve(p) reuses genuine Promises while new Promise wraps them, and .then(ok).catch(err) catches throws from ok that .then(ok, err) misses.",
  follow: [
    "In production I remember two practical pitfalls: async throws inside setTimeout inside a Promise executor escape unless you call reject explicitly, and unguarded throws inside finally cleanup can mask the real root error — plus registering unhandledrejection globally alongside window.onerror.",
    ["Difference between resolved and fulfilled?", "Fulfilled is a final success state. Resolved means locked to a value or another promise — so resolving with a rejected promise makes the outer promise reject."],
    ["Why does `Promise.resolve(p) === p` return `true`?", "By spec, `Promise.resolve` checks if the input is already a native Promise with the same constructor and returns it directly with zero wrapping."],
    ["When does `.finally()` override the chain's outcome?", "Only when the `finally` callback throws synchronously or returns a rejected promise."],
    ["What does `rejectionhandled` mean?", "A `.catch()` was attached in a later turn *after* `unhandledrejection` had already fired for that rejected promise."]
  ],
  check: [
    ["Does `Promise.resolve('A').finally(() => 'B')` resolve to `'A'` or `'B'`?", "`'A'` (pass-through)."],
    ["How many extra microtask ticks does returning `Promise.resolve(4)` from `.then()` add?", "**2** extra ticks."]
  ],
  quiz: [
    ["Is `Promise.resolve(p) === p` true or false when `p` is a native Promise?", "`true`."],
    ["Does `.then(ok, err)` catch an error thrown *inside* `ok`?", "No — use `.then(ok).catch(err)`."],
    ["What happens to a second `reject()` call after an earlier `resolve()`?", "Silently ignored (settle-once)."],
    ["Does `Promise.resolve('ok').then(42)` reject or pass `'ok'` through?", "Passes `'ok'` through unchanged."]
  ],
  keys: [
    "Settle-once lock; **resolved ≠ fulfilled** (can adopt a rejection!).",
    "Returning a Promise/thenable inside `.then()` adds **2 extra microtask ticks**.",
    "`.finally(cb)`: no args, waits on returned promise, passes through unless `cb` throws/rejects.",
    "`Promise.resolve(p)` reuses `p`; `.then(ok).catch(err)` catches throws inside `ok`."
  ],
  moreKeys: [
    "Inside `new Promise`, call `reject(e)` from async callbacks — never `throw` in `setTimeout`.",
    "Monitor `unhandledrejection` globally in production."
  ],
  rule: "Return plain values inside `.then`, guard `finally` cleanup, and never forget `Promise.resolve` vs `new Promise`.",
  portal: {
    good: [
      "Settle-once lock; returning a Promise/thenable inside `.then()` adds **2 extra microtask ticks**.",
      "`.finally()` takes no args and passes through unless it throws/rejects.",
      "`Promise.resolve(p) === p` (no wrap); use `.then(ok).catch(err)` and global `unhandledrejection`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "promises", "spec", "async"],
      src: "const p = Promise.resolve(1);\nconsole.log(Promise.resolve(p) === p, new Promise(r => r(p)) === p); // true false"
    }
  }
});
