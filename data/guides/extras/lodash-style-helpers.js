registerGuide("lodash-style-helpers", {
  id: "lodash-style-helpers",
  track: "extras",
  order: 2,
  level: "Easy",
  title: "groupBy, chunk, uniq, zip and other lodash-style helpers",
  replacesTitle: "Group objects by a key.",
  concepts: ["javascript", "arrays", "utility functions", "reduce", "Map"],
  goal: "You will be able to write the small array helpers interviewers love, groupBy, chunk, uniq and uniqBy, zip, partition and countBy, explain how each works step by step, choose between objects and Maps for results, handle edge cases, and know which ones modern JavaScript now provides (Object.groupBy, Map.groupBy, Set).",
  expects: "These questions test fluency with loops, reduce, Map and Set, and attention to edge cases (empty arrays, chunk size 0, key collisions). Interviewers also like hearing about built-ins like Object.groupBy and when not to reinvent utilities.",
  ask: [
    "Implement groupBy(array, fn) that groups items by the key fn returns.",
    "Implement chunk(array, size).",
    "Implement uniq and uniqBy.",
    "When would you return a Map instead of an object?"
  ],
  words: [
    ["Utility function", "A small, general helper reused across a codebase, like the ones in lodash."],
    ["groupBy", "Turns a list into buckets keyed by a value, for example orders grouped by status."],
    ["chunk", "Splits an array into smaller arrays of a fixed size, for example batches of 3."],
    ["uniq", "Removes duplicate values; a Set does this for primitives."],
    ["uniqBy", "Removes duplicates by a derived key, such as a user's id."],
    ["zip", "Pairs up items at the same index from several arrays: [[a1, b1], [a2, b2]]."],
    ["partition", "Splits an array into two: items that pass a test and items that do not."],
    ["countBy", "Counts how many items fall into each key."],
    ["reduce", "Walks an array building up a single result, such as an object of groups."],
    ["Set", "A collection of unique values with fast lookups."],
    ["Object.groupBy / Map.groupBy", "Built-in grouping functions available in modern JavaScript (2024+)."],
    ["Prototype keys", "Plain objects inherit keys like 'toString'; Object.create(null) or Map avoids surprises."]
  ],
  like: [
    "Sorting post into pigeonholes",
    "groupBy is sorting letters into pigeonholes labelled by street. chunk is bundling letters into stacks of 50 for the van. uniq is throwing away duplicate flyers. zip is pairing each letter with its envelope from a second pile.",
    [
      ["groupBy", "Pigeonholes by street name."],
      ["chunk", "Bundles of 50."],
      ["uniq", "Discarding duplicate flyers."],
      ["zip", "Pairing letters with envelopes."]
    ]
  ],
  flow: [
    "1. Decide the result shape (object or Map, arrays or counts)",
    "2. Loop once, computing each item's key",
    "3. Create the bucket if missing, then add to it",
    "4. Handle edge cases (empty input, invalid size, odd lengths)",
    "5. Prefer built-ins (Object.groupBy, Set) where available"
  ],
  who: ["one pass", "key function", "create then push", "edge cases", "built-ins"],
  read: "Most helpers are one loop that computes a key and adds the item to a bucket: groupBy pushes into arrays, countBy increments numbers, uniq uses a Set, chunk slices in steps of size, zip walks indexes. Validate inputs, pick Map or object deliberately, and use Object.groupBy or Set when the platform provides them.",
  explain: [
    "groupBy is the classic. Given an array and a function that returns a key for each item, loop once: compute the key, create an empty array for it if missing, and push the item. With an object result, use `Object.create(null)` or check with `Object.hasOwn` to avoid inherited keys such as 'constructor'. Return a Map instead when keys are not strings (objects, dates) or when insertion order and safe keys matter. Modern JavaScript also has `Object.groupBy(items, fn)` and `Map.groupBy(items, fn)` built in.",
    "chunk splits into fixed-size pieces: loop from 0 in steps of size and push `array.slice(i, i + size)`. Validate size: a size of 0 or a negative number would loop forever or make no sense, so throw or return []. uniq for primitives is `[...new Set(array)]`, which keeps the first occurrence order. uniqBy keeps a Set of seen keys and only keeps items whose key is new, useful for removing duplicate users by id.",
    "zip takes several arrays and builds tuples by index, up to the shortest (or longest, filling with undefined, depending on your spec; lodash uses the longest). partition is a single loop pushing into one of two arrays. countBy is groupBy that increments a number instead of pushing. All of these are short; the interview signals are clear naming, a single pass, edge cases, and not mutating the input."
  ],
  steps: [
    [
      "groupBy",
      "`function groupBy(arr, fn) { const out = Object.create(null); for (const item of arr) { const k = fn(item); (out[k] ??= []).push(item); } return out; }`",
      "One pass; buckets created on demand."
    ],
    [
      "groupBy with Map",
      "`const m = new Map(); for (const item of arr) { const k = fn(item); if (!m.has(k)) m.set(k, []); m.get(k).push(item); }`",
      "Any key type, no prototype surprises."
    ],
    [
      "chunk",
      "`function chunk(arr, size) { if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer'); const out = []; for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size)); return out; }`",
      "Validation prevents infinite loops."
    ],
    [
      "uniq and uniqBy",
      "`const uniq = (arr) => [...new Set(arr)]; function uniqBy(arr, fn) { const seen = new Set(); return arr.filter(x => { const k = fn(x); if (seen.has(k)) return false; seen.add(k); return true; }); }`",
      "Keeps the first occurrence, in order."
    ],
    [
      "zip, partition, countBy",
      "zip: `Array.from({ length: Math.max(...arrays.map(a => a.length)) }, (_, i) => arrays.map(a => a[i]))`. partition: two arrays in one loop. countBy: `out[k] = (out[k] ?? 0) + 1`.",
      "Same loop shape, different bucket action."
    ],
    [
      "Use built-ins",
      "`Object.groupBy(orders, o => o.status)`, `Map.groupBy(...)`, `new Set(...)`, `Array.prototype.toSorted()` and friends. Use lodash or similar only for what the platform lacks.",
      "Less code to maintain and ship."
    ]
  ],
  detail: {
    gives: "Fluency with the most common data transformations, correct edge-case handling and the judgement to use built-ins.",
    not: "Writing your own utility library is rarely worth it in production; know how they work, then use the platform or a well-tested library."
  },
  tables: [
    {
      at: 1,
      title: "Helpers at a glance",
      head: ["Helper", "Input → output", "Core idea"],
      rows: [
        ["groupBy", "[o1, o2] → { key: [items] }", "Bucket by key"],
        ["countBy", "[o1, o2] → { key: count }", "Increment by key"],
        ["chunk", "[1..7], 3 → [[1,2,3],[4,5,6],[7]]", "Slice in steps"],
        ["uniq", "[1,1,2] → [1,2]", "Set"],
        ["uniqBy", "users → first per id", "Set of seen keys"],
        ["zip", "[a,b],[1,2] → [[a,1],[b,2]]", "Tuples by index"],
        ["partition", "[...], test → [pass, fail]", "Two buckets"]
      ],
      note: "All are single passes over the input."
    },
    {
      at: 2,
      title: "Object or Map for groupBy?",
      head: ["", "Object", "Map"],
      rows: [
        ["Key types", "Strings (others coerced)", "Any value"],
        ["Inherited keys risk", "Yes, unless Object.create(null)", "No"],
        ["JSON friendly", "Yes", "Needs conversion"],
        ["Built-in", "Object.groupBy", "Map.groupBy"]
      ],
      note: "Use objects for JSON and simple string keys; Map for anything else."
    }
  ],
  more: {
    1: {
      how: "groupBy, countBy and chunk in action:",
      lang: "js",
      code: "function groupBy(arr, fn) {\n  const out = Object.create(null);\n  for (const item of arr) (out[fn(item)] ??= []).push(item);\n  return out;\n}\nconst countBy = (arr, fn) => arr.reduce((o, x) => { const k = fn(x); o[k] = (o[k] ?? 0) + 1; return o; }, {});\nfunction chunk(arr, size) {\n  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer');\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));\n  return out;\n}\nconst orders = [{ id: 1, status: 'paid' }, { id: 2, status: 'new' }, { id: 3, status: 'paid' }];\nconsole.log(JSON.stringify(groupBy(orders, (o) => o.status)));\nconsole.log(countBy(orders, (o) => o.status));\nconsole.log(chunk([1, 2, 3, 4, 5, 6, 7], 3));",
      out: "{\"paid\":[{\"id\":1,\"status\":\"paid\"},{\"id\":3,\"status\":\"paid\"}],\"new\":[{\"id\":2,\"status\":\"new\"}]}\n{ paid: 2, new: 1 }\n[ [ 1, 2, 3 ], [ 4, 5, 6 ], [ 7 ] ]",
      see: "One loop each; buckets appear in the order keys are first seen."
    }
  },
  staff: [
    "Once you're comfortable with the helpers, check your runtime targets before adopting Object.groupBy (Node 21+, modern browsers) and polyfill if needed.",
    "Prefer tree-shakeable imports (lodash-es per-function imports) if you do use a utility library, to avoid shipping everything.",
    "Name helpers by intent in product code (groupOrdersByStatus) when it clarifies, even if they wrap a generic helper.",
    "Write property-style tests for helpers: chunk sizes always ≤ size and concatenating chunks returns the original."
  ],
  deeper: {
    titles: [
      "Runtime support for Object.groupBy",
      "Tree-shakeable utility imports",
      "Intent-revealing names",
      "Property-style tests"
    ],
    next: ["two-sum", "map-filter-reduce-spec", "curry-compose-pipe"]
  },
  practice: {
    title: "Write three in ten minutes",
    after: 3,
    points: [
      ["groupBy", "One loop, buckets on demand."],
      ["chunk", "Validate size, slice in steps."],
      ["uniqBy", "Set of seen keys, keep first."]
    ]
  },
  senior: {
    layers: {
      title: "Helper bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["groupBy breaks on key 'constructor'", "Plain object inherits keys", "Object.create(null) or Map"],
        ["chunk hangs", "size 0 or negative", "Validate size"],
        ["uniq fails for objects", "Set compares references", "uniqBy with a key function"],
        ["Input array changed", "Helper mutates (sort, splice)", "Work on copies"],
        ["Keys like 1 and '1' merge", "Object coerces keys to strings", "Use Map"]
      ],
      note: "Single pass, validate inputs, never mutate."
    },
    groups: [
      [
        "Built-ins to know",
        [
          ["Grouping", "Object.groupBy, Map.groupBy."],
          ["Copies", "toSorted, toReversed, toSpliced, with."]
        ]
      ]
    ],
    measure: [
      "Unit tests with empty arrays, single items and odd sizes."
    ],
    code: {
      lang: "js",
      src: "const users = [{ id: 1, n: 'Ana' }, { id: 2, n: 'Bo' }, { id: 1, n: 'Ana again' }];\nconst seen = new Set();\nconsole.log(users.filter((u) => !seen.has(u.id) && seen.add(u.id)).map((u) => u.n).join(', '));",
      see: "`Ana, Bo`. uniqBy keeps the first item for each id."
    },
    add: "A strong answer writes groupBy, chunk, uniq, uniqBy, zip, partition and countBy as single passes, validates inputs, avoids mutation and prototype-key surprises, chooses Map or object deliberately, and knows Object.groupBy and Set."
  },
  sources: [
    ["MDN: Object.groupBy()", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy"],
    ["MDN: Set", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set"],
    ["Lodash documentation", "https://lodash.com/docs/"]
  ],
  code: `export function groupBy(arr, fn) {
  const out = Object.create(null);              // no inherited keys like "toString"
  for (const item of arr) {
    const key = fn(item);
    (out[key] ??= []).push(item);
  }
  return out;
}

export function countBy(arr, fn) {
  const out = Object.create(null);
  for (const item of arr) {
    const key = fn(item);
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

export function chunk(arr, size) {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer');
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export const uniq = (arr) => [...new Set(arr)];

export function uniqBy(arr, fn) {
  const seen = new Set();
  return arr.filter((item) => {
    const key = fn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function zip(...arrays) {
  const length = Math.max(0, ...arrays.map((a) => a.length));
  return Array.from({ length }, (_, i) => arrays.map((a) => a[i]));
}

export function partition(arr, test) {
  const pass = [], fail = [];
  for (const item of arr) (test(item) ? pass : fail).push(item);
  return [pass, fail];
}

// Modern built-ins:
// Object.groupBy(orders, (o) => o.status)
// Map.groupBy(events, (e) => e.date)  // non-string keys`,
  walk: [
    "groupBy and countBy use a null-prototype object so keys like 'toString' are safe, creating buckets on demand.",
    "chunk validates size and slices the array in steps, never mutating the input.",
    "uniq relies on Set, which keeps first occurrences in order; uniqBy tracks seen keys for objects.",
    "zip builds tuples up to the longest array (missing values are undefined), like lodash.",
    "partition pushes each item into one of two arrays in a single pass.",
    "Comments show the built-in Object.groupBy and Map.groupBy."
  ],
  blocks: {
    main: ["js", "groupBy, countBy, chunk, uniq, uniqBy, zip and partition"],
    intro: "Try uniq, uniqBy, zip and partition:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Small helpers, one pass each",
        src: "const uniq = (arr) => [...new Set(arr)];\nfunction uniqBy(arr, fn) { const seen = new Set(); return arr.filter((x) => { const k = fn(x); if (seen.has(k)) return false; seen.add(k); return true; }); }\nconst zip = (...arrs) => Array.from({ length: Math.max(0, ...arrs.map((a) => a.length)) }, (_, i) => arrs.map((a) => a[i]));\nconst partition = (arr, t) => arr.reduce(([p, f], x) => (t(x) ? [[...p, x], f] : [p, [...f, x]]), [[], []]);\nconsole.log(uniq([3, 1, 3, 2, 1]));\nconsole.log(uniqBy([{ id: 1 }, { id: 2 }, { id: 1 }], (u) => u.id).length);\nconsole.log(zip(['a', 'b'], [1, 2]));\nconsole.log(partition([1, 2, 3, 4, 5], (n) => n % 2 === 0));",
        out: "[ 3, 1, 2 ]\n2\n[ [ 'a', 1 ], [ 'b', 2 ] ]\n[ [ 2, 4 ], [ 1, 3, 5 ] ]",
        notes: [
          "In interviews, explain the loop and edge cases as you write."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "length", label: "Array length", min: 0, max: 20, value: 7 },
      { id: "size", label: "Chunk size", min: 0, max: 6, value: 3 }
    ],
    run: v => {
      if (v.size < 1) return "<b style='color:#f87171'>RangeError</b>: size must be a positive integer (otherwise the loop never advances).";
      const chunks = Math.ceil(v.length / v.size);
      const last = v.length % v.size || (v.length ? v.size : 0);
      return `<b>${chunks}</b> chunk(s); last chunk has ${last} item(s).`;
    }
  },
  exercises: [
    [
      "groupBy",
      "Group ['apple', 'avocado', 'banana'] by first letter.",
      "Key function: s => s[0].",
      "{ a: ['apple', 'avocado'], b: ['banana'] }."
    ],
    [
      "chunk edge case",
      "What should chunk([1, 2, 3], 0) do, and why?",
      "Think about the loop step.",
      "Throw a RangeError (or return []): a step of 0 would never advance and loop forever."
    ],
    [
      "uniq for objects",
      "Why does [...new Set(users)] not remove duplicate users with the same id?",
      "How does Set compare objects?",
      "Set compares object references, not contents. Use uniqBy(users, u => u.id)."
    ]
  ],
  myths: [
    ["You always need lodash for these.", "Many are one-liners or built-ins now (Object.groupBy, Set)."],
    ["Plain objects are always fine for grouping.", "Inherited keys and string coercion can surprise you; consider Map."],
    ["Set removes duplicate objects.", "Only identical references."],
    ["chunk size 0 is harmless.", "It can cause an infinite loop."],
    ["reduce is always clearer.", "A simple for...of loop is often more readable."]
  ],
  mistakes: [
    "Mutating the input array.",
    "No validation of chunk size.",
    "Using Set for object uniqueness.",
    "Plain objects with unsafe keys.",
    "Overusing reduce for readability."
  ],
  say: "Most of these helpers are a single pass that computes a key and does something with a bucket. groupBy loops once, computes the key with the callback, creates an array if missing and pushes; I use Object.create(null) so keys like constructor are safe, or a Map when keys aren't strings, and modern JavaScript has Object.groupBy and Map.groupBy built in. countBy increments instead of pushing. chunk validates that size is a positive integer, then slices in steps of size. uniq is a Set spread, keeping first occurrences in order; uniqBy tracks seen keys because Sets compare objects by reference. zip builds tuples by index up to the longest array, and partition pushes into pass or fail arrays. None of them mutate the input, and in production I'd use built-ins first and tree-shakeable imports for anything else.",
  follow: [
    "Close with: one pass, safe keys, validated inputs, built-ins first.",
    ["How would you implement keyBy?", "Like groupBy but storing a single item per key (the last or first), useful for lookups by id."],
    ["What does Object.groupBy return?", "A null-prototype object of arrays keyed by the callback's result."],
    ["How do you flatten arrays?", "array.flat(depth) or flatMap for map-then-flatten."],
    ["How do you test chunk?", "Check that joining chunks equals the original and every chunk except the last has exactly size items."]
  ],
  check: [
    ["How does groupBy work?", "One loop: compute a key per item, create its bucket if needed, push the item."],
    ["How do you remove duplicate primitives?", "[...new Set(array)]."]
  ],
  quiz: [
    ["What does chunk([1,2,3,4,5], 2) return?", "[[1,2],[3,4],[5]]."],
    ["Why might you return a Map from groupBy?", "For non-string keys and to avoid inherited-key issues."],
    ["Which built-in groups items?", "Object.groupBy (and Map.groupBy)."],
    ["How do you de-duplicate objects by id?", "uniqBy with a Set of seen ids."]
  ],
  keys: [
    "groupBy/countBy: one pass, buckets on demand.",
    "chunk: validate size, slice in steps.",
    "uniq: Set; uniqBy: Set of keys.",
    "zip, partition; prefer built-ins; never mutate."
  ],
  moreKeys: [
    "Object.create(null) or Map for safe keys.",
    "Readable loops over clever reduce."
  ],
  rule: "One pass, safe buckets, no surprises for the caller.",
  portal: {
    good: [
      "groupBy: one loop, (out[key] ??= []).push(item) with Object.create(null) or Map; countBy increments; Object.groupBy/Map.groupBy built in.",
      "chunk validates size and slices in steps; uniq = [...new Set]; uniqBy uses a Set of keys; zip by index; partition into two arrays."
    ],
    code: {
      lang: "js",
      tags: ["javascript", "utility functions", "arrays"],
      src: "const groups = Object.groupBy(orders, (o) => o.status);"
    }
  }
});
