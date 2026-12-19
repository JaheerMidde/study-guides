registerGuide("custom-modal-overlay", {
  id: "custom-modal-overlay",
  track: "vanilla",
  order: 7,
  level: "Medium",
  title: "Custom Modal Overlay (native DOM, accessible)",
  concepts: ["dom", "accessibility", "focus", "events"],
  goal: "You will be able to build a **production-grade accessible modal overlay** in vanilla DOM — mastering **`<dialog>` + `showModal()`** (and how to build it manually with `role='dialog'`, `aria-modal='true'`), **focus trapping (`Tab`/`Shift+Tab`)**, **focus restoration on close**, **`Escape` key & backdrop click**, **scroll locking**, and **`inert`** on background content!",
  expects: "This Medium UI engineering question tests real-world craft: anyone can show a centered `<div>`. Senior interviewers check **keyboard accessibility** (focus moves inside on open, traps inside, restores to trigger on close), **screen reader isolation** (`inert` / `aria-modal` / `aria-labelledby`), **backdrop click without accidental child-click close**, and **clean teardown**.",
  ask: [
    "Build an accessible modal overlay using native DOM APIs.",
    "Why is native `<dialog>` + `showModal()` usually better than a custom `<div>` overlay?",
    "How do you trap focus (`Tab` / `Shift+Tab`) and restore focus back to the trigger button on close?",
    "How do you close on backdrop click **without** closing when users drag-select text inside the modal?"
  ],
  words: [
    ["`<dialog>` + `showModal()`", "Native HTML element that opens in the **top layer**, renders `::backdrop`, handles `Escape`, traps focus and marks the background **`inert`** automatically!"],
    ["Top layer", "Special browser rendering plane **above every `z-index` on the page** (solves stacking-context / `overflow: hidden` modal bugs forever!)."],
    ["Focus trap", "Keeping `Tab` and `Shift+Tab` cycling strictly inside the modal while it is open (never tabbing into hidden buttons behind it)."],
    ["Focus restoration", "Saving `const opener = document.activeElement` before opening and calling `opener?.focus()` when closing!"],
    ["`inert` attribute", "Native HTML attribute making background siblings unclickable, untabbable and hidden from screen readers simultaneously."],
    ["`aria-modal='true'`", "Tells assistive technology that content behind `role='dialog'` is inactive while the modal is open."],
    ["`aria-labelledby`", "Connects the dialog to its visible `<h2>` title so screen readers announce *'Delete account, dialog'* immediately on open."],
    ["Backdrop click trap", "If a user presses mouse down inside the modal, drags out to highlight text, and releases on the backdrop, `click` fires on the backdrop — check `mousedown` target OR `e.target === backdrop` carefully!"],
    ["Scroll lock", "Preventing the background page from scrolling while the modal is open (e.g. `document.body.style.overflow = 'hidden'` with scrollbar-shift care, or CSS `:has(dialog[open])`)."],
    ["`overscroll-behavior: contain`", "CSS property preventing scroll gestures inside a tall modal from chaining to the background page!"],
    ["`Escape` / `cancel` event", "Keyboard dismiss shortcut — native `<dialog>` fires a cancellable `cancel` event before closing."],
    ["Stacked / nested modals", "Opening a confirm modal on top of a settings modal — only the **topmost** modal should respond to `Escape` and trap focus!"]
  ],
  like: [
    "A soundproof private meeting room",
    "This makes all 6 accessibility rules instantly intuitive.",
    [
      ["Opening (`inert` + focus in)", "You walk inside and close the door — you can't accidentally poke buttons in the hallway (`Tab` trap), and the conversation starts inside the room."],
      ["`Escape` / Cancel / Backdrop", "Three clean exits everyone knows how to find."],
      ["Focus restoration", "When you step out, you return right back to the **exact chair you came from** (`opener.focus()`) — never teleported to the front door (`<body>`)!"]
    ]
  ],
  flow: [
    "Save `opener = document.activeElement`",
    "Render modal in top layer (`<dialog>.showModal()` or portal + `inert`)",
    "Label with `role='dialog'`, `aria-modal='true'`, `aria-labelledby`",
    "Trap `Tab`/`Shift+Tab`, listen `Escape` & safe backdrop click",
    "On close: unlock scroll, remove listeners, **`opener?.focus()`**"
  ],
  who: ["`<dialog>` top layer", "focus trap", "restore focus", "`inert` bg", "safe backdrop"],
  read: "Prefer native **`<dialog>` + `showModal()`** first; if building manually, handle **`inert`, `aria-labelledby`, focus trap, safe backdrop close, `Escape`, scroll lock, and focus restoration**.",
  explain: [
    "In modern browsers, **`<dialog>` opened with `.showModal()`** gives you **almost everything free**: it mounts in the **top layer** (bypassing every `z-index` / `overflow: hidden` trap!), paints `::backdrop`, handles `Escape`, traps focus, marks background content **`inert`**, and even **restores focus** automatically when `.close()` is called!",
    "Interviewers still ask how to build one manually so they know you understand the mechanics underneath: (1) save **`const lastFocused = document.activeElement`** before opening; (2) give the dialog **`role='dialog'`**, **`aria-modal='true'`**, and **`aria-labelledby`** pointing at its heading; (3) trap **`Tab` / `Shift+Tab`** between the first and last focusable elements inside the modal; (4) mark sibling page content **`inert`** (so screen readers can't arrow-navigate behind it); (5) close on `Escape` and safe backdrop click (**only when both `pointerdown` and `click` started on the backdrop** so text-drag selection doesn't accidentally dismiss a form!); (6) restore `lastFocused?.focus()` and unlock scroll on close."
  ],
  steps: [
    [
      "Check native `<dialog>` first (and know its edge cases)",
      "`dialog.showModal()` gives top layer + `::backdrop` + focus trap + `Escape` + `inert` out of the box.",
      "Note: you still wire **backdrop click** manually on `<dialog>` and add `overscroll-behavior: contain` / scroll lock if needed."
    ],
    [
      "Save opener & wire ARIA semantics",
      "Store `const opener = document.activeElement;` *before* opening. Set `role='dialog'`, `aria-modal='true'`, and `aria-labelledby='modal-title-id'` on the dialog box.",
      "Move initial focus inside (e.g. `autofocus`, close button, or dialog container with `tabindex='-1'` — for destructive dialogs, focus **Cancel**, NOT Delete!)."
    ],
    [
      "Build the keyboard focus trap (`Tab` / `Shift+Tab`)",
      "Query focusable descendants dynamically on each `Tab` press (`a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])`, filtering hidden elements).",
      "If `Shift+Tab` on first → wrap to last; if `Tab` on last → wrap to first (calling `e.preventDefault()`)."
    ],
    [
      "Close safely on `Escape` & backdrop click",
      "For backdrop clicks, check `pointerDownOnBackdrop` (set on `pointerdown` when `e.target === backdrop`, cleared otherwise) so dragging text *out* of an input onto the backdrop never closes the modal unexpectedly!",
      "Always support `Escape` — unless a dirty-form confirmation intercepts it explicitly."
    ],
    [
      "Lock background scroll cleanly & mark background `inert`",
      "Add `overflow: hidden` (optionally compensating `padding-right` for scrollbar width — or CSS `scrollbar-gutter: stable`!) plus `overscroll-behavior: contain` inside the modal body.",
      "Mark background root sibling `inert` so virtual cursors in VoiceOver/NVDA stay inside the dialog."
    ],
    [
      "Restore focus & clean up all listeners on close",
      "Remove `keydown`/`pointerdown` listeners (via `AbortController.abort()`!), restore prior `overflow` & `inert` state, and call `opener?.focus()` if `opener?.isConnected`!",
      "Also handle **nested modals** cleanly by only letting the topmost open modal react to `Escape`."
    ]
  ],
  detail: {
    gives: "Keyboard-complete, screen-reader-safe, drag-proof modal overlay immune to `z-index` wars and lost focus.",
    not: "A modal with `z-index: 9999` alone is **not** accessible — keyboard users tab straight behind it and screen readers read the hidden page!"
  },
  tables: [
    {
      at: 2,
      title: "Native `<dialog>.showModal()` vs Custom `<div>` Modal",
      head: ["Requirement", "Native `<dialog>`", "Custom `<div>` overlay"],
      rows: [
        ["Escape `z-index` / `overflow: hidden`", "**Top layer (free!)**", "Needs portal + `z-index` discipline"],
        ["Background `inert` + `::backdrop`", "**Free!**", "Manual `inert` + backdrop div"],
        ["`Escape` key close", "**Free (`cancel` event)**", "Manual `keydown` listener"],
        ["Focus trap & restore", "**Built in**", "Manual `Tab`/`Shift+Tab` + `opener.focus()`"],
        ["Backdrop click-to-close", "Manual (~4 lines)", "Manual (~4 lines, guard drag-select!)"],
        ["Scroll lock", "CSS `:has(dialog[open])` / JS", "Manual `overflow: hidden`"]
      ],
      note: "Always start with **native `<dialog>`** in interviews, then walk through the manual focus trap & `inert` mechanics to show deep mastery!"
    }
  ],
  more: {
    3: {
      how: "Test the circular focus-wrap index math cleanly in Node:",
      lang: "js",
      code: "function nextFocusIndex(current, total, shiftKey) {\n  if (total === 0) return -1;\n  if (shiftKey) return current <= 0 ? total - 1 : current - 1;\n  return current >= total - 1 ? 0 : current + 1;\n}\nconsole.log('Tab from last (2 of 3):', nextFocusIndex(2, 3, false));\nconsole.log('Shift+Tab from first (0 of 3):', nextFocusIndex(0, 3, true));",
      out: "Tab from last (2 of 3): 0\nShift+Tab from first (0 of 3): 2",
      see: "Wrapping `2 → 0` and `0 → 2` keeps keyboard navigation locked cleanly inside the modal!"
    }
  },
  staff: [
    "**Destructive action focus safety:** on a *'Delete 500 records?'* modal, put initial focus on **Cancel** (or the dialog title), **never** on the red **Delete** button (prevents accidental `Enter`/`Space` wipes!).",
    "**Watch the drag-select backdrop bug:** users frequently click inside a modal `<input>`, drag to highlight text, and release the mouse on the dimmed backdrop. Checking `e.target === backdrop` on `click` *alone* closes the modal and loses their form! Record `pointerdown` target too.",
    "**Always re-query focusables on every `Tab`**, not once on open — dynamic modals (expanding accordions, loaded buttons, toggled disabled states) change the focusable list while open!",
    "Use **`scrollbar-gutter: stable`** (or restore exact prior `body.style.overflow`) to prevent jarring horizontal layout shift when hiding the vertical scrollbar."
  ],
  deeper: {
    titles: [
      "Top-layer `<dialog>` vs CSS stacking contexts & portals",
      "Preventing accidental backdrop close during drag-selection",
      "Focus placement on destructive confirmation modals",
      "Handling stacked/nested modals via an open-modal stack"
    ],
    next: ["accessibility-basics", "event-delegation-helper", "js-dom-events"]
  },
  practice: {
    title: "Modal QA in 30 seconds (no screen reader needed)",
    after: 1,
    points: [
      ["Keyboard only", "Press `Enter` on trigger → hit `Tab` 10× (stays inside!) → hit `Shift+Tab` (wraps!) → press `Escape` (focus lands right back on trigger!)."],
      ["Drag test", "Highlight text from inside the modal out onto the backdrop and release — modal must **stay open**!"],
      ["Scroll test", "Wheel-scroll inside modal — background page stays locked."]
    ]
  },
  senior: {
    layers: {
      title: "Accessible modal architecture",
      head: ["Layer", "Implementation"],
      rows: [
        ["Semantics", "`<dialog>` (or `role='dialog'`, `aria-modal='true'`, `aria-labelledby`)"],
        ["Stacking", "Browser **top layer** via `showModal()` (never `z-index: 99999`!)"],
        ["Focus", "Save `opener`, focus safe target inside, wrap `Tab`/`Shift+Tab`, restore `opener.focus()`"],
        ["Isolation", "Native `showModal()` or `inert` attribute on background siblings"],
        ["Dismiss", "`Escape` + drag-safe backdrop (`pointerdown` + `click` both on backdrop)"],
        ["Cleanup", "`AbortController.abort()` removes all listeners, restores `overflow`/`inert`"]
      ],
      note: "Check `opener?.isConnected` before calling `.focus()` in case the trigger button disappeared while the modal was open."
    },
    groups: [
      [
        "Avoid stale focusable cache",
        [
          ["Dynamic content", "Re-query focusable elements inside the `Tab` handler so newly enabled/rendered inputs are immediately reachable."]
        ]
      ]
    ],
    measure: [
      "**Audit:** verify Tab trap, Shift+Tab wrap, focus restoration, `Escape`, drag-select backdrop safety, and background scroll lock."
    ],
    code: {
      lang: "js",
      src: "const isBackdropClose = (downTarget, clickTarget, backdrop) => downTarget === backdrop && clickTarget === backdrop;\nconsole.log('drag-out:', isBackdropClose('input', 'backdrop', 'backdrop'), '| real click:', isBackdropClose('backdrop', 'backdrop', 'backdrop'));",
      see: "`drag-out: false | real click: true` — drag-selecting text never dismisses the modal!"
    },
    add: "Senior engineers default to **native `<dialog>.showModal()`**, explain **top layer + `inert`**, guard the **drag-select backdrop bug**, focus **Cancel** on destructive modals, re-query focusables dynamically, and restore focus only if **`opener.isConnected`**."
  },
  sources: [
    ["MDN: `<dialog>` HTML Element (`showModal()`)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog"],
    ["MDN: `inert` Global Attribute", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert"],
    ["W3C WAI-ARIA APG: Dialog (Modal) Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/"]
  ],
  code: `function createModal({ title, content, onClose } = {}) {
  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let opener = null;
  let ac = null;
  let pointerDownOnBackdrop = false;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const dialog = document.createElement('div');
  const titleId = 'modal-title-' + Math.random().toString(36).slice(2, 8);
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', titleId);
  dialog.setAttribute('tabindex', '-1');

  dialog.innerHTML = \`<h2 id="\${titleId}"></h2><div class="modal-body"></div><button type="button" data-close>Close</button>\`;
  dialog.querySelector('h2').textContent = title ?? 'Dialog'; // safe: textContent, not innerHTML!
  if (typeof content === 'string') dialog.querySelector('.modal-body').textContent = content;
  else if (content instanceof Node) dialog.querySelector('.modal-body').append(content);
  backdrop.append(dialog);

  const getFocusables = () =>
    [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);

  function close() {
    if (!backdrop.isConnected) return;
    ac?.abort();
    backdrop.remove();
    document.body.style.overflow = '';
    if (opener && opener.isConnected) opener.focus(); // restore focus!
    onClose?.();
  }

  function open() {
    opener = document.activeElement;
    ac = new AbortController();
    const { signal } = ac;

    document.body.append(backdrop);
    document.body.style.overflow = 'hidden';

    // Focus first focusable element (or dialog container as fallback)
    (getFocusables()[0] ?? dialog).focus();

    backdrop.addEventListener('pointerdown', (e) => {
      pointerDownOnBackdrop = e.target === backdrop;
    }, { signal });

    backdrop.addEventListener('click', (e) => {
      if (pointerDownOnBackdrop && e.target === backdrop) close();
      pointerDownOnBackdrop = false;
    }, { signal });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        return close();
      }
      if (e.key !== 'Tab') return;
      const list = getFocusables();
      if (list.length === 0) { e.preventDefault(); return dialog.focus(); }
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }, { signal });
  }

  dialog.querySelector('[data-close]').addEventListener('click', close);
  return { open, close, el: dialog };
}`,
  walk: [
    "Sets `role='dialog'`, `aria-modal='true'`, `aria-labelledby`, and uses **`textContent`** (never raw `innerHTML` for untrusted title/content — XSS safe!).",
    "`pointerDownOnBackdrop` guards against closing when a user drag-selects text out of an input onto the backdrop.",
    "Re-queries `getFocusables()` dynamically on every `Tab` press so changing form fields stay inside the trap.",
    "`AbortController.abort()` removes **all** listeners cleanly on close, then restores focus to **`opener`** (checking `isConnected`)."
  ],
  blocks: {
    main: ["javascript", "Accessible custom modal overlay (vanilla DOM)"],
    intro: "Compare that with the concise **native `<dialog>.showModal()`** approach for modern apps:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Modern alternative: native <dialog> + showModal()",
        src: "const dlg = document.querySelector('dialog');\ndlg.showModal(); // top layer, ::backdrop, Escape, inert bg & focus trap FREE!\n\n// Add drag-safe backdrop close:\nlet downOnDlg = false;\ndlg.addEventListener('pointerdown', (e) => { downOnDlg = e.target === dlg; });\ndlg.addEventListener('click', (e) => { if (downOnDlg && e.target === dlg) dlg.close(); });",
        notes: [
          "Pair with CSS `body:has(dialog[open]) { overflow: hidden; }` and `dialog { overscroll-behavior: contain; }` for zero-JS scroll locking!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "downBg", label: "pointerdown on backdrop? (1=yes, 0=inside)", min: 0, max: 1, value: 0 },
      { id: "upBg", label: "click ended on backdrop? (1=yes, 0=inside)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const closes = v.downBg === 1 && v.upBg === 1;
      return `Pointer down: <b>${v.downBg ? "backdrop" : "inside modal"}</b> · Release: <b>${v.upBg ? "backdrop" : "inside modal"}</b><br>
        Result: <b>${closes ? "CLOSES cleanly (intentional backdrop click)" : "STAYS OPEN (prevents accidental drag-select dismiss!)"}</b>`;
    }
  },
  exercises: [
    [
      "Why is `e.target === backdrop` on `click` alone buggy?",
      "A user highlights an email inside a modal input, accidentally drags 5px outside the modal border, and releases the mouse. What happens?",
      "Where does `click` fire?",
      "`click` fires on the common ancestor (`backdrop`)! Checking `pointerdown` started on `backdrop` too stops accidental dismissal."
    ],
    [
      "Initial focus on a destructive modal",
      "A confirmation modal asks *'Delete production database?'* with `[Cancel]` and `[Delete]`. Which button should receive initial focus?",
      "What if the user hits `Enter` by reflex?",
      "**Cancel** (or the dialog container/heading) — **never** Delete!"
    ],
    [
      "Why add `inert` on background siblings?",
      "What can screen reader users still do behind a custom `<div>` modal if you only trap `Tab`?",
      "Screen readers navigate without `Tab` too.",
      "They use arrow-key virtual cursor navigation and can still read/interact with hidden background content unless background siblings are **`inert`** (or opened via `<dialog>.showModal()`)."
    ]
  ],
  myths: [
    ["`z-index: 9999` guarantees a modal always sits on top.", "Parent stacking contexts (`transform`, `opacity < 1`, `isolation`) trap even `z-index: 999999` — use the **top layer** (`<dialog>.showModal()`) or a body portal."],
    ["Trapping `Tab` alone makes a modal accessible.", "You also need **`aria-modal`/`inert`**, **`aria-labelledby`**, **`Escape`**, and **focus restoration**."],
    ["Caching the focusable elements once on `open()` is fine.", "Dynamic modals enable/render buttons while open — re-query on each `Tab` press!"],
    ["`backdrop.addEventListener('click', close)` is safe.", "Drag-selecting text from inside to outside accidentally triggers `click` on the backdrop — check `pointerdown` too."],
    ["Inserting modal `title` with `innerHTML` is harmless.", "If `title` comes from dynamic data, use **`textContent`** to prevent XSS!"]
  ],
  mistakes: [
    "Forgetting to restore focus back to `opener` when closing.",
    "Not guarding `opener.isConnected` before calling `opener.focus()`.",
    "Forgetting `pointerdown` check on backdrop click (loses user form input on drag-select!).",
    "Not preventing background scroll or omitting `overscroll-behavior: contain`."
  ],
  say: "In modern browsers I start with native dialog and showModal(), which gives the top layer, backdrop, Escape handling, focus trapping, inert background and focus restoration out of the box. When building a custom overlay manually, I save document.activeElement before opening, mark the dialog with role dialog, aria-modal true and aria-labelledby, use textContent for safety, and mark background siblings inert so screen readers stay inside. I trap Tab and Shift+Tab by re-querying focusables dynamically, guard backdrop clicks by verifying both pointerdown and click happened on the backdrop so drag-selecting text never closes it, lock scroll, clean up all listeners with AbortController, and restore focus to the opener if it is still connected.",
  follow: [
    "Note that in production you also want a small stack of open modals so pressing Escape only dismisses the topmost dialog, and on destructive confirmation modals initial focus should go to Cancel rather than the destructive action.",
    ["Why does `z-index: 9999` sometimes still render behind a header?", "A parent element created a new stacking context (via `transform`, `opacity`, `filter`, or `z-index`). Native `<dialog>.showModal()` escapes into the top layer."],
    ["How do you prevent drag-selecting text from closing the modal?", "Track whether `pointerdown` started on the backdrop and only close on `click` when both targets equal the backdrop."],
    ["What does `inert` do on background content?", "Prevents mouse clicks, keyboard focus AND hides the background subtree from screen readers in one attribute."],
    ["Why check `opener.isConnected` when closing?", "The button that opened the modal may have been deleted/unmounted while the modal was open."]
  ],
  check: [
    ["Which native HTML method opens a modal in the browser's top layer?", "`dialog.showModal()`."],
    ["Why must you save `document.activeElement` before opening a modal?", "To **restore focus** back to the exact trigger button when the modal closes."]
  ],
  quiz: [
    ["How do you stop drag-selecting text inside an input from closing on backdrop click?", "Verify **both `pointerdown` and `click`** happened on the backdrop element."],
    ["Which HTML attribute disables clicks, focus and screen-reader reading on background content?", "`inert`."],
    ["Why re-query focusables on each `Tab` press instead of caching on open?", "Dynamic modals can add, remove or enable/disable elements while open."],
    ["Which button gets initial focus on a destructive confirmation dialog?", "**Cancel** (or the dialog heading/container) — never Delete."]
  ],
  keys: [
    "Prefer native **`<dialog>.showModal()`** (top layer, `inert`, `Escape`, focus trap free!).",
    "Custom modal needs: **`role='dialog'`**, **`aria-modal`**, **`aria-labelledby`**, **`inert`** bg.",
    "Guard backdrop dismiss with **`pointerdown` + `click` both on backdrop**.",
    "Re-query focusables on **`Tab`**, clean up via **`AbortController`**, restore **`opener?.focus()`**."
  ],
  moreKeys: [
    "Always use `textContent` (never untrusted `innerHTML`) for modal titles/messages.",
    "Use `overscroll-behavior: contain` and `scrollbar-gutter: stable` to prevent jank."
  ],
  rule: "Trap focus inside, keep the background `inert`, guard drag-clicks, and always return focus where it started.",
  portal: {
    good: [
      "Prefer native `<dialog>.showModal()`; custom overlays need `inert`, `aria-labelledby`, focus trap & restore.",
      "Require both `pointerdown` and `click` on backdrop so drag-selecting text never closes the modal."
    ],
    code: {
      lang: "javascript",
      tags: ["dom", "accessibility", "focus"],
      src: "if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }\nelse if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }"
    }
  }
});
