registerGuide("otp-input", {
  id: "otp-input",
  track: "machine",
  order: 16,
  level: "Medium",
  title: "OTP / Verification Code Input",
  concepts: ["react", "forms", "accessibility", "focus management", "machine coding"],
  build: {
    time: "40 min",
    needs: [
      "Moves forward and back between boxes",
      "Pasting the whole code works",
      "Phone autofill works",
      "One clear label and error"
    ]
  },
  goal: "You will be able to build a six-digit code input that moves focus automatically as digits are typed, handles Backspace and arrow keys, accepts a pasted code into all boxes at once, supports SMS autofill on phones, and stays accessible, or use the simpler single-input approach and explain the trade-off.",
  expects: "Interviewers want careful focus management, paste handling, input restrictions (digits only), mobile autofill (autocomplete=\"one-time-code\" and inputMode=\"numeric\"), accessible labelling, and a clean way to submit when complete. Mentioning the single-input alternative shows maturity.",
  ask: [
    "Build a 6-digit OTP input with one box per digit.",
    "What happens when the user pastes '123456' into the first box?",
    "How should Backspace behave in an empty box?",
    "How do you make SMS autofill work on phones?"
  ],
  words: [
    ["OTP", "One-time password: a short code sent by SMS, email or an app to verify the user."],
    ["Segmented input", "One input box per digit."],
    ["Single input", "One input with letter spacing styled to look like boxes; simpler and very robust."],
    ["Auto-advance", "Moving focus to the next box after a digit is typed."],
    ["Backspace behaviour", "In an empty box, Backspace moves to the previous box and clears it."],
    ["Paste handling", "Reading the clipboard text, keeping digits, and filling all boxes."],
    ["autocomplete=\"one-time-code\"", "Lets iOS and Android suggest the code from an SMS above the keyboard."],
    ["inputMode=\"numeric\"", "Shows a number keypad on phones without the quirks of type=\"number\"."],
    ["WebOTP API", "`navigator.credentials.get({ otp: { transport: ['sms'] } })` reads a specially formatted SMS on Android Chrome."],
    ["aria-label per box", "'Digit 1 of 6' so screen reader users know where they are."],
    ["role=\"group\"", "Groups the boxes with a single label like 'Verification code'."],
    ["Auto-submit", "Submitting when all digits are filled, while still offering a button."]
  ],
  like: [
    "Filling in a row of boxes on a form",
    "When you write a code into boxes on a paper form, your pen moves to the next box after each digit. If you make a mistake, you go back one box. If someone hands you a sticker with the whole code, you stick it across all the boxes at once.",
    [
      ["Auto-advance", "Pen moving to the next box."],
      ["Backspace", "Going back one box to fix a mistake."],
      ["Paste", "The sticker covering all boxes."],
      ["one-time-code autofill", "The code already printed on the sticker by your phone."]
    ]
  ],
  flow: [
    "State: array of 6 digits",
    "Typing a digit: store it, focus next",
    "Backspace: clear current, or move back if empty; arrows move",
    "Paste: take digits, fill boxes, focus the last filled",
    "When complete: call onComplete; autofill and a11y attributes"
  ],
  who: ["digits array", "auto-advance", "Backspace back", "paste fills all", "one-time-code"],
  read: "Keep the code as an array of digits, advance focus on each digit, go back on Backspace in an empty box, fill all boxes from a paste, restrict to digits, add autocomplete=\"one-time-code\" and inputMode=\"numeric\", label the group and boxes, and call onComplete when all are filled.",
  explain: [
    "There are two designs. The segmented version shows one input per digit and needs careful focus code. The single-input version is one `<input>` with `maxLength={6}`, wide letter spacing and a background drawing boxes; it gets paste, autofill, selection and screen reader behaviour right automatically. In interviews, building the segmented version and mentioning the single-input trade-off is a strong answer.",
    "For segmented inputs, keep `digits` as an array of six strings and refs to each box. On input, keep only the last digit typed (`value.replace(/\\D/g, '').slice(-1)`), store it, and focus the next box. On Backspace, if the current box has a digit, clear it; if it is empty, move to the previous box and clear that. ArrowLeft and ArrowRight move between boxes. On paste, prevent the default, read `clipboardData.getData('text')`, keep the digits, spread them across the boxes starting at the current one, and focus the box after the last filled digit. When every box has a digit, call `onComplete(code)`.",
    "Mobile and accessibility details matter here. Put `autocomplete=\"one-time-code\"` on the first box (or the single input) so iOS and Android offer the SMS code above the keyboard; when it is chosen, the whole code arrives as one input event in the first box, which your paste-like logic should handle. Use `inputMode=\"numeric\"` and `pattern=\"[0-9]*\"` rather than type=\"number\". Wrap the boxes in `role=\"group\"` with a label 'Verification code', and give each box an aria-label like 'Digit 2 of 6'. Show errors clearly with aria-describedby, and offer a Resend button with a countdown."
  ],
  steps: [
    [
      "State and refs",
      "`const [digits, setDigits] = useState(Array(6).fill('')); const refs = useRef([]);`",
      "An array keeps each box's value and makes filling from paste easy."
    ],
    [
      "Typing",
      "onChange: `const d = e.target.value.replace(/\\D/g, '');` If more than one digit arrived (autofill), treat it like a paste. Otherwise set `digits[i] = d.slice(-1)` and focus `i + 1`.",
      "Only digits are accepted."
    ],
    [
      "Backspace and arrows",
      "onKeyDown: Backspace on an empty box → focus `i - 1` and clear it; ArrowLeft/ArrowRight → move focus.",
      "Matches what users expect from paper-style boxes."
    ],
    [
      "Paste",
      "onPaste: `e.preventDefault(); const text = e.clipboardData.getData('text').replace(/\\D/g, '').slice(0, 6 - i);` Fill from i onward, then focus the next empty box or the last.",
      "Users often copy the code from email."
    ],
    [
      "Complete and submit",
      "When `digits.every(Boolean)`, call `onComplete(digits.join(''))` once. Keep a visible Verify button too.",
      "Auto-submit is convenient but users should still be able to correct mistakes."
    ],
    [
      "Autofill and accessibility",
      "First box: `autoComplete=\"one-time-code\"`; all boxes: `inputMode=\"numeric\"`, `pattern=\"[0-9]*\"`, aria-label 'Digit n of 6'; wrapper: role=\"group\" with aria-labelledby.",
      "Test on a real phone with an SMS code."
    ]
  ],
  detail: {
    gives: "A code entry that is fast on desktop and mobile, accepts paste and SMS autofill, handles mistakes naturally and works with assistive technology.",
    not: "The input does not secure the code. Rate-limit verification attempts, expire codes and compare on the server."
  },
  tables: [
    {
      at: 3,
      title: "Key and event handling",
      head: ["Event", "In a box with a digit", "In an empty box"],
      rows: [
        ["Type digit", "Replace and move next", "Fill and move next"],
        ["Backspace", "Clear this box", "Move back and clear previous"],
        ["ArrowLeft / ArrowRight", "Move focus", "Move focus"],
        ["Paste '123456'", "Fill from here onward", "Fill from here onward"],
        ["Non-digit key", "Ignored", "Ignored"]
      ],
      note: "SMS autofill arrives like a paste in the first box."
    },
    {
      at: 1,
      title: "Segmented versus single input",
      head: ["", "Segmented boxes", "Single input styled as boxes"],
      rows: [
        ["Code complexity", "Higher (focus, paste)", "Low"],
        ["Paste and autofill", "Must be handled", "Works natively"],
        ["Screen readers", "Needs labels per box", "One labelled field"],
        ["Visual control", "Full", "Good with letter-spacing"]
      ],
      note: "Both are acceptable; explain why you chose one."
    }
  ],
  more: {
    4: {
      how: "Distribute a pasted code into the boxes starting at the focused index:",
      lang: "js",
      code: "function applyPaste(digits, index, text) {\n  const incoming = text.replace(/\\D/g, '').slice(0, digits.length - index).split('');\n  const next = [...digits];\n  incoming.forEach((d, k) => { next[index + k] = d; });\n  const focus = Math.min(index + incoming.length, digits.length - 1);\n  return { next, focus };\n}\nconsole.log(applyPaste(Array(6).fill(''), 0, ' 123-456 '));\nconsole.log(applyPaste(['9', '', '', '', '', ''], 1, '87'));",
      out: "{ next: [ '1', '2', '3', '4', '5', '6' ], focus: 5 }\n{ next: [ '9', '8', '7', '', '', '' ], focus: 3 }",
      see: "Spaces and dashes are stripped, digits fill from the current box, and focus lands on the next empty box."
    }
  },
  staff: [
    "Once you're comfortable with the component, prefer the single-input approach in production unless design truly needs separate boxes; it has fewer edge cases.",
    "Use the WebOTP API on Android Chrome where SMS formats allow, while keeping one-time-code autofill for iOS.",
    "Pair with a resend countdown (useCountdown), rate limiting and clear error recovery; lock out after too many attempts on the server.",
    "Test with screen readers, paste from email, SMS autofill on iOS and Android, and password managers."
  ],
  deeper: {
    titles: [
      "Why single input is often better",
      "WebOTP on Android",
      "Resend countdown and rate limiting",
      "Real-device testing"
    ],
    next: ["countdown-timer", "password-field", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Edge cases",
    after: 3,
    points: [
      ["Paste", "' 123-456 ' fills all six boxes."],
      ["Backspace", "Empty box moves back."],
      ["Autofill", "iOS suggestion fills the code."]
    ]
  },
  senior: {
    layers: {
      title: "OTP input problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Paste puts everything in box 1", "No paste handling", "Distribute digits across boxes"],
        ["SMS suggestion missing on iPhone", "No autocomplete=one-time-code", "Add it to the first box"],
        ["Letters accepted", "No digit filtering", "Strip non-digits"],
        ["Backspace stuck in an empty box", "No move-back logic", "Focus previous and clear"],
        ["Screen reader says 'edit text' six times", "No group or per-box labels", "role=group label and 'Digit n of 6'"]
      ],
      note: "Paste and autofill are where segmented inputs usually fail."
    },
    groups: [
      [
        "Mobile attributes",
        [
          ["Keyboard", "inputMode=\"numeric\" pattern=\"[0-9]*\"."],
          ["Autofill", "autocomplete=\"one-time-code\"."]
        ]
      ]
    ],
    measure: [
      "Real-device autofill tests; completion time and error rate."
    ],
    code: {
      lang: "js",
      src: "const digits = ['1', '2', '3', '4', '5', ''];\nconsole.log(digits.every(Boolean) ? 'complete: ' + digits.join('') : 'waiting for ' + digits.filter((d) => !d).length + ' digit');",
      see: "`waiting for 1 digit`. onComplete fires only when every box is filled."
    },
    add: "A strong answer keeps digits in an array, handles typing, Backspace, arrows and paste with careful focus moves, filters digits, supports one-time-code autofill and numeric keyboards, labels the group and boxes, completes once, and mentions the single-input alternative and server-side protections."
  },
  sources: [
    ["web.dev: SMS OTP form best practices", "https://web.dev/articles/sms-otp-form"],
    ["MDN: autocomplete one-time-code", "https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete"],
    ["MDN: WebOTP API", "https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API"]
  ],
  code: `import { useId, useRef, useState } from 'react';

export function OtpInput({ length = 6, onComplete }) {
  const [digits, setDigits] = useState(() => Array(length).fill(''));
  const refs = useRef([]);
  const labelId = useId();

  function update(next, focusIndex) {
    setDigits(next);
    refs.current[Math.min(focusIndex, length - 1)]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(''));
  }

  function fill(index, text) {
    const incoming = text.replace(/\\D/g, '').slice(0, length - index).split('');
    const next = [...digits];
    incoming.forEach((d, k) => { next[index + k] = d; });
    update(next, index + incoming.length);
  }

  function onChange(i, e) {
    const value = e.target.value.replace(/\\D/g, '');
    if (value.length > 1) return fill(i, value);            // autofill or fast typing
    const next = [...digits];
    next[i] = value;
    update(next, value ? i + 1 : i);
  }

  function onKeyDown(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = '';
      update(next, i - 1);
    } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1].focus();
    else if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1].focus();
  }

  return (
    <div role="group" aria-labelledby={labelId}>
      <p id={labelId}>Verification code</p>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d}
          onChange={(e) => onChange(i, e)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); }}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={\`Digit \${i + 1} of \${length}\`}
          className="otp-box"
        />
      ))}
    </div>
  );
}

// Simpler alternative: one input styled as boxes
// <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]*"
//        aria-label="Verification code" style={{ letterSpacing: '1ch', fontFamily: 'monospace' }} />`,
  walk: [
    "Digits live in an array; `update` stores them, moves focus and calls onComplete when every box is filled.",
    "`fill` strips non-digits and spreads them from the current box, used for paste and autofill.",
    "Typing keeps only digits; more than one character at once (autofill) is treated as a fill.",
    "Backspace in an empty box moves back and clears the previous digit; arrow keys move between boxes.",
    "Boxes use inputMode numeric, pattern and per-box labels; the first has autocomplete=\"one-time-code\"; the group is labelled 'Verification code'.",
    "Selecting on focus lets typing replace an existing digit; the comment shows the single-input alternative."
  ],
  blocks: {
    main: ["jsx", "Segmented OTP input with paste, Backspace, arrows and autofill"],
    intro: "The paste logic as a pure function:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Distribute pasted digits",
        src: "function applyPaste(digits, index, text) {\n  const incoming = text.replace(/\\D/g, '').slice(0, digits.length - index).split('');\n  const next = [...digits];\n  incoming.forEach((d, k) => { next[index + k] = d; });\n  const focus = Math.min(index + incoming.length, digits.length - 1);\n  return { next, focus };\n}\nconsole.log(applyPaste(Array(6).fill(''), 0, ' 123-456 '));\nconsole.log(applyPaste(['9', '', '', '', '', ''], 1, '87'));",
        out: "{ next: [ '1', '2', '3', '4', '5', '6' ], focus: 5 }\n{ next: [ '9', '8', '7', '', '', '' ], focus: 3 }",
        notes: [
          "SMS autofill delivers the whole code at once, so it reuses this logic."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "filled", label: "Boxes filled", min: 0, max: 6, value: 3 },
      { id: "action", label: "Action (0 type digit, 1 Backspace in empty box, 2 paste 123456)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      if (v.action === 2) return "<b style='color:#4ade80'>All 6 boxes filled</b> from the paste; onComplete('123456') fires.";
      if (v.action === 1) return v.filled === 0 ? 'Already at the first box; nothing to clear.' : `Focus moves back to box ${v.filled} and clears it (${v.filled - 1} filled).`;
      const now = Math.min(6, v.filled + 1);
      return now === 6 ? "<b style='color:#4ade80'>Complete</b>; onComplete fires." : `Digit stored in box ${now}; focus moves to box ${now + 1}.`;
    }
  },
  exercises: [
    [
      "Paste",
      "The user pastes 'Code: 482 913' into the first box. What should happen?",
      "Keep only digits.",
      "Strip non-digits to '482913', fill all six boxes and focus the last; onComplete fires."
    ],
    [
      "Backspace",
      "Focus is in empty box 4; the user presses Backspace. What happens?",
      "Paper form intuition.",
      "Move focus to box 3 and clear it."
    ],
    [
      "No SMS suggestion",
      "iPhone users do not see the code suggestion above the keyboard. Why?",
      "Autofill attribute.",
      "autocomplete=\"one-time-code\" is missing on the input that should receive it."
    ]
  ],
  myths: [
    ["type=\"number\" is best for codes.", "It strips leading zeros and adds spinners; use inputMode numeric with a text input."],
    ["Paste works automatically in segmented inputs.", "It must be handled to spread digits across boxes."],
    ["Auto-submit means no button.", "Keep a button for correction and accessibility."],
    ["Segmented boxes are always better UX.", "A single styled input is simpler and very robust."],
    ["The input makes OTP secure.", "Server-side expiry and rate limiting do."]
  ],
  mistakes: [
    "No paste handling.",
    "Missing one-time-code autocomplete.",
    "Accepting letters.",
    "Unlabelled boxes.",
    "No Backspace move-back."
  ],
  say: "I keep the code as an array of digits with refs to each box. Typing a digit stores it and moves focus to the next box; Backspace in an empty box moves back and clears the previous digit; arrows move between boxes. On paste I prevent the default, strip non-digits, spread them from the current box and focus the next empty one; SMS autofill delivers the whole code at once, so the change handler treats multiple characters the same way. Inputs use inputMode=\"numeric\" and pattern rather than type=\"number\", the first box has autocomplete=\"one-time-code\" for iOS and Android suggestions, each box is labelled 'Digit n of 6' inside a labelled group, and onComplete fires when all are filled, while a Verify button remains. I'd also mention that a single input styled as boxes avoids most of these edge cases, and that the server must expire codes and rate-limit attempts.",
  follow: [
    "Close with: digits array, smart focus, paste and autofill, and labels.",
    ["Why select on focus?", "So typing a new digit replaces the existing one instead of being rejected by length."],
    ["How does WebOTP work?", "On Android Chrome, the SMS ends with '@domain #code'; navigator.credentials.get({ otp }) returns the code with user consent."],
    ["How do you show errors?", "Mark boxes aria-invalid, show a message linked with aria-describedby, clear the boxes and focus the first."],
    ["How long should codes last?", "Short, typically a few minutes, with limited attempts enforced on the server."]
  ],
  check: [
    ["Which attribute enables SMS code suggestions?", "autocomplete=\"one-time-code\"."],
    ["What should Backspace do in an empty box?", "Move to the previous box and clear it."]
  ],
  quiz: [
    ["Which attribute shows a numeric keypad without type=number?", "inputMode=\"numeric\"."],
    ["What happens on paste?", "Non-digits are stripped and digits fill the boxes from the current one."],
    ["How are the boxes labelled for screen readers?", "role=group with a label, and 'Digit n of 6' per box."],
    ["What simpler design avoids most edge cases?", "A single input styled to look like boxes."]
  ],
  keys: [
    "Digits array with refs; auto-advance on input.",
    "Backspace moves back; arrows move; paste fills.",
    "Digits only; inputMode numeric; one-time-code autofill.",
    "Labelled group and boxes; onComplete once; server security."
  ],
  moreKeys: [
    "Consider a single styled input.",
    "Resend with a countdown."
  ],
  rule: "One digit per box, smart focus, paste and autofill just work.",
  portal: {
    good: [
      "Digits array + refs: type → next box, Backspace in empty → previous, arrows move, paste strips non-digits and fills from current box.",
      "inputMode=numeric, pattern=[0-9]*, autocomplete=one-time-code on first box, role=group + 'Digit n of 6', onComplete when full; single-input alternative."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "otp"],
      src: "<input inputMode=\"numeric\" pattern=\"[0-9]*\" autoComplete=\"one-time-code\" aria-label=\"Digit 1 of 6\" />"
    }
  }
});
