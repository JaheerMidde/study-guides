registerGuide("password-field", {
  id: "password-field",
  track: "machine",
  order: 6,
  level: "Easy",
  title: "Password Field (show/hide, rules, strength)",
  concepts: ["react", "forms", "accessibility", "security", "machine coding"],
  build: {
    time: "25 min",
    needs: [
      "Show and hide button",
      "Live list of rules",
      "Strength shown with text, not only colour",
      "Focus stays in the field when toggling"
    ]
  },
  goal: "You will be able to build a password input with a show/hide toggle, a live checklist of rules (length, number, and so on), a strength meter, and the right attributes so password managers, mobile keyboards and screen readers all work, while keeping security sensible.",
  expects: "Interviewers look for derived state (rules computed from the value, not stored), an accessible toggle button, rules announced without noise, correct autocomplete values, and awareness that modern guidance (NIST) favours length and breach checks over complex composition rules.",
  ask: [
    "Build a password field with show/hide and a rule checklist.",
    "How do you make the show/hide button accessible?",
    "Which autocomplete value should a sign-up password use?",
    "Are 'must contain a symbol' rules actually good security?"
  ],
  words: [
    ["Show/hide toggle", "A button that switches the input between type=\"password\" (dots) and type=\"text\" (visible)."],
    ["aria-pressed", "Tells screen readers a toggle button is on or off, such as 'Show password, toggle button, pressed'."],
    ["Derived state", "Values calculated from existing state during render, like whether the password has 8 characters."],
    ["Rule checklist", "A list of requirements shown with a tick when met."],
    ["Strength meter", "A visual estimate of how hard the password is to guess."],
    ["autocomplete=\"new-password\"", "Tells browsers and password managers this is a new password, so they can suggest a strong one."],
    ["autocomplete=\"current-password\"", "For login forms, so password managers fill the saved password."],
    ["aria-describedby", "Links the input to the rules list so screen readers read it."],
    ["NIST guidance", "US standard (SP 800-63B) recommending minimum length (at least 8, ideally longer), allowing long passphrases and checking against breached passwords, rather than forced symbol rules."],
    ["Breached password check", "Comparing a password against known leaked passwords, for example with the k-anonymity Pwned Passwords API."],
    ["Entropy", "A measure of how unpredictable a password is; length increases it more than swapping letters for symbols."],
    ["zxcvbn", "A popular library that estimates password strength realistically, recognising common words and patterns."]
  ],
  like: [
    "A door code keypad with a privacy flap",
    "The flap hides the code while you type (dots), but you can lift it to check what you entered (show). A small panel lights up as you meet each requirement. A good keypad also lets the building's key-safe (the password manager) fill it in automatically.",
    [
      ["type=\"password\"", "The privacy flap down."],
      ["Show toggle", "Lifting the flap to check."],
      ["Rule checklist", "Lights that turn on as each requirement is met."],
      ["autocomplete", "Letting the key-safe do the typing."]
    ]
  ],
  flow: [
    "Controlled input with type based on a visible flag",
    "Toggle button with aria-pressed and a clear label",
    "Compute rules and strength from the value (derived, not stored)",
    "Link rules with aria-describedby; show ticks with text, not colour only",
    "Correct autocomplete, no blocking paste, validate on the server"
  ],
  who: ["show/hide", "aria-pressed", "derived rules", "autocomplete", "length over symbols"],
  read: "Keep the password in state and a 'visible' flag that switches type between password and text. Use a real button with aria-pressed for the toggle, compute rules and strength from the value during render, link the checklist with aria-describedby, set autocomplete correctly and never block paste. Prefer length and breach checks over strict symbol rules.",
  explain: [
    "Start with a controlled input and a boolean `visible`. The input's type is `visible ? 'text' : 'password'`. The toggle is a `<button type=\"button\">` (so it does not submit the form) with `aria-pressed={visible}` and a label like 'Show password'. Screen readers then announce whether it is pressed, and keyboard users can reach it with Tab. Keep focus in the input after toggling if possible, so typing can continue.",
    "The rules should be derived, not stored: on every render, compute `const rules = [{ label: 'At least 12 characters', ok: value.length >= 12 }, ...]`. Storing them in extra state invites bugs where rules and value disagree. Show each rule with an icon and text ('met' or 'not met'), and link the list to the input with aria-describedby so screen reader users hear the requirements. Avoid announcing every keystroke; let users check the list when they want.",
    "Then think about real security. Modern guidance such as NIST SP 800-63B says long passwords and checking against breached passwords matter more than forcing a capital, number and symbol, which leads to predictable patterns like 'Password1!'. A good strength meter uses a realistic estimator such as zxcvbn rather than counting character types. Set `autocomplete=\"new-password\"` on sign-up and `current-password` on login so password managers can generate and fill strong passwords, and never block paste, which stops password manager users. The server must enforce the real rules and store passwords hashed with a slow algorithm such as Argon2 or bcrypt."
  ],
  steps: [
    [
      "Input and visibility",
      "`const [value, setValue] = useState(''); const [visible, setVisible] = useState(false);` and `<input type={visible ? 'text' : 'password'} value={value} onChange={...} autoComplete=\"new-password\" />`.",
      "One boolean controls what the user sees."
    ],
    [
      "Accessible toggle",
      "`<button type=\"button\" aria-pressed={visible} aria-controls={inputId} onClick={() => setVisible(v => !v)}>{visible ? 'Hide' : 'Show'} password</button>`.",
      "type=\"button\" prevents accidental form submission."
    ],
    [
      "Derive rules",
      "`const rules = [{ id: 'len', label: 'At least 12 characters', ok: value.length >= 12 }, { id: 'notCommon', label: 'Not a common password', ok: !COMMON.has(value.toLowerCase()) }];`",
      "Computed on every render, so they always match the value."
    ],
    [
      "Show the checklist accessibly",
      "`<ul id={rulesId}>` with each item showing '✓ met' or '✗ not met' text; `aria-describedby={rulesId}` on the input.",
      "Text plus icons, not just green and red."
    ],
    [
      "Strength meter",
      "Map a score (0–4 from zxcvbn or a simple length-based estimate) to labels like 'Weak', 'Fair', 'Strong', shown as text and a bar.",
      "Encourage longer passphrases rather than symbol substitutions."
    ],
    [
      "Security basics",
      "Do not block paste, keep autocomplete correct, check breached passwords server-side, enforce rules on the server and hash with Argon2 or bcrypt.",
      "Client checks are for guidance; the server decides."
    ]
  ],
  detail: {
    gives: "A password field that is easy to use, works with password managers, guides users toward strong passwords, and is accessible.",
    not: "A strength meter in the browser does not secure anything by itself; storage, hashing and server checks do."
  },
  tables: [
    {
      at: 3,
      title: "Rule ideas: helpful versus outdated",
      head: ["Rule", "Recommended?", "Why"],
      rows: [
        ["Minimum length (12+)", "Yes", "Length adds the most strength"],
        ["Not in breached or common lists", "Yes", "Blocks the passwords attackers try first"],
        ["Allow spaces and long passphrases", "Yes", "Easier to remember, hard to guess"],
        ["Must contain a symbol and capital", "Not recommended by NIST", "Leads to predictable patterns"],
        ["Forced periodic changes", "Not recommended without cause", "Leads to weak, incremented passwords"]
      ],
      note: "Your company policy may still require composition rules; explain the trade-off."
    },
    {
      at: 6,
      title: "autocomplete values",
      head: ["Form", "Value"],
      rows: [
        ["Sign-up or change password (new)", "new-password"],
        ["Login", "current-password"],
        ["Username or email on login", "username"],
        ["One-time code", "one-time-code"]
      ],
      note: "Correct values let password managers generate and fill passwords."
    }
  ],
  more: {
    3: {
      how: "Derive rules and a simple strength score from the value:",
      lang: "js",
      code: "const COMMON = new Set(['password', '12345678', 'qwerty123', 'password1']);\nfunction check(pw) {\n  const rules = {\n    length: pw.length >= 12,\n    notCommon: !COMMON.has(pw.toLowerCase()),\n  };\n  const score = !rules.notCommon ? 0 : pw.length >= 16 ? 4 : pw.length >= 12 ? 3 : pw.length >= 8 ? 1 : 0;\n  return { rules, score };\n}\nconsole.log(check('Password1'));\nconsole.log(check('correct horse battery'));",
      out: "{ rules: { length: false, notCommon: false }, score: 0 }\n{ rules: { length: true, notCommon: true }, score: 4 }",
      see: "A long passphrase scores higher than a short password with a capital and a number."
    }
  },
  staff: [
    "Once you're comfortable with the UI, align it with security: server-side breached-password checks (k-anonymity range queries), rate limiting and slow hashing.",
    "Use a realistic estimator (zxcvbn) lazily loaded on focus, so it does not bloat the initial bundle.",
    "Support passkeys alongside passwords; they remove phishing and reuse risks entirely.",
    "Test with real password managers (1Password, Bitwarden, browser built-ins) to confirm generation and filling work."
  ],
  deeper: {
    titles: [
      "Server-side breached password checks",
      "Lazy-loading a strength estimator",
      "Passkeys alongside passwords",
      "Testing with password managers"
    ],
    next: ["textarea-character-counter", "toggle-switch", "auth-security-nextjs"]
  },
  practice: {
    title: "Checklist for the field",
    after: 2,
    points: [
      ["Toggle", "Button with aria-pressed, type=\"button\"."],
      ["Rules", "Derived, linked with aria-describedby, text plus icons."],
      ["Managers", "autocomplete set, paste allowed."]
    ]
  },
  senior: {
    layers: {
      title: "Password field problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Toggle submits the form", "Button without type", "type=\"button\""],
        ["Screen reader cannot tell if shown", "No aria-pressed", "aria-pressed={visible}"],
        ["Password manager does not offer to generate", "Wrong or missing autocomplete", "autocomplete=\"new-password\""],
        ["Rules out of sync with input", "Rules stored in separate state", "Derive during render"],
        ["Users create 'Password1!'", "Composition rules", "Length plus breached-password checks"]
      ],
      note: "Derived rules, accessible toggle, correct autocomplete."
    },
    groups: [
      [
        "Never",
        [
          ["Block paste", "It breaks password managers."],
          ["Store plain text", "Hash with Argon2 or bcrypt on the server."]
        ]
      ]
    ],
    measure: [
      "Sign-up completion rate and password manager compatibility tests."
    ],
    code: {
      lang: "js",
      src: "const charset = 26;\nconst bits = (len) => Math.round(len * Math.log2(charset));\nconsole.log('8 lowercase letters:', bits(8), 'bits | 16 lowercase letters:', bits(16), 'bits');",
      see: "`8 lowercase letters: 38 bits | 16 lowercase letters: 75 bits`. Doubling length doubles the bits of a random password."
    },
    add: "A strong answer builds an accessible show/hide toggle, derives rules and strength from the value, links the checklist, sets autocomplete, allows paste, favours length and breach checks over composition rules, and leaves real enforcement and hashing to the server."
  },
  sources: [
    ["NIST SP 800-63B: Digital Identity Guidelines (passwords)", "https://pages.nist.gov/800-63-4/sp800-63b.html"],
    ["MDN: autocomplete attribute", "https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete"],
    ["web.dev: Sign-up form best practices", "https://web.dev/articles/sign-up-form-best-practices"]
  ],
  code: `import { useId, useState } from 'react';

const COMMON = new Set(['password', '12345678', 'qwerty123', 'password1', 'iloveyou']);

export function PasswordField({ label = 'Create password' }) {
  const [value, setValue] = useState('');
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const rulesId = inputId + '-rules';

  // Derived on every render: always in sync with value
  const rules = [
    { id: 'len', label: 'At least 12 characters', ok: value.length >= 12 },
    { id: 'common', label: 'Not a common password', ok: value.length > 0 && !COMMON.has(value.toLowerCase()) },
  ];
  const score = !rules[1].ok ? 0 : value.length >= 16 ? 3 : value.length >= 12 ? 2 : value.length >= 8 ? 1 : 0;
  const strength = ['Too weak', 'Weak', 'Good', 'Strong'][score];

  return (
    <div>
      <label htmlFor={inputId}>{label}</label>
      <div className="password-row">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="new-password"
          aria-describedby={rulesId}
        />
        <button type="button" aria-pressed={visible} aria-controls={inputId}
          onClick={() => setVisible((v) => !v)}>
          {visible ? 'Hide' : 'Show'} password
        </button>
      </div>
      <ul id={rulesId}>
        {rules.map((r) => (
          <li key={r.id} className={r.ok ? 'met' : 'unmet'}>
            {r.ok ? '✓' : '✗'} {r.label} <span className="visually-hidden">{r.ok ? 'met' : 'not met'}</span>
          </li>
        ))}
      </ul>
      <p>Strength: <strong>{strength}</strong></p>
    </div>
  );
}`,
  walk: [
    "The input's type follows the `visible` flag; autocomplete=\"new-password\" helps password managers.",
    "The toggle is a type=\"button\" with aria-pressed and aria-controls, labelled 'Show password' or 'Hide password'.",
    "Rules and strength are derived from the value on each render, never stored.",
    "The rules list is linked with aria-describedby and each item has visible and screen-reader text for met or not met.",
    "Strength favours length and rejects common passwords instead of demanding symbols."
  ],
  blocks: {
    main: ["jsx", "Password field with accessible toggle, derived rules and strength"],
    intro: "Rules and score as a pure function:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Length beats composition",
        src: "const COMMON = new Set(['password', '12345678', 'qwerty123', 'password1']);\nfunction check(pw) {\n  const rules = {\n    length: pw.length >= 12,\n    notCommon: !COMMON.has(pw.toLowerCase()),\n  };\n  const score = !rules.notCommon ? 0 : pw.length >= 16 ? 4 : pw.length >= 12 ? 3 : pw.length >= 8 ? 1 : 0;\n  return { rules, score };\n}\nconsole.log(check('Password1'));\nconsole.log(check('correct horse battery'));",
        out: "{ rules: { length: false, notCommon: false }, score: 0 }\n{ rules: { length: true, notCommon: true }, score: 4 }",
        notes: [
          "Real apps use a fuller common-password list and a realistic estimator like zxcvbn."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "len", label: "Password length", min: 0, max: 24, value: 9 },
      { id: "common", label: "Is a common password (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const score = v.common ? 0 : v.len >= 16 ? 3 : v.len >= 12 ? 2 : v.len >= 8 ? 1 : 0;
      const label = ['Too weak', 'Weak', 'Good', 'Strong'][score];
      const colour = ['#f87171', '#facc15', '#4ade80', '#4ade80'][score];
      return `Length ${v.len}: <b style='color:${colour}'>${label}</b>. 12+ characters rule ${v.len >= 12 ? 'met' : 'not met'}.`;
    }
  },
  exercises: [
    [
      "Toggle semantics",
      "Which element and attribute should the show/hide control use?",
      "It is a toggle.",
      "A <button type=\"button\"> with aria-pressed reflecting whether the password is visible."
    ],
    [
      "Why derive?",
      "A teammate stores `hasMinLength` in useState and updates it in onChange. What is the risk?",
      "Two sources of truth.",
      "It can get out of sync with the value (for example after programmatic changes). Compute it during render from the value."
    ],
    [
      "Policy debate",
      "Product wants 'one capital, one number, one symbol'. What do you suggest?",
      "What does NIST recommend?",
      "Recommend a longer minimum length, allowing passphrases, and blocking breached or common passwords; composition rules lead to predictable patterns."
    ]
  ],
  myths: [
    ["Symbols make passwords strong.", "Length and unpredictability matter more; composition rules create patterns."],
    ["Blocking paste improves security.", "It breaks password managers and pushes weaker passwords."],
    ["The show button can be a span.", "It must be a focusable button with aria-pressed."],
    ["Client-side rules are enough.", "The server must enforce rules and hash passwords."],
    ["Rules should live in state.", "Derive them from the value."]
  ],
  mistakes: [
    "Toggle button without type=\"button\".",
    "Missing autocomplete.",
    "Colour-only rule indicators.",
    "Blocking paste.",
    "Strict composition rules instead of length."
  ],
  say: "I keep the password and a visible flag in state, and switch the input's type between password and text. The toggle is a real button with type=\"button\", aria-pressed and a clear 'Show password' label. Rules and strength are derived from the value on each render, never stored, shown as a list with icons and text and linked to the input with aria-describedby. I set autocomplete to new-password on sign-up and current-password on login so password managers can generate and fill, and I never block paste. For the rules themselves I follow modern guidance like NIST: a decent minimum length, allow passphrases, block common and breached passwords, rather than forcing symbols, and ideally use a realistic estimator like zxcvbn. The server enforces the policy, checks breaches and hashes with Argon2 or bcrypt.",
  follow: [
    "Close with: accessible toggle, derived rules, password-manager friendly, length over symbols.",
    ["How do breached-password checks avoid sending the password?", "Pwned Passwords uses k-anonymity: send the first 5 characters of the SHA-1 hash and compare the returned suffixes locally."],
    ["Should the show toggle move focus?", "Keep focus where the user is; if it moves to the button, users can Shift+Tab back."],
    ["What about passkeys?", "They replace passwords with device-based keys, removing phishing and reuse; offer them where possible."],
    ["Where to put error messages?", "Linked with aria-describedby and announced on submit, not on every keystroke."]
  ],
  check: [
    ["Which attribute announces the toggle's state?", "aria-pressed."],
    ["Why derive rules instead of storing them?", "So they can never disagree with the current value."]
  ],
  quiz: [
    ["Which autocomplete value suits a sign-up password?", "new-password."],
    ["What does NIST favour over composition rules?", "Length and checking against breached or common passwords."],
    ["Why not block paste?", "It breaks password managers."],
    ["How should the server store passwords?", "Hashed with a slow algorithm such as Argon2 or bcrypt."]
  ],
  keys: [
    "type toggles between password and text via a button with aria-pressed.",
    "Rules and strength derived from the value; linked with aria-describedby.",
    "Correct autocomplete; never block paste.",
    "Length and breach checks over symbol rules; server enforces and hashes."
  ],
  moreKeys: [
    "Text plus icons for rule status.",
    "Consider passkeys."
  ],
  rule: "Easy to see, easy to fill, long beats clever.",
  portal: {
    good: [
      "type={visible ? 'text' : 'password'}; toggle is <button type=button aria-pressed>; rules derived from value and linked via aria-describedby.",
      "autocomplete new-password/current-password, allow paste, favour length + breached checks (NIST) over symbol rules; server hashes with Argon2/bcrypt."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "security"],
      src: "<input type={visible ? 'text' : 'password'} autoComplete=\"new-password\" aria-describedby={rulesId} />\n<button type=\"button\" aria-pressed={visible} onClick={() => setVisible(v => !v)}>Show password</button>"
    }
  }
});
