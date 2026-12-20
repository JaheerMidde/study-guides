registerGuide("toggle-switch", {
  id: "toggle-switch",
  track: "machine",
  order: 2,
  level: "Easy",
  title: "Toggle Switch",
  concepts: ["react", "accessibility", "forms", "css", "machine coding"],
  build: {
    time: "15 min",
    needs: [
      "Turns on and off by click, Space and Enter",
      "Uses role=\"switch\" or a real checkbox",
      "Disabled state",
      "Visible focus and a label"
    ]
  },
  goal: "You will be able to build an on/off toggle switch that looks like a sliding switch, is announced correctly by screen readers ('Wi-Fi, switch, on'), works with Space and Enter, has a visible focus style, supports disabled and controlled states, and can submit with a form.",
  expects: "The interviewer wants to see you pick the right semantics (a button with role=\"switch\" and aria-checked, or a styled checkbox), handle the label properly, keep animation optional, and make the component work for keyboard and screen reader users, not just look right.",
  ask: [
    "Build a toggle switch.",
    "Which HTML and ARIA would you use, and why?",
    "How does a screen reader know whether it is on or off?",
    "How would this work inside a form?"
  ],
  words: [
    ["Toggle switch", "A control with two states, on and off, that takes effect immediately, like a light switch."],
    ["role=\"switch\"", "The ARIA role for an on/off control. Screen readers announce it as 'switch, on' or 'switch, off'."],
    ["aria-checked", "Tells assistive technology whether the switch is on (`true`) or off (`false`)."],
    ["Checkbox", "`<input type=\"checkbox\">` is also an on/off control; it can be styled as a switch and submits with forms natively."],
    ["Label", "The visible text naming the switch, such as 'Email notifications'. It must be programmatically linked."],
    ["Controlled", "The parent passes `checked` and `onChange`; the switch displays it."],
    ["Track and thumb", "The visual parts: the rounded background (track) and the circle that slides (thumb)."],
    ["Focus-visible", "The focus style shown to keyboard users."],
    ["Disabled", "Cannot be toggled; announced as dimmed or unavailable."],
    ["Hidden input", "An `<input type=\"hidden\">` that carries the switch value when a form is submitted, used with a button-based switch."],
    ["prefers-reduced-motion", "A user setting to reduce animation; the thumb can jump instead of slide."],
    ["Switch vs checkbox", "A switch takes effect immediately; a checkbox is usually confirmed with a submit button."]
  ],
  like: [
    "A light switch on the wall",
    "You flip it and the light changes straight away, you can feel which way it is pointing, and it has a label underneath saying which room it controls. A good digital switch is the same: immediate, clearly on or off, and labelled.",
    [
      ["role=\"switch\"", "Telling everyone it is a light switch, not a doorbell."],
      ["aria-checked", "Which way the switch is pointing."],
      ["Label", "The sticker saying which light it controls."],
      ["Focus ring", "A little glow so you can find it in the dark."]
    ]
  ],
  flow: [
    "Choose semantics: button role=\"switch\" or a checkbox styled as a switch",
    "Link a visible label",
    "Toggle state on click; Space/Enter work because it is a button or checkbox",
    "Reflect state with aria-checked (or the checkbox's checked)",
    "Style track, thumb, focus, disabled, and respect reduced motion"
  ],
  who: ["right semantics", "label", "aria-checked", "keyboard for free", "focus and motion"],
  read: "Build the switch on a native element: a `<button role=\"switch\" aria-checked>` or an `<input type=\"checkbox\" role=\"switch\">`. Link a visible label, toggle the state on click, let the native element give you keyboard support, style the track, thumb and focus, and add a hidden input or use the checkbox for forms.",
  explain: [
    "A toggle switch is just an on/off control, but it is easy to build one that only works with a mouse. If you make it from a `<div>` with an onClick, keyboard users cannot reach it and screen readers do not know what it is or whether it is on. Start from a native element instead. The simplest robust choice is a `<button type=\"button\" role=\"switch\" aria-checked={on}>`: buttons are focusable and respond to Space and Enter, the switch role makes screen readers say 'switch', and aria-checked tells them 'on' or 'off'. Another good option is `<input type=\"checkbox\" role=\"switch\">` styled to look like a switch, which also submits with forms by itself.",
    "The label matters as much as the control. Put visible text next to it and link them: wrap both in a `<label>` for a checkbox, or use `aria-labelledby` pointing at the text for a button. Do not change the label to 'On' and 'Off'; the state is already announced, and the label should say what the switch controls ('Dark mode').",
    "Styling is the fun part: a rounded track and a circular thumb that moves with `transform: translateX()` when on. Use a strong `:focus-visible` outline, show disabled states clearly, and make sure on and off differ by more than colour (thumb position does this). Wrap the slide animation in `prefers-reduced-motion: no-preference`. For React, support controlled use (`checked` and `onCheckedChange`) and, if the switch must submit with a form, render a hidden input carrying its value."
  ],
  steps: [
    [
      "Pick the element",
      "`<button type=\"button\" role=\"switch\" aria-checked={checked} onClick={() => setChecked(c => !c)}>`.",
      "Button gives focus, Space and Enter for free; role and aria-checked give the meaning."
    ],
    [
      "Link the label",
      "`<span id={labelId}>Email notifications</span>` and `aria-labelledby={labelId}` on the button. Clicking the text can also toggle it if you wrap both in a clickable container or use htmlFor with a checkbox.",
      "Screen readers announce 'Email notifications, switch, off'."
    ],
    [
      "Style the track and thumb",
      "The button is the track (`width: 44px; height: 24px; border-radius: 999px`), a span inside is the thumb, moved with `transform: translateX(20px)` when `[aria-checked=\"true\"]`.",
      "Styling from the aria attribute keeps visuals and semantics in sync."
    ],
    [
      "Focus, disabled and motion",
      "`:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }`, `:disabled { opacity: 0.5; cursor: not-allowed; }`, and only animate the thumb when `prefers-reduced-motion: no-preference`.",
      "Keep at least 3:1 contrast between the track and the background."
    ],
    [
      "Controlled and uncontrolled",
      "Accept `checked`, `defaultChecked` and `onCheckedChange`; if `checked` is provided, do not keep internal state.",
      "Settings pages usually control switches and save changes immediately."
    ],
    [
      "Forms",
      "With a button switch, render `<input type=\"hidden\" name={name} value={checked ? 'on' : 'off'} />`. With a checkbox switch, the native checkbox submits itself.",
      "Remember a switch should take effect immediately; if changes need confirming, a checkbox may be the better UI."
    ]
  ],
  detail: {
    gives: "A switch that looks polished and works for mouse, touch, keyboard and screen reader users, in settings pages and forms.",
    not: "role=\"switch\" on a div does not make it keyboard accessible. The native element provides focus and key handling."
  },
  tables: [
    {
      at: 1,
      title: "Choosing the element",
      head: ["Option", "Pros", "Cons"],
      rows: [
        ["<button role=\"switch\" aria-checked>", "Focus and keys for free, easy to style", "Needs a hidden input for forms"],
        ["<input type=\"checkbox\" role=\"switch\">", "Submits with forms, label via <label>", "Styling native checkboxes takes more CSS"],
        ["<div onClick>", "None", "Not focusable, no keyboard, no role or state"]
      ],
      note: "Both native options are fine; the div is not."
    }
  ],
  more: {
    2: {
      how: "Model what a screen reader announces from the attributes:",
      lang: "js",
      code: "function announce({ label, role, checked, disabled }) {\n  return [label, role, checked ? 'on' : 'off', disabled ? 'dimmed' : ''].filter(Boolean).join(', ');\n}\nconsole.log(announce({ label: 'Email notifications', role: 'switch', checked: false }));\nconsole.log(announce({ label: 'Dark mode', role: 'switch', checked: true, disabled: true }));",
      out: "Email notifications, switch, off\nDark mode, switch, on, dimmed",
      see: "The label names it, the role says what it is, aria-checked says its state."
    }
  },
  staff: [
    "Once you're comfortable with the component, provide it in the design system with consistent sizes, labels and focus styles, so product teams never rebuild it.",
    "For switches that save to a server, show optimistic state with a rollback and an error message if saving fails.",
    "Decide when to use a switch versus a checkbox: switches for immediate settings, checkboxes for choices confirmed with a submit button.",
    "Test with VoiceOver and NVDA; some screen readers announce switches slightly differently, so check the experience is clear."
  ],
  deeper: {
    titles: [
      "A design system Switch",
      "Optimistic saving with rollback",
      "Switch or checkbox?",
      "Screen reader testing"
    ],
    next: ["counter-quantity-stepper", "semantic-html-landmarks", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Build and verify",
    after: 3,
    points: [
      ["Mouse", "Click toggles it."],
      ["Keyboard", "Tab to it, Space toggles, focus visible."],
      ["Screen reader", "Announces label, switch, on/off."]
    ]
  },
  senior: {
    layers: {
      title: "Toggle switch mistakes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Cannot reach it with Tab", "Built from a div", "Use a button or checkbox"],
        ["Announced as 'button' with no state", "Missing role or aria-checked", "role=\"switch\" aria-checked"],
        ["Announced with no name", "Label not linked", "aria-labelledby or <label>"],
        ["Value missing on form submit", "Button switch without hidden input", "Hidden input or checkbox"],
        ["State shown only by colour", "Same thumb position for on and off", "Move the thumb; add icons if needed"]
      ],
      note: "Native element + role + state + label covers almost everything."
    },
    groups: [
      [
        "Keyboard",
        [
          ["Button", "Space and Enter toggle it."],
          ["Checkbox", "Space toggles it."]
        ]
      ]
    ],
    measure: [
      "Keyboard and screen reader checks; colour contrast of track and focus ring."
    ],
    code: {
      lang: "js",
      src: "let checked = false;\nconst toggle = () => (checked = !checked);\ntoggle();\nconsole.log('aria-checked =', String(checked));",
      see: "`aria-checked = true`. The attribute must always mirror the state."
    },
    add: "A strong answer chooses a native element with role switch and aria-checked (or a checkbox), links a label, styles from the state attribute with visible focus and reduced motion, supports controlled use and forms, and avoids colour-only state."
  },
  sources: [
    ["W3C WAI: Switch Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/switch/"],
    ["MDN: ARIA switch role", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role"],
    ["MDN: prefers-reduced-motion", "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion"]
  ],
  code: `import { useId, useState } from 'react';

export function Switch({ label, checked: controlled, defaultChecked = false, onCheckedChange, disabled = false, name }) {
  const isControlled = controlled !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const checked = isControlled ? controlled : internal;
  const labelId = useId();

  function toggle() {
    const next = !checked;
    if (!isControlled) setInternal(next);
    onCheckedChange?.(next);
  }

  return (
    <div className="switch-row">
      <span id={labelId} onClick={() => !disabled && toggle()}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={toggle}
        className="switch"
      >
        <span className="thumb" aria-hidden="true" />
      </button>
      {name && <input type="hidden" name={name} value={checked ? 'on' : 'off'} />}
    </div>
  );
}

/* CSS
.switch { width: 44px; height: 24px; border-radius: 999px; border: 0; padding: 2px;
          background: #9ca3af; cursor: pointer; }
.switch[aria-checked="true"] { background: #2563eb; }
.thumb { display: block; width: 20px; height: 20px; border-radius: 50%; background: white; }
.switch[aria-checked="true"] .thumb { transform: translateX(20px); }
.switch:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
.switch:disabled { opacity: 0.5; cursor: not-allowed; }
@media (prefers-reduced-motion: no-preference) { .thumb { transition: transform 150ms ease; } }
*/

// <Switch label="Email notifications" checked={prefs.email} onCheckedChange={(v) => save('email', v)} />`,
  walk: [
    "The control is a native button with role=\"switch\", so it is focusable and toggles with Space and Enter.",
    "aria-checked mirrors the state and aria-labelledby links the visible label, giving 'Email notifications, switch, off'.",
    "Clicking the label text also toggles it, as users expect.",
    "The component is controlled when `checked` is passed and uncontrolled otherwise.",
    "A hidden input carries the value for forms when `name` is given.",
    "CSS styles the track and thumb from aria-checked, shows a clear focus ring, a disabled look, and only animates for users who allow motion."
  ],
  blocks: {
    main: ["jsx", "Accessible Switch component with controlled mode and form support"],
    intro: "What a screen reader reads from the switch's attributes:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "From attributes to announcement",
        src: "function announce({ label, role, checked, disabled }) {\n  return [label, role, checked ? 'on' : 'off', disabled ? 'dimmed' : ''].filter(Boolean).join(', ');\n}\nconsole.log(announce({ label: 'Email notifications', role: 'switch', checked: false }));\nconsole.log(announce({ label: 'Dark mode', role: 'switch', checked: true, disabled: true }));",
        out: "Email notifications, switch, off\nDark mode, switch, on, dimmed",
        notes: [
          "Exact wording varies between screen readers, but these three pieces must be present."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "element", label: "Built on (0 = div, 1 = button role=switch)", min: 0, max: 1, value: 0 },
      { id: "checked", label: "State (0 = off, 1 = on)", min: 0, max: 1, value: 1 }
    ],
    run: v => v.element
      ? `<b style='color:#4ade80'>"Email notifications, switch, ${v.checked ? 'on' : 'off'}"</b> — focusable, Space toggles.`
      : "<b style='color:#f87171'>Not focusable, no role, no state.</b> Keyboard and screen reader users cannot use it."
  },
  exercises: [
    [
      "Choose semantics",
      "Why is `<div className=\"switch\" onClick={toggle}>` not acceptable?",
      "Think keyboard and screen reader.",
      "It is not focusable, ignores Space and Enter, and has no role or state for screen readers. Use a button with role=\"switch\" or a checkbox."
    ],
    [
      "Label text",
      "Should the label change from 'Notifications on' to 'Notifications off'?",
      "Is the state already announced?",
      "No. Keep a stable label ('Notifications'); aria-checked announces on or off."
    ],
    [
      "Form submission",
      "A settings form posts with a regular submit. How does a button-based switch send its value?",
      "Buttons do not submit values like inputs.",
      "Render a hidden input with the switch's name and value, or use a checkbox styled as a switch."
    ]
  ],
  myths: [
    ["role=\"switch\" makes any element accessible.", "You still need focus and keyboard support; use a native element."],
    ["Colour alone shows the state.", "Users with colour vision deficiency need another cue, like thumb position."],
    ["The label should say On/Off.", "The state is announced separately; the label names the setting."],
    ["Switches and checkboxes are interchangeable in UX.", "Switches act immediately; checkboxes usually need a submit."],
    ["Animations are harmless.", "Respect prefers-reduced-motion."]
  ],
  mistakes: [
    "Building it from a div.",
    "Forgetting aria-checked.",
    "No linked label.",
    "No focus style.",
    "Button switch without form value."
  ],
  say: "I build the switch on a native element: a button with type=\"button\", role=\"switch\" and aria-checked bound to the state, which gives focus and Space/Enter for free, or a checkbox with role=\"switch\" if it needs to submit natively. A visible label is linked with aria-labelledby, so screen readers say 'Email notifications, switch, off'; the label names the setting and never changes to On/Off. Clicking toggles the state with a single toggle function that supports controlled use via checked and onCheckedChange, or internal state. I style the track and thumb from the aria-checked attribute, move the thumb so state isn't colour-only, add a strong focus-visible outline and disabled styling, and only animate when prefers-reduced-motion allows. For forms, a hidden input carries the value.",
  follow: [
    "Close with: native element, switch role, live state, linked label.",
    ["When would you choose a checkbox instead?", "When the choice is confirmed later with a submit button, or native form submission matters."],
    ["How do you handle a failed save?", "Show the new state optimistically, then roll back and show an error if the request fails."],
    ["What about a loading state?", "Use aria-busy or disable briefly, and keep the label and state announced."],
    ["How large should the touch target be?", "At least 24×24 CSS px (WCAG 2.2), ideally around 44×44 including padding."]
  ],
  check: [
    ["Which attributes make a button a switch for screen readers?", "role=\"switch\" and aria-checked."],
    ["Why use a native button?", "It is focusable and responds to Space and Enter without extra code."]
  ],
  quiz: [
    ["What does aria-checked=\"true\" announce?", "On."],
    ["How do you link the visible label to a button switch?", "aria-labelledby pointing at the label's id."],
    ["How can a button switch submit with a form?", "With a hidden input carrying its value."],
    ["How should the state differ visually besides colour?", "Thumb position (and optionally icons)."]
  ],
  keys: [
    "Native button with role=\"switch\" and aria-checked (or a checkbox).",
    "Linked, stable label.",
    "Focus-visible, disabled and reduced-motion styles.",
    "Controlled/uncontrolled props and form support."
  ],
  moreKeys: [
    "Switch = immediate effect; checkbox = confirm later.",
    "State not by colour alone."
  ],
  rule: "Native element, switch role, live state, real label.",
  portal: {
    good: [
      "<button type=button role=switch aria-checked={on}> (or checkbox role=switch): focus and Space/Enter for free; aria-labelledby to a stable label.",
      "Style from aria-checked, move the thumb (not colour only), focus-visible, reduced motion, controlled props, hidden input for forms."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "machine coding"],
      src: "<button type=\"button\" role=\"switch\" aria-checked={on} aria-labelledby={id} onClick={() => setOn(!on)} />"
    }
  }
});
