registerGuide("dropdown-menu-button", {
  id: "dropdown-menu-button",
  track: "machine",
  order: 12,
  level: "Medium",
  title: "Dropdown Menu Button",
  concepts: ["react", "accessibility", "menu button", "focus management", "machine coding"],
  build: {
    time: "35 min",
    needs: [
      "Opens by click and keyboard",
      "Arrow keys, Home, End and Escape",
      "Closes on outside click",
      "Focus returns to the button"
    ]
  },
  goal: "You will be able to build an actions menu (like 'More ▾' with Edit, Duplicate, Delete) that opens from a button, moves focus into the menu, supports arrow keys, Home, End and type-ahead, closes on Escape, Tab, selection or outside click, returns focus to the button, and is positioned without being clipped.",
  expects: "Interviewers want the menu button pattern done properly: the right roles and attributes, focus management on open and close, keyboard support, outside-click handling and layering. They also like hearing when NOT to use role=\"menu\" (site navigation should use a simple disclosure with links).",
  ask: [
    "Build a 'More actions' dropdown menu.",
    "Where should focus go when the menu opens and closes?",
    "Which keys must the menu support?",
    "How do you close it when clicking outside, and keep it from being clipped?"
  ],
  words: [
    ["Menu button", "A button that opens a menu of actions."],
    ["aria-haspopup=\"menu\"", "Tells screen readers the button opens a menu."],
    ["aria-expanded", "On the button: true while the menu is open."],
    ["role=\"menu\"", "The popup list of actions (an application-style menu)."],
    ["role=\"menuitem\"", "Each action in the menu."],
    ["Roving focus", "Focus moves between menu items with arrow keys; only one item is in the Tab order."],
    ["Type-ahead", "Typing a letter jumps to the next item starting with that letter."],
    ["Focus return", "When the menu closes, focus goes back to the button that opened it."],
    ["Outside click", "Clicking anywhere outside the menu closes it."],
    ["Popover API", "The `popover` attribute renders an element in the top layer and supports light dismiss (closing on outside click and Escape)."],
    ["Disclosure pattern", "A simple button that shows and hides content (aria-expanded), recommended for navigation menus of links instead of role=\"menu\"."],
    ["Collision handling", "Flipping the menu above the button or shifting it sideways when it would go off screen."]
  ],
  like: [
    "A waiter bringing a small menu card to your table",
    "You ask for the dessert menu (press the button), the waiter hands it to you and points at the first item (focus moves in). You run your finger down the list (arrow keys), pick one (Enter), and the waiter takes the card away and you are back at your table (focus returns). Wave the waiter away (Escape) and the card goes too.",
    [
      ["Menu button", "Asking for the dessert card."],
      ["Focus into menu", "The waiter pointing at the first item."],
      ["Arrow keys", "Running your finger down the list."],
      ["Focus return", "Being back at your table afterwards."]
    ]
  ],
  flow: [
    "Button with aria-haspopup, aria-expanded, aria-controls",
    "Open: render role=menu, focus first item",
    "Arrows, Home, End, type-ahead move focus; Enter/Space activates",
    "Escape or selection closes and returns focus; Tab closes",
    "Outside click closes; position in the top layer (popover) with flipping"
  ],
  who: ["button attributes", "focus in", "arrow keys", "focus back", "outside click and layering"],
  read: "The trigger is a button with aria-haspopup=\"menu\" and aria-expanded. Opening renders a role=\"menu\" of role=\"menuitem\" buttons and focuses the first; arrows, Home, End and type-ahead move focus; Enter runs the action; Escape, Tab, selection and outside clicks close it and return focus to the button. Render it in the top layer so it is never clipped.",
  explain: [
    "An actions menu has a trigger and a popup. The trigger is a real button with `aria-haspopup=\"menu\"`, `aria-expanded` reflecting whether it is open, and `aria-controls` pointing to the menu. The popup has `role=\"menu\"` and each action is a `role=\"menuitem\"` (buttons work well, with tabIndex -1). When the menu opens, focus moves to the first item (or the last, if opened with ArrowUp), so keyboard and screen reader users are ready to choose.",
    "Inside the menu, ArrowDown and ArrowUp move focus between items (wrapping), Home and End jump to the ends, and typing a letter jumps to the next item starting with it. Enter or Space activates an item. Escape closes the menu and returns focus to the button; choosing an item also closes it and returns focus. Tab closes the menu and lets focus continue naturally. Disabled items can stay focusable but marked aria-disabled, so users know they exist.",
    "Two practical details remain. Outside clicks should close the menu: either listen for pointerdown on the document and close if the target is outside both the button and the menu, or use the Popover API (`popover` attribute), which provides light dismiss and renders in the top layer so parents with overflow hidden or transforms cannot clip it. Positioning near the trigger, flipping above when there is no room below, can be done with CSS anchor positioning where supported or a small library such as Floating UI. Finally, remember role=\"menu\" is for application-style action menus; a website's navigation dropdown of links should be a simple disclosure (button with aria-expanded showing a list of links)."
  ],
  steps: [
    [
      "Trigger button",
      "`<button aria-haspopup=\"menu\" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(o => !o)}>More</button>`. ArrowDown on the button opens and focuses the first item; ArrowUp focuses the last.",
      "Screen readers announce 'More, menu button, collapsed'."
    ],
    [
      "Menu markup and initial focus",
      "`<div role=\"menu\" id={menuId} aria-labelledby={buttonId}>` with `<button role=\"menuitem\" tabIndex={-1}>Edit</button>`… On open, focus the first item in an effect.",
      "Focus must move into the menu, otherwise keyboard users are stuck on the button."
    ],
    [
      "Keyboard inside the menu",
      "ArrowDown/ArrowUp with wrapping, Home/End, letter keys for type-ahead, Enter/Space to activate, Escape to close, Tab to close.",
      "Keep the item elements in a ref array to focus by index."
    ],
    [
      "Close and return focus",
      "A single `close()` sets open to false and calls `buttonRef.current.focus()`. Call it on Escape and after running an action.",
      "Do not return focus on Tab or outside click to another element; let focus go where the user went."
    ],
    [
      "Outside click",
      "`useEffect` adds `pointerdown` on document while open: if the target is not inside the button or menu, close without moving focus. Or use the popover attribute for built-in light dismiss.",
      "pointerdown covers mouse, touch and pen."
    ],
    [
      "Positioning and layering",
      "Render with `popover=\"manual\"` or `auto` to use the top layer, and position with CSS anchor positioning or Floating UI (flip and shift).",
      "Avoids being clipped by overflow: hidden containers or covered by stacking contexts."
    ]
  ],
  detail: {
    gives: "A menu that keyboard and screen reader users can operate, that closes predictably, returns focus correctly and never gets hidden behind or inside other elements.",
    not: "role=\"menu\" is not for site navigation; using it for a list of links changes keyboard expectations and confuses users."
  },
  tables: [
    {
      at: 3,
      title: "Keyboard support",
      head: ["Key", "On button", "In menu"],
      rows: [
        ["Enter / Space", "Open (focus first item)", "Activate item, close, return focus"],
        ["ArrowDown", "Open, focus first", "Next item (wrap)"],
        ["ArrowUp", "Open, focus last", "Previous item (wrap)"],
        ["Home / End", "-", "First / last item"],
        ["Letter", "-", "Next item starting with that letter"],
        ["Escape", "-", "Close, return focus to button"],
        ["Tab", "-", "Close, move focus onward"]
      ],
      note: "This follows the WAI-ARIA menu button pattern."
    },
    {
      at: 6,
      title: "Menu or disclosure?",
      head: ["Content", "Pattern"],
      rows: [
        ["Actions (Edit, Duplicate, Delete)", "Menu button (role=menu, menuitem)"],
        ["Site navigation links", "Disclosure: button aria-expanded + list of links"],
        ["Choosing a value (sort order)", "Listbox or native select"]
      ],
      note: "Picking the right pattern matters more than perfect code."
    }
  ],
  more: {
    3: {
      how: "Type-ahead: find the next item starting with the typed letter, wrapping around:",
      lang: "js",
      code: "function typeahead(items, current, letter) {\n  const n = items.length;\n  for (let step = 1; step <= n; step++) {\n    const i = (current + step) % n;\n    if (items[i].toLowerCase().startsWith(letter.toLowerCase())) return i;\n  }\n  return current;\n}\nconst items = ['Edit', 'Duplicate', 'Download', 'Delete'];\nconsole.log(typeahead(items, 0, 'd'), typeahead(items, 1, 'd'), typeahead(items, 3, 'e'));",
      out: "1 2 0",
      see: "Repeated 'd' presses cycle through Duplicate, Download and Delete."
    }
  },
  staff: [
    "Once you're comfortable with the pattern, offer one Menu component in the design system (or a headless library such as Radix or React Aria) so teams do not re-implement focus logic.",
    "Use the Popover API and CSS anchor positioning as they become available, falling back to Floating UI.",
    "Confirm destructive actions (Delete) with a dialog after the menu closes, and return focus sensibly afterwards.",
    "Write keyboard end-to-end tests: open with ArrowDown, navigate, Escape returns focus to the trigger."
  ],
  deeper: {
    titles: [
      "One Menu component or a headless library",
      "Popover API and anchor positioning",
      "Destructive actions after the menu",
      "Keyboard end-to-end tests"
    ],
    next: ["autocomplete-build", "accessible-modal-dialog-element", "z-index-stacking-contexts"]
  },
  practice: {
    title: "Keyboard walkthrough",
    after: 3,
    points: [
      ["Open", "Enter or ArrowDown on the button focuses the first item."],
      ["Move", "Arrows, Home, End, letters."],
      ["Close", "Escape returns focus; outside click closes."]
    ]
  },
  senior: {
    layers: {
      title: "Menu problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Keyboard users cannot reach items", "Focus not moved into the menu", "Focus first item on open"],
        ["Focus lost after choosing", "No focus return", "Focus the trigger in close()"],
        ["Menu clipped by a card", "overflow: hidden ancestor", "Top layer (popover) or portal"],
        ["Clicks outside do nothing", "No outside handler", "pointerdown listener or popover light dismiss"],
        ["Navigation links behave oddly", "role=menu used for links", "Disclosure pattern with links"]
      ],
      note: "Focus in, focus back, top layer, right pattern."
    },
    groups: [
      [
        "Close triggers",
        [
          ["Return focus to button", "Escape, item activation."],
          ["Let focus move on", "Tab, outside click."]
        ]
      ]
    ],
    measure: [
      "Keyboard-only and screen reader walkthroughs."
    ],
    code: {
      lang: "js",
      src: "const items = ['Edit', 'Duplicate', 'Delete'];\nlet i = 2;\ni = (i + 1) % items.length;\nconsole.log('ArrowDown from Delete ->', items[i]);",
      see: "`ArrowDown from Delete -> Edit`. Focus wraps around the menu."
    },
    add: "A strong answer uses aria-haspopup and aria-expanded on the trigger, role menu and menuitem, moves focus in on open, supports arrows, Home, End and type-ahead, closes on Escape, Tab, selection and outside click with correct focus return, renders in the top layer, and uses a disclosure for navigation."
  },
  sources: [
    ["W3C WAI: Menu Button Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/"],
    ["MDN: Popover API", "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API"],
    ["Floating UI documentation", "https://floating-ui.com/"]
  ],
  code: `import { useEffect, useId, useRef, useState } from 'react';

export function MenuButton({ label = 'More actions', items }) {
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);
  const id = useId();

  // Move focus into the menu when it opens
  useEffect(() => { if (open) itemRefs.current[focusIndex]?.focus(); }, [open, focusIndex]);

  // Close on outside pointerdown (focus is not moved)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  function openAt(index) { setFocusIndex(index); setOpen(true); }
  function close() { setOpen(false); buttonRef.current?.focus(); }   // focus return

  function onMenuKeyDown(e) {
    const n = items.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusIndex((i) => (i + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setFocusIndex((i) => (i - 1 + n) % n); }
    else if (e.key === 'Home') { e.preventDefault(); setFocusIndex(0); }
    else if (e.key === 'End') { e.preventDefault(); setFocusIndex(n - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { setOpen(false); }                     // let focus move on
    else if (/^[a-z]$/i.test(e.key)) {
      for (let s = 1; s <= n; s++) {
        const i = (focusIndex + s) % n;
        if (items[i].label.toLowerCase().startsWith(e.key.toLowerCase())) { setFocusIndex(i); break; }
      }
    }
  }

  return (
    <div className="menu-wrap">
      <button
        ref={buttonRef}
        id={id + '-btn'}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id + '-menu'}
        onClick={() => (open ? setOpen(false) : openAt(0))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); openAt(0); }
          if (e.key === 'ArrowUp') { e.preventDefault(); openAt(items.length - 1); }
        }}
      >
        {label} ▾
      </button>
      {open && (
        <div ref={menuRef} role="menu" id={id + '-menu'} aria-labelledby={id + '-btn'} onKeyDown={onMenuKeyDown}>
          {items.map((item, i) => (
            <button
              key={item.label}
              ref={(el) => (itemRefs.current[i] = el)}
              role="menuitem"
              type="button"
              tabIndex={-1}
              onClick={() => { item.onSelect(); close(); }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Positioning and layering: render the menu with the popover attribute (top layer)
// and position it with CSS anchor positioning or Floating UI's flip/shift.`,
  walk: [
    "The trigger is a button with aria-haspopup=\"menu\", aria-expanded and aria-controls; ArrowDown and ArrowUp open the menu focused on the first or last item.",
    "An effect focuses the current item whenever the menu is open and the focus index changes.",
    "Another effect closes the menu on pointerdown outside the button and menu, without moving focus.",
    "The menu handles arrows with wrapping, Home, End, Escape (close and return focus), Tab (close and let focus move) and letter type-ahead.",
    "Each item is a menuitem button with tabIndex -1; activating it runs the action, closes the menu and returns focus to the trigger."
  ],
  blocks: {
    main: ["jsx", "Accessible menu button with focus management and outside click"],
    intro: "Type-ahead logic in isolation:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Jump to the next item by letter",
        src: "function typeahead(items, current, letter) {\n  const n = items.length;\n  for (let step = 1; step <= n; step++) {\n    const i = (current + step) % n;          // start after the current item, wrap\n    if (items[i].toLowerCase().startsWith(letter.toLowerCase())) return i;\n  }\n  return current;\n}\nconst items = ['Edit', 'Duplicate', 'Download', 'Delete'];\nconsole.log(typeahead(items, 0, 'd'), typeahead(items, 1, 'd'), typeahead(items, 3, 'e'));",
        out: "1 2 0",
        notes: [
          "Starting after the current item makes repeated presses cycle through matches."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "close", label: "Closed by (0 Escape, 1 choosing an item, 2 Tab, 3 outside click)", min: 0, max: 3, value: 0 }
    ],
    run: v => [
      "<b style='color:#4ade80'>Escape:</b> menu closes, focus returns to the 'More actions' button.",
      "<b style='color:#4ade80'>Item chosen:</b> action runs, menu closes, focus returns to the button.",
      "<b style='color:#60a5fa'>Tab:</b> menu closes and focus continues to the next element on the page.",
      "<b style='color:#60a5fa'>Outside click:</b> menu closes; focus goes where the user clicked."
    ][v.close]
  },
  exercises: [
    [
      "Focus on open",
      "A keyboard user presses Enter on 'More' and the menu appears, but pressing ArrowDown scrolls the page. What is missing?",
      "Where is focus?",
      "Focus stayed on the button. Move focus to the first menu item when the menu opens."
    ],
    [
      "Clipped menu",
      "The menu inside a card with overflow: hidden is cut off. How do you fix it?",
      "Escape the container.",
      "Render it in the top layer with the popover attribute (or a portal) and position it relative to the button."
    ],
    [
      "Navigation dropdown",
      "Should a header 'Products' dropdown of links use role=\"menu\"?",
      "Links versus actions.",
      "No; use a disclosure: a button with aria-expanded that shows a normal list of links."
    ]
  ],
  myths: [
    ["Any dropdown should use role=\"menu\".", "Navigation of links should use the disclosure pattern."],
    ["Focus can stay on the button.", "Focus must move into the menu so arrow keys work."],
    ["Escape is optional.", "It is required to close and return focus."],
    ["z-index fixes clipping.", "overflow and stacking contexts clip regardless; use the top layer."],
    ["Outside click should return focus to the button.", "Let focus go where the user clicked."]
  ],
  mistakes: [
    "No focus move on open.",
    "No focus return on Escape or selection.",
    "Missing aria-expanded/aria-haspopup.",
    "Menu clipped by overflow hidden.",
    "role=menu for site navigation."
  ],
  say: "The trigger is a button with aria-haspopup=\"menu\", aria-expanded and aria-controls. Opening it, by click, Enter, Space or ArrowDown, renders a role=\"menu\" labelled by the button with role=\"menuitem\" buttons that have tabIndex -1, and moves focus to the first item, or the last for ArrowUp. Inside, arrows move with wrapping, Home and End jump, letters do type-ahead, and Enter runs the action. Escape and choosing an item close the menu and return focus to the button; Tab and outside clicks close it but let focus move on. Outside clicks are a pointerdown listener on the document, or the Popover API's light dismiss, which also renders the menu in the top layer so overflow hidden or stacking contexts can't clip it; I position it with anchor positioning or Floating UI with flip. And for site navigation of links I'd use a disclosure, not role=\"menu\".",
  follow: [
    "Close with: focus in, keys inside, focus back, top layer, right pattern.",
    ["How do disabled items behave?", "Keep them focusable with aria-disabled=\"true\" so users know they exist, but do nothing on activation."],
    ["What about submenus?", "ArrowRight opens a submenu and focuses its first item; ArrowLeft or Escape closes it and returns focus to the parent item."],
    ["Why pointerdown rather than click for outside detection?", "It fires earlier and works for touch and pen, avoiding races with the trigger's click."],
    ["Should you build this yourself?", "In production, a tested headless library (React Aria, Radix) is often better; in interviews, show you know the pattern."]
  ],
  check: [
    ["Where should focus go when the menu opens?", "To the first menu item (last if opened with ArrowUp)."],
    ["What should Escape do?", "Close the menu and return focus to the trigger button."]
  ],
  quiz: [
    ["Which attribute tells screen readers the button opens a menu?", "aria-haspopup=\"menu\"."],
    ["Which role do menu items have?", "menuitem."],
    ["What pattern suits navigation links?", "Disclosure (button with aria-expanded and a list of links)."],
    ["What avoids the menu being clipped?", "Rendering in the top layer (popover) or a portal."]
  ],
  keys: [
    "Button with aria-haspopup, aria-expanded, aria-controls.",
    "Focus moves into the menu; arrows, Home, End, type-ahead.",
    "Escape and selection return focus; Tab and outside click just close.",
    "Top layer and flip positioning; disclosure for navigation."
  ],
  moreKeys: [
    "Items with tabIndex -1.",
    "pointerdown for outside clicks."
  ],
  rule: "Focus in, arrows within, focus home, never clipped.",
  portal: {
    good: [
      "Trigger button aria-haspopup=menu aria-expanded aria-controls; role=menu of menuitem (tabIndex -1); focus first item on open.",
      "Arrows wrap, Home/End, type-ahead; Escape/selection close + return focus, Tab/outside click close; popover top layer + flip; disclosure for nav links."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "menu"],
      src: "<button aria-haspopup=\"menu\" aria-expanded={open} aria-controls={menuId}>More ▾</button>\n<div role=\"menu\" id={menuId}><button role=\"menuitem\" tabIndex={-1}>Edit</button></div>"
    }
  }
});
