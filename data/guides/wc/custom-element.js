(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-element', {
    schema: 3,
    id: 'custom-element',
    track: 'wc',
    order: 1,
    level: 'Medium',
    title: 'What is a web component?',
    concepts: ['browser APIs', 'styling', 'web components'],
    verified: '2026-12-29',
    goal: 'After this guide you can write your own HTML element, explain its four building blocks, and say when a React component is the better choice.',
    ask: ['Should it work in **several** frameworks, or only in one app?', 'Who uses it: our team, other teams, strangers?', 'Should the CSS of the page get in, or stay outside?', 'Does it have to show something before JavaScript has loaded?', 'Does it take part in a form?'],
    plain: 'The browser knows `<button>` and `<video>`. Can one teach it a tag of one\'s own, for example `<open-sign>`, that works in every page, no matter whether there is React, Vue or nothing at all?',
    start: {
      know: 'You know the DOM, events and classes in JavaScript (`class`, `extends`).',
      need: 'Yes, one can, and one needs no library for it. The browser has everything built in. "Web component" is the general name for it.'
    },
    words: [
      ['Web component', 'A component made only with what the browser offers.'], ['Custom element', 'A tag of your own with a class behind it.'], ['Shadow DOM', 'A separate inside of an element, with its own CSS.'], ['Host', 'The element to which the shadow DOM belongs.'], ['Slot', 'The place where the content from outside appears.'], ['Attribute', 'Text in the HTML: `until="18"`.'], ['Property', 'A value on the object in JavaScript.'], ['connectedCallback', 'Is called when the element comes into the page.'], ['Custom event', 'An event of your own with which the element reports something.'], ['Upgrade', 'The moment in which a plain tag gets its class.'], ['Lit', 'A small library that makes writing easier.']
    ],
    big: [
      { figure: 'contract' },
      { ordered: ['Write a class and give it a name with a hyphen.', 'Build the inside, if you like behind a wall (shadow DOM).', 'Take data in through attributes, properties and slots.', 'Report outside with events.', 'Tidy up when the element leaves.'] }
    ],
    lesson: [
      {
        title: 'A tag and its class',
        body: [
          { word: ['Web component', 'It consists of up to four parts: custom element, shadow DOM, slots and templates. You need only the first one. The others are optional.'] },
          { word: ['Custom element', 'A class that extends `HTMLElement`, and a name:'] },
          { play: { id: 'first', title: 'Try it: your first own tag', height: 110, run: true, html: "<hello-user name=\"Asha\"></hello-user>\n<hello-user name=\"Ravi\"></hello-user>\n\n<script>\nclass HelloUser extends HTMLElement {\n  connectedCallback() {\n    this.textContent = 'Hello ' + this.getAttribute('name') + '!';\n  }\n}\ncustomElements.define('hello-user', HelloUser);\n</script>", task: 'Use the tag a third time. Then rename it to `hello` without a hyphen, and look at what still appears.' } },
          { word: ['connectedCallback', 'The browser calls it as soon as the element is in the page. This is your place for beginning.'] },
          'The name **must** contain a hyphen. So it can never collide with a tag that the browser gets one day.',
          { think: { q: 'May one write `<hello-user />`?', a: 'Not in HTML. Your own tags always need a closing tag. In JSX it is allowed, because React turns it into a proper element.' } }
        ]
      },
      {
        title: 'A wall around the inside',
        body: [
          { word: ['Shadow DOM', 'With `attachShadow` the element gets a separate inside. CSS of the page does not get in, and CSS from inside does not get out.'] },
          { word: ['Host', 'That is what the element itself is called, seen from the inside. In its CSS you address it with `:host`.'] },
          { play: { id: 'wall', title: 'Try it: the CSS stays outside', height: 160, run: true, html: "<style>p { color: crimson; font-size: 24px; }</style>\n<p>A paragraph of the page</p>\n<price-tag>199</price-tag>\n\n<script>\nclass PriceTag extends HTMLElement {\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>\n        :host { display: inline-block; }\n        p { background: seagreen; color: white; padding: 6px 12px; border-radius: 8px; }\n      </style>\n      <p>₹<slot></slot></p>`;\n  }\n}\ncustomElements.define('price-tag', PriceTag);\n</script>", task: 'Both use `<p>`. Why does neither rule disturb the other? Remove the line `:host` and compare the width.' } },
          { word: ['Slot', 'What stands between the tags, here "199", appears where `<slot>` stands. It still belongs to the page and is styled by it.'] },
          'Without a shadow DOM the inside is an ordinary part of the page. For elements that only your own team uses, this is often simpler.',
          { think: { q: 'How can the page nevertheless change the colour?', a: 'With CSS variables: they are inherited through the wall. Inside: `background: var(--tag-colour, seagreen)`.' } }
        ]
      },
      {
        title: 'Let data in',
        body: [
          { word: ['Attribute', 'It stands in the HTML and is **always text**: `until="18"` is `\'18\'`. If something should happen on a change, the name must be on a list:'] },
          { lines: { title: 'Reacting to attributes', lang: 'js', rows: [
            ["static observedAttributes = ['until'];", 'The browser reports only these.'],
            ['attributeChangedCallback(name, before, now) {', 'Is called at each change.'],
            ['  this.#draw();', 'Draw again with the new value.'],
            ['}', 'The end of `attributeChangedCallback(name, before, now)`.']
          ] } },
          { word: ['Property', 'Lists and objects do not fit into text. For them there are properties: `element.items = [...]`. In the class you write `set items(value) { … }`.'] },
          { play: { id: 'attr', title: 'Try it: change an attribute', height: 120, run: true, html: "<open-sign until=\"18\"></open-sign>\n<p><button onclick=\"document.querySelector('open-sign').setAttribute('until', '21')\">Open until 21</button></p>\n\n<script>\nclass OpenSign extends HTMLElement {\n  static observedAttributes = ['until'];\n  attributeChangedCallback() {\n    const hour = Number(this.getAttribute('until'));\n    this.textContent = 'Open until ' + hour + ':00';\n  }\n}\ncustomElements.define('open-sign', OpenSign);\n</script>", task: 'Delete the line with `observedAttributes`. What happens on loading, and what on clicking?' } },
          { think: { q: 'Why `Number(…)`?', a: 'Attributes are text. `\'9\' < \'18\'` compares letters and is `false`, `9 < 18` is `true`.' } }
        ]
      },
      {
        title: 'Report outside',
        body: [
          { word: ['Custom event', 'The element does not know who uses it. So it does not call any function of the page, but sends an event, like a button:'] },
          { code: { label: 'inside and outside', lang: 'js', src: "// inside\nthis.dispatchEvent(new CustomEvent('open-change', { detail: { open: true }, bubbles: true }));\n\n// outside\nsign.addEventListener('open-change', event => console.log(event.detail.open));" } },
          'This gives a clear agreement: **in** come attributes, properties and slots, **out** go events. Exactly as in the picture at the top.',
          'In React from version 19 on it works like this: `<open-sign until="18" onopen-change={event => …} />`. Older versions of React did not set properties and events on foreign tags correctly.',
          { demo: 0 },
          { think: { q: 'Does an event from the shadow DOM reach the page?', a: 'If you send it from the element itself (`this`), yes. If you send it from something **inside** the shadow DOM, it needs `composed: true`.' } }
        ]
      },
      {
        title: 'Come, go and the time before',
        body: [
          { word: ['Upgrade', 'HTML can be there before your script. Then the browser shows the unknown tag like a `<span>`, and when the class arrives, the element is upgraded.'] },
          { stepper: 'life' },
          'So put something useful between the tags: `<open-sign until="18">Open until 18:00</open-sign>`. Whoever has no JavaScript sees at least this text.',
          'And tidy up. What you start in `connectedCallback`, you stop in `disconnectedCallback`:',
          { code: { label: 'tidy up', lang: 'js', src: "connectedCallback()    { this.#timer = setInterval(() => this.#draw(), 60_000); }\ndisconnectedCallback() { clearInterval(this.#timer); }" } },
          { think: { q: 'Why not read the attributes in the `constructor`?', a: 'If somebody creates the element with `document.createElement`, there are no attributes yet. The constructor only builds the inside.' } }
        ]
      },
      {
        title: 'What does the browser do with your tag?',
        body: [
          'You write `<open-sign until="18">` in the HTML. What happens, step by step? If you know this, you can explain nearly every strange behaviour:',
          { ordered: ['The reader of the HTML meets an unknown name with a hyphen. It makes an ordinary `HTMLElement` and goes on. No error.', 'The element already stands in the page, with attributes and children. CSS works on it. `:not(:defined)` fits it.', "Later your script runs: `customElements.define('open-sign', OpenSign)`.", 'The browser looks for **all** `<open-sign>` in the page, in the order in which they stand. For each one it runs the constructor, then `attributeChangedCallback` for each observed attribute, then `connectedCallback`.', 'From now on every new `<open-sign>` is right from the beginning.'] },
          { play: { id: 'upgrade', title: 'Try it: play it through', task: 'Call `define` before `html` is read. What changes in the log?', js: "const registry = new Map(), page = [], log = [];\nfunction read(name, attrs) {                       // the HTML reader meets a tag\n  const el = { name, attrs, upgraded: false };\n  page.push(el);\n  if (registry.has(name)) upgrade(el); else log.push(`${name}: unknown, stays an ordinary element`);\n}\nfunction upgrade(el) {\n  const Class = registry.get(el.name);\n  log.push(`${el.name}: constructor`);\n  for (const a of Class.observed) if (a in el.attrs) log.push(`${el.name}: attribute ${a}=${el.attrs[a]}`);\n  log.push(`${el.name}: connected`);\n  el.upgraded = true;\n}\nfunction define(name, Class) {\n  registry.set(name, Class);\n  page.filter(el => el.name === name && !el.upgraded).forEach(upgrade);\n}\nread('open-sign', { until: 18 });\ndefine('open-sign', { observed: ['until'] });\nread('open-sign', { until: 20 });\nconsole.log(log.join('\\n'));" } },
          'From this you can derive: why the text between the tags is visible first (step 1). Why the constructor must not add children (step 4 runs also for elements that already have some). And why it does not matter where in the page your script stands.',
          "If you want to wait until a class is there: `await customElements.whenDefined('open-sign')`.",
          { think: { q: 'Your element flickers when loading: first the text, then the design. How do you soften it?', a: 'With `open-sign:not(:defined) { … }` give the unfinished element the same size and similar colours. Then nothing jumps.' } }
        ]
      },
      {
        title: 'Or rather a React component?',
        body: [
          'The question that really matters in the interview. Go by the questions at the top of the guide:',
          { table: { title: 'Which one?', head: ['Situation', 'Take'], rows: [['one app in React', 'a React component'], ['a component library for teams with different frameworks', 'web components'], ['a widget that strangers put on their pages', 'a web component with shadow DOM'], ['the page comes from a CMS without a framework', 'web components']] } },
          { demo: 1 },
          { word: ['Lit', 'Pure web components are laborious: you have to update the inside yourself. Lit takes this over and is only a few kilobytes in size.'] },
          { think: { q: '"Will web components replace React?" What do you answer?', a: 'They solve another problem: making **one thing** usable everywhere. React solves how a whole interface follows its state. Both go well together.' } }
        ]
      }
    ],
    deeper: [
      { title: 'With server rendering', body: [
        'With `<template shadowrootmode="open">` in the HTML the browser builds the shadow DOM already while reading, without JavaScript. In the class you then check whether `this.shadowRoot` already exists.'
      ] },
      { title: 'open or closed?', body: [
        'With `mode: \'closed\'`, `element.shadowRoot` is empty from outside. This protects against accidents, not against foreign scripts. In practice one takes `open`.'
      ] },
      { title: 'Forms', body: [
        'An `<input>` in the shadow DOM is not sent along with the form of the page. For this there is `static formAssociated = true`. More about it in the next guide.'
      ] },
      { title: 'Defined twice', body: [
        'If the same script is loaded twice, `define` throws an error. So before it: `if (!customElements.get(\'open-sign\'))`.'
      ] }
    ],
    walk: [
      'A complete sign that says whether the shop is open. It uses all building blocks:',
      { code: { label: 'open-sign.js', lang: 'js', src: "class OpenSign extends HTMLElement {\n  static observedAttributes = ['until'];\n  #timer;\n  #open;\n\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>\n        :host { display: inline-block; }\n        p { margin: 0; padding: 8px 14px; border-radius: 8px;\n            background: var(--sign-colour, seagreen); color: white; }\n      </style>\n      <p><b></b> <slot></slot></p>`;\n  }\n\n  connectedCallback() {\n    this.#draw();\n    this.#timer = setInterval(() => this.#draw(), 60_000);\n  }\n  disconnectedCallback() {\n    clearInterval(this.#timer);\n  }\n  attributeChangedCallback() {\n    if (this.isConnected) this.#draw();\n  }\n\n  #draw() {\n    const until = Number(this.getAttribute('until') ?? 18);\n    const open = new Date().getHours() < until;\n    this.shadowRoot.querySelector('b').textContent = open ? 'Open' : 'Closed';\n    if (open !== this.#open) {\n      this.#open = open;\n      this.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));\n    }\n  }\n}\n\nif (!customElements.get('open-sign')) customElements.define('open-sign', OpenSign);" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['super();', 'Always first in the constructor.'],
        ['var(--sign-colour, seagreen)', 'The page may choose the colour.'],
        ['if (this.isConnected) this.#draw();', 'Attributes from the HTML are reported even before the element is connected. Then we wait.'],
        ['if (open !== this.#open)', 'Only report when something has really changed.']
      ] } },
      { code: { label: 'use', lang: 'html', src: "<script type=\"module\" src=\"open-sign.js\"></script>\n\n<open-sign until=\"18\">until 18:00</open-sign>\n\n<script type=\"module\">\n  document.querySelector('open-sign')\n    .addEventListener('open-change', event => console.log('open:', event.detail.open));\n</script>" } }
    ],
    mistakes: [
      { wrong: 'A name without a hyphen.', right: '`open-sign`. Otherwise `define` throws an error.' },
      { wrong: 'Reading attributes in the constructor.', right: 'In `connectedCallback`.' },
      { wrong: 'A timer without `disconnectedCallback`.', right: 'What starts there stops here.' },
      { wrong: 'An attribute that changes, and nothing happens.', right: 'Put it in `observedAttributes`.' },
      { wrong: '"Every web component needs a shadow DOM."', right: 'It is optional.' }
    ],
    say: [
      'A web component is a tag of my own that the browser understands without a framework.',
      'In come attributes, properties and slots. Out go events. That is the agreement.',
      'The shadow DOM keeps the styles of the page out. I use it if the element has to stand on pages that I do not know.',
      'Inside one React app I would write a React component, because it is simply more convenient there.'
    ],
    follow: [
      ['What is the difference between an attribute and a property?', 'An attribute stands in the HTML and is text. A property is a value on the object and can be anything.'],
      ['How would you test it?', 'In a real browser, for example with Playwright. Put the element in, set an attribute, look at the text and wait for the event.'],
      ['When would you leave out the shadow DOM?', 'If the page should style it normally, or if labels and forms should reach through it without extra effort.'],
      ['What does Lit give you?', 'It draws again when a property changes, and only what is different. And one writes the HTML as a template.'],
      ['What does the browser do with a tag before its class is known?', 'It makes an ordinary element without a function. When `define` comes, it upgrades all existing ones in order: constructor, attributes, connected.']
    ],
    quiz: [
      ['What must the name of a custom element contain?', 'A hyphen.'],
      ['When is `connectedCallback` called?', 'When the element comes into the page, each time.'],
      ['What does the shadow DOM do?', 'It separates the inside, above all its CSS, from the page.'],
      ['What does a slot show?', 'What stands between the tags.'],
      ['Of which type are attributes?', 'Always text.'],
      ['When is a web component the right choice?', 'When it has to work in several frameworks or on foreign pages.'],
      ['In which order do the callbacks run when an existing element is upgraded?', 'Constructor, then `attributeChangedCallback` for each observed attribute, then `connectedCallback`.']
    ],
    takeaways: [
      'A class, a name with a hyphen, done.',
      'In: attributes, properties, slots. Out: events.',
      'The shadow DOM is a wall for CSS.',
      'Begin in connected, stop in disconnected.',
      'One React app: a React component.'
    ],
    figures: [
      {
        id: 'contract', viewBox: '0 0 360 200', title: 'What goes in, what comes out',
        desc: 'Attributes, properties and slots go into open-sign. Events come out. CSS of the page stays outside, only CSS variables get in.',
        caption: 'Whoever uses the element only has to know this picture.',
        svg: `${['attributes', 'properties', 'slots', 'CSS variables'].map((n, i) => B(4, 6 + i * 49, 120, 40, 'f-blue', n) + A('M124 ' + (26 + i * 49) + ' L150 ' + (70 + i * 18))).join('')}${B(154, 54, 98, 88, 'f-yellow', 'open-sign', 'inside')}${A('M252 98 H274')}${B(278, 76, 78, 44, 'f-green', 'events')}`
      }
    ],
    steppers: [
      {
        id: 'life', viewBox: '0 0 360 150', title: 'From the plain tag to the element',
        desc: 'HTML there: plain text visible. Script arrives: class defined, constructor, connected. Removed: disconnected.',
        svg: frames([[0, 'The HTML is there, the script is not yet. One sees the text between the tags.'], [1, 'The script runs `define`. The browser upgrades all tags of this name: the constructor builds the inside.'], [2, '`connectedCallback`: the element draws and starts its timer.'], [3, 'It is taken out of the page. `disconnectedCallback` stops the timer.']].map(([n, t]) => [t.replace(/`/g, ''), [['plain tag', 'only text'], ['constructor', 'builds'], ['connected', 'works'], ['disconnected', 'tidies up']].map(([a, b], i) => B(6 + (i % 2) * 180, 12 + Math.floor(i / 2) * 68, 166, 54, i === n ? ['f-grey', 'f-yellow', 'f-green', 'f-red'][i] : 'f-grey d-dash', a, b)).join('')]))
      }
    ],
    demos: [
      {
        title: 'In or out?',
        intro: 'How would you do this?',
        markup: `<div class="demo-stage"><b class="io-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Attribute</button><button type="button" data-a="1">Property</button><button type="button" data-a="2">Slot</button><button type="button" data-a="3">Event</button><button type="button" class="io-n">Next</button></div><p class="demo-readout io-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['an attribute', 'a property', 'a slot', 'an event']; const Q = [['A number that already stands in the HTML', 0, 'It is short and can be written as text.'], ['A list of 200 products', 1, 'Objects do not fit into text.'], ['A paragraph with a link in it', 2, 'HTML from outside belongs in a slot.'], ['The user has chosen something', 3, 'News from the inside goes out as an event.'], ['Whether something is disabled', 0, 'Like disabled at a button: the attribute is there or not.']]; let at = 0;
          function draw() { G.put($('.io-q'), Q[at][0]); G.put($('.io-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.io-r'), (+b.dataset.a === a ? 'Right. ' : 'I would take ' + N[a] + '. ') + w); });
          $('.io-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'It is the same thinking as with props, children and callbacks in React.'
      },
      {
        title: 'Which one would I take?',
        intro: 'Describe the task.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wc-f"> several frameworks</label><label><input type="checkbox" class="wc-s"> on foreign pages</label><label><input type="checkbox" class="wc-c"> many changes of state inside</label></div><div class="demo-stage"><b class="wc-o"></b></div><p class="demo-readout wc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const f = $('.wc-f').checked, s = $('.wc-s').checked, c = $('.wc-c').checked; G.put($('.wc-o'), !f && !s ? 'A component of your framework' : 'A web component' + (s ? ' with shadow DOM' : '') + (c ? ', with Lit' : '')); G.put($('.wc-r'), !f && !s ? 'There is nothing to be gained here from leaving the framework.' : (s ? 'You do not know the CSS of the foreign page. The wall protects both sides. ' : 'One implementation for everybody. ') + (c ? 'Lit draws the inside again for you.' : 'Small enough to write without a library.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'Without the first two ticks the third one alone is no reason.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects and classes'], ['dom-events', 'the DOM and events'], ['css-basics', 'selectors and inheritance']],
    related: ['custom-element-lifecycle', 'shadow-dom-slots-a11y', 'web-components-production', 'component-api-design', 'styling-approaches'],
    staff: [
      'Write down the contract, keep the inside free.',
      'One place from which all versions come.',
      'Lit as soon as there is a list.',
      'Try form, server and screen reader first.'
    ],
    sources: [
      ['MDN: Web Components', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components'],
      ['MDN: Using custom elements', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements'],
      ['MDN: Using shadow DOM', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM'],
      ['React: Custom HTML elements', 'https://react.dev/reference/react-dom/components#custom-html-elements'],
      ['Lit', 'https://lit.dev/docs/'],
      ['web.dev: Declarative shadow DOM', 'https://web.dev/articles/declarative-shadow-dom']
    ],
    portal: {
      good: ['A tag of your own: class extends HTMLElement + customElements.define with a hyphen. Shadow DOM, slot and template are optional. In: attributes (text, on the observedAttributes list), properties, slots, CSS variables. Out: CustomEvent.', 'Constructor: only the inside. connectedCallback: read, draw, start. disconnectedCallback: stop. Useful text inside for the time before the class loads. Several frameworks or foreign pages: yes. One React app: a React component.'],
      code: { lang: 'js', tags: ['web components', 'browser'], src: "class OpenSign extends HTMLElement {\n  static observedAttributes = ['until'];                      // report changes\n  #timer;\n  constructor() {\n    super();                                                  // only the inside, nothing from the page\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>p { background: var(--sign-colour, seagreen); color: white }</style>\n      <p><b></b> <slot></slot></p>`;\n  }\n  connectedCallback()    { this.#draw(); this.#timer = setInterval(() => this.#draw(), 60_000); }\n  disconnectedCallback() { clearInterval(this.#timer); }\n  attributeChangedCallback() { if (this.isConnected) this.#draw(); }\n  #draw() {\n    const open = new Date().getHours() < Number(this.getAttribute('until') ?? 18);   // attributes are text\n    this.shadowRoot.querySelector('b').textContent = open ? 'Open' : 'Closed';\n    this.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));\n  }\n}\nif (!customElements.get('open-sign')) customElements.define('open-sign', OpenSign);\n\n// <open-sign until=\"18\">until 18:00</open-sign>\n// React 19: <open-sign until=\"18\" onopen-change={e => setOpen(e.detail.open)} />" }
    }
  });
})();
