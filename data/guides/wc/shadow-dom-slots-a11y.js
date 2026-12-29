(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('shadow-dom-slots-a11y', {
    schema: 3,
    id: 'shadow-dom-slots-a11y',
    track: 'wc',
    order: 3,
    level: 'Medium',
    title: 'Shadow DOM styling, slots and accessibility across the shadow boundary',
    concepts: ['web components', 'shadow dom', 'styling', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you know what the wall of the shadow DOM keeps out and what gets through, and you can build fields in it that a screen reader can name.',
    ask: ['Does the component stand on **foreign** pages, or only on our own?', 'What may users change: the colour, the spacing, everything?', 'Does it bring its content along, or does the page put something in?', 'Are there fields in it, and where does their label stand?', 'Which browsers and which screen readers are tested?'],
    plain: 'With a shadow DOM your component has a wall around it. Good: no foreign CSS gets in. But then the page wants to change a colour, and a `<label>` outside does not find its input inside. How do you open the right doors?',
    start: {
      know: 'You have written a custom element with `attachShadow` and a `<slot>`.',
      need: 'Remember two things that the wall separates: **CSS rules** and **ids**. Almost every question in this guide can be answered with it.'
    },
    words: [
      ['Shadow DOM', 'The separate inside of an element.'], ['Host', 'The element that carries this inside.'], ['Light DOM', 'What the page writes between the tags.'], ['Slot', 'The opening through which this content is shown.'], ['`:host`', 'The host, addressed in the CSS inside.'], ['`::slotted()`', 'The content in the slot, addressed from inside.'], ['`::part()`', 'A released element inside, addressed from outside.'], ['Accessible name', 'What a screen reader calls a field.'], ['Retargeting', 'Outside, the host appears as the origin of an event.'], ['`composed`', 'The event may get through the wall.'],
      ['Fallback content', 'What stands between `<slot>` and `</slot>`. It appears if nothing comes from outside.'],
      ['exportparts', 'Passes on the `part` of an inner component to the outside.']
    ],
    big: [
      { figure: 'wall' },
      { ordered: ['Do you need the wall at all?', 'Give the host good manners.', 'Open three doors for styles.', 'Let the page bring its content.', 'Give every field a name.', 'Think of events and focus.'] }
    ],
    lesson: [
      {
        title: 'What gets through the wall?',
        body: [
          { word: ['Shadow DOM', 'What stops: all CSS **rules** of the page, even with `!important`. And ids: `document.getElementById` finds nothing in there.'] },
          'What gets through: everything that is **inherited** (`color`, `font-family`) and CSS variables.',
          { play: { id: 'through', title: 'Try it: which of the three lines work?', height: 130, run: true, html: "<style>\n  body { font-family: Georgia, serif; }     /* inherited */\n  p { color: crimson; }                     /* a rule */\n  :root { --line: 4px solid seagreen; }     /* a variable */\n</style>\n<p>A paragraph of the page</p>\n<info-box></info-box>\n\n<script>\ncustomElements.define('info-box', class extends HTMLElement {\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML =\n      '<style>p { border-left: var(--line, 1px solid grey); padding-left: 8px; }</style><p>A paragraph inside</p>';\n  }\n});\n</script>", task: 'Say it before you look: font, red text, green line. Which two get in?' } },
          'If your component stands only in your own app, you mostly do not need the wall. Without `attachShadow` the content is an ordinary part of the page, and labels, ids and CSS work as always.',
          { think: { q: 'A colleague sets `color: red` on the host. Does the text inside become red?', a: 'Yes, because `color` is inherited. Unless there is a rule of its own inside.' } }
        ]
      },
      {
        title: 'Good manners for the host',
        body: [
          { word: ['Host', 'A new element is `display: inline`, like a `<span>`. Width and margins then behave strangely.'] },
          { word: ['`:host`', 'So this belongs in every component:'] },
          { lines: { title: 'Always at the beginning', lang: 'css', rows: [
            [':host { display: block; }', 'Behaves like a normal box.'],
            [':host([hidden]) { display: none; }', 'Otherwise the attribute `hidden` no longer works.'],
            [':host([tone="sale"]) { … }', 'The look depends on an attribute.']
          ] } },
          'What the page writes about the host **wins** against `:host`. That is intended: the page decides about the outside, for example the margin.',
          { think: { q: 'Why does `hidden` stop working without the second line?', a: '`hidden` is only a very weak `display: none` of the browser. Your `display: block` is stronger.' } }
        ]
      },
      {
        title: 'Three doors for styles',
        body: [
          'You decide what may be changed from outside. From narrow to wide:',
          { word: ['`::part()`', 'You release single elements by giving them a name with `part="button"`. The page may then change everything about them:'] },
          { play: { id: 'doors', title: 'Try it: variable and part', height: 150, run: true, html: "<style>\n  .shop buy-box { --box-colour: seagreen; }\n  .shop buy-box::part(button) { border-radius: 20px; text-transform: uppercase; }\n</style>\n<buy-box></buy-box>\n<div class=\"shop\"><buy-box></buy-box></div>\n\n<script>\ncustomElements.define('buy-box', class extends HTMLElement {\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>\n        :host { display: block; margin: 6px 0; }\n        button { background: var(--box-colour, steelblue); color: white; border: 0; padding: 10px 16px; }\n      </style>\n      <button part=\"button\">Buy</button>`;\n  }\n});\n</script>", task: 'Try `.shop buy-box button { color: yellow }`. Why does nothing happen?' } },
          { table: { title: 'Which door?', head: ['Door', 'Lets in', 'For'], rows: [['variable', 'one value', 'colour, spacing'], ['part', 'everything about one element', 'when a design has to differ a lot'], ['slot', 'whole content', 'when the page brings its own HTML']] } },
          'Every door is a **promise**: if you rename it later, foreign pages break. So open few.',
          { think: { q: 'Why not give each element a `part`, just in case?', a: 'Then you could no longer change anything inside without breaking a page. The wall would be useless.' } }
        ]
      },
      {
        title: 'A component in a component',
        body: [
          '`<shop-page>` contains `<buy-box>`, and that has a button with `part="button"`. The page wants to colour the button: `shop-page::part(button)`. Nothing happens. Why? A `part` goes through **one** wall, not through two.',
          { word: ['exportparts', 'The middle component passes it on: `<buy-box exportparts="button">`. With `button: buy-button` it can also give it a new name.'] },
          { lines: { title: 'Through two walls', lang: 'html', rows: [
            ['<!-- in the shadow DOM of shop-page -->', 'The middle layer. It knows the inside and the outside.'],
            ['<buy-box exportparts="button: buy-button"></buy-box>', 'The part "button" of buy-box is called "buy-button" outside.'],
            ['<!-- in the page -->', 'Out here one only knows `shop-page`.'],
            ['<style>shop-page::part(buy-button) { background: green; }</style>', 'Reaches the button, two walls deep.']
          ] } },
          'The new name is worth it. If later there is a second box with a button, both remain distinguishable.',
          { play: { id: 'parts', title: 'Try it: how far does a name get?', task: 'Remove `exportparts`. Which names does the page still see?', js: "const page = {\n  tag: 'shop-page', parts: ['title'], children: [\n    { tag: 'buy-box', parts: ['button', 'price'], exportparts: { button: 'buy-button' }, children: [] },\n  ],\n};\nfunction visible(el) {\n  return [...el.parts, ...el.children.flatMap(c => visible(c).filter(p => c.exportparts?.[p]).map(p => c.exportparts[p]))];\n}\nconsole.log('shop-page::part(…) knows:', visible(page).join(', '));" } },
          '`price` is missing: nobody passed it on. This is intended. Everything that goes outside is a promise, and each layer decides for itself.',
          'CSS **variables**, on the other hand, go through any number of walls, since they are inherited. So for a colour that all layers need, a variable is simpler.',
          { think: { q: 'When variable, and when `exportparts`?', a: 'Variable for single values that should reach far down. `exportparts` if somebody outside needs full control over one element deep inside.' } }
        ]
      },
      {
        title: 'The page brings its content',
        body: [
          { word: ['Light DOM', 'What stands between the tags **stays in the page**. It is not moved.'] },
          { word: ['Slot', 'It is only **shown** at this place. With names there may be several, and what stands in the slot itself is the replacement if nothing comes:'] },
          { lines: { title: 'Inside and outside', lang: 'html', rows: [
            ['<slot name="title">No title</slot>', 'Inside: a slot with a name and a replacement.'],
            ['<slot></slot>', 'Inside: for everything else.'],
            ['<info-card>', 'Outside:'],
            ['  <h2 slot="title">Delivery</h2>', 'Goes into the slot "title".'],
            ['  <p>In three days.</p>', 'Goes into the other one.'],
            ['</info-card>', 'The end. Both pieces stay in the page, they are only shown at another place.']
          ] } },
          { word: ['`::slotted()`', 'From the inside you may style only the direct children: `::slotted(h2) { margin: 0 }`. And if the page has its own rule for `h2`, the page wins.'] },
          { stepper: 'slot' },
          { think: { q: 'Does `document.querySelector(\'h2\')` find the heading in the slot?', a: 'Yes. It belongs to the page. This is also why search engines and screen readers find it normally.' } }
        ]
      },
      {
        title: 'When nobody brings anything',
        body: [
          { word: ['Fallback content', '`<slot name="icon"><b>★</b></slot>`. If the page puts nothing into the slot, the star appears. If it does, the star disappears.'] },
          { play: { id: 'slots', title: 'Try it: with and without content', task: 'Put `<span slot="icon"></span>` into the second card. Does the star come back?', html: "<info-tag>Offer</info-tag>\n<info-tag><span slot=\"icon\">🔥</span>Hot</info-tag>\n<script>\ncustomElements.define('info-tag', class extends HTMLElement {\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>\n        :host { display: inline-block; border: 1px solid #888; border-radius: 1rem; padding: 2px 10px; margin: 4px; }\n      </style>\n      <slot name=\"icon\">★</slot> <slot>No text</slot>`;\n  }\n});\n</script>" } },
          'There are three details at which people get stuck:',
          { list: ['An **empty element** in the slot counts as content. The fallback then does not appear.', 'In the slot without a name, even a **line break** counts. `<info-tag>` and `</info-tag>` on two lines: there is white space between them, and "No text" does not appear.', 'Fallback content belongs to the **shadow DOM**. The styles of the component apply to it, `::slotted()` does not.'] },
          'If you need to know whether something came: `slot.assignedNodes()` is empty when the fallback is shown. With this you can hide the border around an empty area.',
          { think: { q: 'Why is the fallback missing although there is "nothing" between the tags?', a: 'There is a line break or a space in between. That is a text node and counts as content. Write the tags directly one after the other, or check with `assignedElements()`.' } }
        ]
      },
      {
        title: 'Every field needs a name',
        body: [
          { word: ['Accessible name', 'A `<label for="q">` connects itself through the id. But ids do not get through the wall. The field then has **no name**, and one cannot see it:'] },
          { code: { label: 'broken', lang: 'html', src: "<label for=\"q\">Search</label>\n<search-box>\n  #shadow-root\n    <input id=\"q\">      <!-- the label does not find it -->\n</search-box>" } },
          'The same is true of `aria-labelledby` and `aria-describedby`, that is, also for error messages. There are three good solutions:',
          { ordered: ['**Both inside:** the text comes as an attribute, and label and input stand together in the shadow DOM.', '**Both outside:** the page brings label and input in the slot, and your component only arranges them.', '**The host is the field:** `formAssociated`, as in the last guide. Then `<label for>` finds the host.'] },
          { demo: 0 },
          { think: { q: 'How do you notice that the name is missing?', a: 'Not by looking. In the developer tools under "Accessibility", or with a test: `getByRole(\'textbox\', { name: \'Search\' })` finds nothing.' } }
        ]
      },
      {
        title: 'Events and focus',
        body: [
          { word: ['Retargeting', 'If somebody clicks on a button inside, the page sees as `event.target` only the **host**. `document.activeElement` is also the host. The inside stays private.'] },
          'So `event.target.closest(\'.more\')` in the page finds nothing. Send an event of your own instead:',
          { word: ['`composed`', 'If the event starts inside the shadow DOM, it needs `composed: true` to get out:'] },
          { code: { label: 'report', lang: 'js', src: "button.addEventListener('click', () => {\n  this.dispatchEvent(new CustomEvent('more', { bubbles: true }));     // from the host: enough\n});\n\ninner.dispatchEvent(new CustomEvent('more', { bubbles: true, composed: true }));   // from inside" } },
          { demo: 1 },
          'And for the focus: with `attachShadow({ mode: \'open\', delegatesFocus: true })` a click on the host, or `host.focus()`, goes to the first input inside.',
          { think: { q: 'Does an ordinary `click` get through the wall?', a: 'Yes. Events of the browser such as `click`, `input` and `keydown` are `composed`. `change`, however, is not.' } }
        ]
      }
    ],
    deeper: [
      { title: 'One stylesheet for many', body: [
        'With 200 cards you do not want 200 `<style>` elements. `const sheet = new CSSStyleSheet()`, `sheet.replaceSync(css)` and then `root.adoptedStyleSheets = [sheet]`: all share the same one.'
      ] },
      { title: 'Dark mode', body: [
        'It works by itself if the inside uses the tokens of the page: `background: var(--color-surface, white)`. `light-dark()` works, too, because `color-scheme` is inherited.'
      ] },
      { title: 'When the content changes', body: [
        'The slot sends `slotchange` when something is added or removed. With `slot.assignedElements()` you get what is in it.'
      ] },
      { title: 'References across the wall', body: [
        'The browsers are working on letting labels reach through the wall (Reference Target). Until it works everywhere, take one of the three solutions.'
      ] }
    ],
    walk: [
      'A field that does everything right: good host, three doors, and a name.',
      { code: { label: 'text-field.js', lang: 'js', src: "const sheet = new CSSStyleSheet();\nsheet.replaceSync(`\n  :host { display: block; }\n  :host([hidden]) { display: none; }\n  label { display: block; margin-bottom: 4px; }\n  input { font: inherit; padding: 8px; border: 1px solid var(--field-line, #777); border-radius: 6px; }\n  .error { color: var(--field-error, #b3261e); }\n`);\n\nclass TextField extends HTMLElement {\n  static formAssociated = true;\n  static observedAttributes = ['label', 'error'];\n  #internals = this.attachInternals();\n\n  constructor() {\n    super();\n    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });\n    root.adoptedStyleSheets = [sheet];\n    root.innerHTML = `\n      <label for=\"field\"></label>\n      <input id=\"field\" part=\"input\" aria-describedby=\"hint error\">\n      <div id=\"hint\"><slot name=\"hint\"></slot></div>\n      <div id=\"error\" class=\"error\" role=\"alert\"></div>`;\n    root.querySelector('input').addEventListener('input', event => {\n      this.#internals.setFormValue(event.target.value);\n    });\n  }\n\n  attributeChangedCallback(name, before, now) {\n    const root = this.shadowRoot;\n    if (name === 'label') root.querySelector('label').textContent = now;\n    if (name === 'error') {\n      root.querySelector('#error').textContent = now ?? '';\n      root.querySelector('input').setAttribute('aria-invalid', String(Boolean(now)));\n    }\n  }\n  get value() { return this.shadowRoot.querySelector('input').value; }\n}\ncustomElements.define('text-field', TextField);" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['<label for="field"> … <input id="field">', 'Both inside. So they find each other.'],
        ['aria-describedby="hint error"', 'Help and error also stand on the same side.'],
        ['part="input"', 'One door for a different design.'],
        ['<slot name="hint">', 'The page may put a link in it.'],
        ['delegatesFocus: true', '`field.focus()` lands in the input.']
      ] } },
      { code: { label: 'use, and a test', lang: 'js', src: "// <text-field label=\"Email\" name=\"email\"><span slot=\"hint\">We never pass it on.</span></text-field>\n\nimport { test, expect } from '@playwright/test';\n\ntest('the field has a name', async ({ page }) => {\n  await page.goto('/demo.html');\n  await page.getByRole('textbox', { name: 'Email' }).fill('asha@example.com');\n  await expect(page.locator('text-field')).toHaveJSProperty('value', 'asha@example.com');\n});" } },
      'Playwright looks through an open shadow DOM by itself. If the name were missing, this test would fail, and that is what it is for.'
    ],
    mistakes: [
      { wrong: '`<label for>` in the page, `<input>` in the shadow DOM.', right: 'Both on one side, or the host itself becomes the field.' },
      { wrong: '`:host { display: block }` alone.', right: 'With `:host([hidden]) { display: none }`.' },
      { wrong: '`::slotted(p em)`', right: 'It hits only direct children: `::slotted(p)`.' },
      { wrong: '"The content of the slot moves into the shadow DOM."', right: 'It stays in the page and is only shown.' },
      { wrong: '`mode: "closed"` for more security.', right: 'It only makes testing harder. The wall does not protect against attacks.' },
      { wrong: '`outer::part(button)` for a button two walls deep.', right: 'The component in the middle has to pass it on with `exportparts`.' }
    ],
    say: [
      'Rules stop at the wall. Inherited values and CSS variables get through, and with part and slot I open more doors on purpose.',
      'What the page puts into the slot stays in the page. It is styled there, and I only show it.',
      'Ids count only on their own side. So label and field stand together, or the host itself is the field.',
      'I test by role and name, because a missing name cannot be seen.'
    ],
    follow: [
      ['What does a search engine see?', 'The content of the slots in any case, because it belongs to the page. What is in the shadow DOM only if it runs the JavaScript. So texts that matter belong in the slot.'],
      ['How do headings behave in it?', 'A screen reader reads both sides together. So an `<h2>` inside must fit the page. Better let the page bring the heading in the slot.'],
      ['When do you leave out the shadow DOM?', 'In our own app, with our own CSS. Then the wall mostly costs more than it brings.'],
      ['How do you do that with a whole design system?', 'The tokens as CSS variables at the page, a common stylesheet for all components, and few, named parts.'],
      ['How do you style a part two components deep?', 'The middle one passes it on with `exportparts`, with a new name if possible. For a single value a CSS variable is simpler, since it is inherited through all walls.'],
      ['When does the fallback content of a slot appear?', 'Only if really nothing is assigned. An empty element and, in the unnamed slot, even a line break count as content.']
    ],
    quiz: [
      ['What stops at the wall?', 'CSS rules and ids.'],
      ['What gets through?', 'Inherited values and CSS variables.'],
      ['Which line belongs to `:host { display: block }`?', '`:host([hidden]) { display: none }`'],
      ['To whom does the content in a slot belong?', 'To the page.'],
      ['Why does a label outside not find the input inside?', 'Because ids count only on their own side.'],
      ['What does `event.target` show outside?', 'The host.'],
      ['How many walls does `::part()` reach through?', 'One. For more, each layer has to pass it on with `exportparts`.']
    ],
    takeaways: [
      'The wall separates rules and ids.',
      'Variables, parts and slots are doors, and each one is a promise.',
      'Slot content stays in the page.',
      'Label and field on the same side.',
      'Test by role and name.'
    ],
    figures: [
      {
        id: 'wall', viewBox: '0 0 360 230', title: 'What gets through the wall',
        desc: 'Rules of the page and ids stop. Inherited values, variables, parts and slots get in.',
        caption: 'Red stops. Green gets through, the last two only if you allow it.',
        svg: `${[['CSS rules', 0], ['ids', 0], ['font, text colour', 1], ['variables', 1], ['part, slot', 1]].map(([n, ok], i) => B(4, 6 + i * 45, 146, 36, ok ? 'f-green' : 'f-red', n) + (ok ? A('M150 ' + (24 + i * 45) + ' H236') : L('M150 ' + (24 + i * 45) + ' H190'))).join('')}<rect class="f-grey" x="194" y="4" width="10" height="222" rx="3"/>${B(240, 96, 114, 126, 'f-yellow', 'inside', 'shadow DOM')}`
      }
    ],
    steppers: [
      {
        id: 'slot', viewBox: '0 0 360 180', title: 'Shown, not moved',
        desc: 'Page has h2 in info-card. Component has a frame with a slot. On the screen the h2 appears in the frame, but in the page it stays where it was.',
        svg: frames([[1, 'In the page there is an h2 between the tags.'], [2, 'The component brings a frame with an opening, the slot.'], [3, 'On the screen the heading appears in the opening. In the page it is still where it was.']].map(([n, t]) => [t, `${T(56, 18, 'page', 'd-dim d-small d-mid')}${B(4, 30, 106, 44, 'f-blue', 'h2', 'Delivery')}${n > 1 ? T(180, 18, 'component', 'd-dim d-small d-mid') + '<rect class="f-yellow" x="126" y="30" width="108" height="100" rx="8"/>' + B(138, 44, 84, 40, 'f-grey d-dash', 'slot') : ''}${n > 2 ? T(302, 18, 'on the screen', 'd-dim d-small d-mid') + '<rect class="f-yellow" x="248" y="30" width="108" height="100" rx="8"/>' + B(260, 44, 84, 40, 'f-blue', 'Delivery') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Does the field have a name?',
        intro: 'Where do label and input stand?',
        markup: `<div class="demo-controls"><label>Label <select class="fn-l"><option value="0">in the page</option><option value="1">in the shadow DOM</option></select></label><label>Input <select class="fn-i"><option value="1">in the shadow DOM</option><option value="0">in the page (slot)</option><option value="2">the host itself is the field</option></select></label></div><div class="demo-stage"><p>A screen reader says: <b class="fn-o"></b></p></div><p class="demo-readout fn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = +$('.fn-l').value, i = +$('.fn-i').value, ok = i === 2 ? l === 0 : l === i; G.put($('.fn-o'), ok ? '"Search, edit text"' : '"edit text"'); G.put($('.fn-r'), ok ? (i === 2 ? 'The host stands in the page, so the label finds it.' : 'Both are on the same side. The id is found.') : 'On the screen it looks the same. But nobody who cannot see it knows what belongs in the field.'); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'The exact words differ from one screen reader to another. What counts is whether the name is there.'
      },
      {
        title: 'Does the event get out?',
        intro: 'You send an event of your own.',
        markup: `<div class="demo-controls"><label>Sent from <select class="eo-f"><option value="0">an element inside</option><option value="1">the host (this)</option></select></label><label><input type="checkbox" class="eo-b" checked> bubbles</label><label><input type="checkbox" class="eo-c"> composed</label></div><div class="demo-stage"><p>heard at the host: <b class="eo-1"></b></p><p>heard further up in the page: <b class="eo-2"></b></p></div><p class="demo-readout eo-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = +$('.eo-f').value, b = $('.eo-b').checked, c = $('.eo-c').checked; const a = h || c, up = h ? b : b && c; G.put($('.eo-1'), a ? 'yes' : 'no'); G.put($('.eo-2'), up ? 'yes' : 'no'); G.put($('.eo-r'), h ? 'From the host it is already outside. composed does not matter any more.' : !c ? 'It ends at the wall. Nobody outside hears it, and there is no error message.' : b ? 'Through the wall and then upwards. Outside, event.target is the host.' : 'It reaches the host, but does not go any further up.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'The simplest rule: always send from this, with bubbles.'
      }
    ],
    prereqs: [['custom-element', 'what a web component is'], ['custom-element-lifecycle', 'when the browser calls'], ['accessibility-basics', 'names and roles']],
    related: ['custom-element', 'custom-element-lifecycle', 'accessibility-basics', 'custom-properties-tokens', 'web-components-production'],
    staff: [
      'Each door is a promise.',
      'Warn in development if a name is missing.',
      'Test the examples in the documentation.',
      'Form fields may stay without a wall.'
    ],
    sources: [
      ['MDN: Using shadow DOM', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM'],
      ['MDN: Using templates and slots', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_templates_and_slots'],
      ['MDN: ::part()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/::part'],
      ['MDN: ::slotted()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/::slotted'],
      ['MDN: ariaLabelledByElements', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaLabelledByElements'],
      ['Web platform features: reference target', 'https://web-platform-dx.github.io/web-features-explorer/features/referencetarget/'],
      ['W3C: Accessible name computation', 'https://www.w3.org/TR/accname-1.2/']
    ],
    portal: {
      good: ['Stops at the wall: rules and ids. Gets through: inherited values, CSS variables, ::part() for released places, slotted content (stays in the page, is styled there). :host and ::slotted lose against the page. :host { display: block } needs :host([hidden]) { display: none }.', 'A label in the page never finds an input in the shadow DOM: both inside, both in the page with a slot, or the host itself as the field (formAssociated). Outside, event.target and activeElement are the host; own events from inside need composed: true.'],
      code: { lang: 'js', tags: ['web components', 'accessibility'], src: "const sheet = new CSSStyleSheet();                              // one for all cards\nsheet.replaceSync(`\n  :host { display: block; }  :host([hidden]) { display: none; }\n  .card { border: 1px solid var(--card-line, #777); }           /* door 1: a value */\n  ::slotted(h2) { margin: 0; }                                  /* only direct children, the page wins */\n`);\nclass InfoCard extends HTMLElement {\n  constructor() {\n    super();\n    const root = this.attachShadow({ mode: 'open' });\n    root.adoptedStyleSheets = [sheet];\n    root.innerHTML = `<article class=\"card\">\n      <slot name=\"title\">No title</slot><slot></slot>\n      <button part=\"more\" type=\"button\">More</button></article>`;            // door 2: ::part(more)\n    root.querySelector('button').addEventListener('click', () =>\n      this.dispatchEvent(new CustomEvent('more', { bubbles: true })));\n  }\n}\ncustomElements.define('info-card', InfoCard);\n\n// <info-card><h2 slot=\"title\">Delivery</h2><p>In three days.</p></info-card>\n\n// WRONG: <label for=\"q\">Search</label><search-box>#shadow <input id=\"q\"></search-box>   -> no name\n// RIGHT: <search-frame><label for=\"q\">Search</label><input id=\"q\"></search-frame>       -> both in the page" }
    }
  });
})();
