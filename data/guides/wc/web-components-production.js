(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('web-components-production', {
    schema: 3,
    id: 'web-components-production',
    track: 'wc',
    order: 4,
    level: 'Hard',
    title: 'Web Components in production: design systems, Lit, framework interop, SSR and when not to',
    concepts: ['web components', 'design systems', 'architecture', 'server rendering'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide whether web components are right for a shared library, and build one that works in React, Vue and plain HTML.',
    ask: ['What does **one** element for several websites really save, and what does it cost?', 'How do a list and an event get from React into the element and back?', 'What do people see **before** the script has arrived?', 'What happens if two versions of the same element are on one page?'],
    plain: 'A company has three websites. One is built with React, one with Vue, and one is plain HTML. All three should have the same button and the same product card. Do you build each of them three times? With web components you build them once, as a real HTML element with a name of its own, for example `<shop-price>`. The browser itself understands it, whatever framework stands around it. This guide shows what you have to watch for when others depend on it every day.',
    start: {
      know: 'You know that a custom element is a class with functions such as `connectedCallback`, and that a shadow root keeps its CSS to itself.',
      need: 'A new point of view: up to now, you were the only user of your element. Now other teams use it, with other frameworks and at other times. So what counts is the **interface**: what goes in, what comes out, and what stays the same.'
    },
    words: [
      ['Web component', 'An HTML element that you have built, with a name of its own.'], ['Custom element', 'The class behind it, registered under this name.'], ['Shadow DOM', 'An inner part of the page with its own CSS.'], ['Light DOM', 'What the user of the element writes between its tags.'], ['Slot', 'A place in the shadow DOM where the light DOM appears.'], ['Attribute', 'A value in the HTML. It is always text.'], ['Property', 'A value on the object in JavaScript. It can be anything.'], ['Upgrade', 'The moment in which an unknown tag becomes your class.'], ['Lit', 'A small library that makes writing web components easier.'], ['Declarative Shadow DOM', 'A shadow root written in the HTML, without JavaScript.'], ['Registry', 'The list of names and classes of a page.']
    ],
    big: [
      { figure: 'doors' },
      { ordered: ['Is it worth it?', 'Three doors: attribute, property, event.', 'Values that come too early.', 'The first picture without a script.', 'Using it in React and Vue.', 'Two versions on one page.'] }
    ],
    lesson: [
      {
        title: 'Is it worth it?',
        body: [
          { word: ['Web component', 'It works wherever HTML works: in React, in Vue, in a page from a server, in an editor for texts.'] },
          { word: ['Custom element', 'Behind it stands a class that you register once with `customElements.define(name, class)`. The name needs a hyphen.'] },
          'That is the gain. But there is a price: you give up things that a framework does for you. Examples are typed props, passing on data with context, and simple rendering on the server.',
          { table: { title: 'When?', head: ['Situation', 'Recommendation'], rows: [
            ['several frameworks, or pages without any', '**web components**, for the small basic parts'],
            ['one framework everywhere', 'components of this framework. They are easier'],
            ['one element for foreign websites, such as a chat box', '**web component**, because of its own CSS'],
            ['a large table with much logic', 'rather not, or only the outer frame']
          ] } },
          'So count first: how many different worlds are there? The gain comes from this number, not from the technique.',
          { think: { q: 'The company has only React, but "maybe Vue comes next year". Web components?', a: 'No. You would pay the price every day for something that may never come. Values such as colours and distances can be shared right away as CSS variables, with every framework.' } }
        ]
      },
      {
        title: 'Three doors',
        body: [
          'An element that others use needs a clear interface. Three doors are enough:',
          { word: ['Attribute', 'For **text**, which one can write directly in the HTML: `<shop-price currency="INR">`. An attribute is always text. The number 5 arrives as `"5"`.'] },
          { word: ['Property', 'For everything else: lists, objects, functions. `element.items = [ … ]`. This is only possible in JavaScript.'] },
          'And the way out is an **event**. The element reports that something has happened, and does not know who is listening:',
          { lines: { title: 'All three', lang: 'js', rows: [
            ["el.getAttribute('currency')", 'In: a text from the HTML.'],
            ['el.items = [{ id: 1, name: \'Pen\' }]', 'In: a list as a property.'],
            ["this.dispatchEvent(new CustomEvent('pick', {", 'Out: something was chosen.'],
            ['  detail: { id: 1 },', 'What was chosen.'],
            ['  bubbles: true,', 'The event rises to the parents.'],
            ['  composed: true', 'And it is allowed to leave the shadow DOM.'],
            ['}));', "The end of `this.dispatchEvent(new CustomEvent('pick',`."]
          ] } },
          { play: { id: 'doors', title: 'Try it: in and out', height: 170, html: "<shop-list heading=\"Products\"></shop-list>\n<p id=\"out\">Nothing chosen yet.</p>\n<script>\n  customElements.define('shop-list', class extends HTMLElement {\n    #items = [];\n    constructor() { super(); this.attachShadow({ mode: 'open' }); }\n    set items(v) { this.#items = v; this.draw(); }\n    get items() { return this.#items; }\n    connectedCallback() { this.draw(); }\n    draw() {\n      const title = document.createElement('b');\n      title.textContent = this.getAttribute('heading') + ' ';\n      const buttons = this.#items.map(item => {\n        const b = document.createElement('button');\n        b.textContent = item.name;\n        b.onclick = () => this.dispatchEvent(new CustomEvent('pick', { detail: item, bubbles: true, composed: true }));\n        return b;\n      });\n      this.shadowRoot.replaceChildren(title, ...buttons);\n    }\n  });\n  const list = document.querySelector('shop-list');\n  list.items = [{ id: 1, name: 'Pen' }, { id: 2, name: 'Bag' }];                 // property\n  document.addEventListener('pick', e => { document.querySelector('#out').textContent = 'Chosen: ' + e.detail.name; });\n</script>", task: 'Set `composed: false`. Does the text at the bottom still change? Why not?' } },
          { think: { q: 'Someone writes a list as an attribute: `<shop-list items="[object Object]">`. What went wrong?', a: 'An attribute is text, so the list was turned into a text, and its content is lost. Lists belong in a property.' } }
        ]
      },
      {
        title: 'What does Lit do for you?',
        body: [
          'By hand you write for each property: a field, a getter, a setter, drawing again, perhaps an attribute. With ten properties this is a hundred lines. Lit takes this off you, and it is worth seeing how:',
          { play: { id: 'lit', title: 'Try it: a tiny Lit', task: 'Set three values in a row. How often is it drawn?', js: "class Reactive {\n  static properties = {};\n  #values = {}; #waiting = false; renders = 0;\n  constructor() {\n    for (const name of Object.keys(this.constructor.properties))\n      Object.defineProperty(this, name, {\n        get: () => this.#values[name],\n        set: v => { if (Object.is(v, this.#values[name])) return; this.#values[name] = v; this.requestUpdate(); },\n      });\n  }\n  requestUpdate() {\n    if (this.#waiting) return;                     // already on the list\n    this.#waiting = true;\n    queueMicrotask(() => { this.#waiting = false; this.renders++; console.log('drawn:', this.render()); });\n  }\n}\nclass Price extends Reactive {\n  static properties = { amount: {}, currency: {} };\n  render() { return `${this.currency} ${this.amount}`; }\n}\nconst p = new Price();\np.amount = 900; p.currency = '₹'; p.amount = 950;\nsetTimeout(() => { p.amount = 950; setTimeout(() => console.log('renders:', p.renders)); });" } },
          'Two ideas are in it that you know from React. Several changes are **collected** and drawn once. And if the value has not changed, nothing is drawn.',
          { word: ['Lit', 'A small library, about 6 kB. You declare properties and write `render()` with a template `html\\`…\\``. It then only changes the places in the page whose value is new.'] },
          { lines: { title: 'The same in real Lit', lang: 'js', rows: [
            ['class ShopPrice extends LitElement {', 'Based on the class of Lit, which itself extends `HTMLElement`.'],
            ['  static properties = { amount: { type: Number }, busy: { type: Boolean, reflect: true } };', '`type`: how a text from the attribute becomes a value. `reflect`: also write it back as an attribute, for CSS such as `[busy]`.'],
            ['  static styles = css`:host { display: block }`;', 'One style sheet for all elements of this kind, shared.'],
            ['  render() { return html`<b>${this.amount}</b><button @click=${this.pick}>+</button>`; }', '`@click` registers a listener. Only `${…}` that have changed are touched.'],
            ['}', 'The end.']
          ] } },
          'After a change the page is **not** ready at once. Anyone who wants to measure or test afterwards waits: `await el.updateComplete`.',
          { think: { q: 'Changing a list with `el.items.push(x)`: does Lit draw again?', a: 'No. It is the same list, as in React. Write `el.items = [...el.items, x]`.' } }
        ]
      },
      {
        title: 'Values that come too early',
        body: [
          { word: ['Upgrade', 'The browser meets `<shop-list>` in the HTML, but your script has not loaded yet. That is no error. The tag is an unknown, empty element. As soon as `define` runs, it becomes your class.'] },
          'Now the trap. In between, other code sets `list.items = […]`. There is no setter yet. So the browser stores a perfectly ordinary property on the object. Later the class arrives with its setter, but the ordinary property lies **in front of** it. The setter is never called, and the list stays empty.',
          { stepper: 'early' },
          'The solution: when connecting, look whether something was set too early. If so, remove it and set it once more. This time the setter catches it.',
          { lines: { title: 'Rescuing early values', lang: 'js', rows: [
            ['connectedCallback() {', 'Runs when the element is in the page and the class is there.'],
            ["  if (Object.hasOwn(this, 'items')) {", 'Is there an ordinary property in front of the setter?'],
            ['    const early = this.items;', 'Remember it,'],
            ['    delete this.items;', 'take it away,'],
            ['    this.items = early;', 'and set it again. Now the setter runs.'],
            ['  }', "The end of `if (Object.hasOwn(this, 'items'))`."],
            ['}', 'The end of `connectedCallback()`.']
          ] } },
          { play: { id: 'early', title: 'Try it: hidden setter', js: "class Shape { set items(v) { this.stored = v; } get items() { return this.stored; } }\n\n// before the class arrives: an ordinary object with an ordinary property\nconst el = {};\nel.items = ['Pen', 'Bag'];\nObject.setPrototypeOf(el, Shape.prototype);        // this is what the upgrade does\n\nconsole.log('stored:', el.stored);                 // the setter has never run\nconst early = el.items; delete el.items; el.items = early;\nconsole.log('stored:', el.stored);", task: 'What does `el.items` show before the rescue? Why do you overlook the fault so easily?' } },
          { word: ['Lit', 'This small library does it for you. It also draws again by itself when a property changes. For a real library of components it is worth its few kilobytes.'] },
          { think: { q: 'Could one simply load the script first, so that this never happens?', a: 'Then the page waits for it, and on a slow line people see nothing for longer. An element that copes with both is the better answer.' } }
        ]
      },
      {
        title: 'The first picture without a script',
        body: [
          'If your element draws everything itself, people see an empty place until the script has arrived. Search engines may see nothing, too.',
          { word: ['Light DOM', 'The simplest way: put the **real content** between the tags. It is ordinary HTML and can be read at once.'] },
          { word: ['Shadow DOM', 'Your element then adds the frame and the behaviour around it.'] },
          { word: ['Slot', 'And with `<slot>` the shadow DOM says where the content should appear.'] },
          { code: { label: 'page.html', lang: 'html', src: "<shop-price amount=\"900\">\n  <!-- readable without a script -->\n  <span>\u20b9900</span>\n</shop-price>" } },
          { word: ['Declarative Shadow DOM', 'If the frame has to be right from the start as well, the server writes it into the HTML: `<template shadowrootmode="open">`. The browser makes a shadow root from it while it is reading the page.'] },
          { lines: { title: 'In the class', lang: 'js', rows: [
            ['constructor() {', 'Runs first, for each element.'],
            ['  super();', 'Obligatory: first the constructor of `HTMLElement`.'],
            ["  this.root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });", 'If the server has already sent one, use it. Otherwise make one.'],
            ['}', 'The end of `constructor()`.']
          ] } },
          { play: { id: 'first', title: 'Try it: the script comes late', height: 150, html: "<style>shop-price:not(:defined) { opacity: 0.6; }</style>\n<p>With content: <shop-price><span>\u20b9900</span></shop-price></p>\n<p>Empty: <shop-price></shop-price></p>\n<script>\n  setTimeout(() => customElements.define('shop-price', class extends HTMLElement {\n    connectedCallback() {\n      const root = this.attachShadow({ mode: 'open' });\n      const slot = document.createElement('slot'); slot.textContent = '(no price)';\n      root.append('Price: ', slot);\n    }\n  }), 2000);\n</script>", task: 'Press Run and watch the first two seconds. Which line could one already read?' } },
          { think: { q: 'What does `:not(:defined)` select?', a: 'Elements whose class has not yet been registered. So you can reserve space for them, and the page does not jump when they become ready.' } }
        ]
      },
      {
        title: 'How large may it be, and where does it come from?',
        body: [
          'A single element is small. But a design system with forty elements can easily have 150 kB. How do you deliver it so that a page only loads what it uses?',
          { table: { title: 'Three ways', head: ['Way', 'Good', 'Price'], rows: [
            ['one file with everything', 'simple, one line', 'each page loads all forty'],
            ['one file per element, imported by hand', 'only what is needed', 'one forgets one, and an empty tag stays'],
            ['load by itself: look which tags occur', 'nobody has to think of it', 'arrives later, so prepare the space']
          ] } },
          { play: { id: 'auto', title: 'Try it: load what occurs', task: 'Add `<shop-chart>` to the page. Which file comes in addition?', js: "const files = { 'shop-list': 12, 'shop-price': 3, 'shop-chart': 80, 'shop-dialog': 9 };\nconst page = '<shop-list></shop-list><p>…</p><shop-price amount=\"900\"></shop-price><shop-price amount=\"20\"></shop-price><x-foreign></x-foreign>';\nconst tags = new Set(page.match(/<([a-z]+-[a-z-]+)/g).map(t => t.slice(1)));\nlet sum = 0;\nfor (const tag of tags) {\n  if (tag in files) { sum += files[tag]; console.log('import', `/ui/${tag}.js`, files[tag], 'kB'); }\n  else console.log('not ours:', tag);\n}\nconsole.log('loaded', sum, 'kB instead of', Object.values(files).reduce((a, b) => a + b), 'kB');" } },
          "On a real page this is done with `document.querySelectorAll(':not(:defined)')` and a `MutationObserver` for what is added later.",
          'Share common things: Lit itself should be on the page only **once**, as a file of its own, and not packed into each element. Otherwise forty elements bring along forty copies.',
          'And think of the space: until the script is there, `shop-chart:not(:defined) { display: block; min-height: 300px; }` keeps the place free, so that nothing jumps.',
          { think: { q: 'Why do web components often load later than a framework page built on the server?', a: 'The browser must first load and run the script of the element. Anyone who wants the first picture quickly uses readable content between the tags or declarative shadow DOM.' } }
        ]
      },
      {
        title: 'Using it in React and Vue',
        body: [
          'A framework has to know: does it set an attribute or a property? React 19 looks at the element. If the element has a property with this name, React sets the property, otherwise an attribute. Vue does the same.',
          { lines: { title: 'In React 19', lang: 'jsx', rows: [
            ['<shop-list', 'An ordinary tag in JSX. React knows by the hyphen that it is a custom element.'],
            ['  heading="Products"', 'Text, becomes an attribute here.'],
            ['  items={items}', 'The element has a setter, so it is set as a property.'],
            ['  onpick={e => open(e.detail.id)}', '`on` plus the exact name of the event.'],
            ['/>', 'No children here. What stands between the tags would go into the slot.']
          ] } },
          'For the user this should feel like an ordinary component. So deliver **types** with it: which attributes, which properties, which events. Otherwise everybody has to guess.',
          'Who is in charge of a value must also be clear. If React sets `items`, the element must not change this list by itself. It reports what the person wants, and React hands in the new list.',
          { think: { q: 'A label stands outside in the page, the input field in the shadow DOM. Does `<label for="…">` find it?', a: 'No. Ids do not work across the wall of the shadow DOM. So put both on the same side: both inside, or leave the input in the light DOM.' } }
        ]
      },
      {
        title: 'Two versions on one page',
        body: [
          { word: ['Registry', 'Names belong to the **whole page**. Each name can be registered only once. A second `define` with the same name throws an error.'] },
          'Now two parts of the page bring along the same library, one in version 1.4, the other in 2.0. What happens? The one that **loads first** wins. And that can be a different one each time, depending on the network.',
          { demo: 0 },
          'Often you see `if (!customElements.get(name)) define(…)`. This removes the error message, but not the problem: the wrong version is now used silently. Better:',
          { ordered: ['**One** place loads the elements for the whole page.', 'When registering, compare the versions, and report a difference.', 'Change the interface only by adding. Anyone who has to break something takes a new name, such as `shop-list-2`.'] },
          { demo: 1 },
          { think: { q: 'What does such a library need besides good code?', a: 'People. Someone has to answer questions, write down changes and help other teams with updates. Without that, each team soon builds its own button again.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Themes across the wall', body: [
        'CSS from outside does not get into the shadow DOM, but **CSS variables** do. So use them for colours and distances. For a single part inside there is `part="title"`, which one can style from outside with `::part(title)`. Offer few of these, because each is a promise.'
      ] },
      { title: 'With or without shadow DOM?', body: [
        'With it on foreign pages, because their CSS cannot spoil anything. On your own pages it can also be left out: then forms, labels and global styles work as usual, but nothing is protected.'
      ] },
      { title: 'Several registries', body: [
        'Scoped registries let a shadow root have its own list of names. Then two versions could live next to each other. All large browsers have been able to do this only since autumn 2026, so do not build on it yet.'
      ] },
      { title: 'How to test it', body: [
        'In a real browser, because shadow DOM and upgrade are the browser\'s own work. Test the three doors: set an attribute, set a property (also before `define`), and listen for the event. And one small page for each framework that you promise.'
      ] }
    ],
    walk: [
      'An element with all three doors, which copes with early values and with a shadow root from the server:',
      { code: { label: 'shop-list.js', lang: 'js', src: "export class ShopList extends HTMLElement {\n  static version = '2.0.0';\n  static observedAttributes = ['heading'];\n  #items = [];\n\n  constructor() {\n    super();\n    this.root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });   // perhaps from the server\n  }\n\n  get items() { return this.#items; }\n  set items(value) { this.#items = value ?? []; this.draw(); }\n\n  connectedCallback() {\n    if (Object.hasOwn(this, 'items')) {        // set before the script arrived\n      const early = this.items;\n      delete this.items;\n      this.items = early;\n    }\n    this.draw();\n  }\n  attributeChangedCallback() { this.draw(); }\n\n  draw() {\n    if (!this.isConnected) return;\n    if (!this.#items.length) return this.root.replaceChildren(document.createElement('slot'));   // the content of the page\n    const title = document.createElement('h3');\n    title.textContent = this.getAttribute('heading') ?? '';\n    title.part = 'title';\n    this.root.replaceChildren(title, ...this.#items.map(item => this.button(item)));\n  }\n\n  button(item) {\n    const b = document.createElement('button');\n    b.textContent = item.name;\n    b.addEventListener('click', () => this.dispatchEvent(\n      new CustomEvent('pick', { detail: { id: item.id }, bubbles: true, composed: true })));\n    return b;\n  }\n}" } },
      { code: { label: 'define.js', lang: 'js', src: "// Registers once. A second, different version is reported instead of silently ignored.\nexport function define(name, Class, report = console.warn) {\n  const there = customElements.get(name);\n  if (!there) { customElements.define(name, Class); return true; }\n  if (there.version !== Class.version) report(`<${name}>: ${there.version} is already here, ${Class.version} is not used`);\n  return false;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['this.shadowRoot ?? …', 'Works with and without HTML from the server.'],
        ["document.createElement('slot')", 'No list yet: show what stands between the tags.'],
        ["title.part = 'title'", 'The one part that may be styled from outside.'],
        ['detail: { id: item.id }', 'Only what others need. More would be a promise.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Web components although there is only one framework.', right: 'Components of this framework. The gain comes from the number of worlds.' },
      { wrong: 'A list as an attribute.', right: 'Text as an attribute, everything else as a property.' },
      { wrong: 'Forgetting values that were set before the script.', right: 'Look for them in `connectedCallback` and set them again.' },
      { wrong: 'An empty tag that waits for the script.', right: 'Real content between the tags.' },
      { wrong: 'Only `if (!customElements.get(name))`.', right: 'Compare the versions and report a difference.' },
      { wrong: 'Beginning with the large table.', right: 'Small parts first: button, badge, price.' },
      { wrong: 'Packing Lit into every single element.', right: 'Deliver it once as a shared file.' }
    ],
    say: [
      'First I ask how many frameworks and kinds of pages there are. With several, web components are a good basis for the small shared parts. With only one I take components of that framework.',
      'The interface has three doors: text as attributes, lists as properties, news as events with `bubbles` and `composed`. React 19 sets properties by itself if the element has them.',
      'For the first picture the real content stands between the tags, or the server sends a declarative shadow root. Values that were set before the script arrived are rescued in `connectedCallback`, or Lit does it.',
      'In operation the main trap is that names belong to the whole page. So one place loads the elements, and registering compares versions and warns.'
    ],
    follow: [
      ['Can you use React inside a web component?', 'Yes, but then each element brings React along. For one large foreign widget that is acceptable, for buttons it is not.'],
      ['How do forms work with such elements?', 'With `static formAssociated = true` and `attachInternals()`, the element can take part in a form: it hands over its value and reports errors. Often a normal input in the light DOM is simpler.'],
      ['How do you change the interface later?', 'Add, do not take away. Mark old things as outdated, warn in the console, and count who still uses them. Only then remove them, in a new major version.'],
      ['What is the difference between Lit and React?', 'Lit only helps to write one element and to draw it again. It has no idea of a whole app, no router and no shared state. The element works everywhere afterwards.'],
      ['What does Lit take off your hands?', 'Getters and setters for properties, attributes into values, collecting changes, and changing only the places that are new. The result is still an ordinary custom element.'],
      ['How do you deliver forty elements?', 'One file each, and only those that occur on the page are loaded. Shared code such as Lit once. The space is kept free with `:not(:defined)`.']
    ],
    quiz: [
      ['When are web components worth it?', 'If several frameworks or pages without one need the same parts.'],
      ['Which type does an attribute have?', 'Always text.'],
      ['What does `composed: true` do?', 'The event may leave the shadow DOM.'],
      ['Why is a value that was set too early invisible to the setter?', 'It lies as an ordinary property on the object, in front of the setter of the class.'],
      ['What can people read before the script arrives?', 'What stands between the tags, the light DOM.'],
      ['Two versions with the same name: which one wins?', 'The one that is registered first.'],
      ['You set three Lit properties one after the other. How often is it drawn?', 'Once. The changes are collected until the end of the present code.']
    ],
    takeaways: [
      'Count the worlds first.',
      'Text in, objects in, events out.',
      'Rescue what was set too early.',
      'Real content between the tags.',
      'A name exists once per page.'
    ],
    figures: [
      {
        id: 'doors', viewBox: '0 0 360 210', title: 'Three doors',
        desc: 'Attributes and properties go into the element, events come out.',
        caption: 'Whatever stands outside, React, Vue or plain HTML: it uses the same three doors.',
        svg: `${B(8, 20, 96, 40, 'f-blue', 'React')}${B(8, 84, 96, 40, 'f-blue', 'Vue')}${B(8, 148, 96, 40, 'f-blue', 'HTML')}<rect class="f-green" x="236" y="20" width="116" height="168" rx="8"/>${T(294, 98, 'shop-list', 'd-bold d-mid')}${T(294, 118, 'one element', 'd-dim d-small d-mid')}${A('M110 48 H230')}${T(170, 40, 'attribute: text', 'd-dim d-small d-mid')}${A('M110 104 H230')}${T(170, 96, 'property: list', 'd-dim d-small d-mid')}${A('M230 168 H110')}${T(170, 160, 'event: pick', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'early', viewBox: '0 0 360 160', title: 'A value that came too early',
        desc: 'The list is set before the class is registered.',
        svg: frames([
          ['The tag is in the page, but the script is still loading. It is an ordinary, unknown element.', 'unknown tag', 'no setter', 'no value', 'f-grey'],
          ['Other code sets items. There is no setter, so it becomes an ordinary property.', 'unknown tag', 'no setter', 'items = list', 'f-yellow'],
          ['define runs. The class has a setter, but the ordinary property lies in front of it.', 'shop-list', 'has a setter', 'items = list', 'f-red'],
          ['In connectedCallback: remember, delete, set again. Now the setter runs.', 'shop-list', 'setter runs', 'list is drawn', 'f-green']
        ].map(([t, a, b, c, k]) => [t, B(10, 40, 160, 80, k === 'f-grey' || k === 'f-yellow' ? 'f-grey' : 'f-blue', a, b) + B(200, 40, 150, 80, k, c)]))
      }
    ],
    demos: [
      {
        title: 'Who loads first?',
        intro: 'Two parts of the page bring the same element in different versions. Load the page several times.',
        markup: `<div class="demo-controls"><label>Registering <select class="wp-w"><option value="0">only if the name is free</option><option value="1">compare and report</option><option value="2">one place loads it</option></select></label><button type="button" class="wp-g">Load the page</button></div><div class="demo-stage"><b class="wp-v"></b><ul class="wp-l"></ul></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0;
          const run = () => { const w = +$('.wp-w').value, first = w === 2 ? '2.0' : n++ % 2 ? '2.0' : '1.4', other = first === '2.0' ? '1.4' : '2.0'; const out = w === 2 ? ['the page registers 2.0', 'both parts use it'] : ['a part registers ' + first, 'the other part comes with ' + other + ': the name is taken']; if (w === 1) out.push('warning: ' + first + ' is already here, ' + other + ' is not used'); G.put($('.wp-v'), 'On the page: version ' + first); $('.wp-l').replaceChildren(...out.map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); G.put($('.wp-r'), ['Nobody notices that one part got the wrong version.', 'Still the wrong version for one part, but now someone knows.', 'The same each time.'][w]); };
          $('.wp-g').addEventListener('click', run); $('.wp-w').addEventListener('change', run); run();
        },
        read: 'A missing error message is not a solution. One place that loads is.'
      },
      {
        title: 'Which door?',
        intro: 'Choose the right one for each value.',
        markup: `<div class="demo-stage"><b class="wq-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Attribute</button><button type="button" data-a="1">Property</button><button type="button" data-a="2">Event</button><button type="button" data-a="3">Between the tags</button><button type="button" class="wq-n">Next</button></div><p class="demo-readout wq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['an attribute', 'a property', 'an event', 'between the tags']; const Q = [['The currency, "INR".', 0, 'A short text, which one can write in the HTML.'], ['A list of 20 products.', 1, 'An attribute would turn it into text.'], ['Someone has chosen a product.', 2, 'The way out. The element does not know who is listening.'], ['A text that should be readable before the script arrives.', 3, 'It is ordinary HTML and appears through a slot.'], ['A function that sorts the list.', 1, 'Functions cannot be written as text.']]; let at = 0;
          const draw = () => { G.put($('.wq-q'), Q[at][0]); G.put($('.wq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wq-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + N[a] + '. ') + w); });
          $('.wq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Text in, objects in, news out, content between the tags.'
      }
    ],
    prereqs: [['custom-element-lifecycle', 'when an element is set up and cleaned up'], ['shadow-dom-slots-a11y', 'what the wall lets through'], ['component-api-design', 'how you build an interface that others like to use']],
    related: ['custom-element-lifecycle', 'shadow-dom-slots-a11y', 'component-api-design', 'custom-properties-tokens', 'migrate-monolith-to-mfe'],
    staff: [
      'Clarify first who answers questions and who pays.',
      'Offer three levels: values, logic, finished element.',
      'One place on the page loads the elements for everybody.',
      'Count what is still built by hand.'
    ],
    sources: [
      ['Lit: What is Lit?', 'https://lit.dev/docs/'],
      ['Custom Elements Everywhere', 'https://custom-elements-everywhere.com/'],
      ['web.dev: Declarative Shadow DOM', 'https://web.dev/articles/declarative-shadow-dom'],
      ['Chrome: Scoped custom element registries', 'https://developer.chrome.com/blog/scoped-registries'],
      ['Can I use: scoped custom element registries', 'https://caniuse.com/wf-scoped-custom-element-registries'],
      ['web.dev: Custom element best practices', 'https://web.dev/articles/custom-elements-best-practices'],
      ['MDN: Using custom elements', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements']
    ],
    portal: {
      good: ['Worth it with **several frameworks** or pages without one; with only one, take its own components. Three doors: text as an **attribute**, lists as a **property**, news as an **event** (`detail`, `bubbles`, `composed`). React 19 sets properties if the element has them, and `onpick={…}` listens for events. Values set before the script arrives hide the setter: delete and set them again in `connectedCallback` (Lit does it).', 'First picture: real content in the **light DOM**, or declarative shadow DOM (then reuse `this.shadowRoot`). **Names belong to the page**: the version registered first wins, so one place loads, and `define` compares versions and warns. Scoped registries are only just new. Themes via CSS variables and a few `::part`. And a library needs people who look after it.'],
      code: { lang: 'js', tags: ['web-components', 'custom-elements', 'design-system', 'lit', 'ssr'], src: "class ShopList extends HTMLElement {\n  static version = '2.0.0';\n  static observedAttributes = ['heading'];\n  #items = [];\n  constructor() {\n    super();\n    this.root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });   // from the server?\n  }\n  get items() { return this.#items; }\n  set items(v) { this.#items = v ?? []; this.draw(); }\n  connectedCallback() {\n    if (Object.hasOwn(this, 'items')) {          // set before the script arrived\n      const early = this.items; delete this.items; this.items = early;\n    }\n    this.draw();\n  }\n  attributeChangedCallback() { this.draw(); }\n  draw() {\n    if (!this.#items.length) return this.root.replaceChildren(document.createElement('slot'));\n    /* textContent, buttons ... */\n  }\n  pick(id) {\n    this.dispatchEvent(new CustomEvent('pick', { detail: { id }, bubbles: true, composed: true }));\n  }\n}\n\nconst there = customElements.get('shop-list');\nif (!there) customElements.define('shop-list', ShopList);\nelse if (there.version !== ShopList.version) console.warn('shop-list', there.version, 'was here first');\n\n// React 19: <shop-list heading=\"Products\" items={items} onpick={e => open(e.detail.id)} />" }
    }
  });
})();
