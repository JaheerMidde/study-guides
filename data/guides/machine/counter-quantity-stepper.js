registerGuide("counter-quantity-stepper", {
  id: "counter-quantity-stepper",
  track: "machine",
  order: 1,
  level: "Easy",
  title: "Counter / Quantity Stepper (step, min, max)",
  concepts: ["react", "state", "forms", "accessibility", "machine coding"],
  build: {
    time: "20 min",
    needs: [
      "Plus and minus buttons that stop at min and max",
      "Typing a number, corrected when the field loses focus",
      "A parent can control the value",
      "Works with the keyboard and has labels"
    ]
  },
  goal: "You will be able to build a quantity stepper (minus button, number, plus button) in React that respects a step, a minimum and a maximum, lets users type a value, disables buttons at the limits, works with the keyboard and screen readers, and can be used controlled or uncontrolled.",
  expects: "This is a warm-up machine-coding round. The interviewer watches how you plan: state first, then the clamping logic, then edge cases (typing, decimals, empty input), then accessibility. A small, correct, well-explained component beats a fancy one.",
  ask: [
    "Build a quantity stepper with min, max and step.",
    "What happens if the user types 999 when the maximum is 10?",
    "How do you make it accessible?",
    "How would you let a parent control the value?"
  ],
  words: [
    ["Stepper", "A small control with minus and plus buttons around a number, common for cart quantities."],
    ["State", "The current value the component remembers, stored with useState."],
    ["Clamp", "Forcing a number into a range: below min becomes min, above max becomes max."],
    ["Step", "How much each button press changes the value, such as 1 or 0.5."],
    ["Controlled component", "The parent owns the value and passes `value` and `onChange`; the stepper just displays and reports changes."],
    ["Uncontrolled component", "The stepper keeps its own state, starting from `defaultValue`."],
    ["Draft value", "The text being typed, kept separately so the user can type freely before it is validated."],
    ["Commit", "Turning the typed text into a valid number, usually on blur or Enter."],
    ["Disabled state", "Buttons that cannot be pressed at the limits, shown greyed out and announced as disabled."],
    ["role=\"spinbutton\"", "The ARIA role for a number you can step up and down; native `<input type=\"number\">` already has it."],
    ["aria-label", "A name for icon-only buttons, such as 'Decrease quantity'."],
    ["Floating point error", "0.1 + 0.2 is 0.30000000000000004 in JavaScript, which matters for decimal steps."]
  ],
  like: [
    "A thermostat dial with stops",
    "Each click turns the temperature up or down by one step, but the dial physically stops at the lowest and highest settings. You can also type an exact number, and if you type something silly, it snaps back to the nearest allowed setting.",
    [
      ["Plus and minus", "Clicks on the dial."],
      ["min and max", "The dial's physical stops."],
      ["step", "How far one click turns it."],
      ["Clamp on commit", "Snapping a typed value back into range."]
    ]
  ],
  flow: [
    "Store the value in state",
    "Write a clamp(value, min, max) helper",
    "Plus/minus: clamp(value ± step) and disable at limits",
    "Typing: keep a draft, commit on blur or Enter",
    "Accessibility: labels, keyboard arrows, announced value"
  ],
  who: ["state", "clamp", "disable at limits", "draft and commit", "accessible names"],
  read: "Keep the number in state, change it by step with a clamp so it never leaves min to max, disable buttons at the limits, let users type into a draft that is validated on blur or Enter, and give buttons accessible names.",
  explain: [
    "Start by saying the plan out loud: the component needs a value, a way to change it by a step, and rules that keep it between min and max. That rule is one tiny helper, `clamp(n, min, max)`, which returns min if n is too small, max if too large, otherwise n. Every change goes through it, so the value can never become invalid.",
    "The buttons call `setValue(v => clamp(v - step, min, max))` and `setValue(v => clamp(v + step, min, max))`. Using the updater form avoids stale values if clicks come quickly. Disable the minus button when the value equals min and the plus button at max, so users can see the limit. For typing, keep a separate draft string: users must be able to clear the field or type '1' on the way to '12' without it snapping back immediately. When the input loses focus or Enter is pressed, parse the draft; if it is not a number, revert; otherwise clamp and save.",
    "Accessibility completes it. A native `<input type=\"number\">` already has the spinbutton role and supports arrow keys, but you still label it ('Quantity') and give the icon buttons names like 'Decrease quantity'. For decimal steps, round the result to the step's precision to avoid floating point surprises. Finally, support both controlled use (`value` and `onChange` from a parent such as a cart) and uncontrolled use (`defaultValue`), which interviewers often ask about as a follow-up."
  ],
  steps: [
    [
      "State and clamp",
      "`const [value, setValue] = useState(defaultValue); const clamp = (n) => Math.min(max, Math.max(min, n));`",
      "One helper used everywhere means one place where the rules live."
    ],
    [
      "Buttons",
      "`<button aria-label=\"Decrease quantity\" disabled={value <= min} onClick={() => setValue(v => clamp(v - step))}>−</button>` and the same for plus.",
      "Updater functions keep rapid clicks correct."
    ],
    [
      "Typing with a draft",
      "Keep `draft` as a string synced from value. On change, update the draft only. On blur or Enter, `const n = Number(draft); if (Number.isNaN(n) || draft.trim() === '') setDraft(String(value)); else setValue(clamp(n));`",
      "Users can type freely; validation happens when they finish."
    ],
    [
      "Decimals",
      "Round to the step's decimals: `const decimals = (String(step).split('.')[1] || '').length; const round = (n) => Number(n.toFixed(decimals));`",
      "Avoids showing 0.30000000000000004."
    ],
    [
      "Accessibility",
      "Use a visible `<label>` for the input, `inputMode=\"numeric\"` for mobile keyboards, aria-labels on buttons, and keep `type=\"number\"` or add ArrowUp/ArrowDown handling.",
      "Screen readers announce 'Quantity, 2, spin button'."
    ],
    [
      "Controlled and uncontrolled",
      "If a `value` prop is given, use it and call `onChange`; otherwise use internal state. A small `useControllableState` helper keeps this tidy.",
      "Carts usually control the quantity; standalone demos do not need to."
    ]
  ],
  detail: {
    gives: "A reliable stepper that never shows an invalid value, works for mouse, keyboard and screen reader users, and fits into forms and carts.",
    not: "Clamping in the UI does not replace server validation; the server must still check quantities and stock."
  },
  tables: [
    {
      at: 3,
      title: "Edge cases to handle",
      head: ["Input", "Behaviour"],
      rows: [
        ["Click minus at min", "Button disabled; value stays min"],
        ["Type 999 with max 10", "On blur, clamps to 10"],
        ["Clear the field and blur", "Reverts to the last valid value"],
        ["Type 'abc'", "Reverts on blur"],
        ["Step 0.1 from 0.2", "Shows 0.3, not 0.30000000000000004"]
      ],
      note: "Say these out loud in the interview; they show you think about real users."
    }
  ],
  more: {
    3: {
      how: "The clamping and commit logic, testable without React:",
      lang: "js",
      code: "const clamp = (n, min, max) => Math.min(max, Math.max(min, n));\nfunction commit(draft, current, min, max) {\n  const n = Number(draft);\n  if (draft.trim() === '' || Number.isNaN(n)) return current;\n  return clamp(n, min, max);\n}\nconsole.log(commit('999', 3, 1, 10));\nconsole.log(commit('', 3, 1, 10));\nconsole.log(commit('abc', 3, 1, 10));\nconsole.log(commit('7', 3, 1, 10));",
      out: "10\n3\n3\n7",
      see: "Out-of-range values clamp; empty or invalid text reverts to the current value."
    }
  },
  staff: [
    "Once you're comfortable with the basics, extract the logic into a hook (`useStepper({ min, max, step })`) so the same rules power different looks.",
    "Debounce or batch server updates for cart quantities, so rapid clicks send one request rather than ten.",
    "Support long-press acceleration on touch devices only if needed, and make sure it stops reliably on pointer up or cancel.",
    "Write unit tests for the pure helpers (clamp, commit, round) and one interaction test for keyboard use."
  ],
  deeper: {
    titles: [
      "A reusable useStepper hook",
      "Batching cart quantity updates",
      "Long-press acceleration done safely",
      "Testing the pure helpers"
    ],
    next: ["toggle-switch", "controlled-vs-uncontrolled", "state"]
  },
  practice: {
    title: "Build it in 15 minutes",
    after: 2,
    points: [
      ["5 min", "State, clamp and two buttons."],
      ["5 min", "Typing with draft and commit."],
      ["5 min", "Disabled states, labels, decimals."]
    ]
  },
  senior: {
    layers: {
      title: "Stepper bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Value goes below min", "No clamp on button handler", "Clamp every change"],
        ["Cannot clear the field to type", "Validating on every keystroke", "Draft string, commit on blur/Enter"],
        ["Shows 0.30000000000000004", "Floating point addition", "Round to step decimals"],
        ["Screen reader says 'button'", "Icon buttons without names", "aria-label on each button"],
        ["Fast clicks lose increments", "Using value instead of updater", "setValue(v => ...)"]
      ],
      note: "A clamp helper, a draft and labels solve almost everything."
    },
    groups: [
      [
        "Interview order",
        [
          ["First", "Working buttons with clamp."],
          ["Then", "Typing, edge cases, accessibility, controlled mode."]
        ]
      ]
    ],
    measure: [
      "Unit tests for helpers; keyboard test with Tab and arrows."
    ],
    code: {
      lang: "js",
      src: "const step = 0.1;\nconst decimals = (String(step).split('.')[1] || '').length;\nconsole.log(0.2 + step, '->', Number((0.2 + step).toFixed(decimals)));",
      see: "`0.30000000000000004 -> 0.3`. Rounding to the step's precision hides floating point noise."
    },
    add: "A strong answer plans state and a clamp helper first, uses updater functions, disables at limits, separates draft text from the committed value, rounds decimals, labels everything, and supports controlled and uncontrolled use."
  },
  sources: [
    ["React Docs: useState", "https://react.dev/reference/react/useState"],
    ["MDN: <input type=\"number\">", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/number"],
    ["W3C WAI: Spinbutton Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/"]
  ],
  code: `import { useEffect, useId, useState } from 'react';

export function QuantityStepper({ min = 1, max = 10, step = 1, defaultValue = min, value: controlled, onChange, label = 'Quantity' }) {
  const isControlled = controlled !== undefined;
  const [internal, setInternal] = useState(defaultValue);
  const value = isControlled ? controlled : internal;
  const [draft, setDraft] = useState(String(value));
  const id = useId();

  const decimals = (String(step).split('.')[1] || '').length;
  const clamp = (n) => Math.min(max, Math.max(min, Number(n.toFixed(decimals))));

  function update(next) {
    const v = clamp(next);
    if (!isControlled) setInternal(v);
    onChange?.(v);
  }

  useEffect(() => { setDraft(String(value)); }, [value]);   // keep the text in sync

  function commit() {
    const n = Number(draft);
    if (draft.trim() === '' || Number.isNaN(n)) setDraft(String(value)); // revert
    else update(n);
  }

  return (
    <div className="stepper">
      <label htmlFor={id}>{label}</label>
      <button type="button" aria-label={\`Decrease \${label.toLowerCase()}\`}
        disabled={value <= min} onClick={() => update(value - step)}>−</button>
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); }} />
      <button type="button" aria-label={\`Increase \${label.toLowerCase()}\`}
        disabled={value >= max} onClick={() => update(value + step)}>+</button>
    </div>
  );
}

// Controlled use in a cart
// <QuantityStepper value={item.qty} onChange={(q) => setQty(item.id, q)} max={item.stock} />`,
  walk: [
    "The component works controlled (value and onChange props) or uncontrolled (internal state from defaultValue).",
    "`clamp` keeps every value within min and max and rounds to the step's decimals.",
    "`update` is the single place values change; it clamps, stores (if uncontrolled) and notifies the parent.",
    "The input shows a draft string so users can type freely; `commit` validates on blur or Enter and reverts invalid text.",
    "Buttons are disabled at the limits and have accessible names; the label is linked to the input with useId."
  ],
  blocks: {
    main: ["jsx", "Accessible quantity stepper with clamp, draft input and controlled mode"],
    intro: "The core logic as pure functions you can test:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Clamp and commit",
        src: "const clamp = (n, min, max) => Math.min(max, Math.max(min, n));\nfunction commit(draft, current, min, max) {\n  const n = Number(draft);\n  if (draft.trim() === '' || Number.isNaN(n)) return current; // revert invalid text\n  return clamp(n, min, max);\n}\nconsole.log(commit('999', 3, 1, 10));\nconsole.log(commit('', 3, 1, 10));\nconsole.log(commit('abc', 3, 1, 10));\nconsole.log(commit('7', 3, 1, 10));",
        out: "10\n3\n3\n7",
        notes: [
          "Testing helpers like these is quicker than testing through the UI."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "value", label: "Current value", min: 0, max: 12, value: 10 },
      { id: "max", label: "max", min: 5, max: 12, value: 10 }
    ],
    run: v => {
      const val = Math.min(v.max, Math.max(1, v.value));
      return `Shown: <b>${val}</b> (min 1, max ${v.max}). Minus ${val <= 1 ? '<b style=\"color:#f87171\">disabled</b>' : 'enabled'}, plus ${val >= v.max ? '<b style=\"color:#f87171\">disabled</b>' : 'enabled'}.`;
    }
  },
  exercises: [
    [
      "Typing out of range",
      "The user types 50 when max is 10 and tabs away. What should happen?",
      "When do you validate?",
      "On blur the draft is committed: 50 is clamped to 10."
    ],
    [
      "Why a draft?",
      "Why not validate on every keystroke?",
      "Think about typing 12 when min is 5.",
      "Typing '1' first would snap to 5 before the user types '2'. A draft lets them finish typing."
    ],
    [
      "Controlled stepper",
      "How does a cart control the quantity while the stepper handles the UI?",
      "Props.",
      "Pass value={qty} and onChange={setQty}; the stepper calls onChange with clamped values and does not keep its own state."
    ]
  ],
  myths: [
    ["type=\"number\" enforces min and max.", "Users can still type outside the range; clamp on commit."],
    ["Disabling buttons is enough validation.", "Typed values and the server still need checks."],
    ["Floating point steps just work.", "0.1 steps need rounding to avoid long decimals."],
    ["Icon buttons are self-explanatory.", "Screen readers need aria-labels."],
    ["Using value directly in handlers is fine.", "Updater functions avoid stale values on rapid clicks."]
  ],
  mistakes: [
    "No clamping on button clicks.",
    "Validating on every keystroke.",
    "Unlabelled minus/plus buttons.",
    "Ignoring decimal rounding.",
    "Mixing controlled and uncontrolled state incorrectly."
  ],
  say: "I'd start with state for the value and a clamp helper that keeps any number between min and max, and route every change through one update function. The minus and plus buttons call update with value minus or plus step, and are disabled at the limits. For typing I keep a separate draft string so users can clear the field or type multi-digit numbers, and commit on blur or Enter: empty or non-numeric text reverts, otherwise the number is clamped. For decimal steps I round to the step's precision to avoid floating point noise. Accessibility: a visible label linked to the input, aria-labels like 'Decrease quantity' on the buttons, and the native number input's spinbutton role and arrow keys. Finally I support controlled use with value and onChange, for carts, and uncontrolled use with defaultValue, and the server still validates the quantity.",
  follow: [
    "Close with: one clamp, one update path, a draft for typing, and labels.",
    ["How would you handle long-press to repeat?", "Start an interval on pointerdown, clear it on pointerup, pointercancel and pointerleave."],
    ["Why useId?", "It generates a stable, unique id to link the label and input, even when several steppers are on the page."],
    ["How do you prevent too many cart API calls?", "Debounce the onChange that triggers the request, or send updates in batches."],
    ["Why not role=\"spinbutton\" on a div?", "The native input already has the role and keyboard support; custom roles need everything reimplemented."]
  ],
  check: [
    ["What does clamp do?", "Keeps a number within min and max."],
    ["Why use setValue(v => v + step)?", "So rapid updates always use the latest value."]
  ],
  quiz: [
    ["When should a typed value be validated?", "On commit: blur or Enter."],
    ["How do you avoid 0.30000000000000004?", "Round to the step's number of decimals."],
    ["What makes a component controlled?", "The parent passes value and onChange."],
    ["What should the minus button do at min?", "Be disabled."]
  ],
  keys: [
    "State plus a clamp helper; every change goes through it.",
    "Disable buttons at limits; use updater functions.",
    "Draft text for typing, commit on blur or Enter.",
    "Label input and buttons; support controlled and uncontrolled."
  ],
  moreKeys: [
    "Round decimal steps.",
    "Server validates too."
  ],
  rule: "One clamp, one update path, type freely, commit carefully.",
  portal: {
    good: [
      "State + clamp(min,max) for every change; disable buttons at limits; updater functions for rapid clicks.",
      "Draft text committed on blur/Enter (revert invalid), round decimal steps, aria-labels, controlled (value/onChange) or uncontrolled."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "machine coding", "forms"],
      src: "const clamp = (n) => Math.min(max, Math.max(min, n));\n<button disabled={value <= min} onClick={() => update(value - step)}>−</button>"
    }
  }
});
