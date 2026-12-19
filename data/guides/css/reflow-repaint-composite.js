registerGuide("reflow-repaint-composite", {
  id: "reflow-repaint-composite",
  track: "css",
  order: 10,
  level: "Medium",
  title: "Reflow vs repaint vs composite, and fixing layout thrashing",
  concepts: ["css", "rendering pipeline", "performance", "layout thrashing", "animation"],
  goal: "You will be able to explain the steps a browser takes to draw a change on screen (style, layout, paint, composite), which CSS changes trigger which steps, why reading layout values in a loop while writing styles makes pages janky (layout thrashing), and how to fix it by batching reads and writes and animating transform and opacity.",
  expects: "Interviewers want the pipeline explained simply, a clear mapping from properties to cost (width triggers layout, colour triggers paint, transform usually only composite), a concrete thrashing example with its fix, and how you would confirm it in the Performance panel.",
  ask: [
    "What is the difference between reflow (layout), repaint and composite?",
    "Which properties are cheapest to animate, and why?",
    "What is layout thrashing, and how do you fix it?",
    "How do you find these problems in DevTools?"
  ],
  words: [
    ["Rendering pipeline", "The steps the browser runs to turn HTML and CSS changes into pixels: style, layout, paint, composite."],
    ["Style recalculation", "Working out which CSS rules apply to which elements after something changes."],
    ["Layout (reflow)", "Calculating the size and position of every affected element. Expensive because one change can move many elements."],
    ["Paint (repaint)", "Filling in pixels: text, colours, borders, shadows, images, for the areas that changed."],
    ["Composite", "Combining already-painted layers into the final image, often on the GPU. Cheap."],
    ["Compositor-only properties", "transform and opacity, which can usually change without layout or paint, just recompositing."],
    ["Forced synchronous layout", "When JavaScript reads a layout value (like offsetHeight) after changing styles, the browser must run layout immediately to give a correct answer."],
    ["Layout thrashing", "Repeatedly writing styles and then reading layout in a loop, forcing many layouts in one frame instead of one."],
    ["Frame budget", "At 60 frames per second, about 16 ms per frame, of which roughly 10 ms is available for your work."],
    ["requestAnimationFrame", "Runs a callback just before the next frame is drawn; the right place for visual updates."],
    ["Layer", "A part of the page painted separately so it can move independently, for example an element being transformed."],
    ["Performance panel", "The DevTools recording that shows each frame's scripting, style, layout, paint and composite time."]
  ],
  like: [
    "Rearranging furniture versus repainting versus sliding a picture",
    "Moving a wall (layout) means every room's furniture might need to move: slow. Repainting a wall (paint) is a smaller job, but you still need a painter. Sliding a framed picture along a rail (composite) is quick, because nothing else changes. Layout thrashing is measuring the room again after every single piece of furniture you move, instead of planning all the moves first.",
    [
      ["Layout", "Moving walls: everything around may shift."],
      ["Paint", "Repainting a wall."],
      ["Composite", "Sliding a picture already hanging on a rail."],
      ["Layout thrashing", "Re-measuring the room after every small move."]
    ]
  ],
  flow: [
    "1. JavaScript or CSS changes something",
    "2. Style: which rules apply now?",
    "3. Layout: sizes and positions (skipped if geometry did not change)",
    "4. Paint: pixels for changed areas (skipped if appearance did not change)",
    "5. Composite: layers combined into the frame"
  ],
  who: ["style", "layout", "paint", "composite", "batch reads and writes"],
  read: "Changing size or position triggers layout, then paint, then composite. Changing colours or shadows skips layout but repaints. Changing transform or opacity usually only recomposites, which is why they are best for animation. Layout thrashing happens when code alternates writing styles and reading layout; read everything first, then write.",
  explain: [
    "When something on a page changes, the browser runs a pipeline to update the screen. First it recalculates styles. Then it runs layout (often called reflow): working out the size and position of elements. Then paint: drawing pixels for the parts that look different. Finally composite: combining painted layers into the final frame, usually on the GPU. Each step is only needed if the change affects it. Changing `width`, `height`, `margin`, `top` or font size changes geometry, so layout, paint and composite all run. Changing `color`, `background` or `box-shadow` does not move anything, so layout is skipped but paint runs. Changing `transform` or `opacity` on an element that has its own layer can skip both layout and paint and only recomposite, which is why smooth animations use them.",
    "Layout thrashing is a JavaScript problem. The browser normally batches style changes and runs layout once per frame. But if your code changes a style and then immediately reads a layout value, such as `offsetHeight` or `getBoundingClientRect()`, the browser must run layout right away to give a correct answer. Do this inside a loop, write, read, write, read, and you force a layout on every iteration. With 100 items, that is 100 layouts in one frame instead of one, and the page stutters.",
    "The fix is to batch: read all the values you need first, then make all the writes. Do visual updates inside `requestAnimationFrame` so they line up with the frame. Animate `transform` and `opacity` instead of `left`, `top` or `width`. Use DevTools' Performance panel to confirm: long purple 'Layout' blocks, often with a warning about forced reflow pointing to the line of JavaScript responsible, are the tell-tale sign."
  ],
  steps: [
    [
      "Know what each property costs",
      "Geometry (width, height, margin, padding, top, left, font-size) triggers layout. Appearance only (color, background, box-shadow, border-radius) triggers paint. transform and opacity are usually composite only.",
      "csstriggers-style tables are a good reference, but always measure in your browser."
    ],
    [
      "Animate transform and opacity",
      "Instead of animating `left: 0 → 300px`, animate `transform: translateX(300px)`. Instead of `height` for expand effects, consider `transform: scaleY()` or the newer `interpolate-size` where supported, or animate `grid-template-rows` from 0fr to 1fr.",
      "Compositor animations stay smooth even when the main thread is busy."
    ],
    [
      "Spot layout thrashing",
      "Look for loops that set a style and read a layout property: `el.style.height = ...; total += el.offsetHeight;`. Layout-reading properties include offsetWidth/Height/Top, clientWidth, scrollTop, getBoundingClientRect() and getComputedStyle().",
      "Each read after a write forces a fresh layout."
    ],
    [
      "Batch reads, then writes",
      "First loop: read all measurements into an array. Second loop: apply all style changes. Or schedule writes in `requestAnimationFrame`.",
      "Libraries such as fastdom formalise this pattern."
    ],
    [
      "Measure in the Performance panel",
      "Record while reproducing the jank. Look for long tasks, purple Layout blocks and 'Forced reflow' warnings, and click through to the JavaScript line. Enable Rendering > Paint flashing to see repaint areas.",
      "Compare before and after the fix; aim for frames under 16 ms."
    ],
    [
      "Reduce the area affected",
      "Use `contain: layout paint` or `content-visibility: auto` for independent sections so changes inside them do not trigger work across the whole page.",
      "Smaller layout and paint areas make every update cheaper."
    ]
  ],
  detail: {
    gives: "Smooth animations and interactions, fewer janky frames, and better Interaction to Next Paint scores.",
    not: "transform and opacity are not always free: very large layers use GPU memory, and promoting too many elements to layers costs performance too."
  },
  tables: [
    {
      at: 1,
      title: "What each kind of change triggers",
      head: ["Change", "Layout", "Paint", "Composite"],
      rows: [
        ["width, height, margin, top, font-size", "Yes", "Yes", "Yes"],
        ["color, background, box-shadow", "No", "Yes", "Yes"],
        ["transform, opacity (on its own layer)", "No", "No", "Yes"],
        ["Adding or removing elements", "Yes", "Yes", "Yes"]
      ],
      note: "Exact behaviour can vary by browser and situation; confirm with the Performance panel."
    },
    {
      at: 4,
      title: "Thrashing versus batching (100 items)",
      head: ["Pattern", "Forced layouts per frame"],
      rows: [
        ["Write, read, write, read in one loop", "About 100"],
        ["Read all, then write all", "1"],
        ["Writes in requestAnimationFrame, reads before", "1"]
      ],
      note: "A single layout of a big page can take several milliseconds; 100 of them blow the frame budget."
    }
  ],
  more: {
    4: {
      how: "Count forced layouts: a read after a write forces one, a read with no pending write is free:",
      lang: "js",
      code: "function countLayouts(ops) {\n  let dirty = false, layouts = 0;\n  for (const op of ops) {\n    if (op === 'write') dirty = true;\n    if (op === 'read' && dirty) { layouts++; dirty = false; }\n  }\n  return layouts;\n}\nconst items = 100;\nconst interleaved = Array.from({ length: items }, () => ['write', 'read']).flat();\nconst batched = [...Array(items).fill('read'), ...Array(items).fill('write')];\nconsole.log('interleaved:', countLayouts(interleaved), 'forced layouts');\nconsole.log('batched:', countLayouts(batched), 'forced layouts');",
      out: "interleaved: 100 forced layouts\nbatched: 0 forced layouts",
      see: "Batched code forces none during the loop; the browser does one normal layout before the next frame."
    }
  },
  staff: [
    "Once you're comfortable with the pipeline, set animation guidelines for the team: transform and opacity only, durations and easing tokens, and prefers-reduced-motion support.",
    "Watch INP in the field: layout thrashing in click handlers is a common cause of slow interactions, and the fix is usually batching or moving measurements earlier.",
    "Use containment (`contain`, `content-visibility`) on large independent sections like long lists or off-screen content to shrink layout and paint work.",
    "Avoid blanket layer promotion (`will-change` everywhere); each layer costs memory, especially on low-end phones."
  ],
  deeper: {
    titles: [
      "Team animation guidelines",
      "Thrashing as a cause of poor INP",
      "Containment to shrink work",
      "The cost of too many layers"
    ],
    next: ["z-index-stacking-contexts", "inp-5000-filter-optimization", "page-load"]
  },
  practice: {
    title: "Find the forced reflow",
    after: 5,
    points: [
      ["Record", "Performance panel while the jank happens."],
      ["Look", "Purple Layout blocks with 'Forced reflow' warnings."],
      ["Fix", "Read first, then write; animate transform."]
    ]
  },
  senior: {
    layers: {
      title: "Rendering performance problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Janky slide-in animation", "Animating left or width", "Animate transform"],
        ["Stutter when resizing a list of cards", "Write/read loop (thrashing)", "Batch reads, then writes"],
        ["Slow click on a big page", "Layout across the whole document", "Containment, smaller DOM, batch DOM changes"],
        ["Large paint areas on hover", "box-shadow changes on many elements", "Animate opacity of a pseudo-element shadow"],
        ["High memory on mobile", "Too many promoted layers", "Remove unnecessary will-change"]
      ],
      note: "Measure first; the Performance panel shows which step is expensive."
    },
    groups: [
      [
        "Layout-reading APIs",
        [
          ["Element", "offsetWidth/Height/Top/Left, clientWidth, scrollTop, getBoundingClientRect()."],
          ["Window", "getComputedStyle(), innerWidth, scrollY."]
        ]
      ]
    ],
    measure: [
      "Frame times and Layout/Paint durations in the Performance panel.",
      "Field INP for pages with heavy interactions."
    ],
    code: {
      lang: "js",
      src: "const frameBudget = 16.7;\nconst layoutCost = 2.5;\nconsole.log('layouts that fit in one frame:', Math.floor(frameBudget / layoutCost));",
      see: "`layouts that fit in one frame: 6`. With thrashing, 100 forced layouts would take far longer than one frame."
    },
    add: "A strong answer explains style, layout, paint and composite, maps properties to their cost, animates transform and opacity, identifies and fixes layout thrashing by batching, and confirms with the Performance panel."
  },
  sources: [
    ["web.dev: Rendering performance", "https://web.dev/articles/rendering-performance"],
    ["web.dev: Avoid large, complex layouts and layout thrashing", "https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing"],
    ["web.dev: Stick to compositor-only properties", "https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count"]
  ],
  code: `// BAD: layout thrashing — each read forces a layout because of the previous write
function equaliseHeightsBad(cards) {
  for (const card of cards) {
    card.style.height = 'auto';                 // write
    const h = card.offsetHeight;                // read -> forced layout
    card.style.height = h + 20 + 'px';          // write
  }
}

// GOOD: read everything first, then write everything
function equaliseHeightsGood(cards) {
  cards.forEach((c) => { c.style.height = 'auto'; });          // writes
  const heights = cards.map((c) => c.offsetHeight);            // one layout, then reads
  requestAnimationFrame(() => {
    cards.forEach((c, i) => { c.style.height = heights[i] + 20 + 'px'; }); // writes
  });
}

/* CSS: animate transform and opacity, not left/top/width */
.panel {
  transform: translateX(-100%);
  opacity: 0;
  transition: transform 200ms ease, opacity 200ms ease;
}
.panel.open {
  transform: translateX(0);
  opacity: 1;
}

/* Shrink the work for independent sections */
.comments {
  content-visibility: auto;          /* skip rendering until near the viewport */
  contain-intrinsic-size: auto 800px; /* reserve space so the scrollbar is stable */
}`,
  walk: [
    "`equaliseHeightsBad` writes a style and then reads `offsetHeight` in each loop iteration, forcing a layout every time.",
    "`equaliseHeightsGood` does all the writes, then all the reads (one layout), then schedules the final writes in `requestAnimationFrame`.",
    "The panel slides and fades using transform and opacity, which usually only need compositing.",
    "`content-visibility: auto` lets the browser skip layout and paint for the comments section until it is near the viewport, with `contain-intrinsic-size` reserving space."
  ],
  blocks: {
    main: ["js", "Fixing layout thrashing, compositor-friendly animation and containment"],
    intro: "Count how many layouts each pattern forces:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Interleaved versus batched",
        src: "function countLayouts(ops) {\n  let dirty = false, layouts = 0;\n  for (const op of ops) {\n    if (op === 'write') dirty = true;                       // styles changed\n    if (op === 'read' && dirty) { layouts++; dirty = false; } // read must run layout now\n  }\n  return layouts;\n}\nconst items = 100;\nconst interleaved = Array.from({ length: items }, () => ['write', 'read']).flat();\nconst batched = [...Array(items).fill('read'), ...Array(items).fill('write')];\nconsole.log('interleaved:', countLayouts(interleaved), 'forced layouts');\nconsole.log('batched:', countLayouts(batched), 'forced layouts');",
        out: "interleaved: 100 forced layouts\nbatched: 0 forced layouts",
        notes: [
          "After the batched loop, the browser runs one ordinary layout before the next frame."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "prop", label: "Animated property (0 width/left, 1 background/box-shadow, 2 transform/opacity)", min: 0, max: 2, value: 0 }
    ],
    run: v => [
      "<b style='color:#f87171'>Layout + paint + composite</b> every frame: likely to stutter on busy pages.",
      "<b style='color:#facc15'>Paint + composite</b> every frame: cheaper, but large areas can still be slow.",
      "<b style='color:#4ade80'>Composite only</b> (usually): smooth, even when the main thread is busy."
    ][v.prop]
  },
  exercises: [
    [
      "Which step?",
      "Changing an element's `background-color` on hover triggers which steps?",
      "Does anything move or change size?",
      "Style, paint and composite; layout is skipped because geometry does not change."
    ],
    [
      "Fix the loop",
      "A loop sets `item.style.width` and reads `item.offsetWidth` for 200 items. How do you fix it?",
      "Separate reads from writes.",
      "Read all widths first into an array, then apply all style changes (optionally in requestAnimationFrame)."
    ],
    [
      "Smooth the drawer",
      "A side drawer animates `left: -300px → 0` and stutters on phones. What do you change?",
      "Which properties are compositor-friendly?",
      "Animate `transform: translateX(-100%) → translateX(0)` (plus opacity if needed)."
    ]
  ],
  myths: [
    ["Every style change causes a reflow.", "Only geometry changes do; colour changes only repaint."],
    ["Reading offsetHeight is always cheap.", "After a style change it forces a synchronous layout."],
    ["transform and opacity are completely free.", "They are cheap, but large or many layers cost GPU memory."],
    ["Thrashing is a CSS problem.", "It is caused by JavaScript interleaving style writes and layout reads."],
    ["Adding will-change everywhere speeds things up.", "Too many layers waste memory and can slow the page."]
  ],
  mistakes: [
    "Animating width, height, top or left.",
    "Reading layout inside a loop that writes styles.",
    "Doing visual updates outside requestAnimationFrame.",
    "Leaving will-change on permanently.",
    "Guessing instead of recording a performance profile."
  ],
  say: "When something changes, the browser recalculates styles, runs layout to compute sizes and positions, paints pixels for changed areas, then composites layers into the frame. Each step runs only if needed: geometry changes like width, margin or top trigger layout, paint and composite; appearance changes like colour or box-shadow skip layout but repaint; transform and opacity on their own layer usually only recomposite, which is why I animate them instead of left or width. Layout thrashing is when JavaScript writes a style and then reads a layout value like offsetHeight or getBoundingClientRect in a loop, forcing a synchronous layout every iteration. The fix is to batch: read everything first, then write, with visual writes in requestAnimationFrame. I confirm with the Performance panel, looking for purple layout blocks and forced reflow warnings, and shrink work with containment and content-visibility.",
  follow: [
    "Close with: change as little of the pipeline as possible, and never read layout right after writing styles.",
    ["What does content-visibility: auto do?", "Lets the browser skip rendering work for off-screen content until it nears the viewport."],
    ["Does getComputedStyle force layout?", "Reading some properties (especially layout-related ones) can force style and layout."],
    ["How does this relate to INP?", "Expensive layout in event handlers delays the next paint, which worsens INP."],
    ["Is Paint flashing useful?", "Yes; DevTools Rendering > Paint flashing highlights repainted areas in green."]
  ],
  check: [
    ["What are the steps of the rendering pipeline?", "Style, layout, paint, composite."],
    ["What is layout thrashing?", "Interleaving style writes and layout reads so the browser runs layout many times in one frame."]
  ],
  quiz: [
    ["Which properties are best for animation?", "transform and opacity."],
    ["Does changing color trigger layout?", "No, only paint and composite."],
    ["Name two properties whose reading can force layout.", "Any two of offsetHeight, offsetWidth, clientWidth, scrollTop, getBoundingClientRect()."],
    ["Where should visual DOM writes go?", "In requestAnimationFrame, after reads."]
  ],
  keys: [
    "Pipeline: style, layout, paint, composite.",
    "Geometry triggers layout; appearance triggers paint; transform/opacity usually composite only.",
    "Thrashing: write then read in a loop; fix by reading first, then writing.",
    "Measure in the Performance panel; use containment for big sections."
  ],
  moreKeys: [
    "Animate transform and opacity.",
    "Use will-change sparingly."
  ],
  rule: "Read, then write; animate what only needs compositing.",
  portal: {
    good: [
      "Style -> layout (geometry) -> paint (appearance) -> composite; transform/opacity usually composite-only, so animate them.",
      "Layout thrashing = style write then layout read (offsetHeight, getBoundingClientRect) in a loop; batch reads then writes, rAF for writes."
    ],
    code: {
      lang: "js",
      tags: ["css", "performance", "layout thrashing"],
      src: "const heights = cards.map((c) => c.offsetHeight); // read all\nrequestAnimationFrame(() => cards.forEach((c, i) => { c.style.height = heights[i] + 'px'; })); // write all"
    }
  }
});
