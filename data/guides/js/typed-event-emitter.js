registerGuide("typed-event-emitter", {
  id: "typed-event-emitter",
  track: "js",
  order: 17,
  level: "Medium",
  title: "Implement a typed EventEmitter with on, off, once and safe emit",
  concepts: ["javascript", "typescript", "patterns", "events"],
  goal: "You will be able to build a clean, memory-safe, TypeScript-typed `EventEmitter` supporting `on`, `off`, `once`, unsubscribe functions, `AbortSignal` cleanup, and **safe `emit`** (so removing a listener *during* `emit` never skips the next listener — and one throwing listener doesn't break the rest!).",
  expects: "This is a classic mid/senior JS + TS design question. Beyond a `Map<event, Set<fn>>`, interviewers look for **three key details**: (1) `once` wrapper removal via `off(event, originalFn)`, (2) **snapshotting** listeners before looping inside `emit`, and (3) strong **TypeScript generic typing** (`Events extends Record<string, unknown>`).",
  ask: [
    "Implement an `EventEmitter` with `on`, `off`, `once` and `emit`.",
    "Why should `emit` iterate over a snapshot copy of listeners?",
    "How do you make `off(event, originalFn)` remove a listener registered via `once`?",
    "How do you type `EventEmitter<Events>` cleanly in TypeScript?"
  ],
  words: [
    ["EventEmitter (Pub/Sub)", "An object letting producers emit named events while subscribers listen independently without tight coupling."],
    ["`on(event, fn)`", "Subscribes `fn` to run every time `event` fires; returning an unsubscribe function is a great DX bonus."],
    ["`off(event, fn)`", "Unsubscribes `fn` — and deletes empty event buckets from the `Map` to prevent memory leaks."],
    ["`once(event, fn)`", "Subscribes a wrapper that removes itself automatically right before/when calling `fn` the first time."],
    ["`emit(event, payload)`", "Calls every listener subscribed to `event` with `payload`."],
    ["Snapshot iteration", "Copying `[...listeners]` before looping so adding/removing listeners mid-`emit` never skips entries or loops forever."],
    ["Error isolation", "Wrapping each listener call in `try/catch` (or reporting via an error hook) so one broken subscriber doesn't kill the rest."],
    ["Memory leak", "Forgetting `off()` leaves long-lived emitter arrays holding references to dead UI components."],
    ["Re-entrant emit", "A listener calling `emit()` or `off()` *while* an outer `emit()` is still looping."],
    ["`AbortSignal` option", "Letting callers pass `{ signal }` to `on()` for automatic one-line teardown."],
    ["Generic event map", "A TS interface like `{ login: { userId: string }; logout: void }` constraining event names and payload types."],
    ["`keyof Events`", "TypeScript operator restricting `event` argument to valid keys defined in `Events`."]
  ],
  like: [
    "A radio station with listener playlists",
    "Think of an event emitter as a tiny switchboard.",
    [
      ["`on('order', fn)`", "is signing up to get called every time a new order arrives — and getting a direct cancel ticket (`unsub()`) back."],
      ["`once('ready', fn)`", "is subscribing to a single 'store is open' text alert that cancels itself after firing."],
      ["Snapshot inside `emit`", "is printing today's call list *before* dialling — so if Caller #1 hangs up or adds a friend mid-broadcast, you don't accidentally skip Caller #2!"],
      ["Error isolation", "is continuing down the call list even if Caller #1 drops the phone."]
    ]
  ],
  flow: [
    "Store `Map<key, Set<listener>>`",
    "`on`: add listener, return `() => off()`",
    "`once`: self-removing wrapper (track `original`)",
    "`off`: remove & delete empty `Set`",
    "`emit`: iterate snapshot + isolate errors"
  ],
  who: ["O(1) add/del", "easy cleanup", "removable!", "no empty leaks", "safe loop"],
  read: "Using a **`Set`** per event prevents duplicate registrations of the exact same callback and makes `off()` `O(1)`.",
  explain: [
    "An `EventEmitter` decouples producers from consumers using a `Map` of event names to `Set`s of listener callbacks. Returning an unsubscribe closure `() => this.off(event, fn)` from `on()` gives callers effortless teardown (`useEffect(() => emitter.on(...), [])`!).",
    "Three subtle bugs ruin naive emitters: (1) **mutating the listener set during `emit()`** — if listener #1 calls `once`'s self-unsubscribe or `on()`, iterating the live list can skip listener #2 or loop forever! Always iterate `[...listeners]`. (2) **Unable to `off(event, origFn)` after `once(event, origFn)`** — fix by storing a reference `wrapper.original = origFn` (or a `WeakMap`). (3) **One throwing listener** aborting all remaining listeners!",
    "In TypeScript, parameterising `class EventEmitter<Events extends Record<string, unknown>>` catches misspelled event names and wrong payload shapes at compile time."
  ],
  steps: [
    [
      "Pick `Map<K, Set<Handler>>` as storage",
      "`Map` avoids prototype collisions (`'toString'`, `'__proto__'`), and `Set` deduplicates identical listeners with `O(1)` `.add()` / `.delete()`.",
      "Always delete the key from the `Map` when `set.size === 0` so empty event names don't linger forever."
    ],
    [
      "Implement `on()` returning an unsubscribe function",
      "Add listener to the event's `Set` (and optionally wire `{ signal }` via `signal.addEventListener('abort', unsub, { once: true })`), then return `unsub`.",
      "Fits React's `useEffect(() => emitter.on('tick', fn), [])` with zero boilerplate!"
    ],
    [
      "Implement `off()` handling `once` wrappers too",
      "If removing directly misses, match any stored `once` wrapper whose original callback equals `fn` (storing `wrapper._orig = fn` or mapping `fn -> wrapper`).",
      "Means calling `emitter.off('ready', onReady)` works cleanly even if registered via `once('ready', onReady)`!"
    ],
    [
      "Implement `once()` removing *before* calling `fn`",
      "Inside the wrapper: call `this.off(event, wrapper)` **FIRST**, then call `fn(payload)`.",
      "Why first? If `fn` throws *or* re-emits the same event recursively, removing first prevents infinite recursion!"
    ],
    [
      "Make `emit()` safe (snapshot + error isolation)",
      "Copy `const snapshot = [...set];` before iterating. Wrap each invocation in `try/catch` (forwarding errors to an `onError` callback or `queueMicrotask` rethrow) so remaining listeners still run.",
      "Note: if `fnA` calls `off(event, fnB)` *during* `emit`, snapshotting still calls `fnB` — document your policy clearly (check `set.has(fn)` if you want immediate cancellation instead!)."
    ],
    [
      "Add clean TypeScript generics",
      "Type `on<K extends keyof Events>(event: K, fn: (payload: Events[K]) => void): () => void` and support `void` events cleanly with conditional rest args `[payload]`. ",
      "Gives instant autocomplete on event names and catches payload mismatches at compile time."
    ]
  ],
  detail: {
    gives: "A typed, leak-safe `EventEmitter` with `Set` storage, `on` returning `unsub`, removable `once`, snapshot `emit` and error isolation.",
    not: "In-process `EventEmitter` only connects code inside one tab/process — use `BroadcastChannel` for cross-tab events and WebSockets/SSE for server events.",
    cards: {
      4: {
        rows: [
          ["Remove AFTER fn()", "Dangerous", "If `fn()` re-emits same event → infinite loop / stack overflow!"],
          ["Remove BEFORE fn()", "Safe", "Guaranteed to execute **at most once** even on throw or re-emit."]
        ],
        read: "Always unsubscribe `once` **before** invoking the callback."
      }
    }
  },
  tables: [
    {
      at: 5,
      title: "Production EventEmitter edge cases",
      head: ["Edge case", "Naive bug", "Fix"],
      rows: [
        ["Listener throws inside `emit`", "Remaining listeners never run", "Isolate with `try/catch` + `onError` hook"],
        ["`once` listener re-emits same event", "Infinite stack overflow", "Unsubscribe *before* calling `fn`"],
        ["`on` called inside `emit`", "Infinite loop if iterating live `Set`", "Iterate snapshot `[...set]`"],
        ["`off(event, fn)` after `once(event, fn)`", "Does nothing (wrapper !== `fn`)", "Store original `fn` reference on wrapper"],
        ["Thousand dynamic event names", "Empty `Set` objects leak in `Map`", "`if (set.size === 0) map.delete(event)`"]
      ],
      note: "Those 5 rows are virtually the entire interviewer grading rubric for `EventEmitter`."
    }
  ],
  more: {
    2: {
      trade: "Returning an `unsub` closure from `on()` avoids forcing callers to keep a named reference just for `off()` — and works identically for `once()`."
    },
    5: {
      trade: "Swallowing listener errors silently inside `try/catch` hides bugs — pass errors to an `onError` handler or report them loudly."
    }
  },
  staff: [
    "Think about **error policy explicitly**: silently swallowing listener exceptions hides bugs; letting one throw abort sibling listeners breaks unrelated widgets. An injected `onError(err, event)` (defaulting to `console.error` or async rethrow via `queueMicrotask`) isolates subscribers without hiding failures.",
    "Remember **`maxListeners` diagnostics** (like Node's `EventEmitter` warning at >10 listeners): catching unexpected subscriber growth early catches React components forgetting cleanup on mount/unmount.",
    "In **React apps**, prefer lifting state, Context or Zustand/Redux over a global `EventEmitter` for UI data flow — global event buses quickly become untraceable spaghetti. Save emitters for true imperative/non-React integrations (SDKs, sockets, media players).",
    "Cleanly support **`AbortSignal`** on `on(event, fn, { signal })` so callers integrate with modern browser cancellation conventions."
  ],
  deeper: {
    titles: [
      "Isolate errors without hiding them",
      "Warn on runaway listener leaks",
      "When NOT to use a global event bus in React",
      "Compose with `AbortSignal` teardown"
    ],
    next: ["event-emitter", "closures", "js-dom-events"]
  },
  practice: {
    title: "5 tests to verify your emitter",
    after: 1,
    points: [
      ["Multiple subscribers & `off`", "Unsubscribing one leaves the other working."],
      ["`once` fires once (even on re-emit)", "Safe against recursive `emit`."],
      ["`off(event, origFn)` cancels `once`", "Works before `event` fires."],
      ["Throwing listener isolation", "Listener #2 still fires if #1 throws."]
    ]
  },
  senior: {
    layers: {
      title: "Emitter production failures",
      head: ["Failure", "Cause", "Fix"],
      rows: [
        ["Memory grows every route visit", "Forgot to call `unsub()` on unmount", "Return `unsub` + support `{ signal }`"],
        ["Infinite loop on `on` inside `emit`", "Iterated live `Set` without snapshot", "Iterate `[...set]`"],
        ["`emit` aborts halfway", "Listener #1 threw uncaught error", "`try/catch` per listener + `onError`"],
        ["`off` misses a `once` listener", "Compared wrapper to original fn", "Track `_orig` on wrapper"],
        ["Wrong payload type passed", "Untyped `string` event bus", "Type with `EventEmitter<EventMap>`"]
      ],
      note: "Always delete empty `Set` entries from the `Map` inside `off()` so unique one-off event names never leak memory."
    },
    groups: [
      [
        "EventEmitter vs `EventTarget`",
        [
          ["Built-in browser option", "Modern browsers & Node include `new EventTarget()` — zero bundle bytes when simple events suffice."]
        ]
      ]
    ],
    measure: [
      "**Listener count check:** expose `listenerCount(event)` for tests verifying zero leaks after unmount."
    ],
    code: {
      lang: "js",
      src: "const et = new EventTarget();\net.addEventListener('ping', e => console.log('got:', e.detail), { once: true });\net.dispatchEvent(new CustomEvent('ping', { detail: 42 }));\net.dispatchEvent(new CustomEvent('ping', { detail: 99 }));",
      see: "`got: 42` only once — built-in `EventTarget` covers many simple cases with zero custom code."
    },
    add: "Senior engineers deliver clean `Map<K, Set>` storage, removable `once` (unsubscribed *before* call), snapshot `emit` with non-swallowing error isolation, `AbortSignal` + `unsub` cleanup, strict TS generics, and know when built-in `EventTarget` or React state beats a custom event bus."
  },
  sources: [
    ["Node.js Docs: Events (`EventEmitter`)", "https://nodejs.org/api/events.html"],
    ["MDN: `EventTarget`", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget"],
    ["TypeScript Handbook: Generics", "https://www.typescriptlang.org/docs/handbook/2/generics.html"]
  ],
  code: `class EventEmitter {
  #events = new Map();
  #onError;

  constructor({ onError = err => console.error(err) } = {}) {
    this.#onError = onError;
  }

  on(event, listener) {
    if (!this.#events.has(event)) this.#events.set(event, new Set());
    this.#events.get(event).add(listener);
    return () => this.off(event, listener);
  }

  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper); // remove BEFORE invoking (safe on re-emit/throw!)
      listener(...args);
    };
    wrapper._original = listener;
    return this.on(event, wrapper);
  }

  off(event, listener) {
    const set = this.#events.get(event);
    if (!set) return;
    if (!set.delete(listener)) {
      for (const fn of set) {
        if (fn._original === listener) { set.delete(fn); break; }
      }
    }
    if (set.size === 0) this.#events.delete(event);
  }

  emit(event, ...args) {
    const set = this.#events.get(event);
    if (!set) return;
    for (const fn of [...set]) { // snapshot avoids skip/infinite loop on mutation
      try { fn(...args); } catch (err) { this.#onError(err, event); }
    }
  }
}

const bus = new EventEmitter({ onError: e => console.log('caught:', e.message) });
bus.on('msg', m => console.log('A:', m));
bus.on('msg', () => { throw new Error('boom'); });
bus.once('msg', m => console.log('once:', m));
bus.emit('msg', 'hi');
bus.emit('msg', 'again');`,
  walk: [
    "`#events` is a true private class field holding `Map<event, Set<listener>>`.",
    "`on()` returns an unsubscribe function `() => this.off(event, listener)` for effortless cleanup.",
    "`once()` unsubscribes **before** invoking `listener` and tags `wrapper._original` so `off(event, listener)` can still remove it.",
    "`emit()` iterates `[...set]` (snapshot!) and isolates throwing listeners via `#onError`."
  ],
  blocks: {
    main: ["javascript", "safe EventEmitter with on, off, once & error isolation"],
    intro: "Run the JS emitter first, then inspect the TypeScript typed wrapper signature.",
    blocks: [
      "main",
      {
        lang: "typescript",
        title: "TypeScript typed EventEmitter signatures",
        src: "type AppEvents = {\n  login: { userId: string };\n  logout: void;\n};\n\ninterface TypedEmitter<E extends Record<string, unknown>> {\n  on<K extends keyof E>(event: K, fn: (payload: E[K]) => void): () => void;\n  once<K extends keyof E>(event: K, fn: (payload: E[K]) => void): () => void;\n  off<K extends keyof E>(event: K, fn: (payload: E[K]) => void): void;\n  emit<K extends keyof E>(\n    event: K,\n    ...args: E[K] extends void ? [] : [payload: E[K]]\n  ): void;\n}",
        notes: [
          "The conditional rest tuple `E[K] extends void ? [] : [payload: E[K]]` lets you write `bus.emit('logout')` with zero args while requiring `{ userId }` on `'login'`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "case", label: "Test scenario", options: ["Listener #1 throws during emit", "once() listener re-emits same event", "Listener #1 calls on() during emit", "off(event, origFn) after once(event, origFn)", "Last listener removed via off()"] }
    ],
    run: v => {
      const m = {
        "Listener #1 throws during emit": "<b>Isolated!</b> <code>try/catch</code> passes error to <code>onError</code>, and Listener #2 still runs.",
        "once() listener re-emits same event": "<b>Safe!</b> Because <code>off(event, wrapper)</code> runs <i>before</i> calling <code>listener</code>, it fires strictly once with no stack overflow.",
        "Listener #1 calls on() during emit": "<b>Safe!</b> Iterating snapshot <code>[...set]</code> prevents infinite loops; the new listener joins the <em>next</em> emit.",
        "off(event, origFn) after once(event, origFn)": "<b>Removed cleanly!</b> Matching <code>fn._original === listener</code> finds and deletes the wrapper.",
        "Last listener removed via off()": "<b>Memory freed!</b> <code>if (set.size === 0) map.delete(event)</code> removes the empty bucket."
      };
      return m[v.case];
    }
  },
  exercises: [
    [
      "Prevent infinite recursion in `once`",
      "If `once` runs `listener(...args); this.off(event, wrapper);` and `listener` calls `emitter.emit(event)`, what happens?",
      "Is `wrapper` still registered during `listener()`?",
      "Infinite recursion → `RangeError: Maximum call stack size exceeded`! Always unsubscribe **before** invoking `listener`."
    ],
    [
      "Support `off(event, origFn)`",
      "Why does calling `emitter.off('open', handler)` fail after `emitter.once('open', handler)` in a naive emitter?",
      "What was actually stored in the `Set`?",
      "The `Set` holds `wrapper`, not `handler`. Tag `wrapper._original = handler` (or keep a lookup map) so `off` finds it."
    ],
    [
      "Add `{ signal }` support",
      "How do you let callers pass `emitter.on('tick', fn, { signal })`?",
      "Hook into `signal.addEventListener('abort', ...)`.",
      "If `signal?.aborted` return a no-op; otherwise call `const unsub = ...; signal?.addEventListener('abort', unsub, { once: true }); return unsub;`."
    ]
  ],
  myths: [
    ["Calling `this.off()` *after* `listener()` in `once` is fine.", "If `listener()` throws or re-emits the same event, it stays subscribed or overflows the stack."],
    ["Iterating a live `Set` during `emit()` is always safe.", "Adding a new listener mid-emit inside a live `Set` loop can cause an infinite loop! Always iterate `[...set]`."],
    ["One listener throwing should silently be swallowed with empty `catch {}`.", "Route errors to `onError` (defaulting to `console.error`/telemetry) so bugs stay visible."],
    ["Global `EventEmitter` is great for sharing all React UI state.", "It creates untraceable action flows — use props, Context or a state store for UI data."],
    ["Only custom classes can emit events in browsers.", "Built-in `EventTarget` + `CustomEvent` already exist natively with zero bundle size."]
  ],
  mistakes: [
    "Using a plain object `{}` instead of `Map` (prototype collisions).",
    "Forgetting to delete empty `Set` buckets from the `Map` in `off()`.",
    "Forgetting to snapshot `[...set]` before iterating in `emit()`.",
    "Not guarding against throwing listeners halting the rest of `emit()`."
  ],
  say: "I build an EventEmitter on top of a Map of event names to Sets so lookups and deletes are O(1), duplicate listeners are prevented, and empty event buckets are deleted in off to avoid leaks. on returns an unsubscribe closure, and once removes its wrapper before calling the user callback while tagging the original function so off can still cancel it. Inside emit I iterate over a snapshot copy so additions or removals mid-emit can't loop or skip entries, and isolate each listener in try/catch forwarding errors to an onError handler. In TypeScript, a generic EventMap keeps event names and payloads strictly checked.",
  follow: [
    "I also mention two practical boundaries: for simple native events in browsers, built-in EventTarget saves custom code, and inside React apps I avoid global event buses for UI state in favour of explicit state management so data flow stays traceable.",
    ["Why iterate `[...set]` in `emit()`?", "Because a listener calling `on()` during iteration over a live JS `Set` causes an infinite loop."],
    ["Why remove a `once` wrapper *before* calling `listener`?", "So if `listener` throws or re-emits the same event recursively, it still executes strictly once."],
    ["How do you handle `void` events nicely in TypeScript?", "Conditional rest parameters: `...args: E[K] extends void ? [] : [payload: E[K]]`."],
    ["Why prefer `Map` over `{}` for event storage?", "Avoids prototype-key collisions like `'toString'` or `'constructor'` and cleans up cleanly with `.delete()`."]
  ],
  check: [
    ["Why use a `Set` per event instead of an `Array`?", "`O(1)` removal/deduplication without linear `indexOf` + `splice` scans."],
    ["Why delete the `Map` key when `set.size === 0`?", "To prevent unbounded memory retention of empty event buckets."]
  ],
  quiz: [
    ["Inside `once`, should you remove the wrapper before or after calling `listener`?", "**Before** (prevents infinite recursion and survives throws)."],
    ["How do you let `off(event, origFn)` remove a `once` listener?", "Attach a reference like `wrapper._original = origFn` (or maintain a mapping)."],
    ["What happens if Listener #1 throws and `emit` has no `try/catch`?", "Listener #2 and all subsequent listeners never run."],
    ["Which built-in browser/Node API handles simple event emitting natively?", "`EventTarget` (with `CustomEvent`)."]
  ],
  keys: [
    "Store listeners in `Map<event, Set<fn>>`; delete empty sets in `off()`.",
    "`on()` returns an unsubscribe closure (plus optional `{ signal }`).",
    "`once()` removes *before* calling `fn` and records `_original` for `off()`.",
    "`emit()` iterates `[...set]` snapshot with `try/catch` → `onError` isolation."
  ],
  moreKeys: [
    "Parameterise with `Events extends Record<string, unknown>` in TypeScript.",
    "Use built-in `EventTarget` when simple; avoid global buses for React UI state."
  ],
  rule: "Snapshot before emitting, isolate listener errors, and give every subscription a one-line exit.",
  portal: {
    good: [
      "`Map<event, Set<fn>>` storage, deleting empty sets in `off()`.",
      "`once()` removes *before* calling `fn` and tracks `_original` so `off()` works.",
      "`emit()` loops over a `[...set]` snapshot with per-listener error isolation; typed via `EventMap`."
    ],
    code: {
      lang: "typescript",
      tags: ["javascript", "typescript", "patterns", "events"],
      src: "interface Emitter<E extends Record<string, unknown>> {\n  on<K extends keyof E>(e: K, fn: (p: E[K]) => void): () => void;\n  emit<K extends keyof E>(e: K, ...a: E[K] extends void ? [] : [E[K]]): void;\n}"
    }
  }
});
