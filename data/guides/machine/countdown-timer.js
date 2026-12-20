registerGuide("countdown-timer", {
  id: "countdown-timer",
  track: "machine",
  order: 15,
  level: "Medium",
  title: "Countdown Timer (useCountdown hook)",
  concepts: ["react", "custom hooks", "timers", "dates", "machine coding"],
  build: {
    time: "30 min",
    needs: [
      "Counts down to a date",
      "No drift over time",
      "Stops at zero and calls back once",
      "Pause and cleanup"
    ]
  },
  goal: "You will be able to write a reusable `useCountdown` hook that counts down to a target time (such as a sale ending) or for a duration (such as a 5-minute OTP), stays accurate by computing remaining time from timestamps, pauses and resets, calls a callback exactly once when it reaches zero, and formats days, hours, minutes and seconds.",
  expects: "Interviewers look for an accurate design (store an end timestamp, compute remaining = end − now), correct cleanup, an onComplete that fires once and uses the latest callback, sensible behaviour in background tabs, and server-time awareness for real sale deadlines.",
  ask: [
    "Write a useCountdown hook and a component showing 'Sale ends in 02:13:45'.",
    "Why store an end timestamp instead of decrementing a number every second?",
    "How do you make onComplete fire exactly once?",
    "What if the user's device clock is wrong?"
  ],
  words: [
    ["Countdown", "Showing the time remaining until a moment, updating every second."],
    ["Target time", "A fixed moment, such as 'sale ends at 18:00 UTC'."],
    ["Duration countdown", "Counting down a length of time from when it starts, such as 5 minutes."],
    ["End timestamp", "The moment the countdown reaches zero, as milliseconds (Date.now() + duration)."],
    ["Remaining", "max(0, end − now): computed, not counted, so it never drifts."],
    ["Custom hook", "A function starting with 'use' that packages state and effects for reuse."],
    ["onComplete", "A callback run once when remaining reaches zero, such as 'enable the Resend code button'."],
    ["Latest callback ref", "Keeping the newest onComplete in a ref so the timer effect does not restart when the parent re-renders."],
    ["Server time offset", "The difference between the server's clock and the device's clock, used to correct wrong device times."],
    ["Background tab throttling", "Browsers slow timers in hidden tabs; computing from timestamps keeps the value correct."],
    ["Intl.RelativeTimeFormat", "Formats phrases like 'in 3 hours' in the user's language."],
    ["Tabular numbers", "Keeps digits the same width so the display does not wobble."]
  ],
  like: [
    "Checking the clock against a deadline",
    "Instead of counting down seconds in your head, you write down when the train leaves and keep glancing at the station clock. Whatever happens, the time left is always 'departure minus now'. And if your watch is wrong, you check the station clock (server time).",
    [
      ["End timestamp", "The train's departure time written down."],
      ["Remaining = end − now", "Glancing at the station clock."],
      ["onComplete", "The doors closing, exactly once."],
      ["Server offset", "Trusting the station clock over your watch."]
    ]
  ],
  flow: [
    "Store the end timestamp (target time, or now + duration)",
    "Tick every second (aligned to the next whole second)",
    "remaining = max(0, end − now)",
    "When remaining hits 0: stop ticking, call onComplete once",
    "Format the parts; correct with server time for real deadlines"
  ],
  who: ["end timestamp", "remaining = end − now", "cleanup", "fire once", "server time"],
  read: "Store when the countdown ends, recompute remaining = end − now on each tick, stop and call onComplete exactly once at zero, keep the latest callback in a ref, clean up the interval, and use a server time offset for real deadlines.",
  explain: [
    "The naive countdown keeps `secondsLeft` in state and decrements it with setInterval every second. Like a stopwatch built from ticks, it drifts: intervals fire late, hidden tabs are throttled, and after switching back the timer shows too much time left. The fix is the same idea as for a stopwatch: store the moment the countdown ends, and on each tick compute `remaining = Math.max(0, end - Date.now())`. For a target time, end is fixed (the sale's end). For a duration, end is `Date.now() + duration` when it starts.",
    "Wrap it in a hook: `useCountdown({ endAt, onComplete })` returns the remaining milliseconds plus helpers like pause, resume and reset for duration timers. Inside, a useEffect starts an interval (or chained timeouts aligned to the next whole second, which looks smoother) and cleans it up. When remaining reaches zero, clear the timer and call onComplete. To call it exactly once, track a `completed` ref. To use the latest onComplete without restarting the timer whenever the parent passes a new function, store it in a ref that you update on each render (React's newer useEffectEvent does this too).",
    "For real deadlines like flash sales, the device clock may be wrong by minutes. Fetch the server time once, compute an offset (`serverNow - Date.now()`), and use `Date.now() + offset` as now. Always treat the server as the source of truth for whether the sale has actually ended. Format the remaining time into days, hours, minutes and seconds with zero padding, use tabular digits, and do not announce every second to screen readers; a visible timer with an occasional polite announcement (for example at 1 minute left) is enough."
  ],
  steps: [
    [
      "Decide end",
      "Target: `endAt = new Date('2026-12-31T18:00:00Z').getTime()`. Duration: `endAt = Date.now() + 5 * 60_000` when the timer starts.",
      "One number describes the whole countdown."
    ],
    [
      "Tick and compute",
      "In an effect: `const id = setInterval(() => setNow(Date.now() + offset), 1000); return () => clearInterval(id);` and `const remaining = Math.max(0, endAt - now);`",
      "Accurate even if ticks are late."
    ],
    [
      "Complete exactly once",
      "`const done = useRef(false); if (remaining === 0 && !done.current) { done.current = true; onCompleteRef.current?.(); }` inside an effect watching remaining; stop the interval at zero.",
      "Reset `done` when endAt changes (new countdown)."
    ],
    [
      "Latest callback",
      "`const onCompleteRef = useRef(onComplete); useEffect(() => { onCompleteRef.current = onComplete; });`",
      "The timer effect does not restart when the parent re-renders with a new function."
    ],
    [
      "Pause and reset (duration timers)",
      "Pause: store `remaining` and stop ticking. Resume: `endAt = Date.now() + saved`. Reset: `endAt = Date.now() + duration`.",
      "Same accumulate idea as a stopwatch."
    ],
    [
      "Format and correct",
      "Split ms into d, h, m, s with zero padding. For sales, get an offset from a server time endpoint and let the server decide whether purchase is still allowed.",
      "The client countdown is display; the server is the truth."
    ]
  ],
  detail: {
    gives: "A reusable, accurate countdown that survives background tabs, fires completion once, and handles wrong device clocks for real deadlines.",
    not: "A client countdown cannot enforce a deadline; the server must reject late actions."
  },
  tables: [
    {
      at: 1,
      title: "Decrementing versus end timestamp",
      head: ["", "Decrement every second", "End timestamp"],
      rows: [
        ["Late ticks", "Drift (shows too much time)", "Correct"],
        ["Background tab", "Badly wrong on return", "Correct on next tick"],
        ["Pause/resume", "Easy but drift accumulates", "Save remaining, new end on resume"],
        ["Wrong device clock", "Irrelevant for durations", "Correct with server offset for deadlines"]
      ],
      note: "Compute from time; render on ticks."
    }
  ],
  more: {
    3: {
      how: "Remaining time and formatting from an end timestamp:",
      lang: "js",
      code: "function parts(ms) {\n  const s = Math.floor(ms / 1000);\n  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };\n}\nconst pad = (n) => String(n).padStart(2, '0');\nconst end = 1_000_000_000;\nconst now = end - (2 * 3600 + 13 * 60 + 45) * 1000;   // 2h 13m 45s before the end\nconst p = parts(Math.max(0, end - now));\nconsole.log('Sale ends in', pad(p.h) + ':' + pad(p.m) + ':' + pad(p.s));\nconsole.log('after the end:', Math.max(0, end - (end + 5000)));",
      out: "Sale ends in 02:13:45\nafter the end: 0",
      see: "Remaining never goes negative, and the display comes from the timestamps."
    }
  },
  staff: [
    "Once you're comfortable with the hook, align ticks to the next whole second (setTimeout of 1000 − (now % 1000)) so the seconds change in sync with the system clock.",
    "Use a single shared ticker for pages with many countdowns (product grids) instead of one interval per card.",
    "Get a server time offset once per session and refresh it occasionally; never trust device time for business rules.",
    "Handle reconnection and sleep: when the tab becomes visible or the device wakes, recompute immediately."
  ],
  deeper: {
    titles: [
      "Aligning ticks to whole seconds",
      "One shared ticker for many countdowns",
      "Server time offsets",
      "Recomputing after sleep or tab switch"
    ],
    next: ["stopwatch-laps", "traffic-light", "custom-hooks-debounce-fetch"]
  },
  practice: {
    title: "Build the hook",
    after: 3,
    points: [
      ["State", "endAt and now."],
      ["Effect", "interval with cleanup, stop at zero."],
      ["Complete", "once, with the latest callback."]
    ]
  },
  senior: {
    layers: {
      title: "Countdown bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Shows too much time after tab switch", "Decrementing per tick", "end − now"],
        ["onComplete fires twice", "No completed guard / StrictMode", "completed ref, reset on new endAt"],
        ["Timer restarts on every parent render", "onComplete in effect dependencies", "Latest-callback ref"],
        ["Sale 'ends' early for some users", "Wrong device clock", "Server time offset; server enforces"],
        ["Shows -00:00:01", "No clamp", "Math.max(0, …)"]
      ],
      note: "Timestamps for truth, refs for callbacks, server for rules."
    },
    groups: [
      [
        "Hook API",
        [
          ["Input", "{ endAt, onComplete } or { duration }."],
          ["Output", "{ remaining, parts, isDone, pause, resume, reset }."]
        ]
      ]
    ],
    measure: [
      "Compare with a reference clock across tab switches; unit tests with fake timers and mocked Date.now."
    ],
    code: {
      lang: "js",
      src: "const deviceNow = 1_000_000;\nconst serverNow = 1_090_000;\nconst offset = serverNow - deviceNow;\nconsole.log('device clock is', offset / 1000, 's behind; use Date.now() + offset');",
      see: "`device clock is 90 s behind; use Date.now() + offset`."
    },
    add: "A strong answer stores an end timestamp, computes remaining on each tick, clamps at zero, cleans up, fires onComplete once with a latest-callback ref, supports pause and reset for durations, formats with padding and uses server time for real deadlines."
  },
  sources: [
    ["React Docs: Reusing Logic with Custom Hooks", "https://react.dev/learn/reusing-logic-with-custom-hooks"],
    ["React Docs: useEffectEvent", "https://react.dev/reference/react/useEffectEvent"],
    ["MDN: Date.now()", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/now"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

export function useCountdown({ endAt, onComplete, offset = 0 }) {
  const [now, setNow] = useState(() => Date.now() + offset);
  const onCompleteRef = useRef(onComplete);
  const done = useRef(false);

  useEffect(() => { onCompleteRef.current = onComplete; });      // always the latest callback
  useEffect(() => { done.current = false; setNow(Date.now() + offset); }, [endAt, offset]);

  const remaining = Math.max(0, endAt - now);

  useEffect(() => {
    if (remaining === 0) return;                                  // nothing to tick
    const id = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(id);
  }, [endAt, offset, remaining === 0]);

  useEffect(() => {
    if (remaining === 0 && !done.current) {
      done.current = true;                                        // fire exactly once
      onCompleteRef.current?.();
    }
  }, [remaining]);

  const s = Math.floor(remaining / 1000);
  return {
    remaining,
    isDone: remaining === 0,
    parts: { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 },
  };
}

const pad = (n) => String(n).padStart(2, '0');

export function SaleBanner({ endAt, serverOffset }) {
  const { parts, isDone } = useCountdown({ endAt, offset: serverOffset, onComplete: () => console.log('Sale over') });
  if (isDone) return <p>This sale has ended.</p>;
  return (
    <p style={{ fontVariantNumeric: 'tabular-nums' }}>
      Sale ends in {parts.d > 0 && \`\${parts.d}d \`}{pad(parts.h)}:{pad(parts.m)}:{pad(parts.s)}
    </p>
  );
}

// Duration use (OTP resend): const [endAt, setEndAt] = useState(() => Date.now() + 30_000);
// const { parts, isDone } = useCountdown({ endAt });  // reset with setEndAt(Date.now() + 30_000)`,
  walk: [
    "The hook keeps `now` in state and receives a fixed `endAt`; remaining is always `endAt − now`, clamped at zero.",
    "The interval only runs while time remains and is cleared on cleanup.",
    "A ref stores the latest onComplete so the timer does not restart when the parent re-renders.",
    "A `done` ref makes onComplete fire exactly once, and resets when a new endAt is given.",
    "An optional offset corrects the device clock using server time.",
    "The banner formats days, hours, minutes and seconds with padding and tabular digits; a duration timer is just an endAt of now plus the duration."
  ],
  blocks: {
    main: ["jsx", "useCountdown hook with accurate remaining time and one-time completion"],
    intro: "Remaining time and formatting from timestamps:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "end − now, clamped and formatted",
        src: "function parts(ms) {\n  const s = Math.floor(ms / 1000);\n  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };\n}\nconst pad = (n) => String(n).padStart(2, '0');\nconst end = 1_000_000_000;\nconst now = end - (2 * 3600 + 13 * 60 + 45) * 1000;   // 2h 13m 45s before the end\nconst p = parts(Math.max(0, end - now));\nconsole.log('Sale ends in', pad(p.h) + ':' + pad(p.m) + ':' + pad(p.s));\nconsole.log('after the end:', Math.max(0, end - (end + 5000)));",
        out: "Sale ends in 02:13:45\nafter the end: 0",
        notes: [
          "In the hook, now comes from Date.now() plus any server offset."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "away", label: "Seconds the tab was hidden", min: 0, max: 120, value: 60 },
      { id: "method", label: "Method (0 = decrement per tick, 1 = end timestamp)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const start = 300;
      const correct = start - v.away;
      const throttledTicks = Math.floor(v.away / 10);   // hidden tabs may tick rarely
      const shown = v.method ? correct : start - throttledTicks;
      const ok = shown === correct;
      return `After ${v.away}s hidden, the timer shows <b style='color:${ok ? '#4ade80' : '#f87171'}'>${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}</b> (correct: ${Math.floor(correct / 60)}:${String(correct % 60).padStart(2, '0')}).`;
    }
  },
  exercises: [
    [
      "Fix the drift",
      "A countdown decrements state every second and shows extra time after users return to the tab. What do you change?",
      "Count or compute?",
      "Store the end timestamp and compute remaining = end − Date.now() on each tick."
    ],
    [
      "Twice!",
      "onComplete runs twice in development. Why, and how do you guard it?",
      "StrictMode and effects.",
      "Effects run twice in development and remaining hits zero in more than one render. Use a done ref so it fires once per endAt."
    ],
    [
      "Wrong clocks",
      "Some customers see the sale ending 10 minutes early. What is happening?",
      "Device time.",
      "Their device clocks are wrong. Compute an offset from server time and let the server enforce the deadline."
    ]
  ],
  myths: [
    ["setInterval(…, 1000) gives an exact countdown.", "Intervals drift and are throttled; compute from an end timestamp."],
    ["Device time is good enough for sale deadlines.", "Device clocks can be wrong; use server time and server enforcement."],
    ["onComplete can live in the effect dependencies.", "That restarts the timer on every parent render; use a ref."],
    ["Remaining can be negative briefly.", "Clamp with Math.max(0, …)."],
    ["Announce every second to screen readers.", "Too noisy; announce occasionally."]
  ],
  mistakes: [
    "Decrementing a counter.",
    "No interval cleanup.",
    "onComplete firing multiple times.",
    "Trusting device time for business rules.",
    "Unpadded, jiggling digits."
  ],
  say: "I build useCountdown around an end timestamp: for a deadline it's fixed, for a duration it's Date.now() plus the duration. An interval updates 'now' every second, and remaining is max(0, end − now), so late or throttled ticks don't cause drift and the value is right as soon as a hidden tab returns. The interval is cleared in cleanup and stops at zero. onComplete fires exactly once via a done ref that resets when endAt changes, and I keep the latest onComplete in a ref so the timer doesn't restart on every parent render. Pause stores the remaining time and resume sets a new end. I return formatted parts with zero padding and tabular digits. For real sales I apply a server time offset because device clocks can be wrong, and the server decides whether the sale has ended.",
  follow: [
    "Close with: compute from an end timestamp, fire once, trust the server.",
    ["How would you handle many countdowns on one page?", "One shared ticker (context or a module-level subscription) that updates all of them each second."],
    ["How do you align to whole seconds?", "Schedule the next tick with setTimeout(1000 − (now % 1000))."],
    ["How do you test it?", "Fake timers and a mocked Date.now, advancing time and asserting remaining and onComplete calls."],
    ["What about time zones?", "Store deadlines in UTC; display local times with Intl.DateTimeFormat if needed."]
  ],
  check: [
    ["How is remaining computed?", "max(0, end timestamp − now)."],
    ["How do you ensure onComplete fires only once?", "A done ref guard, reset when a new endAt is set."]
  ],
  quiz: [
    ["Why keep onComplete in a ref?", "So the timer effect does not restart when the parent passes a new function."],
    ["How do you correct a wrong device clock?", "Use an offset from server time."],
    ["What stops the interval at zero?", "The effect does not schedule (and cleans up) when remaining is 0."],
    ["How is a duration countdown expressed?", "endAt = Date.now() + duration."]
  ],
  keys: [
    "End timestamp; remaining = max(0, end − now).",
    "Interval with cleanup; stop at zero.",
    "onComplete once, latest callback via ref.",
    "Server offset and server enforcement for deadlines."
  ],
  moreKeys: [
    "Pause saves remaining; resume sets a new end.",
    "Pad digits and use tabular numbers."
  ],
  rule: "Remember the deadline, not the seconds.",
  portal: {
    good: [
      "Store endAt (deadline or now + duration); tick every second; remaining = max(0, endAt − now) so no drift; cleanup interval.",
      "onComplete once via done ref (reset on new endAt) and latest-callback ref; server time offset for real deadlines; server enforces."
    ],
    code: {
      lang: "js",
      tags: ["react", "custom hooks", "timers"],
      src: "const remaining = Math.max(0, endAt - (Date.now() + offset));"
    }
  }
});
