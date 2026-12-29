(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('use-imperative-handle-refs', {
    schema: 3,
    id: 'use-imperative-handle-refs',
    track: 'react',
    order: 38,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Refs to components: ref as a prop, forwardRef and useImperativeHandle',
    concepts: ['react', 'refs', 'useImperativeHandle', 'component api'],
    goal: 'After this guide you can give a parent controlled access to a child component, know which version of React needs which code, and say when a ref is the wrong tool.',
    ask: ['How does a parent get the **DOM node** of a child component?', 'What did **`forwardRef`** do, and why is it no longer needed in React 19?', 'What does **`useImperativeHandle`** change?', 'When should you use a **prop** instead of a ref?'],
    plain: 'A form wants to put the cursor into a field that lies inside its own component. Or a page wants to say to a dialog: "open". Normally, a parent only hands down props. How can it call something in a child?',
    start: {
      know: 'You know `useRef`, `useEffect`, props and components.',
      need: 'React wants data to flow down as props, and messages to flow up as callbacks. A ref is the exception for a few **actions** that are not state: focus, scroll, play, select. Keep this list in mind.'
    },
    words: [
      ['Ref', 'An object `{ current: … }` that keeps the same identity in all renders. Changing it causes no render.'], ['DOM node', 'The real element on the page, with methods such as `focus()`.'], ['Declarative', 'You describe the result: `open={true}`. React does the steps.'], ['Imperative', 'You give a command: `dialog.open()`.'], ['forwardRef', 'A function that lets a component receive a `ref` in React 18 and earlier.'], ['useImperativeHandle', 'A hook with which a component decides what its ref contains.'], ['Handle', 'The object with a few methods that the parent gets.'], ['Ref callback', 'A function given as `ref`. React calls it with the node, and calls its cleanup when the node is removed.'],
      ['Focus management', 'Deciding on purpose where the keyboard focus goes after something has happened.']
    ],
    big: [
      { figure: 'levels' },
      { table: { title: 'Prop or ref?', head: ['Wish', 'Tool'], rows: [['Show, hide, change text, disable', 'a prop: it is state'], ['Set the focus, select text, scroll to something', 'a ref: it is an action'], ['Play or pause a video', 'a ref, or a prop with an effect'], ['Read the text of a field on submit', '`FormData`, or controlled state']] } }
    ],
    lesson: [
      {
        title: 'A ref to your own element',
        body: [
        { word: ['Ref', '`useRef(null)` creates it. During the commit, React writes the element into `current`.'] },
        { word: ['DOM node', 'After the commit, `ref.current` is the element. When it is removed, React sets `current` to `null` again.'] },
        { lines: { title: 'Focus inside one component', lang: 'jsx', rows: [
          ['const input = useRef(null);', 'At the first render, `current` is `null`.'],
          ['return <input ref={input} />;', '`ref` is not an attribute of HTML. React uses it itself.'],
          ['onClick={() => input.current.focus()}', 'In an event handler, the commit is long finished, so the node is there.']
        ] } },
        { think: { q: 'Why must you not read `input.current` during the render?', a: 'The render comes before the commit. So at the first render the node does not exist yet, and later it may still be the old one. Read refs in event handlers and in effects, where the DOM is up to date.' } }
        ]
      },
      {
        title: 'When is the ref filled?',
        body: [
          '`useRef(null)` starts with `null`. At which moment does the element appear in it? The answer explains most mistakes with refs.',
          { ordered: ['**Render**: React calls your function. `input.current` is still `null`. The element does not exist yet.', '**Commit**: React creates the element, puts it into the page and writes it into `input.current`.', '**`useLayoutEffect`** runs: the element is there, nothing has been painted yet.', 'The browser paints. **`useEffect`** runs afterwards: the element is there as well.', '**When removing**: React writes `null` back.'] },
          { play: { id: 'moments', title: 'Try it: a tiny React for refs', task: 'Read `ref.current` in the render at the second time. What is in it, and why should you still not rely on it?', js: "const ref = { current: null };\nconst phases = {\n  render() { console.log('render:         ref is', ref.current); },\n  commit() { ref.current = '<input>'; console.log('commit:         React fills the ref'); },\n  layoutEffect() { console.log('layout effect:  ref is', ref.current); },\n  paint() { console.log('                (the browser paints)'); },\n  effect() { console.log('effect:         ref is', ref.current); },\n  unmount() { ref.current = null; console.log('removed:        ref is', ref.current); },\n};\n['render', 'commit', 'layoutEffect', 'paint', 'effect', 'unmount'].forEach(p => phases[p]());" } },
          'So there are exactly two safe places to use a ref: in an **event handler** and in an **effect**. Never during the render.',
          'And if the element is only shown sometimes? With `{open && <input ref={input} />}` the ref is `null` as long as `open` is false. If you call `setOpen(true)` and then immediately `input.current.focus()`, it fails: React has not rendered yet. Set the focus in an effect that depends on `open`, or use `autoFocus` on the element.',
          { think: { q: '`setOpen(true); input.current.focus()` throws "Cannot read properties of null". What are your two ways?', a: 'An effect with `[open]` that sets the focus. Or `flushSync(() => setOpen(true))`, which renders at once, before the next line. The effect is the usual way.' } }
        ]
      },
      {
        title: 'A ref through a component',
        body: [
        'Now the `<input>` lies in a component of its own, `<TextField>`. The parent writes `<TextField ref={input} />`.',
        { word: ['forwardRef', 'Until React 18, `ref` was not a normal prop. A function component did not receive it, and React warned. So the component had to be wrapped.'] },
        { code: { label: 'TextField in both versions', lang: 'jsx', src: '// React 19: ref is a normal prop\nfunction TextField({ label, ref, ...rest }) {\n  const id = useId();\n  return (\n    <p>\n      <label htmlFor={id}>{label}</label>\n      <input id={id} ref={ref} {...rest} />\n    </p>\n  );\n}\n\n// React 18 and earlier\nconst TextFieldOld = forwardRef(function TextField({ label, ...rest }, ref) {\n  const id = useId();\n  return (\n    <p>\n      <label htmlFor={id}>{label}</label>\n      <input id={id} ref={ref} {...rest} />\n    </p>\n  );\n});', notes: ['**React 19:** take `ref` from the props and pass it to the element.', '**`forwardRef`** gives the ref as a second argument. It still works in React 19, but new code does not need it.', '**The name inside `forwardRef`** appears in the DevTools and in warnings.'] } },
        { think: { q: 'Can the parent now do anything with the input?', a: 'Yes, and that is the problem. It has the whole DOM node: it can change the value, the classes, even remove it. React does not know about such changes. For a component of a design system, this is too much freedom.' } }
        ]
      },
      {
        title: 'useImperativeHandle: a small remote control',
        body: [
        { word: ['useImperativeHandle', 'It is called with the ref, a function that creates the object, and a dependency list.'] },
        { word: ['Handle', 'The parent gets exactly the methods that you put into this object, and nothing else.'] },
        { code: { label: 'SearchField.jsx', lang: 'jsx', src: 'function SearchField({ ref }) {\n  const input = useRef(null);\n  const [text, setText] = useState(\'\');\n\n  useImperativeHandle(ref, () => ({\n    focus() { input.current.focus(); },\n    clear() { setText(\'\'); input.current.focus(); }\n  }), []);\n\n  return <input aria-label="Search" ref={input} value={text} onChange={e => setText(e.target.value)} />;\n}\n\nfunction Page() {\n  const search = useRef(null);\n  return (\n    <>\n      <SearchField ref={search} />\n      <button onClick={() => search.current.clear()}>New search</button>\n    </>\n  );\n}', notes: ['**Two refs:** `ref` comes from the parent, `input` is private.', '**`[]`**: the methods use only `input` and `setText`, which never change. If a method reads state or props, they belong in the list.', '**`search.current.value`** is `undefined`, because the handle contains only `focus` and `clear`.'] } },
        { stepper: 'handle' },
        { think: { q: 'When does React write the handle into the ref?', a: 'During the commit, at the time of the layout effects. Children are committed before their parents. So in a `useEffect` or `useLayoutEffect` of the parent, `search.current` is already filled.' } }
        ]
      },
      {
        title: 'Where does the focus go?',
        body: [
          'The most common good reason for a ref is the focus. After some actions, the place where the focus was no longer exists. If you do nothing, it falls back to the `<body>`, and someone using a keyboard has to begin at the top of the page.',
          { word: ['Focus management', 'After every action ask: "Is the element that had the focus still there?" If not, choose a sensible new place.'] },
          { table: { title: 'After what, to where?', head: ['What has happened', 'The focus goes to'], rows: [
            ['a dialog opens', 'the first field, or the heading of the dialog'],
            ['the dialog closes', 'the button that opened it'],
            ['an entry of a list is deleted', 'the next entry. If there is none, the heading of the list'],
            ['a form has errors', 'the first wrong field'],
            ['a new page in a single page app', 'the `<h1>` of the page']
          ] } },
          { lines: { title: 'Give a heading the focus', lang: 'jsx', rows: [
            ['<h1 ref={heading} tabIndex={-1}>Results</h1>', '`-1`: can get the focus from code, but not with the Tab key. Without it, `focus()` does nothing on a heading.'],
            ['useEffect(() => { heading.current.focus(); }, [page]);', 'After each change of the page.']
          ] } },
          { play: { id: 'next', title: 'Try it: who comes after deleting?', task: 'Delete the last remaining entry. What does the function return?', js: "function focusAfterDelete(ids, deleted) {\n  const at = ids.indexOf(deleted);\n  const rest = ids.filter(id => id !== deleted);\n  return rest[at] ?? rest[at - 1] ?? 'heading';          // the next one, otherwise the one before, otherwise the heading\n}\nconsole.log(focusAfterDelete(['a', 'b', 'c'], 'b'));\nconsole.log(focusAfterDelete(['a', 'b', 'c'], 'c'));\nconsole.log(focusAfterDelete(['a'], 'a'));" } },
          'A real `<dialog>` opened with `showModal()` does the first two lines by itself. This is one more reason to use it.',
          'Do not move the focus when nothing has happened. Someone is reading, and suddenly the page jumps to a field: that is worse than doing nothing.',
          { think: { q: 'Why not simply `outline: none` on the heading, so that nobody sees the frame?', a: 'For a heading with `tabIndex={-1}` this is acceptable, because it cannot be reached with Tab. For buttons and fields never remove the frame without a replacement.' } }
        ]
      },
      {
        title: 'The same in plain JavaScript',
        body: [
        { word: ['Imperative', 'A handle is nothing special to React. It is an object with functions that close over private variables.'] },
        { play: { id: 'handle', title: 'Try it: private and public', task: 'Try to read `field.text` from outside. Then add a method `length()` to the handle.', js: 'function createField() {\n  let text = \'phone\';                    // private, like state\n  const node = { focus: () => console.log(\'cursor in the field\') };\n  return {                               // the handle\n    focus() { node.focus(); },\n    clear() { text = \'\'; node.focus(); },\n    show() { console.log(\'text is "\' + text + \'"\'); }\n  };\n}\nconst field = createField();\nfield.show();\nfield.clear();\nfield.show();\nconsole.log(field.text, Object.keys(field));' } },
        { think: { q: 'What is the advantage over giving out the DOM node?', a: 'You can rebuild the inside at any time. If the field later becomes a text area or a library component, `focus` and `clear` still work, and no parent has to change. The handle is a contract, the DOM node is an implementation detail.' } }
        ]
      },
      {
        title: 'Prefer props',
        body: [
        { word: ['Declarative', '`<Dialog open={open} />` says what should be true. It works at the first render, after a reload and in a test, without anybody giving a command.'] },
        { play: { id: 'declare', title: 'Try it: commands get lost', task: 'The page is rebuilt from the state. Why is the dialog closed afterwards in the first version?', js: '// imperative: the truth lies in the dialog\nlet dialog = { isOpen: false, open() { this.isOpen = true; } };\ndialog.open();\ndialog = { isOpen: false, open() { this.isOpen = true; } };   // created again\nconsole.log(\'command:\', dialog.isOpen);\n\n// declarative: the truth lies in the state\nconst state = { open: true };\nconst render = s => ({ isOpen: s.open });\nlet view = render(state);\nview = render(state);                                          // created again\nconsole.log(\'state:\', view.isOpen);' } },
        { think: { q: 'A colleague gives the dialog the methods `open()` and `close()`. What do you suggest?', a: 'A prop `open` and a callback `onClose`. Whether a dialog is open is state: other parts of the page may need it, and it should survive a render. A handle is right for things such as `focusFirstField()`, which leave no state behind.' } }
        ]
      },
      {
        title: 'Ref callbacks',
        body: [
        { word: ['Ref callback', 'Instead of an object you can pass a function: `ref={node => { … }}`. It is useful for a list, where the number of elements changes.'] },
        { code: { label: 'One ref for a whole list', lang: 'jsx', src: 'function Rows({ rows, activeId }) {\n  const nodes = useRef(new Map());\n\n  useEffect(() => {\n    nodes.current.get(activeId)?.scrollIntoView({ block: \'nearest\' });\n  }, [activeId]);\n\n  return (\n    <ul>\n      {rows.map(row => (\n        <li key={row.id} ref={node => {\n          nodes.current.set(row.id, node);\n          return () => { nodes.current.delete(row.id); };\n        }}>{row.name}</li>\n      ))}\n    </ul>\n  );\n}', notes: ['**A hook cannot stand in a loop**, so there is one `Map` for all nodes.', '**The returned function** is the cleanup, new in React 19. Before that, React called the callback again with `null`.', '**Do not return anything else** from the callback: `ref={node => (x = node)}` returns the node, and TypeScript rejects it.'] } },
        { think: { q: 'The callback is a new function in each render. What does this cause?', a: 'React runs the cleanup of the old one and calls the new one after every render. For a `Map` this costs almost nothing. If the callback starts something expensive, such as an observer, wrap it in `useCallback`, or let the React Compiler do it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Two refs for one node', body: [
        'A component may need the node itself and also has to pass it to the parent. A ref callback can fill both: set the own ref, then call the parent ref if it is a function, or set its `current`. Libraries call this helper `mergeRefs`.'
      ] },
      { title: 'Class components', body: [
        'A ref to a class component gives its **instance**, with all its methods and its state. This was the first form of a remote control. Function components have no instance, which is why `forwardRef` and `useImperativeHandle` were needed.'
      ] },
      { title: 'Typing it', body: [
        'In TypeScript, define a type for the handle: `type SearchHandle = { focus(): void; clear(): void }`. The prop is `ref?: React.Ref<SearchHandle>`, and the parent writes `useRef<SearchHandle>(null)`. So the compiler knows both sides of the contract.'
      ] },
      { title: 'autofocus and accessibility', body: [
        'Moving the focus surprises people who use a screen reader or a magnifier. Do it only after an action of the person: a dialog opens, a form shows an error, a row is deleted. Do not move it simply because a page has loaded.'
      ] }
    ],
    walk: [
      'A form that jumps to the first wrong field. The typical good reason for a handle:',
      { code: { label: 'SignUp.jsx', lang: 'jsx', src: 'function Field({ label, error, ref, ...rest }) {\n  const id = useId();\n  const input = useRef(null);\n  useImperativeHandle(ref, () => ({ focus: () => input.current.focus() }), []);\n  return (\n    <p>\n      <label htmlFor={id}>{label}</label>\n      <input id={id} ref={input} aria-invalid={error ? true : undefined} aria-describedby={error ? id + \'-e\' : undefined} {...rest} />\n      {error && <span id={id + \'-e\'}>{error}</span>}\n    </p>\n  );\n}\n\nfunction SignUp({ onDone }) {\n  const name = useRef(null);\n  const email = useRef(null);\n  const [errors, setErrors] = useState({});\n\n  function submit(event) {\n    event.preventDefault();\n    const data = Object.fromEntries(new FormData(event.currentTarget));\n    const next = {};\n    if (!data.name.trim()) next.name = \'Enter your name.\';\n    if (!data.email.includes(\'@\')) next.email = \'Enter an address with an @.\';\n    setErrors(next);\n    if (next.name) name.current.focus();\n    else if (next.email) email.current.focus();\n    else onDone(data);\n  }\n\n  return (\n    <form onSubmit={submit} noValidate>\n      <Field ref={name} label="Name" name="name" error={errors.name} />\n      <Field ref={email} label="Email" name="email" error={errors.email} />\n      <button>Sign up</button>\n    </form>\n  );\n}', notes: ['**The error texts are state** and go down as props.', '**The focus is an action**, so it goes through the handle.', '**The order of the checks** decides which field gets the focus: the first wrong one.', '**`noValidate`** switches off the messages of the browser, because the form shows its own.'] } }
    ],
    mistakes: [
      { wrong: 'Giving the whole DOM node to every parent.', right: 'A handle with two or three methods, if the component belongs to a library.' },
      { wrong: 'A handle with `setValue` and `getValue`.', right: 'That is state. Use `value` and `onChange`.' },
      { wrong: 'Reading `ref.current` while rendering.', right: 'Read it in an event handler or an effect.' },
      { wrong: 'Forgetting state in the dependency list of `useImperativeHandle`.', right: 'Otherwise a method sees old values, like any closure.' },
      { wrong: '`setOpen(true)` and `input.current.focus()` directly after it.', right: 'The element does not exist yet. Set the focus in an effect that depends on `open`.' }
    ],
    say: [
      'Data flows down through props. I use a ref only for imperative actions that are not state, like focus, scroll or media playback.',
      'In React 19, ref is a regular prop, so a function component can just pass it to its input. In React 18 the component had to be wrapped in forwardRef.',
      'With useImperativeHandle I expose a small handle, for example focus and clear, instead of the DOM node. So the implementation stays private and can change.',
      'If a parent wants to call open or setValue, I take that as a sign that this value should be a prop.'
    ],
    follow: [
      ['Does changing a ref cause a render?', 'No. React does not watch it. If something on the page depends on the value, it must be state.'],
      ['How do you test a component with a handle?', 'Through its effect: render a small parent with a button, click it, and check that the field has the focus. I do not test the handle object itself.'],
      ['What happens if the component is not on the page?', '`ref.current` is `null`. So with conditional rendering I write `ref.current?.focus()`. If the element appears only after a state change, the focus belongs in an effect after this change.'],
      ['How do you set the focus on an element that a click has just added?', 'The node does not exist in the click handler yet. I set the state and let the new component focus itself in an effect or a ref callback. `flushSync` is the second choice.'],
      ['When is `ref.current` filled?', 'In the commit phase: after the render, before the effects. When the element is removed, React sets it back to `null`.'],
      ['Where does the focus go after deleting an entry?', 'To the next one, otherwise to the one before, otherwise to the heading of the list. Otherwise it falls to the top of the page.']
    ],
    quiz: [
      ['Which version of React made `ref` a normal prop?', 'React 19.'],
      ['What does the parent see with `useImperativeHandle`?', 'Only the object that the component returns there.'],
      ['Is "open or closed" a case for a ref?', 'No. It is state, so a prop.'],
      ['When is `ref.current` filled?', 'During the commit, before the effects of the parent run.'],
      ['What can a ref callback return in React 19?', 'A cleanup function.'],
      ['Why does `focus()` do nothing on a normal heading?', 'A heading cannot get the focus. With `tabIndex={-1}` it can, but only from code.']
    ],
    takeaways: [
      'Props for state, refs for actions.',
      'React 19: `ref` is a prop. Before: `forwardRef`.',
      '`useImperativeHandle` gives out a small handle, not the node.',
      'Read refs in handlers and effects.',
      'For lists: one `Map` and a ref callback.'
    ],
    figures: [
      { id: 'levels', viewBox: '0 0 360 190', title: 'What the parent can reach', desc: 'Without ref: nothing. With ref to the node: everything. With a handle: focus and clear.', caption: 'The handle is the middle way: enough for the parent, and the inside stays private.',
        svg: `${[['props only', 'no access to the inside', 'f-grey'], ['ref to the node', 'all: value, style, remove()', 'f-red'], ['handle', 'only focus() and clear()', 'f-green']].map(([a, b, c], i) => B(4, 8 + i * 60, 110, 48, 'f-blue', a) + A(`M116 ${32 + i * 60} H136`) + B(140, 8 + i * 60, 216, 48, c, b)).join('')}` }
    ],
    steppers: [
      { id: 'handle', viewBox: '0 0 360 130', title: 'From the button to the input', desc: 'Render, commit writes the handle, click calls clear, the child changes its state and focuses.',
        svg: frames([['null', '', 'The first render. The ref of the page is still empty.'], ['handle', '', 'The commit: useImperativeHandle writes the object with focus and clear into the ref.'], ['handle', 'clear()', 'A click calls search.current.clear(). The page does not know what happens inside.'], ['handle', 'text = ""', 'The child changes its own state and sets the focus on its own input.']].map(([r, c, t]) => [t, `${B(4, 34, 140, 54, 'f-blue', 'Page', 'ref: ' + r)}${A('M146 61 H206')}${T(176, 50, c, 'd-dim d-small d-mid')}${B(210, 34, 146, 54, c === 'text = ""' ? 'f-yellow' : 'f-green', 'SearchField', 'state and input')}`])) }
    ],
    demos: [],
    prereqs: [['usestate-vs-useref', 'what a ref is'], ['useeffect-deps-cleanup', 'effects and cleanup'], ['controlled-vs-uncontrolled', 'who holds the value']],
    related: ['usestate-vs-useref', 'uselayouteffect-tooltip-flicker', 'tabs-compound-components', 'accessible-modal-component', 'component-api-design'],
    staff: ['A handle is a public API: document it, and keep it small.', 'Look for handles in reviews. Most of them hide state that belongs in a prop.', 'Migration: `forwardRef` can stay, a codemod removes it later.'],
    sources: [
      ['React: useImperativeHandle', 'https://react.dev/reference/react/useImperativeHandle'],
      ['React: Manipulating the DOM with refs', 'https://react.dev/learn/manipulating-the-dom-with-refs'],
      ['React 19: ref as a prop, and cleanup functions for refs', 'https://react.dev/blog/2024/12/05/react-19'],
      ['React: forwardRef', 'https://react.dev/reference/react/forwardRef']
    ],
    portal: { good: ['Props for state, refs for actions (focus, scroll, play). In React 19 `ref` is a normal prop; earlier versions need `forwardRef`.', '`useImperativeHandle(ref, create, deps)` exposes a small handle instead of the DOM node, so the implementation stays private.'], code: { lang: 'jsx', tags: ['react', 'refs'], src: 'function SearchField({ ref }) {\n  const input = useRef(null);\n  const [text, setText] = useState(\'\');\n  useImperativeHandle(ref, () => ({\n    focus: () => input.current.focus(),\n    clear: () => { setText(\'\'); input.current.focus(); }\n  }), []);\n  return <input aria-label="Search" ref={input} value={text} onChange={e => setText(e.target.value)} />;\n}' } }
  });
})();
