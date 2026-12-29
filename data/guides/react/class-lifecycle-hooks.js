(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('class-lifecycle-hooks', {
    schema: 3,
    id: 'class-lifecycle-hooks',
    track: 'react',
    order: 40,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Class components: lifecycle methods and their hooks',
    concepts: ['react', 'class components', 'lifecycle', 'hooks'],
    goal: 'After this guide you can read an older class component, say in which order its methods run, and translate it into a function with hooks.',
    ask: ['In which order do the **lifecycle methods** run?', 'Which **hook** replaces which method?', 'What is really different, and not only written differently?', 'Which two things can **only** a class do?'],
    plain: 'In an older project you open a file and find `class Cart extends React.Component` with `componentDidMount`. How do I read this, and how do I change it without breaking anything?',
    start: {
      know: 'You know function components, `useState`, `useEffect`, and classes in JavaScript.',
      need: 'New code uses functions. But many companies have hundreds of class components, and interviewers ask about them. You need to read them well, and write one rarely.'
    },
    words: [
      ['Class component', 'A component written as a class with a method `render`. Props and state lie on `this`.'], ['Lifecycle', 'The three stages of a component: it appears, it changes, it is removed.'], ['Mounting', 'React creates the component and puts its elements on the page.'], ['Updating', 'The component renders again because its props or its state have changed.'], ['Unmounting', 'React removes the component.'], ['componentDidMount', 'Runs once, after the first commit.'], ['componentDidUpdate', 'Runs after every later commit, and gets the old props and the old state.'], ['componentWillUnmount', 'Runs directly before the component is removed. The place for cleaning up.'], ['Pure component', 'A class that extends `React.PureComponent`: it renders only if props or state have changed on the first level.'],
      ['Render phase', 'React calls the components and calculates what should be there. This may happen several times.'],
      ['Commit phase', 'React changes the page. This happens once.']
    ],
    big: [
      { stepper: 'life' },
      { table: { title: 'The translation', head: ['Class', 'Function'], rows: [['`this.state = { n: 0 }`', '`const [n, setN] = useState(0)`'], ['`componentDidMount`', '`useEffect(…, [])`'], ['`componentDidUpdate` with a comparison', '`useEffect(…, [value])`'], ['`componentWillUnmount`', 'the cleanup of the effect'], ['`shouldComponentUpdate`, `PureComponent`', '`memo(Component)`'], ['`this.timer = …`', '`useRef`'], ['`getDerivedStateFromProps`', 'calculate while rendering, or a `key`'], ['`componentDidCatch`, `getDerivedStateFromError`', 'no hook exists']] } }
    ],
    lesson: [
      {
        title: 'Read a class component',
        body: [
        { word: ['Class component', 'React creates **one object** of the class and keeps it as long as the component is on the page. At each update it calls `render` of the same object.'] },
        { code: { label: 'Counter.jsx', lang: 'jsx', src: 'class Counter extends React.Component {\n  state = { count: 0 };\n\n  add = () => {\n    this.setState(previous => ({ count: previous.count + this.props.step }));\n  };\n\n  render() {\n    return <button onClick={this.add}>{this.state.count}</button>;\n  }\n}', notes: ['**`state = …`** is a class field. Older code sets `this.state` in the constructor.', '**`add` is an arrow function**, so it keeps its `this` when React calls it. Older code writes `this.add = this.add.bind(this)` in the constructor.', '**`this.setState`** with a function gets the newest state, like the updater function of `useState`.'] } },
        { think: { q: 'What is the difference between `setState` and the setter of `useState`?', a: '`setState` **merges**: `setState({ a: 1 })` keeps all other fields of the state. The setter of `useState` **replaces** the value. So with an object you write `setForm({ ...form, a: 1 })`. This is the most frequent mistake in a translation.' } }
        ]
      },
      {
        title: 'Mounting',
        body: [
        { word: ['Lifecycle', 'React calls certain methods at fixed moments. You only fill them in.'] },
        { word: ['Mounting', 'The order is: constructor, `render`, DOM changes, `componentDidMount`.'] },
        { word: ['componentDidMount', 'The elements are on the page. Here one loads data, starts timers and registers listeners.'] },
        { play: { id: 'mount', title: 'Try it: a tiny React', task: 'Call `update({ id: 2 })` twice. Which method runs each time?', js: 'class Room {\n  constructor(props) { this.props = props; console.log(\'constructor\'); }\n  render() { console.log(\'render\', this.props.id); }\n  componentDidMount() { console.log(\'did mount\'); }\n  componentDidUpdate(previous) { console.log(\'did update, before:\', previous.id); }\n  componentWillUnmount() { console.log(\'will unmount\'); }\n}\nfunction mount(Component, props) {\n  const instance = new Component(props);\n  instance.render();\n  instance.componentDidMount();\n  return {\n    update(next) {\n      const previous = instance.props;\n      instance.props = next;\n      instance.render();\n      instance.componentDidUpdate(previous);\n    },\n    remove() { instance.componentWillUnmount(); }\n  };\n}\nconst room = mount(Room, { id: 1 });\nroom.update({ id: 2 });\nroom.remove();' } },
        { think: { q: 'Is `useEffect(…, [])` exactly the same as `componentDidMount`?', a: 'Almost. `componentDidMount` runs before the browser paints, like `useLayoutEffect`. `useEffect` usually runs after painting. For loading data this makes no difference. For measuring and moving an element, use `useLayoutEffect`, or the user sees a jump.' } }
        ]
      },
      {
        title: 'Why are some methods safe and others not?',
        body: [
          'In the picture at the top, `constructor` and `render` come first, `componentDidMount` last. There is a border in between, and it explains many rules:',
          { word: ['Render phase', '`constructor`, `getDerivedStateFromProps`, `shouldComponentUpdate`, `render`. React only **calculates** here. It may stop, throw the result away and begin again.'] },
          { word: ['Commit phase', '`getSnapshotBeforeUpdate`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`. React has changed the page. Each of them runs exactly once per change.'] },
          { play: { id: 'phases', title: 'Try it: what if React starts again?', task: 'Move `subscribe()` into `didMount`. How many subscriptions remain?', js: "let subscriptions = 0;\nconst subscribe = () => { subscriptions++; };\nconst component = {\n  render() { subscribe(); return '<p>Hello</p>'; },        // WRONG: a side effect while rendering\n  didMount() { },\n};\ncomponent.render();                                        // begun …\nconsole.log('something more urgent came in, the result is thrown away');\ncomponent.render();                                        // … and once more from the beginning\ncomponent.didMount();\nconsole.log('subscriptions:', subscriptions, '(only one can ever be removed again)');" } },
          'So the rule is: in the render phase calculate, in the commit phase act. Requests, timers, listeners and everything that touches the page belong in the second group.',
          'The old methods `componentWillMount`, `componentWillReceiveProps` and `componentWillUpdate` ran in the render phase, and people loaded data in them. This is why React renamed them with `UNSAFE_` in front.',
          'With hooks this is the same border. The body of the function is the render phase. What stands in `useEffect` runs after the commit. StrictMode renders twice in development so that you notice violations early.',
          { think: { q: '`this.state.count++` in `render`: what goes wrong?', a: 'It changes state while calculating. If React renders twice, it counts twice, and with `setState` it would even run in circles.' } }
        ]
      },
      {
        title: 'Updating',
        body: [
        { word: ['Updating', 'It is caused by new props, by `setState`, or by a parent that renders.'] },
        { word: ['componentDidUpdate', 'It runs after **every** update. So you must compare yourself what has changed. Without a comparison, a `setState` in it leads to an endless loop.'] },
        { lines: { title: 'Load again if the id changes', lang: 'jsx', rows: [
          ['componentDidUpdate(previous) {', 'React hands over the old props.'],
          ['  if (previous.id !== this.props.id) {', 'Only if this one value has changed.'],
          ['    this.load(this.props.id);', 'Do the same as in `componentDidMount`.']
        ] } },
        { figure: 'split' },
        { think: { q: 'Which design problem do you see in the picture?', a: 'One topic, such as the subscription, is spread over three methods. And one method contains several topics that have nothing to do with each other. With hooks, each topic has one effect with its own cleanup. This is the main reason why hooks were made.' } }
        ]
      },
      {
        title: 'setState in detail',
        body: [
          'In old code you will often see lines such as `this.setState({ a: 1 })`. Three properties of it are asked about again and again:',
          { ordered: ['**It merges.** Only the named fields are replaced, the others stay. The setter of `useState` replaces everything.', '**It is collected.** Several calls in one event lead to one render. Since React 18 this also applies in timers and after `await`.', '**It does not act at once.** In the next line, `this.state` still has the old value.'] },
          { play: { id: 'setstate', title: 'Try it: collected and merged', task: 'Replace the first two calls by the form with a function. What does `count` become?', js: "class Mini {\n  state = { count: 0, name: 'Asha' }; queue = [];\n  setState(change) { this.queue.push(change); }\n  flush() {                                              // React does this at the end of the event\n    for (const change of this.queue) {\n      const part = typeof change === 'function' ? change(this.state) : change;\n      this.state = { ...this.state, ...part };           // merge\n    }\n    this.queue = [];\n    console.log('render once with', this.state);\n  }\n}\nconst c = new Mini();\nc.setState({ count: c.state.count + 1 });\nc.setState({ count: c.state.count + 1 });                // sees the same old 0!\nconsole.log('directly afterwards:', c.state.count);\nc.flush();\nc.setState(s => ({ count: s.count + 1 }));\nc.setState(s => ({ count: s.count + 1 }));\nc.flush();" } },
          'The first two calls together only make 1, because both have read the old 0. With a function, each one gets the result of the one before. That is the same rule as with `setCount(c => c + 1)`.',
          'There is a second argument that hooks do not have: `this.setState(change, callback)`. The callback runs after the page has been changed. With hooks you write an effect for it.',
          'A trap when translating: a state object with five fields does not become **one** `useState` with an object. The setter would delete the other four at each change. Make five separate states, or a reducer if they belong together.',
          { think: { q: 'After translating, a form loses all fields as soon as someone types in one. What happened?', a: '`setForm({ name })` replaces the whole object. In the class it was merged. Write `setForm(old => ({ ...old, name }))`.' } }
        ]
      },
      {
        title: 'Unmounting',
        body: [
        { word: ['Unmounting', 'Every timer, listener and subscription from `componentDidMount` must be stopped here.'] },
        { word: ['componentWillUnmount', 'The DOM still exists at this moment. After it, `setState` has no effect any more.'] },
        { code: { label: 'Room.jsx, as a class', lang: 'jsx', src: 'class Room extends React.Component {\n  componentDidMount() { this.open(this.props.id); }\n  componentDidUpdate(previous) {\n    if (previous.id !== this.props.id) {\n      this.connection.close();\n      this.open(this.props.id);\n    }\n  }\n  componentWillUnmount() { this.connection.close(); }\n  open(id) { this.connection = connect(id); }\n  render() { return <h2>Room {this.props.id}</h2>; }\n}', notes: ['**`this.connection`** is not state, because nothing on the page depends on it. With hooks it would be a variable inside the effect.', '**The pair `close` and `open`** is easily forgotten in `componentDidUpdate`. Then the old connection stays open.'] } },
        { code: { label: 'Room.jsx, as a function', lang: 'jsx', src: 'function Room({ id }) {\n  useEffect(() => {\n    const connection = connect(id);\n    return () => connection.close();\n  }, [id]);\n  return <h2>Room {id}</h2>;\n}', notes: ['**One effect replaces three methods.** The cleanup runs before the next effect and at the end.', '**`[id]`** replaces the comparison by hand.'] } },
        { think: { q: 'Do not ask "which method does this effect replace?". What is the better question?', a: '"With what does this effect keep the component in step?" Here: with the connection of the current room. Whether it is the first render or the tenth does not matter. Anyone who thinks in methods often forgets the update case.' } }
        ]
      },
      {
        title: 'this and the snapshot',
        body: [
        'There is one real difference in behaviour. A class reads `this.props` at the moment when the code **runs**. A function sees the props of its render.',
        { play: { id: 'snap', title: 'Try it: a message after three seconds', wait: 500, task: 'The person changes to Ravi before the message is sent. To whom does it go in each version?', js: '// like a class: one object, whose props are replaced\nconst instance = {\n  props: { to: \'Asha\' },\n  send() { setTimeout(() => console.log(\'class: sent to\', this.props.to), 50); }\n};\ninstance.send();\ninstance.props = { to: \'Ravi\' };\n\n// like a function: each render has its own variables\nconst render = ({ to }) => ({ send() { setTimeout(() => console.log(\'function: sent to\', to), 50); } });\nconst first = render({ to: \'Asha\' });\nfirst.send();\nrender({ to: \'Ravi\' });' } },
        { think: { q: 'Which behaviour is right here?', a: 'That of the function. The person clicked "send" while Asha was open. In a class you have to save the value first: `const { to } = this.props;`. If you really want the newest value in a function, use a ref.' } }
        ]
      },
      {
        title: 'What only a class can do',
        body: [
        'An error boundary catches errors that are thrown while its children render. There is still no hook for it.',
        { code: { label: 'ErrorBoundary.jsx', lang: 'jsx', src: 'class ErrorBoundary extends React.Component {\n  state = { error: null };\n  static getDerivedStateFromError(error) { return { error }; }\n  componentDidCatch(error, info) { report(error, info.componentStack); }\n  render() {\n    if (this.state.error) return <p role="alert">Something went wrong.</p>;\n    return this.props.children;\n  }\n}', notes: ['**`getDerivedStateFromError`** returns the new state. It runs while rendering, so it must do nothing else.', '**`componentDidCatch`** runs in the commit. Here the error is reported.', '**It does not catch** errors in event handlers, in timers and in its own render.'] } },
        { word: ['Pure component', '`PureComponent` compares old and new props and state with `Object.is`, one level deep. For functions, `memo` does the same with the props.'] },
        'The second one is `getSnapshotBeforeUpdate`. It reads something from the DOM directly **before** the change, for example the scroll position of a chat. In functions you help yourself with a ref and `useLayoutEffect`.',
        { think: { q: 'Do you have to write this class yourself?', a: 'Once per project, or never: the library `react-error-boundary` contains it and adds a way to try again. But you should know what it does inside, because this question comes often.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Methods with UNSAFE_', body: [
        '`componentWillMount`, `componentWillReceiveProps` and `componentWillUpdate` run during the render phase. React may start a render and throw it away, so they can run several times. That is why they are called `UNSAFE_…` today. Move their code to `componentDidMount` or `componentDidUpdate`, or calculate it in `render`.'
      ] },
      { title: 'State that is derived from props', body: [
        '`static getDerivedStateFromProps(props, state)` runs before each render and copies props into the state. It is almost always a sign of a problem: two places hold the same value. Calculate it while rendering, or let the parent hold it. To reset the state for another person, give the component a new `key`.'
      ] },
      { title: 'Migrating a large project', body: [
        'Classes and functions work together, so nothing has to be changed at once. Change a class when you have to work on it anyway. First write a test for its behaviour, then translate. Begin with the leaves of the tree. Error boundaries stay classes.'
      ] },
      { title: 'forceUpdate and this.state', body: [
        '`this.forceUpdate()` renders although nothing has changed. It is needed only if data lie outside of React, and `useSyncExternalStore` is the clean way for that today. Writing `this.state.count = 5` directly changes the object, but React does not know about it and does not render.'
      ] }
    ],
    walk: [
      'A complete translation. First the class:',
      { code: { label: 'Clock as a class', lang: 'jsx', src: 'class Clock extends React.PureComponent {\n  state = { now: new Date(), running: true };\n  componentDidMount() { this.start(); }\n  componentDidUpdate(previousProps, previousState) {\n    if (previousState.running !== this.state.running) this.state.running ? this.start() : this.stop();\n  }\n  componentWillUnmount() { this.stop(); }\n  start() { this.timer = setInterval(() => this.setState({ now: new Date() }), 1000); }\n  stop() { clearInterval(this.timer); }\n  render() {\n    return (\n      <p>\n        {this.state.now.toLocaleTimeString()}\n        <button onClick={() => this.setState({ running: !this.state.running })}>\n          {this.state.running ? \'Pause\' : \'Go on\'}\n        </button>\n      </p>\n    );\n  }\n}', notes: ['**`setState({ now })`** keeps `running`, because it merges.', '**`start` and `stop`** are called from three places.'] } },
      { code: { label: 'Clock as a function', lang: 'jsx', src: 'const Clock = memo(function Clock() {\n  const [now, setNow] = useState(() => new Date());\n  const [running, setRunning] = useState(true);\n\n  useEffect(() => {\n    if (!running) return;\n    const timer = setInterval(() => setNow(new Date()), 1000);\n    return () => clearInterval(timer);\n  }, [running]);\n\n  return (\n    <p>\n      {now.toLocaleTimeString()}\n      <button onClick={() => setRunning(!running)}>{running ? \'Pause\' : \'Go on\'}</button>\n    </p>\n  );\n});', notes: ['**Two states** instead of one object, because they change separately.', '**One effect** contains start and stop. It runs again when `running` changes.', '**`useState(() => new Date())`**: the function runs only at the first render.', '**`memo`** replaces `PureComponent`.'] } }
    ],
    mistakes: [
      { wrong: 'Translating `setState({ a })` into `setForm({ a })`.', right: 'The setter replaces everything: `setForm({ ...form, a })`.' },
      { wrong: 'Only `componentDidMount` without `componentDidUpdate`.', right: 'If the data depend on a prop, both are needed. With hooks the dependency list does it.' },
      { wrong: 'A method without a bound `this` as a handler.', right: 'An arrow function as a class field, or `bind` in the constructor.' },
      { wrong: '`setState` in `componentDidUpdate` without a condition.', right: 'Compare with the old props or state first, or it never ends.' },
      { wrong: 'Starting a request or a subscription in `render` or in the constructor.', right: 'React may run these several times and throw the result away. Use `componentDidMount`.' },
      { wrong: 'Translating `this.setState({ name })` into `setForm({ name })`.', right: 'The setter of a hook replaces everything. Keep the rest: `setForm(old => ({ ...old, name }))`.' }
    ],
    say: [
      'A class component has three stages. On mounting, the constructor, render and componentDidMount run. On an update, render and componentDidUpdate, which gets the previous props and state. Before removal, componentWillUnmount.',
      'With hooks, one effect with a dependency list and a cleanup covers all three. I do not translate method by method, I ask what the effect synchronises with.',
      'Two differences matter in a migration. SetState merges, while the useState setter replaces. And a class reads this.props at call time, while a function closes over the props of its render.',
      'Classes are still needed for error boundaries.'
    ],
    follow: [
      ['Why did React introduce hooks?', 'To reuse logic with state without wrappers, to keep one topic in one place instead of three methods, and because `this` is a frequent source of mistakes. Functions are also easier for tools such as the React Compiler.'],
      ['Are class components deprecated?', 'No. They still work in React 19, and there is no plan to remove them. The documentation recommends functions for new code.'],
      ['Can you use a hook in a class?', 'No. I wrap the class in a small function component that calls the hook and passes the value as a prop.'],
      ['What does `shouldComponentUpdate` do?', 'It gets the next props and state, and returns whether React should render. `false` skips the render of this component and its children. With functions it is the second argument of `memo`, with the opposite meaning: there `true` means "equal, skip".'],
      ['What are the render phase and the commit phase?', 'In the render phase React calculates, perhaps several times. In the commit phase it changes the page, once. So side effects belong into the commit phase.'],
      ['How does `setState` differ from the setter of `useState`?', '`setState` merges the given fields into the state and takes a callback. The setter replaces the value. Both are collected and act at the next render.']
    ],
    quiz: [
      ['Which method runs after the first commit?', '`componentDidMount`.'],
      ['What does `componentDidUpdate` receive?', 'The previous props, the previous state, and a snapshot if there is one.'],
      ['What does `setState({ a: 1 })` do with the other fields?', 'It keeps them, because it merges.'],
      ['Where do you stop a timer in a class?', 'In `componentWillUnmount`.'],
      ['Which kind of component still has to be a class?', 'An error boundary.'],
      ['What is the hook version of `this.timer`?', '`useRef`, or a variable inside the effect.'],
      ['`this.setState({ n: this.state.n + 1 })` twice in one click, starting at 0. What is `n`?', '1. Both calls have read the same old value.']
    ],
    takeaways: [
      'Mount, update, unmount.',
      'One effect with cleanup replaces three methods.',
      '`setState` merges, the setter of `useState` replaces.',
      '`this.props` is the newest, a function sees its render.',
      'Error boundaries remain classes.'
    ],
    figures: [
      { id: 'split', viewBox: '0 0 360 200', title: 'The same two topics in a class and in hooks', desc: 'In the class, connection and title appear in didMount, didUpdate and willUnmount. With hooks, there is one effect for each.', caption: 'Green is the connection, yellow is the page title. On the left they are mixed.',
        svg: `${T(90, 18, 'class', 'd-bold d-mid')}${T(270, 18, 'hooks', 'd-bold d-mid')}${['did mount', 'did update', 'will unmount'].map((s, i) => T(6, 48 + i * 54, s, 'd-dim d-small') + B(84, 28 + i * 54, 40, 34, 'f-green', 'c') + (i < 2 ? B(130, 28 + i * 54, 40, 34, 'f-yellow', 't') : '')).join('')}${B(200, 34, 150, 62, 'f-green', 'effect', 'connection')}${B(200, 112, 150, 62, 'f-yellow', 'effect', 'title')}` }
    ],
    steppers: [
      { id: 'life', viewBox: '0 0 360 150', title: 'The life of a class component', desc: 'Mount: constructor, render, didMount. Update: render, didUpdate. Unmount: willUnmount.',
        svg: frames([['mounting', ['constructor', 'render', 'did mount'], 'The component appears. The constructor sets up the state, render describes the page, and after the commit componentDidMount runs.'], ['updating', ['render', 'did update'], 'Props or state change. The same object renders again. After the commit, componentDidUpdate can compare with the old values.'], ['unmounting', ['will unmount'], 'The component leaves the page. componentWillUnmount cleans up.']].map(([h, l, t], n) => [t, `${T(180, 24, h, 'd-bold d-mid')}${l.map((s, i) => B(180 - l.length * 59 + i * 118, 44, 110, 50, ['f-green', 'f-blue', 'f-red'][n], s)).join('')}`])) }
    ],
    demos: [],
    prereqs: [['useeffect-deps-cleanup', 'effects and cleanup'], ['prototypes-classes', 'classes and `this`'], ['error-boundaries-suspense', 'what an error boundary is'], ['hoc-render-props', 'using a hook for a class']],
    related: ['useeffect-deps-cleanup', 'error-boundaries-suspense', 'uselayouteffect-tooltip-flicker', 'this-rules', 'hoc-render-props'],
    staff: ['Migrate when you touch a file, not in one big change.', 'Protect the behaviour with a test before you translate.', 'Look for `UNSAFE_` methods first: they are the ones that break with concurrent rendering.'],
    sources: [
      ['React: Component (class reference)', 'https://react.dev/reference/react/Component'],
      ['React: PureComponent', 'https://react.dev/reference/react/PureComponent'],
      ['React: Synchronizing with effects', 'https://react.dev/learn/synchronizing-with-effects']
    ],
    portal: { good: ['Mount: constructor, `render`, `componentDidMount`. Update: `render`, `componentDidUpdate(prevProps, prevState)`. Removal: `componentWillUnmount`. One effect with dependencies and a cleanup covers all three.', '`setState` merges, the `useState` setter replaces. A class reads `this.props` when the code runs, a function closes over the props of its render. Error boundaries still need a class.'], code: { lang: 'jsx', tags: ['react', 'class', 'lifecycle'], src: 'class Room extends React.Component {\n  componentDidMount() { this.c = connect(this.props.id); }\n  componentDidUpdate(prev) {\n    if (prev.id !== this.props.id) { this.c.close(); this.c = connect(this.props.id); }\n  }\n  componentWillUnmount() { this.c.close(); }\n  render() { return <h2>{this.props.id}</h2>; }\n}\n// the same as a function\nuseEffect(() => { const c = connect(id); return () => c.close(); }, [id]);' } }
  });
})();
