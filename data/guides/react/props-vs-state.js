(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('props-vs-state', {
    schema: 3,
    id: 'props-vs-state',
    track: 'react',
    order: 1,
    level: 'Easy',
    title: 'Props vs state, lifting state up, and keeping state where it belongs',
    concepts: ['react', 'state', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide for every value: is it a prop, is it state, or is it neither? And in which component does it belong?',
    ask: ['What is the difference between props and state in React?', 'When should you lift state up, and when should you *not*?', 'Why is copying a prop into `useState(props.value)` usually a bug?', 'How do you decide the lowest correct component to own a piece of state?'],
    plain: 'A React component has values from outside and values of its own. When do I use which?',
    start: {
      know: 'You have written a component with `useState`.',
      need: 'While you read, think of a page that you know, for example a shop. For each value on it, ask yourself: who changes it?'
    },
    words: [
      ['Props', 'Values that the parent gives to a component.'], ['State', 'Values that a component remembers and can change.'], ['Read only', 'You may use the value but not change it.'], ['Derived value', 'A value that you can calculate from others.'], ['Lifting state up', 'Moving the state to the common parent.'], ['Owner', 'The one component in which the state lives.'], ['Callback', 'A function that the parent passes, so that the child can report something.'], ['Prop drilling', 'Passing a value through many components that do not need it.'],
      ['One-way data flow', 'Data goes only from parent to child, never back or sideways.'],
      ['Default value', 'What a prop gets if the parent does not pass it.'],
      ['Spreading', 'Passing all properties of an object as single props, with three dots.']
    ],
    big: [
      'Every value on a page is one of three things:',
      { table: { title: 'Prop, state or neither?', head: ['', 'Who changes it?', 'Example'], rows: [['**Prop**', 'The parent', 'The name of a product in a card'], ['**State**', 'The component itself', 'Is the menu open?'], ['**Neither**', 'Nobody. You calculate it.', 'The number of items in a list']] } },
      'Data goes down as props. Messages go up as function calls. When this order is clear, React is easy to understand, because for each value there is exactly **one** place where it changes.',
      { figure: 'flow' }
    ],
    lesson: [
      {
        title: 'Props come from outside',
        body: [
          { word: ['One-way data flow', 'In React, values only go **down**: from a component to those that it creates. A child cannot push a value into its parent. It can only call a function that the parent has handed to it.'] },
          'Why this restriction? If something wrong is on the page, you only have to look **upwards**. In older libraries a field and the data changed each other in both directions (two-way binding). In a large app nobody could say any more who had changed a value.',
          { word: ['Props', 'Think of the parameters of a function. The caller decides them.'] },
          { word: ['Read only', 'A component must never change its props. They belong to the parent.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Price({ amount, currency }) {', 'Two props.'],
            ['  return <b>{amount} {currency}</b>;', 'Uses them.'],
            ['}', 'The end.'],
            ['<Price amount={20} currency="INR" />', 'The parent decides the values.']
          ] } },
          'When the parent passes other values, React calls the component again, and it shows the new ones. You do not have to do anything for that.',
          { think: { q: 'What happens if you write `amount = amount * 2` in the component?', a: 'You only change a local variable in this one render. The parent notices nothing, and at the next render it is gone. If you want to show the double, use a new variable.' } }
        ]
      },
      {
        title: 'Default values and passing on',
        body: [
          { word: ['Default value', 'You write it where the props are taken apart: `function Button({ size = \'medium\' })`. It is used if the parent leaves out the prop or passes `undefined`.'] },
          { lines: { title: 'When is the default used?', lang: 'jsx', rows: [
            ["function Button({ size = 'medium', children }) {", 'The default stands behind the equals sign.'],
            ['  return <button className={size}>{children}</button>;', '`children` is what stands between the tags.'],
            ['}', 'The end.'],
            ['<Button>Save</Button>', '`size` is missing: "medium".'],
            ['<Button size={undefined}>Save</Button>', 'Also "medium".'],
            ['<Button size={null}>Save</Button>', '**Not** the default. `null` is a value: "deliberately empty".']
          ] } },
          'In old code you find `Button.defaultProps = { … }`. For function components, React 19 no longer looks at it. The form above is normal JavaScript and always works.',
          'A trap: `items = []` creates a **new** list at each render if nothing is passed. If the list is in the dependencies of an effect, the effect runs every time. Then put the empty list in a constant outside of the component.',
          { word: ['Spreading', '`<input {...rest} />` passes each property of the object `rest` as a prop of its own.'] },
          { lines: { title: 'A button that can do everything a normal one can', lang: 'jsx', rows: [
            ["function Button({ size = 'medium', ...rest }) {", 'Take out `size`. `...rest` collects **all others** in an object: `onClick`, `disabled`, `aria-label` …'],
            ['  return <button className={size} {...rest} />;', 'And pass them on. `children` is among them as well.'],
            ['}', 'The end.']
          ] } },
          'The **order** decides: what stands later wins. With `<button {...rest} type="button">`, nobody can change the type. With `<button type="button" {...rest}>` they can.',
          'Do not pass on objects without looking. `<div {...user} />` puts every field of the user on the element, and the browser gets attributes that it does not know. You also no longer see in the code what the component receives.',
          { think: { q: 'Why does the component take out `size` before it passes on the rest?', a: '`size` is meant for our button only. A real `<button>` has no such attribute. With `{...props}` it would land in the HTML.' } }
        ]
      },
      {
        title: 'State belongs to the component',
        body: [
          { word: ['State', 'You need it when a value changes over time, and the page should show the change.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Panel({ title, children }) {', '`title` and `children` come from outside.'],
            ['  const [open, setOpen] = useState(false);', '`open` is state. Only this panel knows it.'],
            ['  return (', 'What should be on the page:'],
            ['    <section>', 'The frame.'],
            ['      <button onClick={() => setOpen(!open)}>{title}</button>', 'A click changes the state.'],
            ['      {open && children}', 'The content appears only when it is open.'],
            ['    </section>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          'If you use three panels, each has its own `open`. They do not know about each other.',
          { think: { q: 'Is the text in a search field a prop or state?', a: 'State. It changes while the user is typing. In which component it lives is the next question.' } }
        ]
      },
      {
        title: 'Setting state replaces, it does not merge',
        body: [
          'State can be an object. Then there is a mistake that nearly everybody makes once:',
          { play: { id: 'merge', title: 'Try it: where is the email?', task: 'Repair the second call, so that both fields are kept.', js: "// a tiny useState: the setter stores exactly what it gets\nlet form = { name: '', email: 'asha@example.com' };\nconst setForm = next => { form = typeof next === 'function' ? next(form) : next; };\n\nsetForm({ name: 'Asha' });\nconsole.log(form);\n\nform = { name: '', email: 'asha@example.com' };\nsetForm({ name: 'Asha' });           // <- repair this one\nconsole.log(form);", solution: "let form = { name: '', email: 'asha@example.com' };\nconst setForm = next => { form = typeof next === 'function' ? next(form) : next; };\n\nsetForm({ name: 'Asha' });\nconsole.log(form);\n\nform = { name: '', email: 'asha@example.com' };\nsetForm({ ...form, name: 'Asha' });\nconsole.log(form);" } },
          'The setter **replaces** the old value completely. So first copy all old fields with `...form`, and then write the new one behind them. In old class components, `this.setState` did the merging itself. That is why many people expect it.',
          { lines: { title: 'Three ways to change one field', lang: 'jsx', rows: [
            ["setForm({ name: 'Asha' });", '**Wrong.** The email is gone.'],
            ["setForm({ ...form, name: 'Asha' });", 'Right: all old fields, and then the new one.'],
            ["setForm(f => ({ ...f, name: 'Asha' }));", 'Also right, and safer. `f` is the newest state, even if several changes happen one after the other.']
          ] } },
          '`...` copies only the top level. For `user.address.city` you must copy each level on the way: `{ ...user, address: { ...user.address, city } }`. If this happens often, your state is nested too deeply. Make it flatter.',
          { think: { q: 'Would two single states not be simpler: `name` and `email`?', a: 'Often yes. Then there is nothing to merge. An object is worth it if the values belong together, for example if you send them or reset them together.' } }
        ]
      },
      {
        title: 'Calculate first',
        body: [
          { word: ['Derived value', 'It follows from props and state. So it does not need a memory of its own.'] },
          { lines: { title: 'A list with a search', lang: 'jsx', rows: [
            ["const [query, setQuery] = useState('');", 'State: what the user has typed.'],
            ['const visible = products.filter(p => p.name.includes(query));', 'Calculated at each render. It always fits.'],
            ['const count = visible.length;', 'Calculated too.']
          ] } },
          'Beginners often make a second state for `visible`. Then they have to change it at every place where `products` or `query` changes. Forget one place, and the page shows the wrong list.',
          { demo: 0 },
          { think: { q: 'You have `firstName` and `lastName` in the state. Where does the full name belong?', a: 'Nowhere in the state. `const fullName = firstName + \' \' + lastName;` in the component is enough.' } }
        ]
      },
      {
        title: 'Lifting state up',
        body: [
          'A search field and a list are two components. The field changes the text, and the list needs it. But they are siblings, and siblings cannot give each other anything.',
          { word: ['Lifting state up', 'The state moves to the nearest component that contains both.'] },
          { word: ['Owner', 'There is exactly one. All others get the value as a prop.'] },
          { figure: 'lift' },
          { lines: { title: 'The parent owns the state', lang: 'jsx', rows: [
            ['function Shop({ products }) {', 'The common parent.'],
            ["  const [query, setQuery] = useState('');", 'Here is the state now.'],
            ['  return (', 'The two children:'],
            ['    <>', 'The frame.'],
            ['      <Search value={query} onChange={setQuery} />', 'Gets the value, and a function for changing it.'],
            ['      <List products={products} query={query} />', 'Only needs the value.'],
            ['    </>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          { word: ['Callback', 'By convention, its name begins with `on`: `onChange`, `onDelete`. The child calls it, and the parent decides what happens.'] },
          { think: { q: 'Should you put all state into the top component, just in case?', a: 'No. Then nearly everything renders at each change, and the top component gets long and confusing. Lift only as high as necessary.' } }
        ]
      },
      {
        title: 'Do not copy a prop into the state',
        body: [
          'This looks harmless, but it is a common mistake:',
          { lines: { lang: 'jsx', rows: [
            ['function Profile({ email }) {', 'The email comes from the parent.'],
            ['  const [value, setValue] = useState(email);', 'The start value is used **only at the first render**.'],
            ['  return <p>{value}</p>;', 'If the parent later passes another email, this still shows the old one.'],
            ['}', 'The end.']
          ] } },
          { demo: 1 },
          'There is one good reason for it: a **form for editing**. The user changes a draft, and the original should stay the same until they save. Then two things help:',
          { ordered: ['Name the prop `initialEmail`. So everybody can see that it is only the start value.', 'Give the form a key: `<ProfileForm key={user.id} initialEmail={user.email} />`. For another user, React starts a new form.'] },
          { think: { q: 'Why does the `key` help?', a: 'React sees a different key and treats it as a new component. The old state is thrown away, and `useState` takes the new start value.' } }
        ]
      },
      {
        title: 'When the way is long',
        body: [
          { word: ['Prop drilling', 'The value goes through three components, but only the last one needs it.'] },
          'Three solutions, from simple to large:',
          { ordered: ['**Do nothing.** Two or three levels are normal and easy to follow.', '**Pass the finished element.** The parent builds `<Avatar user={user} />` and passes it as `children`. The components in between do not have to know about `user`.', '**Context.** For values that many components need, such as the language, the theme or the logged-in user.'] },
          { think: { q: 'Is Context a replacement for props?', a: 'No. With props you can see directly in the code where a value comes from. With context it is hidden. Use it for a few general values.' } }
        ]
      }
    ],
    deeper: [
      { title: 'State in the URL', body: [
        'Search text, filters and the page number describe **what** the user sees. If you put them into the address, the user can share the link, and the Back button works. So for such values, the URL is the owner.'
      ] },
      { title: 'Data from the server', body: [
        'A list of products is not really state of your component. The server owns it, and you only have a copy that can get old. Libraries such as TanStack Query take care of loading, storing and refreshing.'
      ] },
      { title: 'Good structure for state', body: [
        { list: ['Do not store the same thing twice. Store `selectedId`, not the whole selected object.', 'Put values that always change together into one state.', 'Avoid combinations that make no sense. `status: \'loading\'` is better than three booleans.'] }
      ] },
      { title: 'Does lifting make the page slow?', body: [
        'The new owner is higher, so more components render at a change. With normal lists you do not notice it. First write it correctly. If you can measure a problem, move the state down again or use `memo`.'
      ] }
    ],
    walk: [
      'The complete example with a search and a list:',
      { code: { label: 'Shop.jsx', lang: 'jsx', src: "function Search({ value, onChange }) {\n  return (\n    <label>\n      Search <input value={value} onChange={e => onChange(e.target.value)} />\n    </label>\n  );\n}\n\nfunction List({ products }) {\n  return <ul>{products.map(p => <li key={p.id}>{p.name}</li>)}</ul>;\n}\n\nfunction Shop({ products }) {\n  const [query, setQuery] = useState('');\n  const visible = products.filter(p =>\n    p.name.toLowerCase().includes(query.toLowerCase())\n  );\n\n  return (\n    <>\n      <Search value={query} onChange={setQuery} />\n      <p>{visible.length} found</p>\n      <List products={visible} />\n    </>\n  );\n}", notes: [
        '**`Search` and `List`** have no state. They show what they get. So they are easy to test and to use again.',
        '**`Shop`** owns the one state: `query`.',
        '**`visible` and the number** are calculated and never stored.'
      ] } },
      'Follow one key press: the user types, `Search` calls `onChange`, `Shop` changes `query`, React renders `Shop`, and the list gets the new products.'
    ],
    mistakes: [
      { wrong: 'Changing props in the component.', right: 'They belong to the parent. Call a function that the parent has passed.' },
      { wrong: '`useState(props.value)` to show a prop.', right: 'It stays at the first value. Use the prop directly.' },
      { wrong: 'A second state for the filtered list.', right: 'Calculate it from the list and the search text.' },
      { wrong: 'All state at the top.', right: 'Put it into the lowest component that contains everybody who needs it.' },
      { wrong: 'An effect that copies a prop into the state.', right: 'It renders twice and shows the old value for a moment. Use the prop, or a `key`.' },
      { wrong: '`setForm({ name })` to change one field.', right: 'It replaces everything. Copy the rest: `setForm(f => ({ ...f, name }))`.' },
      { wrong: '`<div {...props} />` with all props.', right: 'Take out your own ones first, and pass on only the rest.' }
    ],
    say: [
      'Props are values from the parent, and a component may only read them. State is the memory of a component, and it changes it itself. What I can calculate from both, I do not store.',
      'State belongs in the lowest component that contains everybody who needs it. If two siblings need the same value, I lift it up to their common parent and pass the value and a callback down.',
      'Copying a prop into useState is usually a mistake, because the start value counts only at the first render. For an edit form it is fine, and then I use a key, so that a different record gets a fresh form.'
    ],
    follow: [
      ['How do you avoid prop drilling without context?', 'I pass the finished element as `children`. The components in between then do not have to know the data.'],
      ['When do you put state into the URL?', 'When the user should be able to share or reload the view: search, filters, tabs, page number.'],
      ['Two siblings both load the same user. Is that a problem?', 'Yes, they can show different things. I load the data in the parent, or use a data library that shares it.'],
      ['Can a component have only props?', 'Yes, and that is good. Such components are easy to test. Many components in an app are like that.'],
      ['What does one-way data flow mean, and why is it good?', 'Values go down as props, messages go up as function calls. If a value is wrong, I only have to look upwards for its owner.'],
      ['When does a default prop value apply?', 'If the prop is missing or `undefined`. With `null` it does not apply.']
    ],
    quiz: [
      ['Who may change a prop?', 'Only the parent that passes it.'],
      ['Is the number of selected items state?', 'No. Calculate it from the selection.'],
      ['Two siblings need the same value. Where does the state belong?', 'In their nearest common parent.'],
      ['`useState(name)`, and later the prop `name` changes. What does the component show?', 'The old name. The start value is used only once.'],
      ['How do you reset an edit form for another user?', 'With `key={user.id}`.'],
      ['How does a child tell its parent something?', 'It calls a function that the parent has passed as a prop.'],
      ['State is `{ a: 1, b: 2 }`. What is it after `set({ a: 5 })`?', '`{ a: 5 }`. The setter replaces, it does not merge.'],
      ['`<Button size={null} />` with the default `medium`. What does `size` contain?', '`null`. Only `undefined` leads to the default.']
    ],
    takeaways: [
      'Props come from outside and are read only. State is the own memory.',
      'What you can calculate is not state.',
      'Each state has exactly one owner, as low as possible.',
      'Siblings share a value through their common parent.',
      'Do not copy props into the state. For drafts, use a `key`.',
      'Data goes down only. The setter replaces the whole value.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 190', title: 'Down as props, up as calls',
        desc: 'The parent with the state at the top. An arrow with the value goes down to the child. An arrow with the call of onChange goes up.',
        caption: 'The value goes down. The message goes up.',
        svg: `${B(80, 8, 200, 52, 'f-yellow', 'parent', 'state: query')}${B(80, 128, 200, 52, 'f-blue', 'child', 'only shows it')}${A('M130 64 V122')}${A('M230 124 V66')}${T(76, 98, 'value', 'd-text d-mid')}${T(290, 98, 'onChange()', 'd-text d-mid')}`
      },
      {
        id: 'lift', viewBox: '0 0 360 230', title: 'The state moves up',
        desc: 'Before: the state is in Search, and List cannot reach it. After: the state is in Shop, and both get it from there.',
        caption: 'After lifting, both children get the value from the same place.',
        svg: `${T(86, 18, 'before', 'd-bold d-mid')}${B(36, 30, 100, 44, 'f-grey', 'Shop')}${L('M66 76 L46 118')}${L('M106 76 L128 118')}${B(4, 122, 80, 60, 'f-yellow', 'Search', 'query')}${B(92, 122, 80, 60, 'f-red', 'List', 'no query')}${T(272, 18, 'after', 'd-bold d-mid')}${B(222, 30, 100, 44, 'f-yellow', 'Shop', 'query')}${A('M252 76 L232 118')}${A('M292 76 L314 118')}${B(190, 122, 80, 60, 'f-green', 'Search')}${B(278, 122, 78, 60, 'f-green', 'List')}${T(180, 212, 'Shop is the nearest common parent.', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Prop, state or calculated?',
        intro: 'Think about a page of a shop. Decide for each value.',
        markup: `<div class="demo-stage"><b class="ps-q"></b></div><div class="demo-controls"><button type="button" data-a="prop">Prop</button><button type="button" data-a="state">State</button><button type="button" data-a="calculated">Calculated</button><button type="button" class="ps-n">Next</button></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The name in a product card', 'prop', 'The card shows what the parent passes.'], ['Is the filter menu open?', 'state', 'It changes at a click, and only the menu needs it.'], ['The sum of the shopping cart', 'calculated', 'It follows from the items. A state of its own could be wrong.'], ['The text in the search field', 'state', 'It changes while the user is typing. The owner is the common parent of field and list.'], ['Is the button "Buy" disabled?', 'calculated', 'It follows from other values, for example: the cart is empty.'], ['The function onDelete in a row', 'prop', 'The parent passes it, and the row only calls it.']];
          let at = 0;
          function draw() { G.put($('.ps-q'), Q[at][0]); G.put($('.ps-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ps-r'), (b.dataset.a === a ? 'Right. ' : 'Not quite, it is: ' + a + '. ') + w); });
          $('.ps-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask in this order: can I calculate it? If not, does the parent pass it? Only if both are no is it state.'
      },
      {
        title: 'A prop copied into the state',
        intro: 'The parent chooses a user. The upper line uses the prop directly. The lower one has copied it with `useState(email)`.',
        markup: `<div class="demo-controls"><label>User in the parent <select class="cs-s"><option>asha@example.com</option><option>ravi@example.com</option><option>meena@example.com</option></select></label><label><input type="checkbox" class="cs-k"> with key={user.id}</label></div><div class="demo-stage"><p>Uses the prop: <b class="cs-a"></b></p><p>Copied into the state: <b class="cs-b"></b></p></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let copy = 'asha@example.com';
          function draw() {
            const e = $('.cs-s').value; if ($('.cs-k').checked) copy = e;
            G.put($('.cs-a'), e); G.put($('.cs-b'), copy);
            G.put($('.cs-r'), copy === e ? 'Both show the same.' + ($('.cs-k').checked ? ' With the key, each user gets a new component.' : ' Now choose another user.') : 'The copy still shows the first user. The start value was read only once.');
          }
          for (const s of ['.cs-s', '.cs-k']) $(s).addEventListener('change', draw); draw();
        },
        read: 'This mistake is hard to find, because everything is right at the first look. It shows up only when the prop changes.'
      }
    ],
    prereqs: [['react-basics', 'components, props and `useState`']],
    related: ['what-causes-rerender', 'controlled-vs-uncontrolled', 'virtual-dom-reconciliation-keys', 'react-context-rerenders', 'url-driven-search-filters', 'state', 'usestate-vs-useref'],
    staff: [
      'Place state for speed as well as clarity: state that is too high makes unrelated components render, and moving it down needs no memoisation.',
      'Reset a form with `key={record.id}` instead of an effect that copies props, which renders the old value first.',
      'Shape state so that contradictions cannot be stored: one `status` value instead of three booleans, an id instead of a copy.',
      'Climb one rung at a time: local, lifted, composed with `children`, URL, then context or a store.'
    ],
    sources: [
      ['React Docs: Sharing State Between Components', 'https://react.dev/learn/sharing-state-between-components'],
      ['React Docs: Choosing the State Structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState']
    ],
    portal: {
      good: ['Props flow down and are read-only; callbacks flow up. Keep state low and lift it only to the closest shared parent.', 'Calculate what you can during the render, and use `key={id}` rather than an effect to reset a form seeded from props.'],
      code: { lang: 'jsx', tags: ['react', 'state', 'architecture'], src: 'const visible = products.filter(p => p.name.includes(query)); // calculated, not stored\n<EmailForm key={user.id} initialEmail={user.email} /> // a fresh form per user' }
    }
  });
})();
