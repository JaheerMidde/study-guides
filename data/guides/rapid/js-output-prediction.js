registerGuide("js-output-prediction", {
  id: "js-output-prediction",
  track: "rapid",
  order: 3,
  level: "Medium",
  title: "JS output prediction: 15 snippets (hoisting, this, closures, the event loop)",
  concepts: ["javascript", "hoisting", "closures", "event loop", "revision"],
  goal: "You will be able to read a short piece of JavaScript you have never seen, say what it prints, and explain why, using four simple questions instead of guessing.",
  expects: "The explanation matters more than the answer. Think aloud, go line by line, and name the rule. A wrong answer with clear reasoning is often better than a lucky one.",
  ask: [
    "What does this print, and why?",
    "In which order do these logs appear?",
    "What is `this` in this call?",
    "How would you change the code to get the expected result?"
  ],
  words: [
    ["Hoisting", "Names are known from the start of their scope, before their line runs."],
    ["Temporal dead zone (TDZ)", "The part of a block where a `let` or `const` name exists but cannot be used yet."],
    ["Closure", "A function remembers the variables around the place where it was written."],
    ["this", "The object a normal function was called on. Arrow functions take it from outside."],
    ["Call stack", "The code that is running right now."],
    ["Microtask", "Small work that runs right after the current code, such as a `then` callback."],
    ["Task (macrotask)", "Work that waits for its turn, such as a `setTimeout` callback."],
    ["Coercion", "JavaScript changing a value's type by itself, as in `'5' - 2`."],
    ["Reference", "The address of an object. Two variables can hold the same one."],
    ["Primitive", "A simple value, such as a number or a string. It is copied."],
    ["Strict mode", "Safer rules. Modules and classes use them automatically."],
    ["Scope", "The part of the code where a name can be used."]
  ],
  like: [
    "Following a recipe with your finger",
    "If you look at the finished photo and guess, you will often be wrong. If you put your finger on the first line and do exactly what it says, one line at a time, you always arrive at the right dish. Some steps say 'do this after the oven rings', so you write them on a list for later.",
    [
      ["Your finger", "The line that is running now."],
      ["The ingredients on the table", "The variables and their values."],
      ["'When the oven rings'", "Callbacks that run later."],
      ["The list for later", "First the microtasks, then the tasks."]
    ]
  ],
  flow: [
    "Which names exist, and can they be used yet?",
    "Which variable does each function see?",
    "How is each function called? That decides `this`",
    "What runs now, next (microtasks) and later (timers)?",
    "Say each printed line aloud, with its reason"
  ],
  who: ["names", "closures", "this", "now or later", "say it"],
  read: "Ask these questions in order for each snippet. Nearly every trick question uses only one of them.",
  explain: [
    "These puzzles look like tricks, but they test four ideas: when names can be used, what functions remember, what `this` is, and in which order things run. If you know which idea a snippet is about, the answer follows.",
    "Work like a slow computer. Write down the variables and their values. Move line by line. When you see a function being defined, don't run it. When you see it being called, go inside. When you see a promise callback, put it on the 'next' list. When you see a timer, put it on the 'later' list. After the last normal line, empty the 'next' list completely, and only then take one item from 'later'.",
    "In an interview, speak while you do this. 'The function is only created here, so nothing prints yet.' The interviewer can follow you, and can help if you take a wrong turn. The fifteen snippets below go from easy to harder. Cover the output, answer, and then compare."
  ],
  steps: [
    ["Names and hoisting (snippets 1–3)", "Ask whether a name already has a value on this line.", "`var` is `undefined`, a function declaration is ready, and `let` gives an error."],
    ["Closures (snippets 4–6)", "Ask which variable the function sees, not which value it saw.", "Functions remember variables. The value is read when the function runs."],
    ["this (snippets 7–9)", "Look at the call. What is to the left of the dot?", "The same function can have a different `this` in each call."],
    ["Values and references (snippets 10–12)", "Ask whether it is a copy or the same object, and whether a type is being changed.", "Shared objects and automatic conversion cause many surprises."],
    ["Order (snippets 13–15)", "Sort the work: now, next (microtasks), later (timers).", "This is the most popular group in interviews."],
    ["Explain the fix", "Say how you would write the code so nobody has to puzzle over it.", "It shows that you write clear code, not only solve riddles."]
  ],
  detail: {
    gives: "A repeatable method that works for snippets you have never seen.",
    not: "Good production code should not need this skill. If a colleague has to guess, rewrite the line."
  },
  tables: [
    {
      at: 1,
      title: "Using a name before its line",
      head: ["Declared with", "Result before its line"],
      rows: [
        ["`function name() {}`", "Works: the whole function is ready"],
        ["`var`", "`undefined`"],
        ["`let`, `const`, `class`", "ReferenceError (temporal dead zone)"],
        ["`var f = function () {}`", "`f` is `undefined`, so calling it is a TypeError"]
      ],
      note: "The last row combines two rules, and that is why interviewers like it."
    },
    {
      at: 5,
      title: "Now, next, later",
      head: ["When", "What", "Examples"],
      rows: [
        ["Now", "Normal code", "Plain lines, the inside of `new Promise(...)`, an async function up to its first `await`"],
        ["Next", "Microtasks, all of them", "`then`, code after `await`, `queueMicrotask`"],
        ["Later", "Tasks, one at a time", "`setTimeout`, clicks, messages"]
      ],
      note: "After each task, all waiting microtasks run before the next task."
    }
  ],
  more: {
    5: {
      how: "The classic order question. Sort the letters into now, next and later first:",
      lang: "js",
      code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\n(async () => { console.log('D'); await null; console.log('E'); })();\nconsole.log('F');",
      out: "A\nD\nF\nC\nE\nB",
      see: "Now: A, D, F. Next: C, E. Later: B. An async function runs normally until its first `await`."
    }
  },
  staff: [
    "Once you're comfortable with the method, use it for real bugs: an old value in a React effect is snippet 4, and a lost `this` in an event handler is snippet 7.",
    "As an interviewer, choose snippets that look like real bugs, and give points for reasoning. Trick questions mostly measure who has seen them before.",
    "Use tools so that your team does not need to know every rule: strict mode, TypeScript and lint rules remove most of these surprises."
  ],
  deeper: {
    titles: ["Puzzles that are real bugs", "Asking fair questions", "Letting tools remove the surprise"],
    next: ["event-loop", "let-var", "js-rapid-fire"]
  },
  practice: {
    title: "How to practise",
    after: 2,
    points: [
      ["Cover", "Hide the output and say each line aloud."],
      ["Change one thing", "Swap `var` for `let`, or remove an `await`, and predict again."],
      ["Run it", "Paste it into the Console. Trust the result, then find the rule."]
    ]
  },
  senior: {
    layers: {
      title: "Which idea is this snippet about?",
      head: ["You see", "Think of", "First question"],
      rows: [
        ["A name used above its line", "Hoisting", "`var`, `let` or function?"],
        ["A function created in a loop", "Closures", "One shared variable, or one for each turn?"],
        ["A method stored in a variable", "`this`", "Is there still something left of the dot?"],
        ["`==`, `+` or `[] + {}`", "Coercion", "Which type will it become?"],
        ["Promises and timers together", "Event loop", "Now, next or later?"]
      ],
      note: "Saying this first sentence aloud already shows understanding."
    },
    groups: [["The same ideas in real code", [
      ["Closure", "A `setInterval` in an effect that always shows the first count."],
      ["this", "`onClick={this.save}` in an old class component."],
      ["Reference", "State edited directly, so React does not render again."]
    ]]],
    measure: ["How many of the fifteen you can explain, not only answer.", "Which of the four ideas causes most of your mistakes."],
    code: {
      lang: "js",
      src: "const tasks = [];\nfor (var i = 0; i < 2; i++) tasks.push(() => i);\nfor (let j = 0; j < 2; j++) tasks.push(() => j);\nconsole.log(tasks.map((fn) => fn()).join(' '));",
      see: "`2 2 0 1`. The `var` functions share one `i`. Each `let` function has its own `j`."
    },
    add: "A strong candidate names the idea, walks through the lines aloud, gets the order right, and then offers a clearer way to write the code."
  },
  sources: [
    ["MDN: Closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"],
    ["MDN: this", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this"],
    ["MDN: Using microtasks in JavaScript", "https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide"]
  ],
  code: `// Snippet 1: hoisting
console.log(typeof a, typeof b);
var a = 1;
function b() {}

// Snippet 2: the inner name hides the outer one
var city = 'Paris';
function show() {
  console.log(city);
  var city = 'Rome';
}
show();

// Snippet 3: the temporal dead zone
try { console.log(x); let x = 1; } catch (e) { console.log(e.name); }`,
  walk: [
    "1. `a` is known but has no value yet, so its type is 'undefined'. The function `b` is completely ready.",
    "2. Inside `show` there is another `city`. It is known from the start of the function but still `undefined`, so 'Paris' is not used.",
    "3. `x` exists in the block but cannot be used before its line, so reading it throws a ReferenceError."
  ],
  blocks: {
    main: ["js", "Snippets 1–3: names and hoisting"],
    intro: "Cover the output first. Snippets 1–3 print `undefined function`, then `undefined`, then `ReferenceError`.",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Snippets 4–6: closures",
        src: "// 4. One shared variable\nconst fns = [];\nfor (var i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f()).join(' '));\n\n// 5. Two counters\nconst counter = () => { let n = 0; return () => ++n; };\nconst a = counter(), b = counter();\na(); a();\nconsole.log(a(), b());\n\n// 6. The variable, not the value\nlet name = 'Ana';\nconst hello = () => 'Hi ' + name;\nname = 'Bo';\nconsole.log(hello());",
        out: "3 3 3\n3 1\nHi Bo",
        notes: [
          "4: all three functions read the same `i`, which is 3 after the loop. With `let` the result is 0 1 2.",
          "5: each call to `counter` creates its own `n`.",
          "6: the function reads `name` when it runs, not when it is created."
        ]
      },
      {
        lang: "js",
        title: "Snippets 7–9: this",
        src: "'use strict';\n// 7. A method loses its object\nconst user = { name: 'Ana', hi() { return this?.name; } };\nconst hi = user.hi;\nconsole.log(user.hi(), hi());\n\n// 8. Arrow functions take this from outside\nconst team = { lead: 'Bo', names: ['x', 'y'], list() { return this.names.map((n) => n + this.lead); } };\nconsole.log(team.list().join(' '));\n\n// 9. bind wins, and only the first time\nfunction who() { return this.id; }\nconst bound = who.bind({ id: 1 });\nconsole.log(bound.call({ id: 2 }), bound.bind({ id: 3 })());",
        out: "Ana undefined\nxBo yBo\n1 1",
        notes: [
          "7: `hi()` has nothing to the left of a dot, so `this` is `undefined` in strict mode.",
          "8: the arrow function uses the `this` of `list`, which is `team`.",
          "9: a bound function keeps its first `this`."
        ]
      },
      {
        lang: "js",
        title: "Snippets 10–12: values and references",
        src: "// 10. Copy or same object?\nconst first = { tags: ['a'] };\nconst second = { ...first };\nsecond.tags.push('b');\nconsole.log(first.tags.length, first === second);\n\n// 11. Plus and minus\nconsole.log('5' + 2, '5' - 2, [] + [], true + 1);\n\n// 12. Sorting numbers\nconsole.log([10, 9, 1].sort().join(' '), '|', [10, 9, 1].sort((x, y) => x - y).join(' '));",
        out: "2 false\n52 3  2\n1 10 9 | 1 9 10",
        notes: [
          "10: spread makes a shallow copy. The inner array is still shared.",
          "11: `+` joins if one side is text, and `-` always calculates. `[] + []` is an empty string, so you see two spaces.",
          "12: without a compare function, `sort` compares values as text."
        ]
      },
      {
        lang: "js",
        title: "Snippets 13–15: order",
        src: "// 13. Timer and promise\nsetTimeout(() => console.log('13 timer'), 0);\nPromise.resolve().then(() => console.log('13 promise'));\n\n// 14. The inside of new Promise runs now\nnew Promise((resolve) => { console.log('14 inside'); resolve(); console.log('14 still inside'); })\n  .then(() => console.log('14 then'));\n\n// 15. await splits a function in two\nasync function load() { console.log('15 start'); await null; console.log('15 after await'); }\nload();\nconsole.log('15 end of script');",
        out: "14 inside\n14 still inside\n15 start\n15 end of script\n13 promise\n14 then\n15 after await\n13 timer",
        notes: [
          "Now: the inside of `new Promise`, the first half of `load`, and the last line.",
          "Next: the three microtasks, in the order they were added.",
          "Later: the timer, although it was written first and waits 0 milliseconds."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kind", label: "Where is the log? (0 = plain line, 1 = then callback, 2 = setTimeout 0)", min: 0, max: 2, value: 2 },
      { id: "others", label: "Microtasks already waiting", min: 0, max: 5, value: 2 }
    ],
    run: v => {
      if (v.kind === 0) return "<b style='color:#4ade80'>Now.</b> It runs before everything that is waiting.";
      const m = v.others === 1 ? "1 waiting microtask" : `${v.others} waiting microtasks`;
      if (v.kind === 1) return `<b style='color:#facc15'>Next.</b> After the current code${v.others ? ` and after ${m}` : ""}, but before any timer.`;
      return `<b style='color:#f87171'>Later.</b> After the current code${v.others ? ` and after ${m}` : " and all microtasks"}.`;
    }
  },
  exercises: [
    ["Change one word", "In snippet 4, change `var` to `let`. What is printed, and why?", "How many variables are there now?", "`0 1 2`. Each turn of the loop has its own `i`, and each function remembers its own."],
    ["Predict the error", "`greet(); var greet = () => console.log('hi');` What happens?", "What is the value of `greet` on the first line?", "A TypeError: `greet` is not a function. The name is known, but its value is still `undefined`."],
    ["Order it", "`setTimeout(A, 0); Promise.resolve().then(B).then(C); D();` In which order do they run?", "Now, next, later.", "D, B, C, A. C is added when B finishes, but all microtasks run before the timer."]
  ],
  myths: [
    ["`setTimeout(fn, 0)` runs immediately.", "It runs after the current code and after all waiting microtasks."],
    ["`await` stops the whole program.", "It pauses only that async function. The caller continues."],
    ["`this` depends on where a function is written.", "For normal functions it depends on how they are called. Only arrow functions take it from where they are written."],
    ["A closure saves the value.", "It keeps the variable, so later changes are visible."],
    ["The spread operator copies everything.", "It copies one level. Inner objects are shared."]
  ],
  mistakes: [
    "Guessing the output without following the lines.",
    "Forgetting that the inside of `new Promise` runs immediately.",
    "Treating a method in a variable as if it still belonged to its object.",
    "Saying the answer without the reason."
  ],
  say: "I go through it like the computer would, and I say what I see. First I check the names: var exists as undefined before its line, function declarations are ready, and let or const throw an error if used early. Then closures: a function remembers the variable, not the value, so a var loop gives every callback the same i. Then this: I look at the call, and if nothing is to the left of the dot, strict mode gives undefined, while arrow functions use the this around them. For async code I make three lists. Now is all the plain code, including the inside of new Promise and an async function up to its first await. Next is the microtasks, such as then callbacks and code after await. Later is timers. So a promise callback always prints before a setTimeout with zero, if both are created in the same script. And finally I'd say how I'd rewrite it, because code shouldn't be a puzzle.",
  follow: [
    "If you get stuck, say which idea you think it is about. That alone shows understanding.",
    ["What changes without strict mode in snippet 7?", "`this` becomes the global object, so `this.name` reads a global value, often an empty string in a browser."],
    ["Can microtasks block the page?", "Yes. If they keep adding more, timers, clicks and painting have to wait."],
    ["Where does `requestAnimationFrame` fit?", "It runs before the next paint. It is neither a microtask nor a normal task."],
    ["How do you avoid these surprises at work?", "Use `const` and `let`, arrow callbacks, `===`, TypeScript and lint rules."]
  ],
  check: [
    ["Which four ideas do these snippets test?", "Hoisting, closures, `this`, and the order of work. Values and references come on top."],
    ["In which order do plain code, microtasks and timers run?", "Plain code, then all microtasks, then timers."]
  ],
  quiz: [
    ["What does `console.log(typeof a); var a = 1;` print?", "`undefined`."],
    ["Does code inside `new Promise(...)` run now or later?", "Now. Only the `then` callback waits."],
    ["What is `this` when you call `const f = obj.method; f()` in strict mode?", "`undefined`."],
    ["What is `[10, 9, 1].sort()`?", "`[1, 10, 9]`, because values are compared as text."],
    ["What does `'5' - 2` give?", "The number 3."]
  ],
  runner: [
    {
      q: "What does this print?",
      code: "console.log(typeof a, typeof b);\nvar a = 1;\nfunction b() {}",
      options: ["undefined function", "number function", "undefined undefined"],
      why: "`a` is known but empty. A function declaration is completely ready from the start."
    },
    {
      q: "What does this print?",
      code: "try { greet(); } catch (e) { console.log(e.name); }\nvar greet = () => console.log('hi');",
      options: ["TypeError", "hi", "ReferenceError"],
      why: "The name `greet` exists with the value `undefined`, and calling `undefined` is a TypeError."
    },
    {
      q: "What does this print?",
      code: "const counter = () => { let n = 0; return () => ++n; };\nconst a = counter(), b = counter();\na(); a();\nconsole.log(a(), b());",
      options: ["3 1", "3 3", "1 1"],
      why: "Every call to `counter` creates a new `n`. The two counters do not know each other."
    },
    {
      q: "What does this print?",
      code: "let name = 'Ana';\nconst hello = () => 'Hi ' + name;\nname = 'Bo';\nconsole.log(hello());",
      options: ["Hi Bo", "Hi Ana", "Hi undefined"],
      why: "A function remembers the variable, not the value it had. It is read when the function runs."
    },
    {
      q: "What does this print?",
      code: "'use strict';\nconst user = { name: 'Ana', hi() { return this?.name; } };\nconst hi = user.hi;\nconsole.log(user.hi(), hi());",
      options: ["Ana undefined", "Ana Ana", "undefined undefined"],
      why: "`hi()` has nothing to the left of a dot, so in strict mode `this` is `undefined`."
    },
    {
      q: "What does this print?",
      code: "function who() { return this.id; }\nconst bound = who.bind({ id: 1 });\nconsole.log(bound.call({ id: 2 }), bound.bind({ id: 3 })());",
      options: ["1 1", "2 3", "1 3"],
      why: "A bound function keeps its first `this`. Neither `call` nor a second `bind` changes it."
    },
    {
      q: "What does this print?",
      code: "const first = { tags: ['a'] };\nconst second = { ...first };\nsecond.tags.push('b');\nconsole.log(first.tags.length, first === second);",
      options: ["2 false", "1 false", "2 true"],
      why: "Spread copies one level. The two objects are different, but they share the same inner array."
    },
    {
      q: "What does this print?",
      code: "console.log('5' + 2, '5' - 2);",
      options: ["52 3", "7 3", "52 52"],
      why: "`+` joins as soon as one side is text. `-` always calculates."
    },
    {
      q: "What does this print?",
      code: "console.log([10, 9, 1].sort().join(' '));",
      options: ["1 10 9", "1 9 10", "10 9 1"],
      why: "Without a compare function, `sort` compares the values as text, and \"10\" comes before \"9\"."
    },
    {
      q: "What does this print?",
      code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
      options: ["A D C B", "A B C D", "A C D B"],
      why: "Plain code first (A, D), then microtasks (C), then timers (B)."
    },
    {
      q: "What does this print?",
      code: "new Promise((resolve) => { console.log(1); resolve(); console.log(2); })\n  .then(() => console.log(3));\nconsole.log(4);",
      options: ["1 2 4 3", "1 4 2 3", "4 1 2 3"],
      why: "The inside of `new Promise` runs at once, and `resolve` does not stop it. Only `then` waits."
    },
    {
      q: "What does this print?",
      code: "async function load() { console.log('start'); await null; console.log('after'); }\nload();\nconsole.log('end');",
      options: ["start end after", "start after end", "end start after"],
      why: "An async function runs normally until its first `await`. The rest continues as a microtask."
    },
    {
      q: "What does this print?",
      code: "Promise.reject(new Error('x'))\n  .catch(() => console.log('caught'))\n  .then(() => console.log('done'));",
      options: ["caught done", "done", "caught"],
      why: "`catch` returns a normal value again, so the next `then` runs."
    },
    {
      q: "What does this print?",
      code: "function f() {\n  try { return 'try'; } finally { return 'finally'; }\n}\nconsole.log(f());",
      options: ["finally", "try", "try finally"],
      why: "A `return` in `finally` replaces the earlier one. That is why you should not return there."
    },
    {
      q: "What does this print?",
      code: "console.log(['1', '2', '3'].map(parseInt));",
      options: ["[ 1, NaN, NaN ]", "[ 1, 2, 3 ]", "[ 1, 2, NaN ]"],
      why: "`map` passes the index as a second argument, and `parseInt` reads it as the number base: base 1 does not exist, and \"3\" is not a base 2 digit."
    }
  ],
  keys: [
    "Names, closures, `this`, order: ask them one by one.",
    "Closures keep variables, not values.",
    "Look left of the dot for `this`.",
    "Now, next (microtasks), later (timers)."
  ],
  moreKeys: ["Explain while you go.", "Good code should not be a puzzle."],
  rule: "Be a slow computer: one line at a time, and write down what must wait.",
  portal: {
    good: [
      "Hoisting: `var` is `undefined`, functions are ready, and `let`/`const` throw. Closures keep the variable, not the value.",
      "`this` is what stands left of the dot. Arrow functions take it from outside.",
      "Order: plain code (including inside `new Promise` and up to the first `await`), then all microtasks, then timers."
    ],
    code: { lang: "js", tags: ["javascript", "event loop"], src: "console.log(1);\nsetTimeout(() => console.log(4));\nPromise.resolve().then(() => console.log(3));\nconsole.log(2);   // 1 2 3 4" }
  }
});
