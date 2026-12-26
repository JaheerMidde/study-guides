(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what runs, what the registry knows, what the visitor sees, a note.
  const fr = (run, reg, see, k, note) => `${T(12, 20, 'what runs', S)}${B(12, 28, 330, 46, run ? ye : no, [run || 'nothing', M])}${T(12, 100, 'the browser\'s list of names', S)}${B(12, 108, 330, 46, reg ? ok : no, [reg ? 'open-sign: class OpenSign' : 'open-sign: unknown', M])}${T(366, 20, 'what the visitor sees', S)}${B(366, 28, 342, 126, k, ...see.map((s, i) => [s, i ? 'd-text' : 'd-bold']))}${T(12, 184, note)}`;

  registerGuide('custom-element', {
    schema: 2,
    id: 'custom-element', track: 'wc', order: 1, level: 'Medium',
    title: 'What is a web component?',
    concepts: ['browser APIs', 'styling', 'web components'],
    verified: '2026-12-26',
    goal: 'The florist Ysolde has three websites: a home page made with a website builder, an order page in React, and an entry on the page of the weekly market. On all three there should be the same little sign: "Open" or "Closed", right to the minute. By the end of this guide you will be able to write this sign once, as a tag of your own, and say what it is made of, how data gets in and out, and when a React component would be the better choice.',
    question: ['What is a web component, and when would you use one?'],
    ask: [
      'Should it work in **several** frameworks, or only in one app?',
      'Who uses it: our team, other teams, strangers?',
      'Should the page\'s CSS get in, or stay outside?',
      'Does it have to show something before JavaScript has loaded?',
      'Does it take part in a form?'
    ],
    plain: 'They want to know whether you can separate three things that are often thrown together: a tag of your own, a protected inside, and a framework. And whether you know when all of this is **not** worth it.',
    expects: [
      '"A tag of your own that the browser understands, without any framework."',
      'The parts: custom element, shadow DOM, template and slot. Each is optional apart from the first.',
      'Data in: attributes, properties, slots, custom properties.',
      'Data out: events.',
      'That tidying up belongs in `disconnectedCallback`.',
      'An honest "inside one React app I would not do it".'
    ],
    words: [
      ['Custom element', 'A tag of your own with a class behind it.'],
      ['Registry', 'The list in which the browser looks up which class belongs to a name.'],
      ['Upgrade', 'A tag that was already there gets its class afterwards.'],
      ['Shadow DOM', 'A protected inside. The page\'s styles do not get in.'],
      ['Host', 'The tag itself, seen from the inside.'],
      ['Slot', 'A window through which one sees the content that the page has written.'],
      ['Attribute', 'Stands in the HTML and is always text.'],
      ['Property', 'Stands on the object in JavaScript and can be anything.'],
      ['Custom event', 'An event with a name of your own and data in `detail`.'],
      ['Lifecycle method', 'A method that the browser calls at certain moments.'],
      ['Template', 'HTML that stands ready but is not shown.'],
      ['Lit', 'A small library that makes writing web components more pleasant.'],
      ['Progressive', 'First something useful without JavaScript, then better with it.'],
      ['Contract', 'What others rely on: name, attributes, events.']
    ],
    prereqs: [
      ['js-objects-arrays', 'objects and classes'],
      ['dom-events', 'the DOM and events'],
      ['css-basics', 'selectors and inheritance']
    ],
    analogy: {
      title: 'the kettle with the ordinary plug',
      paras: [
        'You buy a kettle. It works in every kitchen, because it has an ordinary plug. The kitchen does not have to know how it heats, and the kettle does not have to know who built the kitchen. You can put something in (water), you can turn something (the switch), and at the end it tells you something (click).',
        'A React component is more like a **built-in** oven. It fits perfectly into the kitchen that it was made for, and there it is more comfortable. But you cannot take it with you to your holiday flat. A web component is the kettle: fewer comforts, but a plug that fits everywhere, because the browser itself is the socket.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 190', title: 'Four building blocks, only the first is compulsory',
        desc: 'Four boxes. Custom element: a tag of your own with a class. Shadow DOM: a protected inside. Slot: a window for content from the page. Template: HTML in stock. The first is marked as compulsory, the others as if needed.',
        caption: '"Web component" is the name for the whole box of bricks. Your **tag** is a custom element.',
        svg: `${[['custom element', ['your own tag', 'with a class'], ok, 'always'], ['shadow DOM', ['a protected', 'inside'], bl, 'if styles disturb'], ['slot', ['a window for', 'foreign content'], bl, 'if it wraps something'], ['template', ['HTML', 'in stock'], gr, 'if there are many']].map(([a, l, f, w], i) => B(12 + i * 177, 14, 165, 104, f, [a, 'd-bold'], ...l.map(s => [s, 'd-small'])) + T(94 + i * 177, 142, w, S + ' d-mid')).join('')}${T(12, 178, 'without any library: all of this is already in the browser')}`
      },
      {
        id: 'inout', viewBox: '0 0 720 242', title: 'How something gets in and out',
        desc: 'In the middle the sign. From the left four ways in: attributes from 9 until 18, properties for objects, a slot for text, a custom property for the paint. On the right one way out: the event open-change.',
        caption: 'Exactly these five things are the **contract**. The inside you may change whenever you like.',
        svg: `${[['attribute', 'until="18"', ye], ['property', 'sign.open', ye], ['slot', 'Ring the bell', bl], ['custom property', '--sign-paint', ok]].map(([a, b, f], i) => B(12, 12 + i * 52, 210, 42, f, [a + ':  ' + b, 'd-small']) + A(`M226 ${33 + i * 52} H262 V${88 + i * 14} H290`)).join('')}${B(296, 62, 170, 94, gr, ['&lt;open-sign&gt;', 'd-mono'], ['the inside', S], ['is nobody\'s business', S])}${A('M470 109 H510')}${B(516, 82, 192, 54, ok, ['open-change', 'd-mono'], ['{ open: false }', M])}${T(516, 66, 'event, to the outside', S)}${T(12, 236, 'in from the left, out to the right', S)}`
      },
      {
        id: 'wall', viewBox: '0 0 720 206', title: 'What gets through the wall?',
        desc: 'Two columns. Stays outside: class rules of the page, querySelector of the page, ids. Gets through: inherited values such as font and text colour, custom properties, and events if they bubble and are composed.',
        caption: 'The wall protects against **mishaps**, not against malice. Any script on the page may open the inside.',
        svg: `${T(12, 24, 'stays outside', 'd-bold')}${['.sign { display: none }', 'document.querySelector(".sign")', 'an id for a label'].map((s, i) => B(12, 36 + i * 50, 320, 40, bad, [s, M])).join('')}<path class="d-line" d="M360 12 V194"/><path class="d-line" d="M366 12 V194"/>${T(390, 24, 'gets through', 'd-bold')}${['inherited: font, size, text colour', 'custom properties: --sign-paint', 'events with composed: true'].map((s, i) => B(390, 36 + i * 50, 318, 40, ok, [s, 'd-small'])).join('')}`
      },
      {
        id: 'threeplaces', viewBox: '0 0 720 184', title: 'One file, three websites',
        desc: 'At the top the file open-sign.js with 714 bytes. Arrows to three pages: the website builder with a script tag, the order page in React with an import, the market page with a script tag.',
        caption: 'Our file has 714 bytes compressed. React with its part for the browser: about 69,000.',
        svg: `${B(260, 12, 200, 50, ye, ['open-sign.js', 'd-mono'], ['714 bytes', S])}${[['home page', 'website builder', '&lt;script type="module"&gt;'], ['order page', 'React', 'import \'./open-sign.js\''], ['weekly market', 'a foreign page', '&lt;script type="module"&gt;']].map(([a, b, c], i) => A(`M360 66 V84 H${122 + i * 238} V104`) + B(12 + i * 238, 110, 220, 66, i === 1 ? bl : gr, [a, 'd-bold'], [b, 'd-small'], [c, M])).join('')}`
      },
      {
        id: 'decide', viewBox: '0 0 720 192', title: 'Is it worth it?',
        desc: 'Three questions. Is it used in several frameworks or on foreign pages? Then yes. Does it have to survive the next framework, such as a design system? Then yes. Is it only for our one React app? Then write a React component.',
        caption: 'The most honest answer in the interview is the third one.',
        svg: `${[['several frameworks, or foreign pages?', 'web component', ok], ['has to outlive the next framework?', 'web component (or Lit)', ok], ['only our one React app?', 'React component', bl]].map(([q, a, f], i) => B(12, 12 + i * 58, 360, 46, gr, [q]) + A(`M376 ${35 + i * 58} H424`) + B(432, 12 + i * 58, 276, 46, f, [a, 'd-bold'])).join('')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 196', title: 'A tag wakes up',
      desc: 'Seven frames. The HTML arrives with open-sign, the browser does not know the name, the visitor sees the text Ring the bell. The script loads, define puts the name on the list. The constructor builds the inside. connectedCallback looks at the clock: Open. At 18:00 it turns to Closed and sends an event. The tag is removed, the timer stops.',
      svg: `<g class="step-frame" data-caption="Step 1: the HTML arrives. The browser does not know the name open-sign. This is not an error.">${fr('', false, ['Ring the bell,', 'we are in the yard.'], gr, 'Unknown tags are shown like a span. So put something useful into them.')}</g>
        <g class="step-frame" data-caption="Step 2: the module has loaded. customElements.define puts name and class on the list.">${fr('customElements.define(…)', true, ['Ring the bell,', 'we are in the yard.'], gr, 'The name needs a hyphen. That is how one tells it from the tags of the browser.')}</g>
        <g class="step-frame" data-caption="Step 3: now the browser goes through the page and wakes up every open-sign that is already there.">${fr('constructor()', true, ['nothing yet:', 'the wall is being built'], ye, 'Only the inside is made here. The constructor asks nothing of the page.')}</g>
        <g class="step-frame" data-caption="Step 4: the tag stands in the page, so connectedCallback runs. It looks at the clock.">${fr('connectedCallback()', true, ['Open.', 'Ring the bell, …'], ok, 'The text of the page now shows through the slot. It was not copied.')}</g>
        <g class="step-frame" data-caption="Step 5: every minute it looks again. At 18:00 it turns round and tells the page.">${fr('open-change { open: false }', true, ['Closed.', 'Ring the bell, …'], bad, 'Only once, and only if something has really changed.')}</g>
        <g class="step-frame" data-caption="Step 6: somebody changes until to 20. The browser reports it, because until stands on the list.">${fr('attributeChangedCallback()', true, ['Open.', 'Ring the bell, …'], ok, 'Only names in observedAttributes are reported.')}</g>
        <g class="step-frame" data-caption="Step 7: the page takes the sign away. disconnectedCallback stops the clock.">${fr('disconnectedCallback()', true, ['the sign is gone', ''], no, 'Without this line, it would go on looking at the clock for ever, invisible.')}</g>`
    }],
    bigPicture: [
      'Without web components, Ysolde would have the sign built three times: once as a plugin for the website builder, once in React, once as a snippet for the market. With the first change of opening hours, two of the three would be right.',
      { figure: 'threeplaces' },
      'The browser has been able to do this without any help for years. You write a class, give it a name with a hyphen, and from then on `<open-sign>` is a tag like `<button>`. What is inside is your business. What goes in and out is the contract with everybody who uses it.'
    ],
    stepsIntro: [
      'We build the sign in the order in which one can also explain it in the interview: tag, inside, data in, data out, tidying up.'
    ],
    steps: [
      {
        title: 'name the four building blocks',
        body: [
          { figure: 'parts' },
          'Say straight away that only the first one is compulsory. Many believe that a web component always has a shadow DOM. A tag without one is perfectly all right, and sometimes it is better, for example if the page\'s styles **should** apply.'
        ]
      },
      {
        title: 'write a class and give it a name',
        body: [
          '`class OpenSign extends HTMLElement`, and then `customElements.define(\'open-sign\', OpenSign)`. The name needs a hyphen, so that it never collides with a tag that the browser will have some day.',
          'Each name can be given only once in a page. If the file is loaded twice, the second `define` throws an error. So we ask first: `if (!customElements.get(\'open-sign\'))`.',
          'What happens to signs that already stand in the page when the class arrives? The browser goes through them and **upgrades** them, one after the other, from top to bottom. So it does not matter whether the script comes early or late. This is the reason why one file works on all three websites: none of them has to call anything.'
        ]
      },
      {
        title: 'build the inside behind a wall',
        body: [
          '`this.attachShadow({ mode: \'open\' })` in the constructor. In it goes a bit of CSS, a `<p>`, and a `<slot>`.',
          'Now the website builder can have a rule `.sign { display: none }` as often as it likes. It does not hit us. We have tested it. In the other direction, our `.sign` does not hit anything in the page either.',
          { figure: 'wall' }
        ]
      },
      {
        title: 'look when the tag stands in the page',
        body: [
          { stepper: 'life' },
          '`connectedCallback` is the place for work: read attributes, draw, start a timer. Not the constructor. There, the tag often has neither attributes nor children yet.',
          'And it can run several times. If somebody moves the sign from the header to the footer, the browser first calls `disconnectedCallback` and then `connectedCallback` again. So nothing in it may assume that it is the first time. Our timer starts anew each time, and that is all right, because it was stopped before.'
        ]
      },
      {
        title: 'let data in',
        body: [
          'What a person writes in HTML comes as an **attribute**, and that is always text: `until="18"`. So we turn it into a number ourselves. For objects or lists, offer a **property**.',
          'If an attribute may change later, its name belongs in `observedAttributes`. Otherwise the browser says nothing. And do think of the case that somebody writes nonsense, such as `until="six"`. `Number("six")` is `NaN`, every comparison with it is false, and the sign says "Closed" for ever. In a tag for strangers, a warning in the console belongs here.',
          { figure: 'inout' },
          'And let people turn the colour, on purpose and by name: `var(--sign-paint, #1f5a3c)`. Custom properties get through the wall.'
        ]
      },
      {
        title: 'let news out',
        body: [
          'When the sign turns round, the order page wants to know, so that it can block the button "Collect today". The sign does not know the order page. It only calls out: `new CustomEvent(\'open-change\', { detail: { open } })`.',
          'With `bubbles: true` one can listen further up too. Do not call out if nothing has changed, and not at the first look either.',
          'If the event comes from **inside** the shadow DOM, for example from a button in it, it also needs `composed: true`, otherwise it ends at the wall. Ours is sent by the tag itself, so it stands outside already.'
        ]
      },
      {
        title: 'tidy up, and use it everywhere',
        body: [
          'Whatever `connectedCallback` has started, `disconnectedCallback` stops. In a React page that changes views, the sign comes and goes ten times. Without tidying up, ten clocks would be running in the end.',
          'In the website builder a `<script type="module">` is enough. In React 19 you import the file and write the tag: attributes, properties and `onopen-change={…}` work directly. With older versions one needed a wrapper for this.',
          { figure: 'decide' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before the JavaScript arrives' },
      'An unknown tag is not an error. The browser shows what stands inside it. So we write something useful into it: "Ring the bell, we are in the yard." If the script fails or takes long, the visitor still has a sentence. Afterwards the same text appears in the slot. With `open-sign:not(:defined)` you can also give it a look for the time in between, so that nothing jumps.',
      { h3: 'And without a wall?' },
      'A second kind of tag is often forgotten. It has no shadow DOM and draws nothing itself. It is put **around** ordinary HTML and only adds something to it: `<copy-code><pre>…</pre></copy-code>` gives the block a button for copying. If JavaScript is missing, the block is still there. The page\'s styles count as usual, labels and ids work, and a search engine sees everything. For Ysolde\'s sign this would have been possible too, if it stood only on the florist\'s own pages. But on the page of the weekly market there are rules for each `p`, and that decided for the wall.',
      'So ask: do I bring something **finished** along, or do I improve something that is there? For the first, take the wall. For the second, leave it out.',
      { h3: 'Web component or React component?' },
      { table: { title: 'What each does better', head: ['', 'Web component', 'React component'], rows: [['Works without a framework', 'yes', 'no'], ['Drawing again when data changes', 'you do it yourself, or Lit does', 'React does it'], ['Rendering on the server', 'possible, needs preparation', 'usual'], ['Handing over objects', 'as a property', 'as a prop'], ['Styles kept apart', 'built in', 'with a tool'], ['Forms', 'you have to join in on purpose', 'usual'], ['Lifespan', 'as long as browsers', 'as long as the framework']] } },
      { callout: { kind: 'staff', paras: ['If you are asked "Will web components replace React?", then: "No, they answer another question. React asks how a page is drawn when its data changes. A web component asks how a thing can be used everywhere. A button of our design system can be a web component, and the page around it is React."'] } }
    ],
    staffIntro: 'The class is written in an hour. What makes it a decision for years is that you do not know who uses it.',
    staffPoints: [
      { title: 'The tag is a public interface', body: [
        'As soon as `<open-sign>` stands on a foreign page, you can no longer change it there. So write down what belongs to the contract: name, attributes, properties, events, slots, custom properties. Everything else is the inside. Give the file a version in its address, and let the old one go on running when a new one comes. The old version costs you nothing but a file. Do not reuse a name with another meaning, because the browser knows only one class for each name in a page.'
      ] },
      { title: 'Two versions on one page', body: [
        'This really happens: the header brings version 1 of a tag, and the page brings version 2. Whoever is faster wins, and the other one has to live with it. With our `if (!customElements.get(…))` there is at least no error, but one does not notice it either. So let the class carry its version and warn in the console if they differ. Whoever has many teams should load the components from **one** place.'
      ] },
      { title: 'Take a library if there is much to draw', body: [
        'Our sign changes one word. For that, a `textContent` is enough. If a list changes, one quickly writes a small React of one\'s own by hand, and a worse one. Lit has a few kilobytes, draws only what has changed, and converts attributes into properties. What comes out is an ordinary custom element all the same, so nobody outside notices what you have used inside.'
      ] },
      { title: 'Check the three difficult things first', body: [
        'Before a team bets on web components, I have three things tried out: a field in a **form** (with label, checking, resetting), the page rendered on the **server** (does something useful stand there before the script comes?), and the **screen reader** (names across the wall). Buttons and signs always work. If these three work too, the rest will follow. If not, it is better to know it now.'
      ] }
    ],
    walks: [
      { label: 'open-sign.js: the whole tag', lang: 'js',
        code: `// <open-sign from="9" until="18" zone="Europe/Paris">Ring the bell, we are in the yard.</open-sign>
const css = \`
  :host { display: inline-block; }
  :host([hidden]) { display: none; }
  .sign { padding: 0.5em 1em; border-radius: 0.5em; background: var(--sign-paint, #1f5a3c); color: white; }
  .closed { background: #5b2333; }
\`;

export class OpenSign extends HTMLElement {
  static observedAttributes = ['from', 'until', 'zone'];            // tell me when one of these changes
  #timer; #open; #sign;

  constructor() {
    super();                                                        // here only the inside, nothing from the page
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = \`<style>\${css}</style><p class="sign"><b></b> <slot></slot></p>\`;     // our own fixed text, so this is safe
    this.#sign = root.querySelector('.sign');
  }
  connectedCallback() {                                             // now it stands in the page
    this.#look();
    this.#timer = setInterval(() => this.#look(), 60_000);
  }
  disconnectedCallback() { clearInterval(this.#timer); }            // and now no longer
  attributeChangedCallback() { if (this.isConnected) this.#look(); }

  get open() { return this.#open; }                                 // for the page to read

  #look() {
    const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: this.getAttribute('zone') ?? undefined }).format(new Date()));
    const before = this.#open; this.#open = hour >= Number(this.getAttribute('from') ?? 9) && hour < Number(this.getAttribute('until') ?? 18);
    this.#sign.classList.toggle('closed', !this.#open);
    this.#sign.querySelector('b').textContent = this.#open ? 'Open.' : 'Closed.';
    if (before !== undefined && before !== this.#open) this.dispatchEvent(new CustomEvent('open-change', { detail: { open: this.#open }, bubbles: true }));
  }
}
if (!customElements.get('open-sign')) customElements.define('open-sign', OpenSign);     // twice would be an error`,
        notes: [
          '`innerHTML` is all right here because the text comes from ourselves. Never put an attribute into it.',
          '`zone`: the hours of the **shop** count, not those of the visitor. A guest in New York would otherwise see something wrong.',
          '`#sign` and `#look` are really private. `open` is there on purpose, for the page to read.',
          '`before !== undefined`: the first look is not a change.'
        ] },
      { label: 'On a page without a framework', lang: 'html',
        code: `<script type="module" src="/open-sign.js"></script>

<style>
  open-sign { --sign-paint: #7a2e8e; font-size: 1.25rem; }
  open-sign:not(:defined) { display: inline-block; padding: 0.5em 1em; }   /* until the class is there */
</style>

<open-sign from="9" until="18" zone="Europe/Paris">Ring the bell, we are in the yard.</open-sign>

<script type="module">
  document.addEventListener('open-change', event => {
    document.querySelector('#collect').disabled = !event.detail.open;
  });
</script>`,
        notes: [
          'A module script does not block. The text can be read in the meantime.',
          'The font size gets through the wall, because it is inherited. The padding inside is in `em` and grows along.'
        ] },
      { label: 'In React 19', lang: 'jsx',
        code: `import './open-sign.js';

export function Collect() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <open-sign zone="Europe/Paris" onopen-change={event => setOpen(event.detail.open)}>
        Ring the bell, we are in the yard.
      </open-sign>
      <button disabled={!open}>Collect today</button>
    </>
  );
}`,
        notes: [
          'The name of the event stands after `on` exactly as it is: `onopen-change`.',
          'If the element has a property with this name, React 19 sets the property, otherwise the attribute.',
          'Tested with React 19.3.1: changing `until` turns the sign round, and React hears it once.'
        ] },
      { label: 'open-sign.test.jsx: six checks', lang: 'jsx',
        code: `import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime('2026-12-26T16:58:30Z'); });               // 17:58:30 in Paris
afterEach(() => { document.body.replaceChildren(); vi.useRealTimers(); });
const text = sign => sign.shadowRoot.querySelector('b').textContent;

test('a tag that stood in the page before its class was loaded wakes up afterwards', async () => {
  document.body.innerHTML = '<open-sign zone="Europe/Paris">Ring the bell.</open-sign>';
  const sign = document.body.firstChild; expect(sign.shadowRoot).toBeNull(); expect(sign.textContent).toBe('Ring the bell.');    // readable already
  await import('./open-sign.js'); expect(text(sign)).toBe('Open.');
});
test('at 18:00 the sign turns round, tells the page once, and stops counting when it is gone', () => {
  document.body.innerHTML = '<open-sign zone="Europe/Paris"></open-sign>';
  const sign = document.body.firstChild, heard = []; document.body.addEventListener('open-change', e => heard.push(e.detail.open));
  vi.advanceTimersByTime(60_000); expect([text(sign), sign.open]).toEqual(['Open.', true]);
  vi.advanceTimersByTime(60_000); expect([text(sign), sign.open]).toEqual(['Closed.', false]);
  vi.advanceTimersByTime(600_000); expect(heard).toEqual([false]);
  sign.remove(); expect(vi.getTimerCount()).toBe(0);
});
test('a changed attribute counts at once, and the zone of the shop counts, not that of the visitor', () => {
  document.body.innerHTML = '<open-sign zone="Europe/Paris"></open-sign><open-sign zone="America/New_York" until="12"></open-sign>';
  const [paris, newYork] = document.body.children; expect(text(newYork)).toBe('Open.');              // 11:58 there
  paris.setAttribute('until', '17'); expect(text(paris)).toBe('Closed.');
});
test('the styles of the page stay outside, and what the page writes stays in the page', () => {
  document.body.innerHTML = '<style>.sign { display: none } p { color: red }</style><open-sign><em>Ring</em></open-sign>';
  const sign = document.querySelector('open-sign'); expect(getComputedStyle(sign.shadowRoot.querySelector('.sign')).display).toBe('block');
  expect(document.querySelector('.sign')).toBeNull(); expect(document.querySelector('em').assignedSlot.localName).toBe('slot');
});
test('React 19 uses the tag like any other', async () => {
  const box = document.body.appendChild(document.createElement('div')), root = createRoot(box), heard = vi.fn();
  await act(() => root.render(<open-sign zone="Europe/Paris" onopen-change={e => heard(e.detail.open)}>Ring</open-sign>)); expect(text(box.firstChild)).toBe('Open.');
  await act(() => root.render(<open-sign zone="Europe/Paris" until="10" onopen-change={e => heard(e.detail.open)}>Ring</open-sign>));
  expect(text(box.firstChild)).toBe('Closed.'); expect(heard).toHaveBeenCalledExactlyOnceWith(false); await act(() => root.unmount());
});
test('defining a name twice, or one without a hyphen, is an error', () => {
  expect(() => customElements.define('open-sign', class extends HTMLElement {})).toThrow(); expect(() => customElements.define('sign', class extends HTMLElement {})).toThrow();
});`,
        notes: [
          'All six passed, in jsdom 31.3. It knows custom elements, shadow DOM and slots, but paints nothing.',
          'The first test holds fast that the tag can be read **before** its class is there.',
          '`vi.getTimerCount()` is the easiest proof that one has tidied up.'
        ] }
    ],
    demos: [
      {
        title: 'The sign, really as a tag of its own',
        intro: 'This is a true custom element, with its shadow DOM. Pull the clock, change the closing time, and take the sign out of the page.',
        markup: `<div class="demo-controls"><label>Clock <input type="range" class="ce-hour" min="0" max="23" value="17"></label><label>until <select class="ce-until"><option>17</option><option selected>18</option><option>20</option></select></label><button type="button" class="ce-out">Take it out</button></div><div class="demo-stage ce-stage"></div><p class="demo-readout ce-read" aria-live="polite"></p>`,
        css: '.ce-stage{min-height:70px}',
        js(root, G) {
          const $ = s => root.querySelector(s), log = [];
          if (!customElements.get('demo-open-sign')) customElements.define('demo-open-sign', class extends HTMLElement {
            static observedAttributes = ['hour', 'until'];
            constructor() { super(); const r = this.attachShadow({ mode: 'open' }), p = document.createElement('p'), b = document.createElement('b'), s = document.createElement('style'); s.textContent = 'p{display:inline-block;margin:0;padding:.6em 1em;border-radius:.5em;color:#fff;background:#1f5a3c}p.closed{background:#5b2333}'; p.append(b, ' ', document.createElement('slot')); r.append(s, p); }
            connectedCallback() { this.say('connectedCallback'); this.look(); } disconnectedCallback() { this.say('disconnectedCallback'); }
            attributeChangedCallback(n) { if (this.isConnected) { this.say('attributeChangedCallback: ' + n); this.look(); } }
            say(t) { this.dispatchEvent(new CustomEvent('demo-log', { detail: t })); }
            look() { const h = +this.getAttribute('hour'), open = h >= 9 && h < +this.getAttribute('until'), p = this.shadowRoot.querySelector('p'); if (this.open !== undefined && this.open !== open) this.say('event open-change, open: ' + open); this.open = open; p.className = open ? '' : 'closed'; p.firstChild.textContent = open ? 'Open.' : 'Closed.'; }
          });
          const sign = document.createElement('demo-open-sign'); sign.textContent = 'Ring the bell.'; let batch = [];
          sign.addEventListener('demo-log', e => batch.push(e.detail));
          function act(f) { batch = []; f(); G.put($('.ce-read'), $('.ce-hour').value + ':00. ' + (batch.length ? 'The browser called: ' + batch.join(', then ') + '.' : 'Nobody was called.')); }
          $('.ce-hour').addEventListener('input', () => act(() => sign.setAttribute('hour', $('.ce-hour').value)));
          $('.ce-until').addEventListener('change', () => act(() => sign.setAttribute('until', $('.ce-until').value)));
          $('.ce-out').addEventListener('click', () => act(() => { if (sign.isConnected) { sign.remove(); G.put($('.ce-out'), 'Put it back'); } else { $('.ce-stage').append(sign); G.put($('.ce-out'), 'Take it out'); } }));
          sign.setAttribute('hour', '17'); sign.setAttribute('until', '18'); act(() => $('.ce-stage').append(sign));
        },
        read: 'Look at it in the dev tools: under the tag you will find "#shadow-root (open)".'
      },
      {
        title: 'Web component or not?',
        intro: 'Six orders come in. What would you build?',
        markup: `<div class="demo-stage"><p><b class="cx-q"></b></p><p class="cx-a"></p></div><div class="demo-controls"><button type="button" class="cx-wc">Web component</button><button type="button" class="cx-re">React component</button><button type="button" class="cx-next">Next order</button></div><p class="demo-readout cx-read" aria-live="polite"></p>`,
        css: '.cx-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), Q = [['A chat window that customers put on their own, foreign websites.', true, 'Foreign pages, foreign CSS. This is what the wall is for.'], ['The filter panel of our React order page.', false, 'It lives only there and hangs on the state of the page.'], ['Buttons for a company with React, Angular and Vue.', true, 'One button for three frameworks.'], ['A table with 5,000 rows in our React app.', false, 'Much to draw again, and React is already there.'], ['A video player for articles that will be online for ten years.', true, 'It outlives every framework.'], ['A form step that shares data with five others.', false, 'Close together with its neighbours, so stay in the same framework.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.cx-q'), 'Finished.'); G.put($('.cx-a'), right + ' of 6 as we would do it.'); G.put($('.cx-read'), 'Use everywhere: web component. Live in one app: its framework.'); G.put($('.cx-next'), 'Once more'); return; } G.put($('.cx-next'), 'Next order'); G.put($('.cx-q'), Q[i][0]); G.put($('.cx-a'), ''); G.put($('.cx-read'), 'Order ' + (i + 1) + ' of 6.'); }
          const pick = wc => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === wc; if (ok) right++; G.put($('.cx-a'), Q[i][2]); G.put($('.cx-read'), (ok ? 'Yes, ' : 'We would take the other one: ') + (Q[i][1] ? 'web component.' : 'React component.')); };
          $('.cx-wc').addEventListener('click', () => pick(true)); $('.cx-re').addEventListener('click', () => pick(false));
          $('.cx-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.cx-read'), 'Decide first.'); return; } i++; show(); }); show();
        },
        read: 'There is rarely a law here. What counts is the reason that you give with it.'
      }
    ],
    mistakes: [
      { wrong: '"Web components replace React."', right: 'They make a thing usable everywhere. The page around it can be React.' },
      { wrong: '"Each one needs a shadow DOM."', right: 'It is optional.' },
      { wrong: 'Reading attributes or children in the constructor.', right: 'In `connectedCallback`.' },
      { wrong: 'A timer without `disconnectedCallback`.', right: 'Whatever starts there stops here.' },
      { wrong: '`until="18"` used as a number.', right: 'Attributes are text. Convert them.' },
      { wrong: 'An attribute that changes, but does not stand in `observedAttributes`.', right: 'Put it on the list, otherwise nobody hears about it.' },
      { wrong: '"The closed shadow DOM protects secrets."', right: 'It protects against mishaps, not against foreign scripts.' }
    ],
    say: [
      'A web component is a tag of my own that the browser understands without a framework.',
      'In come attributes, properties, slots and custom properties. Out go events. That is the contract.',
      'The shadow DOM keeps the page\'s styles out. I use it if the thing has to stand on pages that I do not know.',
      'Inside one React app I would write a React component, because there it is simply more comfortable.'
    ],
    follow: [
      ['What is the difference between an attribute and a property?', 'The attribute stands in the HTML and is always text. The property stands on the object and can be anything, a list or a function too. They are not coupled by themselves. If I want that, I write a getter that reads the attribute and converts it, and a setter that writes it. For large things I offer only the property, because turning a list of 500 flowers into text and back makes no sense.'],
      ['How does it work with server rendering?', 'The tag with its content can come from the server like any other HTML, and that is already readable. If the inside should be there too, there is declarative shadow DOM: a `<template shadowrootmode="open">` in the HTML, from which the browser builds the wall while reading, without any JavaScript. All large browsers have been able to do this since 2024. The class then finds a finished `shadowRoot` and must not build a second one.'],
      ['How would you test it?', 'The logic like ours: jsdom knows custom elements and shadow DOM. Everything that can be seen, in a real browser. Playwright finds elements by role and name through an open shadow DOM too, so one hardly notices the wall. In addition I load the tag once in a page of each framework that we support, and once in a page with nasty CSS that styles every `p` and every `button`.'],
      ['When would you leave out the shadow DOM?', 'If the page\'s styles should apply, for example for a tag that only adds behaviour to ordinary HTML: `<copy-button>` around a `<button>` that is already there. The page can then be used without JavaScript, looks like the rest, and labels work as usual. This way is often underestimated. I only lose the protection, so I would not do it on foreign pages.'],
      ['What does Lit give you?', 'Three things. I describe what the inside looks like with a template, and if something changes, only the changed place is drawn. I declare properties, and it takes care of attributes, converting and observing. And several changes in a row are drawn together once. For one word like in our sign I do not need it. From the first list on, I would take it, before I write the same thing by hand.']
    ],
    quiz: [
      ['Which of the four building blocks is compulsory?', 'Only the custom element.'],
      ['Why does the name need a hyphen?', 'So that it never collides with a tag of the browser.'],
      ['What does the visitor see before the class has loaded?', 'What stands inside the tag. So write something useful into it.'],
      ['The page has `.sign { display: none }`. What happens to the `.sign` in the shadow DOM?', 'Nothing. The rule does not get in.'],
      ['The page sets `--sign-paint`. Does that get in?', 'Yes, custom properties are inherited through the wall.'],
      ['`until` is changed, but nothing happens. What is missing?', 'Its name in `observedAttributes`.'],
      ['When do you rather write a React component?', 'If it is used only in one React app.']
    ],
    takeaways: [
      'A tag of your own, no framework.',
      'Only the custom element is compulsory.',
      'In: attribute, property, slot, custom property.',
      'Out: events.',
      'Build in the constructor, work when connected.',
      'Stop what you have started.',
      'Useful text inside, for the time before.',
      'In one React app: React.'
    ],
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
      good: [
        'A tag of your own: class extends HTMLElement + customElements.define with a hyphen. Shadow DOM, slot and template are optional. In: attributes (text, on the observedAttributes list), properties, slots, custom properties. Out: CustomEvent.',
        'Constructor: only the inside. connectedCallback: read, draw, start. disconnectedCallback: stop. Useful text inside for the time before the class loads. Several frameworks or foreign pages: yes. One React app: a React component.'
      ],
      code: { lang: 'js', tags: ['web components', 'browser'], src: "class OpenSign extends HTMLElement {\n  static observedAttributes = ['until'];                      // report changes\n  #timer;\n  constructor() {\n    super();                                                  // only the inside, nothing from the page\n    this.attachShadow({ mode: 'open' }).innerHTML = `\n      <style>p { background: var(--sign-paint, #1f5a3c); color: white }</style>\n      <p><b></b> <slot></slot></p>`;\n  }\n  connectedCallback()    { this.#look(); this.#timer = setInterval(() => this.#look(), 60_000); }\n  disconnectedCallback() { clearInterval(this.#timer); }\n  attributeChangedCallback() { if (this.isConnected) this.#look(); }\n  #look() {\n    const open = new Date().getHours() < Number(this.getAttribute('until') ?? 18);   // attributes are text\n    this.shadowRoot.querySelector('b').textContent = open ? 'Open.' : 'Closed.';\n    this.dispatchEvent(new CustomEvent('open-change', { detail: { open }, bubbles: true }));\n  }\n}\nif (!customElements.get('open-sign')) customElements.define('open-sign', OpenSign);\n\n// <open-sign until=\"18\">Ring the bell.</open-sign>\n// React 19: <open-sign until=\"18\" onopen-change={e => setOpen(e.detail.open)} />" }
    }
  });
})();
