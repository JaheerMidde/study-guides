registerGuide("container-queries", {
  id: "container-queries",
  track: "styling",
  order: 2,
  level: "Medium",
  title: "Media queries or container queries?",
  concepts: ["styling", "responsive design", "container queries"],
  goal: "You will be able to build components that adapt to the space they are given, and say clearly when a media query is still the right tool.",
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
    ["Container query", "Styles that depend on the size of a parent element."],
    ["container-type", "The property that turns an element into a container that can be measured."],
    ["inline-size", "The size in the direction of the text. In English this is the width."],
    ["container-name", "A name for a container, so a query can ask for exactly that one."],
    ["Container units", "Units such as `cqi`: 1% of the container's inline size."],
    ["Wrapper", "An extra element around a component, here the one that is measured."],
    ["Intrinsic layout", "A layout that adapts by itself, with Grid or Flexbox and no query."]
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
    "A media query asks one question: how big is the screen? That was enough when each part had one fixed place on the page. Today the same card can be in a narrow sidebar and in a wide main column at the same time. The screen is equally wide for both, so a media query cannot tell them apart.",
    "A container query asks a better question: how much room do I have here? You mark a parent as the container, and the styles inside react to the width of that parent. The card then works in every place, including places nobody has thought of yet.",
    "Both are useful. The page decides the large structure, such as whether there is a sidebar, and this depends on the screen. Each component decides its own inside, and this depends on its container. Settings of the user or the device, such as dark mode, reduced motion or printing, always stay in media queries."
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
    ],
    [
      "Keep media queries for the page",
      "Use them for the sidebar, the number of main columns, printing and user settings.",
      "These really depend on the screen or the person, not on a parent."
    ],
    [
      "Name containers that are nested",
      "Write `container: card / inline-size` and `@container card (min-width: 400px)`.",
      "Without a name, the query uses the nearest container, which may be the wrong one."
    ],
    [
      "Check whether you need a query at all",
      "Try `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))` first.",
      "Grid can already change the number of columns by itself."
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
    "Once you're comfortable with the basics, learn what containment changes. With `inline-size`, the container’s width can no longer come from its content.",
    "Name containers when they nest, so a query cannot match the wrong one.",
    "Container units such as `cqi` scale type and spacing with the component."
  ],
  deeper: {
    titles: ["Side effects", "Name your containers", "Units that scale"],
    next: ["container-queries-product-card", "mobile-first-media-queries", "custom-properties-tokens"],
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
    layers: {
      title: "Problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The query never applies", "No parent has `container-type`", "Add it to a wrapper"],
        ["The container has no width", "Its width came from its content", "Give it a width, or let it fill its parent"],
        ["A nested card reacts too early or too late", "The wrong container matches", "Use `container-name`"],
        ["A style on the container itself is ignored", "An element cannot answer its own query", "Style a child, or add a wrapper"]
      ],
      note: "When nothing happens, check the first row before anything else."
    },
    groups: [["Who decides?", [
      ["The page", "Sidebar or not, number of main columns: media query."],
      ["The component", "Image beside or above the text: container query."],
      ["The person", "Motion, contrast, colour scheme: media query."]
    ]]],
    code: {
      lang: "js",
      src: "const screen = 1200;\nconst places = { sidebar: 280, main: 800 };\nfor (const [place, width] of Object.entries(places)) console.log(place + ': media says', screen >= 600 ? 'wide' : 'narrow', '| container says', width >= 400 ? 'wide' : 'narrow');",
      see: "`sidebar: media says wide | container says narrow`. Only the container query gives the right answer for the sidebar."
    },
    add: "They ask who should decide the layout: the page for the overall structure, the component for its own inside."
  },
  sources: [
    [
      "MDN: Container queries",
      "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries"
    ],
    ["MDN: Using media queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using"],
    ["web.dev: Container queries", "https://web.dev/learn/css/container-queries"]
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
    ],
    [
      "You need a container query for every responsive component.",
      "Many adapt by themselves with Grid, Flexbox wrapping or `clamp()`."
    ],
    [
      "A card needs a different class for each place.",
      "That was the old way. With a container query the same class works everywhere."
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
    ["Which unit is 1% of the container's inline size?", "`cqi`."],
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
  moreKeys: ["Name containers when they are nested.", "Try Grid first. You may not need a query."],
  rule: "Let the page place things, and let each component fit the space it gets.",
  portal: {
    good: [
      "A media query measures the screen. A container query measures a parent, so one component works in every place.",
      "Set `container-type: inline-size` on a wrapper, then style its children with `@container`.",
      "Keep media queries for page layout, printing and user preferences."
    ],
    code: { lang: "css", tags: ["styling", "responsive design"], src: ".slot { container-type: inline-size; }\n@container (min-width: 400px) {\n  .card { display: flex; }\n}" }
  }
});
