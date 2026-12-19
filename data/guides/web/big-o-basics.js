registerGuide("big-o-basics", {
  id: "big-o-basics",
  track: "web",
  order: 19,
  level: "Easy",
  title: "Big-O and the data structures every frontend engineer uses",
  concepts: ["algorithms", "big-o", "data-structures", "performance"],
  goal: "You will be able to read Big-O growth rates without maths anxiety, turn accidental slow `O(n²)` loops into instant `O(n)` lookups with `Map`/`Set`, and know the 5 data structures frontend engineers actually use every day. The running example is filtering and checking duplicates across 10,000 products.",
  expects: "Frontend interviews don't ask for academic proofs. They want you to spot accidental `O(n²)` traps (like `arr.includes` inside `arr.filter`), know both **time and space** trade-offs, and pick the right built-in JS structure (array, `Map`/`Object`, `Set`, stack/queue, tree/DOM).",
  ask: [
    "What does Big-O notation measure in plain English?",
    "What are `O(1)`, `O(log n)`, `O(n)`, `O(n log n)` and `O(n²)`?",
    "How do you spot and fix accidental `O(n²)` code in JavaScript?",
    "Which data structures matter most in day-to-day frontend work?"
  ],
  words: [
    ["Big-O notation", "A rough description of how work (time) or memory (space) **grows** as input size `n` gets huge."],
    ["`O(1)` (constant)", "Takes the same effort whether `n` is 10 or 10 million (e.g. `arr[5]`, `map.get(id)`)."],
    ["`O(log n)` (logarithmic)", "Cuts the remaining search space in half each step (e.g. binary search, `git bisect`)."],
    ["`O(n)` (linear)", "Work grows directly with input size — one pass over the list (e.g. `arr.filter`)."],
    ["`O(n log n)`", "Fast general sorting speed (e.g. `Array.prototype.sort`)."],
    ["`O(n²)` (quadratic)", "A loop inside a loop — doubling `n` multiplies the work by **4×** (10,000 items = 100 million steps!)."],
    ["Space complexity", "How much *extra memory* an algorithm allocates as input grows."],
    ["Hash map (`Map` / object)", "Stores key–value pairs for average `O(1)` lookups by key instead of scanning."],
    ["`Set`", "Stores unique values with average `O(1)` membership checks (`set.has(id)`)."],
    ["Stack (LIFO)", "Last In, First Out — push/pop from the top (undo history, JS call stack, browser back button)."],
    ["Queue (FIFO)", "First In, First Out — add to back, remove from front (event-loop task queue, toast queue)."],
    ["Tree", "Parent–child hierarchy (the DOM tree, React component tree, file explorer)."]
  ],
  like: [
    "Finding a friend's phone number",
    "Big-O simply asks: *how painful does this get when the list grows 10× bigger?*",
    [
      ["`O(1)` (`Map`/`Set`)", "is tapping a saved favourite contact — instant whether you have 10 contacts or 10,000."],
      ["`O(log n)` (binary search)", "is opening a printed dictionary in the middle and discarding half every flip."],
      ["`O(n)` (array scan)", "is reading a contact list from top to bottom until you spot the name."],
      ["`O(n²)` (nested loop)", "is handing *every* guest at a party a list of *every* guest and asking them all to compare line by line."]
    ]
  ],
  flow: [
    "Identify input size `n`",
    "Spot hidden loops (`find`/`includes`)",
    "Pre-index with `Map` or `Set`",
    "Check time vs memory trade-off",
    "Benchmark if `n` is actually small"
  ],
  who: ["10 vs 100,000", "often inside `.map`", "`O(n)` total", "extra RAM", "don't over-optimise"],
  read: "Big-O drops constants (`O(2n)` → `O(n)`) because it measures the *shape of growth* as `n` gets large — not exact milliseconds.",
  explain: [
    "Most frontend engineers never touch exotic textbook trees, yet **accidental `O(n²)` bugs** happen constantly — usually disguised as `items.map(item => other.find(x => x.id === item.id))` or `ids.includes(x)` inside a `.filter()`.",
    "With 50 items, `50 × 50 = 2,500` steps feels instant. With 10,000 items, `10,000 × 10,000 = 100,000,000` steps freezes the main thread for seconds! Building one `Map` or `Set` upfront turns that nested scan into a smooth `O(n)` single pass.",
    "Always balance **time vs space** *and* real input size. If a dropdown always has 6 items, a simple readable `.find()` beats allocating a `Map`. Big-O tells you where scale will hurt."
  ],
  steps: [
    [
      "Ignore constants and focus on growth",
      "`O(n)` + `O(n)` (two separate loops) is still `O(n)`. Only *nested* work over `n` multiplies into `O(n²)`.",
      "Two back-to-back passes over 10,000 items = 20,000 steps. One nested loop = **100,000,000** steps."
    ],
    [
      "Spot hidden loops inside array methods",
      "Remember `.includes()`, `.indexOf()`, `.find()`, `.some()` and `.filter()` are all `O(n)` loops underneath.",
      "Putting any of those inside another `.map()` / `.filter()` / `for` loop silently creates `O(n × m)` / `O(n²)` work."
    ],
    [
      "Trade memory for speed with `Map` and `Set`",
      "Index the second list once (`const blocked = new Set(blockedIds)` or `new Map(users.map(u => [u.id, u]))`), then look up in average `O(1)` inside your loop.",
      "Costs `O(n)` extra memory and saves minutes of CPU on large datasets."
    ],
    [
      "Match the 5 everyday frontend structures",
      "Use **Arrays** for ordered lists/rendering, **`Map`** for ID lookups & caches, **`Set`** for deduping & selection IDs, **Stacks** for undo/redo & history, **Queues** for async jobs/toasts, and **Trees** for DOM/menus/comments.",
      "Picking the right structure usually shrinks both complexity *and* lines of code."
    ],
    [
      "Mind `arr.shift()` / `unshift()` on big queues",
      "`push`/`pop` at the *end* of an array are `O(1)`. `shift`/`unshift` at the *start* shift every element (`O(n)`).",
      "For huge queues, use a head-index pointer instead of calling `shift()` 50,000 times."
    ],
    [
      "Stay honest about small `n`",
      "For 12 items, clarity wins over cleverness every time. Optimise when `n` can grow big or a Performance trace proves it matters.",
      "Big-O predicts scaling curves; profiling shows actual user time."
    ]
  ],
  detail: {
    gives: "Big-O intuition lets you spot accidental `O(n²)` freezes in code review, justify `Map`/`Set` upgrades and explain trade-offs clearly in interviews.",
    not: "Big-O ignores constant factors and CPU cache effects — `O(n)` is not always faster than `O(n log n)` or `O(n²)` for tiny arrays of 10 items.",
    bars: {
      title: "Operations needed when `n = 10,000` (conceptual scale)",
      rows: [
        ["O(1) Map lookup", [["Lookup", 1]]],
        ["O(n) Single pass + Set", [["Pass", 10000]]],
        ["O(n log n) Sort", [["Sort", 132877]]]
      ],
      read: "Compare those to `O(n²)` nested loops, which would need **100,000,000** operations — **750×** slower than sorting and **10,000×** slower than a single `Set` pass!"
    }
  },
  tables: [
    {
      at: 3,
      title: "Common Big-O classes at `n = 1,000` vs `n = 10,000`",
      head: ["Notation", "`n = 1,000`", "`n = 10,000`", "Frontend example"],
      rows: [
        ["`O(1)`", "1", "1", "`map.get(id)`, `arr[i]`"],
        ["`O(log n)`", "~10", "~13", "Binary search, `git bisect`"],
        ["`O(n)`", "1,000", "10,000", "`arr.filter`, `arr.map`, single pass"],
        ["`O(n log n)`", "~10,000", "~133,000", "`arr.toSorted()`"],
        ["`O(n²)`", "1,000,000", "**100,000,000**", "`arr.filter(x => other.includes(x))`"]
      ],
      note: "Going from 1,000 to 10,000 items (10×) makes `O(n²)` **100×** slower."
    },
    {
      at: 4,
      title: "The 5 data structures frontend engineers actually use",
      head: ["Structure", "Fast operation", "Real UI use case"],
      rows: [
        ["Array", "Index read `O(1)`, end `push`/`pop` `O(1)`", "Rendering lists, tables, search results"],
        ["`Map` / Object", "`get` / `set` by key avg `O(1)`", "Entity lookup by ID, memo cache, LRU"],
        ["`Set`", "`has` / `add` / `delete` avg `O(1)`", "Selected row IDs, deduplicating tags"],
        ["Stack (LIFO)", "`push` / `pop` `O(1)`", "Undo/redo history, modal stack, routing"],
        ["Tree / Graph", "Traversal `O(V + E)`", "DOM, React tree, nested comments, file explorer"]
      ],
      note: "Using a `Set` for selected table row IDs makes checkbox toggles and checks instant even with 50,000 rows."
    }
  ],
  more: {
    2: {
      how: "Compare `O(n²)` `.includes` vs `O(n)` `Set.has` on 20,000 numbers in Console/Node.",
      lang: "js",
      code: "const a = Array.from({ length: 20000 }, (_, i) => i);\nconst b = [...a].reverse();\nconsole.time('O(n^2)'); a.filter(x => b.includes(x)); console.timeEnd('O(n^2)');\nconsole.time('O(n)'); const s = new Set(b); a.filter(x => s.has(x)); console.timeEnd('O(n)');",
      see: "`O(n^2)` takes dozens/hundreds of milliseconds; `O(n)` finishes in ~1–2 ms!"
    },
    3: {
      trade: "Trading `O(n)` extra memory for `O(1)` lookups is almost always worth it for lists that grow past a few hundred items."
    },
    6: {
      trade: "Clear, boring code wins when `n` is bounded and tiny (like 5 navigation tabs)."
    }
  },
  staff: [
    "In frontend systems, **Big-O connects directly to INP and main-thread freezes**: an `O(n²)` filter or join hidden inside a React render executes synchronously while the user types, pushing INP well past 500 ms.",
    "Always state **both time and space** complexity when discussing trade-offs — and ask how big `n` actually gets in production (100 vs 100,000) before rewriting clean code.",
    "Know **normalised client state**: storing `{ byId: Map/Object, ids: [] }` instead of scanning flat arrays repeatedly eliminates `O(n)` finds across large dashboards, Kanban boards and chat apps.",
    "Watch subtle framework/JS traps too: `Object.keys` + spread inside a `.reduce()` (`reduce((acc, x) => ({ ...acc, [x.id]: x }), {})`) silently turns an `O(n)` grouping loop into **`O(n²)`** copying!"
  ],
  deeper: {
    titles: [
      "Big-O drives real INP latency",
      "Always state time + space + real `n`",
      "Normalise large client datasets",
      "Watch hidden `{ ...acc }` spread loops"
    ],
    next: ["two-sum", "js-objects-arrays", "performance-basics"]
  },
  practice: {
    title: "Quick code-review checklist for complexity",
    after: 0,
    points: [
      ["Flag nested scans", "Look for `.includes`/`.find`/`.some` inside `.map`/`.filter`/`for`."],
      ["Flag spread in `reduce`", "`reduce((acc, x) => ({ ...acc, ... }), {})` copies the growing object every single iteration (`O(n²)`). Mutate the fresh local `acc` instead!"],
      ["Use `Set` for selection state", "Store `selectedIds = new Set()` for tables and bulk actions."]
    ]
  },
  senior: {
    layers: {
      title: "Hidden `O(n²)` traps in JS/React",
      head: ["Code pattern", "Real cost", "Fix (`O(n)`)"],
      rows: [
        ["`list.filter(x => selected.includes(x.id))`", "`O(n × m)`", "Build `new Set(selected)` once → `s.has(x.id)`"],
        ["`orders.map(o => ({ ...o, user: users.find(u => u.id === o.userId) }))`", "`O(n × m)`", "Index `users` into a `Map` by `id` first"],
        ["`arr.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})`", "`O(n²)` copies!", "Assign `acc[x.id] = x; return acc;` on fresh `{}`"],
        ["`arr.shift()` inside loop on 50k queue", "`O(n²)` shifts", "Track a `head` index pointer"],
        ["Checking duplicates with `arr.indexOf(x) !== i`", "`O(n²)`", "Use `new Set()` (`seen.has(x)`)"]
      ],
      note: "The `{ ...acc }` spread inside `.reduce()` is one of the sneakiest `O(n²)` bugs in modern React codebases."
    },
    groups: [
      [
        "How to answer Big-O questions calmly",
        [
          ["Brute force → optimise", "State the simple solution and its `O(n²)` cost first, then introduce `Map`/`Set` for `O(n)` time and `O(n)` space."]
        ]
      ]
    ],
    measure: [
      "**DevTools Performance / `console.time`:** test slow filters with realistic worst-case `n` (e.g. 10,000 rows).",
      "**Allocation profile:** verify large loops aren't cloning objects on every iteration."
    ],
    code: {
      lang: "js",
      src: "const hasDuplicate = arr => new Set(arr).size !== arr.length;\nconsole.log(hasDuplicate([1, 2, 3]), hasDuplicate([1, 2, 1]));",
      see: "`false true` — clean single-pass `O(n)` time and `O(n)` space."
    },
    add: "Senior engineers tie Big-O straight to real UI responsiveness: catching hidden `O(n²)` array methods and `{ ...acc }` spread-in-reduce traps, normalising large entities by ID, asking how large `n` really gets, and clearly stating time-vs-space trade-offs."
  },
  sources: [
    ["MDN: `Map`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map"],
    ["MDN: `Set`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set"],
    ["Big-O Cheat Sheet", "https://www.bigocheatsheet.com/"]
  ],
  code: `// Join orders with users: O(n * m) vs O(n + m)
const users = [
  { id: 1, name: 'Sam' },
  { id: 2, name: 'Ava' },
  { id: 3, name: 'Bo' }
];
const orders = [
  { id: 101, userId: 2 },
  { id: 102, userId: 1 },
  { id: 103, userId: 2 }
];

// O(n + m): index once, then look up in average O(1)
const userById = new Map(users.map(u => [u.id, u]));
const enriched = orders.map(o => ({ ...o, user: userById.get(o.userId)?.name }));
console.log(enriched);`,
  walk: [
    "`new Map(users.map(u => [u.id, u]))` makes one pass over `users` (`O(m)` time, `O(m)` space).",
    "`userById.get(o.userId)` runs in average `O(1)` inside `orders.map(...)` (`O(n)`).",
    "Total work drops from `O(n × m)` (`users.find` inside `orders.map`) down to `O(n + m)`."
  ],
  blocks: {
    main: ["javascript", "O(n + m) Map join replacing nested .find()"],
    intro: "Study the `Map` join pattern first, then check the sneaky `reduce` spread trap and `Set` duplicate check.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "fix the sneaky O(n^2) reduce-spread pattern",
        src: "// BAD O(n^2): clones the entire growing object on every item!\n// const byId = users.reduce((acc, u) => ({ ...acc, [u.id]: u }), {});\n\n// GOOD O(n): mutate the fresh local accumulator object created right here\nconst byId = {};\nfor (const u of users) byId[u.id] = u;\nconsole.log(Object.keys(byId));",
        cont: true,
        out: "[ '1', '2', '3' ]",
        notes: [
          "Immutability matters for *existing shared* state — mutating a brand-new local accumulator inside one function is both safe and `O(n)`."
        ]
      },
      {
        lang: "javascript",
        title: "one-line duplicate check with Set",
        src: "const hasDup = items => new Set(items).size !== items.length;\nconsole.log(hasDup(['a', 'b', 'c']));\nconsole.log(hasDup(['a', 'b', 'a']));",
        out: "false\ntrue",
        notes: [
          "Trades `O(n)` space for clean `O(n)` time instead of nested comparisons."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "n", label: "List size (n)", min: 100, max: 20000, step: 100, value: 5000 }
    ],
    run: v => {
      const n = v.n;
      const nlogn = Math.round(n * Math.log2(n));
      const n2 = n * n;
      return `For <b>n = ${n.toLocaleString()}</b>:
        <ul>
          <li><code>O(1)</code> Map/Set lookup: <b>1</b> op</li>
          <li><code>O(log n)</code> Binary search: <b>${Math.ceil(Math.log2(n))}</b> ops</li>
          <li><code>O(n)</code> Single pass: <b>${n.toLocaleString()}</b> ops</li>
          <li><code>O(n log n)</code> Sort: <b>~${nlogn.toLocaleString()}</b> ops</li>
          <li><code>O(n²)</code> Nested loop: <b>${n2.toLocaleString()}</b> ops</li>
        </ul>`;
    }
  },
  exercises: [
    [
      "Fix an `O(n²)` filter",
      "Rewrite `products.filter(p => blockedIds.includes(p.id))` so it runs in `O(n + m)` time.",
      "Build a `Set` once outside `.filter()`.",
      "`const blocked = new Set(blockedIds); const visible = products.filter(p => !blocked.has(p.id));`"
    ],
    [
      "Spot the hidden quadratic reduce",
      "Why is `items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})` slow when `items` has 10,000 entries?",
      "Count how many keys `{ ...acc }` copies on iteration `i`.",
      "It copies `0 + 1 + 2 + ... + 9,999` ≈ 50 million properties (`O(n²)`). Use `const acc = {}; for (const x of items) acc[x.id] = x;` (`O(n)`)."
    ],
    [
      "Pick the right data structure",
      "Match: (a) undo history, (b) selected row IDs, (c) fast lookup by user ID, (d) nested file tree.",
      "LIFO, unique set, key-value map, hierarchy.",
      "(a) Stack, (b) `Set`, (c) `Map`, (d) Tree."
    ]
  ],
  myths: [
    ["Two separate loops over an array is `O(n²)`.", "Two sequential loops are `O(2n)`, which simplifies to `O(n)` — only *nested* loops multiply."],
    ["Big-O guarantees which algorithm is faster on 8 items.", "For tiny `n`, constant overhead matters more than growth rate."],
    ["`.includes()` and `.find()` are instant like `Set.has()`.", "Both scan arrays linearly (`O(n)`); `Set.has` / `Map.get` are average `O(1)`."],
    ["`{ ...acc }` inside `.reduce()` is always good functional practice.", "On large arrays it silently turns an `O(n)` pass into `O(n²)` copying and heavy garbage collection."],
    ["`arr.shift()` is just as cheap as `arr.pop()`.", "`pop()` is `O(1)`; `shift()` moves every remaining item left (`O(n)`)."]
  ],
  mistakes: [
    "Calling `.find()` or `.includes()` inside `.map()` / `.filter()` on large lists.",
    "Cloning the accumulator `{ ...acc }` inside `.reduce()`.",
    "Forgetting to mention space complexity alongside time complexity.",
    "Over-engineering simple tiny arrays where readability matters more."
  ],
  say: "Big-O describes how time or memory grows as input size grows — dropping constants so we focus on scaling. Constant O(1) is a Map or Set lookup, O(log n) halves the search each step, O(n) is a single pass, O(n log n) is sorting, and O(n squared) is nested loops that quickly freeze the main thread. In frontend code, the most common win is spotting hidden loops like find or includes inside map or filter — or spreading inside reduce — and pre-indexing once with a Map or Set to drop from quadratic down to linear.",
  follow: [
    "I always state both time and space complexity and check how big n can actually get before optimising. For large dashboards or tables I normalise entities by ID and keep selections in a Set so updates stay instant and INP stays low.",
    ["Why does `const b = new Set(ids)` speed up filtering?", "Pre-building the `Set` costs one `O(m)` pass, turning every later `.has()` lookup from `O(m)` down to average `O(1)`."],
    ["Why is `{ ...acc }` inside `.reduce()` dangerous on large arrays?", "Each iteration copies every previous key, doing `1 + 2 + ... + n` copies (`O(n²)`). Mutating a fresh local object inside one helper is safe and `O(n)`."],
    ["Difference between a stack and a queue?", "Stack is LIFO (last in, first out — undo history); queue is FIFO (first in, first out — task/toast queue)."],
    ["Cost of `arr.shift()` vs `arr.pop()`?", "`pop()` is `O(1)`; `shift()` re-indexes every remaining element (`O(n)`)."]
  ],
  check: [
    ["Two sequential `for` loops over `n` items: `O(n)` or `O(n²)`?", "`O(n)` — separate loops add (`2n`), only nested loops multiply (`n²`)."],
    ["How do you turn `list.filter(x => ids.includes(x))` into `O(n + m)`?", "Put `ids` into a `new Set(ids)` once first, then check `idSet.has(x)`."]
  ],
  quiz: [
    ["Which JS structure gives average `O(1)` membership tests for unique IDs?", "`Set` (`set.has(id)`)."],
    ["What is the Big-O of `arr.sort()` generally?", "`O(n log n)`."],
    ["Which order does a Stack follow?", "LIFO — Last In, First Out."],
    ["When doubling `n`, how much more work does `O(n²)` take?", "4× as much work (`2²`)."]
  ],
  keys: [
    "Big-O tracks growth: `O(1)` < `O(log n)` < `O(n)` < `O(n log n)` < `O(n²)`.",
    "Hidden loops (`.find`, `.includes`, `{ ...acc }` in `reduce`) create `O(n²)` freezes.",
    "Index once with `Map` or `Set` to trade `O(n)` memory for `O(1)` lookups.",
    "5 core structures: Array, `Map`, `Set`, Stack/Queue, Tree."
  ],
  moreKeys: [
    "State time *and* space complexity, and check real input size `n`.",
    "`arr.pop()` is `O(1)`; `arr.shift()` is `O(n)`."
  ],
  rule: "If you keep searching the same list inside a loop, index it once with a `Map` or `Set`.",
  portal: {
    good: [
      "Big-O tracks how time or memory grows with `n`: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`.",
      "Watch hidden `O(n²)` traps: `.includes`/`.find` inside `.map`/`.filter`, or `{ ...acc }` inside `.reduce`.",
      "Index once with `Map` (key→value) or `Set` (membership/dedupe) for average `O(1)` lookups.",
      "Core UI structures: Array, `Map`, `Set`, Stack (undo), Queue (tasks), Tree (DOM)."
    ],
    code: {
      lang: "javascript",
      tags: ["algorithms", "big-o", "map", "set"],
      src: "const users = [{ id: 1, name: 'Sam' }, { id: 2, name: 'Ava' }];\nconst orders = [{ id: 101, userId: 2 }, { id: 102, userId: 1 }];\nconst userById = new Map(users.map(u => [u.id, u]));\nconsole.log(orders.map(o => ({ ...o, user: userById.get(o.userId)?.name })));"
    }
  }
});
