registerGuide("css-animation", {
  id: "css-animation",
  track: "styling",
  order: 5,
  level: "Hard",
  title: "CSS animation and transitions: what is cheap, FLIP, WAAPI and View Transitions",
  concepts: ["styling", "animation", "performance", "accessibility"],
  goal: "You will be able to create smooth animations, explain why `transform` and `opacity` are cheap, move elements between layouts with FLIP, choose between transitions, keyframes, the Web Animations API and View Transitions, and respect people who do not want motion.",
  expects: "The core is the rendering pipeline: layout, paint, composite. Then they want the FLIP idea explained simply, a reason for each tool, and reduced motion without being asked.",
  ask: [
    "Which properties are cheap to animate, and why?",
    "How would you animate a list when its order changes?",
    "When do you use the Web Animations API?",
    "What are View Transitions?"
  ],
  words: [
    ["Frame", "One picture. At 60 frames per second, the browser has about 16 milliseconds for each."],
    ["Layout", "Calculating size and position of elements."],
    ["Paint", "Drawing pixels: text, colours, shadows."],
    ["Composite", "Putting finished layers together. It can run without the main thread."],
    ["Transition", "A smooth change from an old value to a new one when a style changes."],
    ["Keyframes", "Named steps of an animation, such as from, 50% and to."],
    ["Easing", "How speed changes during the movement, such as a slow end."],
    ["FLIP", "First, Last, Invert, Play: a way to animate a layout change with `transform`."],
    ["WAAPI", "Web Animations API. Start and control animations from JavaScript with `element.animate()`."],
    ["View Transition", "The browser takes a picture of the old and the new state and animates between them."],
    ["prefers-reduced-motion", "A system setting for people who want less movement."],
    ["Jank", "Visible stutter, when frames come too late."]
  ],
  like: [
    "Moving a picture on a fridge",
    "Sliding a magnet picture to a new place is easy. Redrawing the picture is more work. Moving the shelves inside so that everything fits again is the most work. If you want movement, slide the magnet.",
    [
      ["Sliding the magnet", "Composite: `transform` and `opacity`."],
      ["Redrawing the picture", "Paint: `color`, `box-shadow`."],
      ["Moving the shelves", "Layout: `width`, `top`, `margin`."],
      ["A photo before and after", "View Transitions."]
    ]
  ],
  flow: [
    "1. Ask what the movement should tell the user",
    "2. Try to express it with `transform` and `opacity`",
    "3. Choose the simplest tool",
    "4. For layout changes, use FLIP or a View Transition",
    "5. Offer a calm version, and measure on a slow phone"
  ],
  who: ["purpose", "cheap properties", "simple tool", "FLIP or view transition", "reduced motion"],
  read: "Start with the purpose. An animation that tells the user nothing only makes the app slower.",
  explain: [
    "The browser creates a page in three steps: layout (where is everything), paint (draw it) and composite (put the layers together). If you animate `width` or `top`, the browser may have to repeat all three steps for each frame. If you animate `transform` or `opacity`, it can usually move an already finished layer. That last step can run apart from the main thread, so the animation stays smooth even when JavaScript is busy.",
    "But what if an element really changes its place, for example when a list is sorted? That is what FLIP is for. Measure where the item is (First). Let the layout change and measure again (Last). Move the item back to the old place with `transform`, so that it looks as if nothing happened (Invert). Then remove the transform with a transition (Play). The user sees a smooth movement, and the expensive layout ran only once.",
    "Now the tools. Use a transition when a state changes, such as hover or open. Use keyframes for several steps or repetition. Use `element.animate()` when JavaScript knows the values, or when you need to stop, reverse or wait for the end. View Transitions do the FLIP work for you, even between different elements or pages: you change the page inside `document.startViewTransition()`, and the browser animates from the old picture to the new one. And always respect `prefers-reduced-motion`, because large movements can make people feel sick."
  ],
  steps: [
    ["Give it a purpose", "Show where something came from, confirm an action, or guide the eye.", "Without a purpose, the best animation is none."],
    ["Use cheap properties", "Move with `translate`, resize with `scale`, and fade with `opacity`.", "They avoid layout and usually paint."],
    ["Keep it short", "About 150–250 ms for small changes and up to about 400 ms for larger ones. Enter with `ease-out`.", "Users do things many times. Slow animations become annoying."],
    ["Animate layout changes with FLIP", "Measure, change, invert, play.", "One layout instead of sixty for each second."],
    ["Let the browser do it when possible", "`document.startViewTransition(() => update())`, with a name for shared elements.", "Less code, and it also works between two pages of the same site."],
    ["Respect reduced motion and measure", "Replace movement with a short fade. Check the Performance panel with a slowed-down CPU.", "It must work for everyone and on cheap phones."]
  ],
  detail: {
    gives: "Smooth movement that explains what happened, also on slow devices.",
    not: "`transform` is not free. Too many large layers use a lot of memory, so `will-change` on everything makes things worse."
  },
  tables: [
    {
      at: 2,
      title: "What does a change cost?",
      head: ["Property", "Layout", "Paint", "Composite", "Use for animation?"],
      rows: [
        ["`transform`, `opacity`", "No", "Usually no", "Yes", "Yes"],
        ["`filter`", "No", "Depends", "Yes", "With care"],
        ["`color`, `background-color`, `box-shadow`", "No", "Yes", "Yes", "Small areas only"],
        ["`width`, `height`, `top`, `margin`", "Yes", "Yes", "Yes", "Avoid"]
      ],
      note: "For a shadow that grows, put the large shadow on a pseudo-element and fade its `opacity`."
    },
    {
      at: 5,
      title: "Which tool?",
      head: ["Need", "Tool"],
      rows: [
        ["Hover, open, close", "CSS transition"],
        ["Several steps or a loop", "`@keyframes`"],
        ["Values known only in JavaScript, pause, reverse, wait", "`element.animate()`"],
        ["An item moves in the layout", "FLIP or a View Transition"],
        ["From one page to another", "View Transition"],
        ["Dragging, springs, complex order", "A library such as Motion or GSAP"]
      ],
      note: "Go down the table only when the row above is not enough."
    }
  ],
  more: {
    4: {
      how: "The maths of FLIP is one subtraction:",
      lang: "js",
      code: "const rowHeight = 40;\nconst before = ['A', 'B', 'C'];\nconst after = ['C', 'A', 'B'];\nfor (const item of after) {\n  const first = before.indexOf(item) * rowHeight;\n  const last = after.indexOf(item) * rowHeight;\n  console.log(item + ': start at translateY(' + (first - last) + 'px), then go to 0');\n}",
      out: "C: start at translateY(80px), then go to 0\nA: start at translateY(-40px), then go to 0\nB: start at translateY(-40px), then go to 0",
      see: "Each item starts where it used to be. The real layout is already finished."
    }
  },
  staff: [
    "Once you're comfortable with single animations, define motion tokens: a few durations and easings with names, so the whole product moves in the same way.",
    "Plan for interruptions. A user may close a menu while it opens. Transitions handle this well, and keyframes start again from the beginning.",
    "Don't make the interface wait for an animation. Change the data first, and let the movement follow.",
    "Watch INP and long tasks. An animation that runs on the main thread gets stuck whenever other code runs."
  ],
  deeper: {
    titles: ["Motion tokens", "Interrupted animations", "Never block the user", "Watching real performance"],
    next: ["reflow-repaint-composite", "gpu-layers-will-change-containment", "toast-notification-system"]
  },
  practice: {
    title: "Make it cheap",
    after: 2,
    points: [
      ["`left: 0` to `left: 200px`", "`translate: 200px 0`."],
      ["`width: 0` to `width: 100%` for a progress bar", "`scale: 0 1` to `scale: 1 1`, with `transform-origin: left`."],
      ["A growing `box-shadow`", "Fade a pseudo-element that already has the shadow."]
    ]
  },
  senior: {
    layers: {
      title: "Animation problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["It stutters on phones", "`top` or `height` is animated", "`transform`, or FLIP"],
        ["Nothing moves when an element appears", "There is no old value to start from", "`@starting-style`, or an animation"],
        ["No closing animation", "The element is removed at once", "Wait for `animation.finished`, or use `transition-behavior: allow-discrete`"],
        ["Text is stretched during FLIP", "`scale` affects the content", "Animate only the position, or scale the content back"],
        ["The page uses too much memory", "`will-change` everywhere", "Add it just before, and remove it after"]
      ],
      note: "To animate to an automatic height, try a grid row from `0fr` to `1fr`. It still causes layout, so use it on small parts."
    },
    groups: [["Reading layout in the right order", [
      ["Measure together", "Read all positions first, then write all changes. Mixing them forces a new layout for each item."],
      ["Before the paint", "In React, do the 'invert' step in `useLayoutEffect`, so users never see the jump."]
    ]]],
    measure: ["Frames that took too long in the Performance panel.", "INP while animations run.", "Behaviour with the CPU slowed down 4–6 times."],
    code: {
      lang: "js",
      src: "const frame = 1000 / 60;\nconst works = { 'layout + paint + composite': 9 + 6 + 2, 'composite only': 2 };\nfor (const [name, ms] of Object.entries(works)) console.log(name + ':', ms, 'ms', ms <= frame ? 'fits' : 'misses the frame');",
      see: "`layout + paint + composite: 17 ms misses the frame`. The numbers are examples. The point is the limit of 16.7 ms for each frame."
    },
    add: "A strong answer explains the pipeline, uses transform and opacity, describes FLIP in four words, picks the simplest tool, mentions interruption and reduced motion, and measures on a slow device."
  },
  sources: [
    ["web.dev: How to create high-performance CSS animations", "https://web.dev/articles/animations-guide"],
    ["MDN: View Transition API", "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API"],
    ["MDN: Web Animations API", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API"]
  ],
  code: `/* A menu that opens and closes: only cheap properties */
.menu {
  opacity: 0;
  translate: 0 -8px;
  visibility: hidden;                       /* closed: not focusable */
  transition: opacity 180ms ease-out, translate 180ms ease-out, visibility 180ms;
}
.menu[data-open] { opacity: 1; translate: 0 0; visibility: visible; }

/* Less motion: keep the fade, remove the movement */
@media (prefers-reduced-motion: reduce) {
  .menu { translate: none; transition-duration: 80ms; }
  ::view-transition-group(*) { animation-duration: 1ms; }
}

// FLIP: animate a list after its order changed
function flip(list, change) {
  const items = [...list.children];
  const first = new Map(items.map((el) => [el, el.getBoundingClientRect()]));  // First
  change();                                                                    // the layout changes once
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const last = new Map([...list.children].map((el) => [el, el.getBoundingClientRect()])); // Last

  for (const [el, to] of last) {
    const from = first.get(el);
    if (!from) { el.animate({ opacity: [0, 1] }, 200); continue; }             // a new item
    const dx = from.left - to.left, dy = from.top - to.top;
    if (!dx && !dy) continue;
    el.animate(                                                                // Invert and Play
      { transform: ['translate(' + dx + 'px, ' + dy + 'px)', 'none'] },
      { duration: 250, easing: 'ease-out' },
    );
  }
}

// The same idea, done by the browser
function showDetails(card, render) {
  if (!document.startViewTransition) return render();      // older browsers: no animation
  card.style.viewTransitionName = 'product';               // one name, one element
  document.startViewTransition(() => {
    card.style.viewTransitionName = '';
    render();                                              // the new page has an element with the same name
  });
}`,
  walk: [
    "The menu uses `opacity` and `translate`. `visibility` makes sure that a closed menu cannot be focused.",
    "With reduced motion the menu still fades, but it does not move.",
    "`flip` reads all first positions, changes the list once, then reads all last positions. Reading together avoids extra layouts.",
    "`el.animate` starts at the old place and ends at the real one. New items simply fade in.",
    "`showDetails` gives the card a name. If the new view has an element with the same name, the browser morphs one into the other."
  ],
  blocks: {
    main: ["js", "A cheap menu, FLIP for a list, and a View Transition"],
    intro: "View Transitions between two normal pages need only CSS:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Between two pages of the same site",
        src: "/* On both pages */\n@view-transition { navigation: auto; }\n\n.product-photo { view-transition-name: product-photo; }  /* the same name on both pages */\n\n::view-transition-old(root),\n::view-transition-new(root) { animation-duration: 200ms; }",
        notes: ["Browsers without support simply change the page, so it is a safe extra.", "Each name may be used by only one visible element on a page."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cheap", label: "Property (0 = top, 1 = transform)", min: 0, max: 1, value: 0 },
      { id: "work", label: "Other work on the main thread (ms for each frame)", min: 0, max: 30, value: 10 }
    ],
    run: v => {
      const ms = v.cheap ? 0 : 12 + v.work;
      if (v.cheap) return `<b style='color:#4ade80'>Smooth.</b> The compositor moves the layer, so ${v.work} ms of other work does not disturb it.`;
      return ms <= 16 ? `<b style='color:#4ade80'>About ${ms} ms.</b> It just fits in a frame.` : `<b style='color:#f87171'>About ${ms} ms.</b> Frames are missed, and the movement stutters.`;
    }
  },
  exercises: [
    ["Fix the stutter", "A side panel moves with `transition: left 300ms`. How do you improve it?", "Which steps does `left` need?", "Place the panel where it belongs and move it with `translate: -100% 0` to `0 0`. Only compositing is needed."],
    ["Explain FLIP", "Why does the 'invert' step not cause a visible jump?", "When does the browser paint?", "The measurement and the transform happen before the next paint. The user first sees the item at its old place."],
    ["Calm version", "A page has a large zoom effect between views. What do you do for people with reduced motion?", "Is all animation bad for them?", "Replace the zoom with a short fade or no animation. Small fades are usually fine, and large movements are the problem."]
  ],
  myths: [
    ["CSS animations are always faster than JavaScript ones.", "The property matters more. `element.animate()` with `transform` is as smooth as CSS."],
    ["`will-change` makes everything faster.", "It reserves memory for layers. Use it for a short time, on few elements."],
    ["Reduced motion means no animation at all.", "Remove large movements. Short fades can stay."],
    ["FLIP avoids layout completely.", "Layout runs once. FLIP avoids repeating it for each frame."],
    ["View Transitions need a single-page app.", "They also work between normal pages of the same site in supporting browsers."]
  ],
  mistakes: [
    "Animating `height`, `top` or `margin` on large areas.",
    "Reading and writing layout in turns inside a loop.",
    "Making users wait until an animation ends.",
    "Forgetting reduced motion."
  ],
  say: "The browser works in three steps: layout, paint and composite. Animating width or top can repeat all three on every frame. Transform and opacity usually need only the last one, and that can run apart from the main thread, so the movement stays smooth even when JavaScript is busy. If an element really changes its place in the layout, I use FLIP: measure the first position, let the layout change, measure the last one, move the item back with a transform, and then play it to zero. Layout runs once, not sixty times a second. I choose the simplest tool: transitions for state changes, keyframes for several steps, element.animate when JavaScript knows the values or must control it, and View Transitions when one view becomes another. The browser then does the FLIP work, and where it's not supported, the page just changes. I keep animations around 200 milliseconds, let people interrupt them, replace big movements for people who prefer reduced motion, and check on a slowed-down CPU.",
  follow: [
    "Start with the pipeline in one sentence. Every other answer depends on it.",
    ["How do you animate to `height: auto`?", "A grid row from `0fr` to `1fr`, or `interpolate-size: allow-keywords` where supported. Both cause layout, so keep the area small."],
    ["How do you animate an element that is being removed?", "Play the animation, wait for `animation.finished`, then remove it. Libraries such as Motion do this with `AnimatePresence`."],
    ["When do you use a library?", "For springs, gestures and complex sequences. Not for a hover effect."],
    ["How do you find the expensive animation?", "Use the Performance panel to look for layout and paint in each frame, and turn on paint flashing."]
  ],
  check: [
    ["Why are `transform` and `opacity` cheap?", "They usually need only compositing, with no new layout or paint."],
    ["What does FLIP stand for?", "First, Last, Invert, Play."]
  ],
  quiz: [
    ["How long does the browser have for a frame at 60 fps?", "About 16.7 milliseconds."],
    ["Which API lets JavaScript pause and reverse an animation?", "The Web Animations API, with `element.animate()`."],
    ["What does `document.startViewTransition` do?", "It takes a picture of the old state, runs your update, and animates to the new state."],
    ["What do you change for `prefers-reduced-motion`?", "Remove or replace large movements. A short fade can stay."]
  ],
  keys: [
    "Animate `transform` and `opacity`.",
    "FLIP: one layout, then a cheap movement.",
    "Transition, keyframes, WAAPI, View Transition: simplest first.",
    "Short, interruptible and calm for those who need it."
  ],
  moreKeys: ["`will-change` only briefly.", "Read all positions first, then write."],
  rule: "Change the layout once, and let the compositor do the moving.",
  portal: {
    good: [
      "Layout → paint → composite. `transform` and `opacity` usually need only composite, so they stay smooth.",
      "FLIP: measure first and last, invert with `transform`, then play. View Transitions do this for you.",
      "Keep it short, allow interruption, and respect `prefers-reduced-motion`."
    ],
    code: { lang: "js", tags: ["animation", "performance"], src: "const first = el.getBoundingClientRect();\nchangeLayout();\nconst last = el.getBoundingClientRect();\nel.animate({ transform: [`translate(${first.left - last.left}px, ${first.top - last.top}px)`, 'none'] }, 250);" }
  }
});
