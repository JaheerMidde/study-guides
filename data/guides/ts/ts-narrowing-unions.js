registerGuide("ts-narrowing-unions", {
  id: "ts-narrowing-unions",
  track: "ts",
  order: 2,
  level: "Medium",
  title: "Narrowing, discriminated unions and exhaustive checks",
  replacesTitle: "How does narrowing work?",
  concepts: ["typescript", "narrowing", "unions", "discriminated unions", "type guards", "exhaustive checks"],
  goal: "You will be able to explain how TypeScript works out a more specific type inside an `if` or `switch`, model data that can be in one of several shapes with a discriminated union (for example loading, success or error), write your own type guards, and make the compiler prove you handled every case.",
  expects: "The interviewer wants to see that you use the type system to make invalid states impossible. Explain narrowing with simple checks, then show a discriminated union replacing several optional fields or booleans, and finish with a never-based exhaustive check.",
  ask: [
    "What is narrowing, and which checks cause it?",
    "What is a discriminated union, and why is it better than several optional fields?",
    "How do you write a custom type guard?",
    "How do you make TypeScript tell you when a new case is not handled?"
  ],
  words: [
    ["Union type", "A type that can be one of several types, written with `|`, such as `string | number`."],
    ["Narrowing", "TypeScript working out a more specific type in a branch, based on a check like `typeof x === 'string'`."],
    ["Control flow analysis", "TypeScript following your `if`, `return` and `switch` statements to know what type a variable has at each point."],
    ["typeof guard", "`typeof x === 'string'` narrows to string; works for primitive types."],
    ["instanceof guard", "`x instanceof Date` narrows to Date; works for classes."],
    ["in guard", "`'email' in user` narrows to the union members that have an `email` property."],
    ["Discriminant", "A shared property with a different literal value in each member, such as `status: 'loading' | 'success' | 'error'`."],
    ["Discriminated union", "A union of object types that all have the same discriminant property, so checking it tells TypeScript exactly which shape you have."],
    ["Type predicate", "A function return type like `value is User`, which tells TypeScript the value is a User when the function returns true."],
    ["Assertion function", "A function with return type `asserts value is User` that throws if the value is not a User, narrowing the rest of the code."],
    ["Exhaustive check", "Assigning the leftover value to `never` in a default branch, so TypeScript errors if any case is unhandled."],
    ["Impossible state", "A combination of values that should never happen, such as `isLoading: true` and `error` set at the same time."]
  ],
  like: [
    "Sorting post by the colour of the envelope",
    "A post room receives three kinds of envelopes: blue for invoices, green for letters, red for urgent notices. Each kind has different contents. Looking at the colour (the discriminant) tells you exactly what is inside and how to handle it. If a new yellow envelope appears and nobody has a tray for it, the exhaustive check is the alarm that goes off.",
    [
      ["Union", "The pile of mixed envelopes."],
      ["Discriminant property", "The envelope colour."],
      ["Narrowing", "Opening only after checking the colour, so you know what to expect."],
      ["Exhaustive check", "An alarm when an envelope colour has no tray."]
    ]
  ],
  flow: [
    "1. Model the data as a union of shapes, each with a literal discriminant",
    "2. Check the discriminant with switch or if",
    "3. Inside each branch, TypeScript knows the exact shape",
    "4. Use type predicates for checks TypeScript cannot infer",
    "5. End with a never check so new cases cannot be forgotten"
  ],
  who: ["unions", "narrowing checks", "discriminant", "type predicates", "never check"],
  read: "Narrowing lets TypeScript know a more specific type after a check. Model alternative shapes as a discriminated union with a literal `status` or `type` field, switch on it to get the exact shape in each branch, write type predicates for custom checks, and finish with a never check so every case is handled.",
  explain: [
    "A union type says a value can be one of several things, like `string | number`. You cannot call `.toUpperCase()` on it directly, because it might be a number. Narrowing solves this: after `if (typeof value === 'string')`, TypeScript knows that inside the `if` the value is a string. It understands many checks: `typeof`, `instanceof`, `in`, equality with literal values, truthiness and `Array.isArray`. It also follows early returns, so after `if (!user) return;` it knows `user` is defined for the rest of the function.",
    "Narrowing becomes really powerful with discriminated unions. Imagine a request that can be loading, successful with data, or failed with an error. A common beginner model is `{ isLoading: boolean; data?: Product; error?: string }`, which allows nonsense like `isLoading: true` with an error and data at the same time. A discriminated union describes only the real states: `{ status: 'loading' } | { status: 'success'; data: Product } | { status: 'error'; error: string }`. When you check `state.status === 'success'`, TypeScript knows `state.data` exists, and `state.error` is not even available.",
    "Sometimes TypeScript cannot work out a check by itself, for example validating that unknown JSON is a `User`. You then write a type predicate: `function isUser(x: unknown): x is User { ... }`. When it returns true, TypeScript treats the value as a `User`. An assertion function (`asserts x is User`) throws instead of returning false. Finally, for every switch over a discriminated union, add a default branch that assigns the value to `never`: if someone adds a `'refunded'` status later, the code stops compiling until the new case is handled."
  ],
  steps: [
    [
      "Narrow simple unions",
      "For `function format(v: string | number)`, write `if (typeof v === 'number') return v.toFixed(2); return v.trim();`. After the `if` returns, TypeScript knows `v` is a string.",
      "Early returns keep code flat and make narrowing easy to follow."
    ],
    [
      "Replace booleans and optional fields with a discriminated union",
      "Change `{ isLoading: boolean; data?: Product; error?: string }` to `type State = { status: 'idle' } | { status: 'loading' } | { status: 'success'; data: Product } | { status: 'error'; error: string }`.",
      "Why: invalid combinations simply cannot be written any more."
    ],
    [
      "Switch on the discriminant",
      "`switch (state.status) { case 'loading': return <Spinner />; case 'success': return <ProductView product={state.data} />; case 'error': return <p>{state.error}</p>; }`.",
      "Inside each case you get autocompletion for exactly the fields that exist."
    ],
    [
      "Add an exhaustive check",
      "`default: { const unhandled: never = state; return unhandled; }` (or call a helper `assertNever(state)`).",
      "Adding a new member to the union now produces a compile error at every switch that forgot it."
    ],
    [
      "Write type predicates for custom checks",
      "`function isUser(x: unknown): x is User { return typeof x === 'object' && x !== null && 'id' in x && typeof x.id === 'string'; }`. Use it with `if (isUser(data))`.",
      "Keep predicates honest: if the check is wrong, TypeScript will trust it anyway. For complex shapes use a schema library."
    ],
    [
      "Use the in operator for unions of objects without a discriminant",
      "For `type Contact = { email: string } | { phone: string }`, `if ('email' in contact)` narrows to the email shape.",
      "Prefer adding an explicit discriminant when you design the type; `in` checks are for types you do not control."
    ]
  ],
  detail: {
    gives: "Data models where impossible states cannot be written, branches with exactly the right fields available, and compile errors whenever a new case is added but not handled.",
    not: "Narrowing does not check data at runtime by itself. It relies on the checks you write; a wrong type predicate will mislead the compiler."
  },
  tables: [
    {
      at: 1,
      title: "Checks that narrow",
      head: ["Check", "Example", "Narrows to"],
      rows: [
        ["typeof", "`typeof x === 'string'`", "string"],
        ["instanceof", "`x instanceof Date`", "Date"],
        ["in", "`'email' in contact`", "Members with email"],
        ["Equality with a literal", "`state.status === 'error'`", "The error member"],
        ["Truthiness", "`if (user)`", "Non-null, non-undefined (careful with 0 and '')"],
        ["Type predicate", "`isUser(x)`", "User"]
      ],
      note: "Truthiness also removes 0, '' and false, so prefer explicit checks for numbers and strings."
    },
    {
      at: 2,
      title: "Booleans versus a discriminated union",
      head: ["Model", "Possible combinations", "Valid ones"],
      rows: [
        ["`isLoading`, `isError`, optional `data`, optional `error`", "16", "4"],
        ["`status` union with fields per state", "4", "4"]
      ],
      note: "Every invalid combination is a bug waiting to happen; the union removes them."
    }
  ],
  more: {
    3: {
      how: "The same switch in plain JavaScript; TypeScript adds the guarantee that each branch has the right fields:",
      lang: "js",
      code: "function render(state) {\n  switch (state.status) {\n    case 'loading': return 'Loading…';\n    case 'success': return 'Product: ' + state.data.name;\n    case 'error': return 'Error: ' + state.error;\n    default: throw new Error('Unhandled status: ' + state.status);\n  }\n}\nconsole.log(render({ status: 'loading' }));\nconsole.log(render({ status: 'success', data: { name: 'MacBook Air' } }));\nconsole.log(render({ status: 'error', error: 'Not found' }));",
      out: "Loading…\nProduct: MacBook Air\nError: Not found",
      see: "In TypeScript, `state.data` is only available in the success case and `state.error` only in the error case."
    }
  },
  staff: [
    "Once you're comfortable with the pattern, use discriminated unions for every piece of state with distinct phases: requests, forms, wizards, payment flows. Review PRs that add parallel booleans.",
    "Keep a shared `assertNever` helper so exhaustive checks are one line and produce a clear runtime error if bad data slips through.",
    "Generate types for API responses from a schema (OpenAPI or Zod) and narrow on their discriminants, so the frontend and backend agree on the cases.",
    "Be careful with type predicates: they are unchecked promises to the compiler. Unit-test them, or derive them from a schema."
  ],
  deeper: {
    titles: [
      "Discriminated unions for every phased state",
      "A shared assertNever helper",
      "API types generated from a schema",
      "Testing type predicates"
    ],
    next: ["unknown", "ts-types-from-values", "choosing-state-management"]
  },
  practice: {
    title: "Refactor a request state",
    after: 2,
    points: [
      ["Before", "isLoading, isError, data?, error?"],
      ["After", "status: 'idle' | 'loading' | 'success' | 'error' with fields per case."],
      ["Guard", "A never check in the switch."]
    ]
  },
  senior: {
    layers: {
      title: "Narrowing problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Loading spinner and error shown together", "Independent booleans", "Discriminated union with status"],
        ["New status renders nothing", "No exhaustive check", "never in default, or assertNever"],
        ["`data` possibly undefined everywhere", "Optional fields instead of per-state shapes", "Put data only on the success member"],
        ["Zero quantity treated as missing", "Truthiness narrowing", "Explicit `!== undefined` checks"],
        ["Crash despite a type guard", "Predicate checks too little", "Stricter predicate or schema validation"]
      ],
      note: "Model the real states, and let the compiler enforce them."
    },
    groups: [
      [
        "Predicate versus assertion",
        [
          ["Type predicate", "`x is User`: returns boolean; use in if."],
          ["Assertion function", "`asserts x is User`: throws if not; code after it is narrowed."]
        ]
      ]
    ],
    measure: [
      "Number of state objects modelled with parallel booleans (aim to zero)."
    ],
    code: {
      lang: "js",
      src: "const booleans = 2;\nconst optionalFields = 2;\nconsole.log('combinations:', 2 ** (booleans + optionalFields), '| real states: 4');",
      see: "`combinations: 16 | real states: 4`. Twelve of those combinations are bugs the union prevents."
    },
    add: "A strong answer explains narrowing with control flow, models phases as discriminated unions instead of booleans and optional fields, uses type predicates and assertion functions carefully, and enforces completeness with never."
  },
  sources: [
    ["TypeScript Handbook: Narrowing", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"],
    ["TypeScript Handbook: Discriminated unions", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions"],
    ["TypeScript Handbook: Using type predicates", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates"]
  ],
  code: `type Product = { id: string; name: string; price: number };

// Only the real states can be represented
type ProductState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: Product }
  | { status: 'error'; error: string };

function assertNever(value: never): never {
  throw new Error(\`Unhandled case: \${JSON.stringify(value)}\`);
}

function describe(state: ProductState): string {
  switch (state.status) {
    case 'idle':
      return 'Search for a product';
    case 'loading':
      return 'Loading…';
    case 'success':
      return \`\${state.data.name}: $\${state.data.price}\`; // data exists here
    case 'error':
      return \`Sorry: \${state.error}\`;                   // error exists here
    default:
      return assertNever(state);                         // compile error if a case is missing
  }
}

// Custom type guard for unknown data
function isProduct(x: unknown): x is Product {
  return (
    typeof x === 'object' && x !== null &&
    'id' in x && typeof x.id === 'string' &&
    'name' in x && typeof x.name === 'string' &&
    'price' in x && typeof x.price === 'number'
  );
}

const raw: unknown = JSON.parse('{"id":"p1","name":"MacBook Air","price":999}');
if (isProduct(raw)) {
  console.log(raw.name.toUpperCase());   // raw is Product here
}

// Narrowing with in, for unions without a discriminant
type Contact = { email: string } | { phone: string };
function reach(c: Contact) {
  return 'email' in c ? \`Email \${c.email}\` : \`Call \${c.phone}\`;
}`,
  walk: [
    "`ProductState` is a discriminated union: each member has a literal `status`, and only the success member has `data`, only the error member has `error`.",
    "In `describe`, each `case` narrows `state` to one member, so `state.data` and `state.error` are available exactly where they exist.",
    "The default branch passes `state` to `assertNever`. With every case handled, `state` is `never` there; adding a new status makes this a compile error.",
    "`isProduct` is a type predicate: when it returns true, TypeScript treats `raw` as a Product.",
    "`reach` narrows a union without a discriminant using the `in` operator."
  ],
  blocks: {
    main: ["ts", "Discriminated union, exhaustive switch, type predicate and in narrowing"],
    intro: "Run the same logic in plain JavaScript to see the runtime side of narrowing:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Switching on the discriminant",
        src: "function render(state) {\n  switch (state.status) {\n    case 'loading': return 'Loading…';\n    case 'success': return 'Product: ' + state.data.name;\n    case 'error': return 'Error: ' + state.error;\n    default: throw new Error('Unhandled status: ' + state.status);\n  }\n}\nconsole.log(render({ status: 'loading' }));\nconsole.log(render({ status: 'success', data: { name: 'MacBook Air' } }));\nconsole.log(render({ status: 'error', error: 'Not found' }));",
        out: "Loading…\nProduct: MacBook Air\nError: Not found",
        notes: [
          "TypeScript adds the compile-time guarantee that each branch only touches fields that exist."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "model", label: "Model (0 = booleans + optional fields, 1 = discriminated union)", min: 0, max: 1, value: 0 },
      { id: "never", label: "Exhaustive never check (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const states = v.model ? 'Only 4 valid states can be written.' : '16 combinations possible, 12 of them invalid (spinner + error, data + error...).';
      const check = v.never ? 'Adding a new status causes compile errors where it is not handled.' : 'A new status silently renders nothing.';
      const good = v.model && v.never;
      return `<b style='color:${good ? '#4ade80' : '#f87171'}'>${states}</b><br>${check}`;
    }
  },
  exercises: [
    [
      "Model a payment",
      "A payment can be pending, succeeded with a receipt URL, or failed with a reason. Write the type.",
      "One literal status per state, fields only where they belong.",
      "`type Payment = { status: 'pending' } | { status: 'succeeded'; receiptUrl: string } | { status: 'failed'; reason: string }`."
    ],
    [
      "Why is quantity missing?",
      "`if (item.quantity) { show(item.quantity) }` hides items with quantity 0. Why?",
      "Truthiness.",
      "0 is falsy, so truthiness narrowing removes it. Use `item.quantity !== undefined`."
    ],
    [
      "Catch the forgotten case",
      "A teammate adds `{ status: 'refunded' }` to the union. How does your code tell them where to update?",
      "What type does the leftover value have?",
      "Every switch with a default `assertNever(state)` now fails to compile, pointing to each place that needs a refunded branch."
    ]
  ],
  myths: [
    ["Optional fields are good enough for state.", "They allow impossible combinations; discriminated unions do not."],
    ["Type predicates are checked by TypeScript.", "TypeScript trusts them; a wrong predicate causes runtime bugs."],
    ["Truthiness checks are always safe.", "They also remove 0, empty strings and false."],
    ["Narrowing works across function calls automatically.", "Only through type predicates or assertion functions; otherwise TypeScript resets assumptions."],
    ["Exhaustive checks are only for large apps.", "One line prevents silent bugs when unions grow."]
  ],
  mistakes: [
    "Modelling phases with several booleans.",
    "Putting data and error as optional fields on one object.",
    "Writing type predicates that check too little.",
    "Using truthiness checks for numbers.",
    "Switch statements without a never check."
  ],
  say: "Narrowing is TypeScript using control flow analysis to know a more specific type after a check: typeof for primitives, instanceof for classes, in for properties, equality with literals, truthiness and Array.isArray, and it follows early returns. I model data with distinct phases as discriminated unions: each member has a literal discriminant like status, and fields only exist on the member where they make sense, so a loading-with-error state cannot be written, unlike parallel booleans with optional fields. Switching on the discriminant gives exactly the right fields in each case, and a default branch that assigns the value to never, or calls assertNever, makes the compiler flag every switch when a new case is added. For checks TypeScript cannot infer, like validating unknown JSON, I write type predicates returning x is User or assertion functions, remembering they are trusted without verification, so I keep them strict or derive them from a schema.",
  follow: [
    "Close with: make invalid states unrepresentable and let the compiler find missing cases.",
    ["Why does narrowing sometimes reset after a function call?", "TypeScript cannot know whether the call changed the variable's object, so it may drop narrowed property information."],
    ["Can the discriminant be a number or boolean?", "Yes, any literal type works, but string literals are easiest to read."],
    ["What is satisfies useful for here?", "Checking that an object literal matches a union member while keeping its literal types."],
    ["How do you narrow arrays of unions?", "With filter and a type predicate, for example `items.filter(isProduct)`."]
  ],
  check: [
    ["What is a discriminated union?", "A union of object types sharing a literal property whose value identifies which member you have."],
    ["How do you make TypeScript report an unhandled case?", "Assign the value to never in the default branch (or call assertNever)."]
  ],
  quiz: [
    ["Which check narrows `string | number` to string?", "`typeof x === 'string'`."],
    ["What return type makes a function a type predicate?", "`value is SomeType`."],
    ["Which operator narrows unions by property presence?", "The in operator."],
    ["Why can truthiness narrowing be wrong for numbers?", "It treats 0 as missing."]
  ],
  keys: [
    "Narrowing gives a specific type after a check; TypeScript follows control flow.",
    "Discriminated unions model real states and remove impossible ones.",
    "Type predicates and assertion functions for custom checks; keep them honest.",
    "never in the default branch makes switches exhaustive."
  ],
  moreKeys: [
    "Prefer explicit discriminants over in checks when you design types.",
    "Avoid truthiness for numbers and strings."
  ],
  rule: "Model the real states, switch on the tag, and let never catch the rest.",
  portal: {
    good: [
      "Narrowing via typeof, instanceof, in, literal equality, truthiness and type predicates; TypeScript follows control flow.",
      "Discriminated unions (literal status per member) replace booleans + optional fields; never/assertNever makes switches exhaustive."
    ],
    code: {
      lang: "ts",
      tags: ["typescript", "narrowing", "unions"],
      src: "type State = { status: 'loading' } | { status: 'success'; data: Product } | { status: 'error'; error: string };"
    }
  }
});
