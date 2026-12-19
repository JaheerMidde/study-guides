registerGuide("debounce", {
  id: "debounce",
  track: "vanilla",
  order: 1,
  level: "Easy",
  title: "Implement debounce",
  concepts: ["async", "performance", "closures"],
  goal: "You will be able to write **debounce from memory** — first the clean 6-line core, then **leading/trailing**, **`cancel()`**, **`flush()`** and **`maxWait`** — while explaining closures, `this` binding, memory cleanup and why debounce alone does not fix out-of-order network responses.",
  expects: "Interviewers ask you to implement basic `debounce(fn, wait)` in 3–5 minutes, then immediately probe follow-ups: preserving `this`, adding `cancel()` / `flush()`, leading-edge execution (preventing double-clicks), and pairing debounce with `AbortController` in search.",
  ask: [
    "Write a `debounce(fn, wait)` function from scratch without looking anything up.",
    "How is debounce different from throttle?",
    "How do you preserve `this` and arguments inside `setTimeout`?",
    "How would you add `cancel()`, `flush()`, and a `leading` option?"
  ],
  words: [
    ["Debounce", "Waits until events stop arriving for `wait` ms, then runs the function **once** with the latest arguments."],
    ["Throttle", "Runs at most **once per time window** while events keep firing continuously (steady updates on scroll/resize)."],
    ["Closure", "A function remembering variables from the outer scope where it was created — how every call shares the same `timer` id."],
    ["Timer (`setTimeout`)", "Browser/Node API scheduling a callback after at least `wait` ms and returning an id you can pass to `clearTimeout`."],
    ["`clearTimeout(id)`", "Cancels a pending timer before it runs; harmless when `id` is `null` or `undefined`."],
    ["Higher-order function", "A function that takes a function as input and/or returns a wrapped function (like `debounce(fn, 300)`)."],
    ["Trailing edge", "Default debounce mode: runs **after** the quiet period finishes, with the **last** call's arguments."],
    ["Leading edge", "Runs **immediately** on the very first call, then ignores subsequent calls until `wait` ms of silence."],
    ["`cancel()`", "Method attached to the debounced function clearing any pending timer (essential on component unmount)."],
    ["`flush()`", "Immediately executes a pending trailing call right now (great for saving a draft on `blur` or `beforeunload`)."],
    ["`maxWait`", "Safety cap ensuring a continuously firing event (non-stop typing/resizing) still runs periodically instead of starving forever."],
    ["Race condition", "When two network replies finish out of order — debounce cuts request count, **not** response ordering!"]
  ],
  like: [
    "A lift (elevator) door",
    "This makes debounce vs throttle click forever in five seconds.",
    [
      ["Each event (keystroke)", "Another person stepping into the lift."],
      ["`clearTimeout(timer)`", "The door sensor resetting its countdown every time someone walks in."],
      ["Trailing debounce firing", "Silence long enough — the door finally closes and the lift leaves **once** with everyone inside."],
      ["`maxWait`", "A tired lift attendant saying *'okay, it's been 5 seconds — closing now!'* even if people keep wandering in."]
    ]
  ],
  flow: [
    "Event arrives with `(this, ...args)`",
    "Save `lastThis` & `lastArgs` in closure",
    "`clearTimeout(timer)` cancels previous plan",
    "Schedule fresh `setTimeout` for `wait` ms",
    "Silence reached? Run `fn.apply(lastThis, lastArgs)`"
  ],
  who: ["closure `timer`", "`clearTimeout`", "`apply(this, args)`", "`cancel` / `flush`", "no race fix"],
  read: "Events that arrive faster than `wait` keep resetting the countdown — **only silence** (or `flush()` / `maxWait`) lets the function run.",
  explain: [
    "A search box fires an event on every single keystroke. Typing `'wireless headphones'` fires **19 API requests** when you only cared about the final string! **Debounce** wraps your function in a closure holding one shared `timer` id. Every time the wrapper is called, it calls `clearTimeout(timer)` to cancel the previous countdown and schedules a fresh `setTimeout` for `wait` ms later.",
    "Two subtle details separate a beginner solution from a rock-solid interview solution: (1) **keeping `this` and arguments** (return a regular `function (...args)`, *not* an arrow function, and invoke `fn.apply(this, args)` inside the arrow callback passed to `setTimeout`); (2) **adding `cancel()` and `flush()`** so React/SPA views can cancel pending timers on unmount (avoiding memory leaks or stale updates) and flush unsaved drafts on `blur`.",
    "Finally, remember what debounce does **not** solve: if typing pauses at `300 ms` (`'ip'`) and again at `650 ms` (`'iphone'`), **two** requests are in flight at the same time — and the slower `'ip'` reply can still arrive last and overwrite `'iphone'`! Always pair debounced search with `AbortController` or a request sequence id."
  ],
  steps: [
    [
      "Create shared closure state",
      "Declare `let timer = null, lastArgs = null, lastThis = null;` inside `debounce(fn, wait)` — *outside* the returned function.",
      "Every call to the returned wrapper reads and updates this exact same `timer` so calls can cancel each other."
    ],
    [
      "Return a normal function (preserve `this`)",
      "Return `function debounced(...args) { ... }`, NOT an arrow function.",
      "Arrow functions lock `this` lexically; a normal function captures the caller's `this` (e.g. an object method or DOM element)."
    ],
    [
      "Cancel the previous timer on every call",
      "Store `lastArgs = args; lastThis = this;` and call `clearTimeout(timer);` immediately.",
      "Calling `clearTimeout(null)` is safe and a no-op on the very first call."
    ],
    [
      "Schedule a fresh trailing timer",
      "Set `timer = setTimeout(() => { timer = null; fn.apply(lastThis, lastArgs); lastArgs = lastThis = null; }, wait);`.",
      "Clearing `lastArgs`/`lastThis` avoids accidentally retaining large objects in memory after execution."
    ],
    [
      "Attach `cancel()` and `flush()`",
      "`cancel()` clears the timer and nulls saved args/context. `flush()` invokes the pending call immediately if `timer !== null`.",
      "Prevents unmount leaks (`cancel`) and lost final keystrokes on tab close/blur (`flush`)."
    ],
    [
      "Handle optional `leading` edge (double-click guard)",
      "With `{ leading: true }`, run immediately when `timer === null`, then still schedule the cooldown timer so rapid repeat clicks are ignored until silence returns.",
      "Great for 'Submit Payment' buttons where waiting 300 ms on the first click feels sluggish."
    ]
  ],
  detail: {
    gives: "Dramatically fewer expensive calls, always invoked with the latest arguments and preserved `this`.",
    not: "Debounce does **not** prevent out-of-order HTTP responses, and a plain debounce **never fires** if events never pause (add `maxWait` or use throttle)."
  },
  tables: [
    {
      at: 3,
      title: "Debounce vs Throttle quick pick",
      head: ["Situation", "Use", "Why"],
      rows: [
        ["Search autocomplete while typing", "**Debounce** (200–300 ms)", "Only the final paused text matters"],
        ["Auto-saving a draft note", "**Debounce** (+ `maxWait` + `flush`)", "Save on pause, never lose typing forever"],
        ["Window `resize` layout recalculation", "**Debounce** (150–250 ms)", "Re-measure once dragging stops"],
        ["Scroll progress bar / parallax", "**Throttle** (~16–100 ms)", "Needs regular updates *during* movement"],
        ["Preventing double-click form submit", "**Leading debounce**", "First click acts instantly, repeats blocked"]
      ],
      note: "Ask one question: **do I care about progress along the way (throttle) or only the quiet end (debounce)?**"
    }
  ],
  more: {
    3: {
      how: "Test core debounce with `node` or browser DevTools Console:",
      lang: "js",
      code: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}\nconst calls = [];\nconst save = debounce(v => calls.push(v), 50);\nconst obj = { tag: 'ok', run: save };\nobj.run('a'); obj.run('ab'); obj.run('abc');\nconsole.log('Sync calls yet:', calls.length);",
      out: "Sync calls yet: 0",
      see: "Zero calls fire synchronously — only `'abc'` will fire 50 ms after the last call!"
    },
    5: {
      how: "Verify `flush()` and `cancel()` synchronously (no waiting needed):",
      lang: "js",
      code: "function debounce(fn, wait) {\n  let timer = null, lastArgs = null, lastThis = null;\n  const invoke = () => {\n    const args = lastArgs, ctx = lastThis;\n    timer = lastArgs = lastThis = null;\n    return fn.apply(ctx, args);\n  };\n  function debounced(...args) {\n    lastArgs = args; lastThis = this;\n    clearTimeout(timer);\n    timer = setTimeout(invoke, wait);\n  }\n  debounced.cancel = () => { clearTimeout(timer); timer = lastArgs = lastThis = null; };\n  debounced.flush = () => (timer !== null ? invoke() : undefined);\n  return debounced;\n}\nconst log = [];\nconst d = debounce(x => log.push(x), 5000);\nd('first'); d('second');\nd.flush();\nd('third');\nd.cancel();\nconsole.log(log);",
      out: "[ 'second' ]",
      see: "`flush()` ran `'second'` immediately; `cancel()` dropped `'third'` completely!"
    }
  },
  staff: [
    "**Debounce cuts volume, NOT ordering.** Pair debounced search inputs with `AbortController` (or a monotonic request id) so a slow earlier reply never overwrites a newer one.",
    "In **React**, never call `debounce(fn, 300)` inline during render — it creates a brand-new closure/timer on every keystroke! Memoize once (or use a ref-backed wrapper) and call `.cancel()` in `useEffect` cleanup.",
    "Always **clear `lastArgs`/`lastThis`** after invoking or cancelling — otherwise a debounced handler holding a detached DOM node or big payload leaks memory until the next call.",
    "For production auto-save, combine `debounce` with **`maxWait`** AND **`flush()` on `visibilitychange` / `blur`** so heavy typists never lose their last edit."
  ],
  deeper: {
    titles: [
      "Leading + trailing options without double-firing",
      "Adding `maxWait` (starvation prevention)",
      "Pairing debounce with `AbortController` in search",
      "Memory-safe cleanup in React `useEffect`"
    ],
    next: ["throttle-leading-trailing", "event-loop", "autocomplete-build"]
  },
  practice: {
    title: "Using debounce cleanly in real apps",
    after: 1,
    points: [
      ["Never delay the input itself", "Keep typing instant; debounce only the expensive API call or filter."],
      ["Always expose `cancel()`", "Call it inside component unmount / route cleanup."],
      ["Test edge timings with fake timers", "Use `vi.useFakeTimers()` + `vi.advanceTimersByTime()` in Vitest — zero flaky sleeps!"]
    ]
  },
  senior: {
    layers: {
      title: "Production debounce contract",
      head: ["Capability", "Why it matters"],
      rows: [
        ["Shared closure `timer`", "Cancels earlier pending calls cleanly"],
        ["`function` + `.apply(this, args)`", "Preserves method receiver and latest args"],
        ["`cancel()`", "Prevents post-unmount execution & leaked closures"],
        ["`flush()`", "Saves final draft immediately on blur/submit"],
        ["`leading` / `trailing`", "Handles double-click prevention vs search pausing"],
        ["`lastArgs = lastThis = null`", "Prevents holding big payloads/DOM refs in memory"]
      ],
      note: "When calling with `{ leading: true, trailing: true }`, guard against firing **twice** if only 1 call arrived!"
    },
    groups: [
      [
        "Single-call leading+trailing pitfall",
        [
          ["Avoid duplicate fire", "Only run trailing when at least one *additional* call arrived during the cooldown window."]
        ]
      ]
    ],
    measure: [
      "**Metrics:** API requests per search session (before vs after) and aborted/stale response count."
    ],
    code: {
      lang: "js",
      src: "function makeDeb(fn, wait) {\n  let t = null, args = null;\n  const run = () => { const a = args; t = args = null; return fn(...a); };\n  const d = (...a) => { args = a; clearTimeout(t); t = setTimeout(run, wait); };\n  d.flush = () => t !== null ? run() : undefined;\n  return d;\n}\nconst out = []; const d = makeDeb(v => out.push(v), 500);\nd(1); d(2); d.flush(); console.log(out);",
      see: "`[ 2 ]` — `flush()` immediately runs only the latest pending argument and clears the timer."
    },
    add: "Senior engineers write clean `cancel()`/`flush()`, explain the **`this` preservation** and **memory-release** (`lastArgs = null`), catch the **single-call leading+trailing double-fire bug**, and state clearly that debounce does **not** solve out-of-order HTTP responses."
  },
  sources: [
    ["MDN: `setTimeout()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout"],
    ["MDN: `clearTimeout()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/clearTimeout"],
    ["MDN: `AbortController` (pairing with search)", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `function debounce(fn, wait, { leading = false, trailing = true } = {}) {
  let timer = null;
  let lastArgs = null;
  let lastThis = null;

  const invoke = () => {
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = lastThis = null;
    return fn.apply(ctx, args);
  };

  function debounced(...args) {
    const shouldCallNow = leading && timer === null;
    lastArgs = args;
    lastThis = this;

    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (trailing && lastArgs !== null) invoke();
      else lastArgs = lastThis = null;
    }, wait);

    if (shouldCallNow) return invoke();
  }

  debounced.cancel = () => {
    clearTimeout(timer);
    timer = lastArgs = lastThis = null;
  };

  debounced.flush = () => {
    if (timer === null || lastArgs === null) return;
    clearTimeout(timer);
    timer = null;
    return invoke();
  };

  return debounced;
}`,
  walk: [
    "`shouldCallNow = leading && timer === null` fires immediately only on the first call of a burst.",
    "`invoke()` copies `lastArgs`/`lastThis` and nulls them *before* calling `fn` (safe against re-entrant calls and memory retention!).",
    "Checking `trailing && lastArgs !== null` ensures a *single* call with `{ leading: true, trailing: true }` never fires **twice**!",
    "`cancel()` clears pending work on unmount; `flush()` forces pending trailing work immediately (e.g. on form blur)."
  ],
  blocks: {
    main: ["javascript", "Full debounce (leading, trailing, cancel, flush)"],
    intro: "Trace how `leading: true` handles a burst of 3 clicks versus a single click.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify single call does NOT double-fire",
        cont: true,
        src: "const log = [];\nconst d = debounce(x => log.push(x), 500, { leading: true, trailing: true });\nd('click-1'); // runs immediately, clears lastArgs\nd.flush();  // lastArgs is null -> does NOT fire a second time!\nconsole.log(log);",
        out: "[ 'click-1' ]",
        notes: [
          "Because `invoke()` cleared `lastArgs`, a lone click runs **once** — only a follow-up click during cooldown populates `lastArgs` for the trailing call!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "gap", label: "Time between keystrokes (ms)", min: 50, max: 600, step: 50, value: 150 },
      { id: "wait", label: "Debounce wait (ms)", min: 100, max: 600, step: 50, value: 300 }
    ],
    run: v => `Typing 10 characters sends <b>${v.gap < v.wait ? "1 request</b> instead of 10 (90% saved!)." : "10 requests</b> — each pause is ≥ wait, so every timer finishes."}`
  },
  exercises: [
    [
      "Trace the timers",
      "Wait is 300 ms (trailing only). Calls arrive at `0`, `100`, `200`, and `900 ms`. When does `fn` execute and with which calls?",
      "Each call restarts the 300 ms timer.",
      "Twice: at **`500 ms`** (for the `200 ms` call) and at **`1200 ms`** (for the `900 ms` call)."
    ],
    [
      "Spot the single-call leading bug",
      "With `{ leading: true, trailing: true }`, a naive implementation runs `fn` immediately AND again after `wait` ms on just 1 click. How did we stop it?",
      "Check what `invoke()` resets.",
      "`invoke()` sets `lastArgs = null` when firing on the leading edge, so the timer callback only fires trailing if a *second* call arrived."
    ],
    [
      "Continuous typing starvation",
      "Wait is 200 ms. A user types one key every 100 ms nonstop for 30 seconds. How many times does plain debounce run?",
      "Does silence ever happen?",
      "**Zero times!** Each key clears the prior timer. Fix with `maxWait` (or `throttle`)."
    ]
  ],
  myths: [
    ["Debounce and throttle are the same thing.", "Debounce waits for **quiet**; throttle runs **steadily** once per window during continuous activity."],
    ["Debouncing a search box guarantees results show in the right order.", "It cuts request count only — slow earlier replies can still arrive after newer ones. Pair with `AbortController`!"],
    ["Using an arrow function for the returned wrapper works everywhere.", "It loses the caller's dynamic `this` (breaks object methods & DOM handlers). Return a regular `function` and use `.apply(this, args)`."],
    ["`300 ms` is always the right delay.", "It's a starting point — tune by UX feel (150–250 ms search, 500–1000 ms auto-save)."],
    ["Creating `debounce(...)` inside a React component body is fine.", "Each re-render creates a **new timer** so previous calls are never cancelled!"]
  ],
  mistakes: [
    "Returning an arrow function and losing dynamic `this` binding.",
    "Double-firing on a single call when both `leading` and `trailing` are `true`.",
    "Forgetting to null `lastArgs` / `lastThis` after invoke/cancel (retaining memory).",
    "Forgetting to cancel the timer on component unmount."
  ],
  say: "Debounce delays a function until calls stop for a quiet period. I store the timer id, lastArgs and lastThis in a closure, return a regular function to preserve this, clear any previous timer, and schedule a new setTimeout invoking fn.apply. I attach cancel() to prevent leaks on unmount and flush() to commit pending drafts on blur. With leading and trailing enabled, clearing lastArgs inside invoke avoids double-firing on a single call. And for search inputs I always pair debounce with AbortController because debounce reduces request volume but does not guarantee response order.",
  follow: [
    "If events arrive forever without pausing, a plain debounce starves and never fires — adding a maxWait cap or switching to throttle guarantees periodic execution.",
    ["Difference between `leading` and `trailing` debounce?", "Leading runs immediately on the first call then cools down (great for double-click guards); trailing waits until silence ends (great for search)."],
    ["Why not debounce the input's `onChange` state update?", "That makes typing feel broken — update the input text immediately and debounce only the fetch/search side effect."],
    ["Why clear `lastArgs` and `lastThis` inside `invoke()`?", "Avoids holding stale references in memory AND prevents a single call from double-firing when `leading` and `trailing` are both `true`."],
    ["Does debounce fix stale search responses?", "No — two debounced requests can still finish out of order; pair with `AbortController` or a request id counter."]
  ],
  check: [
    ["Where does `debounce` store its `timer` id so every call shares it?", "Inside the outer closure (created once when `debounce(fn, wait)` runs)."],
    ["Why must the returned wrapper be a regular `function` instead of an arrow?", "To capture and forward the caller's dynamic `this` via `fn.apply(this, args)`."]
  ],
  quiz: [
    ["Wait is 200 ms, calls arrive every 100 ms forever. How often does plain debounce run?", "Never (starvation). Add `maxWait` or use throttle."],
    ["Which method prevents a debounced timer from firing after a React component unmounts?", "`debounced.cancel()`."],
    ["Which method immediately executes a pending draft save when an input blurs?", "`debounced.flush()`."],
    ["What must you pair with debounced search to avoid out-of-order results?", "`AbortController` (or ignoring stale request IDs)."]
  ],
  keys: [
    "Closure holds `timer`, `lastArgs`, `lastThis`; return regular `function` for `this`.",
    "Always expose **`cancel()`** (unmount cleanup) and **`flush()`** (immediate save).",
    "Null `lastArgs`/`lastThis` in `invoke()` to free memory and prevent single-call double-fire.",
    "Debounce cuts **volume**, not **order** — pair search with `AbortController`."
  ],
  moreKeys: [
    "Create the debounced function **once**, never inline inside a React render.",
    "Add `maxWait` (or use throttle) when continuous events must still run periodically."
  ],
  rule: "Wait for silence, preserve `this`, clean up on unmount, and cancel stale network replies too.",
  portal: {
    good: [
      "Closure `timer` + `clearTimeout` + `fn.apply(this, args)`, plus `cancel()` and `flush()`.",
      "Clear `lastArgs` inside `invoke()` to avoid double-fire on leading+trailing; pair search with `AbortController`."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "performance", "closures"],
      src: "function debounce(fn, wait) {\n  let t;\n  return function (...args) {\n    clearTimeout(t);\n    t = setTimeout(() => fn.apply(this, args), wait);\n  };\n}"
    }
  }
});
