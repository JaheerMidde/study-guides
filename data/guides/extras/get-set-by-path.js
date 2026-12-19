registerGuide("get-set-by-path", {
  id: "get-set-by-path",
  track: "extras",
  order: 4,
  level: "Medium",
  title: "get and set by path: lodash-style access with arrays and defaults",
  concepts: ["javascript", "objects", "parsing", "immutability", "utility functions"],
  goal: "You will be able to implement get(obj, path, default) and set(obj, path, value) that work with paths like 'user.addresses[0].city' or ['user', 'addresses', 0, 'city'], return a default for missing values, create missing objects or arrays when setting, offer an immutable version, and guard against prototype pollution.",
  expects: "Interviewers test parsing (dots and brackets), safe traversal (null and undefined), the difference between undefined values and missing paths, creating arrays for numeric keys, immutability for state updates, and security awareness (__proto__).",
  ask: [
    "Implement get(obj, 'a.b[0].c', defaultValue).",
    "Implement set(obj, 'a.b[0].c', value), creating missing parts.",
    "Should set mutate the object? How would you write an immutable version?",
    "What is prototype pollution and how do you prevent it here?"
  ],
  words: [
    ["Path", "A description of where a value lives inside nested data, as a string ('a.b[0].c') or an array (['a', 'b', 0, 'c'])."],
    ["Tokenise", "Split a path string into keys: 'a.b[0].c' → ['a', 'b', '0', 'c']."],
    ["Optional chaining", "obj?.a?.b stops at null or undefined instead of throwing; get is a dynamic version of this."],
    ["Default value", "Returned when the path leads to undefined."],
    ["Missing versus undefined", "A key can exist with the value undefined, or not exist at all; most get implementations treat both the same."],
    ["Creating containers", "When setting, missing parts are created: an array if the next key is a number, otherwise an object."],
    ["Mutation", "Changing the original object in place."],
    ["Immutable set", "Returning a new object with copies along the path, leaving the original untouched (needed for React state)."],
    ["Structural sharing", "Only objects on the changed path are copied; everything else is reused."],
    ["Prototype pollution", "An attack where setting '__proto__.isAdmin' changes Object.prototype for every object."],
    ["Own property", "A key on the object itself, checked with Object.hasOwn, not inherited."],
    ["Regular expression tokeniser", "A pattern like /[^.[\\]]+/g that extracts keys between dots and brackets."]
  ],
  like: [
    "Following directions in a building",
    "A path is directions: 'Building A, floor 2, room 0, desk c'. get follows the directions and, if a floor does not exist, says 'not found' (default) instead of falling down the stairs. set follows the directions and builds any missing floor or room on the way. The immutable version builds a new copy of only the corridors you walked through.",
    [
      ["Path tokens", "Each step of the directions."],
      ["get with default", "Saying 'not found' when a step is missing."],
      ["set creating containers", "Building missing floors and rooms."],
      ["Prototype pollution", "Directions that secretly rebuild the foundations of every building."]
    ]
  ],
  flow: [
    "1. Normalise the path into an array of keys",
    "2. get: walk keys; stop at null/undefined; return default if result is undefined",
    "3. set: walk keys, creating {} or [] when missing; assign at the end",
    "4. Immutable set: copy each level on the path",
    "5. Block __proto__, prototype and constructor keys"
  ],
  who: ["tokenise", "safe walk", "default", "create containers", "block __proto__"],
  read: "Turn the path into an array of keys, walk through the object stopping safely at null or undefined, and return the default if the result is undefined. For set, create an array when the next key is numeric and an object otherwise, assign the final key, and refuse dangerous keys like __proto__. For React state, use an immutable version that copies only the objects along the path.",
  explain: [
    "Start by normalising the path. Accept either an array of keys or a string. For strings, extract keys between dots and brackets: `'user.addresses[0].city'.match(/[^.[\\]]+/g)` gives ['user', 'addresses', '0', 'city']. (A full parser would also handle quoted keys like a[\"b.c\"], which you can mention as a follow-up.)",
    "get walks the keys: start with the object, and for each key, if the current value is null or undefined, stop and return the default; otherwise move to current[key]. At the end, return the default if the result is undefined, else the result. This is a dynamic version of optional chaining, which is useful when the path comes from configuration or user input.",
    "set walks all keys except the last. For each, if the next level does not exist (or is not an object), create one: an array if the following key looks like an array index, otherwise an object. Then assign the last key. Mutating set is fine for local objects, but React state must not be mutated, so an immutable set copies each object or array along the path (spread or slice) and returns a new root, sharing everything else. Finally, security: if keys come from user input, a path like '__proto__.isAdmin' would modify Object.prototype and affect every object in the app. Reject the keys '__proto__', 'prototype' and 'constructor'."
  ],
  steps: [
    [
      "Normalise paths",
      "`const toKeys = (path) => Array.isArray(path) ? path : String(path).match(/[^.[\\]]+/g) ?? [];`",
      "Both 'a.b[0]' and ['a', 'b', 0] work."
    ],
    [
      "get",
      "`function get(obj, path, def) { let cur = obj; for (const k of toKeys(path)) { if (cur == null) return def; cur = cur[k]; } return cur === undefined ? def : cur; }`",
      "== null catches both null and undefined."
    ],
    [
      "set (mutating)",
      "Walk to the second-to-last key: `if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = /^\\d+$/.test(next) ? [] : {};` then `cur[last] = value`.",
      "Numeric next keys create arrays."
    ],
    [
      "Immutable set",
      "Recursive: `function setIn(obj, [k, ...rest], value) { const base = obj ?? (/^\\d+$/.test(k) ? [] : {}); const copy = Array.isArray(base) ? base.slice() : { ...base }; copy[k] = rest.length ? setIn(base[k], rest, value) : value; return copy; }`",
      "Only the path is copied; React sees new references where it matters."
    ],
    [
      "Block dangerous keys",
      "`const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor']); if (keys.some(k => FORBIDDEN.has(k))) throw new Error('Unsafe path');`",
      "Prevents prototype pollution from user-controlled paths."
    ],
    [
      "Edge cases",
      "Empty path returns the object itself; get on primitives ('abc'.length works via get('abc', 'length')); set on a primitive root should throw or create a new object.",
      "Decide and document behaviour."
    ]
  ],
  detail: {
    gives: "Safe, flexible access to nested data from dynamic paths, reliable creation of missing structure, and immutable updates suitable for React and Redux state.",
    not: "For static paths in your own code, optional chaining and normal property access are clearer than get with strings."
  },
  tables: [
    {
      at: 2,
      title: "get examples",
      head: ["Call", "Result"],
      rows: [
        ["get(user, 'address.city')", "'Pune'"],
        ["get(user, 'orders[0].total')", "120"],
        ["get(user, 'orders[5].total', 0)", "0 (missing)"],
        ["get(null, 'a.b', 'none')", "'none'"],
        ["get(user, ['address', 'zip'], '—')", "'—' if zip is undefined"]
      ],
      note: "Return the default only for undefined, so null and 0 are preserved."
    },
    {
      at: 4,
      title: "Mutating versus immutable set",
      head: ["", "Mutating set", "Immutable setIn"],
      rows: [
        ["Original object", "Changed", "Unchanged"],
        ["Copies made", "None", "Each object on the path"],
        ["React/Redux state", "Unsafe", "Safe"],
        ["Performance", "Fastest", "Slightly more work, structural sharing"]
      ],
      note: "Libraries like Immer let you write mutating code that produces immutable results."
    }
  ],
  more: {
    4: {
      how: "get, immutable setIn and the unchanged original:",
      lang: "js",
      code: "const toKeys = (p) => (Array.isArray(p) ? p : String(p).match(/[^.[\\]]+/g) ?? []);\nfunction get(obj, path, def) {\n  let cur = obj;\n  for (const k of toKeys(path)) { if (cur == null) return def; cur = cur[k]; }\n  return cur === undefined ? def : cur;\n}\nfunction setIn(obj, keys, value) {\n  const [k, ...rest] = keys;\n  const base = obj ?? (/^\\d+$/.test(k) ? [] : {});\n  const copy = Array.isArray(base) ? base.slice() : { ...base };\n  copy[k] = rest.length ? setIn(base[k], rest, value) : value;\n  return copy;\n}\nconst user = { name: 'Ana', orders: [{ total: 120 }] };\nconst next = setIn(user, toKeys('orders[1].total'), 80);\nconsole.log(get(user, 'orders[0].total'), get(user, 'orders[1].total', 0), get(next, 'orders[1].total'));\nconsole.log('original unchanged:', user.orders.length, '| shared first order:', next.orders[0] === user.orders[0]);",
      out: "120 0 80\noriginal unchanged: 1 | shared first order: true",
      see: "The new object has the added order; the original is untouched and unchanged parts are shared."
    }
  },
  staff: [
    "Once you're comfortable with the helpers, prefer typed alternatives in TypeScript (template literal path types) or schema-based form libraries so paths are checked at compile time.",
    "Treat any user-controlled path as dangerous: validate against an allow-list of fields, not just a deny-list.",
    "Use Immer or structured updates for complex immutable state rather than many hand-written setIn calls.",
    "Benchmark hot paths: parsing the same string path repeatedly can be cached."
  ],
  deeper: {
    titles: [
      "Typed paths in TypeScript",
      "Allow-lists for user-controlled paths",
      "Immer for complex updates",
      "Caching parsed paths"
    ],
    next: ["lodash-style-helpers", "shallow-deep-copy", "optional-chaining-edge-cases"]
  },
  practice: {
    title: "Path cases",
    after: 2,
    points: [
      ["get", "Missing path returns default; 0 and null preserved."],
      ["set", "Creates arrays for numeric keys."],
      ["Security", "__proto__ rejected."]
    ]
  },
  senior: {
    layers: {
      title: "get/set pitfalls",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Crash on missing nested value", "No null check while walking", "Stop at null/undefined"],
        ["Default returned for 0 or null", "Using || instead of === undefined", "Default only for undefined"],
        ["Object created where an array was expected", "Not checking next key", "Create [] for numeric next keys"],
        ["React does not re-render", "Mutating set on state", "Immutable setIn"],
        ["Every object suddenly has isAdmin", "Prototype pollution via __proto__", "Reject dangerous keys"]
      ],
      note: "Walk safely, create smartly, never touch prototypes."
    },
    groups: [
      [
        "Tokenising",
        [
          ["Simple", "/[^.[\\]]+/g handles dots and brackets."],
          ["Full", "Handle quoted keys like a[\"b.c\"] with a small state-machine parser."]
        ]
      ]
    ],
    measure: [
      "Unit tests for missing paths, arrays, defaults and dangerous keys."
    ],
    code: {
      lang: "js",
      src: "const keys = 'a.b[0].c'.match(/[^.[\\]]+/g);\nconsole.log(keys);",
      see: "`[ 'a', 'b', '0', 'c' ]`. Dots and brackets become a list of keys."
    },
    add: "A strong answer normalises paths, walks safely with defaults only for undefined, creates arrays or objects when setting, offers an immutable version with structural sharing, and blocks prototype pollution."
  },
  sources: [
    ["Lodash: _.get and _.set", "https://lodash.com/docs/#get"],
    ["MDN: Optional chaining", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining"],
    ["OWASP: Prototype Pollution Prevention", "https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html"]
  ],
  code: `const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor']);

export function toKeys(path) {
  const keys = Array.isArray(path) ? path.map(String) : String(path).match(/[^.[\\]]+/g) ?? [];
  if (keys.some((k) => FORBIDDEN.has(k))) throw new Error(\`Unsafe path: \${path}\`);
  return keys;
}

export function get(obj, path, defaultValue) {
  let cur = obj;
  for (const key of toKeys(path)) {
    if (cur == null) return defaultValue;      // null or undefined: stop safely
    cur = cur[key];
  }
  return cur === undefined ? defaultValue : cur;
}

// Mutating set: creates missing containers
export function set(obj, path, value) {
  const keys = toKeys(path);
  let cur = obj;
  keys.forEach((key, i) => {
    if (i === keys.length - 1) { cur[key] = value; return; }
    const nextIsIndex = /^\\d+$/.test(keys[i + 1]);
    if (cur[key] == null || typeof cur[key] !== 'object') cur[key] = nextIsIndex ? [] : {};
    cur = cur[key];
  });
  return obj;
}

// Immutable set: copies only along the path (safe for React/Redux state)
export function setIn(obj, path, value) {
  const keys = toKeys(path);
  const step = (node, i) => {
    const key = keys[i];
    const base = node ?? (/^\\d+$/.test(key) ? [] : {});
    const copy = Array.isArray(base) ? base.slice() : { ...base };
    copy[key] = i === keys.length - 1 ? value : step(base[key], i + 1);
    return copy;
  };
  return keys.length ? step(obj, 0) : value;
}

// get(user, 'orders[0].total', 0)
// setState((s) => setIn(s, 'profile.address.city', 'Pune'))`,
  walk: [
    "`toKeys` accepts arrays or strings, extracts keys between dots and brackets, and rejects __proto__, prototype and constructor.",
    "`get` walks the keys, returning the default as soon as it meets null or undefined, and only uses the default when the final value is undefined.",
    "`set` creates an array when the next key is numeric and an object otherwise, then assigns the last key; it mutates and returns the object.",
    "`setIn` copies each container on the path and shares everything else, so the original is unchanged and React sees new references."
  ],
  blocks: {
    main: ["js", "get, mutating set, immutable setIn and prototype pollution guard"],
    intro: "Try get, setIn and the unchanged original:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Safe reads and immutable writes",
        src: "const toKeys = (p) => (Array.isArray(p) ? p : String(p).match(/[^.[\\]]+/g) ?? []);\nfunction get(obj, path, def) {\n  let cur = obj;\n  for (const k of toKeys(path)) { if (cur == null) return def; cur = cur[k]; }\n  return cur === undefined ? def : cur;\n}\nfunction setIn(obj, keys, value) {\n  const [k, ...rest] = keys;\n  const base = obj ?? (/^\\d+$/.test(k) ? [] : {});\n  const copy = Array.isArray(base) ? base.slice() : { ...base };\n  copy[k] = rest.length ? setIn(base[k], rest, value) : value;\n  return copy;\n}\nconst user = { name: 'Ana', orders: [{ total: 120 }] };\nconst next = setIn(user, toKeys('orders[1].total'), 80);\nconsole.log(get(user, 'orders[0].total'), get(user, 'orders[1].total', 0), get(next, 'orders[1].total'));\nconsole.log('original unchanged:', user.orders.length, '| shared first order:', next.orders[0] === user.orders[0]);",
        out: "120 0 80\noriginal unchanged: 1 | shared first order: true",
        notes: [
          "Structural sharing: only objects on the changed path are new."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "path", label: "Path (0 'address.city', 1 'orders[0].total', 2 'orders[3].total', 3 '__proto__.isAdmin')", min: 0, max: 3, value: 2 }
    ],
    run: v => [
      "get → <b>'Pune'</b>.",
      "get → <b>120</b>.",
      "get → <b>default (0)</b>: orders[3] does not exist.",
      "<b style='color:#f87171'>Rejected</b>: '__proto__' would pollute Object.prototype."
    ][v.path]
  },
  exercises: [
    [
      "Default handling",
      "get({ count: 0 }, 'count', 10) returns 10 in a teammate's version. Why?",
      "|| versus === undefined.",
      "They used `value || defaultValue`, which treats 0 as missing. Return the default only when the value is undefined."
    ],
    [
      "Array creation",
      "set({}, 'items[0].name', 'A') should produce what?",
      "Look at the key after 'items'.",
      "{ items: [{ name: 'A' }] }: the next key '0' is numeric, so items becomes an array."
    ],
    [
      "Security",
      "A settings API calls set(config, req.body.path, req.body.value). What is the risk?",
      "Think about '__proto__'.",
      "Prototype pollution: a path like '__proto__.isAdmin' changes every object. Reject dangerous keys and use an allow-list of paths."
    ]
  ],
  myths: [
    ["Optional chaining replaces get.", "It does for static paths; get handles dynamic, string-based paths."],
    ["Defaults should apply to any falsy value.", "Only to undefined, so 0, '' and null are preserved."],
    ["Mutating set is fine for React state.", "Use an immutable version."],
    ["Prototype pollution is theoretical.", "It has caused real vulnerabilities in popular libraries."],
    ["A simple split('.') is enough.", "Brackets and array indexes need proper tokenising."]
  ],
  mistakes: [
    "Using || for defaults.",
    "Crashing on null in the middle of a path.",
    "Always creating objects, never arrays.",
    "Mutating state.",
    "No protection against __proto__."
  ],
  say: "I normalise the path into an array of keys, accepting arrays or strings like 'user.addresses[0].city' tokenised with a regex that splits on dots and brackets. get walks the keys and returns the default as soon as it hits null or undefined, and uses the default only when the final value is undefined, so 0 and null survive. set walks to the last key, creating an array when the next key is numeric and an object otherwise, then assigns. Because React and Redux state must not be mutated, I'd also write setIn, which copies each container along the path and shares the rest, returning a new root. For security I reject __proto__, prototype and constructor keys to prevent prototype pollution, ideally using an allow-list when paths come from users.",
  follow: [
    "Close with: tokenise, walk safely, create smartly, copy the path, block prototypes.",
    ["How would you support quoted keys?", "Write a small parser that reads characters and handles [\"key.with.dots\"] segments."],
    ["How do typed paths work in TypeScript?", "Template literal types can generate valid path strings for an object type, checked at compile time."],
    ["What is Immer?", "A library that lets you write mutating code against a draft and produces an immutable result."],
    ["How would you implement unset?", "Walk to the parent and delete the last key (or filter for arrays), immutably if needed."]
  ],
  check: [
    ["When should get return the default?", "When the path leads to undefined (or a missing segment)."],
    ["What does set create for a numeric next key?", "An array."]
  ],
  quiz: [
    ["What does 'a.b[0].c' tokenise to?", "['a', 'b', '0', 'c']."],
    ["Which keys should be rejected?", "__proto__, prototype and constructor."],
    ["What does an immutable set copy?", "Each object or array along the path."],
    ["Why use == null while walking?", "It catches both null and undefined."]
  ],
  keys: [
    "Normalise paths; tokenise dots and brackets.",
    "get: stop at null/undefined; default only for undefined.",
    "set: create [] for numeric keys, {} otherwise.",
    "Immutable setIn for state; block prototype pollution."
  ],
  moreKeys: [
    "Allow-lists for user paths.",
    "Immer for complex updates."
  ],
  rule: "Follow the path carefully, build only what is missing, never touch the prototype.",
  portal: {
    good: [
      "Tokenise path (/[^.[\\]]+/g or array); get walks, stops at null/undefined, default only when result is undefined.",
      "set creates [] for numeric next keys else {}; immutable setIn copies along the path (structural sharing); reject __proto__/prototype/constructor."
    ],
    code: {
      lang: "js",
      tags: ["javascript", "objects", "utility functions"],
      src: "for (const k of keys) { if (cur == null) return def; cur = cur[k]; }\nreturn cur === undefined ? def : cur;"
    }
  }
});
