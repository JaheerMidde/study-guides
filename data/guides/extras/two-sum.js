registerGuide("two-sum", {
  id: "two-sum",
  track: "extras",
  order: 1,
  level: "Easy",
  title: "Two Sum, and what a hash map buys you",
  concepts: ["algorithms", "hash map", "big o", "javascript", "arrays"],
  goal: "You will be able to solve Two Sum (find two numbers in an array that add up to a target) first with the simple nested-loop approach, then with a hash map in one pass, explain in plain words why the hash map turns O(n²) work into O(n), and handle edge cases like duplicates and no answer.",
  expects: "This is a warm-up algorithm question. Interviewers want to hear you start with the brute force, state its cost, then improve it with a Map by remembering what you have seen, and talk about time versus memory and edge cases. Clear reasoning matters more than speed.",
  ask: [
    "Given [2, 7, 11, 15] and target 9, return the indexes of the two numbers that sum to 9.",
    "What is the time complexity of checking every pair?",
    "How does a hash map make it O(n)?",
    "What if the same number appears twice, or there is no answer?"
  ],
  words: [
    ["Two Sum", "Find two different positions i and j in an array whose values add up to a target."],
    ["Brute force", "Trying every possible pair; simple but slow for big inputs."],
    ["Big O", "A way to describe how work grows with input size n, ignoring constants."],
    ["O(n²)", "Work grows with the square of n: 10× more items means about 100× more work."],
    ["O(n)", "Work grows in proportion to n: one pass through the array."],
    ["Hash map (Map)", "A structure that stores key → value pairs and finds a key in about constant time."],
    ["Complement", "The number you need to reach the target: target − current value."],
    ["One pass", "Going through the array once, checking and storing as you go."],
    ["Space complexity", "How much extra memory an algorithm uses; the Map version uses O(n)."],
    ["Trade-off", "Using more memory to save time, a very common pattern."],
    ["Two pointers", "An alternative for sorted arrays: one pointer at each end moving inward, O(n) time and O(1) extra space."],
    ["Edge case", "Unusual input such as duplicates, negatives, no solution or a very small array."]
  ],
  like: [
    "Finding a dance partner by height",
    "Brute force is asking every pair of people 'do your heights add up to 340 cm?'. The hash map way is keeping a guest book: each new arrival checks the book for someone of exactly the height they need, and if nobody is there, writes their own height in the book and waits.",
    [
      ["Brute force", "Checking every pair of people."],
      ["Complement", "The partner height each person needs."],
      ["Map", "The guest book you can search instantly."],
      ["One pass", "Each person arrives once, checks, and signs."]
    ]
  ],
  flow: [
    "1. Brute force: check every pair i < j (O(n²))",
    "2. Improve: for each number, the complement is target − num",
    "3. If the complement is already in the Map, return both indexes",
    "4. Otherwise store num → index and continue",
    "5. Return null (or an empty result) if no pair exists"
  ],
  who: ["brute force first", "complement", "Map lookup", "one pass", "edge cases"],
  read: "Brute force checks every pair, which is O(n²). Instead, walk the array once: for each value, look up target − value in a Map of values seen so far; if it is there, you have the pair, otherwise store the value with its index. That is O(n) time and O(n) extra memory.",
  explain: [
    "Start simple: for every index i, try every later index j and check whether nums[i] + nums[j] equals the target. It is correct and easy to explain, but it compares about n²/2 pairs. With 10 items that is 45 checks; with 100,000 items it is about 5 billion, far too slow. Saying this out loud shows the interviewer you understand cost before optimising.",
    "The key insight is that for each number you already know exactly which partner you need: the complement, target − num. The slow part of brute force is searching for that partner. A Map answers 'have I seen value x, and where?' in about constant time. So walk the array once: for each num at index i, compute the complement; if the Map has it, return [map.get(complement), i]; otherwise store map.set(num, i) and move on. Each element is looked at once, so the time is O(n), at the cost of O(n) memory for the Map.",
    "Check the edge cases. Checking the Map before storing the current number prevents using the same element twice (target 6 with [3] should not return [0, 0]), while still handling duplicates correctly ([3, 3] with target 6 returns [0, 1]). Negative numbers and zero work without changes. If no pair exists, return null or an empty array as agreed. If the array is already sorted, two pointers at both ends give O(n) time with O(1) extra space, a good follow-up answer."
  ],
  steps: [
    [
      "Say the brute force",
      "`for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (nums[i] + nums[j] === target) return [i, j];` Time O(n²), space O(1).",
      "A correct baseline and a cost to beat."
    ],
    [
      "Find the bottleneck",
      "The inner loop searches for one specific value, target − nums[i]. Searching is what a hash map is good at.",
      "Naming the bottleneck explains the optimisation."
    ],
    [
      "One-pass Map",
      "`const seen = new Map(); for (let i = 0; i < nums.length; i++) { const need = target - nums[i]; if (seen.has(need)) return [seen.get(need), i]; seen.set(nums[i], i); } return null;`",
      "Look up, then store: O(n) time, O(n) space."
    ],
    [
      "Walk through an example",
      "[2, 7, 11, 15], target 9: i=0, need 7, not seen, store 2→0. i=1, need 2, seen at 0 → return [0, 1].",
      "Tracing out loud catches mistakes."
    ],
    [
      "Edge cases",
      "Duplicates ([3, 3], 6 → [0, 1]), same element not reused ([3], 6 → null), negatives ([-1, 4, 5], 3 → [0, 1]), no answer → null.",
      "Lookup-before-store handles reuse correctly."
    ],
    [
      "Follow-ups",
      "Sorted input: two pointers. All pairs: collect instead of returning. Three Sum: sort, fix one number, two pointers for the rest (O(n²)).",
      "Show you can adapt the idea."
    ]
  ],
  detail: {
    gives: "A fast, correct solution plus a reusable idea: when you are repeatedly searching for something, a hash map often turns a nested loop into a single pass.",
    not: "Big O hides constants; for tiny arrays the brute force can be just as fast. The point is how the cost grows."
  },
  tables: [
    {
      at: 3,
      title: "Approaches compared",
      head: ["Approach", "Time", "Extra space", "Needs sorted input?"],
      rows: [
        ["Brute force (every pair)", "O(n²)", "O(1)", "No"],
        ["Hash map, one pass", "O(n)", "O(n)", "No"],
        ["Sort + two pointers", "O(n log n)", "O(1) to O(n)", "Sorts (loses original indexes unless tracked)"],
        ["Two pointers on already sorted input", "O(n)", "O(1)", "Yes"]
      ],
      note: "The hash map is the usual answer when original indexes are needed."
    }
  ],
  more: {
    3: {
      how: "Brute force versus hash map, with a count of the work each does:",
      lang: "js",
      code: "function bruteForce(nums, target) {\n  let checks = 0;\n  for (let i = 0; i < nums.length; i++)\n    for (let j = i + 1; j < nums.length; j++) {\n      checks++;\n      if (nums[i] + nums[j] === target) return { pair: [i, j], checks };\n    }\n  return { pair: null, checks };\n}\nfunction withMap(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return { pair: [seen.get(need), i], steps: i + 1 };\n    seen.set(nums[i], i);\n  }\n  return { pair: null, steps: nums.length };\n}\nconst nums = Array.from({ length: 1000 }, (_, i) => i);\nconsole.log(bruteForce(nums, 1997));\nconsole.log(withMap(nums, 1997));",
      out: "{ pair: [ 998, 999 ], checks: 499500 }\n{ pair: [ 998, 999 ], steps: 1000 }",
      see: "Half a million checks versus one thousand steps for the same answer."
    }
  },
  staff: [
    "Once you're comfortable with Two Sum, recognise the pattern elsewhere: 'have I seen X before?' questions (duplicates, anagrams, first unique character) all use a Map or Set.",
    "Talk about trade-offs in real systems: memory limits, streaming input (you may only see each item once), and whether input is sorted.",
    "Write a few tests before coding in interviews: the example, duplicates, no answer.",
    "Mention JavaScript specifics: Map keeps insertion order and allows any key type; plain objects coerce keys to strings."
  ],
  deeper: {
    titles: [
      "The 'seen before' pattern",
      "Trade-offs in real systems",
      "Tests first in interviews",
      "Map versus object in JavaScript"
    ],
    next: ["big-o-basics", "lodash-style-helpers", "map-filter-reduce-spec"]
  },
  practice: {
    title: "Solve it out loud",
    after: 2,
    points: [
      ["Brute force", "Say it and its O(n²) cost."],
      ["Optimise", "Complement + Map, one pass."],
      ["Test", "Duplicates, negatives, no answer."]
    ]
  },
  senior: {
    layers: {
      title: "Two Sum mistakes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Returns [0, 0] for [3] and 6", "Stored before looking up", "Look up first, then store"],
        ["Slow on big input", "Nested loops", "Map for complements"],
        ["Wrong index after sorting", "Two pointers on sorted copy without tracking indexes", "Keep original indexes or use the Map"],
        ["Keys collide unexpectedly", "Plain object with mixed key types", "Use Map"],
        ["Crash on no answer", "Assumes a pair exists", "Return null and handle it"]
      ],
      note: "Look up before you store."
    },
    groups: [
      [
        "Complexity",
        [
          ["Brute force", "O(n²) time, O(1) space."],
          ["Map", "O(n) time, O(n) space."]
        ]
      ]
    ],
    measure: [
      "Count operations on growing inputs to see O(n²) versus O(n)."
    ],
    code: {
      lang: "js",
      src: "const n = 100000;\nconsole.log('pairs to check:', (n * (n - 1)) / 2, '| map steps:', n);",
      see: "`pairs to check: 4999950000 | map steps: 100000`. Why the optimisation matters."
    },
    add: "A strong answer states the brute force and its cost, identifies searching as the bottleneck, uses a one-pass Map of value to index with look-up-before-store, analyses O(n) time and space, handles duplicates and no answer, and knows the two-pointer alternative for sorted input."
  },
  sources: [
    ["MDN: Map", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map"],
    ["LeetCode 1: Two Sum", "https://leetcode.com/problems/two-sum/"],
    ["Big-O Cheat Sheet", "https://www.bigocheatsheet.com/"]
  ],
  code: `// Brute force: O(n^2) time, O(1) space
export function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return null;
}

// Hash map, one pass: O(n) time, O(n) space
export function twoSum(nums, target) {
  const seen = new Map();                  // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];         // the complement
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);                  // store AFTER checking, so one element is never used twice
  }
  return null;                             // no pair
}

// Sorted input: two pointers, O(n) time, O(1) space
export function twoSumSorted(sorted, target) {
  let lo = 0, hi = sorted.length - 1;
  while (lo < hi) {
    const sum = sorted[lo] + sorted[hi];
    if (sum === target) return [lo, hi];
    if (sum < target) lo++; else hi--;
  }
  return null;
}`,
  walk: [
    "The brute force tries every pair i < j and returns the first match; simple, but quadratic.",
    "The Map version computes the complement for each number and checks whether it was seen before; if so, it returns both indexes.",
    "Storing the current number after checking prevents pairing an element with itself, while duplicates still work.",
    "The two-pointer version works only on sorted input, moving the left pointer up when the sum is too small and the right pointer down when too big."
  ],
  blocks: {
    main: ["js", "Brute force, one-pass Map, and two pointers"],
    intro: "Run the Map solution on the edge cases:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Edge cases",
        src: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));\nconsole.log(twoSum([3, 3], 6));\nconsole.log(twoSum([3], 6));\nconsole.log(twoSum([-1, 4, 5], 3));",
        out: "[ 0, 1 ]\n[ 0, 1 ]\nnull\n[ 0, 1 ]",
        notes: [
          "Duplicates work and a single element is never reused."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "n", label: "Array size n (thousands)", min: 1, max: 100, value: 10 }
    ],
    run: v => {
      const n = v.n * 1000;
      const pairs = (n * (n - 1)) / 2;
      return `Brute force: up to <b style='color:#f87171'>${pairs.toLocaleString('en-US')}</b> checks · Map: <b style='color:#4ade80'>${n.toLocaleString('en-US')}</b> steps.`;
    }
  },
  exercises: [
    [
      "Trace it",
      "Trace the Map solution for [3, 2, 4] with target 6.",
      "Look up, then store.",
      "i=0: need 3, not seen, store 3→0. i=1: need 4, not seen, store 2→1. i=2: need 2, seen at 1 → [1, 2]."
    ],
    [
      "Same element twice",
      "Why must you check the Map before storing the current number?",
      "Target 6, nums [3].",
      "If you stored first, 3 would find itself and return [0, 0]. Checking first ensures two different indexes."
    ],
    [
      "Sorted input",
      "The array is sorted and memory is tight. Which approach?",
      "Two pointers.",
      "Two pointers from both ends: O(n) time and O(1) extra space."
    ]
  ],
  myths: [
    ["The optimal solution is always to sort first.", "Sorting costs O(n log n) and loses original indexes; the Map is O(n)."],
    ["Hash maps are free.", "They cost O(n) extra memory."],
    ["Brute force is wrong.", "It is correct; it is just slow for large inputs. Say it first."],
    ["Objects and Maps are the same for this.", "Maps handle any key type and avoid prototype keys."],
    ["Duplicates break the Map approach.", "Look-up-before-store handles them."]
  ],
  mistakes: [
    "Storing before looking up.",
    "Jumping to code without explaining the brute force.",
    "Forgetting the no-answer case.",
    "Using sorted two pointers when original indexes are required.",
    "Not stating time and space complexity."
  ],
  say: "I'd start with the brute force: check every pair i less than j, which is correct but O(n squared), about half a billion checks for 30,000 items. The bottleneck is searching for the partner, and I already know exactly which value I need: the complement, target minus the current number. A Map answers 'have I seen this value and where' in constant time on average, so I walk the array once: compute the complement, return both indexes if it's in the Map, otherwise store the current value with its index. Looking up before storing stops an element pairing with itself while still handling duplicates. That's O(n) time and O(n) extra space, a classic time-for-memory trade. If no pair exists I return null, and if the input were already sorted I'd use two pointers for O(1) extra space.",
  follow: [
    "Close with: brute force first, then remember what you've seen.",
    ["How would you return all pairs?", "Collect pairs instead of returning, and decide how to handle duplicates (for example count occurrences)."],
    ["How does Three Sum work?", "Sort, fix one number, and use two pointers on the rest: O(n²)."],
    ["What if the input is a stream?", "The one-pass Map works naturally on streams, since it only looks backwards."],
    ["Why Map over an object?", "Maps accept any key type, keep insertion order and have no inherited keys."]
  ],
  check: [
    ["What is the complement?", "target − the current number."],
    ["What are the time and space costs of the Map solution?", "O(n) time and O(n) space."]
  ],
  quiz: [
    ["What is the brute force's time complexity?", "O(n²)."],
    ["Why look up before storing?", "So an element is never paired with itself."],
    ["Which approach suits sorted input with little memory?", "Two pointers."],
    ["What should be returned when no pair exists?", "null (or an agreed empty result)."]
  ],
  keys: [
    "Brute force: every pair, O(n²).",
    "Complement = target − num; Map of value → index.",
    "Look up first, then store: O(n) time, O(n) space.",
    "Sorted input: two pointers, O(1) space."
  ],
  moreKeys: [
    "Test duplicates, negatives and no answer.",
    "The 'seen before' pattern recurs everywhere."
  ],
  rule: "Remember what you've seen, and ask the map for what you need.",
  portal: {
    good: [
      "Brute force O(n²); one-pass Map: need = target − num; if seen.has(need) return [seen.get(need), i]; else seen.set(num, i).",
      "O(n) time / O(n) space; look up before storing; return null if none; two pointers for sorted input."
    ],
    code: {
      lang: "js",
      tags: ["algorithms", "hash map", "javascript"],
      src: "const seen = new Map();\nfor (let i = 0; i < nums.length; i++) {\n  const need = target - nums[i];\n  if (seen.has(need)) return [seen.get(need), i];\n  seen.set(nums[i], i);\n}"
    }
  }
});
