registerGuide("map-filter-reduce-spec", {
  id: "map-filter-reduce-spec",
  track: "js",
  order: 14,
  level: "Medium",
  title: "Implement Array.prototype.map, filter and reduce the way the spec does",
  concepts: ["javascript", "arrays", "polyfills", "spec"],
  goal: "You will be able to write spec-accurate `myMap`, `myFilter` and `myReduce` — handling the exact edge cases naive implementations miss: `thisArg`, sparse array holes (`i in arr`), length snapshotting, `reduce` with vs without initial value (including empty arrays!), and passing `(value, index, array)`.",
  expects: "Almost anyone can write a 4-line `for` loop. Medium/senior interviewers check whether you know **what the ECMAScript spec actually does**: skipping **holes in sparse arrays** while *preserving* them in `map`, snapshotting `length` once, supporting `thisArg`, throwing `TypeError` on `reduce([])` with no initial value, and starting `reduce` at the *first present element* when no initial value is given.",
  ask: [
    "Implement `map`, `filter` and `reduce` without calling the built-ins.",
    "How do `map` and `filter` handle sparse arrays (`[1, , 3]`)?",
    "What happens when `reduce` is called with no initial value on `[]` or `[, , 5]`?",
    "Why snapshot `const len = this.length` before looping?"
  ],
  words: [
    ["Polyfill", "A custom implementation recreating a built-in language method according to the specification."],
    ["Sparse array", "An array containing empty **holes** where indexes do not exist at all (e.g. `[1, , 3]` — `1 in arr` is `false`)."],
    ["Dense array", "A normal array where every index from `0` to `length - 1` exists (even if its value is `undefined`)."],
    ["`in` operator check", "`i in arr` returns `true` for existing indexes (including explicit `undefined`), `false` for sparse holes."],
    ["`thisArg`", "Optional 2nd argument to `map`/`filter` setting `this` inside the callback (`fn.call(thisArg, ...)`)."],
    ["Length snapshot", "Saving `const len = arr.length` upfront so pushing inside the callback does not cause an infinite loop."],
    ["Accumulator", "The running combined value passed from step to step inside `reduce`."],
    ["Initial value", "Optional 2nd argument to `reduce`; checked via `arguments.length >= 2` (NOT `if (init)` or `init !== undefined`!)."],
    ["Callback signature", "`map`/`filter`: `(value, index, array)`. `reduce`: `(accumulator, value, index, array)`."],
    ["Array-like object", "Objects with numeric keys and `.length` (like `{ 0: 'a', 1: 'b', length: 2 }`) — usable via `.call()`."],
    ["`TypeError`", "Error thrown by spec when callback isn't callable, or `reduce` has no initial value and zero present elements."],
    ["Pure transform", "Never mutating the source array inside `map`/`filter`/`reduce` (though callbacks themselves theoretically could)."]
  ],
  like: [
    "Inspecting numbered lockers down a hallway",
    "Think of an array as lockers `0` through `length - 1`.",
    [
      ["`undefined` value", "is a locker that exists with an empty note saying `'undefined'` inside."],
      ["Sparse hole (`[1, , 3]`)", "is a **missing slot** where no locker was ever installed."],
      ["`map`", "skips missing slots and keeps empty gaps at the same positions in the new hallway."],
      ["`filter`", "skips missing slots and packs only the matching items tightly with zero gaps."],
      ["`reduce` (no init)", "walks down until finding the **first installed locker** to use as its starting accumulator."]
    ]
  ],
  flow: [
    "Validate callback is a function",
    "Snapshot `const len = arr.length`",
    "Loop `0..len-1`, skip holes (`!(i in arr)`)",
    "Call `fn.call(thisArg, arr[i], i, arr)`",
    "`reduce`: throw if empty & no init"
  ],
  who: ["TypeError guard", "no infinite loop", "sparse-safe", "full spec args", "exact `arguments.length`"],
  read: "The sneaky `reduce` test case: passing `undefined` **explicitly** as the initial value (`arr.reduce(fn, undefined)`) is valid — check `arguments.length >= 2`, never `init !== undefined`!",
  explain: [
    "Naive polyfills break on four real spec details: they run callbacks on **sparse holes** (`[1, , 3]`), forget to **preserve holes** in `map` (`new Array(len)`), ignore **`thisArg`**, and break `reduce` when the initial value is `0`, `false` or explicitly `undefined`.",
    "Always check `arguments.length >= 2` (or default sentinel) in `reduce` to tell whether an initial value was supplied. When omitted, scan forward for the **first present index** (`k in arr`); if none exists, throw a `TypeError`.",
    "Snapshotting `const len = arr.length` before looping also guarantees that if a callback pushes new items onto the source array mid-loop, your implementation does not spin infinitely!"
  ],
  steps: [
    [
      "Guard invalid inputs upfront",
      "Throw `TypeError` if `typeof callback !== 'function'` (or `this == null`).",
      "Matches ECMAScript spec validation cleanly."
    ],
    [
      "Snapshot `len` and allocate output properly",
      "Save `const len = arr.length >>> 0;`. For `myMap`, allocate `const out = new Array(len);` so skipped holes stay holes automatically! For `myFilter`, start with `const out = [];` (no holes).",
      "Using `out = []` + `.push()` in `myMap` would wrongly destroy sparse array length and holes."
    ],
    [
      "Check `i in arr` to skip sparse holes",
      "Before invoking `callback`, verify `if (!(i in arr)) continue;`.",
      "Explicit `[undefined]` passes `0 in arr` (`true`); hole `[,]` fails `0 in arr` (`false`)."
    ],
    [
      "Pass full args + `thisArg`",
      "For `map`/`filter`, invoke `callback.call(thisArg, arr[i], i, arr)`. For `filter`, push `arr[i]` when the result is truthy.",
      "Notice `filter` pushes the original `arr[i]` value, never the boolean callback return!"
    ],
    [
      "Handle `myReduce` initial value accurately",
      "Check `const hasInit = arguments.length >= 2;`. If omitted, loop forward until finding the first `i in arr` to seed `acc`; if none exists, throw `TypeError('Reduce of empty array with no initial value')`.",
      "Never write `if (initialValue)` — `0`, `''` and `false` are completely valid initial values!"
    ],
    [
      "Handle `myReduce` on remaining present elements",
      "Start the main loop right after the seed index and update `acc = callback(acc, arr[i], i, arr)` (skipping holes with `i in arr`).",
      "Handles `[ , , 5]` (returns `5` with 0 callback calls!) just like native `Array.prototype.reduce`."
    ]
  ],
  detail: {
    gives: "Spec-faithful `myMap`, `myFilter` and `myReduce` handle sparse arrays, `thisArg`, falsy/undefined initial values, array-like objects and mutation safety.",
    not: "In everyday app code, always use native `.map`/`.filter`/`.reduce` — never overwrite built-in `Array.prototype` methods in production.",
    cards: {
      5: {
        rows: [
          ["reduce(fn, 0)", "hasInit = true", "Starts with `acc = 0`, calls `fn` from index 0."],
          ["reduce(fn, undefined)", "hasInit = true", "Starts with `acc = undefined`, calls `fn` from index 0."],
          ["reduce(fn) on []", "hasInit = false", "Throws `TypeError`!"],
          ["reduce(fn) on [,,5]", "hasInit = false", "Returns `5` directly (0 calls to `fn`)!"]
        ],
        read: "Notice why **`arguments.length >= 2`** beats `initialValue !== undefined` every single time."
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "Naive vs Spec-accurate behaviour",
      head: ["Edge case", "Naive loop", "ECMAScript spec"],
      rows: [
        ["`[1, , 3].map(x => x * 2)`", "`[2, NaN, 6]`", "`[2, <1 empty item>, 6]`"],
        ["`[1, , 3].filter(() => true)`", "`[1, undefined, 3]`", "`[1, 3]` (holes dropped!)"],
        ["`[, ,].reduce((a, b) => a + b)`", "`undefined`", "Throws `TypeError`"],
        ["`arr.reduce(fn, 0)`", "Breaks if coded `if (init)`", "Starts with `acc = 0`"],
        ["`arr.map(cb, customThis)`", "Ignores `thisArg`", "Calls `cb.call(customThis, ...)`"],
        ["Callback pushes to `arr`", "Infinite loop!", "Stops at snapshotted `len`"]
      ],
      note: "Spotting **sparse holes** and **`arguments.length >= 2`** immediately separates senior JS engineers from beginners."
    }
  ],
  more: {
    3: {
      how: "Verify native sparse-array handling in Node/Console right now.",
      lang: "js",
      code: "const sparse = [1, , 3];\nconsole.log('map:', sparse.map(x => x * 2), 'has 1?', 1 in sparse.map(x => x * 2));\nconsole.log('filter:', sparse.filter(() => true));",
      out: "map: [ 2, <1 empty item>, 6 ] has 1? false\nfilter: [ 1, 3 ]",
      see: "`map` preserves the hole; `filter` drops it completely."
    }
  },
  staff: [
    "Writing `myMap`/`myFilter`/`myReduce` is a great interview lens for **attention to contracts**: validating input types, handling empty/falsy edges (`0`, `''`, `undefined`), avoiding infinite loops if inputs mutate, and thinking about array-like objects.",
    "Watch real-world `reduce` performance: avoid `{ ...acc }` spread inside `.reduce()` (`O(n²)` copying!). Mutating a fresh local accumulator inside one reducer helper stays `O(n)`.",
    "In interviews, **never patch `Array.prototype.map`** directly in production code — write standalone helpers `myMap(arr, fn, thisArg)` or explain explicitly that prototype attachment is for demonstration only.",
    "Notice the `len = this.length >>> 0` idiom from the spec (`ToUint32`): it converts weird array-like lengths safely to unsigned 32-bit integers."
  ],
  deeper: {
    titles: [
      "Spec thinking = edge-case discipline",
      "Avoid `O(n²)` spread inside `reduce`",
      "Never patch `Array.prototype` in prod",
      "Array-like objects & `>>> 0`"
    ],
    next: ["big-o-basics", "prototypes-classes", "this-rules"]
  },
  practice: {
    title: "Quick self-tests after writing them",
    after: 1,
    points: [
      ["Sparse hole test", "`[1, , 3]` — `map` preserves hole, `filter` drops hole."],
      ["Single-element `reduce`", "`[42].reduce(fn)` returns `42` with `fn` called **0 times**."],
      ["Explicit `undefined` init", "`[1].reduce((a, b) => a, undefined)` returns `undefined` (not `1`!)."]
    ]
  },
  senior: {
    layers: {
      title: "Polyfill bugs interviewers test for",
      head: ["Bug", "Failing test", "Fix"],
      rows: [
        ["Used `if (initialValue)`", "`reduce(sum, 0)` breaks", "Check `arguments.length >= 2`"],
        ["Used `initialValue !== undefined`", "`reduce((a)=>a, undefined)` ignores init", "Check `arguments.length >= 2`"],
        ["Didn't check `i in arr`", "Calls callback on sparse holes", "Skip when `!(i in arr)`"],
        ["Used `out.push()` in `myMap`", "Destroys holes / index alignment", "Allocate `new Array(len)` & assign `out[i]`"],
        ["Read `arr.length` each loop", "Callback pushing causes infinite loop", "Snapshot `const len = arr.length >>> 0`"]
      ],
      note: "Running those 5 tiny assertions takes 10 seconds and proves total spec mastery."
    },
    groups: [
      [
        "Note on `myMap` calling callback on `undefined`",
        [
          ["Explicit vs hole", "`[undefined]` has `0 in arr === true` (callback runs!). `[,]` has `0 in arr === false` (skipped!)."]
        ]
      ]
    ],
    measure: [
      "**Verify all 5 edge cases** with `node:assert/strict`."
    ],
    code: {
      lang: "js",
      src: "const a = [undefined], b = [,];\nconsole.log('explicit undefined in a?', 0 in a, '| hole in b?', 0 in b);",
      see: "`explicit undefined in a? true | hole in b? false` — exact difference `in` detects."
    },
    add: "Senior engineers explain *why* each spec detail exists: sparse hole preservation vs removal, `arguments.length >= 2` vs truthy/undefined checks, length snapshotting, `thisArg` forwarding, and why real code shouldn't mutate `Array.prototype`."
  },
  sources: [
    ["MDN: `Array.prototype.map()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map"],
    ["MDN: `Array.prototype.filter()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter"],
    ["MDN: `Array.prototype.reduce()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce"]
  ],
  code: `function myMap(arr, fn, thisArg) {
  if (typeof fn !== 'function') throw new TypeError(fn + ' is not a function');
  const len = arr.length >>> 0;
  const out = new Array(len);
  for (let i = 0; i < len; i++) {
    if (i in arr) out[i] = fn.call(thisArg, arr[i], i, arr);
  }
  return out;
}

function myFilter(arr, fn, thisArg) {
  if (typeof fn !== 'function') throw new TypeError(fn + ' is not a function');
  const len = arr.length >>> 0;
  const out = [];
  for (let i = 0; i < len; i++) {
    if (i in arr && fn.call(thisArg, arr[i], i, arr)) out.push(arr[i]);
  }
  return out;
}

function myReduce(arr, fn, initialValue) {
  if (typeof fn !== 'function') throw new TypeError(fn + ' is not a function');
  const len = arr.length >>> 0;
  let i = 0, acc;
  if (arguments.length >= 3) {
    acc = initialValue;
  } else {
    while (i < len && !(i in arr)) i++;
    if (i >= len) throw new TypeError('Reduce of empty array with no initial value');
    acc = arr[i++];
  }
  for (; i < len; i++) {
    if (i in arr) acc = fn(acc, arr[i], i, arr);
  }
  return acc;
}

console.log('map:', myMap([1, , 3], x => x * 2));
console.log('filter:', myFilter([1, , 3, 4], x => x % 2 === 0));
console.log('reduce sum:', myReduce([1, 2, 3], (a, b) => a + b, 10));
console.log('reduce sparse:', myReduce([, , 5], (a, b) => a + b));`,
  walk: [
    "Note: in standalone form `myReduce(arr, fn, initialValue)` checks `arguments.length >= 3` (whereas on `Array.prototype.myReduce`, `arr` is `this` so it checks `arguments.length >= 2`).",
    "`myMap` pre-allocates `new Array(len)` and writes `out[i]` only when `i in arr`, preserving sparse holes.",
    "`myFilter` pushes original `arr[i]` values into `out`, stripping holes cleanly.",
    "`myReduce` scans past leading holes when no initial value is given and throws `TypeError` if zero elements exist."
  ],
  blocks: {
    main: ["javascript", "spec-faithful myMap, myFilter & myReduce"],
    intro: "Run the three helpers directly in Node/Console, then test the sneaky explicit-`undefined` and empty-array edge cases.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "verify subtle edge cases",
        cont: true,
        src: "console.log('explicit undef init:', myReduce([1, 2], a => a, undefined));\ntry { myReduce([, ,], (a, b) => a + b); } catch (e) { console.log('caught:', e.name); }\nconsole.log('thisArg:', myMap([2, 3], function(x) { return x * this.m; }, { m: 10 }));",
        out: "explicit undef init: undefined\ncaught: TypeError\nthisArg: [ 20, 30 ]",
        notes: [
          "All three tricky spec tests pass cleanly: explicit `undefined` initial value, all-hole array throwing `TypeError`, and `thisArg` forwarding."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "fn", label: "Method", options: ["map", "filter", "reduce (no init)", "reduce (init = undefined)"] },
      { id: "arr", label: "Input array", options: ["[1, , 3]", "[undefined]", "[, , 5]", "[, ,] (all holes)"] }
    ],
    run: v => {
      const m = {
        "map": {
          "[1, , 3]": "Skips index 1 hole → returns <b><code>[f(1), &lt;empty&gt;, f(3)]</code></b> (hole preserved!).",
          "[undefined]": "Index 0 exists! Calls <code>f(undefined)</code> → returns <b><code>[f(undefined)]</code></b>.",
          "[, , 5]": "Calls <code>f(5)</code> at index 2 only → <b><code>[&lt;empty&gt;, &lt;empty&gt;, f(5)]</code></b>.",
          "[, ,] (all holes)": "0 callback calls → <b><code>[&lt;2 empty items&gt;]</code></b>."
        },
        "filter": {
          "[1, , 3]": "Skips hole → keeps matching values densely (<b>no holes</b>).",
          "[undefined]": "Calls <code>f(undefined)</code>; keeps <code>undefined</code> if truthy.",
          "[, , 5]": "Calls <code>f(5)</code> only; returns <code>[5]</code> or <code>[]</code>.",
          "[, ,] (all holes)": "0 callback calls → returns <b><code>[]</code></b>."
        },
        "reduce (no init)": {
          "[1, , 3]": "Seeds <code>acc = 1</code>; skips hole; calls <code>f(1, 3, 2, arr)</code>.",
          "[undefined]": "Seeds <code>acc = undefined</code>; 0 calls → returns <b><code>undefined</code></b>.",
          "[, , 5]": "Skips leading holes; seeds <code>acc = 5</code>; 0 calls → returns <b><code>5</code></b>.",
          "[, ,] (all holes)": "<b>Throws <code>TypeError</code>!</b> No present elements and no initial value."
        },
        "reduce (init = undefined)": {
          "[1, , 3]": "Explicit init respected! Seeds <code>acc = undefined</code>; calls <code>f(undefined, 1, 0, arr)</code> then <code>f(acc, 3, 2, arr)</code>.",
          "[undefined]": "Seeds <code>acc = undefined</code>; calls <code>f(undefined, undefined, 0, arr)</code>.",
          "[, , 5]": "Seeds <code>acc = undefined</code>; skips holes; calls <code>f(undefined, 5, 2, arr)</code>.",
          "[, ,] (all holes)": "Does NOT throw — returns explicit initial value <b><code>undefined</code></b>."
        }
      };
      return m[v.fn][v.arr];
    }
  },
  exercises: [
    [
      "Why `arguments.length` instead of `init !== undefined`?",
      "What does `[1, 2].reduce((acc) => acc, undefined)` return under the spec?",
      "Explicit `undefined` counts as providing an initial value.",
      "It returns **`undefined`** (not `1`). Checking `arguments.length` catches that."
    ],
    [
      "Spot the hole bug",
      "`const res = []; for (let i = 0; i < arr.length; i++) res.push(fn(arr[i]));` fails on `[1, , 3]`. Why?",
      "It lacks `i in arr` and uses `.push()`.",
      "It calls `fn(undefined)` on index 1 and removes the hole. Allocate `new Array(len)` and guard with `if (i in arr) out[i] = ...`."
    ],
    [
      "Prevent infinite mutation loop",
      "If a `map` callback executes `arr.push(99)`, why doesn't native `map` run forever?",
      "When is `len` read?",
      "It snapshots `const len = arr.length >>> 0` **once** before the loop starts."
    ]
  ],
  myths: [
    ["`[1, , 3]` and `[1, undefined, 3]` behave identically in `map`/`filter`/`reduce`.", "Holes fail `i in arr` and are skipped; explicit `undefined` passes and runs the callback."],
    ["`reduce(fn)` on `[, ,]` returns `undefined`.", "It throws `TypeError: Reduce of empty array with no initial value`."],
    ["`initialValue = undefined` means 'no initial value was passed'.", "By spec, passing `undefined` explicitly *does* count as an initial value."],
    ["`map` always returns a dense array.", "It preserves sparse holes from the input array."],
    ["Attaching polyfills directly to `Array.prototype` is fine in apps.", "Use standalone helpers unless actually polyfilling a missing spec feature carefully."]
  ],
  mistakes: [
    "Checking `if (initialValue)` or `initialValue !== undefined` inside `myReduce`.",
    "Forgetting `i in arr` checks for sparse holes.",
    "Re-reading `arr.length` on every iteration instead of snapshotting once.",
    "Forgetting `thisArg` support on `map`/`filter`."
  ],
  say: "Spec-faithful map, filter and reduce do four subtle things beyond a basic loop: they validate the callback is a function, snapshot length once so pushing inside a callback cannot loop forever, skip sparse holes using i in arr while preserving holes in map and dropping them in filter, and forward thisArg plus the full value, index and array arguments. For reduce, I check arguments.length rather than truthiness or undefined so explicit undefined works, skip leading holes when seeding acc, and throw TypeError if no present element exists.",
  follow: [
    "In interviews I also keep a note about real-world use: never overwrite Array.prototype in production code, and avoid object-spread copying inside reduce accumulators on large arrays so linear work doesn't accidentally become quadratic.",
    ["How does `map` differ from `filter` on sparse holes?", "Both skip invoking the callback on holes, while `map` preserves holes at the same indexes and `filter` omits them cleanly."],
    ["What does `[, , 5].reduce((a, b) => a + b)` return?", "`5` — with zero callback invocations."],
    ["Why snapshot `len = arr.length >>> 0`?", "It prevents infinite loops if a callback appends items to the array and coerces array-like lengths safely."],
    ["Why check `arguments.length` in `myReduce`?", "Because `0`, `false`, `''` and even explicit `undefined` are all valid initial values."]
  ],
  check: [
    ["Does `0 in [,]` return `true` or `false`?", "`false` (sparse hole). `0 in [undefined]` is `true`."],
    ["What does `[].reduce((a, b) => a + b)` do?", "Throws `TypeError`."]
  ],
  quiz: [
    ["Does `[1, , 3].map(x => x * 2)` keep the empty hole at index 1?", "Yes (`new Array(len)` + `i in arr`)."],
    ["Does `[1, , 3].filter(() => true)` keep the hole?", "No — returns `[1, 3]`."],
    ["How do you know inside `myReduce` if an initial value was passed?", "Check `arguments.length` (never `if (init)` or `init !== undefined`)."],
    ["What 4 arguments does `reduce` pass to its callback?", "`(accumulator, currentValue, index, array)`."]
  ],
  keys: [
    "Validate callback, snapshot `len = arr.length >>> 0`, guard `i in arr`.",
    "`map` preserves holes (`new Array(len)`); `filter` drops holes (`[]`).",
    "Forward `thisArg` with `fn.call(thisArg, arr[i], i, arr)`.",
    "`reduce`: check `arguments.length`, skip leading holes, throw `TypeError` if empty with no init."
  ],
  moreKeys: [
    "Explicit `undefined` is a valid `reduce` initial value.",
    "Never mutate `Array.prototype` in real apps."
  ],
  rule: "Respect the spec edges — holes (`i in arr`), length snapshot, `thisArg` and `arguments.length`.",
  portal: {
    good: [
      "Snapshot `len = arr.length >>> 0`, skip sparse holes with `i in arr` (`map` keeps holes, `filter` drops them).",
      "Forward `thisArg` via `fn.call(thisArg, arr[i], i, arr)`.",
      "In `reduce`, check `arguments.length` (not truthiness/`undefined`) and throw `TypeError` if empty with no init."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "arrays", "polyfills", "spec"],
      src: "function myMap(arr, fn, thisArg) {\n  const len = arr.length >>> 0, out = new Array(len);\n  for (let i = 0; i < len; i++) if (i in arr) out[i] = fn.call(thisArg, arr[i], i, arr);\n  return out;\n}"
    }
  }
});
