registerGuide("equality-coercion", {
  id: "equality-coercion",
  track: "js",
  order: 2,
  level: "Easy",
  title: "== vs ===, type coercion, and the equality results that surprise people",
  concepts: ["javascript", "equality", "coercion", "types"],
  goal: "You will be able to explain exactly how `==`, `===` and `Object.is()` compare values, trace surprising coercion results (`[] == ![]`, `'' == 0`, `null == undefined`) using the 3 simple rules underneath, and know when `+` concatenates vs adds. The running example is a form-input comparator.",
  expects: "Nobody expects you to memorise 40 weird JS trivia puzzles. They want to know you understand **strict vs abstract equality**, the **one place `==` is intentionally used (`x == null`)**, why objects compare by reference, how `Object.is` handles `NaN` and `-0`, and why `===` + explicit conversion avoids bugs.",
  ask: [
    "What is the real difference between `==`, `===` and `Object.is()`?",
    "Why does `[] == false` return `true` while `Boolean([])` is `true`?",
    "Why does `NaN === NaN` return `false` and `{} === {}` return `false`?",
    "When (if ever) is `==` considered safe in production JS?"
  ],
  words: [
    ["Strict equality (`===`)", "Compares **type first**; if types differ, returns `false` immediately without converting."],
    ["Abstract equality (`==`)", "Allows **type coercion** before comparing when types differ."],
    ["`Object.is(a, b)`", "SameValue equality (used by React state!): like `===` except `NaN` equals `NaN`, and `+0` does *not* equal `-0`."],
    ["Type coercion", "JavaScript converting a value automatically from one type to another (string ↔ number ↔ boolean)."],
    ["Explicit conversion", "Converting deliberately yourself: `Number(x)`, `String(x)`, `Boolean(x)`."],
    ["`ToPrimitive`", "The internal step JS runs when turning an object/array into a primitive (calling `valueOf` then `toString`)."],
    ["Reference equality", "Comparing objects/arrays/functions by *memory address* rather than contents (`{} === {}` is `false`)."],
    ["`NaN`", "'Not-a-Number': the result of failed math like `0 / 0` or `Number('abc')`. Never equals itself with `===`."],
    ["Signed zero (`-0`)", "A separate IEEE 754 float value: `-0 === +0` is `true`, `Object.is(-0, +0)` is `false`."],
    ["Truthy and falsy", "How JS turns a non-boolean into `true` or `false` inside `if (...)` conditions (only 8 values are falsy)."],
    ["SameValueZero", "The equality algorithm used by `Map`, `Set` and `Array.includes`: matches `NaN` to `NaN` and treats `-0` as `+0`."],
    ["Operand", "Either side of an operator — in `a === b`, `a` and `b` are the two operands."]
  ],
  like: [
    "Comparing prices written in different currencies",
    "Think of `==` vs `===` like a shop clerk guessing units.",
    [
      ["`===`", "says: 'One says `\"5\"` (text) and the other says `5` (number) — different kinds, not equal.'"],
      ["`==`", "tries converting text/booleans/arrays into numbers behind your back until both look like numbers — causing surprises like `\"\" == 0`."],
      ["`Object.is`", "checks with a magnifying glass: even spots the difference between `NaN` and `NaN` (saying 'yes, both are NaN!') and `+0` vs `-0`."],
      ["Object comparison", "checks whether two house keys open the *exact same house* (address), not whether two houses have identical furniture."]
    ]
  ],
  flow: [
    "Check types of `a` and `b`",
    "`===`: types differ? → `false`",
    "`==`: coerce to number / primitive",
    "Objects? compare memory reference",
    "Prefer `===` + explicit `Number()`"
  ],
  who: ["step 1", "strict fast path", "coercion traps", "identity check", "safe habit"],
  read: "Surprise `==` puzzles almost always follow **one rule**: booleans convert to numbers *first*, and objects/arrays run `ToPrimitive` (turning `[]` into `''`, then `0`).",
  explain: [
    "The myth is that `===` checks 'value and type' while `==` checks 'just value'. In reality, **both** check types! The only difference is that `==` **allows coercion** when types disagree, whereas `===` returns `false` right away.",
    "Most 'WAT?!' equality puzzles fall straight out of three simple rules: (1) `null == undefined` is `true` (and neither equals anything else under `==`), (2) booleans turn into numbers (`true` → `1`, `false` → `0`), and (3) objects turn into primitives (`[]` → `''` → `0`).",
    "In real production code, convert explicitly (`Number(input)`), compare strictly with `===`, and use `Object.is(a, b)` (or `Number.isNaN(x)`) when `NaN` or `-0` matters — which is exactly what React does when checking if state changed!"
  ],
  steps: [
    [
      "Compare `===` vs `==` accurately",
      "If both sides already share the same type, `==` and `===` behave **identically**. They diverge *only* when types differ.",
      "That means `{} == {}` is still `false` (same type: object, different references) and `NaN == NaN` is still `false`."
    ],
    [
      "Memorise the `null` / `undefined` special case",
      "Under `==`, `null == undefined` is `true`, and *neither* equals `0`, `''` or `false` (`null == 0` is `false`!).",
      "That is why `x == null` (or `x != null`) is the **one** deliberate use of loose equality some teams allow: it checks 'is `x` null or undefined?' concisely."
    ],
    [
      "Trace the coercion rule: booleans & arrays → numbers",
      "`false` becomes `0`, `true` becomes `1`, `''` becomes `0`, `[]` becomes `''` → `0`.",
      "Now trace `[] == false`: `false` → `0`, `[]` → `''` → `0`, and `0 == 0` is **`true`** — even though `if ([])` is truthy!"
    ],
    [
      "Trace `[] == ![]` without guessing",
      "`![]` flips truthy `[]` to `false`. Now you just have `[] == false`, which becomes `0 == 0` → **`true`**.",
      "Once you see the precedence (`!` runs first), it stops looking like magic."
    ],
    [
      "Watch `+` vs `-` / `*` / `/` coercion",
      "`+` prefers **string concatenation** if *either* side is a string (`'5' + 1 === '51'`). `-`, `*` and `/` always convert to numbers (`'5' - 1 === 4`).",
      "Form input `.value` is always a string! Writing `qty + 1` produces `'21'` unless you convert with `Number(qty) + 1`."
    ],
    [
      "Know `Object.is()` for `NaN` and `-0`",
      "`Object.is(NaN, NaN)` is `true` (unlike `===`), and `Object.is(+0, -0)` is `false` (unlike `===`).",
      "React uses `Object.is` internally to decide whether `useState` changed."
    ],
    [
      "Remember objects always compare by reference",
      "`{ a: 1 } === { a: 1 }` is `false` because they are two separate objects in memory.",
      "To compare contents, use a deep-equal helper (or `assert.deepEqual` in tests)."
    ]
  ],
  detail: {
    gives: "Using `===`, explicit `Number()`/`String()` conversions and `Number.isNaN()` / `Object.is()` eliminates an entire class of silent coercion bugs.",
    not: "Neither `===` nor `Object.is()` compares object contents deeply — both only check whether two objects share the exact same memory reference.",
    cards: {
      1: {
        rows: [
          ["==", "Loose (coerces)", "`'5' == 5` → `true`; `null == undefined` → `true`"],
          ["===", "Strict (no coercion)", "`'5' === 5` → `false`; `NaN === NaN` → `false`"],
          ["Object.is", "SameValue", "`NaN` equals `NaN`; `+0` ≠ `-0` (used by React!)"]
        ],
        read: "Notice `===` and `Object.is` differ in *only two* cases: `NaN` and signed zero (`-0` vs `+0`)."
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "Surprising JS equality results explained",
      head: ["Expression", "Result", "Step-by-step reason"],
      rows: [
        ["`'' == 0`", "`true`", "`Number('')` → `0`; `0 == 0`"],
        ["`'  \\t\\n ' == 0`", "`true`", "Whitespace string converts to `0`"],
        ["`[] == false`", "`true`", "`[]` → `''` → `0`; `false` → `0`"],
        ["`[] == ![]`", "`true`", "`![]` is `false` → becomes `[] == false`"],
        ["`null == undefined`", "`true`", "Explicit spec rule"],
        ["`null == 0`", "`false`", "`null` only loosely equals `null`/`undefined`"],
        ["`NaN === NaN`", "`false`", "IEEE 754 rule (`Object.is(NaN, NaN)` is `true`)"],
        ["`{} === {}`", "`false`", "Two distinct object references in memory"]
      ],
      note: "The classic trap: `if (x == false)` matches `0`, `''`, `'0'`, `[]` and `'   '` — never use it!"
    },
    {
      at: 5,
      title: "Operator coercion quick guide",
      head: ["Expression", "Result", "Why"],
      rows: [
        ["`'5' + 2`", "`'52'`", "`+` concatenates if either operand is string"],
        ["`'5' - 2`", "`3`", "`-` always converts both sides to number"],
        ["`1 + 2 + '3'`", "`'33'`", "Evaluates left → right: `(1+2) + '3'`"],
        ["`Number('')`", "`0`", "Empty string converts to `0` (watch blank inputs!)"],
        ["`Number('12px')`", "`NaN`", "Strict parse (`parseInt('12px', 10)` gives `12`)"]
      ],
      note: "Always pass radix `10` to `parseInt(str, 10)`, or use `Number(str)` when trailing garbage like `'12abc'` should be rejected as `NaN`."
    }
  ],
  more: {
    3: {
      how: "Verify the surprising results live in Console or Node.",
      lang: "js",
      code: "console.log('' == 0, [] == false, [] == ![], null == 0, null == undefined);",
      out: "true true true false true",
      see: "Every single one matches the exact 3 coercion rules above."
    },
    6: {
      how: "Check the exact two places where `Object.is` disagrees with `===`.",
      lang: "js",
      code: "console.log('NaN:', NaN === NaN, Object.is(NaN, NaN));\nconsole.log('-0/+0:', -0 === +0, Object.is(-0, +0));",
      out: "NaN: false true\n-0/+0: true false",
      see: "Outside those two edge cases, `Object.is` and `===` are identical."
    }
  },
  staff: [
    "Enforce ESLint `eqeqeq: ['error', 'always', { null: 'ignore' }]` (or strict `'always'`) so teams never waste brainpower tracing implicit coercions in PR reviews.",
    "Always parse **user input strings** explicitly at the boundary (`input.value.trim()`, then check empty string *before* `Number(s)` because `Number('') === 0`!). That single bug silently turns blank numeric fields into `0`.",
    "Watch `parseInt` vs `Number`: `parseInt('100abc', 10)` silently returns `100`, whereas `Number('100abc')` returns `NaN` so invalid input fails loudly.",
    "Know that `Object.is` underpins React `useState` bailouts, `Map`/`Set` keys (Wait: `Map`/`Set` use SameValueZero — `NaN` matches `NaN`, and `+0` matches `-0`!)."
  ],
  deeper: {
    titles: [
      "Enforce `eqeqeq` in ESLint",
      "Check blank strings before `Number()`",
      "`Number()` rejects trailing junk unlike `parseInt`",
      "Equality algorithms across JS & React"
    ],
    next: ["var-let-const", "js-basics", "this-rules"]
  },
  practice: {
    title: "Safe equality habits for real apps",
    after: 1,
    points: [
      ["Explicitly parse once", "Turn `req.query.page` or `input.value` into a validated number once at the edge; compare numbers with `===` inside."],
      ["Use `Number.isNaN`", "Never write `x === NaN` or global `isNaN('hello')`."],
      ["Use `x == null` deliberately (or `x === null || x === undefined`)", "Whichever your team agrees on — be consistent."]
    ]
  },
  senior: {
    layers: {
      title: "Coercion bugs seen in production",
      head: ["Bug", "What happens", "Fix"],
      rows: [
        ["`Number(input.value)` on `''`", "Blank form box becomes `0`!", "Check `raw.trim() === ''` before `Number()`"],
        ["`qty + 1` where `qty` is `'2'`", "Cart quantity becomes `'21'`!", "Convert explicitly: `Number(qty) + 1`"],
        ["`parseInt('42px', 10)` on bad input", "Silently accepts `'42px'` as `42`", "Use `Number()` + `Number.isFinite()`"],
        ["`value === NaN` check", "Always `false`; guard never fires", "Use `Number.isNaN(value)`"],
        ["`props.items === prevItems`", "Always `false` on new array literal", "Compare contents or memoise reference"],
        ["`if (x == false)` on `'0'` or `[]`", "Treats non-empty values as false", "Use `===` with exact expected type"]
      ],
      note: "The blank-string-to-zero bug (`Number('') === 0`) slips into forms constantly — always check empty strings first."
    },
    groups: [
      [
        "The 3 equality algorithms in JS",
        [
          ["Strict (`===`)", "Normal comparisons (`NaN !== NaN`, `-0 === +0`)."],
          ["SameValue (`Object.is`)", "React state checks (`NaN` = `NaN`, `-0 !== +0`)."],
          ["SameValueZero (`Map`, `Set`, `Array.includes`)", "`NaN` = `NaN`, `-0 === +0`."]
        ]
      ]
    ],
    measure: [
      "**ESLint `eqeqeq`:** zero accidental `==` across the codebase.",
      "**Boundary validation tests:** test `''`, `'   '`, `'0'`, `'12abc'`, `null` and `NaN`."
    ],
    code: {
      lang: "js",
      src: "console.log('includes NaN:', [NaN].includes(NaN), '| indexOf NaN:', [NaN].indexOf(NaN));",
      see: "`includes NaN: true | indexOf NaN: -1` — `includes` uses SameValueZero while `indexOf` uses `===`!"
    },
    add: "Senior engineers don't stop at 'use triple equals'. They explain *why* coercion puzzles work, distinguish `===`, `Object.is` (React) and SameValueZero (`Map`/`Set`/`includes`), catch `Number('') === 0` and `'2' + 1 === '21'` bugs at form boundaries, and enforce `eqeqeq` in CI."
  },
  sources: [
    ["MDN: Equality comparisons and sameness", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness"],
    ["MDN: `Object.is()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is"],
    ["javascript.info: Comparisons", "https://javascript.info/comparison"]
  ],
  code: `// Safe numeric parsing from form inputs (strings!)
function parseCount(raw) {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') return null;       // prevents Number('') becoming 0!
  const n = Number(trimmed);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

console.log(parseCount(''), parseCount('   '), parseCount('0'), parseCount('12px'), parseCount('4'));

// Classic equality comparisons
console.log('=== vs ==:', '5' === 5, '5' == 5);
console.log('null/undef:', null == undefined, null === undefined, null == 0);
console.log('surprises:', '' == 0, [] == false, [] == ![]);
console.log('NaN checks:', NaN === NaN, Object.is(NaN, NaN), Number.isNaN(NaN));`,
  walk: [
    "`parseCount` checks `trimmed === ''` *before* calling `Number()`, preventing blank boxes silently becoming `0`.",
    "`Number('12px')` returns `NaN`, rejecting malformed input cleanly (unlike `parseInt('12px', 10)`).",
    "The equality logs prove the exact rules for `===`, `==`, `null`/`undefined`, `[]` and `NaN`."
  ],
  blocks: {
    main: ["javascript", "safe input parsing + core equality rules"],
    intro: "Run the main snippet first, then check `+` vs `-` coercion and SameValueZero in `includes` vs `indexOf`.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "binary + concatenation vs arithmetic",
        src: "console.log('5' + 2, 1 + 2 + '3', '5' - 2, Number(''));",
        out: "52 33 3 0",
        notes: [
          "`1 + 2 + '3'` evaluates left to right: `3 + '3'` → `'33'`. Only `+` triggers string concatenation."
        ]
      },
      {
        lang: "javascript",
        title: "includes (SameValueZero) vs indexOf (===)",
        src: "const vals = [1, NaN, 3];\nconsole.log('includes NaN:', vals.includes(NaN));\nconsole.log('indexOf NaN:', vals.indexOf(NaN));",
        out: "includes NaN: true\nindexOf NaN: -1",
        notes: [
          "`Map`, `Set` and `Array.prototype.includes` all treat `NaN` as equal to `NaN`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "expr", label: "Pick an expression", options: ["'5' == 5", "'5' === 5", "'' == 0", "[] == false", "[] == ![]", "null == undefined", "null == 0", "NaN === NaN", "Object.is(NaN, NaN)", "Object.is(-0, +0)", "{} === {}"] }
    ],
    run: v => {
      const m = {
        "'5' == 5": ["true", "Abstract equality converts `'5'` → `5`."],
        "'5' === 5": ["false", "Types differ (`string` vs `number`); strict equality stops immediately."],
        "'' == 0": ["true", "`''` coerces to number `0`, so `0 == 0`."],
        "[] == false": ["true", "`false` → `0`, `[]` → `''` → `0`, so `0 == 0`."],
        "[] == ![]": ["true", "`![]` evaluates first to `false`; becomes `[] == false` → `0 == 0`."],
        "null == undefined": ["true", "Explicit JS spec rule: `null` and `undefined` loosely equal each other."],
        "null == 0": ["false", "`null` only loosely equals `null` or `undefined` — never `0`!"],
        "NaN === NaN": ["false", "By IEEE 754 standard, `NaN` is never strictly equal to itself."],
        "Object.is(NaN, NaN)": ["true", "SameValue equality treats `NaN` as equal to `NaN` (used by React!)."],
        "Object.is(-0, +0)": ["false", "SameValue distinguishes `-0` and `+0` (unlike `===`)."],
        "{} === {}": ["false", "Two separate objects in memory have different references."]
      };
      const [res, why] = m[v.expr];
      return `Result: <b><code>${res}</code></b><br>${rich(why)}`;
    }
  },
  exercises: [
    [
      "Fix a blank numeric input bug",
      "A form calculates `const count = Number(input.value);`. When the user leaves the box blank, `count` becomes `0` instead of 'missing'. Fix it.",
      "Check what `Number('')` returns.",
      "`const raw = input.value.trim(); const count = raw === '' ? null : Number(raw);`"
    ],
    [
      "Explain `'2' + 1` vs `'2' - 1`",
      "Why does `'2' + 1` return `'21'` while `'2' - 1` returns `1`?",
      "One operator is overloaded for strings.",
      "`+` performs string concatenation when either side is a string; `-` only performs numeric subtraction and coerces `'2'` to `2`."
    ],
    [
      "Spot the two differences in `Object.is`",
      "Give the *only* two pairs of values where `Object.is(a, b)` disagrees with `a === b`.",
      "Think failed math and negative zero.",
      "`(NaN, NaN)` (`true` vs `false`) and `(+0, -0)` (`false` vs `true`)."
    ]
  ],
  myths: [
    ["`==` ignores types completely.", "`==` *does* check types — it just coerces operands using spec rules when they differ."],
    ["`null == 0` is `true` because `null` is falsy.", "`null` only loosely equals `null` and `undefined` — `null == 0` is `false`."],
    ["`Boolean([])` is `false` because `[] == false` is `true`.", "`[]` is **truthy** as a boolean! `[] == false` is `true` only because both sides convert to `0`."],
    ["`Number('')` returns `NaN`.", "`Number('')` returns `0` — always check for blank strings first."],
    ["`Object.is({a:1}, {a:1})` compares object contents.", "It still compares by reference (`false`)."],
    ["`[NaN].indexOf(NaN)` returns the index of `NaN`.", "It returns `-1` because `indexOf` uses `===`. Use `[NaN].includes(NaN)` or `findIndex(Number.isNaN)`."]
  ],
  mistakes: [
    "Using `==` instead of `===` (except intentional `== null` if team allows).",
    "Forgetting form `input.value` is always a string (`'2' + 1 === '21'`).",
    "Passing `'12px'` to `parseInt` when invalid suffixes should fail (`Number()`).",
    "Checking `x === NaN` instead of `Number.isNaN(x)`."
  ],
  say: "Both == and === check types, but === stops immediately when types differ while == coerces values — turning booleans to numbers and objects like [] to primitives, which causes surprises like [] == false being true even though [] is truthy. The one special case is null == undefined being true (and neither equals 0). Object.is matches === except NaN equals NaN and +0 differs from -0, which React uses for state updates. In practice I enforce eqeqeq, use ===, convert input strings explicitly after checking blanks, and use Number.isNaN for NaN.",
  follow: [
    "I also keep an eye on boundary coercion traps like Number('') returning 0 on blank inputs, '2' + 1 concatenating instead of adding, and parseInt silently ignoring trailing letters like '12px'. Knowing SameValueZero explains why Map, Set and Array.includes find NaN while indexOf returns -1.",
    ["Why is `[] == ![]` true?", "`![]` evaluates first to `false`, turning the comparison into `[] == false`. Both coerce to `0`, and `0 == 0` is `true`."],
    ["Difference between `===`, `Object.is` and SameValueZero?", "`===` treats `NaN !== NaN` and `-0 === +0`. `Object.is` flips both (`NaN === NaN`, `-0 !== +0`). SameValueZero (`Map`, `Set`, `includes`) treats `NaN === NaN` and `-0 === +0`."],
    ["Why check `raw.trim() === ''` before `Number(raw)`?", "Because `Number('')` and `Number('   ')` both return `0`, confusing empty input with an actual zero."],
    ["When is `==` commonly accepted?", "`x == null` checks cleanly for both `null` and `undefined` (and matches neither `0` nor `''`)."]
  ],
  check: [
    ["Does `===` convert types before comparing?", "No — if types differ, `===` returns `false` immediately."],
    ["What does `Object.is(NaN, NaN)` return?", "`true`."]
  ],
  quiz: [
    ["What does `null == 0` evaluate to?", "`false`."],
    ["What does `1 + 2 + '3'` evaluate to?", "`'33'`."],
    ["Which array method finds `NaN`: `indexOf` or `includes`?", "`includes` (uses SameValueZero)."],
    ["Why does `Number('')` surprise form developers?", "It returns `0` instead of `NaN`."]
  ],
  keys: [
    "`===` rejects mismatched types immediately; `==` coerces (`false`/`[]`/`''` → `0`).",
    "`null == undefined` is `true`, and `null == 0` is `false`.",
    "`Object.is` matches `===` except `NaN === NaN` and `+0 !== -0`.",
    "Check blank strings before `Number()`, and use `Number.isNaN()` for `NaN`."
  ],
  moreKeys: [
    "`+` concatenates when either side is a string; `-`/`*`/`/` coerce to numbers.",
    "`Map`, `Set` and `includes` use SameValueZero (they match `NaN`!)."
  ],
  rule: "Convert explicitly at the boundary, compare strictly with `===`, and use `Number.isNaN` / `Object.is` when `NaN` or `-0` matters.",
  portal: {
    good: [
      "`===` returns `false` when types differ; `==` coerces booleans/arrays/strings to numbers.",
      "`null == undefined` is `true`, while `null == 0` is `false`.",
      "`Object.is` equals `===` except `NaN` matches `NaN` and `+0` differs from `-0` (used by React).",
      "Watch `Number('') === 0` and `'2' + 1 === '21'` on form inputs."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "equality", "coercion", "types"],
      src: "console.log('5' === 5, '5' == 5, '' == 0, [] == ![]);\nconsole.log(null == undefined, null == 0);\nconsole.log(NaN === NaN, Object.is(NaN, NaN), Object.is(-0, +0));"
    }
  }
});
