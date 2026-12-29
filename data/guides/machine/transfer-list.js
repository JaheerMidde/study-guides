(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('transfer-list', {
    schema: 3,
    id: 'transfer-list',
    track: 'machine',
    order: 33,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Build a transfer list: move items between two lists',
    concepts: ['react', 'state', 'sets', 'accessibility', 'machine coding'],
    build: { time: '40 min', needs: ['Tick items and move them to the other side', 'Buttons for all items', 'Buttons are off when nothing is ticked', 'After moving, the ticks are gone and the focus is not lost'], hints: ['Store each item once, with its side. The two lists are calculated with `filter`.', 'Store the ticked ids in one `Set`. Which button is active follows from it.', 'One function `move(ids, to)` is enough for all four buttons.'] },
    goal: 'After this guide you can build two lists between which items move, with so little state that nothing can contradict itself.',
    ask: ['Do you store **two lists**, or one?', 'Where are the **ticks** stored, and what happens to them after moving?', 'How many **functions** do the four buttons need?', 'What does a **keyboard** user notice after moving?'],
    plain: 'On the left are all rights, on the right those that a user has. You tick some, press an arrow, and they change sides. How do I store this so that no item is ever on both sides or on none?',
    start: {
      know: 'You know `useState`, `Set`, `filter` and checkboxes.',
      need: 'The first idea is usually two arrays, and moving means: remove here, add there. Think for a moment before you begin. There is a form in which an item cannot be lost at all.'
    },
    words: [
      ['Single source of truth', 'Each fact is stored in exactly one place.'], ['Derived value', 'Something that is calculated from the state while rendering, and not stored.'], ['Set', 'A collection without duplicates, with a quick answer to "is it in there?".'], ['Immutable update', 'Create a new object or `Set` instead of changing the old one.'], ['fieldset and legend', 'A group of fields with a heading that is read aloud with it.'], ['Invariant', 'A rule that must always be true, for example "each item is on exactly one side".'],
      ['Roving tabindex', 'Only one element of a group can be reached with Tab. The arrow keys move inside.']
    ],
    big: [
      { figure: 'state' },
      { word: ['Invariant', 'Good state makes the wrong case impossible. With one `side` per item, no item can be on two sides.'] }
    ],
    lesson: [
      {
        title: 'One list, not two',
        body: [
        { word: ['Single source of truth', 'We keep one array of items, and the ids of those on the right in a `Set`.'] },
        { word: ['Derived value', 'Left and right are results: `items.filter(i => !right.has(i.id))` and the opposite.'] },
        { play: { id: 'model', title: 'Try it: move', task: 'Move 1 and 3 back to the left. In which order do they stand there?', js: 'const items = [{ id: 1, name: \'Read\' }, { id: 2, name: \'Write\' }, { id: 3, name: \'Delete\' }];\nfunction move(right, ids, to) {\n  const next = new Set(right);\n  for (const id of ids) to === \'right\' ? next.add(id) : next.delete(id);\n  return next;\n}\nconst names = list => list.map(i => i.name);\nlet right = new Set([2]);\nright = move(right, [3, 1], \'right\');\nconsole.log(\'left\', names(items.filter(i => !right.has(i.id))));\nconsole.log(\'right\', names(items.filter(i => right.has(i.id))));' } },
        { think: { q: 'The items keep the order of the original list. Is this always wanted?', a: 'Often it is, because people find things again. If the interviewer wants "newest at the bottom", a `Set` is still enough: it remembers the order in which ids were added. Then the right list is `[...right].map(id => byId.get(id))`. Ask before you begin.' } }
        ]
      },
      {
        title: 'The ticks',
        body: [
        { word: ['Set', 'One `Set` with the ticked ids is enough for both sides. An id is unique, so we need not know the side.'] },
        { word: ['Immutable update', 'React compares references. `checked.add(id)` changes the old `Set`, and nothing is rendered. So always `new Set(checked)` first.'] },
        { lines: { title: 'Tick and untick', lang: 'jsx', rows: [
          ['setChecked(old => {', 'The updater function gets the newest value.'],
          ['  const next = new Set(old);', 'A copy.'],
          ['  next.has(id) ? next.delete(id) : next.add(id);', 'Change the copy.'],
          ['  return next;', 'A new reference, so React renders.']
        ] } },
        { think: { q: 'What happens to the ticks after moving?', a: 'They must go. Otherwise the items arrive ticked on the other side, and the button back is active at once. If the person presses by mistake, everything moves back. So `move` removes exactly the moved ids from `checked`.' } }
        ]
      },
      {
        title: 'Why does the page not change?',
        body: [
          'A mistake that nearly everybody makes once: you change the `Set`, and nothing happens on the page. What is going on?',
          'React compares the old and the new state with `Object.is`. For objects, arrays and Sets this asks only one question: is it **the same thing in memory**? It does not look inside.',
          { play: { id: 'same', title: 'Try it: what does React see?', task: 'Let `wrong` return `new Set(set)`. What is printed then?', js: "const wrong = (set, id) => { set.add(id); return set; };          // changes the old one\nconst right = (set, id) => new Set(set).add(id);                  // makes a new one\nconst before = new Set([1]);\nconst a = wrong(before, 2);\nconsole.log('wrong:', [...a], '-> same object:', Object.is(before, a), '-> React does nothing');\nconst start = new Set([1]);\nconst b = right(start, 2);\nconsole.log('right:', [...b], '-> same object:', Object.is(start, b), '-> React renders');\nconsole.log('the old one is untouched:', [...start]);" } },
          'Making a new Set for each tick sounds expensive. For 200 items it takes a few thousandths of a millisecond. The rendering of the list afterwards costs a thousand times more. So do not save in the wrong place.',
          'And why the form with a function, `setChecked(old => …)`? If someone ticks two boxes very quickly, both clicks may see the same old state. With the function React hands in the newest one each time.',
          { think: { q: 'Would an object `{ 1: true, 3: true }` be just as good as a Set?', a: 'It works. But keys of an object are always texts: the id `1` becomes `"1"`. A Set keeps the type, and `size` gives you the number for free.' } }
        ]
      },
      {
        title: 'Four buttons, one function',
        body: [
        { table: { title: 'What does each button hand over?', head: ['Button', 'Ids', 'To'], rows: [['Move all to the right', 'all of the left list', 'right'], ['Move ticked to the right', 'ticked ones of the left list', 'right'], ['Move ticked to the left', 'ticked ones of the right list', 'left'], ['Move all to the left', 'all of the right list', 'left']] } },
        'So the function gets the ids and the direction. The rule for "disabled" is the same for all: no ids.',
        { think: { q: 'Why does "move ticked to the right" use only the ticked ones of the **left** list?', a: 'Because ticks can exist on both sides at the same time. The ones on the right are already there. Moving them would do no harm, but their ticks would disappear, and the button would look active although nothing on the left is ticked.' } }
        ]
      },
      {
        title: 'The tick at the top: all, none, some',
        body: [
          'Every real transfer list has a checkbox in the heading, "Select all". It has **three** states and not two:',
          { table: { title: 'Three states', head: ['How many are ticked?', 'The box shows', 'A click does'], rows: [
            ['none', 'empty', 'tick all'],
            ['all', 'a tick', 'untick all'],
            ['some', 'a dash', 'tick all']
          ] } },
          'The dash is called `indeterminate`. There is no HTML attribute for it. You can only set it as a **property** of the element, with JavaScript. In React this needs a ref:',
          { lines: { title: 'The box in the heading', lang: 'jsx', rows: [
            ['const ids = visible.map(item => item.id);', 'The ids that are shown now. Not all of the list, if there is a search.'],
            ['const count = ids.filter(id => checked.has(id)).length;', 'How many of them are ticked?'],
            ['<input type="checkbox"', 'An ordinary checkbox.'],
            ['  checked={count > 0 && count === ids.length}', 'Ticked only if **all** are ticked. An empty list is not "all".'],
            ['  ref={node => { if (node) node.indeterminate = count > 0 && count < ids.length; }}', 'Set the property at each render. There is no prop for it.'],
            ['  onChange={() => setAll(ids, count < ids.length)}', 'If at least one is missing: tick all. Otherwise untick all.'],
            ['/>', 'The end.']
          ] } },
          { play: { id: 'all', title: 'Try it: the three states', task: 'Set `visible` to an empty list. What does the box show, and what should it show?', js: "function heading(ids, checked) {\n  const count = ids.filter(id => checked.has(id)).length;\n  return { shows: count === 0 ? 'empty' : count === ids.length ? 'tick' : 'dash', next: count < ids.length ? 'tick all' : 'untick all' };\n}\nfunction setAll(checked, ids, on) {\n  const next = new Set(checked);\n  for (const id of ids) on ? next.add(id) : next.delete(id);\n  return next;                                             // ticks of hidden items stay as they are\n}\nconst visible = [1, 2, 3];\nlet checked = new Set([2, 9]);                             // 9 is hidden by the search\nconsole.log(heading(visible, checked));\nchecked = setAll(checked, visible, true);\nconsole.log([...checked], heading(visible, checked));\nchecked = setAll(checked, visible, false);\nconsole.log([...checked], heading(visible, checked));" } },
          'A detail that shows care: number 9 is hidden by the search and keeps its tick. "Select all" only means what one sees.',
          'Write the number beside it as well: "2 of 3 selected". The dash alone says little, and some people overlook it.',
          { think: { q: 'Why not store `allChecked` as a state of its own?', a: 'It can be calculated from the ticks. Two places for the same fact get out of step, for example when an item is moved away.' } }
        ]
      },
      {
        title: 'For the keyboard and the screen reader',
        body: [
        { word: ['fieldset and legend', 'Each list is a group with a heading: "Available, 3 items". The checkboxes inside need nothing more.'] },
        { ordered: ['An arrow alone is not a name. Give the buttons a text such as "Add ticked".', 'After moving, say what has happened: "2 items added" in a `role="status"`.', 'If the pressed button becomes inactive, `disabled` would throw the focus away. Use `aria-disabled` and ignore the press.'] },
        { stepper: 'move' },
        { think: { q: 'Why is dragging not enough as the only way?', a: 'It does not work with the keyboard and is hard for people with a tremor. WCAG 2.2, the guideline for accessible pages, demands a way without dragging. Dragging may be added, but the buttons remain.' } }
        ]
      },
      {
        title: 'Pressing Tab fifty times?',
        body: [
          'With 50 items in the left list, someone with a keyboard presses Tab 50 times to reach the buttons. That is correct, and still very tiring. What helps?',
          { word: ['Roving tabindex', 'Only **one** row can be reached with Tab: `tabIndex={0}`. All others have `-1`. The arrow keys move this 0 to the next row and set the focus there. So the whole list costs one Tab.'] },
          { play: { id: 'roving', title: 'Try it: arrows in a list', task: 'Add `PageDown` for ten rows. What must it do near the end?', js: "function nextRow(key, index, count) {\n  const go = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: count - 1 }[key];\n  return go === undefined ? index : Math.max(0, Math.min(count - 1, go));    // stop at the ends\n}\nlet row = 0;\nfor (const key of ['ArrowDown', 'ArrowDown', 'End', 'ArrowDown', 'Home', 'x']) {\n  row = nextRow(key, row, 5);\n  console.log(key.padEnd(10), '-> row', row, '| tabIndex:', [0, 1, 2, 3, 4].map(i => (i === row ? 0 : -1)).join(' '));\n}" } },
          'After moving, the row with the focus may be gone. Then the 0 has to go to the next remaining one, or to the heading if the list is empty. Otherwise the focus falls to the top of the page.',
          'Is this always necessary? In the interview build the simple version with ordinary checkboxes first. They work for everybody without any extra code. Then say: "With long lists I would add arrow keys." That shows that you know the price of both.',
          { think: { q: 'Simple checkboxes, or `role="listbox"` with arrow keys?', a: 'Checkboxes in a `<fieldset>`: safe, short, understood by every screen reader. A listbox is quicker for many entries, but you have to build all the keys yourself, and each forgotten one is a fault.' } }
        ]
      },
      {
        title: 'Search and "select all"',
        body: [
        'A usual extension: a search field above each list. The filter is one more derived value, and it raises a question.',
        { play: { id: 'search', title: 'Try it: hidden ticks', task: 'Somebody ticks "Read", then searches for "Wr" and presses "Add ticked". Which one is moved? Change the code so that only visible ones move.', js: 'const items = [{ id: 1, name: \'Read\' }, { id: 2, name: \'Write\' }];\nconst checked = new Set([1]);\nconst visible = items.filter(i => i.name.toLowerCase().includes(\'wr\'));\nconst all = items.filter(i => checked.has(i.id)).map(i => i.name);\nconst seen = visible.filter(i => checked.has(i.id)).map(i => i.name);\nconsole.log(\'all ticked:\', all);\nconsole.log(\'ticked and visible:\', seen);' } },
        { think: { q: 'Which behaviour do you choose?', a: 'Move only what can be seen. Otherwise something happens that the person does not notice. But keep the hidden ticks, and show the number: "1 more is ticked but hidden". Say this decision aloud in the interview.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Controlled by the parent', body: [
        'In a form, the parent wants to know the result. Then `right` is a prop: `<TransferList items={…} value={ids} onChange={…} />`. The ticks stay inside, because they interest nobody outside. This division is typical: the result belongs to the parent, the operation to the component.'
      ] },
      { title: 'Many items', body: [
        'With 5,000 items, each tick renders both lists. First step: `memo` for the row, and a stable `toggle`. Second step: render only the visible rows. The `Set` helps from the beginning, since `has` does not get slower with the size.'
      ] },
      { title: 'Saving', body: [
        'Send only the difference: which ids were added, which were removed. Two people may work on the same user. With the whole list, the second one would overwrite the changes of the first. With differences, both arrive.'
      ] },
      { title: 'A range with Shift', body: [
        'People expect that Shift and a click tick everything in between. Remember the index of the last click, and add all ids from there to here. `event.nativeEvent.shiftKey` is available in the change handler of a checkbox when it was clicked.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'TransferList.jsx', lang: 'jsx', src: 'function List({ title, items, checked, onToggle }) {\n  return (\n    <fieldset>\n      <legend>{title}, {items.length} items</legend>\n      {items.length === 0 && <p>Nothing here</p>}\n      <ul>\n        {items.map(item => (\n          <li key={item.id}>\n            <label>\n              <input type="checkbox" checked={checked.has(item.id)} onChange={() => onToggle(item.id)} />\n              {\' \'}{item.name}\n            </label>\n          </li>\n        ))}\n      </ul>\n    </fieldset>\n  );\n}\n\nfunction TransferList({ items, initialRight = [] }) {\n  const [right, setRight] = useState(() => new Set(initialRight));\n  const [checked, setChecked] = useState(() => new Set());\n  const [message, setMessage] = useState(\'\');\n\n  const leftItems = items.filter(item => !right.has(item.id));\n  const rightItems = items.filter(item => right.has(item.id));\n  const ids = (list, onlyChecked) => list.filter(i => !onlyChecked || checked.has(i.id)).map(i => i.id);\n\n  function toggle(id) {\n    const next = new Set(checked);\n    if (!next.delete(id)) next.add(id);\n    setChecked(next);\n  }\n\n  function move(list, to) {\n    if (list.length === 0) return;\n    const nextRight = new Set(right), nextChecked = new Set(checked);\n    for (const id of list) {\n      if (to === \'right\') nextRight.add(id); else nextRight.delete(id);\n      nextChecked.delete(id);\n    }\n    setRight(nextRight);\n    setChecked(nextChecked);\n    setMessage(list.length + (to === \'right\' ? \' added\' : \' removed\'));\n  }\n\n  const actions = [\n    [\'Add all\', ids(leftItems, false), \'right\'],\n    [\'Add ticked\', ids(leftItems, true), \'right\'],\n    [\'Remove ticked\', ids(rightItems, true), \'left\'],\n    [\'Remove all\', ids(rightItems, false), \'left\']\n  ];\n\n  return (\n    <div className="transfer">\n      <List title="Available" items={leftItems} checked={checked} onToggle={toggle} />\n      <div className="transfer-buttons">\n        {actions.map(([label, list, to]) => (\n          <button key={label} type="button" aria-disabled={list.length === 0} onClick={() => move(list, to)}>{label}</button>\n        ))}\n      </div>\n      <List title="Chosen" items={rightItems} checked={checked} onToggle={toggle} />\n      <p role="status">{message}</p>\n    </div>\n  );\n}', notes: ['**`next.delete(id)`** returns whether the id was in the `Set`. So `toggle` needs only one line.', '**The table of actions** is data. The four buttons cannot behave differently by mistake.', '**Two setters in one handler** lead to one render, because React batches them.', '**`aria-disabled`** keeps the focus on the button. The check at the top of `move` does the rest. Style it like a disabled button.'] } }
    ],
    mistakes: [
      { wrong: 'Two arrays that are changed at the same time.', right: 'One list and a `Set` for the side. Left and right are calculated.' },
      { wrong: 'Changing the `Set` in the state directly.', right: 'Copy it: `new Set(old)`.' },
      { wrong: 'Leaving the ticks after moving.', right: 'Remove the moved ids from the ticks.' },
      { wrong: 'Four functions for four buttons.', right: 'One function with a list of ids and a direction.' },
      { wrong: '`checked.add(id); setChecked(checked)`.', right: 'It is the same Set, so React does not render. Make a new one: `new Set(checked).add(id)`.' },
      { wrong: 'A checkbox "Select all" with only two states.', right: 'If some are ticked it shows a dash: set the property `indeterminate` through a ref.' }
    ],
    say: [
      'I keep one array of items and a Set with the ids on the right. Both lists are derived with filter, so an item can never be on two sides or get lost.',
      'The checked ids are a second Set for both lists. One move function takes the ids and a direction, and it also clears the moved ids from the checked set.',
      'For accessibility each list is a fieldset with a legend, the buttons have text, a status region says how many items moved, and I use aria-disabled so the focus is not lost.',
      'As a next step I would make it controlled, with value and onChange, so it fits into a form.'
    ],
    follow: [
      ['Would a reducer be better?', 'With two related states and several actions, yes, it is reasonable: `toggle` and `move` as actions, and both `Set`s in one object. The rules then stand in one pure function that is easy to test.'],
      ['How do you test it?', 'I tick "Read" by its label, click "Add ticked" and check that it is now in the group "Chosen". Then I check that "Add ticked" is marked as disabled again. The internal `Set` does not appear in the test.'],
      ['What if the items change while the component is open?', 'Ids that no longer exist stay in the `Set` but have no effect, since both lists are calculated from `items`. Before saving, I filter them out.'],
      ['Why ids and not indexes?', 'An index changes when the list is filtered or sorted. An id always means the same item.'],
      ['How do you build "Select all"?', 'I count how many of the visible ones are ticked. None is empty, all is a tick, in between `indeterminate`. A click ticks all as long as one is missing. Nothing of this is stored.'],
      ['What would you improve for long lists and the keyboard?', 'Arrow keys with a roving tabindex, so that the list needs only one Tab, and only draw the visible rows.']
    ],
    quiz: [
      ['What is stored about the two lists?', 'Only the ids of those on the right.'],
      ['How many `Set`s for the ticks are needed?', 'One.'],
      ['What does `move` do besides moving?', 'It removes the ticks of the moved items and announces the number.'],
      ['Why does `checked.add(id)` alone not work?', 'The reference stays the same, so React sees no change.'],
      ['Why `aria-disabled` and not `disabled`?', 'The button keeps the focus.'],
      ['How do you set `indeterminate` in React?', 'Through a ref, as a property of the element. There is no attribute and no prop.']
    ],
    takeaways: [
      'Each item stored once.',
      'Lists are calculated.',
      'One `move(ids, to)`.',
      'Clear ticks, keep focus, announce.',
      'Decide what happens to hidden ticks.'
    ],
    figures: [
      { id: 'state', viewBox: '0 0 360 190', title: 'Little state, two lists', desc: 'items and right give the left and right list; checked gives active buttons.', caption: 'Green is stored, blue is calculated in each render.',
        svg: `${B(4, 10, 100, 44, 'f-green', 'items')}${B(4, 72, 100, 44, 'f-green', 'right: Set')}${B(4, 134, 100, 44, 'f-green', 'checked: Set')}${A('M106 32 H196')}${A('M106 94 L196 44')}${A('M106 40 L196 88')}${A('M106 94 H196')}${A('M106 156 H196')}${B(200, 10, 154, 44, 'f-blue', 'left list')}${B(200, 72, 154, 44, 'f-blue', 'right list')}${B(200, 134, 154, 44, 'f-blue', 'active buttons')}` }
    ],
    steppers: [
      { id: 'move', viewBox: '0 0 360 150', title: 'Tick, move, tell', desc: 'Read is ticked on the left, moved to the right, the tick disappears, and 1 added is announced.',
        svg: frames([[['Read', 'Write'], ['Delete'], '', '', 'Nothing is ticked. "Add ticked" is off.'], [['✓ Read', 'Write'], ['Delete'], '', '', 'Read is ticked. Now the button is active.'], [['Write'], ['Read', 'Delete'], '1 added', '', 'The button moves Read to the right. The tick is gone, and the status is read aloud.']].map(([l, r, m, , t]) => [t, `${l.map((s, i) => B(6, 14 + i * 44, 130, 36, s[0] === '✓' ? 'f-yellow' : 'f-blue', s)).join('')}${r.map((s, i) => B(224, 14 + i * 44, 130, 36, 'f-green', s)).join('')}${A('M144 54 H216')}${m ? T(180, 130, m, 'd-bold d-mid') : ''}`])) }
    ],
    demos: [],
    prereqs: [['todo-list', 'lists in the state'], ['nested-checkbox-tree', 'chosen ids in a `Set`'], ['contact-form', 'status messages']],
    related: ['nested-checkbox-tree', 'data-table', 'tags-chips-input', 'todo-list', 'component-api-design'],
    staff: ['Name the invariant before you write the state.', 'Send differences to the server, not the whole list.', 'Ask what "all" means when a search is active.'],
    sources: [
      ['React: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['MDN: Set', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set'],
      ['W3C: Understanding WCAG 2.5.7, dragging movements', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']
    ],
    portal: { good: ['Store the items once plus a `Set` of ids on the right; both lists are derived with `filter`, so nothing can be on two sides.', 'One `Set` for ticks and one `move(ids, to)` for four buttons. Clear the moved ticks, announce the number, and use `aria-disabled` so the focus stays.'], code: { lang: 'jsx', tags: ['react', 'state', 'machine coding'], src: 'const left = items.filter(i => !right.has(i.id));\nconst chosen = items.filter(i => right.has(i.id));\nfunction move(ids, to) {\n  const nextRight = new Set(right), nextChecked = new Set(checked);\n  for (const id of ids) {\n    to === \'right\' ? nextRight.add(id) : nextRight.delete(id);\n    nextChecked.delete(id);\n  }\n  setRight(nextRight);\n  setChecked(nextChecked);\n}' } }
  });
})();
