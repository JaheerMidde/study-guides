registerGuide("custom-event-emitter", {
  id: "custom-event-emitter",
  track: "vanilla",
  order: 5,
  level: "Medium",
  title: "Custom EventEmitter",
  concepts: ["js", "patterns", "memory", "typescript"],
  goal: "You will be able to build a **rock-solid `EventEmitter`** (`on`, `off`, `once`, `emit`, `listenerCount`, `removeAllListeners`) that survives **every classic interview trap**: **`off(event, fn)` removing a `once` listener**, **mutating the listener list during `emit()`**, **one listener throwing**, **duplicate registrations**, and **memory leaks (`unsubscribe` return value)**.",
  expects: "Classic frontend LLD/vanilla coding task. Basic `Map<event, fn[]>` gets you halfway — interviewers immediately test: *'What if a `once` listener calls `emit`, or someone calls `off()` on a `once` listener before it fires, or listener #1 unsubscribes listener #2 mid-`emit`?'*",
  ask: [
    "Implement an `EventEmitter` with `on`, `off`, `once`, and `emit`.",
    "Why does `off(event, fn)` break on a `once(event, fn)` listener unless you handle it explicitly?",
    "What happens if a listener calls `off()` or `on()` **during** `emit()`?",
    "What happens if listener #1 throws an error — should listener #2 still run?"
  ],
  words: [
    ["EventEmitter (Observer)", "Object where producers `emit(event, ...args)` and decoupled consumers subscribe with `on(event, fn)`."],
    ["`on(event, listener)`", "Registers a listener; best DX returns an **`unsubscribe()` function** (and supports chaining or cleanup)."],
    ["`once(event, listener)`", "Registers a listener that runs **at most once**, auto-removing itself before invoking `listener`."],
    ["`off(event, listener)`", "Removes a specific listener (must match *even* if it was registered via `once`!)."],
    ["Wrapper-metadata bug", "When `once()` stores a wrapper function `w`, calling `off(ev, fn)` fails unless `w.original = fn` (or storing `{ fn, once }`) lets `off` recognize it!"],
    ["Snapshot during `emit`", "Iterating over a **copy** (`[...listeners]`) so `once()` auto-removing or listeners calling `off()` never skip the next listener!"],
    ["Index-skip bug", "Iterating a live array with `for (let i = 0; i < arr.length; i++)` while `splice(i, 1)` runs — **skips** the very next listener!"],
    ["Re-entrancy (`once` calls `emit`)", "Remove the `once` listener **before** calling `fn(...)` — otherwise if `fn` re-emits the same event, it **infinitely recurses**!"],
    ["Error isolation", "Wrapping each listener call in `try/catch` (or surfacing errors cleanly) so one buggy subscriber doesn't kill all other listeners."],
    ["`Map` vs plain `{}`", "`Map` prevents prototype key collisions (like an event named `'toString'` or `'constructor'` or `'__proto__'`!)."],
    ["Memory leak (forgotten `off`)", "Holding closures referencing components/DOM forever until `off()` / `unsubscribe()` / `AbortSignal` removes them."],
    ["`Set` storage", "Stores unique listeners cleanly with `O(1)` add/delete and preserves insertion order automatically!"]
  ],
  like: [
    "A radio station + listeners in cars",
    "This highlights every subtle edge case in ten seconds.",
    [
      ["`emit('news', data)`", "The tower broadcasts once; every tuned-in radio hears it."],
      ["Snapshot during `emit`", "Print the guest list *before* calling names on stage — if person #1 walks out mid-roll-call, you don't accidentally skip person #2!"],
      ["`once` removes **before** calling", "Rip up the one-time backstage pass *before* opening the door, so they can't sneak back in during the same song!"],
      ["`Map` instead of `{}`", "No weird collisions if someone names a radio channel `'constructor'` or `'toString'`!"]
    ]
  ],
  flow: [
    "`this.events = new Map()` (no prototype collisions)",
    "`on` / `once` store `{ fn, once }` entry",
    "`off` matches `entry.fn === fn` (works for `once` too!)",
    "`emit` takes a snapshot `[...list]` before iterating",
    "Remove `once` **before** calling `fn(...args)`"
  ],
  who: ["`Map` safe keys", "`{ fn, once }`", "snapshot `emit`", "remove before call", "returns `off()`"],
  read: "Store **`{ fn, once }` entries inside a `Map`**, iterate a **snapshot** on `emit`, and remove `once` entries **before** invoking `fn`.",
  explain: [
    "An **`EventEmitter`** decouples code: emitters announce `'cart:updated'` without knowing who is listening. Storing listeners in a **`Map`** (instead of a plain object `{}`) avoids prototype pollution bugs if an event happens to be named `'toString'`, `'constructor'`, or `'__proto__'`.",
    "Most naive solutions break on **three subtle bugs**: (1) **`off(event, fn)` fails on `once(event, fn)`** because `once` wrapped `fn` in an anonymous wrapper! Fix it by storing `{ fn, once }` records directly (no wrapper needed!), so `off()` simply compares `entry.fn === fn`! (2) **Mutating during `emit()` skips listeners** — if listener #0 is `once` and splices itself out of the live array, listener #1 slides into index `0` and gets **skipped**! Always iterate a **snapshot (`[...list]`)**. (3) **Re-entrant `once` infinite loop** — if `once` calls `fn()` *before* removing itself, and `fn()` emits the same event, it loops until stack overflow! Always delete `once` **before** calling `fn()`.",
    "Bonus clean DX: return an **`unsubscribe()` function** from `on()`/`once()` (so callers don't even have to store a reference to `fn`!), support `removeAllListeners(event?)`, and clean up empty `Map` entries so memory never leaks."
  ],
  steps: [
    [
      "Use `new Map()` keyed by event name",
      "Immune to `'constructor'`, `'toString'`, and `'__proto__'` event names — supports Symbols too!",
      "Delete the `Map` key automatically when its listener list becomes empty (prevents unbounded key buildup)."
    ],
    [
      "Store `{ fn, once }` objects instead of anonymous wrappers",
      "When `once(event, fn)` is called, push `{ fn, once: true }` (or store `entry = { fn, once }`).",
      "Now **`off(event, fn)`** removes *both* normal and `once` listeners automatically with zero wrapper-matching hacks!"
    ],
    [
      "Support clean `unsubscribe()` return value",
      "Have `on()` and `once()` return `() => this.#removeEntry(event, entry)`.",
      "Removing the exact `entry` object also safely distinguishes duplicate registrations if the same `fn` was registered twice!"
    ],
    [
      "Iterate a snapshot inside `emit()`",
      "Copy `const snapshot = [...list];` before looping.",
      "If a listener calls `on()` or `off()` mid-emit, the current broadcast finishes cleanly without skipping or double-firing!"
    ],
    [
      "Delete `once` entries **BEFORE** calling `entry.fn(...args)`",
      "Prevents infinite recursion if a `once` callback immediately triggers `emitter.emit(event)` inside itself.",
      "Also check if an earlier listener already removed this `entry` (optional strict check: `if (!list.has(entry)) continue;`)."
    ],
    [
      "Decide error-isolation strategy explicitly",
      "Explain the trade-off: collecting/reporting errors via `try/catch` (e.g. `onError` callback or `queueMicrotask(() => { throw err; })`) ensures **one broken subscriber never silently kills the rest**!",
      "Mention Node's special `'error'` event rule as bonus context (Node throws synchronously if `'error'` has zero listeners)."
    ]
  ],
  detail: {
    gives: "Zero-leak, prototype-safe, re-entrancy-safe `EventEmitter` where `off()`, `once()`, and mid-emit mutations all behave deterministically.",
    not: "An `EventEmitter` does **not** replay past events to late subscribers (that's sticky/BehaviorSubject pub/sub), and synchronous `emit()` can still stall if listeners do heavy work."
  },
  tables: [
    {
      at: 3,
      title: "The 4 classic EventEmitter bugs & fixes",
      head: ["Bug", "What breaks", "Our fix"],
      rows: [
        ["Plain `{}` map", "Event named `'toString'` / `'__proto__'` crashes", "Use **`new Map()`**"],
        ["Wrapper `once()`", "`off(ev, fn)` fails to cancel a `once` listener", "Store **`{ fn, once }` entries** (no wrapper!)"],
        ["Mutating live array on `emit`", "Removing listener #0 **skips** listener #1", "Iterate a **snapshot (`[...set]`)**"],
        ["Deleting `once` *after* `fn()`", "Re-entrant `emit` causes stack overflow", "Delete `once` **before** calling `fn()`"]
      ],
      note: "Using a `Set` of `{ fn, once }` entries inside a `Map` solves all four bugs in ~35 clean lines!"
    }
  ],
  more: {
    4: {
      how: "Prove why mutating a live array skips listener #1 during `emit`:",
      lang: "js",
      code: "const listeners = ['A(once)', 'B', 'C'];\nconst heard = [];\nfor (let i = 0; i < listeners.length; i++) {\n  const cur = listeners[i];\n  heard.push(cur);\n  if (cur === 'A(once)') listeners.splice(i, 1); // shifts B into index 0!\n}\nconsole.log('Buggy live loop heard:', heard);",
      out: "Buggy live loop heard: [ 'A(once)', 'C' ]",
      see: "**`B` was silently skipped!** Iterating a snapshot (`[...listeners]`) guarantees `A`, `B`, AND `C` all fire."
    }
  },
  staff: [
    "In **Node.js `events.EventEmitter`**, emitting `'error'` with *zero* listeners throws an uncaught exception (so critical errors aren't silently swallowed). Mention whether your custom emitter isolates errors vs rethrows.",
    "Watch **unbounded subscriber leaks**: Node warns at `>10` listeners on one event (`MaxListenersExceededWarning`). Expose `listenerCount(event)` and return an `unsubscribe()` function so leaks are easy to spot and fix.",
    "Support **TypeScript generics** (`class TypedEmitter<Events extends Record<string, any[]>>`) in real codebases so event names and payload types are checked at compile time!",
    "Consider **memory cleanup**: delete empty `Set` buckets from `this.#events` when the last listener leaves so dynamic event names (like `job:${id}`) don't leak empty keys forever."
  ],
  deeper: {
    titles: [
      "Adding TypeScript event-map generics",
      "Dynamic event-name leaks (`job:${id}`) & deleting empty buckets",
      "Error isolation with `onError` or `queueMicrotask` rethrow",
      "EventEmitter vs Pub/Sub Broker (wildcards, sticky, AbortSignal)"
    ],
    next: ["typed-event-emitter", "pubsub-broker", "event-delegation-helper"]
  },
  practice: {
    title: "Quick smoke-test cases",
    after: 1,
    points: [
      ["`off()` before `once()` fires", "Must cancel it cleanly (`listenerCount` drops to `0`)."],
      ["Re-entrant `once()`", "Inside `once('x', () => emit('x'))`, must run **exactly once**."],
      ["Listener throws", "Error in listener 1 must not prevent listener 2 from running (when isolated)."]
    ]
  },
  senior: {
    layers: {
      title: "Production `EventEmitter` design",
      head: ["Decision", "Why"],
      rows: [
        ["`Map<event, Set<Entry>>`", "Safe keys (no prototype collision) + `O(1)` delete + insertion order"],
        ["Entry `{ fn, once }`", "`off(ev, fn)` matches `once` listeners automatically without wrapper hacks"],
        ["Snapshot `[...set]` on `emit`", "Prevents skipping listeners when `on`/`off` run mid-emit"],
        ["Delete `once` before invoking", "Stops re-entrant infinite recursion"],
        ["Delete empty `Set` key", "Prevents leaking dynamic event names (`order:${id}`)"]
      ],
      note: "Returning `unsubscribe()` from `on()`/`once()` is strictly cleaner than forcing callers to keep a separate `fn` reference!"
    },
    groups: [
      [
        "Wait — what if listener A unsubscribes listener B *mid-emit*?",
        [
          ["Discuss both semantics", "Strict snapshot lets B still run for the *in-progress* event (matches Node `EventEmitter`). Checking `if (!set.has(entry)) continue;` skips B immediately. Pick one and state it clearly!"]
        ]
      ]
    ],
    measure: [
      "**Leak check:** assert `emitter.listenerCount(ev) === 0` after unmounting/unsubscribing in unit tests."
    ],
    code: {
      lang: "js",
      src: "const m = new Map();\nm.set('toString', new Set([() => 'safe!']));\nconsole.log('Map handles toString:', m.has('toString'), m.get('toString').size);",
      see: "`Map handles toString: true 1` — zero collision with `Object.prototype.toString`!"
    },
    add: "Senior engineers pick **`Map` + `Set` of `{ fn, once }` entries**, snapshot before iterating, remove `once` **before** calling, clean up empty keys, isolate subscriber errors explicitly, and compare snapshot semantics for mid-emit `off()`."
  },
  sources: [
    ["Node.js Docs: `EventEmitter`", "https://nodejs.org/api/events.html"],
    ["MDN: `Map`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map"],
    ["MDN: `Set`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set"]
  ],
  code: `class EventEmitter {
  #events = new Map();

  #add(event, fn, once) {
    if (typeof fn !== 'function') throw new TypeError('Listener must be a function');
    let set = this.#events.get(event);
    if (!set) {
      set = new Set();
      this.#events.set(event, set);
    }
    const entry = { fn, once };
    set.add(entry);
    // Returning unsubscribe makes cleanup effortless (even for anonymous fns!)
    return () => this.#removeEntry(event, entry);
  }

  #removeEntry(event, entry) {
    const set = this.#events.get(event);
    if (!set) return;
    set.delete(entry);
    if (set.size === 0) this.#events.delete(event); // free empty bucket!
  }

  on(event, fn) {
    return this.#add(event, fn, false);
  }

  once(event, fn) {
    return this.#add(event, fn, true);
  }

  off(event, fn) {
    const set = this.#events.get(event);
    if (!set) return this;
    for (const entry of [...set]) {
      if (entry.fn === fn) {
        set.delete(entry);
      }
    }
    if (set.size === 0) this.#events.delete(event);
    return this;
  }

  emit(event, ...args) {
    const set = this.#events.get(event);
    if (!set || set.size === 0) return false;

    const errors = [];
    // Snapshot so mid-emit on()/off()/once() never skip listeners
    for (const entry of [...set]) {
      if (entry.once) this.#removeEntry(event, entry); // BEFORE invoking!
      try {
        entry.fn(...args);
      } catch (err) {
        errors.push(err);
      }
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, 'Multiple listener errors');
    return true;
  }

  listenerCount(event) {
    return this.#events.get(event)?.size ?? 0;
  }

  removeAllListeners(event) {
    if (event === undefined) this.#events.clear();
    else this.#events.delete(event);
    return this;
  }
}`,
  walk: [
    "`#events = new Map()` avoids prototype key collisions (`'toString'`, `'__proto__'`, Symbols).",
    "`entry = { fn, once }` avoids wrapper functions — `off(event, fn)` automatically removes both `on` and `once` listeners!",
    "`emit()` snapshots `[...set]` first and deletes `once` entries **before** invoking `entry.fn` (safe against re-entrant emits).",
    "`try/catch` ensures every listener runs even if listener #1 throws, then surfaces errors cleanly (using `AggregateError` when multiple fail!)."
  ],
  blocks: {
    main: ["javascript", "Safe, re-entrancy-proof EventEmitter"],
    intro: "Test all 4 edge cases: `off()` on `once()`, re-entrant `once()`, snapshot safety, and error isolation.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify every classic edge case",
        cont: true,
        src: "const em = new EventEmitter();\nconst log = [];\n\n// 1. off() cancels a once() listener cleanly\nconst never = () => log.push('NEVER');\nem.once('ping', never);\nem.off('ping', never);\n\n// 2. Re-entrant once() runs EXACTLY ONCE (no infinite loop!)\nem.once('reenter', () => { log.push('reenter'); em.emit('reenter'); });\nem.emit('reenter');\n\n// 3. Snapshot prevents skipping listener B when A removes itself\nem.once('snap', () => log.push('A'));\nem.on('snap', () => log.push('B'));\nem.emit('snap');\nem.emit('ping');\n\n// 4. Error in listener 1 does NOT prevent listener 2 from running\nem.on('err', () => { throw new Error('boom'); });\nem.on('err', () => log.push('after-boom'));\ntry { em.emit('err'); } catch (e) { log.push('caught:' + e.message); }\n\nconsole.log(log);",
        out: "[ 'reenter', 'A', 'B', 'after-boom', 'caught:boom' ]",
        notes: [
          "All 4 edge cases pass in one clean run — `never` cancelled, `reenter` ran once, `B` wasn't skipped, and `'after-boom'` ran despite `'boom'`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "count", label: "Number of listeners registered", min: 1, max: 10, value: 4 },
      { id: "onceIdx", label: "Which listener is once() (1-based)", min: 1, max: 4, value: 1 }
    ],
    run: v => {
      const idx = Math.min(v.onceIdx, v.count);
      const all = Array.from({ length: v.count }, (_, i) => `L${i + 1}${i + 1 === idx ? "(once)" : ""}`);
      const buggy = all.filter((_, i) => i !== idx);
      return `Emit #1 with <b>snapshot</b>: <code>${all.join(", ")}</code> (${v.count} called)<br>
        Buggy live-loop splice: <code>${buggy.join(", ")}</code> (<b>L${idx + 1} skipped!</b>)<br>
        Emit #2 (correct): <code>${all.filter((_, i) => i + 1 !== idx).join(", ")}</code>`;
    }
  },
  exercises: [
    [
      "Why does `once` break `off()` in naive code?",
      "A beginner writes: `once(ev, fn) { this.on(ev, (...a) => { this.off(ev, wrapper); fn(...a); }); }`. Why does `emitter.off(ev, fn)` fail?",
      "Which function reference is inside the array?",
      "The array stores `wrapper`, NOT `fn` — so `off(ev, fn)` never finds a match! Storing `{ fn, once }` solves it cleanly."
    ],
    [
      "Fix the infinite loop in `once`",
      "`once('x', () => em.emit('x'))` throws `RangeError: Maximum call stack size exceeded`. Why?",
      "When was the listener deleted?",
      "The listener was deleted **after** `fn()` ran instead of **before**! Always remove `once` entries *before* invoking `fn`."
    ],
    [
      "Why delete empty `Map` entries?",
      "A server emits unique event names like `job:${uuid}` once each and cleans up listeners when done. What leaks if empty `Set`s stay in the `Map`?",
      "Memory over millions of jobs.",
      "Millions of empty `Set` objects + string keys accumulate forever in `this.#events`! Deleting keys when `set.size === 0` keeps memory `O(active events)`."
    ]
  ],
  myths: [
    ["A plain object `{}` is just as safe as `Map` for storing events.", "Event names like `'toString'`, `'constructor'`, or `'__proto__'` collide with `Object.prototype`!"],
    ["Iterating the live listeners array inside `emit()` is fine.", "If a `once` listener splices itself out, the very next listener gets **silently skipped**."],
    ["Deleting a `once` listener after calling `fn()` is safe.", "A re-entrant `emit()` inside `fn()` triggers **infinite recursion**!"],
    ["Wrapping `once` with an anonymous arrow function works with `off(ev, fn)`.", "It silently fails to remove the listener unless you track the original `fn` reference (or store `{ fn, once }`)."],
    ["EventEmitter listeners are automatically garbage-collected when components unmount.", "No! The emitter holds strong references forever until you call `off()` / `unsubscribe()`."]
  ],
  mistakes: [
    "Using `{}` instead of `Map` for event buckets.",
    "Not snapshotting listeners before looping in `emit()`.",
    "Letting an exception in listener #1 abort listener #2 and #3 silently.",
    "Leaving empty `Set`/`Array` buckets in `#events` after the last listener unsubscribes."
  ],
  say: "I build EventEmitter using a Map of event names to Sets of { fn, once } entries. Using a Map avoids prototype collisions like toString or constructor, and storing { fn, once } objects avoids wrapper functions so off(event, fn) cleanly cancels both on and once listeners. On() and once() return an unsubscribe closure for easy cleanup, and empty buckets are deleted when their size hits zero so dynamic event names never leak. Inside emit(), I iterate a snapshot of the Set so mid-emit mutations never skip listeners, remove once entries before invoking to prevent re-entrant infinite loops, and isolate errors with try/catch so every subscriber still runs before rethrowing.",
  follow: [
    "Note that in Node's EventEmitter, emitting an error event with zero listeners throws synchronously so unhandled errors aren't silently lost. In TypeScript apps I parameterize the class over an event map for full payload type safety.",
    ["Why delete `once` before calling `entry.fn`?", "Prevents infinite recursion if `fn` synchronously emits the exact same event."],
    ["Why iterate `[...set]` in `emit()`?", "Prevents skipping listeners if a `once` listener or subscriber mutates the collection mid-broadcast."],
    ["How does returning `unsubscribe()` beat `off(event, fn)`?", "Works cleanly with anonymous arrow functions and removes the exact registration even when the same function was subscribed twice."],
    ["What if listener 1 throws an error?", "Catching per listener lets listeners 2..N still run, then rethrows the error (or an `AggregateError` if multiple threw)."]
  ],
  check: [
    ["Why use `new Map()` instead of `{}` for storing event listeners?", "Avoids prototype collisions (`'toString'`, `'constructor'`, `'__proto__'`) and supports Symbols cleanly."],
    ["Must a `once` listener be removed **before** or **after** calling `fn()`?", "**Before** — prevents infinite recursion on re-entrant `emit()`."]
  ],
  quiz: [
    ["What bug happens if `once()` wraps `fn` without saving the original reference?", "`off(event, fn)` fails to find and remove the listener."],
    ["What happens if you iterate a live array while `splice()` removes a `once` listener?", "The next listener shifts into the current index and gets **skipped**."],
    ["Why delete an event key from the `Map` when its `Set.size === 0`?", "Prevents unbounded memory buildup for dynamic event names (like `job:${id}`)."],
    ["What modern JS error class bundles multiple thrown listener errors cleanly?", "`AggregateError`."]
  ],
  keys: [
    "**`Map<event, Set<{ fn, once }>>`** — safe keys, no wrapper bug, `O(1)` delete.",
    "**Snapshot (`[...set]`)** in `emit()` so mid-emit changes never skip listeners.",
    "Remove **`once` before calling `fn()`** to stop re-entrant infinite loops.",
    "Isolate errors (`try/catch` + `AggregateError`), return **`unsubscribe()`**, delete empty buckets."
  ],
  moreKeys: [
    "Pair with TypeScript generics (`TypedEmitter<Events>`) for compile-time payload safety.",
    "For wildcards, priority, sticky events and `AbortSignal`, see the Pub/Sub Broker guide."
  ],
  rule: "Use `Map` + `{ fn, once }`, snapshot on `emit`, remove `once` first, and always return `unsubscribe()`.",
  portal: {
    good: [
      "`Map` of `Set<{ fn, once }>` fixes prototype keys and makes `off()` cancel `once()` cleanly.",
      "Snapshot on `emit()`, delete `once` before invoking, isolate errors, delete empty buckets."
    ],
    code: {
      lang: "javascript",
      tags: ["js", "patterns", "memory"],
      src: "for (const entry of [...set]) {\n  if (entry.once) this.#removeEntry(event, entry);\n  try { entry.fn(...args); } catch (err) { errors.push(err); }\n}"
    }
  }
});
