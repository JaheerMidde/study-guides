registerGuide("accessible-modal-dialog-element", {
  id: "accessible-modal-dialog-element",
  track: "css",
  order: 16,
  level: "Hard",
  title: "Accessible modal: <dialog>, inert, focus trap and focus return",
  concepts: ["accessibility", "dialog", "inert", "focus management", "html", "css"],
  goal: "You will be able to build a modal that works for everyone: open it with the native `<dialog>` element and `showModal()`, which puts it in the top layer and makes the rest of the page inert, give it a proper label, close it with Escape and a visible button, return focus to the trigger, and style the backdrop and animations safely.",
  expects: "Interviewers want the list of accessibility requirements for a modal and how the platform now handles most of them. Explain what showModal gives for free (top layer, inert background, Escape, focus moving in), what you still add (labelling, focus return, scroll lock, closing on backdrop click if wanted), and how you would build it without dialog using inert.",
  ask: [
    "What must an accessible modal do?",
    "What does `dialog.showModal()` give you compared with `dialog.show()` or a custom div?",
    "What is the `inert` attribute, and why is it better than a hand-written focus trap?",
    "Where should focus go when the modal opens and closes?"
  ],
  words: [
    ["Modal dialog", "A window over the page that must be dealt with before returning to the page, such as 'Delete this item?'."],
    ["<dialog>", "The native HTML element for dialogs."],
    ["showModal()", "Opens a dialog as modal: in the top layer, with a backdrop, the rest of the page inert, and Escape closing it."],
    ["show()", "Opens a dialog as non-modal: the rest of the page stays interactive. Rarely what you want for confirmations."],
    ["Top layer", "A browser layer above everything else, so z-index and stacking contexts do not matter."],
    ["::backdrop", "A pseudo-element behind a modal dialog that you can style, for example semi-transparent black."],
    ["inert", "An attribute that makes an element and all its children unfocusable, unclickable and hidden from assistive technology."],
    ["Focus trap", "Keeping Tab focus inside the modal while it is open. With showModal the inert background provides this."],
    ["Focus return", "Moving focus back to the element that opened the modal when it closes."],
    ["aria-labelledby", "Points to the dialog's heading so screen readers announce its name when it opens."],
    ["closedby", "A newer dialog attribute (closedby=\"any\") that enables closing on backdrop click (light dismiss); support is still arriving, so a click handler fallback is common."],
    ["Scroll lock", "Stopping the page behind the modal from scrolling, often with `overflow: hidden` on the body while open."]
  ],
  like: [
    "A receptionist's window during a phone call",
    "When the receptionist takes an important call, they close the hatch to the waiting room (inert background), put the caller on the main desk where nothing can cover them (top layer), and when the call ends they turn back to exactly the person they were helping (focus return). There is always a clear way to end the call (Escape and a close button).",
    [
      ["showModal()", "Putting the call on the main desk and closing the hatch."],
      ["inert background", "The waiting room cannot interrupt."],
      ["Escape / close button", "A clear way to end the call."],
      ["Focus return", "Turning back to the person you were helping."]
    ]
  ],
  flow: [
    "1. Use <dialog> with a heading and aria-labelledby",
    "2. Open with showModal(): top layer, backdrop, inert page, Escape",
    "3. Put focus on the first sensible control (autofocus) or the dialog",
    "4. Close with a button, Escape, and optionally backdrop click",
    "5. Return focus to the trigger and unlock scrolling"
  ],
  who: ["native dialog", "showModal", "inert background", "label it", "return focus"],
  read: "Use `<dialog>` and open it with `showModal()`: the browser puts it in the top layer, makes the rest of the page inert, moves focus in and closes on Escape. You add a label, a visible close button, sensible initial focus, focus return to the trigger, scroll lock and, if wanted, closing on backdrop click.",
  explain: [
    "A modal must meet a few requirements to be usable by everyone. When it opens, focus moves into it and screen readers announce its name. While it is open, keyboard and screen reader users cannot wander into the page behind it. It can be closed with Escape and a visible button. When it closes, focus returns to the button that opened it, so users continue where they were. Building all this by hand with a div used to take a lot of code: z-index battles, a JavaScript focus trap, aria-hidden on everything else, and key handlers.",
    "The native `<dialog>` element does most of it. `dialog.showModal()` renders it in the top layer, above everything regardless of z-index or stacking contexts, adds a `::backdrop` you can style, makes everything outside the dialog inert (not focusable, not clickable, hidden from assistive technology), moves focus to the first focusable element (or the one with `autofocus`), and closes it on Escape, firing a `close` event. A `<form method=\"dialog\">` inside lets a button close it without JavaScript. Browsers also return focus to the previously focused element when it closes, though many teams still do this explicitly for reliability in complex apps.",
    "You still need to add a few things. Give the dialog an accessible name with `aria-labelledby` pointing at its heading. Provide a visible close button. Decide initial focus: for a destructive confirmation, focusing 'Cancel' is safer than 'Delete'. Lock page scrolling while open (for example toggling a class that sets `overflow: hidden` on html). If you want clicking the backdrop to close it, handle a click whose target is the dialog itself, or use the newer `closedby=\"any\"` attribute where supported. If you cannot use dialog, the `inert` attribute on the rest of the page gives you the same background behaviour with one line, replacing fragile focus-trap scripts."
  ],
  steps: [
    [
      "Write the dialog markup",
      "`<dialog id=\"confirm\" aria-labelledby=\"confirm-title\"><h2 id=\"confirm-title\">Delete item?</h2>…<form method=\"dialog\"><button value=\"cancel\" autofocus>Cancel</button><button value=\"delete\">Delete</button></form></dialog>`.",
      "`method=\"dialog\"` closes it and sets `dialog.returnValue` to the clicked button's value."
    ],
    [
      "Open it as a modal",
      "`openButton.addEventListener('click', () => dialog.showModal());`",
      "Not `show()`, which leaves the page interactive and does not use the top layer's inert behaviour."
    ],
    [
      "Style the dialog and backdrop",
      "`dialog::backdrop { background: rgb(0 0 0 / 0.5); }` and size the dialog with `max-width: min(90vw, 32rem)`. Animate with opacity and transform; respect prefers-reduced-motion.",
      "No z-index needed: the top layer is above everything."
    ],
    [
      "Handle closing and focus return",
      "Listen for the `close` event to read `dialog.returnValue`, unlock scrolling, and focus the trigger: `dialog.addEventListener('close', () => { opener.focus(); });`.",
      "Escape, form buttons and `dialog.close()` all fire the same close event."
    ],
    [
      "Optional: close on backdrop click",
      "`dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });` works when the dialog has no padding of its own (wrap the content in an inner element), or use `closedby=\"any\"` where supported.",
      "Do not enable this for dialogs where losing input would be painful."
    ],
    [
      "Without dialog: use inert",
      "For a custom modal, set `document.querySelector('#app').inert = true` while open and render the modal outside #app; set it back to false on close.",
      "inert replaces focus-trap libraries and aria-hidden juggling for the background."
    ]
  ],
  detail: {
    gives: "Modals that are keyboard and screen reader friendly, always on top, easy to close and that put users back where they were, with very little code.",
    not: "The dialog element does not decide good UX for you. Too many modals interrupt users; use them for genuinely blocking decisions."
  },
  tables: [
    {
      at: 2,
      title: "What showModal() gives you",
      head: ["Requirement", "showModal()", "Custom div"],
      rows: [
        ["Above everything (no z-index fights)", "Yes (top layer)", "Manual z-index, portals"],
        ["Background not focusable or clickable", "Yes (inert)", "Focus trap script + aria-hidden"],
        ["Escape closes", "Yes", "Key handler"],
        ["Focus moves in", "Yes", "Manual"],
        ["Focus returns on close", "Usually (verify)", "Manual"],
        ["Accessible name", "You add aria-labelledby", "You add role, aria-modal and label"]
      ],
      note: "show() opens a non-modal dialog without these modal behaviours."
    },
    {
      at: 4,
      title: "Ways to close",
      head: ["Method", "How", "Sets returnValue?"],
      rows: [
        ["Escape key", "Built in", "No (stays '')"],
        ["Form button", "<form method=\"dialog\"> + button value", "Yes"],
        ["Script", "dialog.close('value')", "Yes"],
        ["Backdrop click", "Click handler or closedby=\"any\"", "If you pass one"]
      ],
      note: "All of them fire the close event, the one place to restore focus and scrolling."
    }
  ],
  more: {
    4: {
      how: "Model the modal's lifecycle: open, close with a value, return focus:",
      lang: "js",
      code: "function createDialog() {\n  let open = false, returnValue = '', focused = 'Delete item button';\n  const opener = focused;\n  return {\n    showModal() { open = true; focused = 'Cancel (autofocus)'; },\n    close(value = '') { open = false; returnValue = value; focused = opener; },\n    state: () => ({ open, returnValue, focused }),\n  };\n}\nconst d = createDialog();\nd.showModal();\nconsole.log(d.state());\nd.close('cancel');\nconsole.log(d.state());",
      out: "{ open: true, returnValue: '', focused: 'Cancel (autofocus)' }\n{ open: false, returnValue: 'cancel', focused: 'Delete item button' }",
      see: "Focus moves into the dialog on open and back to the trigger on close."
    }
  },
  staff: [
    "Once you're comfortable with the element, build one Dialog component on top of native dialog in the design system, with labelling, focus return and scroll lock built in, so teams stop shipping custom modals.",
    "Use the Popover API for non-modal overlays (menus, tooltips) and dialog for modal decisions; both use the top layer.",
    "Test with real screen readers (VoiceOver, NVDA) and keyboard only; automated tools cannot fully verify focus behaviour.",
    "Watch nested dialogs and toasts: decide which surfaces can appear above an open modal, and keep that behaviour consistent."
  ],
  deeper: {
    titles: [
      "One Dialog component built on native dialog",
      "Popover for non-modal, dialog for modal",
      "Screen reader and keyboard testing",
      "Nested dialogs and toasts"
    ],
    next: ["keyboard-navigation-focus", "z-index-stacking-contexts", "semantic-html-landmarks"]
  },
  practice: {
    title: "Modal checklist",
    after: 4,
    points: [
      ["Open", "showModal(), focus inside, name announced."],
      ["While open", "Tab stays inside; page cannot be clicked."],
      ["Close", "Escape and button work; focus returns to trigger."]
    ]
  },
  senior: {
    layers: {
      title: "Modal accessibility problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Tab reaches links behind the modal", "Custom div or show() used", "showModal() or inert on the page"],
        ["Screen reader announces 'dialog' with no name", "No label", "aria-labelledby pointing to the heading"],
        ["Focus lost after closing", "No focus return", "Focus the opener in the close handler"],
        ["Modal hidden behind header", "z-index and stacking contexts", "Top layer via showModal()"],
        ["Page scrolls behind the modal", "No scroll lock", "overflow: hidden on html while open"]
      ],
      note: "Most of these vanish by switching to native dialog with showModal()."
    },
    groups: [
      [
        "Initial focus guidance",
        [
          ["Destructive action", "Focus Cancel, not Delete."],
          ["Long content", "Focus the heading or dialog (tabindex=\"-1\") so users read from the top."]
        ]
      ]
    ],
    measure: [
      "Manual keyboard and screen reader test of every modal flow."
    ],
    code: {
      lang: "js",
      src: "const requirements = ['focus moves in', 'background inert', 'Escape closes', 'labelled', 'focus returns'];\nconst builtIn = ['focus moves in', 'background inert', 'Escape closes'];\nconsole.log('you still add:', requirements.filter((r) => !builtIn.includes(r)).join(', '));",
      see: "`you still add: labelled, focus returns`. showModal() covers the rest (verify focus return in your app)."
    },
    add: "A strong answer lists modal requirements, uses dialog with showModal for top layer, inert background, Escape and initial focus, adds labelling, focus return and scroll lock, handles backdrop clicks carefully, and knows inert as the fallback for custom modals."
  },
  sources: [
    ["MDN: <dialog>", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog"],
    ["MDN: inert", "https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inert"],
    ["W3C WAI: ARIA Authoring Practices, Dialog (Modal) Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/"]
  ],
  code: `<button id="delete-btn" type="button">Delete item</button>

<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this item?</h2>
  <p>This cannot be undone.</p>
  <form method="dialog">
    <button value="cancel" autofocus>Cancel</button>   <!-- safe default focus -->
    <button value="delete">Delete</button>
  </form>
</dialog>

<style>
  dialog { max-width: min(90vw, 32rem); border: none; border-radius: 12px; padding: 0; }
  dialog > * { margin: 0; padding: 16px 20px; }
  dialog::backdrop { background: rgb(0 0 0 / 0.5); }
  html.modal-open { overflow: hidden; }               /* scroll lock */
  @media (prefers-reduced-motion: no-preference) {
    dialog[open] { animation: pop 150ms ease-out; }
    @keyframes pop { from { opacity: 0; transform: scale(0.97); } }
  }
</style>

<script>
  const opener = document.getElementById('delete-btn');
  const dialog = document.getElementById('confirm');

  opener.addEventListener('click', () => {
    document.documentElement.classList.add('modal-open');
    dialog.showModal();                 // top layer, inert page, Escape closes
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    opener.focus();                     // explicit focus return
    if (dialog.returnValue === 'delete') deleteItem();
  });

  // Optional light dismiss: click on the backdrop area
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close('cancel');
  });
</script>`,
  walk: [
    "The dialog is labelled by its heading via aria-labelledby, so screen readers announce 'Delete this item?, dialog'.",
    "`<form method=\"dialog\">` lets the buttons close the dialog and set `returnValue` without extra JavaScript; Cancel gets autofocus as the safe default.",
    "`::backdrop` dims the page; the animation only runs for users who have not asked for reduced motion.",
    "`showModal()` puts the dialog in the top layer, makes the rest of the page inert and enables Escape.",
    "The single `close` handler unlocks scrolling, returns focus to the trigger and acts on the chosen value.",
    "Clicking the dialog element itself (its padding-free edge area, since content has its own padding) closes it as a light dismiss."
  ],
  blocks: {
    main: ["html", "Native dialog with label, safe autofocus, backdrop, scroll lock and focus return"],
    intro: "The lifecycle as a small model, and the inert fallback for custom modals:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Open, close, return focus",
        src: "function createDialog() {\n  let open = false, returnValue = '', focused = 'Delete item button';\n  const opener = focused;\n  return {\n    showModal() { open = true; focused = 'Cancel (autofocus)'; },\n    close(value = '') { open = false; returnValue = value; focused = opener; },\n    state: () => ({ open, returnValue, focused }),\n  };\n}\nconst d = createDialog();\nd.showModal();\nconsole.log(d.state());\nd.close('cancel');\nconsole.log(d.state());",
        out: "{ open: true, returnValue: '', focused: 'Cancel (autofocus)' }\n{ open: false, returnValue: 'cancel', focused: 'Delete item button' }",
        notes: [
          "The real element does this with showModal(), the close event and returnValue."
        ]
      },
      {
        lang: "js",
        title: "Custom modal? Make the page inert",
        src: "// The modal is rendered outside #app (for example as a sibling at the end of body)\nfunction openCustomModal(modal) {\n  document.getElementById('app').inert = true;  // background unfocusable and hidden from AT\n  modal.hidden = false;\n  modal.querySelector('[autofocus]')?.focus();\n}\nfunction closeCustomModal(modal, opener) {\n  modal.hidden = true;\n  document.getElementById('app').inert = false;\n  opener.focus();\n}",
        notes: [
          "Add role=\"dialog\", aria-modal=\"true\", a label and an Escape handler as well when not using dialog."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "method", label: "Opened with (0 = custom div, 1 = dialog.show(), 2 = dialog.showModal())", min: 0, max: 2, value: 0 },
      { id: "returnFocus", label: "Focus return on close (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const base = [
        "<b style='color:#f87171'>Custom div:</b> background still focusable, no Escape, z-index fights unless you build it all.",
        "<b style='color:#facc15'>show():</b> non-modal; the page stays interactive and focusable.",
        "<b style='color:#4ade80'>showModal():</b> top layer, inert background, Escape closes, focus moves in."
      ][v.method];
      const ret = v.returnFocus ? ' Focus returns to the trigger.' : ' After closing, focus may be lost.';
      return base + ret;
    }
  },
  exercises: [
    [
      "show or showModal?",
      "A 'Discard changes?' confirmation opens with `dialog.show()`, and keyboard users can Tab to the page behind. What should change?",
      "Which method makes the page inert?",
      "Use dialog.showModal(), which renders in the top layer and makes the rest of the page inert."
    ],
    [
      "Where does focus go?",
      "For a 'Delete account?' dialog, which button should receive initial focus, and why?",
      "Think about accidental Enter presses.",
      "The Cancel button, so an accidental Enter does not delete the account."
    ],
    [
      "Custom modal background",
      "You must keep a custom modal component. How do you stop focus reaching the page behind without a focus-trap library?",
      "One attribute does it.",
      "Render the modal outside the main app container and set inert on that container while the modal is open."
    ]
  ],
  myths: [
    ["Modals need huge z-index values.", "showModal() uses the top layer, above everything."],
    ["You must write a focus trap.", "showModal() and inert make the background unreachable."],
    ["dialog.show() and showModal() are the same.", "show() is non-modal; the page stays interactive."],
    ["A modal does not need a name.", "Without aria-labelledby or aria-label, screen readers announce only 'dialog'."],
    ["Escape handling must be coded.", "showModal() closes on Escape by default."]
  ],
  mistakes: [
    "Using show() for blocking decisions.",
    "No accessible name.",
    "Initial focus on a destructive button.",
    "Not returning focus on close.",
    "Background scrolls behind the modal."
  ],
  say: "An accessible modal moves focus in and announces its name, keeps keyboard and screen reader users out of the page behind, closes with Escape and a visible button, and returns focus to the trigger. The native dialog element with showModal() does most of this: it renders in the top layer above every stacking context, adds a styleable ::backdrop, makes the rest of the page inert, moves focus to the first focusable or autofocus element and closes on Escape, firing a close event. I add aria-labelledby pointing at the heading, a form with method=\"dialog\" so buttons close it with a returnValue, safe initial focus such as Cancel for destructive actions, scroll lock, explicit focus return in the close handler and, where appropriate, backdrop-click dismissal. For custom modals, the inert attribute on the main app container replaces fragile focus-trap scripts. show() is for non-modal dialogs only.",
  follow: [
    "Close with: native dialog plus showModal does the hard parts; you add the name, the focus return and the scroll lock.",
    ["What does aria-modal do?", "On custom modals it tells assistive technology the rest is unavailable; native showModal handles this itself."],
    ["What is the cancel event?", "Fired when Escape is pressed; you can prevent default to block closing, for example with unsaved changes."],
    ["How do you animate closing?", "Newer CSS (transition-behavior: allow-discrete and @starting-style) can animate dialog open and close; otherwise delay close until an animation ends."],
    ["Popover or dialog?", "Popover for non-modal overlays like menus; dialog with showModal for blocking decisions."]
  ],
  check: [
    ["Name three things showModal() provides.", "Any three of: top layer, inert background, Escape closes, focus moves in, ::backdrop."],
    ["What should happen to focus when a modal closes?", "It returns to the element that opened it."]
  ],
  quiz: [
    ["Which attribute names a dialog from its heading?", "aria-labelledby."],
    ["What does inert do?", "Makes an element and its descendants unfocusable, unclickable and hidden from assistive technology."],
    ["How can a button close a dialog without JavaScript?", "Inside <form method=\"dialog\">."],
    ["Does show() make the page inert?", "No, only showModal() does."]
  ],
  keys: [
    "Use dialog with showModal(): top layer, inert page, Escape, focus in.",
    "Add aria-labelledby, a close button and safe initial focus.",
    "Return focus to the trigger and lock scroll in the close handler.",
    "For custom modals, inert on the background replaces focus traps."
  ],
  moreKeys: [
    "Backdrop-click close only when safe.",
    "Respect reduced motion in animations."
  ],
  rule: "Let the platform trap and layer it; you name it and bring focus home.",
  portal: {
    good: [
      "<dialog> + showModal(): top layer, ::backdrop, inert background, focus moves in, Escape closes; show() is non-modal.",
      "Add aria-labelledby, close button, safe autofocus (Cancel), focus return on close, scroll lock; inert attribute for custom modals."
    ],
    code: {
      lang: "html",
      tags: ["accessibility", "dialog", "inert"],
      src: "<dialog id=\"confirm\" aria-labelledby=\"t\"><h2 id=\"t\">Delete?</h2><form method=\"dialog\"><button value=\"cancel\" autofocus>Cancel</button></form></dialog>"
    }
  }
});
