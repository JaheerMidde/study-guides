registerGuide("web-components-production", {
  id: "web-components-production",
  track: "wc",
  order: 4,
  level: "Hard",
  title: "Web Components in production: design systems, Lit, framework interop, SSR and when not to",
  concepts: ["web components", "design systems", "architecture", "server rendering"],
  goal: "You will be able to decide whether Web Components are right for a company, explain how they work with React and other frameworks, plan for server rendering and versions, and say clearly when you would not use them.",
  expects: "This is a judgement question. They want to hear the situation where Web Components pay off, the real costs (server rendering, forms, accessibility, wrappers), and a plan to introduce them step by step.",
  ask: [
    "Would you build a design system with Web Components?",
    "How do they work with React?",
    "What about server-side rendering?",
    "When would you advise against them?"
  ],
  words: [
    ["Design system", "Shared components, styles and rules for many products."],
    ["Framework-agnostic", "Not tied to React, Vue or another framework."],
    ["Lit", "A small library for writing Web Components with templates and automatic updates."],
    ["Interop", "Short for interoperability: how well two technologies work together."],
    ["Wrapper", "A thin component in a framework that passes props and events to a custom element."],
    ["Declarative Shadow DOM", "Shadow DOM written in HTML with `<template shadowrootmode='open'>`, so a server can send it."],
    ["Hydration", "Connecting JavaScript to HTML that came from the server."],
    ["FOUC", "A flash of unstyled content, before the component is ready."],
    ["Custom elements registry", "The browser's global list of tag names. A name can be registered once."],
    ["Custom elements manifest", "A JSON file describing the tags, attributes, events and slots."],
    ["Micro frontend", "One part of a page that a separate team builds and deploys."],
    ["Breaking change", "A change that stops existing code from working."]
  ],
  like: [
    "Power sockets in a shopping centre",
    "The centre has many shops, each with its own furniture. They all use the same wall socket, because a standard makes sense there. Inside one shop, nobody would connect the shelves with wall sockets. They simply use screws.",
    [
      ["Many shops", "Teams with different frameworks."],
      ["The standard socket", "Web Components."],
      ["Furniture inside one shop", "Normal React components."],
      ["An adapter", "A wrapper for a framework."]
    ]
  ],
  flow: [
    "1. Ask who needs to share: one framework or several?",
    "2. Start with small leaf components, such as buttons and badges",
    "3. Publish them with types, docs and wrappers",
    "4. Plan the first paint: server HTML or a sensible placeholder",
    "5. Version them and measure how they are used"
  ],
  who: ["who shares", "small parts first", "package", "first paint", "version"],
  read: "The first box is the real decision. If everyone uses one framework, stop there and write normal components.",
  explain: [
    "Web Components are a browser standard, so a `<shop-button>` works in React, Vue, Angular, a CMS page or plain HTML. Their best use is sharing between worlds: a company with several frameworks, pages that live for ten years, or widgets on other people's websites. If your company uses only React, a React library is simpler, better supported by tools, and easier to render on a server.",
    "Writing them by hand is a lot of work, because you update the page yourself. Lit solves this with a few kilobytes: templates, reactive properties and scoped styles. The result is still a normal custom element. For React users, version 19 sets properties and listens to custom events on custom elements. For older versions, offer a thin wrapper. Types and editor help come from a custom elements manifest.",
    "The hard part is the first paint. A custom element without its JavaScript is an empty, unknown tag. With Declarative Shadow DOM, a server can send the finished inside as HTML, and the script connects to it later. Lit offers this, but the setup for each framework takes work, and some tools mark it as experimental. Often a simpler way is enough: put the important content in the light DOM, so text and links are visible immediately, and let the component add the extras. Also remember that tag names are global. Two versions of the library on one page want the same name, and only the first one wins."
  ],
  steps: [
    ["Check the reason", "Count the frameworks and the kinds of pages that need the same component.", "Sharing is the benefit. Without it you only pay the cost."],
    ["Start with leaf components", "Button, badge, icon, card. Leave the data table for later.", "Small parts show problems with styles, forms and tools early."],
    ["Use a small library", "Write them with Lit, with tokens as custom properties.", "You avoid writing your own update system."],
    ["Make them pleasant to use", "Publish types, a manifest, React wrappers if needed, and live examples.", "Teams compare them with the components of their own framework."],
    ["Plan the first paint", "Content in the light DOM, Declarative Shadow DOM where needed, and styles for `:not(:defined)`.", "Users see text and no jumping layout, even before JavaScript arrives."],
    ["Plan versions", "Use semantic versions, protect registration, and agree on one version for each page.", "Names are global, so two versions can conflict."]
  ],
  detail: {
    gives: "One implementation of important components for many technologies, with a long life.",
    not: "It is not a replacement for an application framework. You still need routing, data and state, and it will not make a React-only company faster."
  },
  tables: [
    {
      at: 1,
      title: "Good fit or not?",
      head: ["Situation", "Web Components?", "Reason"],
      rows: [
        ["Design system for React, Angular and a CMS", "Yes", "One implementation for all"],
        ["Widget on customers' websites", "Yes", "Styles are isolated, no framework needed"],
        ["Shared header for micro frontends", "Often", "Independent of each team's version"],
        ["One React or Next.js app", "No", "Framework components are simpler and render on the server"],
        ["Content that must work without JavaScript", "With care", "Use the light DOM or Declarative Shadow DOM"]
      ],
      note: "Say 'it depends on who shares it', and then use this table."
    },
    {
      at: 5,
      title: "Ways to handle the first paint",
      head: ["Way", "Visible before JavaScript?", "Effort"],
      rows: [
        ["Empty tag, drawn by the script", "Nothing", "Low, but poor for users"],
        ["Light DOM content, enhanced later", "Yes, the content", "Low"],
        ["Placeholder with a fixed size", "A box, without jumping", "Low"],
        ["Declarative Shadow DOM from the server", "Yes, everything", "Higher"]
      ],
      note: "The second row is the best start for most components."
    }
  ],
  more: {
    6: {
      how: "Why two versions on one page are a problem. The registry accepts a name only once:",
      lang: "js",
      code: "const registry = new Map();\nfunction define(name, version) {\n  if (registry.has(name)) { return 'kept ' + registry.get(name) + ', ignored ' + version; }\n  registry.set(name, version);\n  return 'registered ' + version;\n}\nconsole.log(define('shop-button', '2.1'));\nconsole.log(define('shop-button', '3.0'));",
      out: "registered 2.1\nkept 2.1, ignored 3.0",
      see: "The team that expects version 3 silently gets version 2. In the real registry, the second call even throws an error if you don't check first."
    }
  },
  staff: [
    "Once you're comfortable with the technology, look at the organisation: who maintains the library, who answers questions, and who pays for it? Most design systems fail here.",
    "Offer a way out: make headless logic and design tokens available too, so teams with special needs do not copy everything.",
    "Follow scoped custom element registries, which allow different definitions for the same name in different shadow trees. Check support before planning with them.",
    "Set a size budget for each component and load rare ones only when their tag appears on the page."
  ],
  deeper: {
    titles: ["Ownership and funding", "A way out for special cases", "Scoped registries", "Budgets and lazy loading"],
    next: ["custom-element-lifecycle", "shadow-dom-slots-a11y", "component-api-design"]
  },
  practice: {
    title: "Advise three companies",
    after: 1,
    points: [
      ["A bank with Angular, React and old server pages", "Web Components for shared basics, with wrappers."],
      ["A start-up with one Next.js app", "No. A normal React component library."],
      ["A chat widget for customers' websites", "Yes. Shadow DOM protects it from unknown styles."]
    ]
  },
  senior: {
    layers: {
      title: "What hurts in production",
      head: ["Problem", "Why", "What to do"],
      rows: [
        ["Empty boxes on slow phones", "Content appears only with JavaScript", "Light DOM content, or Declarative Shadow DOM"],
        ["Hydration warnings in React", "The element changes its own attributes before React connects", "Change them after connecting, or keep state out of observed HTML"],
        ["'Name has already been used'", "Two copies of the library", "Check before defining, and share one version"],
        ["Labels do not work", "Ids do not cross the shadow border", "Slot the native input, or a form-associated host"],
        ["Teams build their own buttons again", "Missing types or docs, or slow releases", "Treat it as a product with support"]
      ],
      note: "The last row is the most common reason why a design system fails."
    },
    groups: [["Lit in four sentences", [
      ["Templates", "`html` template strings. Only the changed parts are updated."],
      ["Reactive properties", "Changing one schedules one update, however many change."],
      ["Styles", "`static styles` are shared between all instances."],
      ["Result", "A normal custom element. Users do not need to know about Lit."]
    ]]],
    measure: ["How many products use each component, and in which version.", "Time until the component is visible on a slow phone.", "Size of each component."],
    code: {
      lang: "js",
      src: "const advise = ({ frameworks, thirdParty }) => (thirdParty || frameworks > 1 ? 'web components' : 'framework components');\nconsole.log(advise({ frameworks: 3 }), '|', advise({ frameworks: 1 }), '|', advise({ frameworks: 1, thirdParty: true }));",
      see: "`web components | framework components | web components`. The number of technologies decides, not fashion."
    },
    add: "A strong answer gives a clear recommendation for a concrete company, names the first paint and global names as risks, describes wrappers and types, starts small, and says when not to use them."
  },
  sources: [
    ["Lit: What is Lit?", "https://lit.dev/docs/"],
    ["Custom Elements Everywhere", "https://custom-elements-everywhere.com/"],
    ["web.dev: Declarative Shadow DOM", "https://web.dev/articles/declarative-shadow-dom"]
  ],
  code: `// shop-button.ts: written once with Lit
import { LitElement, html, css } from 'lit';
import { property } from 'lit/decorators.js';

export class ShopButton extends LitElement {
  static styles = css\`
    :host { display: inline-block; }
    :host([hidden]) { display: none; }
    button {
      font: inherit;
      padding: var(--space-2, 0.5rem) var(--space-4, 1rem);
      background: var(--color-action, #2563eb);      /* tokens pass the shadow border */
      color: var(--color-on-action, white);
      border: 0;
      border-radius: var(--radius, 8px);
    }
    :host([variant='quiet']) button { background: transparent; color: inherit; }
    button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
  \`;

  @property({ reflect: true }) accessor variant: 'solid' | 'quiet' = 'solid';
  @property({ type: Boolean }) accessor busy = false;

  render() {
    return html\`
      <button part="button" ?disabled=\${this.busy} aria-busy=\${this.busy}>
        <slot></slot>                                 <!-- the text stays in the page -->
      </button>\`;
  }
}

// Names are global: never define twice
if (!customElements.get('shop-button')) customElements.define('shop-button', ShopButton);

// TypeScript and editors know the tag
declare global { interface HTMLElementTagNameMap { 'shop-button': ShopButton } }

/* Plain HTML or a CMS:  <shop-button variant="quiet">Cancel</shop-button>
   React 19:             <shop-button busy={saving} onClick={save}>Save</shop-button>
   Before the script:    shop-button:not(:defined) { display: inline-block; min-height: 2.5rem; } */`,
  walk: [
    "Lit provides the template and updates. The class is still a normal `HTMLElement`.",
    "Colours and spaces are tokens with defaults, so each brand can set its own values on the page.",
    "`reflect: true` writes `variant` to the attribute, so `:host([variant='quiet'])` works.",
    "The button text is slotted, so it is in the HTML and visible before the script arrives.",
    "The check before `define` prevents an error when the library is loaded twice. It does not solve the version conflict."
  ],
  blocks: {
    main: ["ts", "A design-system button with Lit"],
    intro: "Server HTML and older React versions:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "Declarative Shadow DOM: the server sends the inside",
        src: "<shop-card>\n  <template shadowrootmode=\"open\">\n    <style>:host { display: block; } .box { padding: 1rem; border: 1px solid #ccc; }</style>\n    <div class=\"box\"><slot></slot></div>\n  </template>\n  <h2>Leather boots</h2>      <!-- visible and styled without JavaScript -->\n</shop-card>",
        notes: ["The browser creates the shadow tree while reading the HTML. In the constructor, use `this.shadowRoot` if it already exists."]
      },
      {
        lang: "tsx",
        title: "A wrapper for React 18 and older",
        src: "import { createComponent } from '@lit/react';\nimport * as React from 'react';\nimport { ShopDatePicker as Element } from './shop-date-picker.js';\n\nexport const ShopDatePicker = createComponent({\n  react: React,\n  tagName: 'shop-date-picker',\n  elementClass: Element,\n  events: { onDateChange: 'date-change' },   // custom event -> prop\n});",
        notes: ["Older React versions pass everything as text attributes and do not listen to custom events. The wrapper fixes both."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "frameworks", label: "Frameworks in the company", min: 1, max: 6, value: 3 },
      { id: "ssr", label: "Is server HTML essential? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.frameworks === 1) return "<b>Use your framework's components.</b> There is nobody to share with, so you would only pay the cost.";
      return v.ssr
        ? "<b style='color:#facc15'>Web Components, with a plan.</b> Keep the content in the light DOM, and test Declarative Shadow DOM early."
        : `<b style='color:#4ade80'>Web Components are a good fit.</b> One implementation instead of ${v.frameworks}.`;
    }
  },
  exercises: [
    ["Give advice", "A company has one Next.js app and wants a 'future-proof' design system with Web Components. What do you say?", "Who would they share with?", "I would advise React components with design tokens as custom properties. The tokens are portable, and nothing is lost for server rendering. I'd think again when a second framework appears."],
    ["Version conflict", "Two micro frontends load version 2 and 3 of `<shop-button>`. What happens, and what do you do?", "How many times can a name be registered?", "The first version wins, or the second throws an error. Agree on one shared version, keep changes compatible, and use a new tag name or prefix for a large change."],
    ["Visible earlier", "An article card shows nothing until 200 KB of JavaScript has loaded. What is the simplest improvement?", "Where is the content?", "Put the heading, text and link between the tags as light DOM. They are visible at once, and the component adds the styling and extras."]
  ],
  myths: [
    ["Web Components replace React.", "They are a way to package elements. Apps still need data, routing and state."],
    ["They can't be rendered on a server.", "Declarative Shadow DOM makes it possible, with extra setup."],
    ["They don't work with React.", "React 19 supports properties and custom events. Older versions need wrappers."],
    ["A standard needs no maintenance.", "The browser part is stable. Your components still need versions, docs and support."],
    ["Shadow DOM is required.", "It is optional. Light DOM components are simpler for text and forms."]
  ],
  mistakes: [
    "Choosing them because they sound future-proof.",
    "Starting with the most complex component.",
    "Publishing without types and documentation.",
    "Ignoring the moment before JavaScript has loaded."
  ],
  say: "It depends on who needs to share. If a company has React, Angular and a CMS, or ships a widget to other websites, Web Components are a good fit: one implementation, isolated styles and a long life. If there's one React or Next.js app, I'd use React components, because tools and server rendering are simpler. If we go for it, I'd write them with Lit, use design tokens as custom properties, and start with small parts like buttons and badges. They need types, a manifest and good docs, and wrappers for older React versions. React 19 handles properties and events itself. The hard part is the first paint, because a custom element without its script is empty. So I keep content in the light DOM, and use Declarative Shadow DOM where the inside matters. Names are global, so two versions on one page conflict, and I plan for one shared version. And I'd treat the library as a product with owners, because that's where design systems usually fail.",
  follow: [
    "Give a recommendation for their company, not a general lecture. Ask how many frameworks they have.",
    ["How do you move a React library to Web Components?", "Rarely all at once. Share the tokens first, then move leaf components when another framework needs them."],
    ["How do you test them?", "In real browsers with Playwright or Web Test Runner, plus one small test app for each supported framework."],
    ["How do you theme them?", "Custom properties on the page. They pass into every shadow tree."],
    ["How do you load only what a page needs?", "A small loader looks for undefined tags and imports their files."]
  ],
  check: [
    ["When are Web Components worth it?", "When several technologies must share the same component, or when it runs on other people's pages."],
    ["What does Declarative Shadow DOM solve?", "The server can send the inside of the component as HTML, before any JavaScript."]
  ],
  quiz: [
    ["What does Lit add to custom elements?", "Templates, reactive properties and shared styles."],
    ["What happens if a tag name is defined twice?", "The browser throws an error, so check `customElements.get` first."],
    ["Why might older React versions need a wrapper?", "They pass only text attributes and don't listen to custom events."],
    ["What should you share even if you don't use Web Components?", "Design tokens."]
  ],
  keys: [
    "The number of technologies decides.",
    "Start small, with Lit and tokens.",
    "Plan the moment before JavaScript.",
    "Names are global, so agree on one version."
  ],
  moreKeys: ["React 19 works with them directly.", "A design system is a product with owners."],
  rule: "Use a standard socket between buildings, and simple screws inside one room.",
  portal: {
    good: [
      "Worth it for several frameworks, CMS pages or third-party widgets. For one React app, use React components.",
      "Write them with Lit, tokens as custom properties, types and docs, and wrappers for React 18 and older.",
      "Risks: empty before JavaScript (light DOM content or Declarative Shadow DOM), global names and versions, labels and forms."
    ],
    code: { lang: "js", tags: ["web components", "design systems"], src: "if (!customElements.get('shop-button')) {\n  customElements.define('shop-button', ShopButton);\n}\n/* shop-button:not(:defined) { min-height: 2.5rem } */" }
  }
});
