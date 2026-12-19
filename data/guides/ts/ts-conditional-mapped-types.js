registerGuide("ts-conditional-mapped-types", {
  id: "ts-conditional-mapped-types",
  track: "ts",
  order: 6,
  level: "Hard",
  title: "Conditional, mapped and template-literal types, with infer",
  replacesTitle: "How do conditional types work?",
  concepts: ["typescript", "conditional types", "mapped types", "template literal types", "infer", "utility types"],
  goal: "You will be able to read and write TypeScript's 'type-level functions': conditional types that choose a type based on a test, mapped types that transform every property of an object, template literal types that build string types, and `infer` that pulls a type out of another, and you will understand how built-in helpers like `Partial`, `Pick`, `ReturnType` and `Awaited` are made from them.",
  expects: "This is an advanced question, so interviewers look for clear explanations rather than clever puzzles. Explain each tool with one small, practical example, show that the built-in utility types are just these tools, and say when such types help (libraries, design systems, API layers) and when they hurt readability.",
  ask: [
    "What is a conditional type, and what does distribution over unions mean?",
    "How would you write your own version of `Partial` or `Readonly`?",
    "What does `infer` do? Write `ReturnType` yourself.",
    "Give a practical use of template literal types."
  ],
  words: [
    ["Generic type", "A type with parameters, like a function for types: `type Box<T> = { value: T }`."],
    ["Conditional type", "`T extends U ? X : Y`: if T fits U, the result is X, otherwise Y. Like an if/else for types."],
    ["extends (in a condition)", "Means 'is assignable to', not class inheritance. `'a' extends string` is true."],
    ["Distributive conditional type", "When T is a union, the condition is applied to each member separately and the results are joined into a union again."],
    ["infer", "Used inside a conditional type to capture part of a type into a new name, such as the return type of a function."],
    ["Mapped type", "`{ [K in keyof T]: ... }`: builds a new object type by going through every key of T."],
    ["Key remapping (as)", "`{ [K in keyof T as NewName]: ... }`: renames or filters keys while mapping."],
    ["Modifiers", "`readonly` and `?` can be added or removed in mapped types with `+` and `-`, such as `-?` to make properties required."],
    ["Template literal type", "A string type built from others, such as on${Capitalize<K>} (written between backticks in real code), turning 'click' into 'onClick'."],
    ["Utility types", "Built-in helpers like Partial, Required, Readonly, Pick, Omit, Record, Exclude, Extract, ReturnType, Parameters and Awaited."],
    ["never in unions", "never disappears from a union, so returning never in a conditional type filters members out."],
    ["Type-level programming", "Computing types from other types. Powerful, but readability and compile speed suffer if overused."]
  ],
  like: [
    "Spreadsheet formulas for types",
    "Conditional types are IF formulas, mapped types are a formula filled down every row, template literal types are text formulas joining cells, and infer is a formula that extracts part of a cell's value.",
    [
      ["Conditional type", "=IF(cell fits rule, this, that)."],
      ["Mapped type", "The same formula applied to every row (every key)."],
      ["Template literal type", "Joining text: 'on' & PROPER(event)."],
      ["infer", "Extracting a part of a cell, like the domain from an email."]
    ]
  ],
  flow: [
    "1. Conditional types choose: T extends U ? X : Y",
    "2. With unions they distribute over each member (and never filters out)",
    "3. infer captures part of a type inside the condition",
    "4. Mapped types transform every key, with modifiers and key remapping",
    "5. Template literal types build string unions from other types"
  ],
  who: ["if/else for types", "distribution", "infer", "map every key", "build strings"],
  read: "Conditional types are if/else for types and distribute over unions, `infer` extracts part of a type, mapped types transform every property (with readonly, optional and renaming), and template literal types build string types. Built-in utilities like Partial, Pick, Exclude and ReturnType are made from exactly these tools.",
  explain: [
    "Generics let types take parameters. Conditional types add decisions: `type IsString<T> = T extends string ? 'yes' : 'no'`. Here `extends` means 'can be assigned to'. A useful surprise is distribution: when T is a union, the condition runs for each member separately. That is how the built-in `Exclude<T, U>` works: `T extends U ? never : T` turns each member that matches U into never, and never vanishes from unions, so those members are removed. `NonNullable<T>` is the same idea for null and undefined.",
    "`infer` lets a conditional type capture a piece of another type. `type ReturnType<F> = F extends (...args: any[]) => infer R ? R : never` reads as: if F is a function, call its return type R and give me R. The built-in `Awaited<T>` uses infer to unwrap promises, and you can write `ElementType<T> = T extends (infer E)[] ? E : never` to get an array's element type.",
    "Mapped types transform objects key by key: `type Readonly<T> = { readonly [K in keyof T]: T[K] }`. You can add or remove `?` and `readonly` with `+` and `-` (`Required` uses `-?`), and rename or filter keys with `as`. Template literal types build strings: on${Capitalize<K>} (between backticks) turns 'click' | 'change' into 'onClick' | 'onChange'. Combining them, you can generate a type with a `setX` function for every field of a form, or route parameter types from a path string. These tools shine in libraries and shared infrastructure; in everyday product code, prefer simple, named types that teammates can read."
  ],
  steps: [
    [
      "Write a simple conditional type",
      "`type ApiResult<T> = T extends Error ? { ok: false; error: T } : { ok: true; data: T };`",
      "Read it aloud: if T is an Error, the result shape is the failure shape; otherwise the success shape."
    ],
    [
      "See distribution and filtering",
      "`type Exclude<T, U> = T extends U ? never : T;` then `Exclude<'a' | 'b' | 'c', 'a'>` is `'b' | 'c'`.",
      "To stop distribution, wrap both sides in brackets: `[T] extends [U] ? X : Y`."
    ],
    [
      "Extract types with infer",
      "`type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;` and `type Unwrap<T> = T extends Promise<infer V> ? V : T;`.",
      "This is how you get, for example, the resolved type of an async API function: `Awaited<ReturnType<typeof getProducts>>`."
    ],
    [
      "Transform objects with mapped types",
      "`type MyPartial<T> = { [K in keyof T]?: T[K] };`, `type Mutable<T> = { -readonly [K in keyof T]: T[K] };`, and filtering with key remapping: `type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };`.",
      "Mapping to never in the `as` clause removes that key."
    ],
    [
      "Build string types with template literals",
      "Wrap on${Capitalize<EventName>} in backticks as a type, with EventName = 'click' | 'change', and you get 'onClick' | 'onChange'. Combined with a mapped type and an `as` clause, the same trick renames every key K to set${Capitalize<string & K>}, giving a typed setter per field (see the code example).",
      "`string & K` is needed because keys can also be numbers or symbols."
    ],
    [
      "Know when to stop",
      "Use these in shared libraries, API clients and design-system types. In product code, prefer built-in utilities and clear named types. If a type needs a long comment to explain, consider a simpler design.",
      "Very complex types also slow down the editor; keep an eye on compile times."
    ]
  ],
  detail: {
    gives: "The ability to read library types, write precise helpers that keep types in sync automatically, and understand how TypeScript's own utility types work.",
    not: "These tools are not a goal in themselves. Clever types that teammates cannot read are a maintenance cost, not an achievement."
  },
  tables: [
    {
      at: 4,
      title: "Built-in utilities and how they are built",
      head: ["Utility", "Built with", "Definition idea"],
      rows: [
        ["Partial<T>", "Mapped type", "`{ [K in keyof T]?: T[K] }`"],
        ["Required<T>", "Mapped type with -?", "`{ [K in keyof T]-?: T[K] }`"],
        ["Pick<T, K>", "Mapped type over K", "`{ [P in K]: T[P] }`"],
        ["Exclude<T, U>", "Distributive conditional", "`T extends U ? never : T`"],
        ["ReturnType<F>", "Conditional with infer", "`F extends (...a: any) => infer R ? R : never`"],
        ["Awaited<T>", "Recursive conditional with infer", "Unwraps nested promises"]
      ],
      note: "Writing two or three of these yourself is the fastest way to understand them."
    },
    {
      at: 2,
      title: "Distribution in action",
      head: ["Expression", "Result"],
      rows: [
        ["`Exclude<'a' | 'b' | 'c', 'a'>`", "'b' | 'c'"],
        ["`Extract<'a' | 'b' | 'c', 'a' | 'c'>`", "'a' | 'c'"],
        ["`NonNullable<string | null | undefined>`", "string"],
        ["`[T] extends [string] ? 1 : 0` with T = 'a' | 1", "0 (no distribution)"]
      ],
      note: "never disappears from unions, which is what makes filtering work."
    }
  ],
  more: {
    5: {
      how: "The runtime equivalent of a template literal mapped type: building setter names from keys:",
      lang: "js",
      code: "const form = { email: '', age: 0 };\nconst capitalize = (s) => s[0].toUpperCase() + s.slice(1);\nconst setters = Object.keys(form).map((k) => 'set' + capitalize(k));\nconsole.log(setters);\nconst handlers = ['click', 'change'].map((e) => 'on' + capitalize(e));\nconsole.log(handlers.join(' | '));",
      out: "[ 'setEmail', 'setAge' ]\nonClick | onChange",
      see: "TypeScript can compute exactly these names as types, so a typo like setEmial is a compile error."
    }
  },
  staff: [
    "Once you're comfortable with the tools, use them to keep types derived from a single source, for example generating event handler props from an events map or route param types from route strings.",
    "Document complex helpers with examples in comments and add type tests (for example with `expectTypeOf` in Vitest) so refactors do not silently change them.",
    "Prefer the built-in utilities; reach for custom conditional or recursive types only in shared code with a clear owner.",
    "Watch compiler performance: deeply recursive or heavily distributive types can make editors slow in large monorepos; measure with `tsc --extendedDiagnostics`."
  ],
  deeper: {
    titles: [
      "Deriving handler and route types from one source",
      "Type tests for complex helpers",
      "Built-ins first, custom helpers in owned shared code",
      "Compiler performance of advanced types"
    ],
    next: ["ts-types-from-values", "ts-generics-utility", "ts-typing-react"]
  },
  practice: {
    title: "Rebuild three utilities",
    after: 4,
    points: [
      ["MyPartial<T>", "Mapped type with ?."],
      ["MyExclude<T, U>", "Distributive conditional returning never."],
      ["MyReturnType<F>", "Conditional with infer R."]
    ]
  },
  senior: {
    layers: {
      title: "Reading and debugging advanced types",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Conditional gives a union when you expected one result", "Distribution over a union", "Wrap in brackets: [T] extends [U]"],
        ["Mapped keys include numbers or symbols", "keyof includes them", "Use string & K or Extract<keyof T, string>"],
        ["Optional properties stay optional", "Modifiers copied from the source", "Use -? to remove optional"],
        ["Editor slow on a file", "Deep recursive types", "Simplify or cap recursion"],
        ["Nobody understands the type", "Overly clever type design", "Name intermediate types; prefer simpler APIs"]
      ],
      note: "Hover in the editor to see what a type resolves to; build complex types step by step."
    },
    groups: [
      [
        "Reading order",
        [
          ["Conditional", "Read 'if T can be assigned to U then X else Y'."],
          ["Mapped", "Read 'for each key K in T, make a property of type ...'."]
        ]
      ]
    ],
    measure: [
      "Type-check time in CI and editor responsiveness."
    ],
    code: {
      lang: "js",
      src: "const union = ['a', 'b', 'c'];\nconst exclude = (members, remove) => members.filter((m) => !remove.includes(m));\nconsole.log(exclude(union, ['a']));",
      see: "`[ 'b', 'c' ]`. A runtime picture of Exclude<'a' | 'b' | 'c', 'a'>: each member is tested and matches are removed."
    },
    add: "A strong answer explains conditional types and distribution, uses infer to extract types, writes mapped types with modifiers and key remapping, builds names with template literal types, connects all of it to the built-in utilities, and knows the readability and performance limits."
  },
  sources: [
    ["TypeScript Handbook: Conditional Types", "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html"],
    ["TypeScript Handbook: Mapped Types", "https://www.typescriptlang.org/docs/handbook/2/mapped-types.html"],
    ["TypeScript Handbook: Template Literal Types", "https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html"]
  ],
  code: `// 1. Conditional type: if/else for types
type ApiResult<T> = T extends Error
  ? { ok: false; error: T }
  : { ok: true; data: T };
type A = ApiResult<string>;        // { ok: true; data: string }
type B = ApiResult<TypeError>;     // { ok: false; error: TypeError }

// 2. Distribution: applied to each union member; never disappears
type MyExclude<T, U> = T extends U ? never : T;
type Sizes = MyExclude<'S' | 'M' | 'L' | 'XL', 'XL'>;   // 'S' | 'M' | 'L'

// 3. infer: pull a type out of another type
type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
type Unwrap<T> = T extends Promise<infer V> ? V : T;
async function getProducts() { return [{ id: 'p1', price: 999 }]; }
type Products = Unwrap<MyReturnType<typeof getProducts>>; // { id: string; price: number }[]

// 4. Mapped types: transform every key
type MyPartial<T> = { [K in keyof T]?: T[K] };
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };
type User = { id: string; name: string; age: number };
type UserStrings = OnlyStrings<User>;                     // { id: string; name: string }

// 5. Template literal types: build string types
type EventName = 'click' | 'change' | 'focus';
type HandlerName = \`on\${Capitalize<EventName>}\`;        // 'onClick' | 'onChange' | 'onFocus'

// 6. Combine: generate setters for every form field
type Setters<T> = {
  [K in keyof T as \`set\${Capitalize<string & K>}\`]: (value: T[K]) => void;
};
type FormSetters = Setters<{ email: string; age: number }>;
// { setEmail: (value: string) => void; setAge: (value: number) => void }`,
  walk: [
    "`ApiResult<T>` chooses the success or failure shape depending on whether T is an Error.",
    "`MyExclude` distributes over the union; 'XL' becomes never and disappears, leaving 'S' | 'M' | 'L'.",
    "`MyReturnType` uses `infer R` to capture a function's return type; `Unwrap` uses infer to get a promise's value, so `Products` is the resolved array type.",
    "`MyPartial` and `Mutable` show mapped types with modifiers; `OnlyStrings` uses key remapping with `as` to drop non-string properties.",
    "`HandlerName` builds 'onClick' | 'onChange' | 'onFocus' from a union with a template literal type.",
    "`Setters<T>` combines mapping, renaming and template literals to generate a typed setter for every field."
  ],
  blocks: {
    main: ["ts", "Conditional, distributive, infer, mapped and template literal types"],
    intro: "The runtime picture of what these types compute:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Generating names from keys",
        src: "const form = { email: '', age: 0 };\nconst capitalize = (s) => s[0].toUpperCase() + s.slice(1);\nconst setters = Object.keys(form).map((k) => 'set' + capitalize(k));\nconsole.log(setters);\nconst handlers = ['click', 'change'].map((e) => 'on' + capitalize(e));\nconsole.log(handlers.join(' | '));",
        out: "[ 'setEmail', 'setAge' ]\nonClick | onChange",
        notes: [
          "Template literal and mapped types compute these same names at compile time."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tool", label: "Tool (0 conditional, 1 distributive, 2 infer, 3 mapped, 4 template literal)", min: 0, max: 4, value: 2 }
    ],
    run: v => [
      "<b style='color:#4ade80'>Conditional:</b> <code>T extends Error ? Failure : Success</code> picks a shape.",
      "<b style='color:#4ade80'>Distributive:</b> <code>Exclude&lt;'S'|'M'|'XL', 'XL'&gt;</code> = 'S' | 'M' (never vanishes).",
      "<b style='color:#4ade80'>infer:</b> <code>F extends (...a) =&gt; infer R ? R : never</code> extracts the return type.",
      "<b style='color:#4ade80'>Mapped:</b> <code>{ [K in keyof T]?: T[K] }</code> makes every property optional (Partial).",
      "<b style='color:#4ade80'>Template literal:</b> <code>`on${Capitalize&lt;'click'&gt;}`</code> = 'onClick'."
    ][v.tool]
  },
  exercises: [
    [
      "Write Pick yourself",
      "Write `MyPick<T, K extends keyof T>` that keeps only keys K.",
      "Map over K, not over keyof T.",
      "`type MyPick<T, K extends keyof T> = { [P in K]: T[P] };`"
    ],
    [
      "Element type of an array",
      "Write `ElementOf<T>` so `ElementOf<string[]>` is string.",
      "Use infer inside an array pattern.",
      "`type ElementOf<T> = T extends (infer E)[] ? E : never;`"
    ],
    [
      "Why a union?",
      "`type IsString<T> = T extends string ? true : false;` gives `boolean` for `IsString<'a' | 1>`. Why, and how do you get false?",
      "Distribution.",
      "It distributes: 'a' gives true and 1 gives false, so true | false = boolean. Use `[T] extends [string] ? true : false` to test the union as a whole, which gives false."
    ]
  ],
  myths: [
    ["extends in a conditional type means inheritance.", "It means 'is assignable to'."],
    ["Conditional types always produce one result for a union.", "They distribute over each member unless you wrap T in brackets."],
    ["Utility types are compiler magic.", "Most are ordinary mapped and conditional types you can write yourself."],
    ["Advanced types are always better.", "They cost readability and compile time; use them where they pay off."],
    ["keyof T only gives string keys.", "It can include number and symbol keys; use string & K for template literals."]
  ],
  mistakes: [
    "Forgetting distribution and getting unexpected unions.",
    "Using template literals on keyof T without string & K.",
    "Writing custom helpers that duplicate built-in utilities.",
    "Deeply recursive types that slow the editor.",
    "Complex types without examples or type tests."
  ],
  say: "These are TypeScript's type-level tools. A conditional type, T extends U ? X : Y, is an if/else where extends means assignable; when T is a union it distributes over each member, and returning never removes members, which is how Exclude, Extract and NonNullable work. Wrapping in brackets stops distribution. infer captures part of a type inside a condition, so ReturnType is F extends (...args: any[]) => infer R ? R : never, and Awaited unwraps promises the same way. Mapped types build a new object type from every key, { [K in keyof T]: ... }, with + and - for readonly and optional, which is how Partial, Required and Readonly work, and as clauses rename or filter keys. Template literal types build string types, like `on${Capitalize<K>}`, and combined with mapping can generate typed setters or handler names. I use these in shared libraries and API layers with type tests, and keep product code to built-in utilities and simple named types.",
  follow: [
    "Close with: built-in utilities first, custom type-level code only where it keeps things in sync and is tested.",
    ["How do you test types?", "With tools like Vitest's expectTypeOf or tsd, which fail if a type changes unexpectedly."],
    ["What are Uppercase, Lowercase, Capitalize and Uncapitalize?", "Built-in intrinsic string manipulation types used with template literals."],
    ["Can types be recursive?", "Yes, such as Awaited or DeepPartial, but deep recursion can hit limits and slow the compiler."],
    ["How do you extract route params from '/users/:id'?", "A recursive template literal type with infer that captures each :param segment."]
  ],
  check: [
    ["What does a conditional type do with a union?", "Applies the condition to each member and unions the results (distribution)."],
    ["What does infer do?", "Captures part of a type into a new type variable inside a conditional type."]
  ],
  quiz: [
    ["How is Partial<T> defined?", "`{ [K in keyof T]?: T[K] }`."],
    ["How do you prevent distribution?", "Wrap both sides in brackets: [T] extends [U]."],
    ["What does `-?` do in a mapped type?", "Removes the optional modifier, making properties required."],
    ["What does `on${Capitalize<'click'>}` produce?", "'onClick'."]
  ],
  keys: [
    "Conditional types choose; they distribute over unions and never filters.",
    "infer extracts parts of types (ReturnType, Awaited).",
    "Mapped types transform every key, with modifiers and as remapping.",
    "Template literal types build string unions; use built-ins first."
  ],
  moreKeys: [
    "Add type tests for complex helpers.",
    "Watch readability and compile time."
  ],
  rule: "If/else, map, build strings, extract with infer, and keep it readable.",
  portal: {
    good: [
      "Conditional T extends U ? X : Y distributes over unions (Exclude = T extends U ? never : T); infer extracts (ReturnType, Awaited).",
      "Mapped { [K in keyof T]?: T[K] } with +/- modifiers and as remapping; template literals like `on${Capitalize<K>}`."
    ],
    code: {
      lang: "ts",
      tags: ["typescript", "conditional types", "mapped types"],
      src: "type MyReturnType<F> = F extends (...a: any[]) => infer R ? R : never;\ntype MyPartial<T> = { [K in keyof T]?: T[K] };"
    }
  }
});
