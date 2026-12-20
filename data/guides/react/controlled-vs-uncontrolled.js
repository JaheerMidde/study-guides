registerGuide("controlled-vs-uncontrolled", {
  id: "controlled-vs-uncontrolled",
  track: "react",
  order: 5,
  level: "Easy",
  title: "Controlled vs uncontrolled inputs, and the \"changing an uncontrolled input\" warning",
  concepts: ["react", "forms", "state", "dom"],
  goal: "You will understand controlled vs uncontrolled inputs, why React logs 'changing an uncontrolled input to be controlled' (almost always `undefined` flipping to a string), why `value` without `onChange` locks the field, why `<input type='file'>` is always uncontrolled, and when to choose `FormData`. The running example is an account settings form at `studio.example/settings`.",
  verified: "2026-12-20",
  expects: "This is a classic React fundamentals filter. A weak answer defines controlled vs uncontrolled vaguely without explaining the `undefined` to string flip behind the warning or why `|| ''` breaks numeric `0`. A strong candidate names one owner per input lifetime, coerces nullables with `?? ''`, explains why `<input type='file'>` must stay uncontrolled for browser security, and reaches for `FormData` when per-keystroke state adds no value.",
  ask: [
    "What is the difference between a controlled and an uncontrolled input in React?",
    "What causes the warning: *'A component is changing an uncontrolled input to be controlled'*?",
    "Why does `<input value={name} />` (with no `onChange`) stop me from typing?",
    "Why must `<input type='file'>` always be uncontrolled?"
  ],
  words: [
    ["Controlled input", "React state is the **single source of truth**: `<input value={val} onChange={e => setVal(e.target.value)} />`."],
    ["Uncontrolled input", "The **DOM itself** owns the value; you set an optional `defaultValue` and read it on submit via **`FormData`** or **`useRef`**."],
    ["`undefined` → string warning", "Passing `value={undefined}` makes React treat the input as **uncontrolled**; later passing `value='a'` flips it to **controlled** — triggering the warning."],
    ["`null` value warning", "Passing `value={null}` triggers a warning too — always coerce nullable values with **`?? ''`**."],
    ["`defaultValue` / `defaultChecked`", "Sets the **initial** value of an uncontrolled input without locking it to React state."],
    ["Read-only locked input", "Passing `value={text}` *without* `onChange` (or `readOnly`) locks the field — typing fires events, React keeps resetting it back to `text`."],
    ["`<input type='file'>`", "Browser security **forbids** JS from setting `input.value` programmatically on file inputs — so file inputs are **always uncontrolled**."],
    ["`FormData(e.currentTarget)`", "Standard Web API reading all named uncontrolled inputs cleanly on `<form onSubmit>` with zero `useState` per field."],
    ["Single source of truth", "An input must choose **one** owner (either React state OR the DOM) for its entire lifetime — never switch mid-life."],
    ["Per-keystroke validation", "Classic reason to pick **controlled** inputs (instant formatting, masking, disabling Submit dynamically, live character counter)."],
    ["`checked` vs `value`", "Checkboxes & radios are controlled via **`checked={bool}`** (NOT `value`), with `defaultChecked` when uncontrolled."],
    ["React 19 / RHF pattern", "Large forms often stay **uncontrolled** (using `FormData` or React Hook Form) to avoid re-rendering 40 fields on every single keystroke."]
  ],
  like: [
    "Driving a car yourself vs letting cruise control hold the pedal",
    "One metaphor instantly makes the warning obvious.",
    [
      ["Controlled (`value` + `onChange`)", "You hold the steering wheel — React dictates the exact value shown every single frame."],
      ["Uncontrolled (`defaultValue` + `FormData`/`ref`)", "The browser DOM holds the text; you simply read the odometer when the user clicks **Submit**."],
      ["The warning (`undefined` → `'hi'`)", "Telling the DOM *'you drive'* (`value={undefined}`), then halfway down the highway grabbing the wheel (`value='hi'`)."]
    ]
  ],
  flow: [
    "Pick **ONE** owner at mount and keep it forever.",
    "Need live validation/masking/disabling? -> **Controlled** (`value={v ?? ''}` + `onChange`)",
    "Simple submit-only form or `<input type='file'>`? -> **Uncontrolled** (`defaultValue` + `FormData`)",
    "Watch async data: `user?.name ?? ''` prevents `undefined` -> string flip.",
    "Checkboxes/radios use `checked` / `defaultChecked`!"
  ],
  who: ["`value ?? ''`", "`defaultValue`", "`FormData`", "file = uncontrolled", "never switch"],
  read: "Pick **one owner** for the input's whole life — **`value={v ?? ''}` + `onChange`** (controlled) OR **`defaultValue` + `FormData`** (uncontrolled) — never flip from `undefined` to a string.",
  explain: [
    "With a **controlled input**, React state is the single source of truth: you pass `value={text}` and update it in `onChange={(e) => setText(e.target.value)}`. That gives you total control for instant validation, credit-card masking, character counters, and enabling/disabling the Submit button live.",
    "With an **uncontrolled input**, the browser DOM owns the current text. You pass an optional `defaultValue` and read it once on submit via **`new FormData(e.currentTarget)`** (or a `useRef`) — zero React re-renders while typing. Note that **`<input type='file'>` is ALWAYS uncontrolled** because browser security forbids JavaScript from setting a file input's value.",
    "The infamous warning **`'A component is changing an uncontrolled input to be controlled'`** almost always has a tiny 1-line cause: initializing `const [name, setName] = useState();` (starts **`undefined`**) or binding **`value={user?.name}`** while `user` is still loading. React treats `value={undefined}` as **uncontrolled**; the moment the user types (or data arrives), `value` becomes `'a'` (**controlled**). Fix it permanently with **`useState('')`** and **`value={user?.name ?? ''}`**."
  ],
  steps: [
    [
      "Pick controlled vs uncontrolled deliberately",
      "Controlled: live validation, masking, dependent fields, clearing/setting programmatically. Uncontrolled: simple submit-only forms, huge forms (perf), and **mandatory** for `<input type='file'>`.",
      "Modern React leans heavily on native `<form>` + `FormData` (and React 19 Actions) for simple forms."
    ],
    [
      "Fix the #1 warning cause: `undefined` → string",
      "Never write `useState()` (no arg = `undefined`) for a controlled input. Always initialize `useState('')` and guard nullable API fields with **`value={data?.email ?? ''}`**.",
      "Same rule for `<input type='checkbox' checked={Boolean(flag)} />` (never `undefined`)."
    ],
    [
      "Fix the reverse warning: controlled → uncontrolled",
      "If state starts as `'alice'` and later gets reset with `setName(undefined)`, React warns in reverse. Always reset with `setName('')`.",
      "Never pass `value={null}` either — coerce with `?? ''`."
    ],
    [
      "Understand why `value={x}` without `onChange` locks typing",
      "In a controlled input, the DOM obeys React's `value` prop strictly. If `onChange` doesn't update `x`, React immediately snaps the input back to `x` on every key.",
      "If it's genuinely read-only, add the **`readOnly`** attribute (silences React's warning and aids accessibility)."
    ],
    [
      "Handle checkboxes, radios, and `<select>` cleanly",
      "Checkboxes & radios use **`checked`** + `e.target.checked` (controlled) or `defaultChecked` (uncontrolled). `<select>` takes `value` on `<select>` itself (never `selected` on `<option>`).",
      "And `<textarea>` uses `value`/`defaultValue` too — never children text."
    ],
    [
      "Remember `<input type='file'>` is always uncontrolled",
      "For security, browsers forbid scripts from assigning `fileInput.value = '/etc/passwd'`. Always read `e.target.files` via `onChange` or a ref (never pass `value={file}`).",
      "Only allowed programmatic assignment is resetting to `''`."
    ]
  ],
  detail: {
    gives: "Zero React input warnings, instant mastery of controlled vs uncontrolled trade-offs, and cleaner forms with `FormData` or `?? ''`.",
    not: "Uncontrolled inputs do **not** mean 'bad React' — `FormData` and libraries like React Hook Form deliberately use uncontrolled inputs for great performance."
  },
  tables: [
    {
      at: 1,
      title: "Controlled vs Uncontrolled inputs",
      head: ["Feature", "Controlled (`value` + `onChange`)", "Uncontrolled (`defaultValue` + `FormData`/`ref`)"],
      rows: [
        ["Source of truth", "React state", "The DOM element itself"],
        ["Instant masking / validation", "**Easy**", "Requires extra listeners"],
        ["Re-renders per keystroke", "Yes (every key)", "**Zero**"],
        ["Resetting form programmatically", "`setState('')`", "`form.reset()` or `key` change"],
        ["`<input type='file'>`", "**Forbidden by browsers.**", "**Required**"]
      ],
      note: "Don't forget: **`defaultValue`** sets the initial value once — changing `defaultValue` later does **not** overwrite what the user typed."
    }
  ],
  more: {
    2: {
      how: "Verify the `?? ''` guard for nullable/loading fields in Node JS:",
      lang: "js",
      code: "const cases = [undefined, null, '', 'alice@co.com'];\nconsole.log(cases.map(v => v ?? ''));",
      out: "[ '', '', '', 'alice@co.com' ]",
      see: "Every `undefined` / `null` becomes `''`, keeping the input **controlled for its entire lifetime**."
    }
  },
  staff: [
    "**Failure mode: `value={qty || ''}` erases numeric zero.** On `studio.example/settings`, `0 || ''` turns a valid quantity `0` into a blank box. Build the habit of nullish coalescing (`?? ''`), which only replaces `null` and `undefined`.",
    "**Trade-off: controlled flexibility vs render cost.** Controlled inputs re-render on every keystroke, which helps live validation and masking; large forms stay smoother with uncontrolled inputs (`FormData` or React Hook Form) or resetting via `key={record.id}` when switching records.",
    "**Cursor-jump edge case:** reformatting a controlled `<input>` value mid-string (like phone masking) can jump the caret to the end unless you restore `selectionStart` / `setSelectionRange` or format on blur.",
    "**Native `FormData` and React 19 Actions:** for straightforward login or settings forms, uncontrolled inputs with `<form action={...}>` remove repetitive `useState` boilerplate."
  ],
  deeper: {
    titles: [
      "Why `0 || ''` breaks numeric inputs (always use `?? ''`)",
      "Preventing cursor jump when masking controlled inputs",
      "Checkboxes (`checked`), `<select value>`, and `<textarea value>`",
      "Uncontrolled forms with `FormData` & React 19 Actions"
    ],
    next: ["props-vs-state", "html-forms", "usestate-vs-useref"]
  },
  practice: {
    title: "5-second warning fix",
    after: 1,
    points: [
      ["Initialize string state with `''`", "`useState('')` — never `useState()`."],
      ["Coerce API/optional values with `?? ''`", "`value={user?.name ?? ''}` (and `checked={Boolean(user?.active)}`)."],
      ["Never mix `defaultValue` and `value`", "React warns loudly — pick **one**."]
    ]
  },
  senior: {
    layers: {
      title: "React input control cheat sheet",
      head: ["Input type", "Controlled prop", "Uncontrolled prop"],
      rows: [
        ["`<input type='text'>` / `<textarea>`", "`value={s ?? ''}` + `onChange`", "`defaultValue`"],
        ["`<input type='checkbox' / 'radio'>`", "`checked={Boolean(b)}` + `onChange`", "`defaultChecked`"],
        ["`<select>`", "`value={v ?? ''}` + `onChange`", "`defaultValue`"],
        ["`<input type='file'>`", "**Always uncontrolled.**", "Read `e.target.files` / ref"]
      ],
      note: "Always prefer **`?? ''`** over `|| ''` so valid numeric `0` values are never erased."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Async user load", "`useState<User | null>(null)` -> `<input value={user?.email ?? ''} />` stays controlled before AND after fetch completes."]
        ]
      ]
    ],
    measure: [
      "**Console audit:** zero `'changing an uncontrolled input'` or `'read-only field'` warnings in dev or tests."
    ],
    code: {
      lang: "js",
      src: "const qty = 0;\nconsole.log('BAD ||:', qty || '', '| GOOD ??:', qty ?? '');",
      see: "`BAD ||:  | GOOD ??: 0` — always use nullish coalescing (`?? ''`), never `|| ''`."
    },
    add: "Senior engineers trace the exact **`undefined` → string** flip, prefer **`?? ''`** over `|| ''` (saving `0`), explain **`<input type='file'>` browser security**, handle **`checked` / `<select>` / `<textarea>`**, and use **uncontrolled `FormData`** cleanly for simple or large forms."
  },
  sources: [
    ["React Docs: `<input>` (Controlled vs Uncontrolled)", "https://react.dev/reference/react-dom/components/input"],
    ["React Docs: `FormData` & `<form>` Handling", "https://react.dev/reference/react-dom/components/form"],
    ["MDN: `FormData`", "https://developer.mozilla.org/en-US/docs/Web/API/FormData"]
  ],
  code: `import { useState } from 'react';

// 1. Controlled: instant live validation & zero undefined->string warning!
export function EmailField({ user }) {
  const [email, setEmail] = useState(user?.email ?? ''); // NEVER useState()!
  const isValid = email.includes('@');

  return (
    <label>
      Email:
      <input
        type="email"
        value={email} // always a string (never undefined or null!)
        onChange={(e) => setEmail(e.target.value)}
      />
      {!isValid && email.length > 0 && <span>Enter a valid email</span>}
    </label>
  );
}

// 2. Uncontrolled: zero re-renders per keystroke + native FormData!
export function QuickLoginForm({ onLogin }) {
  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onLogin({
      email: data.get('email'),
      remember: data.get('remember') === 'on',
    });
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" defaultValue="" placeholder="you@example.com" />
      <input name="remember" type="checkbox" defaultChecked />
      <input name="avatar" type="file" /> {/* ALWAYS uncontrolled! */}
      <button type="submit">Sign in</button>
    </form>
  );
}`,
  walk: [
    "`useState(user?.email ?? '')` guarantees `email` starts as a string — eliminating the uncontrolled-to-controlled warning even when `user` is `null` or loading.",
    "`EmailField` uses controlled state because it needs **live validation** on every keystroke.",
    "`QuickLoginForm` uses **uncontrolled inputs + `FormData`** — zero re-renders while typing, clean `e.currentTarget.reset()` on submit.",
    "`<input name='avatar' type='file' />` stays uncontrolled (browser security forbids setting its `value` programmatically)."
  ],
  blocks: {
    main: ["jsx", "Controlled live field vs uncontrolled FormData form"],
    intro: "Keep the exact warning causes side-by-side so you spot them instantly in PR reviews:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "3 lines that cause React input warnings",
        src: "// 1. Starts undefined -> becomes 'a' (uncontrolled -> controlled warning!)\nconst [name, setName] = useState();\n<input value={name} onChange={e => setName(e.target.value)} />\n\n// 2. Missing onChange (locks the input read-only!)\n<input value={name ?? ''} />\n\n// 3. Mixing defaultValue AND value on the same input!\n<input defaultValue='hi' value={name ?? ''} onChange={() => {}} />",
        notes: [
          "Fix all three cleanly: `useState('')`, pair `value` with `onChange` (or `readOnly`), and **never** combine `defaultValue` with `value`."
        ]
      }
    ]
  },
  demo: {
    read: "Before toggling the controls, predict which initial/next value combination on `studio.example/settings` triggers React's lifetime-switch warning.",
    controls: [
      { id: "initVal", label: "Initial value passed (0=undefined, 1='', 2='hi')", min: 0, max: 2, value: 0 },
      { id: "nextVal", label: "After typing (0=undefined, 1='a')", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const initUncontrolled = v.initVal === 0;
      const nextControlled = v.nextVal === 1;
      if (initUncontrolled && nextControlled) return "<b class='is-bad'>WARNING.</b> Started <b>uncontrolled</b> (<code>undefined</code>), switched to <b>controlled</b> (<code>'a'</code>). Fix with <code>?? ''</code>.";
      if (!initUncontrolled && !nextControlled) return "<b class='is-bad'>WARNING.</b> Started <b>controlled</b>, switched to <b>uncontrolled</b> (<code>undefined</code>). Reset with <code>''</code>.";
      return `<b class='is-good'>CLEAN.</b> Stayed ${nextControlled ? "<b>controlled</b>" : "<b>uncontrolled</b>"} for its whole lifetime.`;
    }
  },
  exercises: [
    [
      "Fix the async profile form warning",
      "`<input value={profile?.name} onChange={...} />` warns when the API responds. Fix in 5 characters.",
      "Coerce `undefined` to string.",
      "Change to **`value={profile?.name ?? ''}`** (keeps it controlled before AND after fetch)."
    ],
    [
      "Why does `value={0 || ''}` break a quantity box?",
      "A user clears a quantity input or enters `0` and suddenly the box goes blank. Why?",
      "Falsy `0` vs nullish `null`/`undefined`.",
      "`||` treats `0` as falsy and turns it into `''`. Use **`?? ''`** (nullish coalescing) instead."
    ],
    [
      "Why can't `<input type='file'>` be controlled?",
      "A dev writes `<input type='file' value={file} />` and React crashes. Why?",
      "Browser security model.",
      "Browsers forbid JS from setting a file input's path/value programmatically — always keep file inputs **uncontrolled** and read `e.target.files`."
    ]
  ],
  myths: [
    ["Uncontrolled inputs are deprecated / an anti-pattern in React.", "False — `FormData`, React Hook Form, and React 19 Actions rely on uncontrolled inputs for simplicity and performance."],
    ["`value={name || ''}` is always identical to `value={name ?? ''}`.", "`|| ''` destroys valid numeric **`0`** values; always prefer **`?? ''`**."],
    ["Changing `defaultValue` later updates what the user sees in an uncontrolled input.", "No — `defaultValue` sets only the **initial** value on mount."],
    ["Checkboxes are controlled using `value={isChecked}`.", "Checkboxes and radios use **`checked={Boolean(isChecked)}`** (and `defaultChecked` when uncontrolled)."],
    ["`<input type='file' value={file}>` works just like text inputs.", "Browser security forbids programmatic file values — file inputs must **always** be uncontrolled."]
  ],
  mistakes: [
    "Calling `useState()` (no `''` initial value) for a controlled input.",
    "Resetting controlled state to `undefined` or `null` instead of `''`.",
    "Forgetting `onChange` (or `readOnly`) when passing `value`.",
    "Passing both `defaultValue` and `value` on the same element."
  ],
  say: "On `studio.example/settings`, a controlled input keeps its value in React state via `value` and `onChange` — ideal for live validation or masking, though it re-renders on every key. An uncontrolled input lets the DOM own the text via `defaultValue` and `FormData`, avoiding keystroke re-renders and staying mandatory for `<input type='file'>` for browser security. The warning fires when `value` flips between `undefined`/`null` and a string, such as `useState()` before loading data. I fix it with `useState('')` and `?? ''` rather than `|| ''` so numeric zero stays visible.",
  follow: [
    "For checkboxes and radios the same lifetime rule applies using checked or defaultChecked, and for large forms like multi-step checkouts uncontrolled inputs via FormData or React Hook Form keep typing instantaneous.",
    ["Why use `?? ''` instead of `|| ''`?", "`|| ''` treats `0` as falsy and blanks out numeric inputs; `?? ''` only replaces `null` and `undefined`."],
    ["What happens if you pass `value={x}` with no `onChange`?", "The input locks read-only and React logs a warning — add `onChange` or mark it `readOnly`."],
    ["How do you reset an uncontrolled input when switching records?", "Call `form.reset()` or pass a new **`key={record.id}`** to the form."],
    ["How should `<select>` and `<textarea>` be controlled in React?", "Pass `value` and `onChange` directly on `<select>` / `<textarea>` (not `selected` on `<option>` or text children inside `<textarea>`)."]
  ],
  check: [
    ["Why does `studio.example/settings` log 'changing an uncontrolled input to be controlled' right after the profile API resolves?", "`value` started as `undefined` (uncontrolled, e.g. `profile?.email`) and flipped to a string once data arrived; coerce with `?? ''`."],
    ["Why can you not pass `value={file}` to an `<input type='file'>`?", "Browser security forbids JavaScript from setting file input values programmatically, so file inputs must stay uncontrolled."]
  ],
  quiz: [
    ["What goes wrong if you use `value={seats || ''}` on a numeric input when a user enters `0`?", "`||` treats `0` as falsy and blanks the field; use nullish coalescing `?? ''` instead."],
    ["How would you fix an uncontrolled `studio.example/settings` form that keeps showing the previous user's text after switching accounts?", "Pass `key={user.id}` to the form (or call `form.reset()`) so `defaultValue` re-initializes cleanly for the new record."],
    ["When should you choose uncontrolled inputs with `FormData` over controlled `useState` inputs?", "For simple submit-only forms or large 40-field forms where per-keystroke React re-renders and boilerplate add no value."],
    ["What happens when you render `<input value={name} />` without `onChange` or `readOnly`?", "The field locks because React snaps the DOM back to `name` on every keystroke and logs a read-only warning."]
  ],
  keys: [
    "**Controlled** (`value` + `onChange`) for live validation/masking; **uncontrolled** (`defaultValue` + `FormData`) for simple/large forms.",
    "Warning fix: **`useState('')`** and **`value={x ?? ''}`** (never `undefined` -> string).",
    "**`<input type='file'>`** is **always uncontrolled**; checkboxes use **`checked`**.",
    "Never mix `defaultValue` + `value`, and prefer **`?? ''`** over `|| ''`."
  ],
  moreKeys: [
    "Always pair `value` with `onChange` — or add `readOnly` if genuinely static.",
    "Use `form.reset()` or `key={id}` to reset uncontrolled forms cleanly."
  ],
  rule: "Pick one owner at mount (React state or DOM), coerce nullables with `?? ''`, and never switch mid-life.",
  portal: {
    good: [
      "Warning fires when `value` flips `undefined`/`null` → string; fix permanently with `useState('')` and `?? ''`.",
      "Controlled for live validation; uncontrolled (`FormData`) for simple/fast forms & mandatory for `type='file'`."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "forms", "state"],
      src: "<input value={user?.email ?? ''} onChange={(e) => setEmail(e.target.value)} />\n// NOT: value={user?.email} (undefined -> string warning!)"
    }
  }
});
