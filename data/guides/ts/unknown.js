registerGuide("unknown", {
  id: "unknown",
  track: "ts",
  order: 1,
  level: "Easy",
  title: "What is the difference between any, unknown and never?",
  concepts: ["typescript", "types", "any", "unknown", "never", "type safety"],
  goal: "You will be able to explain three special TypeScript types in plain words: `any` switches type checking off, `unknown` means 'could be anything, so check before use', and `never` means 'this can never happen'. You will know when to use each, and why `unknown` is the safe choice for data from outside your code.",
  expects: "This is a classic beginner TypeScript question. The interviewer wants to hear that `any` is an escape hatch that spreads unsafety, `unknown` forces you to narrow before use (perfect for API responses and caught errors), and `never` represents impossible values, useful for exhaustive checks.",
  ask: [
    "What happens to type checking when a value is typed `any`?",
    "Why is `unknown` safer for JSON from an API?",
    "When does TypeScript infer `never`, and how is it useful?",
    "What type does a `catch (error)` variable have, and how do you use it safely?"
  ],
  words: [
    ["Type", "A description of what a value can be, such as `string`, `number` or `{ name: string }`. TypeScript checks your code against it before it runs."],
    ["Type checking", "TypeScript reading your code and reporting mistakes, like calling `.toUpperCase()` on a number, before the code runs."],
    ["any", "A type that turns checking off for that value. You can do anything with it, and TypeScript will not warn you, even when it will crash."],
    ["unknown", "A type for 'this could be anything'. You cannot use it until you check what it actually is."],
    ["never", "A type with no possible values. It describes code that cannot be reached or functions that never return."],
    ["Narrowing", "Checking a value at runtime (with `typeof`, `instanceof`, `in` or a comparison) so TypeScript knows a more specific type inside that branch."],
    ["Type guard", "A check that narrows a type, such as `typeof x === 'string'` or a function returning `x is User`."],
    ["Escape hatch", "A way to switch off safety when you are stuck. `any` and `as` casts are escape hatches; they should be rare."],
    ["Exhaustive check", "Making TypeScript prove you handled every case of a union, by assigning the leftover value to `never`."],
    ["strict mode", "The `strict` compiler setting that turns on the most useful checks, including treating caught errors as `unknown`."],
    ["Top type", "A type every value fits into. `unknown` is the safe top type; `any` is the unsafe one."],
    ["Bottom type", "A type no value fits into. `never` is the bottom type."]
  ],
  like: [
    "Parcels at a post room",
    "`any` is a parcel with no label that you open and use without looking, trusting it is what you expected. `unknown` is a parcel marked 'contents unknown': you must open it and check before using what is inside. `never` is the parcel that cannot exist, like a delivery to an address that is not there.",
    [
      ["any", "Using the contents without looking; sometimes it is a bomb."],
      ["unknown", "Must open and check before use."],
      ["Narrowing", "Opening the parcel and reading what is inside."],
      ["never", "A delivery that cannot happen."]
    ]
  ],
  flow: [
    "1. Data from outside (API, JSON.parse, catch) starts as `unknown`",
    "2. Narrow it with typeof, instanceof, in or a schema",
    "3. Inside the narrowed branch, use it safely",
    "4. Avoid `any`; if you must use it, keep it small and local",
    "5. Use `never` to make TypeScript check every case is handled"
  ],
  who: ["any switches off", "unknown checks first", "narrowing", "never is impossible", "exhaustive checks"],
  read: "`any` turns type checking off and spreads risk. `unknown` accepts anything but makes you check before use, which is ideal for data from outside. `never` is the type of things that cannot happen, which TypeScript uses to prove you handled every case.",
  explain: [
    "TypeScript's job is to catch mistakes before code runs. `any` tells it to stop checking a value: you can call any method, read any property and pass it anywhere, and TypeScript stays silent. That feels convenient, but the mistakes are still there; they just appear at runtime instead. Worse, `any` spreads: if `data` is `any`, then `data.user` is `any`, and everything computed from it is unchecked too.",
    "`unknown` also accepts any value, but it is the opposite in spirit. You are not allowed to do anything with an `unknown` value until you prove what it is. `JSON.parse` returns data you have not checked, a `fetch` response's `.json()` is untrusted, and in strict mode a `catch (error)` variable is `unknown` because anything can be thrown. So you narrow: `if (typeof value === 'string')`, `if (error instanceof Error)`, or validate with a schema library such as Zod. Inside that check, TypeScript knows the specific type and helps you again.",
    "`never` is the type with no values at all. TypeScript gives it to a function that always throws or loops forever, and to a variable in a branch that cannot be reached. That sounds abstract, but it is very useful: if you have a union like `'card' | 'paypal'` and handle each case in a `switch`, assigning the value to a `never` variable in the `default` branch makes TypeScript complain the moment someone adds `'applepay'` and forgets to handle it."
  ],
  steps: [
    [
      "See what any hides",
      "Write `const data: any = JSON.parse('{\"price\": 10}'); data.price.toUpperCase();`. TypeScript says nothing, but it crashes at runtime because price is a number.",
      "Why: this is the cost of `any`, mistakes move from your editor to your users."
    ],
    [
      "Use unknown for outside data",
      "Write `const data: unknown = JSON.parse(text);`. Now `data.price` is an error until you check. This is what you want for API responses, localStorage values and messages from other windows.",
      "Turn on `strict` in tsconfig so caught errors are `unknown` too."
    ],
    [
      "Narrow before use",
      "`if (typeof data === 'object' && data !== null && 'price' in data && typeof data.price === 'number') { console.log(data.price.toFixed(2)); }`.",
      "For anything bigger than a couple of fields, use a schema library: `const product = ProductSchema.parse(data)`."
    ],
    [
      "Handle caught errors safely",
      "`try { ... } catch (error) { const message = error instanceof Error ? error.message : String(error); }`.",
      "Anything can be thrown in JavaScript, even a string or `undefined`, so do not assume `error.message` exists."
    ],
    [
      "Use never for exhaustive checks",
      "In a `switch` over a union, add `default: { const unhandled: never = method; throw new Error('Unhandled: ' + unhandled); }`.",
      "If a new case is added to the union, this line stops compiling until you handle it."
    ],
    [
      "Keep any rare and contained",
      "If you must use `any` (for example a badly typed library), wrap it in a small function that returns a proper type, and enable the `noImplicitAny` and lint rules like `@typescript-eslint/no-explicit-any` to stop it spreading.",
      "Prefer `unknown` plus narrowing, or a precise type, in almost every case."
    ]
  ],
  detail: {
    gives: "Code where data from outside is checked before use, errors are handled without assumptions, and TypeScript tells you whenever a new case is not handled.",
    not: "Types do not exist at runtime. `unknown` makes you write checks, but the checks themselves are ordinary JavaScript that runs in the browser or on the server."
  },
  tables: [
    {
      at: 1,
      title: "any, unknown and never side by side",
      head: ["", "any", "unknown", "never"],
      rows: [
        ["Which values fit?", "Everything", "Everything", "Nothing"],
        ["Can you use it directly?", "Yes, unchecked", "No, narrow first", "Never reached"],
        ["Spreads unsafety?", "Yes", "No", "No"],
        ["Typical use", "Escape hatch (rare)", "API data, JSON, caught errors", "Exhaustive checks, functions that throw"]
      ],
      note: "When in doubt, choose unknown over any."
    },
    {
      at: 3,
      title: "Narrowing an unknown value",
      head: ["Check", "Narrows to"],
      rows: [
        ["`typeof x === 'string'`", "string"],
        ["`Array.isArray(x)`", "any[] (then check elements)"],
        ["`x instanceof Error`", "Error"],
        ["`typeof x === 'object' && x !== null && 'id' in x`", "object with an id property"],
        ["`Schema.safeParse(x).success`", "The schema's type"]
      ],
      note: "Remember `typeof null === 'object'`, so always check for null too."
    }
  ],
  more: {
    3: {
      how: "These are the runtime checks that narrowing relies on:",
      lang: "js",
      code: "const values = ['hello', 42, null, { price: 10 }, new Error('boom')];\nfor (const v of values) {\n  if (typeof v === 'string') console.log('string:', v.toUpperCase());\n  else if (typeof v === 'number') console.log('number:', v.toFixed(1));\n  else if (v instanceof Error) console.log('error:', v.message);\n  else if (typeof v === 'object' && v !== null && 'price' in v) console.log('product price:', v.price);\n  else console.log('something else:', v);\n}",
      out: "string: HELLO\nnumber: 42.0\nsomething else: null\nproduct price: 10\nerror: boom",
      see: "Each branch only uses methods that exist for that kind of value; with unknown, TypeScript makes you write these checks."
    }
  },
  staff: [
    "Once you're comfortable with the three types, set guardrails: strict mode on, `@typescript-eslint/no-explicit-any` as an error, and a rule against unsafe member access on `any`.",
    "Put validation at the boundaries of the app (API clients, form submissions, localStorage) so everything inside works with precise, trusted types.",
    "Use helper functions for errors (`toErrorMessage(error: unknown): string`) so every catch block handles unknown errors the same way.",
    "Use never-based exhaustive checks on every union that drives behaviour (payment methods, order statuses), so adding a case is a compile-time to-do list."
  ],
  deeper: {
    titles: [
      "Lint and compiler guardrails against any",
      "Validating at the boundaries",
      "One helper for unknown errors",
      "Exhaustive checks as a to-do list"
    ],
    next: ["ts-narrowing-unions", "ts-types-from-values", "ts-generics-utility"]
  },
  practice: {
    title: "Classify the value",
    after: 2,
    points: [
      ["Result of JSON.parse", "unknown, then validate."],
      ["A function that always throws", "Returns never."],
      ["Badly typed third-party value", "Wrap the any in a small typed function."]
    ]
  },
  senior: {
    layers: {
      title: "Common type safety leaks",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Runtime crash TypeScript did not warn about", "Value typed any", "unknown plus narrowing or a precise type"],
        ["error.message is undefined in a catch", "Assumed thrown value is an Error", "instanceof Error check"],
        ["API change breaks the UI silently", "Response cast with `as Product`", "Validate with a schema at the boundary"],
        ["New union case not handled", "No exhaustive check", "never in the default branch"],
        ["any spreads through the codebase", "No lint rules", "no-explicit-any and no-unsafe-* rules"]
      ],
      note: "`as` casts are a polite form of any: they tell TypeScript to trust you without checking."
    },
    groups: [
      [
        "Where unknown belongs",
        [
          ["Input", "JSON.parse, response.json(), localStorage, postMessage."],
          ["Errors", "catch variables and promise rejection reasons."]
        ]
      ]
    ],
    measure: [
      "Count of explicit any in the codebase over time (aim downward)."
    ],
    code: {
      lang: "js",
      src: "function toErrorMessage(error) {\n  return error instanceof Error ? error.message : String(error);\n}\nconsole.log(toErrorMessage(new Error('Network down')), '|', toErrorMessage('plain string thrown'));",
      see: "`Network down | plain string thrown`. A safe helper for unknown errors."
    },
    add: "A strong answer explains that any disables checking and spreads, unknown requires narrowing and fits all outside data and caught errors, never represents impossible values used for exhaustive checks, and backs this with strict mode and lint rules."
  },
  sources: [
    ["TypeScript Handbook: Everyday Types (any)", "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"],
    ["TypeScript Handbook: Narrowing (never and exhaustiveness)", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"],
    ["TypeScript 3.0 release notes: the unknown type", "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html"]
  ],
  code: `// any: checking is OFF — this compiles, then crashes at runtime
const loose: any = JSON.parse('{"price": 10}');
loose.price.toUpperCase();          // TypeError: price.toUpperCase is not a function

// unknown: you must check before use
const data: unknown = JSON.parse('{"price": 10}');
// data.price;                      // Error: 'data' is of type 'unknown'
if (typeof data === 'object' && data !== null && 'price' in data && typeof data.price === 'number') {
  console.log(data.price.toFixed(2)); // safe: TypeScript knows price is a number
}

// Caught errors are unknown in strict mode
try {
  JSON.parse('not json');
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(message);
}

// never: prove every case is handled
type PaymentMethod = 'card' | 'paypal';

function fee(method: PaymentMethod): number {
  switch (method) {
    case 'card':
      return 0.3;
    case 'paypal':
      return 0.5;
    default: {
      const unhandled: never = method;   // error here if a new method is added
      throw new Error(\`Unhandled method: \${unhandled}\`);
    }
  }
}

// A function that never returns has return type never
function fail(message: string): never {
  throw new Error(message);
}`,
  walk: [
    "The `any` example compiles without complaint and crashes at runtime, which shows what `any` hides.",
    "The `unknown` example refuses `data.price` until the code checks it is an object, not null, has `price`, and that `price` is a number.",
    "The catch block treats the error as unknown and only reads `.message` after checking `instanceof Error`.",
    "In `fee`, the default branch assigns `method` to `never`. Today that is fine because both cases are handled; adding `'applepay'` to the union makes this line an error.",
    "`fail` always throws, so its return type is `never`."
  ],
  blocks: {
    main: ["ts", "any versus unknown, safe catch blocks, and never for exhaustive checks"],
    intro: "Types disappear at runtime, so narrowing uses ordinary JavaScript checks. Try them:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "The checks behind narrowing",
        src: "const values = ['hello', 42, null, { price: 10 }, new Error('boom')];\nfor (const v of values) {\n  if (typeof v === 'string') console.log('string:', v.toUpperCase());\n  else if (typeof v === 'number') console.log('number:', v.toFixed(1));\n  else if (v instanceof Error) console.log('error:', v.message);\n  // typeof null is 'object', so check for null as well\n  else if (typeof v === 'object' && v !== null && 'price' in v) console.log('product price:', v.price);\n  else console.log('something else:', v);\n}",
        out: "string: HELLO\nnumber: 42.0\nsomething else: null\nproduct price: 10\nerror: boom",
        notes: [
          "With an `unknown` value, TypeScript lets you use each method only inside the matching branch."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "type", label: "Value typed as (0 = any, 1 = unknown)", min: 0, max: 1, value: 0 },
      { id: "checked", label: "Code checks the value first (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.type === 0 && !v.checked) return "<b style='color:#f87171'>Compiles, may crash at runtime.</b> any lets you call anything without checks.";
      if (v.type === 0) return "<b style='color:#facc15'>Works, but nothing forced you to check.</b> The next developer may forget.";
      if (!v.checked) return "<b style='color:#60a5fa'>Compile error.</b> TypeScript refuses to let you use an unknown value unchecked: good.";
      return "<b style='color:#4ade80'>Safe.</b> unknown plus narrowing: TypeScript helps you inside the checked branch.";
    }
  },
  exercises: [
    [
      "Pick the type",
      "You read a value from localStorage and parse it with JSON.parse. Which type should the result have?",
      "Can you trust what is stored?",
      "unknown. Anything could be stored there, so validate it (with checks or a schema) before use."
    ],
    [
      "Fix the catch block",
      "`catch (e) { showToast(e.message); }` fails to compile in strict mode. Why, and how do you fix it?",
      "What can be thrown in JavaScript?",
      "e is unknown because anything can be thrown. Use `e instanceof Error ? e.message : String(e)`."
    ],
    [
      "Make the switch exhaustive",
      "An order status union gets a new case 'refunded', and the UI shows nothing for it. How could TypeScript have caught this?",
      "What type has no values?",
      "Add a default branch assigning the status to a never variable; adding 'refunded' would then cause a compile error until handled."
    ]
  ],
  myths: [
    ["any and unknown are the same.", "Both accept any value, but unknown forbids use until you narrow; any allows everything unchecked."],
    ["never is useless in real code.", "It powers exhaustive checks and describes functions that always throw."],
    ["Casting with `as` is a safe way to type API data.", "It tells TypeScript to trust you without checking; validate instead."],
    ["Caught errors are always Error objects.", "Anything can be thrown; treat them as unknown."],
    ["Types protect you at runtime.", "Types are removed when compiling; only your runtime checks protect you."]
  ],
  mistakes: [
    "Typing API responses as any.",
    "Casting unknown data with `as` instead of validating.",
    "Reading error.message without checking.",
    "Forgetting that typeof null is 'object'.",
    "Leaving switch statements over unions without an exhaustive check."
  ],
  say: "any turns type checking off for a value: you can do anything with it and TypeScript stays silent, so mistakes move to runtime, and the unsafety spreads to everything derived from it. unknown also accepts any value, but you must narrow it before use with typeof, instanceof, in checks or a schema, which makes it the right type for outside data such as JSON.parse results, API responses, localStorage and caught errors, which are unknown in strict mode. never is the type with no values: TypeScript uses it for functions that always throw and for unreachable branches, and I use it for exhaustive checks, assigning the leftover value in a switch's default branch to never, so adding a new union case causes a compile error until it is handled. I keep any rare and wrapped, and enforce that with strict mode and lint rules.",
  follow: [
    "Close with: any trusts blindly, unknown checks first, never proves completeness.",
    ["Why is unknown called a top type?", "Every value can be assigned to it, like any, but it is type-safe."],
    ["What is the difference between void and never?", "void means a function returns nothing useful; never means it never returns at all (throws or loops)."],
    ["How do you narrow to a custom type?", "Write a type guard function returning `value is User`, or use a schema library."],
    ["What does useUnknownInCatchVariables do?", "Part of strict mode; it types catch variables as unknown instead of any."]
  ],
  check: [
    ["What is the key difference between any and unknown?", "unknown must be narrowed before use; any can be used without checks."],
    ["When does TypeScript use never?", "For values that cannot exist: unreachable branches and functions that never return."]
  ],
  quiz: [
    ["Which type should JSON.parse results be treated as?", "unknown."],
    ["What type is a catch variable in strict mode?", "unknown."],
    ["How do you safely get a message from a caught error?", "`error instanceof Error ? error.message : String(error)`."],
    ["What does `typeof null` return?", "'object'."]
  ],
  keys: [
    "any switches checking off and spreads; avoid it.",
    "unknown accepts anything but requires narrowing; use it for outside data and errors.",
    "never has no values; use it for exhaustive checks.",
    "Narrowing is runtime JavaScript; types vanish after compiling."
  ],
  moreKeys: [
    "Prefer validation to `as` casts.",
    "Enforce with strict mode and no-explicit-any."
  ],
  rule: "Trust nothing from outside: unknown first, check, then use.",
  portal: {
    good: [
      "any disables checking and spreads; unknown accepts anything but must be narrowed (JSON, API data, catch errors).",
      "never has no values: functions that throw, unreachable code, and exhaustive switch checks."
    ],
    code: {
      lang: "ts",
      tags: ["typescript", "unknown", "never"],
      src: "catch (error) {\n  const msg = error instanceof Error ? error.message : String(error);\n}"
    }
  }
});
