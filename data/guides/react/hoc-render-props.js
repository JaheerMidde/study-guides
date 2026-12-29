(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('hoc-render-props', {
    schema: 3,
    id: 'hoc-render-props',
    track: 'react',
    order: 39,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Sharing logic: higher-order components, render props and hooks',
    concepts: ['react', 'patterns', 'hoc', 'render props', 'hooks'],
    goal: 'After this guide you can read and write a higher-order component and a component with a render prop, turn both into a hook, and say when the old patterns are still right.',
    ask: ['How do two components use the **same logic**?', 'What is a **higher-order component**, and what are its traps?', 'What is a **render prop**?', 'Why did **hooks** replace most of them, and where not?'],
    plain: 'Three components need the width of the window, and five pages need the check "is someone logged in?". Nobody wants to copy the code. There are three ways to share it in React. Two of them you find in older projects, and interviewers ask for all three.',
    start: {
      know: 'You know components, props, `useEffect` and custom hooks.',
      need: 'We solve one small task three times: tell a component how wide the window is. So you see that the logic stays the same, and only the way changes in which it reaches the component.'
    },
    words: [
      ['Higher-order component', 'A function that takes a component and returns a new one with more abilities. Short: HOC.'], ['Render prop', 'A prop that is a function. The component calls it to find out what to render.'], ['Custom hook', 'A function whose name begins with `use` and that uses hooks itself.'], ['Wrapper hell', 'Many components around each other that only add something, so that the real one is hard to find.'], ['Props collision', 'Two sources set a prop with the same name, and one overwrites the other.'], ['Display name', 'The name of a component in the DevTools and in warnings.'],
      ['Composition', 'Building something large out of small parts, instead of extending one part more and more.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'Three ways to share logic', head: ['Way', 'How the value arrives', 'Today'], rows: [['HOC: `withWidth(Page)`', 'as an additional prop', 'for wrapping from outside'], ['Render prop: `<Width>{w => …}</Width>`', 'as an argument of a function', 'when a component controls **what** is rendered'], ['Hook: `const w = useWidth()`', 'as a return value', 'the normal case']] } }
    ],
    lesson: [
      {
        title: 'A higher-order component',
        body: [
        { word: ['Higher-order component', 'The name comes from the higher-order function: it takes a function and returns one. A component is a function too.'] },
        { code: { label: 'withWidth.jsx', lang: 'jsx', src: 'function withWidth(Component) {\n  function WithWidth(props) {\n    const [width, setWidth] = useState(window.innerWidth);\n    useEffect(() => {\n      const update = () => setWidth(window.innerWidth);\n      window.addEventListener(\'resize\', update);\n      return () => window.removeEventListener(\'resize\', update);\n    }, []);\n    return <Component {...props} width={width} />;\n  }\n  WithWidth.displayName = `withWidth(${Component.displayName || Component.name})`;\n  return WithWidth;\n}\n\nconst Menu = withWidth(function Menu({ width, title }) {\n  return <nav>{title}: {width < 600 ? \'small\' : \'wide\'}</nav>;\n});', notes: ['**`withWidth` runs once**, when the file is loaded. `WithWidth` runs at every render.', '**`{...props}`** passes on everything that the wrapper does not know. If you forget it, `title` is lost.', '**`displayName`:** otherwise the DevTools show the same name for every wrapped component.'] } },
        { word: ['Display name', 'By convention it shows both names: `withWidth(Menu)`.'] },
        { think: { q: 'What must you never write inside a component?', a: '`const Menu = withWidth(Other)` in the render. It creates a new component type each time. React removes the old one and mounts the new one: all state and the focus are lost. Call a HOC only at the top level of the file.' } }
        ]
      },
      {
        title: 'Follow the props on their way',
        body: [
          '"The value arrives as an additional prop." How exactly? Follow `<PageWithWidth title="Hello" />` from the outside to the inside. A component is only a function, so we can call it by hand:',
          { play: { id: 'way', title: 'Try it: from the parent to the inside', task: 'Remove `...props` in the wrapper. What does the page show then?', js: "const log = (where, props) => console.log(where.padEnd(10), JSON.stringify(props));\nfunction Page(props) { log('Page', props); return `<h1>${props.title} (${props.width}px)</h1>`; }\nfunction withWidth(Component) {                       // runs ONCE, when the file is loaded\n  console.log('withWidth is called for', Component.name);\n  return function WithWidth(props) {                  // runs at EVERY render\n    log('WithWidth', props);\n    const width = 390;                                // in reality: state and an effect\n    return Component({ ...props, width });\n  };\n}\nconst PageWithWidth = withWidth(Page);\nconsole.log(PageWithWidth({ title: 'Hello' }));\nconsole.log(PageWithWidth({ title: 'Again' }));" } },
          'The parent knows nothing about `width`. The page knows nothing about where `width` comes from. The wrapper in the middle knows both. This is the whole idea.',
          'In the DevTools you see two components, one inside the other: `WithWidth(Page)` and `Page`. They are two real components with their own state. This also means that the wrapper can **decide not to render** the page at all. A hook cannot do that. Remember this for the last step.',
          { word: ['Composition', 'You combine small parts: `withUser(withWidth(Page))`. It is read from the inside to the outside, `Page` gets the width first. In the finished tree `WithUser` is the outermost.'] },
          { think: { q: 'Why must `withWidth(Page)` never stand inside another component?', a: 'Each render would make a **new** component. React sees another type, removes the old page with all its state, and builds a new one. Inputs lose their text and focus.' } }
        ]
      },
      {
        title: 'The traps of a HOC',
        body: [
        { word: ['Props collision', 'If `withWidth` and `withImage` both set the prop `width`, the inner one wins, and nobody reports it.'] },
        { word: ['Wrapper hell', '`withRouter(withTheme(withUser(withWidth(Page))))`: where does the prop `user` come from? You have to open four files.'] },
        { play: { id: 'collide', title: 'Try it: who wins?', task: 'Here components are plain functions that return their props. Swap the order of the two HOCs.', js: 'const withWidth = C => props => C({ ...props, width: 900 });\nconst withImage = C => props => C({ ...props, width: 120, src: \'a.png\' });\nconst Page = props => props;\n\nconsole.log(withWidth(withImage(Page))({ title: \'x\' }));\nconsole.log(withImage(withWidth(Page))({ title: \'x\' }));' } },
        { think: { q: 'Why does the inner HOC win?', a: 'The outer one runs first and passes its props to the inner one. The inner one spreads them and then sets its own value over it. The call that stands closest to the component is the last to write.' } }
        ]
      },
      {
        title: 'A render prop',
        body: [
        { word: ['Render prop', 'The component holds the logic, and asks the user of the component: "Here is the value. What shall I render?"'] },
        { code: { label: 'Width.jsx', lang: 'jsx', src: 'function Width({ children }) {\n  const [width, setWidth] = useState(window.innerWidth);\n  useEffect(() => {\n    const update = () => setWidth(window.innerWidth);\n    window.addEventListener(\'resize\', update);\n    return () => window.removeEventListener(\'resize\', update);\n  }, []);\n  return children(width);\n}\n\nfunction Page() {\n  return (\n    <Width>\n      {width => <nav>{width < 600 ? \'small\' : \'wide\'}</nav>}\n    </Width>\n  );\n}', notes: ['**`children` is a function here.** Many libraries use a prop called `render` instead. The idea is the same.', '**The name `width` is chosen by the user.** So there is no collision.', '**The function is new in each render**, so `memo` on `Width` would have no effect.'] } },
        { think: { q: 'You need the width, the theme and the user. What does the code look like?', a: 'Three components nested in each other, each with a function in it. The code grows to the right, as with callbacks. And the values exist only inside the JSX, so you cannot use them in an effect of `Page`.' } }
        ]
      },
      {
        title: 'The same as a hook',
        body: [
        { word: ['Custom hook', 'It returns the value. No component is added to the tree, and the logic stands in one line.'] },
        { code: { label: 'useWidth.js', lang: 'jsx', src: 'function useWidth() {\n  const [width, setWidth] = useState(window.innerWidth);\n  useEffect(() => {\n    const update = () => setWidth(window.innerWidth);\n    window.addEventListener(\'resize\', update);\n    return () => window.removeEventListener(\'resize\', update);\n  }, []);\n  return width;\n}\n\nfunction Menu({ title }) {\n  const width = useWidth();\n  return <nav>{title}: {width < 600 ? \'small\' : \'wide\'}</nav>;\n}', notes: ['**You see where `width` comes from**, in the component itself.', '**Two hooks with the same value** are no problem: `const [w, imageWidth] = [useWidth(), useImageWidth()]`.', '**Each component has its own state.** A hook shares logic, not data.'] } },
        { stepper: 'tree' },
        { think: { q: 'How do you use this hook in an old class component?', a: 'Not directly, because hooks work only in function components. Write a small HOC that calls the hook and passes the value on: `const withWidth = C => props => <C {...props} width={useWidth()} />`. This is still a common use for a HOC.' } }
        ]
      },
      {
        title: 'Where the old patterns stay',
        body: [
        { table: { title: 'Still right today', head: ['Case', 'Pattern', 'Why'], rows: [['`memo(Component)`', 'HOC', 'something around the render has to change'], ['Error boundary around a page: `withErrorBoundary(Page)`', 'HOC', 'a hook cannot catch errors of its own component'], ['A list component that lets you decide how a row looks: `renderRow={row => …}`', 'render prop', 'the list controls when and how often'], ['Virtualised lists, tables, charts', 'render prop', 'only the component knows which rows are visible']] } },
        { play: { id: 'list', title: 'Try it: the list asks', task: 'Let the list render only the rows 2 to 3. The caller must not change.', js: 'function List({ items, renderRow, empty }) {\n  if (items.length === 0) return empty;\n  return items.map((item, i) => (i + 1) + \'. \' + renderRow(item)).join(\'\\n\');\n}\nconst people = [{ name: \'Asha\', city: \'Pune\' }, { name: \'Ravi\', city: \'Delhi\' }];\nconsole.log(List({ items: people, renderRow: p => p.name + \' (\' + p.city + \')\' }));\nconsole.log(List({ items: [], renderRow: p => p.name, empty: \'Nobody here\' }));' } },
        { think: { q: 'Why can a hook not replace `renderRow`?', a: 'A hook gives values to the caller. Here it is the other way round: the list decides which rows exist, and needs from the caller what one row looks like. Control flows from the component to the caller, and this is what a render prop is for.' } }
        ]
      },
      {
        title: 'Rebuild an old project: from HOC to hook',
        body: [
          'You will meet this at work: a project from 2018 with thirty components in `withWidth(…)`. How do you change it without risk? Not all at once. Go through these steps:',
          { ordered: ['**Pull out the hook.** Move the state and the effect from the HOC into `useWidth()`. The HOC now only calls the hook.', 'Everything still works, because nothing has changed for the thirty users.', '**Change over one component at a time**: remove the wrapper, call `useWidth()` inside.', 'When nobody uses the HOC any more, delete it.'] },
          { lines: { title: 'Step 1: the HOC becomes thin', lang: 'jsx', rows: [
            ['export function useWidth() { … }', 'The logic now lives here, only once.'],
            ['export function withWidth(Component) {', 'The old entrance stays for the time being.'],
            ['  function WithWidth(props) {', 'The wrapper, as before.'],
            ['    return <Component {...props} width={useWidth()} />;', 'One line. Calls the hook and passes the value on.'],
            ['  }', 'The end of `function WithWidth(props)`.'],
            ['  return WithWidth;', 'For old users nothing has changed.'],
            ['}', 'The end of `export function withWidth(Component)`.']
          ] } },
          'There is only one copy of the logic at any time. This is the trick: if you wrote the hook **beside** the HOC, both would have to be repaired after every mistake.',
          'Which ones do you not change? HOCs that decide whether something is shown (`withAuth`), and class components, since they cannot call hooks. Those keep the thin wrapper until they are rewritten themselves.',
          { table: { title: 'What do you say in the interview?', head: ['Question', 'A short answer'], rows: [
            ['"What is a HOC?"', 'a function that takes a component and returns a new one with something added'],
            ['"Would you write one today?"', 'for logic, no, a hook. For something **around** the component, yes: an error boundary, a permission check, `memo`'],
            ['"What was the problem?"', 'names of props collide, many layers in the tree, and nobody sees where a prop comes from']
          ] } },
          { think: { q: 'After changing to the hook, a test fails that passes `width={300}` as a prop. Why?', a: 'The component now gets the width itself and ignores the prop. In the test, replace the hook, or set the width of the window.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Refs through a HOC', body: [
        'In React 18, a `ref` on a wrapped component pointed to the wrapper and not to the inner component. The HOC had to use `forwardRef`. In React 19, `ref` is a normal prop, so `{...props}` passes it on.'
      ] },
      { title: 'Static properties get lost', body: [
        'If `Page.getLayout = …` was set on the original component, the wrapper does not have it. Old projects use the package `hoist-non-react-statics` to copy such properties. This is a frequent cause of strange errors after "just adding a HOC" in the pages router of Next.js.'
      ] },
      { title: 'Types', body: [
        'A HOC is awkward to type: `function withWidth<P extends { width: number }>(C: ComponentType<P>): ComponentType<Omit<P, "width">>`. The type must say that the wrapper needs every prop except the one it adds. A hook needs no such type.'
      ] },
      { title: 'Compound components', body: [
        'There is a fourth way: `<Tabs><Tab/><Panel/></Tabs>`, which share state through context. It is good for components with several visible parts. The three patterns here share logic, and compound components share a structure.'
      ] }
    ],
    walk: [
      'A HOC that still makes sense: protect a page. The check is the same for many pages, and it decides whether the page is rendered at all:',
      { code: { label: 'withUser.jsx', lang: 'jsx', src: 'const UserContext = createContext(null);\nconst useUser = () => useContext(UserContext);\n\nfunction withUser(Component, { role } = {}) {\n  function WithUser(props) {\n    const user = useUser();\n    if (!user) return <p>Please sign in.</p>;\n    if (role && user.role !== role) return <p>You have no access to this page.</p>;\n    return <Component {...props} user={user} />;\n  }\n  WithUser.displayName = `withUser(${Component.displayName || Component.name})`;\n  return WithUser;\n}\n\nconst Reports = withUser(function Reports({ user }) {\n  return <h1>Reports for {user.name}</h1>;\n}, { role: \'admin\' });', notes: ['**The HOC uses a hook.** The patterns do not exclude each other.', '**`Reports` can rely on `user`**: it is never rendered without one.', '**It is not security.** The code is in the browser of everybody. The server must check each request again.'] } },
      'As a component it would be `<RequireUser role="admin"><Reports /></RequireUser>`. Both are fine. With the HOC, the protection stands where the page is defined, so nobody can forget it.'
    ],
    mistakes: [
      { wrong: 'Calling a HOC inside a component.', right: 'At the top level of the file, once.' },
      { wrong: 'Forgetting `{...props}` in the wrapper.', right: 'Pass on everything that you do not use.' },
      { wrong: 'A hook that returns JSX.', right: 'Then it is a component. A hook returns values and functions.' },
      { wrong: '"Two components with the same hook share the state."', right: 'Each has its own. To share data, use context or a store.' },
      { wrong: 'Writing the new hook beside the old HOC, with copied code.', right: 'Let the HOC call the hook. Then there is one copy of the logic during the whole change.' }
    ],
    say: [
      'There are three ways to share logic. A higher-order component wraps a component and injects props. A render prop is a function that the component calls with its value. A custom hook just returns the value.',
      'Hooks are my default: no extra level in the tree, no name collisions, and the source of every value is visible.',
      'I still use a HOC when something has to happen around a component, for example memo, an error boundary or an access check. And I use a render prop when the component controls what is rendered, like a virtualised list with renderRow.',
      'The typical HOC bugs are forgotten props, calling it during render, and lost statics.'
    ],
    follow: [
      ['Is `connect` from Redux a HOC?', 'Yes. `connect(mapState, mapDispatch)(Component)` returns a wrapper that reads from the store. In new code, `useSelector` and `useDispatch` replace it.'],
      ['Does a render prop hurt performance?', 'It creates a new function in each render, so a memoised child sees a changed prop. Usually it does not matter. For a long list I keep the function stable or rely on the React Compiler.'],
      ['How do you replace a HOC in a large project step by step?', 'I first move the logic into a hook and let the HOC use it. Then both ways work at the same time, and I can change one component after another. At the end I delete the HOC.'],
      ['What is the difference between a HOC and a decorator?', 'The idea is the same. A decorator is a syntax, `@withWidth`, for classes and their members. It does not exist for functions, so it plays no role in modern React.'],
      ['How do you get rid of HOCs in a large project?', 'I move the logic into a hook and let the HOC call it. Then I change one component after the other, and delete the HOC at the end.'],
      ['What can a HOC do that a hook cannot?', 'Decide whether the component is rendered at all, and put something around it, for example an error boundary.']
    ],
    quiz: [
      ['What does a higher-order component return?', 'A new component.'],
      ['Which prop wins if two HOCs set the same one?', 'That of the inner HOC, which stands closest to the component.'],
      ['Why must a HOC not be called while rendering?', 'It creates a new type each time, so React mounts the component again and loses its state.'],
      ['What does a hook share, logic or data?', 'Logic. Each component has its own state.'],
      ['When is a render prop better than a hook?', 'When the component decides how often and when something is rendered.'],
      ['How often does `withWidth(Page)` run, and how often `WithWidth`?', '`withWidth` once when the file is loaded, `WithWidth` at every render.']
    ],
    takeaways: [
      'HOC: component in, component out.',
      'Render prop: a function decides what is shown.',
      'Hook: the value is returned. This is the default.',
      'HOC for something **around** a component.',
      'Pass on props, set a name, call it once.'
    ],
    figures: [
      { id: 'three', viewBox: '0 0 360 200', title: 'How the width reaches the component', desc: 'HOC: wrapper gives a prop. Render prop: Width calls a function. Hook: Menu calls useWidth.', caption: 'Two of the ways add a component to the tree. The hook does not.',
        svg: `${B(4, 10, 100, 46, 'f-yellow', 'WithWidth')}${A('M106 33 H186')}${T(146, 26, 'width prop', 'd-dim d-small d-mid')}${B(190, 10, 90, 46, 'f-blue', 'Menu')}${T(322, 38, 'HOC', 'd-bold d-mid')}${B(4, 76, 100, 46, 'f-yellow', 'Width')}${A('M106 99 H186')}${T(146, 92, 'fn(width)', 'd-dim d-small d-mid')}${B(190, 76, 90, 46, 'f-blue', 'nav')}${T(322, 98, 'render', 'd-bold d-mid')}${T(322, 114, 'prop', 'd-bold d-mid')}${B(190, 142, 90, 46, 'f-blue', 'Menu')}${B(4, 142, 100, 46, 'f-green', 'useWidth()')}${A('M106 165 H186')}${T(146, 158, 'returns it', 'd-dim d-small d-mid')}${T(322, 170, 'hook', 'd-bold d-mid')}` }
    ],
    steppers: [
      { id: 'tree', viewBox: '0 0 360 190', title: 'The tree in the DevTools', desc: 'With HOCs: four wrappers above Page. With hooks: only Page.',
        svg: frames([[['withRouter', 'withTheme', 'withUser', 'Page'], 'With three HOCs, three wrappers stand above the page. Each one passes the props on.'], [['Page'], 'With three hooks there is only the page. The hooks appear in the DevTools as entries of this component.']].map(([l, t]) => [t, l.map((s, i) => B(30 + i * 40, 10 + i * 42, 150, 34, s === 'Page' ? 'f-blue' : 'f-yellow', s)).join('')])) }
    ],
    demos: [],
    prereqs: [['custom-hooks-debounce-fetch', 'writing a hook'], ['tabs-compound-components', 'sharing state with context'], ['use-imperative-handle-refs', 'refs through components']],
    related: ['custom-hooks-debounce-fetch', 'rules-of-hooks', 'tabs-compound-components', 'error-boundaries-suspense', 'component-api-design'],
    staff: ['Agree in the team which pattern is used for what, and write it down once.', 'For a migration, let the old HOC use the new hook.', 'Watch the number of wrappers in a hot list: each one is a component that renders.'],
    sources: [
      ['React: Reusing logic with custom hooks', 'https://react.dev/learn/reusing-logic-with-custom-hooks'],
      ['React (old docs): Higher-order components', 'https://legacy.reactjs.org/docs/higher-order-components.html'],
      ['React (old docs): Render props', 'https://legacy.reactjs.org/docs/render-props.html']
    ],
    portal: { good: ['HOC: a function that wraps a component and injects props. Render prop: the component calls a function with its value. Hook: returns the value, adds nothing to the tree, and is the default.', 'Keep a HOC for behaviour around a component (`memo`, error boundary, access check) and a render prop when the component controls what is rendered. Pass on props, set `displayName`, never create a HOC during render.'], code: { lang: 'jsx', tags: ['react', 'patterns'], src: 'const withWidth = C => function WithWidth(props) {   // HOC\n  return <C {...props} width={useWidth()} />;\n};\nconst Width = ({ children }) => children(useWidth()); // render prop\nfunction Menu() {                                      // hook\n  const width = useWidth();\n  return <nav>{width < 600 ? \'small\' : \'wide\'}</nav>;\n}' } }
  });
})();
