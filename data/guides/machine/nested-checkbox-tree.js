(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('nested-checkbox-tree', {
    schema: 3,
    id: 'nested-checkbox-tree',
    track: 'machine',
    order: 20,
    level: 'Medium',
    title: 'Nested Checkbox Tree (indeterminate parents)',
    concepts: ['react', 'recursion', 'trees', 'forms', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '45 min', needs: ['Parent controls all children', 'Partly selected parents', 'Any depth', 'State is calculated, not stored twice'], hints: ['Store only the ids of the chosen leaves, in a `Set`.', 'For a parent, collect its leaves and count how many are chosen: none, all or some.', 'The dash is the property `indeterminate`. There is no attribute for it, so set it through a ref.'] },
    goal: 'After this guide you can build a tree of checkboxes at any depth, in which a parent ticks all its children and shows a dash when only some are chosen.',
    ask: ['Build a list of checkboxes in which a **parent** ticks everything below it.', 'When does a parent show a **dash** instead of a tick?', 'What do you **store**: the state of every box, or less?', 'How do you draw a tree of **any depth**?'],
    plain: 'You tick "Fruit", and apples and pears are ticked too. You remove the pears, and "Fruit" shows a dash. How does this work?',
    start: {
      know: 'You know checkboxes in React, arrays and `Set`.',
      need: 'Two ideas make it easy. First: store only the **lowest** boxes, and calculate the rest. Second: a component may use **itself**.'
    },
    words: [
      ['Tree', 'Data in which an entry can contain other entries.'], ['Node', 'One entry in the tree.'], ['Leaf', 'An entry without children.'], ['Parent', 'An entry with children.'], ['Recursion', 'A function or component calls itself.'], ['Indeterminate', 'The third look of a checkbox: a dash.'], ['Set', 'A collection without duplicates.'], ['Derived value', 'Calculated, not stored.'], ['Ref callback', 'A function that gets the DOM element after rendering.'],
      ['Derived state', 'A value that is calculated from the stored one. Here: whether a parent is ticked.'],
      ['Lazy loading', 'Children are fetched only when their parent is opened.']
    ],
    big: [
      { figure: 'tree' },
      { table: { title: 'What does a parent show?', head: ['Leaves below it', 'Look'], rows: [['none chosen', 'empty'], ['all chosen', 'tick'], ['some chosen', 'dash']] } }
    ],
    lesson: [
      {
        title: 'The data: a tree',
        body: [
          { word: ['Tree', 'Each entry has an id, a name, and perhaps `children`:'] },
          { lines: { title: 'the data', lang: 'js', rows: [
            ['const tree = [', 'The list of the top entries. Here there is only one.'],
            ['  { id: \'food\', name: \'Food\', children: [', 'Each entry has an id, a name, and perhaps `children`.'],
            ['    { id: \'fruit\', name: \'Fruit\', children: [', '"Fruit" is a child of "Food" and has children itself.'],
            ['      { id: \'apple\', name: \'Apple\' },', 'An apple has no children.'],
            ['      { id: \'pear\', name: \'Pear\' },', 'A pear has none either.'],
            ['    ] },', ''],
            ['    { id: \'bread\', name: \'Bread\' },', '"Bread" lies on the same level as "Fruit".'],
            ['  ] },', ''],
            ['];', '']
          ] } },
          { word: ['Node', 'Every entry is a node.'] },
          { word: ['Leaf', 'Apple, Pear and Bread have no children.'] },
          { word: ['Parent', 'Food and Fruit have some.'] },
          { think: { q: 'How many leaves does "Food" have, directly and indirectly?', a: 'Three: Apple, Pear and Bread.' } }
        ]
      },
      {
        title: 'Store only the leaves',
        body: [
          'If you store `checked` for every node, parents and children can contradict each other: "Fruit" is ticked, but "Pear" is not. After each click you would have to repair the whole tree.',
          { word: ['Set', 'So we store only the ids of the chosen **leaves**: `new Set([\'apple\'])`.'] },
          { word: ['Derived value', 'What a parent shows is calculated from this. So it can never be wrong.'] },
          { think: { q: 'Why a `Set` and not an array?', a: '`has` is fast, and nothing can be in it twice.' } }
        ]
      },
      {
        title: 'Collect all leaves: recursion',
        body: [
          { word: ['Recursion', 'A function that calls itself. For a leaf it returns the id. For a parent it asks all children and puts the answers together.'] },
          { play: { id: 'leaves', title: 'Try it: all leaves', js: "const food = { id: 'food', children: [\n  { id: 'fruit', children: [{ id: 'apple' }, { id: 'pear' }] },\n  { id: 'bread' },\n] };\n\nfunction leavesOf(node) {\n  if (!node.children) return [node.id];           // a leaf: finished\n  return node.children.flatMap(leavesOf);         // a parent: ask the children\n}\n\nfunction lookOf(node, chosen) {\n  const leaves = leavesOf(node);\n  const count = leaves.filter(id => chosen.has(id)).length;\n  if (count === 0) return 'empty';\n  return count === leaves.length ? 'tick' : 'dash';\n}\n\nconsole.log(leavesOf(food));\nconsole.log(lookOf(food, new Set()));\nconsole.log(lookOf(food, new Set(['apple'])));\nconsole.log(lookOf(food, new Set(['apple', 'pear', 'bread'])));", task: 'Which look does `fruit` have if only `apple` is chosen? Test it.' } },
          { stepper: 'recursion' },
          { think: { q: 'Why does `lookOf` ask for `count === 0` first?', a: 'Because of an empty folder: 0 of 0 leaves are chosen. Otherwise it would count as "all" and show a tick.' } }
        ]
      },
      {
        title: 'What the computer remembers',
        body: [
          'Recursion works because each call has its **own** notes. Where are they? On the call stack, a pile of papers. Each call puts a paper on top. When it is finished, the paper is taken away, and the one below goes on.',
          { play: { id: 'trace', title: 'Try it: watch the pile', task: 'Add a child below `pear`. How deep does it get?', js: "const tree = { id: 'food', children: [\n  { id: 'fruit', children: [{ id: 'apple' }, { id: 'pear' }] },\n  { id: 'bread' },\n] };\nlet deepest = 0;\nfunction leavesOf(node, depth = 1) {\n  deepest = Math.max(deepest, depth);\n  console.log('  '.repeat(depth - 1) + 'begin ' + node.id);\n  const result = node.children ? node.children.flatMap(c => leavesOf(c, depth + 1)) : [node.id];\n  console.log('  '.repeat(depth - 1) + 'end   ' + node.id + ' ->', result.join(', '));\n  return result;\n}\nleavesOf(tree);\nconsole.log('at most', deepest, 'papers on the pile');" } },
          'Look at the order of "begin" and "end": `food` begins first and ends **last**. It waits until all its children are finished.',
          'The pile has a limit, about ten thousand calls. A tree of a normal page is perhaps ten levels deep, so this is never a problem. But if a node contains itself, it never ends, and you see "Maximum call stack size exceeded".',
          'How often is a node visited? For one call exactly once. With 1,000 nodes, that is 1,000 steps. But if **each** parent calls `leavesOf` when it is drawn, a leaf at depth 10 is visited ten times. That is why the look of large trees is calculated once from the bottom to the top.',
          { think: { q: 'What does `flatMap` do that `map` does not?', a: "`map` would give a list of lists: `[['apple', 'pear'], ['bread']]`. `flatMap` puts them together into one: `['apple', 'pear', 'bread']`." } }
        ]
      },
      {
        title: 'One rule for every click',
        body: [
          'Whatever is clicked, leaf or parent, the rule is the same:',
          { ordered: ['Collect all leaves below it.', 'Are **all** of them chosen? Then remove all.', 'Otherwise add all.'] },
          'So a click on a dash chooses everything. This is what most people expect.',
          { play: { id: 'toggle', title: 'Try it: the click', js: "const leavesOf = n => n.children ? n.children.flatMap(leavesOf) : [n.id];\nconst fruit = { id: 'fruit', children: [{ id: 'apple' }, { id: 'pear' }] };\n\nfunction toggle(node, chosen) {\n  const leaves = leavesOf(node);\n  const all = leaves.every(id => chosen.has(id));\n  const next = new Set(chosen);                 // a new Set, so that React notices it\n  for (const id of leaves) all ? next.delete(id) : next.add(id);\n  return next;\n}\n\nlet chosen = new Set(['apple', 'bread']);\nchosen = toggle(fruit, chosen); console.log([...chosen]);\nchosen = toggle(fruit, chosen); console.log([...chosen]);", task: 'What happens to `bread`? Why?' } },
          { demo: 0 },
          { think: { q: 'Why `new Set(chosen)` and not `chosen.add(id)`?', a: 'The same `Set` would be the same object. React would think that nothing has changed.' } }
        ]
      },
      {
        title: 'Draw any depth',
        body: [
          'A component may use itself. For each child it draws the same component again, with a list around it:',
          { lines: { title: 'a component that contains itself', lang: 'jsx', rows: [
            ['function TreeNode({ node, chosen, onToggle }) {', 'One entry of the tree. It gets the entry, the selected ids and the function for a click.'],
            ['  return (', ''],
            ['    <li>', 'Each entry is one list item.'],
            ['      <label><input type="checkbox" … /> {node.name}</label>', 'The label surrounds the checkbox. So a click on the name works too.'],
            ['      {node.children && (', 'Only if there are children …'],
            ['        <ul>', '… draw a list inside this list item.'],
            ['          {node.children.map(child => (', 'Go through the children.'],
            ['            <TreeNode key={child.id} node={child} chosen={chosen} onToggle={onToggle} />', 'For each child, the component uses **itself**. It passes on the same props.'],
            ['          ))}', ''],
            ['        </ul>', ''],
            ['      )}', ''],
            ['    </li>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'It ends by itself: a leaf has no `children`, so nothing more is drawn.',
          { think: { q: 'What would happen if an entry contained itself as a child?', a: 'It would never end, and the page would crash. Data from outside should be checked for this.' } }
        ]
      },
      {
        title: 'The dash',
        body: [
          { word: ['Indeterminate', 'There is no HTML attribute for the dash. It can only be set by JavaScript: `element.indeterminate = true`.'] },
          { word: ['Ref callback', 'In React, `ref` can be a function. It gets the element after rendering. There we set the dash:'] },
          { code: { label: 'set it after each rendering', lang: 'jsx', src: "<input\n  type=\"checkbox\"\n  checked={look === 'tick'}\n  ref={element => { if (element) element.indeterminate = look === 'dash'; }}\n  onChange={() => onToggle(node)}\n/>" } },
          'The function is new in each rendering, so React calls it each time. This is good here: on a click, the browser removes the dash by itself.',
          'Screen readers say "partly ticked" by themselves.',
          { demo: 1 },
          { think: { q: 'Does the server receive the dash when the form is sent?', a: 'No, it is only a look. Only ticked boxes with a `name` are sent. So give a name only to the leaves.' } }
        ]
      },
      {
        title: 'Children that are not loaded yet',
        body: [
          'Until now the whole tree was there. With 50,000 product groups you load only the first level, and the children when someone opens a node.',
          { word: ['Lazy loading', 'Children are fetched only when they are needed. Until then a node says only: "I have children, and you do not know them."'] },
          'This breaks our nice rule. We stored only leaves. But if someone ticks "Food" and its children are not loaded, **we do not know the leaves**.',
          'The way out: also remember what was ticked as a whole. The selection is then a list of decisions:',
          { table: { title: 'What we store now', head: ['Action', 'Stored'], rows: [
            ['tick "Food", children unknown', '"everything below `food`": yes'],
            ['open "Food" and take away "Bread"', 'in addition: "everything below `bread`": no']
          ] } },
          'For any node the rule is: **the nearest decision above it counts**, itself included. It is like rules in a company: what the nearest boss says is valid.',
          { play: { id: 'nearest', title: 'Try it: who decides?', task: 'Tick `rye` again. What do you store, and what does `bread` show?', js: "const parent = { fruit: 'food', bread: 'food', rye: 'bread', white: 'bread', apple: 'fruit' };\nconst decisions = new Map([['food', true], ['bread', false]]);   // all of Food, but no bread\n\nfunction isChosen(id) {\n  for (let at = id; at !== undefined; at = parent[at]) {          // go upwards\n    if (decisions.has(at)) return decisions.get(at);              // the nearest one decides\n  }\n  return false;                                                   // nobody has decided: not chosen\n}\nfor (const id of ['apple', 'fruit', 'rye', 'white']) console.log(id.padEnd(6), isChosen(id) ? 'chosen' : '-');" } },
          'And the dash? A parent shows it if a node somewhere below has decided **differently**. For this you only look through the decisions, not through 50,000 nodes.',
          { lines: { title: 'loading a node', lang: 'jsx', rows: [
            ['async function open(node) {', 'A click on the arrow.'],
            ['  setOpenIds(ids => new Set(ids).add(node.id));', 'Open it at once, so that something happens.'],
            ['  if (children.has(node.id)) return;', 'Already loaded earlier.'],
            ['  setBusy(node.id, true);', 'Show "Loading …" as the only child.'],
            ['  try {', 'The request can fail.'],
            ['    const list = await fetchChildren(node.id);', 'Ask only for this level.'],
            ['    setChildren(c => new Map(c).set(node.id, list));', 'Remember it. Next time no request is needed.'],
            ['  } catch { setError(node.id); }', 'A line "Could not load. Try again" below this node.'],
            ['  finally { setBusy(node.id, false); }', 'In both cases the waiting is over.'],
            ['}', 'The end.']
          ] } },
          'What is sent to the server? The **decisions**: "all of `food` except `bread`". That is short, and the server knows all leaves. Sending 50,000 ids would be impossible, and you do not even know them.',
          { callout: { kind: 'warn', title: 'Say how many', paras: ['"Food (12,400)" next to the tick. Otherwise nobody notices that one click has chosen twelve thousand things. The server sends the number together with the node.'] } },
          { think: { q: 'Tomorrow a new fruit is added. "Food" was ticked as a whole. Is the new one chosen?', a: 'With decisions: yes, because "everything below `food`" is stored. With a list of leaves: no. Neither is wrong, but you must know which one is wanted.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Derived state', 'A value that is calculated from the stored one. Here: whether a parent is ticked.'] }
    ],
    deeper: [
      { title: 'Large trees', body: [
        'With thousands of nodes, `leavesOf` is calculated very often, because every parent goes through everything below it. Then calculate all looks once from the bottom to the top and keep them in a `Map`.'
      ] },
      { title: 'Open and close', body: [
        'Store the ids of the open nodes in a second `Set`. The button gets `aria-expanded`. Choosing and opening stay separate.'
      ] },
      { title: 'Locked entries', body: [
        'If a leaf is `disabled`, it should not be counted. Otherwise a parent could never get its tick, and every click would try again.'
      ] },
      { title: 'What does a tick on a parent mean?', body: [
        'Only "everything that is there **today**"? Or also what is added tomorrow? For permissions this is a big difference. Ask in the interview.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'CheckboxTree.jsx', lang: 'jsx', src: "function leavesOf(node) {\n  return node.children ? node.children.flatMap(leavesOf) : [node.id];\n}\n\nfunction lookOf(node, chosen) {\n  const leaves = leavesOf(node);\n  const count = leaves.filter(id => chosen.has(id)).length;\n  if (count === 0) return 'empty';\n  return count === leaves.length ? 'tick' : 'dash';\n}\n\nfunction TreeNode({ node, chosen, onToggle }) {\n  const look = lookOf(node, chosen);\n  return (\n    <li>\n      <label>\n        <input\n          type=\"checkbox\"\n          name={node.children ? undefined : 'item'}\n          value={node.id}\n          checked={look === 'tick'}\n          disabled={leavesOf(node).length === 0}\n          ref={element => { if (element) element.indeterminate = look === 'dash'; }}\n          onChange={() => onToggle(node)}\n        />\n        {node.name}\n      </label>\n      {node.children && (\n        <ul>\n          {node.children.map(child => (\n            <TreeNode key={child.id} node={child} chosen={chosen} onToggle={onToggle} />\n          ))}\n        </ul>\n      )}\n    </li>\n  );\n}\n\nfunction CheckboxTree({ label, tree }) {\n  const [chosen, setChosen] = useState(() => new Set());\n\n  function onToggle(node) {\n    const leaves = leavesOf(node);\n    const all = leaves.every(id => chosen.has(id));\n    const next = new Set(chosen);\n    for (const id of leaves) all ? next.delete(id) : next.add(id);\n    setChosen(next);\n  }\n\n  return (\n    <fieldset>\n      <legend>{label}</legend>\n      <ul>\n        {tree.map(node => <TreeNode key={node.id} node={node} chosen={chosen} onToggle={onToggle} />)}\n      </ul>\n      <p role=\"status\">{chosen.size} chosen</p>\n    </fieldset>\n  );\n}", notes: [
        '**One state:** `chosen`. All looks come from it.',
        '**`onToggle` is the same for all nodes,** because the rule is the same.',
        '**An empty folder** has no leaves, so it is locked.',
        '**`name` only on leaves:** the form sends `item=apple&item=pear`, not "fruit".'
      ] } },
      { code: { label: 'App.jsx', lang: 'jsx', src: "const tree = [\n  { id: 'food', name: 'Food', children: [\n    { id: 'fruit', name: 'Fruit', children: [\n      { id: 'apple', name: 'Apple' },\n      { id: 'pear', name: 'Pear' },\n    ] },\n    { id: 'bread', name: 'Bread' },\n  ] },\n  { id: 'empty', name: 'Empty folder', children: [] },\n];\n\nfunction App() {\n  return <CheckboxTree label=\"Shopping list\" tree={tree} />;\n}" } }
    ],
    mistakes: [
      { wrong: 'Storing `checked` for every node.', right: 'Store the leaves and calculate the rest.' },
      { wrong: '`<input indeterminate>`', right: 'There is no such attribute. Set the property with a ref.' },
      { wrong: 'An empty folder shows a tick.', right: '`every` is `true` for an empty list. First check whether there is anything.' },
      { wrong: 'One component for each level.', right: 'One component that uses itself.' },
      { wrong: '`chosen.add(id)` and then `setChosen(chosen)`.', right: 'The same object: React draws nothing. Make a new `Set`.' },
      { wrong: 'Ticking a parent whose children are not loaded, and storing only the known leaves.', right: 'Store the decision "everything below this node". The nearest decision above a node counts.' }
    ],
    say: [
      'I store only the ids of the chosen leaves in a Set. What a parent shows is derived state: none, all or some of the leaves below it. So parents and children can never contradict each other.',
      'A click has one rule for all nodes: if everything below it is chosen, remove it all, otherwise add it all.',
      'The component draws itself again for the children, so every depth works. The dash is only a property, so I set it in a ref after each rendering. Empty folders are locked.'
    ],
    follow: [
      ['How would you test it?', 'With rules that must always hold: a parent has a tick exactly if all its leaves are chosen, and two clicks on the same parent end up with "none" or "all".'],
      ['How do you add "Choose all"?', 'Call `onToggle({ children: tree })`. The whole list is simply one more parent.'],
      ['Is `role="tree"` needed?', 'No. A list with checkboxes in a list is easy to understand, and Tab works. `role="tree"` demands arrow keys and much more.'],
      ['The data arrives as a flat list with `parentId`. What do you do?', 'Build the tree once: a `Map` from the id to the node, and then hang each one under its parent.'],
      ['The children are loaded only when opening. What changes in the selection?', 'I store decisions per node, not leaves: "food yes, bread no". The nearest decision above counts. The server gets these few decisions and resolves them.']
    ],
    quiz: [
      ['What is a leaf?', 'An entry without children.'],
      ['What do we store?', 'Only the ids of the chosen leaves.'],
      ['When does a parent show a dash?', 'If some, but not all leaves below it are chosen.'],
      ['What does a click on a dash do?', 'It chooses everything below it.'],
      ['How do you set the dash?', 'With `element.indeterminate = true` in a ref.'],
      ['How does the component manage any depth?', 'It uses itself for the children.'],
      ['Which call of a recursion ends last?', 'The first one. It waits for all calls that it has started.']
    ],
    takeaways: [
      'Store the leaves, calculate the parents.',
      'One rule for all clicks.',
      'Recursion for data and for drawing.',
      'The dash is a property, not an attribute.',
      'Think of the empty folder.'
    ],
    figures: [
      {
        id: 'tree', viewBox: '0 0 360 200', title: 'Only the leaves are stored',
        desc: 'Food with a dash, below it Fruit with a dash and Bread empty, below Fruit Apple ticked and Pear empty. Stored is only apple.',
        caption: 'Stored: apple. Everything else follows from it.',
        svg: `${B(120, 6, 120, 44, 'f-yellow', 'Food', 'dash')}${A('M150 50 L104 74')}${A('M210 50 L256 74')}${B(44, 78, 120, 44, 'f-yellow', 'Fruit', 'dash')}${B(200, 78, 120, 44, 'f-grey', 'Bread', 'empty')}${A('M80 122 L64 148')}${A('M128 122 L176 148')}${B(8, 152, 110, 44, 'f-green', 'Apple', 'tick')}${B(130, 152, 110, 44, 'f-grey', 'Pear', 'empty')}`
      }
    ],
    steppers: [
      {
        id: 'recursion', viewBox: '0 0 360 190', title: 'leavesOf(food)',
        desc: 'Food asks Fruit and Bread. Fruit asks Apple and Pear. The answers go back up.',
        svg: frames([
          ['food has children. So it asks fruit and bread.', `${B(120, 6, 120, 44, 'f-yellow', 'food', 'asks')}${A('M150 50 L104 74')}${A('M210 50 L256 74')}${B(44, 78, 120, 44, 'f-grey', 'fruit')}${B(200, 78, 120, 44, 'f-grey', 'bread')}`],
          ['bread is a leaf: it answers with its id. fruit has children: it asks further.', `${B(120, 6, 120, 44, 'f-yellow', 'food', 'waits')}${B(44, 78, 120, 44, 'f-yellow', 'fruit', 'asks')}${B(200, 78, 120, 44, 'f-green', 'bread', '[bread]')}${A('M80 122 L64 142')}${A('M128 122 L176 142')}${B(8, 146, 110, 40, 'f-grey', 'apple')}${B(130, 146, 110, 40, 'f-grey', 'pear')}`],
          ['apple and pear are leaves. fruit puts both answers together.', `${B(120, 6, 120, 44, 'f-yellow', 'food', 'waits')}${B(44, 78, 120, 44, 'f-green', 'fruit', '[apple, pear]')}${B(200, 78, 120, 44, 'f-green', 'bread', '[bread]')}${A('M64 146 L80 126')}${A('M176 146 L128 126')}${B(8, 146, 110, 40, 'f-green', '[apple]')}${B(130, 146, 110, 40, 'f-green', '[pear]')}`],
          ['food puts everything together. Finished.', `${B(80, 6, 200, 44, 'f-green', 'food', '[apple, pear, bread]')}${A('M104 78 L150 54')}${A('M256 78 L210 54')}${B(44, 78, 120, 44, 'f-green', 'fruit', '[apple, pear]')}${B(200, 78, 120, 44, 'f-green', 'bread', '[bread]')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The finished tree',
        intro: 'Tick leaves and parents. Below you see what is stored.',
        markup: `<div class="demo-stage"><div class="nt-t"></div></div><p class="demo-readout nt-r" aria-live="polite"></p>`,
        css: `.nt-t ul{list-style:none;margin:0;padding-left:22px}.nt-t>ul{padding-left:0}.nt-t label{display:inline-block;padding:4px}`,
        js(root, G) {
          const data = [{ id: 'food', name: 'Food', children: [{ id: 'fruit', name: 'Fruit', children: [{ id: 'apple', name: 'Apple' }, { id: 'pear', name: 'Pear' }] }, { id: 'bread', name: 'Bread' }] }, { id: 'drinks', name: 'Drinks', children: [{ id: 'water', name: 'Water' }, { id: 'tea', name: 'Tea' }] }];
          const leaves = n => n.children ? n.children.flatMap(leaves) : [n.id]; let chosen = new Set(['apple']); const boxes = [];
          function list(nodes) { const ul = document.createElement('ul'); for (const n of nodes) { const li = document.createElement('li'), l = document.createElement('label'), b = document.createElement('input'); b.type = 'checkbox'; b.addEventListener('change', () => { const a = leaves(n), all = a.every(x => chosen.has(x)); for (const x of a) all ? chosen.delete(x) : chosen.add(x); draw(); }); boxes.push([n, b]); l.append(b, ' ' + n.name); li.append(l); if (n.children) li.append(list(n.children)); ul.append(li); } return ul; }
          function draw() { for (const [n, b] of boxes) { const a = leaves(n), c = a.filter(x => chosen.has(x)).length; b.checked = c === a.length; b.indeterminate = c > 0 && c < a.length; } G.put(root.querySelector('.nt-r'), 'Stored: ' + ([...chosen].join(', ') || 'nothing')); }
          root.querySelector('.nt-t').append(list(data)); draw();
        },
        read: '"Food" and "Fruit" never appear in the stored list.'
      },
      {
        title: 'Three looks',
        intro: 'A parent has four leaves. How many are chosen?',
        markup: `<div class="demo-controls"><label>Leaves in total <input type="range" class="tl-t" min="0" max="6" value="4"></label><label>Chosen <input type="range" class="tl-c" min="0" max="6" value="2"></label></div><div class="demo-stage"><label><input type="checkbox" class="tl-b"> Parent</label></div><p class="demo-readout tl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const t = +$('.tl-t').value, c = Math.min(+$('.tl-c').value, t), b = $('.tl-b'); b.checked = t > 0 && c === t; b.indeterminate = c > 0 && c < t; b.disabled = t === 0; G.put($('.tl-r'), c + ' of ' + t + ': ' + (t === 0 ? 'an empty folder. Locked, no tick.' : c === 0 ? 'empty' : c === t ? 'tick' : 'dash')); }
          for (const s of ['.tl-t', '.tl-c']) $(s).addEventListener('input', draw); $('.tl-b').addEventListener('click', e => { e.preventDefault(); setTimeout(draw); }); draw();
        },
        read: 'Move "in total" to 0. Without a check, this would be a tick.'
      }
    ],
    prereqs: [['array-flat-polyfill', 'recursion with nested arrays'], ['controlled-vs-uncontrolled', 'checkboxes in React'], ['js-objects-arrays', 'copying objects']],
    related: ['array-flat-polyfill', 'controlled-vs-uncontrolled', 'deep-clone-full', 'html-forms', 'accessibility-basics', 'transfer-list'],
    staff: [
      'Write the meaning next to the box: these ones, or all of them, also new ones.',
      'For very large trees, load branches on demand and let the server count.',
      'Send the highest full nodes and the number that the person has seen.',
      'Use the tree view pattern only if you can build all of its keyboard.'
    ],
    sources: [
      ['MDN: input type="checkbox", indeterminate state', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox#indeterminate_state_checkboxes'],
      ['HTML Standard: checkbox state and its activation behaviour', 'https://html.spec.whatwg.org/multipage/input.html#checkbox-state-(type=checkbox)'],
      ['W3C APG: Checkbox pattern, tri-state', 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/'],
      ['W3C APG: Tree View pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/treeview/'],
      ['React Docs: ref callback function', 'https://react.dev/reference/react-dom/components/common#ref-callback'],
      ['MDN: Array.prototype.every() on an empty array', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every']
    ],
    portal: {
      good: ['Store only the chosen leaves in a `Set`; every parent is calculated: none, all or some. One rule for every click: all chosen? take them out, otherwise put them in.', 'A component that uses itself draws any depth. `indeterminate` is a property: set it in a ref after each render. An empty group is not "all chosen".'],
      code: { lang: 'jsx', tags: ['react', 'recursion', 'trees'], src: "const leavesOf = node => node.children ? node.children.flatMap(leavesOf) : [node.id];\n\nfunction toggle(node, chosen) {\n  const leaves = leavesOf(node);\n  const all = leaves.every(id => chosen.has(id));\n  const next = new Set(chosen);\n  for (const id of leaves) all ? next.delete(id) : next.add(id);\n  return next;\n}\n// <input type=\"checkbox\" ref={el => { if (el) el.indeterminate = look === 'dash'; }} />" }
    }
  });
})();
