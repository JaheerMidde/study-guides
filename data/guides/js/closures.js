registerGuide("closures", {
  id: "closures",
  track: "js",
  order: 4,
  level: "Easy",
  title: "What a closure is, with three practical uses",
  concepts: ["javascript", "closures", "scope", "functions"],
  goal: "You will be able to explain closures in one clear sentence, trace why inner functions remember outer variables even after the outer function has returned, build three practical uses (private state, function factory, once/memoize), and avoid the stale-closure trap. The running example is a private bank-style counter.",
  expects: "Interviewers ask closures constantly because they unlock debounce, React hooks, event handlers, private state and memoisation. They want a crystal-clear definition ('a function plus the lexical environment where it was created'), concrete real-world examples, and awareness of stale values and accidental memory retention.",
  ask: [
    "What is a closure in plain English?",
    "Give three practical uses of closures in real frontend code.",
    "Do closures copy variable values, or hold a live reference?",
    "What are stale closures and memory leaks caused by closures?"
  ],
  words: [
    ["Closure", "A function bundled together with a live reference to the outer scope variables where it was created."],
    ["Lexical scope", "Scope decided by where code is *written* in the file — inner functions can read outer variables."],
    ["Outer function", "The function creating variables (like `let count = 0`) and returning or registering an inner function."],
    ["Inner function", "The function that survives after the outer function finishes, keeping those outer variables alive."],
    ["Private state", "Variables trapped inside a closure so outside code can only change them via the functions you return."],
    ["Function factory", "A function that returns customised functions (like `makeTax(0.2)` or `multiplyBy(3)`)."],
    ["Garbage collection (GC)", "The JS engine freeing memory once nothing holds a live reference to it anymore."],
    ["Stale closure", "A callback/effect remembering an *older* render's variable snapshot instead of the newest value."],
    ["Higher-order function", "A function that takes a function as input or returns one (like `once`, `debounce`, `memoize`)."],
    ["Call stack", "The stack of currently executing functions — popped when a function returns, though closed-over variables survive."],
    ["Functional updater", "Passing `c => c + 1` to React's setter so updates read the latest queued state instead of a stale closure."],
    ["Scope chain", "The nested ladder of scopes JS searches outward when looking up a variable name."]
  ],
  like: [
    "A backpack a function carries everywhere",
    "When a function is born inside another function, it packs a tiny invisible backpack.",
    [
      ["The outer variables", "are notebooks inside the backpack (`count`, `timer`, `rate`)."],
      ["Returning the inner function", "is letting it walk out of the room *still wearing its backpack* — even after the room closes."],
      ["Live reference (not a photo!)", "means if the variable changes later, opening the backpack shows the **updated** value."],
      ["Memory cost", "means don't shove a giant 50 MB array inside the backpack if you only need one ID."]
    ]
  ],
  flow: [
    "Outer function runs (`let count = 0`)",
    "Inner function references `count`",
    "Outer function finishes & returns inner",
    "`count` stays alive in closure backpack",
    "Future calls read & update live `count`"
  ],
  who: ["creates scope", "links binding", "stack pops", "GC keeps it", "shared private state"],
  read: "Normally, local variables vanish when a function returns. A closure keeps *just the referenced outer variables* alive for as long as the inner function exists.",
  explain: [
    "A **closure** is formed every time a function remembers variables from the outer scope where it was created — even after that outer function has already finished running.",
    "One critical detail: a closure does **not** freeze a copy of the variable's value. It holds a **live reference** to the variable binding itself. That is why a counter can increment `count`, why `debounce` can clear and replace `timer`, and why `for (var i = 0; ...)` sees `3 3 3`.",
    "You already use closures daily: `debounce` (remembering `timer`), `once` / `memoize` (remembering cached results), private state without classes, React hooks/event handlers, and curried/factory helpers."
  ],
  steps: [
    [
      "See why outer variables stay alive",
      "Because the returned inner function still references `count`, the garbage collector sees a live link and keeps `count` in memory after `createCounter()` finishes.",
      "Without a closure, `count` would be deleted the instant `createCounter()` returned."
    ],
    [
      "Separate instances get separate backpacks",
      "Calling `const a = createCounter()` and `const b = createCounter()` runs the outer function twice, creating two completely independent `count` bindings.",
      "Incrementing `a()` never touches `b()`."
    ],
    [
      "Practical use 1: Private encapsulated state",
      "Hide `count` (or `balance` or `timer`) inside the outer function and return only controlled methods like `{ inc, dec, value }`.",
      "External code cannot write `counter.count = -999` — invariants stay protected."
    ],
    [
      "Practical use 2: Function factories",
      "Write `const makeMultiplier = factor => n => n * factor;` to stamp out specialised helpers (`double`, `addVat`).",
      "Eliminates repetitive wrapper code and pairs naturally with `.map()` and event handlers."
    ],
    [
      "Practical use 3: `once()` and `debounce()` / `memoize()`",
      "`once(fn)` hides `let ran = false; let result;` in a closure so an initialisation function runs strictly once — the exact same trick powers `debounce` (holding `timer`) and `memoize` (holding `cache`).",
      "Every classic JS utility interview question is secretly a closure question."
    ],
    [
      "Watch stale closures and memory retention",
      "In React, a timer or `useEffect` created during render 1 closes over render 1's `count` snapshot (e.g. `0`) forever unless dependencies or functional updaters (`setCount(c => c + 1)`) are used. And keeping a listener alive keeps everything in its closure alive too!",
      "Always remove listeners/timers on teardown and avoid closing over huge unneeded objects."
    ]
  ],
  detail: {
    gives: "Closures give you true private state, clean function factories, stateful utilities (`debounce`, `once`, `memoize`) and callbacks that remember context.",
    not: "Closures do **not** magically snapshot primitive values from a changing `var` loop variable — they capture the *binding* itself (use `let` per iteration or React's render snapshot).",
    cards: {
      5: {
        rows: [
          ["Private state", "counter / store", "Hides raw variables behind clean methods."],
          ["Factory", "makeAdder(10)", "Bakes configuration into reusable functions."],
          ["Control / cache", "once / debounce / memo", "Remembers `ran`, `timer` or `cache` across calls."]
        ],
        read: "In interviews, naming these three real uses immediately shows practical mastery beyond textbook definitions."
      }
    }
  },
  tables: [
    {
      at: 6,
      title: "Closure traps vs fixes",
      head: ["Trap", "Why it happens", "Fix"],
      rows: [
        ["Loop callbacks print `3 3 3`", "`var i` creates one shared binding", "Use `let i` (fresh binding per iteration)"],
        ["React `setInterval` stuck at `1`", "Effect closed over initial `count = 0`", "Use `setCount(c => c + 1)` or update deps"],
        ["Memory leak after closing modal", "Global listener holds closure referencing big array/DOM", "Remove listener (`AbortController`) + null big refs"],
        ["Two callers share `debounce` timer", "Created one debounced function at module level", "Create one instance per input/widget"]
      ],
      note: "Modern JS engines only retain variables referenced by a closure — *except* when two sibling closures share one scope, where a big variable used by one stays alive as long as the other lives!"
    }
  ],
  more: {
    2: {
      how: "Prove two counters have independent closures in Node/Console.",
      lang: "js",
      code: "const make = () => { let n = 0; return () => ++n; };\nconst a = make(), b = make();\nconsole.log(a(), a(), b());",
      out: "1 2 1",
      see: "`b()` starts fresh at `1` even though `a()` already reached `2`."
    },
    5: {
      trade: "`once()` and `memoize()` keep `result`/`cache` in memory forever unless you add a reset/clear or size limit (LRU)."
    }
  },
  staff: [
    "In real React production apps, the #1 closure bug is the **stale closure**: an effect, event subscription or interval captures an older render's state/props snapshot. Recognising that *each render is its own function call with its own closure* makes stale values obvious immediately.",
    "Watch the subtle **shared-scope leak** in V8: if function A and function B are created inside the same outer function, and A holds a huge 20 MB buffer while B is kept alive long-term as a callback, V8 shares one context object between A and B — accidentally pinning the 20 MB buffer in memory!",
    "Closures are also a key performance detail: creating 10,000 callbacks in a tight list loop allocates 10,000 closure objects. That's fine for 50 buttons, noticeable for huge grids or hot animation loops.",
    "Pair closures with explicit teardown (`unsubscribe` / `AbortController`): a closure's hidden variables stay alive precisely as long as *any* listener can still call the inner function."
  ],
  deeper: {
    titles: [
      "Stale closures in React renders",
      "The V8 shared-context leak",
      "Allocation cost on hot paths",
      "Every closure needs a teardown path"
    ],
    next: ["var-let-const", "debounce", "state"]
  },
  practice: {
    title: "Using closures cleanly",
    after: 1,
    points: [
      ["Return clean APIs", "Expose `{ inc, value }` instead of leaking mutable internal objects."],
      ["Keep only what you need", "Extract `const id = bigObj.id;` before closing over it so `bigObj` can be garbage-collected."],
      ["Use functional updaters in React", "`setCount(c => c + 1)` avoids reading a stale closed-over `count`."]
    ]
  },
  senior: {
    layers: {
      title: "Debugging closure issues",
      head: ["Symptom", "Likely cause", "Fix"],
      rows: [
        ["Countdown timer stuck at `59`", "Interval closed over initial `seconds = 60`", "Use `setSeconds(s => s - 1)`"],
        ["Memory climbs after every search", "Closure cached unbounded query results", "Bound cache size (LRU) or clear on unmount"],
        ["Huge array never freed by GC", "Sibling closure shares outer context object", "Avoid holding giant temp data alongside long-lived callbacks"],
        ["`var` loop alerts `3` on every click", "Single shared `var i` binding", "Use `let i`"]
      ],
      note: "Whenever an async callback prints an outdated value, ask: *which call of the outer function created this closure?*"
    },
    groups: [
      [
        "Live reference vs snapshot",
        [
          ["In plain loops", "`let` makes one binding per step; `var` shares one across all steps."],
          ["In React renders", "Each render declares a brand-new `const count` — so old callbacks hold old renders' constants."]
        ]
      ]
    ],
    measure: [
      "**DevTools Memory → Heap snapshot:** inspect `(closure)` retainers when chasing leaked listeners or large arrays."
    ],
    code: {
      lang: "js",
      src: "function once(fn) {\n  let called = false, value;\n  return function (...args) {\n    if (!called) { called = true; value = fn.apply(this, args); }\n    return value;\n  };\n}\nconst init = once(() => 'connected');\nconsole.log(init(), init());",
      see: "`connected connected` — `fn` ran only once; the second call returned the closed-over `value`."
    },
    add: "Senior engineers explain closures as live lexical references (not value copies), demonstrate three practical uses (`private state`, `factory`, `once`/`debounce`), connect them directly to React stale closures, and warn about V8's shared-context memory leak when sibling closures live together."
  },
  sources: [
    ["MDN: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
    ["javascript.info: Variable scope, closure", "https://javascript.info/closure"],
    ["React Docs: State as a Snapshot", "https://react.dev/learn/state-as-a-snapshot"]
  ],
  code: `// Use 1: Private state
function createCounter(start = 0) {
  let count = start;
  return {
    inc: () => ++count,
    dec: () => --count,
    value: () => count
  };
}

// Use 2: Function factory
const multiplyBy = factor => n => n * factor;
const double = multiplyBy(2);

// Use 3: Run once (same closure trick powers debounce & memoize!)
function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) { done = true; result = fn.apply(this, args); }
    return result;
  };
}

const c = createCounter(10);
console.log('counter:', c.inc(), c.inc(), c.value());
console.log('factory:', double(7));
let runs = 0;
const setup = once(() => ++runs);
console.log('once:', setup(), setup(), 'runs:', runs);`,
  walk: [
    "`createCounter` hides `count` completely — callers can only change it via `inc`, `dec` or read via `value`.",
    "`multiplyBy(2)` returns a customised function carrying `factor = 2` in its closure backpack.",
    "`once` hides `done` and `result` and forwards `this` + `...args`, guaranteeing `fn` executes at most once."
  ],
  blocks: {
    main: ["javascript", "three practical uses: private state, factory, once()"],
    intro: "Run the three real-world patterns first, then prove closures hold live references rather than frozen copies.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "closures hold a live reference, NOT a frozen copy",
        src: "let greeting = 'hello';\nconst say = () => greeting;\nconsole.log('before:', say());\ngreeting = 'goodbye';\nconsole.log('after: ', say());",
        out: "before: hello\nafter:  goodbye",
        notes: [
          "Changing `greeting` *after* creating `say` immediately affects what `say()` prints — proving closures link to live bindings."
        ]
      },
      {
        lang: "javascript",
        title: "independent instances do not share state",
        src: "const makeId = (prefix) => {\n  let next = 1;\n  return () => `${prefix}-${next++}`;\n};\nconst userId = makeId('u'), orderId = makeId('o');\nconsole.log(userId(), userId(), orderId());",
        out: "u-1 u-2 o-1",
        notes: [
          "Each call to `makeId` creates its own fresh `prefix` and `next`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "action", label: "Simulate two independent counters", options: ["Call A.inc()", "Call A.inc() again", "Call B.inc()", "Try reading A.count directly"] }
    ],
    run: v => {
      const m = {
        "Call A.inc()": "<b>A returns <code>1</code>.</b> Counter B is untouched (still <code>0</code>).",
        "Call A.inc() again": "<b>A returns <code>2</code>.</b> The same closed-over <code>count</code> inside A's backpack updated in place.",
        "Call B.inc()": "<b>B returns <code>1</code>.</b> B has its own separate closure scope created when <code>createCounter()</code> ran a second time.",
        "Try reading A.count directly": "<b><code>undefined</code>!</b> <code>count</code> is truly private — only <code>A.inc()</code>, <code>A.dec()</code> and <code>A.value()</code> can reach it."
      };
      return m[v.action];
    }
  },
  exercises: [
    [
      "Build `makeGreeter(prefix)`",
      "Write a function factory where `const hi = makeGreeter('Hello'); hi('Sam')` returns `'Hello, Sam'`.",
      "Return an inner arrow that remembers `prefix`.",
      "`const makeGreeter = prefix => name => `${prefix}, ${name}`;`"
    ],
    [
      "Spot the live-reference surprise",
      "Predict: `let n = 1; const get = () => n; n = 5; console.log(get());`",
      "Does a closure freeze `n` at `1` or link to the live binding?",
      "It prints **`5`** — closures hold a live reference to the binding."
    ],
    [
      "Fix a stale React countdown",
      "`useEffect(() => { const id = setInterval(() => setCount(count - 1), 1000); return () => clearInterval(id); }, []);` stays stuck at `59`. Why and how do you fix it?",
      "What value of `count` did the interval callback capture?",
      "It captured `count = 60` from render 1 forever. Change to functional updater `setCount(c => c - 1)`."
    ]
  ],
  myths: [
    ["A closure copies/freezes outer variable values at creation time.", "It captures a **live reference** to the binding itself — updates are immediately visible."],
    ["All calls to `createCounter()` share the same closure.", "Every call to the outer function creates a brand-new, independent lexical scope."],
    ["Closures are only an obscure interview trick.", "Every `debounce`, `once`, event handler, hook and callback relies on closures."],
    ["Closures automatically free memory as soon as you're done using a UI screen.", "As long as a listener or timer holds the closure alive, referenced variables stay in memory."],
    ["In React, `useEffect(..., [])` always sees the latest state.", "It captures the state snapshot from the render that created it — a stale closure."]
  ],
  mistakes: [
    "Closing over a huge object when the inner function only needs one `id` string.",
    "Sharing one debounced/once wrapper across multiple independent UI widgets.",
    "Reading stale state inside intervals/subscriptions instead of using functional updaters.",
    "Forgetting to clean up listeners that keep closures alive in memory."
  ],
  say: "A closure is a function bundled with a live reference to the variables from the outer scope where it was created, so it can still read and update them after the outer function returns. Notice it holds a live binding, not a frozen copy. Three practical uses I rely on constantly are private state like a counter or store, function factories like makeMultiplier, and stateful helpers like once, debounce and memoize — while watching out for React stale closures and keeping listeners cleaned up so closures do not leak memory.",
  follow: [
    "Because closures keep referenced bindings alive for garbage collection, I extract just the small values I need instead of trapping huge objects, and stay alert for V8's shared-context edge case where a sibling closure keeps a large buffer pinned in memory. In React, functional updaters solve most stale-closure bugs cleanly.",
    ["Do closures capture values or references?", "Live references to the variable bindings — which is why `let` updates persist and `var` loops print `3 3 3`."],
    ["What is a stale closure in React?", "An effect, timer or event listener that closed over an older render's `const` snapshot of state or props."],
    ["How can two sibling closures cause a memory leak?", "In V8, inner functions defined in the same outer scope can share one context object; if one long-lived callback survives, a huge variable referenced only by its sibling can stay pinned."],
    ["Give one real library/UI helper built on closures.", "`debounce` (remembers `timer`), `once` (remembers `done` + `result`), `memoize` (remembers `cache`), or React's `useState`."]
  ],
  check: [
    ["Define a closure in one sentence.", "A function bundled with live access to variables from the outer scope where it was created."],
    ["Does `createCounter()` called twice share the same `count`?", "No — each invocation creates a separate independent lexical environment."]
  ],
  quiz: [
    ["Predict: `let x = 1; const f = () => x; x = 9; f()`.", "`9` — closures hold live bindings."],
    ["Name three practical uses of closures.", "Private state, function factories, and stateful helpers (`debounce`, `once`, `memoize`)."],
    ["How do you fix a `setInterval` stuck decrementing from `60` to `59` in React?", "Use the functional updater `setCount(c => c - 1)`."],
    ["What keeps a closure's outer variables from being garbage-collected?", "Any live reference to the inner function (such as an unremoved event listener or active timer)."]
  ],
  keys: [
    "Closure = function + live reference to its outer creation scope.",
    "Variables stay alive until nothing references the inner function.",
    "Three core uses: **private state**, **function factories**, **`once`/`debounce`/`memoize`**.",
    "Watch stale closures (React intervals/effects) and uncleaned listeners leaking memory."
  ],
  moreKeys: [
    "Each call to the outer function produces an independent closure.",
    "Avoid closing over huge unneeded objects (and watch sibling-closure shared scopes)."
  ],
  rule: "A closure keeps the exact outer bindings it touches alive for as long as the inner function can still be called.",
  portal: {
    good: [
      "A closure is a function bundled with a live reference to the outer scope where it was created.",
      "Three practical uses: private state (`createCounter`), function factories (`multiplyBy`), and stateful helpers (`once`, `debounce`, `memoize`).",
      "Closures hold live bindings (not frozen copies), explaining both counter updates and React stale-closure bugs."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "closures", "scope", "functions"],
      src: "function createCounter(start = 0) {\n  let count = start;\n  return { inc: () => ++count, value: () => count };\n}\nconst a = createCounter(0), b = createCounter(10);\nconsole.log(a.inc(), a.inc(), b.inc()); // 1 2 11"
    }
  }
});
