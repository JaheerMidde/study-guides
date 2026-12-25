(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: Odette's tablet (last word of the server, own changes, screen) and the server.
  const fr = (srv, out, screen, real, note, k = 'd-dim', on = false) => `${T(14, 22, 'Odette&#39;s tablet', 'd-bold d-small')}${B(14, 32, 130, 46, 'f-blue', ['server said', S], [srv, M])}${T(158, 60, '+', 'd-bold')}${B(176, 32, 130, 46, out ? 'f-yellow' : 'f-none', ['my changes', S], [out || 'none', M])}${T(320, 60, '=', 'd-bold')}${B(338, 32, 130, 46, 'f-green', ['the screen', S], [screen, 'd-mono d-bold'])}${on ? A('M470 55 H556') : L('M474 55 H556', 'd-line d-dash')}${T(515, 46, on ? 'online' : 'no net', S + ' d-mid')}${B(560, 32, 146, 46, 'f-grey', ['the server', S], [real, M])}${T(360, 112, note, k + ' d-small d-mid')}`;

  registerGuide('design-offline-first-app', {
    schema: 2,
    id: 'design-offline-first-app', track: 'method', order: 5, level: 'Hard',
    title: 'Design an offline-first app with sync and conflict resolution',
    concepts: ['system-design', 'offline', 'storage', 'sync'],
    verified: '2026-12-25',
    goal: 'The vineyard Steep Acre lies in a valley without a network. Odette, Casimir and Linnea walk along the rows with tablets all day and note what is pruned and which vines are sick. In the evening, all of it has to fit together. In the first version, two people had each counted 2 sick vines in row 7, and in the end it said 2. By the end of this guide you will be able to design an app that works for days without a network, say which changes can be put together by themselves, and make sure that nobody\'s work disappears in silence.',
    question: ['Design an app that works fully without a network: read, write, delete. Several people change the same data. As soon as there is a network, everything is put together. What happens if two have changed the same thing?'],
    ask: [
      'Why is a **service worker** not enough?',
      'What exactly is stored when somebody presses a button: the **result**, or what was **meant**?',
      'Two people have changed the same row. Which changes are a real **clash**, and which only look like one?',
      'A row was deleted. How does a tablet that was offline for a week **find out**?'
    ],
    plain: 'People work for hours without a connection, on the same data. How do you put everything together afterwards, so that all see the same and nothing gets lost without anybody noticing?',
    expects: [
      'That reading and writing always go to the **device**, also when there is a network.',
      'That changes wait in an **outbox** which survives a restart.',
      'That the rule for a clash depends on the **kind of data**.',
      'That deleting leaves a **mark**.',
      'That the user sees what is only on the **device** so far.'
    ],
    words: [
      ['Offline-first', 'The device is the normal place for reading and writing. The network only comes afterwards.'],
      ['Service worker', 'A script beside the page. It can answer requests, for instance with stored files.'],
      ['App shell', 'HTML, JavaScript and styles, without data. Enough for the app to open.'],
      ['IndexedDB', 'The database in the browser.'],
      ['Outbox', 'Changes that the server has not confirmed yet.'],
      ['Intention', 'What was meant: "2 more". Not what came out: "is now 5".'],
      ['Clash', 'Two changes that cannot both be true.'],
      ['Last one wins', 'The simplest rule: the later change counts. Often called LWW.'],
      ['Mark of deletion', 'The row stays with a note "gone". Often called a tombstone.'],
      ['Position', 'Up to which change of the server this device knows everything. Often called a cursor.'],
      ['CRDT', 'A kind of data that can always be put together, without a server that decides.'],
      ['Eviction', 'The browser deletes stored data because space is short, or because nobody came for a long time.']
    ],
    prereqs: [['browser-storage-options', 'where a browser can store something'], ['service-worker-caching-strategies', 'how the app opens without a network'], ['design-chat-app', 'numbers, repeats, outbox']],
    analogy: {
      title: 'three slates and one book',
      paras: [
        'Earlier there were no tablets at Steep Acre. In the morning, each of the three copied the page from the book in the cellar onto their slate. On it they did not write a new page. They wrote notes: "row 7: 2 more sick vines", "row 7: wall is loose". In the evening, Linnea entered one note after the other into the book.',
        'If Odette wrote "2 more" and Casimir "3 more", that made 5, and nobody had to talk about it. If they had both written "sick: 2" and "sick: 3" instead, nobody could have known the right number. Only with one kind of note did Linnea have to ask: "Odette says pruned, Casimir says sprayed. Which one is it?" She entered the later one, and wrote the question on the board.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 214', title: 'What a service worker does, and what it does not do',
        desc: 'Above, the service worker gives the files of the app from the cache, so the app opens. Below, the page reads and writes in IndexedDB. From there the outbox goes to the server when there is a network, and the news come back.',
        caption: 'The upper half is a finished recipe. The lower half is the **design**, and this guide is about it.',
        svg: `${B(14, 20, 120, 170, 'f-yellow', ['the page', 'd-bold d-small'])}${B(210, 20, 200, 60, 'f-blue', ['service worker', R], ['files of the app', S])}${A('M210 50 H138')}${T(174, 40, 'opens', S + ' d-mid')}${B(210, 110, 200, 80, 'f-green', ['IndexedDB', R], ['what the server said', S], ['my changes', S])}${A('M138 138 H206')}${A('M206 166 H138')}${T(172, 128, 'write', S + ' d-mid')}${T(172, 184, 'read', S + ' d-mid')}${B(570, 110, 136, 80, 'f-grey', ['server', R])}${L('M414 136 H562', 'd-line d-dash')}${L('M414 166 H562', 'd-line d-dash')}${T(490, 126, 'changes, one by one', S + ' d-mid')}${T(490, 186, 'news since 41', S + ' d-mid')}`
      },
      {
        id: 'meant', viewBox: '0 0 720 214', title: 'Row 7: Odette finds 2 sick vines, Casimir finds 2 others',
        desc: 'On the left the results are sent: is 2 and is 2. In the end, 2 stands there, wrong. On the right, what was meant is sent: 2 more and 2 more. In the end, 4 stands there.',
        caption: 'The nasty thing about the left side: both sent the **same** number, so it does not even look like a clash.',
        svg: `${T(170, 24, 'send the result', 'd-bold d-small d-mid')}${B(14, 38, 150, 40, 'f-yellow', ['sick = 2', M])}${B(180, 38, 150, 40, 'f-yellow', ['sick = 2', M])}${A('M90 78 L150 118')}${A('M254 78 L196 118')}${B(102, 122, 140, 44, 'f-red', ['2', 'd-mono d-bold'])}${T(172, 192, 'two vines are forgotten', 'd-bad d-small d-mid')}${T(550, 24, 'send what was meant', 'd-bold d-small d-mid')}${B(390, 38, 150, 40, 'f-yellow', ['2 more', M])}${B(556, 38, 150, 40, 'f-yellow', ['2 more', M])}${A('M466 78 L526 118', '-good')}${A('M630 78 L572 118', '-good')}${B(478, 122, 140, 44, 'f-green', ['4', 'd-mono d-bold'])}${T(548, 192, 'right', 'd-good d-small d-mid')}`
      },
      {
        id: 'broken', viewBox: '0 0 720 208', title: 'Leave out one rule: 1,000 weeks with bad network each',
        desc: 'As built, in 0 of 1,000 weeks a count is wrong. If repeats are not recognised, in 991. If the whole row is sent, in 1,000. If deleted rows really disappear, in 462, and in 54 weeks the devices show different rows for ever.',
        caption: 'Three devices, six rows, about 58 changes per week. "Wrong" means: the sum of the sick vines is not what the three have counted.',
        svg: [['as built', 0, 'f-green', '0 wrong'], ['repeats are not recognised', 991, 'f-red', '991 wrong'], ['the whole row is sent', 1000, 'f-red', '1,000 wrong'], ['deleted without a mark', 462, 'f-orange', '462 wrong, 54 differ for ever']].map(([n, v, k, t], i) => `${T(14, 40 + i * 48, n, R)}<rect class="${k}" x="230" y="${20 + i * 48}" width="${Math.max(4, v * .3)}" height="30" rx="5"/>${T(244 + v * .3, 40 + i * 48, t, 'd-bold d-small')}`).join('')
      },
      {
        id: 'asks', viewBox: '0 0 720 170', title: 'How often is a person asked?',
        desc: 'If one compares the version of the whole row, about 52 of 58 changes per week are reported as a clash. If one compares only the field that was changed, and only for choices, it is about 6.',
        caption: 'A warning that comes 52 times a week is clicked away. Then the six real ones are clicked away as well.',
        svg: `${T(14, 48, 'version of the row', 'd-bold d-small')}<rect class="f-red" x="230" y="26" width="372" height="36" rx="6"/>${T(612, 49, '52 per week', 'd-bold d-small')}${T(14, 112, 'the field, and only choices', 'd-bold d-small')}<rect class="f-green" x="230" y="90" width="43" height="36" rx="6"/>${T(284, 113, '6 per week', 'd-bold d-small')}${T(360, 158, 'of about 58 changes', S + ' d-mid')}`
      },
      {
        id: 'zombie', viewBox: '0 0 720 200', title: 'Row 12 was pulled out. Who knows about it?',
        desc: 'Above: the server really deletes the row. Casimir tablet asks for news and gets nothing, since a row that is gone cannot say anything. It stays on his tablet. Below: the row stays with a mark, with number 58. He asks for news since 41 and hears of it.',
        caption: 'Something that is not there cannot report itself. That is why deleting is also a **change** with a number.',
        svg: `${T(14, 26, 'really deleted', 'd-bold d-small')}${B(150, 12, 160, 44, 'f-none', ['(nothing)', S])}${A('M314 34 H430')}${T(372, 26, 'news: none', S + ' d-mid')}${B(434, 12, 272, 44, 'f-red', ['Casimir still sees row 12', R])}${T(14, 116, 'with a mark', 'd-bold d-small')}${B(150, 102, 160, 44, 'f-blue', ['58: row 12, gone', M])}${A('M314 124 H430', '-good')}${T(372, 116, 'news: 58', S + ' d-mid')}${B(434, 102, 272, 44, 'f-green', ['row 12 disappears', R])}${T(360, 184, 'the mark may go only when no tablet is that far behind any more', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 720 132', title: 'Row 7, one day, seen by Odette',
      desc: 'Seven frames with what the server last said, Odette own changes, her screen, and the real state on the server. 1: 1 sick vine everywhere. 2: offline, she adds 2, screen shows 3. 3: Casimir adds 3, the server has 4. 4: online, her change is sent, the server has 6, but the answer is lost. 5: she sends it again, the server recognises it, still 6. 6: she fetches the news, 6, and only then forgets her change. 7: all have 6.',
      svg: `<g class="step-frame" data-caption="Step 1: morning in the cellar, with a network. Row 7 has 1 sick vine. The tablet keeps what the server said.">${fr('1', '', '1', '1', 'everything is equal', 'd-dim', true)}</g>
        <g class="step-frame" data-caption="Step 2: up on the slope. Odette finds 2 more. Only the change is stored. What is on the screen is calculated: 1 and 2 more.">${fr('1', '2 more', '3', '1', 'nobody knows of it yet')}</g>
        <g class="step-frame" data-caption="Step 3: meanwhile, Casimir has found 3 others and was in the cellar already. On the server, there are 4. Odette sees 3. That is right for what she can know.">${fr('1', '2 more', '3', '4', 'both are at work in the same row')}</g>
        <g class="step-frame" data-caption="Step 4: Odette comes into the network. Her change goes to the server: 4 and 2 more is 6. But the answer gets lost on the way back.">${fr('1', '2 more', '3', '6', 'has it arrived? She cannot know', 'd-warn', true)}</g>
        <g class="step-frame" data-caption="Step 5: so the tablet sends the same change with the same id once more. The server recognises it and changes nothing. Without the id there would be 8 now.">${fr('1', '2 more', '3', '6', 'the same id: only confirmed', 'd-dim', true)}</g>
        <g class="step-frame" data-caption="Step 6: now the tablet first fetches the news, 6, and removes its change in the same moment. If it removed the change first, the screen would jump back to 1 for a moment.">${fr('6', '', '6', '6', 'both in one step', 'd-good', true)}</g>
        <g class="step-frame" data-caption="Step 7: and if the change had been a choice, for instance pruned instead of sprayed, the later one would count now, and on the board in the cellar there would be a question.">${fr('6', '', '6', '6', 'nobody had to be asked', 'd-good', true)}</g>`
    }],
    bigPicture: [
      'An app that shows a message when there is no network is not offline-first. Nor is one that opens without a network but cannot store anything. Offline-first turns the question around: the device is always the place where one reads and writes. The server is somebody one compares notes with from time to time. Then there is no "offline mode" at all, only a longer or shorter time since the last comparison.',
      { figure: 'layers' },
      'From this follows the simplest rule for storing. Keep **two** things: what the server last said, and what I have done since. What is on the screen is the first with the second on top, and is calculated each time. So one never has to ask whether a number on the screen is "mine" or "theirs".'
    ],
    stepsIntro: ['The engine below was built, about 50 lines for the tablet and 28 for the server, and has nine tests. One of them plays 300 weeks in which requests and answers get lost and apps restart. After that, 1,000 weeks each were played with one rule left out. All of this runs in Node. The part for IndexedDB was **not** tried out in a browser; that is said there again.'],
    steps: [
      {
        title: 'ask what can clash at all',
        body: [
          'How long are people offline: a tunnel, a day, three weeks? How many change the same thing? And the most important question: what do they change? At Steep Acre there are three kinds. The number of sick vines is **counted**. Notes are **added**. And the job of a row is **chosen**: open, pruned, tied, sprayed.',
          'Only the third kind can really clash. This little table saves more work than any library, so make it first, together with somebody who knows the job.',
          { table: { title: 'Which rule for which data?', head: ['Kind', 'What is sent', 'If two did it'], rows: [
            ['Counting', '"2 more"', 'Both count'],
            ['Adding', '"this note as well"', 'Both are there'],
            ['Choosing', '"pruned; it was open"', 'The later one counts, and it is reported'],
            ['Long text', 'Letters, with a CRDT', 'Both are there, possibly strange to read'],
            ['Money, stock', 'A request to the server', 'Cannot be decided offline']
          ] } }
        ]
      },
      {
        title: 'the app opens without a network',
        body: [
          'A service worker keeps the files of the app: HTML, JavaScript, styles, fonts. Files with a hash in the name are taken from the cache at once. This is the smaller half of the work, and it is described in `service-worker-caching-strategies`.',
          'What it does not do: it does not store what somebody types, it does not know about clashes, and it does not know that a request of yesterday morning still has to be sent. If somebody answers this question with "a service worker", they have made it possible that the app opens, and nothing else.'
        ]
      },
      {
        title: 'store what was meant',
        body: [
          { figure: 'meant' },
          'This is the most important decision in the design. "sick = 2" says what came out on **my** tablet. "2 more" says what I have done. Only the second one stays right if somebody else was there in the meantime.',
          'In the first version, the results were sent, and the server compared: if both are equal, nobody was in between. In the simulation, the sums were wrong in 273 of 300 weeks. The reason was exactly this case: two people found 2 vines each, both sent "2", and that looked like agreement.',
          'And only this one thing is written, into the outbox. If one also wrote the new row at the same time, both would have to be stored together, or a crash would leave half of it.'
        ]
      },
      {
        title: 'bring it to the server, one by one',
        body: [
          { stepper: 'day' },
          'One change after another, each with an id that was made on the device. If the answer gets lost, the same one goes out again. That is as in a chat, and the numbers show it just as clearly.',
          { figure: 'broken' },
          'When does the tablet try? When the app opens, when the page becomes visible, on the `online` event, and every half minute. There is Background Sync, with which the browser sends later although the page is closed. But it does not exist in all large browsers. So use it as an extra, and never rely on it.'
        ]
      },
      {
        title: 'a clash: decide, but say so',
        body: [
          'With a choice, the device also sends what it had seen: "pruned; it was open". If the server has "open" there, nobody was in between. If it has "sprayed", then it is a clash. The later one counts, and an entry goes on a list: Odette, row 7, it was sprayed. In the evening somebody looks through it.',
          { figure: 'asks' },
          'Do not compare the version of the whole row for this. Then each change in a row counts as a clash as soon as anybody has done anything there, even one\'s **own** change from a minute ago, for the second one in the outbox still carries the old version. In the simulation, that made 52 reports per week instead of 6.',
          { callout: { kind: 'warn', paras: ['"The last one wins" by the clock of the tablet is the worst rule. A tablet whose clock is an hour fast wins for a whole hour, against everybody. What counts is the order in which the server gets the changes.'] } }
        ]
      },
      {
        title: 'fetch the news, also about what is gone',
        body: [
          'Each change on the server gets the next number. The tablet asks: what is there since 41? It gets the rows that have changed, and the new position.',
          { figure: 'zombie' },
          'Deleted rows stay in the table with a mark. If one takes them away for good, the tablets never hear of it, and the row goes on living there. In 54 of 1,000 weeks, the devices then showed different things for ever. After perhaps 90 days one may clear up. Whoever was away longer gets the answer "please load everything anew", but keeps the outbox.',
          'And what if Odette deletes a row in which Casimir has worked since? Here the work wins. The row stays, and it is reported. The other way round, a day\'s work would be gone because of one press.'
        ]
      },
      {
        title: 'what can still go wrong on the device',
        body: [
          '**Signed out.** After three days the server answers 401. Keep the outbox, stop, and say: "Sign in to send 14 changes". Whoever empties the storage when signing out throws away three days. If somebody presses "Sign out", ask first.',
          '**Storage.** The browser may delete all data of a site when space is short. Safari does so as well if somebody did not touch the site for seven days of using the browser. `navigator.storage.persist()` asks for protection. It is a request, and the browser may refuse.',
          '**An old version.** In the outbox lies a change that was written with last week\'s version of the app. So each change carries the number of its format, and the server understands the old ones for as long as somebody may be offline.',
          'And show what is going on, always in the same place: "14 changes only on this device", "being sent", "all sent, 18:20". People trust an app like this only if they can see that.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, somebody will ask about CRDTs. They are right for a text on which several people type at the same time, and for apps without a server that everybody asks. Here there is a server, and it can decide the order. "2 more" and "this note as well" are, by the way, the same idea in small: changes that may come in any order. One does not need a library for it, only the right question to the people in the vineyard.',
      'If you have little time, say this one sentence: "I store changes and not states, and for each kind of data I say what happens if two of them meet." Then draw the two boxes, what the server said and what I have done. The rest of the design follows from them.'
    ],
    staffIntro: 'A staff-level answer adds four points: what must not work offline, how much data goes onto the device, how one changes the format, and how to find mistakes afterwards.',
    staffPoints: [
      { title: 'What does not belong offline', body: [
        'Some things cannot be decided alone: the last bottle of a vintage, a payment, a user name. Offline one can only write a **wish**: "please reserve 6 bottles". The screen has to say so: "requested", not "reserved".',
        { callout: { kind: 'staff', paras: ['Decide this for each action and write it down: works fully offline, works as a request, or needs the network. A table with these three columns is worth more to the team than a drawing of the sync engine. Most arguments in such a project are about exactly these lines.'] } }
      ] },
      { title: 'Not everything onto each device', body: [
        'Steep Acre has 200 rows, they fit everywhere. A company with 40,000 has to choose: this valley, this month. Then "what is new since 41?" gets more difficult, since a row can also **enter** the selection without having changed. And what is on a tablet can be lost with it. So load only what this person needs and may see, and think about what happens when somebody leaves the company.'
      ] },
      { title: 'The format changes, the tablets do not', body: [
        'A new field "irrigated" is added. Tablets with the old app do not know it. If they sent whole rows, they would delete it with each change. With changes per field, they leave it alone. That is one more reason for intentions. On the server, the rule is: only add, and remove something only when no change in the old format has come for 90 days.'
      ] },
      { title: 'Being able to look back', body: [
        'Keep all changes on the server, not only the result: who, when, what was meant, in which order it was applied. When Casimir says "my notes are gone", one can look. In most cases it turns out that they were never sent. For this, a second number helps: age of the oldest unsent change per device. If a tablet has reported nothing for five days, somebody should talk to its owner.'
      ] }
    ],
    walks: [
      { label: 'change.js: used by the device and the server', lang: 'js',
        code: `// Used by the device and by the server. A change says what was meant, not what came out.
export const empty = id => ({ id, job: 'open', sick: 0, notes: [] });

export function apply(row, op) {
  switch (op.kind) {
    case 'add':    return { ...row, gone: false, [op.field]: row[op.field] + op.amount };
    case 'append': return { ...row, gone: false, [op.field]: [...row[op.field], op.text] };
    case 'set':    return { ...row, gone: false, [op.field]: op.value };
    case 'delete': return { ...row, gone: true };
  }
}`,
        notes: ['Four kinds of change are enough. Because both sides use the same function, the screen shows beforehand what the server will do afterwards.'] },
      { label: 'device.js: the tablet', lang: 'js',
        code: `import { apply, empty } from './change.js';

// What has to survive: what the server last said, and what I have done since. IndexedDB.
export const emptyStore = () => ({ server: new Map(), upTo: 0, outbox: [] });

export function createDevice({ me, store, api, newId = () => crypto.randomUUID() }) {
  let syncing = false;

  // The screen = the last word of the server + my own changes on top. Never stored.
  const row = id => store.outbox.filter(op => op.row === id)
    .reduce(apply, store.server.get(id) ?? empty(id));

  function take({ rows, upTo }) {
    for (const r of rows) store.server.set(r.id, r);
    store.upTo = Math.max(store.upTo, upTo);
  }

  return {
    row,
    rows: () => [...new Set([...store.server.keys(), ...store.outbox.map(op => op.row)])]
      .map(row).filter(r => !r.gone),
    waiting: () => store.outbox.length,

    // Only one thing is written, so nothing can be half done.
    change(id, op) {
      const now = row(id);
      store.outbox.push({ ...op, id: newId(), by: me, row: id, from: now[op.field], seen: now.number ?? 0 });
    },

    async sync() {
      if (syncing) return 'busy';
      syncing = true;
      try {
        while (store.outbox.length) {
          const { status } = await api.push(store.outbox[0]);
          if (status === 401) return 'sign in';                     // keep everything
          if (status !== 200) return 'refused';
          const news = await api.pull(store.upTo);                  // first fetch the result,
          take(news);
          store.outbox.shift();                                     // then forget the change
        }
        take(await api.pull(store.upTo));
        return 'done';
      } catch {
        return 'offline';
      } finally {
        syncing = false;
      }
    },
  };
}`,
        notes: [
          '`row` is the heart of it. It is calculated and never stored. So a change that the server refuses can simply be taken out, and the screen is right again.',
          'In `sync`, the news are fetched first and then the change is removed. A test looks at the screen in between: it never jumps back.',
          'Any error leads to "offline", and everything stays as it is. The next try begins at the same place.'
        ] },
      { label: 'server.js: apply, number, report', lang: 'js',
        code: `import { apply, empty } from './change.js';

export function createServer() {
  const rows = new Map(), done = new Set(), toCheck = [];
  let number = 0;

  function take(op) {
    const row = rows.get(op.row) ?? empty(op.row);
    if (op.kind === 'delete' && row.number > op.seen && row.by !== op.by) {
      toCheck.push({ op, because: 'somebody has worked on it since' });   // the work wins
      return;
    }
    if (row.gone && op.kind !== 'delete') toCheck.push({ op, because: 'it was deleted' });
    if (op.kind === 'set' && row[op.field] !== op.from && row[op.field] !== op.value) {
      toCheck.push({ op, because: 'it was ' + row[op.field] });           // the later one wins,
    }                                                                     // but never in silence
    rows.set(op.row, { ...apply(row, op), by: op.by, number: ++number });
  }

  return {
    push(op) {
      if (!done.has(op.id)) { take(op); done.add(op.id); }                // twice: only once
    },
    // Deleted rows stay as a mark. Otherwise nobody would hear that they are gone.
    pull: after => ({ rows: [...rows.values()].filter(r => r.number > after), upTo: number }),
    rows, toCheck,
  };
}`,
        notes: [
          'Only a choice can clash. For it, the field is compared with what the device had seen.',
          'In a real database, applying the change and remembering the id belong into **one** transaction. And the number must come from a locked row, as in `design-chat-app`.'
        ] },
      { label: 'db.js: storing it in IndexedDB', lang: 'js',
        code: `const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const finished = tx => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onabort = () => no(tx.error); });

// Resolves when the transaction is finished. Only then may the page say "saved".
export async function addChange(db, op) {
  const tx = db.transaction('outbox', 'readwrite');
  const place = ask(tx.objectStore('outbox').add(op));       // the key counts up: 1, 2, 3
  await finished(tx);
  return place;
}

// The news from the server, and "this change is done": together or not at all.
export async function confirm(db, { rows, upTo }, place) {
  const tx = db.transaction(['rows', 'outbox', 'meta'], 'readwrite');
  try {
    rows.forEach(r => tx.objectStore('rows').put(r));
    tx.objectStore('meta').put(upTo, 'upTo');
    if (place !== undefined) tx.objectStore('outbox').delete(place);
  } catch (error) {
    tx.abort();                                              // otherwise half of it would be saved
    throw error;
  }
  await finished(tx);
}`,
        notes: [
          'This part was checked only for its syntax and against the documentation. It was **not** run in a browser.',
          'The `catch` is needed: if `put` throws because a row has no id, the transaction goes on by itself and stores what was put in before.',
          '`complete` means: handed over to the operating system. If the power fails in the next moment, the last change can be missing.'
        ] },
      { label: '1,000 simulated weeks for each version', lang: 'text',
        code: `3 devices, 6 rows, about 58 changes per week, 15 % of the requests
and 15 % of the answers get lost, apps restart

                                 sums wrong   notes wrong   differ   reports
as built                              0            0           0      5,664
repeats not recognised              991          989           0      6,443
deleted without a mark              462          493          54      4,991
the whole row is sent             1,000        1,000           0      5,326
compares the version of the row       0            0           0     51,949

first version, results instead of intentions: 273 of 300 weeks wrong`,
        notes: ['In all broken versions except one, the devices **agree** in the end. They agree on something wrong. So a test that only asks "are all equal?" finds hardly anything. Count what the people have done, and compare with that.'] }
    ],
    demos: [
      {
        title: 'Two tablets in the vineyard',
        intro: 'Both see row 7. Switch the network off, let both of them change something, and switch it on again.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="of-on" checked> network</label><label>Send <select class="of-how"><option value="meant">what was meant</option><option value="result">the result</option></select></label><button type="button" class="of-new">Begin anew</button></div>
          <div class="demo-stage"><div class="of-two"></div><p class="of-srv"></p><ul class="of-board" aria-label="To look at"></ul></div><p class="demo-readout of-read" aria-live="polite"></p>`,
        css: '.of-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.of-two section{border:1px solid var(--line);border-radius:10px;padding:10px;display:grid;gap:8px;align-content:start}.of-two h4{margin:0}.of-two p{margin:0;font-size:14px}.of-srv{font-family:ui-monospace,monospace;font-size:14px}.of-board{margin:0;padding-left:18px;font-size:14px;min-height:24px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let server, devs, board, on, said, real;
          const apply = (r, o) => o.f === 'sick' ? { ...r, sick: o.is !== undefined ? o.is : r.sick + o.add } : { ...r, job: o.job }, see = d => d.out.reduce(apply, d.srv);
          function begin() { server = { job: 'open', sick: 1 }; real = 1; board = []; said = ''; devs = ['Odette', 'Casimir'].map(n => ({ n, srv: { ...server }, out: [] })); paint(); G.put($('.of-read'), 'Row 7 is open and has 1 sick vine.'); }
          function sync() { const sent = devs.reduce((a, d) => a + d.out.length, 0); for (const d of devs) { for (const o of d.out) { if (o.f === 'job' && server.job !== o.from && server.job !== o.job) board.push(`${d.n} says ${o.job}, but it was ${server.job}. Which one is right?`); server = apply(server, o); } d.out = []; } for (const d of devs) d.srv = { ...server }; return sent; }
          function change(d, o) { const now = see(d); if (o.f === 'sick') { real += o.add; if ($('.of-how').value === 'result') o = { f: 'sick', is: now.sick + o.add }; } else o.from = now.job; d.out.push(o); on = $('.of-on').checked; if (on) sync(); paint(); G.put($('.of-read'), on ? 'Sent at once, and both see it.' : `Only on the tablet of ${d.n}. ${d.out.length} waiting.`); }
          function paint() { G.put($('.of-two'), devs.map(d => { const r = see(d), btn = (t, o) => { const b = G.el('button', { type: 'button', 'aria-label': `${d.n}: ${t}` }, t); b.addEventListener('click', () => change(d, { ...o })); return b; }; return G.el('section', { 'aria-label': d.n }, [G.el('h4', {}, d.n), G.el('p', {}, `Row 7: ${r.job}, ${r.sick} sick`), G.el('p', {}, d.out.length ? `${d.out.length} only on this device` : 'all sent'), G.el('div', {}, [btn('2 more sick', { f: 'sick', add: 2 }), ' ', btn('pruned', { f: 'job', job: 'pruned' }), ' ', btn('sprayed', { f: 'job', job: 'sprayed' })])]); })); G.put($('.of-srv'), `server: ${server.job}, ${server.sick} sick (really found: ${real})`); G.put($('.of-board'), board.map(t => G.el('li', {}, t))); }
          $('.of-on').addEventListener('change', () => { if (!$('.of-on').checked) return G.put($('.of-read'), 'No network. Everything goes on working.'); const n = sync(); paint(); G.put($('.of-read'), `${n} changes sent. ` + (server.sick === real ? 'The count is right.' : `Wrong: ${real - server.sick} vines are forgotten.`)); });
          $('.of-new').addEventListener('click', () => { $('.of-on').checked = true; begin(); }); begin();
        },
        read: 'Network off, each finds 2 more, network on: 5. The same with "the result": 3. Then try pruned against sprayed.'
      },
      {
        title: 'Which rule for which change?',
        intro: 'Two people change row 7 while offline. Odette is in the network first, Casimir second. Compare what is left.',
        markup: `<div class="demo-controls"><label>What do they change? <select class="ru-what"><option value="count">both count: 2 more, 3 more</option><option value="fields">Odette the job, Casimir a note</option><option value="notes">each one adds a note</option><option value="job">pruned against sprayed</option></select></label></div>
          <div class="demo-stage"><table class="ru-t"><thead><tr><th scope="col">Rule</th><th scope="col">Result</th><th scope="col">Lost</th></tr></thead><tbody class="ru-b"></tbody></table></div><p class="demo-readout ru-read" aria-live="polite"></p>`,
        css: '.ru-t{width:100%;border-collapse:collapse;font-size:14px}.ru-t th,.ru-t td{text-align:left;padding:8px;border-bottom:1px solid var(--line);vertical-align:top}',
        js(root, G) {
          const $ = s => root.querySelector(s), D = {
            count: [['1 + 3 = 4', '2 vines'], ['4', '2 vines'], ['1 + 2 + 3 = 6', 'nothing'], 'Counting is only right with what was meant.'],
            fields: [['open, "fox hole"', 'the job of Odette'], ['pruned, "fox hole"', 'nothing'], ['pruned, "fox hole"', 'nothing'], 'If one looks at each field by itself, this is no clash at all.'],
            notes: [['"fox hole"', 'the note of Odette'], ['"fox hole"', 'the note of Odette'], ['"wall is loose", "fox hole"', 'nothing'], 'Two notes are two notes. Only whoever sends the whole text makes a clash of it.'],
            job: [['sprayed', '"pruned", in silence'], ['sprayed', '"pruned", in silence'], ['sprayed, and a question on the board', 'nothing in silence'], 'No rule can know what is right here. But it can say that there is something to decide.'] };
          const names = ['the whole row, the last one wins', 'per field, the last one wins', 'what was meant, choices are reported'];
          function show() { const d = D[$('.ru-what').value]; G.put($('.ru-b'), names.map((n, i) => G.el('tr', {}, [G.el('td', {}, n), G.el('td', {}, d[i][0]), G.el('td', {}, d[i][1])]))); G.put($('.ru-read'), d[3]); }
          $('.ru-what').addEventListener('change', show); show();
        },
        read: 'Row 7 has 1 sick vine at the beginning. The third line is what is built in this guide.'
      }
    ],
    mistakes: [
      { wrong: '"We have a service worker, so we are offline-first."', right: 'It lets the app open. Writing, sending and clashes are the real work.' },
      { wrong: 'Sending the result: "sick = 2".', right: 'Two people who both found 2 give 2. Send what was meant: "2 more".' },
      { wrong: 'Sending the whole row.', right: 'It overwrites what others have done in other fields. In 1,000 of 1,000 weeks something was wrong.' },
      { wrong: 'Comparing the version of the whole row.', right: '52 reports per week instead of 6, many of them against one\'s own change.' },
      { wrong: 'Deleting rows for good.', right: 'Tablets that were offline never hear of it. Leave a mark with a number.' },
      { wrong: 'Emptying the storage at 401 or when signing out.', right: 'The unsent work is in there. Keep it, and ask.' },
      { wrong: 'Testing only whether all devices agree in the end.', right: 'They also agree on something wrong. Count what the people did.' }
    ],
    say: [
      'Offline-first means for me: the device is always the place where one reads and writes. I store two things in IndexedDB, what the server last said, and what I have done since. The screen is calculated from both. So there is no offline mode, only a time since the last comparison.',
      'In the outbox I store what was meant and not what came out: "2 more", "this note as well". Such changes can be put together in any order. Only with a choice, such as pruned or sprayed, can two really clash. Then the later one counts, by the order on the server and not by a clock, and it goes on a list.',
      'Each change has an id from the device, so that a repeat is recognised. They go out one by one. First I fetch the news, then I remove the change, both in one transaction, so that the screen never jumps back.',
      'The server numbers all changes, and the device asks for what is new since its position. Deleting leaves a mark. At 401 nothing is thrown away. And in one place it always says how many changes are only on this device.'
    ],
    follow: [
      ['When would you use a CRDT after all?', 'When several people work on the same **text** or the same drawing and each wants to see their letters at once, or when there is no server which everybody asks. A library such as Yjs then does the putting together. The price is more data per letter, a format that one cannot read by looking, and results that are free of clashes but not always sensible: two people correct the same word, and both corrections are in there.'],
      ['The browser has deleted everything. What now?', 'What had been sent is loaded from the server again. What was only in the outbox is gone, and there is no way to get it back. So I shorten the time in which this can happen: ask for persistent storage, send as soon as there is a network, and after a day without sending say so clearly. For people who are regularly offline for days, I would talk about an installed app, since it has more secure storage.'],
      ['Two tabs are open. Which one sends?', 'Only one. With `navigator.locks.request("sync", ...)` one tab gets the task, and the others wait. If it is closed, the next one takes over. The other tabs hear through a `BroadcastChannel` that something has changed, and read it anew from IndexedDB. Without the lock, the id would prevent damage, but everything would be sent several times.'],
      ['How do you send photos?', 'Separately. The change says "photo 4711 belongs to row 7", and the file lies in its own store. Small changes go first, photos afterwards, in parts, and if the user wants it, only in the Wi-Fi. The others see the entry at once with a placeholder. Otherwise three photos of 5 MB each block 14 small changes that would have been through in a second.'],
      ['Would you build the engine yourself?', 'I would have a look first. There are finished engines that keep a part of the database on the device, and they save months. But I would still answer the question about the kinds of data myself, because no product knows that sick vines are counted. In an interview I say both: which engine I would look at, and which rules I would give it.']
    ],
    quiz: [
      ['Which two things are stored on the device?', 'What the server last said, and my own changes since then.'],
      ['Odette and Casimir each find 2 sick vines. Why does "sick = 2" not even look like a clash?', 'Both sent the same number. It looks like agreement.'],
      ['Which kind of change can really clash?', 'A choice, such as pruned or sprayed.'],
      ['Why are the news fetched first and the change removed only then?', 'Otherwise the screen jumps back to the old value for a moment.'],
      ['Why does a row need a mark when it is deleted?', 'A tablet asks for changes. Something that is gone does not turn up there.'],
      ['Why is the version of the row a bad test for clashes?', 'Any other change in it counts, even my own from a minute ago.'],
      ['All three devices show the same in the end. Is the sync engine right?', 'Not necessarily. They can also agree on something wrong.']
    ],
    takeaways: [
      'The device is the normal place, not the exception.',
      'What the server said + what I did = the screen.',
      'Store what was meant, not what came out.',
      'One rule for each kind of data.',
      'Later wins only by the order on the server.',
      'No clash is decided in silence.',
      'Deleting is a change as well.',
      'Show what is only on this device.'
    ],
    related: ['design-chat-app', 'browser-storage-options', 'service-worker-caching-strategies', 'form-autosave-drafts-conflicts', 'design-collaborative-editor'],
    staff: [
      'For each action: fully offline, as a request, or only online.',
      'Load only the part that this person needs and may see.',
      'The server understands old changes for 90 days.',
      'Keep all changes, and the age of the oldest unsent one.'
    ],
    sources: [
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
      ['MDN: Using IndexedDB', 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB'],
      ['MDN: Background Synchronization API', 'https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API'],
      ['MDN: Service Worker API', 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['Ink & Switch: Local-first software', 'https://www.inkandswitch.com/essay/local-first/'],
      ['Yjs documentation', 'https://docs.yjs.dev/']
    ],
    portal: {
      good: [
        'The device stores two things: the last word of the server and an outbox of intentions ("2 more", not "is 5"). The screen is computed from both. In 1,000 simulated weeks sending whole rows gave wrong sums every time; intentions never did.',
        'Only choices can clash: compare the changed field with what the device had seen, let the later one by server order win, and report it. Deletes leave a numbered mark. Fetch the news and drop the change in one transaction, keep the outbox at 401.'
      ],
      code: { lang: 'js', tags: ['offline', 'sync', 'conflicts', 'IndexedDB'], src: "// the screen is never stored: last word of the server + my own changes\nconst row = id => outbox.filter(op => op.row === id).reduce(apply, server.get(id) ?? empty(id));\n\nfunction apply(row, op) {                    // same function on device and server\n  if (op.kind === 'add')    return { ...row, [op.field]: row[op.field] + op.amount };\n  if (op.kind === 'append') return { ...row, [op.field]: [...row[op.field], op.text] };\n  if (op.kind === 'set')    return { ...row, [op.field]: op.value };   // the only one that can clash\n  if (op.kind === 'delete') return { ...row, gone: true };\n}" }
    }
  });
})();
