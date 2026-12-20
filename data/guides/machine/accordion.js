registerGuide("accordion", {
  id: "accordion",
  track: "machine",
  order: 7,
  level: "Easy",
  title: "Accordion (single or multiple open)",
  concepts: ["react", "accessibility", "state", "aria", "machine coding"],
  build: {
    time: "25 min",
    needs: [
      "One or several panels open",
      "Real buttons inside headings",
      "aria-expanded and aria-controls",
      "Optional first open panel"
    ]
  },
  goal: "You will be able to build an accordion where each header expands or collapses its panel, supporting both 'only one open at a time' and 'many open' modes, with buttons that expose aria-expanded and aria-controls, sensible keyboard behaviour, and a smooth but optional animation. You will also know when native `<details>` is enough.",
  expects: "Interviewers want clean state design (a Set of open ids, or a single id), correct heading and button semantics, ARIA attributes, keyboard support, and awareness of the native details/summary element including the newer `name` attribute for exclusive groups.",
  ask: [
    "Build an FAQ accordion; first only one item open at a time, then allow many.",
    "Which HTML and ARIA attributes does each header need?",
    "How would you store which items are open?",
    "When would you use native details and summary instead?"
  ],
  words: [
    ["Accordion", "A list of sections where each header shows or hides its content panel."],
    ["Header button", "A `<button>` inside a heading that toggles the panel; buttons give keyboard support for free."],
    ["aria-expanded", "On the header button: true when its panel is open, false when closed."],
    ["aria-controls", "Points from the button to the panel's id."],
    ["Panel", "The content area; can have role=\"region\" with aria-labelledby pointing to its header for important sections."],
    ["Single mode", "Opening one item closes the others."],
    ["Multiple mode", "Any number of items can be open."],
    ["Set", "A JavaScript collection of unique values; handy for storing which ids are open."],
    ["<details> and <summary>", "Native elements for a disclosure widget with built-in toggle, keyboard support and accessibility."],
    ["details name attribute", "Giving several details elements the same `name` makes them exclusive: opening one closes the others (supported in modern browsers since 2024)."],
    ["hidden attribute", "Hides the closed panel from everyone, including screen readers."],
    ["Optional arrow keys", "The ARIA pattern allows Up/Down/Home/End to move between headers; Tab and Enter/Space are required."]
  ],
  like: [
    "Drawers in a filing cabinet",
    "Each drawer has a label on the front (header). Pull it to see the files (panel). Some cabinets only let one drawer open at a time so it does not tip over (single mode); others let you open several (multiple mode).",
    [
      ["Header button", "The drawer handle with its label."],
      ["aria-expanded", "Whether the drawer is pulled out."],
      ["Single mode", "A cabinet that locks other drawers when one is open."],
      ["details name", "The same lock, built into the cabinet."]
    ]
  ],
  flow: [
    "Headings containing buttons, panels with ids",
    "State: one open id (single) or a Set of ids (multiple)",
    "Toggle updates state; aria-expanded and hidden follow it",
    "Keyboard: Tab, Enter and Space via buttons; optional arrows",
    "Optional animation; consider native details for simple cases"
  ],
  who: ["button in heading", "aria-expanded", "Set or single id", "hidden panels", "details/summary"],
  read: "Put a button inside each heading with aria-expanded and aria-controls, keep open items in state (a single id for single mode, a Set for multiple), hide closed panels, and let buttons provide keyboard support. For simple FAQs, native details and summary (with a shared name for exclusive mode) may be all you need.",
  explain: [
    "An accordion is a list of headers and panels. Each header must be a real button, placed inside a heading element (h3 for example) so the page outline still makes sense. The button has `aria-expanded` set to true or false and `aria-controls` pointing to its panel's id. Screen readers then announce 'Shipping, button, collapsed', and users know it can be opened. Closed panels get the `hidden` attribute so their content is not read or focusable.",
    "State design is the interesting part. For multiple mode, keep a Set of open ids: toggling adds or removes the id. For single mode, you only need one value: the open id or null; toggling sets it to the clicked id, or null if it was already open. A neat way to support both is to always use a Set, and in single mode replace the whole Set with just the clicked id. Render from state: `const open = openIds.has(item.id)`.",
    "Buttons give you Tab, Enter and Space for free. The ARIA Authoring Practices also suggest optional Up/Down/Home/End keys to move between headers in long accordions. For animation, avoid animating height in JavaScript; animate `grid-template-rows` from 0fr to 1fr or use the newer `interpolate-size: allow-keywords`, and respect reduced motion. Finally, consider the native `<details><summary>` element: it is accessible out of the box, works without JavaScript, and `<details name=\"faq\">` makes a group exclusive."
  ],
  steps: [
    [
      "Markup per item",
      "`<h3><button id={btnId} aria-expanded={open} aria-controls={panelId} onClick={() => toggle(item.id)}>{item.title}</button></h3>` and `<div id={panelId} role=\"region\" aria-labelledby={btnId} hidden={!open}>{item.body}</div>`.",
      "Button for behaviour, heading for structure, ids to connect them."
    ],
    [
      "State for multiple mode",
      "`const [openIds, setOpenIds] = useState(new Set());` toggle: `setOpenIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });`",
      "Always create a new Set so React sees a change."
    ],
    [
      "Single mode",
      "`setOpenIds(prev => prev.has(id) ? new Set() : new Set([id]));`",
      "Same state shape, different rule; switch with an `allowMultiple` prop."
    ],
    [
      "Keyboard extras",
      "Optionally handle ArrowDown/ArrowUp/Home/End on the header buttons to move focus between them.",
      "Useful for long lists; Tab and Enter/Space already work."
    ],
    [
      "Animate safely",
      "Wrap panel content in a grid: `.panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms; } .panel.open { grid-template-rows: 1fr; }` with the inner element `overflow: hidden`. Disable for reduced motion.",
      "If you animate, you cannot use the hidden attribute until the animation ends; use inert on closed content instead."
    ],
    [
      "Consider native details",
      "`<details name=\"faq\"><summary>Shipping</summary><p>…</p></details>` repeated with the same name gives an exclusive accordion with no JavaScript.",
      "Great for simple FAQs; custom builds give more control over styling and behaviour."
    ]
  ],
  detail: {
    gives: "An accordion that works with mouse, keyboard and screen readers, supports both modes from one component, and stays simple.",
    not: "Accordions hide content; for content users need to compare, showing everything may be better."
  },
  tables: [
    {
      at: 2,
      title: "State options",
      head: ["Mode", "State", "Toggle rule"],
      rows: [
        ["Multiple", "Set of open ids", "Add or remove the clicked id"],
        ["Single", "One id or null (or a Set of at most one)", "Clicked id, or none if already open"],
        ["Single, always one open", "One id", "Ignore clicks on the open item"]
      ],
      note: "Using a Set for both modes keeps the rendering code identical."
    },
    {
      at: 6,
      title: "Custom accordion versus details/summary",
      head: ["", "Custom (button + ARIA)", "Native details/summary"],
      rows: [
        ["JavaScript needed", "Yes", "No"],
        ["Exclusive mode", "Your state logic", "Same name attribute"],
        ["Styling control", "Full", "Good, marker needs CSS"],
        ["Heading structure", "Button inside heading", "Put a heading inside summary if needed"]
      ],
      note: "Choose native for simple cases; custom when you need controlled state or special behaviour."
    }
  ],
  more: {
    3: {
      how: "The toggle rules for both modes, as pure functions:",
      lang: "js",
      code: "function toggle(openIds, id, allowMultiple) {\n  if (!allowMultiple) return openIds.has(id) ? new Set() : new Set([id]);\n  const next = new Set(openIds);\n  next.has(id) ? next.delete(id) : next.add(id);\n  return next;\n}\nlet single = new Set();\nsingle = toggle(single, 'a', false);\nsingle = toggle(single, 'b', false);\nlet multi = new Set();\nmulti = toggle(multi, 'a', true);\nmulti = toggle(multi, 'b', true);\nconsole.log('single mode open:', [...single]);\nconsole.log('multiple mode open:', [...multi]);",
      out: "single mode open: [ 'b' ]\nmultiple mode open: [ 'a', 'b' ]",
      see: "Same state shape, one rule difference."
    }
  },
  staff: [
    "Once you're comfortable with the component, offer it controlled (openIds and onChange props) so pages can open a section from a URL hash or deep link.",
    "Use content-visibility or lazy rendering for very large panels so closed content does not slow the page.",
    "Prefer native details for content sites; it works before JavaScript loads and is searchable with find-in-page.",
    "Test with screen readers: the button name should be the section title, not 'Expand'."
  ],
  deeper: {
    titles: [
      "Controlled accordions and deep links",
      "Lazy rendering of heavy panels",
      "Native details for content sites",
      "Screen reader naming"
    ],
    next: ["progress-bar", "toggle-switch", "semantic-html-landmarks"]
  },
  practice: {
    title: "Build both modes",
    after: 3,
    points: [
      ["Markup", "h3 > button[aria-expanded][aria-controls], panel with hidden."],
      ["State", "Set of ids; single mode replaces it."],
      ["Check", "Tab, Enter, Space; screen reader says expanded/collapsed."]
    ]
  },
  senior: {
    layers: {
      title: "Accordion problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Header not reachable by keyboard", "Div with onClick", "Button inside a heading"],
        ["Screen reader does not say expanded/collapsed", "No aria-expanded", "aria-expanded={open}"],
        ["Closed content still read", "Hidden only visually (height 0)", "hidden or inert on closed panels"],
        ["State update does not re-render", "Mutating the same Set", "Create a new Set"],
        ["Janky open animation", "JS height animation", "grid-template-rows 0fr→1fr; reduced motion"]
      ],
      note: "Button, aria-expanded, hidden panels, new Set: that is most of it."
    },
    groups: [
      [
        "Required versus optional keys",
        [
          ["Required", "Tab to headers, Enter/Space to toggle."],
          ["Optional", "Up/Down/Home/End between headers."]
        ]
      ]
    ],
    measure: [
      "Keyboard and screen reader checks; axe for ARIA attribute errors."
    ],
    code: {
      lang: "js",
      src: "const open = new Set(['shipping']);\nconst ids = ['shipping', 'returns', 'warranty'];\nconsole.log(ids.map((id) => id + ':' + (open.has(id) ? 'expanded' : 'collapsed')).join(' '));",
      see: "`shipping:expanded returns:collapsed warranty:collapsed`. aria-expanded comes straight from state."
    },
    add: "A strong answer uses buttons inside headings with aria-expanded and aria-controls, hides closed panels, stores open ids in a Set with a single-mode rule, keeps keyboard support, animates safely and knows native details with name for exclusive groups."
  },
  sources: [
    ["W3C WAI: Accordion Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/accordion/"],
    ["MDN: <details> (including name)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details"],
    ["MDN: aria-expanded", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded"]
  ],
  code: `import { useId, useState } from 'react';

export function Accordion({ items, allowMultiple = false, defaultOpen = [] }) {
  const [openIds, setOpenIds] = useState(() => new Set(defaultOpen));
  const baseId = useId();

  function toggle(id) {
    setOpenIds((prev) => {
      if (!allowMultiple) return prev.has(id) ? new Set() : new Set([id]);
      const next = new Set(prev);            // never mutate the old Set
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="accordion">
      {items.map((item) => {
        const open = openIds.has(item.id);
        const btnId = \`\${baseId}-btn-\${item.id}\`;
        const panelId = \`\${baseId}-panel-\${item.id}\`;
        return (
          <div key={item.id} className="accordion-item">
            <h3>
              <button id={btnId} type="button" aria-expanded={open} aria-controls={panelId}
                onClick={() => toggle(item.id)}>
                {item.title}
                <span aria-hidden="true">{open ? '−' : '+'}</span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={btnId} hidden={!open}>
              {item.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// No-JavaScript alternative for simple FAQs (exclusive via shared name):
// <details name="faq"><summary>Shipping</summary><p>…</p></details>
// <details name="faq"><summary>Returns</summary><p>…</p></details>`,
  walk: [
    "Open items live in a Set; single mode replaces it with at most one id, multiple mode adds or removes ids.",
    "A new Set is created on every change so React re-renders.",
    "Each header is a button inside an h3 with aria-expanded and aria-controls.",
    "Each panel is a labelled region, hidden when closed so its content is not read or focusable.",
    "The +/− icon is decorative and hidden from screen readers; the button name is the section title.",
    "The comment shows the native details alternative with a shared name for exclusive behaviour."
  ],
  blocks: {
    main: ["jsx", "Accordion supporting single and multiple modes with correct ARIA"],
    intro: "The toggle rules as pure functions:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Single versus multiple",
        src: "function toggle(openIds, id, allowMultiple) {\n  if (!allowMultiple) return openIds.has(id) ? new Set() : new Set([id]);\n  const next = new Set(openIds);\n  next.has(id) ? next.delete(id) : next.add(id);\n  return next;\n}\nlet single = new Set();\nsingle = toggle(single, 'a', false);\nsingle = toggle(single, 'b', false);\nlet multi = new Set();\nmulti = toggle(multi, 'a', true);\nmulti = toggle(multi, 'b', true);\nconsole.log('single mode open:', [...single]);\nconsole.log('multiple mode open:', [...multi]);",
        out: "single mode open: [ 'b' ]\nmultiple mode open: [ 'a', 'b' ]",
        notes: [
          "Opening b in single mode closed a automatically."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "multi", label: "allowMultiple (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "clicks", label: "Clicked items in order (1 = A, 2 = A,B, 3 = A,B,C)", min: 1, max: 3, value: 2 }
    ],
    run: v => {
      const order = ['A', 'B', 'C'].slice(0, v.clicks);
      const open = v.multi ? order : [order[order.length - 1]];
      return `Open after clicking ${order.join(', ')}: <b style='color:#4ade80'>${open.join(', ')}</b>.`;
    }
  },
  exercises: [
    [
      "Attributes",
      "What attributes does each header button need?",
      "State and relationship.",
      "aria-expanded (true/false) and aria-controls pointing to the panel id; the button sits inside a heading."
    ],
    [
      "No re-render",
      "`setOpenIds(prev => { prev.add(id); return prev; })` does not update the UI. Why?",
      "Same reference.",
      "The same Set is returned, so React sees no change. Create a new Set before adding."
    ],
    [
      "No JavaScript",
      "How do you build an exclusive FAQ accordion without JavaScript?",
      "Native element plus an attribute.",
      "Several <details> elements sharing the same name attribute, each with a <summary>."
    ]
  ],
  myths: [
    ["A clickable div header is fine.", "Use a button for focus and keyboard support."],
    ["Arrow keys are required.", "Tab and Enter/Space are required; arrows are optional."],
    ["Setting height: 0 hides content from screen readers.", "Use hidden or inert for closed panels."],
    ["details cannot do exclusive groups.", "The name attribute makes them exclusive in modern browsers."],
    ["Mutating a Set in state is fine.", "Always create a new Set."]
  ],
  mistakes: [
    "Header without a button.",
    "Missing aria-expanded.",
    "Closed panels still focusable.",
    "Mutating state Sets.",
    "Animating height with JavaScript."
  ],
  say: "Each item is a heading containing a button with aria-expanded and aria-controls pointing to its panel, and the panel is a labelled region with the hidden attribute when closed, so screen readers announce 'Shipping, button, collapsed' and closed content isn't read. I keep open items in a Set: in multiple mode toggling adds or removes the id, in single mode I replace the Set with just the clicked id or an empty Set, always creating a new Set so React re-renders. Buttons give Tab, Enter and Space for free; arrow keys between headers are optional. For animation I use grid-template-rows from 0fr to 1fr with reduced-motion support. For simple FAQs, native details and summary work without JavaScript, and a shared name attribute makes them exclusive.",
  follow: [
    "Close with: button in a heading, aria-expanded from state, hidden panels, Set of ids.",
    ["Why put the button inside a heading?", "So the section titles appear in the page's heading outline for screen reader navigation."],
    ["When should panels have role=\"region\"?", "For a few important panels; too many regions add landmark noise."],
    ["How do you open a section from the URL?", "Make the accordion controllable and set openIds from location.hash."],
    ["Does find-in-page work with closed panels?", "Not with hidden; hidden=\"until-found\" lets browsers reveal matches where supported."]
  ],
  check: [
    ["Which attribute tells screen readers a section is open?", "aria-expanded on the header button."],
    ["What state works for both modes?", "A Set of open ids."]
  ],
  quiz: [
    ["How do you hide a closed panel from screen readers?", "The hidden attribute (or inert)."],
    ["What does aria-controls reference?", "The panel's id."],
    ["How does single mode toggle?", "Replace the Set with only the clicked id, or empty if it was open."],
    ["Which native attribute makes details exclusive?", "name."]
  ],
  keys: [
    "Button inside a heading with aria-expanded and aria-controls.",
    "Panels hidden when closed.",
    "Set of open ids; single mode replaces it.",
    "Native details/summary (with name) for simple cases."
  ],
  moreKeys: [
    "New Set on every update.",
    "Animate grid rows, respect reduced motion."
  ],
  rule: "Button, expanded state, hidden panel, one Set of truth.",
  portal: {
    good: [
      "<h3><button aria-expanded aria-controls>…</button></h3> + panel (role=region, aria-labelledby, hidden when closed).",
      "State: Set of open ids (single mode replaces Set); new Set each update; native <details name> for exclusive no-JS accordions."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "accessibility", "machine coding"],
      src: "<h3><button aria-expanded={open} aria-controls={panelId} onClick={() => toggle(id)}>{title}</button></h3>\n<div id={panelId} hidden={!open}>{body}</div>"
    }
  }
});
