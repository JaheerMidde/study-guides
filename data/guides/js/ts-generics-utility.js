registerGuide("ts-generics-utility", {
  id: "ts-generics-utility",
  track: "js",
  order: 18,
  level: "Medium",
  title: "TypeScript generics and utility types for everyday frontend code",
  concepts: ["typescript", "generics", "utility-types", "react"],
  goal: "You will be able to write practical constrained generics (`<T, K extends keyof T>`), pick the right built-in utility type (`Partial`, `Required`, `Pick`, `Omit`, `Record`, `ReturnType`, `Parameters`, `Awaited`, `Exclude`, `Extract`), and keep types crisp and readable in real React/API code. The running example is a typed form-update helper and `ApiResponse<T>`.",
  expects: "Interviewers don't want obscure type-level golf. They want to see you write a **real constrained generic** (like `pluck` or `getProperty`), explain **the everyday utility types** fluently (`Pick` vs `Omit`, `Partial`, `Record`), extract types from functions (`ReturnType` + `Awaited`), and know when **not** to make a type generic.",
  ask: [
    "When should you use a generic constraint (`<T extends ...>`)?",
    "Compare `Partial`, `Required`, `Pick`, `Omit` and `Record` with real frontend examples.",
    "How do you derive types from an existing function (`ReturnType`, `Parameters`, `Awaited`)?",
    "Why is `Omit` slightly riskier than `Pick` on unions or large types?"
  ],
  words: [
    ["Generic (`<T>`)", "A type parameter acting like a variable for types, preserving relationships between inputs and outputs."],
    ["Constraint (`extends`)", "Restricting a generic so callers must pass a compatible shape (e.g. `K extends keyof T`)."],
    ["`keyof T`", "Produces a union of all valid property key names on object type `T`."],
    ["Indexed access (`T[K]`)", "Looks up the exact type of property `K` on object type `T`."],
    ["`Partial<T>` / `Required<T>`", "Makes every top-level field optional (patch payloads) or required."],
    ["`Readonly<T>`", "Marks top-level fields non-assignable (immutable props/config)."],
    ["`Pick<T, K>` / `Omit<T, K>`", "Keeps only keys `K`, or removes keys `K`, from object type `T`."],
    ["`Record<K, V>`", "Object mapping every key in union `K` to value type `V` (catches missing cases!)."],
    ["`Exclude` / `Extract`", "Filters members out of (or into) a **union** type (`Exclude<Status, 'idle'>`)."],
    ["`ReturnType<F>` / `Parameters<F>`", "Extracts a function's return type or argument tuple from `typeof fn`."],
    ["`Awaited<T>`", "Unwraps nested `Promise<T>` types to get the resolved value type."],
    ["`NonNullable<T>`", "Strips `null` and `undefined` from a type (`NonNullable<string | null>` → `string`)."]
  ],
  like: [
    "Cookie cutters & stencils for shapes you already own",
    "Never re-type the same `User` interface five slightly different ways.",
    [
      ["Generic (`<T>`)", "is an adjustable label holder — put in `User[]`, it remembers `User` on the way out."],
      ["Constraint (`K extends keyof T`)", "is telling the helper 'pick a key *that actually exists* on this object'."],
      ["`Pick` / `Omit` / `Partial`", "are stencils cutting a PATCH form or Preview card straight from the real `User` blueprint — when `User` updates, every form updates automatically!"],
      ["`Record<Status, string>`", "is a checklist guaranteeing you didn't forget a badge label for `'failed'`."]
    ]
  ],
  flow: [
    "Start with one source type (`User`)",
    "Derive variants with `Pick` / `Partial` / `Omit`",
    "Link input → output with `<T>` + `extends`",
    "Map enums/unions with `Record<K, V>`",
    "Unwrap funcs/promises with `ReturnType` + `Awaited`"
  ],
  who: ["single source", "no copy-paste drift", "safe helpers", "exhaustive maps", "zero duplication"],
  read: "Think of utility types as **keeping types derived from one source of truth** so updating `User.email` automatically updates `UpdateUserInput`, `UserPreview` and form state.",
  explain: [
    "Every time you copy-paste an interface and tweak two fields, the copy drifts out of date within a sprint. Built-in utility types (`Partial`, `Pick`, `Omit`, `Record`, `ReturnType`, `Awaited`) let you **derive** every variant directly from the canonical type.",
    "**Generics** link inputs to outputs when writing reusable helpers or React components (`<Select<T>>`, `getProp<T, K extends keyof T>`). Remember the **golden rule**: if a type parameter `<T>` is used only *once* in a function signature, you almost certainly don't need a generic!",
    "One subtle trap interviewers love: **`Omit<MyUnion, 'id'>` collapses discriminated unions!** Because `Omit` picks from `keyof MyUnion` (only *shared* keys!), it quietly destroys branch-specific properties. Use a distributive helper or `Pick` carefully."
  ],
  steps: [
    [
      "Use `K extends keyof T` for safe property helpers",
      "`function getProp<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }` catches typos like `getProp(user, 'emial')` and returns the exact field type.",
      "The textbook pattern behind typed form fields, sorting tables and API wrappers."
    ],
    [
      "Use `Partial`, `Required`, `Readonly`, `Pick` and `Omit`",
      "PATCH payload → `Partial<User>`. Card preview → `Pick<User, 'id' | 'name'>`. Create form (no server ID yet) → `Omit<User, 'id'>`.",
      "All of these are **shallow** (top level only) — nested objects stay as-is."
    ],
    [
      "Use `Record<Union, Value>` for exhaustive lookup tables",
      "`const LABEL: Record<Status, string> = { idle: 'Ready', loading: 'Working…', failed: 'Retry' };`",
      "Adding a new status to `Status` immediately highlights every lookup map missing a label."
    ],
    [
      "Use `Exclude` / `Extract` for unions (not `Omit` / `Pick`!)",
      "`type Active = Exclude<'idle' | 'loading' | 'done', 'idle'>;` → `'loading' | 'done'`.",
      "`Pick`/`Omit` operate on **object keys**; `Exclude`/`Extract` operate on **union members**."
    ],
    [
      "Derive types straight from runtime functions",
      "`type User = Awaited<ReturnType<typeof fetchUser>>;` keeps frontend code matched to the actual fetcher return type.",
      "Pairs effortlessly with `satisfies` and Zod `z.infer`."
    ],
    [
      "Know when NOT to add a generic",
      "Skip `<T>` if it appears only once, or if a simple union (`string | number`) is clearer. Add defaults (`<T = unknown>`) when helpful for React components.",
      "Simple types compile faster and remain readable during on-call incidents."
    ]
  ],
  detail: {
    gives: "Constrained generics and built-in utility types keep one source of truth across APIs, forms, tables and lookup maps with full autocomplete.",
    not: "`Partial<T>` and `Readonly<T>` are **shallow** only — and `Omit<Union, 'id'>` silently flattens discriminated unions.",
    cards: {
      4: {
        rows: [
          ["Pick / Omit", "Object keys", "`Pick<User, 'id' | 'name'>`"],
          ["Exclude / Extract", "Union members", "`Exclude<Status, 'idle'>`"],
          ["Record<K, V>", "Lookup map", "Forces every key in `K` to exist!"]
        ],
        read: "Mixing up `Omit` vs `Exclude` is one of the top everyday TypeScript mistakes."
      }
    }
  },
  tables: [
    {
      at: 2,
      title: "Everyday TypeScript utility types",
      head: ["Utility", "What it produces", "Frontend example"],
      rows: [
        ["`Partial<T>`", "All top-level fields optional", "`updateUser(id, patch: Partial<User>)`"],
        ["`Required<T>`", "All top-level fields required", "Validated form after defaults applied"],
        ["`Readonly<T>`", "Top-level fields immutable", "Component config / state snapshots"],
        ["`Pick<T, K>`", "Only listed keys", "`UserCardProps = Pick<User, 'name' | 'avatar'>`"],
        ["`Omit<T, K>`", "All keys except listed", "`CreateUser = Omit<User, 'id'>`"],
        ["`Record<K, V>`", "Object map from keys `K` → `V`", "Exhaustive status-to-label/colour map"],
        ["`ReturnType<typeof fn>`", "Function return type", "Hook or helper output type"],
        ["`Awaited<T>`", "Unwraps `Promise<T>`", "`Awaited<ReturnType<typeof fetchUser>>`"]
      ],
      note: "All object utilities (`Partial`, `Readonly`, `Required`) apply **one level deep** only."
    }
  ],
  more: {
    2: {
      trade: "`Pick<User, 'name'>` is explicit and safe when a field gets added to `User` later; `Omit<User, 'secret'>` accidentally includes newly added private fields unless you watch closely!"
    },
    5: {
      how: "Remember: TypeScript **values** require `typeof` before `ReturnType`.",
      lang: "ts",
      code: "async function fetchUser() { return { id: 1, name: 'Sam' }; }\ntype User = Awaited<ReturnType<typeof fetchUser>>; // { id: number; name: string }",
      see: "Zero duplicated `interface User` — change `fetchUser()` and `User` updates automatically."
    }
  },
  staff: [
    "Watch the **`Omit` on discriminated unions** trap: `Omit<{ kind: 'a'; x: number } | { kind: 'b'; y: string }, 'id'>` drops `x` and `y` completely! When transforming unions, use a distributive helper `type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;`.",
    "Remember **security with `Omit` vs `Pick`**: when shaping public API responses from database rows, prefer **`Pick`** (allowlist) over **`Omit`** (denylist) so a newly added sensitive field like `passwordHash` or `ssn` never leaks accidentally.",
    "Check the **unused generic smell**: if `<T>` appears in only one parameter position, it adds complexity without creating any relationship — just use the constraint type directly (`function logLen(x: { length: number })`).",
    "Notice `Record<string, V>` under `noUncheckedIndexedAccess` (great strict flag!) types lookups as `V | undefined`, catching missing-key crashes that plain `Record<string, V>` hides!"
  ],
  deeper: {
    titles: [
      "The `Omit` trap on discriminated unions",
      "Prefer `Pick` allowlists over `Omit` denylists",
      "Spot unnecessary single-use generics",
      "`noUncheckedIndexedAccess` + `Record`"
    ],
    next: ["ts-basics", "unknown", "typed-event-emitter"]
  },
  practice: {
    title: "Using utility types cleanly",
    after: 1,
    points: [
      ["Derive DTOs, don't duplicate", "Build `CreateUser` and `UserPreview` directly from `User`."],
      ["Use `satisfies` for literal maps", "`const ROUTES = { home: '/' } satisfies Record<string, string>` preserves narrow autocomplete."],
      ["Keep generic lists small", "1–2 type parameters max; name them clearly if non-obvious (`TItem`, `TValue`)."]
    ]
  },
  senior: {
    layers: {
      title: "Everyday TS generic & utility traps",
      head: ["Trap", "Effect", "Fix"],
      rows: [
        ["`Omit<DiscriminatedUnion, 'id'>`", "Flattens away branch-specific fields", "Use `DistributiveOmit` helper"],
        ["`Omit<DbUser, 'password'>` for public DTO", "New sensitive column leaks automatically", "Use explicit `Pick` allowlist"],
        ["`Omit<Status, 'idle'>` on string union", "Does not filter union members", "Use `Exclude<Status, 'idle'>`"],
        ["Assuming `Partial<User>` is deep", "Nested objects still require all keys", "Use explicit nested partial or `DeepPartial`"],
        ["`ReturnType<fetchUser>` (missing `typeof`)", "Compile error: value used as type", "Write `ReturnType<typeof fetchUser>`"]
      ],
      note: "The `Pick` allowlist vs `Omit` denylist insight is practical, memorable and immediately shows senior ownership."
    },
    groups: [
      [
        "Typing `getProp` with `keyof`",
        [
          ["Indexed access return", "`function getProp<T, K extends keyof T>(obj: T, key: K): T[K]` returns the exact type for each key."]
        ]
      ]
    ],
    measure: [
      "**Run `npx tsc --noEmit`:** verify zero errors with `strict: true` (and consider `noUncheckedIndexedAccess: true`)."
    ],
    code: {
      lang: "typescript",
      src: "function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {\n  return items.map(item => item[key]);\n}\n// pluck([{ id: 1, name: 'Sam' }], 'id') -> number[]",
      see: "Returns `number[]` for `'id'`, `string[]` for `'name'`, and compile-errors on `'typo'`."
    },
    add: "Senior engineers use utility types to keep a single source of truth, catch `Omit` flattening unions and `Omit` leaking future sensitive columns, spot unnecessary single-use generics, and know `noUncheckedIndexedAccess` hardens `Record` lookups."
  },
  sources: [
    ["TypeScript Docs: Utility Types", "https://www.typescriptlang.org/docs/handbook/utility-types.html"],
    ["TypeScript Docs: Generics", "https://www.typescriptlang.org/docs/handbook/2/generics.html"],
    ["TypeScript Docs: `keyof` and Indexed Access Types", "https://www.typescriptlang.org/docs/handbook/2/keyof-types.html"]
  ],
  code: `type Status = 'idle' | 'loading' | 'ready' | 'failed';

interface User {
  id: number;
  name: string;
  email: string;
  prefs: { theme: 'light' | 'dark' };
}

// Derived object types (single source of truth!)
type CreateUser = Omit<User, 'id'>;
type PatchUser = Partial<Pick<User, 'name' | 'email'>>;
type StatusLabel = Record<Exclude<Status, 'idle'>, string>;

// Constrained generic preserving exact property type
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// Runtime function -> derived resolved type
async function fetchUser(): Promise<User> {
  return { id: 1, name: 'Sam', email: 's@example.com', prefs: { theme: 'dark' } };
}
type FetchedUser = Awaited<ReturnType<typeof fetchUser>>;

const labels: StatusLabel = { loading: 'Working…', ready: 'Done', failed: 'Retry' };
console.log(labels.ready);`,
  walk: [
    "`CreateUser` and `PatchUser` derive directly from `User` so renaming `email` updates all three immediately.",
    "`Record<Exclude<Status, 'idle'>, string>` combines union filtering (`Exclude`) with exhaustive map checking (`Record`).",
    "`getProp<T, K extends keyof T>` catches misspelled keys at compile time and infers exact `T[K]` return types.",
    "`Awaited<ReturnType<typeof fetchUser>>` extracts the unwrapped object type directly from the runtime function."
  ],
  blocks: {
    main: ["typescript", "everyday utility types + constrained generic"],
    intro: "Review the main types above, then see why `Omit` breaks discriminated unions and how `DistributiveOmit` fixes it.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "fixing Omit on discriminated unions",
        src: "type Shape =\n  | { id: string; kind: 'circle'; r: number }\n  | { id: string; kind: 'square'; side: number };\n\n// BAD: Omit collapses to just { kind: 'circle' | 'square' } — r and side VANISH!\ntype Broken = Omit<Shape, 'id'>;\n\n// GOOD: distributes Omit across each union branch separately\ntype DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;\ntype Fixed = DistributiveOmit<Shape, 'id'>;",
        notes: [
          "Wrapping in `T extends unknown ? ... : never` distributes `Omit` over every member of the union individually."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "goal", label: "What do you want to derive?", options: ["Make all User fields optional", "Keep only id & name from User", "Drop id from User", "Remove 'idle' from Status union", "Map every Status to a label string", "Get resolved type of async fn"] }
    ],
    run: v => {
      const m = {
        "Make all User fields optional": "<b><code>Partial&lt;User&gt;</code></b> (shallow — top-level fields only).",
        "Keep only id & name from User": "<b><code>Pick&lt;User, 'id' | 'name'&gt;</code></b> (safe allowlist!).",
        "Drop id from User": "<b><code>Omit&lt;User, 'id'&gt;</code></b> (avoid on discriminated unions — use <code>DistributiveOmit</code>!).",
        "Remove 'idle' from Status union": "<b><code>Exclude&lt;Status, 'idle'&gt;</code></b> (use <code>Exclude</code> for unions, not <code>Omit</code>).",
        "Map every Status to a label string": "<b><code>Record&lt;Status, string&gt;</code></b> (compiler flags any missing status!).",
        "Get resolved type of async fn": "<b><code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code></b>."
      };
      return m[v.goal];
    }
  },
  exercises: [
    [
      "Pick `Exclude` vs `Omit`",
      "Given `type Role = 'admin' | 'editor' | 'viewer'`, derive `'editor' | 'viewer'`.",
      "Is `Role` an object or a union?",
      "`type NonAdmin = Exclude<Role, 'admin'>;` (`Omit` is only for object keys)."
    ],
    [
      "Spot the missing `typeof`",
      "Fix `type Data = ReturnType<loadOrders>;` where `loadOrders` is an `async function`.",
      "Need both `typeof` and unwrapping `Promise`.",
      "`type Data = Awaited<ReturnType<typeof loadOrders>>;`"
    ],
    [
      "Spot the single-use generic",
      "Simplify `function firstLen<T extends { length: number }>(x: T): number { return x.length; }`.",
      "`T` is never returned or linked to a second param.",
      "`function firstLen(x: { length: number }): number { return x.length; }`"
    ]
  ],
  myths: [
    ["`Partial<T>` makes nested objects optional too.", "It is shallow (top level only)."],
    ["`Omit<T, K>` preserves discriminated unions safely.", "Plain `Omit` collapses branch-specific fields; use a distributive conditional type."],
    ["`Omit` and `Exclude` do the same thing.", "`Omit` removes keys from an *object*; `Exclude` removes members from a *union*."],
    ["`Pick` and `Omit` are equally safe for public API DTOs.", "`Pick` (allowlist) stops newly added secret fields from leaking automatically."],
    ["Every reusable helper function needs a `<T>` generic.", "If `<T>` appears only once and doesn't link input to output, skip it."]
  ],
  mistakes: [
    "Forgetting `typeof` in `ReturnType<typeof fn>`.",
    "Forgetting `Awaited<...>` on async function return types.",
    "Using `Omit` on a discriminated union.",
    "Copy-pasting duplicated interfaces instead of deriving with utility types."
  ],
  say: "Generics link input types to output types without falling back to any, especially with constraints like K extends keyof T returning T[K] so property typos fail at compile time. For everyday code I derive variants from one source of truth using Partial, Required, Readonly, Pick, Omit and Record for object shapes, Exclude and Extract for unions, and Awaited with ReturnType of typeof fn for async functions. I also remember Partial is shallow, Pick allowlists are safer than Omit for public payloads, plain Omit flattens discriminated unions, and single-use generics should be skipped.",
  follow: [
    "Two subtle production habits I rely on: turning on noUncheckedIndexedAccess so Record lookups return T | undefined instead of lying about missing keys, and writing a DistributiveOmit helper whenever transforming discriminated unions.",
    ["Difference between `Omit` and `Exclude`?", "`Omit` strips keys from an object type; `Exclude` strips members from a union type."],
    ["Why does `Omit` break a discriminated union?", "Because `keyof (A | B)` only includes keys shared by *both* branches, dropping branch-specific fields."],
    ["When is a generic `<T>` unnecessary?", "When it appears only once in the signature and doesn't connect an input type to another input or the return type."],
    ["Why prefer `Pick` over `Omit` for public DTOs?", "Allowlisting with `Pick` prevents future sensitive fields (like tokens/hashes) from leaking automatically."]
  ],
  check: [
    ["How do you extract the resolved return type of an `async` function `getUser`?", "`Awaited<ReturnType<typeof getUser>>`."],
    ["Is `Partial<T>` shallow or deep?", "Shallow (top-level fields only)."]
  ],
  quiz: [
    ["Which utility enforces every member of a union exists as a key in a lookup object?", "`Record<Union, Value>`."],
    ["Which utility removes a member from a union: `Omit` or `Exclude`?", "`Exclude`."],
    ["What does `function get<T, K extends keyof T>(o: T, k: K): T[K]` return?", "The exact type of property `k` on object `o`."],
    ["Which strict tsconfig flag makes `Record<string, T>` lookups include `| undefined`?", "`noUncheckedIndexedAccess`."]
  ],
  keys: [
    "Constrained generic: `<T, K extends keyof T>(obj: T, key: K): T[K]`.",
    "Objects: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record` (shallow!).",
    "Unions: `Exclude`, `Extract`. Functions: `Awaited<ReturnType<typeof fn>>`.",
    "Skip single-use generics; prefer `Pick` allowlists over `Omit` for public DTOs."
  ],
  moreKeys: [
    "Use `DistributiveOmit` when stripping keys from discriminated unions.",
    "`noUncheckedIndexedAccess` catches missing-key lookups on `Record`."
  ],
  rule: "Derive variants from one source of truth — and only add `<T>` when it links two positions together.",
  portal: {
    good: [
      "Use `<T, K extends keyof T>` for safe property helpers returning `T[K]`.",
      "Object utilities (`Partial`, `Pick`, `Omit`, `Record`) are shallow; use `Exclude`/`Extract` for unions.",
      "Derive async outputs via `Awaited<ReturnType<typeof fn>>`; prefer `Pick` allowlists over `Omit`."
    ],
    code: {
      lang: "typescript",
      tags: ["typescript", "generics", "utility-types", "react"],
      src: "function getProp<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }\ntype Data = Awaited<ReturnType<typeof fetchUser>>;"
    }
  }
});
