registerGuide("box-model", {
  id: "box-model",
  track: "css",
  order: 2,
  level: "Easy",
  title: "Box model: content-box vs border-box",
  concepts: ["css", "box model", "box-sizing", "layout", "margins"],
  goal: "You will be able to explain the four layers of the CSS box model (content, padding, border, margin), calculate how wide an element really is with `content-box` and with `border-box`, and explain why most projects set `box-sizing: border-box` on everything.",
  expects: "This is a basic but very common question. The interviewer wants you to draw or describe the layers, do the width arithmetic correctly for both box-sizing values, and mention a classic surprise such as margin collapse.",
  ask: [
    "What are the layers of the CSS box model?",
    "An element has `width: 200px; padding: 20px; border: 5px`. How wide is it with content-box, and with border-box?",
    "Why do most CSS resets set `box-sizing: border-box`?",
    "What is margin collapse?"
  ],
  words: [
    ["Box model", "Every element is drawn as a rectangle made of content, padding, border and margin, from the inside out."],
    ["Content box", "The area where text and images go. Its size is what `width` and `height` set by default."],
    ["Padding", "Space inside the border, between the content and the border. It shows the element's background."],
    ["Border", "The line around the padding. It takes up space too."],
    ["Margin", "Space outside the border that pushes other elements away. It is always transparent."],
    ["box-sizing", "A property deciding what `width` and `height` measure: just the content (`content-box`) or content plus padding plus border (`border-box`)."],
    ["content-box", "The default. Padding and border are added on top of the width you set, so the element ends up wider."],
    ["border-box", "Width includes padding and border. The element is exactly as wide as you said; the content area shrinks to fit."],
    ["Margin collapse", "When two vertical margins touch (for example a paragraph's bottom margin and the next one's top margin), only the larger one is used."],
    ["Block element", "An element like `<div>` or `<p>` that takes the full width available and starts on a new line."],
    ["Inline element", "An element like `<span>` or `<a>` that flows in a line of text; vertical margins and width do not apply to it as you might expect."],
    ["DevTools box diagram", "The coloured box model picture in the browser's Elements panel, showing each layer's size."]
  ],
  like: [
    "A framed picture on a wall",
    "The picture itself is the content. The mount (the white card around it) is the padding. The frame is the border. The empty wall space you leave around it is the margin. content-box means you ordered the picture size and then the mount and frame made it bigger than the space; border-box means you ordered the outside size of the frame and the picture was trimmed to fit.",
    [
      ["Content", "The picture."],
      ["Padding", "The mount around the picture."],
      ["Border", "The frame."],
      ["Margin", "Empty wall space around the frame."]
    ]
  ],
  flow: [
    "1. Content in the middle",
    "2. Padding around it (shows background)",
    "3. Border around the padding",
    "4. Margin outside, pushing neighbours away",
    "5. box-sizing decides whether width includes padding and border"
  ],
  who: ["four layers", "content-box adds", "border-box includes", "border-box reset", "margins collapse"],
  read: "Every element is content, then padding, then border, then margin. With the default `content-box`, width sets only the content, so padding and border make the element bigger. With `border-box`, width includes padding and border, which is easier to reason about, so most projects apply it everywhere.",
  explain: [
    "Every element on a page is a box with four layers. In the middle is the content (text, images). Around it is padding, space inside the element that shows its background colour. Then the border, the visible line. Then the margin, transparent space outside that keeps other elements away. Open DevTools, select an element, and you will see this as a coloured diagram with each layer's size.",
    "The confusing part is what `width` means. By default, `box-sizing` is `content-box`, so `width: 200px` sets only the content. Add `padding: 20px` and `border: 5px` and the element is 200 + 20 + 20 + 5 + 5 = 250px wide. That is why two boxes set to `width: 50%` with padding often do not fit side by side: each is more than half. With `box-sizing: border-box`, `width: 200px` means the whole box including padding and border is 200px, and the content area shrinks to 150px. Margin is never included in either case.",
    "Because border-box matches how designers think ('this card is 300px wide'), almost every project starts with a small reset: `*, *::before, *::after { box-sizing: border-box; }`. One more surprise worth knowing is margin collapse: when the bottom margin of one block meets the top margin of the next, they do not add up; only the larger one is used. It also happens between a parent and its first or last child when nothing (border, padding, or a flex or grid layout) separates them. Flex and grid containers do not collapse their children's margins, and many modern layouts use `gap` instead of margins anyway."
  ],
  steps: [
    [
      "Look at the box in DevTools",
      "Select any element, open the Computed tab and find the box model diagram. Hover each layer to see it highlighted on the page.",
      "Why: seeing the four layers makes every later rule obvious."
    ],
    [
      "Do the content-box arithmetic",
      "`width: 200px; padding: 20px; border: 5px solid;` with the default content-box gives total width 200 + 2×20 + 2×5 = 250px.",
      "Margin is outside and is never part of the element's own width."
    ],
    [
      "Do the border-box arithmetic",
      "Add `box-sizing: border-box`. Total width is exactly 200px; the content area is 200 − 40 − 10 = 150px.",
      "This is why border-box layouts are predictable: what you set is what you get."
    ],
    [
      "Apply the global reset",
      "At the top of your CSS: `*, *::before, *::after { box-sizing: border-box; }`.",
      "Most frameworks and resets (Tailwind's preflight, modern normalize sheets) already include it."
    ],
    [
      "Recognise margin collapse",
      "Two stacked paragraphs with `margin: 20px 0` are 20px apart, not 40px. A child's top margin can also 'leak' out of its parent if the parent has no padding or border.",
      "Fix leaks with padding on the parent, `display: flow-root`, or by laying out with flex or grid and `gap`."
    ],
    [
      "Prefer gap for spacing between items",
      "In flex and grid containers, use `gap: 16px` instead of margins on children. It only adds space between items, never at the edges, and never collapses.",
      "This removes many 'why is there extra space here?' problems."
    ]
  ],
  detail: {
    gives: "The ability to predict exactly how big elements will be, fix overflowing side-by-side layouts, and understand surprising vertical spacing.",
    not: "box-sizing does not affect margins. Margins are always outside the width, in both content-box and border-box."
  },
  tables: [
    {
      at: 3,
      title: "Same CSS, two box-sizing values",
      head: ["CSS: width 200px, padding 20px, border 5px", "content-box", "border-box"],
      rows: [
        ["Content width", "200px", "150px"],
        ["Total width (without margin)", "250px", "200px"],
        ["Two at width 50% with padding fit side by side?", "No, they overflow", "Yes"]
      ],
      note: "Margins are added outside in both cases."
    },
    {
      at: 5,
      title: "When margins collapse",
      head: ["Situation", "Collapses?"],
      rows: [
        ["Two stacked blocks (bottom meets top)", "Yes, larger margin wins"],
        ["Parent and first child with no padding or border between", "Yes, child's margin leaks out"],
        ["Children of a flex or grid container", "No"],
        ["Horizontal (left and right) margins", "No"],
        ["Parent with padding, border or display: flow-root", "No"]
      ],
      note: "Using gap in flex and grid avoids the question entirely."
    }
  ],
  more: {
    3: {
      how: "Calculate both widths for the same CSS:",
      lang: "js",
      code: "const css = { width: 200, padding: 20, border: 5 };\nconst contentBoxTotal = css.width + 2 * css.padding + 2 * css.border;\nconst borderBoxContent = css.width - 2 * css.padding - 2 * css.border;\nconsole.log('content-box total width:', contentBoxTotal + 'px');\nconsole.log('border-box total width:', css.width + 'px', '| content area:', borderBoxContent + 'px');",
      out: "content-box total width: 250px\nborder-box total width: 200px | content area: 150px",
      see: "content-box adds padding and border to the width; border-box takes them out of it."
    }
  },
  staff: [
    "Once you're comfortable with the basics, include the border-box reset in your design system's base styles so every team starts from the same rules.",
    "Standardise spacing with tokens and `gap` rather than ad hoc margins on components, which avoids margin collapse surprises and makes components composable.",
    "Prefer logical properties (`padding-inline`, `margin-block`) in international products, so spacing flips correctly for right-to-left languages.",
    "Remember that changing padding, border or width triggers layout recalculation, so avoid animating them; animate transform instead."
  ],
  deeper: {
    titles: [
      "The border-box reset in base styles",
      "Spacing tokens and gap instead of margins",
      "Logical properties for right-to-left layouts",
      "Why not to animate box model properties"
    ],
    next: ["specificity", "semantic-html-landmarks", "css-layout"]
  },
  practice: {
    title: "Calculate before you check",
    after: 3,
    points: [
      ["width 300, padding 10, border 2, content-box", "Total 324px."],
      ["Same with border-box", "Total 300px, content 276px."],
      ["Two paragraphs with 24px and 16px margins", "24px apart (collapse)."]
    ]
  },
  senior: {
    layers: {
      title: "Box model surprises",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Two 50% columns wrap onto two lines", "content-box adds padding to width", "box-sizing: border-box"],
        ["Element wider than its parent", "Padding and border added to width: 100%", "border-box"],
        ["Gap between sections smaller than expected", "Vertical margins collapsed", "Use padding or gap, or accept larger margin wins"],
        ["Space appears above a container", "Child's top margin leaked through parent", "Padding, border or display: flow-root on parent"],
        ["Inline element ignores width and vertical margin", "Inline boxes behave differently", "display: inline-block or block"]
      ],
      note: "DevTools' box diagram shows which layer is causing the extra space."
    },
    groups: [
      [
        "Quick formula",
        [
          ["content-box", "Total = width + padding × 2 + border × 2."],
          ["border-box", "Total = width; content = width − padding × 2 − border × 2."]
        ]
      ]
    ],
    measure: [
      "Use DevTools' box model diagram and the layout overlay to confirm sizes."
    ],
    code: {
      lang: "js",
      src: "const margins = { firstBottom: 24, secondTop: 16 };\nconsole.log('space between:', Math.max(margins.firstBottom, margins.secondTop) + 'px');",
      see: "`space between: 24px`. Collapsed vertical margins use the larger value, not the sum."
    },
    add: "A strong answer names the four layers, does the content-box and border-box arithmetic correctly, explains the border-box reset, describes margin collapse and its fixes, and prefers gap for spacing in modern layouts."
  },
  sources: [
    ["MDN: The box model", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model"],
    ["MDN: box-sizing", "https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing"],
    ["MDN: Mastering margin collapsing", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model/Mastering_margin_collapsing"]
  ],
  code: `/* 1. The reset almost every project uses */
*,
*::before,
*::after {
  box-sizing: border-box;
}

/* 2. Same numbers, different totals */
.content-box {
  box-sizing: content-box;  /* the browser default */
  width: 200px;
  padding: 20px;
  border: 5px solid #333;   /* total width: 250px */
}

.border-box {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 5px solid #333;   /* total width: 200px, content: 150px */
}

/* 3. Two columns that actually fit */
.row {
  display: flex;
  gap: 16px;                /* space between items, never collapses */
}
.col {
  flex: 1;
  padding: 16px;            /* included in the width with border-box */
}

/* 4. Stop a child's margin leaking out of its parent */
.card {
  display: flow-root;       /* new formatting context: no collapse through */
}`,
  walk: [
    "The reset makes every element and pseudo-element use border-box, so widths include padding and border.",
    "`.content-box` and `.border-box` use the same numbers; the first ends up 250px wide, the second exactly 200px.",
    "The `.row` uses flex with `gap`, and each `.col` has padding that stays inside its width, so the columns fit side by side.",
    "`display: flow-root` on `.card` creates a new formatting context, so a child's top margin cannot collapse through it."
  ],
  blocks: {
    main: ["css", "border-box reset, width comparison, gap and flow-root"],
    intro: "Do the arithmetic for both box-sizing values:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Total width with content-box and border-box",
        src: "const css = { width: 200, padding: 20, border: 5 };\n// content-box: width is just the content, so padding and border are added\nconst contentBoxTotal = css.width + 2 * css.padding + 2 * css.border;\n// border-box: width already includes padding and border\nconst borderBoxContent = css.width - 2 * css.padding - 2 * css.border;\nconsole.log('content-box total width:', contentBoxTotal + 'px');\nconsole.log('border-box total width:', css.width + 'px', '| content area:', borderBoxContent + 'px');",
        out: "content-box total width: 250px\nborder-box total width: 200px | content area: 150px",
        notes: [
          "Margins would be added outside in both cases."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "width", label: "width (px)", min: 100, max: 400, value: 200 },
      { id: "padding", label: "padding (px)", min: 0, max: 40, value: 20 },
      { id: "border", label: "border (px)", min: 0, max: 10, value: 5 },
      { id: "sizing", label: "box-sizing (0 = content-box, 1 = border-box)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const extra = 2 * v.padding + 2 * v.border;
      if (v.sizing) {
        const content = v.width - extra;
        return `<b style='color:#4ade80'>Total ${v.width}px</b>, content area ${content}px${content < 0 ? ' (too small: padding and border exceed width)' : ''}.`;
      }
      return `<b style='color:#facc15'>Total ${v.width + extra}px</b> (${v.width} content + ${extra} padding and border).`;
    }
  },
  exercises: [
    [
      "Calculate the width",
      "`width: 300px; padding: 10px; border: 2px solid;` with content-box. How wide is it?",
      "Add both sides of padding and border.",
      "300 + 20 + 4 = 324px."
    ],
    [
      "Why do the columns wrap?",
      "Two divs have `width: 50%; padding: 16px;` and the second drops below the first. Why, and what is the fix?",
      "What does width measure by default?",
      "With content-box, each is 50% plus 32px, so together they exceed 100%. Use box-sizing: border-box (or flex with gap)."
    ],
    [
      "Where did the margin go?",
      "Two stacked paragraphs have `margin-bottom: 30px` and `margin-top: 20px`. How far apart are they?",
      "Vertical margins collapse.",
      "30px, the larger of the two, not 50px."
    ]
  ],
  myths: [
    ["width always sets the full visible width.", "With the default content-box it sets only the content; padding and border are added."],
    ["border-box includes margin.", "Margin is never included in width."],
    ["Margins always add up.", "Adjacent vertical margins collapse to the larger one."],
    ["Padding shows the parent's background.", "Padding shows the element's own background; margin is transparent."],
    ["Flex children have collapsing margins.", "Margins do not collapse in flex or grid layouts."]
  ],
  mistakes: [
    "Forgetting the border-box reset.",
    "Adding padding to width: 100% elements with content-box.",
    "Expecting vertical margins to add up.",
    "Setting width or vertical margin on inline elements.",
    "Using margins between flex items instead of gap."
  ],
  say: "Every element is a box with four layers: content in the middle, padding inside the border showing the element's background, the border, and margin outside that pushes neighbours away. box-sizing decides what width measures. With the default content-box, width is only the content, so width 200px with 20px padding and a 5px border is 250px wide. With border-box, width includes padding and border, so it stays 200px and the content shrinks to 150px; margin is never included. Because border-box matches how we think about sizes, most projects apply it to everything with a universal reset. I also mention margin collapse: adjacent vertical margins between blocks, or between a parent and first child with nothing separating them, collapse to the larger value, which doesn't happen in flex or grid, and gap avoids it entirely.",
  follow: [
    "Close with: border-box everywhere, gap for spacing, and DevTools to see the layers.",
    ["Why include ::before and ::after in the reset?", "Pseudo-elements are boxes too and do not inherit box-sizing unless you set it."],
    ["How do you stop a margin leaking out of a parent?", "Give the parent padding or a border, or use display: flow-root (or make it a flex or grid container)."],
    ["Does padding affect background?", "Yes, the background extends under padding (and border, by default), not under margin."],
    ["What are logical properties?", "Properties like padding-inline-start that follow writing direction instead of fixed left/right."]
  ],
  check: [
    ["What are the four layers of the box model?", "Content, padding, border and margin."],
    ["With border-box, does width include padding and border?", "Yes (but never margin)."]
  ],
  quiz: [
    ["width 200, padding 20, border 5, content-box: total width?", "250px."],
    ["Same with border-box: content width?", "150px."],
    ["What is the default box-sizing?", "content-box."],
    ["Two stacked blocks have 30px and 20px vertical margins between them. Gap?", "30px."]
  ],
  keys: [
    "Content, padding, border, margin: inside to outside.",
    "content-box: width is content only; border-box: width includes padding and border.",
    "Apply border-box globally.",
    "Vertical margins collapse; flex/grid gap avoids it."
  ],
  moreKeys: [
    "Margin is never part of width.",
    "Use DevTools' box diagram to debug spacing."
  ],
  rule: "Set border-box everywhere, and measure what you see.",
  portal: {
    good: [
      "Box model: content, padding, border, margin; content-box width = content only, border-box width includes padding and border.",
      "Use a global border-box reset; vertical margins collapse (not in flex/grid); prefer gap."
    ],
    code: {
      lang: "css",
      tags: ["css", "box model", "box-sizing"],
      src: "*, *::before, *::after {\n  box-sizing: border-box;\n}"
    }
  }
});
