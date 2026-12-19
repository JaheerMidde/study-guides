registerGuide("fluid-typography-clamp", {
  id: "fluid-typography-clamp",
  track: "css",
  order: 14,
  level: "Hard",
  title: "Zoom-safe fluid typography with clamp()",
  concepts: ["css", "typography", "clamp", "responsive design", "accessibility", "zoom"],
  goal: "You will be able to make text size grow smoothly between a phone and a desktop with `clamp()`, calculate the middle 'preferred' value from two screen widths, and explain why using only viewport units breaks browser zoom, so your type stays fluid and accessible.",
  expects: "Interviewers want the clamp syntax explained, the slope-and-intercept calculation done clearly, and the accessibility trap: `font-size: 4vw` does not grow when users zoom or raise their default font size. Mixing rem with vw, and rem limits, fixes it.",
  ask: [
    "What do the three values in `clamp(MIN, PREFERRED, MAX)` mean?",
    "How do you calculate a fluid font size that is 16px at 360px wide and 24px at 1280px wide?",
    "Why is `font-size: 3vw` an accessibility problem?",
    "Why should limits be in rem rather than px?"
  ],
  words: [
    ["Fluid typography", "Text that scales smoothly with the screen width instead of jumping at breakpoints."],
    ["clamp(min, preferred, max)", "A CSS function that uses the preferred value but never goes below min or above max."],
    ["vw", "1% of the viewport width. 4vw on a 1000px screen is 40px."],
    ["rem", "A unit relative to the root font size, which follows the user's browser font setting (16px by default)."],
    ["Browser zoom", "Ctrl/Cmd + makes everything bigger. Viewport units do not grow with zoom in the way people expect, because the viewport in CSS pixels shrinks."],
    ["Default font size setting", "Users can raise the base font size in browser settings; rem-based text follows it, px and vw do not."],
    ["Slope", "How much the size grows per pixel of viewport width, expressed in vw."],
    ["Intercept", "The fixed part of the preferred value, expressed in rem, so it scales with user settings."],
    ["WCAG 1.4.4 Resize Text", "Text must be resizable to 200% without loss of content or function."],
    ["Type scale", "A set of related sizes (for example 1, 1.25, 1.563, 1.953 rem) used across headings and body text."],
    ["Container query units", "cqi lets type scale with a component's width instead of the screen."],
    ["Line length", "Around 45–75 characters per line is comfortable to read; fluid type should not break this."]
  ],
  like: [
    "An adjustable office chair with limits",
    "The chair height follows your height (preferred value), but it has a lowest and highest setting it cannot go past (min and max). If the chair only followed the room size and ignored you (pure vw), you could never adjust it when you needed to.",
    [
      ["min", "The chair's lowest setting."],
      ["preferred", "Height that follows the screen width."],
      ["max", "The chair's highest setting."],
      ["rem in the formula", "Respecting the person's own adjustment (zoom and font settings)."]
    ]
  ],
  flow: [
    "1. Choose min and max sizes in rem",
    "2. Choose the screen widths where they should apply",
    "3. Calculate slope (vw) and intercept (rem)",
    "4. Write clamp(min, intercept + slope, max)",
    "5. Test with 200% zoom and a larger default font size"
  ],
  who: ["clamp", "rem limits", "vw slope", "rem intercept", "test zoom"],
  read: "Use `font-size: clamp(1rem, 0.84rem + 0.87vw, 1.5rem)`: limits in rem, and a preferred value that mixes rem and vw. The vw part makes text fluid; the rem part keeps it growing when users zoom or enlarge their default font.",
  explain: [
    "Fluid typography makes text grow smoothly as the screen gets wider, instead of jumping at breakpoints. `clamp(min, preferred, max)` is the tool: the browser uses the preferred value, but never smaller than min or larger than max. A tempting preferred value is pure viewport units, like `4vw`, which scales perfectly with width.",
    "The problem is accessibility. When a user zooms the page to 200%, the viewport measured in CSS pixels becomes half as wide, so `4vw` produces half as many pixels and the text barely changes size on screen. Users who set a larger default font in their browser get nothing either, because vw ignores it. That can fail WCAG 1.4.4, which requires text to be resizable to 200%.",
    "The fix is to build the preferred value from two parts: a rem intercept and a vw slope, like `0.84rem + 0.87vw`, with min and max in rem. The rem part grows with zoom and font settings, and the vw part provides the fluid growth. To calculate it, pick two points (size at a small screen and at a large screen). Slope = (maxSize − minSize) / (maxWidth − minWidth); multiply by 100 to get vw. Intercept = minSize − slope × minWidth, then convert px to rem by dividing by 16."
  ],
  steps: [
    [
      "Pick two points",
      "Body text 16px at 360px wide and 20px at 1280px wide. Headings 28px at 360px and 48px at 1280px.",
      "Designers often provide mobile and desktop sizes; these are your two points."
    ],
    [
      "Calculate the slope",
      "slope = (20 − 16) / (1280 − 360) = 0.004348 px per px. In vw: 0.004348 × 100 = 0.435vw.",
      "The slope is how fast the size grows with screen width."
    ],
    [
      "Calculate the intercept",
      "intercept = 16 − 0.004348 × 360 = 14.43px = 0.902rem (divide by 16).",
      "This is the size the formula would give at a zero-width screen; it is just the fixed part."
    ],
    [
      "Write the clamp",
      "`font-size: clamp(1rem, 0.902rem + 0.435vw, 1.25rem);`",
      "Min and max in rem so they also follow the user's settings."
    ],
    [
      "Apply it across a type scale",
      "Define custom properties for each step: `--step-0` for body, `--step-1` to `--step-4` for headings, each with its own clamp. Tools like Utopia generate these.",
      "One consistent fluid scale is easier than many separate clamps."
    ],
    [
      "Test zoom and font settings",
      "Zoom to 200% and check text is roughly twice as large with no overlapping or clipped content. Change the browser's default font size to 20px and check text grows.",
      "If text barely changes when zooming, the vw part is too dominant; increase the rem part or narrow the range."
    ]
  ],
  detail: {
    gives: "Text that scales smoothly between phone and desktop without breakpoints, while still respecting zoom and users' font settings.",
    not: "Fluid type does not remove the need to check line length and layout; very large max sizes can still crowd small containers."
  },
  tables: [
    {
      at: 4,
      title: "Choices for the preferred value",
      head: ["Preferred value", "Fluid?", "Grows with zoom and font setting?"],
      rows: [
        ["`16px`", "No", "Zoom yes, font setting no"],
        ["`1rem`", "No", "Yes"],
        ["`4vw`", "Yes", "Poorly (can fail WCAG 1.4.4)"],
        ["`0.9rem + 0.44vw`", "Yes", "Yes"]
      ],
      note: "Mixing rem and vw gives both fluidity and accessibility."
    },
    {
      at: 5,
      title: "Example fluid scale (360px to 1280px)",
      head: ["Step", "Min", "Max", "clamp()"],
      rows: [
        ["Body", "16px", "20px", "clamp(1rem, 0.902rem + 0.435vw, 1.25rem)"],
        ["h3", "20px", "28px", "clamp(1.25rem, 1.054rem + 0.87vw, 1.75rem)"],
        ["h1", "28px", "48px", "clamp(1.75rem, 1.261rem + 2.174vw, 3rem)"]
      ],
      note: "Large headings have steep slopes; check them at 200% zoom especially."
    }
  ],
  more: {
    3: {
      how: "Calculate the clamp() for any two points:",
      lang: "js",
      code: "function fluid(minPx, maxPx, minVw = 360, maxVw = 1280) {\n  const slope = (maxPx - minPx) / (maxVw - minVw);\n  const intercept = minPx - slope * minVw;\n  const r = (px) => +(px / 16).toFixed(3);\n  return 'clamp(' + r(minPx) + 'rem, ' + r(intercept) + 'rem + ' + +(slope * 100).toFixed(3) + 'vw, ' + r(maxPx) + 'rem)';\n}\nconsole.log(fluid(16, 20));\nconsole.log(fluid(28, 48));",
      out: "clamp(1rem, 0.902rem + 0.435vw, 1.25rem)\nclamp(1.75rem, 1.261rem + 2.174vw, 3rem)",
      see: "Two points give you a straight line between them; clamp stops it at the ends."
    }
  },
  staff: [
    "Once you're comfortable with the maths, generate the whole type and spacing scale as design tokens (Utopia-style), so designers and developers share the same fluid values.",
    "Keep the vw share modest for large headings; a narrower range of growth keeps zoom behaviour healthy.",
    "Consider container query units (cqi) for components whose text should follow their own width, such as cards.",
    "Add an accessibility check to QA: 200% zoom and 400% reflow at 1280px wide for key pages."
  ],
  deeper: {
    titles: [
      "Fluid type and space scales as tokens",
      "Keeping heading slopes zoom-friendly",
      "Container-relative type with cqi",
      "Zoom and reflow checks in QA"
    ],
    next: ["mobile-first-media-queries", "container-queries-product-card", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Build one fluid size",
    after: 4,
    points: [
      ["Points", "18px at 360px, 22px at 1280px."],
      ["Maths", "slope 0.435vw, intercept 1.027rem."],
      ["Test", "200% zoom doubles it."]
    ]
  },
  senior: {
    layers: {
      title: "Fluid type problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Text does not grow when zooming", "Preferred value is pure vw", "Add a rem intercept"],
        ["Larger default font ignored", "Limits or sizes in px", "Use rem for limits and intercept"],
        ["Headings huge on wide screens", "No max limit", "clamp with a rem max"],
        ["Headings tiny on phones", "No min limit", "clamp with a rem min"],
        ["Inconsistent sizes across pages", "Ad hoc clamps", "Shared fluid scale tokens"]
      ],
      note: "Always test 200% zoom after changing type."
    },
    groups: [
      [
        "Formula",
        [
          ["Slope", "(maxSize − minSize) / (maxWidth − minWidth), ×100 for vw."],
          ["Intercept", "minSize − slope × minWidth, ÷16 for rem."]
        ]
      ]
    ],
    measure: [
      "Manual zoom tests and automated accessibility checks."
    ],
    code: {
      lang: "js",
      src: "const vwSize = (viewport) => viewport * 0.04;\nconsole.log('4vw at 1280px:', vwSize(1280) + 'px', '| at 200% zoom (640 CSS px):', vwSize(640) + 'px');",
      see: "`4vw at 1280px: 51.2px | at 200% zoom (640 CSS px): 25.6px`. In CSS pixels it halves, so on screen it stays about the same size: zoom has no effect."
    },
    add: "A strong answer explains clamp, calculates slope and intercept, mixes rem and vw, keeps limits in rem, explains why pure vw breaks zoom, and tests at 200%."
  },
  sources: [
    ["MDN: clamp()", "https://developer.mozilla.org/en-US/docs/Web/CSS/clamp"],
    ["W3C: Understanding WCAG 1.4.4 Resize Text", "https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html"],
    ["Utopia: Fluid type scale calculator", "https://utopia.fyi/type/calculator/"]
  ],
  code: `:root {
  /* Fluid type scale from 360px to 1280px viewport widths */
  --step-0: clamp(1rem, 0.902rem + 0.435vw, 1.25rem);     /* body 16 -> 20px */
  --step-1: clamp(1.25rem, 1.054rem + 0.87vw, 1.75rem);   /* h3 20 -> 28px */
  --step-3: clamp(1.75rem, 1.261rem + 2.174vw, 3rem);     /* h1 28 -> 48px */
}

body { font-size: var(--step-0); line-height: 1.5; }
h3   { font-size: var(--step-1); line-height: 1.3; }
h1   { font-size: var(--step-3); line-height: 1.1; }

/* Keep line length readable as text grows */
.prose { max-width: 65ch; margin-inline: auto; }

/* Avoid: pure viewport units ignore zoom and font settings */
/* h1 { font-size: 5vw; } */`,
  walk: [
    "Each step is a clamp with rem limits and a preferred value mixing rem and vw.",
    "Body text grows from 16px to 20px between 360px and 1280px screens; headings grow more steeply.",
    "Because part of each value is rem, zooming and larger default fonts still enlarge the text.",
    "`max-width: 65ch` keeps lines readable as the text gets bigger.",
    "The commented `5vw` example is the pattern to avoid."
  ],
  blocks: {
    main: ["css", "A fluid, zoom-safe type scale with clamp()"],
    intro: "Generate clamp values from two points:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "clamp() calculator",
        src: "function fluid(minPx, maxPx, minVw = 360, maxVw = 1280) {\n  const slope = (maxPx - minPx) / (maxVw - minVw);   // px growth per px of width\n  const intercept = minPx - slope * minVw;           // fixed part, in px\n  const r = (px) => +(px / 16).toFixed(3);           // px -> rem\n  return 'clamp(' + r(minPx) + 'rem, ' + r(intercept) + 'rem + ' + +(slope * 100).toFixed(3) + 'vw, ' + r(maxPx) + 'rem)';\n}\nconsole.log(fluid(16, 20));\nconsole.log(fluid(28, 48));",
        out: "clamp(1rem, 0.902rem + 0.435vw, 1.25rem)\nclamp(1.75rem, 1.261rem + 2.174vw, 3rem)",
        notes: [
          "Tools such as Utopia do the same calculation for a whole scale."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "vw", label: "Viewport width (px)", min: 320, max: 1600, value: 800 },
      { id: "zoom", label: "Browser zoom (%)", min: 100, max: 200, value: 100 }
    ],
    run: v => {
      const cssWidth = v.vw / (v.zoom / 100);
      const fluidPx = Math.min(20, Math.max(16, 14.43 + 0.004348 * cssWidth));
      const onScreenFluid = (fluidPx * v.zoom / 100).toFixed(1);
      const pure = (cssWidth * 0.02 * v.zoom / 100).toFixed(1);
      return `rem + vw clamp: <b style='color:#4ade80'>${onScreenFluid}px on screen</b> · pure 2vw: <b style='color:#facc15'>${pure}px on screen</b> (does not grow with zoom).`;
    }
  },
  exercises: [
    [
      "Calculate",
      "Make a size that is 14px at 320px wide and 18px at 1200px wide. What are the slope and intercept?",
      "slope = 4 / 880.",
      "Slope 0.004545 (0.455vw); intercept 14 − 0.004545 × 320 = 12.55px = 0.784rem → clamp(0.875rem, 0.784rem + 0.455vw, 1.125rem)."
    ],
    [
      "Why does zoom not help?",
      "A heading uses `font-size: 6vw`. Users report zooming does nothing to it. Explain.",
      "What happens to the viewport in CSS pixels when zooming?",
      "Zoom shrinks the viewport's width in CSS pixels, so 6vw produces fewer CSS pixels; the on-screen size stays about the same. Add a rem part: clamp(2rem, 1.2rem + 3vw, 4rem)."
    ],
    [
      "px or rem limits?",
      "Why write clamp(1rem, ..., 1.5rem) instead of clamp(16px, ..., 24px)?",
      "User font settings.",
      "rem limits follow the user's default font size; px limits ignore it."
    ]
  ],
  myths: [
    ["vw-only font sizes are fine because zoom scales everything.", "Viewport units do not grow with zoom in practice and can fail WCAG 1.4.4."],
    ["clamp() replaces all media queries.", "It handles smooth scaling; layout changes still need queries."],
    ["Fluid type means no maximum size.", "Always set a max to keep headings readable."],
    ["px and rem behave the same.", "rem follows user font settings; px does not."],
    ["The preferred value must be pure vw.", "Mixing rem and vw is the accessible approach."]
  ],
  mistakes: [
    "Pure vw font sizes.",
    "px limits in clamp.",
    "Very steep slopes for big headings.",
    "No max-width on long text.",
    "Not testing 200% zoom."
  ],
  say: "clamp(min, preferred, max) lets text grow smoothly with the screen while staying between limits. I pick two points, say 16px at 360px and 20px at 1280px, calculate the slope as the size difference over the width difference, about 0.435vw, and the intercept as the min size minus slope times min width, about 0.902rem, giving clamp(1rem, 0.902rem + 0.435vw, 1.25rem). The important part is accessibility: pure vw like 4vw does not grow when users zoom, because zoom shrinks the viewport in CSS pixels, and it ignores the user's default font size, which can fail WCAG 1.4.4. Mixing a rem intercept with the vw slope and keeping limits in rem keeps text fluid and zoom-safe. I generate a whole fluid scale as tokens and test at 200% zoom.",
  follow: [
    "Close with: rem for the user, vw for the screen, clamp for the limits.",
    ["What is WCAG 1.4.10 Reflow?", "Content must work at 320 CSS px width (400% zoom at 1280px) without two-dimensional scrolling."],
    ["Can clamp be used for spacing?", "Yes, fluid spacing scales work the same way."],
    ["What about line-height?", "Use unitless line-height so it scales with the font size."],
    ["Why use ch for max-width?", "ch is based on character width, so 65ch gives a readable line length at any font size."]
  ],
  check: [
    ["What do clamp's three arguments mean?", "Minimum, preferred value, maximum."],
    ["Why add a rem part to the preferred value?", "So text grows with zoom and the user's font size setting."]
  ],
  quiz: [
    ["Slope formula?", "(maxSize − minSize) / (maxWidth − minWidth)."],
    ["How do you convert a slope to vw?", "Multiply by 100."],
    ["Which WCAG criterion is about resizing text to 200%?", "1.4.4 Resize Text."],
    ["What unit should clamp limits use?", "rem."]
  ],
  keys: [
    "clamp(min, preferred, max) for fluid type.",
    "Preferred = rem intercept + vw slope.",
    "Limits in rem; never pure vw.",
    "Test 200% zoom and larger default fonts."
  ],
  moreKeys: [
    "Use a shared fluid scale.",
    "Keep line length around 65ch."
  ],
  rule: "Let the screen stretch it, let the user resize it, and clamp the ends.",
  portal: {
    good: [
      "clamp(min, rem + vw, max): slope = Δsize/Δwidth (×100 = vw), intercept = minSize − slope × minWidth (÷16 = rem).",
      "Pure vw ignores zoom and font settings (WCAG 1.4.4); rem limits and a rem intercept keep it accessible."
    ],
    code: {
      lang: "css",
      tags: ["css", "typography", "clamp"],
      src: "body { font-size: clamp(1rem, 0.902rem + 0.435vw, 1.25rem); }"
    }
  }
});
