registerGuide("esm-cycles-tdz-prod", {
  id: "esm-cycles-tdz-prod",
  track: "js",
  order: 28,
  level: "Hard",
  title: "\"Cannot access X before initialization\" only in the production build: ESM cycles and evaluation order",
  concepts: ["javascript", "esm", "bundlers", "tdz"],
  goal: "You will be able to trace why circular ES module imports (`a.js ↔ b.js`) can pass in dev or tests yet crash with `ReferenceError: Cannot access 'X' before initialization` **only in production bundles**, detect cycles automatically in CI, and fix them cleanly using 3 proven structural refactors.",
  expects: "This is a real Staff-level production incident question. Interviewers look for **exact evaluation-order tracing** (depth-first post-order + TDZ on `const`/`let`/`class` exports), **why dev vs prod chunk ordering flips the winner**, and **why moving a barrel re-export or extracting a third leaf module solves it permanently**.",
  ask: [
    "How do circular ES module imports cause `Cannot access X before initialization`?",
    "Why can a cycle work fine in `vite dev` / Vitest and crash *only* in `vite build`?",
    "How do `function` declarations vs `const` arrow functions behave inside cycles?",
    "What are the cleanest ways to break and prevent ESM cycles across a large repo?"
  ],
  words: [
    ["Circular dependency (cycle)", "Module A imports B, and B (directly or via C) imports A back."],
    ["Module evaluation order", "Depth-first traversal order in which engines/bundlers execute module bodies."],
    ["Entry point difference", "Dev loads lazily per route; production bundles merge modules into chunks, changing which file executes **first**!"],
    ["Live binding", "ESM links exported names *before* running bodies — leaving `const`/`let`/`class` exports in TDZ until their line runs."],
    ["Hoisted `function` export", "`export function foo() {}` is initialised during the creation pass — often surviving cycles where `export const foo = () => {}` crashes!"],
    ["Barrel file (`index.ts`)", "A file re-exporting many sibling modules — the #1 accidental creator of hidden circular dependencies!"],
    ["Top-level read", "Reading an imported value *immediately at module top level* (e.g. `const cfg = create(API_URL)`), instead of inside a function called later."],
    ["Leaf module", "A tiny shared module (`constants.ts`, `types.ts`) with **zero** upward imports — breaks cycles cleanly."],
    ["`madge --circular` / ESLint", "CI tools scanning the import graph and failing builds whenever a cycle is introduced."],
    ["Chunk concatenation", "Rollup merging multiple files into one scope/order where renamed or flattened bindings hit TDZ."],
    ["Dynamic `import()`", "Deferring one edge of a dependency until runtime (last-resort breaker, not primary architecture)."],
    ["Init function", "Deferring wiring into an explicit `init()` call after all modules finish evaluating."]
  ],
  like: [
    "Two builders reading each other's blueprints before the foundation pours",
    "Suppose Builder A starts first and immediately asks Builder B for a measurement.",
    [
      ["`export const x = ...`", "is a measurement not written on the board until Builder A finishes step 5."],
      ["Cycle in dev vs prod", "if **A** starts first, A runs B first (B reads A's uninitialized `x` → **BOOM**!). If **B** happened to start first in dev, A finishes before B reads `x` — hiding the bomb until production reordering flips A before B!"],
      ["Barrel file (`index.ts`)", "is a receptionist connecting *every* office together in a circle without anyone noticing."],
      ["Extracting a leaf module", "is putting shared notes (`constants.ts`) in a neutral lobby both A and B can read safely."]
    ]
  ],
  flow: [
    "Prod bundler picks new entry order (`A` before `B`)",
    "Engine links all bindings (TDZ active)",
    "`A` imports `B` → pauses `A` to run `B`",
    "`B` reads `A`'s `const` export at top level",
    "`ReferenceError: Cannot access X before init`!"
  ],
  who: ["Rollup chunk", "creation pass", "DFS eval", "still in TDZ!", "prod-only crash"],
  read: "Circular imports don't crash on `import` itself — they crash when **module B *reads* an uninitialised `const`/`let`/`class` export from A at top level (synchronously)**!",
  explain: [
    "ES modules explicitly allow circular `import`s by linking **live bindings** before running any code. What crashes isn't the cycle itself — it's **top-level synchronous execution** in module B reading a `const`, `let`, `class` or default-export expression from module A while A is paused waiting for B to finish!",
    "Why does it strike **only in production**? Because entry-point and chunk merging order changes between `vite dev` (per-request ESM), Vitest (single test importing `b.ts` directly) and `vite build` (Rollup concatenating chunks starting from `main.ts`). One flip of who starts first exposes the latent TDZ bomb.",
    "The #1 hidden culprit in modern repos is **barrel `index.ts` files**: `a.ts` imports one helper from `./index.ts`, which re-exports `b.ts`, which imports `a.ts`! Break the cycle permanently by **extracting shared code into a leaf module**, replacing top-level reads with lazy functions, deleting barrels and blocking cycles in CI."
  ],
  steps: [
    [
      "Trace the exact DFS evaluation order",
      "If `A` starts first and imports `B`, `A` **pauses at line 1** while `B` executes completely. Any `const` defined on line 10 of `A` is in the **TDZ** throughout all of `B`'s top-level execution!",
      "If `B` runs `console.log(A_CONST)` or `class Sub extends A_CLASS` at top level → instant `ReferenceError`!"
    ],
    [
      "Check why dev/tests hid the bug",
      "In dev or a unit test, `B` may have been the entry file — running `A` first, finishing `A_CONST`, then running `B` happily.",
      "Chunk-splitting order in Rollup also subtly differs from native ESM request order."
    ],
    [
      "Spot the hidden barrel-file cycle",
      "`src/auth/index.ts` re-exports `client.ts` and `helpers.ts`. `client.ts` imports one tiny constant from `./index.ts` → instant hidden cycle!",
      "Fix by importing directly from `./helpers.ts` instead of `./index.ts`."
    ],
    [
      "Fix #1 (best): Extract a leaf module",
      "Move the shared constant/type/helper that *both* A and B need into a third file `shared.ts` with zero imports back to A or B.",
      "Turns the cycle `A ↔ B` into a clean DAG (`A → shared ← B`)."
    ],
    [
      "Fix #2: Defer top-level reads into functions",
      "Replace `const url = BASE + '/api'` (evaluated during load) with `const getUrl = () => BASE + '/api'` (evaluated after all modules finish!).",
      "Similarly, `export function foo()` hoists its body during linking — avoiding TDZ where `export const foo = () => {}` crashes."
    ],
    [
      "Prevent regressions automatically in CI",
      "Add ESLint `import/no-cycle` (or `madge --circular src` / dependency-cruiser) as a CI check so zero new cycles ever merge.",
      "Cheaper than hunting prod-only `Cannot access X before initialization` incidents every quarter."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "Who starts first decides",
      boxes: {
        main: ["main.js", 0, 0],
        perm: ["permissions.js", 1, 0],
        user: ["user.js", 2, 0],
        roles: ["ROLES: not ready", 1, 1]
      },
      arrows: [["main", "perm"], ["perm", "user"], ["user", "roles", "reads"]],
      frames: [
        {
          caption: "`main.js` imports `permissions.js` first. Before that file may run, everything it imports has to run.",
          on: ["main", "perm"],
          hide: ["roles"]
        },
        {
          caption: "`permissions.js` imports `user.js`, so `user.js` runs first. `permissions.js` is paused before its first line.",
          on: ["perm", "user"],
          hide: ["roles"]
        },
        {
          caption: "`user.js` imports `permissions.js` too. That one has already been started, so JavaScript does not start it again. It just goes on.",
          on: ["user"],
          arrows: [["main", "perm"], ["perm", "user"], ["user", "perm"]],
          hide: ["roles"]
        },
        {
          caption: "`user.js` reads `ROLES[0]` while loading. The name exists, but its line has not run: ReferenceError.",
          on: ["user", "roles"],
          gone: ["roles"]
        },
        {
          caption: "In the other order it works. If `user.js` is imported first, `permissions.js` runs to the end before `user.js` starts.",
          on: ["main", "user"],
          text: { roles: "ROLES: ready" },
          arrows: [["main", "user"], ["user", "perm"], ["perm", "roles", "creates"]]
        },
        {
          caption: "A test that imports only `user.js` takes the good order. The real app takes the other one.",
          on: ["main"],
          text: { roles: "ROLES: depends" },
          arrows: [["main", "perm"], ["main", "user"], ["perm", "user"], ["user", "perm"]]
        }
      ]
    },
    gives: "Understanding DFS evaluation order and TDZ turns terrifying 'prod-only ReferenceError' crashes into a fast 3-step root-cause fix.",
    not: "Switching `export const fn = () => {}` to `export function fn() {}` masks a cycle only if nothing runs `fn` calling uninitialised constants — **breaking the cycle structurally is always better**."
  },
  tables: [
    {
      at: 4,
      title: "3 clean ways to break an ESM cycle",
      head: ["Fix", "How", "When to use"],
      rows: [
        ["**Extract leaf module**", "Move shared code into `leaf.ts` imported by both", "**Primary fix** (clean DAG)"],
        ["**Direct import (skip barrel)**", "Import `./token.ts` instead of `./index.ts`", "When barrel `index.ts` caused the loop"],
        ["**Defer read into function / `init()`**", "Read imported value when *called*, not at top level", "Temporary or runtime wiring (DI)"],
        ["`export function` vs `const`", "Hoists function body during link phase", "Last-resort band-aid only"]
      ],
      note: "Always run `npx madge --circular src` after spotting one cycle — repos with 1 cycle usually have 5 more waiting silently."
    }
  ],
  more: {
    1: {
      how: "Find every circular import in any JS/TS repo in one terminal command.",
      lang: "terminal",
      code: "npx madge --circular --extensions ts,tsx,js src/",
      see: "Prints every exact cycle chain (`a.ts -> index.ts -> b.ts -> a.ts`)."
    }
  },
  staff: [
    "In **minified production bundles**, the crash reads something cryptic like **`Cannot access 'Fe' before initialization`**! Always decode `'Fe'` via your **private source map** first — reading the real file and symbol immediately reveals the exact cycle.",
    "Remember **`export class Base {}` inside a cycle**: `class` is NOT hoisted out of the TDZ! A module executing `class Child extends Base {}` at top level while `Base`'s module is paused crashes every single time.",
    "Ban **barrel `index.ts` files** inside large app directories (or limit them to public package APIs only). Barrels simultaneously create hidden cycles, defeat dev startup speed in Vite and weaken tree shaking.",
    "Enforce cycle detection in CI with **`dependency-cruiser` or `import/no-cycle`** (scoped to `src/` so it stays fast)."
  ],
  deeper: {
    titles: [
      "Decode minified `'Fe'` via source maps",
      "`class extends` hits TDZ in cycles",
      "Ban internal barrel `index.ts` files",
      "Automate cycle detection in CI"
    ],
    next: ["esm-vs-cjs", "vite-dev-vs-prod", "var-let-const"]
  },
  practice: {
    title: "Diagnosing prod-only TDZ crashes",
    after: 0,
    points: [
      ["Decode the minified variable", "Run stack frame through source map to get real `file.ts:line` and identifier name."],
      ["Walk the import chain", "Run `madge --circular` starting from the crashing file."],
      ["Extract a leaf module", "Fix the architecture — don't rely on lucky evaluation order."]
    ]
  },
  senior: {
    layers: {
      title: "Why ESM cycles crash in prod",
      head: ["Pattern", "Why it crashes", "Fix"],
      rows: [
        ["`A` imports `B`; `B` reads `A_CONST` at top level", "`A` paused before `A_CONST` ran (TDZ)", "Extract `A_CONST` to leaf module"],
        ["`A` imports `./index.ts` barrel containing `B`", "Hidden cycle created by re-export", "Import sibling file directly; remove barrel"],
        ["`class Child extends Parent` in cycle", "`class` sits in TDZ until declared", "Extract `Parent` into lower-layer module"],
        ["`vite build` reordered chunk entry", "Flipped `B → A` into `A → B`", "Eliminate cycle so order doesn't matter!"]
      ],
      note: "A cycle-free codebase (DAG) behaves identically regardless of bundler chunking order."
    },
    groups: [
      [
        "Remember TypeScript `import type`",
        [
          ["Zero runtime edge", "`import type { User } from './user'` is erased completely during compilation — it **cannot** create a runtime circular dependency!"]
        ]
      ]
    ],
    measure: [
      "**CI cycle gate:** `npx madge --circular src` exits non-zero when any new cycle appears."
    ],
    code: {
      lang: "js",
      src: "// Clean DAG simulation: leaf -> A, leaf -> B (zero cycle regardless of order!)\nconst leaf = { API_URL: 'https://api.example' };\nconst modB = () => leaf.API_URL + '/users';\nconst modA = () => modB();\nconsole.log(modA());",
      see: "`https://api.example/users` — works in any evaluation order."
    },
    add: "Senior engineers trace DFS module evaluation order and TDZ live bindings clearly, decode minified names via source maps, catch hidden barrel-file and `class extends` cycles, use `import type` to erase type-only edges, and enforce zero cycles via `madge`/`dependency-cruiser` in CI."
  },
  scenario: {
    title: "white page after the Friday release",
    text: [
      "All tests are green, and the app works on every laptop. After the release, customers see a white page and `Cannot access 'ROLES' before initialization`. Rolling back helps.",
      "The release contained one new line: `permissions.js` now imports a helper from `user.js`. And `user.js` has always imported from `permissions.js`."
    ],
    code: {
      lang: "js",
      src: "// permissions.js\nimport { isInternal } from './user.js';          // the new line\nexport const ROLES = ['viewer', 'editor', 'admin'];\nexport const canEdit = (user) => isInternal(user) || user.role !== 'viewer';\n\n// user.js\nimport { ROLES } from './permissions.js';\nexport const DEFAULT_ROLE = ROLES[0];            // runs while loading\nexport const isInternal = (user) => user.email.endsWith('@shop.com');"
    },
    asks: [
      "Why is this an error in one order and fine in the other?",
      "Why did neither the tests nor the dev server show it?",
      "What do you change, and how do you stop the next cycle?"
    ]
  },
  prereqs: ["esm-vs-cjs", "var-let-const", "vite-dev-vs-prod"],
  edge: [
    {
      q: "Is a cycle always a bug?",
      a: "No. If both files use each other only inside functions that run later, everything is ready by then. It becomes a bug when something is read while loading: a constant, `class A extends B`, a decorator, or a call at the top of the file."
    },
    {
      q: "Why do functions often survive a cycle?",
      a: "`export function f() {}` is ready before the file runs, because function declarations are hoisted. `export const f = () => {}` is not."
    },
    {
      q: "Does it matter how the default export is written?",
      a: "Yes. `export default function load() {}` is hoisted. `export default createStore()` is an expression, so it has no value until its line has run."
    },
    {
      q: "Can `import type` cause a cycle?",
      a: "No. Types are removed before the code runs, so `import type { User } from './user'` leaves nothing behind. It is the easiest fix if you only need the type."
    },
    {
      q: "Why are `index.js` files with re-exports so risky?",
      a: "A file inside the folder imports from its own `index.js`, which imports all its neighbours, including the file that is loading. Inside a folder, import from the file itself. The `index.js` is for the others."
    },
    {
      q: "What happens with the same cycle in CommonJS?",
      a: "No error, but a half-finished object. `require` returns what has been exported so far, so you get `undefined` and a strange bug later. The ESM error is the better result."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: JavaScript modules (circular refs)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"],
    ["Rollup Docs: Troubleshooting circular dependency", "https://rollupjs.org/troubleshooting/#warning-treating-module-as-external-dependency"],
    ["madge: Detect circular dependencies", "https://github.com/pahen/madge"]
  ],
  code: `// Simulated DFS evaluation crash (exact model of A <-> B cycle!)
function simulateCycle(startWithA) {
  let aInitialized = false;
  let A_VAL;
  const runB = () => {
    if (!aInitialized) throw new ReferenceError("Cannot access 'A_VAL' before initialization");
    return 'B used ' + A_VAL;
  };
  const runA = () => {
    // Line 1: imports B -> B runs BEFORE line 2 initializes A_VAL!
    const fromB = startWithA ? runB() : null;
    A_VAL = 42;
    aInitialized = true;
    return fromB ?? 'A ok';
  };
  return startWithA ? runA() : (runA(), runB());
}

console.log('Dev/Test (B first?):', simulateCycle(false));
try {
  simulateCycle(true);
} catch (e) {
  console.log('Prod (A first!):    ', e.name + ':', e.message);
}`,
  walk: [
    "Starting with `B` finishes `A` before `B` reads `A_VAL` — so dev/tests pass silently!",
    "Flipping evaluation order so `A` starts first pauses `A` right before `A_VAL = 42` while `B` runs — crashing with the exact production `ReferenceError`!"
  ],
  blocks: {
    main: ["javascript", "exact simulation: dev passes, prod crashes from flipped cycle order"],
    intro: "Run the exact DFS simulation above, then remember the zero-cost `import type` fix for TypeScript cycles.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "break type-only cycles for free with `import type`",
        src: "// Zero runtime import emitted — cannot ever create a runtime TDZ cycle!\nimport type { User } from './user';",
        notes: [
          "TypeScript's `verbatimModuleSyntax` enforces explicit `import type` automatically."
        ]
      },
      {
        lang: "js",
        title: "a cycle finder for CI",
        src: "// graph: file -> files it imports (types are left out, they can't cause this)\nfunction findCycles(graph) {\n  const cycles = new Map(), done = new Set();\n  const visit = (file, path) => {\n    const at = path.indexOf(file);\n    if (at >= 0) {\n      const loop = path.slice(at);\n      const start = loop.indexOf([...loop].sort()[0]);          // the same loop always gets the same name\n      const name = [...loop.slice(start), ...loop.slice(0, start)];\n      cycles.set(name.join(), [...name, name[0]].join(' -> '));\n      return;\n    }\n    if (done.has(file)) return;\n    for (const next of graph[file] ?? []) visit(next, [...path, file]);\n    done.add(file);\n  };\n  Object.keys(graph).forEach((file) => visit(file, []));\n  return [...cycles.values()];\n}\n\nconst before = { main: ['permissions', 'user'], permissions: ['user'], user: ['permissions'] };\nconst after = { main: ['permissions', 'user'], permissions: ['roles', 'user'], user: ['roles'], roles: [] };\nconsole.log('before:', findCycles(before));\nconsole.log('after: ', findCycles(after));",
        out: "before: [ 'permissions -> user -> permissions' ]\nafter:  []",
        notes: [
          "The fix is a third file, `roles.js`, with no imports. Both others import from it, and the arrows go one way only.",
          "You don't have to write this yourself. `npx madge --circular src` prints the loops, and the ESLint rule `import/no-cycle` shows them in the editor.",
          "Make it fail the build. A warning that nobody reads would not have saved this Friday."
        ]
      },
      {
        lang: "js",
        title: "the repaired files",
        src: "// roles.js: a leaf, it imports nothing\nexport const ROLES = ['viewer', 'editor', 'admin'];\nexport const DEFAULT_ROLE = ROLES[0];\n\n// user.js\nexport const isInternal = (user) => user.email.endsWith('@shop.com');\n\n// permissions.js\nimport { isInternal } from './user.js';\nexport const canEdit = (user) => isInternal(user) || user.role !== 'viewer';",
        notes: [
          "Now every order works, so tests, dev server and production can't disagree.",
          "If you can't move the code today, read the value later: `export const defaultRole = () => ROLES[0];` is safe in both orders."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "entry", label: "Which module loads FIRST?", options: ["A starts first (A imports B, B reads A_CONST)", "B starts first (B imports A -> A finishes first)", "Extracted leaf.ts (both import leaf.ts)"] }
    ],
    run: v => {
      const m = {
        "A starts first (A imports B, B reads A_CONST)": "<b>CRASH!</b> <code>A</code> pauses on line 1 to run <code>B</code>. <code>B</code> reads <code>A_CONST</code> while it is still in the TDZ → <b><code>ReferenceError: Cannot access 'A_CONST' before initialization</code></b>!",
        "B starts first (B imports A -> A finishes first)": "<b>Hides the bomb!</b> <code>A</code> finishes initialising <code>A_CONST</code> before <code>B</code> runs its body — passes in dev/tests, ready to explode on next bundle reorder.",
        "Extracted leaf.ts (both import leaf.ts)": "<b>Always safe!</b> Graph is a DAG (no cycle) — works identically in dev, tests and every prod chunk order."
      };
      return m[v.entry];
    }
  },
  exercises: [
    [
      "Why did `vite build` fail with `Cannot access 'Fe' before initialization`?",
      "What is your very first debugging step on that minified production error?",
      "Don't grep your repo for `'Fe'`!",
      "Resolve the stack frame through the **private source map** to uncover the real file, line and identifier — then trace the import cycle with `madge --circular`."
    ],
    [
      "Fix a hidden barrel cycle",
      "`auth/client.ts` does `import { TOKEN_KEY } from './index'` where `index.ts` re-exports both `client.ts` and `constants.ts`. One-line fix?",
      "Bypass the barrel.",
      "Change to `import { TOKEN_KEY } from './constants'`."
    ],
    [
      "Why did `export function` survive where `export const` crashed?",
      "In a cycle, why does `export function helper() {}` often avoid TDZ while `export const helper = () => {}` crashes?",
      "Think creation phase hoisting.",
      "`function` declarations hoist and initialise during the linking phase; `const` stays in the TDZ until its line executes."
    ]
  ],
  myths: [
    ["Circular `import` statements are always a syntax error in ES modules.", "ESM allows cycles via live bindings — they only crash when code reads an uninitialised TDZ binding synchronously."],
    ["If a bundle passes unit tests, no circular TDZ bug exists.", "Unit tests often enter from a different module, hiding the latent cycle until prod chunking flips order."],
    ["`class` exports hoist like `function` exports inside cycles.", "`class` stays in the TDZ — `class Sub extends Base` crashes inside cycles."],
    ["Barrel `index.ts` files are purely cosmetic.", "They are the #1 accidental generator of hidden circular dependencies in TypeScript apps."],
    ["`import type { Foo }` causes runtime circular dependencies.", "Type-only imports are completely erased during compilation (zero runtime edge)."]
  ],
  mistakes: [
    "Searching source code for minified identifier `'Fe'` instead of decoding the source map.",
    "Fixing a cycle by reordering imports instead of breaking the cycle structurally.",
    "Ignoring Rollup's `Circular dependency` warnings in CI.",
    "Importing sibling files through a shared folder `index.ts` barrel."
  ],
  say: "ES modules allow circular imports by linking live bindings before running code, so a cycle crashes only when module B synchronously reads a const, let or class export from module A while A is paused waiting for B — hitting the TDZ with 'Cannot access X before initialization'. It shows up only in production when Rollup chunking flips which module evaluates first compared to dev or unit tests, and barrel index.ts files are the most common hidden cause. I decode the minified identifier with source maps, inspect the graph with madge, extract a leaf module (or use import type for type-only links) to form a clean DAG, and enforce zero cycles in CI.",
  follow: [
    "I also defer runtime lookups into functions instead of top-level constants where needed, keep in mind that class extends hits TDZ in cycles, and limit barrel files strictly to public package entrypoints rather than internal app folders.",
    ["Why do barrel `index.ts` files cause TDZ crashes?", "File A imports one helper via `./index.ts`, which re-exports file B, which imports A — creating an accidental cycle."],
    ["How do you prevent cycles from returning?", "Run `madge --circular`, `dependency-cruiser`, or ESLint `import/no-cycle` as a required CI check."],
    ["Does `import type` create a runtime cycle?", "No — TypeScript erases type-only imports completely."],
    ["What is the cleanest permanent fix for `A <-> B`?", "Extract the shared dependency into a leaf module `C` imported by both `A` and `B`."]
  ],
  check: [
    ["Why can an ESM cycle pass in dev and crash in production?", "Chunking changes which module evaluates first, exposing a top-level read of a TDZ binding."],
    ["What should you do FIRST on `Cannot access 'Fe' before initialization`?", "Decode `'Fe'` and its stack frame through the production source map."]
  ],
  quiz: [
    ["Which export form hoists safely during linking: `function` or `const` arrow?", "`export function`."],
    ["Does `export class Foo {}` sit in the TDZ?", "Yes."],
    ["What CLI tool finds circular dependencies in `src/`?", "`madge --circular` (or `dependency-cruiser`)."],
    ["What import syntax guarantees zero runtime dependency in TypeScript?", "`import type { ... }`."]
  ],
  keys: [
    "Cycles crash when `B` reads `A`'s `const`/`let`/`class` at top level while `A` is paused (TDZ).",
    "Prod chunking flips evaluation order, exposing cycles hidden in dev/tests.",
    "Decode minified `'Fe'` via source maps; ban internal barrel `index.ts` files.",
    "Fix structurally with a **leaf module**, `import type`, and CI cycle checks (`madge`)."
  ],
  moreKeys: [
    "Remember `class extends` hits TDZ in cycles.",
    "A DAG (zero cycles) works identically in every evaluation order."
  ],
  rule: "Never rely on lucky import order — break every cycle into a DAG and enforce it in CI.",
  portal: {
    good: [
      "Cycles crash in prod when chunking flips evaluation order and `B` reads `A`'s TDZ `const`/`let`/`class` at top level.",
      "Decode minified names via source maps, bypass barrel `index.ts`, extract a leaf module, enforce `madge --circular` in CI."
    ],
    code: {
      lang: "bash",
      tags: ["javascript", "esm", "bundlers", "tdz"],
      src: "npx madge --circular --extensions ts,tsx,js src/"
    }
  }
});
