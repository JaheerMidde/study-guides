registerGuide("ts-types-from-values", {
  id: "ts-types-from-values",
  track: "ts",
  order: 3,
  level: "Medium",
  title: "Types from values: typeof, keyof, as const and satisfies",
  replacesTitle: "How do you derive a type from a value?",
  concepts: ["typescript", "typeof", "keyof", "as const", "satisfies", "type inference"],
  goal: "You will be able to write a value once and let TypeScript create its type for you, using `typeof` to copy a value's type, `keyof` to get its keys, `as const` to keep exact literal values, and `satisfies` to check a value against a type without losing those exact details.",
  expects: "The interviewer wants to see that you avoid writing the same information twice. Show a config or list of options defined as a value, with types derived from it, so adding an option in one place updates everything. Explain clearly how `satisfies` differs from a type annotation.",
  ask: [
    "What does the type-level `typeof` do, and how is it different from JavaScript's `typeof`?",
    "What does `keyof typeof config` give you?",
    "What does `as const` change about an array or object's type?",
    "What is the difference between `const x: Config = ...` and `const x = ... satisfies Config`?"
  ],
  words: [
    ["Type inference", "TypeScript working out a type from a value without you writing it, such as `let n = 5` being a number."],
    ["Type-level typeof", "In a type position, `typeof value` means 'the type of this variable', such as `type Config = typeof config`."],
    ["keyof", "Produces a union of an object type's keys, such as `'small' | 'medium' | 'large'`."],
    ["Literal type", "A type that is one exact value, such as `'small'` or `42`, rather than any string or number."],
    ["Widening", "TypeScript turning a literal into its general type, so `let size = 'small'` becomes `string`."],
    ["as const", "A suffix that keeps the narrowest literal types and makes everything readonly, such as `['S', 'M', 'L'] as const`."],
    ["readonly", "A property or array that cannot be changed through that type."],
    ["Indexed access type", "Getting the type of a property or element, such as `Config['theme']` or `(typeof sizes)[number]`."],
    ["Type annotation", "Writing `: Type` after a variable. The variable then has exactly that type, and extra detail from the value is lost."],
    ["satisfies", "An operator that checks a value matches a type but keeps the value's own, more precise, inferred type."],
    ["Single source of truth", "Defining something once (for example the list of sizes) and deriving everything else from it."],
    ["Record", "A utility type for objects with given keys and value types, such as `Record<Size, number>`."]
  ],
  like: [
    "A master copy and photocopies",
    "Instead of retyping a price list on every shop sign, you keep one master list and photocopy it. When you add an item to the master, every copy updates. `as const` is laminating the master so nobody scribbles on it; `satisfies` is a manager checking the master follows the company template without retyping it.",
    [
      ["typeof", "Photocopying the master list's shape."],
      ["keyof", "Copying just the item names."],
      ["as const", "Laminating the master so values stay exact and fixed."],
      ["satisfies", "Checking against the template while keeping the original details."]
    ]
  ],
  flow: [
    "1. Write the data once as a value",
    "2. Add `as const` when the exact values matter",
    "3. Derive types with `typeof`, `keyof` and indexed access",
    "4. Use `satisfies` to check the value against a shape without widening it",
    "5. Add or remove an entry once; every derived type updates"
  ],
  who: ["typeof", "keyof", "as const", "satisfies", "one source of truth"],
  read: "Define data once and derive types from it: `typeof` copies a value's type, `keyof` gives its keys, `as const` keeps exact literal values, and `satisfies` checks the value against a type while keeping those precise types. Adding an entry then updates every type automatically.",
  explain: [
    "A common source of bugs is writing the same list twice: once as a value (`const sizes = ['S', 'M', 'L']`) and once as a type (`type Size = 'S' | 'M' | 'L'`). When someone adds 'XL' to one and not the other, they drift apart. TypeScript lets you write the value once and derive the type. In a type position, `typeof sizes` means 'the type of the variable sizes'. This is different from JavaScript's runtime `typeof`, which returns a string like 'object'.",
    "There is a catch: by default TypeScript widens literals. `const sizes = ['S', 'M', 'L']` is typed as `string[]`, because arrays can change. Adding `as const` tells TypeScript the values are fixed: the type becomes `readonly ['S', 'M', 'L']`, and `(typeof sizes)[number]` gives `'S' | 'M' | 'L'`. For objects, `keyof typeof shippingRates` gives a union of the object's keys, so a function can accept only real keys.",
    "Finally, `satisfies` solves a subtle problem. If you annotate `const theme: Record<string, string> = { primary: '#2563eb' }`, TypeScript checks it but forgets the exact keys, so `theme.primry` (a typo) is allowed. If you write `const theme = { primary: '#2563eb' } satisfies Record<string, string>`, TypeScript checks the shape and keeps the precise type, so `theme.primry` is an error and `keyof typeof theme` is `'primary'`. Use annotations when you want a variable to be exactly a type; use `satisfies` when you want checking plus precise inference."
  ],
  steps: [
    [
      "Derive a union from an array",
      "`const SIZES = ['S', 'M', 'L'] as const; type Size = (typeof SIZES)[number];` gives `'S' | 'M' | 'L'`.",
      "Now you can also loop over `SIZES` at runtime to render buttons, and the type always matches."
    ],
    [
      "Derive keys from an object",
      "`const SHIPPING = { standard: 4.99, express: 9.99 } as const; type Shipping = keyof typeof SHIPPING;` gives `'standard' | 'express'`.",
      "A function `price(method: Shipping)` now rejects `'overnight'` until you add it to the object."
    ],
    [
      "Copy a complex value's type",
      "For a default settings object, write `type Settings = typeof defaultSettings` instead of a separate interface.",
      "Use this when the value is the natural source; use an explicit type when several values must conform to a shared contract."
    ],
    [
      "Check with satisfies without widening",
      "Define a `Path` type for strings that start with '/' (a template literal type), then write `const ROUTES = { home: '/', cart: '/cart' } satisfies Record<string, Path>;`. Every route is checked, and `ROUTES.cart` is still the literal `'/cart'`.",
      "A typo like `ROUTES.crat` is an error, which an annotation with `Record<string, ...>` would not catch."
    ],
    [
      "Combine satisfies and as const",
      "`const CONFIG = { retries: 3, mode: 'fast' } as const satisfies { retries: number; mode: 'fast' | 'safe' };` keeps exact readonly values and checks the shape.",
      "This is a common pattern for configuration objects."
    ],
    [
      "Use indexed access for property types",
      "`type Product = (typeof products)[number]` for an element of an array, or `type Theme = Config['theme']` for one property.",
      "This keeps nested types in sync with their source."
    ]
  ],
  detail: {
    gives: "Types that cannot drift from the data they describe, exact literal unions for options, and configuration objects that are both checked and precisely typed.",
    not: "Deriving types from values is not always right. When a type is a contract many values must follow, such as an API response, define the type (or a schema) first."
  },
  tables: [
    {
      at: 3,
      title: "Annotation versus satisfies",
      head: ["Code", "Checked?", "Type of theme.primary", "Typo theme.primry"],
      rows: [
        ["`const theme: Record<string, string> = {...}`", "Yes", "string", "Allowed (no error)"],
        ["`const theme = {...} satisfies Record<string, string>`", "Yes", "string", "Error"],
        ["`const theme = {...} as const satisfies Record<string, string>`", "Yes", "'#2563eb'", "Error"]
      ],
      note: "satisfies checks without replacing the inferred type."
    },
    {
      at: 1,
      title: "What as const changes",
      head: ["Value", "Without as const", "With as const"],
      rows: [
        ["`['S', 'M', 'L']`", "string[]", "readonly ['S', 'M', 'L']"],
        ["`{ mode: 'fast' }`", "{ mode: string }", "{ readonly mode: 'fast' }"],
        ["`let x = 'a'`", "string", "Use `const x = 'a'` (already 'a')"]
      ],
      note: "as const only affects types; to freeze at runtime use Object.freeze."
    }
  ],
  more: {
    1: {
      how: "At runtime you can loop over the same constant that the types are derived from:",
      lang: "js",
      code: "const SIZES = Object.freeze(['S', 'M', 'L']);\nconst SHIPPING = Object.freeze({ standard: 4.99, express: 9.99 });\nconsole.log('buttons:', SIZES.join(' | '));\nconsole.log('methods:', Object.keys(SHIPPING).join(', '));\nconsole.log('express costs', SHIPPING.express);",
      out: "buttons: S | M | L\nmethods: standard, express\nexpress costs 9.99",
      see: "The same values drive both the UI and (in TypeScript) the Size and Shipping types, so they cannot drift apart."
    }
  },
  staff: [
    "Once you're comfortable with these tools, establish 'one source of truth' rules: option lists, route maps, feature flags and permission names are defined once as const objects, with types derived.",
    "Prefer satisfies for configuration and lookup tables so typos in keys are caught while values keep their literal types.",
    "Know where to stop: for data from APIs, derive types from a schema (for example `z.infer<typeof Schema>`) so runtime validation and types share one source.",
    "Watch readability: deeply nested derived types can confuse newcomers; name intermediate types and keep derivations short."
  ],
  deeper: {
    titles: [
      "One source of truth for options, routes and flags",
      "satisfies for configuration tables",
      "Deriving types from runtime schemas",
      "Keeping derived types readable"
    ],
    next: ["ts-narrowing-unions", "unknown", "ts-generics-utility"]
  },
  practice: {
    title: "Remove a duplicated list",
    after: 1,
    points: [
      ["Before", "A const array and a hand-written union type."],
      ["After", "`as const` array and `(typeof X)[number]`."],
      ["Check", "Adding a value updates both UI and type."]
    ]
  },
  senior: {
    layers: {
      title: "Typing problems these tools solve",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Value list and type union drift apart", "Written twice", "`as const` + `(typeof X)[number]`"],
        ["Union is just string", "Literal widening", "as const"],
        ["Typos in config keys not caught", "Annotation with a wide Record type", "satisfies"],
        ["Function accepts any string as a key", "Parameter typed string", "`keyof typeof obj`"],
        ["Nested type copied by hand", "No indexed access", "`Type['prop']` or `(typeof arr)[number]`"]
      ],
      note: "If you are typing the same names twice, there is probably a way to derive one from the other."
    },
    groups: [
      [
        "Two typeofs",
        [
          ["JavaScript typeof", "Runtime: returns a string like 'object' or 'number'."],
          ["TypeScript typeof", "In a type position: the type of a variable."]
        ]
      ]
    ],
    measure: [
      "Number of hand-written unions that duplicate a runtime list (aim to zero)."
    ],
    code: {
      lang: "js",
      src: "const routes = { home: '/', cart: '/cart' };\nconsole.log('valid route keys:', Object.keys(routes));",
      see: "`valid route keys: [ 'home', 'cart' ]`. In TypeScript, keyof typeof routes gives exactly 'home' | 'cart'."
    },
    add: "A strong answer shows deriving types from values with typeof, keyof and indexed access, uses as const to keep literals, explains satisfies versus annotations with the typo example, and knows when a schema or explicit type should be the source instead."
  },
  sources: [
    ["TypeScript Handbook: Typeof Type Operator", "https://www.typescriptlang.org/docs/handbook/2/typeof-types.html"],
    ["TypeScript Handbook: Keyof Type Operator", "https://www.typescriptlang.org/docs/handbook/2/keyof-types.html"],
    ["TypeScript 4.9 release notes: satisfies", "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html"]
  ],
  code: `// 1. A union from an array: write the list once
export const SIZES = ['S', 'M', 'L', 'XL'] as const;
export type Size = (typeof SIZES)[number];             // 'S' | 'M' | 'L' | 'XL'

// 2. Keys from an object
export const SHIPPING = { standard: 4.99, express: 9.99 } as const;
export type ShippingMethod = keyof typeof SHIPPING;   // 'standard' | 'express'

export function shippingPrice(method: ShippingMethod): number {
  return SHIPPING[method];
}
shippingPrice('express');      // OK
// shippingPrice('overnight'); // Error: not a key of SHIPPING

// 3. satisfies: checked, but keeps precise types
type Color = \`#\${string}\`;
export const THEME = {
  primary: '#2563eb',
  danger: '#dc2626',
} satisfies Record<string, Color>;

THEME.primary;                 // OK, type is string literal-compatible
// THEME.primry;               // Error: typo caught (an annotation would allow it)
export type ThemeKey = keyof typeof THEME;            // 'primary' | 'danger'

// 4. as const + satisfies for config
export const CONFIG = {
  retries: 3,
  mode: 'fast',
} as const satisfies { retries: number; mode: 'fast' | 'safe' };
// CONFIG.mode is 'fast' (readonly), and the shape was checked

// 5. Indexed access for element types
const products = [{ id: 'p1', name: 'MacBook Air', price: 999 }];
type Product = (typeof products)[number];             // { id: string; name: string; price: number }`,
  walk: [
    "`SIZES` is written once with `as const`, and `Size` is derived from it, so adding 'XXL' updates the type automatically.",
    "`ShippingMethod` is `keyof typeof SHIPPING`, so `shippingPrice` only accepts real shipping keys.",
    "`THEME` uses `satisfies` to check every value is a hex colour, while keeping the exact keys, so a typo like `THEME.primry` is an error.",
    "`CONFIG` combines `as const` (exact, readonly values) with `satisfies` (shape check).",
    "`Product` is derived from an element of the `products` array using an indexed access type."
  ],
  blocks: {
    main: ["ts", "Deriving types with as const, typeof, keyof and satisfies"],
    intro: "The runtime half: the same constants drive the UI.",
    blocks: [
      "main",
      {
        lang: "js",
        title: "One list, used at runtime",
        src: "const SIZES = Object.freeze(['S', 'M', 'L']);\nconst SHIPPING = Object.freeze({ standard: 4.99, express: 9.99 });\nconsole.log('buttons:', SIZES.join(' | '));\nconsole.log('methods:', Object.keys(SHIPPING).join(', '));\nconsole.log('express costs', SHIPPING.express);",
        out: "buttons: S | M | L\nmethods: standard, express\nexpress costs 9.99",
        notes: [
          "Object.freeze stops changes at runtime; as const does the equivalent for types."
        ]
      },
      {
        lang: "ts",
        title: "Annotation loses detail; satisfies keeps it",
        src: "const a: Record<string, string> = { primary: '#2563eb' };\na.primry;            // no error: any string key is allowed\n\nconst b = { primary: '#2563eb' } satisfies Record<string, string>;\nb.primry;            // error: Property 'primry' does not exist",
        notes: [
          "Both are checked against the Record type; only satisfies keeps the exact keys."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "asConst", label: "Array uses as const (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "satisfies", label: "Theme uses (0 = annotation, 1 = satisfies)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const union = v.asConst ? "<code>(typeof SIZES)[number]</code> is <b>'S' | 'M' | 'L'</b>" : "<code>(typeof SIZES)[number]</code> is just <b>string</b>";
      const typo = v.satisfies ? 'theme.primry is a <b>compile error</b>' : 'theme.primry <b>compiles</b> (typo missed)';
      const good = v.asConst && v.satisfies;
      return `<span style='color:${good ? '#4ade80' : '#facc15'}'>${union}; ${typo}.</span>`;
    }
  },
  exercises: [
    [
      "Derive the union",
      "`const STATUSES = ['draft', 'published', 'archived'];` Make a `Status` type that stays in sync.",
      "The array needs exact values.",
      "`const STATUSES = ['draft', 'published', 'archived'] as const; type Status = (typeof STATUSES)[number];`"
    ],
    [
      "Only real keys",
      "A function `label(key: string)` reads from `const LABELS = { cart: 'Cart', account: 'Account' }`. Make it reject unknown keys.",
      "keyof plus typeof.",
      "`function label(key: keyof typeof LABELS)`."
    ],
    [
      "Annotation or satisfies?",
      "A route map should be checked so every path starts with '/', but `ROUTES.cart` must still autocomplete and typos must fail. Which do you use?",
      "Which keeps the exact keys?",
      "Use satisfies with a Record whose values must be paths (for example `satisfies Record<string, Path>`). It checks the values while keeping the precise keys."
    ]
  ],
  myths: [
    ["TypeScript's typeof is the same as JavaScript's typeof.", "In type positions it means 'the type of this variable'; at runtime it returns a string."],
    ["as const freezes objects at runtime.", "It only affects types; use Object.freeze for runtime."],
    ["satisfies and a type annotation do the same thing.", "Both check, but an annotation replaces the inferred type while satisfies keeps it."],
    ["Deriving types from values is always best.", "For contracts like API responses, define a type or schema first."],
    ["const variables never need as const.", "`const x = 'a'` is literal, but arrays and object properties inside a const are still widened."]
  ],
  mistakes: [
    "Writing a list as a value and again as a type union.",
    "Forgetting as const, so the derived union is just string.",
    "Annotating config objects with wide Record types and losing key checks.",
    "Typing key parameters as string instead of keyof typeof.",
    "Building very deep derived types that nobody can read."
  ],
  say: "I avoid writing the same information twice by deriving types from values. In a type position, typeof copies a variable's type, which is different from JavaScript's runtime typeof. keyof typeof obj gives a union of an object's keys, so functions accept only real keys, and indexed access like (typeof arr)[number] gives element types. Because TypeScript widens literals, I add as const to arrays and objects whose exact values matter: ['S', 'M', 'L'] as const becomes a readonly tuple and (typeof SIZES)[number] is 'S' | 'M' | 'L'. satisfies checks a value against a type without replacing its inferred type, so a theme object that satisfies Record<string, Color> is validated while keeping its exact keys, and a typo like theme.primry is an error, which a plain annotation would allow. For API data I derive types from a runtime schema instead.",
  follow: [
    "Close with: write it once, derive the rest, and check with satisfies.",
    ["What does `as const satisfies T` do?", "Keeps exact readonly literal types and checks the value matches T."],
    ["How do you get the type of a function's return value?", "`ReturnType<typeof fn>`."],
    ["How do you get a Zod schema's type?", "`z.infer<typeof Schema>`."],
    ["Does satisfies change the runtime code?", "No, it disappears when compiling, like all type syntax."]
  ],
  check: [
    ["What does `keyof typeof SHIPPING` produce?", "A union of SHIPPING's keys, such as 'standard' | 'express'."],
    ["What does as const do to `['S', 'M']`?", "Makes its type readonly ['S', 'M'] with exact literals instead of string[]."]
  ],
  quiz: [
    ["How do you get a union of an as const array's values?", "`(typeof ARR)[number]`."],
    ["Which operator checks a value against a type but keeps its inferred type?", "satisfies."],
    ["Does as const affect runtime behaviour?", "No, only types."],
    ["Why might a Record<string, string> annotation miss a typo?", "It allows any string key, so the exact keys are lost."]
  ],
  keys: [
    "Type-level typeof copies a value's type; keyof gives its keys.",
    "as const keeps exact literal, readonly types.",
    "satisfies checks without widening; annotations replace the inferred type.",
    "Define once, derive everywhere, so types never drift from data."
  ],
  moreKeys: [
    "Use indexed access for element and property types.",
    "For API contracts, derive types from a schema."
  ],
  rule: "Write the value once; let the types follow it.",
  portal: {
    good: [
      "Type-level typeof copies a value's type; keyof typeof gives keys; (typeof ARR)[number] gives element unions.",
      "as const keeps exact readonly literals; satisfies checks a value against a type while keeping its precise inferred type."
    ],
    code: {
      lang: "ts",
      tags: ["typescript", "as const", "satisfies"],
      src: "const SIZES = ['S', 'M', 'L'] as const;\ntype Size = (typeof SIZES)[number]; // 'S' | 'M' | 'L'"
    }
  }
});
