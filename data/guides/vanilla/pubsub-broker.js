registerGuide("pubsub-broker", {
  id: "pubsub-broker",
  track: "vanilla",
  order: 9,
  level: "Hard",
  title: "Pub/Sub Broker (wildcards, priority, sticky, AbortSignal)",
  concepts: ["architecture", "patterns", "async", "events"],
  goal: "You will be able to design and implement a **full-featured Pub/Sub Broker** supporting **wildcard topics** (`user.*`, `orders.**`), **execution priority** (higher runs first!), **sticky/retained events** (late subscribers receive the last message!), **`AbortSignal` unsubscription**, **`once`**, **deduping double-matches**, and **safe snapshots during publish**.",
  expects: "This Hard architecture/LLD question goes beyond a basic `EventEmitter`: interviewers test **topic-matching semantics** (`*` single segment vs `**` multi-segment), **priority ordering**, **sticky/retained replay** (classic MQTT / `BehaviorSubject` pattern!), **`AbortSignal` lifecycle cleanup**, and avoiding **duplicate delivery** when one subscriber matches twice or mutates the broker mid-publish!",
  ask: [
    "Design a Pub/Sub Broker supporting wildcards (`*`, `**`), priority, sticky events, and `AbortSignal`.",
    "What is the difference between a single-segment wildcard (`*`) and multi-segment wildcard (`**`)?",
    "How do **sticky (retained)** messages work — and what memory trap do they create if unbounded?",
    "How do you wire `AbortSignal` cleanly so listeners are never leaked (even if the signal is **already aborted**!)?"
  ],
  words: [
    ["Pub/Sub Broker", "Central message bus decoupling publishers from subscribers via named **topics** (e.g. `'cart.item.added'`)."],
    ["Single-segment wildcard (`*`)", "Matches **exactly one** dot-separated segment: `'user.*'` matches `'user.login'`, NOT `'user.profile.edit'`."],
    ["Multi-segment wildcard (`**`)", "Matches **zero or more** segments: `'orders.**'` matches `'orders'`, `'orders.created'`, `'orders.eu.paid'`."],
    ["Priority ordering", "Higher numeric `priority` runs first (e.g. `logger (100)` before `analytics (10)` before `default (0)`); FIFO ties keep registration order."],
    ["Sticky / retained message", "The broker remembers the **last published payload** for a topic — late subscribers immediately receive it (great for `'auth.state'`)."],
    ["`AbortSignal` cleanup", "Passing `{ signal }` unsubscribes automatically on `abort` — AND checking **`signal.aborted`** upfront avoids registering a dead listener!"],
    ["ReDoS-safe matcher", "Splitting topics on `'.'` and matching segment-by-segment (zero catastrophic backtracking from naive dynamic `RegExp`!)."],
    ["Snapshot publish", "Collecting + sorting matching subscriptions **before** invoking any callback so mid-publish `subscribe`/`unsubscribe` never corrupts delivery."],
    ["Sticky replay cap (LRU/TTL)", "Prevents unbounded memory growth if publishers emit sticky messages on millions of unique dynamic topics (`order.123`, `order.124`…)."],
    ["`once` + `AbortSignal` listener leak", "Remember to remove the `'abort'` listener from `signal` when the subscriber unsubscribes manually — otherwise `signal` leaks the subscription closure!"],
    ["Monotonic `seq` tie-breaker", "Auto-incrementing counter ensuring two subscribers with equal `priority` always fire in predictable registration order."],
    ["EventEmitter vs Pub/Sub Broker", "EventEmitter is local exact-name events on one object; a Broker adds **topic routing, wildcards, priority, sticky state, and lifecycle controls**."]
  ],
  like: [
    "An office mailroom bulletin board + priority routing",
    "Four features, one crystal-clear picture.",
    [
      ["Wildcards (`user.*` / `orders.**`)", "A manager subscribing to `'orders.**'` automatically gets *every* memo under `orders/` without listing 40 sub-topics."],
      ["Priority", "Urgent safety team (`priority: 100`) reads the memo **before** the newsletter team (`priority: 0`)."],
      ["Sticky (retained) message", "Pinning the *latest* company status (`'auth.user'`) on the corkboard so a **new hire arriving late** immediately sees the current state!"],
      ["`AbortSignal`", "An automated badge reader that cancels all your subscriptions the moment your project ends."]
    ]
  ],
  flow: [
    "If `signal?.aborted` -> return no-op immediately!",
    "Store `{ id, pattern, parts, fn, priority, once, seq }`",
    "Hook `signal` `'abort'` listener (and remove it on manual `unsub()`!)",
    "On `subscribe`: if sticky messages match, replay them in order",
    "On `publish`: match all, **sort by `(priority DESC, seq ASC)`**, snapshot, remove `once`, invoke safely"
  ],
  who: ["`*` & `**` matcher", "priority+FIFO", "sticky replay", "`AbortSignal`", "no leak"],
  read: "Match topics **segment-by-segment** (no ReDoS!), **sort a snapshot** by `(priority DESC, seq ASC)`, **replay sticky** safely on subscribe, and **clean up the `'abort'` listener** on manual unsubscribe!",
  explain: [
    "Unlike a plain `EventEmitter` (exact string keys), a **Pub/Sub Broker** routes structured dot-separated topics (`'cart.item.added'`). Writing a clean **segment-by-segment wildcard matcher** (`*` = 1 segment, `**` = 0+ segments) avoids regex escaping bugs and **ReDoS** catastrophic backtracking.",
    "Three subtleties separate a good solution from a Staff-level solution: (1) **Deterministic ordering** — sort matched subscribers by `priority DESC`, breaking ties by registration `seq ASC` (FIFO) **on a snapshot** before firing any callback. (2) **Sticky (retained) messages** — store the last payload per topic (bounded by `maxSticky` or explicit `sticky: true`!) so late subscribers immediately receive the current state (matching both exact and wildcard patterns). (3) **Two-way `AbortSignal` hygiene** — first check `if (signal?.aborted) return () => {};` *before* registering; second, **remove the `'abort'` event listener inside `unsubscribe()`** so a long-lived `AbortSignal` doesn't retain dead subscriber closures forever!"
  ],
  steps: [
    [
      "Design the segment-by-segment wildcard matcher (`*` and `**`)",
      "Split both `pattern` and `topic` on `'.'`. Match recursively/DP: `*` consumes 1 segment, `**` consumes `0..N` segments (memoized or iterative pointers -> **O(P × T)**, zero ReDoS!).",
      "Example: `'orders.**'` matches `'orders'`, `'orders.paid'`, and `'orders.eu.paid'`; `'user.*'` matches `'user.login'` only."
    ],
    [
      "Add `priority` + monotonic `seq` tie-breaker",
      "Every subscription gets `seq = ++this.#nextSeq`. When publishing, sort matched entries by `b.priority - a.priority || a.seq - b.seq`.",
      "Guarantees critical handlers (auth/logging/validation) run first, with predictable FIFO ties."
    ],
    [
      "Guard `AbortSignal` BOTH ways (zero leaks!)",
      "1. If `signal?.aborted` is already `true` when `subscribe()` runs, return a no-op immediately (never register or replay sticky!).",
      "2. When `unsubscribe()` runs manually (or when `once` auto-removes!), call `signal.removeEventListener('abort', onAbort)` so a long-lived `AbortController` never leaks dead closures!"
    ],
    [
      "Implement bounded sticky (retained) messages",
      "When `publish(topic, payload, { sticky: true })` is called, save `{ topic, payload, ts }` in `this.#sticky` (a `Map` preserving insertion order; evict oldest key if `size > maxSticky`!).",
      "When a new subscriber joins with pattern `P`, replay matching retained entries immediately (honoring `once` — if `once: true` and 1 sticky matches, fire once and auto-unsub!)."
    ],
    [
      "Snapshot & remove `once` before invoking",
      "Collect & sort all matching subscriptions *before* calling the first handler. Remove any `once` entry **before** invoking `entry.fn(...)` so re-entrant publishes can't infinite-loop.",
      "Wrap each callback in `try/catch` so one throwing subscriber doesn't kill lower-priority handlers."
    ],
    [
      "Support `clearSticky(topic)` & inspection helpers",
      "Expose `clearSticky(topic)` (in MQTT, publishing retained empty clears it!), `subscriberCount`, and `destroy()` for clean shutdown in tests and SPAs.",
      "Note: keep wildcard delivery clean — every subscription matches a given topic at most once."
    ]
  ],
  detail: {
    gives: "ReDoS-free wildcard routing, priority-ordered delivery, bounded sticky replay, and leak-free `AbortSignal` lifecycle management.",
    not: "An in-memory browser Pub/Sub Broker is **not** a distributed message queue (no persistence, acks, cross-tab sync unless paired with `BroadcastChannel`, or network retries)."
  },
  tables: [
    {
      at: 1,
      title: "Wildcard matching examples (`*` vs `**`)",
      head: ["Pattern", "`user.login`", "`user.profile.edit`", "`user`"],
      rows: [
        ["`user.login`", "Match", "No", "No"],
        ["`user.*`", "**Match** (1 seg)", "No (2 segs!)", "No (0 segs!)"],
        ["`user.**`", "**Match**", "**Match**", "**Match** (0+ segs)"],
        ["`**.edit`", "No", "**Match**", "No"]
      ],
      note: "Segment matching handles `**` in **O(P × T)** worst-case — zero regex backtracking / ReDoS risk!"
    }
  ],
  more: {
    1: {
      how: "Test the clean, ReDoS-free iterative wildcard matcher on tricky cases:",
      lang: "js",
      code: "function matchTopic(patternParts, topicParts) {\n  let pi = 0, ti = 0, starIdx = -1, matchIdx = 0;\n  while (ti < topicParts.length) {\n    if (pi < patternParts.length && (patternParts[pi] === topicParts[ti] || patternParts[pi] === '*')) {\n      pi++; ti++;\n    } else if (pi < patternParts.length && patternParts[pi] === '**') {\n      starIdx = pi++; matchIdx = ti;\n    } else if (starIdx !== -1) {\n      pi = starIdx + 1; ti = ++matchIdx;\n    } else {\n      return false;\n    }\n  }\n  while (pi < patternParts.length && patternParts[pi] === '**') pi++;\n  return pi === patternParts.length;\n}\nconsole.log('user.* vs user.login:', matchTopic(['user','*'], ['user','login']));\nconsole.log('user.* vs user.a.b:', matchTopic(['user','*'], ['user','a','b']));\nconsole.log('orders.** vs orders:', matchTopic(['orders','**'], ['orders']));\nconsole.log('**.paid vs orders.eu.paid:', matchTopic(['**','paid'], ['orders','eu','paid']));",
      out: "user.* vs user.login: true\nuser.* vs user.a.b: false\norders.** vs orders: true\n**.paid vs orders.eu.paid: true",
      see: "Classic linear-ish **two-pointer wildcard matcher** — zero recursion, zero dynamic `RegExp`, zero ReDoS!"
    }
  },
  staff: [
    "Always watch **unbounded sticky topic leaks**: if someone publishes `{ sticky: true }` on `chat.msg.${uuid}` forever, `this.#sticky` eats all RAM! Cap with `maxSticky` (evicting oldest via `Map` insertion order or LRU) and expose `clearSticky(topic)`.",
    "Always detach the **`'abort'` listener** from `AbortSignal` inside `unsubscribe()` — a global `appShutdownController.signal` passed to 10,000 short-lived subscriptions leaks **every closure** unless cleaned up!",
    "For **cross-tab frontend pub/sub** (syncing logout/cart across browser tabs), bridge selected topics onto **`BroadcastChannel`** (guarding against echo loops!).",
    "If subscribers are **async**, decide explicitly whether `publish()` is fire-and-forget synchronous vs `publishAsync()` (awaiting sequentially by priority vs `Promise.allSettled`)."
  ],
  deeper: {
    titles: [
      "Two-pointer `**` matcher (zero ReDoS, zero recursion)",
      "Preventing `AbortSignal` listener leaks on short-lived subs",
      "Bounding sticky/retained memory with `maxSticky` eviction",
      "Bridging Pub/Sub across browser tabs with `BroadcastChannel`"
    ],
    next: ["custom-event-emitter", "cancellation-abort-backpressure", "find-memory-leak"]
  },
  practice: {
    title: "Quick smoke checks for your broker",
    after: 1,
    points: [
      ["Already-aborted signal", "Pass `AbortSignal.abort()` -> never fires even for matching sticky events!"],
      ["Priority tie-break", "`p:10` runs before `p:0`; two `p:0` run in exact subscribe order."],
      ["Sticky + `once`", "Subscribing `{ once: true }` when a sticky event exists fires **once** and auto-unsubscribes."]
    ]
  },
  senior: {
    layers: {
      title: "Pub/Sub Broker feature matrix",
      head: ["Feature", "Implementation detail"],
      rows: [
        ["Wildcards (`*`, `**`)", "Two-pointer segment matcher (no `RegExp`, no ReDoS)"],
        ["Priority", "Sort snapshot by `b.priority - a.priority || a.seq - b.seq`"],
        ["Sticky replay", "Bounded `Map` (`maxSticky` eviction) + immediate replay on subscribe"],
        ["`AbortSignal`", "Early-return if `signal.aborted`; **remove `'abort'` listener** on manual `unsub()`"],
        ["Safety", "Remove `once` before invoke; `try/catch` isolation; `clearSticky()`"]
      ],
      note: "The two-way `AbortSignal` cleanup (check `aborted` upfront **and** call `removeEventListener` on `unsub`) is a classic Staff-level touch."
    },
    groups: [
      [
        "Subtle sticky + `once` interaction",
        [
          ["Stop replaying after first hit", "Break out of the sticky-replay loop immediately after firing a `{ once: true }` subscription!"]
        ]
      ]
    ],
    measure: [
      "**Leak test:** subscribe/unsubscribe 10,000 times sharing one long-lived `AbortController.signal` — confirm listener count stays `0` and heap stays flat."
    ],
    code: {
      lang: "js",
      src: "const subs = [{ name: 'log', p: 100, s: 1 }, { name: 'ui', p: 0, s: 2 }, { name: 'first', p: 0, s: 0 }];\nsubs.sort((a, b) => b.p - a.p || a.s - b.s);\nconsole.log('Order:', subs.map(x => x.name));",
      see: "`Order: [ 'log', 'first', 'ui' ]` — highest priority first, FIFO (`seq`) breaks ties!"
    },
    add: "Senior engineers build a **ReDoS-free two-pointer matcher**, ensure **priority + FIFO determinism**, bound **sticky memory**, prevent **`AbortSignal` retention leaks**, and handle **sticky + `once` + already-aborted** edge cases cleanly."
  },
  sources: [
    ["MDN: `AbortSignal`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal"],
    ["MDN: `BroadcastChannel` (cross-tab pub/sub)", "https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel"],
    ["MQTT Essentials: Topics, Wildcards & Retained Messages", "https://www.hivemq.com/blog/mqtt-essentials-part-5-mqtt-topics-best-practices/"]
  ],
  code: `function matchTopic(patternParts, topicParts) {
  let pi = 0, ti = 0, starIdx = -1, matchIdx = 0;
  while (ti < topicParts.length) {
    if (pi < patternParts.length && (patternParts[pi] === topicParts[ti] || patternParts[pi] === '*')) {
      pi++; ti++;
    } else if (pi < patternParts.length && patternParts[pi] === '**') {
      starIdx = pi++; matchIdx = ti;
    } else if (starIdx !== -1) {
      pi = starIdx + 1; ti = ++matchIdx;
    } else return false;
  }
  while (pi < patternParts.length && patternParts[pi] === '**') pi++;
  return pi === patternParts.length;
}

class PubSubBroker {
  #subs = new Set();
  #sticky = new Map(); // topic -> payload (insertion-ordered for bounded eviction)
  #nextSeq = 0;
  #maxSticky;

  constructor({ maxSticky = 500 } = {}) {
    this.#maxSticky = maxSticky;
  }

  subscribe(pattern, fn, { priority = 0, once = false, signal, replaySticky = true } = {}) {
    if (signal?.aborted) return () => {}; // dead signal: do nothing!

    const entry = {
      pattern,
      parts: pattern.split('.'),
      fn,
      priority,
      once,
      seq: this.#nextSeq++,
      unsub: null,
    };

    const onAbort = () => entry.unsub();
    entry.unsub = () => {
      if (!this.#subs.delete(entry)) return;
      signal?.removeEventListener('abort', onAbort); // avoid AbortSignal leak!
    };

    this.#subs.add(entry);
    signal?.addEventListener('abort', onAbort, { once: true });

    // Replay matching sticky/retained messages immediately
    if (replaySticky && this.#sticky.size > 0) {
      for (const [topic, payload] of [...this.#sticky.entries()]) {
        if (!this.#subs.has(entry)) break; // unsubbed or aborted mid-replay!
        if (matchTopic(entry.parts, topic.split('.'))) {
          if (entry.once) entry.unsub();
          entry.fn(payload, topic);
          if (entry.once) break;
        }
      }
    }
    return entry.unsub;
  }

  publish(topic, payload, { sticky = false } = {}) {
    if (sticky) {
      this.#sticky.delete(topic); // refresh recency
      this.#sticky.set(topic, payload);
      if (this.#sticky.size > this.#maxSticky) {
        const oldest = this.#sticky.keys().next().value;
        this.#sticky.delete(oldest);
      }
    }

    const topicParts = topic.split('.');
    const matched = [...this.#subs]
      .filter((s) => matchTopic(s.parts, topicParts))
      .sort((a, b) => b.priority - a.priority || a.seq - b.seq);

    const errors = [];
    for (const entry of matched) {
      if (!this.#subs.has(entry)) continue; // unsubbed by an earlier higher-priority handler!
      if (entry.once) entry.unsub();        // BEFORE invoking (re-entrancy safe!)
      try {
        entry.fn(payload, topic);
      } catch (err) {
        errors.push(err);
      }
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, 'Multiple subscriber errors');
    return matched.length;
  }

  clearSticky(topic) {
    if (topic === undefined) this.#sticky.clear();
    else this.#sticky.delete(topic);
  }
}`,
  walk: [
    "Two-pointer `matchTopic` matches `*` (1 segment) and `**` (0+ segments) with **zero `RegExp`** and **zero ReDoS risk**.",
    "`entry.unsub()` deletes the subscription **and** calls `signal.removeEventListener('abort', onAbort)` — preventing long-lived `AbortSignal` leaks!",
    "`this.#sticky` caps retained messages at `maxSticky` by refreshing recency on publish and evicting the oldest topic.",
    "`matched` is snapshotted and sorted by **`priority DESC, seq ASC`**, checking `this.#subs.has(entry)` in case a higher-priority handler unsubscribed a lower-priority one!"
  ],
  blocks: {
    main: ["javascript", "Complete Pub/Sub Broker (wildcards, priority, sticky, AbortSignal)"],
    intro: "Run one verified scenario covering sticky replay, wildcards, priority, `once`, and `AbortSignal`:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify wildcards, priority, sticky & AbortSignal",
        cont: true,
        src: "const bus = new PubSubBroker();\nconst log = [];\n\n// Sticky published BEFORE subscriber joins!\nbus.publish('auth.user', 'alice', { sticky: true });\nbus.subscribe('auth.*', (p, t) => log.push(`sticky:${t}=${p}`), { once: true });\n\n// Priority + wildcard + AbortSignal\nconst ac = new AbortController();\nbus.subscribe('orders.**', (p) => log.push('low:' + p), { priority: 1 });\nbus.subscribe('orders.*', (p) => log.push('high:' + p), { priority: 10 });\nbus.subscribe('orders.**', (p) => log.push('aborted:' + p), { signal: ac.signal });\nac.abort();\n\nbus.publish('orders.paid', 99);\nbus.publish('auth.user', 'bob'); // once() already unsubbed!\nconsole.log(log);",
        out: "[ 'sticky:auth.user=alice', 'high:99', 'low:99' ]",
        notes: [
          "Late `once` subscriber got sticky `'alice'` (and skipped `'bob'`), `'high'` beat `'low'`, and the aborted subscriber stayed completely silent!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pA", label: "Subscriber A priority", min: 0, max: 100, step: 10, value: 10 },
      { id: "pB", label: "Subscriber B priority", min: 0, max: 100, step: 10, value: 50 }
    ],
    run: v => {
      const order = v.pB > v.pA ? ["B", "A"] : ["A", "B"];
      return `Execution order (tie broken by registration seq A→B): <b>${order.join(" → ")}</b><br>
        <code>A(priority=${v.pA})</code>, <code>B(priority=${v.pB})</code>`;
    }
  },
  exercises: [
    [
      "Test `*` vs `**` edge case",
      "Does `'cart.*'` match `'cart.items.add'`? What about `'cart.**'`?",
      "Count dot-separated segments.",
      "`'cart.*'` → **`false`** (1 segment only); `'cart.**'` → **`true`** (0 or more segments)."
    ],
    [
      "Find the subtle `AbortSignal` memory leak",
      "A SPA creates 1 global `appSignal` on startup. 5,000 components subscribe with `{ signal: appSignal }`, then unmount calling `unsub()`. If `unsub()` forgets `signal.removeEventListener('abort', onAbort)`, what happens?",
      "Who holds a reference to `onAbort`?",
      "`appSignal` retains all 5,000 `onAbort` closures (and the components' closures!) **for the entire lifetime of the tab**!"
    ],
    [
      "Why cap sticky messages with `maxSticky`?",
      "Someone publishes `{ sticky: true }` to `'tracking.session.' + sessionId` for every user. What breaks over 24 hours?",
      "Does `this.#sticky` shrink on its own?",
      "Never! Unbounded `Map` growth leaks gigabytes of RAM — cap with `maxSticky` (FIFO/LRU eviction) and provide `clearSticky(topic)`."
    ]
  ],
  myths: [
    ["Compiling wildcards to `new RegExp(pattern.replace('**', '.*'))` is safe.", "Forgetting regex escaping (`.` matches *any* char!) AND nested `*` invites **ReDoS** — use a segment matcher!"],
    ["Passing `{ signal }` to `subscribe()` only needs `signal.addEventListener('abort', ...)`. ", "You must **also** check `signal.aborted` upfront AND call `removeEventListener` on manual `unsub()`."],
    ["Sticky messages should be kept forever for every topic.", "Unbounded dynamic topics leak memory — cap `maxSticky` and expose `clearSticky()`."],
    ["If subscriber A has `once: true` and matches 2 sticky messages, it should fire twice.", "Break immediately after the first sticky match so `once` means **exactly once**!"],
    ["A throwing subscriber shouldn't be isolated — let it abort the whole `publish()`.", "In a broker, one buggy analytics listener shouldn't crash core UI listeners; catch per subscriber and rethrow/report cleanly."]
  ],
  mistakes: [
    "Turning `.` topics into unescaped `RegExp` patterns (where `.` matches any character!).",
    "Forgetting to remove the `'abort'` listener inside manual `unsub()`.",
    "Not checking `signal.aborted` *before* replaying sticky messages.",
    "Letting `this.#sticky` grow without a `maxSticky` cap."
  ],
  say: "I design a Pub/Sub Broker with four clean guarantees. First, topics are dot-separated and matched by a two-pointer segment matcher supporting `*` for one segment and `**` for zero or more — avoiding regex escaping bugs and ReDoS. Second, each subscription stores priority and a monotonic sequence id so publish snapshots and sorts matches deterministically by priority descending, FIFO on ties. Third, sticky retained messages live in a bounded Map with maxSticky eviction so late subscribers immediately get the latest state without leaking memory. Fourth, AbortSignal is guarded both ways: return early if already aborted, and remove the abort listener on manual unsubscribe so long-lived signals never leak closures.",
  follow: [
    "In a multi-tab web app, I can bridge selected topics over BroadcastChannel while tagging messages with a tabId to prevent echo loops, and if a subscriber removes a lower-priority sibling during publish, checking this.#subs.has(entry) respects that cancellation cleanly.",
    ["Difference between `*` and `**` in topic routing?", "`*` matches exactly one dot-separated segment; `**` matches zero or more segments."],
    ["Why remove the `'abort'` listener inside `unsub()`?", "Otherwise a long-lived `AbortSignal` retains references to dead subscription closures forever."],
    ["What if `subscribe()` receives an already-aborted `AbortSignal`?", "Return a no-op unsubscribe immediately — never register or replay sticky messages."],
    ["Why prefer a segment matcher over dynamic `RegExp`?", "Avoids unescaped-dot bugs and prevents catastrophic regex backtracking (ReDoS)."]
  ],
  check: [
    ["Does `'orders.*'` match `'orders.eu.paid'`?", "**No** — `*` matches only **one** segment. Use `'orders.**'`."],
    ["What happens if you pass `AbortSignal.abort()` to `subscribe()`?", "Returns a no-op immediately without registering or replaying sticky messages."]
  ],
  quiz: [
    ["How are ties between two subscribers with the same `priority` broken?", "Monotonic registration sequence (`seq ASC` — FIFO order)."],
    ["What causes memory leaks if `sticky: true` is used on dynamic UUID topics?", "Unbounded `Map` growth — bound with `maxSticky` eviction and `clearSticky()`."],
    ["Why call `signal.removeEventListener('abort', onAbort)` inside manual `unsub()`?", "Prevents a long-lived `AbortSignal` from retaining dead subscriber closures."],
    ["What browser API bridges Pub/Sub events across multiple tabs?", "`BroadcastChannel`."]
  ],
  keys: [
    "Use a **two-pointer segment matcher** (`*` = 1 seg, `**` = 0+ segs; zero ReDoS!).",
    "Snapshot & sort by **`priority DESC, seq ASC`**; remove `once` **before** invoking.",
    "Bound sticky messages (**`maxSticky`** eviction + `clearSticky()`).",
    "Guard **`AbortSignal` both ways**: check `signal.aborted` upfront AND `removeEventListener` on `unsub()`."
  ],
  moreKeys: [
    "Check `this.#subs.has(entry)` during sticky replay and publish loops for mid-flight unsubscribes.",
    "Isolate subscriber exceptions with `try/catch` + `AggregateError`."
  ],
  rule: "Match by segment, sort a snapshot, bound sticky memory, and clean up `AbortSignal` both ways.",
  portal: {
    good: [
      "Two-pointer matcher (`*` = 1 seg, `**` = 0+ segs) avoids RegExp bugs and ReDoS.",
      "Sort snapshot by `(priority DESC, seq ASC)`, bound sticky `Map`, clean up `AbortSignal` on manual `unsub()`."
    ],
    code: {
      lang: "javascript",
      tags: ["architecture", "patterns", "events"],
      src: "if (signal?.aborted) return () => {};\n// on manual unsub:\nsignal?.removeEventListener('abort', onAbort);"
    }
  }
});
