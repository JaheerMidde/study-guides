registerGuide("lru-cache", {
  id: "lru-cache",
  track: "extras",
  order: 5,
  level: "Medium",
  title: "LRU cache: a Map-based and a linked-list version",
  concepts: ["algorithms", "data-structures", "caching", "javascript"],
  goal: "You will be able to implement an **O(1) LRU (Least Recently Used) Cache** two ways — **concise JS `Map` insertion-order version** and the **classic Doubly Linked List + Hash Map version** (with dummy head/tail sentinels!) — handling **`get(key)`**, **`put(key, val)`**, **updating an existing key**, **`capacity <= 0`**, **`undefined` values**, and optional **TTL expiry**!",
  expects: "One of the most famous Medium algorithm + frontend utility questions (LeetCode 146). Interviewers LOVE candidates who show **both**: the **15-line JS `Map` solution** (explaining why JS `Map` guarantees insertion order in `O(1)`!) AND the **language-agnostic Doubly Linked List + Map** (showing dummy sentinel nodes so `add`/`remove` have zero `null` edge cases!).",
  ask: [
    "Implement an LRU Cache with `O(1)` `get(key)` and `put(key, value)`.",
    "How does JavaScript's built-in `Map` make an `O(1)` LRU cache possible without a linked list?",
    "Walk through the **Doubly Linked List + Hash Map** version (why dummy `head`/`tail` sentinels?).",
    "What edge cases trip people up (`put` on existing key, `undefined` values, `capacity = 0`, TTL)?"
  ],
  words: [
    ["LRU (Least Recently Used)", "Eviction policy that discards whichever cached item was **accessed longest ago** when the cache hits `capacity`."],
    ["`O(1)` time complexity", "Both `get` and `put` run in constant time regardless of whether capacity is `10` or `1,000,000`!"],
    ["JS `Map` insertion order", "ES2015 guarantees `Map` iterates keys strictly in **insertion order** — `map.keys().next().value` is always the **oldest** key in `O(1)`!"],
    ["Doubly linked list (DLL)", "Chain of `{ key, value, prev, next }` nodes allowing **`O(1)` remove from middle** and **`O(1)` insert at head/tail**."],
    ["Dummy sentinel nodes", "Permanent empty `head` and `tail` boundary nodes so `remove(node)` and `insert(node)` **never need `if (!head)` or `if (!tail)` checks**!"],
    ["Recency refresh", "On every `get(key)` **or** `put(existingKey)`, move that node to the **most-recently-used** end!"],
    ["`has()` vs `get() !== undefined`", "Check `map.has(key)` so storing **`undefined`**, `0`, `false`, or `''` as a cached value counts as a real hit!"],
    ["Storing `key` on DLL node", "Why each linked-list node holds *both* `key` AND `value`: when evicting `head.next`, you need `node.key` to call `map.delete(node.key)` in `O(1)`!"],
    ["`capacity <= 0` edge case", "Guard `if (this.capacity <= 0) return;` inside `put()` — otherwise you insert then accidentally crash or retain 1 item!"],
    ["TTL (Time To Live)", "Optional expiration timestamp (`expiresAt = Date.now() + ttlMs`) checked lazily on `get()` (plus optional periodic sweep)."],
    ["LFU vs LRU", "**LRU** evicts oldest *access time*; **LFU** (Least Frequently Used) evicts lowest *access count* (harder, needs frequency buckets!)."],
    ["Array-based `indexOf` trap", "Tracking recency in a plain JS Array with `indexOf` + `splice` silently turns `get`/`put` into **`O(N)`** — fails large interview inputs!"]
  ],
  like: [
    "A narrow bookshelf holding only 3 books at a time",
    "This makes both `Map` and Doubly Linked List click forever!",
    [
      ["Reading a book (`get`)", "Pull it out from the middle and put it on the **rightmost (newest)** slot!"],
      ["Adding a 4th book (`put` when full)", "Push the **leftmost (oldest/dustiest)** book off the shelf to make room on the right!"],
      ["Dummy sentinels (`head` / `tail`)", "Permanent wooden bookends on both sides — so pulling a book out never knocks over an empty end!"]
    ]
  ],
  flow: [
    "`get(key)`: missing (`!map.has(key)`)? return `undefined` (`-1` on LeetCode)",
    "Hit -> **move entry to MRU (newest)** end, return `value`",
    "`put(key, val)`: if `capacity <= 0` -> return immediately",
    "Existing key? Update `val` & **move to MRU** (size unchanged!)",
    "New key & at `capacity`? **Evict LRU (`head.next`)** from BOTH list & `map`, then insert new MRU!"
  ],
  who: ["`O(1)` get/put", "`Map` order trick", "DLL + sentinels", "store `key` on node", "`has()` for `undefined`"],
  read: "Combine **hash lookup (`Map`)** with **ordered recency** (`Map` insertion order in JS, or **DLL with dummy sentinels** anywhere) — always store **`key` on DLL nodes** and guard **`has()` + `capacity <= 0`**!",
  explain: [
    "An **LRU cache** keeps memory bounded by evicting whichever item hasn't been used for the longest time — powering memoized helpers, API response caches, image thumbnail caches, and OS page tables. Naive arrays (`push`/`splice`) run in `O(N)`; achieving true **`O(1)`** requires **two capabilities at once**: instant lookup by key (`Map`) **AND** instant reorder/evict by recency.",
    "In **JavaScript**, ES2015 **`Map`** gives you both built in! Because `Map` preserves **exact insertion order**, deleting and re-setting a key moves it to the **newest (MRU)** end in `O(1)`, and `this.map.keys().next().value` reads the **oldest (LRU)** key in `O(1)`!",
    "Interviewers often follow up with *'now write it **without** relying on `Map`'s insertion order!'* — that's the **classic Doubly Linked List + Hash Map**. Put two dummy sentinel nodes (`head` = oldest side, `tail` = newest side), store `{ key, value, prev, next }` inside each node (**storing `key`** is critical so evicting `head.next` can delete from `map` in `O(1)`!), and wire tiny 3-line `_remove(node)` and `_append(node)` helpers with **zero null checks**!"
  ],
  steps: [
    [
      "Build the 18-line JS `Map` LRU first",
      "On `get(key)`: if `!this.map.has(key)` return `undefined`; read `val`, **`delete(key)` then `set(key, val)`** to move it to the back (MRU), return `val`.",
      "On `put(key, val)`: if `this.map.has(key)` delete first (so size stays accurate!), `set(key, val)`, and if `size > capacity`, delete **`this.map.keys().next().value`**!"
    ],
    [
      "Know the `put(existingKey)` subtle trap",
      "If cache capacity is `2` (`{ a, b }`) and you call `put('a', 99)`: you **must refresh `'a'` to MRU** and **must NOT evict `'b'`**! Deleting `'a'` first (before checking `size > capacity`) nails both automatically.",
      "Updating an item doesn't make the cache bigger, so nothing should be removed."
    ],
    [
      "Design the Doubly Linked List + Hash Map (language-agnostic)",
      "Create dummy sentinels `this.head` (`LRU` side) ↔ `this.tail` (`MRU` side). Map stores **`key → node`**. Each node stores **`{ key, value, prev, next }`**.",
      "Without dummy sentinels, you drown in `if (node === head)` / `if (size === 1)` edge-case bugs!"
    ],
    [
      "Write the two tiny `O(1)` pointer helpers",
      "`_remove(node)`: `node.prev.next = node.next; node.next.prev = node.prev;`. `_insertBeforeTail(node)`: wire 4 pointers between `tail.prev` and `tail`.",
      "Every `get`, `put`, and eviction simply composes those two 2-line helpers!"
    ],
    [
      "Watch all 4 classic interview edge cases",
      "1. **`capacity <= 0`**: return early in `put`. 2. **Cached `undefined` / `0` / `false`**: check **`map.has(key)`**, never `if (map.get(key))`! 3. **`key` missing from DLL node**: needed for `map.delete(lru.key)` on eviction! 4. **Optional TTL**: store `expiresAt` and lazily evict expired entries on `get()`.",
      "Interviewers test exactly these, because the simple version passes all the easy examples."
    ],
    [
      "Compare LRU vs `memoize` vs WeakMap vs LFU",
      "LRU bounds memory by *recency*; `WeakMap` auto-evicts unreachable *object* keys via GC (no numeric capacity); **LFU** evicts *least frequently* accessed keys (requires frequency-bucket DLLs).",
      "It shows that you choose a cache by how the data is used, not by habit."
    ]
  ],
  detail: {
    gives: "Guaranteed `O(1)` `get` & `put`, strictly bounded memory, and both idiomatic JS (`Map`) and language-agnostic (DLL + `Map`) mastery.",
    not: "LRU eviction does **not** guarantee fresh server data — add a **TTL** (or explicit invalidation) whenever cached values can go stale!"
  },
  tables: [
    {
      at: 3,
      title: "3 LRU cache implementations compared",
      head: ["Approach", "`get` / `put`", "Code size", "Interview note"],
      rows: [
        ["Array (`indexOf` + `splice`)", "`O(N)` (slow!)", "~15 lines", "**Avoid** — fails scale follow-up"],
        ["**JS `Map` insertion order**", "**`O(1)`**", "**~18 lines**", "Cleanest idiomatic JS!"],
        ["**DLL + `Map` (sentinels)**", "**`O(1)`**", "~40 lines", "**Classic LeetCode 146** (works in any language!)"]
      ],
      note: "Show the JS `Map` version **and** mention/implement the DLL + sentinels version — covers 100% of interviewer preferences!"
    }
  ],
  more: {
    1: {
      how: "Verify exact eviction order (capacity = 2) on `get`, update `put`, and overflow `put`:",
      lang: "js",
      code: "class MapLRU {\n  constructor(cap) { this.cap = cap; this.map = new Map(); }\n  get(k) {\n    if (!this.map.has(k)) return undefined;\n    const v = this.map.get(k); this.map.delete(k); this.map.set(k, v); return v;\n  }\n  put(k, v) {\n    if (this.cap <= 0) return;\n    if (this.map.has(k)) this.map.delete(k);\n    this.map.set(k, v);\n    if (this.map.size > this.cap) this.map.delete(this.map.keys().next().value);\n  }\n}\nconst c = new MapLRU(2);\nc.put('a', 1); c.put('b', 2); c.get('a'); c.put('c', 3); // evicts 'b'!\nconsole.log('has a:', c.map.has('a'), '| has b:', c.map.has('b'), '| has c:', c.map.has('c'));",
      out: "has a: true | has b: false | has c: true",
      see: "`c.get('a')` refreshed `'a'` to MRU, so inserting `'c'` evicted **`'b'`** (the true least-recently-used key)!"
    }
  },
  staff: [
    "**Don't forget `map.keys().next().value` is `O(1)`** — JS engines store `Map` entries as a hash table threaded with an ordered list internally (literally the exact same data structure under the hood!).",
    "**Watching TTL + memory in kiosks/servers:** lazy expiry on `get()` alone leaves *never-read-again* expired entries taking up slots until evicted by capacity — that's actually fine when capacity is bounded, or add a light periodic sweep on servers!",
    "**Caching `Promise`s in async LRUs:** remember to delete rejected promises from the cache (`promise.catch(() => lru.delete(key))`) so transient errors don't stick in the cache!",
    "**Consider `WeakMap` vs LRU:** when keys are live DOM nodes or user objects you want GC'd automatically, `WeakMap` needs zero capacity limit — though it doesn't accept primitive string keys."
  ],
  deeper: {
    titles: [
      "Why JS `Map` is effectively a built-in hash table + linked list",
      "Dummy sentinels eliminating every linked-list `null` branch",
      "Lazy TTL expiry vs background sweep",
      "How LRU pairs cleanly with `memoize()`"
    ],
    next: ["memoize", "find-memory-leak", "big-o-basics"]
  },
  practice: {
    title: "Exact trace to run mentally in interviews",
    after: 1,
    points: [
      ["Capacity 2: `put(1,1), put(2,2), get(1), put(3,3)`", "Evicts **`2`**, keeps **`1` and `3`**."],
      ["Update existing: `put(1,10)` when full", "Moves `1` to MRU with value `10`; **evicts nothing**!"],
      ["Cached falsy value: `put('x', undefined)`", "`get('x')` is a hit (moves `'x'` to MRU!) — check with **`has()`**!"]
    ]
  },
  senior: {
    layers: {
      title: "DLL + Hash Map pointer invariants",
      head: ["Invariant", "Guaranteed by"],
      rows: [
        ["`head.next` = LRU (oldest)", "Always evict `this.head.next` when `map.size > capacity`"],
        ["`tail.prev` = MRU (newest)", "Always append hits/writes right before `this.tail`"],
        ["Zero `null` checks", "Dummy sentinel `head` & `tail` nodes permanently linked"],
        ["`O(1)` eviction from Map", "Each DLL node stores **`key`** alongside `value`"],
        ["Falsy / `undefined` safe", "`map.has(key)` instead of truthy `get()`"]
      ],
      note: "Both `MapLRU` and `DLLLRU` produce **100% identical** eviction sequences in **`O(1)`** time and **`O(capacity)`** space!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Forgetting `node.key`", "When `this.head.next` is evicted, without `node.key` you'd have to scan the entire `Map` in `O(N)` to delete it!"]
        ]
      ]
    ],
    measure: [
      "**Verify:** confirm `MapLRU` and `DLLLRU` match identically across `get`, update-`put`, `capacity=0`, and cached `undefined`."
    ],
    code: {
      lang: "js",
      src: "const m = new Map([['old', 1], ['mid', 2], ['new', 3]]);\nconsole.log('Oldest (O(1)):', m.keys().next().value);",
      see: "`Oldest (O(1)): old` — ES2015 `Map` preserves exact insertion order!"
    },
    add: "Senior engineers show **both** the concise **JS `Map` version** and the **DLL + sentinel version**, explain **why `node.key` is stored**, guard **`capacity <= 0` and `has()`**, and note **TTL + async rejection eviction**."
  },
  sources: [
    ["MDN: `Map` (Guaranteed Insertion Order)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map"],
    ["LeetCode 146: LRU Cache", "https://leetcode.com/problems/lru-cache/"],
    ["MDN: `WeakMap`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap"]
  ],
  code: `// Version 1: Idiomatic JS O(1) LRU using Map insertion order
class MapLRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }

  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value); // moves to MRU (newest) end
    return value;
  }

  put(key, value) {
    if (this.capacity <= 0) return;
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldestKey = this.map.keys().next().value; // O(1)!
      this.map.delete(oldestKey);
    }
  }
}

// Version 2: Classic Doubly Linked List + Map (dummy sentinels -> zero null checks!)
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map(); // key -> node
    this.head = { key: null, value: null, prev: null, next: null }; // LRU side
    this.tail = { key: null, value: null, prev: null, next: null }; // MRU side
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertMRU(node) {
    const prev = this.tail.prev;
    prev.next = node;
    node.prev = prev;
    node.next = this.tail;
    this.tail.prev = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return undefined;
    this._remove(node);
    this._insertMRU(node);
    return node.value;
  }

  put(key, value) {
    if (this.capacity <= 0) return;
    if (this.map.has(key)) {
      const existing = this.map.get(key);
      existing.value = value;
      this._remove(existing);
      this._insertMRU(existing);
      return;
    }
    const node = { key, value, prev: null, next: null }; // store key for O(1) delete!
    this.map.set(key, node);
    this._insertMRU(node);
    if (this.map.size > this.capacity) {
      const lru = this.head.next;
      this._remove(lru);
      this.map.delete(lru.key);
    }
  }
}`,
  walk: [
    "`MapLRUCache` uses ES2015 guaranteed insertion order: `delete` + `set` moves a hit to the MRU end in `O(1)`, and `keys().next().value` finds the LRU key in `O(1)`.",
    "`LRUCache` builds the classic **Doubly Linked List + Hash Map** with permanent dummy `head`/`tail` sentinels so `_remove` and `_insertMRU` need **zero `null` branches**.",
    "Storing `key` on every DLL node allows `this.map.delete(lru.key)` in `O(1)` when evicting.",
    "Both guard `capacity <= 0` and handle cached `undefined`/`0`/`false` values safely via `map.has(key)`."
  ],
  blocks: {
    main: ["javascript", "Both O(1) LRU Cache implementations (Map + DLL)"],
    intro: "Verify both implementations produce the exact same cache state across tricky edge cases:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify MapLRU & DLL LRU match identically (incl. undefined + update)",
        cont: true,
        src: "for (const Ctor of [MapLRUCache, LRUCache]) {\n  const cache = new Ctor(2);\n  cache.put('a', undefined); // falsy/undefined value!\n  cache.put('b', 2);\n  cache.get('a');            // refreshes 'a' to MRU!\n  cache.put('b', 20);        // update existing -> refreshes 'b' (evicts NOTHING!)\n  cache.put('c', 3);         // now evicts 'a'!\n  console.log(Ctor.name, '-> a:', cache.get('a'), 'b:', cache.get('b'), 'c:', cache.get('c'));\n}",
        out: "MapLRUCache -> a: undefined b: 20 c: 3\nLRUCache -> a: undefined b: 20 c: 3",
        notes: [
          "Both return **`a: undefined, b: 20, c: 3`** — `put('b', 20)` refreshed `'b'` without evicting `'a'`, then `put('c', 3)` evicted `'a'`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cap", label: "Cache capacity", min: 2, max: 4, value: 3 },
      { id: "hitA", label: "Read 'a' before inserting 'z'? (1=yes, 0=no)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const order = ["a", "b", "c", "d"].slice(0, v.cap);
      if (v.hitA) { order.shift(); order.push("a"); }
      const evicted = order[0];
      const final = [...order.slice(1), "z"];
      return `Initial (oldest → newest): <code>[${["a", "b", "c", "d"].slice(0, v.cap).join(", ")}]</code>${v.hitA ? " → <code>get('a')</code>" : ""} → <code>put('z')</code><br>
        Evicted: <b><code>'${evicted}'</code></b> · Remaining (LRU → MRU): <b><code>[${final.join(", ")}]</code></b>`;
    }
  },
  exercises: [
    [
      "Trace LeetCode 146 example",
      "Capacity = `2`. Calls: `put(1,1)`, `put(2,2)`, `get(1)`, `put(3,3)`, `get(2)`. What does `get(2)` return?",
      "`get(1)` refreshed key `1`!",
      "**`undefined` / `-1` (evicted!)** — `get(1)` moved `1` to MRU, so `put(3,3)` evicted key `2`!"
    ],
    [
      "Why must each DLL node store `key` AND `value`?",
      "If a node only stored `{ value, prev, next }`, what breaks on eviction?",
      "Removing from the `Map`.",
      "You know `lru = this.head.next`, but without `lru.key` you **cannot call `this.map.delete(lru.key)`** in `O(1)`!"
    ],
    [
      "Spot the `put(existingKey)` bug",
      "A dev writes `if (this.map.size >= this.capacity) evictLRU();` *before* checking if `key` already exists. What breaks when `capacity = 2`, cache has `{ a, b }`, and you call `put('a', 99)`?",
      "Does updating `'a'` grow the cache?",
      "It wrongly **evicts `'a'` or `'b'`** even though the cache only has 2 keys! Always check `if (this.map.has(key))` **first**."
    ]
  ],
  myths: [
    ["You can't build an `O(1)` LRU cache using only JS `Map`.", "ES2015 `Map` preserves insertion order — `delete` + `set` + `keys().next().value` is strictly `O(1)`!"],
    ["Tracking recency in a plain Array with `indexOf` + `splice` is `O(1)`.", "It's **`O(N)`** per operation — slow at large capacities!"],
    ["`get(key)` doesn't count as 'using' an item for eviction order.", "Yes it does! Every `get` hit **must** refresh the key to MRU."],
    ["Updating an existing key via `put(k, newVal)` can trigger an eviction.", "Never — size doesn't increase! Update in place and move to MRU."],
    ["LRU automatically prevents serving stale data from a backend.", "LRU bounds **memory**, not **freshness** — add TTL or invalidation when values change over time."]
  ],
  mistakes: [
    "Forgetting to move an item to MRU on `get()` (turning LRU into FIFO!).",
    "Checking `this.map.get(key) !== undefined` instead of `this.map.has(key)`.",
    "Forgetting to store `key` inside Doubly Linked List nodes.",
    "Skipping the `capacity <= 0` guard in `put()`."
  ],
  say: "An LRU cache keeps get and put O(1) while evicting whichever entry was accessed longest ago when full. In JavaScript I first show the clean Map solution: ES2015 guarantees Map iterates in insertion order, so deleting and re-setting on a hit moves a key to the newest end in O(1), and map.keys().next().value gives the oldest key to evict. Then for the language-agnostic version I use a Doubly Linked List plus a Map with dummy head and tail sentinels so remove and insertMRU need zero null checks — storing key alongside value on each node so eviction deletes from the Map in O(1). I always check edge cases: updating an existing key refreshes it without evicting, map.has handles cached undefined values, capacity <= 0 returns safely, and optional TTL handles freshness.",
  follow: [
    "In an async memoized cache, I also delete rejected promises immediately on .catch so transient network errors are never stuck inside the LRU cache.",
    ["Why use dummy `head` and `tail` sentinel nodes in the Doubly Linked List?", "Eliminates every `if (node === head)` and empty-list `null` branch from `_remove` and `_insertMRU`."],
    ["Difference between LRU and FIFO?", "FIFO ignores `get()` hits and evicts by insertion time; LRU refreshes an entry to MRU on **both** `get()` and `put()`."],
    ["How do you add TTL expiration to an LRU cache?", "Store `expiresAt = Date.now() + ttlMs` on each entry and treat `Date.now() > entry.expiresAt` as a miss (deleting it lazily)."],
    ["Difference between **LRU** and **LFU**?", "LRU evicts oldest *access time*; LFU evicts lowest *access frequency* (needs frequency buckets)."]
  ],
  check: [
    ["What does `map.keys().next().value` return on a JS `Map`?", "The **oldest (least recently inserted/refreshed)** key in **`O(1)`** time."],
    ["Does a `get(key)` hit move the entry to the MRU end?", "**Yes** — otherwise it's FIFO, not LRU!"]
  ],
  quiz: [
    ["Why store `key` on each Doubly Linked List node?", "So evicting `head.next` can call `map.delete(lru.key)` in **`O(1)`** time."],
    ["Why use `map.has(key)` instead of `map.get(key) !== undefined`?", "Allows caching explicit `undefined` (and `0`, `false`, `''`) as valid hits."],
    ["What is the time complexity of an Array-based LRU using `indexOf` + `splice`?", "**`O(N)`** per operation (not `O(1)`!)."],
    ["When updating an existing key in a full LRU cache, should anything be evicted?", "**No** — update the value and refresh it to MRU; size stays the same."]
  ],
  keys: [
    "**JS `Map` version:** `delete` + `set` refreshes MRU; `keys().next().value` evicts LRU (`O(1)`!).",
    "**DLL + `Map` version:** dummy **`head`/`tail` sentinels**, store **`key` on every node**.",
    "Refresh on **both `get()` and update-`put()`**; check **`map.has()`**; guard **`capacity <= 0`**.",
    "LRU bounds **memory**, NOT freshness — pair with **TTL** or invalidation if data changes."
  ],
  moreKeys: [
    "Array `indexOf`+`splice` is `O(N)` — avoid it!",
    "Pair with `memoize()` to bound memory on hot caches cleanly."
  ],
  rule: "Hash for lookup, order for recency — refresh on every hit, and evict from the oldest end in `O(1)`.",
  portal: {
    good: [
      "Show both: JS `Map` (`delete+set`, `keys().next().value`) and DLL + `Map` (sentinels + `node.key`).",
      "Both are `O(1)`; handle `map.has()` (for `undefined`), `put` existing key, `capacity <= 0`."
    ],
    code: {
      lang: "javascript",
      tags: ["algorithms", "data-structures", "caching"],
      src: "if (!this.map.has(k)) return undefined;\nconst v = this.map.get(k); this.map.delete(k); this.map.set(k, v);\nreturn v;"
    }
  }
});
