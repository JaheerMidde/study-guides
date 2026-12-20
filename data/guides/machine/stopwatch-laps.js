registerGuide("stopwatch-laps", {
  id: "stopwatch-laps",
  track: "machine",
  order: 10,
  level: "Easy",
  title: "Stopwatch (start, pause, reset, laps)",
  concepts: ["react", "timers", "useRef", "requestAnimationFrame", "machine coding"],
  build: {
    time: "30 min",
    needs: [
      "Start, pause, reset and laps",
      "Correct time even if the tab was in the background",
      "Timer stops when the component is removed",
      "Readable time format"
    ]
  },
  goal: "You will be able to build an accurate stopwatch with start, pause, resume, reset and laps, by measuring time from timestamps rather than counting timer ticks, updating the display with requestAnimationFrame or an interval, cleaning up correctly and formatting time as mm:ss.cc.",
  expects: "The trap interviewers look for is drift: `setInterval(() => setMs(ms + 10), 10)` loses time because timers are not precise and throttle in background tabs. The right approach stores a start timestamp and accumulated time, computes elapsed on each frame, and cleans up timers.",
  ask: [
    "Build a stopwatch with start, pause, reset and laps.",
    "Why does incrementing a counter every 10 ms drift?",
    "Where do you store the start time, and why useRef?",
    "How would you show each lap's split time?"
  ],
  words: [
    ["Drift", "When a timer-based count slowly falls behind real time because callbacks run late."],
    ["Timestamp", "A point in time as a number, from `performance.now()` (high precision, monotonic) or `Date.now()`."],
    ["performance.now()", "Milliseconds since the page loaded; never jumps backwards when the system clock changes."],
    ["Accumulated time", "Time collected from previous running periods, kept when paused."],
    ["Elapsed", "accumulated + (now − startedAt) while running."],
    ["useRef", "Stores a value that persists between renders without causing re-renders, ideal for start times and timer ids."],
    ["requestAnimationFrame", "Runs a callback before the next screen repaint, about 60 times per second, paused in background tabs."],
    ["Cleanup", "Cancelling animation frames or intervals when stopping or unmounting."],
    ["Lap", "A recorded moment; its split is the time since the previous lap."],
    ["Formatting", "Turning milliseconds into mm:ss.cc with zero padding."],
    ["Background throttling", "Browsers slow timers in hidden tabs, which breaks tick-counting stopwatches."],
    ["Tabular numbers", "`font-variant-numeric: tabular-nums` keeps digits the same width so the display does not jiggle."]
  ],
  like: [
    "Writing down the clock time instead of counting seconds aloud",
    "If you count 'one, two, three' aloud, you drift as soon as you get distracted. A better way is to note the exact time when you start, and whenever someone asks, subtract it from the current time. Pausing means writing down how much time had passed so far.",
    [
      ["Counting ticks", "Counting seconds aloud: drifts."],
      ["startedAt timestamp", "Writing down the start time."],
      ["accumulated", "The total from earlier runs, saved when paused."],
      ["Lap", "Noting the time at each checkpoint."]
    ]
  ],
  flow: [
    "Keep accumulated ms and a startedAt timestamp (ref)",
    "Start: startedAt = performance.now(); begin a frame loop",
    "Each frame: elapsed = accumulated + now − startedAt; render",
    "Pause: accumulated = elapsed; stop the loop; reset: zero everything",
    "Laps: push elapsed; split = this lap − previous lap"
  ],
  who: ["timestamps not ticks", "useRef for start", "rAF loop", "pause accumulates", "lap splits"],
  read: "Do not count ticks. Store the start timestamp and the time accumulated before the last pause, compute elapsed as accumulated + now − start on each animation frame, stop the loop on pause and cleanup, and record laps as elapsed values with splits computed from the previous lap.",
  explain: [
    "The tempting solution is `setInterval(() => setMs(m => m + 10), 10)`. It looks right for a while, but browsers do not guarantee timers run on time: callbacks run late when the main thread is busy, and hidden tabs are throttled to once per second or less. Each late tick loses time, so after a minute the stopwatch is noticeably behind a real clock.",
    "The accurate approach is to measure, not count. Keep two values: `accumulated`, the milliseconds from earlier running periods, and `startedAt`, the timestamp when the current running period began, from `performance.now()`, which never jumps if the system clock changes. While running, elapsed is `accumulated + (performance.now() - startedAt)`. The display just needs regular refreshes, so a requestAnimationFrame loop (or an interval) calls `setNow(performance.now())`; even if a frame is late, the value shown is correct because it is computed from timestamps. Store startedAt and the frame id in refs, because changing them should not cause renders.",
    "Pause sets `accumulated` to the current elapsed and cancels the frame loop. Resume sets a new `startedAt`. Reset clears everything, including laps. A lap pushes the current elapsed into an array; each lap's split is its total minus the previous lap's total. Format with zero padding (`mm:ss.cc`), and use `font-variant-numeric: tabular-nums` so the digits do not wobble. Always cancel the animation frame in a cleanup function when stopping or unmounting."
  ],
  steps: [
    [
      "State and refs",
      "`const [running, setRunning] = useState(false); const [accumulated, setAccumulated] = useState(0); const [now, setNow] = useState(0); const startedAt = useRef(0); const frame = useRef(0);`",
      "Refs for values that change without needing a render."
    ],
    [
      "Frame loop while running",
      "`useEffect(() => { if (!running) return; const tick = () => { setNow(performance.now()); frame.current = requestAnimationFrame(tick); }; frame.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame.current); }, [running]);`",
      "Cleanup stops the loop on pause and unmount."
    ],
    [
      "Compute elapsed",
      "`const elapsed = running ? accumulated + (now - startedAt.current) : accumulated;`",
      "Correct even if frames are skipped."
    ],
    [
      "Start, pause, reset",
      "Start: `startedAt.current = performance.now(); setNow(startedAt.current); setRunning(true);` Pause: `setAccumulated(elapsed); setRunning(false);` Reset: zero accumulated and laps, stop running.",
      "Resume is just Start again; accumulated carries the earlier time."
    ],
    [
      "Laps and splits",
      "`setLaps(l => [...l, elapsed])`; split for lap i is `laps[i] - (laps[i - 1] ?? 0)`.",
      "Show the newest lap first for readability."
    ],
    [
      "Format and present",
      "`const mm = String(Math.floor(ms / 60000)).padStart(2, '0')` and similarly seconds and centiseconds; buttons labelled Start/Pause/Resume; tabular-nums.",
      "Announce laps politely rather than the constantly changing time."
    ]
  ],
  detail: {
    gives: "A stopwatch that stays accurate under load and in background tabs, pauses and resumes correctly and never leaks timers.",
    not: "The display refresh rate does not affect accuracy here; only the timestamp maths does."
  },
  tables: [
    {
      at: 1,
      title: "Counting ticks versus measuring timestamps",
      head: ["", "Count ticks", "Measure timestamps"],
      rows: [
        ["Busy main thread", "Loses time", "Still correct"],
        ["Background tab", "Badly behind", "Correct when you return"],
        ["Pause / resume", "Easy to get wrong", "accumulated + new start"],
        ["Code", "setMs(m => m + 10)", "accumulated + now − startedAt"]
      ],
      note: "Refresh the display however you like; compute the value from time."
    }
  ],
  more: {
    3: {
      how: "Simulate start, pause, resume with timestamps (milliseconds):",
      lang: "js",
      code: "let accumulated = 0, startedAt = null;\nconst start = (t) => { startedAt = t; };\nconst pause = (t) => { accumulated += t - startedAt; startedAt = null; };\nconst elapsed = (t) => accumulated + (startedAt === null ? 0 : t - startedAt);\nstart(1000);\npause(3500);          // ran 2.5 s\nstart(10000);         // paused 6.5 s, then resumed\nconsole.log('elapsed at t=11200:', elapsed(11200), 'ms');",
      out: "elapsed at t=11200: 3700 ms",
      see: "2.5 s before the pause plus 1.2 s after resuming; the paused time is not counted."
    }
  },
  staff: [
    "Once you're comfortable with the component, extract `useStopwatch()` returning elapsed, start, pause, reset and lap, and test it with fake timers and a mocked performance.now.",
    "If the stopwatch must survive reloads, persist accumulated and a wall-clock start (Date.now) to localStorage and rebuild on load.",
    "Reduce render cost by updating the display at a lower rate (for example every 100 ms) if centiseconds are not needed.",
    "Highlight fastest and slowest laps and keep the lap list accessible as a table with headers."
  ],
  deeper: {
    titles: [
      "A testable useStopwatch hook",
      "Surviving reloads",
      "Lower refresh rates when precision is not needed",
      "Accessible lap tables"
    ],
    next: ["traffic-light", "usestate-vs-useref", "stale-closure-countdown"]
  },
  practice: {
    title: "Accuracy test",
    after: 3,
    points: [
      ["Run 60 s", "Compare with your phone's stopwatch."],
      ["Switch tabs", "Come back after 30 s; time should be right."],
      ["Pause", "Resume continues from the paused value."]
    ]
  },
  senior: {
    layers: {
      title: "Stopwatch bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Falls behind real time", "Counting ticks", "Compute from timestamps"],
        ["Wrong after switching tabs", "Timers throttled in background", "Timestamps, not ticks"],
        ["Resume restarts from zero", "accumulated not saved on pause", "accumulated = elapsed on pause"],
        ["Keeps running after unmount", "No cancelAnimationFrame", "Effect cleanup"],
        ["Digits jiggle", "Proportional digits", "font-variant-numeric: tabular-nums"]
      ],
      note: "Timestamps for truth, frames only for display."
    },
    groups: [
      [
        "Why performance.now()",
        [
          ["Monotonic", "Never goes backwards when the clock changes."],
          ["Precise", "Sub-millisecond resolution."]
        ]
      ]
    ],
    measure: [
      "Compare against a real clock over minutes and with background tabs."
    ],
    code: {
      lang: "js",
      src: "function format(ms) {\n  const mm = String(Math.floor(ms / 60000)).padStart(2, '0');\n  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');\n  const cc = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');\n  return mm + ':' + ss + '.' + cc;\n}\nconsole.log(format(83456));",
      see: "`01:23.45`. Zero padding keeps the display stable."
    },
    add: "A strong answer avoids tick counting, stores accumulated time and a performance.now start in refs, computes elapsed each frame, handles pause, resume, reset and lap splits, cleans up the frame loop and formats with tabular digits."
  },
  sources: [
    ["MDN: performance.now()", "https://developer.mozilla.org/en-US/docs/Web/API/Performance/now"],
    ["MDN: requestAnimationFrame", "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame"],
    ["React Docs: Referencing values with refs", "https://react.dev/learn/referencing-values-with-refs"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

function format(ms) {
  const mm = String(Math.floor(ms / 60000)).padStart(2, '0');
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const cc = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
  return \`\${mm}:\${ss}.\${cc}\`;
}

export function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [accumulated, setAccumulated] = useState(0);   // time from earlier runs
  const [now, setNow] = useState(0);
  const [laps, setLaps] = useState([]);
  const startedAt = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      setNow(performance.now());                       // refresh display only
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);  // stop on pause/unmount
  }, [running]);

  const elapsed = running ? accumulated + (now - startedAt.current) : accumulated;

  function start() {
    startedAt.current = performance.now();
    setNow(startedAt.current);
    setRunning(true);
  }
  function pause() { setAccumulated(elapsed); setRunning(false); }
  function reset() { setRunning(false); setAccumulated(0); setLaps([]); }
  function lap() { setLaps((l) => [...l, elapsed]); }

  return (
    <div>
      <p className="time" style={{ fontVariantNumeric: 'tabular-nums' }}>{format(elapsed)}</p>
      {running
        ? <button type="button" onClick={pause}>Pause</button>
        : <button type="button" onClick={start}>{accumulated ? 'Resume' : 'Start'}</button>}
      <button type="button" onClick={lap} disabled={!running}>Lap</button>
      <button type="button" onClick={reset} disabled={running || accumulated === 0}>Reset</button>
      <ol reversed aria-live="polite">
        {laps.map((t, i) => (
          <li key={i}>Lap {i + 1}: {format(t - (laps[i - 1] ?? 0))} (total {format(t)})</li>
        )).reverse()}
      </ol>
    </div>
  );
}`,
  walk: [
    "`format` turns milliseconds into mm:ss.cc with zero padding.",
    "The effect runs a requestAnimationFrame loop only while running, and cancels it on pause or unmount.",
    "`elapsed` is computed from accumulated time plus now minus the start timestamp, so it stays correct even if frames are late.",
    "Pause saves the elapsed time into accumulated; Start/Resume records a new start timestamp.",
    "Laps store total elapsed values; each lap shows its split (difference from the previous lap) and total, newest first."
  ],
  blocks: {
    main: ["jsx", "Accurate stopwatch using timestamps, rAF and laps"],
    intro: "The timestamp maths for pause and resume:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Accumulate, then add the current run",
        src: "let accumulated = 0, startedAt = null;\nconst start = (t) => { startedAt = t; };\nconst pause = (t) => { accumulated += t - startedAt; startedAt = null; };\nconst elapsed = (t) => accumulated + (startedAt === null ? 0 : t - startedAt);\nstart(1000);\npause(3500);          // ran 2.5 s\nstart(10000);         // paused 6.5 s, then resumed\nconsole.log('elapsed at t=11200:', elapsed(11200), 'ms');",
        out: "elapsed at t=11200: 3700 ms",
        notes: [
          "In the component, t comes from performance.now()."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "seconds", label: "Real seconds running", min: 10, max: 300, value: 60 },
      { id: "lateMs", label: "Average lateness per 10 ms tick (ms)", min: 0, max: 6, value: 2 },
      { id: "method", label: "Method (0 = count ticks, 1 = timestamps)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.method) return `<b style='color:#4ade80'>Shows ${v.seconds.toFixed(2)} s</b>: correct regardless of late frames.`;
      const ticks = (v.seconds * 1000) / (10 + v.lateMs);
      const shown = (ticks * 10) / 1000;
      return `<b style='color:#f87171'>Shows ${shown.toFixed(2)} s</b> after ${v.seconds} real seconds (drifted ${(v.seconds - shown).toFixed(2)} s).`;
    }
  },
  exercises: [
    [
      "Why drift?",
      "Why does `setInterval(() => setMs(m => m + 10), 10)` fall behind?",
      "Are timers exact?",
      "Callbacks often run late (busy thread, throttled tabs), so fewer than 100 ticks happen per second and time is lost. Compute from timestamps instead."
    ],
    [
      "Ref or state?",
      "Should the start timestamp be in useState or useRef?",
      "Does changing it need a re-render?",
      "useRef: it is needed for calculations but changing it alone should not trigger a render."
    ],
    [
      "Lap splits",
      "Laps recorded at 10.0 s, 25.5 s and 31.2 s. What are the splits?",
      "Subtract the previous lap.",
      "10.0 s, 15.5 s and 5.7 s."
    ]
  ],
  myths: [
    ["setInterval(…, 10) gives 100 accurate ticks per second.", "Timers run late and are throttled; count-based stopwatches drift."],
    ["Date.now() is just as good.", "It can jump if the system clock changes; performance.now() is monotonic."],
    ["Faster refresh means more accuracy.", "Accuracy comes from timestamps; refresh affects only smoothness."],
    ["Start time should be state.", "A ref avoids unnecessary renders."],
    ["Cleanup is optional for rAF.", "Without it, loops continue after pause or unmount."]
  ],
  mistakes: [
    "Counting ticks.",
    "Forgetting to save accumulated time on pause.",
    "No cancelAnimationFrame cleanup.",
    "Index-only lap display without splits.",
    "Jiggling proportional digits."
  ],
  say: "I don't count ticks, because timers run late and are throttled in background tabs, so a stopwatch that adds 10 ms per interval drifts. I store accumulated time from earlier runs and the start timestamp of the current run from performance.now(), which is monotonic, keeping the start and the frame id in refs. While running, a requestAnimationFrame loop updates a 'now' value just to refresh the display, and elapsed is accumulated plus now minus start, so it's correct even if frames are late. Pause saves elapsed into accumulated and cancels the loop; resume records a new start; reset clears everything. Laps push the current elapsed, and each split is the difference from the previous lap. The effect's cleanup cancels the frame, and I format as mm:ss.cc with tabular digits.",
  follow: [
    "Close with: timestamps for truth, frames only for display.",
    ["How would you persist across reloads?", "Save accumulated and a wall-clock start (Date.now) and recompute on load."],
    ["Why might rAF pause?", "Browsers stop rAF in background tabs; with timestamps the time is still right when you return."],
    ["How do you test it?", "Mock performance.now and use fake timers to advance time deterministically."],
    ["Countdown timers?", "Same idea: store the end timestamp and compute remaining = end − now."]
  ],
  check: [
    ["How is elapsed calculated while running?", "accumulated + (now − startedAt)."],
    ["Why use performance.now()?", "It is precise and monotonic, unaffected by system clock changes."]
  ],
  quiz: [
    ["What happens to accumulated on pause?", "It becomes the current elapsed time."],
    ["What should the effect's cleanup do?", "Cancel the animation frame (or clear the interval)."],
    ["How is a lap's split calculated?", "Its total minus the previous lap's total."],
    ["Which CSS keeps digits from jiggling?", "font-variant-numeric: tabular-nums."]
  ],
  keys: [
    "Measure timestamps; never count ticks.",
    "accumulated + now − startedAt; refs for start and frame id.",
    "rAF loop for display with cleanup.",
    "Pause accumulates; laps store totals and show splits."
  ],
  moreKeys: [
    "performance.now() is monotonic.",
    "Format with zero padding and tabular digits."
  ],
  rule: "Measure time, don't count it.",
  portal: {
    good: [
      "Never count ticks (timers drift/throttle); store accumulated + startedAt (performance.now, in a ref); elapsed = accumulated + now − startedAt.",
      "rAF loop only refreshes display, cancelled in cleanup; pause saves accumulated; laps store totals, splits = diff from previous."
    ],
    code: {
      lang: "js",
      tags: ["react", "timers", "machine coding"],
      src: "const elapsed = running ? accumulated + (performance.now() - startedAt.current) : accumulated;"
    }
  }
});
