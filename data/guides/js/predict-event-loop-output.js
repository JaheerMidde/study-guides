registerGuide("predict-event-loop-output", {
  id: "predict-event-loop-output",
  track: "js",
  order: 24,
  level: "Hard",
  title: "Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases",
  concepts: ["javascript", "event-loop", "microtasks", "node"],
  goal: "You will be able to solve **any** tough event-loop output puzzle methodically using a written queue table (Call Stack → `nextTick` → Microtasks → `rAF`/Paint → Task / Node phases), explain why `MessageChannel` beats `setTimeout(0)` clamping, and nail the `setImmediate` vs `setTimeout(0)` Node rule.",
  expects: "Senior interviewers aren't checking psychic memory — they watch your **reasoning discipline**: drawing the queues, tracking *nested* microtasks queued while draining, spotting synchronous Promise executor bodies and pre-`await` lines, and explaining where `rAF`, `MessageChannel`, `nextTick` and `setImmediate` sit.",
  ask: [
    "Trace a mixed snippet containing sync code, `new Promise(...)` executor, `await`, `queueMicrotask`, `setTimeout(0)` and `rAF`.",
    "Why does `MessageChannel` fire faster than nested `setTimeout(0)`?",
    "In Node.js, compare `process.nextTick`, `Promise.then`, `setTimeout(0)` and `setImmediate`.",
    "Does `requestAnimationFrame` always run before or after `setTimeout(0)`?"
  ],
  words: [
    ["Promise executor", "The callback passed to `new Promise(executor)` — runs **SYNCHRONOUSLY**!"],
    ["Pre-`await` code", "Every line inside an `async` function *before* the first `await` runs **SYNCHRONOUSLY**."],
    ["`queueMicrotask(fn)`", "Directly appends `fn` to the microtask queue (same tier as Promise `.then`)."],
    ["Nested microtask", "A microtask queued *while* draining microtasks — runs **before** the next task/paint!"],
    ["`requestAnimationFrame` (rAF)", "Runs inside the rendering opportunity just *before* layout/paint (~60 Hz)."],
    ["`MessageChannel`", "Posts a macrotask with **no 4 ms nested-timer clamp** (how React's Scheduler used to yield!)."],
    ["4 ms timer clamp", "HTML spec rule clamping nested `setTimeout(..., 0)` calls past depth 5 to at least `4 ms`."],
    ["Node libuv phases", "Node's event loop cycle: **Timers** → Pending → Poll (I/O) → **Check** (`setImmediate`) → Close."],
    ["`process.nextTick`", "Node-only queue draining **even before Promise microtasks** after every JS turn/phase."],
    ["`setImmediate`", "Node-only callback scheduled for the **Check** phase right after Poll (I/O)."],
    ["Interleaving", "Microtasks drain completely *between* every single task turn in modern Node (v11+) and browsers."],
    ["Trace table", "A 4-column scratchpad (`Output | Stack | Micro | Task`) eliminating guesswork on hard snippets."]
  ],
  like: [
    "Air traffic control with 4 priority runways",
    "Never trace hard snippets in your head — picture four numbered trays.",
    [
      ["Tray 1: Call stack", "planes already rolling on the runway (sync code, `new Promise` executor, before first `await`)."],
      ["Tray 2: `nextTick` (Node only)", "emergency VIP jets cutting ahead of even promise microtasks."],
      ["Tray 3: Microtasks", "promise follow-ups — *every* plane in Tray 3 lands before Tray 4 opens."],
      ["Tray 4: Tasks / Node phases", "`MessageChannel`, `setTimeout(0)`, I/O, `setImmediate` — strictly one turn at a time."]
    ]
  ],
  flow: [
    "Run sync (incl. `new Promise` & pre-`await`)",
    "Node: drain ALL `process.nextTick`",
    "Drain ALL microtasks (incl. nested!)",
    "Browser: rAF & paint if frame due",
    "Take 1 task (`MessageChannel`/`setTimeout`/Check)"
  ],
  who: ["sync first", "Node priority", "FIFO drain", "frame boundary", "next turn"],
  read: "Always trace line by line into **three buckets** (`Output`, `Micro`, `Task`) rather than trying to read the snippet out loud from memory!",
  explain: [
    "Almost every 'impossible' event-loop snippet hides one of four tricks: (1) the body of **`new Promise(exec)` runs synchronously**, (2) an `async` function runs **synchronously until its first `await`**, (3) **nested microtasks** added during draining run before any timer, and (4) `Promise.then` callbacks register *only when the promise settles* (not immediately when `.then` is written!).",
    "For browser timing, **`MessageChannel`** schedules a real macrotask *without* the browser's 4 ms nested `setTimeout` clamping — which is why frameworks like React Scheduler use it to yield between chunks cleanly. Meanwhile, **`rAF` vs `setTimeout(0)`** is **not strictly ordered** across runs: it depends on whether a vsync frame deadline is currently due.",
    "In **Node.js**, remember two extra rules: **`process.nextTick`** drains **before Promise microtasks**, and **`setTimeout(0)` vs `setImmediate`**: outside an I/O callback their order is *non-deterministic*, while **inside an I/O callback `setImmediate` always wins** (Poll moves straight to Check before wrapping back to Timers!)."
  ],
  steps: [
    [
      "Step 1: Draw a 3-column scratchpad",
      "Write `OUT | MICRO | TASK`. Never jump around — simulate line by line top to bottom.",
      "Eliminates silly ordering mistakes under interview pressure."
    ],
    [
      "Step 2: Catch the 2 sync traps",
      "The `new Promise(executor)` callback executes **right now**. Everything inside `async fn()` up to the very first `await` executes **right now**.",
      "And the expression *to the right* of `await` executes synchronously before the function pauses!"
    ],
    [
      "Step 3: Track when `.then()` actually enqueues",
      "`p.then(cb)` enqueues `cb` immediately if `p` is already settled — otherwise it waits until `resolve()` runs later.",
      "Resolving a promise inside a `setTimeout` enqueues its `.then` microtask *at the end of that timer task*."
    ],
    [
      "Step 4: Drain microtasks completely (including newly pushed ones)",
      "Keep popping from the front of `MICRO` until empty before picking *one* entry from `TASK`.",
      "In Node (v11+), microtasks also drain between individual timers in the Timers phase — matching browsers."
    ],
    [
      "Step 5: Explain `MessageChannel` vs `setTimeout(0)`",
      "Both queue macrotasks, yet nested `setTimeout(0)` clamps to ≥4 ms (HTML spec). `MessageChannel.port1.postMessage` bypasses that 4 ms clamp for fast yielding.",
      "This is literally how React's concurrent scheduler yields work on browsers lacking `scheduler.yield()`."
    ],
    [
      "Step 6: Know Node's exact priority & I/O rule",
      "Priority between turns: **`process.nextTick` → Promise microtasks**. Between `setTimeout(0)` and `setImmediate`: non-deterministic at top level; **inside `fs.readFile` callback, `setImmediate` always runs first**.",
      "Why? `fs.readFile` executes in the **Poll** phase, whose very next phase is **Check** (`setImmediate`), before looping back to **Timers**!"
    ]
  ],
  detail: {
    gives: "Using a written `OUT / MICRO / TASK` trace table solves 100% of browser & Node event-loop puzzles calmly and accurately.",
    not: "`rAF` vs `setTimeout(0)` at top level and `setImmediate` vs `setTimeout(0)` outside I/O are **not** guaranteed deterministic — saying 'it depends on timing' is the *correct* senior answer!"
  },
  tables: [
    {
      at: 6,
      title: "Browser & Node priority cheat sheet",
      head: ["API", "Env", "Tier / Phase", "Key subtlety"],
      rows: [
        ["Sync, `new Promise(exec)`, pre-`await`", "Both", "Call Stack", "Runs immediately"],
        ["`process.nextTick`", "Node", "nextTick queue", "Runs **before** Promise microtasks"],
        ["`.then`, post-`await`, `queueMicrotask`", "Both", "Microtask queue", "ALL drained between turns"],
        ["`requestAnimationFrame`", "Browser", "Before paint", "Non-deterministic vs `setTimeout(0)`"],
        ["`MessageChannel`", "Both", "Task (macrotask)", "No 4 ms nested clamp"],
        ["`setTimeout(fn, 0)`", "Both", "Timers / Task", "Clamped ≥4 ms when nested >5 deep"],
        ["`setImmediate`", "Node", "Check phase", "Beats `setTimeout(0)` **inside I/O**"]
      ],
      note: "Never guess `rAF` vs `setTimeout(0)` without acknowledging the frame-deadline race — interviewers often ask specifically to see if you catch that!"
    }
  ],
  more: {
    2: {
      how: "Run this classic sync + promise + async trap in Node/Console!",
      lang: "js",
      code: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nnew Promise(res => { console.log('3'); res(); }).then(() => console.log('4'));\n(async () => { console.log('5'); await null; console.log('6'); })();\nconsole.log('7');",
      out: "1\n3\n5\n7\n4\n6\n2",
      see: "`1 3 5 7` sync → `4 6` microtasks → `2` timer task!"
    }
  },
  staff: [
    "Knowing **non-determinism** is a huge senior marker: at top level in Node, `setTimeout(0)` vs `setImmediate` depends on whether the process took ≥1 ms to enter the Timers phase; in browsers, `rAF` vs `setTimeout(0)` depends on the frame vsync window.",
    "Remember **`process.nextTick` vs `queueMicrotask` in Node ESM**: in modern ES modules, the module itself runs as a Promise job — so **microtasks can already be draining**, subtly changing `nextTick` vs `.then` order compared to CommonJS!",
    "Understand why **React uses `MessageChannel`** (instead of `setTimeout(0)`) to yield slices of concurrent rendering: zero 4 ms clamp means up to 16 ms frames aren't artificially wasted sleeping.",
    "In real engineering, **never write application code that depends on tricky timer/microtask races** — rely on explicit `await` chains and events so behaviour stays deterministic across every browser and Node version."
  ],
  deeper: {
    titles: [
      "Call out non-deterministic races honestly",
      "`nextTick` subtlety inside Node ES modules",
      "Why React Scheduler picked `MessageChannel`",
      "Never depend on queue races in real code"
    ],
    next: ["event-loop", "promise-combinators", "async-await-waterfalls"]
  },
  practice: {
    title: "How to solve any output puzzle live",
    after: 0,
    points: [
      ["Draw `OUT | MICRO | TASK`", "Write every callback down — never hold 6 queues in your head."],
      ["Watch `new Promise` & `await` RHS", "Both execute synchronously!"],
      ["Check nested microtasks", "Empty `MICRO` completely before popping a single `TASK`."]
    ]
  },
  senior: {
    layers: {
      title: "Event-loop puzzle traps",
      head: ["Trap", "Wrong assumption", "Reality"],
      rows: [
        ["`new Promise(() => log('x'))`", "Thought it ran async", "Executor runs **synchronously**"],
        ["`async f() { log('a'); await x(); log('b'); }`", "Thought `a` and `x()` waited", "`a` AND `x()` run **synchronously**; only `b` is a microtask"],
        ["`.then` chained twice (`p.then().then()`)", "Thought both run in same wave", "Step 2 queues only when step 1 finishes"],
        ["`rAF` vs `setTimeout(0)`", "Assumed fixed order", "Depends on frame vsync deadline"],
        ["Node `setTimeout(0)` vs `setImmediate` at top level", "Assumed `setTimeout` always first", "Non-deterministic top-level; **`setImmediate` wins inside I/O**"]
      ],
      note: "Naming the exact **reason** (`Poll → Check → Timers`) beats blindly reciting outputs every time."
    },
    groups: [
      [
        "Two-chain microtask interleaving",
        [
          ["Interleaved FIFO", "`p1.then(A).then(B); p2.then(C).then(D);` prints **`A C B D`** (NOT `A B C D`!) because `B` only enqueues *after* `A` finishes!"]
        ]
      ]
    ],
    measure: [
      "**Verify puzzles directly in Node** — never trust blog posts without running the exact snippet."
    ],
    code: {
      lang: "js",
      src: "Promise.resolve().then(() => console.log('A')).then(() => console.log('B'));\nPromise.resolve().then(() => console.log('C')).then(() => console.log('D'));",
      see: "`A C B D` — two chained promises interleave FIFO turn by turn!"
    },
    add: "Senior engineers solve output puzzles visibly with a trace table, spot interleaved `.then` chains (`A C B D`), call out non-deterministic `rAF`/`setTimeout` and Node top-level `setImmediate` races, explain why React uses `MessageChannel`, and note the `Poll → Check` rule."
  },
  sources: [
    ["MDN: In depth: Microtasks and the JavaScript runtime", "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth"],
    ["Node.js Docs: Event Loop, Timers & `nextTick()`", "https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick"],
    ["WHATWG HTML Spec: Timers (4 ms nesting clamp)", "https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html"]
  ],
  code: `console.log('1 sync');

setTimeout(() => {
  console.log('6 timer task');
  Promise.resolve().then(() => console.log('7 microtask inside timer'));
}, 0);

new Promise(resolve => {
  console.log('2 promise executor (sync!)');
  resolve();
}).then(() => console.log('4 promise.then A'))
  .then(() => console.log('5 promise.then B'));

queueMicrotask(() => console.log('4b queueMicrotask'));

console.log('3 sync end');`,
  walk: [
    "Sync runs first: `'1 sync'`, `'2 promise executor (sync!)'`, `'3 sync end'`.",
    "Microtask wave 1 runs in FIFO order: `'4 promise.then A'`, `'4b queueMicrotask'` (note `'4'` queued `'5'` right behind `'4b'`!).",
    "Microtask wave 2 finishes before the timer: `'5 promise.then B'`.",
    "Finally the timer task runs `'6 timer task'`, draining its own `'7 microtask inside timer'` before any next task!"
  ],
  blocks: {
    main: ["javascript", "sync, Promise executor, chained .then, queueMicrotask & timer"],
    intro: "Trace the main snippet line by line into `OUT / MICRO / TASK` first, then check interleaved chains.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "two promise chains interleave FIFO: A C B D",
        src: "Promise.resolve().then(() => console.log('A')).then(() => console.log('B'));\nPromise.resolve().then(() => console.log('C')).then(() => console.log('D'));",
        out: "A\nC\nB\nD",
        notes: [
          "`B` cannot enter the microtask queue until `A` returns — after `C` was already waiting in front of it!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pair", label: "Which runs first?", options: ["new Promise(exec) vs sync line after", "process.nextTick vs Promise.then (Node CJS)", "setImmediate vs setTimeout(0) inside fs.readFile", "setImmediate vs setTimeout(0) at top level", "rAF vs setTimeout(0) in browser", "MessageChannel vs nested setTimeout(0)"] }
    ],
    run: v => {
      const m = {
        "new Promise(exec) vs sync line after": "<b><code>new Promise(exec)</code> runs first</b> — the executor is completely synchronous!",
        "process.nextTick vs Promise.then (Node CJS)": "<b><code>process.nextTick</code> runs first</b> — drains before the Promise microtask queue.",
        "setImmediate vs setTimeout(0) inside fs.readFile": "<b><code>setImmediate</code> ALWAYS runs first</b> — Poll (I/O) flows directly into Check before looping to Timers.",
        "setImmediate vs setTimeout(0) at top level": "<b>Non-deterministic!</b> Depends on system timing entering the Timers phase.",
        "rAF vs setTimeout(0) in browser": "<b>Non-deterministic!</b> Depends on whether a vsync frame deadline is currently due.",
        "MessageChannel vs nested setTimeout(0)": "<b><code>MessageChannel</code> fires faster</b> — bypasses the HTML spec's 4 ms nested-timer clamp!"
      };
      return m[v.pair];
    }
  },
  exercises: [
    [
      "Trace interleaved chains",
      "Predict: `Promise.resolve().then(() => log(1)).then(() => log(2)); Promise.resolve().then(() => log(3)).then(() => log(4));`",
      "When does `.then(() => log(2))` get queued?",
      "**`1 3 2 4`** — FIFO interleaving!"
    ],
    [
      "Node `fs.readFile` order",
      "Inside `fs.readFile('a.txt', () => { setTimeout(() => log('T'), 0); setImmediate(() => log('I')); });`, what prints first?",
      "Which phase follows Poll (I/O)?",
      "**`I` then `T`** — Check phase (`setImmediate`) runs immediately after Poll before looping back to Timers."
    ],
    [
      "Why did React choose `MessageChannel`?",
      "Why did React Scheduler avoid `setTimeout(fn, 0)` for yielding chunks of work?",
      "Think nested-timer clamping.",
      "Nested `setTimeout(0)` clamps to at least **4 ms** — `MessageChannel` yields a real macrotask with no 4 ms penalty."
    ]
  ],
  myths: [
    ["The callback inside `new Promise(fn)` runs asynchronously.", "The executor runs **synchronously** right when `new Promise` is called."],
    ["`rAF` always runs before `setTimeout(0)`.", "It depends on the browser's vsync frame deadline — do not rely on a fixed order."],
    ["In Node, `setTimeout(0)` always beats `setImmediate`.", "Non-deterministic at top level; **`setImmediate` always wins inside I/O**."],
    ["Two chained `.then`s run together before a second promise's `.then`.", "They interleave FIFO (`A C B D`) because `.then(B)` queues only after `A` returns."],
    ["`process.nextTick` runs *after* Promise microtasks.", "In Node CJS it drains **before** Promise microtasks."]
  ],
  mistakes: [
    "Trying to trace snippets mentally without writing `OUT / MICRO / TASK` columns.",
    "Assuming `new Promise(exec)` or pre-`await` code is queued.",
    "Forgetting nested microtasks drain before any task/timer.",
    "Claiming top-level `setTimeout(0)` vs `setImmediate` has one fixed order."
  ],
  say: "To trace any tricky event-loop snippet reliably, I write three columns — Output, Microtasks and Tasks — and remember two synchronous traps: new Promise executors and everything before the first await run immediately. All microtasks drain FIFO before the next task, so two promise chains interleave A C B D rather than A B C D. In browsers, MessageChannel queues a macrotask without the 4-millisecond nested setTimeout clamp, and rAF versus setTimeout(0) depends on the frame deadline. In Node, process.nextTick drains before Promise microtasks in CJS, and inside an I/O callback setImmediate always beats setTimeout(0) because Poll goes straight to Check.",
  follow: [
    "And I always add the practical rule: if production code breaks depending on whether rAF or setTimeout(0) ran first, the real fix is explicit await/event coordination rather than hoping a browser keeps a specific timing quirk.",
    ["Why does `A C B D` happen on two promise chains?", "Initially only `A` and `C` are queued; `B` is pushed behind `C` only after `A` finishes."],
    ["Why does `setImmediate` beat `setTimeout(0)` inside `fs.readFile`?", "`fs.readFile` runs in the Poll phase, and libuv moves directly to the Check phase (`setImmediate`) before looping back to Timers."],
    ["Why does `MessageChannel` avoid `setTimeout(0)`'s delay?", "The HTML spec clamps nested `setTimeout(..., 0)` past level 5 to at least 4 ms; `MessageChannel` has no clamp."],
    ["What changed in Node v11+ for microtasks between timers?", "Microtasks now drain after *each individual* timer callback rather than waiting for the entire Timers phase to finish, matching browsers."]
  ],
  check: [
    ["Does the `new Promise(exec)` executor run sync or async?", "Synchronously."],
    ["In `fs.readFile`, which runs first: `setTimeout(0)` or `setImmediate`?", "`setImmediate`."]
  ],
  quiz: [
    ["Predict: `Promise.resolve().then(()=>log('A')).then(()=>log('B')); Promise.resolve().then(()=>log('C')).then(()=>log('D'));`", "`A C B D`."],
    ["What minimum delay do browsers enforce on deeply nested `setTimeout(0)`?", "`4 ms`."],
    ["Which queue drains first in Node CJS: `process.nextTick` or `Promise.then`?", "`process.nextTick`."],
    ["Is top-level `setTimeout(0)` vs `setImmediate` deterministic in Node?", "No — depends on entry timing."]
  ],
  keys: [
    "Trace with `OUT | MICRO | TASK`; `new Promise(exec)` & pre-`await` run **sync**.",
    "Chained promises interleave FIFO (`A C B D`).",
    "`MessageChannel` yields a task without the 4 ms nested `setTimeout` clamp.",
    "Node: `nextTick` > microtasks; inside I/O, `setImmediate` > `setTimeout(0)`."
  ],
  moreKeys: [
    "Top-level `rAF` vs `setTimeout(0)` and Node `setImmediate` vs `setTimeout(0)` are non-deterministic.",
    "Never build production logic depending on microtask-vs-timer races."
  ],
  rule: "Draw the queues, catch the sync traps, drain every microtask — and call out non-determinism honestly.",
  portal: {
    good: [
      "`new Promise(exec)` & pre-`await` run sync; chained `.then`s interleave FIFO (`A C B D`).",
      "`MessageChannel` avoids the 4 ms nested `setTimeout` clamp.",
      "Node: `nextTick` > Promise microtasks; inside I/O `setImmediate` always beats `setTimeout(0)`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "event-loop", "microtasks", "node"],
      src: "Promise.resolve().then(() => console.log('A')).then(() => console.log('B'));\nPromise.resolve().then(() => console.log('C')).then(() => console.log('D')); // A C B D"
    }
  }
});
