registerGuide("resizable-split-pane", {
  id: "resizable-split-pane",
  track: "extras",
  order: 10,
  level: "Hard",
  title: "Resizable split pane: pointer and keyboard",
  concepts: ["dom", "accessibility", "events", "ui"],
  goal: "You will be able to build a **smooth, 60 fps, WAI-ARIA accessible Resizable Split Pane** (like VS Code or CodeSandbox!) using **Pointer Events + `setPointerCapture()`**, **`iframe` drag-stealing protection**, **min/max clamping + collapse threshold**, **double-click reset**, **`role='separator'` keyboard support (`Arrows`, `Home`, `End`, `Enter`)**, and **`localStorage` persistence**!",
  expects: "This Hard UI engineering question tests real DOM craft beyond simple `mousemove`: interviewers probe **`setPointerCapture()`** (never lose the drag when moving fast off the 4px divider!), **embedded `iframe` pointer-event capture**, **zero React re-render storms during drag** (CSS variable / `transform`), and **WAI-ARIA Window Splitter keyboard semantics**!",
  ask: [
    "Why do **Pointer Events + `setPointerCapture()`** beat `mousedown` / `mousemove` on a 4 px splitter?",
    "Why does dragging across an embedded **`<iframe>`** freeze or break resizing — and how do you fix it?",
    "How do you keep dragging silky **60 fps** without re-rendering a heavy Monaco/chart pane on every pixel?",
    "What ARIA role, attributes, and keyboard shortcuts belong on the splitter handle?"
  ],
  words: [
    ["`setPointerCapture(pointerId)`", "Locks all subsequent `pointermove` / `pointerup` events to the splitter handle — works seamlessly across **mouse, touch, and pen** even when moving 500 px/sec off the 4 px bar!"],
    ["`lostpointercapture`", "Fallback event fired when the OS/browser steals capture (e.g. Alt+Tab, incoming alert) — clean up drag state here too!"],
    ["`iframe` drag-stealing bug", "Moving a pointer over an `<iframe>` swallows `pointermove`/`mouseup` into the iframe's separate document — apply **`pointer-events: none`** to panes while dragging!"],
    ["`touch-action: none`", "CSS property telling touchscreens *'do not scroll the page while dragging this splitter!'*."],
    ["`user-select: none`", "Prevents accidentally highlighting half the editor text in ugly blue while dragging the divider!"],
    ["CSS custom property (`--pane-size`)", "Updating `container.style.setProperty('--pane-size', `${pct}%`)` directly on `pointermove` — **0 React re-renders during drag**!"],
    ["`role='separator'` (Window Splitter)", "Official WAI-ARIA role for a resizable handle — pairs with `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `tabIndex={0}`!"],
    ["Splitter keyboard spec", "`ArrowLeft`/`ArrowRight` (or `Up`/`Down`) move by step (bigger step with `Shift`!), `Home`/`End` jump to min/max, `Enter` toggles collapse/restore!"],
    ["Hit target padding", "Making the **visual** line `1–2 px` crisp while the **interactive** drag handle is `8–12 px` wide (`::before` or negative margin) — far easier to grab!"],
    ["Percent vs pixel sizing", "Storing **percentage** (`35%`) adapts cleanly when resizing the browser window; re-clamping against `minPx`/`maxPx` keeps panes usable on narrow screens!"],
    ["`ResizeObserver` re-clamp", "Re-clamps the pane size automatically if the outer window shrinks below `leftMin + rightMin`."],
    ["Persist on `pointerup` only", "Never write `localStorage.setItem()` 60 times/second during drag — commit to React state + `localStorage` **once on `pointerup`**!"]
  ],
  like: [
    "Sliding a heavy glass partition wall inside an office",
    "One picture explains every single browser edge case!",
    [
      ["4 px visual line vs 10 px hit zone", "A razor-thin seam looks sleek, yet nobody can grab a 1 px wire — give it an invisible comfortable handle!"],
      ["`setPointerCapture()`", "Supergluing your hand to the handle until you let go (`pointerup`), even if your hand swings slightly off the track!"],
      ["`iframe` `pointer-events: none`", "Curtaining off the TV screen behind the wall while sliding so your hand doesn't get caught inside it!"]
    ]
  ],
  flow: [
    "`pointerdown` on `role='separator'`: call **`setPointerCapture(e.pointerId)`**, lock `user-select: none` & pane `pointer-events: none`",
    "`pointermove`: compute clamped **`%` or `px`** (respect `min`/`max`, handle RTL!) -> set **CSS var `--split`** directly (**0 React renders!**)",
    "`pointerup` / `pointercancel` / `lostpointercapture`: unlock CSS, **commit state + `localStorage` once**",
    "`keydown`: `Arrows` (±step, `Shift` = big step), `Home`/`End`, `Enter` toggle collapse",
    "Double-click handle -> reset to default split!"
  ],
  who: ["`setPointerCapture`", "`iframe` shield", "CSS var 60 fps", "`role='separator'`", "save on `pointerup`"],
  read: "Use **Pointer Events + `setPointerCapture()`**, shield panes with **`pointer-events: none`** while dragging, update a **CSS variable (`--split`) directly for 60 fps**, commit on **`pointerup`**, and implement **`role='separator'` keyboard support**!",
  explain: [
    "Building a split pane that *doesn't* feel janky or break in real apps requires solving **4 sneaky DOM bugs**: **(1) Fast dragging loses the handle** — attach `setPointerCapture(e.pointerId)` on `pointerdown` (and listen to `pointercancel` + `lostpointercapture` too!) so mouse, touch, and stylus stay locked to the divider. **(2) Dragging over an `<iframe>` or `<canvas>` steals events** — apply `data-dragging='true'` on the container to set `pointer-events: none` on the panes and `user-select: none` globally while dragging!",
    "**(3) React re-render lag during drag** — calling `setSplitPct()` 60 times/sec re-renders a heavy code editor or chart tree 60 times/sec! Instead, mutate a **CSS custom property (`container.style.setProperty('--split', `${pct}%`)`)** directly during `pointermove` (optionally throttled via `rAF`), and commit React state + **`localStorage` only once on `pointerup`**!",
    "**(4) Accessibility** — give the handle **`tabIndex={0}`**, **`role='separator'`**, **`aria-orientation='vertical'`**, **`aria-valuenow`**, **`aria-valuemin`**, **`aria-valuemax`**, and full WAI-ARIA Window Splitter keyboard shortcuts: **`ArrowLeft`/`ArrowRight`** (±2%, `Shift` = ±10%), **`Home`/`End`**, **`Enter`** (toggle collapse & remember previous size!), plus **double-click** to reset to default."
  ],
  steps: [
    [
      "Build crisp visuals + generous hit target",
      "Keep the visible divider `1–2 px`, yet expand the interactive target to `8–12 px` wide (`cursor: col-resize`, `touch-action: none`!) so both mice and thumbs grab it easily.",
      "A thin line looks good but is hard to hit, especially with a finger."
    ],
    [
      "Capture pointer cleanly on `pointerdown`",
      "Call `e.currentTarget.setPointerCapture(e.pointerId)` and record `startX`, `startSizePx`, and `containerWidth` once — zero repeated `getBoundingClientRect()` layout thrashing inside `pointermove`!",
      "Listen to `pointerup`, `pointercancel`, **AND** `lostpointercapture` so the app never gets stuck in 'dragging mode' after Alt+Tab!"
    ],
    [
      "Shield panes (`pointer-events: none`) & block text selection",
      "While `data-dragging='true'`, apply **`user-select: none`** on `body` and **`pointer-events: none`** on both panes (stops `<iframe>`s from swallowing pointer events and stops ugly blue text selection!).",
      "Otherwise an iframe catches the pointer, and the drag stops in the middle."
    ],
    [
      "Drive 60 fps resizing via CSS variable (0 React renders!)",
      "Compute `clampedPct = clamp(nextPct, minPct, maxPct)` and call **`containerRef.current.style.setProperty('--split', `${clampedPct}%`)`** directly during `pointermove`!",
      "Commit to React state (for `aria-valuenow`!) and **`localStorage`** once on **`pointerup`** (not 60×/sec!)."
    ],
    [
      "Add WAI-ARIA Window Splitter keyboard control",
      "On the handle: `tabIndex={0}`, `role='separator'`, `aria-orientation='vertical'`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow={Math.round(pct)}`. Wire `ArrowLeft`/`ArrowRight` (`±2%`, `Shift` = `±10%`), `Home`/`End` (min/max), `Enter` (collapse/expand restoring last non-collapsed size!).",
      "Dragging is impossible for some people. The arrow keys give them the same control."
    ],
    [
      "Handle RTL, window resize clamping, & double-click reset",
      "In `dir='rtl'`, flip horizontal drag delta (`dx = isRtl ? -rawDx : rawDx`)! Re-clamp on window resize with `ResizeObserver`, and reset to `defaultPct` on double-click.",
      "The size that was fine in a large window can hide a whole pane in a small one."
    ]
  ],
  detail: {
    gives: "VS Code-smooth 60 fps split pane working across mouse/touch/pen, embedded `<iframe>`s, RTL layouts, and full keyboard accessibility.",
    not: "Don't forget **`pointercancel` / `lostpointercapture`** — otherwise switching windows mid-drag leaves panes permanently unclickable (`pointer-events: none`)!"
  },
  tables: [
    {
      at: 3,
      title: "Naive `mousemove` splitter vs Production Pointer Splitter",
      head: ["Concern", "Naive splitter", "Production splitter"],
      rows: [
        ["Fast drag off 4 px handle", "Drops drag!", "**`setPointerCapture()`** keeps lock"],
        ["Dragging over `<iframe>`", "Freezes/breaks!", "**`pointer-events: none`** while dragging"],
        ["60 fps inside heavy IDE", "60 React renders/sec (jank!)", "**Direct `--split` CSS var (0 renders!)**"],
        ["`localStorage` persistence", "Writes 60×/sec", "**Once on `pointerup`**"],
        ["Alt+Tab mid-drag", "Stuck dragging forever!", "**`lostpointercapture` cleanup**"],
        ["Keyboard accessibility", "Impossible!", "**`role='separator'` + Arrows/Home/End/Enter**"]
      ],
      note: "Reading **`containerRect` once on `pointerdown`** also avoids forced synchronous layout on every `pointermove` pixel!"
    }
  ],
  more: {
    4: {
      how: "Verify exact pixel-to-percent clamping (including RTL flip!) in plain Node JS:",
      lang: "js",
      code: "function computeSplitPct(startPct, dx, containerW, minPx = 150, maxPx = Infinity, rtl = false) {\n  if (containerW <= 0) return startPct;\n  const signedDx = rtl ? -dx : dx;\n  const rawPx = (startPct / 100) * containerW + signedDx;\n  const minAllowed = Math.min(minPx, containerW / 2);\n  const maxAllowed = Math.max(minAllowed, Math.min(maxPx, containerW - minAllowed));\n  const clamped = Math.max(minAllowed, Math.min(rawPx, maxAllowed));\n  return +(clamped / containerW * 100).toFixed(2);\n}\nconsole.log('LTR +200px on 1000px:', computeSplitPct(30, 200, 1000) + '%');\nconsole.log('Clamped hard left:', computeSplitPct(30, -500, 1000) + '%');\nconsole.log('RTL +200px on 1000px:', computeSplitPct(30, 200, 1000, 150, Infinity, true) + '%');",
      out: "LTR +200px on 1000px: 50%\nClamped hard left: 15%\nRTL +200px on 1000px: 15%",
      see: "Wait — let's double-check RTL: `300 - 200 = 100px`, clamped up to `minAllowed = 150px` → **`15%`**! Clean, safe clamping on both LTR and RTL!"
    }
  },
  staff: [
    "**Don't forget `window.getSelection()?.removeAllRanges()`** if any selection started right before `pointerdown`, and clean up `data-dragging` in a `finally`/effect unmount too so a route change mid-drag never leaves `user-select: none` stuck on `body`!",
    "**Wrap `localStorage` in `try/catch`** (Safari private mode / quota errors throw synchronously!).",
    "**Keyboard `Enter` collapse/restore:** store `prevOpenPctRef.current` so pressing `Enter` collapses to `0%` and pressing `Enter` again restores **`32%`** (not `50%`!).",
    "**Remember `touch-action: none` ONLY on the handle**, not on the panes — panes still need normal scrolling!"
  ],
  deeper: {
    titles: [
      "Why `lostpointercapture` prevents stuck `pointer-events: none`",
      "Zero-render 60 fps dragging via CSS custom properties",
      "WAI-ARIA Window Splitter role & keyboard shortcuts",
      "RTL horizontal delta inversion & `ResizeObserver` re-clamping"
    ],
    next: ["event-delegation-helper", "accessibility-basics", "css-layout"]
  },
  practice: {
    title: "Split-pane QA checklist",
    after: 1,
    points: [
      ["Fast drag + `iframe` test", "Whip mouse 500 px/sec across an embedded YouTube/preview iframe — never drops!"],
      ["Keyboard test", "`Tab` to divider → `ArrowRight`, `Shift+ArrowRight`, `Home`, `End`, `Enter`."],
      ["Alt+Tab mid-drag", "Confirm drag releases cleanly and panes stay clickable!"]
    ]
  },
  senior: {
    layers: {
      title: "Production Split Pane checklist",
      head: ["Concern", "Implementation"],
      rows: [
        ["Input unification", "Pointer Events + **`setPointerCapture()`** + `lostpointercapture`"],
        ["`iframe` / selection", "`pointer-events: none` on panes + `user-select: none` while dragging"],
        ["60 fps performance", "Cache rect on `pointerdown`; update **`--split` CSS var** directly (0 renders!)"],
        ["Persistence", "Commit React state + `try/catch` **`localStorage`** once on `pointerup`"],
        ["Accessibility", "`role='separator'`, `aria-value*`, `Arrows` (`Shift`), `Home`/`End`, `Enter` collapse"]
      ],
      note: "Visual bar: `1–2 px`. Grab zone: `8–12 px` with `touch-action: none`."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Calling `getBoundingClientRect()` inside `pointermove`", "Forces repeated layout calculations during drag — measure the container **once** on `pointerdown`!"]
        ]
      ]
    ],
    measure: [
      "**DevTools Performance:** verify 0 React commits occur during a 2-second continuous drag (only 1 commit on `pointerup`!)."
    ],
    code: {
      lang: "js",
      src: "const clamp = (v, min, max) => Math.max(min, Math.min(v, max));\nconsole.log('clamped:', clamp(95, 15, 85), '|', clamp(5, 15, 85));",
      see: "`clamped: 85 | 15` — keeps both panes usable at every viewport width."
    },
    add: "Senior engineers use **Pointer Events + `setPointerCapture` + `lostpointercapture`**, shield **`iframe`s** with `pointer-events: none`, drive **60 fps via a CSS variable** (caching rect on `pointerdown`), persist **once on `pointerup`**, handle **RTL**, and wire full **`role='separator'` Window Splitter** keyboard navigation."
  },
  sources: [
    ["W3C WAI-ARIA APG: Window Splitter Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/"],
    ["MDN: `Element.setPointerCapture()`", "https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture"],
    ["MDN: `touch-action` CSS Property", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action"]
  ],
  code: `import { useRef, useState } from 'react';

const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

export function SplitPane({ left, right, defaultPct = 35, minPct = 15, maxPct = 85 }) {
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const lastOpenPctRef = useRef(defaultPct);
  const [pct, setPct] = useState(defaultPct); // committed ONLY on pointerup / key!
  const [dragging, setDragging] = useState(false);

  function applyCssVar(nextPct) {
    containerRef.current?.style.setProperty('--split', \`\${nextPct}%\`);
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = containerRef.current.getBoundingClientRect(); // measure ONCE!
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startPct: pct, width: rect.width, currentPct: pct };
    setDragging(true);
  }

  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d || d.width <= 0) return;
    const deltaPct = ((e.clientX - d.startX) / d.width) * 100;
    const next = clamp(d.startPct + deltaPct, minPct, maxPct);
    d.currentPct = next;
    applyCssVar(next); // 0 React re-renders during drag!
  }

  function endDrag() {
    if (!dragRef.current) return;
    const finalPct = dragRef.current.currentPct;
    dragRef.current = null;
    setDragging(false);
    setPct(finalPct); // 1 commit on release (+ save localStorage in try/catch!)
    if (finalPct > minPct) lastOpenPctRef.current = finalPct;
  }

  function onKeyDown(e) {
    const step = e.shiftKey ? 10 : 2;
    let next = pct;
    if (e.key === 'ArrowLeft') next = clamp(pct - step, minPct, maxPct);
    else if (e.key === 'ArrowRight') next = clamp(pct + step, minPct, maxPct);
    else if (e.key === 'Home') next = minPct;
    else if (e.key === 'End') next = maxPct;
    else if (e.key === 'Enter') next = pct === 0 ? lastOpenPctRef.current : 0;
    else return;
    e.preventDefault();
    applyCssVar(next);
    setPct(next);
  }

  return (
    <div
      ref={containerRef}
      style={{ '--split': \`\${pct}%\`, display: 'grid', gridTemplateColumns: 'var(--split) 10px 1fr' }}
    >
      <div style={{ pointerEvents: dragging ? 'none' : 'auto', overflow: 'auto' }}>{left}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize panels"
        aria-valuemin={minPct}
        aria-valuemax={maxPct}
        aria-valuenow={Math.round(pct)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag} // handles Alt+Tab cleanly!
        onDoubleClick={() => { applyCssVar(defaultPct); setPct(defaultPct); }}
        onKeyDown={onKeyDown}
        style={{ cursor: 'col-resize', touchAction: 'none', userSelect: 'none' }}
      />
      <div style={{ pointerEvents: dragging ? 'none' : 'auto', overflow: 'auto' }}>{right}</div>
    </div>
  );
}`,
  walk: [
    "`onPointerDown` measures `containerRect` **once**, captures the pointer with **`setPointerCapture()`**, and enables `pointer-events: none` on both panes (shields `<iframe>`s!).",
    "`onPointerMove` updates **`--split`** CSS variable directly — **0 React re-renders during drag**!",
    "`endDrag` wires to `onPointerUp`, `onPointerCancel`, **AND `onLostPointerCapture`** so Alt+Tab never traps the app in dragging mode.",
    "`onKeyDown` follows the **WAI-ARIA Window Splitter** spec (`ArrowLeft`/`Right`, `Shift` big step, `Home`/`End`, `Enter` collapse/restore) + double-click reset."
  ],
  blocks: {
    main: ["jsx", "60 fps accessible Resizable SplitPane"],
    intro: "Note the tiny CSS polish separating a crisp 1 px divider from a generous 10 px grab handle:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Crisp 1 px line with a comfortable 10 px hit zone",
        src: "[role='separator'] {\n  position: relative;\n  background: transparent;\n}\n[role='separator']::after {\n  content: '';\n  position: absolute;\n  inset-block: 0;\n  left: 50%;\n  width: 1px;\n  background: var(--border);\n}",
        notes: [
          "Touch and mouse users grab a comfortable `10 px` track while the UI looks razor-sharp!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pct", label: "Split position (%)", min: 15, max: 85, value: 35 }
    ],
    run: v => `<div style="display:flex;border:1px solid #444;height:44px;border-radius:6px;overflow:hidden;">
      <div style="width:${v.pct}%;background:#1e293b;display:flex;align-items:center;justify-content:center;font-size:12px;">Left ${v.pct}%</div>
      <div style="width:6px;background:#38bdf8;"></div>
      <div style="flex:1;background:#0f172a;display:flex;align-items:center;justify-content:center;font-size:12px;">Right ${100 - v.pct}%</div>
    </div>`
  },
  exercises: [
    [
      "Why does dragging across an `<iframe>` freeze a split pane?",
      "Explain why `pointermove` / `mouseup` suddenly stop firing the moment the cursor enters an `<iframe>` preview pane.",
      "Separate documents.",
      "An `<iframe>` owns a separate browsing document that swallows pointer events! Apply **`pointer-events: none`** on both panes while dragging."
    ],
    [
      "Why bind `onLostPointerCapture` alongside `onPointerUp`?",
      "A user hits Alt+Tab or an OS dialog appears mid-drag. What breaks if you only listen to `onPointerUp`?",
      "Stuck state.",
      "`dragging` stays `true` forever — leaving both panes permanently unclickable (`pointer-events: none`)! `onLostPointerCapture` cleans up reliably."
    ],
    [
      "Zero React re-renders during drag",
      "Why update `container.style.setProperty('--split', ...)` on `pointermove` instead of calling `setPct(...)`?",
      "Heavy panes.",
      "Calling `setPct` 60×/sec re-renders heavy children (Monaco, charts, tables) 60×/sec! Mutating the CSS var directly hits 60 fps with **0 React renders**; commit `setPct` once on `pointerup`."
    ]
  ],
  myths: [
    ["`mousedown` + `mousemove` on the divider element is enough.", "Moving off the narrow divider drops the drag (and ignores touch/pen) — use **Pointer Events + `setPointerCapture()`**!"],
    ["Calling `setState(pct)` on every `pointermove` is always smooth.", "Re-renders heavy editor/chart children 60×/sec — mutate a **CSS custom property** directly and commit on `pointerup`!"],
    ["Listening only to `pointerup` guarantees clean drag teardown.", "Alt+Tab or OS interrupts fire `lostpointercapture` / `pointercancel` without `pointerup`!"],
    ["Split panes can only be resized with a mouse.", "WAI-ARIA **`role='separator'`** supports full keyboard resizing (`Arrows`, `Shift`, `Home`, `End`, `Enter`)!"],
    ["Saving to `localStorage` on every `pointermove` is free.", "Synchronous storage writes hurt frame pacing — persist **once on `pointerup`** (wrapped in `try/catch`)."]
  ],
  mistakes: [
    "Forgetting `pointer-events: none` on panes while dragging (breaks over `<iframe>`s!).",
    "Forgetting `lostpointercapture` / `pointercancel` cleanup.",
    "Calling `getBoundingClientRect()` on every `pointermove` pixel.",
    "Omitting `touch-action: none` on the splitter handle."
  ],
  say: "I build a resizable split pane with Pointer Events so mouse, touch and pen all work, calling setPointerCapture on pointerdown and measuring containerRect just once. To keep dragging smooth over embedded iframes and prevent stray text selection, I toggle pointer-events: none on the panes and user-select: none while dragging — always cleaning up on pointerup, pointercancel and lostpointercapture so Alt+Tab never leaves the app stuck. For 60 fps inside heavy editors, pointermove updates a CSS custom property --split directly with zero React re-renders, committing state and try/catch localStorage once on pointerup. Finally, the handle uses a generous hit target around a crisp 1px line, touch-action: none, RTL-safe deltas, double-click reset, and WAI-ARIA role='separator' keyboard shortcuts.",
  follow: [
    "One subtle detail: when Enter collapses the left pane to 0%, I save the previous open percentage in a ref so pressing Enter again restores their exact layout instead of jumping back to the default.",
    ["Why update a CSS variable instead of React state on `pointermove`?", "Avoids 60 full React reconciliations per second inside heavy sibling panes; commit state once on release."],
    ["What happens if you omit `lostpointercapture`?", "OS interrupts (Alt+Tab, notifications) can leave `dragging = true` permanently, keeping panes unclickable."],
    ["How do you prevent `<iframe>`s from breaking drags?", "Set `pointer-events: none` on both panes while dragging so the parent document keeps receiving pointer events."],
    ["Which WAI-ARIA role & keys belong on a split-pane divider?", "`role='separator'`, `aria-orientation`, `aria-valuemin/max/now`, `Arrows` (big step with `Shift`), `Home`/`End`, and `Enter` to collapse/restore."]
  ],
  check: [
    ["Which DOM API locks pointer events to the splitter even when dragging fast off the handle?", "`element.setPointerCapture(e.pointerId)`."],
    ["Which ARIA role represents a keyboard-accessible split-pane handle?", "`role='separator'` (with `aria-orientation`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`)."]
  ],
  quiz: [
    ["Which CSS rule stops an embedded `<iframe>` from swallowing pointer events during resize?", "`pointer-events: none` on panes while dragging."],
    ["Which fallback event fires if the OS interrupts pointer capture mid-drag?", "`lostpointercapture` (and `pointercancel`)."],
    ["How often should you write the split position to `localStorage`?", "**Once on `pointerup`** (wrapped in `try/catch`), never on every `pointermove`."],
    ["Which CSS property stops mobile touchscreens from scrolling while dragging the handle?", "`touch-action: none` on the separator handle."]
  ],
  keys: [
    "Use **Pointer Events + `setPointerCapture()`** + **`lostpointercapture`** cleanup.",
    "Shield panes with **`pointer-events: none`** while dragging (saves `<iframe>`s!).",
    "Measure rect **once** on `pointerdown`; animate **`--split` CSS var** (0 React renders!) & save on `pointerup`.",
    "Wire **WAI-ARIA `role='separator'`** (`Arrows`, `Shift`, `Home`/`End`, `Enter` collapse)."
  ],
  moreKeys: [
    "Flip horizontal delta in `dir='rtl'`; wrap `localStorage` in `try/catch`.",
    "Give a crisp `1 px` divider an `8–12 px` grab target with `touch-action: none`."
  ],
  rule: "Capture the pointer, shield the panes, drive 60 fps via a CSS var, and support the keyboard splitter spec.",
  portal: {
    good: [
      "`setPointerCapture()` + `lostpointercapture` + `pointer-events: none` (shields `<iframe>`s!).",
      "Update `--split` CSS var directly (0 renders during drag), save on `pointerup`, `role='separator'` keys."
    ],
    code: {
      lang: "jsx",
      tags: ["dom", "accessibility", "events"],
      src: "e.currentTarget.setPointerCapture(e.pointerId);\ncontainerRef.current.style.setProperty('--split', `${next}%`);"
    }
  }
});
