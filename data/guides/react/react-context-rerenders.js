(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('react-context-rerenders', {
    schema: 3,
    id: 'react-context-rerenders',
    track: 'react',
    order: 9,
    level: 'Easy',
    title: 'React Context: what it is for, and why every consumer re-renders',
    concepts: ['react', 'context', 'state', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can use context, explain why all its readers render, and repair this in three ways.',
    ask: ['What is React Context designed for, and what is it **not** designed for?', 'Why does **every** component calling `useContext(AppContext)` re-render even when the field it reads didn\'t change?', 'Does wrapping a Context consumer in `React.memo` stop it from re-rendering?', 'Give 3 practical ways to fix Context re-render storms.'],
    plain: 'Many components need the same value. How do I give it to them without passing it through every level, and what does this cost?',
    start: {
      know: 'You know props, and what causes a render.',
      need: 'Think of a value like the language of the app. Nearly every component needs it, and it hardly ever changes. This is what context is made for.'
    },
    words: [
      ['Context', 'A way to give a value to all components below, without props.'], ['Provider', 'The component that gives the value.'], ['Consumer', 'A component that reads the value.'], ['Prop drilling', 'Passing a prop through components that do not need it.'], ['Store', 'An object outside of React that holds the state.'], ['Selector', 'A function that picks one part of a store.'],
      ['Default value', 'What a reader gets if there is no provider above it.']
    ],
    big: [
      'Normally, data goes from parent to child as props. If the button that needs it is ten levels down, all ten components must pass it on. Context is the direct way:',
      { figure: 'direct' },
      'Context **transports** a value. It does not store it. The value itself still lives in a `useState` of the component above.'
    ],
    lesson: [
      {
        title: 'Three parts',
        body: [
          { word: ['Prop drilling', 'The problem that context solves.'] },
          { word: ['Context', 'You create it once, outside of all components.'] },
          { word: ['Provider', 'Everything inside it can read the value.'] },
          { word: ['Consumer', 'It reads with `useContext`, or in React 19 also with `use`.'] },
          { lines: { lang: 'jsx', rows: [
            ["const ThemeContext = createContext('light');", 'Create. `\'light\'` is the value if there is no provider above.'],
            ['', ''],
            ['function App() {', 'Provide:'],
            ["  const [theme, setTheme] = useState('dark');", 'The value lives in a normal state.'],
            ['  return (', 'What is on the page:'],
            ['    <ThemeContext value={theme}>', 'Since React 19. Before, it is `<ThemeContext.Provider value={theme}>`.'],
            ['      <Page />', 'Does not have to know anything about the theme.'],
            ['    </ThemeContext>', 'The end of the area.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.'],
            ['', ''],
            ['function Button() {', 'Read, somewhere deep inside:'],
            ['  const theme = useContext(ThemeContext);', 'Gets the value of the **nearest** provider above.'],
            ['  return <button className={theme}>Save</button>;', 'Uses it.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'There are two providers inside each other, with "dark" outside and "light" inside. What does the button inside both get?', a: '"light". The nearest one wins.' } }
        ]
      },
      {
        title: 'What happens without a provider?',
        body: [
          { word: ['Default value', 'The value in `createContext(…)`. A reader gets it **only** if there is no provider above it at all.'] },
          'Many people think that it is the start value of the context, or that it also applies if the provider passes `undefined`. Neither is right:',
          { lines: { title: 'What does the reader get?', lang: 'jsx', rows: [
            ["const Theme = createContext('light');", 'The default value.'],
            ['<Button />', 'No provider above: `"light"`.'],
            ['<Theme value="dark"><Button /></Theme>', 'The provider wins: `"dark"`.'],
            ['<Theme value={undefined}><Button /></Theme>', '**`undefined`**, not `"light"`. There **is** a provider.'],
            ['<Theme><Button /></Theme>', 'The same: `value` was forgotten, so `undefined`. React warns about this.']
          ] } },
          'The default value also never changes. So it is no replacement for state.',
          { table: { title: 'Which default value do I choose?', head: ['Kind of context', 'Default value', 'Why'], rows: [
            ['Theme, language', 'a sensible value', 'A button in a test or in a preview works without a provider'],
            ['User, cart, functions', '`null`, and an error in the hook', 'Without a provider, everything here would be wrong. Better a clear message.']
          ] } },
          'In the second case, do not take `createContext({})`. Then `const { user } = useContext(…)` gives `undefined`, and the error appears somewhere else, much later, as "Cannot read properties of undefined". With `null` and a check in your own hook, the message says at once what is missing.',
          { think: { q: 'All tests are green, but on the page every button is light, although "dark" is chosen. What do you suspect?', a: 'The buttons stand outside of the provider, for example in a second root. So they silently get the default value. Here a sensible default has hidden the mistake.' } }
        ]
      },
      {
        title: 'When the value changes, all readers render',
        body: [
          'React compares the new value of the provider with the old one, using `Object.is`. If it is different, **every** component that reads this context renders.',
          'React does not know which part you use:',
          { lines: { lang: 'jsx', rows: [
            ['<AppContext value={{ user, theme, cart }}>', 'Three things in one object.'],
            ['const { theme } = useContext(AppContext);', 'This component needs only the theme.'],
            ['', 'But when the cart changes, the object is a new one. So this component renders too.']
          ] } },
          { demo: 0 },
          { play: { id: 'ctx', title: 'Try it: a tiny context', task: 'Three readers use the same object. `setCart` is called. Who is informed? Then split the readers so that only "Cart" is.', js: "function createContext(value) {\n  const readers = [];\n  return {\n    read: name => readers.push(name),\n    change(next) {\n      if (Object.is(value, next)) return console.log('same value, no render');\n      value = next;\n      console.log('renders:', readers.join(', '));\n    }\n  };\n}\n\nconst App = createContext({ theme: 'dark', cart: 0 });\nApp.read('Header');\nApp.read('Button');\nApp.read('Cart');\n\nApp.change({ theme: 'dark', cart: 1 });", solution: "function createContext(value) {\n  const readers = [];\n  return {\n    read: name => readers.push(name),\n    change(next) {\n      if (Object.is(value, next)) return console.log('same value, no render');\n      value = next;\n      console.log('renders:', readers.join(', '));\n    }\n  };\n}\n\nconst Theme = createContext('dark');\nTheme.read('Header');\nTheme.read('Button');\nconst Cart = createContext(0);\nCart.read('Cart');\n\nTheme.change('dark');\nCart.change(1);" } },
          { think: { q: 'Do the components between the provider and the reader render too?', a: 'Not because of the context. Only the readers do, and what is below them.' } }
        ]
      },
      {
        title: 'memo does not help here',
        body: [
          '`memo` compares **props**. But the context does not come through the props. It goes past `memo`, directly to the component.',
          { lines: { lang: 'jsx', rows: [
            ['const Button = memo(function Button() {', 'Has no props. So `memo` would always skip it.'],
            ['  const { theme } = useContext(AppContext);', 'But here it reads the context.'],
            ['  return <button className={theme}>Save</button>;', 'It renders at every change of the context.'],
            ['});', 'The end.']
          ] } },
          'And this is right. Otherwise the button would show an old theme.',
          { think: { q: 'Can `memo` help in another place?', a: 'Yes. Read the context in a small component above, and pass only `theme` as a prop to a `memo` component. This one is skipped if the theme is the same.' } }
        ]
      },
      {
        title: 'Repair 1: a stable value',
        body: [
          'Here the context changes, although **nothing** has changed:',
          { lines: { lang: 'jsx', rows: [
            ['<UserContext value={{ user, logout }}>', 'The object is a new one at each render of the provider.'],
            ['', 'So all readers render whenever this component renders, for whatever reason.']
          ] } },
          'Keep the object with `useMemo`:',
          { lines: { lang: 'jsx', rows: [
            ['const value = useMemo(', 'Remembers the object.'],
            ['  () => ({ user, logout }),', 'What is in it.'],
            ['  [user, logout]', 'A new one only when one of the two is different.'],
            [');', '`logout` must be stable too, for example with `useCallback`.'],
            ['<UserContext value={value}>', 'Now it changes only when it has to.']
          ] } },
          { think: { q: 'The value is only a text: `value={theme}`. Do you need `useMemo`?', a: 'No. Texts and numbers are compared by their value.' } }
        ]
      },
      {
        title: 'Repair 2: several contexts',
        body: [
          'Separate what changes at different times:',
          { figure: 'split' },
          'A very good division is **value** and **functions**. A button that only adds something to the cart does not need to know what is in it. If it reads only the context with the functions, it never renders because of the cart.',
          'With `useReducer` this is particularly easy, because `dispatch` is always the same function.',
          { think: { q: 'Should you make a separate context for each value?', a: 'No. Separate only what changes at different times and has many readers. Too many contexts make the code hard to read.' } }
        ]
      },
      {
        title: 'Repair 3: a store',
        body: [
          { word: ['Store', 'For example Zustand or Redux. The state is outside of React.'] },
          { word: ['Selector', 'With it, each component says exactly which part it needs.'] },
          { lines: { lang: 'jsx', rows: [
            ['const count = useCart(state => state.items.length);', 'Renders only when the **number** changes, not at every change of the cart.']
          ] } },
          { table: { title: 'Context or store?', head: ['', 'Context', 'Store'], rows: [['Changes', 'Rarely', 'Often'], ['Good for', 'Language, theme, user', 'Cart, editor, large filters'], ['Who renders?', 'All readers', 'Only those whose part has changed'], ['Extra library', 'No', 'Yes']] } },
          { think: { q: 'The text of a search field is in a context, and 200 components read it. Good idea?', a: 'No. It changes at every key press, and each time 200 components render. Keep it in the component that needs it, or use a store with selectors.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Not a replacement for everything', body: [
        'If only two or three levels are in between, props are clearer. Often it also helps to pass finished elements as `children`. Then the components in between do not have to know the value at all.'
      ] },
      { title: 'A hook of your own', body: [
        'Do not export the context itself but a hook: `useTheme()`. In it you can check whether there is a provider, and throw a clear error if not. Then a forgotten provider is found at once.'
      ] },
      { title: 'The children trick at the provider', body: [
        'Make a component `ThemeProvider({ children })` that contains the state. When the state changes, it renders, but `children` is the same element as before. So the page inside is not rendered, except for the readers.'
      ] },
      { title: 'Server Components', body: [
        'In Next.js, Server Components cannot read or provide a context. So put the provider into a file with `\'use client\'` and pass the page through as `children`.'
      ] }
    ],
    walk: [
      'A complete context for the language, as you would write it in a project:',
      { code: { label: 'language.jsx', lang: 'jsx', src: "const LanguageContext = createContext(null);\n\nexport function LanguageProvider({ children }) {\n  const [language, setLanguage] = useState('en');\n  const value = useMemo(() => ({ language, setLanguage }), [language]);\n  return <LanguageContext value={value}>{children}</LanguageContext>;\n}\n\nexport function useLanguage() {\n  const value = useContext(LanguageContext);\n  if (value === null) {\n    throw new Error('useLanguage needs a LanguageProvider above it');\n  }\n  return value;\n}", notes: [
        '**`createContext(null)`**: so we can find out whether a provider is missing.',
        '**`useMemo`** keeps the object stable. `setLanguage` is always the same function and does not have to be in the list.',
        '**`children`** comes from outside. So the whole app does not render when the language changes, only the readers.',
        '**`useLanguage`** is the only way in. The rest of the app does not know the context itself.'
      ] } },
      { code: { label: 'using it', lang: 'jsx', src: "function LanguageMenu() {\n  const { language, setLanguage } = useLanguage();\n  return (\n    <select value={language} onChange={e => setLanguage(e.target.value)}>\n      <option value=\"en\">English</option>\n      <option value=\"hi\">Hindi</option>\n    </select>\n  );\n}" } }
    ],
    mistakes: [
      { wrong: 'Context is a state library.', right: 'It only transports a value. The state lives in `useState` or in a store.' },
      { wrong: 'One large `AppContext` for everything.', right: 'At each small change, all readers render. Separate it.' },
      { wrong: '`value={{ user, logout }}` directly in the JSX.', right: 'A new object each time. Use `useMemo`.' },
      { wrong: '`memo` against renders from a context.', right: '`memo` sees only props. The context goes past it.' },
      { wrong: 'Context for a value that is needed two levels down.', right: 'Just use props.' },
      { wrong: 'The default value applies if the provider passes `undefined`.', right: 'It applies only if there is no provider above.' }
    ],
    say: [
      'Context gives a value to all components below without passing it through every level. It is good for things that many need and that change rarely, such as language, theme or the current user. It does not store anything itself.',
      'When the value changes, compared with Object.is, every consumer re-renders, even if it uses only one part of it. memo does not help, because it compares only props.',
      'Against too many renders I keep the value stable with useMemo, separate it into several contexts, or use a store with selectors if it changes often.'
    ],
    follow: [
      ['Why separate state and dispatch?', '`dispatch` never changes. Components that only send something then never render because of the state.'],
      ['When do you take context, and when Zustand?', 'Context for values that change rarely. Zustand when it changes often and many components need different parts.'],
      ['How do you test a component with a context?', 'I render it inside the real provider with a known value.'],
      ['Is it bad to have ten providers at the top?', 'Not for the speed, if the values are stable. But maybe some of the state lives too high.'],
      ['When is the default value of a context used?', 'Only if no provider is above the reader. For values without which nothing works, I take `null` and throw an error in my own hook.']
    ],
    quiz: [
      ['Which provider does a component get its value from?', 'From the nearest one above.'],
      ['The context has `{ a, b }`. Only `b` changes. Does a reader of `a` render?', 'Yes, because the object is new.'],
      ['Does `memo` stop this?', 'No.'],
      ['Where does the value of a context really live?', 'In a normal state above, or in a store.'],
      ['Name three repairs.', 'A stable value, several contexts, a store with selectors.'],
      ['Is context right for the position of the mouse?', 'No. It changes many times per second.'],
      ['`createContext(1)`, and a provider with `value={undefined}`. What does the reader get?', '`undefined`.']
    ],
    takeaways: [
      'Context transports a value to all components below.',
      'If the value is different, every reader renders.',
      '`memo` does not help against this.',
      'Keep objects stable with `useMemo`, and separate contexts.',
      'For things that change often, use a store with selectors.'
    ],
    figures: [
      {
        id: 'direct', viewBox: '0 0 360 230', title: 'Props through every level, or context',
        desc: 'Left: App passes theme to Page, Page to Card, Card to Button. Right: App provides it, and Button reads it directly.',
        caption: 'With context, Page and Card do not have to know about the theme.',
        svg: `${T(86, 18, 'props', 'd-bold d-mid')}${T(274, 18, 'context', 'd-bold d-mid')}${['App', 'Page', 'Card', 'Button'].map((n, i) => B(36, 28 + i * 50, 100, 36, i === 0 || i === 3 ? 'f-green' : 'f-yellow', n) + (i < 3 ? A(`M86 ${66 + i * 50} V${76 + i * 50}`) : '') + B(214, 28 + i * 50, 100, 36, i === 0 || i === 3 ? 'f-green' : 'f-grey', n)).join('')}${A('M318 46 H342 V196 H320')}`
      },
      {
        id: 'split', viewBox: '0 0 360 200', title: 'One large context or two small ones',
        desc: 'Left: one context with theme and cart, all three readers render when the cart changes. Right: two contexts, only the cart reader renders.',
        caption: 'The cart changes. Yellow components render, grey ones do not.',
        svg: `${B(6, 8, 162, 46, 'f-blue', 'theme + cart')}${B(6, 104, 76, 42, 'f-yellow', 'Header')}${B(92, 104, 76, 42, 'f-yellow', 'Cart')}${A('M64 58 L48 98')}${A('M110 58 L126 98')}${B(192, 8, 76, 46, 'f-grey', 'theme')}${B(278, 8, 76, 46, 'f-blue', 'cart')}${B(192, 104, 76, 42, 'f-grey', 'Header')}${B(278, 104, 76, 42, 'f-yellow', 'Cart')}${L('M230 56 V102')}${A('M316 58 V98')}${T(86, 176, 'one context', 'd-dim d-small d-mid')}${T(274, 176, 'two contexts', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Who renders?',
        intro: 'Header and Button read the theme, Cart reads the number of items. Choose how the context is built.',
        markup: `<div class="demo-controls"><label>Context <select class="cx-k"><option value="one">one object for all</option><option value="two">two contexts</option></select></label><button type="button" class="cx-a">Add an item</button><button type="button" class="cx-t">Change the theme</button></div><div class="demo-stage"><p>Header: <b class="cx-h"></b> renders</p><p>Button: <b class="cx-b"></b> renders</p><p>Cart: <b class="cx-c"></b> renders</p></div><p class="demo-readout cx-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n;
          function draw(t) { G.put($('.cx-h'), n.h); G.put($('.cx-b'), n.b); G.put($('.cx-c'), n.c); G.put($('.cx-r'), t); }
          function reset() { n = { h: 1, b: 1, c: 1 }; draw('Each has rendered once.'); }
          $('.cx-a').addEventListener('click', () => { n.c++; if ($('.cx-k').value === 'one') { n.h++; n.b++; draw('The object is new. All three render, although two need only the theme.'); } else draw('Only Cart renders.'); });
          $('.cx-t').addEventListener('click', () => { n.h++; n.b++; if ($('.cx-k').value === 'one') { n.c++; draw('All three render.'); } else draw('Header and Button render. Cart does not.'); });
          $('.cx-k').addEventListener('change', reset); reset();
        },
        read: 'With three components this does not matter. With 300 rows that all read the same context, the user notices it.'
      }
    ],
    prereqs: [['props-vs-state', 'passing values down'], ['what-causes-rerender', 'the reasons for a render'], ['memo-usememo-usecallback', 'keeping an object stable']],
    related: ['split-state-dispatch-context', 'zustand-rerender-storm', 'memo-usememo-usecallback', 'what-causes-rerender', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Export a hook and keep the context private, so that you can split it or swap in a store without touching readers.',
      'Give each context one topic, one owner and the lowest possible place in the tree.',
      'Leave server data to a query library, which uses context only to deliver one stable client.',
      'On a server, create stores per request and hand them down through context, so that users never share state.'
    ],
    sources: [
      ['React Docs: useContext', 'https://react.dev/reference/react/useContext'],
      ['React Docs: createContext', 'https://react.dev/reference/react/createContext'],
      ['React Docs: Passing Data Deeply with Context', 'https://react.dev/learn/passing-data-deeply-with-context']
    ],
    portal: { good: ['Context has no selectors: when the value differs by `Object.is`, every reader renders, even inside `memo`.', 'Fix it with a stable value, contexts split by how often they change, or a store with selectors.'], code: { lang: 'jsx', tags: ['react', 'context', 'performance'], src: 'const value = useMemo(() => ({ language, setLanguage }), [language]);\nreturn <SettingsContext value={value}>{children}</SettingsContext>; // React 19' } },
  });
})();
