registerGuide("prototypes-classes", {
  id: "prototypes-classes",
  track: "js",
  order: 5,
  level: "Easy",
  title: "Prototypal inheritance and what the class keyword really creates",
  concepts: ["javascript", "prototypes", "classes", "inheritance"],
  goal: "You will be able to trace the prototype chain on any object, explain what `new` does in 4 exact steps, show what `class` and `extends` actually desugar to, and avoid mutating `Object.prototype` or deep inheritance trees. The running example is a `User` and `Admin` model.",
  expects: "Interviewers want to confirm you know JavaScript uses **delegation via prototypes** (not classical class copying), that `class` is mostly cleaner syntax over constructor functions and prototypes, what `Object.getPrototypeOf` and `hasOwn` do, and why teams prefer composition over deep `extends` hierarchies.",
  ask: [
    "How does prototypal inheritance work in JavaScript?",
    "What does the `class` keyword actually create under the hood?",
    "What happens step by step when you call `new User('Sam')`?",
    "When should you prefer composition over `extends` inheritance?"
  ],
  words: [
    ["Prototype", "Another object that an object delegates failed property lookups to (its hidden `[[Prototype]]` link)."],
    ["Prototype chain", "The linked list of prototypes JS climbs until finding a property or hitting `null`."],
    ["`__proto__` vs `prototype`", "`obj.__proto__` (better: `Object.getPrototypeOf(obj)`) is an instance's link. `Fn.prototype` is the shared object new instances will link to."],
    ["Delegation", "Asking another object along the prototype chain to supply a missing method instead of copying it onto every instance."],
    ["Shadowing", "Defining an own property with the same name as a prototype property, hiding the inherited one."],
    ["Own property", "A property living directly on the object itself (check safely with `Object.hasOwn(obj, 'key')`)."],
    ["Constructor function", "A regular function invoked with `new` to create and initialise an instance."],
    ["`class` syntax", "ES6 syntax wrapping constructor functions and prototype wiring in a cleaner, strict-mode declaration."],
    ["`extends` / `super`", "Sets up prototype inheritance between a subclass and parent class (`super()` initialises parent `this`)."],
    ["`instanceof`", "Checks whether `Constructor.prototype` appears anywhere along an object's prototype chain."],
    ["`Object.create(proto)`", "Creates a brand-new empty object whose `[[Prototype]]` points straight to `proto`."],
    ["Composition", "Combining small independent functions or objects ('has-a') instead of building rigid class trees ('is-a')."]
  ],
  like: [
    "A shared reference manual on every office desk",
    "Imagine 1,000 employees sharing one handbook on the shelf.",
    [
      ["Own properties (`this.name`)", "are each person's own desk nametag — unique to every instance."],
      ["Prototype (`User.prototype`)", "is the single shared handbook of methods (`greet`, `logout`) everyone reads instead of printing 1,000 copies."],
      ["Prototype chain", "is checking your desk → team shelf (`Admin.prototype`) → company shelf (`User.prototype`) → general policy (`Object.prototype`) → `null`."],
      ["`class`", "is simply a neat folder label wrapping the exact same shared handbook system."]
    ]
  ],
  flow: [
    "Read `admin.greet()`",
    "Check own properties on `admin`",
    "Climb to `Admin.prototype`",
    "Climb to `User.prototype` (found!)",
    "Call `greet` with `this === admin`"
  ],
  who: ["lookup starts", "miss", "miss", "hit (shared)", "dynamic `this`"],
  read: "When a method is found higher on the chain, JavaScript still executes it with **`this` set to the original object** (`admin`), not the prototype.",
  explain: [
    "Unlike Java or C++, JavaScript does not copy methods onto every object created from a class. Every object holds a hidden link (`[[Prototype]]`) to another object — when a property lookup misses, JS follows that link until it finds the property or hits `null`.",
    "The ES6 **`class` keyword** did *not* replace prototypes; it is cleaner, safer syntax over constructor functions and prototype linking — adding automatic strict mode, preventing calls without `new`, making methods non-enumerable, and cleanly wiring `extends`/`super`.",
    "In modern frontend apps (especially React and TypeScript), teams use **composition** (plain functions, hooks, small interfaces) over deep class hierarchies because rigid inheritance trees quickly become hard to change."
  ],
  steps: [
    [
      "Trace property lookup along the chain",
      "Read `admin.toString()`: checks `admin` → `Admin.prototype` → `User.prototype` → `Object.prototype` (found!) → `null`.",
      "Every plain object eventually hits `Object.prototype` (unless created with `Object.create(null)`)."
    ],
    [
      "Know the 4 exact steps of `new User('Sam')`",
      "1. Creates a fresh empty object `{}`. 2. Links its `[[Prototype]]` to `User.prototype`. 3. Calls `User` with `this` bound to the new object. 4. Returns that object (unless the constructor explicitly returns a different object).",
      "Memorising those 4 steps demystifies both `new` and `class` constructors permanently."
    ],
    [
      "Separate `instance`'s prototype from `Fn.prototype`",
      "`Object.getPrototypeOf(u) === User.prototype` is `true`! `u.prototype` is `undefined`.",
      "Calling the two by their right names instantly avoids the single biggest interview slip-up here."
    ],
    [
      "Check how `class` differs from plain functions",
      "`class` bodies run in strict mode automatically, throw if called without `new`, are *not* hoisted out of the TDZ, and mark prototype methods non-enumerable (skipped by `for...in`).",
      "You get fewer accidental bugs while sharing the exact same runtime prototype mechanism."
    ],
    [
      "Use `Object.hasOwn()` and beware prototype pollution",
      "Never treat untrusted keys as plain object lookups without care (`obj['__proto__']` or `obj['toString']`). Check ownership with `Object.hasOwn(obj, key)` — or use `new Map()`.",
      "`Object.hasOwn` works even on `Object.create(null)` dictionary objects where `obj.hasOwnProperty` doesn't exist."
    ],
    [
      "Prefer composition over deep `extends` chains",
      "Reach for small reusable functions, mixins or hooks rather than `BaseButton → PrimaryButton → IconPrimaryButton`.",
      "Save `class` for real stateful/lifecycle entities like `Error` subclasses, custom elements or small library engines."
    ]
  ],
  detail: {
    gives: "Prototype delegation shares methods once across thousands of instances while keeping `instance.method()` syntax clean and fast.",
    not: "ES6 `class` does **not** introduce classical copy-based inheritance — it still builds on the live prototype chain.",
    cards: {
      2: {
        rows: [
          ["Step 1", "Create `{}`", "Fresh empty object allocated."],
          ["Step 2", "Link prototype", "`obj.[[Prototype]] = User.prototype`."],
          ["Step 3", "Call constructor", "Runs `User` with `this === obj`."],
          ["Step 4", "Return `obj`", "Unless constructor returned another object."]
        ],
        read: "Notice `static` methods live on `User` itself, while normal methods live on `User.prototype`."
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "ES6 `class` vs old constructor function",
      head: ["Feature", "`function User()`", "`class User`"],
      rows: [
        ["Prototype chain under the hood", "Identical", "Identical"],
        ["Called without `new`", "Silently pollutes global / `undefined`", "Throws `TypeError`"],
        ["Strict mode inside body", "Opt-in", "Always on"],
        ["Methods enumerable in `for...in`", "Yes (by default)", "No"],
        ["Hoisted for immediate use", "Yes", "No (sits in TDZ!)"]
      ],
      note: "`typeof User` is still `'function'` — proving a JS class is a specialised constructor function."
    }
  ],
  more: {
    1: {
      how: "Verify the prototype chain directly in Node or Console.",
      lang: "js",
      code: "class User { greet() { return 'hi'; } }\nconst u = new User();\nconsole.log(typeof User, Object.getPrototypeOf(u) === User.prototype, Object.getPrototypeOf(User.prototype) === Object.prototype);",
      out: "function true true",
      see: "`typeof User` is `'function'`, and `u` links straight to `User.prototype` → `Object.prototype`."
    },
    5: {
      trade: "When building dictionaries from user input, `new Map()` avoids every prototype collision (`toString`, `constructor`, `__proto__`) cleanly."
    }
  },
  staff: [
    "Never mutate built-in prototypes (`Array.prototype.foo = ...`) in production apps or libraries. It breaks `for...in` loops, causes silent clashes between dependencies, and forced the TC39 committee to name standard methods weirdly (`.flat()` instead of `.flatten()`, `.includes()` instead of `.contains()`).",
    "Remember **class field memory cost**: `greet() {}` is shared once on `User.prototype`; `greet = () => {}` allocates a brand-new closure on every instance. Fine for 10 React Error Boundaries, wasteful for 50,000 data records.",
    "Defend against **prototype pollution** whenever merging untrusted JSON objects recursively: skip `__proto__`, `constructor` and `prototype` keys — or use `Map` / `Object.create(null)`.",
    "In frontend architecture, favour **composition** (plain objects + pure functions + hooks + TypeScript interfaces) over deep class hierarchies; reserve classes for `Error` subclasses, Web Components and framework-agnostic SDK cores."
  ],
  deeper: {
    titles: [
      "Never patch built-in prototypes",
      "Prototype methods vs arrow-field allocations",
      "Guard against prototype pollution",
      "Prefer composition in UI codebases"
    ],
    next: ["this-rules", "closures", "shallow-deep-copy"]
  },
  practice: {
    title: "Safe prototype habits",
    after: 1,
    points: [
      ["Use `Object.hasOwn(obj, k)`", "Modern, safer replacement for `obj.hasOwnProperty(k)`."],
      ["Use `Object.getPrototypeOf(obj)`", "Standard API instead of legacy `__proto__`."],
      ["Check `class` vs factory function", "Factories give true closure privacy without `this` pitfalls."]
    ]
  },
  senior: {
    layers: {
      title: "Prototype & class gotchas",
      head: ["Bug", "Why it happened", "Fix"],
      rows: [
        ["`for...in` prints custom helper", "Added method to `Array.prototype`", "Never mutate built-in prototypes"],
        ["`obj.hasOwnProperty is not a function`", "Dict created via `Object.create(null)`", "Use `Object.hasOwn(obj, key)`"],
        ["`ReferenceError` using class above definition", "Classes sit in TDZ (not hoisted like functions)", "Declare class before instantiating"],
        ["Prototype pollution via deep merge", "Copied `__proto__` / `constructor` keys", "Block dangerous keys or use `Map`"],
        ["High RAM with 50k class instances", "Used arrow class fields `fn = () => {}`", "Use prototype method `fn() {}`"]
      ],
      note: "Checking `typeof MyClass === 'function'` is the quickest proof that classes are syntax over prototypes."
    },
    groups: [
      [
        "Class inheritance vs `Object.create(null)`",
        [
          ["Pure lookup map", "`Object.create(null)` has zero inherited keys — `null` terminates its chain immediately."]
        ]
      ]
    ],
    measure: [
      "**Lint:** enforce `no-extend-native` and `no-proto`.",
      "**Heap snapshot:** compare instance sizes when choosing arrow fields vs prototype methods."
    ],
    code: {
      lang: "js",
      src: "const dict = Object.create(null);\ndict.key = 'val';\nconsole.log(Object.getPrototypeOf(dict), Object.hasOwn(dict, 'key'), 'toString' in dict);",
      see: "`null true false` — zero inherited prototype keys."
    },
    add: "Senior engineers trace the live prototype chain accurately, distinguish `obj`'s `[[Prototype]]` from `Fn.prototype`, explain the 4 steps of `new`, list the subtle ways `class` differs from functions, guard against prototype pollution, and favour composition over rigid inheritance."
  },
  sources: [
    ["MDN: Inheritance and the prototype chain", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain"],
    ["MDN: Classes", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes"],
    ["MDN: `Object.hasOwn()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn"]
  ],
  code: `class User {
  constructor(name) { this.name = name; }
  greet() { return \`Hi, I am \${this.name}\`; }
}

class Admin extends User {
  constructor(name, role) {
    super(name);
    this.role = role;
  }
  badge() { return \`\${this.name} (\${this.role})\`; }
}

const sam = new Admin('Sam', 'owner');
console.log(typeof User, typeof Admin);
console.log(sam.greet());
console.log(Object.getPrototypeOf(sam) === Admin.prototype);
console.log(Object.getPrototypeOf(Admin.prototype) === User.prototype);
console.log(Object.hasOwn(sam, 'name'), Object.hasOwn(sam, 'greet'));`,
  walk: [
    "`typeof User` and `typeof Admin` are both `'function'` — classes wrap constructor functions.",
    "`sam.greet()` misses on `sam` and `Admin.prototype`, hits `User.prototype.greet`, and runs with `this === sam`.",
    "`Object.hasOwn(sam, 'name')` is `true` (lives on `sam`); `Object.hasOwn(sam, 'greet')` is `false` (delegated!)."
  ],
  blocks: {
    main: ["javascript", "class inheritance mapped directly to the prototype chain"],
    intro: "Run the `User`/`Admin` example first, then inspect the manual prototype version it desugars to.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "the exact same inheritance WITHOUT class syntax",
        src: "function Person(name) { this.name = name; }\nPerson.prototype.greet = function () { return 'Hi ' + this.name; };\nconst ava = new Person('Ava');\nconsole.log(ava.greet(), Object.hasOwn(ava, 'greet'));",
        out: "Hi Ava false",
        notes: [
          "`ava.greet` is looked up on `Person.prototype`, identical to how ES6 `class` works."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "prop", label: "Look up property on `sam` (new Admin)", options: ["sam.name", "sam.role", "sam.badge()", "sam.greet()", "sam.toString()", "sam.missing"] }
    ],
    run: v => {
      const m = {
        "sam.name": "Found directly on <b><code>sam</code></b> (own property: <code>'Sam'</code>).",
        "sam.role": "Found directly on <b><code>sam</code></b> (own property: <code>'owner'</code>).",
        "sam.badge()": "Miss on <code>sam</code> → found on <b><code>Admin.prototype</code></b> (runs with <code>this === sam</code>).",
        "sam.greet()": "Miss on <code>sam</code> → miss on <code>Admin.prototype</code> → found on <b><code>User.prototype</code></b>.",
        "sam.toString()": "Climbs past <code>User.prototype</code> → found on <b><code>Object.prototype</code></b>.",
        "sam.missing": "Climbs all the way to <b><code>null</code></b> → returns <code>undefined</code>."
      };
      return m[v.prop];
    }
  },
  exercises: [
    [
      "Trace `Object.hasOwn`",
      "Given `sam = new Admin('Sam', 'owner')`, predict `Object.hasOwn(sam, 'role')` and `Object.hasOwn(sam, 'greet')`.",
      "Own property vs prototype method.",
      "`true` (`role` is set on `this`), `false` (`greet` lives on `User.prototype`)."
    ],
    [
      "Fix the `Object.create(null)` crash",
      "Why does `dict.hasOwnProperty('k')` throw on `const dict = Object.create(null)`? Fix it.",
      "Does `dict` inherit from `Object.prototype`?",
      "`dict` has no prototype (`null`). Use `Object.hasOwn(dict, 'k')`."
    ],
    [
      "Spot the `new` mistake",
      "What are the 4 things `new User('Sam')` does internally?",
      "Create → link → invoke → return.",
      "Creates `{}` → links `[[Prototype]]` to `User.prototype` → runs `User` with `this = obj` → returns `obj`."
    ]
  ],
  myths: [
    ["ES6 `class` replaced prototypes with Java-style class copying.", "It is cleaner syntax over the exact same live prototype chain (`typeof User === 'function'`)."],
    ["`sam.prototype` gives an instance's prototype.", "`Fn.prototype` exists on *constructors*; use `Object.getPrototypeOf(sam)` for an instance."],
    ["Classes are hoisted just like `function` declarations.", "Classes sit in the TDZ — referencing one above its declaration throws `ReferenceError`."],
    ["Arrow methods on a class (`greet = () => {}`) share one function across instances.", "Each instance gets its own fresh closure copy; regular methods share one on the prototype."],
    ["Mutating `Array.prototype` is a harmless shortcut.", "It pollutes every array app-wide, breaks libraries and causes future spec collisions."]
  ],
  mistakes: [
    "Mutating built-in prototypes like `Array.prototype` or `Object.prototype`.",
    "Confusing `instance`'s `[[Prototype]]` with `Constructor.prototype`.",
    "Using `obj.hasOwnProperty()` instead of `Object.hasOwn(obj, key)`.",
    "Building deep rigid `extends` chains when simple composition works better."
  ],
  say: "JavaScript uses prototypal delegation: every object has a hidden link to a prototype object, and failed property lookups climb that chain up to Object.prototype and finally null. Calling new creates an empty object, links it to the constructor's prototype, runs the constructor with this bound to it, and returns it. ES6 class syntax doesn't replace prototypes — typeof MyClass is still function — it simply adds strict mode, enforces new, keeps methods non-enumerable and tidies extends/super. In practice I never mutate built-in prototypes, check own keys with Object.hasOwn, and prefer composition over deep inheritance.",
  follow: [
    "I also keep class-field memory in mind — prototype methods share one function across all instances whereas arrow class fields allocate per instance — and defend recursive merges against prototype pollution keys like __proto__ and constructor.",
    ["Difference between `obj.__proto__` and `Fn.prototype`?", "`Object.getPrototypeOf(obj)` (legacy `__proto__`) is an instance's live prototype link. `Fn.prototype` is the template object linked to instances created by `new Fn()`."],
    ["Are `class` declarations hoisted?", "Registered in the TDZ like `let`/`const` — you cannot call `new MyClass()` before the class line runs."],
    ["Why does `Object.hasOwn` beat `obj.hasOwnProperty`?", "It works safely even on `Object.create(null)` objects or objects that override a key named `hasOwnProperty`."],
    ["Why avoid adding helpers to `Array.prototype`?", "It breaks third-party code, leaks into `for...in`, and risks colliding with future ECMAScript methods."]
  ],
  check: [
    ["What does `typeof class Foo {}` return?", "`'function'`."],
    ["Where does the prototype chain end?", "At `null` (right after `Object.prototype`)."]
  ],
  quiz: [
    ["Name the 4 steps executed by `new Fn()`.", "Create `{}`, link `[[Prototype]]` to `Fn.prototype`, call `Fn` with `this = obj`, return `obj`."],
    ["Which static method safely checks own properties even on `Object.create(null)`?", "`Object.hasOwn(obj, key)`."],
    ["Do ES6 class prototype methods show up in `for...in`?", "No — they are non-enumerable by default."],
    ["Why are arrow class fields heavier than prototype methods for 50,000 instances?", "Each instance allocates its own closure copy instead of sharing one function on the prototype."]
  ],
  keys: [
    "Objects delegate missing lookups up the prototype chain ending at `null`.",
    "`class` is cleaner strict syntax over constructor functions + prototypes.",
    "`new`: create `{}` → link `Fn.prototype` → invoke with `this` → return.",
    "Never mutate built-in prototypes; use `Object.hasOwn()` and prefer composition."
  ],
  moreKeys: [
    "Guard against `__proto__`/`constructor` keys during recursive merges (or use `Map`).",
    "Classes sit in the TDZ — unlike `function` declarations."
  ],
  rule: "Think of inheritance as a chain of shared lookup objects — and reach for composition before `extends`.",
  portal: {
    good: [
      "Objects delegate missing property lookups up the prototype chain ending at `null`.",
      "`class` is cleaner strict syntax over prototypes (`typeof User === 'function'`).",
      "`new` creates `{}`, links `Fn.prototype`, runs `Fn` with `this`, and returns the object.",
      "Use `Object.hasOwn()`, never mutate built-in prototypes, and prefer composition."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "prototypes", "classes", "inheritance"],
      src: "class User { greet() { return 'Hi ' + this.name; } }\nclass Admin extends User { constructor(name) { super(); this.name = name; } }\nconst sam = new Admin('Sam');\nconsole.log(sam.greet(), Object.hasOwn(sam, 'name'), Object.hasOwn(sam, 'greet'));"
    }
  }
});
