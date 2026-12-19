registerGuide("shadow-dom-slots-a11y", {
  id: "shadow-dom-slots-a11y",
  track: "wc",
  order: 3,
  level: "Medium",
  title: "Shadow DOM styling, slots and accessibility across the shadow boundary",
  concepts: ["web components", "shadow dom", "styling", "accessibility"],
  goal: "You will be able to explain what the shadow boundary blocks and what passes through, offer safe ways to style a component from outside, use slots, and keep labels and focus working for everyone.",
  expects: "They want a precise picture: selectors do not cross, inherited values and custom properties do. Then they ask about accessibility, because ids do not work across the boundary. That is where many components fail.",
  ask: [
    "What can and cannot cross the shadow boundary?",
    "How can users style your component?",
    "How do slots work, and who styles slotted content?",
    "What happens to `aria-labelledby` and `label for` with shadow DOM?"
  ],
  words: [
    ["Shadow DOM", "A separate tree inside an element, with its own styles."],
    ["Host", "The element that carries the shadow tree. The page sees only this tag."],
    ["Light DOM", "The normal children that the user writes between the tags."],
    ["Shadow boundary", "The border between the page and the shadow tree."],
    ["Slot", "A place in the shadow tree where the user's children appear."],
    [":host", "Selects the host from inside its shadow styles."],
    ["::slotted()", "Selects the user's top-level children in a slot."],
    ["::part()", "Lets the page style a piece that the component has named."],
    ["Inheritance", "Values such as font and colour pass from parent to child, also into a shadow tree."],
    ["Accessibility tree", "What screen readers see: roles, names and states."],
    ["IDREF", "A connection by id, such as `aria-labelledby` or `for`."],
    ["delegatesFocus", "An option that passes focus from the host to its first focusable part."]
  ],
  like: [
    "A flat in an apartment building",
    "Your neighbours cannot rearrange your furniture. But the heating of the building warms your flat too, and you may put a sign with your name on the door. If someone in the hall asks for 'room 12', they cannot find a room inside your flat, because room numbers count only inside.",
    [
      ["Neighbours can't move your furniture", "Outside selectors do not reach in."],
      ["The building's heating", "Inherited values and custom properties."],
      ["The sign on the door", "`::part()`."],
      ["Guests you let in", "Slots."],
      ["Room numbers inside the flat", "Ids work only within their own tree."]
    ]
  ],
  flow: [
    "1. The user writes the tag with children",
    "2. The component creates its shadow tree with slots",
    "3. The browser shows the children in the slots",
    "4. Page styles reach the children, component styles reach the inside",
    "5. Names for screen readers are connected within one tree"
  ],
  who: ["host", "shadow tree", "slots", "two style worlds", "names"],
  read: "Slotted children are only shown inside the component. They still belong to the page, so the page styles them.",
  explain: [
    "Shadow DOM gives an element a private tree. A page rule such as `button { color: red }` does not reach the buttons inside, and the component's rules do not leak out. That is why a component looks the same on every page. The wall is not complete, though, and that is on purpose: inherited values such as `font-family` and `color` pass through, and so do custom properties.",
    "This gives you four official ways to style from outside. Custom properties are for values such as colours and spaces. `::part(name)` opens one piece, and the page can style it freely. Slots let the user supply their own content, which the page styles. And attributes on the host, such as `variant='quiet'`, can be used inside with `:host([variant='quiet'])`. Everything else is private, so you can change the inside without breaking other teams.",
    "Accessibility needs care, because ids count only within one tree. A `<label for='email'>` on the page cannot find an input inside your shadow tree, and `aria-labelledby` cannot point across the border. There are three good answers. Keep the label and the input in the same tree. Let the user put the real input in a slot. Or make the host itself the control, with `ElementInternals`, so a label on the page can point to the host. Test with the keyboard and a screen reader, because a component can look perfect and still have no name."
  ],
  steps: [
    ["Decide if you need the wall", "For components used on unknown pages, yes. For a simple wrapper, light DOM is easier.", "Isolation has a price, so pay it only for a reason."],
    ["Style the host with care", "Use `:host { display: block }` and `:host([hidden]) { display: none }`.", "Custom elements are inline by default, and your `display` would otherwise cancel `hidden`."],
    ["Offer hooks for styling", "Custom properties for values, `part` for a few pieces.", "Users can adapt it without depending on your structure."],
    ["Let users bring content", "Named slots with a useful default.", "Real headings and links stay in the page, where search engines and page styles see them."],
    ["Keep names in one tree", "Put label and control together, or slot the input, or use the host as the control.", "Ids do not cross the border."],
    ["Test focus and names", "Tab through it, and check the name and role in the Accessibility panel.", "Automatic tests find only part of these problems."]
  ],
  detail: {
    gives: "Components that keep their look on any page, with clear places for changes.",
    not: "It is not a security wall, and it does not add accessibility. It can even make it harder."
  },
  tables: [
    {
      at: 3,
      title: "What crosses the border?",
      head: ["Thing", "Crosses?", "Remark"],
      rows: [
        ["Page selectors such as `button`", "No", "The main benefit"],
        ["Inherited values (`color`, `font`)", "Yes", "Stop them with `:host { all: initial }`"],
        ["Custom properties", "Yes", "The best way for themes"],
        ["`::part()`", "Yes, for named parts", "You choose which"],
        ["`id`, `for`, `aria-labelledby`", "No", "Plan labels early"],
        ["Clicks and most user events", "Yes", "`event.target` shows the host from outside"]
      ],
      note: "From outside, the browser hides which inner element was clicked. `event.composedPath()` shows it for open trees."
    },
    {
      at: 5,
      title: "Three ways to label a field",
      head: ["Way", "Example", "Good when"],
      rows: [
        ["Everything inside", "`<my-field label='Email'>`", "You control the whole field"],
        ["The input in a slot", "`<my-field><label for='e'>…</label><input id='e'></my-field>`", "You want the native input and simple forms"],
        ["The host is the control", "`<label for='e'>` with `<my-input id='e'>`", "It is form-associated and forwards focus"]
      ],
      note: "The second way needs the least code and works everywhere."
    }
  ],
  more: {
    2: {
      how: "How a value finds its way into the shadow tree. Selectors stop, inheritance continues:",
      lang: "js",
      code: "const page = { '--accent': 'green', color: 'black' };          // inherited from the page\nconst component = { defaults: { '--accent': 'blue', '--gap': '8px' } };\nconst inside = (name) => page[name] ?? component.defaults[name];\nconsole.log('accent:', inside('--accent'));\nconsole.log('gap:', inside('--gap'));\nconsole.log('color:', inside('color'));",
      out: "accent: green\ngap: 8px\ncolor: black",
      see: "This is `var(--accent, blue)`: the page's value if there is one, and the component's default otherwise."
    }
  },
  staff: [
    "Once you're comfortable with the basics, share one stylesheet between many instances with `adoptedStyleSheets`, so a thousand buttons do not parse the same CSS a thousand times.",
    "Document custom properties, parts and slots like functions. Removing a part is a breaking change.",
    "Follow the work on reference target, a proposal to connect ids across the border. Until it is widely available, use one of the three label patterns.",
    "Give components visible focus and support for forced colours, because pages cannot repair this from outside."
  ],
  deeper: {
    titles: ["Sharing one stylesheet", "Style hooks as a contract", "Ids across the border", "Focus and forced colours"],
    next: ["custom-element-lifecycle", "custom-element", "custom-properties-tokens"]
  },
  practice: {
    title: "Style an info card from outside",
    after: 4,
    points: [
      ["Another accent colour", "Custom property: `info-card { --accent: teal }`."],
      ["A bigger title area", "`info-card::part(header) { padding: 2rem }`."],
      ["A link in the footer", "A named slot: `<a slot='footer'>`."]
    ]
  },
  senior: {
    layers: {
      title: "Problems across the border",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["`width` on the tag has no effect", "The host is inline", "`:host { display: block }`"],
        ["`hidden` does not hide it", "Your `display` wins", "`:host([hidden]) { display: none }`"],
        ["A screen reader says only 'edit text'", "The label is in another tree", "One of the three label patterns"],
        ["`::slotted(.card p)` does nothing", "It reaches only direct children", "Style them from the page"],
        ["A click on the label does nothing", "Focus is not forwarded", "`delegatesFocus` on a form-associated host"]
      ],
      note: "When both exist, page styles for slotted children win over `::slotted()`, unless it uses `!important`."
    },
    groups: [["Small facts that impress", [
      ["`document.querySelector`", "It does not look into shadow trees. Use `el.shadowRoot.querySelector` for open ones."],
      ["`slotchange`", "An event that tells you when the content of a slot changes."],
      ["Closed mode", "It hides `shadowRoot`, but gives no real protection and makes testing harder."]
    ]]],
    measure: ["Name and role of every control in the Accessibility panel.", "Number of style hooks people really use."],
    code: {
      lang: "js",
      src: "const trees = { page: new Set(['email-label']), shadow: new Set(['input']) };\nconst canReference = (from, id) => trees[from].has(id);\nconsole.log('inside -> page label:', canReference('shadow', 'email-label'));\nconsole.log('page -> page label:', canReference('page', 'email-label'));",
      see: "`inside -> page label: false`. An id is looked up only in its own tree."
    },
    add: "A strong answer lists what crosses and what does not, gives the four official style hooks, explains that slotted content belongs to the page, and solves labels with a concrete pattern."
  },
  sources: [
    ["MDN: Using shadow DOM", "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM"],
    ["MDN: Using templates and slots", "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_templates_and_slots"],
    ["MDN: ::part()", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::part"]
  ],
  code: `const sheet = new CSSStyleSheet();                    // shared by all cards
sheet.replaceSync(\`
  :host { display: block; }                          /* the tag itself */
  :host([hidden]) { display: none; }
  :host([variant="quiet"]) .card { border-style: dashed; }

  .card { border: 1px solid var(--info-card-accent, #2563eb);  /* a hook with a default */
          border-radius: 8px; padding: 1rem; }
  ::slotted(h2), ::slotted(h3) { margin: 0; }        /* only direct children in the slot */
  .close:focus-visible { outline: 2px solid currentColor; }
\`);

class InfoCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = \`
      <section class="card" part="card">
        <header part="header"><slot name="title">Information</slot></header>
        <slot></slot>
        <footer><slot name="footer"></slot></footer>
        <button class="close" part="close" type="button" aria-label="Close">×</button>
      </section>\`;
    root.querySelector('.close').addEventListener('click', () => {
      this.hidden = true;
      this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    });
  }
}
customElements.define('info-card', InfoCard);

/* In the page
<style>
  info-card { --info-card-accent: teal; }
  info-card::part(close) { border: 0; }
  info-card a { color: inherit; }                    // slotted content belongs to the page
</style>
<info-card>
  <h2 slot="title">Delivery</h2>
  <p>Arrives on Friday. <a href="/track">Track it</a></p>
</info-card>
*/`,
  walk: [
    "One stylesheet object is shared by all cards on the page.",
    "`:host` gives the tag a sensible `display`, and the next line keeps `hidden` working.",
    "`--info-card-accent` is the public setting, with a default colour. Its long name avoids clashes.",
    "Slots have names and a default text. The heading and the link stay in the page.",
    "`part` opens three pieces for styling. Everything else can change without warning."
  ],
  blocks: {
    main: ["js", "An info card with slots, parts and custom properties"],
    intro: "A field that keeps its label working, with the least code:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "Let the user bring the label and the input",
        src: "<!-- Both are in the page, so for/id works, and the form sees the input -->\n<form-field>\n  <label for=\"email\" slot=\"label\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\" required aria-describedby=\"email-hint\" />\n  <span id=\"email-hint\" slot=\"hint\">We only use it for receipts.</span>\n</form-field>\n\n<!-- Does NOT work: the input is inside another tree -->\n<label for=\"phone-input\">Phone</label>\n<phone-field></phone-field>   <!-- contains #phone-input in its shadow tree -->",
        notes: ["The component only arranges the parts and adds spacing.", "Browser autofill and validation also work without extra code."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "label", label: "Label (0 = in the page, 1 = inside the component)", min: 0, max: 1, value: 0 },
      { id: "input", label: "Input (0 = in the page or slotted, 1 = inside the component)", min: 0, max: 1, value: 1 }
    ],
    run: v => v.label === v.input
      ? "<b style='color:#4ade80'>Connected.</b> Both are in the same tree, so `for` and `id` find each other.".replace(/`(.*?)`/g, "<code>$1</code>")
      : "<b style='color:#f87171'>Not connected.</b> The screen reader announces a field without a name."
  },
  exercises: [
    ["Which hook?", "A team wants rounded corners on the inner button of your component. What do you offer?", "One value, or free styling?", "If it is one value, a custom property such as `--button-radius`. If they need more freedom, expose the button as a part."],
    ["Why no effect?", "`my-card p { color: red }` changes some paragraphs of the component, but not others. Why?", "Which tree does each paragraph belong to?", "Slotted paragraphs belong to the page and turn red. Those in the shadow tree are not reached."],
    ["Repair the name", "A `date-field` has an input in its shadow tree, and the label is on the page. Name two fixes.", "Put them in one tree.", "Accept a `label` attribute and create the label inside, or let users slot their own label and input."]
  ],
  myths: [
    ["Nothing from the page affects a shadow tree.", "Inherited values and custom properties pass through."],
    ["Slotted content moves into the shadow tree.", "It is only displayed there. It stays in the page."],
    ["`::slotted()` can style anything in the slot.", "Only the direct children."],
    ["Shadow DOM improves accessibility.", "It is neutral at best. Ids stop at the border."],
    ["Closed mode makes it secure.", "It makes access less convenient, but it is not a security feature."]
  ],
  mistakes: [
    "Forgetting `:host { display: block }`.",
    "Exposing every element as a part.",
    "Connecting a label to an input in another tree.",
    "Removing the focus outline inside the component."
  ],
  say: "Shadow DOM gives an element its own tree. Page selectors don't reach in, and its styles don't leak out. But inherited values like font and colour do pass through, and so do custom properties. So I offer clear hooks: custom properties for values, part for a few named pieces, attributes on the host for variants, and slots for content. Slotted content still belongs to the page. It's only displayed inside, the page styles it, and slotted reaches just the direct children. The part people forget is accessibility. Ids work only within one tree, so a label in the page can't find an input in my shadow tree, and aria-labelledby can't point across. I solve that by keeping label and input in the same tree, by letting users slot a native input, or by making the host a form-associated control that forwards focus. I also set display on the host, keep hidden working, show a visible focus, and check names and roles in the accessibility panel. And it isn't a security boundary.",
  follow: [
    "Draw two boxes, page and shadow tree, and place the label and the input. The problem is then easy to see.",
    ["How do you theme many components at once?", "Set shared custom properties on `:root`. They are inherited into every shadow tree."],
    ["How do you test inside shadow DOM?", "Playwright's locators go through open shadow trees. Find elements by role and name."],
    ["What is `exportparts`?", "It passes the parts of an inner component on to the outside."],
    ["When would you skip shadow DOM?", "When the page's styles should apply, or for a thin wrapper around native content."]
  ],
  check: [
    ["Name two things that pass through the shadow boundary.", "Inherited values and custom properties."],
    ["Who styles slotted content?", "The page. The component can only give defaults to the direct children with `::slotted()`."]
  ],
  quiz: [
    ["Why can't a page label point to an inner input by id?", "Ids are looked up only within one tree."],
    ["What does `::part()` do?", "It lets the page style a piece the component has named."],
    ["What is the default `display` of a custom element?", "`inline`."],
    ["How does a component share one stylesheet between instances?", "With a `CSSStyleSheet` in `adoptedStyleSheets`."]
  ],
  keys: [
    "Selectors stop at the border. Inheritance and custom properties pass.",
    "Style hooks: properties, parts, slots, host attributes.",
    "Slotted content belongs to the page.",
    "Keep label and control in one tree."
  ],
  moreKeys: ["Set `display` on `:host`, and respect `hidden`.", "Not a security boundary."],
  rule: "Build the wall for styles, and plan the doors for people.",
  portal: {
    good: [
      "Page selectors and ids don't cross the shadow boundary. Inherited values, custom properties and composed events do.",
      "Offer custom properties, a few `part`s, slots and host attributes. Slotted content is styled by the page.",
      "Keep label and input in the same tree, slot a native input, or make the host a form-associated control."
    ],
    code: { lang: "css", tags: ["web components", "shadow dom"], src: ":host { display: block; }\n:host([hidden]) { display: none; }\n.card { border: 1px solid var(--card-accent, #2563eb); }\n/* page */ info-card::part(close) { border: 0; }" }
  }
});
