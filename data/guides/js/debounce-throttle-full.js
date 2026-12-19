registerGuide("debounce-throttle-full", {
  id: "debounce-throttle-full",
  track: "js",
  order: 13,
  level: "Medium",
  title: "Implement debounce and throttle, with cancel, flush and leading/trailing options",
  concepts: ["javascript", "debounce", "throttle", "closures"],
  goal: "You will be able to write production-grade `debounce` and `throttle` from memory — preserving `this` and latest arguments, supporting `leading`/`trailing` execution, and exposing `.cancel()`, `.flush()` and `.pending()` methods cleanly. The running example is a search box (debounce) and a scroll handler (throttle).",
  expects: "Easy rounds ask for 5-line debounce. Medium rounds ask for **both debounce and throttle** plus **leading/trailing options**, **`cancel()`** (crucial on React unmount!), **`flush()`** (save draft on blur!), and forwarding **`this` and latest arguments**.",
  ask: [
    "What is the difference between debounce and throttle, and when do you use each?",
    "Implement `debounce(fn, wait, { leading, trailing })` with `cancel()` and `flush()`.",
    "Implement `throttle(fn, wait, { leading, trailing })` with `cancel()`.",
    "Why are `cancel()` and `flush()` essential in real React/browser UIs?"
  ],
  words: [
    ["Debounce", "Delays invoking `fn` until events stop arriving for `wait` ms (resets timer on every call)."],
    ["Throttle", "Limits `fn` to run at most once per `wait` ms window while events keep streaming."],
    ["Leading edge", "Firing on the **very first** event of a burst immediately (e.g. button double-click guard)."],
    ["Trailing edge", "Firing **after** the quiet period / end of the window with the latest arguments (e.g. search typing)."],
    ["`cancel()`", "Clears any pending timer and drops stored args — prevents firing after unmount or route change."],
    ["`flush()`", "Immediately runs any pending trailing call right now (e.g. save an autosave draft on page blur)."],
    ["Closure", "Holds `timer`, `lastArgs`, `lastThis` and `lastInvokeTime` across every invocation."],
    ["`fn.apply(this, args)`", "Preserves the caller's `this` context and argument list when invoking `fn`."],
    ["Burst of events", "A rapid cluster of triggers such as typing `'shoes'`, resizing a window or scrolling."],
    ["Starvation", "If a pure trailing debounce never sees a pause (constant typing), it never fires without a `maxWait` or throttle."],
    ["Latest-argument win", "When multiple calls collapse into one trailing run, the *most recent* arguments are forwarded."],
    ["Cleanup / unmount", "Cancelling timers in React `useEffect` cleanup so stale callbacks never touch unmounted state."]
  ],
  like: [
    "A lift door vs a turnstile gate",
    "Both manage bursts of people — in opposite ways.",
    [
      ["Debounce (trailing)", "is a **lift door**: every new person entering resets the closing countdown; it closes only after everyone pauses."],
      ["Debounce (leading)", "is an **automatic barrier that opens right away** for person #1 and ignores bumps until traffic stops."],
      ["Throttle", "is a **subway turnstile**: lets at most **one** person through every `wait` milliseconds during a rush."],
      ["`cancel()`", "is unplugging the timer when leaving the building."],
      ["`flush()`", "is pressing 'Close Doors Now' on an autosave draft when switching tabs."]
    ]
  ],
  flow: [
    "Event fires → save `lastThis` & `lastArgs`",
    "Debounce: reset timer every call",
    "Throttle: run at most once per `wait`",
    "Edge control: `leading` &/or `trailing`",
    "Expose `.cancel()` & `.flush()`"
  ],
  who: ["latest wins", "quiet period", "steady rate", "options", "React safety"],
  read: "Think of **`flush()`** as 'don't lose the user's last keystroke when they close the tab' and **`cancel()`** as 'don't fire after the component unmounts'.",
  explain: [
    "**Debounce** waits for *silence*: every call cancels the previous timer and starts a fresh countdown. Great for search boxes, resize end and autosave drafts. **Throttle** enforces a *maximum steady pace*: once per `wait` ms while activity continues. Great for scroll progress, mousemove and analytics ticks.",
    "Both support **leading** (immediate first call) and **trailing** (final call with latest args) edges. Remember the subtle edge case: if *only one* call happens with both `leading: true` and `trailing: true`, a good implementation invokes on the leading edge and skips the redundant trailing duplicate!",
    "Production helpers always return methods **`cancel()`** (to prevent post-unmount memory/state errors) and **`flush()`** (to run pending autosaves immediately on `blur` or `visibilitychange`) — and forward **`this`** via `fn.apply(lastThis, lastArgs)`."
  ],
  steps: [
    [
      "Pick debounce vs throttle first",
      "Ask: do I care about the *end of the burst* (debounce), or *regular updates during the burst* (throttle)?",
      "Never block typing itself — only debounce the *network request* or expensive filter."
    ],
    [
      "Save `lastThis` and `lastArgs` on every call",
      "Return a regular `function (...args)` (not an arrow function!) and capture `lastThis = this; lastArgs = args;`.",
      "Guarantees trailing calls receive the exact latest arguments and caller `this`."
    ],
    [
      "Wire `leading` and `trailing` cleanly in debounce",
      "When no timer is active (`!timer`), call immediately if `leading` is true; otherwise mark `shouldTrail = true`. Always restart the cooldown timer. When the timer expires, fire trailing only if `trailing && shouldTrail` (preventing a double call from a single click!).",
      "That `shouldTrail` flag handles single-call `leading: true, trailing: true` cleanly with zero duplicate invocations."
    ],
    [
      "Implement `cancel()` and `flush()`",
      "`cancel()` runs `clearTimeout(timer); timer = null; lastArgs = lastThis = null; shouldTrail = false;`. `flush()` fires `invoke()` immediately if `timer && shouldTrail`, then clears the timer.",
      "`cancel()` belongs in every React `useEffect` cleanup; `flush()` belongs on `onBlur` for drafts."
    ],
    [
      "Implement `throttle(fn, wait, { leading, trailing })`",
      "Track `lastCallTime` and a trailing `timer`. Compute `remaining = wait - (now - lastCallTime)`. If `remaining <= 0` (and leading allowed, or cooldown already passed), invoke immediately; else if `trailing && !timer`, schedule one timer for `remaining` ms.",
      "Guarantees steady execution without firing more than once per window and always delivering the final scroll position if `trailing: true`."
    ],
    [
      "Watch React creation traps",
      "Never write `const onChange = debounce(fetchResults, 300)` inline inside a React render — every re-render creates a brand-new timer! Memoise once via `useMemo`/`useRef` and call `.cancel()` in `useEffect` cleanup.",
      "Also remember debounce cuts request *count*, **not** out-of-order responses — still cancel/ignore stale fetches with `AbortController`!"
    ]
  ],
  detail: {
    gives: "Production-grade `debounce` and `throttle` cut wasted work dramatically, preserve `this`/latest args, avoid duplicate single-call fires and clean up safely on unmount.",
    not: "Debouncing does **not** guarantee API responses arrive in order — pair search debouncing with `AbortController`.",
    cards: {
      3: {
        rows: [
          ["leading: false, trailing: true", "Classic debounce", "Waits for quiet, runs once with latest args."],
          ["leading: true, trailing: false", "Double-click guard", "Runs instantly, ignores burst until quiet."],
          ["leading: true, trailing: true", "Responsive + final", "Runs first call now, final call after quiet (1 call = 1 run)."]
        ],
        read: "Default `{ leading: false, trailing: true }` matches most search inputs and resize handlers."
      }
    }
  },
  tables: [
    {
      at: 1,
      title: "Debounce vs Throttle",
      head: ["Use case", "Best choice", "Options"],
      rows: [
        ["Search autocomplete typing", "Debounce", "`leading: false, trailing: true`, ~250–300 ms"],
        ["Prevent double-click Submit", "Debounce", "`leading: true, trailing: false`, ~500 ms"],
        ["Autosave draft while typing", "Debounce + `flush()` on blur", "or add `maxWait` so continuous typing still saves"],
        ["Scroll progress bar / analytics", "Throttle", "`leading: true, trailing: true`, ~100–200 ms"],
        ["Window resize layout work", "Debounce / Throttle", "Depends whether live preview is needed"]
      ],
      note: "For visual scroll/resize animations, prefer `requestAnimationFrame` throttling (~16 ms) over arbitrary `setTimeout`."
    }
  ],
  more: {
    3: {
      trade: "If a single call triggers *both* `leading` and `trailing`, your button click runs twice — the `shouldTrail` guard prevents that classic interview bug."
    },
    6: {
      trade: "In React, debouncing a *value* (`useDebouncedValue`) is often cleaner than debouncing a callback because it avoids stale-closure bugs automatically."
    }
  },
  staff: [
    "Always remind interviewers that **rate limiting ≠ race-condition safety**: a debounced search sending `'sh'` at t=300 and `'shoes'` at t=600 can still receive `'sh'` *after* `'shoes'`. Combine debounce with `AbortController` or a request sequence ID.",
    "For continuous typing in long documents (autosave), pure trailing debounce **starves** — it never saves until the user stops. Add a `maxWait` option (or use throttle) and call `.flush()` on `blur` / `visibilitychange`.",
    "When implementing `throttle`, watch **clock jumps** (`now < lastCallTime`) or negative remaining delays — clamp `remaining` and test with fake timers (`vi.useFakeTimers()`).",
    "Never let every team hand-roll five subtly broken copies of `debounce` — ship one thoroughly tested helper with `cancel`, `flush` and `leading`/`trailing`."
  ],
  deeper: {
    titles: [
      "Debounce doesn't solve out-of-order replies",
      "Prevent starvation with `maxWait` & `flush()`",
      "Test cleanly with fake timers",
      "One shared, tested utility"
    ],
    next: ["debounce", "closures", "this-rules"]
  },
  practice: {
    title: "Testing debounce & throttle properly",
    after: 0,
    points: [
      ["Test single call with leading+trailing", "Assert `fn` runs **once**, not twice."],
      ["Test `cancel()` and `flush()`", "Cancel drops pending run; flush runs immediately with latest args."],
      ["Test `this` forwarding", "Call `obj.debounced(1, 2)` and assert `this === obj`."]
    ]
  },
  senior: {
    layers: {
      title: "Common debounce/throttle bugs",
      head: ["Bug", "Symptom", "Fix"],
      rows: [
        ["Created inline in React render", "Every keystroke fires a separate request", "Keep one instance (`useRef`/`useMemo`) + cancel"],
        ["Double fire on single call", "`leading: true, trailing: true` runs twice", "Track `shouldTrail` only on subsequent calls"],
        ["Lost `this` on object method", "Method throws reading `this.x`", "Use regular `function(...args)` + `fn.apply`"],
        ["Fires after unmount", "State update / DOM error after navigation", "Call `.cancel()` in cleanup"],
        ["Draft loses final words on tab close", "Pending trailing timer dropped", "Call `.flush()` on `blur` / `pagehide`"]
      ],
      note: "Testing `1` call vs `3` rapid calls with `{ leading: true, trailing: true }` immediately catches 90% of buggy implementations."
    },
    groups: [
      [
        "Clean React pattern",
        [
          ["Prefer `cancel()` in `useEffect`", "`useEffect(() => () => debounced.cancel(), [debounced]);` ensures timers never leak past unmount."]
        ]
      ]
    ],
    measure: [
      "**Fake-timer unit tests:** `vi.useFakeTimers()` + `vi.advanceTimersByTime(wait)` for deterministic, instant tests."
    ],
    code: {
      lang: "javascript",
      src: "function debounce(fn, wait, { leading = false, trailing = true } = {}) {\n  let timer = null, lastArgs, lastThis, shouldTrail = false;\n  const invoke = () => { const a = lastArgs, t = lastThis; lastArgs = lastThis = null; shouldTrail = false; return fn.apply(t, a); };\n  const reset = () => { clearTimeout(timer); timer = null; lastArgs = lastThis = null; shouldTrail = false; };\n  function debounced(...args) {\n    lastArgs = args; lastThis = this;\n    const callNow = leading && !timer;\n    if (timer) { clearTimeout(timer); shouldTrail = true; } else if (!leading) { shouldTrail = true; }\n    timer = setTimeout(() => { timer = null; if (trailing && shouldTrail) invoke(); }, wait);\n    if (callNow) return invoke();\n  }\n  debounced.cancel = reset;\n  debounced.flush = () => { if (timer && shouldTrail) { clearTimeout(timer); timer = null; return invoke(); } };\n  return debounced;\n}\nconsole.log(typeof debounce(() => {}, 100).cancel, typeof debounce(() => {}, 100).flush);",
      see: "`function function` — clean API exposing `.cancel()` and `.flush()`."
    },
    add: "Senior engineers handle `leading`/`trailing` without double-firing a single call, preserve `this` and latest args, expose `.cancel()` and `.flush()`, test deterministically with fake timers, and pair debouncing with `AbortController` to stop stale responses."
  },
  sources: [
    ["CSS-Tricks: Debouncing and Throttling Explained", "https://css-tricks.com/debouncing-throttling-explained-examples/"],
    ["MDN: `Function.prototype.apply()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply"],
    ["Vitest Docs: Fake Timers", "https://vitest.dev/guide/mocking.html#timers"]
  ],
  code: `function debounce(fn, wait, { leading = false, trailing = true } = {}) {
  let timer = null, lastArgs = null, lastThis = null, shouldTrail = false;

  const invoke = () => {
    const args = lastArgs, ctx = lastThis;
    lastArgs = lastThis = null;
    shouldTrail = false;
    return fn.apply(ctx, args);
  };

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    const callNow = leading && !timer;

    if (timer) {
      clearTimeout(timer);
      shouldTrail = true;
    } else if (!leading) {
      shouldTrail = true;
    }

    timer = setTimeout(() => {
      timer = null;
      if (trailing && shouldTrail) invoke();
    }, wait);

    if (callNow) return invoke();
  }

  debounced.cancel = () => {
    clearTimeout(timer);
    timer = lastArgs = lastThis = null;
    shouldTrail = false;
  };
  debounced.flush = () => {
    if (timer && shouldTrail) {
      clearTimeout(timer);
      timer = null;
      return invoke();
    }
  };
  debounced.pending = () => timer !== null && shouldTrail;
  return debounced;
}`,
  walk: [
    "Returns a regular `function (...args)` so `this` is captured dynamically and forwarded via `fn.apply(ctx, args)`.",
    "`shouldTrail` prevents a single call with `{ leading: true, trailing: true }` from firing *twice*.",
    "`.cancel()` clears the pending timer and drops references (no leaks after unmount).",
    "`.flush()` immediately invokes pending trailing work and clears the timer (great for autosave on blur)."
  ],
  blocks: {
    main: ["javascript", "debounce with leading, trailing, cancel, flush & pending"],
    intro: "Study the full `debounce` implementation first, then inspect the matching `throttle` with `leading`/`trailing` and `cancel`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "throttle with leading, trailing and cancel",
        src: "function throttle(fn, wait, { leading = true, trailing = true } = {}) {\n  let timer = null, lastTime = 0, lastArgs = null, lastThis = null;\n\n  const invoke = () => {\n    lastTime = Date.now();\n    const args = lastArgs, ctx = lastThis;\n    lastArgs = lastThis = null;\n    return fn.apply(ctx, args);\n  };\n\n  function throttled(...args) {\n    const now = Date.now();\n    if (!lastTime && !leading) lastTime = now;\n    const remaining = wait - (now - lastTime);\n    lastArgs = args; lastThis = this;\n\n    if (remaining <= 0 || remaining > wait) {\n      if (timer) { clearTimeout(timer); timer = null; }\n      return invoke();\n    }\n    if (!timer && trailing) {\n      timer = setTimeout(() => {\n        timer = null;\n        lastTime = leading ? Date.now() : 0;\n        if (lastArgs) invoke();\n      }, remaining);\n    }\n  }\n\n  throttled.cancel = () => {\n    clearTimeout(timer); timer = null; lastTime = 0; lastArgs = lastThis = null;\n  };\n  return throttled;\n}\nconsole.log(typeof throttle(() => {}, 100).cancel);",
        out: "function",
        notes: [
          "`remaining > wait` guards against backward system-clock adjustments.",
          "Resetting `lastTime = leading ? Date.now() : 0` cleanly handles the next burst after silence."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Strategy", options: ["Debounce (trailing)", "Debounce (leading)", "Throttle (leading + trailing)"] },
      { id: "burst", label: "Burst of 10 events every (ms)", min: 50, max: 400, step: 50, value: 100 },
      { id: "wait", label: "Wait window (ms)", min: 100, max: 500, step: 50, value: 250 }
    ],
    run: v => {
      const total = (10 - 1) * v.burst;
      if (v.mode === "Debounce (trailing)") {
        const fires = v.burst >= v.wait ? 10 : 1;
        return `Total burst: ${total} ms. Fires <b>${fires} time${fires === 1 ? "" : "s"}</b>${fires === 1 ? ` at ~${total + v.wait} ms (after quiet).` : " (gap ≥ wait so every event fires!)."}`;
      }
      if (v.mode === "Debounce (leading)") {
        const fires = v.burst >= v.wait ? 10 : 1;
        return `Total burst: ${total} ms. Fires <b>${fires} time${fires === 1 ? "" : "s"}</b>${fires === 1 ? " at 0 ms immediately, ignoring the rest until quiet." : " (gap ≥ wait)."}`;
      }
      const fires = Math.max(1, Math.floor(total / v.wait) + 1);
      return `Total burst: ${total} ms. Throttle fires roughly <b>${fires} time${fires === 1 ? "" : "s"}</b> at a steady ~${v.wait} ms cadence (plus final trailing if needed).`;
    }
  },
  exercises: [
    [
      "Prevent double-firing single call",
      "With `{ leading: true, trailing: true }`, user clicks once at t=0. How many times must `fn` run?",
      "One call = leading fires, trailing skipped.",
      "**Once** (at t=0). Only a *second* call during the cooldown window sets `shouldTrail = true`."
    ],
    [
      "Fix a lost `this` bug",
      "Why does `obj.save = debounce(function() { console.log(this.id); }, 100); obj.save();` log `undefined` if `debounced` is an arrow function?",
      "Arrow functions ignore the caller's `this`.",
      "Make `debounced` a regular `function (...args)`, save `lastThis = this`, and call `fn.apply(lastThis, lastArgs)`."
    ],
    [
      "Handle autosave on tab hide",
      "User types a draft and immediately switches tabs before the 2-second debounce ends. Which method saves it?",
      "Cancel vs flush.",
      "Call `debouncedSave.flush()` inside `visibilitychange` / `blur`."
    ]
  ],
  myths: [
    ["Debouncing a search box eliminates stale out-of-order responses.", "It only reduces request count; still cancel/ignore stale replies with `AbortController`."],
    ["Creating `debounce(fn, 300)` inside a React component body works fine.", "Every render builds a fresh timer, cancelling nothing — memoise once and call `.cancel()` on unmount."],
    ["`leading: true, trailing: true` should fire twice for a single call.", "Good implementations skip the trailing edge when only one call happened."],
    ["Throttle and debounce are interchangeable.", "Debounce waits for quiet; throttle keeps firing at a steady rate during continuous activity."],
    ["`flush()` clears the timer and discards pending args.", "`cancel()` discards; `flush()` runs pending trailing work immediately."]
  ],
  mistakes: [
    "Writing `debounced` as an arrow function and losing `this`.",
    "Forgetting `.cancel()` cleanup when components unmount.",
    "Not testing single-call behaviour with `{ leading: true, trailing: true }`.",
    "Skipping fake timers in unit tests (causing slow, flaky tests)."
  ],
  say: "Debounce waits for quiet — resetting its timer on every call — which fits search typing or double-click guards with leading true. Throttle fires at most once per window during ongoing events, fitting scroll or resize tracking. In production both should preserve caller this and latest arguments via apply, expose cancel for unmount cleanup and flush to save pending drafts immediately, and guard single calls with leading and trailing enabled so they don't fire twice.",
  follow: [
    "I always remind teams that debouncing reduces request volume without solving response ordering — search still needs AbortController or sequence IDs. In React I keep a single debounced instance or use a debounced value, cancel on unmount, and test all edge cases deterministically with fake timers.",
    ["Difference between `cancel()` and `flush()`?", "`cancel()` clears the timer and drops pending work; `flush()` runs pending trailing work right away and clears the timer."],
    ["Why do you need `shouldTrail` when both `leading` and `trailing` are true?", "So a single isolated call fires once on the leading edge instead of redundantly firing again after the timer ends."],
    ["How do you prevent a pure debounce from starving during nonstop typing?", "Add a `maxWait` option (or use throttle) and call `.flush()` on blur/visibilitychange."],
    ["How do you test debounce deterministically?", "Use fake timers (`vi.useFakeTimers()` / `vi.advanceTimersByTime(wait)`)."]
  ],
  check: [
    ["Which waits for silence: debounce or throttle?", "Debounce."],
    ["What does `.flush()` do?", "Runs pending trailing work immediately and clears the timer."]
  ],
  quiz: [
    ["Which option guards a button against accidental double-clicks?", "Debounce with `{ leading: true, trailing: false }`."],
    ["Why must `debounced` use `function(...args)` instead of an arrow function?", "So `this` can be captured from the call site and forwarded via `fn.apply(this, args)`."],
    ["Does debounce guarantee responses arrive in order?", "No — still pair with `AbortController` or a request ID."],
    ["What should happen inside React cleanup for a debounced callback?", "Call `debounced.cancel()`."]
  ],
  keys: [
    "Debounce waits for quiet; throttle fires at a steady max rate.",
    "Preserve `this` and latest args via `function(...args)` + `fn.apply`.",
    "Guard `leading + trailing` with `shouldTrail` so 1 call = 1 run.",
    "Expose `.cancel()` (unmount cleanup) and `.flush()` (save pending work now)."
  ],
  moreKeys: [
    "Still pair search debouncing with `AbortController` for response order.",
    "Test deterministically with fake timers."
  ],
  rule: "Choose end-of-burst (debounce) vs steady pace (throttle) — and never ship either without `cancel()` and `this` forwarding.",
  portal: {
    good: [
      "Debounce resets on every call (waits for quiet); throttle fires at most once per window.",
      "Capture `lastThis`/`lastArgs`, guard `leading + trailing` against single-call double fire.",
      "Expose `.cancel()` (unmount) and `.flush()` (immediate save), and pair search with `AbortController`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "debounce", "throttle", "closures"],
      src: "function debounce(fn, ms) {\n  let t; return function(...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); };\n}"
    }
  }
});
