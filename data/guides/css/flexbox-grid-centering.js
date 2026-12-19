registerGuide("flexbox-grid-centering", {
  id: "flexbox-grid-centering",
  track: "css",
  order: 5,
  level: "Easy",
  title: "Flexbox vs Grid, and how to center anything",
  concepts: ["css", "flexbox", "grid", "layout", "centering"],
  goal: "You will be able to explain the difference between Flexbox (one direction at a time) and Grid (rows and columns together), choose the right one for a layout, and center any element horizontally, vertically or both with a few lines of CSS.",
  expects: "This is a very common beginner question. The interviewer wants a clear rule for choosing between Flexbox and Grid with real examples (a navbar versus a page layout or card gallery) and confident, modern centering techniques rather than old hacks.",
  ask: [
    "What is the main difference between Flexbox and Grid?",
    "Which would you use for a navigation bar, and which for a product gallery?",
    "How do you center a box both horizontally and vertically?",
    "What do justify-content and align-items do?"
  ],
  words: [
    ["Flexbox", "A layout mode (`display: flex`) that arranges children in one direction, a row or a column, and distributes space between them."],
    ["Grid", "A layout mode (`display: grid`) that arranges children in rows and columns at the same time."],
    ["Main axis", "In Flexbox, the direction items flow: left to right for `flex-direction: row`, top to bottom for `column`."],
    ["Cross axis", "The direction at right angles to the main axis."],
    ["justify-content", "Aligns items along the main axis (Flexbox) or the inline axis (Grid): start, center, end, space-between."],
    ["align-items", "Aligns items along the cross axis (Flexbox) or the block axis (Grid)."],
    ["place-items", "Grid shorthand for align-items and justify-items together: `place-items: center` centers in both directions."],
    ["gap", "Space between flex or grid items, without adding space at the edges."],
    ["flex: 1", "Lets an item grow to fill the remaining space, sharing it with other flex: 1 items."],
    ["grid-template-columns", "Defines the columns of a grid, for example `repeat(3, 1fr)` for three equal columns."],
    ["fr unit", "A fraction of the free space in a grid. `1fr 2fr` gives the second column twice the space of the first."],
    ["margin: auto", "In a flex or grid item, automatic margins absorb free space, which can center or push items."]
  ],
  like: [
    "A bookshelf versus a chessboard",
    "Flexbox is a single bookshelf: books line up in one row (or one stack), and you decide how to space them along the shelf. Grid is a chessboard: you define rows and columns and place pieces in squares, even across several squares at once.",
    [
      ["Flexbox", "One shelf of books in a line."],
      ["Grid", "A chessboard with rows and columns."],
      ["justify-content", "Spacing books along the shelf."],
      ["place-items: center", "Putting each piece in the middle of its square."]
    ]
  ],
  flow: [
    "1. One direction (a row of buttons, a stack)? Flexbox",
    "2. Rows and columns together (page layout, gallery)? Grid",
    "3. Space items with gap",
    "4. Align with justify-content and align-items (or place-items in Grid)",
    "5. Center anything: display: grid; place-items: center"
  ],
  who: ["flex = one direction", "grid = two directions", "gap", "justify vs align", "place-items center"],
  read: "Use Flexbox when items flow in one direction and their size drives the layout (navbars, toolbars, button groups). Use Grid when you need rows and columns together (page layouts, galleries, forms). To center anything, `display: grid; place-items: center` on the parent is the shortest reliable way.",
  explain: [
    "Both Flexbox and Grid are ways to lay out the children of an element, and both are fully supported in modern browsers. Flexbox works in one direction at a time. You make a container `display: flex`, and its children line up in a row (or a column with `flex-direction: column`). It is great when the content's size should decide the layout: a navbar where the logo sits left and the links sit right, a row of buttons, a card whose footer is pushed to the bottom. You control spacing along the line with `justify-content` and alignment across it with `align-items`.",
    "Grid works in two directions at once. You define columns (and optionally rows) on the container, for example `grid-template-columns: repeat(3, 1fr)` for three equal columns, and children fill the cells. It is great when the layout should decide the content's position: a page with header, sidebar, main area and footer, a gallery where cards line up in neat rows and columns, or a form with labels and inputs aligned. With `repeat(auto-fill, minmax(220px, 1fr))` a gallery becomes responsive without any media queries.",
    "Centering used to be a famous CSS headache, but now it is simple. To center a child in both directions, give the parent `display: grid; place-items: center;` (with a height if it should fill the screen). With Flexbox, `display: flex; justify-content: center; align-items: center;` does the same. To center a block horizontally on the page, `margin-inline: auto` with a `max-width` works. For text, `text-align: center`. Many real layouts mix both: Grid for the page structure, Flexbox inside each card or header."
  ],
  steps: [
    [
      "Pick by direction",
      "Ask: are the items in one line (Flexbox), or do they need to line up in both rows and columns (Grid)?",
      "Navbar, toolbar, tags: Flexbox. Page layout, product gallery, dashboard: Grid."
    ],
    [
      "Build a navbar with Flexbox",
      "`.nav { display: flex; align-items: center; gap: 16px; }` and push the links to the right with `.nav .links { margin-left: auto; }`.",
      "margin-left: auto on a flex item takes all the free space before it."
    ],
    [
      "Build a responsive gallery with Grid",
      "`.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 24px; }`.",
      "Cards are at least 220px wide, as many columns fit as possible, and they stretch to fill the row."
    ],
    [
      "Center anything",
      "`.center { display: grid; place-items: center; min-height: 100vh; }` centers the child horizontally and vertically. Flexbox alternative: `display: flex; justify-content: center; align-items: center;`.",
      "The parent needs a height larger than the child for vertical centering to be visible."
    ],
    [
      "Push a card footer to the bottom",
      "`.card { display: flex; flex-direction: column; } .card .footer { margin-top: auto; }`. Cards of different content lengths now have buttons aligned at the bottom.",
      "In a grid gallery, each card stretches to the row height, so this aligns all card buttons."
    ],
    [
      "Use gap for spacing",
      "Use `gap` on flex and grid containers instead of margins on children. It only adds space between items, never at the edges.",
      "No more `:last-child { margin-right: 0 }` hacks."
    ]
  ],
  detail: {
    gives: "Layouts built quickly and predictably, the right tool for each job, and centering that works the first time.",
    not: "Neither is 'better'. Flexbox and Grid solve different problems and are often used together in the same page."
  },
  tables: [
    {
      at: 1,
      title: "Flexbox or Grid?",
      head: ["Layout", "Choose", "Why"],
      rows: [
        ["Navbar, toolbar, button group", "Flexbox", "One row, content-sized items"],
        ["Tags or chips that wrap", "Flexbox with flex-wrap", "Items flow and wrap naturally"],
        ["Page: header, sidebar, main, footer", "Grid", "Two-dimensional areas"],
        ["Product gallery", "Grid", "Cards line up in rows and columns"],
        ["Card internals (image, text, footer)", "Flexbox column", "Push the footer down with margin-top: auto"],
        ["Form with aligned labels", "Grid", "Columns align across rows"]
      ],
      note: "Rule of thumb: content first is Flexbox; layout first is Grid."
    },
    {
      at: 4,
      title: "Ways to center",
      head: ["Goal", "CSS"],
      rows: [
        ["Both directions (shortest)", "`display: grid; place-items: center;` on the parent"],
        ["Both directions with Flexbox", "`display: flex; justify-content: center; align-items: center;`"],
        ["A block horizontally", "`max-width: 60ch; margin-inline: auto;`"],
        ["Text", "`text-align: center;`"],
        ["One flex or grid item", "`margin: auto;` on the item"]
      ],
      note: "Vertical centering needs the parent to be taller than the child."
    }
  ],
  more: {
    3: {
      how: "How many gallery columns fit with repeat(auto-fill, minmax(220px, 1fr)) and a 24px gap:",
      lang: "js",
      code: "function columns(containerWidth, minCard = 220, gap = 24) {\n  return Math.max(1, Math.floor((containerWidth + gap) / (minCard + gap)));\n}\nfor (const w of [360, 768, 1280]) console.log(w + 'px wide ->', columns(w), 'columns');",
      out: "360px wide -> 1 columns\n768px wide -> 3 columns\n1280px wide -> 5 columns",
      see: "The grid picks the column count by itself, so the gallery is responsive without media queries."
    }
  },
  staff: [
    "Once you're comfortable with both, define page-level layouts with Grid template areas so the structure is readable in CSS and easy to change at breakpoints.",
    "Use subgrid where cards in a row should share aligned internal rows (titles, prices, buttons) across the whole row.",
    "Prefer gap and logical properties (`margin-inline`, `padding-block`) for spacing so layouts work in right-to-left languages.",
    "Remember accessibility: visual reordering with `order` or grid placement does not change keyboard and screen reader order, so keep the DOM order logical."
  ],
  deeper: {
    titles: [
      "Grid template areas for page layouts",
      "Subgrid for aligned card internals",
      "gap and logical properties",
      "Visual order versus DOM order"
    ],
    next: ["box-model", "css-layout", "mobile-first-media-queries"]
  },
  practice: {
    title: "Pick and build",
    after: 1,
    points: [
      ["Header with logo left, menu right", "Flexbox + margin-left: auto."],
      ["Gallery of product cards", "Grid with auto-fill and minmax."],
      ["Loading spinner in the middle of the screen", "Grid place-items: center."]
    ]
  },
  senior: {
    layers: {
      title: "Layout problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Box is not vertically centered", "Parent has no extra height", "Give the parent a height or min-height"],
        ["Gallery cards have uneven widths", "Flexbox with wrapping and content sizes", "Use Grid with repeat(auto-fill, minmax(...))"],
        ["Card buttons not aligned", "Footers follow content length", "Flex column + margin-top: auto on footer"],
        ["Extra space at the end of a row", "Margins on items", "Use gap"],
        ["Keyboard order differs from visual order", "Items reordered with order or placement", "Keep DOM order logical"]
      ],
      note: "Most layout bugs disappear when the right layout mode is chosen."
    },
    groups: [
      [
        "Alignment words",
        [
          ["justify-*", "Main axis (Flexbox) or inline axis (Grid)."],
          ["align-*", "Cross axis (Flexbox) or block axis (Grid)."]
        ]
      ]
    ],
    measure: [
      "Use DevTools' flex and grid overlays to see tracks, gaps and alignment."
    ],
    code: {
      lang: "js",
      src: "const layout = { direction: 'one', contentDrivesSize: true };\nconsole.log(layout.direction === 'one' ? 'Flexbox' : 'Grid');",
      see: "`Flexbox`. One direction with content-sized items; two directions would mean Grid."
    },
    add: "A strong answer explains one-dimensional Flexbox versus two-dimensional Grid with examples, uses gap, aligns with justify and align, builds a responsive gallery with auto-fill and minmax, centers with place-items, and keeps DOM order logical."
  },
  sources: [
    ["MDN: Basic concepts of flexbox", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox"],
    ["MDN: Basic concepts of grid layout", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout"],
    ["web.dev: Learn CSS, Layout", "https://web.dev/learn/css/layout"]
  ],
  code: `/* Flexbox: navbar with logo left, links right */
.nav {
  display: flex;
  align-items: center;   /* vertical alignment in the row */
  gap: 16px;
}
.nav .links {
  margin-left: auto;     /* takes all free space, pushing links right */
  display: flex;
  gap: 12px;
}

/* Grid: responsive product gallery, no media queries */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
}

/* Flexbox inside each card: footer at the bottom */
.card {
  display: flex;
  flex-direction: column;
}
.card .footer {
  margin-top: auto;      /* buttons line up across cards */
}

/* Grid: page layout with named areas */
.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  min-height: 100vh;
}
.page > header { grid-area: header; }
.page > aside  { grid-area: sidebar; }
.page > main   { grid-area: main; }
.page > footer { grid-area: footer; }

/* Center anything */
.center {
  display: grid;
  place-items: center;
  min-height: 100vh;
}`,
  walk: [
    "The navbar is a flex row; `margin-left: auto` on the links pushes them to the right.",
    "The gallery is a grid with `auto-fill` and `minmax(220px, 1fr)`, so the number of columns adapts to the width.",
    "Each card is a flex column, and `margin-top: auto` pushes its footer down so buttons align.",
    "The page uses Grid template areas, which make the two-dimensional layout readable.",
    "`.center` centers its child in both directions with two lines."
  ],
  blocks: {
    main: ["css", "Flexbox navbar, Grid gallery, card footer, page areas and centering"],
    intro: "See how auto-fill decides the number of gallery columns:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Columns from container width",
        src: "function columns(containerWidth, minCard = 220, gap = 24) {\n  // how many (card + gap) slots fit, counting one extra gap at the end\n  return Math.max(1, Math.floor((containerWidth + gap) / (minCard + gap)));\n}\nfor (const w of [360, 768, 1280]) console.log(w + 'px wide ->', columns(w), 'columns');",
        out: "360px wide -> 1 columns\n768px wide -> 3 columns\n1280px wide -> 5 columns",
        notes: [
          "The 1fr part then stretches the columns to fill any leftover space."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "layout", label: "Layout (0 navbar, 1 gallery, 2 page shell, 3 card internals, 4 centered spinner)", min: 0, max: 4, value: 1 }
    ],
    run: v => [
      "<b style='color:#4ade80'>Flexbox:</b> <code>display:flex; align-items:center; gap</code> and <code>margin-left:auto</code> for the links.",
      "<b style='color:#4ade80'>Grid:</b> <code>repeat(auto-fill, minmax(220px, 1fr))</code> with <code>gap</code>.",
      "<b style='color:#4ade80'>Grid:</b> template areas for header, sidebar, main and footer.",
      "<b style='color:#4ade80'>Flexbox column:</b> <code>margin-top:auto</code> on the footer.",
      "<b style='color:#4ade80'>Grid:</b> <code>display:grid; place-items:center</code> on the parent."
    ][v.layout]
  },
  exercises: [
    [
      "Choose the tool",
      "A row of filter chips that should wrap onto new lines. Flexbox or Grid?",
      "One direction, content-sized items.",
      "Flexbox with flex-wrap: wrap and gap."
    ],
    [
      "Why is it not centered vertically?",
      "A parent has `display: flex; align-items: center;` but the child sits at the top. Why?",
      "How tall is the parent?",
      "The parent is only as tall as the child, so there is no space to center in. Give it a height or min-height."
    ],
    [
      "Align the buttons",
      "Product cards in a grid have different description lengths, so their buttons are at different heights. Fix it.",
      "Push the footer down.",
      "Make each card a flex column and give the footer margin-top: auto."
    ]
  ],
  myths: [
    ["Grid replaces Flexbox.", "They solve different problems and work well together."],
    ["Flexbox is only for small components.", "It is ideal for any one-directional layout."],
    ["Vertical centering needs hacks.", "place-items: center or align-items: center handles it."],
    ["You need media queries for a responsive gallery.", "repeat(auto-fill, minmax(...)) adapts automatically."],
    ["Visual reordering changes reading order.", "Keyboard and screen readers follow DOM order."]
  ],
  mistakes: [
    "Using Flexbox with wrapping for strict galleries, giving uneven widths.",
    "Forgetting the parent needs height for vertical centering.",
    "Using margins between items instead of gap.",
    "Absolute positioning and transforms for simple centering.",
    "Reordering visually and breaking keyboard order."
  ],
  say: "Flexbox lays out items in one direction, a row or a column, and is best when content size drives the layout: navbars, toolbars, chips, and the inside of a card where margin-top: auto pushes the footer down. Grid lays out rows and columns together and is best when the layout drives placement: page shells with template areas, product galleries with repeat(auto-fill, minmax(220px, 1fr)) that are responsive without media queries, and forms with aligned columns. In both, gap spaces items without edge margins, justify aligns along the main or inline axis and align along the cross or block axis. To center anything, display: grid with place-items: center on the parent is the shortest, or flex with justify-content and align-items center, remembering the parent needs height for vertical centering. I usually combine both and keep DOM order logical for accessibility.",
  follow: [
    "Close with: content-first is Flexbox, layout-first is Grid, and place-items: center centers anything.",
    ["What is the difference between auto-fill and auto-fit?", "auto-fill keeps empty column tracks; auto-fit collapses them so items stretch to fill the row."],
    ["What does flex: 1 mean?", "flex-grow 1, flex-shrink 1, flex-basis 0: items share free space equally."],
    ["What is subgrid?", "A grid item can use its parent's tracks, so nested content aligns with the outer grid."],
    ["How do you center absolutely positioned elements?", "inset: 0 plus margin: auto with a fixed size, or place them inside a grid parent."]
  ],
  check: [
    ["Flexbox or Grid for a product gallery?", "Grid."],
    ["What centers a child in both directions on a grid parent?", "place-items: center."]
  ],
  quiz: [
    ["What does justify-content control in a flex row?", "Alignment and spacing along the main (horizontal) axis."],
    ["What does margin-left: auto do on a flex item?", "Takes all free space before it, pushing it to the end."],
    ["What creates a responsive gallery without media queries?", "grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))."],
    ["Why use gap instead of margins?", "It only adds space between items, never at the edges."]
  ],
  keys: [
    "Flexbox: one direction, content-driven.",
    "Grid: rows and columns, layout-driven.",
    "gap for spacing; justify and align for alignment.",
    "Center anything with display: grid; place-items: center."
  ],
  moreKeys: [
    "auto-fill + minmax for responsive galleries.",
    "Keep DOM order logical when reordering visually."
  ],
  rule: "One direction, flex; two directions, grid; center with place-items.",
  portal: {
    good: [
      "Flexbox for one-direction, content-sized layouts (navbars, chips, card internals); Grid for rows and columns (page shells, galleries, forms).",
      "Center with display:grid; place-items:center (or flex + justify/align center); gap for spacing; auto-fill + minmax for responsive grids."
    ],
    code: {
      lang: "css",
      tags: ["css", "flexbox", "grid"],
      src: ".center { display: grid; place-items: center; min-height: 100vh; }"
    }
  }
});
