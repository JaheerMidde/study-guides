registerGuide("optional-chaining-edge-cases", {
  id: "optional-chaining-edge-cases",
  track: "js",
  order: 23,
  level: "Hard",
  title: "Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence",
  concepts: ["javascript", "optional-chaining", "this", "edge-cases"],
  goal: "You will be able to predict every tricky `?.` edge case: **how far short-circuiting reaches** (`a?.b.c()` vs `(a?.b).c()`), why `(a?.b)()` still keeps `this` but crashes when `a` is `null`, skipped side effects (`a?.[++i]`), `delete a?.b`, and why older Babel/TS transpilers subtly diverged from native spec.",
  expects: "This Hard JS question checks whether you know `?.` is **not** simple find-and-replace sugar for `a && a.b`. Senior candidates nail **short-circuit scope**, **parentheses ending the short-circuit (but keeping `this`)**, **skipped side-effect arguments**, and **optional call returning `undefined`** (and NOT working with `new`, assignment or template literals!).",
  ask: [
    "How far does short-circuiting extend in `a?.b.c(d())` vs `(a?.b).c(d())`?",
    "Does `(obj?.greet)()` keep `this` like `obj?.greet()` does, and what if `obj` is `null`?",
    "What happens to side effects like `a?.[++i]` or `a?.fn(sideEffect())` when `a` is `null`?",
    "Where is `?.` forbidden (and how can transpilers diverge on `this` or `delete`)?"
  ],
  words: [
    ["Optional chaining (`?.`)", "Short-circuit operator returning `undefined` instead of throwing when the left side is `null` or `undefined`."],
    ["Nullish check only", "`?.` checks *only* `null` and `undefined` — `0?.toFixed()` and `''?.length` **do** run!"],
    ["Short-circuit scope", "Everything attached directly in the same property/call chain stops immediately once `?.` hits nullish."],
    ["Grouping parentheses `( ... )`", "Terminate the optional chain early — `(a?.b).c` evaluates `undefined.c` and **throws TypeError**!"],
    ["Optional call (`fn?.()`)", "Calls `fn` only if non-nullish; still throws `TypeError` if `fn` is e.g. `42` (not callable!)."],
    ["Optional index (`a?.[expr]`)", "Evaluates `expr` *only* when `a` is non-nullish — side effects inside `[...]` are skipped."],
    ["Reference preservation", "`a?.b()` and `(a?.b)()` both keep `a` as `this`. Storing the method first, `const f = a?.b; f()`, loses it."],
    ["`delete a?.b`", "Valid! Returns `true` silently without throwing when `a` is nullish (does not crash!)."],
    ["Forbidden positions", "Invalid on left-hand side of assignment (`a?.b = 1`), with `new a?.B()`, or tagged templates ``a?.`hi` ``."],
    ["Transpiler divergence", "Subtle bugs when Babel/SWC/TS rewrite `?.` into ternary checks for older browsers (extra temp vars, `this`, `delete`)."],
    ["Nullish coalescing (`??`)", "Pairs naturally with `?.`: `user?.name ?? 'Guest'` falls back only on `null`/`undefined`."],
    ["ES2020 build target", "Shipping native `?.` directly to modern browsers instead of bloated ternary downleveling."]
  ],
  like: [
    "An emergency shut-off valve on a water pipe",
    "When water (`a`) is `null`, the valve closes right at `?.`.",
    [
      ["`a?.b.c(d())`", "is one connected pipe — shutting the valve stops `b`, stops `.c`, AND never even turns on `d()`!"],
      ["`(a?.b).c`", "is installing a **break** in the pipe (`)`): after the valve outputs `undefined`, the next pipe `.c` slams right into `undefined` and bursts (`TypeError`)."],
      ["`a?.b()` vs `(a?.b)()`", "both keep `a` attached as `this`. But the bracket ends the safety valve: if `a` is `null`, the first gives `undefined` and the second throws."]
    ]
  ],
  flow: [
    "Evaluate left side of `?.`",
    "If `null` or `undefined` → stop chain",
    "Return `undefined` (skip rest of chain!)",
    "Parentheses `)` end short-circuit early",
    "Check non-nullish *non-function* throws!"
  ],
  who: ["only nullish", "skips args/props", "resets nothing", "breaks chain & `this`", "`(42)?.()` throws!"],
  read: "Think of **`?.`** as checking *strictly* `null | undefined` — **never** 'is it truthy?' and **never** 'is it a function?'",
  explain: [
    "Optional chaining (`?.`) is governed by a precise ECMAScript rule: if the value immediately before `?.` is `null` or `undefined`, the **entire unparenthesised chain** immediately evaluates to `undefined` without evaluating *any* remaining property accesses, index expressions or function call arguments.",
    "Wrapping part of the chain in **parentheses** — `(a?.b).c` or `(a?.greet)()` — ends the short-circuit early. If `a` is `null`, both throw a `TypeError`. If `a` exists, both work normally, and `(a?.greet)()` still runs with `this === a`.",
    "Remember **`?.` does NOT save you from wrong types**: `(42)?.foo` gives `undefined` (numbers box cleanly), while `const x = 42; x?.()` throws **`TypeError: x is not a function`**! And older transpilers rewriting `?.` into ternaries occasionally got `this`, `delete`, or double-evaluation wrong."
  ],
  steps: [
    [
      "Trace short-circuit scope vs parentheses",
      "`null?.a.b.c(boom())` safely returns `undefined` — `boom()` **never runs**! Wrapping `(null?.a).b` ends the optional chain at `)` and crashes reading `.b` of `undefined`.",
      "Always ask: *where does the closing `)` sit?*"
    ],
    [
      "Remember `?.` preserves `this` — storing the method loses it",
      "`obj?.greet()` calls `greet` with `this === obj`. Parentheses alone do not change that: `(obj?.greet)()` keeps `this` too. What loses it is taking the function out first: `const f = obj?.greet; f()` runs with `this === undefined` in strict mode.",
      "Same rule as `(obj.greet)()` — parentheses keep the link to `obj`, but a variable holds only the function."
    ],
    [
      "Trace skipped side effects inside brackets & args",
      "Given `let i = 0; const a = null; a?.[++i]; a?.fn(++i);` — `i` remains **`0`**!",
      "If you relied on `++i` or a logging call executing inside `a?.fn(log())`, it silently never runs when `a` is nullish."
    ],
    [
      "Watch non-nullish wrong types (`42?.()`)",
      "`?.` only short-circuits for `null` and `undefined`. If `cb` is `'hello'` or `{}` or `42`, `cb?.()` still throws `TypeError: cb is not a function`!",
      "Guard callbacks from untrusted sources with `if (typeof cb === 'function') cb()`."
    ],
    [
      "Know `delete`, assignment, `new` & template rules",
      "`delete a?.b` is **valid** (returns `true` safely when `a` is nullish!). Forbidden: `a?.b = 1` (SyntaxError), `new a?.B()` (SyntaxError), ``a?.`str` `` (SyntaxError).",
      "Also note: `null?.a ?? 'fallback'` combines naturally to default `undefined`."
    ],
    [
      "Watch transpiler divergence on legacy targets",
      "When Babel/SWC/TS downlevels `?.` to ES5/ES2019 ternaries, subtle edge cases can diverge: double evaluation of getters if not cached in a temp var, `this` loss in complex chains, or bundle bloat turning 1 concise line into 40 bytes of helper ternary code.",
      "Targeting modern browsers (`target: 'es2020+'`) ships native `?.` directly — smaller, faster and 100% spec-accurate!"
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "`order.customer?.address.street` for a guest",
      lanes: ["Looking at", "Value so far", "Skipped"],
      frames: [
        {
          caption: "JavaScript reads from left to right. `order` exists.",
          lanes: [["order"], ["{ customer: null }"], []]
        },
        {
          caption: "`order.customer` is `null`. The next sign is `?.`, so JavaScript checks the value in front of it.",
          lanes: [[".customer"], ["null"], []]
        },
        {
          caption: "`null` in front of `?.` ends the whole chain. `.address` and `.street` are not even looked at.",
          lanes: [["?."], ["undefined"], [".address", ".street"]]
        },
        {
          caption: "With brackets, the chain ends at the bracket. The part inside gives `undefined`, as before.",
          lanes: [["(order.customer?.address)"], ["undefined"], [".address"]]
        },
        {
          caption: "`.street` is now outside the chain. It reads from `undefined`, and that is a TypeError.",
          lanes: [[".street"], ["TypeError"], []]
        }
      ]
    },
    gives: "Native `?.` removes repetitive `a && a.b && a.b.c` guards while preserving short-circuiting, skipped side effects and `this` binding.",
    not: "`?.` does **not** guard against non-callable values like `42?.()`, invalid JSON shapes, or chains broken by grouping parentheses."
  },
  tables: [
    {
      at: 3,
      title: "Optional chaining edge-case matrix",
      head: ["Expression (`a = null`, `i = 0`)", "Result", "Why"],
      rows: [
        ["`a?.b.c(boom())`", "`undefined`", "Whole chain short-circuits (`boom` skipped!)"],
        ["`(a?.b).c`", "**Throws `TypeError`**", "Parens end short-circuit before `.c`"],
        ["`obj?.greet()` (`obj` exists)", "`this === obj`", "Method reference preserved"],
        ["`(obj?.greet)()` (`obj` exists)", "`this === obj`", "Parens keep the method reference"],
        ["`(a?.greet)()` (`a` is `null`)", "**Throws `TypeError`**", "Parens end the short-circuit, so `undefined` is called"],
        ["`a?.[++i]`", "`undefined` (`i` still `0`!)", "Index expression skipped"],
        ["`delete a?.b`", "`true` (no throw)", "Spec allows optional delete"],
        ["`const x = 42; x?.()`", "**Throws `TypeError`**", "`42` is not nullish, yet not callable"],
        ["`a?.b = 1`", "**`SyntaxError`**", "Cannot assign to optional chain"],
        ["`0?.toFixed(1)`", "`'0.0'`", "`0` is NOT nullish!"]
      ],
      note: "Shipping `target: 'es2020'` or newer avoids both transpiler bloat and subtle downlevel divergence."
    }
  ],
  more: {
    3: {
      how: "Verify short-circuit side effects and `this` detachment right in Console/Node.",
      lang: "js",
      code: "let i = 0; const a = null;\nconsole.log(a?.[++i], a?.fn(++i), 'i is still:', i);",
      out: "undefined undefined i is still: 0",
      see: "Both `++i` expressions were completely skipped!"
    }
  },
  staff: [
    "Overusing `a?.b?.c?.d?.e` throughout internal code often masks **missing validation at the API boundary**. Validate once on entry (Zod/parser) so internal code trusts required shapes instead of sprinkling `?.` everywhere and turning real schema bugs into silent `undefined`s.",
    "Remember **`target: 'es2020+'`** in Vite/TS/Babel eliminates transpiler size bloat and rare downlevel bugs around `this` and `delete`.",
    "Watch **`?.` combined with `??`**: `user?.name ?? 'Guest'` cleanly treats both `null`/`undefined` as `'Guest'` while preserving `''` or `0` — unlike `||`.",
    "Watch **call-with-wrong-type**: `props.onClick?.()` crashes if a JS caller accidentally passes a non-function boolean/string — TypeScript catches it at compile time, and `typeof fn === 'function'` guards untrusted runtime plugins."
  ],
  deeper: {
    titles: [
      "Don't mask schema bugs with endless `?.`",
      "Target ES2020+ to ship native `?.`",
      "Pair `?.` with `??` (not `||`)",
      "Guard untrusted callbacks with `typeof`"
    ],
    next: ["this-rules", "equality-coercion", "var-let-const"]
  },
  practice: {
    title: "Safe optional chaining rules",
    after: 1,
    points: [
      ["Never put side effects inside `a?.fn(side())`", "Move side effects to their own line if they must always run."],
      ["Never wrap `(obj?.m)()`", "Write `obj?.m()` directly, so the call is skipped when `obj` is nullish."],
      ["Validate once at boundaries", "Avoid defensive `?.` deep inside trusted typed domain code."]
    ]
  },
  senior: {
    layers: {
      title: "Optional chaining surprises",
      head: ["Bug", "Cause", "Fix"],
      rows: [
        ["`(user?.profile).name` crashes", "Parentheses terminated short-circuit early", "Remove parens: `user?.profile.name`"],
        ["`const save = obj?.save; save()` sees `this === undefined`", "The variable holds only the function", "Call `obj?.save()` directly"],
        ["Counter never incremented in `a?.[++i]`", "Short-circuit skipped bracket expression", "Compute index before `?.`"],
        ["`maybeFn?.()` throws `TypeError`", "Value was non-nullish non-function (e.g. `42`)", "Check `typeof maybeFn === 'function'`"],
        ["Silently shows blank UI on API rename", "Sprinkled `?.` hid missing field", "Validate API payload at boundary"]
      ],
      note: "The easiest way to sound senior on `?.`: explain **parentheses end short-circuiting but keep `this`**, and **transpiling to ES5 adds size + edge-case divergence**."
    },
    groups: [
      [
        "Combining with nullish coalescing",
        [
          ["Always safe for `0` & `''`", "`item?.count ?? 0` preserves `0` cleanly."]
        ]
      ]
    ],
    measure: [
      "**Build target check:** verify `vite build` / `tsconfig` targets `es2020+` so native `?.` ships instead of verbose ternaries."
    ],
    code: {
      lang: "js",
      src: "'use strict';\nconst obj = { v: 10, get() { return this?.v; } };\nconsole.log('direct:', obj?.get(), '| grouped:', (obj?.get)());\nconst get = obj?.get;\nconsole.log('stored:', get());",
      see: "`direct: 10 | grouped: 10`, then `stored: undefined`. Parentheses keep `this`. Storing the method in a variable loses it."
    },
    add: "Senior engineers trace short-circuit scope vs parentheses, know that `(obj?.m)()` keeps `this` but no longer skips the call when `obj` is nullish, note skipped side effects in `a?.[++i]` and `a?.fn(side())`, know `42?.()` still throws, understand transpiler divergence when downleveling below ES2020, and warn against masking API bugs with endless `?.`."
  },
  scenario: {
    title: "the crash that a tidy-up caused",
    text: [
      "A checkout page shows the customer's street. For guests there is no customer, and that has worked for months, because the code uses `?.`.",
      "After a small clean-up the page goes blank for every guest. The error monitor shows `Cannot read properties of undefined (reading 'street')`. The change looks harmless: someone added brackets 'to make it easier to read'."
    ],
    code: {
      lang: "js",
      src: "// before: guests see nothing, customers see their street\nconst street = order.customer?.address.street;\n\n// after: crashes for guests\nconst street = (order.customer?.address).street;"
    },
    asks: [
      "What do the brackets change?",
      "What does `order.customer?.address.street` do if there is a customer without an address?",
      "Where would you put `?.`, and where would you rather check the data once?"
    ]
  },
  prereqs: ["js-objects-arrays", "this-rules", "equality-coercion"],
  edge: [
    {
      q: "Does `a?.b.c` protect you if `b` is missing?",
      a: "No. `?.` checks only the value directly in front of it. If `a` exists and `b` does not, `.c` crashes. Write `a?.b?.c` if `b` may really be missing.",
      code: "const order = { customer: {} };\ntry { console.log(order.customer?.address.street); } catch (e) { console.log(e.name); }\nconsole.log(order.customer?.address?.street);",
      out: "TypeError\nundefined"
    },
    {
      q: "Is `a?.b` the same as `a && a.b`?",
      a: "Not for `0`, `''` or `false`. `&&` gives you back that value, while `?.` goes on, because these are not `null` or `undefined`.",
      code: "const text = '';\nconsole.log([text && text.length, text?.length]);",
      out: "[ '', 0 ]"
    },
    {
      q: "Can `?.` protect a variable that was never declared?",
      a: "No. Looking up the name fails before `?.` gets a chance. Use `globalThis.name?.x` for something that may not exist.",
      code: "try { settings?.theme; } catch (e) { console.log(e.name); }\nconsole.log(globalThis.settings?.theme);",
      out: "ReferenceError\nundefined"
    },
    {
      q: "Why does `price?.5:1` work, although it looks like `?.`?",
      a: "It is a normal condition: `price ? .5 : 1`. JavaScript does not read `?.` as an operator when a digit follows, so old code keeps working.",
      code: "const price = 10;\nconsole.log(price?.5:1);",
      out: "0.5"
    },
    {
      q: "Where is `?.` not allowed?",
      a: "On the left side of `=`, after `new`, and before a template string: `a?.b = 1`, `new a?.B()` and the tag form are all syntax errors. `delete a?.b` is allowed, and so is a private field: `a?.#b`."
    },
    {
      q: "What does `?.` do to a type in TypeScript?",
      a: "It adds `undefined` to the result. If the value in front can never be `null` or `undefined`, the lint rule `no-unnecessary-condition` reports it. That is useful: a needless `?.` tells the next reader that something may be missing."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: Optional chaining (`?.`)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining"],
    ["ECMAScript Spec: Optional Chains", "https://tc39.es/ecma262/#sec-optional-chains"],
    ["V8 Blog: Optional chaining", "https://v8.dev/features/optional-chaining"]
  ],
  code: `'use strict';
let calls = 0;
const sideEffect = () => ++calls;

const empty = null;
console.log('1. chain skipped:', empty?.a.b(sideEffect()), 'calls:', calls);
console.log('2. index skipped:', empty?.[sideEffect()], 'calls:', calls);
console.log('3. delete ok:    ', delete empty?.prop);
console.log('4. 0 not nullish:', (0)?.toFixed(1));

const obj = { name: 'Sam', greet() { return this?.name; } };
console.log('5. direct this:  ', obj?.greet());
console.log('6. grouped this: ', (obj?.greet)());

try {
  const x = 42;
  x?.();
} catch (e) {
  console.log('7. non-callable: ', e.name + ':', e.message);
}`,
  walk: [
    "Lines 1–2 prove the entire unparenthesised chain and bracket expressions skip evaluation (`calls` stays `0`).",
    "Line 3 shows `delete empty?.prop` is valid and returns `true` safely.",
    "Line 4 proves `0` is *not* nullish — `.toFixed(1)` executes normally.",
    "Lines 5–6 prove `obj?.greet()` and `(obj?.greet)()` both keep `this === obj`, so both print `Sam`.",
    "Line 7 proves `?.()` only guards nullish values — calling `42?.()` still throws `TypeError`."
  ],
  blocks: {
    main: ["javascript", "7 optional chaining edge cases in one runnable script"],
    intro: "Run all 7 edge cases together above, then verify why grouping parens crash `(null?.a).b`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "parentheses end short-circuiting early",
        src: "const user = null;\ntry {\n  console.log((user?.profile).name);\n} catch (e) {\n  console.log(e.name + ':', e.message);\n}",
        out: "TypeError: Cannot read properties of undefined (reading 'name')",
        notes: [
          "The `)` stops the optional chain early, returning `undefined` — then `.name` immediately throws!"
        ]
      },
      {
        lang: "js",
        title: "check once at the border, then read without fear",
        src: "// Turns whatever the API sends into the shape the app relies on\nfunction readOrder(raw) {\n  if (typeof raw?.id !== 'string') throw new TypeError('order.id is missing');\n  const address = raw.customer?.address;\n  return {\n    id: raw.id,\n    isGuest: !raw.customer,\n    street: address?.street ?? null,        // missing is allowed here, and only here\n    total: Number(raw.total ?? 0),\n  };\n}\n\nconst label = (order) => order.isGuest ? 'Guest' : order.street ?? 'No address yet';\n\nconst answers = [\n  { id: 'A1', total: '12.50', customer: { address: { street: 'Main St 1' } } },\n  { id: 'A2', total: 0 },\n  { id: 'A3', customer: {} },\n  null,\n];\nfor (const raw of answers) {\n  try { const order = readOrder(raw); console.log(order.id, label(order), order.total); }\n  catch (e) { console.log('rejected:', e.message); }\n}",
        out: "A1 Main St 1 12.5\nA2 Guest 0\nA3 No address yet 0\nrejected: order.id is missing",
        notes: [
          "All the doubt about the data is in one function. The rest of the app reads `order.street` without any `?.`.",
          "A wrong answer from the API gives a clear message at once, and not an empty page three components later.",
          "In a larger project, use a schema library such as Zod for the same job."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "expr", label: "Evaluate expression (strict mode)", options: ["null?.a.b(boom())", "(null?.a).b", "null?.[++i]", "obj?.greet()", "(obj?.greet)()", "delete null?.x", "(42)?.()", "0?.toFixed(1)"] }
    ],
    run: v => {
      const m = {
        "null?.a.b(boom())": "Result: <b><code>undefined</code></b> (short-circuits entire chain — <code>boom()</code> never runs!).",
        "(null?.a).b": "<b>Throws <code>TypeError</code>!</b> Closing <code>)</code> ends short-circuit early → evaluates <code>undefined.b</code>.",
        "null?.[++i]": "Result: <b><code>undefined</code></b> (<code>++i</code> is completely skipped; <code>i</code> unchanged!).",
        "obj?.greet()": "Returns <b><code>'Sam'</code></b> (preserves <code>this === obj</code>!).",
        "(obj?.greet)()": "Returns <b><code>'Sam'</code></b> (parens keep <code>this</code>). With <code>obj = null</code> it would throw, because the short-circuit ends at <code>)</code>.",
        "delete null?.x": "Returns <b><code>true</code></b> safely without throwing.",
        "(42)?.()": "<b>Throws <code>TypeError</code>!</b> <code>?.</code> only checks <code>null</code>/<code>undefined</code>, NOT whether it is callable.",
        "0?.toFixed(1)": "Returns <b><code>'0.0'</code></b> (<code>0</code> is falsy, NOT nullish!)."
      };
      return m[v.expr];
    }
  },
  exercises: [
    [
      "Why does `i` stay `0`?",
      "Given `let i = 0; const map = null; map?.[++i];`, what is `i`?",
      "Does short-circuiting skip bracket expressions?",
      "`0` — the bracket expression is never evaluated when `map` is nullish."
    ],
    [
      "Fix a broken `this` in optional call",
      "Why does `const run = svc?.run; run()` fail in strict mode while `svc?.run()` works?",
      "What does the variable still know about `svc`?",
      "Nothing: it holds only the function, so `this` is `undefined`. Call `svc?.run()` directly, or use `svc?.run.bind(svc)`."
    ],
    [
      "Guard an untrusted callback properly",
      "A plugin passes `cfg.onDone = 'yes'`. Does `cfg.onDone?.()` stay safe?",
      "Is `'yes'` nullish?",
      "No — throws `TypeError: cfg.onDone is not a function`! Guard with `if (typeof cfg.onDone === 'function') cfg.onDone();`."
    ]
  ],
  myths: [
    ["`?.` skips falsy values like `0` and `''`.", "It checks **only** `null` and `undefined` — `0?.toFixed(1)` runs normally."],
    ["`fn?.()` silently ignores non-functions like `42` or `'abc'`.", "It still throws `TypeError` for any non-nullish non-callable value."],
    ["`(a?.b).c` safely returns `undefined` if `a` is `null`.", "Parentheses terminate short-circuiting early, so `.c` crashes on `undefined`."],
    ["`(obj?.fn)()` is identical to `obj?.fn()`.", "Both keep `this`. But if `obj` is nullish, `obj?.fn()` gives `undefined` and `(obj?.fn)()` throws a `TypeError`."],
    ["`delete a?.b` is a SyntaxError.", "It is valid and safely returns `true` when `a` is nullish."]
  ],
  mistakes: [
    "Putting side effects inside `a?.fn(sideEffect())` expecting them to run.",
    "Wrapping optional method calls in parens `(obj?.method)()`.",
    "Sprinkling `?.` everywhere instead of validating API data once at entry.",
    "Downleveling `?.` to ES5 unnecessarily when targeting modern browsers."
  ],
  say: "Optional chaining short-circuits strictly on null or undefined — never other falsy values like zero or empty string — and stops the entire unparenthesised chain immediately, skipping later property reads, bracket expressions like ++i, and function arguments. Grouping parentheses end the short-circuit: (a?.b).c throws a TypeError, and so does (a?.m)() when a is null. They don't change this, though: (obj?.m)() still keeps it. Storing the method in a variable is what loses it. It also doesn't guard non-nullish non-functions like 42?.(), forbids assignment, new and tagged templates, and works best shipped natively on ES2020+ targets to avoid transpiler bloat and subtle downlevel divergence.",
  follow: [
    "In real codebases I validate external shapes once at the boundary rather than masking schema bugs with long a?.b?.c?.d chains everywhere, and combine ?. with ?? rather than || so valid 0 or empty string values survive.",
    ["Does `a?.[++i]` increment `i` if `a` is `null`?", "No — short-circuiting skips evaluating the bracket expression completely."],
    ["Why does `42?.()` throw?", "Because `42` is neither `null` nor `undefined`, so JS attempts to invoke it as a function and throws `TypeError`."],
    ["Does `(obj?.greet)()` lose `this`?", "No. Parentheses keep the reference to `obj`. Only `const f = obj?.greet; f()` or `(0, obj?.greet)()` lose it. Some older transpiler versions got this wrong."],
    ["Why target ES2020+ in Vite/TypeScript?", "It ships native `?.` directly — smaller bundles and zero transpiler divergence on `this` or `delete`."]
  ],
  check: [
    ["Does `0?.toFixed(1)` short-circuit?", "No — `0` is not nullish; it returns `'0.0'`."],
    ["What happens when running `(null?.a).b`?", "Throws `TypeError` because `)` ends the optional chain early."]
  ],
  quiz: [
    ["Is `delete null?.foo` valid JS?", "Yes — returns `true` without throwing."],
    ["Is `a?.b = 1` valid JS?", "No — `SyntaxError`."],
    ["Which keeps `this`: `obj?.fn()` or `(obj?.fn)()`?", "Both. The difference is that the second one throws when `obj` is nullish."],
    ["What happens if `x = 'hi'` and you call `x?.()`?", "Throws `TypeError: x is not a function`."]
  ],
  keys: [
    "`?.` short-circuits ONLY on `null` and `undefined` (never `0` or `''`).",
    "Skips the entire unparenthesised chain — including `[++i]` and call args.",
    "Parentheses `)` end short-circuiting, but they keep `this`.",
    "`42?.()` still throws; `delete a?.b` is valid; assignment/`new`/templates are invalid."
  ],
  moreKeys: [
    "Ship native `?.` (`target: 'es2020+'`) to avoid transpiler bloat/divergence.",
    "Validate at boundaries instead of masking bugs with endless `?.`."
  ],
  rule: "Watch the closing parenthesis — `)` stops the short-circuit, while `this` stays.",
  portal: {
    good: [
      "`?.` checks only `null`/`undefined`, skipping rest of chain (incl. `[++i]` & args).",
      "Grouping parens end short-circuiting (`(a?.b).c` throws) but keep `this`. Storing the method (`const f = obj?.m`) loses it.",
      "`42?.()` still throws; `delete a?.b` is valid; ship native ES2020+ to avoid transpiler divergence."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "optional-chaining", "this", "edge-cases"],
      src: "'use strict';\nconst obj = { v: 10, get() { return this?.v; } };\nconsole.log(obj?.get(), (obj?.get)()); // 10 undefined"
    }
  }
});
