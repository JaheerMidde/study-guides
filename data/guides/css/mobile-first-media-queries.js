registerGuide("mobile-first-media-queries", {
  id: "mobile-first-media-queries",
  track: "css",
  order: 6,
  level: "Easy",
  title: "Mobile-first media queries and the viewport meta tag",
  concepts: ["css", "responsive design", "media queries", "viewport", "mobile first"],
  goal: "You will be able to explain why every responsive page needs the viewport meta tag, write CSS mobile-first (base styles for small screens, then `min-width` media queries that add layout for bigger screens), choose breakpoints based on content, and use modern tools such as fluid units and feature queries.",
  expects: "Interviewers want to hear what the viewport tag fixes, why mobile-first with min-width queries is simpler than desktop-first, how you pick breakpoints, and awareness of preference queries like reduced motion and dark mode.",
  ask: [
    "What does `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` do, and what happens without it?",
    "What does 'mobile-first' mean in CSS?",
    "Why use min-width queries rather than max-width?",
    "How do you choose breakpoints?"
  ],
  words: [
    ["Responsive design", "One page that adapts its layout to any screen size, instead of separate mobile and desktop sites."],
    ["Viewport", "The visible area of the page in the browser window or phone screen."],
    ["Viewport meta tag", "A tag in the HTML head telling mobile browsers to use the device's real width, instead of pretending to be a 980px-wide desktop screen."],
    ["CSS pixel", "The unit CSS uses. On high-density screens one CSS pixel is several physical pixels, which keeps sizes readable."],
    ["Media query", "A CSS block that applies only when a condition is true, such as `@media (min-width: 768px) { ... }`."],
    ["Breakpoint", "A width at which the layout changes, such as moving from one column to two."],
    ["Mobile-first", "Writing base styles for small screens, then adding enhancements for larger screens with min-width queries."],
    ["min-width query", "Applies when the viewport is at least that wide: 'from here up'."],
    ["Fluid units", "Units that scale with the viewport or container, such as %, vw, fr and clamp(), so layouts adapt between breakpoints."],
    ["Preference media features", "Queries for user settings, such as `prefers-reduced-motion` and `prefers-color-scheme: dark`."],
    ["Pointer and hover queries", "`@media (hover: hover)` and `(pointer: coarse)` detect mouse versus touch, which width alone cannot."],
    ["Content-based breakpoint", "Changing layout where the content starts to look wrong (lines too long, cards too squashed), not at specific device widths."]
  ],
  like: [
    "Packing for a trip: carry-on first",
    "Mobile-first is packing a small carry-on bag with everything essential, then adding a bigger suitcase only if the trip allows. Desktop-first is packing a huge suitcase and then trying to squeeze it into a carry-on, removing things one by one. The viewport tag is telling the airline the real size of your bag, instead of letting them assume it is a giant one.",
    [
      ["Base CSS", "The carry-on: what everyone needs, small screens included."],
      ["min-width queries", "Adding more luggage when there is room."],
      ["Desktop-first with max-width", "Squeezing a big suitcase down, undoing styles."],
      ["Viewport meta tag", "Declaring the real size of the bag."]
    ]
  ],
  flow: [
    "1. Add the viewport meta tag",
    "2. Write base styles for the smallest screens (single column)",
    "3. Add min-width queries where the content needs more room",
    "4. Use fluid units and Grid so layouts adapt between breakpoints",
    "5. Respect preferences: reduced motion, dark mode, hover and pointer"
  ],
  who: ["viewport tag", "small screen first", "min-width up", "content breakpoints", "user preferences"],
  read: "Always include `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`. Write base CSS for small screens, then use `min-width` media queries to add layout as space grows, choosing breakpoints where your content needs them, and respect user preferences like reduced motion.",
  explain: [
    "When smartphones arrived, most websites were designed for desktops. To show them, mobile browsers pretended the screen was about 980px wide and zoomed out, so pages looked tiny. The viewport meta tag, `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`, tells the browser: this page is responsive, use the device's real width. Without it, your media queries never trigger on phones, because the browser reports 980px, and text is unreadably small. Every responsive page needs this one line.",
    "Mobile-first means your default CSS, outside any media query, is for small screens: a single column, full-width buttons, comfortable tap targets. Then you add `@media (min-width: 768px) { ... }` blocks that enhance the layout when there is room: two columns, a sidebar, a horizontal menu. This is simpler than desktop-first, where you write the complex desktop layout and then use `max-width` queries to undo it piece by piece for smaller screens. Mobile-first also means phones download and apply less override CSS, and it forces you to decide what is essential.",
    "Choose breakpoints where your content needs them, not for specific devices, because there are thousands of screen sizes. Resize the browser slowly and add a breakpoint where lines get too long or cards get squashed. Between breakpoints, let fluid tools do the work: percentages, `fr` units, `clamp()` for font sizes, and Grid's `auto-fill` with `minmax()`. Modern CSS also lets components respond to their own container with container queries. Finally, some media queries are about the user, not the screen: `prefers-reduced-motion` to tone down animations, `prefers-color-scheme` for dark mode, and `hover` and `pointer` to tell touch screens from mice."
  ],
  steps: [
    [
      "Add the viewport meta tag",
      "In the HTML head: `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`. Next.js and most frameworks add it for you; check it is there.",
      "Never add `maximum-scale=1` or `user-scalable=no`; blocking zoom harms users with low vision."
    ],
    [
      "Write base styles for small screens",
      "Outside any media query: single column, full-width images (`max-width: 100%`), readable font size (at least 16px for inputs to avoid iOS zoom), tap targets around 44px.",
      "Test at 320–375px wide in DevTools device mode."
    ],
    [
      "Add min-width enhancements",
      "`@media (min-width: 48rem) { .layout { grid-template-columns: 240px 1fr; } }` adds a sidebar from tablet width up. Use em or rem breakpoints so they respect the user's font size.",
      "Each query only adds or changes what is needed for more space."
    ],
    [
      "Pick breakpoints from the content",
      "Slowly widen the browser. Where text lines exceed about 75 characters or cards look stretched, add a breakpoint. Two or three breakpoints are usually enough.",
      "Device-specific breakpoints go out of date as new devices appear."
    ],
    [
      "Let fluid units handle the in-between",
      "Use `grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))` for galleries, `font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem)` for text, and `max-width` with `margin-inline: auto` for readable line lengths.",
      "Fewer breakpoints, smoother layouts."
    ],
    [
      "Respect user preferences and input types",
      "`@media (prefers-reduced-motion: reduce) { * { animation: none; transition: none; } }`, `@media (prefers-color-scheme: dark) { ... }`, and `@media (hover: hover) { .card:hover { ... } }` so hover effects do not stick on touch screens.",
      "These are part of responsive design: adapting to the person, not just the screen."
    ]
  ],
  detail: {
    gives: "Pages that look right and are easy to use on phones, tablets and desktops, with simpler CSS and respect for users' settings.",
    not: "Media queries respond to the viewport, not to where a component is placed. For reusable components that live in narrow and wide containers, container queries are the better tool."
  },
  tables: [
    {
      at: 3,
      title: "Mobile-first versus desktop-first",
      head: ["", "Mobile-first (min-width)", "Desktop-first (max-width)"],
      rows: [
        ["Base styles target", "Small screens", "Large screens"],
        ["Queries do", "Add layout as space grows", "Undo layout as space shrinks"],
        ["Phones parse", "Base styles only", "Desktop styles plus overrides"],
        ["Typical result", "Simpler, fewer overrides", "More overrides, easier to break"]
      ],
      note: "Both work; mobile-first usually leads to cleaner CSS."
    },
    {
      at: 6,
      title: "Useful media features beyond width",
      head: ["Query", "Use"],
      rows: [
        ["`(prefers-reduced-motion: reduce)`", "Remove or soften animations"],
        ["`(prefers-color-scheme: dark)`", "Dark theme"],
        ["`(hover: hover)`", "Only apply hover effects with a real hover device"],
        ["`(pointer: coarse)`", "Larger tap targets on touch"],
        ["`(orientation: landscape)`", "Adjust for landscape phones"]
      ],
      note: "Width does not tell you whether the user has a mouse or a finger."
    }
  ],
  more: {
    3: {
      how: "Model which min-width rules apply at different screen widths (later matching rules override earlier ones):",
      lang: "js",
      code: "const rules = [\n  { minWidth: 0, columns: 1 },\n  { minWidth: 768, columns: 2 },\n  { minWidth: 1200, columns: 3 },\n];\nconst columnsAt = (w) => rules.filter((r) => w >= r.minWidth).at(-1).columns;\nfor (const w of [375, 800, 1440]) console.log(w + 'px ->', columnsAt(w), 'column(s)');",
      out: "375px -> 1 column(s)\n800px -> 2 column(s)\n1440px -> 3 column(s)",
      see: "Each min-width query adds layout from its width upwards; the base rule covers the smallest screens."
    }
  },
  staff: [
    "Once you're comfortable with media queries, define breakpoints as design tokens shared by CSS and JavaScript, and keep them few.",
    "Use container queries for components that appear in different column widths, and media queries for page-level layout.",
    "Test on real devices and in field data: check that tap targets, font sizes and layouts work at common widths, and watch CLS on mobile, where layout shifts are most common.",
    "Treat preference queries as requirements: reduced motion and zoom support are accessibility obligations, not extras."
  ],
  deeper: {
    titles: [
      "Breakpoints as shared design tokens",
      "Container queries for components, media queries for pages",
      "Testing on real devices and field data",
      "Preferences as accessibility requirements"
    ],
    next: ["flexbox-grid-centering", "container-queries", "flex-grid-overflow-debugging"]
  },
  practice: {
    title: "Make a page responsive",
    after: 3,
    points: [
      ["Head", "Viewport meta tag present."],
      ["Base", "Single column, readable at 375px."],
      ["Up", "min-width queries add the sidebar and wider grid."]
    ]
  },
  senior: {
    layers: {
      title: "Responsive problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Phone shows a tiny desktop page", "Missing viewport meta tag", "Add width=device-width, initial-scale=1"],
        ["Media queries never apply on phones", "Same: browser reports about 980px", "Add the viewport tag"],
        ["Lots of overrides, small-screen bugs", "Desktop-first max-width queries", "Rewrite mobile-first with min-width"],
        ["Hover menus stick open on touch", "Hover effects for all devices", "Wrap in @media (hover: hover)"],
        ["Users cannot zoom", "user-scalable=no or maximum-scale=1", "Remove those values"]
      ],
      note: "The viewport tag is the first thing to check on any 'mobile looks wrong' bug."
    },
    groups: [
      [
        "Breakpoint advice",
        [
          ["Content-based", "Add one where the layout starts to break as you resize."],
          ["em/rem units", "Breakpoints in rem respect the user's default font size."]
        ]
      ]
    ],
    measure: [
      "Lighthouse mobile audits for tap targets and font sizes; field CLS on mobile."
    ],
    code: {
      lang: "js",
      src: "const reportedWidth = 980;\nconst breakpoint = 768;\nconsole.log('without viewport tag, mobile layout applies?', reportedWidth < breakpoint);",
      see: "`without viewport tag, mobile layout applies? false`. Without the tag the phone reports about 980px, so mobile styles never kick in."
    },
    add: "A strong answer explains the viewport tag and what breaks without it, writes base styles for small screens with min-width enhancements, chooses content-based breakpoints in rem, relies on fluid units between them, and adapts to preferences and input types."
  },
  sources: [
    ["MDN: Viewport meta tag", "https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag"],
    ["MDN: Using media queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries"],
    ["web.dev: Learn Responsive Design, Media queries", "https://web.dev/learn/design/media-queries"]
  ],
  code: `<!-- In the HTML head: required for responsive pages -->
<meta name="viewport" content="width=device-width, initial-scale=1">

/* Base styles: small screens first (no media query) */
.layout {
  display: grid;
  gap: 16px;
  padding: 16px;
}
.nav-links { display: none; }        /* hidden behind a menu button on phones */
img { max-width: 100%; height: auto; }
input, select, textarea { font-size: 1rem; }  /* 16px avoids iOS zoom on focus */

/* From 48rem (768px at default font size) up: sidebar layout */
@media (min-width: 48rem) {
  .layout { grid-template-columns: 240px 1fr; }
  .nav-links { display: flex; gap: 16px; }
  .menu-button { display: none; }
}

/* From 75rem (1200px) up: wider content area */
@media (min-width: 75rem) {
  .layout { grid-template-columns: 280px 1fr 300px; }
}

/* Only real hover devices get hover effects */
@media (hover: hover) {
  .card:hover { transform: translateY(-2px); }
}

/* Respect reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`,
  walk: [
    "The viewport meta tag makes phones use their real width, so media queries work.",
    "Base styles outside any query are for small screens: a single-column grid, a hidden link list, flexible images, and 16px inputs.",
    "The 48rem query adds a sidebar and shows the links from tablet width up; using rem respects the user's font size.",
    "The 75rem query adds a third column on large screens.",
    "Hover effects only apply on devices that can really hover.",
    "Users who ask for reduced motion get almost no animation. This is one of the few good uses of !important: a deliberate global override."
  ],
  blocks: {
    main: ["css", "Viewport tag, mobile-first base styles, min-width enhancements and preference queries"],
    intro: "See which min-width rules apply at different widths:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Mobile-first rules, from small to large",
        src: "const rules = [\n  { minWidth: 0, columns: 1 },     // base styles\n  { minWidth: 768, columns: 2 },   // @media (min-width: 768px)\n  { minWidth: 1200, columns: 3 },  // @media (min-width: 1200px)\n];\n// all matching rules apply; the last (largest) one wins\nconst columnsAt = (w) => rules.filter((r) => w >= r.minWidth).at(-1).columns;\nfor (const w of [375, 800, 1440]) console.log(w + 'px ->', columnsAt(w), 'column(s)');",
        out: "375px -> 1 column(s)\n800px -> 2 column(s)\n1440px -> 3 column(s)",
        notes: [
          "Desktop-first would start at 3 columns and undo them with max-width queries."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "viewport", label: "Viewport meta tag (0 = missing, 1 = present)", min: 0, max: 1, value: 0 },
      { id: "width", label: "Phone width (CSS px)", min: 320, max: 430, value: 390 }
    ],
    run: v => {
      const reported = v.viewport ? v.width : 980;
      const mobile = reported < 768;
      return v.viewport
        ? `<b style='color:#4ade80'>Browser reports ${reported}px.</b> Mobile styles apply; text is readable.`
        : `<b style='color:#f87171'>Browser pretends ${reported}px.</b> Desktop layout shrunk to fit; media queries for phones never match (mobile = ${mobile}).`;
    }
  },
  exercises: [
    [
      "Why does mobile look tiny?",
      "A responsive site looks like a zoomed-out desktop page on phones, and the mobile media queries never apply. What is missing?",
      "What width does the phone report?",
      "The viewport meta tag. Without it the phone reports about 980px, so min-width/max-width mobile rules do not match."
    ],
    [
      "Rewrite mobile-first",
      "`.grid { grid-template-columns: repeat(3, 1fr); } @media (max-width: 767px) { .grid { grid-template-columns: 1fr; } }` Rewrite it mobile-first.",
      "Base for small, enhance upwards.",
      "`.grid { grid-template-columns: 1fr; } @media (min-width: 768px) { .grid { grid-template-columns: repeat(3, 1fr); } }`."
    ],
    [
      "Sticky hover on touch",
      "On phones, tapping a card leaves its hover style stuck. How do you fix it?",
      "Not every device can hover.",
      "Wrap hover styles in `@media (hover: hover) { ... }`."
    ]
  ],
  myths: [
    ["Media queries work on phones without any extra setup.", "Without the viewport meta tag, phones report about 980px."],
    ["Breakpoints should match popular phones.", "Choose them where your content needs them."],
    ["Mobile-first means designing only for phones.", "It means starting from small screens and enhancing for larger ones."],
    ["Disabling zoom makes the site feel more like an app.", "It harms people who need to zoom; never disable it."],
    ["Width tells you if the user has a touch screen.", "Use hover and pointer media features for input type."]
  ],
  mistakes: [
    "Forgetting the viewport meta tag.",
    "Adding user-scalable=no.",
    "Writing desktop-first and overriding everything for mobile.",
    "Too many device-specific breakpoints.",
    "Hover-only interactions without touch alternatives."
  ],
  say: "Every responsive page needs the viewport meta tag, width=device-width and initial-scale=1; without it mobile browsers pretend to be about 980px wide, zoom out, and never trigger mobile media queries. I write CSS mobile-first: base styles outside any query are for small screens, a single column, flexible images, 16px inputs and good tap targets, and min-width queries add layout as space grows, such as a sidebar from 48rem up. That avoids the override tangle of desktop-first max-width queries. I choose a few breakpoints where the content breaks, in rem so they respect font size, and let fluid tools like fr, auto-fill with minmax and clamp() handle the in-between, with container queries for reusable components. I also respond to the user: prefers-reduced-motion, prefers-color-scheme, and hover and pointer queries so hover effects do not stick on touch screens, and I never disable zoom.",
  follow: [
    "Close with: viewport tag first, small screens by default, enhance upwards, respect preferences.",
    ["Why use rem in breakpoints?", "They scale with the user's default font size, so layouts adapt when people enlarge text."],
    ["What does initial-scale=1 do?", "Sets the starting zoom level to 100% so the page is not zoomed in or out on load."],
    ["When would you use max-width queries?", "For styles that only make sense on small screens, sparingly, or ranges with both min and max."],
    ["What is the new range syntax?", "`@media (width >= 768px)` is a modern, readable alternative to min-width."]
  ],
  check: [
    ["What happens on phones without the viewport meta tag?", "The browser uses a wide virtual viewport (about 980px) and zooms out; mobile media queries do not match."],
    ["What does mobile-first mean in CSS?", "Base styles for small screens, with min-width queries adding layout for larger screens."]
  ],
  quiz: [
    ["Which query type suits mobile-first?", "min-width."],
    ["How should breakpoints be chosen?", "Where the content starts to look wrong, not by device."],
    ["Which media feature detects a real hover device?", "(hover: hover)."],
    ["Why should inputs be at least 16px on iOS?", "Smaller inputs make Safari zoom in on focus."]
  ],
  keys: [
    "Always include the viewport meta tag; never disable zoom.",
    "Base styles for small screens, min-width queries to enhance.",
    "Content-based breakpoints in rem, fluid units in between.",
    "Respect reduced motion, colour scheme, hover and pointer."
  ],
  moreKeys: [
    "Container queries for reusable components.",
    "Test at 320 to 375px and on real devices."
  ],
  rule: "Tell the browser the real width, start small, and grow with min-width.",
  portal: {
    good: [
      "viewport meta width=device-width, initial-scale=1 (else phones fake ~980px and queries never match); never disable zoom.",
      "Mobile-first: base styles for small screens, min-width queries add layout; content-based rem breakpoints; prefers-reduced-motion, hover/pointer queries."
    ],
    code: {
      lang: "css",
      tags: ["css", "responsive", "media queries"],
      src: ".grid { grid-template-columns: 1fr; }\n@media (min-width: 48rem) { .grid { grid-template-columns: repeat(3, 1fr); } }"
    }
  }
});
