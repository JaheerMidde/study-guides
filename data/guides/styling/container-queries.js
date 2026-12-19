registerGuide("container-queries", {
  id: "container-queries",
  track: "styling",
  level: "Medium",
  title: "Media queries or container queries?",
  concepts: ["styling"],
  goal: "You will be able to build components that adapt to the space they are given.",
  expects: "They want a clear case where media queries fail, and to know that you still use them.",
  ask: [
    "What problem do container queries solve?",
    "When is a media query still right?",
    "What does `container-type` do?"
  ],
  words: [
    ["Viewport", "The visible area of the browser window."],
    ["Breakpoint", "A size at which the layout changes."],
    ["Responsive design", "Layouts that adapt to the space available."],
    ["Containment", "A promise that an element’s insides do not affect certain things outside it."],
    ["Media query", "Styles that depend on the screen or device."],
    ["Container query", "Styles that depend on the size of a parent element."]
  ],
  like: [
    "Folding a map",
    "How much you unfold depends on your table, not on the size of the room.",
    [
      ["A media query", "measures the room."],
      ["A container query", "measures the table."],
      ["`container-type`", "is saying “this is the table”."]
    ]
  ],
  flow: ["Mark the parent as a container", "Write @container rules", "The card adapts wherever it is placed"],
  read: "The first box is the one people forget. Without it, the others do nothing.",
  explain: [
    "A card in a sidebar and the same card in the main column have different space on the same screen. Media queries cannot tell them apart.",
    "Container queries let the component respond to the room it actually has."
  ],
  steps: [
    [
      "Mark the container",
      "Add `container-type: inline-size` to a wrapper.",
      "The browser must know which box to measure."
    ],
    [
      "Write the rule",
      "Use `@container (min-width: …)` around the card’s styles.",
      "It reads like a media query, so it is easy to adopt."
    ],
    [
      "Reuse it anywhere",
      "Place the card in a sidebar or the main column.",
      "It adapts with no extra class for each place."
    ]
  ],
  detail: {
    gives: "Components that look right wherever they are placed.",
    not: "It does not replace media queries for the page, for printing or for personal settings."
  },
  tables: [
    {
      at: 2,
      title: "Which query?",
      head: ["You want to react to", "Use"],
      rows: [
        ["Space inside a parent", "`@container`"],
        ["Screen size", "`@media (min-width: …)`"],
        ["Dark mode or reduced motion", "`@media (prefers-…)`"],
        ["Printing", "`@media print`"],
        ["Browser support for a feature", "`@supports`"]
      ],
      note: "Components mostly need the first row. Pages mostly need the second."
    }
  ],
  more: {
    "2": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const t = document.createElement('div');\nt.innerHTML = '<style>.try-box{container-type:inline-size}.try-card{display:block}@container (min-width:400px){.try-card{display:flex}}</style><div class=\"try-box\"><p class=\"try-card\">Hi</p></div>';\ndocument.body.append(t);\nfor (const width of [300, 500]) {\n  t.querySelector('.try-box').style.width = width + 'px';\n  console.log(width, getComputedStyle(t.querySelector('.try-card')).display);\n}\nt.remove();",
      out: "300 block\n500 flex",
      see: "The window did not change. Only the box did.",
      trade: "Components become portable, but each container adds a wrapper and some containment rules to understand."
    }
  },
  staff: [
    "Containment has side effects. With `inline-size`, the container’s width can no longer come from its content.",
    "Name containers when they nest, so a query cannot match the wrong one.",
    "Container units such as `cqi` scale type and spacing with the component."
  ],
  deeper: {
    titles: ["Side effects", "Name your containers", "Units that scale"],
    next: ["specificity", "custom-element", "vitals"],
    fails: [
      ["No container is set", "The rule never applies", "Add `container-type` to a parent"],
      ["The container collapses", "A box with no width", "Give it a width, or let it fill its parent"],
      ["The wrong container matches", "It breaks only when nested", "Use `container-name`"]
    ]
  },
  practice: {
    title: "How teams adopt them",
    points: [
      [
        "Start with a good default",
        "Write the narrow layout first. Browsers without support then still get a usable page."
      ],
      ["Wrap, then query", "An element cannot query itself, so put the container on a wrapper."],
      ["Let the layout help", "Grid with `auto-fit` and `minmax()` solves many cases with no query at all."]
    ]
  },
  senior: {
    measure: [
      "How many components need special rules for one page.",
      "Layouts checked in a narrow, a medium and a wide parent."
    ],
    add: "They ask who should decide the layout: the page for the overall structure, the component for its own inside."
  },
  sources: [
    [
      "MDN: Container queries",
      "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries"
    ]
  ],
  code: ".slot { container-type: inline-size; }\n\n@container (min-width: 400px) {\n  .card { display: flex; }\n}",
  walk: [
    "`.slot` becomes the container that is measured.",
    "The rule applies when that container is at least 400px wide, whatever the screen size.",
    "`.card` is inside the container. A container cannot style itself from its own query."
  ],
  blocks: {
    main: ["css", "the styles"],
    intro: "The styles come first, then the HTML they need.",
    blocks: [
      "main",
      {
        lang: "html",
        title: "the HTML",
        src: "<aside class=\"slot\">   <!-- narrow parent: stacked -->\n  <article class=\"card\">…</article>\n</aside>\n<main class=\"slot\">    <!-- wide parent: side by side -->\n  <article class=\"card\">…</article>\n</main>",
        notes: [
          "The same card appears twice and needs no special class for either place.",
          "`.slot` is the container, and `.card` inside it is what changes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "w",
        label: "Container width (px)",
        min: 200,
        max: 700,
        step: 10,
        value: 320
      }
    ],
    run: v => `<div style="width:${v.w}px;max-width:100%;border:1px dashed #8ea2ff;padding:8px;display:${v.w >= 400 ? 'flex' : 'block'};gap:12px"><div style="background:#8ea2ff;color:#000;padding:16px">Image</div><div>Card text sits ${v.w >= 400 ? 'beside' : 'below'} the image.</div></div>`
  },
  demos: [],
  exercises: [
    [
      "Pick the query",
      "Media or container query? a) hide the sidebar on phones, b) a card used in the sidebar and the main area, c) print styles.",
      "Who decides: the page or the space around the part?",
      "a) media, b) container, c) media."
    ],
    [
      "Find the bug",
      "`.card { container-type: inline-size; } @container (min-width: 400px) { .card { display: flex; } }` does nothing. Why?",
      "Who is measured, and who is styled?",
      "An element cannot respond to its own container. Put `container-type` on a wrapper around the card."
    ]
  ],
  myths: [
    [
      "They replace media queries.",
      "They answer another question. The page, printing and personal settings still need media queries."
    ],
    [
      "An element can query its own size.",
      "It responds to a container above it. Add a wrapper if there is none."
    ],
    [
      "`container-type` has no side effects.",
      "With `inline-size`, the content no longer affects the container’s width, so some boxes can collapse."
    ]
  ],
  mistakes: ["Forgetting `container-type` on the parent.", "Trying to style the container with its own query."],
  say: "Media queries respond to the viewport, container queries to a parent. I use media queries for page layout and preferences, and container queries for reusable components.",
  follow: [
    "A good example is a product card. It may be in a narrow sidebar and in a wide main area on the same screen, so the screen size says nothing useful. With a container query the card adapts to its own space, and the page does not need special classes. I write the narrow version first as the default, so it still works in older browsers.",
    [
      "What are container units?",
      "`cqi` is one percent of the container’s inline size. It lets text and spacing grow with the component."
    ],
    [
      "What are style queries?",
      "They ask about a value on the container, such as a custom property, instead of its size. Check browser support before relying on them."
    ],
    [
      "Can you use both kinds of query together?",
      "Yes, and most pages should. Media queries place the big areas, and container queries handle what is inside them."
    ]
  ],
  check: [
    ["When are media queries still right?", "Page-level layout and user preferences such as reduced motion."],
    ["Why `inline-size`?", "It lets queries use the width while height still follows content."]
  ],
  quiz: [
    [
      "The query never applies, even in a wide space. What do you check first?",
      "Whether a parent has `container-type`. Without one, there is nothing to measure."
    ],
    [
      "One card sits in two places on the same screen. Why does a media query fail?",
      "Both cards share one screen width, so it cannot tell them apart."
    ]
  ],
  keys: [
    "Page layout: media query. Component: container query.",
    "Set `container-type` on a parent.",
    "Style the children, not the container."
  ],
  moreKeys: [],
  rule: "Let the page place things, and let each component fit the space it gets.",
  portal: {}
});
