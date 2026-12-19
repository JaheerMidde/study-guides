registerGuide("event-delegation-helper", {
  id: "event-delegation-helper",
  track: "vanilla",
  order: 4,
  level: "Easy",
  title: "Event Delegation Helper",
  concepts: ["dom", "events", "performance", "accessibility"],
  goal: "You will be able to write a **reusable, memory-safe `delegate(container, eventType, selector, handler)` helper** — correctly handling **nested child clicks with `closest()`**, **container boundary checks (`container.contains`)**, **non-bubbling events (`focus`/`blur` → `focusin`/`focusout` or capture)**, **`AbortSignal` cleanup**, and **dynamic list items**.",
  expects: "Very common frontend coding prompt. Basic solutions check `e.target.matches(selector)` (which **breaks** when a user clicks an `<svg>` or `<span>` inside the button!). Using **`closest()` + `container.contains(match)` + cleanup function** immediately sets you apart.",
  ask: [
    "Write a reusable `delegate(root, type, selector, handler)` helper.",
    "Why does `e.target.matches('button')` fail when a button contains an icon `<span>` or `<svg>`?",
    "Why must you check `root.contains(matchedEl)` after `closest()`?",
    "How do you delegate events that don't bubble, like `focus`, `blur`, or `mouseenter`?"
  ],
  words: [
    ["Event delegation", "Attaching **one** listener on a parent container instead of 10,000 individual listeners on every row/button."],
    ["Event bubbling", "Phase where an event fires on the clicked target, then walks **up** through ancestors (`svg → button → li → ul → document`)."],
    ["`e.target` vs `e.currentTarget`", "`e.target` is the deepest element clicked (maybe an icon!); `e.currentTarget` is the element holding the listener (`ul`)."],
    ["`el.closest(selector)`", "Walks **up** from `el` (including `el` itself) returning the nearest ancestor matching `selector`, or `null`."],
    ["`container.contains(el)`", "Crucial guard ensuring `closest()` didn't walk **past** the container and match an outer wrapper on the page!"],
    ["`matchedTarget`", "The element returned by `closest()` — what your handler should treat as the clicked item (passed as `this` and/or 2nd arg)."],
    ["Non-bubbling events", "Events like `focus`, `blur`, `mouseenter`, `mouseleave`, `load` — they do **not** bubble up to parents!"],
    ["`focusin` / `focusout`", "Bubbling equivalents of `focus` / `blur` — work seamlessly with normal event delegation."],
    ["Capture phase (`{ capture: true }`)", "Listening on the way **down** from `root → target` — lets you delegate even non-bubbling events like `blur` or `error`!"],
    ["`AbortController` / `signal`", "Modern DOM way to detach one or many event listeners cleanly via `controller.abort()`."],
    ["Dynamic elements", "Items appended later (infinite scroll, AJAX rows) work **automatically** with zero extra listener setup!"],
    ["Shadow DOM retargeting", "Across a Shadow DOM boundary, `e.target` gets retargeted to the shadow host unless you inspect `e.composedPath()`."]
  ],
  like: [
    "One receptionist for a 500-room hotel",
    "This explains why event delegation saves memory and handles new rooms automatically.",
    [
      ["Without delegation", "Hiring **500 separate receptionists** — one sitting outside every single door (and hiring another whenever a room is added!)."],
      ["With delegation", "**One** receptionist at the lobby desk (`ul`) checking which room key the request came from (`closest('li')`)."],
      ["`container.contains(match)`", "Making sure the receptionist doesn't answer mail meant for the building **across the street** (`header`/`body` outside `ul`)!"]
    ]
  ],
  flow: [
    "Attach 1 listener on `container`",
    "Event bubbles up from `e.target`",
    "Guard `e.target instanceof Element` (skip text nodes)",
    "Find `const match = e.target.closest(selector)`",
    "Guard `match && container.contains(match)` -> invoke handler"
  ],
  who: ["1 listener", "`closest()`", "`contains()`", "dynamic rows", "`cancel()`/`signal`"],
  read: "Attach **one** listener on the parent, find the item with **`e.target.closest(selector)`**, verify **`container.contains(match)`**, and return a cleanup function.",
  explain: [
    "On a 1,000-row table with 3 buttons per row, naive code attaches **3,000 click listeners** — and must attach 3 more every time a new row renders. **Event delegation** attaches **1 single listener** on the parent (`<ul>` / `<tbody>`), letting clicks **bubble up** from any child — including rows added 10 minutes later!",
    "The #1 bug in interviews is checking **`e.target.matches('button.delete')`**. When a button contains `<svg>` or `<span>Delete</span>`, clicking the icon makes `e.target` the `<svg>`, NOT the `<button>` — so `.matches('button.delete')` silently returns `false`! Always use **`e.target.closest(selector)`** instead (and guard `e.target instanceof Element` because clicks/events can originate on `document` or text nodes).",
    "The #2 bug is **forgetting `container.contains(match)`**: `closest('.card')` walks all the way up to `<html>`! If the container sits *inside* an outer `.card`, clicking blank space inside the container wrongly matches the **outer** `.card`. Always verify `match && container.contains(match)`!"
  ],
  steps: [
    [
      "Attach one listener to `container` (support `options` / `signal`)",
      "Store the exact wrapper `listener(e)` so you can cleanly remove it with `removeEventListener` (or pass `{ signal }` for `AbortController` cleanup!).",
      "Always return an `unsubscribe()` function so callers never leak listeners."
    ],
    [
      "Guard non-Element targets",
      "Check `if (!(e.target instanceof Element)) return;` (some events like custom/text-node dispatches or `error` don't have `.closest()`).",
      "Prevents cryptic `TypeError: e.target.closest is not a function` crashes."
    ],
    [
      "Use `e.target.closest(selector)` (NOT `matches`!)",
      "Handles clicks on nested `<span>`, `<strong>`, `<img>`, or `<svg>` icons inside the target button/link seamlessly.",
      "Bonus tip: `<svg>` icons inside buttons should often have `pointer-events: none` too, though `closest()` already protects you."
    ],
    [
      "Verify `container.contains(match)`!",
      "If `container` itself is nested *inside* another element matching `selector`, `closest()` walks right past `container` to that ancestor.",
      "`if (!match || !container.contains(match)) return;` keeps delegation strictly scoped inside `container`."
    ],
    [
      "Invoke handler with clear receiver & matched element",
      "Call `handler.call(match, e, match)` so both classic `this` AND modern arrow functions `(e, btn) => ...` have the matched element immediately.",
      "Don't confuse `e.target` (maybe the `<svg>` icon) with `match` (the actual `<button>`!)."
    ],
    [
      "Handle non-bubbling events & `stopPropagation` caveats",
      "Use `focusin`/`focusout` instead of `focus`/`blur`, or pass **`{ capture: true }`** for events like `blur`/`load`/`error` that never bubble.",
      "Remember: if a child element calls `e.stopPropagation()`, a bubbling delegated listener on the parent will **never** see it!"
    ]
  ],
  detail: {
    gives: "O(1) memory overhead regardless of list size, zero re-wiring for dynamically inserted DOM rows, and clean unmount teardown.",
    not: "Delegation does **not** catch events stopped early by `e.stopPropagation()`, and normal bubbling listeners will **not** catch non-bubbling events (`focus`, `blur`, `mouseenter`, `load`)."
  },
  tables: [
    {
      at: 3,
      title: "Naive `matches()` vs Production `closest()` + `contains()`",
      head: ["Scenario", "`e.target.matches(sel)`", "`closest(sel)` + `contains()`"],
      rows: [
        ["Click directly on `<button>`", "Works", "Works"],
        ["Click `<svg>` icon inside `<button>`", "**Breaks!**", "**Works!**"],
        ["Outer `.card` wraps `container`", "Matches if direct", "**Safely ignored!**"],
        ["Dynamically added `<li>` row", "Works", "**Works automatically!**"],
        ["`e.target` is a Text node / `document`", "**Throws TypeError**", "**Safely guarded!**"]
      ],
      note: "Always pair `closest()` with `container.contains()` — it is a 1-line check that prevents a sneaky ancestor bug."
    },
    {
      at: 5,
      title: "Non-bubbling events cheat sheet",
      head: ["Does NOT bubble", "Delegation fix"],
      rows: [
        ["`focus` / `blur`", "Use **`focusin` / `focusout`** (or `{ capture: true }`)"],
        ["`mouseenter` / `mouseleave`", "Use `mouseover` / `mouseout` + check `relatedTarget`"],
        ["`load` / `error` (images)", "Use **`{ capture: true }`** on parent"]
      ],
      note: "Note that `mouseenter` and `focus` don't bubble by design — capture phase catches every single one on the way down!"
    }
  ],
  more: {
    4: {
      how: "Simulate why `container.contains(match)` prevents matching an outer ancestor in plain Node JS:",
      lang: "js",
      code: "const outerCard = { id: 'outer-card' };\nconst list = { id: 'ul', contains: (el) => el === list || el === item };\nconst item = { id: 'li-1' };\nfunction check(container, match) {\n  return Boolean(match && container.contains(match));\n}\nconsole.log('Clicking item inside ul:', check(list, item));\nconsole.log('Clicking blank space matching outerCard:', check(list, outerCard));",
      out: "Clicking item inside ul: true\nClicking blank space matching outerCard: false",
      see: "Without `container.contains(match)`, clicking blank space inside `<ul>` would wrongly trigger `outerCard`'s handler!"
    }
  },
  staff: [
    "In **event-heavy libraries**, pass `{ signal }` from `AbortController` — one `controller.abort()` removes **every** delegated listener in a component cleanly without keeping individual unsubscribe callbacks.",
    "Remember **`stopPropagation()`**: third-party dropdown/modal widgets often call `e.stopPropagation()` on clicks, silently starving delegated analytics/close-on-outside-click handlers. Avoid scattering `stopPropagation()` arbitrarily!",
    "Inside **Web Components / Shadow DOM**, `e.target` is retargeted to the shadow host outside the boundary — use `e.composedPath()[0]` when delegating across shadow roots.",
    "Keep **semantic HTML + keyboard accessibility**: delegating `click` on `<div class='item'>` breaks `Enter`/`Space` and screen readers — always delegate onto real `<button>` or `<a>` elements!"
  ],
  deeper: {
    titles: [
      "`AbortController` signal for unified listener teardown",
      "`focusin`/`focusout` vs `{ capture: true }` for non-bubbling events",
      "Shadow DOM event retargeting & `composedPath()`",
      "Why scattered `e.stopPropagation()` breaks app-wide delegation"
    ],
    next: ["dom-events", "js-dom-events", "accessibility-basics"]
  },
  practice: {
    title: "Using `delegate()` cleanly",
    after: 1,
    points: [
      ["Always return cleanup", "Call the returned `off()` function (or abort `signal`) when tearing down."],
      ["Use real `<button>` elements", "Free keyboard (`Enter`/`Space`), focus ring and screen-reader support."],
      ["Pass `data-*` attributes", "Read `btn.dataset.id` cleanly inside the handler instead of parsing text content."]
    ]
  },
  senior: {
    layers: {
      title: "Production `delegate()` checklist",
      head: ["Concern", "Handled by"],
      rows: [
        ["Nested icon/span clicks", "`e.target.closest(selector)`"],
        ["Escaping container bounds", "`match && container.contains(match)`"],
        ["Non-Element target safety", "`e.target instanceof Element`"],
        ["Non-bubbling events", "`focusin`/`focusout` or `{ capture: true }`"],
        ["Cleanup / leak prevention", "Returned `off()` function + optional `AbortSignal`"],
        ["Arrow-function friendly", "`handler.call(match, e, match)` passes matched element both ways"]
      ],
      note: "Passing **`match` as the 2nd parameter** avoids forcing arrow functions to read `this` (which arrow functions ignore!)."
    },
    groups: [
      [
        "Why not `matches()`?",
        [
          ["Nested DOM markup", "`<button data-act='del'><svg/></button>` — clicking the icon makes `e.target === <svg>`, NOT `<button>`."]
        ]
      ]
    ],
    measure: [
      "**DevTools check:** Memory tab or `getEventListeners(ul)` confirms **1** listener instead of `N`."
    ],
    code: {
      lang: "js",
      src: "const has = (containerSet, el) => containerSet.has(el);\nconsole.log('inside:', has(new Set(['btn1', 'btn2']), 'btn1'), '| outside:', has(new Set(['btn1', 'btn2']), 'page-header'));",
      see: "`inside: true | outside: false` — containment check keeps delegation strictly scoped."
    },
    add: "Senior engineers defend all **4 classic edge cases** (`closest()` for nested icons, `container.contains()` boundary check, `instanceof Element` safety, and `focusin`/capture for non-bubbling events), support **`AbortSignal` teardown**, and warn about **`stopPropagation()`** and **Shadow DOM retargeting**."
  },
  sources: [
    ["MDN: `Element.closest()`", "https://developer.mozilla.org/en-US/docs/Web/API/Element/closest"],
    ["MDN: `Node.contains()`", "https://developer.mozilla.org/en-US/docs/Web/API/Node/contains"],
    ["MDN: EventTarget `addEventListener` (`capture` & `signal`)", "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener"]
  ],
  code: `function delegate(container, eventType, selector, handler, options = {}) {
  const listener = (event) => {
    // 1. Guard non-Element targets (e.g. text nodes, document)
    if (!(event.target instanceof Element)) return;

    // 2. Walk up from target (handles clicks on <svg>/<span> inside <button>!)
    const match = event.target.closest(selector);

    // 3. Ensure match is actually INSIDE container (don't escape to outer ancestors!)
    if (!match || !container.contains(match)) return;

    // 4. Call with both \`this\` (classic) and 2nd arg (arrow-function friendly)
    handler.call(match, event, match);
  };

  container.addEventListener(eventType, listener, options);

  // Clean unsubscribe helper (also works alongside options.signal!)
  return () => container.removeEventListener(eventType, listener, options);
}

// Usage:
// const stop = delegate(document.querySelector('#todo-list'), 'click', 'button[data-delete]', (e, btn) => {
//   console.log('Delete todo:', btn.dataset.delete);
// });
// stop(); // cleanup!`,
  walk: [
    "`event.target instanceof Element` prevents crashes if an event originates on a non-Element node.",
    "`event.target.closest(selector)` handles nested icons (`<svg>`, `<span>`) inside buttons and links automatically.",
    "`container.contains(match)` ensures `closest()` never matches an ancestor *outside* the delegated container.",
    "`handler.call(match, event, match)` supports both regular functions (`this`) and arrow functions (`(_, btn) => ...`)."
  ],
  blocks: {
    main: ["javascript", "Reusable delegate() helper"],
    intro: "Note how `capture: true` lets the exact same helper delegate non-bubbling events too:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Delegating non-bubbling events (blur / image error)",
        src: "// Option A: use bubbling twin\ndelegate(form, 'focusout', 'input[required]', (e, input) => validate(input));\n\n// Option B: pass { capture: true } for events with no bubbling twin\ndelegate(gallery, 'error', 'img', (e, img) => { img.src = '/fallback.png'; }, { capture: true });",
        notes: [
          "Remember `removeEventListener` must receive the same `capture` flag — our closure passes `options` to both `addEventListener` and `removeEventListener`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "rows", label: "Number of rows in list", min: 10, max: 5000, step: 10, value: 1000 },
      { id: "buttonsPerRow", label: "Buttons per row", min: 1, max: 5, value: 3 }
    ],
    run: v => {
      const naive = v.rows * v.buttonsPerRow;
      return `• Without delegation: <b>${naive.toLocaleString()} listeners</b> (must re-bind every new row!)<br>
        • With <code>delegate()</code>: <b>1 listener</b> (${naive.toLocaleString()}× fewer, handles dynamic rows free!)`;
    }
  },
  exercises: [
    [
      "Why does `e.target.matches('.btn')` fail?",
      "Markup: `<button class='btn'><svg>...</svg> Save</button>`. User clicks the `<svg>`. What is `e.target` and what does `matches('.btn')` return?",
      "Deepest clicked node.",
      "`e.target` is the `<svg>`, so `e.target.matches('.btn')` returns **`false`**! Use `e.target.closest('.btn')`."
    ],
    [
      "Catch the sneaky `closest()` bug",
      "`<div class='card'><ul id='list'><li class='item'>A</li></ul></div>`. You delegate `delegate(list, 'click', '.card', fn)`. What happens if someone clicks blank space in `#list` without `contains()`?",
      "How far up does `closest()` walk?",
      "`closest('.card')` walks straight out of `#list` and matches the **outer** `<div class='card'>`! `list.contains(match)` blocks it."
    ],
    [
      "Delegate `blur` on a dynamic form",
      "A form adds new `<input>` fields dynamically. You want validation when any field loses focus. Give two working delegation solutions.",
      "Bubbling twin or phase.",
      "Either listen for **`focusout`** (bubbles!) OR listen for `blur` with **`{ capture: true }`**."
    ]
  ],
  myths: [
    ["`e.target.matches(selector)` is enough for button click delegation.", "Breaks whenever a button contains an icon `<span>`/`<svg>` — always use **`closest()`**!"],
    ["`closest()` stops automatically at the element holding the listener.", "No! It walks all the way to `<html>` — always check **`container.contains(match)`**."],
    ["All DOM events bubble, so delegation always works with default options.", "`focus`, `blur`, `mouseenter`, `mouseleave`, `load`, `error` do **not** bubble."],
    ["Removing a `capture: true` listener works with `removeEventListener(type, fn)` (no flag).", "Capture mismatch silently leaves the listener attached — pass the exact same `capture` flag!"],
    ["Using delegation on `<div class='btn'>` is fine for buttons.", "Breaks keyboard (`Enter`/`Space`) and screen readers — always use real `<button>` elements."]
  ],
  mistakes: [
    "Using `e.target.matches()` instead of `e.target.closest()`.",
    "Forgetting `container.contains(match)` after `closest()`.",
    "Forgetting `options` (`capture` flag) in `removeEventListener`.",
    "Trying to delegate `blur` or `focus` in the bubble phase instead of `focusout`/`focusin`."
  ],
  say: "Event delegation attaches one listener to a container instead of thousands on individual rows, saving memory and supporting dynamically added elements automatically. Inside the listener I guard e.target instanceof Element, locate the intended target with e.target.closest(selector) so clicks on nested icons or spans still match, and verify container.contains(match) so closest cannot escape to an outer ancestor. I pass match both as this and as a second argument for arrow functions, return a cleanup function matching the exact capture options, and handle non-bubbling events like blur with focusout or capture: true.",
  follow: [
    "In modern apps I also support passing an AbortSignal in options so one controller.abort() cleans up every listener in a module, and I remind teams that child stopPropagation() calls or Shadow DOM retargeting can hide events from a parent delegate.",
    ["Why check `container.contains(match)`?", "`closest()` walks all the way up to `<html>`; without `contains()`, it could match an ancestor outside the delegated container."],
    ["What's the difference between `e.target` and `e.currentTarget`?", "`e.target` is the deepest node clicked (maybe an `<svg>`); `e.currentTarget` is the container holding the listener."],
    ["How do you delegate `focus` and `blur`?", "Use the bubbling equivalents `focusin` and `focusout`, or attach with `{ capture: true }`."],
    ["How does Shadow DOM affect delegation?", "`e.target` gets retargeted to the shadow host outside the boundary; inspect `e.composedPath()` to see the inner path."]
  ],
  check: [
    ["Which DOM method handles clicks on an `<svg>` icon inside a delegated `<button>`?", "`event.target.closest(selector)`."],
    ["Why add `container.contains(match)` after `closest()`?", "Prevents matching an ancestor *outside* the delegated container."]
  ],
  quiz: [
    ["Which bubbling events replace `focus` and `blur` for delegation?", "`focusin` and `focusout`."],
    ["How do you delegate `error` events on `<img>` tags?", "Pass **`{ capture: true }`** when attaching the listener on the parent."],
    ["What happens if a child element calls `e.stopPropagation()`?", "Bubbling delegated listeners on parent containers never receive the event."],
    ["Why pass `options` (or `capture`) to `removeEventListener` too?", "A capture listener is only removed if `removeEventListener` receives the matching `capture` flag."]
  ],
  keys: [
    "One listener on parent handles thousands of rows **and** dynamically added items.",
    "Always use **`closest(selector)`** + **`container.contains(match)`** + **`instanceof Element`**.",
    "Use **`focusin`/`focusout`** or **`{ capture: true }`** for non-bubbling events.",
    "Return a cleanup function (matching `capture` options) or accept **`AbortSignal`**."
  ],
  moreKeys: [
    "Pass `match` as a 2nd handler argument so arrow functions don't depend on `this`.",
    "Watch out for child `e.stopPropagation()` and Shadow DOM event retargeting."
  ],
  rule: "One listener, walk up with `closest()`, stay inside with `contains()`, and always return cleanup.",
  portal: {
    good: [
      "Use `e.target.closest(selector)` + `container.contains(match)` + `instanceof Element`.",
      "Delegate non-bubbling events with `focusin`/`focusout` or `{ capture: true }`; support cleanup/`AbortSignal`."
    ],
    code: {
      lang: "javascript",
      tags: ["dom", "events", "performance"],
      src: "const match = e.target.closest(selector);\nif (!match || !container.contains(match)) return;\nhandler.call(match, e, match);"
    }
  }
});
