registerGuide("accessible-modal-component", {
  id: "accessible-modal-component",
  track: "machine",
  order: 23,
  level: "Hard",
  title: "Accessible Modal Dialog (focus trap, inert background, stacking)",
  concepts: ["react", "accessibility", "dialog", "focus management", "portals", "machine coding"],
  build: {
    time: "60 min",
    needs: [
      "Focus moves in, stays in and returns",
      "Background is inert and does not scroll",
      "Escape and backdrop close it",
      "Modals on top of modals"
    ]
  },
  goal: "You will be able to build a reusable React Modal component that opens a native dialog with showModal (or falls back to a portal with inert), traps focus, closes on Escape and backdrop click, returns focus to the opener, locks page scroll correctly even when modals are stacked (a confirm dialog opened from inside another modal), and exposes a clean controlled API.",
  expects: "This senior round goes beyond the basics: a controlled `open`/`onClose` API, syncing React state with the native dialog, focus return, scroll locking that survives nested modals (a counter), stacking order, preventing close during async work, and testing.",
  ask: [
    "Build a reusable <Modal open onClose> component.",
    "How do you keep React's open state in sync with the native dialog?",
    "What happens when a second modal opens on top of the first?",
    "How do you prevent closing while a save is in progress?"
  ],
  words: [
    ["Controlled modal", "The parent owns `open` and receives `onClose`; the modal never decides on its own whether it is open."],
    ["showModal() / close()", "Native dialog methods: open in the top layer with an inert background, and close."],
    ["cancel event", "Fired when Escape is pressed; you can preventDefault to block closing."],
    ["close event", "Fired whenever the dialog closes; the place to tell React via onClose."],
    ["Focus trap", "Keeping Tab focus inside the modal; showModal provides it, custom modals need inert or a trap."],
    ["Focus return", "Restoring focus to the element focused before opening."],
    ["Scroll lock counter", "Counting open modals so the page unlocks only when the last one closes."],
    ["Stacking", "Several modals open at once; the newest is on top and the only interactive one."],
    ["Portal", "Rendering the modal at document.body level (createPortal), needed for custom modals; native dialog uses the top layer."],
    ["Busy state", "While an async action runs, Escape and backdrop clicks are ignored to avoid losing work."],
    ["aria-labelledby / aria-describedby", "Name and description of the dialog."],
    ["Testing Library", "Tests that open the modal, press Tab and Escape, and assert focus and visibility like a user would."]
  ],
  like: [
    "A meeting room that locks behind you",
    "Entering the meeting room (opening the modal), the door closes behind you so you cannot wander into the office (inert background). If someone opens a smaller side room from inside (a nested confirm), the main room stays locked until everyone has left both. When you leave, you return to exactly where you were sitting (focus return).",
    [
      ["Controlled open", "The receptionist decides who is in the room."],
      ["Inert background", "The locked door to the office."],
      ["Scroll lock counter", "The office lights stay dimmed until the last room is empty."],
      ["Focus return", "Back to your own desk afterwards."]
    ]
  ],
  flow: [
    "Controlled API: open, onClose, title, children",
    "Effect: open → remember active element, showModal(); closed → close()",
    "Native events: cancel (Escape) and close → call onClose; block while busy",
    "Scroll lock with a shared counter; stacking handled by the top layer",
    "Focus return on close; tests for keyboard behaviour"
  ],
  who: ["controlled open", "sync with showModal", "cancel and close events", "lock counter", "focus return"],
  read: "Make the modal controlled: when `open` becomes true, remember the focused element and call showModal(); when false, call close(). Turn the dialog's cancel and close events into onClose (ignoring them while busy), lock scrolling with a shared counter so nested modals work, rely on the top layer for stacking, and restore focus to the opener.",
  explain: [
    "A reusable modal should be controlled: the parent decides with `open` and listens with `onClose`. Inside, keep a ref to a native `<dialog>`. In an effect, when `open` becomes true, store `document.activeElement` (the opener) and call `dialog.showModal()`; when it becomes false, call `dialog.close()` if it is still open. This keeps React state and the browser's state in sync. The native dialog then gives you the top layer, an inert background, Escape handling and initial focus.",
    "The browser can close the dialog without React asking: Escape fires a `cancel` event, and form method=\"dialog\" buttons close it. Listen for `cancel` and call `preventDefault()` plus `onClose()`, so React stays the source of truth and can refuse to close (for example while `busy` is true during a save). Backdrop clicks are a click on the dialog element itself; treat them the same way. When the dialog's open prop goes false, the effect closes it and restores focus to the stored opener if it still exists.",
    "Stacking and scroll lock are the senior details. Opening a confirm dialog from inside a modal works naturally with the top layer: the newest showModal dialog is on top and the one below becomes inert. But scroll locking must not break: if each modal sets `overflow: hidden` on open and removes it on close, closing the inner confirm would unlock the page while the outer modal is still open. Use a shared counter: increment on open, decrement on close, and only remove the lock when it reaches zero. If you cannot use dialog (very old browser support targets), render through a portal, set `inert` on the app root, add role=\"dialog\" and aria-modal, and handle Escape and focus yourself."
  ],
  steps: [
    [
      "API and markup",
      "`<Modal open={open} onClose={() => setOpen(false)} title=\"Edit address\">…</Modal>` renders `<dialog ref aria-labelledby={titleId}><h2 id={titleId}>{title}</h2>{children}<button onClick={onClose}>Close</button></dialog>`.",
      "Simple, controlled, labelled."
    ],
    [
      "Sync open state",
      "`useEffect(() => { const d = ref.current; if (open && !d.open) { opener.current = document.activeElement; d.showModal(); lock(); return () => unlock(); } if (!open && d.open) d.close(); }, [open]);`",
      "React decides; the dialog follows."
    ],
    [
      "Route native closes through onClose",
      "`onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}` and backdrop: `onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}`.",
      "Escape and backdrop cannot bypass React or close during a save."
    ],
    [
      "Focus return",
      "When open becomes false, after closing: `opener.current?.focus?.()` (check the element is still in the document).",
      "Users continue where they left off."
    ],
    [
      "Scroll lock counter",
      "Module-level `let locks = 0; function lock() { if (locks++ === 0) document.documentElement.style.overflow = 'hidden'; } function unlock() { if (--locks === 0) document.documentElement.style.overflow = ''; }`.",
      "Nested modals no longer unlock the page early."
    ],
    [
      "Test like a user",
      "With Testing Library: open, assert the heading is focused or first control; press Tab repeatedly and assert focus stays inside; press Escape and assert onClose was called and focus returned.",
      "Behaviour tests catch regressions in focus logic."
    ]
  ],
  detail: {
    stepper: {
      at: 2,
      title: "Opening, stacking and closing safely",
      boxes: {
        btn: ["Opener button", 0, 1],
        m1: ["Modal 1 (showModal)", 1, 1],
        m2: ["Modal 2 (top layer)", 2, 1],
        lock: ["scrollLocks = 2", 2, 2],
        back: ["Background inert", 1, 0]
      },
      arrows: [["btn", "m1"], ["m1", "back"], ["m1", "m2"], ["m2", "lock"]],
      frames: [
        {
          caption: "When `open` flips true, save `document.activeElement` (the opener button) in a ref before calling `dialog.showModal()`.",
          on: ["btn", "m1"],
          hide: ["m2", "lock", "back"]
        },
        {
          caption: "The browser places the dialog in the top layer and makes the rest of the page inert automatically — no fragile z-index wars or manual focus trap.",
          on: ["m1", "back"],
          hide: ["m2", "lock"]
        },
        {
          caption: "A second modal opens on top. Body scroll lock increments a reference counter (`1 -> 2`) instead of toggling a boolean.",
          on: ["m1", "m2", "lock"],
          text: { lock: "scrollLocks = 2" }
        },
        {
          caption: "Pressing Escape fires `cancel` on only the top dialog. Call `e.preventDefault()` so React stays the single source of truth via `onClose`.",
          on: ["m2", "lock"],
          text: { lock: "scrollLocks = 1" }
        },
        {
          caption: "When Modal 2 closes, `scrollLocks` drops to `1` so scrolling stays locked for Modal 1. Focus returns to the element that opened Modal 2.",
          on: ["btn", "m1", "lock"],
          text: { lock: "scrollLocks = 1" }
        }
      ]
    },
    gives: "A reusable modal that every team can use safely: correct focus, no background interaction, nested dialogs that work, no scroll glitches and no accidental closing during saves.",
    not: "A good component does not make modals the right UX everywhere; avoid stacking many dialogs and prefer inline editing when possible."
  },
  tables: [
    {
      at: 3,
      title: "Who closes the modal?",
      head: ["Trigger", "Native behaviour", "Our handling"],
      rows: [
        ["Escape", "cancel then close", "preventDefault, call onClose (unless busy)"],
        ["Backdrop click", "Nothing by default", "If target is the dialog, call onClose (unless busy)"],
        ["Close button", "-", "Call onClose"],
        ["Parent sets open=false", "-", "Effect calls dialog.close() and restores focus"]
      ],
      note: "React's open prop stays the single source of truth."
    },
    {
      at: 5,
      title: "Scroll lock with and without a counter",
      head: ["Sequence", "Naive lock", "Counter lock"],
      rows: [
        ["Open modal A", "Locked", "Locked (1)"],
        ["Open confirm B on top", "Locked", "Locked (2)"],
        ["Close B", "Unlocked (bug)", "Locked (1)"],
        ["Close A", "Unlocked", "Unlocked (0)"]
      ],
      note: "The counter keeps the page locked until the last modal closes."
    }
  ],
  more: {
    5: {
      how: "Model the scroll lock counter with nested modals:",
      lang: "js",
      code: "let locks = 0;\nlet overflow = '';\nconst lock = () => { if (locks++ === 0) overflow = 'hidden'; };\nconst unlock = () => { if (--locks === 0) overflow = ''; };\nlock();            // modal A opens\nlock();            // confirm B opens on top\nunlock();          // B closes\nconsole.log('after closing B:', overflow || 'scrollable', '(locks ' + locks + ')');\nunlock();          // A closes\nconsole.log('after closing A:', overflow || 'scrollable', '(locks ' + locks + ')');",
      out: "after closing B: hidden (locks 1)\nafter closing A: scrollable (locks 0)",
      see: "The page stays locked while modal A is still open."
    }
  },
  staff: [
    "Once you're comfortable with the component, centralise it in the design system so teams never hand-roll modals; include size variants, a confirm helper and documented behaviours.",
    "Account for scrollbar width when locking (add padding-right equal to the scrollbar width, or use scrollbar-gutter: stable) to avoid layout shift.",
    "Handle route changes: close modals on navigation or make modal state part of the URL for deep links.",
    "Audit nested dialogs: limit stacking depth and make sure toasts and the topmost dialog interplay is defined."
  ],
  deeper: {
    titles: [
      "A design-system Modal with a confirm helper",
      "Avoiding layout shift when locking scroll",
      "Modals and routing",
      "Policies for stacking"
    ],
    next: ["accessible-modal-dialog-element", "dropdown-menu-button", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Modal behaviour tests",
    after: 3,
    points: [
      ["Open", "Focus moves inside; background inert."],
      ["Nested", "Confirm on top; closing it keeps page locked."],
      ["Close", "Escape blocked while busy; focus returns after."]
    ]
  },
  senior: {
    layers: {
      title: "Modal component problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Escape closes but React thinks it is open", "Native close not routed to onClose", "Handle cancel, call onClose"],
        ["Page scrolls after closing nested confirm", "Naive scroll lock", "Shared lock counter"],
        ["Modal closes mid-save", "Escape/backdrop always close", "Ignore while busy"],
        ["Focus lost after close", "No opener stored", "Store activeElement on open, restore on close"],
        ["Content behind is clickable (custom modal)", "No inert", "inert on app root or use showModal"]
      ],
      note: "Controlled state plus native dialog covers most of it."
    },
    groups: [
      [
        "Fallback without dialog",
        [
          ["Render", "Portal to body, role=\"dialog\", aria-modal=\"true\"."],
          ["Behaviour", "inert on app root, Escape handler, focus first element, restore focus."]
        ]
      ]
    ],
    measure: [
      "Automated keyboard tests; manual screen reader checks."
    ],
    code: {
      lang: "js",
      src: "const events = ['cancel (Escape)', 'backdrop click', 'close button'];\nconst busy = true;\nconsole.log(events.map((e) => e + ': ' + (busy && e !== 'close button' ? 'ignored' : 'onClose')).join(' | '));",
      see: "`cancel (Escape): ignored | backdrop click: ignored | close button: onClose`. While busy, only explicit actions close (you may disable the button too)."
    },
    add: "A strong answer builds a controlled modal over native dialog, syncs open with showModal and close, routes cancel and backdrop through onClose with a busy guard, restores focus, locks scroll with a counter for nested modals, and tests keyboard behaviour."
  },
  scenario: {
    title: "a custom modal div that traps keyboard users out — and breaks inside modals",
    text: [
      "Your checkout team built `<Modal>` with `position: fixed`, a dark backdrop `<div>`, and a `keydown` handler for Escape. QA files three bugs before launch: pressing Tab escapes behind the dialog into the checkout button, closing the modal drops focus back to `<body>`, and opening a 'Confirm delete' modal on top of an 'Edit address' modal unlocks body scrolling when the top one closes."
    ],
    code: {
      lang: "jsx",
      src: "function Modal({ open, onClose, children }) {\n  if (!open) return null;\n  return (\n    <div className=\"backdrop\" onClick={onClose}>\n      <div className=\"box\" onClick={(e) => e.stopPropagation()}>{children}</div>\n    </div>\n  );\n}"
    },
    asks: [
      "Which accessibility problems does the native `<dialog>` element with `showModal()` solve for free?",
      "Why must you listen to `onCancel` and prevent default when a save is in progress?",
      "How do you keep body scrolling locked when two modals are stacked?"
    ]
  },
  prereqs: ["accessible-modal-dialog-element", "keyboard-navigation-focus", "dropdown-menu-button"],
  edge: [
    {
      q: "How do you close a `<dialog>` on backdrop click without closing on clicks inside it?",
      a: "The backdrop is part of the `<dialog>` element itself, so check `event.target === dialogRef.current` — or even better, verify the click coordinates fall outside `dialog.getBoundingClientRect()` so keyboard clicks and child padding quirks never misfire."
    },
    {
      q: "The user drags text inside the modal and releases the mouse button on the backdrop. Should it close?",
      a: "No! Track `pointerdown` starting on the backdrop (not just `click`). If the press started inside the dialog box, ignore the backdrop release."
    },
    {
      q: "What if the opener button was removed from the DOM before the modal closed (for example, 'Delete item')?",
      a: "Calling `opener.focus()` on a detached element drops focus to `<body>`. Check `opener.isConnected` first and fall back to the parent heading or container with `tabIndex={-1}`."
    },
    {
      q: "Why shouldn't `autoFocus` always go to the destructive 'Delete' button?",
      a: "A user hitting Enter by reflex could delete data permanently. Put initial focus on Cancel, the first form field, or the dialog heading (`tabIndex={-1}`) for destructive confirmations."
    },
    {
      q: "Does `<dialog>` still need `aria-labelledby`?",
      a: "Yes. Always link `aria-labelledby` to the visible heading ID inside the modal (or `aria-label` if there is no visible title) so screen readers announce what dialog opened."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: HTMLDialogElement", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement"],
    ["MDN: HTMLDialogElement cancel event", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event"],
    ["W3C WAI: Dialog (Modal) Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/"]
  ],
  code: `import { useEffect, useId, useRef } from 'react';

let locks = 0;
function lockScroll() { if (locks++ === 0) document.documentElement.style.overflow = 'hidden'; }
function unlockScroll() { if (--locks === 0) document.documentElement.style.overflow = ''; }

export function Modal({ open, onClose, title, children, busy = false }) {
  const ref = useRef(null);
  const opener = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement;   // remember who opened it
      dialog.showModal();                         // top layer + inert background
      lockScroll();
      return () => {
        unlockScroll();
        if (dialog.open) dialog.close();
        const el = opener.current;
        if (el && document.contains(el)) el.focus();   // focus return
      };
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}          // Escape
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }} // backdrop
      className="modal"
    >
      <div className="modal-body">
        <h2 id={titleId}>{title}</h2>
        {children}
        <button type="button" onClick={onClose} disabled={busy}>Close</button>
      </div>
    </dialog>
  );
}

// Nested usage: a confirm inside an edit modal
// <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit address" busy={saving}>
//   <AddressForm onDelete={() => setConfirmOpen(true)} />
//   <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete address?">
//     <button onClick={deleteAddress}>Delete</button>
//   </Modal>
// </Modal>
//
// CSS: .modal { padding: 0; } .modal-body { padding: 20px; }  (so clicks on the
// dialog element itself are backdrop clicks) and .modal::backdrop { background: rgb(0 0 0 / .5); }`,
  walk: [
    "The modal is controlled by `open` and reports closing through `onClose`.",
    "When open becomes true, the effect remembers the focused element, calls showModal() and increments the scroll lock counter; its cleanup closes the dialog, decrements the counter and returns focus.",
    "Escape triggers cancel, which is prevented and turned into onClose unless busy, so React stays the source of truth.",
    "Clicks whose target is the dialog element itself (the padding-free outer box) count as backdrop clicks.",
    "Nested modals stack in the top layer; the counter keeps the page locked until the last one closes."
  ],
  blocks: {
    main: ["jsx", "Controlled Modal over native dialog with busy guard, focus return and lock counter"],
    intro: "Why a scroll lock counter is needed for nested modals:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Counter-based scroll lock",
        src: "let locks = 0;\nlet overflow = '';\nconst lock = () => { if (locks++ === 0) overflow = 'hidden'; };\nconst unlock = () => { if (--locks === 0) overflow = ''; };\nlock();            // modal A opens\nlock();            // confirm B opens on top\nunlock();          // B closes\nconsole.log('after closing B:', overflow || 'scrollable', '(locks ' + locks + ')');\nunlock();          // A closes\nconsole.log('after closing A:', overflow || 'scrollable', '(locks ' + locks + ')');",
        out: "after closing B: hidden (locks 1)\nafter closing A: scrollable (locks 0)",
        notes: [
          "A naive implementation would make the page scrollable after closing B."
        ]
      },
      {
        lang: "js",
        title: "reference-counted scroll lock for stacked modals",
        src: "function createScrollLock(target) {\n  let count = 0;\n  let savedOverflow = '';\n  return {\n    lock() {\n      if (count === 0) {\n        savedOverflow = target.style.overflow;\n        target.style.overflow = 'hidden';\n      }\n      count++;\n      return count;\n    },\n    unlock() {\n      if (count === 0) return 0;\n      count--;\n      if (count === 0) target.style.overflow = savedOverflow;\n      return count;\n    },\n    get count() { return count; },\n  };\n}\n\nconst body = { style: { overflow: 'auto' } };\nconst locker = createScrollLock(body);\nlocker.lock();                  // modal 1 opens\nlocker.lock();                  // modal 2 opens on top\nlocker.unlock();                // modal 2 closes -> STILL locked\nconsole.log('after 1 close:', body.style.overflow, 'count:', locker.count);\nlocker.unlock();                // modal 1 closes -> restored\nconsole.log('after 2 close:', body.style.overflow, 'count:', locker.count);",
        out: "after 1 close: hidden count: 1\nafter 2 close: auto count: 0",
        notes: [
          "Restoring `savedOverflow` instead of forcing `''` preserves any existing inline style on `<body>`.",
          "Guarding `if (count === 0) return 0` stops an extra cleanup call in React Strict Mode from making the counter negative."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "open", label: "Modals open (0–3)", min: 0, max: 3, value: 2 },
      { id: "busy", label: "Top modal busy saving (0/1)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.open === 0) return 'No modal: page scrollable and interactive.';
      const top = `Modal ${v.open} on top (interactive); ${v.open > 1 ? `modals 1–${v.open - 1} inert below` : 'page inert'}.`;
      const esc = v.busy ? 'Escape and backdrop ignored while saving.' : 'Escape closes only the top modal; page stays locked until all close.';
      return `${top} ${esc}`;
    }
  },
  exercises: [
    [
      "State out of sync",
      "Pressing Escape closes the dialog, but reopening via the button does nothing. Why?",
      "Who knows the dialog closed?",
      "The browser closed it but React's open is still true, so setting it to true again is not a change. Handle cancel/close and call onClose."
    ],
    [
      "Nested scroll bug",
      "After closing a confirm dialog opened from an edit modal, the page behind becomes scrollable. Fix?",
      "Who unlocks scrolling?",
      "Use a shared lock counter so only the last closing modal removes the lock."
    ],
    [
      "Closing during save",
      "Users press Escape while 'Saving…' and lose their edits. What do you change?",
      "Busy state.",
      "Pass busy and ignore cancel and backdrop clicks while it is true; disable the close button too."
    ]
  ],
  myths: [
    ["The native dialog manages its own state, so React does not need to know.", "Route cancel and close through onClose to keep React as the source of truth."],
    ["Each modal can lock scroll independently.", "Nested modals need a counter."],
    ["Nested modals need z-index management.", "showModal's top layer stacks them in order."],
    ["Focus return happens automatically in all cases.", "Store and restore the opener for reliability."],
    ["Portals are always required.", "Native dialog uses the top layer; portals are for custom fallbacks."]
  ],
  mistakes: [
    "Uncontrolled native closes.",
    "Naive scroll lock.",
    "No busy guard.",
    "No focus return.",
    "Backdrop detection with padding on the dialog element."
  ],
  say: "I'd make the Modal controlled with open and onClose, rendering a native dialog. An effect watches open: when it becomes true it remembers document.activeElement, calls showModal for the top layer, inert background and initial focus, and increments a shared scroll-lock counter; its cleanup closes the dialog, decrements the counter and restores focus to the opener. The browser can close dialogs itself, so I handle the cancel event from Escape with preventDefault and call onClose, and treat clicks on the dialog element itself as backdrop clicks, both ignored while a busy prop is true during saves. Nested modals, like a confirm inside an edit modal, stack in the top layer automatically, and the counter means the page only unlocks when the last one closes. Without dialog support I'd portal to body, set inert on the app root, use role=dialog and aria-modal, and handle Escape and focus manually. I test it with Testing Library: focus moves in, Tab stays inside, Escape calls onClose and focus returns.",
  follow: [
    "Close with: controlled state, native dialog, busy guard, lock counter, focus return.",
    ["How do you avoid layout shift on scroll lock?", "Use scrollbar-gutter: stable on html, or add padding equal to the scrollbar width when locking."],
    ["Why preventDefault on cancel?", "So React decides whether to close (and can refuse while busy)."],
    ["How would you animate it?", "Use @starting-style and transition-behavior: allow-discrete for open/close, or delay close until an exit animation ends."],
    ["What if the opener was removed?", "Check document.contains before focusing; otherwise focus a sensible fallback like the main heading."]
  ],
  check: [
    ["Why make the modal controlled?", "So the parent's state is the single source of truth and stays in sync with the dialog."],
    ["Why use a scroll lock counter?", "So closing a nested modal does not unlock the page while another is still open."]
  ],
  quiz: [
    ["Which event fires when Escape is pressed on a modal dialog?", "cancel."],
    ["How do you detect a backdrop click?", "The click target is the dialog element itself (with content in an inner wrapper)."],
    ["What should happen while busy?", "Escape and backdrop clicks are ignored."],
    ["How do stacked showModal dialogs layer?", "The newest is on top in the top layer; the ones below become inert."]
  ],
  keys: [
    "Controlled open/onClose over native dialog.",
    "Sync with showModal/close in an effect; route cancel and backdrop to onClose.",
    "Busy guard, focus return to opener.",
    "Scroll lock counter for nested modals."
  ],
  moreKeys: [
    "Portal + inert fallback without dialog.",
    "Test with Testing Library."
  ],
  rule: "React decides, the dialog follows, the last one out unlocks the page.",
  portal: {
    good: [
      "Controlled <Modal open onClose>: effect calls showModal (store opener, lock++) / close (unlock--, restore focus); top layer stacks nested modals.",
      "onCancel preventDefault → onClose unless busy; backdrop = click target is dialog; shared scroll-lock counter; portal + inert fallback."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "dialog", "accessibility"],
      src: "<dialog ref={ref} onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}>…</dialog>"
    }
  }
});
