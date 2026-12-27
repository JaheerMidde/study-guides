(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: Magnus' phone (numbers it holds, what waits), the server's numbers, and one line of news.
  const cells = (x, y, n, have, k) => Array.from({ length: n }, (_, i) => B(x + i * 40, y, 34, 32, have.includes(i + 1) ? k : 'f-none', [have.includes(i + 1) ? i + 1 : '?', have.includes(i + 1) ? 'd-mono d-bold' : S])).join('');
  const fr = (have, n, wait, upTo, srv, note, k = 'd-dim') => `${T(14, 26, 'Magnus&#39; phone', 'd-bold d-small')}${cells(14, 36, n, have, 'f-green')}${wait.map((w, i) => B(238 + i * 76, 36, 70, 32, 'f-yellow', [w, M])).join('')}${T(14, 92, 'complete up to ' + upTo, M)}${wait.length ? T(238, 92, 'waiting', S) : ''}${T(470, 26, 'the server', 'd-bold d-small')}${cells(470, 36, srv, Array.from({ length: srv }, (_, i) => i + 1), 'f-blue')}${T(360, 126, note, k + ' d-small d-mid')}`;

  registerGuide('design-chat-app', {
    schema: 2,
    id: 'design-chat-app', track: 'method', order: 3, level: 'Hard',
    title: 'Design a chat application: ordering, delivery state and offline',
    concepts: ['system-design', 'realtime', 'offline', 'data-structures'],
    verified: '2026-12-25',
    goal: 'Magnus guides groups across the Kaldra glacier. Hestia runs the hut above it. Between them is a chat, and a line that breaks ten times a day. "Is the bridge safe?" must arrive exactly once, and in the same place on all phones. By the end of this guide you will be able to design a chat in which nothing gets lost and nothing comes twice, explain with a single number how a phone finds out what it missed, and name the trap in the database that most designs overlook.',
    question: ['Design a chat like WhatsApp or Slack: conversations between two and groups, ticks for "arrived" and "read", and it has to go on working when somebody is in a tunnel.'],
    ask: [
      'Two phones, two clocks. Who decides which message came **first**?',
      'How does a phone notice that something is **missing**, if nobody tells it?',
      'A message was sent, but no confirmation came. May one send it **again**?',
      'After a failure, a million phones want to come back **at once**. What happens?'
    ],
    plain: 'People write to each other while their connection comes and goes. How do you make sure that everybody sees the same conversation in the end, with nothing lost and nothing twice?',
    expects: [
      'That the **server** gives each message its number, and not a phone its time.',
      'That each message has an **id of its own** before it is sent for the first time.',
      'That a phone knows **up to where** it is complete, and asks for the rest.',
      'That waiting messages survive a **restart** of the app.',
      'That a connection can be **dead** without anybody saying so.'
    ],
    words: [
      ['WebSocket', 'A connection that stays open, on which both sides can send at any time.'],
      ['Number (`seq`)', 'The place of a message in its room: 1, 2, 3. The server gives it.'],
      ['Own id', 'Made up by the phone, before the first try. The server recognises a repeat by it.'],
      ['Idempotent', 'Doing it twice has the same result as doing it once.'],
      ['Outbox', 'What was written but not yet confirmed. It lies in the memory of the device.'],
      ['Hole', 'Number 4 is there, 3 is missing.'],
      ['Complete up to', 'All numbers up to here are present, or do not exist.'],
      ['Mark', 'One number per person: read up to 57. Also called a watermark.'],
      ['Tick', 'The small sign beside a message: sent, arrived, read.'],
      ['Sign of life', 'A small message with no content, so that one notices a dead line. Heartbeat.'],
      ['Backoff', 'Waiting longer after each failed try.'],
      ['Jitter', 'Waiting for a random time, so that not all come at once.'],
      ['Fan-out', 'One message goes to all in the room.'],
      ['Transaction', 'Several changes in the database that count together or not at all.']
    ],
    prereqs: [['realtime-polling-sse-ws', 'what an open connection is good for'], ['retry-backoff-jitter', 'waiting and trying again'], ['chat-ui-autoscroll-optimistic', 'the list on the screen']],
    analogy: {
      title: 'the hut book',
      paras: [
        'In the hut lies a thick book with numbered lines. Whoever has something to say gives Hestia a slip, and she writes it on the next free line. What counts is the line, not what the watch of the guide said. Watches go wrong, but line 58 comes after 57 for everybody.',
        'Each slip has a mark of its own, thought up by the guide. If Magnus does not know whether his slip has arrived, he sends the same one again. Hestia sees the mark, finds it on line 57 already, and only says "57". And when he comes back from the ice, he does not ask "what is new?" He says "I have everything up to 41", and gets the rest.'
      ]
    },
    figures: [
      {
        id: 'clocks', viewBox: '0 0 720 186', title: 'Sorted by the clocks of the phones, the answer comes before the question',
        desc: 'Magnus asks at 12:00:05 on his clock, which is four minutes fast. Hestia answers a little later, but her clock says 11:56:20. Sorted by the times, her answer stands above the question. With the numbers of the server, the question is 57 and the answer 58.',
        caption: 'All phones even show the **same** order. It is only wrong. The time of the phone may be displayed, but nobody may sort by it.',
        svg: `${T(170, 24, 'sorted by time', 'd-bold d-small d-mid')}${B(14, 38, 316, 46, 'f-red', [['11:56:20  Hestia: Yes, but one by one', R], ''].slice(0, 1)[0])}${B(14, 96, 316, 46, 'f-red', ['12:00:05  Magnus: Is the bridge safe?', R])}${T(546, 24, 'sorted by the number', 'd-bold d-small d-mid')}${B(390, 38, 316, 46, 'f-green', ['57  Magnus: Is the bridge safe?', R])}${B(390, 96, 316, 46, 'f-green', ['58  Hestia: Yes, but one by one', R])}${T(360, 174, 'Magnus&#39; clock is four minutes fast', S + ' d-mid')}`
      },
      {
        id: 'parts', viewBox: '0 0 720 236', title: 'The whole picture',
        desc: 'The phone has a store with messages, complete up to, and the outbox. A WebSocket goes to a connection server, and from there to the room service, which writes into the database. The database is the truth. From the room service, the message goes over a distributor to all connection servers on which people of this room hang. A normal HTTP request asks for what is missing.',
        caption: 'The open line is only the **quick** way. What is right stands in the database, and what is missing is fetched from there.',
        svg: `${B(14, 40, 160, 130, 'f-yellow', ['the phone', 'd-bold d-small'], ['messages', S], ['complete up to 41', S], ['outbox', S])}${B(246, 24, 150, 54, 'f-blue', ['connection server', R], ['holds open lines', S])}${B(246, 132, 150, 54, 'f-blue', ['HTTP', R], ['what is after 41?', S])}${B(456, 70, 120, 70, 'f-blue', ['room service', R], ['gives numbers', S])}${B(622, 70, 84, 70, 'f-green', ['database', R], ['the truth', S])}${A('M174 60 H244')}${A('M174 150 H244')}${A('M396 52 L454 90')}${A('M396 158 L454 122')}${A('M576 105 H620')}${A('M516 70 V14 H321 V22', '-good')}${T(420, 212, 'the new message goes back to all who are in the room', 'd-good d-small d-mid')}`
      },
      {
        id: 'broken', viewBox: '0 0 720 250', title: 'Leave out one rule: 1,000 conversations with a bad network each',
        desc: 'As built, 0 of 1,000 conversations are wrong. If the server does not recognise repeats, 1,000 have double messages. If the phone only remembers the highest number, 884 have holes for ever. If the outbox lies only in the memory of the app, 963 have lost messages. If all waiting messages are sent at once, 1,000 have swapped ones.',
        caption: 'Three phones, 60 messages, 15 % of the packets get lost and 10 % come twice. **Each** rule is needed.',
        svg: [['as built', 0, 'f-green', '0'], ['repeats are not recognised', 1000, 'f-red', '1,000 with doubles'], ['remembers only the highest number', 884, 'f-red', '884 with holes'], ['outbox gone after a restart', 963, 'f-red', '963 with losses'], ['all waiting ones at once', 1000, 'f-orange', '1,000 in the wrong order']].map(([n, v, k, t], i) => `${T(14, 38 + i * 46, n, R)}<rect class="${k}" x="270" y="${18 + i * 46}" width="${Math.max(4, v * .25)}" height="30" rx="5"/>${T(284 + v * .25, 38 + i * 46, t, 'd-bold d-small')}`).join('')
      },
      {
        id: 'trap', viewBox: '0 0 720 236', title: 'The trap: number 2 is visible before number 1',
        desc: 'With a sequence in PostgreSQL, Magnus transaction takes number 1 and is still busy. Hestia takes number 2 and is finished first. A phone asks for everything after 0, gets 2, and asks for what is after 2 next time. Then number 1 becomes visible, and nobody ever fetches it. With the number from the row of the room, Hestia waits until Magnus is finished.',
        caption: 'Tried out with PostgreSQL 16. No error message, no warning. The message **is** in the database, only nobody ever sees it.',
        svg: `${T(14, 24, 'number from a sequence', 'd-bold d-small')}${B(14, 36, 330, 34, 'f-red', ['Magnus takes 1 ... still writing ...', R])}${B(80, 78, 130, 34, 'f-grey', ['Hestia: 2, done', R])}${L('M250 30 V126', 'd-line d-dash')}${T(258, 100, 'phone reads: 2', 'd-bad d-small')}${T(360, 58, 'only now visible', 'd-bad d-small')}${T(14, 150, 'number from the row of the room', 'd-bold d-small')}${B(14, 162, 330, 34, 'f-green', ['Magnus takes 1 ... still writing ...', R])}${B(80, 200, 264, 30, 'f-none', ['Hestia waits', S])}${B(350, 200, 130, 30, 'f-green', ['Hestia: 2, done', R])}`
      },
      {
        id: 'storm', viewBox: '0 0 720 214', title: 'A million phones come back, 20,000 per second get in',
        desc: 'With waiting times of 1, 2, 4 up to 30 seconds that are the same for all, it takes 1,352 seconds, since in 1,302 of them nobody comes. With random times up to the same limit, it takes 70 seconds and 6.1 million tries. If the first try is spread over 30 seconds as well, 66 seconds and 1.7 million tries.',
        caption: 'If all wait **equally** long, they come together again, and in between the servers have nothing to do.',
        svg: [['1, 2, 4 ... 30 s, all the same', 1352, 25.5, 'f-red'], ['random, up to 1, 2, 4 ... 30 s', 70, 6.1, 'f-green'], ['the first try random as well', 66, 1.7, 'f-green']].map(([n, s, a, k], i) => `${T(14, 42 + i * 58, n, R)}<rect class="${k}" x="250" y="${20 + i * 58}" width="${Math.max(8, s / 1352 * 260)}" height="36" rx="6"/>${T(262 + Math.max(8, s / 1352 * 260), 43 + i * 58, `${s.toLocaleString('en-GB')} s, ${a} million tries`, 'd-bold d-small')}`).join('') + T(360, 204, 'simulated, until the last one is in again', S + ' d-mid')
      }
    ],
    steppers: [{
      id: 'gap', viewBox: '0 0 720 146', title: 'Magnus goes into a crevasse and comes out again',
      desc: 'Seven frames with the numbers on Magnus phone, his waiting messages, up to where he is complete, and the numbers of the server. 1: both have 1 and 2. 2: he writes b while offline, it waits. 3: the hut writes 3 and 4. 4: online again, number 5 arrives, with a hole at 3 and 4. 5: he asks for all after 2. 6: he has 1 to 5, complete up to 5. 7: his message is confirmed as number 6.',
      svg: `<g class="step-frame" data-caption="Step 1: both have the messages 1 and 2. The phone knows: complete up to 2.">${fr([1, 2], 2, [], 2, 2, 'all is well')}</g>
        <g class="step-frame" data-caption="Step 2: no network. Magnus writes that they will be late. The message gets its own id, is stored in the outbox and appears on the screen at once, with a small clock.">${fr([1, 2], 2, ['late'], 2, 2, 'written, stored, not yet sent')}</g>
        <g class="step-frame" data-caption="Step 3: in the hut, the talk goes on. The server gives the numbers 3 and 4. Nobody can tell Magnus.">${fr([1, 2], 2, ['late'], 2, 4, 'he does not know about it')}</g>
        <g class="step-frame" data-caption="Step 4: the line is back, and somebody has just written number 5. It arrives before he could ask. Now 1, 2 and 5 are there. The hole tells him by itself that 3 and 4 exist.">${fr([1, 2, 5], 5, ['late'], 2, 5, '5 has come, but complete up to 2', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: he asks: what is there after 2? Not after 5! If the answer gets lost now, he simply asks the same question again.">${fr([1, 2, 5], 5, ['late'], 2, 5, 'GET /rooms/kaldra/messages?after=2')}</g>
        <g class="step-frame" data-caption="Step 6: the answer brings 3, 4 and 5. He has the 5 already, that does no harm. And the server adds: this is everything up to 5.">${fr([1, 2, 3, 4, 5], 5, ['late'], 5, 5, 'no more hole', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: his own message from the outbox is number 6. It is the last one for everybody, although he wrote it before 3, 4 and 5. For the server, it was only there now.">${fr([1, 2, 3, 4, 5, 6], 6, [], 6, 6, 'confirmed, the outbox is empty', 'd-good')}</g>`
    }],
    bigPicture: [
      'Most people begin with the WebSocket. But a WebSocket does not promise what one would like. It says nothing if the line is dead. It does not know what was sent before it was opened. So begin with the other end: what is **right**, and how does each phone get there by itself, however bad the network is?',
      { figure: 'parts' },
      'The answer is a list with numbers in the database, and a phone that knows up to where it is complete. The open line only makes it quick. If you switched it off and asked every ten seconds instead, the chat would be slower, but still right. This is the best test of the design.'
    ],
    stepsIntro: ['The engine described here was built, in about 55 lines for the phone and 25 for the server. It was tried out in a simulated network in which packets get lost, come twice and overtake each other, phones go offline and restart. After 1,000 such conversations, all phones had the same list. Then each rule was taken out once. The numbering was tested on a real PostgreSQL 16.'],
    steps: [
      {
        title: 'agree on size and rules',
        body: [
          'Ten million people a day, 40 messages each: 400 million, so 4,630 per second on average, and 23,000 in the evening. If four others are online in a room on average, 93,000 deliveries per second go out. And if a million people are connected at once and each sends a sign of life every 25 seconds, that is 40,000 per second more. So the signs of life are more than the messages.',
          'Ask how large a group may become. With 500 people, each message is sent to all. With 100,000 in a channel, that no longer works, and one only says "there is something new". And ask what happens if one is offline: only read, or also write? Here: both.'
        ]
      },
      {
        title: 'the server gives the numbers',
        body: [
          { figure: 'clocks' },
          'Each message gets the next number **in its room**. Not in the whole system, for that would be a bottleneck, and nobody needs it. With it, the order is the same for all, and it is right in the sense that an answer never stands before its question.',
          'And the numbers can do a second thing: they have no holes. Whoever has 1, 2 and 5 knows that 3 and 4 are missing. A time or a random id can never tell you that.'
        ]
      },
      {
        title: 'sending: keep, send, repeat',
        body: [
          'First the message gets an id of its own. Then it is stored in the outbox on the device, in IndexedDB. Only then is it sent. The order matters: if the app is closed in between, it must still be there afterwards. Without this, messages were lost in 963 of 1,000 conversations.',
          'If no confirmation comes, the phone sends the **same** message with the **same** id again. It cannot know whether the message or the confirmation got lost. The server looks up the id, and on a repeat gives the first answer again.',
          'And always one after another. If one sends five waiting messages at once, "no, wait" may arrive before "go".',
          { figure: 'broken' }
        ]
      },
      {
        title: 'receiving: complete up to where?',
        body: [
          'The phone stores one number per room: complete up to. It moves on only when the next message is really there. This sounds like the highest number it has seen, but it is not the same, and here is the most frequent mistake.',
          { stepper: 'gap' },
          'Many remember the highest number, and in case of a hole quickly ask for what is missing. If this one answer is lost, the hole is forgotten: next time, they ask from the highest number on. In 884 of 1,000 conversations something was missing in the end, for ever.',
          'The server always answers with two things: the messages, and "this is everything up to 58". So a number that never existed stops nobody.'
        ]
      },
      {
        title: 'the trap in the database',
        body: [
          { figure: 'trap' },
          'The obvious way is a column that counts up by itself. In PostgreSQL that is a sequence. But the number is taken when **writing begins**, and the row becomes visible when the transaction **ends**. If a slow one overlaps with a quick one, 2 is visible before 1. A phone that asks at this moment moves on past the 1, and never gets it.',
          'So the number comes from the row of the room, in the same transaction: `update rooms set last = last + 1`. This locks the row, and whoever comes second waits. One single room managed 3,672 messages per second like this on a small test machine, spread over 1,000 rooms it was 22,671. No conversation needs more than that.'
        ]
      },
      {
        title: 'ticks: one number per person',
        body: [
          'Do not store for each message who has read it. In a group of 200, 100 messages would give 19,900 entries. Store one number per person: read up to 157. That is 200 numbers, and they only ever grow. A packet that is late changes nothing, because the larger one counts.',
          'The tick is then not stored at all, but calculated. No number yet: waiting. Has a number: sent. All others have arrived there: two ticks. All others have read up to there: blue.',
          { table: { title: 'What is kept, and what may be lost', head: ['', 'In the database?', 'If it gets lost'], rows: [
            ['Message', 'Yes, with a number', 'Sent again from the outbox'],
            ['Read up to', 'Yes, one per person', 'The next one is larger anyway'],
            ['"is typing"', 'No', 'It doesn\'t matter, over after 5 s'],
            ['Online', 'No', 'It expires by itself']
          ] } }
        ]
      },
      {
        title: 'the line: dead, and all at once',
        body: [
          'If somebody walks from the Wi-Fi into the mountains, nobody closes the connection. It looks open. In a test, a server was frozen: after 15 seconds of silence, `readyState` was still 1, there was no `close` and no `error`. On Linux, by default it takes over 15 minutes until sent data that nobody confirms leads to an error.',
          'So the page itself sends a sign of life every 25 seconds. If nothing comes back within 10, it closes the line and opens a new one. A browser has no function for the ping that is built into the protocol, so one sends a small message of one\'s own.',
          { figure: 'storm' },
          { callout: { kind: 'warn', paras: ['After each reconnection: first ask "what is there after 41?", then empty the outbox. An open line only brings what is new from now on.'] } }
        ]
      }
    ],
    stepsAfter: [
      'Pictures and videos do not go through the open line. The phone asks for an address for uploading, sends the file there directly with HTTP, and then writes a message that contains only the name of the file. Otherwise a video of 20 MB blocks all the short messages behind it.',
      'And on the screen, a second engine is at work: a list that stays at the bottom, but only if one is there already, that does not jump when older messages are loaded, and that does not send while somebody is still choosing a Japanese character. All of this is in `chat-ui-autoscroll-optimistic`. In the interview, one sentence for each is enough.'
    ],
    staffIntro: 'A staff-level answer adds four points: changes to old messages, several devices, encryption, and how to know that it works.',
    staffPoints: [
      { title: 'Editing and deleting', body: [
        'Hestia corrects message 12. Magnus is complete up to 58. How does he find out? He asks for what is after 58, and 12 is not in there.',
        { callout: { kind: 'staff', paras: ['So one does not number messages, but **events**: "59: message 12 now reads ...". Written, edited, deleted, a new name for the group: all get the next number. The phone reads the events in turn and builds its list from them. Decide this at the beginning. Later it is a hard change, since all phones out there would have to learn it.'] } }
      ] },
      { title: 'Several devices and tabs', body: [
        'Phone and laptop are two devices with one person. Each has its own "complete up to", but they share "read up to". So what was read on the phone is no longer bold on the laptop.',
        'Five tabs in one browser share one store. Then only one of them should send from the outbox, or each message goes out five times. The server would recognise it, but it is unnecessary load. With `navigator.locks`, one tab becomes the sender, and if it closes, the next one takes over.'
      ] },
      { title: 'If the server may not read along', body: [
        'With end-to-end encryption, the server sees only number, sender and size. Order, holes and repeats go on working, since they do not need the content. But search, previews of links and filters against spam have to move to the devices, and a new device cannot simply load old messages. Say this as the price, not as a detail.'
      ] },
      { title: 'How do you know that it works?', body: [
        'Three numbers from real phones. How long from pressing "send" to the confirmation, for 95 of 100? How often does a phone find a hole, and how long does it stay open? How old is the oldest message in the outboxes? The last one is the best alarm. If it rises, people are writing into nothing, and none of your servers reports an error.'
      ] }
    ],
    walks: [
      { label: 'client.js: the phone', lang: 'js',
        code: `// store: what survives a restart. In the browser this is IndexedDB.
export const emptyStore = () => ({ messages: new Map(), upTo: 0, outbox: [] });

export function createChat({ me, store, send, sync, newId = () => crypto.randomUUID() }) {
  let asking = false;

  function take(message) {
    store.messages.set(message.seq, message);          // twice the same one: no harm
    if (message.from === me) store.outbox = store.outbox.filter(o => o.id !== message.id);
    while (store.messages.has(store.upTo + 1)) store.upTo++;
  }

  const chat = {
    write(text) {
      store.outbox.push({ from: me, id: newId(), text });     // first keep it, then send it
      chat.flush();
    },
    // Only the oldest one. When it is confirmed, the next one follows.
    flush() { if (store.outbox[0]) send(store.outbox[0]); },

    receive(message) {
      const first = store.outbox[0]?.id;
      take(message);
      if (store.outbox[0]?.id !== first) chat.flush();
      if (message.seq > store.upTo) chat.catchUp();           // a hole: something is missing
    },
    catchUp() {
      if (asking) return;
      asking = true;
      sync(store.upTo);
    },
    // answer = null: it was lost. upTo has not moved, so the next try asks for the same.
    caughtUp(answer) {
      asking = false;
      if (!answer) return;
      const first = store.outbox[0]?.id;
      answer.messages.forEach(take);
      store.upTo = Math.max(store.upTo, answer.upTo);
      while (store.messages.has(store.upTo + 1)) store.upTo++;
      if (store.outbox[0]?.id !== first) chat.flush();
      if ([...store.messages.keys()].some(n => n > store.upTo) || answer.messages.length === 100) chat.catchUp();
    },
    view: () => [...[...store.messages.values()].sort((a, b) => a.seq - b.seq), ...store.outbox],
  };
  return chat;
}

// The ticks are not stored anywhere. They follow from the marks of the others.
export function ticks(message, others) {
  if (!message.seq) return 'waiting';
  if (others.every(o => o.read >= message.seq)) return 'read';
  if (others.every(o => o.got >= message.seq)) return 'arrived';
  return 'sent';
}`,
        notes: [
          '`take` may be called as often as you like with the same message. All the ways by which it can arrive end here: confirmation, open line, asking again.',
          '`caughtUp(null)` means that the answer was lost. Because `upTo` has not moved, nothing more needs to be done. The next try asks for the same.',
          'A timer calls `flush` and `catchUp` every few seconds, and so does each reconnection. It is not in the code here, because the tests replace the time.'
        ] },
      { label: 'server.js: numbers, repeats, marks', lang: 'js',
        code: `export function createRoom() {
  const messages = [], known = new Map(), marks = new Map();

  return {
    // The same message may come twice. The second time, the first answer is given again.
    send({ from, id, text }) {
      const key = \`\${from}/\${id}\`;
      if (!known.has(key)) {
        const message = { seq: messages.length + 1, from, id, text };
        messages.push(message);
        known.set(key, message);
      }
      return known.get(key);
    },
    // "This is all there is up to number upTo." Only with this may a phone go on.
    after(seq, limit = 100) {
      const part = messages.slice(seq, seq + limit);
      return { messages: part, upTo: part.at(-1)?.seq ?? messages.length };
    },
    // One number per person. It only ever grows, so a late packet does no harm.
    read(who, seq) {
      marks.set(who, Math.max(marks.get(who) ?? 0, Math.min(seq, messages.length)));
      return marks.get(who);
    },
    marks,
  };
}`,
        notes: ['The three rules of the server in 25 lines. In the real one, the `Map` is the `unique` rule in the database.', '`Math.max` is all that is needed so that ticks never go backwards.'] },
      { label: 'send.sql: the same with PostgreSQL', lang: 'sql',
        code: `create table rooms (id int primary key, last bigint not null default 0);
create table messages (
  room int, seq bigint, sender text, client_id text, text text,
  primary key (room, seq), unique (sender, client_id)
);

create function send(r int, who text, cid text, body text) returns messages language plpgsql as $$
declare n bigint; done messages;
begin
  update rooms set last = last + 1 where id = r returning last into n;   -- others wait here
  select * into done from messages where sender = who and client_id = cid;
  if found then
    update rooms set last = last - 1 where id = r;                       -- number not needed
    return done;
  end if;
  insert into messages values (r, n, who, cid, body) returning * into done;
  return done;
end $$;`,
        notes: [
          'The `update` locks the row of the room until the transaction is over. So the numbers become visible in turn.',
          'Tried out with eight connections that sent the same message at the same moment: one row, eight times number 1. And after 18,366 messages in one room, there was no hole.'
        ] },
      { label: 'alive.js: notice a dead line', lang: 'js',
        code: `// A ping from the page itself. If nothing at all arrives for too long, the line counts as dead.
export function keepAlive(socket, { every = 25_000, patience = 10_000, dead }) {
  let waiting;
  const heard = () => { clearTimeout(waiting); waiting = undefined; };
  const beat = setInterval(() => {
    if (waiting) return;
    socket.send('ping');
    waiting = setTimeout(() => { stop(); dead(); }, patience);
  }, every);
  const stop = () => { clearInterval(beat); heard(); socket.removeEventListener('message', heard); };
  socket.addEventListener('message', heard);
  socket.addEventListener('close', stop);
  return stop;
}`,
        notes: [
          'Any message counts as a sign of life, not only the answer to the ping.',
          'In the test with short times (every 500 ms, patience 300 ms), the frozen server was noticed after 701 ms. The browser itself had noticed nothing after 15 seconds.'
        ] },
      { label: 'the trap, on a real database', lang: 'text',
        code: `PostgreSQL 16, two connections. The first writes slowly (1 s).

number from a sequence
  phone asks after 0:   2  Hestia: soup is ready
  phone asks after 2:   (nothing)
  what is really there: 1  Magnus: is the bridge safe?
                        2  Hestia: soup is ready

number from the row of the room, same transaction
  phone asks after 0:   (nothing yet)
  and afterwards:       1  Magnus: is the bridge safe?
                        2  Hestia: soup is ready

after a transaction that was broken off
  sequence:             the next number is 4, there never is a 3
  row of the room:      the next number is 3`,
        notes: ['A sequence also leaves holes when a transaction is broken off. The PostgreSQL manual says so itself. With "this is everything up to 58" the phone would survive that, but not the overtaking.'] }
    ],
    demos: [
      {
        title: 'Two phones, one bad line',
        intro: 'Switch Magnus\' network off, let both of them write, and switch it on again. Or lose a single packet.',
        markup: `<div class="demo-controls"><button type="button" class="ch-m">Magnus writes</button><button type="button" class="ch-h">Hestia writes</button><label><input type="checkbox" class="ch-on" checked> Magnus has a network</label><button type="button" class="ch-lose">Lose the next packet to Magnus</button><label><input type="checkbox" class="ch-high"> remember only the highest number</label></div>
          <div class="demo-stage"><div class="ch-two"><section aria-label="Magnus"><h4>Magnus</h4><ol class="ch-ml"></ol></section><section aria-label="Hestia"><h4>Hestia</h4><ol class="ch-hl"></ol></section></div></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.demo-stage:has(.ch-two){min-height:270px}.ch-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ch-two h4{margin:0 0 6px}.ch-two ol{list-style:none;margin:0;padding:0;display:grid;gap:4px;align-content:start}.ch-two li{border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:14px}.ch-two .ch-w{border-style:dashed;opacity:.75}.ch-two .ch-gap{border-color:#dc2626;border-style:dashed}',
        js(root, G) {
          const $ = s => root.querySelector(s), room = [], P = { m: { name: 'Magnus', on: true, got: new Map(), upTo: 0, out: [], read: 0 }, h: { name: 'Hestia', on: true, got: new Map(), upTo: 0, out: [], read: 0 } }; let k = 0, lose = false;
          const texts = { m: ['We are late', 'Is the bridge safe?', 'Six people, all fine', 'Snow is coming', 'See you at seven'], h: ['Soup is ready', 'Yes, but one by one', 'I will leave a light on', 'Beds are made', 'Tea?'] }, say = t => G.put($('.ch-read'), t);
          const tick = (p, m) => !m.seq ? 'waiting' : m.from !== p ? '' : (P[p === 'm' ? 'h' : 'm'].read >= m.seq ? 'read' : 'sent');
          function paint() { for (const p of ['m', 'h']) { const o = P[p], top = Math.max(0, ...o.got.keys()), rows = []; for (let n = Math.max(1, top - 6); n <= top; n++) { const m = o.got.get(n); rows.push(m ? G.el('li', {}, `${n}. ${P[m.from].name}: ${m.text} ${tick(p, m)}`) : G.el('li', { class: 'ch-gap' }, `${n}. missing`)); } for (const m of o.out) rows.push(G.el('li', { class: 'ch-w' }, `${m.text} (waiting)`)); G.put($(`.ch-${p}l`), rows); } }
          function take(o, m) { o.got.set(m.seq, m); o.out = o.out.filter(x => x.id !== m.id); if ($('.ch-high').checked) o.upTo = Math.max(o.upTo, m.seq); while (o.got.has(o.upTo + 1)) o.upTo++; o.read = o.upTo; }
          function sync(o) { if (!o.on) return 0; const more = room.filter(m => m.seq > o.upTo); more.forEach(m => take(o, m)); return more.length; }
          function deliver(m) { let note = `Number ${m.seq} is with both.`; for (const p of ['m', 'h']) { const o = P[p]; if (!o.on) { note = `Number ${m.seq} is in the book. Magnus knows nothing of it.`; continue; } if (p === 'm' && lose) { lose = false; note = `Number ${m.seq} was lost on the way to Magnus. He does not know it yet.`; continue; } const before = o.upTo; take(o, m); if (m.seq > before + 1) { if ($('.ch-high').checked) note = `Magnus sees ${m.seq} and forgets that ${before + 1} is missing.`; else { note = `Magnus sees a hole after ${before}, asks "what is after ${before}?" and gets it.`; sync(o); } } } return note; }
          const flush = o => { let note = ''; while (o.on && o.out.length) { const m = { ...o.out[0], seq: room.length + 1 }; room.push(m); note = deliver(m); if (!o.got.has(m.seq)) { take(o, m); } } return note; };
          const write = p => { const o = P[p]; o.out.push({ id: ++k, from: p, text: texts[p][k % 5] }); const note = flush(o); paint(); say(note || 'Written and stored on the device. It waits for the network.'); };
          $('.ch-m').addEventListener('click', () => write('m')); $('.ch-h').addEventListener('click', () => write('h')); $('.ch-lose').addEventListener('click', () => { lose = true; say('The next packet to Magnus will be lost. Let Hestia write twice.'); });
          $('.ch-on').addEventListener('change', () => { const o = P.m; o.on = $('.ch-on').checked; if (!o.on) { say('Magnus is in the crevasse. Nobody has closed the line.'); return; } const from = o.upTo, n = sync(o), w = o.out.length; flush(o); paint(); say(`Back. "What is after ${from}?" brought ${n}, then ${w} from the outbox were sent.`); });
          paint(); say('Both have an empty list.');
        },
        read: 'Tick "remember only the highest number", lose a packet, and let Hestia write twice. The hole stays, even if Magnus switches his network off and on.'
      },
      {
        title: 'The storm after a failure',
        intro: '10,000 phones have lost their line at the same moment. The server accepts 200 per second. Each bar is one second.',
        markup: `<div class="demo-controls"><label>Waiting time <select class="st-how"><option value="same">1, 2, 4 ... 30 s, the same for all</option><option value="rand">random, up to 1, 2, 4 ... 30 s</option><option value="first">random, the first try spread too</option></select></label></div>
          <div class="demo-stage"><svg class="st-svg" viewBox="0 0 600 160" role="img" aria-labelledby="chat-storm-t chat-storm-d"><title id="chat-storm-t">Tries per second</title><desc id="chat-storm-d">One bar for each of the first 120 seconds, and a line at 200, which is what the server accepts.</desc><g class="st-g"></g></svg></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-svg{width:100%;height:auto}.st-svg rect{fill:#8a5cf6}.st-svg line{stroke:#16a34a;stroke-dasharray:4 4}',
        js(root, G) {
          const $ = s => root.querySelector(s), NS = 'http://www.w3.org/2000/svg';
          function run(how) { const w = [], put = (t, k) => (w[t] ??= []).push(k), wait = k => how === 'same' ? Math.min(30, 2 ** k) : how === 'rand' ? Math.random() * Math.min(30, 2 ** k) : Math.random() * 30; for (let i = 0; i < 10000; i++) put(how === 'first' ? Math.floor(wait(0)) : 0, 0); let left = 10000, tries = 0, t = 0; const per = []; for (; left > 0 && t < 3000; t++) { const l = w[t] || []; per.push(l.length); tries += l.length; left -= Math.min(200, l.length); for (const k of l.slice(200)) put(t + Math.max(1, Math.ceil(wait(k))), k + 1); } return { per, tries, t }; }
          function show() { const r = run($('.st-how').value), svg = $('.st-g'); svg.replaceChildren(); const h = n => Math.min(150, n / 1000 * 150); r.per.slice(0, 120).forEach((n, i) => { if (!n) return; const b = document.createElementNS(NS, 'rect'); for (const [a, v] of Object.entries({ x: i * 5, y: 155 - h(n), width: 4, height: h(n) })) b.setAttribute(a, v); svg.append(b); }); const l = document.createElementNS(NS, 'line'); for (const [a, v] of Object.entries({ x1: 0, x2: 600, y1: 155 - h(200), y2: 155 - h(200) })) l.setAttribute(a, v); svg.append(l); G.put($('.st-read'), `All are back after ${r.t.toLocaleString('en-GB')} seconds, with ${r.tries.toLocaleString('en-GB')} tries.`); }
          $('.st-how').addEventListener('change', show); show();
        },
        read: 'The green line is what the server can take. Bars are cut off at 1,000. With equal waiting times, look at how empty it is between the bars.'
      }
    ],
    mistakes: [
      { wrong: 'Sorting by the time of the phones.', right: 'If one clock is four minutes fast, answers stand before questions. The server numbers them.' },
      { wrong: 'Remembering the highest number seen.', right: 'If the answer about a hole gets lost, it stays for ever. Remember up to where you are complete.' },
      { wrong: 'Numbers from a sequence in the database.', right: '2 may be visible before 1. Take the number from the row of the room, in the same transaction.' },
      { wrong: 'A new id for each try.', right: 'Then the server cannot recognise the repeat. The id is made once, before the first try.' },
      { wrong: 'Keeping waiting messages only in the state of React.', right: 'After a reload they are gone. IndexedDB first, then send.' },
      { wrong: 'Trusting `readyState`.', right: 'It stays 1 even if nobody is there any more. Send a sign of life yourself.' },
      { wrong: 'All phones wait 1, 2, 4 seconds.', right: 'Then they come together again. Take a random time up to the limit.' }
    ],
    say: [
      'I begin with what is right, not with the connection. The truth is a list per room in the database, and the server gives each message the next number. Clocks of phones go wrong, so I only display them. The number must be taken in the same transaction, from the row of the room. With a sequence, 2 could become visible before 1.',
      'When sending, the message gets its own id first, goes into the outbox in IndexedDB, and is then sent, one after another. If no confirmation comes, the same one is sent again, and the server recognises the id. So "at least once" becomes "exactly once" on the screen.',
      'When receiving, the phone remembers up to where it is complete, not the highest number. After each reconnection and with each hole, it asks for what comes after that. The WebSocket is only the quick way. If it were gone, everything would still be right, only slower.',
      'For the ticks, I store one number per person, read up to 157, which only grows. A dead line is noticed by a sign of life every 25 seconds. And when reconnecting, everybody waits for a random time, or a million phones come back in the same second.'
    ],
    follow: [
      ['WebSocket, or server-sent events and normal requests?', 'Both work, because the truth is not in the connection. Server-sent events plus `POST` are simpler: they reconnect by themselves, and pass on the last id they have seen. For a support chat I would take that. With a WebSocket, sending costs less, and "is typing" and marks go back on the same line. For a large chat with much traffic in both directions, I take the WebSocket.'],
      ['How do you spread the connections over several servers?', 'Each connection server holds perhaps 100,000 lines and knows who hangs on it. If a message comes for a room, a distributor such as Redis or Kafka passes it to those servers that have somebody from this room. If a packet gets lost there, it is not bad, since the phone notices the hole. The connection servers keep nothing important. One can restart them at any time, if the phones are told beforehand to spread their return.'],
      ['Someone was away for two weeks. 40,000 messages are missing. What now?', 'Not all of them in turn. The server answers with "too far behind", and the phone fetches the newest 50 and remembers a known gap: 1,200 to 41,150 not loaded. If somebody scrolls up, that is filled piece by piece. The counter of unread messages comes from the numbers: newest minus read up to. For that one needs no messages at all.'],
      ['How do you show what was not sent?', 'It stands in the list at once, with a small clock. After about ten seconds without success, a sentence appears: "Not sent yet, will be tried again". Only if the server really refuses it, for instance because one is no longer in the group, does it become red, with "Try again" and "Delete". A missing network is no error of the message.'],
      ['Is a CRDT not better?', 'For a chat, no. CRDTs help if several people change the same thing at the same time without a server. A message is written by one person and then hardly changes any more. There is a server that everybody asks, so it can simply decide the order. That is less code, less data, and one can explain it. For a text that is edited together it is different.']
    ],
    quiz: [
      ['Why is sorting by the time of the phone wrong, although all see the same order?', 'If a clock is fast, the answer stands before the question.'],
      ['The phone has 1, 2 and 5. From where does it ask?', 'After 2. It is complete up to there.'],
      ['The confirmation did not come. Which id does the second try have?', 'The same one. Otherwise the message is there twice.'],
      ['Why may 2 be visible before 1 with a sequence?', 'The number is taken at the start, but visible at the end of the transaction.'],
      ['200 people, 100 messages. How many entries for "read"?', '200 numbers, one per person, instead of 19,900.'],
      ['The server is frozen. What does `readyState` say after 15 seconds?', 'Still 1, so open. No `close`, no `error`.'],
      ['Why 1,352 seconds instead of 70 after the failure?', 'All waited equally long and came together. In between, the server had nothing to do.']
    ],
    takeaways: [
      'The truth is a numbered list on the server.',
      'The number per room, in the same transaction.',
      'An id before the first try, the same for each repeat.',
      'First store it, then send it, one after another.',
      '"Complete up to" is not "highest number seen".',
      'One mark per person. It only grows.',
      'A dead line says nothing. Ask it.',
      'Come back at random times.'
    ],
    related: ['realtime-polling-sse-ws', 'chat-ui-autoscroll-optimistic', 'design-offline-first-app', 'retry-backoff-jitter', 'notification-bell-realtime-tabs'],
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
      good: [
        'Truth is a per-room numbered list on the server; the socket is only the fast path. Client: id before the first try, durable outbox sent one by one, and "complete up to" (not the highest seen) for `?after=`. In 1,000 simulated bad networks, dropping any one rule broke nearly all of them.',
        'Number taken from the room\'s row in the same transaction: with a Postgres sequence, 2 was visible before 1 and the reader skipped 1 for good. Read state is one growing number per person. App-level heartbeat, and random waits on reconnect (70 s instead of 1,352 s).'
      ],
      code: { lang: 'js', tags: ['chat', 'offline', 'ordering', 'idempotency'], src: "function take(message) {\n  messages.set(message.seq, message);                       // twice: no harm\n  outbox = outbox.filter(o => o.id !== message.id);\n  while (messages.has(upTo + 1)) upTo++;                    // complete up to here\n}\nsocket.onmessage = e => {\n  const message = JSON.parse(e.data);\n  take(message);\n  if (message.seq > upTo) catchUp();                        // hole: GET ?after=upTo\n};\n// server, one transaction: update rooms set last = last + 1 ... returning last" }
    }
  });
})();
