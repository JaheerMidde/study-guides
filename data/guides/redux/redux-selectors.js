(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('redux-selectors', {
    schema: 3,
    id: 'redux-selectors',
    track: 'redux',
    order: 3,
    level: 'Medium',
    title: 'Selectors and reselect: memoisation and avoiding needless re-renders',
    concepts: ['redux', 'selectors', 'memoisation', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can stop a component from being drawn again for no reason, and write createSelector yourself.',
    ask: ['Why does this component render after **every** action in the app?', 'By what does createSelector decide whether it calculates **again**?', 'What happens if many rows share **one** selector, each with its own id?', 'Can you **write** createSelector yourself?', 'When is it **not** worth it?'],
    plain: 'A component shows a filtered list from the Redux store. Everything is right on the screen, and yet it is drawn again after every action, even if someone only types into a search field elsewhere. Why, and how do you stop it?',
    start: {
      know: 'You know the store and `useSelector`, and you know that `[] === []` is `false`.',
      need: 'This last fact explains the whole guide. Two lists with the same contents are still **two different objects**.'
    },
    words: [
      ['Selector', 'A function that reads something out of the state.'], ['Derived data', 'What can be calculated from the state, for example a sum.'], ['Reference', 'Which object it is, not what is in it.'], ['Memoisation', 'Remembering the last result and returning it again.'], ['Reselect', 'The library with createSelector. It is part of Redux Toolkit.'], ['Input selector', 'Gets one piece out of the state, without calculating.'], ['Result function', 'Calculates from these pieces.'], ['shallowEqual', 'Compares the contents of two objects, one level deep.'], ['Cache size', 'How many results are remembered.'],
      ['weakMapMemoize', 'The memory of Reselect 5. It keeps an answer for each argument, and forgets objects that nobody needs.']
    ],
    big: [
      { figure: 'after' },
      { ordered: ['After **every** action, `useSelector` calls your selector.', 'It compares the result with the last one by `===`.', 'If it is the same object, nothing happens. Otherwise the component is drawn again.'] },
      'So the question is always: does my selector return **the same object** if nothing has changed for it?'
    ],
    lesson: [
      {
        title: 'What a selector is',
        body: [
          { word: ['Selector', 'A function that gets the whole state and returns a part of it:'] },
          { lines: { title: 'Three selectors', lang: 'js', rows: [
            ['const selectItems = state => state.cart.items;', 'Only reads.'],
            ['const selectCount = state => state.cart.items.length;', 'Returns a number.'],
            ['const selectCheap = state =>', 'The third one: it calculates a list.'],
            ['  state.cart.items.filter(i => i.price < 100);', 'Makes a new list. Careful!']
          ] } },
          'Why write a function for this? If the shape of the state changes, you change one place and not thirty components.',
          { word: ['Derived data', 'What can be calculated does not belong in the state. Store the articles and calculate the sum. Otherwise the two may differ at some point.'] },
          { think: { q: 'Which of the three selectors could cause trouble, and why?', a: 'The third. `filter` makes a new list each time, even if the same articles are in it.' } }
        ]
      },
      {
        title: 'The selector that forgets',
        body: [
          { word: ['Reference', '`===` with objects asks: is it the same one? It does not look inside.'] },
          { play: { id: 'fresh', title: 'Try it: which one is the same object?', js: "const state = { cart: { items: [{ name: 'Pen', price: 20 }, { name: 'Bag', price: 900 }] }, search: '' };\n\nconst selectItems = s => s.cart.items;\nconst selectCheap = s => s.cart.items.filter(i => i.price < 100);\nconst selectTotal = s => s.cart.items.reduce((sum, i) => sum + i.price, 0);\n\n// someone types into the search field: the cart stays the same object\nconst next = { ...state, search: 'p' };\n\nconsole.log('items ', selectItems(state) === selectItems(next));\nconsole.log('cheap ', selectCheap(state) === selectCheap(next));\nconsole.log('total ', selectTotal(state) === selectTotal(next));", task: 'Why is the sum no problem, although it is also calculated each time?' } },
          'So `useSelector(selectCheap)` draws the component again after **every** action in the app. In development, React Redux warns you about it in the console.',
          { table: { title: 'Returns something new each time', head: ['Code', 'New?'], rows: [['`.filter()`, `.map()`, `[...list].sort()`', 'yes'], ['`s => ({ a: s.a, b: s.b })`', 'yes'], ['`s => s.user.name`', 'no'], ['`.find()`', 'no, it returns an existing object'], ['`.length`, sums, `.some()`', 'no: numbers and true/false']] } },
          { demo: 0 },
          { think: { q: 'What is the simplest repair if you only need the number of cheap articles?', a: 'Return the number: `.filter(…).length`. Numbers are compared by value, so no library is needed.' } }
        ]
      },
      {
        title: 'createSelector remembers',
        body: [
          { word: ['Memoisation', 'If you do need the list, the selector has to remember its last answer.'] },
          { word: ['Reselect', '`createSelector` comes from there, and you import it from `@reduxjs/toolkit`.'] },
          { lines: { title: 'With a memory', lang: 'js', rows: [
            ['const selectCheap = createSelector(', 'Makes a selector with a memory. First the inputs, then the calculation.'],
            ['  [state => state.cart.items],', 'Input: what does it depend on?'],
            ['  items => items.filter(i => i.price < 100)', 'Calculating: only when the input is new.'],
            [');', 'The end of `const selectCheap = createSelector`.']
          ] } },
          { word: ['Input selector', 'The functions in the square brackets. They run each time, so they should be quick and only **read**.'] },
          { word: ['Result function', 'The last function. It runs only if one of the inputs is a different object from last time. Otherwise the old answer comes back: the **same** object.'] },
          { stepper: 'memory' },
          { think: { q: 'Why does this work together with Redux?', a: 'Because a reducer returns new objects only where something has changed. If the cart has not changed, `state.cart.items` is still the same object.' } }
        ]
      },
      {
        title: 'Build it yourself',
        body: [
          'This is a popular exercise in interviews. You need only two variables: the last inputs and the last answer.',
          { play: { id: 'own', title: 'Try it: createSelector in ten lines', js: "function createSelector(inputs, calculate) {\n  let lastInputs = null;\n  let lastAnswer;\n  return state => {\n    const now = inputs.map(input => input(state));\n    const same = lastInputs && now.every((value, i) => value === lastInputs[i]);\n    if (!same) {\n      lastAnswer = calculate(...now);\n      lastInputs = now;\n    }\n    return lastAnswer;\n  };\n}\n\nlet runs = 0;\nconst selectCheap = createSelector(\n  [s => s.items, s => s.limit],\n  (items, limit) => { runs++; return items.filter(i => i.price < limit); }\n);\n\nconst a = { items: [{ price: 20 }, { price: 900 }], limit: 100, search: '' };\nconst b = { ...a, search: 'pen' };\nconst c = { ...a, limit: 1000 };\n\nconst first = selectCheap(a);\nconsole.log('same object:', first === selectCheap(b), '| runs', runs);\nconsole.log('new limit:  ', first === selectCheap(c), '| runs', runs);", task: 'Call `selectCheap(a)` once more at the end. How many runs are there now? Why?' } },
          { think: { q: 'What goes wrong if an input selector itself uses `filter`?', a: 'Then this input is new each time. The comparison always fails, and the memory never helps.' } }
        ]
      },
      {
        title: 'Selectors with an argument',
        body: [
          'A shop shows three groups, and each wants only its own articles:',
          { lines: { title: 'With an argument', lang: 'js', rows: [
            ['const selectByGroup = createSelector(', 'The same, but with a second input.'],
            ['  [state => state.items, (state, group) => group],', 'The second input passes the argument on.'],
            ['  (items, group) => items.filter(i => i.group === group)', 'The calculation gets both inputs, in the order of the list above.'],
            [');', 'The end of `const selectByGroup = createSelector`.'],
            ['useSelector(state => selectByGroup(state, group));', 'This is how you use it.']
          ] } },
          { word: ['Cache size', 'If the selector remembers only **one** answer, the three groups push each other out: A, B, C, A … Every call calculates again. That was so in older versions.'] },
          'Since Reselect 5 (and thus Redux Toolkit 2) it remembers one answer **for each** argument. The problem is gone.',
          { demo: 1 },
          'But a new one appears: if the argument is a search word that someone types, the memory grows with each letter. Then set a limit: `memoizeOptions: { maxSize: 20 }` and the same for `argsMemoizeOptions`.',
          { think: { q: 'How would you have solved it with a memory of one?', a: 'Each component gets its own selector: `const select = useMemo(makeSelectByGroup, [])`. You will still meet this in older code.' } }
        ]
      },
      {
        title: 'How does the new memory work?',
        body: [
          'Before version 5, a selector remembered **one** answer. Three groups on the page threw each other out all the time. The new one remembers an answer for each argument. Does the memory then not grow forever?',
          { word: ['weakMapMemoize', 'It builds a small tree: one level for each argument. For objects it uses a `WeakMap`, for texts and numbers an ordinary `Map`.'] },
          'The difference between the two maps is important:',
          { table: { title: 'Two kinds of Map', head: ['', '`Map`', '`WeakMap`'], rows: [
            ['key', 'anything', 'only objects'],
            ['if nobody else needs the key any more', 'the entry stays', 'the entry **disappears by itself**'],
            ['can you go through it?', 'yes', 'no']
          ] } },
          'With Redux this fits very well. The first argument is `state`, an object that is replaced at each change. As soon as nobody holds the old state any more, everything that was remembered for it disappears too.',
          { play: { id: 'weak', title: 'Try it: a memory as a tree', task: 'Ask with a hundred different texts. Which of the two maps grows?', js: "function weakMapMemoize(fn) {\n  const root = { objects: new WeakMap(), others: new Map() };\n  let runs = 0;\n  const memo = (...args) => {\n    let node = root;\n    for (const arg of args) {                                             // one level per argument\n      const map = arg !== null && typeof arg === 'object' ? node.objects : node.others;\n      if (!map.has(arg)) map.set(arg, { objects: new WeakMap(), others: new Map() });\n      node = map.get(arg);\n    }\n    if (!('result' in node)) { runs++; node.result = fn(...args); }       // nothing there yet: calculate\n    return node.result;\n  };\n  memo.runs = () => runs;\n  return memo;\n}\nconst byGroup = weakMapMemoize((items, group) => items.filter(i => i.group === group));\nconst items = [{ id: 1, group: 'office' }, { id: 2, group: 'home' }];\nconst a = byGroup(items, 'office');\nbyGroup(items, 'home');\nconsole.log('office again, same object:', byGroup(items, 'office') === a, '| runs:', byGroup.runs());\nbyGroup([...items], 'office');\nconsole.log('new list:', byGroup.runs(), 'runs');" } },
          'Now you also understand the warning about typed texts. Texts are not objects, so they are kept in an ordinary `Map` and stay. With a new list everything begins again, but as long as the list is the same, each typed letter adds an entry.',
          { think: { q: 'Why can a text not be the key of a `WeakMap`?', a: 'The map would have to know when nobody needs the text any more. But a text can be typed or put together again at any time, and it would be "the same". With an object this cannot happen.' } }
        ]
      },
      {
        title: 'Use it, and stop in time',
        body: [
          { word: ['shallowEqual', 'If you need several values, call `useSelector` several times. Or compare the contents: `useSelector(s => ({ a: s.a, b: s.b }), shallowEqual)`.'] },
          'You do **not** need `createSelector` when the selector only reads (`s => s.user.name`) or returns a number. There is nothing to remember.',
          'And always define selectors **outside** the component. Inside, a new one with an empty memory would come into being with each drawing.',
          { think: { q: 'What does createSelector save more: calculating or drawing?', a: 'Mostly drawing. Filtering a hundred articles takes almost no time, but drawing a list again does.' } }
        ]
      }
    ],
    deeper: [
      { title: 'New list, same contents', body: [
        'Sometimes the input really changes, but the result is the same, for example a list of names when only a price has changed. The option `resultEqualityCheck: shallowEqual` in `memoizeOptions` then returns the old object.'
      ] },
      { title: 'Looking inside', body: [
        'Each selector counts along: `selectCheap.recomputations()` says how often it has calculated. If the number grows with each action, an input is new each time.'
      ] },
      { title: 'And the React Compiler?', body: [
        'It remembers things inside components. But `useSelector` compares **before** the drawing, outside the component. So the selector still has to return the same object.'
      ] },
      { title: 'Building on each other', body: [
        'A selector may be the input of another one: first the visible articles, from these the sum. So everything is written only once.'
      ] }
    ],
    walk: [
      'A shop with articles, a filter for the price and groups. All selectors live together beside the slice:',
      { code: { label: 'selectors.js', lang: 'jsx', src: "import { createSelector } from '@reduxjs/toolkit';\nimport { useSelector } from 'react-redux';\n\n// 1. only read\nconst selectItems = state => state.shop.items;\nconst selectLimit = state => state.shop.limit;\n\n// 2. calculate, with a memory\nexport const selectAffordable = createSelector(\n  [selectItems, selectLimit],\n  (items, limit) => items.filter(item => item.price <= limit)\n);\n\n// 3. build on it, with an argument\nexport const selectAffordableIn = createSelector(\n  [selectAffordable, (state, group) => group],\n  (items, group) => items.filter(item => item.group === group)\n);\n\n// 4. a number needs no memory for the comparison\nexport const selectSearch = state => state.shop.search;" } },
      { code: { label: 'Group.jsx', lang: 'jsx', src: "export function Group({ name }) {\n  const items = useSelector(state => selectAffordableIn(state, name));\n  return (\n    <section>\n      <h2>{name}</h2>\n      <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>\n    </section>\n  );\n}" } },
      { lines: { title: 'What happens now?', lang: 'text', rows: [
        ['Someone types in the search field', '`items` and `limit` are the same objects. No calculating, no drawing.'],
        ['The limit changes', 'Everything is calculated once, and the groups are drawn.'],
        ['An article is added', '`items` is a new list. Calculated once for each group.']
      ] } },
      'You test selectors without React: call them with a small state and check two things. Is the result right? And with a state that differs only in the search word: is it the **same object**?'
    ],
    mistakes: [
      { wrong: '`useSelector(s => s.items.filter(…))`', right: '`createSelector`, or return only a number.' },
      { wrong: '"useSelector compares the contents."', right: 'It compares with `===`. Only `shallowEqual` looks inside.' },
      { wrong: '`filter` or `map` in an input selector.', right: 'Inputs only read. Calculate in the last function.' },
      { wrong: '`createSelector` inside the component.', right: 'Outside, otherwise the memory is always empty.' },
      { wrong: 'A memory for `state => state.user.name`.', right: 'Reading alone needs none.' }
    ],
    say: [
      'A selector reads or calculates something from the state. So the components do not know its shape, and what can be calculated does not have to be stored.',
      'useSelector runs after each action and compares by `===`. If my selector returns a new list, the component re-renders each time, also with actions that have nothing to do with it.',
      'createSelector memoises the inputs and the result. If the inputs are the same objects, it returns the same answer. The inputs only read, the last function calculates.',
      'With arguments the cache size matters. Since Reselect 5 there is one place for each argument, and for typed words I set a limit.'
    ],
    follow: [
      ['How do you find out which selector is to blame?', 'Look at the warnings of React Redux in development, and at `recomputations()`. The React Profiler shows which component is drawn.'],
      ['When would you store a calculated value after all?', 'When it is very expensive, or when it has to stay as it was, for example the price at the time of the order.'],
      ['Is it bad if a component is drawn once too often?', 'Mostly not. It becomes bad with long lists, or if it happens with every letter that someone types.'],
      ['Is this the same as useMemo?', 'The same idea. But `useMemo` belongs to one component, while a selector is shared by all of them and can prevent the drawing itself.'],
      ['How does Reselect 5 remember several arguments?', 'With a tree of maps, one level per argument. Objects are in a `WeakMap`, so their entries disappear when the old state is no longer used.']
    ],
    quiz: [
      ['When does useSelector run?', 'After every action, and when the component is drawn.'],
      ['By what does it compare?', '`===`: is it the same object?'],
      ['When does the result function of createSelector run?', 'When an input is a different object from before.'],
      ['What may an input selector do?', 'Only read.'],
      ['Which selectors need no createSelector?', 'Those that only read, or return a number, a text or true/false.'],
      ['Where do you define selectors?', 'Outside the component.'],
      ['Whose entries disappear by themselves, those of objects or of texts?', 'Of objects. Texts are kept in an ordinary `Map`.']
    ],
    takeaways: [
      'After every action: call, compare, perhaps draw.',
      '`filter` and `map` always return something new.',
      'createSelector returns the same object as long as the inputs are the same.',
      'Inputs read, the last function calculates.',
      'Numbers and texts need no memory.'
    ],
    figures: [
      {
        id: 'after', viewBox: '0 0 360 210', title: 'After every action',
        desc: 'An action comes. The selector is called. Question: same object as before? Yes: nothing happens. No: draw again.',
        caption: 'The selector decides with its answer whether the component is drawn.',
        svg: `${B(110, 6, 140, 36, 'f-blue', 'any action')}${A('M180 42 V62')}${B(110, 66, 140, 36, 'f-blue', 'call selector')}${A('M180 102 V122')}${B(80, 126, 200, 36, 'f-yellow', 'the same object?')}${A('M110 162 L84 176')}${A('M250 162 L276 176')}${B(6, 178, 150, 30, 'f-green', 'yes: nothing')}${B(204, 178, 150, 30, 'f-red', 'no: draw again')}`
      }
    ],
    steppers: [
      {
        id: 'memory', viewBox: '0 0 360 180', title: 'The memory at work',
        desc: 'First call: calculates list A. Search changes: input the same, list A comes back. Item added: input new, list B is calculated.',
        svg: frames([['items 1', 'calculate', 'list A', 'f-yellow', 'First call: the memory is empty. It calculates and remembers input and answer.'], ['items 1', 'remember', 'list A', 'f-green', 'Someone types into the search field. The input is still items 1, so list A comes back. The same object: nothing is drawn.'], ['items 2', 'calculate', 'list B', 'f-yellow', 'An article is added. The input is a new object, so it calculates again.'], ['items 2', 'remember', 'list B', 'f-green', 'The next action has nothing to do with it. List B comes back.']].map(([i, w, r, c, t]) => [t, `${B(6, 40, 96, 48, 'f-blue', i, 'input')}${A('M102 64 H128')}${B(132, 40, 100, 48, c, w)}${A('M232 64 H256')}${B(260, 40, 94, 48, c, r, 'answer')}${B(60, 118, 240, 44, 'f-grey d-dash', 'memory: ' + i + ', ' + r)}`]))
      }
    ],
    demos: [
      {
        title: 'Who is drawn again?',
        intro: 'Send actions and count the drawings of two components.',
        markup: `<div class="demo-controls"><button type="button" class="wd-s">Type in the search</button><button type="button" class="wd-a">Add an article</button></div><div class="demo-stage"><p>with <code>filter</code> directly: <b class="wd-1">1</b> times drawn</p><p>with createSelector: <b class="wd-2">1</b> times drawn</p></div><p class="demo-readout wd-r" aria-live="polite">Both have been drawn once.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let a = 1, b = 1;
          const show = t => { G.put($('.wd-1'), a); G.put($('.wd-2'), b); G.put($('.wd-r'), t); };
          $('.wd-s').addEventListener('click', () => { a++; show('The articles have not changed. Only the one without a memory was drawn, for nothing.'); });
          $('.wd-a').addEventListener('click', () => { a++; b++; show('Now there really is something new. Both have to be drawn.'); });
        },
        read: 'Type ten letters, and one of the two has been drawn ten times for nothing.'
      },
      {
        title: 'Three groups share one selector',
        intro: 'After each action, the groups A, B and C ask one after the other. How often is it calculated?',
        markup: `<div class="demo-controls"><label>Places in the memory <select class="cs-s"><option value="1">1 (older versions)</option><option value="2">2</option><option value="3">one for each argument</option></select></label><button type="button" class="cs-g">10 actions</button></div><div class="demo-stage"><b class="cs-o">0 times calculated</b></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function go() { const size = +$('.cs-s').value; let mem = [], n = 0; for (let i = 0; i < 10; i++) for (const g of 'ABC') { if (mem.includes(g)) mem = [...mem.filter(m => m !== g), g]; else { n++; mem.push(g); if (mem.length > size) mem.shift(); } } G.put($('.cs-o'), n + ' times calculated'); G.put($('.cs-r'), n > 3 ? 'They push each other out. With 30 questions the memory never helped.' : 'Three times at the beginning, and then never again.'); }
          $('.cs-g').addEventListener('click', go); $('.cs-s').addEventListener('change', () => { G.put($('.cs-o'), '0 times calculated'); G.put($('.cs-r'), 'Now send the actions.'); });
        },
        read: 'Two places for three groups help just as little as one.'
      }
    ],
    prereqs: [['redux-flow', 'action, reducer and store'], ['shallow-deep-copy', 'the same object or only the same contents'], ['redux-toolkit', 'why unchanged parts stay the same objects']],
    related: ['redux-toolkit', 'redux-flow', 'react-context-rerenders', 'zustand-rerender-storm', 'choosing-state-management'],
    staff: [
      'Let nobody read a slice except through its selectors.',
      'Count draws after the most frequent action.',
      'Keep what changes every second out of the store.',
      'Limit memories that people fill with words.'
    ],
    sources: [
      ['Redux: Deriving data with selectors', 'https://redux.js.org/usage/deriving-data-selectors'],
      ['Reselect: createSelector', 'https://redux.js.org/reselect/api/createSelector'],
      ['Reselect: weakMapMemoize', 'https://redux.js.org/reselect/api/weakMapMemoize'],
      ['Reselect: Development-only checks', 'https://redux.js.org/reselect/api/development-only-checks'],
      ['React Redux: Hooks, useSelector', 'https://react-redux.js.org/api/hooks'],
      ['React: memo', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: ['useSelector runs after EVERY action and compares with ===. filter/map/{…} return a new reference → a render each time. createSelector([inputs], calc): same input references → same result object. Inputs only read; the result function calculates. Saves renders more than calculations.', 'Arguments: a memory of 1 lets several groups push each other out; Reselect 5 (RTK 2) keeps one result per argument. Typed words are kept as well: set maxSize in memoizeOptions AND argsMemoizeOptions. New list with equal contents → resultEqualityCheck.'],
      code: { lang: 'js', tags: ['redux', 'selectors', 'performance'], src: "// By hand: remembers the last inputs and the last answer\nfunction createMini(inputs, calculate) {\n  let last = null, answer;\n  return (...args) => {\n    const now = inputs.map(input => input(...args));\n    if (!last || now.some((v, i) => v !== last[i])) { answer = calculate(...now); last = now; }\n    return answer;                                  // the same object while the inputs are the same\n  };\n}\n\n// With Reselect (part of Redux Toolkit)\nconst selectAffordable = createSelector([selectItems, selectLimit],\n  (items, limit) => items.filter(i => i.price <= limit));\nconst selectAffordableIn = createSelector([selectAffordable, (_, group) => group],\n  (items, group) => items.filter(i => i.group === group));\n// const items = useSelector(s => selectAffordableIn(s, 'office'));\n\n// An argument that someone types needs a limit\n// createSelector([...], fn, { memoizeOptions: { maxSize: 20 }, argsMemoizeOptions: { maxSize: 20 } })" }
    }
  });
})();
