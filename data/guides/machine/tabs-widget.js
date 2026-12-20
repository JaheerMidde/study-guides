registerGuide("tabs-widget", {
  id: "tabs-widget",
  track: "machine",
  order: 8,
  level: "Easy",
  title: "Tabs",
  concepts: ["react", "accessibility", "aria", "keyboard", "machine coding"],
  build: {
    time: "30 min",
    needs: [
      "Click and arrow keys change the tab",
      "Only the active tab is in the Tab order",
      "Tab and panel are connected",
      "Panels keep or lose their state on purpose"
    ]
  },
  goal: "You will be able to build an accessible tabs component from scratch: a tab list with tab buttons and panels, correct roles and attributes, arrow-key navigation with a single Tab stop (roving tabindex), automatic or manual activation, and optional URL syncing.",
  expects: "This is one of the most common machine-coding prompts. Interviewers check the ARIA tabs pattern (tablist, tab, tabpanel, aria-selected, aria-controls), roving tabindex, arrow/Home/End keys, and whether inactive panels are hidden correctly.",
  ask: [
    "Build a tabs component with three tabs.",
    "Which roles and attributes are required?",
    "How should keyboard navigation work?",
    "What is the difference between automatic and manual activation?"
  ],
  words: [
    ["role=\"tablist\"", "The container that holds the tab buttons."],
    ["role=\"tab\"", "Each clickable tab, usually a button."],
    ["role=\"tabpanel\"", "The content area for a tab."],
    ["aria-selected", "true on the active tab, false on the others."],
    ["aria-controls", "Points from a tab to its panel's id."],
    ["aria-labelledby", "On the panel, points back to its tab so the panel is named."],
    ["Roving tabindex", "Only the active tab has tabindex=\"0\"; others have -1. Tab enters the list once; arrow keys move between tabs."],
    ["Automatic activation", "Moving focus with arrows also selects the tab. Good when panels load instantly."],
    ["Manual activation", "Arrows move focus; Enter or Space selects. Better when switching is slow (for example fetching data)."],
    ["Home and End", "Keys that jump to the first and last tab."],
    ["hidden panels", "Inactive panels get the hidden attribute so they are not read or focusable."],
    ["aria-orientation", "Set to vertical for vertical tab lists, which then use Up/Down instead of Left/Right."]
  ],
  like: [
    "Dividers in a ring binder",
    "The tabs sticking out of the binder are the tab list. You flick along them with your thumb (arrow keys) and open the section you want. You only grab the binder once (one Tab stop), then move between dividers without letting go.",
    [
      ["tablist", "The row of dividers."],
      ["tab", "One divider label."],
      ["tabpanel", "The pages behind a divider."],
      ["Roving tabindex", "Holding the binder once and flicking between dividers."]
    ]
  ],
  flow: [
    "Markup: tablist > tab buttons; tabpanels with ids",
    "State: selected index",
    "aria-selected, aria-controls, aria-labelledby, hidden",
    "Roving tabindex and arrow/Home/End keys",
    "Choose automatic or manual activation"
  ],
  who: ["tablist/tab/tabpanel", "aria-selected", "one Tab stop", "arrow keys", "hidden panels"],
  read: "Render a role=\"tablist\" of buttons with role=\"tab\", aria-selected and aria-controls, and role=\"tabpanel\" panels labelled by their tabs, hiding inactive ones. Give only the selected tab tabindex 0, move focus with arrow keys, Home and End, and select automatically on focus unless switching is slow.",
  explain: [
    "Tabs look simple, but most custom implementations miss the keyboard pattern. The structure is: a container with `role=\"tablist\"` holding buttons with `role=\"tab\"`, and a set of `role=\"tabpanel\"` elements. Each tab has `aria-selected` (true only for the active one) and `aria-controls` pointing to its panel; each panel has `aria-labelledby` pointing to its tab. Inactive panels get `hidden`, so screen readers and Tab skip them.",
    "The keyboard model is the part interviewers listen for. Pressing Tab should enter the tab list once (landing on the selected tab) and the next Tab should go into the active panel, not through every tab. This is done with roving tabindex: the selected tab has tabindex 0, the rest -1. Inside the list, Left and Right arrows move between tabs (wrapping at the ends), and Home and End jump to the first and last.",
    "With automatic activation, moving focus with arrows also selects the tab, which feels quick when panels render instantly. If switching is slow, use manual activation: arrows only move focus and Enter or Space selects, so users can browse tab names without triggering expensive loads. Keep the selected index in state; for deep links, sync it with the URL hash or a search param."
  ],
  steps: [
    [
      "Markup and ids",
      "`<div role=\"tablist\" aria-label=\"Product details\">` with `<button role=\"tab\" id=\"tab-specs\" aria-controls=\"panel-specs\">`, and `<div role=\"tabpanel\" id=\"panel-specs\" aria-labelledby=\"tab-specs\">`.",
      "A label on the tablist tells screen readers what the tabs are for."
    ],
    [
      "State and attributes",
      "`const [selected, setSelected] = useState(0);` then `aria-selected={i === selected}`, `tabIndex={i === selected ? 0 : -1}`, and `hidden={i !== selected}` on panels.",
      "Everything derives from one index."
    ],
    [
      "Arrow keys",
      "onKeyDown on the tablist: ArrowRight → (i + 1) % n, ArrowLeft → (i - 1 + n) % n, Home → 0, End → n - 1; then focus that tab via refs.",
      "Wrapping at the ends matches user expectations."
    ],
    [
      "Activation mode",
      "Automatic: set selected when focus moves. Manual: track a separate focused index and select on Enter/Space (buttons do this on click).",
      "Pick manual if panels fetch data."
    ],
    [
      "Make panels focusable when needed",
      "If a panel has no focusable content, give it tabindex=\"0\" so keyboard users can reach and scroll it.",
      "The ARIA pattern recommends this for text-only panels."
    ],
    [
      "Optional URL sync",
      "Read the initial tab from `location.hash` and update it on change, so tabs can be linked and survive reloads.",
      "Useful for product pages and settings."
    ]
  ],
  detail: {
    gives: "Tabs that work with mouse, keyboard and screen readers in the way users expect, with one Tab stop and fast arrow navigation.",
    not: "Tabs are not navigation. If each tab is a separate page with its own URL, use links and a nav element instead."
  },
  tables: [
    {
      at: 3,
      title: "Keyboard behaviour",
      head: ["Key", "Effect"],
      rows: [
        ["Tab", "Moves into the tab list (selected tab), then into the active panel"],
        ["Right / Left arrow", "Next / previous tab, wrapping"],
        ["Home / End", "First / last tab"],
        ["Enter / Space", "Selects the focused tab (manual activation)"]
      ],
      note: "Vertical tab lists use Up/Down and set aria-orientation=\"vertical\"."
    }
  ],
  more: {
    3: {
      how: "The arrow-key index maths:",
      lang: "js",
      code: "function nextIndex(key, i, n) {\n  if (key === 'ArrowRight') return (i + 1) % n;\n  if (key === 'ArrowLeft') return (i - 1 + n) % n;\n  if (key === 'Home') return 0;\n  if (key === 'End') return n - 1;\n  return i;\n}\nconsole.log(nextIndex('ArrowRight', 2, 3), nextIndex('ArrowLeft', 0, 3), nextIndex('End', 0, 3));",
      out: "0 2 2",
      see: "Right from the last tab wraps to the first; Left from the first wraps to the last."
    }
  },
  staff: [
    "Once you're comfortable with the pattern, expose a compound component API (Tabs, Tabs.List, Tabs.Tab, Tabs.Panel) so teams cannot get the structure wrong.",
    "Lazy-render heavy panels on first selection and keep them mounted (or use Activity) to preserve their state.",
    "Use manual activation for data-heavy tabs and show loading states inside the panel.",
    "Test the keyboard pattern with end-to-end tests: Tab lands on the selected tab, arrows move, panels hide."
  ],
  deeper: {
    titles: [
      "A compound component API",
      "Lazy panels that keep state",
      "Manual activation for slow panels",
      "Keyboard tests"
    ],
    next: ["tabs-compound-components", "accordion", "keyboard-navigation-focus"]
  },
  practice: {
    title: "Keyboard checklist",
    after: 3,
    points: [
      ["Tab", "One stop in the list, then the panel."],
      ["Arrows", "Move and wrap; Home/End jump."],
      ["Screen reader", "'Specs, tab, selected, 1 of 3'."]
    ]
  },
  senior: {
    layers: {
      title: "Tabs mistakes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Tab key walks through every tab", "All tabs tabindex 0", "Roving tabindex"],
        ["Screen reader does not know which is active", "No aria-selected", "aria-selected on each tab"],
        ["Hidden panel content still read", "Panels hidden only visually", "hidden attribute"],
        ["Arrows do nothing", "No key handler", "Left/Right/Home/End handling"],
        ["Slow data loads on every arrow press", "Automatic activation", "Manual activation"]
      ],
      note: "Roles, aria-selected, roving tabindex and hidden panels cover the pattern."
    },
    groups: [
      [
        "Activation",
        [
          ["Automatic", "Select on focus; fast panels."],
          ["Manual", "Select on Enter/Space; slow panels."]
        ]
      ]
    ],
    measure: [
      "Keyboard and screen reader checks; axe for ARIA errors."
    ],
    code: {
      lang: "js",
      src: "const selected = 1;\nconst tabs = ['Specs', 'Reviews', 'Shipping'];\nconsole.log(tabs.map((t, i) => t + ':' + (i === selected ? 0 : -1)).join(' '));",
      see: "`Specs:-1 Reviews:0 Shipping:-1`. Only the selected tab is in the Tab order."
    },
    add: "A strong answer uses tablist, tab and tabpanel roles with aria-selected, aria-controls and aria-labelledby, hides inactive panels, implements roving tabindex with arrows, Home and End, and chooses automatic or manual activation deliberately."
  },
  sources: [
    ["W3C WAI: Tabs Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/"],
    ["MDN: ARIA tab role", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tab_role"],
    ["React Docs: Manipulating the DOM with refs", "https://react.dev/learn/manipulating-the-dom-with-refs"]
  ],
  code: `import { useId, useRef, useState } from 'react';

export function Tabs({ tabs, label, manual = false }) {
  const [selected, setSelected] = useState(0);
  const refs = useRef([]);
  const base = useId();
  const n = tabs.length;

  function onKeyDown(e) {
    const current = refs.current.indexOf(document.activeElement);
    let next = current;
    if (e.key === 'ArrowRight') next = (current + 1) % n;
    else if (e.key === 'ArrowLeft') next = (current - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault();
    refs.current[next].focus();
    if (!manual) setSelected(next);          // automatic activation
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            type="button"
            id={\`\${base}-tab-\${i}\`}
            aria-selected={i === selected}
            aria-controls={\`\${base}-panel-\${i}\`}
            tabIndex={i === selected ? 0 : -1}   // roving tabindex
            onClick={() => setSelected(i)}      // also Enter/Space for manual mode
          >
            {t.title}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={\`\${base}-panel-\${i}\`}
          aria-labelledby={\`\${base}-tab-\${i}\`}
          hidden={i !== selected}
          tabIndex={0}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}`,
  walk: [
    "One `selected` index drives aria-selected, tabindex and which panel is visible.",
    "Only the selected tab has tabindex 0, so Tab enters the list once.",
    "The key handler moves focus with Left, Right, Home and End, wrapping at the ends, and selects automatically unless `manual` is set.",
    "Clicking (or Enter/Space on the focused button) selects a tab.",
    "Panels are labelled by their tabs, hidden when inactive, and focusable for text-only content."
  ],
  blocks: {
    main: ["jsx", "Accessible tabs with roving tabindex and arrow keys"],
    intro: "The arrow-key maths in isolation:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Next index for each key",
        src: "function nextIndex(key, i, n) {\n  if (key === 'ArrowRight') return (i + 1) % n;     // wrap to first\n  if (key === 'ArrowLeft') return (i - 1 + n) % n;  // wrap to last\n  if (key === 'Home') return 0;\n  if (key === 'End') return n - 1;\n  return i;\n}\nconsole.log(nextIndex('ArrowRight', 2, 3), nextIndex('ArrowLeft', 0, 3), nextIndex('End', 0, 3));",
        out: "0 2 2",
        notes: [
          "Adding n before the modulo keeps the result positive."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "i", label: "Focused tab (0–2)", min: 0, max: 2, value: 2 },
      { id: "key", label: "Key (0 Right, 1 Left, 2 Home, 3 End)", min: 0, max: 3, value: 0 }
    ],
    run: v => {
      const n = 3;
      const next = [ (v.i + 1) % n, (v.i - 1 + n) % n, 0, n - 1 ][v.key];
      const names = ['Specs', 'Reviews', 'Shipping'];
      return `From <b>${names[v.i]}</b>, focus moves to <b style='color:#4ade80'>${names[next]}</b> (tabindex 0 moves with it).`;
    }
  },
  exercises: [
    [
      "Roving tabindex",
      "Why should only one tab have tabindex 0?",
      "Think about how many Tab presses it takes to reach the content.",
      "So Tab enters the tab list once and the next Tab goes to the panel; arrows move between tabs."
    ],
    [
      "Pick activation",
      "Each tab fetches data from the server. Automatic or manual activation?",
      "What happens on every arrow press?",
      "Manual: arrows move focus, Enter or Space selects, so data is only fetched for the tab the user chooses."
    ],
    [
      "Tabs or links?",
      "A site header has 'Home', 'Laptops', 'Phones' that load different pages. Should it use the tabs pattern?",
      "Different URLs.",
      "No; those are navigation links in a nav element, not tabs."
    ]
  ],
  myths: [
    ["Every tab should be reachable with Tab.", "Use roving tabindex; arrows move between tabs."],
    ["aria-selected is optional.", "Screen readers rely on it to announce the active tab."],
    ["Tabs and site navigation are the same.", "Page navigation uses links, not the tabs pattern."],
    ["Automatic activation is always right.", "Manual is better when switching is slow."],
    ["Hiding panels with CSS opacity is enough.", "Use hidden so content is not read or focusable."]
  ],
  mistakes: [
    "All tabs in the Tab order.",
    "No arrow key support.",
    "Missing aria-controls/aria-labelledby links.",
    "Inactive panels not hidden.",
    "Using tabs for page navigation."
  ],
  say: "I render a role=\"tablist\" with a label, containing buttons with role=\"tab\", aria-selected and aria-controls, and role=\"tabpanel\" panels labelled by their tabs with aria-labelledby and hidden when inactive. One selected index drives everything. For keyboard use I implement roving tabindex: only the selected tab has tabindex 0, so Tab enters the list once and then moves into the panel, while Left and Right arrows move between tabs with wrapping, and Home and End jump to the ends. With automatic activation arrows also select; if panels are slow, for example fetching data, I use manual activation where Enter or Space selects. Text-only panels get tabindex 0 so keyboard users can reach them, and I can sync the selection with the URL hash for deep links.",
  follow: [
    "Close with: roles, aria-selected, roving tabindex, hidden panels.",
    ["How do vertical tabs differ?", "aria-orientation=\"vertical\" and Up/Down arrows instead of Left/Right."],
    ["Should panels stay mounted?", "Keep them mounted if they hold state (forms); otherwise render only the active one for performance."],
    ["How do you test it?", "Playwright: press Tab, assert the selected tab is focused; press ArrowRight and assert focus and aria-selected."],
    ["What about deletable tabs?", "Add a Delete key handler and move focus to a neighbouring tab after removal."]
  ],
  check: [
    ["Which roles make up the tabs pattern?", "tablist, tab and tabpanel."],
    ["What is roving tabindex?", "Only the active item has tabindex 0; others -1; arrows move focus."]
  ],
  quiz: [
    ["What does Home do in a tab list?", "Moves focus to the first tab."],
    ["Which attribute links a panel to its tab?", "aria-labelledby."],
    ["When is manual activation better?", "When switching tabs is slow, such as loading data."],
    ["How are inactive panels hidden?", "With the hidden attribute."]
  ],
  keys: [
    "tablist > tab (aria-selected, aria-controls); tabpanel (aria-labelledby, hidden).",
    "Roving tabindex: one Tab stop.",
    "Arrows wrap; Home and End jump.",
    "Automatic or manual activation by panel cost."
  ],
  moreKeys: [
    "Focusable text-only panels.",
    "Links, not tabs, for page navigation."
  ],
  rule: "One Tab stop in, arrows between, the selected panel shown.",
  portal: {
    good: [
      "role=tablist > button role=tab aria-selected aria-controls; role=tabpanel aria-labelledby, hidden when inactive.",
      "Roving tabindex (selected 0, others -1), Left/Right wrap, Home/End; automatic vs manual activation."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "machine coding"],
      src: "<button role=\"tab\" aria-selected={i === sel} aria-controls={pid} tabIndex={i === sel ? 0 : -1}>{t}</button>"
    }
  }
});
