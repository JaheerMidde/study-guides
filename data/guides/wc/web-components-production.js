(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: time on the left, a small page in the middle, what the element knows on the right.
  const fr = (when, page, knows, line, k = 'd-dim', c = 'f-grey') => `${B(14, 24, 130, 90, 'f-none', [when[0], 'd-bold d-small'], [when[1], S])}${A('M144 69 H166')}${B(170, 24, 300, 90, c, ...page.map((p, i) => [p, i ? S : R]))}${A('M470 69 H492')}${B(496, 24, 210, 90, 'f-blue', ...knows.map(p => [p, M]))}${T(360, 146, line, k + ' d-small d-mid')}`;

  registerGuide('web-components-production', {
    schema: 2,
    id: 'web-components-production', track: 'wc', order: 4, level: 'Hard',
    title: 'Web Components in production: design systems, Lit, framework interop, SSR and when not to',
    concepts: ['web components', 'design systems', 'architecture', 'server rendering'],
    verified: '2026-12-26',
    goal: 'The libraries of Marlbrook have five websites: two in WordPress, one in React, one in Vue and one in plain HTML. On each there is a box with the opening hours, built five times, and on two of them it is wrong. Gwendolyn builds **one** element for all of them, `<mb-hours>`. It works at once. Then the ordinary problems begin: in React the list arrives as "[object Object]", in WordPress it is empty for a second, and on some days a page shows an old version, on others the new one. By the end of this guide you will be able to solve all three, and to say when a web component is the wrong answer.',
    question: ['Would you build a design system with Web Components? What has to be considered in production, and when would you advise against it?'],
    ask: [
      'What does **one** element for five websites really save, and what does it cost?',
      'How do a list and an event get from React into the element?',
      'What do people see **before** the script has arrived?',
      'What happens if two versions of the same element are on one page?'
    ],
    plain: 'You build a component that is to work everywhere, in each framework and without any. How do you hand it over so that nobody has any trouble with it, and when is it better to leave it?',
    expects: [
      'That you ask first **how many** different frameworks there are.',
      'That you separate attributes, properties and events cleanly.',
      'That the content is there without JavaScript.',
      'That you know that names belong to the whole page.',
      'That you can also say no.'
    ],
    words: [
      ['Web component', 'An HTML tag of your own that the browser knows. Works without a framework.'],
      ['Custom element', 'The class behind the tag. Has to have a hyphen in its name.'],
      ['Shadow DOM', 'An inside of its own. CSS from outside does not get in, and that from inside does not get out.'],
      ['Light DOM', 'What stands between the opening and the closing tag, in the ordinary page.'],
      ['Slot', 'The place in the inside where the light DOM is shown.'],
      ['Attribute', 'Stands in the HTML and is always text.'],
      ['Property', 'A value on the object in JavaScript. Can be a list or a function.'],
      ['Upgrade', 'The moment at which the script comes and the browser turns the unknown tag into your element.'],
      ['Lit', 'A small library (about 5 KB) for building such elements.'],
      ['Declarative Shadow DOM', 'The inside comes as HTML from the server, in a <template shadowrootmode>.'],
      ['Registry', 'The list of the names and the classes that belong to them. There is one for the whole page.']
    ],
    prereqs: [['custom-element-lifecycle', 'when an element is set up and cleaned up'], ['shadow-dom-slots-a11y', 'what the wall lets through'], ['component-api-design', 'how one builds an interface that others like to use']],
    analogy: {
      title: 'a plug for the whole house',
      paras: [
        'A lamp from the shop fits in every room, in an old house and a new one, because everybody has agreed on the socket. The lamp does not need to know who built the house. That is a web component. The socket is HTML: a tag, attributes, events.',
        'But whoever has built only **one** house, with furniture that is fitted in everywhere, gains nothing from it. There the light is let into the cupboard, looks better, and knows when the door opens. And even with a lamp there is trouble: if two people in the same house have a lamp with the same name but different bulbs, sooner or later somebody screws in the wrong one.'
      ]
    },
    figures: [
      {
        id: 'five', viewBox: '0 0 720 200', title: 'When is it worth it?',
        desc: 'Left: five websites with three frameworks and without one: one element for all. Right: one website with React: a React component, the element would only cost.',
        caption: 'The gain grows with the number of different frameworks and not with the number of components.',
        svg: `${T(204, 22, 'Marlbrook: worth it', 'd-good d-small d-mid')}${['WordPress', 'WordPress', 'React', 'Vue', 'plain HTML'].map((n, i) => `${B(14 + i * 79, 34, 75, 44, 'f-grey', [n, S])}${A(`M${51 + i * 79} 78 L${168 + i * 18} 118`)}`).join('')}${B(119, 122, 170, 44, 'f-green', ['&lt;mb-hours>', M])}${T(560, 22, 'one application: not worth it', 'd-bad d-small d-mid')}${B(420, 34, 280, 44, 'f-blue', ['only React, one team', R])}${A('M560 78 V118')}${B(420, 122, 280, 44, 'f-yellow', ['a React component does the same,', S], ['with types, context and SSR for free', S])}`
      },
      {
        id: 'doors', viewBox: '0 0 720 214', title: 'Three doors into the element',
        desc: 'Attribute: text, from HTML, branch="Mill Lane". Property: anything, from JavaScript, el.days = list. Event: from the inside outwards, pick with detail.',
        caption: 'Text goes through the attribute, lists through the property, news comes out as an event. Nothing else.',
        svg: `${B(450, 30, 250, 150, 'f-blue', ['&lt;mb-hours>', M])}${[['attribute: always text', 'branch="Mill Lane"', 36, 0], ['property: anything', 'el.days = [ … ]', 88, 0], ['event: outwards', "'pick', { detail: { day } }", 140, 1]].map(([a, b, y, out]) => `${B(14, y, 300, 42, out ? 'f-green' : 'f-grey', [a, 'd-bold d-small'], [b, M])}${out ? A(`M446 ${y + 21} H318`, '-good') : A(`M314 ${y + 21} H446`)}`).join('')}`
      },
      {
        id: 'first', viewBox: '0 0 720 208', title: 'What is there when?',
        desc: 'Without preparation: nothing, then nothing, then the list appears and everything jumps. With a table in the page: readable at once, stays readable, becomes operable.',
        caption: 'In both cases the script takes just as long. The difference is what one sees during that time.',
        svg: `${['HTML has arrived', 'script is loading', 'script has arrived'].map((t, i) => T(225 + i * 194, 22, t, S + ' d-mid')).join('')}${T(14, 66, 'empty tag', R)}${T(14, 146, 'with a table', R)}${T(14, 162, 'in the page', S)}${[['(empty)', 'f-none d-dash'], ['(empty)', 'f-none d-dash'], ['list, page jumps', 'f-red']].map(([t, c], i) => B(134 + i * 194, 36, 182, 54, c, [t, R])).join('')}${[['Mon 9 to 5', 'f-green'], ['Mon 9 to 5', 'f-green'], ['Mon 9 to 5, clickable', 'f-green']].map(([t, c], i) => B(134 + i * 194, 116, 182, 54, c, [t, R])).join('')}${T(430, 196, 'and search engines, reading aids and printers see the table as well', 'd-dim d-small d-mid')}`
      },
      {
        id: 'names', viewBox: '0 0 720 204', title: 'Whoever comes first gets the name',
        desc: 'News widget brings version 1.4, catalogue brings version 2.1. On Monday the widget loads first: all get 1.4. On Tuesday the catalogue: all get 2.1. The second define call fails.',
        caption: 'A name can be given only once per page. Which version wins depends on which file was quicker.',
        svg: `${T(14, 28, 'Monday', 'd-bold d-small')}${B(90, 12, 170, 42, 'f-yellow', ['news: 1.4.0', R])}${B(270, 12, 170, 42, 'f-none d-dash', ['catalogue: 2.1.0', R])}${A('M440 33 H476')}${B(480, 12, 226, 42, 'f-red', ['everybody gets 1.4.0', R])}${T(14, 98, 'Tuesday', 'd-bold d-small')}${B(90, 82, 170, 42, 'f-none d-dash', ['news: 1.4.0', R])}${B(270, 82, 170, 42, 'f-yellow', ['catalogue: 2.1.0', R])}${A('M440 103 H476')}${B(480, 82, 226, 42, 'f-red', ['everybody gets 2.1.0', R])}${T(360, 160, 'customElements.define() a second time: NotSupportedError', M + ' d-mid')}${T(360, 186, 'if it is only checked with get(), nobody notices anything at all', 'd-warn d-small d-mid')}`
      },
      {
        id: 'size', viewBox: '0 0 720 170', title: 'What does it weigh?',
        desc: 'The own small base class with the element and define: 0.9 kilobytes compressed. Lit according to its documentation about 5. ',
        caption: 'Measured with esbuild and gzip: 896 bytes for the three files of this guide. The 5 KB are what Lit says about itself. For more than two or three elements they are well spent.',
        svg: `${T(14, 48, 'this guide, 3 files', R)}<rect class="f-green" x="220" y="26" width="81" height="34" rx="4"/>${T(312, 48, '0.9 KB', 'd-bold d-small')}${T(14, 104, 'Lit, says Lit', R)}<rect class="f-blue" x="220" y="82" width="450" height="34" rx="4"/>${T(660, 104, 'about 5 KB', 'd-bold d-small d-end')}${T(360, 150, 'one library for all elements, not one for each', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'load', viewBox: '0 0 720 158', title: 'From the HTML to the finished element',
      desc: 'Seven frames. HTML with a table, list set early, script arrives, early value is rescued, drawing once, click, second version comes.',
      svg: `<g class="step-frame" data-caption="Step 1: the HTML arrives. The browser does not know mb-hours, and that does no harm: it shows what is inside. The table with the opening hours can be read, without any script.">${fr(['0.2 s', 'HTML'], ['Mill Lane', 'Mon  9 to 5', 'Tue  closed'], ['unknown tag'], 'the content is there', 'd-good', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 2: the page has already set the list: el.days = [ … ]. But our class has not come yet. So the value lies directly on the object, like any other property, and nobody is listening.">${fr(['0.4 s', 'script of the page'], ['Mill Lane', 'Mon  9 to 5', 'Tue  closed'], ['days: [ … ]', 'on the object'], 'set too early: nobody hears it', 'd-warn', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 3: our script arrives, define() gives the name to the class. The browser upgrades each mb-hours in the page. From now on there is a setter, but the early value lies in front of it and hides it.">${fr(['0.9 s', 'our script'], ['Mill Lane', 'Mon  9 to 5', 'Tue  closed'], ['getter, setter', 'hidden!'], 'without the next step the list is lost', 'd-warn', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: connectedCallback finds the early value, takes it away from the object and sets it once more. This time it goes through the setter.">${fr(['0.9 s', 'connected'], ['Mill Lane', 'Mon  9 to 5', 'Tue  closed'], ['delete this.days', 'this.days = early'], 'two lines, and the order does not matter any more', 'd-good', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 5: it is drawn once, even if five values were set. The list takes the place of the table. Nothing jumps, since the same thing stands there as before.">${fr(['0.9 s', 'drawn'], ['Mon: 9 to 5', 'Tue: closed', 'as buttons'], ['draw()', 'once'], 'five changes, one drawing', 'd-good', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 6: somebody taps on Monday. The element does not know what is to happen then. It reports it: pick, with the day. React, Vue or WordPress decide what to do with it.">${fr(['12 s', 'tap'], ['Mon: 9 to 5', 'Tue: closed', ''], ["'pick'", '{ day: Mon }'], 'report it, do not decide it', 'd-good', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: the news widget now brings its own old mb-hours, 1.4.0. The name has been given. Our define() does not throw an error but it warns: 2.1.0 was here first, 1.4.0 is NOT used.">${fr(['14 s', 'news widget'], ['Mon: 9 to 5', 'Tue: closed', ''], ['2.1.0 stays', 'warning'], 'somebody has to know about it', 'd-warn', 'f-yellow')}</g>`
    }],
    bigPicture: [
      'Web components are built into the browser, so they do not grow old with a framework. This is their strength: one element for five websites, today and in ten years. But a browser only gives you the **socket**. Everything that a framework does for you besides, drawing efficiently, types, rendering on the server, handing data through many levels, you either get from a small library or you do it yourself.',
      { figure: 'five' },
      'So the first question is not "Are web components good?" but "How many different worlds have to use the same thing?" With one world the answer is almost always: take its own components. With three it is different.'
    ],
    stepsIntro: ['Marlbrook and its people are invented. The element is real and has ten tests in jsdom 31, two of them with the real React 19.3.1. Lit is not installed here; what is said about it comes from its documentation. Declarative shadow DOM and scoped registries could not be tried out, since jsdom does not know them.'],
    steps: [
      {
        title: 'check the reason',
        body: [
          { stepper: 'load' },
          'Count. How many frameworks, how many teams, how many kinds of pages are there? Marlbrook: three frameworks, two sites without any, one element that has to be the same everywhere. That is a good case.',
          'Then begin with the **leaves**: button, badge, opening hours. Things that show something and report something, but do not contain anything complicated. A table with sorting, filtering and editing is the worst first element. It needs everything in which web components are weak.'
        ]
      },
      {
        title: 'build three doors, and no more',
        body: [
          { figure: 'doors' },
          'In an **attribute** there is always text. It is good for `branch="Mill Lane"`, since then the editorial staff can also write it in WordPress. A list does not belong in there. In the case of Euphemia, who works with the React site, it became `[object Object]` with an old React version.',
          'Lists come in as a **property**. News goes out as an **event**, with what matters in `detail`. `bubbles: true` lets it rise. `composed: true` lets it also get out of another shadow in which our element may stand. A test puts it into one.',
          'Keep attribute and property in step for simple text. And do not write anything back into the page from inside: an element that changes its own attributes gets in the way of React, which believes that they belong to it.'
        ]
      },
      {
        title: 'rescue what was set too early',
        body: [
          'In WordPress the script of the page often runs **before** yours. Then `el.days = […]` is set on an element that the browser does not know yet. The value lies directly on the object. When your class comes later, its setter is on the prototype, and the value in front hides it. The list seems to have disappeared. Afterwards, every further change is ignored as well.',
          'The remedy is in `base.js`, in `connectedCallback`: if the object has the property itself, remember the value, delete it, set it again. Three lines. The best practices on web.dev call it "lazy properties", and Lit does it for you. Whoever builds by hand forgets it, and gets a fault that only happens on slow connections.'
        ]
      },
      {
        title: 'the first picture without a script',
        body: [
          { figure: 'first' },
          'The simplest solution is also the best one: put the content **into the page**. Between the tags there is an ordinary table. Without a script it is readable, with a script the element replaces it. Jocelyn can write it by hand in WordPress.',
          'If the inside has to have its own appearance from the beginning, there is **declarative shadow DOM**: `<template shadowrootmode="open">` in the HTML from the server. When reading, the browser makes a shadow out of it, without JavaScript. Three things to know: it only works when the page is being **parsed**, not with `innerHTML`. In the constructor you have to reuse the existing `shadowRoot`. And each element brings its inside along again, so a hundred buttons mean a hundred times the same CSS in the HTML.',
          { callout: { kind: 'version', paras: ['According to web.dev, declarative shadow DOM has been available in all three large browser engines since August 2024. React writes attributes with text into the HTML on the server but leaves out a list. In the test, `<mb-hours branch="Mill Lane">Mon 9 to 5</mb-hours>` came out. The list only arrives in the browser.'] } }
        ]
      },
      {
        title: 'in React, Vue and all the others',
        body: [
          'React 19 looks at runtime whether the element has a property with this name. If yes, it sets it, if not, it writes an attribute. Events are bound with `on` and the exact name: `onpick={…}`. In the test, the list arrived as the same object, and a click came back. The site "Custom Elements Everywhere" tests this for many frameworks: React 19, Vue, Angular, Svelte and Solid pass all the tests.',
          'Two things are nevertheless your job. **Types**: without a declaration, TypeScript does not know `<mb-hours>`. Deliver them along, generated from a description of all your elements. And **names of events**: small letters without a hyphen, such as `pick`. They cause the least trouble in all the frameworks.',
          'With React 18 and older, a list became text. If somebody still uses it, they need a small wrapper that sets the property via a `ref`.'
        ]
      },
      {
        title: 'two versions on one page',
        body: [
          { figure: 'names' },
          'On some days the catalogue showed the old box. The news widget brought its own copy with it, version 1.4, and the name belongs to the one who comes first. The second `define` throws an error. Most people then write `if (!customElements.get(…))` around it. This makes the error go away, but not the problem: now it is silent.',
          '`define` in this guide looks at which version is there, and **says it**. If the first number is different, it does not fit. There are three ways out: only one place on the page is allowed to load the elements. Or the large version stands in the name, `mb2-hours`. Or a registry of its own for each shadow.',
          { callout: { kind: 'version', paras: ['Registries of their own (`new CustomElementRegistry()`) are in Chrome and Edge since version 146, in Safari since 26 and in Firefox since 159, that is, October 2026. This is very recent. Until your visitors have them, "one place loads" is the most reliable rule.'] } }
        ]
      },
      {
        title: 'know when to say no',
        body: [
          { figure: 'size' },
          'If you build more than two or three elements, take a library. Lit weighs about 5 KB according to its own information and does what takes up half of this guide: collecting changes, rescuing early values, drawing only what is different.',
          'And say no if there is only one framework. If components have to get a lot from outside, such as language, theme and permissions through many levels: each framework has something for this, the browser does not. If forms are the main thing: it is possible with `ElementInternals`, but it is work. If everything has to be finished on the server, with data: that is easier in the framework.',
          { table: { title: 'Web component or component of the framework?', head: ['Situation', 'I would take', 'Why'], rows: [
            ['Five sites, three frameworks', 'web components', 'built once, the same everywhere'],
            ['One React application', 'React components', 'types, context and server come with it'],
            ['Box in a CMS, written by editors', 'web component', 'a tag that anybody can write'],
            ['Widget on other people’s pages', 'web component with shadow', 'their CSS does not get in'],
            ['Large table with editing', 'framework, or a finished product', 'too much would have to be rebuilt'],
            ['Only colours and spacing to be shared', 'CSS variables', 'needs no component at all']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the counter-question: "How many frameworks are there?" Then name one advantage, one price and one trap: works everywhere, server rendering is laborious, names belong to the whole page.',
      'The story with the two versions is well suited for a follow-up question. It shows that you have had it in operation and not only built it at home.'
    ],
    staffIntro: 'At staff level it is less about the technology than about who looks after it: a design system is a product with customers, and most fail because of that.',
    staffPoints: [
      { title: 'Who gets rung up?', body: [
        'A library of elements without a team is dead after a year. Before you write the first one, clarify three things. Who answers questions, on which days? Who decides whether a wish is accepted? Who pays? At Marlbrook it was a day and a half per week for Gwendolyn, written into the budget. And every site has one person who tries out new versions. If nobody wants to give this time, build one element for a real problem, and no system.'
      ] },
      { title: 'Give way below the elements too', body: [
        'If somebody needs something special, they copy your element, and then it is lost. So offer three levels. At the bottom the values: colours and spacing as CSS variables, which get through the shadow. In the middle the logic without appearance: "which days are open?" as a function. At the top the finished element. Whoever does not get along with the top goes down one level and still remains with you. Euphemia’s team uses only the two lower ones. That is not a defeat.',
        { callout: { kind: 'staff', paras: ['Do not measure how many teams have installed the library. Measure how many opening hours on the pages come from it, and how many are still built by hand. A script that searches the pages for `mb-hours` takes an hour to write.'] } }
      ] },
      { title: 'Plan versions like a public interface', body: [
        'The tag, the attributes, the properties, the events, the `part` names and the CSS variables are all part of the interface. If one of them changes, it is a new large version. Between two large versions there is half a year in which both work and the old one warns. On pages with parts from several teams, one place loads the elements for everybody, with a fixed version for each page. This is boring to organise and saves you Mondays such as the one at Marlbrook.'
      ] },
      { title: 'Size and accessibility for each element', body: [
        'Set a limit for each element, say 5 KB, and let the build report it if one goes above it. Load rare elements only when their tag appears on the page. And check accessibility **in the finished page**, not only in the example: a label in the page and a field in the shadow do not find each other via `id`. This is the most frequent real fault with shadow DOM. For elements that show only text, one may also do without the shadow. It is a choice and not a duty.'
      ] }
    ],
    walks: [
      { label: 'base.js: what a small library does', lang: 'js',
        code: `// The part a small library such as Lit takes off your hands.
export class Part extends HTMLElement {
  static props = {};                       // { days: [], branch: '' }
  #waiting = false;

  static make() {                          // once per class: getters and setters
    if (Object.hasOwn(this, 'made')) return;
    this.made = true;
    for (const [name, start] of Object.entries(this.props)) {
      const key = Symbol(name);
      Object.defineProperty(this.prototype, name, {
        get() { return key in this ? this[key] : start; },
        set(v) { if (v === this[name]) return; this[key] = v; this.#later(); },
      });
    }
  }

  connectedCallback() {
    for (const name of Object.keys(this.constructor.props)) {
      if (!Object.hasOwn(this, name)) continue;   // set BEFORE the script came:
      const early = this[name];                   // it hides our setter
      delete this[name];
      this[name] = early;
    }
    this.#later();
  }

  #later() {                               // five changes, one drawing
    if (this.#waiting) return;
    this.#waiting = true;
    queueMicrotask(() => { this.#waiting = false; if (this.isConnected) this.draw(); });
  }
}`,
        notes: [
          'If you leave out `delete this[name]`, the first test fails: the list set early disappears.',
          'Lit does all this and more. It is worth having written it once in order to know what one gets.'
        ] },
      { label: 'hours.js: the element', lang: 'js',
        code: `import { Part } from './base.js';

// <mb-hours branch="Mill Lane"> … a table that can be read without us … </mb-hours>
export class Hours extends Part {
  static version = '2.1.0';
  static props = { days: null, branch: '' };
  static observedAttributes = ['branch'];
  attributeChangedCallback(name, old, now) { this[name] = now ?? ''; }

  constructor() {
    super();
    this.root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
  }

  draw() {
    if (!this.days) {                      // no data yet: leave the text from the page
      this.root.replaceChildren(document.createElement('slot'));
      return;
    }
    const list = document.createElement('ul');
    list.setAttribute('part', 'list');
    for (const { day, open } of this.days) {
      const item = document.createElement('li'), button = document.createElement('button');
      button.type = 'button';
      button.textContent = \`\${day}: \${open ?? 'closed'}\`;
      button.addEventListener('click', () => this.dispatchEvent(new CustomEvent(
        'pick', { detail: { day, open }, bubbles: true, composed: true })));
      item.append(button);
      list.append(item);
    }
    this.root.replaceChildren(list);
  }
}`,
        notes: [
          'Without data the inside is only a slot. So the table from the page stays visible.',
          '`textContent` and not HTML: what comes from the editorial staff stays text.'
        ] },
      { label: 'define.js: giving a name, with an open ear', lang: 'js',
        code: `// Names belong to the whole page, and a name can be given only once.
export function define(name, Class, { registry = customElements, warn = console.warn } = {}) {
  const there = registry.get(name);
  if (!there) {
    Class.make?.();
    registry.define(name, Class);
    return 'defined';
  }
  if (there === Class || there.version === Class.version) return 'already there';
  const [a, b] = [there.version, Class.version].map(v => String(v).split('.')[0]);
  warn(\`<\${name}>: \${there.version} was here first, \${Class.version} is NOT used\`);
  return a === b ? 'the other one, should fit' : 'the other one, does NOT fit';
}`,
        notes: [
          'The same version twice is normal and stays quiet. A different one gets a warning, best of all also to your error reports.',
          '`registry` can be handed in. So the same function also works for a registry of its own.'
        ] },
      { label: 'server.js: HTML for the first picture', lang: 'js',
        code: `const safe = s => String(s).replace(/[&<>"]/g, c => \`&#\${c.charCodeAt(0)};\`);

// HTML for the first picture, without any JavaScript in the browser.
// The table stands in the page itself: readable, searchable, printable.
export function hoursHtml({ branch, days }) {
  const rows = days.map(d =>
    \`<tr><th scope="row">\${safe(d.day)}</th><td>\${safe(d.open ?? 'closed')}</td></tr>\`);
  return \`<mb-hours branch="\${safe(branch)}">
  <template shadowrootmode="open"><style>:host { display: block; }</style><slot></slot></template>
  <table><caption>\${safe(branch)}</caption>\${rows.join('')}</table>
</mb-hours>\`;
}`,
        notes: [
          'The table stands in the light DOM and not in the template. So search engines and old browsers see it too.',
          'Everything that comes from outside goes through `safe`.'
        ] }
    ],
    demos: [
      {
        title: 'Slow line: what do people see?',
        intro: 'Set when the scripts arrive, and what is built in. The course of events is calculated.',
        markup: `<div class="demo-controls"><label>The page sets the list after, ms <input type="range" class="sl-p" min="100" max="3000" step="100" value="400"></label><label>Our script arrives after, ms <input type="range" class="sl-s" min="100" max="3000" step="100" value="1800"></label><label><input type="checkbox" class="sl-t"> table in the page</label><label><input type="checkbox" class="sl-r"> rescue early values</label></div>
          <div class="demo-stage"><p class="sl-out"></p></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const p = +$('.sl-p').value, s = +$('.sl-s').value, table = $('.sl-t').checked, rescue = $('.sl-r').checked, lost = p < s && !rescue, ready = lost ? Infinity : Math.max(p, s), rows = []; for (let t = 0; t <= 3000; t += 500) rows.push(`${String(t).padStart(4)} ms  ${t >= ready ? 'list with buttons' : table ? 'table, readable' : '(empty)'}`); G.put($('.sl-out'), rows.join('\n')); G.put($('.sl-read'), lost ? `The list was set ${s - p} ms too early and is lost. ${table ? 'At least the table is there.' : 'The box stays empty.'}` : `Ready after ${ready} ms. ${table ? 'Readable from the beginning, and nothing jumps.' : `Empty until then, and after that everything below it jumps.`}`); }
          for (const x of ['.sl-p', '.sl-s', '.sl-t', '.sl-r']) $(x).addEventListener('input', show); show();
        },
        read: 'On a fast line (our script after 200 ms) everything works. That is why the developer never saw this fault.'
      },
      {
        title: 'Who gets the name?',
        intro: 'Two parts of the page bring their own mb-hours with them. Change which file is quicker.',
        markup: `<div class="demo-controls"><label>News loads in, ms <input type="range" class="na-a" min="50" max="1000" step="50" value="300"></label><label>News brings <select class="na-v"><option>1.4.0</option><option>2.0.3</option><option>2.1.0</option></select></label><label>Catalogue loads in, ms <input type="range" class="na-b" min="50" max="1000" step="50" value="500"></label></div>
          <p class="demo-readout na-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const a = +$('.na-a').value, b = +$('.na-b').value, v = $('.na-v').value, news = { who: 'News', v, t: a }, cat = { who: 'Catalogue', v: '2.1.0', t: b }, [one, two] = a <= b ? [news, cat] : [cat, news]; G.put($('.na-read'), `${one.who} is first: everybody gets ${one.v}. ${one.v === two.v ? 'Both bring the same one, no problem.' : one.v[0] === two.v[0] ? `${two.who} wanted ${two.v}. The first number is the same, it should fit.` : `${two.who} wanted ${two.v} and gets something that does NOT fit. A few milliseconds decide.`}`); }
          for (const x of ['.na-a', '.na-v', '.na-b']) $(x).addEventListener('input', show); show();
        },
        read: 'Leave everything as it is and only make the news slower than the catalogue. That is all that was different on Tuesday.'
      }
    ],
    mistakes: [
      { wrong: 'Web components although there is only one framework.', right: 'Its own components. The gain comes from the number of worlds.' },
      { wrong: 'Handing over a list as an attribute.', right: 'Text as an attribute, everything else as a property.' },
      { wrong: 'Forgetting values that were set before the script.', right: 'Look for them in `connectedCallback` and set them again.' },
      { wrong: 'An empty tag that waits for the script.', right: 'Put the content into the page, and let the element improve it.' },
      { wrong: '`if (!customElements.get(…))`, and finished.', right: 'Compare the versions and report it.' },
      { wrong: 'A label outside for a field inside the shadow.', right: 'Both on the same side of the wall.' },
      { wrong: 'Beginning with the large table.', right: 'Leaves first: button, badge, opening hours.' }
    ],
    say: [
      'First I would ask how many different frameworks and kinds of pages there are. With several, web components are a good basis for a design system: built once, the same everywhere, independent of the framework. With only one I would take its own components.',
      'The interface has three doors: text as attributes, lists as properties, news as events. React 19 can do this, it sets properties if the element has them. I deliver types with it.',
      'For the first picture I put the content into the page itself, so that it can be read without JavaScript. If need be, I use declarative shadow DOM. And I rescue values that were set before the script arrived, or I take Lit, which does it.',
      'In operation the most important trap is that names belong to the whole page. Two versions mean that the quicker one wins. So one place loads the elements, and define warns. And a design system needs people who look after it, otherwise no technology helps.'
    ],
    follow: [
      ['How does theming work if the shadow keeps out CSS?', 'CSS variables get through, since they are inherited. So the element uses `var(--action, #2563eb)`, with a sensible value if nobody sets one. For individual places there is `part`: inside `part="list"`, outside `mb-hours::part(list)`. I use this sparingly, because every `part` is a promise about the inside. What I would not do: offer an attribute such as `css="…"`. And inherited things such as font and text colour come in by themselves, that is mostly wanted. If an element is to look the same on someone else’s page, I set these on `:host` once.'],
      ['Shadow DOM: yes or no?', 'If the element lives on pages whose CSS I do not know, such as a widget with customers: yes. If all the pages belong to us and have the same CSS: often not. Without a shadow, labels and `aria` connections work across the border, forms are simple, and the existing CSS applies. In return, there are no slots, and one has to keep the names of the classes clean. One can decide it for each element. It is a common mistake that people think a web component always needs a shadow.'],
      ['How do you test such a library?', 'On three levels. The logic without a browser. Each element in jsdom or better in a real browser: attributes, properties, events, setting early, removing and putting back in. And then **in each framework** a tiny page with the same five checks: does the list arrive, does the event come out, does it survive a rerender? That is what Custom Elements Everywhere does publicly, and one can copy the idea. Then pictures for comparison and a check of accessibility. The tests in the frameworks find the most, since the authors only ever look at their own example.'],
      ['Can one use React inside a web component?', 'Yes. In `connectedCallback` you create a root in the shadow, in `disconnectedCallback` you clean it up. It is a good way of bringing an existing React component into WordPress. But each page then loads React, possibly in several versions, and that is 60 kilobytes for an opening hours box. For one large part of a page, such as a booking, it is fine. For twenty small elements it is not. And think of the events: what React catches inside does not come out by itself.'],
      ['What about server rendering with data from a database?', 'This is where web components are weakest. A framework renders the same component on the server and in the browser. With elements you need something that writes the HTML on the server. Lit has a package for this in its laboratory section. For simple things I write a function such as `hoursHtml` here. Then the same appearance exists twice, once as a string and once in `draw`. A test that compares the two is worth it. If almost everything has to come from the server with data, I would advise against web components as a basis and only use them for individual islands.']
    ],
    quiz: [
      ['When are web components worthwhile for a design system?', 'When several different frameworks, or pages without one, need the same thing.'],
      ['Why does a list not belong in an attribute?', 'Attributes are always text. A list belongs in a property.'],
      ['The page sets el.days before the script is there. What happens?', 'The value lies on the object and hides the later setter. One has to delete it and set it anew.'],
      ['Which version wins if two define the same name?', 'The one that is loaded first. The second define throws an error.'],
      ['Where does declarative shadow DOM work, where not?', 'When the page is being parsed. Not with innerHTML.'],
      ['How does React 19 decide between property and attribute?', 'At runtime: if the element has a property with this name, it is set.'],
      ['How does a colour get into the shadow?', 'Through CSS variables, or via ::part.']
    ],
    takeaways: [
      'Count the worlds, not the components.',
      'Text in, lists in, news out: three doors.',
      'Rescue what was set too early.',
      'The content belongs in the page.',
      'A name belongs to the whole page.',
      'Compare versions, and say it aloud.',
      'From three elements on, take Lit.',
      'No people, no design system.'
    ],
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
      good: [
        'Worth it with **several frameworks** or pages without one; with only one, take its own components. Three doors: text as an **attribute**, lists as a **property**, news as an **event** (`detail`, `bubbles`, `composed`). React 19 sets properties if the element has them; `onpick={…}` for events. Values set before the script arrives hide the setter: delete and set again in `connectedCallback` (Lit does it).',
        'First picture: content in the **light DOM**, or declarative shadow DOM (only when parsing, reuse `this.shadowRoot`). **Names belong to the page**: the version loaded first wins, so one place loads, `define` compares versions and warns; scoped registries only since October 2026 in all large browsers. Theming via CSS variables and `::part`. A design system needs people, versions and a way out for special wishes.'
      ],
      code: { lang: 'js', tags: ['web-components', 'custom-elements', 'design-system', 'lit', 'ssr'], src: "class Hours extends HTMLElement {\n  static version = '2.1.0';\n  static observedAttributes = ['branch'];\n  #days = null;\n  constructor() {\n    super();\n    this.root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });  // from the server?\n  }\n  get days() { return this.#days; }\n  set days(v) { this.#days = v; this.draw(); }\n  connectedCallback() {\n    if (Object.hasOwn(this, 'days')) {          // set before the script arrived\n      const early = this.days; delete this.days; this.days = early;\n    }\n    this.draw();\n  }\n  attributeChangedCallback() { this.draw(); }\n  draw() {\n    if (!this.#days) return this.root.replaceChildren(document.createElement('slot'));\n    /* … textContent, buttons … */\n  }\n  report(day) {\n    this.dispatchEvent(new CustomEvent('pick', { detail: { day }, bubbles: true, composed: true }));\n  }\n}\n\nconst there = customElements.get('mb-hours');\nif (!there) customElements.define('mb-hours', Hours);\nelse if (there.version !== Hours.version) console.warn('mb-hours', there.version, 'was here first');\n\n// HTML:     <mb-hours branch=\"Mill Lane\"><table>…</table></mb-hours>\n// React 19: <mb-hours branch=\"Mill Lane\" days={days} onpick={e => open(e.detail.day)} />" }
    }
  });
})();
