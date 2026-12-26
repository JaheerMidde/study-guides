(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the shelf app, the board with its newest note, the header, and a line below.
  const fr = (left, note, head, line, k = 'd-dim', hk = 'f-green') => `${B(14, 30, 190, 58, 'f-yellow', ['shelf app', 'd-bold d-small'], [left, S])}${A('M204 59 H244')}${B(248, 30, 224, 58, 'f-blue', ['the board', 'd-bold d-small'], [note, M])}${A('M472 59 H512')}${B(516, 30, 190, 58, hk, ['header', 'd-bold d-small'], [head, S])}${T(360, 124, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-cross-communication', {
    schema: 2,
    id: 'mfe-cross-communication', track: 'design', order: 25, level: 'Hard',
    title: 'Design cross-micro-frontend communication that survives independent deploys',
    concepts: ['microfrontends', 'architecture', 'state', 'reliability'],
    verified: '2026-12-25',
    goal: 'At the Moorhen Toy Library, one can put toys into a bag on the website and pick them up on Saturday. The shelf with its "Put into my bag" button belongs to one team, the header with "My bag, 3 of 5 toys" to another. Both release when they like. One morning the header said 6 of 5. By the end of this guide you will be able to have such parts talk to each other in a way that survives releases, late arrivals, slow answers and a second tab, with about forty lines of code.',
    question: ['Six teams each release their own part of one page. A click in one part should change a number in another part. How do the parts tell each other what has happened, without the release of one team breaking another?'],
    ask: [
      'Why not simply one **shared store** for all of them?',
      'The header loads two seconds **after** the click. How does it still show the right number?',
      'A message gets a **new form**. What about the parts that only know the old one?',
      'Who else can **listen** on `window`?'
    ],
    plain: 'Several teams build parts of one page separately. When something happens in one part, the others should know. How do you pass on such news without the parts depending on each other?',
    expects: [
      'That you first ask whether a message is needed **at all**: the address and the server are often enough.',
      'That a message says what **is**, and not what somebody should do.',
      'That it carries a **number**, so that old news loses.',
      'That you think of **late** listeners, old versions and a second tab.',
      'That you know what does **not** belong there: secrets, functions, whole objects.'
    ],
    words: [
      ['Remote', 'A part of the page that a team releases by itself.'],
      ['Shell', 'The app around the parts. It loads them.'],
      ['Note', 'In this guide: a small message with a name, a number and data.'],
      ['Board', 'In this guide: the place on `window` at which the notes hang.'],
      ['`CustomEvent`', 'An event of your own that is sent with `dispatchEvent`, with data in `detail`.'],
      ['Revision', 'A number that grows with each change. Whoever has the higher one is newer.'],
      ['Snapshot', 'The complete state now, such as "3 toys". The opposite is a change, such as "one more".'],
      ['`structuredClone`', 'Makes a real copy of data. It refuses functions.'],
      ['`BroadcastChannel`', 'Sends a message to all other tabs of the same website.'],
      ['Reader', 'In this guide: a function that takes one version of a note and gives back what your part needs.'],
      ['Owner', 'The only team that may send a certain note.'],
      ['Coupling', 'How much one part has to know about another.']
    ],
    prereqs: [['mfe-remote-entry-contracts', 'what parts promise each other'], ['mfe-federated-nextjs-routing', 'who owns the address'], ['event-emitter', 'send, listen, stop listening']],
    analogy: {
      title: 'the board in the hall',
      paras: [
        'In the hall of the toy library hangs a board. When Beatrix at the shelf changes something in a bag, up goes a card: "Bag, number 7: three toys". Beatrix does not call Verity at the entrance and say "write a three". Verity looks at the board, and so does whoever else is interested. If somebody comes back late from lunch, the card still hangs there.',
        'The first version was different. Beatrix rang a bell for each toy, and Verity made a mark. Whoever was not in the room did not hear it. When Beatrix rang twice to be on the safe side, there were two marks. And after a while, the marks and the bag had nothing to do with each other any more. A card with the **state** and a **number** cannot do that.'
      ]
    },
    figures: [
      {
        id: 'ladder', viewBox: '0 0 720 226', title: 'Is a message needed at all?',
        desc: 'Four steps from loose to tight. 1: the address, for search, filter, step. 2: the server, for the bag, orders, profile. 3: a note on the board, for that which should show at once. 4: props from the shell, for language and theme. Below, crossed out, a shared store.',
        caption: 'Begin at the top. With the bag it is number 2 **and** 3: the server knows the truth, the note says "look, it is new".',
        svg: `${[['1', 'the address', 'search, filter, chosen toy', 'f-green'], ['2', 'the server', 'bag, loans, who I am', 'f-green'], ['3', 'a note', 'what others should show at once', 'f-blue'], ['4', 'from the shell', 'language, dark or light', 'f-yellow']].map(([n, a, b, c], i) => `${T(20, 34 + i * 42, n, 'd-bold')}${B(44, 10 + i * 42, 200, 34, c, [a, 'd-bold d-small'])}${T(262, 32 + i * 42, b, R)}`).join('')}${A('M560 20 V160')}${T(578, 28, 'loose', S)}${T(578, 160, 'tighter', S)}${B(44, 182, 200, 34, 'f-red', ['one store for all', 'd-bold d-small'])}${T(262, 204, 'each release can break every other part', 'd-bad d-small')}`
      },
      {
        id: 'bell', viewBox: '0 0 720 196', title: 'Ringing a bell, or hanging up a card',
        desc: 'Above: plus one messages, and one comes twice. The header counts wrong and stays wrong. Below: cards with the state and a number. Whichever card is missing, the next one puts it right.',
        caption: 'With "one more", each mistake stays **forever**. With "three toys, number 7", it lasts until the next card.',
        svg: `${T(14, 24, 'said: one more', 'd-bold d-small')}${[['+1', 'f-yellow', ''], ['+1', 'f-yellow', ''], ['+1', 'f-yellow', ''], ['+1', 'f-yellow', 'came twice'], ['+1', 'f-yellow', '']].map(([s, c, n], i) => `${B(14 + i * 90, 34, 76, 34, c, [s, M])}${T(52 + i * 90, 86, n, S + ' d-mid')}`).join('')}${A('M456 51 H500')}${B(504, 34, 200, 34, 'f-red', ['header: 5, the bag: 4', R])}${T(604, 86, 'and nothing puts it right', 'd-bad d-small d-mid')}${T(14, 122, 'said: what is', 'd-bold d-small')}${[['1 toy, no. 5', 'f-green', ''], ['2 toys, no. 6', 'f-grey', 'missed'], ['3 toys, no. 7', 'f-green', '']].map(([s, c, n], i) => `${B(14 + i * 150, 132, 136, 34, c, [s, R])}${T(82 + i * 150, 184, n, S + ' d-mid')}`).join('')}${A('M456 149 H500', '-good')}${B(504, 132, 200, 34, 'f-green', ['header: 3, the bag: 3', R])}`
      },
      {
        id: 'late', viewBox: '0 0 720 186', title: 'The newest card stays on the board',
        desc: 'A time line. The shelf app sends note number 7. The header only arrives two seconds later. With a plain event it hears nothing. With the board it finds the newest note there. If the board is empty, it asks the server.',
        caption: 'An event is over once it has been sent. So `hear` looks at the board first and listens **afterwards**, for whatever comes.',
        svg: `${L('M30 60 H690')}${B(60, 14, 150, 32, 'f-yellow', ['note no. 7 is sent', R])}${A('M135 46 V56')}${B(420, 14, 170, 32, 'f-blue', ['the header arrives', R])}${A('M505 46 V56')}${T(320, 80, 'two seconds', S + ' d-mid')}${T(14, 116, 'plain event', 'd-bold d-small')}${B(420, 98, 280, 28, 'f-red', ['hears nothing, shows nothing', R])}${T(14, 160, 'with the board', 'd-bold d-small')}${L('M135 154 H412', 'd-line d-dash')}${T(270, 144, 'the card hangs there', S + ' d-mid')}${B(420, 140, 280, 28, 'f-green', ['reads no. 7: 3 of 5 toys', R])}`
      },
      {
        id: 'twoforms', viewBox: '0 0 720 194', title: 'One card, in two languages',
        desc: 'One note with number 7 contains v1 with count 3, and v2 with toys 3 and places 5. An old header reads v1, a new one v2. Both hear one event. To the right, two separate events, where a header that knows both counts twice.',
        caption: 'Many send two events, old and new. Then a part that knows both hears everything **twice**. One note with both forms avoids this.',
        svg: `${B(14, 34, 230, 126, 'f-blue', ['bag, no. 7', 'd-bold d-small'], ['v1: { count: 3 }', M], ['v2: { toys: 3,', M], ['places: 5 }', M])}${A('M244 74 H288', '-good')}${B(292, 52, 170, 42, 'f-green', ['old header, reads v1', R])}${A('M244 126 H288', '-good')}${B(292, 104, 170, 42, 'f-green', ['new header, reads v2', R])}${L('M482 20 V176', 'd-line d-dash')}${B(500, 34, 90, 34, 'f-yellow', ['event v1', R])}${B(500, 90, 90, 34, 'f-yellow', ['event v2', R])}${A('M590 51 L624 70', '-bad')}${A('M590 107 L624 88', '-bad')}${B(628, 60, 82, 38, 'f-red', ['counts 2', R])}${T(600, 156, 'better not like this', S + ' d-mid')}`
      },
      {
        id: 'tabs', viewBox: '0 0 720 164', title: 'The second tab',
        desc: 'Tab 1 changes the bag, its note goes over the BroadcastChannel to tabs 2 and 3. They hang it on their own board, but do not send it on again.',
        caption: 'If each tab passes on what it has received, two tabs talk to each other without end. Measured without a number and without a rule: **54,489** messages in a tenth of a second.',
        svg: `${B(14, 50, 170, 60, 'f-yellow', ['tab 1', 'd-bold d-small'], ['no. 8 is sent here', S])}${A('M184 80 H232')}${B(236, 60, 180, 40, 'f-blue', ['BroadcastChannel', R])}${A('M416 72 L482 42', '-good')}${A('M416 90 L482 120', '-good')}${B(486, 16, 220, 50, 'f-green', ['tab 2: hangs up no. 8', R], ['and says nothing', S])}${B(486, 98, 220, 50, 'f-green', ['tab 3: hangs up no. 8', R], ['and says nothing', S])}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 720 136', title: 'Seven moments with a bag',
      desc: 'Seven frames with the shelf app, the board and the header. 1: the header is there first, the board is empty, it asks the server. 2: a toy is added, note 6. 3: another one, note 7. 4: a slow answer with number 6 arrives and is refused. 5: the shelf team releases version 2, the note has both forms. 6: a form that nobody knows, the header keeps the last number. 7: the header team also releases.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The board is empty, so the header asks the server through the small package of the bag team. The answer is hung up as a note like any other.">${fr('still loading', 'bag no. 5: 1', '1 of 5 toys', 'the server said it, the board passes it on')}</g>
        <g class="step-frame" data-caption="Step 2: a click on the marble run. The shelf app asks the server, the server says yes and gives number 6. Only now is the note sent.">${fr('marble run', 'bag no. 6: 2', '2 of 5 toys', 'first the server, then the note', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the wooden crane. Number 7. Nobody has told the header what to do. It knows itself how it shows three toys.">${fr('wooden crane', 'bag no. 7: 3', '3 of 5 toys', 'the note says what is', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: an answer that was under way for four seconds arrives, with number 6. It is older than the card on the board, so it is not hung up.">${fr('slow answer: no. 6', 'bag no. 7: 3', '3 of 5 toys', '6 is less than 7, so nothing happens', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the bag team releases. A bag can now have more than five places. The note carries the old and the new form. The header has not changed since October, and still works.">${fr('new version is live', 'no. 8: v1 + v2', '4 of 5 toys', 'the old header reads v1', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: suppose somebody had left out v1 too early. The header understands nothing. It does not crash, it keeps the last number and reports it. That is not good, but it is a small mistake instead of a white page.">${fr('v1 left out too early', 'no. 9: only v2', '4 of 5 toys', 'not understood: keep the last one, report it', 'd-warn', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 7: the header team releases as well and reads v2. Once no report has come for four weeks from a page that needs v1, the old form may go.">${fr('v1 and v2', 'no. 10: v1 + v2', '5 of 7 toys', 'each team at its own time', 'd-good')}</g>`
    }],
    bigPicture: [
      'The obvious idea is one big shared store, in which everything stands that is of interest to more than one part. Technically that works in an afternoon. But then the form of this store is a promise to everybody, without anybody having made it. If the shelf team renames `items` to `toys`, the header reads `undefined.length`, and that at the moment of the release, for all visitors. The parts look independent, and yet have to be released together.',
      { figure: 'ladder' },
      'So the first question is not "how do I send messages", but "do I need one?". Whatever stands in the address or on the server is there for everybody without anybody knowing anybody else. Only for the rest does one need a small, well-kept path between the parts. This guide builds it, breaks it, and says what does not belong on it.'
    ],
    stepsIntro: ['Beatrix builds the shelf and the bag, Verity the header. The code of this guide has eight tests, plus two for the React part. The numbers on what goes wrong were really measured, in Node 24, which has the same `EventTarget`, `CustomEvent` and `BroadcastChannel` as browsers. A real browser with two tabs was not used.'],
    steps: [
      {
        title: 'which way for which thing?',
        body: [
          'The search text for toys stands in the address: `/toys?age=4`. One can send it, reload it, go back. No message needed. The bag lies on the server, since it should still be there tomorrow and on the phone. Language and dark mode come from the shell when a part is started.',
          'What remains is: "the bag has changed, and whoever shows it should know at once". This is a note. A page usually needs fewer than ten different ones. If there are fifty, then parts that belong together have probably been cut apart.'
        ]
      },
      {
        title: 'say what is, not what to do',
        body: [
          { figure: 'bell' },
          'Not `header:make-badge-red` and not `bag:one-more`, but `bag`, number 7, three toys. The first would mean that Beatrix knows the header. If Verity rebuilds it, Beatrix has to release. The second assumes that everybody has heard everything from the beginning.',
          'The number comes from the **server**. It grows with each change of this bag. A clock in the browser is no substitute, since two tabs or two devices do not agree on the time.'
        ]
      },
      {
        title: 'the board: send, keep, listen',
        body: [
          'The parts do not share any code with each other at run time. Each brings its own copy of the board file. So what do they have in common? Only `window`. The event runs over it, and the newest note lies there under a `Symbol.for(...)`, which is the same in all copies.',
          { figure: 'late' },
          '`tell` makes a real copy and freezes it. In the lab, one listener had sorted a list in place, and all others got the toys in another order. Now this throws an error at the one who does it. And whoever tries to put a function into a note is told so at once, at the sender: `DataCloneError`.'
        ]
      },
      {
        title: 'the owner brings the reader along',
        body: [
          'Who knows what a note about the bag means? The bag team. So it publishes a tiny package with two things: how to read the note, and how to ask the server for it. The header imports it. There are no React components in it and no state, only twenty lines that hardly ever change.',
          'Is that coupling again? Yes, but one that can be seen, has a version and is fixed at **build** time. Verity\'s header goes on using the copy that it was tested with, whatever Beatrix releases.',
          'Only the owner calls `tell(\'bag\')`. If the header also wants to change the bag, for instance with "empty", it calls the server through this package, and the note follows from there.'
        ]
      },
      {
        title: 'new forms, old listeners',
        body: [
          { figure: 'twoforms' },
          'In January, a bag may have seven places. So the note needs a new form. The rule is the same as for each promise between teams: first add, then have everybody move, then remove. A note carries `v1` and `v2` side by side, under **one** number.',
          'Each listener says which forms it can read, the best first. If there is none that fits, or if the content is nonsense, it keeps its last value and reports. It never throws an error into the page of others.',
          { stepper: 'day' },
          'How do you know that nobody needs `v1` any more? The reader reports which form it has used, now and then, with the name of the part. Do not go by the list in the wiki.'
        ]
      },
      {
        title: 'the second tab',
        body: [
          { figure: 'tabs' },
          'Many people have the shelf open three times to compare. A `BroadcastChannel` carries the note into the other tabs of the same website. There it is hung up, unless the board already has a newer one.',
          'What comes from outside is not sent on. Since events run at once and not later, a simple flag is enough for this. In the test with three tabs, it took one message, and each tab heard it exactly once.',
          'One thing the number does not solve: if somebody signs out and somebody else signs in, a new bag begins at 1, and the board still has 7. That is why signing in and out always loads a **new page**, and tells the other tabs to do the same.'
        ]
      },
      {
        title: 'what does not belong on the board',
        body: [
          { callout: { kind: 'warn', paras: ['Everything that runs on the page can listen: the script for statistics, the chat window, an extension of the browser. And everything can **send**. So no tokens, no names, no addresses in notes. And never decide something important on the basis of a note. The header may show "5 of 5". Whether a sixth toy fits in is decided by the server.'] } },
          'Events run **at once**, one listener after the other, and the sender waits. In the lab, a listener that calculated for 200 milliseconds held up the click for exactly that long, in the part of another team. Do little in `show`, and do heavy work later.',
          'Two parts that answer each other are dangerous. "Bag changed" leads to "price changed" leads to "bag changed": after 858 rounds, the program ended with `Maximum call stack size exceeded`. With a number and only one owner per note, this cannot arise so easily.',
          { table: { title: 'What went wrong, and what helps', head: ['Without rules', 'Measured', 'Rule'], rows: [
            ['Header arrives late', '2 toys, shows 1', 'The newest note stays'],
            ['Old and new form as two events', '1 toy, shows 2', 'One note with both forms'],
            ['Slow answer from the server', 'Jumps back to the old number', 'The higher number wins'],
            ['Form of the store renamed', 'TypeError in the header', 'A reader with a version'],
            ['Tabs pass on everything', '54,489 messages in 0.1 s', 'Do not send on what came in']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'If you are asked this in an interview, do not begin with `CustomEvent`. Begin with the question whether the information belongs in the address or on the server. Then take the example of the button and the number in the header, and say what a note contains: name, number, state. After that, the interviewer will ask about late listeners or new versions, and you have an answer to both that fits in a sentence.',
      'And stay modest about it. The board is forty lines without any library, and it can do little. No order across different notes, no guarantee of arrival, no history. If you need any of that, you are looking for a server and not for an event.'
    ],
    staffIntro: 'A staff-level answer adds four things: how to keep the number of notes small, how to find out what is going on, what to do with a store that already exists, and when it is better to put parts together.',
    staffPoints: [
      { title: 'A list of all notes', body: [
        'One file for all: name, owner, forms with a date until when they are sent, who listens. A new note needs the yes of the owner and of one other team. This is not a formality. The question "who needs this, except you?" stops half of them.',
        { callout: { kind: 'staff', paras: ['Put real examples beside it: notes as they were sent in the last three months. The pipeline of each listener runs its reader over all of them. This finds a wrong assumption before the release, without the two teams having to start each other\'s apps.'] } }
      ] },
      { title: 'Make it visible', body: [
        'If something is wrong, everybody says: "we did send it". A small tool that writes down each note with its name, number, time and sender, and can be switched on with a word in the address, ends such discussions in a minute. In operation, count two things: notes that were not understood, and notes that were refused as too old. Both should be close to zero, but the second never quite is.'
      ] },
      { title: 'There already is a shared store', body: [
        'Nobody tears that out in a week. First, forbid new entries. Then take the entry with the most trouble, usually the user or the bag, give it an owner and a note, and let the owner fill the old entry from it for a while. After that, one part after another moves. What remains is often language and theme, and these may stay, for they practically never change their form.'
      ] },
      { title: 'Too much to say to each other', body: [
        'If two parts exchange eight notes and always have to be changed together, then they are one part. Putting them together is no defeat. The cut between teams should run where little is said. The number of notes across a border is a good measure for whether it is in the right place, better than any drawing.'
      ] }
    ],
    walks: [
      { label: 'board.js: tell and hear', lang: 'js',
        code: `// Each app carries its own copy of this file. The copies only meet on window.
const SHELF = Symbol.for('moorhen.shelf.v1');

const freeze = x => {
  if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); }
  return x;
};

export function openBoard(win = window, report = console.warn) {
  const shelf = win[SHELF] ??= new Map();              // the newest note under each name

  // tell('bag', 7, { v1: { count: 3 }, v2: { toys: 3, places: 5 } })
  function tell(name, rev, data) {
    if (rev <= (shelf.get(name)?.rev ?? -1)) return false;       // old news
    const note = freeze(structuredClone({ name, rev, data }));   // throws on functions
    shelf.set(name, note);
    win.dispatchEvent(new CustomEvent('note:' + name, { detail: note }));
    return true;
  }

  // hear('bag', [['v2', readV2], ['v1', readV1]], show, { signal })
  function hear(name, readers, show, { signal } = {}) {
    const take = note => {
      if (!note) return;
      const [version, read] = readers.find(([v]) => note.data[v] !== undefined) ?? [];
      let value;
      try { value = read?.(note.data[version]); } catch { /* the same as not understood */ }
      if (value === undefined) return report(\`note "\${name}" not understood\`, Object.keys(note.data));
      show(value);
    };
    win.addEventListener('note:' + name, e => take(e.detail), { signal });
    take(shelf.get(name));                             // whoever comes late reads the shelf
  }

  return { tell, hear };
}`,
        notes: [
          'The first line decides everything: a number that is not higher is old news.',
          '`Symbol.for` gives the same symbol in all copies of the file. With a plain `Symbol()`, each part would have a shelf of its own, and one of the tests notices that.',
          'The `v1` in the name of the shelf is its own version. If the form of the shelf changes, it becomes `v2`, and both exist for a while.'
        ] },
      { label: 'bag.js: the small package of the owner', lang: 'js',
        code: `// @moorhen/bag-notes: belongs to the bag team. Others import it, nobody else calls tell('bag').
const whole = n => Number.isInteger(n) && n >= 0;

export const readBag = [
  ['v2', d => (whole(d.toys) ? { toys: d.toys, places: d.places } : undefined)],
  ['v1', d => (whole(d.count) ? { toys: d.count, places: 5 } : undefined)],     // until 31 March
];

export async function askForBag({ tell }, get = fetch) {
  const res = await get('/api/bag/summary');           // { rev: 7, toys: 3, places: 5 }
  if (!res.ok) return false;
  const { rev, toys, places } = await res.json();
  return tell('bag', rev, { v1: { count: toys }, v2: { toys, places } });
}`,
        notes: [
          'A reader gives back `undefined` if it cannot use the content. `count: \'5\'`, a word instead of a number, is caught here and not in the header.',
          'The answer of the server also goes through `tell`. So it can be late without doing harm.'
        ] },
      { label: 'tabs.js: on to the other tabs', lang: 'js',
        code: `// Pass notes on to the other tabs, and take theirs.
export function joinTabs({ tell }, names, { win = window, channel = new BroadcastChannel('moorhen') } = {}) {
  let fromOutside = false;
  for (const name of names) {
    win.addEventListener('note:' + name, e => { if (!fromOutside) channel.postMessage(e.detail); });
  }
  channel.addEventListener('message', ({ data: { name, rev, data } }) => {
    if (!names.includes(name)) return;
    fromOutside = true;                                // events run at once, so this is enough
    try { tell(name, rev, data); } finally { fromOutside = false; }
  });
  return () => channel.close();
}`,
        notes: [
          'A `BroadcastChannel` does not deliver to itself, only to the others.',
          'Without the flag, the test with three tabs fails: each tab repeats what it has heard. Because of the number it still comes to an end, but with needless messages.'
        ] },
      { label: 'useNote.jsx: for parts in React', lang: 'jsx',
        code: `import { useEffect, useState } from 'react';

export function useNote(board, name, readers, first) {
  const [value, setValue] = useState(first);
  useEffect(() => {
    const stop = new AbortController();
    board.hear(name, readers, setValue, { signal: stop.signal });
    return () => stop.abort();                         // the part is taken off the page
  }, [board, name, readers]);
  return value;
}

export function BagBadge({ board, readers }) {
  const bag = useNote(board, 'bag', readers, null);
  return <a href="/bag">{bag ? \`My bag, \${bag.toys} of \${bag.places} toys\` : 'My bag'}</a>;
}`,
        notes: [
          '`readers` has to stand outside of the component, or a new list starts the effect again with each drawing.',
          'A part in Vue or without any framework calls `hear` itself. The board knows nothing about React.',
          'If the board is empty at the start, call `askForBag` once.'
        ] },
      { label: 'what happens without the rules', lang: 'text',
        code: `Node 24, really run

listener arrives after the first event
   toys in the bag 2, header says 1
one toy, sent as event v1 and event v2
   header says 2
listener works for 200 ms
   the sender waited 200 ms
listener throws an error
   the second listener ran, the sender goes on
ping answers pong answers ping
   RangeError: Maximum call stack size exceeded, 858 rounds
shared store, items renamed to toys
   Cannot read properties of undefined (reading 'length')
two tabs that pass on everything
   54489 messages in 100 ms`,
        notes: ['One pleasant thing: if a listener throws, the others still get the event, and the sender does not notice. That is how `dispatchEvent` is defined. A list of functions that you call yourself in a loop does not do this.'] }
    ],
    demos: [
      {
        title: 'Bell against card',
        intro: 'Put toys into the bag. Two headers listen: one counts events, the other reads notes. Make their life hard.',
        markup: `<div class="demo-controls"><button type="button" class="bc-add">Put in a toy</button><button type="button" class="bc-take">Take one out</button><label><input type="checkbox" class="bc-off"> headers are not loaded yet</label><label><input type="checkbox" class="bc-two"> also send the old form</label><button type="button" class="bc-slow">A slow, old answer arrives</button></div>
          <div class="demo-stage"><dl class="bc-out"><div><dt>Really in the bag</dt><dd class="bc-real"></dd></div><div><dt>Header with a bell</dt><dd class="bc-bell"></dd></div><div><dt>Header with cards</dt><dd class="bc-card"></dd></div></dl></div><p class="demo-readout bc-read" aria-live="polite"></p>`,
        css: '.bc-out{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0}.bc-out div{border:1px solid var(--line);border-radius:8px;padding:10px}.bc-out dt{font-size:13px}.bc-out dd{margin:4px 0 0;font-weight:700;font-size:20px}.bc-out .bc-wrong{color:#dc2626}',
        js(root, G) {
          const $ = s => root.querySelector(s); let real = 1, rev = 5, bell = 1, card = 1, shelf = { rev: 5, toys: 1 }, old = null, awake = true;
          const show = text => { const mark = (s, v) => { G.put($(s), v === null ? 'not loaded' : `${v} toys`); $(s).className = `${s.slice(1)}${v !== null && v !== real ? ' bc-wrong' : ''}`; }; mark('.bc-real', real); mark('.bc-bell', awake ? bell : null); mark('.bc-card', awake ? card : null); G.put($('.bc-read'), text); };
          const tell = (r, toys) => { if (r <= shelf.rev) return false; shelf = { rev: r, toys }; if (awake) card = toys; return true; };
          function change(by) { if (real + by < 0 || real + by > 5) return show(by > 0 ? 'The bag is full.' : 'The bag is empty.'); old = { rev, toys: real }; real += by; rev++; tell(rev, real); const times = $('.bc-two').checked ? 2 : 1; if (awake) bell += by * times; show(!awake ? `Note no. ${rev} hangs on the board. The bell rang in an empty room.` : times === 2 ? 'The bell rang twice. The card had both forms on it.' : `Note no. ${rev}: ${real} toys.`); }
          $('.bc-add').addEventListener('click', () => change(1)); $('.bc-take').addEventListener('click', () => change(-1)); $('.bc-off').addEventListener('change', e => { awake = !e.target.checked; if (awake) card = shelf.toys; show(awake ? 'Loaded. The card header looks at the board, the bell header goes on from where it was.' : 'The headers are still loading.'); });
          $('.bc-slow').addEventListener('click', () => { if (!old) return show('Change the bag first, so that there is something old.'); if (awake) bell = old.toys; const taken = tell(old.rev, old.toys); show(`An answer with no. ${old.rev} arrives. The bell header takes it over. The card header ${taken ? 'does too' : `has no. ${shelf.rev} and refuses it`}.`); }); show('Both show the right number. For now.');
        },
        read: 'Try to get the header with the cards to show something wrong. Taking the old form along does not do it, and neither does being late.'
      },
      {
        title: 'Which form can be read?',
        intro: 'What does the bag team send, and what does the header know? See what it shows.',
        markup: `<div class="demo-controls"><fieldset class="vf-s"><legend>The note carries</legend><label><input type="checkbox" value="v1" checked> v1</label><label><input type="checkbox" value="v2" checked> v2</label><label><input type="checkbox" value="v3"> v3</label></fieldset><fieldset class="vf-r"><legend>The header reads</legend><label><input type="checkbox" value="v1" checked> v1</label><label><input type="checkbox" value="v2"> v2</label></fieldset><label><input type="checkbox" class="vf-bad"> v1 contains "3" as a word</label></div>
          <div class="demo-stage"><div class="vf-note"></div><p class="vf-head"></p></div><p class="demo-readout vf-read" aria-live="polite"></p>`,
        css: '.vf-note{margin:0;white-space:pre-wrap;font:13px/1.6 var(--mono, monospace)}.vf-head{margin:10px 0 0;font-weight:700}.vf-s,.vf-r{border:1px solid var(--line);border-radius:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), picked = s => [...root.querySelectorAll(`${s} input:checked`)].map(i => i.value), forms = () => ({ v1: { count: $('.vf-bad').checked ? '3' : 3 }, v2: { toys: 3, places: 7 }, v3: { bag: 'a new idea' } });
          const read = { v2: d => ({ n: d.toys, of: d.places }), v1: d => Number.isInteger(d.count) ? { n: d.count, of: 5 } : undefined };
          function show() { const all = forms(), sent = picked('.vf-s'), knows = picked('.vf-r').sort().reverse(), v = knows.find(k => sent.includes(k)), value = v && read[v](all[v]); G.put($('.vf-note'), `bag, no. 8\n${sent.map(k => `${k}: ${JSON.stringify(all[k])}`).join('\n') || '(empty)'}`); G.put($('.vf-head'), value ? `My bag, ${value.n} of ${value.of} toys` : 'My bag, 2 of 5 toys (from no. 7)'); G.put($('.vf-read'), value ? `Read as ${v}.` : v ? `${v} was there, but it made no sense. The last number stays, and a report goes out.` : 'No form in common. The last number stays, and a report goes out.'); }
          for (const i of root.querySelectorAll('input')) i.addEventListener('change', show); show();
        },
        read: 'Begin with a header that only knows v1, and play through the change: first add, then have the header move, then remove.'
      }
    ],
    mistakes: [
      { wrong: 'One store for all parts.', right: 'Its form becomes a promise that nobody has made. Each part keeps its state to itself.' },
      { wrong: '`bag:one-more`.', right: 'Whoever misses one is wrong forever. Send the state with a number.' },
      { wrong: 'Only listening for events.', right: 'Whoever arrives late hears nothing. The newest note stays, and the server can be asked.' },
      { wrong: 'Sending the old and the new form as two events.', right: 'Whoever knows both counts twice. One note, both forms, one number.' },
      { wrong: 'The header sends a bag note itself.', right: 'Each note has one owner. All others go through the server.' },
      { wrong: 'A token, an email address or a function in a note.', right: 'Every script on the page can listen. And functions cannot be copied.' },
      { wrong: 'Forgetting to stop listening when a part disappears.', right: 'An `AbortController` per part, and `abort()` when it is taken away.' }
    ],
    say: [
      'I first ask whether a message is needed at all. What can be shared or reloaded belongs in the address. What should still be there tomorrow belongs on the server. Only what another part should show at once becomes an event. A shared store I would not take, since its form then binds the releases of all teams together.',
      'An event says what is, not what somebody should do: name, revision, state. The revision comes from the server. So a slow, old answer loses against a newer one, and a missed event is put right by the next one.',
      'Remotes load late. So the newest message under each name is kept on the page, and whoever begins to listen gets it at once. If there is none, the part asks the server through a small package of the owner. New forms are sent beside the old ones in the same message, until nobody reads the old one any more.',
      'Between tabs I use a `BroadcastChannel`, and what comes in is not sent on again. There are no secrets in the messages, because each script on the page can listen, and nothing important is decided from them, because each script can also send.'
    ],
    follow: [
      ['Why not a small library with observables, shared by all?', 'You can do that, and for one team I would. Between teams, the library itself becomes the thing that everybody has to have in the same version, at run time. If it changes, you are back at a common release. `EventTarget` is in the browser, will not change, and works with each framework. The forty lines around it are copied into each part, so they can also differ a little.'],
      ['What happens if two tabs change the bag at the same time?', 'The server puts them in an order and gives each change its own number, say 8 and 9. Each tab hears both notes, possibly in a different order, and in the end shows number 9. For this to work, the note must contain the whole state of the bag, as far as it is shown, and not only what this tab has added. That is the same reason as with the bell.'],
      ['The number in the header should react before the server has answered. Is that possible?', 'Yes, but then it is a guess, and it belongs into the part that makes it. The shelf can show "going into your bag ..." right at the button. I would only send a note when the server has agreed. Otherwise all others have to know what a guess is and how it is taken back, and the small message becomes a protocol. If the number in the header really has to jump at once, let the owner send a second name, `bag-pending`, which one may ignore.'],
      ['How do you test this without starting all six parts?', 'Each part alone, against the board. The owner tests that it sends the right notes after a click. The listener is given notes from the file with examples and has to show the right thing. One test for the whole page remains, with the button and the header together, for the case that somebody has forgotten to include the board. More of those would tie the teams together again.'],
      ['And if one of the parts runs in an iframe?', 'Then it has a `window` of its own, and the event does not get there. One uses `postMessage` and checks `event.origin`, since anybody can send one. The content can be the same note with the same number. A small bridge in the shell takes notes that are on a list and passes them on. This is a good moment to notice what you would not want to give away to a stranger.']
    ],
    quiz: [
      ['Search text, bag, "bag has changed": which way for which?', 'The address, the server, a note.'],
      ['The board has number 7. A note with number 6 comes. What happens?', 'Nothing. `tell` gives back `false`.'],
      ['Why does `hear` call `take(shelf.get(name))` at the end?', 'For whoever begins to listen after the event.'],
      ['Why `Symbol.for` and not `Symbol`?', 'Each part has its own copy of the file. `Symbol.for` gives the same symbol to all of them.'],
      ['A header knows v1 and v2. The note contains both. How often is `show` called?', 'Once, with the better form.'],
      ['A listener throws an error. Do the others still hear the event?', 'Yes. `dispatchEvent` reports the error and goes on.'],
      ['After signing out, somebody else signs in, and the header shows the old number. Why?', 'The new bag starts with a small number. Signing in and out has to load a new page.']
    ],
    takeaways: [
      'First the address, then the server, then a note.',
      'No shared store between teams.',
      'Say what is, not what to do.',
      'The higher number wins.',
      'The newest note stays for those who come late.',
      'Old and new form in one note.',
      'One owner per note.',
      'No secrets: everybody can listen, everybody can send.'
    ],
    related: ['mfe-remote-entry-contracts', 'mfe-federated-nextjs-routing', 'mfe-fault-isolation-degradation', 'mfe-react-version-skew', 'event-emitter'],
    staff: [
      'A list of all notes, with owner, forms and an end date.',
      'Real examples that each listener has to be able to read.',
      'Count what was not understood.',
      'Many notes across one border: the cut is in the wrong place.'
    ],
    sources: [
      ['MDN: CustomEvent', 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent'],
      ['MDN: dispatchEvent, runs at once', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/dispatchEvent'],
      ['MDN: structuredClone', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: Symbol.for', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for'],
      ['MDN: Broadcast Channel API', 'https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API'],
      ['MDN: addEventListener and its signal', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['DOM Standard: dispatching events', 'https://dom.spec.whatwg.org/#concept-event-dispatch']
    ],
    portal: {
      good: [
        'Order of choice: URL, server, event, shell props; never a shared store (its shape couples all releases). An event is a fact with the **state** and a server **revision**; the higher one wins, so slow answers and missed events heal.',
        'Keep the newest message per name on the page (`Symbol.for` key) for late remotes. Send old and new form in **one** message, not two events. `BroadcastChannel` for tabs, without re-sending. No PII or tokens: any script can listen and send.'
      ],
      code: { lang: 'js', tags: ['microfrontends', 'CustomEvent', 'versioning', 'BroadcastChannel'], src: "const shelf = window[Symbol.for('moorhen.shelf.v1')] ??= new Map();\n\nfunction tell(name, rev, data) {                 // data: { v1: {...}, v2: {...} }\n  if (rev <= (shelf.get(name)?.rev ?? -1)) return false;      // old news\n  const note = Object.freeze(structuredClone({ name, rev, data }));\n  shelf.set(name, note);\n  window.dispatchEvent(new CustomEvent('note:' + name, { detail: note }));\n  return true;\n}\nfunction hear(name, take, { signal } = {}) {\n  window.addEventListener('note:' + name, e => take(e.detail), { signal });\n  if (shelf.has(name)) take(shelf.get(name));                 // came late\n}" }
    }
  });
})();
