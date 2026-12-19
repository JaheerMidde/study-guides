registerGuide("ts-basics", {
  id: "ts-basics",
  track: "web",
  order: 14,
  level: "Easy",
  title: "TypeScript basics: types, interfaces, unions and generics",
  concepts: ["typescript", "unions", "generics", "narrowing"],
  goal: "You will be able to explain what TypeScript checks (and when it disappears), choose `type` vs `interface`, model impossible states away with discriminated unions, narrow safely, and write useful generics without over-engineering. The running example is a loading state `Load<T>`.",
  expects: "Interviewers look for honesty about the compile-time/runtime boundary: types are erased before code runs, so external API responses still need runtime checks. They also check `type` vs `interface`, discriminated unions with `never` exhaustive checks, and why `strict` mode matters.",
  ask: [
    "What does TypeScript check, and when do types exist?",
    "When should you use `type` vs `interface`?",
    "What is a discriminated union, and how do you narrow it safely?",
    "Why use a generic like `first<T>(items: T[])` instead of `any`?"
  ],
  words: [
    ["Type", "A compile-time description of which values and operations are allowed."],
    ["Compile time", "When TypeScript checks your code in your editor or CI, *before* the app runs."],
    ["Runtime", "When the browser or Node actually executes JavaScript — all TypeScript types are already gone."],
    ["Type erasure", "TypeScript stripping every type annotation when compiling to plain JavaScript."],
    ["Type inference", "TypeScript automatically figuring out a variable's type from its initial value."],
    ["`interface`", "Describes an object's shape and can be reopened (declaration merging) or `extends`-ed."],
    ["`type` alias", "Names *any* type — objects, primitives, tuples, unions or intersections."],
    ["Union (`A | B`)", "A value that can be one of several types, like `'loading' | 'ready' | 'failed'`."],
    ["Discriminated union", "A union of objects sharing one literal tag field (like `kind`) so `switch` narrows accurately."],
    ["Narrowing", "Checking a value (`typeof`, `in`, `switch`) so TypeScript refines its type inside that branch."],
    ["Exhaustiveness check", "Assigning the `default` branch to `never` so the compiler flags any union case you forgot."],
    ["Generic (`<T>`)", "A type placeholder that preserves the link between an input's type and an output's type."],
    ["`strict` mode", "The `tsconfig.json` flag turning on full null-safety and banning implicit `any`."],
    ["Schema validation", "Checking real runtime data (e.g. with Zod) and inferring the TS type from that same schema."]
  ],
  like: [
    "Blueprints and safety gates on a factory line",
    "Think of TypeScript as an inspector checking parts *before* shipping the box.",
    [
      ["Compile time", "is the inspector checking your blueprint — catching a square peg aimed at a round hole before you press Play."],
      ["Type erasure", "is leaving the blueprint in the office; once shipped to the browser, only plain JavaScript runs."],
      ["Discriminated union", "is a parcel stamped `'loading'`, `'ready'` or `'failed'` — opening `'ready'` guarantees the goods are inside."],
      ["Generic (`<T>`)", "is a clear shipping crate: whatever type you put in (`string[]`, `User[]`), the label remembers it on the way out."],
      ["Runtime schema (Zod)", "is the customs officer opening deliveries from strangers (APIs) because strangers didn't read your blueprint."]
    ]
  ],
  flow: [
    "Enable `strict: true`",
    "Infer locals; type boundaries",
    "Model states as unions",
    "Narrow with `switch` + `never`",
    "Validate external JSON at runtime"
  ],
  who: ["safety baseline", "minimal noise", "no impossible states", "exhaustive checks", "runtime truth"],
  read: "TypeScript guards the inside of your app at compile time. Runtime validation guards the boundary where untrusted JSON arrives.",
  explain: [
    "TypeScript adds static type checking on top of JavaScript. Its biggest superpower is catching typos, missing `null` checks and mismatched function contracts right as you type — **before** a single user hits the bug.",
    "The single rule beginners forget: **types disappear when compiled**. Writing `const user = (await res.json()) as User` does not check anything when the API changes `name` to `fullName`. Treat outside data as `unknown` and parse it at the boundary.",
    "For everyday modelling, let TypeScript infer local variables, annotate function inputs and public exports, and replace sloppy bags of optional booleans (`{ loading?: boolean; error?: string; data?: T }`) with clean discriminated unions so impossible states cannot even be written."
  ],
  steps: [
    [
      "Turn on `strict` from day one",
      "Set `\"strict\": true` in `tsconfig.json` (which enables `strictNullChecks`, `noImplicitAny` and more).",
      "Without `strictNullChecks`, `null` and `undefined` sneak silently into every type and erase half the value of TypeScript."
    ],
    [
      "Let inference handle locals; annotate inputs & exports",
      "Write `const count = 0;` (no need for `: number`), and add explicit parameter/return types on functions and shared module exports.",
      "Reduces visual clutter while locking down the contracts between functions and teams."
    ],
    [
      "Pick `type` or `interface` consistently",
      "Both describe object shapes cleanly. Only `type` can name unions, primitives or tuples; only `interface` can be reopened via declaration merging.",
      "Teams simply pick one default for objects (most pick `interface` or `type`) and stay consistent — stop wasting PR reviews debating it.",
      [
        ["interface User", "Objects & merging", "good for public object shapes"],
        ["type Load<T>", "Any type", "required for unions/tuples"]
      ]
    ],
    [
      "Make invalid states unrepresentable with unions",
      "Replace `{ isLoading: boolean; error?: string; data?: T }` with a discriminated union tagged by `kind: 'loading' | 'ready' | 'failed'`.",
      "With booleans, `{ isLoading: true, error: 'Boom', data: [] }` is legal nonsense. With a union, `data` exists *only* in `'ready'` and `message` *only* in `'failed'`."
    ],
    [
      "Narrow safely and assert exhaustiveness with `never`",
      "Switch on `state.kind` and assign `default` to `const missed: never = state;`.",
      "The day a teammate adds `| { kind: 'empty' }`, TypeScript highlights every single `switch` across the repo that forgot to handle it."
    ],
    [
      "Use generics to preserve relationships",
      "Write `function first<T>(items: readonly T[]): T | undefined` instead of `items: any[]`.",
      "Passing `[7, 8]` returns `number | undefined` automatically — reusable across every type with zero loss of safety."
    ],
    [
      "Remember types vanish at runtime",
      "Never trust `as User` for API replies, `localStorage` or `JSON.parse`. Validate with a runtime check or schema library (like Zod) and derive your TS type from that schema.",
      "One schema gives both runtime protection and compile-time accuracy so the two can never drift apart."
    ]
  ],
  detail: {
    gives: "TypeScript catches contract mismatches, typos, null bugs and forgotten union cases while you code — and turns refactors from guesswork into a compiler checklist.",
    not: "TypeScript does **not** run in the browser or validate network JSON, `localStorage` or form inputs at runtime.",
    cards: {
      4: {
        rows: [
          ["Bag of optionals", "{ loading, error?, data? }", "Allows impossible mixes like loading + error at once."],
          ["Discriminated union", "kind: 'loading' | 'ready' | 'failed'", "Each branch carries *only* the fields valid for that state."]
        ],
        read: "Notice how `state.data` is guaranteed to exist inside `case 'ready'` with zero `!` assertions."
      }
    },
    code: {
      7: {
        lang: "typescript",
        src: "// Runtime boundary: validate external data, derive type once\nfunction isUser(x: unknown): x is { id: number; name: string } {\n  return typeof x === 'object' && x !== null && 'id' in x && 'name' in x;\n}"
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "`type` vs `interface`",
      head: ["Capability", "`interface`", "`type`"],
      rows: [
        ["Describe object shape", "Yes", "Yes"],
        ["Union (`'a' | 'b'`) or tuple", "No", "Yes"],
        ["Extend / combine shapes", "`extends`", "`&` (intersection)"],
        ["Declaration merging (reopen)", "Yes", "No"],
        ["Mapped / conditional types", "No", "Yes"]
      ],
      note: "For 90% of object props either works identically — pick one convention for your team and move on."
    },
    {
      at: 6,
      title: "Common narrowing tools in TypeScript",
      head: ["Check", "Narrows"],
      rows: [
        ["`typeof x === 'string'`", "Primitives (`string`, `number`, `boolean`, `undefined`, `function`)"],
        ["`Array.isArray(x)`", "Arrays"],
        ["`x instanceof Date`", "Class instances"],
        ["`'message' in x`", "Object property presence"],
        ["`switch (x.kind)`", "Discriminated unions cleanly"]
      ],
      note: "Because `typeof null === 'object'`, always pair object checks with `x !== null`."
    }
  ],
  more: {
    1: {
      trade: "On a legacy JS codebase, migrate gradually file by file (`allowJs` + `checkJs` + lint rules banning new `any`) instead of halting product work for a big-bang rewrite."
    },
    5: {
      trade: "If a helper accepts `T[]` and does not mutate it, prefer `readonly T[]` so callers passing `as const` arrays can use it cleanly."
    },
    6: {
      how: "In any TS project, run the compiler directly without emitting JS to verify every file.",
      lang: "terminal",
      code: "npx tsc --noEmit",
      see: "Zero output and exit code `0` means every type contract passed."
    }
  },
  staff: [
    "Design types so **illegal states are unrepresentable**. A discriminated union costs five extra lines once and eliminates dozens of defensive `if (data && !error && !loading)` checks across the entire UI.",
    "Share **one source of truth** at system boundaries: parse API responses, `localStorage` and env vars with a runtime schema (Zod, Valibot) and infer the TypeScript type directly (`z.infer<typeof UserSchema>`) so runtime checks and types never drift.",
    "Migrate legacy apps **incrementally**: enable `strict` for new code, fence off old files with clear boundaries, and block *new* `any` / `as` casts in ESLint so type safety trends upward every week.",
    "Resist type gymnastics. Overly clever recursive conditional types slow down editor autocomplete and confuse teammates during incidents. A slightly simpler, crystal-clear type almost always beats a 'perfect' unreadable one."
  ],
  deeper: {
    titles: [
      "Make impossible states unrepresentable",
      "Schema once, type derived",
      "Incremental legacy migration",
      "Prefer readable types over cleverness"
    ],
    next: ["unknown", "js-objects-arrays", "react-basics"]
  },
  practice: {
    title: "How teams keep TypeScript pleasant",
    after: 1,
    points: [
      ["Ban casual `any` and `as`", "Use `unknown` + narrowing for dynamic data; document rare exceptions with a short comment."],
      ["Keep CI type-checking strict", "Remember Vite/esbuild *strip* types without checking them — always run `tsc --noEmit` in CI!"],
      ["Avoid over-typing locals", "Let inference do its job so diffs stay focused on logic, not noisy annotations."]
    ]
  },
  senior: {
    layers: {
      title: "TypeScript mistakes in real codebases",
      head: ["Mistake", "What breaks", "Fix"],
      rows: [
        ["Assuming `res.json() as User` checks data", "Silent `undefined` crashes when API changes", "Validate at runtime (Zod / type guard)"],
        ["Vite build succeeds with type errors", "Transpilers strip types without type-checking", "Run `tsc --noEmit` in CI"],
        ["Bag of optional booleans", "Impossible states (`loading` + `error` together)", "Use a discriminated union (`kind`)"],
        ["Using `any` for generic helper", "Callers lose autocomplete & safety", "Add generic parameter `<T>`"],
        ["Missing `strictNullChecks`", "`Cannot read properties of undefined` in prod", "Enable `\"strict\": true`"],
        ["Silencing union default with `break`", "New union member quietly ignored", "Assign default to `const _: never = x`"]
      ],
      note: "The #1 surprise in Vite/Next/esbuild teams is discovering a bundler compiled cleanly even with broken types — run `tsc --noEmit` separately."
    },
    groups: [
      [
        "Everyday generics sanity",
        [
          ["Don't add `<T>` unless used twice", "If a type parameter appears only once in a function signature, you probably didn't need a generic."]
        ]
      ]
    ],
    measure: [
      "**`tsc --noEmit` in CI:** zero errors under `strict: true`.",
      "**Escape hatches trend:** count of `any`, `@ts-ignore` and unsafe `as` casts only drops over time.",
      "**Runtime validation rate:** all external API/storage entry points parsed before use."
    ],
    code: {
      lang: "typescript",
      src: "function first<T>(items: readonly T[]): T | undefined {\n  return items[0];\n}\n// Inferred return type: number | undefined\nconst n = first([7, 8]);",
      see: "`n` is automatically inferred as `number | undefined` — never `any`, and forced to handle empty arrays."
    },
    add: "Senior engineers separate compile-time proof from runtime validation, run `tsc --noEmit` in CI (knowing bundlers just strip types), model domains with discriminated unions + `never`, and choose simple readable types over clever type-level puzzles."
  },
  sources: [
    ["TypeScript Handbook: Narrowing", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"],
    ["TypeScript Handbook: Everyday Types", "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"],
    ["TypeScript Handbook: Generics", "https://www.typescriptlang.org/docs/handbook/2/generics.html"]
  ],
  code: `type Load<T> =
  | { kind: 'loading' }
  | { kind: 'ready'; data: T }
  | { kind: 'failed'; message: string };

function describe<T>(state: Load<T[]>): string {
  switch (state.kind) {
    case 'loading': return 'Loading';
    case 'ready': return state.data.length + ' items'; // data exists only here
    case 'failed': return 'Problem: ' + state.message;
    default: {
      const missed: never = state; // compile error if a case is forgotten
      return missed;
    }
  }
}

function first<T>(items: readonly T[]): T | undefined {
  return items[0];
}

console.log(describe({ kind: 'ready', data: ['a', 'b'] })); // 2 items
console.log(first([7, 8])); // 7, and its type is number | undefined`,
  walk: [
    "`Load<T>` is a generic discriminated union tagged by `kind`: impossible mixes like loading + data cannot exist.",
    "Inside `case 'ready'`, TypeScript narrows `state` automatically so `state.data` is guaranteed present.",
    "The `default: const missed: never = state;` guarantees a compile error if a new `kind` is ever added.",
    "`first<T>(items: readonly T[]): T | undefined` links input and output types without losing safety on empty arrays."
  ],
  blocks: {
    main: ["typescript", "discriminated union Load<T> + exhaustive check + generic"],
    intro: "Study the main `Load<T>` pattern, then compare two small everyday habits: runtime checks at boundaries and `readonly` safety.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "why `as` is dangerous on API data",
        src: "// UNSAFE: compiles cleanly, crashes if server sends null or { title } instead of { name }\n// const user = (await res.json()) as { name: string };\n\n// SAFE: treat outside JSON as unknown and check before reading\nfunction readName(raw: unknown): string {\n  if (typeof raw === 'object' && raw !== null && 'name' in raw && typeof raw.name === 'string') {\n    return raw.name;\n  }\n  throw new Error('Unexpected API payload');\n}",
        notes: [
          "Type assertions (`as`) silence the compiler *without* generating any runtime check."
        ]
      },
      {
        lang: "javascript",
        title: "what the browser actually receives (types erased)",
        src: "function first(items) {\n  return items[0];\n}\nconsole.log(first([7, 8]));\nconsole.log(first([]));",
        out: "7\nundefined",
        notes: [
          "After compilation, every `: T` and `interface` disappears completely — only plain JavaScript runs."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "state", label: "Load state", options: ["loading", "ready", "failed", "new_case (forgot switch!)"] }
    ],
    run: v => {
      if (v.state === "loading") return "<b>Narrowed to <code>{ kind: 'loading' }</code>.</b> Accessing <code>state.data</code> is a compile error here — impossible bug!";
      if (v.state === "ready") return "<b>Narrowed to <code>{ kind: 'ready'; data: T }</code>.</b> <code>state.data</code> is safely available with full autocomplete.";
      if (v.state === "failed") return "<b>Narrowed to <code>{ kind: 'failed'; message: string }</code>.</b> Only <code>state.message</code> is allowed here.";
      return "<b>Compile error at <code>const missed: never = state</code>!</b> TypeScript catches the unhandled case before you ship.";
    }
  },
  exercises: [
    [
      "Refactor sloppy optional fields",
      "Replace `type Status = { loading: boolean; data?: User[]; error?: string }` with a discriminated union.",
      "Give each branch a literal `kind` field.",
      "`type Status = { kind: 'loading' } | { kind: 'ready'; data: User[] } | { kind: 'failed'; error: string };`"
    ],
    [
      "Spot the runtime myth",
      "A dev writes `const cfg = JSON.parse(raw) as Config;` and says 'TypeScript guarantees `cfg.port` is a number.' What is wrong?",
      "When do types get erased?",
      "Types vanish at compile time; `as Config` adds zero runtime checks. Validate `unknown` data at runtime (e.g. with Zod)."
    ],
    [
      "Add a generic return type",
      "Write the signature for `last(items)` so passing `string[]` returns `string | undefined`.",
      "Follow `first<T>` above.",
      "`function last<T>(items: readonly T[]): T | undefined { return items.at(-1); }`"
    ]
  ],
  myths: [
    ["TypeScript validates API responses at runtime.", "All types are stripped when compiled — validate untrusted JSON with runtime checks or a schema library."],
    ["`type` and `interface` are totally interchangeable everywhere.", "Only `type` can express unions/tuples/mapped types; only `interface` supports declaration merging."],
    ["Vite or esbuild failing to error means my types are valid.", "Many fast bundlers strip types *without* checking them; run `tsc --noEmit` in CI."],
    ["`as Foo` safely converts a value into a `Foo`.", "`as` only overrides the compiler; it performs zero conversion or checking at runtime."],
    ["Generics are only for library authors.", "Simple generics like `first<T>` and `Load<T>` keep everyday app code clean and type-safe."],
    ["The cleverer the type definition, the better the engineering.", "Overly complex types hurt editor speed and readability; clarity wins."]
  ],
  mistakes: [
    "Turning off `strict` or `strictNullChecks` to avoid initial errors.",
    "Typing `JSON.parse()` results with `as` instead of `unknown` + validation.",
    "Forgetting to run `tsc --noEmit` in CI when using Vite/esbuild/SWC.",
    "Adding unnecessary `<T>` generics where a concrete type is clearer."
  ],
  say: "TypeScript checks types at compile time and then erases them completely, so it catches bugs before shipping but cannot validate API data at runtime — I validate external data with a schema and derive the type from it. Both type and interface describe objects, while only type names unions and only interface merges declarations. I model state as discriminated unions tagged by a kind field and narrow with switch plus a never default check, let inference handle locals, turn on strict mode, and use simple generics to link input and output types.",
  follow: [
    "In team codebases I design types so impossible states cannot be written instead of bags of optional booleans, run tsc --noEmit separately in CI because bundlers strip types without checking, migrate legacy JS incrementally by blocking new any, and favour clear readable types over clever type-level puzzles.",
    ["Difference between `type` and `interface`?", "Both describe objects. Only `type` can name unions, primitives or tuples; only `interface` can be reopened for declaration merging."],
    ["What does `never` buy you in a `switch`?", "Assigning `default` to `never` forces a compile error whenever a new union case is added and forgotten."],
    ["Does `vite build` catch TypeScript errors?", "No — Vite uses esbuild/oxc to strip types quickly. Always run `tsc --noEmit` in CI."],
    ["Why prefer `readonly T[]` on helper inputs?", "It guarantees the function won't mutate the caller's array and accepts `as const` tuples cleanly."]
  ],
  check: [
    ["Do TypeScript types exist while JavaScript runs in the browser?", "No — they are completely erased at compile time."],
    ["How do you make a `switch` over a union catch missing cases automatically?", "Add `default: { const missed: never = state; return missed; }`."]
  ],
  quiz: [
    ["Which keyword can name a union: `type` or `interface`?", "`type`."],
    ["Which `tsconfig` flag turns on `strictNullChecks` and `noImplicitAny`?", "`\"strict\": true`."],
    ["Why is `res.json() as User` unsafe?", "`as` performs zero runtime validation if the API payload changes."],
    ["What does a generic `<T>` preserve in `first<T>(items: T[]): T | undefined`?", "The exact element type between input array and return value."]
  ],
  keys: [
    "Types exist only at compile time — validate external data at runtime.",
    "Turn on `strict: true` and run `tsc --noEmit` in CI.",
    "Model states as discriminated unions (`kind`) + exhaustive `never` checks.",
    "Infer local variables; annotate inputs/exports; use simple generics (`<T>`)."
  ],
  moreKeys: [
    "`type` for unions/aliases; `interface` for extensible/mergeable object shapes.",
    "Simple, readable types beat clever type gymnastics."
  ],
  rule: "Validate data at runtime where it enters, then let simple strict TypeScript types guard everything inside.",
  portal: {
    good: [
      "Types disappear when the code is compiled, so they cannot check data from an API at runtime.",
      "`interface` and `type` both describe objects. Only `type` can name a union, and only `interface` can be reopened to add fields.",
      "Give each member of a union a shared field such as `kind`, then `switch` on it to narrow.",
      "Let TypeScript infer local variables. Write types for function inputs and public exports.",
      "Turn on `strict` from the start."
    ],
    code: {
      lang: "typescript",
      tags: ["typescript", "unions", "generics", "narrowing"],
      src: "type Load<T> =\n  | { kind: 'loading' }\n  | { kind: 'ready'; data: T }\n  | { kind: 'failed'; message: string };\n\nfunction describe<T>(state: Load<T[]>): string {\n  switch (state.kind) {\n    case 'loading': return 'Loading';\n    case 'ready': return state.data.length + ' items'; // data exists only here\n    case 'failed': return 'Problem: ' + state.message;\n    default: {\n      const missed: never = state; // compile error if a case is forgotten\n      return missed;\n    }\n  }\n}\n\nfunction first<T>(items: readonly T[]): T | undefined {\n  return items[0];\n}\n\nconsole.log(describe({ kind: 'ready', data: ['a', 'b'] })); // 2 items\nconsole.log(first([7, 8])); // 7, and its type is number | undefined"
    }
  }
});
