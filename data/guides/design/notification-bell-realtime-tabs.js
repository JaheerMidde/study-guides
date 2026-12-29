(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('notification-bell-realtime-tabs', {
    schema: 3,
    id: 'notification-bell-realtime-tabs',
    track: 'design',
    order: 17,
    level: 'Medium',
    title: 'Design a notification bell: unread count, live updates and multiple tabs',
    concepts: ['realtime', 'architecture', 'state', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a bell with a number that is always right: live, in all tabs, and after a break.',
    ask: ['A bell in the header shows a **number**, a press opens a **list**. What does the page load, and when?', 'What does the number **mean**? When does it go down?', 'Someone has **ten tabs** open. How many connections are there?', 'The laptop was asleep for an hour. What happens when it **wakes up**?'],
    plain: 'You have all seen it: a red 3 at the bell, and when you open the list, nothing is new. How do you build a bell that you can trust?',
    start: {
      know: 'You know React or simple JavaScript, and that a server can also send messages by itself (SSE, WebSocket).',
      need: 'The bell is small, but it contains three real problems: what does the number mean, how do new messages arrive, and how do several tabs stay the same? We solve them one after the other.'
    },
    words: [
      ['Badge', 'The small number at the bell.'], ['Seen', 'The person has opened the list.'], ['Read', 'The person has opened this one message.'], ['Sequence number', 'Every message of a person gets the next number: 1, 2, 3 …'], ['SSE', 'An open connection over which the server sends messages.'], ['EventSource', 'The tool of the browser for SSE.'], ['BroadcastChannel', 'A channel between tabs of the same website.'], ['Web Lock', 'A lock that only one tab can hold at a time.'], ['Live region', 'Text that is read out when it changes.'],
      ['SharedWorker', 'One script in the background that all tabs of a website use together.'],
      ['Port', 'The line between one tab and the SharedWorker.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Decide what the number means.', 'Load the present state once.', 'Listen for new messages.', 'Let all tabs share one connection.', 'After a break, fetch what was missed.'] }
    ],
    lesson: [
      {
        title: 'What does the number mean?',
        body: [
          { word: ['Seen', 'There are two different things. "Seen" means: the list was open. Then the number at the bell goes to 0.'] },
          { word: ['Read', 'And "read" means: this single message was opened. Then it is no longer shown in bold.'] },
          { word: ['Badge', 'The number counts what is **new since the last look**, not what is unread. Otherwise it stays at 214 forever, and nobody looks at it any more.'] },
          { demo: 0 },
          { think: { q: 'Why is one "read" mark for everything not enough?', a: 'You open the list, and see three messages, but you open only one. The other two are seen, but still unread.' } }
        ]
      },
      {
        title: 'Give each message a number',
        body: [
          { word: ['Sequence number', 'The server numbers the messages of each person: 1, 2, 3. So "seen" is one single value: **seen up to 7**.'] },
          { stepper: 'line' },
          'When opening the list, the page sends the largest number that was **on the screen**, not the instruction "mark everything". A message that arrives at that very moment then remains new.',
          { play: { id: 'count', title: 'Try it: count', js: "const messages = [\n  { seq: 5, text: 'Asha has replied' },\n  { seq: 6, text: 'Ravi has shared a file' },\n  { seq: 7, text: 'Meena has replied' },\n];\nlet seenUpTo = 5;\n\nconst count = () => messages.filter(m => m.seq > seenUpTo).length;\nconsole.log('badge:', count());\n\n// the list is opened, 7 is the last one on the screen\nconst onScreen = 7;\nmessages.push({ seq: 8, text: 'arrives at this moment' });\n\nseenUpTo = Math.max(seenUpTo, onScreen);\nconsole.log('badge:', count());\n\n// a late message from another tab says \"seen up to 6\"\nseenUpTo = Math.max(seenUpTo, 6);\nconsole.log('badge:', count());", task: 'Why `Math.max`? Replace the last line with `seenUpTo = 6`.' } },
          { think: { q: 'Why not the time instead of a number?', a: 'Two messages can have the same time, and clocks run differently. The number is unambiguous.' } }
        ]
      },
      {
        title: 'What is loaded, and when?',
        body: [
          { table: { title: 'Only what you need', head: ['When', 'What'], rows: [['the page opens', 'only the number and the last sequence number'], ['the bell is pressed', 'the first 20 messages'], ['scrolling down', 'the next 20'], ['a new message', 'arrives by itself']] } },
          'Most visits never open the list. So it would be a waste to load it at once.',
          'The answer for the number looks like this: `{ count: 2, upTo: 7, seenUpTo: 5 }`. `upTo` says: messages up to 7 are already contained in it. Everything after that is counted by the page itself.',
          { think: { q: 'The badge would be 214. What do you show?', a: '"99+" or "9+". Nobody needs the exact number.' } }
        ]
      },
      {
        title: 'New messages arrive',
        body: [
          { word: ['SSE', 'The bell only receives and never sends over this connection. For this, SSE is enough. It is simpler than a WebSocket.'] },
          { word: ['EventSource', 'It connects, listens, and connects again by itself after a short interruption:'] },
          { code: { label: 'listen', lang: 'js', src: "const source = new EventSource('/api/bell/stream?after=' + last);\nsource.onmessage = event => add(JSON.parse(event.data));" } },
          'Messages can arrive **twice**, for example after connecting again. With `count + 1` the number would then be wrong. So store them by their number and **calculate** the count:',
          { play: { id: 'twice', title: 'Try it: twice does no harm', js: "const messages = new Map();\nfunction add(message) { messages.set(message.seq, message); }\n\nadd({ seq: 6, text: 'Ravi' });\nadd({ seq: 7, text: 'Meena' });\nadd({ seq: 7, text: 'Meena' });      // came twice\n\nconst seenUpTo = 5;\nconsole.log([...messages.keys()].filter(seq => seq > seenUpTo).length);", task: 'What would a simple counter say?' } },
          { think: { q: 'Is asking every 30 seconds also good enough?', a: 'Often yes! If nobody is waiting for the message, it is the simplest solution. For a chat it is too slow.' } }
        ]
      },
      {
        title: 'Ten tabs, one connection',
        body: [
          'Each tab with its own connection is expensive for the server. And with HTTP/1.1 a browser allows only six connections to one website: the seventh tab would not load at all.',
          { word: ['Web Lock', 'All tabs ask for the same lock. Only one gets it, and this one opens the connection. If it is closed, the browser gives the lock to the next tab.'] },
          { word: ['BroadcastChannel', 'The tab with the connection passes every message on to all others. "Seen up to 7" also travels this way, so all bells go to 0 at the same time.'] },
          { stepper: 'tabs' },
          { lines: { title: 'one connection for all', lang: 'js', rows: [
            ['const channel = new BroadcastChannel(\'bell\');', 'A channel over which tabs of the same website can send each other messages.'],
            ['channel.onmessage = event => receive(event.data);', 'This tab receives a message from the tab that has the connection.'],
            ['navigator.locks.request(\'bell\', () => new Promise(() => {', 'Only one tab at a time gets the lock `bell`. The others wait in line. The promise never ends, so the lock is held until the tab is closed.'],
            ['  const source = new EventSource(\'/api/bell/stream?after=\' + last);', 'Only this tab opens the connection. `after` tells the server which message we have seen last.'],
            ['  source.onmessage = event => {', 'Called for each message from the server.'],
            ['    const message = JSON.parse(event.data);', 'The message arrives as text, so turn it into an object.'],
            ['    receive(message);', 'Show it in this tab. A channel does not deliver to its own sender.'],
            ['    channel.postMessage(message);', 'And pass it on to all other tabs.'],
            ['  };', ''],
            ['}));', '']
          ] } },
          { think: { q: 'Why does the promise in the lock never end?', a: 'As soon as it ends, the lock is free. We want to keep it as long as the tab exists.' } }
        ]
      },
      {
        title: 'The other way: a SharedWorker',
        body: [
          'With the lock, one **tab** holds the connection. If it is closed, another one takes over. There is a more direct way: a program that belongs to no tab at all.',
          { word: ['SharedWorker', 'A script that runs once per website in the background, however many tabs are open. It starts with the first tab and ends with the last one.'] },
          { word: ['Port', 'Each tab gets its own line to it. Messages go in both directions.'] },
          { lines: { title: 'bell-worker.js', lang: 'js', rows: [
            ['const ports = new Set();', 'All tabs that are connected.'],
            ['let source = null;', 'The one connection to the server.'],
            ['onconnect = event => {', 'Runs each time a tab appears.'],
            ['  const port = event.ports[0];', 'The line to this tab.'],
            ['  ports.add(port);', 'Remember it.'],
            ['  source ??= listen();', 'Only the first tab opens the connection.'],
            ["  port.postMessage({ type: 'state', count, last });", 'The new tab gets the present number at once, without a request.'],
            ["  port.onmessage = e => { if (e.data === 'bye') ports.delete(port); };", 'The tab says goodbye.'],
            ['};', 'The end.'],
            ['function listen() {', 'Opens the connection.'],
            ["  const s = new EventSource('/api/bell/stream');", 'The same as before.'],
            ['  s.onmessage = e => { store(e.data); for (const p of ports) p.postMessage(e.data); };', 'Keep it, and tell all tabs.'],
            ['  return s;', 'Remember it, so that there is only one.'],
            ['}', 'The end.']
          ] } },
          { lines: { title: 'in the page', lang: 'js', rows: [
            ["const worker = new SharedWorker('/bell-worker.js');", 'Starts it, or connects to the running one.'],
            ['worker.port.onmessage = e => receive(e.data);', 'A message from the worker.'],
            ["addEventListener('pagehide', () => worker.port.postMessage('bye'));", 'There is **no** event in the worker for a closed tab. So the tab must say it itself.']
          ] } },
          { table: { title: 'Which way?', head: ['', 'Web Lock and BroadcastChannel', 'SharedWorker'], rows: [
            ['who holds the connection?', 'one of the tabs', 'a script of its own'],
            ['if this tab is closed', 'short break, another takes over', 'nothing happens'],
            ['new tab', 'asks the server once', 'gets the number from the worker'],
            ['work', 'a few lines in the page', 'an own file, an own build'],
            ['support', 'all browsers for years', 'complete only since May 2026. Older phones do not have it.'],
            ['looking for mistakes', 'in the normal tools', 'in a separate window of the tools']
          ] } },
          "So for most projects the lock is the better answer. Name the SharedWorker as an alternative, and give the reason. If you take it, check `'SharedWorker' in window` and fall back to the first way.",
          'Do not confuse it with the **service worker**. This one also exists only once, but it is made for requests and pushes. The browser stops it after some seconds without work. It cannot hold a connection open.',
          { think: { q: 'A tab crashes and never sends "bye". What happens?', a: 'Its port stays in the list, and messages go nowhere. This does little harm. Anyone who wants it clean sends a sign of life from each tab, and removes ports that are silent.' } }
        ]
      },
      {
        title: 'Wake up, and be quiet',
        body: [
          'During a break, messages are missed. So after every new connection, the page asks: "**What comes after number 7?**" The last number is all it has to remember.',
          { demo: 1 },
          { word: ['Live region', 'The number itself is no live region: with twenty messages it would interrupt twenty times. Say one sentence when it has become quiet: "3 new notifications".'] },
          { list: ['The button has the name "Notifications, 3 new", because a bare "3" says nothing.', '`aria-expanded` says whether the list is open.', 'In the list, the word "New" appears next to the message, not only a coloured dot.'] },
          { think: { q: 'You have opened the list, and everything counts as seen. How do you still show what was new?', a: 'Remember the old "seen up to" from before the press. Everything after it gets the word "New".' } }
        ]
      }
    ],
    deeper: [
      { title: 'When EventSource gives up', body: [
        'After a normal interruption it tries again by itself. But with an error such as 401 or 500 it stops for good (`readyState === 2`). Then start again yourself, with growing pauses.'
      ] },
      { title: 'The number in the title', body: [
        '`document.title = count ? \'(3) Shop\' : \'Shop\'` helps when many tabs are open. It is a second listener to the same state, not a second counter.'
      ] },
      { title: 'When the website is closed', body: [
        'For this there are push messages with a service worker. Ask for permission only when someone presses a button for it, never at the first visit.'
      ] },
      { title: 'Combine messages', body: [
        '"Asha and 11 others have replied" is better than twelve lines. The server should do this, because it knows all of them.'
      ] }
    ],
    walk: [
      'The heart of it as a small store. It does not know where messages come from, so it is easy to test:',
      { play: { id: 'store', title: 'createBell', js: "function createBell(snapshot) {\n  // snapshot: { count, upTo, seenUpTo }\n  let { count, upTo, seenUpTo } = snapshot;\n  const messages = new Map();\n  const listeners = new Set();\n\n  function badge() {\n    const before = seenUpTo >= upTo ? 0 : count;                 // counted by the server\n    const after = [...messages.keys()].filter(s => s > upTo && s > seenUpTo).length;\n    return before + after;\n  }\n  const tell = () => listeners.forEach(listener => listener(badge()));\n\n  return {\n    badge,\n    last: () => Math.max(upTo, ...messages.keys()),\n    receive(event) {\n      if (event.type === 'seen') seenUpTo = Math.max(seenUpTo, event.upTo);\n      else messages.set(event.seq, event);\n      tell();\n    },\n    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },\n  };\n}\n\nconst bell = createBell({ count: 2, upTo: 7, seenUpTo: 5 });\nbell.subscribe(n => console.log('badge:', n));\n\nbell.receive({ type: 'message', seq: 8, text: 'Asha has replied' });\nbell.receive({ type: 'message', seq: 8, text: 'Asha has replied' });   // twice\nbell.receive({ type: 'seen', upTo: 8 });                               // opened, perhaps in another tab\nbell.receive({ type: 'message', seq: 9, text: 'Ravi has replied' });\nbell.receive({ type: 'seen', upTo: 7 });                               // late\nconsole.log('ask the server for everything after', bell.last());", task: 'Follow each line: why does the badge stay at 3 with the second 8?' } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['count, upTo', 'What the server has already counted.'],
        ['s > upTo && s > seenUpTo', 'Only what came later and is still new.'],
        ['Math.max(…)', 'The position only moves forwards.'],
        ['last()', 'From here we ask again after a break.']
      ] } },
      'Three rules work together: store by number, only move forwards, and calculate the count. So messages that arrive twice, late or in the wrong order do no harm.'
    ],
    mistakes: [
      { wrong: 'The number counts everything that is unread.', right: 'What is new since the last look. Otherwise it never becomes 0.' },
      { wrong: 'Opening the list sends "mark everything as seen".', right: 'Send the last number that was on the screen.' },
      { wrong: 'For each message `count + 1`.', right: 'Store by number and calculate. Messages can come twice.' },
      { wrong: 'Every tab opens its own connection.', right: 'One tab holds the lock and shares.' },
      { wrong: 'The number is an `aria-live` region.', right: 'One calm sentence when it has become quiet.' },
      { wrong: 'Holding a live connection in the service worker.', right: 'The browser stops it when it has nothing to do. Take one tab with a lock, or a SharedWorker.' }
    ],
    say: [
      'First I clarify the number: new since the last look. Seen is one position per person, read is a mark for each message. The server gives the messages growing numbers.',
      'At the start I load only the number, and the list only when pressed. New messages come over SSE. I store them by number and calculate the count, so doubles do no harm.',
      'With several tabs, one holds a Web Lock, opens the only connection, and shares everything through a BroadcastChannel. After a break it asks for everything after its last number.'
    ],
    follow: [
      ['SSE or WebSocket?', 'SSE, because only the server sends. A WebSocket is worth it if the page has one anyway, for example for a chat.'],
      ['Could `localStorage` replace the channel?', 'Its `storage` event also reaches other tabs. But it is meant for storing, not for sending. The channel is clearer.'],
      ['How do you test several tabs?', 'The store receives events, so two stores in one test are enough. Then one test in a real browser with two pages.'],
      ['The list has 5,000 old entries. What do you do?', 'Load 20 at a time, and keep only a few pages in memory.'],
      ['Do you know another way to share a connection between tabs?', 'A SharedWorker: one script for all tabs, which each connect through a port. New tabs get the present state at once. But it is only complete in all browsers since May 2026.']
    ],
    quiz: [
      ['What is the difference between seen and read?', 'Seen: the list was open. Read: this message was opened.'],
      ['What does the page send when the list is opened?', 'The largest number that was on the screen.'],
      ['Why calculate instead of `count + 1`?', 'Messages can arrive twice.'],
      ['How many connections with ten tabs?', 'One.'],
      ['What does the page ask after a break?', 'Everything after the last number.'],
      ['Which name does the button have?', 'For example "Notifications, 3 new".'],
      ['How does a SharedWorker notice that a tab was closed?', 'Not by itself. The tab has to say goodbye, for example at `pagehide`.']
    ],
    takeaways: [
      'New since the last look.',
      'One number per message.',
      'Calculate, do not count along.',
      'One connection for all tabs.',
      'After a break: what comes after 7?'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 190', title: 'The way of a message',
        desc: 'The server sends a message to the tab with the connection. It passes it on to the other tabs. Each tab calculates the number at the bell.',
        caption: 'One tab listens, all tabs know.',
        svg: `${B(8, 12, 100, 50, 'f-green', 'Server', 'message 8')}${A('M108 37 H196')}${T(152, 26, 'SSE', 'd-dim d-small d-mid')}${B(200, 12, 152, 50, 'f-yellow', 'Tab 1', 'has the connection')}${A('M240 62 L120 114')}${A('M280 62 V114')}${T(106, 92, 'channel', 'd-dim d-small')}${B(20, 118, 140, 50, 'f-blue', 'Tab 2', 'bell: 3')}${B(210, 118, 140, 50, 'f-blue', 'Tab 3', 'bell: 3')}`
      }
    ],
    steppers: [
      {
        id: 'line', viewBox: '0 0 360 150', title: 'Seen up to …',
        desc: 'Messages 4 to 8 in a row. Seen up to 5: 6 and 7 are new. After opening: seen up to 7. Then 8 arrives and is new.',
        svg: frames([[5, 7, 'Seen up to 5. Messages 6 and 7 came later: the badge shows 2.'], [7, 7, 'The list is opened. The largest number on the screen is 7. The badge shows 0.'], [7, 8, 'Message 8 arrives. It is larger than 7, so it is new. The badge shows 1.']].map(([seen, last, t]) => [t, `${[4, 5, 6, 7, 8].filter(n => n <= last).map(n => B(16 + (n - 4) * 67, 20, 56, 44, n > seen ? 'f-yellow' : 'f-grey', String(n))).join('')}${T(180, 96, 'seen up to ' + seen, 'd-text d-mid')}${T(180, 126, 'badge: ' + Math.max(0, last - seen), 'd-bold d-mid')}`]))
      },
      {
        id: 'tabs', viewBox: '0 0 360 180', title: 'Who has the lock?',
        desc: 'Tab 1 has the lock and the connection, tabs 2 and 3 wait. Tab 1 is closed. Tab 2 gets the lock and connects.',
        svg: frames([[[['Tab 1', 'has the lock', 'f-yellow'], ['Tab 2', 'waits', 'f-grey'], ['Tab 3', 'waits', 'f-grey']], 0, 'All three ask for the lock. Tab 1 gets it and opens the connection.'], [[['Tab 1', 'closed', 'f-red'], ['Tab 2', 'waits', 'f-grey'], ['Tab 3', 'waits', 'f-grey']], -1, 'Tab 1 is closed. With it the connection and the lock are gone.'], [[['Tab 2', 'has the lock', 'f-yellow'], ['Tab 3', 'waits', 'f-grey']], 0, 'The browser gives the lock to tab 2. It connects and asks for everything after its last number.']].map(([l, on, t]) => [t, `${B(110, 8, 140, 46, 'f-green', 'Server')}${l.map((x, i) => B(6 + i * 120, 112, 110, 50, x[2], x[0], x[1])).join('')}${on === 0 ? A('M150 54 L64 108') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Seen and read',
        intro: 'Let messages arrive, open the list, and open single messages.',
        markup: `<div class="demo-controls"><button type="button" class="nb-n">New message</button><button type="button" class="nb-b" aria-expanded="false"></button></div><div class="demo-stage"><ul class="nb-l"></ul></div><p class="demo-readout nb-r" aria-live="polite"></p>`,
        css: '.nb-l{margin:0;padding-left:18px}.nb-l button{text-align:left;margin:2px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Asha', 'Ravi', 'Meena']; let m = [], seen = 0, old = 0, open = false;
          function draw(t) { const c = m.filter(x => x.seq > seen).length; $('.nb-b').textContent = 'Notifications, ' + c + ' new'; $('.nb-b').setAttribute('aria-expanded', open); $('.nb-l').replaceChildren(...(open ? [...m].reverse() : []).map(x => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = x.t + (x.seq > old ? ' (New)' : ''); b.style.fontWeight = x.read ? '400' : '700'; b.addEventListener('click', () => { x.read = true; draw('This one is read now.'); }); li.append(b); return li; })); G.put($('.nb-r'), t); }
          $('.nb-n').addEventListener('click', () => { m.push({ seq: m.length + 1, t: N[m.length % 3] + ' has replied', read: false }); draw(open ? 'It arrived while the list is open. It counts as new until the next look.' : 'The badge grows.'); });
          $('.nb-b').addEventListener('click', () => { open = !open; if (open) { old = seen; seen = m.length; } draw(open ? 'Seen up to ' + seen + '. The badge is 0, but bold messages are still unread.' : 'Closed.'); });
          draw('No messages yet.');
        },
        read: 'The badge goes to 0 when you look. The bold type only goes away when a message is opened.'
      },
      {
        title: 'Asleep and awake',
        intro: 'Interrupt the connection, let messages arrive, and connect again.',
        markup: `<div class="demo-controls"><button type="button" class="aw-c"></button><button type="button" class="aw-m">Server: new message</button></div><div class="demo-stage"><p>Server has: <b class="aw-s"></b></p><p>Page has: <b class="aw-p"></b></p></div><p class="demo-readout aw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const s = [1, 2], p = [1, 2]; let on = true;
          function draw(t) { $('.aw-c').textContent = on ? 'Interrupt' : 'Connect again'; $('.aw-s').textContent = s.join(', '); $('.aw-p').textContent = p.join(', '); G.put($('.aw-r'), t); }
          $('.aw-m').addEventListener('click', () => { s.push(s.length + 1); if (on) p.push(s.length); draw(on ? 'It arrives at once.' : 'The page knows nothing of it.'); });
          $('.aw-c').addEventListener('click', () => { on = !on; if (!on) return draw('Asleep.'); const l = p.at(-1), miss = s.filter(x => x > l); p.push(...miss); draw('"What comes after ' + l + '?" ' + (miss.length ? 'Fetched: ' + miss.join(', ') + '.' : 'Nothing was missed.')); }); draw('Connected.');
        },
        read: 'One remembered number is enough to catch up on everything.'
      }
    ],
    prereqs: [['realtime-polling-sse-ws', 'asking again and again, SSE and WebSockets'], ['toast-notification-system', 'short messages in the corner'], ['news-feed-client-data-layer', 'messages that arrive twice or late']],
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
      ['W3C APG: Disclosure pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/'],
      ['MDN: SharedWorker', 'https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker']
    ],
    portal: {
      good: ['Badge = new since the last look: `seenUpTo` is one position per person (only moves forwards); the server gives { count, upTo, seenUpTo }, the page adds what came after `upTo`. Store by sequence number and calculate, so doubles and late messages do no harm.', 'All tabs ask for one Web Lock; the holder opens the SSE connection and shares through a `BroadcastChannel`; after a break: "everything after n". List only when pressed, one calm `role="status"` sentence.'],
      code: { lang: 'js', tags: ['realtime', 'state', 'architecture'], src: "// counted by the server up to upTo, plus what came after it\nfunction badge({ count, upTo, seenUpTo, messages }) {\n  const before = seenUpTo >= upTo ? 0 : count;\n  const after = [...messages.keys()].filter(seq => seq > upTo && seq > seenUpTo).length;\n  return before + after;\n}\n\n// one connection for all tabs\nconst channel = new BroadcastChannel('bell');\nchannel.onmessage = event => receive(event.data);\nnavigator.locks.request('bell', () => new Promise(() => {      // held until the tab is closed\n  const source = new EventSource('/api/bell/stream?after=' + last);\n  source.onmessage = event => {\n    const message = JSON.parse(event.data);\n    receive(message);\n    channel.postMessage(message);\n  };\n}));" }
    }
  });
})();
