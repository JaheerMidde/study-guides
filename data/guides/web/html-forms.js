registerGuide("html-forms", {
  id: "html-forms",
  track: "web",
  order: 3,
  level: "Easy",
  title: "HTML forms: inputs, labels and built-in validation",
  concepts: ["html", "forms", "validation", "accessibility"],
  goal: "You will be able to build accessible HTML forms with proper labels, helpful mobile keyboards, built-in validation and clear error messaging — and explain why server validation is always mandatory. The running example is a newsletter signup form.",
  expects: "Interviewers look for three fundamentals: linking `<label>` to `<input>` properly, understanding what browser validation gives you (and its limits), and handling errors, focus and double submits cleanly without losing what the user typed.",
  ask: [
    "How do you properly connect a label to an input?",
    "What validation does the browser give you out of the box, and is it enough?",
    "What is the default `type` of a `<button>` inside a `<form>`?",
    "How should validation errors be announced and shown accessibly?"
  ],
  words: [
    ["Form", "A `<form>` element that groups fields so they can be validated and submitted together."],
    ["Input", "A control where a user enters data, such as `<input>`, `<textarea>` or `<select>`."],
    ["Label", "The permanent visible name of a field, linked via `<label for=\"id\">`."],
    ["Placeholder", "Temporary hint text inside an empty field that disappears as soon as you type."],
    ["`name` attribute", "The key sent to the server alongside the field's value (e.g. `email=sam@example.com`)."],
    ["`autocomplete`", "A hint like `email` or `postal-code` letting browsers and password managers autofill accurately."],
    ["`inputmode`", "A hint like `numeric` that chooses the best on-screen keyboard on phones without changing validation rules."],
    ["Client-side validation", "Checking input in the browser for quick feedback before a request is sent."],
    ["Server-side validation", "Checking input on the server where users cannot skip or forge checks."],
    ["Constraint Validation API", "Built-in browser methods like `checkValidity()` and `setCustomValidity()` on form controls."],
    ["`novalidate`", "An attribute on `<form>` that hides default browser pop-up bubbles so you can render custom accessible errors."],
    ["`FormData`", "A built-in JS object that reads every named field from a `<form>` cleanly."],
    ["`aria-describedby`", "An attribute linking a field to helper or error text so screen readers read both together."],
    ["`aria-invalid`", "An attribute telling assistive tech that a field's current value failed validation."],
    ["Idempotency key", "A unique token sent with a submission so the server safely ignores accidental duplicate requests."]
  ],
  like: [
    "Filling out a paper parcel slip at the post office",
    "Think of a shipping slip with printed boxes, instructions, and a clerk at the counter checking your parcel.",
    [
      ["`<label>`", "is the printed word 'Postcode' above the box — it never vanishes when you start writing."],
      ["Placeholder", "is a light pencil example like 'SW1A 1AA' inside the box; once you write, you can no longer see it."],
      ["`name`", "is the database column the clerk types your answer into."],
      ["Client-side validation", "is you glancing over the slip before walking up to the desk."],
      ["Server-side validation", "is the clerk re-checking weight and address at the counter — the only check that truly counts."]
    ]
  ],
  flow: [
    "Label every control",
    "Pick input type & hints",
    "Validate in the browser",
    "Show accessible errors",
    "Re-validate on the server"
  ],
  who: ["accessibility", "mobile UX", "Constraint API", "DOM & ARIA", "security boundary"],
  read: "The first four boxes make the form fast, clear and usable for everyone. The fifth box is the security rule: never trust anything that came only from a browser.",
  explain: [
    "Forms are how users talk back to your app. HTML gives you a surprisingly complete system out of the box: grouping controls, pressing Enter to submit, mobile keyboards, autofill and rule checks.",
    "The number one mistake beginners make is relying on placeholders instead of labels. A placeholder disappears the moment a user starts typing, gives no permanent cue, and often fails colour contrast.",
    "Built-in attributes like `required`, `type=\"email\"`, `minlength` and `pattern` improve UX immediately, yet anyone can bypass them with DevTools or `curl`. Treat client validation as courtesy and server validation as law."
  ],
  steps: [
    [
      "Pair every field with a real `<label>`",
      "Match `<label for=\"email\">` to `<input id=\"email\">`, or wrap the input inside `<label>`. Group radio buttons and checkboxes inside `<fieldset>` with a `<legend>`.",
      "Clicking the label moves focus to the field (a huge win on mobile and for checkboxes), and screen readers announce the label the instant the user enters the box."
    ],
    [
      "Give each field a `name` and set `method`",
      "Set `name=\"email\"` on every input you want submitted. Use `GET` for safe searches (data goes in the URL) and `POST` for creating or changing data (data goes in the body).",
      "Without a `name`, a field is silently left out of `FormData` and form submissions. Never send passwords or personal data with `GET` because URLs are logged and cached."
    ],
    [
      "Choose the right `type`, `inputmode` and `autocomplete`",
      "Use `type=\"email\"`, `type=\"tel\"`, `type=\"password\"`, `type=\"number\"` or `inputmode=\"numeric\"` with `autocomplete=\"email\"` / `\"one-time-code\"`.",
      "On phones, users get `@` keys or number pads automatically, and autofill cuts typing errors dramatically. Note that `type=\"text\" inputmode=\"numeric\"` is often better than `type=\"number\"` for ZIP codes or OTPs because it keeps leading zeros and avoids scroll-wheel changes.",
      [
        ["type=\"email\"", "Type", "validates @ format"],
        ["inputmode=\"numeric\"", "Keyboard", "digits pad, keeps zeros"],
        ["autocomplete=\"email\"", "Autofill", "fills saved details"],
        ["required", "Rule", "cannot submit empty"]
      ]
    ],
    [
      "Set explicit button types",
      "Give action buttons inside a form `type=\"button\"` (for Cancel, Show password, Add row) and reserve `type=\"submit\"` for the main action.",
      "By spec, a `<button>` inside a `<form>` defaults to `type=\"submit\"`. Forgetting `type=\"button\"` causes Cancel buttons to accidentally submit the form."
    ],
    [
      "Use built-in rules, then take over error UI with `novalidate`",
      "Keep attributes like `required` and `type=\"email\"` in HTML, add `novalidate` to `<form>`, and call `field.checkValidity()` in your `submit` handler.",
      "Default browser tooltips disappear on click, cannot be styled consistently, and behave differently across browsers. Keeping HTML attributes lets you reuse the browser's rules while displaying persistent, accessible inline errors."
    ],
    [
      "Link inline errors with ARIA and manage focus",
      "Place the error message right next to the field, point the input to it with `aria-describedby=\"email-error\"`, set `aria-invalid=\"true\"`, and move focus to the first invalid field (or an error summary at the top).",
      "Error messages must stay visible, explain *how* to fix the problem (not just 'Invalid'), and never rely on red colour alone."
    ],
    [
      "Read values cleanly with `FormData`",
      "Use `new FormData(form)` on submit instead of manually querying every input element one by one.",
      "`FormData` handles checkboxes, selects, textareas, radio groups and file inputs uniformly — and matches how a native HTML form posts data."
    ],
    [
      "Validate again on the server and preserve user input",
      "Check every rule, format, length and permission on the server. If the server rejects a submission, keep everything the user already typed and show the error beside the relevant field.",
      "Anything running in the browser can be edited or bypassed in seconds. Clearing a user's long form on a single typo is one of the fastest ways to make them abandon it."
    ]
  ],
  detail: {
    gives: "Well-built HTML forms give you keyboard submission on Enter, native autofill, smart phone keyboards, clean `FormData` extraction and strong screen-reader announcements.",
    not: "HTML validation does not protect your database or API from malicious or malformed requests sent directly to your server.",
    code: {
      1: {
        lang: "html",
        src: "<fieldset>\n  <legend>Delivery option</legend>\n  <label><input type=\"radio\" name=\"ship\" value=\"std\" checked> Standard</label>\n  <label><input type=\"radio\" name=\"ship\" value=\"exp\"> Express</label>\n</fieldset>"
      }
    },
    points: {
      6: [
        "Explain the fix clearly: say 'Enter an email such as sam@example.com', not 'Bad input'.",
        "Set `aria-invalid=\"true\"` only after validation fails, and reset it to `\"false\"` (or remove it) once fixed.",
        "Keep helper hints and error messages linked in `aria-describedby` so nothing is hidden from screen readers.",
        "On a multi-field failure, move focus to the first invalid field — or a focusable error summary with jump links."
      ]
    },
    raw: {
      2: {
        text: "POST /newsletter HTTP/1.1\nHost: trails.example\nContent-Type: application/x-www-form-urlencoded\n\nemail=sam%40example.com&plan=weekly",
        notes: [
          "The `name` attribute of each input becomes the key (`email`, `plan`).",
          "`@` is encoded safely as `%40`.",
          "With `GET`, those same pairs are appended to the URL after `?` instead of placed in the body."
        ]
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "Choosing the right numeric/text field",
      head: ["Field", "Best markup", "Why"],
      rows: [
        ["Email", "`type=\"email\" autocomplete=\"email\"`", "Shows `@` key + format check"],
        ["One-time code (OTP)", "`type=\"text\" inputmode=\"numeric\" autocomplete=\"one-time-code\"`", "Keeps leading zeros + SMS autofill"],
        ["Postcode / ZIP", "`type=\"text\" autocomplete=\"postal-code\"`", "Some countries include letters or leading zeros"],
        ["Quantity", "`type=\"number\" min=\"1\" max=\"99\"`", "True math number with bounds"],
        ["Password", "`type=\"password\" autocomplete=\"current-password\"`", "Masks characters + password manager support"]
      ],
      note: "Do **not** use `type=\"number\"` for phone numbers, card numbers or postcodes — scrolling changes the value and leading zeros vanish."
    },
    {
      at: 5,
      title: "Built-in HTML validation attributes",
      head: ["Attribute", "Checks", "Example"],
      rows: [
        ["`required`", "Field is not empty", "`<input required>`"],
        ["`minlength` / `maxlength`", "Text length bounds", "`minlength=\"8\"`"],
        ["`min` / `max` / `step`", "Numeric or date range", "`min=\"1\" max=\"10\"`"],
        ["`pattern`", "Regular expression match", "`pattern=\"[A-Z]{2}[0-9]{2}\"`"],
        ["`type=\"email\"` / `url`", "Built-in format check", "`type=\"email\"`"]
      ],
      note: "Validate on `blur` or `submit`, not aggressively on every keystroke — scolding someone while they are still typing `s@` feels hostile."
    }
  ],
  more: {
    1: {
      trade: "Putting the `<label>` *above* the input instead of beside it makes scanning faster on both wide screens and phones."
    },
    5: {
      how: "Paste this in the browser Console while on a page with an `<input>` to inspect its live `ValidityState`.",
      lang: "js",
      code: "const el = document.createElement('input');\nel.type = 'email'; el.required = true; el.value = 'not-an-email';\nconsole.log('valid:', el.checkValidity(), 'typeMismatch:', el.validity.typeMismatch);",
      see: "`valid: false typeMismatch: true` — every rule exposes a named boolean flag on `el.validity`."
    },
    8: {
      trade: "Disabling the Submit button while a request is in flight avoids accidental double clicks, but only a server idempotency key truly prevents duplicate charges or records."
    }
  },
  staff: [
    "Share one validation schema (for example Zod or Valibot) between client and server whenever both run JavaScript/TypeScript so rules never drift out of sync. Even then, the server parses and enforces every rule independently — plus business checks like permissions and rate limits.",
    "Track where users drop off or hit errors. In production, removing one unnecessary field or fixing a confusing postcode pattern often lifts conversion far more than visual polish.",
    "Protect mutations against double submits properly: show an in-flight state, guard with `disabled` or `aria-disabled`, and send an **idempotency key** so if a network retry sends the `POST` twice, the server processes it only once.",
    "Design forms for graceful recovery: preserve draft input across validation failures, never wipe passwords unnecessarily on minor errors elsewhere, and test paste + password managers + browser autofill explicitly."
  ],
  deeper: {
    titles: [
      "Single schema, two boundaries",
      "Measure friction and drop-off",
      "Prevent double submits properly",
      "Recover gracefully when requests fail"
    ],
    next: ["html-basics", "unknown", "xss"]
  },
  practice: {
    title: "How teams build rock-solid forms",
    after: 0,
    points: [
      ["Keep error timing human", "Show errors on submit (or after a field loses focus once touched). Clear an error immediately as soon as the user fixes the value."],
      ["Never trap focus behind disabled Submit", "Many teams keep Submit enabled so clicking it explains *what* is missing instead of showing a silent grey button."],
      ["Log anonymous error rates", "Track which field fails validation most often; spikes usually point to unclear labels or overly strict regexes."]
    ]
  },
  senior: {
    layers: {
      title: "Common form failures in production",
      head: ["Failure", "Symptom", "Fix"],
      rows: [
        ["Placeholder used as label", "Users forget what the field asks once typing", "Always render a persistent `<label>`"],
        ["Missing `name` attribute", "Field silently missing in `FormData`/POST", "Give every submitted input a `name`"],
        ["Client-only validation", "Bad data enters DB via curl or API", "Re-validate every rule on the server"],
        ["Double-click submits twice", "Duplicate orders or sign-ups", "In-flight lock + server idempotency key"],
        ["No `type=\"button\"` on Cancel", "Clicking Cancel submits the form", "Explicitly set `type=\"button\"`"],
        ["`type=\"number\"` for codes/cards", "Leading zero stripped or wheel edits value", "Use `type=\"text\" inputmode=\"numeric\"`"]
      ],
      note: "The best form UX respects human error: explain what went wrong, keep what they typed, and make fixing it one tap away."
    },
    groups: [
      [
        "Accessibility and error UX",
        [
          ["Error summaries", "For long forms, put a focusable summary box at the top listing links straight to each broken field."],
          ["`role=\"alert\"` restraint", "Announce submit failures once cleanly; avoid firing live regions on every single keystroke."],
          ["Mark required clearly", "State required fields in text (e.g. 'required' or clear legend), not solely by a red asterisk."]
        ]
      ],
      [
        "Security essentials",
        [
          ["Never trust client `readonly` or `hidden`", "Users can edit hidden prices or IDs before posting — look up authoritative values on the server."],
          ["Use `POST` + CSRF protection", "Protect state-changing endpoints against cross-site request forgery."]
        ]
      ]
    ],
    measure: [
      "**Form completion rate:** percentage of visitors who start a field and successfully submit.",
      "**Error frequency per field:** which field triggers the most failed attempts.",
      "**Keyboard test:** fill, trigger an error, read it and submit using only `Tab`, `Shift+Tab`, `Space` and `Enter`."
    ],
    code: {
      lang: "js",
      src: "const form = document.querySelector('form');\nconst data = Object.fromEntries(new FormData(form));\n// Note: multi-select or duplicate checkbox names need formData.getAll(key).",
      see: "An object mapping every named field to its current value, without querying inputs one by one."
    },
    add: "Senior engineers stop treating forms as boxes and validation regexes. They think end-to-end across autofill, mobile keyboards, accessible error recovery, single-schema consistency, idempotency on flaky networks, and drop-off metrics."
  },
  sources: [
    ["MDN: Your first form & validation", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms"],
    ["MDN: Constraint Validation API", "https://developer.mozilla.org/en-US/docs/Web/HTML/Constraint_validation"],
    ["web.dev: Learn Forms", "https://web.dev/learn/forms"]
  ],
  code: `<form id="join" novalidate>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email"
         required aria-describedby="email-error">
  <p id="email-error" role="alert"></p>
  <button>Join</button>
</form>

<script>
  const form = document.getElementById('join');
  const email = document.getElementById('email');
  const error = document.getElementById('email-error');

  form.addEventListener('submit', event => {
    event.preventDefault();
    const ok = email.checkValidity();      // the browser's own rules
    email.setAttribute('aria-invalid', String(!ok));
    error.textContent = ok ? '' : 'Enter an email such as sam@example.com';
    if (!ok) return email.focus();
    console.log(Object.fromEntries(new FormData(form)));
    // The server must check the value again.
  });
</script>`,
  walk: [
    "`novalidate` disables default browser bubbles so our custom accessible error message displays consistently.",
    "`for=\"email\"` links the label to `id=\"email\"`; `aria-describedby` links the input to the error paragraph.",
    "`type=\"email\"`, `autocomplete=\"email\"` and `required` supply smart keyboards, autofill and validation rules.",
    "`checkValidity()` reuses the browser's built-in email and required checks without writing brittle regexes.",
    "`aria-invalid` updates assistive tech, `email.focus()` helps keyboard users fix it fast, and `FormData` collects values cleanly."
  ],
  blocks: {
    main: ["html", "accessible form with custom validation"],
    intro: "First inspect the full newsletter form, then see two focused JS blocks testing `ValidityState` and multi-value `FormData`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why FormData beats Object.fromEntries for checkboxes",
        src: "const entries = [['topic', 'trails'], ['topic', 'gear'], ['email', 'sam@example.com']];\nconst single = Object.fromEntries(entries);\nconsole.log('fromEntries:', single);\nconst topics = entries.filter(([k]) => k === 'topic').map(([, v]) => v);\nconsole.log('all topics:', topics);",
        out: "fromEntries: { topic: 'gear', email: 'sam@example.com' }\nall topics: [ 'trails', 'gear' ]",
        notes: [
          "`Object.fromEntries` silently keeps only the **last** value when multiple checkboxes share a `name`.",
          "With a real `FormData` instance, use `fd.getAll('topic')` to capture every checked box."
        ]
      },
      {
        lang: "javascript",
        title: "minimal shared validation helper pattern",
        src: "function validateEmail(raw) {\n  const value = String(raw || '').trim();\n  if (!value) return 'Enter your email address.';\n  if (!value.includes('@') || !value.includes('.')) return 'Enter an email such as sam@example.com.';\n  return null;\n}\nconsole.log(validateEmail(''));\nconsole.log(validateEmail('sam@'));\nconsole.log(validateEmail('sam@example.com'));",
        out: "Enter your email address.\nEnter an email such as sam@example.com.\nnull",
        notes: [
          "Returning `null` for valid and a helpful human message for invalid keeps client and server error messages consistent.",
          "In real apps, replace simple checks with a schema library like Zod on the server (and optionally share it with the client)."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "email", label: "Try an email value", text: "sam@example.com" },
      { id: "req", label: "Required?", options: ["Yes", "No"] }
    ],
    run: v => {
      const val = v.email.trim();
      if (!val && v.req === "Yes") return "<b>Invalid (<code>valueMissing</code>):</b> Enter an email such as <code>sam@example.com</code>.";
      if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "<b>Invalid (<code>typeMismatch</code>):</b> <code>" + esc(val) + "</code> is missing a domain or <code>@</code>.";
      return "<b>Valid client-side.</b> Ready to send via <code>POST</code> — the server must still validate it again.";
    }
  },
  demos: [
    {
      title: "Button default type inside a form",
      read: "Compare what happens when a user clicks a button inside `<form>`.",
      controls: [
        { id: "kind", label: "Markup", options: ["<button>Cancel</button>", "<button type=\"button\">Cancel</button>", "<button type=\"submit\">Save</button>"] }
      ],
      run: v => {
        if (v.kind === "<button>Cancel</button>") return "<b>Trap!</b> Defaults to <code>type=\"submit\"</code>, so clicking Cancel submits the form.";
        if (v.kind.includes('type="button"')) return "<b>Safe.</b> Runs only your click handler and never submits the form.";
        return "<b>Submits the form</b> when clicked or when the user presses Enter in a field.";
      }
    }
  ],
  exercises: [
    [
      "Fix a placeholder-only form",
      "Rewrite `<input placeholder=\"Email\"><button>Back</button><button>Save</button>` inside a `<form>` so it is accessible and `Back` does not submit.",
      "Every input needs `<label>` + `id` + `name`, and `Back` needs an explicit type.",
      "`<label for=\"email\">Email</label><input id=\"email\" name=\"email\" type=\"email\" autocomplete=\"email\" required><button type=\"button\">Back</button><button type=\"submit\">Save</button>`."
    ],
    [
      "Pick the right OTP input",
      "A colleague uses `<input type=\"number\">` for a 6-digit SMS code `048291`. Why does it break, and what attributes fix it?",
      "Think leading zero, scroll wheel and mobile SMS autofill.",
      "Number inputs can drop leading zeros or shift values on scroll. Use `<input type=\"text\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"6\">`."
    ],
    [
      "Connect an error message properly",
      "Given `<input id=\"zip\" name=\"zip\">` and `<p id=\"zip-err\">Enter a postcode</p>`, which two attributes belong on the `<input>` when invalid?",
      "One points to the text; one announces invalidity.",
      "`aria-invalid=\"true\"` and `aria-describedby=\"zip-err\"`."
    ]
  ],
  myths: [
    ["A placeholder is a cleaner substitute for a label.", "Placeholders disappear as you type, hurt memory and contrast, and are inconsistently read by assistive tools."],
    ["`type=\"email\"` and `required` make my form secure.", "Anyone can bypass browser validation via DevTools or `curl`; only server-side validation protects your app."],
    ["`<button>` inside a form does nothing until you attach a click listener.", "Its default type is `submit`, so it immediately submits the parent `<form>`."],
    ["`type=\"number\"` is best for every box holding digits.", "It breaks leading zeros and invites accidental scroll changes for ZIP codes, phone numbers and OTPs."],
    ["Disabling the Submit button is enough to stop duplicate orders.", "Network retries and forged requests can still arrive twice; use an idempotency key on the server."],
    ["`Object.fromEntries(new FormData(form))` preserves all form values.", "It drops earlier values when multiple inputs share a `name`, such as checkbox groups."]
  ],
  mistakes: [
    "Writing `<label>` without `for` matching the input's `id` (or wrapping the input).",
    "Sending passwords or personal data with `method=\"GET\"`, exposing them in browser history and server logs.",
    "Clearing every field in the form when one field fails validation.",
    "Showing errors in red text alone with no clear message or icon."
  ],
  say: "Every form control needs a real label linked by for and id — placeholders vanish when you type — plus a name attribute so it submits properly. I choose types, inputmode and autocomplete for better mobile keyboards and autofill, explicitly set type=\"button\" for non-submit buttons, and pair HTML validation attributes with novalidate so I can render persistent inline errors linked via aria-describedby and aria-invalid. Because browser checks are easy to bypass, the server always validates again.",
  follow: [
    "In production I try to share one validation schema between client and server so rules do not drift, preserve everything the user typed on failure, and move focus to the first invalid field or an error summary. For sensitive mutations I combine an in-flight UI lock with a server idempotency key so retries never create duplicate records.",
    ["Why use `novalidate` if you still add `required` and `type=\"email\"`?", "The attributes keep the form's rules documented in HTML and usable via `checkValidity()`, while `novalidate` stops inconsistent native pop-up bubbles so you can render accessible inline errors."],
    ["GET or POST for a search form?", "`GET`, because searches are safe and bookmarkable — users expect to share and refresh the URL."],
    ["What is the difference between `aria-describedby` and `aria-labelledby`?", "`aria-labelledby` sets the field's *name* (replaces the label). `aria-describedby` adds *extra* help or error text read after the label."],
    ["Why avoid `type=\"number\"` for credit cards or OTPs?", "Number inputs allow scientific notation like `e`, can strip leading zeros, and increment/decrement on mouse-wheel scrolling."]
  ],
  check: [
    ["What is the default `type` of a `<button>` inside a `<form>`?", "`submit` — always write `type=\"button\"` for non-submit actions."],
    ["Why is client-side validation never enough for security?", "Users or attackers can bypass the browser entirely using DevTools, disabled JS or direct HTTP requests."]
  ],
  quiz: [
    ["How do you make clicking a label focus its input?", "Match the label's `for` attribute to the input's `id` (or wrap the `<input>` inside the `<label>`)."],
    ["Which attribute gives a numeric mobile keypad on a `type=\"text\"` field?", "`inputmode=\"numeric\"`."],
    ["Which ARIA attribute links an input to its error message text?", "`aria-describedby=\"error-id\"` (paired with `aria-invalid=\"true\"`)."],
    ["What does `Object.fromEntries(new FormData(form))` drop?", "Duplicate keys — such as multiple checked boxes sharing the same `name` (use `getAll()` instead)."]
  ],
  keys: [
    "Always connect a persistent `<label>` to every field; never substitute a placeholder.",
    "Every submitted field needs a `name`; non-submit buttons inside a form need `type=\"button\"`.",
    "Use `type`, `inputmode` and `autocomplete` for mobile keyboards and autofill.",
    "Client validation is UX; server validation is security."
  ],
  moreKeys: [
    "Link visible inline errors with `aria-describedby`, `aria-invalid` and smart focus management.",
    "Prevent duplicate submits on the server with an idempotency key."
  ],
  rule: "Help the user get it right in the browser, but trust only what the server validates.",
  portal: {
    good: [
      "A `button` inside a form submits by default. Use `type=\"button\"` for anything else.",
      "A placeholder is not a label: it vanishes when you type.",
      "The right `type`, `inputmode` and `autocomplete` give better keyboards and autofill.",
      "Show the error next to the field, link it with `aria-describedby`, and set `aria-invalid`.",
      "GET puts the fields in the URL; POST puts them in the body."
    ],
    code: {
      lang: "html",
      tags: ["html", "forms", "validation", "accessibility"],
      src: "<form id=\"join\" novalidate>\n  <label for=\"email\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\" autocomplete=\"email\"\n         required aria-describedby=\"email-error\">\n  <p id=\"email-error\" role=\"alert\"></p>\n  <button>Join</button>\n</form>\n\n<script>\n  const form = document.getElementById('join');\n  const email = document.getElementById('email');\n  const error = document.getElementById('email-error');\n\n  form.addEventListener('submit', event => {\n    event.preventDefault();\n    const ok = email.checkValidity();      // the browser's own rules\n    email.setAttribute('aria-invalid', String(!ok));\n    error.textContent = ok ? '' : 'Enter an email such as sam@example.com';\n    if (!ok) return email.focus();\n    console.log(Object.fromEntries(new FormData(form)));\n    // The server must check the value again.\n  });\n</script>"
    }
  }
});
