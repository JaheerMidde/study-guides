registerGuide("js-basics", {
  id: "js-basics",
  track: "web",
  order: 7,
  level: "Easy",
  title: "JavaScript basics: values, variables, conditions, loops and functions",
  concepts: ["javascript", "variables", "functions", "equality"],
  goal: "You will be able to pick between `const`, `let` and `var`, predict truthy/falsy and `==` vs `===` without guessing, choose `??` over `||`, loop safely, and write clean pure functions with early returns. The running example is a cinema ticket calculator.",
  expects: "Interviewers use these fundamentals to check whether you genuinely understand JavaScript's quirks rather than hoping a linter saves you. Expect quick checks on falsy values, `0 ?? 'fallback'`, `let` vs `const`, arrow functions, and why `0.1 + 0.2 !== 0.3`.",
  ask: [
    "Which values are falsy in JavaScript?",
    "What is the difference between `==` and `===`, and between `||` and `??`?",
    "How do `let`, `const` and `var` differ?",
    "How do arrow functions differ from regular functions?"
  ],
  words: [
    ["Value", "A piece of data your program works with, such as `42`, `'hello'` or `true`."],
    ["Primitive", "An unchangeable single value: `string`, `number`, `boolean`, `null`, `undefined`, `bigint` or `symbol`."],
    ["Object", "A collection of named values (including plain objects, arrays and functions) passed by reference."],
    ["Variable", "A named binding pointing to a value, created with `const`, `let` or `var`."],
    ["Scope", "The region of code where a variable exists and can be read."],
    ["Hoisting", "JavaScript registering declarations before executing code inside a scope."],
    ["Temporal dead zone (TDZ)", "The gap between entering a block and a `let`/`const` declaration line, where reading it throws a `ReferenceError`."],
    ["Type coercion", "JavaScript silently converting a value from one type to another (e.g. `'5'` to `5`)."],
    ["Truthy and falsy", "How non-boolean values behave inside an `if (...)` condition."],
    ["Nullish", "Only `null` or `undefined` — *not* `0`, `''` or `false`."],
    ["Loop", "A structure (`for`, `for...of`, `while`) that repeats work across values."],
    ["Function", "A reusable block of code taking inputs (parameters) and returning an output (or `undefined`)."],
    ["Parameter vs argument", "Parameters are the names in the function definition; arguments are the actual values passed when calling it."],
    ["Pure function", "A function whose output depends only on its inputs and that changes nothing outside itself."],
    ["Floating-point number", "Binary decimal representation (`IEEE 754`) where fractions like `0.1` cannot be stored exactly."]
  ],
  like: [
    "Labels on boxes in a ticket booth",
    "Think of variables as labelled clips attached to boxes holding ticket prices and customer ages.",
    [
      ["`const`", "is a clip glued onto one box — you cannot move the clip to another box (though you can still change items *inside* an object box)."],
      ["`let`", "is a reusable clip you can unclip and move to a different box inside the same room (block)."],
      ["`===`", "checks both the label type *and* the exact contents. `==` tries to guess what you meant first."],
      ["`??`", "replaces only an empty tray (`null`/`undefined`). `||` throws away `0` tickets or an empty `''` message too."],
      ["Early `return`", "is checking for a free child ticket right at the window instead of nesting five hallways of `if / else`."]
    ]
  ],
  flow: [
    "Declare with `const` (or `let`)",
    "Compare strictly with `===`",
    "Fallback carefully with `??`",
    "Walk values with `for...of`",
    "Compute with pure functions"
  ],
  who: ["safe bindings", "no coercion", "preserve `0`/`''`", "clean loops", "predictable logic"],
  read: "These five habits prevent almost every beginner JavaScript bug before you ever reach frameworks like React.",
  explain: [
    "Every value in JavaScript is either a **primitive** (`string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol`) or an **object**. Watch out for one famous quirk: `typeof null === 'object'` is a bug from 1995 kept for backwards compatibility.",
    "Default to `const` for every binding, switch to `let` only when you genuinely reassign the name, and avoid `var` because its function scoping and silent `undefined` hoisting create subtle bugs in loops and blocks.",
    "Keep core business logic in small pure functions using early returns and strict equality (`===`). Save `??` for defaults whenever `0`, `false` or `''` are valid answers."
  ],
  steps: [
    [
      "Pick `const` first, `let` second, never `var`",
      "`const` prevents reassigning the binding; `let` allows reassignment inside its `{ ... }` block. `var` leaks out of `if` and `for` blocks to the whole function.",
      "Using `const` by default signals intent to readers and lets JS catch accidental reassignments immediately. Remember `const` locks the *binding*, not the properties inside an object or array."
    ],
    [
      "Memorise the exact 8 falsy values",
      "Only `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN` are falsy. Everything else — including `[]`, `{}`, `'0'` and `'false'` — is truthy.",
      "If you write `if (items)` on an empty array `[]`, it is **true**! Check `items.length > 0` instead."
    ],
    [
      "Always compare with `===` (and `Object.is` for `NaN`)",
      "`===` checks type and value with zero conversion. `==` coerces types using tricky rules (`'' == 0` is `true`, `'\\t\\n' == 0` is `true`).",
      "Strict equality eliminates silent surprises. For checking `NaN`, use `Number.isNaN(x)` because `NaN === NaN` is always `false`."
    ],
    [
      "Choose `??` over `||` for defaults",
      "Use nullish coalescing (`??`) when `0`, `false` or `''` are legitimate values — it falls back only for `null` and `undefined`.",
      "A ticket price of `0` pennies means a free child ticket. Writing `price || 1000` wrongly charges them 1000! `price ?? 1000` preserves `0`.",
      [
        ["0 || 1000", "1000 (bug)", "0 is falsy"],
        ["0 ?? 1000", "0 (right)", "0 is not nullish"],
        ["null ?? 1000", "1000", "null triggers fallback"]
      ]
    ],
    [
      "Watch floating-point maths",
      "JavaScript numbers are 64-bit binary floats, so `0.1 + 0.2` produces `0.30000000000000004`.",
      "Never store money as decimal pounds/dollars. Store whole pennies/cents (`600` instead of `6.00`) or use a dedicated decimal library."
    ],
    [
      "Pick the right loop for the job",
      "Use `for...of` to walk values of an array or string, `for (let i = 0; i < arr.length; i++)` when you need the index, and `for...in` only for object keys (or prefer `Object.keys(obj)`).",
      "`for...in` yields string keys and walks inherited enumerable properties too, making it risky for arrays."
    ],
    [
      "Know regular vs arrow functions",
      "Both take parameters and return values (`undefined` if no `return`). Arrow functions are shorter, inherit `this` from their surrounding lexical scope, cannot be called with `new`, and have no `arguments` object.",
      "Use arrows for short callbacks (`items.map(x => x * 2)`) and when you want `this` preserved; use regular functions or methods when you need dynamic `this` or a named declaration."
    ],
    [
      "Guard inputs and return early",
      "Check invalid conditions at the top of a function, throw or return immediately, and keep the main happy path flat without deep `if / else` nesting.",
      "Flat functions read top to bottom and make missing edge cases obvious in code reviews."
    ]
  ],
  detail: {
    gives: "Strict bindings, `===`, `??`, whole-unit integers and pure functions make JavaScript predictable and dramatically easier to test and debug.",
    not: "JavaScript does not check argument types at compile time — pass `'ten'` instead of `10` and you find out only at runtime (unless you use TypeScript or runtime guards).",
    cards: {
      1: {
        rows: [
          ["var", "Function-scoped", "Hoisted as `undefined`; leaks out of `if`/`for` blocks."],
          ["let", "Block-scoped", "Can reassign; throws ReferenceError in TDZ before declaration."],
          ["const", "Block-scoped", "Cannot reassign binding; object/array *contents* remain mutable."]
        ],
        read: "Default to `const`, use `let` only when reassigning, and avoid `var` in modern code."
      }
    },
    points: {
      8: [
        "Validate inputs at the top (`if (!Number.isInteger(age) || age < 0) throw new RangeError(...)`).",
        "Use default parameter destructuring (`{ member = false } = {}`) so calling `ticketPrice(12)` works with no options object.",
        "Keep I/O (`fetch`, DOM updates, `Date.now()`) outside your calculation helper so unit tests stay instant."
      ]
    }
  },
  tables: [
    {
      at: 2,
      title: "Falsy vs surprising truthy values",
      head: ["Value", "In `if (x)`", "Why it surprises beginners"],
      rows: [
        ["`false`, `0`, `-0`, `0n`", "Falsy", "Zero counts as falsy even when valid"],
        ["`''` (empty string)", "Falsy", "Blank input triggers fallback in `||`"],
        ["`null`, `undefined`, `NaN`", "Falsy", "Missing / failed number values"],
        ["`[]` (empty array)", "**Truthy**", "Check `arr.length`, not `if (arr)`"],
        ["`{}` (empty object)", "**Truthy**", "Check `Object.keys(obj).length`"],
        ["`'0'`, `'false'`", "**Truthy**", "Any non-empty string is truthy"]
      ],
      note: "Only **8 values** in the entire language are falsy. Everything else — literally every object and non-empty string — is truthy."
    },
    {
      at: 7,
      title: "Regular functions vs arrow functions",
      head: ["Feature", "Regular `function`", "Arrow `=>`"],
      rows: [
        ["`this` binding", "Set by *how it is called*", "Taken from *where it is written*"],
        ["Hoisting", "Declarations hoisted with body", "Follows `const`/`let` TDZ"],
        ["Implicit return", "No (needs `return`)", "Yes for single expression without `{}`"],
        ["`arguments` object", "Yes", "No (use rest `...args`)"],
        ["Usable with `new`", "Yes", "No (throws `TypeError`)"]
      ],
      note: "Remember: arrow functions have **no `this` of their own** — calling `.bind()` on an arrow function does nothing."
    }
  ],
  more: {
    3: {
      how: "Paste these equality checks in the browser Console and predict each result before pressing Enter.",
      lang: "js",
      code: "console.log('5' == 5, '5' === 5);\nconsole.log(null == undefined, null === undefined);\nconsole.log(NaN === NaN, Number.isNaN(NaN));",
      out: "true false\ntrue false\nfalse true",
      see: "`null == undefined` is the *one* loose-equality trick some developers intentionally use; everywhere else stick to `===`."
    },
    4: {
      trade: "Use `??` for numeric/boolean/string options where `0`, `false` or `''` matter; use `||` only when you truly want to reject all falsy values."
    },
    5: {
      trade: "Storing prices in whole pennies adds one formatting step (`£${(pence / 100).toFixed(2)}`) at the UI edge while guaranteeing exact arithmetic everywhere inside."
    }
  },
  staff: [
    "Agree formatting and lint rules once (ESLint `eqeqeq`, `prefer-const`, Prettier) and automate them in CI so code reviews focus on *logic and architecture*, not semicolons or `var`.",
    "Never store currency or exact quantities as IEEE 754 floats. Use integer minor units (pennies/cents) or a decimal library across APIs and UI state, and format only at display time.",
    "Design business logic as **pure core, thin shell**: pure calculations return deterministic outputs with zero DOM/network side effects, making them trivial to unit test and reuse across client and server.",
    "Flatten control flow with guard clauses and early returns. Deeply nested `if/else` pyramids hide missing branches and double the mental load during incident debugging."
  ],
  deeper: {
    titles: [
      "Automate style rules once",
      "Treat money as exact integers",
      "Pure core, thin side-effect shell",
      "Early returns reduce cognitive load"
    ],
    next: ["js-objects-arrays", "let-var", "event-loop"]
  },
  practice: {
    title: "How teams avoid everyday JS bugs",
    after: 2,
    points: [
      ["Turn on strict linting", "Enable `eqeqeq`, `no-var`, `prefer-const` and `no-implicit-coercion` so bad patterns never pass review."],
      ["Name booleans as questions", "Use `isMember`, `hasDiscount` or `canRefund` so conditions read like plain English."],
      ["Use default object parameters", "Write `({ member = false } = {})` instead of positional booleans like `ticketPrice(12, true)` that are unreadable at call sites."]
    ]
  },
  senior: {
    layers: {
      title: "Frequent JavaScript basics bugs",
      head: ["Bug", "What happens", "Fix"],
      rows: [
        ["`0 || defaultVal`", "Valid `0` replaced silently with default", "Use `??` instead of `||`"],
        ["`if (items)` on `[]`", "Runs branch even when array is empty", "Check `items.length > 0`"],
        ["`0.1 + 0.2 === 0.3`", "Evaluates to `false`", "Use integer minor units (pennies/cents)"],
        ["`for...in` on an array", "Yields string indexes + extra properties", "Use `for...of` or `.map`/`.forEach`"],
        ["`const` assumed immutable", "`user.name = 'x'` still mutates shared object", "Use `Object.freeze` or create a new copy"],
        ["`NaN === NaN`", "Always `false`; check fails silently", "Use `Number.isNaN(x)`"]
      ],
      note: "Most 'weird JS' outages come down to coercion, falsy `0`, float rounding or accidental shared mutation."
    },
    groups: [
      [
        "Clean function design",
        [
          ["Fail loud on bad invariants", "Throw a clear `RangeError` or `TypeError` instead of silently returning `NaN`."],
          ["Options object over boolean flags", "Prefer `{ member: true }` to mysterious trailing `true, false` arguments."]
        ]
      ],
      [
        "Safe numeric handling",
        [
          ["`Number.isFinite` and `Number.isInteger`", "They never coerce strings like global `isNaN('hello')` does."]
        ]
      ]
    ],
    measure: [
      "**Lint violations:** zero `var`, zero `==` (except deliberate `!= null` if allowed), zero unused vars.",
      "**Unit test coverage on pure helpers:** fast, deterministic edge cases (`0`, negative, `NaN`, missing options)."
    ],
    code: {
      lang: "js",
      src: "console.log('global isNaN(\"abc\"):', isNaN('abc'), '| Number.isNaN(\"abc\"):', Number.isNaN('abc'));",
      see: "`global isNaN(\"abc\"): true | Number.isNaN(\"abc\"): false` — always prefer `Number.isNaN`."
    },
    add: "Senior engineers explain *why* rules like `const`, `===`, `??`, integer pennies and pure functions exist — linking tiny syntax choices directly to fewer production bugs, faster reviews and simpler tests."
  },
  sources: [
    ["MDN: JavaScript basics", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting"],
    ["MDN: Expressions and operators (`==`, `===`, `??`)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators"],
    ["javascript.info: JavaScript Fundamentals", "https://javascript.info/first-steps"]
  ],
  code: `// Run with: node basics.js
function ticketPrice(age, { member = false } = {}) {
  if (!Number.isInteger(age) || age < 0) throw new RangeError('age must be 0 or more');
  if (age < 5) return 0;
  const base = age < 18 ? 600 : 1000;      // whole pennies, not 6.00
  return member ? base / 2 : base;
}

for (const age of [3, 12, 40]) {
  console.log(age, ticketPrice(age), ticketPrice(age, { member: true }));
}

console.log(0 || 'fallback');   // fallback, because 0 is falsy
console.log(0 ?? 'fallback');   // 0, because it is not null or undefined
console.log('5' == 5, '5' === 5); // true false
console.log(0.1 + 0.2);         // 0.30000000000000004`,
  walk: [
    "`{ member = false } = {}` safely accepts either `{ member: true }`, `{}` or no second argument at all.",
    "The top line guards invalid ages with an early `throw` so the calculation below never handles nonsense.",
    "`base` stores whole pennies (`600` / `1000`) to avoid binary floating-point rounding bugs.",
    "`for...of` walks the values `3`, `12` and `40` cleanly.",
    "The bottom `console.log` lines prove why `??`, `===` and integer money matter."
  ],
  blocks: {
    main: ["javascript", "ticket calculator + core JS quirks"],
    intro: "Run the main ticket example in Node or the Console, then verify two classic gotchas: `const` mutation and arrow `this`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "const locks the binding, not the contents",
        src: "const user = { name: 'Sam' };\nuser.name = 'Ava';   // allowed: mutating a property\nconsole.log(user);\n// user = { name: 'Bo' }; // TypeError: Assignment to constant variable",
        out: "{ name: 'Ava' }",
        notes: [
          "To prevent property edits too, use `Object.freeze(user)` (shallow) or treat objects as immutable by copying."
        ]
      },
      {
        lang: "javascript",
        title: "for...of vs for...in on an array",
        src: "const sizes = ['S', 'M', 'L'];\nconst vals = [];\nfor (const s of sizes) vals.push(s);\nconst keys = [];\nfor (const k in sizes) keys.push(k);\nconsole.log('for...of:', vals);\nconsole.log('for...in:', keys);",
        out: "for...of: [ 'S', 'M', 'L' ]\nfor...in: [ '0', '1', '2' ]",
        notes: [
          "`for...in` gives string keys (`'0'`, `'1'`, `'2'`), not values — reserve it for inspecting plain object keys."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "val", label: "Test a value", options: ["0", "'' (empty string)", "null", "undefined", "NaN", "false", "[] (empty array)", "{} (empty object)", "'0' (string zero)", "42"] }
    ],
    run: v => {
      const truthy = ["[] (empty array)", "{} (empty object)", "'0' (string zero)", "42"].includes(v.val);
      const nullish = ["null", "undefined"].includes(v.val);
      return `In <code>if (x)</code>: <b>${truthy ? "Truthy" : "Falsy"}</b><br>
        <code>x || 'fallback'</code> → <b>${truthy ? esc(v.val) : "'fallback'"}</b><br>
        <code>x ?? 'fallback'</code> → <b>${nullish ? "'fallback'" : esc(v.val)}</b>`;
    }
  },
  demos: [
    {
      title: "Ticket calculator playground",
      read: "Test valid and edge-case ages with `??` handling free tickets (`0` pennies).",
      controls: [
        { id: "age", label: "Age", min: 0, max: 80, value: 3 },
        { id: "member", label: "Member?", options: ["No", "Yes"] }
      ],
      run: v => {
        const base = v.age < 5 ? 0 : v.age < 18 ? 600 : 1000;
        const price = v.member === "Yes" ? base / 2 : base;
        return `Exact price: <b>£${(price / 100).toFixed(2)}</b> (${price} pennies)<br>
          With buggy <code>price || 1000</code>: <b>£${((price || 1000) / 100).toFixed(2)}</b><br>
          With safe <code>price ?? 1000</code>: <b>£${((price ?? 1000) / 100).toFixed(2)}</b>`;
      }
    }
  ],
  exercises: [
    [
      "Fix the free-shipping bug",
      "A checkout writes `const fee = userFee || 500;`. When a promo sets `userFee = 0`, customers still get charged `500`. What one-token change fixes it?",
      "Which operator only triggers on `null` and `undefined`?",
      "Change `||` to `??`: `const fee = userFee ?? 500;`."
    ],
    [
      "Predict truthiness",
      "What does `if ([]) console.log('ran')` do? And what about `if ('false') console.log('ran')`?",
      "Only the 8 exact falsy values skip the `if` branch.",
      "Both print `'ran'`! Empty arrays and any non-empty string are truthy."
    ],
    [
      "Add an early return",
      "Simplify `function greet(name) { if (name) { return 'Hi ' + name; } else { return 'Hi guest'; } }`.",
      "Handle the missing case first and drop the `else`.",
      "`function greet(name) { if (!name) return 'Hi guest'; return 'Hi ' + name; }` (or default parameter `name = 'guest'`)."
    ]
  ],
  myths: [
    ["`const` makes an object completely immutable.", "`const` only prevents reassigning the variable name; you can still edit properties inside the object or push into an array."],
    ["An empty array `[]` or object `{}` is falsy.", "Both are objects, and **every** object is truthy — check `.length` instead."],
    ["`0.1 + 0.2 === 0.3` in JavaScript.", "In IEEE 754 binary floats it equals `0.30000000000000004`."],
    ["`||` and `??` are interchangeable for defaults.", "`||` overwrites `0`, `''` and `false`; `??` only replaces `null` and `undefined`."],
    ["`typeof null` returns `'null'`.", "It returns `'object'` due to a legacy quirk from JavaScript's earliest version."],
    ["Arrow functions can replace every regular function.", "Arrow functions lack their own `this`, `arguments` and `new` constructor support."]
  ],
  mistakes: [
    "Using `==` instead of `===`, inviting silent type coercion.",
    "Checking `NaN` with `x === NaN` (always `false`) instead of `Number.isNaN(x)`.",
    "Using `for...in` to iterate over an array instead of `for...of`.",
    "Storing money as decimal floats instead of integer minor units."
  ],
  say: "JavaScript values are either primitives — string, number, boolean, null, undefined, bigint and symbol — or objects. I default to const, use let only when reassigning, and avoid var. I compare with triple-equals to avoid coercion, remember the eight falsy values — noting empty arrays and objects are truthy — and use nullish coalescing instead of double-pipe when zero or empty string are valid. For loops I use for-of for values, and remember arrow functions capture this lexically.",
  follow: [
    "To keep code reliable across a team, I let linters enforce rules like eqeqeq and prefer-const so reviews focus on behaviour. I store money as whole minor units to avoid floating-point rounding bugs like 0.1 + 0.2, structure business logic as small pure functions with guard clauses and early returns, and isolate side effects at the edges.",
    ["What are the 8 falsy values?", "`false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN`."],
    ["Why does `const arr = [1]; arr.push(2)` work?", "`const` locks the variable's *reference*, not the object inside memory."],
    ["Why is `Number.isNaN` safer than global `isNaN`?", "Global `isNaN('abc')` coerces `'abc'` to `NaN` and returns `true`; `Number.isNaN('abc')` correctly returns `false`."],
    ["When would you deliberately avoid an arrow function?", "Object methods needing dynamic `this`, constructors called with `new`, or functions needing `arguments`."]
  ],
  check: [
    ["What does `0 ?? 'fallback'` evaluate to?", "`0` — because `0` is neither `null` nor `undefined`."],
    ["What does `typeof null` return?", "`'object'` (a historical quirk — check `x === null` directly)."]
  ],
  quiz: [
    ["Is `[]` truthy or falsy?", "Truthy — check `arr.length` instead."],
    ["Which loop gives values of an array: `for...of` or `for...in`?", "`for...of`. (`for...in` walks keys as strings.)"],
    ["Why should prices be stored as `600` (pennies) instead of `6.00`?", "Binary floating-point arithmetic introduces rounding errors like `0.1 + 0.2 === 0.30000000000000004`."],
    ["What is the temporal dead zone (TDZ)?", "The region inside a block before a `let` or `const` declaration executes, where accessing it throws a `ReferenceError`."]
  ],
  keys: [
    "Default to `const`, use `let` when reassigning, avoid `var`.",
    "Only 8 values are falsy (`false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`).",
    "Prefer `===`, `??`, `Number.isNaN` and `for...of`.",
    "Store money as integers (whole pennies/cents), never decimal floats."
  ],
  moreKeys: [
    "Arrow functions inherit `this` lexically and cannot be used with `new`.",
    "Write small pure functions with early returns and enforce style automatically via linters."
  ],
  rule: "Reach for `const`, `===`, `??` and `for...of` by default — and let pure functions and linters guard the rest.",
  portal: {
    good: [
      "Falsy values are `false`, `0`, `-0`, `0n`, the empty string, `null`, `undefined` and `NaN`. Empty arrays and objects are truthy.",
      "`??` falls back only for `null` and `undefined`. `||` falls back for every falsy value, including `0`.",
      "`for...of` walks values. `for...in` walks keys and is not meant for arrays.",
      "Arrow functions take `this` from where they were written.",
      "Numbers are floating point, so `0.1 + 0.2` is not exactly `0.3`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "variables", "functions", "equality"],
      src: "// Run with: node basics.js\nfunction ticketPrice(age, { member = false } = {}) {\n  if (!Number.isInteger(age) || age < 0) throw new RangeError('age must be 0 or more');\n  if (age < 5) return 0;\n  const base = age < 18 ? 600 : 1000;      // whole pennies, not 6.00\n  return member ? base / 2 : base;\n}\n\nfor (const age of [3, 12, 40]) {\n  console.log(age, ticketPrice(age), ticketPrice(age, { member: true }));\n}\n\nconsole.log(0 || 'fallback');   // fallback, because 0 is falsy\nconsole.log(0 ?? 'fallback');   // 0, because it is not null or undefined\nconsole.log('5' == 5, '5' === 5); // true false\nconsole.log(0.1 + 0.2);         // 0.30000000000000004"
    }
  }
});
