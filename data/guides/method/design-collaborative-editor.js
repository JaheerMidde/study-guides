(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // A row of letters. A capital G in front marks a new one, x a deleted one.
  const row = (x, y, letters, w = 38) => letters.map((l, i) => { const [t, k = ''] = l.split(':'); return B(x + i * (w + 4), y, w, 34, { n: 'f-green', x: 'f-red', m: 'f-yellow' }[k] || 'f-grey', [t, k === 'x' ? 'd-mono d-dim' : 'd-mono d-bold']); }).join('');
  const fr = (left, right, under, note, k = 'd-dim') => `${T(14, 22, 'Cordelia', 'd-bold d-small')}${row(14, 32, left)}${T(400, 22, 'Anselm', 'd-bold d-small')}${row(400, 32, right)}${T(360, 92, under, M + ' d-mid')}${T(360, 122, note, k + ' d-small d-mid')}`;

  registerGuide('design-collaborative-editor', {
    schema: 2,
    id: 'design-collaborative-editor', track: 'method', order: 8, level: 'Hard',
    title: 'Design a real-time collaborative editor: OT vs CRDT, presence and undo',
    concepts: ['system-design', 'realtime', 'algorithms', 'offline'],
    verified: '2026-12-25',
    goal: 'Cordelia and Anselm write the plays for the puppet theatre Cardboard Crown, both in the same text at the same time. In the first version, the word "rown" stood there once. Cordelia put a "c" in front, Anselm took away the "n". Afterwards it said "crow" with him and "cron" with her, and nobody noticed until the performance. By the end of this guide you will be able to explain why that happens, solve it in two ways and say which one you would take when. You will also know why undo must not take back the work of somebody else.',
    question: ['Design an editor in which several people write in the same document at the same time, like Google Docs. Everybody sees the cursors of the others, it also works in a tunnel, and undo does what one expects.'],
    ask: [
      'Two people change the same line at the same moment. Why do their texts **drift apart**?',
      'There are two families of solutions, **OT and CRDT**. What is the difference, and what does each one cost?',
      'Where does the **cursor** of the other person belong when I write something in front of it?',
      'I press undo. **Whose** last change is taken back?'
    ],
    plain: 'Several people type into the same text at the same time, some of them with a bad connection. How do you make sure that all see the same in the end, and that nobody destroys the work of the others?',
    expects: [
      'That you show with a **small example** why positions are not enough.',
      'That you can explain both families and **choose** one.',
      'That one\'s own typing is visible **at once**, without waiting for the server.',
      'That cursors are **something else** than text: quick, forgettable, not stored.',
      'That for a real editor you take a **finished library**, and know what remains to be done.'
    ],
    words: [
      ['Position', '"Letter number 3". Changes as soon as somebody writes in front of it.'],
      ['Converge', 'In the end, all have the same text, whatever the order in which the changes arrived.'],
      ['OT', 'Operational transformation. Positions are sent, and corrected by what others have done in the meantime.'],
      ['CRDT', 'Each letter has an id for ever. Changes speak of ids and not of positions.'],
      ['Concurrent', 'Neither of the two knew of the change of the other.'],
      ['Counter with a name', 'An id such as `[17, "anselm"]`. It never exists twice. Called a Lamport clock with a client id.'],
      ['Gravestone', 'A deleted letter that stays invisibly, because others may refer to it. Usually called a tombstone.'],
      ['Presence', 'Who is here, and where is their cursor? In Yjs this is called awareness.'],
      ['Snapshot', 'The finished document up to a certain point, so that one does not have to replay everything.'],
      ['Yjs', 'A widely used CRDT library for JavaScript, with connections to many editors.'],
      ['Origin', 'A note on a change that says where it came from: from me, or from the network.']
    ],
    prereqs: [['design-chat-app', 'numbers, holes and repeats'], ['text-editor-undo-redo', 'undo with only one person'], ['design-offline-first-app', 'why one stores what was meant']],
    analogy: {
      title: 'the puppets on their threads',
      paras: [
        'At rehearsal, Anselm calls from the back of the room: "Take the third puppet from the left away!" But a moment ago, Cordelia has hung a new one at the very left. The third one is no longer the one he means. The wrong puppet disappears, and it is the king.',
        'There are two ways out. Either there is a stage manager who hears everything and corrects: "Cordelia has just hung one on the left, so he means the **fourth** now." That is OT. Or each puppet has a name on its thread, and Anselm calls: "Take the baker away!" Then it does not matter who has hung what where, or in which order the calls arrive. That is a CRDT. The price: each puppet needs a name tag, and the thread of a puppet that was taken away stays there, because somebody may still call "to the right of the baker".'
      ]
    },
    figures: [
      {
        id: 'drift', viewBox: '0 0 720 216', title: 'rown: two changes, two results',
        desc: 'At the start both have rown. Cordelia inserts c at position 0 and gets crown. Anselm deletes position 3, the n, and gets row. Then the changes are exchanged as positions. Cordelia deletes position 3 of crown, the w, and has cron. Anselm inserts c at 0 and has crow.',
        caption: 'Anselm meant the **n**. He sent "number 3". With Cordelia, number 3 was already the w.',
        svg: `${T(14, 24, 'Cordelia', 'd-bold d-small')}${row(14, 34, ['r', 'o', 'w', 'n'], 34)}${A('M176 51 H206')}${row(212, 34, ['c:n', 'r', 'o', 'w', 'n'], 34)}${A('M410 51 H470')}${T(440, 40, 'delete 3', S + ' d-mid')}${row(476, 34, ['c', 'r', 'o', 'n'], 34)}${T(640, 57, 'cron', 'd-bad d-mono')}${T(14, 124, 'Anselm', 'd-bold d-small')}${row(14, 134, ['r', 'o', 'w', 'n'], 34)}${A('M176 151 H206')}${row(212, 134, ['r', 'o', 'w'], 34)}${A('M334 151 H470')}${T(402, 140, 'insert c at 0', S + ' d-mid')}${row(476, 134, ['c', 'r', 'o', 'w'], 34)}${T(640, 157, 'crow', 'd-good d-mono')}${T(360, 204, 'nobody gets an error message', S + ' d-mid')}`
      },
      {
        id: 'two', viewBox: '0 0 720 226', title: 'Two ways of saying which letter one means',
        desc: 'OT, above: Anselm sends delete 3. The server knows that c was inserted at 0 before it, and makes delete 4 out of it. CRDT, below: Anselm sends delete letter 4 at anselm. It has this id with everybody, so nothing has to be corrected.',
        caption: 'OT needs somebody who fixes the **order**. A CRDT needs an **id for each letter**.',
        svg: `${T(14, 24, 'OT: correct the position', 'd-bold d-small')}${B(14, 36, 150, 44, 'f-yellow', ['delete 3', M])}${A('M164 58 H240')}${B(244, 36, 230, 44, 'f-blue', ['server: c came in at 0', S], ['so 3 becomes 4', R])}${A('M474 58 H550', '-good')}${B(554, 36, 152, 44, 'f-green', ['delete 4', M])}${T(14, 130, 'CRDT: call it by its name', 'd-bold d-small')}${B(14, 142, 150, 44, 'f-yellow', ['delete 4@anselm', M])}${A('M164 164 H550', '-good')}${T(357, 154, 'nothing to correct', S + ' d-mid')}${B(554, 142, 152, 44, 'f-green', ['delete 4@anselm', M])}${T(360, 216, 'both lead to crow', 'd-good d-small d-mid')}`
      },
      {
        id: 'mixed', viewBox: '0 0 720 196', title: 'Two words at the same place',
        desc: 'Cordelia writes fool, Anselm writes king, at the same time and at the same place. If each letter gets a number between its neighbours, it can become fkingool. If each letter hangs on the one to its left, it becomes foolking.',
        caption: 'Both ways converge. But 867 of 1,000 times, the numbers mixed the words up. That all have the **same** does not mean that it is any good.',
        svg: `${T(180, 24, 'numbers in between', 'd-bold d-small d-mid')}${row(14, 40, ['f:n', 'k:m', 'i:m', 'n:m', 'g:m', 'o:n', 'o:n', 'l:n'], 36)}${T(180, 104, 'same with everybody, but useless', 'd-bad d-small d-mid')}${T(546, 24, 'each hangs on its left neighbour', 'd-bold d-small d-mid')}${row(386, 40, ['f:n', 'o:n', 'o:n', 'l:n', 'k:m', 'i:m', 'n:m', 'g:m'], 36)}${T(546, 104, 'both words are whole', 'd-good d-small d-mid')}${T(360, 150, 'yellow: Anselm, green: Cordelia', S + ' d-mid')}${T(360, 184, 'which word comes first is decided by the ids, for everybody in the same way', S + ' d-mid')}`
      },
      {
        id: 'channels', viewBox: '0 0 720 208', title: 'Text and cursors take different ways',
        desc: 'Above, changes to the text: stored on the device, sent, stored by the server, fetched after a break. Below, cursors: at most ten times per second, only passed on, never stored, gone after 30 seconds of silence.',
        caption: 'If a change to the text gets lost, somebody\'s work is gone. If the position of a cursor gets lost, the next one comes in 100 ms.',
        svg: `${T(14, 26, 'text', 'd-bold d-small')}${B(14, 38, 150, 44, 'f-yellow', ['on the device', R])}${A('M164 60 H208')}${B(212, 38, 150, 44, 'f-blue', ['server', R])}${A('M362 60 H406')}${B(410, 38, 150, 44, 'f-green', ['stored', R])}${T(576, 65, 'must arrive', 'd-good d-small')}${T(14, 120, 'cursors', 'd-bold d-small')}${B(14, 132, 150, 44, 'f-grey', ['10 per second', R])}${A('M164 154 H208')}${B(212, 132, 150, 44, 'f-blue', ['server', R])}${A('M362 154 H406')}${B(410, 132, 150, 44, 'f-none', ['the others', S])}${T(576, 159, 'may get lost', S)}`
      },
      {
        id: 'weight', viewBox: '0 0 720 178', title: 'What does it cost that each letter has a name?',
        desc: 'A text of 13,520 letters, after 20,000 presses of keys. The text alone: 14 kilobytes. With everything written out for each letter: 1,181 kilobytes. If letters typed one after another are put together: 97 kilobytes.',
        caption: 'People type in runs. If one stores "**from** 17, eleven letters" instead of eleven ids, 87 times the size becomes 7 times. Real libraries also pack it as binary data.',
        svg: `${[['the text alone', 13.5, '14 KB', 'f-green'], ['runs put together', 97.4, '97 KB', 'f-orange'], ['every letter by itself', 1181, '1,181 KB', 'f-red']].map(([n, v, t, k], i) => `${T(14, 42 + i * 50, n, R)}<rect class="${k}" x="190" y="${20 + i * 50}" width="${Math.max(5, v / 1181 * 420)}" height="34" rx="6"/>${T(202 + Math.max(5, v / 1181 * 420), 42 + i * 50, t, 'd-bold d-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'line', viewBox: '0 0 720 138', title: 'The same line, with ids',
      desc: 'Seven frames with the letters at Cordelia and at Anselm. 1: both have rown. 2: Cordelia inserts c, Anselm marks n as deleted. 3: his deletion arrives at hers, crow. 4: her c arrives at his, crow. 5: both write at the end at the same time, d and s. 6: exchanged, the larger id stands first, the same with both. 7: Anselm undoes his d, only his letter disappears.',
      svg: `<g class="step-frame" data-caption="Step 1: both have the same four letters. Each one carries an id from the moment it was typed. Nobody sees it.">${fr(['r', 'o', 'w', 'n'], ['r', 'o', 'w', 'n'], 'r = 1@anselm, o = 2@anselm, w = 3@anselm, n = 4@anselm', 'the same start')}</g>
        <g class="step-frame" data-caption="Step 2: at the same moment, Cordelia writes a c in front, and Anselm deletes the n. It does not really disappear, it gets a mark. Both see their own change at once.">${fr(['c:n', 'r', 'o', 'w', 'n'], ['r', 'o', 'w', 'n:x'], 'insert 5@cordelia at the very front | delete 4@anselm', 'neither knows of the other')}</g>
        <g class="step-frame" data-caption="Step 3: his change arrives at hers: delete 4@anselm. It is now the fifth letter, but who cares. It has its name.">${fr(['c', 'r', 'o', 'w', 'n:x'], ['r', 'o', 'w', 'n:x'], 'Cordelia: crow', 'the right letter is gone', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: her change arrives at his. Both have crow now. No server had to decide anything.">${fr(['c', 'r', 'o', 'w', 'n:x'], ['c:n', 'r', 'o', 'w', 'n:x'], 'crow | crow', 'the same text', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: now the difficult case. Both write at the same place at the same time: after the w. Cordelia an s, Anselm a d.">${fr(['c', 'r', 'o', 'w', 's:n', 'n:x'], ['c', 'r', 'o', 'w', 'd:n', 'n:x'], '6@cordelia after 3@anselm | 6@anselm after 3@anselm', 'who comes first?', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: there is no right answer, but there must be the same one everywhere. The rule: the larger id stands further left. Cordelia comes after Anselm in the alphabet, so the s goes first.">${fr(['c', 'r', 'o', 'w', 's', 'd:n', 'n:x'], ['c', 'r', 'o', 'w', 's:n', 'd', 'n:x'], 'crowsd | crowsd', 'the same, and people sort out the rest', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Anselm presses undo. His last change was the d, not the s that arrived after it. So a new change goes out: delete 6@anselm.">${fr(['c', 'r', 'o', 'w', 's', 'd:x', 'n:x'], ['c', 'r', 'o', 'w', 's', 'd:x', 'n:x'], 'crows | crows', 'only his own', 'd-good')}</g>`
    }],
    bigPicture: [
      'One\'s own typing has to be visible at once. 200 milliseconds of delay for each letter would be unbearable. From this follows everything else: each person works on **their own copy**, and the copies differ all the time by the few changes that are still under way. The whole art lies in making sure that they meet again.',
      { figure: 'drift' },
      'This is not a problem of the network. The changes have arrived, all of them, and in order. The problem is the word "number 3". It means something different with each person. If you can explain this in the interview in one minute with four letters, you have already done half of it.'
    ],
    stepsIntro: ['Both ways were built in small: a shared text with ids, about 70 lines, and the correction of positions, 15 lines. There are eight tests. One of them plays 1,000 evenings with three writers, in which changes arrive in any order and some of them twice. Yjs, which one would use for a real editor, was not run here. What is said about it comes from its documentation.'],
    steps: [
      {
        title: 'ask what kind of document',
        body: [
          'Plain text, or headings and tables as well? How many write at the same time: five, or fifty? Do most of them only read? Must it work for hours without a network? Are there comments, and an older version to go back to? And: may the server read the text, or is it encrypted?',
          'Two answers decide a lot. If people write **offline for a long time**, this speaks for a CRDT. If it is a document with fields, such as a form or a task board, you need neither of the two. Then one value per field and "the later one counts" is enough, as in the offline guide.'
        ]
      },
      {
        title: 'show the problem, then both solutions',
        body: [
          { figure: 'two' },
          '**OT**: one goes on sending positions. If a change arrives that was written before my last one became known, it is moved: something was inserted in front of it, so 3 becomes 4. In the lab, all 81 pairs of two changes met again. Without the correction, 67 of 81 were different.',
          '**CRDT**: each letter has an id, made of a counter and the name of the writer. "Delete 4@anselm" means the same everywhere, in any order. "Insert after 3@anselm" as well.',
          'With OT, two at once are easy, but with three it becomes difficult. In the lab, 8 of 729 cases with three changes went wrong if there was no server that puts everything into **one** order. That is why OT in practice always has a server in the middle.'
        ]
      },
      {
        title: 'choose, and say what it costs',
        body: [
          { table: { title: 'OT or CRDT?', head: ['', 'OT', 'CRDT'], rows: [
            ['Server', 'Must decide the order', 'Only passes on and stores'],
            ['Offline for long', 'Difficult', 'Good'],
            ['Memory', 'Little', 'An id per letter, deleted ones too'],
            ['Known from', 'Google Docs', 'Yjs, Automerge']
          ] } },
          'For a new project I would take a CRDT library today, Yjs for instance, together with an editor that has a connection to it. The reason is not the theory. Offline works from the beginning, the server stays simple, and the difficult part has been tested by many.',
          { figure: 'weight' },
          'And if the server is there anyway and everybody is always online, there is a middle way: the server gives each change its number, as in a chat, and a small correction like OT is enough. ProseMirror does it like this.'
        ]
      },
      {
        title: 'insert at the same place',
        body: [
          { stepper: 'line' },
          'What happens if two write at the same place at the same time? Some order has to come about, the same everywhere. The simplest rule is: the larger id first.',
          { figure: 'mixed' },
          'Watch out with "numbers in between", which work well for the order of cards on a board. With text, they mix up words that were typed at the same time. So each letter hangs on its **left neighbour**. Then a word that was typed in one go stays together.'
        ]
      },
      {
        title: 'the cursors of the others',
        body: [
          { figure: 'channels' },
          'Cursors, names and "is typing" are not part of the document. They go over the same connection, but as a kind of their own: at most ten times per second, only passed on, never stored. With 20 people who all move at once, that is still 3,800 messages per second going out, so reduce it further in large groups, or show only those who are nearby.',
          'The position of a cursor is a position as well, with the same problem. So one sends "to the right of letter 17@anselm". If Cordelia writes something in front of it, his cursor moves along by itself.',
          'Whoever has not been heard of for 30 seconds disappears. And give each person a **name** beside the colour, not the colour alone.'
        ]
      },
      {
        title: 'undo only my own',
        body: [
          'With a single person, there is a list of changes, and undo takes the last one back. With two, the last one may have come from the other. Anselm writes a sentence, Cordelia corrects a word further up, Anselm presses undo, and her correction disappears. He does not even see it.',
          'So each change gets an **origin**: from me, or from the network. In the undo list are only mine. And undo is not a journey back in time but a **new** change that takes back the old one: "delete my letter 6". It is sent like any other. In Yjs, `UndoManager` with `trackedOrigins` does this, and puts together what was typed within half a second.',
          { callout: { kind: 'staff', paras: ['There remain cases without a right answer. I delete a paragraph in which somebody is writing at the moment. I undo it. Do their three new words come back? Try it out with the library you choose, and decide with the designers whether it is acceptable. In an interview it is enough to know the case.'] } }
        ]
      },
      {
        title: 'store it, open it, protect it',
        body: [
          'The server stores each change, and from time to time a **snapshot**. Otherwise a play that was worked on for two years needs all its key presses when it is opened. When opening: snapshot, then what has come since. On the device the same thing lies in IndexedDB, so the text is there at once.',
          'Deleted letters stay as gravestones. A library may forget what was in them, but not that they were there. For an old version to go back to, one keeps snapshots of certain days, and going back is again a new change, or one would throw away what the others are writing.',
          'And the server checks **each** change, not only the opening: may this person write here? A page that only hides the keyboard protects nothing. If somebody\'s right is taken away, their connection has to be closed as well.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, 45 minutes are not enough for a complete algorithm, and nobody expects it. A good division: five minutes for the questions, five for "rown", ten for the two families and your choice, ten for the way of a change from the key to the disk of the server, five each for cursors, undo and opening. If somebody then wants to know exactly how a CRDT inserts, show the rule with the left neighbour and the larger id. That fits on half a page.',
      'And say honestly what you would not build yourself. Formatting, lists, tables, input methods for Japanese, copying from Word: thousands of hours are in the finished editors. What is left for you is enough: the connection, the rights, the storing, the cursors, and everything around it that makes it a product.'
    ],
    staffIntro: 'A staff-level answer adds four points: formatting, meaning, the size over years, and how to find mistakes.',
    staffPoints: [
      { title: 'Formatting is a problem of its own', body: [
        'Cordelia makes "the king" bold. At the same moment, Anselm writes "old " in the middle: "the old king". Is "old" bold? If bold is stored in each letter, no. If there is a mark "bold from here" and "to here", yes, and that is what people expect.',
        { callout: { kind: 'staff', paras: ['For links it is the other way round. Whoever writes on at the end of a link does not want the new word to belong to it. So each kind of formatting has a rule for its edges. The editors have such rules, and they are worth a look before you blame the library.'] } }
      ] },
      { title: 'Converging is not agreeing', body: [
        'Two people rewrite the same sentence. In the end, both have the same text: two sentences, one after the other, or one that nobody has written like that. No algorithm knows what they meant. What helps is the interface: cursors that show "somebody is at work here", a mark on what others have changed since I was last here, and comments. Especially after a long time offline, show the changes before they are put together.'
      ] },
      { title: 'A document that is five years old', body: [
        'Measure three things: how long opening takes, how large the stored state is compared with the text, and how much memory it needs. If the state is fifty times as large as the text, somebody has perhaps written a clock into it that changes every second, and each change stays. A way out is a fresh start: at a quiet moment, make a new document from the visible text. Whoever is still offline with the old one then needs an answer, so do it rarely.'
      ] },
      { title: 'How do you notice that two texts differ?', body: [
        'Nobody reports it, because each person only sees their own. So once per minute each client sends a checksum of its text together with the state up to which it knows everything. If two with the same state have different sums, that is an alarm. Then one keeps the changes of the last few minutes and can replay them. Without this, the first hint comes from a customer, months later, and nobody can explain it.'
      ] }
    ],
    walks: [
      { label: 'text.js: a shared text with ids', lang: 'js',
        code: `// Each letter has an id of its own for ever: [counter, person]. Positions are never sent.
const before = (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
const key = id => id.join('@');

export function createText(me) {
  const list = [];                       // { id, left, char, gone }
  const known = new Map(), waiting = [];
  let counter = 0;

  function insert({ id, left, char }) {
    let i = left ? list.indexOf(known.get(key(left))) + 1 : 0;
    // Somebody else wrote at the same place: the greater id stands further left.
    while (i < list.length && before(list[i].id, id) > 0) i++;
    const letter = { id, left, char, gone: false };
    list.splice(i, 0, letter);
    known.set(key(id), letter);
    counter = Math.max(counter, id[0]);
  }

  function possible(op) {
    if (op.kind === 'delete') return known.has(key(op.id));
    return !op.left || known.has(key(op.left));
  }

  const text = {
    // In any order, also twice. What comes too early has to wait.
    receive(op) {
      if (!possible(op)) return void waiting.push(op);
      if (op.kind === 'delete') known.get(key(op.id)).gone = true;
      else if (!known.has(key(op.id))) insert(op);
      const next = waiting.findIndex(possible);
      if (next >= 0) text.receive(waiting.splice(next, 1)[0]);
    },
    // The person thinks in positions. Here they become ids.
    type(at, char) {
      const left = at > 0 ? visible()[at - 1].id : null;
      const op = { kind: 'insert', id: [++counter, me], left, char };
      text.receive(op);
      return op;
    },
    erase(at) {
      const op = { kind: 'delete', id: visible()[at].id, char: visible()[at].char };
      text.receive(op);
      return op;
    },
    // Undo: a new change that takes back MY old one.
    undo(op) {
      if (op.kind === 'insert') {
        const back = { kind: 'delete', id: op.id, char: op.char };
        text.receive(back);
        return back;
      }
      const again = { kind: 'insert', id: [++counter, me], left: op.id, char: op.char };
      text.receive(again);
      return again;
    },
    // A cursor sticks to the letter on its left, not to a number.
    anchor: at => (at > 0 ? visible()[at - 1].id : null),
    position(id) {
      if (!id) return 0;
      const i = list.indexOf(known.get(key(id)));
      return list.slice(0, i + 1).filter(l => !l.gone).length;
    },
    toString: () => visible().map(l => l.char).join(''),
    list, waiting,
  };
  const visible = () => list.filter(l => !l.gone);
  return text;
}`,
        notes: [
          'The person types at a position. `type` makes an id out of it, and only the id leaves the device.',
          'The `while` is the whole rule for the same place. If it is left out, the texts drift apart in the test with 1,000 evenings.',
          'The counter jumps to the highest one seen. So a letter that was written **after** another always has a larger number.',
          'It searches through the list with each change. That is fine for learning and too slow for a book. Libraries have an index for it.'
        ] },
      { label: 'ot.js: correcting positions', lang: 'js',
        code: `// The other way: positions are sent, and corrected by what others have done meanwhile.
export const apply = (text, op) => !op ? text : op.kind === 'insert'
  ? text.slice(0, op.at) + op.char + text.slice(op.at)
  : text.slice(0, op.at) + text.slice(op.at + 1);

export function transform(op, other) {
  if (!op || !other) return op;
  if (other.kind === 'insert') {
    const pushed = other.at < op.at
      || (other.at === op.at && (op.kind === 'delete' || other.by < op.by));   // same place: fixed order
    return pushed ? { ...op, at: op.at + 1 } : op;
  }
  if (op.kind === 'delete' && op.at === other.at) return null;                 // already gone
  return other.at < op.at ? { ...op, at: op.at - 1 } : op;
}`,
        notes: [
          '15 lines for single letters. With whole words, formatting and tables, it becomes hundreds of cases, and each pair must meet again.',
          '`null` is needed when both delete the same letter. Without it, both would still have the same text in the end, but one letter too few. A test that only compares did not notice it.'
        ] },
      { label: 'editor.js: the same with Yjs', lang: 'js',
        code: `import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';

const doc = new Y.Doc();
new IndexeddbPersistence('play-17', doc);                  // there at once, also offline
const line = new WebsocketProvider(ADDRESS, 'play-17', doc);
const text = doc.getText('text');

// Only what I typed. What comes over the line has another origin.
const undo = new Y.UndoManager(text, { trackedOrigins: new Set(['me']) });
const type = (at, letters) => doc.transact(() => text.insert(at, letters), 'me');

// Cursors: passed on, not stored.
line.awareness.setLocalStateField('user', { name: 'Anselm', color: '#0f6b4f' });
const cursor = at => line.awareness.setLocalStateField('cursor',
  Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(text, at)));`,
        notes: [
          'Written from the documentation of Yjs, **not** run here. With a finished editor, its connection to Yjs does most of this.',
          '`createRelativePositionFromTypeIndex` is the same idea as `anchor` above: a letter instead of a number.'
        ] },
      { label: 'what was tried out', lang: 'text',
        code: `two changes at once on "crow", all 81 pairs
  positions as they are                 67 differ
  positions corrected (OT)               0 differ
three changes at once, no server, 729 cases
  positions corrected (OT)               8 differ

1,000 evenings, 3 writers, any order, 10 % arrive twice
  ids (CRDT)                             0 differ

"king" and "fool" typed at the same place at the same time, 1,000 times
  numbers in between                   867 mixed, e.g. "fkingool"
  hanging on the left neighbour          0 mixed

20,000 key presses, a text of 13,520 letters
  text 14 KB, every letter by itself 1,181 KB, runs put together 97 KB`,
        notes: ['The eight cases with three writers are the reason why OT needs a server that says who came first.'] }
    ],
    demos: [
      {
        title: 'Write together, with a bad line',
        intro: 'Two people, one text. Take the line away, change something in both fields, and put it back.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="co-on" checked> line</label><label>What is sent <select class="co-how"><option value="ids">ids (CRDT)</option><option value="pos">positions</option></select></label><button type="button" class="co-ex">The example with rown</button><button type="button" class="co-new">Begin anew</button></div>
          <div class="demo-stage"><label class="co-l">Cordelia <input type="text" class="co-a" autocomplete="off" spellcheck="false"></label><label class="co-l">Anselm <input type="text" class="co-b" autocomplete="off" spellcheck="false"></label></div><p class="demo-readout co-read" aria-live="polite"></p>`,
        css: '.co-l{display:grid;gap:4px;margin-bottom:12px}.co-l input{font:18px ui-monospace,monospace;padding:10px;width:100%;box-sizing:border-box}',
        js(root, G) {
          const $ = s => root.querySelector(s); let d;
          const more = (x, y) => x[0] - y[0] || (x[1] > y[1] ? 1 : -1), same = (x, y) => x && y && x[0] === y[0] && x[1] === y[1], seen = p => p.list.filter(l => !l.gone), text = p => $('.co-how').value === 'ids' ? seen(p).map(l => l.ch).join('') : p.raw;
          function put(p, o) { if (o.kind === 'del') { const l = p.list.find(x => same(x.id, o.id)); if (l) l.gone = true; p.raw = p.raw.slice(0, o.at) + p.raw.slice(o.at + 1); } else { let i = o.left ? p.list.findIndex(x => same(x.id, o.left)) + 1 : 0; while (i < p.list.length && more(p.list[i].id, o.id) > 0) i++; p.list.splice(i, 0, { id: o.id, ch: o.ch }); p.n = Math.max(p.n, o.id[0]); p.raw = p.raw.slice(0, o.at) + o.ch + p.raw.slice(o.at); } }
          const mine = (p, o) => { put(p, o); p.out.push(o); }, ins = (p, at, ch) => mine(p, { kind: 'ins', at, ch, id: [p.n + 1, p.me], left: at ? (seen(p)[at - 1] || {}).id : null }), del = (p, at) => mine(p, { kind: 'del', at, id: (seen(p)[at] || {}).id });
          function sync() { const [a, b] = d; const x = a.out, y = b.out; a.out = []; b.out = []; x.forEach(o => put(b, o)); y.forEach(o => put(a, o)); return x.length + y.length; }
          function paint(note) { [['.co-a', d[0]], ['.co-b', d[1]]].forEach(([s, p]) => { const e = $(s), t = text(p); if (e.value !== t) e.value = t; }); const eq = text(d[0]) === text(d[1]), w = d[0].out.length + d[1].out.length; G.put($('.co-read'), (note ? note + ' ' : '') + (w ? `${w} changes are waiting for the line.` : eq ? 'Both have the same text.' : `The texts differ: "${text(d[0])}" and "${text(d[1])}".`)); }
          function begin(word) { d = ['cordelia', 'anselm'].map(me => ({ me, n: 0, list: [], out: [], raw: '' })); [...word].forEach((ch, i) => ins(d[1], i, ch)); sync(); paint(); }
          function edit(p, e) { const old = text(p), now = e.value; let a = 0; while (a < old.length && a < now.length && old[a] === now[a]) a++; let z = 0; while (z < old.length - a && z < now.length - a && old[old.length - 1 - z] === now[now.length - 1 - z]) z++; for (let i = old.length - z - 1; i >= a; i--) del(p, i); [...now.slice(a, now.length - z)].forEach((ch, i) => ins(p, a + i, ch)); if ($('.co-on').checked) sync(); paint(); }
          $('.co-a').addEventListener('input', e => edit(d[0], e.target)); $('.co-b').addEventListener('input', e => edit(d[1], e.target)); $('.co-on').addEventListener('change', () => { if ($('.co-on').checked) { const n = sync(); paint(`${n} changes exchanged.`); } else paint('No line.'); });
          $('.co-how').addEventListener('change', () => { $('.co-on').checked = true; begin('the king'); }); $('.co-new').addEventListener('click', () => { $('.co-on').checked = true; begin('the king'); }); $('.co-ex').addEventListener('click', () => { begin('rown'); ins(d[0], 0, 'c'); del(d[1], 3); $('.co-on').checked = true; sync(); paint('A c in front, the n away, at the same time.'); }); begin('the king');
        },
        read: 'Press the example once with ids and once with positions. Then write a word at the same place in both fields without a line.'
      },
      {
        title: 'Whose change does undo take back?',
        intro: 'Both work on one line of the play. Press the buttons in any order, then undo as Anselm.',
        markup: `<div class="demo-controls"><button type="button" class="un-a">Anselm adds a word</button><button type="button" class="un-c">Cordelia adds a word</button><label>Undo takes back <select class="un-how"><option value="own">my own last change</option><option value="all">the last change of all</option></select></label><button type="button" class="un-z">Undo as Anselm</button></div>
          <div class="demo-stage"><p class="un-text"></p></div><p class="demo-readout un-read" aria-live="polite"></p>`,
        css: '.un-text{min-height:64px;margin:0;font-size:18px;line-height:1.9}.un-text span{border-radius:6px;padding:3px 7px;margin-right:5px;white-space:nowrap}.un-w0{background:#f59e0b44}.un-w1{background:#22c55e44}',
        js(root, G) {
          const $ = s => root.querySelector(s), W = [['The', 'king', 'is', 'sleeping', 'under', 'the', 'table'], ['(softly)', 'old', 'again', '(thunder)', 'red', 'who?', 'curtain']], who = ['Anselm', 'Cordelia']; let list = [], n = [0, 0];
          const paint = t => { G.put($('.un-text'), list.map(w => G.el('span', { class: 'un-w' + w.by }, `${w.t} (${who[w.by][0]})`))); G.put($('.un-read'), t); }, add = by => { const t = W[by][n[by]++ % 7]; list.push({ t, by }); paint(`${who[by]} has written "${t}".`); };
          $('.un-a').addEventListener('click', () => add(0)); $('.un-c').addEventListener('click', () => add(1));
          $('.un-z').addEventListener('click', () => { const own = $('.un-how').value === 'own', i = own ? list.findLastIndex(w => w.by === 0) : list.length - 1; if (i < 0) return paint('Anselm has nothing to undo.'); const [w] = list.splice(i, 1); paint(w.by === 0 ? `"${w.t}" is gone. It was his own.` : `"${w.t}" is gone. It was written by Cordelia, and she does not know why.`); });
          add(0); add(0); add(1);
        },
        read: 'A stands for Anselm, C for Cordelia. With "the last change of all", the first press takes away what Cordelia has written.'
      }
    ],
    mistakes: [
      { wrong: 'Sending positions and applying them as they are.', right: '67 of 81 pairs of changes led to different texts. Correct them (OT), or use ids (CRDT).' },
      { wrong: 'Waiting for the server before a letter appears.', right: 'Typing has to be immediate. Work on your own copy, and put things together afterwards.' },
      { wrong: '"The last one wins" for the whole text.', right: 'Then one of the two has written for nothing. That is good for a field in a form, not for a text.' },
      { wrong: 'Numbers in between for the order of letters.', right: 'Words typed at the same time get mixed. Let each letter hang on its left neighbour.' },
      { wrong: 'Storing cursors like text.', right: 'They change ten times per second and are worthless after ten seconds. Only pass them on.' },
      { wrong: 'One undo list for all.', right: 'It takes back the work of others. Only one\'s own changes, as a new change.' },
      { wrong: 'Writing the engine yourself for a real product.', right: 'Take Yjs or something like it. The connection, rights, storing and interface are enough work.' }
    ],
    say: [
      'I show the problem with four letters. In "rown", one person puts a c in front, another deletes the n. If they send positions, one of them deletes the w and gets "cron", the other has "crow". All changes have arrived, and yet the texts differ, because number 3 means something different with each person.',
      'There are two solutions. With OT, a server fixes the order and corrects positions. With a CRDT, each letter has an id for ever, and changes speak of ids. I would take a CRDT library such as Yjs, because offline then works from the beginning and the server stays simple. The price is memory for the ids and for deleted letters.',
      'One\'s own typing appears at once. The change goes into IndexedDB, over the WebSocket to the server, is stored there and passed on. Cursors take the same line, but at most ten times per second, and are never stored. They hang on a letter and not on a number.',
      'Undo only takes back my own changes, as a new change. The server makes snapshots, so that opening stays quick, and checks the rights for each change. And I would have the clients compare checksums, because nobody reports when two texts drift apart.'
    ],
    follow: [
      ['How does Figma do it? It is not text.', 'According to their own description, with something simpler. A drawing consists of objects with properties. For each property of each object, the server decides which value came last. Two people who change different things never get in each other\'s way. Only the order of objects needs numbers in between, and there it does no harm if they get mixed. This shows how much depends on the kind of document.'],
      ['How many people can write at the same time?', 'The text is not the limit. Even 50 people type fewer than 500 letters per second. The cursors are the limit, since each one goes to all. From about 20 people on I would send them less often and only those in the visible part. For a document with 5,000 readers, I would separate: a few write over a WebSocket, all others get the changes in small packets every few seconds.'],
      ['How do comments stay at the right place?', 'They hang on ids, like cursors: from letter 17@anselm to 31@cordelia. If the text in between is changed, the comment stays with it. If it is deleted completely, it has no place any more. Then I show it at the side as "belongs to deleted text" and do not throw it away. Usually, that is exactly the comment somebody still wanted to answer.'],
      ['Can the server work without reading the text?', 'With a CRDT, yes, since it only stores and passes on. The changes are encrypted on the device. But then the server cannot make a snapshot, nor search, nor check whether a change makes sense. The devices have to make the snapshots, and the keys need a design of their own, also for people who leave. I would only do it if the promise is part of the product.'],
      ['How would you test it?', 'With many random runs, as here: several writers, any order, repeats, lost connections. At the end all texts must be equal, **and** they have to be right, for example no word may be mixed up. Then a few real browsers with a real editor, because the difficult mistakes lie between the editor and the library: selection, input methods, pasting. And in operation, the checksums.']
    ],
    quiz: [
      ['"rown": c in front, position 3 away. What do the two have if positions are sent?', '"cron" and "crow".'],
      ['How does OT solve it?', 'Something was inserted in front of it, so 3 becomes 4.'],
      ['How does a CRDT solve it?', 'The n has an id. It means the same letter with everybody.'],
      ['Why does OT need a server in the middle?', 'With three changes at once, there are cases that differ unless somebody fixes the order.'],
      ['Why does a deleted letter stay as a gravestone?', 'Somebody may still insert "after this letter".'],
      ['Anselm writes, Cordelia writes, Anselm presses undo. What disappears?', 'His own last change, although hers came later.'],
      ['Cursor at position 12, and somebody writes three letters in front of it. Where does it belong?', 'At 15. If it hangs on a letter, this happens by itself.']
    ],
    takeaways: [
      'Everybody works on their own copy.',
      '"Number 3" means something else for each person.',
      'OT corrects positions and needs an order.',
      'A CRDT gives each letter a name and needs memory.',
      'Letters hang on their left neighbour.',
      'Cursors: quick, forgettable, tied to a letter.',
      'Undo is a new change, only for one\'s own.',
      'The same text is not yet a good text.'
    ],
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
      good: [
        'Show it with four letters: "rown", insert c at 0 and delete 3 at once give "cron" and "crow". OT corrects positions and needs a server for the order (8 of 729 three-way cases differ without one). A CRDT gives each letter a permanent id, works offline, and pays with memory.',
        'Local edits are immediate. Letters hang on their left neighbour, or words interleave. Cursors are a separate, throttled, unstored channel tied to letters. Undo is a new change for my own edits only (Yjs `trackedOrigins`). Snapshots, rights checked per change, checksums against silent drift.'
      ],
      code: { lang: 'js', tags: ['CRDT', 'OT', 'collaboration', 'undo'], src: "// insert after `left`; at the same place the greater id stands further left\nfunction insert({ id, left, char }) {\n  let i = left ? list.indexOf(known.get(key(left))) + 1 : 0;\n  while (i < list.length && compare(list[i].id, id) > 0) i++;\n  list.splice(i, 0, { id, left, char, gone: false });\n  counter = Math.max(counter, id[0]);          // later letters get larger numbers\n}\nconst erase = id => { known.get(key(id)).gone = true; };   // stays as a gravestone" }
    }
  });
})();
