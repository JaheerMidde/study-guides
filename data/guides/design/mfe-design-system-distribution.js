registerGuide("mfe-design-system-distribution", {
  id: "mfe-design-system-distribution",
  track: "design",
  order: 28,
  level: "Hard",
  title: "Distribute a design system across remotes without CSS wars or version drift",
  concepts: ["microfrontends", "css", "design-systems", "architecture"],
  goal: "You will be able to distribute a **shared design system across 6 independent remotes** with **zero CSS collisions (`@layer`, Modules/prefixes, no global resets!)**, **zero duplicated styles**, **token-first versioning (`CSS custom properties`)**, **npm packages vs federated DS trade-offs**, and **safe major-version coexistence**!",
  expects: "Very sharp frontend platform question! Interviewers listen for **separating Design Tokens (CSS vars owned by Shell!) from UI Components**, **why global resets (`* { margin: 0 }`) & duplicate Tailwind Preflight wreck remotes**, **`@layer` cascade ordering / scoping**, **npm package (default!) vs federated DS runtime**, and **visual regression gates**!",
  ask: [
    "How do you distribute a **design system across 6 federated remotes** without **CSS wars** or **version drift**?",
    "Should the design system be shipped as a **versioned npm package** or a **federated singleton remote**?",
    "How do two remotes safely run **`ds@v2`** and **`ds@v3`** on the **same page** temporarily?"
  ],
  words: [
    ["Design tokens (CSS vars)", "Semantic custom properties (`--ds-color-primary`, `--ds-space-4`) loaded **once by the Shell** — instant rebranding & dark mode across all remotes!"],
    ["CSS wars (specificity bleed)", "Remote B's `.button { padding: 4px }` or global reset `* { box-sizing }` silently overriding Host A's styles!"],
    ["`@layer` (CSS Cascade Layers)", "Modern CSS ordering (`@layer reset, tokens, base, components, utilities;`) declared **once by the Shell** so late-loaded remote CSS never wins just by arriving last!"],
    ["Scoped styles / prefixes", "CSS Modules (`Button_x7k2`), prefixed classes (`ds-btn`, `tw-cart-`), or Shadow DOM preventing selector collisions."],
    ["Duplicate Tailwind Preflight", "Six remotes each bundling their own un-scoped CSS reset/base layer — **overwrites each other unpredictably**!"],
    ["Build-time npm package", "Default choice: each remote installs `@acme/ui@^3.2` — **true independent deploys**, tree-shaking, zero runtime coupling!"],
    ["Runtime federated DS", "One shared DS loaded via Module Federation — zero version skew *at the cost of* **high blast radius** (1 bad DS push breaks all 6 apps!)."],
    ["Major-version coexistence", "Prefixing classes with major version (`ds2-btn` vs `ds3-btn`) or CSS Modules hashes so **`v2` and `v3` run cleanly side-by-side** during migrations!"],
    ["Load-order independence", "UI must look identical whether Remote A's stylesheet downloads **before or after** Remote B's!"],
    ["Single-source font & reset", "Shell loads **webfonts + reset + semantic `:root` tokens ONCE** — remotes **never** bundle their own reset or duplicate `@font-face`!"],
    ["Token contract (SemVer)", "Renaming `--ds-color-brand` is a **breaking major change**! Deprecate old tokens with alias fallbacks (`--old: var(--new)`)."],
    ["Drift dashboard", "CI report tracking which DS version each of the 6 remotes currently ships + automated migration codemods!"]
  ],
  like: [
    "Six franchises painting their stores using the same brand paint chart",
    "Never let one franchise secretly spray-paint the whole mall sidewalk!",
    [
      ["Shell-owned tokens (`:root`)", "The **single brand color chart** taped in the mall lobby — update dark mode **once**, every store matches!"],
      ["`@layer` + scoped classes", "Each franchise painting **only inside its own tape lines** (`ds-btn`, CSS Modules) so nobody leaks onto a neighbor!"],
      ["npm package + codemods", "Each store upgrading fixtures on **its own schedule** (`v2` & `v3` safely coexist!) instead of closing all 6 stores at once!"]
    ]
  ],
  flow: [
    "**Shell owns the foundation ONCE:** `@layer` order + CSS reset + webfonts + semantic **`:root` design tokens** (`--ds-*`)",
    "**Ship DS as versioned npm package (default!):** `@acme/ui` with **tree-shaking**, **no reset inside**, **scoped class names** (CSS Modules / `ds3-` prefix)",
    "**Avoid Tailwind/global collisions:** remotes disable Preflight, use **unique prefix** or CSS Modules inside `@layer components`",
    "**Safe upgrades (`v2 → v3`):** **hash/major-prefix classes** so `v2` & `v3` coexist cleanly during gradual migration!",
    "**Keep drift low:** **drift dashboard + codemods + Storybook/Chromatic visual checks** (no forced lockstep deploy!)"
  ],
  who: ["Shell owns tokens", "No remote resets!", "`@layer` ordering", "npm > federated DS", "`v2` + `v3` coexist"],
  read: "**Shell owns reset, fonts, `@layer`, and tokens ONCE**; ship components as a **scoped, reset-free versioned npm package** (not a risky shared runtime!), and **keep drift low with codemods + dashboards**!",
  explain: [
    "Two things silently destroy federated UIs: **(1) CSS wars** (source-order roulette when Remote B's stylesheet loads *after* Host A's, plus 6 remotes bundling conflicting global `* { margin: 0 }` / Tailwind Preflight resets!), and **(2) Design-system coupling** (making the DS a runtime singleton means **1 bad DS release breaks all 6 apps simultaneously!**).",
    "Separate **foundations (runtime singleton!)** from **components (versioned npm package!)**: the **Shell loads ONCE** the `@layer` declaration (`@layer reset, tokens, ds, app;`), global CSS reset, webfonts, and **semantic CSS custom property tokens** (`--ds-surface`, `--ds-fg`, `--ds-radius-md`). **Remotes NEVER ship global resets or `@font-face` rules.** Components ship as a **tree-shakeable versioned npm package (`@acme/ui`)** using **CSS Modules** (or version-prefixed classes like `ds3-btn`!), so **`v2` and `v3` coexist peacefully on the exact same page** while teams upgrade independently!",
    "To fight **version drift** *without* losing independent deploys, pair npm distribution with **platform ergonomics**: a live **DS version drift dashboard**, **automated AST codemods** for major bumps, **deprecation aliases** for renamed tokens (`--ds-old: var(--ds-new)`), and **lint rules banning raw hex colors / global resets / un-scoped element selectors (`button {}`)** inside remotes!"
  ],
  steps: [
    [
      "Shell loads **reset, webfonts, `@layer` order, and tokens ONCE**",
      "Declare `@layer reset, tokens, ds, remote, utilities;` at the very top of Shell HTML + ship `:root` semantic `--ds-*` tokens (light/dark/brand themes!).",
      "Guarantees instant cross-remote theming **and** stops late-arriving stylesheets from overriding Shell layout!"
    ],
    [
      "Ship UI components as a **versioned npm package** (default!)",
      "Provide `@acme/ui` with **tree-shaking**, `react` as `peerDependency`, **zero bundled resets**, and strict SemVer.",
      "Preserves **true independent deploys** and zero single-point-of-failure blast radius!"
    ],
    [
      "Scope every selector (**CSS Modules** or **major-prefixed classes**)",
      "Ban bare element selectors (`h1 {}`, `button {}`, `* {}`) inside remotes via **Stylelint**. Prefix Tailwind utilities or scope CSS Modules cleanly.",
      "Makes remote styles **load-order independent** — `v2` and `v3` coexist on the same route with zero clashes!"
    ],
    [
      "Isolate **third-party / Tailwind Preflight** traps",
      "Disable Tailwind Preflight inside remotes (Shell already shipped the single reset!), and scope utility layers cleanly per remote.",
      "Prevents one remote's CSS rebuild from wiping margins/font-sizes across the Host header!"
    ],
    [
      "Evolve **tokens via aliases**, never sudden renames",
      "Keep `--ds-bg-card: var(--ds-surface-elevated)` for 1–2 major cycles until the drift dashboard shows **0 consumers**.",
      "Updates brand colors instantly across *all 6 repos* with zero broken variables!"
    ],
    [
      "Fight drift with **visibility + codemods + visual CI**",
      "Publish a weekly **DS version matrix** across the 6 repos, ship **codemods** for major upgrades, and run **Chromatic/Playwright visual regression** on shared tokens.",
      "Keeps teams naturally close (`N` or `N-1`) without turning DS into a release bottleneck!"
    ]
  ],
  detail: {
    gives: "Load-order-independent CSS, instant unified theming across all 6 remotes, safe `v2`/`v3` coexistence, and zero DS outage blast radius.",
    not: "Even npm packages still share the **Shell's `:root` token contract** — never delete a CSS variable silently!"
  },
  tables: [
    {
      at: 2,
      title: "npm Package vs Runtime Federated Design System",
      head: ["Dimension", "**Versioned npm package** (default)", "Runtime federated DS"],
      rows: [
        ["**Blast radius of bad DS push**", "**Low** (1 app adopts at a time)", "**VERY HIGH** (breaks all 6 apps!)"],
        ["**Independent deploys**", "**True**", "Weak (hidden runtime coupling)"],
        ["**`v2` & `v3` coexistence**", "**Easy** (hashed/prefixed CSS)", "Hard (singleton conflict)"],
        ["**Brand color / dark mode change**", "**Instant** (via Shell CSS vars!)", "Instant"],
        ["**JS payload**", "Slightly higher (tree-shaken copies)", "Smallest (1 runtime copy)"]
      ],
      note: "**Hybrid superpower:** **Tokens = runtime (Shell)**, **Components = versioned npm package**!"
    }
  ],
  more: {
    1: {
      how: "See how **`@layer`** makes cascade priority **100% immune to remote script/CSS load order**:",
      lang: "css",
      title: "Shell declares @layer order ONCE (beats load-order roulette!)",
      src: "@layer reset, tokens, ds, remote;\n\n/* Even if Remote B loads LAST inside @layer reset, @layer remote ALWAYS wins! */\n@layer ds { .ds3-btn { padding: 10px 16px; background: var(--ds-brand); } }",
      notes: [
        "Note: **un-layered CSS beats ALL `@layer` rules** — so enforce Stylelint keeping remote CSS inside its assigned layer!"
      ]
    }
  },
  staff: [
    "**Watch the `@layer` un-layered override trap!** Any CSS written **outside** an `@layer` automatically beats *every* rule inside `@layer` — so **one** un-layered `* { padding: 0 }` reset wrecks everything! Lint for it in CI!",
    "**Don't forget React Context inside DS components (e.g. `ThemeProvider`, `ToastContext`):** prefer **CSS custom properties** over React Context for theming so `ds@v2` and `ds@v3` buttons share colors with **zero Context provider mismatch**!",
    "**Shadow DOM trade-off:** Shadow DOM stops CSS wars completely — *yet* breaks global fonts, form association, `<label for>` accessibility, and modal portals unless you engineer around it! Use **`@layer` + CSS Modules** first.",
    "**Visual check:** load Remotes A (`ds@v2`) and B (`ds@v3`) **in reversed CSS load order** inside CI to prove styles are **100% load-order independent**!"
  ],
  deeper: {
    titles: [
      "Tokens-at-runtime + Components-at-build-time hybrid model",
      "CSS **`@layer`** order & the un-layered specificity trap",
      "Why **CSS custom properties** beat React `ThemeProvider` across MFEs",
      "Major-version coexistence (`ds2-` vs `ds3-` / CSS Modules) + codemods"
    ],
    next: ["mfe-react-version-skew", "mfe-fault-isolation-degradation", "mfe-cut-lcp-pdp"]
  },
  practice: {
    title: "CSS-war-free DS formula",
    after: 1,
    points: [
      ["Shell owns foundations", "`@layer`, reset, webfonts, and **`:root` `--ds-*` tokens** loaded **ONCE**."],
      ["Components via npm", "Tree-shakeable `@acme/ui`, **zero resets**, scoped CSS Modules / `ds3-` prefix."],
      ["Safe coexistence", "Run `v2` & `v3` together; fight drift via **dashboard + codemods + token aliases**."]
    ]
  },
  senior: {
    layers: {
      title: "Federated design system architecture",
      head: ["Piece", "Delivery", "Why"],
      rows: [
        ["Reset + Fonts + `@layer`", "Shell **ONCE**", "Zero specificity/reset wars"],
        ["Semantic Tokens (`--ds-*`)", "Shell CSS vars (**runtime**)", "Instant dark mode & rebrand across 6 apps"],
        ["UI Components", "**Versioned npm package**", "Safe independent upgrades & tiny blast radius"],
        ["Class naming", "CSS Modules / `ds3-` major prefix", "`v2` & `v3` coexist safely"],
        ["Drift governance", "Dashboard + codemods + Stylelint", "Keeps repos near `N` / `N-1`"]
      ],
      note: "Always remember: **un-layered CSS overrides ALL `@layer` rules**!"
    },
    groups: [
      [
        "Non-obvious CSS rule",
        [
          ["CSS vars > React `ThemeProvider`", "CSS variables pierce **`v2`/`v3`**, **Shadow DOM**, and **even non-React remotes** effortlessly — no Context version mismatch!"]
        ]
      ]
    ],
    measure: [
      "**Track:** DS version spread across 6 repos, duplicate CSS KB / reset checks in CI, and visual regression diffs in **reversed CSS load order**."
    ],
    code: {
      lang: "css",
      src: "@layer reset, tokens, ds, remote;\n:root { --ds-brand: #2563eb; --ds-fg: #0f172a; }\n@layer ds { .ds3-btn { background: var(--ds-brand); color: #fff; } }",
      see: "One Shell token update updates **every remote (`v2`, `v3`, even vanilla!)** instantly!"
    },
    add: "Senior engineers **split runtime Shell tokens (`--ds-*`) from build-time npm UI components**, enforce **single reset/fonts + `@layer` ordering (warning about un-layered CSS!)**, prefer **CSS vars over React `ThemeProvider`**, enable **`v2`/`v3` coexistence via scoped/prefixed classes**, test **reversed CSS load order**, and control drift via **dashboards + codemods**."
  },
  sources: [
    ["MDN: CSS Cascade Layers (`@layer`)", "https://developer.mozilla.org/en-US/docs/Web/CSS/@layer"],
    ["MDN: Using CSS Custom Properties (Design Tokens)", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties"]
  ],
  code: `// CI Stylelint-style checker: catch forbidden global CSS resets & bare selectors in remotes
function lintRemoteCss(cssText) {
  const issues = [];
  if (/(^|[}\\s])\\*\\s*\\{/.test(cssText)) issues.push("Global '*' reset forbidden inside remote");
  if (/^\\s*(html|body|button|h1)\\s*\\{/m.test(cssText)) issues.push("Un-scoped element selector leaks to Host");
  if (/@font-face\\s*\\{/.test(cssText)) issues.push("Remotes must not duplicate @font-face (Shell owns fonts)");
  return issues;
}

console.log(lintRemoteCss("* { margin: 0; } button { color: red; } @font-face { }"));
console.log(lintRemoteCss("@layer remote { .cartBtn_a8f2 { background: var(--ds-brand); } }"));`,
  walk: [
    "Catches the **top 3 CSS war causes** right in CI: global `*` resets, bare element selectors, and duplicated `@font-face` rules.",
    "Clean remote CSS wraps **scoped** classes inside **`@layer remote`** referencing Shell-owned **`--ds-*`** tokens!",
    "Pair with a **reversed CSS load-order Playwright test** to prove visual output never depends on network timing.",
    "Note: `postcss` AST plugins do this accurately in production (regex is just a concise teaching demo!)."
  ],
  blocks: {
    main: ["js", "CI guard blocking leaking remote CSS rules"],
    intro: "Compare **safe token aliasing** when renaming a CSS design token across 6 repos:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Non-breaking token deprecation alias (zero broken remotes!)",
        src: ":root {\n  --ds-surface-elevated: #1e293b;\n  /* Deprecated alias kept until drift dashboard shows 0 usages! */\n  --ds-bg-card: var(--ds-surface-elevated);\n}",
        notes: [
          "Just like **Expand-and-Contract** for APIs — never delete a CSS token silently!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "delivery", label: "DS delivery (0=federated runtime, 1=npm + Shell tokens)", min: 0, max: 1, value: 1 },
      { id: "layered", label: "Scoped + @layer + no remote reset? (0=no, 1=yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.layered) return "<b style='color:#f87171'>CSS WAR!</b> Duplicate Tailwind Preflight / late-loaded remote CSS overrides Host buttons unpredictably!";
      return v.delivery
        ? "<b style='color:#4ade80'>HYBRID WINNER:</b> Instant theme/brand updates via Shell <code>--ds-*</code> vars, <b>zero blast radius</b>, <code>v2</code> &amp; <code>v3</code> coexist safely!"
        : "<b style='color:#fbbf24'>FEDERATED DS WARNING:</b> Smallest JS bundle, <b>BUT</b> 1 buggy DS deploy can break all 6 remotes at once!";
    }
  },
  exercises: [
    [
      "Why does shipping the design system as a **runtime federated remote** increase outage blast radius?",
      "What happens when a single DS push has a broken button prop?",
      "Shared runtime coupling.",
      "**All 6 remotes break simultaneously** in production! Shipping components as a **versioned npm package** lets each app upgrade safely (with **Shell CSS tokens** still giving instant rebranding!)."
    ],
    [
      "Why does a remote's un-layered `.btn { color: red }` override the Shell's `@layer ds { .btn { color: blue } }`?",
      "Check CSS Cascade Layer priority.",
      "Un-layered wins!",
      "In CSS Cascade Layers, **un-layered styles always beat ALL `@layer` styles** — even regardless of source order! Lint remotes to keep CSS inside their `@layer`."
    ],
    [
      "Why prefer **CSS custom properties (`--ds-*`)** over a React `ThemeProvider` across remotes?",
      "What happens if Remote A uses `ds@v2` and Remote B uses `ds@v3`?",
      "Context mismatch.",
      "`v2` and `v3` can have different Context objects (breaking theme reads!), while **CSS vars cascade cleanly across every React version, Shadow DOM, and framework**!"
    ]
  ],
  myths: [
    ["Make the design system a runtime federated singleton so zero skew exists.", "False — trades skew for a **catastrophic 6-app blast radius**! Prefer **Shell tokens + versioned npm components**."],
    ["Let every remote bundle its own Tailwind Preflight / CSS reset.", "False — conflicting resets cause **load-order CSS wars**! Shell ships **1 reset**."],
    ["`@layer` automatically defeats any un-layered CSS arriving earlier.", "False — **un-layered CSS beats ALL `@layer` rules**! Keep remote rules inside their layer."],
    ["React `ThemeProvider` is better than CSS vars for MFE theming.", "False — breaks across DS majors & non-React remotes; **CSS vars** work everywhere!"],
    ["Enforce zero version drift by forcing all 6 repos to upgrade on day one.", "False — ruins independent deploys! Use **dashboard visibility, codemods, and token aliases**."]
  ],
  mistakes: [
    "Shipping duplicate `@font-face` and CSS resets inside every remote.",
    "Renaming `--ds-*` tokens abruptly without deprecation aliases.",
    "Bare un-scoped selectors (`button {}`, `h2 {}`) inside remote CSS.",
    "Never testing CSS in reversed remote load order."
  ],
  say: "To distribute a design system across six federated remotes without CSS wars or version drift, I split runtime foundations from build-time components. The Shell loads exactly one CSS reset, webfonts, the @layer cascade order, and semantic CSS custom property tokens like --ds-brand — never relying on React ThemeProvider across remotes because CSS variables pierce v2, v3, Shadow DOM, and even non-React code effortlessly. UI components ship as a tree-shakeable versioned npm package rather than a runtime federated singleton, so one bad design-system release can never break all six apps at once. Remotes disable duplicate resets like Tailwind Preflight, scope every class with CSS Modules or major prefixes like ds3- so v2 and v3 coexist cleanly, and stay inside their assigned @layer (linting against un-layered rules since un-layered CSS beats all layers). Finally, I rename tokens through deprecation aliases and keep drift healthy with a version dashboard, codemods, and reversed-load-order visual regression checks.",
  follow: [
    "I also mention the Shadow DOM trade-off: it isolates CSS hard, yet complicates webfonts, form associations, portals, and accessibility — so @layer plus CSS Modules or prefixes is usually the cleaner default.",
    ["Why **reversed CSS load-order tests** in CI?", "Proves that Remote B loading before Remote A renders the **exact same pixels** — catching accidental specificity leaks immediately!"],
    ["How do you handle **Tailwind** across 6 remotes?", "Disable `preflight` inside remotes (Shell owns the single reset!), isolate utilities with a **unique prefix** or scope inside `@layer remote`."],
    ["How do you rename a **semantic CSS token** without breaking older remotes?", "Add the new token and keep the old name as a **CSS alias** (`--ds-old: var(--ds-new)`) until the drift dashboard shows zero callers!"],
    ["Why is **un-layered CSS** dangerous with `@layer`?", "Because the CSS Cascade puts **all un-layered styles above all `@layer` rules**, letting one stray reset beat the entire design system!"]
  ],
  check: [
    ["In a federated platform, what ships in the **Shell (runtime)** vs **npm package (build-time)**?", "**Shell:** `@layer`, reset, webfonts, **`:root` tokens**. **npm:** tree-shakeable scoped **UI components**!"],
    ["Which wins in CSS: an **un-layered rule** or a rule inside **`@layer ds`**?", "The **un-layered rule** ALWAYS wins (even if loaded earlier!)."]
  ],
  quiz: [
    ["Why do **CSS variables** beat React `ThemeProvider` across MFEs?", "They cascade cleanly across **`v2`/`v3`**, **Shadow DOM**, and **any framework** with zero Context mismatches!"],
    ["What allows **`ds@v2`** and **`ds@v3`** to render cleanly on the **same page**?", "**CSS Modules hashes** or **major-prefixed classes** (`ds2-btn` vs `ds3-btn`)."],
    ["Why shouldn't remotes ship their own **Tailwind Preflight / `*` reset**?", "Conflicting global resets cause **load-order CSS wars** across Host and sibling remotes!"],
    ["How do you fight **version drift** without sacrificing independent deploys?", "**Drift dashboard + automated codemods + token deprecation aliases**."]
  ],
  keys: [
    "**Hybrid wins:** **Shell runtime tokens/reset/fonts/`@layer`** + **build-time versioned npm components**.",
    "**Stop CSS wars:** zero remote resets, CSS Modules / `ds3-` prefixes, **no un-layered overrides**, reversed-order tests!",
    "**Safe evolution:** CSS vars > React Context, **token aliases** for renames, **`v2` + `v3` coexist**.",
    "**Low drift without lockstep:** **drift dashboard + codemods** (never break independent deploys!)."
  ],
  moreKeys: [
    "Shadow DOM isolates CSS hard, at real cost to fonts, portals, and form accessibility.",
    "Always put `react` in `peerDependencies` inside the design-system npm package."
  ],
  rule: "Share tokens at runtime, share components at build time, keep every remote scoped inside its `@layer`, and let versions coexist safely.",
  portal: {
    good: [
      "**Shell owns:** `@layer`, reset, fonts, `--ds-*` tokens. **npm package:** tree-shakeable scoped components (low blast radius!).",
      "Ban remote resets & un-layered CSS; coexist `v2`/`v3` with CSS Modules / major prefixes; manage drift via codemods."
    ],
    code: {
      lang: "css",
      tags: ["microfrontends", "css", "design-systems"],
      src: "@layer reset, tokens, ds, remote;\n:root { --ds-brand: #2563eb; }"
    }
  }
});
