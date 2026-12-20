registerGuide("props-vs-state", {
  id: "props-vs-state",
  track: "react",
  order: 1,
  level: "Easy",
  title: "Props vs state, lifting state up, and keeping state where it belongs",
  concepts: ["react", "state", "architecture"],
  goal: "You will know the exact boundary between props (inputs passed down) and state (memory owned inside), how to lift state up when two siblings must stay in sync, when to derive values instead of duplicating state, and why keeping state colocated prevents needless re-renders. The running example is a storefront filter page at `shop.example/catalog`.",
  verified: "2026-12-20",
  expects: "This is a React mental-model filter. A weak answer repeats definitions without spotting derived-state duplication or `useState(props.value)` stale mirroring, or lifts everything into global Context. A strong candidate derives first, colocates low, lifts only to the closest common parent, prefers `children` composition over premature Context, and resets prop-seeded forms with `key={id}`.",
  ask: [
    "What is the difference between props and state in React?",
    "When should you lift state up — and when should you *not*?",
    "Why is copying a prop into `useState(props.value)` usually a bug?",
    "How do you decide the lowest correct component to own a piece of state?"
  ],
  words: [
    ["Props", "Read-only inputs passed **from a parent down to a child** (like function arguments). A child must never mutate them."],
    ["State", "Private, changeable memory **owned by a component** (`useState`). Changing state triggers a re-render of that component and its subtree."],
    ["One-way data flow", "Data flows **down** via props; user actions notify **up** via callback props (`onChange`, `onSave`)."],
    ["Lifting state up", "Moving shared state into the **closest common parent** so two sibling components stay perfectly synchronized."],
    ["Single source of truth", "Every piece of dynamic data lives in **exactly one** place — everything else reads or computes from it."],
    ["Derived state", "A value you can calculate during render (`const total = items.length;`) — do **not** put it in `useState`."],
    ["State colocation", "Keeping state as **close to where it is used** as possible (minimizes re-renders and cognitive overhead)."],
    ["Prop drilling", "Passing props down through several intermediate components just so a deep child can read them."],
    ["State push-down", "Moving state *down* into a smaller child wrapper so heavy siblings stop re-rendering on every keystroke."],
    ["Component composition (`children`)", "Passing `<HeavyList />` as `children` to a stateful wrapper so the heavy child isn't recreated on state changes."],
    ["Stale mirrored state", "Bug caused by `useState(props.name)`: when the parent updates `props.name`, the child's copy **ignores** it forever."],
    ["Controlled component", "A component whose current value is driven purely by **props** from its parent (zero competing internal copy)."]
  ],
  like: [
    "A restaurant kitchen and a printed menu board",
    "This instantly makes props, state, and lifting state up click.",
    [
      ["Props (printed ticket)", "Read-only order handed from the waiter to the chef — the chef reads it, never scribbles over the customer's original receipt."],
      ["State (oven timer)", "Private timer owned by the chef — updates every second and changes what leaves the kitchen."],
      ["Lifting state up", "Two cashiers selling the last slice of cake can't track separate notebooks — move the count to **one shared board** above both of them."],
      ["State colocation", "Don't put the chef's egg-timer on the city billboard outside."]
    ]
  ],
  flow: [
    "Ask: can this be computed from existing props/state? -> **Derive it.**",
    "Only one component needs it? -> **Keep it local** (`useState` there)",
    "Two siblings must stay in sync? -> **Lift to closest common parent**",
    "Pass data **down** as props, events **up** as callbacks",
    "Too many layers? -> **Compose (`children`)** before reaching for Context."
  ],
  who: ["props read-only", "state owned", "single source", "derive first", "colocate"],
  read: "Keep **one source of truth**, **derive** everything you can, **colocate** state as low as possible, and **lift** it only to the nearest common parent.",
  explain: [
    "Think of a React component as a JavaScript function: **props** are the arguments passed in (read-only), and **state** is the component's own persistent memory across calls (`useState`). Changing state schedules a re-render of that component and its descendants.",
    "The golden rule for clean React apps is **single source of truth + lowest common owner**. Start every value **local** (`colocated`) — if only `<SearchInput />` needs the typed text, keep it there. If `<FilterBar />` and `<ProductGrid />` both need `query`, **lift** `query` up to their closest shared parent `<CatalogPage />` and pass `query` + `onQueryChange` down.",
    "Equally important is knowing what should **NOT** be state: anything computable (`fullName = first + ' ' + last`, `filteredItems = items.filter(...)`, `isValid = email.includes('@')`) is **derived state** — compute it right during render. And avoid copying a prop into `useState(prop)` unless you *intentionally* want an uncontrolled initial value (name it `initialValue`)."
  ],
  steps: [
    [
      "Rule 1: Props are immutable inputs; state is local memory",
      "A child must never write `props.count++` — ask the parent for an update via a callback prop (`onIncrement`).",
      "Mutating props violates React's one-way data flow and causes silent stale-UI bugs."
    ],
    [
      "Rule 2: Eliminate duplicate / derived state first",
      "Before adding `useState`, ask: *'Can I compute this from existing props or state during render?'*",
      "Example: never store both `items` and `totalPrice` in state — compute `const totalPrice = items.reduce(...)` directly."
    ],
    [
      "Rule 3: Spot the `useState(props.x)` trap",
      "Initial value passed to `useState` is read **only on the very first mount**. Future parent updates to `props.x` do **not** update the child's state.",
      "If it truly should be just a starting seed, name the prop **`initialX`** so no one expects live syncing."
    ],
    [
      "Rule 4: Lift state up only to the closest common parent",
      "When sibling A and sibling B need to read/update the same data (e.g. Accordion panels, Temperature Converter, Cart badge + List), move that state to the nearest shared ancestor.",
      "Do **not** jump straight to global Context/Redux for state shared by just two siblings."
    ],
    [
      "Rule 5: Keep unrelated state pushed down (colocation)",
      "If typing into a modal input lives inside `<App />`, **every page component** re-renders on every keystroke.",
      "Move the input state *down* into `<FeedbackModal />` — instant performance win with zero `React.memo` needed."
    ],
    [
      "Rule 6: Use composition (`children`) to skip prop drilling",
      "Before adding Context just to avoid passing `user` 3 levels down, try passing `<Avatar user={user} />` as a JSX prop from the parent that already has it.",
      "Also keeps intermediate layout components reusable and decoupled."
    ]
  ],
  detail: {
    gives: "Predictable one-way data flow, zero out-of-sync duplicate state, and naturally fast renders without premature `useMemo`/`React.memo`.",
    not: "Lifting state up does **not** mean putting *all* state at the top of `<App />` — over-lifting causes slow renders and tangled components."
  },
  tables: [
    {
      at: 3,
      title: "Props vs State vs Derived value",
      head: ["Concept", "Who owns it?", "Can component change it?", "Triggers re-render?"],
      rows: [
        ["**Props**", "Parent component", "**No** (read-only)", "Yes (when parent passes new value)"],
        ["**State**", "This component", "**Yes** (via setter)", "Yes (when value changes by `Object.is`)"],
        ["**Derived value**", "Nobody (computed)", "Recomputed every render", "Free — always matches latest state/props."]
      ],
      note: "The fewer `useState` calls you have, the fewer impossible/out-of-sync UI states can exist."
    }
  ],
  more: {
    2: {
      how: "Compare duplicate state (can drift) vs derived value (always exact):",
      lang: "js",
      code: "const items = [{ price: 10 }, { price: 25 }];\nconst total = items.reduce((s, item) => s + item.price, 0);\nconsole.log('Derived total (single source of truth):', total);",
      out: "Derived total (single source of truth): 35",
      see: "One source of truth (`items`) — `total` can **never** go out of sync."
    }
  },
  staff: [
    "**Trade-off: state colocation is your cheapest performance win.** On `shop.example/catalog`, apps reaching for `useMemo` and `React.memo` everywhere usually just lifted modal, draft, or hover state too high.",
    "**Failure mode: mirroring props in `useState` plus `useEffect`.** Pass `key={doc.id}` to `<Editor key={doc.id} initialText={doc.body} />` so React resets state cleanly in one render without stale flashes.",
    "**Minimize impossible states:** replace three booleans (`isLoading`, `isError`, `isSuccess`) with one discriminated union (`status: 'idle' | 'loading' | 'error' | 'success'`).",
    "**Escalate gently:** try colocation, then lifting 1–2 levels, then `children` composition, and only then Context or an external store."
  ],
  deeper: {
    titles: [
      "Resetting child state cleanly with `key={entity.id}`",
      "Modeling state as discriminated unions (no impossible booleans)",
      "Composition (`children`) instead of Context for prop drilling",
      "How colocation beats premature `React.memo`"
    ],
    next: ["react-basics", "virtual-dom-reconciliation-keys", "what-causes-rerender"]
  },
  practice: {
    title: "Where should this state live? (3-step test)",
    after: 1,
    points: [
      ["Step 1: Can I compute it?", "Yes → plain variable during render (NOT `useState`)."],
      ["Step 2: Only 1 component uses it?", "Yes → keep `useState` right inside that component."],
      ["Step 3: 2+ components need it?", "Lift to their **closest common parent** (or use `children` / Context if far apart)."]
    ]
  },
  senior: {
    layers: {
      title: "State placement decision ladder",
      head: ["Level", "When to use"],
      rows: [
        ["Derived variable", "Computable from existing props/state (`total`, `filtered`)"],
        ["Local `useState`", "Used by 1 component (hover, dropdown open, input draft)"],
        ["Lifted to common parent", "Shared by 2–3 nearby siblings (accordion, synced inputs)"],
        ["Component composition", "Avoid drilling props through layout shells (`<Layout header={<UserMenu user={u} />} />`)"],
        ["URL search params", "Filter, sort, tab, page — shareable & survives refresh."],
        ["Context / external store", "Truly app-wide read-heavy state (theme, auth, shopping cart)"]
      ],
      note: "Putting filters/tabs in the **URL** instead of `useState` gives free browser Back/Forward and link sharing."
    },
    groups: [
      [
        "Replacing `useEffect` prop-sync",
        [
          ["Use `key` instead", "`<Editor key={doc.id} initialText={doc.body} />` resets cleanly with zero extra effect render."]
        ]
      ]
    ],
    measure: [
      "**React DevTools Profiler:** highlight updates — if typing in one tiny search box flashes the whole navbar & footer, state is lifted too high."
    ],
    code: {
      lang: "js",
      src: "const cart = [{ qty: 2, price: 15 }, { qty: 1, price: 40 }];\nconst count = cart.reduce((n, i) => n + i.qty, 0);\nconst total = cart.reduce((s, i) => s + i.qty * i.price, 0);\nconsole.log({ count, total });",
      see: "`{ count: 3, total: 70 }` — compute both from `cart`, never duplicate into separate `useState` calls."
    },
    add: "Senior engineers **derive before storing**, **colocate before lifting**, use **`children` composition** before Context, reset prop-seeded forms via **`key={id}`** instead of `useEffect`, and consider **URL state** for filters/tabs."
  },
  sources: [
    ["React Docs: Sharing State Between Components", "https://react.dev/learn/sharing-state-between-components"],
    ["React Docs: Choosing the State Structure", "https://react.dev/learn/choosing-the-state-structure"],
    ["React Docs: You Might Not Need an Effect (Resetting via `key`)", "https://react.dev/learn/you-might-not-need-an-effect"]
  ],
  code: `import { useState } from 'react';

// Parent owns the SINGLE SOURCE OF TRUTH (lifted state)
export function CatalogPage({ products }) {
  const [query, setQuery] = useState('');

  // DERIVED during render — NEVER duplicate in useState!
  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section>
      {/* Data flows DOWN (value); actions flow UP (onChange) */}
      <SearchInput value={query} onChange={setQuery} />
      <ProductCount count={visible.length} total={products.length} />
      <ProductGrid items={visible} />
    </section>
  );
}

function SearchInput({ value, onChange }) {
  // Props are read-only — notify parent via callback!
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Filter products..."
    />
  );
}

function ProductCount({ count, total }) {
  return <p>Showing {count} of {total} products</p>;
}

function ProductGrid({ items }) {
  return <ul>{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}`,
  walk: [
    "`CatalogPage` owns `query` because `SearchInput`, `ProductCount`, and `ProductGrid` all depend on it (closest common parent).",
    "`visible` is **derived directly during render** — no duplicate `filteredProducts` state and no `useEffect` sync.",
    "`SearchInput` receives `value` (down) and calls `onChange` (up) — pure one-way data flow.",
    "Any unrelated state inside `<ProductCard />` (e.g. hover tooltip) stays **colocated** inside that card so the grid doesn't re-render."
  ],
  blocks: {
    main: ["jsx", "Lifted single source of truth + derived list"],
    intro: "Compare the buggy `useState(props.value)` mirror with the clean `key={id}` reset pattern:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Avoid syncing props with useEffect — use key.",
        src: "// BAD: ignores later prop updates (or triggers extra useEffect render!)\nfunction BadEditor({ text }) {\n  const [draft, setDraft] = useState(text);\n  return <textarea value={draft} onChange={e => setDraft(e.target.value)} />;\n}\n\n// GOOD: key resets draft cleanly when switching documents!\n<GoodEditor key={doc.id} initialText={doc.body} />",
        notes: [
          "Changing `key` tells React *'this is a brand-new editor instance'* — React discards old local state and initializes fresh in **one** render."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting the toggles for `shop.example/catalog`, predict whether a computed total or a shared filter query belongs in `useState`.",
    controls: [
      { id: "needSync", label: "Need to stay in sync? (1=2 siblings, 0=1 widget)", min: 0, max: 1, value: 1 },
      { id: "derivable", label: "Computable from existing state? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.derivable) return "Recommendation: <b>Derived variable during render</b> — do NOT use <code>useState</code>.";
      if (!v.needSync) return "Recommendation: <b>Colocated local <code>useState</code></b> inside the single component.";
      return "Recommendation: <b>Lift state up</b> to the closest common parent (pass value down, callback up).";
    }
  },
  exercises: [
    [
      "Spot the redundant state",
      "A component has `const [first, setFirst] = useState('')`, `const [last, setLast] = useState('')`, and `const [full, setFull] = useState('')` updated in a `useEffect`. Fix it.",
      "Can `full` be computed?",
      "Delete `full` state and the `useEffect`. Write **`const full = `${first} ${last}`.trim();`** right during render."
    ],
    [
      "Fix stale `useState(props.user.email)`",
      "User switches from Alice to Bob, yet `<EmailForm user={selectedUser} />` still displays Alice's email inside its input. Why?",
      "`useState` initial argument rule.",
      "`useState` reads its initial value **only on mount**. Pass **`key={selectedUser.id}`** (or make it fully controlled via `value` + `onChange`)."
    ],
    [
      "Colocate to fix typing lag",
      "Typing in a small newsletter `<input>` at the bottom of `<App />` re-renders a huge 2,000-row dashboard. What's the 1-minute fix (no `React.memo`)?",
      "Move the state *down*.",
      "Extract `<NewsletterForm />` with its own local `useState(email)` — typing now re-renders **only** that tiny form."
    ]
  ],
  myths: [
    ["Putting all state in global Context/Redux makes architecture cleaner.", "Over-lifting causes unnecessary re-renders and couples unrelated features — **colocate first**."],
    ["`useState(props.value)` stays synced when `props.value` updates.", "False — `useState` reads its initial value **only on the first render**."],
    ["Every value shown on screen needs its own `useState`.", "If it's computable from existing props/state, make it a **plain derived variable**."],
    ["A child component can safely mutate a nested object inside `props`.", "Never mutate props — treat them as strictly read-only."],
    ["Prop drilling through 2 levels requires Context immediately.", "Normal props are clearer and easier to trace; try **`children` composition** before Context."]
  ],
  mistakes: [
    "Mirroring props into `useState(props.x)` and fighting stale values with `useEffect`.",
    "Storing derivable values (`total`, `filteredList`, `isValid`) in `useState`.",
    "Lifting input/modal state to `<App />` and slowing down the entire tree.",
    "Using three separate booleans (`loading`, `error`, `done`) instead of one `status` union."
  ],
  say: "On `shop.example/catalog`, props are read-only inputs passed down while state is owned memory that triggers re-renders. First, anything computable — like filtered products or cart totals — gets derived during render rather than stored. Second, I colocate state as low as possible so typing only re-renders a tiny subtree. Third, when two siblings must stay in sync, I lift state to their closest common parent, passing data down and callbacks up. I reach for `children` composition before Context, and reset prop-seeded forms with `key={id}` instead of `useEffect`.",
  follow: [
    "For UI state like active tabs, search queries, filters and pagination, I also consider storing it in the URL search params instead of useState so links are shareable and Back/Forward works automatically.",
    ["Why is `useState(props.value)` a common bug?", "`useState` only uses its initial value on mount; later prop changes from the parent won't update the child's state."],
    ["How do you reset a form cleanly when switching selected items?", "Pass `key={item.id}` to the form component so React mounts a fresh instance with clean initial state."],
    ["How can `children` composition eliminate prop drilling?", "The parent holding the data constructs `<UserAvatar user={user} />` directly and passes it as `children` through layout components that never need to know about `user`."],
    ["When should you NOT lift state up?", "When only one component reads/writes it — pushing state down is the easiest free performance win in React."]
  ],
  check: [
    ["What goes wrong if a child component writes `useState(props.user.email)` on `shop.example/catalog` and the user switches accounts?", "`useState` reads its initial argument only on mount, so the child ignores later prop updates forever and shows the previous user's email."],
    ["Why should `filteredProducts` never live in a second `useState` updated inside `useEffect`?", "It duplicates a single source of truth, risks drifting out of sync, and forces a wasted extra render; derive it directly during render."]
  ],
  quiz: [
    ["How would you fix typing lag caused by a tiny newsletter input sitting at the top of `<App />` without adding `React.memo`?", "Colocate the input state down inside its own `<NewsletterForm />` component so keystrokes stop re-rendering the rest of the page."],
    ["When should you choose `children` composition over React Context to pass `user` through two layout wrappers?", "When the intermediate shells do not need `user` themselves — pass `<UserMenu user={user} />` as a prop directly from the parent that owns it."],
    ["How would you reset an editor's local draft when switching from Doc 1 to Doc 2 without a `useEffect`?", "Pass `key={doc.id}` to `<Editor key={doc.id} initialText={doc.body} />` so React mounts a fresh instance in one render."],
    ["Why is storing filters and sort order in URL search params often better than `useState` on `shop.example/catalog`?", "URL state survives page reloads, works with browser Back/Forward, and lets users share exact filtered views as links."]
  ],
  keys: [
    "**Props** = read-only inputs down; **State** = owned memory triggering re-renders.",
    "**Derive** anything computable; never duplicate state or mirror `useState(props.x)`.",
    "**Colocate** state as low as possible; **lift** only to the closest common parent.",
    "Prefer **`children` composition** over early Context, and **`key={id}`** to reset forms."
  ],
  moreKeys: [
    "Model status with a single discriminated union instead of contradictory booleans.",
    "Store shareable filters/tabs/pagination in **URL search params** when helpful."
  ],
  rule: "One source of truth, derive what you can, keep state local, and lift only as high as shared.",
  portal: {
    good: [
      "Props flow down (read-only), callbacks flow up; colocate state low and lift only to nearest shared parent.",
      "Derive computable values during render; use `key={id}` instead of `useEffect` to reset prop-seeded forms."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "state", "architecture"],
      src: "const visible = products.filter(p => p.name.includes(query)); // derive!\n<Editor key={doc.id} initialText={doc.body} /> // reset cleanly!"
    }
  }
});
