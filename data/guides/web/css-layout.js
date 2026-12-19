registerGuide("css-layout", {
  id: "css-layout",
  track: "web",
  order: 6,
  level: "Easy",
  title: "CSS layout: normal flow, position, Flexbox and Grid",
  concepts: ["css", "layout", "responsive"],
  goal: "You will be able to explain normal flow, choose Flexbox vs Grid vs `position` without hesitation, centre anything in two lines, and fix the classic `min-width: 0` overflow bug. The running example is a storefront card grid with a sticky header.",
  expects: "Interviewers look for clear mental models: knowing that blocks stack and inline flows, understanding *one-dimensional* (Flexbox) vs *two-dimensional* (Grid) layout, knowing each `position` mode's anchor, and thinking about responsive flow, logical properties and DOM order.",
  ask: [
    "What is normal flow in CSS?",
    "When do you choose Flexbox and when do you choose Grid?",
    "How do `static`, `relative`, `absolute`, `fixed` and `sticky` differ?",
    "How do you centre an element, and why do flex/grid children sometimes overflow?"
  ],
  words: [
    ["Normal flow", "The browser's default layout before Flexbox, Grid or `position`: blocks stack vertically and inline items wrap along a line."],
    ["Block element", "An element (like `<p>`, `<div>`, `<h1>`) that starts on a new line and stretches across available width."],
    ["Inline element", "An element (like `<span>`, `<a>`, `<strong>`) that sits inside a line of text and ignores top/bottom margin and explicit width/height."],
    ["Flexbox", "A one-dimensional layout system arranging items along one main axis (row *or* column) and aligning along the cross axis."],
    ["Main axis", "The direction Flexbox lays items out (`row` by default, or `column`). Controlled by `justify-content`."],
    ["Cross axis", "The axis perpendicular to the main axis. Controlled by `align-items`."],
    ["Grid", "A two-dimensional layout system controlling rows *and* columns at the same time."],
    ["Track", "One row or one column in a CSS Grid."],
    ["`fr` unit", "A fraction of leftover free space inside a CSS Grid container."],
    ["`gap`", "The clean spacing placed strictly *between* flex or grid items (no awkward outer margins)."],
    ["Containing block", "The reference box an `absolute` element uses when calculating `top`, `right`, `bottom` or `left`."],
    ["Intrinsic size", "The natural minimum size of an item's content (like a long unbroken URL or big image)."],
    ["Logical property", "Flow-relative properties like `margin-inline` and `padding-block` that flip automatically for right-to-left languages."],
    ["DOM order", "The element order inside HTML — which controls Tab navigation and screen-reader reading order."]
  ],
  like: [
    "Arranging books on shelves vs placing them in a bookcase",
    "Think of how furniture naturally organises items before you get clever.",
    [
      ["Normal flow", "is stacking boxes on the floor one after another while putting small stickers side by side on a line."],
      ["Flexbox", "is lining books along **one** shelf — evenly spaced, pushed left/right, or centred top-to-bottom."],
      ["Grid", "is a full **bookcase** with rows and columns locking cleanly together vertically and horizontally."],
      ["`position: relative`", "is nudging one book slightly sideways while leaving its gap reserved on the shelf."],
      ["`position: absolute`", "is lifting a sticker out of the shelf entirely and pinning it to the bookcase corner."]
    ]
  ],
  flow: [
    "Start with normal flow",
    "Need 1D row or column? Flexbox",
    "Need 2D rows & columns? Grid",
    "Use `gap` instead of margins",
    "Pin overlays with `position`"
  ],
  who: ["default", "navbars, toolbars", "page & card grids", "clean spacing", "badges, headers"],
  read: "Do not fight normal flow unnecessarily. Use Flexbox when items flow in one direction, Grid when rows and columns must align together, and `position` only when something needs to shift, stick or float over other content.",
  explain: [
    "Every element starts in **normal flow**: blocks stack downward, inline elements flow sideways. Most layout work is simply picking the right container mode (`display: flex` or `display: grid`) instead of wrestling floats or negative margins.",
    "The fastest way to pick between Flexbox and Grid: ask whether you care about **one axis** (a single row of nav links, or icon + text) or **two axes** (a card grid where row heights and column widths lock together).",
    "For overlays and pinning, `position` moves elements relative to either their own spot, their nearest positioned ancestor, the viewport, or their scroll container."
  ],
  steps: [
    [
      "Respect normal flow first",
      "Let block elements stack vertically and wrap inline text naturally before adding layout code.",
      "Normal flow is responsive by default — a paragraph already wraps smoothly from 1440 px down to 320 px without a single media query."
    ],
    [
      "Use Flexbox for one direction",
      "Set `display: flex`, choose `flex-direction` (`row` or `column`), space along the main axis with `justify-content`, align across with `align-items`, and add `flex-wrap: wrap` when items may drop to a second line.",
      "Flexbox shines for navigation bars, button rows, form toolbars and card headers where each item sizes around its own content."
    ],
    [
      "Use Grid for two dimensions",
      "Set `display: grid` and define tracks with `grid-template-columns` (for example `repeat(auto-fit, minmax(240px, 1fr))`).",
      "That single line produces a responsive card grid that adapts cleanly from 1 column on phones to 4+ columns on desktops — zero media queries needed.",
      [
        ["repeat(auto-fit, ...)", "Count", "fits as many columns as possible"],
        ["minmax(240px, 1fr)", "Bounds", "at least 240px, shares extra space"]
      ]
    ],
    [
      "Space siblings with `gap`",
      "Add `gap: 1rem` (or `row-gap` / `column-gap`) on the flex or grid container instead of setting `margin-right` on children.",
      "`gap` automatically avoids leftover trailing margin at edges and handles wrapped rows cleanly."
    ],
    [
      "Centre anything in two lines",
      "Use `display: grid; place-items: center;` (or `display: flex; justify-content: center; align-items: center;`).",
      "Works identically whether the child has a known fixed height or grows dynamically with text."
    ],
    [
      "Pick the exact `position` value",
      "Use `relative` to nudge or create an anchor, `absolute` to remove from flow and pin to the nearest positioned ancestor, `fixed` to pin to the viewport, and `sticky` to scroll normally until reaching a threshold inside its parent.",
      "Knowing *what each value anchors to* eliminates almost all positioning bugs."
    ],
    [
      "Fix overflowing flex and grid children",
      "Add `min-width: 0` (or `min-height: 0` in columns) on a flex/grid child containing long text, code blocks or scrollable tables.",
      "By default, flex and grid items refuse to shrink below their intrinsic content size (`min-width: auto`), causing long words to blow right out of the container."
    ],
    [
      "Keep DOM order matching visual order",
      "Avoid reordering content drastically with `order`, `row-reverse` or arbitrary grid placement unless it truly matches reading flow, and prefer logical properties like `margin-inline` / `padding-block`.",
      "Keyboard `Tab` and screen readers follow DOM order — mismatched visual order makes focus jump unpredictably. Logical properties make right-to-left (`dir=\"rtl\"`) support almost free."
    ]
  ],
  detail: {
    gives: "Modern Flexbox, Grid and `gap` replace fragile floats, negative margins and fixed-height hacks with fluid, content-driven layouts that survive resizing and translation.",
    not: "Visual placement tools like `order` do not change the keyboard Tab order or screen-reader order.",
    cards: {
      6: {
        rows: [
          ["static", "Default", "Follows normal flow; ignores `top`/`left`/`z-index`."],
          ["relative", "Keeps space", "Shifts visually from its own spot; anchors `absolute` children."],
          ["absolute", "Removed", "Pins to nearest non-`static` ancestor (or initial containing block)."],
          ["fixed", "Viewport", "Stays pinned on screen (unless an ancestor sets `transform`/`filter`)."],
          ["sticky", "Hybrid", "Scrolls normally, then sticks at `top` inside its parent."]
        ],
        read: "The classic trap: `position: sticky` stops working if an ancestor sets `overflow: hidden` — use `overflow: clip` instead."
      }
    },
    code: {
      3: {
        lang: "css",
        src: ".cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1rem;\n}"
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "Flexbox vs Grid cheat sheet",
      head: ["Situation", "Best choice", "Why"],
      rows: [
        ["Header links + right-aligned button", "Flexbox", "Single row; `margin-inline-start: auto` pushes the button"],
        ["Responsive card gallery", "Grid", "Columns and rows align neatly across every screen width"],
        ["App shell (header, sidebar, main, footer)", "Grid", "2D regions with `grid-template-areas`"],
        ["Icon next to label", "Flexbox", "Tiny 1D alignment (`align-items: center; gap: 0.5rem`)"],
        ["Centring one dialog box", "Grid", "`display: grid; place-items: center` in two lines"],
        ["Tags wrapping loosely like text", "Flexbox + `flex-wrap`", "Items keep their natural widths row by row"]
      ],
      note: "They combine beautifully: use **Grid** for the outer card gallery, and **Flexbox** inside each card to align the title, body and bottom button."
    },
    {
      at: 7,
      title: "Classic layout bugs and fast fixes",
      head: ["Bug", "Fix"],
      rows: [
        ["Long URL stretches flex/grid column off screen", "Add `min-width: 0` on the flex/grid child (plus `overflow-wrap: anywhere` if needed)"],
        ["`position: sticky` refuses to stick", "Ensure `top: 0` is set, and remove `overflow: hidden` on ancestors"],
        ["`position: fixed` scrolls inside a modal", "Check whether an ancestor has `transform`, `filter` or `backdrop-filter`"],
        ["Card bottom buttons don't line up", "Make card `display: flex; flex-direction: column` and give button `margin-block-start: auto`"],
        ["Button text disappears when text is translated", "Replace fixed `height` with `min-height` and padding"]
      ],
      note: "`min-width: 0` solves a huge percentage of real-world Flexbox and Grid overflow tickets."
    }
  ],
  more: {
    3: {
      trade: "`auto-fit` collapses empty tracks so items stretch wide on sparse rows; `auto-fill` keeps empty track slots so cards stay consistent widths."
    },
    6: {
      how: "In DevTools Elements, click the small `flex` or `grid` badge right beside an element in the DOM tree.",
      see: "The browser draws live axis arrows, track numbers and gap hatching directly over the page."
    },
    8: {
      trade: "Fixed heights look neat in mockups with 4 English words, but break immediately with German translations, mobile wrapping or 200% browser zoom."
    }
  },
  staff: [
    "Design layouts to be **content-driven and container-aware**: avoid brittle fixed heights and pixel breakpoints where `minmax()`, `flex-wrap`, `clamp()` and container queries naturally adapt across viewports and languages.",
    "Always test real edge cases early: 2× longer translated strings, zero-item empty states, 1-item sparse grids, long unbroken emails/URLs, and right-to-left (`dir=\"rtl\"`) via logical properties (`margin-inline`, `padding-block`, `inset-inline-start`).",
    "Watch keyboard and reading order when using CSS to rearrange visual layout. Changing `order` or `grid-area` visually creates a confusing experience where Tab jumps across the screen.",
    "Be careful with `overflow: hidden` and `transform` in design-system shells: they quietly break `position: sticky` and re-anchor `position: fixed` popovers and tooltips."
  ],
  deeper: {
    titles: [
      "Intrinsic, content-driven layouts",
      "Survive translation and extreme data",
      "Protect DOM vs visual order",
      "Containing-block side effects"
    ],
    next: ["css-basics", "container-queries", "specificity"]
  },
  practice: {
    title: "How teams keep layouts resilient",
    after: 0,
    points: [
      ["Adopt logical properties by default", "Enforce `margin-inline` / `inset-inline` via Stylelint if your product may ever ship RTL languages."],
      ["Use Grid for shells, Flex for rows", "Combine both instead of forcing nested flex-percentage grids or fighting negative margins."],
      ["Check DevTools Flex/Grid overlays", "Toggle visual grid lines in Elements before debugging widths by guessing."]
    ]
  },
  senior: {
    layers: {
      title: "Layout failures across devices",
      head: ["Failure", "Cause", "Fix"],
      rows: [
        ["Horizontal scrollbar on mobile", "Flex/grid child kept `min-width: auto` or fixed `px` width", "Add `min-width: 0` + fluid widths"],
        ["Sticky header ignores scroll", "Parent has `overflow: hidden` / `auto`", "Use `overflow: clip` or move sticky element up"],
        ["Fixed modal misaligned", "Ancestor has `transform`/`filter` creating a new containing block", "Render overlay in a portal / top layer (`<dialog>`)"],
        ["Tab jumps backwards visually", "CSS `order` rearranged controls away from HTML order", "Reorder the HTML itself"],
        ["Translated button clips text", "Fixed `height: 36px`", "Use `min-height` + `padding-block`"],
        ["Uneven right margin on wrapped row", "Margins used instead of `gap`", "Use `gap` on the container"]
      ],
      note: "Always test narrow viewports (320–390 px), long strings and zoomed text before calling a layout finished."
    },
    groups: [
      [
        "Responsive without endless breakpoints",
        [
          ["`clamp()` for fluid sizing", "Write `padding-inline: clamp(1rem, 4vw, 3rem)` to scale smoothly between min and max."],
          ["`minmax()` + `auto-fit`", "Let grids reflow automatically based on actual room instead of hard-coding desktop/tablet/mobile breakpoints."]
        ]
      ],
      [
        "Overlay containment safety",
        [
          ["Prefer native `<dialog>` / Popover API", "They render in the browser's top layer, immune to ancestor `overflow: hidden` and `z-index` traps."]
        ]
      ]
    ],
    measure: [
      "**No horizontal overflow:** `document.documentElement.scrollWidth <= innerWidth` at 320 px.",
      "**Keyboard order:** press `Tab` and verify focus flows logically top-to-bottom, start-to-end.",
      "**Stress test:** swap in 2× text length and 1 unbreakable 60-character word."
    ],
    code: {
      lang: "js",
      src: "console.log('Horizontal overflow?', document.documentElement.scrollWidth > window.innerWidth);",
      see: "`false` on a clean layout. If `true` at 320 px, widen DevTools and check which element overflows the viewport."
    },
    add: "Senior engineers pick the simplest layout primitive that matches the problem (normal flow → Flexbox → Grid), anticipate `min-width: 0`, `sticky` and `fixed` containing-block traps, write RTL-ready logical properties, and test extreme content instead of only happy-path mockups."
  },
  sources: [
    ["MDN: CSS layout overview", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout"],
    ["MDN: Relationship of grid layout to other layout methods", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Relationship_of_grid_layout_with_other_layout_methods"],
    ["web.dev: Learn CSS Layout", "https://web.dev/learn/css/layout"]
  ],
  code: `.header {
  position: sticky;
  inset-block-start: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-inline: 1rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.card {
  display: flex;
  flex-direction: column;
  min-width: 0; /* lets long text shrink/wrap safely */
}

.card .cta {
  margin-block-start: auto; /* aligns buttons along bottom edge */
}`,
  walk: [
    "`.header` combines `position: sticky` (logical `inset-block-start: 0`) with 1D Flexbox to align items across one row.",
    "`.grid` uses 2D Grid with `repeat(auto-fit, minmax(240px, 1fr))` and `gap` for zero-media-query responsiveness.",
    "`.card` mixes Flexbox inside a Grid cell — and sets `min-width: 0` so long words never burst the column.",
    "`.card .cta` uses `margin-block-start: auto` to push every card's button neatly to the bottom edge."
  ],
  blocks: {
    main: ["css", "sticky header + responsive card grid"],
    intro: "First inspect the combined storefront layout, then look at two small tricks you will use almost every week.",
    blocks: [
      "main",
      {
        lang: "css",
        title: "centre anything in two lines",
        src: ".center-box {\n  display: grid;\n  place-items: center;\n  min-height: 200px;\n}",
        notes: [
          "`place-items: center` is shorthand for `align-items: center; justify-items: center;`.",
          "Works for text, icons, modals and empty states without needing fixed child widths."
        ]
      },
      {
        lang: "css",
        title: "prevent sticky breakage without losing clipping",
        src: ".shell {\n  overflow-x: clip; /* prevents horizontal scroll WITHOUT breaking sticky */\n}",
        notes: [
          "Unlike `overflow: hidden`, `overflow: clip` does not create a scroll container, so `position: sticky` keeps working on descendants."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Layout goal", options: ["One row of nav links", "Responsive card grid", "Header + sidebar + main", "Centre one item", "Badge pinned on card corner", "Header sticking while scrolling"] }
    ],
    run: v => {
      const ans = {
        "One row of nav links": "<b>Flexbox:</b> <code>display: flex; align-items: center; gap: 1rem;</code> (1D row).",
        "Responsive card grid": "<b>Grid:</b> <code>display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;</code>",
        "Header + sidebar + main": "<b>Grid:</b> 2D regions with <code>grid-template-areas</code>.",
        "Centre one item": "<b>Grid:</b> <code>display: grid; place-items: center;</code>",
        "Badge pinned on card corner": "<b>Position:</b> <code>position: relative</code> on card + <code>position: absolute; inset-block-start: 0.5rem; inset-inline-end: 0.5rem;</code> on badge.",
        "Header sticking while scrolling": "<b>Position:</b> <code>position: sticky; inset-block-start: 0;</code> (and avoid <code>overflow: hidden</code> on ancestors)."
      };
      return ans[v.mode];
    }
  },
  demos: [
    {
      title: "auto-fit column count estimator",
      read: "Slide the container width and minimum card width to see how many columns `repeat(auto-fit, minmax(min, 1fr))` creates automatically.",
      controls: [
        { id: "width", label: "Container width (px)", min: 300, max: 1400, step: 20, value: 960 },
        { id: "min", label: "Min card width (px)", min: 160, max: 400, step: 20, value: 240 },
        { id: "gap", label: "Gap (px)", min: 0, max: 32, step: 4, value: 16 }
      ],
      run: v => {
        const cols = Math.max(1, Math.floor((v.width + v.gap) / (v.min + v.gap)));
        const actual = ((v.width - v.gap * (cols - 1)) / cols).toFixed(1);
        return `Columns: <b>${cols}</b> · Each card stretches to <b>${actual} px</b> (no media queries needed).`;
      }
    }
  ],
  exercises: [
    [
      "Why did my flex row overflow?",
      "A `<main>` flex child holds a wide `<code>` block and forces a horizontal scrollbar on mobile. What one declaration fixes `<main>`?",
      "Remember the default `min-width` on flex items.",
      "`min-width: 0` on `<main>` allows it to shrink below the intrinsic width of the code block."
    ],
    [
      "Pin a discount badge cleanly",
      "You put `position: absolute; top: 8px; right: 8px;` on a badge inside `.card`, but it jumps to the top corner of the browser window. Why?",
      "Check what an `absolute` element anchors to.",
      "`.card` is `position: static` by default. Add `position: relative` to `.card` so it becomes the containing block."
    ],
    [
      "Make a 1-line responsive gallery",
      "Write the `display` and `grid-template-columns` rule for cards that are at least `220px` wide and share extra space evenly.",
      "Use `repeat()`, `auto-fit` and `minmax()`.",
      "`display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;`"
    ]
  ],
  myths: [
    ["Grid completely replaces Flexbox.", "Grid excels at 2D layouts; Flexbox is simpler and cleaner for 1D rows, columns and content-sized wrapping."],
    ["`position: relative` moves an element out of normal flow.", "It shifts the element visually while *keeping* its original space reserved in flow."],
    ["`position: fixed` always sticks to the browser viewport.", "If an ancestor sets `transform`, `filter` or `backdrop-filter`, `fixed` anchors to that ancestor instead."],
    ["`position: sticky` only needs `position: sticky`.", "It also needs an offset like `top: 0` (and no ancestor clipping it with `overflow: hidden`)."],
    ["`justify-content` always centres horizontally.", "It acts along the *main axis* — in `flex-direction: column`, `justify-content` controls vertical alignment."],
    ["Using CSS `order` rearranges the page for everyone.", "It moves pixels visually only; Tab key navigation and screen readers still follow the HTML DOM order."]
  ],
  mistakes: [
    "Setting fixed `height` on cards or buttons containing dynamic or translated text.",
    "Using margins between siblings instead of `gap`, creating extra space on edges.",
    "Forgetting `min-width: 0` on flex/grid children holding long strings or tables.",
    "Reordering interactive elements with `order` instead of fixing the HTML order."
  ],
  say: "In normal flow, block elements stack vertically and inline elements run along a line. I choose Flexbox for one-dimensional rows or columns — where justify-content acts on the main axis and align-items on the cross axis — and CSS Grid for two-dimensional layouts combining rows and columns, using gap for spacing. For positioning, relative keeps its space and anchors absolute children, fixed pins to the viewport, and sticky scrolls until a threshold inside its parent.",
  follow: [
    "I let content and containers drive sizes using minmax, auto-fit and min-height rather than fragile fixed heights. I watch classic traps like missing min-width: 0 on flex or grid children, overflow: hidden breaking sticky, and DOM order drifting from visual order for keyboard users, and I prefer logical properties like margin-inline so RTL support comes naturally.",
    ["How do you remember `justify-content` vs `align-items`?", "`justify-content` moves items along the **main axis** (`flex-direction`). `align-items` moves them across the **cross axis**."],
    ["Why does `overflow: hidden` break `position: sticky`?", "It turns that ancestor into a scroll container, trapping the sticky element inside it. Use `overflow: clip` when you only want visual clipping."],
    ["Difference between `auto-fit` and `auto-fill`?", "`auto-fit` collapses empty tracks so existing cards stretch to fill the row; `auto-fill` preserves empty slots so card sizes stay uniform."],
    ["Why prefer `margin-inline` over `margin-left`/`margin-right`?", "Logical properties adapt automatically to right-to-left (`dir=\"rtl\"`) and vertical writing modes with no second stylesheet."]
  ],
  check: [
    ["Flexbox or Grid for a row of nav links with a right-aligned button?", "Flexbox — it is a single one-dimensional row."],
    ["Why does a flex item sometimes refuse to shrink smaller than a long word?", "Because flex and grid items default to `min-width: auto`; setting `min-width: 0` lets them shrink."]
  ],
  quiz: [
    ["What does `position: absolute` position itself against?", "Its nearest ancestor whose `position` is anything other than `static` (or the initial containing block if none exists)."],
    ["How do you centre a single child both ways in two lines of CSS?", "`display: grid; place-items: center;`"],
    ["Which CSS property adds clean space strictly *between* flex or grid items?", "`gap` (or `row-gap` / `column-gap`)."],
    ["What happens if you reorder form fields using CSS `order`?", "Visual order changes, but Tab focus and screen readers still follow the original HTML DOM order."]
  ],
  keys: [
    "Normal flow stacks blocks and flows inline text — start there before adding layout modes.",
    "Flexbox for 1D (row *or* column), Grid for 2D (rows *and* columns), `gap` for spacing.",
    "`relative` keeps space & anchors `absolute`; `fixed` pins to viewport; `sticky` scrolls then sticks.",
    "Use `min-width: 0` to fix flex/grid overflow and keep DOM order aligned with visual order."
  ],
  moreKeys: [
    "Prefer `min-height` over fixed `height` so translations and zoomed text never clip.",
    "Use logical properties (`margin-inline`, `inset-block-start`) for free RTL readiness."
  ],
  rule: "Let normal flow do the work; pick Flexbox for one axis, Grid for two, and `position` only when something must shift, stick or float.",
  portal: {
    good: [
      "`relative` shifts an item but keeps its space. `fixed` usually sticks to the viewport. `sticky` scrolls, then sticks inside its parent.",
      "Flexbox: `justify-content` works along the main axis and `align-items` across it.",
      "Grid: `repeat(auto-fit, minmax(240px, 1fr))` makes a responsive card grid with no media query.",
      "To centre: `display: grid; place-items: center`.",
      "Use `gap` for spacing between items instead of margins."
    ],
    code: {
      lang: "css",
      tags: ["css", "layout", "flexbox", "grid"],
      src: ".header {\n  position: sticky;\n  inset-block-start: 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  padding-inline: 1rem;\n}\n\n.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1rem;\n}\n\n.card {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n\n.card .cta {\n  margin-block-start: auto;\n}"
    }
  }
});
