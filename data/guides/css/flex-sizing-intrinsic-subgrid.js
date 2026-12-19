registerGuide("flex-sizing-intrinsic-subgrid", {
  id: "flex-sizing-intrinsic-subgrid",
  track: "css",
  order: 13,
  level: "Hard",
  title: "How Flexbox resolves sizes, intrinsic sizing, and subgrid",
  concepts: ["css", "flexbox", "flex-basis", "intrinsic sizing", "subgrid", "layout algorithms"],
  goal: "You will be able to explain step by step how Flexbox decides each item's final width (starting size, free space, growing or shrinking, then min and max limits), what `flex: 1`, `flex: auto` and `flex: none` really mean, what intrinsic sizes such as `min-content`, `max-content` and `fit-content` are, and how subgrid lines up the insides of cards across a row.",
  expects: "This is an advanced layout question. Interviewers want the flex algorithm in plain words with numbers, the difference between the common flex shorthands, correct use of intrinsic keywords, and a practical subgrid example such as aligning card titles, prices and buttons.",
  ask: [
    "How does Flexbox calculate the final width of each item?",
    "What is the difference between `flex: 1`, `flex: auto` and `flex: none`?",
    "Why does `flex-shrink` remove more space from bigger items?",
    "What problem does subgrid solve, and how do you use it?"
  ],
  words: [
    ["flex-basis", "An item's starting size before growing or shrinking. `auto` means 'use my width, or my content size if width is auto'."],
    ["Free space", "Container size minus the sum of all items' flex-basis values (and gaps). Positive means room to grow; negative means items must shrink."],
    ["flex-grow", "How many shares of positive free space an item receives. 0 means do not grow."],
    ["flex-shrink", "How much an item gives up when space is short, weighted by its flex-basis, so larger items shrink more."],
    ["flex: 1", "Shorthand for `1 1 0%`: start from zero and share all space equally, so items end up equal widths (if content allows)."],
    ["flex: auto", "Shorthand for `1 1 auto`: start from content size and share the remaining space, so larger content stays larger."],
    ["flex: none", "Shorthand for `0 0 auto`: keep content size, never grow or shrink."],
    ["min-content", "The smallest a box can be without overflowing: as narrow as its longest word or widest image."],
    ["max-content", "The size a box would be with no wrapping at all: all text on one line."],
    ["fit-content", "Like max-content, but never wider than the available space; `fit-content(300px)` also caps it."],
    ["Subgrid", "`grid-template-rows: subgrid` (or columns) lets a grid item use its parent grid's tracks, so content inside different items lines up."],
    ["Clamping", "After growing or shrinking, items are kept within their min-width and max-width; any leftover space is redistributed."]
  ],
  like: [
    "Sharing a pizza after everyone's own slice",
    "Each person brings a plate of a certain size (flex-basis). If there is pizza left over, it is shared out according to how hungry people said they are (flex-grow). If there is not enough room on the table, people with bigger plates give up more room (flex-shrink weighted by size). Nobody's plate can go below what their food needs (min-content) unless they agree to it (min-width: 0).",
    [
      ["flex-basis", "The plate each person starts with."],
      ["flex-grow", "Shares of leftover pizza."],
      ["flex-shrink", "Giving up table space, more for bigger plates."],
      ["min-width: auto", "No plate smaller than the food on it."]
    ]
  ],
  flow: [
    "1. Find each item's flex-basis (starting size)",
    "2. Free space = container − sum of bases − gaps",
    "3. Positive: share it by flex-grow; negative: take it by flex-shrink × basis",
    "4. Clamp each item to its min and max size; redistribute if needed",
    "5. For aligned internals across items, use Grid with subgrid"
  ],
  who: ["basis first", "free space", "grow by ratio", "shrink by weight", "clamp, then subgrid"],
  read: "Flexbox starts each item at its flex-basis, works out the free space, shares positive space by flex-grow ratios or removes negative space by flex-shrink weighted by size, then clamps items to their min and max sizes. `flex: 1` gives equal widths, `flex: auto` keeps content differences, `flex: none` stays fixed. Subgrid lets cards share their parent grid's rows so titles, prices and buttons align.",
  explain: [
    "Flexbox sizes items in a few steps. First, each item gets a starting size, its flex-basis. With `flex-basis: auto`, that is the item's `width` if set, otherwise its content's natural size. Next, the browser adds up all the starting sizes (plus gaps) and compares with the container. If there is space left over, it is positive free space; if the items are too big, it is negative. Positive space is shared out in proportion to `flex-grow`: with grow values 1, 1 and 2, the third item gets half the extra space. Negative space is removed in proportion to `flex-shrink` multiplied by each item's basis, so a 300px item shrinks three times as much as a 100px item with the same shrink value. Finally, each item is clamped by its min and max sizes; remember flex items default to `min-width: auto`, so they will not shrink below their content unless you set `min-width: 0`.",
    "This explains the common shorthands. `flex: 1` means grow 1, shrink 1, basis 0%: every item starts at zero and the whole container is shared equally, so columns come out equal (unless content forces a minimum). `flex: auto` means basis auto: items start at their content size and only the leftover is shared, so an item with more text stays wider. `flex: none` means do not grow or shrink at all, useful for icons and buttons. Intrinsic sizing keywords describe content-based sizes: `min-content` (as narrow as the longest word), `max-content` (no wrapping), and `fit-content` (max-content, but never more than the space available), and they work for widths and grid tracks.",
    "Subgrid solves a different problem: aligning things inside separate items. In a gallery, each card is its own grid item, so a card with a two-line title pushes its price lower than its neighbours, and prices and buttons do not line up across the row. With subgrid, each card spans several rows of the parent grid (`grid-row: span 4`) and declares `grid-template-rows: subgrid`, so its image, title, price and button sit in the parent's shared row tracks. The tallest title in the row sets that row's height for every card. Subgrid is supported in all modern browsers since 2023."
  ],
  steps: [
    [
      "Work out flex-basis",
      "For each item: flex-basis if set; else width if set; else content size. `flex: 1` sets basis to 0%.",
      "Write the numbers down; the rest of the algorithm is arithmetic."
    ],
    [
      "Calculate free space",
      "Free space = container width − sum of bases − gaps. Example: 600px container, bases 100 + 200 + 100 = 400, no gaps, free space = +200px.",
      "If it is negative, items will shrink instead."
    ],
    [
      "Distribute positive space by flex-grow",
      "Grow values 1, 1, 2 share 200px as 50, 50 and 100, giving widths 150, 250 and 200.",
      "flex-grow is a ratio of extra space, not a ratio of final sizes."
    ],
    [
      "Remove negative space by flex-shrink × basis",
      "300px container, bases 300 and 100, shrink 1 each: overflow 100px is shared 3:1, so the items become 225px and 75px.",
      "That is why large items appear to shrink 'more'."
    ],
    [
      "Clamp to min and max",
      "If an item would go below its min-content (min-width: auto) or past max-width, it is clamped and the remaining space is redistributed among the others.",
      "This is the step behind most 'flex: 1 is not equal' surprises; set min-width: 0 where needed."
    ],
    [
      "Align card internals with subgrid",
      "Parent: `display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); grid-template-rows: none;` Card: `display: grid; grid-row: span 4; grid-template-rows: subgrid;`.",
      "Each card's image, title, price and button now share row heights with the other cards in the same row."
    ]
  ],
  detail: {
    gives: "The ability to predict and control flex item sizes, choose the right shorthand, use content-based sizing deliberately, and build galleries where card contents align perfectly.",
    not: "Knowing the algorithm is not a reason to hand-tune everything. Most layouts need only flex: 1, flex: none, gap and min-width: 0."
  },
  tables: [
    {
      at: 1,
      title: "Common flex shorthands",
      head: ["Shorthand", "grow shrink basis", "Behaviour"],
      rows: [
        ["flex: initial (default)", "0 1 auto", "Content size, can shrink, does not grow"],
        ["flex: 1", "1 1 0%", "Share all space equally"],
        ["flex: auto", "1 1 auto", "Content size plus a share of leftover space"],
        ["flex: none", "0 0 auto", "Fixed at content size"],
        ["flex: 0 0 200px", "0 0 200px", "Exactly 200px (within min/max)"]
      ],
      note: "flex: 1 versus flex: auto is the most common interview follow-up."
    },
    {
      at: 5,
      title: "Intrinsic size keywords",
      head: ["Keyword", "Meaning", "Typical use"],
      rows: [
        ["min-content", "Narrowest without overflow (longest word)", "Captions sized to an image, tight table columns"],
        ["max-content", "Width with no wrapping", "Tags, buttons that must not wrap"],
        ["fit-content", "max-content but never beyond available space", "Shrink-wrapped boxes, chat bubbles"],
        ["fit-content(300px)", "As above, capped at 300px", "Grid tracks that fit content up to a limit"]
      ],
      note: "These work for width, height and grid track sizes."
    }
  ],
  more: {
    3: {
      how: "Run the grow and shrink arithmetic:",
      lang: "js",
      code: "function grow(container, bases, grows) {\n  const free = container - bases.reduce((a, b) => a + b, 0);\n  const total = grows.reduce((a, b) => a + b, 0);\n  return bases.map((b, i) => b + (free * grows[i]) / total);\n}\nfunction shrink(container, bases, shrinks) {\n  const overflow = bases.reduce((a, b) => a + b, 0) - container;\n  const weights = bases.map((b, i) => b * shrinks[i]);\n  const total = weights.reduce((a, b) => a + b, 0);\n  return bases.map((b, i) => b - (overflow * weights[i]) / total);\n}\nconsole.log('grow:', grow(600, [100, 200, 100], [1, 1, 2]));\nconsole.log('shrink:', shrink(300, [300, 100], [1, 1]));",
      out: "grow: [ 150, 250, 200 ]\nshrink: [ 225, 75 ]",
      see: "Growth follows the grow ratio of the extra space; shrinking is weighted by each item's basis."
    }
  },
  staff: [
    "Once you're comfortable with the algorithm, encode the common cases in layout primitives (Stack, Cluster, Sidebar, Switcher) so product code rarely writes raw flex values.",
    "Use subgrid in card galleries and forms to align content across items instead of fixed heights or JavaScript measuring.",
    "Prefer intrinsic keywords (fit-content, min-content) over magic numbers so layouts adapt to translated text and user font sizes.",
    "When debugging, use DevTools' flex overlay: it shows each item's basis, how much it grew or shrank, and whether it hit a minimum."
  ],
  deeper: {
    titles: [
      "Layout primitives that hide flex arithmetic",
      "Subgrid for galleries and forms",
      "Intrinsic keywords instead of magic numbers",
      "Reading the DevTools flex overlay"
    ],
    next: ["flex-grid-overflow-debugging", "flexbox-grid-centering", "container-queries-product-card"]
  },
  practice: {
    title: "Predict the widths",
    after: 3,
    points: [
      ["800px, bases 200/200, grow 1/3", "Free 400: widths 300 and 500."],
      ["300px, bases 200/200, shrink 1/1", "Overflow 100: widths 150 and 150."],
      ["flex: 1 on three items in 900px", "300px each (if content allows)."]
    ]
  },
  senior: {
    layers: {
      title: "Flex sizing surprises",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["flex: 1 items are not equal", "Content minimum (min-width: auto) clamps one item", "min-width: 0"],
        ["Longer label gets a wider column with flex: auto", "Basis is content size", "Use flex: 1 for equal columns"],
        ["Big image shrinks far more than text", "Shrink weighted by basis", "flex-shrink: 0 on the image or set its basis"],
        ["Card prices not aligned across a row", "Each card is an independent grid", "Subgrid rows"],
        ["Button text wraps awkwardly", "Allowed to shrink to min-content", "flex: none or width: max-content"]
      ],
      note: "The DevTools flex overlay shows exactly which step produced each width."
    },
    groups: [
      [
        "The algorithm in one line",
        [
          ["Steps", "Basis, free space, grow or shrink, clamp, redistribute."],
          ["Shrink weight", "flex-shrink × flex-basis."]
        ]
      ]
    ],
    measure: [
      "Use DevTools' flex overlay to compare predicted and actual sizes."
    ],
    code: {
      lang: "js",
      src: "const container = 900;\nconst items = 3;\nconsole.log('flex: 1 width:', container / items + 'px');",
      see: "`flex: 1 width: 300px`. With basis 0%, the whole container is shared equally."
    },
    add: "A strong answer walks through basis, free space, grow ratios, basis-weighted shrinking and clamping with numbers, contrasts flex: 1, auto and none, uses min-content, max-content and fit-content correctly, and applies subgrid to align card internals."
  },
  sources: [
    ["MDN: Controlling ratios of flex items along the main axis", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Controlling_ratios_of_flex_items_along_the_main_axis"],
    ["MDN: Subgrid", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid"],
    ["MDN: fit-content", "https://developer.mozilla.org/en-US/docs/Web/CSS/fit-content"]
  ],
  code: `/* Equal columns: start at 0 and share everything */
.equal > * { flex: 1; min-width: 0; }

/* Content-aware: start at content size, share the rest */
.toolbar > .search { flex: auto; }
.toolbar > .icon-button { flex: none; }          /* never grow or shrink */

/* Image that must not shrink in a media object */
.media { display: flex; gap: 12px; }
.media > img { flex: 0 0 96px; }                 /* exactly 96px */
.media > .body { flex: 1; min-width: 0; }

/* Intrinsic sizing */
.tag { width: max-content; }                     /* never wraps */
.bubble { width: fit-content; max-width: 70%; }  /* shrink-wraps the message */
figure { width: min-content; }                   /* caption as wide as the image */

/* Subgrid: align image, title, price and button across a row of cards */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
.card {
  display: grid;
  grid-row: span 4;                /* image, title, price, button */
  grid-template-rows: subgrid;     /* use the gallery's row tracks */
  gap: 8px;
}`,
  walk: [
    "`.equal > *` uses `flex: 1` and `min-width: 0` for truly equal columns.",
    "In the toolbar, the search grows from its content size while icon buttons stay fixed with `flex: none`.",
    "The media object's image is exactly 96px with `flex: 0 0 96px`; the body takes the rest and may shrink.",
    "`max-content`, `fit-content` and `min-content` size tags, chat bubbles and figures from their content.",
    "Each card spans four rows of the gallery and uses `grid-template-rows: subgrid`, so titles, prices and buttons align across each row."
  ],
  blocks: {
    main: ["css", "Flex shorthands, intrinsic sizing and a subgrid gallery"],
    intro: "Do the flex arithmetic yourself:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Growing and shrinking",
        src: "function grow(container, bases, grows) {\n  const free = container - bases.reduce((a, b) => a + b, 0);   // positive free space\n  const total = grows.reduce((a, b) => a + b, 0);\n  return bases.map((b, i) => b + (free * grows[i]) / total);    // shared by grow ratio\n}\nfunction shrink(container, bases, shrinks) {\n  const overflow = bases.reduce((a, b) => a + b, 0) - container;\n  const weights = bases.map((b, i) => b * shrinks[i]);          // weighted by basis\n  const total = weights.reduce((a, b) => a + b, 0);\n  return bases.map((b, i) => b - (overflow * weights[i]) / total);\n}\nconsole.log('grow:', grow(600, [100, 200, 100], [1, 1, 2]));\nconsole.log('shrink:', shrink(300, [300, 100], [1, 1]));",
        out: "grow: [ 150, 250, 200 ]\nshrink: [ 225, 75 ]",
        notes: [
          "Real browsers then clamp each result to min and max sizes and redistribute any difference."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "container", label: "Container width (px)", min: 200, max: 1000, value: 600 },
      { id: "a", label: "Item A basis (px)", min: 50, max: 400, value: 100 },
      { id: "b", label: "Item B basis (px)", min: 50, max: 400, value: 200 },
      { id: "growB", label: "Item B flex-grow (A is 1)", min: 0, max: 4, value: 1 }
    ],
    run: v => {
      const free = v.container - v.a - v.b;
      if (free >= 0) {
        const total = 1 + v.growB;
        const wa = v.a + (total ? free * 1 / total : 0);
        const wb = v.b + (total ? free * v.growB / total : 0);
        return `<b style='color:#4ade80'>Growing:</b> free ${free}px → A ${Math.round(wa)}px, B ${Math.round(wb)}px.`;
      }
      const over = -free;
      const wa = v.a - over * v.a / (v.a + v.b);
      const wb = v.b - over * v.b / (v.a + v.b);
      return `<b style='color:#facc15'>Shrinking:</b> overflow ${over}px removed by basis → A ${Math.round(wa)}px, B ${Math.round(wb)}px.`;
    }
  },
  exercises: [
    [
      "Calculate",
      "A 1000px container has two items with basis 200px and 300px, grow 1 and 3. Final widths?",
      "Free space = 1000 − 500.",
      "Free 500 shared 1:3 → +125 and +375 → 325px and 675px."
    ],
    [
      "flex: 1 or flex: auto?",
      "Three tabs should be equal width regardless of label length. Which shorthand?",
      "Which starts from zero?",
      "flex: 1 (basis 0%), plus min-width: 0 so long labels do not force a minimum."
    ],
    [
      "Align the prices",
      "In a card gallery, titles are one or two lines, so prices sit at different heights. How does subgrid fix it?",
      "Let cards share the parent's rows.",
      "Make each card span the needed rows with grid-row: span N and set grid-template-rows: subgrid; the tallest title sets the row height for all cards."
    ]
  ],
  myths: [
    ["flex-grow sets the ratio of final sizes.", "It sets the ratio of extra space added to each basis."],
    ["flex-shrink: 1 makes all items shrink equally.", "Shrinking is weighted by basis, so bigger items shrink more."],
    ["flex: 1 and flex: auto are the same.", "flex: 1 starts at 0% (equal widths); flex: auto starts at content size."],
    ["flex: 1 always gives equal columns.", "min-width: auto can stop an item shrinking below its content."],
    ["Subgrid is experimental.", "It is supported in all modern browsers since 2023."]
  ],
  mistakes: [
    "Using flex: auto when equal columns were wanted.",
    "Forgetting min-width: 0 on flexible items with long content.",
    "Letting images shrink in media objects (no flex-shrink: 0).",
    "Fixed heights or JavaScript to align card internals instead of subgrid.",
    "Magic pixel widths instead of intrinsic keywords."
  ],
  say: "Flexbox starts each item at its flex-basis, which for auto is its width or content size, then computes free space as the container minus the bases and gaps. Positive space is shared in proportion to flex-grow; negative space is removed in proportion to flex-shrink multiplied by the basis, so bigger items shrink more. Then each item is clamped to its min and max sizes, and flex items default to min-width: auto, so they won't go below their content without min-width: 0. That is why flex: 1, which is 1 1 0%, gives equal columns, flex: auto, 1 1 auto, keeps content differences, and flex: none stays fixed. Intrinsic keywords describe content sizes: min-content is the longest word, max-content is no wrapping, fit-content is max-content capped by the available space. For galleries, subgrid lets each card span rows of the parent grid with grid-template-rows: subgrid, so titles, prices and buttons align across a row.",
  follow: [
    "Close with: basis, free space, grow or shrink, clamp; and subgrid when separate items must line up.",
    ["What does flex-basis: content mean?", "Use the content's size as the basis even if width is set."],
    ["Does gap count in the free space?", "Yes, gaps are subtracted before free space is distributed."],
    ["Can subgrid be used for columns?", "Yes, grid-template-columns: subgrid aligns nested columns with the parent, useful for forms."],
    ["What is the difference between fit-content and width: auto on a block?", "auto fills the container; fit-content shrink-wraps the content up to the container width."]
  ],
  check: [
    ["What does flex: 1 expand to?", "flex-grow 1, flex-shrink 1, flex-basis 0%."],
    ["Why do bigger items shrink more?", "Shrinking is weighted by flex-shrink multiplied by flex-basis."]
  ],
  quiz: [
    ["600px container, bases 100/200/100, grow 1/1/2: widths?", "150, 250 and 200px."],
    ["What does flex: none do?", "Keeps content size: no growing or shrinking."],
    ["What does max-content mean?", "The width with no wrapping at all."],
    ["Which property value makes a card use its parent's row tracks?", "grid-template-rows: subgrid."]
  ],
  keys: [
    "Basis, free space, grow by ratio, shrink by weighted basis, clamp.",
    "flex: 1 equal, flex: auto content-aware, flex: none fixed.",
    "min-content, max-content, fit-content describe content-based sizes.",
    "Subgrid aligns internals across grid items."
  ],
  moreKeys: [
    "min-width: 0 to allow shrinking below content.",
    "Use the DevTools flex overlay to debug."
  ],
  rule: "Start from the basis, share or take the free space, then respect the limits.",
  portal: {
    good: [
      "Flex: basis -> free space -> grow by flex-grow ratio or shrink by flex-shrink × basis -> clamp to min/max (min-width: auto!).",
      "flex: 1 = 1 1 0% (equal), auto = 1 1 auto, none = 0 0 auto; min/max/fit-content; subgrid aligns card internals across a row."
    ],
    code: {
      lang: "css",
      tags: ["css", "flexbox", "subgrid"],
      src: ".card { display: grid; grid-row: span 4; grid-template-rows: subgrid; }"
    }
  }
});
