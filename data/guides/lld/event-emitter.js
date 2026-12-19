registerGuide("event-emitter", {
  id: "event-emitter",
  track: "lld",
  level: "Medium",
  title: "Design an event emitter",
  concepts: ["architecture"],
  goal: "You will be able to design a small, safe event emitter and discuss its edges.",
  expects: "The code is short, so the follow-ups matter: removing listeners, errors in one listener, and changes during an emit.",
  ask: ["Write an event emitter.", "How do you add `once`?", "What if a listener throws?"],
  words: [
    ["Listener", "A function that runs when an event happens."],
    ["Emit", "Announcing an event and calling its listeners."],
    ["Map", "A lookup from a key to a value."],
    ["Set", "A collection that keeps each value once."],
    ["Private field", "A class field starting with `#` that outside code cannot reach."],
    ["Publish / subscribe", "Senders announce events without knowing who listens."],
    ["Memory leak", "Memory that is kept although nothing needs it."]
  ],
  like: [
    "A newsletter",
    "The writer does not know the readers personally.",
    [
      ["`on`", "is subscribing."],
      ["`emit`", "is sending an issue to everybody on the list."],
      ["The returned function", "is the unsubscribe link."]
    ]
  ],
  flow: ["on(name, fn) stores fn", "emit(name, data) calls each one", "The returned function removes it"],
  read: "The first and last boxes are used by the reader, the middle one by the writer.",
  explain: [
    "You need `on`, `emit` and a way to stop listening. Ask about edge cases: duplicates, errors, and removing a listener during an emit.",
    "A Map from event name to a Set of functions is a clean start."
  ],
  steps: [
    [
      "Choose the storage",
      "Use a `Map` from event name to a `Set` of functions.",
      "Finding, adding and removing are all quick."
    ],
    [
      "Write `on`",
      "Add the function and return a way to remove it.",
      "The caller does not need to keep the original function around."
    ],
    [
      "Write `emit`",
      "Copy the set, then call each function with the data.",
      "A listener may remove itself while you are looping."
    ]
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
      at: 3,
      title: "Questions to settle first",
      head: ["Question", "Common choice"],
      rows: [
        ["Same function added twice?", "Keep it once, by using a `Set`"],
        ["A listener throws?", "Report it and carry on with the others"],
        ["Removed during an emit?", "The current round still finishes"],
        ["Nobody is listening?", "Do nothing"],
        ["Run only once?", "Remove it just before calling it"]
      ],
      note: "Asking these in the interview matters as much as the code."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const listeners = new Set();\nconst on = fn => { listeners.add(fn); return () => listeners.delete(fn); };\nconst emit = data => [...listeners].forEach(fn => fn(data));\nconst stop = on(d => console.log('A got', d));\non(d => console.log('B got', d));\nemit(1);\nstop();\nemit(2);",
      out: "A got 1\nB got 1\nB got 2",
      see: "After `stop()`, only B hears the second event.",
      trade: "Emitters keep parts independent, but it gets harder to see who reacts to what."
    }
  },
  staff: [
    "Decide the error rule on purpose. One broken listener usually should not stop the rest, but it must be reported.",
    "Type the event names and their data, so a wrong name fails when compiling.",
    "Emitters hide who calls whom. Keep them for real boundaries between parts."
  ],
  deeper: {
    titles: ["Errors", "Types", "Hidden links"],
    next: ["redux-flow", "custom-element", "two-sum"],
    fails: [
      ["Nobody unsubscribes", "Memory grows and handlers run twice", "Return an unsubscribe function and call it"],
      ["One listener throws", "Later listeners never run", "Catch and report each one"],
      ["Events set off events", "An endless loop", "Avoid emitting from inside a listener of the same event"]
    ]
  },
  practice: {
    title: "How teams use events",
    points: [
      [
        "Check what exists",
        "Browsers have `EventTarget` and Node has `EventEmitter`. Build your own only for a reason."
      ],
      ["Accept a signal", "Taking an `AbortSignal` lets one call remove many listeners at once."],
      ["Keep a list of events", "One file with every name and its data makes hidden links visible."]
    ]
  },
  senior: {
    check: "How to check your build",
    measure: [
      "Subscribe and unsubscribe many times. The number of listeners must return to zero.",
      "Remove a listener during an emit, and make one throw."
    ],
    add: "They settle the rules before coding: order, errors, duplicates and what happens during an emit."
  },
  sources: [
    ["MDN: EventTarget", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget"],
    ["Node: events", "https://nodejs.org/api/events.html"]
  ],
  code: "class Emitter {\n  #map = new Map();\n  on(name, fn) {\n    if (!this.#map.has(name)) this.#map.set(name, new Set());\n    this.#map.get(name).add(fn);\n    return () => this.#map.get(name).delete(fn);\n  }\n  emit(name, data) {\n    [...(this.#map.get(name) ?? [])].forEach(fn => fn(data));\n  }\n}",
  walk: [
    "`#map` is private, so nobody can change listeners from outside.",
    "`on` returns a function that removes exactly that listener.",
    "Spreading into an array takes a copy before calling anything."
  ],
  blocks: {
    main: ["javascript", "the class"],
    intro: "Write the class, then prove that unsubscribing works.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "use it",
        cont: true,
        src: "const shop = new Emitter();\nconst stop = shop.on('sold', item => console.log('sold:', item));\nshop.emit('sold', 'boots');\nstop();\nshop.emit('sold', 'hats'); // nobody is listening now",
        out: "sold: boots",
        notes: [
          "`stop` is the function that `on` returned.",
          "Emitting with no listeners does nothing, and that is usually what you want."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "n",
        label: "Times a component mounts",
        min: 1,
        max: 20,
        value: 5
      },
      {
        id: "c",
        label: "Unsubscribes on unmount?",
        options: ["No", "Yes"]
      }
    ],
    run: v => `With one instance on screen, one emit calls <b>${v.c === 'Yes' ? 1 : v.n}</b> handler(s)${v.c === 'No' && v.n > 1 ? '. The old ones are leaking' : ''}.`
  },
  demos: [],
  exercises: [
    [
      "Add `once`",
      "Write a `once(name, fn)` method for the class above.",
      "`on` already gives you a way to unsubscribe.",
      "`once(name, fn) { const stop = this.on(name, data => { stop(); fn(data); }); return stop; }` It stops before calling, so an emit inside `fn` cannot run it twice."
    ],
    [
      "Why copy?",
      "What could go wrong if `emit` looped over the live list?",
      "A listener might add another listener.",
      "A `Set` also visits items added during the loop, so a listener that subscribes a new one each time could run for ever. A copy fixes the list for this round."
    ]
  ],
  myths: [
    [
      "`emit` runs listeners later.",
      "In the usual version they run at once, one after another. Any delay is something you add."
    ],
    [
      "Listeners disappear by themselves.",
      "The emitter keeps them, and everything they refer to, until someone unsubscribes."
    ],
    [
      "Events always make code cleaner.",
      "They remove direct links, and also hide them. Inside one part, a plain function call is clearer."
    ]
  ],
  mistakes: ["No way to unsubscribe.", "Looping over the live collection while listeners change it."],
  say: "I keep a map of event names to sets of listeners. on returns an unsubscribe function, and emit calls a copy of the set. I would clarify error handling, once, and duplicate behaviour with the interviewer.",
  follow: [
    "The small decisions are what I would discuss. Should the same function be stored once or twice? If one listener throws, do the others still run? What happens if someone unsubscribes during an emit? I usually store it once, report the error and carry on, and finish the current round with a copy. In a real project I would first check whether EventTarget or a small library already does this.",
    [
      "How would you type it in TypeScript?",
      "Give the class a map from event names to data types. Then `on` and `emit` only accept known names with the right data."
    ],
    [
      "Should `emit` be async?",
      "Usually not. Running at once is easier to follow. If listeners do slow work, they can start it themselves."
    ],
    [
      "How do leaks happen here?",
      "The emitter holds the listener, and the listener holds whatever it uses. If nobody unsubscribes, none of it can be freed."
    ]
  ],
  check: [
    ["Why copy before calling?", "So changes during the emit do not affect this round."],
    ["What does a Set change?", "The same function is registered only once."]
  ],
  quiz: [
    [
      "Someone subscribes after the event was sent. Do they receive it?",
      "No. A plain emitter does not remember. You would have to store the last value yourself."
    ],
    [
      "What should `on` return, and why?",
      "A function that unsubscribes. The caller does not need to keep the name and the listener."
    ]
  ],
  keys: ["Map of names to Sets of functions.", "Always give a way to unsubscribe.", "Copy before you loop."],
  moreKeys: [],
  rule: "Every subscription needs a planned end.",
  portal: {}
});
