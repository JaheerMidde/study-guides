registerGuide("event-emitter", {
  id: "event-emitter",
  track: "lld",
  order: 1,
  level: "Medium",
  title: "Design an event emitter",
  concepts: ["low-level design", "events", "observer pattern", "memory leaks"],
  goal: "You will be able to design and write a small event emitter: let code subscribe to a named event, tell every subscriber when it happens, and handle the awkward cases that interviewers ask about next.",
  expects: "The basic code is short, so the follow-ups matter most: unsubscribing, `once`, a listener that throws, and listeners that change the list while it is being used. Ask about these before you write.",
  ask: [
    "Design an event emitter with on, off, once and emit.",
    "What happens if a listener throws an error?",
    "What if a listener removes itself during an emit?",
    "How would you stop listeners from leaking memory?"
  ],
  words: [
    ["Low-level design (LLD)", "Designing the classes and functions inside one part of a system."],
    ["Event", "A named thing that happened, such as 'saved'."],
    ["Listener", "A function that should run when the event happens. Also called a subscriber or handler."],
    ["Emit", "To announce that an event happened, so every listener is called."],
    ["Observer pattern", "One object keeps a list of interested functions and tells them about changes."],
    ["Coupling", "How much two parts depend on each other. An emitter lowers it, because the sender does not know who listens."],
    ["Map", "A JavaScript collection of key and value pairs. Here: event name to listeners."],
    ["Set", "A collection without duplicates that keeps insertion order."],
    ["Unsubscribe", "To stop listening. Returning a function for this is convenient."],
    ["Memory leak", "Memory that can never be freed, for example because a forgotten listener is still in the list."],
    ["Snapshot", "A copy taken at one moment, so later changes do not affect it."],
    ["Synchronous", "Running now, one after another, before the next line continues."]
  ],
  like: [
    "A school mailing list",
    "Parents add their address to the 'trips' list. The school sends one message and every parent on the list receives it. The school does not need to know them personally. A parent who moves away must be removed, or letters go to an empty house forever.",
    [
      ["The 'trips' list", "All listeners for one event name."],
      ["Adding an address", "`on('trips', fn)`."],
      ["Sending the message", "`emit('trips', data)`."],
      ["Letters to an empty house", "A listener that was never removed."]
    ]
  ],
  flow: [
    "1. `on(name, fn)` stores the function under the event name",
    "2. It returns a function that removes it again",
    "3. `emit(name, data)` copies the current listeners",
    "4. It calls each one, and one error does not stop the others",
    "5. Unsubscribed functions are never called again"
  ],
  who: ["Map of Sets", "return unsubscribe", "copy before calling", "isolate errors", "clean up"],
  read: "Subscribers add and remove functions. The sender only calls `emit`. Neither side imports the other, which is the whole point.",
  explain: [
    "An event emitter lets parts of a program talk without knowing about each other. A shopping cart can announce 'item added', and the header, the analytics code and a toast message can each react. The cart does not import any of them. That makes it easy to add or remove reactions later.",
    "The data structure decides most of the design. Use a `Map` from event name to a `Set` of functions. The Map avoids surprises with names like 'constructor' that exist on plain objects. The Set ignores the same function added twice, removes quickly, and keeps the order in which listeners were added. Say that choice out loud: Node's own `EventEmitter` allows the same function twice, so this is a decision, not a law.",
    "Then come the awkward cases. If a listener removes another one while you are looping, what should happen? Copying the list first gives a clear rule: everyone who was listening at the moment of the emit is called. If one listener throws, the others should normally still run, so catch the error and report it without hiding it. Finally, listeners are a classic cause of memory leaks. As long as the emitter lives, it keeps every function and everything that function refers to. Returning an unsubscribe function, or accepting an `AbortSignal`, makes cleaning up easy."
  ],
  steps: [
    ["Clarify the rules", "Ask: can the same function be added twice, is order important, and what happens on an error?", "It shows design thinking and prevents rewriting later."],
    ["Choose the structure", "Use `Map<string, Set<Function>>`, created when an event is first used.", "Adding and removing are fast, and event names are safe."],
    ["Write on and emit", "`on` adds and returns an unsubscribe function. `emit` calls a copy of the Set.", "The copy avoids problems when listeners change the list."],
    ["Add once", "Wrap the function: unsubscribe first, then call it.", "Unsubscribing first stops a second call if the listener emits the same event."],
    ["Isolate errors", "Use try/catch around each listener, and report errors afterwards.", "One broken listener must not break the others, and errors must not disappear."],
    ["Plan the clean-up", "Delete empty Sets, and support an `AbortSignal` so many listeners can be removed at once.", "It prevents leaks in long-running pages."]
  ],
  detail: {
    gives: "Parts that can work together without importing each other.",
    not: "It does not remember past events. Someone who subscribes late misses what came before.",
    seq: {
      at: 3,
      lanes: ["Reader", "Emitter", "Writer"],
      rows: [
        ["Subscribed", 0, 1, "on: news"],
        ["Subscribed", 2, 1, "emit: news"],
        ["Subscribed", 1, 0, "Calls your function"],
        ["After leaving", 0, 1, "Unsubscribe"],
        ["After leaving", 2, 1, "emit: news"]
      ],
      read: "After the unsubscribe, the second emit reaches nobody. Forgetting that message is how listeners leak."
    }
  },
  tables: [
    {
      at: 1,
      title: "Design choices to say out loud",
      head: ["Question", "Simple choice", "Other valid choice"],
      rows: [
        ["Same function added twice?", "Ignored (Set)", "Called twice (array), as in Node"],
        ["A listener throws?", "Others still run, errors are reported", "Stop at once, as in Node"],
        ["Listener added during emit?", "Runs from the next emit", "Runs now, with a risk of endless loops"],
        ["When do listeners run?", "Immediately", "Later, in a microtask"]
      ],
      note: "Either column can be right. Not having thought about it is the only wrong answer."
    }
  ],
  more: {
    3: {
      how: "What goes wrong if you loop over the live list:",
      lang: "js",
      code: "const run = (copyFirst) => {\n  const listeners = [];\n  const log = [];\n  const a = () => { log.push('a'); listeners.splice(listeners.indexOf(a), 1); }; // removes itself\n  const b = () => log.push('b');\n  listeners.push(a, b);\n  const list = copyFirst ? [...listeners] : listeners;\n  for (let i = 0; i < list.length; i++) list[i]();\n  return log.join(',');\n};\nconsole.log('live list:', run(false));\nconsole.log('copied list:', run(true));",
      out: "live list: a\ncopied list: a,b",
      see: "When `a` removed itself, `b` moved into its place and was skipped. The copy avoids this."
    }
  },
  staff: [
    "Once you're comfortable with the basics, make it type-safe in TypeScript: map each event name to its payload type, so a wrong payload is a compile error.",
    "Discuss when events are a bad idea. If the order matters or you need an answer back, a normal function call is clearer.",
    "Add a way to see what is happening, such as listener counts for each event or a debug log. Event-based code is hard to follow without it.",
    "In the browser, mention `EventTarget` and `AbortSignal`. The platform already gives you much of this."
  ],
  deeper: {
    titles: ["Type-safe events", "When not to use events", "Making events visible", "What the platform already offers"],
    next: ["typed-event-emitter", "pubsub-broker", "state-store-design"]
  },
  practice: {
    title: "Write it in ten minutes",
    after: 4,
    points: [
      ["Core", "`on`, `emit`, and the returned unsubscribe function."],
      ["Then", "`once` and safe errors."],
      ["Test", "A listener that removes itself, and one that throws."]
    ]
  },
  senior: {
    layers: {
      title: "Problems and their causes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["A listener is skipped", "The list changed during the loop", "Loop over a copy"],
        ["Memory grows on every page visit", "Listeners are never removed", "Call the unsubscribe function in cleanup"],
        ["One bug stops all reactions", "An error escaped from a listener", "try/catch for each listener"],
        ["`off` does nothing", "A different function object was passed", "Keep the reference, or use the returned function"]
      ],
      note: "`off(name, () => save())` can never work, because the arrow function is new each time."
    },
    groups: [["Extensions interviewers like", [
      ["Wildcard", "`on('*', fn)` receives every event. Useful for logging."],
      ["Replay", "New listeners receive the last value. This turns it into a small store."],
      ["Async emit", "Wait for all listeners with `Promise.allSettled`."]
    ]]],
    measure: ["Number of listeners for each event over time. It should not keep growing.", "Time spent inside one emit."],
    code: {
      lang: "js",
      src: "const set = new Set();\nconst on = (fn) => { set.add(fn); return () => set.delete(fn); };\nfor (let visit = 0; visit < 3; visit++) on(() => visit);\nconsole.log('listeners after 3 visits without cleanup:', set.size);",
      see: "`listeners after 3 visits without cleanup: 3`. Each visit leaves one behind."
    },
    add: "A strong answer asks about rules first, uses a Map of Sets, returns an unsubscribe function, calls a copy, isolates errors, and talks about leaks and when events are the wrong tool."
  },
  sources: [
    ["Node.js: Events", "https://nodejs.org/api/events.html"],
    ["MDN: EventTarget", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget"],
    ["Refactoring Guru: Observer pattern", "https://refactoring.guru/design-patterns/observer"]
  ],
  code: `class Emitter {
  #events = new Map();                          // name -> Set of functions

  on(name, fn, { signal } = {}) {
    if (signal?.aborted) return () => {};
    if (!this.#events.has(name)) this.#events.set(name, new Set());
    this.#events.get(name).add(fn);
    const off = () => this.off(name, fn);
    signal?.addEventListener('abort', off, { once: true });
    return off;                                 // easy to clean up
  }

  off(name, fn) {
    const listeners = this.#events.get(name);
    if (!listeners) return;
    listeners.delete(fn);
    if (listeners.size === 0) this.#events.delete(name); // leave nothing behind
  }

  once(name, fn) {
    const off = this.on(name, (data) => {
      off();                                    // remove first, then call
      fn(data);
    });
    return off;
  }

  emit(name, data) {
    const errors = [];
    for (const fn of [...(this.#events.get(name) ?? [])]) { // a copy
      try { fn(data); } catch (error) { errors.push(error); }
    }
    if (errors.length) throw new AggregateError(errors, \`\${errors.length} listener(s) failed for "\${name}"\`);
  }
}

const cart = new Emitter();
const stop = cart.on('added', (item) => console.log('header shows', item));
cart.once('added', (item) => console.log('first item ever:', item));
cart.emit('added', 'laptop');
stop();
cart.emit('added', 'mouse');                    // nobody is listening now`,
  walk: [
    "`on` creates the Set when needed, adds the function and returns a way to remove it. It also accepts an AbortSignal.",
    "`off` deletes empty Sets, so unused event names do not stay in memory.",
    "`once` removes itself before calling the function, so a nested emit cannot call it again.",
    "`emit` loops over a copy and collects errors, then throws them together at the end.",
    "The example prints two lines for the laptop and nothing for the mouse."
  ],
  blocks: {
    main: ["js", "Emitter with on, off, once and safe errors"],
    intro: "Check the three awkward cases:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "once, errors and late subscribers",
        src: "class Emitter {\n  #e = new Map();\n  on(n, f) { if (!this.#e.has(n)) this.#e.set(n, new Set()); this.#e.get(n).add(f); return () => this.#e.get(n)?.delete(f); }\n  once(n, f) { const off = this.on(n, (d) => { off(); f(d); }); return off; }\n  emit(n, d) { const errs = []; for (const f of [...(this.#e.get(n) ?? [])]) { try { f(d); } catch (e) { errs.push(e.message); } } return errs; }\n}\nconst bus = new Emitter();\nconst log = [];\nbus.once('save', () => log.push('once'));\nbus.on('save', () => { throw new Error('broken'); });\nbus.on('save', () => log.push('still runs'));\nconsole.log('errors:', bus.emit('save'));\nbus.emit('save');\nconsole.log(log);",
        out: "errors: [ 'broken' ]\n[ 'once', 'still runs', 'still runs' ]",
        notes: ["The broken listener did not stop the next one, and `once` ran only once."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "visits", label: "Times the user opens the page", min: 1, max: 20, value: 8 },
      { id: "cleanup", label: "Unsubscribe when leaving? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const n = v.cleanup ? 1 : v.visits;
      return `<b style='color:${n > 1 ? "#f87171" : "#4ade80"}'>${n} listener${n > 1 ? "s" : ""}</b> now run on each event. ${n > 1 ? `${n - 1} belong to pages that are already closed.` : "Nothing is left behind."}`;
    }
  },
  exercises: [
    ["Why does off fail?", "`bus.on('x', () => save()); bus.off('x', () => save());` Why is the listener still there?", "Are these the same function?", "They are two different function objects. Save the function in a variable, or use the function returned by `on`."],
    ["Add a wildcard", "Let `on('*', fn)` receive every event.", "Change emit.", "In `emit`, loop over the listeners for `name` and then those for `'*'`, passing the name and the data."],
    ["Event or function call?", "The checkout needs the tax amount before it continues. Should it emit 'calculateTax'?", "Does the sender need an answer?", "No. Call a function and use its result. Events are for announcing, not for asking."]
  ],
  myths: [
    ["Listeners run later, in the background.", "In this design, and in Node, they run immediately, one after another."],
    ["Events always make code cleaner.", "They hide who reacts to what. Use them where that freedom is useful."],
    ["A plain object is as good as a Map.", "Names such as 'constructor' already exist on plain objects."],
    ["Late subscribers receive earlier events.", "Not unless you add replay."],
    ["The garbage collector removes old listeners.", "It cannot, as long as the emitter still holds them."]
  ],
  mistakes: [
    "No way to unsubscribe.",
    "Looping over the live collection while listeners change it.",
    "Letting one error stop every other listener.",
    "Hiding errors completely."
  ],
  say: "I'd first ask about the rules: duplicates, order and errors. Then I'd use a Map from event name to a Set of functions. Map keeps names like constructor safe, and Set gives fast removal and ignores duplicates. on adds the function and returns an unsubscribe function, because passing the same function to off later is easy to get wrong. emit loops over a copy, so a listener can remove itself without another being skipped. Each call is in a try/catch, so one broken listener doesn't stop the rest, and I report the errors at the end instead of hiding them. once removes itself before calling the function. For memory, I delete empty sets and support an AbortSignal, because forgotten listeners are a common leak. I'd use events to announce something that happened. If I need an answer or a fixed order, a normal function call is clearer.",
  follow: [
    "If there is time, offer types: each event name mapped to its payload.",
    ["What does Node do differently?", "It allows the same listener twice, stops at the first error, and treats an 'error' event without a listener as a crash."],
    ["How would you support async listeners?", "Collect the returned promises and wait with `Promise.allSettled`."],
    ["How do you find leaks?", "Track the number of listeners, and warn when it passes a limit, as Node does at more than 10."],
    ["How is this different from pub/sub?", "Here the subscriber holds the emitter itself. In pub/sub, a broker sits between both sides."]
  ],
  check: [
    ["Why does emit loop over a copy?", "So listeners can add or remove others without any being skipped."],
    ["Why return an unsubscribe function from on?", "It always removes the right function, which makes cleanup easy."]
  ],
  quiz: [
    ["Which data structure fits best here?", "A Map from event name to a Set of functions."],
    ["Why should once remove itself before calling the function?", "So a nested emit cannot call it a second time."],
    ["What happens to someone who subscribes late?", "They miss earlier events, unless you add replay."],
    ["When is a function call better than an event?", "When you need an answer or a fixed order."]
  ],
  keys: [
    "Map of names to Sets of functions.",
    "`on` returns an unsubscribe function.",
    "Loop over a copy and isolate errors.",
    "Every subscription needs a planned end."
  ],
  moreKeys: ["Use events to announce, not to ask.", "The platform has `EventTarget` and `AbortSignal`."],
  rule: "Announce to whoever is listening, call a copy of the list, and always offer a way out.",
  portal: {
    good: [
      "`Map<name, Set<fn>>`. `on` returns an unsubscribe function, `emit` loops over a copy, and `once` removes itself first.",
      "Put try/catch around each listener and report the errors. Clean up to avoid leaks.",
      "Use events to announce. Call a function when you need an answer."
    ],
    code: { lang: "js", tags: ["low-level design", "events"], src: "on(name, fn) {\n  if (!this.map.has(name)) this.map.set(name, new Set());\n  this.map.get(name).add(fn);\n  return () => this.map.get(name)?.delete(fn);\n}\nemit(name, data) {\n  for (const fn of [...(this.map.get(name) ?? [])]) fn(data);\n}" }
  }
});
