(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the server, three tabs with number and lock, the line, the channel.
  const fr = (what, srv, tabs, line, talk, note) => `${T(12, 20, what, 'd-warn')}${B(12, 34, 170, 44, 'f-green', ['server: ' + srv, 'd-small'])}
    ${tabs.map(([n, k], i) => (k === 'gone' ? B(230 + i * 164, 34, 150, 64, 'f-none d-dash', ['closed', S]) : B(230 + i * 164, 34, 150, 64, k === 'lock' ? 'f-yellow' : 'f-blue', ['tab ' + 'ABC'[i] + ': ' + n, 'd-bold'], [k === 'lock' ? 'has the line' : 'waits for the lock', S]))).join('')}
    ${line ? A(line[1] ? `M97 80 V112 H${305 + line[0] * 164} V102` : `M${305 + line[0] * 164} 100 V112 H97 V82`, line[1]) + T(112, 106, line[2], S) : ''}${talk ? `${L('M305 136 H633')}${[0, 1, 2].map(i => talk[1].includes(i) ? A(`M${305 + i * 164} 136 V102`, '-good') : '').join('')}${T(469, 154, 'channel: ' + talk[0], M + ' d-mid')}` : ''}${T(12, 190, note)}`;

  registerGuide('notification-bell-realtime-tabs', {
    schema: 2,
    id: 'notification-bell-realtime-tabs', track: 'design', order: 17, level: 'Medium',
    title: 'Design a notification bell: unread count, live updates and multiple tabs',
    concepts: ['realtime', 'architecture', 'state', 'accessibility'],
    verified: '2026-12-25',
    goal: 'In a hedgehog hospital, volunteers get a note when an animal arrives, eats again, or needs medicine. Mina has six tabs open. The bell says 3 in one tab, 5 in another, and 0 in a third one, and since this morning a seventh tab does not load at all. By the end of this guide you will be able to design a bell with one number that is right everywhere: one line to the server for all tabs, a simple rule for "seen", messages that may arrive twice or late, and a screen reader that is not interrupted twenty times.',
    question: ['Design a notification bell.'],
    ask: [
      'A bell in the header shows a **number**, and a press opens a **list**. What does the page load, and when?',
      'What does the number **mean**? When does it go down?',
      'Somebody has **ten tabs** open. How many connections are there, and how do all tabs show the same?',
      'The laptop was asleep for an hour. What happens when it **wakes up**?'
    ],
    plain: 'The bell shows how many things are new since you last looked. It is the same number in all tabs. When you open the list, the number goes away everywhere, and the new entries are marked, so you can find them.',
    expects: [
      'That you ask what the number means: **new since I looked** or **not read yet**.',
      'That "seen" is one position and not a list of 500 ids.',
      'That many tabs share **one** line, and that another tab takes over when the first one closes.',
      'That a message may come **twice or late**, and nothing goes wrong.',
      'That after a break, the missing ones are fetched, and nobody hopes that there were none.'
    ],
    words: [
      ['Badge', 'The small number on the bell.'],
      ['Seen', 'Mina has opened the list, and the entry was in it.'],
      ['Read', 'Mina has opened this one entry.'],
      ['`seq`', 'A number that grows with each notification of one person: 41, 42, 43.'],
      ['Watermark', 'One position: everything up to here is seen.'],
      ['Snapshot', 'What the server has counted at one moment, with the last `seq` that it counted.'],
      ['SSE', 'Server-Sent Events: one long answer, in which the server writes line after line.'],
      ['`EventSource`', 'The browser object for SSE. It connects again by itself.'],
      ['`Last-Event-ID`', 'A header with which the browser says what it received last.'],
      ['Web Lock', 'A name that only one tab can hold at a time. The others wait in a queue.'],
      ['Leader', 'The tab that holds the lock and has the line.'],
      ['`BroadcastChannel`', 'A loudspeaker between all tabs of a site.'],
      ['Live region', 'A place whose changes a screen reader reads aloud.'],
      ['Push', 'A message to the device while no page is open. Not part of this design.']
    ],
    prereqs: [
      ['realtime-polling-sse-ws', 'asking again and again, SSE and WebSockets'],
      ['toast-notification-system', 'the short messages in the corner'],
      ['news-feed-client-data-layer', 'answers that are old, and changes that wait']
    ],
    analogy: {
      title: 'the log book and the radio',
      paras: [
        'In the old hedgehog hospital, there was a **log book**. Every message got the next number: 41, a new animal, 42, number 17 has eaten. When Mina came in, Mina read to the end and drew a **pencil line** under the last entry. The next day, everything below the line was new. One line was enough. Nobody put a tick beside each of the 500 entries.',
        'The messages came over the **radio**. There were ten people in the room, but only one of them wore the headphones and called out: "43, a new one from the park!" All others wrote it down. When this person went home, the next one took the headphones and asked first: "My last one is 43. What did I miss?" And if somebody called out 43 twice, nothing happened. It was in the book already.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 216', title: 'Small first, the rest later',
        desc: 'Three requests. When the page opens: a snapshot with count 3, up to 42, seen to 39, 60 bytes. While the page is open: one line with new entries. When somebody opens the bell: the list with 20 entries, and the message that everything up to 43 is seen.',
        caption: 'Most page views never open the bell. So the page loads **three numbers** and not twenty entries.',
        svg: `${[['the page opens', 'GET /bell', '{ count: 3, upTo: 42, seenTo: 39 }', 'f-blue'], ['the page is open', 'GET /bell/stream?after=42', 'id: 43 … id: 44 …', 'f-green'], ['the bell is pressed', 'GET /bell/list', '20 entries, and a cursor', 'f-grey'], ['', 'POST /bell/seen', '{ upTo: 44 }', 'f-yellow']].map(([w, r, d, f], i) => `${T(12, 36 + i * 52, w, 'd-bold')}${B(180, 14 + i * 52, 210, 36, f, [r, M])}${T(410, 36 + i * 52, d, M)}`).join('')}`
      },
      {
        id: 'line', viewBox: '0 0 720 206', title: 'One pencil line instead of 500 ticks',
        desc: 'A row of entries 36 to 44. The pencil line stands after 39. 40 to 44 are new: the bell shows 5. The server counted up to 42, so 3 come from the snapshot, 43 and 44 came over the line. Reading single entries is a different mark: 37 and 41 are read.',
        caption: 'The number has two parts: what the **server** counted, and what came over the line **after** that.',
        svg: `${[36, 37, 38, 39, 40, 41, 42, 43, 44].map((n, i) => B(12 + i * 78 + (n > 39 ? 0 : 0), 60, 68, 44, n <= 39 ? 'f-grey' : n <= 42 ? 'f-green' : 'f-blue', [String(n), 'd-bold'])).join('')}${`<path class="d-arrow" d="M321 20 V50"/>`}${T(321, 14, 'seenTo: 39', 'd-warn d-mid')}
          ${T(168, 130, 'seen', 'd-dim d-mid')}${T(436, 130, 'snapshot: 3', 'd-good d-mid')}${T(631, 130, 'after it: 2', 'd-text d-mid')}${T(12, 176, 'on the bell: 3 + 2 = 5', 'd-bold')}${T(708, 176, 'read is another mark, one for each entry', 'd-dim d-end')}`
      },
      {
        id: 'tabs', viewBox: '0 0 720 230', title: 'Ten tabs, one pair of headphones',
        desc: 'On the left ten tabs with a line each to the server: with HTTP 1.1 a browser allows six connections to one address, so the seventh tab waits for ever. On the right one tab has the line and passes everything on through a channel to the others.',
        caption: 'With HTTP/1.1, **six** long lines are all that a browser opens to one address. The next page does not even load.',
        svg: `${T(12, 22, 'each tab for itself', 'd-bad')}${Array.from({ length: 8 }, (_, i) => `${B(12, 36 + i * 23, 60, 19, i < 6 ? 'f-blue' : 'f-red')}${i < 6 ? L(`M74 ${45 + i * 23} L226 ${100 + i * 5}`) : T(84, 50 + i * 23, 'waits for ever', 'd-bad d-small')}`).join('')}${B(230, 86, 90, 50, 'f-green', 'server')}
          ${T(392, 22, 'one for all', 'd-good')}${B(392, 86, 90, 50, 'f-green', 'server')}${A('M484 111 H536', '-good')}${B(540, 90, 76, 42, 'f-yellow', ['the line', 'd-small'])}${Array.from({ length: 7 }, (_, i) => `${B(660, 36 + i * 25, 48, 19, 'f-blue')}${L(`M618 111 L658 ${45 + i * 25}`)}`).join('')}${T(612, 222, 'channel', 'd-dim d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 208', title: 'Late, twice, and still right',
        desc: 'Three rules. Seen: take the larger number, so an old message seen 40 cannot take back seen 44. Entries: stored by seq, the same one twice is one. Read: only ever added. Two tabs that hear the same messages in another order end with the same state.',
        caption: 'All three rules only ever **grow**. So the order does not matter, and doubles do no harm.',
        svg: `${[['seen', 'max(44, 40)', '44', 'an old message changes nothing'], ['entries', '43, 44, 43', '43, 44', 'stored under their number'], ['read', '41, then 41', '41', 'a mark that is never taken back']].map(([a, b, c, d], i) => `${T(12, 40 + i * 62, a, 'd-bold')}${B(110, 18 + i * 62, 150, 38, 'f-grey', [b, 'd-mono'])}${A(`M262 ${37 + i * 62} H306`)}${B(310, 18 + i * 62, 90, 38, 'f-green', [c, 'd-mono d-bold'])}${T(420, 41 + i * 62, d, 'd-dim')}`).join('')}`
      },
      {
        id: 'burst', viewBox: '0 0 720 196', title: 'Twenty messages, one sentence',
        desc: 'A time line: twenty notifications arrive within two seconds. The number on the bell changes each time. The screen reader hears nothing until it has been quiet for three seconds, and then one sentence: 20 new notifications.',
        caption: 'The eye can ignore a number that changes. The ear cannot. So the ear gets **one** sentence.',
        svg: `${L('M130 100 H700')}${Array.from({ length: 20 }, (_, i) => L(`M${150 + i * 9} 84 V100`)).join('')}${T(12, 90, 'arrive', 'd-bold')}${T(12, 42, 'the number', 'd-bold')}${B(140, 22, 200, 32, 'f-blue', ['1, 2, 3, … 20', M])}${B(346, 22, 354, 32, 'f-blue', ['20', M])}
          ${T(12, 152, 'the ear', 'd-bold')}${B(140, 132, 368, 32, 'f-none d-dash', ['nothing, wait until it is quiet', 'd-small'])}${B(514, 132, 186, 32, 'f-green', ['"20 new notifications"', 'd-small'])}${T(420, 118, '3 s', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 720 204', title: 'Three tabs of Mina',
      desc: 'Seven frames with the server, three tabs and the channel. Tab A gets the lock and the snapshot, shares it, a new entry arrives over the line, Mina looks in tab B and all go to zero, tab A is closed, tab B takes over and asks what it has missed, and an old message changes nothing.',
      svg: `<g class="step-frame" data-caption="Step 1: three tabs open. All ask for the lock with the same name. Tab A was first and gets it.">${fr('three tabs open', 'up to 42', [['?', 'lock'], ['?', ''], ['?', '']], [0, '', 'GET /bell'], null, 'Only tab A talks to the server.')}</g>
        <g class="step-frame" data-caption="Step 2: tab A passes the snapshot on. All three show the same number, from one request.">${fr('the snapshot is shared', 'up to 42', [['3', 'lock'], ['3', ''], ['3', '']], null, ['snapshot 3, up to 42', [1, 2]], 'One request, three bells.')}</g>
        <g class="step-frame" data-caption="Step 3: a new hedgehog arrives. Entry 43 comes over the line to tab A and through the channel to the others.">${fr('entry 43', 'up to 43', [['4', 'lock'], ['4', ''], ['4', '']], [0, '-good', '43'], ['entry 43', [1, 2]], 'Three from the snapshot, one after it.')}</g>
        <g class="step-frame" data-caption="Step 4: Mina opens the bell in tab B. The pencil line goes to 43, in all tabs at once, and tab B tells the server.">${fr('Mina looks, in tab B', 'seen to 43', [['0', 'lock'], ['0', ''], ['0', '']], [1, '', 'POST seen 43'], ['seen 43', [0, 2]], 'It does not need the line for this. Each tab may send.')}</g>
        <g class="step-frame" data-caption="Step 5: tab A is closed. The browser gives the lock to the next one in the queue. In the meantime entry 44 has arrived.">${fr('tab A is closed', 'up to 44', [['', 'gone'], ['0', 'lock'], ['0', '']], null, null, 'Nobody has to notice it. The browser gives the lock on.')}</g>
        <g class="step-frame" data-caption="Step 6: tab B opens the line and says where it stands: after 43. The server sends 44, which was missed.">${fr('tab B takes over', 'up to 44', [['', 'gone'], ['1', 'lock'], ['1', '']], [1, '-good', 'after=43: 44'], ['entry 44', [2]], '"My last one is 43. What did I miss?"')}</g>
        <g class="step-frame" data-caption="Step 7: a message that was slow arrives: seen 40. The larger number stays. Nothing happens.">${fr('an old message', 'up to 44', [['', 'gone'], ['1', 'lock'], ['1', '']], null, ['seen 40', [1, 2]], 'max(43, 40) is 43.')}</g>`
    }],
    bigPicture: [
      'The bell looks like a small component with a red dot. The component is indeed small. The difficult part is **agreement**: the server, six tabs and a phone all have an opinion about one number.',
      { figure: 'parts' },
      'A good way through the interview: first ask what the number means. Then the three requests above. Then "seen" as one position. Then the tabs, which is where most of the talk will happen. At last the wake-up, the ears and the eyes.',
      'How a line to the server works, and when to take SSE, WebSockets or plain asking, is in the guide on polling, SSE and WebSockets. Here we choose SSE, because messages only go in one direction, and the browser connects again by itself.'
    ],
    stepsIntro: [
      'The hospital has about 300 volunteers, and each one gets 5 to 50 notes in a day.'
    ],
    steps: [
      {
        title: 'ask what the number means',
        body: [
          'Two things are often mixed up. **Seen**: Mina has opened the list, and the entry was in it. **Read**: Mina has pressed this entry. If the badge counts what is not read, it stands at 214 for most people, and nobody looks at it any more. So the badge counts what is **new since the last look**, and in the list, entries that were not read are bold.',
          'Then ask: "How new must it be?" A minute is fine for most apps, and then you can simply ask once in a minute and need no line at all. In the hospital, "needs medicine now" is a reason for a line.',
          'And: "What may be a notification?" If everything rings, nothing does. This is not a question for the frontend, but a good moment to ask it.'
        ]
      },
      {
        title: 'draw a pencil line',
        body: [
          { figure: 'line' },
          'Each entry gets the next number, `seq`, for this person. "Seen" is then one number, `seenTo`. To mark everything as seen, one short request is enough, also for 500 entries.',
          'It also solves a race. Mina presses the bell, and in the same moment entry 44 arrives. With "mark **all** as seen", 44 is gone, although Mina has never had it on the screen. With "seen up to **43**", 44 stays new.',
          'The page cannot count everything itself, because it does not have all entries. So the server sends its count together with the last number that it counted. What comes after this number, the page counts. Without `upTo`, an entry that is in the count **and** comes over the line would be counted twice.'
        ]
      },
      {
        title: 'make messages harmless',
        body: [
          { figure: 'order' },
          'A message can come twice: once with the list and once over the line. It can come late, or before the snapshot. Instead of preventing this, we make it harmless. `seenTo` takes the larger value. Entries are stored under their number. "Read" is only ever added.',
          'So any mixture of messages leads to the same state. In our test, 16 messages were played in 2,000 different orders, each one twice, and the state was always the same.',
          'This property is what makes all the rest simple: tabs may tell each other everything, also what they know already. The price is that you cannot take "seen" back. If the product wants "mark as unread", it is a change of its own, with a time, and the newest one wins.'
        ]
      },
      {
        title: 'let one tab have the line',
        body: [
          { figure: 'tabs' },
          'Why not a line for each tab? With HTTP/1.1, a browser opens six connections to one address, for all tabs together. A line never ends. With six tabs, the seventh gets nothing any more, not even its HTML. That was Mina\'s seventh tab. HTTP/2 lifts this limit, but the server still holds ten lines for one person.',
          'So the tabs must agree on one. A **Web Lock** does it: all ask for the lock "bell". One gets it, opens the line, and keeps the lock as long as it lives. When the tab is closed or crashes, the browser gives the lock to the next one. No heartbeats, no votes. All current browsers have had it since March 2022.',
          'The leader passes on what it hears through a `BroadcastChannel`. And a new tab says "hello" there, and gets everything that the others know, without asking the server.',
          { stepper: 'day' },
          'A `SharedWorker` is the other way: one worker for all tabs, which has the line. It is a clean idea, but Chrome on Android has it only since spring 2026, so check whom you must serve.'
        ]
      },
      {
        title: 'ask what was missed',
        body: [
          'A line breaks. In a tunnel, when the server is restarted, when the laptop sleeps. `EventSource` connects again by itself and sends `Last-Event-ID`, the number of the last entry it has received. The server begins after it. We ran this against a small server that hung up after 3: the browser object came back with 3 and got 4 and 5.',
          'When another **tab** takes over, there is no such header, because it has never had a line. So it says in the address where it stands: `?after=43`. It knows this from the channel.',
          'Two cases need more. If the break was long, and the server would have to send 900 entries, it should say so, and the page takes a new snapshot instead. And if the server refuses, with a 401 or a 500, `EventSource` gives up **for ever**. Then the leader must notice it, give the lock back, wait and join the queue again.'
        ]
      },
      {
        title: 'open the list',
        body: [
          'The list is loaded at the first press, or when the pointer comes near. 20 entries and a cursor for older ones. Each entry is a **link** to the thing it speaks of: the animal, the box, the plan. A notification that you can only read is half of one.',
          'With the press, `seenTo` moves, and the number goes to 0 in all tabs. But now Mina needs to find the new ones in the list. So the page remembers where the pencil line stood **before** this press, and writes "New" beside everything after it. The mark stays until the list is closed.',
          'What if the request for "seen" fails? Nothing is taken back. A number that comes back after a look is more annoying than useful. The next look sends a larger number anyway, and it covers this one as well.'
        ]
      },
      {
        title: 'be kind to ears and eyes',
        body: [
          { figure: 'burst' },
          'The bell is a real button with a name: "Notifications, 3 new notifications". The red number itself is hidden from the screen reader, or it would hear "3" twice. More than 99 is written as "99+", because nobody decides differently at 214, and the header does not break.',
          'A new entry changes the name of the button silently. For somebody who does not see the number, a `role="status"` says one sentence, but only when it has been quiet for three seconds. For "needs medicine now", there may be an exception. For "has eaten again", never.',
          'After the press, the list follows the button in the page. Escape closes it, and the focus goes back to the bell. It is a list of links and not a `menu`, so Tab works as everywhere. And colour alone is not enough: beside the dot stands the word "New".'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which way for how many?' },
      { table: { title: 'It does not always need a line', head: ['Way', 'Good when', 'Costs'], rows: [['ask once in a minute, only in visible tabs', 'a minute is fine', 'many small requests, but the simplest server'], ['SSE, one tab for all', 'seconds matter, one direction', 'open lines, a lock, a channel'], ['WebSocket', 'the page has one already, for example for a chat', 'connecting again and missed entries are your work'], ['Push', 'also when no page is open', 'permission of the person, a service worker, much restraint']] } },
      'If you choose asking, use the same three numbers and the same rules. The bell does not know where its messages come from. So you can begin with asking, and change to a line later without touching the component.'
    ],
    staffIntro: 'A senior answer adds four things: fewer notifications, the moment when all come back at once, other devices and other people, and what to measure.',
    staffPoints: [
      { title: 'The best bell rings less', body: [
        'Twelve entries "Box 4 was cleaned" are one entry: "12 boxes were cleaned". Combine on the server, by kind and by thing, as long as the entry was not seen. A combined entry gets a **new number**, so it is new again, and the old one is replaced. And give people a switch for each kind. The number to watch is not "sent", but "how many of ten entries are opened".'
      ] },
      { title: 'When everybody comes back', body: [
        'The server is restarted, and 300 lines break in the same second. With a million people it is a wave that knocks the server over again. SSE has a field `retry:` for the waiting time. Send a different value to each one, for example between 2 and 20 seconds. And the question "what did I miss?" must be cheap: an index on person and `seq`, nothing else.',
        { callout: { kind: 'staff', paras: ['Say this without being asked. An interviewer who has run such a system will smile.'] } }
      ] },
      { title: 'Another device, another person', body: [
        'If Mina looks on the phone, the number on the computer should go as well. So "seen" is also a message on the line, and not only an answer. And if somebody else signs in on this computer, the names of lock and channel must differ, because an old tab may still be open. That is why the person is part of the name here. At the logout, all tabs hear it through the channel and close.'
      ] },
      { title: 'Measure the way', body: [
        'Three numbers show whether it works: the time from "written" to "shown", how many entries came only through "what did I miss?", and how often the count of the page differs from the count of the server. For the last one, let the server send its count once in a while with an entry, and compare quietly. If they differ, take the one of the server and write a line in the log.'
      ] }
    ],
    walks: [
      { label: 'state.js: rules that only grow', lang: 'js',
        code: `// state.js: what a tab knows. Each action may come twice, late or in another order
export const EMPTY = { snap: { count: 0, upTo: 0, seenTo: 0 }, items: {}, seenTo: 0, read: {} };

export function bell(old, action) {
  switch (action.type) {
    case 'snapshot': {                                   // { count, upTo, seenTo } counted by the server
      const newer = action.snap.upTo > old.snap.upTo || (action.snap.upTo === old.snap.upTo && action.snap.seenTo > old.snap.seenTo);
      return { ...old, snap: newer ? action.snap : old.snap, seenTo: Math.max(old.seenTo, action.snap.seenTo) };
    }
    case 'items': {                                      // from the line, a page of the list, another tab
      const items = { ...old.items };
      for (const item of action.items) items[item.seq] = item;       // the same one twice is one
      return { ...old, items };
    }
    case 'seen': return { ...old, seenTo: Math.max(old.seenTo, action.upTo) };       // only ever forwards
    case 'read': return { ...old, read: { ...old.read, [action.seq]: true } };
    case 'join': {                                       // everything that another tab knows
      const { state } = action;
      const joined = bell(bell(old, { type: 'snapshot', snap: state.snap }), { type: 'items', items: Object.values(state.items) });
      return { ...joined, seenTo: Math.max(joined.seenTo, state.seenTo), read: { ...joined.read, ...state.read } };
    }
    default: throw new Error(\`Unknown action: \${action.type}\`);
  }
}

export const newest = ({ snap, items }) => Math.max(snap.upTo, ...Object.keys(items).map(Number));

export function unseen({ snap, items, seenTo }) {        // the number on the bell
  const before = seenTo >= snap.upTo ? 0 : snap.count;   // counted by the server up to snap.upTo
  const after = Object.keys(items).filter(seq => seq > snap.upTo && seq > seenTo).length;
  return before + after;
}
export const list = ({ items }) => Object.values(items).sort((a, b) => b.seq - a.seq);`,
        notes: [
          '`unseen` adds two parts: the count of the server up to `upTo`, and the entries after it. If the pencil line is behind `upTo`, the first part is 0.',
          'If another device has moved the pencil line to somewhere in the middle, the page cannot know the exact number. It shows the old one until the next snapshot. That is why saving "seen" answers with a new snapshot.'
        ] },
      { label: 'tabs.js: one line for all tabs', lang: 'js',
        code: `// tabs.js: many tabs, one line to the server
import { EMPTY, bell, newest } from './state.js';

export function openBell({ person, listen, load, saveSeen, saveRead, retry = 5000 }) {
  const channel = new BroadcastChannel(\`bell:\${person}\`), closed = new AbortController(), listeners = new Set();
  let state = EMPTY;

  function apply(action) { state = bell(state, action); listeners.forEach(tell => tell()); }
  function share(action) { apply(action); channel.postMessage(action); }        // here, and in all other tabs

  channel.onmessage = ({ data }) => {
    if (data.type === 'hello') channel.postMessage({ type: 'join', state });     // a new tab gets what we know
    else apply(data);
  };
  channel.postMessage({ type: 'hello' });

  // The first tab gets the lock and keeps it. The others wait, and one of them follows.
  function wait() {
    navigator.locks.request(\`bell:\${person}\`, { signal: closed.signal }, async () => {
      share({ type: 'snapshot', snap: await load() });
      if (closed.signal.aborted) return;
      await new Promise((done, fail) => {
        const hangUp = listen(newest(state), item => share({ type: 'items', items: [item] }), fail);   // from where we are
        closed.signal.addEventListener('abort', () => { hangUp(); done(); }, { once: true });
      });
    }).catch(() => { if (!closed.signal.aborted) setTimeout(wait, retry); });    // the line is dead: join the queue again
  }
  wait();

  return {
    get: () => state,
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); },
    older: items => share({ type: 'items', items }),
    look() {                                             // the panel was opened
      const upTo = newest(state);
      if (upTo <= state.seenTo) return;
      share({ type: 'seen', upTo });
      saveSeen(upTo).then(snap => share({ type: 'snapshot', snap }), () => {});
    },
    read(seq) { share({ type: 'read', seq }); saveRead(seq).catch(() => {}); },
    close() { closed.abort(); channel.close(); },
  };
}`,
        notes: [
          'A lock is held as long as the promise inside is open. The promise ends when the tab is closed, or fails when the line is dead.',
          'A channel does not send to itself. So `share` changes the own state and tells the others.',
          '`hello` may be answered by nine tabs. That is nine times the same, and it does no harm.'
        ] },
      { label: 'listen.js: the line itself', lang: 'js',
        code: `// listen.js: the line itself. The browser connects again and says where it was
export function listen(after, onItem, onDead) {
  const line = new EventSource(\`\${listen.base ?? ''}/bell/stream?after=\${after}\`);
  line.onmessage = event => onItem(JSON.parse(event.data));     // each one has "id: <seq>"
  line.onerror = () => { if (line.readyState === EventSource.CLOSED) onDead(new Error('refused')); };   // 401, 500
  return () => line.close();
}
// On the server: start after the header Last-Event-ID, and if it is missing after ?after=`,
        notes: [
          'After a broken line, the browser connects again to the same address with the old `after`. The header `Last-Event-ID` is newer, so the server must look at it first.',
          '`EventSource` cannot send headers of your own. The visit has to be in a cookie.'
        ] },
      { label: 'Bell.jsx: number, sentence, list', lang: 'jsx',
        code: `// Bell.jsx
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { list, unseen } from './state.js';

const words = n => (n === 1 ? '1 new notification' : \`\${n > 99 ? 'More than 99' : n} new notifications\`);

function useCalm(count, wait) {                          // say it when it is quiet again
  const [said, setSaid] = useState(''), before = useRef(count);
  useEffect(() => {
    if (count <= before.current) { before.current = count; setSaid(''); return; }
    const timer = setTimeout(() => { setSaid(words(count - before.current)); before.current = count; }, wait);
    return () => clearTimeout(timer);
  }, [count, wait]);
  return said;
}

export function Bell({ source, wait = 3000 }) {
  const state = useSyncExternalStore(source.subscribe, source.get, source.get);
  const [open, setOpen] = useState(false), [line, setLine] = useState(0), button = useRef(null);
  const count = unseen(state), said = useCalm(count, wait);

  function toggle() {
    if (!open) { setLine(state.seenTo); source.look(); }    // remember what was new at this moment
    setOpen(!open);
  }
  return (
    <div onKeyDown={event => { if (event.key === 'Escape' && open) { setOpen(false); button.current.focus(); } }}>
      <button type="button" ref={button} aria-expanded={open} onClick={toggle} aria-label={count ? \`Notifications, \${words(count)}\` : 'Notifications'}>
        <svg aria-hidden="true" width="24" height="24"><use href="#bell" /></svg>
        {count > 0 && <span className="badge" aria-hidden="true">{count > 99 ? '99+' : count}</span>}
      </button>
      <span role="status" className="visually-hidden">{said}</span>
      {open && (
        <section aria-label="Notifications">
          <ul>
            {list(state).map(item => (
              <li key={item.seq} className={state.read[item.seq] || item.read ? 'read' : undefined}>
                <a href={item.href} onClick={() => source.read(item.seq)}>{item.text}</a>{item.seq > line && <b> New</b>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}`,
        notes: [
          '`line` keeps the old pencil line for as long as the list is open.',
          '`useCalm` starts its timer again with each new entry, so it speaks only after a pause. In a day without a pause it would never speak. Then add a longest wait, as in the guide on autosave.'
        ] },
      { label: 'tabs.test.js: real locks, a real channel', lang: 'js',
        code: `// @vitest-environment node
// tabs.test.js: Node has real locks and real channels, jsdom does not
import { afterEach, describe, expect, test } from 'vitest';
import { unseen } from './state.js';
import { openBell } from './tabs.js';

const item = seq => ({ seq, text: \`Hedgehog \${seq}\`, href: \`/hedgehogs/\${seq}\` });
const pause = (ms = 40) => new Promise(done => setTimeout(done, ms));

function createServer(first) {                           // one person, several tabs
  const all = Array.from({ length: first }, (_, i) => item(i + 1)), lines = new Set(), dead = new Set(), log = { opened: 0, most: 0, loads: 0 };
  let seenTo = 0;
  const snap = () => ({ count: all.filter(({ seq }) => seq > seenTo).length, upTo: all.length, seenTo });
  return {
    log, lines,
    add() { all.push(item(all.length + 1)); for (const line of lines) line(all.at(-1)); },
    listen(after, onItem, onDead) {
      all.filter(({ seq }) => seq > after).forEach(onItem);           // what was missed
      lines.add(onItem); dead.add(onDead); log.opened++; log.most = Math.max(log.most, lines.size);
      return () => lines.delete(onItem);
    },
    kill() { lines.clear(); for (const fail of dead) fail(new Error('refused')); dead.clear(); },
    load: async () => { log.loads++; return snap(); },
    saveSeen: async upTo => { seenTo = Math.max(seenTo, upTo); return snap(); },
    saveRead: async () => {},
  };
}

describe('ten tabs, with real locks and a real channel', () => {
  let tabs = [];
  afterEach(async () => { tabs.forEach(tab => tab.close()); tabs = []; await pause(); });
  const open = server => { const tab = openBell({ person: 'mina', retry: 20, ...server }); tabs.push(tab); return tab; };

  test('one line, and all show the same number', async () => {
    const server = createServer(4);
    for (let i = 0; i < 10; i++) open(server);
    await pause(); server.add(); await pause();
    expect([server.log.opened, server.log.loads]).toEqual([1, 1]);
    expect(tabs.map(tab => unseen(tab.get()))).toEqual(Array(10).fill(5));
  });

  test('looking in one tab clears all of them', async () => {
    const server = createServer(4);
    const [one, two] = [open(server), open(server)]; await pause();
    two.look(); await pause();
    expect([unseen(one.get()), unseen(two.get())]).toEqual([0, 0]);
    server.add(); await pause();
    expect([unseen(one.get()), unseen(two.get())]).toEqual([1, 1]);
  });

  test('the tab with the line is closed: another one follows, and nothing is missed', async () => {
    const server = createServer(4);
    const [first, second, third] = [open(server), open(server), open(server)]; await pause();
    first.close(); server.add(); server.add(); await pause(); server.add(); await pause();
    expect([server.log.opened, server.log.most, server.lines.size]).toEqual([2, 1, 1]);
    expect([unseen(second.get()), unseen(third.get())]).toEqual([7, 7]);
  });

  test('a tab that comes later learns everything from the others', async () => {
    const server = createServer(0);
    open(server); await pause(); server.add(); server.add(); await pause();
    const late = open(server); await pause();
    expect([unseen(late.get()), server.log.opened, server.log.loads]).toEqual([2, 1, 1]);
  });

  test('a dead line is opened again, from the last one', async () => {
    const server = createServer(2);
    const tab = open(server); await pause();
    server.kill(); server.add(); await pause(80);
    expect([unseen(tab.get()), server.log.opened, server.lines.size]).toEqual([3, 2, 1]);
  });
});`,
        notes: [
          'These 5 tests and 5 more for state and component passed with Vitest 5.1.2. Node 24 has locks and channels, so the "tabs" are real clients, although they live in one process.',
          'Real tabs that sleep in the background, and the limit of six connections, were not tested here. Try it with seven windows and a local server without HTTP/2.'
        ] }
    ],
    demos: [
      {
        title: 'Four tabs in one window',
        intro: 'Send entries, look in any tab, close the one with the line, and open it again.',
        markup: `<div class="demo-controls"><button type="button" class="nb-add">New entry</button><label class="nb-check"><input type="checkbox" class="nb-share" checked> the tabs share one line</label></div>
          <div class="demo-stage"><p class="nb-server"></p><div class="nb-tabs"></div></div><p class="demo-readout nb-read" aria-live="polite"></p>`,
        css: '.nb-check{flex-direction:row!important;align-items:center;gap:6px!important}.nb-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.nb-tab{border:1px solid #64748b;border-radius:10px;padding:12px;display:grid;gap:8px;justify-items:start}.nb-lead{border:2px solid #fbbf24}.nb-off{opacity:.55;border-style:dashed}.nb-num{display:inline-block;min-width:1.4em;text-align:center;border-radius:999px;background:#dc2626;color:#fff;font-weight:700;padding:1px 7px}.nb-zero{background:none;color:inherit}',
        js(root, G) {
          const $ = s => root.querySelector(s); let last = 42, seenTo = 39, tabs, queue;
          function reset(say) { tabs = 'ABCD'.split('').map(name => ({ name, open: true, last, seenTo })); queue = [...tabs]; draw(say); }
          const share = () => $('.nb-share').checked, leader = () => queue[0], hears = t => t.open && (share() ? Boolean(leader()) : true), num = t => t.last - t.seenTo;
          function add() { last++; tabs.filter(hears).forEach(t => { t.last = last; }); draw(share() ? (leader() ? 'Entry ' + last + ' came over the line of tab ' + leader().name + ' and through the channel to the others.' : 'No tab is open. The server keeps entry ' + last + '.') : 'Entry ' + last + ' was sent ' + tabs.filter(t => t.open).length + ' times, once for each tab.'); }
          function look(t) { if (t.seenTo === t.last) return draw('Tab ' + t.name + ': nothing new.'); seenTo = Math.max(seenTo, t.last); t.seenTo = t.last; if (share()) tabs.forEach(x => { x.seenTo = Math.max(x.seenTo, seenTo); }); draw(share() ? 'Seen up to ' + t.last + ', in all tabs.' : 'Only tab ' + t.name + ' knows it. The others still show the old number.'); }
          function flip(t) { if (t.open) { const had = leader() === t; t.open = false; queue = queue.filter(x => x !== t); draw(share() && had ? (leader() ? 'Tab ' + t.name + ' had the line. Now tab ' + leader().name + ' has the lock and asks: what came after ' + leader().last + '?' : 'The last tab is closed.') : 'Tab ' + t.name + ' is closed.'); } else { const missed = last - t.last; t.open = true; t.last = last; t.seenTo = seenTo; queue.push(t); draw('Tab ' + t.name + ' is open again' + (missed ? ' and has got ' + missed + ' that it had missed.' : '.')); } }
          function draw(say) {
            const lines = share() ? (leader() ? 1 : 0) : tabs.filter(t => t.open).length;
            G.put($('.nb-server'), 'Server: last entry ' + last + ', seen to ' + seenTo + ', open lines: ' + lines);
            G.put($('.nb-tabs'), tabs.map(t => G.el('div', { class: 'nb-tab' + (t.open ? '' : ' nb-off') + (share() && leader() === t ? ' nb-lead' : '') }, G.el('strong', {}, 'Tab ' + t.name + (t.open && (!share() || leader() === t) ? ', line' : '')), t.open ? G.el('button', { type: 'button', 'aria-label': 'Look in tab ' + t.name + ', ' + num(t) + ' new', onclick: () => look(t) }, 'Bell ', G.el('span', { class: 'nb-num' + (num(t) ? '' : ' nb-zero') }, String(num(t)))) : 'closed', G.el('button', { type: 'button', onclick: () => flip(t) }, t.open ? 'Close tab ' + t.name : 'Open tab ' + t.name))));
            G.put($('.nb-read'), say);
          }
          $('.nb-add').addEventListener('click', add); $('.nb-share').addEventListener('change', () => reset(share() ? 'One line for all.' : 'Now each tab has a line of its own, and they do not talk to each other.'));
          reset('Tab A was first and has the line.');
        },
        read: 'Take away the tick, send two entries and look in tab B: the other bells still ring. That is how Mina came to three different numbers.'
      },
      {
        title: 'The entry in the wrong moment',
        intro: 'Mina presses the bell while an entry is on its way. Compare "mark all" with "seen up to".',
        markup: `<div class="demo-controls"><label>The press sends <select class="nr-rule"><option value="upto">seen up to the last one I had</option><option value="all">mark all as seen</option></select></label><button type="button" class="nr-play">Play</button></div>
          <div class="demo-stage"><ol class="nr-log"></ol></div><p class="demo-readout nr-read" aria-live="polite"></p>`,
        css: '.nr-log{margin:0;padding-inline-start:22px;line-height:1.8;min-height:9em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let timers = [];
          function play() {
            timers.forEach(clearTimeout); const all = $('.nr-rule').value === 'all', rows = ['The page shows entries up to 43. The bell says 2.', 'Mina presses the bell. The request goes out: ' + (all ? 'mark all as seen.' : 'seen up to 43.'), 'In the same moment, the server writes entry 44: "Number 17 needs medicine now."', 'The request arrives at the server. ' + (all ? 'All means 42, 43 and 44.' : 'It moves the pencil line to 43.'), 'Entry 44 arrives at the page.'];
            G.put($('.nr-log'), []); G.put($('.nr-read'), 'Playing.');
            timers = rows.map((t, i) => setTimeout(() => { $('.nr-log').append(G.el('li', {}, t)); if (i === rows.length - 1) G.put($('.nr-read'), all ? 'The bell says 0. Entry 44 counts as seen, and Mina has never had it on the screen.' : 'The bell says 1. Entry 44 is new, as it should be.'); }, i * 700));
          }
          $('.nr-play').addEventListener('click', play); $('.nr-rule').addEventListener('change', play); G.put($('.nr-read'), 'Press "Play".');
        },
        read: 'The moment is short, so this happens rarely, and nobody can repeat it. That is exactly why the rule should exclude it, instead of a test finding it.'
      }
    ],
    mistakes: [
      { wrong: 'The badge counts all entries that were not read.', right: 'Then it stands at 214 and nobody looks. Count what is new since the last look.' },
      { wrong: 'Opening the list sends "mark all as seen".', right: 'It also takes an entry that has just arrived. Send the last number that was on the screen.' },
      { wrong: 'Each tab opens its own line.', right: 'With HTTP/1.1 the seventh tab does not load any more. One tab holds a lock and shares.' },
      { wrong: 'For each entry I do `count + 1`.', right: 'Entries can come twice. Store them by number and calculate the count.' },
      { wrong: '`EventSource` connects again, so I need nothing else.', right: 'Not after a 401 or 500, and not when another tab takes over. Handle both.' },
      { wrong: 'The number is in an `aria-live` region.', right: 'Then twenty entries interrupt twenty times. Say one sentence when it is quiet.' },
      { wrong: 'After the press nothing in the list is marked as new.', right: 'Remember the pencil line from before the press, and mark what is after it.' }
    ],
    say: [
      'First I ask what the number means. I count what is new since the last look. Read is a separate mark for each entry.',
      'Each entry has a growing number for each person. Seen is one position. The server sends its count and the last number it has counted, and the page adds what comes after. So nothing is counted twice, and an entry that arrives during the press stays new.',
      'All tabs ask for a Web Lock. The one that gets it opens one SSE line and shares everything through a `BroadcastChannel`. If it closes, the next one follows and asks for what came after its last number.',
      'All rules only grow: the larger position, entries by number, marks that are added. So doubles and late messages do no harm. The screen reader hears one sentence when it is quiet, and the list marks what was new.'
    ],
    follow: [
      ['How would you show the number in the title of the page and on the icon?', 'As a second listener to the same state: `document.title = count ? "(3) Boxes" : "Boxes"`. For an installed app there is `navigator.setAppBadge(count)`, which does not exist in all browsers, so I check first. Both must go to 0 with the look in any tab, and they do, because they listen to the shared state.'],
      ['The list has 5,000 old entries. What do you keep in memory?', 'The entries that were loaded in this visit, a few hundred at most. When the list is closed, I keep the first page and forget the rest. For the count, I need nothing old, because the server counts it. Old entries are loaded with a cursor, by their number, when somebody scrolls.'],
      ['Could the line go into the service worker?', 'Not well. A browser stops a service worker when it has nothing to do for some seconds, and an open line is not a reason to keep it. It is the right place for push messages, which wake it up. For a line that lives as long as a tab is open, take a tab with a lock or a `SharedWorker`.'],
      ['A colleague proposes `localStorage` events instead of the channel. What do you say?', 'It works, and it was the usual way for years. But each message is a write into a store, the value must be a string, and two quick messages with the same text make only one event. The channel is made for this, sends objects, and leaves nothing behind.'],
      ['What if the browser puts the leader to sleep in the background?', 'Then the visible tabs hear nothing, although a line exists. I would let a tab that becomes visible check the time of the last sign of life. If it is too old, it asks for a snapshot itself, and takes the lock with the option `steal`. The rules of the state make it harmless if both are awake for a moment.']
    ],
    quiz: [
      ['Snapshot: count 3, up to 42. Then 42 and 43 come over the line. What does the bell show?', '4. Entry 42 is in the count already, only 43 is added.'],
      ['`seenTo` is 44, and a slow message says "seen 40". What is `seenTo` now?', '44. The larger number stays.'],
      ['Seven tabs, HTTP/1.1, and each one has an SSE line. What happens?', 'Six lines are open, and the seventh tab waits. Not even its other requests get through.'],
      ['The tab with the lock crashes. Who tells the others?', 'The browser. It gives the lock to the next tab in the queue.'],
      ['A new leader has never had a line. How does the server know where to begin?', 'The tab says it in the address: `?after=43`. It knows the number from the channel.'],
      ['The request "seen up to 43" fails. Does the number come back?', 'No. The next look sends a larger number, which includes this one.'],
      ['Why is the number hidden from the screen reader inside of the button?', 'The name of the button says it already: "Notifications, 3 new notifications".']
    ],
    takeaways: [
      'The number means: new since the last look. Read is another mark.',
      'Three numbers for the page, the list only after a press.',
      'Seen is one position, and it only goes forwards.',
      'The count of the server, plus what came after it.',
      'One tab has a lock and the line, a channel tells the others.',
      'After each break: "What came after my last one?"',
      'Rules that only grow make doubles and delays harmless.',
      'One calm sentence for the ears, and "New" in the list.'
    ],
    related: ['realtime-polling-sse-ws', 'toast-notification-system', 'news-feed-client-data-layer', 'form-autosave-drafts-conflicts', 'design-realtime-dashboard'],
    staff: [
      'Combine twelve small entries into one, and let people switch off a kind.',
      'Spread the return after a restart with different `retry:` values.',
      'Put the person into the names of lock and channel.',
      'Compare the count of the page with the one of the server, quietly.'
    ],
    sources: [
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['MDN: EventSource, limit of open connections', 'https://developer.mozilla.org/en-US/docs/Web/API/EventSource'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['MDN: BroadcastChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel'],
      ['HTML Standard: Last-Event-ID', 'https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header'],
      ['W3C: ARIA22, role=status for status messages', 'https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22'],
      ['W3C APG: Disclosure pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/']
    ],
    portal: {
      good: [
        'Badge = new since last look: `seenTo` is one position per person (max wins), server snapshot { count, upTo, seenTo } + items after `upTo`; items stored by `seq`, read marks only added, so doubles and late messages are harmless.',
        'All tabs request one Web Lock; the holder opens the SSE line and shares via `BroadcastChannel`, the next tab follows with `?after=`; new tabs say hello. List on press, "New" from the old line, one calm `role="status"` sentence.'
      ],
      code: { lang: 'js', tags: ['realtime', 'state', 'architecture'], src: "// The number: counted by the server up to snap.upTo, plus what came after it\nfunction unseen({ snap, items, seenTo }) {\n  const before = seenTo >= snap.upTo ? 0 : snap.count;\n  const after = Object.keys(items).filter(seq => seq > snap.upTo && seq > seenTo).length;\n  return before + after;\n}\n\n// One line for all tabs: whoever has the lock listens, the others hear it from the channel\nfunction follow(name, listen, onItem) {\n  const channel = new BroadcastChannel(name), closed = new AbortController();\n  channel.onmessage = event => onItem(event.data);\n  navigator.locks.request(name, { signal: closed.signal }, () => new Promise(done => {\n    const hangUp = listen(item => { onItem(item); channel.postMessage(item); });\n    closed.signal.addEventListener('abort', () => { hangUp(); done(); }, { once: true });\n  })).catch(() => {});\n  return () => { closed.abort(); channel.close(); };\n}" }
    }
  });
})();
