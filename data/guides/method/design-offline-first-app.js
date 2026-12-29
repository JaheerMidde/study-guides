(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-offline-first-app', {
    schema: 3,
    id: 'design-offline-first-app',
    track: 'method',
    order: 5,
    level: 'Hard',
    title: 'Design an offline-first app with sync and conflict resolution',
    concepts: ['system-design', 'offline', 'storage', 'sync'],
    verified: '2026-12-29',
    goal: 'After this guide you can design an app that works without network exactly as with it, and that brings together the changes of several people without losing any.',
    ask: ['Who works without network, and for how long?', 'Do several people change the same things?', 'What must never get lost?', 'Are there large files such as photos?'],
    plain: 'Somebody counts goods in a cellar, without network. They enter 40 rows, and upstairs everything should reach the server. "We have a service worker, so it works offline." It does **open**. But where do the 40 rows go? What if a colleague has changed the same row meanwhile? And if the server says "please sign in again", are they gone?',
    start: {
      know: 'You know IndexedDB as a storage in the browser, and what a service worker does.',
      need: 'Turn it round: the app **always** reads from the device and writes to the device, even with a good network. The network only compares both sides in the background. The device stores two things: what the server said last, and what you have done since.'
    },
    words: [
      ['Offline-first', 'The device is the first place for reading and writing.'], ['Service worker', 'A script that lets the page open without network.'], ['IndexedDB', 'A database in the browser.'], ['Outbox', 'Changes that the server does not know yet.'], ['Intention', 'What was meant: "2 more", not "now 5".'], ['Conflict', 'Two changes that cannot both apply.'], ['Tombstone', 'A mark that something was deleted.'], ['Position', 'Up to which change the device knows everything.'], ['CRDT', 'A data type that merges changes by itself.'], ['Eviction', 'The browser deletes stored data to make room.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['What can clash at all?', 'Open without network.', 'Store what was meant.', 'Send, one after the other.', 'Fetch the news.', 'Conflicts, and what can still get lost.'] }
    ],
    lesson: [
      {
        title: 'What can clash at all?',
        body: [
          { word: ['Offline-first', 'Before you think of algorithms, go through the data. For most of it there is no problem:'] },
          { table: { title: 'Kinds of data', head: ['Kind', 'Example', 'Can it clash?'], rows: [
            ['only one person changes it', 'own notes', 'no'],
            ['only adding', 'comments, photos', 'no, keep both'],
            ['counting', '2 pens taken out', 'no, add both'],
            ['choosing', 'status "open" or "done"', '**yes**']
          ] } },
          { word: ['CRDT', 'Often this name is dropped at once. It is good when several people write in the **same text**. For forms and lists it is usually too much.'] },
          { think: { q: 'With what must you **not** decide on the device alone?', a: 'With things that are limited: the last seat, money. Then the app can only say "wished for", and the server confirms it later.' } }
        ]
      },
      {
        title: 'Open without network',
        body: [
          { word: ['Service worker', 'It stores HTML, CSS and JavaScript of the app at the first visit, and gives them out itself after that. So the app opens in the cellar. That is **all** it does here.'] },
          { word: ['IndexedDB', 'The data lies in the database of the browser. The screen is always calculated from it, never directly from an answer of the server.'] },
          'So there is no "offline mode" to be built. There is only one way, and it works everywhere.',
          { think: { q: 'Why is this also quicker with a good network?', a: 'The screen does not wait for the server. Reading from the device takes a few milliseconds.' } }
        ]
      },
      {
        title: 'What does the person need to see?',
        body: [
          'Offline-first is not only technology. Without a network, **uncertainty** is the largest problem: "Is it saved? Do the others see it? Can I close the laptop?"',
          { table: { title: 'What does the page show?', head: ['Situation', 'Good', 'Bad'], rows: [
            ['no network', 'small line: "Offline. You can go on working."', 'a red box over the whole page'],
            ['a changed row', 'a small clock sign next to it, "not sent yet"', 'nothing'],
            ['three changes are waiting', '"3 changes are waiting" at a fixed place', 'only a turning wheel'],
            ['network is back', 'the signs disappear quietly', 'a message for each change'],
            ['a change was refused', 'at the row: what, why, and a button', 'a message that disappears after 5 seconds']
          ] } },
          'Never lock the page. Whoever is offline can still read, search and write. Only a few things really need the network. Say this at the button itself: "Paying needs a connection".',
          'How do you find out whether there is a network? `navigator.onLine` is not reliable. `false` is right, but `true` only means "connected to **something**", perhaps to a hotel whose login page blocks everything.',
          { play: { id: 'online', title: 'Try it: believe your own requests', task: 'In which line does `navigator.onLine` alone mislead?', js: "let state = 'online', failed = 0;\nfunction report(result, browserSays) {\n  if (browserSays === false) { state = 'offline'; failed = 3; }      // if the browser says \"no\", it is right\n  else if (result === 'ok') { state = 'online'; failed = 0; }        // something has really worked\n  else if (++failed >= 2) state = 'offline';                         // twice in a row nothing: do not believe it\n  console.log('request:', String(result).padEnd(5), '| onLine:', String(browserSays).padEnd(5), '->', state);\n}\nreport('ok', true);\nreport('fail', true);          // once can happen\nreport('fail', true);          // the hotel network: connected, but nothing gets through\nreport(null, false);\nreport('ok', true);" } },
          { think: { q: 'Do you need a button "Synchronise now"?', a: 'Technically no, it happens by itself. But many people feel safer with it. It also helps when a pause between two attempts is long at the moment.' } }
        ]
      },
      {
        title: 'Store what was meant',
        body: [
          'Three pens lie there. Asha takes out one, Ravi takes out one, both without network. Asha\'s device sends "now 2", and Ravi\'s too. In the end 2 stands there, but there is only 1.',
          { word: ['Intention', 'So do not store the **result**, but what was **meant**: "1 less". Two such changes can be carried out in any order.'] },
          { play: { id: 'meant', title: 'Try it: result or intention', js: "function apply(row, c) {\n  if (c.kind === 'set') return { ...row, [c.field]: c.value };\n  if (c.kind === 'add') return { ...row, [c.field]: row[c.field] + c.by };\n  if (c.kind === 'append') return { ...row, [c.field]: [...row[c.field], c.text] };\n}\nconst server = { pens: 3, notes: [] };\nconst results = [{ kind: 'set', field: 'pens', value: 2 }, { kind: 'set', field: 'pens', value: 2 }];\nconst meant = [{ kind: 'add', field: 'pens', by: -1 }, { kind: 'add', field: 'pens', by: -1 }];\nconsole.log('results:   ', results.reduce(apply, server));\nconsole.log('intentions:', meant.reduce(apply, server));", task: 'Add two notes from two people. Which kind do you use so that both are kept?' } },
          { word: ['Outbox', 'These changes go into the outbox in IndexedDB. The screen shows the last word of the server **plus** the outbox:'] },
          { code: { label: 'The screen', lang: 'js', src: "const shown = outbox.filter(c => c.row === id).reduce(apply, fromServer.get(id));" } },
          { think: { q: 'Why keep the state of the server separately and not simply overwrite it?', a: 'When news comes from the server, one can replace the lower part and lay one\'s own changes over it again. Otherwise nobody knows any more what belongs to whom.' } }
        ]
      },
      {
        title: 'Send, one after the other',
        body: [
          'If the network is there, send the outbox: the oldest first, one after the other. Each change has an id of its own, given on the device. If an answer gets lost, it is sent again, and the server recognises the id.',
          'What do you do with each answer?',
          { table: { title: 'Answers of the server', head: ['Answer', 'What to do'], rows: [
            ['accepted', 'fetch the news, then take it out of the outbox'],
            ['no network, 500', 'leave it, try later'],
            ['401, signed out', '**leave it**, ask to sign in'],
            ['400, never possible', 'set it aside and tell the person']
          ] } },
          { play: { id: 'answers', title: 'Try it: nothing gets lost', js: "const outbox = ['a', 'b', 'c', 'd'], aside = [];\nconst server = { a: 200, b: 400, c: 401, d: 200 };\nfunction flush() {\n  while (outbox.length) {\n    const c = outbox[0], status = server[c];\n    if (status === 200) outbox.shift();\n    else if (status === 400) aside.push(outbox.shift());          // never possible: do not block the others\n    else return 'stopped at ' + c + ' with ' + status;\n  }\n  return 'all sent';\n}\nconsole.log(flush(), '| outbox', outbox, '| aside', aside);\nserver.c = 200;                                            // signed in again\nconsole.log(flush(), '| outbox', outbox, '| aside', aside);", task: 'What would happen if 400 also only stopped?' } },
          { think: { q: 'With two open tabs, both would send. How do you prevent that?', a: 'With `navigator.locks.request("sync", …)`: only one gets the lock, the others wait. The id would prevent damage, but everything would be sent twice.' } }
        ]
      },
      {
        title: 'Fetch the news',
        body: [
          { word: ['Position', 'The server numbers **all** changes: 1, 2, 3 … The device remembers up to where it knows everything, and asks: "What is new since 41?"'] },
          { word: ['Tombstone', 'And if a row was deleted? Then it is simply no longer there, and nobody could tell the device. So the server leaves a mark: "row 7 deleted", with a number like any other change.'] },
          { stepper: 'news' },
          'One detail against flickering: when your own change has been accepted, it is in the outbox **and** comes back in the news. So put the news in and take the change out in **one** transaction. Otherwise "1 less" briefly counts twice, or not at all.',
          { think: { q: 'How long does the server keep the tombstones?', a: 'For example 90 days. Whoever was away longer has to load everything anew. The outbox stays nevertheless and is sent first.' } }
        ]
      },
      {
        title: 'Conflicts, and what can still get lost',
        body: [
          { word: ['Conflict', 'Only with choices: Asha sets "done", Ravi sets "blocked", and neither knew of the other. Each change says what the device had seen before. If this is no longer the current value, it is a conflict.'] },
          { play: { id: 'clash', title: 'Try it: conflict or not', js: "const row = { status: 'open', place: 'A1' };\nfunction change(who, field, saw, value) {\n  const clash = row[field] !== saw && row[field] !== value;\n  console.log(who, field + ':', row[field], '->', value, clash ? '  CONFLICT, tell both' : '');\n  row[field] = value;\n}\nchange('Asha', 'status', 'open', 'done');\nchange('Ravi', 'place', 'A1', 'B2');                  // another field: fine\nchange('Meena', 'status', 'open', 'blocked');         // has not seen \"done\"\nconsole.log(row);", task: 'If one compared the whole row instead of the field: how many conflicts would there be?' } },
          'A simple rule is enough: the one that reaches the server **later** counts, and the other person is told. Do not ask in the middle of the work, and never decide by the clock of the device.',
          { word: ['Eviction', 'And the device itself: browsers may delete stored data, Safari for example after seven days without a visit. So ask for `navigator.storage.persist()`, and always show how much has not been sent: "3 changes only on this device".'] },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'Somebody presses "Sign out" with 3 unsent changes. What do you do?', a: 'Tell them and offer to send first. If they sign out nevertheless, keep the changes locked for this account. Never simply empty the storage.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When a CRDT after all', body: [
        'If several people type in the same text, or draw on the same picture. Yjs and Automerge are finished libraries. The price: more data, and it is harder to say what has happened.'
      ] },
      { title: 'Photos', body: [
        'Into a store of their own. First send the small changes, then the photos, in pieces, and if wished only over Wi-Fi. Until then the others see a placeholder.'
      ] },
      { title: 'New versions of the app', body: [
        'In the outbox there may be changes in the old form. So write a version into each one, and let the server understand the old form for a while.'
      ] },
      { title: 'Finished tools', body: [
        'PowerSync, ElectricSQL, Replicache and others do large parts of this. First know what can clash in your app, then choose. In an interview, name one and explain what it does inside.'
      ] }
    ],
    walk: [
      'The client, without a screen and without a real database:',
      { code: { label: 'offline.js', lang: 'js', src: "export function apply(row, c) {                          // the same function on device and server\n  switch (c.kind) {\n    case 'set': return { ...row, [c.field]: c.value };\n    case 'add': return { ...row, [c.field]: (row[c.field] ?? 0) + c.by };\n    case 'append': return { ...row, [c.field]: [...(row[c.field] ?? []), c.text] };\n    case 'delete': return { ...row, gone: true };\n  }\n}\n\nexport function createClient({ send, newsSince }) {\n  const db = { rows: new Map(), outbox: [], position: 0, aside: [] };       // in reality: IndexedDB\n  let busy = null;\n  const shown = id => db.outbox.filter(c => c.row === id).reduce(apply, db.rows.get(id) ?? {});\n\n  async function pull(done) {\n    const news = await newsSince(db.position);\n    // from here on: ONE transaction\n    for (const n of news) { db.rows.set(n.row, n.value); db.position = n.number; }   // deleted: value has gone: true\n    if (done) db.outbox = db.outbox.filter(c => c.id !== done);\n  }\n  async function run() {\n    await pull();\n    while (db.outbox.length > 0) {\n      const c = db.outbox[0];\n      const { status } = await send(c);                  // no network: throws, everything stays\n      if (status === 401) return 'sign in';              // everything stays\n      if (status === 400) { db.aside.push(c); db.outbox.shift(); continue; }\n      await pull(c.id);                                  // first the news, then remove\n    }\n    return 'done';\n  }\n  return {\n    change(row, c) {\n      const saw = c.kind === 'set' ? shown(row)[c.field] : undefined;\n      db.outbox.push({ ...c, row, saw, id: crypto.randomUUID() });\n    },\n    sync() { busy ??= run().catch(() => 'no network').finally(() => { busy = null; }); return busy; },\n    shown,\n    list: () => [...new Set([...db.rows.keys(), ...db.outbox.map(c => c.row)])].filter(id => !shown(id).gone),\n    unsent: () => db.outbox.length,\n    aside: () => db.aside,\n  };\n}" } },
      'And the server, reduced to the rules:',
      { code: { label: 'server.js', lang: 'js', src: "export function createServer() {\n  const rows = new Map(), seen = new Set(), log = [], conflicts = [];\n  return {\n    receive(c) {\n      if (seen.has(c.id)) return { status: 200 };                    // known: a repeat\n      const old = rows.get(c.row) ?? {};\n      if (c.kind === 'set' && old[c.field] !== c.saw && old[c.field] !== c.value) {\n        conflicts.push({ row: c.row, field: c.field, was: old[c.field], now: c.value });\n      }\n      seen.add(c.id);\n      rows.set(c.row, apply(old, c));\n      log.push({ number: log.length + 1, row: c.row, value: rows.get(c.row) });\n      return { status: 200 };\n    },\n    since: position => log.slice(position),\n    rows, conflicts,\n  };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['reduce(apply, db.rows.get(id))', 'The screen: server plus outbox.'],
        ['status === 401: return', 'Nothing is thrown away.'],
        ['pull(c.id)', 'Put the news in and take one\'s own out together.'],
        ['old[c.field] !== c.saw', 'A conflict per field, not per row.']
      ] } }
    ],
    mistakes: [
      { wrong: '"We have a service worker, so we are offline-first."', right: 'It only lets the app open. Writing and comparing is the real work.' },
      { wrong: 'Sending the result: "pens = 2".', right: 'Send what was meant: "1 less".' },
      { wrong: 'Deleting rows without a trace.', right: 'A tombstone with a number.' },
      { wrong: 'Emptying everything at 401 or when signing out.', right: 'Keep the outbox and say so.' },
      { wrong: 'The clock of the device decides who wins.', right: 'The order in which the server gets it.' }
    ],
    say: [
      'Offline-first means: the device is always the place where one reads and writes. There I store the last word of the server and an outbox with my own changes. The screen is calculated from both.',
      'In the outbox lies what was meant, "1 less", and not the result. Such changes can be put together in any order. Only with choices can two really clash.',
      'I send one after the other, each with its own id, so that a repeat is recognised. The server numbers all changes, and the device asks for everything since its position. Deleting leaves a mark.',
      'With a conflict, the later one at the server counts, and the other person is told. At 401 nothing is thrown away. The app always shows how much is only on this device.'
    ],
    follow: [
      ['How do you show the state to the person?', 'Quietly: "Compared 5 minutes ago" and "3 changes only on this device". A red bar for missing network is not necessary, since everything works.'],
      ['When does it compare?', 'After each change, when the network returns, when the page becomes visible, and every few minutes. Background Sync only exists in some browsers, so it is an extra.'],
      ['How do you test it?', 'Three pretended devices, chance, and a network that loses answers. After a thousand rounds all must be equal **and** the sums must fit what the people did. Only "all are equal" would also be true if all were wrong.'],
      ['How does somebody new get the first data?', 'As one packet with a position: "This is the state at number 9,120". After that only the news. Load only what this person needs.'],
      ['How do you notice that there is no network?', '`navigator.onLine === false` is reliable, `true` is not. So I go by my own requests: two failures in a row mean offline, one success means online.']
    ],
    quiz: [
      ['What are the two things on the device?', 'The last word of the server and the outbox.'],
      ['What does the service worker do?', 'It lets the app open without network.'],
      ['Why "1 less" and not "now 2"?', 'So changes of several people can be added.'],
      ['What is a tombstone for?', 'So that other devices learn of the deletion.'],
      ['When is something a conflict?', 'If the field no longer has the value that the device had seen.'],
      ['What happens at 401?', 'The outbox stays, and the person signs in again.'],
      ['`navigator.onLine` is `true`. Is there internet?', 'Not certain. There is only some connection, perhaps without a way out.']
    ],
    takeaways: [
      'Always read and write on the device.',
      'Store what was meant.',
      'Server plus outbox is the screen.',
      'Deleting leaves a mark.',
      'Unsent work is never thrown away.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 190', title: 'Two things on the device',
        desc: 'Server state plus outbox gives screen; sync with server in background.',
        caption: 'The screen never asks the server. Only the two boxes in the middle talk to it.',
        svg: `${B(4, 62, 88, 60, 'f-green', 'screen')}${A('M136 46 L96 78')}${A('M136 140 L96 108')}${B(140, 10, 118, 62, 'f-grey', 'from server', 'pens: 3')}${B(140, 114, 118, 62, 'f-yellow', 'outbox', '1 less')}${B(290, 62, 66, 60, 'f-blue', 'server')}${A('M288 72 L262 48')}${A('M262 140 L288 114')}${T(200, 98, 'both on the device', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'news', viewBox: '0 0 360 170', title: 'What is new since 41?',
        desc: 'Server log 41..44; device at 41; gets 42 43 44 with delete; at 44.',
        svg: frames([[41, ['A: open', 'B: open', 'C: open'], 'The device knows everything up to 41.'], [41, ['A: open', 'B: open', 'C: open'], 'Meanwhile on the server: 42 A done, 43 B deleted, 44 A blocked. The device asks for everything since 41.'], [44, ['A: blocked', '', 'C: open'], 'It carries out all three. B disappears because there is a mark. Now it is at 44.']].map(([n, rows, t], i) => [t, `${T(60, 16, 'device: ' + n, 'd-bold d-mid')}${rows.map((r, k) => r ? B(6, 28 + k * 46, 110, 38, 'f-blue', r) : `<rect class="f-grey d-dash" x="6" y="${28 + k * 46}" width="110" height="38" rx="8"/>`).join('')}${T(280, 16, 'server', 'd-bold d-mid')}${i ? [['42', 'A done'], ['43', 'B deleted'], ['44', 'A blocked']].map(([a, b], k) => B(206, 28 + k * 46, 148, 38, i === 1 ? 'f-yellow' : 'f-grey', a + ' ' + b)).join('') : T(280, 90, 'last: 41', 'd-dim d-small d-mid')}${i === 1 ? A('M202 92 H122') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Two devices, one shelf',
        intro: 'There are 10 pens. Take some out on both devices while the network is away. Then compare.',
        markup: `<div class="demo-stage"><p>Asha sees <b class="td-a"></b> <button type="button" data-d="0">1 less</button></p><p>Ravi sees <b class="td-b"></b> <button type="button" data-d="1">1 less</button></p><p>Server: <b class="td-s"></b></p></div><div class="demo-controls"><label>Sends <select class="td-m"><option value="1">what was meant</option><option value="0">the result</option></select></label><button type="button" class="td-c">Network is back</button><button type="button" class="td-x">Begin again</button></div><p class="demo-readout td-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let sv, base, took, all;
          const draw = t => { G.put($('.td-a'), (base[0] - took[0]) + (took[0] ? ' (' + took[0] + ' unsent)' : '')); G.put($('.td-b'), (base[1] - took[1]) + (took[1] ? ' (' + took[1] + ' unsent)' : '')); G.put($('.td-s'), sv); G.put($('.td-r'), t); };
          const reset = () => { sv = 10; base = [10, 10]; took = [0, 0]; all = 0; draw('No network. Take something out.'); };
          for (const b of root.querySelectorAll('[data-d]')) b.addEventListener('click', () => { took[+b.dataset.d]++; all++; draw('Stored on the device.'); });
          $('.td-c').addEventListener('click', () => { for (const i of [0, 1]) if (took[i]) sv = $('.td-m').value === '1' ? sv - took[i] : base[i] - took[i]; base = [sv, sv]; took = [0, 0]; draw(sv === 10 - all ? 'Right: ' + all + ' were taken out, ' + sv + ' are left.' : 'Wrong! ' + all + ' were taken out, so ' + (10 - all) + ' should be left.'); });
          $('.td-x').addEventListener('click', reset); $('.td-m').addEventListener('change', reset); reset();
        },
        read: 'With "the result", all devices agree at the end. They agree on something wrong.'
      },
      {
        title: 'Conflict or not?',
        intro: 'Two people change something without network.',
        markup: `<div class="demo-stage"><b class="cn-q"></b></div><div class="demo-controls"><button type="button" data-a="0">No conflict</button><button type="button" data-a="1">Conflict</button><button type="button" class="cn-n">Next</button></div><p class="demo-readout cn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Both add a comment', 0, 'Keep both comments.'], ['One sets "done", the other "blocked"', 1, 'Only one can apply. The later one at the server counts, and the other person is told.'], ['One changes the place, the other the status of the same row', 0, 'Two different fields. Both apply.'], ['Both set "done"', 0, 'They want the same.'], ['One deletes the row, the other writes a note into it', 1, 'A real decision. Often the note is the reason to keep the row.'], ['Both take out 2 pieces', 0, 'Add both: 4 less.']]; let at = 0;
          const draw = () => { G.put($('.cn-q'), Q[at][0]); G.put($('.cn-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.cn-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It is one. ' : 'It is none. ')) + w); });
          $('.cn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Four of six are no conflicts at all, if what was meant is stored.'
      }
    ],
    prereqs: [['browser-storage-options', 'where a browser can store something'], ['service-worker-caching-strategies', 'how the app opens without network'], ['design-chat-app', 'numbers, repeats, outbox']],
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
      good: ['The device stores two things: the last word of the server and an outbox with what was **meant** ("1 less", not "now 2"). The screen is calculated from both. Send one after the other, each with its own id. At 401 the outbox stays.', 'The server numbers all changes, and the device asks for everything since its position. Deleting leaves a tombstone. Only choices can clash: compare the field with what the device had seen. The later one at the server counts, and the other person is told.'],
      code: { lang: 'js', tags: ['offline', 'sync', 'conflicts', 'indexeddb'], src: "// the screen is never stored: last word of the server + my own changes\nconst shown = id => outbox.filter(c => c.row === id).reduce(apply, fromServer.get(id));\n\nfunction apply(row, c) {                      // the same function on device and server\n  if (c.kind === 'add') return { ...row, [c.field]: row[c.field] + c.by };\n  if (c.kind === 'append') return { ...row, [c.field]: [...row[c.field], c.text] };\n  if (c.kind === 'set') return { ...row, [c.field]: c.value };       // only this can clash\n  if (c.kind === 'delete') return { ...row, gone: true };            // a mark, not a hole\n}" }
    }
  });
})();
