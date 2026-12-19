registerGuide("array-flat-polyfill", {
  id: "array-flat-polyfill",
  track: "vanilla",
  order: 3,
  level: "Easy",
  title: "Array.prototype.flat polyfill",
  concepts: ["js", "arrays", "recursion", "polyfills"],
  goal: "You will be able to implement **`Array.prototype.flat(depth)`** three ways — **clean recursive**, **iterative stack (no stack overflow!)**, and **spec-faithful** (handling sparse array holes, default `depth = 1`, `depth = 0`, `Infinity`, negative depths, and `depth` coercion).",
  expects: "Easy-to-Medium JS coding question where basic recursion passes round 1, then interviewers probe edge cases: **sparse arrays (`[1, , 3]`)**, **`depth = 0` / `-2` / `Infinity`**, **non-array `this`**, and **stack overflow on deeply nested arrays**.",
  ask: [
    "Implement a polyfill for `Array.prototype.flat(depth = 1)`.",
    "What should happen with sparse array holes like `[1, , [2, , 3]]`?",
    "How do you flatten an array nested 50,000 levels deep without a stack overflow?",
    "How does `flat()` handle `depth = 0`, negative depth, and `Infinity`?"
  ],
  words: [
    ["`flat(depth)`", "ES2019 array method creating a **new** array with nested sub-arrays flattened up to `depth` levels deep (default `1`)."],
    ["Sparse array hole", "An empty slot with *no property key* (`[1, , 3]` has no index `'1'`, unlike `[1, undefined, 3]`!). `flat()` **removes holes**!"],
    ["`Object.hasOwn` / `i in arr`", "Checks whether index `i` actually exists (distinguishing a hole from an explicit `undefined` value!)."],
    ["`depth = Infinity`", "Flattens **all** levels regardless of nesting depth."],
    ["`depth = 0` or negative", "Performs zero flattening — still returns a shallow **copy** with **holes removed**!"],
    ["Call stack overflow", "`RangeError: Maximum call stack size exceeded` if recursion nests deeper than ~10k–15k frames."],
    ["Explicit stack (iterative)", "Manual JS array acting as a LIFO stack (`[item, currentDepth]`) on the heap — flattens 100k+ levels safely!"],
    ["Mutation / non-mutating", "`flat()` **never mutates** the original array — always returns a brand-new array."],
    ["`ToIntegerOrInfinity`", "Spec rule converting `depth` (`'2' → 2`, `NaN → 0`, `1.9 → 1`, `undefined → 1`, `Infinity → Infinity`)."],
    ["`Array.isArray(x)`", "Only real arrays are flattened — array-like objects (`{ length: 2, 0: 'a' }`) stay intact!"],
    ["`flatMap(fn)`", "Runs `map(fn)` then `flat(1)` in one pass — slightly faster and clearer than chaining both."],
    ["Time complexity", "`O(N)` where `N` is total elements visited (avoiding `res.shift()`/`unshift()` which silently degrade to `O(N²)`!)."]
  ],
  like: [
    "Unpacking nested cardboard shipping boxes",
    "This instantly explains `depth` AND sparse array holes.",
    [
      ["`depth = 1`", "Open the outer box and tip out **one layer** of inner boxes — boxes inside *those* stay taped shut!"],
      ["`depth = Infinity`", "Keep opening every box until only items remain."],
      ["Sparse hole `[1, , 3]`", "An empty slot with *no item at all* gets skipped when repacking — an explicit `undefined` is a labeled blank box, so you keep it!"],
      ["Iterative stack", "A checklist on your clipboard instead of balancing 50,000 stacked boxes in your arms."]
    ]
  ],
  flow: [
    "Coerce `depth` (default `1`, `NaN → 0`, truncate toward 0)",
    "Push `[item, d]` (or loop indices `0..len-1`)",
    "Skip sparse holes (`!(i in arr)`)",
    "If `Array.isArray(item) && d > 0` -> descend with `d - 1`",
    "Else push `item` to `result`; return `result`"
  ],
  who: ["default `depth=1`", "removes holes", "keeps `undefined`", "iterative `O(N)`", "non-mutating"],
  read: "Skip **holes** (`i in arr`), keep explicit **`undefined`**, recurse (or use a **heap stack + `reverse()`**) only while `Array.isArray(item) && d > 0`.",
  explain: [
    "`Array.prototype.flat(depth)` walks an array and unwraps nested sub-arrays up to `depth` levels (default **`1`**) into a **brand-new array**. Remember two spec quirks right away: (1) it **removes empty sparse holes** (`[1, , 3].flat()` → `[1, 3]`) while **keeping explicit `undefined`** (`[1, undefined, 3].flat()` → `[1, undefined, 3]`); (2) **`Array.isArray()`** gates flattening — strings and plain objects stay intact.",
    "The recursive version takes 8 lines using a `for` loop (not `for..of`, because `for..of` turns sparse holes into `undefined`!). Use `if (!(i in arr)) continue;` to skip holes faithfully.",
    "For very deep inputs (50,000 nested arrays), recursion throws `RangeError: Maximum call stack size exceeded`. Swap to an **explicit stack** processed from the **back** (`pop()` + `push()`, then **`result.reverse()`** at the end) so it stays strictly **`O(N)`** — never use `stack.shift()` / `unshift()` in a loop, which degrades to `O(N²)`!"
  ],
  steps: [
    [
      "Handle `depth` normalization",
      "Default `depth = 1`. Convert `Number(depth)` (returning `0` for `NaN` or `<= 0`, preserving `Infinity`, truncating floats like `1.9 → 1` via `Math.trunc`).",
      "Passing `undefined` uses default `1`; passing `null` converts to `0`!"
    ],
    [
      "Use index loop + `i in arr` (NOT `for..of`!)",
      "A `for..of` loop **visits sparse holes as `undefined`** and breaks the spec! Always loop `for (let i = 0; i < arr.length; i++)` and check `if (!(i in arr)) continue;`.",
      "Explicit `undefined` values pass `i in arr === true` and are kept."
    ],
    [
      "Write the clean recursive helper",
      "If `Array.isArray(item) && d > 0`, recurse with `d - 1`; otherwise `result.push(item)`.",
      "Passes 95% of interviews in under 2 minutes."
    ],
    [
      "Write the iterative stack version (avoid overflow)",
      "Store `[item, d]` pairs on a JS stack, pop from the end (`pop()`), push sub-array elements in **forward** order (checking `i in item`), and call `result.reverse()` once at the end, because popping from the back reverses the order.",
      "Every recursive call uses the call stack, and very deep arrays would overflow it. Your own list has no such small limit."
    ],
    [
      "Keep complexity strictly `O(N)`",
      "Use `push()`/`pop()` (`O(1)` amortized) + one final `reverse()` (`O(N)`). Avoid `shift()`/`unshift()` or repeated `result.concat()` which silently turn into `O(N²)`.",
      "Interviewers notice `push`+`pop`+`reverse` immediately!"
    ],
    [
      "Do NOT modify `Array.prototype` blindly in production",
      "In interviews write a standalone helper `flat(arr, depth)` (or attach as `myFlat` on `Array.prototype` to show `this` handling without clobbering native `flat`).",
      "Protects against prototype pollution and conflicts with future spec changes."
    ]
  ],
  detail: {
    gives: "Exact spec behaviour: default `depth = 1`, removes sparse holes, preserves `undefined`, handles `Infinity`/`0`/negatives, and `O(N)` iterative safety.",
    not: "`flat()` is **not** a deep clone — objects inside the array remain the **same references**!"
  },
  tables: [
    {
      at: 3,
      title: "Recursive vs Iterative vs `reduce + concat`",
      head: ["Approach", "Handles holes?", "Deep nesting (50k)?", "Time"],
      rows: [
        ["Recursive `for` + `i in arr`", "**Yes**", "Throws `RangeError`", "`O(N)`"],
        ["Iterative stack (`pop`/`push` + `reverse`)", "**Yes**", "**Safe (heap stack)**", "`O(N)`"],
        ["`arr.reduce((a,b)=>a.concat(...), [])`", "Loses quirk clarity", "Overflow if recursive", "**`O(N²)`** (copies `a` every step!)"]
      ],
      note: "Mentioning why `reduce + concat` is `O(N²)` and why `for..of` mishandles sparse holes scores instant senior points!"
    }
  ],
  more: {
    2: {
      how: "Prove why `for..of` breaks sparse arrays compared to `i in arr`:",
      lang: "js",
      code: "const sparse = [1, , undefined, 3];\nconst viaForOf = [];\nfor (const x of sparse) viaForOf.push(x);\nconst viaIn = [];\nfor (let i = 0; i < sparse.length; i++) if (i in sparse) viaIn.push(sparse[i]);\nconsole.log('for..of:', viaForOf);\nconsole.log('i in arr:', viaIn);\nconsole.log('native flat:', sparse.flat());",
      out: "for..of: [ 1, undefined, undefined, 3 ]\ni in arr: [ 1, undefined, 3 ]\nnative flat: [ 1, undefined, 3 ]",
      see: "`for..of` turned the hole into a fake `undefined` — `i in arr` matches native `.flat()` perfectly!"
    }
  },
  staff: [
    "Note that **native `Array.prototype.flat` is safe for plain arrays**, so in real apps only polyfill for ancient browsers — never overwrite built-in prototypes without checking spec compatibility.",
    "Always avoid **`reduce((acc, x) => acc.concat(...), [])`** on large inputs: repeatedly reallocating `acc` copies every earlier element again (`O(N²)` memory churn!).",
    "When implementing **`Array.prototype.myFlat`**, check `Object(this)` and `len >>> 0` (ToLength) just like the ECMAScript spec does for generic array-like receivers.",
    "Prefer **`arr.flatMap(fn)`** over `arr.map(fn).flat(1)` when mapping 1-to-many (or filter+map in one pass by returning `[]` or `[val]`)."
  ],
  deeper: {
    titles: [
      "`flatMap` for single-pass filter + map",
      "Spec `ToIntegerOrInfinity` coercion rules for `depth`",
      "Why `push/pop + reverse` beats `shift/unshift` (`O(N)` vs `O(N²)`)",
      "Comparing native `flat` vs `reduce(concat)` benchmarks"
    ],
    next: ["map-filter-reduce-spec", "shallow-deep-copy", "big-o-basics"]
  },
  practice: {
    title: "Interview test cases to run mentally",
    after: 1,
    points: [
      ["Default depth", "`[1, [2, [3]]].flat()` → `[1, 2, [3]]`."],
      ["Holes vs `undefined`", "`[1, , undefined, [2, , 3]].flat()` → `[1, undefined, 2, 3]`."],
      ["Edge depths", "`flat(0)`, `flat(-1)`, `flat(NaN)` copy without flattening (holes still removed!); `flat(Infinity)` flattens all."]
    ]
  },
  senior: {
    layers: {
      title: "Spec-faithful `flat()` checklist",
      head: ["Edge case", "Expected output"],
      rows: [
        ["Default (`undefined`)", "`depth = 1`"],
        ["`depth = 0`, `-5`, `NaN`, `null`", "No flatten, shallow copy, **holes removed**"],
        ["`depth = Infinity`", "Flattens arbitrarily deep"],
        ["`[1, , 3]` (sparse hole)", "`[1, 3]` (skipped!)"],
        ["`[1, undefined, 3]`", "`[1, undefined, 3]` (preserved!)"],
        ["Array-like `{ length: 2, 0: 'a' }`", "Not flattened (`Array.isArray` is `false`)"]
      ],
      note: "Don't mutate the input array; don't copy references with `concat` in a loop."
    },
    groups: [
      [
        "Non-obvious coercion",
        [
          ["`flat(undefined)` vs `flat(null)`", "`undefined` triggers default `1`; `Number(null)` is **`0`** (no flattening)!"]
        ]
      ]
    ],
    measure: [
      "**Benchmark insight:** iterative `push`/`pop` + `reverse()` runs in linear `O(N)` time and handles 100k nesting without overflowing the call stack."
    ],
    code: {
      lang: "js",
      src: "console.log('holes:', [1, , 3].flat(), '| undef:', [1, undefined, 3].flat(), '| depth 0:', [1, , [2]].flat(0));",
      see: "`holes: [ 1, 3 ] | undef: [ 1, undefined, 3 ] | depth 0: [ 1, [ 2 ] ]` — exact native contract!"
    },
    add: "Senior engineers catch **sparse holes vs `undefined`**, reject **`for..of`** and **`reduce+concat` (`O(N²)`)**, write an **iterative `O(N)` stack** with `reverse()`, and normalize `depth` (distinguishing `undefined → 1` from `null → 0`)."
  },
  sources: [
    ["MDN: `Array.prototype.flat()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat"],
    ["MDN: `Array.prototype.flatMap()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap"],
    ["ECMA-262: `FlattenIntoArray`", "https://tc39.es/ecma262/#sec-flattenintoarray"]
  ],
  code: `function flat(arr, depth = 1) {
  // Normalize depth (default 1 when undefined; NaN / <=0 -> 0; keep Infinity)
  const maxDepth = Number.isNaN(Number(depth)) ? 0 : Math.trunc(Number(depth));
  const result = [];
  const stack = [];

  // Push top-level entries in forward order (skip sparse holes!)
  for (let i = 0; i < arr.length; i++) {
    if (i in arr) stack.push([arr[i], maxDepth]);
  }

  // Pop from back (LIFO) so order is reversed -> single O(N) reverse() at end
  while (stack.length > 0) {
    const [item, d] = stack.pop();
    if (Array.isArray(item) && d > 0) {
      for (let i = 0; i < item.length; i++) {
        if (i in item) stack.push([item[i], d - 1]);
      }
    } else {
      result.push(item);
    }
  }

  return result.reverse();
}`,
  walk: [
    "`maxDepth` converts `depth` accurately (`'2' → 2`, `1.9 → 1`, `NaN → 0`, `Infinity → Infinity`, `undefined → 1` via default param).",
    "Checking `if (i in arr)` skips sparse array holes while preserving explicit `undefined` values.",
    "Using an explicit JS `stack` on the heap prevents `RangeError` even at 50,000 nesting levels!",
    "Pushing forward + popping from back reverses element order — calling **`result.reverse()` once** at the end restores exact left-to-right order in **`O(N)`** time."
  ],
  blocks: {
    main: ["javascript", "Iterative O(N) spec-faithful flat()"],
    intro: "Compare against native `Array.prototype.flat` on tricky edge cases.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify every edge case against native .flat()",
        cont: true,
        src: "const a = [1, , undefined, [2, , [3, [4]]]];\nconsole.log('default:', flat(a));\nconsole.log('depth 0:', flat(a, 0));\nconsole.log('depth -2:', flat(a, -2));\nconsole.log('Infinity:', flat(a, Infinity));\nconsole.log('matches native:', JSON.stringify(flat(a, Infinity)) === JSON.stringify(a.flat(Infinity)));",
        out: "default: [ 1, undefined, 2, [ 3, [ 4 ] ] ]\ndepth 0: [ 1, undefined, [ 2, <1 empty item>, [ 3, [Array] ] ] ]\ndepth -2: [ 1, undefined, [ 2, <1 empty item>, [ 3, [Array] ] ] ]\nInfinity: [ 1, undefined, 2, 3, 4 ]\nmatches native: true",
        notes: [
          "Every case — holes removed, `undefined` kept, `depth = 0`, negative depth, and `Infinity` — matches native `.flat()`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "depth", label: "Depth (use 4 for Infinity feel)", min: 0, max: 4, value: 1 }
    ],
    run: v => {
      const src = [1, [2, [3, [4]]]];
      const res = src.flat(v.depth === 4 ? Infinity : v.depth);
      return `Input: <code>[1, [2, [3, [4]]]]</code><br>
        <code>flat(${v.depth === 4 ? "Infinity" : v.depth})</code> → <b><code>${JSON.stringify(res)}</code></b>`;
    }
  },
  exercises: [
    [
      "Predict `[1, , [2, , 3], undefined].flat(1)`",
      "Which values survive and which disappear?",
      "Holes vs explicit `undefined`.",
      "`[1, 2, 3, undefined]` — both empty holes are removed; explicit `undefined` is preserved!"
    ],
    [
      "Why is `reduce + concat` slow on huge arrays?",
      "Explain the time complexity of `arr.reduce((acc, x) => acc.concat(Array.isArray(x) ? flat(x) : x), [])`.",
      "Does `concat` mutate `acc`?",
      "No — `concat` creates a **new** array copying all previous elements every iteration, turning linear work into **`O(N²)`**!"
    ],
    [
      "Predict `depth = null` vs `depth = undefined`",
      "Compare `[1, [2]].flat(undefined)` vs `[1, [2]].flat(null)`.",
      "Default parameter vs numeric coercion.",
      "`flat(undefined)` uses default `1` → `[1, 2]`. `flat(null)` coerces `Number(null) = 0` → `[1, [2]]`!"
    ]
  ],
  myths: [
    ["`flat()` removes `undefined` values.", "No — it removes **sparse array holes** (`[1, , 3]`), keeping explicit `undefined`!"],
    ["`for..of` loops preserve sparse holes cleanly.", "`for..of` converts holes into `undefined` — use an index loop + `i in arr`."],
    ["`flat(0)` returns the exact same array reference.", "No — it returns a **new shallow copy** with holes removed."],
    ["Recursion is always fine for `flat(Infinity)`.", "Deep nesting (~10k–15k levels) throws `RangeError` — use an explicit heap stack."],
    ["`flat(Infinity)` deep-clones nested objects.", "No — objects inside stay shared references!"]
  ],
  mistakes: [
    "Using `for..of` or `forEach` without noticing hole semantics (`forEach` skips holes, `for..of` doesn't!).",
    "Using `stack.shift()` / `unshift()` in an iterative solution (`O(N²)` slowdown).",
    "Forgetting `Math.trunc` / `NaN` handling for weird `depth` inputs.",
    "Mutating the caller's input array instead of returning a new array."
  ],
  say: "Array.prototype.flat creates a new array, unwrapping nested arrays up to depth levels deep, defaulting to 1. The subtle spec details are that it removes sparse holes while keeping explicit undefined values, treats NaN or negative depth as 0 while still returning a shallow copy, and only flattens real arrays. Instead of recursion—which overflows on tens of thousands of nested levels—or reduce with concat—which degrades to O(N²)—I use an explicit stack with push and pop, checking i in arr to skip holes, and finish with a single reverse() so the whole algorithm runs in linear O(N) time.",
  follow: [
    "When implementing it directly on Array.prototype I would also convert this via Object(this) and use unsigned ToLength (len >>> 0), though in application code I avoid mutating built-in prototypes.",
    ["Difference between `[1, , 3]` and `[1, undefined, 3]`?", "The first has no property key `'1'` (sparse hole); `flat()` removes it while keeping explicit `undefined`."],
    ["Why call `result.reverse()` once at the end?", "Popping from a stack reverses element order; pushing/popping at the tail + one `reverse()` keeps total complexity `O(N)`."],
    ["What does `flat(0)` do?", "Returns a shallow copy without flattening, while still stripping sparse array holes."],
    ["When should you use `flatMap()`?", "Whenever you do `map()` followed by `flat(1)` — it runs in a single cleaner pass."]
  ],
  check: [
    ["What is the default `depth` of `Array.prototype.flat()`?", "`1`."],
    ["Does `[1, , undefined, 3].flat()` keep `undefined`, the hole, both, or neither?", "Keeps explicit `undefined`, removes the sparse hole → `[1, undefined, 3]`."]
  ],
  quiz: [
    ["Why avoid `for..of` inside a `flat` polyfill?", "`for..of` yields sparse holes as `undefined`, breaking hole removal."],
    ["What error happens with recursive `flat(Infinity)` on 50,000 nested arrays?", "`RangeError: Maximum call stack size exceeded`."],
    ["What is the time complexity of `reduce((a, b) => a.concat(b), [])`?", "`O(N²)` (repeatedly reallocating & copying `a`)."],
    ["Does `flat()` mutate the original array?", "No — it always returns a brand-new array."]
  ],
  keys: [
    "Default `depth = 1`; `NaN`/negative/`null` → `0`; `Infinity` flattens all.",
    "Check **`i in arr`** to strip sparse holes while preserving explicit `undefined`.",
    "Use an **explicit stack (`pop`/`push`) + single `reverse()`** for `O(N)`, overflow-safe flattening.",
    "Avoid **`reduce + concat`** (`O(N²)`) and **`for..of`** (turns holes into `undefined`)."
  ],
  moreKeys: [
    "`flat()` is **not** a deep clone — nested object references stay shared.",
    "Use `flatMap(fn)` instead of `map(fn).flat(1)` in everyday code."
  ],
  rule: "Skip holes with `i in arr`, flatten with an `O(N)` stack, and reverse once at the end.",
  portal: {
    good: [
      "Iterative `O(N)` stack (`push`/`pop` + `reverse()`) avoids stack overflow and `O(N²)` concat.",
      "Use `i in arr` (not `for..of`) to strip sparse holes while keeping explicit `undefined`."
    ],
    code: {
      lang: "javascript",
      tags: ["js", "arrays", "recursion", "polyfills"],
      src: "for (let i = 0; i < item.length; i++)\n  if (i in item) stack.push([item[i], d - 1]);"
    }
  }
});
