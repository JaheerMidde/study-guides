registerGuide("shallow-deep-copy", {
  id: "shallow-deep-copy",
  track: "js",
  order: 6,
  level: "Easy",
  title: "Shallow vs deep copy: spread, Object.assign, JSON and structuredClone",
  concepts: ["javascript", "immutability", "copying", "structuredclone"],
  goal: "You will be able to pick the exact right copy strategy among reference assignment, spread / `Object.assign`, `JSON.parse(JSON.stringify(...))` and `structuredClone`, explain every edge case each one drops or crashes on, and update nested React state cleanly without full deep clones. The running example is a user profile with nested preferences.",
  expects: "Interviewers want to know you understand **why** `{ ...obj }` shares nested objects, **what** `JSON.stringify` silently destroys (`Date`, `Map`, `Set`, `undefined`, functions, `NaN`, cycles), **what** `structuredClone` handles (and throws on), and **why** immutable updates in React use targeted shallow spreads rather than deep-cloning everything.",
  ask: [
    "What is the difference between copying by reference, shallow copy and deep copy?",
    "Compare `{ ...obj }`, `Object.assign`, `JSON.parse(JSON.stringify(obj))` and `structuredClone`.",
    "What breaks or gets lost in `JSON.parse(JSON.stringify(obj))`?",
    "What can `structuredClone` NOT clone — and when shouldn't you deep clone in React?"
  ],
  words: [
    ["Value copy", "Primitives (`number`, `string`, `boolean`, etc.) copy their actual value independently."],
    ["Reference alias", "`const b = a` on an object — both names point to the exact same object in memory."],
    ["Shallow copy", "Copies only top-level properties; nested objects and arrays still share references."],
    ["Deep copy", "Recursively creates fresh independent copies of every nested object and array."],
    ["Spread (`{ ...a }`, `[...arr]`)", "Concise ES6 syntax producing a shallow copy of own enumerable properties."],
    ["`Object.assign({}, a)`", "Copies own enumerable properties into a target object (shallow copy; mutates its first argument!)."],
    ["JSON round-trip", "`JSON.parse(JSON.stringify(a))` — old deep-clone hack that loses non-JSON types."],
    ["`structuredClone(a)`", "Built-in modern deep-cloning API supporting `Date`, `RegExp`, `Map`, `Set`, typed arrays and cycles."],
    ["Circular reference", "An object pointing back to itself (`a.self = a`), causing naive recursion and `JSON.stringify` to crash."],
    ["`DataCloneError`", "The error `structuredClone` throws when handed a function, symbol or DOM node."],
    ["Structural sharing", "React/Immer technique: copy *only* the changed path, sharing unchanged sibling branches cheaply."],
    ["Getters & setters", "Computed accessor properties — spread / `Object.assign` *invoke* them once and store plain values!"]
  ],
  like: [
    "Duplicating a folder full of paper receipts",
    "Imagine copying a binder with plastic sleeves inside.",
    [
      ["`const b = a`", "is putting a second sticky note on the **same binder**."],
      ["Spread / `Object.assign`", "is buying a new binder shell and moving the **same plastic sleeves** inside — write on page 5 and both binders show it."],
      ["JSON round-trip", "is reading everything out over a fax line — photos (`Map`/`Set`), dates and tools (functions) get mangled or vanish."],
      ["`structuredClone`", "is running a smart 3D photocopier that duplicates every binder, sleeve, date stamp and self-reference — except living things (DOM nodes / functions)."],
      ["Targeted React spread", "is replacing *only* the one sleeve you edited while keeping every untouched sleeve shared."]
    ]
  ],
  flow: [
    "Primitive? Already copied by value",
    "Top-level edit only? Spread / `Object.assign`",
    "Nested React update? Structural sharing",
    "True deep clone of data? `structuredClone`",
    "Functions/classes/DOM? Custom clone"
  ],
  who: ["automatic", "shallow", "fast & idiomatic", "modern built-in", "edge case"],
  read: "Do not reach for deep cloning blindly. Most UI updates only need a targeted shallow copy along the edited path — keeping unchanged subtrees shared for `React.memo` and speed.",
  explain: [
    "Primitives copy by value; objects and arrays copy by **reference**. Shallow copy helpers (`{ ...obj }`, `[...arr]`, `Object.assign({}, obj)`, `arr.slice()`) allocate a new outer container while keeping every nested reference shared.",
    "The classic `JSON.parse(JSON.stringify(x))` hack silently destroys `undefined`, functions, `Map`, `Set`, `RegExp`, `BigInt`, `NaN`/`Infinity`, turns `Date`s into ISO strings, and throws on circular references.",
    "Modern JavaScript provides **`structuredClone(x)`**, which handles nested objects, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`/typed arrays and circular references cleanly — though it throws `DataCloneError` on functions, DOM nodes and symbols, and strips class prototypes."
  ],
  steps: [
    [
      "Recognise reference aliasing vs shallow copy",
      "`const b = a` shares everything. `{ ...a }` copies top level only — `b.prefs.theme = 'dark'` still mutates `a.prefs.theme`!",
      "Shallow copy is safe *only* when you copy every nested object you plan to edit."
    ],
    [
      "Watch `Object.assign`'s first argument",
      "Always write `Object.assign({}, a, b)` — calling `Object.assign(a, b)` mutates `a` in place!",
      "Spread `{ ...a, ...b }` is shorter and makes accidental mutation of `a` impossible."
    ],
    [
      "Stop using `JSON.parse(JSON.stringify(x))` blindly",
      "Know every lossy conversion: `undefined`/functions vanish, `Date` becomes string, `Map`/`Set`/`RegExp` become `{}`, `NaN`/`Infinity` become `null`, `BigInt` and cycles throw.",
      "Only safe when data is strictly pure JSON and has no cycles."
    ],
    [
      "Use `structuredClone(x)` for real deep copies",
      "Built directly into modern browsers and Node 17+. Preserves `Date`, `RegExp`, `Map`, `Set`, typed arrays, `Error` and circular references.",
      "Still throws `DataCloneError` on functions, DOM nodes, `WeakMap`/`WeakSet` and symbols, and resets class prototypes to plain `Object`."
    ],
    [
      "Use structural sharing in React/Redux",
      "Instead of deep-cloning a 5,000-item state object to change one flag, copy *only* the edited branch: `{ ...state, user: { ...state.user, prefs: { ...state.user.prefs, theme: 'dark' } } }` (or use Immer).",
      "Untouched branches keep the exact same reference so `React.memo` and selectors stay fast!"
    ],
    [
      "Watch getters, symbols and non-enumerables",
      "Spread and `Object.assign` copy only **own enumerable** properties (invoking getters once as plain values). `Object.assign` also skips nothing on symbols, while `JSON.stringify` drops symbols completely.",
      "When cloning class instances or functions matters, write an explicit copy method (`.clone()`)."
    ]
  ],
  detail: {
    gives: "Choosing spread, structural sharing or `structuredClone` deliberately eliminates silent shared-mutation bugs and lossy JSON data corruption.",
    not: "`structuredClone` does **not** preserve functions, class prototypes, DOM nodes or property descriptors.",
    cards: {
      4: {
        rows: [
          ["{ ...a } / Object.assign", "Shallow", "Top-level only; fast, keeps nested refs."],
          ["JSON round-trip", "Lossy deep", "Breaks `Date`, `Map`, `Set`, `NaN`, cycles."],
          ["structuredClone(a)", "True data deep", "Keeps `Date`, `Map`, `Set`, cycles; no funcs/DOM."]
        ],
        read: "Notice why **React hates unnecessary deep clones**: they break reference equality for every unchanged sibling component!"
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "Copy methods side by side",
      head: ["Value / Feature", "Spread `{...a}`", "JSON round-trip", "`structuredClone`"],
      rows: [
        ["Nested objects independent?", "No (shared)", "Yes", "Yes"],
        ["`Date` preserved as `Date`?", "Same ref", "No (ISO string)", "**Yes**"],
        ["`Map`, `Set`, `RegExp`?", "Same ref", "No (`{}`)", "**Yes**"],
        ["`undefined` fields kept?", "Yes", "**No (dropped)**", "**Yes**"],
        ["`NaN` / `Infinity` kept?", "Yes", "No (`null`)", "**Yes**"],
        ["Circular references?", "n/a", "Throws `TypeError`", "**Yes**"],
        ["Functions / DOM nodes?", "Same ref", "Dropped / `{}`", "Throws `DataCloneError`"]
      ],
      note: "For plain data backups/snapshots, `structuredClone` wins every row except functions and DOM nodes."
    }
  ],
  more: {
    3: {
      how: "See everything `JSON.stringify` mangles in one Node/Console command.",
      lang: "js",
      code: "const x = { u: undefined, d: new Date(0), s: new Set([1]), n: NaN };\nconsole.log('JSON:', JSON.parse(JSON.stringify(x)));\nconsole.log('SC:  ', structuredClone(x));",
      see: "`JSON` drops `u`, stringifies `d`, empties `s` to `{}` and turns `n` to `null`. `structuredClone` preserves every single one!"
    },
    5: {
      trade: "Deep-cloning state breaks `prev.sidebar === next.sidebar` checks inside `React.memo`, triggering full-app re-renders for zero reason."
    }
  },
  staff: [
    "Knowing **when NOT to deep clone** is a senior signal: in React, Redux and Zustand, **structural sharing** (copying only the changed path or using Immer) keeps unchanged subtrees reference-equal so `memo`, `useMemo` and selectors skip wasted work.",
    "Remember **`structuredClone` also strips class prototypes** — cloning `new User('Sam')` gives back a plain object `{ name: 'Sam' }` with no `.greet()` method.",
    "Be careful with **transferables** in `structuredClone(data, { transfer: [buf] })`: great for moving huge `ArrayBuffer`s cleanly across Web Workers with zero copy overhead.",
    "When implementing a custom deep clone for interviews or libraries, handle cycles with a `WeakMap` (mapping `orig → clone`) *before* recursing into properties."
  ],
  deeper: {
    titles: [
      "Why deep clones hurt React memoisation",
      "`structuredClone` strips class prototypes",
      "Zero-copy transfer for Workers",
      "Custom deep clone uses a `WeakMap`"
    ],
    next: ["js-objects-arrays", "prototypes-classes", "var-let-const"]
  },
  practice: {
    title: "Picking a copy helper fast",
    after: 1,
    points: [
      ["One level changed", "Use `{ ...obj, key: val }` or `[...arr, item]`."],
      ["Deeply nested UI state", "Targeted spreads or Immer (`produce`)."],
      ["Full independent data snapshot", "`structuredClone(data)` — test for functions first."]
    ]
  },
  senior: {
    layers: {
      title: "Copying mistakes in production",
      head: ["Mistake", "Symptom", "Fix"],
      rows: [
        ["`const next = { ...state }; next.user.name = 'x'`", "Previous state silently corrupted", "Spread `user` too: `{ ...state, user: { ...state.user, name: 'x' } }`"],
        ["`Object.assign(defaults, overrides)`", "`defaults` mutated permanently for all users", "Pass fresh `{}` first: `Object.assign({}, defaults, overrides)`"],
        ["`JSON.parse(JSON.stringify(obj))`", "`Date` becomes string, `Set` becomes `{}`, `undefined` vanishes", "Use `structuredClone(obj)`"],
        ["`structuredClone(configWithCallbacks)`", "Throws `DataCloneError`", "Separate pure data from functions before cloning"],
        ["`structuredClone(state)` on every React edit", "Every `React.memo` child re-renders unnecessarily", "Use structural sharing / Immer"]
      ],
      note: "Always ask: *do I really need a full deep clone, or just a new path to the one field that changed?*"
    },
    groups: [
      [
        "Handling `structuredClone` errors safely",
        [
          ["Keep data serialisable", "Separating functions/handlers from plain state objects lets snapshots, caching and persistence all work seamlessly."]
        ]
      ]
    ],
    measure: [
      "**React Profiler:** verify unchanged sibling panels do *not* re-render after updating one nested field."
    ],
    code: {
      lang: "js",
      src: "const a = { name: 'self' }; a.self = a;\nconst b = structuredClone(a);\nconsole.log(b !== a, b.self === b, b.self !== a);",
      see: "`true true true` — `structuredClone` preserved the circular link pointing to the *new* clone."
    },
    add: "Senior engineers explain all four copy mechanisms and their exact edge cases, catch `Object.assign(target)` mutating its first argument, know `structuredClone` drops prototypes and throws on functions/DOM nodes, and explain why React prefers structural sharing over deep cloning."
  },
  sources: [
    ["MDN: `structuredClone()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"],
    ["MDN: Deep copy vs Shallow copy", "https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy"],
    ["MDN: `Object.assign()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign"]
  ],
  code: `const profile = {
  name: 'Sam',
  prefs: { theme: 'light', tags: ['js'] },
  joined: new Date('2025-01-01'),
  note: undefined
};

// 1. Shallow copy shares nested objects!
const shallow = { ...profile };
shallow.prefs.theme = 'dark';
console.log('orig after shallow:', profile.prefs.theme); // mutated!

// 2. JSON round-trip loses Date and undefined
const jsonCopy = JSON.parse(JSON.stringify(profile));
console.log('json joined is Date?', jsonCopy.joined instanceof Date, 'has note?', 'note' in jsonCopy);

// 3. structuredClone preserves Date, undefined, nested objects & cycles
const deep = structuredClone(profile);
deep.prefs.tags.push('react');
console.log('orig tags:', profile.prefs.tags, '| deep joined is Date?', deep.joined instanceof Date, '| has note?', 'note' in deep);`,
  walk: [
    "Modifying `shallow.prefs.theme` mutates `profile.prefs.theme` because `prefs` is shared.",
    "The JSON round-trip converts `joined` into a plain string and drops `note: undefined` entirely.",
    "`structuredClone` keeps `profile.prefs.tags` untouched, preserves `Date` and keeps the `note` key."
  ],
  blocks: {
    main: ["javascript", "shallow vs JSON vs structuredClone side by side"],
    intro: "Run the main comparison, then verify `Object.assign` target mutation and targeted React structural sharing.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "structural sharing (fast immutable nested update)",
        src: "const state = {\n  user: { name: 'Sam', prefs: { theme: 'light' } },\n  sidebar: { open: true }\n};\nconst next = {\n  ...state,\n  user: { ...state.user, prefs: { ...state.user.prefs, theme: 'dark' } }\n};\nconsole.log('old theme:', state.user.prefs.theme, '| sidebar reused?', state.sidebar === next.sidebar);",
        out: "old theme: light | sidebar reused? true",
        notes: [
          "Only the modified path got new references; `sidebar` stayed identical (`===`), letting `React.memo` skip it."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "type", label: "Data inside your object", options: ["Nested object/array", "Date / Map / Set / RegExp", "undefined / NaN", "Circular reference", "Function / DOM node"] },
      { id: "method", label: "Copy method", options: ["Spread / Object.assign", "JSON round-trip", "structuredClone"] }
    ],
    run: v => {
      const mat = {
        "Nested object/array": ["Shared ref (mutates original!)", "Cloned independently", "Cloned independently"],
        "Date / Map / Set / RegExp": ["Same ref (not cloned)", "Lost (Date→string, Map/Set→{})", "Preserved & cloned properly"],
        "undefined / NaN": ["Kept (shallow)", "Lost (`undefined` dropped, `NaN`→`null`)", "Preserved accurately"],
        "Circular reference": ["Copies top level only", "Throws `TypeError`", "Preserved safely"],
        "Function / DOM node": ["Same ref (works)", "Dropped / `{}`", "Throws `DataCloneError`!"]
      };
      const idx = ["Spread / Object.assign", "JSON round-trip", "structuredClone"].indexOf(v.method);
      return `<b>${esc(v.method)}</b> with <i>${esc(v.type)}</i>:<br>${rich(mat[v.type][idx])}`;
    }
  },
  exercises: [
    [
      "Fix an `Object.assign` bug",
      "`const cfg = Object.assign(defaultCfg, userCfg);` mysteriously breaks future users with the first user's overrides. Why?",
      "Which argument does `Object.assign` mutate?",
      "It mutates its **first** argument (`defaultCfg`). Pass `{}` first: `Object.assign({}, defaultCfg, userCfg)` or `{ ...defaultCfg, ...userCfg }`."
    ],
    [
      "Predict `structuredClone` error",
      "You call `structuredClone({ count: 1, onClick: () => {} })`. What happens?",
      "Can functions be structured-cloned?",
      "It throws `DataCloneError` because functions cannot be cloned."
    ],
    [
      "Update nested state safely",
      "Change `state.user.prefs.theme` to `'dark'` without mutating `state` and without cloning `state.sidebar`.",
      "Spread only along the edited path.",
      "`const next = { ...state, user: { ...state.user, prefs: { ...state.user.prefs, theme: 'dark' } } };`"
    ]
  ],
  myths: [
    ["`{ ...obj }` and `Object.assign({}, obj)` create deep copies.", "Both are strictly shallow — nested objects stay shared references."],
    ["`JSON.parse(JSON.stringify(x))` is a safe universal deep clone.", "It silently destroys `Date`, `Map`, `Set`, `undefined`, `NaN` and throws on circular refs."],
    ["`structuredClone` copies functions and class methods.", "It throws `DataCloneError` on functions/DOM nodes and strips class prototypes."],
    ["Deep-cloning React state on every edit is good defensive practice.", "It breaks reference equality checks (`React.memo`, selectors) across unchanged branches."],
    ["`Object.assign(a, b)` leaves `a` untouched.", "It mutates `a` directly — pass an empty `{}` as the first argument."]
  ],
  mistakes: [
    "Mutating a nested object after shallow spread `{ ...state }`.",
    "Calling `Object.assign(defaults, overrides)` without a leading `{}`.",
    "Using JSON round-trip on objects containing `Date`, `Set`, `Map` or `undefined`.",
    "Deep-cloning large state trees unnecessarily inside React updates."
  ],
  say: "Primitives copy by value while objects copy by reference. Spread and Object.assign({}, obj) make shallow copies — nested objects remain shared, and Object.assign mutates its first argument. A JSON round-trip deep-clones plain JSON only, dropping undefined and functions, turning Dates into strings, emptying Maps and Sets, and crashing on circular references. structuredClone fixes all of those for data, though it throws on functions and DOM nodes and strips class prototypes. In React I prefer structural sharing — copying only the edited path so unchanged siblings keep their references.",
  follow: [
    "If I ever need a custom deep clone for an interview or library, I track visited objects in a WeakMap before recursing so circular references never blow the call stack, and preserve Date, RegExp, Map and Set explicitly.",
    ["Difference between `{ ...a }` and `Object.assign({}, a)`?", "Both make shallow copies of own enumerable properties; `Object.assign` mutates its first argument if you forget `{}`."],
    ["What fails in `structuredClone`?", "Functions, DOM nodes, symbols, `WeakMap`/`WeakSet` (throws `DataCloneError`), and class prototypes are stripped."],
    ["Why does React prefer shallow structural sharing over deep cloning?", "Unchanged subtrees keep the same reference (`===`), allowing `React.memo`, `useMemo` and selectors to skip unnecessary work."],
    ["How does a custom deep clone handle circular references?", "Store each `original -> cloned` pair in a `WeakMap` before recursing into nested keys."]
  ],
  check: [
    ["Is `const copy = { ...user }` safe when editing `copy.prefs.theme`?", "No — `prefs` is still shared with `user`."],
    ["Name three types broken by `JSON.parse(JSON.stringify(x))`.", "`Date` (becomes string), `undefined`/functions (dropped), `Map`/`Set` (become `{}`), `NaN` (`null`), or circular refs (throws)."]
  ],
  quiz: [
    ["What error does `structuredClone({ fn: () => {} })` throw?", "`DataCloneError`."],
    ["Does `structuredClone` handle circular references?", "Yes."],
    ["Which argument of `Object.assign(a, b)` gets mutated?", "The first argument (`a`)."],
    ["What happens to class methods after `structuredClone(new User())`?", "Lost — prototypes are stripped to plain `Object`."]
  ],
  keys: [
    "`b = a` aliases; `{ ...a }` / `Object.assign({}, a)` copy shallowly (top level only).",
    "JSON round-trip loses `undefined`, functions, `Date`, `Map`, `Set`, `NaN` and cycles.",
    "`structuredClone` deep-clones data (incl. cycles), throws on functions/DOM, strips prototypes.",
    "In React/Redux, copy *only* the edited path (structural sharing)."
  ],
  moreKeys: [
    "Always pass `{}` first to `Object.assign({}, a, b)`.",
    "Custom deep clones handle circular references with a `WeakMap`."
  ],
  rule: "Use shallow structural sharing along the path you edit, and `structuredClone` when you truly need an isolated data snapshot.",
  portal: {
    good: [
      "Spread and `Object.assign({}, a)` are shallow (nested objects stay shared).",
      "JSON round-trip drops `undefined`/functions, turns `Date` to string, empties `Map`/`Set`, fails on cycles.",
      "`structuredClone` handles `Date`, `Map`, `Set`, `RegExp` and cycles, but throws on functions/DOM nodes.",
      "In React, prefer structural sharing over full deep clones to keep `memo` working."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "immutability", "copying", "structuredclone"],
      src: "const p = { prefs: { theme: 'light' }, joined: new Date(0), note: undefined };\nconst sc = structuredClone(p);\nsc.prefs.theme = 'dark';\nconsole.log(p.prefs.theme, sc.joined instanceof Date, 'note' in sc);"
    }
  }
});
