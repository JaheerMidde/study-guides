registerGuide("modern-colour", {
  id: "modern-colour",
  track: "styling",
  order: 4,
  level: "Medium",
  title: "Colour in modern CSS: oklch, color-mix, light-dark() and dark mode",
  concepts: ["styling", "colour", "dark mode", "accessibility"],
  goal: "You will be able to build a colour palette with `oklch`, make hover and border colours with `color-mix()`, support dark mode with `color-scheme` and `light-dark()`, and avoid the flash of the wrong theme.",
  expects: "They want to know why `oklch` is easier to work with than hex or HSL, how dark mode really works (system setting, user choice, no flash), and that you check contrast.",
  ask: [
    "Why would you use `oklch` instead of hex or HSL?",
    "How do you implement dark mode?",
    "How do you avoid the flash of the wrong theme?",
    "What does `color-mix()` do?"
  ],
  words: [
    ["sRGB", "The classic set of colours that all screens can show."],
    ["Wide gamut (P3)", "A larger set of colours that many newer screens can show."],
    ["HSL", "Hue, saturation and lightness. Easy to read, but its lightness does not match what we see."],
    ["oklch", "Lightness, chroma and hue, made to match human sight."],
    ["Lightness (L)", "How light a colour looks, from 0 to 1."],
    ["Chroma (C)", "How strong a colour is. 0 is grey."],
    ["Hue (H)", "The colour's place on the wheel, in degrees."],
    ["color-mix()", "Mixes two colours in CSS."],
    ["color-scheme", "Tells the browser which themes the page supports, so form fields and scroll bars match."],
    ["light-dark()", "Takes two colours and uses the one for the current scheme."],
    ["prefers-color-scheme", "A media query for the theme set in the user's system."],
    ["Contrast ratio", "How different text and background are in brightness. Normal text needs at least 4.5 to 1."]
  ],
  like: [
    "A dimmer that tells the truth",
    "Imagine lamps of different colours with dimmers. With old dimmers, '50' is very bright for the yellow lamp and dark for the blue one. With new dimmers, '50' looks equally bright for every lamp, so you can plan a room without testing each one.",
    [
      ["Old dimmers", "HSL: the same number looks different."],
      ["New dimmers", "oklch: the same lightness looks similar."],
      ["Mixing light from two lamps", "`color-mix()`."],
      ["Day and night settings", "`light-dark()`."]
    ]
  ],
  flow: [
    "1. Choose a hue and a chroma for the brand",
    "2. Change only the lightness to get a scale",
    "3. Give the colours meanings: surface, text, action",
    "4. Set a light and a dark value for each meaning",
    "5. Check the contrast in both"
  ],
  who: ["hue", "lightness scale", "meanings", "two values", "contrast"],
  read: "The scale comes first, the meanings second, and dark mode is only a second value for each meaning.",
  explain: [
    "Hex codes such as `#2563eb` are hard to change by hand. You cannot see how to make one a little lighter. HSL looks easier, but its lightness is misleading: yellow and blue with the same 50% look completely different in brightness. `oklch(0.62 0.19 260)` fixes this. The first number is the lightness we see, the second is the strength, and the third is the hue. Keep the last two and change the first, and you have a scale that looks even. It can also describe the stronger colours of modern screens.",
    "With `color-mix()` you can create related colours from one base: `color-mix(in oklch, var(--action), black 15%)` gives a darker hover colour, and mixing with `transparent` gives a soft background. If the brand colour changes, all the others follow.",
    "Dark mode has three parts. First, tell the browser with `color-scheme: light dark`, so form fields, scroll bars and the default background match. Second, give every meaning two values with `light-dark(white, #111)`. Third, let users choose: system, light or dark. If their choice is stored in the browser, set it in a small script in the head before anything is shown. Otherwise the page flashes white first. Finally, dark mode is not inverted light mode. Use dark grey instead of pure black, lighter and less strong colours, and check the contrast again."
  ],
  steps: [
    ["Build the scale in oklch", "Keep hue and chroma, and change lightness in steps such as 0.95, 0.8, 0.6, 0.4.", "The steps look even, so every brand colour can use the same plan."],
    ["Derive the small variations", "Use `color-mix()` for hover, borders and soft backgrounds.", "You keep fewer fixed colours, and they change together."],
    ["Turn on color-scheme", "`:root { color-scheme: light dark; }`.", "The browser's own parts follow the theme, which `light-dark()` also needs."],
    ["Give meanings two values", "`--surface: light-dark(white, oklch(0.2 0.01 260))`.", "Components do not need to know about themes."],
    ["Add the user's choice", "Set `color-scheme` to `light` or `dark` on the root, and store the choice.", "Some people want a theme that is different from their system."],
    ["Prevent the flash, check contrast", "Apply the stored choice in a small script in the head. Test both themes for contrast.", "A white flash at night is unpleasant, and dark themes often have text that is too weak."]
  ],
  detail: {
    gives: "Colour scales that look even, themes without copies of components, and fewer colours to maintain.",
    not: "`oklch` does not guarantee enough contrast. Similar lightness helps you plan, but you still have to check the ratio."
  },
  tables: [
    {
      at: 1,
      title: "Ways to write a colour",
      head: ["Format", "Easy to change by hand?", "Even lightness?", "Beyond sRGB?"],
      rows: [
        ["Hex `#2563eb`", "No", "No", "No"],
        ["`hsl(221 83% 53%)`", "Yes", "No", "No"],
        ["`oklch(0.55 0.22 263)`", "Yes", "Yes, approximately", "Yes"]
      ],
      note: "If a screen cannot show a strong oklch colour, the browser uses a close one it can show."
    },
    {
      at: 5,
      title: "Where does the theme come from?",
      head: ["Source", "How", "Wins over"],
      rows: [
        ["System setting", "`color-scheme: light dark`", "Nothing (the default)"],
        ["User's choice", "`color-scheme: dark` on the root", "The system"],
        ["One section", "`color-scheme: dark` on that element", "The page"]
      ],
      note: "`light-dark()` follows `color-scheme` in all three cases."
    }
  ],
  more: {
    6: {
      how: "How contrast is calculated, so you can check a pair of colours:",
      lang: "js",
      code: "const lum = (hex) => {\n  const [r, g, b] = hex.match(/\\w\\w/g).map((x) => parseInt(x, 16) / 255)\n    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));\n  return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n};\nconst contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };\nfor (const grey of ['999999', '767676', '555555']) {\n  const ratio = contrast(grey, 'ffffff');\n  console.log('#' + grey, ratio.toFixed(2), ratio >= 4.5 ? 'ok' : 'too weak');\n}",
      out: "#999999 2.85 too weak\n#767676 4.54 ok\n#555555 7.46 ok",
      see: "A popular light grey on white fails. Put a check like this in your tests for the main pairs."
    }
  },
  staff: [
    "Once you're comfortable with the functions, define colours by role in pairs, such as `surface` with `on-surface`. Contrast is then checked once for each pair.",
    "Have a plan for older browsers: write a hex value first and the modern one after it, or let the build create the fallback.",
    "Remember Windows high contrast mode (`forced-colors`). Borders and focus rings should still be visible when your colours are replaced.",
    "Never use colour alone to show meaning. Add an icon or text for errors and success."
  ],
  deeper: {
    titles: ["Colours in pairs", "Older browsers", "When the system replaces your colours", "Meaning without colour"],
    next: ["custom-properties-tokens", "specificity", "container-queries"]
  },
  practice: {
    title: "Build a tiny palette",
    after: 4,
    points: [
      ["Scale", "One hue with four lightness steps in oklch."],
      ["Meanings", "Surface, text, action, and on-action."],
      ["Check", "Text on surface and on-action on action, in both themes."]
    ]
  },
  senior: {
    layers: {
      title: "Dark mode problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["White flash when the page loads", "The theme is set after React starts", "A small script in the head, or a cookie read on the server"],
        ["White form fields and scroll bars", "`color-scheme` is missing", "Set it on `:root`"],
        ["Hydration warning about the theme", "Server and browser show different HTML", "Set only an attribute on `html`, and show the switch after mounting"],
        ["Text glows or hurts to read", "Pure white on pure black", "Slightly softer colours"],
        ["Logos disappear", "Dark images on a dark surface", "`currentColor` in SVG, or a second image"]
      ],
      note: "With a cookie the server already knows the theme, so there is no flash and no script."
    },
    groups: [["Small useful functions", [
      ["Soft background", "`color-mix(in oklch, var(--action) 12%, transparent)`"],
      ["Change one part", "`oklch(from var(--action) calc(l - 0.1) c h)` makes the colour darker."],
      ["Text that follows", "`currentColor` takes the text colour for icons and borders."]
    ]]],
    measure: ["Contrast of each main pair in both themes.", "Number of fixed colours in the code."],
    code: {
      lang: "js",
      src: "const pick = (choice, system) => (choice === 'light' || choice === 'dark' ? choice : system);\nconsole.log(pick('dark', 'light'), pick('system', 'light'), pick(null, 'dark'));",
      see: "`dark light dark`. The user's choice wins, and everything else follows the system."
    },
    add: "A strong answer explains why equal numbers look equal in oklch, derives colours with color-mix, uses color-scheme with light-dark, solves the flash, and checks contrast in both themes."
  },
  sources: [
    ["MDN: oklch()", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch"],
    ["MDN: light-dark()", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark"],
    ["W3C: Understanding contrast (minimum)", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"]
  ],
  code: `/* 1. Follow the system by default. The user can choose one. */
:root { color-scheme: light dark; }
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }

/* 2. A scale: same hue, different lightness */
:root {
  --brand-300: oklch(0.80 0.10 260);
  --brand-600: oklch(0.52 0.19 260);

  /* 3. Meanings with two values: light, dark */
  --surface:   light-dark(white, oklch(0.21 0.01 260));
  --text:      light-dark(oklch(0.25 0.02 260), oklch(0.93 0.01 260));
  --action:    light-dark(var(--brand-600), var(--brand-300));
  --on-action: light-dark(white, oklch(0.21 0.01 260));

  /* 4. Derived: they follow automatically */
  --action-hover: color-mix(in oklch, var(--action), var(--text) 15%);
  --action-soft:  color-mix(in oklch, var(--action) 12%, transparent);
  --border:       color-mix(in oklch, var(--text) 20%, transparent);
}

body    { background: var(--surface); color: var(--text); }
.button { background: var(--action); color: var(--on-action); }
.button:hover { background: var(--action-hover); }
.note   { background: var(--action-soft); border: 1px solid var(--border); }

/* Windows high contrast: keep the shape visible */
@media (forced-colors: active) { .button { border: 1px solid ButtonText; } }`,
  walk: [
    "`color-scheme: light dark` follows the system. The `data-theme` attribute replaces it with the user's choice.",
    "Both brand colours share the hue 260. Only lightness and strength are different.",
    "`light-dark()` picks a value from the active scheme, so each meaning is written once.",
    "Hover, soft and border colours come from other tokens. Mixing with the text colour makes the hover darker in the light theme and lighter in the dark one.",
    "In high contrast mode the system removes backgrounds, so the button gets a border."
  ],
  blocks: {
    main: ["css", "A palette with light and dark values"],
    intro: "Set the stored choice before the first paint:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "No flash of the wrong theme",
        src: "<head>\n  <script>\n    // Small and blocking on purpose: it runs before anything is shown\n    try {\n      const t = localStorage.getItem('theme');\n      if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;\n    } catch {}\n  </script>\n  <link rel=\"stylesheet\" href=\"/styles.css\" />\n</head>",
        notes: ["With a Content Security Policy, this inline script needs a nonce or a hash.", "If the server can read a cookie, it can write the attribute itself, and you need no script."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "l", label: "Lightness (%)", min: 10, max: 95, value: 60 },
      { id: "c", label: "Chroma (× 0.01)", min: 0, max: 25, value: 12 },
      { id: "h", label: "Hue (degrees)", min: 0, max: 360, value: 260 }
    ],
    run: v => {
      const c = `oklch(${v.l / 100} ${(v.c / 100).toFixed(2)} ${v.h})`;
      return `<div style="background:${c};color:${v.l > 62 ? "black" : "white"};padding:16px;border-radius:8px"><b>${c}</b><br>Change only the hue: the brightness stays about the same.</div>`;
    }
  },
  exercises: [
    ["Make a hover colour", "Write a hover colour that is 10% darker than `--action`, without a new fixed colour.", "Which function mixes colours?", "`color-mix(in oklch, var(--action), black 10%)`"],
    ["White scroll bars", "Your dark theme looks right, but form fields and scroll bars are white. What is missing?", "Who draws them?", "`color-scheme: dark`. The browser draws these parts and needs to know the theme."],
    ["Find the flash", "The theme is read from `localStorage` inside `useEffect`. What will users see?", "When does an effect run?", "First the default theme, then a jump to their choice. Set it in a script in the head, or on the server with a cookie."]
  ],
  myths: [
    ["Dark mode means inverting the colours.", "It needs its own values: softer contrast, lighter accents and no pure black."],
    ["HSL lightness shows how light a colour looks.", "Yellow and blue at 50% look very different. oklch is much closer."],
    ["oklch guarantees good contrast.", "It makes planning easier. You still measure the ratio."],
    ["`light-dark()` reads the system setting.", "It follows `color-scheme`, which may follow the system or the user's choice."],
    ["Colours outside sRGB break old screens.", "The browser shows the closest colour it can."]
  ],
  mistakes: [
    "Forgetting `color-scheme`.",
    "Setting the theme after the page is visible.",
    "Checking contrast only in the light theme.",
    "Showing errors with red alone."
  ],
  say: "I like oklch because its numbers match what we see. If I keep hue and chroma and change lightness, I get an even scale, while in HSL yellow and blue at fifty percent look completely different. It can also describe the wider colours of new screens. For hover, borders and soft backgrounds I use color-mix, so they follow when the brand colour changes. For dark mode I set color-scheme to light dark, so form fields and scroll bars match, and give each semantic token two values with light-dark. Components don't know about themes. By default we follow the system, and a user's choice wins by setting color-scheme on the root. To avoid a white flash, the choice must be applied before the first paint, with a small script in the head or a cookie the server reads. Dark mode isn't inverted light mode, so I pick softer values and check the contrast again: at least 4.5 to 1 for normal text. And I never show meaning by colour alone.",
  follow: [
    "Show the two-value token. It explains the whole dark mode design in one line.",
    ["What about browsers without `light-dark()`?", "Use tokens with a media query and an attribute selector. The components stay the same."],
    ["How do you handle images in dark mode?", "Use `picture` with a dark source, `currentColor` in SVG icons, or slightly lower brightness."],
    ["Why mix `in oklch` and not `in srgb`?", "Mixes often look more even. For opposite hues, `in oklab` avoids surprising colours in between."],
    ["What contrast do large text and icons need?", "At least 3 to 1 for large text and for parts of controls."]
  ],
  check: [
    ["What do the three numbers in oklch mean?", "Lightness, chroma (strength) and hue."],
    ["What does `light-dark()` depend on?", "The `color-scheme` of the element."]
  ],
  quiz: [
    ["How do you create an even colour scale?", "Keep hue and chroma, and change the lightness in oklch."],
    ["Which contrast does normal text need?", "At least 4.5 to 1."],
    ["How do you avoid the flash of the wrong theme?", "Apply the choice before the first paint, with a small head script or a cookie on the server."],
    ["Which property makes form fields dark?", "`color-scheme`."]
  ],
  keys: [
    "oklch: lightness you can trust.",
    "`color-mix()` for hover, soft and border colours.",
    "`color-scheme` plus `light-dark()` for themes.",
    "Set the theme before the first paint, and check contrast twice."
  ],
  moreKeys: ["Dark mode needs its own values.", "Never rely on colour alone."],
  rule: "Plan colours by how light they look, give each meaning two values, and measure the contrast.",
  portal: {
    good: [
      "`oklch(L C H)` matches human sight, so changing only L gives an even scale.",
      "`color-mix()` derives hover and soft colours. `color-scheme: light dark` with `light-dark(a, b)` gives themes.",
      "User choice beats the system. Set it before the first paint, and check contrast (4.5:1) in both themes."
    ],
    code: { lang: "css", tags: ["styling", "dark mode"], src: ":root { color-scheme: light dark; --surface: light-dark(white, oklch(0.21 0.01 260)); }\n:root[data-theme=\"dark\"] { color-scheme: dark; }\n.button:hover { background: color-mix(in oklch, var(--action), black 15%); }" }
  }
});
