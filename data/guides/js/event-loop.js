registerGuide("event-loop", {
  id: "event-loop",
  track: "js",
  order: 10,
  level: "Medium",
  title: "What is the event loop?",
  concepts: ["async", "performance", "event-loop", "microtasks"],
  goal: "You will be able to trace the call stack, Web APIs, microtask queue, `requestAnimationFrame` and task queue step by step, predict mixed timer + promise snippets without guessing, explain why microtasks can starve rendering, and keep pages responsive during heavy work. The running example is the classic `A / B / C / D` snippet.",
  expects: "Expect a short snippet and 'what does this print, and why?'. Hiring teams care far more about you naming each queue cleanly (stack → all microtasks → optional render/rAF → one task) and tying it to real UI freezes (long tasks > 50 ms, INP) than memorising obscure trivia.",
  ask: [
    "What does a mixed `setTimeout(0)` + `Promise.resolve().then(...)` snippet print, and why?",
    "What is the difference between a macrotask (task) and a microtask?",
    "Where does `requestAnimationFrame` fit, and how can microtasks starve the browser?",
    "How would you keep the page responsive during heavy JavaScript work?"
  ],
  words: [
    ["Main thread", "The single browser worker running a page's JavaScript, layout, style and painting — one thing at a time."],
    ["Call stack", "The LIFO list of functions currently executing right now. Nothing else runs until it empties."],
    ["Web APIs / Host", "Browser threads outside JS handling timers, `fetch`, DOM events and I/O in the background."],
    ["Task (macrotask) queue", "A FIFO waiting line of callbacks such as `setTimeout`, clicks, `MessageChannel` and I/O."],
    ["Microtask queue", "A higher-priority FIFO waiting line for `.then`/`catch`/`finally`, post-`await` code, `queueMicrotask` and `MutationObserver`."],
    ["Event loop", "The endless coordinator: once the stack is empty, drain **all** microtasks, maybe render, then run **one** task."],
    ["Synchronous", "Runs immediately on the current call stack; the next line waits."],
    ["Asynchronous", "Started now, finished later via a queue while other code carries on."],
    ["`requestAnimationFrame` (rAF)", "Callbacks queued to run just before the browser paints the next visual frame (~60 times/sec)."],
    ["Long task", "Any task blocking the main thread for more than `50 ms`, delaying clicks and hurting INP."],
    ["Microtask starvation", "A microtask endlessly queuing more microtasks, preventing the browser from ever painting or handling clicks."],
    ["Yielding", "Intentionally pausing heavy work (`scheduler.yield()` / `setTimeout`) so clicks and paints get a turn."],
    ["Web Worker", "A separate background thread for heavy CPU work (no DOM access)."]
  ],
  like: [
    "One chef in a small busy kitchen",
    "JavaScript on a page has a single chef — yet timers and ovens run independently in the back.",
    [
      ["The call stack", "is the dish currently in the chef's hands — nobody interrupts until it is plated."],
      ["Web APIs (timers / `fetch`)", "are ovens running in the background and ringing when ready."],
      ["Microtasks (promises)", "are urgent notes pinned on the pass: *finish every single one before grabbing the next ticket!*"],
      ["Render / paint", "is wiping the counter and handing dishes out to diners."],
      ["Tasks (clicks / `setTimeout`)", "are order tickets on the rail — the chef takes strictly **one**, then re-checks the urgent microtask notes."]
    ]
  ],
  flow: [
    "Drain the current call stack",
    "Drain ALL waiting microtasks",
    "Run rAF & repaint if frame due",
    "Pick ONE task from task queue",
    "Repeat forever while tab is open"
  ],
  who: ["sync JS", "promises / await", "visual frame", "timer / click", "event loop"],
  read: "Notice the crucial asymmetry: the loop runs **ALL** microtasks (including new ones queued while draining!), yet only **ONE** task before checking microtasks and painting again.",
  explain: [
    "JavaScript inside a page is **single-threaded**: it executes one function at a time on the call stack. Slow things like network downloads and `setTimeout` countdowns do *not* block JS because the browser handles them outside the stack and queues your callback when ready.",
    "Every time the call stack empties, the event loop drains the **entire microtask queue** first (promise `.then` callbacks, code after `await`, `queueMicrotask`). Then, if a visual frame is due (~16.6 ms at 60 Hz), the browser runs `requestAnimationFrame` callbacks and may lay out and paint. Only then does it pull **one** task (`setTimeout`, click, message) and start the cycle over.",
    "That explains two classic facts immediately: `Promise.resolve().then(...)` always beats `setTimeout(fn, 0)`, and a long synchronous loop (or infinite microtask chain) freezes clicks, typing and animations completely."
  ],
  steps: [
    [
      "Run synchronous code to completion",
      "Every plain line executes top to bottom. Calling `setTimeout(fn, 0)` or `promise.then(fn)` only *registers* callbacks in host/queues.",
      "JavaScript has **run-to-completion**: no timer or click can interrupt halfway through your function."
    ],
    [
      "Drain the ENTIRE microtask queue",
      "When the stack empties, every waiting microtask runs FIFO — **including brand-new microtasks** added during this drain.",
      "This lets promise chains settle together before the browser sees half-finished UI state — and causes starvation if microtasks loop forever."
    ],
    [
      "Run `requestAnimationFrame` & paint (when due)",
      "When the browser is ready to draw the next frame, it runs `rAF` callbacks, recalculates layout/style, paints pixels and composites.",
      "Using `rAF` for visual updates keeps animations smooth and avoids wasted layout work between frames."
    ],
    [
      "Execute ONE task (macrotask)",
      "The loop pulls the oldest ready task (`setTimeout`, click handler, `MessageChannel`) and executes it cleanly until the stack empties again.",
      "Taking one task at a time lets the browser interleave painting and user input fairly between timers."
    ],
    [
      "Trace `async`/`await` accurately",
      "An `async` function runs **synchronously** up to its very first `await`. Everything *after* `await` is scheduled as a microtask once the awaited value settles.",
      "Beginners often think the whole `async` function is queued — forgetting lines *before* `await` run immediately!"
    ],
    [
      "Understand `setTimeout(fn, 0)` is a *minimum* delay",
      "It means 'queue this task *after at least* 0 ms (nested timers clamp to ≥ 4 ms)'. It still waits behind sync code, all microtasks and earlier queued tasks.",
      "Never depend on timer precision for application correctness — wait for the actual promise or event instead."
    ],
    [
      "Break up heavy work to keep UI responsive",
      "Reduce work first, then split loops > 50 ms by yielding (`scheduler.yield()` with `setTimeout` fallback) — or move heavy CPU work into a **Web Worker**.",
      "Remember: awaiting `Promise.resolve()` does **NOT** let the browser paint, because microtasks starve rendering!"
    ]
  ],
  detail: {
    gives: "Single-threaded run-to-completion means your variables never mutate mid-line from another JS thread, eliminating classic mutex/lock bugs.",
    not: "`async`/`await` and `setTimeout` do **not** create parallel JS threads — one heavy synchronous function still freezes the entire tab.",
    stepper: {
      at: 5,
      title: "Where each piece of `log(1); setTimeout(B); promise.then(C); log(2)` waits",
      lanes: ["Call stack", "Microtasks", "Tasks", "Console"],
      frames: [
        { caption: "The script itself runs first. Nothing else can start until it is finished.", lanes: [["script"], [], [], []] },
        { caption: "`log(1)` is a plain line, so it prints at once.", lanes: [["script", "log(1)"], [], [], ["1"]] },
        { caption: "`setTimeout(B)` runs nothing now. After 0 ms, B waits in the task queue.", lanes: [["script"], [], ["B"], ["1"]] },
        { caption: "The promise is already finished, so its callback C waits with the microtasks.", lanes: [["script"], ["C"], ["B"], ["1"]] },
        { caption: "`log(2)` prints. B and C are both ready, but the script is still on the stack.", lanes: [["script", "log(2)"], ["C"], ["B"], ["1", "2"]] },
        { caption: "The stack is empty, so all microtasks run now. C goes before B, although B was written first.", lanes: [["C"], [], ["B"], ["1", "2", "C"]] },
        { caption: "Only then does the loop take one task: B.", lanes: [["B"], [], [], ["1", "2", "C", "B"]] }
      ]
    },
    seq: {
      at: 2,
      lanes: ["Call Stack", "Microtasks", "Task Queue"],
      rows: [
        ["Sync", 0, 0, "1. log('A')"],
        ["Sync", 0, 2, "2. queue setTimeout('B', 0)"],
        ["Sync", 0, 1, "3. queue Promise.then('C')"],
        ["Sync", 0, 0, "4. log('D') — stack empty!"],
        ["Microtasks", 1, 0, "5. drain ALL microtasks → log('C')"],
        ["Task", 2, 0, "6. take ONE task → log('B')"]
      ],
      read: "Notice `A` and `D` finish before either callback runs, `C` (microtask) drains before `B` (task), and output is always `A D C B`."
    },
    points: {
      7: [
        "Yielding via `await Promise.resolve()` only adds another microtask — rendering stays **blocked**!",
        "Yielding via `setTimeout(resolve, 0)` or `scheduler.yield()` returns control to the browser so clicks and painting fit in.",
        "For pure heavy math (parsing huge CSV, image processing), move it off the main thread into a Web Worker."
      ]
    }
  },
  tables: [
    {
      at: 4,
      title: "Which queue does it go to?",
      head: ["API / Syntax", "Queue", "When it runs"],
      rows: [
        ["Plain code & before first `await`", "Call Stack", "Immediately (sync)"],
        ["`.then` / `.catch` / `.finally`, after `await`", "Microtasks", "All drained right after stack empties"],
        ["`queueMicrotask(fn)`, `MutationObserver`", "Microtasks", "Same microtask turn"],
        ["`requestAnimationFrame(fn)`", "Animation callbacks", "Just before next browser paint"],
        ["`setTimeout`, `setInterval`, clicks, `MessageChannel`", "Task (macrotask)", "One per event-loop turn"],
        ["Node `process.nextTick`", "Node nextTick queue", "Before promise microtasks (in Node)"]
      ],
      note: "When predicting tricky output snippets, sort every single callback into one of these exact rows first."
    }
  ],
  more: {
    2: {
      how: "Paste in Console — guess the exact 4 lines before pressing Enter!",
      lang: "js",
      code: "setTimeout(() => console.log('timer'), 0);\n(async () => {\n  console.log('before await');\n  await null;\n  console.log('after await');\n})();\nconsole.log('end of code');",
      out: "before await\nend of code\nafter await\ntimer",
      see: "Lines before `await` run synchronously; `after await` becomes a microtask; `timer` waits for the next task turn."
    },
    7: {
      trade: "Moving work to a Web Worker keeps 60 fps scrolling crisp, though copying large data via `postMessage` has overhead (use Transferables for `ArrayBuffer`s)."
    }
  },
  staff: [
    "Infinite microtask loops are far sneakier than infinite `while(true)`: because the browser empties the *entire* microtask queue before painting or processing clicks, a promise that recursively queues another promise locks the tab just as hard as a blocking loop.",
    "To keep **INP ≤ 200 ms**, hunt down **long tasks (> 50 ms)** in the Performance panel. Do less work first (paginate, memoise, debounce), then yield between chunks (`scheduler.yield()` with `setTimeout` fallback) or offload CPU work to a Worker.",
    "Remember **`setTimeout` isn't a clock**: browsers throttle background tabs (`≥ 1000 ms`) and clamp nested timers (`≥ 4 ms`). Use `Date.now()` / `performance.now()` deltas for timers and stopwatches instead of counting ticks!",
    "Know **Node.js differs** slightly: libuv has explicit phases (timers, poll, check/`setImmediate`), and `process.nextTick` drains *before* Promise microtasks between phases."
  ],
  deeper: {
    titles: [
      "Microtask starvation freezes painting",
      "Yield properly to protect INP",
      "Background tab throttling & timer drift",
      "Node.js phases & `process.nextTick`"
    ],
    next: ["async-js", "promise-combinators", "performance-basics"]
  },
  practice: {
    title: "How teams keep pages responsive",
    after: 1,
    points: [
      ["Show feedback before heavy work", "Flip button to 'Loading…', yield one frame so the browser paints, then compute."],
      ["Do less first", "Filter, paginate, virtualise or cache before reaching for chunking or Workers."],
      ["Track long tasks in RUM", "Watch Long Animation Frames (LoAF) / long tasks over 50 ms for real users."]
    ]
  },
  senior: {
    layers: {
      title: "Event loop failures in production",
      head: ["Problem", "How you notice", "What you do"],
      rows: [
        ["Long synchronous loop blocks UI", "Clicks lag, INP > 500 ms, red task bar > 50 ms", "Do less, chunk + yield, or move to Web Worker"],
        ["Recursive microtask starves paint", "Tab hangs with zero visible `setTimeout` delay", "Switch continuation to a task (`setTimeout`) or cap iterations"],
        ["Stopwatch drifts badly", "Relied on `setInterval(fn, 1000)` tick counting", "Compute elapsed via `performance.now() - start`"],
        ["Yielding via `await Promise.resolve()` fails", "UI still stays frozen until loop ends", "Yield with `scheduler.yield()` / `setTimeout`"],
        ["Silent unhandled promise rejection", "Red `Uncaught (in promise)` in Console", "Attach `.catch()` / `try/catch` + global monitor"]
      ],
      note: "Naming **microtask starvation** and **why `await Promise.resolve()` doesn't yield to paint** is a textbook senior-level signal."
    },
    groups: [
      [
        "Browser vs Node quick delta",
        [
          ["Node `setImmediate` vs `setTimeout(0)`", "Outside I/O order can vary; inside an I/O callback `setImmediate` runs before `setTimeout(0)`."],
          ["`process.nextTick` priority", "Drains before Promise microtasks in Node (avoid starving I/O with recursive `nextTick`)."]
        ]
      ]
    ],
    measure: [
      "**Performance panel:** inspect red-cornered **Long tasks (> 50 ms)** during slow interactions.",
      "**Field INP (p75):** measures real input-to-next-paint latency across real phones."
    ],
    code: {
      lang: "javascript",
      src: "new PerformanceObserver(list => {\n  for (const t of list.getEntries()) console.log('Long task:', Math.round(t.duration), 'ms');\n}).observe({ type: 'longtask', buffered: true });",
      see: "Logs any task blocking the main thread longer than `50 ms` on the current page."
    },
    add: "Senior engineers connect the queue model straight to real pages: which task blocked which click, why `await Promise.resolve()` cannot yield to paint, how microtask starvation freezes tabs, and how timer clamping ruins naive stopwatches."
  },
  sources: [
    ["MDN: The event loop", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model"],
    ["web.dev: Optimize long tasks", "https://web.dev/articles/optimize-long-tasks"],
    ["Node.js Docs: Event Loop, Timers & `nextTick()`", "https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick"]
  ],
  code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// A D C B`,
  walk: [
    "`A` logs synchronously on the call stack.",
    "`setTimeout(..., 0)` hands the callback to the timer host API; once ready it enters the **task queue**.",
    "`Promise.resolve().then(...)` places `C` into the **microtask queue**.",
    "`D` logs synchronously; now the call stack is empty, so all microtasks run (`C`), and only then does one task run (`B`)."
  ],
  blocks: {
    main: ["javascript", "classic A D C B prediction"],
    intro: "Predict the exact output of the first snippet before reading the note, then see how yielding lets clicks and painting breathe.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "let the page breathe by yielding to a task",
        src: "const pause = () => new Promise(done => setTimeout(done, 0));\n\nasync function addAll(numbers) {\n  let total = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    total += numbers[i];\n    if (i % 1000 === 999) await pause(); // clicks & paint fit in here\n  }\n  return total;\n}\nsetTimeout(() => console.log('a click gets its turn'));\naddAll(Array(5000).fill(1)).then(total => console.log('total', total));",
        out: "a click gets its turn\ntotal 5000",
        notes: [
          "`pause` waits for a new **task**, letting the browser paint and handle input between chunks.",
          "Awaiting `Promise.resolve()` would *not* help because microtasks run before painting."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "step", label: "Step through A / B / C / D", min: 1, max: 4, value: 1 }
    ],
    run: v => {
      const s = [
        ["A", "Call stack: runs immediately."],
        ["D", "Call stack: timer queued as task, promise queued as microtask, sync continues."],
        ["C", "Stack empty → ALL microtasks drain before any task."],
        ["B", "Microtasks empty → optional paint → ONE task runs."]
      ];
      return `Printed so far: <b>${s.slice(0, v.step).map(x => x[0]).join(" ")}</b><br>${s[v.step - 1][1]}`;
    }
  },
  demos: [
    {
      title: "Which callback runs first?",
      read: "Compare any two APIs queued from synchronous code.",
      controls: [
        { id: "a", label: "API A", options: ["sync code", "Promise.then / queueMicrotask", "setTimeout(0)", "requestAnimationFrame"] },
        { id: "b", label: "API B", options: ["Promise.then / queueMicrotask", "setTimeout(0)", "requestAnimationFrame", "sync code"] }
      ],
      run: v => {
        const rank = { "sync code": 1, "Promise.then / queueMicrotask": 2, "requestAnimationFrame": 3, "setTimeout(0)": 4 };
        if (rank[v.a] === rank[v.b]) return "<b>Same tier!</b> Usually runs in FIFO registration order.";
        const win = rank[v.a] < rank[v.b] ? v.a : v.b;
        return `<b><code>${esc(win)}</code> typically runs first.</b> (Note: <code>rAF</code> vs <code>setTimeout(0)</code> can swap depending on whether a frame deadline is due.)`;
      }
    }
  ],
  exercises: [
    [
      "Predict nested microtask + timer",
      "Output of: `setTimeout(() => console.log(1), 0); Promise.resolve().then(() => { console.log(2); Promise.resolve().then(() => console.log(3)); }); console.log(4);`",
      "Remember *new* microtasks added during draining still run before the next task.",
      "**`4 2 3 1`** — `3` runs before timer `1` because the microtask queue drains completely before taking the next task."
    ],
    [
      "Why doesn't `await Promise.resolve()` unfreeze paint?",
      "A dev breaks a 2-second loop into chunks with `await Promise.resolve()` every 1,000 items, yet the spinner stays frozen. Why?",
      "Which queue does `Promise.resolve()` feed?",
      "It queues a **microtask**, which drains completely *before* the browser gets to paint. Use `setTimeout(r, 0)` or `scheduler.yield()`."
    ],
    [
      "Trace an `async` function",
      "Output of: `async function f() { console.log('a'); await null; console.log('b'); } f(); console.log('c');`",
      "When does `f()` pause?",
      "**`a c b`** — everything *before* the first `await` runs synchronously."
    ]
  ],
  myths: [
    ["`setTimeout(fn, 0)` runs immediately.", "It queues a task that waits for sync code, ALL microtasks, earlier tasks and minimum timer clamping."],
    ["`await` pauses the entire browser tab.", "It pauses *only* that `async` function and yields control back to the event loop."],
    ["`async` functions start running asynchronously from line 1.", "They run **synchronously** up to the very first `await`."],
    ["Only one microtask runs per loop turn.", "**All** waiting microtasks (including newly added ones) drain before one task runs."],
    ["`await Promise.resolve()` lets the browser repaint.", "Microtasks block painting; yield to a task (`setTimeout` / `scheduler.yield()`) instead."],
    ["`setInterval(fn, 1000)` is an exact clock.", "Blocked threads and background-tab throttling delay timers — always measure real time with `performance.now()`."]
  ],
  mistakes: [
    "Saying 'tasks and microtasks run at the same time' — everything on the main thread is sequential.",
    "Building stopwatches by counting `setInterval` ticks instead of comparing timestamps.",
    "Writing recursive microtasks that silently starve rendering.",
    "Forgetting lines *before* the first `await` execute synchronously."
  ],
  say: "JavaScript runs one thing at a time on a single main thread. Synchronous code runs on the call stack until it finishes, while slow work like timers and network calls is handled by the browser host and queued back when ready. Each time the stack empties, the event loop drains the entire microtask queue — promises, post-await continuations and queueMicrotask — optionally runs requestAnimationFrame and paints, and then executes one task like setTimeout or a click. So promises always beat zero-delay timers, and long synchronous work or runaway microtasks freeze the page.",
  follow: [
    "In real pages this maps straight to responsiveness and INP: tasks over 50 ms delay clicks and typing. I inspect them in the Performance panel, cut unnecessary work first, yield to a real task with scheduler.yield or setTimeout instead of Promise.resolve so painting fits in, or move heavy CPU work to a Web Worker.",
    ["Where does `requestAnimationFrame` fit?", "Just before the browser paints the next frame (~60 Hz), making it ideal for visual updates and bad for heavy math."],
    ["How does Node.js differ?", "Node uses libuv phases (timers, poll, check/`setImmediate`), and `process.nextTick` drains before promise microtasks."],
    ["Why can microtasks starve the UI?", "Because the loop drains *every* microtask — including new ones queued during draining — before it ever paints or runs a click task."],
    ["Why does `setTimeout(fn, 0)` not guarantee 0 ms?", "It waits for the stack, all microtasks, earlier tasks, and browser timer clamping (≥4 ms for nested timers, ≥1000 ms in background tabs)."]
  ],
  check: [
    ["Which runs first: `Promise.resolve().then(...)` or `setTimeout(..., 0)`?", "The promise callback (microtasks drain completely before the next task)."],
    ["Does an `async` function run line 1 synchronously or asynchronously?", "Synchronously — it pauses only when it hits its first `await`."]
  ],
  quiz: [
    ["How many tasks run per event-loop turn vs how many microtasks?", "**One** task; **all** microtasks."],
    ["Can `await Promise.resolve()` unblock rendering inside a long loop?", "No — microtasks drain before paint. Yield via `scheduler.yield()` or `setTimeout`."],
    ["What duration counts as a 'long task'?", "Over `50 ms`."],
    ["Why does `setTimeout(fn, 0)` drift in a stopwatch?", "Main-thread blocking, event queueing and background tab throttling delay callbacks — compare timestamps instead."]
  ],
  keys: [
    "Single main thread: **Stack → ALL microtasks → optional rAF/paint → ONE task**.",
    "Promises/`await`/queueMicrotask = microtasks; `setTimeout`/clicks = tasks.",
    "`async` functions run synchronously up to the first `await`.",
    "Long tasks (> 50 ms) and infinite microtask loops freeze clicks and paint."
  ],
  moreKeys: [
    "Yield with `scheduler.yield()` / `setTimeout` (never `Promise.resolve()`), or use a Web Worker.",
    "Measure elapsed time via `performance.now()` / `Date.now()`, not timer tick counts."
  ],
  rule: "Never keep the main thread busy for long — every click, keystroke and paint is waiting right behind you.",
  portal: {
    good: [
      "Order: current sync stack → **all** microtasks → optional rAF/paint → **one** task.",
      "Promises/`await` continuations beat `setTimeout(0)`; `async` runs sync until its first `await`.",
      "Break up tasks > 50 ms with `scheduler.yield()`/`setTimeout` or move CPU work to a Web Worker."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "performance", "event-loop", "microtasks"],
      src: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D'); // A D C B"
    }
  }
});
