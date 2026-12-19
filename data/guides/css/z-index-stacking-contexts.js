registerGuide("z-index-stacking-contexts", {
  id: "z-index-stacking-contexts",
  track: "css",
  order: 8,
  level: "Medium",
  title: "Debugging \"z-index: 9999 does not work\" (stacking contexts)",
  concepts: ["css", "z-index", "stacking context", "layering", "modals", "top layer"],
  goal: "You will be able to explain why a huge z-index sometimes has no effect, what a stacking context is in plain words, which CSS properties create one, and how to fix layering bugs properly: moving overlays out with a portal, using `isolation: isolate`, a small z-index scale, or the browser's top layer with `<dialog>` and the Popover API.",
  expects: "Interviewers ask this because almost everyone has hit it. The key insight is that z-index only competes inside the same stacking context, like page numbers inside separate chapters. Name common context creators (transform, opacity, filter, position with z-index), show how to find the culprit, and give clean fixes instead of bigger numbers.",
  ask: [
    "Why can an element with `z-index: 9999` appear behind one with `z-index: 1`?",
    "What is a stacking context, and what creates one?",
    "A dropdown inside a card with `transform` is hidden behind the next card. How do you fix it?",
    "How do `<dialog>` and popovers avoid z-index problems entirely?"
  ],
  words: [
    ["z-index", "A number that controls which positioned elements appear in front of others. Higher numbers are in front, but only among siblings in the same stacking context."],
    ["Positioned element", "An element with `position` other than `static` (relative, absolute, fixed, sticky). z-index also works on flex and grid items."],
    ["Stacking context", "A self-contained layer group. Everything inside it is stacked together and then placed as one unit among its neighbours."],
    ["Root stacking context", "The one created by the html element; the page's top-level layering."],
    ["Context creators", "Properties that start a new stacking context, such as `position` with a z-index, `opacity` below 1, `transform`, `filter`, `isolation: isolate` and `position: fixed`."],
    ["Painting order", "The default order elements are drawn in when z-index does not decide: later in the HTML paints on top."],
    ["isolation: isolate", "Creates a stacking context on purpose, without side effects, so a component's internal z-indexes cannot leak out."],
    ["Portal", "Rendering an element, such as a modal or dropdown, at the end of `<body>` instead of deep inside the component tree, so it escapes parent stacking contexts."],
    ["Top layer", "A special browser layer above everything else, used by `<dialog>` opened with `showModal()`, popovers and fullscreen elements. z-index does not apply to it."],
    ["Popover API", "The `popover` attribute and `popovertarget` let you show menus and tooltips in the top layer with no JavaScript positioning tricks for layering."],
    ["z-index scale", "A small agreed set of values (for example dropdown 100, sticky header 200, modal 1000) so teams stop escalating numbers."],
    ["Layers panel", "DevTools tools (Chrome's Layers panel, Edge's 3D View) that show how the page is split into stacking and compositing layers."]
  ],
  like: [
    "Page numbers inside separate chapters",
    "Imagine two chapters stapled together, chapter A on top of chapter B. Page 9999 of chapter B is still under page 1 of chapter A, because the whole of chapter B is beneath chapter A. z-index is the page number; a stacking context is a chapter. To get a page on top, you must move it into the top chapter, or out of the book entirely.",
    [
      ["z-index", "A page number, only meaningful within its chapter."],
      ["Stacking context", "A stapled chapter that moves as one unit."],
      ["transform or opacity on a parent", "Accidentally stapling a new chapter."],
      ["Portal or top layer", "Taking the page out and putting it on top of the whole book."]
    ]
  ],
  flow: [
    "1. Check the element is positioned (or a flex or grid item) so z-index applies",
    "2. Walk up its ancestors and find which one creates a stacking context",
    "3. Compare at that level: the ancestor's context loses to its sibling",
    "4. Fix: remove the accidental context, raise the ancestor, or move the overlay out (portal)",
    "5. Prefer the top layer (dialog, popover) for modals and menus; agree a z-index scale"
  ],
  who: ["only within a context", "context creators", "find the ancestor", "portal out", "top layer"],
  read: "z-index only compares elements inside the same stacking context. If a parent has `transform`, `opacity` below 1, `filter`, or `position` with a z-index, its children can never rise above that parent's siblings, however big their z-index. Find the ancestor that creates the context, then remove it, isolate deliberately, move the overlay to the body with a portal, or use the top layer.",
  explain: [
    "First, z-index only works on positioned elements (position relative, absolute, fixed or sticky) and on flex and grid items. If the element is `position: static`, z-index does nothing. But the famous bug is different: a dropdown has `position: absolute; z-index: 9999`, yet it appears behind the next card, which has no z-index at all. The reason is stacking contexts.",
    "A stacking context is a group of elements that is layered as one unit. Inside it, children are ordered by z-index. Then the whole group is placed among its neighbours using the group's own position in the outer context. So if the dropdown lives inside a card, and that card creates a stacking context, the dropdown's 9999 only competes with things inside that card. The card itself is ordered against the next card, and if the next card comes later in the HTML, it paints on top, dropdown and all. Many properties create a stacking context, often by accident: `transform` (even `translateZ(0)` added for animation), `opacity` below 1, `filter`, `backdrop-filter`, `will-change: transform`, `position: fixed` or `sticky`, `position` with any z-index other than auto, `isolation: isolate`, `contain: paint` and `mix-blend-mode`.",
    "To debug, select the hidden element and walk up its ancestors in DevTools, looking for those properties. Fixes, from best to worst: for modals and menus, use the browser's top layer, `<dialog>` with `showModal()` or the `popover` attribute, which sits above everything with no z-index at all. Otherwise render the overlay in a portal at the end of `<body>`, so no ancestor traps it. Remove the accidental context (for example a leftover `transform`), or give the trapping ancestor a higher z-index than its siblings. Use `isolation: isolate` on components so their internal z-indexes never leak out, and agree a small z-index scale so nobody needs 9999."
  ],
  steps: [
    [
      "Confirm z-index applies",
      "Check the element has `position: relative/absolute/fixed/sticky` or is a flex or grid item. If it is static, z-index is ignored.",
      "DevTools may grey out z-index when it has no effect."
    ],
    [
      "Find the trapping ancestor",
      "Select the element and go up the tree. Look for transform, opacity < 1, filter, backdrop-filter, will-change, position with z-index, position fixed or sticky, isolation, contain, mix-blend-mode.",
      "The first ancestor with one of these is the 'chapter' your element is stuck in."
    ],
    [
      "Compare at the right level",
      "The element's z-index only matters inside that ancestor. Compare the ancestor with the element that covers it: which has the higher z-index in their shared context, or which comes later in the HTML?",
      "This explains why 9999 loses to a sibling with no z-index that comes later."
    ],
    [
      "Use the top layer for modals and menus",
      "`<dialog>` opened with `dialog.showModal()` and elements with the `popover` attribute render in the browser's top layer, above everything, regardless of ancestors.",
      "They also give you focus handling and Escape to close for free."
    ],
    [
      "Otherwise, portal the overlay out",
      "In React, render dropdowns and modals with `createPortal(content, document.body)`. Position them with JavaScript (or CSS anchor positioning where supported) relative to the trigger.",
      "Removing the overlay from the trapping ancestor solves the layering for good."
    ],
    [
      "Prevent the problem",
      "Add `isolation: isolate` to component roots that use z-index internally, remove transforms left over from animations, and use a documented scale: base 0, dropdown 100, sticky 200, overlay 900, modal 1000, toast 1100.",
      "A scale stops the 'z-index: 99999999' arms race."
    ]
  ],
  detail: {
    gives: "Overlays that always appear where they should, components that cannot accidentally cover each other, and no more escalating z-index numbers.",
    not: "A bigger z-index never escapes a stacking context. If the parent is trapped, the child is trapped too."
  },
  tables: [
    {
      at: 2,
      title: "Properties that create a stacking context",
      head: ["Property", "Common accidental source"],
      rows: [
        ["position (relative/absolute) with z-index not auto", "Any positioned card with z-index: 1"],
        ["position: fixed or sticky", "Sticky headers"],
        ["opacity less than 1", "Fade-in animations"],
        ["transform, filter, backdrop-filter, perspective", "translate animations, blur effects, translateZ(0) hacks"],
        ["will-change: transform or opacity", "Performance hints left in place"],
        ["isolation: isolate", "Deliberate component isolation"],
        ["contain: paint / layout, container-type", "Performance and container queries"],
        ["mix-blend-mode not normal", "Design effects"]
      ],
      note: "Flex and grid items with a z-index other than auto also create one."
    },
    {
      at: 4,
      title: "Fixes, best first",
      head: ["Fix", "When"],
      rows: [
        ["Top layer: dialog.showModal() or popover", "Modals, menus, tooltips"],
        ["Portal to document.body", "Custom overlays and dropdowns"],
        ["Remove the accidental context", "Leftover transform, opacity or will-change"],
        ["Raise the trapping ancestor's z-index", "Simple, local cases"],
        ["isolation: isolate on components", "Prevent internal z-indexes leaking out"]
      ],
      note: "Increasing the child's z-index is never a fix for a stacking context problem."
    }
  ],
  more: {
    3: {
      how: "Model how stacking contexts compare: siblings are compared first, and children only compete inside their parent:",
      lang: "js",
      code: "const cards = [\n  { name: 'card A', z: 0, order: 1, child: { name: 'dropdown', z: 9999 } },\n  { name: 'card B', z: 0, order: 2 },\n];\nconst onTop = [...cards].sort((a, b) => a.z - b.z || a.order - b.order).at(-1);\nconsole.log('top card:', onTop.name);\nconsole.log('dropdown visible above card B?', onTop.name === 'card A');",
      out: "top card: card B\ndropdown visible above card B? false",
      see: "Card A's dropdown has z-index 9999, but only card A and card B are compared at the outer level, and card B comes later."
    }
  },
  staff: [
    "Once you're comfortable with stacking contexts, standardise overlays on the top layer (dialog, popover) or a single portal root, so no feature team fights layering locally.",
    "Publish the z-index scale as design tokens and lint for raw z-index numbers outside it.",
    "Audit performance hints: `will-change` and `translateZ(0)` create stacking contexts and extra GPU layers; remove them when animations end.",
    "Test overlays inside the trickiest containers (sticky headers, transformed carousels, scroll containers) as part of the component library's visual tests."
  ],
  deeper: {
    titles: [
      "Top layer or one portal root for all overlays",
      "z-index tokens and linting",
      "Performance hints that create contexts",
      "Visual tests for overlays in tricky containers"
    ],
    next: ["specificity", "flexbox-grid-centering", "semantic-html-landmarks"]
  },
  practice: {
    title: "Debug a hidden dropdown",
    after: 2,
    points: [
      ["Applies?", "Is the dropdown positioned?"],
      ["Trap", "Which ancestor has transform, opacity or position with z-index?"],
      ["Fix", "Popover or portal, or remove the accidental context."]
    ]
  },
  senior: {
    layers: {
      title: "z-index problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["z-index has no effect at all", "Element is position: static (not a flex/grid item)", "position: relative or make it a flex/grid item"],
        ["Dropdown hidden behind next card", "Card creates a stacking context (transform, opacity)", "Popover/portal or remove the context"],
        ["Modal behind a sticky header", "Modal rendered inside a lower context", "dialog.showModal() or portal to body"],
        ["Tooltip appears under a carousel", "Carousel uses transform", "Popover API or portal"],
        ["Numbers keep escalating", "No shared scale", "Documented z-index tokens"]
      ],
      note: "Ask 'which context is it in?' before touching the number."
    },
    groups: [
      [
        "Default painting order (no z-index)",
        [
          ["Later wins", "Elements later in the HTML paint on top of earlier ones."],
          ["Positioned on top", "Positioned elements paint above non-positioned ones at the same level."]
        ]
      ]
    ],
    measure: [
      "Use Chrome's Layers panel or Edge's 3D View to see stacking and compositing layers."
    ],
    code: {
      lang: "js",
      src: "const scale = { dropdown: 100, sticky: 200, overlay: 900, modal: 1000, toast: 1100 };\nconsole.log('modal above sticky header?', scale.modal > scale.sticky);",
      see: "`modal above sticky header? true`. A small shared scale replaces guesswork, as long as elements share a context."
    },
    add: "A strong answer explains that z-index only competes within a stacking context, lists common accidental creators like transform and opacity, finds the trapping ancestor, and fixes with the top layer, portals, removing accidental contexts, isolation and a shared scale."
  },
  sources: [
    ["MDN: Stacking context", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context"],
    ["MDN: z-index", "https://developer.mozilla.org/en-US/docs/Web/CSS/z-index"],
    ["MDN: Popover API", "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API"]
  ],
  code: `/* The bug */
.card {
  transform: translateY(0);     /* left over from a hover animation: creates a stacking context */
}
.card .dropdown {
  position: absolute;
  z-index: 9999;                /* only competes inside .card */
}
/* The next .card comes later in the HTML, so it paints over the dropdown */

/* Fix 1: remove the accidental context (only transform on hover) */
.card:hover { transform: translateY(-2px); }

/* Fix 2: raise the trapping ancestor while its menu is open */
.card.menu-open { position: relative; z-index: 10; }

/* Fix 3: isolate components on purpose */
.product-grid { isolation: isolate; }  /* internal z-indexes cannot leak out */

/* Fix 4 (best for menus and modals): the top layer, no z-index needed */
/* HTML:
   <button popovertarget="sort-menu">Sort</button>
   <div id="sort-menu" popover>…menu…</div>

   <dialog id="confirm">…</dialog>
   <script>document.getElementById('confirm').showModal();</script>
*/

/* A shared scale instead of 9999 */
:root {
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 900;
  --z-modal: 1000;
  --z-toast: 1100;
}
.site-header { position: sticky; top: 0; z-index: var(--z-sticky); }`,
  walk: [
    "The leftover `transform` on `.card` creates a stacking context, trapping the dropdown inside the card.",
    "Fix 1 applies the transform only on hover, so the card does not create a context the rest of the time.",
    "Fix 2 raises the whole card above its siblings while its menu is open.",
    "Fix 3 uses `isolation: isolate` to keep a component's internal layering private.",
    "Fix 4 uses the popover attribute and `<dialog>` with `showModal()`, which render in the top layer above everything.",
    "Custom properties define a small z-index scale that the sticky header (and everything else) uses."
  ],
  blocks: {
    main: ["css", "Stacking context bug and four fixes, plus a z-index scale"],
    intro: "Model the comparison that makes 9999 lose:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Children only compete inside their parent",
        src: "const cards = [\n  { name: 'card A', z: 0, order: 1, child: { name: 'dropdown', z: 9999 } },\n  { name: 'card B', z: 0, order: 2 },\n];\n// At the outer level only the cards are compared: z-index, then HTML order\nconst onTop = [...cards].sort((a, b) => a.z - b.z || a.order - b.order).at(-1);\nconsole.log('top card:', onTop.name);\nconsole.log('dropdown visible above card B?', onTop.name === 'card A');",
        out: "top card: card B\ndropdown visible above card B? false",
        notes: [
          "The dropdown's 9999 never enters the outer comparison, because card A is a stacking context."
        ]
      },
      {
        lang: "jsx",
        title: "Portal a dropdown out of the trap (React)",
        src: "import { createPortal } from 'react-dom';\n\nfunction Dropdown({ open, children, style }) {\n  if (!open) return null;\n  // Rendered at the end of <body>, outside any transformed ancestor\n  return createPortal(<div className=\"dropdown\" style={style}>{children}</div>, document.body);\n}",
        notes: [
          "You then position it relative to the trigger with getBoundingClientRect or CSS anchor positioning."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "parent", label: "Parent card has transform/opacity (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "z", label: "Dropdown z-index", min: 1, max: 9999, value: 9999 },
      { id: "fix", label: "Fix (0 none, 1 portal or popover)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.fix) return "<b style='color:#4ade80'>Visible.</b> The dropdown is outside the card (portal) or in the top layer (popover).";
      if (v.parent) return `<b style='color:#f87171'>Hidden.</b> z-index ${v.z} only competes inside the card; the next card paints on top.`;
      return `<b style='color:#4ade80'>Visible.</b> No trapping context, so z-index ${v.z} competes with the other cards directly.`;
    }
  },
  exercises: [
    [
      "Why is it behind?",
      "A tooltip with `z-index: 1000` inside a carousel slide appears behind the next section. The slide has `transform: translateX(0)`. Explain.",
      "What does transform create?",
      "The transform creates a stacking context, so the tooltip's z-index only competes inside the slide. The slide as a whole sits below the next section."
    ],
    [
      "Pick the best fix",
      "A confirmation modal sometimes appears behind a sticky header. What is the most robust fix?",
      "Which layer is above everything?",
      "Use `<dialog>` with `showModal()` (top layer), or render the modal in a portal on document.body."
    ],
    [
      "z-index ignored",
      "A badge with `z-index: 5` does nothing; it has no position set and its parent is a normal block. Why?",
      "Where does z-index apply?",
      "z-index needs a positioned element (or a flex/grid item). Add `position: relative`."
    ]
  ],
  myths: [
    ["A big enough z-index always wins.", "It only wins inside its own stacking context."],
    ["Only z-index creates stacking contexts.", "transform, opacity, filter, position fixed or sticky, isolation and more also do."],
    ["z-index works on any element.", "It needs positioning, or the element must be a flex or grid item."],
    ["translateZ(0) is a harmless performance trick.", "It creates a stacking context and a GPU layer."],
    ["Modals need huge z-index values.", "<dialog> with showModal() uses the top layer, no z-index needed."]
  ],
  mistakes: [
    "Escalating z-index numbers instead of finding the context.",
    "Leaving transform or will-change on elements permanently.",
    "Rendering modals deep inside transformed or sticky containers.",
    "No shared z-index scale.",
    "Forgetting z-index needs positioning."
  ],
  say: "z-index only compares elements within the same stacking context. A stacking context is a group layered as one unit: its children are ordered inside it by z-index, then the whole group is placed among its siblings. So a dropdown with z-index 9999 inside a card that creates a context can still sit behind the next card, which comes later in the HTML. Contexts are often created by accident: transform, even translateZ(0), opacity below 1, filter, will-change, position fixed or sticky, position with a z-index, isolation and contain. First I check z-index applies at all, since it needs positioning or a flex or grid item, then walk up the ancestors to find the trapping one. The best fixes are the top layer, dialog.showModal() or the popover attribute, which sit above everything, or a portal to document.body; otherwise I remove the accidental context or raise the ancestor. I use isolation: isolate for components and a small z-index token scale to stop number escalation.",
  follow: [
    "Close with: find the chapter the page is in; a bigger page number never helps.",
    ["What is CSS anchor positioning?", "A newer CSS feature that positions an element relative to another (an anchor), useful for popovers and tooltips without JavaScript measurement."],
    ["Does position: relative alone create a stacking context?", "No, only with a z-index other than auto (fixed and sticky always do)."],
    ["Why does a dialog in the top layer ignore z-index?", "The top layer is rendered above the entire document, outside normal stacking."],
    ["How does isolation: isolate help?", "It creates a context without visual side effects, so a component's internal z-indexes cannot interact with the rest of the page."]
  ],
  check: [
    ["Why can z-index 9999 lose to z-index 1?", "They are in different stacking contexts; the 9999 element's ancestor context is below the other element."],
    ["Name three properties that create a stacking context.", "Any three of: transform, opacity < 1, filter, position fixed/sticky, position with z-index, isolation: isolate, will-change, contain, mix-blend-mode."]
  ],
  quiz: [
    ["Which elements does z-index apply to?", "Positioned elements and flex or grid items."],
    ["How do you put a modal above everything without z-index?", "<dialog> with showModal() (the top layer)."],
    ["What does createPortal help with?", "Rendering overlays outside trapping ancestors, at document.body."],
    ["What property creates a stacking context on purpose with no side effects?", "isolation: isolate."]
  ],
  keys: [
    "z-index only competes inside a stacking context.",
    "transform, opacity, filter, fixed/sticky and positioned z-index create contexts.",
    "Find the trapping ancestor; never just raise the number.",
    "Use the top layer or portals for overlays, isolation and a z-index scale to prevent issues."
  ],
  moreKeys: [
    "z-index needs positioning or a flex/grid parent.",
    "Remove leftover transforms and will-change."
  ],
  rule: "Find the context first; the number only matters inside it.",
  portal: {
    good: [
      "z-index only competes inside a stacking context; transform, opacity<1, filter, will-change, fixed/sticky and positioned z-index create contexts.",
      "Fix with top layer (dialog.showModal(), popover) or a portal to body, remove accidental contexts, isolation: isolate, and a z-index scale."
    ],
    code: {
      lang: "html",
      tags: ["css", "z-index", "stacking context"],
      src: "<button popovertarget=\"menu\">Sort</button>\n<div id=\"menu\" popover>…</div>"
    }
  }
});
