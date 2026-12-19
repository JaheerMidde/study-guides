registerGuide("container-queries-product-card", {
  id: "container-queries-product-card",
  track: "css",
  order: 9,
  level: "Medium",
  title: "Container queries for a reusable product card",
  concepts: ["css", "container queries", "responsive components", "design systems"],
  goal: "You will be able to explain why a product card that looks right in a wide grid breaks in a narrow sidebar, and fix it with container queries: the card changes its own layout based on the width of the box it sits in, not the width of the screen.",
  expects: "The interviewer wants you to explain the limitation of media queries for components, set up a container with `container-type: inline-size`, write `@container` rules, use container query units, and mention practical gotchas such as the container needing a size from its parent.",
  ask: [
    "Why are media queries a poor fit for a card used in a grid, a sidebar and a carousel?",
    "How do you make an element a query container?",
    "What are container query units such as cqi?",
    "What are the gotchas when adopting container queries?"
  ],
  words: [
    ["Media query", "A CSS condition based on the viewport (the whole screen), such as `@media (min-width: 768px)`."],
    ["Container query", "A CSS condition based on the size of a parent element, written `@container (min-width: 400px) { ... }`."],
    ["Query container", "The ancestor element whose size is measured. You create one with `container-type`."],
    ["container-type: inline-size", "Makes an element a query container for its inline size (its width in left-to-right languages). The most common setting."],
    ["container-name", "Gives a container a name, so a rule can target it specifically: `@container card (min-width: 400px)`."],
    ["container shorthand", "`container: card / inline-size` sets the name and type together."],
    ["Size containment", "Making an element a size container means its width cannot depend on its children, so it must get its width from its parent or layout."],
    ["cqi unit", "1% of the query container's inline size. Like vw, but relative to the container."],
    ["cqw, cqh, cqmin, cqmax", "Other container units: width, height, and the smaller or larger of the two."],
    ["Intrinsic design", "Components that adapt to the space they are given, wherever they are placed."],
    ["Style queries", "`@container style(--variant: compact)`: querying a custom property value of the container, supported in modern Chromium and Safari."],
    ["Fallback", "Base styles that work without container queries, for older browsers."]
  ],
  like: [
    "Furniture that fits the room, not the house",
    "A sofa bought because 'the house is big' might not fit in the small study. Media queries look at the house (the screen). Container queries look at the room the piece is actually in, so a card can be a wide sofa in the living room and a compact armchair in the study.",
    [
      ["Media query", "Choosing furniture by the size of the house."],
      ["Container query", "Choosing by the size of the actual room."],
      ["container-type", "Putting a measuring tape on the room."],
      ["cqi units", "Sizing cushions as a percentage of the room's width."]
    ]
  ],
  flow: [
    "1. Wrap the card in an element with container-type: inline-size",
    "2. Write base card styles for the narrowest space (stacked layout)",
    "3. Add @container rules that switch to a horizontal layout when there is room",
    "4. Scale type and spacing with cqi units where helpful",
    "5. Use the same card in grid, sidebar and carousel with no extra classes"
  ],
  who: ["parent not screen", "container-type", "@container", "cqi units", "one card everywhere"],
  read: "Media queries react to the screen; container queries react to the space a component actually has. Make the card's wrapper a container with `container-type: inline-size`, write narrow-first card styles, and use `@container (min-width: ...)` to change the layout when the container is wider.",
  explain: [
    "Imagine one product card used in three places: a four-column grid on the home page, a narrow 'recently viewed' sidebar, and a wide featured slot. With media queries you can only ask 'how wide is the screen?'. On a big desktop screen, the card in the narrow sidebar gets the 'desktop' styles and looks squashed. Teams then add modifier classes like `.card--sidebar` and `.card--featured`, and every new placement needs another one.",
    "Container queries let the card ask 'how wide is the box I am in?'. You mark the wrapper as a container with `container-type: inline-size` (often with a name, `container: card / inline-size`). Inside, `@container card (min-width: 420px) { ... }` rules apply only when that wrapper is at least 420px wide. Now the card is stacked (image on top) in narrow spaces and side by side in wide ones, automatically, wherever you place it. Container units such as `cqi` (1% of the container's width) let you scale font size or padding with the container too.",
    "There are a few gotchas. An element cannot query itself, only an ancestor, so put `container-type` on a wrapper, not the card's root that you style. Because a size container's width must not depend on its children, it needs a width from its layout: a grid cell or a block-level element works, but a container inside a shrink-to-fit parent (like an inline-block or a flex item with no flexible size) can collapse to zero. And `container-type` also creates a stacking context and contains layout, which can affect z-index and positioned children. Container size queries are supported in all modern browsers since 2023."
  ],
  steps: [
    [
      "Make the wrapper a container",
      "`.card-slot { container: card / inline-size; }` on the element that holds the card (a grid cell, a list item, a sidebar slot).",
      "The card queries this wrapper; it cannot query its own width."
    ],
    [
      "Write narrow-first base styles",
      "Outside any query: image on top, text below, full-width button. This is the layout for the narrowest slot and the fallback for very old browsers.",
      "Same idea as mobile-first, applied to the component."
    ],
    [
      "Add container rules for wider slots",
      "`@container card (min-width: 420px) { .card { display: grid; grid-template-columns: 160px 1fr; } }` puts the image beside the text when the slot is wide enough.",
      "Pick breakpoints where the card's content needs them, not screen sizes."
    ],
    [
      "Scale with container units",
      "`.card__title { font-size: clamp(1rem, 0.8rem + 2cqi, 1.5rem); }` grows the title with the slot width, within limits.",
      "Keep a rem part in clamp so users' font-size settings still work."
    ],
    [
      "Use the card in every placement",
      "Drop the same component into the grid, sidebar and featured slot. Remove `.card--sidebar`-style modifiers that only existed to fake this.",
      "Placement no longer needs to know about the card's internals."
    ],
    [
      "Watch for container gotchas",
      "If the card suddenly collapses, the container has no width from its parent; give it `width: 100%` or a flexible size. If a dropdown inside the card gets clipped or layered wrongly, remember containers create a stacking context.",
      "Use media queries for page-level layout and container queries for components."
    ]
  ],
  detail: {
    gives: "One card component that looks right in any slot, with no placement-specific classes and no screen-size guesswork.",
    not: "Container queries do not replace media queries. Page layout (how many columns the page has) still depends on the viewport."
  },
  tables: [
    {
      at: 1,
      title: "Media queries versus container queries",
      head: ["", "Media query", "Container query"],
      rows: [
        ["Measures", "The viewport (screen)", "A chosen ancestor element"],
        ["Best for", "Page layout", "Reusable components"],
        ["Card in a narrow sidebar on desktop", "Gets desktop styles (wrong)", "Gets narrow styles (right)"],
        ["Setup", "None", "container-type on a wrapper"]
      ],
      note: "Use both: media queries shape the page, container queries shape what sits inside it."
    },
    {
      at: 4,
      title: "Container query units",
      head: ["Unit", "1 unit equals"],
      rows: [
        ["cqi", "1% of the container's inline size (width in English)"],
        ["cqb", "1% of the container's block size"],
        ["cqw / cqh", "1% of the container's width / height"],
        ["cqmin / cqmax", "The smaller / larger of cqi and cqb"]
      ],
      note: "Without a container ancestor, these units fall back to the small viewport units."
    }
  ],
  more: {
    3: {
      how: "Model how the same card picks a layout from its slot width, not the screen width:",
      lang: "js",
      code: "const layoutFor = (slotWidth) => (slotWidth >= 420 ? 'image beside text' : 'image on top');\nconst screen = 1440;\nconst slots = { grid: 330, sidebar: 280, featured: 640 };\nfor (const [name, w] of Object.entries(slots)) {\n  console.log(name + ' (' + w + 'px on a ' + screen + 'px screen):', layoutFor(w));\n}",
      out: "grid (330px on a 1440px screen): image on top\nsidebar (280px on a 1440px screen): image on top\nfeatured (640px on a 1440px screen): image beside text",
      see: "The screen is the same for all three; only the slot width decides the layout."
    }
  },
  staff: [
    "Once you're comfortable with container queries, make components in the design system container-aware by default and document the widths at which they change, so product teams can place them anywhere.",
    "Decide who owns the container: a layout primitive (grid cell, slot component) that sets `container-type`, so components never need to know about it.",
    "Be careful with nested containers and naming; unnamed `@container` rules query the nearest container, which may not be the one you expect.",
    "Remember containment side effects (stacking context, layout containment) when overlays or positioned children live inside a container."
  ],
  deeper: {
    titles: [
      "Container-aware design system components",
      "Layout primitives own the container",
      "Naming containers to avoid surprises",
      "Containment side effects on overlays"
    ],
    next: ["mobile-first-media-queries", "flexbox-grid-centering", "z-index-stacking-contexts"]
  },
  practice: {
    title: "Convert a card",
    after: 3,
    points: [
      ["Wrapper", "container: card / inline-size."],
      ["Base", "Stacked layout."],
      ["Query", "@container card (min-width: 420px) switches to side by side."]
    ]
  },
  senior: {
    layers: {
      title: "Container query problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["@container rule never applies", "container-type on the element itself, not an ancestor", "Put it on a wrapper"],
        ["Card collapses to zero width", "Container in a shrink-to-fit parent", "Give the container a width from its layout"],
        ["Dropdown clipped or behind siblings", "Container creates a stacking context", "Portal or popover for overlays"],
        ["Wrong container queried", "Nearest unnamed container used", "Name containers and target them"],
        ["Placement modifier classes everywhere", "Media queries used for components", "Container queries"]
      ],
      note: "Most issues come from where container-type is placed."
    },
    groups: [
      [
        "Rule of thumb",
        [
          ["Page layout", "Media queries."],
          ["Component layout", "Container queries."]
        ]
      ]
    ],
    measure: [
      "Number of placement-specific modifier classes removed."
    ],
    code: {
      lang: "js",
      src: "const containerWidth = 500;\nconsole.log('1cqi =', containerWidth / 100 + 'px');",
      see: "`1cqi = 5px`. Container units scale with the container, not the screen."
    },
    add: "A strong answer explains why media queries fail for reusable components, sets container-type on a wrapper, writes narrow-first styles with @container rules, uses cqi units, and handles collapse, naming and stacking-context gotchas."
  },
  sources: [
    ["MDN: CSS container queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries"],
    ["MDN: container-type", "https://developer.mozilla.org/en-US/docs/Web/CSS/container-type"],
    ["web.dev: Container queries land in stable browsers", "https://web.dev/blog/cq-stable"]
  ],
  code: `/* The slot that holds a card becomes a named container */
.card-slot {
  container: card / inline-size;
}

/* Base: narrowest layout (image on top) */
.card {
  display: grid;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.card__image { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
.card__title { font-size: clamp(1rem, 0.85rem + 2cqi, 1.5rem); }
.card__button { width: 100%; }

/* When the slot is at least 420px wide: image beside text */
@container card (min-width: 420px) {
  .card {
    grid-template-columns: 160px 1fr;
    align-items: center;
  }
  .card__button { width: auto; }
}

/* Very wide slot (featured): bigger image and more padding */
@container card (min-width: 640px) {
  .card {
    grid-template-columns: 280px 1fr;
    padding: 24px;
  }
}

/* Page layout still uses a grid and media queries */
.products { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.sidebar .card-slot,
.products .card-slot,
.featured .card-slot { /* the same card works in all three */ }`,
  walk: [
    "`.card-slot` is the container, named `card`, measuring its inline size.",
    "Base card styles are the narrow layout: image on top, full-width button.",
    "The title size uses `cqi`, so it grows with the slot width within clamp limits.",
    "At 420px and wider, the card switches to image beside text; at 640px it gets a bigger image and padding.",
    "The page grid still decides how many slots there are; each card adapts to whatever slot it lands in."
  ],
  blocks: {
    main: ["css", "A container-aware product card"],
    intro: "See how slot width, not screen width, picks the layout:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Same screen, three slots",
        src: "const layoutFor = (slotWidth) => (slotWidth >= 420 ? 'image beside text' : 'image on top');\nconst screen = 1440;\nconst slots = { grid: 330, sidebar: 280, featured: 640 };\nfor (const [name, w] of Object.entries(slots)) {\n  console.log(name + ' (' + w + 'px on a ' + screen + 'px screen):', layoutFor(w));\n}",
        out: "grid (330px on a 1440px screen): image on top\nsidebar (280px on a 1440px screen): image on top\nfeatured (640px on a 1440px screen): image beside text",
        notes: [
          "A media query would give all three the same 'desktop' layout."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "slot", label: "Slot width (px)", min: 200, max: 800, value: 300 },
      { id: "screen", label: "Screen width (px)", min: 360, max: 1920, value: 1440 },
      { id: "mode", label: "Using (0 = media query at 768px, 1 = container query at 420px)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const wide = v.mode ? v.slot >= 420 : v.screen >= 768;
      const fits = wide ? v.slot >= 420 : true;
      const layout = wide ? 'image beside text' : 'image on top';
      return `<b style='color:${fits ? '#4ade80' : '#f87171'}'>${layout}</b> in a ${v.slot}px slot${fits ? '' : ' (squashed: the screen is wide but the slot is not)'}.`;
    }
  },
  exercises: [
    [
      "Why does the sidebar card look squashed?",
      "On desktop, a card in a 280px sidebar uses the side-by-side layout from `@media (min-width: 1024px)`. Why, and what is the fix?",
      "What does the media query measure?",
      "It measures the screen, not the sidebar. Make the slot a container and switch layouts with @container based on the slot's width."
    ],
    [
      "The rule never applies",
      "`.card { container-type: inline-size; } @container (min-width: 400px) { .card { display: flex; } }` does nothing. Why?",
      "Can an element query itself?",
      "A container's own styles cannot depend on its size; queries only style descendants. Put container-type on a wrapper and style the card inside."
    ],
    [
      "The card collapsed",
      "After adding container-type to a flex item wrapper, the card shrinks to almost nothing. Why?",
      "Where does a size container get its width?",
      "A size container cannot size itself from its children. Give the wrapper a width from the layout, such as flex: 1 or width: 100%."
    ]
  ],
  myths: [
    ["Container queries replace media queries.", "Media queries still handle page layout; container queries handle components."],
    ["An element can query its own width.", "It can only be queried by its descendants."],
    ["Container queries are too new to use.", "Size container queries are supported in all modern browsers since 2023."],
    ["container-type has no side effects.", "It applies containment and creates a stacking context."],
    ["cqi works without a container.", "It falls back to small viewport units if there is no container ancestor."]
  ],
  mistakes: [
    "Putting container-type on the element you want to restyle.",
    "Containers inside shrink-to-fit parents.",
    "Unnamed containers in nested layouts querying the wrong ancestor.",
    "Keeping placement modifier classes after adopting container queries.",
    "Forgetting overlays inside containers can be clipped or layered oddly."
  ],
  say: "Media queries measure the screen, so a reusable product card gets the same desktop styles in a wide grid and in a narrow sidebar, and teams end up with placement modifiers. Container queries let the card respond to the box it sits in. I make the slot wrapper a container with container: card / inline-size, write narrow-first base styles, and add @container card (min-width: 420px) rules to switch to a side-by-side layout when the slot is wide enough, optionally scaling type with cqi units inside clamp. Gotchas: an element can't query itself, so container-type goes on a wrapper; size containers can't take their width from children, so they need a width from the layout; containers create a stacking context; and nested unnamed containers can surprise you, so I name them. Media queries still handle the page layout; container queries handle components.",
  follow: [
    "Close with: media queries for the page, container queries for the parts.",
    ["What is the difference between inline-size and size?", "inline-size measures width only and is safe for most layouts; size also measures height and needs an explicit height."],
    ["What are style queries?", "@container style(--x: y) applies rules based on a custom property value of the container."],
    ["How do you support old browsers?", "Base styles without container queries act as the fallback; wrap enhancements in @supports if needed."],
    ["Do container queries cause layout loops?", "No; containment prevents the container's size depending on its contents, which is why the rules exist."]
  ],
  check: [
    ["What does a container query measure?", "The size of an ancestor element marked as a container."],
    ["Which property makes an element a width container?", "container-type: inline-size."]
  ],
  quiz: [
    ["What is 1cqi?", "1% of the container's inline size."],
    ["Can a container's own styles depend on its container query?", "No, only its descendants' styles."],
    ["How do you name a container?", "container-name: card (or container: card / inline-size)."],
    ["When should you still use media queries?", "For page-level layout based on the viewport."]
  ],
  keys: [
    "Media queries measure the screen; container queries measure a parent.",
    "container-type: inline-size on a wrapper, @container rules inside.",
    "Narrow-first base styles, enhance for wider slots; cqi for scaling.",
    "Gotchas: no self-query, containers need a width, stacking context."
  ],
  moreKeys: [
    "Name containers in nested layouts.",
    "Remove placement-specific modifiers."
  ],
  rule: "Let components measure their own room.",
  portal: {
    good: [
      "Container queries respond to a parent's size, so a card adapts in grid, sidebar or featured slots; media queries only see the screen.",
      "container: card / inline-size on the wrapper, narrow-first styles, @container card (min-width: 420px) {...}, cqi units; no self-query, needs width, creates stacking context."
    ],
    code: {
      lang: "css",
      tags: ["css", "container queries"],
      src: ".card-slot { container: card / inline-size; }\n@container card (min-width: 420px) { .card { grid-template-columns: 160px 1fr; } }"
    }
  }
});
