(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-chat-app', {
    schema: 3,
    id: 'design-chat-app',
    track: 'method',
    order: 3,
    level: 'Hard',
    title: 'Design a chat application: ordering, delivery state and offline',
    concepts: ['system-design', 'realtime', 'offline', 'data-structures'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a chat in which no message is lost, none is there twice, and all see the same order, even with a bad network.',
    ask: ['How many people, and how large are the groups?', 'Must it work without network?', 'Are "delivered" and "read" needed?', 'Must the messages be encrypted from end to end?'],
    plain: 'Two people write to each other. "I take a WebSocket and send the text through it." That works on the desk. Then someone goes into a tunnel. A message was sent, but no answer came. Did it arrive? Another one was missed, and nobody knows. And the order is different on each phone. A chat is not a question of the connection, but of **what is true**.',
    start: {
      know: 'You know what a WebSocket is, and have seen how a chat window shows messages. You have built the message list. New here is what must never go wrong: order, gaps and lost connections.',
      need: 'The truth is a **numbered list** on the server, one per room: message 1, 2, 3 … Each phone only wants to have this list complete. The WebSocket is merely the quick way to get news. If it breaks, the list can always be fetched.'
    },
    words: [
      ['WebSocket', 'An open connection on which both sides can send.'], ['seq', 'The number of a message in its room, given by the server.'], ['Own id', 'An id that the phone gives before sending.'], ['Idempotent', 'Sending it twice has the effect of once.'], ['Outbox', 'Messages on the phone that are not confirmed yet.'], ['Gap', 'A number is missing: 5, 6, 8.'], ['Complete up to', 'Everything up to this number is there.'], ['Heartbeat', 'A sign of life on the connection.'], ['Backoff', 'Wait longer after each failure.'], ['Jitter', 'Chance in the waiting time.'], ['Fan-out', 'Pass one message on to many.']
    ],
    big: [
      { figure: 'truth' },
      { ordered: ['Agree on the size.', 'The server numbers.', 'Send safely.', 'Receive without gaps.', 'Delivered and read.', 'When the line is dead.'] }
    ],
    lesson: [
      {
        title: 'Agree on the size',
        body: [
          'Ask first, then say two or three numbers and one sentence about what must be right:',
          { list: ['One million people a day, 40 messages each: about 460 per second on average.', 'Groups up to 500 people.', '**Never lose, never twice, the same order for all.** Being 200 ms later is not bad.'] },
          'The last line is the most important. It says what you may sacrifice, if something has to be: the speed, not the correctness.',
          { think: { q: 'How large would the design be for a chat within one company of 200 people?', a: 'One server and one database. The rules for sending and receiving stay the same, because a tunnel is also there with 200 people.' } }
        ]
      },
      {
        title: 'The data: three tables are enough',
        body: [
          'Before ordering and sending, draw what is stored. Beginners forget this, and then discuss messages without knowing what one consists of.',
          { table: { title: 'Three tables', head: ['Table', 'Fields', 'For what'], rows: [
            ['`rooms`', '`id`, `last`', '`last` is the highest number given out in this room'],
            ['`messages`', '`room`, `seq`, `id`, `author`, `text`, `created`', '`room` and `seq` together are unique. `id` comes from the device.'],
            ['`members`', '`room`, `person`, `read_up_to`', 'who is in it, and up to where have they read?']
          ] } },
          'Now each question can be answered by one of them:',
          { play: { id: 'tables', title: 'Try it: ask the tables', task: 'Which question needs more than one table?', js: "const rooms = [{ id: 'r1', last: 5 }];\nconst messages = [1, 2, 3, 4, 5].map(seq => ({ room: 'r1', seq, id: 'm' + seq, author: seq % 2 ? 'asha' : 'ravi', text: 'text ' + seq }));\nconst members = [{ room: 'r1', person: 'asha', read_up_to: 3 }, { room: 'r1', person: 'ravi', read_up_to: 5 }];\n\nconst after = (room, seq) => messages.filter(m => m.room === room && m.seq > seq);       // what have I missed?\nconst unread = person => members.filter(m => m.person === person)\n  .map(m => ({ room: m.room, count: rooms.find(r => r.id === m.room).last - m.read_up_to }));\nconst readBy = (room, seq) => members.filter(m => m.room === room && m.read_up_to >= seq).map(m => m.person);\n\nconsole.log('missed after 3:', after('r1', 3).map(m => m.seq));\nconsole.log('unread for asha:', unread('asha'));\nconsole.log('who has read number 4?', readBy('r1', 4));" } },
          'Look at `unread`: no message is counted. It is only a subtraction, `last - read_up_to`. With 300 rooms on the start page this makes the difference between quick and unusable.',
          "There is one flaw: your own messages count as unread too. The repair: anyone who sends a message has read up to there. So sending also raises your own `read_up_to`.",
          'And how is it divided if one database is no longer enough? By `room`. All messages of a room lie on the same machine, and so the numbering stays simple. A search over **all** rooms then becomes difficult. For this one uses a separate search service.',
          { think: { q: 'Someone edits a message. Does it get a new number?', a: 'The message keeps its place, so its `seq`. But the devices must hear of the change. So the change itself is an event with a number of its own, "message 4 now reads …".' } }
        ]
      },
      {
        title: 'The server numbers',
        body: [
          'Who decides which message came first? The clock of the phone does not: many are minutes wrong.',
          { word: ['seq', 'So the server gives each message in a room the next number. This number **is** the order. The time is only for showing.'] },
          { play: { id: 'clock', title: 'Try it: clock or number', js: "const messages = [\n  { text: 'Shall we eat at one?', clock: '12:04', seq: 1 },      // this phone is 4 minutes fast\n  { text: 'Yes, gladly', clock: '12:01', seq: 2 },\n  { text: 'Till then!', clock: '12:06', seq: 3 },\n];\nconst by = f => messages.toSorted((a, b) => a[f] < b[f] ? -1 : 1).map(m => m.text);\nconsole.log('by clock: ', by('clock'));\nconsole.log('by number:', by('seq'));", task: 'What would two people see who have different clocks?' } },
          'A trap in the database: a usual automatic counter gives out numbers **before** the message is saved. So 8 can be visible before 7. A phone fetches "everything up to 8", and never sees 7. Therefore number and message have to be saved in one step, with the counter in the row of the room.',
          { think: { q: 'Why one numbering per room and not one for everything?', a: 'Then rooms do not have to wait for each other, and a phone sees at once whether something is missing in **its** room.' } }
        ]
      },
      {
        title: 'Send safely',
        body: [
          'The nastiest case: the phone sends, and no answer comes. Two things can have happened: the message got lost, or the **answer** did. The phone cannot tell them apart.',
          { word: ['Own id', 'So give each message an id of your own before the first attempt, and simply send again if in doubt.'] },
          { word: ['Idempotent', 'The server knows the ids. If it sees one a second time, it saves nothing and answers with the number from the first time.'] },
          { word: ['Outbox', 'And so that nothing is lost if the app closes, first write the message into an outbox in IndexedDB. It leaves only when the confirmation is there.'] },
          { play: { id: 'send', title: 'Try it: the answer is lost', wait: 300, js: "const room = [], known = new Map();\nlet calls = 0;\nasync function server({ id, text }) {\n  if (!known.has(id)) { room.push(text); known.set(id, room.length); }\n  if (++calls === 1) throw new Error('no answer');              // saved, but the answer is lost\n  return { seq: known.get(id) };\n}\nconst outbox = [{ id: 'a1', text: 'Hello' }, { id: 'a2', text: 'Are you there?' }];\nasync function empty() {\n  while (outbox.length) {\n    try { console.log(outbox[0].text, await server(outbox[0])); outbox.shift(); }\n    catch (e) { console.log(outbox[0].text, '-', e.message, ', once more'); }\n  }\n  console.log('on the server:', room);\n}\nempty();", task: 'Create a new id for each attempt. What stands on the server then?' } },
          { think: { q: 'Why one after the other and not all at once?', a: 'Otherwise the second one can be quicker and get the lower number. "Are you there?" would then stand before "Hello".' } }
        ]
      },
      {
        title: 'Receive without gaps',
        body: [
          { word: ['WebSocket', 'New messages come over the open connection. But it can break at any time, and what was sent during this does not come again by itself.'] },
          { word: ['Gap', 'With numbers you notice it: after 6 comes 8.'] },
          { word: ['Complete up to', 'So the phone remembers **up to where it is complete**, and not the highest number it has seen. Then it always asks the same: "Give me everything after 6."'] },
          { stepper: 'gap' },
          { play: { id: 'upto', title: 'Try it: complete up to', js: "const have = new Map();\nlet upTo = 0;\nfunction take(seq) {\n  have.set(seq, true);                                  // twice does no harm\n  while (have.has(upTo + 1)) upTo++;\n  const gap = Math.max(...have.keys()) > upTo;\n  console.log('got', seq, '| complete up to', upTo, gap ? '| ask: ?after=' + upTo : '');\n}\n[1, 2, 4, 4, 5, 3].forEach(take);", task: 'If one remembered the highest number (5): what would be asked after a new start of the app?' } },
          'After **each** new connection, ask the same question. So there is no special case for "was away briefly".',
          { think: { q: 'Someone was away for two weeks, and 40,000 messages are missing. Fetch all?', a: 'No. Fetch the newest 50 and remember that there is a gap before them. It is filled when someone scrolls up.' } }
        ]
      },
      {
        title: 'Delivered and read',
        body: [
          'You could store for each message who has read it. With 500 people and 1,000 messages that is half a million entries.',
          'But people read from top to bottom. So **one number per person** is enough: "read up to 157". It only ever grows.',
          { play: { id: 'read', title: 'Try it: one number per person', js: "const readUpTo = { Asha: 157, Ravi: 160, Meena: 98 };\nconst newest = 160;\nconst readBy = seq => Object.keys(readUpTo).filter(p => readUpTo[p] >= seq);\nconsole.log('message 150 read by', readBy(150));\nconsole.log('unread for Meena:', newest - readUpTo.Meena);\nconst report = (person, seq) => { readUpTo[person] = Math.max(readUpTo[person], seq); };\nreport('Asha', 140);                                   // an old report arrives late\nconsole.log('Asha still', readUpTo.Asha);", task: 'What would happen without `Math.max`?' } },
          { word: ['Fan-out', 'When a message arrives, the server passes it on to all who are connected. Since they hang on different servers, a distribution service such as Redis Pub/Sub sits in between. Anyone who is not connected gets a push notification.'] },
          { think: { q: 'If this distribution loses a message, is it gone?', a: 'No. It lies in the database. The phone notices the gap with the next number, or asks when connecting again.' } }
        ]
      },
      {
        title: 'When the line is dead',
        body: [
          { word: ['Heartbeat', 'After a tunnel, the WebSocket often still says "open", although nobody is there. So send something small every 25 seconds. If no answer comes, close it and connect again.'] },
          { word: ['Backoff', 'If connecting fails, wait 1, 2, 4, 8 seconds, up to about 30.'] },
          { word: ['Jitter', 'If a server fails, a million phones come back. If all wait exactly 1, 2, 4 seconds, they also come **together**. So take a random time between 0 and the limit.'] },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'What does the person see during this?', a: 'A small line: "Waiting for network". Messages can still be written and stand in the list with a small clock. No red error, since nothing has gone wrong yet.' } }
        ]
      }
    ],
    deeper: [
      { title: 'WebSocket or SSE?', body: [
        'Server-Sent Events for receiving and normal requests for sending also work well, and are simpler to run. With much "is typing" and many confirmations, the WebSocket is better.'
      ] },
      { title: 'End-to-end encryption', body: [
        'Then the server only sees sealed envelopes. It can still number them. But it can no longer search or write a preview into the push notification. The device has to do this.'
      ] },
      { title: 'Pictures', body: [
        'Upload them separately, directly into a storage service. The message only holds the address and a tiny blurred preview. So text is never held up by a photo.'
      ] },
      { title: 'Several devices of one person', body: [
        'Each device has its own "complete up to". But "read up to" belongs to the person, so that what was read on the phone is also read on the laptop.'
      ] }
    ],
    walk: [
      'The heart of the client. It knows nothing of the screen:',
      { code: { label: 'room.js', lang: 'js', src: "export function createRoom({ post, getAfter, store }) {\n  const messages = new Map();                            // seq -> message\n  let upTo = 0, sending = false, catching = null;\n\n  function take(message) {\n    messages.set(message.seq, message);\n    store.removeFromOutbox(message.id);                  // my own has come back: confirmed\n    while (messages.has(upTo + 1)) upTo++;\n  }\n  async function catchUp() {                             // after connecting, and for each gap\n    catching ??= (async () => {\n      try { for (const m of await getAfter(upTo)) take(m); }\n      finally { catching = null; }\n    })();\n    return catching;\n  }\n  async function flush() {                               // one after the other\n    if (sending) return;\n    sending = true;\n    try {\n      for (let next; (next = store.firstInOutbox());) take(await post(next));   // the same id each time\n    } finally {\n      sending = false;                                   // failed: it stays in the outbox\n    }\n  }\n  return {\n    send(text) {\n      store.addToOutbox({ id: crypto.randomUUID(), text });       // first keep, then send\n      return flush();\n    },\n    receive(message) { take(message); if (message.seq > upTo) return catchUp(); },\n    connected() { return Promise.all([catchUp(), flush()]); },\n    list: () => [...messages.values()].sort((a, b) => a.seq - b.seq),\n    upTo: () => upTo,\n  };\n}" } },
      'On the server, number and message belong into one transaction:',
      { code: { label: 'send.sql', lang: 'sql', src: "begin;\n  update rooms set last = last + 1 where id = $1 returning last;   -- the row is locked until commit\n  insert into messages (room, seq, id, author, text) values ($1, $last, $2, $3, $4);\ncommit;\n-- id is unique: if it exists already, roll back and return the old seq" } },
      { lines: { title: 'Three rules in three lines', lang: 'js', rows: [
        ['store.addToOutbox({ id: … })', 'The id comes before the first attempt.'],
        ['while (messages.has(upTo + 1)) upTo++;', 'Complete up to here.'],
        ['connected() { catchUp, flush }', 'The same after each interruption.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Sorting by the clock of the phones.', right: 'The server numbers.' },
      { wrong: 'Remembering the highest number seen.', right: 'Remember up to where it is complete.' },
      { wrong: 'A new id for each attempt.', right: 'One id, before the first attempt.' },
      { wrong: 'Trusting that the connection says "open".', right: 'Heartbeat every 25 seconds.' },
      { wrong: 'All wait 1, 2, 4 seconds.', right: 'A random time up to the limit.' }
    ],
    say: [
      'I begin with what must be right: nothing lost, nothing twice, the same order for all. The truth is a numbered list per room in the database. The WebSocket is only the quick way.',
      'When sending, a message first gets its own id and goes into an outbox on the device. If no answer comes, I send the same one again, and the server recognises the id.',
      'When receiving, the phone remembers up to where it is complete. For a gap, and after each new connection, it asks for everything after that.',
      'For "read" there is one number per person. A heartbeat finds dead lines, and with new connections everybody waits a random time.'
    ],
    follow: [
      ['How do you spread the connections over several servers?', 'A load balancer distributes them. Each server knows only its own connections. A message goes to a distribution service, and every server with people from this room passes it on.'],
      ['How do you store a billion messages?', 'Divided by room, since one always asks for one room and a range of numbers. Old parts go to cheaper storage.'],
      ['How do you show "is typing"?', 'As a passing signal without number and without storing. If it gets lost, nothing bad happens. It disappears after five seconds.'],
      ['How do you test it?', 'With a pretended network that loses, doubles and delays messages by chance, a thousand times over. At the end, all phones must have exactly the list of the server.'],
      ['What is stored for a chat?', 'Rooms with their last number, messages with room, number and an id from the device, and members with "read up to". Unread is a subtraction and not a count.']
    ],
    quiz: [
      ['What is the truth in this design?', 'The numbered list per room on the server.'],
      ['When does a message get its own id?', 'Before the first attempt to send.'],
      ['What does the phone remember when receiving?', 'Up to where it is complete.'],
      ['How is "read" stored?', 'One number per person, which only grows.'],
      ['What is a heartbeat for?', 'To notice that a line that looks open is dead.'],
      ['What is jitter for?', 'So that not all come back at the same moment.'],
      ['How do you get the number of unread messages without counting?', 'Last number of the room minus "read up to" of the person.']
    ],
    takeaways: [
      'The list is the truth, not the line.',
      'The server numbers.',
      'First keep, then send.',
      'Complete up to, not highest.',
      'Come back at a random time.'
    ],
    figures: [
      {
        id: 'truth', viewBox: '0 0 360 200', title: 'The list is the truth',
        desc: 'Phones with outbox and up-to; server with numbered list; socket fast; GET after for gaps.',
        caption: 'Above the quick way, below the safe one. If only the lower one existed, everything would still be right.',
        svg: `${B(4, 20, 110, 66, 'f-blue', 'phone', 'outbox')}${B(4, 116, 110, 66, 'f-blue', 'phone', 'upTo: 6')}${B(244, 20, 112, 162, 'f-green', 'server', '1 2 3 4 5 6 7')}${A('M116 44 H240')}${T(178, 36, 'send, own id', 'd-dim d-small d-mid')}${A('M240 74 H118')}${T(178, 92, 'seq 7', 'd-dim d-small d-mid')}${A('M116 140 H240')}${T(178, 132, '?after=6', 'd-dim d-small d-mid')}${A('M240 166 H118')}${T(178, 184, '7', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'gap', viewBox: '0 0 360 120', title: 'Number 3 is missing',
        desc: '1 2; then 4; ask after 2; 3 and 4 arrive; complete up to 4.',
        svg: frames([[[1, 1, 0, 0], 'complete up to 2', 'Messages 1 and 2 are there.'], [[1, 1, 0, 1], 'complete up to 2', '4 arrives, 3 is missing. "Complete up to" stays at 2.'], [[1, 1, 2, 1], 'ask: after 2', 'The phone asks for everything after 2 and gets 3 and 4. That 4 comes twice does no harm.'], [[1, 1, 1, 1], 'complete up to 4', 'Now it is complete up to 4.']].map(([s, r, t]) => [t, `${s.map((v, i) => B(30 + i * 78, 14, 66, 50, ['f-grey d-dash', 'f-green', 'f-yellow'][v], String(i + 1))).join('')}${T(180, 96, r, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Send through a bad network',
        intro: 'Choose what gets lost, and send.',
        markup: `<div class="demo-controls"><label>Lost <select class="bn-l"><option value="0">nothing</option><option value="1">the message</option><option value="2">the answer</option></select></label><label>Second attempt <select class="bn-i"><option value="1">with the same id</option><option value="0">with a new id</option></select></label><button type="button" class="bn-g">Send “Hello”</button></div><div class="demo-stage"><ol class="bn-o"></ol></div><p class="demo-readout bn-r" aria-live="polite"></p>`,
        css: `.bn-o{min-height:110px}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          $('.bn-g').addEventListener('click', () => { const l = +$('.bn-l').value, same = $('.bn-i').value === '1'; const S = ['Phone: sends "Hello", id a1.']; let n = 0; if (l === 1) S.push('The message is lost on the way.'); else { n = 1; S.push('Server: saves it as number 1.'); if (l === 2) S.push('The answer is lost on the way.'); } if (l) { S.push('Phone: no answer. Sends again, id ' + (same ? 'a1' : 'b7') + '.'); if (l === 1) { n = 1; S.push('Server: saves it as number 1.'); } else if (same) S.push('Server: a1 is known. Answers "number 1".'); else { n = 2; S.push('Server: b7 is new. Saves it as number 2.'); } } S.push('Phone: confirmed.'); $('.bn-o').replaceChildren(...S.map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); G.put($('.bn-r'), '"Hello" is there ' + (n === 1 ? 'once. Right.' : 'twice!')); }); G.put($('.bn-r'), 'Nothing has been sent yet.');
        },
        read: 'Only one combination doubles the message. It is the one that people forget to test.'
      },
      {
        title: 'Everybody comes back',
        intro: 'The server was away. 1,000 phones connect again. It manages 100 per second.',
        markup: `<div class="demo-controls"><label>Waiting <select class="eb-m"><option value="0">all wait exactly 1, 2, 4, 8 … s</option><option value="1">random up to 1, 2, 4, 8 … s</option></select></label></div><div class="demo-stage"><div class="eb-b" role="img" aria-label="Attempts per second"></div></div><p class="demo-readout eb-r" aria-live="polite"></p>`,
        css: `.eb-b{display:flex;align-items:flex-end;height:120px;gap:2px}.eb-b i{flex:1;background:var(--accent);min-height:1px}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const rnd = $('.eb-m').value === '1', P = Array.from({ length: 1000 }, () => ({ t: rnd ? Math.random() : 1, k: 0 })), H = []; let done = 0, s = 0; for (; done < 1000 && s < 400; s++) { const now = P.filter(p => p.t >= s && p.t < s + 1); H.push(now.length); now.forEach((p, i) => { if (i < 100) { p.t = 1e9; done++; } else { p.k++; const w = Math.min(30, 2 ** p.k); p.t = s + 1 + (rnd ? Math.random() * w : w); } }); } const show = H.slice(0, 60), mx = Math.max(...show); $('.eb-b').replaceChildren(...show.map(h => { const i = document.createElement('i'); i.style.height = h / mx * 100 + '%'; return i; })); G.put($('.eb-r'), 'All are back after ' + s + ' seconds. Most attempts in one second: ' + mx + '. (The picture shows the first minute.)'); }
          $('.eb-m').addEventListener('change', draw); draw();
        },
        read: 'With exact times there are high towers and long empty pauses. With chance the server always has something to do.'
      }
    ],
    prereqs: [['realtime-polling-sse-ws', 'what an open connection is good for'], ['retry-backoff-jitter', 'waiting and trying again'], ['chat-ui-autoscroll-optimistic', 'the list on the screen']],
    related: ['realtime-polling-sse-ws', 'chat-ui-autoscroll-optimistic', 'design-offline-first-app', 'retry-backoff-jitter', 'notification-bell-realtime-tabs', 'ai-chat-ui-state-scroll'],
    staff: [
      'Number events and not messages, so that edits arrive too.',
      'One tab sends from the outbox: `navigator.locks`.',
      'The alarm: age of the oldest message in the outboxes.',
      'Far behind: fetch the newest 50 and remember the gap.'
    ],
    sources: [
      ['MDN: WebSocket', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket'],
      ['RFC 6455: The WebSocket Protocol', 'https://www.rfc-editor.org/rfc/rfc6455'],
      ['PostgreSQL: Sequence functions, on gaps', 'https://www.postgresql.org/docs/16/functions-sequence.html'],
      ['PostgreSQL: Read Committed and row locks', 'https://www.postgresql.org/docs/16/transaction-iso.html'],
      ['Linux kernel: tcp_retries2', 'https://www.kernel.org/doc/html/latest/networking/ip-sysctl.html'],
      ['AWS: Exponential backoff and jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API']
    ],
    portal: {
      good: ['The truth is a numbered list per room on the server, the WebSocket is only the quick way. The phone gives each message an id **before** the first attempt, keeps it in an outbox and sends one after the other. The server recognises repeated ids.', 'When receiving, remember "complete up to" and not the highest number. For a gap and after each new connection ask `?after=upTo`. Number and message in one transaction. "Read" is one growing number per person. Heartbeat against dead lines, random waiting when coming back.'],
      code: { lang: 'js', tags: ['chat', 'offline', 'ordering', 'idempotency'], src: "function take(message) {\n  messages.set(message.seq, message);                  // twice does no harm\n  removeFromOutbox(message.id);\n  while (messages.has(upTo + 1)) upTo++;               // complete up to here\n}\nsocket.onmessage = e => {\n  const message = JSON.parse(e.data);\n  take(message);\n  if (message.seq > upTo) catchUp();                   // gap: GET ?after=upTo\n};\nsocket.onopen = () => { catchUp(); sendOutbox(); };    // the same after every interruption" }
    }
  });
})();
