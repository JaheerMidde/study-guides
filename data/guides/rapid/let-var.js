registerGuide("let-var", {
  id: "let-var",
  track: "rapid",
  level: "Easy",
  title: "var, let and const in one minute",
  concepts: ["language"],
  goal: "You will be able to answer the classic loop question and explain scope in a minute.",
  expects: "A quick, exact answer. They may push on the dead zone or on changing a `const` object.",
  ask: [
    "What is the difference between `var`, `let` and `const`?",
    "Why does the `var` loop print 3 three times?",
    "What is the temporal dead zone?"
  ],
  words: [
    ["Variable", "A name that refers to a value."],
    ["Declaration", "The line that creates the name."],
    ["Assignment", "Giving the name a value, at the start or later."],
    ["Block", "Code between `{` and `}`."],
    ["Closure", "A function together with the variables it can still see."],
    ["Scope", "Where a name can be used."],
    ["Hoisting", "Declarations being known before their line runs."]
  ],
  like: [
    "Where a name badge works",
    "A badge opens some doors and not others.",
    [
      ["`var`", "is a badge for the whole building."],
      ["`let`", "is a badge for one room, and the name on it can be changed."],
      ["`const`", "is a badge for one room, with the name printed for good."]
    ]
  ],
  flow: ["Need to reassign? → let", "Otherwise → const", "Old code → you will see var"],
  plain: true,
  read: "These are choices. Read from the top and stop at the first that fits.",
  explain: [
    "`var` belongs to the whole function and starts as `undefined`. `let` and `const` belong to the nearest block and cannot be used before their line.",
    "`const` stops reassignment. It does not freeze an object."
  ],
  steps: [
    [
      "Start with `const`",
      "Use it for everything by default.",
      "Readers know the name will always mean the same thing."
    ],
    [
      "Switch to `let` when needed",
      "Use it for counters and values you build up.",
      "It then signals “this one changes”."
    ],
    [
      "Know `var` for old code",
      "Remember that it ignores blocks.",
      "It explains the loop question and many old bugs."
    ]
  ],
  detail: {
    gives: "Names that live only where you need them, and errors when you use them too early.",
    not: "`const` does not freeze objects or arrays."
  },
  tables: [
    {
      at: 3,
      title: "The three side by side",
      head: ["", "`var`", "`let`", "`const`"],
      rows: [
        ["Scope", "Function", "Block", "Block"],
        ["Reassign?", "Yes", "Yes", "No"],
        ["Declare again in the same scope?", "Yes", "No", "No"],
        ["Used before its line", "`undefined`", "Error", "Error"]
      ],
      note: "Both errors in the last row are the temporal dead zone."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "{ var a = 1; let b = 2; }\nconsole.log(typeof a, typeof b);\nconst list = [1];\nlist.push(2);\nconsole.log(list.length);",
      out: "number undefined\n2",
      see: "`var` escapes the block and `let` does not. A `const` array can still grow.",
      trade: "Using `const` everywhere is a clear signal to readers, but it does not protect the contents."
    }
  },
  staff: [
    "A `var` at the top of a classic script becomes a property of `window`. In a module it does not.",
    "For real immutability use `Object.freeze`, which is shallow, or `readonly` types.",
    "Let a lint rule settle this, so reviews do not have to."
  ],
  deeper: {
    titles: ["Globals", "Real immutability", "Automate it"],
    next: ["event-loop", "debounce", "state"],
    fails: [
      ["A shared loop variable", "All callbacks see the last value", "Use `let` in the loop"],
      ["Use before the declaration", "A `ReferenceError`", "Move the declaration up"],
      ["A `const` object is changed", "Data changes somewhere far away", "Copy before changing"]
    ]
  },
  practice: {
    title: "How teams settle it",
    points: [
      ["`const` first", "Use `let` only when the value really changes. Readers then know which names to watch."],
      ["Small scopes", "Declare a name just before its first use, in the smallest block that works."],
      [
        "Leave working code alone",
        "Replace old `var` when you are already changing that file. A blind swap can change behaviour."
      ]
    ]
  },
  senior: {
    measure: [
      "Lint results for `no-var` and `prefer-const`, which should be zero in new code.",
      "Bugs caused by shared values that changed by surprise."
    ],
    add: "They explain why each rule exists in one line, and then spend the time on design, because a tool can enforce the rest."
  },
  sources: [
    ["MDN: let", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let"]
  ],
  code: "for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2",
  walk: [
    "All three `var` callbacks read the same `i`, which is `3` when the timers run.",
    "A `let` loop makes a fresh `j` for every turn, so each callback keeps its own."
  ],
  blocks: {
    main: ["javascript", "the famous loop"],
    intro: "The first block is the classic question. The second covers the two follow-ups.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "too early, and const",
        src: "try {\n  console.log(price);\n  let price = 5;\n} catch (error) {\n  console.log(error.name);\n}\nconst cart = [];\ncart.push('boots');\nconsole.log('items:', cart.length);",
        out: "ReferenceError\nitems: 1",
        notes: [
          "`price` exists from the start of the block, but you cannot use it before its line.",
          "`const` fixes the name, not the content, so `push` is allowed."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "k",
        label: "Keyword in the loop",
        options: ["var", "let"]
      },
      {
        id: "n",
        label: "Loop count",
        min: 1,
        max: 8,
        value: 3
      }
    ],
    run: v => `The timers print: <b>${Array.from({ length: v.n }, (_, i) => v.k === 'var' ? v.n : i).join(' ')}</b>`
  },
  demos: [],
  exercises: [
    [
      "Predict it",
      "What does this print? `var a = 1; { var a = 2; } let b = 1; { let b = 2; } console.log(a, b);`",
      "Which of them respects the block?",
      "`2 1`. The two `var a` are the same variable. The inner `b` is a separate one."
    ],
    [
      "Is it constant?",
      "Which lines fail? `const user = { name: \"Ana\" }; user.name = \"Bo\"; user = {};`",
      "The name is fixed. The content is not.",
      "Only the last, with a `TypeError`. Changing `name` is allowed."
    ]
  ],
  myths: [
    [
      "`let` and `const` are not hoisted.",
      "The name exists from the start of the block, but you cannot use it before its line runs."
    ],
    [
      "`const` makes an object unchangeable.",
      "It only stops the name from pointing to something else. The content can still change."
    ],
    [
      "`const` makes programs faster.",
      "Do not expect a difference you can notice. Choose it because it tells the reader something."
    ]
  ],
  mistakes: [
    "Saying `const` objects cannot change.",
    "Saying `let` is not hoisted. It is, but it cannot be accessed yet."
  ],
  say: "var is function-scoped and initialised to undefined. let and const are block-scoped with a temporal dead zone. I default to const, use let when reassigning, and remember const does not make objects immutable.",
  follow: [
    "The classic example is a loop with timers. With var, all callbacks share one variable, so they all print the final value. With let, each turn gets its own. In a team I would not discuss this in reviews. A lint rule can require const where possible and forbid var. I would not rewrite old working code only for this, because changing scope can change behaviour.",
    [
      "How did people fix the loop before `let`?",
      "They called a function for each turn and passed the value in, which gave every callback its own copy."
    ],
    [
      "What happens with `var` inside an `if` block?",
      "The block is ignored. The variable belongs to the whole function, and is `undefined` until its line runs."
    ],
    [
      "Are function declarations hoisted?",
      "Yes, with their body, so you can call them above their line. A function stored in a `const` cannot be used early."
    ]
  ],
  check: [
    ["What is the temporal dead zone?", "The time from entering a block until the `let` or `const` line runs."],
    ["Why does the `var` loop print 3 three times?", "All callbacks share one variable."]
  ],
  quiz: [
    [
      "What does `typeof x` do inside a block, above `let x = 1`?",
      "It throws a `ReferenceError`. `x` exists in that block but cannot be used yet."
    ],
    ["Can you add an item to a `const` array?", "Yes. Only giving the name a new value is forbidden."]
  ],
  keys: [
    "`const` first, `let` if needed, `var` never.",
    "`var`: function scope. `let` and `const`: block scope.",
    "`const` fixes the name, not the contents."
  ],
  moreKeys: [],
  rule: "Use `const` until you have a reason not to.",
  portal: {}
});
