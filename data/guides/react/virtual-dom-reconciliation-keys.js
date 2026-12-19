registerGuide("virtual-dom-reconciliation-keys", {
  id: "virtual-dom-reconciliation-keys",
  track: "react",
  order: 2,
  level: "Easy",
  title: "Virtual DOM, reconciliation and why list keys matter",
  concepts: ["react", "reconciliation", "keys", "performance"],
  goal: "You will understand **what React's Virtual DOM & reconciliation actually do**, the **3 rules of React's O(N) diffing heuristic**, **exact failure modes of `key={index}`** (corrupted inputs, stale effects, broken animations), and **when changing a `key` on purpose is a superpower**!",
  expects: "One of the most frequently asked React Easy/Medium questions. Interviewers expect more than 'keys give elements an ID' — they want: **same type → update in place**, **different type → unmount & rebuild**, **why index keys break reorder/prepend/filter**, and **why `key={Math.random()}` destroys performance**.",
  ask: [
    "What is the Virtual DOM and how does React's reconciliation algorithm work?",
    "Why shouldn't you use the array `index` as a `key` in a dynamic list?",
    "What happens if you use `key={Math.random()}`?",
    "When is changing a component's `key` intentionally useful?"
  ],
  words: [
    ["Virtual DOM (React element)", "Lightweight plain JS description returned by JSX (`{ type: 'li', props: ..., key: ... }`), much cheaper to create than real DOM nodes."],
    ["Reconciliation", "React's process comparing the **previous** element tree with the **next** tree to calculate minimal real DOM updates."],
    ["Commit phase", "The step where React actually mutates the real browser DOM (after diffing in the render phase)."],
    ["Heuristic `O(N)` diff", "General tree diffing is `O(N³)`. React achieves `O(N)` using two assumptions: **different element types produce different trees**, and **`key` identifies stable siblings**."],
    ["Element type mismatch", "Switching `<div>` → `<section>` (or `<CardA />` → `<CardB />`) **destroys the whole subtree** and mounts fresh — wiping all state & effects inside!"],
    ["`key` prop", "Special React identity hint (NOT passed inside `props`!) matching sibling elements across renders. Only needs to be unique **among siblings**."],
    ["Index-key bug", "When you prepend/sort/delete items keyed by `index`, React binds DOM/component state to **slot `0, 1, 2`** instead of the actual item!"],
    ["`key={Math.random()}`", "Generates a brand-new key every single render — forces React to **unmount and remount every row** every render (destroys inputs, focus, performance!)."],
    ["Uncontrolled state leak", "Classic symptom of `key={index}`: user types `'Alice note'` in row 0, prepends `'Bob'`, and `'Alice note'` now appears inside **Bob's** input!"],
    ["Intentional key reset", "Passing `<Form key={user.id} />` to deliberately discard stale local state and mount fresh when switching records."],
    ["React Fiber", "React's internal linked-list tree representation enabling interruptible rendering, prioritization, and smooth reconciliation."],
    ["Duplicate key warning", "If two siblings share `key='foo'`, React logs a warning and may duplicate, skip, or mis-update DOM nodes!"]
  ],
  like: [
    "Students sitting in numbered desks vs wearing name tags",
    "This makes `key={index}` vs `key={item.id}` unforgettable.",
    [
      ["`key={index}` (desk numbers)", "The teacher tracks homework by *'Desk 0, Desk 1, Desk 2'*. A new student sits at Desk 0 and everyone shifts right — now **Bob gets handed Alice's notebook!**"],
      ["`key={item.id}` (name tags)", "The teacher matches **Alice** to Alice's notebook no matter which desk she moves to!"],
      ["`key={Math.random()}` (amnesia)", "Every morning the teacher burns every notebook and hands out blank ones!"]
    ]
  ],
  flow: [
    "State/prop changes -> React calls component -> returns new element tree",
    "Same `type` & `key`? **Reuse** instance + update changed props",
    "Different `type` or `key`? **Unmount** old subtree + mount brand-new",
    "For lists: match siblings by **`key`** to preserve DOM/state",
    "Commit minimal DOM changes to browser"
  ],
  who: ["`O(N)` diff", "same `type`+`key`", "never random key", "index bug on prepend", "reset via `key`"],
  read: "React pairs elements by **`(type, key)`**: matching pairs **keep their state and DOM**; changing either **destroys and rebuilds** that subtree cleanly.",
  explain: [
    "Every time state updates, React runs your component function to build a fresh lightweight JS description of the UI (the **Virtual DOM** / element tree). Computing the mathematically smallest edit between two arbitrary trees takes **`O(N³)`** — far too slow for 60 fps UIs! React achieves **`O(N)`** with two smart rules: (1) if two elements have **different types** (`<div>` vs `<span>`, or `<CounterA />` vs `<CounterB />`), tear down the old subtree completely and mount fresh; (2) for sibling lists, use the **`key` prop** to match each old child to its new position.",
    "Using **`key={index}`** tells React that item #0 is always the *same* item. That only works for **purely static lists** (never reordered, prepended, filtered, or deleted) with zero stateful inputs/animations. The moment you prepend a row, row 0 gets reused for the **new** item — leaving the **old** row's `<input>` value, checkbox state, or local `useState` stranded on the wrong record!",
    "Never use **`key={Math.random()}`** or `crypto.randomUUID()` inline during render — a new key every render forces React to destroy and recreate **every single row** (killing focus, CSS transitions, images and performance). Instead, use stable backend/domain IDs (`user.id`, `sku`), and remember keys only need to be unique **among siblings** (not globally across the whole page!)."
  ],
  steps: [
    [
      "Remember the two `O(N)` reconciliation rules",
      "Rule 1: Different `type` → unmount old tree (destroys state + runs effect cleanups), mount new tree. Same `type` → keep instance, update props, re-render.",
      "Rule 2: Siblings matched by **`key`** (unique among siblings only)."
    ],
    [
      "Spot why `key` is NOT a regular prop",
      "React consumes `key` internally during reconciliation — reading `props.key` inside the child returns **`undefined`**! Pass `id={item.id}` separately if the child needs it.",
      "Same rule applies to `key` on fragments (`<Fragment key={id}>`, NOT shorthand `<>`)."
    ],
    [
      "Trace the `key={index}` corruption bug on prepend",
      "List `[Alice, Bob]` with `key={0}` (`Alice`) and `key={1}` (`Bob`). Alice types `'hi'` in her uncontrolled input. Prepend `Zara` → `[Zara, Alice, Bob]`.",
      "React sees `key={0}` still exists — updates its label to `'Zara'` while **keeping Alice's `'hi'` typed inside Zara's `<input>`!**"
    ],
    [
      "Know the ONLY safe case for `key={index}`",
      "Acceptable **only** when all 3 hold: (1) static order (never sorted/filtered/prepended), (2) no IDs exist, and (3) rows hold no local state/inputs/animations (e.g. static skeleton placeholders or footnote text).",
      "In all dynamic lists, always use a **stable ID** (`item.id`)."
    ],
    [
      "Never generate random keys during render",
      "`key={Math.random()}` or `key={uuid()}` inline breaks React's entire caching identity — every parent state change unmounts & remounts every child from scratch!",
      "If creating client-only items (e.g. 'Add Todo'), generate `crypto.randomUUID()` **once when creating the item**, store it on the item object, and render `key={item.id}`."
    ],
    [
      "Use intentional `key` changes as a clean state reset",
      "`<ChatWindow key={activeRoomId} roomId={activeRoomId} />` deliberately tells React to wipe draft text, scroll state, and old effects cleanly when switching rooms — zero messy `useEffect` resets!",
      "Also works for restarting CSS entrance animations cleanly."
    ]
  ],
  detail: {
    gives: "Fast `O(N)` UI updates, accurate DOM/state identity across sorts/filters/prepends, and effortless state resets with `key={entity.id}`.",
    not: "The Virtual DOM is **not** magically faster than hand-tuned vanilla DOM — React uses it so you can write **declarative UIs** while staying fast enough for 60 fps."
  },
  tables: [
    {
      at: 3,
      title: "Choosing list `key` values safely",
      head: ["Key choice", "Prepend / sort / filter", "Performance", "Verdict"],
      rows: [
        ["`key={item.id}` (stable DB/creation ID)", "**State stays with item**", "**Optimal reuse**", "**Always prefer**"],
        ["`key={index}`", "**Corrupts inputs/state!**", "Re-renders wrong rows", "Only static, stateless lists"],
        ["`key={Math.random()}` / `uuid()` inline", "Wipes all inputs/focus!", "**Terrible (remounts all)**", "**Never do this**"],
        ["Duplicate keys", "Skipped / ghost DOM rows", "Buggy reconciliation", "**Fix immediately**"]
      ],
      note: "Generate client IDs **when adding the item to state** (once), never inside `.map(...)` during render!"
    }
  ],
  more: {
    3: {
      how: "Simulate why `key={index}` attaches Alice's typed note to Zara after a prepend:",
      lang: "js",
      code: "const domStateByKey = new Map([['0', { label: 'Alice', note: 'Alice secret!' }], ['1', { label: 'Bob', note: '' }]]);\nconst nextItems = ['Zara', 'Alice', 'Bob'];\nnextItems.forEach((name, idx) => {\n  const existing = domStateByKey.get(String(idx));\n  if (existing) existing.label = name; // reused key=0 -> Zara inherits Alice's note!\n  else domStateByKey.set(String(idx), { label: name, note: '' });\n});\nconsole.log([...domStateByKey.values()]);",
      out: "[ { label: 'Zara', note: 'Alice secret!' }, { label: 'Alice', note: '' }, { label: 'Bob', note: '' } ]",
      see: "**Zara got Alice's note!** Using `item.id` as the key keeps `'Alice secret!'` pinned to Alice forever."
    }
  },
  staff: [
    "**Never define a component *inside* another component** (`function Outer() { function Inner() {} return <Inner />; }`) — every render creates a **new function reference (`type`)**, forcing React to **unmount & remount `<Inner />`** every single render (same bug as `key={Math.random()}`!).",
    "**Keyed `Fragment` for grouped rows:** in tables/definition lists returning two sibling `<tr>` or `<dt>/<dd>` per item, use `<Fragment key={item.id}>` (not `<>`, which cannot accept a `key`).",
    "**Intentional remount trade-off:** `<Profile key={user.id} />` is wonderfully clean — just don't put it on a massive subtree with expensive fetches/caches unless you actually *want* a full reset.",
    "**Keys must NOT be globally unique** — React only compares keys among **direct siblings** inside the same array/level."
  ],
  deeper: {
    titles: [
      "Why defining components inside components causes full remounts",
      "Using `<Fragment key={id}>` for multi-element list rows",
      "React Fiber vs stack reconciler (interruptible rendering)",
      "Comparing React's forward `lastPlacedIndex` vs Vue's LIS"
    ],
    next: ["props-vs-state", "lightweight-virtual-dom", "what-causes-rerender"]
  },
  practice: {
    title: "3-second key audit in code review",
    after: 1,
    points: [
      ["Flag `key={i}` / `key={index}`", "Ask: can this list ever be sorted, filtered, prepended, or deleted?"],
      ["Flag `key={Math.random()}` or `key={uuid()}`", "Must move ID creation out of render into item-creation time."],
      ["Flag nested `function Child()` inside `Parent()`", "Same remount disaster as random keys — move to module scope!"]
    ]
  },
  senior: {
    layers: {
      title: "React reconciliation rules",
      head: ["Comparison", "React action"],
      rows: [
        ["Same `type`, same `key`", "Reuse component/DOM node, update changed props, preserve state"],
        ["Different `type` (e.g. `div` vs `span`)", "Unmount old subtree (cleanup effects), mount fresh subtree"],
        ["Same `type`, different `key`", "Unmount old instance, mount fresh instance (useful reset trick!)"],
        ["Nested component defined in render", "New function identity === **different `type`** -> remounts every render!"],
        ["Keys scope", "Only unique among **direct siblings** (NOT globally)"]
      ],
      note: "These two simple rules turn `O(N³)` general tree diffing into fast **`O(N)`** reconciliation."
    },
    groups: [
      [
        "Non-obvious trap",
        [
          ["Passing `key` & reading `props.key`", "React strips `key` before calling your component — pass `id={item.id}` separately if needed inside the child."]
        ]
      ]
    ],
    measure: [
      "**React DevTools:** check Console for duplicate/missing key warnings; watch Profiler for unexpected full mounts on simple state updates."
    ],
    code: {
      lang: "js",
      src: "const items = [{ id: 'u1', name: 'Alice' }, { id: 'u2', name: 'Bob' }];\nconsole.log('Stable keys:', items.map(u => u.id));",
      see: "`Stable keys: [ 'u1', 'u2' ]` — tied to domain identity, never array position."
    },
    add: "Senior engineers explain React's **`O(N)` heuristic** (`type` + `key`), trace the **`key={index}` prepend corruption**, catch **components defined inside render** (new `type` identity = full remount!), explain **`<Fragment key>`**, and leverage **intentional `key` resets** cleanly."
  },
  sources: [
    ["React Docs: Rendering Lists & Keys", "https://react.dev/learn/rendering-lists"],
    ["React Docs: Preserving and Resetting State", "https://react.dev/learn/preserving-and-resetting-state"],
    ["React Docs: Choosing the Right Key Rules", "https://react.dev/learn/rendering-lists#rules-of-keys"]
  ],
  code: `import { Fragment, useState } from 'react';

export function TodoList() {
  const [items, setItems] = useState([
    { id: 't-1', text: 'Buy milk' },
    { id: 't-2', text: 'Write tests' }
  ]);

  function prependItem() {
    // Generate the stable ID ONCE when creating the item — NEVER during render!
    const next = { id: crypto.randomUUID(), text: 'Urgent task' };
    setItems((prev) => [next, ...prev]);
  }

  return (
    <>
      <button onClick={prependItem}>Add at top</button>
      <ul>
        {items.map((item) => (
          // Stable domain key: each row's <input> stays bound to THAT todo!
          <li key={item.id}>
            <label>
              {item.text}: <input placeholder="Add note..." />
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

// Multi-element list row? Use <Fragment key={id}> (NOT <>)
export function Glossary({ terms }) {
  return (
    <dl>
      {terms.map((t) => (
        <Fragment key={t.id}>
          <dt>{t.word}</dt>
          <dd>{t.meaning}</dd>
        </Fragment>
      ))}
    </dl>
  );
}`,
  walk: [
    "`crypto.randomUUID()` runs **once inside `prependItem()`** (on creation), never inside `.map()` during render.",
    "`key={item.id}` keeps each row's uncontrolled `<input>` note attached to the exact right todo even after prepending at index `0`!",
    "`<Fragment key={t.id}>` lets a list item return two sibling elements (`<dt>` and `<dd>`) with a valid key.",
    "Remember: `key` is consumed by React internally — children can't read `props.key`."
  ],
  blocks: {
    main: ["jsx", "Stable domain keys + Fragment key pattern"],
    intro: "Compare the two notorious remount disasters to spot instantly in code reviews:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Two classic bugs that force full remounts every render",
        src: "// BUG 1: random key inside render -> unmounts every row on every state change!\nitems.map(item => <Row key={Math.random()} item={item} />);\n\n// BUG 2: component defined inside component -> new type ref every render!\nfunction Parent() {\n  const [count, setCount] = useState(0);\n  function Child() { return <input />; } // move OUTSIDE Parent!\n  return <Child />;\n}",
        notes: [
          "Both destroy input focus, wipe child state, restart effects and tank performance!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "useIndex", label: "Key mode (1=stable item.id, 0=buggy index)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.useIndex
      ? `Prepending <b>'Zara'</b> before <code>[Alice (note: 'hi'), Bob]</code> with <code>key={item.id}</code>:<br>• Zara → <code>''</code> (fresh)<br>• Alice → <code>'hi'</code> (<b>preserved!</b>)<br>• Bob → <code>''</code>`
      : `Prepending <b>'Zara'</b> before <code>[Alice (note: 'hi'), Bob]</code> with <code>key={index}</code>:<br>• Zara (key 0) → <code>'hi'</code> (<b>STOLEN from Alice!</b>)<br>• Alice (key 1) → <code>''</code> (<b>wiped!</b>)<br>• Bob (key 2) → <code>''</code>`
  },
  exercises: [
    [
      "Why does `key={crypto.randomUUID()}` break an `<input>`?",
      "Every time a user types one character into a list item's input, the input loses focus! Why?",
      "Check the key value on the next render.",
      "The inline UUID changes on **every render**, so React thinks it's a brand-new element — unmounting the old `<input>` and mounting a new unfocused one!"
    ],
    [
      "Reading `props.key` inside a child",
      "A dev writes `function Card({ key }) { return <div>{key}</div>; }`. What prints?",
      "Who owns `key`?",
      "`undefined` (plus a React warning)! `key` is reserved for reconciliation — pass `id={item.id}` separately."
    ],
    [
      "Do keys need to be globally unique?",
      "You have two separate `<ul>` lists on the same page, both containing items with `id: 1, 2, 3`. Is that allowed?",
      "Scope of uniqueness.",
      "**Yes!** Keys only need to be unique among **direct siblings** inside the same list/parent."
    ]
  ],
  myths: [
    ["Keys must be unique across the entire application/DOM.", "No — keys only need to be unique among **direct siblings**."],
    ["`key` is passed inside `props` like any other attribute.", "React consumes `key` internally; `props.key` is **`undefined`** inside the component."],
    ["`key={index}` is harmless as long as React stops warning in Console.", "Warnings vanish, yet prepending/sorting/filtering still **silently corrupts** row state and inputs!"],
    ["`key={Math.random()}` fixes stale-state bugs cleanly.", "It fixes them by **destroying and recreating every DOM node on every render** — disastrous for focus & performance!"],
    ["Virtual DOM makes React faster than vanilla JS DOM manipulation.", "No — it adds diffing overhead in exchange for safe, declarative UI programming."]
  ],
  mistakes: [
    "Using `key={index}` on lists that can be sorted, filtered, prepended, or deleted.",
    "Calling `Math.random()` or `uuid()` inside `.map()` during render.",
    "Defining a child component *inside* a parent component's body (recreates `type` every render!).",
    "Using `<>...</>` shorthand when a key is needed (must use `<Fragment key={...}>`)."
  ],
  say: "React turns JSX into lightweight element trees — the Virtual DOM — and achieves fast O(N) reconciliation using two rules: different element types destroy and rebuild the subtree, while list siblings match by key. Using array index as a key pins state and DOM inputs to the slot position, so prepending or sorting corrupts which item owns which note or checkbox; using random keys during render destroys and remounts every row on every update, killing focus and performance. I use stable domain IDs created once when the item is added, remember keys are sibling-scoped and not readable via props.key, watch out for components defined inside other components, and intentionally change key when I want a clean state reset.",
  follow: [
    "When a single list item renders multiple sibling elements like dt and dd, I wrap them in explicit Fragment with a key prop, since the empty fragment shorthand cannot take attributes.",
    ["Why does defining a component inside another component lose focus on every render?", "Each render creates a new function reference (`type`), so reconciliation sees a different type and unmounts/remounts the whole subtree."],
    ["When is `key={index}` actually acceptable?", "Only on static lists with no reordering, filtering, insertion/deletion, and no stateful inputs or animations."],
    ["Can two different lists on the same page reuse keys `1, 2, 3`?", "Yes — keys only need to be unique among direct siblings."],
    ["Why can't a child read `props.key`?", "React reserves `key` for reconciliation and strips it before passing props to the component."]
  ],
  check: [
    ["What two values does React check to decide whether to reuse or remount an element?", "Its **`type`** and its **`key`**."],
    ["Do list keys need to be globally unique or only unique among siblings?", "Only unique **among direct siblings**."]
  ],
  quiz: [
    ["What happens if you use `key={Math.random()}` inside `.map()`?", "React unmounts and remounts every row on every render — wiping focus, inputs, and performance."],
    ["Which JSX wrapper supports `key` for returning multiple sibling elements?", "`<Fragment key={id}>` (imported from `react`)."],
    ["What happens when you define `function Child()` inside `function Parent()`?", "New function identity every render → treated as a different `type` → full unmount/remount!"],
    ["What is `props.key` inside a child component?", "`undefined` — React consumes `key` internally."]
  ],
  keys: [
    "React's `O(N)` diff matches by **`(type, key)`** — mismatch = full unmount/remount.",
    "Use **stable IDs** generated on creation — never `index` on dynamic lists, never `Math.random()` in render.",
    "Never define a component inside another component (new `type` = remount every render!).",
    "Keys are **sibling-scoped**, not in `props.key`; use **`<Fragment key={id}>`** when needed."
  ],
  moreKeys: [
    "Intentional `key={entity.id}` is the cleanest way to reset a component's local state.",
    "Duplicate keys cause React warnings plus ghost or skipped DOM nodes."
  ],
  rule: "Stable IDs tie state to the item, not the slot — and never generate keys during render.",
  portal: {
    good: [
      "React diffs in `O(N)` via `(type, key)`: mismatch unmounts & remounts the whole subtree.",
      "Use stable IDs created once (never `index` on dynamic lists, never `Math.random()` or nested components)."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "reconciliation", "keys"],
      src: "{items.map((item) => (\n  <Fragment key={item.id}><dt>{item.word}</dt><dd>{item.meaning}</dd></Fragment>\n))}"
    }
  }
});
