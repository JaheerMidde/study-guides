(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the page on the left, the wall, the inside on the right, what is read out, a note.
  const fr = (page, inside, read, k, note) => `${T(12, 20, 'in the page', S)}${page.map((s, i) => B(12, 28 + i * 44, 320, 36, s ? bl : no, [s || '', M])).join('')}<path class="d-line" d="M349 14 V124"/><path class="d-line" d="M355 14 V124"/>${T(374, 20, 'behind the wall', S)}${inside.map((s, i) => B(374, 28 + i * 44, 334, 36, s ? gr : no, [s || '', M])).join('')}${T(12, 154, 'the screen reader says', S)}${B(170, 134, 538, 34, k, [read, 'd-bold'])}${T(12, 196, note)}`;

  registerGuide('shadow-dom-slots-a11y', {
    schema: 2,
    id: 'shadow-dom-slots-a11y', track: 'wc', order: 3, level: 'Medium',
    title: 'Shadow DOM styling, slots and accessibility across the shadow boundary',
    concepts: ['web components', 'shadow dom', 'styling', 'accessibility'],
    verified: '2026-12-26',
    goal: 'The clock museum gives its cards to other websites: hotels, schools, the city. `<clock-card>` has to look right everywhere, and yet each site may choose its own colour. Hedwig, who does the design there, has a second question: "And what does a visitor hear who cannot see it?" By the end of this guide you will be able to say what gets through the wall of the shadow DOM and what does not, who may style what, how slots work, and why a label that looks perfect can lead to a field without a name.',
    question: ['What can cross the shadow boundary, and what does that mean for styling and accessibility?'],
    ask: [
      'Does the component stand on **foreign** pages, or only on our own?',
      'What may users change: the colour, the spacing, everything?',
      'Does it bring its content along, or does the page put something in?',
      'Are there fields in it, and where does their label stand?',
      'Which browsers and which screen readers are tested?'
    ],
    plain: 'The question has two halves. The first, styling, nearly everybody can do. The second is: names, ids and focus have to do with the same wall. Whoever begins with the second half by themselves stands out.',
    expects: [
      'Rules do not get in. **Inherited** values and custom properties do.',
      'Three ways to open up on purpose: custom property, `::part()`, slot.',
      'Slotted content **stays in the page** and is only shown.',
      '`::slotted()` hits only direct children, and the page wins against it.',
      'An id counts only on its own side of the wall.',
      'At least two ways to a field with a name.',
      'That it is tested with roles and names, and not only by looking.'
    ],
    words: [
      ['Shadow DOM', 'A tree of its own behind a tag.'],
      ['Host', 'The tag to which the tree belongs.'],
      ['Light DOM', 'What the page has written between the tags.'],
      ['Wall', 'Our word for the border between the two, the shadow boundary.'],
      ['Slot', 'A place at which content from the page is shown.'],
      ['`:host`', 'The tag, seen from the inside.'],
      ['`::slotted()`', 'From inside, styles direct children in the slot.'],
      ['`::part()`', 'From outside, styles a place that was released by name.'],
      ['Accessible name', 'What a screen reader says for an element.'],
      ['IDREF', 'An attribute that points to an id, such as `for` or `aria-labelledby`.'],
      ['Retargeting', 'From outside, an event looks as if it came from the host.'],
      ['`delegatesFocus`', 'If the host gets the focus, it goes on to the first field inside.'],
      ['Constructable stylesheet', 'A stylesheet made in JavaScript that many trees share.'],
      ['`slotchange`', 'The event that says: something else is in the slot now.']
    ],
    prereqs: [
      ['custom-element', 'what a web component is'],
      ['custom-element-lifecycle', 'when the browser calls'],
      ['accessibility-basics', 'names and roles']
    ],
    analogy: {
      title: 'the clock in the glass case',
      paras: [
        'In the museum an old clock stands in a glass case. Nobody can dust it in passing or turn its hands. That is the point. But the **light** in the room gets through the glass, and if it is dimmed, the clock is in the dark too. That is how inherited values get through. On the outside there is a small **knob** that the museum put there on purpose: it turns the clock\'s stand. That is the custom property.',
        'The sign with the name lies **outside**, in front of an opening in the case. One sees it as if it belonged to the clock, but it belongs to the room, and the room can exchange it. That is the slot. And now somebody writes on the wall: "The object with number 7 is explained here." If the 7 is on a label **inside** the glass, nobody outside can read it. That is what happens to an id.'
      ]
    },
    figures: [
      {
        id: 'through', viewBox: '0 0 720 222', title: 'What gets through, and by which door',
        desc: 'Left the page, right the inside, a wall between them. Blocked: rules such as .card, ids. Goes through: inherited values such as colour and font, custom properties, ::part for released places. In the other direction: events only if composed.',
        caption: 'The three doors in green were **built on purpose**. The first one, inheriting, is always open.',
        svg: `<path class="d-line" d="M357 12 V214"/><path class="d-line" d="M363 12 V214"/>${[['.card { … }, an id', 'stops at the wall', bad, 0], ['colour, font, size', 'are inherited', gr, 1], ['--clock-line', 'read with var()', ok, 1], ['::part(more)', 'hits the released place', ok, 1], ['content between the tags', 'shown in the slot', ok, 1]].map(([a, b, f, t], i) => B(12, 12 + i * 41, 290, 33, gr, [a, 'd-small']) + (t ? A(`M306 ${28 + i * 41} H412`) + B(420, 12 + i * 41, 288, 33, f, [b, 'd-small']) : `<path class="d-line" d="M306 ${28 + i * 41} H350"/>` + B(420, 12, 288, 33, f, [b, 'd-small']))).join('')}`
      },
      {
        id: 'wins', viewBox: '0 0 720 176', title: 'Two rules for the same thing: who wins?',
        desc: 'Three rows. The tag itself: :host inside against clock-card in the page: the page wins. The heading in the slot: ::slotted(h2) against h2 in the page: the page wins. The frame inside: .card inside against .card in the page: the inside wins, because the page does not get in.',
        caption: 'So write `:host` and `::slotted` as a **friendly default**, not as an order.',
        svg: `${T(172, 20, 'inside says', S)}${T(388, 20, 'the page says', S)}${T(604, 20, 'it wins', S)}${[['the tag', ':host', 'clock-card', 'the page', bl], ['in the slot', '::slotted(h2)', 'h2', 'the page', bl], ['the frame', '.card', '.card', 'the inside', ok]].map(([n, a, b, w, f], i) => T(12, 54 + i * 46, n, 'd-bold') + B(172, 32 + i * 46, 200, 36, gr, [a, M]) + B(388, 32 + i * 46, 200, 36, gr, [b, M]) + B(604, 32 + i * 46, 104, 36, f, [w, 'd-small'])).join('')}`
      },
      {
        id: 'slot', viewBox: '0 0 720 200', title: 'The heading is in the page and is seen in the card',
        desc: 'On the left the page: clock-card with h2 slot title and p. On the right the inside: slot name title, slot without a name, button. Dashed arrows show where each is displayed. The h2 stays a child of clock-card.',
        caption: 'Nothing is copied and nothing is moved. That is why the page can change the heading at any time.',
        svg: `${T(12, 20, 'the page has written', S)}${B(12, 28, 290, 150, gr)}${T(26, 50, '&lt;clock-card&gt;', M)}${B(40, 60, 246, 40, bl, ['&lt;h2 slot="title"&gt;', M])}${B(40, 110, 246, 40, bl, ['&lt;p&gt;From 1740&lt;/p&gt;', M])}${T(26, 170, '&lt;/clock-card&gt;', M)}${T(418, 20, 'the inside', S)}${B(418, 28, 290, 164, gr)}${B(432, 40, 262, 40, ye, ['&lt;slot name="title"&gt;', M])}${B(432, 90, 262, 40, ye, ['&lt;slot&gt;', M])}${B(432, 140, 262, 40, ok, ['&lt;button&gt;', M])}<path class="d-arrow d-dash" d="M290 80 C 350 80 370 60 426 60"/><path class="d-arrow d-dash" d="M290 130 C 350 130 370 110 426 110"/>${T(360, 150, 'shown there', S + ' d-mid')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 208', title: 'Four ways to a field with a name',
        desc: 'Four rows with where the label and the field stand. Both inside: good, if the text is always the same. Both in the page, field in the slot: good, and works without JavaScript. The tag itself is the field with ElementInternals: good for real fields. Only the text goes through as an attribute: possible, but the label cannot be clicked.',
        caption: 'The thought is always the same: label and field have to stand on the **same side**, or only the text goes through.',
        svg: `${[['both inside', 'the text is part of the component', ok], ['both in the page, field in the slot', 'also works without JavaScript', ok], ['the tag itself is the field', 'formAssociated, label for="…"', ok], ['only the text goes through', 'as an attribute, into aria-label', ye]].map(([a, b, f], i) => B(12, 12 + i * 48, 320, 38, f, [a, 'd-bold']) + A(`M336 ${31 + i * 48} H364`) + B(372, 12 + i * 48, 336, 38, gr, [b, 'd-small'])).join('')}`
      },
      {
        id: 'target', viewBox: '0 0 720 172', title: 'Who was clicked?',
        desc: 'A click on the button in the card. Inside, event.target is the button. As soon as the event passes the wall, event.target is clock-card. composedPath still shows the button. The same with the focus: document.activeElement is clock-card.',
        caption: 'That is why `event.target.closest(".more")` in the page finds nothing.',
        svg: `${B(12, 40, 200, 60, ye, ['listener inside', 'd-bold'], ['target: button', M])}${A('M216 70 H286')}<path class="d-line" d="M249 14 V128"/><path class="d-line" d="M255 14 V128"/>${B(294, 40, 200, 60, bl, ['listener outside', 'd-bold'], ['target: clock-card', M])}${A('M498 70 H526')}${B(534, 40, 174, 60, gr, ['composedPath()[0]', M], ['the button', 'd-small'])}${T(12, 158, 'the same with the focus: document.activeElement is the tag', S)}`
      }
    ],
    steppers: [{
      id: 'label', viewBox: '0 0 720 208', title: 'A label looks for its field',
      desc: 'Seven frames. First ordinary HTML: label for q, input id q: Find a clock, edit. Then the input moves behind the wall: no name. Then an aria-labelledby inside that points outside: no name. Then both inside: name. Then the input in the slot: name. Then the tag itself as a field: name. Then the text as an attribute: name, but the label is no longer clickable.',
      svg: `<g class="step-frame" data-caption="Step 1: ordinary HTML, without a wall. The label points to the id, and all is well.">${fr(['&lt;label for="q"&gt;', '&lt;input id="q"&gt;'], ['', ''], '"Find a clock, edit"', ok, 'A click on the label puts the cursor into the field too.')}</g>
        <g class="step-frame" data-caption="Step 2: the field moves behind the wall. To the eye, nothing has changed.">${fr(['&lt;label for="q"&gt;', '&lt;search-box&gt;'], ['&lt;input id="q"&gt;', ''], '"edit"', bad, 'The label looks for q in the page and finds nothing. No error, no warning.')}</g>
        <g class="step-frame" data-caption="Step 3: somebody tries it from the inside with aria-labelledby. This does not get through either.">${fr(['&lt;label id="l"&gt;', '&lt;search-box&gt;'], ['&lt;input aria-labelledby="l"&gt;', ''], '"edit"', bad, 'Every id counts only in its own tree. In both directions.')}</g>
        <g class="step-frame" data-caption="Step 4: first way: label and field both stand inside.">${fr(['&lt;search-box&gt;', ''], ['&lt;label for="q"&gt;', '&lt;input id="q"&gt;'], '"Find a clock, edit"', ok, 'Good if the text is always the same, or comes in as an attribute.')}</g>
        <g class="step-frame" data-caption="Step 5: second way: both stay in the page, and the component only puts a frame around them.">${fr(['&lt;label for="q"&gt;', '&lt;input id="q"&gt;'], ['a &lt;div&gt; as a frame', '&lt;slot&gt;'], '"Find a clock, edit"', ok, 'My favourite. It works before the script has loaded, and forms find the field.')}</g>
        <g class="step-frame" data-caption="Step 6: third way: the tag itself is the field. The label points to the tag.">${fr(['&lt;label for="s"&gt;', '&lt;clock-year id="s"&gt;'], ['no field inside,', 'role from ElementInternals'], '"Year, spin button"', ok, 'For fields that the browser does not have.')}</g>
        <g class="step-frame" data-caption="Step 7: fourth way: only the text gets through, as an attribute.">${fr(['&lt;search-box label="Find a clock"&gt;', ''], ['&lt;input aria-label="Find a clock"&gt;', ''], '"Find a clock, edit"', ye, 'It has a name. But there has to be something to see as well.')}</g>`
    }],
    bigPicture: [
      'The wall is there so that a hotel website with the rule `button { width: 100% }` does not wreck the clock card. That works, and we have tested it. But the wall does not know what is meant well. It stops the bad rule and the good label **alike**.',
      { figure: 'through' },
      'So for each thing you decide: stay out, or get in through a door that you have built on purpose? For colours nearly everybody thinks of it. For names, hardly anybody, because one does not see it. The page looks right and is still useless for part of the visitors.'
    ],
    stepsIntro: [
      'We go once around the card: the tag, the doors for styles, the slots, then names, focus and events.'
    ],
    steps: [
      {
        title: 'ask whether you need the wall',
        body: [
          'On foreign pages: yes. For a tag that only improves something of your own, mostly not. Without a wall, labels, ids, forms and the styles of the page simply work. Each wall costs you the work that comes now.'
        ]
      },
      {
        title: 'give the tag itself good manners',
        body: [
          'A tag of your own is `display: inline` at first, like a span. So `:host { display: block }`. With this you have switched off the `hidden` attribute, therefore the second line: `:host([hidden]) { display: none }`. It is forgotten in every second component.',
          '`:host` is weak on purpose: if the page writes `clock-card { display: inline-block }`, the page wins.',
          { figure: 'wins' }
        ]
      },
      {
        title: 'build three doors for styles',
        body: [
          '**Custom property** for single values: `border: 2px solid var(--clock-line, #8a6d1f)`. The hotel sets `--clock-line`, and that is all.',
          '**`part`** for a whole place: `<button part="more">`. The page may then write `clock-card::part(more) { … }`, everything it likes, but only for this place. **Slot** for content that looks as the page wants.',
          'Do not release too much. Each part is a promise: you must never rename it again.'
        ]
      },
      {
        title: 'let the page bring its content',
        body: [
          '`<slot name="title">` takes everything with `slot="title"`. The slot without a name takes the rest. Between the slot tags stands what is shown if nothing comes.',
          { figure: 'slot' },
          'The heading stays an element of the page. It takes its font and colour from there, and `document.querySelector(\'h2\')` finds it. From the inside you reach it only with `::slotted(h2)`, only if it is a **direct** child, and if the page has a rule of its own, that one wins.'
        ]
      },
      {
        title: 'give every field a name',
        body: [
          { stepper: 'label' },
          'We had the names worked out for three fields. The one with the label outside and the input inside had an **empty** name. The other two had "Find a clock".',
          { figure: 'ways' },
          'For the button in the card the fourth way was right: three cards on a page have three buttons "Hear it strike". So the component fetches the text of the heading from the slot and builds from it "Hear it strike: Bracket clock".'
        ]
      },
      {
        title: 'keep an eye on focus and events',
        body: [
          'Tab goes through the wall by itself, in the order in which one sees things. But outside, `document.activeElement` says only `clock-card`, and `event.target` too.',
          { figure: 'target' },
          'So do not make anybody guess. Send an event of your own with a name: `strike`. If it starts from inside, it needs `composed: true`. In our test, the same event without it did not arrive.'
        ]
      },
      {
        title: 'test by name and role',
        body: [
          'Tests that look for `.more` say nothing about people. `getByRole(\'button\', { name: \'Hear it strike: Bracket clock\' })` does. Playwright looks through an open wall for this.',
          'By hand, five minutes: Tab through it. Open the Accessibility panel and read name and role of each field. Turn on a screen reader once. Then load the card into a page with nasty CSS, `* { all: unset }` for example, and see what is left.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Newer help for names across the wall' },
      'Two things are being added in the browsers. The first can be used today: instead of an id one gives the **element** itself. `input.ariaLabelledByElements = [label]` has worked in all large browsers since April 2025. But only outwards: from the inside of the wall one may point to something in the page around it. In the other direction, from the page into the wall, the browser does not hand anything out.',
      'The second is "reference target": the component says, "whoever points to me means the input inside". Then `<label for>` would simply work. Chrome and Edge have had it since version 152 of August 2026, Firefox and Safari not yet. So for now, know it, but do not build on it.',
      { h3: 'Who styles what?' },
      { table: { title: 'By which way does one reach what?', head: ['What', 'From inside', 'From the page'], rows: [['the tag itself', '`:host`', '`clock-card`, wins'], ['the frame inside', '`.card`', 'only through a custom property or `::part()`'], ['content in the slot', '`::slotted(h2)`, only direct children', 'quite normally, wins'], ['deeper in the content', 'not at all', 'quite normally'], ['dark mode', '`var()`, `light-dark()`', 'sets it further up, is inherited']] } },
      { h3: 'One stylesheet for many cards' },
      'If each of 200 cards brings its own `<style>`, the browser has 200 of them. We make **one** `CSSStyleSheet` and give it to each tree with `adoptedStyleSheets`. All large browsers have been able to do this since March 2023. If the sheet is changed, all the cards change at once.',
      { callout: { kind: 'staff', paras: ['If you have only one sentence: "The shadow DOM separates **ids** as well as styles, so label and field have to stand on the same side." Most candidates speak for five minutes about CSS and never get to this point.'] } }
    ],
    staffIntro: 'Whoever gives out components decides for people whom they will never meet. That holds for the hotel with its own colours, and even more for its guests.',
    staffPoints: [
      { title: 'Doors are a contract', body: [
        'Custom properties, parts, slots and events belong in the documentation, with version and default. Everything else may change. If somebody asks for a new door, first ask what they want to achieve. Three of four wishes for a `part` are in truth a wish for a variant, and a variant can be checked for contrast. Whoever may write anything into `::part(more)` may also make the button invisible.'
      ] },
      { title: 'Make the wrong use impossible, or loud', body: [
        'A card without a heading still works, but is worth little to a screen reader. So let the component notice it: in development, a warning in the console if the title slot stays empty, or if a field has no name in the end. This costs ten lines and saves each team the same mistake. In production, leave it out, or count it and send the number to yourself.'
      ] },
      { title: 'Test accessibility in a place, not per component', body: [
        'A field can have a perfect name in the test page and none in the hotel\'s page, because the label stands somewhere else there. So the examples in your documentation are the most important tests: everybody copies them. Let axe and a test by role run over **these**. Automatic tools find perhaps a third of the problems, so once per release somebody goes through it with keyboard and screen reader.'
      ] },
      { title: 'Without a wall is a valid answer', body: [
        'Many teams began with "everything in the shadow DOM" and later went back for form fields. That is not a defeat. Today I would decide like this: display parts for foreign pages with a wall, form fields in the page, with a tag around them that adds behaviour. In a design system both may stand side by side, if the documentation says for each which one it is and why.'
      ] }
    ],
    walks: [
      { label: 'clock-card.js: the card with its doors', lang: 'js',
        code: `// <clock-card><h2 slot="title">…</h2><p>…</p></clock-card>
const sheet = new CSSStyleSheet();                                        // one for all cards on the page
sheet.replaceSync(\`
  :host         { display: block; }                                       /* the tag itself. The page may override this */
  :host([hidden]) { display: none; }
  .card         { border: 2px solid var(--clock-line, #8a6d1f); border-radius: 0.5em; padding: 1em; }   /* a screw with a default */
  ::slotted(h2), ::slotted(h3) { margin: 0; }                             /* only direct children of the tag */
  .more         { font: inherit; min-height: 2.75em; }
\`);

export class ClockCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = \`
      <article class="card" part="card">
        <slot name="title">A clock without a name</slot>
        <slot></slot>
        <button class="more" part="more" type="button" aria-expanded="false">Hear it strike</button>
      </article>\`;
    const more = root.querySelector('.more');
    more.addEventListener('click', () => {
      more.setAttribute('aria-expanded', String(more.getAttribute('aria-expanded') !== 'true'));
      this.dispatchEvent(new CustomEvent('strike', { bubbles: true, composed: true }));
    });
    root.querySelector('slot[name="title"]').addEventListener('slotchange', event => {      // now and at each change
      const heading = event.target.assignedElements()[0];
      more.setAttribute('aria-label', heading ? \`Hear it strike: \${heading.textContent}\` : 'Hear it strike');       // the text crosses the wall, an id would not
    });
  }
}
if (!customElements.get('clock-card')) customElements.define('clock-card', ClockCard);`,
        notes: [
          'The two `:host` lines at the top belong in every component.',
          '`part="card"` and `part="more"` are released on purpose. The slots are not.',
          '`slotchange` comes the first time too, and again as soon as the page exchanges the heading.',
          'The visible text "Hear it strike" stands at the beginning of the longer name. So somebody who operates the page by voice can say what they see.'
        ] },
      { label: 'In the page of the hotel', lang: 'html',
        code: `<style>
  clock-card { --clock-line: #0b5; max-width: 24rem; }            /* door 1: a value */
  clock-card::part(more) { border-radius: 999px; }                /* door 2: a released place */
  clock-card h2 { font-family: Georgia, serif; }                  /* door 3: our own content, quite normally */
</style>

<clock-card>
  <h2 slot="title">Bracket clock</h2>
  <p>From <em>1740</em>. You will find it on the second floor.</p>
</clock-card>

<script type="module">
  document.addEventListener('strike', event => {
    console.log(event.target.querySelector('h2').textContent);    // target is the card
  });
</script>`,
        notes: [
          'The level of the heading is chosen by the page, because only the page knows its own outline.',
          'jsdom does not know `::part()`. We have not tried out this one line.'
        ] },
      { label: 'A field whose label stays in the page', lang: 'html',
        code: `<search-frame>
  <label for="q">Find a clock</label>
  <input id="q" name="q" type="search">
</search-frame>

<!-- inside: only decoration and behaviour, no field
<div class="frame"><svg aria-hidden="true">…</svg><slot></slot></div>
-->`,
        notes: [
          'Label, field and form stand on one side. Nothing has to cross the wall.',
          'If the script fails, there is an ordinary search field.',
          'The component can listen to `input` events of the field, because they pass through it on their way up.'
        ] },
      { label: 'names.test.js: seven checks', lang: 'js',
        code: `import { computeAccessibleName as nameOf } from 'dom-accessibility-api';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, expect, test } from 'vitest';

beforeAll(async () => {
  await import('./clock-card.js');
  const define = (name, html) => customElements.define(name, class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = html; } });
  define('field-inside', '<input>'); define('field-both', '<label for="q">Find a clock</label><input id="q">'); define('field-slot', '<div class="frame"><slot></slot></div>');
});
beforeEach(() => { document.head.replaceChildren(); document.body.replaceChildren(); });
const $ = selector => document.querySelector(selector), inside = (host, selector) => $(host).shadowRoot.querySelector(selector);
const tick = () => new Promise(done => setTimeout(done));

test('what gets through the wall: inherited values and custom properties, no rules', () => {
  document.body.innerHTML = '<style>.card { display: none } clock-card { color: rgb(1, 2, 3); --clock-line: rgb(9, 9, 9) }</style><clock-card></clock-card>';
  const style = getComputedStyle(inside('clock-card', '.card')); expect([style.display, style.color]).toEqual(['block', 'rgb(1, 2, 3)']);
});
test('the content stays in the page: it takes the styles from there, and the slot only shows it', () => {
  document.body.innerHTML = '<style>em { color: rgb(200, 0, 0) }</style><clock-card><h2 slot="title">Bracket clock</h2><p>From <em>1740</em>.</p></clock-card>';
  expect(getComputedStyle($('em')).color).toBe('rgb(200, 0, 0)'); expect($('h2').parentElement.localName).toBe('clock-card'); expect($('h2').assignedSlot.name).toBe('title');
  expect(getComputedStyle($('h2')).marginTop).toBe('0px');                                       // ::slotted(h2)
});
test('without content, the default stands in the slot', () => {
  document.body.innerHTML = '<clock-card></clock-card>'; const slot = inside('clock-card', 'slot[name="title"]');
  expect(slot.assignedNodes()).toEqual([]); expect(slot.assignedNodes({ flatten: true })[0].textContent).toBe('A clock without a name');
});
test('an id does not get through the wall: three fields, one of them without a name', () => {
  document.body.innerHTML = \`
    <label for="a">Find a clock</label><field-inside id="a"></field-inside>
    <field-both></field-both>
    <field-slot><label for="c">Find a clock</label><input id="c"></field-slot>\`;
  expect(nameOf(inside('field-inside', 'input'))).toBe('');                                       // nobody reads anything out
  expect(nameOf(inside('field-both', 'input'))).toBe('Find a clock'); expect(nameOf($('#c'))).toBe('Find a clock');
});
test('the button gets its name from the heading in the page, also if that changes', async () => {
  document.body.innerHTML = '<clock-card><h2 slot="title">Bracket clock</h2></clock-card>'; await tick(); const more = inside('clock-card', '.more');
  expect(nameOf(more)).toBe('Hear it strike: Bracket clock');
  $('h2').remove(); $('clock-card').insertAdjacentHTML('beforeend', '<h2 slot="title">Lantern clock</h2>'); await tick(); expect(nameOf(more)).toBe('Hear it strike: Lantern clock');
});
test('from outside, everything looks as if it came from the tag', async () => {
  document.body.innerHTML = '<clock-card></clock-card>'; let seen; document.body.addEventListener('click', e => { seen = [e.target.localName, e.composedPath()[0].className]; });
  await userEvent.click(inside('clock-card', '.more')); expect(seen).toEqual(['clock-card', 'more']);
  expect([document.activeElement.localName, $('clock-card').shadowRoot.activeElement.className]).toEqual(['clock-card', 'more']);
});
test('an event stays inside unless it is composed', () => {
  document.body.innerHTML = '<clock-card></clock-card>'; const heard = []; document.body.addEventListener('ding', e => heard.push(e.composed));
  for (const composed of [false, true]) inside('clock-card', '.more').dispatchEvent(new Event('ding', { bubbles: true, composed })); expect(heard).toEqual([true]);
});`,
        notes: [
          'All seven passed, in jsdom 31.3. `computeAccessibleName` works out what a screen reader would say, by the rules of the W3C. We did not listen to a real screen reader.',
          'The fourth test is the core of this guide: `\'\'` for the field with the label on the other side.',
          'In the sixth, `event.target` and `activeElement` name the tag, and `composedPath()` and `shadowRoot.activeElement` the button.'
        ] }
    ],
    demos: [
      {
        title: 'Which door does the rule go through?',
        intro: 'The card below has a real shadow DOM. Switch on rules of the page and see which ones arrive.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sd-a"> .card { opacity: 0.2 }</label><label><input type="checkbox" class="sd-b"> --clock-line</label><label><input type="checkbox" class="sd-c"> larger font on the page</label><label><input type="checkbox" class="sd-d"> a rule for the heading</label></div><div class="demo-stage sd-stage"></div><p class="demo-readout sd-read" aria-live="polite"></p>`,
        css: '.sd-stage.sd-rule-a .card{opacity:.2}.sd-stage.sd-rule-b demo-clock-card{--clock-line:#f472b6}.sd-stage.sd-rule-c{font-size:1.35rem}.sd-stage.sd-rule-d b{letter-spacing:.2em;text-transform:uppercase}.sd-stage b{display:block;font-size:1.15em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          if (!customElements.get('demo-clock-card')) customElements.define('demo-clock-card', class extends HTMLElement {
            constructor() { super(); const r = this.attachShadow({ mode: 'open' }), s = document.createElement('style'), c = document.createElement('div'), t = document.createElement('slot'), u = document.createElement('slot'); s.textContent = ':host{display:block}.card{border:3px solid var(--clock-line,#b45309);border-radius:.5em;padding:1em}'; c.className = 'card'; t.name = 'title'; t.textContent = 'A clock without a name'; c.append(t, u); r.append(s, c); }
          });
          const card = document.createElement('demo-clock-card'); card.append(G.el('b', { slot: 'title' }, 'Bracket clock'), G.el('span', {}, 'From 1740, second floor.')); $('.sd-stage').append(card);
          const say = { a: ['The rule for .card stops at the wall.', ''], b: ['The custom property gets through, and the line changes.', ''], c: ['The font size is inherited, so everything in the card grows.', ''], d: ['The heading belongs to the page, so the rule hits it.', ''] };
          function draw(k) { for (const x of 'abcd') $('.sd-stage').classList.toggle('sd-rule-' + x, $('.sd-' + x).checked); G.put($('.sd-read'), !k ? 'No rule is switched on.' : $('.sd-' + k).checked ? say[k][0] : 'Switched off again.'); }
          for (const x of 'abcd') $('.sd-' + x).addEventListener('change', () => draw(x)); draw();
        },
        read: 'Three of four arrive, and each by another way: custom property, inheritance, and the slot.'
      },
      {
        title: 'What does the screen reader say?',
        intro: 'Choose where the label and where the field stand. The demo works out the name of the field.',
        markup: `<div class="demo-controls"><label>Label <select class="sn-l"><option value="page">in the page</option><option value="in">behind the wall</option><option value="none">none</option></select></label><label>Field <select class="sn-f"><option value="in">behind the wall</option><option value="page">in the page, in the slot</option><option value="host">the tag itself</option></select></label><label><input type="checkbox" class="sn-t"> hand the text over as an attribute</label></div><div class="demo-stage"><p>Screen reader: <b class="sn-say"></b></p><p class="sn-why"></p></div><p class="demo-readout sn-read" aria-live="polite"></p>`,
        css: '.sn-why{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const l = $('.sn-l').value, f = $('.sn-f').value, t = $('.sn-t').checked, side = f === 'in' ? 'in' : 'page', linked = l === side, named = linked || (t && f !== 'page');
            G.put($('.sn-say'), named ? '"Find a clock, edit"' : '"edit"');
            G.put($('.sn-why'), linked ? 'Label and field stand on the same side, so the id is found. A click on the label works too.' : named ? 'The text went through as an attribute and stands in aria-label.' + (l === 'none' ? ' But nobody can see it: add something visible.' : ' But a click on the label does nothing.') : l === 'none' ? 'There is no label at all.' : 'The label stands on the other side of the wall. Its id is not found, and nobody warns you.');
            G.put($('.sn-read'), named ? (linked ? 'Good.' : 'It has a name, with a catch.') : 'A field without a name.');
          }
          for (const s of ['.sn-l', '.sn-f', '.sn-t']) $(s).addEventListener('change', draw); draw();
        },
        read: 'The first setting is the one that one meets most often in real code.'
      }
    ],
    mistakes: [
      { wrong: '`<label for>` in the page, `<input>` in the shadow DOM.', right: 'Both on one side, or the tag itself becomes the field.' },
      { wrong: '`:host { display: block }` without a line for `[hidden]`.', right: '`:host([hidden]) { display: none }` belongs with it.' },
      { wrong: '`::slotted(p em)`', right: 'It hits only direct children: `::slotted(p)`. The rest is styled by the page.' },
      { wrong: '"Slotted content moves into the shadow DOM."', right: 'It stays in the page and is only shown.' },
      { wrong: '`event.target.closest(".more")` in the page.', right: 'An event of its own with a name, `composed` if it starts inside.' },
      { wrong: 'A `part` for each element, just in case.', right: 'Few, and with a name that you can keep.' },
      { wrong: '"Closed" for more security.', right: 'It only makes testing harder. The wall is no protection against attacks.' }
    ],
    say: [
      'Rules stop at the wall. Inherited values and custom properties get through, and with part and slot I open more doors on purpose.',
      'What the page puts into the slot stays in the page. It is styled there, and I only show it.',
      'Ids count only on their own side. So label and field stand together, or the tag itself is the field.',
      'I test by role and name, because an empty name cannot be seen.'
    ],
    follow: [
      ['How do you do dark mode in twenty components?', 'With custom properties that the page sets right at the top. They are inherited through every wall, so nobody has to tell the components anything. Inside, there are only jobs such as `var(--surface, white)`. If the page sets `color-scheme`, this is inherited as well, and `light-dark()` works in the shadow DOM too. What does not work is a rule like `.dark .card` from the page. And I always give a default, because the hotel does not know my tokens.'],
      ['When do you use delegatesFocus?', 'If the component wraps exactly one real field. Then `el.focus()` or a click on an empty place in it goes to this field, and `:focus` holds for the host as well. It does not solve the problem of the name, that is often confused. For a card with several buttons I leave it out, because it would be a surprise if a click on the text suddenly focused the first button.'],
      ['How do headings behave in the shadow DOM?', 'For the screen reader there is only one tree, the one in which the slots have been filled in. A heading inside is found just like one outside. So the **level** has to fit, and the component cannot know it. Therefore I let the page put the heading into a slot. If that is not possible, I offer an attribute `level` and set `aria-level` with it. A fixed `<h2>` inside the component is right on one page and wrong on the next.'],
      ['What does a search engine see?', 'The content in the slots stands in the page and is read normally. What only comes into being in the shadow DOM needs JavaScript, or declarative shadow DOM from the server. So what matters, name, year, description, I let the page write, and the component brings the frame, the button and the behaviour. That fits well with accessibility and with loading: the important things are there before my script.'],
      ['Can a dialog in the shadow DOM be a problem?', 'It used to be one often, because `z-index` and `overflow` of the page cut it off. With `<dialog>` and `popover` this has got better, because the browser lifts both into the top layer, from inside the wall too. What remains are the names: `aria-labelledby` of the dialog has to point to a heading in the same tree. And if a button in the page opens a popover inside with `popovertarget`, the id does not get through the wall there either. For that I offer a method, `card.open()`.']
    ],
    quiz: [
      ['The page has `button { width: 100% }`. What happens to the button in the card?', 'Nothing. Rules do not get in.'],
      ['The page has `body { font-family: Georgia }`. And now?', 'The card gets it too, because the font is inherited.'],
      ['`::slotted(h2)` and `h2` in the page set different margins. Who wins?', 'The page.'],
      ['The label is in the page, the input in the shadow DOM, the id is right. What does the screen reader say?', 'Only "edit". The field has no name.'],
      ['Why does `:host([hidden])` need a rule of its own?', 'Because `:host { display: block }` overrides the effect of `hidden`.'],
      ['What does `event.target` say in the page after a click on the inner button?', 'The tag, `clock-card`.'],
      ['When does `slotchange` come?', 'When the slot is filled for the first time, and with each change after that.']
    ],
    takeaways: [
      'Rules stop, inheritance goes through.',
      'Doors: custom property, part, slot.',
      'Slotted content belongs to the page.',
      'Against :host and ::slotted, the page wins.',
      'Label and field on the same side.',
      'Think of :host([hidden]).',
      'Outside, everything comes from the tag.',
      'Test by role and name.'
    ],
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
      good: [
        'Stops at the wall: rules and ids. Gets through: inherited values, custom properties, ::part() for released places, slotted content (stays in the page, is styled there). :host and ::slotted lose against the page. :host { display: block } needs :host([hidden]) { display: none }.',
        'A label in the page never finds an input in the shadow DOM: both inside, both in the page with a slot, or the tag itself as the field (formAssociated). Outside, event.target and activeElement are the host; own events need composed: true.'
      ],
      code: { lang: 'js', tags: ['web components', 'accessibility'], src: "const sheet = new CSSStyleSheet();                              // one for all cards\nsheet.replaceSync(`\n  :host { display: block; }  :host([hidden]) { display: none; }\n  .card { border: 2px solid var(--clock-line, #8a6d1f); }       /* door 1: a value */\n  ::slotted(h2) { margin: 0; }                                  /* only direct children, the page wins */\n`);\nclass ClockCard extends HTMLElement {\n  constructor() {\n    super();\n    const root = this.attachShadow({ mode: 'open' });\n    root.adoptedStyleSheets = [sheet];\n    root.innerHTML = `<article class=\"card\">\n      <slot name=\"title\">A clock without a name</slot><slot></slot>\n      <button part=\"more\" type=\"button\">Hear it strike</button></article>`;   // door 2: ::part(more)\n    root.querySelector('button').addEventListener('click', () =>\n      this.dispatchEvent(new CustomEvent('strike', { bubbles: true, composed: true })));\n  }\n}\ncustomElements.define('clock-card', ClockCard);\n\n// <clock-card><h2 slot=\"title\">Bracket clock</h2><p>From 1740.</p></clock-card>\n\n// WRONG: <label for=\"q\">Find</label><search-box>#shadow <input id=\"q\"></search-box>   -> no name\n// RIGHT: <search-frame><label for=\"q\">Find</label><input id=\"q\"></search-frame>       -> both in the page" }
    }
  });
})();
