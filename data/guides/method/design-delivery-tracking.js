(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-delivery-tracking', {
    schema: 3,
    id: 'design-delivery-tracking',
    track: 'method',
    order: 11,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Design a delivery tracking page with a live map',
    concepts: ['system design', 'maps', 'realtime', 'offline', 'battery'],
    goal: 'After this guide you can design the page on which a person watches their delivery: a moving point on a map, an arrival time, and honest words when the connection is gone.',
    ask: ['How does the **position** get from the driver to the customer?', 'How does the point move **smoothly** if a position comes only every five seconds?', 'Polling, SSE or WebSocket: which one, and why?', 'What does the page show if **no signal** comes?'],
    plain: 'You have ordered food. The page shows a map with a small scooter, a line to your home and "arrives in 12 minutes". Behind it are a phone in motion, bad reception and a person who looks at the page every thirty seconds. How do you design this?',
    start: {
      know: 'You know the plan for a design interview, polling, SSE and WebSocket, and `requestAnimationFrame`.',
      need: 'Do not begin with the map. Most people want the answer to one question: "When does it come?" The map is the decoration around it. If the map does not load, the page must still answer the question.'
    },
    words: [
      ['ETA', 'Estimated time of arrival.'], ['Interpolation', 'Calculating values between two known ones, here positions between two reports.'], ['Map tile', 'A square piece of a map, mostly 256 or 512 pixels wide. The map loads only the pieces that can be seen.'], ['Marker', 'A sign on the map: scooter, restaurant, home.'], ['Snap to road', 'Move a slightly wrong GPS position onto the nearest road.'], ['Heartbeat', 'A regular sign of life on a connection, also when there is nothing new.'], ['Stale', 'Older than one may still trust.'], ['Geohash', 'A short text for a rectangle on the earth. Used to find things that are near.']
    ],
    big: [
      { figure: 'path' },
      { table: { title: 'States of a delivery', head: ['State', 'What the person wants to know', 'Shown'], rows: [['ordered', 'has it arrived there?', 'confirmation, no map'], ['being prepared', 'how long will it take?', 'time span'], ['on the way', 'where is it, and when does it come?', 'map, time, name of the driver'], ['near', 'must I go down?', 'large message, door code'], ['delivered', 'is everything right?', 'photo, help, rating']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['Who sees it? **The customer, on a phone.** The app of the driver is not part of it.', 'How many? **100,000 deliveries at the same time in the evening.**', 'How exact? **About 20 metres, not older than 10 seconds.**', 'How long do people look? **Often and briefly:** ten times for a few seconds.'] },
        { word: ['ETA', 'The most important number on the page. It comes from the server, because it needs the traffic, the kitchen and other deliveries of the same driver.'] },
        { think: { q: 'What follows from "often and briefly" for the design?', a: 'The page must be useful at once each time it is opened: the last known state is stored and appears immediately, then the new one comes. A connection that is expensive to set up is worth less. And when the page is hidden, nothing should run, because the battery of the customer matters too.' } }
      ] },
      { title: 'The way of the data', body: [
        { stepper: 'flow' },
        { word: ['Snap to road', 'GPS is wrong by 5 to 50 metres between high houses. The server moves the point onto the road, once for everybody. The browser gets a clean position.'] },
        'What does the browser need? One message like this, about 120 bytes:',
        { lines: { title: 'One position', lang: 'json', rows: [
          ['{ "seq": 81,', 'A running number. An older message that arrives later is thrown away.'],
          ['  "at": "2026-12-29T14:02:05Z",', 'When it was measured, not when it was sent.'],
          ['  "lat": 17.4401, "lng": 78.3489,', 'The position.'],
          ['  "heading": 92,', 'The direction in degrees. The scooter turns with it.'],
          ['  "eta": "2026-12-29T14:14:00Z" }', 'A point in time and not "12 minutes", or it would age on the way.']
        ] } },
        { think: { q: 'Why is `eta` a point in time and not a number of minutes?', a: '"12 minutes" is right only at the moment of sending. If the message arrives late, the number is wrong. From a point in time, the browser can calculate the remaining minutes at any moment. For the clock of the phone, take the difference to the server time from the first answer.' } }
      ] },
      { title: 'Which connection?', body: [
        { table: { title: 'Three ways', head: ['Way', 'For', 'Against'], rows: [['Polling every 5 s', 'simple, any server, any network', 'half of the requests bring nothing new'], ['SSE', 'messages from the server at once, comes back by itself', 'one open connection per person'], ['WebSocket', 'both directions, fast', 'needs its own servers and an own reconnect']] } },
        'Only the server has something to say here, so a WebSocket is too much. I take SSE, and polling as a replacement if a network blocks it. The chat with the driver would be a reason for a WebSocket.',
        { word: ['Heartbeat', 'Every 15 seconds the server sends an empty comment line. If nothing comes for 30 seconds, the browser knows: the **connection** is dead, not only the driver silent.'] },
        { think: { q: '100,000 open connections: is that a problem for the design?', a: 'A manageable one: a quiet connection needs mostly memory, and one server can hold tens of thousands. The servers subscribe to a channel per delivery, and only the one with the customer passes the message on. Polling through a CDN with 5 seconds of cache is a simpler alternative.' } }
      ] },
      { title: 'Deep dive: smooth movement', body: [
        { word: ['Interpolation', 'Between two reports lie five seconds. If the scooter jumped each time, it would look broken. So the page always shows the way between the last two known positions, a little in the past.'] },
        { play: { id: 'lerp', title: 'Try it: positions in between', task: 'Set `t` to 1.5. Where would the scooter stand? Why do we limit `t` to 1?', js: 'const from = { at: 0, x: 0, y: 0 }, to = { at: 5000, x: 100, y: 40 };\nfunction positionAt(now) {\n  const t = Math.min(1, Math.max(0, (now - from.at) / (to.at - from.at)));\n  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };\n}\nfor (const now of [0, 1000, 2500, 5000, 7000]) console.log(now, positionAt(now));' } },
        { play: { id: 'turn', title: 'Try it: turn the short way', task: 'The scooter turns from 350 to 10 degrees. Without the correction, it would spin once around. Check it.', js: 'function turn(from, to, t) {\n  const diff = ((to - from + 540) % 360) - 180;       // always between -180 and 180\n  return (from + diff * t + 360) % 360;\n}\nconsole.log([0, 0.5, 1].map(t => turn(350, 10, t)));\nconsole.log([0, 0.5, 1].map(t => turn(90, 180, t)));' } },
        'The movement runs in `requestAnimationFrame` and changes only the position of the marker. React does not take part in it: 60 renders per second for one point would be a waste. State changes only when a message arrives.',
        { think: { q: 'Why does the page show the scooter five seconds in the past, instead of calculating ahead?', a: 'Because the way from A to B is known and the way after B is not. If you calculate ahead and the driver turns, the scooter runs through houses and jumps back. Nobody notices five seconds of delay. A jump, everybody notices.' } }
      ] },
      { title: 'When nothing comes', body: [
        { word: ['Stale', 'Tunnel, empty battery, bad reception: gaps are normal. After 30 seconds without a position, the page says so.'] },
        { ordered: ['**0 to 30 seconds:** nothing special. The scooter waits at the last point.', '**From 30 seconds:** the scooter turns grey. "Last seen 1 minute ago".', '**From 5 minutes:** the map moves into the background. "We have no signal from the driver. Expected arrival still 14:14", plus help.', '**Own device offline:** "You are offline", with the last known state and its time.'] },
        'Two different causes, two different sentences: does the **driver** send nothing, or is my **own** connection gone? The heartbeat tells them apart.',
        { think: { q: 'What would you show if the arrival time jumps between 12 and 15 minutes?', a: 'Not every change. Round to whole minutes, change only if it differs by two minutes or more, and prefer a span: "14:10 to 14:20". If it becomes clearly later, say it openly with the reason if it is known. A number that jumps is trusted less than a rough one.' } }
      ] },
      { title: 'Loading the map', body: [
        { word: ['Map tile', 'A phone shows about 12 tiles, together about 300 kilobytes. The library for a map weighs another 200 kilobytes or more.'] },
        { ordered: ['First the HTML from the server: state, arrival time, address. This is the LCP.', 'Then the map library, only in the state "on the way", with `import()`.', 'Until then a picture of the place in the same size, so that nothing jumps.', 'If the map fails, the time and the state remain.'] },
        { word: ['Marker', 'Set the section of the map so that scooter and home are both visible. If the person moves the map, stop following, and offer a button "Show the scooter".'] },
        { think: { q: 'How does somebody use this page who cannot see the map?', a: 'The same content stands beside it as text: "On the way, about 2 kilometres away, arrives at 14:14". A region with `role="status"` announces changes of the state, not each position. The map itself is marked as decoration or gets one sentence as its name.' } }
      ] },
      { title: 'Privacy', body: [
        'The position of a person at work is sensitive.',
        { ordered: ['Show the driver only from the pickup to the delivery, and only on this way.', 'The link contains a long random id, and ends some hours after the delivery.', 'No phone number in the page: calls go through a number in between.', 'If the driver has two orders, say "delivers one more order first", and do not show the other address.'] },
        { word: ['Geohash', 'In reports and statistics, store only the rough area instead of the exact point.'] },
        { think: { q: 'Somebody forwards the link to a friend. Is that a mistake?', a: 'No, it is useful: the friend is at home and opens the door. So the link must work without a login, but show only what is necessary: state, time, position on this way. Address, order and payment are visible only after logging in.' } }
      ] }
    ],
    deeper: [
      { title: 'Saving battery', body: [
        'When the page is hidden, close the connection and stop the animation. When it becomes visible, fetch the present state once and connect again. For the time in between, use a push message for the two moments that matter: "on the way" and "near". A Live Activity on the lock screen does the same in a native app.'
      ] },
      { title: 'Many scooters on one map', body: [
        'The view of the control centre shows 5,000 drivers. Markers as DOM elements would be too slow from about 500 on. Draw them on a canvas or with WebGL, group those that are close together, and send only drivers in the visible section. This is a different product, so say it as an outlook only.'
      ] },
      { title: 'The clock of the phone is wrong', body: [
        'With each answer the server sends its own time. The difference to `Date.now()` is stored, and all calculations use it. For the movement itself, use `performance.now()`, because it never jumps back when the system corrects its clock.'
      ] },
      { title: 'Order of messages', body: [
        'After a reconnect, an old message can arrive after a newer one. The number `seq` solves this: throw away everything that is not greater than the last one. With SSE, the browser sends the id of the last message in the header `Last-Event-ID`, and the server continues there.'
      ] }
    ],
    walk: [
      'The heart in plain JavaScript: receive, check, and move. The map stands behind one small function:',
      { code: { label: 'track.js', lang: 'js', src: 'export function track({ url, onState, moveMarker, now = () => performance.now() }) {\n  let from = null, to = null, seq = -1, arrivedAt = 0, frame = 0, watchdog = 0;\n  const source = new EventSource(url);\n\n  function alive() {\n    clearTimeout(watchdog);\n    watchdog = setTimeout(() => onState({ connection: \'lost\' }), 30000);\n  }\n\n  source.addEventListener(\'beat\', alive);\n  source.addEventListener(\'position\', event => {\n    alive();\n    const next = JSON.parse(event.data);\n    if (next.seq <= seq) return;                          // late or double\n    seq = next.seq;\n    from = to ? current() : next;                         // go on from where we are\n    to = next;\n    arrivedAt = now();\n    onState({ connection: \'ok\', eta: next.eta, seenAt: next.at });\n  });\n\n  function current() {\n    const t = Math.min(1, (now() - arrivedAt) / 5000);\n    return { lat: from.lat + (to.lat - from.lat) * t, lng: from.lng + (to.lng - from.lng) * t };\n  }\n  function draw() {\n    if (to) moveMarker(current());\n    frame = requestAnimationFrame(draw);\n  }\n  alive();\n  draw();\n  return () => { source.close(); cancelAnimationFrame(frame); clearTimeout(watchdog); };\n}', notes: ['**`from = current()`**: if a message comes early, the scooter goes on from its present place and does not jump.', '**`onState`** is called every five seconds, `moveMarker` sixty times per second. Only the first one touches React.', '**The watchdog** is reset by every sign of life, also by an empty heartbeat.', '**The returned function** stops everything. It fits directly as the cleanup of an effect.'] } }
    ],
    mistakes: [
      { wrong: 'The page is empty until the map has loaded.', right: 'State and arrival time come first, as HTML.' },
      { wrong: 'The scooter jumps every five seconds.', right: 'Move it between two known points.' },
      { wrong: 'React renders for every frame.', right: 'Move the marker directly, state only per message.' },
      { wrong: 'An old position is shown as if it were new.', right: '"Last seen 1 minute ago", and grey.' },
      { wrong: 'A WebSocket because it is live.', right: 'Only the server talks, so SSE or polling is enough.' }
    ],
    say: [
      'The key question is when it arrives, so the status and ETA are server-rendered and work without the map. The map library is loaded lazily and only while the order is on its way.',
      'Data flows one way, so I use SSE with a heartbeat, and fall back to polling. Each message has a sequence number and a timestamp, so late messages are dropped.',
      'The marker interpolates between the last two positions in requestAnimationFrame, outside React. We are a few seconds behind, but it never jumps.',
      'If nothing arrives, the page says so and distinguishes between a silent driver and our own lost connection. The connection closes while the tab is hidden.'
    ],
    follow: [
      ['How often should the driver send?', 'Every five seconds while moving, less often when standing, and more often near the destination. Each report costs battery. The app collects positions without reception and sends them together later.'],
      ['How do you test this without a scooter?', 'I record one real trip as a file and play it back, also faster, with gaps and in the wrong order. Since `track` gets its clock and its marker from outside, I can test it without a browser.'],
      ['Which map would you use?', 'I compare price per load, style and terms. Behind an own small interface (`moveMarker`, `fit`), the provider can be exchanged. Vector maps are smaller and turn smoothly, but need WebGL.'],
      ['What if a million people watch at the same time?', 'Then I would serve positions as small files through a CDN with 5 seconds of cache, one per delivery. The load on our servers then depends on the number of deliveries and not on that of the viewers.']
    ],
    quiz: [
      ['What is the most important content of the page?', 'The arrival time and the state.'],
      ['Why SSE and not a WebSocket?', 'Only the server sends something.'],
      ['What does the heartbeat tell the browser?', 'That the connection is alive, even without news.'],
      ['Between which points does the marker move?', 'Between the last two known positions.'],
      ['Why does each message have a number?', 'So that late or double messages can be thrown away.'],
      ['What happens when the tab is hidden?', 'Connection and animation stop, and the state is fetched again later.']
    ],
    takeaways: [
      'First the time, then the map.',
      'One direction: SSE with a heartbeat.',
      'Smooth between two known points.',
      'Be honest about old data.',
      'Show only what this person may see.'
    ],
    figures: [
      { id: 'path', viewBox: '0 0 360 130', title: 'From the driver to the customer', desc: 'Driver phone to server every 5 s; server cleans; SSE to the page; page moves the marker.', caption: 'The browser gets few, clean positions and fills in the way between them.',
        svg: `${B(4, 40, 78, 50, 'f-yellow', 'driver', 'GPS')}${A('M84 65 H106')}${T(95, 30, 'every 5 s', 'd-dim d-small d-mid')}${B(110, 40, 96, 50, 'f-blue', 'server', 'road, ETA')}${A('M208 65 H240')}${T(224, 30, 'SSE', 'd-dim d-small d-mid')}${B(244, 40, 112, 50, 'f-green', 'page', '60 per second')}` }
    ],
    steppers: [
      { id: 'flow', viewBox: '0 0 360 130', title: 'One position', desc: 'Measured, cleaned, distributed, drawn.',
        svg: frames([[0, 'The phone measures a position, with an error of about 15 metres.'], [1, 'The server puts it onto the road, calculates the arrival time and gives it the number 81.'], [2, 'It publishes the message in the channel of this delivery. Only servers with a customer of this delivery listen.'], [3, 'The browser gets it and moves the scooter in five seconds from its present place to the new one.']].map(([n, t]) => [t, `${['measure', 'clean', 'publish', 'draw'].map((s, i) => B(4 + i * 90, 40, 78, 48, i === n ? 'f-yellow' : i < n ? 'f-green' : 'f-grey', s) + (i < 3 ? A(`M${84 + i * 90} 64 H${91 + i * 90}`) : '')).join('')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['realtime-polling-sse-ws', 'the three ways'], ['event-loop', 'when a frame is drawn'], ['lazy-loading-code-splitting', 'loading the map later']],
    related: ['realtime-polling-sse-ws', 'design-realtime-dashboard', 'design-offline-first-app', 'analog-clock', 'service-worker-caching-strategies'],
    staff: ['Agree with the team of the driver app on how often it sends. That decides about battery and accuracy.', 'Name the cost: map loads are paid per view.', 'Suggest a first version without a map: state, time, push message.'],
    sources: [
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['MDN: requestAnimationFrame()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame'],
      ['MDN: Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API']
    ],
    portal: { good: ['Render state and ETA on the server and load the map lazily. Positions come over SSE with heartbeat, sequence number and timestamp; polling is the fallback; everything stops while the tab is hidden.', 'Interpolate the marker between the last two positions in `requestAnimationFrame`, outside React. After 30 seconds without data, say "last seen", and tell a silent driver from your own lost connection.'], code: { lang: 'js', tags: ['system design', 'realtime'], src: 'source.addEventListener(\'position\', event => {\n  const next = JSON.parse(event.data);\n  if (next.seq <= seq) return;               // late or double\n  seq = next.seq;\n  from = to ? current() : next;              // go on from here, no jump\n  to = next;\n  arrivedAt = performance.now();\n});\nfunction current() {\n  const t = Math.min(1, (performance.now() - arrivedAt) / 5000);\n  return { lat: from.lat + (to.lat - from.lat) * t, lng: from.lng + (to.lng - from.lng) * t };\n}' } }
  });
})();
