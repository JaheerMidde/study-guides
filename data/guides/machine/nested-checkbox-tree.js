(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One checkbox: mark 'x' is full, '-' is mixed, ' ' is empty.
  const C = (x, y, mark, label, extra = '', hot = false) => `<rect class="${mark === 'x' ? 'f-green' : mark === '-' ? 'f-yellow' : 'f-none d-line'}" x="${x}" y="${y}" width="20" height="20" rx="4"/>${mark === 'x' ? L(`M${x + 4} ${y + 10} L${x + 9} ${y + 15} L${x + 16} ${y + 5}`) : mark === '-' ? L(`M${x + 5} ${y + 10} H${x + 15}`) : ''}${T(x + 30, y + 16, label, hot ? 'd-bold d-warn' : 'd-text')}${extra ? T(x + 38 + label.length * 9, y + 16, extra, S) : ''}`;
  // The daisy drawer with marks for: family, daisy, dandelion, thistles, spear, creeping.
  const drawer = (x, y, m, hot = -1) => [['Daisy family', 0], ['Common daisy', 1], ['Dandelion', 1], ['Thistles', 1], ['Spear thistle', 2], ['Creeping thistle', 2]].map(([n, d], i) => C(x + d * 34, y + i * 27, m[i], n, '', i === hot)).join('');
  // One stepper frame: event, the drawer, the stored set, the counts.
  const fr = (what, m, hot, set, note) => `${T(12, 22, what, 'd-warn')}${drawer(16, 40, m, hot)}${T(330, 58, 'stored: ids of sheets', 'd-dim')}<rect class="f-blue" x="330" y="70" width="378" height="40" rx="8"/>${T(519, 95, set, 'd-mono d-mid')}${note.map((n, i) => T(330, 142 + i * 24, n, 'd-text')).join('')}`;

  registerGuide('nested-checkbox-tree', {
    schema: 2,
    id: 'nested-checkbox-tree', track: 'machine', order: 20, level: 'Medium',
    title: 'Nested Checkbox Tree (indeterminate parents)',
    concepts: ['react', 'recursion', 'trees', 'forms', 'accessibility', 'machine coding'],
    build: {
      time: '45 min',
      needs: [
        'Parent controls all children',
        'Partly selected parents',
        'Any depth',
        'State is calculated, not stored twice'
      ]
    },
    verified: '2026-12-25',
    goal: 'Ines works with an old plant collection: dried plants on sheets of paper, sorted in drawers by family. She ticks "Daisy family", takes one thistle out again, and orders the scans. The page still shows a full tick, and nobody knows whether three or four sheets are on their way. By the end of this guide you will be able to build a tree of checkboxes of any depth in 45 minutes, in which a parent can never say something else than its children.',
    question: ['Nested checkbox tree (indeterminate parents).'],
    ask: [
      'Build a list of checkboxes in which a **parent** ticks everything under it, at **any depth**.',
      'When does a parent show a **dash** instead of a tick, and how do you set it in React?',
      'What do you **store**: the mark of every box, or something smaller?',
      'What does a click on the **dash** do, and what about a group with **nothing in it**?'
    ],
    plain: 'A checkbox for a group ticks all things in the group. If only some of them are ticked, the box of the group shows a small line. This works for groups inside of groups as well.',
    expects: [
      'That you store only the ids of the **leaves** and compute every parent.',
      'That functions and components **call themselves**, so depth does not matter.',
      'That you know that `indeterminate` is a **property** and not an attribute.',
      'That a click on a mixed parent chooses all, and that you can say why.',
      'That an empty group is not "all chosen", and that a form sends only leaves.'
    ],
    words: [
      ['Tree', 'Data in which each thing can contain more things of the same kind.'],
      ['Node', 'One thing in a tree, a drawer or a sheet.'],
      ['Leaf', 'A node with nothing under it. Here: one sheet with a plant.'],
      ['Parent and child', 'A node and the nodes directly under it.'],
      ['Recursion', 'A function or a component that uses itself.'],
      ['Indeterminate', 'The third look of a checkbox, a dash: some, but not all.'],
      ['Derived state', 'A value that you compute from the state and do not store.'],
      ['`Set`', 'A JavaScript collection in which each value exists once, with a quick `has`.'],
      ['`Map`', 'A JavaScript collection of pairs: a key and its value.'],
      ['Property', 'A value on the element object in JavaScript, such as `box.indeterminate`.'],
      ['Attribute', 'A value in the HTML text, such as `disabled`.'],
      ['Ref callback', 'A function that React calls with the real element after it has drawn.'],
      ['Controlled checkbox', 'A checkbox whose tick comes from the state, by `checked`.'],
      ['`aria-checked="mixed"`', 'How a self-made checkbox tells a screen reader about the dash. A real one does it by itself.']
    ],
    prereqs: [
      ['array-flat-polyfill', 'a function that calls itself for nested things'],
      ['controlled-vs-uncontrolled', 'who owns the tick'],
      ['js-objects-arrays', 'copying before you change']
    ],
    analogy: {
      title: 'the note on the drawer',
      paras: [
        'In the collection, each sheet has a small place for a red dot: "please scan". On the front of each drawer hangs a card: "all", "some" or "none". An assistant once wrote these cards by hand. Ines put a dot on a sheet, forgot the card, and from then on the card was wrong. Then there were cabinets with drawers in drawers, and three cards had to be changed for each dot.',
        'Now nobody writes cards any more. Whoever wants to know **opens the drawer and counts the dots**. That is always right. And "Please scan the whole drawer" means: put a dot on each sheet in it. The dots are what we store. The cards are what we compute. An empty drawer has no dots and no sheets, and nobody would write "all" on it.'
      ]
    },
    figures: [
      {
        id: 'store', viewBox: '0 0 720 204', title: 'Dots are stored, cards are computed',
        desc: 'On the left the stored set with the ids bellis and spear. An arrow leads through a count to the drawer on the right: Daisy family mixed, Common daisy ticked, Dandelion empty, Thistles mixed, Spear thistle ticked, Creeping thistle empty.',
        caption: 'Two ids are stored. All **six** marks come from counting.',
        svg: `${B(12, 62, 220, 70, 'f-blue', ["'bellis', 'spear'", 'd-mono d-bold'], ['a Set of sheets: stored', S])}${A('M234 97 H282')}${B(286, 72, 110, 50, 'f-grey', ['count', 'd-bold'])}${A('M398 97 H440')}${drawer(452, 18, ['-', 'x', ' ', '-', 'x', ' '])}${T(452, 198, 'computed with each render', S)}`
      },
      {
        id: 'three', viewBox: '0 0 720 176', title: 'Three marks and one rule for the click',
        desc: 'A parent with 0 of 4 is empty, a click leads to 4 of 4. A parent with 2 of 4 shows a dash, a click leads to 4 of 4. A parent with 4 of 4 is full, a click leads to 0 of 4.',
        caption: 'Not full: **fill it**. Full: **empty it**. The same rule works for a single sheet.',
        svg: `${B(12, 16, 200, 60, 'f-none d-line', ['empty', 'd-bold'], ['0 of 4', S])}${B(12, 100, 200, 60, 'f-yellow', ['dash', 'd-bold'], ['2 of 4', S])}${A('M214 46 L382 74', '-good')}${A('M214 130 L382 102', '-good')}${B(386, 58, 140, 60, 'f-green', ['full', 'd-bold'], ['4 of 4', S])}${A('M528 88 H582')}${B(586, 58, 122, 60, 'f-none d-line', ['empty', 'd-bold'], ['0 of 4', S])}${T(296, 40, 'click', 'd-dim')}${T(296, 146, 'click', 'd-dim')}${T(538, 80, 'click', S)}`
      },
      {
        id: 'walk', viewBox: '0 0 720 230', title: 'One walk from the bottom to the top',
        desc: 'The counts of the sheets are at the bottom: Common daisy 1 of 1, Dandelion 0 of 1, Spear thistle 1 of 1, Creeping thistle 0 of 1. The thistles add their two children to 1 of 2. The Daisy family adds 1 of 1, 0 of 1 and 1 of 2 to 2 of 4.',
        caption: 'Each parent only adds up its **children**. No sheet is counted a second time.',
        svg: `${B(276, 8, 168, 48, 'f-yellow', ['Daisy family', 'd-bold'], ['2 of 4', S])}${B(12, 92, 168, 48, 'f-green', 'Common daisy', ['1 of 1', S])}${B(206, 92, 150, 48, 'f-grey', 'Dandelion', ['0 of 1', S])}${B(456, 92, 168, 48, 'f-yellow', ['Thistles', 'd-bold'], ['1 of 2', S])}${B(366, 176, 160, 48, 'f-green', 'Spear thistle', ['1 of 1', S])}${B(548, 176, 160, 48, 'f-grey', 'Creeping thistle', ['0 of 1', S])}
          ${A('M96 90 L290 60')}${A('M281 90 L330 60')}${A('M520 90 L420 60')}${A('M446 174 L510 144')}${A('M628 174 L570 144')}`
      },
      {
        id: 'prop', viewBox: '0 0 720 190', title: 'The dash lives only on the element',
        desc: 'Left: checked and disabled exist in HTML and as React props. Right: indeterminate exists only as a property of the element object. React cannot pass it, so a ref callback sets it after each drawing. Below: a click by a person first removes the dash in the browser, before any handler runs.',
        caption: 'Set the property after **each** render, because each click takes it away first.',
        svg: `${B(12, 16, 330, 66, 'f-green', ['checked, disabled', 'd-mono d-bold'], ['attribute, property and React prop', S])}${B(378, 16, 330, 66, 'f-yellow', ['indeterminate', 'd-mono d-bold'], ['only a property: needs a ref', S])}
          ${B(12, 118, 150, 56, 'f-grey', 'a click')}${A('M164 146 H194')}${B(198, 118, 220, 56, 'f-red', ['the browser', 'd-bold'], ['takes the dash away', S])}${A('M420 146 H450')}${B(454, 118, 254, 56, 'f-green', ['React draws', 'd-bold'], ['the ref callback sets it again', S])}`
      },
      {
        id: 'mean', viewBox: '0 0 720 208', title: 'Two meanings of "the whole family"',
        desc: 'Ines ticks the Daisy family with four sheets. Next week a fifth sheet arrives, Chicory. If the ids of the four sheets were stored, the parent shows a dash and Chicory is not chosen. If the id of the family was stored, Chicory is chosen automatically.',
        caption: '"These four" or "all of them, also **tomorrow**"? Ask, because it changes what you store.',
        svg: `${B(12, 70, 180, 66, 'f-blue', ['ticks the family', 'd-bold'], ['4 sheets today', S])}${A('M194 90 L256 48')}${A('M194 116 L256 158')}${B(260, 16, 200, 60, 'f-grey', ['4 ids of sheets', M], ['stored', S])}${B(260, 130, 200, 60, 'f-grey', ["'daisy'", M], ['stored', S])}${A('M462 46 H496')}${A('M462 160 H496')}${B(500, 16, 208, 60, 'f-yellow', ['4 of 5: a dash', 'd-bold'], ['a scan order', S])}${B(500, 130, 208, 60, 'f-green', ['5 of 5: full', 'd-bold'], ['a rule, a permission', S])}${T(478, 108, 'then Chicory arrives', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'ines', viewBox: '0 0 720 214', title: 'Ines chooses from the daisy drawer',
      desc: 'Seven frames with the drawer, the stored ids and an explanation. Nothing is chosen, the spear thistle is ticked and two parents show a dash, the creeping thistle fills the thistles, the family is clicked and everything is chosen, one sheet is taken out, the family is clicked again, and once more to empty it.',
      svg: `<g class="step-frame" data-caption="Step 1: the drawer is open, and nothing is chosen. The set is empty.">${fr('nothing chosen', [' ', ' ', ' ', ' ', ' ', ' '], -1, 'empty', ['Daisy family: 0 of 4', 'Thistles: 0 of 2'])}</g>
        <g class="step-frame" data-caption="Step 2: one sheet two levels down. One id is stored, and both parents above it show a dash.">${fr('ticks Spear thistle', ['-', ' ', ' ', '-', 'x', ' '], 4, 'spear', ['Daisy family: 1 of 4', 'Thistles: 1 of 2'])}</g>
        <g class="step-frame" data-caption="Step 3: the second thistle. The thistles are full. Nobody set this tick; it comes from 2 of 2.">${fr('ticks Creeping thistle', ['-', ' ', ' ', 'x', 'x', 'x'], 5, 'spear, creeping', ['Daisy family: 2 of 4', 'Thistles: 2 of 2'])}</g>
        <g class="step-frame" data-caption="Step 4: a click on the dash of the family. It is not full, so everything under it is put in.">${fr('clicks Daisy family', ['x', 'x', 'x', 'x', 'x', 'x'], 0, 'spear, creeping, bellis, dandelion', ['Daisy family: 4 of 4', 'not full before, so: put all in'])}</g>
        <g class="step-frame" data-caption="Step 5: Ines takes the dandelion out. The family falls back to a dash, and the thistles stay full.">${fr('unticks Dandelion', ['-', 'x', ' ', 'x', 'x', 'x'], 2, 'spear, creeping, bellis', ['Daisy family: 3 of 4', 'Thistles: 2 of 2'])}</g>
        <g class="step-frame" data-caption="Step 6: a click on the dash again. The dandelion comes back.">${fr('clicks Daisy family', ['x', 'x', 'x', 'x', 'x', 'x'], 0, 'spear, creeping, bellis, dandelion', ['Daisy family: 4 of 4'])}</g>
        <g class="step-frame" data-caption="Step 7: now the family is full, so the click takes everything out.">${fr('clicks Daisy family', [' ', ' ', ' ', ' ', ' ', ' '], 0, 'empty', ['Daisy family: 0 of 4', 'full before, so: take all out'])}</g>`
    }],
    bigPicture: [
      'The collection has three drawers for now: the daisy family with four sheets, two of them in a smaller drawer for thistles, the rose family with three sheets, and the ferns, which have not arrived yet.',
      { figure: 'store' },
      'Most people begin with `checked: true` on **every** node. Then a click must write down to all children and up to all parents, and each new feature must do both correctly. Sooner or later one place forgets it.',
      'So store as little as possible. What does Ines really decide? Which **sheets** are scanned. The families are only a way to tick several at once. If you store the ids of the sheets, all other marks can be computed, and a wrong combination cannot even be written down.',
      'The rest of the task is short: count, draw, and set one strange property.'
    ],
    stepsIntro: [
      'A plan for 45 minutes: questions (4), counting (9), the click (5), drawing with recursion (12), the dash (5), words and form (5), tests (5).'
    ],
    steps: [
      {
        title: 'ask what the tick on a family means',
        body: [
          'Three questions decide the design. The first is the most important one: does "Daisy family" mean **these four sheets**, or every sheet that will ever be in this drawer?',
          { figure: 'mean' },
          'For an order it means these four. For a rule such as "Emre may see all plants of this family" it means the family. Here we build the order.',
          'Second: what does a click on the dash do? (Choose all. This is what most programs do, and nothing gets lost that Ines had wanted.) Third: how large can the tree be? (Some hundred nodes. With 50,000 you would not draw them all.)'
        ]
      },
      {
        title: 'count from the bottom to the top',
        body: [
          'A node has a `total` and a `picked`. A sheet has the total 1. A drawer adds up its children. The function calls itself for the children first, and then the parent only has to add.',
          { figure: 'walk' },
          'You will often see another way: for each node, collect all sheets under it and count them. It gives the same marks. But then a sheet is visited once for itself and once more for each drawer above it. With 16,383 nodes in 13 levels, our measurement gave about 40 milliseconds for this way and about 4 for one walk (Node 24 on a rented server, so take only the ratio). In a flat tree the difference is small: 5 against 2 milliseconds with 11,111 nodes.',
          'Now the **empty drawer**. "Are all sheets chosen?" In JavaScript, `[].every(…)` is `true`. So a naive function gives the ferns a full tick, although nothing was ever chosen. Our `markOf` asks first whether `picked` is 0.',
          'There is a second trap with it. If you write `node.children?.length ? … : [node.id]`, the empty drawer counts as a **sheet**, and the order contains the id "ferns". A node is a leaf if it has no `children` at all, not if the list is empty.'
        ]
      },
      {
        title: 'use one rule for every click',
        body: [
          { figure: 'three' },
          'The rule: if everything under this node is chosen, take it all out. Otherwise put it all in. For a single sheet, "everything under it" is the sheet itself. So the same function works for a sheet, a drawer and a whole cabinet.',
          { stepper: 'ines' },
          'Make a **new** set each time. If you change the old one and pass it to the setter, React sees the same object and draws nothing.',
          'Do not read the wish from `e.target.checked`. For a box with a dash, the value after the click depends on what was hidden behind the dash. Our rule looks only at our own data.'
        ]
      },
      {
        title: 'draw a list that contains itself',
        body: [
          'A `Branch` draws a `ul`. Each entry is a `Node`: a label with a checkbox, and if it has children, a `Branch` again. React has no problem with components that use each other in a circle, as long as the data ends somewhere.',
          'The `ul` in the `ul` is not only for the look. A screen reader says "list with 3 items" and the level. Each inner list also gets the name of its parent by `aria-labelledby`. Without it, a person who jumps into the list hears "Common daisy" and not where they are.',
          'Next to each parent stands "2 of 4". It is a small thing with a large effect: the dash says **that** something is missing, and the number says how much.',
          'The counts are computed once at the top and passed down as a `Map`. No node has to count for itself.'
        ]
      },
      {
        title: 'set the dash, and set it again',
        body: [
          { figure: 'prop' },
          'There is no HTML attribute `indeterminate`. It exists only as a property on the element, so React needs a **ref**. We use a ref callback: React calls it with the element each time the component has drawn, before the browser paints.',
          'The dash is only a look. The box still has `checked` true or false behind it, and only this value is used by a form. MDN says it clearly: it has no influence on what is sent.',
          'Now a bug that few people know. When somebody clicks on a box, the **browser removes the dash first**, before your handler runs. Normally the state changes, React draws again, and the callback sets what is right. But if your handler **refuses** the click, for example because an order may have five sheets at most, the state stays the same. React draws nothing, and the dash is gone. We tried it in jsdom: after a refused click, `indeterminate` was false. So always change something when you refuse, and best of all a message: "Five sheets at most".',
          'A real checkbox tells a screen reader about the dash by itself, usually as "mixed" or "partially checked". If you build the box from a `div`, you must write `role="checkbox"`, `aria-checked="mixed"`, the focus and the Space key yourself. There is no reason for it: size and colour of a real one can be changed with CSS.'
        ]
      },
      {
        title: 'send the sheets and nothing else',
        body: [
          'Only the sheets get a `name`. `FormData` then collects the values of all ticked boxes with this name: the ids of the sheets. If a family had the name as well, the server would get "daisy" together with its four sheets and would have to guess.',
          'An empty drawer is `disabled` and says "no sheets yet". A box that can be ticked and does nothing would be a small lie.',
          'Under the tree a `role="status"` says "4 sheets chosen". Ines clicks on one box, and four things change; this sentence says how many. The whole tree is in a `fieldset`, and its `legend` is the question.'
        ]
      },
      {
        title: 'test the counting with trees that nobody drew',
        body: [
          'Three small functions carry all the rules, so test them without React. Then let the computer invent trees: some thousand random ones, with empty drawers and drawers in drawers. After each random click, compare the one walk with the slow way that collects all sheets for each node. In our run 3,000 trees with five clicks each agreed.',
          'In the component, check a few complete stories: a sheet two levels down gives two dashes, the last missing sheet turns the dash into a tick, a click on the dash chooses all. Read `box.indeterminate` in the test. It is a property there, too, and it does not appear in the HTML that the test prints.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to store?' },
      { table: { title: 'Three ways to keep the choice', head: ['Stored', 'Good at', 'Costs'], rows: [['ids of the leaves (this guide)', 'cannot contradict itself; the server gets exactly the sheets', 'a new sheet is not included'], ['a mark on every node', 'quick to read', 'each change goes up and down, and can go wrong'], ['ids of the highest full nodes', '"all, also tomorrow"; short lists for the server', 'taking one sheet out means splitting the family into its parts']], note: 'Take the first one if nobody asked for the meaning of the third one.' } }
    ],
    staffIntro: 'A senior answer adds four things: the meaning over time, very large trees, real tree keyboards, and what the server gets.',
    staffPoints: [
      { title: 'Permissions are not orders', body: [
        'With rights, somebody ticks "Finance" and expects that the report of next month is included. If you store leaves, the new report is missing, and nobody notices for weeks. If you store the group, somebody can see a new report that nobody thought about.',
        { callout: { kind: 'staff', paras: ['Both can be right. Say the sentence aloud and write it next to the box: "All reports, also new ones". Then the interviewer or the product owner can decide.'] } }
      ] },
      { title: 'When the tree does not fit into the page', body: [
        'With 50,000 nodes the counting is still quick, but 50,000 boxes are not. Draw only open branches, and load the children of a branch when it is opened. Then the page does not know all sheets any more. The server must send the totals, and a tick on a closed family must be stored as "all of this family", perhaps with a list of exceptions.'
      ] },
      { title: 'Lists or the tree pattern?', body: [
        'Nested lists with real checkboxes work with the Tab key and Space, and everybody can use them. With 200 boxes, that is 200 presses of Tab. The W3C describes a tree view, in which the whole tree is one Tab stop and the arrow keys move, open and close. It is much more work, and it must be complete to be useful. First try to help with open and closed branches and a search field.'
      ] },
      { title: 'Talk to the server in few words', body: [
        'If somebody ticks a cabinet with 30,000 sheets, do not send 30,000 ids. Send the highest full nodes, such as "daisy" and "spear", and let the server open them. Send also the number that the person has seen. If the server counts another one, because the drawer has changed, it asks back instead of guessing.'
      ] }
    ],
    walks: [
      { label: 'tree.js: count, mark, toggle', lang: 'js',
        code: `// tree.js: what is chosen, counted through a tree (no React here)
export const sheetsIn = node => (node.children ? node.children.flatMap(sheetsIn) : [node.id]);

// One walk through the tree: how many sheets has each node, and how many of them are chosen?
export function countAll(nodes, chosen, counts = new Map()) {
  for (const node of nodes) {
    let total = 1;
    let picked = chosen.has(node.id) ? 1 : 0;
    if (node.children) {
      countAll(node.children, chosen, counts);    // the children first
      const parts = node.children.map(child => counts.get(child.id));
      total = parts.reduce((sum, part) => sum + part.total, 0);
      picked = parts.reduce((sum, part) => sum + part.picked, 0);
    }
    counts.set(node.id, { total, picked });
  }
  return counts;
}

export const markOf = ({ total, picked }) =>
  picked === 0 ? 'empty' : picked === total ? 'full' : 'mixed';

// All chosen: take them out. Otherwise: put them all in.
export function toggle(node, chosen) {
  const sheets = sheetsIn(node);
  const full = sheets.every(id => chosen.has(id));
  const next = new Set(chosen);
  for (const id of sheets) full ? next.delete(id) : next.add(id);
  return next;
}`,
        notes: [
          'The same `Map` goes through all calls. When a parent looks for its children in it, they are already there.',
          '`markOf` asks for `picked === 0` first. So 0 of 0 is empty, and not full.',
          '`toggle` gets the tree node, not only an id. The component has the node in its hand, so nobody has to search for it.'
        ] },
      { label: 'CheckboxTree.jsx: branch, node, branch', lang: 'jsx',
        code: `// CheckboxTree.jsx: a list that contains itself
import { useId } from 'react';
import { countAll, markOf, toggle } from './tree.js';

export function CheckboxTree({ nodes, chosen, onChange, name }) {
  const counts = countAll(nodes, chosen);         // once for the whole tree
  const id = useId();
  return <Branch nodes={nodes} counts={counts} id={id} name={name} onToggle={node => onChange(toggle(node, chosen))} />;
}

function Branch({ nodes, labelledBy, ...rest }) {
  return (
    <ul className="tree" aria-labelledby={labelledBy}>
      {nodes.map(node => <Node key={node.id} node={node} {...rest} />)}
    </ul>
  );
}

function Node({ node, counts, id, name, onToggle }) {
  const count = counts.get(node.id);
  const mark = markOf(count);
  const labelId = \`\${id}-\${node.id}\`;
  return (
    <li>
      <label id={labelId}>
        <input
          type="checkbox"
          name={node.children ? undefined : name}  // only sheets are sent with a form
          value={node.id}
          checked={mark === 'full'}
          disabled={count.total === 0}
          ref={box => { if (box) box.indeterminate = mark === 'mixed'; }}
          onChange={() => onToggle(node)}
        />
        {node.label}
      </label>
      {node.children && <span className="count">{count.total ? \`\${count.picked} of \${count.total}\` : 'no sheets yet'}</span>}
      {node.children?.length > 0 && (
        <Branch nodes={node.children} labelledBy={labelId} counts={counts} id={id} name={name} onToggle={onToggle} />
      )}
    </li>
  );
}`,
        notes: [
          'The component does not own the choice. `chosen` comes in, and `onChange` gets the next set. So a "Clear all" button in the parent needs one line.',
          'The ref callback has braces around its body. In React 19 a returned function counts as a clean-up, so return nothing here.',
          'The number stands outside of the `label`. Otherwise the name of the box would change with each click.'
        ] },
      { label: 'Order.jsx: the form around it', lang: 'jsx',
        code: `// Order.jsx: choose sheets from the herbarium and order scans of them
import { useState } from 'react';
import { CheckboxTree } from './CheckboxTree.jsx';

export function Order({ plants, onOrder }) {
  const [chosen, setChosen] = useState(new Set());   // ids of sheets, nothing else
  const size = chosen.size;
  return (
    <form onSubmit={e => { e.preventDefault(); onOrder(new FormData(e.currentTarget).getAll('sheet')); }}>
      <fieldset>
        <legend>Which sheets shall we scan?</legend>
        <CheckboxTree nodes={plants} chosen={chosen} onChange={setChosen} name="sheet" />
      </fieldset>
      <p role="status">{size === 1 ? '1 sheet chosen' : \`\${size} sheets chosen\`}</p>
      <button type="submit">Order scans</button>
    </form>
  );
}`,
        notes: [
          'The whole state of the page is one set of ids.',
          'The order is read from the form. It has the order of the page, not the order of the clicks.'
        ] },
      { label: 'plants.js: three families, one of them empty', lang: 'js',
        code: `// plants.js: four drawers of the herbarium
export const PLANTS = [
  { id: 'daisy', label: 'Daisy family', children: [
    { id: 'bellis', label: 'Common daisy' },
    { id: 'dandelion', label: 'Dandelion' },
    { id: 'thistles', label: 'Thistles', children: [
      { id: 'spear', label: 'Spear thistle' },
      { id: 'creeping', label: 'Creeping thistle' }
    ] }
  ] },
  { id: 'rose', label: 'Rose family', children: [
    { id: 'dogrose', label: 'Dog rose' },
    { id: 'bramble', label: 'Bramble' },
    { id: 'strawberry', label: 'Wild strawberry' }
  ] },
  { id: 'ferns', label: 'Ferns', children: [] }
];`,
        notes: [
          'The ids are unique in the whole tree, not only in their drawer. If your data cannot promise that, use the path as the key, such as "daisy/thistles/spear".'
        ] },
      { label: 'tree.css: a line for each level', lang: 'css',
        code: `/* tree.css: each level a little further in, and one line shows what belongs together */
.tree { list-style: none; margin: 0; padding: 0; }
.tree .tree { margin-inline-start: 0.7rem; padding-inline-start: 1.2rem; border-inline-start: 1px solid; }
.tree label { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.25rem; }
.tree input { width: 1.25rem; height: 1.25rem; }
.tree .count { margin-inline-start: 0.75rem; font-size: 0.875rem; }`,
        notes: [
          'The rule for `.tree .tree` applies to every level below the first one, so any depth is covered by one line.',
          'The label includes the box and is 36 pixels high, so a finger can hit it.'
        ] },
      { label: 'tree.test.jsx: marks as short words', lang: 'jsx',
        code: `// tree.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { Order } from './Order.jsx';
import { PLANTS } from './plants.js';
import { countAll, markOf, sheetsIn, toggle } from './tree.js';

const [daisy, rose, ferns] = PLANTS;
const thistles = daisy.children[2];
const start = () => {
  const onOrder = vi.fn();
  render(<Order plants={PLANTS} onOrder={onOrder} />);
  return { user: userEvent.setup(), onOrder };
};
const box = name => screen.getByRole('checkbox', { name });
const look = name => (box(name).indeterminate ? '-' : box(name).checked ? 'x' : ' ');
const looks = (...names) => names.map(look).join('|');

test('the sheets of a node, at any depth', () => {
  expect(sheetsIn(daisy)).toEqual(['bellis', 'dandelion', 'spear', 'creeping']);
  expect(sheetsIn(thistles.children[0])).toEqual(['spear']);
  expect(sheetsIn(ferns)).toEqual([]);
});

test('one walk counts every node', () => {
  const counts = countAll(PLANTS, new Set(['bellis', 'spear']));
  expect(counts.get('daisy')).toEqual({ total: 4, picked: 2 });
  expect(counts.get('thistles')).toEqual({ total: 2, picked: 1 });
  expect(counts.get('rose')).toEqual({ total: 3, picked: 0 });
  expect(markOf(counts.get('ferns'))).toBe('empty');       // 0 of 0 is not "all"
});

test('toggle: some or none become all, all become none', () => {
  const some = new Set(['spear', 'bramble']);
  expect([...toggle(thistles, some)]).toEqual(['spear', 'bramble', 'creeping']);
  expect([...toggle(thistles, new Set(['spear', 'creeping', 'bramble']))]).toEqual(['bramble']);
  expect(some.size).toBe(2);                               // the old set is not changed
});

test('a parent chooses everything under it', async () => {
  const { user } = start();
  await user.click(box('Daisy family'));
  expect(looks('Daisy family', 'Common daisy', 'Thistles', 'Creeping thistle', 'Rose family')).toBe('x|x|x|x| ');
  expect(screen.getByRole('status').textContent).toBe('4 sheets chosen');
});

test('one sheet deep down marks every parent above it', async () => {
  const { user } = start();
  await user.click(box('Spear thistle'));
  expect(looks('Daisy family', 'Thistles', 'Spear thistle', 'Creeping thistle')).toBe('-|-|x| ');
  await user.click(box('Creeping thistle'));
  expect(looks('Daisy family', 'Thistles')).toBe('-|x');
});

test('the last missing sheet makes the parent full', async () => {
  const { user } = start();
  for (const name of ['Dog rose', 'Bramble', 'Wild strawberry']) await user.click(box(name));
  expect(look('Rose family')).toBe('x');
  await user.click(box('Bramble'));
  expect(look('Rose family')).toBe('-');
});

test('a click on the dash chooses all, the next one none', async () => {
  const { user } = start();
  await user.click(box('Dog rose'));
  await user.click(box('Rose family'));
  expect(looks('Rose family', 'Bramble')).toBe('x|x');
  await user.click(box('Rose family'));
  expect(looks('Rose family', 'Dog rose')).toBe(' | ');
});

test('the keyboard: Tab and Space are enough', async () => {
  const { user } = start();
  await user.tab();
  await user.keyboard(' ');
  expect(look('Daisy family')).toBe('x');
});

test('an empty drawer cannot be chosen', () => {
  start();
  expect(box('Ferns').disabled).toBe(true);
  expect(look('Ferns')).toBe(' ');
});

test('the form sends sheets, never families', async () => {
  const { user, onOrder } = start();
  await user.click(box('Thistles'));
  await user.click(box('Dog rose'));
  await user.click(screen.getByRole('button', { name: 'Order scans' }));
  expect(onOrder).toHaveBeenCalledWith(['spear', 'creeping', 'dogrose']);
});`,
        notes: [
          'These 10 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'The helper `look` turns a box into one character: x, a dash or a space. A whole drawer fits into one line of the test.'
        ] }
    ],
    demos: [
      {
        title: 'The drawers of the herbarium',
        intro: 'Tick a family, take a single sheet out, and then click on the dash. With the limit, an order may have five sheets at most.',
        markup: `<div class="demo-controls"><label class="tr-check"><input type="checkbox" class="tr-limit"> at most five sheets</label><label class="tr-check"><input type="checkbox" class="tr-again" checked> set the dash again after a refused click</label><button type="button" class="tr-clear">Clear all</button></div>
          <div class="demo-stage"><fieldset class="tr-set"><legend>Which sheets shall we scan?</legend><div class="tr-tree"></div></fieldset><p class="tr-msg" role="status"></p></div><p class="demo-readout tr-read" aria-live="off"></p>`,
        css: '.tr-check,.tr-tree label{flex-direction:row!important;align-items:center;gap:8px!important}.tr-set{border:0;margin:0;padding:0}.tr-set legend{font-weight:600;padding:0 0 6px}.tr-tree ul{list-style:none;margin:0;padding:0}.tr-tree ul ul{margin-inline-start:10px;padding-inline-start:18px;border-inline-start:1px solid #8791a7}.tr-tree li{margin:0}.tr-tree label{display:inline-flex;min-height:36px}.tr-tree input{width:20px;height:20px}.tr-count{margin-inline-start:12px;font-size:.875rem;opacity:.85}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = { bellis: 'Common daisy', dandelion: 'Dandelion', spear: 'Spear thistle', creeping: 'Creeping thistle', dogrose: 'Dog rose', bramble: 'Bramble', strawberry: 'Wild strawberry' };
          const leaf = id => ({ id, label: names[id] }), plants = [{ id: 'daisy', label: 'Daisy family', children: [leaf('bellis'), leaf('dandelion'), { id: 'thistles', label: 'Thistles', children: [leaf('spear'), leaf('creeping')] }] }, { id: 'rose', label: 'Rose family', children: [leaf('dogrose'), leaf('bramble'), leaf('strawberry')] }, { id: 'ferns', label: 'Ferns', children: [] }];
          let chosen = new Set(['spear']); const boxes = new Map(), notes = new Map();
          const sheets = n => n.children ? n.children.flatMap(sheets) : [n.id];
          const count = n => { const s = sheets(n); return { total: s.length, picked: s.filter(id => chosen.has(id)).length }; };
          function branch(nodes, by) {
            return G.el('ul', { 'aria-label': by || null }, nodes.map(n => {
              const box = G.el('input', { type: 'checkbox', onchange: () => click(n) }), note = n.children ? G.el('span', { class: 'tr-count' }) : null; boxes.set(n, box); notes.set(n, note);
              return G.el('li', {}, G.el('label', {}, box, n.label), note, n.children && n.children.length ? branch(n.children, n.label) : null);
            }));
          }
          function draw(message) {
            boxes.forEach((box, n) => { const c = count(n); box.checked = c.picked > 0 && c.picked === c.total; box.indeterminate = c.picked > 0 && c.picked < c.total; box.disabled = c.total === 0; if (notes.get(n)) G.put(notes.get(n), c.total ? c.picked + ' of ' + c.total : 'no sheets yet'); });
            G.put($('.tr-msg'), message || (chosen.size === 1 ? '1 sheet chosen' : chosen.size + ' sheets chosen')); read();
          }
          const read = () => G.put($('.tr-read'), 'stored: {' + [...chosen].join(', ') + '} · boxes with a dash: ' + [...boxes.values()].filter(b => b.indeterminate).length);
          function click(n) {
            const s = sheets(n), full = s.every(id => chosen.has(id)), next = new Set(chosen); s.forEach(id => full ? next.delete(id) : next.add(id));
            if ($('.tr-limit').checked && next.size > 5 && next.size > chosen.size) { if ($('.tr-again').checked) draw('Five sheets at most. Nothing was changed.'); else { boxes.get(n).checked = false; read(); } return; }
            chosen = next; draw();
          }
          $('.tr-tree').append(branch(plants)); $('.tr-clear').addEventListener('click', () => { chosen = new Set(); draw(); }); draw();
        },
        read: 'Set the limit, choose the daisy family and one rose, and then untick "set the dash again". Click on the dash of the rose family: the click is refused, one rose is still chosen, but the dash is gone. The box now says something wrong.'
      },
      {
        title: 'A new sheet arrives',
        intro: 'The daisy family was ticked last week. Now a sheet with a chicory comes into the drawer. Compare the two ways to store the tick.',
        markup: `<div class="demo-controls"><label class="tn-check"><input type="checkbox" class="tn-new"> the chicory has arrived</label><label class="tn-check"><input type="checkbox" class="tn-out"> Ines takes the dandelion out</label></div>
          <div class="demo-stage"><dl class="tn-out-list"></dl></div><p class="demo-readout tn-read" aria-live="polite"></p>`,
        css: '.tn-check{flex-direction:row!important;align-items:center;gap:6px!important}.tn-out-list dt{font-weight:700;margin-top:8px}.tn-out-list dd{margin:2px 0 0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const fresh = $('.tn-new').checked, out = $('.tn-out').checked, old = ['bellis', 'dandelion', 'spear', 'creeping'], now = fresh ? [...old, 'chicory'] : old;
            const leaves = old.filter(id => !(out && id === 'dandelion')), group = now.filter(id => !(out && id === 'dandelion'));
            const line = (stored, sent) => [G.el('dd', {}, 'stored: ' + stored), G.el('dd', {}, 'scanned: ' + sent.join(', ')), G.el('dd', {}, 'the family shows ' + (sent.length === now.length ? 'a tick' : 'a dash') + ', ' + sent.length + ' of ' + now.length)];
            G.put($('.tn-out-list'), G.el('dt', {}, 'ids of the sheets'), line(leaves.join(', '), leaves), G.el('dt', {}, 'id of the family, with exceptions'), line('daisy' + (out ? ', but not dandelion' : ''), group));
            G.put($('.tn-read'), !fresh ? 'Today both ways mean the same.' : 'The same tick from last week, two results: ' + leaves.length + ' sheets and ' + group.length + ' sheets.');
          }
          $('.tn-new').addEventListener('change', draw); $('.tn-out').addEventListener('change', draw); draw();
        },
        read: 'Neither way is wrong. For an order that was already paid, five sheets would be a surprise. For "Ines may see the daisy family", four would be one. This is why the question comes before the code.'
      }
    ],
    mistakes: [
      { wrong: 'Each node has its own `checked` in the state.', right: 'Then parents and children can contradict each other. Store the leaves and compute the rest.' },
      { wrong: 'I write `<input indeterminate>`.', right: 'There is no such attribute. Set the property with a ref, after each render.' },
      { wrong: 'All chosen? `sheets.every(id => chosen.has(id))`.', right: 'For an empty drawer this is true. Ask first whether there is anything at all.' },
      { wrong: 'I have a component for families, one for groups and one for sheets.', right: 'And the fourth level breaks it. One node component that uses itself is enough.' },
      { wrong: 'I use `e.target.checked` to decide.', right: 'Behind a dash this value can be either one. Decide with your own data.' },
      { wrong: 'I add the ids to the old set and call the setter.', right: 'It is the same object, so React does not draw. Make a new set.' },
      { wrong: 'The families are sent with the form, too.', right: 'Then the server gets a family and its sheets. Give a `name` only to the leaves.' }
    ],
    say: [
      'I store only the ids of the leaves in a Set. A parent has no state of its own. I count from the bottom to the top in one walk, how many leaves a node has and how many are chosen. None is empty, all is a tick, and everything between is a dash.',
      'A click has one rule for every node: if all under it is chosen, take it out, otherwise put it all in. A click on the dash therefore chooses all.',
      'The drawing is recursive, a list in a list. `indeterminate` is only a property, so I set it in a ref callback after each render. If I refuse a click, I must draw again, because the browser has already removed the dash.',
      'An empty group is disabled and never counts as full. Only leaves have a name, so the form sends sheets and not families. And I ask at the beginning whether a tick on a group should include things that are added later.'
    ],
    follow: [
      ['How do you add opening and closing?', 'A button in front of the label with `aria-expanded`, and a second Set with the open ids. It must not be in the label, or a click on it also ticks the box. The counting stays as it is, so a closed drawer still shows its dash and "2 of 4". I would open the first level at the beginning and remember the rest for the visit.'],
      ['There is a search field above the tree. What does a click on a family do then?', 'It must do what the person sees. If only two of four sheets are visible, I choose these two, and the family shows a dash after that. I would write "Choose 2 found sheets" on a separate button, because a normal box could be understood in both ways.'],
      ['How would you do it without React?', 'The same three functions, one listener for `change` on the outer list, and a function that writes `checked` and `indeterminate` to all boxes. The first demo of this guide works like that. For a page from the server I would let the server count, and set the dashes with a few lines after loading.'],
      ['The whole tree is drawn again with each click. Is that a problem?', 'With some hundred nodes, no. If the profiler shows a problem, I give each node its mark and its numbers as simple props and wrap it in `memo`. Then only the clicked branch and its parents change. The function for the click must then stay the same, too.'],
      ['Some sheets are too fragile to be scanned. What changes?', 'They are disabled and are not part of the total. So the family can still become full, and its number says "3 of 3, 1 cannot be scanned". If they counted, a click on the family would never lead to a tick, and people would click again and again.']
    ],
    quiz: [
      ['Three of four sheets are chosen, and Ines clicks on the family. How many are chosen now?', 'Four. The family was not full, so everything is put in.'],
      ['What mark does a drawer with an empty list of children get?', 'None. It has 0 of 0, and `markOf` checks for 0 first. The box is also disabled.'],
      ['One sheet on the third level is ticked. How many boxes change their look?', 'Three: the sheet itself and the two parents above it, if nothing else was chosen in them.'],
      ['Where do you see `indeterminate` in the HTML of the page?', 'Nowhere. It is only a property of the element. In CSS you can find it with `:indeterminate`.'],
      ['A click on the dash is refused, and the state stays the same. What does the box show?', 'No dash. The browser removed it before the handler ran, and React had no reason to draw.'],
      ['The daisy family and all its four sheets have the same `name` in the form, and all are ticked. What does the server get?', 'Five values: the family and four sheets. That is why only sheets get a name.'],
      ['Next week a fifth sheet comes into a family that was full. What does the parent show, if the ids of the sheets were stored?', 'A dash, with 4 of 5.']
    ],
    takeaways: [
      'Store the ids of the leaves, and nothing about parents.',
      'Count from the bottom to the top, once for the whole tree.',
      'None is empty, all is a tick, the rest is a dash. 0 of 0 is empty.',
      'One rule for each click: full becomes empty, everything else becomes full.',
      'One component that uses itself draws any depth.',
      '`indeterminate` is a property: set it in a ref callback after each render.',
      'A refused click still needs a render, or the dash is lost.',
      'Ask whether a tick on a group includes what comes tomorrow.'
    ],
    related: ['array-flat-polyfill', 'controlled-vs-uncontrolled', 'deep-clone-full', 'html-forms', 'accessibility-basics'],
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
      good: [
        'Set of leaf ids is the only state; one bottom-up walk gives `{ total, picked }` for each node; none, all, mixed; 0 of 0 is never "all".',
        'One toggle rule for leaves and parents; recursive `ul`; `indeterminate` through a ref callback after each render (the browser clears it on every click); only leaves have a `name`.'
      ],
      code: { lang: 'js', tags: ['react', 'recursion', 'trees'], src: "const sheetsIn = node =>\n  node.children ? node.children.flatMap(sheetsIn) : [node.id];\n\nfunction toggle(node, chosen) {\n  const sheets = sheetsIn(node);\n  const full = sheets.every(id => chosen.has(id));\n  const next = new Set(chosen);\n  for (const id of sheets) full ? next.delete(id) : next.add(id);\n  return next;\n}\n\n// JSX: a property, not an attribute\n<input type=\"checkbox\" checked={mark === 'full'}\n  ref={box => { if (box) box.indeterminate = mark === 'mixed'; }}\n  onChange={() => onToggle(node)} />" }
    }
  });
})();
