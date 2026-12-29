(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('zustand-rerender-storm', {
    schema: 3,
    id: 'zustand-rerender-storm',
    track: 'react',
    order: 29,
    level: 'Hard',
    title: 'Stop a Zustand re-render storm in a live device configurator',
    concepts: ['react', 'zustand', 'performance', 'state'],
    verified: '2026-12-29',
    goal: 'After this guide you can say why components with Zustand render too often, choose the right way of reading for each case, and move something 60 times a second without a single render.',
    ask: ['Which version of Zustand? Version 5 is stricter.', 'What changes how often: once per click, or 60 times a second?', 'Who really needs the fast value?', 'Does one read the store directly everywhere, or through small hooks?'],
    plain: 'A page on which you put together a lamp: colour, shade, price. You can turn the preview with a finger. While turning, everything jerks. The Profiler shows: with each movement 200 components render, although only an **angle** changes.',
    start: {
      know: 'You know `useState`, and that a component runs again when its state changes.',
      need: 'Zustand is a small box outside React. Each component says **what** it wants to see from it. If it says "everything", it is called for everything. So most repairs are only: ask for something more precise.'
    },
    words: [
      ['Store', 'A box for state outside React.'], ['Zustand', 'A small library for such a store.'], ['Selector', 'The function that says what you need.'], ['Object.is', 'The comparison: is it exactly the same?'], ['useShallow', 'Compares the first level of an object.'], ['getState', 'Read once, without listening.'], ['subscribe', 'Listen without rendering.'], ['Ref', 'A box in the component that causes no render.'], ['Frame', 'One picture on the screen, 60 per second.'],
      ['Atomic selector', 'A selector that returns exactly one value, such as `s => s.count`. The component then renders only when this value changes.'],
      ['Middleware', 'A function that wraps the store and adds an ability, for example saving.'],
      ['Atom', 'A tiny store with a single value. Components listen to single atoms.']
    ],
    big: [
      { figure: 'ask' },
      { ordered: ['How Zustand decides.', 'Never take the whole store.', 'A selector must not build anything new.', 'Read only on a click: `getState`.', '60 times a second: past React.', 'Separate fast and slow.'] }
    ],
    lesson: [
      {
        title: 'How Zustand decides',
        body: [
          { word: ['Store', 'An object with values and functions that lives outside your components.'] },
          { word: ['Zustand', 'With `create` you make one and get a hook:'] },
          { lines: { title: 'store.js', lang: 'js', rows: [
            ['import { create } from \'zustand\';', 'The function that makes a store.'],
            ['export const useLamp = create(set => ({', '`create` makes the store and gives back a hook. `set` changes the state.'],
            ['  color: \'red\',', 'The first value.'],
            ['  shade: \'round\',', 'The second one.'],
            ['  angle: 0,', 'The third. It changes very often.'],
            ['  setColor: color => set({ color }),', 'A function that changes only the colour. `set` keeps the other values.'],
            ['  turn: angle => set({ angle }),', 'A function that changes only the angle.'],
            ['}));', '']
          ] } },
          { word: ['Selector', 'In the component you say what you need: `useLamp(s => s.color)`.'] },
          { word: ['Object.is', 'With **every** change Zustand calls this function again and compares the result with the last one. The same? Then nothing happens. Different? Then the component renders.'] },
          { play: { id: 'mini', title: 'Try it: a tiny Zustand', js: "function createStore(state) {\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    setState(part) { state = { ...state, ...part }; listeners.forEach(f => f()); },\n    use(name, selector) {                         // instead of a component\n      let last = selector(state);\n      listeners.add(() => {\n        const now = selector(state);\n        if (!Object.is(last, now)) { last = now; console.log('  ', name, 'renders'); }\n      });\n    },\n  };\n}\n\nconst lamp = createStore({ color: 'red', shade: 'round', angle: 0 });\nlamp.use('price  ', s => s.color);\nlamp.use('preview', s => s.angle);\nlamp.use('page   ', s => s);\n\nconsole.log('angle changes'); lamp.setState({ angle: 10 });\nconsole.log('color changes'); lamp.setState({ color: 'blue' });", task: 'Why does "page" render each time? Look at what `setState` does with `state`.' } },
          { think: { q: 'So how many times are the selectors run while turning?', a: 'All of them, each time. That is why they must be small and quick. What costs is not the selector but the rendering.' } }
        ]
      },
      {
        title: 'Two useful additions: persist and devtools',
        body: [
          'You can wrap the store in a function that adds something. Two of them you find in almost every project:',
          { word: ['Middleware', 'It wraps your store like a sleeve. Every `set` goes through it. `persist` saves the state, for example in `localStorage`. `devtools` shows each change in the browser extension of Redux.'] },
          { lines: { title: 'Both together', lang: 'js', rows: [
            ['export const useLamp = create(', 'As always.'],
            ['  devtools(', 'The outer sleeve: records every change.'],
            ['    persist(', 'The inner sleeve: saves and loads.'],
            ['      set => ({', 'Your store, unchanged.'],
            ["        color: 'red', angle: 0,", 'Two values.'],
            ["        setColor: color => set({ color }, undefined, 'setColor'),", 'The third argument is the name in the extension.'],
            ['      }),', 'The end of the store.'],
            ["      { name: 'lamp', partialize: s => ({ color: s.color }) }", 'The key in the storage, and **which part** is saved.'],
            ['    )', 'The end of persist.'],
            ['  )', 'The end of devtools.'],
            [');', 'The end.']
          ] } },
          '`partialize` has to do with our storm. Without it, `persist` writes the **whole** state at every change. When turning the lamp, that is 60 times per second `JSON.stringify` and `localStorage.setItem`, and both stop the page. So save only what must survive a reload: the colour, not the angle.',
          { play: { id: 'persist', title: 'Try it: how often is it saved?', task: 'Take `angle` out of `partialize`. How many writes remain?', js: "let writes = 0;\nconst storage = { setItem: () => { writes++; } };\n\nfunction persist(state, partialize) {\n  let last = '';\n  return change => {\n    Object.assign(state, change);\n    const text = JSON.stringify(partialize(state));\n    if (text !== last) { storage.setItem('lamp', text); last = text; }\n  };\n}\nconst set = persist({ color: 'red', angle: 0 }, s => ({ color: s.color, angle: s.angle }));\nfor (let i = 1; i <= 60; i++) set({ angle: i });\nset({ color: 'blue' });\nconsole.log(writes, 'writes');" } },
          'The real `persist` does not even compare: it writes at **every** `set`, also if the saved part is the same. So put fast values into a store of their own, without `persist`.',
          'With server rendering there is one more trap: the server knows only the initial state, and the browser loads the saved one. This gives a hydration mismatch. Use `skipHydration: true`, and call `useLamp.persist.rehydrate()` in an effect.',
          { think: { q: 'You rename `color` to `shade`. What happens to people with an old saved state?', a: 'They get an object with the wrong names. Raise `version: 2` and write a `migrate` function that turns the old shape into the new one.' } }
        ]
      },
      {
        title: 'Mistake 1: the whole store',
        body: [
          'This line is in very many projects, and it is the most frequent cause:',
          { lines: { title: 'Looks like the same thing', lang: 'jsx', rows: [
            ['const { color } = useLamp();', '**Everything.** The hook returns the whole store, and only afterwards do you take the colour out.'],
            ['const color = useLamp(s => s.color);', 'Only the colour. The component does not notice the angle.']
          ] } },
          'In the Profiler you recognise it by this: the reason is "Hooks changed", although nothing has changed that the component shows.',
          { think: { q: 'How do you prevent this line from coming back?', a: 'Do not export `useLamp` at all, only small hooks such as `useColor()`. Then nobody can take everything by mistake.' } }
        ]
      },
      {
        title: 'Mistake 2: a new object each time',
        body: [
          'You need three values, so you build an object in the selector. Looks tidy:',
          { stepper: 'fresh' },
          { play: { id: 'fresh', title: 'Try it: the same or not?', js: "const state = { color: 'red', shade: 'round', angle: 0, items: [{ price: 5 }, { price: 0 }] };\n\nconst test = (name, selector) => console.log(name.padEnd(34), Object.is(selector(state), selector(state)));\n\ntest('s => s.color', s => s.color);\ntest('s => ({ c: s.color, s: s.shade })', s => ({ c: s.color, s: s.shade }));\ntest('s => s.items', s => s.items);\ntest('s => s.items.filter(…)', s => s.items.filter(i => i.price > 0));\ntest('s => s.items.length', s => s.items.length);\n\nconst shallow = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.is(a[k], b[k]));\nconst pick = s => ({ c: s.color, s: s.shade });\nconsole.log('compared by content:', shallow(pick(state), pick(state)));", task: 'Twice the same state, and still `false`. What do these lines have in common?' } },
          'In Zustand 5 it is even worse: React asks "Has it changed?", always gets yes, and stops with "Maximum update depth exceeded".',
          { word: ['useShallow', 'The remedy: it compares not the object but its contents, one level deep:'] },
          { code: { label: 'Parts.jsx', lang: 'jsx', src: "import { useShallow } from 'zustand/react/shallow';\n\nconst { color, shade } = useLamp(useShallow(s => ({ color: s.color, shade: s.shade })));\nconst paid = useLamp(useShallow(s => s.items.filter(i => i.price > 0)));" } },
          { think: { q: 'Does `useShallow` help with `s.items.map(i => ({ ...i }))`?', a: 'No. The list contains new objects each time, and the second level is not looked at. Select `s.items` and calculate afterwards with `useMemo`.' } }
        ]
      },
      {
        title: 'Read only when needed',
        body: [
          'The "Order" button needs all values, but only **on the click**. If it listens to them, it renders with each change for nothing.',
          { word: ['getState', 'Reads the store at this moment, without listening:'] },
          { code: { label: 'OrderButton.jsx', lang: 'jsx', src: "function OrderButton() {\n  const order = async () => {\n    const { color, shade } = useLamp.getState();      // now, once\n    await sendOrder({ color, shade });\n  };\n  return <button onClick={order}>Order</button>;     // never renders because of the store\n}" } },
          'But only in handlers and effects. Directly in the JSX it would be a mistake: the component would not notice changes and would show old values.',
          { demo: 0 },
          { think: { q: 'Functions like `setColor` also live in the store. May you select them normally?', a: 'Yes. They are made once and never change. `useLamp(s => s.setColor)` never causes a render.' } }
        ]
      },
      {
        title: '60 times a second',
        body: [
          'While turning, `angle` changes with every movement. The preview has to follow. Even if **only** the preview renders, that is 60 renders a second.',
          { word: ['subscribe', 'So go past React here. Listen to the store and write the value directly on the element:'] },
          { word: ['Ref', 'Holds the element. Writing into it causes no render.'] },
          { lines: { title: 'Preview.jsx', lang: 'jsx', rows: [
            ['function Preview() {', 'The preview of the lamp.'],
            ['  const picture = useRef(null);', 'A ref to the image element.'],
            ['  useEffect(() => {', 'Connect once, after the first drawing.'],
            ['    const show = ({ angle }) => { picture.current.style.rotate = angle + \'deg\'; };', 'Write the angle directly onto the element. React takes no part in it.'],
            ['    show(useView.getState());', 'Set the value for the beginning, because `subscribe` only reports changes.'],
            ['    return useView.subscribe(show);', '`subscribe` calls `show` at each change. It returns the function for unsubscribing, and this is our cleanup.'],
            ['  }, []);', 'Only once.'],
            ['  return (', ''],
            ['    <img ref={picture} src="/lamp.avif" alt="Your lamp"', 'The picture.'],
            ['      onPointerMove={e => e.buttons && useView.getState().turn(e.clientX)} />', '`e.buttons` is 0 if no button is pressed. So the lamp turns only while dragging.'],
            ['  );', ''],
            ['}', '']
          ] } },
          'Zero renders, and still smooth. This is allowed, as long as React does not set the same style itself. **One** owner for each property.',
          { think: { q: 'When would you not do this?', a: 'If the value changes rarely, or if several texts and elements depend on it. Then normal rendering is simpler and quick enough.' } }
        ]
      },
      {
        title: 'Separate fast and slow',
        body: [
          'The order (colour, shade) changes a few times. The view (angle, zoom) constantly. They have nothing to do with each other, so make **two** stores out of them: `useLamp` and `useView`.',
          'Then nobody who listens to the order can be woken by the turning, not even by a careless line.',
          { word: ['Frame', 'And check it with a test: turn 60 times, and count how often the price renders. Expected: never.'] },
          { demo: 1 },
          { think: { q: 'After the repair nothing jerks any more. What do you check in addition?', a: 'That the right parts still react. Choose another colour: price, picture and summary must change. Too few renders are a mistake as well.' } }
        ]
      },
      {
        title: 'The other way round: atoms',
        body: [
          'Zustand has **one** object, and each component cuts out its part. There is also the opposite idea: many tiny pieces, and each component takes the ones it needs.',
          { word: ['Atom', 'The best-known library is **Jotai**. (Recoil had the same idea but is no longer developed.) An atom holds one value. It can also be calculated from others.'] },
          { lines: { title: 'The lamp with atoms', lang: 'jsx', rows: [
            ["const colorAtom = atom('red');", 'A piece with a start value.'],
            ['const angleAtom = atom(0);', 'Another one. The two know nothing about each other.'],
            ['const priceAtom = atom(get => priceOf(get(colorAtom)));', 'Calculated. It remembers that it depends on `colorAtom` and on nothing else.'],
            ['const price = useAtomValue(priceAtom);', 'Only read.'],
            ['const setAngle = useSetAtom(angleAtom);', 'Only write. This component does **not** render when the angle changes.']
          ] } },
          'With atoms, our storm could hardly arise: there is no "whole store" that someone takes by mistake. In exchange there is no single place at which you see everything.',
          { play: { id: 'atoms', title: 'Try it: a tiny atom library', task: 'Change `angle`. Is `price` calculated again?', js: "const subscribers = new Map(), values = new Map();\nconst atom = init => ({ init });\nconst isDerived = a => typeof a.init === 'function';\nlet runs = 0;\n\nconst get = a => isDerived(a) ? a.init(get) : values.has(a) ? values.get(a) : a.init;\nconst sources = a => { const found = new Set(); if (!isDerived(a)) return found.add(a); a.init(x => { sources(x).forEach(s => found.add(s)); return get(x); }); return found; };\nconst listen = (a, fn) => sources(a).forEach(s => subscribers.set(s, [...(subscribers.get(s) ?? []), fn]));\nconst set = (a, v) => { values.set(a, v); (subscribers.get(a) ?? []).forEach(fn => fn()); };\n\nconst color = atom('red'), angle = atom(0);\nconst price = atom(g => (g(color) === 'red' ? 100 : 120));\nlisten(price, () => console.log('price renders:', get(price), '(run ' + ++runs + ')'));\n\nfor (let i = 1; i <= 60; i++) set(angle, i);\nset(color, 'blue');" } },
          { table: { title: 'Which one fits?', head: ['You have', 'Take'], rows: [
            ['values that belong together, actions that change several of them', 'Zustand'],
            ['many independent values, long chains of calculation, for example a table or an editor', 'Jotai']
          ] } },
          { think: { q: 'Where may you call `atom(…)`?', a: 'Outside of components, or in a `useMemo`. Inside a component a new atom would be created at each render, and with it a new, empty value.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Atomic selector', 'A selector that returns exactly one value, such as `s => s.count`. The component then renders only when this value changes.'] }
    ],
    deeper: [
      { title: 'And with Context?', body: [
        'Context has no selector: everybody who reads it is called with every change. That is the main reason why people take Zustand.'
      ] },
      { title: 'React Compiler', body: [
        'It skips components whose props are the same. But if the hook itself reports something new, it has to render. So it does not repair these mistakes.'
      ] },
      { title: '`startTransition`', body: [
        'Changes to an outside store cannot be postponed: they always count as urgent. If something slow depends on the value, use `useDeferredValue` in the component.'
      ] },
      { title: 'Calculated values', body: [
        'The price follows from colour and shade. So do not store it but calculate it in the selector: `s => priceOf(s.color, s.shade)`. A number is the same if it is the same.'
      ] }
    ],
    walk: [
      'The finished stores, with small hooks instead of the raw store:',
      { code: { label: 'store.js', lang: 'js', src: "import { create } from 'zustand';\nimport { useShallow } from 'zustand/react/shallow';\n\nconst COLORS = { red: 100, blue: 120 }, SHADES = { round: 200, square: 260 };\nconst priceOf = s => COLORS[s.color] + SHADES[s.shade];\n\n// slow: a few times per visit\nconst useLamp = create(set => ({\n  color: 'red',\n  shade: 'round',\n  setColor: color => set({ color }),\n  setShade: shade => set({ shade }),\n}));\n\n// fast: 60 times a second\nexport const useView = create(set => ({ angle: 0, turn: angle => set({ angle }) }));\n\nexport const useColor = () => useLamp(s => s.color);\nexport const usePrice = () => useLamp(priceOf);\nexport const useParts = () => useLamp(useShallow(s => ({ color: s.color, shade: s.shade })));\nexport const lampActions = {\n  setColor: color => useLamp.getState().setColor(color),\n  setShade: shade => useLamp.getState().setShade(shade),\n  current: () => { const { color, shade } = useLamp.getState(); return { color, shade }; },\n};" } },
      { lines: { title: 'The decisions', lang: 'js', rows: [
        ['const useLamp', 'Not exported. Nobody can take everything by mistake.'],
        ['usePrice', 'Calculated, not stored. A number compares well.'],
        ['useShallow', 'Only where really an object is returned.'],
        ['useView', 'A store of its own for what is fast.']
      ] } },
      'And the test that counts renders:',
      { code: { label: 'store.test.jsx', lang: 'jsx', src: "test('turning does not wake the price', () => {\n  let renders = 0;\n  function Price() { renders++; return <p>₹{usePrice()}</p>; }\n  render(<Price />);\n  expect(renders).toBe(1);\n\n  act(() => { for (let i = 1; i <= 60; i++) useView.getState().turn(i); });\n  expect(renders).toBe(1);                          // not once more\n\n  act(() => lampActions.setColor('blue'));\n  expect(renders).toBe(2);                          // but now it must\n  expect(screen.getByText('₹320')).toBeVisible();\n});" } }
    ],
    mistakes: [
      { wrong: '`const { color } = useLamp();`', right: '`useLamp(s => s.color)`' },
      { wrong: 'An object, `filter` or `map` in the selector without anything else.', right: '`useShallow`, or select first and then calculate.' },
      { wrong: '`getState()` in the JSX.', right: 'Only in handlers and effects.' },
      { wrong: '60 renders a second for one angle.', right: '`subscribe` and a ref.' },
      { wrong: 'Only checking that less is rendered.', right: 'Also that the right things still react.' },
      { wrong: '`persist` for a store with values that change 60 times per second.', right: 'Give fast values a store of their own without `persist`, and save only the needed part with `partialize`.' }
    ],
    say: [
      'Zustand runs each selector with every change and compares the result with `Object.is`. So it depends on what a component asks for.',
      'The two classics: reading the whole store, and a selector that builds a new object each time. In version 5 this can even end in an endless loop. The fix: atomic selectors or `useShallow`.',
      'What I need only on a click I read with `getState`. What changes 60 times a second goes past React with `subscribe` and a ref.',
      'And I separate fast and slow into two stores and export only small hooks.'
    ],
    follow: [
      ['Several single selectors or one with `useShallow`?', 'For two or three values single ones, they are easiest to read. From about four on `useShallow`.'],
      ['How do you introduce this in an app with 200 careless calls?', 'With a lint rule against the call without a selector, first as a warning. And I begin with the store that changes most often.'],
      ['Is writing directly on the element not against the rules of React?', 'Not as long as React does not set the same property. Animations do exactly this. I keep it in one small component.'],
      ['When would you not take Zustand at all?', 'If only one component needs the value, `useState`. If it comes from the server, TanStack Query. If it should be in the address, search parameters.'],
      ['What does the middleware `persist` do?', 'It saves the state in a storage such as `localStorage` and loads it at the start. With `partialize` I choose the part, with `version` and `migrate` I deal with old shapes.'],
      ['What is the difference between Zustand and Jotai?', 'Zustand has one store from which I select. Jotai consists of many atoms, and a component listens only to those that it uses. Calculated atoms know what they depend on.']
    ],
    quiz: [
      ['When does a component with a selector render?', 'When its result is another one according to `Object.is`.'],
      ['Why is `const { color } = useLamp()` bad?', 'It listens to the whole store.'],
      ['What does `useShallow` compare?', 'The first level of the object or the list.'],
      ['Where do you use `getState`?', 'In handlers and effects.'],
      ['How does something move without a render?', '`subscribe` and writing through a ref.'],
      ['What belongs in two stores?', 'Values that change at very different speeds.'],
      ['What does `partialize` decide?', 'Which part of the state is saved.']
    ],
    takeaways: [
      'Ask exactly for what you need.',
      'Do not build anything new in a selector.',
      'On a click: read once.',
      'Very fast: past React.',
      'Count renders in a test.'
    ],
    figures: [
      {
        id: 'ask', viewBox: '0 0 360 200', title: 'The angle changes. Who is woken?',
        desc: 'Store with color, shade, angle. Price asks for color: sleeps. Page asks for everything: renders. Preview asks for angle: renders.',
        caption: 'Not the store decides, but what each one asks for.',
        svg: `${B(6, 60, 110, 78, 'f-yellow', 'store', 'angle: 10')}${L('M116 80 L172 36')}${A('M116 99 H172')}${A('M116 118 L172 160')}${B(176, 10, 176, 50, 'f-green', 's => s.color', 'price: sleeps')}${B(176, 74, 176, 50, 'f-red', 'useLamp()', 'page: renders')}${B(176, 138, 176, 50, 'f-blue', 's => s.angle', 'preview: must')}`
      }
    ],
    steppers: [
      {
        id: 'fresh', viewBox: '0 0 360 160', title: 'Two objects with the same content',
        desc: 'First run builds object A. Angle changes, second run builds object B, same content. Object.is false: render. useShallow: content equal, no render.',
        svg: frames([[1, 'The selector runs for the first time and builds an object.'], [2, 'The angle changes. The selector runs again and builds another object, with the same content.'], [3, 'Object.is compares the objects, not their contents. Different: the component renders.'], [4, 'useShallow looks inside. Colour and shade are the same: nothing happens.']].map(([n, t]) => [t, `${B(16, 24, 140, 54, 'f-blue', 'object A', 'red, round')}${n > 1 ? B(204, 24, 140, 54, 'f-yellow', 'object B', 'red, round') : ''}${n > 2 ? T(180, 56, n === 3 ? '≠' : '=', 'd-bold d-mid') + B(110, 104, 140, 44, n === 3 ? 'f-red' : 'f-green', n === 3 ? 'render' : 'sleep') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'How should it read?',
        intro: 'What does the component do with the value?',
        markup: `<div class="demo-controls"><label>Case <select class="hr-c"><option value="0">shows the colour</option><option value="1">shows four fields</option><option value="2">sends everything on a click</option><option value="3">turns a picture with the finger</option><option value="4">shows a filtered list</option></select></label></div><div class="demo-stage"><code class="hr-o"></code></div><p class="demo-readout hr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['useLamp(s => s.color)', 'One value, one selector. The normal case.'], ['useLamp(useShallow(s => ({ … })))', 'An object is new each time, so compare its contents.'], ['useLamp.getState() in onClick', 'It does not need to listen in between.'], ['useView.subscribe(…) and a ref', '60 times a second, without a single render.'], ['useLamp(useShallow(s => s.items.filter(…)))', 'The list is new, its entries are the same ones.']];
          function draw() { const [o, r] = R[$('.hr-c').value]; G.put($('.hr-o'), o); G.put($('.hr-r'), r); }
          $('.hr-c').addEventListener('change', draw); draw();
        },
        read: 'Four ways, and for each case exactly one is the simplest.'
      },
      {
        title: 'Turn the lamp',
        intro: 'Each movement changes the angle. Count the renders of a page with 200 components.',
        markup: `<div class="demo-controls"><label>Way of reading <select class="tl-w"><option value="0">whole store everywhere</option><option value="1">single selectors</option><option value="2">subscribe and a ref</option></select></label><label>Turn <input type="range" class="tl-a" min="0" max="360" value="0"></label></div><div class="demo-stage"><b class="tl-o"></b></div><p class="demo-readout tl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0, moves = 0;
          function show() { G.put($('.tl-o'), 'angle ' + $('.tl-a').value + '°, renders: ' + n); G.put($('.tl-r'), moves + ' movements. ' + ['Each one wakes all 200 components.', 'Only the preview renders, once per movement.', 'The style is written directly. React hears nothing of it.'][$('.tl-w').value]); }
          $('.tl-a').addEventListener('input', () => { moves++; n += [200, 1, 0][$('.tl-w').value]; show(); });
          $('.tl-w').addEventListener('change', () => { n = moves = 0; show(); }); show();
        },
        read: 'From the first to the second it is a factor of 200. From the second to the third it is only worth it for something that really moves all the time.'
      }
    ],
    prereqs: [['what-causes-rerender', 'what makes a component render'], ['react-context-rerenders', 'the same problem with Context'], ['react-profiler-slow-device-list', 'seeing who has rendered and why']],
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
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['Zustand Docs: persist', 'https://zustand.docs.pmnd.rs/reference/middlewares/persist'],
      ['Jotai Docs', 'https://jotai.org/docs/core/atom']
    ],
    portal: {
      good: ['Zustand runs every selector on every change and renders when the result differs by `Object.is`. A call without a selector listens to everything. A selector that builds an object or list is always new (in version 5 an endless loop): `useShallow`.', '`getState()` in handlers, `subscribe` and a ref for 60 changes a second, fast and slow values in separate stores, export small hooks instead of the raw store, and count renders in a test.'],
      code: { lang: 'jsx', tags: ['react', 'zustand', 'performance'], src: "const color = useLamp(s => s.color);                                      // one value\nconst parts = useLamp(useShallow(s => ({ color: s.color, shade: s.shade })));   // several\nconst order = () => sendOrder(useLamp.getState());                       // only on the click\n\nuseEffect(() => {                                                        // 60 times a second, no render\n  const show = ({ angle }) => { picture.current.style.rotate = `${angle}deg`; };\n  show(useView.getState());\n  return useView.subscribe(show);\n}, []);" }
    }
  });
})();
