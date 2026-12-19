registerGuide("custom-properties-tokens", {
  id: "custom-properties-tokens",
  track: "styling",
  order: 1,
  level: "Medium",
  title: "CSS custom properties, @property and design tokens",
  concepts: ["styling", "css variables", "design tokens", "theming"],
  goal: "You will be able to use CSS variables well, explain how they differ from Sass variables, describe what `@property` adds, and organise design tokens in layers so that a new theme changes a few lines and not every component.",
  expects: "They want to hear that custom properties live in the browser and follow the cascade. Then they look for structure: raw values, meanings, and components that use only meanings. `@property` is the extra point.",
  ask: [
    "How are CSS custom properties different from Sass variables?",
    "What are design tokens, and how would you structure them?",
    "What does `@property` do?",
    "How would you add a second brand or a dark theme?"
  ],
  words: [
    ["Custom property", "A CSS property you name yourself, starting with two dashes: `--space: 8px`."],
    ["var()", "Reads a custom property: `padding: var(--space)`. It can have a fallback value."],
    ["Cascade", "The rules that decide which CSS value wins."],
    ["Inheritance", "Children receive the value from their parent, unless they set their own."],
    ["Sass variable", "A variable that is replaced with its value when the CSS is built. The browser never sees it."],
    ["Design token", "A design decision with a name, such as 'the colour of danger text'."],
    ["Primitive token", "A raw value with a plain name: `--blue-600`."],
    ["Semantic token", "A name that says what it is for: `--color-action`."],
    ["Component token", "A value for one component: `--button-bg`."],
    ["@property", "Registers a custom property with a type, a starting value and whether it is inherited."],
    ["Theme", "A set of values for the same token names."],
    ["Invalid at computed-value time", "The variable exists, but its value makes no sense for the property. The browser then uses the inherited or initial value."]
  ],
  like: [
    "Paint names in a house",
    "The painter has tins labelled 'blue 600'. The plan of the house says 'front door: accent colour'. If the owner wants a green accent, you change one line in the plan. If the plan said 'blue 600' for every door, window and fence, you would have to check each one.",
    [
      ["Tins with numbers", "Primitive tokens."],
      ["The plan: 'accent colour'", "Semantic tokens."],
      ["The front door", "A component."],
      ["Changing one line in the plan", "A new theme."]
    ]
  ],
  flow: [
    "1. Collect the raw values: colours, spaces, font sizes",
    "2. Give meanings to them: action, surface, danger",
    "3. Components use only the meanings",
    "4. A theme gives the same meanings other values",
    "5. The browser updates everything at once"
  ],
  who: ["raw values", "meanings", "components", "themes", "live in the browser"],
  read: "Components depend on meanings, and meanings depend on raw values. A theme changes only the middle step.",
  explain: [
    "A custom property is a variable that lives in the browser. You write `--space: 8px` and use it with `var(--space)`. A Sass variable disappears when the CSS is built, but a custom property is still there when the page runs. So it can be different in different parts of the page, change in a media query, and be set from JavaScript.",
    "Custom properties follow the cascade and are inherited. If you set `--accent` on a card, everything inside that card uses it, and the rest of the page does not. This makes theming simple: a dark theme is one block that gives the same names new values. Components do not change at all.",
    "Names are the difficult part. If a button uses `--blue-600`, a green brand makes that name a lie. So use layers. Primitive tokens hold raw values. Semantic tokens say what they are for, such as `--color-action`. Components use only semantic ones. Finally, `@property` gives a variable a type. The browser then knows that `--angle` is an angle, so it can animate it smoothly, and a wrong value falls back to a safe one."
  ],
  steps: [
    ["Start with repeated values", "Put colours, spaces and radii that appear many times into custom properties on `:root`.", "You will see quickly how many almost equal greys you have."],
    ["Add the meaning layer", "`--color-action: var(--blue-600)`, `--color-surface: white`.", "The name stays true even when the colour changes."],
    ["Let components use meanings only", "`background: var(--color-action)`.", "A theme then never needs to touch a component."],
    ["Write a theme", "`[data-theme='dark'] { --color-surface: … }`.", "One block changes the whole page, or only one part of it."],
    ["Register special ones with @property", "Give a type to variables you animate or want to protect.", "The browser treats an untyped variable as text and cannot animate it smoothly."],
    ["Keep one source", "For several platforms, store tokens as JSON and generate CSS, iOS and Android files.", "Designers and developers then share the same names."]
  ],
  detail: {
    gives: "Themes that change in one place, values that can change while the page runs, and a shared language with designers.",
    not: "Custom properties don't work inside media query conditions: `@media (min-width: var(--bp))` is ignored. And tokens do not make a design consistent if people skip them."
  },
  tables: [
    {
      at: 1,
      title: "Custom properties and Sass variables",
      head: ["", "Custom property", "Sass variable"],
      rows: [
        ["Exists when the page runs", "Yes", "No, it is replaced in the build"],
        ["Different in parts of the page", "Yes, by inheritance", "No"],
        ["Can be changed by JavaScript", "Yes", "No"],
        ["Works in a media query condition", "No", "Yes"],
        ["An unknown name", "Uses the fallback or becomes invalid, silently", "Build error"]
      ],
      note: "They work well together: Sass for breakpoints, custom properties for themes."
    },
    {
      at: 3,
      title: "Three layers of tokens",
      head: ["Layer", "Example", "Who uses it"],
      rows: [
        ["Primitive", "`--blue-600: #2563eb`", "Only the semantic layer"],
        ["Semantic", "`--color-action: var(--blue-600)`", "Components and themes"],
        ["Component", "`--button-bg: var(--color-action)`", "One component, only if needed"]
      ],
      note: "Begin with two layers. Add the third only when a component really needs its own control."
    }
  ],
  more: {
    4: {
      how: "How a theme finds its values, as a tiny program:",
      lang: "js",
      code: "const resolve = (name, ...scopes) => {\n  for (const scope of scopes) if (name in scope) {\n    const ref = /^var\\((.+)\\)$/.exec(scope[name]);\n    return ref ? resolve(ref[1], ...scopes) : scope[name];\n  }\n  return 'unset';\n};\nconst root = { '--blue-600': '#2563eb', '--blue-300': '#93c5fd', '--color-action': 'var(--blue-600)' };\nconst dark = { '--color-action': 'var(--blue-300)' };\nconsole.log('light:', resolve('--color-action', root));\nconsole.log('dark: ', resolve('--color-action', dark, root));",
      out: "light: #2563eb\ndark:  #93c5fd",
      see: "The component asks for the same name both times. Only the nearest scope is different."
    }
  },
  staff: [
    "Once you're comfortable with the layers, treat token names as a public API. Renaming one breaks other teams, so mark it as old first and remove it later.",
    "Measure use: count hard-coded colours in the code, and add a lint rule such as Stylelint's `declaration-strict-value` plugin to stop new ones.",
    "Be careful when JavaScript changes a variable on `:root` very often. Every element that inherits it may need new styles. Set it on the smallest element possible, or register it with `inherits: false`.",
    "Agree with designers on one source, and generate the files for each platform from it."
  ],
  deeper: {
    titles: ["Tokens as a public API", "Keeping hard-coded values out", "The cost of changing a root variable", "One source for design and code"],
    next: ["container-queries", "specificity", "component-api-design"]
  },
  practice: {
    title: "Put them in the right layer",
    after: 3,
    points: [
      ["`--gray-900`", "Primitive."],
      ["`--color-text-danger`", "Semantic."],
      ["`--card-padding`", "Component."]
    ]
  },
  senior: {
    layers: {
      title: "Token problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The dark theme misses some text", "Components use raw colours", "Use semantic tokens only"],
        ["A variable has no effect", "Typo in the name, so it is invalid", "A fallback, and a lint rule for unknown names"],
        ["The gradient jumps instead of fading", "Untyped variable", "`@property` with `<angle>` or `<color>`"],
        ["Scrolling feels slow", "JavaScript changes a `:root` variable each frame", "Set it on the element, with `inherits: false`"],
        ["300 tokens, and nobody knows which to use", "A token for every value", "Remove unused ones and document meanings"]
      ],
      note: "Too many tokens are as confusing as none."
    },
    groups: [["Details people ask about", [
      ["Fallback", "`var(--gap, 1rem)` is used when the variable is not set."],
      ["Case", "Names are case-sensitive: `--Gap` and `--gap` are different."],
      ["Calculations", "`calc(var(--space) * 2)` works, because the browser does the maths."]
    ]]],
    measure: ["Number of hard-coded colours left.", "Components changed for a new theme. The goal is zero."],
    code: {
      lang: "js",
      src: "const css = '.a{color:#333}.b{color:var(--color-text)}.c{color:#333;background:#fff}';\nconst raw = css.match(/#[0-9a-f]{3,8}\\b/gi) ?? [];\nconsole.log(raw.length + ' raw colours, ' + new Set(raw).size + ' different');",
      see: "`3 raw colours, 2 different`. A count like this, run in CI, shows whether the token system is really used."
    },
    add: "A strong answer explains that variables live in the cascade, shows semantic names between raw values and components, adds `@property` with a reason, and treats token names as a contract."
  },
  sources: [
    ["MDN: Using CSS custom properties", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties"],
    ["MDN: @property", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property"],
    ["Design Tokens Community Group", "https://www.designtokens.org/"]
  ],
  code: `/* 1. Primitive tokens: raw values */
:root {
  --blue-300: #93c5fd;
  --blue-600: #2563eb;
  --gray-50:  #f9fafb;
  --gray-900: #111827;
  --space-2: 0.5rem;
  --space-4: 1rem;
}

/* 2. Semantic tokens: what they are for */
:root {
  --color-surface: white;
  --color-text: var(--gray-900);
  --color-action: var(--blue-600);
  --color-on-action: white;
}
[data-theme="dark"] {
  --color-surface: var(--gray-900);
  --color-text: var(--gray-50);
  --color-action: var(--blue-300);
  --color-on-action: var(--gray-900);
}

/* 3. Components: only meanings */
.card {
  background: var(--color-surface);
  color: var(--color-text);
  padding: var(--card-padding, var(--space-4));   /* can be changed from outside */
}
.button {
  background: var(--color-action);
  color: var(--color-on-action);
  padding: var(--space-2) var(--space-4);
}

/* 4. A typed property: the browser can animate it */
@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
.glow {
  background: conic-gradient(from var(--angle), var(--blue-300), var(--blue-600), var(--blue-300));
  transition: --angle 600ms;
}
.glow:hover { --angle: 180deg; }`,
  walk: [
    "The first block has only raw values. No component uses them directly.",
    "The second gives them meanings. The dark theme repeats the same names with other values, including a matching text colour for the button.",
    "The card offers `--card-padding` as an optional setting, with a default.",
    "`@property` tells the browser that `--angle` is an angle, so the gradient turns smoothly. Without it, the gradient would jump."
  ],
  blocks: {
    main: ["css", "Tokens in layers, a dark theme and a typed property"],
    intro: "Use a variable to send one value from JavaScript to CSS:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "JavaScript gives the number, CSS decides the look",
        src: "const bar = document.querySelector('.progress');\nbar.style.setProperty('--done', 0.4);\n\n// In CSS:\n// .progress::before { transform: scaleX(var(--done, 0)); transform-origin: left; }\n\nconst action = getComputedStyle(bar).getPropertyValue('--color-action').trim();",
        notes: ["JavaScript does not need to know about colours or sizes. It only says how much is done."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "components", label: "Components in the app", min: 5, max: 200, value: 80 },
      { id: "semantic", label: "Do components use semantic tokens? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.semantic
      ? "A dark theme changes <b style='color:#4ade80'>1 block of tokens</b> and 0 components."
      : `A dark theme may change <b style='color:#f87171'>up to ${v.components} components</b>, because each one chose its own colours.`
  },
  exercises: [
    ["Find the problem", "`.button { background: var(--blue-600); }` and the new brand is green. What would you change?", "What does the button want to say?", "Use `--color-action` in the button, and let each brand set it. The name then stays true."],
    ["Why is it ignored?", "`@media (min-width: var(--tablet)) { … }` never applies. Why?", "Where do variables live?", "Custom properties belong to elements, and a media query has no element. Use a fixed value or a Sass variable."],
    ["Debug it", "`color: var(--colour-text)` shows the inherited colour and no error. What happened?", "Check the spelling.", "The name is wrong, so the value is invalid and `color` falls back to the inherited one. CSS gives no error, so a lint rule helps."]
  ],
  myths: [
    ["CSS variables are the same as Sass variables.", "Sass values are fixed in the build. Custom properties can change while the page runs."],
    ["Tokens are just variables.", "A token is a shared decision with a meaning. The variable is one way to deliver it."],
    ["More tokens mean a better system.", "A smaller set that people understand is used more."],
    ["An invalid variable falls back to the earlier rule.", "No. The browser has already dropped it, so you get the inherited or initial value."],
    ["Custom properties can't be animated.", "They can, smoothly, if you register their type with `@property`."]
  ],
  mistakes: [
    "Naming a token after its colour and using it in components.",
    "Using variables in media query conditions.",
    "Changing a `:root` variable on every mouse move.",
    "Forgetting the text colour that belongs to a background."
  ],
  say: "A custom property is a variable the browser knows. Sass variables are replaced in the build, but custom properties follow the cascade, so they can be different in one part of the page, change with a theme, or be set from JavaScript. I organise tokens in layers. Primitive tokens are raw values, like blue 600. Semantic tokens say what something is for, like color action. Components use only the semantic ones. Then a dark theme or a second brand is one block that gives the same names new values, and no component changes. @property adds a type, a starting value and control over inheritance. I use it when I want to animate a variable, because otherwise the browser treats it as text and jumps. I also keep names stable, because other teams depend on them, use a lint rule against hard-coded colours, and avoid changing root variables many times per second.",
  follow: [
    "Show the three layers with one colour. It explains more than a definition.",
    ["How do you theme only one section?", "Put `data-theme='dark'` on that section. The variables are inherited inside it."],
    ["How do you share tokens with a mobile app?", "Keep them as JSON and generate CSS, Swift and Kotlin files with a tool such as Style Dictionary."],
    ["How do you rename a token safely?", "Add the new name, let the old one point to it, warn with a lint rule, and remove it later."],
    ["Can a variable hold part of a value?", "Yes, such as a list for `transform` or numbers for a colour. Typed variables are easier to understand."]
  ],
  check: [
    ["Which token layer should components use?", "The semantic layer, which says what a value is for."],
    ["What does `@property` add?", "A type, an initial value and control over inheritance. This makes smooth animation possible."]
  ],
  quiz: [
    ["Why can't a custom property be used in a media query condition?", "It belongs to an element, and the condition is checked without one."],
    ["What does the second value in `var(--gap, 1rem)` do?", "It is the fallback if `--gap` is not set."],
    ["How does a dark theme work with tokens?", "The same semantic names get other values in one block."],
    ["What is a primitive token?", "A raw value with a plain name, such as `--blue-600`."]
  ],
  keys: [
    "Custom properties live in the browser and follow the cascade.",
    "Raw values → meanings → components.",
    "A theme changes meanings, never components.",
    "`@property` gives a type, so it can animate."
  ],
  moreKeys: ["Token names are a contract.", "Set fast-changing variables on a small element."],
  rule: "Name what a value is for, and let the theme decide what it looks like.",
  portal: {
    good: [
      "Custom properties exist at run time, inherit and can be themed. Sass variables are replaced in the build.",
      "Layers: primitive (`--blue-600`), semantic (`--color-action`), component. Components use semantic names.",
      "`@property` sets type, initial value and inheritance, so a variable can be animated."
    ],
    code: { lang: "css", tags: ["styling", "design tokens"], src: ":root { --blue-600: #2563eb; --color-action: var(--blue-600); }\n[data-theme=\"dark\"] { --color-action: #93c5fd; }\n.button { background: var(--color-action); }" }
  }
});
