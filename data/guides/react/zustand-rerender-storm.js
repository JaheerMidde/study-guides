(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const PARTS = ['Tube', 'Lens', 'Mount', 'Price', 'Summary', 'Order', 'Preview', 'Angle'];
  // One stepper frame: the store on the left, eight components on the right with renders per second.
  const fr = (what, v, note, k = 'd-dim') => {
    const sum = v.reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
    return `${B(12, 48, 140, 96, 'f-blue', ['store', 'd-bold'], [what, 'd-mono d-small'])}${A('M152 96 H196')}
      ${PARTS.map((n, i) => { const c = v[i], hot = typeof c === 'number' && c > 0; return B(204 + (i % 4) * 128, 20 + Math.floor(i / 4) * 82, 120, 70, c === 'ref' ? 'f-purple' : hot ? (c >= 60 ? 'f-red' : 'f-yellow') : 'f-green', [n, 'd-bold d-small'], [c === 'ref' ? 'moves, no render' : c === 1 ? 'once' : hot ? c + ' a second' : 'quiet', S]); }).join('')}
      ${T(204, 202, v.includes(1) ? sum + ' renders, and then calm' : 'together: ' + sum + ' renders a second', (sum >= 60 ? 'd-bad' : 'd-good') + ' d-bold')}${T(12, 226, note, k)}`;
  };

  registerGuide('zustand-rerender-storm', {
    schema: 2,
    id: 'zustand-rerender-storm', track: 'react', order: 29, level: 'Hard',
    title: 'Stop a Zustand re-render storm in a live device configurator',
    concepts: ['react', 'zustand', 'performance', 'state'],
    verified: '2026-12-24',
    goal: 'On a page you can put together your own telescope: tube, lens, mount. When you turn the preview with your finger, it jerks, although turning changes only one single number. The reason is that the whole page renders sixty times a second. By the end of this guide you will be able to explain how Zustand decides who renders, recognise the three selectors that cause such a storm, choose between a single value, `useShallow`, and a direct subscription, and drive a fluid preview without any React render at all.',
    question: ['Stop a Zustand re-render storm in a live device configurator.'],
    ask: [
      'Why does `const { lens } = useConfig();` render when only the **angle** changes?',
      'Why does `useConfig(s => ({ a: s.a, b: s.b }))` cause a storm, and even an **endless loop** in Zustand 5?',
      'Compare **single selectors**, **`useShallow`**, and a direct **`subscribe`**.',
      'How do you handle a drag with 60 updates a second in a configurator built on Zustand?'
    ],
    plain: 'Many parts of a page read from one common store. One tiny value changes very often, and suddenly everything is redrawn all the time. How do you make sure that only those parts react which really need this value?',
    expects: [
      'That you know that Zustand compares the **result of the selector**, and nothing else.',
      'That you can explain why a new object is always "**different**".',
      'That you **count** the renders before and after.',
      'That you separate values which change **often** from values which change seldom.',
      'That you know when a value does not need to go through **React** at all.'
    ],
    words: [
      ['Store', 'A place outside the components in which common state is kept.'],
      ['Zustand', 'A small library for such stores. The name is the German word for "state".'],
      ['Selector', 'A function that takes from the store what a component needs.'],
      ['Subscription', 'The agreement to be told about each change of the store.'],
      ['Reference', 'The identity of an object. Two objects with the same content have different references.'],
      ['`Object.is`', 'The comparison that asks: is it exactly the same value or the same object?'],
      ['Shallow comparison', 'Comparing two objects field by field, but only on the first level.'],
      ['`useShallow`', 'A hook that returns the old result as long as it is equal in a shallow comparison.'],
      ['`getState()`', 'Reads the store at once, without subscribing.'],
      ['`subscribe()`', 'Calls a function on each change, without React.'],
      ['Transient update', 'A change that goes directly to the page, past React.'],
      ['Ref', 'A box in React for something that may change without a render, for example an element.'],
      ['Derived value', 'A value that can be worked out from others, such as the total price.'],
      ['Frame', 'One picture on the screen, usually 60 a second.']
    ],
    prereqs: [['what-causes-rerender', 'what makes a component render'], ['react-context-rerenders', 'the same problem with context'], ['react-profiler-slow-device-list', 'how to see who rendered and why']],
    analogy: {
      title: 'the news agency',
      paras: [
        'An agency sends out news by telephone. You subscribe and may say what interests you. If you say "**everything**", the telephone rings with every report, day and night, even if you only wanted the weather. That is a store without a selector.',
        'So you say "only the weather". The agency remembers what it told you last and calls only if it has changed. "Rain" and "rain" are the same, so the telephone stays silent. But if you order "**a letter with** weather and traffic", somebody writes a new letter each time. The agency compares the letters and not the contents. A new sheet of paper is a different letter, so it rings again. You need somebody who opens the letter and compares it line by line. This helper is called `useShallow`.'
      ]
    },
    figures: [
      {
        id: 'storm', viewBox: '0 0 720 250', title: 'One number, and everybody jumps up',
        desc: 'On the left the store with tube, lens, mount and angle. The angle changes 60 times a second. In the middle all components are subscribed to the whole store, so all eight render, 480 times a second. On the right each one is subscribed to its own value. Only the angle display renders.',
        caption: 'The store is not to blame. What counts is **what** each component has ordered.',
        svg: `${B(12, 50, 130, 130, 'f-blue', ['store', 'd-bold'], ['tube, lens', M], ['mount', M], ['angle ↻', 'd-mono d-warn'])}${T(77, 204, '60 changes a second', S + ' d-mid')}
          ${T(300, 26, 'all order everything', 'd-title d-mid')}${T(580, 26, 'each orders one value', 'd-title d-mid')}${A('M142 100 H170', '-bad')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => B(178 + (i % 4) * 64, 60 + Math.floor(i / 4) * 56, 60, 48, 'f-red', [PARTS[i], 'd-small'])).join('')}${T(300, 204, '8 × 60 = 480 renders a second', 'd-bad d-mid')}${L('M440 12 V236')}
          ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => B(456 + (i % 4) * 64, 60 + Math.floor(i / 4) * 56, 60, 48, i === 7 ? 'f-yellow' : 'f-green', [PARTS[i], 'd-small'])).join('')}${T(580, 204, 'only the one that shows it', 'd-good d-mid')}`
      },
      {
        id: 'decide', viewBox: '0 0 720 216', title: 'How the store decides',
        desc: 'After each change the store runs your selector again. It compares the new result with the old one by Object.is. If they are the same, nothing happens. If they are different, the component renders. Two examples: the lens is "80 mm" both times, so the same. An object with lens and tube is new each time, so different.',
        caption: 'Every selector runs on **every** change. Only its result decides about rendering.',
        svg: `${B(12, 70, 110, 60, 'f-blue', ['set(…)', M], ['a change', S])}${A('M122 100 H148')}${B(156, 70, 140, 60, 'f-grey', ['selector', 'd-bold'], ['runs again', S])}${A('M296 100 H322')}${B(330, 70, 150, 60, 'f-purple', ['Object.is', M], ['old and new result', S])}${A('M480 84 L526 52', '-good')}${A('M480 116 L526 148', '-bad')}
          ${B(534, 22, 174, 56, 'f-green', ['the same: nothing', 'd-bold d-small'], ['"80 mm" and "80 mm"', S])}${B(534, 122, 174, 56, 'f-red', ['different: render', 'd-bold d-small'], ['{…} and a new {…}', S])}${T(240, 172, 'The angle was changed.', 'd-dim d-mid')}${T(240, 192, 'The selector asks only for the lens.', 'd-dim d-mid')}`
      },
      {
        id: 'forms', viewBox: '0 0 720 276', title: 'Four ways to ask for two values',
        desc: 'Four rows, for a change of the angle only. The whole store: a new state object, renders. An object from a selector: a new object, renders, and endless loop in version 5. The same with useShallow: the fields are equal, the old object is returned, quiet. Two single selectors: texts are equal, quiet.',
        caption: 'Rows three and four are **both right**. Rows one and two look just as harmless.',
        svg: `${T(12, 24, 'in the component', 'd-dim')}${T(418, 24, 'result', 'd-dim')}${T(560, 24, 'the angle changes', 'd-dim')}${[['const { tube, lens } = useConfig()', 'whole state', 'renders', 'f-red'], ['useConfig(s =&gt; ({ tube: s.tube, lens: s.lens }))', 'new object', 'loop in version 5', 'f-red'], ['useConfig(useShallow(s =&gt; ({ … })))', 'old object', 'quiet', 'f-green'], ['useConfig(s =&gt; s.tube), useConfig(s =&gt; s.lens)', 'two texts', 'quiet', 'f-green']].map(([a, b, c, k], i) => `${B(12, 38 + i * 58, 392, 46, 'f-grey', [a, 'd-mono d-small'])}${B(414, 38 + i * 58, 130, 46, k, [b, 'd-small'])}${T(560, 66 + i * 58, c, k === 'f-red' ? 'd-bad' : 'd-good')}`).join('')}`
      },
      {
        id: 'past', viewBox: '0 0 720 240', title: 'Past React, for the preview',
        desc: 'Two ways. Above: the finger moves, the store changes, the component renders, React compares, and the element is changed. 60 times a second. Below: the finger moves, the store changes, a subscribed function writes the angle straight into the style of the element. React does nothing.',
        caption: 'React is good at **what** is there. For **where it is at this moment** it is not needed.',
        svg: `${T(12, 24, 'through React', 'd-bold')}${[['finger', 'f-grey'], ['store', 'f-blue'], ['render', 'f-red'], ['compare', 'f-red'], ['element', 'f-grey']].map(([n, k], i) => `${B(12 + i * 142, 38, 112, 48, k, [n, 'd-small'])}${i < 4 ? A(`M${124 + i * 142} 62 H${146 + i * 142}`) : ''}`).join('')}${L('M12 112 H708')}
          ${T(12, 142, 'with subscribe', 'd-bold')}${B(12, 156, 112, 48, 'f-grey', ['finger', 'd-small'])}${A('M124 180 H146')}${B(154, 156, 112, 48, 'f-blue', ['store', 'd-small'])}${A('M266 180 H572', '-good')}${T(420, 170, 'ref.current.style.rotate = …', 'd-mono d-small d-mid d-good')}${B(580, 156, 112, 48, 'f-green', ['element', 'd-small'])}${T(420, 206, '0 renders', 'd-good d-bold d-mid')}`
      },
      {
        id: 'often', viewBox: '0 0 720 224', title: 'Where does a value belong?',
        desc: 'Three columns. The order: tube, lens, mount. It changes with a click, is stored and sent. It belongs in the common store. The view: angle and zoom. It changes 60 times a second and nobody stores it. It belongs in a store of its own or in a ref. Values that can be worked out: price, delivery time. They belong in no store, they are calculated.',
        caption: 'Values that live at a **different speed** should not live in the same place.',
        svg: `${[['the order', 'tube, lens, mount', 'changes with a click', 'common store', 'f-blue'], ['the view', 'angle, zoom', '60 times a second', 'own small store, or a ref', 'f-purple'], ['worked out', 'price, weight', 'follows from the order', 'no store: calculate it', 'f-green']].map(([a, b, c, d, k], i) => `${B(12 + i * 238, 20, 220, 104, k, [a, 'd-bold'], [b, M], [c, S])}${A(`M${122 + i * 238} 124 V148`)}${B(12 + i * 238, 156, 220, 46, 'f-grey', [d, 'd-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'calm', viewBox: '0 0 720 238', title: 'From 480 renders a second to 6',
      desc: 'Seven frames with the store and eight components while the preview is being turned. First all render 60 times a second, 480 together. Single selectors for the simple parts: 240. useShallow in the summary: 180. getState in the order button: 120. The preview subscribes directly: 60. The angle display shows only steps of 15 degrees: 6. In the last frame the lens is changed, and exactly the three parts that show it render once.',
      svg: `<g class="step-frame" data-caption="Step 1: a finger turns the telescope. The angle changes 60 times a second. All eight parts read with useConfig() and without a selector, so all of them render each time.">${fr('angle ↻', [60, 60, 60, 60, 60, 60, 60, 60], 'Every part has ordered everything.', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: tube, lens, mount and price now ask for exactly one value each. Their results stay the same while the angle changes. Four parts are quiet.">${fr('angle ↻', [0, 0, 0, 0, 60, 60, 60, 60], 'useConfig(s =&gt; s.lens)', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the summary needs three values and builds an object from them, a new one each time. With useShallow it gets the old object back, as long as the three fields are equal.">${fr('angle ↻', [0, 0, 0, 0, 0, 60, 60, 60], 'useConfig(useShallow(s =&gt; ({ … })))', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the order button wants to save the angle together with the order. It needs it only at the moment of the click. So it asks then, with getState, and does not subscribe to anything.">${fr('angle ↻', [0, 0, 0, 0, 0, 0, 60, 60], 'onClick: useConfig.getState().angle', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the preview has to follow the finger 60 times a second. It subscribes directly and writes the angle into the style of the element. It moves, but it does not render.">${fr('angle ↻', [0, 0, 0, 0, 0, 0, 'ref', 60], 'subscribe → ref.current.style', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the angle display shows steps of 15 degrees. So the selector rounds, and the result changes only about 6 times a second when somebody turns the telescope once around in four seconds.">${fr('angle ↻', [0, 0, 0, 0, 0, 0, 'ref', 6], 'round in the selector, not in the component', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the counter-check. Somebody chooses a different lens. Lens, price and summary render once, and the rest stays quiet. Quiet parts are only good if the right ones still react.">${fr('lens', [0, 1, 0, 1, 1, 0, 0, 0], 'the right three react, once', 'd-good')}</g>`
    }],
    bigPicture: [
      'Zustand does not know what your component shows. It knows only one thing: the **result of your selector**. If this result is different from last time, the component renders. If it is the same, nothing happens.',
      { figure: 'decide' },
      'All the storms with Zustand come from this one rule. Either somebody has ordered too much, or the result is a new object each time. And sometimes the order is right, but the value changes so often that React is the wrong way for it.'
    ],
    stepsIntro: ['The page is `telescope.example/build`. In the store there are `tube`, `lens`, `mount` and `angle`. The angle comes from dragging the preview. The examples use Zustand 5 and React 19.'],
    steps: [
      {
        title: 'count the renders',
        body: [
          'Switch on "Highlight updates when components render" in React DevTools and turn the preview. If the whole page flickers, although only the preview is moving, you have the storm in front of you.',
          { figure: 'storm' },
          'Then record two seconds with the Profiler. As the reason for a render you will read "Hooks changed". This means: the result of a store hook was different. Write down which components are affected, and how often.',
          'Look also at the time. Sixty renders a second leave 16 milliseconds for each picture, and in them there must also be room for layout and painting.'
        ]
      },
      {
        title: 'never read the whole store',
        body: [
          '`const { lens } = useConfig()` looks as if you were ordering only the lens. But the curly brackets come **too late**. The hook has already returned the whole state, and only then do you take something out. Zustand sees a new state object with each change and lets the component render.',
          'So write `useConfig(s => s.lens)`. This is the most important repair, and in most apps it is enough.',
          'The React Compiler does not take this work off you. It can spare the children if their props are the same. But the component that calls the hook has been told that something is new, and so it has to render.',
          'For actions the same is true: `useConfig(s => s.setLens)`. Functions in the store never change, so this subscription never rings.'
        ]
      },
      {
        title: 'do not create anything new in a selector',
        body: [
          'A selector has to give the same result for the same content. These do not: `s => ({ a: s.a })`, `s => [s.a, s.b]`, `s => s.items.filter(…)`, `Object.keys(s)`, and also `s => s.items ?? []`. They create something new with each call.',
          { figure: 'forms' },
          'In Zustand 4 this "only" caused too many renders. In version 5 it can cause an **endless loop**: React asks for the value, gets a new one, renders, asks again. The message is "Maximum update depth exceeded".',
          'There are three ways out. Take single values. Or wrap the selector in `useShallow`. Or fetch the raw data and calculate in the component, with `useMemo` if it is expensive.'
        ]
      },
      {
        title: 'know what useShallow can and cannot do',
        body: [
          '`useShallow` remembers the last result. If the new one has the same fields with the same values, it returns the **old** object. So `Object.is` says "the same".',
          'It looks only at the first level. If a field is itself a new object, for example `{ size: { w: s.w, h: s.h } }`, everything is different again. Then make it flat: `{ w: s.w, h: s.h }`.',
          'And it does not save the selector from running. With each change all the selectors on the page run. That is cheap for reading a field and expensive for sorting 5,000 entries. A selector should fetch and not calculate.'
        ]
      },
      {
        title: 'read only when you need it',
        body: [
          { stepper: 'calm' },
          'The order button does not **show** the angle. It only wants to send it. For this it need not subscribe. `useConfig.getState()` in the click handler gives the newest value at this moment.',
          'But do not use `getState()` while **rendering**. The component would then show a value and not notice when it changes. The simple rule: in events yes, in the JSX no.'
        ]
      },
      {
        title: 'drive very fast things past React',
        body: [
          'The preview really does have to move 60 times a second. Even one single component that renders so often costs something if it is large.',
          { figure: 'past' },
          'So subscribe to the store **directly**, and write the value into the element that you hold in a ref. React renders the preview once and then leaves it alone. This is allowed as long as React does not manage the same property. So `rotate` must not also stand in the JSX, or the two will overwrite each other.',
          'The subscription begins in an effect and ends in its cleanup. And think of people with a keyboard: an angle that can only be dragged is closed to them. A slider with arrow keys solves this and uses the same store.'
        ]
      },
      {
        title: 'separate what lives at different speeds',
        body: [
          { figure: 'often' },
          'The deeper reason for our storm was that the order and the view were in the same store. The angle has nothing to do with the order. In a store of its own it could never have disturbed the others, no matter how carelessly somebody reads.',
          'A good test question is: "Would I save this value when somebody places the order?" Tube, lens and mount: yes. The angle: at most as a small extra. Whether the menu is open: no. What you would not save is a candidate for a different place, often simply for `useState` in the component that shows it.',
          { table: { title: 'Which tool when?', head: ['Task', 'Tool'], rows: [['Show one value', '`useConfig(s => s.lens)`'], ['Show several values', 'Several single selectors, or `useShallow`'], ['Show a calculated value', 'Calculate in the selector if the result is a number or text'], ['Use a value only on a click', '`useConfig.getState()`'], ['Move something 60 times a second', '`subscribe` and a ref'], ['Value used by one component only', '`useState`, no store']], note: 'A number or a text may be calculated in the selector, because equal numbers and texts are the same for `Object.is`.' } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The short version, for reviews' },
      { ordered: ['Is there a call without a selector? Repair it.', 'Does a selector create an object, a list or a function? Single values or `useShallow`.', 'Does the component show the value? If not, `getState()` in the event.', 'Does the value change with every frame? `subscribe` and a ref.', 'Can the value be calculated? Then do not store it.', 'Count the renders again, for turning **and** for choosing.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how to make mistakes impossible, what a store cannot do with transitions, who owns a store, and when Zustand is the wrong tool.',
    staffPoints: [
      { title: 'Make the right way the only one', body: [
        'A rule in a document is forgotten. It is better not to export the store hook at all, but small hooks with names: `useLens()`, `usePrice()`, `useConfigActions()`. Then nobody can read the whole store by accident, and the selectors are in one place.',
        { callout: { kind: 'staff', paras: ['If it is too late for this, take a lint rule that forbids calls of `use…Store()` without an argument. I would first let it only warn and look at how many places there are. Then the team can repair them bit by bit, and only after that does it become an error.'] } }
      ] },
      { title: 'A store does not take part in transitions', body: [
        'Zustand uses the React hook `useSyncExternalStore`. As the name says, changes from outside are processed **synchronously**. A `startTransition` around `set()` does not make the update less urgent.',
        { callout: { kind: 'warn', paras: ['So if a change of the lens starts an expensive calculation, a transition around `setLens` does not help. Read the value from the store and pass it through `useDeferredValue`. Then the heavy part follows later, and the choice appears at once.'] } }
      ] },
      { title: 'One store for one page, or one for each telescope?', body: [
        'If somebody wants to compare two telescopes side by side, a global store is a problem: both show the same one. Then create the store with `createStore` for each configurator and pass it down through a context. The context holds the store, which never changes, so nobody renders because of it.',
        'The same pattern is needed when rendering on the server. There a global store would be shared by **all visitors**, and one could see the order of another.'
      ] },
      { title: 'Say when you would not use it', body: [
        'State of a single form belongs in `useState` or `useReducer`. Data from a server belong in a query library, because they need reloading, errors, and a cache. And state that somebody wants to send as a link belongs in the address.',
        'For the telescope this last one is even an advantage: with tube, lens and mount in the address, people can send their configuration to a friend. The store then only holds what is left.'
      ] }
    ],
    walks: [
      { label: 'before.jsx: three different storms on one page', lang: 'jsx',
        code: `// before.jsx: each part renders 60 times a second while turning
export const useConfig = create(set => ({
  tube: 'blue', lens: '80 mm', mount: 'wood', angle: 0,
  setLens: lens => set({ lens }),
  setAngle: angle => set({ angle })
}));

function LensPicker() {
  const { lens, setLens } = useConfig();
  return <Choice name="Lens" value={lens} onChange={setLens} options={LENSES} />;
}

function Summary() {
  const parts = useConfig(s => ({ tube: s.tube, lens: s.lens, mount: s.mount }));
  return <p>{parts.tube} tube, {parts.lens}, {parts.mount} mount</p>;
}

function Preview() {
  const { tube, angle, setAngle } = useConfig();
  return (
    <div onPointerMove={e => e.buttons && setAngle(angle + e.movementX)}>
      <TelescopeDrawing tube={tube} style={{ rotate: angle + 'deg' }} />
    </div>
  );
}`,
        notes: [
          '`LensPicker` takes the lens out only **after** the hook has returned everything.',
          '`Summary` has a selector and looks tidy. But the object is new each time. In Zustand 5 this can end in "Maximum update depth exceeded".',
          '`Preview` really needs the angle. But it renders the whole drawing with hundreds of shapes, only to change one style.',
          'In addition, `setAngle(angle + …)` uses the angle from the last render. With quick movements steps get lost.'
        ] },
      { label: 'config-store.js: the store with its own small hooks', lang: 'js',
        code: `// config-store.js: two stores, and nobody can read too much
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

const useOrder = create(set => ({
  tube: 'blue', lens: '80 mm', mount: 'wood',
  actions: {
    choose: (part, value) => set({ [part]: value })
  }
}));

const PRICES = { '80 mm': 190, '120 mm': 340, wood: 120, steel: 90 };

export const usePart = part => useOrder(s => s[part]);
export const useParts = () =>
  useOrder(useShallow(s => ({ tube: s.tube, lens: s.lens, mount: s.mount })));
export const usePrice = () => useOrder(s => 150 + PRICES[s.lens] + PRICES[s.mount]);
export const useOrderActions = () => useOrder(s => s.actions);
export const readOrder = () => {
  const { tube, lens, mount } = useOrder.getState();
  return { tube, lens, mount };
};

export const useView = create(set => ({
  angle: 0,
  turn: by => set(s => ({ angle: (s.angle + by + 360) % 360 }))
}));`,
        notes: [
          '`useOrder` is not exported. Other files can only use the hooks with names.',
          'The price is calculated in the selector. The result is a number, and equal numbers are the same. So the price renders only when it really changes.',
          'The actions are one object that is never replaced. Reading it causes no renders.',
          '`turn` uses the function form of `set`. It always starts from the newest angle, so that no movement gets lost.'
        ] },
      { label: 'Preview.jsx: it moves without rendering', lang: 'jsx',
        code: `// Preview.jsx: the drawing renders only when the tube changes
import { useEffect, useRef } from 'react';
import { usePart, useView } from './config-store';

export function Preview() {
  const tube = usePart('tube');
  const boxRef = useRef(null);

  useEffect(() => {
    const show = ({ angle }) => { boxRef.current.style.rotate = angle + 'deg'; };
    show(useView.getState());
    return useView.subscribe(show);
  }, []);

  const { turn } = useView.getState();
  return (
    <div className="stage" onPointerMove={e => e.buttons === 1 && turn(e.movementX)}>
      <div ref={boxRef}><TelescopeDrawing tube={tube} /></div>
      <label>
        Turn <TurnSlider />
      </label>
    </div>
  );
}

function TurnSlider() {
  const step = useView(s => Math.round(s.angle / 15) * 15 % 360);
  return (
    <input type="range" min="0" max="345" step="15" value={step}
      onChange={e => useView.setState({ angle: Number(e.target.value) })} />
  );
}`,
        notes: [
          '`subscribe` calls `show` only at the next change. So `show` is called once by hand at the start.',
          '`subscribe` returns the function for unsubscribing, and the effect passes it on as its cleanup.',
          '`turn` is read with `getState()` while rendering. This is the one exception to the rule: an action is never replaced, so there is no change that the component could miss.',
          '`rotate` does not appear in the JSX. So React and our function do not get in each other\'s way.',
          'The slider makes turning possible with the keyboard. It rounds in the selector, so it renders only for each new step of 15 degrees.'
        ] },
      { label: 'renders.test.jsx: the storm must not come back', lang: 'jsx',
        code: `// renders.test.jsx: counts renders while the telescope turns
import { Profiler } from 'react';
import { render, act } from '@testing-library/react';
import { useView } from './config-store';

test('turning does not render the order', () => {
  const count = { order: 0 };
  render(
    <Profiler id="order" onRender={id => { count[id]++; }}>
      <PartPickers />
      <Summary />
      <OrderButton />
    </Profiler>
  );
  count.order = 0;

  act(() => {
    for (let i = 0; i < 60; i++) useView.getState().turn(6);
  });

  expect(count.order).toBe(0);
});`,
        notes: [
          'The `Profiler` of React calls the function whenever something inside it has rendered.',
          'The counter is set to zero after the first render. We are interested only in what happens while turning.',
          'The test needs no knowledge of selectors. If somebody writes a careless one, it fails.',
          'The store is global, so its state goes from one test to the next. Reset it before each test with `setState`.'
        ] }
    ],
    demos: [
      {
        title: 'Order the news and turn',
        intro: 'A tiny store with the same rule as Zustand: compare the result, then render. Choose how the summary asks, turn the telescope, and look at the counters.',
        markup: `<div class="demo-controls"><label>The summary reads <select class="zs-how"><option value="all">the whole store</option><option value="object">an object from a selector</option><option value="shallow">an object with useShallow</option><option value="single">three single values</option></select></label><label>The preview <select class="zs-view"><option value="render">renders</option><option value="ref">subscribes directly</option></select></label></div>
          <div class="demo-stage"><div class="zs-stage"><div class="zs-tube" aria-hidden="true"></div></div><table><thead><tr><th scope="col">Part</th><th scope="col">Renders</th></tr></thead><tbody class="zs-rows"></tbody></table></div>
          <div class="demo-controls"><button type="button" class="zs-turn">Turn (60 changes)</button><button type="button" class="zs-lens">Change the lens</button><button type="button" class="zs-reset">Set counters to 0</button></div><p class="demo-readout zs-read" aria-live="polite"></p>`,
        css: '.zs-stage{height:110px;display:grid;place-items:center}.zs-tube{width:120px;height:22px;border-radius:4px 12px 12px 4px;background:var(--accent)}',
        js(root, G) {
          const $ = s => root.querySelector(s); let state, subs, counts, parts;
          const set = part => { state = { ...state, ...part }; subs.forEach(f => f()); };
          const shallow = (a, b) => Object.is(a, b) || (Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.is(a[k], b[k])));
          const use = (name, selector, render, equal = Object.is) => { let last = selector(state); const draw = () => { counts[name]++; render(last); }; subs.push(() => { const next = selector(state); if (!equal(last, next)) { last = next; draw(); } }); render(last); };
          function table() { G.put($('.zs-rows'), Object.keys(counts).map(k => G.el('tr', {}, G.el('th', { scope: 'row' }, k), G.el('td', {}, String(counts[k]))))); }
          function build() {
            state = { tube: 'blue', lens: '80 mm', mount: 'wood', angle: 0 }; subs = []; counts = { 'Lens': 0, 'Summary': 0, 'Preview': 0 };
            use('Lens', s => s.lens, () => {});
            const how = $('.zs-how').value, obj = s => ({ tube: s.tube, lens: s.lens, mount: s.mount });
            if (how === 'all') use('Summary', s => s, () => {});
            if (how === 'object') use('Summary', obj, () => {});
            if (how === 'shallow') use('Summary', obj, () => {}, shallow);
            if (how === 'single') { let pending = false; ['tube', 'lens', 'mount'].forEach(k => { let last = state[k]; subs.push(() => { if (!Object.is(last, state[k])) { last = state[k]; if (!pending) { pending = true; counts.Summary++; } } }); }); subs.push(() => { pending = false; }); }
            const turn = a => { $('.zs-tube').style.transform = 'rotate(' + a + 'deg)'; };
            if ($('.zs-view').value === 'render') use('Preview', s => s.angle, turn); else { turn(state.angle); subs.push(() => turn(state.angle)); }
            table();
          }
          const zero = () => Object.keys(counts).forEach(k => { counts[k] = 0; });
          $('.zs-turn').addEventListener('click', () => {
            zero(); let i = 0; const start = state.angle;
            const step = () => { for (let n = 0; n < 2 && i < 60; n++) { i++; set({ angle: start + i * 3 }); } table(); if (i < 60) requestAnimationFrame(step); else G.put($('.zs-read'), 'Turned: ' + (counts.Summary ? 'the summary rendered ' + counts.Summary + ' times for nothing' : 'the summary stayed quiet') + ', and the preview ' + (counts.Preview ? 'rendered ' + counts.Preview + ' times.' : 'moved without a render.')); }; step();
          });
          $('.zs-lens').addEventListener('click', () => { zero(); set({ lens: state.lens === '80 mm' ? '120 mm' : '80 mm' }); table(); G.put($('.zs-read'), 'New lens, ' + state.lens + ': the summary rendered ' + counts.Summary + ' time, as it should.'); });
          $('.zs-reset').addEventListener('click', () => { zero(); table(); });
          ['.zs-how', '.zs-view'].forEach(s => $(s).addEventListener('change', () => { build(); G.put($('.zs-read'), 'Now turn the telescope.'); }));
          build(); G.put($('.zs-read'), 'Press "Turn".');
        },
        read: 'The object from a selector is just as bad as the whole store. And when you change the lens, all four ways give the same result: the repair takes nothing away from you.'
      },
      {
        title: 'The same, or different?',
        intro: 'Choose a selector. It is run twice, and in between only the angle changes. The two comparisons are carried out for real.',
        markup: `<div class="demo-controls"><label>Selector <select class="zc-sel"></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Comparison</th><th scope="col">Result</th></tr></thead><tbody class="zc-rows"></tbody></table></div><p class="demo-readout zc-read" aria-live="polite"></p>`,
        css: '.zc-rows .is-same{color:#4ade80;font-weight:700}.zc-rows .is-diff{color:#f87171;font-weight:700}:root[data-theme="light"] .zc-rows .is-same{color:#15803d}:root[data-theme="light"] .zc-rows .is-diff{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = [
            ['s => s.lens', s => s.lens, 'A text. Take it as it is.'],
            ['s => s.weight + s.extra', s => s.weight + s.extra, 'A calculated number is fine: equal numbers are the same.'],
            ['s => [s.tube, s.lens]', s => [s.tube, s.lens], 'A new list each time. Use useShallow or two selectors.'],
            ['s => s.parts.filter(p => p.big)', s => s.parts.filter(p => p.big), 'filter builds a new list with the same entries. useShallow helps here.'],
            ['s => s.notes ?? []', s => s.notes ?? [], 'The empty list is new each time. Put it outside, as a constant.'],
            ['s => ({ size: { w: s.w, h: s.h } })', s => ({ size: { w: s.w, h: s.h } }), 'Two levels: useShallow sees a new object in the field size. Make it flat.'],
            ['s => s', s => s, 'The whole state. The angle in it is really different, so nothing helps.']
          ];
          const shallow = (a, b) => { if (Object.is(a, b)) return true; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => Object.is(a[x], b[x])); };
          $('.zc-sel').append(...list.map(([n], i) => G.el('option', { value: String(i) }, n)));
          function draw() {
            const [, f, text] = list[Number($('.zc-sel').value)], one = { tube: 'blue', lens: '80 mm', weight: 4, extra: 1, w: 60, h: 20, parts: [{ big: true }, { big: false }], angle: 0 }, two = { ...one, angle: 6 };
            const a = Object.is(f(one), f(two)), b = shallow(f(one), f(two)), cell = v => G.el('td', { class: v ? 'is-same' : 'is-diff' }, v ? 'the same: quiet' : 'different: renders');
            G.put($('.zc-rows'), G.el('tr', {}, G.el('th', { scope: 'row' }, 'without a helper (Object.is)'), cell(a)), G.el('tr', {}, G.el('th', { scope: 'row' }, 'with useShallow'), cell(b)));
            G.put($('.zc-read'), text);
          }
          $('.zc-sel').addEventListener('change', draw); draw();
        },
        read: 'Go through all seven. The one with ?? is the one that is most often overlooked in reviews, because it looks like care.'
      }
    ],
    mistakes: [
      { wrong: '`const { lens } = useConfig()` subscribes only to the lens.', right: 'The hook returns the whole state, and you take the lens out afterwards. Write `useConfig(s => s.lens)`.' },
      { wrong: 'I have a selector, so I am safe.', right: 'If it builds an object or a list, the result is new each time. In version 5 that can even end in a loop.' },
      { wrong: '`useShallow` compares everything, down to the last level.', right: 'Only the first level. Nested new objects still count as different.' },
      { wrong: 'I read with `getState()` in the JSX, then nothing renders any more.', right: 'Then the component does not notice changes and shows old values. Use it in events only.' },
      { wrong: 'I wrap `setLens` in `startTransition`, so that it is not urgent.', right: 'Changes to an external store are synchronous. Use `useDeferredValue` for the value that you have read.' },
      { wrong: 'With the React Compiler this problem no longer exists.', right: 'It can skip children with the same props. But a component whose hook reports a new result must render.' },
      { wrong: 'The page no longer flickers when turning, so it is done.', right: 'Check too that the right parts react when the lens is chosen, and keep a test that counts renders.' }
    ],
    say: [
      'First I count. With highlighted updates and the Profiler I see who renders while turning, and the reason is "Hooks changed". Zustand runs each selector on every change and compares the result with Object.is. So I look at what each component asks for.',
      'Three things cause the storm. A call without a selector subscribes to everything, even if I destructure one field. A selector that builds an object or a list has a new result each time, and in version 5 this may cause an endless loop. And some components subscribe to a value that they only need on a click.',
      'The repairs are single selectors, useShallow for several values, and getState in event handlers. For the preview, which has to follow the finger, I use subscribe and write the angle into the style through a ref. So it moves 60 times a second and does not render at all.',
      'Finally I separate the order from the view, because they live at different speeds, and I export only small hooks instead of the raw store. A test turns the telescope 60 times and expects zero renders in the order part. I also check that a new lens still updates the right three parts.'
    ],
    follow: [
      ['Would you rather use `useShallow` or several single selectors?', 'For two or three values I take single selectors, because everybody understands them at once. If a component needs six fields, or a list from `Object.keys`, `useShallow` is easier to read. There is hardly any difference in speed. What matters more to me is that the team has one habit, and that the selectors are in the file of the store.'],
      ['How does this compare with React context?', 'With context, all the readers render when the value changes, because there is no selector. You have to split the context instead. Zustand lets each reader choose. In return, context follows the tree, so that different parts of a page can have different values without additional work. For seldom changing values such as the language, I would take context.'],
      ['Is writing into the style through a ref not against the rules of React?', 'No, refs exist for things of this kind. The condition is that React does not manage the same property, or the next render overwrites it. I also avoid adding or removing elements in this way. If it becomes more complicated, with inertia and springs, I would take an animation library that works on the same principle.'],
      ['The configurator should also show a 3D model. Does anything change?', 'The principle stays the same. A 3D scene has a loop of its own that draws each frame. In this loop I read the angle with `getState()`, and no component is involved. React only decides which parts are in the scene. I would mainly watch out for textures and geometries that have to be released when parts are changed.'],
      ['How do you introduce these rules in a large app that already has 200 careless calls?', 'I would not repair 200 places in one pull request. First I measure which pages suffer. Usually it is one store with one quickly changing value. If I take this value out into its own store, most of the careless calls become harmless at once. Then a lint warning for new code, and the old places are repaired when somebody works there anyway.']
    ],
    quiz: [
      ['A component uses `useConfig(s => s.items.length)`. An item is replaced by another. Does it render?', 'No. The number is the same, and that is all the component has asked for.'],
      ['After an update to version 5, the page breaks with "Maximum update depth exceeded". What do you look for?', 'Selectors that return a new object, list or function each time, also in the form `?? []` or `?? (() => {})`.'],
      ['`useConfig(useShallow(s => ({ lens: s.lens, view: { angle: s.angle } })))`. Only the tube changes. Does it render?', 'Yes. The field `view` is a new object each time, and `useShallow` compares only the first level.'],
      ['A button reads the angle with a selector and uses it only in `onClick`. What do you change?', 'Remove the subscription and read `getState().angle` in the handler.'],
      ['The preview uses `subscribe`, and at the start it always shows 0 degrees, although 90 are stored. Why?', '`subscribe` reports only changes. The first value has to be set once by hand.'],
      ['The price is stored in the store, and an effect updates it when the lens changes. What is better?', 'Calculate it in a selector. Then there is no second render and no moment at which the price does not match.'],
      ['Two configurators on one page always show the same telescope. What is the reason, and what helps?', 'Both use the same global store. Create one for each configurator with `createStore`, and pass it down through a context.']
    ],
    takeaways: [
      'Zustand compares the result of the selector with `Object.is`, and nothing else.',
      'A call without a selector subscribes to the whole store.',
      'A selector must not build new objects, lists or functions without `useShallow`.',
      '`useShallow` compares only the first level.',
      'Read with `getState()` in events and never in the JSX.',
      'Fast movements go through `subscribe` and a ref, past React.',
      'Values that change at different speeds belong in different stores.',
      'Export small hooks with names instead of the raw store.'
    ],
    related: ['react-context-rerenders', 'what-causes-rerender', 'react-profiler-slow-device-list', 'zustand-cross-user-ssr-leak', 'split-state-dispatch-context'],
    staff: [
      'Do not export the raw hook, so that nobody can read the whole store by accident.',
      'Remember that an external store updates synchronously, and defer the value and not the change.',
      'Create one store for each instance when there are several on a page, and on the server always.',
      'In an old app, first move the quickly changing value into a store of its own.'
    ],
    sources: [
      ['Zustand Docs: useShallow', 'https://zustand.docs.pmnd.rs/reference/hooks/use-shallow'],
      ['Zustand Docs: How to migrate to v5', 'https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5'],
      ['Zustand Docs: subscribeWithSelector', 'https://zustand.docs.pmnd.rs/reference/middlewares/subscribe-with-selector'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: {
      good: [
        'Zustand renders when the selector result changes by `Object.is`. Use single selectors, or `useShallow` for objects and lists. In version 5 a new result each time can loop.',
        '`getState()` on a click, `subscribe` and a ref for 60 changes a second, and fast values in a store of their own.'
      ],
      code: { lang: 'jsx', tags: ['react', 'zustand', 'performance'], src: "const parts = useConfig(useShallow(s => ({ tube: s.tube, lens: s.lens })));\n\nuseEffect(() => useView.subscribe(({ angle }) => {\n  ref.current.style.rotate = angle + 'deg';\n}), []);" }
    }
  });
})();
