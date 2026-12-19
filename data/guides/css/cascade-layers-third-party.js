registerGuide("cascade-layers-third-party", {
  id: "cascade-layers-third-party",
  track: "css",
  order: 12,
  level: "Hard",
  title: "Taming third-party CSS with cascade layers (@layer)",
  concepts: ["css", "cascade layers", "@layer", "third-party css", "architecture", "specificity"],
  goal: "You will be able to explain cascade layers in plain words, order your stylesheet into layers such as reset, vendor, components and utilities, put a third-party library's CSS into a low layer so your own styles always win without specificity hacks, and understand the tricky rules for unlayered styles and `!important`.",
  expects: "This is a senior CSS architecture question. The interviewer wants to hear that layers are compared before specificity, how to import vendor CSS into a layer, why unlayered styles beat layered ones, how !important reverses layer order, and how you would migrate a real codebase.",
  ask: [
    "A UI library's `.lib-modal .lib-title` keeps beating your `.title`. How do cascade layers fix this without raising specificity?",
    "Where do layers sit in the cascade compared with specificity?",
    "Why do unlayered styles beat layered ones, and how does `!important` interact with layers?",
    "How would you introduce layers into an existing codebase?"
  ],
  words: [
    ["Cascade layer", "A named group of CSS rules. Layers are ordered, and a later layer beats an earlier one regardless of selector specificity."],
    ["@layer statement", "`@layer reset, vendor, components, utilities;` declares the layers and their order up front."],
    ["@layer block", "`@layer components { ... }` puts rules into a layer."],
    ["Layered import", "`@import url('library.css') layer(vendor);` loads a whole stylesheet into a layer."],
    ["Unlayered styles", "Rules not inside any layer. For normal declarations they beat all layered rules."],
    ["Layer order", "The order layers were first declared. It matters more than specificity: a simple selector in a later layer beats a complex one in an earlier layer."],
    ["!important reversal", "For !important declarations, earlier layers win over later ones, and layered !important beats unlayered !important. This protects low layers like resets."],
    ["Nested layers", "Layers inside layers, such as `@layer vendor.carousel`, for finer organisation."],
    ["revert-layer", "A keyword that rolls a property back to the value from the previous layers, useful for undoing a layer's style."],
    ["Third-party CSS", "Styles you do not control: UI libraries, widgets, embedded components."],
    ["Specificity war", "Writing longer selectors or !important to beat other selectors, which escalates over time."],
    ["CSS architecture", "The overall organisation of styles so they stay predictable as a project grows."]
  ],
  like: [
    "Floors of a building",
    "Think of each layer as a floor. Whoever stands on a higher floor is always above someone on a lower floor, however tall the person below is. Specificity is a person's height: it only matters between people on the same floor. Put the third-party library on a low floor and your components on a higher one, and your styles are above it without anyone needing to stand on tiptoe.",
    [
      ["Layer order", "Which floor you are on."],
      ["Specificity", "Height, compared only on the same floor."],
      ["Vendor layer", "The library on a lower floor."],
      ["!important reversal", "Emergency rules on the ground floor that the upper floors cannot override."]
    ]
  ],
  flow: [
    "1. Declare the order first: @layer reset, vendor, base, components, utilities;",
    "2. Import third-party CSS into the vendor layer",
    "3. Put your own styles into base, components and utilities",
    "4. Know that unlayered CSS beats all layers, and !important reverses order",
    "5. Migrate gradually: wrap existing styles, then remove specificity hacks"
  ],
  who: ["layers before specificity", "vendor low", "declare order first", "unlayered wins", "!important reverses"],
  read: "Cascade layers are compared before specificity, so a later layer always beats an earlier one. Declare an order such as reset, vendor, components, utilities, import third-party CSS into the vendor layer, and your simple component selectors will win without hacks. Remember unlayered styles beat all layers, and !important reverses the layer order.",
  explain: [
    "Third-party CSS is a classic source of pain. A UI library ships rules like `.lib-dialog .lib-dialog__title h2`, and to change the title colour you write an even longer selector or reach for `!important`. Over time the stylesheet becomes a specificity arms race. Cascade layers solve this structurally. The cascade checks importance, then layers, then specificity, then source order. Because layers come before specificity, a plain `.title` in a later layer beats a long library selector in an earlier layer.",
    "In practice you declare all layers once, at the very top: `@layer reset, vendor, base, components, utilities;`. That statement fixes their order, even if the rules come later in different files. Then import the library into a low layer with `@import url('library.css') layer(vendor);` (or wrap its rules in `@layer vendor { ... }`), and write your own styles inside the higher layers. Now any component style beats any vendor style, and utilities beat components, regardless of how specific their selectors are.",
    "Two rules surprise people. First, styles that are not in any layer beat all layered styles. That is useful during migration (your old unlayered CSS keeps winning), but it also means a stray unlayered library stylesheet will override everything; make sure all third-party CSS is layered. Second, `!important` reverses the order: an !important declaration in an early layer (like reset) beats !important declarations in later layers, and layered !important beats unlayered !important. That lets low layers protect essential rules, like accessibility utilities, from being overridden. Layers are supported in all modern browsers since 2022."
  ],
  steps: [
    [
      "Declare the layer order at the top",
      "The first lines of your main stylesheet: `@layer reset, vendor, base, components, utilities;`.",
      "Declaring early means the order is fixed even if files load in a different order later."
    ],
    [
      "Put third-party CSS into the vendor layer",
      "`@import url('carousel.css') layer(vendor);` (imports must come right after the `@layer` order statement). If your bundler imports the library's CSS for you, use its layer option or copy the rules inside `@layer vendor { ... }`.",
      "Every vendor rule now loses to your components, however specific it is."
    ],
    [
      "Move your styles into layers",
      "Reset/normalize into `reset`, element defaults into `base`, component classes into `components`, single-purpose helpers (`.visually-hidden`, `.mt-4`) into `utilities`.",
      "Utilities last means a helper class always wins over a component's default."
    ],
    [
      "Delete the specificity hacks",
      "Replace `.page .content .lib-dialog .title { ... !important }` with `@layer components { .dialog-title { ... } }`.",
      "The simpler selectors are easier to read and to override later."
    ],
    [
      "Watch unlayered styles and !important",
      "During migration, existing unlayered CSS still wins over everything layered, which is safe. Once migrated, keep everything in a layer. Reserve !important for rare protective rules, remembering earlier layers' !important wins.",
      "Use DevTools: Chrome shows each rule's layer in the Styles panel."
    ],
    [
      "Use revert-layer for targeted undo",
      "`@layer components { .plain-button { all: revert-layer; } }` drops the component layer's styles for that element back to whatever earlier layers set.",
      "Handy for opting a specific element out of a layer's styling."
    ]
  ],
  detail: {
    gives: "A stylesheet where third-party CSS can never accidentally beat your styles, simple selectors win where they should, and the order of concerns is explicit.",
    not: "Layers do not isolate styles like Shadow DOM. Vendor rules still apply to your elements if their selectors match; they just lose conflicts."
  },
  tables: [
    {
      at: 1,
      title: "Where layers sit in the cascade",
      head: ["Order of checks", "Winner"],
      rows: [
        ["1. Importance", "!important beats normal"],
        ["2. Layers (normal declarations)", "Unlayered > later layers > earlier layers"],
        ["3. Specificity", "Higher specificity, within the same layer"],
        ["4. Source order", "Later rule"]
      ],
      note: "Because layers come before specificity, layer placement decides most conflicts."
    },
    {
      at: 5,
      title: "Normal versus !important across layers",
      head: ["Declaration type", "Strongest", "Weakest"],
      rows: [
        ["Normal", "Unlayered, then the last declared layer", "First declared layer (reset)"],
        ["!important", "First declared layer (reset)", "Unlayered !important"]
      ],
      note: "The reversal lets low layers protect critical rules."
    }
  ],
  more: {
    5: {
      how: "Model how the cascade compares two declarations using layer order before specificity:",
      lang: "js",
      code: "const order = ['reset', 'vendor', 'components', 'utilities'];\nconst rank = (layer) => (layer === null ? order.length : order.indexOf(layer)); // unlayered is strongest\nfunction winner(a, b) {\n  if (rank(a.layer) !== rank(b.layer)) return rank(a.layer) > rank(b.layer) ? a : b;\n  return a.specificity >= b.specificity ? a : b;\n}\nconst vendor = { name: '.lib-dialog .lib-title h2', layer: 'vendor', specificity: 21 };\nconst mine = { name: '.title', layer: 'components', specificity: 10 };\nconsole.log('winner:', winner(vendor, mine).name);",
      out: "winner: .title",
      see: "The simple component selector wins because its layer is later, even though the vendor selector is more specific."
    }
  },
  staff: [
    "Once you're comfortable with layers, standardise the layer list in the design system and document which kinds of rules go where, so every team uses the same order.",
    "Make sure every third-party stylesheet enters through a layer, including CSS injected by components at runtime; an unlayered vendor sheet beats everything.",
    "Migrate incrementally: start by layering only vendor CSS, leaving your own CSS unlayered so it keeps winning, then move your styles into layers area by area.",
    "Combine layers with low-specificity techniques (`:where()`) inside each layer, so conflicts within a layer stay easy to resolve too."
  ],
  deeper: {
    titles: [
      "A standard layer list for the design system",
      "Catching unlayered vendor CSS",
      "Incremental migration plan",
      "Layers plus :where() inside each layer"
    ],
    next: ["specificity", "specificity-calculation", "container-queries-product-card"]
  },
  practice: {
    title: "Layer a messy stylesheet",
    after: 2,
    points: [
      ["Declare", "@layer reset, vendor, base, components, utilities;"],
      ["Import", "Library CSS with layer(vendor)."],
      ["Clean up", "Remove !important and long selectors written only to beat the library."]
    ]
  },
  senior: {
    layers: {
      title: "Cascade layer pitfalls",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Library still beats your components", "Library CSS loaded unlayered", "Import it with layer(vendor)"],
        ["Layer order not what you expected", "Layers first declared in a different order in some file", "One @layer order statement at the very top"],
        ["Your new layered styles lose to old CSS", "Old CSS is unlayered (beats all layers)", "Expected during migration; move old CSS into layers"],
        ["!important in utilities loses to reset", "!important reverses layer order", "Avoid !important, or place protective rules deliberately"],
        ["Vendor styles still apply to your elements", "Layers resolve conflicts, not isolation", "Use specific class names or Shadow DOM for isolation"]
      ],
      note: "Declare order once, layer every vendor sheet, and keep your own styles layered too."
    },
    groups: [
      [
        "Syntax reminders",
        [
          ["Order", "@layer reset, vendor, components;"],
          ["Import into a layer", "@import url('x.css') layer(vendor);"]
        ]
      ]
    ],
    measure: [
      "Count of !important and selectors over (0,3,0) before and after migration."
    ],
    code: {
      lang: "js",
      src: "const layers = ['reset', 'vendor', 'components', 'utilities'];\nconsole.log('normal wins:', layers.at(-1), '| !important wins:', layers[0]);",
      see: "`normal wins: utilities | !important wins: reset`. The reversal for important declarations."
    },
    add: "A strong answer places layers before specificity in the cascade, declares an explicit order, imports vendor CSS into a low layer, explains unlayered precedence and the !important reversal, and migrates incrementally while removing specificity hacks."
  },
  sources: [
    ["MDN: @layer", "https://developer.mozilla.org/en-US/docs/Web/CSS/@layer"],
    ["MDN: Cascade layers", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers"],
    ["CSS-Tricks: A Complete Guide to CSS Cascade Layers", "https://css-tricks.com/css-cascade-layers/"]
  ],
  code: `/* 1. Declare the order once, at the very top of the main stylesheet */
@layer reset, vendor, base, components, utilities;

/* 2. Third-party CSS goes into a low layer */
@import url('https://cdn.example/ui-library.css') layer(vendor);
@import url('./carousel.css') layer(vendor);

/* 3. Your own styles in higher layers */
@layer reset {
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }
}

@layer base {
  a { color: #2563eb; }
  h1, h2, h3 { line-height: 1.2; }
}

@layer components {
  /* Beats the library's .lib-dialog .lib-dialog__title h2, even though it is simpler */
  .dialog-title { color: #111; font-size: 1.25rem; }
  .card { border: 1px solid #e5e7eb; border-radius: 12px; }
}

@layer utilities {
  .visually-hidden {
    position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap;
  }
  .text-center { text-align: center; }   /* beats any component default */
}

/* Opt one element out of the component layer */
@layer components {
  .plain { all: revert-layer; }
}`,
  walk: [
    "The first line fixes the layer order, from weakest (reset) to strongest (utilities).",
    "The UI library and carousel CSS are imported into the vendor layer, so they lose every conflict with base, components and utilities.",
    "`.dialog-title` in components beats the library's much longer selector because components is a later layer.",
    "Utilities come last, so `.text-center` overrides any component's text alignment.",
    "`all: revert-layer` rolls an element back to what earlier layers set, removing component styling for it."
  ],
  blocks: {
    main: ["css", "Layer order, vendor imports, and styles in reset, base, components and utilities"],
    intro: "See layer order decide before specificity:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Layer first, specificity second",
        src: "const order = ['reset', 'vendor', 'components', 'utilities'];\nconst rank = (layer) => (layer === null ? order.length : order.indexOf(layer)); // unlayered is strongest\nfunction winner(a, b) {\n  if (rank(a.layer) !== rank(b.layer)) return rank(a.layer) > rank(b.layer) ? a : b;\n  return a.specificity >= b.specificity ? a : b;\n}\nconst vendor = { name: '.lib-dialog .lib-title h2', layer: 'vendor', specificity: 21 };\nconst mine = { name: '.title', layer: 'components', specificity: 10 };\nconst stray = { name: 'unlayered .lib-title', layer: null, specificity: 10 };\nconsole.log('vendor vs mine:', winner(vendor, mine).name);\nconsole.log('mine vs stray unlayered:', winner(mine, stray).name);",
        out: "vendor vs mine: .title\nmine vs stray unlayered: unlayered .lib-title",
        notes: [
          "The second line shows why every vendor sheet must be layered: unlayered CSS beats all layers."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "vendorLayered", label: "Library CSS (0 = unlayered, 1 = in vendor layer)", min: 0, max: 1, value: 0 },
      { id: "spec", label: "Library selector specificity (classes)", min: 1, max: 6, value: 3 }
    ],
    run: v => v.vendorLayered
      ? `<b style='color:#4ade80'>Your .title wins.</b> The library's ${v.spec}-class selector is in an earlier layer, so specificity never gets compared.`
      : `<b style='color:#f87171'>The library wins.</b> Unlayered CSS beats all layered styles; your only options would be hacks or !important.`
  },
  exercises: [
    [
      "Fix it without hacks",
      "A library's `.lib-btn.lib-btn--primary` overrides your `.btn` background. How do you make yours win using layers?",
      "Where should the library live?",
      "Declare `@layer vendor, components;`, import the library with `layer(vendor)`, and put `.btn` in `@layer components`."
    ],
    [
      "Why do my layered styles lose?",
      "You moved your component CSS into `@layer components`, and now old global styles beat it. Why?",
      "What beats all layers?",
      "The old global styles are unlayered, and unlayered normal declarations beat all layered ones. Move them into a layer (for example base)."
    ],
    [
      "Important reversal",
      "A reset layer has `[hidden] { display: none !important; }` and a utilities layer has `.flex { display: flex !important; }`. Which wins on `<div hidden class=\"flex\">`?",
      "!important reverses layer order.",
      "The reset's !important wins, because earlier layers win for important declarations. The element stays hidden."
    ]
  ],
  myths: [
    ["Specificity is checked before layers.", "Layers are checked first; specificity only matters within the same layer."],
    ["Layered styles beat unlayered ones.", "Unlayered normal styles beat all layers."],
    ["!important works the same with layers.", "Its layer order is reversed: earlier layers win."],
    ["Layers isolate third-party CSS.", "They resolve conflicts; vendor rules still apply where they match and nothing of yours overrides them."],
    ["Layers need a build tool.", "They are native CSS, supported in all modern browsers."]
  ],
  mistakes: [
    "Leaving some third-party CSS unlayered.",
    "Declaring layer order in multiple places.",
    "Continuing to write specificity hacks after adopting layers.",
    "Using !important in utilities without understanding the reversal.",
    "Expecting layers to stop vendor styles applying at all."
  ],
  say: "Cascade layers group CSS rules into ordered layers, and the cascade compares layers before specificity: after importance, a later layer beats an earlier one regardless of how specific the selectors are. So I declare an order once at the top, like reset, vendor, base, components, utilities, import third-party CSS into the vendor layer with @import url(...) layer(vendor), and put my own styles in the higher layers. A simple .title in components then beats a library's long selector, and utilities beat component defaults, so I can delete specificity hacks and !important. Two subtleties: unlayered normal styles beat all layers, which is handy during migration but means every vendor sheet must be layered; and !important reverses the order, so earlier layers' important rules win, which lets a reset protect things like [hidden]. Layers resolve conflicts but don't isolate styles; for true isolation you need Shadow DOM.",
  follow: [
    "Close with: put vendors low, declare the order once, and let layers end specificity wars.",
    ["How do layers work with frameworks like Tailwind?", "Tailwind v4 uses native cascade layers (theme, base, components, utilities), so your layered styles slot into the same scheme."],
    ["Can you add a layer later?", "Yes, but a layer's position is set when it is first named, so declare all names up front."],
    ["What does revert-layer do?", "Rolls a property back to the value from earlier layers."],
    ["How do you see layers in DevTools?", "Chrome shows the layer name above each rule in the Styles panel."]
  ],
  check: [
    ["Are layers compared before or after specificity?", "Before."],
    ["How do you import a stylesheet into a layer?", "@import url('file.css') layer(vendor);"]
  ],
  quiz: [
    ["Which wins for normal declarations: unlayered or the last layer?", "Unlayered."],
    ["Which layer's !important wins?", "The earliest declared layer."],
    ["Where should third-party CSS go?", "A low layer, such as vendor."],
    ["Do layers stop vendor rules from applying?", "No, they only decide conflicts."]
  ],
  keys: [
    "Layers come before specificity in the cascade.",
    "Declare order once; vendor low, utilities high.",
    "Unlayered beats layered for normal declarations.",
    "!important reverses layer order."
  ],
  moreKeys: [
    "Import vendor CSS with layer(vendor).",
    "Migrate gradually, then remove specificity hacks."
  ],
  rule: "Put vendors on a low floor; your styles live upstairs.",
  portal: {
    good: [
      "Cascade order: importance, layers, specificity, source order; later layers beat earlier ones regardless of specificity.",
      "@layer reset, vendor, components, utilities; @import url(lib.css) layer(vendor); unlayered beats all layers; !important reverses layer order."
    ],
    code: {
      lang: "css",
      tags: ["css", "cascade layers", "architecture"],
      src: "@layer reset, vendor, components, utilities;\n@import url('ui-library.css') layer(vendor);\n@layer components { .title { color: #111; } }"
    }
  }
});
