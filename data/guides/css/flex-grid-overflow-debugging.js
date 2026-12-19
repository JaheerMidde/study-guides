registerGuide("flex-grid-overflow-debugging", {
  id: "flex-grid-overflow-debugging",
  track: "css",
  order: 7,
  level: "Medium",
  title: "Debugging Flexbox overflow and responsive Grid tracks",
  concepts: ["css", "flexbox", "grid", "overflow", "debugging", "min-width"],
  goal: "You will be able to find which element is making a page scroll sideways, and explain the most common cause in plain words: flex and grid items refuse to shrink below their content's size by default (`min-width: auto`). You will fix it with `min-width: 0`, `minmax(0, 1fr)`, wrapping long text and responsive track definitions.",
  expects: "This is a practical debugging question. The interviewer wants a method (find the overflowing element, inspect its layout), the key insight about automatic minimum sizes in Flexbox and Grid, and the right fix for each case rather than hiding everything with overflow: hidden.",
  ask: [
    "A page scrolls horizontally on mobile. How do you find the cause?",
    "Why does a flex item with a long URL or a code block push the layout wider than the screen?",
    "Why does `grid-template-columns: 1fr 1fr` sometimes produce uneven, overflowing columns?",
    "When is `overflow: hidden` the right fix, and when does it hide a real problem?"
  ],
  words: [
    ["Overflow", "Content that is bigger than its container and spills outside it, often causing a horizontal scrollbar."],
    ["Horizontal scroll bug", "The whole page can be dragged sideways on phones because something is wider than the viewport."],
    ["min-width: auto", "The default minimum size of flex and grid items: they will not shrink below the width of their content (their longest word, image or table)."],
    ["min-content", "The smallest a box can be without overflowing, for example the width of its longest unbreakable word."],
    ["min-width: 0", "Allows a flex or grid item to shrink below its content size, so text can wrap or truncate inside it."],
    ["flex-shrink", "How much a flex item gives up space when there is not enough. Default 1, but it still stops at the item's minimum size."],
    ["1fr", "In Grid, actually means `minmax(auto, 1fr)`: a share of free space, but never smaller than the content's minimum."],
    ["minmax(0, 1fr)", "A truly flexible grid track that can shrink to zero, so columns stay equal even with long content."],
    ["overflow-wrap: anywhere", "Lets very long words or URLs break onto the next line instead of overflowing."],
    ["text-overflow: ellipsis", "Cuts off single-line text with '…'; it needs `overflow: hidden`, `white-space: nowrap` and a box that can shrink."],
    ["Scroll container", "An element with `overflow: auto` that scrolls its own content, such as a wide table, without making the page scroll."],
    ["DevTools overflow badge", "Chrome DevTools marks scrollable elements and lets you show flex and grid overlays to see track sizes."]
  ],
  like: [
    "A stubborn sofa in a narrow corridor",
    "Imagine a corridor (the screen) with items lined up along it. Most items can squeeze, but one sofa (a long URL or a wide table) refuses to get narrower than its own width, so it sticks out into the next room. min-width: 0 is telling the sofa it is allowed to fold; overflow-wrap is cutting it into pieces that fit; a scroll container is putting it in its own side room where it can stick out without blocking the corridor.",
    [
      ["min-width: auto", "The sofa refusing to fold smaller than itself."],
      ["min-width: 0", "Permission to fold."],
      ["overflow-wrap: anywhere", "Cutting a long word into pieces that fit."],
      ["overflow-x: auto on a wrapper", "A side room where the wide thing can scroll on its own."]
    ]
  ],
  flow: [
    "1. Find the element wider than the viewport",
    "2. Inspect its parent: is it a flex or grid item?",
    "3. Understand why it will not shrink: min-width: auto, 1fr, fixed widths, long words",
    "4. Fix the cause: min-width: 0, minmax(0, 1fr), wrapping, max-width: 100%",
    "5. Use local scroll containers for genuinely wide content like tables"
  ],
  who: ["find the culprit", "min-width: auto", "minmax(0, 1fr)", "wrap long text", "scroll locally"],
  read: "When a page scrolls sideways, find the element that is too wide. In flex and grid layouts the usual cause is that items will not shrink below their content (`min-width: auto`, and `1fr` meaning `minmax(auto, 1fr)`). Fix it with `min-width: 0` or `minmax(0, 1fr)`, let long text wrap, and put genuinely wide content in its own scroll container.",
  explain: [
    "The classic bug: on a phone, the whole page can be dragged sideways. Something is wider than the screen. The first step is finding it. In DevTools you can temporarily add `* { outline: 1px solid red; }` to see boxes sticking out, or run a short script that lists elements whose right edge is beyond the viewport. Chrome also shows a 'scroll' badge next to elements that scroll. Often the culprit is a long URL, an email address, a code block, a wide table or an image without `max-width: 100%`.",
    "The surprising part is why it does not shrink. You might expect a flex item with `flex: 1` to get narrower when space is short. But flex items have a default `min-width: auto`, which means 'never narrower than my content'. A long unbreakable word or a `<pre>` block makes the content's minimum width large, so the item refuses to shrink and pushes its container wider. This is also why `text-overflow: ellipsis` sometimes does nothing inside a flex row. The fix is `min-width: 0` on the flex item, which gives it permission to shrink so the text can wrap or truncate.",
    "Grid has the same trap in a different place. `grid-template-columns: 1fr 1fr` looks like two equal columns, but `1fr` really means `minmax(auto, 1fr)`: a share of the space, but never smaller than the content. One long word makes that column wider and the grid overflows. Writing `minmax(0, 1fr)` creates truly flexible, equal columns. For responsive galleries, `repeat(auto-fill, minmax(min(220px, 100%), 1fr))` prevents a 220px minimum from overflowing very narrow screens. Avoid hiding the problem with `overflow: hidden` on the body; use it, or better `overflow-x: auto`, only on a wrapper around content that is genuinely wide, such as a data table."
  ],
  steps: [
    [
      "Find the overflowing element",
      "In the console run: `[...document.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth)`. Or add `* { outline: 1px solid red }` temporarily.",
      "The deepest element in the list is usually the real cause."
    ],
    [
      "Check the layout context",
      "Select the culprit's parent in DevTools and turn on the flex or grid overlay. Is the element a flex item or inside a grid track? Is there a fixed width somewhere, such as `width: 400px`?",
      "Fixed pixel widths on small screens are a very common cause."
    ],
    [
      "Let flex items shrink",
      "Add `min-width: 0` to the flex item that contains the long content (often the middle 'text' part of a row with an icon and a button).",
      "Then `overflow-wrap: anywhere` or `text-overflow: ellipsis` inside it will work."
    ],
    [
      "Make grid tracks truly flexible",
      "Replace `grid-template-columns: 1fr 1fr` with `repeat(2, minmax(0, 1fr))`. For galleries use `repeat(auto-fill, minmax(min(220px, 100%), 1fr))`.",
      "The `min()` keeps the minimum from exceeding the container on very narrow screens."
    ],
    [
      "Fix the content itself",
      "Images and videos: `max-width: 100%; height: auto;`. Long words and URLs: `overflow-wrap: anywhere`. Code blocks and tables: wrap them in a container with `overflow-x: auto`.",
      "Local scrolling keeps the page itself from scrolling sideways."
    ],
    [
      "Avoid masking the bug",
      "Do not put `overflow-x: hidden` on html or body as a first fix: it hides content, can break `position: sticky`, and leaves the real layout problem in place. Use `overflow: clip` or hidden only on specific decorative containers.",
      "Fix the cause, then test at 320px wide."
    ]
  ],
  detail: {
    gives: "Pages that never scroll sideways, rows where long text wraps or truncates as intended, and grids whose columns stay even with any content.",
    not: "min-width: 0 is not a universal fix. Sometimes content genuinely needs more room (a wide table); then give it its own scroll container or a different layout on small screens."
  },
  tables: [
    {
      at: 3,
      title: "Common overflow causes and fixes",
      head: ["Cause", "Symptom", "Fix"],
      rows: [
        ["Flex item with long word or pre", "Row wider than screen; ellipsis ignored", "min-width: 0 on the flex item"],
        ["Grid 1fr with long content", "Uneven columns, grid overflows", "minmax(0, 1fr)"],
        ["minmax(250px, 1fr) on a 320px screen with padding", "Gallery overflows on small phones", "minmax(min(250px, 100%), 1fr)"],
        ["Image without max-width", "Page as wide as the image", "max-width: 100%; height: auto"],
        ["Wide table", "Page scrolls sideways", "Wrapper with overflow-x: auto"],
        ["Fixed width like width: 400px", "Overflow below 400px", "max-width or fluid units"]
      ],
      note: "Always find the culprit first; the fix depends on the cause."
    },
    {
      at: 4,
      title: "1fr versus minmax(0, 1fr)",
      head: ["Track", "Minimum", "With one very long word"],
      rows: [
        ["1fr (= minmax(auto, 1fr))", "Content's min-content width", "That column grows, grid may overflow"],
        ["minmax(0, 1fr)", "Zero", "Columns stay equal; word must wrap"]
      ],
      note: "Pair minmax(0, 1fr) with overflow-wrap: anywhere so long words break inside the column."
    }
  ],
  more: {
    3: {
      how: "Model why a flex item will not shrink below its content with min-width: auto:",
      lang: "js",
      code: "function itemWidth(available, contentMin, minWidthZero) {\n  const minimum = minWidthZero ? 0 : contentMin; // min-width: auto uses the content's minimum\n  return Math.max(available, minimum);\n}\nconst screen = 320;\nconst longUrl = 540;\nconsole.log('min-width: auto ->', itemWidth(screen, longUrl, false) + 'px (overflows)');\nconsole.log('min-width: 0    ->', itemWidth(screen, longUrl, true) + 'px (text wraps)');",
      out: "min-width: auto -> 540px (overflows)\nmin-width: 0    -> 320px (text wraps)",
      see: "The item is as wide as its longest unbreakable content unless you allow it to shrink."
    }
  },
  staff: [
    "Once you're comfortable with the fixes, add defaults to your base styles: `img, video { max-width: 100%; height: auto; }` and `overflow-wrap: break-word` on body text, so common overflow causes never appear.",
    "Bake `min-width: 0` into layout primitives (for example a Stack or Cluster component's flexible child) and use `minmax(0, 1fr)` in grid utilities.",
    "Add visual regression or end-to-end checks at 320px wide that fail if `document.documentElement.scrollWidth` is larger than the viewport.",
    "Watch user-generated content: product names, emails and URLs from users are the usual source of long unbreakable strings."
  ],
  deeper: {
    titles: [
      "Base styles that prevent common overflow",
      "min-width: 0 in layout primitives",
      "Automated horizontal overflow checks",
      "User-generated content and long strings"
    ],
    next: ["flexbox-grid-centering", "box-model", "mobile-first-media-queries"]
  },
  practice: {
    title: "Find and fix overflow",
    after: 1,
    points: [
      ["Find", "List elements whose right edge exceeds the viewport."],
      ["Flex", "Add min-width: 0 to the shrinking item."],
      ["Grid", "Use minmax(0, 1fr) and min() in minmax."]
    ]
  },
  senior: {
    layers: {
      title: "Overflow diagnosis",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Page scrolls sideways on phones", "Some element wider than the viewport", "Find it with a script or outline, then fix its cause"],
        ["text-overflow: ellipsis does nothing in a row", "Flex item min-width: auto", "min-width: 0 (plus overflow hidden, nowrap)"],
        ["Two 1fr columns are unequal", "1fr has an automatic content minimum", "repeat(2, minmax(0, 1fr))"],
        ["Gallery overflows only on tiny phones", "minmax minimum larger than container", "minmax(min(220px, 100%), 1fr)"],
        ["position: sticky stopped working", "overflow-x: hidden added to an ancestor", "Remove it; fix the real overflow"]
      ],
      note: "overflow: hidden on the body hides the symptom and often causes new bugs."
    },
    groups: [
      [
        "Automatic minimum sizes",
        [
          ["Flex items", "min-width: auto (min-height in columns) = content minimum."],
          ["Grid tracks", "1fr = minmax(auto, 1fr); auto minimum = content minimum."]
        ]
      ]
    ],
    measure: [
      "Automated check: document.documentElement.scrollWidth <= window.innerWidth at 320px."
    ],
    code: {
      lang: "js",
      src: "const viewport = 320;\nconst scrollWidth = 412;\nconsole.log(scrollWidth > viewport ? 'horizontal overflow by ' + (scrollWidth - viewport) + 'px' : 'no overflow');",
      see: "`horizontal overflow by 92px`. A simple check you can run in tests at small widths."
    },
    add: "A strong answer finds the culprit methodically, explains flex items' min-width: auto and grid's minmax(auto, 1fr), fixes with min-width: 0, minmax(0, 1fr), min() inside minmax, wrapping and local scroll containers, and avoids masking with overflow hidden on the body."
  },
  sources: [
    ["MDN: min-width (auto for flex items)", "https://developer.mozilla.org/en-US/docs/Web/CSS/min-width"],
    ["MDN: minmax()", "https://developer.mozilla.org/en-US/docs/Web/CSS/minmax"],
    ["MDN: overflow-wrap", "https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-wrap"]
  ],
  code: `/* Bug: a long email pushes the row wider than the phone */
.contact-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.contact-row .details {
  flex: 1;
  min-width: 0;                 /* FIX: allow shrinking below content width */
}
.contact-row .email {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;      /* now works, because .details can shrink */
}

/* Bug: two "equal" columns become unequal with a long word */
.two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));  /* FIX: not 1fr 1fr */
  gap: 16px;
}
.two-col > * {
  overflow-wrap: anywhere;      /* long words break inside the column */
}

/* Bug: 250px minimum overflows a 320px phone with padding */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
  gap: 16px;
}

/* Content defaults that prevent overflow */
img, video { max-width: 100%; height: auto; }
.table-wrap { overflow-x: auto; }   /* wide tables scroll locally, not the page */

/* Debug helper (remove after use) */
/* * { outline: 1px solid red; } */`,
  walk: [
    "In the contact row, `.details` is the flex item holding the email; `min-width: 0` lets it shrink, so the email's ellipsis can work.",
    "`.two-col` uses `minmax(0, 1fr)` so the columns stay equal, and `overflow-wrap: anywhere` breaks long words inside them.",
    "The gallery uses `min(250px, 100%)` as the minimum so a single column never exceeds a narrow container.",
    "Images and videos never exceed their container, and wide tables scroll inside their own wrapper.",
    "The commented outline rule is a quick way to spot boxes sticking out."
  ],
  blocks: {
    main: ["css", "Fixes for flex rows, equal grid columns, galleries and wide content"],
    intro: "Find the culprit, then see why it refuses to shrink:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Console helper: which elements stick out?",
        src: "// Paste into the browser console on the broken page\nconst vw = document.documentElement.clientWidth;\nconst culprits = [...document.querySelectorAll('body *')]\n  .filter((el) => el.getBoundingClientRect().right > vw + 1)\n  .map((el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ').join('.') : ''));\nconsole.log(culprits);",
        notes: [
          "The deepest element in the list is usually the real cause; its ancestors are wide because of it."
        ]
      },
      {
        lang: "js",
        title: "Why a flex item will not shrink",
        src: "function itemWidth(available, contentMin, minWidthZero) {\n  const minimum = minWidthZero ? 0 : contentMin; // min-width: auto uses the content's minimum\n  return Math.max(available, minimum);\n}\nconst screen = 320;\nconst longUrl = 540;\nconsole.log('min-width: auto ->', itemWidth(screen, longUrl, false) + 'px (overflows)');\nconsole.log('min-width: 0    ->', itemWidth(screen, longUrl, true) + 'px (text wraps)');",
        out: "min-width: auto -> 540px (overflows)\nmin-width: 0    -> 320px (text wraps)",
        notes: [
          "Grid's 1fr has the same automatic minimum; minmax(0, 1fr) removes it."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "screen", label: "Screen width (px)", min: 320, max: 768, value: 360 },
      { id: "content", label: "Longest unbreakable content (px)", min: 100, max: 800, value: 520 },
      { id: "fix", label: "Fix (0 none, 1 min-width: 0 + wrapping, 2 overflow-x hidden on body)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      if (v.content <= v.screen) return "<b style='color:#4ade80'>Fits.</b> Content is narrower than the screen.";
      if (v.fix === 1) return "<b style='color:#4ade80'>Fixed.</b> The item shrinks to the screen and the long text wraps or truncates.";
      if (v.fix === 2) return `<b style='color:#facc15'>Hidden, not fixed.</b> ${v.content - v.screen}px of content is cut off and sticky positioning may break.`;
      return `<b style='color:#f87171'>Overflow by ${v.content - v.screen}px.</b> The page scrolls sideways.`;
    }
  },
  exercises: [
    [
      "Ellipsis does nothing",
      "A row has an avatar, a name with `text-overflow: ellipsis` and a button. Long names push the button off screen. What is missing?",
      "The name's flex container cannot shrink.",
      "`min-width: 0` on the flex item that contains the name (plus overflow: hidden and white-space: nowrap on the name)."
    ],
    [
      "Unequal columns",
      "`grid-template-columns: 1fr 1fr` gives one column twice as wide because of a long product code. Fix it.",
      "What does 1fr really mean?",
      "Use `repeat(2, minmax(0, 1fr))` and add `overflow-wrap: anywhere` to the content."
    ],
    [
      "Overflow only on small phones",
      "A gallery with `minmax(300px, 1fr)` overflows on 320px phones with 16px page padding. Why, and how do you fix it?",
      "The minimum is larger than the available width.",
      "300px plus padding exceeds the container. Use `minmax(min(300px, 100%), 1fr)`."
    ]
  ],
  myths: [
    ["flex: 1 items always shrink to fit.", "They stop at their content's minimum width unless min-width is 0."],
    ["1fr means an equal share no matter what.", "1fr is minmax(auto, 1fr); content can make it wider."],
    ["overflow-x: hidden on body is a fine fix.", "It hides content and can break sticky positioning; fix the cause."],
    ["text-overflow: ellipsis works on its own.", "It needs overflow hidden, nowrap and a box that can shrink."],
    ["Overflow bugs only come from wide images.", "Long words, URLs, code blocks, tables and fixed widths are just as common."]
  ],
  mistakes: [
    "Hiding horizontal scroll on the body instead of finding the culprit.",
    "Using 1fr where minmax(0, 1fr) is needed.",
    "Forgetting min-width: 0 on flex items with long text.",
    "Fixed pixel widths in mobile layouts.",
    "Wide tables without a scroll wrapper."
  ],
  say: "When a page scrolls sideways, I first find the element wider than the viewport, with a console script comparing bounding boxes to the viewport width or a temporary outline on everything, then inspect its layout context with DevTools' flex and grid overlays. The usual cause in flex layouts is that items default to min-width: auto, meaning they won't shrink below their content's minimum width, so a long URL or code block pushes the row wider and ellipsis doesn't work; min-width: 0 on the flex item fixes it. Grid has the same trap because 1fr is really minmax(auto, 1fr), so I use minmax(0, 1fr) for equal columns and min(250px, 100%) inside minmax for galleries on tiny screens. I also make images max-width: 100%, let long words wrap with overflow-wrap: anywhere, and put wide tables in an overflow-x: auto wrapper. I avoid overflow-x: hidden on the body because it hides content and breaks sticky positioning.",
  follow: [
    "Close with: find the culprit, then let it shrink, wrap, or scroll in its own box.",
    ["Why does overflow hidden on an ancestor break position: sticky?", "Sticky sticks within its nearest scroll container; overflow hidden creates one, changing where it sticks."],
    ["What is overflow: clip?", "Like hidden, but it does not create a scroll container, so it is safer for sticky children."],
    ["Does min-height: auto cause the same issue in column flex layouts?", "Yes, the automatic minimum applies on the main axis, so columns need min-height: 0 for scrollable children."],
    ["How do you prevent this in a design system?", "Bake min-width: 0 into flexible layout children and minmax(0, 1fr) into grid utilities."]
  ],
  check: [
    ["What is the default min-width of a flex item?", "auto, meaning it will not shrink below its content's minimum size."],
    ["What does 1fr actually mean in Grid?", "minmax(auto, 1fr)."]
  ],
  quiz: [
    ["Which property lets a flex item shrink below its content?", "min-width: 0."],
    ["How do you make two truly equal grid columns?", "repeat(2, minmax(0, 1fr))."],
    ["How should a wide table be handled on mobile?", "Wrap it in a container with overflow-x: auto."],
    ["Which property lets long URLs break?", "overflow-wrap: anywhere."]
  ],
  keys: [
    "Find the overflowing element first.",
    "Flex items and 1fr tracks will not shrink below content by default.",
    "min-width: 0 and minmax(0, 1fr) remove that minimum.",
    "Wrap long text, cap media widths, scroll wide content locally."
  ],
  moreKeys: [
    "Use min(250px, 100%) inside minmax for galleries.",
    "Avoid overflow-x: hidden on the body."
  ],
  rule: "Find the stubborn box, then let it shrink, wrap or scroll on its own.",
  portal: {
    good: [
      "Find the culprit (bounding boxes vs viewport); flex items default to min-width: auto, and 1fr = minmax(auto, 1fr), so content refuses to shrink.",
      "Fix with min-width: 0, minmax(0, 1fr), minmax(min(250px, 100%), 1fr), overflow-wrap, max-width: 100% media and overflow-x: auto wrappers."
    ],
    code: {
      lang: "css",
      tags: ["css", "flexbox", "overflow"],
      src: ".row .details { flex: 1; min-width: 0; }\n.grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }"
    }
  }
});
