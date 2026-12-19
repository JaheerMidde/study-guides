registerGuide("tabs-compound-components", {
  id: "tabs-compound-components",
  track: "react",
  order: 17,
  level: "Medium",
  title: "Design a Tabs component with the compound components pattern",
  concepts: ["react", "patterns", "accessibility", "context"],
  goal: "You will be able to design a **flexible, WAI-ARIA accessible `<Tabs>` component** using the **Compound Components pattern** (`<Tabs><Tabs.List><Tabs.Trigger /><Tabs.Panel /></Tabs>`) — supporting **both controlled (`value`+`onValueChange`) and uncontrolled (`defaultValue`) modes**, **unique `useId()` wiring**, **roving `tabIndex` keyboard arrows (`ArrowLeft`/`ArrowRight`/`Home`/`End`)**, and **clean Context composition**!",
  expects: "Signature Medium/Senior UI-component design question (same pattern behind **Radix UI, Headless UI, Reach UI, shadcn/ui**!). Interviewers look for **clean composable API**, **zero prop-explosion** (`tabs={[...]}`), **controlled + uncontrolled support**, **missing-Provider guard**, and **real WAI-ARIA keyboard accessibility**!",
  ask: [
    "Why use the **compound components pattern** (`<Tabs.List>`, `<Tabs.Trigger>`, `<Tabs.Panel>`) instead of `<Tabs items={[...]} />`?",
    "How do the subcomponents share `activeTab` and `setActiveTab` cleanly — even when wrapped in extra layout `<div>`s?",
    "How do you support **both** controlled (`value` / `onValueChange`) and uncontrolled (`defaultValue`) modes?",
    "What ARIA roles, attributes, and keyboard shortcuts make Tabs truly accessible?"
  ],
  words: [
    ["Compound components pattern", "API where a parent (`<Tabs>`) and cooperative subcomponents (`<Tabs.List>`, `<Tabs.Trigger>`, `<Tabs.Panel>`) share implicit state via Context (like `<select>` + `<option>`!)."],
    ["Configuration prop explosion", "Anti-pattern where `<Tabs tabs={[{ label, icon, badge, disabled, renderContent, wrapperClass }]} />` grows 25 brittle props!"],
    ["Implicit shared Context", "Using `TabsContext` instead of `React.Children.map` + `cloneElement` so subcomponents keep working even when nested inside extra `<div>` layout wrappers!"],
    ["`React.cloneElement` limitation", "Only reaches *direct* children — breaks the moment a user puts a `<div className='toolbar'>` around `<Tabs.Trigger>`!"],
    ["Controlled vs uncontrolled", "Controlled: caller passes `value` + `onValueChange`. Uncontrolled: caller passes `defaultValue` and `<Tabs>` owns internal `useState`!"],
    ["`useId()` hook", "React 18+ hook generating stable, SSR-safe unique ID prefixes so two `<Tabs>` widgets on the same page never collide on `id` / `aria-controls`!"],
    ["ARIA Tabs roles", "`role='tablist'` on list, `role='tab'` + `aria-selected` + `aria-controls` on trigger, `role='tabpanel'` + `aria-labelledby` on panel."],
    ["Roving `tabIndex`", "Active tab gets **`tabIndex={0}`**; inactive tabs get **`tabIndex={-1}`** — pressing `Tab` jumps into the active tab once, then Arrow keys move across tabs!"],
    ["Arrow / Home / End navigation", "WAI-ARIA keyboard spec: `ArrowRight`/`ArrowLeft` cycle tabs (skipping `disabled`!); `Home` jumps to first; `End` jumps to last."],
    ["Manual vs automatic activation", "Automatic: arrow keys immediately select the focused tab. Manual: arrows move focus, `Enter`/`Space` activates (better when switching triggers heavy fetches!)."],
    ["Lazy / unmount panels", "Choice between `hidden` (keeps DOM/state alive across switches) vs unmounting inactive panels (saves memory/resets forms)."],
    ["Static dot-property API", "Attaching `Tabs.List = TabsList; Tabs.Trigger = TabsTrigger; Tabs.Panel = TabsPanel;` (or exporting named components for tree-shaking!)."]
  ],
  like: [
    "HTML's built-in `<select>` and `<option>`",
    "This explains compound components better than any diagram.",
    [
      ["Rigid prop-bag `<Select options={[...]} />`", "Hard to customize icons, groups, dividers, or layout without inventing 20 new props."],
      ["Compound `<Tabs>` + `<Tabs.Trigger>`", "You arrange JSX freely like Lego bricks — put a badge, divider, or wrapper `<div>` anywhere, while Context quietly wires them together!"]
    ]
  ],
  flow: [
    "`<Tabs>` creates `baseId = useId()` + controlled/uncontrolled `active` state",
    "Provides `{ active, select, baseId }` via `TabsContext`",
    "`<Tabs.List>` sets `role='tablist'` + handles `ArrowLeft`/`ArrowRight`/`Home`/`End`",
    "`<Tabs.Trigger>` sets `role='tab'`, `aria-selected`, roving `tabIndex`, `aria-controls`",
    "`<Tabs.Panel>` sets `role='tabpanel'`, `aria-labelledby`, `hidden={!isActive}`"
  ],
  who: ["Context not clone", "ctrl + unctrl", "`useId()` ARIA", "roving `tabIndex`", "Arrow/Home/End"],
  read: "Use **Context (NOT `cloneElement`)** to coordinate compound `<Tabs>` subcomponents, wire **both controlled & uncontrolled** modes, generate unique IDs with **`useId()`**, and add **roving `tabIndex` + Arrow keys**!",
  explain: [
    "Compare `<Tabs items={[...]} />` with **`<Tabs><Tabs.List><Tabs.Trigger value='a'>...</Tabs.Trigger></Tabs.List><Tabs.Panel value='a'>...</Tabs.Panel></Tabs>`**. With the **compound components pattern**, callers get full JSX freedom — custom icons, layout wrappers, tooltips, headings, or conditional tabs — with **zero config-prop explosion**!",
    "Always wire subcomponents via **React Context** (never `React.Children.map` + `cloneElement`, which breaks the second someone wraps `<Tabs.Trigger>` inside a `<div>`!). Keep `<Tabs>` flexible by supporting **both uncontrolled** (`defaultValue`) and **controlled** (`value` + `onValueChange`) modes, and call **`useId()`** so `aria-controls` / `aria-labelledby` never collide when two `<Tabs>` sit on the same page.",
    "Finally, real **WAI-ARIA keyboard polish** wins the interview: **`role='tablist'` / `'tab'` / `'tabpanel'`**, **roving `tabIndex`** (only active tab is `0`, others `-1` so keyboard users don't hit `Tab` 8 times just to reach the panel!), and **`ArrowLeft` / `ArrowRight` / `Home` / `End`** skipping disabled tabs."
  ],
  steps: [
    [
      "Pick Context over `React.cloneElement`",
      "`cloneElement` only reaches direct children and breaks silently when callers add a `<div>` or `<Tooltip>` wrapper. `TabsContext` works at **any nesting depth**!",
      "Export a guarded `useTabsContext()` that throws a clear error if `<Tabs.Trigger>` renders outside `<Tabs>`."
    ],
    [
      "Support BOTH controlled and uncontrolled modes",
      "`const isControlled = value !== undefined;` `const active = isControlled ? value : internalValue;` and `select(next)` updates internal state when uncontrolled *and* always calls `onValueChange?.(next)`!",
      "Tiny 6-line helper (`useControllableState`) reused across Dialog, Select, Accordion, Tabs!"
    ],
    [
      "Generate SSR-safe unique ARIA IDs with `useId()`",
      "Build deterministic IDs: `${baseId}-tab-${value}` and `${baseId}-panel-${value}` so `aria-controls` and `aria-labelledby` match 1-to-1 even with 3 `<Tabs>` widgets on one page!",
      "Never use `Math.random()` (causes SSR hydration mismatches!)."
    ],
    [
      "Implement WAI-ARIA roles & roving `tabIndex`",
      "`<Tabs.List>`: `role='tablist'`. `<Tabs.Trigger>`: `role='tab'`, `aria-selected={isActive}`, **`tabIndex={isActive ? 0 : -1}`**, `aria-controls={panelId}`. `<Tabs.Panel>`: `role='tabpanel'`, `aria-labelledby={tabId}`, `hidden={!isActive}` (or conditional unmount for lazy panels!).",
      "Setting `type='button'` on every trigger prevents accidentally submitting a parent `<form>`!"
    ],
    [
      "Add Arrow / Home / End keyboard navigation",
      "On `keydown` inside `tablist`, query enabled `[role='tab']:not([disabled])` buttons, compute next wrapped index (`ArrowRight`/`ArrowLeft`/`Home`/`End`), call `.focus()` (and select it in automatic mode!).",
      "Matches the exact W3C WAI-ARIA Tabs Authoring Practices Guide!"
    ],
    [
      "Attach subcomponents cleanly (and note tree-shaking)",
      "`Tabs.List = TabsList; Tabs.Trigger = TabsTrigger; Tabs.Panel = TabsPanel;` — super clean DX! Bonus note: in design-system libraries, exporting named `TabsList`, `TabsTrigger`, `TabsPanel` too enables optimal tree-shaking and RSC compatibility.",
      "One import gives people all the parts, and named exports help tools remove what isn't used."
    ]
  ],
  detail: {
    gives: "Composable, zero-prop-explosion, WAI-ARIA accessible `<Tabs>` ready for controlled or uncontrolled usage and SSR.",
    not: "Don't forget **`type='button'`** on `<Tabs.Trigger>` — otherwise clicking a tab inside a `<form>` submits the form!"
  },
  tables: [
    {
      at: 4,
      title: "WAI-ARIA Tabs roles & keyboard contract",
      head: ["Element", "Role", "Key attributes / behavior"],
      rows: [
        ["`<Tabs.List>`", "`tablist`", "Handles `ArrowLeft`/`ArrowRight`/`Home`/`End` (plus `aria-label`)"],
        ["`<Tabs.Trigger>`", "`tab`", "`type='button'`, `aria-selected`, `aria-controls`, **roving `tabIndex`** (`0` / `-1`)"],
        ["`<Tabs.Panel>`", "`tabpanel`", "`aria-labelledby`, `tabIndex={0}` (optional), `hidden={!isActive}`"]
      ],
      note: "With roving `tabIndex`, pressing **`Tab`** once moves from tab header straight into the panel content!"
    }
  ],
  more: {
    5: {
      how: "Verify wrapping Arrow / Home / End keyboard index math in Node JS:",
      lang: "js",
      code: "function nextTab(cur, len, key) {\n  if (key === 'Home') return 0;\n  if (key === 'End') return len - 1;\n  if (key === 'ArrowRight') return (cur + 1) % len;\n  if (key === 'ArrowLeft') return (cur - 1 + len) % len;\n  return cur;\n}\nconsole.log('Right from last (2 of 3):', nextTab(2, 3, 'ArrowRight'));\nconsole.log('Left from first (0 of 3):', nextTab(0, 3, 'ArrowLeft'));\nconsole.log('End:', nextTab(0, 3, 'End'));",
      out: "Right from last (2 of 3): 0\nLeft from first (0 of 3): 2\nEnd: 2",
      see: "Clean modulo wrap handles `ArrowRight`, `ArrowLeft`, `Home`, and `End` effortlessly!"
    }
  },
  staff: [
    "**`type='button'` on `<Tabs.Trigger>`:** native `<button>` defaults to `type='submit'` inside a `<form>` — a super common real-world bug!",
    "**Preserve state vs unmount (`hidden` vs conditional):** `hidden={!isActive}` keeps scroll position & form drafts alive when flipping tabs; unmounting (`if (!isActive) return null`) saves memory for heavy charts/tables — expose `unmountOnHide` or `forceMount`!",
    "**Avoid `Math.random()` for ARIA IDs:** always use **`useId()`** so SSR HTML matches client hydration 100%.",
    "**RSC / Next.js note:** dot-property attachment (`Tabs.List = ...`) can behave oddly across the Server/Client component boundary in older bundlers — exporting named `Tabs`, `TabsList`, `TabsTrigger`, `TabsPanel` alongside (or instead) works everywhere cleanly!"
  ],
  deeper: {
    titles: [
      "Why `Context` beats `React.cloneElement` in compound components",
      "Controlled + uncontrolled `useControllableState` helper",
      "Manual vs automatic activation for fetch-heavy tab panels",
      "Why `hidden` vs unmounting inactive tab panels matters"
    ],
    next: ["react-context-rerenders", "accessibility-basics", "controlled-vs-uncontrolled"]
  },
  practice: {
    title: "Tabs accessibility checklist",
    after: 1,
    points: [
      ["`useId()` for IDs", "`aria-controls` ↔ `id` and `aria-labelledby` ↔ `id` match uniquely per instance."],
      ["Roving `tabIndex`", "Active tab `0`, inactive tabs `-1`, Arrow keys skip `disabled`."],
      ["`type='button'`", "Never accidentally submit an enclosing `<form>`!"]
    ]
  },
  senior: {
    layers: {
      title: "Production `<Tabs>` design",
      head: ["Concern", "Implementation"],
      rows: [
        ["Sharing state", "`TabsContext` + guarded `useTabsContext()` (NOT `cloneElement`!)"],
        ["State modes", "Both controlled (`value` + `onValueChange`) and uncontrolled (`defaultValue`)"],
        ["Unique ARIA IDs", "`useId()` prefix (`${base}-tab-${val}` / `${base}-panel-${val}`)"],
        ["Keyboard nav", "Roving `tabIndex` + `ArrowLeft`/`ArrowRight`/`Home`/`End` (skip disabled)"],
        ["Panel lifecycle", "`hidden` keeps state alive (opt-in unmount for heavy tabs)"]
      ],
      note: "This exact architecture powers **Radix UI Tabs**, **Headless UI**, and **shadcn/ui**."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Switching controlled ↔ uncontrolled mid-life", "Warn in dev if `value` flips between `undefined` and defined (same rule as `<input>`)!"]
        ]
      ]
    ],
    measure: [
      "**Keyboard QA:** hit `Tab` into tablist → `ArrowRight` wraps & skips disabled → `Home`/`End` work → `Tab` moves straight into active panel."
    ],
    code: {
      lang: "js",
      src: "const makeIds = (base, v) => ({ tabId: `${base}-tab-${v}`, panelId: `${base}-panel-${v}` });\nconsole.log(makeIds(':r1:', 'billing'));",
      see: "`{ tabId: ':r1:-tab-billing', panelId: ':r1:-panel-billing' }` — guaranteed unique across SSR & multiple instances!"
    },
    add: "Senior engineers pick **Context over `cloneElement`**, support **controlled + uncontrolled**, use **`useId()`** (SSR-safe!), implement **roving `tabIndex` + Arrow/Home/End skipping disabled**, add **`type='button'`**, and note **`hidden` vs unmount** + **RSC named exports**."
  },
  sources: [
    ["W3C WAI-ARIA APG: Tabs Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/"],
    ["React Docs: `useId()`", "https://react.dev/reference/react/useId"],
    ["React Docs: Passing Data Deeply with Context", "https://react.dev/learn/passing-data-deeply-with-context"]
  ],
  code: `import { createContext, useContext, useId, useState } from 'react';

const TabsContext = createContext(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs subcomponents must be used inside <Tabs>');
  return ctx;
}

export function Tabs({ defaultValue, value, onValueChange, children }) {
  const baseId = useId(); // SSR-safe unique prefix (no ID collisions!)
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const active = isControlled ? value : internal;

  function select(next) {
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <TabsContext.Provider value={{ active, select, baseId }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({ label, children }) {
  function onKeyDown(e) {
    const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]:not([disabled])')];
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1 || tabs.length === 0) return;

    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;

    e.preventDefault();
    tabs[next].focus();
    tabs[next].click(); // automatic activation
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}

function TabsTrigger({ value, disabled, children }) {
  const { active, select, baseId } = useTabsContext();
  const isActive = active === value;
  return (
    <button
      type="button" // prevent accidentally submitting enclosing <form>!
      role="tab"
      id={\`\${baseId}-tab-\${value}\`}
      aria-selected={isActive}
      aria-controls={\`\${baseId}-panel-\${value}\`}
      tabIndex={isActive ? 0 : -1} // roving tabIndex!
      disabled={disabled}
      onClick={() => select(value)}
    >
      {children}
    </button>
  );
}

function TabsPanel({ value, children }) {
  const { active, baseId } = useTabsContext();
  const isActive = active === value;
  return (
    <div
      role="tabpanel"
      id={\`\${baseId}-panel-\${value}\`}
      aria-labelledby={\`\${baseId}-tab-\${value}\`}
      hidden={!isActive}
    >
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Panel = TabsPanel;`,
  walk: [
    "`Tabs` supports **both** uncontrolled (`defaultValue`) and controlled (`value` + `onValueChange`) modes, generating collision-free IDs via `useId()`.",
    "`TabsContext` lets subcomponents sit anywhere inside `<Tabs>` (even inside layout `<div>`s!) and throws loudly if misused outside `<Tabs>`.",
    "`TabsList` handles `ArrowRight`/`ArrowLeft`/`Home`/`End`, querying only enabled `[role='tab']:not([disabled])` buttons.",
    "`TabsTrigger` uses `type='button'`, `aria-selected`, `aria-controls`, and **roving `tabIndex`** (`0` active, `-1` inactive)."
  ],
  blocks: {
    main: ["jsx", "Accessible Compound <Tabs> component"],
    intro: "Look how clean and flexible the consumer API becomes (even with extra wrapper markup!):",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Clean composable consumer usage",
        src: "<Tabs defaultValue=\"overview\">\n  <Tabs.List label=\"Account sections\">\n    <Tabs.Trigger value=\"overview\">Overview</Tabs.Trigger>\n    <div className=\"badge-wrap\">\n      <Tabs.Trigger value=\"billing\">Billing</Tabs.Trigger>\n    </div>\n    <Tabs.Trigger value=\"audit\" disabled>Audit</Tabs.Trigger>\n  </Tabs.List>\n  <Tabs.Panel value=\"overview\"><Overview /></Tabs.Panel>\n  <Tabs.Panel value=\"billing\"><Billing /></Tabs.Panel>\n</Tabs>",
        notes: [
          "Wrapping `Billing` inside `<div className='badge-wrap'>` works seamlessly — **`React.cloneElement` would have broken right there!**"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "active", label: "Active tab (0=Overview, 1=Billing, 2=Security)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      const names = ["Overview", "Billing", "Security"];
      return names.map((n, i) =>
        `<code>${n}</code>: <code>aria-selected=${i === v.active}</code> · <code>tabIndex=${i === v.active ? 0 : -1}</code>`
      ).join("<br>");
    }
  },
  exercises: [
    [
      "Why pick Context over `React.cloneElement`?",
      "A caller wraps `<Tabs.Trigger value='billing'>` inside `<Tooltip><Tabs.Trigger /></Tooltip>`. What breaks with `React.Children.map` + `cloneElement`?",
      "Direct children only.",
      "`cloneElement` only reaches direct children — `<Tabs.Trigger>` never receives `active` or `select`! Context reaches any nesting depth cleanly."
    ],
    [
      "Spot the missing HTML attribute on `<Tabs.Trigger>`",
      "A `<Tabs>` widget lives inside a Settings `<form>`. Clicking the 'Billing' tab accidentally submits the entire form! Fix in 1 attribute.",
      "Default `<button>` type.",
      "Add **`type='button'`** — `<button>` defaults to `type='submit'` inside a `<form>`!"
    ],
    [
      "Why roving `tabIndex` (`0` / `-1`)?",
      "A tablist has 12 tabs. Why shouldn't every tab have `tabIndex={0}`?",
      "Keyboard navigation ergonomics.",
      "With all `tabIndex={0}`, keyboard users must hit **`Tab` 12 times** just to reach the panel! Roving `tabIndex` makes the tablist **one** `Tab` stop, with Arrow keys cycling inside."
    ]
  ],
  myths: [
    ["`React.cloneElement` is the standard way to build compound components.", "No — it breaks with wrapper `<div>`s or `<Tooltip>`s; always prefer **Context**!"],
    ["`<button>` inside a `<Tabs>` doesn't need `type='button'`.", "Inside any `<form>`, a bare `<button>` defaults to `type='submit'` and submits the form!"],
    ["Using `Math.random()` for `aria-controls` IDs is safe.", "Causes SSR hydration mismatches — always use React's **`useId()`**."],
    ["Every tab should be reachable with the `Tab` key.", "WAI-ARIA Tabs uses **roving `tabIndex`**: only the active tab is `0`; arrows move across tabs."],
    ["Compound components cannot support controlled mode.", "Supporting both `value`/`onValueChange` (controlled) and `defaultValue` (uncontrolled) takes ~6 lines!"]
  ],
  mistakes: [
    "Using `React.Children.map` + `cloneElement` instead of Context.",
    "Omitting `type='button'` on `<Tabs.Trigger>`.",
    "Hardcoding `id='tab-1'` (collides when two `<Tabs>` render on the same page!).",
    "Forgetting to skip `disabled` tabs during Arrow-key navigation."
  ],
  say: "I build Tabs with the compound components pattern — Tabs, Tabs.List, Tabs.Trigger and Tabs.Panel — so callers get full JSX layout flexibility without a giant config-prop bag. I share state through React Context with a guarded hook rather than cloneElement, so subcomponents still work even when wrapped in extra layout divs or tooltips. The root supports both controlled mode (value and onValueChange) and uncontrolled mode (defaultValue), uses React's useId() for collision-free SSR-safe aria-controls and aria-labelledby pairs, sets type='button' on triggers, implements roving tabIndex (0 on active, -1 on inactive) with ArrowLeft, ArrowRight, Home and End skipping disabled tabs, and keeps panels mounted with hidden by default (with an optional unmount prop for heavy views).",
  follow: [
    "Note that in Next.js App Router / RSC codebases, exporting named TabsList, TabsTrigger and TabsPanel alongside dot-property attachments improves tree-shaking and bundler compatibility across the Server/Client boundary.",
    ["Why use Context instead of `React.cloneElement`?", "`cloneElement` only injects props into direct children; wrapping a trigger in a `<div>` or `<Tooltip>` silently breaks it."],
    ["How do you prevent ID collisions when two `<Tabs>` appear on the same page?", "Generate a unique SSR-safe prefix with React's **`useId()`**."],
    ["Explain roving `tabIndex` on Tabs.", "Active tab gets `tabIndex={0}`, inactive tabs get `-1`, so pressing `Tab` enters once and Arrow keys move between tabs."],
    ["Difference between `hidden={!isActive}` and unmounting inactive panels?", "`hidden` preserves form drafts/scroll state across switches; unmounting saves memory for heavy panels or resets state."]
  ],
  check: [
    ["Why is Context better than `React.cloneElement` for compound components?", "Works at **any nesting depth** (even inside wrapper `<div>`s or `<Tooltip>`s)."],
    ["Which React hook generates unique, SSR-safe IDs for `aria-controls`?", "`useId()`."]
  ],
  quiz: [
    ["What `tabIndex` values does roving `tabIndex` assign to active vs inactive tabs?", "Active: **`0`**, inactive: **`-1`**."],
    ["Which attribute stops `<Tabs.Trigger>` from submitting a parent `<form>`?", "`type='button'`."],
    ["Which keys navigate across tabs in WAI-ARIA?", "`ArrowLeft`, `ArrowRight`, `Home`, `End` (skipping `disabled` tabs)."],
    ["What happens if a consumer passes `value` AND `onValueChange` to `<Tabs>`?", "Runs in **controlled mode** (caller owns the active tab)."]
  ],
  keys: [
    "Use **Context (never `cloneElement`)** + guarded `useTabsContext()`.",
    "Support **both controlled** (`value`+`onValueChange`) and **uncontrolled** (`defaultValue`).",
    "Wire SSR-safe **`useId()`** for `aria-controls` ↔ `aria-labelledby`, plus **`type='button'`**.",
    "Implement **roving `tabIndex` (`0`/`-1`)** + **Arrow/Home/End** skipping `disabled`."
  ],
  moreKeys: [
    "`hidden` preserves panel state; opt-in unmount saves memory for heavy views.",
    "Export named subcomponents alongside `Tabs.*` for optimal tree-shaking & RSC."
  ],
  rule: "Compose via Context, wire `useId()`, trap nothing on `Tab`, and let Arrow keys do the walking.",
  portal: {
    good: [
      "Compound `<Tabs>` uses Context (not `cloneElement`), supports controlled + uncontrolled & `useId()`.",
      "WAI-ARIA: `tablist`/`tab`/`tabpanel`, `type='button'`, roving `tabIndex` (0/-1), Arrow/Home/End."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "patterns", "accessibility"],
      src: "<button type=\"button\" role=\"tab\" aria-selected={isActive} tabIndex={isActive ? 0 : -1} />"
    }
  }
});
