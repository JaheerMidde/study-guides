registerGuide("closures-loops-sibling-leak", {
  id: "closures-loops-sibling-leak",
  track: "js",
  order: 22,
  level: "Hard",
  title: "Closures in loops, per-iteration bindings, and the leak a sibling closure causes",
  concepts: ["javascript", "closures", "memory", "v8"],
  goal: "You will be able to explain exactly how ECMAScript creates per-iteration `let` bindings in `for` loops (including the sneaky mutating-`i`-inside-body case!), compare the 3 ways to fix `var` loops, and trace the infamous **V8 shared-context sibling-closure memory leak** — plus how to break it.",
  expects: "This Hard question tests deep engine mastery. Anyone can say 'swap `var` for `let`'. Senior engineers explain **how the spec copies `i` between iterations**, why `setTimeout(() => console.log(i), 0)` behaves differently when `i` is mutated inside the loop body, and **why one long-lived closure can pin a giant buffer referenced ONLY by its dead sibling closure**!",
  ask: [
    "Under the hood, how does `for (let i = 0; ...)` create per-iteration bindings?",
    "What happens when the loop body calls `setTimeout(() => log(i))` *and* mutates `i` inside the body?",
    "Explain the V8 sibling-closure shared-context memory leak.",
    "How do you prove and fix a sibling-closure leak in real production code?"
  ],
  words: [
    ["Per-iteration environment", "A brand-new lexical scope created by the JS spec for every single pass of `for (let i = ...)`."],
    ["Binding copy step", "The spec's hidden hand-off copying the *end* value of iteration `k`'s `i` into iteration `k+1`'s fresh `i`, then running `i++`."],
    ["Closure context (V8)", "The single heap-allocated object V8 creates to hold *all* outer variables captured by *any* inner closure in one function."],
    ["Sibling closures", "Two inner functions created inside the **same** outer function call (sharing one V8 context object)."],
    ["Retention edge", "A live reference preventing GC from freeing an object (visible in Chrome Heap Snapshot Retainers)."],
    ["Nulling out (`ref = null`)", "Breaking a retainer edge explicitly so GC can reclaim a huge object immediately."],
    ["IIFE (old fix)", "`(function(i) { ... })(i)` — legacy pre-ES6 way to freeze each loop step into its own parameter scope."],
    ["`setTimeout` extra args", "Passing `setTimeout(cb, 0, i)` copies `i`'s current value as an argument without closing over `i`."],
    ["Dead variable pinning", "A huge variable nobody can ever call again staying alive purely because a sibling closure shares its scope record."],
    ["Heap snapshot", "DevTools Memory capture revealing `(closure)` / `Context` objects holding dead buffers."],
    ["Scope isolation", "Moving a heavy allocation into a helper function or separate block so long-lived callbacks cannot share its context."],
    ["Leak amplification", "Calling a leaky outer factory repeatedly (e.g. every timer tick!) building a linked list of pinned buffers until OOM."]
  ],
  like: [
    "Two roommates locked to the same luggage rack",
    "This analogy makes the V8 sibling-closure leak unforgettable.",
    [
      ["V8's shared closure context", "is **one shared backpack** given to *both* inner functions born inside the same outer function."],
      ["Dead sibling (`unused`)", "tosses a **50 MB boulder** (`bigData`) into that shared backpack and immediately leaves."],
      ["Live sibling (`tinyCallback`)", "only ever reads a tiny ID — yet because V8 put `bigData` in the **same shared backpack**, keeping `tinyCallback` alive pins the entire 50 MB boulder forever!"],
      ["Linked list of ticks", "if each new tick replaces `old` with a new closure capturing `old`, you chain boulders together until the tab crashes with Out Of Memory."]
    ]
  ],
  flow: [
    "Outer fn allocates `big` + `old`",
    "Sibling A references `big` (dead!)",
    "Sibling B survives long-term (live!)",
    "Both share ONE V8 closure `Context`",
    "`big` pinned until nulled or isolated"
  ],
  who: ["same call", "dead ref", "long-lived", "engine optimisation", "heap OOM!"],
  read: "Because engines merge captured variables per outer scope into **one** context object, a variable referenced only by a discarded sibling stays alive for as long as *any* sibling survives.",
  explain: [
    "In `for (let i = 0; i < 3; i++)`, JavaScript doesn't just declare one `i`. On each iteration the spec allocates a **brand-new LexicalEnvironment**, copies the previous `i` value into it, runs `i++`, and then runs the body — so every closure captures its own isolated `i`.",
    "The **V8 sibling-closure leak** (made famous by the Meteor `replaceThing` bug!) happens when an outer function defines two inner functions: one references a huge object `big` (even if that inner function is never called or discarded!), and the other survives (say in a global variable or event listener). V8 creates **one shared context object** for that outer scope — so keeping the tiny live closure alive pins `big` in RAM forever!",
    "The fix is straightforward: **don't keep huge unused allocations in the same scope as long-lived closures** — null out temporary references (`old = null` / `big = null`), or move the heavy work into a separate helper function so it gets its own disposable context."
  ],
  steps: [
    [
      "Trace `for (let i = 0; ...)` spec steps",
      "1. Create init env holding `i = 0`. 2. Before each loop body, create a **fresh** env with its own `i`. 3. After the body, copy `i` into the next fresh env, run `i++`, check condition.",
      "That explains why mutating `i = 99` *inside* the loop body updates that iteration's `i` **and** affects the next iteration's start value!"
    ],
    [
      "Compare 3 ways to fix `for (var i = 0; ...)`",
      "1. Use `let i`. 2. Pass `setTimeout(log, 0, i)` (copies value as arg). 3. Legacy IIFE `(i => () => log(i))(i)`.",
      "Wait: watch `const` inside `for (const x of items)` — works seamlessly because `for...of` creates a brand-new binding per element!"
    ],
    [
      "Spot the sibling-closure leak (`replaceThing` pattern)",
      "Outer `run()` saves `const prev = current;`, creates an unused function `unused = () => prev`, creates a *new* `current = { big: new Array(1e6), fn() {} }` — now `current.fn` shares `run()`'s context with `unused`, pinning **`prev`** forever in a giant linked chain!",
      "Repeat `run()` 100 times and you have 100 pinned multi-megabyte arrays even though nobody ever called `unused`!"
    ],
    [
      "Understand *why* engines do this",
      "Allocating one context object per scope is far faster and simpler than analysing exact per-closure variable subsets across dynamic `eval` and nested functions.",
      "It is an intentional engine trade-off — meaning engineers must break big retainer edges explicitly."
    ],
    [
      "Fix the leak cleanly",
      "Either (a) set `prev = null` after `unused` no longer needs it, (b) move `unused`'s computation into a separate function/block so it doesn't share `current.fn`'s context, or (c) extract only the tiny value (`const prevId = prev?.id`) you actually need.",
      "Confirm with Chrome Heap Snapshots that the retained chain collapses immediately."
    ],
    [
      "Check React hooks for the same pattern",
      "Callbacks created inside one component render can pin huge props/arrays from an *earlier* render if stored in a global listener or long-lived ref.",
      "Clean up subscriptions and extract only primitive IDs before registering external callbacks."
    ]
  ],
  detail: {
    stepper: {
      at: 4,
      title: "How two functions share one context",
      boxes: {
        root: ["board (global)", 0, 0],
        b3: ["Board 3", 1, 0],
        fn: ["onClick", 2, 0],
        ctx: ["Shared context", 2, 1],
        log: ["logChanges", 1, 1],
        b2: ["Board 2", 1, 2],
        b1: ["Board 1", 0, 2]
      },
      arrows: [["root", "b3"], ["b3", "fn"], ["fn", "ctx"], ["log", "ctx"], ["ctx", "b2", "previous"], ["b2", "b1"]],
      frames: [
        {
          caption: "The global variable holds the newest board. That is correct.",
          on: ["root", "b3"],
          hide: ["fn", "ctx", "log", "b2", "b1"]
        },
        {
          caption: "The board has a method. A method is a function, and a function remembers the place where it was written.",
          on: ["b3", "fn"],
          hide: ["ctx", "log", "b2", "b1"]
        },
        {
          caption: "V8 makes one shared context for each call of `update`, and puts every variable into it that any inner function uses.",
          on: ["fn", "ctx"],
          hide: ["b2", "b1"]
        },
        {
          caption: "`logChanges` uses `previous`, so `previous` is in the context. `onClick` shares this context, although it doesn't need it.",
          on: ["log", "ctx"],
          hide: ["b1"]
        },
        {
          caption: "`logChanges` itself is gone after the call. But `onClick` lives on, and with it the context, and with it board 2.",
          on: ["fn", "ctx", "b2"],
          gone: ["log"]
        },
        {
          caption: "Board 2 holds its own context with board 1, and so on. Every update adds one link to the chain.",
          on: ["b2", "b1"],
          gone: ["log"]
        },
        {
          caption: "The fix cuts one arrow: `previous` is cleared or never captured. Then the old boards can be cleaned up.",
          on: ["root", "b3", "fn", "ctx"],
          gone: ["log", "b2", "b1"],
          arrows: [["root", "b3"], ["b3", "fn"], ["fn", "ctx"]]
        }
      ]
    },
    gives: "Understanding per-iteration bindings and shared V8 contexts explains both subtle loop outputs and mysterious 'impossible' production memory leaks.",
    not: "This leak is **engine-dependent** — some engines may optimise away truly unreachable variables, yet V8/Chromium historically retains shared scope contexts."
  },
  tables: [
    {
      at: 3,
      title: "Comparison of loop-closure fixes",
      head: ["Approach", "Why it works", "Verdict"],
      rows: [
        ["`for (let i = 0; ...)`", "Fresh lexical binding created per iteration", "**Best** (clean, idiomatic)"],
        ["`setTimeout(fn, 0, i)`", "Copies value into callback arg (no closure)", "Great for timers"],
        ["`(i => ...)(i)` IIFE", "Function parameter captures current value", "Legacy ES5 only"],
        ["`for (const x of arr)`", "Fresh binding per element", "**Best** for iterating arrays"]
      ],
      note: "Notice `for (let i = 0; i < 3; i++)` actually creates **4** environments (1 init + 3 iterations) — only the last 3 hold callbacks."
    }
  ],
  more: {
    1: {
      how: "Test mutating `let i` inside the loop body — predict BEFORE running!",
      lang: "js",
      code: "const fns = [];\nfor (let i = 0; i < 3; i++) {\n  fns.push(() => i);\n  if (i === 1) i = 1.5; // mutates THIS iteration's binding!\n}\nconsole.log(fns.map(f => f()));",
      out: "[ 0, 1.5, 2.5 ]",
      see: "Iteration 1's closure saw `1.5`, AND the spec copied `1.5` to iteration 2 before running `i++` → `2.5`!"
    }
  },
  staff: [
    "In long-running SPAs (dashboards, chat apps, React render trees), the **sibling-closure pattern** often appears unnoticed: a render or `replaceState` function creates an error handler or debug logger touching a huge payload *alongside* a tiny live callback stored globally.",
    "Always inspect **`(closure)` / `Context` nodes** in Chrome DevTools Heap Snapshots when chasing 'why is this old array still alive when NO living function reads it?'",
    "Watch **`eval()` in legacy scripts** — even a dead `if (false) eval(...)` can force engines to retain **every single variable** in the enclosing scope because `eval` could dynamically read any name!",
    "Fix structurally: narrow variable lifetimes, extract primitives (`const id = big.id`), null discarded outer refs, or isolate allocations in helper functions."
  ],
  deeper: {
    titles: [
      "Spotting sibling leaks in React & SPAs",
      "Reading `Context` nodes in Heap Snapshots",
      "Why `eval()` prevents scope trimming",
      "Structural fixes that survive refactors"
    ],
    next: ["closures", "find-memory-leak", "var-let-const"]
  },
  practice: {
    title: "Quick audit for closure leaks",
    after: 1,
    points: [
      ["Extract tiny primitives first", "Read `const name = bigResp.name;` before building a long-lived listener."],
      ["Null discarded `prev` references", "Break linked chains immediately (`let prev = current; ... prev = null;`)."],
      ["Never use direct `eval()`", "Forces the engine to keep the entire surrounding lexical environment alive."]
    ]
  },
  senior: {
    layers: {
      title: "Closure & loop memory bugs",
      head: ["Pattern", "Result", "Fix"],
      rows: [
        ["`for (var i = 0; ...)` + async cb", "All callbacks see final `i`", "Use `for (let i = 0; ...)`"],
        ["Sibling fn closes over `prev` + live fn stored", "Unbounded linked list of dead heaps (OOM!)", "Null `prev = null` or isolate in separate fn"],
        ["Direct `eval` inside outer function", "Blocks V8 trimming unused outer bindings", "Never use direct `eval`"],
        ["Global handler inside React render with huge prop", "Pins old render's props/state tree", "Clean up on unmount + read only needed ID"]
      ],
      note: "The Meteor `replaceThing` leak is a real classic: **no live code ever calls `unused`**, yet memory still explodes to gigabytes!"
    },
    groups: [
      [
        "How V8 chooses what to capture",
        [
          ["One context per scope", "Any variable referenced by *any* inner function goes into the outer function's shared `Context` object."]
        ]
      ]
    ],
    measure: [
      "**Heap Snapshot (`Context`):** verify retained size stops growing linearly across repeated `replaceThing()` calls."
    ],
    code: {
      lang: "js",
      src: "// Safe isolated version: `prev` is nulled once done (no linked chain!)\nlet latest = null;\nfunction replaceSafe() {\n  let prev = latest;\n  const unused = () => { if (prev) return 'had prev'; };\n  void unused;\n  latest = { data: new Array(10).fill('*'), keep() {} };\n  prev = null; // breaks the retainer edge!\n}\nreplaceSafe(); replaceSafe();\nconsole.log('latest ok:', latest.data.length);",
      see: "`latest ok: 10` — setting `prev = null` breaks the chain so older buffers can be GC'd cleanly."
    },
    add: "Senior engineers explain both the ECMAScript spec's per-iteration binding copy step (even when `i` is mutated mid-body!) and V8's shared-context sibling-closure leak (`replaceThing`), showing exactly how to verify it in Heap Snapshots and break the retainer edge."
  },
  scenario: {
    title: "the price board that eats memory",
    text: [
      "A shop window shows live prices on a tablet, all day. After about five hours the browser tab crashes. A heap snapshot shows thousands of old `Board` objects, although only one board is on screen.",
      "The code below builds a new board for each update. `onClick` does not use `previous` at all, and `logChanges` is never called after the update."
    ],
    code: {
      lang: "js",
      src: "let board = null;\nfunction update(prices) {\n  const previous = board;\n  const logChanges = () => console.log(previous?.prices.length, prices.length);\n  if (DEBUG) logChanges();\n  board = {\n    prices,\n    onClick() { console.log('clicked'); },   // does not mention previous\n  };\n}"
    },
    asks: [
      "Which object keeps the old boards alive?",
      "Why does it matter that `logChanges` exists, even if nobody calls it?",
      "How do you prove it in a heap snapshot, and what is the smallest fix?"
    ]
  },
  prereqs: ["closures", "var-let-const", "find-memory-leak"],
  edge: [
    {
      q: "What if `let` stands outside the loop?",
      a: "Then there is only one variable again, and all functions see the last value. It is `let` in the loop head that makes a new variable for each turn.",
      code: "const out = [];\nlet k;\nfor (k = 0; k < 3; k++) out.push(() => k);\nconsole.log(out.map((f) => f()).join(' '));",
      out: "3 3 3"
    },
    {
      q: "What does a `while` loop do?",
      a: "It has no loop variable of its own. Create one inside the block, and each turn has a fresh copy.",
      code: "const out = [];\nlet n = 0;\nwhile (n < 3) { const mine = n; out.push(() => mine); n++; }\nconsole.log(out.map((f) => f()).join(' '));",
      out: "0 1 2"
    },
    {
      q: "Does `eval` inside a function change anything?",
      a: "Yes. The engine can't know which variables `eval` will read, so it has to keep all of them. One more reason not to use it."
    },
    {
      q: "Is every closure a leak?",
      a: "No. It is a leak only if something long-lived holds the function: a global, a timer, an event listener, a cache. A closure that nobody holds is cleaned up like any other object."
    },
    {
      q: "Would a `WeakRef` fix it?",
      a: "It would hide it. `new WeakRef(previous)` does not keep the board alive, but you have to check for `undefined` each time. Cutting the reference you do not need is simpler and clearer."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Meteor Blog: An interesting kind of JS memory leak (`replaceThing`)", "https://blog.meteor.com/an-interesting-kind-of-javascript-memory-leak-8b47d2e7f156"],
    ["MDN: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
    ["Chrome DevTools: Heap Snapshots", "https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots"]
  ],
  code: `// The classic sibling-closure leak pattern (simplified)
let current = null;

function replaceThing(leaky) {
  let prev = current;
  // Sibling A references prev (never even called!)
  const unused = () => {
    if (prev) console.log('never called');
  };
  void unused;

  // Sibling B survives globally via current.method
  current = {
    payload: 'step-' + Math.random().toFixed(3),
    method() { /* does NOT touch prev at all! */ }
  };

  if (!leaky) {
    prev = null; // FIX: breaks the shared-context retainer edge!
  }
}

replaceThing(false);
replaceThing(false);
console.log('current:', current.payload);`,
  walk: [
    "In the leaky branch, `unused` puts `prev` into `replaceThing`'s shared V8 `Context`.",
    "`current.method` shares that exact same `Context` — so even though `unused` is dead and `method` never mentions `prev`, `prev` stays pinned forever!",
    "Setting `prev = null` (or moving `unused` to its own helper scope) breaks the linked chain so older payloads are garbage-collected."
  ],
  blocks: {
    main: ["javascript", "sibling-closure shared-context leak & one-line fix"],
    intro: "Study the `replaceThing` leak pattern, then verify the `for (let i)` mid-body mutation rule.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "per-iteration let binding with mid-body mutation",
        src: "const callbacks = [];\nfor (let i = 0; i < 3; i++) {\n  callbacks.push(() => i);\n  if (i === 1) i = 1.5;\n}\nconsole.log(callbacks.map(fn => fn()));",
        out: "[ 0, 1.5, 2.5 ]",
        notes: [
          "Each iteration owns its own `i`, and the spec copies its end value to the next iteration before running `i++`."
        ]
      },
      {
        lang: "js",
        title: "prove the leak, then prove the fix",
        src: "// Run with: node --expose-gc leak.js\nfunction makeUpdate(fixed) {\n  let board = null;\n  return (prices) => {\n    let previous = board;\n    const logChanges = () => console.log(previous?.prices.length, prices.length);\n    if (process.env.DEBUG) logChanges();\n    board = { prices, big: new Array(100_000).fill(0), onClick() { console.log('clicked'); } };\n    if (fixed) previous = null;            // cuts the chain\n  };\n}\n\nconst heap = () => { globalThis.gc(); return process.memoryUsage().heapUsed / 1024 / 1024; };\n\nfor (const fixed of [false, true]) {\n  const update = makeUpdate(fixed), before = heap();\n  for (let i = 0; i < 200; i++) update([i]);\n  console.log(fixed ? 'fixed: ' : 'leaky: ', Math.round(heap() - before), 'MB kept after 200 updates');\n  update([0]);                             // still in use, so nothing is cleaned up too early\n}",
        notes: [
          "In a test with Node 24, the leaky version kept 153 MB and the fixed one 1 MB.",
          "The same test belongs in CI for pages that stay open all day: do the action many times, collect garbage, and fail if the memory keeps growing.",
          "In Chrome: take a heap snapshot, do the action ten times, take another one, and choose 'Objects allocated between snapshots'. The Retainers list shows `context` and then `previous`."
        ]
      },
      {
        lang: "js",
        title: "the cleaner design: no shared scope",
        src: "const logChanges = (before, after) => console.log(before?.prices.length, after.length);\n\nfunction createBoard(prices) {              // knows nothing about the old board\n  return { prices, onClick() { console.log('clicked'); } };\n}\n\nlet board = null;\nfunction update(prices) {\n  logChanges(board, prices);                // passes values, captures nothing\n  board = createBoard(prices);\n}\nupdate([1, 2]);\nupdate([1, 2, 3]);",
        out: "undefined 2\n2 3",
        notes: [
          "Clearing the variable works, but the next person may delete that line. Here there is nothing to forget.",
          "A function that gets what it needs as arguments can't hold on to anything by accident."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Scenario", options: ["for (var i = 0; i < 3; i++)", "for (let i = 0; i < 3; i++)", "let i mutated to 1.5 on step 1", "Sibling closure (leaky: prev kept)", "Sibling closure (fixed: prev = null)"] }
    ],
    run: v => {
      const m = {
        "for (var i = 0; i < 3; i++)": "All closures share <b>1 binding</b> → outputs <b><code>[3, 3, 3]</code></b>.",
        "for (let i = 0; i < 3; i++)": "Spec creates <b>1 fresh binding per iteration</b> → outputs <b><code>[0, 1, 2]</code></b>.",
        "let i mutated to 1.5 on step 1": "Step 1 sees <code>1.5</code>; spec copies <code>1.5</code> → step 2 increments to <code>2.5</code> → <b><code>[0, 1.5, 2.5]</code></b>.",
        "Sibling closure (leaky: prev kept)": "<b>Memory leak!</b> <code>current.method</code> shares V8's <code>Context</code> with dead <code>unused</code>, pinning an unbounded linked list of old <code>prev</code> heaps.",
        "Sibling closure (fixed: prev = null)": "<b>Safe!</b> Clearing <code>prev = null</code> breaks the retainer edge so old payloads are GC'd cleanly."
      };
      return m[v.mode];
    }
  },
  exercises: [
    [
      "Why can a dead sibling leak memory?",
      "If `method()` never references `prev` and `unused()` is never called, how can `prev` leak in V8?",
      "Think about how many closure context objects V8 creates per scope.",
      "V8 shares **one** `Context` object across all inner closures of `replaceThing`. Any variable captured by `unused` stays alive as long as `method` stays alive."
    ],
    [
      "Predict `for (let i)` with `i += 10` inside body",
      "Output of: `const f=[]; for (let i=0; i<2; i++) { f.push(() => i); if (i===0) i+=10; } console.log(f.map(x=>x()));`",
      "Check the loop condition after `i++`!",
      "`[10]`! Iteration 0 mutates its own `i` to `10`; then `i++` turns it into `11`, which fails `i < 2`, ending the loop after 1 iteration."
    ],
    [
      "Break a sibling leak cleanly",
      "Give two ways to prevent `unused` from pinning `prev`.",
      "Null out or isolate scope.",
      "1. Set `prev = null` once done. 2. Move `unused` into a separate helper function so it doesn't share `method`'s `Context`."
    ]
  ],
  myths: [
    ["A closure only retains variables it personally references.", "In engines like V8, sibling closures inside the same outer function share one `Context` object — pinning variables referenced *only* by siblings!"],
    ["An uncalled inner function (`unused`) has zero memory cost.", "If it captures an outer variable and a sibling closure survives, it keeps that variable alive!"],
    ["`for (let i = 0; ...)` freezes `i` at the start of the iteration.", "It creates a live mutable binding for that iteration; mutating `i` updates the closure *and* carries forward to the next step."],
    ["Direct `eval()` only slows down the line calling it.", "It forces engines to retain the entire enclosing scope because dynamic code might read any variable."],
    ["`for (let i = 0; ...)` behaves identically to `for (var i = 0; ...)` inside loops without `setTimeout`.", "Even synchronous closures pushed to an array see `3 3 3` with `var` and `0 1 2` with `let`."]
  ],
  mistakes: [
    "Closing over large `prev` state objects alongside long-lived callbacks.",
    "Assuming dead sibling debug/error closures cannot leak memory.",
    "Forgetting to check `Context` nodes in Chrome Heap Snapshots.",
    "Using `var` in loop headers with async callbacks."
  ],
  say: "In for (let i = 0; ...), the spec creates a fresh lexical binding on every iteration, copying the previous iteration's end value before running i++ — which is why each closure captures its own number and even mid-body mutations carry forward. The sneaky engine bug is the sibling-closure leak: in V8, inner functions defined in the same outer scope share one closure Context object. So if one dead sibling closure references a huge buffer or previous state while another tiny sibling survives globally, the entire buffer stays pinned — creating a linked list of leaked memory until you null out the reference or isolate the scopes.",
  follow: [
    "That exact pattern caused the famous Meteor replaceThing memory leak. I verify it in Chrome DevTools Heap Snapshots by tracing Context retainer chains, avoid direct eval because it prevents scope trimming, and extract small primitive IDs before creating long-lived callbacks.",
    ["How does `for (let i)` handle mutating `i` inside the loop body?", "The closure sees the mutated value for that iteration, and the spec copies that mutated value into the next iteration's fresh binding before executing the update step (`i++`)."],
    ["How do you fix the `replaceThing` sibling-closure leak?", "Null out the discarded reference (`prev = null`), isolate the sibling in a separate helper function, or extract only the small primitive value needed."],
    ["Why does `eval()` worsen closure memory leaks?", "Direct `eval` can read arbitrary variable names at runtime, preventing engines from trimming unused variables out of the closure context."],
    ["How do you spot this in Chrome DevTools?", "Use the 3-snapshot Heap technique, sort by Retained Size and inspect the `Context` / `(closure)` retainer edges."]
  ],
  check: [
    ["How many lexical environments exist across 3 iterations of `for (let i = 0; i < 3; i++)`?", "1 outer init env + 3 fresh per-iteration envs (4 total)."],
    ["Why can an *unused* sibling closure keep a big object alive?", "Because V8 shares one `Context` object across all sibling closures created in the same outer scope."]
  ],
  quiz: [
    ["What is the classic non-`let` alternative for `setTimeout` inside a `var` loop?", "Pass `i` as an extra arg (`setTimeout(fn, 0, i)`) or wrap in an IIFE."],
    ["In the `replaceThing` leak, what single line breaks the retained chain?", "`prev = null;` (or moving `unused` into a separate scope)."],
    ["What happens if a function contains direct `eval()`?", "The engine must keep all variables in scope alive instead of trimming unused ones."],
    ["Does `for (const x of arr)` create a fresh binding per iteration?", "Yes — cleanly supporting closures without needing `let`."]
  ],
  keys: [
    "`for (let i)` creates a fresh binding per iteration and copies end-state into the next step.",
    "Sibling closures in one outer scope share **one** V8 `Context` object.",
    "One live sibling can pin a huge dead object referenced *only* by a discarded sibling.",
    "Fix by nulling discarded refs, isolating scopes, or extracting small primitive IDs."
  ],
  moreKeys: [
    "Avoid direct `eval()` — it blocks scope trimming completely.",
    "Trace `Context` / `(closure)` retainers in DevTools Heap Snapshots."
  ],
  rule: "Never leave a huge discarded object in the same outer scope as a long-lived callback.",
  portal: {
    good: [
      "`for (let i)` creates a fresh binding per iteration (copying end-state to the next step).",
      "Sibling closures share one V8 `Context` — one live sibling pins objects referenced only by a dead sibling.",
      "Break retainer chains by nulling discarded refs (`prev = null`), isolating scopes, or extracting tiny IDs."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "closures", "memory", "v8"],
      src: "const fns = [];\nfor (let i = 0; i < 3; i++) { fns.push(() => i); if (i === 1) i = 1.5; }\nconsole.log(fns.map(f => f())); // [0, 1.5, 2.5]"
    }
  }
});
