registerGuide("this-rules", {
  id: "this-rules",
  track: "js",
  order: 3,
  level: "Easy",
  title: "How this is determined: call site rules, call/apply/bind and arrow functions",
  concepts: ["javascript", "this", "bind", "arrows"],
  goal: "You will be able to predict what `this` points to in **any** JavaScript call by checking just 4 ordered rules at the call site — plus arrow functions — and fix lost-`this` bugs with `.bind()`, wrappers or arrows. The running example is a greeting method extracted into a callback.",
  expects: "Interviewers test whether you know `this` for regular functions depends on **how it is called** (not where it was written!), while **arrow functions** take `this` from where they were written. They also check `call` vs `apply` vs `bind` and the precedence order (`new` > explicit > implicit > default).",
  ask: [
    "How is `this` determined for a regular function vs an arrow function?",
    "What is the difference between `call`, `apply` and `bind`?",
    "Why does `const fn = obj.greet; fn()` lose `this`?",
    "What order of precedence decides `this` when rules overlap?"
  ],
  words: [
    ["`this`", "A special reference inside a function pointing to the object the function is operating on."],
    ["Call site", "The exact line where a function is **invoked** (with `()`), e.g. `obj.greet()` vs `greet()`."],
    ["Default binding", "Calling a plain function `fn()`: `this` is `undefined` in strict mode (or `window`/`globalThis` in sloppy mode)."],
    ["Implicit binding", "Calling as a method `obj.fn()`: `this` is the object left of the dot (`obj`)."],
    ["Explicit binding", "Forcing `this` using `fn.call(obj, a, b)`, `fn.apply(obj, [a, b])` or `fn.bind(obj)`."],
    ["`new` binding", "Calling `new User('Sam')`: creates a fresh object and sets `this` to it."],
    ["Lexical `this`", "Arrow functions have *no* `this` of their own — they inherit `this` from the surrounding scope where they were written."],
    ["Strict mode", "`'use strict'` (always active in ES modules & classes): prevents plain calls defaulting `this` to `window`."],
    ["Detached method", "Copying `const greet = user.greet` and calling `greet()` later — losing the dot (`user.`) breaks implicit binding!"],
    ["`globalThis`", "The standard cross-environment name for the global object (`window` in browsers, `global` in Node)."],
    ["Prototype method", "A method written on a `class` or constructor prototype, shared once across all instances."],
    ["Partial application", "Pre-filling leading arguments ahead of time with `fn.bind(ctx, firstArg)`."]
  ],
  like: [
    "Who is holding the megaphone right now?",
    "Imagine a regular function is a microphone passed around a stage.",
    [
      ["Regular function (`function`)", "looks at *who pushed the button* at the **call site** (`alice.speak()` → Alice)."],
      ["Detached method (`const s = alice.speak; s()`)", "is dropping the mic on the floor — nobody holds it (`undefined` in strict mode)."],
      ["`call` / `apply` / `bind`", "is handing the mic explicitly to Bob (`call`/`apply` right now; `bind` tapes Bob's name onto it forever)."],
      ["Arrow function (`=>`)", "is a megaphone bolted permanently to the wall where it was built — passing it around never changes whose voice it uses."]
    ]
  ],
  flow: [
    "Is it an arrow function `=>`?",
    "Called with `new`?",
    "Called via `call`/`apply`/`bind`?",
    "Called on an object (`obj.fn()`)?",
    "Plain call → `undefined` (strict)"
  ],
  who: ["lexical (stops!)", "priority 1", "priority 2", "priority 3", "priority 4 (default)"],
  read: "Walk top to bottom and **stop at the first Yes**. That single checklist predicts `this` in 100% of JavaScript code.",
  explain: [
    "Most confusion about `this` disappears the instant you stop looking at *where* a regular function was written and look solely at **how it was called** (the call site).",
    "For regular functions, four rules run in strict precedence order: **`new`** beats **explicit (`call`/`apply`/`bind`)**, which beats **implicit (`obj.fn()`)**, which beats **default (`undefined` in strict mode / `window` in sloppy mode)**.",
    "Arrow functions skip all four rules completely: they capture `this` **lexically** from the enclosing function/scope where they were written. Calling `.call()`, `.apply()` or `.bind()` on an arrow function has zero effect on its `this`!"
  ],
  steps: [
    [
      "Rule 0: Arrow functions use lexical `this`",
      "An arrow function inherits `this` from the closest enclosing non-arrow function (or module top level). `.bind()`/`.call()`/`.apply()` **cannot** change it.",
      "Perfect for callbacks *inside* methods (`setTimeout(() => this.tick(), 100)`), wrong for object methods that expect `this` to be the object."
    ],
    [
      "Rule 1 (highest): `new` binding",
      "Calling `new Counter()` creates a brand-new object, sets `this` to it and returns it (unless the constructor returns another object).",
      "`new` even beats a previously `.bind()`-ed function!"
    ],
    [
      "Rule 2: Explicit binding (`call`, `apply`, `bind`)",
      "`fn.call(ctx, a, b)` invokes immediately with comma-separated args. `fn.apply(ctx, [a, b])` invokes immediately with an array. `fn.bind(ctx, a)` returns a **new** permanently bound function without calling it yet.",
      "Memory trick: **C**all = **C**ommas, **A**pply = **A**rray, **B**ind = returns a **B**ound copy."
    ],
    [
      "Rule 3: Implicit binding (`obj.fn()`)",
      "The object **immediately to the left of the dot** at the call site becomes `this` — in `a.b.fn()`, `this` is `b`, not `a`.",
      "Watch the detached-method trap: `const fn = user.greet; fn()` removes the dot, falling straight to default binding!"
    ],
    [
      "Rule 4 (lowest): Default binding",
      "A bare call `fn()` gives `this === undefined` in strict mode / ES modules / classes — or `globalThis` (`window`) in sloppy non-module scripts.",
      "That's why passing `setTimeout(user.greet, 100)` logs `undefined` instead of `user.name`."
    ],
    [
      "Watch the 'bound twice' rule",
      "Calling `fn.bind(obj1).bind(obj2)()` keeps **`obj1`** forever — the first `.bind()` locks `this` permanently (except when invoked with `new`).",
      "A common senior-level interview twist."
    ]
  ],
  detail: {
    gives: "The 5-step checklist (Arrow → `new` → Explicit → Implicit → Default) predicts `this` deterministically with zero guessing.",
    not: "`.bind()`, `.call()` and `.apply()` cannot rebind an **arrow function's** `this`.",
    cards: {
      3: {
        rows: [
          ["fn.call(ctx, a, b)", "Runs now", "Comma-separated arguments."],
          ["fn.apply(ctx, [a, b])", "Runs now", "Single array of arguments (less needed with `...spread`)."],
          ["fn.bind(ctx, a)", "Returns new fn", "Locks `this` (and optional leading args) for later."]
        ],
        read: "Notice `call` and `apply` execute immediately; `bind` returns a reusable function."
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "Quick prediction table",
      head: ["Call pattern", "`this` (strict mode)"],
      rows: [
        ["`user.greet()`", "`user` (implicit)"],
        ["`const g = user.greet; g()`", "`undefined` (lost dot → default)"],
        ["`setTimeout(user.greet, 0)`", "`undefined` / `window` (passed detached!)"],
        ["`setTimeout(() => user.greet(), 0)`", "`user` (called with dot!)"],
        ["`user.greet.call(other)`", "`other` (explicit)"],
        ["`const arrow = () => this; arrow.call(other)`", "Outer lexical `this` (ignores `call`!)"],
        ["`new User('Sam')`", "Newly created `User` instance"]
      ],
      note: "Modern JS classes run in **strict mode automatically**, so detached class methods always get `this === undefined`."
    }
  ],
  more: {
    3: {
      how: "Verify `call`, `apply` and `bind` side by side in Node/Console.",
      lang: "js",
      code: "function intro(role, city) { return `${this.name}: ${role} in ${city}`; }\nconst sam = { name: 'Sam' };\nconsole.log(intro.call(sam, 'FE', 'London'));\nconsole.log(intro.apply(sam, ['FE', 'London']));\nconsole.log(intro.bind(sam, 'FE')('London'));",
      out: "Sam: FE in London\nSam: FE in London\nSam: FE in London",
      see: "All three produce the exact same string — only the invocation timing and arg passing differ."
    },
    4: {
      trade: "In event handlers/classes, arrow class fields (`onClick = () => ...`) preserve `this` neatly, at the cost of creating one function per instance instead of sharing one on the prototype."
    }
  },
  staff: [
    "In modern React function components and hooks, `this` rarely appears — **yet** it still hits teams in three real places: writing/consuming JS utility libraries (`debounce`/`throttle` must preserve `this` via `fn.apply(this, args)`!), class-based Error Boundaries or custom elements, and DOM event listeners.",
    "Remember **DOM `addEventListener`**: inside a regular function listener, `this` equals `event.currentTarget`; inside an arrow listener, `this` is the enclosing lexical scope (usually `undefined`).",
    "Understand the memory trade-off of `class` methods vs arrow class fields: `greet() {}` lives once on `User.prototype` (shared by 10,000 instances); `greet = () => {}` allocates a brand-new closure on *every single instance*.",
    "Beware chained `obj.a?.b()` with optional chaining — calling `(obj?.greet)()` detaches the method reference and loses `this`, whereas `obj?.greet()` preserves `obj`!"
  ],
  deeper: {
    titles: [
      "Where `this` still bites modern apps",
      "DOM listener `this` vs arrow listeners",
      "Prototype method vs arrow field memory",
      "Optional chaining `(a?.b)()` loses `this`"
    ],
    next: ["var-let-const", "closures", "debounce"]
  },
  practice: {
    title: "Fixing lost `this` cleanly",
    after: 1,
    points: [
      ["Pass a wrapper arrow", "`setTimeout(() => timer.tick(), 100)` keeps the dot intact."],
      ["Use `.bind()` once", "Save `const tick = timer.tick.bind(timer)` instead of binding on every render."],
      ["Forward `this` in wrappers", "In `debounce`/`throttle`, always invoke `fn.apply(this, args)` instead of `fn(...args)`."]
    ]
  },
  senior: {
    layers: {
      title: "Real-world `this` bugs",
      head: ["Bug", "Cause", "Fix"],
      rows: [
        ["`Cannot read properties of undefined` in callback", "Detached method passed as `cb(obj.method)`", "Wrap `() => obj.method()` or `.bind(obj)`"],
        ["Object arrow method sees `undefined`", "Used `greet: () => this.name` on literal", "Use method shorthand `greet() { return this.name; }`"],
        ["`debounce` breaks method on object", "Called `fn(...args)` instead of `fn.apply(this, args)`", "Use regular returned `function(...args)` + `.apply(this, args)`"],
        ["`.bind(a).bind(b)()` still sees `a`", "First `bind` locks `this` permanently", "Bind the original function, never a bound copy"],
        ["`arrow.call(obj)` ignores `obj`", "Arrow functions ignore explicit binding", "Use a regular `function` if callers supply `this`"]
      ],
      note: "Method shorthand `{ greet() {} }` is a regular function (dynamic `this`); `{ greet: () => {} }` is an arrow (outer `this`)."
    },
    groups: [
      [
        "Bonus: partial application with `bind`",
        [
          ["Pre-fill arguments", "`const logErr = log.bind(null, 'ERROR');` locks the first argument cleanly."]
        ]
      ]
    ],
    measure: [
      "**Test wrapped utilities:** verify `obj.debounced()` receives `this === obj` inside unit tests."
    ],
    code: {
      lang: "js",
      src: "function greet() { return this.name; }\nconst b1 = greet.bind({ name: 'First' });\nconst b2 = b1.bind({ name: 'Second' });\nconsole.log(b2());",
      see: "`First` — a bound function can never be rebound by a second `.bind()`."
    },
    add: "Senior engineers trace `this` deterministically via the 5-step rule list, know double-`.bind()` locks to the first context, forward `this` in utilities like `debounce`, know the memory difference between prototype methods and arrow class fields, and catch `(obj?.fn)()` detaching `this`."
  },
  sources: [
    ["MDN: `this` operator", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this"],
    ["MDN: `Function.prototype.bind()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind"],
    ["javascript.info: Object methods, `this`", "https://javascript.info/object-methods"]
  ],
  code: `'use strict';
const user = {
  name: 'Sam',
  greet() { return 'Hi ' + this?.name; },
  arrowGreet: () => 'Hi ' + this?.name
};

console.log('1. implicit:', user.greet());
const detached = user.greet;
console.log('2. detached:', detached());
console.log('3. explicit:', detached.call({ name: 'Ava' }));
console.log('4. bound:   ', detached.bind({ name: 'Bo' })());
console.log('5. arrow:   ', user.arrowGreet());`,
  walk: [
    "`user.greet()` has `user` left of the dot → `'Hi Sam'`.",
    "`detached()` drops the dot in strict mode → `this` is `undefined` → `'Hi undefined'`.",
    "`.call({ name: 'Ava' })` sets `this` explicitly for that call → `'Hi Ava'`.",
    "`.bind({ name: 'Bo' })` returns a new function permanently bound to `Bo` → `'Hi Bo'`.",
    "`arrowGreet` ignores `user.` completely and reads outer module `this` (`undefined`)."
  ],
  blocks: {
    main: ["javascript", "all this binding rules in 10 lines"],
    intro: "Run the main comparison first, then verify double-`bind` and arrow callbacks inside methods.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why arrow callbacks shine INSIDE regular methods",
        src: "const team = {\n  name: 'Platform',\n  members: ['Sam', 'Ava'],\n  list() {\n    return this.members.map(m => `${m} (${this.name})`);\n  }\n};\nconsole.log(team.list());",
        out: "[ 'Sam (Platform)', 'Ava (Platform)' ]",
        notes: [
          "The outer `list()` is a regular method (`this === team`), and the inner arrow inherits `team` cleanly!"
        ]
      },
      {
        lang: "javascript",
        title: "double bind stays locked to the first object",
        src: "function who() { return this.name; }\nconst once = who.bind({ name: 'First' });\nconst twice = once.bind({ name: 'Second' });\nconsole.log(twice());",
        out: "First",
        notes: [
          "Once `.bind()` wraps a function, later `.call()`, `.apply()` or `.bind()` calls cannot change its `this`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "call", label: "How is it called?", options: ["obj.fn()", "const f = obj.fn; f() (strict)", "obj.fn.call(other)", "obj.fn.bind(a).bind(b)()", "new User()", "arrow.call(other)"] }
    ],
    run: v => {
      const m = {
        "obj.fn()": "<b><code>this === obj</code></b> (Implicit binding: left of the dot).",
        "const f = obj.fn; f() (strict)": "<b><code>this === undefined</code></b> (Dot lost → default binding in strict mode).",
        "obj.fn.call(other)": "<b><code>this === other</code></b> (Explicit binding beats implicit!).",
        "obj.fn.bind(a).bind(b)()": "<b><code>this === a</code></b> (First <code>bind</code> wins permanently).",
        "new User()": "<b><code>this === new instance</code></b> (<code>new</code> binding has highest precedence among regular functions).",
        "arrow.call(other)": "<b>Outer lexical <code>this</code></b> (Arrow functions ignore <code>call</code>/<code>apply</code>/<code>bind</code> completely!)."
      };
      return m[v.call];
    }
  },
  exercises: [
    [
      "Fix a broken timer callback",
      "`setTimeout(counter.increment, 100)` logs `NaN` because `this.count` is `undefined`. Show two clean fixes.",
      "Preserve the dot or bind explicitly.",
      "Fix 1: `setTimeout(() => counter.increment(), 100)`. Fix 2: `setTimeout(counter.increment.bind(counter), 100)`."
    ],
    [
      "Spot the arrow method bug",
      "Why does `const cat = { name: 'Milo', speak: () => this.name }; cat.speak()` return `undefined`?",
      "Where did the arrow capture `this` from?",
      "The object literal `{}` does **not** create a `this` scope, so the arrow captured outer/global `this`. Use `speak() { return this.name; }`."
    ],
    [
      "Preserve `this` inside a wrapper",
      "A `debounce` helper returns `(...args) => { ... fn(...args); }`. Why does it break when attached as an object method?",
      "Think about both the wrapper function and how `fn` is called.",
      "Return a regular `function (...args)` and call `fn.apply(this, args)` so the caller's `this` is forwarded."
    ]
  ],
  myths: [
    ["`this` always refers to the function itself.", "It refers to the execution context determined at the call site (or lexically for arrows)."],
    ["Object literals `{ ... }` create a `this` scope for arrow methods.", "They do not — arrow methods capture outer module/window `this`."],
    ["`.bind(other)` works on arrow functions.", "Arrows have no `this` of their own; `call`/`apply`/`bind` silently ignore the context argument."],
    ["Calling `.bind(a).bind(b)` switches `this` to `b`.", "The first `.bind(a)` wins permanently (except under `new`)."],
    ["`const f = obj.fn; f()` still remembers `obj`.", "Copying the reference loses the dot, falling back to `undefined` (strict) or `window`."]
  ],
  mistakes: [
    "Writing object methods as arrow functions when they read `this`.",
    "Passing `obj.method` directly to `setTimeout` or `addEventListener` without wrapping/binding.",
    "Forgetting `fn.apply(this, args)` when writing wrappers like `debounce`/`throttle`.",
    "Confusing `call` (comma args) and `apply` (array args)."
  ],
  say: "For regular functions, this is decided by how the function is called, in strict precedence: new beats explicit call, apply or bind, which beats implicit object-left-of-the-dot calls, which beats default binding — undefined in strict mode or global otherwise. Detaching a method like const fn = obj.greet loses the dot and therefore loses this. Arrow functions skip all of those rules and capture this lexically from where they were written, so call, apply and bind cannot change it.",
  follow: [
    "call and apply invoke immediately with comma-separated or array arguments, while bind returns a permanently bound copy — and a second bind cannot override the first. In modern React hooks this appears less, yet it still matters in utilities like debounce that must forward this with apply, in DOM event listeners, and in class field memory trade-offs.",
    ["Difference between `call`, `apply` and `bind`?", "`call` runs now with comma args, `apply` runs now with an array of args, `bind` returns a new function with `this` locked for later."],
    ["What does `fn.bind(a).bind(b)()` use as `this`?", "`a` — once bound, a function cannot be rebound by another `.bind()`."],
    ["Why does `const fn = obj.m; fn()` lose `this`?", "Without `obj.` at the call site, JS falls back to default binding (`undefined` in strict mode)."],
    ["When is an arrow function ideal vs wrong for `this`?", "Ideal for callbacks *inside* methods (`items.map(() => this.x)`); wrong as an object method itself or a utility wrapper that must forward dynamic `this`."]
  ],
  check: [
    ["What decides `this` inside a regular function?", "The call site — *how* it is called, not where it was defined."],
    ["Can `.call(obj)` change `this` inside an arrow function?", "No — arrow functions always keep their lexical `this`."]
  ],
  quiz: [
    ["Which runs immediately with an array of arguments: `call`, `apply` or `bind`?", "`apply`."],
    ["In strict mode, what is `this` inside a plain `fn()` call?", "`undefined`."],
    ["Between `new` and `.bind()`, which wins?", "`new` binding."],
    ["Why use `fn.apply(this, args)` inside `debounce`?", "So calling `obj.debouncedSearch()` forwards `obj` as `this` to `fn`."]
  ],
  keys: [
    "Regular functions check the **call site**: `new` > `call`/`apply`/`bind` > `obj.fn()` > default.",
    "Detaching `obj.fn` loses implicit binding (`undefined` in strict mode).",
    "Arrow functions capture **lexical `this`** — `call`/`apply`/`bind` cannot change it.",
    "`call` = commas (now), `apply` = array (now), `bind` = returns bound function (first wins)."
  ],
  moreKeys: [
    "Forward `this` via `fn.apply(this, args)` in helpers like `debounce`/`throttle`.",
    "Use arrows for callbacks inside methods, regular method syntax on objects."
  ],
  rule: "Ask *arrow or regular?* — arrow looks **where it was written**; regular looks **left of the dot (or `call`/`bind`/`new`) at the call site**.",
  portal: {
    good: [
      "Precedence for regular functions: `new` > `call`/`apply`/`bind` > `obj.fn()` > default (`undefined` in strict mode).",
      "Arrow functions capture lexical `this` from where they were written; `call`/`apply`/`bind` cannot override it.",
      "`call` takes comma args (runs now), `apply` takes an array (runs now), `bind` returns a permanently bound copy."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "this", "bind", "arrows"],
      src: "'use strict';\nconst user = { name: 'Sam', greet() { return 'Hi ' + this?.name; } };\nconst detached = user.greet;\nconsole.log(user.greet(), detached(), detached.call({ name: 'Ava' }));"
    }
  }
});
