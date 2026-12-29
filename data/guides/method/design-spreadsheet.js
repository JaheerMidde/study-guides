(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-spreadsheet', {
    schema: 3,
    id: 'design-spreadsheet',
    track: 'method',
    order: 14,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Design a spreadsheet: a million cells, formulas and undo',
    concepts: ['system design', 'virtualisation', 'graphs', 'canvas', 'state'],
    goal: 'After this guide you can design a spreadsheet in the browser: only visible cells are drawn, formulas calculate in the right order, and every change can be undone.',
    ask: ['How do you store a sheet with a **million cells**, most of them empty?', 'In which **order** are formulas calculated?', 'What happens with `A1 = B1` and `B1 = A1`?', '**DOM or canvas** for the grid?'],
    plain: 'You type 5 into a cell, and forty others change, because formulas depend on it. The sheet has 10,000 rows and 100 columns, and scrolling should be smooth. A spreadsheet looks like a table, but inside it is a small programming language. How do you design it?',
    start: {
      know: 'You know the plan for a design interview, virtualised lists, and undo with commands.',
      need: 'Divide it into two halves that hardly know each other: a **calculation core** without any page, and a **grid** that shows what the core says. Most candidates speak only about the grid. The core is the more interesting half.'
    },
    words: [
      ['Sparse', 'Mostly empty. Only what exists is stored.'], ['Dependency graph', 'Cells as points, and an arrow from each cell to all that use it.'], ['Topological order', 'An order in which each cell comes after all that it needs.'], ['Cycle', 'A way through the graph that leads back to its beginning.'], ['Parser', 'A program that turns a text such as `=A1+2` into a structure.'], ['AST', 'Abstract syntax tree: the structure of a formula as a tree.'], ['Overlay', 'A single real input field that is placed over the cell being edited.'], ['Frozen row', 'A row that stays visible while scrolling, mostly the header.']
    ],
    big: [
      { figure: 'halves' },
      { table: { title: 'Each cell has three things', head: ['What', 'Example', 'Stored?'], rows: [['input', '`=A1*2`', 'yes, this is the truth'], ['value', '`10`', 'calculated, kept in memory'], ['appearance', '`₹10.00`, bold', 'format stored, text calculated']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['How large? **Up to 10,000 rows and 100 columns, about 50,000 filled cells.**', 'Which formulas? **Calculating, comparing, and about 20 functions such as SUM.**', 'Several people at once? **Later. The design should not prevent it.**', 'Not today: **charts, pivot tables, import of Excel files.**'] },
        'The goal as a number: after pressing Enter, all visible cells are right within 100 milliseconds, and scrolling runs at 60 frames per second.',
        { think: { q: 'Why ask about several people if it is not part of today?', a: 'Because it influences how changes are described. If each change is a small message such as "set A1 to 5", you can store it, undo it and later send it to others. If a change just overwrites the whole sheet, all three become impossible, and you would have to begin again.' } }
      ] },
      { title: 'The data model', body: [
        { word: ['Sparse', 'A million cells as an array of arrays would cost perhaps 100 megabytes, nearly all for nothing. A `Map` from "B7" to a cell contains only the filled ones.'] },
        { play: { id: 'names', title: 'Try it: from column to letters', task: 'What is column 701, and what comes after it? Why is this not simply base 26?', js: 'function columnName(i) {                       // 0 = A\n  let name = \'\';\n  for (i += 1; i > 0; i = Math.floor((i - 1) / 26)) name = String.fromCharCode(65 + (i - 1) % 26) + name;\n  return name;\n}\nconsole.log([0, 25, 26, 51, 52, 701, 702].map(columnName));' } },
        'In base 26 there would be a zero. Columns have none: after Z comes AA, not "BA". That is the reason for the `- 1`.',
        { think: { q: 'What happens to all keys if somebody inserts a row at the top?', a: 'With "B7" as the key, all cells below would have to be renamed. Better: each row and each column gets a stable id, and an array gives their order. Then inserting changes only this one array. Formulas also refer to the ids and show the letters only as text.' } }
      ] },
      { title: 'Reading formulas', body: [
        { word: ['Parser', 'It cuts `=A1+B1*2` into pieces: `A1`, `+`, `B1`, `*`, `2`. Then it builds a tree out of them.'] },
        { word: ['AST', 'The tree knows that `B1*2` belongs together and comes first. Calculating means: go through the tree from below.'] },
        { play: { id: 'parse', title: 'Try it: a small parser', task: 'Add brackets: `=(1+2)*3`. Hint: `factor` must recognise an opening bracket.', js: 'function evaluate(text, cell) {\n  const tokens = text.match(/[A-Z]+\\d+|\\d+(?:\\.\\d+)?|[-+*/()]/g) ?? [];\n  let at = 0;\n  const factor = () => { const t = tokens[at++]; return /^[A-Z]/.test(t) ? cell(t) : Number(t); };\n  const term = () => { let v = factor(); while (/^[*/]$/.test(tokens[at])) { const op = tokens[at++], r = factor(); v = op === \'*\' ? v * r : v / r; } return v; };\n  const sum = () => { let v = term(); while (/^[-+]$/.test(tokens[at])) { const op = tokens[at++], r = term(); v = op === \'+\' ? v + r : v - r; } return v; };\n  return sum();\n}\nconst cells = { A1: 5, B1: 10 };\nconsole.log(evaluate(\'A1+B1*2\', name => cells[name]));\nconsole.log(evaluate(\'20-5-3\', name => cells[name]));', solution: 'function evaluate(text, cell) {\n  const tokens = text.match(/[A-Z]+\\d+|\\d+(?:\\.\\d+)?|[-+*/()]/g) ?? [];\n  let at = 0;\n  const factor = () => {\n    const t = tokens[at++];\n    if (t === \'(\') { const v = sum(); at++; return v; }          // skip the closing bracket\n    return /^[A-Z]/.test(t) ? cell(t) : Number(t);\n  };\n  const term = () => { let v = factor(); while (/^[*/]$/.test(tokens[at])) { const op = tokens[at++], r = factor(); v = op === \'*\' ? v * r : v / r; } return v; };\n  const sum = () => { let v = term(); while (/^[-+]$/.test(tokens[at])) { const op = tokens[at++], r = term(); v = op === \'+\' ? v + r : v - r; } return v; };\n  return sum();\n}\nconsole.log(evaluate(\'(1+2)*3\', () => 0));' } },
        { think: { q: 'Why not simply replace the names by values and call `eval`?', a: '`eval` runs any JavaScript. A sheet that somebody sends you could read your data. In addition, formulas have rules of their own: `^` is a power, `=` compares, texts and empty cells count differently. A parser of a hundred lines is safe and gives useful error messages.' } }
      ] },
      { title: 'Deep dive: calculate in the right order', body: [
        { word: ['Dependency graph', 'If C1 contains `=A1+B1`, arrows lead from A1 and B1 to C1. When A1 changes, follow the arrows to find everything that is affected.'] },
        { word: ['Topological order', 'Only calculate a cell when all its inputs are finished. Otherwise it would use an old value, or be calculated several times.'] },
        { stepper: 'order' },
        { play: { id: 'topo', title: 'Try it: only what is affected', task: 'Change `B1`. Which cells are calculated then? Then set `A1` to depend on `D1`.', js: 'const needs = { C1: [\'A1\', \'B1\'], D1: [\'C1\', \'A1\'], E1: [\'B1\'], F1: [\'D1\', \'E1\'] };\nconst users = {};\nfor (const [cell, inputs] of Object.entries(needs)) for (const i of inputs) (users[i] ??= []).push(cell);\n\nfunction plan(changed) {\n  const order = [], state = {};\n  function visit(cell) {\n    if (state[cell] === \'done\') return;\n    if (state[cell] === \'open\') throw new Error(\'cycle at \' + cell);\n    state[cell] = \'open\';\n    for (const user of users[cell] ?? []) visit(user);\n    state[cell] = \'done\';\n    order.unshift(cell);                         // finished last, so it comes first\n  }\n  visit(changed);\n  return order.slice(1);\n}\nconsole.log(plan(\'A1\'));\nconsole.log(plan(\'B1\'));' } },
        { word: ['Cycle', '`A1 = B1` and `B1 = A1` never end. The search finds this when it meets a cell that is still open. All cells of the circle show an error, and the rest of the sheet goes on working.'] },
        { think: { q: 'A value does not change although its input has changed, for example `=A1>0`. What can you save?', a: 'If the new value is the same as the old one, nothing after it has to be calculated. So go through the plan in order, and skip a cell if none of its inputs has really changed. In large sheets, this saves most of the work.' } }
      ] },
      { title: 'The grid', body: [
        'About 30 rows and 15 columns are visible, so 450 cells of a million.',
        { table: { title: 'DOM or canvas?', head: ['', 'DOM with virtualisation', 'Canvas'], rows: [['speed', 'good up to some thousand cells', 'very good, everything in one picture'], ['text, selecting, fonts', 'for free', 'write it yourself'], ['accessibility', 'ARIA grid', 'needs a second, hidden structure'], ['effort', 'small', 'large']] } },
        'For this size I take the DOM: virtualise in both directions and move the cells with `transform`. Google Sheets draws on a canvas, because it must handle much larger sheets and also has the people to maintain it.',
        { word: ['Frozen row', 'Header and first column are separate layers. They follow in only one direction each. `position: sticky` does this without JavaScript.'] },
        { word: ['Overlay', 'There is only **one** input field. It lies over the active cell and is moved. 450 input fields would be slow and would lose what is typed when scrolling.'] },
        { think: { q: 'How do you find the first visible row if rows have different heights?', a: 'Store the sums of the heights: row 0 begins at 0, row 1 at 24, row 2 at 60. Then find the scroll position with a binary search, about 14 steps for 10,000 rows. If one height changes, all sums below change. For very large sheets, a Fenwick tree makes this quick too.' } }
      ] },
      { title: 'Keyboard, copying, undo', body: [
        { ordered: ['**Two modes:** navigating (arrows move the selection) and editing (arrows move the cursor). Enter, F2 or a letter begins editing, Escape cancels.', '**Selection** is a rectangle: start and end. Shift and arrows change the end.', '**Copying** writes text with tabs and line breaks, so that it also works with other programs.', '**Pasting** 500 cells is **one** step for undo, and one calculation at the end.', '**Undo:** each step stores the old inputs of the changed cells. The values are calculated again.'] },
        { think: { q: 'If you copy `=A1` from B1 to B2, `=A2` appears there. What does this mean for the data?', a: 'A reference is relative by default: "the cell to my left". When pasting, move it by the distance. `$A$1` stays fixed. So the parser must keep for each part whether it is fixed, and copying works on the tree and not on the text.' } }
      ] }
    ],
    deeper: [
      { title: 'Calculate in a worker', body: [
        'With 50,000 formulas, one change can take longer than 50 milliseconds. Put the core into a web worker. The page sends changes and gets a list of new values for the visible cells first. Since the core knows no DOM, this move is easy. This is the reward for dividing the two halves.'
      ] },
      { title: 'Ranges', body: [
        '`=SUM(A1:A10000)` would create 10,000 arrows. Store a range as one point in the graph, and connect the cells through it. Ranges that overlap can share parts. If only one cell changes, the sum can also be corrected by the difference instead of being added up again.'
      ] },
      { title: 'Several people', body: [
        'Send changes as "set the input of cell (row id, column id) to X". If two people change the same cell, the last one wins. That is acceptable for a cell. Each browser calculates the values itself, so only inputs are sent. Structural changes, such as inserting rows, need a list that can be merged, for example with Yjs.'
      ] },
      { title: 'Accessibility', body: [
        'The grid gets `role="grid"` with `aria-rowcount` and `aria-colcount`, because only a part is in the DOM. Each cell has `aria-colindex`. One cell has `tabindex="0"`, all others -1. When the selection moves, the focus moves too, and the screen reader reads "B7, 10, formula".'
      ] }
    ],
    walk: [
      'A small calculation core. It knows inputs, values and dependencies, and nothing about a page:',
      { code: { label: 'sheet.js', lang: 'js', src: 'export function createSheet(evaluate) {                    // evaluate(formula, readCell) gives a value\n  const inputs = new Map(), values = new Map(), users = new Map(), needs = new Map();\n  const history = [];\n  const refs = text => text.startsWith(\'=\') ? [...new Set(text.match(/[A-Z]+\\d+/g) ?? [])] : [];\n\n  function connect(cell, text) {\n    for (const old of needs.get(cell) ?? []) users.get(old)?.delete(cell);\n    needs.set(cell, refs(text));\n    for (const next of needs.get(cell)) users.set(next, (users.get(next) ?? new Set()).add(cell));\n  }\n\n  function affected(cell) {                                // cell first, then everything after it\n    const order = [], open = new Set(), done = new Set(), circle = new Set();\n    (function visit(c) {\n      if (done.has(c)) return;\n      if (open.has(c)) { let on = false; for (const x of open) if (on ||= x === c) circle.add(x); return; }\n      open.add(c);\n      for (const user of users.get(c) ?? []) visit(user);\n      open.delete(c); done.add(c);\n      order.unshift(c);\n    })(cell);\n    return { order, circle };\n  }\n\n  function read(cell) {\n    const v = values.get(cell) ?? 0;\n    if (v === \'#CYCLE\') throw v;\n    return v;\n  }\n\n  function apply(cell, text) {\n    inputs.set(cell, text);\n    connect(cell, text);\n    const { order, circle } = affected(cell);\n    for (const c of order) {\n      const input = inputs.get(c) ?? \'\';\n      try {\n        if (circle.has(c)) throw \'#CYCLE\';\n        values.set(c, input.startsWith(\'=\') ? evaluate(input.slice(1), read)\n          : input !== \'\' && !isNaN(input) ? Number(input) : input);\n      } catch (error) { values.set(c, error === \'#CYCLE\' ? error : \'#ERROR\'); }\n    }\n    return order;                                          // these cells must be drawn again\n  }\n\n  return {\n    get: cell => values.get(cell) ?? \'\',\n    input: cell => inputs.get(cell) ?? \'\',\n    set(cell, text) { history.push([cell, inputs.get(cell) ?? \'\']); return apply(cell, text); },\n    undo() { const step = history.pop(); return step ? apply(...step) : []; }\n  };\n}', notes: ['**`connect`** first removes the old arrows. If you forget this, a cell still reacts to inputs that its formula no longer contains.', '**`affected`** is the topological order from the play above, together with the cells of a circle.', '**`apply` returns the changed cells.** The grid then draws only those among them that are visible.', '**`undo`** sets the old input. All values follow by themselves.'] } }
    ],
    mistakes: [
      { wrong: 'A two-dimensional array for all cells.', right: 'A `Map` with only the filled ones.' },
      { wrong: 'Calculating the whole sheet after each change.', right: 'Only the affected cells, in topological order.' },
      { wrong: '`eval` for formulas.', right: 'A parser of your own.' },
      { wrong: 'An input field in every cell.', right: 'One, which is moved over the active cell.' },
      { wrong: 'Storing values as the truth.', right: 'Store the inputs. Values follow from them.' }
    ],
    say: [
      'I split it into a calculation engine without any UI and a grid that renders what the engine says. The engine can later move into a worker.',
      'Cells are stored sparsely, by input. Formulas are parsed into a tree, and their references build a dependency graph. After a change, I recalculate only the affected cells in topological order. A cycle shows an error in its cells.',
      'The grid is virtualised in both directions. There is one real input as an overlay on the active cell. For this size I choose DOM over canvas because of accessibility and effort.',
      'Every change is a small command with the old input. That gives undo now, and collaboration later.'
    ],
    follow: [
      ['When would you switch to a canvas?', 'If measurements show that scrolling with the DOM misses frames, mostly from several thousand visible cells or with much formatting. Then I keep an invisible DOM for screen readers and the one input field.'],
      ['How do you test the core?', 'As pure logic: set inputs, read values. Tables of formulas with expected results, cycles, deleted cells, and a random test: after 1,000 random changes, the values must be the same as after a complete calculation.'],
      ['How do you handle `=NOW()`?', 'Such functions change without an input. Mark their cells as volatile, and calculate them at each change and perhaps once a minute. Everything that depends on them follows.'],
      ['How would you load a very large sheet?', 'The structure and the visible part first, the rest in blocks. The core needs all inputs for calculating, so the server sends stored values along. The page shows them until the core has caught up.']
    ],
    quiz: [
      ['What is stored: input or value?', 'The input. The value is calculated.'],
      ['What does the dependency graph tell you?', 'Which cells are affected by a change.'],
      ['What is a topological order?', 'Each cell comes after all that it needs.'],
      ['How do you notice a cycle?', 'The search meets a cell that is still open.'],
      ['How many input fields does the grid have?', 'One.'],
      ['What does undo have to store?', 'The old inputs of the changed cells.']
    ],
    takeaways: [
      'Core and grid, separate.',
      'Store only filled cells, and only inputs.',
      'Graph, then topological order.',
      'Draw what is visible, with one input field.',
      'Changes as small commands.'
    ],
    figures: [
      { id: 'halves', viewBox: '0 0 360 170', title: 'Two halves', desc: 'Grid sends set A1 = 5; core parses, plans, calculates; returns changed cells.', caption: 'Only two kinds of messages pass between them. That is why the core can later run in a worker.',
        svg: `<rect class="d-box" x="4" y="8" width="130" height="154" rx="10" fill="none"/>${T(69, 28, 'grid', 'd-bold d-mid')}${B(14, 38, 110, 34, 'f-blue', 'visible cells')}${B(14, 78, 110, 34, 'f-blue', 'one input')}${B(14, 118, 110, 34, 'f-blue', 'keyboard')}<rect class="d-box" x="226" y="8" width="130" height="154" rx="10" fill="none"/>${T(291, 28, 'core', 'd-bold d-mid')}${B(236, 38, 110, 34, 'f-green', 'inputs')}${B(236, 78, 110, 34, 'f-green', 'graph')}${B(236, 118, 110, 34, 'f-green', 'values')}${A('M136 60 H222')}${T(180, 50, 'A1 = 5', 'd-dim d-small d-mid')}${A('M224 126 H138')}${T(180, 146, 'changed', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'order', viewBox: '0 0 360 160', title: 'A1 changes', desc: 'Graph of A1, B1, C1 = A1+B1, D1 = C1*A1. C1 first, then D1.',
        svg: frames([[['A1'], '5 is typed into A1. Two cells use it: C1 and D1.'], [['A1', 'C1'], 'C1 = A1 + B1 needs only finished cells. It is calculated first.'], [['A1', 'C1', 'D1'], 'D1 = C1 * A1 also needs C1. So it comes after it, and is calculated only once.'], [['A1', 'C1', 'D1'], 'B1 was never touched. In a sheet with 50,000 formulas, this is the normal case for nearly all cells.']].map(([on, t]) => [t, `${[['A1', 10, 10, '5'], ['B1', 10, 100, '2'], ['C1', 140, 55, 'A1+B1'], ['D1', 270, 55, 'C1*A1']].map(([n, x, y, f]) => B(x, y, 80, 48, on.includes(n) ? (n === on.at(-1) ? 'f-yellow' : 'f-green') : 'f-grey', n, f)).join('')}${A('M92 40 L136 66')}${A('M92 118 L136 94')}${A('M222 79 H266')}${A('M92 26 H310 V51')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['virtualisation', 'drawing only what is visible'], ['text-editor-undo-redo', 'undo'], ['data-table', 'tables and keyboard'], ['design-collaborative-editor', 'several people']],
    related: ['virtualisation', 'text-editor-undo-redo', 'design-collaborative-editor', 'web-workers-offscreencanvas', 'state-store-design'],
    staff: ['Begin with the border between core and grid. It decides about everything that comes later.', 'Say what the first version leaves out: ranges as nodes, worker, canvas.', 'Give a measurement at which you would change your mind about the DOM.'],
    sources: [
      ['W3C ARIA APG: Grid pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/'],
      ['Wikipedia: Topological sorting', 'https://en.wikipedia.org/wiki/Topological_sorting'],
      ['MDN: Using Web Workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers']
    ],
    portal: { good: ['Separate a UI-free calculation core from the grid. Store sparse inputs, parse formulas, keep a dependency graph, and recalculate only affected cells in topological order; a cycle marks its cells with an error.', 'The grid is virtualised both ways with one overlay input. Every change is a small command with the old input, which gives undo and prepares for collaboration.'], code: { lang: 'js', tags: ['system design', 'graph'], src: 'function affected(cell) {                 // topological order, starting at the changed cell\n  const order = [], open = new Set(), done = new Set();\n  (function visit(c) {\n    if (done.has(c)) return;\n    if (open.has(c)) throw new Error(\'cycle at \' + c);\n    open.add(c);\n    for (const user of users.get(c) ?? []) visit(user);\n    open.delete(c); done.add(c);\n    order.unshift(c);                     // finished last, calculated first\n  })(cell);\n  return order;\n}' } }
  });
})();
