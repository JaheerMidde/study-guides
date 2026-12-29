(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('realtime-polling-sse-ws', {
    schema: 3,
    id: 'realtime-polling-sse-ws',
    track: 'design',
    order: 9,
    level: 'Easy',
    title: 'Polling, long polling, Server-Sent Events and WebSockets compared',
    concepts: ['network', 'architecture', 'realtime', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you know four ways to bring new data to an open page, and you can say which one fits.',
    ask: ['How do **polling, long polling, Server-Sent Events and WebSockets** work?', 'What **delay** and what **load** does each one cause?', 'How do you **reconnect** without missing something?', 'Which one would you choose for a live price, and which for a chat?'],
    plain: 'Something changes on the server. The page is already open. How does it learn about it?',
    start: {
      know: 'You know `fetch`: the page asks, the server answers, finished.',
      need: 'Here is the problem: with normal HTTP, the server can **never begin**. It may only answer. All four techniques are ways to deal with this.'
    },
    words: [
      ['Polling', 'Asking again and again at fixed intervals.'], ['Long polling', 'The server waits with its answer until there is something new.'], ['Server-Sent Events (SSE)', 'One answer that never ends: the server keeps writing.'], ['EventSource', 'The object in the browser for SSE.'], ['WebSocket', 'A line on which both sides can send at any time.'], ['Heartbeat', 'A small sign of life, so that the line stays open.'], ['Back-off', 'Waiting longer after each failed try.'], ['Jitter', 'A little randomness in the waiting time.'],
      ['WebRTC', 'A direct connection between two browsers, for example for video calls.'],
      ['WebTransport', 'A newer line to the server that can also send without a guarantee.']
    ],
    big: [
      { figure: 'four' },
      { table: { title: 'Compared', head: ['', 'Direction', 'Delay', 'Effort'], rows: [['**Polling**', 'Page asks', 'Up to one interval', 'Very small'], ['**Long polling**', 'Page asks', 'Small', 'Medium'], ['**SSE**', 'Server to page', 'Very small', 'Small'], ['**WebSocket**', 'Both', 'Very small', 'Large']] } },
      'First ask two questions: **who sends?** And: **how quickly must it arrive?**'
    ],
    lesson: [
      {
        title: 'Polling',
        body: [
          { word: ['Polling', 'The simplest way, and often the right one.'] },
          { code: { label: 'asking every 10 seconds', lang: 'js', src: "async function check() {\n  try {\n    const res = await fetch('/api/price');\n    if (res.ok) show(await res.json());\n  } finally {\n    setTimeout(check, 10000);   // only when this request is finished\n  }\n}\n\ncheck();", notes: ['**`setTimeout` at the end** and not `setInterval`: otherwise, with a slow network, several requests run at the same time.'] } },
          'What does it cost? Calculate it: 5,000 open pages, one question every 5 seconds. That is **1,000 requests per second**, and nearly all are answered with "nothing new".',
          { demo: 0 },
          { think: { q: 'The user has gone to another tab. What should polling do?', a: 'Pause. `document.hidden` tells you. When they come back, ask once at once.' } }
        ]
      },
      {
        title: 'Long polling',
        body: [
          { word: ['Long polling', 'The page asks. The server does not answer "nothing new" but keeps the question open. As soon as something happens, it answers. Then the page asks again at once.'] },
          { stepper: 'long' },
          'So a message arrives nearly immediately, and there are fewer empty answers. In exchange, every message needs a new request, and the server has to keep many questions open.',
          'Today you rarely build it yourself. It is the emergency solution when something in between does not let other techniques through.',
          { think: { q: 'After how long should the server answer if nothing happens?', a: 'After about 30 seconds, with "nothing new". Otherwise something in between cuts the line, and the page does not learn why.' } }
        ]
      },
      {
        title: 'Server-Sent Events',
        body: [
          { word: ['Server-Sent Events (SSE)', 'A completely normal HTTP answer, only that the server does not finish it. It adds a line whenever there is something new.'] },
          { lines: { title: 'What the server writes', lang: 'http', rows: [
            ['Content-Type: text/event-stream', 'Says: here comes a stream of messages.'],
            ['id: 41', 'The number of the message. Important for later.'],
            ['data: {"price": 120}', 'The message itself, as text.'],
            ['(empty line)', 'The message is finished.']
          ] } },
          { word: ['EventSource', 'In the browser, two lines are enough:'] },
          { code: { label: 'in the browser', lang: 'js', src: "const source = new EventSource('/api/prices');\nsource.onmessage = e => show(JSON.parse(e.data));" } },
          'The best thing about it: if the line breaks, the browser **connects again by itself**. And it tells the server the last number: `Last-Event-ID: 41`. Then the server can send what was missed.',
          { think: { q: 'A page shows a live price and sometimes the user makes an offer. Is SSE enough?', a: 'Yes. The price comes by SSE, and the offer is a normal `POST`. You do not need a two-way line for that.' } }
        ]
      },
      {
        title: 'WebSockets',
        body: [
          { word: ['WebSocket', 'It begins as an HTTP request, and then both sides agree: "from now on we speak another protocol". The address begins with `wss://`.'] },
          { code: { label: 'in the browser', lang: 'js', src: "const socket = new WebSocket('wss://example.com/chat');\n\nsocket.onopen = () => socket.send(JSON.stringify({ type: 'join', room: 'help' }));\nsocket.onmessage = e => show(JSON.parse(e.data));\nsocket.onclose = () => reconnectLater();" } },
          'It is the most powerful way, and the one with the most work. You have to build yourself:',
          { list: ['connecting again after a break', 'sending again what was missed', 'checking who is logged in', 'a sign of life'] },
          { word: ['Heartbeat', 'For example every 25 seconds. Many servers in between close a line on which nothing happens.'] },
          { think: { q: 'When is it worth it?', a: 'When both sides send often: chat with "is typing …", games, editing a document together.' } }
        ]
      },
      {
        title: 'What happens inside a WebSocket?',
        body: [
          'It begins as a completely normal `GET`. Two headers ask for a change of the protocol:',
          { lines: { title: 'The start', lang: 'text', rows: [
            ['GET /chat HTTP/1.1', 'The browser asks as always.'],
            ['Upgrade: websocket', '"I would like to speak another protocol."'],
            ['Sec-WebSocket-Key: dGhlIHNhbXBsZQ==', 'A random value. With it the browser checks that the server has really understood.'],
            ['101 Switching Protocols', 'The server agrees. From now on the same line speaks WebSocket.']
          ] } },
          'Afterwards there are no headers any more. Each message is a small **frame**: 2 to 14 bytes at the front, then the content. A normal request often carries more than 500 bytes of headers. This is why WebSockets are so light if many small messages travel.',
          'But some things that HTTP gives you for free are now missing. There is no status code, no cache, and no answer that belongs to a question. If you need an answer to a message, you have to number them yourself:',
          { play: { id: 'reply', title: 'Try it: question and answer over one line', task: 'What is missing if the answer never comes? Add a time limit.', js: "let nextId = 1;\nconst waiting = new Map();\nconst line = { send: text => setTimeout(() => receive(serverAnswer(text)), 20) };    // a pretend line\nfunction serverAnswer(text) { const m = JSON.parse(text); return JSON.stringify({ replyTo: m.id, data: 'saved: ' + m.text }); }\n\nfunction ask(text) {\n  const id = nextId++;\n  return new Promise(done => { waiting.set(id, done); line.send(JSON.stringify({ id, text })); });\n}\nfunction receive(raw) {\n  const m = JSON.parse(raw);\n  waiting.get(m.replyTo)?.(m.data);\n  waiting.delete(m.replyTo);\n}\n\nask('Hello').then(answer => console.log(answer));\nask('How are you?').then(answer => console.log(answer));" } },
          { think: { q: 'The line breaks while two questions are waiting. What happens to their promises?', a: 'Nothing. They wait for ever. So go through `waiting` at `onclose` and reject all of them, so that the page can show an error.' } }
        ]
      },
      {
        title: 'Connecting again',
        body: [
          'Lines **always** break at some point: a tunnel, a change of the Wi-Fi, a new version of the server. So plan for it.',
          { word: ['Back-off', 'Wait 1 second, then 2, 4, 8, and at most 30.'] },
          { word: ['Jitter', 'Otherwise, after a crash all 5,000 pages knock at exactly the same second, and the server falls over again.'] },
          { play: { id: 'back', title: 'Try it: the waiting times', wait: 100, js: "function waitTime(attempt, random) {\n  const limit = Math.min(30000, 1000 * 2 ** attempt);\n  return Math.round(random * limit);\n}\n\nfor (let attempt = 0; attempt < 6; attempt++) {\n  const limit = Math.min(30000, 1000 * 2 ** attempt);\n  console.log('try ' + attempt + ': at most ' + limit + ' ms, page A ' + waitTime(attempt, 0.2) + ', page B ' + waitTime(attempt, 0.7));\n}", task: 'Real code uses `Math.random()`. Replace 0.2 and 0.7 with it, and run it several times.' } },
          'And so that nothing is missing afterwards, each message has a **number**. After connecting, the page says: "I have everything up to 41". The server sends 42, 43 …',
          { demo: 1 },
          { think: { q: 'A message arrives twice. What must your code do?', a: 'Compare the number: if it is not larger than the last one, ignore it.' } }
        ]
      },
      {
        title: 'Choosing',
        body: [
          { table: { title: 'What fits?', head: ['Task', 'Choice', 'Reason'], rows: [['Weather, number of mails', 'Polling', 'A minute later is fine'], ['Live price, news, progress', 'SSE', 'Only the server sends'], ['Text of an AI, word by word', 'Stream (like SSE)', 'Only the server sends'], ['Chat, game, common document', 'WebSocket', 'Both send often']] } },
          'Do not take the most powerful technique, but **the simplest one that is quick enough**. Interviewers like this sentence.',
          'And think of people: if a price changes ten times per second, a screen reader must not read out each one. Announce only important changes.',
          { think: { q: 'The interviewer says "notifications". What do you ask first?', a: 'How quickly must they arrive? If 30 seconds are fine, polling is enough. If immediately, SSE.' } }
        ]
      },
      {
        title: 'Two special ones: WebRTC and WebTransport',
        body: [
          'All four ways so far go through your server and deliver every message in the right order. For two cases this is not ideal.',
          { word: ['WebRTC', 'Two browsers talk **directly** to each other. This is how video calls work. Picture and sound do not take the way over your server, so the delay is smaller.'] },
          'Your server is still needed for the start. The two browsers have to find each other and exchange their addresses, usually over a WebSocket. If a company network does not allow the direct way, a helper server in between passes everything on.',
          { word: ['WebTransport', 'A line to the server on the basis of HTTP/3. It can have several streams at the same time, and it can send **without a guarantee**: what is lost stays lost.'] },
          'Without a guarantee, is that not worse? Think of a game that sends the position 30 times per second. If one message is lost, the next one is already on the way. With a WebSocket, all later messages would wait until the lost one has been sent again.',
          { table: { title: 'The special cases', head: ['Task', 'Choice'], rows: [
            ['A video call between two people', 'WebRTC'],
            ['A call with 50 people', 'WebRTC to a server that distributes'],
            ['Positions in a quick game', 'WebTransport, with WebSocket as a replacement'],
            ['Chat, cursors, documents', 'WebSocket is enough']
          ] } },
          'WebTransport is young: only since March 2026 do all current browsers have it. So keep a WebSocket as a replacement for older ones.',
          { think: { q: 'Why not simply use WebRTC for a chat with 50 people?', a: 'Each browser would have to keep a line to 49 others. And anyone who is offline would get nothing, because no server has stored the messages.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Limits of EventSource', body: [
        'It can only send `GET` and no headers of its own, so no `Authorization`. Cookies work. If you need more, read the stream with `fetch`. With the old HTTP/1.1, only six lines per server are open at the same time. With HTTP/2 this is no problem.'
      ] },
      { title: 'Servers in between', body: [
        'Some collect the answer before they pass it on. Then your messages arrive in bursts. So test with the real server and not only on your computer.'
      ] },
      { title: 'Safety with WebSockets', body: [
        'CORS does not protect a WebSocket. The server must check the `Origin` header itself, otherwise a foreign page could open a line with the cookies of the user.'
      ] },
      { title: 'Several servers', body: [
        'If there are ten servers, Asha hangs on number 3 and Ravi on number 7. So a message must be passed on between the servers, for example with Redis.'
      ] }
    ],
    walk: [
      'A small server with SSE that can also send what was missed:',
      { code: { label: 'server.js', lang: 'js', src: "import { createServer } from 'node:http';\n\nconst clients = new Set();\nconst history = [];\nlet number = 0;\n\nconst format = m => 'id: ' + m.id + '\\ndata: ' + JSON.stringify(m.data) + '\\n\\n';\n\nfunction publish(data) {\n  const message = { id: ++number, data };\n  history.push(message);\n  if (history.length > 1000) history.shift();\n  for (const res of clients) res.write(format(message));\n}\n\ncreateServer((req, res) => {\n  if (req.url !== '/api/prices') return res.writeHead(404).end();\n\n  res.writeHead(200, {\n    'Content-Type': 'text/event-stream',\n    'Cache-Control': 'no-cache'\n  });\n\n  const last = Number(req.headers['last-event-id'] ?? 0);\n  for (const m of history) if (m.id > last) res.write(format(m));\n\n  clients.add(res);\n  req.on('close', () => clients.delete(res));\n}).listen(3000);\n\nsetInterval(() => publish({ price: 100 + Math.round(Math.random() * 20) }), 2000);\nsetInterval(() => { for (const res of clients) res.write(': still here\\n\\n'); }, 25000);", notes: [
        '**`clients`**: all open answers. `publish` writes into each one.',
        '**`history`** keeps the last 1,000 messages for those who come back.',
        "**`last-event-id`** is sent by the browser itself after a break.",
        "**`req.on('close')`** removes those who have gone. Otherwise the memory fills up.",
        '**A line that begins with `:`** is ignored by the browser. It is the heartbeat.'
      ] } },
      { code: { label: 'in React', lang: 'jsx', src: "function LivePrice() {\n  const [price, setPrice] = useState(null);\n\n  useEffect(() => {\n    const source = new EventSource('/api/prices');\n    source.onmessage = e => setPrice(JSON.parse(e.data).price);\n    return () => source.close();\n  }, []);\n\n  return <p>Price: {price ?? 'loading…'}</p>;\n}", notes: ['**`source.close()`** when the component disappears. Without it, the line stays open.'] } }
    ],
    mistakes: [
      { wrong: 'Live always means WebSocket.', right: 'If only the server sends, SSE is simpler. Often polling is enough.' },
      { wrong: '`setInterval` with `fetch`.', right: 'Set the next timer only when the answer is there.' },
      { wrong: 'Connecting again immediately after a break.', right: 'Wait longer each time, with some randomness.' },
      { wrong: 'Forgetting to close the line.', right: 'Close it in the cleanup function of the effect.' },
      { wrong: 'A WebSocket connects again by itself.', right: 'No. Only `EventSource` does that.' },
      { wrong: 'Sending a question over a WebSocket and taking the next message as its answer.', right: 'Give each question a number, and let the answer name it. Others can come in between.' }
    ],
    say: [
      'With polling the page asks regularly. That is simple, but it is late and causes many empty requests. With long polling the server holds the question open until there is something.',
      'With SSE the server writes into one long answer. It reconnects by itself and sends the last event id. WebSockets let both sides send, but I have to build connecting again and catching up myself.',
      'I first ask who sends and how quickly it must arrive. For a live price I take SSE and a normal POST for actions, for a chat WebSockets, and for something that may be a minute late, polling.'
    ],
    follow: [
      ['Why not WebSockets for everything?', 'More work: connecting again, catching up, checking the login. And normal tools such as status codes and caches do not work there.'],
      ['How do you limit the load of polling?', 'Longer intervals, pause in hidden tabs, and a `304` or a cached answer from the CDN.'],
      ['How do you avoid a line for each tab?', 'One tab holds the line and passes everything on to the others with `BroadcastChannel`.'],
      ['What do you show while there is no connection?', 'The last data with a note "Not connected. As of 10:42". Never old data without a note.'],
      ['When would you choose WebRTC?', 'For video and sound between people, because it goes directly and with little delay. My server only helps with the start.'],
      ['What does WebTransport offer that a WebSocket does not?', 'Several independent streams and messages without a guarantee. So one lost packet does not hold up the others.']
    ],
    quiz: [
      ['Which technique asks at fixed intervals?', 'Polling.'],
      ['Which one works in both directions?', 'WebSocket.'],
      ['Which one connects again by itself?', 'SSE with `EventSource`.'],
      ['5,000 pages ask every 5 seconds. How many requests per second?', '1,000.'],
      ['What is jitter good for?', 'So that not all come back at the same moment.'],
      ['Why does each message get a number?', 'To send what was missed, and to recognise duplicates.'],
      ['Which status code starts a WebSocket?', '101 Switching Protocols.']
    ],
    takeaways: [
      'First ask: who sends, and how quickly?',
      'Polling: simple. SSE: the server sends. WebSocket: both send.',
      'Connect again with growing waiting time and randomness.',
      'Numbers on messages: nothing missing, nothing twice.',
      'Take the simplest one that is quick enough.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 200', title: 'Four ways',
        desc: 'Polling: several questions with answers. Long polling: one question that waits. SSE: one question, many answers. WebSocket: arrows in both directions.',
        caption: 'Page on the left, server on the right of each picture.',
        svg: `${['Polling', 'Long polling', 'SSE', 'WebSocket'].map((n, i) => T([45, 135, 225, 312][i], 18, n, 'd-bold d-mid') + `<path class="d-line" d="M${12 + i * 90} 30 V190 M${78 + i * 90} 30 V190"/>`).join('')}${[40, 90, 140].map(y => A(`M14 ${y} H74`) + A(`M76 ${y + 16} H16`)).join('')}${A('M104 40 H164')}${A('M166 110 H106')}${A('M104 126 H164')}${A('M166 180 H106')}${A('M194 40 H254')}${[70, 100, 130, 160].map(y => A(`M256 ${y} H196`)).join('')}${A('M284 40 H344')}${A('M346 66 H286')}${A('M284 92 H344')}${A('M284 118 H344')}${A('M346 144 H286')}${A('M284 170 H344')}`
      }
    ],
    steppers: [
      {
        id: 'long', viewBox: '0 0 360 120', title: 'Long polling in steps',
        desc: 'The page asks, the server waits, something happens, the server answers, the page asks again.',
        svg: frames([
          ['The page asks: "Is there anything new?"', `${B(6, 30, 110, 60, 'f-blue', 'page')}${A('M120 60 H240')}${T(180, 50, 'anything new?', 'd-dim d-small d-mid')}${B(244, 30, 110, 60, 'f-grey', 'server')}`],
          ['Nothing new. The server does not answer yet. It waits.', `${B(6, 30, 110, 60, 'f-grey', 'page', 'waits')}${B(244, 30, 110, 60, 'f-yellow', 'server', 'waits')}`],
          ['After 12 seconds something happens. The server answers at once.', `${B(6, 30, 110, 60, 'f-green', 'page')}${A('M240 60 H120')}${T(180, 50, 'price 120', 'd-dim d-small d-mid')}${B(244, 30, 110, 60, 'f-green', 'server', 'news!')}`],
          ['The page asks again immediately. The game starts again.', `${B(6, 30, 110, 60, 'f-blue', 'page')}${A('M120 60 H240')}${T(180, 50, 'anything new?', 'd-dim d-small d-mid')}${B(244, 30, 110, 60, 'f-yellow', 'server', 'waits')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'What does polling cost?',
        intro: 'Move both sliders.',
        markup: `<div class="demo-controls"><label>Open pages <input type="range" class="pl-p" min="100" max="20000" step="100" value="5000"> <span class="pl-pv"></span></label><label>Interval <input type="range" class="pl-i" min="1" max="60" value="5"> <span class="pl-iv"></span></label></div><div class="demo-stage"><p>Requests per second: <b class="pl-r"></b></p><p>Average delay: <b class="pl-d"></b> s</p></div><p class="demo-readout pl-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.pl-p').value, i = +$('.pl-i').value, r = Math.round(p / i); $('.pl-pv').textContent = p.toLocaleString('en'); $('.pl-iv').textContent = i + ' s'; G.put($('.pl-r'), r.toLocaleString('en')); G.put($('.pl-d'), (i / 2).toFixed(1)); G.put($('.pl-o'), r > 1000 ? 'Much work for mostly empty answers. A longer interval or SSE helps.' : i > 20 ? 'Cheap. If this delay is fine, you are finished.' : 'Possible, but look at both numbers together.'); }
          $('.pl-p').addEventListener('input', draw); $('.pl-i').addEventListener('input', draw); draw();
        },
        read: 'Short delay and low load are opposites with polling. That is its only real problem.'
      },
      {
        title: 'Break the line',
        intro: 'Send messages, break the line, send more, and connect again.',
        markup: `<div class="demo-controls"><button type="button" class="rl-s">Server sends</button><button type="button" class="rl-b">Break or connect</button><label><input type="checkbox" class="rl-n" checked> with numbers and catching up</label></div><div class="demo-stage"><p>Line: <b class="rl-c"></b></p><p>Page has: <b class="rl-g"></b></p></div><p class="demo-readout rl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0, on = true, got = [];
          function draw(t) { $('.rl-c').textContent = on ? 'open' : 'broken'; $('.rl-g').textContent = got.slice(-8).join(' ') || 'nothing'; G.put($('.rl-r'), t); }
          $('.rl-s').addEventListener('click', () => { n++; if (on) got.push(n); draw(on ? 'Message ' + n + ' arrived.' : 'Message ' + n + ' was sent, but the page is not connected.'); });
          $('.rl-b').addEventListener('click', () => { on = !on; if (!on) return draw('The line is broken.'); const last = got.at(-1) ?? 0, miss = n - last; if ($('.rl-n').checked) { for (let i = last + 1; i <= n; i++) got.push(i); draw(miss ? 'The page says "last one: ' + last + '". The server sends ' + miss + ' missed message' + (miss > 1 ? 's' : '') + '.' : 'Connected again, nothing was missed.'); } else draw(miss ? 'Connected again, but ' + miss + ' message' + (miss > 1 ? 's are' : ' is') + ' missing, and the page does not know it.' : 'Connected again.'); });
          draw('Send some messages.');
        },
        read: 'Do it once with and once without the tick. Without numbers, there is a hole that nobody notices.'
      }
    ],
    prereqs: [['async-js', '`fetch`, promises and timers'], ['http-caching-etag', 'requests and `304`'], ['useeffect-deps-cleanup', 'effects and cleaning up']],
    related: ['notification-bell-realtime-tabs', 'offset-vs-cursor-pagination', 'news-feed-client-data-layer', 'rest-vs-graphql-frontend', 'instant-back-forward', 'design-delivery-tracking'],
    staff: [
      'Turn "real time" into a number of seconds.',
      'Let the server order bids and show late ones honestly.',
      'Keep one message format across transports so a fallback is possible.',
      'Watch reconnects per minute and drain connections on deploy.'
    ],
    sources: [
      ['HTML Standard: Server-sent events', 'https://html.spec.whatwg.org/multipage/server-sent-events.html'],
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['RFC 6455: The WebSocket Protocol', 'https://www.rfc-editor.org/rfc/rfc6455'],
      ['RFC 8441: WebSockets with HTTP/2', 'https://www.rfc-editor.org/rfc/rfc8441'],
      ['MDN: WebSocket API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'],
      ['MDN: bufferedAmount', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/bufferedAmount'],
      ['MDN: WebSocketStream', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocketStream'],
      ['webstatus.dev: WebTransport', 'https://webstatus.dev/features/webtransport'],
      ['MDN: Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['MDN: Broadcast Channel API', 'https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API'],
      ['nginx: proxy module', 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html'],
      ['nginx: WebSocket proxying', 'https://nginx.org/en/docs/http/websocket.html'],
      ['AWS Architecture Blog: Exponential backoff and jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/'],
      ['WAI: Understanding status messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['MDN: WebTransport API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebTransport_API'],
      ['MDN: WebRTC API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API']
    ],
    portal: { good: ['SSE for one-way push with built-in reconnect and `Last-Event-ID`, ordinary POST for actions, WebSockets for frequent two-way traffic, polling when seconds of delay are fine.', 'Number messages, replay after reconnect, back off with jitter, send heartbeats and check `Origin`.'], code: { lang: 'js', tags: ['network', 'realtime', 'architecture'], src: 'const limit = Math.min(30000, 1000 * 2 ** tries++);\nsetTimeout(open, Math.random() * limit); // back-off with full jitter' } },
  });
})();
