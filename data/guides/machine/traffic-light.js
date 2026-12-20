registerGuide("traffic-light", {
  id: "traffic-light",
  track: "machine",
  order: 5,
  level: "Easy",
  title: "Traffic Light",
  concepts: ["react", "state machines", "timers", "useEffect", "machine coding"],
  build: {
    time: "20 min",
    needs: [
      "Cycles through the colours with its own time for each",
      "Times come from data, not from if statements",
      "Timers are cleaned up",
      "The state is readable without colour"
    ]
  },
  goal: "You will be able to build a traffic light that cycles red, green and yellow with a different duration for each light, using a small state machine and a timer that is cleaned up correctly, with pause and resume, and that is described sensibly to screen reader users.",
  expects: "Interviewers use this to see how you handle timers in React: setTimeout inside useEffect keyed on the current light, cleanup to avoid leaks and double timers in StrictMode, and modelling the cycle as data (a state machine) instead of nested ifs.",
  ask: [
    "Build a traffic light: red 4 s, green 3 s, yellow 1 s, repeating.",
    "Why setTimeout per state rather than one setInterval?",
    "How do you add pause and resume?",
    "What goes wrong if you forget the effect cleanup?"
  ],
  words: [
    ["State machine", "A model with a fixed set of states and rules for moving between them, like red → green → yellow → red."],
    ["Config object", "Data describing each state: its duration and the next state, so the logic is just 'look it up'."],
    ["setTimeout", "Runs a function once after a delay. Used to move to the next light."],
    ["setInterval", "Runs a function repeatedly at a fixed delay; awkward when each light lasts a different time."],
    ["useEffect", "React hook for side effects like timers; runs after render."],
    ["Cleanup function", "The function returned from useEffect, run before the effect re-runs or the component unmounts; here it clears the timer."],
    ["clearTimeout", "Cancels a pending timeout."],
    ["StrictMode double effects", "In development React mounts, unmounts and remounts once to reveal missing cleanups."],
    ["Pause and resume", "Stopping the timer and later continuing, ideally with the remaining time."],
    ["aria-live", "Announces changes to screen readers; useful for 'Light is green' but should not be too chatty."],
    ["Drift", "Timers are not exact; they can fire late when the tab is busy or hidden."],
    ["Derived state", "Values computed from the current state (like which lamp is lit) rather than stored separately."]
  ],
  like: [
    "A recipe card for the lights",
    "Instead of remembering complicated rules, the light follows a card: 'Red: wait 4 seconds, then go to Green. Green: wait 3 seconds, then go to Yellow. Yellow: wait 1 second, then go to Red.' The timer is a kitchen timer you set again each time you move to the next line, and throw away if you leave the kitchen (cleanup).",
    [
      ["Config object", "The recipe card."],
      ["setTimeout per state", "Setting the kitchen timer for each step."],
      ["Cleanup", "Turning the timer off when you leave."],
      ["Pause", "Stopping the timer and noting how long was left."]
    ]
  ],
  flow: [
    "Describe the cycle as data: { red: { duration, next }, ... }",
    "Store the current light in state",
    "useEffect on the current light: setTimeout(duration) → next",
    "Return clearTimeout as cleanup",
    "Add pause/resume and accessible text"
  ],
  who: ["config as data", "one state value", "timeout per state", "cleanup", "pause"],
  read: "Describe the lights as data (duration and next light), keep the current light in state, and in an effect keyed on that light set one timeout that moves to the next light, returning clearTimeout as cleanup. Pause by not scheduling while paused, and describe the current light in text.",
  explain: [
    "The heart of this exercise is modelling. Instead of writing `if (light === 'red') ... else if ...`, describe the cycle as data: `const LIGHTS = { red: { duration: 4000, next: 'green' }, green: { duration: 3000, next: 'yellow' }, yellow: { duration: 1000, next: 'red' } }`. That is a tiny state machine: there is one current state, and each state knows how long it lasts and what comes next. Changing timings or adding a state means editing data, not logic.",
    "The timer belongs in useEffect. Keep `const [light, setLight] = useState('red')`. In an effect that depends on `light`, call `setTimeout(() => setLight(LIGHTS[light].next), LIGHTS[light].duration)` and return `() => clearTimeout(id)`. Every time the light changes, the old timer is cleared and a new one is set with the right duration. This is easier than setInterval, which assumes a fixed delay, while our lights last different times.",
    "The cleanup is essential. Without it, unmounting the component leaves a timer running that tries to update state, and React's StrictMode in development, which mounts effects twice, would create two timers that make lights skip. For pause, keep a `paused` flag and skip scheduling when paused; for a precise resume, remember when the current light started and use the remaining time. For accessibility, render the lamps with a text alternative and a polite live region like 'Light is green', and do not rely on colour alone (position or labels help)."
  ],
  steps: [
    [
      "Model the cycle as data",
      "`const LIGHTS = { red: { duration: 4000, next: 'green' }, green: { duration: 3000, next: 'yellow' }, yellow: { duration: 1000, next: 'red' } };`",
      "Adding a 'red+amber' state later is just one more entry."
    ],
    [
      "Keep one state value",
      "`const [light, setLight] = useState('red');` Everything else (which lamp is lit) is derived.",
      "One source of truth avoids out-of-sync lamps."
    ],
    [
      "Schedule the next light in an effect",
      "`useEffect(() => { const id = setTimeout(() => setLight(LIGHTS[light].next), LIGHTS[light].duration); return () => clearTimeout(id); }, [light]);`",
      "Each state sets exactly one timer with its own duration."
    ],
    [
      "Add pause and resume",
      "Add `paused` state and `if (paused) return;` at the top of the effect, with `paused` in the dependency array. For exact resume, store `startedAt` and compute the remaining time.",
      "Pausing then becomes 'do not schedule'."
    ],
    [
      "Render accessibly",
      "Lamps in fixed positions (red top, yellow middle, green bottom), the active one bright, plus `<p aria-live=\"polite\">Light is {light}</p>` or a visually hidden equivalent.",
      "Position and text mean colour is not the only cue."
    ],
    [
      "Test timing without waiting",
      "Use fake timers (`vi.useFakeTimers()` in Vitest) and advance time to check each transition.",
      "Tests run instantly and deterministically."
    ]
  ],
  detail: {
    gives: "A clean, data-driven cycle with no leaked or duplicate timers, easy to extend and test.",
    not: "Browser timers are not precise; for a real signal system you would use a dedicated controller, not a web page."
  },
  tables: [
    {
      at: 3,
      title: "setTimeout per state versus setInterval",
      head: ["", "setTimeout per state", "setInterval"],
      rows: [
        ["Different durations per light", "Natural", "Awkward (tick counting)"],
        ["Pause", "Do not schedule", "Clear and recreate"],
        ["Cleanup", "clearTimeout in effect", "clearInterval in effect"],
        ["Readability", "Each state's rule is clear", "Logic spread across ticks"]
      ],
      note: "Both need cleanup; timeout-per-state fits state machines best."
    }
  ],
  more: {
    3: {
      how: "Simulate the cycle over 10 seconds without real timers:",
      lang: "js",
      code: "const LIGHTS = {\n  red: { duration: 4000, next: 'green' },\n  green: { duration: 3000, next: 'yellow' },\n  yellow: { duration: 1000, next: 'red' },\n};\nlet light = 'red', t = 0;\nconst log = [];\nwhile (t < 10000) {\n  log.push(t / 1000 + 's ' + light);\n  t += LIGHTS[light].duration;\n  light = LIGHTS[light].next;\n}\nconsole.log(log.join(' | '));",
      out: "0s red | 4s green | 7s yellow | 8s red",
      see: "Each state's duration and next state come from the data; no if/else chain needed."
    }
  },
  staff: [
    "Once you're comfortable with the basic version, extract a generic `useStateMachine(config)` hook that handles timed transitions, pause and resume, reusable for carousels and onboarding tours.",
    "Account for hidden tabs: browsers throttle timers in background tabs, so compute the current state from elapsed time when the tab becomes visible again if accuracy matters.",
    "Keep announcements calm: announcing every change every few seconds can be tiring; offer a setting or announce only on user action.",
    "Test transitions with fake timers and include an unmount test to prove no timers leak."
  ],
  deeper: {
    titles: [
      "A reusable timed state machine hook",
      "Timer throttling in hidden tabs",
      "Calm announcements",
      "Fake-timer and unmount tests"
    ],
    next: ["counter-quantity-stepper", "useeffect-deps-cleanup", "strictmode-double-effects"]
  },
  practice: {
    title: "Build in three steps",
    after: 3,
    points: [
      ["Data", "LIGHTS config with duration and next."],
      ["Effect", "setTimeout keyed on light, clearTimeout cleanup."],
      ["Extras", "Pause, accessible text, fake-timer test."]
    ]
  },
  senior: {
    layers: {
      title: "Traffic light bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Lights skip or change too fast in dev", "No cleanup; StrictMode created two timers", "Return clearTimeout from the effect"],
        ["Warning about updating unmounted component / leak", "Timer survives unmount", "Cleanup"],
        ["All lights same duration", "Single setInterval", "Timeout per state from config"],
        ["Resume restarts the full duration", "Remaining time not tracked", "Store startedAt, compute remaining"],
        ["Colour-blind users cannot tell", "Colour only", "Fixed positions and text"]
      ],
      note: "Model as data, one timer per state, always clean up."
    },
    groups: [
      [
        "Effect shape",
        [
          ["Dependencies", "[light, paused]."],
          ["Cleanup", "clearTimeout(id)."]
        ]
      ]
    ],
    measure: [
      "Unit tests with fake timers for each transition and for pause."
    ],
    code: {
      lang: "js",
      src: "const LIGHTS = { red: 4000, green: 3000, yellow: 1000 };\nconst cycle = Object.values(LIGHTS).reduce((a, b) => a + b, 0);\nconsole.log('full cycle:', cycle / 1000 + 's');",
      see: "`full cycle: 8s`. Durations live in data, so changing them changes the cycle."
    },
    add: "A strong answer models the cycle as a config-driven state machine, schedules one timeout per state in an effect keyed on the light, cleans up, supports pause and accurate resume, uses accessible cues beyond colour and tests with fake timers."
  },
  sources: [
    ["React Docs: Synchronizing with Effects", "https://react.dev/learn/synchronizing-with-effects"],
    ["MDN: setTimeout", "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout"],
    ["Vitest: Fake timers (vi.useFakeTimers)", "https://vitest.dev/api/vi.html#vi-usefaketimers"]
  ],
  code: `import { useEffect, useState } from 'react';

const LIGHTS = {
  red:    { duration: 4000, next: 'green' },
  green:  { duration: 3000, next: 'yellow' },
  yellow: { duration: 1000, next: 'red' },
};
const ORDER = ['red', 'yellow', 'green'];   // top to bottom on the pole

export function TrafficLight() {
  const [light, setLight] = useState('red');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;                       // paused: schedule nothing
    const id = setTimeout(() => setLight(LIGHTS[light].next), LIGHTS[light].duration);
    return () => clearTimeout(id);            // cleanup: no leaks, no double timers
  }, [light, paused]);

  return (
    <div>
      <div className="pole" role="img" aria-label={\`Traffic light showing \${light}\`}>
        {ORDER.map((c) => (
          <span key={c} className={\`lamp \${c} \${c === light ? 'on' : ''}\`} />
        ))}
      </div>
      <p aria-live="polite">Light is {light}</p>
      <button type="button" onClick={() => setPaused((p) => !p)}>
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}

/* CSS
.pole { display: grid; gap: 8px; width: 60px; padding: 8px; background: #111; border-radius: 12px; }
.lamp { width: 44px; height: 44px; border-radius: 50%; opacity: 0.25; }
.lamp.red { background: #ef4444; } .lamp.yellow { background: #f59e0b; } .lamp.green { background: #22c55e; }
.lamp.on { opacity: 1; box-shadow: 0 0 16px currentColor; }
*/`,
  walk: [
    "`LIGHTS` is the state machine: each light's duration and the next light.",
    "The effect sets one timeout for the current light and returns clearTimeout, so changing light or unmounting never leaves stray timers.",
    "When paused, the effect returns early and schedules nothing; resuming re-runs the effect.",
    "Lamps are drawn in fixed positions with the active one fully opaque; the pole has a text label.",
    "A polite live region states the current light for screen reader users."
  ],
  blocks: {
    main: ["jsx", "Config-driven traffic light with timeout per state, cleanup and pause"],
    intro: "Simulate the state machine without waiting:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Ten seconds of the cycle",
        src: "const LIGHTS = {\n  red: { duration: 4000, next: 'green' },\n  green: { duration: 3000, next: 'yellow' },\n  yellow: { duration: 1000, next: 'red' },\n};\nlet light = 'red', t = 0;\nconst log = [];\nwhile (t < 10000) {\n  log.push(t / 1000 + 's ' + light);\n  t += LIGHTS[light].duration;   // stay for this light's duration\n  light = LIGHTS[light].next;    // then move to the next\n}\nconsole.log(log.join(' | '));",
        out: "0s red | 4s green | 7s yellow | 8s red",
        notes: [
          "Fake timers in tests let you check the real component the same way."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "t", label: "Seconds elapsed", min: 0, max: 16, value: 5 },
      { id: "cleanup", label: "Effect cleanup (0 = missing, 1 = present)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const pos = v.t % 8;
      const light = pos < 4 ? 'red' : pos < 7 ? 'green' : 'yellow';
      const note = v.cleanup ? '' : ' <b style=\"color:#f87171\">In StrictMode, two timers run, so lights skip states.</b>';
      return `At ${v.t}s the light is <b>${light}</b>.${note}`;
    }
  },
  exercises: [
    [
      "Why not setInterval?",
      "Why is setInterval awkward here?",
      "Durations differ.",
      "Each light lasts a different time; setInterval uses one fixed delay, so you would need to count ticks. A timeout per state uses each duration directly."
    ],
    [
      "Lights skipping in development",
      "In development, lights sometimes skip yellow. What is the likely bug?",
      "StrictMode runs effects twice.",
      "The effect has no cleanup, so two timers are scheduled. Return () => clearTimeout(id)."
    ],
    [
      "Accurate resume",
      "Pausing 2 s into a 3 s green, then resuming, should give 1 s more of green. How?",
      "Track time.",
      "Store when the current light started; on pause store the remaining time; on resume schedule a timeout for the remaining time instead of the full duration."
    ]
  ],
  myths: [
    ["setInterval is the obvious choice for cycles.", "Different durations per state fit setTimeout per state better."],
    ["Cleanup is optional for timers.", "Missing cleanup leaks timers and causes double timers in StrictMode."],
    ["Store each lamp's on/off in state.", "Store one current light; derive the lamps."],
    ["Timers are exact.", "They can fire late, especially in background tabs."],
    ["Colour alone is fine for lights.", "Position and text help colour-blind users."]
  ],
  mistakes: [
    "Nested if/else instead of a config.",
    "No effect cleanup.",
    "Multiple pieces of state for lamps.",
    "setInterval with tick counting.",
    "Colour-only indication."
  ],
  say: "I model the lights as a small state machine in data: each light has a duration and a next light. I keep one piece of state, the current light, and derive the lamps from it. A useEffect keyed on the light schedules one setTimeout for that light's duration that sets the next light, and returns clearTimeout as cleanup, so changing light, unmounting or StrictMode's double-run never leaves extra timers. setTimeout per state fits better than setInterval because the durations differ. Pause is a flag that makes the effect schedule nothing; for exact resume I store when the light started and use the remaining time. I draw lamps in fixed positions with text and a polite live region so colour isn't the only cue, and I test transitions with fake timers.",
  follow: [
    "Close with: data for the rules, one timer per state, always clean up.",
    ["How would you add a pedestrian button?", "Add a requested flag; when green ends, go to a 'walk' state if requested, again just data plus one condition."],
    ["How do background tabs affect it?", "Timers are throttled; compute the state from elapsed time on visibilitychange if accuracy matters."],
    ["Would useReducer help?", "Yes for more events (pause, resume, request), with a reducer as the state machine."],
    ["What about XState?", "A library for larger state machines with visualisation; overkill here but useful for complex flows."]
  ],
  check: [
    ["What should the effect return?", "A cleanup that clears the timeout."],
    ["Why keep only one state value?", "The lamps can be derived from the current light, avoiding inconsistency."]
  ],
  quiz: [
    ["Which hook schedules the timer?", "useEffect."],
    ["What are the effect's dependencies?", "The current light (and paused)."],
    ["How do you test timing quickly?", "With fake timers, advancing time manually."],
    ["What causes double timers in development?", "StrictMode running effects twice without cleanup."]
  ],
  keys: [
    "Config-driven state machine: duration and next per light.",
    "One state value; derive the lamps.",
    "setTimeout per state in useEffect with clearTimeout cleanup.",
    "Pause by not scheduling; accessible cues beyond colour."
  ],
  moreKeys: [
    "Track remaining time for accurate resume.",
    "Test with fake timers."
  ],
  rule: "Rules in data, one timer per state, always clean up.",
  portal: {
    good: [
      "Config state machine { red: { duration, next } }; one state value; useEffect keyed on light sets setTimeout and returns clearTimeout.",
      "Pause by skipping scheduling (track remaining time for resume); fixed lamp positions + text; fake timers in tests."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "timers", "state machines"],
      src: "useEffect(() => {\n  const id = setTimeout(() => setLight(LIGHTS[light].next), LIGHTS[light].duration);\n  return () => clearTimeout(id);\n}, [light]);"
    }
  }
});
