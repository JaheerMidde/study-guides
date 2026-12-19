registerGuide("accessibility-basics", {
  id: "accessibility-basics",
  track: "web",
  order: 4,
  level: "Easy",
  title: "Accessibility: pages everyone can use",
  concepts: ["accessibility", "keyboard", "dialog", "aria"],
  goal: "You will be able to build pages usable by everyone — keyboard users, screen-reader users, low-vision readers and people on bright mobile screens — test with just a keyboard, manage dialog focus cleanly, use live regions, and follow the first rule of ARIA. The running example is an accessible delete-confirmation dialog.",
  expects: "Hiring teams look for practical habits over memorised jargon: starting with native HTML, completing flows with keyboard alone, keeping focus visible (`:focus-visible`), managing focus on dialogs (`<dialog>` + `showModal()`), announcing dynamic updates with live regions, and knowing automated tools catch only part of the picture.",
  ask: [
    "Who benefits from web accessibility, and where do you start?",
    "How do you test a page using only a keyboard?",
    "When should you use ARIA — and what is the risk of wrong ARIA?",
    "What should happen to keyboard focus when a modal dialog opens and closes?"
  ],
  words: [
    ["Accessibility (a11y)", "Designing and building apps so people with visual, motor, hearing or cognitive differences can use them independently."],
    ["WCAG 2.2 AA", "The widely adopted international standard for web accessibility (covering contrast, focus, labels, reflow and more)."],
    ["Keyboard navigation", "Moving through and using an app via `Tab`, `Shift+Tab`, `Enter`, `Space`, arrow keys and `Escape`."],
    ["Focus indicator", "The visible outline showing which interactive element currently receives keystrokes (`:focus-visible`)."],
    ["Focus trap", "Keeping `Tab` focus cycling *inside* an open modal dialog so it cannot wander behind the backdrop."],
    ["Focus restoration", "Returning focus back to the exact button that opened a dialog once it closes."],
    ["Accessibility tree", "A simplified tree browsers build from HTML/ARIA containing each element's role, name and state for assistive tools."],
    ["Role / Name / State", "What screen readers announce: e.g. `button` (role), `Delete photo` (name), `expanded` (state)."],
    ["ARIA", "Accessible Rich Internet Applications: attributes adding roles/states *only* when native HTML has no equivalent."],
    ["Live region", "An element with `role=\"status\"` or `aria-live=\"polite\"` that announces dynamic updates (like '3 results') automatically."],
    ["Native `<dialog>`", "Built-in HTML modal element whose `showModal()` gives focus management, backdrop and `Escape` closing for free."],
    ["`prefers-reduced-motion`", "A CSS media query respecting users who experience dizziness or discomfort from animations."],
    ["Colour contrast", "Luminance ratio between text and background: `4.5:1` minimum for normal text (`3:1` for large text / UI graphics)."]
  ],
  like: [
    "Building a public library with ramps, signs and clear lighting",
    "Notice how ramps do not help only wheelchair users — they help parents with pushchairs, travellers with suitcases and delivery couriers too.",
    [
      ["Semantic HTML", "is building proper doors, ramps and labelled rooms into the blueprint instead of taping signs on later."],
      ["Focus outline (`:focus-visible`)", "is a bright highlight showing *where* your hand is when navigating without a mouse."],
      ["ARIA", "is adding a braille plaque *only* when a custom control has no standard shape."],
      ["Live region (`role=\"status\"`)", "is a polite announcement speaker saying '3 results found' or 'Photo deleted'."],
      ["Automated tests", "are checking stair height with a ruler — essential, yet they cannot replace actually walking through the building."]
    ]
  ],
  flow: [
    "Start with native HTML elements",
    "Keep focus visible & logical",
    "Handle dialogs & live regions",
    "Add ARIA only where HTML lacks it",
    "Test keyboard + screen reader + CI"
  ],
  who: ["roles for free", "`:focus-visible`", "`<dialog>` + status", "minimal & accurate", "human + axe"],
  read: "Accessibility is cheapest when designed in from box 1. Retrofitting missing labels, keyboard support and focus management right before launch costs far more.",
  explain: [
    "Accessibility is not an edge case for a tiny audience: it serves blind and low-vision users, people using keyboards after a wrist injury, older readers, anyone reading on a sunlit phone, and everyone who prefers fast keyboard shortcuts.",
    "The **First Rule of ARIA**: if a native HTML element already has the semantics and keyboard behaviour you need (`<button>`, `<a>`, `<label>`, `<dialog>`), **use it** instead of rebuilding it on a `<div>`. Wrong ARIA is worse than none because it lies to users.",
    "Automated checks like axe-core or Lighthouse catch roughly 30–50% of issues (contrast, missing `alt`, empty labels). Always combine them with a quick manual keyboard walkthrough and a real screen-reader test on key flows."
  ],
  steps: [
    [
      "Start with native HTML semantics",
      "Use `<button>`, `<a href>`, `<label for>`, `<nav>`, `<main>`, `<select>` and `<dialog>` before reaching for `<div>` + ARIA.",
      "Native elements already carry the exact role, keyboard keys and browser accessibility tree wiring."
    ],
    [
      "Keep focus unmistakably visible",
      "Style `:focus-visible` with a clear high-contrast ring (`outline: 3px solid ...; outline-offset: 2px;`). Never write `outline: none` without a strong replacement.",
      "Keyboard users literally navigate by sight of that ring — removing it is like hiding the mouse cursor."
    ],
    [
      "Verify full keyboard navigation",
      "Press `Tab` (forward), `Shift+Tab` (backward), `Enter`/`Space` (activate), arrows (radios/menus) and `Escape` (close overlays).",
      "Focus order must follow visual reading order, reach every control, and never get trapped unintentionally."
    ],
    [
      "Manage focus properly in dialogs",
      "When a dialog opens, move focus inside it, trap focus within it (inert background), close on `Escape`, and **return focus** to the trigger button on close.",
      "Using native `<dialog>` with `dialog.showModal()` gives you top-layer rendering, focus trapping, `Escape` closing and focus return out of the box."
    ],
    [
      "Announce dynamic changes with live regions",
      "Render an element with `role=\"status\"` (`aria-live=\"polite\"`) for routine updates ('3 results found', 'Photo deleted') or `role=\"alert\"` (`assertive`) for urgent errors.",
      "Without a live region, screen-reader users get zero feedback when JS updates text elsewhere on the page."
    ],
    [
      "Never use colour alone & meet contrast",
      "Ensure `4.5:1` contrast on body text (`3:1` on large text & interactive borders), and pair error/status colours with text or icons.",
      "About 1 in 12 men have colour-vision deficiency; a red dot alone conveys nothing."
    ],
    [
      "Respect user preferences",
      "Support `prefers-reduced-motion: reduce`, keep text scaling in `rem` so 200% zoom reflows cleanly, and never block pinch-zoom in the viewport meta tag.",
      "Zooming and motion sensitivity are everyday accessibility requirements under WCAG 2.2."
    ],
    [
      "Combine automated checks with human testing",
      "Run axe-core in CI and Playwright tests, **plus** manual keyboard passes and real screen-reader tests (VoiceOver on Mac, NVDA on Windows).",
      "Automation cannot tell if `alt=\"image1\"` is helpful or whether Tab order makes logical sense."
    ]
  ],
  detail: {
    gives: "Accessible pages work seamlessly for screen readers, keyboards, voice control, switch devices, zoom users and mobile readers — and naturally improve SEO and testability.",
    not: "Passing an automated Lighthouse/axe 100 score does not prove an app is actually usable for disabled people.",
    cards: {
      5: {
        rows: [
          ["role=\"status\"", "polite", "Waits for a quiet moment ('Saved', '3 results')."],
          ["role=\"alert\"", "assertive", "Interrupts immediately (critical submit/network error)."],
          ["aria-hidden=\"true\"", "hidden", "Hides decorative icons from screen readers (never focusable items!)."]
        ],
        read: "Mount the empty live region container *before* injecting text into it, or some screen readers miss the first announcement."
      }
    },
    points: {
      3: [
        "Open your page, put your mouse aside, and press `Tab` from the address bar to the bottom.",
        "Ask: can I always see where focus is? Does the order match the visual page? Can I activate everything and close every modal with `Escape`?",
        "Add a `<a href=\"#main\" class=\"skip-link\">Skip to main content</a>` on pages with long navigation headers."
      ]
    }
  },
  tables: [
    {
      at: 4,
      title: "Modal dialog accessibility checklist",
      head: ["Requirement", "Native `<dialog>.showModal()`", "Custom `<div>` modal"],
      rows: [
        ["Moves focus inside on open", "Built-in", "Manual (`useEffect` / `focus()`)"],
        ["Keeps focus trapped / background inert", "Built-in", "Manual focus trap + `inert`"],
        ["Closes on `Escape`", "Built-in (`cancel` event)", "Manual `keydown` listener"],
        ["Returns focus to trigger on close", "Built-in", "Manual ref restore"],
        ["Top-layer (beats `z-index`/`overflow`)", "Built-in", "Manual portal + `z-index`"]
      ],
      note: "Prefer native `<dialog>` whenever possible — it eliminates hundreds of lines of delicate focus-trap code."
    },
    {
      at: 8,
      title: "What automated tools catch vs miss",
      head: ["Automated (axe / Lighthouse)", "Needs human testing"],
      rows: [
        ["Missing `alt`, missing `<label>`", "Is the `alt` text actually *meaningful*?"],
        ["Low colour contrast", "Does the Tab order feel logical and predictable?"],
        ["Empty button/link name", "Do live regions announce clearly without spam?"],
        ["Duplicate IDs / invalid ARIA attributes", "Can a real user finish checkout with VoiceOver/NVDA?"]
      ],
      note: "Think of automated a11y checks as a safety net — necessary in CI, never sufficient alone."
    }
  ],
  more: {
    2: {
      trade: "`:focus-visible` shows focus rings cleanly for keyboard users while avoiding loud outlines on casual mouse clicks — giving both groups a polished experience."
    },
    5: {
      how: "In Chrome DevTools, open Elements → **Accessibility** pane to inspect the exact Role and Name announced for any button or link.",
      see: "If an icon button shows `Name: \"\"`, screen readers just say 'button' with no idea what it does!"
    },
    8: {
      trade: "Involving disabled users in research catches real workflow blockers that no checklist or linter can ever spot."
    }
  },
  staff: [
    "Shift accessibility **left**: bake it into design reviews (contrast, target sizes, focus states), shared design-system components (semantic tags, dialog focus management, live-region helpers) and the PR definition of done. Retrofitting at launch costs multiples more.",
    "Anchor work to a clear named standard like **WCAG 2.2 AA** and understand legal requirements for your product (EAA, ADA, Section 508, Equality Act) so teams share concrete acceptance criteria instead of vague intentions.",
    "Remember: **wrong ARIA is worse than no ARIA**. A `div` stamped with `role=\"combobox\"` or `aria-expanded` promises keyboard interactions that do not exist, confusing assistive technology far more than plain markup.",
    "Automated checks (axe-core, `eslint-plugin-jsx-a11y`) are table stakes, not proof. Pair them with scripted keyboard journeys, regular screen-reader smoke checks and usability testing with disabled users."
  ],
  deeper: {
    titles: [
      "Bake a11y into design & shared components",
      "Target WCAG 2.2 AA explicitly",
      "Wrong ARIA is worse than none",
      "Go beyond automated checklists"
    ],
    next: ["html-basics", "html-forms", "css-basics"]
  },
  practice: {
    title: "How teams keep apps accessible at scale",
    after: 0,
    points: [
      ["Test by accessible role", "Queries like `getByRole('dialog', { name: 'Delete this photo?' })` catch missing names/roles right in unit and E2E tests."],
      ["Keep icon-only buttons labelled", "Make the `IconButton` component *require* an `aria-label` prop in TypeScript so nobody forgets it."],
      ["Target size & spacing", "Ensure clickable controls are comfortable to hit on touchscreens (WCAG 2.2 AA requires at least `24×24 CSS px` target size or spacing)."]
    ]
  },
  senior: {
    layers: {
      title: "High-impact accessibility failures",
      head: ["Failure", "Impact", "Fix"],
      rows: [
        ["`outline: none` globally", "Keyboard users completely lose where they are", "Style `:focus-visible` with high-contrast ring"],
        ["Icon-only `<button>` with no label", "Announced only as 'button'", "Add `aria-label` + `aria-hidden=\"true\"` on SVG"],
        ["Modal forgets focus trap/return", "Tab wanders behind overlay or jumps to top", "Use `<dialog>.showModal()`"],
        ["`aria-hidden=\"true\"` on focusable item", "Invisible to screen reader yet still Tab-stop", "Never hide focusable elements; use `inert`"],
        ["Status toast with no live region", "Blind users miss 'Saved' or errors entirely", "Render text inside pre-mounted `role=\"status\"`"],
        ["Color-only error state", "Invisible to colour-blind users", "Add clear message text + icon"]
      ],
      note: "The best accessibility fixes simultaneously make the app faster and clearer for power keyboard users and mobile shoppers."
    },
    groups: [
      [
        "Five-minute manual PR check",
        [
          ["Tab + Enter + Space + Escape", "Run the changed flow without touching your mouse or trackpad."],
          ["Zoom to 200%", "Confirm text and buttons reflow with no clipping or horizontal scroll."]
        ]
      ]
    ],
    measure: [
      "**axe-core in CI:** zero critical/serious violations on core flows.",
      "**Keyboard smoke check:** all controls reachable, visible `:focus-visible`, dialogs trap & return focus.",
      "**Screen-reader check:** test key flows quarterly with VoiceOver (Safari/Mac) or NVDA (Windows)."
    ],
    code: {
      lang: "css",
      src: ":focus-visible {\n  outline: 3px solid #3346c4;\n  outline-offset: 2px;\n}\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }\n}",
      see: "Clear keyboard focus ring only when navigating by keyboard, plus respectful reduced-motion defaults."
    },
    add: "Senior engineers embed accessibility into design reviews, shared component APIs (required labels, native `<dialog>`), WCAG 2.2 AA acceptance criteria, automated CI checks, manual keyboard/screen-reader passes and research with disabled users."
  },
  sources: [
    ["MDN: Accessibility learning path", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility"],
    ["W3C WAI: First Rule of ARIA Use", "https://www.w3.org/TR/using-aria/#rule1"],
    ["web.dev: Learn Accessibility", "https://web.dev/learn/accessibility"],
    ["MDN: `<dialog>` element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog"]
  ],
  code: `<style>:focus-visible { outline: 3px solid #3346c4; outline-offset: 2px; }</style>

<button id="open">Delete photo</button>
<p id="status" role="status"></p>

<dialog id="confirm" aria-labelledby="title">
  <h2 id="title">Delete this photo?</h2>
  <form method="dialog">
    <button value="cancel">Keep it</button>
    <button value="delete">Delete</button>
  </form>
</dialog>

<script>
  const dialog = document.getElementById('confirm');
  // showModal moves focus in, handles Escape, and returns focus on close
  document.getElementById('open').addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    document.getElementById('status').textContent =
      dialog.returnValue === 'delete' ? 'Photo deleted' : 'Nothing was deleted';
  });
</script>`,
  walk: [
    "`:focus-visible` keeps a crisp visible ring for keyboard users without showing outlines on mouse clicks.",
    "`<p id=\"status\" role=\"status\">` is pre-mounted so screen readers politely announce the result text as soon as it updates.",
    "`<dialog>` linked via `aria-labelledby=\"title\"` gives the modal an accessible name automatically.",
    "`showModal()` handles top-layer rendering, background inertness, focus moving inside, `Escape` closing and restoring focus to `#open`.",
    "Resetting `dialog.returnValue = ''` ensures pressing `Escape` reports `'Nothing was deleted'` instead of reusing a previous click's value."
  ],
  blocks: {
    main: ["html", "native accessible confirm dialog + live region"],
    intro: "Study the complete native `<dialog>` example first, then inspect two tiny patterns used on almost every site: skip link and screen-reader-only text.",
    blocks: [
      "main",
      {
        lang: "html",
        title: "skip link for keyboard users",
        src: "<a class=\"skip-link\" href=\"#main\">Skip to main content</a>\n<header>...</header>\n<main id=\"main\" tabindex=\"-1\">...</main>",
        notes: [
          "Lets keyboard users jump past long repeated navbars on the very first `Tab` press."
        ]
      },
      {
        lang: "css",
        title: "visually hidden text (keeps it for screen readers)",
        src: ".sr-only {\n  position: absolute; width: 1px; height: 1px;\n  overflow: hidden; clip-path: inset(50%); white-space: nowrap;\n}",
        notes: [
          "Unlike `display: none` or `visibility: hidden`, `.sr-only` hides text visually while keeping it readable by assistive technology."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "ui", label: "Scenario", options: ["Modal dialog opens/closes", "Search shows '12 results'", "Form submit error", "Decorative icon inside button", "User enables reduced motion"] }
    ],
    run: v => {
      const m = {
        "Modal dialog opens/closes": "Use <b><code>&lt;dialog&gt;</code> + <code>showModal()</code></b>. Moves focus in, traps it, handles <code>Escape</code> and restores focus to the trigger button on close.",
        "Search shows '12 results'": "Write into a pre-mounted <b><code>role=\"status\"</code></b> (<code>aria-live=\"polite\"</code>) live region so screen readers announce it without interrupting.",
        "Form submit error": "Link field to error via <b><code>aria-describedby</code></b>, set <b><code>aria-invalid=\"true\"</code></b>, move focus to the first error (or summary).",
        "Decorative icon inside button": "Put <b><code>aria-hidden=\"true\"</code></b> on the SVG, and give the button visible text or <b><code>aria-label</code></b>.",
        "User enables reduced motion": "Respect <b><code>@media (prefers-reduced-motion: reduce)</code></b> to dial back transitions and parallax."
      };
      return m[v.ui];
    }
  },
  exercises: [
    [
      "Fix an icon-only button",
      "A close button is `<button><svg viewBox=\"0 0 24 24\">...</svg></button>`. What do screen readers hear, and how do you fix it?",
      "Add a name to the button and hide the decorative vector.",
      "Screen readers hear just 'button'. Fix: `<button type=\"button\" aria-label=\"Close dialog\"><svg aria-hidden=\"true\" ...></svg></button>`."
    ],
    [
      "Spot the `display: none` trap",
      "Someone adds `display: none` to hide helper text meant only for screen readers. Why does that fail?",
      "`display: none` removes elements from the accessibility tree too.",
      "Use a `.sr-only` CSS class instead (1×1 clipped box) so screen readers still announce it."
    ],
    [
      "Fix the dialog Escape bug",
      "In the example above, why do we reset `dialog.returnValue = ''` right before `dialog.showModal()`?",
      "What happens if the user previously clicked Delete, reopens the dialog, and presses Escape?",
      "Pressing Escape does not overwrite `returnValue`, so it would still hold `'delete'` and falsely announce `'Photo deleted'`!"
    ]
  ],
  myths: [
    ["Accessibility only matters for blind users.", "It helps keyboard-only, low-vision, motor-impaired, deaf, neurodivergent, elderly and mobile-in-sunlight users."],
    ["Adding more ARIA always makes a page more accessible.", "Wrong ARIA is worse than none — native HTML beats custom ARIA every time."],
    ["A 100 Lighthouse Accessibility score proves the page is accessible.", "Automated tools miss ~50%+ of real usability issues (meaningful alt, logical focus, announcements)."],
    ["`outline: none` is fine because it looks cleaner.", "It strands keyboard users completely; use `:focus-visible` with a crisp visible outline instead."],
    ["`display: none` hides text visually while leaving it for screen readers.", "`display: none` and `visibility: hidden` remove the element from screen readers too — use `.sr-only`."],
    ["Colour alone (a red border) is enough to signal an error.", "Always pair colour with text or an icon for colour-blind and screen-reader users."]
  ],
  mistakes: [
    "Writing `outline: none` without a `:focus-visible` replacement.",
    "Building custom `<div>` modals instead of native `<dialog>.showModal()`.",
    "Using `aria-hidden=\"true\"` on an element that can receive keyboard focus.",
    "Skipping manual keyboard-only testing before merging a PR."
  ],
  say: "Accessibility starts with native HTML elements, because they bring roles and keyboard behaviour automatically. I test by tabbing through the whole page with no mouse — checking focus stays visible via focus-visible, order makes sense and nothing traps me. For dialogs, native dialog with showModal moves focus in, keeps the background inert, handles Escape and restores focus on close. I announce dynamic updates with live regions, add ARIA only when HTML has no equivalent, and combine automated checks with manual testing.",
  follow: [
    "At a team level, I push accessibility into design reviews, shared components and the definition of done, targeting WCAG 2.2 AA. Retrofitting at the end is far more expensive than baking correct markup and labels into primitives. Wrong ARIA is worse than none, and passing an automated checklist doesn't replace manual keyboard, screen-reader and disabled-user testing.",
    ["What is the First Rule of ARIA?", "Never use ARIA when a native HTML element or attribute already provides the semantics and behaviour you need."],
    ["What should happen to focus when a modal closes?", "Focus must return to the exact element that opened the modal (unless it was removed)."],
    ["Difference between `role=\"status\"` and `role=\"alert\"`?", "`status` is polite (waits for the screen reader to finish speaking); `alert` is assertive (interrupts immediately for urgent errors)."],
    ["How much can automated tools like axe catch?", "Only part of the picture (~30–50% of WCAG issues) — manual keyboard and screen-reader checks are always needed."]
  ],
  check: [
    ["Why is wrong ARIA worse than no ARIA?", "It promises roles and keyboard behaviours that aren't implemented, misleading screen-reader users."],
    ["Name three things `dialog.showModal()` gives you for free.", "Focus moved inside, focus trapped / background inert, `Escape` closes it, and focus returns to trigger on close (plus top-layer rendering)."]
  ],
  quiz: [
    ["Which pseudo-class shows focus rings cleanly for keyboard users without cluttering mouse clicks?", "`:focus-visible`."],
    ["Which attribute announces routine updates like '3 results found'?", "`role=\"status\"` (or `aria-live=\"polite\"`)."],
    ["Does `display: none` leave text readable for screen readers?", "No — use a visually-hidden `.sr-only` class instead."],
    ["Why should you never put `aria-hidden=\"true\"` on a focusable button?", "Keyboard users can still Tab onto it, while screen readers skip announcing it entirely."]
  ],
  keys: [
    "Use native HTML first; add ARIA only when HTML has no equivalent.",
    "Test every flow by keyboard only (`Tab`, `Enter`, `Space`, `Escape`, visible `:focus-visible`).",
    "Dialogs (`<dialog>.showModal()`): move focus in, keep it inside, return it on close.",
    "Announce dynamic changes with live regions (`role=\"status\"` / `role=\"alert\"`)."
  ],
  moreKeys: [
    "Automated checks catch only part of accessibility — always test by hand too.",
    "Target WCAG 2.2 AA early inside design reviews and shared components."
  ],
  rule: "Start with semantic HTML, keep focus visible and honest, and test your UI without a mouse.",
  portal: {
    good: [
      "Tab through the page. You should always see where you are, reach everything and never get stuck.",
      "A clickable `div` has no keyboard support or role. Use a `button`.",
      "When a dialog opens, move focus into it, keep it there, and return it on close. `<dialog>` with `showModal()` handles much of this.",
      "Announce changes such as “3 results” with a live region.",
      "Automated tools find only some problems, so also test by hand."
    ],
    code: {
      lang: "html",
      tags: ["accessibility", "keyboard", "dialog", "aria"],
      src: "<style>:focus-visible { outline: 3px solid #3346c4; outline-offset: 2px; }</style>\n\n<button id=\"open\">Delete photo</button>\n<p id=\"status\" role=\"status\"></p>\n\n<dialog id=\"confirm\" aria-labelledby=\"title\">\n  <h2 id=\"title\">Delete this photo?</h2>\n  <form method=\"dialog\">\n    <button value=\"cancel\">Keep it</button>\n    <button value=\"delete\">Delete</button>\n  </form>\n</dialog>\n\n<script>\n  const dialog = document.getElementById('confirm');\n  // showModal moves focus in, handles Escape, and returns focus on close\n  document.getElementById('open').addEventListener('click', () => {\n    dialog.returnValue = '';\n    dialog.showModal();\n  });\n  dialog.addEventListener('close', () => {\n    document.getElementById('status').textContent =\n      dialog.returnValue === 'delete' ? 'Photo deleted' : 'Nothing was deleted';\n  });\n</script>"
    }
  }
});
