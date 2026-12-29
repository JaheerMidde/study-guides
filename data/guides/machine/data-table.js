(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('data-table', {
    schema: 3,
    id: 'data-table',
    track: 'machine',
    order: 27,
    level: 'Hard',
    title: 'Data Table (sort, filter, paginate, select with indeterminate)',
    concepts: ['react', 'tables', 'derived state', 'accessibility', 'performance', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '75 min', needs: ['Sort, filter and pages in the right order', 'Selection survives paging', 'Header checkbox with a partial state', 'Loading, empty and error rows'], hints: ['Only four values belong in state: search text, sorting, page and the selected ids. Calculate everything else.', 'Always calculate in the same order: search, then sort, then cut out the page.', 'When the search text changes, set the page back to 1 in the same update.'] },
    goal: 'After this guide you can build a table that searches, sorts, cuts into pages and selects, with very little state and in the right order.',
    ask: ['How many rows are there, and does the server or the browser do the work?', 'What exactly does "select all" mean?', 'Does the selection survive changing the page?', 'Which columns can be sorted, and what type are they?'],
    plain: 'A table with 43 orders: search field, sorting by column, pages of ten, a box in front of each row. Each thing by itself is easy. Together they disturb each other: after searching, the page is empty. Sorting only sorts the ten visible ones. And "select all, delete" deletes rows that nobody sees at the moment. What is the order in this?',
    start: {
      know: 'You know `filter`, `sort`, `slice` and `useState`.',
      need: 'Only **four** things come from the person: search text, sorting, page, selected ids. Everything else is **calculated** from these, always in the same order: search, sort, cut. If you store nothing in addition, nothing can contradict anything.'
    },
    words: [
      ['Derived', 'Calculated from something else, so not stored.'], ['Comparator', 'A function that says which of two comes first.'], ['Intl.Collator', 'Compares texts as people do: "ä" at "a", 9 before 10.'], ['Stable sorting', 'Equal ones keep their order.'], ['Reducer', 'Changes several things in one step.'], ['indeterminate', 'The half state of a checkbox: some, not all.'], ['aria-sort', 'Tells by which column it is sorted.'], ['scope', 'Says for which cells a header counts.'], ['caption', 'The heading of a table.'], ['Bulk action', 'One action for many rows.'],
      ['Editable cell', 'A cell whose value can be changed directly in the table.'],
      ['Draft', 'The typed text that is not yet accepted.']
    ],
    big: [
      { figure: 'pipe' },
      { ordered: ['Four things are state.', 'Sort by type.', 'Searching puts the page back.', 'Selection by id.', 'What does "all" mean?', 'A real table.'] }
    ],
    lesson: [
      {
        title: 'Four things are state',
        body: [
          { word: ['Derived', 'The visible rows are **not** state. They follow from rows, search, sorting and page. So one pure function, always in the same order:'] },
          { play: { id: 'view', title: 'Try it: the order decides', js: "const rows = [5, 3, 9, 1, 7, 2].map(n => ({ id: n, name: 'Order ' + n }));\nconst size = 3;\n\nconst right = rows.toSorted((a, b) => a.id - b.id).slice(0, size);       // sort, then cut\nconst wrong = rows.slice(0, size).toSorted((a, b) => a.id - b.id);       // cut, then sort\nconsole.log('right:', right.map(r => r.id));\nconsole.log('wrong:', wrong.map(r => r.id));", task: 'Which row is missing on page 1 in the wrong version? Would you notice it when trying it out?' } },
          { ordered: ['**search:** keep what fits', '**sort:** all that fit, not only ten', '**cut:** the present page'] },
          { think: { q: 'Someone stores `filteredRows` in a `useState` and updates it in an effect. What is the disadvantage?', a: 'Two truths, and one drawing too many. For a moment you see the old rows with the new search text. If a row changes, it must be updated in both.' } }
        ]
      },
      {
        title: 'Sort by type',
        body: [
          { word: ['Comparator', 'Gives a negative number if `a` comes first, a positive one if `b` does. For numbers `a - b`. For texts it is more difficult:'] },
          { word: ['Intl.Collator', 'Knows languages and numbers in texts:'] },
          { play: { id: 'sort', title: 'Try it: three traps', js: "const texts = ['Item 10', 'item 9', 'Älm', 'Zoo'];\nconsole.log('simple:  ', [...texts].sort());\nconst names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });     // make it once\nconsole.log('Collator:', [...texts].sort(names.compare));\n\nconst prices = [20, null, 5, null, 900];\nconst byPrice = down => (a, b) =>\n  a === null || b === null ? (a === null) - (b === null) : (down ? b - a : a - b);\nconsole.log('up:  ', prices.toSorted(byPrice(false)));\nconsole.log('down:', prices.toSorted(byPrice(true)));", task: 'Where are the empty ones when sorting downwards? Why is it good that they are not at the top there?' } },
          { word: ['Stable sorting', 'JavaScript keeps the order of equal ones. So you can sort by name first and then by city, and within a city the names are still in order.'] },
          'And do not use `rows.sort()`: it changes the list of the parent. `toSorted()` gives a new one.',
          { think: { q: 'Why make the `Collator` only once, outside of the function?', a: 'Making it is expensive, comparing is cheap. `a.localeCompare(b, …)` with options makes a new one each time, and with ten thousand rows that is many times slower.' } }
        ]
      },
      {
        title: 'Searching puts the page back',
        body: [
          'Someone is on page 4 and searches for "Bag". Three hits. Page 4 does not exist any more: an empty table.',
          { word: ['Reducer', 'So search text and page must change **together**, in one step:'] },
          { lines: { title: 'reducer', lang: 'js', rows: [
            ['function reducer(state, action) {', 'The reducer gets the old state and what has happened, and gives back the new state.'],
            ['  switch (action.type) {', 'Decide by the kind of event.'],
            ['    case \'search\': return { ...state, text: action.text, page: 1 };', 'A new search text, and back to page 1 in the **same** step.'],
            ['    case \'sort\': {', 'A click on a column heading.'],
            ['      const same = state.key === action.key;', 'Was the table already sorted by this column?'],
            ['      return { ...state, key: action.key, down: same && !state.down, page: 1 };', 'If so, turn the direction around. If not, begin upwards with the new column. In both cases go back to page 1.'],
            ['    }', ''],
            ['    case \'page\': return { ...state, page: action.page };', 'Turning the page changes only the page.'],
            ['    case \'select\': return { ...state, selected: action.selected };', 'The new selection. The page stays where it is.'],
            ['  }', ''],
            ['}', '']
          ] } },
          'With an effect ("if text changes, set the page to 1") React would first draw the empty page, and then the right one.',
          'In addition a net in the calculation: `Math.min(page, pages)`. If rows are deleted, the page can also become too large.',
          { stepper: 'search' },
          { think: { q: 'Which click on the header does what?', a: 'First click on a column: upwards. The second on the same one: downwards. Another column begins upwards again.' } }
        ]
      },
      {
        title: 'Selection by id',
        body: [
          'Store the **ids** in a `Set`, not the positions and not the rows. So the selection survives sorting, searching and changing the page.',
          { word: ['indeterminate', 'The box in the header has three states: none, some, all. "Some" is a line instead of a tick. There is no HTML attribute for it, only a property of the element:'] },
          { lines: { title: 'three states', lang: 'jsx', rows: [
            ['const count = visible.filter(r => selected.has(r.id)).length;', 'How many of the visible rows are selected?'],
            ['<input', 'The checkbox in the head of the table.'],
            ['  type="checkbox"', 'A normal checkbox.'],
            ['  aria-label="Select this page"', 'There is no visible text beside it, so screen readers get this name.'],
            ['  checked={visible.length > 0 && count === visible.length}', 'Ticked if **all** visible rows are selected. An empty page does not count.'],
            ['  ref={box => { if (box) box.indeterminate = count > 0 && count < visible.length; }}', 'The dash for "some of them". HTML has no attribute for it, so we set it on the element through a ref.'],
            ['  onChange={togglePage}', 'A click selects the whole page, or removes the selection.'],
            ['/>', '']
          ] } },
          { think: { q: 'Why `visible.length > 0 &&`?', a: 'With an empty page 0 === 0 is true. The box would be ticked although there is nothing.' } }
        ]
      },
      {
        title: 'How fast must it be?',
        body: [
          'The four steps run at each change: search, sort, cut, draw. How much time do they take? Do not guess, measure:',
          { play: { id: 'speed', title: 'Try it: where does the time go?', task: 'Change `count` to 100,000. Which step grows the most?', js: "const count = 5000;\nconst rows = Array.from({ length: count }, (_, i) => ({ id: i, name: 'Bag ' + (i * 7919) % count }));\nconst collator = new Intl.Collator('en', { numeric: true });\nconst time = (name, f) => { const t = performance.now(); const r = f(); console.log(name.padEnd(28), (performance.now() - t).toFixed(1), 'ms'); return r; };\n\nconst found = time('search', () => rows.filter(r => r.name.includes('1')));\ntime('sort with the collator', () => found.toSorted((a, b) => collator.compare(a.name, b.name)));\ntime('sort, a new one each time', () => found.slice(0, 500).toSorted((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })));\ntime('cut out ten', () => found.slice(0, 10));" } },
          'The third line sorts only 500 rows. `localeCompare` with settings may prepare everything again for each comparison, and there are thousands of comparisons. That is why the `Collator` is made once.',
          'A picture must be ready within 16 milliseconds, otherwise typing feels tough. For up to some thousand rows the calculation is far below that. The **drawing** costs more: 5,000 rows with 6 cells are 30,000 elements. That is why you cut, and does not only calculate quickly.',
          { table: { title: 'What helps?', head: ['Problem', 'Remedy'], rows: [
            ['the calculation runs although only a tick has changed', '`useMemo` with `rows, text, key, direction`'],
            ['typing is tough', '`useDeferredValue(text)`: the field reacts at once, the table a little later'],
            ['too many rows on one page', 'fewer per page, or a virtual list'],
            ['too many rows in the browser', 'search, sort and cut on the server']
          ] } },
          { think: { q: 'Why is `cut` so cheap?', a: '`slice(0, 10)` only takes ten references. It does not look at the other thousands.' } }
        ]
      },
      {
        title: 'What does "all" mean?',
        body: [
          'This is the most important question in the whole guide, and you ask it **before** building. "Select all" can mean three things: these 10, all 43 that fit the search, or all 5,000 in the database.',
          'A good solution, known from mail programs: the box in the header selects **this page**. Then a line appears: "10 selected. Select all 43 matching?"',
          { word: ['Bulk action', 'And with "Delete" only what one **sees** may be hit. If a search hides three selected rows, say so:'] },
          { play: { id: 'bulk', title: 'Try it: what is deleted?', js: "const rows = ['Pen', 'Pencil', 'Bag', 'Book'].map((name, id) => ({ id, name }));\nconst selected = new Set([0, 2]);                          // Pen and Bag\nconst matching = rows.filter(r => r.name.startsWith('Pen'));  // search: \"Pen\"\n\nconst hit = matching.filter(r => selected.has(r.id));\nconst hidden = selected.size - hit.length;\nconsole.log('Delete ' + hit.length + ' row' + (hit.length === 1 ? '' : 's') + '?', hit.map(r => r.name));\nif (hidden) console.log(hidden + ' selected row is hidden by the search and stays.');", task: 'Instead, delete everything in `selected`. Which row would disappear without anybody having seen it?' } },
          { demo: 0 },
          { think: { q: 'With 5,000 rows on the server: do you send 5,000 ids when deleting?', a: 'No, send the description: this search text, except these three ids. And the server says beforehand how many that would be.' } }
        ]
      },
      {
        title: 'A real table',
        body: [
          'Take `<table>`, not `<div>`. Then a screen reader can go from cell to cell and says each time to which column it belongs.',
          { lines: { title: 'What belongs to it', lang: 'jsx', rows: [
            ['<caption>Orders</caption>', 'The heading. The first thing one hears.'],
            ['<th scope="col" aria-sort="ascending">', 'Header of a column, sorted upwards.'],
            ['  <button>Price</button>', 'Sorting is a click: so a button **in** the header.'],
            ['<th scope="row">Order 7</th>', 'The first cell names the row.'],
            ['<p role="status">3 of 43 orders</p>', 'Announces the result after searching.']
          ] } },
          { word: ['caption', 'Belongs into the table as the first element.'] },
          { word: ['scope', 'Says: this header counts for the column, or for the row.'] },
          { word: ['aria-sort', 'Only on the column that is sorted at the moment.'] },
          { demo: 1 },
          'And do not forget the other states: loading, empty ("Nothing found for "xyz""), error. Each as one row over all columns.',
          { think: { q: 'Why not simply `<th onClick>`?', a: 'A header cannot take the focus and does not react to Enter. The mouse would work, the keyboard not.' } }
        ]
      },
      {
        title: 'Change a value in the table',
        body: [
          '"Can you edit the price directly?" This follow-up comes nearly always. It sounds small, but it brings a second mode into the table: **reading** and **editing**.',
          { word: ['Editable cell', 'It shows a value. After a press it becomes a field. Then it is saved or cancelled, and it shows the value again.'] },
          { table: { title: 'What people expect', head: ['Action', 'Result'], rows: [
            ['press on the button in the cell, or Enter', 'a field with the old value, everything selected'],
            ['Enter', 'save, focus back on the button in the cell'],
            ['Escape', 'cancel, the old value is there again'],
            ['Tab', 'save, and go to the next one'],
            ['leaving the field', 'save. Many forget Enter.'],
            ['a value that is not allowed', 'the field stays open, with a message']
          ] } },
          { word: ['Draft', 'What is in the field while typing. It is not yet the value of the table.'] },
          'The draft lives in the **cell** and not in the state of the table. Otherwise the table would sort again at each letter, and the row would jump away under your fingers.',
          { lines: { title: 'one cell', lang: 'jsx', rows: [
            ['function PriceCell({ row, onSave }) {', 'Gets the row, and a function that saves.'],
            ['  const [draft, setDraft] = useState(null);', '`null` means: only reading.'],
            ['  const button = useRef(null);', 'For the focus afterwards.'],
            ['  if (draft === null) return (', 'The normal look.'],
            ['    <button ref={button} aria-label={`Price of order ${row.id}: ${row.price}. Edit`} onClick={() => setDraft(String(row.price))}>', 'A real button. So the keyboard works, and the name says what it is about.'],
            ['      {row.price}', 'The value.'],
            ['    </button>', 'The end of the reading mode.'],
            ['  );', 'From here on: editing.'],
            ['  function finish(save) {', 'Called with `true` for saving, `false` for cancelling.'],
            ['    const n = Number(draft);', 'Text becomes a number.'],
            ["    if (save && (draft.trim() === '' || !(n >= 0))) return;", 'Not allowed: stay open. The message stands below the field.'],
            ['    if (save && n !== row.price) onSave(row.id, { price: n });', 'Only if something has really changed.'],
            ['    setDraft(null);', 'Back to reading.'],
            ['  }', 'The end.']
          ] } },
          'And after `setDraft(null)`: set the focus back to the button, in a layout effect, because the button comes into being only with the next drawing.',
          '**The trap with sorting.** The table is sorted by price. Someone changes 10 to 900. The row belongs on page 5 now and disappears. Correct, but confusing. Two answers:',
          { ordered: ['Do not sort again at once. Keep the order until someone presses the header or searches.', 'Or sort at once and say it: "Order 7 is now on page 5", with a link to it.'] },
          { play: { id: 'order', title: 'Try it: keep the order while editing', task: 'Press "sort" again at the end. Where does order 2 go?', js: "let rows = [{ id: 1, price: 10 }, { id: 2, price: 20 }, { id: 3, price: 30 }];\nlet order = rows.toSorted((a, b) => a.price - b.price).map(r => r.id);      // remember only the ids\n\nconst byId = id => rows.find(r => r.id === id);\nconst show = title => console.log(title.padEnd(26), order.map(id => `#${id}: ${byId(id).price}`).join('  '));\nshow('sorted by price');\n\nrows = rows.map(r => r.id === 2 ? { ...r, price: 900 } : r);                // someone edits order 2\nshow('edited, same order');                                                 // it stays under the mouse\n\norder = rows.toSorted((a, b) => a.price - b.price).map(r => r.id);          // only on request\nshow('sorted again');" } },
          '**Saving** goes as in the other guides: show the new value at once, send it, and take back only this cell if it fails. Then open the field again with the typed text and the reason. Nothing is worse than typing everything once more.',
          { think: { q: 'Two people edit the same order. The second one overwrites the first one without knowing it. How do you notice this?', a: 'Send the version of the row, a number that the server raises at each change. If it is no longer the current one, the server answers 409 (conflict), and you show both values.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When does the server do it?', body: [
        'As soon as not all rows are in the browser. Then **all three** (search, sort, cut) belong on the server. A mixture sorts the wrong ten rows.'
      ] },
      { title: 'Quick with many rows', body: [
        'With some thousand rows `useMemo` around the calculation is enough. With slow typing: `useDeferredValue` for the search text.'
      ] },
      { title: 'On the phone', body: [
        'Let the table scroll sideways in a box (`overflow-x: auto`, focusable), with a fixed first column. Turning rows into cards by CSS often takes the table meaning away.'
      ] },
      { title: 'State in the address', body: [
        'Search, sorting and page belong in the address, so that you can share the view. The selection does not.'
      ] }
    ],
    walk: [
      'The whole table:',
      { code: { label: 'DataTable.jsx', lang: 'jsx', src: "import { useMemo, useReducer } from 'react';\n\nconst names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });\nconst compare = { text: names.compare, number: (a, b) => a - b };\n\nexport function view(rows, columns, { text, key, down, page }, size) {\n  const type = columns.find(c => c.key === key).type;\n  const matching = rows.filter(r => columns.some(c => String(r[c.key] ?? '').toLowerCase().includes(text.toLowerCase())));\n  const sorted = matching.toSorted((a, b) => {\n    const x = a[key] ?? null, y = b[key] ?? null;\n    if (x === null || y === null) return (x === null) - (y === null);      // empty ones last\n    return (down ? -1 : 1) * compare[type](x, y);\n  });\n  const pages = Math.max(1, Math.ceil(sorted.length / size));\n  const at = Math.min(page, pages);\n  return { matching: sorted, visible: sorted.slice((at - 1) * size, at * size), pages, at };\n}\n\nfunction reducer(state, a) {\n  if (a.type === 'search') return { ...state, text: a.text, page: 1 };\n  if (a.type === 'sort') return { ...state, key: a.key, down: state.key === a.key && !state.down, page: 1 };\n  if (a.type === 'page') return { ...state, page: a.page };\n  return { ...state, selected: a.selected };\n}\n\nexport function DataTable({ caption, rows, columns, size = 10, onDelete }) {\n  const [state, dispatch] = useReducer(reducer, { text: '', key: columns[0].key, down: false, page: 1, selected: new Set() });\n  const { matching, visible, pages, at } = useMemo(() => view(rows, columns, state, size), [rows, columns, state, size]);\n\n  const isOn = r => state.selected.has(r.id);\n  const onPage = visible.filter(isOn).length, hit = matching.filter(isOn);\n  const hidden = rows.filter(isOn).length - hit.length;\n  function choose(list, on) {\n    const selected = new Set(state.selected);\n    for (const r of list) on ? selected.add(r.id) : selected.delete(r.id);\n    dispatch({ type: 'select', selected });\n  }\n  const full = visible.length > 0 && onPage === visible.length;\n\n  return (\n    <>\n      <label>Search <input type=\"search\" value={state.text} onChange={e => dispatch({ type: 'search', text: e.target.value })} /></label>\n      <p role=\"status\">{matching.length} of {rows.length} rows</p>\n      {hit.length > 0 && (\n        <p>\n          {hit.length} selected{hidden > 0 && ` (${hidden} more hidden by the search)`}{' '}\n          {full && hit.length < matching.length && <button onClick={() => choose(matching, true)}>Select all {matching.length}</button>}\n          <button onClick={() => onDelete(hit.map(r => r.id))}>Delete {hit.length}</button>\n        </p>\n      )}\n      <table>\n        <caption>{caption}</caption>\n        <thead>\n          <tr>\n            <th scope=\"col\">\n              <input type=\"checkbox\" aria-label=\"Select this page\" checked={full}\n                ref={box => { if (box) box.indeterminate = onPage > 0 && !full; }}\n                onChange={() => choose(visible, !full)} />\n            </th>\n            {columns.map(c => (\n              <th key={c.key} scope=\"col\" aria-sort={state.key !== c.key ? undefined : state.down ? 'descending' : 'ascending'}>\n                <button onClick={() => dispatch({ type: 'sort', key: c.key })}>{c.label}</button>\n              </th>\n            ))}\n          </tr>\n        </thead>\n        <tbody>\n          {visible.map(r => (\n            <tr key={r.id}>\n              <td><input type=\"checkbox\" aria-label={'Select ' + r[columns[0].key]} checked={isOn(r)} onChange={() => choose([r], !isOn(r))} /></td>\n              {columns.map((c, i) => i === 0 ? <th key={c.key} scope=\"row\">{r[c.key]}</th> : <td key={c.key}>{r[c.key] ?? '–'}</td>)}\n            </tr>\n          ))}\n          {visible.length === 0 && <tr><td colSpan={columns.length + 1}>Nothing found for \"{state.text}\".</td></tr>}\n        </tbody>\n      </table>\n      <nav aria-label=\"Pages\">\n        <button disabled={at === 1} onClick={() => dispatch({ type: 'page', page: at - 1 })}>Back</button>\n        {' '}Page {at} of {pages}{' '}\n        <button disabled={at === pages} onClick={() => dispatch({ type: 'page', page: at + 1 })}>Next</button>\n      </nav>\n    </>\n  );\n}" } },
      { lines: { title: 'Look at these places', lang: 'jsx', rows: [
        ['view(…)', 'Pure. Search, sort, cut can be tested without React.'],
        ['const hit = matching.filter(isOn)', 'Only what fits the search may be deleted.'],
        ['full', 'Decides about the tick, the offer "all 43", and what a click does.'],
        ['Math.min(page, pages)', 'After deleting, you never stand on an empty page.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Storing filtered and sorted rows as state.', right: 'Calculate them.' },
      { wrong: 'First cut, then sort.', right: 'Cut last.' },
      { wrong: 'An effect that sets the page to 1.', right: 'Both in one step, in the reducer.' },
      { wrong: 'Deleting all selected ids.', right: 'Only the ones that are visible in the search. Name the rest.' },
      { wrong: 'The server cuts, the browser sorts.', right: 'One side does everything.' },
      { wrong: 'The draft of a cell in the state of the whole table.', right: 'Then the table sorts at each letter. Keep the draft in the cell, and give only the finished value to the table.' }
    ],
    say: [
      'I begin with the state. Only four things come from the person: search, sorting, page, selected ids. Everything else I calculate in a pure function: search, sort, cut.',
      'I sort by type, texts with one `Intl.Collator`, empty values always at the end, and on a copy.',
      'Searching must put the page back to 1 in the same step. So I take a reducer, not an effect.',
      'Before "select all" I ask what it means. The box selects this page, then I offer all matching ones with the number. An action hits only what you can see.'
    ],
    follow: [
      ['How do you do it with 100,000 rows?', 'On the server: search, sorting and page as parameters, with an index per sortable column. The browser shows ten rows. I cancel old requests, so that a late answer does not overwrite a newer one.'],
      ['How do you sort by several columns?', 'A list of sortings. The comparator goes through them until one does not give 0.'],
      ['How do you make the header stick?', '`position: sticky; top: 0` on the `<th>`, with a background colour. The box around it must be the one that scrolls.'],
      ['Which library would you take?', 'TanStack Table: it does exactly this calculation and leaves the HTML to you.'],
      ['How do you make a cell editable?', 'A button that becomes a field. Enter and leaving save, Escape cancels, the focus goes back to the button. The draft lives in the cell, and I do not sort again while editing.'],
      ['Two people change the same row. What happens?', 'I send the version number of the row. If it is old, the server answers 409, and I show both values.']
    ],
    quiz: [
      ['Which four things are state?', 'Search text, sorting, page, selected ids.'],
      ['In which order is it calculated?', 'Search, sort, cut.'],
      ['Where do empty values go?', 'Always to the end.'],
      ['What must happen when searching?', 'The page goes back to 1, in the same step.'],
      ['How do you set the half state?', 'With the property `indeterminate` on the element.'],
      ['Which rows does "Delete" hit?', 'Only selected ones that fit the search.'],
      ['The table is sorted by price, and someone edits a price. Should the row jump at once?', 'Better not. Keep the order until someone sorts or searches again, or tell where the row has gone.']
    ],
    takeaways: [
      'Little state, calculate the rest.',
      'Search, sort, cut.',
      'What belongs together changes together.',
      'Ask what "all" means.',
      'Real table, buttons in the header.'
    ],
    figures: [
      {
        id: 'pipe', viewBox: '0 0 360 180', title: 'One way through',
        desc: '43 rows, search 12, sort 12, cut 10. State above feeds.',
        caption: 'Yellow comes from the person. Blue is calculated again each time.',
        svg: `${B(4, 90, 72, 50, 'f-grey', '43', 'rows')}${[['search', '12', 'fit'], ['sorting', '12', 'sorted'], ['page', '10', 'visible']].map(([s, n, l], i) => B(94 + i * 92, 10, 76, 36, 'f-yellow', s) + A(`M${132 + i * 92} 46 V86`) + A(`M${i ? 168 + (i - 1) * 92 : 76} 115 H${90 + i * 92}`) + B(94 + i * 92, 90, 74, 50, 'f-blue', n, l)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'search', viewBox: '0 0 360 150', title: 'Search on page 4',
        desc: 'Page 4 of 5. Search: 3 hits, 1 page. With effect: empty then page 1. With reducer: page 1 at once.',
        svg: frames([['page 4 of 5', 'rows 31 to 40', 'f-blue', 'Before searching.'], ['page 4 of 1', 'nothing', 'f-red', 'With an effect: React first draws page 4 of the three hits. It is empty.'], ['page 1 of 1', '3 rows', 'f-yellow', 'Then the effect runs, and it draws a second time.'], ['page 1 of 1', '3 rows', 'f-green', 'With a reducer: search and page change together. Only this one picture.']].map(([a, b, c, t]) => [t, B(80, 36, 200, 70, c, a, b)]))
      }
    ],
    demos: [
      {
        title: 'Search, sort, turn pages',
        intro: 'Nine products, three per page. Compare both orders.',
        markup: `<div class="demo-controls"><label>Search <input type="search" class="dt-s" size="8"></label><label>Order <select class="dt-o"><option value="0">search, sort, cut</option><option value="1">cut, search, sort</option></select></label><button type="button" class="dt-b">Sort by price</button><button type="button" class="dt-p">Next page</button></div><div class="demo-stage"><ul class="dt-l"></ul></div><p class="demo-readout dt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Pen', 20], ['Bag', 900], ['Book', 150], ['Pencil', 10], ['Lamp', 700], ['Pen case', 90], ['Ball', 60], ['Clock', 400], ['Bottle', 250]]; let down = null, page = 1;
          function draw() { const q = $('.dt-s').value.toLowerCase(); const f = l => l.filter(r => r[0].toLowerCase().includes(q)), s = l => down === null ? l : l.toSorted((a, b) => down ? b[1] - a[1] : a[1] - b[1]); let v, n; if ($('.dt-o').value === '0') { const a = s(f(R)); n = Math.max(1, Math.ceil(a.length / 3)); page = Math.min(page, n); v = a.slice(page * 3 - 3, page * 3); } else { n = 3; v = s(f(R.slice(page * 3 - 3, page * 3))); } $('.dt-l').replaceChildren(...v.map(r => { const li = document.createElement('li'); li.textContent = r[0] + ', ₹' + r[1]; return li; })); G.put($('.dt-r'), 'Page ' + page + ' of ' + n + (down === null ? '' : down ? ', expensive ones first' : ', cheap ones first') + (v.length ? '.' : '. Empty, although there may be hits on other pages!')); $('.dt-p').dataset.n = n; }
          $('.dt-s').addEventListener('input', () => { page = 1; draw(); }); $('.dt-o').addEventListener('change', () => { page = 1; draw(); }); $('.dt-b').addEventListener('click', () => { down = down === null ? false : !down; page = 1; draw(); }); $('.dt-p').addEventListener('click', () => { page = page % +$('.dt-p').dataset.n + 1; draw(); }); draw();
        },
        read: 'Sort by price: with the wrong order the cheapest pencil (₹10) is not on page 1.'
      },
      {
        title: 'What does the screen reader say?',
        intro: 'Someone goes from cell to cell and lands on "900".',
        markup: `<div class="demo-controls"><label>Built with <select class="sc-b"><option value="0">div and CSS grid</option><option value="1">table with td only</option><option value="2">table with th and scope</option></select></label></div><div class="demo-stage"><b class="sc-o"></b></div><p class="demo-readout sc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['"900"', 'Nine hundred what? You would have to remember where one is.'], ['"900, column 3"', 'A position, but no meaning.'], ['"Bag, price, 900"', 'Row, column, value. Complete.']];
          function draw() { const [o, r] = A[+$('.sc-b').value]; G.put($('.sc-o'), o); G.put($('.sc-r'), r); }
          $('.sc-b').addEventListener('change', draw); draw();
        },
        read: 'Two words more in the HTML, and the table makes sense without eyes.'
      }
    ],
    prereqs: [['pagination-ellipsis', 'the buttons for the pages'], ['nested-checkbox-tree', 'boxes with a half state'], ['memo-usememo-usecallback', 'when calculating again is worth avoiding']],
    related: ['pagination-ellipsis', 'virtualized-list-dynamic-heights', 'nested-checkbox-tree', 'offset-vs-cursor-pagination', 'refactor-form-usereducer', 'design-payment-dashboard'],
    staff: [
      'All work on one side: browser or server.',
      'A grid that can be edited is another product.',
      'Put the number on the button of a bulk action.',
      'Remove unknown ids when new rows arrive.'
    ],
    sources: [
      ['WAI: Tables Tutorial', 'https://www.w3.org/WAI/tutorials/tables/'],
      ['WAI: Sortable Table Example', 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/'],
      ['MDN: Intl.Collator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator'],
      ['MDN: Array.prototype.toSorted', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted'],
      ['MDN: indeterminate', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate'],
      ['React: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['TanStack Table', 'https://tanstack.com/table/latest']
    ],
    portal: {
      good: ['State is only search text, sorting, page and a `Set` of selected ids. One pure function does search, sort (on a copy, empty values last) and cut. A reducer changes search and page together, because an effect would first draw an empty page.', 'One `Intl.Collator`, made once. The box in the header means this page, then offer "Select all 43". Actions hit only selected rows that fit the search. Real `<table>`, `aria-sort` on the `<th>`, a button inside it.'],
      code: { lang: 'js', tags: ['react', 'tables', 'accessibility', 'machine coding'], src: "const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });\n\nconst matching = rows.filter(fits(text));\nconst sorted = matching.toSorted((a, b) => {\n  const x = a[key] ?? null, y = b[key] ?? null;\n  if (x === null || y === null) return (x === null) - (y === null);      // empty ones last\n  return (down ? -1 : 1) * compare[type](x, y);\n});\nconst pages = Math.max(1, Math.ceil(sorted.length / size));\nconst at = Math.min(page, pages);\nconst visible = sorted.slice((at - 1) * size, at * size);                // cut last" }
    }
  });
})();
