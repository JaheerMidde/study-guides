(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 17, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // Time axis of the timeline figure: 0 to 16 seconds, 36 units per second.
  const X = t => 130 + t * 36;
  // One stepper frame: the browser of Morag on the left, the server on the right.
  const fr = (when, br, sv, ask, ans, note, k = 'd-dim', ak = '-good') => `${T(360, 18, when, 'd-bold d-mid')}${T(104, 44, 'browser of Morag', 'd-dim d-mid')}${T(616, 44, 'server', 'd-dim d-mid')}
    ${B(12, 54, 184, 104, br[0], ...br[1])}${B(524, 54, 184, 104, sv[0], ...sv[1])}${ask ? A('M202 84 H516') + T(360, 76, ask, M + ' d-mid') : ''}${ans ? A('M518 134 H204', ak) + T(360, 126, ans, M + ' d-mid') : ''}${T(360, 188, note, k + ' d-mid')}`;

  registerGuide('realtime-polling-sse-ws', {
    schema: 2,
    id: 'realtime-polling-sse-ws', track: 'design', order: 9, level: 'Easy',
    title: 'Polling, long polling, Server-Sent Events and WebSockets compared',
    concepts: ['network', 'architecture', 'realtime', 'performance'],
    verified: '2026-12-24',
    goal: 'At a livestock auction a flock of sheep is being sold. Five thousand people watch the price on their phones, and a handful of them bid. A price that is five seconds old can cost somebody the flock. By the end of this guide you will be able to draw what each of four techniques sends, calculate delay and server load, survive a lost connection without losing a bid, and choose one with reasons.',
    question: ['Polling, long polling, Server-Sent Events and WebSockets compared.'],
    ask: [
      'What travels on the wire with each of the **four techniques**?',
      'What **delay** and **server load** does each one cause?',
      'How do you **reconnect** without missing or repeating messages?',
      'Which one would you choose for **watching**, and which for **bidding**?'
    ],
    plain: 'A web page normally has to ask before it is told anything. An auction price changes when somebody else acts. How does the new price reach a page that is just sitting there?',
    expects: [
      'That you ask **which direction** the data flows and **how often**.',
      'That you can calculate **requests per second** for your number of users.',
      'That you handle **reconnection**, missed messages and duplicates.',
      'That you know the **limits**: connections per host, proxies, authentication.',
      'That you pick the **simplest** technique that meets the need.'
    ],
    words: [
      ['Polling', 'Asking the server again and again at fixed times.'],
      ['Long polling', 'Asking once, and the server holds the answer back until there is news.'],
      ['Server-Sent Events (SSE)', 'One long answer over HTTP in which the server writes message after message.'],
      ['`EventSource`', 'The browser object that reads Server-Sent Events.'],
      ['WebSocket', 'A connection that starts as HTTP and then lets both sides send messages at any time.'],
      ['Handshake', 'The first exchange that sets up a connection.'],
      ['Heartbeat', 'A small message sent at intervals to show that a connection is still alive.'],
      ['Back-off', 'Waiting longer after each failed attempt.'],
      ['Jitter', 'A random part in a waiting time, so that many clients do not act at the same moment.'],
      ['Sequence number', 'A number that rises by one with each message, so gaps and repeats show.'],
      ['Proxy', 'A server in the middle that passes requests on, such as a load balancer.'],
      ['Back-pressure', 'A way for a slow receiver to make the sender slow down.'],
      ['Origin', 'The scheme, host and port that a page came from.'],
      ['Idempotent', 'Safe to repeat: doing it twice has the same effect as once.']
    ],
    prereqs: [['http-caching-etag', 'what `ETag` and `304` do'], ['async-js', '`fetch`, promises and timers'], ['frontend-api-client', 'requests, statuses and errors']],
    analogy: {
      title: 'the phone and the sale ring',
      paras: [
        'You cannot go to the market, so a friend there helps. **Polling**: you phone every five minutes and ask "what is the price now?". Most calls are wasted, and news can be five minutes old. **Long polling**: you phone, and your friend stays on the line in silence until the price moves, tells you, and hangs up. You phone again at once.',
        '**Server-Sent Events**: you phone once, and your friend keeps talking whenever something happens. You only listen; to bid you send a separate text message. **WebSocket**: an open radio link on which both of you speak whenever you like. It is the most free, and you must notice yourself when it has gone dead.'
      ]
    },
    figures: [
      {
        id: 'timeline', viewBox: '0 0 720 250', title: 'Four bids, seen by polling and by push',
        desc: 'A time line from 0 to 16 seconds, to scale. Bids happen at 2, 7, 8 and 14 seconds. A page that polls every 5 seconds asks at 0, 5, 10 and 15 seconds and sees the first bid 3 seconds late, the third 2 seconds late and the fourth 1 second late. It never sees the price of the second bid. A pushed connection delivers all four almost at once.',
        caption: 'Drawn to scale. Polling every **5 s** shows the price up to 5 s late and can **jump over** a price.',
        svg: `${[0, 5, 10, 15].map(t => `${L(`M${X(t)} 40 V214`, ' d-dash')}${T(X(t), 30, t + ' s', S + ' d-mid')}`).join('')}
          ${T(12, 70, 'bids', 'd-bold')}${[[2, '£82'], [7, '£84'], [8, '£86'], [14, '£88']].map(([t, p]) => `<circle class="f-yellow" cx="${X(t)}" cy="64" r="7"/>${T(X(t), 52, p, S + ' d-mid')}`).join('')}
          ${T(12, 124, 'poll 5 s', 'd-bold')}${[0, 5, 10, 15].map(t => R(X(t) - 4, 108, 8, 24, 'f-blue')).join('')}${[[2, 5], [8, 10], [14, 15]].map(([a, b]) => A(`M${X(a)} 74 L${X(b) - 6} 106`, '-good')).join('')}${T(X(7), 152, '£84 is never shown', 'd-small d-bad d-mid')}
          ${T(12, 194, 'push', 'd-bold')}${[2, 7, 8, 14].map(t => R(X(t) - 3, 178, 10, 24, 'f-green')).join('')}${T(360, 238, 'push here means long polling, SSE or WebSocket', S + ' d-mid')}`
      },
      {
        id: 'shapes', viewBox: '0 0 720 300', title: 'What goes over the wire',
        desc: 'Four columns, each with the browser on its left line and the server on its right. Polling: request, answer, request, answer at fixed times. Long polling: a request waits, is answered when a bid arrives, and a new request is sent at once. Server-Sent Events: one request, then several messages from the server. WebSocket: one handshake, then messages in both directions.',
        caption: 'The difference is **who may speak**, and **when**.',
        svg: `${['polling', 'long polling', 'SSE', 'WebSocket'].map((n, i) => { const x = 20 + i * 178; return `${T(x + 75, 22, n, 'd-title d-mid')}${L(`M${x + 10} 36 V270`)}${L(`M${x + 140} 36 V270`)}`; }).join('')}
          ${[0, 1, 2].map(k => A(`M30 ${52 + k * 76} L158 ${68 + k * 76}`) + A(`M160 ${78 + k * 76} L32 ${94 + k * 76}`, '-good')).join('')}
          ${[0, 1].map(k => A(`M208 ${52 + k * 112} L336 ${68 + k * 112}`) + A(`M338 ${130 + k * 112} L210 ${146 + k * 112}`, '-good')).join('')}${T(273, 108, 'waits', S + ' d-mid')}${T(273, 224, 'waits', S + ' d-mid')}
          ${A('M386 52 L514 68')}${[0, 1, 2, 3].map(k => A(`M516 ${90 + k * 48} L388 ${106 + k * 48}`, '-good')).join('')}
          ${A('M564 52 L692 68')}${A('M694 80 L566 96', '-good')}${A('M694 130 L566 146', '-good')}${A('M564 164 L692 180')}${A('M694 208 L566 224', '-good')}${A('M564 234 L692 250')}
          ${T(360, 292, 'grey arrow: from the browser · green arrow: from the server', S + ' d-mid')}`
      },
      {
        id: 'load', viewBox: '0 0 720 230', title: 'Requests per second with 5,000 viewers',
        desc: 'Bars drawn to scale. Polling every 5 seconds makes 1,000 requests per second. Long polling makes 1,250 per second while there are 15 bids a minute and 200 per second in a quiet time with a 25 second wait. Server-Sent Events and WebSockets make no further requests once connected, but the server holds 5,000 open connections.',
        caption: 'During busy bidding, long polling makes **more** requests than polling every 5 s.',
        svg: `${[['polling every 5 s', 1000, '1,000 /s', 'f-blue'], ['long poll, busy', 1250, '1,250 /s', 'f-orange'], ['long poll, quiet', 200, '200 /s', 'f-orange'], ['SSE or WebSocket', 0, '0 /s, 5,000 open', 'f-green']].map(([n, v, l, c], i) => { const y = 20 + i * 40, w = Math.max(1, v * 0.36); return `${T(12, y + 17, n, s0)}${R(170, y, w, 24, c)}${T(178 + w, y + 17, l, s0)}`; }).join('')}
          ${T(360, 204, 'arithmetic, not a measurement: 15 bids a minute, one request per viewer per bid', S + ' d-mid')}`
      },
      {
        id: 'herd', viewBox: '0 0 720 250', title: 'Everybody comes back',
        desc: 'Five thousand clients lose the connection at the same moment. Above, all wait exactly 1 second: one tall bar of 5,000 attempts in a single tenth of a second. Below, each waits a random time up to 1 second: ten low bars of about 500 attempts each.',
        caption: 'Same clients, same average work. **Jitter** turns one blow of 5,000 into ten taps of **500**.',
        svg: `${T(12, 22, 'all wait exactly 1 s', 'd-title')}${R(600, 34, 40, 90, 'f-red')}${T(590, 66, '5,000 at once', 'd-small d-bad d-end')}${L('M80 124 H660')}
          ${T(12, 162, 'each waits a random 0 to 1 s', 'd-title')}${Array.from({ length: 10 }, (_, i) => R(80 + i * 56, 209, 50, 9, 'f-green')).join('')}${L('M80 218 H660')}${T(360, 202, 'about 500 in each tenth of a second', 'd-small d-good d-mid')}${T(80, 238, '0 s', S + ' d-mid')}${T(640, 238, '1 s', S + ' d-mid')}`
      },
      {
        id: 'tabs', viewBox: '0 0 720 230', title: 'Three tabs, one connection',
        desc: 'Three browser tabs. Tab one holds a lock and is the leader: it alone has a connection to the server. It passes every price over a BroadcastChannel to tabs two and three. When tab one closes, the lock is free and another tab becomes the leader.',
        caption: 'A **lock** picks one tab to connect; a **channel** shares what it hears.',
        svg: `${B(12, 24, 190, 62, 'f-green', ['tab 1: leader', 'd-bold'], ['holds the lock', S])}${B(12, 98, 190, 52, 'f-grey', ['tab 2', s0])}${B(12, 162, 190, 52, 'f-grey', ['tab 3', s0])}${B(520, 24, 188, 62, 'f-blue', ['server', 'd-bold'], ['1 connection', S])}
          ${A('M516 55 H210', '-good')}${T(362, 46, 'prices', S + ' d-mid')}${A('M230 70 V124 H208')}${A('M230 124 V188 H208')}${T(246, 130, 'BroadcastChannel', M)}${T(520, 166, 'tab 1 closes:', s0)}${T(520, 188, 'tab 2 gets the lock', 'd-small d-warn')}`
      }
    ],
    steppers: [{
      id: 'resume', viewBox: '0 0 720 200', title: 'A lost connection, and nothing lost',
      desc: 'Seven frames with the browser on the left and the server on the right, using Server-Sent Events. The browser connects and receives a snapshot and then bid 1. The connection breaks while bids 2 and 3 happen. The browser reconnects by itself and sends the header Last-Event-ID 1, and the server replays bids 2 and 3.',
      svg: `<g class="step-frame" data-caption="Step 1: Morag opens the page for lot 17. The browser sends one ordinary GET request and says that it wants an event stream.">${fr('lot 17, 40 ewes', ['f-blue', [['new', 'd-bold'], ['EventSource', M]]], ['f-grey', [['price £80', s0], ['seq 0', S]]], 'GET /events', '', 'the answer will not end')}</g>
        <g class="step-frame" data-caption="Step 2: the server answers 200 with the type text/event-stream, and first sends the present state: price 80, number 0.">${fr('connected', ['f-green', [['shows £80', s0], ['last id 0', S]]], ['f-grey', [['price £80', s0], ['stream open', S]]], '', 'id: 0 · snapshot · £80', 'the browser remembers the id')}</g>
        <g class="step-frame" data-caption="Step 3: a bid of 82 pounds arrives. The server writes one small block into the open answer, with the id 1.">${fr('a bid', ['f-green', [['shows £82', s0], ['last id 1', S]]], ['f-yellow', [['price £82', s0], ['seq 1', S]]], '', 'id: 1 · bid · £82', 'no new request was needed')}</g>
        <g class="step-frame" data-caption="Step 4: the phone loses the network. Two more bids happen: 84 pounds and then 86. They cannot be delivered.">${fr('the connection is gone', ['f-red', [['still shows £82', s0], ['last id 1', S]]], ['f-yellow', [['price £86', s0], ['seq 3', S]]], '', '', 'bids 2 and 3 are missed', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the browser waits for the retry time, here 3 seconds, and connects again by itself. It adds the header Last-Event-ID with the value 1.">${fr('after the retry time', ['f-blue', [['reconnects', s0], ['by itself', S]]], ['f-yellow', [['price £86', s0], ['seq 3', S]]], 'GET /events · Last-Event-ID: 1', '', 'your code did nothing for this', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the server reads the header and sends every bid after number 1. This works only because the server kept the bids and was written to replay them.">${fr('replay', ['f-green', [['shows £86', s0], ['last id 3', S]]], ['f-grey', [['since(1)', M], ['bids 2 and 3', S]]], '', 'id 2: £84 · id 3: £86', 'nothing is missing, nothing is double', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the stream is live again. A heartbeat comment every 20 seconds keeps proxies from closing a quiet connection.">${fr('live again', ['f-green', [['shows £86', s0]]], ['f-grey', [['waiting for', s0], ['the next bid', s0]]], '', ': still here', 'a comment line: the browser ignores it')}</g>`
    }],
    bigPicture: [
      'HTTP begins with the client: a request goes out and an answer comes back. A server cannot start a conversation. All four techniques are ways round this, and they differ in cost.',
      { figure: 'timeline' },
      'Two questions decide most cases. **Does data flow one way or both ways?** Watching is one way. A chat is both. And **how fresh** must it be? A weather page can wait a minute. An auction cannot.',
      { figure: 'shapes' }
    ],
    stepsIntro: ['Lot 17 is a flock of **40 ewes**. The price is per head, opens at £80 and rises in steps of at least £2. Morag only watches. Callum bids as paddle 31. About **5,000** people watch, and while the lot is busy there are **15 bids a minute**. The calculations assume 50 ms to travel one way. The code was run in Node 26 and headless Chrome 159.'],
    steps: [
      {
        title: 'poll, and do it politely',
        body: [
          'The page asks `GET /price` every 5 seconds. It is the simplest thing that works: ordinary requests, any server, any proxy. A new bid waits **2.5 seconds on average** for the next poll, at worst 5, plus the travel time.',
          'For 5,000 viewers that is 12 requests a minute each, **60,000 a minute** or **1,000 a second**, whether or not anything happens.',
          'With an **`ETag`** the server can answer `304` without a body. The browser adds `If-None-Match` by itself, and your code still sees `200` with the cached body. In the lab a `200` was **225 bytes** on the wire, a `304` was **149**, and the request from Chrome was **565**. With such a small body the saving is small; with a large one it matters.',
          'Three more manners: after an error, **back off**; stop while the tab is **hidden** (the Page Visibility API); and never start a new poll before the old one has ended or been cancelled. The first walk does all of this.'
        ]
      },
      {
        title: 'hold the question open',
        body: [
          'With **long polling** the browser asks `GET /long?after=4`, meaning "anything after number 4?". If there is, the server answers at once. If not, it **holds** the request until a bid comes, or until a time limit of 25 seconds, and then answers `204`. The browser asks again immediately.',
          'News now arrives in about 50 ms. In the short gap between an answer and the next request, a bid cannot be pushed, but the `after` number lets the next request collect it, so it arrives a round trip later instead of being lost.',
          { figure: 'load' },
          'Long polling needs nothing special in the browser, so it is a good fallback. But each message costs a whole request with its headers.'
        ]
      },
      {
        title: 'let the server talk: Server-Sent Events',
        body: [
          'The browser makes one `GET`, and the answer never ends. The server writes text. Each message is a few `field: value` lines followed by an **empty line**.',
          '`data:` carries the content, `event:` names the type, `id:` sets the number the browser remembers, and `retry:` sets how long it waits before reconnecting, in milliseconds. A line that starts with `:` is a comment. The specification suggests one **every 15 seconds or so** against proxies that drop quiet connections.',
          { stepper: 'resume' },
          'In Chrome, with `retry: 1000`, the lab saw a new request 1,002 ms after the server cut the stream, with `Last-Event-ID: 2`, and received the two bids it had missed.',
          '`EventSource` gives up for good if the answer is not a `200` event stream, for example an error page. Then `readyState` is `CLOSED` and your code must try again. A `204` is how a server says "stop".'
        ]
      },
      {
        title: 'know the limits of SSE',
        body: [
          'First, **six connections**. Over HTTP/1.1 a browser opens only about six connections to one host, and each stream occupies one for as long as it lasts. In the lab, with six streams open, a seventh stayed connecting and an ordinary `fetch` was still waiting after 2 seconds. With **HTTP/2** many streams share one connection (often 100), so use it.',
          'Second, `EventSource` **cannot set headers**, so no `Authorization: Bearer`. It does send cookies for your own origin (for another one, set `withCredentials` and allow it with CORS). Third, it only sends `GET`.',
          'If you need headers or `POST`, read the stream with `fetch` and `response.body`. You keep the same text format, but you now write the parsing, reconnecting and `Last-Event-ID` yourself.',
          '**Bids do not need the stream.** Send them as ordinary `POST` requests: you get a status code, the usual security tools, and an answer for this bidder. Give each bid an id, so that a retry cannot bid twice. In the lab the same id sent twice gave the same answer, and a lower bid got `409`.'
        ]
      },
      {
        title: 'open both directions: WebSockets',
        body: [
          'A WebSocket starts as a `GET` with `Upgrade: websocket`. The server answers `101 Switching Protocols`, and from then on the connection carries **frames** in both directions. A small message from the server costs 2 bytes of framing: our price of 32 characters is 34 bytes. As an SSE block it is 57 bytes plus the HTTP framing. (Over HTTP/2 a WebSocket can also run, as RFC 8441 describes.)',
          'What you gain is cheap messages in both directions. What you lose is everything `EventSource` did for you. There is **no reconnect**, no `Last-Event-ID` and no replay: when the server cut the connection in the lab, the page got close code `1006` and nothing else happened.',
          'A connection can be dead without either side knowing. The protocol has **ping** and **pong** frames; the browser answers a ping by itself, but JavaScript cannot send one. So let the server ping, and if the page must detect silence, send an ordinary message at intervals and close when nothing arrives.',
          'A sending page can check `bufferedAmount`, the bytes not yet sent: after sending 5,000,000 characters it showed 5,000,000, and later 0. There is no such brake for **receiving**. `WebSocketStream` adds one; Chrome 159 had it, but MDN marks it experimental and non-standard.'
        ]
      },
      {
        title: 'reconnect kindly, and catch up',
        body: [
          'When a server restarts, every client loses its connection at once. If all return after the same wait, the new server is hit by all of them together.',
          { figure: 'herd' },
          'Use **exponential back-off with jitter**: allow 1 s, then 2, 4, 8, up to 30, and wait a **random** time below that limit. Reset after success. With SSE the browser does the waiting, but your server can send a different `retry` value to each client.',
          'Then **catch up**. Number every message. The client remembers the last number and asks for what came after. It **ignores a number it has already seen**, which removes duplicates. A gap, such as 4 followed by 6, means something was lost, so fetch it again. For a price only the newest matters; for a list of bids every one does. If the server can no longer replay, send a fresh snapshot.'
        ]
      },
      {
        title: 'run it behind real infrastructure',
        body: [
          '**Proxies.** nginx buffers answers by default, which holds your events back; the header `X-Accel-Buffering: no` switches that off for one answer. Its read timeout is **60 seconds** by default, so send a heartbeat more often. For WebSockets it must be told to pass the `Upgrade` and `Connection` headers on (and, before version 1.29.7, to use HTTP/1.1).',
          '**Load.** Open connections cost memory, not requests. In the lab 5,000 idle streams added about **135 MB** to one Node process, and writing one bid to all of them took about **4 ms**; all had it after about 35 ms. This was one computer, without TLS or a proxy. With several servers, a bid accepted by one must reach the others, usually through a shared publish and subscribe system.',
          '**Authentication.** Cookies travel with all four. A WebSocket is not protected by the CORS rules, so **check the `Origin` header** in the handshake, or another site could open a socket with your visitor\'s cookie. Avoid tokens in the address, because addresses are often logged. Check again when a session expires, since a connection may live for hours.',
          { table: { title: 'Which one?', head: ['Need', 'Choose'], rows: [['Fresh within a minute, few users', 'Polling'], ['Push, but only plain requests get through', 'Long polling'], ['Mostly server to browser: prices, notifications, generated text', 'SSE, with `POST` for actions'], ['Frequent messages both ways: chat, games, shared editing', 'WebSocket'], ['Video or audio between people', 'WebRTC'], ['Many independent streams, or lossy fast data', 'WebTransport']] } },
          { callout: { kind: 'version', paras: ['**WebTransport** runs over HTTP/3 and offers streams and unreliable datagrams with back-pressure. webstatus.dev lists it as newly available since March 2026 (Chrome 97, Firefox 114, Safari 26.4). It needs a server and a network path that support HTTP/3. It was not tried for this guide.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Several tabs, one connection' },
      'Somebody with three tabs of the auction would hold three connections. One tab can connect and tell the others.',
      { figure: 'tabs' },
      '**Web Locks** give the job to one tab; when it closes, the lock passes on. **BroadcastChannel** carries the messages. A `SharedWorker` is another way. The new leader opens its own connection, so ignore numbers you already have.',
      { h3: 'Tell screen reader users, without flooding them' },
      'A price that changes every few seconds must not be read out every time. Show each change on screen, but put a summary in a `role="status"` region **at most every few seconds**, always with the newest price. Announce what the person must act on, such as "you have been outbid", at once. Let people turn the announcements off.'
    ],
    staffIntro: 'A senior answer goes past the protocol: how fresh the data really must be, what fails, and what you watch.',
    staffPoints: [
      { title: 'Ask for the freshness number', body: [
        '"Real time" is not a requirement. "A watcher sees a bid within one second" is. A dashboard that may be 30 seconds old needs no open connections at all, and polling is then the honest answer.',
        'Fairness is a separate matter: the order of bids is decided by the **server** when it receives them, never by who saw the price first. Show a clear answer when a bid arrives too late.'
      ] },
      { title: 'Design for the failure', body: [
        'Networks drop, phones sleep, servers restart. Show the state: "live", "reconnecting", "last updated 12 s ago". A frozen price that looks live is worse than an error.',
        { callout: { kind: 'staff', paras: ['Test it by cutting the connection, not only by watching it work. Restart the server during a busy lot and watch how the clients return.'] } }
      ] },
      { title: 'Watch the right numbers', body: [
        'Open connections, messages sent per second, reconnects per minute, the delay from accepted bid to delivery, and the memory of slow clients. A sudden wave of reconnects points to a proxy timeout or a deploy.',
        'On deploy, close connections gradually, not all at once.'
      ] },
      { title: 'Keep a plan B', body: [
        'Some company networks block or break long connections. A page that falls back to polling stays useful. Keep the message format and the sequence numbers the same for every transport, so that only the delivery changes.'
      ] }
    ],
    walks: [
      { label: 'polling.js: polling with manners', lang: 'js',
        code: `// polling.js: ask again and again, politely
export function poll(url, onPrice, { every = 5000, max = 60000 } = {}) {
  let timer, controller, tag = null, failures = 0;

  async function tick() {
    clearTimeout(timer);
    controller?.abort();
    if (document.hidden) return;
    const mine = controller = new AbortController();
    try {
      const res = await fetch(url, { cache: 'no-cache', signal: mine.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const now = res.headers.get('etag');
      if (!now || now !== tag) {
        onPrice(await res.json());
        tag = now;
      }
      failures = 0;
    } catch {
      if (mine !== controller) return;
      failures++;
    }
    if (mine !== controller) return;
    const limit = Math.min(max, every * 2 ** failures);
    timer = setTimeout(tick, failures ? limit / 2 + Math.random() * limit / 2 : every);
  }

  document.addEventListener('visibilitychange', tick);
  tick();
  return () => {
    document.removeEventListener('visibilitychange', tick);
    clearTimeout(timer);
    controller?.abort();
    controller = null;
  };
}`,
        notes: [
          'The next poll is planned only **after** the last one has finished, so slow answers cannot pile up.',
          '`cache: \'no-cache\'` makes the browser ask the server each time and send the stored `ETag`. The code compares tags so that an unchanged price does nothing.',
          '`mine !== controller` means a newer call has taken over, so the old one must not set a timer.',
          'Hidden tab: the request is aborted and no timer is set. In the lab there were no requests during one hidden second, and becoming visible asked at once.'
        ] },
      { label: 'sse.js: the event stream on the server', lang: 'js',
        code: `// sse.js: the event stream of lot 17, with replay and heartbeat
const frame = e => \`id: \${e.seq}\\nevent: bid\\ndata: \${JSON.stringify(e)}\\n\\n\`;

export function stream(req, res, auction, { beat = 20000, retry = 3000 } = {}) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'X-Accel-Buffering': 'no'
  });
  res.write(\`retry: \${retry}\\n\\n\`);
  const last = req.headers['last-event-id'];
  if (last === undefined) {
    const now = auction.state();
    res.write(\`id: \${now.seq}\\nevent: snapshot\\ndata: \${JSON.stringify(now)}\\n\\n\`);
  } else {
    for (const e of auction.since(Number(last))) res.write(frame(e));
  }
  const stop = auction.subscribe(e => res.write(frame(e)));
  const timer = setInterval(() => res.write(': still here\\n\\n'), beat);
  res.on('close', () => { clearInterval(timer); stop(); });
}`,
        notes: [
          '`auction` keeps the accepted bids and calls every subscriber for a new one. `since(n)` returns the bids after number `n`.',
          'A first visit gets a **snapshot**; a returning one gets only what it missed. Replay and subscribe happen in the same turn of Node, so no bid can slip between them.',
          'On `close` the timer and the subscription are removed. Forgetting this leaks memory with every visitor who leaves.'
        ] },
      { label: 'live.js: listen with SSE, bid with POST', lang: 'js',
        code: `// live.js: listen with Server-Sent Events, bid with an ordinary POST
export function watchLot(onPrice, onLost, url = '/events') {
  let seq = -1;
  const source = new EventSource(url);
  const take = event => {
    const price = JSON.parse(event.data);
    if (price.seq <= seq) return;
    seq = price.seq;
    onPrice(price);
  };
  source.addEventListener('snapshot', take);
  source.addEventListener('bid', take);
  source.onerror = () => {
    if (source.readyState === EventSource.CLOSED) onLost();
  };
  return () => source.close();
}

export async function placeBid(amount, bidId = crypto.randomUUID()) {
  const res = await fetch('/bid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bidId, amount })
  });
  if (res.status !== 201 && res.status !== 409) throw new Error('HTTP ' + res.status);
  return res.json();
}`,
        notes: [
          'Named events need `addEventListener`; `onmessage` only receives events without a name.',
          '`onerror` also fires during ordinary reconnects. Only `CLOSED` means the browser has stopped trying.',
          'To retry a failed bid, pass the **same** `bidId`. The server remembers it, so the bid counts once. `409` is a normal answer: the price moved.'
        ] },
      { label: 'socket.js: the same with a WebSocket', lang: 'js',
        code: `// socket.js: a WebSocket that reconnects and asks for what it missed
export function connect(base, onPrice) {
  let socket, timer, seq = 0, tries = 0, stopped = false;

  function open() {
    socket = new WebSocket(\`\${base}?after=\${seq}\`);
    socket.onopen = () => { tries = 0; };
    socket.onmessage = event => {
      const price = JSON.parse(event.data);
      if (price.seq <= seq) return;
      seq = price.seq;
      onPrice(price);
    };
    socket.onclose = () => {
      if (stopped) return;
      const limit = Math.min(30000, 1000 * 2 ** tries++);
      timer = setTimeout(open, Math.random() * limit);
    };
  }

  open();
  return () => { stopped = true; clearTimeout(timer); socket.close(); };
}`,
        notes: [
          'Everything that `EventSource` gave for free is written here: the retry loop, the growing random wait, the last number and the replay request.',
          '`stopped` prevents a closed page part from reconnecting for ever.',
          'The first connection asks after 0 and so receives the whole history. With a long history, send a snapshot instead.',
          'In the lab the server cut the socket and two bids followed. The page showed 82, 84, 86 with nothing missing.'
        ] },
      { label: 'ws-server.js: check the Origin first', lang: 'js',
        code: `// ws-server.js: check the Origin, then replay and subscribe
import { WebSocketServer } from 'ws';

export function attach(server, auction, allowedOrigin) {
  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (req, socket, head) => {
    if (req.headers.origin !== allowedOrigin) {
      socket.end('HTTP/1.1 403 Forbidden\\r\\nConnection: close\\r\\n\\r\\n');
      return;
    }
    wss.handleUpgrade(req, socket, head, ws => {
      const after = Number(new URL(req.url, 'http://x').searchParams.get('after') ?? 0);
      for (const e of auction.since(after)) ws.send(JSON.stringify(e));
      const stop = auction.subscribe(e => ws.send(JSON.stringify(e)));
      ws.on('close', stop);
    });
  });
  return wss;
}`,
        notes: [
          'The browser sets `Origin` and page scripts cannot change it. Other programs can send anything, so this protects your visitors, not your server.',
          'The page only sees close code `1006` when refused, not the `403`.',
          'A real server would also check the session here, limit message sizes and send pings.'
        ] },
      { label: 'tabs.js: one connection for all tabs', lang: 'js',
        code: `// tabs.js: one tab holds the connection, the others listen to it
export function shared(name, start, onPrice) {
  const channel = new BroadcastChannel(name);
  const abort = new AbortController();
  let last = null, leader = false, release, seq = -1;
  const show = price => {
    if (price.seq <= seq) return;
    seq = price.seq;
    onPrice(price);
  };

  channel.onmessage = ({ data }) => {
    if (data.type === 'price') { last = data.price; show(data.price); }
    else if (leader && last) channel.postMessage({ type: 'price', price: last });
  };

  navigator.locks.request(name, { signal: abort.signal }, () => new Promise(resolve => {
    leader = true;
    const stop = start(price => {
      last = price;
      show(price);
      channel.postMessage({ type: 'price', price });
    });
    release = () => { stop(); resolve(); };
  })).catch(error => { if (error.name !== 'AbortError') throw error; });

  channel.postMessage({ type: 'hello' });
  return () => { abort.abort(); release?.(); channel.close(); };
}`,
        notes: [
          'The lock is held as long as the promise is not settled. Closing the tab releases it.',
          'A new tab says `hello`, and the leader answers with the last price.',
          '`start` is any function that connects and returns a stop function, for example `send => watchLot(send, onLost)`. With two tabs the server saw one connection, also after the first tab was closed.'
        ] }
    ],
    demos: [
      {
        title: 'When does the watcher see the bid?',
        intro: 'Four bids arrive at 2, 7, 8 and 14 seconds. Choose a technique and see when each price reaches the page. Travel time is left out.',
        markup: `<div class="demo-controls"><label>Technique <select class="aw-way"><option value="poll">polling</option><option value="long">long polling</option><option value="push">SSE or a web socket</option></select></label><label>Poll every <select class="aw-every"><option value="2">2 s</option><option value="5" selected>5 s</option><option value="10">10 s</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Bid</th><th scope="col">Made at</th><th scope="col">Seen at</th><th scope="col">Late by</th></tr></thead><tbody class="aw-rows"></tbody></table></div><p class="demo-readout aw-read" aria-live="polite"></p>`,
        css: '.aw-rows td{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const bids = [['£82', 2], ['£84', 7], ['£86', 8], ['£88', 14]];
          function draw() {
            const way = $('.aw-way').value, every = Number($('.aw-every').value);
            $('.aw-every').disabled = way !== 'poll';
            G.put($('.aw-rows'), bids.map(([price, t], i) => {
              let seen = way === 'poll' ? Math.ceil(t / every) * every : t;
              const gone = way === 'poll' && i + 1 < bids.length && bids[i + 1][1] <= seen;
              return G.el('tr', {}, G.el('th', { scope: 'row' }, price), G.el('td', {}, t + ' s'), G.el('td', {}, gone ? 'never' : seen + ' s'), G.el('td', {}, gone ? 'replaced first' : (seen - t) + ' s'));
            }));
            const rate = way === 'poll' ? 5000 / every : way === 'long' ? 5000 * 15 / 60 : 0;
            G.put($('.aw-read'), rate ? '5,000 viewers: ' + rate.toLocaleString('en-GB') + ' requests a second.' : '5,000 viewers: no further requests, but 5,000 open connections.');
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw));
          draw();
        },
        read: 'A poll at the very second of a bid is counted as seeing it. The long polling rate assumes 15 bids a minute with one request per viewer per bid. Try 10 s and see two prices vanish.'
      },
      {
        title: 'Everybody reconnects',
        intro: 'The server restarts and 5,000 clients lose the connection at the same moment. Choose how long each one waits.',
        markup: `<div class="demo-controls"><label>Wait <select class="rc-how"><option value="same1">exactly 1 s</option><option value="same3">exactly 3 s</option><option value="j1">random, up to 1 s</option><option value="j8">random, up to 8 s</option></select></label></div>
          <div class="demo-stage"><div class="rc-bars" role="img"></div></div><p class="demo-readout rc-read" aria-live="polite"></p>`,
        css: '.rc-bars{display:flex;align-items:flex-end;gap:1px;height:110px;border-bottom:1px solid currentColor}.rc-bars span{flex:1;background:#4ade80;min-height:0}:root[data-theme="light"] .rc-bars span{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const how = $('.rc-how').value;
            const limit = how === 'j8' ? 8 : how === 'same3' ? 3 : 1;
            const buckets = new Array(81).fill(0);
            for (let i = 0; i < 5000; i++) {
              const wait = how[0] === 'j' ? limit * ((i * 0.6180339887) % 1) : limit;
              buckets[Math.floor(wait * 10 + 1e-9)]++;
            }
            const peak = Math.max(...buckets);
            G.put($('.rc-bars'), buckets.map(n => { const b = G.el('span', {}); b.style.height = (n / 5000 * 100) + '%'; return b; }));
            const text = 'Busiest tenth of a second: ' + peak.toLocaleString('en-GB') + ' attempts.';
            $('.rc-bars').setAttribute('aria-label', 'Attempts over 8 seconds. ' + text);
            G.put($('.rc-read'), text);
          }
          $('.rc-how').addEventListener('change', draw);
          draw();
        },
        read: 'The chart covers 8 seconds in steps of a tenth; bar height is the share of all 5,000. Waiting longer without randomness only moves the tall bar. The random waits are spread evenly here so that the result is the same each time.'
      }
    ],
    mistakes: [
      { wrong: 'Real time means WebSockets.', right: 'For one-way updates SSE is simpler and reconnects by itself. Polling may be enough.' },
      { wrong: 'A `304` makes polling almost free.', right: 'The request still travels and is handled. For a small body the answer is not much smaller.' },
      { wrong: 'A WebSocket reconnects when the network returns.', right: 'It does not. You write the retry, the back-off and the catch-up.' },
      { wrong: 'SSE resends what was missed.', right: 'The browser only sends `Last-Event-ID`. The server has to keep messages and replay them.' },
      { wrong: 'Reconnect immediately, users want speed.', right: 'With thousands of clients that is a stampede. Back off with jitter.' },
      { wrong: 'CORS protects the WebSocket.', right: 'It does not. Check `Origin` on the server.' },
      { wrong: 'It worked on my computer, so the proxy is fine.', right: 'Buffering and idle limits appear only with the real path. Test through it, with a quiet hour.' }
    ],
    say: [
      'First I would ask which way the data flows and how fresh it must be. For an auction, watching is one way and must be within about a second, and bidding is rare.',
      'So I would use Server-Sent Events for the price and an ordinary POST with an idempotency key for bids, over HTTP/2. Polling every five seconds would mean a thousand requests a second for five thousand viewers and still be seconds late.',
      'Every message gets a sequence number. On reconnect the server replays from Last-Event-ID, the client ignores numbers it has seen, and reconnects are spread with jitter. I would send heartbeats and turn off proxy buffering.',
      'I would move to WebSockets if messages flowed often in both directions, and keep polling as a fallback.'
    ],
    follow: [
      ['Why not WebSockets for the whole auction?', 'They would work. But I would have to build reconnect, replay and authentication checks myself, and bids are rare. With SSE and POST I get status codes and ordinary tools for the part that matters most. If bidding became very frequent I would look again.'],
      ['How do several servers share the same auction?', 'The bid is accepted in one place that orders it and gives it a number, then published to a channel that all connection servers subscribe to. Each writes to its own clients. The history for replay is kept where every server can read it.'],
      ['What if a phone is asleep for ten minutes?', 'The connection is probably gone. On waking, the client reconnects and asks from its last number. If that is too far back, the server sends a snapshot. The screen says "reconnecting" until then.'],
      ['How would you stream text from a language model?', 'It is one way, so the SSE format fits. Since the request usually needs a body and a token, I would use `fetch` with `POST` and read the stream, with an `AbortController` for the stop button.'],
      ['How do you test reconnection?', 'Cut connections on purpose in a test: drop them on the server, then check that the client returns, asks from the right number and shows no gap or double. Add a load test that restarts the server with many clients.']
    ],
    quiz: [
      ['You poll every 10 s. What is the average wait for news, and the worst?', '5 seconds on average and 10 at worst, plus travel time.'],
      ['5,000 viewers poll every 2 s. How many requests a second?', '2,500, because each viewer sends one every 2 seconds.'],
      ['Your SSE events arrive in bursts in production but not on your computer. First suspect?', 'A proxy that buffers the answer. Send `X-Accel-Buffering: no` or switch buffering off for this path.'],
      ['The sixth tab of your app works and the seventh page load hangs. Why?', 'Six open streams over HTTP/1.1 use up the connections to that host. Use HTTP/2, or share one connection.'],
      ['The client receives numbers 4, 5, 5, 7. What does it do?', 'Ignore the second 5, and fetch 6, because there is a gap.'],
      ['Callum sends a bid, the answer is lost, and the app retries. How do you avoid two bids?', 'Send the same bid id both times. The server returns the first answer again.'],
      ['Another website opens a WebSocket to your auction while your user is logged in. What stops it?', 'The `Origin` check in the handshake. CORS does not apply.']
    ],
    takeaways: [
      'Decide by direction, frequency and the freshness you really need.',
      'Polling is simple; its delay and load are easy to calculate.',
      'Long polling is fast but costs one request per message.',
      'SSE is one-way push with automatic reconnect; actions go by POST.',
      'WebSockets give two ways and leave reconnect, replay and checks to you.',
      'Number messages, replay from the last one and ignore repeats.',
      'Back off with jitter, send heartbeats, and test behind the real proxy.',
      'Share one connection between tabs and announce changes sparingly.'
    ],
    related: ['notification-bell-realtime-tabs', 'offset-vs-cursor-pagination', 'news-feed-client-data-layer', 'rest-vs-graphql-frontend', 'instant-back-forward'],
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
      ['WAI: Understanding status messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html']
    ],
    portal: {
      good: [
        'SSE for one-way push with built-in reconnect and `Last-Event-ID`, ordinary POST for actions, WebSockets for frequent two-way traffic, polling when seconds of delay are fine.',
        'Number messages, replay after reconnect, back off with jitter, send heartbeats and check `Origin`.'
      ],
      code: { lang: 'js', tags: ['network', 'realtime', 'architecture'], src: "const limit = Math.min(30000, 1000 * 2 ** tries++);\nsetTimeout(open, Math.random() * limit); // back-off with full jitter" }
    }
  });
})();
