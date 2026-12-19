registerGuide("custom-element", {
  id: "custom-element",
  track: "wc",
  order: 1,
  level: "Medium",
  title: "What is a web component?",
  concepts: ["browser APIs", "styling", "web components"],
  goal: "You will be able to write a small custom element and say when it is the right tool.",
  expects: "They want the main parts, custom elements, shadow DOM and slots, plus an honest view of the limits.",
  ask: [
    "What makes up a web component?",
    "How does data go in and out?",
    "When would you choose one over a React component?"
  ],
  words: [
    ["Element", "One piece of a page, written as a tag such as `<button>`."],
    ["Attribute", "A text setting on a tag, such as `name=\"Sam\"`."],
    ["Class", "A template for making objects that share behaviour."],
    ["Lifecycle method", "A method the browser calls at set moments, such as when the element is added."],
    ["Slot", "A gap in a component that the user fills with their own content."],
    ["Custom element", "Your own HTML tag backed by a class."],
    ["Shadow DOM", "A private subtree whose styles do not leak out."],
    ["Property", "A value on the JavaScript object of the element. It can be a list or an object, not only text."],
    ["Custom event", "Your own event, such as `rating-change`, that tells the page what happened."],
    ["Custom element registry", "The browser's list of your tag names. `customElements.define` adds one."],
    ["Template", "A piece of HTML that is not shown until you copy it into the page."],
    ["Framework", "A larger tool for building apps, such as React or Vue."]
  ],
  like: [
    "A vending machine",
    "You use it without seeing inside.",
    [
      ["The tag", "is the machine."],
      ["Attributes", "are the buttons you press."],
      ["Events", "are the light that says “ready”."],
      ["Shadow DOM", "is the casing that keeps the works apart from the street."]
    ]
  ],
  flow: [
    "Define a class extending HTMLElement",
    "Register a tag name with a hyphen",
    "Use the tag",
    "Browser calls lifecycle methods"
  ],
  read: "You write the first two boxes once. The last two happen for every tag on the page.",
  explain: [
    "HTML gives you tags such as `button` and `video`. A web component is a tag you make yourself. You write a class that describes what it does, give it a name with a hyphen, and then use it like any other tag. Because this is a browser feature, it works in plain HTML and in any framework.",
    "Three browser features work together. Custom elements connect a tag name to your class. Shadow DOM gives the element a private inside, so page styles do not break it. Slots are gaps where the user puts their own content. You can use each one alone.",
    "Think of `<video>`. You set `src` (an attribute), you hear about `ended` (an event), and you do not care about the buttons inside. Your own element should work the same way: values go in through attributes and properties, news comes out through events, and slots let the user supply content."
  ],
  steps: [
    ["Write the class", "Extend `HTMLElement`.", "Your element gets everything a normal one can do."],
    [
      "Register the name",
      "Call `customElements.define` with a name containing a hyphen.",
      "The hyphen keeps it apart from tags HTML may add later."
    ],
    [
      "Draw when connected",
      "Create the content in `connectedCallback`.",
      "Attributes may not be ready yet in the constructor."
    ],
    [
      "Talk to the page",
      "Read attributes and send events.",
      "Any framework can use that, because it is plain browser behaviour."
    ],
    [
      "Add a private inside if you need it",
      "Call `attachShadow` and put the structure and styles there, with a `<slot>` for the user's content.",
      "The component then looks the same on every page."
    ],
    [
      "Clean up",
      "Remove outside listeners and timers in `disconnectedCallback`.",
      "An element that has left the page should not keep working in the background."
    ]
  ],
  detail: {
    gives: "A tag that works in plain HTML and in any framework.",
    not: "It does not give you state handling or templates. You write those, or add a small library."
  },
  tables: [
    {
      at: 3,
      title: "Lifecycle methods",
      head: ["Method", "Runs when", "Use it to"],
      rows: [
        ["`constructor`", "The element is created", "Set up fields"],
        ["`connectedCallback`", "It joins the page", "Draw and add listeners"],
        ["`attributeChangedCallback`", "An observed attribute changes", "Update what is shown"],
        ["`disconnectedCallback`", "It leaves the page", "Clean up"]
      ],
      note: "Moving an element runs the last one and then `connectedCallback` again, so both must cope with repeats."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "if (!customElements.get('try-hello')) {\n  customElements.define('try-hello', class extends HTMLElement {\n    connectedCallback() { this.textContent = 'Hello, ' + (this.getAttribute('name') ?? 'friend'); }\n  });\n}\nconst tag = document.createElement('try-hello');\ntag.setAttribute('name', 'Sam');\nconsole.log('before:', tag.textContent);\ndocument.body.append(tag);\nconsole.log('after:', tag.textContent);\ntag.remove();",
      out: "before: \nafter: Hello, Sam",
      see: "Nothing is drawn until the element joins the page.",
      trade: "Shadow DOM protects your styles, but it also makes the component harder to restyle from outside."
    }
  },
  staff: [
    "Once you're comfortable with the basics, look at forms. They ignore inputs inside shadow DOM unless the element is form-associated with `ElementInternals`.",
    "ARIA links by id do not cross the shadow boundary, so plan labels carefully.",
    "Server rendering needs declarative shadow DOM, or users may see a flash before scripts load."
  ],
  deeper: {
    titles: ["Forms", "Labels across the border", "Server rendering"],
    next: ["custom-element-lifecycle", "shadow-dom-slots-a11y", "web-components-production"],
    fails: [
      ["It is defined twice", "An error when the page loads", "Check `customElements.get` first"],
      ["An event stays inside", "The page never hears it", "Send it with `bubbles` and `composed`"],
      ["The tag shows before its script", "A flash of unstyled content", "Style `:not(:defined)`"]
    ]
  },
  practice: {
    title: "How teams use them",
    points: [
      [
        "Use them to share",
        "They pay off when several frameworks need the same part. Inside one app, its own components are simpler."
      ],
      ["Offer styling hooks", "Custom properties and `::part()` let others change the look without breaking in."],
      ["Mirror native elements", "Simple values as attributes, rich data as properties, news as events."]
    ]
  },
  senior: {
    measure: [
      "The size of each component’s script.",
      "Keyboard, form and screen reader tests in every framework that uses it."
    ],
    layers: {
      title: "First problems and their fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["'is not a valid custom element name'", "The name has no hyphen", "`user-card`, not `usercard`"],
        ["Error when the element is moved", "`attachShadow` was called twice", "Reuse `this.shadowRoot`"],
        ["Changing an attribute does nothing", "It is not observed", "Add it to `observedAttributes`"],
        ["Everything after the tag disappears inside it", "It was written as `<my-tag />`", "Always write the closing tag"]
      ],
      note: "In JSX `<my-tag />` is fine, because React writes the closing tag for you."
    },
    groups: [["Web component or React component?", [
      ["Several frameworks, or other people's pages", "Web component."],
      ["One React app", "React component."],
      ["Mostly text with a little behaviour", "A custom element without shadow DOM."]
    ]]],
    code: {
      lang: "js",
      src: "const valid = (name) => /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/.test(name);\nconsole.log(['hello-box', 'hellobox', 'Hello-Box'].map(valid).join(' '));",
      see: "`true false false`. A simplified check: lower case, with at least one hyphen."
    },
    add: "They treat the tag as a public contract with versions, documents and a careful plan for breaking changes."
  },
  sources: [
    [
      "MDN: Using custom elements",
      "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements"
    ],
    ["MDN: Web Components", "https://developer.mozilla.org/en-US/docs/Web/API/Web_components"],
    ["web.dev: Custom Elements", "https://web.dev/articles/custom-elements-v1"]
  ],
  code: "class HelloBox extends HTMLElement {\n  connectedCallback() {\n    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });\n    root.textContent = 'Hello, ' + (this.getAttribute('name') ?? 'friend');\n  }\n}\ncustomElements.define('hello-box', HelloBox);",
  walk: [
    "`connectedCallback` runs each time the element is added to a page.",
    "`this.shadowRoot ??` reuses the root, because attaching twice throws an error.",
    "`textContent` keeps the name as plain text, so it cannot inject HTML."
  ],
  blocks: {
    main: ["javascript", "the element"],
    intro: "Define the tag once, then use it like any other.",
    blocks: [
      "main",
      {
        lang: "html",
        title: "use it",
        src: "<hello-box name=\"Sam\"></hello-box>\n<hello-box></hello-box>   <!-- says: Hello, friend -->\n<script src=\"hello-box.js\"></script>",
        notes: [
          "The name must contain a hyphen, so it can never clash with a future HTML tag.",
          "Always write the closing tag. Custom elements cannot close themselves."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "n",
        label: "name attribute",
        text: "Sam"
      }
    ],
    run: v => `<code>&lt;hello-box name="${esc(v.n)}"&gt;</code> shows: <b>Hello, ${esc(v.n)}</b>`
  },
  demos: [],
  exercises: [
    [
      "React to a change",
      "Changing `name` later does not update the text. What is missing?",
      "The browser only reports attributes you ask for.",
      "Add `static observedAttributes = [\"name\"]` and an `attributeChangedCallback` that draws the text again."
    ],
    [
      "Attribute or property?",
      "How should you pass: a) a title, b) a list of 200 products, c) “the user chose one”?",
      "Attributes are always text.",
      "a) attribute, b) property, c) an event sent by the element."
    ]
  ],
  myths: [
    [
      "Shadow DOM protects secrets.",
      "It keeps styles and structure apart. Scripts on the page can still reach an open shadow root."
    ],
    [
      "Web components replace React.",
      "They solve sharing between frameworks. State and templates still need something else."
    ],
    [
      "Nothing outside can change the styling.",
      "Inherited values and custom properties pass through, and `::part()` opens chosen parts."
    ],
    [
      "Every web component needs shadow DOM.",
      "It is optional. Without it, the page's styles apply as usual."
    ],
    [
      "You need a library to write one.",
      "The browser is enough. A small library such as Lit saves work when the content changes often."
    ]
  ],
  mistakes: [
    "A tag name without a hyphen.",
    "Expecting attribute changes to re-render without `observedAttributes`.",
    "Calling `attachShadow` twice when the element is moved."
  ],
  say: "A web component is a custom element, usually with shadow DOM for style isolation and slots for content. It takes attributes and properties and emits events. It suits design systems shared across frameworks.",
  follow: [
    "I would choose them when several teams use different frameworks but need the same button or date picker. Inside one React app I would simply write a React component. The things to plan for are forms, labels and server rendering, because the shadow boundary affects all three. And since other teams depend on the tag, I treat its attributes and events as a public contract with versions.",
    [
      "What is a slot?",
      "A place in the shadow DOM where the page’s own content appears. The content still belongs to the page and takes its styles."
    ],
    [
      "Do you always need shadow DOM?",
      "No. Without it, the page’s styles apply as usual, which is sometimes what you want. You lose the isolation."
    ],
    [
      "How does it work with React?",
      "React 19 can pass properties and listen to custom events directly. Older versions pass attributes only, so people write a small wrapper."
    ]
  ],
  check: [
    ["Is shadow DOM a security boundary?", "No. It isolates styles and structure, not access by scripts."],
    ["How do CSS variables behave?", "They inherit through the shadow boundary, which makes theming possible."]
  ],
  quiz: [
    [
      "You add a listener in `connectedCallback`. What must you also do?",
      "Remove it in `disconnectedCallback`, above all when it is on `window` or `document`."
    ],
    ["Which three features make up web components?", "Custom elements, shadow DOM and slots with templates."],
    [
      "An event sent inside the shadow DOM never reaches the page. Why?",
      "It needs `bubbles: true` and `composed: true` to cross the boundary."
    ]
  ],
  keys: ["The tag name needs a hyphen.", "Attributes in, events out.", "Best for parts shared across frameworks."],
  moreKeys: ["Shadow DOM is optional.", "Always write the closing tag."],
  rule: "Build one when several frameworks must share it. Otherwise use your framework.",
  portal: {
    good: [
      "A web component is your own HTML tag: a custom element, often with shadow DOM (private structure and styles) and slots (the user's content).",
      "Attributes and properties go in, events come out. The name needs a hyphen.",
      "Choose it to share between frameworks. Inside one React app, write a React component."
    ],
    code: { lang: "js", tags: ["web components"], src: "customElements.define('hello-box', class extends HTMLElement {\n  connectedCallback() { this.textContent = 'Hello, ' + (this.getAttribute('name') ?? 'friend'); }\n});" }
  }
});
