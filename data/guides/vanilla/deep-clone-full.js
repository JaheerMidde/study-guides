registerGuide("deep-clone-full", {
  id: "deep-clone-full",
  track: "vanilla",
  order: 8,
  level: "Hard",
  title: "Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays)",
  concepts: ["js", "memory", "recursion", "structures"],
  goal: "You will be able to write a **complete, cycle-safe `deepClone(value, seen = new WeakMap())`** supporting **`Date`, `RegExp` (including `lastIndex`), `Map`, `Set`, `ArrayBuffer` / `TypedArray`s / `DataView`, `Symbol` keys, custom prototypes, property descriptors**, and **circular references** — and know exactly when **`structuredClone()`** beats a custom clone!",
  expects: "This Hard JS coding task separates memorized `JSON.parse(JSON.stringify(x))` answers from genuine JS mastery. Interviewers probe: **circular references (`WeakMap` *before* recursing!)**, **built-in types (`Date`, `RegExp.lastIndex`, `Map`, `Set`, `Uint8Array`)**, **`Symbol` keys**, **non-enumerable/descriptor preservation**, and **cross-realm `Object.prototype.toString.call()`**!",
  ask: [
    "Write a `deepClone` handling circular references, `Date`, `RegExp`, `Map`, `Set`, and typed arrays.",
    "Why must `seen.set(source, copy)` happen **before** recursively cloning its children?",
    "Why use `WeakMap` instead of `Map` for tracking visited objects?",
    "Where does native `structuredClone()` still fall short compared to a custom deep clone?"
  ],
  words: [
    ["Deep clone", "Creates a completely independent copy of an object graph so mutating nested objects never affects the original."],
    ["Circular reference", "When `a.self = a` (or `a → b → a`) — causes naive recursion to crash with `RangeError: Maximum call stack size exceeded`!"],
    ["`WeakMap` (`seen`)", "Maps each source object to its clone shell so cycles return the existing clone immediately without leaking memory!"],
    ["`Object.prototype.toString.call(x)`", "Cross-realm-safe type tag check (returns `'[object Date]'`, `'[object RegExp]'`, `'[object Uint8Array]'` even across iframes!)."],
    ["`RegExp.lastIndex`", "Stateful cursor on global/sticky regexes (`g`/`y`) — `new RegExp(r.source, r.flags)` resets it to `0` unless you copy `copy.lastIndex = r.lastIndex`!"],
    ["`ArrayBuffer` / `TypedArray`", "Binary buffers (`Uint8Array`, `Int32Array`, `Float64Array`) — clone via `source.slice(0)` or `new TypedArray(source.buffer.slice(...))` so buffers aren't shared!"],
    ["`Reflect.ownKeys(obj)`", "Returns **both** string keys AND `Symbol` keys (including non-enumerable own keys) — strictly richer than `Object.keys()`!"],
    ["`Object.getOwnPropertyDescriptors`", "Preserves `writable`, `enumerable`, `configurable`, and getters/setters when needed."],
    ["`Object.getPrototypeOf(obj)`", "Preserves the prototype chain when creating the clone shell via `Object.create(proto)`."],
    ["`structuredClone(val)`", "Built-in modern Web/Node API handling cycles, `Date`, `RegExp`, `Map`, `Set`, `TypedArray`, `Error`, `BigInt` natively!"],
    ["`JSON.parse(JSON.stringify(x))`", "Broken shortcut: drops `undefined`, functions, `Symbol`s; turns `Date` → string, `NaN`/`Infinity` → `null`, `RegExp`/`Map`/`Set` → `{}`; crashes on cycles!"],
    ["`WeakMap` key order bug", "Wait: inserting `seen.set(val, clone)` **before** recursing into children/Map keys/Set values is what breaks infinite cycles!"]
  ],
  like: [
    "Photocopying a choose-your-own-adventure book with cross-references",
    "This explains the `WeakMap` 'register-before-recurse' trick forever.",
    [
      ["`seen = new WeakMap()`", "Your master index card: *'Original Chapter 4 → Photocopy Page 12'*."],
      ["Register **before** copying contents", "Reserve blank Photocopy Page 12 **first** — so if Chapter 4 says *'see Chapter 4'*, you immediately write *'see Photocopy Page 12'* instead of photocopying infinitely!"],
      ["`Date` / `RegExp` / `Uint8Array`", "Special fold-out maps/charts that need their exact tool (not a plain blank sheet `{}`)."]
    ]
  ],
  flow: [
    "Primitive or function? Return directly (no cloning needed)",
    "Already in `seen` (`WeakMap`)? Return cached clone (breaks cycles!)",
    "Handle built-in tags: `Date`, `RegExp` (+`lastIndex`), `ArrayBuffer`, `TypedArray`, `DataView`",
    "Allocate shell (`[]`, `new Map()`, `new Set()`, `Object.create(proto)`)",
    "**`seen.set(val, copy)` FIRST**, then recursively copy children + `Reflect.ownKeys`"
  ],
  who: ["`WeakMap` FIRST", "`toString` tags", "`RegExp.lastIndex`", "`TypedArray` buffer", "`Reflect.ownKeys`"],
  read: "Create the **empty shell**, store **`seen.set(source, copy)` immediately**, *then* recursively fill `Date`, `RegExp`, `Map`, `Set`, `TypedArray`, and `Reflect.ownKeys`!",
  explain: [
    "Naive `JSON.parse(JSON.stringify(x))` fails badly: it destroys `Date` (becomes string), `RegExp`/`Map`/`Set` (become `{}`), `undefined`/functions/`Symbol`s (dropped), `NaN`/`Infinity` (become `null`), and **throws on circular references**. In production apps, reach for built-in **`structuredClone(x)`** first — it natively handles cycles, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, `TypedArray`, `BigInt`, and `Error`!",
    "When implementing `deepClone` yourself (or when you need to handle **functions, custom prototypes, `Symbol` keys, or getters/descriptors** that `structuredClone` throws on or strips!), the single most important invariant is **registering the empty shell in `seen = new WeakMap()` *before* recursing into any child property, Map key/value, or Set item**. That handles `a.self = a`, mutual cycles (`a.b = b; b.a = a`), and **shared references (DAGs)** preserving exact graph topology!",
    "Use **`Object.prototype.toString.call(val)`** for realm-safe built-in detection (works even across iframes and Node `vm` contexts where `instanceof Date` fails!)."
  ],
  steps: [
    [
      "Short-circuit primitives & functions",
      "If `val === null || typeof val !== 'object'`, return `val` (note: primitives are immutable; functions are returned by reference — explain why!).",
      "Notice `typeof null === 'object'` in JS, so check `val === null` explicitly!"
    ],
    [
      "Check `seen = new WeakMap()` immediately",
      "If `seen.has(val)`, return `seen.get(val)`.",
      "Breaks cycles **AND** preserves shared DAG references (`clone.x === clone.y` when `orig.x === orig.y`)."
    ],
    [
      "Detect exact type via `Object.prototype.toString.call(val)`",
      "Realm-safe even across iframes and `vm.runInNewContext` (beats `instanceof`!).",
      "Handle value-leaf types cleanly: `Date` (`new Date(val.getTime())`), `RegExp` (`new RegExp(val.source, val.flags)` + copy `lastIndex`), `ArrayBuffer` (`val.slice(0)`), `DataView` (clone underlying buffer + `byteOffset` + `byteLength`), and `TypedArray` (`ArrayBuffer.isView(val)` -> `new val.constructor(val.buffer.slice(val.byteOffset, val.byteOffset + val.byteLength))`)."
    ],
    [
      "Handle `Map` and `Set` (register shell BEFORE recursing!)",
      "Allocate `const copy = new Map(); seen.set(val, copy);` then `for (const [k, v] of val) copy.set(deepClone(k, seen), deepClone(v, seen));` — cloning **both** keys AND values!",
      "Same for `Set`: `seen.set(val, copy)` before adding `deepClone(item, seen)` — handles self-referencing `set.add(set)`!"
    ],
    [
      "Handle `Array` & plain/class objects (preserve prototype)",
      "Allocate `Array.isArray(val) ? [] : Object.create(Object.getPrototypeOf(val))`, then **`seen.set(val, copy)`** immediately.",
      "Loop `Reflect.ownKeys(val)` so both string AND `Symbol` own keys are copied (watch descriptors if copying non-enumerables or getters/setters!)."
    ],
    [
      "Know when to use `structuredClone()` vs custom",
      "`structuredClone()` is native C++ fast and handles cycles + `Date`/`RegExp`/`Map`/`Set`/`TypedArray`/`BigInt` — **but** throws `DataCloneError` on **functions**, **DOM nodes**, and **Symbols** (and strips custom class prototypes/getters!).",
      "Mention `WeakMap` vs `Map` too: `WeakMap` lets temporary clone graphs be garbage-collected automatically if an error aborts mid-clone."
    ]
  ],
  detail: {
    gives: "Exact graph-preserving deep clone surviving cycles, shared refs, `Date`, `RegExp.lastIndex`, `Map`, `Set`, `ArrayBuffer`, `TypedArray`, `DataView`, `Symbol` keys, and cross-realm values.",
    not: "Does **not** clone DOM nodes, closures inside functions, or private `#fields` (native `structuredClone` throws `DataCloneError` on those too!)."
  },
  tables: [
    {
      at: 3,
      title: "`JSON` vs `structuredClone` vs Custom `deepClone`",
      head: ["Type / Feature", "`JSON.parse(stringify)`", "`structuredClone()`", "Our `deepClone()`"],
      rows: [
        ["Circular references", "**Crashes**", "Supported", "**Supported (`WeakMap`)**"],
        ["`Date` / `RegExp`", "String / `{}`", "Supported (`lastIndex` reset!)", "**Supported (+ `lastIndex`!)**"],
        ["`Map` / `Set`", "`{}` / `{}`", "Supported", "**Supported (incl. cycle keys)**"],
        ["`ArrayBuffer` / `TypedArray`", "Corrupted object", "Supported", "**Supported (copied buffer)**"],
        ["`Symbol` keys / prototypes", "Dropped / stripped", "Stripped / throws", "**Preserved (`Reflect.ownKeys`)**"],
        ["Functions / `undefined`", "Dropped", "Throws on fn", "Returns fn / keeps `undefined`"]
      ],
      note: "Fun subtlety: **`structuredClone(/a/g)` resets `lastIndex` to `0`**, whereas our custom clone copies `copy.lastIndex = val.lastIndex` explicitly!"
    }
  ],
  more: {
    3: {
      how: "Verify `TypedArray` buffer independence (changing clone bytes must NOT mutate original!):",
      lang: "js",
      code: "const orig = new Uint8Array([10, 20, 30]);\nconst view = orig.subarray(1, 3); // shares orig's buffer!\nconst copy = new view.constructor(view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength));\ncopy[0] = 99;\nconsole.log('orig:', [...orig], '| view:', [...view], '| copy:', [...copy]);",
      out: "orig: [ 10, 20, 30 ] | view: [ 20, 30 ] | copy: [ 99, 30 ]",
      see: "Slicing with **`byteOffset` & `byteLength`** clones only the subarray's window into a brand-new `ArrayBuffer` — zero accidental shared memory!"
    }
  },
  staff: [
    "Always **prefer `structuredClone()`** in modern application code unless you specifically need functions, custom class prototypes, `Symbol` keys, `RegExp.lastIndex`, or getter/descriptor preservation.",
    "Watch **`subarray()` offset bug**: `new Uint8Array(view.buffer.slice(0))` copies the *entire* underlying buffer (even bytes outside the subarray!). Always slice `(view.byteOffset, view.byteOffset + view.byteLength)`!",
    "Copy **non-zero `RegExp.lastIndex`** — stateful regexes with `/g` or `/y` flags silently break if you only call `new RegExp(r.source, r.flags)`.",
    "Mention **descriptor subtlety**: if an object has a getter `get full()`, reading `val[key]` invokes it and turns it into a static data property; using `Object.getOwnPropertyDescriptor` preserves getters/setters & writability intact (except on `Array.length`, which is handled safely via `[]`!)."
  ],
  deeper: {
    titles: [
      "`subarray` `byteOffset` + `byteLength` buffer cloning",
      "Preserving `RegExp.lastIndex` & `Reflect.ownKeys`",
      "Getter/descriptor cloning vs simple assignment",
      "Comparing `deepClone` with `deepEqual` (dual graph traversal)"
    ],
    next: ["shallow-deep-copy", "deep-equal", "find-memory-leak"]
  },
  practice: {
    title: "Quick verification tests",
    after: 1,
    points: [
      ["Self-cycle", "`a.self = a` → `c.self === c && c !== a`."],
      ["Mutating cloned `TypedArray` / `Map` / `Date`", "Never mutates the original."],
      ["Shared reference preserved", "`orig.x === orig.y` → `clone.x === clone.y` (same DAG shape!)."]
    ]
  },
  senior: {
    layers: {
      title: "Complete `deepClone` architecture",
      head: ["Concern", "Solution"],
      rows: [
        ["Cycles & shared DAGs", "`WeakMap` (`seen.set(val, copy)` **before** recursing!)"],
        ["Cross-realm safety", "`Object.prototype.toString.call(val)` (beats `instanceof`)"],
        ["`Date` / `RegExp`", "`new Date(val.getTime())` / `new RegExp(source, flags)` + `lastIndex`"],
        ["`Map` / `Set`", "Register empty shell first, recursively clone **keys AND values**"],
        ["Binary views", "`ArrayBuffer.isView(val)` -> clone `(byteOffset, byteOffset + byteLength)`"],
        ["Keys & proto", "`Object.create(Object.getPrototypeOf(val))` + `Reflect.ownKeys(val)`"]
      ],
      note: "Passing a default `seen = new WeakMap()` scopes the cache per top-level call — zero stale state across calls!"
    },
    groups: [
      [
        "Cross-realm trap",
        [
          ["Why `val instanceof Date` fails", "A `Date` created inside an `<iframe>` or Node `vm` has a *different* `Date.prototype`, so `instanceof Date` returns `false`!"]
        ]
      ]
    ],
    measure: [
      "**Verification:** verify cycles, `Date`, `RegExp.lastIndex`, `Map`, `Set`, `Uint8Array` subarray, `Symbol` key, and `orig !== clone`."
    ],
    code: {
      lang: "js",
      src: "const re = /a/g; re.exec('aba');\nconst cloned = new RegExp(re.source, re.flags); cloned.lastIndex = re.lastIndex;\nconsole.log('orig lastIndex:', re.lastIndex, '| cloned:', cloned.lastIndex);",
      see: "`orig lastIndex: 1 | cloned: 1` — stateful regex cursor preserved!"
    },
    add: "Senior engineers **register the shell in `WeakMap` before recursing**, use **realm-safe `toString` tags**, slice **`TypedArray` by `byteOffset/byteLength`**, preserve **`RegExp.lastIndex` + `Symbol` keys + prototype**, and state clearly when **`structuredClone()`** is the right default."
  },
  sources: [
    ["MDN: `structuredClone()`", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"],
    ["MDN: `WeakMap`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap"],
    ["MDN: `ArrayBuffer.isView()` & Typed Arrays", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/isView"]
  ],
  code: `function deepClone(value, seen = new WeakMap()) {
  // 1. Primitives & functions
  if (value === null || typeof value !== 'object') return value;

  // 2. Break cycles & preserve shared DAG references
  if (seen.has(value)) return seen.get(value);

  const tag = Object.prototype.toString.call(value); // cross-realm safe!

  // 3. Leaf built-ins
  if (tag === '[object Date]') return new Date(value.getTime());
  if (tag === '[object RegExp]') {
    const copy = new RegExp(value.source, value.flags);
    copy.lastIndex = value.lastIndex; // preserve stateful /g or /y cursor!
    return copy;
  }
  if (tag === '[object ArrayBuffer]') return value.slice(0);
  if (ArrayBuffer.isView(value)) {
    const bufCopy = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
    if (tag === '[object DataView]') return new DataView(bufCopy);
    return new value.constructor(bufCopy); // Uint8Array, Int32Array, Float64Array, etc.
  }

  // 4. Container built-ins (register in seen BEFORE recursing!)
  if (tag === '[object Map]') {
    const copy = new Map();
    seen.set(value, copy);
    for (const [k, v] of value.entries()) {
      copy.set(deepClone(k, seen), deepClone(v, seen));
    }
    return copy;
  }
  if (tag === '[object Set]') {
    const copy = new Set();
    seen.set(value, copy);
    for (const item of value.values()) {
      copy.add(deepClone(item, seen));
    }
    return copy;
  }

  // 5. Arrays & objects (preserve prototype + Symbol & string own keys!)
  const copy = Array.isArray(value)
    ? new Array(value.length)
    : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);

  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) continue;
    if ('value' in desc) {
      desc.value = deepClone(desc.value, seen);
    }
    Object.defineProperty(copy, key, desc);
  }
  return copy;
}`,
  walk: [
    "`seen.has(value)` immediately returns the cached shell clone, breaking self-cycles (`a.self = a`) and preserving shared DAG structure.",
    "`Object.prototype.toString.call(value)` detects `Date`, `RegExp`, `ArrayBuffer`, `Map`, `Set` safely even across iframes or Node `vm` realms.",
    "`value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength)` handles `TypedArray.subarray()` without leaking extra buffer bytes!",
    "`Reflect.ownKeys(value)` + `Object.defineProperty` copies string keys, `Symbol` keys, descriptors, and getters/setters while keeping the prototype chain intact."
  ],
  blocks: {
    main: ["javascript", "Cycle-safe deepClone covering all JS built-ins"],
    intro: "Run one comprehensive check covering circular refs, `Date`, `RegExp.lastIndex`, `Map`, `Set`, `Uint8Array`, and `Symbol` keys:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify every built-in & cycle invariant",
        cont: true,
        src: "const sym = Symbol('id');\nconst re = /x/g; re.exec('axb');\nconst orig = {\n  date: new Date(1700000000000),\n  re,\n  map: new Map([['k', { n: 1 }]]),\n  set: new Set([{ s: 2 }]),\n  bytes: new Uint8Array([1, 2, 3]).subarray(1, 3),\n  [sym]: 'secret'\n};\norig.self = orig;\n\nconst copy = deepClone(orig);\ncopy.bytes[0] = 99;\ncopy.map.get('k').n = 42;\nconsole.log('cycle ok:', copy.self === copy && copy !== orig);\nconsole.log('date ok:', copy.date.getTime() === orig.date.getTime() && copy.date !== orig.date);\nconsole.log('re.lastIndex:', copy.re.lastIndex);\nconsole.log('orig bytes/map untouched:', [...orig.bytes], orig.map.get('k').n);\nconsole.log('symbol ok:', copy[sym]);",
        out: "cycle ok: true\ndate ok: true\nre.lastIndex: 2\norig bytes/map untouched: [ 2, 3 ] 1\nsymbol ok: secret",
        notes: [
          "Every built-in, subarray buffer, `RegExp.lastIndex`, `Symbol` key, and circular reference passes cleanly!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hasCycle", label: "Circular ref (a.self = a)? (1=yes, 0=no)", min: 0, max: 1, value: 1 },
      { id: "hasFn", label: "Contains function / Symbol key? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const json = v.hasCycle ? "CRASHES (TypeError: circular)" : v.hasFn ? "Drops fn/Symbol silently!" : "Loses Date/RegExp/Map/Set/undefined";
      const sc = v.hasFn ? "THROWS DataCloneError on fn / drops Symbol keys" : "FAST & PERFECT (native structuredClone!)";
      return `• <code>JSON.parse(stringify)</code>: ${json}<br>
        • <code>structuredClone()</code>: <b>${sc}</b><br>
        • Custom <code>deepClone()</code>: <b>Handles all cleanly (preserves fn ref, Symbol keys, lastIndex & proto!)</b>`;
    }
  },
  exercises: [
    [
      "Why register `seen.set(value, copy)` *before* recursing?",
      "What happens if you write `const copy = cloneChildren(value); seen.set(value, copy);` on `a.self = a`?",
      "Is `a` inside `seen` during recursion?",
      "No! `seen.has(a)` is `false` on every recursive call → **`RangeError: Maximum call stack size exceeded`**!"
    ],
    [
      "Spot the `TypedArray` subarray bug",
      "A dev clones `const sub = new Uint8Array([1,2,3,4]).subarray(2, 4)` using `new sub.constructor(sub.buffer.slice(0))`. What is `cloned.length`?",
      "What does `sub.buffer` point to?",
      "`cloned.length` is **`4`** (`[1,2,3,4]`), NOT `2` (`[3,4]`)! Always pass `(sub.byteOffset, sub.byteOffset + sub.byteLength)`."
    ],
    [
      "Why use `Object.prototype.toString.call(val)`?",
      "Give one real environment where `val instanceof Date` returns `false` even though `val` IS a real `Date`.",
      "Multiple JS realms.",
      "Cross-iframe objects or Node `vm.runInNewContext` realms (each realm has its own `Date` constructor!)."
    ]
  ],
  myths: [
    ["`JSON.parse(JSON.stringify(x))` is a safe deep clone.", "Destroys `Date`, `RegExp`, `Map`, `Set`, `undefined`, `NaN`, `Infinity`, `Symbol`s and crashes on cycles."],
    ["`structuredClone()` clones every JS value including functions and DOM nodes.", "It throws **`DataCloneError`** on functions, DOM nodes, and strips class prototypes."],
    ["`instanceof Date` works safely everywhere in browsers and Node.", "Fails across iframes / Node `vm` realms — use **`Object.prototype.toString.call(val)`**."],
    ["`new RegExp(r.source, r.flags)` copies everything about a `RegExp`.", "It resets **`lastIndex`** to `0` on `/g` and `/y` regexes!"],
    ["`new Map()` and `new WeakMap()` are interchangeable for `seen`.", "`WeakMap` allows garbage collection and never holds strong refs to source objects if cloning fails partway."]
  ],
  mistakes: [
    "Calling `seen.set(val, copy)` *after* recursing (infinite loop on cycles!).",
    "Cloning `Map` values without cloning `Map` **keys** too.",
    "Copying `value.buffer.slice(0)` without `byteOffset` / `byteLength` on `TypedArray` views.",
    "Using `Object.keys()` and silently dropping `Symbol` own keys."
  ],
  say: "In production I reach for structuredClone first, because it natively handles cycles, Date, RegExp, Map, Set, ArrayBuffer and TypedArrays. When writing a custom deepClone — for example to keep Symbol keys, prototypes, RegExp.lastIndex or functions — I pass a WeakMap named seen to break cycles and preserve shared references. I detect built-ins with Object.prototype.toString.call for cross-realm safety, clone TypedArrays using byteOffset and byteLength so subarrays stay exact, copy RegExp.lastIndex, and for containers like Map, Set, arrays and objects I always create the empty shell and call seen.set before recursing into children or keys. Finally I copy string and Symbol keys using Reflect.ownKeys and property descriptors.",
  follow: [
    "Note that if a graph contains deeply nested non-cyclic objects (50,000 levels deep), switching recursion to an explicit stack prevents stack overflow just like iterative array flattening.",
    ["Why `seen.set(value, copy)` before recursing?", "Ensures self-cycles and mutual cycles immediately resolve to the shell clone instead of recursing forever."],
    ["Why slice with `byteOffset` and `byteLength`?", "A `subarray()` shares its parent `ArrayBuffer`; slicing `(0)` copies bytes outside the view."],
    ["What does `Reflect.ownKeys` catch that `Object.keys` misses?", "`Symbol` keys and non-enumerable own keys."],
    ["When does `structuredClone()` throw?", "On functions, DOM nodes, Symbols, and objects containing non-cloneable host handles."]
  ],
  check: [
    ["When must `seen.set(value, copy)` be called to prevent infinite recursion on cycles?", "**Before** recursing into any child property, Map key/value, or Set item."],
    ["Which built-in API should you prefer over `JSON.parse(JSON.stringify(x))`?", "`structuredClone(x)`."]
  ],
  quiz: [
    ["Which `RegExp` property gets lost by `new RegExp(r.source, r.flags)`?", "`lastIndex` (stateful cursor for `/g` and `/y`)."],
    ["Why use `Object.prototype.toString.call(x)` instead of `x instanceof Date`?", "Works safely across iframes and Node `vm` realms."],
    ["What bug happens if you clone a `Uint8Array.subarray` via `value.buffer.slice(0)`?", "Copies the entire backing buffer instead of just the subarray's `[byteOffset, byteOffset + byteLength]` slice."],
    ["Which JS method returns both string AND `Symbol` own keys?", "`Reflect.ownKeys(value)`."]
  ],
  keys: [
    "Prefer **`structuredClone()`** in app code; custom `deepClone` handles **fn, `Symbol`, proto, `lastIndex`**.",
    "Always **`seen.set(val, copy)` BEFORE recursing** (`WeakMap` for GC safety).",
    "Use **realm-safe `Object.prototype.toString.call()`** and **`byteOffset/byteLength`** for `TypedArray`.",
    "Clone **both Map keys & values**, preserve **`RegExp.lastIndex`**, copy via **`Reflect.ownKeys`**."
  ],
  moreKeys: [
    "Watch `Array.prototype.subarray` views sharing a larger backing `ArrayBuffer`.",
    "Keep `seen = new WeakMap()` scoped as a default parameter (never a module global!)."
  ],
  rule: "Register the shell in `WeakMap` first, respect cross-realm tags and buffer offsets, and copy `Symbol` keys too.",
  portal: {
    good: [
      "Prefer `structuredClone()`; custom clone uses `WeakMap` (`seen.set` **before** recursing) + `toString` tags.",
      "Preserve `RegExp.lastIndex`, `TypedArray` `(byteOffset, byteOffset + byteLength)`, Map keys & `Reflect.ownKeys`."
    ],
    code: {
      lang: "javascript",
      tags: ["js", "memory", "recursion"],
      src: "const copy = Array.isArray(val) ? [] : Object.create(Object.getPrototypeOf(val));\nseen.set(val, copy); // MUST happen before recursing!"
    }
  }
});
