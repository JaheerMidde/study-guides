registerGuide("tags-chips-input", {
  id: "tags-chips-input",
  track: "machine",
  order: 17,
  level: "Medium",
  title: "Tags / Chips Input (invite by email)",
  concepts: ["react", "forms", "validation", "accessibility", "machine coding"],
  build: {
    time: "40 min",
    needs: [
      "Enter or comma adds a tag",
      "Pasting a list adds several",
      "Backspace removes the last one",
      "Duplicates and wrong values are explained"
    ]
  },
  goal: "You will be able to build an 'invite people' field where typed email addresses turn into removable chips on Enter, comma or paste, invalid and duplicate emails are flagged, Backspace removes the last chip, each chip has an accessible remove button, and the values submit with a form.",
  expects: "Interviewers check parsing (separators and pasted lists), validation and de-duplication, keyboard behaviour (Enter, comma, Backspace), accessible chips and announcements, limits, and how the values are submitted.",
  ask: [
    "Build an input where emails become chips.",
    "What separators do you support, and what happens when someone pastes a list?",
    "How do you show invalid emails and stop duplicates?",
    "How do keyboard and screen reader users remove a chip?"
  ],
  words: [
    ["Chip (tag)", "A small pill showing one value, usually with a remove (×) button."],
    ["Draft", "The text currently being typed, not yet turned into a chip."],
    ["Separators", "Keys or characters that finish a chip: Enter, comma, semicolon, space or newline."],
    ["Tokenise", "Split pasted or typed text into individual values."],
    ["Normalise", "Trim and lowercase emails so 'Ana@Example.com ' equals 'ana@example.com'."],
    ["Validation", "Checking each value looks like an email; mark invalid chips rather than silently dropping them."],
    ["De-duplication", "Ignoring values already added."],
    ["Backspace to remove", "Backspace in an empty input removes (or first highlights) the last chip."],
    ["Remove button label", "An accessible name like 'Remove ana@example.com'."],
    ["Live region", "Announces 'ana@example.com added' or 'removed' politely."],
    ["Hidden inputs", "One `<input type=\"hidden\" name=\"emails\">` per chip, or a joined value, so the form submits them."],
    ["Limit", "A maximum number of chips, such as 20 invites."]
  ],
  like: [
    "Writing names on sticky notes for a seating plan",
    "You write a name, press it onto the board as a sticky note (chip), and move on to the next. If you write one with a typo, it is marked in red so you can fix it. If someone hands you a printed list, you split it into separate notes at once (paste). Each note has a little tear-off corner to remove it.",
    [
      ["Draft", "The note you are writing."],
      ["Separator", "Pressing the note onto the board."],
      ["Paste tokenising", "Cutting a printed list into separate notes."],
      ["Remove button", "The tear-off corner."]
    ]
  ],
  flow: [
    "State: chips array and draft text",
    "Commit on Enter, comma, Tab or blur; split pasted text",
    "Normalise, validate, de-duplicate, enforce a limit",
    "Render chips with labelled remove buttons; Backspace removes last",
    "Announce changes; submit via hidden inputs"
  ],
  who: ["chips + draft", "separators and paste", "normalise and validate", "accessible remove", "submit values"],
  read: "Keep chips in an array and the typed text in a draft. Commit the draft on Enter, comma or blur, split pasted text on separators, normalise and validate each email, skip duplicates, show invalid chips clearly, let Backspace remove the last chip, label each remove button, announce changes and submit with hidden inputs.",
  explain: [
    "A chips input has two pieces of state: the list of chips (each with a value and a valid flag) and the draft text in the input. When the user presses Enter or types a comma, you commit the draft: trim it, lowercase it for emails, check it is not empty or a duplicate, validate it, and add it as a chip. Prevent the default for Enter so the surrounding form is not submitted, and commit on blur too so nothing typed is lost.",
    "Paste is where many implementations fail. People paste lists like 'ana@x.com, bo@y.com; cy@z.com' or one email per line. Handle onPaste: split the text on commas, semicolons, spaces and newlines, process each token the same way, and add them all. Invalid emails should not disappear silently; add them as invalid chips styled in red with an error message, so the user can fix them. Keep a limit (for example 20) and tell users when they reach it.",
    "For keyboard users, Backspace in an empty input removes the last chip (some designs highlight it first, then remove on a second press). Each chip's remove button needs a name like 'Remove ana@example.com' and should be a real button. After removing, move focus back to the input. Announce additions and removals with a polite live region, and connect error messages with aria-describedby. Finally, the form needs the values: render a hidden input per valid chip with the same name, or a single hidden input with a comma-separated value, and validate again on the server before sending invites."
  ],
  steps: [
    [
      "State",
      "`const [chips, setChips] = useState([]); const [draft, setDraft] = useState('');` each chip `{ value, valid }`.",
      "Draft and chips are separate so typing does not disturb existing chips."
    ],
    [
      "Commit function",
      "`addMany(texts)` builds a new array from the current chips: for each text, trim and lowercase it, skip empties, duplicates (tracked in a Set) and anything over the limit, then push `{ value, valid: EMAIL.test(value) }` and save it with setChips.",
      "One function handles typing, blur and paste."
    ],
    [
      "Keyboard",
      "onKeyDown: Enter or ',' → preventDefault, addMany([draft]), clear draft. Backspace with empty draft → remove last chip.",
      "Tab can also commit if the draft is not empty."
    ],
    [
      "Paste",
      "onPaste: `e.preventDefault(); addMany(e.clipboardData.getData('text').split(/[\\s,;]+/));`",
      "Whole lists become chips in one go."
    ],
    [
      "Render chips accessibly",
      "A list of chips; invalid ones with an error style and visually hidden 'invalid' text; each has `<button type=\"button\" aria-label={'Remove ' + value}>×</button>` that removes it and refocuses the input.",
      "Use a live region to announce 'Added 3 people' or 'Removed ana@example.com'."
    ],
    [
      "Submit",
      "Render `<input type=\"hidden\" name=\"emails\" value={c.value} />` for valid chips, disable submit while there are invalid chips, and validate again on the server.",
      "The server also checks limits and permissions to invite."
    ]
  ],
  detail: {
    gives: "A fast way to add many recipients by typing or pasting, with clear validation, easy removal and correct form submission.",
    not: "A regex cannot prove an email exists; the server confirms by sending an invite or verification."
  },
  tables: [
    {
      at: 3,
      title: "Input handling",
      head: ["Input", "Result"],
      rows: [
        ["Type 'ana@x.com' + Enter", "Chip added, draft cleared"],
        ["Type 'Ana@X.com' when already added", "Ignored (duplicate after normalising)"],
        ["Paste 'a@x.com, b@y.com; bad'", "Two valid chips, one invalid chip"],
        ["Backspace in empty input", "Last chip removed"],
        ["Blur with text in draft", "Draft committed"]
      ],
      note: "Prevent default on Enter so the form does not submit early."
    }
  ],
  more: {
    4: {
      how: "Tokenise, normalise, validate and de-duplicate in one pure function:",
      lang: "js",
      code: "const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nfunction addMany(prev, texts, max = 20) {\n  const seen = new Set(prev.map((c) => c.value));\n  const next = [...prev];\n  for (const t of texts) {\n    const v = t.trim().toLowerCase();\n    if (!v || seen.has(v) || next.length >= max) continue;\n    seen.add(v);\n    next.push({ value: v, valid: EMAIL.test(v) });\n  }\n  return next;\n}\nconst chips = addMany([{ value: 'ana@x.com', valid: true }], 'Ana@X.com, bo@y.com; nope\\ncy@z.io'.split(/[\\s,;]+/));\nconsole.log(chips.map((c) => (c.valid ? '' : '!') + c.value).join(' | '));",
      out: "ana@x.com | bo@y.com | !nope | cy@z.io",
      see: "The duplicate is skipped after lowercasing, and the invalid value is kept but flagged."
    }
  },
  staff: [
    "Once you're comfortable with the component, add suggestions from contacts or teammates using the combobox pattern, so users can pick instead of type.",
    "Make chips editable (double-click or Enter on a focused chip) for fixing typos without deleting and retyping.",
    "Rate-limit and authorise invites on the server, and handle partial failures (some invites sent, some failed) clearly.",
    "Test pasting from spreadsheets and email clients, which use different separators and quoted names like 'Ana <ana@x.com>'."
  ],
  deeper: {
    titles: [
      "Suggestions with the combobox pattern",
      "Editable chips",
      "Server-side limits and partial failures",
      "Pasting from real sources"
    ],
    next: ["autocomplete-build", "textarea-character-counter", "server-actions-route-handlers"]
  },
  practice: {
    title: "Paste test",
    after: 3,
    points: [
      ["Paste", "'a@x.com, b@y.com; bad' → 2 valid, 1 invalid."],
      ["Duplicate", "'A@X.com' ignored."],
      ["Remove", "Backspace and × buttons work; focus returns to input."]
    ]
  },
  senior: {
    layers: {
      title: "Chips input problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Enter submits the form", "Default not prevented", "preventDefault on Enter"],
        ["Pasted list becomes one chip", "No tokenising", "Split on commas, semicolons, spaces, newlines"],
        ["Same person invited twice", "No normalising before de-dup", "trim + lowercase, Set of values"],
        ["Typos silently dropped", "Invalid values discarded", "Show invalid chips with errors"],
        ["Screen reader hears '×' only", "Unlabelled remove buttons", "aria-label 'Remove <email>'"]
      ],
      note: "One addMany function handles typing, blur and paste consistently."
    },
    groups: [
      [
        "Submitting",
        [
          ["Hidden inputs", "One per valid chip, same name."],
          ["Server", "Validate, de-duplicate, limit and authorise again."]
        ]
      ]
    ],
    measure: [
      "Invite completion rate; invalid email rate."
    ],
    code: {
      lang: "js",
      src: "const text = 'a@x.com,b@y.com;c@z.com\\nd@w.com';\nconsole.log(text.split(/[\\s,;]+/).length, 'tokens');",
      see: "`4 tokens`. One regex handles commas, semicolons and newlines."
    },
    add: "A strong answer separates chips and draft, commits on Enter, comma and blur, tokenises pastes, normalises, validates and de-duplicates with a limit, keeps invalid chips visible, supports Backspace and labelled remove buttons, announces changes and submits with hidden inputs plus server validation."
  },
  sources: [
    ["MDN: Element paste event", "https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event"],
    ["MDN: <input type=\"email\"> validation", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/email"],
    ["W3C WAI: Grid and list patterns (removable items)", "https://www.w3.org/WAI/ARIA/apg/patterns/"]
  ],
  code: `import { useId, useRef, useState } from 'react';

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const MAX = 20;

export function InviteInput({ name = 'emails' }) {
  const [chips, setChips] = useState([]);
  const [draft, setDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef(null);
  const id = useId();

  function addMany(texts) {
    // Compute from current chips (keeps the updater pure; no side effects inside it)
    const seen = new Set(chips.map((c) => c.value));
    const next = [...chips];
    for (const t of texts) {
      const v = t.trim().toLowerCase();
      if (!v || seen.has(v) || next.length >= MAX) continue;
      seen.add(v);
      next.push({ value: v, valid: EMAIL.test(v) });
    }
    setChips(next);
    setAnnouncement(\`\${next.length - chips.length} added\`);
  }

  function remove(value) {
    setChips((prev) => prev.filter((c) => c.value !== value));
    setAnnouncement(\`\${value} removed\`);
    inputRef.current?.focus();
  }

  function onKeyDown(e) {
    if ((e.key === 'Enter' || e.key === ',') && draft.trim()) {
      e.preventDefault();
      addMany([draft]);
      setDraft('');
    } else if (e.key === 'Backspace' && !draft && chips.length) {
      remove(chips[chips.length - 1].value);
    }
  }

  const invalid = chips.filter((c) => !c.valid);

  return (
    <div>
      <label htmlFor={id}>Invite people by email</label>
      <ul className="chips">
        {chips.map((c) => (
          <li key={c.value} className={c.valid ? 'chip' : 'chip invalid'}>
            {c.value}{!c.valid && <span className="visually-hidden"> (invalid)</span>}
            <button type="button" aria-label={\`Remove \${c.value}\`} onClick={() => remove(c.value)}>×</button>
          </li>
        ))}
      </ul>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="email"
        value={draft}
        onChange={(e) => setDraft(e.target.value.replace(',', ''))}
        onKeyDown={onKeyDown}
        onPaste={(e) => { e.preventDefault(); addMany(e.clipboardData.getData('text').split(/[\\s,;]+/)); }}
        onBlur={() => { if (draft.trim()) { addMany([draft]); setDraft(''); } }}
        aria-describedby={invalid.length ? id + '-error' : undefined}
        disabled={chips.length >= MAX}
      />
      {invalid.length > 0 && <p id={id + '-error'} role="alert">{invalid.length} email(s) look invalid. Fix or remove them.</p>}
      <p className="visually-hidden" aria-live="polite">{announcement}</p>
      {chips.filter((c) => c.valid).map((c) => <input key={c.value} type="hidden" name={name} value={c.value} />)}
    </div>
  );
}`,
  walk: [
    "Chips and the draft are separate state; `addMany` normalises, de-duplicates, validates and limits for typing, blur and paste alike.",
    "Enter or comma commits the draft without submitting the form; Backspace in an empty input removes the last chip.",
    "Paste splits text on spaces, commas, semicolons and newlines.",
    "Invalid chips stay visible with an error style, hidden 'invalid' text and an alert message linked by aria-describedby.",
    "Each chip has a real remove button named 'Remove <email>', and focus returns to the input after removal.",
    "A polite live region announces changes, and hidden inputs submit the valid emails."
  ],
  blocks: {
    main: ["jsx", "Invite-by-email chips input with paste, validation and accessible removal"],
    intro: "The core processing as a pure function:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Tokenise, normalise, validate, de-duplicate",
        src: "const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\nfunction addMany(prev, texts, max = 20) {\n  const seen = new Set(prev.map((c) => c.value));\n  const next = [...prev];\n  for (const t of texts) {\n    const v = t.trim().toLowerCase();\n    if (!v || seen.has(v) || next.length >= max) continue;\n    seen.add(v);\n    next.push({ value: v, valid: EMAIL.test(v) });\n  }\n  return next;\n}\nconst chips = addMany([{ value: 'ana@x.com', valid: true }], 'Ana@X.com, bo@y.com; nope\\ncy@z.io'.split(/[\\s,;]+/));\nconsole.log(chips.map((c) => (c.valid ? '' : '!') + c.value).join(' | '));",
        out: "ana@x.com | bo@y.com | !nope | cy@z.io",
        notes: [
          "The '!' marks the invalid chip that the UI shows in red."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "valid", label: "Valid emails pasted", min: 0, max: 10, value: 3 },
      { id: "invalid", label: "Invalid entries pasted", min: 0, max: 5, value: 1 },
      { id: "dupes", label: "Duplicates of existing chips", min: 0, max: 5, value: 2 }
    ],
    run: v => `<b style='color:#4ade80'>${v.valid} valid chips</b>, <b style='color:#f87171'>${v.invalid} invalid (shown for fixing)</b>, ${v.dupes} duplicates ignored. Submit ${v.invalid ? 'disabled until fixed' : 'enabled'}.`
  },
  exercises: [
    [
      "Paste a list",
      "A user pastes 'ana@x.com\\nbo@y.com\\ncy@z.com'. What should happen?",
      "Split on newlines too.",
      "Three chips are added, one per line, after trimming and validating."
    ],
    [
      "Duplicate check",
      "'Ana@X.com ' is entered when 'ana@x.com' exists. Should it be added?",
      "Normalise first.",
      "No; after trim and lowercase it is a duplicate and is ignored."
    ],
    [
      "Accessible removal",
      "How do keyboard users remove the third chip?",
      "Each chip has a button.",
      "Tab to its 'Remove …' button and press Enter or Space; focus then returns to the input. Backspace in the input removes the last chip."
    ]
  ],
  myths: [
    ["Invalid entries should be dropped.", "Keep them visible and flagged so users can fix typos."],
    ["Enter is harmless in a form.", "It submits the form unless prevented."],
    ["A regex proves an email is real.", "Only sending a message confirms it."],
    ["Paste is an edge case.", "Pasting lists is very common for invites."],
    ["× is a fine button label.", "Use 'Remove <email>' as the accessible name."]
  ],
  mistakes: [
    "No paste tokenising.",
    "Case-sensitive duplicate checks.",
    "Silently dropping invalid values.",
    "Unlabelled remove buttons.",
    "Values not submitted with the form."
  ],
  say: "I keep chips as an array of { value, valid } and the typed text as a draft. One addMany function trims and lowercases each value, skips empties, duplicates and anything over the limit, validates it, and adds it, keeping invalid ones as visibly flagged chips rather than dropping them. Enter or comma commits the draft with preventDefault so the form doesn't submit, blur commits too, and paste is intercepted and split on commas, semicolons, spaces and newlines so whole lists become chips. Backspace in an empty input removes the last chip, and each chip has a real button labelled 'Remove ana@example.com' that returns focus to the input. A polite live region announces changes, errors are linked with aria-describedby, and hidden inputs submit the valid emails, which the server validates, de-duplicates and rate-limits again.",
  follow: [
    "Close with: one addMany for every path, visible errors, labelled removal, values in the form.",
    ["How would you parse 'Ana <ana@x.com>'?", "Extract the part inside angle brackets with a small regex before validating."],
    ["Should Backspace delete immediately?", "Some designs first highlight the last chip and delete on a second press to avoid accidents."],
    ["How do you add suggestions?", "Combine with the combobox pattern: arrow keys pick a contact, Enter adds it as a chip."],
    ["How do you handle the limit?", "Disable the input or show a message when the maximum is reached, and enforce it on the server."]
  ],
  check: [
    ["What happens to pasted lists?", "They are split on separators and each item becomes a chip."],
    ["How are duplicates detected?", "Compare normalised (trimmed, lowercased) values."]
  ],
  quiz: [
    ["Why preventDefault on Enter?", "To stop the form submitting while adding a chip."],
    ["What should invalid emails look like?", "Visible chips marked invalid, with an error message."],
    ["What does Backspace in an empty input do?", "Removes (or highlights then removes) the last chip."],
    ["How are values submitted?", "Hidden inputs for each valid chip (or one joined value)."]
  ],
  keys: [
    "Chips array plus draft; one addMany for typing, blur and paste.",
    "Normalise, validate, de-duplicate, limit.",
    "Invalid chips visible; labelled remove buttons; Backspace removes last.",
    "Announce changes; hidden inputs; server re-validates."
  ],
  moreKeys: [
    "Split pastes on commas, semicolons, spaces and newlines.",
    "Prevent Enter from submitting."
  ],
  rule: "Every path through one function, errors visible, removal labelled.",
  portal: {
    good: [
      "Chips [{value, valid}] + draft; addMany trims, lowercases, de-dups, validates, limits; Enter/comma/blur commit (preventDefault on Enter); paste split on [\\s,;].",
      "Invalid chips kept and flagged; remove buttons 'Remove <email>'; Backspace removes last; live region; hidden inputs; server re-validates."
    ],
    code: {
      lang: "js",
      tags: ["react", "forms", "machine coding"],
      src: "onPaste={(e) => { e.preventDefault(); addMany(e.clipboardData.getData('text').split(/[\\s,;]+/)); }}"
    }
  }
});
