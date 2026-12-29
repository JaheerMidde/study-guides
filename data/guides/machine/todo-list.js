(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('todo-list', {
    schema: 3,
    id: 'todo-list',
    track: 'machine',
    order: 9,
    level: 'Easy',
    title: 'Todo List (add, toggle, edit, delete, filter)',
    concepts: ['react', 'useReducer', 'state', 'forms', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '35 min', needs: ['Add, edit, tick off and delete', 'Filter all, active and done', 'Focus goes to a sensible place after delete', 'Stable ids as keys'], hints: ['Decide the shape of one item first: `{ id, text, done }`.', 'Keep the items and the filter in state. Calculate the visible rows and the number of open items.', 'Use `map` to change one item and `filter` to remove one. Never change the array in place.'] },
    goal: 'After this guide you can build a to-do list with adding, ticking off, editing, deleting and filtering, in a clean order and with a reason for each decision.',
    ask: ['Build a list in which you can **add, tick off, edit and delete** things, and filter them.', 'What is in the **state**, and what do you calculate? Why a reducer?', 'What happens to the **keyboard focus** when a row disappears?', 'How do you **keep** the list after a reload, and what can go wrong?'],
    plain: 'The classic task: a to-do list. How do I build it so that the interviewer sees that I can do more than the basics?',
    start: {
      know: 'You know state, lists with `map` and `key`, and forms in React.',
      need: 'Build it in this order: **data, then changes, then the page, then the details**. Whoever begins with the page usually gets lost.'
    },
    words: [
      ['Item', 'One entry in the list: id, text, done.'], ['Derived value', 'Calculated from the state, for example the number of open items.'], ['Immutable', 'You never change the old list but make a new one.'], ['Reducer', 'One function with all changes: old state in, new state out.'], ['Action', 'A small object that says what happened.'], ['dispatch', 'Sends an action to the reducer.'], ['localStorage', 'A small memory in the browser that survives a reload.']
    ],
    big: [
      'Draw the data first. It is only this:',
      { code: { label: 'the state', lang: 'js', src: "{\n  items: [\n    { id: 'x1', text: 'Buy a pen', done: false },\n    { id: 'x2', text: 'Send the email', done: true }\n  ],\n  filter: 'all'   // 'all', 'open' or 'done'\n}" } },
      { figure: 'flow' },
      'The visible rows and the number "1 open" are **not** in it. You calculate them.'
    ],
    lesson: [
      {
        title: 'What is state, and what is not?',
        body: [
          { word: ['Item', 'Three properties are enough. The id is created when the item is added, and never changes.'] },
          { word: ['Derived value', 'Follows from the state. Do not store it.'] },
          { lines: { lang: 'js', rows: [
            ['const visible = items.filter(i =>', 'The rows that are shown:'],
            ["  filter === 'all' || i.done === (filter === 'done'));", 'All, or only the done ones, or only the open ones.'],
            ['const openCount = items.filter(i => !i.done).length;', 'The number of open ones.']
          ] } },
          { play: { id: 'filter', title: 'Try it', task: 'Change `filter` to "open" and to "done". Read the line with `i.done ===` until you understand it.', js: "const items = [\n  { id: 'x1', text: 'Buy a pen', done: false },\n  { id: 'x2', text: 'Send the email', done: true },\n  { id: 'x3', text: 'Call Ravi', done: false }\n];\nconst filter = 'all';\n\nconst visible = items.filter(i =>\n  filter === 'all' || i.done === (filter === 'done'));\n\nconsole.log(visible.map(i => i.text));\nconsole.log(items.filter(i => !i.done).length, 'open');" } },
          { think: { q: 'Somebody stores `visibleItems` in a second state. What must they never forget?', a: 'To change it at every adding, ticking, deleting, editing and filtering. If one place is forgotten, the page shows something wrong.' } }
        ]
      },
      {
        title: 'The four changes',
        body: [
          { word: ['Immutable', 'Each change makes a new list. React only notices this.'] },
          { lines: { lang: 'js', rows: [
            ['[...items, newItem]', '**Add:** the old ones, and the new one at the end.'],
            ['items.map(i => i.id === id ? { ...i, done: !i.done } : i)', '**Tick off:** a copy of this one item with another `done`. All others stay as they are.'],
            ['items.map(i => i.id === id ? { ...i, text } : i)', '**Edit:** the same pattern.'],
            ['items.filter(i => i.id !== id)', '**Delete:** keep all others.']
          ] } },
          'Three of the four changes are `map` or `filter` with the same question: "is it this id?". If you know this pattern, you can change any list.',
          { think: { q: 'Why `{ ...i, done: !i.done }` and not `i.done = !i.done`?', a: 'The second one changes the old item. React compares and sees the same object, so a row with `memo` would not be drawn again.' } }
        ]
      },
      {
        title: 'Why "do not change" is so important',
        body: [
          '"Never change the old list" sounds like a rule of style. It has a real reason. Look at what React does with `setItems(next)`:',
          'It asks only one question: `Object.is(old, next)`. Is it the **same object** in memory? It does not look into the list. Comparing 1,000 items one by one at each change would be slow. One comparison is always quick.',
          { play: { id: 'memory', title: 'Try it: which objects are new?', task: 'Toggle `x2` instead. Which line of the output changes?', js: "const items = [\n  { id: 'x1', text: 'Buy a pen', done: false },\n  { id: 'x2', text: 'Send the email', done: true },\n];\nconst next = items.map(i => i.id === 'x1' ? { ...i, done: !i.done } : i);\n\nconsole.log('the list is new:       ', next !== items);\nconsole.log('x1 is a new object:    ', next[0] !== items[0]);\nconsole.log('x2 is still the old one:', next[1] === items[1]);\nconsole.log('the old list is unharmed:', items[0].done === false);" } },
          'The third line is the clever part. Only the changed item is new, and all others are the same objects as before. So a row that is wrapped in `memo` sees: "my item is the same", and does not draw again. With 1,000 rows, one is drawn and not 1,000.',
          'And the fourth line gives you undo for free: the old list still exists, complete and correct.',
          { table: { title: 'Which array functions may you use?', head: ['Changes the old list, so **not**', 'Gives a new list'], rows: [
            ['`push`, `unshift`', '`[...items, x]`, `[x, ...items]`'],
            ['`splice`', '`filter`, `toSpliced`'],
            ['`sort`', '`toSorted`'],
            ['`reverse`', '`toReversed`'],
            ['`items[0] = x`', '`items.with(0, x)`, `map`']
          ] } },
          { think: { q: 'Somebody writes `items.sort(byName); setItems(items)`. What is on the page?', a: 'The old order. `sort` changed the list itself, so it is the same object, and React does not draw. Sometimes the new order appears later by accident, when something else draws. Such mistakes are hard to find.' } }
        ]
      },
      {
        title: 'Everything in one reducer',
        body: [
          { word: ['Reducer', 'You collect the changes in one function. It is normal JavaScript and can be tested without React.'] },
          { word: ['Action', "For example `{ type: 'toggled', id: 'x1' }`: what happened, and to which item?"] },
          { word: ['dispatch', 'You call it in the click functions.'] },
          { lines: { lang: 'js', rows: [
            ['function reducer(items, action) {', 'The old list and the action come in.'],
            ['  switch (action.type) {', 'What happened?'],
            ["    case 'added':", 'Something was added:'],
            ['      return [...items, { id: action.id, text: action.text, done: false }];', 'The id is already in the action.'],
            ["    case 'toggled':", 'Ticked off, or not any more:'],
            ['      return items.map(i => i.id === action.id ? { ...i, done: !i.done } : i);', 'You know this line.'],
            ["    case 'edited':", 'Another text:'],
            ['      return items.map(i => i.id === action.id ? { ...i, text: action.text } : i);', 'Replace the text of this one item. All others stay the same objects.'],
            ["    case 'deleted':", 'Deleted:'],
            ['      return items.filter(i => i.id !== action.id);', 'Keep everything except this one.'],
            ['  }', 'The end of the `switch`.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'reducer', title: 'Try it', task: 'Follow the list step by step. Then add an action `cleared` that removes all done items.', js: "function reducer(items, action) {\n  switch (action.type) {\n    case 'added': return [...items, { id: action.id, text: action.text, done: false }];\n    case 'toggled': return items.map(i => i.id === action.id ? { ...i, done: !i.done } : i);\n    case 'deleted': return items.filter(i => i.id !== action.id);\n  }\n}\n\nlet items = [];\nfor (const action of [\n  { type: 'added', id: 1, text: 'Pen' },\n  { type: 'added', id: 2, text: 'Bag' },\n  { type: 'toggled', id: 1 },\n  { type: 'deleted', id: 2 }\n]) {\n  items = reducer(items, action);\n  console.log(action.type, items.map(i => (i.done ? '[x] ' : '[ ] ') + i.text));\n}", solution: "function reducer(items, action) {\n  switch (action.type) {\n    case 'added': return [...items, { id: action.id, text: action.text, done: false }];\n    case 'toggled': return items.map(i => i.id === action.id ? { ...i, done: !i.done } : i);\n    case 'deleted': return items.filter(i => i.id !== action.id);\n    case 'cleared': return items.filter(i => !i.done);\n  }\n}\n\nlet items = [];\nfor (const action of [\n  { type: 'added', id: 1, text: 'Pen' },\n  { type: 'added', id: 2, text: 'Bag' },\n  { type: 'toggled', id: 1 },\n  { type: 'cleared' }\n]) {\n  items = reducer(items, action);\n  console.log(action.type, items.map(i => (i.done ? '[x] ' : '[ ] ') + i.text));\n}" } },
          { think: { q: 'Why is `crypto.randomUUID()` called in the click function and not in the reducer?', a: 'A reducer must always give the same result for the same input. React even calls it twice in development, and then there would be two different ids.' } }
        ]
      },
      {
        title: 'The page',
        body: [
          'Adding is a **form**. So Enter works, and the button too:',
          { lines: { lang: 'jsx', rows: [
            ['function add(event) {', 'When the form is sent:'],
            ['  event.preventDefault();', 'Do not load a new page.'],
            ["  const text = new FormData(event.target).get('text').trim();", 'Read the text, without spaces at the ends.'],
            ['  if (!text) return;', 'Do not add empty things.'],
            ["  dispatch({ type: 'added', id: crypto.randomUUID(), text });", 'Report what happened.'],
            ['  event.target.reset();', 'Empty the field. The cursor stays in it, for the next item.'],
            ['}', 'The end.']
          ] } },
          'A row needs a checkbox with a label, and a delete button with a **real name**:',
          { lines: { lang: 'jsx', rows: [
            ['<li key={item.id}>', 'The id as the key, never the index.'],
            ['  <label><input type="checkbox" checked={item.done} onChange={…} /> {item.text}</label>', 'A click on the text ticks it off too.'],
            ['  <button aria-label={`Delete ${item.text}`} onClick={…}>✕</button>', 'Otherwise a screen reader reads ten times only "button".'],
            ['</li>', 'The end.']
          ] } },
          { think: { q: 'What happens with `key={index}` when you delete the first row while another one is being edited?', a: 'React keeps the first row and removes the last one. The open edit field then suddenly belongs to another item.' } }
        ]
      },
      {
        title: 'Saving on a server',
        body: [
          'In real work, the list is not only in the browser. The interviewer asks: "And with an API?" Then each change has three moments: sent, accepted, refused.',
          'The simple way: wait for the server and then change the list. It is always correct, but each tick feels slow, perhaps half a second.',
          'The quick way: change at once, send, and take it back if it fails. The difficult part is taking back **only this one** change:',
          { lines: { title: 'tick off, with a server', lang: 'js', rows: [
            ['async function toggle(item) {', 'Runs at the click.'],
            ["  dispatch({ type: 'toggled', id: item.id });", 'Show it at once.'],
            ['  try {', 'Now try to save it.'],
            ['    await api.save(item.id, { done: !item.done });', 'Send the wanted **value**, not "turn it round".'],
            ['  } catch {', 'The server refused, or there is no connection.'],
            ["    dispatch({ type: 'toggled', id: item.id });", 'Turn exactly this item back. Other changes since then stay.'],
            ['    setMessage(`"${item.text}" could not be saved.`);', 'Say it. A tick that disappears silently is confusing.'],
            ['  }', 'The end of the error case.'],
            ['}', 'The end.']
          ] } },
          { table: { title: 'Who makes the id?', head: ['Way', 'Good', 'Not so good'], rows: [
            ['the browser, `crypto.randomUUID()`', 'the item has its final id at once, and sending it twice is harmless', 'the server must accept foreign ids'],
            ['the server', 'one place decides', 'the new row needs a temporary id first, and it must be exchanged later']
          ] } },
          'Libraries such as TanStack Query do much of this for you. But in an interview they want to hear the three moments and what you do with the failed one.',
          { think: { q: 'Somebody ticks the same item twice quickly, and the first answer comes after the second. What can go wrong?', a: 'The server may store the older value last. Send the changes of one item one after the other, or give each a number so that the server ignores older ones.' } }
        ]
      },
      {
        title: 'Editing',
        body: [
          'Which item is being edited? That is a state of its own: `const [editing, setEditing] = useState(null);` with the id. So only one can be open.',
          { table: { title: 'What users expect', head: ['Action', 'What happens'], rows: [['Click on "Edit"', 'A field with the old text appears, and the cursor is in it'], ['Enter', 'Save'], ['Escape', 'Cancel, the old text comes back'], ['Empty text and Enter', 'Do not save. Keep the old one, or ask about deleting.']] } },
          'While typing, the new text is only a draft. The list changes only when somebody saves. You know this from the quantity field: draft and real value.',
          { think: { q: 'Must the draft be in the reducer?', a: 'No. Only this one row needs it. Keep it in the component of the row, or simply in the field itself with `defaultValue`.' } }
        ]
      },
      {
        title: 'Focus and saving',
        body: [
          'If you delete a row with the keyboard, the button disappears, and the **focus with it**. The browser puts it at the top of the page, and the user has to start again. So move it: to the next row, or if there is none, to the input field.',
          { stepper: 'focus' },
          { word: ['localStorage', 'With it the list survives a reload. It stores only text, so you need JSON.'] },
          { lines: { title: 'Loading', lang: 'js', rows: [
            ['function load() {', 'Runs once at the start.'],
            ['  try {', 'Two things can go wrong:'],
            ["    return JSON.parse(localStorage.getItem('todos')) ?? [];", 'Nothing stored: `null`, so an empty list.'],
            ['  } catch {', 'Broken JSON, or storage is forbidden:'],
            ['    return [];', 'start with an empty list and do not crash.'],
            ['  }', ''],
            ['}', 'The end.']
          ] } },
          'You store it in an effect, after every change: `useEffect(() => localStorage.setItem(\'todos\', JSON.stringify(items)), [items]);`',
          { demo: 0 },
          { think: { q: 'The user has the page open in two tabs. What happens?', a: 'The one that saves last overwrites the other. For the interview it is enough to name this. The event `storage` reports changes from other tabs.' } }
        ]
      }
    ],
    deeper: [
      { title: 'useState or useReducer?', body: [
        'For adding and deleting alone, `useState` is enough. As soon as there are four or more kinds of change, a reducer is easier to read, and you can test all rules without a page.'
      ] },
      { title: 'Undo', body: [
        'Because you never change old lists, undo is nearly free: keep the last list and set it back. This is also kinder than the question "Really delete?".'
      ] },
      { title: 'Saying the number', body: [
        'Put "2 open" into an element with `role="status"`. After ticking something off, a screen reader then reads the new number.'
      ] },
      { title: 'A thousand items', body: [
        'First wrap the row in `memo`, so that only the changed one is drawn. With several thousand, draw only the visible rows with a virtual list.'
      ] }
    ],
    walk: [
      'The finished list. For the interview, build it from the top to the bottom:',
      { code: { label: 'TodoList.jsx', lang: 'jsx', src: "function reducer(items, action) {\n  switch (action.type) {\n    case 'added': return [...items, { id: action.id, text: action.text, done: false }];\n    case 'toggled': return items.map(i => i.id === action.id ? { ...i, done: !i.done } : i);\n    case 'edited': return items.map(i => i.id === action.id ? { ...i, text: action.text } : i);\n    case 'deleted': return items.filter(i => i.id !== action.id);\n  }\n}\n\nfunction load() {\n  try { return JSON.parse(localStorage.getItem('todos')) ?? []; } catch { return []; }\n}\n\nfunction TodoList() {\n  const [items, dispatch] = useReducer(reducer, null, load);\n  const [filter, setFilter] = useState('all');\n  const [editing, setEditing] = useState(null);\n  const field = useRef(null);\n\n  useEffect(() => { localStorage.setItem('todos', JSON.stringify(items)); }, [items]);\n\n  const visible = items.filter(i => filter === 'all' || i.done === (filter === 'done'));\n  const openCount = items.filter(i => !i.done).length;\n\n  function add(event) {\n    event.preventDefault();\n    const text = field.current.value.trim();\n    if (!text) return;\n    dispatch({ type: 'added', id: crypto.randomUUID(), text });\n    field.current.value = '';\n  }\n\n  function save(event, id) {\n    if (event.key === 'Escape') setEditing(null);\n    if (event.key !== 'Enter') return;\n    const text = event.target.value.trim();\n    if (text) dispatch({ type: 'edited', id, text });\n    setEditing(null);\n  }\n\n  function remove(id) {\n    dispatch({ type: 'deleted', id });\n    field.current.focus();\n  }\n\n  return (\n    <section>\n      <form onSubmit={add}>\n        <label>New item <input ref={field} /></label>\n        <button>Add</button>\n      </form>\n\n      {['all', 'open', 'done'].map(f => (\n        <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>\n      ))}\n\n      <ul>\n        {visible.map(i => (\n          <li key={i.id}>\n            {editing === i.id ? (\n              <input aria-label=\"Edit item\" autoFocus defaultValue={i.text}\n                onKeyDown={e => save(e, i.id)} onBlur={() => setEditing(null)} />\n            ) : (\n              <>\n                <label>\n                  <input type=\"checkbox\" checked={i.done}\n                    onChange={() => dispatch({ type: 'toggled', id: i.id })} />\n                  {i.text}\n                </label>\n                <button aria-label={`Edit ${i.text}`} onClick={() => setEditing(i.id)}>✎</button>\n                <button aria-label={`Delete ${i.text}`} onClick={() => remove(i.id)}>✕</button>\n              </>\n            )}\n          </li>\n        ))}\n      </ul>\n      <p role=\"status\">{openCount} open</p>\n    </section>\n  );\n}", notes: [
        '**The reducer** is outside of the component and knows nothing about React.',
        '**`useReducer(reducer, null, load)`**: the third value is called once at the start.',
        '**`remove`** puts the focus into the input field. This is the simple solution. The next row would be even better.',
        '**`onBlur`** cancels the editing here. Some teams save instead. Ask what is wanted.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Storing the filtered list or the number.', right: 'Calculate both from `items`.' },
      { wrong: '`items.push(x)` or `item.done = true`.', right: 'Make a new list and a new object.' },
      { wrong: '`key={index}`', right: 'Use the id. Otherwise the edit field jumps when you delete.' },
      { wrong: 'A new id in the reducer.', right: 'Create it in the click function and send it in the action.' },
      { wrong: '`JSON.parse` without `try`.', right: 'A broken value in the storage would make the whole page empty.' }
    ],
    say: [
      'I begin with the data: a list of items with id, text and done, and a filter. The visible rows and the number of open items are calculated. All changes go through a reducer that always returns a new list.',
      'Adding is a form, so Enter works. The ids are created in the event function and used as keys. When editing, Enter saves and Escape cancels, and the typed text is only a draft until then.',
      'I give the delete buttons names and move the focus when a row disappears. The list is saved in localStorage, and loading is protected against broken data.'
    ],
    follow: [
      ['How do you connect it to a server?', 'I show the change at once, send the request, and go back with a message if it fails. A library such as TanStack Query helps with this.'],
      ['How do you test the reducer?', 'Without React: give it a list and an action, and compare the result. One line for each case.'],
      ['How do you add "Mark all as done"?', 'One more action: `items.map(i => ({ ...i, done: true }))`. The page gets one button. This is the advantage of the reducer.'],
      ['How would you sort by dragging?', 'With a library, because the keyboard must work too. In the interview I would offer two buttons, "up" and "down".'],
      ['How does React notice that the list has changed?', 'It compares only whether it is the same object, with `Object.is`. So I always make a new list, and new objects for the changed items.']
    ],
    quiz: [
      ['Which two things are in the state?', 'The items and the filter.'],
      ['How do you delete an item from the list?', '`items.filter(i => i.id !== id)`.'],
      ['How do you tick one off?', '`items.map(i => i.id === id ? { ...i, done: !i.done } : i)`.'],
      ['Why is adding a `<form>`?', 'So that Enter works too.'],
      ['What does Escape do while editing?', 'It cancels, and the old text stays.'],
      ['Where should the focus go after deleting?', 'To the next row, or to the input field.'],
      ['After `map` with one changed item: how many item objects are new?', 'One. The others are the same objects as before. So rows with `memo` do not draw again.']
    ],
    takeaways: [
      'Data first, then changes, then the page.',
      'Calculate the visible rows and the number.',
      '`map` changes one, `filter` removes one.',
      'A reducer collects all rules in one place.',
      'Names for the buttons, a place for the focus, protected loading.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 190', title: 'The circle of a change',
        desc: 'A click sends an action. The reducer makes a new list out of the old one. React draws the page.',
        caption: 'Every change takes the same way.',
        svg: `${B(6, 10, 130, 54, 'f-blue', 'click', 'on a checkbox')}${A('M140 37 H216')}${T(178, 28, 'action', 'd-dim d-small d-mid')}${B(220, 10, 134, 54, 'f-yellow', 'reducer', 'makes a new list')}${A('M287 68 V122')}${B(220, 126, 134, 54, 'f-green', 'items', 'new state')}${A('M216 153 H140')}${B(6, 126, 130, 54, 'f-grey', 'page', 'is drawn')}${A('M71 122 V68')}`
      }
    ],
    steppers: [
      {
        id: 'focus', viewBox: '0 0 360 150', title: 'Where does the focus go?',
        desc: 'Three rows, the focus is on the delete button of the second. After deleting it, the focus should go to the next row.',
        svg: frames([
          ['The focus is on the delete button of "Bag".', `${B(30, 6, 300, 38, 'f-grey', 'Pen')}${B(30, 50, 300, 38, 'f-yellow', 'Bag   (focus)')}${B(30, 94, 300, 38, 'f-grey', 'Book')}`],
          ['Without care: the row is gone, and the focus is lost. The browser begins at the top of the page again.', `${B(30, 6, 300, 38, 'f-grey', 'Pen')}${B(30, 50, 300, 38, 'f-grey', 'Book')}${T(180, 116, 'focus: nowhere', 'd-bold d-mid')}`],
          ['With care: the focus goes to the row that has moved up.', `${B(30, 6, 300, 38, 'f-grey', 'Pen')}${B(30, 50, 300, 38, 'f-green', 'Book   (focus)')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The list and its state',
        intro: 'Add, tick off, delete and filter. Below you see the last action and the state.',
        markup: `<form class="demo-controls td-f"><label>New item <input class="td-i"></label><button>Add</button><label>Filter <select class="td-s"><option>all</option><option>open</option><option>done</option></select></label></form><div class="demo-stage"><ul class="td-l"></ul><p>action: <code class="td-a"></code></p><p>items: <code class="td-j"></code></p></div><p class="demo-readout td-r" aria-live="polite"></p>`,
        css: '.td-l{list-style:none;padding:0}.td-l li{display:flex;gap:10px;align-items:center;margin:6px 0}.td-l label{flex:1}.td-a,.td-j{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let items = [{ id: 1, text: 'Pen', done: true }, { id: 2, text: 'Bag', done: false }], n = 3;
          function reducer(l, a) { return a.type === 'added' ? [...l, { id: a.id, text: a.text, done: false }] : a.type === 'toggled' ? l.map(i => i.id === a.id ? { ...i, done: !i.done } : i) : l.filter(i => i.id !== a.id); }
          function send(a) { items = reducer(items, a); $('.td-a').textContent = JSON.stringify(a); draw(); }
          function draw() {
            const f = $('.td-s').value, v = items.filter(i => f === 'all' || i.done === (f === 'done'));
            $('.td-l').replaceChildren(...v.map(i => { const li = document.createElement('li'), l = document.createElement('label'), c = document.createElement('input'), b = document.createElement('button'); c.type = 'checkbox'; c.checked = i.done; c.addEventListener('change', () => { send({ type: 'toggled', id: i.id }); const x = root.querySelector('[data-c="' + i.id + '"]'); (x || $('.td-i')).focus(); }); c.dataset.c = i.id; l.append(c, ' ' + i.text); b.type = 'button'; b.textContent = '✕'; b.setAttribute('aria-label', 'Delete ' + i.text); b.addEventListener('click', () => { const at = v.indexOf(i); send({ type: 'deleted', id: i.id }); const bs = $('.td-l').querySelectorAll('button'); (bs[at] || bs[at - 1] || $('.td-i')).focus(); }); li.append(l, b); return li; }));
            $('.td-j').textContent = JSON.stringify(items); $('.td-r').textContent = items.filter(i => !i.done).length + ' open';
          }
          $('.td-f').addEventListener('submit', e => { e.preventDefault(); const t = $('.td-i').value.trim(); if (!t) return; send({ type: 'added', id: n++, text: t }); $('.td-i').value = ''; });
          $('.td-s').addEventListener('change', draw); $('.td-a').textContent = 'none yet'; draw();
        },
        read: 'Change the filter: the rows change, but `items` stays the same. The filter only decides what is shown. Delete with the keyboard, and see where the focus goes.'
      }
    ],
    prereqs: [['react-basics', 'state, events and lists'], ['state', 'why you make new lists'], ['virtual-dom-reconciliation-keys', 'why the id is the key']],
    related: ['refactor-form-usereducer', 'virtual-dom-reconciliation-keys', 'accordion', 'tabs-widget', 'accessibility-basics'],
    staff: [
      'Keep the reducer free of React and of random values.',
      'Offer undo in place of a confirm question.',
      'Treat stored text as input: check its shape before you use it.',
      'Write tests that assert where the focus is.'
    ],
    sources: [
      ['React Docs: extracting state logic into a reducer', 'https://react.dev/learn/extracting-state-logic-into-a-reducer'],
      ['React Docs: rendering lists and keys', 'https://react.dev/learn/rendering-lists'],
      ['React Docs: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['MDN: crypto.randomUUID()', 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID'],
      ['MDN: keydown events with an input method editor', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event'],
      ['MDN: localStorage and its exceptions', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'],
      ['MDN: the storage event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event'],
      ['HTML Standard: implicit submission', 'https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission']
    ],
    portal: { good: ['State: items and filter; derive visible rows and the count. A reducer with immutable updates; ids made in the handler and used as keys.', 'Form for adding; Enter and blur save, Escape cancels, composition ignored; move the focus when a row leaves; guard `localStorage`.'], code: { lang: 'jsx', tags: ['react', 'useReducer', 'machine coding'], src: 'const neighbour = visible[at + 1] ?? visible[at - 1];\nflushSync(() => dispatch({ type: \'deleted\', id }));\n(neighbour ? el(\'box\', neighbour.id) : field.current).focus();' } },
  });
})();
