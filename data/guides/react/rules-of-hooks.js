(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('rules-of-hooks', {
    schema: 3,
    id: 'rules-of-hooks',
    track: 'react',
    order: 11,
    level: 'Medium',
    title: 'What are the rules of hooks, and why?',
    concepts: ['react', 'hooks', 'internals', 'fiber'],
    verified: '2026-12-29',
    goal: 'After this guide you know the two rules of hooks, can explain the reason with a small picture, and repair each typical mistake.',
    ask: ['What are the **two rules** of hooks?', '**Why** may a hook not stand inside an `if`, in a loop or after an early `return`?', 'How do you **repair** code that does it anyway?', 'Why may **`use`** be called in conditions?'],
    plain: 'Why does React complain if you write `useState` inside an `if`?',
    start: {
      know: 'You use `useState` and `useEffect` in components.',
      need: 'The rules seem arbitrary at first. But there is one simple reason behind them: React **counts** your hooks.'
    },
    words: [
      ['Hook', 'A function such as `useState` that connects a component with React. Its name begins with `use`.'], ['Render', 'React calls your component function.'], ['Top level', 'Directly in the function, not inside `if`, a loop or another function.'], ['Slot', 'The place in which React stores the value of one hook.'], ['Early return', 'A `return` before the end of the function.'], ['Custom hook', 'Your own function that uses hooks.'], ['Linter', 'A tool that finds mistakes in the code without running it.']
    ],
    big: [
      { ordered: ['**Call hooks only at the top level.** Not in `if`, loops, handlers or after an early `return`.', '**Call hooks only in components or in custom hooks.** Not in normal functions.'] },
      { figure: 'slots' },
      'The reason in one sentence: React recognises a hook only by its **position** in the order. So the order must be the same at every render.'
    ],
    lesson: [
      {
        title: 'How does React find your state?',
        body: [
          { word: ['Hook', 'You write `const [name, setName] = useState(\'\')`. React sees only the call `useState(\'\')`. It never learns the word `name`.'] },
          { word: ['Render', 'At every render, your function runs again from the top. So `useState` is called again too.'] },
          { word: ['Slot', 'For each component React keeps a list. First hook: slot 0. Second hook: slot 1. And so on.'] },
          'We can rebuild this in a few lines:',
          { play: { id: 'mini', title: 'Try it: a tiny useState', wait: 100, js: "const slots = [];\nlet position = 0;\n\nfunction useState(start) {\n  const mine = position++;\n  if (!(mine in slots)) slots[mine] = start;\n  const set = value => { slots[mine] = value; };\n  return [slots[mine], set];\n}\n\nfunction Profile() {\n  const [name, setName] = useState('Asha');\n  const [city, setCity] = useState('Pune');\n  console.log(name, city);\n  return { setName, setCity };\n}\n\nfunction render() { position = 0; return Profile(); }\n\nconst actions = render();\nactions.setCity('Delhi');\nrender();\nconsole.log('slots:', slots.join(', '));", task: 'Swap the two `useState` lines only for the second render. (Hint: use an `if` with a counter.) What is printed?' } },
          { think: { q: 'Why does `render` set `position` back to 0?', a: 'So that the first hook reads slot 0 again. Each render counts from the beginning.' } }
        ]
      },
      {
        title: 'And how does an effect use its slot?',
        body: [
          'A slot holds more than the value of `useState`. Each kind of hook puts down what it needs the next time:',
          { table: { title: 'What lies in the slot?', head: ['Hook', 'Contents'], rows: [
            ['`useState`', 'the value, and changes that are still waiting'],
            ['`useRef`', 'the object `{ current: … }`'],
            ['`useMemo`, `useCallback`', 'the last result and its dependencies'],
            ['`useEffect`', 'the dependencies of last time and the cleanup function'],
            ['`useContext`, `use`', 'nothing. They read from outside.']
          ] } },
          { play: { id: 'effect', title: 'Try it: a tiny useEffect', task: 'Change the id in the third render. What is printed?', js: "const slots = [];\nlet position = 0;\n\nfunction useEffect(setup, deps) {\n  const mine = position++;\n  const old = slots[mine];\n  const same = old && deps.every((d, i) => Object.is(d, old.deps[i]));\n  if (same) return;                       // nothing has changed: leave it alone\n  old?.cleanup?.();                       // stop the old one\n  slots[mine] = { deps, cleanup: setup() };   // start, and remember how to stop\n}\n\nfunction Room({ id }) {\n  useEffect(() => {\n    console.log('connect', id);\n    return () => console.log('disconnect', id);\n  }, [id]);\n}\n\nconst render = props => { position = 0; Room(props); };\nrender({ id: 1 });\nrender({ id: 1 });\nrender({ id: 2 });" } },
          'Now imagine that this effect gets the slot of another hook by mistake. It would compare its dependencies with those of someone else, and call the wrong cleanup. A connection would stay open, and nobody would see why.',
          { think: { q: 'React itself runs effects only after the page has been changed. What would our tiny version have to do for this?', a: 'Not call `setup` at once, but put it on a list, and work the list off after the render. The principle with the slots stays the same.' } }
        ]
      },
      {
        title: 'What a condition breaks',
        body: [
          { word: ['Top level', 'Now a hook stands inside an `if`. At the next render the condition is false, and the hook is skipped.'] },
          { stepper: 'shift' },
          'All following hooks read the **wrong slot**. That is the whole secret.',
          { demo: 0 },
          { think: { q: 'The condition practically never changes. Is it still a mistake?', a: 'Yes. One single change is enough. And other people will change the code later without knowing about it.' } }
        ]
      },
      {
        title: 'What React says about it',
        body: [
          { lines: { title: 'The messages', lang: 'text', rows: [
            ['Rendered fewer hooks than expected', 'This time there were fewer calls than last time. Often an early `return`.'],
            ['Rendered more hooks than during the previous render', 'This time there were more.'],
            ['React has detected a change in the order of Hooks', 'The kinds are in a different order.'],
            ['Invalid hook call', 'A hook was called outside a component.']
          ] } },
          'But be careful: if number and kind happen to be equal, there is **no** message. Two values are then simply swapped.',
          { word: ['Linter', 'So do not rely on seeing the error. The plugin `eslint-plugin-react-hooks` finds it already while you type.'] },
          { think: { q: 'Why can the linter find something that React does not notice?', a: 'The linter reads the code and sees the `if`. React sees only the calls that really happened.' } }
        ]
      },
      {
        title: 'Repair: condition and early return',
        body: [
          'First repair: call the hook **always**, and move the condition behind it or into it.',
          { lines: { title: 'condition inside the effect', lang: 'jsx', rows: [
            ['// wrong', ''],
            ['if (enabled) {', 'The hook stands inside the condition. If `enabled` changes, the number of hooks changes too.'],
            ['  useEffect(() => { save(text); }, [text]);', 'This effect is sometimes missing.'],
            ['}', ''],
            ['// right', ''],
            ['useEffect(() => {', 'The hook is now called at each render.'],
            ['  if (!enabled) return;', 'The condition stands inside. If it does not apply, the effect simply does nothing.'],
            ['  save(text);', 'Otherwise save the text.'],
            ['}, [text, enabled]);', '`enabled` is used inside, so it belongs in the list.']
          ] } },
          { word: ['Early return', 'The most frequent case. The hook stands after a `return` for the loading state:'] },
          { lines: { title: 'all hooks before the first return', lang: 'jsx', rows: [
            ['// wrong', ''],
            ['function Product({ product }) {', 'While loading, there is no product yet.'],
            ['  if (!product) return <p>Loading…</p>;', 'The component leaves here in the first render.'],
            ['  const [amount, setAmount] = useState(1);', 'So this hook is missing at first and appears later. React reports an error.'],
            ['  …', ''],
            ['}', ''],
            ['// right', ''],
            ['function Product({ product }) {', 'The same component.'],
            ['  const [amount, setAmount] = useState(1);', 'The hook comes first, in each render.'],
            ['  if (!product) return <p>Loading…</p>;', 'Leave only after all hooks.'],
            ['  …', ''],
            ['}', '']
          ] } },
          { think: { q: 'What do you do if the start value comes from `product`, which does not exist yet?', a: 'Make a component of its own: the outer one shows "Loading", the inner one gets a finished product and calls `useState(product.amount)`.' } }
        ]
      },
      {
        title: 'Repair: loops and handlers',
        body: [
          'A list of ten products, each with an open/closed state. A `useState` in the loop is not allowed: the number would change with the list. The solution is always the same: **one component per row**.',
          { lines: { title: 'a component of its own', lang: 'jsx', rows: [
            ['// wrong', ''],
            ['{products.map(p => {', 'A loop over all products.'],
            ['  const [open, setOpen] = useState(false);', 'One hook for each product. With a new product, the number of hooks changes.'],
            ['  return <li key={p.id}>…</li>;', 'The row for this product.'],
            ['})}', ''],
            ['// right', ''],
            ['{products.map(p => <Row key={p.id} product={p} />)}', 'The loop only creates components.'],
            ['function Row({ product }) {', 'Each row is a component of its own …'],
            ['  const [open, setOpen] = useState(false);', '… with exactly one hook. This number never changes.'],
            ['  return <li>…</li>;', 'Draw the row.'],
            ['}', '']
          ] } },
          'Each `Row` is a component with a list of slots of its own. So the number per component stays the same.',
          'In a click handler, hooks are forbidden too. A handler runs **after** the render, and nobody is counting then. Call the hook at the top and use its result in the handler.',
          { think: { q: 'Why may you render a **component** in a condition, but not call a hook?', a: 'A component brings its own list. If it disappears, its whole list disappears. The lists of the others stay untouched.' } }
        ]
      },
      {
        title: 'Custom hooks, and the exception use',
        body: [
          { word: ['Custom hook', 'For example `useWindowWidth()`. Its hooks are written into the list of the component that calls it. So the same rules apply to it.'] },
          'The name **must** begin with `use`. This is how the linter recognises that the rules apply here. A normal function such as `getWidth` may not call hooks.',
          'If two components use the same custom hook, they share the **code**, but not the state. Each one has its own slots.',
          'And `use` in React 19? It reads a promise or a context, and may stand in an `if` or a loop:',
          { code: { label: 'use may be conditional', lang: 'jsx', src: "function Note({ show, notePromise }) {\n  if (!show) return null;\n  const note = use(notePromise);   // allowed\n  return <p>{note}</p>;\n}" } },
          'The reason fits: `use` has **no slot**. It does not store anything of its own, so nothing can be moved. Only inside `try … catch` is it not allowed.',
          { demo: 1 },
          { think: { q: 'A helper function `formatPrice` is called `useFormatPrice`, but uses no hooks. Good or bad?', a: 'Bad. The name promises a hook, and the linter forbids calling it in an `if`. Name it after what it is.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why not simply give each hook a name?', body: [
        '`useState(\'name\', \'\')` would be possible. But then two custom hooks could use the same name and disturb each other. The order needs no names.'
      ] },
      { title: 'Calling a component like a function', body: [
        '`Row({ product })` instead of `<Row product={product} />` looks similar. But then the hooks of `Row` land in the list of the **outer** component. If the list gets longer, everything breaks.'
      ] },
      { title: '"Invalid hook call" although the code is right', body: [
        'Often there are two versions of React in the project. Check with `npm ls react`. The hook then speaks to the wrong copy.'
      ] },
      { title: 'React Compiler', body: [
        'The compiler makes components faster automatically, but only if they follow the rules. So a clean linter result also helps the speed.'
      ] }
    ],
    walk: [
      'Four mistakes in one component. Try to find them before you read the solution:',
      { code: { label: 'before.js (wrong)', lang: 'js', src: "function OrderPage({ order, showNote }) {\n  if (!order) return <p>Loading…</p>;\n\n  const [text, setText] = useState('');      // 1\n\n  if (showNote) {\n    useEffect(() => {                        // 2\n      document.title = text;\n    }, [text]);\n  }\n\n  function save() {\n    const id = useId();                      // 3\n    …\n  }\n\n  return order.items.map(item => {\n    const [open, setOpen] = useState(false); // 4\n    …\n  });\n}" } },
      { code: { label: 'after.jsx', lang: 'jsx', src: "function OrderPage({ order, showNote }) {\n  const [text, setText] = useState('');\n  const id = useId();\n\n  useEffect(() => {\n    if (showNote) document.title = text;\n  }, [text, showNote]);\n\n  if (!order) return <p>Loading…</p>;\n\n  return (\n    <section>\n      <label htmlFor={id}>Note</label>\n      <input id={id} value={text} onChange={e => setText(e.target.value)} />\n      <ul>{order.items.map(item => <Item key={item.id} item={item} />)}</ul>\n    </section>\n  );\n}\n\nfunction Item({ item }) {\n  const [open, setOpen] = useState(false);\n  return (\n    <li>\n      <button aria-expanded={open} onClick={() => setOpen(!open)}>{item.name}</button>\n      {open && <p>{item.price}</p>}\n    </li>\n  );\n}", notes: [
        '**All hooks at the top**, in the same order each time.',
        '**The condition moved into the effect.**',
        '**The loop** renders a component of its own.',
        '**The early return** stands after the last hook.'
      ] } }
    ],
    mistakes: [
      { wrong: 'The condition is nearly always true, so it does no harm.', right: 'One single change is enough. Call the hook always.' },
      { wrong: 'React would show an error.', right: 'Not always. With the same number and kind, values are swapped silently.' },
      { wrong: 'React finds the state by the name of the variable.', right: 'It counts only the calls.' },
      { wrong: 'A hook in a click handler.', right: 'Call it at the top, and use the result in the handler.' },
      { wrong: 'Two components with the same custom hook share the state.', right: 'They share only the code.' }
    ],
    say: [
      'There are two rules: hooks only at the top level, and only in components or custom hooks.',
      'The reason is that React stores the state in a list per component and counts the calls. If a call is skipped, all later hooks read the wrong slot.',
      'I repair it in one of two ways: call the hook always and move the condition inside, or make a component of its own, especially for loops. `use` is the exception, because it has no slot. And I let the linter check it.'
    ],
    follow: [
      ['Is a `useState` in a `for` loop with a fixed number allowed?', 'It would work technically, but the linter forbids it, and rightly so. Use one state with an array, or components.'],
      ['Which linter plugin is it?', '`eslint-plugin-react-hooks`. It contains the rule `rules-of-hooks` and the rule for the dependency lists.'],
      ['May a custom hook have an early return?', 'Yes, but only after its last hook. The same rule as for components.'],
      ['Do the rules also apply to class components?', 'Classes cannot use hooks at all. They have `this.state` and methods instead.']
    ],
    quiz: [
      ['How does React recognise which state belongs to which `useState`?', 'By the order of the calls.'],
      ['Where must an early `return` stand?', 'After the last hook.'],
      ['How do you give each row of a list its own state?', 'With a component of its own per row.'],
      ['May a hook be called in `onClick`?', 'No, only at the top level of the component.'],
      ['Which function may stand in an `if`?', '`use`, because it has no slot.'],
      ['Why does a custom hook begin with `use`?', 'So that the linter knows that the rules apply.']
    ],
    takeaways: [
      'Top level only, and only in components or custom hooks.',
      'React counts: same order at each render.',
      'Condition into the hook, or a component of its own.',
      'All hooks before the first `return`.',
      'Let the linter watch.'
    ],
    figures: [
      {
        id: 'slots', viewBox: '0 0 360 190', title: 'One list of slots per component',
        desc: 'First call useState goes to slot 0 name, second useState to slot 1 city, third useEffect to slot 2.',
        caption: 'React knows the numbers, not the names of your variables.',
        svg: `${T(80, 18, 'your code', 'd-dim d-small d-mid')}${T(270, 18, 'the list of React', 'd-dim d-small d-mid')}${[['useState', 'slot 0', 'Asha', 'f-blue'], ['useState', 'slot 1', 'Pune', 'f-green'], ['useEffect', 'slot 2', 'effect', 'f-yellow']].map(([a, b, c, f], i) => `${B(8, 28 + i * 54, 144, 42, f, a, (i + 1) + (i ? (i === 1 ? 'nd call' : 'rd call') : 'st call'))}${A('M152 ' + (49 + i * 54) + ' H204')}${B(208, 28 + i * 54, 144, 42, f, c, b)}`).join('')}`
      }
    ],
    steppers: [
      {
        id: 'shift', viewBox: '0 0 360 200', title: 'A hook is skipped',
        desc: 'First render: name reads slot 0, note reads slot 1, city reads slot 2. Second render: note is skipped, so city reads slot 1.',
        svg: frames([
          ['First render, all three hooks run. Each one has its slot.', `${['name', 'note', 'city'].map((n, i) => `${B(8, 10 + i * 60, 120, 44, 'f-blue', n)}${A('M128 ' + (32 + i * 60) + ' H224')}${B(228, 10 + i * 60, 124, 44, 'f-green', ['Asha', 'hello', 'Pune'][i], 'slot ' + i)}`).join('')}`],
          ['Second render. The condition is false, so note is not called.', `${B(8, 10, 120, 44, 'f-blue', 'name')}${A('M128 32 H224')}${B(8, 70, 120, 44, 'f-grey', 'note', 'skipped')}${B(8, 130, 120, 44, 'f-blue', 'city')}${['Asha', 'hello', 'Pune'].map((n, i) => B(228, 10 + i * 60, 124, 44, 'f-green', n, 'slot ' + i)).join('')}`],
          ['city is now the second call. So it reads slot 1.', `${B(8, 10, 120, 44, 'f-blue', 'name')}${A('M128 32 H224')}${B(8, 70, 120, 44, 'f-grey', 'note', 'skipped')}${A('M128 146 L224 98')}${B(8, 130, 120, 44, 'f-red', 'city', 'second call')}${B(228, 10, 124, 44, 'f-green', 'Asha', 'slot 0')}${B(228, 70, 124, 44, 'f-red', 'hello', 'slot 1')}${B(228, 130, 124, 44, 'f-grey', 'Pune', 'slot 2')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Break it yourself',
        intro: 'A component with three hooks. The second one stands in an if.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="bh-c" checked> showNote</label></div><div class="demo-stage"><p>name: <b class="bh-a"></b></p><p>note: <b class="bh-b"></b></p><p>city: <b class="bh-d"></b></p></div><p class="demo-readout bh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), slots = ['Asha', 'hello', 'Pune'];
          function draw() { let i = 0; const name = slots[i++]; const on = $('.bh-c').checked; const note = on ? slots[i++] : 'not called'; const city = slots[i++]; G.put($('.bh-a'), name); G.put($('.bh-b'), note); G.put($('.bh-d'), city); G.put($('.bh-r'), on ? 'Three calls, three slots. Everything fits.' : 'Only two calls. city reads slot 1 and shows the note. (Real React would stop with an error here.)'); }
          $('.bh-c').addEventListener('change', draw); draw();
        },
        read: 'Untick showNote and look at the city.'
      },
      {
        title: 'Allowed or not?',
        intro: 'Which of these calls follow the rules?',
        markup: `<div class="demo-stage"><b class="ha-q"></b></div><div class="demo-controls"><button type="button" data-a="yes">Allowed</button><button type="button" data-a="no">Not allowed</button><button type="button" class="ha-n">Next</button></div><p class="demo-readout ha-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['useState as the first line of a component', 'yes', 'Top level of a component.'], ['useState after "if (!user) return null"', 'no', 'Without a user the hook is skipped. Move it up.'], ['useEffect inside a custom hook called useTitle', 'yes', 'Custom hooks may use hooks.'], ['useState in a function called loadUser', 'no', 'It is neither a component nor a custom hook.'], ['useRef inside onClick', 'no', 'A handler runs after the render.'], ['use(promise) inside an if', 'yes', 'use has no slot.'], ['useMemo inside items.map', 'no', 'Make a component per item, or calculate the whole list in one useMemo.']]; let at = 0;
          function draw() { G.put($('.ha-q'), Q[at][0]); G.put($('.ha-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.ha-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.ha-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two questions: always in the same order? And in a component or custom hook?'
      }
    ],
    prereqs: [['usestate-vs-useref', 'what a hook keeps between two renders'], ['useeffect-deps-cleanup', 'when an effect runs'], ['react-basics', 'components and state']],
    related: ['custom-hooks-debounce-fetch', 'usestate-vs-useref', 'virtual-dom-reconciliation-keys', 'error-boundaries-suspense', 'stale-closure-countdown'],
    staff: [
      'Explain the choice: order lets custom hooks be combined without collisions of names, and the price can be checked by a tool.',
      'Make `rules-of-hooks` an error in the CI, because two of the cases give no message at runtime.',
      'Bring in the 14 compiler rules of plugin version 7 with a list of present violations, so that only new ones fail.',
      'Give hooks that load or listen a switch such as `enabled`, so that nobody has to put them in a condition.'
    ],
    sources: [
      ['React Docs: Rules of Hooks', 'https://react.dev/reference/rules/rules-of-hooks'],
      ['React Docs: use', 'https://react.dev/reference/react/use'],
      ['React Docs: eslint-plugin-react-hooks', 'https://react.dev/reference/eslint-plugin-react-hooks'],
      ['React Docs: Invalid hook call warning', 'https://react.dev/warnings/invalid-hook-call-warning'],
      ['Changelog of eslint-plugin-react-hooks', 'https://github.com/react/react/blob/main/packages/eslint-plugin-react-hooks/CHANGELOG.md'],
      ['ESLint: Bulk suppressions', 'https://eslint.org/docs/latest/use/suppressions']
    ],
    portal: {
      good: ['Call hooks at the top level of components and custom hooks only. React finds their state by the order of calls, so a skipped call moves all later hooks to the wrong slot.', 'Put the condition inside the hook, or make a component of its own. `use` is the exception, because it has no slot. Let `eslint-plugin-react-hooks` check it in the CI.'],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'internals'], src: "// the condition stands inside the hook\nuseEffect(() => {\n  if (!enabled) return;\n  localStorage.setItem('draft', text);\n}, [text, enabled]);\n\n// a loop renders components, and each has its own hooks\n{products.map(p => <Row key={p.id} product={p} />)}" }
    }
  });
})();
