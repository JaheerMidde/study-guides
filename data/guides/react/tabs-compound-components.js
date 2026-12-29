(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tabs-compound-components', {
    schema: 3,
    id: 'tabs-compound-components',
    track: 'react',
    order: 17,
    level: 'Medium',
    title: 'Design a Tabs component with the compound components pattern',
    concepts: ['react', 'patterns', 'accessibility', 'context'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a Tabs component out of several parts that work together, and make it usable with the keyboard.',
    ask: ['Why `<Tabs.List>`, `<Tabs.Trigger>` and `<Tabs.Panel>` instead of `<Tabs items={[…]} />`?', 'How do the parts share the active tab, even if there is a `<div>` in between?', 'How do you support **controlled** and **uncontrolled** use?', 'Which roles and keys make tabs **accessible**?'],
    plain: 'How do you build a component that others can arrange freely, without needing a new prop for each wish?',
    start: {
      know: 'You know `useState`, `useContext`, and roughly what tabs are. You have built tabs as one component. New here is an interface that others can put together themselves.',
      need: 'We first look at how the component should **be used**. Only then do we build it. Good library designers work like this too.'
    },
    words: [
      ['Compound components', 'Several components that belong together, like `<select>` and `<option>`.'], ['Trigger', 'The button of a tab.'], ['Panel', 'The content that belongs to a tab.'], ['Context', 'Connects the parts invisibly.'], ['Controlled', 'The parent holds the value.'], ['Uncontrolled', 'The component holds the value itself.'], ['Role', 'Says what something is: `role="tab"`.'], ['Roving tabindex', 'Only one element of a group can be reached with Tab.'], ['useId', 'A hook that creates a unique id.']
    ],
    big: [
      { figure: 'parts' },
      { code: { label: 'this is how it should be used', lang: 'jsx', src: "<Tabs defaultValue=\"info\">\n  <Tabs.List label=\"Product\">\n    <Tabs.Trigger value=\"info\">Information</Tabs.Trigger>\n    <Tabs.Trigger value=\"reviews\">Reviews <Badge>3</Badge></Tabs.Trigger>\n  </Tabs.List>\n  <Tabs.Panel value=\"info\">A blue pen.</Tabs.Panel>\n  <Tabs.Panel value=\"reviews\">…</Tabs.Panel>\n</Tabs>" } },
      '`value` connects the button and the content. Nothing more is needed on the outside.'
    ],
    lesson: [
      {
        title: 'Parts instead of a list of settings',
        body: [
          { word: ['Compound components', 'You know this from HTML: `<select>` and `<option>` work together, although you write them separately.'] },
          { code: { label: 'what happens with items', lang: 'jsx', src: "<Tabs\n  items={[{ id: 'info', title: 'Information', content: <Info /> }]}\n  badges={{ reviews: 3 }}\n  icons={{ info: <Icon /> }}\n  extraBetween=\"line\"\n  renderTitle={…}\n/>" } },
          'With a list, every special wish becomes a **new prop**. After a year there are thirty. With parts, a badge is simply JSX that somebody writes into the button.',
          { word: ['Trigger', 'and Panel are the parts. The user of your component decides where they stand.'] },
          { think: { q: 'When is the list the better choice after all?', a: 'If all tabs look alike and come from data. You can offer it in addition: a small component that builds the parts out of a list.' } }
        ]
      },
      {
        title: 'The parts talk through a context',
        body: [
          { word: ['Context', '`Tabs` holds the active value and provides it. Each part fetches it, no matter how deep it stands.'] },
          { lines: { title: 'The skeleton', lang: 'jsx', rows: [
            ['const TabsContext = createContext(null);', '`null` means: no `Tabs` above.'],
            ['function Tabs({ defaultValue, children }) {', 'The frame. It shows nothing itself.'],
            ['  const [active, setActive] = useState(defaultValue);', 'The only state.'],
            ['  return <TabsContext value={{ active, select: setActive }}>{children}</TabsContext>;', 'Hand the value and the function down.'],
            ['}', 'The end.'],
            ['function Trigger({ value, children }) {', 'One button.'],
            ['  const { active, select } = useContext(TabsContext);', 'Fetch both, no matter how deep we are.'],
            ['  return <button aria-selected={active === value} onClick={() => select(value)}>…', 'Mark it if it is the active one, and report the click.']
          ] } },
          { word: ['Panel', 'It compares too: `active === value`? If not, it is hidden.'] },
          'An older way is `Children.map` with `cloneElement`: the parent hands props to its children. But this reaches only the **direct** children. One `<div>` in between, and it breaks without a message.',
          { think: { q: 'What happens if somebody uses `<Tabs.Trigger>` without `<Tabs>` around it?', a: 'The context is `null`. Throw a clear error: "Tabs.Trigger must stand inside <Tabs>". Otherwise people search for a long time.' } }
        ]
      },
      {
        title: 'Controlled and uncontrolled',
        body: [
          { word: ['Uncontrolled', '`<Tabs defaultValue="info">`: the component remembers for itself. Convenient in most cases.'] },
          { word: ['Controlled', '`<Tabs value={tab} onValueChange={setTab}>`: the parent decides, for example because the tab should be in the address.'] },
          'Both in one component need only two lines:',
          { lines: { title: 'Who holds the value?', lang: 'jsx', rows: [
            ['const [inner, setInner] = useState(defaultValue);', 'Our own memory.'],
            ['const active = value ?? inner;', 'If `value` is passed, it wins.'],
            ['function select(next) {', 'Called by a trigger.'],
            ['  if (next === active) return;', 'Already open: nothing to do, nothing to report.'],
            ['  if (value === undefined) setInner(next);', 'Only change our own if nobody else controls it.'],
            ['  onValueChange?.(next);', 'Report every real change.'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why not copy `value` into the state with an effect?', a: 'For one render, the two would be different. It flickers, and sooner or later they no longer match. Calculate `active` directly.' } }
        ]
      },
      {
        title: 'Say what it is: roles',
        body: [
          { word: ['Role', 'A screen reader does not see that it looks like tabs. You must say it.'] },
          { lines: { title: 'The attributes', lang: 'html', rows: [
            ['role="tablist" aria-label="Product"', 'The bar with the buttons, with a name.'],
            ['role="tab" aria-selected="true"', 'One button. Which one is active?'],
            ['aria-controls="…"', 'Which panel belongs to it.'],
            ['role="tabpanel" aria-labelledby="…"', 'The content, named after its button.']
          ] } },
          { word: ['useId', 'For the connection you need ids that are unique, even if there are two `Tabs` on the page. `useId()` gives one that is the same on the server and in the browser.'] },
          'From one id you make all the others: `id + "-tab-" + value` and `id + "-panel-" + value`.',
          { think: { q: 'Why not `Math.random()` for the ids?', a: 'The server and the browser would create different ones. When the page starts, React would report that the HTML does not match.' } }
        ]
      },
      {
        title: 'The keyboard',
        body: [
          'A role is a **promise**: whoever hears "tab" expects the arrow keys.',
          { table: { title: 'What the keys do', head: ['Key', 'Effect'], rows: [['Tab', 'into the bar, to the active tab, then on into the panel'], ['→ and ←', 'next and previous tab, in a circle'], ['Home, End', 'first and last tab']] } },
          { word: ['Roving tabindex', 'The active tab has `tabIndex={0}`, all others `-1`. So the whole bar is only **one** stop for the Tab key.'] },
          { stepper: 'keys' },
          { lines: { title: 'One handler on the bar', lang: 'jsx', rows: [
            ["const tabs = [...e.currentTarget.querySelectorAll('[role=\"tab\"]')];", 'All buttons, in the order on the page.'],
            ['const i = tabs.indexOf(document.activeElement);', 'Where are we?'],
            ["const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];", 'Where to?'],
            ['if (next === undefined) return;', 'A different key. Do nothing.'],
            ['e.preventDefault();', 'So that Home does not scroll the page.'],
            ['tabs.at(next % tabs.length).focus();', '`at(-1)` is the last one. So the circle works in both directions.']
          ] } },
          { think: { q: 'Should the tab open as soon as it gets the focus?', a: 'If the content is there at once: yes. If something has to be loaded first: better only with Enter or Space. Otherwise, wandering through starts one request after the other.' } }
        ]
      },
      {
        title: 'Hide the panels or remove them?',
        body: [
          { table: { title: 'Two ways', head: ['', 'Hide with `hidden`', 'Do not render'], rows: [['A half-filled form', 'remains', 'is gone'], ['Memory and first render', 'more', 'less'], ['Good for', 'small contents', 'heavy contents, such as maps']] } },
          'A good default: render and hide. Nobody loses typed text by looking at another tab. For heavy contents you offer a prop, for example `lazy`.',
          { demo: 1 },
          { think: { q: 'Is there a third way?', a: 'Yes: `<Activity mode="hidden">` in React 19.2. The state remains, but effects are cleaned up while it is hidden.' } }
        ]
      },
      {
        title: 'Why Tabs.List and not only TabsList?',
        body: [
          '`Tabs.List = List` is an ordinary assignment. A function in JavaScript is also an object, so you can hang properties on it. JSX understands the dot: `<Tabs.List>` means "the component in the property `List` of `Tabs`".',
          { table: { title: 'Two spellings', head: ['', '`<Tabs.List>`', '`<TabsList>`'], rows: [
            ['Importing', 'one name', 'each part by itself'],
            ['Belongs together?', 'visible at first glance', 'only by the name'],
            ['Suggestions of the editor', 'type `Tabs.` and see all parts', 'search in the file'],
            ['Unused parts', 'stay in the bundle', 'can be removed'],
            ['Server Components (Next.js)', '**fails** if `Tabs` comes from a client file', 'works']
          ] } },
          'The last row costs people hours. In Next.js, a Server Component gets only a **reference** to a client file, not the real function. React cannot look inside this reference, so `Tabs.List` is `undefined`. The message then says that you cannot access `.List` on the server.',
          'A good library therefore offers both: single exports, and the dot spelling for convenience.',
          { think: { q: 'Would `Tabs` still work if somebody renamed the import: `import { Tabs as Reiter }`?', a: 'Yes: `<Reiter.List>`. The parts hang on the function and not on the name.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Do not build it yourself in a project', body: [
        'Libraries such as Radix, React Aria or Base UI have solved this, including right-to-left and touch. They have exactly this interface. In the interview you show that you understand what is inside.'
      ] },
      { title: 'The active tab in the address', body: [
        'With the controlled version it is easy: `value` comes from `?tab=reviews`, and `onValueChange` changes the address. Then a link leads directly to the right tab.'
      ] },
      { title: 'Tabs or links?', body: [
        'If each "tab" is a page of its own with its own address, take links in a `<nav>`, with `aria-current="page"`. The roles for tabs would be wrong there.'
      ] },
      { title: 'Vertical tabs', body: [
        'Then add `aria-orientation="vertical"` and use the up and down arrows.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'Tabs.jsx', lang: 'jsx', src: "const TabsContext = createContext(null);\n\nfunction useTabs() {\n  const tabs = useContext(TabsContext);\n  if (!tabs) throw new Error('This part must stand inside <Tabs>');\n  return tabs;\n}\n\nfunction Tabs({ value, defaultValue, onValueChange, children }) {\n  const id = useId();\n  const [inner, setInner] = useState(defaultValue);\n  const active = value ?? inner;\n\n  function select(next) {\n    if (next === active) return;\n    if (value === undefined) setInner(next);\n    onValueChange?.(next);\n  }\n  return <TabsContext value={{ id, active, select }}>{children}</TabsContext>;\n}\n\nfunction List({ label, children }) {\n  function move(e) {\n    const tabs = [...e.currentTarget.querySelectorAll('[role=\"tab\"]')];\n    const i = tabs.indexOf(document.activeElement);\n    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];\n    if (next === undefined) return;\n    e.preventDefault();\n    tabs.at(next % tabs.length).focus();\n  }\n  return <div role=\"tablist\" aria-label={label} onKeyDown={move}>{children}</div>;\n}\n\nfunction Trigger({ value, children }) {\n  const { id, active, select } = useTabs();\n  const isActive = active === value;\n  return (\n    <button\n      type=\"button\"\n      role=\"tab\"\n      id={id + '-tab-' + value}\n      aria-controls={id + '-panel-' + value}\n      aria-selected={isActive}\n      tabIndex={isActive ? 0 : -1}\n      onClick={() => select(value)}\n      onFocus={() => select(value)}\n    >\n      {children}\n    </button>\n  );\n}\n\nfunction Panel({ value, children }) {\n  const { id, active } = useTabs();\n  return (\n    <div\n      role=\"tabpanel\"\n      id={id + '-panel-' + value}\n      aria-labelledby={id + '-tab-' + value}\n      hidden={active !== value}\n      tabIndex={0}\n    >\n      {children}\n    </div>\n  );\n}\n\nTabs.List = List;\nTabs.Trigger = Trigger;\nTabs.Panel = Panel;", notes: [
        '**`Tabs.List = List`** only ties the parts to one name. Separate exports work just as well.',
        '**`onFocus`** opens the tab at once. Leave it out if the content has to be loaded.',
        '**`tabIndex={0}` on the panel:** so that people with a keyboard can also reach a panel that contains only text.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A list of settings is the simpler interface.', right: 'Until the first special wish. Offer parts.' },
      { wrong: 'Handing props down with `cloneElement`.', right: 'Reaches only direct children. Take a context.' },
      { wrong: 'Copying `value` into the state with an effect.', right: 'Calculate: `value ?? inner`.' },
      { wrong: 'Every tab is reachable with the Tab key.', right: 'The bar is one stop. The arrows move inside it.' },
      { wrong: '`role="tab"` alone makes it accessible.', right: 'You must also build the keys and the connections.' }
    ],
    say: [
      'I would offer parts: Tabs holds the state, List, Trigger and Panel are arranged by the user. Then a badge or a line is simply JSX, and not a new prop.',
      'The parts share the active value through a context, so they work at any depth. If `value` is passed, the parent controls it, otherwise my own state does. I report every change.',
      'For accessibility: the roles tablist, tab and tabpanel, ids from useId, one stop for the Tab key, and arrows, Home and End inside. In a project I would wrap Radix or React Aria.'
    ],
    follow: [
      ['Is the context value new at every render?', 'Yes, but a change of tab concerns almost all parts anyway. If heavy panels render without need, use `useMemo`.'],
      ['How would you allow a trigger that is a link?', 'With an `asChild` prop as in Radix, or with a hook `useTabTrigger(value)` that returns the props.'],
      ['How do you test it?', 'Through roles: `getByRole(\'tab\', { name: \'Reviews\' })`, arrow key, then check `aria-selected` and the visible panel.'],
      ['What else can you build like this?', 'Accordion, menu, dialog, select: everything that consists of several parts with common state.']
    ],
    quiz: [
      ['Which HTML elements are a model for compound components?', '`<select>` and `<option>`.'],
      ['Why context instead of `cloneElement`?', 'It also reaches nested parts.'],
      ['What does `value ?? inner` do?', 'It takes the value of the parent if there is one, otherwise our own.'],
      ['How many tabs of a bar can be reached with the Tab key?', 'One, the active one.'],
      ['What does `aria-controls` connect?', 'The button with its panel.'],
      ['Why hide panels instead of removing them?', 'So that typed text is not lost.']
    ],
    takeaways: [
      'First design the use, then build it.',
      'Parts instead of settings, connected by a context.',
      'Controlled and uncontrolled with `value ?? inner`.',
      'A role promises keys. Keep the promise.',
      'In projects, wrap a proven library.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 200', title: 'Four parts, one state',
        desc: 'Tabs holds the active value. Inside: a list with two triggers, and two panels. The second panel is hidden.',
        caption: 'Only Tabs has state. The others read it.',
        svg: `${B(8, 8, 344, 184, 'f-blue', '')}${T(20, 28, 'Tabs: active = "info"', 'd-bold')}${B(24, 40, 312, 58, 'f-grey', '')}${T(34, 56, 'List', 'd-dim d-small d-text')}${B(76, 48, 120, 42, 'f-green', 'Information', 'Trigger')}${B(204, 48, 120, 42, 'f-grey', 'Reviews', 'Trigger')}${B(24, 110, 150, 70, 'f-green', 'A blue pen', 'Panel "info"')}${B(186, 110, 150, 70, 'f-grey d-dash', 'hidden', 'Panel "reviews"')}`
      }
    ],
    steppers: [
      {
        id: 'keys', viewBox: '0 0 360 150', title: 'Through the bar with the keyboard',
        desc: 'Tab goes to the active tab. Arrow right to the second. End to the last. Arrow right again to the first.',
        svg: frames([
          ['Tab key: the focus goes to the active tab, not simply to the first one.', `${B(8, 30, 108, 46, 'f-green', 'Info', 'tabIndex 0')}${B(126, 30, 108, 46, 'f-grey', 'Reviews', '-1')}${B(244, 30, 108, 46, 'f-grey', 'Shipping', '-1')}${T(8, 116, 'Tab', 'd-bold')}`],
          ['Arrow right: the next one. It now has tabIndex 0.', `${B(8, 30, 108, 46, 'f-grey', 'Info', '-1')}${B(126, 30, 108, 46, 'f-green', 'Reviews', 'tabIndex 0')}${B(244, 30, 108, 46, 'f-grey', 'Shipping', '-1')}${T(8, 116, 'Arrow right', 'd-bold')}`],
          ['End: directly to the last one.', `${B(8, 30, 108, 46, 'f-grey', 'Info', '-1')}${B(126, 30, 108, 46, 'f-grey', 'Reviews', '-1')}${B(244, 30, 108, 46, 'f-green', 'Shipping', 'tabIndex 0')}${T(8, 116, 'End', 'd-bold')}`],
          ['Arrow right at the end: round to the first one.', `${B(8, 30, 108, 46, 'f-green', 'Info', 'tabIndex 0')}${B(126, 30, 108, 46, 'f-grey', 'Reviews', '-1')}${B(244, 30, 108, 46, 'f-grey', 'Shipping', '-1')}${T(8, 116, 'Arrow right', 'd-bold')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Who is in control?',
        intro: 'What happens at a click on "Reviews", depending on the props?',
        markup: `<div class="demo-controls"><label>Props <select class="ct-s"><option value="0">defaultValue="info"</option><option value="1">value={tab} onValueChange={setTab}</option><option value="2">value="info" without onValueChange</option></select></label><button type="button" class="ct-c">Click on Reviews</button></div><div class="demo-stage"><p>Active: <b class="ct-a"></b></p></div><p class="demo-readout ct-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const reset = () => { G.put($('.ct-a'), 'info'); G.put($('.ct-r'), 'Press the button.'); };
          $('.ct-s').addEventListener('change', reset);
          $('.ct-c').addEventListener('click', () => { const v = $('.ct-s').value; G.put($('.ct-a'), v === '2' ? 'info' : 'reviews'); G.put($('.ct-r'), ['Uncontrolled: the component changes its own state.', 'Controlled: it only reports. The parent sets the new value.', 'Controlled, but nobody reacts. The tab is stuck. This is a frequent mistake.'][v]); });
          reset();
        },
        read: 'The third case is the one that people search for a long time.'
      },
      {
        title: 'Real tabs for trying out',
        intro: 'Click into the bar, then use the arrow keys, Home and End.',
        markup: `<div role="tablist" aria-label="Product" class="rt-l demo-controls"><button type="button" role="tab" id="rt-t0" aria-controls="rt-p">Information</button><button type="button" role="tab" id="rt-t1" aria-controls="rt-p">Reviews</button><button type="button" role="tab" id="rt-t2" aria-controls="rt-p">Shipping</button></div><div class="demo-stage" role="tabpanel" id="rt-p" tabindex="0"></div><p class="demo-readout rt-r" aria-live="polite"></p>`,
        css: `[data-demo] .rt-l [aria-selected="true"] { outline: 2px solid var(--accent); }`,
        js(root, G) {
          const tabs = [...root.querySelectorAll('[role="tab"]')], panel = root.querySelector('[role="tabpanel"]'), C = ['A blue pen.', 'Three reviews, 4.5 stars.', 'Two to four days.'];
          function open(i) { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); panel.textContent = C[i]; panel.setAttribute('aria-labelledby', tabs[i].id); }
          tabs.forEach((t, i) => { t.addEventListener('click', () => open(i)); t.addEventListener('focus', () => open(i)); });
          root.querySelector('[role="tablist"]').addEventListener('keydown', e => { const i = tabs.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key]; if (n === undefined) return; e.preventDefault(); tabs.at(n % tabs.length).focus(); G.put(root.querySelector('.rt-r'), e.key + ': now on ' + document.activeElement.textContent); });
          open(0); G.put(root.querySelector('.rt-r'), 'The bar is one stop for the Tab key.');
        },
        read: 'Press Tab once more: you are in the panel, not on the next tab.'
      }
    ],
    prereqs: [['react-context-rerenders', 'sharing a value with parts below'], ['controlled-vs-uncontrolled', 'who holds the value'], ['tabs-widget', 'simple tabs with the keyboard']],
    related: ['tabs-widget', 'controlled-vs-uncontrolled', 'component-api-design', 'design-system-component-library', 'react-19-2-activity-compiler', 'hoc-render-props'],
    staff: [
      'Compare building with adopting Radix or React Aria, and keep a wrapper of your own so that the choice can change.',
      'If each tab has an address of its own, it is navigation: use links with `aria-current`.',
      'Let the pieces report wrong use in development, and pass unknown props on to the element.',
      'Export single names next to the dot spelling, because server components cannot look inside a client reference.'
    ],
    sources: [
      ['W3C ARIA Authoring Practices: Tabs Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/'],
      ['React Docs: useId', 'https://react.dev/reference/react/useId'],
      ['React Docs: cloneElement', 'https://react.dev/reference/react/cloneElement'],
      ['React Docs: Activity', 'https://react.dev/reference/react/Activity']
    ],
    portal: { good: ['Share the active tab through context and not `cloneElement`, and support `value` with `onValueChange` as well as `defaultValue`.', 'Use `tablist`, `tab` and `tabpanel`, ids from `useId`, one stop for the Tab key, and arrows, Home and End inside the group.'], code: { lang: 'jsx', tags: ['react', 'patterns', 'accessibility'], src: '<button type="button" role="tab" aria-selected={isActive}\n  aria-controls={panelId} tabIndex={isActive ? 0 : -1} onClick={() => select(value)} />' } },
  });
})();
