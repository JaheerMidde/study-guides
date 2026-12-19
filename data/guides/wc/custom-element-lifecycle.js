registerGuide("custom-element-lifecycle", {
  id: "custom-element-lifecycle",
  track: "wc",
  order: 2,
  level: "Medium",
  title: "Custom element lifecycle, attributes vs properties, events and form-associated elements",
  concepts: ["web components", "browser APIs", "forms", "events"],
  goal: "You will be able to write a custom element that behaves like a built-in one: it sets up and cleans up at the right time, keeps attributes and properties in order, tells the page what happened, and works inside a form.",
  expects: "They want to know when each lifecycle method runs, why attributes and properties are different, how an event leaves the shadow DOM, and how `ElementInternals` makes an element part of a form.",
  ask: [
    "When does each lifecycle callback run?",
    "What is the difference between an attribute and a property?",
    "How does a custom element tell the page that something changed?",
    "How do you make a custom input work in a form?"
  ],
  words: [
    ["Custom element", "Your own HTML tag, backed by a JavaScript class."],
    ["Lifecycle callback", "A method the browser calls at a certain moment, such as when the element is added."],
    ["Upgrade", "The browser turns a tag that is already in the page into your element when the class is defined."],
    ["Attribute", "Text written in the HTML, such as `value='3'`."],
    ["Property", "A value on the JavaScript object, such as `el.value = 3`. It can be any type."],
    ["Reflect", "Copying a property to its attribute, so that CSS and HTML can see it."],
    ["observedAttributes", "The list of attributes you want to be told about."],
    ["CustomEvent", "An event you create yourself. It can carry data in `detail`."],
    ["bubbles", "The event travels up through the parents."],
    ["composed", "The event may cross the border of a shadow DOM."],
    ["Form-associated", "The element takes part in forms, like an `input`."],
    ["ElementInternals", "An object that gives your element form values, validation and a role."]
  ],
  like: [
    "A new employee in an office",
    "On the first day the employee gets a desk (connected). When they leave, they return the keys (disconnected). Short notes arrive by post and are always text (attributes). Larger things are handed over in person (properties). When a job is done, they call it out so that everyone can hear it (events).",
    [
      ["First day", "`connectedCallback`."],
      ["Returning the keys", "`disconnectedCallback`."],
      ["Notes on paper", "Attributes."],
      ["Handed over in person", "Properties."],
      ["Calling it out", "A custom event."]
    ]
  ],
  flow: [
    "1. The class is registered and existing tags are upgraded",
    "2. `constructor` prepares the private parts",
    "3. `attributeChangedCallback` reports the attributes that are already there",
    "4. `connectedCallback` draws and adds listeners",
    "5. `disconnectedCallback` cleans up when it leaves"
  ],
  who: ["define", "construct", "attributes", "connect", "disconnect"],
  read: "When a tag is already in the HTML, its attributes are reported before it is connected. So both methods must be able to run first.",
  explain: [
    "A custom element is a class that the browser manages. You do not call its methods. The browser calls them when something happens: the element is created, added to the page, removed, or one of its observed attributes changes. Your work is to do the right thing in each moment. Set up in `connectedCallback`, and undo it in `disconnectedCallback`. An element can be moved, so both may run several times.",
    "Attributes and properties are two doors to the same element. An attribute is text in the HTML. A property is a value in JavaScript and can be a number, a list or an object. Built-in elements connect them, and yours should as well. A simple pattern is to keep simple values in the attribute and let the property read and write it: `get max() { return Number(this.getAttribute('max') ?? 5); }`. Large data should be a property only.",
    "Data goes in through attributes and properties, and news comes out through events. Send a `CustomEvent` with `bubbles: true`, and `composed: true` if it starts inside shadow DOM. Finally, forms. An `input` hidden in shadow DOM is invisible to the surrounding form. With `static formAssociated = true` and `attachInternals()`, your element can set its own form value, show validation messages and react when the form is reset."
  ],
  steps: [
    ["Keep the constructor small", "Call `super()`, create the shadow root and private fields. Do not read attributes or add children.", "The element may have been created with `createElement`, so there is nothing to read yet."],
    ["Set up when connected", "Draw, add listeners on outside things, and start timers.", "Now the element is in a page and knows its surroundings."],
    ["Clean up when disconnected", "Remove listeners from `window` and `document`, and stop timers.", "Otherwise the removed element stays in memory and keeps working."],
    ["Connect attributes and properties", "List `observedAttributes`, and write getters and setters.", "HTML users and JavaScript users both get what they expect."],
    ["Announce changes by the user", "Dispatch `change` or a custom event. Do not send one when the code changes the value.", "Built-in inputs do the same, and it prevents endless loops."],
    ["Join the form", "`static formAssociated = true`, then `internals.setFormValue(...)` and `setValidity(...)`.", "The value is sent, `required` works, and `form.reset()` is respected."]
  ],
  detail: {
    gives: "An element that other developers can use like a normal HTML tag.",
    not: "It does not render by itself. You update the content, or use a small library such as Lit."
  },
  tables: [
    {
      at: 2,
      title: "What to do, and when",
      head: ["Method", "Runs when", "Good for", "Avoid"],
      rows: [
        ["`constructor`", "The element is created", "Shadow root, private fields", "Reading attributes, adding children"],
        ["`connectedCallback`", "It is added or moved", "Drawing, listeners, timers", "Assuming it runs only once"],
        ["`attributeChangedCallback`", "An observed attribute changes", "Updating one part", "Setting the same attribute again without a check"],
        ["`disconnectedCallback`", "It is removed or moved", "Cleaning up", "Destroying things you need after a move"]
      ],
      note: "There is also a newer `connectedMoveCallback`, for moves that keep the element's state. Check its support."
    },
    {
      at: 4,
      title: "Attribute or property?",
      head: ["", "Attribute", "Property"],
      rows: [
        ["Type", "Always text", "Anything"],
        ["Written in HTML", "Yes", "No"],
        ["Visible to CSS", "Yes: `[disabled]`", "No"],
        ["Good for", "Size, state, labels", "Lists, objects, functions"],
        ["True and false", "Present or missing", "`true` or `false`"]
      ],
      note: "`disabled='false'` still means disabled, because the attribute is present."
    }
  ],
  more: {
    4: {
      how: "How the two doors lead to one value, shown without a browser:",
      lang: "js",
      code: "class FakeElement {\n  #attrs = {};\n  getAttribute(n) { return n in this.#attrs ? this.#attrs[n] : null; }\n  setAttribute(n, v) { this.#attrs[n] = String(v); }\n  get max() { return Number(this.getAttribute('max') ?? 5); }\n  set max(v) { this.setAttribute('max', v); }\n}\nconst el = new FakeElement();\nconsole.log(el.max);\nel.setAttribute('max', '10');\nconsole.log(el.max + 1);\nel.max = 3;\nconsole.log(typeof el.getAttribute('max'), el.getAttribute('max'));",
      out: "5\n11\nstring 3",
      see: "There is only one stored value. The property changes it into a number when you read it."
    }
  },
  staff: [
    "Once you're comfortable with the lifecycle, handle the late upgrade: someone may set `el.items = [...]` before your class is loaded. Read such a value in `connectedCallback`, delete it, and set it again through your setter.",
    "Treat attributes, properties, events, slots and CSS hooks as one public contract, and document them, for example in a custom elements manifest.",
    "Do only as much as needed: collect several attribute changes and draw once in a microtask.",
    "Test the element in a real browser. Simulated browsers often lack form features."
  ],
  deeper: {
    titles: ["Values set before the upgrade", "A documented contract", "Drawing once", "Testing in real browsers"],
    next: ["custom-element", "event-emitter", "component-api-design"]
  },
  practice: {
    title: "Build a rating element",
    after: 6,
    points: [
      ["In", "`value` and `max` as attributes and number properties."],
      ["Out", "A `change` event when the user picks a star."],
      ["Form", "It sends its value, supports `required` and resets."]
    ]
  },
  senior: {
    layers: {
      title: "Common bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Listeners run twice after a move", "They were added again without clean-up", "Remove them in `disconnectedCallback`"],
        ["The page never receives the event", "`composed` is missing", "`{ bubbles: true, composed: true }`"],
        ["The value is missing in `FormData`", "The input is hidden in shadow DOM", "`formAssociated` and `setFormValue`, and give the element a `name`"],
        ["Endless loop", "A setter and the attribute callback call each other", "Return when the value is the same"],
        ["'Failed to construct CustomElement'", "Children or attributes added in the constructor", "Move this to `connectedCallback`"]
      ],
      note: "Use an AbortController: one `abort()` in `disconnectedCallback` removes all listeners."
    },
    groups: [["Form callbacks", [
      ["`formResetCallback`", "The form was reset. Go back to the default value."],
      ["`formDisabledCallback`", "A surrounding `fieldset` was disabled."],
      ["`formStateRestoreCallback`", "The browser restores a value after going back."]
    ]]],
    measure: ["Detached elements in a memory snapshot after removing it 50 times.", "Result of `new FormData(form)`."],
    code: {
      lang: "js",
      src: "const isOn = (attrs, name) => name in attrs;\nconsole.log(isOn({ disabled: '' }, 'disabled'), isOn({ disabled: 'false' }, 'disabled'), isOn({}, 'disabled'));",
      see: "`true true false`. For true/false attributes only their presence counts. Use `toggleAttribute` to change them."
    },
    add: "A strong answer names the callbacks with their reasons, keeps one source for attribute and property, sends composed events only for user actions, and uses ElementInternals for forms."
  },
  sources: [
    ["MDN: Using custom elements", "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements"],
    ["MDN: ElementInternals", "https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals"],
    ["web.dev: More capable form controls", "https://web.dev/articles/more-capable-form-controls"]
  ],
  code: `class StarRating extends HTMLElement {
  static formAssociated = true;                       // takes part in forms
  static observedAttributes = ['value', 'max', 'required'];

  #internals = this.attachInternals();
  #cleanup;

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true });
  }

  // One source: the attribute. The property converts it to a number.
  get value() { return Number(this.getAttribute('value') ?? 0); }
  set value(v) { this.setAttribute('value', v); }
  get max() { return Number(this.getAttribute('max') ?? 5); }
  set max(v) { this.setAttribute('max', v); }

  connectedCallback() {
    this.#cleanup = new AbortController();            // one switch for all listeners
    this.shadowRoot.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      this.value = Number(button.dataset.n);
      this.dispatchEvent(new Event('change', { bubbles: true }));  // only for user actions
    }, { signal: this.#cleanup.signal });
    this.#update();
  }

  disconnectedCallback() { this.#cleanup.abort(); }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && this.isConnected) this.#update();
  }

  formResetCallback() { this.removeAttribute('value'); }

  #update() {
    const focused = this.shadowRoot.activeElement?.dataset.n;
    this.shadowRoot.replaceChildren(...Array.from({ length: this.max }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.n = i + 1;
      b.textContent = i < this.value ? '★' : '☆';
      b.setAttribute('aria-label', (i + 1) + ' of ' + this.max + ' stars');
      b.setAttribute('aria-pressed', String(i + 1 === this.value));
      return b;
    }));
    if (focused) this.shadowRoot.querySelector('[data-n="' + focused + '"]')?.focus();

    this.#internals.setFormValue(this.value ? String(this.value) : null);
    const missing = this.hasAttribute('required') && !this.value;
    this.#internals.setValidity(missing ? { valueMissing: true } : {}, missing ? 'Choose a rating.' : '',
      this.shadowRoot.querySelector('button') ?? undefined);
  }
}
if (!customElements.get('star-rating')) customElements.define('star-rating', StarRating);`,
  walk: [
    "`formAssociated` and `attachInternals` make the element part of a form.",
    "The attribute is the only stored value. The getters turn it into a number.",
    "Listeners share one AbortController, so `disconnectedCallback` needs one line and a move is safe.",
    "The `change` event is sent only when the user clicks, as a built-in input does.",
    "`#update` draws the stars, keeps the focus on the same star, and tells the form the new value and whether it is valid."
  ],
  blocks: {
    main: ["js", "A star rating that works in a form"],
    intro: "Using it looks like any other form field:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "In a form",
        src: "<form id=\"review\">\n  <star-rating name=\"stars\" required></star-rating>\n  <button>Send</button>\n</form>\n<script type=\"module\">\n  review.addEventListener('submit', (e) => {\n    e.preventDefault();\n    console.log(new FormData(review).get('stars'));   // for example \"4\"\n  });\n  review.querySelector('star-rating').addEventListener('change', (e) => console.log(e.target.value)); // 4\n</script>",
        notes: ["Without a choice, the browser stops the submit and shows 'Choose a rating.'", "`FormData` contains text, and the property gives a number."]
      },
      {
        lang: "js",
        title: "A value that was set before the class was loaded",
        src: "// Call in connectedCallback for each property you support\nfunction upgradeProperty(el, name) {\n  if (Object.hasOwn(el, name)) {\n    const value = el[name];\n    delete el[name];     // remove the plain value that hides the setter\n    el[name] = value;    // now it goes through the setter\n  }\n}\nclass Demo { set items(v) { console.log('setter got', v.length, 'items'); } }\nconst early = {};\nearly.items = [1, 2, 3];                       // set too early, no setter yet\nObject.setPrototypeOf(early, Demo.prototype);  // the upgrade\nupgradeProperty(early, 'items');",
        out: "setter got 3 items",
        notes: ["Frameworks often set properties before a lazy-loaded element is defined."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "shadow", label: "Where does the event start? (0 = on the element, 1 = inside shadow DOM)", min: 0, max: 1, value: 1 },
      { id: "bubbles", label: "bubbles (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "composed", label: "composed (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const element = !v.shadow || (v.bubbles && v.composed) || v.composed;
      const parent = v.bubbles && (!v.shadow || v.composed);
      return `A listener on the element: <b style='color:${element ? "#4ade80" : "#f87171"}'>${element ? "called" : "not called"}</b><br>A listener on its parent: <b style='color:${parent ? "#4ade80" : "#f87171"}'>${parent ? "called" : "not called"}</b>`;
    }
  },
  exercises: [
    ["True or false?", "`<my-toggle checked='false'>`. Is it checked?", "What counts for such attributes?", "Yes. The attribute is present. Remove it to switch it off."],
    ["Find the leak", "`connectedCallback() { window.addEventListener('resize', () => this.draw()); }`. What happens after the element is removed?", "Who still holds the function?", "`window` does, so the element stays in memory and keeps drawing. Remove the listener in `disconnectedCallback`, for example with a signal."],
    ["Which door?", "How should you pass a label, a list of 500 options, and an open state?", "Text, data or state?", "Label: attribute. List: property. Open state: an attribute with a matching property, so CSS can use `[open]`."]
  ],
  myths: [
    ["`connectedCallback` runs once.", "It runs each time the element is added or moved."],
    ["Attributes and properties are always in sync.", "Only if you connect them. Even `input` separates its `value` attribute and property."],
    ["All events leave the shadow DOM.", "Custom events do so only with `composed: true`."],
    ["An input in shadow DOM belongs to the outer form.", "It does not. Use `formAssociated`."],
    ["You can read children in the constructor.", "They may not exist yet. Use `connectedCallback` or a `slotchange` event."]
  ],
  mistakes: [
    "Reading attributes in the constructor.",
    "Forgetting to clean up listeners on `window`.",
    "Sending a `change` event when code sets the value.",
    "Passing large data as JSON in an attribute."
  ],
  say: "The browser manages a custom element through callbacks. The constructor only prepares the shadow root. connectedCallback draws and adds listeners, and disconnectedCallback removes them. Because an element can be moved, both can run more than once. attributeChangedCallback reports only the attributes I list. Attributes are text in HTML and visible to CSS, and properties are JavaScript values of any type. For simple values I keep one source, usually the attribute, and the property converts it. Lists and objects are properties only. News goes out as events. I send them for user actions, not when code sets a value, with bubbles, and composed if they start inside shadow DOM. For forms I set static formAssociated and call attachInternals. Then I can set the form value, report validation errors and react to a reset, so the element works with FormData and required like a normal input. I also handle properties that were set before the class was loaded.",
  follow: [
    "Mention forms without being asked. Many people forget them, and they matter in real projects.",
    ["What is `delegatesFocus`?", "Focusing the element, for example by a click on its label, moves the focus to the first focusable part inside."],
    ["What is `:defined` for?", "You can style or hide a tag until its class has loaded: `my-tag:not(:defined)`."],
    ["Can you extend a built-in element?", "`is='…'` allows it, but Safari does not support it. Wrap or use your own element."],
    ["How do you draw less often?", "Set a flag, and draw once in a microtask after several changes. Lit does this for you."]
  ],
  check: [
    ["Where do you remove a listener on `window`?", "In `disconnectedCallback`."],
    ["What does `composed: true` do?", "It lets the event cross the shadow border."]
  ],
  quiz: [
    ["Which attributes are reported in `attributeChangedCallback`?", "Only those in `static observedAttributes`."],
    ["What type does an attribute have?", "Always text."],
    ["Which method gives a custom element its value in a form?", "`internals.setFormValue()`."],
    ["Why not send `change` when code sets the value?", "Built-in inputs don't, and it can cause endless loops."]
  ],
  keys: [
    "Set up when connected, clean up when disconnected.",
    "Attributes are text, properties are values. Keep one source.",
    "Events out, for user actions only.",
    "`formAssociated` and `ElementInternals` for forms."
  ],
  moreKeys: ["`disabled='false'` is still disabled.", "Handle properties set before the upgrade."],
  rule: "Behave like a built-in element, and nobody needs a manual.",
  portal: {
    good: [
      "`constructor` prepares, `connectedCallback` sets up, `disconnectedCallback` cleans up (may repeat), `attributeChangedCallback` reports observed attributes.",
      "Attributes are text and visible to CSS. Properties hold any value. Send events with `bubbles` and `composed`.",
      "For forms: `static formAssociated = true`, `attachInternals()`, `setFormValue()`, `setValidity()`."
    ],
    code: { lang: "js", tags: ["web components", "forms"], src: "static formAssociated = true;\n#internals = this.attachInternals();\nset value(v) { this.setAttribute('value', v); this.#internals.setFormValue(v); }" }
  }
});
