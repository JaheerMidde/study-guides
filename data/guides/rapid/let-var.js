registerGuide("let-var", {
  id: "let-var",
  track: "rapid",
  order: 1,
  level: "Easy",
  title: "var, let and const in one minute",
  concepts: ["language"],
  goal: "You will be able to answer the classic loop question and explain scope in a minute.",
  verified: "2026-12-20",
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
    ["Hoisting", "Declarations being known before their line runs."],
    ["Temporal dead zone (TDZ)", "The time from the start of a block until the `let` or `const` line runs. The name exists, but you cannot use it yet."],
    ["Reassign", "Giving an existing name a new value."],
    ["Mutate", "Changing the inside of an object or array, while the name stays the same."],
    ["Function scope", "The name works in the whole function, even outside the block where it was written. `var` does this."],
    ["Block scope", "The name works only between the nearest `{` and `}`."]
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
    "All three words create a name for a value. They differ in two things: where the name can be used, and whether it can be given a new value. `var` is the old word. It belongs to the whole function and starts as `undefined`. `let` and `const` belong to the nearest block, which is the code between two curly brackets, and cannot be used before their line.",
    "`const` stops reassignment. It does not freeze an object. Think of a label glued to a box: you cannot move the label to another box, but you can still put things into the box.",
    "The famous loop question is about sharing. With `var`, the whole loop has one variable, so functions that run later all see its last value. With `let`, every turn of the loop gets its own variable. If you understand this one sentence, you also understand closures."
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
    ],
    [
      "Explain the loop",
      "Say: one shared variable with `var`, one for each turn with `let`.",
      "This is the follow-up in almost every interview, and it shows that you understand closures."
    ],
    [
      "Explain the dead zone",
      "Say: the name exists from the start of the block, but using it before its line is an error.",
      "It corrects the common claim that `let` is not hoisted."
    ],
    [
      "Let a tool enforce it",
      "Turn on the lint rules `no-var` and `prefer-const`.",
      "The team never has to discuss it again."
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
    "Once you're comfortable with the three words, know the global case. A `var` at the top of a classic script becomes a property of `window`. In a module it does not.",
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
    layers: {
      title: "Surprises and their reasons",
      head: ["You see", "Reason", "Fix"],
      rows: [
        ["`3 3 3` from a loop with timers", "One shared `var`", "Use `let`"],
        ["`undefined` instead of an error", "`var` was read before its line", "Use `const`, and declare it first"],
        ["'Cannot access before initialization'", "The dead zone of `let` or `const`", "Move the declaration up"],
        ["'Assignment to constant variable'", "A `const` was reassigned", "Use `let` if it really changes"]
      ],
      note: "The last two are helpful errors. `var` would have stayed silent."
    },
    groups: [["If they ask for more", [
      ["Global names", "A top-level `var` in a classic script becomes a property of `window`. `let` and `const` do not."],
      ["`const` in loops", "`for (const item of list)` works, because each turn creates a new name."]
    ]]],
    code: {
      lang: "js",
      src: "const user = { name: 'Ana' };\nuser.name = 'Bo';\ntry { user = {}; } catch (error) { console.log(user.name, error.name); }",
      see: "`Bo TypeError`. Changing the content worked. Reassigning the name did not."
    },
    add: "They explain why each rule exists in one line, and then spend the time on design, because a tool can enforce the rest."
  },
  sources: [
    ["MDN: let", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let"],
    ["MDN: const", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const"],
    ["MDN: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"]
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
    ],
    [
      "`var` inside an `if` stays inside the `if`.",
      "It belongs to the whole function. Only `let` and `const` stay in the block."
    ],
    [
      "A `let` loop works because timers are faster.",
      "Timing has nothing to do with it. Every turn gets its own variable."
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
    ["How many `i` variables does a `var` loop with three turns have?", "One. All callbacks share it."],
    ["Can you add an item to a `const` array?", "Yes. Only giving the name a new value is forbidden."]
  ],
  runner: [
    {
      q: "What does this print?",
      code: "const fns = [];\nfor (var i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f()).join(' '));",
      options: ["3 3 3", "0 1 2", "0 0 0"],
      why: "All three functions share one `var i`. When they run, the loop has ended and `i` is 3."
    },
    {
      q: "What does this print?",
      code: "const fns = [];\nfor (let i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f()).join(' '));",
      options: ["0 1 2", "3 3 3", "1 2 3"],
      why: "`let` gives every turn of the loop its own `i`, so each function remembers a different one."
    },
    {
      q: "What does this print?",
      code: "console.log(price);\nvar price = 5;",
      options: ["undefined", "5", "ReferenceError"],
      why: "The name `price` is known from the start, but its value is set only on its own line."
    },
    {
      q: "What does this print?",
      code: "try {\n  console.log(price);\n  let price = 5;\n} catch (e) {\n  console.log(e.name);\n}",
      options: ["ReferenceError", "undefined", "5"],
      why: "`let` names exist from the start of the block too, but using one before its line is an error. That time is the temporal dead zone."
    },
    {
      q: "What does this print?",
      code: "var a = 1;\nlet b = 1;\n{ var a = 2; let b = 2; }\nconsole.log(a, b);",
      options: ["2 1", "1 1", "2 2"],
      why: "`var` ignores the block, so both `a` are the same variable. The inner `b` is a separate one."
    },
    {
      q: "What does this print?",
      code: "const list = [1];\nlist.push(2);\nconsole.log(list);",
      options: ["[ 1, 2 ]", "[ 1 ]", "TypeError"],
      why: "`const` stops the name from pointing to something else. The array itself can still change."
    },
    {
      q: "What does this print?",
      code: "const n = 1;\ntry { n = 2; console.log(n); } catch (e) { console.log(e.name); }",
      options: ["TypeError", "2", "undefined"],
      why: "A `const` name cannot be given a new value."
    },
    {
      q: "What does this print?",
      code: "var name = 'outer';\nfunction show() {\n  console.log(name);\n  var name = 'inner';\n}\nshow();",
      options: ["undefined", "outer", "ReferenceError"],
      why: "The inner `var name` is hoisted to the top of the function and hides the outer one, before it has a value."
    },
    {
      q: "What does this print?",
      code: "function f() {\n  if (true) { var status = 'ok'; }\n  return status;\n}\nconsole.log(f());",
      options: ["ok", "undefined", "ReferenceError"],
      why: "`var` belongs to the whole function, so it leaves the `if` block."
    },
    {
      q: "What does this print?",
      code: "let result;\ntry { result = typeof later; let later; } catch (e) { result = e.name; }\nconsole.log(typeof nowhere, result);",
      options: ["undefined ReferenceError", "undefined undefined", "ReferenceError ReferenceError"],
      why: "`typeof` is safe for a name that does not exist at all, but not for a `let` name in its dead zone."
    },
    {
      q: "What does this print?",
      code: "const out = [];\nfor (const x of ['a', 'b']) out.push(x);\nconsole.log(out.join(' '));",
      options: ["a b", "b b", "TypeError"],
      why: "Each turn of `for...of` creates a new `const`, so nothing is reassigned."
    },
    {
      q: "Which keyword should you reach for first?",
      options: ["`const`", "`let`", "`var`"],
      why: "`const` tells the reader that the name always means the same thing. Change it to `let` when you really reassign."
    },
    {
      q: "How do you stop the inside of an object from being changed?",
      options: ["`Object.freeze(obj)`, for its first level", "Declare it with `const`", "Declare it with `let`"],
      why: "`const` protects the name only. `freeze` protects the first level of the content. Deeper objects need freezing too."
    },
    {
      q: "Where does a top-level `var` in a classic script end up?",
      options: ["As a property of `window`", "Only in that script file", "Nowhere, it is an error"],
      why: "That is one way scripts overwrite each other's names. `let`, `const` and modules do not do this."
    },
    {
      q: "Are `let` and `const` hoisted?",
      options: ["Yes, but you cannot use them before their line", "No, they do not exist before their line", "Yes, with the value `undefined`"],
      why: "The engine knows the name from the start of the block. Using it early gives an error instead of `undefined`."
    }
  ],
  keys: [
    "`const` first, `let` if needed, `var` never.",
    "`var`: function scope. `let` and `const`: block scope.",
    "`const` fixes the name, not the contents."
  ],
  moreKeys: ["A `let` loop gives each turn its own variable.", "The dead zone turns silent bugs into clear errors."],
  rule: "Use `const` until you have a reason not to.",
  portal: {
    good: [
      "`var` is function-scoped and starts as `undefined`. `let` and `const` are block-scoped and cannot be used before their line.",
      "Use `const` by default and `let` when the value changes. `const` does not freeze objects.",
      "A `var` loop shares one variable between all callbacks. A `let` loop gives each turn its own."
    ],
    code: { lang: "js", tags: ["language", "closures"], src: "for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2" }
  }
});
