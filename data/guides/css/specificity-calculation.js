registerGuide("specificity-calculation", {
  id: "specificity-calculation",
  track: "css",
  order: 4,
  level: "Easy",
  title: "How CSS specificity is calculated",
  concepts: ["css", "specificity", "selectors", "cascade"],
  goal: "You will be able to calculate the specificity of any selector as three numbers (IDs, classes, elements), compare two selectors correctly, and handle the special cases: inline styles, `!important`, the universal selector, `:where()`, `:is()`, `:not()` and `:has()`.",
  expects: "Interviewers often give two or three selectors and ask which wins. Show the counting method out loud, compare the columns from left to right, and mention that specificity only matters after importance and cascade layers, and that ties go to the later rule.",
  ask: [
    "How do you calculate the specificity of `#nav .item a:hover`?",
    "Can ten classes beat one ID?",
    "What specificity do `:where()`, `:is()` and `:not()` have?",
    "Where do inline styles and `!important` fit in?"
  ],
  words: [
    ["Specificity", "A score the browser gives each selector to decide which rule wins when two rules set the same property and are equally important and in the same layer."],
    ["A column (IDs)", "The number of ID selectors, like `#cart`."],
    ["B column (classes)", "The number of class selectors (`.item`), attribute selectors (`[type=\"text\"]`) and pseudo-classes (`:hover`, `:focus`)."],
    ["C column (elements)", "The number of element selectors (`a`, `div`) and pseudo-elements (`::before`, `::placeholder`)."],
    ["Comparing", "Compare column A first; only if equal, compare B; only if equal, compare C. A higher number in an earlier column always wins."],
    ["Universal selector", "`*` adds nothing to specificity."],
    ["Combinators", "Spaces, `>`, `+` and `~` between selectors add nothing to specificity."],
    [":where()", "A pseudo-class that matches its arguments but always has zero specificity. Great for easy-to-override base styles."],
    [":is(), :not(), :has()", "These take the specificity of their most specific argument."],
    ["Inline style", "A `style` attribute. It beats any selector in a stylesheet (but not !important declarations)."],
    ["!important", "Not part of specificity; it moves a declaration into a higher-priority group checked before specificity."],
    ["Tie", "Equal specificity: the rule that comes later in the CSS wins."]
  ],
  like: [
    "Comparing version numbers",
    "Specificity works like comparing software versions such as 1.0.0 and 0.10.5. The first number decides first: 1.0.0 is higher than 0.10.5 even though 10 is bigger than 0. In the same way, one ID (1,0,0) beats ten classes (0,10,0).",
    [
      ["IDs", "The major version number."],
      ["Classes, attributes, pseudo-classes", "The minor version number."],
      ["Elements, pseudo-elements", "The patch number."],
      [":where()", "A label that does not count towards the version at all."]
    ]
  ],
  flow: [
    "1. Count IDs (A)",
    "2. Count classes, attributes and pseudo-classes (B)",
    "3. Count elements and pseudo-elements (C)",
    "4. Compare A, then B, then C",
    "5. If all equal, the later rule wins"
  ],
  who: ["IDs", "classes", "elements", "left to right", "ties go later"],
  read: "Write specificity as (IDs, classes/attributes/pseudo-classes, elements/pseudo-elements) and compare the columns from left to right. One ID beats any number of classes. `*`, combinators and `:where()` add nothing; `:is()`, `:not()` and `:has()` count as their most specific argument. Equal scores go to the later rule.",
  explain: [
    "When two rules set the same property on the same element, and neither is more important or in a higher cascade layer, the browser compares their specificity. You calculate it by counting three kinds of things in the selector. Column A counts IDs. Column B counts classes, attribute selectors and pseudo-classes such as `:hover` or `:first-child`. Column C counts element names and pseudo-elements such as `::before`. For example `#nav .item a:hover` has 1 ID, 2 in B (`.item` and `:hover`) and 1 element (`a`), so its specificity is (1, 2, 1).",
    "To compare, look at column A first. The higher number wins and you stop. Only if A is equal do you compare B, and only if B is equal do you compare C. This is why one ID beats any number of classes: (1, 0, 0) beats (0, 15, 0). It is not a single number where classes add up to an ID. If all three columns are equal, the rule that comes later in the stylesheet wins.",
    "A few selectors have special rules. The universal selector `*` and combinators (space, `>`, `+`, `~`) add nothing. `:where()` always has zero specificity, whatever is inside it, which makes it perfect for base styles you want to be easy to override. `:is()`, `:not()` and `:has()` count as their most specific argument, so `:is(#a, .b)` counts as an ID. Inline `style` attributes beat any stylesheet selector. And `!important` is not specificity at all: it is checked earlier, in the importance step of the cascade."
  ],
  steps: [
    [
      "Count the three columns",
      "For `.card .title`, A = 0, B = 2, C = 0, written (0, 2, 0). For `ul li a`, (0, 0, 3). For `#cart button.primary`, (1, 1, 1).",
      "Say the counts out loud in interviews; it shows your method."
    ],
    [
      "Remember what goes in column B",
      "Classes (`.x`), attributes (`[href]`, `[type=\"email\"]`) and pseudo-classes (`:hover`, `:focus-visible`, `:nth-child(2)`). Pseudo-elements with double colons (`::before`) go in C.",
      "A common mistake is putting `:hover` in C or `::before` in B."
    ],
    [
      "Compare left to right",
      "(0, 2, 0) beats (0, 1, 5) because B is higher, even though C is lower. (1, 0, 0) beats (0, 9, 9).",
      "Never add the columns together."
    ],
    [
      "Handle the functional pseudo-classes",
      "`:where(.card) .title` is (0, 1, 0): the `:where` part adds zero. `:is(.card, #promo) .title` is (1, 1, 0): `:is` takes its most specific argument, the ID. `a:not(.external)` is (0, 1, 1).",
      "Use `:where()` deliberately when writing reusable base styles or libraries."
    ],
    [
      "Place inline styles and !important correctly",
      "`style=\"color: red\"` beats `#id .class` rules. An `!important` declaration in a stylesheet beats a normal inline style. Both are best avoided for everyday styling.",
      "If you need either often, the stylesheet structure is the real problem."
    ],
    [
      "Use DevTools to confirm",
      "In Chrome DevTools, hovering a selector in the Styles panel shows its specificity as (a, b, c).",
      "Handy for checking your arithmetic on complex selectors."
    ]
  ],
  detail: {
    gives: "The ability to predict which of two conflicting rules wins, and to write selectors that are easy to override instead of starting specificity wars.",
    not: "Specificity is not the first step of the cascade. Importance and cascade layers are compared before it, and source order breaks ties after it."
  },
  tables: [
    {
      at: 1,
      title: "Worked examples",
      head: ["Selector", "IDs", "Classes / attrs / pseudo-classes", "Elements / pseudo-elements", "Score"],
      rows: [
        ["`p`", "0", "0", "1", "(0, 0, 1)"],
        ["`.card .title`", "0", "2", "0", "(0, 2, 0)"],
        ["`#nav .item a:hover`", "1", "2", "1", "(1, 2, 1)"],
        ["`input[type=\"email\"]:focus`", "0", "2", "1", "(0, 2, 1)"],
        ["`.btn::before`", "0", "1", "1", "(0, 1, 1)"],
        ["`:where(.card) .title`", "0", "1", "0", "(0, 1, 0)"],
        ["`:is(#promo, .card) h2`", "1", "0", "1", "(1, 0, 1)"]
      ],
      note: "Combinators and * add nothing."
    },
    {
      at: 4,
      title: "Special selectors",
      head: ["Selector", "Specificity"],
      rows: [
        ["`*`", "Zero"],
        ["`:where(...)`", "Zero, always"],
        ["`:is(...)`, `:not(...)`, `:has(...)`", "Most specific argument"],
        ["Inline style attribute", "Beats any selector"],
        ["`!important`", "Not specificity: higher cascade priority"]
      ],
      note: "`:where()` is the safest way to write base styles in shared CSS."
    }
  ],
  more: {
    3: {
      how: "A small calculator for simple selectors (it ignores the functional pseudo-classes):",
      lang: "js",
      code: "function specificity(sel) {\n  const ids = (sel.match(/#[\\w-]+/g) || []).length;\n  const classes = (sel.match(/\\.[\\w-]+|\\[[^\\]]+\\]|(?<!:):(?!:)[\\w-]+/g) || []).length;\n  const elements = (sel.match(/(^|[\\s>+~])[a-z]+|::[\\w-]+/g) || []).length;\n  return [ids, classes, elements];\n}\nfor (const s of ['#nav .item a:hover', '.card .title', 'ul li a', '.btn::before']) {\n  console.log(s, '->', specificity(s).join(','));\n}",
      out: "#nav .item a:hover -> 1,2,1\n.card .title -> 0,2,0\nul li a -> 0,0,3\n.btn::before -> 0,1,1",
      see: "Count IDs, then classes, attributes and pseudo-classes, then elements and pseudo-elements."
    }
  },
  staff: [
    "Once you're comfortable calculating it, design to keep specificity low and flat: single-class selectors for components, no IDs for styling, so any rule can be overridden by another single class placed later.",
    "Write library and reset styles inside `:where()` so consumers can override them without fighting.",
    "Use cascade layers for big structural decisions (reset, vendor, components, utilities) instead of raising specificity.",
    "Add a stylelint rule such as `selector-max-specificity` to stop high-specificity selectors entering the codebase."
  ],
  deeper: {
    titles: [
      "Flat, low specificity by design",
      ":where() for library and reset styles",
      "Layers instead of higher specificity",
      "Linting maximum specificity"
    ],
    next: ["specificity", "box-model", "flexbox-grid-centering"]
  },
  practice: {
    title: "Score these selectors",
    after: 3,
    points: [
      ["`nav ul li a`", "(0, 0, 4)"],
      ["`.menu > .item.active`", "(0, 3, 0)"],
      ["`#app :where(.btn)`", "(1, 0, 0)"]
    ]
  },
  senior: {
    layers: {
      title: "Specificity mistakes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Cannot override a style without !important", "Original uses an ID", "Refactor to classes, or use layers"],
        ["Library styles hard to override", "Long, specific library selectors", "Wrap in :where() or put in a lower layer"],
        ["Wrong prediction of winner", "Columns added together", "Compare left to right"],
        [":is() rule unexpectedly strong", ":is takes its most specific argument", "Use :where() if zero is intended"],
        ["Utility class loses", "Component selector more specific", "Utilities in a later layer"]
      ],
      note: "The best specificity strategy is to need very little of it."
    },
    groups: [
      [
        "Column B includes",
        [
          ["Classes and attributes", ".item, [type=\"text\"]"],
          ["Pseudo-classes", ":hover, :focus-visible, :nth-child(2)"]
        ]
      ]
    ],
    measure: [
      "Highest specificity selectors in the stylesheet (stylelint or a CSS stats tool)."
    ],
    code: {
      lang: "js",
      src: "const a = [1, 0, 0];\nconst b = [0, 10, 0];\nconsole.log(a[0] > b[0] ? 'one ID wins' : 'classes win');",
      see: "`one ID wins`. Columns are compared left to right, never added."
    },
    add: "A strong answer counts IDs, classes/attributes/pseudo-classes and elements/pseudo-elements, compares columns left to right, knows the zero and most-specific-argument rules for :where, :is, :not and :has, places inline styles and !important correctly, and keeps specificity low by design."
  },
  sources: [
    ["MDN: Specificity", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity"],
    ["MDN: :where()", "https://developer.mozilla.org/en-US/docs/Web/CSS/:where"],
    ["W3C: Selectors Level 4, Calculating Specificity", "https://www.w3.org/TR/selectors-4/#specificity-rules"]
  ],
  code: `/* (0, 0, 1) */
p { color: #333; }

/* (0, 1, 1): class beats element */
.intro p { color: #111; }

/* (0, 2, 0): two classes */
.card .title { color: crimson; }

/* (1, 2, 1): one ID beats any number of classes */
#nav .item a:hover { color: navy; }

/* (0, 2, 1): attribute and pseudo-class both count as B */
input[type="email"]:focus { outline: 2px solid blue; }

/* (0, 1, 1): pseudo-element counts as C */
.btn::before { content: "→ "; }

/* (0, 0, 1): :where() adds zero, only h2 counts, so it is easy to override */
:where(.prose) h2 { margin-top: 2rem; }

/* (1, 0, 1): :is() takes its most specific argument (#promo) */
:is(#promo, .card) h2 { font-size: 2rem; }

/* Tie: (0, 1, 0) vs (0, 1, 0) -> the later rule wins */
.btn { background: grey; }
.btn { background: green; }  /* wins */`,
  walk: [
    "`p` scores (0, 0, 1), and `.intro p` beats it with (0, 1, 1).",
    "`#nav .item a:hover` scores (1, 2, 1); the single ID puts it ahead of any class-only selector.",
    "In `input[type=\"email\"]:focus`, both the attribute and the pseudo-class count in column B.",
    "`.btn::before` counts the pseudo-element in column C.",
    "`:where(.prose) h2` only counts the `h2`, so it is (0, 0, 1) and very easy to override.",
    "`:is(#promo, .card) h2` counts as its most specific argument, the ID.",
    "The two `.btn` rules tie, so the later one wins."
  ],
  blocks: {
    main: ["css", "Specificity scores for common selectors"],
    intro: "Run a small calculator to practise counting:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Counting specificity",
        src: "function specificity(sel) {\n  const ids = (sel.match(/#[\\w-]+/g) || []).length;\n  // classes, attribute selectors and single-colon pseudo-classes\n  const classes = (sel.match(/\\.[\\w-]+|\\[[^\\]]+\\]|(?<!:):(?!:)[\\w-]+/g) || []).length;\n  // element names and double-colon pseudo-elements\n  const elements = (sel.match(/(^|[\\s>+~])[a-z]+|::[\\w-]+/g) || []).length;\n  return [ids, classes, elements];\n}\nfor (const s of ['#nav .item a:hover', '.card .title', 'ul li a', '.btn::before']) {\n  console.log(s, '->', specificity(s).join(','));\n}",
        out: "#nav .item a:hover -> 1,2,1\n.card .title -> 0,2,0\nul li a -> 0,0,3\n.btn::before -> 0,1,1",
        notes: [
          "Real browsers also handle :where(), :is(), :not() and :has(); this toy does not."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "ids", label: "Selector A: IDs", min: 0, max: 2, value: 0 },
      { id: "classes", label: "Selector A: classes / pseudo-classes", min: 0, max: 10, value: 5 },
      { id: "bIds", label: "Selector B: IDs", min: 0, max: 2, value: 1 },
      { id: "bClasses", label: "Selector B: classes / pseudo-classes", min: 0, max: 10, value: 0 }
    ],
    run: v => {
      const a = [v.ids, v.classes];
      const b = [v.bIds, v.bClasses];
      let winner = 'tie: the later rule wins';
      if (a[0] !== b[0]) winner = a[0] > b[0] ? 'Selector A wins (more IDs)' : 'Selector B wins (more IDs)';
      else if (a[1] !== b[1]) winner = a[1] > b[1] ? 'Selector A wins (more classes)' : 'Selector B wins (more classes)';
      return `A = (${a[0]}, ${a[1]}, 0), B = (${b[0]}, ${b[1]}, 0): <b style='color:#4ade80'>${winner}</b>.`;
    }
  },
  exercises: [
    [
      "Score it",
      "What is the specificity of `.sidebar ul li.active > a:focus`?",
      "Count IDs, then classes and pseudo-classes, then elements.",
      "(0, 3, 3): classes .sidebar and .active plus :focus; elements ul, li and a."
    ],
    [
      "Which wins?",
      "`#footer a` versus `.nav .links .item a.active`?",
      "Compare column A first.",
      "`#footer a` (1, 0, 1) wins over (0, 4, 1), because it has one ID."
    ],
    [
      "Make it overridable",
      "A shared base style `.prose h2 { margin: 2rem 0 }` keeps beating product teams' `.title` class. How do you lower its specificity without changing what it matches?",
      "Which pseudo-class has zero specificity?",
      "Write `:where(.prose) h2`, which is (0, 0, 1), so a single class overrides it."
    ]
  ],
  myths: [
    ["Ten classes beat one ID.", "Columns are compared left to right; one ID always wins."],
    ["Specificity is one number like 100 + 10 + 1.", "It is three separate columns; they never overflow into each other."],
    [":hover counts like an element.", "Pseudo-classes count like classes (column B)."],
    ["!important increases specificity.", "It is a separate, earlier cascade step."],
    [":is() and :where() are the same.", ":is() takes its most specific argument; :where() is always zero."]
  ],
  mistakes: [
    "Adding the columns together.",
    "Counting pseudo-elements as pseudo-classes.",
    "Using IDs for styling.",
    "Using :is() when zero specificity (:where) was intended.",
    "Raising specificity to win instead of fixing order or layers."
  ],
  say: "Specificity is written as three columns: A counts IDs, B counts classes, attribute selectors and pseudo-classes, and C counts element names and pseudo-elements. So #nav .item a:hover is (1, 2, 1). To compare two selectors I compare A first, then B, then C, so one ID beats any number of classes; the columns are never added together, and if everything ties the later rule wins. The universal selector and combinators add nothing, :where() is always zero, and :is(), :not() and :has() take the specificity of their most specific argument. Inline styles beat any selector, and !important isn't specificity at all but an earlier step in the cascade, along with cascade layers. In practice I keep specificity low and flat, single classes, no IDs, :where() for shared base styles, and layers for structure.",
  follow: [
    "Close with: count the three columns, compare left to right, and keep it low.",
    ["Does the order of selectors in a list matter?", "In `a, .b`, each selector in the list is scored separately for the elements it matches."],
    ["What about :nth-child(2 of .item)?", "It counts as a pseudo-class plus the specificity of its selector argument."],
    ["How do you see specificity in DevTools?", "Hover a selector in Chrome's Styles panel to see (a, b, c)."],
    ["Why are IDs discouraged for styling?", "Their high specificity makes later overrides hard and leads to !important."]
  ],
  check: [
    ["What is the specificity of `.card .title`?", "(0, 2, 0)."],
    ["How do you compare two specificity scores?", "Column by column from left to right; the first difference decides."]
  ],
  quiz: [
    ["What does `:where(.a) .b` score?", "(0, 1, 0)."],
    ["Where does `::before` count?", "Column C (with elements)."],
    ["What decides a specificity tie?", "Source order: the later rule wins."],
    ["Does `*` add specificity?", "No."]
  ],
  keys: [
    "(IDs, classes/attributes/pseudo-classes, elements/pseudo-elements).",
    "Compare left to right; one ID beats any number of classes.",
    ":where() is zero; :is(), :not(), :has() take their most specific argument.",
    "Inline styles beat selectors; !important and layers come earlier in the cascade."
  ],
  moreKeys: [
    "Ties go to the later rule.",
    "Keep specificity low and flat."
  ],
  rule: "Count three columns, compare left to right, and need as little as possible.",
  portal: {
    good: [
      "Specificity = (IDs, classes/attributes/pseudo-classes, elements/pseudo-elements), compared left to right; one ID beats any number of classes.",
      ":where() is zero; :is/:not/:has take their most specific argument; inline beats selectors; ties go to the later rule."
    ],
    code: {
      lang: "css",
      tags: ["css", "specificity", "selectors"],
      src: "#nav .item a:hover {}   /* (1, 2, 1) */\n:where(.prose) h2 {}    /* (0, 0, 1) */"
    }
  }
});
