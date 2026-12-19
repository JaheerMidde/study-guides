registerGuide("specificity", {
  id: "specificity",
  track: "css",
  order: 3,
  level: "Easy",
  title: "Why is my CSS rule not applying?",
  concepts: ["css", "cascade", "specificity", "debugging", "devtools"],
  goal: "You will be able to debug a CSS rule that 'does nothing' step by step: check that the file loads and the selector matches, read the browser DevTools Styles panel, and understand the cascade (importance, layers, specificity, order), inheritance and invalid values, so you know exactly why another rule wins.",
  expects: "Interviewers ask this to see whether you debug systematically or guess and add !important. Describe a clear checklist using DevTools, explain the order the cascade uses to pick a winner, and suggest clean fixes instead of escalating specificity.",
  ask: [
    "A colour you set is not showing. What do you check, in what order?",
    "How does the browser decide which of two conflicting rules wins?",
    "Why is using !important usually the wrong fix?",
    "What does a crossed-out rule or a warning icon in DevTools mean?"
  ],
  words: [
    ["Cascade", "The algorithm the browser uses to choose one value when several rules set the same property on the same element."],
    ["Selector", "The part of a rule that picks elements, such as `.card .title` or `#cart`."],
    ["Specificity", "A score for how precise a selector is: IDs beat classes, classes beat element names. Higher specificity wins when importance and layer are equal."],
    ["Source order", "When everything else is equal, the rule that appears later in the CSS wins."],
    ["!important", "A flag that moves a declaration to a higher-priority group. It beats normal rules regardless of specificity, which makes later overrides hard."],
    ["Cascade layers", "`@layer` groups rules into named layers; later layers win over earlier ones before specificity is even compared."],
    ["Inline style", "A `style=\"...\"` attribute on the element. It beats normal stylesheet rules."],
    ["Inheritance", "Some properties, like `color` and `font-family`, pass from parent to child if the child has no value of its own. Others, like `border` and `margin`, do not."],
    ["Invalid value", "A value the browser does not understand, like `colour: red` or `width: 10 px`. The whole declaration is ignored."],
    ["Computed style", "The final value the browser used for each property, shown in DevTools' Computed tab."],
    ["Styles panel", "DevTools' list of every rule matching the selected element, with overridden declarations crossed out."],
    ["Media query", "A condition like `@media (min-width: 768px)`. Rules inside only apply when it is true."]
  ],
  like: [
    "Several people giving instructions to the same worker",
    "Imagine three people telling a painter what colour to paint a door. The boss's urgent memo (important) beats normal requests; a request from the more specific team (higher specificity) beats a general one; if two equal requests arrive, the latest one wins. And if a request is written in a language the painter cannot read (invalid value), it is simply ignored.",
    [
      ["!important", "An urgent memo from the boss: overrides normal requests."],
      ["Specificity", "A detailed request from the team that owns this exact door."],
      ["Source order", "The most recent of two equal requests."],
      ["Invalid value", "A note in a language the painter cannot read: ignored."]
    ]
  ],
  flow: [
    "1. Is the stylesheet loaded and the element really the one you think?",
    "2. Does the selector match? (Rule missing from the Styles panel means no)",
    "3. Is the declaration valid? (Warning icon means no)",
    "4. Is it crossed out? Find the winning rule: importance, layer, specificity, order",
    "5. Fix at the source: match specificity, reorder, use layers; avoid !important"
  ],
  who: ["is it loaded", "does it match", "is it valid", "who wins", "fix cleanly"],
  read: "Open DevTools on the element. If your rule is missing, the selector does not match or the file did not load. If it has a warning, the value is invalid. If it is crossed out, another rule won the cascade by importance, layer, specificity or order. Fix the cause instead of adding !important.",
  explain: [
    "When a CSS rule 'does nothing', the browser is not ignoring you randomly; one of a few specific things is happening, and DevTools shows which. Right-click the element and choose Inspect. In the Styles panel you see every rule that matches the element. If your rule is not in the list at all, it is not matching: maybe the class name is misspelt, the element is not the one you think, the selector expects a parent that is not there, a media query is false, or the stylesheet did not load (check the Network tab). If your rule is there but has a yellow warning triangle, the value is invalid (for example `colour` instead of `color`, or `10 px` with a space), so the browser dropped it.",
    "If your declaration is crossed out, another declaration won the cascade. The browser decides in a fixed order. First, importance: `!important` declarations beat normal ones. Then cascade layers: unlayered styles and later `@layer`s beat earlier layers. Then specificity: inline styles beat IDs, IDs beat classes, attributes and pseudo-classes, which beat element names. Finally, source order: if everything else ties, the later rule wins. Click the winning rule's file link in DevTools to see where it comes from.",
    "Some 'not applying' problems are not conflicts at all. Inheritance only works for some properties: setting `color` on a parent colours the text inside, but setting `border` does not give children borders. Some properties only work in context: `z-index` needs positioning or a flex or grid item, `width` does nothing on inline elements like `<span>`, and `gap` only works in flex and grid containers. The clean fixes are to match the existing selector's specificity, put your rule later, organise third-party CSS into a lower `@layer`, or use a utility class designed to win, rather than stacking IDs or `!important`."
  ],
  steps: [
    [
      "Inspect the element",
      "Right-click it and choose Inspect. Make sure the highlighted element is the one you meant to style (often the text is in a child element).",
      "Many bugs are just styling the wrong element."
    ],
    [
      "Check whether your rule appears at all",
      "Look for your selector in the Styles panel. Missing means it does not match: check spelling, the class actually on the element, parent selectors, media queries, and whether the CSS file loaded in the Network tab.",
      "Use the `:hov` toggle to force states like :hover and :focus when debugging those."
    ],
    [
      "Look for warnings on the declaration",
      "A warning icon or struck-through text with a warning means the property or value is invalid. Fix typos and units; hover the icon for the reason.",
      "One invalid declaration is dropped; the rest of the rule still applies."
    ],
    [
      "Find who wins the cascade",
      "If your declaration is crossed out, the active one is higher in the list. Compare: is it !important? In a later layer? More specific? Later in the source? The Computed tab shows the final value and, when expanded, which rule set it.",
      "Now you know the real cause instead of guessing."
    ],
    [
      "Check inheritance and context",
      "If no rule sets the property on the element, it may inherit from a parent (colour, fonts) or use the default (borders, margins do not inherit). Check context requirements: z-index needs positioning or a flex or grid item; width on inline elements needs display: inline-block or block.",
      "The Computed tab with 'Show all' reveals inherited values."
    ],
    [
      "Fix it cleanly",
      "Prefer, in order: a selector with matching specificity placed later, restructuring classes, putting third-party or base styles in a lower `@layer`, or `:where()` to keep library selectors low. Use `!important` only for small, deliberate utility classes.",
      "Each `!important` invites another one later; specificity wars make CSS fragile."
    ]
  ],
  detail: {
    gives: "A repeatable way to find out why a style is not applied in a minute or two, and fixes that keep the stylesheet easy to change later.",
    not: "Specificity is only one step of the cascade. Importance and layers are checked first, and many 'not applying' bugs are typos, invalid values or non-matching selectors."
  },
  tables: [
    {
      at: 4,
      title: "How the cascade picks a winner (in order)",
      head: ["Step", "Higher priority wins", "Example"],
      rows: [
        ["1. Importance", "!important beats normal", "`color: red !important`"],
        ["2. Cascade layer", "Unlayered and later layers beat earlier layers", "`@layer base, components;`"],
        ["3. Specificity", "Inline > ID > class/attribute/pseudo-class > element", "`#cart` beats `.cart`"],
        ["4. Source order", "Later rule wins", "Second `.btn` rule wins"]
      ],
      note: "For !important declarations, the layer order is reversed, which is why layers are a cleaner tool than !important."
    },
    {
      at: 3,
      title: "What DevTools tells you",
      head: ["You see", "It means", "Do this"],
      rows: [
        ["Your rule is not listed", "Selector does not match or file not loaded", "Check class names, parents, media queries, Network"],
        ["Declaration with a warning icon", "Invalid property or value", "Fix the typo or unit"],
        ["Declaration crossed out", "Another declaration won", "Find the active one above it"],
        ["Property greyed out", "Does not apply in this context", "Check display, positioning or container type"]
      ],
      note: "The Computed tab shows the final value and where it came from."
    }
  ],
  more: {
    4: {
      how: "Specificity can be compared like a three-part score (IDs, classes, elements), left to right:",
      lang: "js",
      code: "const score = (ids, classes, elements) => [ids, classes, elements];\nconst beats = (a, b) => {\n  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];\n  return false; // tie: source order decides\n};\nconsole.log('#cart vs .header .cart .icon:', beats(score(1, 0, 0), score(0, 3, 0)));\nconsole.log('.card p vs p:', beats(score(0, 1, 1), score(0, 0, 1)));\nconsole.log('.btn vs .btn:', beats(score(0, 1, 0), score(0, 1, 0)));",
      out: "#cart vs .header .cart .icon: true\n.card p vs p: true\n.btn vs .btn: false",
      see: "One ID beats any number of classes; equal scores fall back to source order."
    }
  },
  staff: [
    "Once you're comfortable debugging, prevent specificity wars with conventions: mostly single-class selectors, no IDs for styling, and a ban on !important outside utilities.",
    "Use cascade layers to organise the whole stylesheet: `@layer reset, base, vendor, components, utilities;` so third-party CSS can never accidentally win over your components.",
    "Wrap library or base selectors in `:where()` to give them zero specificity, making them easy to override.",
    "Add stylelint rules (for example max specificity and no !important) so problems are caught in review rather than in production."
  ],
  deeper: {
    titles: [
      "Conventions that prevent specificity wars",
      "Organising everything with cascade layers",
      "Zero-specificity base styles with :where()",
      "Stylelint guardrails"
    ],
    next: ["box-model", "semantic-html-landmarks", "css-basics"]
  },
  practice: {
    title: "Debug checklist on a real page",
    after: 2,
    points: [
      ["Inspect", "Right element? Your rule listed?"],
      ["Warnings", "Any invalid declarations?"],
      ["Crossed out", "Which rule won, and by which cascade step?"]
    ]
  },
  senior: {
    layers: {
      title: "Why a rule does not apply",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Rule missing in Styles panel", "Selector does not match or file not loaded", "Fix selector or loading"],
        ["Warning icon on declaration", "Invalid property or value", "Fix typo or unit"],
        ["Crossed out by a library style", "Library selector more specific or later", "Put library in a lower @layer or match specificity"],
        ["Crossed out by inline style", "style attribute beats stylesheets", "Remove the inline style or move it to a class"],
        ["Child not affected by parent's border", "Property not inherited", "Style the child directly"],
        ["z-index ignored", "Element not positioned or in a different stacking context", "position or flex/grid item; check stacking contexts"]
      ],
      note: "Inspect first, then decide; guessing leads to !important."
    },
    groups: [
      [
        "Specificity quick reference",
        [
          ["Count", "(IDs, classes/attributes/pseudo-classes, elements/pseudo-elements)."],
          ["Zero", ":where() and the universal selector * add nothing."]
        ]
      ]
    ],
    measure: [
      "Count of !important and ID selectors in the codebase (aim downward)."
    ],
    code: {
      lang: "js",
      src: "const declarations = ['color: red', 'colour: blue', 'width: 10 px', 'margin: 8px'];\nconst valid = declarations.filter((d) => /^(color|margin|width): [a-z0-9]+$/.test(d));\nconsole.log('applied:', valid.join('; '));",
      see: "`applied: color: red; margin: 8px`. Misspelt properties and bad units are dropped silently, which DevTools flags with warnings."
    },
    add: "A strong answer debugs with DevTools in order (loaded, matching, valid, cascade winner), explains the cascade steps importance, layers, specificity and order, covers inheritance and context-dependent properties, and fixes with specificity, order or layers instead of !important."
  },
  sources: [
    ["MDN: Introducing the CSS Cascade", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade"],
    ["MDN: Specificity", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity"],
    ["Chrome DevTools: View and change CSS", "https://developer.chrome.com/docs/devtools/css"]
  ],
  code: `/* Typo: the whole declaration is ignored (DevTools shows a warning) */
.price { colour: green; }        /* should be color */

/* Selector does not match: the element has class "product-title" */
.card .title { font-weight: 700; }

/* Specificity: the ID rule wins even though the class rule is later */
#featured .title { color: navy; }   /* (1, 1, 0) */
.card .title { color: crimson; }    /* (0, 2, 0) - crossed out */

/* Clean fix 1: match specificity and come later */
#featured .title.is-sale { color: crimson; }

/* Clean fix 2: organise with cascade layers
   (in a real file, @layer order and @import go at the very top) */
@layer vendor, components;
@import url('carousel.css') layer(vendor);  /* library styles can never beat components */
@layer components {
  .card .title { color: crimson; }
}

/* Clean fix 3: keep base styles at zero specificity */
:where(.prose) h2 { margin-top: 2rem; }   /* easy to override */

/* Not a conflict: border is not inherited */
.card { border: 1px solid #ddd; }  /* children do NOT get borders */

/* Not a conflict: needs context */
.badge { z-index: 10; }            /* ignored unless positioned or a flex/grid item */`,
  walk: [
    "`.price` has a typo (`colour`), so the browser drops the declaration and DevTools shows a warning.",
    "`.card .title` does not match because the element's class is `product-title`; the rule will not appear in the Styles panel.",
    "`#featured .title` beats the later `.card .title` because one ID outweighs any number of classes.",
    "The fixes show matching specificity, cascade layers that keep library CSS below your components, and `:where()` for zero-specificity base styles.",
    "The last two rules are not cascade problems: border does not inherit, and z-index needs positioning or a flex or grid item."
  ],
  blocks: {
    main: ["css", "Common reasons a rule does not apply, and clean fixes"],
    intro: "Compare specificity like a three-part score:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Who wins on specificity?",
        src: "const score = (ids, classes, elements) => [ids, classes, elements];\n// Compare left to right: IDs first, then classes, then elements\nconst beats = (a, b) => {\n  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];\n  return false; // tie: source order decides\n};\nconsole.log('#cart vs .header .cart .icon:', beats(score(1, 0, 0), score(0, 3, 0)));\nconsole.log('.card p vs p:', beats(score(0, 1, 1), score(0, 0, 1)));\nconsole.log('.btn vs .btn:', beats(score(0, 1, 0), score(0, 1, 0)));",
        out: "#cart vs .header .cart .icon: true\n.card p vs p: true\n.btn vs .btn: false",
        notes: [
          "Remember importance and layers are checked before specificity."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "seen", label: "DevTools shows (0 rule missing, 1 warning icon, 2 crossed out, 3 active)", min: 0, max: 3, value: 2 }
    ],
    run: v => [
      "<b style='color:#f87171'>Not matching.</b> Check class names, parent selectors, media queries and whether the file loaded.",
      "<b style='color:#f87171'>Invalid declaration.</b> Fix the property name or value (typo, unit with a space, unsupported value).",
      "<b style='color:#facc15'>Lost the cascade.</b> Find the active rule: importance, layer, specificity, then source order.",
      "<b style='color:#4ade80'>Applied.</b> If it still looks wrong, check inheritance, a child element, or context (display, positioning)."
    ][v.seen]
  },
  exercises: [
    [
      "Which wins?",
      "`.nav a { color: white }` and `a.active { color: yellow }` both match an active link. Which colour shows?",
      "Count IDs, classes and elements.",
      "Both are (0, 1, 1), a tie, so the one later in the stylesheet wins."
    ],
    [
      "Nothing in the Styles panel",
      "Your `.btn-primary` rule does not appear in DevTools for a button. What are likely causes?",
      "The selector is not matching.",
      "The class is misspelt or missing on the element, a parent selector does not match, a media query is false, or the stylesheet did not load."
    ],
    [
      "Fix without !important",
      "A third-party widget's `.widget .title` overrides your `.title`. How do you fix it cleanly?",
      "Layers or specificity.",
      "Put the vendor CSS in a lower @layer, or write a selector with at least equal specificity placed later, such as `.my-page .title`."
    ]
  ],
  myths: [
    ["Specificity is the first thing the cascade checks.", "Importance and cascade layers come first."],
    ["!important is a good quick fix.", "It escalates conflicts and makes later overrides harder."],
    ["Many classes can beat an ID.", "No number of classes beats one ID."],
    ["All properties inherit from the parent.", "Only some do, such as color and fonts; border and margin do not."],
    ["An invalid value breaks the whole stylesheet.", "Only that declaration is dropped."]
  ],
  mistakes: [
    "Adding !important before inspecting.",
    "Styling with IDs, creating high specificity.",
    "Not checking whether the stylesheet loaded.",
    "Expecting non-inherited properties to pass to children.",
    "Using z-index or width where they do not apply."
  ],
  say: "I debug in DevTools in a fixed order. First I inspect the element to make sure it is the right one. If my rule isn't listed in the Styles panel, the selector doesn't match or the file didn't load, so I check class names, parent selectors, media queries and the Network tab. If the declaration has a warning icon, the property or value is invalid and was dropped. If it is crossed out, another declaration won the cascade, which checks importance first, then cascade layers, then specificity, inline beats IDs beats classes and pseudo-classes beats elements, and finally source order; the Computed tab shows where the final value came from. I also check inheritance, since color inherits but border doesn't, and context, since z-index needs positioning and width doesn't apply to inline elements. To fix it I match specificity and order, restructure classes, put vendor CSS in a lower layer or use :where(), and avoid !important except in deliberate utilities.",
  follow: [
    "Close with: inspect first, find which cascade step decided it, fix the cause.",
    ["How do inline styles compare?", "They beat any stylesheet selector except !important declarations."],
    ["What does :is() do to specificity?", "It takes the specificity of its most specific argument; :where() always contributes zero."],
    ["How do you see inherited values?", "In the Styles panel under 'Inherited from', or the Computed tab with all properties shown."],
    ["Why can't I override a style set by JavaScript?", "It is probably an inline style; change the code or use a class instead."]
  ],
  check: [
    ["What does a crossed-out declaration in DevTools mean?", "Another declaration won the cascade."],
    ["In what order does the cascade decide?", "Importance, cascade layers, specificity, then source order."]
  ],
  quiz: [
    ["What happens to `colour: red`?", "It is invalid and ignored."],
    ["Does one ID beat three classes?", "Yes."],
    ["Does border inherit from a parent?", "No."],
    ["What specificity does :where() add?", "Zero."]
  ],
  keys: [
    "Inspect: is it loaded, matching and valid?",
    "Crossed out means another rule won: importance, layer, specificity, order.",
    "Check inheritance and context-dependent properties.",
    "Fix with specificity, order or layers, not !important."
  ],
  moreKeys: [
    "Use :where() for easy-to-override base styles.",
    "Organise vendor CSS in lower layers."
  ],
  rule: "Inspect, find the step that decided it, fix the cause.",
  portal: {
    good: [
      "DevTools: rule missing = selector/file problem; warning = invalid value; crossed out = lost the cascade.",
      "Cascade order: importance, layers, specificity (inline > ID > class > element), source order; fix without !important."
    ],
    code: {
      lang: "css",
      tags: ["css", "cascade", "specificity"],
      src: "@layer vendor, components;\n@layer components { .card .title { color: crimson; } }"
    }
  }
});
