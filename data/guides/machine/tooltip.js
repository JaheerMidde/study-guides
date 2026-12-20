registerGuide("tooltip", {
  id: "tooltip",
  track: "machine",
  order: 13,
  level: "Medium",
  title: "Tooltip (flip, shift, hover and focus)",
  concepts: ["react", "accessibility", "positioning", "popover", "machine coding"],
  build: {
    time: "40 min",
    needs: [
      "Appears on hover and focus",
      "Moves to the other side when space is short",
      "Escape closes it",
      "Connected with aria-describedby"
    ]
  },
  goal: "You will be able to build a tooltip that appears on hover and on keyboard focus, is linked to its trigger with aria-describedby, stays visible while the pointer moves onto it, closes on Escape, and positions itself next to the trigger, flipping to the other side or shifting along when it would go off screen.",
  expects: "Interviewers want correct triggers (hover AND focus, never hover only), accessible linking, WCAG 1.4.13 behaviour (dismissible, hoverable, persistent), small show/hide delays, and a positioning approach with flip and shift, ideally using the top layer so nothing clips it.",
  ask: [
    "Build a tooltip for an icon button.",
    "Why must a tooltip open on focus as well as hover?",
    "How do you position it, and what do flip and shift mean?",
    "What should not go inside a tooltip?"
  ],
  words: [
    ["Tooltip", "A small text label that appears near an element to describe it, such as 'Copy link' on an icon."],
    ["role=\"tooltip\"", "The ARIA role for the tooltip element."],
    ["aria-describedby", "On the trigger, points to the tooltip's id so screen readers read it as a description."],
    ["Hover and focus", "Mouse users see it on hover; keyboard users must see it on focus."],
    ["WCAG 1.4.13", "Content on hover or focus must be dismissible (Escape), hoverable (you can move onto it) and persistent (stays until moved away or dismissed)."],
    ["Show delay", "A short wait (about 300–500 ms) before showing, so tooltips do not flash while moving the mouse across the page."],
    ["Hide delay", "A short wait before hiding, so the pointer can move from trigger to tooltip."],
    ["Placement", "Where the tooltip sits: top, bottom, left or right of the trigger."],
    ["Flip", "Switching to the opposite side when there is not enough room."],
    ["Shift", "Sliding along the edge to stay inside the viewport."],
    ["getBoundingClientRect", "Returns an element's position and size on screen, used for manual positioning."],
    ["Top layer / popover", "Rendering above everything with the popover attribute, so parents cannot clip it."]
  ],
  like: [
    "A museum label that appears when you look at a painting",
    "Walk up to a painting (hover) or point at it with the guide's laser pointer (keyboard focus) and a small label appears beside it. If the label would go off the wall, it appears on the other side (flip) or slides along (shift). You can step closer to read it (hoverable), and wave it away (Escape).",
    [
      ["Hover and focus", "Walking up or pointing with the laser."],
      ["aria-describedby", "The audio guide reading the label."],
      ["Flip and shift", "Moving the label so it stays on the wall."],
      ["Escape", "Waving the label away."]
    ]
  ],
  flow: [
    "Trigger: show on pointerenter and focus, hide on pointerleave and blur",
    "Delays: show after ~400 ms, hide after ~100 ms",
    "Link: trigger aria-describedby → tooltip id; role=tooltip",
    "Position: preferred side, flip if no room, shift to stay in view",
    "Escape closes; tooltip hoverable; render in the top layer"
  ],
  who: ["hover AND focus", "aria-describedby", "delays", "flip and shift", "Escape and hoverable"],
  read: "Show the tooltip on hover and focus (with a short delay), link it with aria-describedby and role=\"tooltip\", let users move onto it and dismiss it with Escape, and position it on a preferred side that flips when there is no room and shifts to stay on screen, rendered in the top layer so nothing clips it.",
  explain: [
    "A tooltip is a short description attached to an element, most often an icon-only button. The first rule is that it must work for keyboard users too: open it on focus, not just hover. Link the trigger to the tooltip with `aria-describedby` and give the tooltip `role=\"tooltip\"`, so screen readers read 'Copy, button, Copy a link to this page'. Note the tooltip describes; the trigger still needs its own accessible name (aria-label) because many touch users never see tooltips.",
    "WCAG 1.4.13 sets three behaviours for content that appears on hover or focus. Dismissible: Escape hides it without moving focus. Hoverable: users can move the pointer from the trigger onto the tooltip (for example to magnify it) without it disappearing, which is why a small hide delay helps. Persistent: it stays until the user moves away, dismisses it or it becomes irrelevant. Add a show delay of around 400 ms so tooltips do not flash as the pointer crosses the page.",
    "Positioning is the hard part. Measure the trigger with `getBoundingClientRect()`, place the tooltip on the preferred side, and if it would overflow the viewport, flip to the opposite side; then shift it along the axis so it stays within the edges, keeping the arrow pointing at the trigger. Libraries like Floating UI implement flip and shift, and CSS anchor positioning with `position-try-fallbacks` is arriving in browsers. Render the tooltip in the top layer (the popover attribute) or a portal, so containers with overflow hidden or transforms cannot clip or cover it. Do not put interactive content like links or buttons in a tooltip; use a popover or dialog for that."
  ],
  steps: [
    [
      "Triggers",
      "On the wrapper or trigger: onPointerEnter → schedule show; onPointerLeave → schedule hide; onFocus → show; onBlur → hide.",
      "Keyboard users rely on focus; never hover only."
    ],
    [
      "Delays",
      "Use timeouts: show after 400 ms, hide after 100 ms; cancel the pending one when the opposite event happens.",
      "Prevents flicker and lets the pointer reach the tooltip."
    ],
    [
      "Accessibility links",
      "Trigger: `aria-describedby={tooltipId}` (and aria-label if icon-only). Tooltip: `id={tooltipId} role=\"tooltip\"`. Escape key listener closes it while open.",
      "The description is read even before the tooltip is visible if it stays in the DOM; render it conditionally or keep it hidden when closed."
    ],
    [
      "Position with flip",
      "Compute top-placement coordinates; if `top < 0`, use bottom placement instead. Do the same for left/right.",
      "Flip keeps the tooltip visible near the top of the page."
    ],
    [
      "Shift to stay in view",
      "Clamp the left coordinate: `left = Math.min(Math.max(left, 8), window.innerWidth - tooltipWidth - 8)`.",
      "Keeps it 8px from the edges; move the arrow to keep pointing at the trigger."
    ],
    [
      "Layering and touch",
      "Render with `popover=\"manual\"` (top layer) or a portal. On touch devices, rely on the trigger's visible label or aria-label; do not hide essential information in tooltips.",
      "Recalculate position on scroll and resize while open."
    ]
  ],
  detail: {
    gives: "Tooltips that help everyone, appear in the right place on any screen edge, are never clipped, and meet WCAG hover and focus rules.",
    not: "A tooltip is not a substitute for a visible label or for interactive popups; essential information and links belong elsewhere."
  },
  tables: [
    {
      at: 3,
      title: "WCAG 1.4.13 requirements",
      head: ["Requirement", "Meaning", "Implementation"],
      rows: [
        ["Dismissible", "Can be hidden without moving pointer or focus", "Escape closes it"],
        ["Hoverable", "Pointer can move onto it", "Hide delay; keep open while hovering the tooltip"],
        ["Persistent", "Stays until moved away or dismissed", "No auto-hide timer while hovered or focused"]
      ],
      note: "Most broken tooltips fail 'hoverable' or 'dismissible'."
    },
    {
      at: 5,
      title: "Flip and shift",
      head: ["Situation", "Action"],
      rows: [
        ["Trigger near top, placement top", "Flip to bottom"],
        ["Trigger near right edge", "Shift left to stay inside"],
        ["Both apply", "Flip first, then shift"]
      ],
      note: "Floating UI's flip() and shift() middleware do exactly this."
    }
  ],
  more: {
    5: {
      how: "Flip and shift maths for a top-placed tooltip:",
      lang: "js",
      code: "function place(trigger, tip, viewport, gap = 8, margin = 8) {\n  let top = trigger.top - tip.height - gap;\n  let side = 'top';\n  if (top < margin) { top = trigger.bottom + gap; side = 'bottom'; }   // flip\n  let left = trigger.left + trigger.width / 2 - tip.width / 2;\n  left = Math.min(Math.max(left, margin), viewport.width - tip.width - margin); // shift\n  return { side, top, left };\n}\nconst tip = { width: 160, height: 32 };\nconsole.log(place({ top: 20, bottom: 52, left: 10, width: 32 }, tip, { width: 390 }));\nconsole.log(place({ top: 300, bottom: 332, left: 350, width: 32 }, tip, { width: 390 }));",
      out: "{ side: 'bottom', top: 60, left: 8 }\n{ side: 'top', top: 260, left: 222 }",
      see: "Near the top it flips below; near the edges it shifts inward."
    }
  },
  staff: [
    "Once you're comfortable with the logic, standardise one Tooltip component (or a headless library) with fixed delays and placement rules across the product.",
    "Prefer visible labels for important controls; tooltips should be supplementary, especially for touch users.",
    "Adopt CSS anchor positioning with fallbacks where supported to remove JavaScript measuring.",
    "Test in scroll containers, near edges, with zoom and with keyboard only."
  ],
  deeper: {
    titles: [
      "One Tooltip component with shared rules",
      "Visible labels first",
      "CSS anchor positioning",
      "Edge, zoom and keyboard testing"
    ],
    next: ["dropdown-menu-button", "z-index-stacking-contexts", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Tooltip checklist",
    after: 3,
    points: [
      ["Triggers", "Hover and focus, with delays."],
      ["A11y", "aria-describedby, role=tooltip, Escape, hoverable."],
      ["Position", "Flip near top, shift near edges, top layer."]
    ]
  },
  senior: {
    layers: {
      title: "Tooltip problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Keyboard users never see it", "Hover-only events", "Show on focus too"],
        ["Disappears when moving onto it", "Hides instantly on leave", "Hide delay; keep open on tooltip hover"],
        ["Cut off at the top of the page", "No flip", "Flip to bottom"],
        ["Clipped inside a card", "overflow hidden ancestor", "Top layer or portal"],
        ["Screen reader does not read it", "No aria-describedby", "Link trigger to tooltip id"]
      ],
      note: "Focus, describedby, Escape, flip and shift, top layer."
    },
    groups: [
      [
        "Never in a tooltip",
        [
          ["Interactive content", "Links and buttons cannot be reached reliably."],
          ["Essential information", "Touch users may never see it."]
        ]
      ]
    ],
    measure: [
      "Keyboard and screen reader checks; visual checks at all four edges."
    ],
    code: {
      lang: "js",
      src: "const triggers = ['pointerenter', 'focus'];\nconst closers = ['pointerleave', 'blur', 'Escape'];\nconsole.log('open on:', triggers.join(', '), '| close on:', closers.join(', '));",
      see: "`open on: pointerenter, focus | close on: pointerleave, blur, Escape`."
    },
    add: "A strong answer opens on hover and focus with delays, links with aria-describedby and role tooltip, meets dismissible, hoverable and persistent rules, positions with flip and shift, renders in the top layer, and keeps interactive or essential content out."
  },
  sources: [
    ["W3C WAI: Tooltip Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/"],
    ["W3C: Understanding WCAG 1.4.13 Content on Hover or Focus", "https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html"],
    ["Floating UI: flip and shift", "https://floating-ui.com/docs/flip"]
  ],
  code: `import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export function Tooltip({ content, children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, side: 'top' });
  const triggerRef = useRef(null);
  const tipRef = useRef(null);
  const timer = useRef(0);
  const id = useId();

  const show = (delay = 400) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), delay); };
  const hide = (delay = 100) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), delay); };

  // Escape dismisses without moving focus
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Position before paint: flip and shift
  useLayoutEffect(() => {
    if (!open) return;
    const t = triggerRef.current.getBoundingClientRect();
    const tip = tipRef.current.getBoundingClientRect();
    let top = t.top - tip.height - 8, side = 'top';
    if (top < 8) { top = t.bottom + 8; side = 'bottom'; }                         // flip
    let left = t.left + t.width / 2 - tip.width / 2;
    left = Math.min(Math.max(left, 8), window.innerWidth - tip.width - 8);        // shift
    setPos({ top, left, side });
  }, [open]);

  return (
    <>
      <span
        ref={triggerRef}
        onPointerEnter={() => show()}
        onPointerLeave={() => hide()}
        onFocus={() => show(0)}
        onBlur={() => hide(0)}
        aria-describedby={open ? id : undefined}
      >
        {children}
      </span>
      {open && (
        <div
          ref={tipRef}
          id={id}
          role="tooltip"
          className={\`tooltip \${pos.side}\`}
          style={{ position: 'fixed', top: pos.top, left: pos.left }}
          onPointerEnter={() => clearTimeout(timer.current)}   // hoverable
          onPointerLeave={() => hide()}
        >
          {content}
        </div>
      )}
    </>
  );
}

// Usage: the button keeps its own accessible name
// <Tooltip content="Copy a link to this page">
//   <button type="button" aria-label="Copy link"><LinkIcon aria-hidden="true" /></button>
// </Tooltip>
// For layering, render the tooltip with the popover attribute or a portal to document.body.`,
  walk: [
    "Hover shows the tooltip after 400 ms and hides it after 100 ms; focus shows it immediately and blur hides it.",
    "An Escape listener closes it while open, meeting the dismissible rule.",
    "useLayoutEffect measures the trigger and tooltip before paint, flips below if there is no room above, and shifts horizontally to stay 8px inside the viewport.",
    "Moving the pointer onto the tooltip cancels the hide timer, so it is hoverable.",
    "The trigger links to the tooltip with aria-describedby while open, and the tooltip has role=\"tooltip\"; the button keeps its own aria-label."
  ],
  blocks: {
    main: ["jsx", "Tooltip with hover and focus, Escape, hoverable, flip and shift"],
    intro: "The flip and shift calculation:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Flip near the top, shift near the edges",
        src: "function place(trigger, tip, viewport, gap = 8, margin = 8) {\n  let top = trigger.top - tip.height - gap;\n  let side = 'top';\n  if (top < margin) { top = trigger.bottom + gap; side = 'bottom'; }   // flip\n  let left = trigger.left + trigger.width / 2 - tip.width / 2;\n  left = Math.min(Math.max(left, margin), viewport.width - tip.width - margin); // shift\n  return { side, top, left };\n}\nconst tip = { width: 160, height: 32 };\nconsole.log(place({ top: 20, bottom: 52, left: 10, width: 32 }, tip, { width: 390 }));\nconsole.log(place({ top: 300, bottom: 332, left: 350, width: 32 }, tip, { width: 390 }));",
        out: "{ side: 'bottom', top: 60, left: 8 }\n{ side: 'top', top: 260, left: 222 }",
        notes: [
          "Floating UI also handles scrolling containers, arrows and resize for you."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "top", label: "Trigger distance from top (px)", min: 0, max: 400, value: 20 },
      { id: "left", label: "Trigger distance from left (px)", min: 0, max: 380, value: 10 }
    ],
    run: v => {
      const side = v.top - 40 < 8 ? 'bottom (flipped)' : 'top';
      let left = v.left + 16 - 80;
      const shifted = left < 8 || left > 390 - 168;
      left = Math.min(Math.max(left, 8), 390 - 168);
      return `Placement: <b>${side}</b>, left ${Math.round(left)}px${shifted ? ' (shifted to stay on screen)' : ''}.`;
    }
  },
  exercises: [
    [
      "Keyboard access",
      "A tooltip opens only on mouseenter. Who is excluded and how do you fix it?",
      "Not everyone uses a mouse.",
      "Keyboard users. Also open on focus and close on blur; add Escape to dismiss."
    ],
    [
      "Disappearing tooltip",
      "Users with screen magnifiers say the tooltip vanishes when they move to read it. Which WCAG requirement fails?",
      "1.4.13.",
      "Hoverable: add a short hide delay and keep it open while the pointer is over the tooltip."
    ],
    [
      "Links in a tooltip",
      "Design wants a 'Learn more' link inside a tooltip. What do you suggest?",
      "Interactive content.",
      "Use a popover or toggletip that opens on click and can receive focus, not a tooltip."
    ]
  ],
  myths: [
    ["Tooltips are hover-only.", "They must also appear on keyboard focus."],
    ["A tooltip can replace a button's label.", "Give the button its own accessible name; tooltips are supplementary."],
    ["Instant show and hide feels best.", "Small delays prevent flicker and allow hovering onto it."],
    ["z-index solves clipping.", "Use the top layer or a portal."],
    ["Links in tooltips are fine.", "Interactive content needs a popover or dialog."]
  ],
  mistakes: [
    "Hover-only triggers.",
    "No Escape to dismiss.",
    "Instant hide on pointer leave.",
    "No flip/shift near edges.",
    "Essential or interactive content inside tooltips."
  ],
  say: "I open the tooltip on pointerenter and on focus, close on pointerleave and blur, with a show delay of about 400 ms and a short hide delay. The trigger references the tooltip with aria-describedby and the tooltip has role=\"tooltip\", while icon buttons keep their own aria-label. Following WCAG 1.4.13, Escape dismisses it, the pointer can move onto it without it vanishing, and it persists until the user moves away. For positioning I measure the trigger with getBoundingClientRect before paint, place it on the preferred side, flip to the opposite side if there's no room, and shift it along the edge to stay inside the viewport, which is what Floating UI's flip and shift do; CSS anchor positioning is the emerging native option. I render it in the top layer or a portal so it's never clipped, and I keep links and essential information out of tooltips.",
  follow: [
    "Close with: hover and focus, describedby, Escape, flip and shift, top layer.",
    ["What is a toggletip?", "A click-triggered popup for extra info, which can contain interactive content and works on touch."],
    ["Why useLayoutEffect for positioning?", "It runs before the browser paints, avoiding a visible jump."],
    ["How do you keep it positioned while scrolling?", "Recompute on scroll and resize (Floating UI's autoUpdate does this)."],
    ["Should the tooltip stay in the DOM when hidden?", "Either render conditionally or hide it; avoid aria-describedby pointing to visible-looking but hidden content inconsistently."]
  ],
  check: [
    ["Which attribute links the trigger to the tooltip?", "aria-describedby."],
    ["What are WCAG 1.4.13's three requirements?", "Dismissible, hoverable and persistent."]
  ],
  quiz: [
    ["What does flip do?", "Moves the tooltip to the opposite side when there is no room."],
    ["What does shift do?", "Slides it along the edge to stay inside the viewport."],
    ["Which key must dismiss it?", "Escape."],
    ["Why a show delay?", "To avoid flashing tooltips while the pointer crosses the page."]
  ],
  keys: [
    "Open on hover and focus, with delays.",
    "aria-describedby and role=tooltip; trigger keeps its own name.",
    "Dismissible, hoverable, persistent (WCAG 1.4.13).",
    "Flip and shift; top layer to avoid clipping."
  ],
  moreKeys: [
    "No interactive or essential content.",
    "Recompute on scroll and resize."
  ],
  rule: "Hover or focus, describe, dismiss, and always stay on screen.",
  portal: {
    good: [
      "Open on pointerenter AND focus (delays ~400/100 ms); trigger aria-describedby -> role=tooltip; Escape dismisses; hoverable (WCAG 1.4.13).",
      "Position with flip (opposite side) and shift (stay in viewport), Floating UI or anchor positioning; top layer/portal; no links inside."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "positioning"],
      src: "<button aria-label=\"Copy link\" aria-describedby={open ? tipId : undefined} onFocus={show} onBlur={hide}>…</button>\n{open && <div id={tipId} role=\"tooltip\">Copy a link</div>}"
    }
  }
});
