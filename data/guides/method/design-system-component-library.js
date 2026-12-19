registerGuide("design-system-component-library", {
  id: "design-system-component-library",
  track: "method",
  order: 7,
  level: "Hard",
  title: "Design a design system and component library: API, theming, versioning and adoption",
  concepts: ["system-design", "architecture", "accessibility", "css"],
  goal: "You will be able to **design an organization-wide Design System & Component Library** covering **all 4 Staff pillars** — **Component API design** (headless primitives + composition, accessible defaults, escape hatches), **3-tier Design Tokens & zero-runtime Theming** (CSS custom properties, dark mode, multi-brand!), **Versioning & Safe Upgrades** (SemVer, codemods, deprecation windows, tree-shaking!), and **Adoption & Governance** (contribution RFC, docs/Storybook, adoption metrics)!",
  expects: "Classic Staff/Hard frontend architecture interview! Candidates often talk only about `<Button variant='primary' />`. Interviewers specifically test **how you prevent prop explosion**, **how CSS variables power instant multi-brand theming with zero React re-renders**, **how 30 product squads upgrade without breaking**, and **how you drive real adoption instead of becoming an ivory-tower bottleneck**!",
  ask: [
    "How do you design component APIs that stay flexible **without turning into a 30-prop nightmare**?",
    "Design a **multi-brand + dark-mode theming system** using **3-tier design tokens**.",
    "How do **30 independent squads** safely upgrade major versions without stalling product work?",
    "How do you measure **adoption** and decide what **belongs inside** vs **outside** the design system?"
  ],
  words: [
    ["3-tier Design Tokens", "**Primitive** (`blue-600`) → **Semantic** (`--color-action-primary`) → **Component** (`--button-bg`) — swap brands/themes by changing **one token layer**!"],
    ["CSS Custom Properties theming", "Exposing semantic tokens as CSS variables (`var(--color-surface)`) — instant dark mode & multi-brand switching with **0 JS bundle bloat and 0 React re-renders**!"],
    ["Headless primitive layer", "Unstyled, 100%-accessible behavior (Radix / React Aria: focus traps, ARIA roles, keyboard nav) wrapped by your **styled brand components**!"],
    ["Composition over prop explosion", "Compound API (`<Card><Card.Header /><Card.Body /></Card>`) beats `<Card title subtitle icon footerBadge hideBorder extraActions />`!"],
    ["Controlled + uncontrolled API", "Supporting both `value`+`onValueChange` AND `defaultValue` consistently across every interactive primitive."],
    ["Polymorphic / `asChild` pattern", "Letting `<Button asChild><Link href='/'>Home</Link></Button>` render as a real `<a>` link with button styling (preserves semantics & routing!)."],
    ["Tree-shaking (`sideEffects: false`)", "Shipping clean ESM per-component entrypoints so importing `Button` never drags in `DatePicker` and `DataTable`!"],
    ["Semantic Versioning (SemVer)", "`major.minor.patch` — breaking API changes require **major** bumps + migration guide + **automated codemods** (`jscodeshift`)!"],
    ["Deprecation window", "Marking old props `@deprecated` + dev console warning for 1–2 quarters **before** removing in the next major version."],
    ["Style isolation (`@layer`) ", "Wrapping design-system styles inside CSS **`@layer ds-base, ds-components`** so host apps override safely without `!important` wars!"],
    ["Escape hatch", "Forwarding `className`, `style`, `ref`, and native HTML props (`...rest`) so product squads aren't blocked when they need a minor tweak."],
    ["Federated contribution model", "Design-system core team stewards architecture & a11y, while **product squads contribute** new shared components via lightweight RFCs — avoids ivory-tower bottlenecks!"]
  ],
  like: [
    "Lego blocks + standardized city building codes",
    "This explains tokens, headless primitives, SemVer, and adoption in ten seconds!",
    [
      ["3-tier Design Tokens", "Changing the city's **paint palette spec** (Semantic tokens) repaints every house from daylight to night mode **instantly** — zero knocking down walls!"],
      ["Composition (`<Card.Header />`)", "Handing builders **reusable bricks** instead of one rigid pre-glued mansion with 35 toggle switches!"],
      ["Codemods + deprecation window", "Giving every homeowner a **free rewiring adapter + 6 months notice** before upgrading electrical outlets!"]
    ]
  ],
  flow: [
    "**1. Foundation:** 3-tier **Design Tokens** -> JSON source (Style Dictionary) -> **CSS variables** (`@layer`)",
    "**2. Architecture:** **Headless a11y primitives** (Radix/React Aria) + **composed styled API** + `asChild` + `...rest` escape hatch",
    "**3. Packaging:** **ESM tree-shakeable**, strict TS types, zero CSS runtime, **visual regression + `axe` tests**",
    "**4. Upgrades:** **SemVer** + `@deprecated` warnings + **codemods** (`jscodeshift`) + minor-first rollout",
    "**5. Adoption:** Storybook interactive docs, **Rule of 3** (promote when 3 squads need it!), **automated usage tracking**"
  ],
  who: ["3-tier CSS tokens", "headless + compose", "`asChild` + `...rest`", "codemods + SemVer", "Rule of 3"],
  read: "Power themes with **3-tier CSS-variable tokens**, pair **headless a11y primitives with compound composition**, protect upgrades with **SemVer + deprecation + codemods**, and drive adoption with **docs & a federated Rule-of-3 model**!",
  explain: [
    "Start by defining **what the system IS and IS NOT**: a design system solves **consistency, accessibility, speed of delivery, and multi-brand theming** across many squads — it is **NOT** a place for one-off campaign banners or single-squad business widgets! Use the **Rule of 3**: promote a component into the shared library once **2–3 squads** share the same real pattern.",
    "**API & Theming:** build on **3-tier Design Tokens** (Primitive → Semantic → Component) exported from a single JSON source to **CSS custom properties** (`--color-bg-surface`, `--space-4`) wrapped in CSS **`@layer`** — enabling **instant dark mode & multi-brand switching with zero React re-renders and zero runtime CSS-in-JS cost!** For component APIs, layer **styled brand components** on top of battle-tested **headless a11y primitives** (Radix / React Aria), prefer **compound composition** over 30-prop bags, support **`asChild`** (for `<Link>`/`<a>` inside `<Button>`!), forward **`ref` + `className` + native HTML props**, and keep interactive controls consistent (`value`/`onValueChange` + `defaultValue`).",
    "**Versioning, Packaging & Adoption:** ship **tree-shakeable ESM** (`sideEffects: false`), **automated `axe` + Playwright visual regression + keyboard tests** on every PR, and **strict SemVer** with **1–2 quarter deprecation warnings + automated `jscodeshift` codemods** so 30 squads upgrade major versions in minutes instead of stalling for months! Pair with searchable Storybook docs, clear contribution RFCs, and **adoption dashboards** tracking % usage, outdated versions, and detached overrides."
  ],
  steps: [
    [
      "Clarify scope & the 'Rule of 3' boundary",
      "Decide: *How many brands/themes?*, *How many squads?*, *React-only or multi-framework (Web Components)?*, *SSR/RSC support (Next.js App Router `'use client'` boundaries)?*.",
      "Keep business-specific widgets (`CheckoutSummary`) **out** of the core library — promote reusable UI primitives once 3 squads need them!"
    ],
    [
      "Build 3-tier Design Tokens -> CSS Custom Properties",
      "**Primitive:** `--palette-blue-600: #2563eb`. **Semantic:** `--color-action-primary: var(--palette-blue-600)`. **Component:** `--btn-primary-bg: var(--color-action-primary)`.",
      "Flipping `[data-theme='dark']` or `[data-brand='enterprise']` overrides **Semantic tokens only** — **0 JS runtime, 0 React re-renders!**"
    ],
    [
      "Design composable, accessible Component APIs",
      "Wrap **headless primitives** (Radix / React Aria) so focus traps, roving `tabIndex`, and ARIA roles come rock-solid. Prefer **compound components** (`<Dialog.Trigger>`, `<Card.Header>`), **explicit `asChild` polymorphism**, consistent controlled/uncontrolled props, and **always forward `ref`, `className`, and `...rest`**!",
      "Teams can combine small parts for cases you never planned, without asking for a new option."
    ],
    [
      "Package cleanly (Tree-shaking, CSS `@layer`, RSC)",
      "Export ESM with **`sideEffects: false`** (never force a 300 KB bundle when importing `<Button />`!). Wrap library CSS inside **`@layer ds-tokens, ds-components`** so consumers override cleanly without `!important`. Mark interactive primitives `'use client'` properly for Next.js RSC!",
      "A library that makes every app heavier, or that is hard to adjust, will not be used."
    ],
    [
      "Enforce quality & fearless upgrades (SemVer + Codemods)",
      "Gate every PR with **TypeScript, unit/keyboard tests, `axe` a11y checks, Playwright visual regression**, and bundle-size budgets. For breaking changes: **1) `@deprecated` warning** for 1–2 quarters, **2) major SemVer bump**, **3) automated `jscodeshift` codemod** upgrading 95% of call sites automatically!",
      "Teams update only if they trust that nothing breaks and the work is small."
    ],
    [
      "Drive Adoption & Federated Governance (avoid ivory tower!)",
      "Adopt a **federated model**: core team owns tokens, primitives, a11y, and review bars; product squads propose/build components via short RFCs. Track **adoption %**, **version lag**, **override hacks**, and **a11y defect count** — run office hours & pair with squads during migrations!",
      "A library without users has no value, and people support what they helped to build."
    ]
  ],
  detail: {
    gives: "Accessible, consistent, instant-themed UI across 30+ squads with painless codemod-assisted upgrades and zero runtime CSS overhead.",
    not: "A design system is **not** a rigid prison blocking teams — thoughtful **escape hatches** (`className`, `asChild`, composition) prevent squads from forking copies!"
  },
  tables: [
    {
      at: 2,
      title: "3-tier Design Tokens (how multi-brand + dark mode work effortlessly)",
      head: ["Tier", "Example", "Changes on dark mode / rebrand?"],
      rows: [
        ["**1. Primitive**", "`--blue-600: #2563eb`, `--space-4: 1rem`", "Rarely (raw palette catalog)"],
        ["**2. Semantic**", "`--color-bg-surface`, `--color-text-danger`", "**YES! (override here only!)**"],
        ["**3. Component**", "`--btn-primary-bg: var(--color-action)`", "Optional fine-tuning per brand"]
      ],
      note: "Never let product code reference **Primitive tokens (`--blue-600`)** directly — enforce **`--color-surface`** via ESLint/Stylelint!"
    },
    {
      at: 5,
      title: "Safe upgrade playbook across 30 squads",
      head: ["Stage", "Action", "Result"],
      rows: [
        ["`v2.4` (deprecate)", "Add `@deprecated` JSDoc + dev console warning + new API side-by-side", "Zero breakage; teams migrate gradually"],
        ["`v3.0` (major)", "Ship SemVer major + **automated `jscodeshift` codemod** + migration doc", "1 command upgrades 95% of imports/props"],
        ["Post-release", "Support `v2` security patches for fixed window; track version lag dashboard", "No team stuck behind forever!"]
      ],
      note: "Remember: **multi-brand MFEs** must avoid CSS collisions via **`@layer` + scoped class prefixes** (e.g. `ds-btn`)!"
    }
  ],
  more: {
    2: {
      how: "See how flipping 1 attribute switches **every component** to dark mode with **0 React re-renders**:",
      lang: "css",
      code: ":root {\n  --blue-600: #2563eb;\n  --color-bg: #ffffff;\n  --color-action: var(--blue-600);\n}\n[data-theme=\"dark\"] {\n  --color-bg: #0f172a;\n  --color-action: #60a5fa;\n}\n@layer ds-components {\n  .ds-btn { background: var(--color-action); }\n}",
      see: "Zero JS runtime, zero Context provider storm, **instant dark mode & SSR-safe first paint!**"
    }
  },
  staff: [
    "**Don't forget `sideEffects: ['**/*.css']` in `package.json`!** Writing `sideEffects: false` blindly makes Vite/Webpack **delete your imported CSS files** during production builds!",
    "**Never ship a monolithic single package that forces `v3` upgrades on all 30 squads simultaneously** — consider either **clear codemods + pinned minor releases** or per-component packages (trade-off: version skew vs easy atomic upgrades!).",
    "**Watch Micro-Frontend CSS skew:** two remotes loading `ds@v2` and `ds@v3` on the same page can clobber `.ds-btn` unless classes/CSS layers are version-scoped or aligned!",
    "**Measure adoption honestly:** *'how many squads use `<Button>`?'* isn't enough — also measure **how many override it with `!important` hacks** (that signals a missing API or token!)."
  ],
  deeper: {
    titles: [
      "The `sideEffects: ['**/*.css']` bundler trap!",
      "Single package vs per-component packages (version skew trade-off)",
      "CSS `@layer` & version-prefixing in federated micro-frontends",
      "Using `asChild` (Slot) instead of complex TypeScript `as` generics"
    ],
    next: ["design-method", "tabs-compound-components", "error-boundaries-suspense"]
  },
  practice: {
    title: "Design system PR quality bar",
    after: 1,
    points: [
      ["API check", "Compound over 30 props, `asChild` / `...rest` escape hatch, strict TS types."],
      ["A11y check", "Headless primitive base + keyboard tests + **`axe`** in CI."],
      ["Packaging & tokens", "Semantic CSS vars (no hardcoded hex!), `@layer`, `sideEffects: ['**/*.css']`."]
    ]
  },
  senior: {
    layers: {
      title: "Design System 4-pillar architecture",
      head: ["Pillar", "Decision"],
      rows: [
        ["**Tokens & Theme**", "3-tier (Primitive → Semantic → Component) → CSS vars + **`@layer`** (0 JS runtime!)"],
        ["**Component API**", "Headless a11y primitives + compound composition + **`asChild`** + `...rest` escape hatch"],
        ["**Packaging & QA**", "ESM tree-shakeable (`sideEffects: ['**/*.css']`), RSC `'use client'`, `axe` + visual regression"],
        ["**Versioning**", "SemVer + `@deprecated` window (1–2 qtrs) + **`jscodeshift` codemods**"],
        ["**Adoption**", "Federated RFCs (**Rule of 3**), Storybook docs, dashboards (usage, lag, `!important` hacks)"]
      ],
      note: "The real measure of success isn't component count — it's **team velocity + zero a11y regressions + low override rate**!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Hardcoding `palette.blue600` in product code", "Breaks dark mode & rebranding silently — always reference **Semantic tokens** (`--color-action-primary`)!"]
        ]
      ]
    ],
    measure: [
      "**Metrics:** % UI using DS components, average version lag across squads, `!important`/fork count, `axe` CI violations (`0`)."
    ],
    code: {
      lang: "json",
      src: "{ \"name\": \"@acme/ui\", \"type\": \"module\", \"sideEffects\": [\"**/*.css\"], \"exports\": { \"./button\": \"./dist/button.js\" } }",
      see: "Tree-shakeable ESM **without** accidentally stripping CSS imports during production builds!"
    },
    add: "Senior/Staff engineers cover **all 4 pillars**: **3-tier CSS-variable tokens** (`@layer`), **headless primitives + composition + `asChild`**, **`sideEffects: ['**/*.css']` + RSC packaging + `axe`/visual CI**, **SemVer + deprecation + `jscodeshift` codemods**, and **federated Rule-of-3 governance + honest adoption metrics**."
  },
  sources: [
    ["Design Tokens Format Module (W3C Community Group)", "https://www.designtokens.org/"],
    ["MDN: CSS Cascade Layers (`@layer`)", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer"],
    ["Radix UI: Composition & `asChild` Pattern", "https://www.radix-ui.com/primitives/docs/guides/composition"]
  ],
  code: `// 1. Design Tokens -> Semantic CSS variables (zero JS runtime, instant dark mode!)
// @layer ds-tokens, ds-components;
// [data-theme="dark"] { --color-action-bg: #60a5fa; --color-action-fg: #0b1120; }

// 2. Composable, accessible Button with escape hatch (className + ref + ...rest)
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button', // safe default: won't accidentally submit parent <form>!
  className = '',
  ref,
  ...rest
}) {
  const classes = \`ds-btn ds-btn--\${variant} ds-btn--\${size} \${className}\`.trim();
  return <button ref={ref} type={type} className={classes} {...rest} />;
}

// 3. Compound API avoids 25-prop monster <Card title subtitle icon footer ... />!
export function Card({ className = '', ...rest }) {
  return <section className={\`ds-card \${className}\`.trim()} {...rest} />;
}
Card.Header = function CardHeader({ className = '', ...rest }) {
  return <header className={\`ds-card__header \${className}\`.trim()} {...rest} />;
};
Card.Body = function CardBody({ className = '', ...rest }) {
  return <div className={\`ds-card__body \${className}\`.trim()} {...rest} />;
};`,
  walk: [
    "`type='button'` default stops a `<Button>` placed inside a `<form>` from accidentally submitting it!",
    "Forwarding `ref`, `className`, and `...rest` gives product teams a clean **escape hatch** (ARIA props, analytics `data-*`, layout spacing) so they never fork the component!",
    "`Card.Header` / `Card.Body` composition scales cleanly to any layout without adding 25 boolean props.",
    "Pairing `ds-btn` classes inside CSS **`@layer ds-components`** guarantees host apps override cleanly with zero `!important` wars."
  ],
  blocks: {
    main: ["jsx", "Composable DS Button & Card with safe defaults & escape hatch"],
    intro: "And remember the `package.json` detail that silently breaks half of all internal npm UI libraries:",
    blocks: [
      "main",
      {
        lang: "json",
        title: "Tree-shakeable package.json preserving CSS imports",
        src: "{\n  \"name\": \"@acme/ui\",\n  \"sideEffects\": [\"**/*.css\"],\n  \"exports\": {\n    \"./button\": { \"types\": \"./dist/button.d.ts\", \"import\": \"./dist/button.js\" },\n    \"./styles.css\": \"./dist/styles.css\"\n  }\n}",
        notes: [
          "Never write bare `\"sideEffects\": false` if JS files import `.css` — bundlers will **strip every stylesheet** in production!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "tier", label: "Theme change method (0=JS Context + CSS-in-JS, 1=Semantic CSS var tokens)", min: 0, max: 1, value: 1 }
    ],
    run: v => v.tier
      ? `<b style="color:#4ade80">Semantic CSS variables (<code>[data-theme='dark']</code>):</b> <b>0 React re-renders</b>, <b>0 KB runtime JS</b>, instant SSR-safe switch!`
      : `<b style="color:#f87171">JS Context + runtime CSS-in-JS:</b> Re-renders <b>every styled component</b> in the tree, adds JS bundle cost & flash risks during SSR!`
  },
  exercises: [
    [
      "Stop the `sideEffects: false` CSS bug",
      "A design system works in `vite dev`, yet all button styles vanish after `vite build`! Check `package.json` — what line caused it?",
      "Tree-shaking CSS imports.",
      "`\"sideEffects\": false` told Rollup/Webpack to drop pure `import './button.css'` statements! Change it to **`\"sideEffects\": [\"**/*.css\"]`**."
    ],
    [
      "Why reference `--color-action` instead of `--blue-600`?",
      "A squad writes `background: var(--blue-600)` inside a feature. What breaks on Dark Mode or a second brand?",
      "Primitive vs Semantic tokens.",
      "`--blue-600` stays hardcoded blue forever! Only **Semantic tokens** (`--color-action-bg`) remap cleanly per theme/brand."
    ],
    [
      "How do 30 squads migrate from `v2` → `v3` smoothly?",
      "You need to rename `<Button kind='primary'>` to `<Button variant='primary'>` across 30 repos. Best rollout?",
      "Warnings + automation.",
      "1. Ship `v2.x` accepting **both** with `@deprecated` warning. 2. Give teams 1–2 quarters. 3. Ship `v3.0` + an automated **`jscodeshift` codemod** converting all call sites in one PR!"
    ]
  ],
  myths: [
    ["A design system should block all custom `className` overrides completely.", "Zero escape hatches cause squads to **fork components** — keep `className`/`...rest` open & measure overrides instead!"],
    ["Every component requested by 1 squad belongs inside the shared library.", "Leads to bloated unmaintained junk — apply the **Rule of 3** (promote once 2–3 squads share the need!)."],
    ["Runtime CSS-in-JS Context is the best way to implement multi-brand theming.", "CSS **custom properties** switch themes instantaneously with **0 React re-renders and 0 runtime JS**!"],
    ["`\"sideEffects\": false` is always safe for React UI packages.", "It silently **deletes imported `.css` files** during tree-shaking — use **`[\"**/*.css\"]`**!"],
    ["Counting how many components exist measures design-system success.", "Measure **adoption %, version lag, override/fork rate, a11y defects, and delivery speed**!"]
  ],
  mistakes: [
    "Building giant 30-prop configuration components instead of composable compound APIs.",
    "Letting apps reference Primitive tokens (`--blue-600`) instead of Semantic tokens.",
    "Breaking 30 squads with surprise major releases and zero deprecation window or codemod.",
    "Becoming an ivory-tower gatekeeper team instead of using federated contribution RFCs."
  ],
  say: "I structure a design system across four pillars. First, theming uses three-tier design tokens — Primitive, Semantic and Component — compiled to CSS custom properties inside CSS @layer so dark mode and multi-brand switches happen with zero runtime JS and zero React re-renders. Second, component APIs wrap battle-tested headless primitives like Radix or React Aria for rock-solid keyboard and ARIA semantics, using compound composition instead of 30-prop bags, safe defaults like type='button', asChild polymorphism, and clean className/ref/...rest escape hatches. Third, packaging ships tree-shakeable ESM with sideEffects set to ['**/*.css'], proper RSC client boundaries, and CI gates running axe and visual regression. Fourth, upgrades across dozens of squads rely on SemVer, a one-to-two-quarter deprecation window, and automated jscodeshift codemods, paired with a federated Rule-of-3 contribution model and metrics tracking adoption, version lag and override hacks.",
  follow: [
    "One subtle packaging detail in monorepos and micro-frontends is CSS collision across two versions of the library loaded at once — wrapping styles in @layer and scoping class prefixes keeps upgrades safe while teams migrate.",
    ["Why use **headless primitives** instead of hand-rolling Modals, Selects and Menus?", "Focus traps, roving `tabIndex`, screen-reader quirks, and portal positioning take years to get 100% right — reuse Radix/React Aria and focus on brand styling & API."],
    ["What is the **Rule of 3** for design systems?", "Wait until 2–3 squads genuinely share the same UI need before promoting it into the core library (avoids premature bloated abstractions)."],
    ["Difference between **Primitive** and **Semantic** tokens?", "Primitive names raw values (`--blue-600`); Semantic names *intent* (`--color-action-primary`), allowing themes/brands to remap cleanly."],
    ["Why add **automated `jscodeshift` codemods** to major releases?", "Turns a multi-week manual migration across 30 repos into a single deterministic automated PR!"]
  ],
  check: [
    ["Name the **3 tiers** of design tokens.", "**Primitive** → **Semantic** → **Component**."],
    ["Why should you write `\"sideEffects\": [\"**/*.css\"]` instead of `false` in `package.json`?", "Prevents Vite/Webpack tree-shaking from **deleting imported `.css` files** in production builds!"]
  ],
  quiz: [
    ["What tool automates upgrading props across 30 repos during a major SemVer bump?", "A **codemod** (e.g. `jscodeshift`)."],
    ["Why does wrapping CSS in **`@layer ds-components`** help design-system consumers?", "Lets host apps override styles cleanly with predictable cascade priority — no `!important` wars!"],
    ["Which pattern lets `<Button>` render as a router `<Link>` while keeping button styles?", "**`asChild`** (Slot composition) or polymorphic `as` prop."],
    ["What metric reveals that your design system API is missing features?", "High rate of **`!important` overrides / forked component copies** in product repos."]
  ],
  keys: [
    "**Tokens:** Primitive → **Semantic** → Component → **CSS custom properties + `@layer`** (0 JS runtime!).",
    "**API:** **headless a11y primitives** + compound composition + **`asChild`** + `...rest` escape hatch.",
    "**Package & QA:** ESM tree-shaking (**`sideEffects: ['**/*.css']`**), RSC `'use client'`, **`axe` + visual CI**.",
    "**Scale & Adoption:** **SemVer + `@deprecated` + codemods**; federated **Rule of 3**; track overrides!"
  ],
  moreKeys: [
    "Default `<Button>` to **`type='button'`** so it never accidentally submits forms.",
    "Never measure success by component count — track adoption, version lag, & `!important` hacks."
  ],
  rule: "Theme with semantic CSS variables, compose over headless primitives, automate upgrades with codemods, and leave clean escape hatches.",
  portal: {
    good: [
      "3-tier CSS-var tokens (`@layer`, 0 JS runtime) + headless a11y primitives + compound composition + `...rest`.",
      "ESM tree-shaking (`sideEffects: ['**/*.css']`), SemVer + deprecation + `jscodeshift` codemods, Rule of 3."
    ],
    code: {
      lang: "json",
      tags: ["system-design", "architecture", "accessibility"],
      src: "{ \"sideEffects\": [\"**/*.css\"], \"exports\": { \"./button\": \"./dist/button.js\" } }"
    }
  }
});
