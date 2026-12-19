registerGuide("js-objects-arrays", {
  id: "js-objects-arrays",
  track: "web",
  order: 8,
  level: "Easy",
  title: "JavaScript basics: objects, arrays, destructuring, JSON and modules",
  concepts: ["javascript", "arrays", "objects", "json"],
  goal: "You will be able to model data with objects and arrays, copy them without accidental mutation, pick `map`/`filter`/`reduce` confidently, avoid `sort()` and JSON traps, and structure ES module imports cleanly. The running example is a café order list.",
  expects: "Hiring teams check whether you understand reference vs value copying, immutable updates (essential for React), array methods without mutating inputs, JSON serialisation limits, and why ES module structure affects bundle size.",
  ask: [
    "What is the difference between copying a value and copying a reference?",
    "When do you use `map`, `filter`, `reduce` and `forEach`?",
    "What is lost or changed when you convert an object with `JSON.stringify`?",
    "How do ES modules (`import`/`export`) share code and help bundlers?"
  ],
  words: [
    ["Object", "A map of named key–value pairs such as `{ item: 'tea', pence: 350 }`."],
    ["Array", "An ordered list accessed by 0-based index, such as `['tea', 'cake']`."],
    ["Reference", "A pointer to where an object or array lives in memory; copying the variable copies the pointer, not the data."],
    ["Shallow copy", "Copying only the top level (`{ ...obj }`, `[...arr]`); nested objects stay shared."],
    ["Deep copy", "Cloning every nested level independently, e.g. with `structuredClone(obj)`."],
    ["Mutation", "Changing an existing object or array in place instead of creating a new one."],
    ["Destructuring", "Unpacking fields or items directly into variables: `const { item, pence } = order;`."],
    ["Spread / rest (`...`)", "Spread expands values into a new object/array; rest collects leftover items into one variable."],
    ["Optional chaining (`?.`)", "Safely reading a nested property that returns `undefined` instead of throwing when a parent is nullish."],
    ["`map`", "Transforms every element and returns a **new** array of the exact same length."],
    ["`filter`", "Keeps only elements matching a test and returns a **new** array."],
    ["`reduce`", "Folds an array down into one value (a sum, an object lookup or a grouped map)."],
    ["JSON", "JavaScript Object Notation: a strict plain-text format for sending data over networks."],
    ["ES module", "A JS file using `export` and `import` with static structure that bundlers can analyse and tree-shake."],
    ["Tree shaking", "Build tools automatically dropping exported functions that nobody imports."]
  ],
  like: [
    "A café order clipboard vs photocopies",
    "Imagine orders pinned on a clipboard at the counter.",
    [
      ["Assigning `const b = a`", "is handing a second chef a sticky note pointing to the **same** clipboard — cross out cake and both chefs see it crossed out."],
      ["Spread `{ ...a }`", "is photocopying the top sheet only; stapled receipts inside stay shared."],
      ["`structuredClone(a)`", "is photocopying every sheet *and* every stapled attachment separately."],
      ["`JSON.stringify`", "is reading the order aloud over the phone: dates turn into spoken words, and functions disappear completely."],
      ["`import` / `export`", "is each kitchen station sharing only the finished dishes it promises on the menu."]
    ]
  ],
  flow: [
    "Group data in objects & arrays",
    "Unpack with destructuring & `?.`",
    "Copy cleanly (shallow vs deep)",
    "Transform with `map`/`filter`/`reduce`",
    "Serialize via JSON & share via modules"
  ],
  who: ["data shape", "safe reads", "no shared bugs", "new arrays", "wire & structure"],
  read: "Think about data flow left to right: shape it cleanly, copy without mutating, transform deterministically, validate JSON at the boundary, and export only what callers need.",
  explain: [
    "Primitives copy by value; objects and arrays copy by **reference**. That single rule explains why mutating a copied variable quietly changes the original — and why React misses state updates when you push into an existing array.",
    "JavaScript gives you non-mutating transforms (`map`, `filter`, `reduce`, `toSorted`) alongside older mutating ones (`sort`, `splice`, `push`, `reverse`). Know which ones edit in place so you never corrupt shared data.",
    "Finally, remember JSON is **text**, not JavaScript: `JSON.stringify` drops `undefined`, functions and symbols, turns `Date`s into ISO strings, and turns `NaN`/`Infinity` into `null`."
  ],
  steps: [
    [
      "Model named fields with objects, ordered lists with arrays",
      "Use objects for records (`{ id: 1, item: 'tea', paid: true }`) and arrays for collections (`orders`). Reach for `Map` or `Set` when keys are dynamic or uniqueness matters.",
      "Matching the shape to the question makes lookups fast and code self-documenting."
    ],
    [
      "Unpack cleanly with destructuring and `?.`",
      "Pull out fields directly (`const { item, pence = 0 } = order;`) and guard missing nesting with `order?.customer?.name`.",
      "It removes repetitive `order.a.b` noise and prevents crashes on optional fields."
    ],
    [
      "Understand reference vs shallow vs deep copy",
      "Assigning `const copy = obj` shares the same object. `{ ...obj }` copies only top-level fields. `structuredClone(obj)` deep-clones most plain data (including `Date`, `Map`, `Set` and circular references).",
      "React, Redux and memoised selectors rely on new references to know something changed — and on *unmodified* originals for rollback and debugging.",
      [
        ["b = a", "Alias", "same object in memory"],
        ["{ ...a }", "Shallow copy", "new top level, shared nested"],
        ["structuredClone(a)", "Deep copy", "independent nested tree"]
      ]
    ],
    [
      "Pick `map`, `filter`, `reduce` or `forEach`",
      "`map` creates a same-length transformed array, `filter` keeps matches, `reduce` computes one combined result, and `forEach` performs side effects and returns `undefined`.",
      "Never use `map` just for side effects (it wastes an array) and do not mutate inputs inside `map`/`filter`."
    ],
    [
      "Watch out for `Array.prototype.sort()`",
      "`sort()` mutates the **original** array and converts items to strings by default, sorting `[10, 9, 1]` as `[1, 10, 9]`.",
      "Pass a numeric comparator `(a, b) => a - b` — and copy first with `[...nums].sort(...)` or use `nums.toSorted((a, b) => a - b)`."
    ],
    [
      "Know what `JSON.stringify` loses",
      "JSON handles only plain objects, arrays, strings, finite numbers, booleans and `null`.",
      "`undefined` properties, functions and symbols vanish; `Date` becomes an ISO string; `Map`/`Set` become `{}`; circular references throw a `TypeError`."
    ],
    [
      "Share code with static ES modules",
      "Export named values (`export function total(...)`), import only what you use (`import { total } from './orders.js'`), and reserve dynamic `import('./heavy.js')` for lazy code splitting.",
      "Static `import`/`export` syntax lets bundlers trace dependencies ahead of time and remove unused code (tree shaking)."
    ]
  ],
  detail: {
    gives: "Non-mutating array transforms, explicit copying, destructuring and static ES modules produce clean, predictable data pipelines ready for React and modern bundlers.",
    not: "Neither spread syntax nor TypeScript guarantees deep immutability, and `JSON.parse` does not validate that incoming API text matches the shape your code expects.",
    cards: {
      4: {
        rows: [
          ["map", "Same length", "1-to-1 transform into a new array."],
          ["filter", "≤ length", "Keep items where callback returns truthy."],
          ["reduce", "Any single value", "Sum, lookup object or summary."],
          ["forEach", "undefined", "Side effects only (logging, DOM edits)."]
        ],
        read: "Notice `map`, `filter` and `reduce` return new values; `push`, `pop`, `splice` and `sort` mutate in place."
      }
    },
    code: {
      5: {
        lang: "javascript",
        src: "const nums = [10, 9, 1];\nconsole.log('mutating string sort:', [...nums].sort());\nconsole.log('safe numeric sort:   ', nums.toSorted((a, b) => a - b));\nconsole.log('original untouched:  ', nums);"
      }
    }
  },
  tables: [
    {
      at: 5,
      title: "Mutating vs non-mutating array methods",
      head: ["Mutates original (careful!)", "Returns new array (safe)"],
      rows: [
        ["`arr.sort(fn)`", "`arr.toSorted(fn)` or `[...arr].sort(fn)`"],
        ["`arr.reverse()`", "`arr.toReversed()` or `[...arr].reverse()`"],
        ["`arr.splice(i, n, ...)`", "`arr.toSpliced(i, n, ...)` or `slice` + spread"],
        ["`arr.push(x)`", "`[...arr, x]`"],
        ["`arr[i] = x`", "`arr.with(i, x)` or `arr.map(...)`"]
      ],
      note: "Modern JS added `toSorted`, `toReversed`, `toSpliced` and `with` specifically so immutable updates stop needing boilerplate copies."
    },
    {
      at: 6,
      title: "What `JSON.stringify` does to JS values",
      head: ["Input", "Output in JSON string"],
      rows: [
        ["`{ a: undefined, b: 1 }`", "`{\"b\":1}` (`undefined` dropped)"],
        ["`{ fn: () => {} }`", "`{}` (functions dropped)"],
        ["`{ when: new Date(0) }`", "`{\"when\":\"1970-01-01T00:00:00.000Z\"}`"],
        ["`[NaN, Infinity, undefined]`", "`[null,null,null]`"],
        ["`new Map([['a', 1]])`", "`{}` (lost!)"],
        ["Circular object", "Throws `TypeError`"]
      ],
      note: "Never rely on `JSON.parse(JSON.stringify(x))` as a general deep clone — use `structuredClone(x)` instead."
    }
  ],
  more: {
    3: {
      trade: "Immutable updates make change detection cheap (a single `===` check), but deeply cloning huge lists on every keystroke hurts CPU and memory."
    },
    5: {
      how: "Paste this into the Console to prove `sort()` changes the original array.",
      lang: "js",
      code: "const a = [10, 2, 30];\nconst b = a.sort();\nconsole.log('a:', a, 'b === a:', b === a);",
      out: "a: [ 10, 2, 30 ] b === a: true",
      see: "`a` itself was reordered in place — `b` is just another name for the exact same array."
    },
    7: {
      trade: "Barrel files (`index.js` re-exporting everything from 40 files) make imports look neat, but can hurt tree shaking and slow down dev servers and test runners."
    }
  },
  staff: [
    "Validate external JSON right where it enters your app (with Zod or a manual parser). Once checked at the boundary, internal modules can trust the shape instead of sprinkling `?.` defensively on every line.",
    "Balance immutability against cost: copying a 20-item state slice is effectively free and enables instant `===` checks, whereas cloning a 50,000-row dataset inside a hot loop causes GC pauses and jank.",
    "Static ES `import` enables tree shaking and dynamic `import()` enables route/feature code splitting. Watch out for giant barrel `index.ts` re-exports that pull unused modules into production chunks.",
    "Treat every module's exports as a public contract: export as little as possible, keep names stable, and deprecate gracefully before removing so refactors stay local."
  ],
  deeper: {
    titles: [
      "Validate JSON once at the boundary",
      "Immutability vs hot-path allocation",
      "Module design drives bundle size",
      "Minimal exports as an API contract"
    ],
    next: ["js-basics", "unknown", "npm-bundlers"]
  },
  practice: {
    title: "How teams keep data transforms clean",
    after: 1,
    points: [
      ["Prefer `Map`/`Set` for dynamic lookups", "Checking `seen.has(id)` is `O(1)`, and `Map` avoids prototype-key collisions like `'toString'` or `'__proto__'`."],
      ["Name intermediate steps", "Break 6-step `.filter().map().reduce()` chains with clear variable names when logic gets subtle."],
      ["Avoid side-effectful barrel files", "Keep module top levels free of side effects so bundlers can safely drop unused exports (`\"sideEffects\": false`)."]
    ]
  },
  senior: {
    layers: {
      title: "Common object, array & JSON bugs",
      head: ["Bug", "Cause", "Fix"],
      rows: [
        ["Nested edit updates original state", "Shallow spread `{ ...obj }` shares inner objects", "Copy each changed level or `structuredClone`"],
        ["`[10, 9, 1].sort()` → `[1, 10, 9]`", "Default string sort + in-place mutation", "Pass `(a, b) => a - b` on a copy / `toSorted`"],
        ["`Date` loses `.getFullYear()`", "`JSON.parse` restores dates as ISO strings", "Rehydrate explicitly at the API layer"],
        ["`obj[userInput]` hits `toString`", "Plain objects inherit `Object.prototype`", "Use `new Map()` or `Object.create(null)`"],
        ["Bundle includes unused helpers", "Huge barrel file or `import *` with side effects", "Import directly + mark `sideEffects: false`"],
        ["`JSON.stringify` crashes", "Circular object reference", "Use a cycle-safe serializer or `structuredClone`"]
      ],
      note: "Most mysterious 'state changed by itself' bugs trace back to one shared reference or an accidental in-place `sort()`."
    },
    groups: [
      [
        "Choosing the right structure",
        [
          ["Object vs `Map`", "Use plain objects for fixed known records (and JSON); use `Map` for arbitrary dynamic keys, frequent adds/deletes and non-string keys."],
          ["Array vs `Set`", "Use `Set` for membership checks and deduplication (`[...new Set(ids)]`)."]
        ]
      ],
      [
        "Safe parsing",
        [
          ["Wrap `JSON.parse` in `try/catch`", "Corrupt `localStorage` or truncated responses throw `SyntaxError` immediately."]
        ]
      ]
    ],
    measure: [
      "**Mutation check:** verify original input arrays remain unchanged in unit tests after transforms.",
      "**Bundle report:** inspect unused code pulled in through barrel files or `import *`.",
      "**Boundary check:** test malformed JSON and missing fields against your API parser."
    ],
    code: {
      lang: "js",
      src: "const orig = { user: { name: 'Sam' } };\nconst shallow = { ...orig };\nconst deep = structuredClone(orig);\nshallow.user.name = 'Bo';\nconsole.log('orig after shallow:', orig.user.name, '| deep:', deep.user.name);",
      see: "`orig after shallow: Bo | deep: Sam` — proof that spread shares nested objects while `structuredClone` separates them."
    },
    add: "Senior engineers tie data structures directly to correctness, performance and shipping size: validating JSON once at entry, picking `Map`/`Set` for dynamic keys, knowing when immutability pays off vs costs memory, and treating ES module exports as tree-shakeable APIs."
  },
  sources: [
    ["MDN: Working with objects", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects"],
    ["MDN: Array reference", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array"],
    ["MDN: `structuredClone()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"],
    ["MDN: JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"]
  ],
  code: `// Run with: node orders.js
const orders = [
  { id: 1, item: 'tea', pence: 350, paid: true },
  { id: 2, item: 'cake', pence: 420, paid: false },
  { id: 3, item: 'soup', pence: 600, paid: true }
];

const total = orders
  .filter(({ paid }) => paid)
  .reduce((sum, { pence }) => sum + pence, 0);
console.log(total); // 950

// Change one item without touching the original
const updated = orders.map(o => (o.id === 2 ? { ...o, paid: true } : o));
console.log(orders[1].paid, updated[1].paid); // false true

console.log([10, 9, 1].sort());                // [ 1, 10, 9 ] compared as text
console.log([10, 9, 1].sort((a, b) => a - b)); // [ 1, 9, 10 ]
console.log(JSON.stringify({ a: undefined, when: new Date(0) }));`,
  walk: [
    "`.filter(({ paid }) => paid)` destructures each order and keeps only paid ones without modifying `orders`.",
    "`.reduce(...)` folds the matching orders into one total (`950` whole pennies).",
    "`.map` replaces only order `2` with `{ ...o, paid: true }`, leaving `orders[1].paid` as `false`.",
    "`sort()` with no comparator sorts numbers alphabetically (`1, 10, 9`); `(a, b) => a - b` sorts numerically.",
    "`JSON.stringify` silently drops `a: undefined` and converts the `Date` to an ISO string."
  ],
  blocks: {
    main: ["javascript", "orders pipeline, immutable update, sort & JSON"],
    intro: "Run the café order example first, then confirm two everyday patterns: `structuredClone` vs spread, and `Set` deduplication.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "shallow spread vs structuredClone",
        src: "const orig = { item: 'tea', meta: { sugar: 1 } };\nconst shallow = { ...orig };\nconst deep = structuredClone(orig);\nshallow.meta.sugar = 3;\nconsole.log('orig sugar:', orig.meta.sugar);\nconsole.log('deep sugar:', deep.meta.sugar);",
        out: "orig sugar: 3\ndeep sugar: 1",
        notes: [
          "Changing `shallow.meta.sugar` accidentally modified `orig.meta.sugar` because `meta` is a nested reference.",
          "`structuredClone` copies nested objects cleanly (and even handles `Date`, `Map`, `Set` and cycles)."
        ]
      },
      {
        lang: "javascript",
        title: "deduplicate cleanly with Set",
        src: "const tags = ['tea', 'cake', 'tea', 'soup', 'cake'];\nconsole.log([...new Set(tags)]);",
        out: "[ 'tea', 'cake', 'soup' ]",
        notes: [
          "`Set` preserves first-seen order and checks membership in `O(1)` average time."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "copy", label: "Copy method", options: ["const b = a", "const b = { ...a }", "const b = structuredClone(a)", "JSON.parse(JSON.stringify(a))"] }
    ],
    run: v => {
      const m = {
        "const b = a": "<b>No copy at all.</b> Both variables point to the same object. Editing top-level or nested fields changes <code>a</code>.",
        "const b = { ...a }": "<b>Shallow copy.</b> Top-level fields are separate; nested objects/arrays remain shared with <code>a</code>.",
        "const b = structuredClone(a)": "<b>True deep copy</b> for plain data, <code>Date</code>, <code>Map</code>, <code>Set</code> and cycles. Throws on functions/DOM nodes.",
        "JSON.parse(JSON.stringify(a))": "<b>Lossy deep copy.</b> Drops <code>undefined</code> and functions, turns <code>Date</code> into string, fails on circular refs."
      };
      return m[v.copy];
    }
  },
  demos: [
    {
      title: "Pick the right array method",
      read: "Pick your goal to see which method fits and whether it mutates the original array.",
      controls: [
        { id: "goal", label: "What do you need?", options: ["Transform every item", "Keep matching items", "Combine into one value", "Sort numbers safely", "Run a side effect per item"] }
      ],
      run: v => {
        const g = {
          "Transform every item": "<b><code>arr.map(x =&gt; ...)</code></b> — returns a new array of the same length. Safe (non-mutating).",
          "Keep matching items": "<b><code>arr.filter(x =&gt; ...)</code></b> — returns a new shorter/equal array. Safe (non-mutating).",
          "Combine into one value": "<b><code>arr.reduce((acc, x) =&gt; ..., init)</code></b> — returns one accumulated result. Safe (non-mutating).",
          "Sort numbers safely": "<b><code>arr.toSorted((a, b) =&gt; a - b)</code></b> (or <code>[...arr].sort(...)</code>). Plain <code>arr.sort()</code> mutates and sorts as text!",
          "Run a side effect per item": "<b><code>arr.forEach(x =&gt; ...)</code></b> (or <code>for...of</code>) — returns <code>undefined</code>."
        };
        return g[v.goal];
      }
    }
  ],
  exercises: [
    [
      "Fix the number sort bug",
      "A leaderboard runs `scores.sort()` on `[100, 20, 5]` and gets `[100, 20, 5]`. Fix it without mutating `scores`.",
      "Use a comparator and avoid mutating the original array.",
      "`const sorted = [...scores].sort((a, b) => a - b);` (or `scores.toSorted((a, b) => a - b)`), giving `[5, 20, 100]`."
    ],
    [
      "Spot the JSON trap",
      "You save `{ created: new Date('2026-01-01'), note: undefined }` to `localStorage` with `JSON.stringify` and read it back. What do you get?",
      "Check what JSON drops and what happens to `Date`.",
      "`{ created: '2026-01-01T00:00:00.000Z' }` — `note` vanished completely and `created` is now a string, not a `Date`."
    ],
    [
      "Update one object immutably",
      "Given `orders`, return a new array where only the order with `id === 2` gets `paid: true`, without mutating `orders`.",
      "Use `map` with a conditional spread.",
      "`orders.map(o => o.id === 2 ? { ...o, paid: true } : o)`."
    ]
  ],
  myths: [
    ["`{ ...obj }` makes a full deep copy.", "It only copies one level; nested objects and arrays remain shared references."],
    ["`sort()` sorts numbers numerically by default.", "Without a compare function, elements are converted to strings (`10` comes before `2`)."],
    ["`sort()` returns a new sorted array leaving the original untouched.", "Plain `sort()` mutates the original array in place — use `toSorted()` or copy first."],
    ["`JSON.parse(JSON.stringify(x))` clones everything safely.", "It drops `undefined`, functions, `Map`/`Set`, turns `Date` into strings, and throws on circular refs."],
    ["`map` and `forEach` are interchangeable.", "`map` allocates and returns a new transformed array; `forEach` returns `undefined` for side effects."],
    ["Re-exporting everything from one `index.js` barrel has no downside.", "Giant barrels can defeat tree shaking and slow down builds and test startup."]
  ],
  mistakes: [
    "Mutating a nested field on a shallow copy `{ ...state }` and wondering why the previous state changed too.",
    "Calling `JSON.parse` on untrusted or `localStorage` strings without `try/catch`.",
    "Using plain objects as dictionaries for arbitrary user-provided keys (use `Map` instead).",
    "Forgetting the initial accumulator value `0` / `{}` in `.reduce()`."
  ],
  say: "Objects group named values and arrays keep order. Assigning an object copies its reference, not its data, so spread makes only a shallow copy while structuredClone handles deep copies of plain data. For transforms, map returns a same-length array, filter keeps matches, reduce combines into one value, and forEach is for side effects — while sort mutates and compares as text unless you pass a comparator. I also remember JSON drops functions and undefined fields and turns dates into strings.",
  follow: [
    "At a production level I validate JSON right where it enters the app, balance immutable updates against hot-path allocations, and keep ES module exports focused and side-effect free so bundlers can tree-shake dead code and split routes with dynamic import.",
    ["Why does `reduce` sometimes fail on an empty array?", "Without an initial value argument, `reduce` throws a `TypeError` on `[]`. Always pass the initial value (like `0` or `{}`)."],
    ["When should you pick `Map` over a plain object?", "When keys are dynamic, non-strings, frequently added/deleted, or could collide with prototype properties like `constructor` or `toString`."],
    ["What is the difference between static `import` and dynamic `import()`?", "Static `import` runs ahead of time and supports tree shaking; dynamic `import()` returns a promise and splits code into a separate lazy-loaded chunk."],
    ["What does `structuredClone` NOT clone?", "Functions, DOM nodes, class methods/prototypes and symbols — it throws a `DataCloneError` on functions or DOM nodes."]
  ],
  check: [
    ["Does `{ ...obj }` copy nested objects?", "No — spread is a shallow copy (top level only)."],
    ["What does `[10, 9, 1].sort()` return?", "`[1, 10, 9]` — it compares as strings and mutates the original array."]
  ],
  quiz: [
    ["Which array method returns a new array of the exact same length?", "`map`."],
    ["Name two things lost by `JSON.stringify`.", "Functions and `undefined` fields (also symbols, `Map`/`Set` contents, and `Date` objects become strings)."],
    ["What modern method sorts without mutating the original array?", "`toSorted((a, b) => a - b)` (or `[...arr].sort(...)`)."],
    ["How do you quickly deduplicate an array of primitives?", "`[...new Set(arr)]`."]
  ],
  keys: [
    "Objects/arrays copy by reference; spread is shallow, `structuredClone` is deep.",
    "Use `map` (transform), `filter` (select), `reduce` (combine) and `forEach` (side effects).",
    "`sort()` mutates and compares as text — pass `(a, b) => a - b` on a copy or use `toSorted()`.",
    "JSON drops `undefined` and functions and turns `Date` into ISO strings."
  ],
  moreKeys: [
    "Use `Map`/`Set` for dynamic keys and fast uniqueness lookups.",
    "Keep ES module exports lean so bundlers can tree-shake and code-split effectively."
  ],
  rule: "Treat shared data as immutable by default — copy before mutating, validate JSON at the edge, and keep module exports lean.",
  portal: {
    good: [
      "Assigning an object copies the reference, so both names point to the same object.",
      "Spread copies one level only. `structuredClone` makes a deep copy of most plain data.",
      "`map` returns a new array of the same length. Use `forEach` when you want only side effects.",
      "`sort` changes the original array and compares as text by default. Pass a compare function for numbers.",
      "JSON drops functions and `undefined` fields, and turns dates into strings."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "arrays", "objects", "json"],
      src: "// Run with: node orders.js\nconst orders = [\n  { id: 1, item: 'tea', pence: 350, paid: true },\n  { id: 2, item: 'cake', pence: 420, paid: false },\n  { id: 3, item: 'soup', pence: 600, paid: true }\n];\n\nconst total = orders\n  .filter(({ paid }) => paid)\n  .reduce((sum, { pence }) => sum + pence, 0);\nconsole.log(total); // 950\n\n// Change one item without touching the original\nconst updated = orders.map(o => (o.id === 2 ? { ...o, paid: true } : o));\nconsole.log(orders[1].paid, updated[1].paid); // false true\n\nconsole.log([10, 9, 1].sort());                // [ 1, 10, 9 ] compared as text\nconsole.log([10, 9, 1].sort((a, b) => a - b)); // [ 1, 9, 10 ]\nconsole.log(JSON.stringify({ a: undefined, when: new Date(0) }));"
    }
  }
});
