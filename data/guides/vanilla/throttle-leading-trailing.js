registerGuide("throttle-leading-trailing", {
  id: "throttle-leading-trailing",
  track: "vanilla",
  order: 2,
  level: "Medium",
  title: "Throttle (leading / trailing, cancel)",
  concepts: ["async", "performance", "closures"],
  goal: "You will be able to write a **correct, Lodash-style `throttle(fn, wait, { leading, trailing })`** with **`cancel()`**, comparing the **timestamp approach** vs the **timer approach** vs the **hybrid approach** — and never losing the final scroll position!",
  expects: "Interviewers love `throttle` because naive implementations have two classic bugs: (1) timestamp-only drops the **final trailing update** (e.g. scroll settles at 100% yet UI stuck at 82%!), and (2) timer-only delays the **first call**. Explaining and coding the clean hybrid wins immediately.",
  ask: [
    "Implement `throttle(fn, wait)` with `leading`, `trailing`, and `cancel` options.",
    "Compare timestamp-only throttle vs timer-only throttle.",
    "Why is losing the final trailing event bad for a scroll or mousemove UI?",
    "How does `requestAnimationFrame` throttling differ from millisecond `throttle`?"
  ],
  words: [
    ["Throttle", "Guarantees a function runs at most **once every `wait` ms** while events keep firing nonstop."],
    ["Timestamp approach", "Compares `Date.now() - lastCall >= wait` — instant leading call, zero timer, **drops** the last trailing call!"],
    ["Timer approach", "Sets a `setTimeout` only when no timer is active — captures trailing call, **delays** the first leading call."],
    ["Hybrid throttle", "Combines `lastInvoke` timestamp + `remaining = wait - elapsed` timer — gets **instant leading AND guaranteed trailing**!"],
    ["`remaining` time", "`wait - (now - lastInvoke)` — exact ms left until the next allowed window opens."],
    ["`leading: true/false`", "Controls whether the very first call in a burst fires immediately (`true` by default)."],
    ["`trailing: true/false`", "Controls whether one final call fires with the latest arguments after the burst ends (`true` by default)."],
    ["`cancel()`", "Clears any pending trailing timer and resets `lastInvoke = 0` so the next burst starts fresh."],
    ["Clock jump (`remaining > wait`)", "Edge case when system clock moves backward; treat it as `remaining <= 0` so throttling never locks up!"],
    ["`requestAnimationFrame` (rAF)", "Browser-synced throttle (~16.6 ms at 60 Hz) ideal for visual animations/scroll transforms."],
    ["`Date.now()` vs `performance.now()`", "`performance.now()` is monotonic (immune to system clock jumps) and sub-millisecond precise."],
    ["Debounce vs throttle", "Debounce resets its wait forever on activity; throttle enforces a steady **ceiling** (`<= 1` call per `wait` ms)."]
  ],
  like: [
    "A metronome vs an elevator door",
    "Never confuse throttle and debounce again.",
    [
      ["Debounce (elevator door)", "Keeps restarting its timer — if people keep entering, the lift never moves!"],
      ["Throttle (metronome / turnstile)", "Lets **1 person through every `wait` ms** steadily, no matter how huge the crowd gets."],
      ["Trailing edge", "Making sure the **very last person** in line (final scroll coordinate!) still gets processed when the window finishes."]
    ]
  ],
  flow: [
    "Call arrives — compute `elapsed = now - lastInvoke`",
    "Calculate `remaining = wait - elapsed`",
    "Window ready (`remaining <= 0`)? Fire immediately!",
    "Else if `trailing` and no timer? Schedule timer for `remaining` ms",
    "On `cancel()`: clear timer, reset `lastInvoke` & saved args"
  ],
  who: ["`remaining` math", "leading + trailing", "no lost final", "`cancel()`", "rAF for visuals"],
  read: "Compute **`remaining = wait - (now - lastInvoke)`**: fire immediately if the window is open, otherwise schedule **one** trailing timer for the exact `remaining` ms.",
  explain: [
    "A **timestamp-only** throttle (`if (now - last >= wait) fn()`) is 4 lines long and fires immediately on call 1 — **but it drops the final trailing event!** If a user scrolls quickly from `0px` to `2000px`, the last call at `2000px` lands inside the cooldown window and your sticky header stays stuck at `1650px` forever.",
    "A **timer-only** throttle (`if (!timer) timer = setTimeout(...)`) delivers the trailing call, **but delays the very first call** by `wait` ms (sluggish feel on first interaction).",
    "The **production hybrid throttle** tracks `lastInvoke` (initialize `0`, or `now` if `leading: false`), computes `remaining = wait - (now - lastInvoke)`, fires immediately when `remaining <= 0 || remaining > wait` (guards clock jumps!), and otherwise schedules a single trailing timer for the **exact `remaining` milliseconds**!"
  ],
  steps: [
    [
      "Compare the 3 implementations mentally first",
      "State out loud: timestamp = leading only (drops final scroll), timer = trailing only (delayed start), **hybrid = both**!",
      "Shows you understand *why* the extra 6 lines matter."
    ],
    [
      "Initialize closure state cleanly",
      "Store `timer = null`, `lastInvoke = 0`, `lastArgs = null`, `lastThis = null`.",
      "Note: if `leading === false` and `lastInvoke === 0`, initialize `lastInvoke = now` on the first call so it waits a full `wait` ms before firing!"
    ],
    [
      "Compute `remaining = wait - (now - lastInvoke)`",
      "Read `const now = Date.now();` (or `performance.now()` in browser code).",
      "Check `remaining <= 0 || remaining > wait` — the `> wait` guard handles NTP/system clock moving backward so your app never freezes."
    ],
    [
      "Execute immediately when the window is open",
      "Clear any stale trailing timer, set `lastInvoke = now`, and call `fn.apply(this, args)`.",
      "Returns the function's return value (nice bonus detail!)."
    ],
    [
      "Schedule one trailing timer for `remaining` ms",
      "If `!timer && trailing`, call `timer = setTimeout(() => { lastInvoke = leading ? Date.now() : 0; timer = null; const a = lastArgs, c = lastThis; lastArgs = lastThis = null; fn.apply(c, a); }, remaining)`.",
      "Wait: when `leading: false`, resetting `lastInvoke = 0` ensures the *next* burst waits a full `wait` ms again too!"
    ],
    [
      "Implement `cancel()` and clean up references",
      "`clearTimeout(timer); timer = null; lastInvoke = 0; lastArgs = lastThis = null;`.",
      "Essential when unmounting scroll/resize listeners in SPAs."
    ]
  ],
  detail: {
    gives: "Smooth, bounded execution rate (at most 1 call per `wait` ms) with instant first response AND accurate final state.",
    not: "Millisecond `throttle(fn, 16)` is **not** strictly frame-synced — for visual CSS/canvas scroll updates, prefer **`requestAnimationFrame`** (or CSS `scroll-driven animations`)."
  },
  tables: [
    {
      at: 2,
      title: "The 3 ways to write throttle",
      head: ["Approach", "First call (leading)", "Final call (trailing)", "Verdict"],
      rows: [
        ["Timestamp only", "Immediate", "**Dropped!**", "Bad for final scroll/drag position"],
        ["Timer only", "Delayed by `wait`", "Guaranteed", "Slightly sluggish on burst start"],
        ["**Hybrid (`remaining`)**", "Immediate (configurable)", "Guaranteed (configurable)", "**Production standard (Lodash/Underscore)**"]
      ],
      note: "Don't forget `{ leading: false, trailing: false }` — it should safely never run!"
    }
  ],
  more: {
    4: {
      how: "Verify timestamp-only drops the trailing call while hybrid math keeps the timing exact:",
      lang: "js",
      code: "let now = 0;\nconst mockThrottle = (wait) => {\n  let last = 0;\n  const calls = [];\n  return (val) => {\n    if (now - last >= wait) { last = now; calls.push([now, val]); }\n    return calls;\n  };\n};\nconst run = mockThrottle(100);\nnow = 100; run('start');\nnow = 120; run('mid');\nnow = 180; const res = run('final-2000px');\nconsole.log('Timestamp-only recorded:', res);",
      out: "Timestamp-only recorded: [ [ 100, 'start' ] ]",
      see: "`'final-2000px'` at `180 ms` was completely dropped! That's why the hybrid trailing timer exists."
    }
  },
  staff: [
    "For **scroll/mousemove visual updates**, prefer a **`requestAnimationFrame` gate** (one callback per vsync, ~60/120 Hz) paired with **`{ passive: true }`** listeners so scrolling never stalls the compositor.",
    "Use **`performance.now()`** over `Date.now()` where available — monotonic clock guarantees NTP adjustments never skew `remaining`.",
    "Clear `lastArgs`/`lastThis` after trailing invoke and inside `cancel()` to prevent retaining large event objects or detached DOM elements.",
    "Mention **single-call double-fire**: if `leading: true` fires immediately at `t = 0`, we do **not** also schedule a trailing call unless a *second* call arrives during the window!"
  ],
  deeper: {
    titles: [
      "Monotonic clocks (`performance.now()`) vs `Date.now()`",
      "Frame-synced throttling with `requestAnimationFrame`",
      "Passive scroll listeners & compositor performance",
      "Double-fire guard when 1 call arrives with `leading: true, trailing: true`"
    ],
    next: ["debounce", "event-loop", "intersection"]
  },
  practice: {
    title: "Choosing throttle options",
    after: 1,
    points: [
      ["Scroll progress indicator", "`{ leading: true, trailing: true }` (instant response + exact final 100%)."],
      ["Button rate-limiting", "`{ leading: true, trailing: false }` (act now, ignore frantic extra clicks)."],
      ["Analytics drag sampling", "`{ leading: false, trailing: true }` (batch first tick too)."]
    ]
  },
  senior: {
    layers: {
      title: "Hybrid throttle checklist",
      head: ["Edge case", "How our code handles it"],
      rows: [
        ["First burst call", "Fires immediately when `leading: true` (or sets `lastInvoke = now` if `leading: false`)"],
        ["Final burst call", "Single `setTimeout(..., remaining)` runs with **latest** `lastArgs`"],
        ["Single call only", "Does NOT schedule a trailing timer when `remaining <= 0` fired"],
        ["System clock jump back", "`remaining > wait` triggers safe reset"],
        ["Unmount / reset", "`cancel()` clears timer, zeroes `lastInvoke`, nulls saved args/this"]
      ],
      note: "This mirrors Underscore's classic `_.throttle` contract in ~30 clean, readable lines."
    },
    groups: [
      [
        "rAF alternative for visual updates",
        [
          ["60/120 Hz sync", "`let ticking = false; el.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); }, { passive: true });`"]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** record a 3-second scroll in Performance panel — verify callback runs ≤ 1× per `wait` ms and final scroll offset matches."
    ],
    code: {
      lang: "js",
      src: "const wait = 100, elapsed = 35;\nconsole.log('remaining ms for trailing timer:', wait - elapsed);",
      see: "`remaining ms for trailing timer: 65` — trailing call fires precisely on the 100 ms boundary."
    },
    add: "Senior engineers contrast **timestamp-only, timer-only and hybrid** implementations cleanly, protect against **clock jumps (`remaining > wait`)**, prevent **double-firing on 1 call**, and choose **`requestAnimationFrame` + `{ passive: true }`** for scroll animations."
  },
  sources: [
    ["MDN: `window.requestAnimationFrame()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame"],
    ["MDN: `performance.now()` (monotonic clock)", "https://developer.mozilla.org/en-US/docs/Web/API/Performance/now"],
    ["MDN: Passive Event Listeners", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#passive"]
  ],
  code: `function throttle(fn, wait, { leading = true, trailing = true } = {}) {
  let timer = null;
  let lastInvoke = 0;
  let lastArgs = null;
  let lastThis = null;
  let result;

  const later = () => {
    lastInvoke = leading === false ? 0 : Date.now();
    timer = null;
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = lastThis = null;
    result = fn.apply(ctx, args);
  };

  function throttled(...args) {
    const now = Date.now();
    if (!lastInvoke && leading === false) lastInvoke = now;
    const remaining = wait - (now - lastInvoke);

    lastArgs = args;
    lastThis = this;

    if (remaining <= 0 || remaining > wait) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastInvoke = now;
      lastArgs = lastThis = null;
      result = fn.apply(this, args);
    } else if (!timer && trailing) {
      timer = setTimeout(later, remaining);
    }
    return result;
  }

  throttled.cancel = () => {
    clearTimeout(timer);
    timer = null;
    lastInvoke = 0;
    lastArgs = lastThis = null;
  };

  return throttled;
}`,
  walk: [
    "`if (!lastInvoke && leading === false) lastInvoke = now;` suppresses the immediate first call cleanly.",
    "`remaining = wait - (now - lastInvoke)` handles both immediate execution (`<= 0`) and backward clock jumps (`> wait`).",
    "When immediate execution happens, `lastArgs`/`lastThis` are cleared right away so no duplicate trailing call is scheduled.",
    "Otherwise, `!timer && trailing` creates **one** trailing timer waiting the exact `remaining` milliseconds — never dropping the final value!"
  ],
  blocks: {
    main: ["javascript", "Hybrid throttle (leading, trailing, cancel)"],
    intro: "Trace how `remaining` behaves with `leading: true, trailing: true` vs `cancel()`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify immediate leading + single trailing timer",
        cont: true,
        src: "const log = [];\nconst t = throttle(v => log.push(v), 5000, { leading: true, trailing: true });\nt('first');  // fires immediately!\nt('second'); // queued for trailing\nt('third');  // overwrites lastArgs -> only 'third' runs later\nconsole.log('Immediate:', log);\nt.cancel();  // clears pending 'third'",
        out: "Immediate: [ 'first' ]",
        notes: [
          "Only `'first'` runs synchronously; `'second'` is overwritten by `'third'` for the trailing call; `cancel()` drops `'third'` cleanly."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "duration", label: "Burst duration (ms)", min: 200, max: 2000, step: 100, value: 1000 },
      { id: "wait", label: "Throttle wait (ms)", min: 100, max: 500, step: 50, value: 250 }
    ],
    run: v => {
      const leadingCalls = 1 + Math.floor(v.duration / v.wait);
      const trailingExtra = v.duration % v.wait !== 0 ? 1 : 0;
      return `Continuous events over <b>${v.duration} ms</b> at <code>wait=${v.wait} ms</code>:<br>
        • Hybrid throttle (leading + trailing): <b>${leadingCalls + trailingExtra} calls</b> (first instant + exact final value!)<br>
        • Plain debounce: <b>1 call</b> (after burst stops!)`;
    }
  },
  exercises: [
    [
      "Why does timestamp-only throttle feel buggy on scroll?",
      "User scrolls from `0 → 1000px` in 80 ms (`wait = 100 ms`). Timestamp-only fired at `0 ms` (`0px`). What happens to `1000px`?",
      "Is there any timer scheduled?",
      "`1000px` arrives inside the 100 ms window and is **dropped forever** — UI freezes at `0px`! Hybrid throttle schedules a trailing timer for the remaining 20 ms."
    ],
    [
      "What does `remaining > wait` protect against?",
      "When can `wait - (Date.now() - lastInvoke)` be **greater than** `wait`?",
      "Think about system time.",
      "If the user's system clock jumps **backward** (NTP sync / manual change), `now < lastInvoke`! Guarding `remaining > wait` prevents locking the function forever."
    ],
    [
      "Resetting on `leading: false`",
      "Why does `later()` set `lastInvoke = leading === false ? 0 : Date.now()`?",
      "Think about the *next* burst 10 seconds later.",
      "If `leading: false`, resetting `lastInvoke = 0` ensures the next burst also skips its immediate call and waits a full `wait` ms again!"
    ]
  ],
  myths: [
    ["Timestamp-only throttle is enough for scroll handlers.", "It drops the **final trailing scroll position** — use the hybrid approach!"],
    ["Throttle cancels previous timers on every call.", "No — that's **debounce**. Throttle leaves the active trailing timer running and simply updates `lastArgs`."],
    ["`throttle(fn, 16)` equals `requestAnimationFrame(fn)`.", "`setTimeout` isn't synced to the display refresh/vsync — prefer `rAF` for visual updates."],
    ["`Date.now()` can never go backward.", "NTP/system clock adjustments can move it backward — use `performance.now()` or guard `remaining > wait`."],
    ["With `leading: true, trailing: true`, 1 call should fire twice.", "No — it fires immediately once and schedules trailing *only* if another call arrives in the cooldown window."]
  ],
  mistakes: [
    "Calling `clearTimeout` on every burst call (accidentally writing debounce instead of throttle!).",
    "Forgetting to save the latest `lastArgs`/`lastThis` while a trailing timer is waiting.",
    "Not resetting `lastInvoke = 0` inside `cancel()`.",
    "Forgetting `{ passive: true }` when attaching throttled `scroll`/`touchmove` listeners."
  ],
  say: "Throttle caps a function to at most once every wait milliseconds while events keep firing. Timestamp-only throttle runs immediately but drops the final trailing update, while timer-only throttle delays the first call. So I write the hybrid version: track lastInvoke in a closure, compute remaining = wait minus elapsed time, invoke immediately when remaining is zero or less (also guarding remaining > wait for backward clock jumps), and otherwise schedule one trailing timer for the exact remaining ms holding the latest args and this. I attach cancel() to clear pending timers and reset lastInvoke, and for visual scroll work I reach for requestAnimationFrame with passive listeners.",
  follow: [
    "When leading is false, I reset lastInvoke back to zero inside the trailing callback so the next burst after an idle gap also waits a full interval instead of firing immediately.",
    ["Difference between throttle and `requestAnimationFrame`?", "Throttle limits by elapsed milliseconds; `rAF` syncs to the browser's display repaint cycle (~16.6 ms at 60 Hz)."],
    ["Why guard `remaining > wait`?", "Protects against system clocks jumping backward when using `Date.now()`."],
    ["What if a single call arrives with `{ leading: true, trailing: true }`?", "It fires immediately on the leading edge and clears `lastArgs`, avoiding a redundant trailing call."],
    ["How does `cancel()` prevent stale UI updates?", "Clears the pending trailing timer, nulls saved args/this, and zeroes `lastInvoke`."]
  ],
  check: [
    ["What bug does timestamp-only throttle have on scroll handlers?", "It drops the **final trailing event** inside the cooldown window."],
    ["Does throttle cancel and restart its timer on every call?", "No — it keeps the active timer running and updates `lastArgs` (restarting is **debounce**)."]
  ],
  quiz: [
    ["What formula gives the exact delay for the trailing timer?", "`remaining = wait - (now - lastInvoke)`."],
    ["Which clock API is monotonic and immune to system clock jumps?", "`performance.now()`."],
    ["What extra check protects `Date.now()` from backward clock jumps?", "`remaining > wait`."],
    ["Which browser API beats `throttle(fn, 16)` for smooth scroll animations?", "`requestAnimationFrame` (with `{ passive: true }` listeners)."]
  ],
  keys: [
    "Timestamp-only drops **trailing**; timer-only delays **leading**; **hybrid** nails both.",
    "Core math: **`remaining = wait - (now - lastInvoke)`** (+ `remaining > wait` clock guard).",
    "Update `lastArgs`/`lastThis` while waiting — **never** clear/restart the active timer.",
    "Attach **`cancel()`**; use **`requestAnimationFrame` + `{ passive: true }`** for visuals."
  ],
  moreKeys: [
    "Reset `lastInvoke = 0` inside `later()` when `leading === false`.",
    "Always null `lastArgs`/`lastThis` after invoking or cancelling."
  ],
  rule: "Throttle keeps a steady beat — compute `remaining`, fire on time, and never drop the final update.",
  portal: {
    good: [
      "Use hybrid throttle (`remaining = wait - (now - lastInvoke)`) for instant leading AND guaranteed trailing.",
      "Guard `remaining > wait`, expose `cancel()`, and prefer `rAF` + `{ passive: true }` for scroll animations."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "performance", "closures"],
      src: "const remaining = wait - (now - lastInvoke);\nif (remaining <= 0 || remaining > wait) fireNow();\nelse if (!timer && trailing) timer = setTimeout(later, remaining);"
    }
  }
});
