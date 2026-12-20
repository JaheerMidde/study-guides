registerGuide("deep-equal", {
  id: "deep-equal",
  track: "js",
  order: 16,
  level: "Medium",
  title: "Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles",
  concepts: ["javascript", "algorithms", "recursion", "equality"],
  goal: "You will be able to write a rock-solid `deepEqual(a, b)` that compares primitives (`NaN`, `-0`), arrays, plain objects (key-order independent), `Date`, `RegExp`, `Map`, `Set` and circular references cleanly without blowing the call stack. The running example is verifying nested API snapshots and test assertions.",
  expects: "Interviewers love this problem because it tests **every JS corner case in one helper**: `Object.is` for `NaN`, `null` vs `object`, distinguishing `Array` vs plain object, comparing `Date` timestamps and `RegExp` flags, checking `Map`/`Set` entries properly, and breaking **circular reference loops** using a `WeakMap`.",
  ask: [
    "Implement `deepEqual(a, b)` handling objects, arrays, `Date`, `RegExp`, `Map`, `Set`, `NaN` and cycles.",
    "Why isn't `JSON.stringify(a) === JSON.stringify(b)` safe for deep equality?",
    "How do you prevent infinite recursion on circular references (`a.self = a`)?",
    "How should `deepEqual` handle `NaN` and `-0` vs `+0`?"
  ],
  words: [
    ["Deep equality", "Checking whether two values have the **same structure and contents**, even if they are different objects in memory."],
    ["Reference equality (`===`)", "Checking whether two variables point to the exact same object slot."],
    ["`Object.is(a, b)`", "Matches `===` except `NaN` equals `NaN` and `+0 !== -0` (note: check what your spec wants for `-0`!)."],
    ["`typeof null === 'object'`", "Classic JS quirk — always check `a === null || b === null` before treating values as objects."],
    ["Structural tag", "Checking `Object.getPrototypeOf` / `Array.isArray` / `instanceof` so `[]` never equals `{}` or `new Date()`."],
    ["Key-order independence", "`{ a: 1, b: 2 }` equals `{ b: 2, a: 1 }` even though `JSON.stringify` outputs differ!"],
    ["Circular reference", "An object containing a link back to itself or an ancestor (`a.self = a`)."],
    ["Visited `WeakMap`", "Tracks `(nodeA -> nodeB)` pairs currently being compared to stop infinite recursion safely."],
    ["`Date.prototype.getTime()`", "Returns numeric timestamp (`NaN` for `Invalid Date`, so compare with `Object.is`!)."],
    ["`RegExp.source` & `flags`", "Two regexes match iff both pattern text (`.source`) and flags (`.flags`, sorted!) are equal."],
    ["`Object.hasOwn(b, key)`", "Distinguishes `{ a: undefined }` from `{}` (missing key!)."],
    ["Memo / selector cost", "Why React uses cheap shallow equality instead of expensive recursive `deepEqual` on every render."]
  ],
  like: [
    "Comparing two suitcases item by item",
    "Imagine verifying two packed suitcases hold the exact same things.",
    [
      ["Fast path (`Object.is`)", "is seeing it's literally the **exact same suitcase** — instant Yes!"],
      ["Type check", "is making sure you aren't comparing a suitcase (`{}`) to a backpack (`[]`) or calendar (`Date`)."],
      ["`{ a: 1, b: 2 }` vs `{ b: 2, a: 1 }`", "is checking every pocket by **label**, regardless of which pocket you unzipped first."],
      ["`WeakMap` (cycles)", "is leaving a sticky note saying 'we are *already* comparing Pouch A to Pouch B' so two mirror photos don't trap you in an infinite loop."]
    ]
  ],
  flow: [
    "Fast path: `Object.is(a, b)` → `true`",
    "Reject `null` / non-objects / type mismatch",
    "Check cycle cache (`WeakMap`)",
    "Compare `Date`, `RegExp`, `Array`, `Map`, `Set`",
    "Compare own keys length + values + `hasOwn`"
  ],
  who: ["handles `NaN`", "blocks `[] === {}`", "stops loops", "special types", "handles `undefined` keys"],
  read: "Never rely on `JSON.stringify(a) === JSON.stringify(b)`: it treats `{ a: 1, b: 2 }` ≠ `{ b: 2, a: 1 }`, drops `undefined`/functions, turns `NaN` into `null`, equates `Map` to `{}`, and crashes on cycles.",
  explain: [
    "Writing a trustworthy `deepEqual` follows a strict top-down decision tree: handle identical primitives/references first (`Object.is` fixes `NaN`), reject `null` and mismatched types/prototypes, check a `WeakMap` to break cycles, handle built-in types (`Date`, `RegExp`, `Array`, `Map`, `Set`), and finally compare own keys carefully.",
    "Two subtle traps catch almost every candidate: (1) **`{ a: undefined }` vs `{}`** — checking `deepEqual(a[k], b[k])` without `Object.hasOwn(b, k)` wrongly returns `true`! (2) **Cycle mapping** — store `a -> b` (NOT just a `Set` of seen `a`s!) so you verify both graphs actually share the **same cyclic shape**."
  ],
  steps: [
    [
      "Short-circuit with `Object.is` (or `a === b || (NaN && NaN)`)",
      "If both are the exact same reference or primitive (including `NaN`), return `true` immediately. (If you want `+0` equal to `-0`, write `if (a === b) return true; if (Number.isNaN(a) && Number.isNaN(b)) return true;`.)",
      "Eliminates deep work when two branches already share the exact same reference (like React structural sharing!)."
    ],
    [
      "Filter out `null`, primitives and mismatched prototypes",
      "If either is `null` or `typeof !== 'object'`, return `false`. Check `Array.isArray`, `Object.getPrototypeOf(a) === Object.getPrototypeOf(b)` (so `[]` ≠ `{}` and `Date` ≠ `{}`).",
      "Stops subtle false positives across built-in types instantly."
    ],
    [
      "Break circular references with a `WeakMap`",
      "Store `seen.set(a, b)` **before recursing**; if `seen.has(a)`, return `seen.get(a) === b`.",
      "Compare `a.self = a` vs `b.self = b` → `true`! Compare `a.self = a` vs `b.self = { self: b }` → accurately `false`!"
    ],
    [
      "Compare `Date` and `RegExp`",
      "For `Date`: `Object.is(a.getTime(), b.getTime())` (handles `Invalid Date` where `getTime()` is `NaN`!). For `RegExp`: `a.source === b.source && a.flags === b.flags` (ES6+ guarantees sorted flags).",
      "Both `new Date(0)` and `new Date(0)` have zero own enumerable keys — plain key comparison would wrongly say *every* Date equals every other Date!"
    ],
    [
      "Compare `Array`, `Map` and `Set`",
      "`Array`: same `.length`, recurse each index `0..len-1`. `Map`: same `.size`, for each `[k, v]` verify `b.has(k)` and `deepEqual(v, b.get(k))`. `Set`: same `.size`, verify every item exists in `b`.",
      "Note: for `Map`/`Set` containing *object* keys/values, full structural matching requires scanning matching entries (mention `O(n²)` trade-off in interviews!)."
    ],
    [
      "Compare plain object keys with `Object.hasOwn`",
      "Check `keysA.length === keysB.length`, then for every `k` of `keysA`: verify `Object.hasOwn(b, k)` AND `deepEqual(a[k], b[k], seen)`.",
      "Fixes `{ a: undefined }` vs `{ b: undefined }` returning false `true`."
    ]
  ],
  detail: {
    gives: "A complete `deepEqual` handles primitives (`NaN`), key order, missing vs `undefined` keys, built-in types (`Date`, `RegExp`, `Map`, `Set`) and arbitrary cycles.",
    not: "Recursive `deepEqual` is `O(n)` to `O(n²)` — never run it casually inside hot render loops when immutable references allow cheap `===` checks.",
    cards: {
      3: {
        rows: [
          ["seen.set(a, b)", "WeakMap pair", "Detects cycles AND checks structural equivalence."],
          ["Only Set of a", "Flawed", "Can falsely return `true` for mismatched cycle shapes."]
        ],
        read: "Notice `seen.set(a, b)` happens *before* any recursive call."
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "Why `JSON.stringify` fails for deep equality",
      head: ["Pair compared", "`JSON.stringify`", "`deepEqual`"],
      rows: [
        ["`{a:1, b:2}` vs `{b:2, a:1}`", "`false` (wrong!)", "`true`"],
        ["`{a: undefined}` vs `{}`", "`true` (wrong!)", "`false`"],
        ["`NaN` vs `null`", "`true` (wrong!)", "`false`"],
        ["`new Map([[1,2]])` vs `{}`", "`true` (wrong!)", "`false`"],
        ["Circular `a.self = a`", "Throws `TypeError`", "`true`"]
      ],
      note: "Every single row above is a realistic unit-test failure when someone cheats with `JSON.stringify`."
    }
  ],
  more: {
    4: {
      how: "Check what happens comparing `Invalid Date` with `===` vs `Object.is`.",
      lang: "js",
      code: "const d1 = new Date('bad'), d2 = new Date('bad');\nconsole.log('getTime ===:', d1.getTime() === d2.getTime(), '| Object.is:', Object.is(d1.getTime(), d2.getTime()));",
      out: "getTime ===: false | Object.is: true",
      see: "`new Date('bad').getTime()` is `NaN`, so `Object.is` handles invalid dates cleanly too."
    }
  },
  staff: [
    "Always mention **time/space complexity & UI cost**: deep equality walks entire graphs (`O(n)` nodes, or `O(n²)` for object-keyed Sets/Maps). That is great for test assertions (`expect().toEqual`) and dirty-form checks — **terrible** inside React `useEffect` deps or `memo` comparisons where immutable updates give `O(1)` `===` checks.",
    "In Node.js tests, prefer built-in **`assert.deepStrictEqual(a, b)`** or `util.isDeepStrictEqual(a, b)` instead of maintaining a hand-rolled copy.",
    "Think carefully about **`+0` vs `-0`**: Node's `util.isDeepStrictEqual(+0, -0)` returns `false` (using `Object.is`), while some app helpers treat them equal — state your choice explicitly!",
    "Consider **symbol keys** and **sparse arrays** if asked to match spec-level test libraries (like Vitest/Node `util.isDeepStrictEqual`)."
  ],
  deeper: {
    titles: [
      "Why React uses `===`, not `deepEqual`",
      "Use `util.isDeepStrictEqual` in Node",
      "Decide `+0` vs `-0` explicitly",
      "Symbols & sparse arrays at spec level"
    ],
    next: ["equality-coercion", "shallow-deep-copy", "big-o-basics"]
  },
  practice: {
    title: "Quick test matrix for `deepEqual`",
    after: 1,
    points: [
      ["Primitives & `NaN`", "`deepEqual(NaN, NaN)` → `true`; `deepEqual(null, {})` → `false`."],
      ["Key order & `undefined`", "`{a:1,b:2}` = `{b:2,a:1}` → `true`; `{a:undefined}` = `{b:undefined}` → `false`."],
      ["Built-ins & cycles", "`Date`, `RegExp`, `Map`, `Set`, and `a.self = a` vs `b.self = b`."]
    ]
  },
  senior: {
    layers: {
      title: "Classic `deepEqual` bugs",
      head: ["Bug", "Failing case", "Fix"],
      rows: [
        ["Forgot `null` check", "`typeof null === 'object'` crashes `Object.keys(null)`", "Check `if (a === null || b === null) return false`"],
        ["Didn't check `Date`/`RegExp`", "`new Date(1)` equals `new Date(2)` (`keys` both `[]`)", "Handle `instanceof Date` & `RegExp` explicitly"],
        ["Missing `Object.hasOwn(b, k)`", "`{a: undefined}` equals `{b: undefined}`", "Verify `Object.hasOwn(b, k)` for every key"],
        ["No `WeakMap` cycle guard", "`a.self = a` throws `RangeError: Maximum call stack`", "Store `seen.set(a, b)` before recursing"],
        ["`new Set([{}])` vs `new Set([{}])`", "`b.has(item)` checks reference equality only!", "Fall back to matching scan for object items"]
      ],
      note: "Mentioning **`new Set([{ a: 1 }])` vs `new Set([{ a: 1 }])`** needing structural item matching is a great senior-level touch."
    },
    groups: [
      [
        "Built-in alternative in Node",
        [
          ["`node:util`", "`require('node:util').isDeepStrictEqual(a, b)` implements the full spec including symbols, typed arrays and cycles."]
        ]
      ]
    ],
    measure: [
      "**Verify all 7 types:** primitives/`NaN`, arrays, unordered plain objects, `Date`, `RegExp`, `Map`/`Set`, circular refs."
    ],
    code: {
      lang: "js",
      src: "const util = require('node:util');\nconsole.log(util.isDeepStrictEqual({ a: 1, b: NaN }, { b: NaN, a: 1 }));",
      see: "`true` — Node's built-in spec-complete deep equality check."
    },
    add: "Senior engineers handle every JS built-in (`Date`, `RegExp`, `Map`, `Set`), break cycles with paired `WeakMap` entries, catch `{ a: undefined }` vs `{ b: undefined }`, note object-valued Set/Map complexity, and explain why immutability + `O(1)` `===` beats `deepEqual` in React."
  },
  sources: [
    ["MDN: Equality comparisons and sameness", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness"],
    ["Node.js Docs: `util.isDeepStrictEqual()`", "https://nodejs.org/api/util.html#utilisdeepstrictequalval1-val2"],
    ["MDN: `WeakMap`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap"]
  ],
  code: `function deepEqual(a, b, seen = new WeakMap()) {
  if (Object.is(a, b)) return true; // fast path + handles NaN === NaN
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  const tag = Object.prototype.toString.call(a);
  if (tag !== Object.prototype.toString.call(b)) return false;

  // Break circular references while verifying matching graph shape
  if (seen.has(a)) return seen.get(a) === b;
  seen.set(a, b);

  if (tag === '[object Date]') return Object.is(a.getTime(), b.getTime());
  if (tag === '[object RegExp]') return a.source === b.source && a.flags === b.flags;

  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i], seen)) return false;
    }
    return true;
  }

  if (tag === '[object Map]') {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) {
      if (!b.has(k) || !deepEqual(v, b.get(k), seen)) return false;
    }
    return true;
  }

  if (tag === '[object Set]') {
    if (a.size !== b.size) return false;
    for (const v of a) {
      if (b.has(v)) continue;
      if (![...b].some(other => deepEqual(v, other, seen))) return false;
    }
    return true;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (!Object.hasOwn(b, k) || !deepEqual(a[k], b[k], seen)) return false;
  }
  return true;
}

const c1 = { x: 1 }; c1.self = c1;
const c2 = { x: 1 }; c2.self = c2;
console.log('basic:', deepEqual({ a: 1, b: [2, NaN] }, { b: [2, NaN], a: 1 }));
console.log('undef:', deepEqual({ a: undefined }, { b: undefined }));
console.log('dates:', deepEqual(new Date(100), new Date(100)), deepEqual(new Date(1), new Date(2)));
console.log('maps: ', deepEqual(new Map([['k', { n: 1 }]]), new Map([['k', { n: 1 }]])));
console.log('sets: ', deepEqual(new Set([{ n: 1 }]), new Set([{ n: 1 }])));
console.log('cycle:', deepEqual(c1, c2));`,
  walk: [
    "`Object.is(a, b)` handles identical references, primitives and `NaN` in one `O(1)` check.",
    "Checking `null`, `typeof`, and `Object.getPrototypeOf` stops `[]` matching `{}` or `Date` matching plain objects.",
    "`seen.set(a, b)` before recursion handles arbitrary self-referencing cycles safely.",
    "`Date`, `RegExp`, `Array`, `Map` and `Set` each compare their real internal contents (even objects inside `Set`).",
    "Plain objects check `keysA.length === keysB.length`, `Object.hasOwn(b, k)` and recurse."
  ],
  blocks: {
    main: ["javascript", "complete deepEqual with WeakMap cycle guard"],
    intro: "Run the full `deepEqual` implementation above — notice every single tricky case passes cleanly.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "extra sanity checks: RegExp, Invalid Date & mismatched shapes",
        cont: true,
        src: "console.log('regex:', deepEqual(/abc/gi, /abc/ig), deepEqual(/abc/g, /abc/i));\nconsole.log('badDate:', deepEqual(new Date('x'), new Date('y')));\nconsole.log('arrVsObj:', deepEqual([], {}));",
        out: "regex: true false\nbadDate: true\narrVsObj: false",
        notes: [
          "JS automatically normalises `RegExp.flags` alphabetically (`'gi'` === `'ig'`)."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pair", label: "Test pair", options: ["{ a:1, b:2 } vs { b:2, a:1 }", "{ a: undefined } vs { b: undefined }", "NaN vs NaN", "new Date(1) vs new Date(2)", "new Set([{n:1}]) vs new Set([{n:1}])", "c1.self=c1 vs c2.self=c2", "[] vs {}"] }
    ],
    run: v => {
      const m = {
        "{ a:1, b:2 } vs { b:2, a:1 }": "<b><code>true</code></b> — plain object keys match regardless of insertion order.",
        "{ a: undefined } vs { b: undefined }": "<b><code>false</code></b> — <code>Object.hasOwn(b, 'a')</code> catches missing key vs <code>undefined</code> value.",
        "NaN vs NaN": "<b><code>true</code></b> — handled immediately by <code>Object.is(NaN, NaN)</code>.",
        "new Date(1) vs new Date(2)": "<b><code>false</code></b> — compares <code>.getTime()</code> timestamps (<code>1</code> vs <code>2</code>).",
        "new Set([{n:1}]) vs new Set([{n:1}])": "<b><code>true</code></b> — falls back to structural scan when <code>b.has(v)</code> misses on distinct object ref.",
        "c1.self=c1 vs c2.self=c2": "<b><code>true</code></b> — <code>WeakMap</code> records <code>(c1 -&gt; c2)</code> before recursing, breaking the infinite loop.",
        "[] vs {}": "<b><code>false</code></b> — caught immediately by <code>Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)</code>."
      };
      return m[v.pair];
    }
  },
  exercises: [
    [
      "Why isn't `Object.keys` enough for `Date`?",
      "What does `deepEqual(new Date(1), new Date(2))` return if you forget the `instanceof Date` branch?",
      "What are the own enumerable keys of a `Date`?",
      "`[]` — both have zero keys, so naive code wrongly returns **`true`**!"
    ],
    [
      "Fix `{ a: undefined }` vs `{ b: undefined }`",
      "Why does checking only `deepEqual(a[k], b[k])` without `Object.hasOwn(b, k)` fail?",
      "What does `b['a']` evaluate to?",
      "`b['a']` is `undefined`, matching `a['a']` (`undefined`) even though `'a'` doesn't exist on `b`!"
    ],
    [
      "Prevent stack overflow on cycles",
      "How do you handle `a.self = a; b.self = b;`?",
      "Before recursing, remember the pair.",
      "Store `seen.set(a, b)` in a `WeakMap`; if `seen.has(a)`, return `seen.get(a) === b`."
    ]
  ],
  myths: [
    ["`JSON.stringify(a) === JSON.stringify(b)` checks deep equality safely.", "Key order, `undefined`, `NaN`, `Map`, `Set`, `Date` and circular references all break it."],
    ["Using `a === b` fast path handles `NaN`.", "Use `Object.is(a, b)` so `NaN` equals `NaN`."],
    ["Checking `Set` sizes + `b.has(v)` compares sets of objects.", "`b.has({ n: 1 })` checks reference identity only — needs recursive fallback for object items."],
    ["`deepEqual` should replace `===` inside React `memo` / selectors.", "Walking deep trees every render destroys performance; immutability gives `O(1)` `===`."],
    ["A `WeakMap` keeps compared objects from being garbage-collected.", "WeakMap entries don't hold strong references, and a local `seen` disappears when `deepEqual` returns anyway."]
  ],
  mistakes: [
    "Forgetting `null` before checking `typeof a === 'object'`.",
    "Comparing objects without `Object.hasOwn(b, key)`.",
    "Forgetting `Date`, `RegExp`, `Map` and `Set` branches.",
    "Setting `seen.set(a, b)` *after* recursing instead of before."
  ],
  say: "A reliable deepEqual starts with Object.is as an O(1) fast path that also handles NaN, rejects null, primitives and mismatched prototypes so arrays never match plain objects, and records pairs in a WeakMap before recursing to stop circular-reference loops while verifying shape. Then it handles built-in types — Date timestamps, RegExp source and flags, Array lengths, Map keys and values, and Set entries — before checking plain object key counts and verifying every key exists with Object.hasOwn so missing keys never equal undefined.",
  follow: [
    "I contrast that with JSON.stringify which fails on key order, undefined, NaN, Maps, Sets and cycles. In Node tests I reach for built-in util.isDeepStrictEqual, and in React I avoid running deepEqual inside hot render loops — immutable structural sharing gives cheap O(1) reference checks instead.",
    ["Why `WeakMap` pairing (`a -> b`) instead of just a `Set` of `a`?", "Pairing checks that `a`'s cycle points back to the *matching* node in `b`, not just any cycle."],
    ["How do you handle `Invalid Date`?", "`Object.is(a.getTime(), b.getTime())` — since both timestamps are `NaN`, `Object.is` returns `true`."],
    ["Why check `Object.hasOwn(b, k)`?", "Distinguishes `{ a: undefined }` from `{}` or `{ b: undefined }`."],
    ["Why does `RegExp` flag order not break `a.flags === b.flags`?", "Modern JS engines always return `RegExp.prototype.flags` sorted alphabetically (`'gi'` === `'ig'`)."]
  ],
  check: [
    ["Why do we check `a === null` even after `typeof a !== 'object'`?", "Because `typeof null` returns `'object'` in JavaScript."],
    ["Why must `seen.set(a, b)` happen *before* recursing?", "Otherwise the cycle re-enters `a` before it is recorded, overflowing the call stack."]
  ],
  quiz: [
    ["What does `Object.is(NaN, NaN)` return?", "`true`."],
    ["Why can't `JSON.stringify` compare `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }`?", "Different key insertion orders produce different JSON strings."],
    ["What Node built-in implements spec-complete deep strict equality?", "`util.isDeepStrictEqual(a, b)` (or `assert.deepStrictEqual`)."],
    ["What makes `new Set([{ n: 1 }])` tricky in `deepEqual`?", "`b.has(v)` uses reference equality, so object elements need a structural match fallback."]
  ],
  keys: [
    "Start with `Object.is`, reject `null`/primitives/mismatched prototypes.",
    "Track `(a -> b)` pairs in a `WeakMap` *before* recursing to handle cycles.",
    "Handle `Date`, `RegExp`, `Array`, `Map` and `Set` explicitly.",
    "Verify `Object.hasOwn(b, k)` so missing keys never match `undefined`."
  ],
  moreKeys: [
    "Never use `JSON.stringify` for deep equality.",
    "Use `util.isDeepStrictEqual` in Node tests and cheap `===` via immutability in React."
  ],
  rule: "Compare structure explicitly with a `WeakMap` cycle guard — and keep `deepEqual` out of hot React renders.",
  portal: {
    good: [
      "`Object.is` fast path handles `NaN`; check `null` and prototype equality first.",
      "Store `(a -> b)` in a `WeakMap` *before* recursing to break cycles safely.",
      "Handle `Date`, `RegExp`, `Array`, `Map`, `Set` and `Object.hasOwn(b, k)`."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "algorithms", "recursion", "equality"],
      src: "const util = require('node:util');\nconsole.log(util.isDeepStrictEqual({ a: 1, b: NaN }, { b: NaN, a: 1 }));"
    }
  }
});
