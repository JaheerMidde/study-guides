(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-collaborative-editor', {
    schema: 3,
    id: 'design-collaborative-editor',
    track: 'method',
    order: 8,
    level: 'Hard',
    title: 'Design a real-time collaborative editor: OT vs CRDT, presence and undo',
    concepts: ['system-design', 'realtime', 'algorithms', 'offline'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how several people type in the same text at the same time, why this is difficult, and which two families of solutions there are.',
    ask: ['Text, or rather a form or a drawing?', 'How many people at the same time?', 'Must it work without network?', 'Does one see the cursors of the others?'],
    plain: 'Two people write in the same document. Both see each other\'s letters appear. It looks simple: "send each change to the others". You try it, and after a minute the two have **different** texts, although every change has arrived. Nobody gets an error. What happened?',
    start: {
      know: 'You know WebSocket, and have seen how a change to a text can be described: place, what went, what came.',
      need: 'The culprit is the **place as a number**. "Delete letter 3" means something else as soon as somebody has inserted something in front. Either one **corrects** the numbers (OT), or one gives each letter a **name** of its own that never changes (CRDT).'
    },
    words: [
      ['Position', 'A place as a number: "at 3".'], ['Concurrent', 'Neither knew of the other\'s change.'], ['Converge', 'In the end all have the same text.'], ['OT', 'Operational transformation: correct the numbers.'], ['CRDT', 'A data type whose copies always end up the same.'], ['Letter id', 'A name for a single letter, for ever.'], ['Tombstone', 'A deleted letter that remains invisibly.'], ['Presence', 'Who is there, and where is their cursor?'], ['Snapshot', 'The whole state in one file.'], ['Yjs', 'A widespread CRDT library.']
    ],
    big: [
      { figure: 'drift' },
      { ordered: ['See the problem.', 'Solution 1: correct the numbers.', 'Solution 2: names for letters.', 'Choose.', 'The cursors of the others.', 'Undo, storing, rights.'] }
    ],
    lesson: [
      {
        title: 'See the problem',
        body: [
          { word: ['Position', 'In both windows stands `rown`. Asha inserts a `c` in front: "at 0, c". At the same moment Ravi deletes the last letter: "delete 3".'] },
          { word: ['Concurrent', 'Both see their own change at once. Then the change of the other arrives:'] },
          { play: { id: 'drift', title: 'Try it: different texts', js: "const insert = (t, at, c) => t.slice(0, at) + c + t.slice(at);\nconst erase = (t, at) => t.slice(0, at) + t.slice(at + 1);\n\nlet asha = insert('rown', 0, 'c');      // crown\nlet ravi = erase('rown', 3);            // row\nconsole.log('own change:', asha, '|', ravi);\n\nasha = erase(asha, 3);                  // \"delete 3\" arrives\nravi = insert(ravi, 0, 'c');            // \"at 0, c\" arrives\nconsole.log('both:      ', asha, '|', ravi);", task: 'Which letter did Asha\'s window delete, and which one did Ravi mean?' } },
          { word: ['Converge', 'The least one must demand: if all changes have arrived everywhere, all have the same text. That does not yet say that it is the **desired** text. But without it nothing goes.'] },
          { think: { q: 'Why not simply lock the document while somebody types?', a: 'Then the others wait. And if the network of this person breaks, the lock hangs. For forms with one field each, a lock can be all right.' } }
        ]
      },
      {
        title: 'Solution 1: correct the numbers',
        body: [
          { word: ['OT', 'Operational transformation. Before a foreign change is carried out, one asks: what has happened here in the meantime, and by how much does this move the place?'] },
          { play: { id: 'ot', title: 'Try it: move the number', js: "const insert = (t, at, c) => t.slice(0, at) + c + t.slice(at);\nconst erase = (t, at) => t.slice(0, at) + t.slice(at + 1);\n\n// change a, if b has already been carried out here\nfunction adjust(a, b) {\n  if (b.kind === 'insert' && b.at <= a.at) return { ...a, at: a.at + 1 };\n  if (b.kind === 'erase' && b.at < a.at) return { ...a, at: a.at - 1 };\n  return a;\n}\nconst A = { kind: 'insert', at: 0, c: 'c' }, B = { kind: 'erase', at: 3 };\nconst b2 = adjust(B, A), a2 = adjust(A, B);\nconsole.log('for Asha: erase', b2.at, '->', erase(insert('rown', 0, 'c'), b2.at));\nconsole.log('for Ravi: insert', a2.at, '->', insert(erase('rown', 3), a2.at, 'c'));", task: 'Both insert at the same place 0. What goes wrong with this simple function?' } },
          'With two people it is manageable. With three and many changes on the way it becomes very difficult. Therefore OT needs a **server** that fixes one order for all. Google Docs works this way.',
          { think: { q: 'Both insert at the same place. How do you decide?', a: 'By some fixed rule that is the same for all, for example the smaller name of the person goes first. Which one does not matter. It only has to be the same everywhere.' } }
        ]
      },
      {
        title: 'Solution 2: names for letters',
        body: [
          { word: ['Letter id', 'Each letter gets a name when it is typed: the person and a counter, for example `asha:7`. It keeps it for ever, no matter where it moves.'] },
          { word: ['CRDT', 'Changes then speak of names: "`c` goes behind the beginning", "delete `r:4`". No number, so nothing can be shifted.'] },
          { stepper: 'ids' },
          { word: ['Tombstone', 'Deleted letters stay, only invisible. Perhaps somebody without network has just inserted something behind this letter. Then the place still has to be known.'] },
          'Only one case remains: two people insert at the **same** place. There the greater id goes first. All do the same, so all get the same.',
          { play: { id: 'crdt', title: 'Try it: a small CRDT', js: "const greater = (a, b) => a[0] - b[0] || (a[1] > b[1] ? 1 : -1);            // [counter, person]\nfunction doc() {\n  const list = [];                                                          // { id, c, gone }\n  const at = id => list.findIndex(l => l.id.join() === id.join());\n  return {\n    insert({ id, left, c }) {\n      let i = left ? at(left) + 1 : 0;\n      while (i < list.length && greater(list[i].id, id) > 0) i++;            // same place: greater one first\n      list.splice(i, 0, { id, c, gone: false });\n    },\n    erase(id) { list[at(id)].gone = true; },\n    text: () => list.filter(l => !l.gone).map(l => l.c).join(''),\n  };\n}\nconst asha = doc(), ravi = doc();\n[...'rown'].forEach((c, i) => { for (const d of [asha, ravi]) d.insert({ id: [i + 1, 's'], left: i ? [i, 's'] : null, c }); });\n\nconst A = d => d.insert({ id: [5, 'asha'], left: null, c: 'c' }), B = d => d.erase([4, 's']);\nA(asha); B(asha);\nB(ravi); A(ravi);                                                          // other order\nconsole.log(asha.text(), '|', ravi.text());", task: 'Let Ravi also insert a letter at the beginning, at the same time. Do both still agree?' } },
          { think: { q: 'What does this cost?', a: 'Memory: a name for each letter, also for deleted ones. Good libraries store runs together ("asha:7 to asha:42"), so that it is only a little more than the text.' } }
        ]
      },
      {
        title: 'Choose',
        body: [
          { table: { title: 'OT and CRDT', head: ['', 'OT', 'CRDT'], rows: [
            ['who decides the order', 'the server', 'the names themselves'],
            ['without network', 'difficult', 'from the beginning'],
            ['server', 'has to calculate', 'only passes on and stores'],
            ['price', 'complicated rules', 'more memory']
          ] } },
          { word: ['Yjs', 'Today most people begin with a CRDT library such as Yjs or Automerge. It fits finished editors such as ProseMirror, Tiptap or Monaco. Never write this yourself for a real product.'] },
          'And ask first whether one needs it at all. In a **form**, "the last one counts per field" is enough. In a **drawing**, too: Figma stores for each shape and each property the last value.',
          { demo: 0 },
          { think: { q: 'In the interview you say "Yjs". What must you still be able to explain?', a: 'Why positions fail, what a letter id is, why deleted ones stay, and what the server still has to do.' } }
        ]
      },
      {
        title: 'The cursors of the others',
        body: [
          { word: ['Presence', 'Who is there, and where are they? This is something quite different from the text: it changes ten times a second and is worthless after ten seconds.'] },
          { list: ['A channel of its own on the same connection.', 'Sent at most ten times a second.', 'Never stored.', 'It disappears if nothing has been heard for 30 seconds.'] },
          'And the place? If a cursor is a number, it slips when somebody inserts something in front. So it also hangs on a **letter**: "behind `r:2`".',
          { play: { id: 'cursor', title: 'Try it: number or letter', js: "let letters = [...'Pen and Bag'].map((c, i) => ({ id: i, c }));\nconst byNumber = 8;                               // Ravi's cursor before \"Bag\"\nconst byLetter = letters[8].id;                   // before the letter with this id\nconst show = i => letters.map(l => l.c).toSpliced(i, 0, '|').join('');\n\nletters = [...'Red ', ...letters].map((l, i) => l.id === undefined ? { id: 'n' + i, c: l } : l);\nconsole.log('number:', show(byNumber));\nconsole.log('letter:', show(letters.findIndex(l => l.id === byLetter)));", task: 'What should happen if just this letter is deleted?' } },
          { think: { q: 'How do you show whose cursor it is, apart from the colour?', a: 'With the name on it. Many people cannot tell colours apart, and with twenty people no colours are left anyway.' } }
        ]
      },
      {
        title: 'From one change to all screens',
        body: [
          'Now you know the parts. Put them together once and follow a single letter. Asha types an "x", Ravi has the document open too:',
          { ordered: ["**At once** the \"x\" is in Asha's text. She does not wait for anybody.", 'The change gets a name, `a:41`, and its place: "behind `r:2`".', 'It goes into the memory of the device (IndexedDB). If the browser crashes now, it is not lost.', 'It goes over the WebSocket to the server.', 'The server checks the rights, adds it to the list of changes, and sends it to all others.', "Ravi's device puts it behind `r:2`, wherever that is by now. His cursor does not move."] },
          { table: { title: 'Who does what?', head: ['Part', 'Task', 'Does **not** do'], rows: [
            ['editor on the page', 'shows text, notices keys', 'knows nothing of the network'],
            ['CRDT', 'names, places, putting together', 'knows nothing of people'],
            ['server', 'rights, storing, distributing', 'does not merge texts'],
            ['IndexedDB', 'survives a crash and a tunnel', 'is not the only place']
          ] } },
          'Such a table shows in the interview that you do not mix up the tasks. "Which part would you change for a drawing program?" Only the first two.',
          'And after a break? Both sides say **what they already have**: "from Asha up to 41, from Ravi up to 17". Then each sends what the other lacks. No comparison of whole texts is necessary:',
          { play: { id: 'missing', title: 'Try it: only what is missing', task: 'Let the server know nothing at all, `{}`. What is sent then?', js: "const device = [['asha', 40], ['asha', 41], ['asha', 42], ['ravi', 17]];           // changes that lie on the device\nconst server = [['asha', 40], ['ravi', 17], ['ravi', 18], ['ravi', 19]];\n\nconst known = list => list.reduce((have, [who, n]) => ({ ...have, [who]: Math.max(have[who] ?? 0, n) }), {});\nconst lacking = (list, have) => list.filter(([who, n]) => n > (have[who] ?? 0));\n\nconsole.log('the device has:', known(device));\nconsole.log('the server has:', known(server));\nconsole.log('device sends:  ', lacking(device, known(server)).map(x => x.join(':')));\nconsole.log('server sends:  ', lacking(server, known(device)).map(x => x.join(':')));" } },
          'This small list of numbers is called a **state vector**. In Yjs, exactly this is sent first after each connection.',
          { think: { q: 'Why may one conclude "up to 42" from the highest number?', a: 'Because each person numbers their own changes without a gap and sends them in order. If 41 were missing, 42 would have to wait until it arrives.' } }
        ]
      },
      {
        title: 'Undo, storing, rights',
        body: [
          '**Undo:** whoever presses Ctrl + Z means **their own** last change, not the sentence that somebody else has just written. And taking back is a new change that is sent to all.',
          { play: { id: 'undo', title: 'Try it: whose change?', js: "const log = [{ who: 'Asha', did: 'title' }, { who: 'Ravi', did: 'price' }, { who: 'Asha', did: 'colour' }, { who: 'Ravi', did: 'size' }];\nconst undo = who => {\n  const last = log.findLast(e => e.who === who && !e.undone && !e.undoes);\n  last.undone = true;\n  log.push({ who, undoes: last.did });\n  return who + ' takes back: ' + last.did;\n};\nconsole.log(undo('Asha'));\nconsole.log(undo('Asha'));\nconsole.log(undo('Ravi'));", task: 'With one common list: what would Asha\'s first undo have taken back?' } },
          { word: ['Snapshot', '**Storing:** the server stores each small change. After a year there are a million. So now and then it makes one file of the whole state. Opening means: load the last snapshot and the few changes since.'] },
          '**Rights:** the server checks each change: may this person write? A viewer could otherwise send changes by hand.',
          { demo: 1 },
          { think: { q: 'How do you find out if two texts have drifted apart after all?', a: 'The clients send a checksum of their text now and then. Nobody would report it, since each one only sees their own.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Formatting', body: [
        '"Bold from here to there" also hangs on letters. If two mark overlapping parts as bold at the same time, both should count. For this there are rules of their own (Peritext), and libraries know them.'
      ] },
      { title: 'Comments', body: [
        'They hang on letters as well. If the text is deleted, keep the comment and show it as "belongs to deleted text".'
      ] },
      { title: 'Many readers', body: [
        'With 20 writers there is no problem. With 2,000 readers, do not send each letter: collect for a second, and show no cursors.'
      ] },
      { title: 'Encrypted from end to end', body: [
        'With a CRDT the server does not have to understand the text. It only passes on. But then it can neither search nor make snapshots. The clients have to do this.'
      ] }
    ],
    walk: [
      'A complete small CRDT for text:',
      { code: { label: 'text-crdt.js', lang: 'js', src: "const key = id => id.join(':');\nconst greater = (a, b) => a[0] - b[0] || (a[1] > b[1] ? 1 : a[1] < b[1] ? -1 : 0);\n\nexport function createText(person) {\n  const list = [], known = new Map(), waiting = [];           // waiting: its left neighbour has not come yet\n  let counter = 0;\n\n  function apply(op) {\n    if (op.kind === 'insert') {\n      if (known.has(key(op.id))) return;                      // twice does no harm\n      if (op.left && !known.has(key(op.left))) { waiting.push(op); return; }\n      let i = op.left ? list.indexOf(known.get(key(op.left))) + 1 : 0;\n      while (i < list.length && greater(list[i].id, op.id) > 0) i++;         // same place: greater one first\n      const letter = { id: op.id, char: op.char, gone: false };\n      list.splice(i, 0, letter);\n      known.set(key(op.id), letter);\n      counter = Math.max(counter, op.id[0]);                  // later letters get greater numbers\n    } else {\n      if (!known.has(key(op.id))) { waiting.push(op); return; }\n      known.get(key(op.id)).gone = true;                      // stays as a tombstone\n    }\n    for (const again of waiting.splice(0)) apply(again);\n  }\n  const seen = () => list.filter(l => !l.gone);\n\n  return {\n    type(at, char) {                                          // what the person does: with a position\n      const op = { kind: 'insert', id: [counter + 1, person], left: seen()[at - 1]?.id ?? null, char };\n      apply(op);\n      return op;                                              // what is sent: with names\n    },\n    erase(at) { const op = { kind: 'erase', id: seen()[at].id }; apply(op); return op; },\n    receive: apply,\n    text: () => seen().map(l => l.char).join(''),\n  };\n}" } },
      { lines: { title: 'The four rules in it', lang: 'js', rows: [
        ['id: [counter + 1, person]', 'A name that nobody else can give.'],
        ['left: seen()[at - 1]?.id', 'The position becomes a neighbour at once.'],
        ['gone = true', 'Deleted, but still there.'],
        ['waiting.push(op)', 'Changes may arrive in any order.']
      ] } },
      'And around it, as a design:',
      { list: ['One\'s own letters appear at once. Then the change goes into IndexedDB and over the WebSocket.', 'The server checks the rights, stores it and passes it on.', 'After an interruption both sides tell each other what they have, and exchange the rest.'] }
    ],
    mistakes: [
      { wrong: 'Sending positions and applying them as they are.', right: 'Correct them (OT) or use names (CRDT).' },
      { wrong: 'A letter only appears after the server has answered.', right: 'At once. Put it together afterwards.' },
      { wrong: '"The last one wins" for the whole text.', right: 'Then one of them has written for nothing. Only good per field.' },
      { wrong: 'Storing cursors.', right: 'Only pass them on. They hang on letters.' },
      { wrong: 'One undo list for all.', right: 'Only one\'s own changes, as a new change.' }
    ],
    say: [
      'I show the problem with "rown": one person puts a c in front, the other deletes the last letter. With positions one gets "cron" and the other "crow". The number 3 means something different for each of them.',
      'There are two solutions. OT corrects the positions and needs a server for the order. A CRDT gives each letter a name for ever, and changes speak of names.',
      'I would take a CRDT library such as Yjs, since it also works without network and the server stays simple. The price is memory for names and tombstones.',
      'Cursors go over a channel of their own and are never stored. Undo only takes back one\'s own changes. The server makes snapshots and checks the rights for each change.'
    ],
    follow: [
      ['How does Figma do it?', 'It is not a text but a tree of shapes. Per shape and property the last value at the server counts. If two change different properties, both apply. This is much simpler than a text CRDT.'],
      ['How do you load an old version?', 'Snapshots with a date. To restore one is a new change and not going back, so that nothing of the others is lost.'],
      ['How would you test it?', 'Three copies, random changes, random order, some twice. At the end all three must be equal. A thousand rounds take seconds and find almost everything.'],
      ['Can several servers work on one document?', 'Simplest is one server per document, chosen by the id of the document. With a CRDT several are possible, since the order does not matter.'],
      ['What happens after a lost connection?', 'Both sides tell which changes they have, per person up to which number. Then each sends only what is missing. This is called a state vector.']
    ],
    quiz: [
      ['Why do the texts drift apart?', 'A position means something else after a foreign change.'],
      ['What does OT do?', 'It corrects the position of foreign changes.'],
      ['What does a CRDT give each letter?', 'A name that never changes.'],
      ['Why do deleted letters stay?', 'Somebody may have inserted something behind them.'],
      ['What about cursors?', 'A channel of their own, not stored, hanging on letters.'],
      ['What does undo take back?', 'One\'s own last change.'],
      ['Does Asha have to wait for the server before her letter appears?', 'No. It appears at once and is sent afterwards.']
    ],
    takeaways: [
      'Numbers slip, names do not.',
      'Same changes, same text.',
      'Type at once, put together later.',
      'Take a library, but understand it.',
      'Undo is personal.'
    ],
    figures: [
      {
        id: 'drift', viewBox: '0 0 360 200', title: 'Two windows drift apart',
        desc: 'rown; Asha crown, Ravi row; after exchange cron and crow.',
        caption: 'All changes have arrived, and nevertheless the texts differ.',
        svg: `${B(130, 4, 100, 38, 'f-grey', 'rown')}${A('M150 44 L100 64')}${A('M210 44 L260 64')}${T(92, 50, 'at 0: c', 'd-dim d-small d-mid')}${T(272, 50, 'delete 3', 'd-dim d-small d-mid')}${B(30, 68, 110, 38, 'f-blue', 'crown')}${B(220, 68, 110, 38, 'f-blue', 'row')}${A('M85 108 V150')}${A('M275 108 V150')}${T(92, 134, 'delete 3', 'd-dim d-small')}${T(268, 134, 'at 0: c', 'd-dim d-small').replace('<text', '<text text-anchor="end"')}${B(30, 154, 110, 38, 'f-red', 'cron')}${B(220, 154, 110, 38, 'f-red', 'crow')}`
      }
    ],
    steppers: [
      {
        id: 'ids', viewBox: '0 0 360 110', title: 'Each letter has a name',
        desc: 'r1 o2 w3 n4; c5 in front; delete n4.',
        svg: frames([[[['r', '1'], ['o', '2'], ['w', '3'], ['n', '4']], 'Four letters, each with its name: 1 to 4.'], [[['c', '5', 'f-green'], ['r', '1'], ['o', '2'], ['w', '3'], ['n', '4']], 'Asha inserts c in front. It gets the name 5. The others keep theirs.'], [[['c', '5'], ['r', '1'], ['o', '2'], ['w', '3'], ['n', '4', 'f-red d-dash']], 'Ravi deletes "4". That is still the n, no matter what stands in front. It stays as a tombstone.']].map(([l, t]) => [t, l.map(([c, n, k], i) => B(10 + i * 70, 24, 60, 56, k ?? 'f-blue', c, n)).join('')]))
      }
    ],
    demos: [
      {
        title: 'Try both ways',
        intro: 'Both type at the same time without seeing each other. Then exchange the changes.',
        markup: `<div class="demo-controls"><label>Changes speak of <select class="cr-m"><option value="0">positions</option><option value="1">names</option></select></label></div><div class="demo-stage"><p>Asha <input type="text" class="cr-a" aria-label="Asha's text" autocomplete="off" spellcheck="false"></p><p>Ravi <input type="text" class="cr-b" aria-label="Ravi's text" autocomplete="off" spellcheck="false"></p></div><div class="demo-controls"><button type="button" class="cr-g">Exchange changes</button><button type="button" class="cr-x">Begin again</button></div><p class="demo-readout cr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), cmp = (a, b) => a[0] - b[0] || (a[1] > b[1] ? 1 : -1); let D, n;
          const vis = d => d.l.filter(x => !x.g), txt = d => vis(d).map(x => x.c).join('');
          const ins = (d, o) => { let i = o.left ? d.l.findIndex(x => x.id.join() === o.left.join()) + 1 : 0; while (i < d.l.length && cmp(d.l[i].id, o.id) > 0) i++; d.l.splice(i, 0, { id: o.id, c: o.c }); };
          const era = (d, id) => { const x = d.l.find(x => x.id.join() === id.join()); if (x) x.g = true; };
          function show(t) { $('.cr-a').value = D[0].s; $('.cr-b').value = D[1].s; G.put($('.cr-r'), t); }
          function reset() { n = 5; D = [0, 1].map(() => ({ l: [...'rown'].map((c, i) => ({ id: [i + 1, 's'], c })), s: 'rown', ops: [] })); show('Put a c in front with Asha, and delete the n with Ravi.'); }
          function edit(k, v) { const d = D[k], a = d.s; let s = 0, e = 0; while (s < a.length && s < v.length && a[s] === v[s]) s++; while (e < a.length - s && e < v.length - s && a[a.length - 1 - e] === v[v.length - 1 - e]) e++; for (let i = a.length - e - 1; i >= s; i--) { const id = vis(d)[i].id; era(d, id); d.ops.push({ k: 'e', at: i, id }); } [...v.slice(s, v.length - e)].forEach((c, j) => { const o = { k: 'i', at: s + j, c, id: [n++, 'ab'[k]], left: vis(d)[s + j - 1]?.id }; ins(d, o); d.ops.push(o); }); d.s = v; G.put($('.cr-r'), d.ops.length + ' changes not yet exchanged here.'); }
          $('.cr-a').addEventListener('input', e => edit(0, e.target.value)); $('.cr-b').addEventListener('input', e => edit(1, e.target.value));
          $('.cr-g').addEventListener('click', () => { const names = $('.cr-m').value === '1'; const P = D.map(d => d.ops); [0, 1].forEach(k => { const d = D[k]; for (const o of P[1 - k]) { o.k === 'i' ? ins(d, o) : era(d, o.id); if (!names) d.s = o.k === 'i' ? d.s.slice(0, o.at) + o.c + d.s.slice(o.at) : d.s.slice(0, o.at) + d.s.slice(o.at + 1); } if (names) d.s = txt(d); d.ops = []; }); const same = D[0].s === D[1].s; show(same ? 'Both have the same text.' : 'Two different texts! Nobody gets an error.'); });
          $('.cr-x').addEventListener('click', reset); $('.cr-m').addEventListener('change', reset); reset();
        },
        read: 'With names, both are always the same at the end. If both write whole words at the same place, look at the result: same, and each word stays together.'
      },
      {
        title: 'Text or passing signal?',
        intro: 'Which channel does it belong in, and is it stored?',
        markup: `<div class="demo-stage"><b class="ps-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Change, stored</button><button type="button" data-a="1">Signal, not stored</button><button type="button" class="ps-n">Next</button></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['A letter was typed', 0, 'If it is lost, the text is wrong.'], ['Ravi\'s cursor has moved', 1, 'The next one comes in a tenth of a second.'], ['A comment was written', 0, 'It belongs to the document.'], ['Meena is marking a word with the mouse', 1, 'Only interesting now.'], ['A word was made bold', 0, 'This is part of the text.'], ['Tom has closed the window', 1, 'The others see it, nobody needs it tomorrow.']]; let at = 0;
          const draw = () => { G.put($('.ps-q'), Q[at][0]); G.put($('.ps-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ps-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'A signal. ' : 'A change. ')) + w); });
          $('.ps-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: would somebody miss it tomorrow?'
      }
    ],
    prereqs: [['design-chat-app', 'numbers, gaps and repeats'], ['text-editor-undo-redo', 'describing a change to a text'], ['design-offline-first-app', 'why one stores what was meant']],
    related: ['design-chat-app', 'design-offline-first-app', 'text-editor-undo-redo', 'form-autosave-drafts-conflicts', 'realtime-polling-sse-ws'],
    staff: [
      'Each kind of formatting has a rule for its edges.',
      'Show what others have changed since I was last here.',
      'Size of the state compared with the text: keep an eye on it.',
      'Checksums from the clients find texts that differ.'
    ],
    sources: [
      ['Yjs: UndoManager', 'https://docs.yjs.dev/api/undo-manager'],
      ['Yjs: Adding awareness', 'https://docs.yjs.dev/getting-started/adding-awareness'],
      ['Automerge documentation', 'https://automerge.org/docs/hello/'],
      ['ProseMirror: Collaborative editing', 'https://prosemirror.net/docs/guide/#collab'],
      ['Figma: How multiplayer technology works', 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/'],
      ['Ink & Switch: Peritext, a CRDT for rich text', 'https://www.inkandswitch.com/peritext/'],
      ['crdt.tech: resources and papers', 'https://crdt.tech/']
    ],
    portal: {
      good: ['Show it with "rown": insert c at 0 and delete 3 at the same time give "cron" and "crow". OT corrects positions and needs a server for the order. A CRDT gives each letter a permanent id, works without network, and pays with memory for ids and tombstones.', 'One\'s own letters appear at once. Take a library such as Yjs. Cursors go over their own channel, slowed down, never stored, and hang on letters. Undo is a new change and only for one\'s own. Snapshots, rights per change, checksums against silent drifting.'],
      code: { lang: 'js', tags: ['crdt', 'ot', 'collaboration', 'undo'], src: "// insert behind `left`; at the same place the greater id goes first\nfunction insert({ id, left, char }) {\n  let i = left ? list.indexOf(known.get(key(left))) + 1 : 0;\n  while (i < list.length && greater(list[i].id, id) > 0) i++;\n  const letter = { id, char, gone: false };\n  list.splice(i, 0, letter);\n  known.set(key(id), letter);\n  counter = Math.max(counter, id[0]);            // later letters get greater numbers\n}\nconst erase = id => { known.get(key(id)).gone = true; };     // a tombstone stays" }
    }
  });
})();
