(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('what-causes-rerender', {
    schema: 3,
    id: 'what-causes-rerender',
    track: 'react',
    order: 4,
    level: 'Easy',
    title: 'What makes a React component re-render (and what does not)',
    concepts: ['react', 'rendering', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can say for every render why it happened, and avoid unnecessary ones in a simple way.',
    ask: ['What are the exact reasons a React component re-renders?', 'If a parent component re-renders and a child receives **no props at all**, does the child re-render?', 'Does re-rendering mean React touches the real DOM every time?', 'What does **not** trigger a re-render (mutating state, refs, changing local variables)?'],
    plain: 'When does React call my component again? And is it bad if it happens often?',
    start: {
      know: 'You know props, state and refs.',
      need: 'Many people learn "a component renders when its props change". This is **not right**. After step 2 you will know why.'
    },
    words: [
      ['Render', 'React calls your component function and gets a description.'], ['Commit', 'React changes the real page.'], ['Object.is', 'The comparison with which React checks for a new value.'], ['Mutate', 'To change an existing object instead of making a new one.'], ['Context', 'A value that a component gets without props from far above.'], ['memo', 'A wrapper that skips a render when the props are the same.'], ['Profiler', 'The part of React DevTools that shows why something rendered.']
    ],
    big: [
      'A component renders for the first time when it appears. After that, there are only these reasons:',
      { figure: 'reasons' },
      'Changed props are not on this list. Props can only change when the **parent** renders. And then the child renders anyway, changed props or not.'
    ],
    lesson: [
      {
        title: 'Reason 1: its own state',
        body: [
          { word: ['Render', 'It only means: React calls your function. It does not mean that the page changes.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [count, setCount] = useState(0);', 'State of this component.'],
            ['setCount(1);', 'A new value: React renders this component.'],
            ['setCount(1);', 'The same value again: React sees no difference and does nothing.']
          ] } },
          { word: ['Object.is', 'React compares the old and the new value with it. It works nearly like `===`.'] },
          'If you call several setters in one click function, React collects them and renders **once**. This is called batching.',
          { think: { q: 'Three `set` calls in one function. How often does the component render?', a: 'Once. React waits until your function is finished.' } }
        ]
      },
      {
        title: 'Reason 2: the parent renders',
        body: [
          'When a component renders, everything that it creates in its JSX renders too, down to the bottom. React does not check first whether the props have changed.',
          { figure: 'tree' },
          { lines: { lang: 'jsx', rows: [
            ['function Page() {', 'The parent.'],
            ["  const [text, setText] = useState('');", 'Changes at every key press.'],
            ['  return (', 'What it creates:'],
            ['    <>', 'The frame.'],
            ['      <input value={text} onChange={e => setText(e.target.value)} />', 'The field.'],
            ['      <Footer />', 'No props at all, and still it renders at **every key press**.'],
            ['    </>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why does React not check the props first?', a: 'The comparison costs time too, and most components are fast. And a component could read a value that is not in the props. So React plays it safe: rather one render too many than an old page.' } }
        ]
      },
      {
        title: 'Reason 3: a context or a store',
        body: [
          { word: ['Context', 'Every component that reads it with `useContext` renders when its value changes, no matter how deep it is.'] },
          'Libraries such as Redux or Zustand work in a similar way: a component subscribes to a value, and renders when exactly this value changes.',
          'The components **in between** do not have to render. Only the readers do, and what is below them.',
          { think: { q: 'A context has the value `{ user, theme }`. A component needs only `theme`. Does it render when `user` changes?', a: 'Yes. The object is a new one, and the context does not know which part you use. That is why people make two contexts from it.' } }
        ]
      },
      {
        title: 'A render is not a change of the page',
        body: [
          { word: ['Commit', 'Only here does React touch the real page.'] },
          'A render gives a description. React compares it with the last one. If both are equal, the page stays as it is. So the `Footer` from step 2 renders, but its elements are not touched.',
          'That is why many renders are often harmless. A small component takes much less than a millisecond. It becomes a problem when the components calculate much, or when there are thousands of them.',
          { play: { id: 'same', title: 'Try it: same or new?', task: 'With `Object.is` you can see what React sees. Guess the four answers first.', js: "const user = { name: 'Asha' };\n\nconsole.log(Object.is(1, 1));\nconsole.log(Object.is(user, user));\nconsole.log(Object.is(user, { name: 'Asha' }));\n\nuser.name = 'Ravi';\nconst same = user;\nconsole.log(Object.is(user, same));" } },
          { word: ['Profiler', 'It is a tab in React DevTools. You record, and see which components rendered, why, and how long it took.'] },
          { think: { q: 'You see 50 renders in a second in the Profiler. Should you change something?', a: 'First look at the time. If all together take 5 milliseconds, there is nothing to do. If typing gets slow, there is.' } }
        ]
      },
      {
        title: 'What does not cause a render',
        body: [
          { word: ['Mutate', 'React compares only the address of an object. If you change something inside it, the address stays the same.'] },
          { lines: { lang: 'js', rows: [
            ['items.push(newItem); setItems(items);', '**No render.** It is the same list.'],
            ['setItems([...items, newItem]);', 'A new list: React renders.'],
            ['ref.current = 5;', 'No render. A ref is silent.'],
            ['let x = 0; x = 5;', 'No render. React does not know normal variables.'],
            ['window.innerWidth', 'If the window changes, React does not notice. You need a listener that sets state.']
          ] } },
          { think: { q: 'You mutate a list, and the page shows the new item anyway, but only after you type into a field. Why?', a: 'Typing caused a render, and at this render the changed list was read. So the mistake is still there, it was only hidden.' } }
        ]
      },
      {
        title: 'Fewer renders, without tricks',
        body: [
          'Before you use `memo`, try these two things. They make the code simpler at the same time:',
          { ordered: ['**Move the state down.** If only the search field needs `text`, make a component `Search` with this state. Then the page above no longer renders at each key press.', '**Pass the content as `children`.** A component with state wraps other content without creating it.'] },
          { lines: { lang: 'jsx', rows: [
            ['<Panel><LongList /></Panel>', 'When the state in `Panel` changes, `LongList` does **not** render.'],
            ['', 'The element `<LongList />` was created by the parent of `Panel`, and the parent has not rendered. So it is the same object as before, and React skips it.']
          ] } },
          { word: ['memo', 'If this is not enough: `const Row = memo(function Row(props) { … })`. React compares each prop, and skips the render if all are the same.'] },
          '`memo` helps only if the props really stay the same. An object or a function that is created in the JSX is new at every render, and then `memo` does nothing. The React Compiler can do this work for you.',
          { think: { q: '`<Row onClick={() => open(id)} />`, and `Row` is wrapped in `memo`. Is the render skipped?', a: 'No. The arrow function is a new one at each render, so the props are different.' } }
        ]
      },
      {
        title: 'What useMemo and useCallback have to do with it',
        body: [
          'Many people believe that `useMemo` and `useCallback` prevent renders. **By themselves, they do not.** Look at the list of reasons in this guide again: state, the parent, a context. The two hooks are not among them.',
          'What do they do then? They keep a **value** the same from one render to the next. `useMemo` keeps an object or a calculated result, `useCallback` keeps a function. This is only useful if somebody **compares** it. And the one who compares is `memo`.',
          { play: { id: 'chain', title: 'Try it: who compares?', task: 'Only one of the four children is skipped. Why exactly this one?', js: "function parentRender(kept) {\n  return { newFunction: () => {}, keptFunction: kept };\n}\nconst kept = () => {};                       // what useCallback does\nconst first = parentRender(kept);\nconst second = parentRender(kept);\n\nconst skipped = (withMemo, prop) => withMemo && Object.is(first[prop], second[prop]);\nconst show = (name, yes) => console.log(name.padEnd(28), yes ? 'skipped' : 'renders');\n\nshow('normal child, new function', skipped(false, 'newFunction'));\nshow('normal child, useCallback', skipped(false, 'keptFunction'));\nshow('memo child, new function', skipped(true, 'newFunction'));\nshow('memo child, useCallback', skipped(true, 'keptFunction'));" } },
          { table: { title: 'The three belong together', head: ['Tool', 'Its part', 'Alone'], rows: [
            ['`memo`', 'compares the props and skips the child', 'works if all props are texts and numbers'],
            ['`useCallback`', 'keeps a function the same', 'saves no render'],
            ['`useMemo`', 'keeps an object the same, or saves a long calculation', 'saves no render, but perhaps computing time']
          ] } },
          'So the way is: **first** find a slow child with the Profiler, **then** wrap it in `memo`, and **then** keep exactly those props the same that would otherwise be new. One forgotten prop is enough, and everything was for nothing.',
          { think: { q: 'A component has 30 `useCallback`, but no `memo` anywhere. What do you do?', a: 'Take them out, except those that stand in the dependencies of an effect. They cost a little time and a lot of reading, and prevent nothing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How to find the reason', body: [
        'Open the Profiler in React DevTools. Switch on "Record why each component rendered while profiling", record, and click on a component.',
        'It tells you: a hook changed, props changed, the parent rendered, or the context changed.'
      ] },
      { title: 'StrictMode renders twice', body: [
        'In development, `StrictMode` calls each component twice, so that you find mistakes. So a `console.log` appears twice. In the finished app this does not happen.'
      ] },
      { title: 'Setting state during the render', body: [
        '`setCount(count + 1)` directly in the component causes an endless loop: render, set, render, set. React stops with "Too many re-renders". The usual reason is `onClick={save()}` in place of `onClick={save}`.'
      ] },
      { title: 'The same value again', body: [
        'If you set the same value, React normally skips the render. Sometimes it calls the component once more to be sure, and then throws the result away. The children do not render then.'
      ] }
    ],
    walk: [
      'Before: the whole page renders at every key press, with a slow list.',
      { code: { label: 'before', lang: 'jsx', src: "function Page() {\n  const [text, setText] = useState('');\n  return (\n    <main>\n      <input value={text} onChange={e => setText(e.target.value)} />\n      <p>{text.length} letters</p>\n      <LongList />\n    </main>\n  );\n}", notes: ['**`text`** lives in `Page`, so `Page` renders, and with it `LongList`.'] } },
      'After: the state is where it is needed. No `memo` was necessary.',
      { code: { label: 'after', lang: 'jsx', src: "function TextBox() {\n  const [text, setText] = useState('');\n  return (\n    <>\n      <input value={text} onChange={e => setText(e.target.value)} />\n      <p>{text.length} letters</p>\n    </>\n  );\n}\n\nfunction Page() {\n  return (\n    <main>\n      <TextBox />\n      <LongList />\n    </main>\n  );\n}", notes: ['**`TextBox`** renders alone at each key press.', '**`Page` and `LongList`** render once at the beginning.'] } }
    ],
    mistakes: [
      { wrong: 'A component renders because its props have changed.', right: 'It renders because the parent has rendered. Changed props matter only with `memo`.' },
      { wrong: 'Every render changes the DOM.', right: 'React changes only the differences. Often there are none.' },
      { wrong: '`items.push(x); setItems(items)`', right: 'The same list means: no render. Make a new one.' },
      { wrong: '`memo` around every component.', right: 'First move the state down, or use `children`. Use `memo` where you have measured a problem.' },
      { wrong: 'Looking for the reason by guessing.', right: 'The Profiler tells you.' },
      { wrong: '`useCallback` prevents renders.', right: 'It only keeps the function the same. Without a `memo` that compares, the child renders anyway.' }
    ],
    say: [
      'After the first time, a component renders for three reasons: its own state changes, its parent renders, or a context or store that it reads changes. Changed props are not a reason of their own.',
      'So a child without props renders too when the parent does. But a render is not a change of the DOM. React reconciles the result with the last one and commits only the differences.',
      'React compares with Object.is. So it does not notice a mutation of an object or array, a ref or a normal variable. When there are too many renders, I first move the state down or pass children, and only then use memo.'
    ],
    follow: [
      ['Why does the `children` trick work?', 'React skips a part when it gets exactly the same element object as last time. The object was created by the component above, and this has not rendered.'],
      ['Is it bad if a component renders often?', 'Only if the work takes too long and the user notices it. I measure first.'],
      ['What does batching mean?', 'React collects several state changes and renders once. Since React 18 this also works after an `await` and in timers.'],
      ['Does the whole app render when a context changes?', 'No, only the readers and what is below them. But if the provider creates the children itself, they render because their parent did.'],
      ['Do `useMemo` and `useCallback` prevent renders?', 'Not alone. They keep a value the same, so that `memo` can skip a child. `useMemo` can also save a long calculation.']
    ],
    quiz: [
      ['A child has no props, and the parent renders. Does the child render?', 'Yes, unless it is wrapped in `memo` or was passed as `children`.'],
      ['`setName(\'Asha\')`, and the name is already "Asha". What happens?', 'Normally nothing.'],
      ['Does `ref.current = 3` cause a render?', 'No.'],
      ['What is the first way to avoid renders?', 'Move the state into the component that needs it.'],
      ['Why does `memo` not help with `style={{ color: \'red\' }}`?', 'The object is new at each render, so the props are different.'],
      ['Where do you see why a component rendered?', 'In the Profiler of React DevTools.'],
      ['`useCallback` for a function that goes to a normal child. Is the child skipped?', 'No. A normal child renders with its parent, without comparing.']
    ],
    takeaways: [
      'Three reasons: own state, the parent, a context or store.',
      'A child renders with its parent, also without props.',
      'A render is a function call and not a change of the page.',
      'React does not see changes inside an object.',
      'First move the state down or use `children`, then `memo`.'
    ],
    figures: [
      {
        id: 'reasons', viewBox: '0 0 360 180', title: 'Three reasons for a render',
        desc: 'Three boxes on the left: own state changed, parent rendered, context or store changed. Arrows lead to the component.',
        caption: 'After the first render, there are only these three.',
        svg: `${B(6, 8, 176, 46, 'f-blue', 'own state changed')}${B(6, 66, 176, 46, 'f-yellow', 'parent rendered')}${B(6, 124, 176, 46, 'f-purple', 'context or store')}${B(250, 60, 104, 58, 'f-green', 'render')}${A('M186 31 L246 74')}${A('M186 89 H246')}${A('M186 147 L246 104')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 220', title: 'Everything below renders too',
        desc: 'A tree: App at the top, below it Header and Page. Below Page are Field and Footer. The state of Page changes. Page, Field and Footer render. App and Header do not.',
        caption: 'The state of Page changes. The yellow components render, the grey ones do not.',
        svg: `${B(130, 8, 100, 42, 'f-grey', 'App')}${L('M160 52 L92 84')}${L('M200 52 L250 84')}${B(30, 88, 110, 46, 'f-grey', 'Header')}${B(200, 88, 120, 46, 'f-yellow', 'Page', 'state changed')}${A('M236 136 L200 168')}${A('M284 136 L306 168')}${B(130, 172, 100, 42, 'f-yellow', 'Field')}${B(254, 172, 100, 42, 'f-yellow', 'Footer')}`
      }
    ],
    demos: [
      {
        title: 'Who renders?',
        intro: 'App contains Header and Page. Page contains Field and Footer. Choose which state changes, and guess first.',
        markup: `<div class="demo-controls"><label>State changes in <select class="wr-s"><option>App</option><option>Header</option><option>Page</option><option>Field</option></select></label><label><input type="checkbox" class="wr-m"> Footer with memo</label><button type="button" class="wr-g">Change it</button></div><div class="demo-stage"><div class="wr-b"></div></div><p class="demo-readout wr-r" aria-live="polite"></p>`,
        css: '.wr-b span{display:inline-block;margin:4px;padding:6px 12px;border:2px solid var(--line);border-radius:8px}.wr-b .on{border-color:var(--accent);font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const C = { App: ['App', 'Header', 'Page', 'Field', 'Footer'], Header: ['Header'], Page: ['Page', 'Field', 'Footer'], Field: ['Field'] }, n = {};
          C.App.forEach(x => { n[x] = 1; });
          function draw(hit) { $('.wr-b').replaceChildren(...C.App.map(x => { const e = document.createElement('span'); e.textContent = x + ': ' + n[x]; if (hit.includes(x)) e.className = 'on'; return e; })); }
          $('.wr-g').addEventListener('click', () => { const s = $('.wr-s').value; let hit = C[s]; if ($('.wr-m').checked) hit = hit.filter(x => x !== 'Footer'); hit.forEach(x => n[x]++); draw(hit); G.put($('.wr-r'), 'Rendered: ' + hit.join(', ') + '.' + ($('.wr-m').checked && C[s].includes('Footer') ? ' Footer was skipped, because its props are the same.' : '')); });
          draw([]); G.put($('.wr-r'), 'The numbers count the renders. Each component has rendered once.');
        },
        read: 'A render goes only downwards. A child never makes its parent render, unless it calls a function that changes the state there.'
      }
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['props-vs-state', 'who owns a value'], ['usestate-vs-useref', 'why a ref is silent']],
    related: ['memo-usememo-usecallback', 'react-context-rerenders', 'virtual-dom-reconciliation-keys', 'react-profiler-slow-device-list', 'react-19-2-activity-compiler'],
    staff: [
      'Prefer structure to memoisation: moving state down or passing `children` cannot be undone by one inline prop.',
      'The React Compiler skips more work, but the causes of a render stay the same, and it relies on pure components.',
      'Keep a context value stable, and split values that change often from setters that never change.',
      'Measure in a production build on a slowed CPU, and judge by how responsive the page feels, not by the number of renders.'
    ],
    sources: [
      ['React Docs: Render and Commit', 'https://react.dev/learn/render-and-commit'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: memo', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: ['Causes after the first render: own state, a parent\'s render (even with no props), or a context or store it reads.', 'React compares with `Object.is`, so mutation is invisible. Move state down or pass `children` before using `memo`.'],
      code: { lang: 'jsx', tags: ['react', 'rendering', 'performance'], src: '<Panel><LongList /></Panel>       // LongList is skipped: the same children element\nsetItems(list => [...list, item]); // a new array, so React sees the change' }
    }
  });
})();
