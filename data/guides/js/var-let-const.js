registerGuide("var-let-const", {
  id: "var-let-const",
  track: "js",
  order: 1,
  level: "Easy",
  title: "var, let and const: scope, hoisting and the temporal dead zone",
  concepts: ["javascript", "scope", "hoisting", "tdz"],
  goal: "You will be able to explain exactly how `var`, `let` and `const` differ on scope, hoisting, redeclaration and the temporal dead zone (TDZ) — and predict tricky snippet outputs without guessing. The running example is a greeting function and a loop of buttons.",
  expects: "This is one of the most common JS warm-ups. Hiring teams want more than 'use `const`'. They check whether you know **function vs block scope**, understand that `let`/`const` *are* hoisted into the TDZ (not 'not hoisted'), can explain the classic `for (var i = 0; ...)` bug, and know `const` prevents reassignment rather than mutation.",
  ask: [
    "How do `var`, `let` and `const` differ in scope and reassignment?",
    "Are `let` and `const` hoisted, and what is the temporal dead zone (TDZ)?",
    "Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3 3 3`?",
    "Does `const` make an object or array immutable?"
  ],
  words: [
    ["Binding", "The named link connecting a variable name (like `count`) to a value or object reference."],
    ["Scope", "The region of code where a variable can be seen and used."],
    ["Global scope", "Top-level scope visible everywhere (and `var` there attaches to `window` in non-module scripts!)."],
    ["Function scope", "Everything inside a `function { ... }` body — ignores `if` and `for` braces (`var`)."],
    ["Block scope", "Everything inside any pair of `{ ... }` braces — `if`, `for`, `try` or standalone blocks (`let`, `const`)."],
    ["Hoisting", "JavaScript scanning a scope and registering its declarations *before* running the first line inside it."],
    ["Temporal dead zone (TDZ)", "The time from entering a block until a `let`/`const` declaration line runs; touching it throws `ReferenceError`."],
    ["Shadowing", "Declaring a variable in an inner scope with the exact same name as one in an outer scope."],
    ["Reassignment", "Pointing a variable name at a brand-new value (`x = 2`)."],
    ["Mutation", "Changing a property inside an existing object or array (`obj.a = 2`) without reassigning the variable."],
    ["Redeclaration", "Writing `var x = 1; var x = 2;` in the same scope (allowed for `var`, SyntaxError for `let`/`const`)."],
    ["Lexical environment", "The hidden internal record JS creates for each scope to store its variable bindings."]
  ],
  like: [
    "Notice boards in different rooms of a school",
    "Think of each `{ ... }` block as a room inside a building.",
    [
      ["`var`", "is pinning a sticky note on the **hallway board** for the whole floor (function) — an `if` room cannot hide it."],
      ["`let` and `const`", "keep the note strictly inside the **exact room (`{ ... }`)** where you wrote it."],
      ["Hoisting", "is the caretaker writing *every* student's name on the attendance sheet before class starts."],
      ["TDZ", "is calling a `let`/`const` student's name before they sit down at their desk — JS says 'Wait! Not initialised yet' (`ReferenceError`) instead of guessing `undefined`."],
      ["`const`", "glues the nametag to one locker; you cannot move the tag to another locker, yet you can still swap the books *inside* it."]
    ]
  ],
  flow: [
    "Enter function or block",
    "Engine registers all names (hoisting)",
    "`var` starts as `undefined`; `let`/`const` sit in TDZ",
    "Code runs line by line until declaration",
    "Bindings initialise; access succeeds"
  ],
  who: ["scope created", "creation phase", "TDZ guard", "execution phase", "safe read"],
  read: "All three keywords are hoisted — the difference is **what happens before their line runs**: `var` returns `undefined`, while `let`/`const` throw a `ReferenceError`.",
  explain: [
    "Before JavaScript runs the first statement inside a function or block, it runs a quick **creation pass** to register every declared name in that scope. That is hoisting.",
    "`var` is function-scoped, silently initialised to `undefined`, allows redeclaration, and leaks out of `if`/`for` blocks (even onto `window` at top level in classic scripts). Those loose rules hid bugs for two decades.",
    "`let` and `const` fixed every one of those traps: both are **block-scoped**, forbid redeclaration in the same scope, stay uninitialised inside the **TDZ** until their declaration line executes (failing loud with `ReferenceError`), and give each `for` loop iteration its own fresh binding."
  ],
  steps: [
    [
      "Compare scope boundaries",
      "`var` escapes `if`, `for` and `while` blocks into the enclosing function. `let` and `const` stay locked strictly inside `{ ... }`.",
      "Block scoping keeps temporary helper variables from leaking across a whole function and colliding."
    ],
    [
      "Compare hoisting behaviour accurately",
      "Function declarations hoist with their entire body. `var` hoists and starts as `undefined`. `let` and `const` **do hoist** too, yet remain uninitialised in the TDZ.",
      "How can you *prove* `let` is hoisted? If an outer `let x = 1` exists and an inner block logs `x` before its own `let x = 2`, it throws `ReferenceError` instead of logging `1`!"
    ],
    [
      "Watch the temporal dead zone (TDZ)",
      "The TDZ is measured in *time* (execution order), not just line position — a function declared *above* `let x = 10` can read `x` safely as long as it is *called after* `let x = 10` runs.",
      "Calling it *before* the line throws `ReferenceError: Cannot access 'x' before initialization`."
    ],
    [
      "Fix the classic `for` loop + `setTimeout` bug",
      "With `var i`, all three timer callbacks share **one** `i` that ends at `3` (`3 3 3`). Switching `var` to `let` creates a fresh `i` binding per iteration (`0 1 2`).",
      "This single interview snippet separates candidates who know scope mechanics from those who guess."
    ],
    [
      "Separate `const` reassignment from mutation",
      "`const user = { name: 'Sam' };` stops `user = {}`, yet allows `user.name = 'Ava'`.",
      "Use `Object.freeze(obj)` for shallow immutability (or copy with spread) when you actually want read-only data."
    ],
    [
      "Choose `const` → `let` → never `var`",
      "Default to `const`. Switch to `let` only when you reassign the binding (counters, loop indexes). Ban `var` in ESLint (`no-var`).",
      "Makes mutability intent obvious at a glance during code reviews."
    ]
  ],
  detail: {
    gives: "Using `const` and `let` gives you predictable block scoping, early loud errors via the TDZ, fresh bindings per loop iteration and zero accidental redeclarations.",
    not: "`const` does **not** freeze object properties or array items, and does not prevent nested mutation.",
    cards: {
      2: {
        rows: [
          ["function f() {}", "Hoisted + body", "Callable anywhere in its scope."],
          ["var a = 1", "Hoisted → undefined", "Readable early as `undefined` (silent bug!)."],
          ["let / const b = 1", "Hoisted → TDZ", "Throws `ReferenceError` until declaration line runs."]
        ],
        read: "Notice all three are registered during the creation pass — `let`/`const` just guard against reading too early."
      }
    },
    code: {
      2: {
        lang: "javascript",
        src: "let x = 'outer';\n{\n  // Proof let IS hoisted: inner `x` shadows outer `x` right from `{`!\n  // console.log(x); // ReferenceError: Cannot access 'x' before initialization\n  let x = 'inner';\n  console.log(x);\n}"
      }
    }
  },
  tables: [
    {
      at: 1,
      title: "`var` vs `let` vs `const` complete comparison",
      head: ["Property", "`var`", "`let`", "`const`"],
      rows: [
        ["Scope", "Function (or global)", "Block `{ ... }`", "Block `{ ... }`"],
        ["Hoisted?", "Yes (init `undefined`)", "Yes (TDZ until line runs)", "Yes (TDZ until line runs)"],
        ["Redeclare in same scope?", "Yes (dangerous)", "No (`SyntaxError`)", "No (`SyntaxError`)"],
        ["Reassign?", "Yes", "Yes", "No (`TypeError`)"],
        ["Must initialise immediately?", "No", "No", "**Yes** (`SyntaxError`)"],
        ["Global script creates `window.x`?", "**Yes**", "No", "No"],
        ["Per-iteration loop binding?", "No (shared!)", "**Yes**", "Yes (in `for..of`/`for..in`)"]
      ],
      note: "In ES modules (`type=\"module\"`), even top-level `var` stays scoped to the module rather than polluting `window`."
    }
  ],
  more: {
    2: {
      how: "Run this proof of `let` hoisting in Node or Console.",
      lang: "js",
      code: "const x = 'outer';\ntry { { console.log(x); let x = 'inner'; } } catch (e) { console.log(e.name + ':', e.message); }",
      out: "ReferenceError: Cannot access 'x' before initialization",
      see: "If `let x` were not hoisted, this would have printed `'outer'`!"
    },
    4: {
      how: "Compare `var` vs `let` with timers directly in Console.",
      lang: "js",
      code: "for (var a = 0; a < 3; a++) setTimeout(() => console.log('var:', a), 0);\nfor (let b = 0; b < 3; b++) setTimeout(() => console.log('let:', b), 0);",
      see: "`var` prints `3, 3, 3`; `let` prints `0, 1, 2`."
    },
    5: {
      trade: "Calling `Object.freeze()` stops *top-level* mutations (throwing in strict mode), though nested objects inside remain mutable unless deep-frozen."
    }
  },
  staff: [
    "Knowing `let`/`const` are hoisted into the TDZ explains a famous **production bundler bug**: circular ES module imports (`a.js` imports `b.js` which imports `a.js`) throw `'Cannot access X before initialization'` when one module reads a `const` export before the other module finishes evaluating.",
    "Remember TDZ is **temporal**, not lexical line order: functions referencing a `const` declared below them work *if invoked after* initialisation — and fail if called synchronously during module load.",
    "In strict mode (and ES modules, which are always strict), accidental undeclared assignments (`x = 5`) throw a `ReferenceError` instead of silently creating a global variable on `window`.",
    "Enforce `no-var` and `prefer-const` in ESLint so teams spend zero review cycles talking about declarations."
  ],
  deeper: {
    titles: [
      "TDZ explains ESM circular-import crashes",
      "Temporal means execution time, not line",
      "Strict mode prevents accidental globals",
      "Enforce with ESLint automatically"
    ],
    next: ["let-var", "closures", "event-loop"]
  },
  practice: {
    title: "How to spot scope bugs instantly",
    after: 1,
    points: [
      ["Watch function expressions", "`const fn = () => {}` is in the TDZ before its line; `function fn() {}` is hoisted with its body."],
      ["Keep scopes tight", "Declare variables right where they are first used — no top-of-function `var` lists from 2005."],
      ["Watch `default` switch cases", "Wrap `case` blocks in `{ ... }` if two cases both declare `const result = ...` — a `switch` shares one block scope!"]
    ]
  },
  senior: {
    layers: {
      title: "Scope, hoisting & TDZ failures",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Loop callbacks all print final number", "Shared `var i` across iterations", "Use `let i` (creates per-iteration binding)"],
        ["`Cannot access X before initialization`", "Read `let`/`const` or circular ESM export in TDZ", "Reorder init or break circular import"],
        ["`SyntaxError: Identifier already declared`", "Two `const` in same `switch` block", "Wrap each `case` body in `{ ... }`"],
        ["`TypeError: Assignment to constant`", "Reassigned `const` binding", "Change to `let` only if reassignment is intended"],
        ["Library collides with `window.name`", "Top-level `var` in classic non-module script", "Use ES modules (`type=\"module\"`) + `const`/`let`"]
      ],
      note: "The `switch` block trap catches even experienced devs: all `case` labels share **one** `{ ... }` block unless you add braces."
    },
    groups: [
      [
        "Switch-case block gotcha",
        [
          ["Always brace `case` with `const`/`let`", "`case 'a': { const v = 1; break; }` isolates `v` cleanly from `case 'b'`."]
        ]
      ]
    ],
    measure: [
      "**ESLint rules:** `no-var: 'error'`, `prefer-const: 'error'`, `no-shadow: 'warn'`.",
      "**Circular dep check:** tools like `madge` / bundler warnings catch TDZ-causing ESM cycles before runtime."
    ],
    code: {
      lang: "js",
      src: "// TDZ is temporal: reading `msg` inside `say` works when called AFTER declaration\nconst say = () => msg;\nconst msg = 'ready';\nconsole.log(say());",
      see: "`ready` — `say` is defined above `msg`, yet executes after `msg` has been initialised."
    },
    add: "Senior engineers go beyond 'prefer const': they prove `let`/`const` hoist via shadowing + TDZ, explain temporal vs textual order, connect TDZ crashes to circular ES module imports, and flag the shared `switch`-statement block trap."
  },
  sources: [
    ["MDN: `let` (and Temporal Dead Zone)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let"],
    ["MDN: `const`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const"],
    ["MDN: Hoisting", "https://developer.mozilla.org/en-US/docs/Glossary/Hoisting"]
  ],
  code: `// 1. Block scope vs function scope
if (true) {
  var leaked = 'visible outside if';
  let trapped = 'only inside if';
}
console.log(leaked);
// console.log(trapped); // ReferenceError

// 2. Classic loop binding difference
const varResults = [];
for (var i = 0; i < 3; i++) varResults.push(() => i);
const letResults = [];
for (let j = 0; j < 3; j++) letResults.push(() => j);

console.log('var:', varResults.map(fn => fn()));
console.log('let:', letResults.map(fn => fn()));`,
  walk: [
    "`var leaked` escapes the `if` block into the enclosing scope; `let trapped` stays locked inside `{ ... }`.",
    "All three closures pushed in the `var i` loop share the **single** `i` binding, returning `[3, 3, 3]` once the loop finishes.",
    "Each iteration of the `let j` loop creates a **new** `j` binding, so the closures return `[0, 1, 2]`."
  ],
  blocks: {
    main: ["javascript", "block scope vs function scope + loop closures"],
    intro: "Run the main comparison first, then verify the proof of `let` hoisting and `const` object mutation.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "hoisted function declaration vs const arrow expression",
        src: "console.log(decl());\nfunction decl() { return 'works above definition'; }\n\n// console.log(expr()); // ReferenceError (TDZ!)\nconst expr = () => 'only works after this line';\nconsole.log(expr());",
        out: "works above definition\nonly works after this line",
        notes: [
          "Function declarations hoist with their body; `const` function expressions obey the TDZ just like any `const`."
        ]
      },
      {
        lang: "javascript",
        title: "const protects the binding, not object properties",
        src: "const cart = ['tea'];\ncart.push('cake');\nconsole.log(cart);\n// cart = ['soup']; // TypeError",
        out: "[ 'tea', 'cake' ]",
        notes: [
          "`cart` still points to the same array in memory; `Object.freeze` stops top-level property edits."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kw", label: "Keyword", options: ["var", "let", "const"] },
      { id: "ctx", label: "Read where?", options: ["Before declaration line", "Outside `if { ... }` block", "Reassign later", "Mutate object property"] }
    ],
    run: v => {
      const m = {
        var: {
          "Before declaration line": "Returns <b><code>undefined</code></b> (hoisted and silently initialised).",
          "Outside `if { ... }` block": "<b>Works (leaks!)</b> — <code>var</code> is function-scoped, ignoring <code>if</code> braces.",
          "Reassign later": "<b>Allowed</b> (and even redeclaring <code>var x</code> again is allowed).",
          "Mutate object property": "<b>Allowed.</b>"
        },
        let: {
          "Before declaration line": "<b><code>ReferenceError</code></b> (Temporal Dead Zone!).",
          "Outside `if { ... }` block": "<b><code>ReferenceError</code></b> — <code>let</code> is block-scoped.",
          "Reassign later": "<b>Allowed</b> (redeclaration in same scope is a <code>SyntaxError</code>).",
          "Mutate object property": "<b>Allowed.</b>"
        },
        const: {
          "Before declaration line": "<b><code>ReferenceError</code></b> (Temporal Dead Zone!).",
          "Outside `if { ... }` block": "<b><code>ReferenceError</code></b> — <code>const</code> is block-scoped.",
          "Reassign later": "<b><code>TypeError</code></b> — binding cannot be reassigned.",
          "Mutate object property": "<b>Allowed!</b> <code>const</code> locks the reference, not the object's contents."
        }
      };
      return m[v.kw][v.ctx];
    }
  },
  exercises: [
    [
      "Predict the output",
      "What happens when you run `const x = 1; { console.log(x); const x = 2; }`?",
      "Is the inner `const x` hoisted inside `{ ... }`?",
      "It throws **`ReferenceError: Cannot access 'x' before initialization`** — because the inner `const x` shadows the outer one right from the opening `{` and sits in the TDZ!"
    ],
    [
      "Fix a switch-case SyntaxError",
      "Why does `switch (k) { case 1: const msg = 'a'; break; case 2: const msg = 'b'; break; }` fail to parse?",
      "How many blocks does a `switch` body have?",
      "All `case` clauses share **one** block scope. Fix by wrapping each case in `{ ... }`: `case 1: { const msg = 'a'; break; }`."
    ],
    [
      "Fix the loop output",
      "Change `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` to print `0 1 2`.",
      "One keyword change gives each iteration its own binding.",
      "Replace `var` with `let`."
    ]
  ],
  myths: [
    ["`let` and `const` are NOT hoisted.", "They *are* hoisted into their block scope; they simply stay uninitialised inside the TDZ until their line runs."],
    ["`const` makes arrays and objects read-only/immutable.", "`const` only prevents reassigning the variable name — properties and array elements can still mutate."],
    ["TDZ means 'cannot appear above the line in the file'.", "It means *before the declaration executes* in time. A function defined above can read it safely if called later."],
    ["Function expressions (`const f = () => {}`) hoist like `function f() {}`.", "Only `function` declarations hoist their body; `const` expressions hit the TDZ."],
    ["`for (var i ...)` works fine for async callbacks inside loops.", "All callbacks close over the same `i` and see its final value (`3`). Use `let i`."],
    ["`switch` cases each have their own block scope.", "All cases share one block — wrap cases in `{ ... }` if declaring duplicate `const`/`let` names."]
  ],
  mistakes: [
    "Claiming `let`/`const` aren't hoisted in interviews (instead of explaining TDZ).",
    "Assuming `const obj = {}` freezes `obj`'s properties.",
    "Declaring `let`/`const` in two `switch` cases without braces.",
    "Leaving `var` inside new code or loop headers."
  ],
  say: "var is function-scoped, hoisted and initialised to undefined, allows redeclaration, and shares one binding across loop iterations. let and const are block-scoped, forbid redeclaration, and create a fresh binding per loop iteration. Both let and const are still hoisted, but sit in the temporal dead zone until their line executes, throwing a ReferenceError if read early. const prevents reassignment of the binding, not mutation of an object's properties, so I default to const, use let when reassigning, and avoid var.",
  follow: [
    "That TDZ behavior also explains a classic production bug: circular ES module imports throwing 'Cannot access X before initialization' when one file reads another's const export before it finishes evaluating. I enforce no-var and prefer-const in ESLint and wrap switch cases in braces whenever declaring local constants.",
    ["How do you prove `let` is hoisted?", "Declare `const x = 1` outside a block, then inside `{ console.log(x); let x = 2; }` — it throws a `ReferenceError` instead of logging `1`, proving the inner `x` already exists in the block's TDZ."],
    ["Why does `for (let i = 0; i < 3; i++)` fix `setTimeout`?", "The spec creates a fresh lexical binding for `i` on every iteration, so each callback closes over its own number."],
    ["How do you make a `const` object truly read-only?", "`Object.freeze(obj)` prevents top-level changes (or deep-freeze recursively for nested objects)."],
    ["What is the `switch` block trap?", "All `case` branches share one block scope, so declaring `const x` in two cases causes a `SyntaxError` unless wrapped in `{ ... }`."]
  ],
  check: [
    ["What error does reading a `let` or `const` inside the TDZ throw?", "`ReferenceError` (specifically 'Cannot access X before initialization')."],
    ["Why does `const a = [1]; a.push(2);` succeed?", "`const` locks the binding reference, not the array's internal elements."]
  ],
  quiz: [
    ["Does `var` respect `if { ... }` block boundaries?", "No — `var` is function-scoped (or global in non-module scripts)."],
    ["What does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print?", "`3`, `3`, `3`."],
    ["Are `const` arrow functions callable before their declaration line?", "No — they obey the TDZ like any `const`."],
    ["In classic non-module browser scripts, what happens to top-level `var x = 1`?", "It becomes a property on the global `window` object (`window.x === 1`)."]
  ],
  keys: [
    "`var` = function scope, hoisted as `undefined`, leaks out of `if`/`for`.",
    "`let`/`const` = block scope, hoisted into TDZ (`ReferenceError` if read early).",
    "`for (let i ...)` creates a fresh binding per iteration; `var` shares one.",
    "`const` prevents reassignment, NOT object/array mutation."
  ],
  moreKeys: [
    "TDZ is temporal (execution order), explaining circular ESM import crashes.",
    "Wrap `switch` cases in `{ ... }` when declaring `const`/`let` inside them."
  ],
  rule: "Default to `const`, use `let` only when reassigning, and remember `let`/`const` *are* hoisted — into the TDZ.",
  portal: {
    good: [
      "`var` is function-scoped and initialised to `undefined` on hoist; `let` and `const` are block-scoped and stay in the TDZ.",
      "`for (var i ...)` shares one binding (`3 3 3`); `for (let i ...)` creates one per iteration (`0 1 2`).",
      "`const` blocks reassignment, not mutating object properties or array items.",
      "TDZ is temporal (runtime order) and explains circular ESM initialization errors."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "scope", "hoisting", "tdz"],
      src: "const varFns = [], letFns = [];\nfor (var i = 0; i < 3; i++) varFns.push(() => i);\nfor (let j = 0; j < 3; j++) letFns.push(() => j);\nconsole.log('var:', varFns.map(f => f())); // [3, 3, 3]\nconsole.log('let:', letFns.map(f => f())); // [0, 1, 2]"
    }
  }
});
