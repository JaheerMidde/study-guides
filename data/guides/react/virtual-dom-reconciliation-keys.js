(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('virtual-dom-reconciliation-keys', {
    schema: 3,
    id: 'virtual-dom-reconciliation-keys',
    track: 'react',
    order: 2,
    level: 'Easy',
    title: 'Virtual DOM, reconciliation and why list keys matter',
    concepts: ['react', 'reconciliation', 'keys', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how React updates the page, and choose the right key for every list.',
    ask: ['What is the virtual DOM, and how does React\'s reconciliation algorithm work?', 'Why shouldn\'t you use the array `index` as a `key` in a dynamic list?', 'What happens if you use `key={Math.random()}`?', 'When is changing a component\'s `key` intentionally useful?'],
    plain: 'How does React know what has to change on the page, and why does it want a key for every list item?',
    start: {
      know: 'You can write React components, and you know what state is.',
      need: 'Keep one question in mind for the whole guide: **is this still the same element as before?** React asks it again and again.'
    },
    words: [
      ['Render', 'React calls your component and gets a description of the page.'], ['React element', 'A small object that describes one part of the page.'], ['Virtual DOM', 'The whole description, made of React elements.'], ['Reconciliation', 'Comparing the old and the new description.'], ['Commit', 'Changing the real page.'], ['Key', 'The name by which React recognises a list item.'], ['Mount', 'A component appears for the first time, with new state.'], ['Unmount', 'A component is removed, and its state is lost.']
    ],
    big: [
      'When the state changes, React does not build the page again. That would be slow, and the user would lose the text in the fields. React works in three steps:',
      { figure: 'steps' },
      'The middle step decides everything. For each part, React asks: is this the same element as before? If yes, it keeps it and only changes the differences. If no, it throws the old one away and builds a new one. **Keys help React to give the right answer in lists.**'
    ],
    lesson: [
      {
        title: 'JSX is a description',
        body: [
          { word: ['React element', 'What your JSX becomes: a normal JavaScript object.'] },
          { lines: { lang: 'jsx', rows: [
            ['<h1 className="big">Hello</h1>', 'What you write.'],
            ["{ type: 'h1', props: { className: 'big', children: 'Hello' } }", 'What it becomes, a little simplified.']
          ] } },
          { word: ['Render', 'Your component returns such objects. At this time, nothing on the page has changed.'] },
          { word: ['Virtual DOM', 'The tree of all these objects. "Virtual" only means: it is a description in memory and not the page itself.'] },
          { play: { id: 'vdom', title: 'Try it: a tiny virtual DOM', task: 'The function compares two descriptions. Change the colour in `after` and run it again.', js: "const before = { type: 'p', props: { text: 'Hello', colour: 'red' } };\nconst after = { type: 'p', props: { text: 'Hello Asha', colour: 'red' } };\n\nfunction compare(a, b) {\n  if (a.type !== b.type) return ['build new'];\n  const changes = [];\n  for (const key of Object.keys(b.props)) {\n    if (a.props[key] !== b.props[key]) changes.push(`${key}: ${b.props[key]}`);\n  }\n  return changes;\n}\n\nconsole.log(compare(before, after));", solution: "const before = { type: 'p', props: { text: 'Hello', colour: 'red' } };\nconst after = { type: 'p', props: { text: 'Hello Asha', colour: 'blue' } };\n\nfunction compare(a, b) {\n  if (a.type !== b.type) return ['build new'];\n  const changes = [];\n  for (const key of Object.keys(b.props)) {\n    if (a.props[key] !== b.props[key]) changes.push(`${key}: ${b.props[key]}`);\n  }\n  return changes;\n}\n\nconsole.log(compare(before, after));" } },
          { word: ['Commit', 'Only now does React change the real page, and only at the places that are different.'] },
          { think: { q: 'A component renders, but the description is exactly the same as before. What changes on the page?', a: 'Nothing. React compares and finds no difference. So a render is not the same as a change of the page.' } }
        ]
      },
      {
        title: 'The first rule: the type',
        body: [
          { word: ['Reconciliation', 'React goes through both trees at the same time, from the top to the bottom.'] },
          { table: { title: 'At the same place', head: ['Before', 'After', 'What React does'], rows: [['`<p>`', '`<p>`', 'Keeps it, changes only the differences'], ['`<p>`', '`<div>`', 'Removes the old one, builds a new one'], ['`<Login>`', '`<Profile>`', 'Removes `Login` and its state, builds `Profile`'], ['`<Login>`', '`<Login>`', 'Keeps it, **with its state**']] } },
          { word: ['Mount', 'The state starts at the beginning, and effects run.'] },
          { word: ['Unmount', 'The state is gone, and the cleanups run.'] },
          'This explains a well-known trap: never define a component **inside** another one. At every render it would be a new function, so a new type. React would build it again each time, and the input would lose its text and the cursor.',
          { think: { q: 'Why does React not compare more cleverly, and find elements that moved to another parent?', a: 'An exact comparison of two trees would be far too slow. The simple rules are right in nearly all cases and very fast.' } }
        ]
      },
      {
        title: 'The second rule: the position',
        body: [
          'Without a key, React recognises elements by their **place**: the first child is compared with the first one, the second with the second one.',
          { lines: { lang: 'jsx', rows: [
            ['{isAdmin ? <Counter name="A" /> : <Counter name="B" />}', 'In both cases there is a `Counter` at the same place.'],
            ['', 'So React keeps it. The number that you have counted stays, although the name changes!']
          ] } },
          'Sometimes this is what you want. If not, give both a different key: `<Counter key="A" />` and `<Counter key="B" />`. Then they are two different things for React.',
          { think: { q: 'You write `{show && <Banner />}` above a form. Does the form lose its state when the banner appears?', a: 'No. If `show` is false, the place is still reserved for the banner. So the form stays at the second place.' } }
        ]
      },
      {
        title: 'Why lists need a key',
        body: [
          'In a list, the place is not enough. Rows are added, removed and sorted.',
          { word: ['Key', 'With it you tell React: this is the row of Ravi, no matter where it stands now.'] },
          { figure: 'delete' },
          { demo: 0 },
          'With a key from the data, React finds each row again and moves it. With the index, the key belongs to the **place** and not to the row. So it says exactly what React would assume without a key.',
          { think: { q: 'You use the index, and the list only shows texts, without inputs and without state. Do you see a mistake?', a: 'No, the page looks right. React only changes more texts than necessary. But as soon as somebody adds an input or an animation, it goes wrong.' } }
        ]
      },
      {
        title: 'How React matches the rows',
        body: [
          'What does React really do with the keys? It goes through the new list twice. You can build this in a few lines:',
          { play: { id: 'match', title: 'Try it: match by key', task: 'Read who keeps their row. Then change `key` to the place: `now.map((name, i) => i)`, and also for `before`.', js: "const before = [\n  { key: 'asha', el: 'row A (note: call her)' },\n  { key: 'ravi', el: 'row B' },\n  { key: 'meena', el: 'row C' },\n];\nconst now = ['ravi', 'meena', 'new'];\n\n// 1. as long as the beginning is the same, simply go along\nlet i = 0;\nwhile (i < now.length && before[i]?.key === now[i]) i++;\nconsole.log('same beginning:', i, 'rows');\n\n// 2. from the first difference on: look up the rest by key\nconst rest = new Map(before.slice(i).map(row => [row.key, row]));\nfor (const key of now.slice(i)) {\n  const old = rest.get(key);\n  console.log(key.padEnd(6), old ? 'keeps ' + old.el : 'is built new');\n  rest.delete(key);\n}\n\n// 3. nobody has asked for these\nfor (const row of rest.values()) console.log('removed:', row.el);" } },
          { ordered: ['**The same beginning.** Often only something at the end has been added. Then this first pass is enough, and no table is needed.', '**Look up.** From the first difference on, React puts the remaining old rows into a `Map` with the key as the name. For each new row, it asks this table once.', '**Clear up.** What is left in the table no longer exists in the new list, and is removed.'] },
          'Without this trick, React would have to compare each new row with each old one. With 1000 rows that is a million comparisons. With the `Map` it is about 1000.',
          'After matching, some rows stand in the wrong place, and React **moves** them. A moved element keeps its text, its state and its scroll position.',
          { think: { q: 'Two rows have the same key by mistake. What does the table do?', a: 'A `Map` holds only one entry per name. The second row overwrites the first. So one of them is not found, and rows appear twice or disappear. That is why React warns about equal keys.' } }
        ]
      },
      {
        title: 'What is a good key?',
        body: [
          { table: { title: 'Good and bad keys', head: ['Key', 'Verdict', 'Why'], rows: [['`item.id` from the database', 'Good', 'Belongs to the data and never changes'], ['The email of a user', 'Fine, if it is unique', 'But it can change'], ['The index', 'Only for lists that never change', 'Belongs to the place'], ['`Math.random()`', '**Never**', 'New at every render'], ['`crypto.randomUUID()` during the render', '**Never**', 'The same problem']] } },
          'With a random key, every row has a new name at each render. React does not recognise a single one, removes all and builds all again. The inputs lose their text, and the page gets slow.',
          'If your data has no id, create one **when the item is created**, and store it with the item. Not during the render.',
          'A key must be unique only among its siblings. Two different lists may use the same keys.',
          { think: { q: 'React shows the warning "Each child in a list should have a unique key". You write `key={index}`, and it is gone. Solved?', a: 'Only the warning. If the list can change, the problem is still there, and now nobody warns you.' } }
        ]
      },
      {
        title: 'Changing a key on purpose',
        body: [
          'A different key means: a different thing. You can use this to start a component from the beginning:',
          { lines: { lang: 'jsx', rows: [
            ['<ProfileForm key={user.id} user={user} />', 'For another user, the key is different. React builds a fresh form, with empty state.']
          ] } },
          'Without the key, the form would stay, and the text that somebody typed for Asha would still be in the form of Ravi.',
          { demo: 1 },
          { think: { q: 'What is the disadvantage of this method?', a: 'Everything below the key is built again. With a small form that is no problem. With a very large part of the page it costs time, and the cursor position is lost.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Render and commit', body: [
        'React separates two phases. In the **render** phase it calls the components and compares. It can interrupt this work or repeat it. In the **commit** phase it changes the page, in one go. That is why a component must not have side effects while it renders.'
      ] },
      { title: 'Does React compare the whole tree?', body: [
        'No. It begins at the component whose state has changed, and works downwards. It skips a branch when it gets exactly the same element object as before, or when `memo` finds the same props.'
      ] },
      { title: 'Is the virtual DOM fast?', body: [
        'It is not faster than the perfect change by hand. But it is fast enough, and you do not have to think of every single change. Other frameworks, such as Svelte and Solid, work without it.'
      ] },
      { title: 'Keys on a fragment', body: [
        'If you need two elements per item, use the long form: `<Fragment key={item.id}>…</Fragment>`. The short form `<>` cannot have a key.'
      ] }
    ],
    walk: [
      'A list with inputs. The wrong key shows up here at once:',
      { code: { label: 'Guests.jsx', lang: 'jsx', src: "function Guests() {\n  const [guests, setGuests] = useState([\n    { id: 'a1', name: 'Asha' },\n    { id: 'b2', name: 'Ravi' }\n  ]);\n\n  function addFirst() {\n    setGuests([{ id: crypto.randomUUID(), name: 'New' }, ...guests]);\n  }\n\n  return (\n    <>\n      <button onClick={addFirst}>Add at the top</button>\n      <ul>\n        {guests.map(guest => (\n          <li key={guest.id}>\n            {guest.name} <input placeholder=\"Note\" />\n          </li>\n        ))}\n      </ul>\n    </>\n  );\n}", notes: [
        '**The id** is created once, in the click function, and stored with the guest.',
        '**`key={guest.id}`**: when a new guest is added at the top, the other rows move down, and their notes move with them.',
        '**With `key={index}`**, the note of Asha would suddenly stand next to "New".'
      ] } }
    ],
    mistakes: [
      { wrong: '`key={index}` in a list that can change.', right: 'Use an id from the data. The index belongs to the place and not to the item.' },
      { wrong: '`key={Math.random()}`', right: 'Every row is built again at every render. Use a stable id.' },
      { wrong: 'Defining a component inside another one.', right: 'It is a new type at each render, and its state is lost. Define it at the top of the file.' },
      { wrong: 'A render always changes the page.', right: 'It creates a description. React changes only the differences.' },
      { wrong: 'Reading `props.key` in the component.', right: 'The key is only for React. If you need the id, pass it as another prop too.' }
    ],
    say: [
      'A render creates a description of the page out of React elements. This is called the virtual DOM. React compares it with the last one, which is called reconciliation, and commits only the differences to the DOM.',
      'For the comparison there are two rules. A different type at the same place means: remove the old one and build a new one. In lists, React recognises the items by their key.',
      'The key must belong to the data. With the index, the state ends up in the wrong row when I sort or delete. With a random key, everything is built again. I change a key on purpose to reset a component, for example a form for another user.'
    ],
    follow: [
      ['When is the index allowed?', 'When the list never changes its order, and nothing is inserted or deleted. If there is an id, I still use it.'],
      ['Why does my input lose the focus after every letter?', 'It is built again at every render. The reason is usually a random key, or a component that is defined inside another one.'],
      ['What do you do if the data has no id?', 'First I ask for one in the API. If that is not possible, I add ids once, when the data arrives.'],
      ['Can you put a key on something that is not a list?', 'Yes, to reset it. For another key, React starts a new component.'],
      ['How does React find the matching rows without comparing each with each?', 'It puts the old rows into a `Map` by their key and asks it for each new row. So the work grows with the number of rows, not with its square.']
    ],
    quiz: [
      ['What is a React element?', 'An object that describes a part of the page.'],
      ['`<div>` becomes `<section>` at the same place. What happens to everything inside?', 'It is removed and built again, and its state is lost.'],
      ['What is the disadvantage of `key={index}` when you delete the first row?', 'All other rows get another key, so state and inputs move to the wrong row.'],
      ['Must keys be unique in the whole app?', 'No, only among siblings in the same list.'],
      ['How do you empty a form when another user is selected?', '`key={user.id}` on the form.'],
      ['The new description is the same as the old one. What does React change on the page?', 'Nothing.'],
      ['Why is a list without a common beginning still fast to compare?', 'React looks up each key in a `Map`, once per row.']
    ],
    takeaways: [
      'JSX becomes a description. React compares it with the last one.',
      'Same type at the same place: keep it, with its state.',
      'Different type: remove and build again.',
      'In lists, the key decides. Use an id from the data.',
      'Never the index in changing lists, and never a random key.',
      'A changed key resets a component.'
    ],
    figures: [
      {
        id: 'steps', viewBox: '0 0 360 110', title: 'From the state to the page',
        desc: 'Three boxes: render creates a description, compare finds the differences, commit changes the page.',
        caption: 'Only the last step touches the real page.',
        svg: `${B(6, 18, 104, 66, 'f-blue', 'render', 'describe')}${B(128, 18, 104, 66, 'f-yellow', 'compare', 'what is new?')}${B(250, 18, 104, 66, 'f-green', 'commit', 'change page')}${A('M112 51 H124')}${A('M234 51 H246')}`
      },
      {
        id: 'delete', viewBox: '0 0 360 230', title: 'The first row is deleted',
        desc: 'Left with the index as the key: before 0 Asha, 1 Ravi. After: 0 Ravi. React thinks that row 0 is the same row, and removes the last one. Right with the id: a1 is missing, so exactly this row is removed.',
        caption: 'With the index, React removes the wrong row and renames the first one.',
        svg: `${T(86, 18, 'key = index', 'd-bold d-mid')}${B(6, 30, 34, 38, 'f-grey', '0')}${B(44, 30, 122, 38, 'f-blue', 'Asha')}${B(6, 74, 34, 38, 'f-grey', '1')}${B(44, 74, 122, 38, 'f-green', 'Ravi')}${A('M86 116 V142')}${B(6, 146, 34, 38, 'f-grey', '0')}${B(44, 146, 122, 38, 'f-red', 'Ravi')}${T(86, 210, 'row 0 was kept', 'd-dim d-small d-mid')}${T(274, 18, 'key = id', 'd-bold d-mid')}${B(190, 30, 38, 38, 'f-grey', 'a1')}${B(232, 30, 122, 38, 'f-blue', 'Asha')}${B(190, 74, 38, 38, 'f-grey', 'b2')}${B(232, 74, 122, 38, 'f-green', 'Ravi')}${A('M274 116 V142')}${B(190, 146, 38, 38, 'f-grey', 'b2')}${B(232, 146, 122, 38, 'f-green', 'Ravi')}${T(274, 210, 'row b2 was kept', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Add a row at the top',
        intro: 'Type a note for Asha. Then add a new guest at the top, with each kind of key.',
        markup: `<div class="demo-controls"><label>key <select class="kt-k"><option value="index">index</option><option value="id">guest.id</option><option value="random">Math.random()</option></select></label><button type="button" class="kt-a">Add at the top</button><button type="button" class="kt-r">Start again</button></div><div class="demo-stage"><div class="kt-l"></div></div><p class="demo-readout kt-t" aria-live="polite"></p>`,
        css: '.kt-l label{display:flex;gap:10px;margin:6px 0;align-items:center}.kt-l input{min-width:0;flex:1}.kt-l span{flex:0 0 60px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let names, n;
          function row(name) { const l = document.createElement('label'), s = document.createElement('span'); s.textContent = name; l.append(s, document.createElement('input')); return l; }
          function reset() { n = 0; names = ['Asha', 'Ravi']; $('.kt-l').replaceChildren(...names.map(row)); $('.kt-l input').value = 'vegetarian'; G.put($('.kt-t'), 'The note belongs to Asha.'); }
          $('.kt-a').addEventListener('click', () => {
            const k = $('.kt-k').value, box = $('.kt-l'); names.unshift('New ' + ++n);
            if (k === 'id') { box.prepend(row(names[0])); G.put($('.kt-t'), 'One row was built. All others were moved, with their notes.'); }
            else if (k === 'index') { box.append(row('')); [...box.children].forEach((r, i) => { r.firstChild.textContent = names[i]; }); G.put($('.kt-t'), 'React added a row at the end and changed all names. The note now stands next to the wrong guest.'); }
            else { box.replaceChildren(...names.map(row)); G.put($('.kt-t'), 'All ' + names.length + ' rows were removed and built again. All notes are gone.'); }
          });
          $('.kt-r').addEventListener('click', reset); $('.kt-k').addEventListener('change', reset); reset();
        },
        read: 'The names are always right, because they come from the data. Only what belongs to the element itself, such as the typed text, shows the mistake.'
      },
      {
        title: 'Reset with a key',
        intro: 'Type a text, and then choose another user.',
        markup: `<div class="demo-controls"><label>User <select class="rk-u"><option>Asha</option><option>Ravi</option></select></label><label><input type="checkbox" class="rk-k"> key={user.id}</label></div><div class="demo-stage"><label>Message to <b class="rk-n"></b> <input class="rk-i"></label></div><p class="demo-readout rk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function change() {
            G.put($('.rk-n'), $('.rk-u').value);
            if ($('.rk-k').checked) { $('.rk-i').value = ''; G.put($('.rk-r'), 'Another key: a new component with an empty field.'); }
            else G.put($('.rk-r'), $('.rk-i').value ? 'The same component at the same place. The text for the other user is still here!' : 'The component was kept. Type something and change the user again.');
          }
          $('.rk-u').addEventListener('change', change); $('.rk-n').textContent = 'Asha'; G.put($('.rk-r'), 'Type a message for Asha first.');
        },
        read: 'In a chat this would be a bad mistake: a message for one person is sent to another one.'
      }
    ],
    prereqs: [['react-basics', 'components, state and lists'], ['props-vs-state', 'who owns a value']],
    related: ['what-causes-rerender', 'controlled-vs-uncontrolled', 'react-context-rerenders', 'uselayouteffect-tooltip-flicker', 'react-profiler-slow-device-list', 'fiber-concurrent-rendering', 'output-react'],
    staff: [
      'Lead with identity, not speed: a wrong key attaches state and typed text to the wrong item.',
      'Never define a component inside another. Its type is new on every render, so React mounts it again each time.',
      'When one item renders two siblings, use `<Fragment key={item.id}>`, because `<>` cannot take a key.',
      'A deliberate key change resets everything below it, so place it low and check that users do not expect their draft back.'
    ],
    sources: [
      ['React Docs: Rendering Lists', 'https://react.dev/learn/rendering-lists'],
      ['React Docs: Preserving and Resetting State', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React Docs: Render and Commit', 'https://react.dev/learn/render-and-commit']
    ],
    portal: {
      good: ['React compares two descriptions of the page. The same type in the same place or with the same key is kept, with its state. Anything else is rebuilt.', 'Use ids that belong to the data as keys. An index moves state to the wrong row, and a random key rebuilds every row.'],
      code: { lang: 'jsx', tags: ['react', 'reconciliation', 'keys'], src: '{items.map(item => <Row key={item.id} item={item} />)} // the id names the item\n<Profile key={user.id} user={user} /> // a fresh form for each user' }
    }
  });
})();
