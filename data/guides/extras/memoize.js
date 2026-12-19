registerGuide("memoize", {
  id: "memoize",
  track: "extras",
  order: 3,
  level: "Easy",
  title: "memoize: cache keys, limits and when memoising backfires",
  concepts: ["javascript", "caching", "closures", "performance", "utility functions"],
  goal: "You will be able to write a memoize function that caches results of a pure function, choose a good cache key for one or many arguments, limit the cache size, handle async functions without caching failures, and explain when memoising wastes memory or returns wrong results.",
  expects: "Interviewers check understanding of closures (the cache lives inside), cache keys (JSON.stringify pitfalls, object identity, a custom resolver), memory growth and limits, promise caching and error eviction, and the rule that only pure functions should be memoised.",
  ask: [
    "Implement memoize(fn) for a single-argument function.",
    "How do you build a cache key for several arguments, including objects?",
    "What happens to memory if you memoise a function called with millions of different inputs?",
    "How would you memoise an async function safely?"
  ],
  words: [
    ["Memoisation", "Remembering a function's result for given inputs so the next call with the same inputs returns instantly."],
    ["Pure function", "Same inputs always give the same output, with no side effects. Only pure functions are safe to memoise."],
    ["Closure", "The returned function remembers the cache variable created inside memoize."],
    ["Cache key", "A value representing the inputs, used to look up results."],
    ["Resolver", "A function you pass to compute the key from arguments, for example (user) => user.id."],
    ["JSON.stringify key", "A quick key for plain data; slow for big objects, order-sensitive and fails on functions, cycles or Maps."],
    ["WeakMap", "A Map with object keys that does not prevent garbage collection; good for caching by object identity."],
    ["Cache limit", "A maximum size, evicting old entries (for example least recently used)."],
    ["TTL", "Time to live: entries expire after a duration."],
    ["Promise memoisation", "Caching the promise so concurrent calls share one request; delete it if it rejects."],
    ["Cache hit / miss", "Found in cache versus computed fresh."],
    ["useMemo / React.cache", "React tools that memoise per render or per request, with their own rules."]
  ],
  like: [
    "A cook's notebook of finished dishes",
    "When someone orders a dish you have made before with exactly the same ingredients, you look it up in your notebook instead of cooking again (cache hit). The notebook must have a page limit or it fills the kitchen (cache limit). And you never write down dishes that depend on the weather (impure functions).",
    [
      ["Cache", "The notebook."],
      ["Cache key", "The exact list of ingredients."],
      ["Limit / eviction", "Tearing out the oldest pages when full."],
      ["Impure function", "A dish that changes with the weather: never note it down."]
    ]
  ],
  flow: [
    "1. Create a cache (Map) inside memoize",
    "2. Return a function that computes a key from the arguments",
    "3. On hit return the cached value; on miss compute, store, return",
    "4. Limit size (LRU) or add TTL to control memory",
    "5. For async: cache the promise, evict it on rejection"
  ],
  who: ["closure cache", "good keys", "hit or compute", "limit memory", "async care"],
  read: "memoize returns a wrapper that keeps a Map in a closure: compute a key from the arguments (by default the first argument, or a resolver you provide), return the cached result on a hit, otherwise compute and store it. Only memoise pure functions, limit the cache size, and for async functions cache the promise but delete it if it fails.",
  explain: [
    "memoize takes a function and returns a new function that remembers results. Inside memoize, create a `Map`. The returned function computes a key from its arguments, checks `cache.has(key)`, and either returns the stored value or calls the original function, stores the result, and returns it. Because the returned function closes over the Map, the cache survives between calls but is private to that memoised function.",
    "The cache key is the subtle part. For one primitive argument, use it directly. For several arguments, lodash's default uses only the first argument, which surprises people; a resolver function such as `(a, b) => `${a}|${b}`` makes the key explicit. JSON.stringify works for small plain data but is slow on large objects, depends on property order, and breaks on functions, Maps and cycles. Objects can be cached by identity with a WeakMap, which also lets them be garbage-collected.",
    "Memoising is not free. Every distinct input adds an entry, so a function called with many different values can grow memory without limit: add a maximum size with least-recently-used eviction, or a time to live. Memoising an impure function (one that reads the current time, random numbers or mutable global state) returns stale or wrong results. For async functions, caching the promise is useful because concurrent callers share one request, but if the promise rejects you must delete it from the cache, otherwise the failure is cached forever."
  ],
  steps: [
    [
      "Basic memoize",
      "`function memoize(fn) { const cache = new Map(); return function (arg) { if (cache.has(arg)) return cache.get(arg); const result = fn.call(this, arg); cache.set(arg, result); return result; }; }`",
      "has() before get() correctly handles cached undefined results."
    ],
    [
      "Multiple arguments",
      "Accept a resolver: `memoize(fn, (...args) => args.join('|'))`, defaulting to the first argument. Document it.",
      "Explicit keys avoid surprising collisions."
    ],
    [
      "Object arguments",
      "Use a WeakMap when keying by object identity: the cache entry disappears when the object is garbage-collected.",
      "Safer for memory than strings of large objects."
    ],
    [
      "Limit size",
      "With a Map, delete and re-set on hit to mark as recently used; when size exceeds max, delete `cache.keys().next().value` (the oldest).",
      "A simple LRU keeps memory bounded."
    ],
    [
      "Async functions",
      "Store the promise; attach `.catch(() => cache.delete(key))` so failures are retried next time.",
      "Concurrent calls share one request; failures are not cached."
    ],
    [
      "Decide whether to memoise",
      "Memoise expensive, pure, frequently repeated calls. Skip cheap functions, impure functions and inputs that rarely repeat.",
      "Measure: hit rate and memory tell you if it helps."
    ]
  ],
  detail: {
    gives: "Faster repeated computations and shared requests, with bounded memory and correct behaviour for errors.",
    not: "Memoisation is not a general performance fix; it trades memory for speed and only helps when the same inputs repeat."
  },
  tables: [
    {
      at: 2,
      title: "Choosing a cache key",
      head: ["Arguments", "Key strategy", "Watch out for"],
      rows: [
        ["One primitive", "The value itself", "Nothing"],
        ["Several primitives", "Resolver: args.join('|')", "Separator collisions; choose carefully"],
        ["Plain small objects", "JSON.stringify", "Property order, speed, unsupported types"],
        ["Objects by identity", "WeakMap", "Equal but different objects miss"],
        ["Default lodash memoize", "First argument only", "Other arguments ignored"]
      ],
      note: "Make the key strategy explicit in code reviews."
    }
  ],
  more: {
    3: {
      how: "Memoize with a resolver and a size limit, counting real calls:",
      lang: "js",
      code: "function memoize(fn, { resolver = (a) => a, max = Infinity } = {}) {\n  const cache = new Map();\n  return (...args) => {\n    const key = resolver(...args);\n    if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }\n    const v = fn(...args);\n    cache.set(key, v);\n    if (cache.size > max) cache.delete(cache.keys().next().value);\n    return v;\n  };\n}\nlet calls = 0;\nconst slowAdd = (a, b) => { calls++; return a + b; };\nconst add = memoize(slowAdd, { resolver: (a, b) => a + '|' + b, max: 2 });\nadd(1, 2); add(1, 2); add(2, 3); add(3, 4); add(1, 2);\nconsole.log('real calls:', calls);",
      out: "real calls: 4",
      see: "The second add(1, 2) is a hit; with max 2, (1, 2) is evicted before the last call, so it is computed again."
    }
  },
  staff: [
    "Once you're comfortable with the basics, track hit rate and cache size in production for memoised hot paths; low hit rates mean wasted memory.",
    "In React, prefer the right tool: useMemo per component render, React.cache per server request, and the React Compiler for automatic memoisation.",
    "For server data, use a real cache (TanStack Query, HTTP caching, Redis) with invalidation rather than a homemade memoize.",
    "Beware of memoising functions that close over changing configuration; include those values in the key."
  ],
  deeper: {
    titles: [
      "Measuring hit rate and size",
      "React's memoisation tools",
      "Real caches for server data",
      "Hidden inputs that belong in the key"
    ],
    next: ["lru-cache", "closures", "memo-usememo-usecallback"]
  },
  practice: {
    title: "Memoize checklist",
    after: 3,
    points: [
      ["Key", "Explicit resolver for multiple arguments."],
      ["Memory", "Max size or TTL."],
      ["Async", "Cache promise, evict on rejection."]
    ]
  },
  senior: {
    layers: {
      title: "Memoisation problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Wrong results for different arguments", "Key uses only the first argument", "Resolver including all relevant arguments"],
        ["Memory keeps growing", "Unbounded cache with many inputs", "LRU limit or TTL"],
        ["Stale results", "Memoising an impure function", "Only memoise pure functions"],
        ["Errors stick forever", "Rejected promise cached", "Delete on rejection"],
        ["Cached undefined recomputed every time", "Checking get() instead of has()", "Use has()"]
      ],
      note: "Pure function, explicit key, bounded cache."
    },
    groups: [
      [
        "When not to memoise",
        [
          ["Cheap work", "Lookup cost may exceed computing."],
          ["Rarely repeated inputs", "Memory without benefit."]
        ]
      ]
    ],
    measure: [
      "Hit rate, cache size and time saved on hot paths."
    ],
    code: {
      lang: "js",
      src: "const a = JSON.stringify({ x: 1, y: 2 });\nconst b = JSON.stringify({ y: 2, x: 1 });\nconsole.log('same key?', a === b);",
      see: "`same key? false`. Equal objects with different property order produce different JSON keys."
    },
    add: "A strong answer writes a closure-based memoize with has/get, defines keys explicitly with a resolver or WeakMap, bounds memory with LRU or TTL, memoises only pure functions, and caches promises with eviction on failure."
  },
  sources: [
    ["Lodash: _.memoize", "https://lodash.com/docs/#memoize"],
    ["MDN: WeakMap", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap"],
    ["React Docs: cache", "https://react.dev/reference/react/cache"]
  ],
  code: `export function memoize(fn, { resolver = (first) => first, max = Infinity } = {}) {
  const cache = new Map();
  function memoized(...args) {
    const key = resolver(...args);
    if (cache.has(key)) {                    // has(), so cached undefined still counts
      const value = cache.get(key);
      cache.delete(key); cache.set(key, value); // mark as recently used
      return value;
    }
    const value = fn.apply(this, args);
    cache.set(key, value);
    if (cache.size > max) cache.delete(cache.keys().next().value); // evict oldest
    return value;
  }
  memoized.cache = cache;                    // handy for tests and clearing
  return memoized;
}

// Async: share in-flight requests, never cache failures
export function memoizeAsync(fn, resolver = (first) => first) {
  const cache = new Map();
  return (...args) => {
    const key = resolver(...args);
    if (cache.has(key)) return cache.get(key);
    const promise = fn(...args).catch((err) => { cache.delete(key); throw err; });
    cache.set(key, promise);
    return promise;
  };
}

// By object identity, without leaking memory
export function memoizeByObject(fn) {
  const cache = new WeakMap();
  return (obj) => {
    if (!cache.has(obj)) cache.set(obj, fn(obj));
    return cache.get(obj);
  };
}

// const price = memoize(computePrice, { resolver: (sku, qty) => \`\${sku}|\${qty}\`, max: 500 });`,
  walk: [
    "`memoize` keeps a Map in its closure, computes a key with a resolver (first argument by default), and returns cached values using has() so undefined results are cached too.",
    "On a hit it re-inserts the entry to mark it as recently used; on a miss it computes, stores and evicts the oldest entry when over the limit.",
    "`memoizeAsync` caches promises so concurrent callers share one request, and deletes the entry if the promise rejects.",
    "`memoizeByObject` uses a WeakMap keyed by object identity, so entries disappear when objects are no longer used."
  ],
  blocks: {
    main: ["js", "memoize with resolver and LRU limit, async memoize, WeakMap memoize"],
    intro: "See hits, a resolver and eviction:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Counting real calls",
        src: "function memoize(fn, { resolver = (a) => a, max = Infinity } = {}) {\n  const cache = new Map();\n  return (...args) => {\n    const key = resolver(...args);\n    if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }\n    const v = fn(...args);\n    cache.set(key, v);\n    if (cache.size > max) cache.delete(cache.keys().next().value);\n    return v;\n  };\n}\nlet calls = 0;\nconst slowAdd = (a, b) => { calls++; return a + b; };\nconst add = memoize(slowAdd, { resolver: (a, b) => a + '|' + b, max: 2 });\nadd(1, 2); add(1, 2); add(2, 3); add(3, 4); add(1, 2);\nconsole.log('real calls:', calls);",
        out: "real calls: 4",
        notes: [
          "Without the resolver, add(1, 2) and add(1, 3) would share the key 1 and return the wrong result."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "distinct", label: "Distinct inputs per minute (thousands)", min: 1, max: 1000, value: 200 },
      { id: "max", label: "Cache limit (0 = unlimited, else thousands)", min: 0, max: 100, value: 0 }
    ],
    run: v => {
      const entries = v.max ? Math.min(v.max, v.distinct) : v.distinct * 60;
      return v.max
        ? `<b style='color:#4ade80'>Cache stays at ~${entries}k entries</b> (oldest evicted).`
        : `<b style='color:#f87171'>~${entries}k entries after an hour</b>; memory keeps growing.`;
    }
  },
  exercises: [
    [
      "Wrong results",
      "memoize(fn) is used for fn(a, b), and fn(1, 2) and fn(1, 3) return the same value. Why?",
      "What is the default key?",
      "The key is only the first argument. Provide a resolver like (a, b) => a + '|' + b."
    ],
    [
      "Async failures",
      "A memoised fetchUser keeps returning the same network error. Fix?",
      "What is cached?",
      "The rejected promise is cached. Delete the entry when the promise rejects."
    ],
    [
      "Should you memoise?",
      "A function returns `new Date().getHours() < 12 ? 'Good morning' : 'Good afternoon'`. Memoise it?",
      "Is it pure?",
      "No; it depends on the current time, so a cached value would become wrong."
    ]
  ],
  myths: [
    ["Memoising always speeds things up.", "Only for expensive, pure, repeated calls; otherwise it wastes memory."],
    ["JSON.stringify is a perfect key.", "It is slow for large data, order-sensitive and fails on some types."],
    ["Caching promises caches only successes.", "Rejected promises are cached too unless you evict them."],
    ["lodash memoize keys all arguments.", "By default it keys only the first argument."],
    ["Unbounded caches are fine.", "They can grow until memory runs out."]
  ],
  mistakes: [
    "Implicit first-argument keys.",
    "No size limit.",
    "Memoising impure functions.",
    "Caching rejected promises.",
    "Using get() truthiness instead of has()."
  ],
  say: "memoize returns a wrapper that keeps a Map in its closure. It computes a key from the arguments, the first argument by default or a resolver I pass for multiple arguments, returns the cached value if the key exists, checking with has so cached undefined counts, otherwise calls the function, stores and returns the result. Keys need care: JSON.stringify is slow and order-sensitive, and a WeakMap caches by object identity without leaking memory. Every distinct input adds an entry, so I bound the cache with LRU eviction or a TTL. Only pure functions are safe to memoise. For async functions I cache the promise so concurrent callers share one request, but delete it on rejection so errors aren't cached forever. And I measure hit rate before assuming it helps.",
  follow: [
    "Close with: pure function, explicit key, bounded cache, evict failures.",
    ["How does React.cache differ?", "It memoises per server request, so data does not leak between requests."],
    ["How do you clear a memoised function's cache?", "Expose the cache (memoized.cache.clear()) or a reset method."],
    ["What about this binding?", "Use fn.apply(this, args) inside a regular function so methods still work."],
    ["When is WeakMap not enough?", "When equal-but-different objects should share results; then you need a value-based key."]
  ],
  check: [
    ["Which functions are safe to memoise?", "Pure functions."],
    ["Why limit the cache size?", "To stop memory growing without bound for many distinct inputs."]
  ],
  quiz: [
    ["Why use has() rather than checking get()?", "So cached falsy values like undefined or 0 are still treated as hits."],
    ["What key does lodash memoize use by default?", "The first argument."],
    ["What should happen when a memoised promise rejects?", "Remove it from the cache."],
    ["Which structure caches by object identity without leaks?", "WeakMap."]
  ],
  keys: [
    "Closure-held Map; has/get/set.",
    "Explicit keys: resolver or WeakMap.",
    "Bound memory with LRU or TTL.",
    "Pure functions only; async: cache promise, evict on failure."
  ],
  moreKeys: [
    "Measure hit rate.",
    "Use React's own tools in React code."
  ],
  rule: "Remember only what never changes, and not too much of it.",
  portal: {
    good: [
      "Closure Map: key = resolver(...args) (default first arg); has → get, else compute, set; only pure functions.",
      "Bound with LRU (delete+set on hit, evict keys().next()) or TTL; WeakMap for object identity; async: cache promise, delete on rejection."
    ],
    code: {
      lang: "js",
      tags: ["javascript", "caching", "closures"],
      src: "const cache = new Map();\nreturn (...args) => { const k = resolver(...args); if (cache.has(k)) return cache.get(k); const v = fn(...args); cache.set(k, v); return v; };"
    }
  }
});
