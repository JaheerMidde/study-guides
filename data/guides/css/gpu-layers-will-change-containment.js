registerGuide("gpu-layers-will-change-containment", {
  id: "gpu-layers-will-change-containment",
  track: "css",
  order: 15,
  level: "Hard",
  title: "GPU layers, will-change misuse, and CSS containment",
  concepts: ["css", "performance", "compositing", "will-change", "contain", "content-visibility"],
  goal: "You will be able to explain what compositor (GPU) layers are, why `will-change` and `translateZ(0)` can help an animation but hurt when overused, and how CSS containment (`contain` and `content-visibility`) limits how much of the page the browser must lay out and paint.",
  expects: "This is a senior performance question. Interviewers want a balanced answer: layers make transform and opacity animations smooth, but every layer costs memory and management time, so promote deliberately and briefly. Then show containment as the tool for reducing layout and paint scope, with real examples like long lists and off-screen sections.",
  ask: [
    "What is a compositor layer, and why does it make some animations smoother?",
    "Why can adding `will-change: transform` to many elements make a page slower?",
    "What does `contain: layout paint` do?",
    "When would you use `content-visibility: auto`, and what is its catch?"
  ],
  words: [
    ["Compositor layer", "Part of the page painted into its own image (a texture) so the GPU can move, fade or scale it without repainting."],
    ["Layer promotion", "The browser deciding, or being told, to give an element its own layer."],
    ["will-change", "A hint telling the browser a property is about to change, such as `will-change: transform`, so it can prepare (often by promoting a layer)."],
    ["translateZ(0) hack", "An old trick to force a layer. It works but has the same costs as will-change and creates a stacking context."],
    ["GPU memory", "Each layer uses memory roughly width × height × 4 bytes; large or many layers can exhaust it on phones."],
    ["Layer explosion", "Too many layers, often because promoted elements force overlapping elements to be promoted too."],
    ["CSS containment", "The `contain` property promises the browser that an element's insides do not affect the outside, so work can be limited to that element."],
    ["contain: layout", "Layout changes inside do not affect elements outside, and vice versa."],
    ["contain: paint", "Descendants are not painted outside the element's box, so off-screen elements can skip painting."],
    ["contain: size / inline-size", "The element's size does not depend on its children (needed for container queries)."],
    ["content-visibility: auto", "The browser skips layout and paint for the element's contents while it is off-screen."],
    ["contain-intrinsic-size", "A placeholder size used while content is skipped, so the scrollbar does not jump."]
  ],
  like: [
    "Laminated cards versus a whiteboard, and closed doors",
    "A layer is like drawing part of the picture on a laminated card that you can slide around the whiteboard without redrawing. Handy, but every card costs material, and a whiteboard covered in cards is harder to manage. Containment is closing the doors of rooms: whatever happens in one room does not make you reorganise the whole house.",
    [
      ["Compositor layer", "A laminated card you can slide without redrawing."],
      ["will-change everywhere", "Laminating every scribble: wasteful."],
      ["contain: layout paint", "Closing a room's doors so changes stay inside."],
      ["content-visibility: auto", "Not bothering to tidy rooms nobody is looking into."]
    ]
  ],
  flow: [
    "1. Animate transform and opacity so work can stay on the compositor",
    "2. Promote with will-change only for elements about to animate, then remove it",
    "3. Check layer count and memory in DevTools",
    "4. Use contain on independent widgets to limit layout and paint",
    "5. Use content-visibility: auto with contain-intrinsic-size for long off-screen sections"
  ],
  who: ["layers for motion", "will-change briefly", "memory cost", "contain", "content-visibility"],
  read: "Layers let the GPU move and fade elements without repainting, so promote elements that are about to animate, briefly, with will-change. Too many layers waste memory and slow things down. Containment (`contain`, `content-visibility`) tells the browser parts of the page are independent, so it can skip or limit layout and paint work there.",
  explain: [
    "The browser can paint some elements into their own layers, separate images the GPU can move, scale and fade cheaply. That is why transform and opacity animations are smooth: the element is painted once and the compositor just moves the layer each frame. `will-change: transform` tells the browser in advance that an element will be transformed, so it can create the layer before the animation starts and avoid a stutter on the first frame.",
    "The misuse is promoting everything. Each layer costs GPU memory (roughly width × height × 4 bytes, so a full-screen layer on a phone can be several megabytes), takes time to manage, and creates a stacking context. Putting `will-change: transform` or `translateZ(0)` on every card, or leaving it on permanently, can make scrolling slower and even crash tabs on low-end phones. Overlapping elements can also be promoted automatically to keep painting order correct, which leads to 'layer explosion'. Best practice: add will-change just before an animation (for example on hover or when a menu is about to open) and remove it afterwards, or rely on the browser, which promotes during transform animations anyway.",
    "Containment attacks a different cost: how much of the page the browser recalculates. `contain: layout paint` on a widget promises that nothing inside affects the outside, so a change inside only needs layout and paint inside it. `content-visibility: auto` goes further: while a section is off-screen, the browser skips its layout and paint entirely, which can make initial rendering of long pages much faster. Its catch is that skipped content has no known size, so the scrollbar can jump; set `contain-intrinsic-size: auto 600px` to reserve an estimated size that the browser remembers once it has rendered it."
  ],
  steps: [
    [
      "Animate the right properties",
      "Use transform and opacity for motion. These can run on the compositor without layout or paint.",
      "This alone fixes most janky animations."
    ],
    [
      "Use will-change briefly and specifically",
      "Add `will-change: transform` when an animation is about to start (for example in a hover state of the parent, or via JavaScript right before) and remove it when it ends.",
      "Never put will-change on large numbers of elements or leave it on everything 'just in case'."
    ],
    [
      "Inspect layers",
      "Chrome DevTools: More tools > Layers shows each layer, why it was created and its memory. Rendering > Layer borders draws them on the page.",
      "Look for unexpected layers and large memory totals."
    ],
    [
      "Contain independent widgets",
      "`.widget { contain: layout paint; }` for components like a chat panel, an ad slot or a live ticker that update often but do not affect the rest of the page.",
      "contain: paint also clips content to the element's box, so check overflowing tooltips."
    ],
    [
      "Skip off-screen sections",
      "`.section { content-visibility: auto; contain-intrinsic-size: auto 800px; }` for long pages: product description sections, comment lists, footers.",
      "Measure: initial rendering time should drop noticeably on long pages."
    ],
    [
      "Watch side effects",
      "Layers and containment create stacking contexts and containing blocks; content-visibility content is still accessible to screen readers but find-in-page and anchor links need it to render. Test overlays, sticky elements and in-page search.",
      "Every performance hint changes behaviour slightly; verify after adding it."
    ]
  ],
  detail: {
    gives: "Smooth animations without memory bloat, and faster rendering of long or busy pages by limiting where the browser does layout and paint.",
    not: "None of these fix slow JavaScript. If the main thread is blocked by scripts, layers help only for compositor-driven animations."
  },
  tables: [
    {
      at: 2,
      title: "will-change: good and bad use",
      head: ["Use", "Good or bad", "Why"],
      rows: [
        ["On a drawer just before it slides, removed after", "Good", "Layer ready for the first frame, then freed"],
        ["On every product card permanently", "Bad", "Memory and management cost for no benefit"],
        ["`* { will-change: transform; }`", "Very bad", "Layer explosion, possible crashes on phones"],
        ["translateZ(0) on many elements", "Bad", "Same costs, plus stacking contexts"]
      ],
      note: "Browsers already promote elements during transform and opacity animations."
    },
    {
      at: 5,
      title: "Containment values",
      head: ["Value", "Effect", "Watch out for"],
      rows: [
        ["contain: layout", "Inside layout isolated from outside", "Creates a containing block and stacking context"],
        ["contain: paint", "Descendants not painted outside the box", "Clips overflowing content like tooltips"],
        ["contain: inline-size", "Width independent of children", "Needs width from its parent"],
        ["content-visibility: auto", "Skips rendering while off-screen", "Needs contain-intrinsic-size to avoid scroll jumps"]
      ],
      note: "contain: content is shorthand for layout paint style."
    }
  ],
  more: {
    3: {
      how: "Estimate GPU memory for layers (width × height × 4 bytes, times device pixel ratio squared):",
      lang: "js",
      code: "function layerMB(w, h, dpr = 3) {\n  return +((w * dpr) * (h * dpr) * 4 / (1024 * 1024)).toFixed(1);\n}\nconsole.log('one full-screen layer (390x844):', layerMB(390, 844), 'MB');\nconsole.log('40 promoted cards (360x200):', +(40 * layerMB(360, 200)).toFixed(1), 'MB');",
      out: "one full-screen layer (390x844): 11.3 MB\n40 promoted cards (360x200): 100 MB",
      see: "Promoting dozens of elements on a high-density phone can use around 100 MB of GPU memory."
    }
  },
  staff: [
    "Once you're comfortable with the trade-offs, write team guidance: transform and opacity for animation, will-change only in scoped, temporary cases, and a review of any permanent use.",
    "Use content-visibility on long, content-heavy templates (product pages, articles) and measure rendering time in field data, not just lab tests.",
    "Contain third-party widgets (chat, ads) so their frequent updates do not trigger page-wide layout.",
    "Include low-end Android devices in performance testing; layer memory problems rarely show on developer laptops."
  ],
  deeper: {
    titles: [
      "Team guidance on layers and will-change",
      "content-visibility on long templates",
      "Containing third-party widgets",
      "Testing on low-end devices"
    ],
    next: ["reflow-repaint-composite", "z-index-stacking-contexts", "catalog-5000-dom-gpu-heap"]
  },
  practice: {
    title: "Layer audit",
    after: 3,
    points: [
      ["Layers panel", "Count layers and total memory."],
      ["Search code", "will-change and translateZ(0); remove permanent ones."],
      ["Long page", "Add content-visibility to below-the-fold sections and measure."]
    ]
  },
  senior: {
    layers: {
      title: "Layer and containment problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Scrolling slow, high GPU memory", "will-change on many elements", "Remove; promote only while animating"],
        ["Tab crashes on old phones", "Layer explosion", "Fewer promoted elements, smaller layers"],
        ["First frame of animation stutters", "Layer created at animation start", "Brief will-change just before"],
        ["Tooltip clipped inside widget", "contain: paint clips overflow", "Portal the tooltip or use contain: layout only"],
        ["Scrollbar jumps on long page", "content-visibility without intrinsic size", "contain-intrinsic-size: auto 600px"]
      ],
      note: "Measure in the Layers and Performance panels before and after."
    },
    groups: [
      [
        "Rules of thumb",
        [
          ["Layers", "For things that move; temporary; few."],
          ["Containment", "For things that are independent; long-lived; many."]
        ]
      ]
    ],
    measure: [
      "Layer count and memory (Layers panel).",
      "Rendering time and INP on long pages before and after containment."
    ],
    code: {
      lang: "js",
      src: "const sections = 30;\nconst visible = 3;\nconsole.log('sections rendered at load with content-visibility:', visible, 'of', sections);",
      see: "`sections rendered at load with content-visibility: 3 of 30`. Off-screen sections skip layout and paint until needed."
    },
    add: "A strong answer explains compositor layers and why transform and opacity animate smoothly, uses will-change briefly and specifically, warns about memory and layer explosion, and applies contain and content-visibility to limit layout and paint, with intrinsic sizes and side effects handled."
  },
  sources: [
    ["MDN: will-change", "https://developer.mozilla.org/en-US/docs/Web/CSS/will-change"],
    ["MDN: CSS containment", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Using_CSS_containment"],
    ["web.dev: content-visibility", "https://web.dev/articles/content-visibility"]
  ],
  code: `/* Animate compositor-friendly properties */
.drawer {
  transform: translateX(-100%);
  transition: transform 250ms ease;
}
.drawer.open { transform: translateX(0); }

/* Promote just before the animation: when the user hovers the menu button area */
.menu-area:hover .drawer,
.drawer.opening { will-change: transform; }
/* (remove .opening in JS on transitionend so the layer is freed) */

/* Avoid: permanent, blanket promotion */
/* .card { will-change: transform; } */
/* .card { transform: translateZ(0); } */

/* Contain an independent, frequently updating widget */
.live-ticker {
  contain: layout paint;
}

/* Skip rendering of long below-the-fold sections */
.product-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 800px;   /* reserve space; remembered after first render */
}

// JS: add and remove the hint around the animation
// drawer.classList.add('opening');
// drawer.addEventListener('transitionend', () => drawer.classList.remove('opening'), { once: true });`,
  walk: [
    "The drawer animates transform, which the compositor can handle without layout or paint.",
    "`will-change` is applied only when the menu area is hovered or while the drawer is opening, then removed, so the layer is temporary.",
    "The commented card rules show the blanket promotion to avoid.",
    "`contain: layout paint` keeps the ticker's frequent updates from triggering work elsewhere.",
    "`content-visibility: auto` skips off-screen product sections, with `contain-intrinsic-size` reserving space so the scrollbar stays stable."
  ],
  blocks: {
    main: ["css", "Temporary will-change, containment and content-visibility"],
    intro: "Estimate what promoted layers cost in GPU memory:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Layer memory estimate",
        src: "function layerMB(w, h, dpr = 3) {\n  // physical pixels x 4 bytes per pixel (RGBA)\n  return +((w * dpr) * (h * dpr) * 4 / (1024 * 1024)).toFixed(1);\n}\nconsole.log('one full-screen layer (390x844):', layerMB(390, 844), 'MB');\nconsole.log('40 promoted cards (360x200):', +(40 * layerMB(360, 200)).toFixed(1), 'MB');",
        out: "one full-screen layer (390x844): 11.3 MB\n40 promoted cards (360x200): 100 MB",
        notes: [
          "Real numbers vary by browser and tiling, but the order of magnitude explains the crashes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "promoted", label: "Elements with permanent will-change", min: 0, max: 100, value: 40 },
      { id: "cv", label: "content-visibility on long sections (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const mb = Math.round(v.promoted * 2.5);
      const mem = v.promoted > 10 ? `<b style='color:#f87171'>~${mb} MB of GPU memory</b> for layers` : `<b style='color:#4ade80'>~${mb} MB</b> for layers`;
      const render = v.cv ? 'Initial render skips off-screen sections.' : 'All 30 sections laid out and painted at load.';
      return `${mem}. ${render}`;
    }
  },
  exercises: [
    [
      "Why is scrolling slower?",
      "After adding `will-change: transform` to all 60 product cards 'for performance', scrolling got worse on phones. Why?",
      "What does each promoted layer cost?",
      "Each card became a GPU layer using memory and management time. Remove it; promote only elements about to animate, temporarily."
    ],
    [
      "Speed up a long page",
      "A product page has 20 long sections below the fold, and initial rendering is slow. What CSS can help?",
      "Skip what is off-screen.",
      "content-visibility: auto with contain-intrinsic-size on each section."
    ],
    [
      "Tooltip disappeared",
      "After adding `contain: paint` to a card, its tooltip is cut off at the card's edge. Why?",
      "What does paint containment do to overflow?",
      "contain: paint clips descendants to the element's box. Render the tooltip in a portal or popover, or use contain: layout only."
    ]
  ],
  myths: [
    ["will-change always makes things faster.", "Overuse costs memory and can slow pages down."],
    ["translateZ(0) is a free speed boost.", "It creates layers and stacking contexts with the same costs."],
    ["More GPU layers means smoother pages.", "Too many layers cause layer explosion and memory pressure."],
    ["content-visibility hides content from screen readers.", "Skipped content remains in the accessibility tree."],
    ["Containment is only for experts.", "contain and content-visibility are simple, safe wins for independent sections when side effects are checked."]
  ],
  mistakes: [
    "Permanent will-change on many elements.",
    "translateZ(0) hacks left in CSS.",
    "content-visibility without contain-intrinsic-size.",
    "contain: paint on elements with overflowing overlays.",
    "Testing only on fast laptops."
  ],
  say: "The browser can paint elements into compositor layers that the GPU moves, scales and fades without repainting, which is why transform and opacity animations are smooth. will-change lets me tell the browser an element is about to animate so the layer exists before the first frame. But layers cost GPU memory, roughly width times height times four bytes times the pixel ratio squared, plus management time and a stacking context, so will-change or translateZ(0) on many elements, or left on permanently, slows scrolling and can crash low-end phones. I add it just before an animation and remove it after. Containment is the other tool: contain: layout paint tells the browser a widget's insides don't affect the outside, so updates stay local, and content-visibility: auto skips layout and paint for off-screen sections, with contain-intrinsic-size reserving space so the scrollbar doesn't jump. I check the Layers and Performance panels and test side effects like clipping and stacking.",
  follow: [
    "Close with: layers for motion, briefly; containment for independence, generously.",
    ["What does contain: strict mean?", "size layout paint style together; it requires an explicit size."],
    ["Does content-visibility affect find-in-page?", "Browsers render skipped content when needed for find-in-page and anchor navigation."],
    ["Do browsers promote layers automatically?", "Yes, during transform and opacity animations and for some elements like videos and canvases."],
    ["What is a stacking context side effect here?", "will-change: transform and contain create stacking contexts, which can change z-index behaviour."]
  ],
  check: [
    ["Why do transform animations run smoothly?", "The element is on a compositor layer the GPU can move without layout or paint."],
    ["What does content-visibility: auto do?", "Skips layout and paint for the element's contents while off-screen."]
  ],
  quiz: [
    ["What is the risk of will-change on many elements?", "Excess GPU memory and layer management, slower pages."],
    ["Which property reserves space for skipped content?", "contain-intrinsic-size."],
    ["What does contain: paint do to overflow?", "Clips it to the element's box."],
    ["How long should will-change stay on an element?", "Only around the animation."]
  ],
  keys: [
    "Layers make transform and opacity animations cheap.",
    "will-change: specific, temporary, few elements.",
    "Layers cost memory and create stacking contexts.",
    "contain and content-visibility limit layout and paint scope."
  ],
  moreKeys: [
    "Use contain-intrinsic-size with content-visibility.",
    "Test on low-end phones."
  ],
  rule: "Promote briefly for motion; contain generously for independence.",
  portal: {
    good: [
      "Compositor layers let GPU move/fade without repaint; will-change only just before animating, then remove; overuse wastes GPU memory (layer explosion).",
      "contain: layout paint isolates widgets; content-visibility: auto + contain-intrinsic-size skips off-screen rendering."
    ],
    code: {
      lang: "css",
      tags: ["css", "performance", "containment"],
      src: ".section { content-visibility: auto; contain-intrinsic-size: auto 800px; }"
    }
  }
});
