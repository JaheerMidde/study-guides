registerGuide("keyboard-navigation-focus", {
  id: "keyboard-navigation-focus",
  track: "css",
  order: 11,
  level: "Medium",
  title: "Keyboard navigation: skip links, focus order and :focus-visible",
  concepts: ["accessibility", "keyboard", "focus", "skip links", "focus-visible", "css"],
  goal: "You will be able to make a page fully usable with the keyboard: a skip link to jump past navigation, a logical focus order that follows the reading order, focus styles that are always visible for keyboard users (using `:focus-visible`), and no keyboard traps.",
  expects: "Interviewers want to see that you understand who relies on the keyboard (screen reader users, people with motor impairments, power users), why `outline: none` is harmful, how DOM order and tabindex affect focus order, and how `:focus-visible` gives keyboard users clear focus without bothering mouse users.",
  ask: [
    "Why is `*:focus { outline: none; }` a serious accessibility bug?",
    "What is a skip link and how do you build one?",
    "What decides the focus order, and why should you avoid positive tabindex?",
    "What is the difference between :focus and :focus-visible?"
  ],
  words: [
    ["Keyboard navigation", "Using Tab, Shift+Tab, Enter, Space, arrow keys and Escape instead of a mouse."],
    ["Focus", "The element that currently receives keyboard input. Only one element has focus at a time."],
    ["Focus indicator", "The visible outline or style showing which element has focus. Without it, keyboard users are lost."],
    ["Focus order", "The order elements receive focus when pressing Tab. By default it follows the DOM (HTML source) order."],
    ["tabindex=\"0\"", "Makes a non-interactive element focusable in normal order. Needed only for custom widgets."],
    ["tabindex=\"-1\"", "Makes an element focusable by script (element.focus()) but skipped by Tab. Useful for headings you move focus to."],
    ["Positive tabindex", "Values like `tabindex=\"5\"` jump the element ahead in the Tab order. Almost always confusing; avoid."],
    ["Skip link", "A link at the very start of the page, visible when focused, that jumps to the main content, so keyboard users skip repeated navigation."],
    [":focus", "Matches any focused element, whether focused by mouse, touch or keyboard."],
    [":focus-visible", "Matches when the browser decides a focus indicator should be shown, typically keyboard focus. Mouse clicks on buttons usually do not match."],
    ["Keyboard trap", "A place where Tab focus cannot leave, such as a widget that captures keys. A failure of WCAG unless it is an intentional modal with an exit."],
    ["WCAG", "The Web Content Accessibility Guidelines. Relevant criteria include 2.1.1 Keyboard, 2.4.1 Bypass Blocks, 2.4.3 Focus Order and 2.4.7 Focus Visible."]
  ],
  like: [
    "A torch in a dark museum",
    "A keyboard user moves through a page like a visitor in a dark museum with a torch. The torch beam is the focus indicator: remove it and they cannot see where they are. The skip link is a sign at the entrance saying 'main gallery this way', so they do not have to walk past every room. Focus order is the path through the rooms, which should follow the floor plan, not jump around.",
    [
      ["Focus indicator", "The torch beam showing where you are."],
      ["outline: none", "Switching the torch off."],
      ["Skip link", "A shortcut sign straight to the main gallery."],
      ["Positive tabindex", "Signs that send you to random rooms out of order."]
    ]
  ],
  flow: [
    "1. Add a skip link as the first focusable element",
    "2. Keep DOM order equal to visual reading order",
    "3. Use native interactive elements; tabindex 0 only for custom widgets",
    "4. Give every focusable element a clear :focus-visible style",
    "5. Tab through the whole page: no traps, nothing unreachable, focus always visible"
  ],
  who: ["skip link", "DOM order", "no positive tabindex", ":focus-visible", "no traps"],
  read: "Make the page usable with Tab alone: add a skip link to the main content, keep the DOM order the same as the visual order, use native buttons and links, never remove focus outlines without a replacement, style keyboard focus with `:focus-visible`, and test that focus never gets trapped.",
  explain: [
    "Many people never use a mouse: screen reader users, people with tremors or limited movement, people using switch devices, and power users who prefer the keyboard. They press Tab to move from one interactive element to the next and Enter or Space to activate it. For that to work, three things must be true: they can reach everything, they can see where they are, and the order makes sense.",
    "Seeing where you are depends on the focus indicator. Browsers draw an outline around focused elements, but many sites add `outline: none` because designers dislike the ring after mouse clicks. That makes the site unusable for keyboard users. The modern solution is `:focus-visible`: browsers apply it when a focus indicator is helpful, mainly keyboard focus, and not for mouse clicks on buttons. So you can design a strong, on-brand focus style on `:focus-visible` and keep mouse users happy at the same time. The style needs enough contrast, typically a 2px or thicker outline with an offset.",
    "The order and the reach come from the HTML. Tab follows the DOM order, so if CSS moves things visually (with `order`, grid placement or absolute positioning), keyboard focus can jump around the screen confusingly; keep source order matching visual order. Avoid positive `tabindex`, which overrides the natural order. Add a skip link as the first element on the page, hidden until focused, that jumps to `<main id=\"content\">`; otherwise keyboard users must Tab through the whole header on every page. Finally, make sure no widget traps focus: a modal should keep focus inside while open, but Escape and a close button must let users out, and focus should return to the button that opened it."
  ],
  steps: [
    [
      "Test with the keyboard first",
      "Put the mouse away. Press Tab repeatedly from the address bar. Can you see focus at every step? Can you reach every link, button and form field? Can you activate them with Enter or Space?",
      "Five minutes of this finds most keyboard problems."
    ],
    [
      "Add a skip link",
      "First element in `<body>`: `<a class=\"skip-link\" href=\"#content\">Skip to main content</a>`, styled off-screen until `:focus`, and `<main id=\"content\" tabindex=\"-1\">`.",
      "tabindex=\"-1\" on main lets focus land there reliably in all browsers."
    ],
    [
      "Restore and design focus styles",
      "Remove any global `outline: none`. Add `:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }` and adjust for dark backgrounds.",
      "Check the indicator has at least 3:1 contrast with its surroundings."
    ],
    [
      "Keep focus order logical",
      "Make the HTML order match the visual reading order. If CSS reorders a layout at some breakpoint, check the Tab order there too. Remove positive tabindex values.",
      "Users expect focus to move left to right, top to bottom in English layouts."
    ],
    [
      "Use native controls and manage focus in widgets",
      "Use `<button>`, `<a href>`, `<input>`, `<select>`. For custom widgets like tabs or menus, follow the ARIA Authoring Practices: one Tab stop for the widget and arrow keys inside (roving tabindex).",
      "Custom widgets are where most keyboard traps and dead ends come from."
    ],
    [
      "Move focus deliberately after big changes",
      "After route changes in a single-page app, move focus to the new page's heading (with tabindex=\"-1\"). When a modal closes, return focus to the element that opened it.",
      "Otherwise focus is lost to the top of the page or the body."
    ]
  ],
  detail: {
    gives: "A site that keyboard and screen reader users can use quickly and confidently, meeting key WCAG requirements, without hurting the mouse experience.",
    not: "Being reachable by keyboard is not the same as being usable. Focus must also be visible, in a sensible order, and widgets must respond to the keys users expect."
  },
  tables: [
    {
      at: 3,
      title: ":focus versus :focus-visible",
      head: ["Situation", ":focus matches?", ":focus-visible matches?"],
      rows: [
        ["Tabbing to a button", "Yes", "Yes"],
        ["Clicking a button with the mouse", "Yes", "Usually no"],
        ["Clicking into a text input", "Yes", "Yes (users need to see where they type)"],
        ["Focus moved by script after keyboard use", "Yes", "Usually yes"]
      ],
      note: "Style :focus-visible for indicators; avoid removing outlines on :focus."
    },
    {
      at: 4,
      title: "tabindex values",
      head: ["Value", "Effect", "Use"],
      rows: [
        ["None (native control)", "Focusable in DOM order", "Buttons, links, inputs"],
        ["0", "Focusable in DOM order", "Custom interactive widgets"],
        ["-1", "Focusable only by script", "Headings or containers you move focus to"],
        ["Positive (1, 2, ...)", "Jumps ahead of everything", "Avoid"]
      ],
      note: "If you need tabindex on many elements, you are probably not using native elements."
    }
  ],
  more: {
    4: {
      how: "Model Tab order: positive tabindex values go first, then everything with 0 or native focusability in DOM order:",
      lang: "js",
      code: "const elements = [\n  { name: 'logo link', tabindex: 0 },\n  { name: 'search', tabindex: 0 },\n  { name: 'promo banner', tabindex: 3 },\n  { name: 'main heading', tabindex: -1 },\n  { name: 'add to cart', tabindex: 0 },\n];\nconst positive = elements.filter((e) => e.tabindex > 0).sort((a, b) => a.tabindex - b.tabindex);\nconst normal = elements.filter((e) => e.tabindex === 0);\nconsole.log([...positive, ...normal].map((e) => e.name).join(' -> '));",
      out: "promo banner -> logo link -> search -> add to cart",
      see: "The promo banner with tabindex 3 jumps ahead of everything, and the heading with -1 is skipped by Tab."
    }
  },
  staff: [
    "Once you're comfortable with the basics, put focus styles in the design system as tokens and components, so every button, link and input has a consistent, tested indicator.",
    "Add keyboard checks to end-to-end tests (Playwright can press Tab and assert which element is focused) for key journeys like sign-in and checkout.",
    "Handle focus on route changes in single-page apps centrally, for example in the router, so every page announces itself to screen reader users.",
    "Track accessibility as part of the definition of done; keyboard support is far cheaper to build in than to retrofit."
  ],
  deeper: {
    titles: [
      "Focus styles in the design system",
      "Keyboard checks in end-to-end tests",
      "Focus management on route changes",
      "Accessibility in the definition of done"
    ],
    next: ["semantic-html-landmarks", "accessibility-basics", "z-index-stacking-contexts"]
  },
  practice: {
    title: "Tab test in five minutes",
    after: 1,
    points: [
      ["Skip link", "Appears on first Tab and jumps to main."],
      ["Visible focus", "Every stop clearly highlighted."],
      ["Order and exits", "Order follows layout; no traps; Escape closes overlays."]
    ]
  },
  senior: {
    layers: {
      title: "Keyboard problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Cannot see where focus is", "outline: none without replacement", ":focus-visible style"],
        ["Must Tab through the whole header every page", "No skip link", "Skip link to main"],
        ["Focus jumps around the screen", "Visual order differs from DOM order, or positive tabindex", "Match DOM order; remove positive tabindex"],
        ["Custom dropdown unreachable", "Built from divs without tabindex or keys", "Native elements or ARIA patterns"],
        ["Focus lost after closing modal", "No focus return", "Focus the opener on close"]
      ],
      note: "Every row is found by simply pressing Tab through the page."
    },
    groups: [
      [
        "Relevant WCAG criteria",
        [
          ["2.1.1 Keyboard, 2.1.2 No Keyboard Trap", "Everything operable by keyboard, and you can always leave."],
          ["2.4.1, 2.4.3, 2.4.7", "Bypass blocks (skip links), focus order, focus visible."]
        ]
      ]
    ],
    measure: [
      "Keyboard-only completion of key journeys.",
      "Automated axe checks plus manual Tab-through reviews."
    ],
    code: {
      lang: "js",
      src: "const stopsBeforeMain = 23;\nconsole.log('Tab presses saved by a skip link:', stopsBeforeMain - 1);",
      see: "`Tab presses saved by a skip link: 22`. On every page, for every keyboard user."
    },
    add: "A strong answer explains who relies on the keyboard, never removes focus indicators and uses :focus-visible, adds skip links, keeps DOM order logical without positive tabindex, uses native controls or ARIA patterns, manages focus after route changes and modals, and tests by tabbing."
  },
  sources: [
    ["MDN: :focus-visible", "https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible"],
    ["WebAIM: Keyboard Accessibility", "https://webaim.org/techniques/keyboard/"],
    ["W3C: Understanding WCAG 2.4.7 Focus Visible", "https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html"]
  ],
  code: `<!-- First thing in <body> -->
<a class="skip-link" href="#content">Skip to main content</a>
<header>…navigation…</header>
<main id="content" tabindex="-1">
  <h1>Laptops</h1>
  …
</main>

/* Skip link: off-screen until focused */
.skip-link {
  position: absolute;
  left: 8px;
  top: -40px;
  padding: 8px 12px;
  background: #111;
  color: #fff;
  z-index: 1000;
}
.skip-link:focus {
  top: 8px;
}

/* Never do this without a replacement:
   *:focus { outline: none; } */

/* Clear focus for keyboard users, no ring on mouse clicks */
:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
.on-dark :focus-visible {
  outline-color: #fbbf24;     /* keep contrast on dark backgrounds */
}

/* main receives focus from the skip link but should not show a big ring */
main:focus { outline: none; }

// React: return focus when a modal closes
// const openerRef = useRef(null);
// function closeModal() { setOpen(false); openerRef.current?.focus(); }`,
  walk: [
    "The skip link is the first focusable element; it sits off-screen and slides into view when focused.",
    "`<main id=\"content\" tabindex=\"-1\">` is the skip link's target; tabindex=\"-1\" makes focus land there reliably without adding it to the Tab order.",
    "`:focus-visible` gives keyboard users a strong outline with an offset, while mouse clicks on buttons do not show it.",
    "A different outline colour keeps contrast on dark sections.",
    "Removing the outline on `main:focus` is acceptable because main is a landmark target, not an interactive control.",
    "The comment shows returning focus to the opener when a modal closes."
  ],
  blocks: {
    main: ["css", "Skip link, :focus-visible styles and a focusable main"],
    intro: "See how positive tabindex disrupts the natural order:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Tab order with tabindex",
        src: "const elements = [\n  { name: 'logo link', tabindex: 0 },\n  { name: 'search', tabindex: 0 },\n  { name: 'promo banner', tabindex: 3 },\n  { name: 'main heading', tabindex: -1 },\n  { name: 'add to cart', tabindex: 0 },\n];\n// Positive values first (ascending), then 0 in DOM order; -1 is never reached by Tab\nconst positive = elements.filter((e) => e.tabindex > 0).sort((a, b) => a.tabindex - b.tabindex);\nconst normal = elements.filter((e) => e.tabindex === 0);\nconsole.log([...positive, ...normal].map((e) => e.name).join(' -> '));",
        out: "promo banner -> logo link -> search -> add to cart",
        notes: [
          "The promo banner steals the first Tab stop, which is confusing and is why positive tabindex is discouraged."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "outline", label: "Focus style (0 = outline: none, 1 = :focus-visible outline)", min: 0, max: 1, value: 0 },
      { id: "skip", label: "Skip link (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "navLinks", label: "Links in the header", min: 5, max: 40, value: 20 }
    ],
    run: v => {
      const presses = v.skip ? 2 : v.navLinks + 1;
      const visible = v.outline ? 'Focus is clearly visible.' : '<b>Focus is invisible</b>: users cannot tell where they are.';
      const good = v.outline && v.skip;
      return `<span style='color:${good ? '#4ade80' : '#f87171'}'>${presses} Tab presses to reach the main content. ${visible}</span>`;
    }
  },
  exercises: [
    [
      "Restore focus without annoying mouse users",
      "Designers removed outlines because they dislike the ring after clicking buttons. How do you satisfy them and keyboard users?",
      "Which pseudo-class targets keyboard focus?",
      "Remove the global outline: none and style :focus-visible, which browsers apply for keyboard focus but usually not for mouse clicks on buttons."
    ],
    [
      "Focus jumps around",
      "At desktop width, a grid uses `order` to move the sidebar to the left, and Tab now goes right side, then left side. Why, and how do you fix it?",
      "What does Tab follow?",
      "Tab follows DOM order, not visual order. Change the HTML order to match the visual order instead of reordering with CSS."
    ],
    [
      "After navigation, focus is lost",
      "In a single-page app, after clicking a link, keyboard focus stays on the old link or goes to body. What should happen?",
      "Where should the user land?",
      "Move focus to the new page's main heading (with tabindex=\"-1\") so users and screen readers know the page changed."
    ]
  ],
  myths: [
    ["Focus outlines are ugly and optional.", "They are essential for keyboard users; restyle them, never remove them."],
    ["Positive tabindex fixes a bad order.", "It creates a confusing order; fix the DOM order instead."],
    ["Only screen reader users use the keyboard.", "Many people with motor impairments and power users rely on it too."],
    [":focus-visible means no focus for mouse users.", "Inputs still show it on click, because users need to see where they type."],
    ["Skip links are outdated.", "They remain the simplest way to bypass repeated navigation (WCAG 2.4.1)."]
  ],
  mistakes: [
    "Global outline: none.",
    "Positive tabindex values.",
    "Visual reordering that breaks Tab order.",
    "Custom widgets with no keyboard support.",
    "Not returning focus after closing dialogs."
  ],
  say: "Keyboard users, including screen reader users and people with motor impairments, navigate with Tab, Shift+Tab, Enter, Space and arrows, so they must be able to reach everything, see where focus is, and follow a logical order. I never remove outlines globally; I style :focus-visible, which browsers apply for keyboard focus but usually not for mouse clicks on buttons, with a high-contrast outline and offset. I add a skip link as the first element that appears on focus and jumps to main, which has tabindex -1. Tab follows DOM order, so I keep source order matching visual order instead of reordering with CSS, and avoid positive tabindex; tabindex 0 is only for custom widgets and -1 for programmatic focus targets. I use native controls, follow ARIA patterns for custom widgets, avoid keyboard traps, move focus to the heading after route changes and back to the opener after a modal closes, and test by tabbing through key journeys.",
  follow: [
    "Close with: reachable, visible, logical, and always escapable.",
    ["What is a roving tabindex?", "In widgets like tabs or toolbars, only the active item has tabindex 0 and the rest -1; arrow keys move between them."],
    ["How large should a focus indicator be?", "WCAG 2.2's Focus Appearance (AAA) suggests an area at least as large as a 2px perimeter with 3:1 contrast; 2–3px outlines are a good practical default."],
    ["What is :focus-within?", "Matches an element if it or any descendant has focus, useful for highlighting a whole form row or card."],
    ["How do you test focus in Playwright?", "Press Tab with page.keyboard.press('Tab') and assert the focused element with toBeFocused()."]
  ],
  check: [
    ["Why is outline: none harmful?", "It removes the only visual cue keyboard users have for where focus is."],
    ["What does a skip link do?", "Lets keyboard users jump past repeated navigation straight to the main content."]
  ],
  quiz: [
    ["What decides default Tab order?", "DOM (source) order."],
    ["Which tabindex makes an element focusable only by script?", "-1."],
    ["When does :focus-visible usually not match?", "When a button is clicked with a mouse."],
    ["Where should focus go after a modal closes?", "Back to the element that opened it."]
  ],
  keys: [
    "Never remove focus indicators; style :focus-visible.",
    "Skip link first, jumping to main.",
    "DOM order equals visual order; no positive tabindex.",
    "Native controls, no traps, deliberate focus moves after big changes."
  ],
  moreKeys: [
    "Test by tabbing through key journeys.",
    "Check focus indicator contrast."
  ],
  rule: "Reachable, visible, in order, and always a way out.",
  portal: {
    good: [
      "Never outline: none without a replacement; style :focus-visible (keyboard focus) with high contrast; skip link to main (tabindex -1).",
      "Tab follows DOM order: match visual order, avoid positive tabindex, use native controls, no traps, return focus after modals."
    ],
    code: {
      lang: "css",
      tags: ["accessibility", "focus", "keyboard"],
      src: ":focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }\n.skip-link:focus { top: 8px; }"
    }
  }
});
