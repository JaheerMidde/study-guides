(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('component-api-design', {
    schema: 3,
    id: 'component-api-design',
    track: 'lld',
    order: 4,
    level: 'Medium',
    title: 'Design a reusable component API: controlled and uncontrolled, compound and headless',
    concepts: ['low-level design', 'component api', 'react', 'design systems', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a component that other teams like to use: easy in the simple case, flexible in the unusual one, and changeable later.',
    ask: ['With what do you **begin**: with the code, or with the use?', 'What do **controlled** and **uncontrolled** mean, and do you support both?', 'What are **compound** and **headless** components for?', 'How do you prevent it from getting a **new prop** each week?', 'How do you change it later without **breaking** anything for others?'],
    plain: 'You are to build a component for choosing one of several options, and five teams will use it. The inside is quickly written. The difficult question is: **which props does it have?** This cannot easily be changed later.',
    start: {
      know: 'You have written components with props and know `value` and `onChange` from inputs.',
      need: 'Until now you were usually the only user of your components. Here others use it who never read your code. All they see are the props. That is the **API** of your component.'
    },
    words: [
      ['API of a component', 'Its props, its parts, and how it behaves.'], ['Controlled', 'The parent holds the value.'], ['Uncontrolled', 'The component remembers the value itself.'], ['Compound component', 'Several parts that belong together, like `select` and `option`.'], ['Headless', 'Behaviour without any look.'], ['Prop explosion', 'More and more props for each special wish.'], ['Impossible state', 'A combination that makes no sense, for example large and small.'], ['Pass through', 'Handing unknown props on to the real element.'], ['Native element', 'Something the browser already has, for example a radio button.'], ['Deprecated', 'Still works, but will be removed.'], ['Codemod', 'A script that changes the code of all users.']
    ],
    big: [
      { figure: 'levels' },
      { ordered: ['Write down how it is **used**, for three real cases.', 'Decide who owns the value.', 'Offer parts instead of switches.', 'Build on what the browser can already do.', 'Behave like a normal element.', 'Plan how a prop can disappear again.'] }
    ],
    lesson: [
      {
        title: 'Begin with the use',
        body: [
          { word: ['API of a component', 'Before you build the inside, write three uses, as if the component already existed:'] },
          { lines: { title: 'three real cases', lang: 'jsx', rows: [
            ['// 1. simple: one line per option', 'The first case: someone needs a simple choice.'],
            ['<Choice name="size" defaultValue="m">', 'A name for the form and a starting value. The component manages the rest itself.'],
            ['  <Choice.Option value="s">Small</Choice.Option>', 'One line per option. `value` is what is sent, and the text is what people read.'],
            ['  <Choice.Option value="m">Medium</Choice.Option>', 'The second option.'],
            ['</Choice>', ''],
            ['// 2. the page wants to decide', 'The second case.'],
            ['<Choice value={size} onValueChange={setSize}>…</Choice>', 'The page holds the value itself and hears about every change. This is called controlled.'],
            ['// 3. unusual: a picture and a price in it', 'The third case.'],
            ['<Choice.Option value="m"><img src="m.png" alt="" /> Medium, ₹200</Choice.Option>', 'Any content may stand inside an option. So nobody has to ask you for a new prop `imageUrl`.']
          ] } },
          'Show this to two people from the other teams and ask: "What would you expect here?" Changing it now takes a minute. In half a year it takes weeks.',
          { think: { q: 'Which of the three cases must be the shortest?', a: 'The most frequent one, that is the simple one. The unusual one may be longer. It only has to be **possible**, without anybody asking you.' } }
        ]
      },
      {
        title: 'Who owns the value?',
        body: [
          { word: ['Uncontrolled', '`defaultValue="m"`: the component remembers itself what is chosen. Convenient in simple forms.'] },
          { word: ['Controlled', '`value={size}`: the page has the value. If it does not change it, nothing changes, even if someone clicks.'] },
          'Good components can do **both**. A small hook does it:',
          { lines: { title: 'useOwnOrGiven', lang: 'jsx', rows: [
            ['function useOwnOrGiven({ value, defaultValue, onValueChange }) {', 'The three props that every such component has.'],
            ['  const [own, setOwn] = useState(defaultValue);', 'In case we remember it ourselves.'],
            ['  const given = value !== undefined;', 'Does the page decide?'],
            ['  const current = given ? value : own;', 'This is what is shown.'],
            ['  function set(next) {', 'Called when someone chooses something.'],
            ['    if (!given) setOwn(next);', 'Only change our own.'],
            ['    onValueChange?.(next);', 'Tell it in both cases.'],
            ['  }', 'The end of `function set(next)`.'],
            ['  return [current, set];', 'Used exactly like `useState`.'],
            ['}', 'The end of `function useOwnOrGiven({ value, defaultVal …`.']
          ] } },
          { demo: 0 },
          'Agree on what "nothing chosen" is: `null`. For `undefined` means "you remember it".',
          { think: { q: 'Why `onValueChange` and not `onChange`?', a: 'People expect an **event** from `onChange`. Here they get the value directly. Another name prevents `event.target.value` from being written.' } }
        ]
      },
      {
        title: 'Parts instead of switches',
        body: [
          { word: ['Prop explosion', 'The easiest way at first: `options={[…]}`. Then the wishes come: `withIcon`, `iconRight`, `showPrice`, `priceColor`, `renderLabel` …'] },
          { word: ['Compound component', 'With parts, nobody has to ask you. What is in the option is decided by the one who uses it, just as with `select` and `option` in HTML.'] },
          { stepper: 'grow' },
          'The parts find each other through a context: `Choice` puts the chosen value into it, `Choice.Option` reads it.',
          { word: ['Impossible state', 'And if you do need a switch: `size="s" | "m" | "l"` and not `isSmall` and `isLarge`. With two switches someone will set both.'] },
          { think: { q: 'When is `options={[…]}` the better choice?', a: 'When it is always the same, simple text, for example a list of countries from the server. You can offer it in addition, built on the same parts.' } }
        ]
      },
      {
        title: 'Judge an API: seven questions',
        body: [
          'Before you publish a component, go through this list. In the interview you can use it to judge a given API, a frequent task: "What do you think of these props?"',
          { table: { title: 'Seven questions', head: ['Question', 'Bad', 'Good'], rows: [
            ['Does the simplest case need one line?', 'six required props', 'one or two'],
            ['Are there switches that contradict each other?', '`primary` and `danger` and `ghost`', '`kind="danger"`'],
            ['Is a name positive?', '`disableClose={false}`', '`closable`'],
            ['Is it called like in the browser?', '`isDisabled`, `onPress`', '`disabled`, `onClick`'],
            ['Can you put anything in?', '`title="…"` only text', '`children`'],
            ['Does it know too much?', '`user={user}`', '`name`, `photo`'],
            ['Can you get at the element?', 'no `ref`, no `className`', 'both are passed on']
          ] } },
          { play: { id: 'states', title: 'Try it: how many states are possible?', task: 'Add a fourth switch. How many of the combinations make sense?', js: "const switches = ['primary', 'danger', 'ghost'];\nconst all = 2 ** switches.length;\nconst combos = Array.from({ length: all }, (_, i) => switches.filter((_, bit) => i & (1 << bit)));\nconst sensible = combos.filter(c => c.length <= 1);\nconsole.log('with switches:', all, 'combinations, of which', all - sensible.length, 'contradict themselves:');\nconsole.log(combos.filter(c => c.length > 1).map(c => c.join('+')).join(', '));\nconsole.log('with kind=\"…\":', sensible.length, 'values, none of them is nonsense');" } },
          'What should happen with `<Button primary danger>`? Anyone who wrote the component has to decide it, and everybody else has to guess. With one prop `kind` the question does not arise.',
          'The sixth question deserves an example. `<Avatar user={user} />` looks short. But now the component only works with your `user` object. For a company, a guest or a test one has to build a fake user. `<Avatar name="Asha" photo="…" />` works for everybody.',
          { think: { q: 'When is a whole object as a prop right after all?', a: 'If the component belongs to exactly this thing and shows most of it, for example `<OrderDetails order={order} />`. For small, general components take single values.' } }
        ]
      },
      {
        title: 'Take what the browser has',
        body: [
          { word: ['Native element', 'Inside each option there is a real `<input type="radio">`. It may be hidden for the eye, but it is there.'] },
          { play: { id: 'native', title: 'Try it: what does a real radio button do by itself?', height: 230, html: "<style>\n  fieldset { border: 1px solid #888; border-radius: 8px; }\n  label { display: inline-block; padding: 8px 12px; margin: 4px; border: 2px solid #888; border-radius: 8px; }\n  label:has(input:checked) { border-color: seagreen; background: #2e8b5733; }\n  label:has(input:focus-visible) { outline: 3px solid orange; }\n  input { position: absolute; opacity: 0; }\n</style>\n<form>\n  <fieldset>\n    <legend>Size</legend>\n    <label><input type=\"radio\" name=\"size\" value=\"s\"> Small</label>\n    <label><input type=\"radio\" name=\"size\" value=\"m\" checked> Medium</label>\n    <label><input type=\"radio\" name=\"size\" value=\"l\"> Large</label>\n  </fieldset>\n</form>", task: 'Click into the frame, press Tab, and then the arrow keys. We have not written a single line of JavaScript for this.' } },
          'You get for free: arrow keys, Tab, a value in the form, the message for screen readers, and `:checked` for the look. With `<div onClick>` you would have to rebuild all of this, and something would be missing.',
          { think: { q: 'Why `opacity: 0` and not `display: none` for the radio button?', a: 'With `display: none` it can no longer be reached with the keyboard, and screen readers do not see it.' } }
        ]
      },
      {
        title: 'Be a good neighbour',
        body: [
          { word: ['Pass through', 'People expect that `className`, `id`, `aria-label`, `data-test` and `ref` simply work. So hand everything unknown on:'] },
          { code: { label: 'pass on', lang: 'jsx', src: "function Option({ value, children, className, onChange, ...rest }) {\n  …\n  <input type=\"radio\" {...rest} onChange={event => {\n    onChange?.(event);                              // first the one who uses it\n    if (!event.defaultPrevented) choose(value);     // and it may say no\n  }} />\n}" } },
          { word: ['Headless', 'Some teams want the behaviour, but a completely different look. For them you can offer the hook alone, without any HTML. There are finished libraries for this, for example Radix or React Aria.'] },
          'Build the levels **on each other**: the hook, on it the parts, on these the finished variant. Then a mistake is corrected once.',
          { think: { q: 'A component does not pass on `aria-describedby`. Who notices it?', a: 'First nobody, then someone with a screen reader who does not hear the error message. So have one test: do all foreign props arrive?' } }
        ]
      },
      {
        title: 'Saying goodbye to a prop',
        body: [
          { word: ['Deprecated', 'You want to rename `isBig` to `size="l"`, and it is used in 140 places. Never simply delete it.'] },
          { ordered: ['Add the new one, the old one goes on working.', 'Warn once in development, **with the way out**: "`isBig` will be removed. Use `size="l"`."', 'Offer a script that changes it, and count how many places are left.', 'Remove it only in the next big version.'] },
          { word: ['Codemod', 'Such a script reads the code of the teams and rewrites it. What takes you two hours saves five teams a day each.'] },
          { demo: 1 },
          'So the best protection is: **add few props**. Each one stays for years. If someone wishes for one, ask first: does it already work with the parts?',
          { think: { q: 'A team needs something special by tomorrow. What do you do?', a: 'Show them how to do it with the parts or the hook, in their own code. If three teams need the same thing, it belongs in the component.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A function as content', body: [
        'If the content has to know whether it is chosen: `{({ checked }) => checked ? <b>Medium</b> : \'Medium\'}`. Often it is enough to set `data-checked` on the element. Then CSS alone can do it.'
      ] },
      { title: 'Changing in the middle', body: [
        'If `value` is first `undefined` and then a text (because the data is still loading), the component changes its owner in the middle. Warn about it in development. Right would be `value={data?.size ?? null}`.'
      ] },
      { title: 'Types help', body: [
        'With TypeScript the editor shows which props exist, and `size` accepts only three words. For many people this is the documentation they really read.'
      ] },
      { title: 'With Server Components', body: [
        'The component needs state, so `"use client"` belongs in its file. The content of the options may still come from the server, because it is handed in as `children`.'
      ] }
    ],
    walk: [
      'The whole component. First the hook, then the group, then the option:',
      { code: { label: 'Choice.jsx', lang: 'jsx', src: "function useOwnOrGiven({ value, defaultValue, onValueChange }) {\n  const [own, setOwn] = useState(defaultValue);\n  const given = value !== undefined;\n  const current = given ? value : own;\n  function set(next) {\n    if (!given) setOwn(next);\n    if (next !== current) onValueChange?.(next);\n  }\n  return [current, set];\n}\n\nconst ChoiceContext = createContext(null);\n\nexport function Choice({ value, defaultValue = null, onValueChange, name, children, ...rest }) {\n  const [chosen, choose] = useOwnOrGiven({ value, defaultValue, onValueChange });\n  const id = useId();\n  return (\n    <ChoiceContext value={{ chosen, choose, name: name ?? id }}>\n      <div role=\"radiogroup\" {...rest}>{children}</div>\n    </ChoiceContext>\n  );\n}\n\nfunction Option({ value, children, className, onChange, ...rest }) {\n  const group = useContext(ChoiceContext);\n  if (!group) throw new Error('<Choice.Option> has to be inside a <Choice>');\n  const checked = group.chosen === value;\n  return (\n    <label className={className} data-checked={checked || undefined}>\n      <input\n        {...rest}\n        type=\"radio\"\n        name={group.name}\n        value={value}\n        checked={checked}\n        onChange={event => {\n          onChange?.(event);\n          if (!event.defaultPrevented) group.choose(value);\n        }}\n      />\n      {children}\n    </label>\n  );\n}\nChoice.Option = Option;" } },
      { lines: { title: 'The decisions', lang: 'jsx', rows: [
        ['given = value !== undefined', 'Both ways, controlled and uncontrolled.'],
        ['name: name ?? id', 'Without a name the group still belongs together.'],
        ['throw new Error(…)', 'Used wrongly? An error that says what to do.'],
        ['{...rest} before type and checked', 'Foreign props arrive, but cannot destroy the radio button.'],
        ['data-checked', 'A handle for CSS, without another prop.']
      ] } },
      { code: { label: 'use', lang: 'jsx', src: "export function Order() {\n  const [size, setSize] = useState('m');\n  return (\n    <>\n      <Choice value={size} onValueChange={setSize} aria-label=\"Size\">\n        <Choice.Option value=\"s\">Small</Choice.Option>\n        <Choice.Option value=\"m\">Medium, <b>₹200</b></Choice.Option>\n        <Choice.Option value=\"l\" disabled>Large, sold out</Choice.Option>\n      </Choice>\n      <p>Chosen: {size}</p>\n    </>\n  );\n}" } },
      '`disabled` was never mentioned in our component. It works because we pass on what we do not know.'
    ],
    mistakes: [
      { wrong: 'Beginning with the inside.', right: 'First write three uses.' },
      { wrong: '`onChange` that gives a value.', right: '`onValueChange`. `onChange` gives an event.' },
      { wrong: '`isBig` and `isSmall`', right: '`size` with several values.' },
      { wrong: 'A `<div>` with `onClick`.', right: 'A real radio button, hidden only for the eye.' },
      { wrong: 'Swallowing `ref` and `className`.', right: 'Pass on everything that you do not need yourself.' },
      { wrong: 'Simply deleting a prop.', right: 'Add the new one, warn, offer a script, then remove.' }
    ],
    say: [
      'I first write down how it is used, with three real cases. The simple one should be short, and the unusual one possible without a new prop.',
      'I support both owners: defaultValue, and the component remembers, or value with onValueChange, and the page decides.',
      'For the look I offer parts and content in place of switches. Underneath there is a native element, so keyboard, forms and screen readers work by themselves.',
      'I pass on ref, className and the rest. And when a prop has to go, there is a warning with the way out, a script and a new big version.'
    ],
    follow: [
      ['Compound or headless, how do you decide?', 'If the look is about the same everywhere, compound parts. If each team has its own design, headless. Both together, one built on the other, is often best.'],
      ['How do you test such a component?', 'From outside: with the keyboard, controlled and uncontrolled, in a form, and whether foreign props and the ref arrive.'],
      ['Would you build it yourself at all?', 'For simple things on native elements, yes. For menus and comboboxes I take a finished headless library, because the keyboard and screen readers are a lot of work.'],
      ['How do you know that the API is good?', 'If people use it correctly without asking, and if nobody copies it in order to change something.'],
      ['What do you look at when you judge the props of a component?', 'Is the simple case short? Do switches contradict each other? Are the names like in the browser? Does it accept `children`, `className` and `ref`? Does it know only what it needs?']
    ],
    quiz: [
      ['With what do you begin?', 'With three real uses.'],
      ['What does `value !== undefined` tell you?', 'The page holds the value: controlled.'],
      ['What do parts prevent?', 'A new prop for each special wish.'],
      ['Why a real radio button?', 'Keyboard, form, screen reader and `:checked` for free.'],
      ['What happens to unknown props?', 'They are passed on to the real element.'],
      ['How does a prop disappear?', 'New one beside it, warning, script, removal in a big version.'],
      ['Why is `kind="danger"` better than `danger` as a switch?', 'Only one value is possible at a time. With several switches contradictions arise.']
    ],
    takeaways: [
      'First the use, then the code.',
      'Support both owners.',
      'Parts instead of switches.',
      'Build on native elements.',
      'Each prop stays for years.'
    ],
    figures: [
      {
        id: 'levels', viewBox: '0 0 360 200', title: 'Three levels, one built on the other',
        desc: 'At the bottom the hook with behaviour, on it the parts, on top the finished variant.',
        caption: 'Most people take the top level. Anyone who needs more goes one level down.',
        svg: `${B(60, 8, 240, 48, 'f-green', 'finished variant', 'one line, for most people')}${B(34, 70, 292, 48, 'f-blue', 'parts', 'Choice and Choice.Option')}${B(8, 132, 344, 48, 'f-yellow', 'hook', 'only behaviour, no look')}`
      }
    ],
    steppers: [
      {
        id: 'grow', viewBox: '0 0 360 190', title: 'Wishes come, props grow',
        desc: 'With switches: options, then icon, iconRight, price, priceColor. With parts: always the same two parts.',
        svg: frames([[1, 'At the beginning there is one prop, and both versions look good.'], [2, 'A team would like an icon.'], [4, 'Then on the right. Then a price. Each time you have to change something.'], [6, 'After a year nobody knows any more which props go together. With parts you did not have to do anything.']].map(([n, t]) => [t, `${T(84, 18, 'with switches', 'd-dim d-small d-mid')}${['options', 'icon', 'iconRight', 'price', 'priceColor', 'render'].slice(0, n).map((s, i) => B(6 + (i % 2) * 80, 28 + Math.floor(i / 2) * 50, 76, 42, n > 2 ? 'f-red' : 'f-yellow', '') + T(44 + (i % 2) * 80, 53 + Math.floor(i / 2) * 50, s, 'd-text d-small d-mid')).join('')}${T(272, 18, 'with parts', 'd-dim d-small d-mid')}${B(200, 28, 144, 42, 'f-green', 'Choice')}${B(200, 78, 144, 42, 'f-green', 'Choice.Option')}`]))
      }
    ],
    demos: [
      {
        title: 'Who has the last word?',
        intro: 'Choose a mode and then a size.',
        markup: `<div class="demo-controls"><label>Mode <select class="lw-m"><option value="0">uncontrolled: defaultValue</option><option value="1">controlled: value and onValueChange</option><option value="2">controlled, but the page does not react</option></select></label></div><div class="demo-stage"><button type="button" data-s="S">S</button> <button type="button" data-s="M">M</button> <button type="button" data-s="L">L</button><p>shown: <b class="lw-v">M</b></p></div><p class="demo-readout lw-r" aria-live="polite">Click on a size.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let v = 'M';
          for (const b of root.querySelectorAll('[data-s]')) b.addEventListener('click', () => { const m = +$('.lw-m').value, s = b.dataset.s; if (m < 2) v = s; G.put($('.lw-v'), v); G.put($('.lw-r'), m === 0 ? 'The component has remembered ' + s + ' itself. The page did not have to do anything.' : m === 1 ? 'It reported ' + s + ', and the page has set value to it.' : 'It reported ' + s + ', but value stayed ' + v + '. So nothing changes. That is right: the page decides.'); });
          $('.lw-m').addEventListener('change', () => { v = 'M'; G.put($('.lw-v'), v); G.put($('.lw-r'), 'Click on a size.'); });
        },
        read: 'The third mode is the best test for a controlled component.'
      },
      {
        title: 'Goodbye, isBig',
        intro: 'Carry out the steps in order. The prop is used in 140 places.',
        markup: `<div class="demo-controls"><button type="button" class="gb-n">Next step</button><button type="button" class="gb-x">Simply delete it</button></div><div class="demo-stage"><p>places with isBig: <b class="gb-c">140</b></p><p>broken: <b class="gb-b">0</b></p></div><p class="demo-readout gb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const S = [[140, 'size is there in addition. isBig goes on working.'], [96, 'A warning in development says what to write instead. Some change it at once.'], [7, 'The script has changed most of them. Seven are too unusual, you write to those teams.'], [0, 'Nobody uses it any more. In the next big version it is removed.']]; let at = 0, gone = false;
          const put = (c, b, t) => { G.put($('.gb-c'), c); G.put($('.gb-b'), b); G.put($('.gb-r'), t); };
          $('.gb-n').addEventListener('click', () => { if (gone || at >= S.length) { at = 0; gone = false; put(140, 0, 'From the beginning.'); return; } put(S[at][0], 0, S[at][1]); at++; });
          $('.gb-x').addEventListener('click', () => { const left = at ? S[at - 1][0] : 140; gone = true; put(left, left, left ? left + ' places look different after the next update, without any error message.' : 'Now you may. Nobody notices it.'); });
        },
        read: 'The numbers are invented. The order is not.'
      }
    ],
    prereqs: [['react-basics', 'components, props and state'], ['tabs-compound-components', 'parts that talk through a context'], ['html-forms', 'what a form does by itself']],
    related: ['tabs-compound-components', 'solid-patterns', 'html-forms', 'accessibility-basics', 'state-store-design'],
    staff: [
      'Write down what it does not do.',
      'Search for copies, and learn from them.',
      'Count a changed focus as a breaking change.',
      'Behaviour from a library, names from you.'
    ],
    sources: [
      ['React: Sharing state between components', 'https://react.dev/learn/sharing-state-between-components'],
      ['React: input, controlled and uncontrolled', 'https://react.dev/reference/react-dom/components/input'],
      ['W3C ARIA patterns: Radio group', 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/'],
      ['MDN: input type="radio"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio'],
      ['Radix Primitives: Composition', 'https://www.radix-ui.com/primitives/docs/guides/composition'],
      ['React Aria: Quality', 'https://react-aria.adobe.com/quality']
    ],
    portal: {
      good: ['Write three real uses first. Support both owners with one hook: value given → page has the last word, else own state from defaultValue; call onValueChange in both; undefined = "you remember", null = nothing chosen. Name it onValueChange, keep onChange for events.', 'Content and parts (Choice.Option) instead of look switches; native radio underneath gives keyboard, forms, screen readers. Pass on ref/className/rest, call their handler first and respect preventDefault, useId for names. Removing a prop: beside → warn with the way out → codemod + count → big version.'],
      code: { lang: 'jsx', tags: ['component api', 'react', 'design systems'], src: "function useOwnOrGiven({ value, defaultValue, onValueChange }) {\n  const [own, setOwn] = useState(defaultValue), given = value !== undefined, current = given ? value : own;\n  const set = next => { if (!given) setOwn(next); if (next !== current) onValueChange?.(next); };\n  return [current, set];\n}\n\nconst ChoiceContext = createContext(null);\nexport function Choice({ value, defaultValue = null, onValueChange, name, children, ...rest }) {\n  const [chosen, choose] = useOwnOrGiven({ value, defaultValue, onValueChange }), id = useId();\n  return <ChoiceContext value={{ chosen, choose, name: name ?? id }}><div role=\"radiogroup\" {...rest}>{children}</div></ChoiceContext>;\n}\nChoice.Option = function Option({ value, className, children, onChange, ...rest }) {\n  const group = useContext(ChoiceContext);\n  if (!group) throw new Error('<Choice.Option> has to be inside a <Choice>');\n  const checked = group.chosen === value;\n  return <label className={className} data-checked={checked || undefined}>\n    <input {...rest} type=\"radio\" name={group.name} value={value} checked={checked}\n      onChange={e => { onChange?.(e); if (!e.defaultPrevented) group.choose(value); }} />\n    {children}\n  </label>;\n};\n// <Choice name=\"size\" defaultValue=\"m\" aria-label=\"Size\"><Choice.Option value=\"s\">Small</Choice.Option>…</Choice>" }
    }
  });
})();
