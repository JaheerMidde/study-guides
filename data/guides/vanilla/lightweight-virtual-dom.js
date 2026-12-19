registerGuide("lightweight-virtual-dom", {
  id: "lightweight-virtual-dom",
  track: "vanilla",
  order: 10,
  level: "Hard",
  title: "Lightweight Virtual DOM with Keyed Diffing",
  concepts: ["react", "dom", "algorithms", "performance"],
  goal: "You will be able to build a **clean, working Virtual DOM** (`h()`, `mount()`, and **`patch()` with keyed list diffing**) — explaining **why keys turn `O(N)` destructive re-renders into surgical DOM moves**, **why array index keys break stateful rows**, and the core trade-off between **simple Map-based keyed diffing** vs React/Vue's **LIS / two-pointer optimizations**.",
  expects: "Capstone Hard vanilla JS question. Interviewers don't expect 2,000 lines of React Fiber — they want **clean `h(type, props, ...children)`**, **initial `mount()`**, **node diffing** (replace/text/props/events), and **real keyed list reconciliation** that **reuses existing DOM nodes and moves them cleanly** instead of tearing them down and losing focus/input state!",
  ask: [
    "Design `h()`, `mount()`, and `patch()` for a tiny Virtual DOM with keyed diffing.",
    "Why does **prepending** an item to an unkeyed (or index-keyed) list corrupt DOM `<input>` values and focus?",
    "How does **keyed reconciliation** reuse and reorder real DOM nodes?",
    "What extra optimization does Vue 3 / Inferno use to minimize DOM `.insertBefore()` moves?"
  ],
  words: [
    ["Virtual DOM (VNode)", "Plain lightweight JS object describing what the UI *should* look like: `{ type, props, key, children }`."],
    ["`h(type, props, ...children)`", "Hyperscript helper (same target JSX compiles into!) creating VNodes and flattening nested/boolean children."],
    ["`mount(vnode)`", "Turns a VNode tree into real DOM nodes for the very first render (recursively creating elements, props, listeners and text nodes)."],
    ["Reconciliation (`patch`)", "Comparing `oldVNode` vs `newVNode` and applying the **minimal** real DOM updates (`setAttribute`, `insertBefore`, `remove`)."],
    ["`key` prop", "Stable unique identity telling the differ *'this is the same logical item, just moved!'* — never use array index for reorderable lists!"],
    ["Keyed Map (`key → { vnode, el }`)", "O(1) lookup allowing `patchChildren` to match old DOM nodes to new positions, patch in place, move only what shifted, and remove deleted keys."],
    ["`el.insertBefore(node, ref)`", "Real DOM move primitive — moving an *already attached* node automatically detaches it from its old spot **without losing input text or focus**!"],
    ["DOM identity preservation", "Reusing the exact `<input>` or `<video>` DOM node keeps cursor position, typed draft, scroll offset, and CSS transitions alive."],
    ["LIS (Longest Increasing Subsequence)", "Vue 3 / Inferno optimization keeping the longest already-ordered run of keyed nodes **completely still**, moving only the rest!"],
    ["Props diffing", "Updating changed attributes, removing deleted ones, and swapping `on*` event listeners cleanly (never leaving stale handlers!)."],
    ["Text / falsy filtering", "Ignoring `null`, `undefined`, and `false` children (`{isAdmin && <Badge/>}`) while keeping numeric `0`!"],
    ["XSS safety (`textContent`)", "Creating text via `document.createTextNode(String(v))` guarantees user strings are **never** parsed as raw HTML!"]
  ],
  like: [
    "Rearranging physical photo frames on a shelf using sticky name-tags",
    "One analogy makes keyed diffing crystal clear forever.",
    [
      ["Without keys (index-based)", "Someone inserts a new photo at slot #1 — so you **repaint frame #1, repaint frame #2, repaint frame #3** (destroying every handwritten note taped inside them!)."],
      ["With keys (`id='alice'`)", "You slide **a single new frame** into slot #1 and **shift Alice's intact frame** one spot right — zero wasted repaints, zero lost state!"],
      ["LIS optimization (Vue 3)", "Spotting the longest group of frames already in order and **leaving them untouched**, moving only the outliers."]
    ]
  ],
  flow: [
    "`h()` produces plain VNodes (`{ type, props, key, children }`)",
    "`mount()` creates real DOM tree & stores `vnode.el`",
    "`patch(oldV, newV)`: different `type`? Replace whole node",
    "Same `type`? Patch changed/removed props + listeners",
    "`patchChildren`: match by **`key` Map** -> patch, `insertBefore`, remove stale"
  ],
  who: ["`h()` VNodes", "`vnode.el`", "prop diff", "**keyed Map**", "`insertBefore`"],
  read: "Store the real DOM node on **`vnode.el`**, match children by **`key`**, patch matched nodes **in place**, and reorder with **`insertBefore`** — never destroy and recreate stateful DOM nodes!",
  explain: [
    "A **Virtual DOM** is simply a tree of cheap JS objects (`{ type: 'li', key: 'a', props: { class: 'on' }, children: ['Alice'] }`). Instead of wiping `innerHTML` on every state change (destroying focus, typed input text, scroll position, and animations!), `patch(oldVNode, newVNode)` computes the difference and applies targeted mutations directly to real DOM nodes.",
    "The **crown jewel** of reconciliation is **keyed list diffing**: imagine rendering `[A, B]` and prepending `X` → `[X, A, B]`. Without keys (matching by index `0, 1`), the differ thinks `A → X`, `B → A`, and appends a brand-new `B` — **mutating every row and shifting user input state into the wrong item!** With **keys**, the differ builds `oldByKey` (`Map`), sees `A` and `B` already exist, **patches them in place**, mounts only `X`, and places each node at its exact new DOM slot via `parent.insertBefore(el, cursor)`.",
    "Mention **one important bonus** to show senior depth: our clean `key` Map approach runs in **`O(N)`**, and frameworks like **Vue 3 / Inferno** add a **head/tail trim + Longest Increasing Subsequence (LIS)** pass on top so prepends/middle-shifts execute the **mathematical minimum** number of DOM moves!"
  ],
  steps: [
    [
      "Build `h(type, props, ...rawChildren)`",
      "Flatten nested arrays (`.flat(Infinity)`), strip `null`/`undefined`/`false`/`true` (while **keeping `0`!**), wrap primitive strings/numbers into text VNodes (`{ type: '#text', text: String(c) }`), and extract `key = props?.key ?? null`.",
      "Matches what Babel/TypeScript JSX compiles down to (`React.createElement` / `jsx`)."
    ],
    [
      "Build `mount(vnode)` and attach `vnode.el`",
      "Text VNodes create `document.createTextNode(vnode.text)`. Element VNodes create `document.createElement(vnode.type)`, set props/listeners, recursively mount children, and store **`vnode.el = el`** so future patches know which real DOM node belongs to each VNode!",
      "Never assign arbitrary user strings via `innerHTML` — always `createTextNode`!"
    ],
    [
      "Handle node replacement & text patching in `patch(oldV, newV)`",
      "If `oldV.type !== newV.type` (or `oldV.key !== newV.key`), mount `newV` and call `oldV.el.replaceWith(newEl)`. If both are `'#text'`, update `el.nodeValue = newV.text` **only if it changed**!",
      "Always copy `newV.el = el` so the *next* render has the live DOM reference."
    ],
    [
      "Patch props & `on*` event listeners cleanly",
      "Remove props present in `oldProps` but missing in `newProps` (removing old listeners via `removeEventListener`!). Update changed props/listeners (`value`, `checked`, `disabled` set as DOM **properties**, attributes like `class`/`data-*` via `setAttribute`).",
      "Skipping `key` inside `setProps` keeps DOM markup clean."
    ],
    [
      "Implement keyed `patchChildren(parent, oldChildren, newChildren)`",
      "1. Build `oldByKey = new Map()` for keyed old children (keeping an unkeyed queue fallback if needed). 2. Walk `newChildren` **backwards** (from `len - 1` down to `0`) keeping `nextAnchor` — reusing matched nodes via `patch()`, mounting new ones, and calling **`parent.insertBefore(el, nextAnchor)` only when `el.nextSibling !== nextAnchor`**!",
      "3. Remove every old child that wasn't claimed during the pass (`unmount` / `el.remove()`). Walking backwards makes `nextAnchor` trivial and exact!"
    ],
    [
      "Discuss real-framework optimizations (LIS & Fiber)",
      "Our backward-anchor keyed diff runs in **`O(N)`** and skips already-positioned nodes (`el.nextSibling !== nextAnchor`).",
      "Real engines go further: **React** uses single-pass `lastPlacedIndex` (forward move-right); **Vue 3 / Inferno** trim identical head/tail nodes and run **LIS** for minimum DOM moves."
    ]
  ],
  detail: {
    gives: "Surgical `O(N)` DOM updates preserving `<input>` text, focus, scroll state and event listeners across reordered/prepended lists.",
    not: "A tiny VDOM is **not** automatically faster than direct DOM updates — the real win is **declarative UI ergonomics** plus **safe minimal patching** when state changes."
  },
  tables: [
    {
      at: 5,
      title: "Unkeyed (Index) vs Keyed vs Vue 3 LIS",
      head: ["Strategy", "Prepend 1 item to `[A, B, C]`", "Input/Focus state", "Complexity"],
      rows: [
        ["Index / unkeyed", "Patches `A→X, B→A, C→B`, creates new `C` (**4 ops**)", "**Corrupted!**", "`O(N)`"],
        ["Keyed Map (backward anchor)", "Mounts `X`, **moves 0 existing nodes** (`nextSibling` matches!)", "**Preserved!**", "`O(N)`"],
        ["Head/tail trim + LIS (Vue 3)", "Same optimal **1 insert, 0 moves** even on complex shuffles", "**Preserved!**", "`O(N log N)` worst"]
      ],
      note: "Check out how **walking backwards** with `el.nextSibling !== nextAnchor` makes prepending `X` execute **zero** moves on `A`, `B`, and `C`!"
    }
  ],
  more: {
    5: {
      how: "Simulate why **backward keyed diffing** executes **0 moves** on `[A, B, C] → [X, A, B, C]`:",
      lang: "js",
      code: "const oldOrder = ['A', 'B', 'C'];\nconst newOrder = ['X', 'A', 'B', 'C'];\nconst dom = [...oldOrder]; // live DOM simulation\nlet moves = 0, mounts = 0;\nfor (let i = newOrder.length - 1; i >= 0; i--) {\n  const key = newOrder[i];\n  const anchor = i + 1 < newOrder.length ? newOrder[i + 1] : null;\n  const idx = dom.indexOf(key);\n  if (idx === -1) {\n    mounts++;\n    dom.splice(anchor ? dom.indexOf(anchor) : dom.length, 0, key);\n  } else {\n    const nextSib = dom[idx + 1] ?? null;\n    if (nextSib !== anchor) { moves++; dom.splice(idx, 1); dom.splice(anchor ? dom.indexOf(anchor) : dom.length, 0, key); }\n  }\n}\nconsole.log('DOM:', dom, '| mounts:', mounts, '| moves:', moves);",
      out: "DOM: [ 'X', 'A', 'B', 'C' ] | mounts: 1 | moves: 0",
      see: "**1 mount (`X`), 0 moves!** `A`, `B`, and `C` were never touched or moved — focus & typed text stay 100% intact!"
    }
  },
  staff: [
    "**`h()` child normalization bug:** filtering with `.filter(Boolean)` silently deletes the number **`0`** (rendering *'0 items'* as *' items'*!). Always check `c !== null && c !== undefined && typeof c !== 'boolean'`.",
    "**Props vs attributes in DOM:** setting `input.setAttribute('value', 'hi')` sets only the *initial* default value — once a user types, you must update the **DOM property** `el.value = 'hi'` (same for `checked` and `disabled`)!",
    "**Never fall back silently to array index when mixing keyed + unkeyed:** if a dev passes duplicate keys, warn loudly in dev mode because `Map` overwrites the earlier entry and leaves an orphan DOM node!",
    "**Why Virtual DOM ≠ 'faster than vanilla DOM':** Vanilla DOM with surgical refs is fastest; VDOM wins because you write simple declarative `render(state)` functions and let `patch()` keep updates cheap."
  ],
  deeper: {
    titles: [
      "Why walking backwards makes prepending `0` moves",
      "DOM properties (`el.value`, `el.checked`) vs HTML attributes",
      "Duplicate keys & orphan DOM node bugs",
      "React's `lastPlacedIndex` vs Vue 3's LIS algorithm"
    ],
    next: ["custom-modal-overlay", "event-delegation-helper", "virtualisation"]
  },
  practice: {
    title: "Test your mini VDOM on 4 scenarios",
    after: 1,
    points: [
      ["Prepend item", "`[A, B]` → `[X, A, B]`: `elA` and `elB` are identical (`===`) DOM objects!"],
      ["Reorder", "`[A, B, C]` → `[C, A, B]`: zero destroyed nodes, minimal `insertBefore`."],
      ["Delete middle", "`[A, B, C]` → `[A, C]`: only `B`'s DOM node removed."]
    ]
  },
  senior: {
    layers: {
      title: "Keyed VDOM architecture",
      head: ["Piece", "Responsibility"],
      rows: [
        ["`h()`", "Normalize children (keep `0`, strip `null/bool`), extract `key`, flatten arrays"],
        ["`mount()`", "Create real DOM nodes (`createTextNode` for XSS safety), attach `vnode.el`"],
        ["`patch()`", "Replace on `type`/`key` mismatch; diff `nodeValue` or props/listeners in place"],
        ["`patchChildren()`", "Keyed `Map` + **backward anchor loop** (`el.nextSibling !== anchor` skips no-op moves!)"],
        ["Cleanup", "Remove unclaimed old keyed nodes (`oldChild.el.remove()`)"]
      ],
      note: "Backward anchoring yields **0 moves** for prepends — something naive forward loops get wrong unless they track `lastPlacedIndex`."
    },
    groups: [
      [
        "Event listener diffing",
        [
          ["Avoid duplicate listeners", "Always call `removeEventListener(ev, oldFn)` before `addEventListener(ev, newFn)` (or store an invoker wrapper so listeners never even re-attach!)."]
        ]
      ]
    ],
    measure: [
      "**Invariant check:** assert `oldA.el === newA.el` after prepending/reordering — proves zero node recreation!"
    ],
    code: {
      lang: "js",
      src: "const filterChildren = (arr) => arr.flat(Infinity).filter(c => c !== null && c !== undefined && typeof c !== 'boolean');\nconsole.log('kept 0:', filterChildren([0, false, null, 'hi', undefined, true]));",
      see: "`kept 0: [ 0, 'hi' ]` — never use `.filter(Boolean)` in a VDOM helper!"
    },
    add: "Senior engineers explain **why keys preserve real DOM identity**, handle **number `0` safely**, distinguish **DOM properties vs attributes**, implement **backward-anchor keyed diffing (`el.nextSibling !== anchor`)**, and compare it with **React's `lastPlacedIndex`** and **Vue 3's LIS**."
  },
  sources: [
    ["React Docs: Rendering Lists & Why Keys Matter", "https://react.dev/learn/rendering-lists#why-does-react-need-keys"],
    ["Vue 3 Docs: Rendering Mechanism (Virtual DOM & Keyed Diff)", "https://vuejs.org/guide/extras/rendering-mechanism.html"],
    ["MDN: `Node.insertBefore()`", "https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore"]
  ],
  code: `function h(type, props = {}, ...rawChildren) {
  const { key = null, ...rest } = props ?? {};
  const children = rawChildren
    .flat(Infinity)
    .filter((c) => c !== null && c !== undefined && typeof c !== 'boolean') // KEEP 0!
    .map((c) => (typeof c === 'object' ? c : { type: '#text', key: null, props: {}, text: String(c), children: [] }));
  return { type, key, props: rest, children, el: null };
}

function setProp(el, name, oldVal, newVal) {
  if (name.startsWith('on') && name.length > 2) {
    const evt = name.slice(2).toLowerCase();
    if (oldVal) el.removeEventListener(evt, oldVal);
    if (newVal) el.addEventListener(evt, newVal);
  } else if (name === 'value' || name === 'checked' || name === 'disabled') {
    el[name] = newVal ?? (name === 'value' ? '' : false); // DOM property!
  } else if (newVal == null || newVal === false) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, String(newVal));
  }
}

function mount(vnode) {
  if (vnode.type === '#text') {
    return (vnode.el = document.createTextNode(vnode.text));
  }
  const el = document.createElement(vnode.type);
  for (const [k, v] of Object.entries(vnode.props)) setProp(el, k, null, v);
  for (const child of vnode.children) el.append(mount(child));
  return (vnode.el = el);
}

function patch(oldV, newV) {
  if (oldV.type !== newV.type || oldV.key !== newV.key) {
    const nextEl = mount(newV);
    oldV.el.replaceWith(nextEl);
    return;
  }
  const el = (newV.el = oldV.el);
  if (newV.type === '#text') {
    if (oldV.text !== newV.text) el.nodeValue = newV.text;
    return;
  }
  for (const k of Object.keys(oldV.props)) {
    if (!(k in newV.props)) setProp(el, k, oldV.props[k], null);
  }
  for (const [k, v] of Object.entries(newV.props)) {
    if (oldV.props[k] !== v) setProp(el, k, oldV.props[k], v);
  }
  patchChildren(el, oldV.children, newV.children);
}

function patchChildren(parent, oldChildren, newChildren) {
  const oldByKey = new Map();
  const unkeyed = [];
  for (const old of oldChildren) {
    if (old.key != null) oldByKey.set(old.key, old);
    else unkeyed.push(old);
  }
  const reused = new Set();

  // Backward anchor loop: 0 moves on prepend!
  let nextAnchor = null;
  for (let i = newChildren.length - 1; i >= 0; i--) {
    const next = newChildren[i];
    const match = next.key != null ? oldByKey.get(next.key) : unkeyed.pop();
    if (match) {
      reused.add(match);
      patch(match, next);
    } else {
      mount(next);
    }
    if (next.el.nextSibling !== nextAnchor) {
      parent.insertBefore(next.el, nextAnchor);
    }
    nextAnchor = next.el;
  }

  for (const old of oldChildren) {
    if (!reused.has(old)) old.el.remove();
  }
}`,
  walk: [
    "`h()` preserves numeric `0` (never `.filter(Boolean)`!) and wraps primitives into `'#text'` VNodes so text stays XSS-safe via `createTextNode`.",
    "`setProp()` handles `on*` events, DOM properties (`value`, `checked`, `disabled`), and HTML attributes cleanly.",
    "`patch()` replaces whole subtrees when `type` or `key` differs; otherwise updates only changed props and `nodeValue`.",
    "`patchChildren()` walks **backwards** with `nextAnchor`, reusing keyed nodes via `Map` and calling `insertBefore` **only** when `next.el.nextSibling !== nextAnchor` — zero moves on prepend!"
  ],
  blocks: {
    main: ["javascript", "Lightweight Virtual DOM with keyed diffing"],
    intro: "Note how tiny the usage API is — just plain JS calls (identical to compiled JSX!):",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Using h(), mount(), and patch()",
        src: "let tree = h('ul', {},\n  h('li', { key: 'a' }, 'Alice'),\n  h('li', { key: 'b' }, 'Bob')\n);\nroot.append(mount(tree));\n\nconst next = h('ul', {},\n  h('li', { key: 'x' }, 'New Top'),\n  h('li', { key: 'a' }, 'Alice'),\n  h('li', { key: 'b' }, 'Bob')\n);\npatch(tree, next); // mounts ONLY 'New Top'; Alice & Bob stay untouched!\ntree = next;",
        notes: [
          "Always reassign `tree = next` after `patch(tree, next)` so the subsequent update diffs against the *latest* VNode tree and live `el` references!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "size", label: "List size (items)", min: 2, max: 20, value: 5 },
      { id: "keyed", label: "Mode (1=keyed backward, 0=unkeyed index)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      return v.keyed
        ? `Prepending 1 item to <b>${v.size} rows</b> (keyed backward diff):<br><b>1 DOM mount · 0 moves · 0 mutated rows!</b> Input text & focus stay intact.`
        : `Prepending 1 item to <b>${v.size} rows</b> (unkeyed index diff):<br><b>1 mount + ${v.size} overwritten rows!</b> Stateful inputs shift to the wrong item!`;
    }
  },
  exercises: [
    [
      "Why does `.filter(Boolean)` break `h()`?",
      "What does `h('span', {}, count, ' items')` render when `count === 0` if `h()` uses `.filter(Boolean)`?",
      "Is `0` falsy in JavaScript?",
      "Yes! `.filter(Boolean)` drops `0`, rendering **`' items'`** instead of **`'0 items'`**!"
    ],
    [
      "Trace unkeyed prepend bug",
      "List renders `['A', 'B']` where row `A`'s `<input>` has `'hello'`. User prepends `'Z'` → `['Z', 'A', 'B']` with **index keys (`0, 1, 2`)**. Where does `'hello'` end up?",
      "Which DOM node was key `0`?",
      "`'hello'` stays stuck on **row `'Z'`** (index `0`!) because React/VDOM thought `'Z'` was just renamed `'A'`!"
    ],
    [
      "How does `el.nextSibling !== nextAnchor` save DOM work?",
      "Why check `if (next.el.nextSibling !== nextAnchor)` before calling `parent.insertBefore(next.el, nextAnchor)`?",
      "What if the node is *already* in the exact right slot?",
      "Calling `insertBefore` unnecessarily can still touch layout/selection/iframes/CSS transitions — skipping no-op moves keeps prepends at **0 DOM moves**!"
    ]
  ],
  myths: [
    ["Virtual DOM is always faster than vanilla DOM.", "Vanilla DOM with surgical updates is faster; VDOM wins on **declarative DX** + cheap-enough minimal patches."],
    ["Using array index as `key` is fine when you prepend or sort items.", "It binds stateful inputs/focus to the **position**, not the item — corrupting UI state!"],
    ["`parent.insertBefore(el, ref)` destroys and recreates `el`.", "Moving an existing attached node preserves its exact DOM identity, typed input text, and focus."],
    ["`.filter(Boolean)` is safe for stripping empty JSX/VNode children.", "It silently strips **`0`**! Only strip `null`, `undefined`, and booleans."],
    ["`el.setAttribute('value', str)` updates a controlled `<input>` after typing.", "It updates only the default attribute — update the **DOM property `el.value`**!"]
  ],
  mistakes: [
    "Using `.filter(Boolean)` inside `h()` and accidentally deleting `0`.",
    "Not guarding `if (next.el.nextSibling !== nextAnchor)` (doing needless DOM moves).",
    "Forgetting to update `el.value` / `el.checked` as properties instead of `setAttribute`.",
    "Forgetting to remove old event listeners when handlers change (double-firing clicks!)."
  ],
  say: "A lightweight Virtual DOM has three core pieces: h() builds plain VNode objects while preserving numeric zero and turning primitives into text nodes for XSS safety; mount() turns them into real DOM nodes and stores the reference on vnode.el; and patch() replaces nodes whose type or key changed, otherwise diffs props, event listeners and DOM properties like value and checked in place. For keyed lists, patchChildren builds a Map of old nodes by key and walks the new list backwards with a nextAnchor pointer, reusing matching nodes and calling insertBefore only when next.el.nextSibling differs from nextAnchor — which handles prepends with zero DOM moves and preserves input state and focus. Frameworks like Vue 3 extend this with head/tail trimming and Longest Increasing Subsequence.",
  follow: [
    "I always warn against array index keys on reorderable lists because DOM state stays pinned to the slot index, and in real engines Vue 3 uses head/tail trim plus LIS while React uses a forward lastPlacedIndex pass.",
    ["Why walk backwards in `patchChildren`?", "`insertBefore(el, nextAnchor)` naturally places each item right before the already-placed next sibling — giving zero moves on prepends."],
    ["Difference between `setAttribute('value', x)` and `el.value = x`?", "`setAttribute` only changes the initial HTML attribute; `el.value` updates the live interactive value after the user types."],
    ["What optimization does Vue 3 add on top of a keyed `Map`?", "Head/tail common-prefix/suffix trimming plus **Longest Increasing Subsequence (LIS)** to keep the longest ordered run still."],
    ["Why avoid `.filter(Boolean)` inside `h()`?", "It drops numeric `0` — only strip `null`, `undefined`, and booleans."]
  ],
  check: [
    ["Why must a VDOM store `vnode.el` on each mounted VNode?", "So the next `patch()` knows the exact real DOM node to update, move or remove."],
    ["Which DOM method moves an existing node to a new position without destroying it?", "`parent.insertBefore(node, referenceNode)`."]
  ],
  quiz: [
    ["How many DOM moves does our backward keyed diff perform when prepending `X` to `[A, B, C]`?", "**0 moves** (only 1 mount for `X`!)."],
    ["Why must `h()` NOT use `.filter(Boolean)` to strip falsy children?", "It drops valid numeric `0` values."],
    ["What happens with duplicate keys in a `Map`-based keyed differ?", "The later entry overwrites the earlier one, leaving an orphaned/unpatched DOM node."],
    ["Which classic algorithm does Vue 3 use to minimize DOM moves on complex reorders?", "**Longest Increasing Subsequence (LIS)**."]
  ],
  keys: [
    "`h()` keeps **`0`** (strip only `null`/`undefined`/booleans); `createTextNode` prevents XSS.",
    "Store **`vnode.el`**, update `value`/`checked`/`disabled` as **DOM properties**, swap `on*` cleanly.",
    "Keyed `Map` + **backward anchor loop** + `el.nextSibling !== nextAnchor` = **0 moves on prepend**.",
    "Never use index keys for reorderable lists; Vue 3 adds **head/tail trim + LIS**."
  ],
  moreKeys: [
    "Remember to reassign `tree = next` after each `patch(tree, next)` call.",
    "A Virtual DOM trades raw vanilla speed for safe, simple declarative state rendering."
  ],
  rule: "Match by stable `key`, patch in place, move only what actually shifted, and never drop `0`.",
  portal: {
    good: [
      "Store `vnode.el`, patch props/DOM properties (`value`/`checked`), match children by `key` `Map`.",
      "Backward `nextAnchor` loop + `next.el.nextSibling !== nextAnchor` gives **0 moves** on prepend."
    ],
    code: {
      lang: "javascript",
      tags: ["react", "dom", "algorithms"],
      src: "if (next.el.nextSibling !== nextAnchor) {\n  parent.insertBefore(next.el, nextAnchor);\n}\nnextAnchor = next.el;"
    }
  }
});
