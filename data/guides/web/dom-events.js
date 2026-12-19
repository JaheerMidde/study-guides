registerGuide("dom-events", {
  id: "dom-events",
  track: "web",
  order: 9,
  level: "Easy",
  title: "The DOM and events",
  concepts: ["dom", "events", "delegation", "security"],
  goal: "You will be able to read and update the live page tree safely, trace how every click travels through capture, target and bubble phases, use event delegation for dynamic lists, and avoid XSS and memory-leak traps. The running example is a task list with a Remove button on each row.",
  expects: "Interviewers expect you to know the difference between `target` and `currentTarget`, capturing vs bubbling, event delegation (and which events do not bubble), `preventDefault` vs `stopPropagation`, and why `textContent` beats `innerHTML` for user input.",
  ask: [
    "How do you find, create and update DOM elements safely?",
    "What are the capture, target and bubble phases of an event?",
    "What is event delegation, and when does it shine (or fail)?",
    "What is the difference between `preventDefault()` and `stopPropagation()`?"
  ],
  words: [
    ["DOM", "Document Object Model: the live tree of JS objects the browser builds from your HTML."],
    ["Node", "Any item in the DOM tree — elements (`<li>`), text inside them, or comments."],
    ["Selector query", "`document.querySelector(css)` finds the first match; `querySelectorAll` finds all matches."],
    ["`textContent`", "Reads or sets plain text inside an element safely without parsing HTML tags."],
    ["`innerHTML`", "Parses a string as live HTML — dangerous with untrusted text because scripts can execute (XSS)."],
    ["Event", "A browser signal that something happened, such as `click`, `input`, `submit` or `keydown`."],
    ["Event listener", "A callback registered via `el.addEventListener(type, handler, options)`."],
    ["Capture phase", "Phase 1: the event travels *down* from `window` → `document` → parents toward the clicked element."],
    ["Target phase", "Phase 2: the event arrives at the exact element where it began."],
    ["Bubble phase", "Phase 3: the event travels back *up* from the target through each parent to `window`."],
    ["`event.target`", "The deepest element where the event originally happened."],
    ["`event.currentTarget`", "The element whose event listener is currently executing."],
    ["Event delegation", "Attaching *one* listener on a parent container to handle events bubbling up from many children."],
    ["`preventDefault()`", "Cancels the browser's built-in action (such as following a link or reloading on form submit)."],
    ["`stopPropagation()`", "Stops the event travelling further along the capture/bubble path."],
    ["Passive listener", "Passing `{ passive: true }` promises you will not call `preventDefault()`, keeping touch/wheel scrolling smooth."],
    ["Layout thrashing", "Alternating style writes and layout reads in a loop, forcing the browser to recalculate geometry repeatedly."]
  ],
  like: [
    "Sending a message inside an apartment building",
    "Suppose a tenant in Flat 4B presses the intercom button.",
    [
      ["Capture phase", "is building security checking the call on the way *down* from the roof (`window`) → Floor 4 → Flat 4B."],
      ["Target phase", "is Flat 4B itself."],
      ["Bubble phase", "is the message echoing back *up* through Floor 4 → lobby (`<ul>`) → `document` → `window`."],
      ["Event delegation", "is placing **one** receptionist in the lobby (`<ul>`) instead of hiring a separate guard for every single flat door."],
      ["`event.target` vs `currentTarget`", "`target` is the exact flat that rang; `currentTarget` is the receptionist answering."]
    ]
  ],
  flow: [
    "User interacts with element",
    "Capture down (`window` → target)",
    "Fire at target element",
    "Bubble up (target → `window`)",
    "Delegated parent handles action"
  ],
  who: ["browser", "phase 1 (opt-in)", "phase 2", "phase 3 (default)", "one listener"],
  read: "Listeners added with normal `addEventListener('click', fn)` run during the bubble phase. Pass `{ capture: true }` only when a parent must intercept an event on the way *down*.",
  explain: [
    "The DOM is the browser's live representation of your HTML. Changing it with JavaScript immediately updates what visitors see — though changing it safely means setting `textContent` for user text rather than stitching strings into `innerHTML`.",
    "Most events travel in three phases: **capture** down, **target**, then **bubble** back up. Understanding that path unlocks **event delegation**: one listener on a `<ul>` handles 10,000 rows *and* automatically works for rows added later.",
    "For performance and cleanup, remember to remove listeners you no longer need (passing an `AbortController` `signal` makes cleanup one line!), mark scroll/touch listeners `{ passive: true }`, and batch DOM reads before writes."
  ],
  steps: [
    [
      "Find elements cleanly",
      "Use `document.getElementById('list')` for unique IDs, `querySelector('.card')` for the first CSS match, and `querySelectorAll('li')` for a static `NodeList`.",
      "Prefer scoped searches (`card.querySelector(...)`) over scanning the whole `document` when updating one widget."
    ],
    [
      "Create and update nodes safely",
      "Use `document.createElement()`, `textContent`, `classList.toggle()` and `element.append(...)`. Never drop untrusted user input into `innerHTML`.",
      "Writing `li.innerHTML = userInput` lets an attacker inject `<img src=x onerror=...>` and run arbitrary script in your users' browsers (XSS)."
    ],
    [
      "Attach listeners with `addEventListener`",
      "Call `el.addEventListener('click', handler)`. Never overwrite `el.onclick = ...` in shared code because a second assignment silently wipes out the first listener.",
      "`addEventListener` supports multiple listeners plus options like `once`, `capture`, `passive` and `signal`."
    ],
    [
      "Trace capture, target and bubble",
      "Every event travels down from `window` to `target`, fires on `target`, then bubbles back up through ancestors (unless the event does not bubble, like `focus` or `scroll`).",
      "Knowing the exact travel path tells you *which* listener fires first and why a click on a nested `<svg>` inside a `<button>` still triggers the button's listener."
    ],
    [
      "Distinguish `target` from `currentTarget`",
      "`event.target` is where the click began (for example an icon `<span>` *inside* the button). `event.currentTarget` is the element holding the listener (`<button>` or `<ul>`).",
      "Inside a delegated click handler, always call `event.target.closest('[data-action=\"remove\"]')` so clicks on inner icons still match the button!"
    ],
    [
      "Use event delegation for lists and dynamic rows",
      "Attach **one** listener on the stable parent (`#list`) instead of one per row.",
      "It cuts memory use dramatically on long lists and handles newly appended rows automatically with zero extra wiring."
    ],
    [
      "Use `preventDefault()` vs `stopPropagation()` carefully",
      "`preventDefault()` cancels the browser's default action (form reload, link jump). `stopPropagation()` stops the event climbing up to parent listeners.",
      "Reach for `stopPropagation()` sparingly — it can silently break analytics, dropdown outside-click listeners and keyboard handlers listening higher up the tree."
    ],
    [
      "Clean up listeners with `AbortController`",
      "Create `const ac = new AbortController();`, pass `{ signal: ac.signal }` to every related `addEventListener`, and call `ac.abort()` on teardown.",
      "One `ac.abort()` removes ten listeners at once — even anonymous arrow functions — preventing detached-DOM memory leaks."
    ]
  ],
  detail: {
    gives: "Clean DOM APIs plus event delegation give you safe XSS-resistant updates, fewer listeners, automatic support for dynamic items and simple teardown via `AbortController`.",
    not: "Delegation does not catch events that never bubble (like `focus`, `blur`, `mouseenter` or `scroll`) unless you listen in the capture phase or use bubbling equivalents (`focusin`/`focusout`).",
    seq: {
      at: 4,
      lanes: ["window / document", "Parent <ul>", "Target <button>"],
      rows: [
        ["Capture (down)", 0, 1, "capture listener (if opted in)"],
        ["Capture (down)", 1, 2, "arrives at target"],
        ["Target", 2, 2, "target's click listener runs"],
        ["Bubble (up)", 2, 1, "delegated click listener on <ul> runs"],
        ["Bubble (up)", 1, 0, "document / window listeners run"]
      ],
      read: "If the user clicks an icon `<span>` *inside* `<button>`, the target is the `<span>` — which is why `event.target.closest('button')` is essential."
    },
    code: {
      8: {
        lang: "javascript",
        src: "const ac = new AbortController();\nlist.addEventListener('click', onClick, { signal: ac.signal });\nwindow.addEventListener('resize', onResize, { signal: ac.signal });\n// Later, remove all listeners in one line:\nac.abort();"
      }
    }
  },
  tables: [
    {
      at: 6,
      title: "Do these events bubble?",
      head: ["Bubbles (delegation works directly)", "Does NOT bubble"],
      rows: [
        ["`click`, `dblclick`, `input`, `change`", "`focus` / `blur` (use `focusin` / `focusout` instead)"],
        ["`keydown`, `keyup`, `submit`, `reset`", "`mouseenter` / `mouseleave` (use `mouseover` / `mouseout`)"],
        ["`pointerdown`, `pointerup`, `contextmenu`", "`load`, `error`, `scroll` (use `{ capture: true }` if needed)"]
      ],
      note: "In React, synthetic events mostly simulate bubbling even for `focus` — which surprises people switching back to vanilla DOM."
    },
    {
      at: 7,
      title: "`preventDefault` vs `stopPropagation` vs `stopImmediatePropagation`",
      head: ["Method", "Stops browser default?", "Stops bubbling to parents?", "Stops other listeners on same element?"],
      rows: [
        ["`preventDefault()`", "Yes", "No", "No"],
        ["`stopPropagation()`", "No", "Yes", "No"],
        ["`stopImmediatePropagation()`", "No", "Yes", "Yes"]
      ],
      note: "Returning `false` from `addEventListener` does **nothing** in vanilla DOM (that only worked in old inline `onclick` and jQuery)."
    }
  ],
  more: {
    2: {
      trade: "Building large chunks with `document.createElement` is completely XSS-safe and readable; batch insertions with `DocumentFragment` or `append(...nodes)` when adding hundreds of rows at once."
    },
    5: {
      how: "Paste in the Console and click anywhere on this page to see the difference between `target` and `currentTarget`.",
      lang: "js",
      code: "document.addEventListener('click', e => {\n  console.log('target:', e.target.tagName, '| currentTarget:', e.currentTarget.nodeName);\n}, { once: true });",
      see: "`target` shows the exact inner tag you clicked (`SPAN`, `B`, `CODE`); `currentTarget` is `#document`."
    },
    7: {
      trade: "Marking `touchstart` and `wheel` listeners `{ passive: true }` stops the browser waiting on JS before scrolling, directly improving scroll smoothness on phones."
    }
  },
  staff: [
    "Reading layout (`offsetHeight`, `getBoundingClientRect()`) immediately after writing styles forces the browser into synchronous layout recalculation. In loops, batch **all reads first, then all writes** (or use `requestAnimationFrame`) to eliminate layout thrashing.",
    "Event delegation keeps listener counts flat across large lists and dynamic feeds — just check whether the event actually bubbles (using `focusin` for focus, capture phase when necessary) and guard inner child clicks with `.closest()`.",
    "Always mark non-cancelling `touchmove` / `wheel` listeners as `{ passive: true }` so your JS cannot stall the compositor thread while a user scrolls.",
    "Detached DOM nodes held alive by forgotten event listeners or closures are one of the most common SPA memory leaks. Tear down listeners systematically with `AbortController` and verify with DevTools Memory heap snapshots."
  ],
  deeper: {
    titles: [
      "Batch reads before writes (no thrashing)",
      "Delegation limits and `.closest()`",
      "Passive listeners for smooth scrolling",
      "Hunt detached-node memory leaks"
    ],
    next: ["xss", "js-basics", "async-js"]
  },
  practice: {
    title: "How teams keep DOM code fast and leak-free",
    after: 0,
    points: [
      ["Never trust `innerHTML` with user text", "Stick to `textContent`; if rich HTML is unavoidable, sanitise it with DOMPurify and pair with Trusted Types/CSP."],
      ["Use `data-action` hooks", "Keep JS event delegation tied to `data-action=\"remove\"` rather than fragile CSS styling classes like `.btn-red`."],
      ["Pass `{ signal }` everywhere", "Tie related window/document listeners to one `AbortController` per view or widget lifecycle."]
    ]
  },
  senior: {
    layers: {
      title: "DOM and event failures in production",
      head: ["Symptom", "Likely cause", "Fix"],
      rows: [
        ["User input executes `<script>` / `onerror`", "Inserted raw text via `innerHTML`", "Switch to `textContent` (or sanitise with DOMPurify)"],
        ["Clicking icon inside button does nothing", "Checked `e.target.matches('button')` instead of `.closest()`", "Use `e.target.closest('[data-action]')`"],
        ["Memory grows after route changes", "Listeners never removed, holding detached DOM nodes", "Remove with `AbortController.abort()`"],
        ["Delegated `focus` listener never fires", "`focus` does not bubble", "Use `focusin` or `{ capture: true }`"],
        ["Janky list animations / resizes", "Interleaved `offsetHeight` reads + style writes", "Batch all reads, then all writes"],
        ["Outside-click dropdown won't close", "Child called `stopPropagation()`", "Avoid unnecessary `stopPropagation()`; check `contains()`"]
      ],
      note: "The DOM is single-threaded and fast when you work *with* it: safe text insertion, one delegated listener, passive scroll hooks, clean teardown."
    },
    groups: [
      [
        "Avoiding layout thrashing",
        [
          ["Read phase → write phase", "Read all measurements (`getBoundingClientRect`) into variables first, then apply CSS/class changes together."]
        ]
      ],
      [
        "Keyboard & accessibility synergy",
        [
          ["Native events stay honest", "Listening to `submit` on `<form>` handles both button clicks and pressing `Enter` inside a text input automatically."]
        ]
      ]
    ],
    measure: [
      "**Event Listeners tab / `getEventListeners(el)`:** verify row count doesn't linearly multiply listener counts.",
      "**Heap snapshots:** navigate in and out of a view; filter for `Detached` to spot leaked nodes.",
      "**Performance panel:** look for purple `Forced reflow` warnings indicating layout thrashing."
    ],
    code: {
      lang: "js",
      src: "// Batch reads first, then writes (no forced reflow inside loop)\nconst heights = [...document.querySelectorAll('section')].map(el => el.offsetHeight);\nheights.forEach((h, i) => { console.log('section', i + 1, h, 'px'); });",
      see: "One single layout calculation followed by clean reads, instead of alternating read/write on every element."
    },
    add: "Senior engineers go beyond `querySelector` and `addEventListener`: they prevent XSS via `textContent`, handle inner click targets with `.closest()`, eliminate layout thrashing, use passive scroll listeners and `AbortController` teardown, and hunt detached DOM leaks in heap snapshots."
  },
  sources: [
    ["MDN: Introduction to the DOM", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction"],
    ["MDN: Event bubbling and capturing", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `<form id="add"><label>Task <input name="task" required></label> <button>Add</button></form>
<ul id="list"></ul>

<script>
  const list = document.getElementById('list');

  document.getElementById('add').addEventListener('submit', event => {
    event.preventDefault();                  // do not reload the page
    const li = document.createElement('li');
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.dataset.action = 'remove';
    li.append(event.target.task.value + ' ', remove); // added as text, not HTML
    list.append(li);
    event.target.reset();
  });

  // One listener covers every row, including rows added later
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-action="remove"]');
    if (button) button.closest('li').remove();
  });
</script>`,
  walk: [
    "Listening to `submit` (not button `click`) catches both clicking Add and pressing Enter in the input.",
    "`event.preventDefault()` stops the browser performing a full page reload.",
    "`li.append(text, remove)` inserts user input as safe plain text — `<script>` tags render literally as harmless characters.",
    "One click listener on `#list` handles every current and future row via event delegation.",
    "`event.target.closest('[data-action=\"remove\"]')` works even if the button later contains an icon `<span>` or `<svg>`."
  ],
  blocks: {
    main: ["html", "XSS-safe task list with event delegation"],
    intro: "Start with the full task list example, then inspect two small patterns: `AbortController` teardown and avoiding layout thrashing.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "remove anonymous listeners cleanly with AbortController",
        src: "function mount(el) {\n  const controller = new AbortController();\n  const opts = { signal: controller.signal };\n  el.addEventListener('click', () => console.log('clicked'), opts);\n  el.addEventListener('keydown', () => console.log('key'), opts);\n  return () => controller.abort(); // removes BOTH listeners at once\n}",
        notes: [
          "Previously you had to save named function references for `removeEventListener`.",
          "With `{ signal }`, anonymous arrow functions clean up reliably in a single `abort()` call."
        ]
      },
      {
        lang: "javascript",
        title: "batch reads before writes to prevent layout thrashing",
        src: "// BAD: alternates write → read → write → read (forces reflow each iteration)\n// for (const box of boxes) { box.style.width = (box.offsetWidth + 10) + 'px'; }\n\n// GOOD: read all first, then write all\nconst widths = boxes.map(box => box.offsetWidth);\nboxes.forEach((box, i) => { box.style.width = (widths[i] + 10) + 'px'; });",
        notes: [
          "Modern browsers queue style writes and compute layout once — unless you ask for a measurement like `offsetWidth` right after writing."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "phase", label: "Trace a click on <button> inside <ul>", options: ["1. Capture (window → ul → button)", "2. Target (button)", "3. Bubble (button → ul → window)"] }
    ],
    run: v => {
      if (v.phase.startsWith("1")) return "<b>Capture phase:</b> travels <i>down</i> from <code>window</code> → <code>document</code> → <code>&lt;ul&gt;</code> → <code>&lt;button&gt;</code>. Only listeners with <code>{ capture: true }</code> run here.";
      if (v.phase.startsWith("2")) return "<b>Target phase:</b> fires directly on the exact element clicked. Here <code>event.target === event.currentTarget</code>.";
      return "<b>Bubble phase:</b> travels back <i>up</i> through <code>&lt;ul&gt;</code> → <code>document</code> → <code>window</code>. Standard <code>addEventListener</code> and event delegation run here!";
    }
  },
  demos: [
    {
      title: "preventDefault() vs stopPropagation()",
      read: "Pick what you want to stop on an `<a href=\"/next\">` link inside a clickable card.",
      controls: [
        { id: "want", label: "Goal", options: ["Stop navigating to /next (still notify card)", "Stop card click firing (still navigate to /next)", "Stop both"] }
      ],
      run: v => {
        if (v.want.startsWith("Stop navigating")) return "Call <b><code>event.preventDefault()</code></b> only. The link stays put, and the event still bubbles to the card.";
        if (v.want.startsWith("Stop card")) return "Call <b><code>event.stopPropagation()</code></b> only. The browser follows <code>/next</code>, and the card listener never runs.";
        return "Call <b>both</b> <code>event.preventDefault()</code> and <code>event.stopPropagation()</code> (rarely needed — prefer separating controls!).";
      }
    }
  ],
  exercises: [
    [
      "Fix an XSS hole",
      "A greeting writes `el.innerHTML = 'Hello ' + userName;`. If `userName` is `<img src=x onerror=alert(1)>`, JavaScript runs. Fix it in one property change.",
      "Which property inserts raw characters without parsing HTML?",
      "`el.textContent = 'Hello ' + userName;`."
    ],
    [
      "Fix a delegated button click",
      "A `<ul>` click listener checks `if (e.target.tagName === 'BUTTON')`. Clicking the `<span>✕</span>` inside the button does nothing. Fix it.",
      "Walk up from `e.target` to the nearest matching ancestor.",
      "`const btn = e.target.closest('button'); if (btn && list.contains(btn)) { ... }`."
    ],
    [
      "Handle non-bubbling focus in delegation",
      "You add `form.addEventListener('focus', ...)` to validate fields as users move through a form, and nothing fires. Why, and what fixes it?",
      "Check the bubbling table above.",
      "`focus` does not bubble. Use `focusin` (which bubbles) or pass `{ capture: true }`."
    ]
  ],
  myths: [
    ["`event.target` and `event.currentTarget` are always the same.", "`target` is where the event started; `currentTarget` is the element holding the running listener."],
    ["All DOM events bubble up to `document`.", "Several important ones — `focus`, `blur`, `mouseenter`, `mouseleave`, `scroll`, `load` — do not bubble."],
    ["`preventDefault()` stops the event from bubbling up.", "It stops only the browser's built-in action; the event keeps bubbling unless `stopPropagation()` is called."],
    ["Returning `false` from `addEventListener` cancels the event.", "It does nothing in standard DOM `addEventListener`."],
    ["`innerHTML` is fine if you only render your own user's name.", "Users share profiles, titles and comments — someone else's browser runs that payload (stored XSS)."],
    ["Adding 5,000 individual click listeners is just as good as delegation.", "It wastes memory and misses newly inserted rows; one delegated listener handles all of them."]
  ],
  mistakes: [
    "Forgetting `.closest()` in delegated handlers, breaking clicks on child icons or spans.",
    "Calling `stopPropagation()` unnecessarily and breaking global Escape/outside-click handlers.",
    "Leaking `window`/`document` listeners when components unmount.",
    "Forgetting to listen to `submit` on `<form>` instead of `click` on the submit button."
  ],
  say: "The DOM is the live tree built from HTML. When an event fires, it travels down in the capture phase, hits the target, then bubbles back up. Event delegation puts one listener on a parent container using event.target.closest to handle current and future children — while noting events like focus do not bubble. I always use textContent over innerHTML for untrusted text, know preventDefault cancels browser actions while stopPropagation stops travel, and clean up listeners with AbortController.",
  follow: [
    "For performance I avoid layout thrashing by batching layout reads before style writes, mark scroll and touch listeners passive so they cannot block scrolling, and watch for detached DOM nodes retained by uncleaned listeners or closures in DevTools heap snapshots.",
    ["Difference between `event.target` and `event.currentTarget`?", "`target` is the deepest element that originated the event; `currentTarget` is the element whose listener is currently executing."],
    ["What if an event like `focus` doesn't bubble?", "Use its bubbling counterpart `focusin` (or `focusout` for `blur`), or attach the listener with `{ capture: true }`."],
    ["Why does `AbortController` beat `removeEventListener` for teardown?", "One `controller.abort()` removes every listener attached with `{ signal }` at once, including anonymous functions."],
    ["What is layout thrashing?", "Reading a layout property like `offsetHeight` right after writing a style inside a loop, forcing the browser to recalculate layout synchronously over and over."]
  ],
  check: [
    ["In what order do the three event phases run?", "Capture (down) → Target → Bubble (up)."],
    ["Why use `textContent` instead of `innerHTML` for user input?", "`textContent` inserts plain text safely without parsing HTML tags, preventing XSS script injection."]
  ],
  quiz: [
    ["Which property tells you which element holds the running listener?", "`event.currentTarget`."],
    ["Why use `.closest()` inside a delegated click listener?", "A click might land on a nested `<span>` or `<svg>` inside the button rather than the button itself."],
    ["Name one event that does NOT bubble.", "`focus`, `blur`, `mouseenter`, `mouseleave`, `scroll`, `load` or `error`."],
    ["What does `{ passive: true }` tell the browser?", "The listener will never call `preventDefault()`, allowing scrolling to proceed immediately without waiting on JS."]
  ],
  keys: [
    "Events travel: capture (down) → target → bubble (up).",
    "`target` is where it started; `currentTarget` is where the listener lives.",
    "Use event delegation + `.closest()` for dynamic lists; note `focus` doesn't bubble.",
    "Use `textContent` for text, never raw `innerHTML` with user input."
  ],
  moreKeys: [
    "Clean up groups of listeners in one call with `AbortController` (`{ signal }`).",
    "Batch DOM reads before writes and mark non-cancelling scroll/touch listeners `{ passive: true }`."
  ],
  rule: "Listen once high up when events bubble, insert text as text, and clean up every listener you attach.",
  portal: {
    good: [
      "An event travels down to the target (capture) and then back up (bubble).",
      "`event.target` is where it started. `event.currentTarget` is the element whose listener is running.",
      "`preventDefault` stops the browser’s own action, such as following a link. `stopPropagation` stops the event travelling.",
      "Use `textContent` for text. `innerHTML` with user input is an injection risk.",
      "Remove listeners you no longer need, or pass an `AbortController` signal."
    ],
    code: {
      lang: "html",
      tags: ["dom", "events", "delegation", "security"],
      src: "<form id=\"add\"><label>Task <input name=\"task\" required></label> <button>Add</button></form>\n<ul id=\"list\"></ul>\n\n<script>\n  const list = document.getElementById('list');\n\n  document.getElementById('add').addEventListener('submit', event => {\n    event.preventDefault();                  // do not reload the page\n    const li = document.createElement('li');\n    const remove = document.createElement('button');\n    remove.textContent = 'Remove';\n    remove.dataset.action = 'remove';\n    li.append(event.target.task.value + ' ', remove); // added as text, not HTML\n    list.append(li);\n    event.target.reset();\n  });\n\n  // One listener covers every row, including rows added later\n  list.addEventListener('click', event => {\n    const button = event.target.closest('[data-action=\"remove\"]');\n    if (button) button.closest('li').remove();\n  });\n</script>"
    }
  }
});
