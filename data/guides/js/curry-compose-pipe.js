registerGuide("curry-compose-pipe", {
  id: "curry-compose-pipe",
  track: "js",
  order: 15,
  level: "Medium",
  title: "Implement curry, compose and pipe, and know when they help",
  concepts: ["javascript", "functional", "closures", "helpers"],
  goal: "You will be able to write `curry`, `compose` and `pipe` cleanly from memory — preserving `this` and multi-arg batches — explain left-to-right vs right-to-left flow, and know honestly when plain readable code beats clever functional chains. The running example is transforming user prices and search queries.",
  expects: "Interviewers test closure fluency and judgement: coding `curry` using `fn.length`, writing `pipe` (`reduce`) and `compose` (`reduceRight`) cleanly, handling initial multi-arg calls, and recognising that **readability and TypeScript ergonomics** decide when to use them (or skip them).",
  ask: [
    "What are currying, `compose` and `pipe` in plain English?",
    "Implement `curry(fn)` so `add(1)(2)(3)`, `add(1, 2)(3)` and `add(1, 2, 3)` all work.",
    "Implement `pipe(...fns)` and `compose(...fns)` — how do they differ?",
    "When do they actually help in real frontend code, and when do they hurt?"
  ],
  words: [
    ["Arity", "The number of declared required parameters a function expects (`fn.length`)."],
    ["Currying", "Turning `fn(a, b, c)` into a chain of calls that collects args until `fn.length` are gathered."],
    ["Partial application", "Pre-filling *some* arguments ahead of time (e.g. `const addTax = multiply(1.2)`)."],
    ["Higher-order function", "A function accepting or returning another function."],
    ["`pipe(...fns)`", "Runs functions **left → right**, passing each return value into the next (`pipe(trim, lower, slug)`)."],
    ["`compose(...fns)`", "Runs functions **right → left** (matching math `f(g(x))`)."],
    ["Pure function", "Deterministic output from inputs with zero external side effects — ideal for pipelines."],
    ["Point-free style", "Writing `items.map(trim)` instead of `items.map(x => trim(x))`."],
    ["Default/rest parameter trap", "`fn.length` **stops counting** at the first default (`b = 1`) or rest (`...rest`) parameter!"],
    ["`reduce` / `reduceRight`", "Array folds powering `pipe` (`reduce`) and `compose` (`reduceRight`)."],
    ["Stack trace clarity", "How readable errors remain when something crashes inside a nested helper."],
    ["Closure", "Holds the collected `args` array between curried calls."]
  ],
  like: [
    "An assembly line vs Russian dolls",
    "Think of data transformations as stations on a conveyor belt.",
    [
      ["`pipe(trim, lower, slug)`", "is a **conveyor belt moving left to right**: raw text enters `trim`, moves to `lower`, exits `slug`."],
      ["`compose(slug, lower, trim)`", "is **nested parentheses `slug(lower(trim(x)))`** read from the inside out (right to left)."],
      ["`curry(tax)`", "is a **stamp machine** that lets you lock in `'20% VAT'` once (`const addVat = tax(0.2)`), then stamp prices all day."]
    ]
  ],
  flow: [
    "Check `args.length >= fn.length`",
    "Enough args? Call `fn.apply(this, args)`",
    "Missing args? Return collecting closure",
    "`pipe`: fold left → right (`reduce`)",
    "`compose`: fold right → left (`reduceRight`)"
  ],
  who: ["arity check", "invoke", "partial call", "human order", "math order"],
  read: "Always prefer **`pipe`** over `compose` for day-to-day application code — almost every engineer reads top-to-bottom and left-to-right faster.",
  explain: [
    "**Currying** transforms `fn(a, b, c)` so callers can supply arguments across multiple calls until all required arguments arrive (`fn.length`). That lets you pre-configure reusable helpers like `const formatUSD = formatPrice('en-US', 'USD')`.",
    "**`pipe`** and **`compose`** combine small single-argument pure functions into one pipeline so you avoid deeply nested calls like `encode(slugify(lowercase(trim(text))))`. `pipe` runs left-to-right (`reduce`); `compose` runs right-to-left (`reduceRight`).",
    "Good judgement matters most: in TypeScript/React teams, **3 short named variables** often beat a clever 6-step curried pipeline because types stay inferred, breakpoints land cleanly, and stack traces stay obvious."
  ],
  steps: [
    [
      "Implement `curry(fn)` using `fn.length`",
      "Return a regular `function curried(...args)`. If `args.length >= fn.length`, execute `fn.apply(this, args)`; otherwise return `function (...next) { return curried.apply(this, args.concat(next)); }`.",
      "Using regular functions (not arrows) preserves `this`, and `args.concat(next)` ensures calling a partially applied function **twice** never mutates the saved `args` array!"
    ],
    [
      "Know `fn.length` limits",
      "`fn.length` ignores rest parameters (`...rest`) and stops counting at the first parameter with a default value (`(a, b = 2, c) => ...` has `length === 1`!).",
      "If you need explicit arity for variadic/defaulted functions, accept an optional `arity = fn.length` parameter."
    ],
    [
      "Implement `pipe(...fns)`",
      "`const pipe = (...fns) => (...args) => fns.reduce((val, fn, i) => i === 0 ? fn(...val) : fn(val), args);` (or simple single-arg `x => fns.reduce((v, fn) => fn(v), x)`).",
      "Handling `...args` cleanly on the first step lets `pipe(add, double)(2, 3)` return `10`."
    ],
    [
      "Implement `compose(...fns)`",
      "Flip `reduce` to `reduceRight` (remembering `i === fns.length - 1` receives the initial `...args`).",
      "Also check empty pipelines: `pipe()(x)` returns `x` (the identity value) naturally when using `x => fns.reduce((v, fn) => fn(v), x)`."
    ],
    [
      "Spot where they genuinely shine",
      "Redux/Express **middleware chains** (`compose`), text/URL sanitisation pipelines (`pipe`), reusable validators/filters (`curry`: `hasRole('admin')`), and event handler factories.",
      "Best when every step is pure, small and shares one clear data type."
    ],
    [
      "Spot when plain code is better",
      "Skip heavy currying/point-free chains when mixing async steps, multiple arguments, branching logic or complex TypeScript generics.",
      "Three plain lines are trivial to debug with breakpoints; a broken curried chain produces noisy stack frames."
    ]
  ],
  detail: {
    gives: "`curry`, `pipe` and `compose` turn nested calls and repetitive wrapper closures into concise, reusable building blocks.",
    not: "`curry` based on `fn.length` does **not** automatically work on functions using default parameters or `...rest` args without passing an explicit arity.",
    cards: {
      1: {
        rows: [
          ["curry(add)(1)(2)(3)", "6", "One argument per call."],
          ["curry(add)(1, 2)(3)", "6", "Batched arguments allowed too."],
          ["const inc = curry(add)(1, 0)", "Reusable", "`inc(5)` → `6`, `inc(9)` → `10` (no mutation!)."]
        ],
        read: "Notice **`args.concat(next)`** creates a fresh array every time, so calling `inc(5)` then `inc(9)` never corrupts `inc`!"
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "`pipe` vs `compose` vs plain code",
      head: ["Approach", "Reading order", "Debugging & TS ergonomics", "Best for"],
      rows: [
        ["`pipe(a, b, c)(x)`", "Left → right", "Good (straightforward flow)", "Data/text transforms, parsers"],
        ["`compose(c, b, a)(x)`", "Right → left", "Harder to scan", "Redux enhancers, middleware, math"],
        ["Plain named variables", "Top → bottom", "**Best** (easy breakpoints + types)", "Most everyday React/app code"]
      ],
      note: "The classic JS point-free bug: `['1', '2', '3'].map(parseInt)` calls `parseInt('2', 1)` → **`NaN`** because `map` passes `(value, index)`!"
    }
  ],
  more: {
    2: {
      how: "Check `fn.length` surprises in Node/Console right now.",
      lang: "js",
      code: "const a = (x, y, z) => x + y + z;\nconst b = (x, y = 2, z = 3) => x + y + z;\nconst c = (x, ...rest) => x;\nconsole.log(a.length, b.length, c.length);",
      out: "3 1 1",
      see: "`b.length` stopped at `y = 2` (returns `1`), and `c.length` ignored `...rest` (returns `1`)!"
    },
    5: {
      trade: "Remember the `['1', '2', '3'].map(parseInt)` trap — wrapping explicitly as `x => parseInt(x, 10)` avoids hidden extra arguments."
    }
  },
  staff: [
    "In interviews, **show restraint**: knowing how to implement `curry`/`compose`/`pipe` proves strong closure fundamentals, *and* saying 'in a TypeScript codebase I usually prefer plain variables or `pipe` over deep currying' signals mature engineering judgement.",
    "Remember **`map(parseInt)`** as the textbook warning against blind point-free style: functions passed directly to `.map()` receive `(value, index, array)` instead of just `(value)`.",
    "If you need **`asyncPipe`**, switching `reduce` to `fns.reduce((p, fn) => p.then(fn), Promise.resolve(input))` turns any list of async steps into a clean sequential pipeline.",
    "For TypeScript, typing arbitrary-length variadic `curry` is notoriously gnarly — prefer explicit small factory functions (`const makeAdder = (a: number) => (b: number) => a + b`) unless you use a dedicated library."
  ],
  deeper: {
    titles: [
      "Maturity = knowing when NOT to curry",
      "The `['1', '2', '3'].map(parseInt)` lesson",
      "Async pipelines with `reduce`",
      "TypeScript ergonomics of `curry`"
    ],
    next: ["closures", "map-filter-reduce-spec", "this-rules"]
  },
  practice: {
    title: "Quick self-tests",
    after: 1,
    points: [
      ["Reuse partial function twice", "Save `const add10 = curryAdd(10);` and verify `add10(1)(2)` AND `add10(5)(5)` both work cleanly."],
      ["Multi-arg first call", "`pipe(add, double)(2, 3)` → `10`."],
      ["Empty `pipe()(42)`", "Returns `42` cleanly."]
    ]
  },
  senior: {
    layers: {
      title: "Bugs in curry/compose/pipe",
      head: ["Bug", "Symptom", "Fix"],
      rows: [
        ["Mutated saved `args` array", "2nd call to partial fn sees leftover args", "Use `args.concat(next)` / `[...args, ...next]`"],
        ["Relied on `fn.length` with defaults", "Fires prematurely on `(a, b = 1, c)`", "Accept optional explicit `arity = fn.length`"],
        ["Ignored multi-arg start in `pipe`", "`pipe(add, double)(2, 3)` gives `NaN`", "Pass `...args` into first function"],
        ["Blind point-free `map(parseInt)`", "Returns `[1, NaN, NaN]`", "Pass explicit arrow `x => parseInt(x, 10)`"],
        ["Arrow wrappers dropped `this`", "Curried method loses object `this`", "Use regular `function` + `.apply(this, ...)`"]
      ],
      note: "The `args.push(...)` mutation bug breaks reusable partial functions immediately — always use `concat` or spread."
    },
    groups: [
      [
        "Clean `asyncPipe`",
        [
          ["One-liner", "`const pipeAsync = (...fns) => x => fns.reduce((p, fn) => p.then(fn), Promise.resolve(x));`"]
        ]
      ]
    ],
    measure: [
      "**Test reuse + arity + `this`:** assert single, batched, repeated partial calls and multi-arg start."
    ],
    code: {
      lang: "js",
      src: "console.log(['1', '2', '3'].map(parseInt));\nconsole.log(['1', '2', '3'].map(x => parseInt(x, 10)));",
      see: "`[ 1, NaN, NaN ]` vs `[ 1, 2, 3 ]` — why explicit arrows often beat blind point-free style."
    },
    add: "Senior engineers code `curry` (non-mutating, `this`-safe, aware of `fn.length` limits) and `pipe`/`compose` cleanly, flag `map(parseInt)`, handle `asyncPipe`, and explicitly weigh readability and TypeScript inference before choosing clever functional chains."
  },
  sources: [
    ["MDN: `Function.length`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length"],
    ["MDN: `Array.prototype.reduceRight()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduceRight"],
    ["javascript.info: Currying", "https://javascript.info/currying-partials"]
  ],
  code: `function curry(fn, arity = fn.length) {
  return function curried(...args) {
    if (args.length >= arity) {
      return fn.apply(this, args);
    }
    return function (...next) {
      return curried.apply(this, args.concat(next));
    };
  };
}

const pipe = (...fns) => (...args) =>
  fns.reduce((val, fn, i) => (i === 0 ? fn(...val) : fn(val)), args);

const compose = (...fns) => (...args) =>
  fns.reduceRight((val, fn, i) => (i === fns.length - 1 ? fn(...val) : fn(val)), args);

const add3 = (a, b, c) => a + b + c;
const curried = curry(add3);
const add10 = curried(10);
console.log('curry:', curried(1)(2)(3), curried(1, 2)(3), add10(1)(2), add10(5)(5));

const trim = s => s.trim();
const lower = s => s.toLowerCase();
const slug = s => s.replace(/\\s+/g, '-');
console.log('pipe:   ', pipe(trim, lower, slug)('  Hello World  '));
console.log('compose:', compose(slug, lower, trim)('  Hello World  '));`,
  walk: [
    "`curry` accepts optional `arity` so functions with default/rest params still work cleanly.",
    "`args.concat(next)` never mutates saved args, so `add10(1)(2)` and `add10(5)(5)` stay independent.",
    "`pipe` runs `trim` → `lower` → `slug` left-to-right using `reduce`.",
    "`compose` runs the exact same chain right-to-left using `reduceRight`."
  ],
  blocks: {
    main: ["javascript", "curry, pipe & compose with multi-arg & reuse"],
    intro: "Run the three helpers directly, then test `pipe` with a multi-argument first function.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "multi-arg first function in pipe",
        cont: true,
        src: "const add = (a, b) => a + b;\nconst double = n => n * 2;\nconsole.log(pipe(add, double)(2, 3));\nconsole.log(compose(double, add)(2, 3));",
        out: "10\n10",
        notes: [
          "Only the *first* function in the pipeline can accept multiple arguments; every later function receives the single return value before it."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "text", label: "Input text", text: "  Hello Frontend World  " },
      { id: "mode", label: "Order", options: ["pipe(trim, lower, slug)", "compose(slug, lower, trim)"] }
    ],
    run: v => {
      const s1 = v.text.trim();
      const s2 = s1.toLowerCase();
      const s3 = s2.replace(/\s+/g, "-");
      return `<b>${esc(v.mode)}</b><ol><li><code>trim</code> → <code>${esc(JSON.stringify(s1))}</code></li><li><code>lower</code> → <code>${esc(JSON.stringify(s2))}</code></li><li><code>slug</code> → <code>${esc(JSON.stringify(s3))}</code></li></ol>`;
    }
  },
  exercises: [
    [
      "Why does `['1', '2', '3'].map(parseInt)` fail?",
      "Trace the exact arguments `.map()` passes to `parseInt`.",
      "`map` passes `(value, index, array)`.",
      "It calls `parseInt('1', 0)` → `1`, `parseInt('2', 1)` → `NaN`, `parseInt('3', 2)` → `NaN`!"
    ],
    [
      "Spot the mutation bug in `curry`",
      "If `next` ran `args.push(...next)`, what happens when reusing `const add10 = curried(10)` twice?",
      "Both calls share the exact same `args` array.",
      "The second call inherits leftover arguments from the first! Always use `args.concat(next)`."
    ],
    [
      "Fix `fn.length` with defaults",
      "What is `((a, b = 10, c = 20) => a + b + c).length`?",
      "Where does `Function.length` stop?",
      "`1` — it stops counting at the first default parameter."
    ]
  ],
  myths: [
    ["Currying and partial application are the exact same thing.", "Currying transforms an n-arg function into a chain accepting args until arity is met; partial application pre-fills *some* args once and returns the remaining function."],
    ["`fn.length` always counts every declared parameter.", "It stops at the first default parameter and ignores `...rest` parameters."],
    ["`pipe` and `compose` are always cleaner than local variables.", "For async/branching/complex TS logic, plain named variables are often far easier to read and debug."],
    ["Point-free `arr.map(parseInt)` is cleaner than `arr.map(x => parseInt(x, 10))`.", "It is a classic bug (`[1, NaN, NaN]`) because `.map` passes `(value, index)`."],
    ["`compose` runs left to right.", "`compose` runs **right to left**; `pipe` runs **left to right**."]
  ],
  mistakes: [
    "Mutating `args` with `.push()` inside `curry` instead of `.concat()`.",
    "Confusing `pipe` (left → right) with `compose` (right → left).",
    "Forgetting `fn.length` stops at default and rest parameters.",
    "Forcing point-free curried pipelines where 3 plain lines read better."
  ],
  say: "Currying transforms a multi-argument function into nested calls collecting arguments via a closure until arity is reached — using concat so reused partial functions never mutate shared state, and noting fn.length stops at default or rest parameters. pipe runs functions left to right via reduce, while compose runs right to left via reduceRight, which makes pipe easier to read for everyday transforms. They shine for pure reusable helpers and middleware chains, though in TypeScript and React I stick to plain named variables whenever logic branches or clarity suffers.",
  follow: [
    "I always watch out for the classic point-free bug — map(parseInt) returning NaN because map passes the array index as the radix — and know async pipelines are just reduce chained with .then starting from Promise.resolve.",
    ["Difference between `pipe` and `compose`?", "`pipe` executes left → right (`reduce`); `compose` executes right → left (`reduceRight`)."],
    ["Why does `curry` use `args.concat(next)` instead of `args.push`?", "So calling a saved partial function multiple times never contaminates its stored arguments."],
    ["What does `Function.length` return for `(a, b = 1, c) => {}`?", "`1` — it stops counting at the first parameter with a default value."],
    ["When would you skip `curry`?", "In complex TypeScript signatures, async branching flows or anywhere plain factory arrows read far more clearly."]
  ],
  check: [
    ["Which runs left-to-right: `pipe` or `compose`?", "`pipe`."],
    ["What does `['1', '2', '3'].map(parseInt)` return?", "`[1, NaN, NaN]`."]
  ],
  quiz: [
    ["Which array method powers `compose`?", "`reduceRight`."],
    ["What is `((a, ...rest) => a).length`?", "`1` (`...rest` is excluded)."],
    ["How do you prevent `curry` partial calls from polluting each other?", "Create a new array with `args.concat(next)` (or spread) instead of `.push()`."],
    ["What should `pipe()(42)` return?", "`42` (identity)."]
  ],
  keys: [
    "`curry`: gather args via closure until `args.length >= arity` (`concat`, never `push`).",
    "`pipe` = left → right (`reduce`); `compose` = right → left (`reduceRight`).",
    "`fn.length` stops at the first default param and excludes `...rest`.",
    "Skip heavy currying when plain variables or TS arrows read cleaner."
  ],
  moreKeys: [
    "Watch `['1', '2', '3'].map(parseInt)` → `[1, NaN, NaN]`.",
    "`pipeAsync` is just `reduce((p, fn) => p.then(fn), Promise.resolve(x))`."
  ],
  rule: "Use `pipe` and small factories when they make data flow clearer — never just to look clever.",
  portal: {
    good: [
      "`curry` collects args in a closure until `arity` (`fn.length`, using `concat` so partials stay pure).",
      "`pipe` runs left → right (`reduce`); `compose` runs right → left (`reduceRight`).",
      "Avoid blind point-free (`map(parseInt)`) and skip heavy currying when plain variables read better."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "functional", "closures", "helpers"],
      src: "const pipe = (...fns) => x => fns.reduce((v, fn) => fn(v), x);\nconst compose = (...fns) => x => fns.reduceRight((v, fn) => fn(v), x);"
    }
  }
});
