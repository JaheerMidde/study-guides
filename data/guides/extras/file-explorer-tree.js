(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: rows [level, name, colour], then the key and what happened.
  const fr = (rows, key, note, k = 'd-dim') => `${rows.map(([l, n, c = 'f-grey'], i) => `<rect class="${c}" x="${14 + (l - 1) * 26}" y="${12 + i * 28}" width="${330 - (l - 1) * 26}" height="24" rx="5"/>${T(26 + (l - 1) * 26, 29 + i * 28, n, R)}`).join('')}${T(530, 40, 'pressed', S + ' d-mid')}${B(440, 50, 180, 42, 'f-yellow', [key, 'd-mono d-bold'])}${T(530, 134, note, k + ' d-small d-mid')}`;
  const on = 'f-blue';

  registerGuide('file-explorer-tree', {
    schema: 2,
    id: 'file-explorer-tree', track: 'extras', order: 11, level: 'Hard',
    title: 'File explorer: an expandable folder tree with rename and keyboard support',
    concepts: ['react', 'data-structures', 'accessibility', 'ui'],
    verified: '2026-12-25',
    goal: 'Thistledown Radio records the radio play "Storm at Sea". In the list of files, episode 10 stands before episode 2. Isolde wants to rename a file, presses Escape because she has changed her mind, and the wrong name is saved all the same. By the end of this guide you will be able to build a file explorer that sorts as people count, that can be used without a mouse, that keeps hold of the focus when things are renamed or removed, and that never loses a folder.',
    question: ['Build a file explorer like the one at the side of an editor: folders open and close, files are renamed in place, entries are removed. Everything also works with the keyboard.'],
    ask: [
      'How do you store the tree so that renaming, moving and removing are **easy** and nothing gets out of step?',
      'What exactly do the **four arrow keys** do in a tree?',
      'What can go wrong while **renaming** in place?',
      'Where does the **focus** go when the entry it was on is removed or hidden?'
    ],
    plain: 'Folders contain files and other folders. How do you show this so that one can move around in it quickly, change something, and always know where one is?',
    expects: [
      'That each entry stores only its **parent**, and the visible rows are calculated.',
      'That what is **open** is kept apart from the files.',
      'That the whole tree is **one** stop for Tab, and the arrows move inside it.',
      'That renaming checks for doubles, and Escape and blur do not get in each other\'s way.',
      'That the focus always has a **new place** after removing.'
    ],
    words: [
      ['Entry', 'A file or a folder.'],
      ['Parent', 'The folder in which something lies. At the very top: `null`.'],
      ['Row', 'An entry as it is visible, with its level and its place.'],
      ['Level', 'How deep. At the top it is 1.'],
      ['Visible rows', 'All entries whose folders are all open, from top to bottom.'],
      ['`role="tree"`', 'Says to screen readers: here one moves with the arrow keys.'],
      ['`aria-expanded`', 'Open or closed. A file does not have it at all.'],
      ['Roving tabindex', 'Only one row has `tabindex="0"`, all others have -1.'],
      ['`Intl.Collator`', 'Compares texts as people of a language expect it.'],
      ['Numeric sorting', '2 comes before 10, also inside of names.'],
      ['Type-ahead', 'Type letters and jump to the row that begins like that.'],
      ['Blur', 'The event when the focus leaves a field.'],
      ['Ending', 'The part after the last dot: `.wav`.'],
      ['Cycle', 'A folder that lies in itself. Nobody can reach it any more.']
    ],
    prereqs: [['nested-checkbox-tree', 'a first tree in React'], ['keyboard-navigation-focus', 'roving tabindex'], ['nested-comments', 'flat storage for something nested']],
    analogy: {
      title: 'the labels in the sound archive',
      paras: [
        'In the archive of Thistledown Radio, each tape has a label: "belongs in box Sea". The boxes themselves have no list of contents. That sounds careless, and it is clever. If a list were stuck to the box **and** a label to the tape, sooner or later the two would say different things. Then a tape lies in two boxes, or in none.',
        'If Lorcan wants to see what belongs in the box, he looks through the labels. If a tape moves to another box, he changes one label. And if somebody asks for a complete list of all open boxes, he writes one, uses it, and throws it away. It is quickly written again.'
      ]
    },
    figures: [
      {
        id: 'rows', viewBox: '0 0 720 236', title: 'From entries to rows',
        desc: 'On the left, five entries, each with its parent: Episodes none, Sounds none, e10 in Episodes, e2 in Episodes, Sea in Sounds. In the middle, the set of open folders: Episodes. On the right, the visible rows: Episodes level 1, episode 2 level 2, episode 10 level 2, Sounds level 1. Sea is not visible, because Sounds is closed.',
        caption: 'Two things are stored: the entries, and which folders are open. The rows are **calculated**.',
        svg: `${T(110, 24, 'entries', 'd-bold d-small d-mid')}${[['Episodes', 'none'], ['Sounds', 'none'], ['episode 10', 'Episodes'], ['episode 2', 'Episodes'], ['Sea', 'Sounds']].map(([n, p], i) => `${B(14, 36 + i * 38, 100, 32, 'f-grey', [n, R])}${B(118, 36 + i * 38, 92, 32, 'f-blue', [p, R])}`).join('')}${T(300, 60, 'open', 'd-bold d-small d-mid')}${B(246, 72, 108, 36, 'f-yellow', ['Episodes', R])}${T(300, 142, 'rowsOf(...)', M + ' d-mid')}${A('M246 160 H410')}${T(570, 24, 'visible rows', 'd-bold d-small d-mid')}${[['Episodes', 0, 'level 1, 1 of 2'], ['episode 2', 1, 'level 2, 1 of 2'], ['episode 10', 1, 'level 2, 2 of 2'], ['Sounds', 0, 'level 1, 2 of 2']].map(([n, l, t], i) => `${B(420 + l * 24, 40 + i * 42, 140 - l * 24, 34, 'f-green', [n, R])}${T(640, 62 + i * 42, t, S + ' d-mid')}`).join('')}`
      },
      {
        id: 'both', viewBox: '0 0 720 186', title: 'One truth or two',
        desc: 'With a parent and a list of children, moving a file means three changes: the parent in the file, out of the old list, into the new list. If one is forgotten, the file is in two folders or in none. With the parent alone it is one change.',
        caption: 'What is stored twice will at some point **contradict** itself. Store it once.',
        svg: `${T(180, 24, 'parent and childrenIds', 'd-bold d-small d-mid')}${['1. change the parent', '2. take it out of the old list', '3. put it into the new list'].map((t, i) => B(40, 38 + i * 40, 280, 34, i === 1 ? 'f-red' : 'f-grey', [t, R])).join('')}${T(180, 176, 'forgotten: the file is there twice', 'd-bad d-small d-mid')}${T(540, 24, 'only the parent', 'd-bold d-small d-mid')}${B(400, 78, 280, 34, 'f-green', ['1. change the parent', R])}${T(540, 176, 'there is nothing to forget', 'd-good d-small d-mid')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 200', title: 'Right and left in a tree',
        desc: 'Right on a closed folder opens it. Right on an open folder goes to its first entry. Right on a file does nothing. Left on an open folder closes it. Left on a closed folder or a file goes to its parent.',
        caption: 'Right means "**further in**", left means "**further out**". First the folder changes, only then the focus.',
        svg: `${['', 'closed folder', 'open folder', 'file'].map((t, i) => T([0, 200, 400, 600][i], 24, t, 'd-bold d-small d-mid')).join('')}${T(14, 72, 'Right', 'd-bold d-small')}${T(14, 142, 'Left', 'd-bold d-small')}${[['opens it', 'f-green'], ['to the first entry', 'f-blue'], ['nothing', 'f-none']].map(([t, k], i) => B(110 + i * 200, 42, 180, 50, k, [t, R])).join('')}${[['to the parent', 'f-blue'], ['closes it', 'f-orange'], ['to the parent', 'f-blue']].map(([t, k], i) => B(110 + i * 200, 112, 180, 50, k, [t, R])).join('')}${T(400, 188, 'blue: the focus moves', S + ' d-mid')}`
      },
      {
        id: 'sort', viewBox: '0 0 720 172', title: 'As computers sort, and as people count',
        desc: 'With sort(): Episode 1, episode 10, episode 2. With Intl.Collator and numeric: Episode 1, episode 2, episode 10.',
        caption: '`sort()` compares sign by sign. "1" comes before "2", and so **10** comes before 2.',
        svg: `${T(14, 56, 'names.sort()', M)}${['Episode 1', 'episode 10', 'episode 2'].map((t, i) => B(196 + i * 172, 32, 160, 38, i ? 'f-red' : 'f-grey', [t, R])).join('')}${T(14, 122, 'numeric: true', M)}${['Episode 1', 'episode 2', 'episode 10'].map((t, i) => B(196 + i * 172, 98, 160, 38, i ? 'f-green' : 'f-grey', [t, R])).join('')}`
      },
      {
        id: 'gone', viewBox: '0 0 720 196', title: 'The folder "Sounds" is removed. Where does the focus go?',
        desc: 'Below Sounds stand its own contents, Sea and door.wav, and then cast.txt. The next row, Sea, is removed as well. So the next row with the same or a smaller level is chosen: cast.txt. If there is none, the row above.',
        caption: 'Not simply the **next** row: that one is gone as well. The next one that is not deeper.',
        svg: `${[['Episodes', 0, 'f-grey'], ['Sounds', 0, 'f-red'], ['Sea', 1, 'f-red'], ['door.wav', 1, 'f-red'], ['cast.txt', 0, 'f-green']].map(([n, l, k], i) => B(14 + l * 26, 14 + i * 34, 220 - l * 26, 28, k, [n, R])).join('')}${A('M236 64 C330 70 330 158 240 164', '-good')}${T(330, 118, 'level 1 again: here', 'd-good d-small')}${T(330, 84, 'Sea: gone as well', S)}${T(500, 28, 'if nothing follows: the row above', S)}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 190', title: 'Isolde looks for the foghorn',
      desc: 'Seven frames with the visible rows and the key pressed. 1: focus on Episodes. 2: S jumps to Sounds. 3: Right opens Sounds. 4: Right goes to Sea. 5: Right opens Sea. 6: Down twice to wave.wav. 7: Left goes to the parent Sea.',
      svg: `<g class="step-frame" data-caption="Step 1: with one press of Tab, Isolde is in the tree. The focus is on the first row.">${fr([[1, 'Episodes', on], [1, 'Sounds'], [1, 'cast.txt']], 'Tab', 'one stop for the whole tree')}</g>
        <g class="step-frame" data-caption="Step 2: she types an S. The focus jumps to the next row that begins with it.">${fr([[1, 'Episodes'], [1, 'Sounds', on], [1, 'cast.txt']], 's', 'faster than arrows')}</g>
        <g class="step-frame" data-caption="Step 3: Right on a closed folder opens it. The focus stays where it is. A screen reader says: Sounds, expanded.">${fr([[1, 'Episodes'], [1, 'Sounds', on], [2, 'Sea'], [2, 'door.wav'], [1, 'cast.txt']], 'Right', 'opens, and stays', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: Right once more. The folder is open already, so now the focus goes to its first entry.">${fr([[1, 'Episodes'], [1, 'Sounds'], [2, 'Sea', on], [2, 'door.wav'], [1, 'cast.txt']], 'Right', 'further in')}</g>
        <g class="step-frame" data-caption="Step 5: Sea is a folder too. Right opens it.">${fr([[1, 'Sounds'], [2, 'Sea', on], [3, 'foghorn.wav'], [3, 'wave.wav'], [2, 'door.wav']], 'Right', 'level 3 appears')}</g>
        <g class="step-frame" data-caption="Step 6: twice down. For Down, only the visible rows count, no matter on which level they are.">${fr([[1, 'Sounds'], [2, 'Sea'], [3, 'foghorn.wav'], [3, 'wave.wav', on], [2, 'door.wav']], 'Down, Down', 'simply the next row')}</g>
        <g class="step-frame" data-caption="Step 7: Left on a file. There is nothing to close, so it goes to the parent, Sea. One more Left would close Sea.">${fr([[1, 'Sounds'], [2, 'Sea', on], [3, 'foghorn.wav'], [3, 'wave.wav'], [2, 'door.wav']], 'Left', 'further out', 'd-good')}</g>`
    }],
    bigPicture: [
      'A file explorer looks like a tree, but one moves through a **list**: the rows that can be seen at the moment. "Down" does not ask who is whose parent. It takes the next row. So this guide builds the list of visible rows first. All else depends on it: the drawing, the keys, the focus.',
      { figure: 'rows' },
      'Two things are stored: the entries, each with its parent, and the set of open folders. The first belongs to everybody, the second only to the person who is looking. If Lorcan opens a folder, nothing should change for Isolde.'
    ],
    stepsIntro: ['The files of "Storm at Sea" lie in the folders Episodes and Sounds, and in Sounds there is another one, Sea. Isolde directs, Lorcan makes the sounds. The times were measured with Node 24. The nine tests ran in jsdom with React 19.3.1.'],
    steps: [
      {
        title: 'store only the parent',
        body: [
          { figure: 'both' },
          'An entry is `{ id, parent, name, folder }`. Renaming changes one entry. Moving changes one entry. Many solutions keep a list `childrenIds` in the folder as well. Then each move has three parts, and removing has to clean up in two places.',
          'Is it not slow to look for the children each time? `Map.groupBy` sorts all entries by parent in one go. For 10,000 entries, all visible rows took 0.9 ms, for 100,000 it was 4.5. Only open folders are sorted.',
          'The id is **not** the path. If "Sounds" were called `/Sounds`, renaming it would change the ids of everything inside, and with that all open folders and the focus would be lost.'
        ]
      },
      {
        title: 'sort as people count',
        body: [
          { figure: 'sort' },
          '`Intl.Collator` with `numeric: true` knows that 10 is more than 2. With `sensitivity: \'base\'`, it does not matter whether a name begins with a capital letter. Create it **once**, outside of the function. Creating it is the expensive part.',
          'Folders come first. This is a habit from Windows and from most editors. The Finder on the Mac mixes them. So ask, or make it a setting.'
        ]
      },
      {
        title: 'let a function answer the keys',
        body: [
          { figure: 'keys' },
          '`press(rows, at, key)` gives an answer such as `{ open: \'sounds\' }` or `{ focus: \'door\' }`. It draws nothing and touches no element. So all rules for the keys can be tested without a page, and they stand in one place, one below the other.',
          'One case is easily overlooked: Right on an **open but empty** folder. Whoever simply goes to the next row lands on a neighbour, although one wanted to go in. So we check whether the next row really is a child.',
          { stepper: 'walk' }
        ]
      },
      {
        title: 'one stop for Tab, and a focus that never gets lost',
        body: [
          'Only one row has `tabIndex={0}`. So one press of Tab leads into the tree and one leads out again, whether there are 5 files or 5,000.',
          'But which row? We remember on which one somebody **wanted** to be. If it is not visible, because a folder above it was closed, we go up from it until one is visible. That is calculated for each drawing, not repaired by an effect. If this were missing, no row might have the 0, and nobody would get into the tree with the keyboard any more.',
          { figure: 'gone' },
          'When something is removed, the next row that is not deeper follows. All rows in between lay in the folder and are gone as well.'
        ]
      },
      {
        title: 'rename in place',
        body: [
          'F2 turns the row into a field. The name is selected, but **without** the ending. Most people want to change "cast" and not ".txt". With `.env`, the dot stands at the beginning, so everything is selected.',
          'The check runs with each letter: empty, a slash, or a double in the same folder. Capital letters do not count here, because on Windows and on most Macs `Cast.txt` and `cast.txt` are the same file. One trap: the entry must not find **itself**. Otherwise one cannot change "episode" to "Episode", and Enter without a change reports a double.',
          'If the name is not possible, Enter does nothing, and the reason stands next to it. The field stays open, so nothing that was typed is lost.'
        ]
      },
      {
        title: 'Enter, Escape and blur: only one of them counts',
        body: [
          'Clicking elsewhere should save, that is how most editors do it. So the field reacts to `blur`. But Escape should discard. And here lies the trap from the beginning.',
          'We tried it out. If the field is only taken away, React reports no `onBlur`. But if one first puts the focus back on the row, as is right, `onBlur` comes **before** that. It saves, and only then is it discarded. So it depends on the order of two lines whether Escape works.',
          { callout: { kind: 'warn', paras: ['Do not rely on such an order. Let all three go into one function `finish`, with a ref that says "done already". The first one counts, all others are ignored.'] } }
        ]
      },
      {
        title: 'remove, and offer a way back',
        body: [
          'A folder takes along everything inside it. For each entry we go up through its parents. If the folder is among them, the entry goes too. If one only removed the folder, its contents would still be there, but nobody would ever see them again.',
          'Do not ask "Are you sure?". People answer that without reading. Instead, say what happened: "Sounds was removed, with 4 entries", and offer "Undo". This is one line here, because the old map is still there, unchanged.'
        ]
      }
    ],
    stepsAfter: [
      'And moving, for instance by dragging? The function `move` is there already. It has to prevent one thing: that a folder lands in itself or in one of its own subfolders. Then the two would only point at each other, and nobody could get there from the top. All files inside would be **invisible**, although they still exist. For this, one goes up from the target. If one meets the folder that is being moved, it is not allowed.',
      'If the time gets short, build in this order: rows and opening, arrow keys, renaming with its check, removing with the focus. Leave out moving and jumping by letters, but name them. And mention that a new file is only a renaming in disguise: an entry without a name appears, the field is open at once, and Escape takes it away again.',
      'How does one press F2 on a phone? Not at all. So the same commands need a second way: a menu at each row, or a bar that appears when a row is chosen. In the demo there are buttons for it. The good thing about `press` is that it does not care who asks. A button sends the same answer into the same function `act` as a key does, and no command exists in two versions. This is also the reason why the menu of the right mouse button is quickly added at the end: it is only a third way to the same answers.',
      'Be careful with Delete on a Mac, by the way. There, the large key above Enter is called "delete", but it sends `Backspace`. Most editors take Cmd and Backspace for removing on a Mac, because Backspace alone is pressed too easily by mistake.'
    ],
    staffIntro: 'A staff-level answer adds four points: loading when needed, very many files, changes from outside, and the question whether it has to be a tree.',
    staffPoints: [
      { title: 'Load a folder when it is opened', body: [
        'A project with 200,000 files is not loaded at once. When a folder is opened, its contents are fetched. This needs a third state besides open and closed: **loading**. The row gets `aria-busy`, and if it takes longer than about 200 ms, one sees a sign. If the person closes the folder in the meantime, the answer is stored all the same, but nothing opens.',
        'And an error belongs into the tree, as a row of its own: "Could not be loaded. Try again". An empty folder would be a lie.'
      ] },
      { title: 'Very many visible rows', body: [
        'Because the rows are a flat list, a virtual list works without any changes: only the 40 visible ones are drawn. This is the second reason for `rowsOf`. With nested `<ul>` it would be very hard.',
        { callout: { kind: 'staff', paras: ['`aria-level`, `aria-posinset` and `aria-setsize` are then indispensable. In a nested list, the browser counts by itself. In a flat one with 40 of 5,000 rows, it cannot know that this is number 812 of 3,000.'] } }
      ] },
      { title: 'Changes from outside', body: [
        'Files are changed by other programs or other people. If a new list arrives while Isolde is renaming, her field must not disappear. As long as the id is the same, this works here by itself. But if the file was removed by somebody else, say so, and do not simply close the field.',
        'A file system knows no ids, only paths. If one is renamed outside, it looks like "one gone, one new". Good programs compare size and time or the inode, and guess that it was the same one.'
      ] },
      { title: 'Does it have to be a tree?', body: [
        '`role="tree"` is a promise: arrow keys, letters, all of it. Whoever gives the role and not the keys has made it worse than without. For the navigation of a website, simple nested lists with buttons that open and close are better. Everybody knows them, and links stay links.'
      ] }
    ],
    walks: [
      { label: 'files.js: entries, rows, keys', lang: 'js',
        code: `// files.js: every entry knows its parent, and nobody knows their children. So the two can never disagree
const order = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const byFolderAndName = (a, b) => b.folder - a.folder || order.compare(a.name, b.name);

// the visible rows, from top to bottom: only open folders are walked into
export function rowsOf(nodes, open) {
  const kids = Map.groupBy(nodes.values(), node => node.parent);
  const rows = [];
  const walk = (parent, level) => {
    const list = (kids.get(parent) ?? []).sort(byFolderAndName);
    list.forEach((node, i) => {
      rows.push({ ...node, level, place: i + 1, of: list.length, open: node.folder ? open.has(node.id) : undefined });
      if (node.folder && open.has(node.id)) walk(node.id, level + 1);
    });
  };
  walk(null, 1);
  return rows;
}

// the entry itself and all folders around it
export function* pathUp(nodes, id) {
  for (let node = nodes.get(id); node; node = nodes.get(node.parent)) yield node;
}

export function problem(nodes, id, name, parent = nodes.get(id).parent) {
  if (name === '') return 'A name is needed.';
  if (/[/\\\\]/.test(name) || name === '.' || name === '..') return 'A name cannot contain / or \\\\ or be only dots.';
  const same = [...nodes.values()].find(n => n.id !== id && n.parent === parent && n.name.toLowerCase() === name.toLowerCase());
  return same ? \`There is already a \${same.folder ? 'folder' : 'file'} called \${same.name}.\` : null;
}

const change = (nodes, id, part) => new Map(nodes).set(id, { ...nodes.get(id), ...part });
export const rename = (nodes, id, name) => change(nodes, id, { name });

export function move(nodes, id, parent) {
  if (parent !== null && [...pathUp(nodes, parent)].some(n => n.id === id)) throw new Error('A folder cannot go into itself.');
  const why = problem(nodes, id, nodes.get(id).name, parent);
  if (why) throw new Error(why);
  return change(nodes, id, { parent });
}

export function remove(nodes, id) {
  const next = new Map([...nodes].filter(([other]) => ![...pathUp(nodes, other)].some(n => n.id === id)));
  return { nodes: next, count: nodes.size - next.size };
}

// what does a key do? No drawing, no focus, only an answer
export function press(rows, at, key, typed = '') {
  const row = rows[at];
  const go = i => (rows[i] ? { focus: rows[i].id } : null);
  switch (key) {
    case 'ArrowDown': return go(at + 1);
    case 'ArrowUp': return go(at - 1);
    case 'Home': return go(0);
    case 'End': return go(rows.length - 1);
    case 'ArrowRight': return !row.folder ? null : !row.open ? { open: row.id } : rows[at + 1]?.parent === row.id ? go(at + 1) : null;
    case 'ArrowLeft': return row.open ? { close: row.id } : row.parent === null ? null : { focus: row.parent };
    case 'Enter': return row.folder ? { [row.open ? 'close' : 'open']: row.id } : { show: row.id };
    case 'F2': return { rename: row.id };
    case 'Delete': return { remove: row.id };
  }
  if (typed) {                                             // letters: the next row that begins like this
    const from = typed.length === 1 ? at + 1 : at;
    const found = [...rows.slice(from), ...rows.slice(0, from)].find(r => r.name.toLowerCase().startsWith(typed.toLowerCase()));
    return found ? { focus: found.id } : null;
  }
  return null;
}`,
        notes: [
          '`Map.groupBy` is available in all current browsers since 2024. For older ones, a loop with `push` does the same.',
          '`problem` takes the folder as its last argument. So the same check works for renaming and for moving.'
        ] },
      { label: 'FileTree.jsx: rows and the field', lang: 'jsx',
        code: `import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { pathUp, press, problem, remove, rename, rowsOf } from './files';

export function FileTree({ label, nodes, onChange, onShow, onRemoved }) {
  const [open, setOpen] = useState(() => new Set());
  const [wanted, setWanted] = useState(null);                 // the row somebody was on last
  const [editing, setEditing] = useState(null);
  const tree = useRef(null);
  const focusNext = useRef(false);
  const letters = useRef({ text: '', time: 0 });

  const rows = rowsOf(nodes, open);
  // is it hidden in a closed folder, or gone? Then the nearest folder that can be seen, or the first row
  const seen = new Set(rows.map(r => r.id));
  const active = [...pathUp(nodes, wanted)].find(n => seen.has(n.id))?.id ?? rows[0]?.id;

  useLayoutEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    (tree.current.querySelector('[tabindex="0"]') ?? tree.current).focus();
  });
  const goTo = id => { setWanted(id); focusNext.current = true; };
  const turn = (id, on) => setOpen(old => { const next = new Set(old); if (on) next.add(id); else next.delete(id); return next; });

  function act(what) {
    if (!what) return;
    if (what.focus) goTo(what.focus);
    if (what.open) turn(what.open, true);
    if (what.close) { turn(what.close, false); focusNext.current = true; }
    if (what.show) onShow?.(what.show);
    if (what.rename) setEditing(what.rename);
    if (what.remove) {
      const at = rows.findIndex(r => r.id === what.remove);
      const after = rows.slice(at + 1).find(r => r.level <= rows[at].level);      // not one of its own contents
      const result = remove(nodes, what.remove);
      goTo((after ?? rows[at - 1])?.id ?? null);
      onChange(result.nodes);
      onRemoved?.({ name: rows[at].name, count: result.count, undo: () => onChange(nodes) });
    }
  }

  function onKeyDown(e) {
    if (editing || e.ctrlKey || e.metaKey || e.altKey) return;
    let typed = '';
    if (e.key.length === 1 && e.key !== ' ') {
      const fresh = e.timeStamp - letters.current.time > 700;
      typed = (fresh ? '' : letters.current.text) + e.key;
      letters.current = { text: typed, time: e.timeStamp };
    }
    const what = press(rows, rows.findIndex(r => r.id === active), e.key, typed);
    if (what || /^(Arrow|Home|End)/.test(e.key)) e.preventDefault();
    act(what);
  }

  return (
    <ul role="tree" aria-label={label} ref={tree} tabIndex={rows.length ? undefined : 0} onKeyDown={onKeyDown}>
      {rows.map(row => (
        <li key={row.id} role="treeitem" tabIndex={row.id === active && !editing ? 0 : -1} aria-label={row.name}
          aria-level={row.level} aria-posinset={row.place} aria-setsize={row.of} aria-expanded={row.open} aria-selected={row.id === active}
          style={{ paddingInlineStart: \`\${row.level * 16}px\` }}
          onClick={() => { if (row.id === editing) return; goTo(row.id); act(press(rows, rows.indexOf(row), 'Enter')); }}>
          {row.id === editing
            ? <NameField row={row} check={name => problem(nodes, row.id, name)}
                onDone={name => { setEditing(null); if (name && name !== row.name) onChange(rename(nodes, row.id, name)); }}
                onKey={() => goTo(row.id)} />
            : row.name}
        </li>
      ))}
    </ul>
  );
}

function NameField({ row, check, onDone, onKey }) {
  const [name, setName] = useState(row.name);
  const input = useRef(null);
  const done = useRef(false);
  const id = useId();
  const why = check(name.trim());

  useEffect(() => {                                              // the name without its ending is selected
    const dot = row.folder ? -1 : row.name.lastIndexOf('.');
    input.current.focus();
    input.current.setSelectionRange(0, dot > 0 ? dot : row.name.length);
  }, []);
  function finish(save) {                                        // Enter, Escape and blur: only the first one counts
    if (done.current) return;
    done.current = true;
    onDone(save ? name.trim() : null);
  }
  return (
    <>
      <input ref={input} aria-label={\`New name for \${row.name}\`} value={name} aria-invalid={why !== null} aria-describedby={id}
        onChange={e => setName(e.target.value)}
        onBlur={() => finish(why === null)}
        onKeyDown={e => {
          e.stopPropagation();
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape' || (e.key === 'Enter' && why === null)) { onKey(); finish(e.key === 'Enter'); }
        }} />
      <span id={id} role="alert">{why}</span>
    </>
  );
}`,
        notes: [
          'The entries come in from outside, `open` belongs to the component. So two people can look at the same files and have different folders open.',
          '`focusNext` is a note for after the drawing. Only then does the new row exist, and only then can it get the focus.',
          '`aria-expanded` is `undefined` for a file, so the attribute is missing. With `false`, a screen reader would say "collapsed", and one would try to open it.'
        ] },
      { label: 'FileTree.test.jsx: nine tests', lang: 'jsx',
        code: `import { useState } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { move, press, problem, remove, rowsOf } from './files';
import { FileTree } from './FileTree';

afterEach(cleanup);

const list = [
  ['episodes', null, 'Episodes', true], ['sounds', null, 'Sounds', true], ['cast', null, 'cast.txt'],
  ['e1', 'episodes', 'episode 1.wav'], ['e10', 'episodes', 'episode 10.wav'], ['e2', 'episodes', 'episode 2.wav'],
  ['sea', 'sounds', 'Sea', true], ['door', 'sounds', 'door.wav'], ['horn', 'sea', 'foghorn.wav'], ['wave', 'sea', 'wave.wav']
];
const files = () => new Map(list.map(([id, parent, name, folder = false]) => [id, { id, parent, name, folder }]));
const names = rows => rows.map(r => '  '.repeat(r.level - 1) + r.name);

function setup() {
  let latest;
  const removed = vi.fn(), show = vi.fn();
  function Page() {
    const [nodes, setNodes] = useState(files);
    latest = nodes;
    return <FileTree label="Storm at Sea" nodes={nodes} onChange={setNodes} onRemoved={removed} onShow={show} />;
  }
  render(<Page />);
  const item = name => screen.getByRole('treeitem', { name });
  return { user: userEvent.setup(), item, removed, show, nodes: () => latest, focus: () => document.activeElement.getAttribute('aria-label') };
}

test('folders first, and episode 2 before episode 10', () => {
  expect(names(rowsOf(files(), new Set(['episodes'])))).toEqual(['Episodes', '  episode 1.wav', '  episode 2.wav', '  episode 10.wav', 'Sounds', 'cast.txt']);
  const [, first] = rowsOf(files(), new Set(['episodes']));
  expect([first.level, first.place, first.of, first.open]).toEqual([2, 1, 3, undefined]);
});

test('names that are not possible', () => {
  const why = (id, name) => problem(files(), id, name);
  expect(why('e1', '')).toBe('A name is needed.');
  expect(why('e1', 'a/b')).toMatch('cannot contain');
  expect(why('e1', 'EPISODE 2.wav')).toBe('There is already a file called episode 2.wav.');
  expect(why('e1', 'Episode 1.wav')).toBe(null);                        // its own name in capitals is fine
  expect(why('e1', 'door.wav')).toBe(null);                             // the other one is in another folder
});

test('a folder does not go into itself, and takes everything along when removed', () => {
  expect(() => move(files(), 'sounds', 'sea')).toThrow('A folder cannot go into itself.');
  expect(names(rowsOf(move(files(), 'sea', null), new Set(['sea'])))).toEqual(['Episodes', 'Sea', '  foghorn.wav', '  wave.wav', 'Sounds', 'cast.txt']);
  const { nodes, count } = remove(files(), 'sounds');
  expect(count).toBe(5);
  expect([...nodes.keys()]).toEqual(['episodes', 'cast', 'e1', 'e10', 'e2']);
});

test('arrow keys: open, in, out, close', async () => {
  const { user, item, focus } = setup();
  await user.tab();
  expect(focus()).toBe('Episodes');
  await user.keyboard('{ArrowRight}'); expect([focus(), item('Episodes').getAttribute('aria-expanded')]).toEqual(['Episodes', 'true']);
  await user.keyboard('{ArrowRight}'); expect(focus()).toBe('episode 1.wav');
  await user.keyboard('{ArrowRight}'); expect(focus()).toBe('episode 1.wav');
  await user.keyboard('{ArrowLeft}'); expect(focus()).toBe('Episodes');
  await user.keyboard('{ArrowLeft}'); expect(item('Episodes').getAttribute('aria-expanded')).toBe('false');
  await user.keyboard('{End}'); expect(focus()).toBe('cast.txt');
  await user.keyboard('s'); expect(focus()).toBe('Sounds');               // a letter: from the beginning again
  await new Promise(r => setTimeout(r, 750));
  await user.keyboard('ca'); expect(focus()).toBe('cast.txt');            // a pause: a new word, and two letters of it
});

test('an open folder without contents: the arrow does not jump to a neighbour', () => {
  const rows = [{ id: 'a', parent: null, folder: true, open: true }, { id: 'b', parent: null, folder: true }];
  expect(press(rows, 0, 'ArrowRight')).toBe(null);
});

test('rename: only the name without the ending is selected, and the row keeps the focus', async () => {
  const { user, item, nodes, focus } = setup();
  await user.click(item('cast.txt'));
  await user.keyboard('{F2}');
  const field = screen.getByRole('textbox', { name: 'New name for cast.txt' });
  expect([field.selectionStart, field.selectionEnd]).toEqual([0, 4]);
  await user.clear(field); await user.type(field, 'Sounds');
  expect(screen.getByRole('alert').textContent).toBe('There is already a folder called Sounds.');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('textbox')).toBe(field);                       // not accepted, still open
  await user.clear(field); await user.type(field, 'voices.txt'); await user.keyboard('{Enter}');
  expect(nodes().get('cast').name).toBe('voices.txt');
  expect(focus()).toBe('voices.txt');
});

test('Escape does not save, also not through the back door of blur', async () => {
  const { user, item, nodes, focus } = setup();
  await user.click(item('cast.txt'));
  await user.keyboard('{F2}');
  const field = screen.getByRole('textbox');
  await user.clear(field); await user.type(field, 'wrong.txt');
  await user.keyboard('{Escape}');
  expect(nodes().get('cast').name).toBe('cast.txt');
  expect(focus()).toBe('cast.txt');
  await user.keyboard('{F2}');
  await user.clear(screen.getByRole('textbox')); await user.type(screen.getByRole('textbox'), 'right.txt');
  await user.click(item('Episodes'));                                    // clicked elsewhere: it counts
  expect(nodes().get('cast').name).toBe('right.txt');
});

test('remove: the focus goes on, and it can be undone', async () => {
  const { user, item, removed, focus, nodes } = setup();
  await user.click(item('Sounds'));                                      // opens it
  await user.keyboard('{Delete}');
  expect(focus()).toBe('cast.txt');                                      // not the door inside it
  const { count, undo } = removed.mock.calls[0][0];
  expect(count).toBe(5);
  act(() => undo());
  expect(nodes().size).toBe(10);
});

test('closed from outside: Tab still finds a way into the tree', async () => {
  const { user, item, focus } = setup();
  await user.click(item('Sounds')); await user.click(item('Sea')); await user.click(item('foghorn.wav'));
  await user.click(item('Sounds'));
  expect(screen.getAllByRole('treeitem').filter(i => i.tabIndex === 0)).toHaveLength(1);
  expect(focus()).toBe('Sounds');
});`,
        notes: [
          'Eleven parts were broken on purpose, among them the check for oneself, the empty folder and the focus after removing. Ten were noticed.',
          'The eleventh, the ref in `finish`, was not noticed: in this order of the lines, React reports no `onBlur`. It stays in all the same, for the day when somebody swaps two lines. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'Escape and blur, tried out', lang: 'jsx',
        code: `// the field is only taken away
onKeyDown={() => setEditing(null)}
//   onBlur calls: 0     focus on: BODY

// first the focus goes back to the row, as it should, then the field is taken away
onKeyDown={() => { row.focus(); setEditing(null); }}
//   onBlur calls: 1     focus on: the row
//   and onBlur saves the name that Escape was meant to discard`,
        notes: [
          'Both variants look right. The first loses the focus, the second saves by mistake. Only the note "done already" makes the second one safe.'
        ] }
    ],
    demos: [
      {
        title: 'Storm at Sea',
        intro: 'Click into the tree and use the arrows, letters, F2, Delete. The buttons do the same for fingers.',
        markup: `<div class="demo-controls"><button type="button" class="fx-do" data-k="F2">Rename</button><button type="button" class="fx-do" data-k="Delete">Remove</button><button type="button" class="fx-undo" disabled>Undo</button></div>
          <div class="demo-stage"><ul class="fx-tree" role="tree" aria-label="Storm at Sea"></ul></div><p class="demo-readout fx-read" aria-live="polite"></p>`,
        css: '.fx-tree{list-style:none;margin:0;padding:6px 0;min-height:150px}.fx-tree li{padding:5px 8px;border-radius:7px;cursor:default}.fx-tree li:focus{outline:3px solid #7cc4ff;outline-offset:-2px}.fx-tree li[aria-selected="true"]{background:rgba(124,196,255,.16)}.fx-tree li[aria-expanded]::before{content:"▸ "}.fx-tree li[aria-expanded="true"]::before{content:"▾ "}.fx-tree input{font:inherit;width:14em;max-width:70%}.fx-why{color:#ff9d9d;margin-left:8px}:root[data-theme="light"] .fx-tree li:focus{outline-color:#1d4ed8}:root[data-theme="light"] .fx-why{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s), tree = $('.fx-tree'), sort = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }), say = t => G.put($('.fx-read'), t);
          let nodes = new Map([['ep', null, 'Episodes', 1], ['so', null, 'Sounds', 1], ['ca', null, 'cast.txt', 0], ['e1', 'ep', 'episode 1.wav', 0], ['e10', 'ep', 'episode 10.wav', 0], ['e2', 'ep', 'episode 2.wav', 0], ['se', 'so', 'Sea', 1], ['do', 'so', 'door.wav', 0], ['ho', 'se', 'foghorn.wav', 0], ['wa', 'se', 'wave.wav', 0]].map(([id, parent, name, folder]) => [id, { id, parent, name, folder: !!folder }]));
          let open = new Set(['ep']), wanted = 'ep', editing = null, old = null, typed = '', when = 0;
          const up = id => { const r = []; for (let n = nodes.get(id); n; n = nodes.get(n.parent)) r.push(n.id); return r; };
          function rowsOf() { const out = [], walk = (p, level) => { const l = [...nodes.values()].filter(n => n.parent === p).sort((a, b) => b.folder - a.folder || sort.compare(a.name, b.name)); l.forEach((n, i) => { out.push({ ...n, level, place: i + 1, of: l.length, open: n.folder && open.has(n.id) }); if (n.folder && open.has(n.id)) walk(n.id, level + 1); }); }; walk(null, 1); return out; }
          const activeOf = rows => { const seen = new Set(rows.map(r => r.id)); return up(wanted).find(i => seen.has(i)) || (rows[0] && rows[0].id); };
          const why = (id, name) => { const me = nodes.get(id); if (!name) return 'A name is needed.'; if (/[/\\]/.test(name)) return 'No / or \\ in a name.'; const s = [...nodes.values()].find(n => n.id !== id && n.parent === me.parent && n.name.toLowerCase() === name.toLowerCase()); return s ? `There is already ${s.name}.` : ''; };
          function draw(focus) {
            const rows = rowsOf(), active = activeOf(rows); G.put(tree, rows.map(r => {
              const li = G.el('li', { role: 'treeitem', tabindex: r.id === active && !editing ? '0' : '-1', 'aria-label': r.name, 'aria-level': String(r.level), 'aria-posinset': String(r.place), 'aria-setsize': String(r.of), 'aria-selected': String(r.id === active) }); if (r.folder) li.setAttribute('aria-expanded', String(r.open)); li.style.paddingLeft = r.level * 18 - 8 + 'px';
              if (r.id === editing) li.append(field(r)); else li.append(r.name); li.addEventListener('click', () => { if (editing) return; wanted = r.id; act(press(rows, rows.indexOf(r), 'Enter')); draw(true); }); return li;
            }));
            if (editing) { const i = tree.querySelector('input'), dot = i.value.lastIndexOf('.'); i.focus(); i.setSelectionRange(0, dot > 0 ? dot : i.value.length); } else if (focus && tree.querySelector('[tabindex="0"]')) tree.querySelector('[tabindex="0"]').focus();
          }
          function field(r) { let done = false; const input = G.el('input', { type: 'text', 'aria-label': 'New name for ' + r.name }), note = G.el('span', { class: 'fx-why' }), box = G.el('span', {}, input, note); input.value = r.name; const finish = (save, back) => { if (done) return; done = true; const name = input.value.trim(); editing = null; if (save && name !== r.name) { old = nodes; $('.fx-undo').disabled = false; nodes = new Map(nodes).set(r.id, { ...nodes.get(r.id), name }); say(`${r.name} is now called ${name}.`); } else say('The name stays as it was.'); setTimeout(() => draw(back)); }; input.addEventListener('input', () => G.put(note, why(r.id, input.value.trim()))); input.addEventListener('blur', () => finish(!why(r.id, input.value.trim()), false)); input.addEventListener('keydown', e => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Escape') finish(false, true); if (e.key === 'Enter') { const w = why(r.id, input.value.trim()); if (w) say(w); else finish(true, true); } }); return box; }
          function press(rows, at, key) { const r = rows[at], go = i => rows[i] ? { focus: rows[i].id } : null; switch (key) { case 'ArrowDown': return go(at + 1); case 'ArrowUp': return go(at - 1); case 'Home': return go(0); case 'End': return go(rows.length - 1); case 'ArrowRight': return !r.folder ? null : !r.open ? { open: r.id } : rows[at + 1] && rows[at + 1].parent === r.id ? go(at + 1) : null; case 'ArrowLeft': return r.open ? { close: r.id } : r.parent ? { focus: r.parent } : null; case 'Enter': return r.folder ? { [r.open ? 'close' : 'open']: r.id } : { show: r.id }; case 'F2': return { rename: r.id }; case 'Delete': return { remove: r.id }; } if (key.length === 1 && key !== ' ') { const now = Date.now(); typed = (now - when > 700 ? '' : typed) + key.toLowerCase(); when = now; const f = typed.length === 1 ? at + 1 : at, x = [...rows.slice(f), ...rows.slice(0, f)].find(n => n.name.toLowerCase().startsWith(typed)); return x ? { focus: x.id } : null; } return null; }
          function act(w) {
            if (!w) return; const name = i => nodes.get(i).name; if (w.focus) { wanted = w.focus; say(name(w.focus)); } if (w.open) { open.add(w.open); say(name(w.open) + ' is open.'); } if (w.close) { open.delete(w.close); say(name(w.close) + ' is closed.'); } if (w.show) say(`Now ${name(w.show)} would be opened.`); if (w.rename) editing = w.rename;
            if (w.remove) { const rows = rowsOf(), at = rows.findIndex(r => r.id === w.remove), next = rows.slice(at + 1).find(r => r.level <= rows[at].level) || rows[at - 1], n = nodes.size, was = name(w.remove); old = nodes; $('.fx-undo').disabled = false; nodes = new Map([...nodes].filter(([i]) => !up(i).includes(w.remove))); wanted = next ? next.id : null; say(`${was} was removed${n - nodes.size > 1 ? `, with ${n - nodes.size - 1} entries inside` : ''}.`); }
          }
          const key = k => { const rows = rowsOf(), at = rows.findIndex(r => r.id === activeOf(rows)); if (at < 0) return false; const w = press(rows, at, k); act(w); if (w) draw(true); return !!w; };
          tree.addEventListener('keydown', e => { if (editing || e.ctrlKey || e.metaKey || e.altKey) return; if (key(e.key) || /^Arrow/.test(e.key)) e.preventDefault(); }); root.querySelectorAll('.fx-do').forEach(b => b.addEventListener('click', () => key(b.dataset.k)));
          $('.fx-undo').addEventListener('click', () => { nodes = old; old = null; $('.fx-undo').disabled = true; draw(true); say('Everything is as before.'); }); draw(); say('Ten entries, three folders.');
        },
        read: 'Rename episode 2 to "Episode 10.wav": there is already one. Then to "episode 3.wav". Remove Sounds and undo it. Look where the focus goes each time.'
      },
      {
        title: 'Names in order',
        intro: 'Write names, one per line, and compare the two orders.',
        markup: `<div class="demo-controls"><label>Names<textarea class="so-in" rows="5" spellcheck="false">episode 10
episode 2
Episode 1
Übung
zebra</textarea></label></div>
          <div class="demo-stage so-two"><div><p>names.sort()</p><ol class="so-a"></ol></div><div><p>Intl.Collator, numeric</p><ol class="so-b"></ol></div></div><p class="demo-readout so-read" aria-live="polite"></p>`,
        css: '.so-in{display:block;width:100%;box-sizing:border-box;font:inherit}.so-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.so-two ol{margin:4px 0;padding-left:22px}.so-two p{margin:0;font-family:ui-monospace,monospace;font-size:13px}',
        js(root, G) {
          const $ = s => root.querySelector(s), c = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
          const show = () => { const n = $('.so-in').value.split('\n').map(s => s.trim()).filter(Boolean), a = [...n].sort(), b = [...n].sort(c.compare); G.put($('.so-a'), a.map(t => G.el('li', {}, t))); G.put($('.so-b'), b.map(t => G.el('li', {}, t))); const d = a.filter((t, i) => t !== b[i]).length; G.put($('.so-read'), d ? `${d} of ${n.length} names stand in another place.` : 'Both orders are the same.'); };
          $('.so-in').addEventListener('input', show); show();
        },
        read: 'With `sort()`, "Übung" comes after "zebra", because its first letter has a high number in Unicode. Hardly anybody would look for it there.'
      }
    ],
    mistakes: [
      { wrong: 'Parent and `childrenIds` are both stored.', right: 'At some point they contradict each other. The parent is enough.' },
      { wrong: 'The path is the id.', right: 'If a folder is renamed, all ids below it change. Give each entry an id of its own.' },
      { wrong: '`names.sort()`.', right: 'Episode 10 comes before episode 2. Use `Intl.Collator` with `numeric`.' },
      { wrong: 'Right opens the folder and goes in at once.', right: 'First open, then in. Otherwise one cannot only open it.' },
      { wrong: 'When checking a name, the entry finds itself.', right: 'Leave out one\'s own id. Otherwise Enter without a change is an error.' },
      { wrong: 'Escape and blur each do their own thing.', right: 'One function with "done already". The first one counts.' },
      { wrong: 'After removing, the focus is on `<body>`.', right: 'To the next row that is not deeper, or else to the one above.' }
    ],
    say: [
      'I store each entry flat, with an id, a name and its parent. I do not store a list of children, because two lists get out of step sooner or later. Which folders are open is a separate set, since that belongs to the person and not to the files.',
      'From these two I calculate the visible rows, as a flat list with level and place. Folders first, names with `Intl.Collator`, so that episode 2 comes before episode 10. With 10,000 entries, this took less than one millisecond.',
      'The keys are a pure function: rows, place and key go in, an answer comes out. Right opens, and if it is open already, goes in. Left closes, or goes to the parent. The whole tree is one stop for Tab. If the active row disappears, I go up to the nearest visible folder.',
      'When renaming, I check for empty names, slashes and doubles without regard to capitals, but not against the entry itself. Enter, Escape and blur go into one function, and the first one counts. After removing, the focus goes to the next row that is not deeper, and I offer an undo instead of a question.'
    ],
    follow: [
      ['How do you select several files at once?', 'With `aria-multiselectable` on the tree. A click selects one, Ctrl and click adds one, Shift and click selects everything up to there in the visible rows. With the keyboard: Shift and arrows, or Ctrl and Space. I keep the selection as a set of ids, apart from the focus. When removing, the entries that lie in another selected folder are left out, otherwise they are counted twice.'],
      ['What does a new file look like in this model?', 'An entry with a new id and an empty name, whose field is open at once. The folder is opened first, or one would not see it. If it is given up with Escape, the entry disappears. In the list it stands at the place where an empty name would be sorted, and it moves to its right place when the name is there. The focus goes along.'],
      ['How do you keep the open folders after a reload?', 'The set of ids goes into `localStorage`, with a name for each project. When loading, ids that no longer exist are simply ignored, because `rowsOf` never asks for them. From time to time I would clean them out. If the ids come from a file system that has only paths, I store paths.'],
      ['How do you search in such a tree?', 'I look for hits among all entries, not only the visible ones, and then show the hits and all folders above them. I do not change `open` for this. Otherwise everything stays open after the search is cleared, and the order that the person had made is gone. During the search, another set is used, calculated from the hits.'],
      ['Why not take nested `<ul>` elements?', 'It is possible, and the browser then counts levels and places by itself. But for thousands of files one needs a virtual list, and that works only with flat rows. The keys also need the flat list anyway. So I would have both. For a small tree with fifty entries, nested lists are just as good.']
    ],
    quiz: [
      ['What does each entry store about its place?', 'Only its parent.'],
      ['What does Right do on a folder that is open?', 'It goes to the first entry, if there is one.'],
      ['What does Left do on a file?', 'It goes to the folder in which the file lies.'],
      ['Isolde presses F2 and Enter without changing anything. "There is already a file called cast.txt." What is wrong?', 'The check finds the entry itself. Its own id has to be left out.'],
      ['Why does Escape save the name in some solutions?', 'The focus is put back first, so `blur` comes, and that one saves.'],
      ['Sounds is removed, with Sea and door.wav inside. Where does the focus go?', 'To `cast.txt`, the next row that is not deeper.'],
      ['Why is the path a bad id?', 'If a folder is renamed, the ids of everything in it change.']
    ],
    takeaways: [
      'One truth: each entry knows its parent.',
      'The visible rows are a list, calculated anew each time.',
      'Open folders belong to the person, not to the files.',
      'Sort with `Intl.Collator` and `numeric`.',
      'Right goes in, left goes out, one step at a time.',
      'One stop for Tab, and always a row that has it.',
      'Enter, Escape and blur end in one function.',
      'Offer an undo instead of a question.'
    ],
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
      good: [
        'Each entry stores only `parent`; open folders are a separate set; the visible rows are a flat list calculated from both (0.9 ms for 10,000 entries). Sort with `Intl.Collator` `numeric: true`. Never use the path as id.',
        'Right: open, then first child. Left: close, then parent. One `tabindex="0"` row, falling back to the nearest visible parent. Rename: exclude the entry itself from the duplicate check, and let Enter, Escape and blur end in one function that runs once.'
      ],
      code: { lang: 'js', tags: ['tree', 'keyboard', 'accessibility', 'data structures'], src: "function rowsOf(nodes, open) {\n  const kids = Map.groupBy(nodes.values(), n => n.parent), rows = [];\n  const walk = (parent, level) => {\n    const list = (kids.get(parent) ?? []).sort((a, b) => b.folder - a.folder || order.compare(a.name, b.name));\n    list.forEach((node, i) => {\n      rows.push({ ...node, level, place: i + 1, of: list.length, open: node.folder ? open.has(node.id) : undefined });\n      if (node.folder && open.has(node.id)) walk(node.id, level + 1);\n    });\n  };\n  walk(null, 1);\n  return rows;      // Down is simply rows[at + 1]\n}" }
    }
  });
})();
