(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('memo-usememo-usecallback', {
    schema: 3,
    id: 'memo-usememo-usecallback',
    track: 'react',
    order: 8,
    level: 'Easy',
    title: 'React.memo, useMemo and useCallback: what each one does and when it helps',
    concepts: ['react', 'performance', 'hooks', 'memoization'],
    verified: '2026-12-29',
    goal: 'After this guide you can keep `memo`, `useMemo` and `useCallback` apart, and you know when they do nothing at all.',
    ask: ['What is the exact difference between `React.memo`, `useMemo`, and `useCallback`?', 'Why is wrapping a function in `useCallback` pointless when passed to a **plain un-memoized** child?', 'When can memoization actually make an app **slower**?', 'How does the React Compiler change how often you write these manually?'],
    plain: 'React repeats work at every render. Which three tools can skip work, and which one do I need when?',
    start: {
      know: 'You know that a child renders when its parent renders.',
      need: 'And you know from JavaScript that `{} === {}` gives `false`. **This one fact explains the whole guide.**'
    },
    words: [
      ['Memoise', 'To remember a result, so that the work is not repeated.'], ['memo', 'Remembers a whole component.'], ['useMemo', 'Remembers a calculated value.'], ['useCallback', 'Remembers a function.'], ['Dependencies', 'The values that decide whether the remembered thing is still right.'], ['Stable', 'The same object or the same function in every render.'], ['React Compiler', 'A tool that adds the remembering for you.']
    ],
    big: [
      'All three do the same basic thing: compare, and if nothing has changed, take the old result. They only differ in **what** they remember:',
      { table: { title: 'The three tools', head: ['Tool', 'Remembers', 'Compares'], rows: [['`memo(Row)`', 'The output of a component', 'All props'], ['`useMemo(() => sort(list), [list])`', 'The **result** of a function', 'The dependencies'], ['`useCallback(fn, [a])`', 'The **function** itself', 'The dependencies']] } },
      { figure: 'chain' },
      'None of them changes what the page shows. They are only for speed. Your app must also be right without them.'
    ],
    lesson: [
      {
        title: 'The reason: new objects at every render',
        body: [
          'Your component function runs from the beginning at every render. All objects, lists and functions in it are created **again**:',
          { play: { id: 'fresh', title: 'Try it: what is equal?', task: '`render` is called twice, as React does it. Guess which lines give true.', js: "function render() {\n  const name = 'Asha';\n  const style = { color: 'red' };\n  const onClick = () => {};\n  return { name, style, onClick };\n}\n\nconst first = render();\nconst second = render();\n\nconsole.log(first.name === second.name);\nconsole.log(first.style === second.style);\nconsole.log(first.onClick === second.onClick);" } },
          { word: ['Stable', 'A text or a number with the same value counts as the same. An object or a function only if it really is the same one.'] },
          { think: { q: 'Is it bad that new objects are created at each render?', a: 'No, this is very fast. It matters only when someone **compares** them. That is what the next steps are about.' } }
        ]
      },
      {
        title: 'memo: skipping a component',
        body: [
          { word: ['Memoise', 'Remember the result of the last time, and give it again if the input is the same.'] },
          { word: ['memo', 'You put it around a component.'] },
          { lines: { lang: 'jsx', rows: [
            ['const Row = memo(function Row({ product, onSelect }) {', 'The component is wrapped.'],
            ['  return <li onClick={() => onSelect(product.id)}>{product.name}</li>;', 'Inside, nothing changes.'],
            ['});', 'When the parent renders, React compares each prop. If all are the same, `Row` is skipped.']
          ] } },
          '`memo` only protects against renders **by the parent**. If the state of `Row` itself changes, or a context that it reads, it still renders.',
          { think: { q: 'The parent passes `onSelect={id => open(id)}`. Does `memo` help?', a: 'No. The function is a new one at each render. So one prop is always different, and `Row` always renders.' } }
        ]
      },
      {
        title: 'useCallback: keeping a function',
        body: [
          { word: ['useCallback', 'It gives you the same function as last time, as long as the dependencies are the same.'] },
          { word: ['Dependencies', 'The same rule as with `useEffect`: every value from the component that the function uses.'] },
          { lines: { lang: 'jsx', rows: [
            ['const onSelect = useCallback(id => {', 'The function that should stay the same.'],
            ['  setSelected(id);', 'What it does.'],
            ['}, []);', '`setSelected` never changes. So the list is empty.']
          ] } },
          'Now the question that nearly always comes: **does this help alone?** No.',
          { demo: 0 },
          'A normal child renders with its parent anyway. It does not compare its props. So nobody notices that the function is stable. You have only written more code. `useCallback` needs someone who compares: a `memo` component or a dependency list.',
          { think: { q: '`<button onClick={useCallback(…)}>`: does it help?', a: 'No. A normal `<button>` is not a `memo` component. A new function costs practically nothing here.' } }
        ]
      },
      {
        title: 'useMemo: keeping a value',
        body: [
          { word: ['useMemo', 'It calls your function and remembers the result.'] },
          { lines: { lang: 'jsx', rows: [
            ['const visible = useMemo(', 'The remembered result.'],
            ['  () => products.filter(p => p.price < max),', 'The calculation. It runs only when it has to.'],
            ['  [products, max]', 'When one of the two is different.'],
            [');', 'The end.']
          ] } },
          'There are two reasons for it:',
          { ordered: ['The calculation **takes long**. Measure it: `console.time(\'filter\')` before and `console.timeEnd(\'filter\')` after it. Below about one millisecond it is not worth it.', 'The result is an object or a list, and goes to a `memo` component or into a dependency list. Then it must be **stable**.'] },
          'By the way: `useCallback(fn, deps)` is the same as `useMemo(() => fn, deps)`. It is only shorter.',
          { think: { q: 'Is `useMemo(() => a + b, [a, b])` useful?', a: 'No. Comparing the dependencies costs about as much as the addition, and the result is a number, which is stable anyway.' } }
        ]
      },
      {
        title: 'How does useMemo remember?',
        body: [
          'There is no magic behind it. React keeps a small note for each hook of a component: the last result, and the dependencies that belonged to it. At the next render it compares the dependencies one by one.',
          { play: { id: 'own', title: 'Try it: build useMemo yourself', task: 'Call `render` with a new list that has the same content. Is it calculated again?', js: "let note = null;                               // React keeps one per hook\n\nfunction useMemo(calculate, deps) {\n  const same = note && deps.every((d, i) => Object.is(d, note.deps[i]));\n  if (same) return note.value;                  // take the old result\n  note = { value: calculate(), deps };          // calculate, and remember\n  return note.value;\n}\nconst useCallback = (fn, deps) => useMemo(() => fn, deps);\n\nfunction render(list, max) {\n  return useMemo(() => {\n    console.log('  calculating …');\n    return list.filter(n => n <= max);\n  }, [list, max]);\n}\n\nconst list = [3, 9, 5];\nconst a = render(list, 5);\nconst b = render(list, 5);\nconsole.log('same object?', a === b);\nrender(list, 9);" } },
          'From this you can read three things that otherwise look arbitrary:',
          { list: ['It remembers only the **last** result. If you switch between two filters, it calculates each time.', 'It compares with `Object.is`, only one level deep. A new list with the same content counts as different.', 'The function that you pass is created at each render in any case. `useCallback` does not save this. It only **gives back** the old one.'] },
          { think: { q: 'React has one note per hook. How does it know which note belongs to which hook?', a: 'By the order of the calls: first hook, second hook, and so on. That is why hooks must not be called in an `if`. One missing call, and all later ones would get the wrong note.' } }
        ]
      },
      {
        title: 'One gap breaks the chain',
        body: [
          'All parts must fit together. A single new object is enough, and `memo` does nothing:',
          { lines: { lang: 'jsx', rows: [
            ['<Row product={p} onSelect={onSelect} />', 'Both are stable: `Row` is skipped.'],
            ["<Row product={p} onSelect={onSelect} style={{ margin: 0 }} />", 'A new object: `Row` **always** renders.'],
            ['<Row product={{ ...p }} onSelect={onSelect} />', 'A copy: always.'],
            ['<Row product={p} onSelect={onSelect}><b>New</b></Row>', '`children` is a new element: always.']
          ] } },
          { figure: 'gap' },
          'This is the reason why hand-written `memo` often breaks unnoticed. Someone adds a prop, and nobody sees that the protection is gone.',
          { think: { q: 'How do you notice this?', a: 'With the Profiler in React DevTools. It shows that `Row` renders and which prop has changed.' } }
        ]
      },
      {
        title: 'What it costs, and what comes first',
        body: [
          'Remembering is not free. React must store the old values and compare them at every render. If the props are different anyway each time, you pay for the comparison **and** for the render. Then the app gets slower and not faster.',
          'So go in this order:',
          { ordered: ['Measure. Is there a noticeable problem at all?', 'Move the state down, or pass content as `children`.', 'Then use `memo`, with stable props.'] },
          { word: ['React Compiler', 'It reads your code during the build and adds the remembering itself. Then you hardly ever write the three tools by hand.'] },
          'The compiler needs components that keep the rules, for example that do not change props. And it does not make a slow calculation fast. The first time still takes just as long.',
          { think: { q: 'If the compiler does this, why learn it at all?', a: 'Many projects do not use it yet, you read a lot of old code, and in the interview you are asked how it works.' } }
        ]
      }
    ],
    deeper: [
      { title: 'React may forget', body: [
        '`useMemo` is not a promise. React may throw a remembered value away, for example when a component is suspended at its first render. So never put something there that must run exactly once.'
      ] },
      { title: 'A comparison of your own', body: [
        '`memo(Row, (oldProps, newProps) => …)` lets you compare yourself. Be careful: if you forget a prop, the page shows an old value. It is better to pass simple values.'
      ] },
      { title: 'useCallback without memo', body: [
        'It is useful in two cases: the function is in the dependency list of an effect, or a hook of your own returns it. Then the user of the hook decides what happens with it.'
      ] },
      { title: 'When the list has to render', body: [
        'If the user filters a long list, the props really change. `memo` cannot help there. Show fewer rows (virtual list), or use `useDeferredValue`, so that the field stays fast and the list follows a moment later.'
      ] }
    ],
    walk: [
      'All three tools in one component, each with a reason:',
      { code: { label: 'Products.jsx', lang: 'jsx', src: "const ProductList = memo(function ProductList({ products, onSelect }) {\n  return (\n    <ul>\n      {products.map(p => (\n        <li key={p.id}>\n          <button onClick={() => onSelect(p.id)}>{p.name}</button>\n        </li>\n      ))}\n    </ul>\n  );\n});\n\nfunction Products({ products }) {\n  const [max, setMax] = useState(100);\n  const [note, setNote] = useState('');\n  const [selected, setSelected] = useState(null);\n\n  const visible = useMemo(\n    () => products.filter(p => p.price <= max),\n    [products, max]\n  );\n  const onSelect = useCallback(id => setSelected(id), []);\n\n  return (\n    <>\n      <input value={note} onChange={e => setNote(e.target.value)} />\n      <input type=\"number\" value={max} onChange={e => setMax(+e.target.value)} />\n      <ProductList products={visible} onSelect={onSelect} />\n    </>\n  );\n}", notes: [
        '**Typing a note** renders `Products`. `visible` and `onSelect` stay the same, so `ProductList` is skipped.',
        '**Changing `max`** gives a new list, so `ProductList` renders. That is right.',
        '**If you remove one of the three tools**, the list renders at each letter of the note again.',
        '**Simpler:** put the note with its state into a component of its own. Then you need none of the three.'
      ] } }
    ],
    mistakes: [
      { wrong: '`useCallback` for every function.', right: 'It helps only if a `memo` component or a dependency list compares it.' },
      { wrong: '`memo` with an object that is created in the JSX.', right: 'It is new each time. Use `useMemo`, a constant outside, or simple values.' },
      { wrong: 'Leaving out a dependency, so that it stays stable.', right: 'Then the function works with old values.' },
      { wrong: '`useMemo` for a simple addition.', right: 'The comparison costs just as much. Calculate directly.' },
      { wrong: '`memo` stops every render.', right: 'Its own state and a context still cause renders.' }
    ],
    say: [
      'All three are memoisation. memo skips the render of a component when its props are the same. useMemo keeps the result of a calculation, useCallback keeps a function. They compare shallowly, with Object.is.',
      'useCallback alone does nothing. A normal child renders with its parent anyway and does not compare its props. It helps only together with memo or in a dependency list.',
      'Memoisation costs memory and comparisons, so I profile first. Often it is enough to move the state down. With the React Compiler, I hardly write these tools by hand.'
    ],
    follow: [
      ['What is the difference between `useMemo` and `memo`?', '`memo` wraps a component from the outside. `useMemo` is a hook inside a component and remembers one value.'],
      ['When is `useCallback` useful without `memo`?', 'When the function is a dependency of an effect, or when a hook of mine returns it.'],
      ['How do you check whether `memo` works?', 'In the Profiler. A skipped component is shown in grey, with "Did not render".'],
      ['Does the React Compiler make `memo` unnecessary?', 'Mostly. It remembers values and elements by itself. For special cases, for example a dependency of an effect, you can still write it.'],
      ['How many results does `useMemo` remember?', 'Only the last one. For several, I need a `Map` of my own or a library for caching.']
    ],
    quiz: [
      ['Which tool remembers a component?', '`memo`.'],
      ['Which tool remembers the result of a function?', '`useMemo`.'],
      ['Why does `useCallback` not help with a normal child?', 'The child does not compare its props. It renders with the parent anyway.'],
      ['`<Row options={{ big: true }} />`, and `Row` is wrapped in `memo`. Is it skipped?', 'No, the object is new at each render.'],
      ['Does a `memo` component render when its own state changes?', 'Yes.'],
      ['What do you do before you use these tools?', 'Measure, and see whether the state can move down.'],
      ['How does `useMemo` compare the dependencies?', 'One by one with `Object.is`, so only one level deep.']
    ],
    takeaways: [
      '`memo`: component. `useMemo`: value. `useCallback`: function.',
      'They help only where someone compares.',
      'One new object in the props, and `memo` does nothing.',
      'First measure, then move the state, then remember.',
      'The React Compiler does this work for you.'
    ],
    figures: [
      {
        id: 'chain', viewBox: '0 0 360 200', title: 'The three work together',
        desc: 'useMemo gives a stable list, useCallback a stable function. Both go to a memo component, which compares them and skips the render.',
        caption: 'The two hooks make the props stable. Only memo skips the render.',
        svg: `${B(6, 8, 160, 54, 'f-blue', 'useMemo', 'stable list')}${B(194, 8, 160, 54, 'f-blue', 'useCallback', 'stable function')}${A('M86 66 L144 92')}${A('M274 66 L216 92')}${B(90, 96, 180, 42, 'f-yellow', 'memo compares')}${A('M180 142 V156')}${B(90, 160, 180, 36, 'f-green', 'render skipped')}`
      },
      {
        id: 'gap', viewBox: '0 0 360 130', title: 'One gap is enough',
        desc: 'Three props: product the same, onSelect the same, style new. So the component renders.',
        caption: 'Two of three props are the same. That is not enough.',
        svg: `${B(6, 10, 108, 48, 'f-green', 'product', 'same')}${B(126, 10, 108, 48, 'f-green', 'onSelect', 'same')}${B(246, 10, 108, 48, 'f-red', 'style', 'new')}${A('M300 62 V80')}${B(246, 84, 108, 40, 'f-red', 'renders')}`
      }
    ],
    demos: [
      {
        title: 'Which combination helps?',
        intro: 'The parent renders at each letter. It passes a function to its child.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="mm-c"> useCallback</label><label><input type="checkbox" class="mm-m"> memo around the child</label><label>Note <input class="mm-i" size="10"></label></div><div class="demo-stage"><p>Renders of the parent: <b class="mm-p">1</b></p><p>Renders of the child: <b class="mm-k">1</b></p></div><p class="demo-readout mm-r" aria-live="polite">Type a few letters.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let p = 1, k = 1;
          const both = () => $('.mm-c').checked && $('.mm-m').checked;
          function draw() { G.put($('.mm-p'), p); G.put($('.mm-k'), k); }
          $('.mm-i').addEventListener('input', () => {
            p++; if (!both()) k++; draw();
            G.put($('.mm-r'), both() ? 'memo compares, and the function is the same. The child is skipped.' : $('.mm-c').checked ? 'The function is stable, but nobody compares. The child renders.' : $('.mm-m').checked ? 'memo compares, but the function is new each time. The child renders.' : 'Without tools, the child renders with its parent.');
          });
          for (const s of ['.mm-c', '.mm-m']) $(s).addEventListener('change', () => { p = k = 1; $('.mm-i').value = ''; draw(); G.put($('.mm-r'), 'Started again. Type a few letters.'); });
        },
        read: 'Only both together have an effect. That is why it makes no sense to use just one of them "to be safe".'
      }
    ],
    prereqs: [['what-causes-rerender', 'why the child renders at all'], ['props-vs-state', 'props and their owner'], ['react-basics', 'components and hooks']],
    related: ['what-causes-rerender', 'react-context-rerenders', 'react-profiler-slow-device-list', 'react-19-2-activity-compiler', 'inp-5000-filter-optimization'],
    staff: [
      'Memoisation is a hint: the page must stay correct if every `memo`, `useMemo` and `useCallback` is deleted.',
      'Prefer moving state, and where a `memo` boundary is needed, accept simple values and protect the interaction in CI.',
      'A custom comparison that ignores a callback keeps old values alive, so compare every prop or do not write one.',
      'Bring in the React Compiler after the lint rules pass, one area at a time, and compare real interaction times.'
    ],
    sources: [
      ['React Docs: memo', 'https://react.dev/reference/react/memo'],
      ['React Docs: useMemo', 'https://react.dev/reference/react/useMemo'],
      ['React Docs: useCallback', 'https://react.dev/reference/react/useCallback']
    ],
    portal: {
      good: ['`memo` skips a component, `useMemo` keeps a value, `useCallback` keeps a function. A stable function needs someone who compares it.', 'One inline `{}` or `() => {}` breaks `memo`. Measure, then move state or use `children` before memoising.'],
      code: { lang: 'jsx', tags: ['react', 'performance', 'hooks'], src: 'const visible = useMemo(() => products.filter(p => p.price <= max), [products, max]);\nconst onSelect = useCallback(id => setSelected(id), []);\n<ProductList products={visible} onSelect={onSelect} /> // wrapped in memo' }
    }
  });
})();
