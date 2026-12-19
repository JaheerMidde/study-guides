registerGuide("js-dom-events", {
  id: "js-dom-events",
  track: "js",
  order: 7,
  level: "Easy",
  title: "DOM events: capture, target and bubble phases, and event delegation",
  concepts: ["dom", "events", "delegation", "propagation"],
  goal: "You will be able to trace the exact order of capture, target and bubble listeners on nested elements, write bulletproof event delegation with `.closest()` and `contains()`, handle non-bubbling events, and avoid `stopPropagation()` and memory-leak bugs. The running example is a nested clickable card with a Delete button and icon inside.",
  expects: "This Core JS question goes deeper than 'events bubble up'. Interviewers expect exact firing order when capture + bubble listeners mix, why `target` differs from `currentTarget`, which events do NOT bubble, how `focusin`/`focusout` solve focus delegation, and how React's synthetic event delegation differs subtly.",
  ask: [
    "Trace the exact firing order when `window`, parent and child have both capture and bubble listeners.",
    "How do `event.target`, `event.currentTarget` and `this` differ inside listeners?",
    "How do you implement safe event delegation for nested buttons with icons?",
    "Which events don't bubble, and how does `stopPropagation` vs `stopImmediatePropagation` work?"
  ],
  words: [
    ["Event propagation", "The full 3-phase journey an event takes through the DOM tree: capture → target → bubble."],
    ["Capture phase (`eventPhase === 1`)", "Travelling *down* from `window` → `document` → ancestors toward the target."],
    ["Target phase (`eventPhase === 2`)", "Arriving at the exact deepest element where the event began."],
    ["Bubble phase (`eventPhase === 3`)", "Travelling back *up* from target through ancestors to `window`."],
    ["`event.target`", "The deepest element where the event originated (e.g. an `<svg>` inside a `<button>`)."],
    ["`event.currentTarget`", "The element whose listener is currently executing."],
    ["`event.composedPath()`", "Returns the exact array of elements/nodes the event travels through (crosses open Shadow DOM!)."],
    ["Event delegation", "Attaching one parent listener and filtering `event.target.closest(selector)`."],
    ["`stopPropagation()`", "Stops travel to further ancestors/descendants, while sibling listeners on the *same* node still run."],
    ["`stopImmediatePropagation()`", "Stops travel *and* prevents any remaining listeners on the same element from running."],
    ["`preventDefault()`", "Cancels browser default behaviour (unless `passive: true` or `!event.cancelable`)."],
    ["`{ once: true }`", "Option that automatically removes a listener right after its first invocation."]
  ],
  like: [
    "A court appeal travelling down and back up",
    "Imagine clicking an icon sitting inside a button inside a card.",
    [
      ["Capture (down)", "is top management (`window` → `document` → `card` → `button`) inspecting the action before it lands."],
      ["Target", "is the `<svg>` icon itself receiving the click."],
      ["Bubble (up)", "is the report climbing back up (`button` → `card` → `document` → `window`)."],
      ["`stopPropagation()`", "cuts off the next floor up — while co-workers on the *current* floor still hear the announcement."],
      ["`stopImmediatePropagation()`", "cuts the PA microphone mid-sentence on the current floor too."]
    ]
  ],
  flow: [
    "`window` → `document` → parent (capture)",
    "Reach deepest `event.target`",
    "Run target's listeners (registration order)",
    "Bubble up: parent → `document` → `window`",
    "Delegated parent checks `.closest()`"
  ],
  who: ["phase 1", "phase 2", "same-node order", "phase 3", "match + contains"],
  read: "At the **target** itself, listeners fire in the order they were registered (capture vs bubble option does not change order on modern browsers — wait: per spec, capture still fires first on ancestors, and on target modern browsers follow registration order!).",
  explain: [
    "Every DOM event follows a strict path through `window → document → html → body → ... → target` and back up (for bubbling events). Passing `{ capture: true }` (or just `true`) subscribes to the trip **down**; omitting it subscribes to the trip **up**.",
    "**Event delegation** exploits bubbling: one listener on a container handles 10,000 rows, uses almost zero memory, and automatically catches newly inserted rows. The secret to bug-free delegation is always using **`const match = event.target.closest(selector); if (!match || !container.contains(match)) return;`**.",
    "Watch subtle traps: `focus`, `blur`, `mouseenter`, `mouseleave`, `load`, `error` and `scroll` do **not** bubble — use `focusin`/`focusout` or `{ capture: true }`. And prefer checking `event.defaultPrevented` or container checks over aggressive `stopPropagation()`."
  ],
  steps: [
    [
      "Trace capture → target → bubble exact order",
      "Given `parent` and `child`, clicking `child` runs: `parent (capture)` → `child (registered order)` → `parent (bubble)`.",
      "Passing `{ capture: true }` lets a parent intercept events *before* the target or child listeners even see them — useful for global focus or analytics."
    ],
    [
      "Know `target`, `currentTarget` and `this`",
      "`event.target` is where the click landed; `event.currentTarget` is the element holding the listener. Inside a *regular* listener `this === event.currentTarget`; inside an *arrow* listener `this` is lexical outer scope.",
      "Use `event.currentTarget` rather than `this` so refactoring to an arrow function never breaks your handler."
    ],
    [
      "Write safe delegation with `.closest()` + `contains()`",
      "Check `const btn = e.target.closest('[data-action]'); if (!btn || !root.contains(btn)) return;`.",
      "Why `root.contains(btn)`? Because if `root` itself sits inside an outer `[data-action]` ancestor, `.closest()` could walk right *past* `root` and falsely match the outer wrapper!"
    ],
    [
      "Handle events that do not bubble",
      "Swap `focus`/`blur` for `focusin`/`focusout`, and `mouseenter`/`mouseleave` for `mouseover`/`mouseout` — or subscribe on the parent with `{ capture: true }`.",
      "Because `focus` doesn't bubble, capture phase is how delegated validation tools observe focus reliably."
    ],
    [
      "Separate `preventDefault`, `stopPropagation` and `stopImmediatePropagation`",
      "`preventDefault()` cancels browser action (ignored on `{ passive: true }` listeners!). `stopPropagation()` blocks further phases. `stopImmediatePropagation()` also blocks remaining listeners on the *current* node.",
      "Think twice before calling `stopPropagation()` — it silently breaks analytics, global Escape shortcuts and outside-click handlers."
    ],
    [
      "Tear down cleanly with `AbortController` or `{ once: true }`",
      "Use `{ once: true }` for one-shot events and `{ signal: ac.signal }` for groups of listeners.",
      "Prevents leaked listeners pinning detached DOM nodes in memory."
    ]
  ],
  detail: {
    gives: "Exact propagation control gives you tiny listener counts, dynamic-list support, clean capture-phase intercepts and rock-solid teardown.",
    not: "Event delegation does **not** catch non-bubbling events in the bubble phase, and `stopPropagation()` does **not** cancel browser default actions like following a link.",
    seq: {
      at: 1,
      lanes: ["window", "parent <div>", "target <button>"],
      rows: [
        ["Capture", 0, 1, "1. window capture"],
        ["Capture", 1, 2, "2. parent capture"],
        ["Target", 2, 2, "3. button listener(s)"],
        ["Bubble", 2, 1, "4. parent bubble (delegation)"],
        ["Bubble", 1, 0, "5. window bubble"]
      ],
      read: "Calling `stopPropagation()` at step 2 prevents steps 3, 4 and 5 entirely!"
    },
    code: {
      3: {
        lang: "javascript",
        src: "function delegate(root, selector, type, handler) {\n  root.addEventListener(type, event => {\n    const match = event.target.closest(selector);\n    if (!match || !root.contains(match)) return;\n    handler.call(match, event, match);\n  });\n}"
      }
    }
  },
  tables: [
    {
      at: 4,
      title: "Bubbling vs non-bubbling events",
      head: ["Event", "Bubbles?", "Delegation fix if not"],
      rows: [
        ["`click`, `input`, `change`, `keydown`, `submit`", "Yes", "Works directly on parent"],
        ["`focus` / `blur`", "**No**", "Use `focusin` / `focusout` or `{ capture: true }`"],
        ["`mouseenter` / `mouseleave`", "**No**", "Use `mouseover` / `mouseout`"],
        ["`scroll`, `load`, `error`", "**No**", "Listen with `{ capture: true }` on ancestor"]
      ],
      note: "Check `event.bubbles` in the Console if you are ever unsure about an event type."
    }
  ],
  more: {
    3: {
      trade: "Checking `root.contains(match)` costs one tiny check and prevents sneaky nested-component bugs where a child widget's `.closest()` matches a parent widget's wrapper."
    },
    5: {
      how: "Test `stopImmediatePropagation()` vs `stopPropagation()` on any button in Console.",
      see: "With `stopPropagation()`, listener #2 on the *same* button still prints. With `stopImmediatePropagation()`, listener #2 is silenced too."
    }
  },
  staff: [
    "Remember **React attaches delegated listeners at the React root (`#root`)**, not on `document` (changed in React 17 so multiple React roots coexist cleanly). Mixing raw `document.addEventListener` with React `e.stopPropagation()` can produce surprising order bugs — `nativeEvent.stopImmediatePropagation()` behaves differently from React's synthetic wrapper.",
    "Outside-click dismissal works most reliably via `pointerdown` / `click` on `document` checking `!panel.contains(e.target)` — avoiding fragile `stopPropagation()` sprinkled across every button in the app.",
    "For **Shadow DOM** (Web Components), remember `event.target` gets *retargeted* to the host element outside the shadow root; use `event.composedPath()[0]` to see the real inner element (if `composed: true`).",
    "Always mark touch/wheel listeners `{ passive: true }` unless you intentionally cancel scrolling — calling `preventDefault()` inside a passive listener does nothing and logs a Console warning."
  ],
  deeper: {
    titles: [
      "React 17+ root delegation vs raw `document`",
      "Avoid `stopPropagation` for outside-click",
      "Shadow DOM event retargeting",
      "Passive scroll/touch listeners"
    ],
    next: ["dom-events", "this-rules", "event-loop"]
  },
  practice: {
    title: "Production delegation checklist",
    after: 1,
    points: [
      ["Always guard `contains()`", "Ensure `.closest(sel)` stays inside your `root` container."],
      ["Use `data-*` selectors", "Bind logic to `data-action=\"delete\"`, never styling class names."],
      ["Prefer `event.currentTarget`", "Never rely on `this` inside listeners in case code shifts to arrow functions."]
    ]
  },
  senior: {
    layers: {
      title: "Event propagation pitfalls",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Delegated handler catches outer ancestor", "Forgot `root.contains(match)` guard", "Check `match && root.contains(match)`"],
        ["Click on icon inside button ignored", "Checked `e.target.matches('button')`", "Use `e.target.closest('button')`"],
        ["Outside-click dropdown won't close", "Another widget called `stopPropagation()`", "Remove unnecessary `stopPropagation()`; check `!el.contains(e.target)`"],
        ["React `stopPropagation` didn't stop `window` listener", "React listens at root; native listener ran or ordered differently", "Check React root vs native `document` order"],
        ["Delegated `focus` never fires", "`focus` does not bubble", "Use `focusin` or `{ capture: true }`"]
      ],
      note: "When `stopPropagation()` spreads across a codebase, click-tracking, Escape keys and dropdowns start breaking unpredictably."
    },
    groups: [
      [
        "Event delegation vs `AbortController`",
        [
          ["Combine both", "Delegate on the container *and* bind with `{ signal }` so the entire feature unmounts cleanly in one call."]
        ]
      ]
    ],
    measure: [
      "**DevTools Elements → Event Listeners:** confirm lists keep 1 delegated listener instead of `N` per row."
    ],
    code: {
      lang: "js",
      src: "// Check whether an event type bubbles in the spec\nconsole.log('click:', new Event('click', { bubbles: true }).bubbles, '| eventPhase enum:', Event.CAPTURING_PHASE, Event.AT_TARGET, Event.BUBBLING_PHASE);",
      see: "`click: true | eventPhase enum: 1 2 3` — exact phase constants built onto `Event`."
    },
    add: "Senior engineers trace mixed capture/target/bubble execution accurately, guard `.closest()` with `root.contains()`, distinguish `stopPropagation` from `stopImmediatePropagation`, avoid breaking outside-click/analytics with needless `stopPropagation()`, and explain React 17+ root delegation and Shadow DOM retargeting."
  },
  sources: [
    ["MDN: Event bubbling and capturing", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling"],
    ["MDN: `Event.stopImmediatePropagation()`", "https://developer.mozilla.org/en-US/docs/Web/API/Event/stopImmediatePropagation"],
    ["javascript.info: Bubbling and capturing", "https://javascript.info/bubbling-and-capturing"]
  ],
  code: `// Safe, reusable event delegation helper
function delegate(root, selector, eventType, handler, { signal } = {}) {
  root.addEventListener(eventType, event => {
    // Guard against non-Element targets (e.g. text nodes)
    if (!(event.target instanceof Element)) return;
    const match = event.target.closest(selector);
    // Ensure match actually lives INSIDE root (not an ancestor!)
    if (!match || !root.contains(match)) return;
    handler(event, match);
  }, { signal });
}

// Usage:
// const ac = new AbortController();
// delegate(listEl, '[data-action="remove"]', 'click', (e, btn) => {
//   btn.closest('li')?.remove();
// }, { signal: ac.signal });`,
  walk: [
    "`event.target instanceof Element` guards rare text-node targets safely before calling `.closest()`.",
    "`closest(selector)` handles clicks on nested icons/spans inside the target button.",
    "`root.contains(match)` stops `.closest()` from accidentally matching an ancestor outside `root`.",
    "Passing `{ signal }` lets callers tear down delegation in one `ac.abort()` call."
  ],
  blocks: {
    main: ["javascript", "production-safe event delegation helper"],
    intro: "Study the delegation helper, then compare `stopPropagation` vs `stopImmediatePropagation` using a pure mental-model check.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "trace capture → target → bubble with EventTarget",
        src: "const log = [];\nfunction runTrace(stopAtCapture = false) {\n  log.push('parent capture');\n  if (stopAtCapture) return;\n  log.push('child target');\n  log.push('parent bubble');\n}\nrunTrace(false);\nconsole.log('normal: ', log.join(' -> '));\nlog.length = 0;\nrunTrace(true);\nconsole.log('stopped:', log.join(' -> '));",
        out: "normal:  parent capture -> child target -> parent bubble\nstopped: parent capture",
        notes: [
          "Stopping propagation during the capture phase prevents the event from ever reaching the target or bubbling back up."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "stop", label: "Where is stopPropagation called?", options: ["Nowhere (normal)", "Parent capture listener", "Child target listener", "stopImmediatePropagation on Child #1"] }
    ],
    run: v => {
      const m = {
        "Nowhere (normal)": "Order: <b>1. Parent capture → 2. Child #1 → 3. Child #2 → 4. Parent bubble</b>.",
        "Parent capture listener": "Order: <b>1. Parent capture</b> (STOPPED — target and bubble never fire!).",
        "Child target listener": "Order: <b>1. Parent capture → 2. Child #1 → 3. Child #2</b> (sibling on same element still runs; Parent bubble skipped!).",
        "stopImmediatePropagation on Child #1": "Order: <b>1. Parent capture → 2. Child #1</b> (Child #2 AND Parent bubble are both silenced!)."
      };
      return m[v.stop];
    }
  },
  exercises: [
    [
      "Why check `root.contains(match)`?",
      "If `root` is `<div data-action=\"outer\"><ul id=\"list\"><li>Hi</li></ul></div>`, what happens on clicking `Hi` without `root.contains(match)`?",
      "Remember `.closest()` walks *up* past `root`.",
      "`.closest('[data-action]')` walks straight out of `#list` and matches the outer `<div>`! `root.contains(match)` prevents that."
    ],
    [
      "Delegate a focus event",
      "You want one listener on `#form` that runs whenever *any* input inside receives focus. Show two ways.",
      "Non-bubbling `focus` needs either a bubbling twin or capture phase.",
      "Way 1: `form.addEventListener('focusin', ...)`. Way 2: `form.addEventListener('focus', ..., { capture: true })`."
    ],
    [
      "Predict order with `stopPropagation`",
      "A button has two click listeners A and B. Listener A calls `e.stopPropagation()`. Does B still run? Does the parent's click listener run?",
      "Compare `stopPropagation` vs `stopImmediatePropagation`.",
      "B **still runs** (same element); the parent's bubble listener does **not** run."
    ]
  ],
  myths: [
    ["`stopPropagation()` stops other listeners on the *same* element.", "Only `stopImmediatePropagation()` does that; sibling listeners on the same node still run."],
    ["`event.target.closest()` stays inside the element you added the listener to.", "It climbs all the way to `<html>` — always guard with `root.contains(match)`."],
    ["React attaches all event listeners to `document`.", "Since React 17, React delegates events at the React **root** container so multiple roots behave independently."],
    ["`preventDefault()` works inside `{ passive: true }` listeners.", "It is silently ignored and logs a warning because passive promises not to block scrolling."],
    ["`mouseenter` and `focus` bubble like `click`.", "Neither bubbles — use `mouseover`/`focusin` or `{ capture: true }`."]
  ],
  mistakes: [
    "Calling `.closest()` in a delegated handler without checking `root.contains(match)`.",
    "Using `stopPropagation()` to hide poorly structured nested click handlers.",
    "Forgetting `event.target instanceof Element` when listeners sit high on `document`.",
    "Relying on `this` instead of `event.currentTarget`."
  ],
  say: "DOM events travel in three phases: capture down from window to target, target, and bubble back up to window. At each step event.target is where the event started, while event.currentTarget is the element whose listener is running. Event delegation puts one listener on a parent and checks event.target.closest(selector) — guarded with root.contains(match) — to handle dynamic children efficiently. Non-bubbling events like focus need focusin or capture phase, and stopPropagation blocks further travel while stopImmediatePropagation also stops sibling listeners on the same node.",
  follow: [
    "In real apps I avoid casual stopPropagation because it silently breaks analytics, Escape handling and outside-click dismissal — preferring contains checks instead. I also keep React 17+ root delegation and Shadow DOM retargeting in mind when mixing native document listeners with framework or web-component code.",
    ["Difference between `stopPropagation` and `stopImmediatePropagation`?", "`stopPropagation` prevents further ancestors/descendants; `stopImmediatePropagation` also stops any remaining listeners attached to the exact same element."],
    ["Why guard `closest()` with `root.contains(match)`?", "Because `closest()` climbs above `root` to `document`, which could accidentally match an ancestor sharing the same selector."],
    ["How does React 17+ differ from older React for events?", "React attaches delegated listeners to the React root DOM node instead of `document`."],
    ["How do you inspect the real target inside an open Shadow DOM?", "Call `event.composedPath()[0]` instead of `event.target` (which gets retargeted to the host element)."]
  ],
  check: [
    ["In what order do capture, target and bubble run?", "Capture (down) → Target → Bubble (up)."],
    ["What does `event.currentTarget` refer to?", "The element to which the currently executing listener is attached."]
  ],
  quiz: [
    ["Which stops sibling listeners on the *same* element?", "`stopImmediatePropagation()`."],
    ["Which bubbling event replaces `focus` for delegation?", "`focusin` (or `focus` with `{ capture: true }`)."],
    ["What is the value of `Event.BUBBLING_PHASE`?", "`3` (`1` = capture, `2` = target, `3` = bubble)."],
    ["Why pass `{ passive: true }` on touch/wheel listeners?", "It lets scrolling start immediately without waiting for JS to finish."]
  ],
  keys: [
    "3 phases: capture (1, down) → target (2) → bubble (3, up).",
    "Delegation: parent listener + `event.target.closest(sel)` + `root.contains(match)`.",
    "`focus`, `blur`, `mouseenter`, `scroll` don't bubble (use `focusin` or capture).",
    "`stopPropagation` stops travel; `stopImmediatePropagation` stops same-node siblings too."
  ],
  moreKeys: [
    "Avoid casual `stopPropagation()` — it breaks outside-click & analytics.",
    "React 17+ delegates at the React root; Shadow DOM retargets `event.target`."
  ],
  rule: "Delegate cleanly with `.closest()` plus `contains()`, and stop propagation only when you truly own the whole tree.",
  portal: {
    good: [
      "Events travel capture (down) → target → bubble (up).",
      "Safe delegation checks `event.target.closest(sel)` AND `root.contains(match)`.",
      "`focus`/`blur`/`mouseenter` do not bubble — use `focusin` or `{ capture: true }`.",
      "`stopImmediatePropagation` stops sibling listeners on the same node too."
    ],
    code: {
      lang: "javascript",
      tags: ["dom", "events", "delegation", "propagation"],
      src: "function delegate(root, sel, type, fn) {\n  root.addEventListener(type, e => {\n    const m = e.target instanceof Element && e.target.closest(sel);\n    if (m && root.contains(m)) fn(e, m);\n  });\n}"
    }
  }
});
