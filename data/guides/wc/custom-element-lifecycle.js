(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-element-lifecycle', {
    schema: 3,
    id: 'custom-element-lifecycle',
    track: 'wc',
    order: 2,
    level: 'Medium',
    title: 'Custom element lifecycle, attributes vs properties, events and form-associated elements',
    concepts: ['web components', 'browser APIs', 'forms', 'events'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a custom element that behaves like a real `<input>`: it tidies up, sends its value with the form, and can be used with the keyboard.',
    ask: ['Is it to work in an ordinary `<form>`, without any JavaScript in the page?', 'Which value counts if the attribute and the property differ?', 'Who has to be told of a change, and also if the **code** changes the value?', 'Should it have a shadow DOM?', 'Is the element moved, or taken out and put back in?'],
    plain: 'In the last guide we wrote a small tag. Now it should become a proper form field: a number with plus and minus, `<number-step name="count">`. What must it do so that nobody notices that it is not built in?',
    start: {
      know: 'You have written a custom element with `connectedCallback` and an attribute.',
      need: 'Our model is always the real `<input>`. For each question ("when does it send an event?") look at what `<input>` does, and do the same.'
    },
    words: [
      ['Lifecycle', 'The moments from the creation to the removal of the element.'], ['Callback', 'A method that the browser calls at such a moment.'], ['AbortController', 'With it you end many listeners at once.'], ['Attribute', 'The start value, as text in the HTML.'], ['Property', 'The present value.'], ['Reflect', 'Writing a property back into the attribute.'], ['formAssociated', 'Says that the element belongs to forms.'], ['ElementInternals', 'The connection to the form and to screen readers.'], ['Validity', 'Whether the value is allowed, and the message for it.'], ['spinbutton', 'The role for a number with plus and minus.'], ['composed', 'The event gets out of the shadow DOM.'],
      ['slotchange', 'Event of a slot: its content has changed.'],
      ['adoptedCallback', 'Runs when an element moves into another document.']
    ],
    big: [
      { figure: 'line' },
      { ordered: ['Constructor: only build the inside.', 'Connected: begin. Disconnected: stop.', 'Keep start value and present value apart.', 'Report only what a person does.', 'Join the form.', 'Think of keyboard and name.'] }
    ],
    lesson: [
      {
        title: 'The moments of an element',
        body: [
          { word: ['Lifecycle', 'The browser calls your methods at fixed moments:'] },
          { word: ['Callback', 'You do not call any of them yourself.'] },
          { table: { title: 'What belongs where?', head: ['Moment', 'Do here', 'Not here'], rows: [['`constructor`', 'create the shadow DOM', 'read attributes, look at children'], ['`connectedCallback`', 'draw, listeners, timers', ''], ['`disconnectedCallback`', 'stop everything', ''], ['`attributeChangedCallback`', 'take over the new value', 'slow work']] } },
          { play: { id: 'order', title: 'Try it: in which order?', height: 170, run: true, html: "<div id=\"a\"></div><div id=\"b\"></div>\n<button id=\"move\">Move to B</button> <button id=\"gone\">Remove</button>\n<pre id=\"log\"></pre>\n\n<script>\nconst log = text => { document.getElementById('log').textContent += text + '\\n'; };\nclass LogBox extends HTMLElement {\n  static observedAttributes = ['value'];\n  constructor() { super(); log('constructor'); }\n  connectedCallback() { log('connected'); }\n  disconnectedCallback() { log('disconnected'); }\n  attributeChangedCallback(name, before, now) { log('attribute ' + before + ' to ' + now); }\n}\ncustomElements.define('log-box', LogBox);\n\nconst box = document.createElement('log-box');\nbox.setAttribute('value', '3');\ndocument.getElementById('a').append(box);\nmove.onclick = () => b.append(box);\ngone.onclick = () => box.remove();\n</script>", task: 'Click "Move". Which two lines appear? Why is that important for a timer?' } },
          { think: { q: 'What happens if you register listeners in `connectedCallback` and never remove them?', a: 'After moving three times they are registered three times, and one click counts three.' } }
        ]
      },
      {
        title: 'Two more moments, and the order of all',
        body: [
          'Four callbacks you know. Two more things can happen to an element:',
          { word: ['adoptedCallback', 'The element is moved into **another document**, for example from the page into an `<iframe>`, with `document.adoptNode(el)`. Rare. You need it if you use styles made with `new CSSStyleSheet()`, since these belong to one document.'] },
          { word: ['slotchange', 'Not a callback but an **event** of the `<slot>`. It comes when someone adds or removes content. Also once at the beginning, if there is content.'] },
          { lines: { title: 'React to content', lang: 'js', rows: [
            ["this.#slot.addEventListener('slotchange', () => {", 'Also runs at the beginning. So you do not need to count separately in `connectedCallback`.'],
            ['  const items = this.#slot.assignedElements({ flatten: true });', 'The elements that are in the slot now. `flatten`: also through a slot in a slot.'],
            ['  this.#count.textContent = `${items.length} entries`;', 'Use them.'],
            ['});', 'The end.']
          ] } },
          'Beware: `slotchange` only reports that elements come or go. If the **text** inside an element changes, nothing comes. For that there is the `MutationObserver`.',
          'Now the question that costs the most time in practice: you have a list and entries, both custom elements. Which one is ready first?',
          { play: { id: 'order2', title: 'Try it: parent and child', task: 'Swap the two `define` lines. When does the parent see finished children?', js: "const log = [];\nfunction upgradeAll(tree, order) {                    // defined later, for HTML that is already there\n  for (const name of order) walk(tree, el => { if (el.tag === name) log.push(`${name} connected, children: ${el.children.map(c => c.ready ? 'ready' : 'NOT ready').join(', ') || '-'}`), el.ready = true; });\n}\nfunction walk(el, visit) { visit(el); el.children.forEach(c => walk(c, visit)); }\nconst tree = () => ({ tag: 'my-list', children: [{ tag: 'my-item', children: [] }, { tag: 'my-item', children: [] }] });\nlog.push('define list first:'); upgradeAll(tree(), ['my-list', 'my-item']);\nlog.push('define item first:'); upgradeAll(tree(), ['my-item', 'my-list']);\nconsole.log(log.join('\\n'));" } },
          'And there is a third case. If the class is known **before** the HTML is read, `connectedCallback` of the list runs at its opening tag. At that time it has **no children at all** yet!',
          'So never rely on children in `connectedCallback`. Two ways are safe: `slotchange`, or the child reports itself to its parent with an event when it is ready.',
          { think: { q: 'In `connectedCallback` you count the children and get 0, but there are three in the HTML. Why?', a: 'The browser was still reading. The callback runs at the opening tag. Use `slotchange`.' } }
        ]
      },
      {
        title: 'Begin and stop with one sign',
        body: [
          { word: ['AbortController', 'Do not remember each listener separately. Give all of them the same signal:'] },
          { lines: { title: 'Tidy up in one line', lang: 'js', rows: [
            ['connectedCallback() {', 'Runs each time the element comes into the page, also after moving.'],
            ['  this.#stop = new AbortController();', 'A new one each time.'],
            ['  const { signal } = this.#stop;', 'Take the sign out. All listeners get the same one.'],
            ["  this.#plus.addEventListener('click', this.#up, { signal });", 'Inside the element: the plus button.'],
            ["  window.addEventListener('resize', this.#fit, { signal });", 'Outside: this one would stay for ever without tidying up.'],
            ['}', 'The end of `connectedCallback()`.'],
            ['disconnectedCallback() {', 'Runs when the element leaves the page.'],
            ['  this.#stop.abort();', 'All listeners are gone.'],
            ['}', 'The end of `disconnectedCallback()`.']
          ] } },
          'Listeners on elements **inside** your shadow DOM may also be registered in the constructor. They disappear together with it. It becomes dangerous with `window`, `document` and timers.',
          { think: { q: 'Why a new `AbortController` with each connect?', a: 'Once aborted, it stays aborted. After moving, no listener would register any more.' } }
        ]
      },
      {
        title: 'Attribute and property',
        body: [
          { word: ['Attribute', 'With `<input value="3">` the attribute is the **start value**. If someone types 7, the attribute still says 3.'] },
          { word: ['Property', '`input.value` is the **present** value: 7. This is what the form sends.'] },
          { play: { id: 'input', title: 'Try it with a real input', height: 150, run: true, html: "<form><input id=\"field\" value=\"3\"> <button type=\"reset\">Reset</button></form>\n<p>attribute: <b id=\"at\"></b>, property: <b id=\"pr\"></b></p>\n\n<script>\nfunction show() {\n  at.textContent = field.getAttribute('value');\n  pr.textContent = field.value;\n}\nfield.addEventListener('input', show);\nfield.form.addEventListener('reset', () => setTimeout(show));\nshow();\n</script>", task: 'Type something. Then press Reset. Where does the browser get the old value from?' } },
          'We do it in the same way: as long as nobody has changed anything, the attribute counts. Afterwards the property.',
          { word: ['Reflect', 'Some properties, on the other hand, are written back into the attribute, for example `disabled`. This is useful if CSS is to see it: `number-step[disabled]`.'] },
          { think: { q: 'Why not write the present value into the attribute with each click?', a: 'Then the start value would be lost, and "Reset" would no longer know where to go back to.' } }
        ]
      },
      {
        title: 'When does it send an event?',
        body: [
          'Look at `<input>` again: if a **person** changes something, it sends `input` and `change`. If your **code** writes `field.value = 5`, it stays silent.',
          'We do it exactly the same way. Otherwise there may be circles: the page sets the value, the element reports it, the page sets it again …',
          { lines: { title: 'Two ways to the value', lang: 'js', rows: [
            ['set value(next) { this.#value = String(next); this.#draw(); }', 'From code: silent.'],
            ['#step(by) {', 'From a person:'],
            ['  this.value = Number(this.value) + by;', 'Change the value over the ordinary way. This draws but does not report.'],
            ["  this.dispatchEvent(new Event('change', { bubbles: true }));", 'Report it.'],
            ['}', 'The end of `#step(by)`.']
          ] } },
          { word: ['composed', 'We send from `this`, that is, from outside the shadow DOM. If something **inside** should be heard outside, it needs `composed: true`.'] },
          { demo: 0 },
          { think: { q: 'Why call the event `change` and not `number-step-changed`?', a: 'Because every page already knows it. Existing code that listens for `change` in the whole form then works at once.' } }
        ]
      },
      {
        title: 'Join the form',
        body: [
          'An `<input>` in a shadow DOM is invisible for the form outside. So the element itself must register:',
          { word: ['formAssociated', 'One static line says: I belong to forms.'] },
          { word: ['ElementInternals', '`this.attachInternals()` gives you the connection. With it you hand over the value:'] },
          { lines: { title: 'The connection', lang: 'js', rows: [
            ['static formAssociated = true;', 'Says to the browser: "I am a field of a form."'],
            ['#internals = this.attachInternals();', 'The connection to the form and to screen readers. Only allowed once per element.'],
            ['this.#internals.setFormValue(this.#value);', 'This is sent under the `name`.'],
            ["this.#internals.setValidity({ valueMissing: true }, 'Please choose.');", 'Not allowed, with the reason.'],
            ['this.#internals.setValidity({});', 'All right again.']
          ] } },
          { word: ['Validity', 'If the value is not allowed, the browser stops the sending and shows your text, as with `required`.'] },
          { stepper: 'form' },
          'And the form calls, too: `formResetCallback()` on Reset, `formDisabledCallback(disabled)` when the surrounding `<fieldset>` is disabled.',
          { think: { q: 'You forget `formResetCallback`. Who notices it?', a: 'The person who presses "Reset": all fields jump back, only yours does not.' } }
        ]
      },
      {
        title: 'Keyboard and name',
        body: [
          { word: ['spinbutton', 'Screen readers must know what it is. Role and value are set on the internals, not as attributes. So the page may still change them:'] },
          { lines: { title: 'for screen readers and the keyboard', lang: 'js', rows: [
            ['// in the constructor', 'This runs once, when the element is created.'],
            ['this.#internals.role = \'spinbutton\';', 'The role: a field for numbers with "up" and "down". Screen readers announce it like this.'],
            ['// when drawing', 'This runs at each drawing.'],
            ['this.#internals.ariaValueNow = this.value;', 'The current number for screen readers.'],
            ['// when connecting', 'This runs when the element is put into the page.'],
            ['if (!this.hasAttribute(\'tabindex\')) this.tabIndex = 0;', 'Make it reachable with the Tab key, unless the page has already decided about it.'],
            ['this.addEventListener(\'keydown\', event => {', 'Listen to the keyboard.'],
            ['  const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];', 'Up means plus 1, down means minus 1. Other keys give `undefined`.'],
            ['  if (!by) return;', 'Another key: do nothing.'],
            ['  event.preventDefault();', 'The page should not scroll at the same time.'],
            ['  this.#step(by);', 'Change the number.'],
            ['}, { signal });', 'The signal removes the listener when the element is taken out of the page.']
          ] } },
          'A `<label for="count">` also works, because the element is form-associated. Then a click on the text goes to your element.',
          { demo: 1 },
          'And before you begin: is not a real `<input type="number">` with two buttons beside it enough? Then you get all of this for free. In the interview say this **first**.',
          { think: { q: 'The two buttons inside: should you reach them with Tab?', a: 'No, `tabindex="-1"`. The whole element is **one** field with one stop. The arrow keys do the rest.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Values that come too early', body: [
        'If the page sets `element.value = 5` **before** the class has been loaded, this is an ordinary property that covers your `set value`. In `connectedCallback` you can pick it up: remember it, `delete this.value`, set it again.'
      ] },
      { title: 'moveBefore', body: [
        'Newer browsers can move an element without disconnecting it: `parent.moveBefore(element, null)`. If you write a `connectedMoveCallback`, only this is called. Do not rely on it yet.'
      ] },
      { title: 'Going back in the browser', body: [
        '`formStateRestoreCallback(state)` gives you the value back that the browser has remembered, for example after "Back".'
      ] },
      { title: 'Extending <input>?', body: [
        '`class X extends HTMLInputElement` with `is="…"` exists, but not in Safari. So you build an element of your own, or one that is put around a real `<input>`.'
      ] }
    ],
    walk: [
      'The finished field. About sixty lines, and for each one `<input>` was the model:',
      { code: { label: 'number-step.js', lang: 'js', src: "class NumberStep extends HTMLElement {\n  static formAssociated = true;\n  static observedAttributes = ['value', 'required'];\n  #internals = this.attachInternals();\n  #value = null;\n  #touched = false;\n  #stop;\n\n  constructor() {\n    super();\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <button type=\"button\" tabindex=\"-1\" data-by=\"-1\">-</button>\n      <output></output>\n      <button type=\"button\" tabindex=\"-1\" data-by=\"1\">+</button>`;\n    this.#internals.role = 'spinbutton';\n  }\n\n  connectedCallback() {\n    this.#stop = new AbortController();\n    const { signal } = this.#stop;\n    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;\n    this.shadowRoot.addEventListener('click', event => {\n      const by = Number(event.target.dataset?.by);\n      if (by) this.#step(by);\n    }, { signal });\n    this.addEventListener('keydown', event => {\n      const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];\n      if (!by) return;\n      event.preventDefault();\n      this.#step(by);\n    }, { signal });\n    this.#draw();\n  }\n  disconnectedCallback() { this.#stop.abort(); }\n\n  attributeChangedCallback(name, before, now) {\n    if (name === 'value' && !this.#touched) this.#value = now;\n    this.#draw();\n  }\n\n  get value() { return this.#value ?? ''; }\n  set value(next) {\n    this.#touched = true;\n    this.#value = String(next);\n    this.#draw();\n  }\n\n  formResetCallback() {\n    this.#touched = false;\n    this.#value = this.getAttribute('value');\n    this.#draw();\n  }\n\n  #step(by) {\n    this.value = Number(this.value) + by;\n    this.dispatchEvent(new Event('input', { bubbles: true }));\n    this.dispatchEvent(new Event('change', { bubbles: true }));\n  }\n\n  #draw() {\n    this.shadowRoot.querySelector('output').textContent = this.value || '0';\n    this.#internals.ariaValueNow = this.value || '0';\n    this.#internals.setFormValue(this.#value);\n    const missing = this.hasAttribute('required') && this.#value === null;\n    this.#internals.setValidity(missing ? { valueMissing: true } : {}, missing ? 'Please choose a number.' : '');\n  }\n}\ncustomElements.define('number-step', NumberStep);" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['#value = null;', '`null`: nothing chosen. Then nothing is sent, and `required` complains.'],
        ['if (name === \'value\' && !this.#touched)', 'The attribute counts only until someone has changed something.'],
        ['type="button"', 'Otherwise the buttons might send the form.'],
        ['#step(by)', 'Only this way sends events.']
      ] } },
      { code: { label: 'use, without any JavaScript in the page', lang: 'html', src: "<form>\n  <label for=\"count\">How many?</label>\n  <number-step id=\"count\" name=\"count\" value=\"1\" required></number-step>\n  <button>Order</button>\n  <button type=\"reset\">Reset</button>\n</form>" } }
    ],
    mistakes: [
      { wrong: 'Listeners in `connectedCallback`, and nothing in `disconnectedCallback`.', right: 'One `AbortController`, and `abort()` when leaving.' },
      { wrong: 'Writing the value into the attribute with each click.', right: 'The attribute is the start. The property changes.' },
      { wrong: 'A `change` event when code sets the value.', right: 'Only if a person does it.' },
      { wrong: 'An `<input>` in the shadow DOM, and the hope that the form finds it.', right: '`formAssociated` and `setFormValue`.' },
      { wrong: 'No `formResetCallback`.', right: 'Without it, Reset skips your field.' },
      { wrong: 'Counting the children in `connectedCallback`.', right: 'When the HTML is just being read, there are none yet. Listen to `slotchange`.' }
    ],
    say: [
      'In the constructor I only build the inside. I begin when the element is connected, and I tidy up when it leaves, because moving calls both.',
      'As with input: the attribute is the start, the property is what counts now.',
      'Events tell of what a person has done. If the code sets the value, it stays silent.',
      'With formAssociated and ElementInternals my field is sent, checked and reset like any other.'
    ],
    follow: [
      ['How do you show an error message?', 'With `setValidity(…, text)` the browser shows it when sending. If I want to show it myself, I style with `:state()` or `:invalid` and put the text beside the field.'],
      ['How does React deal with such a field?', 'From version 19 on React sets properties on foreign elements and accepts events. Before that one had to take a ref.'],
      ['What does delegatesFocus do?', 'If there is a real `<input>` in the shadow DOM, focusing the element goes on to it. We do not need it, because our element itself is the field.'],
      ['Would you build it like this at all?', 'First I would check whether an `<input type="number">` with two buttons is enough. This here is worth it for something that does not exist in HTML.'],
      ['Parent and child are both custom elements. Which one is ready first?', 'It depends on the order of `define` and on whether the HTML was already there. So I do not rely on it: `slotchange` in the parent, or the child reports by event.']
    ],
    quiz: [
      ['What happens when an element is moved?', '`disconnectedCallback`, then `connectedCallback`.'],
      ['Which value does Reset take?', 'The one in the attribute.'],
      ['Does `element.value = 5` send a `change` event?', 'No, only actions of people do.'],
      ['What does `formAssociated` do?', 'The element belongs to the form: value, checking, reset, label.'],
      ['How do you hand the value to the form?', '`internals.setFormValue(value)`'],
      ['How many Tab stops does our field have?', 'One. The arrow keys change the number.'],
      ['Does `slotchange` come when the text of an element in the slot changes?', 'No. Only when elements or text nodes come or go directly in the slot. For text inside there is `MutationObserver`.']
    ],
    takeaways: [
      'The model is always `<input>`.',
      'Connected begins, disconnected stops.',
      'Attribute: start. Property: now.',
      'Only people trigger events.',
      '`formAssociated` and `ElementInternals` join the form.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 190', title: 'The life of an element',
        desc: 'constructor, connected, then changes of attributes, disconnected. Moving goes from disconnected back to connected.',
        caption: 'The way back is the reason why tidying up is so important.',
        svg: `${B(2, 12, 106, 50, 'f-grey', 'constructor', 'build')}${A('M108 37 H124')}${B(128, 12, 94, 50, 'f-green', 'connected', 'begin')}${A('M222 37 H238')}${B(242, 12, 116, 50, 'f-red', 'disconnected', 'stop')}${B(123, 116, 104, 50, 'f-blue', 'attribute', 'take over')}${A('M165 116 V66')}${L('M300 62 V90 H200')}${A('M200 90 V66')}${T(290, 108, 'moved', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'form', viewBox: '0 0 360 200', title: 'Between the field and the form',
        desc: 'Field gives value and validity to internals. Form sends count=2. Reset calls formResetCallback.',
        svg: frames([[1, 'Someone clicks plus. The field hands its value to the internals.'], [2, 'On sending, the form asks all its fields. Ours answers with count = 2.'], [3, 'On Reset the form calls formResetCallback. The field goes back to its attribute.']].map(([n, t]) => [t, `${B(6, 60, 104, 56, 'f-yellow', 'field', n === 3 ? 'back to 1' : 'value 2')}${B(134, 60, 92, 56, 'f-blue', 'internals')}${B(250, 60, 104, 56, 'f-green', 'form')}${n < 3 ? A('M110 88 H130') : ''}${n === 2 ? A('M226 88 H246') + T(302, 146, 'count=2', 'd-bold d-mid') : ''}${n === 3 ? L('M302 60 V28 H58') + A('M58 28 V56') + T(180, 20, 'formResetCallback', 'd-dim d-small d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Does it send an event?',
        intro: 'What would a real input do?',
        markup: `<div class="demo-stage"><b class="se-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Yes</button><button type="button" data-a="0">No</button><button type="button" class="se-n">Next</button></div><p class="demo-readout se-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Someone clicks plus', 1, 'A person has changed something.'], ['The page writes field.value = 5', 0, 'The page knows it already, it did it itself.'], ['Someone presses the arrow key', 1, 'Also a person.'], ['The attribute value is changed', 0, 'That is the start value, and code did it.'], ['Someone presses Reset', 0, 'The form sends reset. The single fields stay silent.']]; let at = 0;
          function draw() { G.put($('.se-q'), Q[at][0]); G.put($('.se-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.se-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It does. ' : 'It does not. ')) + w); });
          $('.se-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The rule: anyone who did it does not have to be told.'
      },
      {
        title: 'What is still missing?',
        intro: 'Tick what your field can do.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wm" data-t="The number is not sent with the form."> setFormValue</label><label><input type="checkbox" class="wm" data-t="Reset skips the field."> formResetCallback</label><label><input type="checkbox" class="wm" data-t="Nobody can use it without a mouse."> tabindex and arrow keys</label><label><input type="checkbox" class="wm" data-t="A screen reader does not say what it is."> role spinbutton</label><label><input type="checkbox" class="wm" data-t="After moving it counts twice."> tidying up</label></div><div class="demo-stage"><b class="wm-o"></b></div><p class="demo-readout wm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.wm')];
          function draw() { const miss = I.filter(i => !i.checked); G.put($('.wm-o'), (I.length - miss.length) + ' of ' + I.length); G.put($('.wm-r'), miss.length ? 'Someone will notice: ' + miss[0].dataset.t : 'Now it behaves like a real field.'); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'This list is the price of an own form field. That is why you first ask whether a real one is enough.'
      }
    ],
    prereqs: [['custom-element', 'what a web component is'], ['html-forms', 'forms, FormData and checking'], ['dom-events', 'events and bubbling']],
    related: ['custom-element', 'shadow-dom-slots-a11y', 'html-forms', 'otp-input', 'web-components-production'],
    staff: [
      'First ask whether an input is enough.',
      'One list of questions for every field.',
      'Keep the truth in one place.',
      'Write down what is not promised.'
    ],
    sources: [
      ['MDN: Using custom elements', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements'],
      ['MDN: ElementInternals', 'https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals'],
      ['web.dev: More capable form controls', 'https://web.dev/articles/more-capable-form-controls'],
      ['HTML Standard: custom elements', 'https://html.spec.whatwg.org/multipage/custom-elements.html'],
      ['WAI-ARIA: Spinbutton pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/'],
      ['MDN: Element.moveBefore()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore']
    ],
    portal: {
      good: ['constructor: shadow DOM and fields only. connectedCallback: listeners with one AbortController signal; comes again after each move. disconnectedCallback: abort(). attributeChangedCallback: only names in observedAttributes, before connected when in the HTML.', 'Like input: attribute = start, property = now; user actions send input/change, code does not. Form: static formAssociated, attachInternals, setFormValue, setValidity, formResetCallback, formDisabledCallback, formStateRestoreCallback; role via internals.'],
      code: { lang: 'js', tags: ['web components', 'forms'], src: "class NumberStep extends HTMLElement {\n  static formAssociated = true;                                  // the form knows me\n  static observedAttributes = ['value', 'required'];\n  #internals = this.attachInternals(); #value = null; #touched = false; #stop;\n\n  constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<button type=\"button\">+</button><output></output>'; }\n  connectedCallback() {                                          // again after each move\n    this.#stop = new AbortController();\n    this.shadowRoot.querySelector('button').addEventListener('click', () => {\n      this.value = Number(this.value) + 1;\n      this.dispatchEvent(new Event('change', { bubbles: true }));  // only for people\n    }, { signal: this.#stop.signal });\n    this.#draw();\n  }\n  disconnectedCallback() { this.#stop.abort(); }\n  attributeChangedCallback(name, before, now) { if (name === 'value' && !this.#touched) this.#value = now; this.#draw(); }\n\n  get value() { return this.#value ?? ''; }                      // what counts now\n  set value(v) { this.#touched = true; this.#value = String(v); this.#draw(); }\n  formResetCallback() { this.#touched = false; this.#value = this.getAttribute('value'); this.#draw(); }\n\n  #draw() {\n    this.shadowRoot.querySelector('output').textContent = this.value;\n    this.#internals.setFormValue(this.#value);\n    const missing = this.hasAttribute('required') && this.#value === null;\n    this.#internals.setValidity(missing ? { valueMissing: true } : {}, missing ? 'Please choose.' : '');\n  }\n}\ncustomElements.define('number-step', NumberStep);" }
    }
  });
})();
