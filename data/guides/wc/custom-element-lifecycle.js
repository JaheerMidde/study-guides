(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what the page does, which callback runs, attribute and property, listeners, a note.
  const fr = (page, call, attr, prop, n, note) => `${T(12, 20, 'the page', S)}${B(12, 28, 330, 44, gr, [page, M])}${T(12, 98, 'the browser calls', S)}${B(12, 106, 330, 44, call ? ye : no, [call || 'nobody', M])}${T(366, 20, 'attribute', S)}${B(366, 28, 104, 122, gr, [attr, 'd-bold'])}${T(485, 20, 'property', S)}${B(485, 28, 104, 122, prop === attr ? ok : bl, [prop, 'd-bold'])}${T(604, 20, 'listeners', S)}${B(604, 28, 104, 122, n ? ok : no, [String(n), 'd-bold'])}${T(12, 184, note)}`;

  registerGuide('custom-element-lifecycle', {
    schema: 2,
    id: 'custom-element-lifecycle', track: 'wc', order: 2, level: 'Medium',
    title: 'Custom element lifecycle, attributes vs properties, events and form-associated elements',
    concepts: ['web components', 'browser APIs', 'forms', 'events'],
    verified: '2026-12-26',
    goal: 'The barber Fergal has an online booking form. In it there is a field that no browser knows: "How short?", with minus and plus, in millimetres. By the end of this guide you will be able to build this field as `<cut-length>`, so that it behaves like a real `<input>`: it is sent along, can be compulsory, can be reset, and does not count twice when somebody moves it. For this you need to know **when** the browser calls you, and who is right if attribute and property say different things.',
    question: ['Explain the lifecycle of a custom element, and build an input that works in a form.'],
    ask: [
      'Is it to work in an ordinary `<form>`, without any JavaScript in the page?',
      'Which value counts if the attribute and the property differ?',
      'Who has to be told of a change, and also if the **code** changes the value?',
      'Should it have a shadow DOM?',
      'Is the element moved or taken out and put back in?'
    ],
    plain: 'Most candidates can list the four callbacks. What they want to hear is the reason behind each: why not in the constructor, why tidy up, why the property and the attribute are two things. And they are glad if somebody thinks of forms without being asked.',
    expects: [
      'Constructor: only the inside. Connected: work. Disconnected: tidy up.',
      '`connectedCallback` can come **several times**.',
      'Only names in `observedAttributes` are reported.',
      'Like `<input>`: the attribute is the start, the property is what counts now.',
      'Events only if a **person** changes something.',
      '`formAssociated` and `ElementInternals` for value, checking and role.',
      'The keyboard, and a name from the `<label>`.'
    ],
    words: [
      ['Callback', 'A method with a fixed name that the browser calls.'],
      ['Upgrade', 'A tag that is already in the page gets its class.'],
      ['Attribute', 'Text in the HTML.'],
      ['Property', 'A value on the object.'],
      ['Reflect', 'Keeping both the same, on purpose.'],
      ['observedAttributes', 'The list of attributes that you want to hear about.'],
      ['Form-associated', 'The form knows the element as a field.'],
      ['ElementInternals', 'The private connection to form and screen reader.'],
      ['Validity', 'Whether a field may be sent, and what the reason is if not.'],
      ['bubbles', 'The event also passes the parents.'],
      ['composed', 'The event may get out of the shadow DOM.'],
      ['AbortController', 'One switch that takes away many listeners at once.'],
      ['Spinbutton', 'The role of a field that one turns up and down.'],
      ['Microtask', 'Something that runs right after the present code.']
    ],
    prereqs: [
      ['custom-element', 'what a web component is'],
      ['html-forms', 'forms, FormData and checking'],
      ['dom-events', 'events and bubbling']
    ],
    analogy: {
      title: 'the new colleague in the salon',
      paras: [
        'Somebody new begins at Fergal\'s. At the **signing of the contract**, they do not cut hair yet: there is no chair and no customer. They only pack their bag. That is the constructor. On the **first day in the salon** they plug in the clippers and look who is waiting. That is `connectedCallback`. In the **evening** they unplug them. That is `disconnectedCallback`.',
        'If they are sent to the other branch, exactly this happens again: unplug here, plug in there. Whoever believes that there is only one first day leaves the clippers running here. And in between, notes come in: "The customer in chair two would like it shorter." These are the changed attributes. They read only the notes for which they have **signed up**.'
      ]
    },
    figures: [
      {
        id: 'calls', viewBox: '0 0 720 204', title: 'Which call comes when',
        desc: 'A line: constructor, attributeChanged for each attribute, connected. Then moving: disconnected, connected again. In between attributeChanged. At the end disconnected. Below each what belongs there.',
        caption: 'The order is measured: attributes are reported **before** `connectedCallback` when the tag stands in the HTML.',
        svg: `${[['constructor', 'only the inside', gr], ['attributeChanged', 'once for each', ye], ['connected', 'plug in', ok], ['disconnected', 'unplug', bad]].map(([a, b, f], i) => B(12 + i * 178, 24, 160, 58, f, [a, 'd-bold'], [b, 'd-small']) + (i < 3 ? A(`M${174 + i * 178} 53 H${186 + i * 178}`) : '')).join('')}<path class="d-arrow" d="M626 86 V124 H448 V88"/>${T(536, 144, 'moved: both, one after the other', S + ' d-mid')}${T(12, 178, 'Once in a lifetime: constructor. As often as you like: all the others.')}`
      },
      {
        id: 'two', viewBox: '0 0 720 196', title: 'Two values, as with every input',
        desc: 'On the left the attribute value equals 6, stands in the HTML, the start, counts when resetting. On the right the property value 12, what counts now, is sent along. An arrow from the attribute to the property: only as long as nobody has touched it. Reset goes back to the attribute.',
        caption: 'Try it in the console with any `<input>`: type something, and `getAttribute("value")` still says the old thing.',
        svg: `${B(12, 30, 250, 110, gr, ['attribute', 'd-bold'], ['value="6"', M], ['the start', 'd-small'])}${B(458, 30, 250, 110, ok, ['property', 'd-bold'], ['el.value === "12"', M], ['counts now, is sent', 'd-small'])}${A('M266 64 H452')}${T(359, 54, 'until somebody touches it', S + ' d-mid')}${A('M266 112 H452')}${T(359, 132, 'reset: back to the start', S + ' d-mid')}${T(12, 180, 'never back: whoever turns to 12 does not change the HTML', S)}`
      },
      {
        id: 'who', viewBox: '0 0 720 170', title: 'Who gets an event?',
        desc: 'Above: a person clicks plus, the value changes, input and change are sent. Below: code sets el.value to 12, the value changes, no event is sent. If one sent one, code and page could call each other for ever.',
        caption: 'Whoever sets the value already knows about it. This is how `<input>` does it too.',
        svg: `${[['a person clicks +', 'value: 9', 'input, change', ok], ['code: el.value = 12', 'value: 12', 'silence', gr]].map(([a, b, c, f], i) => B(12, 16 + i * 76, 230, 52, i ? gr : bl, [a, i ? M : 'd-bold']) + A(`M246 ${42 + i * 76} H282`) + B(290, 16 + i * 76, 160, 52, ye, [b, 'd-bold']) + A(`M454 ${42 + i * 76} H490`) + B(498, 16 + i * 76, 210, 52, f, [c, 'd-bold'])).join('')}`
      },
      {
        id: 'form', viewBox: '0 0 720 212', title: 'What ElementInternals connects',
        desc: 'In the middle cut-length. On the left the form: setFormValue gives the value, setValidity says whether it is allowed. On the right the screen reader: role spinbutton, ariaValueNow. Below the calls from the form: reset, disabled, restore.',
        caption: 'It is private: only the class holds it. So nobody outside can bend the role.',
        svg: `${B(270, 60, 180, 66, ye, ['&lt;cut-length&gt;', 'd-mono'], ['#internals', M])}${B(12, 16, 210, 66, bl, ['the form', 'd-bold'], ['value and validity', 'd-small'])}${B(498, 16, 210, 66, ok, ['the screen reader', 'd-bold'], ['role, value, limits', 'd-small'])}${A('M266 82 H228')}${A('M454 82 H492')}${T(12, 108, 'setFormValue("9")', M)}${T(12, 128, 'setValidity({ … })', M)}${T(498, 108, 'role = "spinbutton"', M)}${T(498, 128, 'ariaValueNow = "9"', M)}${B(12, 150, 696, 44, gr, ['the form calls back:  reset,  disabled,  restore after Back', 'd-small'])}`
      },
      {
        id: 'twice', viewBox: '0 0 720 180', title: 'Moved three times, one click',
        desc: 'Without tidying up: four listeners, one click makes 6 into 10. With tidying up: one listener, 6 becomes 7.',
        caption: 'The test with three moves is the quickest check whether an element tidies up.',
        svg: `${[['without tidying up', 4, '6 becomes 10', bad], ['with abort()', 1, '6 becomes 7', ok]].map(([a, n, r, f], j) => T(12, 46 + j * 80, a, 'd-bold') + [0, 1, 2, 3].map(i => B(190 + i * 76, 20 + j * 80, 66, 44, i < n ? f : no, [i < n ? 'listener' : '', 'd-small'])).join('') + A(`M498 ${42 + j * 80} H530`) + B(538, 20 + j * 80, 170, 44, f, [r, 'd-bold'])).join('')}${T(12, 172, 'one click on plus, step 1', S)}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 720 196', title: 'A day in the life of cut-length',
      desc: 'Seven frames. The HTML creates it with value 6. It is connected, three listeners. A person clicks plus: property 9, attribute stays 6. It is moved: three listeners off, three on. The attribute max changes. The form is reset: property 6 again. It is removed, no listeners.',
      svg: `<g class="step-frame" data-caption="Step 1: the browser reads the tag. First the constructor runs, then value is reported, because it stands on the list.">${fr('&lt;cut-length value="6"&gt;', 'constructor, attributeChanged', '6', '6', 0, 'It does not listen to anything yet.')}</g>
        <g class="step-frame" data-caption="Step 2: now it is in the page. Three listeners begin: minus, plus and the keyboard.">${fr('in the form', 'connected', '6', '6', 3, 'All three hang on one switch.')}</g>
        <g class="step-frame" data-caption="Step 3: a person clicks plus. The property changes, the attribute does not.">${fr('click on +', '', '6', '9', 3, 'Now input and change go out. The form already knows the 9.')}</g>
        <g class="step-frame" data-caption="Step 4: the page moves the field to another place. Out and in again, at once.">${fr('other.append(el)', 'disconnected, connected', '6', '9', 3, 'The 9 stays: it stands on the object and not in the listeners.')}</g>
        <g class="step-frame" data-caption="Step 5: somebody changes the attribute max. It stands on the list, so we are told.">${fr('setAttribute("max", "12")', 'attributeChanged: max', '6', '9', 3, 'title or class would not be reported.')}</g>
        <g class="step-frame" data-caption="Step 6: the form is reset. The browser calls formResetCallback, and the start counts again.">${fr('form.reset()', 'formReset', '6', '6', 3, 'Exactly for this, the attribute has kept the 6.')}</g>
        <g class="step-frame" data-caption="Step 7: the page takes the field away. One abort() removes all three listeners.">${fr('el.remove()', 'disconnected', '6', '6', 0, 'If somebody puts it back later, step 2 runs again.')}</g>`
    }],
    bigPicture: [
      'An ordinary function is called by you. A custom element is called by the **browser**, at moments that you do not choose. So the question is never only "what do I do?" but always "what is already there at this moment, and how often does it come?"',
      { figure: 'calls' },
      'The second half of the task is good manners. There are a hundred ways to build a field for millimetres. But everybody who writes forms has known for thirty years how a field behaves. If yours behaves in the same way, nobody has to read any instructions.'
    ],
    stepsIntro: [
      'We build `<cut-length>` step by step. At the end it stands in an ordinary form, with an ordinary label.'
    ],
    steps: [
      {
        title: 'only pack the bag in the constructor',
        body: [
          '`super()`, create the shadow DOM, prepare private fields. Nothing else. If somebody writes `document.createElement(\'cut-length\')`, there are neither attributes nor children nor a page at this moment. And the browser even throws an error if the constructor gives the tag attributes or children of its own.',
          'So `tabIndex` too comes only in the next step, because it writes an attribute.',
          'There is also a practical reason. If a framework creates a hundred such fields and throws ninety away again, a constructor that only packs its bag costs nothing. One that already loads something or listens to the window leaves ninety traces.'
        ]
      },
      {
        title: 'plug in and unplug',
        body: [
          'In `connectedCallback` three listeners begin. Each gets the same `signal`. In `disconnectedCallback` one `abort()` is enough, and all three are gone.',
          { stepper: 'day' },
          'Why such care? Because moving calls both. A sorted list, a dialog, a React page: elements are taken out and put in more often than one thinks.',
          { figure: 'twice' }
        ]
      },
      {
        title: 'keep attribute and property apart',
        body: [
          'We do it as `<input>` does. The attribute `value` is the **start**. The property `value` is what counts **now**. As soon as somebody has touched the field, the attribute no longer has a say, until the form is reset.',
          { figure: 'two' },
          'For `min`, `max`, `step` and `required` it is simpler. There nobody types anything, so we always read them from the attribute. Rule: settings live in the attribute, what the person enters lives in the property.'
        ]
      },
      {
        title: 'report only what a person does',
        body: [
          'A click on plus sends `input` and `change`, just as an ordinary field does. `el.value = 12` in the code sends nothing.',
          { figure: 'who' },
          'Do not send if nothing has changed. At 25 millimetres plus is at the end, and a fourth click is no news.',
          'And the order counts: first change the value, tell the form, draw, and only **then** send the event. Whoever listens will ask for `el.value` at once. If the old number is still there, the price on the right is one click behind, and somebody looks for the mistake in the wrong place.'
        ]
      },
      {
        title: 'join the form',
        body: [
          'Two lines open the door: `static formAssociated = true` and `this.attachInternals()`. From then on `<label for>`, `name`, `form.elements` and `<fieldset disabled>` work.',
          { figure: 'form' },
          'What is sent along is what you give to `setFormValue`. With `null`, the field is missing in the data, like an empty choice. With `setValidity` you say what is wrong and, as the third part, **where** the browser should show its message.'
        ]
      },
      {
        title: 'answer when the form calls',
        body: [
          '`formResetCallback`: back to the attribute. `formDisabledCallback`: comes also if a `<fieldset>` around it is switched off. `formStateRestoreCallback`: after Back, the browser hands the last value over again.',
          'Most examples on the web leave out these three. Then "Reset" empties all the fields except yours. That gets noticed in the first week.'
        ]
      },
      {
        title: 'think of keyboard, name and early values',
        body: [
          'The tag itself gets the focus, with the role `spinbutton`. Arrow keys do what plus and minus do. The two buttons are only for the mouse and are skipped by Tab. The name comes from the label, because the field and the label stand on the **same** side of the wall.',
          'A special case that hurts in frameworks: somebody sets `el.value = 9` **before** the class has loaded. Then a simple field lies on the object and covers our setter for ever. Three lines at the start of `connectedCallback` pick it up.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What belongs where' },
      { table: { title: 'The calls, and the usual mistake with each', head: ['Call', 'When', 'Belongs in it', 'Usual mistake'], rows: [['`constructor`', 'once', 'shadow DOM, private fields', 'reading attributes'], ['`connectedCallback`', 'each time it is put in', 'listeners, timers, drawing', 'believing that it comes once'], ['`disconnectedCallback`', 'each time it is taken out', 'stopping all of it', 'forgetting it'], ['`attributeChangedCallback`', 'for names on the list', 'drawing again', 'the name is missing on the list'], ['`formResetCallback`', 'when the form is reset', 'back to the start', 'does not exist'], ['`formDisabledCallback`', 'also through a fieldset', 'block the buttons', 'does not exist']] } },
      { h3: 'When several things change at once' },
      'If a page sets `min`, `max` and `value` one after the other, we draw three times. With one word and two buttons that does not matter. With a table it does. Then one only remembers "something has changed" and draws **once** afterwards: `if (!this.#waiting) { this.#waiting = true; queueMicrotask(() => { this.#waiting = false; this.#draw(); }); }`. This is also what Lit does. The price: right after `el.value = 12`, the old number is still on the screen until the present code has finished. So the test has to wait a moment.',
      { h3: 'Moving without unplugging' },
      'There is something new for moving: `parent.moveBefore(el, …)` moves an element without taking it out. For this there is `connectedMoveCallback`. If you write it, it is called **instead of** the pair. In October 2026, Chrome from 133 and Firefox from 144 could do this, but Safari could not yet. So do not rely on it. Whoever tidies up well does not need it.',
      { callout: { kind: 'staff', paras: ['A good last sentence: "I use `<input>` as the model for everything I am unsure about. Does it send an event when code sets the value? No. Does the attribute change while typing? No. So mine does not either." With it you have a justification for ten questions at once.'] } }
    ],
    staffIntro: 'A field of your own looks like an afternoon\'s work. What it costs shows only when others use it.',
    staffPoints: [
      { title: 'First ask whether an input is enough', body: [
        'For Fergal, `<input type="number" step="3">` would have been possible, or three radio buttons with pictures: short, medium, long. The browser already gives you keyboard, screen reader, language, checking and the right keypad on the phone. A field of your own has to earn all of this again. In a review I therefore ask first: "What can the ordinary one not do?" If the answer is "it looks different", CSS is mostly enough.'
      ] },
      { title: 'A list of twelve questions for each field', body: [
        'I have a list that every new field in our library has to pass: name from the label, Tab, arrows, required with message, reset, disabled through a fieldset, Back, value set early, moved, form without JavaScript, text at 200 %, high contrast. Half of it can be written as one test that is run for **all** fields. After that nobody argues any more about whether something is finished.'
      ] },
      { title: 'Decide in one place who holds the truth', body: [
        'The worst bugs in such elements come from three copies: the attribute, a private field, and the text on the screen. Each of them changes on its own. So one of them holds, for us `#value`, and the others follow in **one** method, `#draw`. Every way in, click, key, code, reset, goes through it. If you find a second place in a review that writes the text, you have found the next bug.'
      ] },
      { title: 'What the page may rely on', body: [
        'Write it into the documentation of the tag, in five lines: attributes, properties, events, slots, custom properties. And say what is **not** promised, for example the structure in the shadow DOM. Otherwise somebody reaches in with `el.shadowRoot.querySelector`, and your next improvement breaks their page. Whoever needs something from the inside should ask for it, then it becomes part of the contract.'
      ] }
    ],
    walks: [
      { label: 'cut-length.js: the whole field', lang: 'js',
        code: `// <label>How short? <cut-length name="mm" value="6" min="0" max="25" step="3" required></cut-length></label>
const css = \`
  :host { display: inline-flex; gap: 0.5em; align-items: center; border-radius: 0.5em; }
  :host([hidden]) { display: none; }
  :host(:focus-visible) { outline: 2px solid currentColor; outline-offset: 3px; }
  button { font: inherit; min-width: 2.75em; min-height: 2.75em; }
  output { min-width: 4em; text-align: center; }
\`;

export class CutLength extends HTMLElement {
  static formAssociated = true;                                         // I take part in forms
  static observedAttributes = ['value', 'min', 'max', 'step', 'required'];
  #internals = this.attachInternals(); #value = null; #touched = false; #stop; #out; #off = false;

  constructor() {                                                       // 1. only the inside
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = \`<style>\${css}</style><button type="button" tabindex="-1" aria-hidden="true">−</button><output></output><button type="button" tabindex="-1" aria-hidden="true">+</button>\`;
    this.#out = root.querySelector('output');
  }
  connectedCallback() {                                                 // 2. in the page: may come several times
    if (Object.hasOwn(this, 'value')) { const early = this.value; delete this.value; this.value = early; }     // set before the class was there
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    this.#stop = new AbortController();
    const { signal } = this.#stop, [less, more] = this.shadowRoot.querySelectorAll('button');
    less.addEventListener('click', () => this.#byHand(-1), { signal });
    more.addEventListener('click', () => this.#byHand(+1), { signal });
    this.addEventListener('keydown', event => {
      const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
      if (way) { event.preventDefault(); this.#byHand(way); }
    }, { signal });
    this.#draw();
  }
  disconnectedCallback() { this.#stop.abort(); }                        // 3. all three listeners at once
  attributeChangedCallback(name, old, now) {                            // 4. only names from the list
    if (name === 'value' && !this.#touched) this.#value = toNumber(now);
    this.#draw();
  }

  // Like <input>: the attribute is the start, the property is what counts now.
  get value() { return this.#value === null ? '' : String(this.#value); }
  set value(value) { this.#touched = true; this.#value = toNumber(value); this.#draw(); }           // code: no event
  get #min() { return toNumber(this.getAttribute('min')) ?? 0; }
  get #max() { return toNumber(this.getAttribute('max')) ?? 100; }

  formResetCallback() { this.#touched = false; this.#value = toNumber(this.getAttribute('value')); this.#draw(); }
  formDisabledCallback(off) { this.#off = off; this.#draw(); }          // also through <fieldset disabled>
  formStateRestoreCallback(state) { this.value = state; }               // after Back

  #byHand(way) {                                                        // the person: with events
    if (this.#off) return;
    const step = toNumber(this.getAttribute('step')) ?? 1, next = this.#value === null ? this.#min : this.#value + way * step;
    const kept = Math.min(this.#max, Math.max(this.#min, next)); if (kept === this.#value) return;
    this.value = kept;
    for (const type of ['input', 'change']) this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }
  #draw() {
    this.#out.textContent = this.#value === null ? 'not chosen' : \`\${this.#value} mm\`;
    Object.assign(this.#internals, { role: 'spinbutton', ariaValueNow: this.value || null, ariaValueText: this.#out.textContent, ariaValueMin: String(this.#min), ariaValueMax: String(this.#max) });
    for (const button of this.shadowRoot.querySelectorAll('button')) button.disabled = this.#off;
    this.#internals.setFormValue(this.#value === null ? null : this.value);
    const missing = this.hasAttribute('required') && this.#value === null;
    this.#internals.setValidity(missing ? { valueMissing: true } : {}, missing ? 'Please choose a length.' : '', this.#out);
  }
}
const toNumber = text => (text === null || text === '' || Number.isNaN(Number(text)) ? null : Number(text));
if (!customElements.get('cut-length')) customElements.define('cut-length', CutLength);`,
        notes: [
          'All ways to a new value end in `#draw`: click, key, code, reset, Back.',
          '`#byHand` calls the setter and only then sends the events. So whoever listens already sees the new value.',
          '`change` is not composed, as with the real one. It is sent by the tag itself, so it stands outside the wall already.',
          'The two buttons are `aria-hidden` and not reachable by Tab, because the tag itself is the spinbutton.'
        ] },
      { label: 'In the form, without any JavaScript of the page', lang: 'html',
        code: `<form action="/book" method="post">
  <label for="cut">How short on the sides?</label>
  <cut-length id="cut" name="sides" value="6" min="0" max="25" step="3" required></cut-length>

  <fieldset disabled>                              <!-- only with the full service -->
    <legend>Beard</legend>
    <label>Length <cut-length name="beard" value="9"></cut-length></label>
  </fieldset>

  <button>Book</button> <button type="reset">Start again</button>
</form>
<script type="module" src="/cut-length.js"></script>`,
        notes: [
          'Sent is `sides=6`. The beard is not sent, because its fieldset is switched off.',
          'If the script fails, there is only a gap. If the booking has to work even then, put an ordinary `<input>` into the tag and take it over.'
        ] },
      { label: 'cut-length.test.js: six checks', lang: 'js',
        code: `import 'element-internals-polyfill';                                    // jsdom 31 cannot do the form part by itself
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { CutLength } from './cut-length.js';

const page = html => { document.body.innerHTML = \`<form><label for="c">How short?</label>\${html}<button type="reset">Again</button></form>\`; return document.querySelector('cut-length'); };
const sent = () => Object.fromEntries(new FormData(document.querySelector('form')));
const shown = el => el.shadowRoot.querySelector('output').textContent;
beforeEach(() => { document.body.replaceChildren(); });

test('the order of the calls, also when the element is moved', () => {
  const log = [], note = name => { const old = Logged.prototype[name]; Logged.prototype[name] = function (...a) { log.push(name.replace('Callback', '') + (a[0] ? \`:\${a[0]}\` : '')); return old.apply(this, a); }; };
  class Logged extends CutLength { constructor() { super(); log.push('constructor'); } connectedCallback() { super.connectedCallback(); } disconnectedCallback() { super.disconnectedCallback(); } attributeChangedCallback(...a) { super.attributeChangedCallback(...a); } }
  ['connectedCallback', 'disconnectedCallback', 'attributeChangedCallback'].forEach(note); customElements.define('logged-length', Logged);
  document.body.innerHTML = '<div id="a"><logged-length value="6"></logged-length></div><div id="b"></div>'; const el = document.querySelector('logged-length');
  expect(log.splice(0)).toEqual(['constructor', 'attributeChanged:value', 'connected']);
  document.querySelector('#b').append(el); expect(log.splice(0)).toEqual(['disconnected', 'connected']);
  el.setAttribute('max', '9'); el.setAttribute('title', 'x'); el.remove(); expect(log).toEqual(['attributeChanged:max', 'disconnected']);
});
test('the attribute is the start, the property is what counts now', () => {
  const el = page('<cut-length id="c" name="mm" value="6"></cut-length>'); el.value = 12;
  expect([el.value, el.getAttribute('value'), shown(el), sent()]).toEqual(['12', '6', '12 mm', { mm: '12' }]);
  el.setAttribute('value', '3'); expect(el.value).toBe('12'); document.querySelector('form').reset(); expect([el.value, sent()]).toEqual(['3', { mm: '3' }]);
});
test('events come from the person, not from the code', async () => {
  const el = page('<cut-length id="c" name="mm" value="6" step="3" max="10"></cut-length>'), heard = vi.fn(); document.body.addEventListener('change', () => heard(el.value));
  el.value = 3; expect(heard).not.toHaveBeenCalled();
  const more = el.shadowRoot.querySelectorAll('button')[1]; for (let i = 0; i < 4; i++) await userEvent.click(more);
  expect(heard.mock.calls.flat()).toEqual(['6', '9', '10']);                                                        // the fourth click changes nothing
  el.focus(); await userEvent.keyboard('{ArrowDown}'); expect(el.value).toBe('7');
});
test('after three moves one click still counts once', async () => {
  const el = page('<cut-length id="c" value="6"></cut-length>'); for (let i = 0; i < 3; i++) document.body.append(el);
  await userEvent.click(el.shadowRoot.querySelectorAll('button')[1]); expect(el.value).toBe('7');
});
test('required, empty and disabled, as with an ordinary field', async () => {
  const el = page('<cut-length id="c" name="mm" required></cut-length>'), form = document.querySelector('form');
  expect([shown(el), sent(), form.checkValidity()]).toEqual(['not chosen', {}, false]); await userEvent.click(el.shadowRoot.querySelectorAll('button')[1]);
  expect([sent(), form.checkValidity()]).toEqual([{ mm: '0' }, true]);
});
test('a value that was set before the class was loaded is not lost', () => {
  const el = document.createElement('late-length'); el.value = 9; document.body.append(el);
  customElements.define('late-length', class extends CutLength {}); expect([el.value, shown(el)]).toEqual(['9', '9 mm']);
});`,
        notes: [
          'All six passed. jsdom 31.3 knows the callbacks, but not the form part of ElementInternals. For that we used the package `element-internals-polyfill` 3.0.2, so this part has not been tested on a real browser.',
          'The first test prints the exact order, for moving too.',
          'The fourth is the one with the three moves. Leave out `abort()` once and watch it fail.'
        ] },
      { label: 'Drawing once for many changes', lang: 'js',
        code: `  #waiting = false;
  #changed() {                                  // call this instead of #draw
    if (this.#waiting) return;
    this.#waiting = true;
    queueMicrotask(() => { this.#waiting = false; this.#draw(); });
  }`,
        notes: [
          'Whoever reads the text straight afterwards still sees the old one. In a test: `await Promise.resolve()`.',
          'Tell the form (`setFormValue`) at once all the same, because it may be sent in the same moment.'
        ] }
    ],
    demos: [
      {
        title: 'Who is called, and who is right?',
        intro: 'A real custom element with minus and plus. Use it, set it by code, move it, reset it. Below you can see what the browser calls.',
        markup: `<div class="demo-controls"><button type="button" class="cl-code">Code: value = 12</button><button type="button" class="cl-attr">Attribute: value="3"</button><button type="button" class="cl-move">Move it</button><button type="button" class="cl-reset">Reset</button></div><div class="demo-stage cl-two"><div class="cl-a"><p>Chair one</p></div><div class="cl-b"><p>Chair two</p></div></div><p>Attribute: <b class="cl-at"></b>, property: <b class="cl-pr"></b></p><p class="demo-readout cl-read" aria-live="polite"></p>`,
        css: '.cl-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cl-two>div{border:1px solid #64748b;border-radius:8px;padding:10px;min-height:90px}.cl-two demo-cut-length button{min-width:2.4em}.cl-two demo-cut-length b{display:inline-block;min-width:4em;text-align:center}',
        js(root, G) {
          const $ = s => root.querySelector(s); let log = [];
          if (!customElements.get('demo-cut-length')) customElements.define('demo-cut-length', class extends HTMLElement {
            static observedAttributes = ['value'];
            connectedCallback() { this.note('connected'); if (!this.firstChild) { const b = (t, n, w) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = t; e.setAttribute('aria-label', n); e.addEventListener('click', () => this.byHand(w)); return e; }; this.append(b('−', 'shorter', -3), document.createElement('b'), b('+', 'longer', 3)); } this.draw(); }
            disconnectedCallback() { this.note('disconnected'); }
            attributeChangedCallback(n, o, v) { this.note('attributeChanged: ' + n); if (!this.touched) this.now = v; this.draw(); }
            get value() { return this.now; } set value(v) { this.touched = true; this.now = String(v); this.draw(); }
            byHand(w) { const v = Math.min(24, Math.max(0, +this.now + w)); if (v === +this.now) { this.dispatchEvent(new CustomEvent('cl-end')); return; } this.value = v; this.dispatchEvent(new Event('change', { bubbles: true })); }
            reset() { this.note('formReset'); this.touched = false; this.now = this.getAttribute('value'); this.draw(); }
            note(t) { this.dispatchEvent(new CustomEvent('cl-note', { detail: t })); } draw() { const b = this.querySelector('b'); if (b) b.textContent = this.now + ' mm'; }
          });
          const el = document.createElement('demo-cut-length'); el.addEventListener('cl-note', e => log.push(e.detail));
          const tell = t => { G.put($('.cl-at'), el.getAttribute('value')); G.put($('.cl-pr'), el.value); G.put($('.cl-read'), t + ' ' + (log.length ? 'The browser called: ' + log.join(', then ') + '.' : 'The browser called nobody.')); log = []; };
          el.addEventListener('change', () => tell('A person changed it, so a change event went out.')); el.addEventListener('cl-end', () => tell('It is at the end. No change, so no event.'));
          $('.cl-code').addEventListener('click', () => { el.value = 12; tell('Set by code: no event.'); });
          $('.cl-attr').addEventListener('click', () => { const t = el.touched; el.setAttribute('value', '3'); tell(t ? 'The start has changed, but the field was touched already, so the property stays.' : 'Nobody has touched it yet, so the property follows.'); });
          $('.cl-move').addEventListener('click', () => { const b = el.parentNode === $('.cl-a'); $(b ? '.cl-b' : '.cl-a').append(el); tell('Moved to chair ' + (b ? 'two.' : 'one.')); });
          $('.cl-reset').addEventListener('click', () => { el.reset(); tell('Back to the start.'); });
          el.setAttribute('value', '6'); $('.cl-a').append(el); tell('Ready.');
        },
        read: 'First press the attribute button, then reset, then plus, then the attribute button again. The answer is a different one.'
      },
      {
        title: 'Where does this line belong?',
        intro: 'Eight lines from a custom element. In which method should each of them stand?',
        markup: `<div class="demo-stage"><p><code class="wl-q"></code></p><p class="wl-a"></p></div><div class="demo-controls wl-where"></div><div class="demo-controls"><button type="button" class="wl-next">Next line</button></div><p class="demo-readout wl-read" aria-live="polite"></p>`,
        css: '.wl-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), where = ['constructor', 'connectedCallback', 'disconnectedCallback', 'attributeChangedCallback'];
          const Q = [["this.attachShadow({ mode: 'open' })", 0, 'Once, and it needs nothing from the page.'], ["window.addEventListener('resize', …)", 1, 'It listens to something outside, so only while it is in the page.'], ['this.#stop.abort()', 2, 'What was plugged in is unplugged here.'], ["if (name === 'max') this.#draw()", 3, 'Only here do you hear about a changed attribute.'], ['this.tabIndex = 0', 1, 'It writes an attribute. In the constructor this is an error with createElement.'], ['clearInterval(this.#timer)', 2, 'Otherwise it ticks on, invisible.'], ['#value = null, a private field', 0, 'Fields are prepared together with the constructor.'], ['reading the children in the tag', 1, 'In the constructor there are often none yet. Even here, a slotchange event is safer.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.wl-q'), 'finished'); G.put($('.wl-a'), right + ' of 8 right.'); G.put($('.wl-read'), 'Pack, plug in, unplug, read notes.'); G.put($('.wl-next'), 'Once more'); return; } G.put($('.wl-next'), 'Next line'); G.put($('.wl-q'), Q[i][0]); G.put($('.wl-a'), ''); G.put($('.wl-read'), 'Line ' + (i + 1) + ' of 8.'); }
          G.put($('.wl-where'), ...where.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.wl-a'), Q[i][2]); G.put($('.wl-read'), (ok ? 'Yes, ' : 'No, ') + where[Q[i][1]] + '.'); }); return b; }));
          $('.wl-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.wl-read'), 'First choose a method.'); return; } i++; show(); }); show();
        },
        read: 'If you are unsure, ask: does this line need the page? Then not in the constructor.'
      }
    ],
    mistakes: [
      { wrong: 'Listeners in `connectedCallback`, and nothing in `disconnectedCallback`.', right: 'One `AbortController`, and `abort()` when leaving.' },
      { wrong: '`this.getAttribute(…)` in the constructor.', right: 'In `connectedCallback` or `attributeChangedCallback`.' },
      { wrong: 'Writing the value into the attribute with each click.', right: 'The attribute is the start. The property changes.' },
      { wrong: 'A `change` event when code sets the value.', right: 'Only if a person does it.' },
      { wrong: 'An `<input>` in the shadow DOM, and the hope that the form finds it.', right: '`formAssociated` and `setFormValue`.' },
      { wrong: 'No `formResetCallback`.', right: 'Without it, "Reset" skips your field.' },
      { wrong: 'Setting `role` and `aria-…` as attributes on one\'s own tag.', right: 'In `ElementInternals`, so the page can still override it.' }
    ],
    say: [
      'In the constructor I only build the inside. I work when the element is connected, and I tidy up when it leaves, because moving calls both.',
      'As with input: the attribute is the start, the property is what counts now.',
      'Events tell of what a person has done. If the code sets the value, it stays quiet.',
      'With formAssociated and ElementInternals my field is sent, checked and reset like any other.'
    ],
    follow: [
      ['Why not extend HTMLInputElement?', 'That exists: `class extends HTMLInputElement` and then `<input is="cut-length">`. One would inherit everything. But Safari has said for years that it will not build this, and it has kept to it. So it is only possible with a polyfill. My way round it is either an element of my own with `formAssociated`, as here, or a tag that is put around an ordinary `<input>` and only adds buttons. The second way also works without JavaScript.'],
      ['What does delegatesFocus do?', 'With `attachShadow({ mode: "open", delegatesFocus: true })`, the focus goes to the first thing inside that can take it as soon as somebody focuses the tag, for example by a click on its label. That is right if there is a real `<input>` inside. For us the tag itself is the field, so we do not need it. What one must not do is both at once, otherwise there are two stops for Tab.'],
      ['How does React deal with such a field?', 'React 19 sets a property if the element has one with this name, and otherwise an attribute. `value={6}` therefore goes to our setter, and `onchange={…}` or `oninput={…}` listens. Be careful: for custom elements, `onChange` does not have the special meaning that it has for inputs. And if React sets the value at each render, "touched" is true from the start, so after a reset React has to take care of the value itself. We did not try this part out here, so test it before you rely on it.'],
      ['How do you show an error message?', 'I leave the text to the form. `setValidity` with flags, text and a place is enough for the message of the browser. If the page wants to show messages of its own, it can read `el.validationMessage`, but only if my class passes it through: `get validationMessage() { return this.#internals.validationMessage }`, likewise `checkValidity` and `reportValidity`. These three belong in every field that is meant to look like a real one from outside. For looks there is `:invalid`, and better `:user-invalid`.'],
      ['When do you need a slotchange event?', 'If my element works with the children that the page puts in. In `connectedCallback` they are often not there yet, because the browser is still reading the HTML. A `<slot>` in my shadow DOM sends `slotchange` as soon as something is put in or taken out, the first time too. In the listener I read `slot.assignedElements()`. So I do not need a timer, which one often sees in old code, and it also works if somebody adds a child later.']
    ],
    quiz: [
      ['An element is moved with `append`. Which calls come?', 'disconnected, then connected.'],
      ['The person has set 12, the HTML says `value="6"`. What does `getAttribute("value")` return?', '6. The attribute is the start.'],
      ['`el.value = 12` in the code. Which event is sent?', 'None.'],
      ['`setAttribute("title", "x")`: does `attributeChangedCallback` come?', 'Only if `title` stands in `observedAttributes`.'],
      ['What is sent if you give `null` to `setFormValue`?', 'Nothing. The field is missing in the data.'],
      ['Why may the constructor not set `tabIndex`?', 'It would write an attribute, and that is not allowed when creating with `createElement`.'],
      ['One click counts four times. What was forgotten?', 'Taking away the listeners when the element was moved.']
    ],
    takeaways: [
      'Pack, plug in, unplug.',
      'Connected comes more than once.',
      'Attribute: the start. Property: now.',
      'Events only from people.',
      'formAssociated opens the door to the form.',
      'Think of reset, disabled and Back.',
      'One value holds, one method draws.',
      'Unsure? What does input do?'
    ],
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
      good: [
        'constructor: shadow DOM and fields only. connectedCallback: listeners with one AbortController signal; comes again after each move. disconnectedCallback: abort(). attributeChangedCallback: only names in observedAttributes, before connected when in the HTML.',
        'Like input: attribute = start, property = now; user actions send input/change, code does not. Form: static formAssociated, attachInternals, setFormValue, setValidity, formResetCallback, formDisabledCallback, formStateRestoreCallback; role via internals.'
      ],
      code: { lang: 'js', tags: ['web components', 'forms'], src: "class CutLength extends HTMLElement {\n  static formAssociated = true;                                  // the form knows me\n  static observedAttributes = ['value', 'required'];\n  #internals = this.attachInternals(); #value = null; #touched = false; #stop;\n\n  constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<button type=\"button\">+</button><output></output>'; }\n  connectedCallback() {                                          // again after each move\n    this.#stop = new AbortController();\n    this.shadowRoot.querySelector('button').addEventListener('click', () => {\n      this.value = Number(this.value) + 1;\n      this.dispatchEvent(new Event('change', { bubbles: true }));  // only for people\n    }, { signal: this.#stop.signal });\n    this.#draw();\n  }\n  disconnectedCallback() { this.#stop.abort(); }\n  attributeChangedCallback(name, old, now) { if (name === 'value' && !this.#touched) this.#value = now; this.#draw(); }\n\n  get value() { return this.#value ?? ''; }                      // what counts now\n  set value(v) { this.#touched = true; this.#value = String(v); this.#draw(); }\n  formResetCallback() { this.#touched = false; this.#value = this.getAttribute('value'); this.#draw(); }\n\n  #draw() {\n    this.shadowRoot.querySelector('output').textContent = this.value;\n    this.#internals.setFormValue(this.#value);\n    const missing = this.hasAttribute('required') && this.#value === null;\n    this.#internals.setValidity(missing ? { valueMissing: true } : {}, missing ? 'Please choose.' : '');\n  }\n}\ncustomElements.define('cut-length', CutLength);" }
    }
  });
})();
