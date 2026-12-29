(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('file-explorer-tree', {
    schema: 3,
    id: 'file-explorer-tree',
    track: 'extras',
    order: 11,
    level: 'Hard',
    title: 'File explorer: an expandable folder tree with rename and keyboard support',
    concepts: ['react', 'data-structures', 'accessibility', 'ui'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a folder tree as in an editor: open, close, walk through with the keyboard, rename and remove.',
    ask: ['How many files, and are they all loaded at once?', 'Can files be renamed, moved, removed?', 'Can several be selected?', 'What must the keyboard be able to do?'],
    plain: 'On the left of a code editor there is a tree: folders, in them folders, in them files. One opens them, walks with the arrow keys, presses F2 and types a new name. If the data is stored like the picture, one in the other, every change becomes laborious. And the arrow keys: what does "down" mean, if the next row lies three levels higher?',
    start: {
      know: 'You know components, `Map` and `Set`, and how `tabIndex` works.',
      need: 'Two things are stored: the **entries** (each one knows its parent) and the **open** folders. From these you calculate a third one: a flat list of the rows that are visible right now. With this list everything becomes easy: "down" is the next row.'
    },
    words: [
      ['Entry', 'A file or a folder with its own id.'], ['Parent', 'The folder it lies in.'], ['Visible rows', 'The flat list of what can be seen now.'], ['Level', 'How deep a row lies.'], ['Intl.Collator', 'Compares names as people would.'], ['role="tree"', 'Tells a screen reader that this is a tree.'], ['Roving tabindex', 'Only one row can be reached with Tab.'], ['Type-ahead', 'Typing a letter jumps to a name.'], ['Blur', 'A field loses the focus.']
    ],
    big: [
      { figure: 'rows' },
      { ordered: ['Store only the parent.', 'Calculate the visible rows.', 'The keys as a function.', 'One stop for Tab.', 'Rename in place.', 'Remove, and where to go.'] }
    ],
    lesson: [
      {
        title: 'Store only the parent',
        body: [
          { word: ['Entry', 'Each file and each folder has an id that never changes, a name, and whether it is a folder.'] },
          { word: ['Parent', 'And the id of the folder it lies in. This is **all** that is known of the order.'] },
          { play: { id: 'path', title: 'Try it: move a whole folder', js: "const files = new Map([\n  [1, { name: 'src', parent: null, folder: true }],\n  [2, { name: 'cart', parent: 1, folder: true }],\n  [3, { name: 'total.js', parent: 2 }],\n  [4, { name: 'old', parent: null, folder: true }],\n]);\nconst path = id => {\n  const f = files.get(id);\n  return (f.parent === null ? '' : path(f.parent) + '/') + f.name;\n};\nconsole.log(path(3));\nfiles.get(2).parent = 4;                        // one single change\nconsole.log(path(3));\nfiles.get(4).name = 'archive';\nconsole.log(path(3));", task: 'If the path itself were the id: how many ids would have to change now?' } },
          'Do not store a list of children as well. Two places for the same fact contradict each other sooner or later.',
          { think: { q: 'What must you check when moving a folder?', a: 'That it is not moved into itself or into one of its own subfolders. Otherwise both hang in a circle that belongs to nothing.' } }
        ]
      },
      {
        title: 'Three ways to store a tree',
        body: [
          'Interviewers often give you nested data and wait for what you do with it. Know the three forms and be able to change one into another:',
          { table: { title: 'Three forms', head: ['Form', 'Looks like', 'Good for', 'Weak at'], rows: [
            ['nested', '`{ name, children: [ … ] }`', 'drawing with recursion, a JSON file', 'changing one entry deep inside'],
            ['only the parent', '`{ id, parent, name }`', '**renaming, moving, saving**', 'finding the children: search or group'],
            ['path as text', "`'/src/list.js'`", 'looking at it, addresses', 'moving a folder changes all paths in it']
          ] } },
          { play: { id: 'convert', title: 'Try it: from nested to flat and back', task: 'Move `list.js` into the main folder: which one line changes in the flat form?', js: "const nested = { name: 'project', children: [\n  { name: 'src', children: [{ name: 'app.js' }, { name: 'list.js' }] },\n  { name: 'readme.md' },\n] };\nfunction flatten(root) {\n  const rows = [];\n  (function walk(node, parent) {\n    const id = rows.length + 1;                                       // give each entry a number\n    rows.push({ id, parent, name: node.name, folder: Boolean(node.children) });\n    node.children?.forEach(child => walk(child, id));\n  })(root, null);\n  return rows;\n}\nfunction nest(rows, parent = null) {                                  // the way back\n  return rows.filter(r => r.parent === parent)\n    .map(r => r.folder ? { name: r.name, children: nest(rows, r.id) } : { name: r.name });\n}\nconst rows = flatten(nested);\nrows.forEach(r => console.log(r));\nconsole.log('back again, the same:', JSON.stringify(nest(rows)[0]) === JSON.stringify(nested));" } },
          '`nest` goes through all rows for each folder. With 1,000 folders and 10,000 files that is 10 million looks. For large trees, group once by the parent first, `Map.groupBy(rows, r => r.parent)`, and then only look it up.',
          { think: { q: 'Why does each entry need an id, and the name is not enough?', a: 'Two folders can each contain an `index.js`. And after renaming, everything that refers to the entry would be broken: open, active, selected.' } }
        ]
      },
      {
        title: 'Calculate the visible rows',
        body: [
          'Which folders are open is a separate `Set` of ids. It belongs to the person and not to the files.',
          { word: ['Visible rows', 'From both comes a flat list. Walk through the tree, and only go **into** a folder if it is open.'] },
          { word: ['Level', 'On the way, count how deep you are.'] },
          { word: ['Intl.Collator', 'And sort as people count: folders first, and `file 2` before `file 10`.'] },
          { play: { id: 'rows', title: 'Try it: the flat list', js: "const files = [\n  { id: 1, name: 'src', parent: null, folder: true }, { id: 2, name: 'file 10.js', parent: 1 },\n  { id: 3, name: 'file 2.js', parent: 1 }, { id: 4, name: 'docs', parent: null, folder: true },\n  { id: 5, name: 'plan.md', parent: 4 }, { id: 6, name: 'a.txt', parent: null },\n];\nconst byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });\nfunction rowsOf(open) {\n  const inside = Map.groupBy(files, f => f.parent), rows = [];\n  const walk = (parent, level) => {\n    const list = (inside.get(parent) ?? []).toSorted((a, b) => !!b.folder - !!a.folder || byName.compare(a.name, b.name));\n    for (const f of list) { rows.push({ ...f, level }); if (open.has(f.id)) walk(f.id, level + 1); }\n  };\n  walk(null, 1);\n  return rows;\n}\nfor (const r of rowsOf(new Set([1]))) console.log('  '.repeat(r.level - 1) + r.name);", task: 'Open 4 as well. Then sort with a plain `.sort()` and compare.' } },
          'Even with 10,000 files this takes only a few milliseconds. So simply calculate it, and do not store it.',
          { think: { q: 'Why does a flat list also help with drawing?', a: 'Only a few dozen rows are visible at a time. With a flat list you can draw only these (virtual list). With nested components that is hard.' } }
        ]
      },
      {
        title: 'The keys as a function',
        body: [
          'In a tree the arrows have fixed meanings that people know from their system:',
          { table: { title: 'What the keys do', head: ['Key', 'Closed folder', 'Open folder', 'File'], rows: [
            ['right', 'open', 'to the first child', 'nothing'],
            ['left', 'to the parent', 'close', 'to the parent'],
            ['up, down', 'next visible row', 'the same', 'the same'],
            ['Home, End', 'first, last row', 'the same', 'the same']
          ] } },
          'Write this as a **pure function**: rows, place and key go in, an answer comes out. It can be tested without any page.',
          { stepper: 'walk' },
          { play: { id: 'keys', title: 'Try it: ask the function', js: "const rows = [\n  { id: 'src', level: 1, folder: true, open: true, parent: null }, { id: 'cart', level: 2, folder: true, open: false, parent: 'src' },\n  { id: 'app.js', level: 2, parent: 'src' }, { id: 'docs', level: 1, folder: true, open: false, parent: null },\n];\nfunction answer(rows, id, key) {\n  const at = rows.findIndex(r => r.id === id), row = rows[at];\n  switch (key) {\n    case 'ArrowDown': return { go: rows[at + 1]?.id ?? id };\n    case 'ArrowUp': return { go: rows[at - 1]?.id ?? id };\n    case 'ArrowRight': return !row.folder ? null : !row.open ? { open: id } : { go: rows[at + 1]?.level > row.level ? rows[at + 1].id : id };\n    case 'ArrowLeft': return row.open ? { close: id } : row.parent && { go: row.parent };\n  }\n}\nconsole.log(answer(rows, 'cart', 'ArrowRight'));\nconsole.log(answer(rows, 'src', 'ArrowRight'));\nconsole.log(answer(rows, 'app.js', 'ArrowLeft'));\nconsole.log(answer(rows, 'app.js', 'ArrowDown'));", task: 'What does "right" answer for an open folder without contents?' } },
          { word: ['Type-ahead', 'And letters: anyone who types "p", "l" lands at the next name that begins with "pl". After half a second it begins again.'] },
          { think: { q: 'Why does "right" not open and go in at the same time?', a: 'Then nobody could only open a folder and look into it. One press, one thing.' } }
        ]
      },
      {
        title: 'One stop for Tab',
        body: [
          { word: ['Roving tabindex', 'Nobody wants to press Tab 300 times to get past the tree. So only the active row has `tabIndex={0}`, all others `-1`. The arrows move this.'] },
          { word: ['role="tree"', 'The rows are flat, so the screen reader has to be told how deep they are:'] },
          { lines: { title: 'One row', lang: 'jsx', rows: [
            ['role="treeitem"', 'The container around has `role="tree"` and a name.'],
            ['aria-level={row.level}', 'How deep.'],
            ['aria-expanded={row.folder ? row.open : undefined}', 'Only with folders.'],
            ['aria-setsize={row.of} aria-posinset={row.place}', '"2 of 5" in this folder.'],
            ['tabIndex={row.id === active ? 0 : -1}', 'One stop.']
          ] } },
          'What if the active row disappears, because someone closes a folder above it? Then **no** row has the 0, and Tab no longer finds the tree. So calculate: if it is not visible, take its nearest visible parent.',
          { demo: 0 },
          { think: { q: 'Should `active` be a number in the list, or an id?', a: 'An id. When folders open or close, all numbers shift.' } }
        ]
      },
      {
        title: 'Rename in place',
        body: [
          'F2 turns the name into a field. For `total.js`, only `total` should be marked, so that nobody deletes the ending by accident.',
          'Then check: not empty, no `/`, and not a name that already exists in this folder. For the comparison ignore capital letters, and leave out the entry **itself**.',
          { word: ['Blur', 'The trap is at the end. Enter saves, the field disappears, and by disappearing it loses the focus. So `blur` comes as well, and saves a second time. And after Escape, `blur` saves what was just discarded.'] },
          { play: { id: 'once', title: 'Try it: only the first one counts', js: "function field(save) {\n  let over = false;\n  const end = keep => { if (over) return; over = true; keep ? save('new.js') : console.log('discarded'); };\n  return {\n    enter() { end(true); this.blur(); },         // the field disappears, so blur follows\n    escape() { end(false); this.blur(); },\n    blur() { end(true); },\n  };\n}\nconst save = name => console.log('saved', name);\nfield(save).enter();\nfield(save).escape();\nfield(save).blur();", task: 'Remove `if (over) return;`. What does Escape do now?' } },
          { think: { q: 'Should clicking somewhere else save or discard?', a: 'Most editors save, since the person has typed something. If the name is not allowed, then discard. Say it at the beginning, and do it the same everywhere.' } }
        ]
      },
      {
        title: 'Which names are allowed?',
        body: [
          '"Not empty, no `/`" is only the beginning. A name that works on a Mac can be impossible on Windows. If the files are later downloaded, you notice it too late.',
          { play: { id: 'names', title: 'Try it: check a name', task: 'Add: at most 255 letters. And what about a name that consists only of dots?', js: "function problemWith(name, others) {\n  const clean = name.trim();\n  if (clean === '') return 'Please enter a name.';\n  const bad = clean.match(/[\\\\/:*?\"<>|]/);                                 // forbidden on Windows\n  if (bad) return `\"${bad[0]}\" is not allowed in a name.`;\n  if (/^(con|prn|aux|nul|com\\d|lpt\\d)(\\.|$)/i.test(clean)) return 'Windows reserves this name.';\n  if (clean.endsWith('.')) return 'A name may not end with a dot.';\n  if (others.some(o => o.toLowerCase() === clean.toLowerCase())) return `\"${clean}\" already exists here.`;\n  return null;                                                              // everything is fine\n}\nfor (const name of ['list.js', 'LIST.js', '', 'a/b', 'nul.txt', 'new.js'])\n  console.log(JSON.stringify(name).padEnd(10), problemWith(name, ['list.js', 'app.js']) ?? 'ok');" } },
          'Why ignore capital letters? On Windows and usually on a Mac, `List.js` and `list.js` are the same file. On Linux they are two. If your tree allows both and someone downloads the folder, one overwrites the other.',
          'Show the message **below the field**, with `aria-describedby` and `aria-invalid`, and leave the field open. Never simply throw the typed name away.',
          'And the server checks again, because someone else may have created the same name in the meantime. Then the message comes a moment later, at the same place.',
          { think: { q: '"Copy" of `list.js` in the same folder: which name does it get?', a: '`list copy.js`, then `list copy 2.js`. Try numbers until `problemWith` finds nothing any more.' } }
        ]
      },
      {
        title: 'Remove, and where to go',
        body: [
          'If a folder is removed, everything in it goes as well. Collect the ids first by walking through.',
          'Then the focus needs a new place. The next row in the list could be a child that is just disappearing. So: the next row that lies **not deeper**. If there is none, the one above.',
          { play: { id: 'next', title: 'Try it: where to?', js: "const rows = [['src', 1], ['cart', 2], ['total.js', 3], ['list.js', 3], ['app.js', 2], ['docs', 1]]\n  .map(([id, level]) => ({ id, level }));\nfunction after(id) {\n  const at = rows.findIndex(r => r.id === id);\n  const next = rows.slice(at + 1).find(r => r.level <= rows[at].level);\n  return (next ?? rows[at - 1])?.id ?? null;\n}\nfor (const id of ['cart', 'list.js', 'docs', 'src']) console.log(id.padEnd(8), '->', after(id));", task: 'If `list.js` is removed, the focus goes to `app.js`. Would `total.js` be better?' } },
          'Do not ask "Are you sure?" each time. Remove at once, and offer "Undo". For this only keep the removed entries for a while.',
          { demo: 1 },
          { think: { q: 'Is undo easy with this storage?', a: 'Yes: put the removed entries back into the map. Each one still knows its parent, so everything is in its place again.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Load only when opening', body: [
        'With hundreds of thousands of files, the server gives only one level. When a folder is opened, load its contents, and meanwhile show a row "Loading …". The flat map simply gets more entries.'
      ] },
      { title: 'Several files', body: [
        'A set of ids and an anchor. Shift + arrow selects from the anchor up to here. For the range you need the visible rows again. The tree then gets `aria-multiselectable`.'
      ] },
      { title: 'Searching', body: [
        'Show the hits and all their parents, open. Remember which folders were open before, and restore this after the search.'
      ] },
      { title: 'Why not nested lists?', body: [
        'You can build it with `<ul>` in `<ul>` with `role="group"`. That is also right. Flat is easier for the keys, for virtual lists and for sorting.'
      ] }
    ],
    walk: [
      'The functions without a page:',
      { code: { label: 'tree.js', lang: 'jsx', src: "const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });\n\nexport function rowsOf(files, open) {\n  const inside = Map.groupBy(files.values(), f => f.parent), rows = [];\n  const walk = (parent, level) => {\n    const list = (inside.get(parent) ?? []).sort((a, b) => !!b.folder - !!a.folder || byName.compare(a.name, b.name));\n    list.forEach((f, i) => {\n      const isOpen = !!f.folder && open.has(f.id);\n      rows.push({ ...f, level, place: i + 1, of: list.length, open: isOpen });\n      if (isOpen) walk(f.id, level + 1);\n    });\n  };\n  walk(null, 1);\n  return rows;\n}\n\nexport function answer(rows, id, key) {\n  const at = rows.findIndex(r => r.id === id), row = rows[at];\n  switch (key) {\n    case 'ArrowDown': return { go: rows[at + 1]?.id ?? id };\n    case 'ArrowUp': return { go: rows[at - 1]?.id ?? id };\n    case 'Home': return { go: rows[0].id };\n    case 'End': return { go: rows.at(-1).id };\n    case 'ArrowRight':\n      if (!row.folder) return null;\n      return row.open ? { go: rows[at + 1]?.level > row.level ? rows[at + 1].id : id } : { toggle: id };\n    case 'ArrowLeft':\n      return row.open ? { toggle: id } : row.parent === null ? null : { go: row.parent };\n    case 'Enter': return row.folder ? { toggle: id } : { choose: id };\n    case 'F2': return { rename: id };\n    case 'Delete': return { remove: id };\n    default: return null;\n  }\n}\n\nexport function nameProblem(files, id, name) {\n  if (!name.trim()) return 'A name is needed.';\n  if (name.includes('/')) return 'No / in the name.';\n  const { parent } = files.get(id);\n  for (const f of files.values()) {\n    if (f.id !== id && f.parent === parent && byName.compare(f.name, name) === 0) return 'This name exists already.';\n  }\n  return null;\n}\n\nexport function without(files, id) {                       // the entry and everything in it\n  const gone = new Set([id]);\n  for (let before = 0; before !== gone.size;) {\n    before = gone.size;\n    for (const f of files.values()) if (gone.has(f.parent)) gone.add(f.id);\n  }\n  return new Map([...files].filter(([key]) => !gone.has(key)));\n}" } },
      'And the tree:',
      { code: { label: 'FileTree.jsx', lang: 'jsx', src: "import { useEffect, useRef, useState } from 'react';\n\nfunction NameField({ name, problem, onEnd }) {\n  const field = useRef(null), over = useRef(false);\n  const [error, setError] = useState(null);\n  useEffect(() => {\n    const dot = name.lastIndexOf('.');\n    field.current.focus();\n    field.current.setSelectionRange(0, dot > 0 ? dot : name.length);     // without the ending\n  }, [name]);\n  function end(value) { if (!over.current) { over.current = true; onEnd(value); } }\n  return (\n    <>\n      <input ref={field} defaultValue={name} aria-label={`New name for ${name}`} aria-invalid={!!error}\n        onBlur={e => end(problem(e.target.value) ? null : e.target.value.trim())}\n        onKeyDown={e => {\n          e.stopPropagation();                              // the arrows belong to the field now\n          if (e.key === 'Escape') end(null);\n          if (e.key === 'Enter') { const p = problem(e.target.value); p ? setError(p) : end(e.target.value.trim()); }\n        }} />\n      {error && <span role=\"alert\">{error}</span>}\n    </>\n  );\n}\n\nexport function FileTree({ start, label, onChoose }) {\n  const [files, setFiles] = useState(start);\n  const [open, setOpen] = useState(new Set());\n  const [chosen, setActive] = useState(null);\n  const [renaming, setRenaming] = useState(null);\n  const [removed, setRemoved] = useState(null);\n  const tree = useRef(null), refocus = useRef(false);\n  const rows = rowsOf(files, open);\n\n  let active = chosen;                                      // hidden or gone? then the nearest parent\n  while (active !== null && !rows.some(r => r.id === active)) active = files.get(active)?.parent ?? null;\n  active ??= rows[0]?.id ?? null;\n\n  useEffect(() => {\n    if (refocus.current) tree.current.querySelector('[tabindex=\"0\"]')?.focus();\n    refocus.current = false;\n  });\n  const toggle = id => setOpen(old => { const next = new Set(old); next.delete(id) || next.add(id); return next; });\n\n  function remove(id) {\n    const at = rows.findIndex(r => r.id === id);\n    const next = rows.slice(at + 1).find(r => r.level <= rows[at].level) ?? rows[at - 1];\n    setRemoved({ files, name: rows[at].name });\n    setFiles(without(files, id));\n    setActive(next?.id ?? null);\n  }\n  function onKeyDown(e) {\n    const a = active !== null && answer(rows, active, e.key);\n    if (!a) return;\n    e.preventDefault();\n    refocus.current = true;\n    if (a.go !== undefined) setActive(a.go);\n    if (a.toggle !== undefined) toggle(a.toggle);\n    if (a.choose !== undefined) onChoose(a.choose);\n    if (a.rename !== undefined) { refocus.current = false; setRenaming(a.rename); }\n    if (a.remove !== undefined) remove(a.remove);\n  }\n  return (\n    <section>\n      <div role=\"tree\" aria-label={label} ref={tree} onKeyDown={onKeyDown}>\n        {rows.map(r => (\n          <div key={r.id} role=\"treeitem\" aria-level={r.level} aria-setsize={r.of} aria-posinset={r.place}\n            aria-expanded={r.folder ? r.open : undefined} aria-selected={r.id === active}\n            tabIndex={r.id === active ? 0 : -1} style={{ paddingInlineStart: r.level * 16 }}\n            onClick={() => { setActive(r.id); r.folder ? toggle(r.id) : onChoose(r.id); }}>\n            {renaming === r.id\n              ? <NameField name={r.name} problem={n => nameProblem(files, r.id, n)} onEnd={name => {\n                  if (name) setFiles(new Map(files).set(r.id, { ...files.get(r.id), name }));\n                  refocus.current = true; setActive(r.id); setRenaming(null);\n                }} />\n              : r.name}\n          </div>\n        ))}\n      </div>\n      <p role=\"status\">{removed && `${removed.name} removed.`}</p>\n      {removed && <button onClick={() => { setFiles(removed.files); setRemoved(null); }}>Undo</button>}\n    </section>\n  );\n}" } },
      { lines: { title: 'Three places', lang: 'jsx', rows: [
        ['while (… !rows.some(…)) active = … parent', 'There is always exactly one row for Tab.'],
        ['e.stopPropagation()', 'In the field, left and right move the caret and not the tree.'],
        ['over.current', 'Enter, Escape, blur: the first one counts.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Parent **and** a list of children.', right: 'Only the parent. The rest is calculated.' },
      { wrong: 'The path as id.', right: 'An id of its own. Paths change.' },
      { wrong: '`names.sort()`', right: '`Intl.Collator` with `numeric`. 2 comes before 10.' },
      { wrong: 'All rows have `tabIndex={0}`.', right: 'Only the active one.' },
      { wrong: 'Escape and `blur` both act.', right: 'One function, and only the first call counts.' }
    ],
    say: [
      'I store the files flat, each with an id and its parent, and beside it the set of open folders. From these I calculate the flat list of visible rows, with level and place.',
      'With this list the keys are easy: down is the next row. I write them as a pure function. Right opens, and only the next press goes in. Left closes, or goes to the parent.',
      'The tree is one stop for Tab. If the active row disappears, its nearest visible parent takes over.',
      'When renaming, Enter, Escape and blur end in one function that runs once. After removing, the focus goes to the next row that is not deeper, and there is an undo.'
    ],
    follow: [
      ['What if there are 100,000 files?', 'Load per folder, and draw only the rows in the window. Both fit the flat list. The level and place for screen readers are already on each row.'],
      ['How do you move by dragging?', 'As with a board: a move is `{ id, to }`. Forbid moving into yourself. For the keyboard there is "Cut" and "Paste" or a "Move to" list.'],
      ['How do you keep the open folders after a reload?', 'Store the ids of the open ones. When loading, ignore those that no longer exist.'],
      ['What about `role="treeitem"` and buttons in the row?', 'Better none in it, because the arrows then have two jobs. Put actions into a menu that opens with Shift + F10 or a right click.'],
      ['Nested or flat: how do you store the files?', 'Flat, with `id` and `parent`. Renaming or moving is then one changed entry. For drawing I calculate the visible rows from it.']
    ],
    quiz: [
      ['Which two things are stored?', 'The entries with their parents, and the open folders.'],
      ['What is calculated from them?', 'The flat list of visible rows.'],
      ['What does "right" do on a closed folder?', 'Open it, no more.'],
      ['How many rows have `tabIndex={0}`?', 'Exactly one.'],
      ['Why does `blur` also come after Escape?', 'The field disappears and loses the focus.'],
      ['Where does the focus go after removing?', 'To the next row that is not deeper.'],
      ['Moving a folder with 500 files: how many entries change with `parent`?', 'One, the folder itself. With paths as ids it would be 501.']
    ],
    takeaways: [
      'Store parents, calculate rows.',
      'Down is the next visible row.',
      'Keys as a pure function.',
      'Always exactly one Tab stop.',
      'The first end counts.'
    ],
    figures: [
      {
        id: 'rows', viewBox: '0 0 360 190', title: 'From two things to one list',
        desc: 'Entries with parent, open set, yield visible rows with levels.',
        caption: 'The rows are never stored. If something changes, the list is calculated again.',
        svg: `${B(4, 14, 130, 74, 'f-blue', 'entries', 'id, name, parent')}${B(4, 110, 130, 60, 'f-yellow', 'open', 'ids of folders')}${A('M136 54 L172 78')}${A('M136 138 L172 114')}${[['src', 1], ['cart', 2], ['total.js', 3], ['docs', 1]].map(([t, l], i) => B(180 + (l - 1) * 22, 14 + i * 42, 172 - (l - 1) * 22, 34, 'f-green', t)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'walk', viewBox: '0 0 360 180', title: 'Right, right, down, left',
        desc: 'src closed; opened; go into cart; down to app.js; left to src.',
        svg: frames([[[['src', 1], ['docs', 1]], 0, 'The focus is on the closed folder src.'], [[['src', 1], ['cart', 2], ['app.js', 2], ['docs', 1]], 0, 'Right: src opens. The focus stays.'], [[['src', 1], ['cart', 2], ['app.js', 2], ['docs', 1]], 1, 'Right again: to the first child.'], [[['src', 1], ['cart', 2], ['app.js', 2], ['docs', 1]], 2, 'Down: the next visible row.'], [[['src', 1], ['cart', 2], ['app.js', 2], ['docs', 1]], 0, 'Left: a file cannot be closed, so to the parent.']].map(([rows, at, t]) => [t, rows.map(([n, l], i) => B(60 + (l - 1) * 30, 6 + i * 43, 240 - (l - 1) * 30, 36, i === at ? 'f-yellow' : 'f-grey', n)).join('')]))
      }
    ],
    demos: [
      {
        title: 'A small tree',
        intro: 'Click into the tree, and then use the arrow keys, Home and End.',
        markup: `<div class="demo-stage"><div class="ft-t" role="tree" aria-label="Files"></div></div><p class="demo-readout ft-r" aria-live="polite"></p>`,
        css: `.ft-t{min-height:210px}.ft-t div{padding:4px 8px;border-radius:4px;cursor:pointer}.ft-t [aria-selected=true]{outline:2px solid var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), F = [['src', null, 1], ['cart', 'src', 1], ['total.js', 'cart'], ['list.js', 'cart'], ['app.js', 'src'], ['docs', null, 1], ['plan 2.md', 'docs'], ['plan 10.md', 'docs'], ['a.txt', null]], open = new Set(); let act = 'src';
          const rows = () => { const o = []; const w = (p, l) => { for (const [n, q, d] of F) if (q === p) { o.push({ n, p, d, l, o: open.has(n) }); if (open.has(n)) w(n, l + 1); } }; w(null, 1); return o; };
          function draw(t, f) { let R = rows(); while (!R.some(r => r.n === act)) act = F.find(x => x[0] === act)[1]; $('.ft-t').replaceChildren(...R.map(r => { const e = document.createElement('div'); e.setAttribute('role', 'treeitem'); e.setAttribute('aria-level', r.l); e.setAttribute('aria-selected', r.n === act); if (r.d) e.setAttribute('aria-expanded', r.o); e.tabIndex = r.n === act ? 0 : -1; e.style.paddingLeft = r.l * 20 + 'px'; e.textContent = (r.d ? (r.o ? '▾ ' : '▸ ') : '') + r.n; e.addEventListener('click', () => { act = r.n; if (r.d) open.delete(r.n) || open.add(r.n); draw('Click: ' + r.n, true); }); return e; })); if (f) $('.ft-t [tabindex="0"]').focus(); G.put($('.ft-r'), t + ' ' + R.length + ' visible rows.'); }
          $('.ft-t').addEventListener('keydown', e => { const R = rows(), i = R.findIndex(r => r.n === act), r = R[i]; let t; const go = x => { if (x) { act = x.n; t = 'To ' + act + '.'; } else t = 'No further.'; }; if (e.key === 'ArrowDown') go(R[i + 1]); else if (e.key === 'ArrowUp') go(R[i - 1]); else if (e.key === 'Home') go(R[0]); else if (e.key === 'End') go(R.at(-1)); else if (e.key === 'ArrowRight') { if (!r.d) t = 'A file: nothing.'; else if (!r.o) { open.add(act); t = 'Opened ' + act + '.'; } else go(R[i + 1]); } else if (e.key === 'ArrowLeft') { if (r.o) { open.delete(act); t = 'Closed ' + act + '.'; } else go(R.find(x => x.n === r.p)); } else return; e.preventDefault(); draw(t, true); });
          draw('Ready.');
        },
        read: 'Open src and cart, go to total.js, and close src with a click. The focus goes to the nearest visible parent.'
      },
      {
        title: 'Is this name allowed?',
        intro: 'The folder holds: total.js, List.js, notes.txt. You rename total.js.',
        markup: `<div class="demo-stage"><label>New name <input type="text" class="nm-i" value="total.js" autocomplete="off" spellcheck="false"></label></div><p class="demo-readout nm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), c = new Intl.Collator('en', { sensitivity: 'base' });
          function draw() { const v = $('.nm-i').value; G.put($('.nm-r'), !v.trim() ? 'Not allowed: a name is needed.' : v.includes('/') ? 'Not allowed: a / would be a folder.' : ['List.js', 'notes.txt'].some(x => c.compare(x, v.trim()) === 0) ? 'Not allowed: it exists already. Capital letters do not make a difference.' : v === 'total.js' ? 'Allowed: this is its own name. Simply nothing changes.' : 'Allowed.'); }
          $('.nm-i').addEventListener('input', draw); draw();
        },
        read: 'Try list.js in small letters. On Windows and macOS both would be the same file.'
      }
    ],
    prereqs: [['nested-checkbox-tree', 'a first tree in React'], ['keyboard-navigation-focus', 'only one stop for Tab'], ['nested-comments', 'flat storage for something nested']],
    related: ['nested-checkbox-tree', 'keyboard-navigation-focus', 'nested-comments', 'virtualized-list-dynamic-heights', 'text-editor-undo-redo'],
    staff: [
      'Load contents when a folder is opened, with a state for it.',
      'Flat rows make a virtual list possible.',
      'State level, place and number when not all are drawn.',
      'Without the keys, do not use the role `tree`.'
    ],
    sources: [
      ['W3C APG: Tree View Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/treeview/'],
      ['MDN: Intl.Collator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator/Collator'],
      ['MDN: Map.groupBy', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy'],
      ['MDN: tree role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tree_role'],
      ['MDN: aria-expanded', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded'],
      ['React: Choosing the State Structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['VS Code: Tree View API', 'https://code.visualstudio.com/api/extension-guides/tree-view']
    ],
    portal: {
      good: ['Store each entry with only its `parent`, and the open folders as a separate set. Calculate the flat list of visible rows from both, with level and place. "Down" is then simply the next row. Sort with `Intl.Collator` and `numeric`, and never use the path as id.', 'Right opens, and only the next press goes in. Left closes or goes to the parent. Exactly one row has `tabIndex={0}`; if it disappears, the nearest visible parent takes over. Enter, Escape and blur end in one function that runs once.'],
      code: { lang: 'js', tags: ['tree', 'keyboard', 'accessibility', 'machine coding'], src: "function rowsOf(files, open) {\n  const inside = Map.groupBy(files.values(), f => f.parent), rows = [];\n  const walk = (parent, level) => {\n    const list = (inside.get(parent) ?? []).sort((a, b) => !!b.folder - !!a.folder || byName.compare(a.name, b.name));\n    list.forEach((f, i) => {\n      const isOpen = !!f.folder && open.has(f.id);\n      rows.push({ ...f, level, place: i + 1, of: list.length, open: isOpen });\n      if (isOpen) walk(f.id, level + 1);\n    });\n  };\n  walk(null, 1);\n  return rows;                        // down is rows[at + 1]\n}" }
    }
  });
})();
