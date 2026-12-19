registerGuide("css-basics", {
  id: "css-basics",
  track: "web",
  order: 5,
  level: "Easy",
  title: "CSS basics: selectors, the cascade, units and colour",
  concepts: ["css", "styling", "accessibility"],
  goal: "You will be able to read any CSS rule, trace which declaration wins when rules clash, pick the right unit (`px`, `rem`, `em`, `%`), and keep colours accessible with custom properties. The running example is styling a readable article card.",
  expects: "Interviewers want to know you actually understand *how* CSS resolves conflicts (cascade, inheritance, specificity, layers and order) rather than guessing and reaching for `!important`. They also check practical habits around `rem`, tokens and colour contrast.",
  ask: [
    "How does the browser decide which CSS rule wins when two clash?",
    "Which CSS properties are inherited and which are not?",
    "How do `px`, `rem`, `em` and `%` differ, and when do you use each?",
    "How do custom properties (CSS variables) and contrast rules work?"
  ],
  words: [
    ["CSS", "Cascading Style Sheets: the language that controls colours, fonts, spacing and layout of HTML."],
    ["Rule", "A selector followed by `{ ... }` containing one or more declarations."],
    ["Selector", "The pattern deciding which elements a rule targets, such as `.card` or `nav a`."],
    ["Declaration", "One `property: value;` pair, such as `color: #1f2937;`."],
    ["Cascade", "The algorithm browsers follow to pick one winning value when multiple declarations match."],
    ["Origin and importance", "Who wrote the rule (browser, user, author) and whether it uses `!important`."],
    ["Cascade layer", "A named priority group declared with `@layer` that settles conflicts *before* specificity runs."],
    ["Specificity", "A three-column score `(ids, classes/attrs/pseudo-classes, elements)` measuring selector precision."],
    ["Source order", "When earlier checks tie, whichever declaration appears later in the stylesheet wins."],
    ["Inheritance", "Child elements automatically receiving certain parent properties (mostly text styles like `color` and `font-family`)."],
    ["Custom property", "A reusable value like `--accent: #0f766e;` read with `var(--accent)` that can change dynamically at runtime."],
    ["`rem` unit", "Relative to the root (`<html>`) font size — usually `16px` unless the user adjusts browser text size."],
    ["`em` unit", "Relative to the *current element's* own font size (or parent's font size when used on `font-size`)."],
    ["Contrast ratio", "The brightness difference between foreground text and its background; `4.5:1` is the minimum for normal text."]
  ],
  like: [
    "A household rulebook with tie-breakers",
    "Suppose several people leave sticky notes about what colour to paint the living room.",
    [
      ["Origin & `!important`", "is who signed the note: an emergency notice overrides an everyday preference."],
      ["`@layer`", "is sorting notes into official folders (Base → Components → Utilities). Later folders beat earlier ones automatically."],
      ["Specificity", "is how exact the note is: 'paint the north window frame' beats 'paint walls'."],
      ["Source order", "is simply checking which note was written most recently when everything else ties."],
      ["Inheritance", "is children copying the room's theme unless they bring their own paint."]
    ]
  ],
  flow: [
    "Match rules with selectors",
    "Sort by origin & `!important`",
    "Compare `@layer` order",
    "Compare specificity (I, C, E)",
    "Last rule in file wins ties"
  ],
  who: ["DOM match", "browser vs author", "architecture", "score columns", "tie-breaker"],
  read: "Move left to right and stop as soon as one declaration beats the others. Specificity is only checked if origin, importance and layer all tie.",
  explain: [
    "CSS conflicts rarely feel random once you follow the cascade in order. The browser collects every matching declaration for an element's property and runs a fixed checklist until one wins.",
    "Not every property needs to be repeated on every tag: text styles (`color`, `font-family`, `line-height`) **inherit** automatically from parent to child, while box styles (`margin`, `padding`, `border`, `background`) do **not** — otherwise adding one border would draw boxes around every word.",
    "Modern CSS also gives you two superpowers for large apps: `@layer` for predictable architecture and custom properties (`--surface`, `--ink`) for live theming without editing components."
  ],
  steps: [
    [
      "Read a rule's anatomy",
      "Every rule pairs a selector with declarations inside braces.",
      "Knowing the exact words (selector, property, value, declaration) keeps debugging clear when reading DevTools.",
      [
        [".card h2", "Selector", "which elements match"],
        ["color:", "Property", "what to change"],
        ["var(--ink);", "Value", "what to set it to"]
      ]
    ],
    [
      "Know what inherits by default",
      "Typography properties flow down automatically from `body`; box geometry properties stay on the element where you set them.",
      "Set base `font-family`, `line-height` and `color` once on `body` instead of repeating them on every component. Use `inherit` explicitly when a form control like `<button>` ignores your font."
    ],
    [
      "Check importance and layers first",
      "Normal author rules lose to inline styles and `!important` — and inside `@layer`, rules in later layers beat rules in earlier layers regardless of specificity.",
      "One `@layer utilities` rule `.p-4` beats an `@layer base` `#header .box` rule cleanly, eliminating specificity wars."
    ],
    [
      "Score specificity in three columns",
      "Count `(IDs, classes/attributes/pseudo-classes, elements/pseudo-elements)`. Compare column 1 first; only move right on a tie.",
      "Ten classes `(0, 10, 0)` never beat a single ID `(1, 0, 0)`. They are columns, not base-10 digits."
    ],
    [
      "Break ties with source order",
      "When two rules share the same origin, layer and specificity, whichever appears **later** in the CSS wins (not later in the HTML `class=\"b a\"` attribute).",
      "The order of class names in `class=\"btn primary\"` does **nothing**; only the order inside the stylesheet matters."
    ],
    [
      "Choose responsive, accessible units",
      "Use `rem` for font sizes and consistent spacing, `em` for component-proportional padding (like a button's horizontal gap), `%` relative to the parent, and `px` for crisp hairline borders.",
      "Setting `font-size` in `px` can fight a user's browser default text-size setting; `rem` scales smoothly with it."
    ],
    [
      "Store shared values in custom properties",
      "Declare tokens on `:root` (`--surface`, `--ink`, `--accent`) and reference them with `var(--accent)`.",
      "Unlike Sass variables, CSS custom properties survive into the browser, inherit down the DOM, and swap live for dark mode or brand themes with zero JS rebuild."
    ],
    [
      "Check colour contrast and preferences",
      "Ensure normal text meets at least `4.5:1` contrast (`3:1` for large text / UI borders) and respect `prefers-color-scheme` and `prefers-reduced-motion`.",
      "Colour is also never the *only* indicator — pair red error borders with text or an icon so colour-blind users can spot errors."
    ]
  ],
  detail: {
    gives: "Understanding the cascade, `rem` units and custom properties lets you predict styles without trial and error and theme an entire app by changing a few variables.",
    not: "CSS does not enforce semantic HTML structure, and specificity cannot fix a missing `@layer` architecture when stylesheets grow across teams.",
    points: {
      4: [
        "Inline `style=\"...\"` sits above normal stylesheet rules (equivalent to a hidden extra column before IDs).",
        "`:where(...)` always contributes `(0, 0, 0)` — ideal for reset defaults meant to be easy to override.",
        "`:is(...)` and `:not(...)` take the score of their *highest* argument."
      ]
    },
    code: {
      7: {
        lang: "css",
        src: ":root {\n  --surface: #ffffff;\n  --ink: #111827;\n  --accent: #0f766e;\n}\n@media (prefers-color-scheme: dark) {\n  :root { --surface: #0f172a; --ink: #f8fafc; --accent: #2dd4bf; }\n}\nbody { background: var(--surface); color: var(--ink); }"
      }
    }
  },
  tables: [
    {
      at: 6,
      title: "CSS units compared",
      head: ["Unit", "Relative to", "Best for"],
      rows: [
        ["`px`", "CSS pixel", "1 px borders, shadows, crisp icons"],
        ["`rem`", "Root `<html>` font size", "Font sizes, spacing scale, max widths"],
        ["`em`", "Element's own font size", "Button padding scaling with button text"],
        ["`%`", "Usually parent's size", "Fluid widths inside a container"],
        ["`vw` / `vh` (`dvh`)", "Viewport size", "Full-height hero sections (`dvh` handles mobile bars)"],
        ["`ch`", "Width of the `0` glyph", "Readable paragraph line lengths (`max-width: 65ch`)"]
      ],
      note: "Prefer unitless `line-height: 1.5` over `1.5em` so children recalculate line spacing from their *own* font size instead of inheriting a fixed pixel height."
    },
    {
      at: 4,
      title: "Specificity score examples",
      head: ["Selector", "Score (I, C, E)", "Notes"],
      rows: [
        ["`*` or `:where(.card)`", "`0, 0, 0`", "Zero specificity; easiest to override"],
        ["`article p`", "`0, 0, 2`", "Two element names"],
        ["`.card a:hover`", "`0, 2, 1`", "1 class + 1 pseudo-class + 1 element"],
        ["`#nav .link`", "`1, 1, 0`", "Beats any number of classes alone"],
        ["`style=\"color: red\"`", "Inline", "Beats ID selectors (unless `!important`)"]
      ],
      note: "Note that rules **outside** any `@layer` beat normal rules **inside** a `@layer` — a common surprise during gradual adoption."
    }
  ],
  more: {
    3: {
      trade: "`!important` solves one clash today by starting an arms race tomorrow; reserve it for rare utility overrides or third-party widget fixes."
    },
    6: {
      how: "In DevTools Console, inspect the root font size that drives every `rem` value on this page.",
      lang: "js",
      code: "console.log(getComputedStyle(document.documentElement).fontSize);",
      see: "Usually `16px` — unless you increased your browser's default font size."
    },
    7: {
      trade: "Naming tokens by *purpose* (`--surface`, `--text-muted`) lets themes swap cleanly; naming them by *colour* (`--blue-500`) forces edits everywhere when a brand refreshes."
    }
  },
  staff: [
    "Specificity wars are an architecture symptom, not a developer discipline issue. Introducing `@layer reset, base, components, utilities;` (or CSS Modules / scoped styles) fixes the cause so teams stop writing `#app .page .card .btn`.",
    "Build a two-tier design-token system: raw primitive palette tokens (`--teal-600`) mapped to semantic purpose tokens (`--action-bg`). Components read only semantic tokens, making dark mode, high-contrast mode and white-label brands effortless.",
    "Stylesheets are append-only by nature — people add rules freely and fear deleting old ones. Track bundle size, duplicate declarations and unused CSS in CI.",
    "Bake user preferences right into base styles: `prefers-color-scheme`, `prefers-reduced-motion`, `forced-colors` and zoom-safe `rem` typography."
  ],
  deeper: {
    titles: [
      "Fix wars with architecture, not willpower",
      "Semantic design tokens over raw colours",
      "Stop stylesheets growing forever",
      "Support user preferences at the root"
    ],
    next: ["specificity", "css-layout", "container-queries"]
  },
  practice: {
    title: "How teams keep CSS predictable",
    after: 0,
    points: [
      ["Flat single-class selectors", "Prefer `.card-title` over `.sidebar div ul li h3` so overrides stay simple and survive HTML refactors."],
      ["Keep resets at zero weight", "Wrap element resets in `@layer base` or `:where(...)` so components override them effortlessly."],
      ["Automate contrast checks", "Run axe or Lighthouse colour-contrast rules in CI so low-contrast grey-on-grey text never ships silently."]
    ]
  },
  senior: {
    layers: {
      title: "Why a CSS rule behaves unexpectedly",
      head: ["Symptom", "Likely cause", "First check"],
      rows: [
        ["Rule crossed out in DevTools", "Lost on importance, layer, specificity or order", "Read the winning rule above it in Styles"],
        ["Font wrong inside `<button>`/`<input>`", "Form controls do not inherit `font` by default", "Add `font: inherit` in base reset"],
        ["Unlayered CSS overrides `@layer`", "Unlayered normal rules beat layered rules", "Wrap legacy styles or check layer order"],
        ["Text too cramped on big headings", "`line-height` set in `em` or `px` inherited awkwardly", "Switch to unitless `line-height: 1.5`"],
        ["Dark mode breaks contrast", "Hard-coded hex colour ignored theme token", "Replace hex with semantic `var(--...)`"],
        ["Class order in HTML has no effect", "Tie-breaking uses *CSS file* order, not HTML order", "Check declaration order in Styles pane"]
      ],
      note: "Always inspect the **Computed** tab in DevTools when a property looks wrong — it links straight to the winning line of CSS."
    },
    groups: [
      [
        "Token naming that survives redesigns",
        [
          ["Role over hue", "Use `--danger` instead of `--red`, `--surface` instead of `--white`."],
          ["Scoped overrides", "Set a custom property inside `.theme-promo` to restyle an entire subtree without new selectors."]
        ]
      ],
      [
        "Modern colour hygiene",
        [
          ["Pair contrast with meaning", "Meet WCAG AA `4.5:1` for body text and `3:1` for large text (`≥24px` or `≥18.66px` bold) and input borders."],
          ["Test forced-colors / zoom", "Resize text to 200% in browser settings; layouts must reflow cleanly without clipping."]
        ]
      ]
    ],
    measure: [
      "**Contrast ratios:** automated check ensuring `≥4.5:1` for normal text in both light and dark themes.",
      "**Specificity & `!important` count:** trend downward via Stylelint rules.",
      "**Stylesheet weight:** gzipped CSS payload kept small with unused/duplicate rule tracking."
    ],
    code: {
      lang: "js",
      src: "const s = getComputedStyle(document.body);\nconsole.log('font:', s.fontSize, 'lineHeight:', s.lineHeight, 'color:', s.color);",
      see: "The final resolved pixel font size, line height and `rgb(...)` colour after the cascade and inheritance finish."
    },
    add: "Senior engineers explain CSS as a predictable system — origin, layers, specificity, order and inheritance — and prevent messiness structurally with layers, low-specificity defaults, semantic tokens and automated contrast checks."
  },
  sources: [
    ["MDN: The cascade, specificity and inheritance", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade"],
    ["MDN: CSS values and units", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units"],
    ["web.dev: Learn CSS", "https://web.dev/learn/css"]
  ],
  code: `@layer base, components;

:root {
  --surface: #ffffff;
  --ink: #111827;
  --accent: #0f766e;
}

@layer base {
  body {
    font-family: system-ui, sans-serif;
    line-height: 1.5;
    color: var(--ink);
    background: var(--surface);
  }
}

@layer components {
  .badge {
    padding: 0.25em 0.65em;
    font-size: 0.875rem;
    background: var(--accent);
    color: #ffffff;
    border-radius: 999px;
  }
}`,
  walk: [
    "`@layer base, components;` sets layer order upfront: anything in `components` beats anything in `base` for normal declarations.",
    "`:root` defines semantic custom properties once so light/dark themes swap values without touching `.badge`.",
    "`body` sets inherited typography (`font-family`, unitless `line-height`, `color`) in one place.",
    "`.badge` uses `rem` for text size (respects browser preference) and `em` for padding (scales automatically if text grows)."
  ],
  blocks: {
    main: ["css", "layers, tokens and accessible units"],
    intro: "First inspect the layered stylesheet, then check two classic interview snippets: source-order traps and `var()` inheritance.",
    blocks: [
      "main",
      {
        lang: "css",
        title: "HTML class order does NOT break ties",
        src: ".primary { color: blue; }\n.danger  { color: red; }\n\n/* <button class=\"danger primary\"> is RED,\n   because .danger appears later in this CSS file. */",
        notes: [
          "Both selectors have specificity `(0, 1, 0)`.",
          "Switching to `class=\"primary danger\"` changes nothing — only the stylesheet order matters."
        ]
      },
      {
        lang: "css",
        title: "custom property fallbacks and local overrides",
        src: ".card {\n  border: 1px solid var(--border, #d1d5db);\n}\n.card.highlight {\n  --border: #0f766e; /* overrides just this subtree */\n}",
        notes: [
          "The second value inside `var(--border, #d1d5db)` is used when `--border` is unset.",
          "Updating `--border` avoids duplicating the whole `border` declaration."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "a", label: "Rule A layer", options: ["base", "components", "unlayered"] },
      { id: "b", label: "Rule B layer", options: ["base", "components", "unlayered"] },
      { id: "aid", label: "Rule A has #id?", options: ["No (0,1,0)", "Yes (1,0,0)"] },
      { id: "bid", label: "Rule B has #id?", options: ["No (0,1,0)", "Yes (1,0,0)"] }
    ],
    run: v => {
      const rank = { base: 1, components: 2, unlayered: 3 };
      const ra = rank[v.a], rb = rank[v.b];
      if (ra !== rb) {
        const win = ra > rb ? "Rule A" : "Rule B";
        return `<b>${win} wins on layer order</b> (${esc(v.a)} vs ${esc(v.b)}) — specificity is never even checked!`;
      }
      const sa = v.aid.startsWith("Yes") ? 1 : 0;
      const sb = v.bid.startsWith("Yes") ? 1 : 0;
      if (sa !== sb) return `<b>${sa > sb ? "Rule A" : "Rule B"} wins on specificity</b> (same layer, higher ID column).`;
      return "<b>Tie! Rule B wins on source order</b> (assuming Rule B comes later in the CSS).";
    }
  },
  demos: [
    {
      title: "Unit calculator (px, rem and em)",
      read: "Change the user's browser root font size to see why `rem` respects accessibility settings while `px` stays frozen.",
      controls: [
        { id: "root", label: "Browser root font-size (px)", min: 12, max: 32, value: 16 },
        { id: "rem", label: "Heading size (rem)", min: 1, max: 4, step: 0.25, value: 2 },
        { id: "pad", label: "Padding (em)", min: 0.25, max: 1.5, step: 0.25, value: 0.5 }
      ],
      run: v => {
        const px = v.root * v.rem;
        const padPx = px * v.pad;
        return `Heading: <b>${px.toFixed(1)} px</b> (vs a hard-coded <code>32px</code>).<br>Padding at <code>${v.pad}em</code>: <b>${padPx.toFixed(1)} px</b> (scales directly with heading size).`;
      }
    }
  ],
  exercises: [
    [
      "Trace the winning colour",
      "Given `.a .b { color: green }` and `#x { color: orange }` (both unlayered), which colour wins on `<div id=\"x\" class=\"a\"><span class=\"b\">`? What about `<span id=\"x\" class=\"a b\">`?",
      "Check which element matches each selector before comparing specificity.",
      "On the child `<span>`, `#x` targets the parent `<div>`, so `green` is the only direct rule (`orange` is inherited and loses). On `<span id=\"x\" class=\"a b\">`, `#x` scores `(1,0,0)` and beats `.a .b` `(0,2,0)`, so `orange` wins."
    ],
    [
      "Pick the right unit",
      "You want body text to respect browser zoom preferences, button horizontal padding to grow if a button uses larger text, and a subtle card border to stay crisp at 1 pixel. Which three units do you pick?",
      "One scales from root, one from element, one stays fixed.",
      "`rem` for body text, `em` for button padding, and `px` for the 1 px border."
    ],
    [
      "Spot the token flaw",
      "A team names variables `--navy: #0f172a` and uses `--navy` as the page background everywhere. What breaks when dark mode ships?",
      "Think about what the name promises versus what it does.",
      "In dark mode `--navy` might become light grey — making the name lie! Rename tokens by purpose (`--surface`, `--ink`, `--accent`)."
    ]
  ],
  myths: [
    ["Putting a class second in `class=\"a b\"` makes `b` win.", "Source order is the order inside the CSS file, never the HTML `class` attribute."],
    ["Ten classes beat one ID.", "Specificity compares columns independently: `(0, 10, 0)` still loses to `(1, 0, 0)`."],
    ["All CSS properties inherit from parent to child.", "Only text/typography styles usually inherit; box properties like `margin`, `padding` and `border` do not."],
    ["Unlayered rules lose to `@layer` rules.", "Normal unlayered rules actually sit *above* all `@layer` rules (the reverse happens only with `!important`)."],
    ["`rem` and `em` are basically the same.", "`rem` always reads the root `<html>` size; `em` reads the element's own size and compounds when nested."],
    ["`!important` is the highest specificity.", "`!important` is a separate cascade tier evaluated *before* specificity, which is why it breaks normal overrides."]
  ],
  mistakes: [
    "Writing `line-height: 1.5em` on `body` instead of unitless `line-height: 1.5`.",
    "Using `px` everywhere for typography, ignoring user root font-size preferences.",
    "Mixing unlayered rules with `@layer` unexpectedly during refactors.",
    "Choosing grey body text like `#999` on white that fails the `4.5:1` contrast ratio."
  ],
  say: "When two CSS rules conflict, the browser follows the cascade in order: origin and importance first, then cascade layers, then specificity scored in three columns — IDs, classes and elements — and finally source order in the stylesheet. Text properties like color and font inherit, while box properties do not. I use rem for typography so browser preferences work, em for proportional component padding, semantic custom properties for theming, and check text contrast at 4.5 to 1.",
  follow: [
    "On larger codebases I prevent specificity wars structurally with `@layer` or scoped CSS instead of reaching for `!important`. I separate raw colour values from semantic tokens like `--surface` and `--ink` so dark mode works without rewriting components, and automate contrast and unused CSS checks in CI.",
    ["Why does a `<button>` sometimes show the wrong font?", "Browsers apply user-agent stylesheets to form controls that override inherited font properties. Add `font: inherit` in your base reset."],
    ["What does `:where()` do to specificity?", "It always scores `(0, 0, 0)`, making it ideal for base defaults that any component class can easily override."],
    ["Why use unitless `line-height`?", "With `line-height: 1.5`, child elements multiply `1.5` by their *own* font size. With `1.5em`, they inherit the parent's calculated pixel height."],
    ["What is the minimum WCAG AA contrast ratio?", "`4.5:1` for normal body text and `3:1` for large text and essential UI boundaries/icons."]
  ],
  check: [
    ["Which column matters more in specificity: 1 ID or 20 classes?", "1 ID — `(1, 0, 0)` always beats `(0, 20, 0)`."],
    ["Do `margin` and `border` inherit from parent to child?", "No. Mostly text properties (`color`, `font-family`, `line-height`) inherit."]
  ],
  quiz: [
    ["What breaks a tie when two rules have the same origin, layer and specificity?", "Source order in the stylesheet — the declaration written later wins."],
    ["How do `rem` and `em` differ?", "`rem` scales from the root `<html>` font size; `em` scales from the element's own font size."],
    ["Which beats which for normal declarations: an unlayered rule or a rule in `@layer base`?", "The unlayered rule wins because unlayered styles sit above all layers for normal declarations."],
    ["Why name a token `--surface` instead of `--white`?", "Purpose-based names remain accurate when dark mode or a rebrand changes the actual colour."]
  ],
  keys: [
    "Cascade order: origin & `!important` → `@layer` → specificity `(I, C, E)` → stylesheet order.",
    "Text styles inherit; box styles (`margin`, `padding`, `border`) do not.",
    "Use `rem` for font sizes, `em` for font-proportional spacing and unitless `line-height`.",
    "Use semantic custom properties (`--surface`, `--ink`) and keep normal text at `≥4.5:1` contrast."
  ],
  moreKeys: [
    "HTML class-list order never breaks ties — only CSS source order does.",
    "Fix specificity fights with layers and flat selectors, not `!important`."
  ],
  rule: "Predict a clash by walking the cascade from top to bottom — and fix messy overrides with structure, not `!important`.",
  portal: {
    good: [
      "Text properties such as `color` and `font-family` inherit. Box properties such as `margin` and `border` do not.",
      "An inline style beats normal rules in your stylesheet. `!important` changes the order, so keep it rare.",
      "Use `rem` for font sizes so the page respects the reader’s browser setting.",
      "Custom properties such as `--accent` hold shared values and can change while the page runs.",
      "Normal text should have a contrast ratio of at least 4.5 to 1."
    ],
    code: {
      lang: "css",
      tags: ["css", "cascade", "specificity", "tokens"],
      src: "@layer base, components;\n\n:root {\n  --surface: #ffffff;\n  --ink: #111827;\n  --accent: #0f766e;\n}\n\n@layer base {\n  body {\n    font-family: system-ui, sans-serif;\n    line-height: 1.5;\n    color: var(--ink);\n    background: var(--surface);\n  }\n}\n\n@layer components {\n  .badge {\n    padding: 0.25em 0.65em;\n    font-size: 0.875rem;\n    background: var(--accent);\n    color: #ffffff;\n    border-radius: 999px;\n  }\n}"
    }
  }
});
