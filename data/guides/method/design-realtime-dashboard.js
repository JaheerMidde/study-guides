(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-realtime-dashboard', {
    schema: 3,
    id: 'design-realtime-dashboard',
    track: 'method',
    order: 4,
    level: 'Hard',
    title: 'Design a real-time dashboard with many live widgets',
    concepts: ['system-design', 'realtime', 'performance', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a page with many live charts that stays quick, runs for weeks, and says honestly when it knows nothing.',
    ask: ['Who looks at it, and what do they decide with it?', 'How many values per second?', 'How far back does one want to see?', 'Does it run on a wall for weeks?'],
    plain: 'A page with twenty tiles: temperatures, orders, load of the servers. 500 values arrive every second. If each one calls `setState`, the page stands still. If all values are kept, the memory is full after a day. And if the line breaks, the old numbers simply remain there, and everybody believes that all is well. How do you build this?',
    start: {
      know: 'You know SSE and WebSocket, and that React draws a component when its state changes.',
      need: 'There are **two speeds**. Values come in 500 times a second. A person takes in perhaps two changes a second. So separate them: a plain JavaScript layer **receives** everything, and React **draws** twice a second.'
    },
    words: [
      ['Tile', 'One field of the page with a chart or number.'], ['Topic', 'What a value belongs to, for example `cpu`.'], ['Data layer', 'Plain JavaScript between line and React.'], ['Flush', 'Pass on collected things all at once.'], ['Ring buffer', 'A memory of fixed size that overwrites the oldest.'], ['Bucket', 'All values of one second together.'], ['Peak', 'A short jump upwards.'], ['Stale', 'So old that one can no longer trust it.'], ['Snapshot', 'What a component gets to see right now.']
    ],
    big: [
      { figure: 'speeds' },
      { ordered: ['Ask what is decided with it.', 'One line for all tiles.', 'Listen first, then the past.', 'A memory of fixed size.', 'Draw twice a second.', 'Say when nothing comes.'] }
    ],
    lesson: [
      {
        title: 'What is decided with it?',
        body: [
          { word: ['Tile', 'Do not begin with charts. Ask: who looks at this tile, and what do they **do** if the number is red?'] },
          'If the answer is "nothing", the tile is not needed. And one more thing: a dashboard is for looking at. If somebody **must** react, an alarm has to come from the server, since nobody looks at a tab all the time.',
          'From the answers come the numbers for the design:',
          { play: { id: 'numbers', title: 'Try it: how much is that?', js: "const perSecond = 500, bytes = 60;\nconst day = perSecond * 86_400;\nconsole.log('values per day:', day.toLocaleString('en-IN'));\nconsole.log('if all are kept:', (day * bytes / 1e9).toFixed(1), 'GB');\nconst rings = 20 * 300 * bytes;                       // 20 topics, 300 seconds each\nconsole.log('5 minutes, one bucket per second:', (rings / 1e6).toFixed(2), 'MB, for ever');", task: 'What changes if somebody wants to see 30 days?' } },
          { think: { q: 'How often should a number change that somebody is reading?', a: 'About once or twice a second at most. If it changes more often, one can no longer read it.' } }
        ]
      },
      {
        title: 'One line for all',
        body: [
          'If each tile opens its own connection, 20 tiles have 20. With older HTTP, a browser allows six per site, for all tabs together.',
          { word: ['Topic', 'So one single connection. The tiles tell the data layer which topic they want. It counts, and tells the server only when a topic comes in or goes out.'] },
          { play: { id: 'count', title: 'Try it: count who listens', js: "const wanted = new Map();\nconst tell = (what, topic) => console.log('to the server:', what, topic);\nfunction subscribe(topic) {\n  const n = (wanted.get(topic) ?? 0) + 1;\n  wanted.set(topic, n);\n  if (n === 1) tell('begin', topic);\n  return () => {\n    const left = wanted.get(topic) - 1;\n    left ? wanted.set(topic, left) : (wanted.delete(topic), tell('end', topic));\n  };\n}\nconst a = subscribe('cpu'), b = subscribe('cpu'), c = subscribe('orders');\na(); c(); b();", task: 'Two tiles show `cpu`. How many times does the server hear of it?' } },
          'SSE is enough if people only look, and it connects again by itself. If the page also sends a lot, take a WebSocket.',
          { think: { q: 'What use is one line if somebody has three tabs open?', a: 'Three lines, one per tab. If this becomes a problem, a `SharedWorker` holds one for all tabs.' } }
        ]
      },
      {
        title: 'Polling, SSE or WebSocket?',
        body: [
          '"Live" does not automatically mean WebSocket. In the interview, compare the three ways and give a reason for your choice:',
          { table: { title: 'Three ways to new values', head: ['', 'Ask again and again (polling)', 'SSE', 'WebSocket'], rows: [
            ['who begins?', 'the page, every few seconds', 'the server, whenever something is new', 'both sides'],
            ['kind of connection', 'many short ones', 'one long answer over HTTP', 'its own protocol'],
            ['connects again by itself', 'does not matter', '**yes**', 'no, you build it'],
            ['goes through proxies and login as usual', 'yes', 'yes', 'sometimes trouble'],
            ['the page can send as well', 'yes, normal requests', 'no, for this use normal requests', 'yes'],
            ['good for', 'every 30 seconds or rarer', '**dashboards**, notices, prices', 'chat, games, writing together']
          ] } },
          'When is asking enough? Calculate: 5,000 people look at it, and a value changes every 10 seconds.',
          { play: { id: 'polling', title: 'Try it: how many requests for nothing?', task: 'From which number of changes on is polling no longer wasteful?', js: "const people = 5000, tiles = 20, everySeconds = 2, changesPerMinute = 6;\nconst requests = people * 60 / everySeconds;                      // one request for all tiles together\nconst useful = people * changesPerMinute;                         // after each change one is worth it\nconsole.log('polling: ', requests.toLocaleString('en'), 'requests per minute, of which', Math.round((1 - useful / requests) * 100) + ' % bring nothing new');\nconsole.log('one connection: ', useful.toLocaleString('en'), 'messages per minute, all of them new');\nconsole.log('polling per tile:', (requests * tiles).toLocaleString('en'), 'requests per minute');" } },
          'The last line is what happens if each tile asks for itself. This is the most frequent mistake in real dashboards.',
          'But 5,000 open connections cost something too: each needs a little memory on the server, and at a restart **all** of them come back at the same moment. So let them wait a random time before they connect again.',
          { think: { q: 'A dashboard shows sales of yesterday and of this month. Which way?', a: 'None of the three. Load once, perhaps again every five minutes. "Real time" is only worth it where somebody reacts within seconds.' } }
        ]
      },
      {
        title: 'Listen first, then the past',
        body: [
          'A new tile should show the last five minutes at once. So it needs the past (one request) and the new ones (the line). In which order?',
          { stepper: 'order' },
          'If you fetch first and then listen, everything in between is missing: a hole of perhaps one second, for ever. So **listen first**, keep what comes in, then fetch and put it together. What is there twice has the same time and is simply overwritten.',
          'After an interruption it is the same again: listen, and fetch what is missing.',
          { think: { q: 'By what does one notice that two values are the same?', a: 'By topic and time from the **source**, not by when they arrived at the browser.' } }
        ]
      },
      {
        title: 'A memory of fixed size',
        body: [
          { word: ['Ring buffer', 'For each topic a list with exactly 300 places, one per second. The 301st second lands in the first place and overwrites the oldest one. So the memory never grows.'] },
          { word: ['Bucket', 'Several values come in one second. What do you keep?'] },
          { word: ['Peak', 'If you keep only the last one or the average, a jump of 50 ms disappears. That is often just what one is looking for. So keep the smallest, the largest and the last.'] },
          { play: { id: 'ring', title: 'Try it: ring with peaks', js: "const SIZE = 5, ring = Array(SIZE).fill(null);\nfunction add(time, value) {\n  const second = Math.floor(time), at = second % SIZE, b = ring[at];\n  if (b && b.second > second) return;                     // too old, already overwritten\n  if (b?.second === second) { b.min = Math.min(b.min, value); b.max = Math.max(b.max, value); b.last = value; }\n  else ring[at] = { second, min: value, max: value, last: value };\n}\nfor (const [t, v] of [[0.1, 20], [1.2, 21], [2.1, 22], [2.15, 95], [2.2, 21], [3, 20], [4, 22], [5, 23]]) add(t, v);\nadd(1.9, 30);                                             // arrives late, still fits\nfor (const b of ring.toSorted((a, b) => a.second - b.second)) console.log(b);", task: 'What does second 2 look like if only the average is kept?' } },
          { think: { q: 'Why is the place calculated from the time and not simply the next free one?', a: 'So late values find their second. And if nothing comes for a while, a hole stays visible, instead of the chart closing up.' } }
        ]
      },
      {
        title: 'Draw twice a second',
        body: [
          { word: ['Data layer', 'It is an ordinary object outside of React. Receiving only writes into the ring and marks the topic as changed. That is very quick.'] },
          { word: ['Flush', 'Every 500 ms it looks at which topics have changed and wakes exactly their tiles.'] },
          { word: ['Snapshot', 'React is connected with `useSyncExternalStore`. One rule there: between two flushes, always give back the **same object**. Otherwise React thinks that something has changed all the time, and draws endlessly.'] },
          { play: { id: 'flush', title: 'Try it: 1,000 values, few drawings', js: "let drawings = 0;\nconst topics = new Map([['cpu', { last: 0, view: null }], ['orders', { last: 0, view: null }]]), changed = new Set();\nconst receive = (id, v) => { topics.get(id).last = v; changed.add(id); };\nfunction flush() {\n  for (const id of changed) { const t = topics.get(id); t.view = { value: t.last }; drawings++; }\n  changed.clear();\n}\nfor (let ms = 0; ms < 2000; ms += 2) {                  // 2 seconds, 500 values per second\n  receive('cpu', ms);\n  if (ms % 500 === 498) flush();\n}\nconsole.log('values: 1000, drawings:', drawings);\nconsole.log('cpu', topics.get('cpu').view, 'orders', topics.get('orders').view);", task: 'Why was `orders` not drawn at all?' } },
          { demo: 0 },
          { think: { q: 'And if nobody looks at the tab?', a: 'Then draw nothing: ask `document.hidden`. Keep receiving, or disconnect and fetch what is missing on return.' } }
        ]
      },
      {
        title: 'Say when nothing comes',
        body: [
          { word: ['Stale', 'The most dangerous mistake of a dashboard: the line is dead, and the last number still stands there, green. Whoever looks at it believes that all is well.'] },
          'So each tile has a limit: "no news for 5 seconds" means it says so. With a **word** and grey, not only with a colour: "No news since 14:03".',
          'Where is this checked? Not when a message arrives, because none is arriving. Rather with the clock, in the flush.',
          { demo: 1 },
          { think: { q: 'One tile has an error and crashes. What should happen to the other 19?', a: 'Nothing. Each tile gets its own error boundary with "This tile cannot be shown" and a button to try again.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Charts with many points', body: [
        'With SVG, each point is an element. From a few thousand on, use `<canvas>`. And draw at most as many points as there are pixels, with the smallest and largest per column.'
      ] },
      { title: 'A longer period', body: [
        'For 30 days, the server should calculate one bucket per hour. The browser asks for "at most 500 points" and does not have to know how. This is a normal request that can be cached.'
      ] },
      { title: 'A web worker', body: [
        'If taking in and calculating takes more than a few milliseconds per flush, move the data layer into a worker. The interface stays the same, only the snapshots come as messages.'
      ] },
      { title: 'A wall that runs for weeks', body: [
        'Load the page anew once a night, so that a new version arrives and small leaks do no harm. Keep the screen awake with the Wake Lock API.'
      ] }
    ],
    walk: [
      'The data layer. It knows neither React nor the kind of line:',
      { code: { label: 'live-data.js', lang: 'jsx', src: "export function createLiveData({ line, history, seconds = 300, staleAfter = 5000, now = Date.now }) {\n  const topics = new Map(), changed = new Set();\n\n  function put(ring, { time, value }) {                       // time in ms, from the source\n    const second = Math.floor(time / 1000), at = second % seconds, b = ring[at];\n    if (b && b.second > second) return;\n    if (b?.second === second) {\n      b.min = Math.min(b.min, value); b.max = Math.max(b.max, value); b.last = value;\n    } else ring[at] = { second, min: value, max: value, last: value };\n  }\n  function snapshot(t, stale) {\n    const from = Math.floor(now() / 1000) - seconds;\n    const points = t.ring.filter(b => b && b.second > from).map(b => ({ ...b })).sort((a, b) => a.second - b.second);\n    return { points, last: points.at(-1)?.last ?? null, stale, seenAt: t.seenAt };\n  }\n  line.onValue(message => {                                   // 500 times a second: only write\n    const t = topics.get(message.topic);\n    if (!t) return;\n    put(t.ring, message);\n    t.seenAt = now();\n    changed.add(message.topic);\n  });\n\n  return {\n    subscribe(topic, wake) {\n      let t = topics.get(topic);\n      if (!t) {\n        t = { ring: Array(seconds).fill(null), seenAt: null, wakes: new Set(), view: { points: [], last: null, stale: false, seenAt: null } };\n        topics.set(topic, t);\n        line.begin(topic);                                    // listen first ...\n        history(topic).then(list => {                         // ... then the past\n          const fresh = t.ring.filter(Boolean).map(b => b.second);\n          for (const v of list) if (!fresh.includes(Math.floor(v.time / 1000))) put(t.ring, v);\n          changed.add(topic);\n        }).catch(() => {});                                   // no past: live values are still shown\n      }\n      t.wakes.add(wake);\n      return () => {\n        t.wakes.delete(wake);\n        if (t.wakes.size === 0) { topics.delete(topic); line.end(topic); }\n      };\n    },\n    get: topic => topics.get(topic)?.view,                    // the same object until the next flush\n    flush() {                                                 // twice a second\n      for (const [id, t] of topics) {\n        const stale = t.seenAt !== null && now() - t.seenAt > staleAfter;       // ask the clock\n        if (!changed.has(id) && stale === t.view.stale) continue;\n        t.view = snapshot(t, stale);\n        for (const wake of t.wakes) wake();\n      }\n      changed.clear();\n    },\n  };\n}" } },
      'And a tile:',
      { code: { label: 'Tile.jsx', lang: 'jsx', src: "import { useCallback, useSyncExternalStore } from 'react';\n\nconst nothing = { points: [], last: null, stale: false };\n\nexport function Tile({ live, topic, name, unit }) {\n  const subscribe = useCallback(wake => live.subscribe(topic, wake), [live, topic]);\n  const view = useSyncExternalStore(subscribe, () => live.get(topic) ?? nothing);\n  const highest = view.points.length ? Math.max(...view.points.map(p => p.max)) : null;\n  return (\n    <section aria-label={name} className={view.stale ? 'tile stale' : 'tile'}>\n      <h2>{name}</h2>\n      <p>{view.last === null ? 'Waiting for values …' : `${view.last} ${unit}`}</p>\n      {highest !== null && <p>Highest: {highest} {unit}</p>}\n      {view.stale && <p role=\"status\">No news since {new Date(view.seenAt).toLocaleTimeString('en-IN')}</p>}\n    </section>\n  );\n}\n// once, at the start: setInterval(() => { if (!document.hidden) live.flush(); }, 500);" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['line.begin(topic); history(topic)', 'First listen, then fetch.'],
        ['now() - t.seenAt > staleAfter', 'Is asked in the flush, so also if nothing arrives.'],
        ['t.view = snapshot(…)', 'A new object only here.']
      ] } }
    ],
    mistakes: [
      { wrong: '`setState` for each message.', right: 'Write into the data layer, draw twice a second.' },
      { wrong: 'A connection per tile.', right: 'One line, many topics.' },
      { wrong: 'A list that only grows.', right: 'A ring with a fixed number of seconds.' },
      { wrong: 'First the past, then listening.', right: 'The other way round. Otherwise there is a hole.' },
      { wrong: 'The last number stays although nothing comes any more.', right: '"No news since …", checked by the clock.' }
    ],
    say: [
      'There are two speeds: 500 values per second come in, and a person takes in two changes per second. So I decouple receiving from rendering, and batch the updates.',
      'All tiles share one line. A data layer in plain JavaScript counts who wants which topic, writes into a ring of fixed size per topic, and wakes only the changed tiles twice a second.',
      'Each second keeps smallest, largest and last value. So short peaks stay visible, and the memory is the same after a month.',
      'A new tile first listens and then fetches the past. If nothing has come for five seconds, it says so in words. Alarms belong on the server.'
    ],
    follow: [
      ['Would you use TanStack Query for this?', 'For the past and for long periods, yes. For the stream of values no, since each change there would draw at once, and it has no ring.'],
      ['How do you test it?', 'The data layer with an invented clock and an invented line: peaks, late values, a hole, going stale. For the page, a run of an hour with ten times the load, while watching the memory.'],
      ['What if the server sends faster than you can take in?', 'It should thin out already: at most ten values per second and topic, with smallest and largest. The browser does not need more for a chart.'],
      ['How do you make it accessible?', 'A number and a sentence for each chart, a table on request, and no live region that reads out something twice a second. Only going stale and crossing a limit are announced.'],
      ['Polling, SSE or WebSocket for a dashboard?', 'SSE. Data only flows to the page, it runs over normal HTTP and connects again by itself. With changes every 30 seconds or rarer, asking is simpler.']
    ],
    quiz: [
      ['Which two speeds are there?', 'Receiving, hundreds per second, and drawing, about two per second.'],
      ['Why does the memory not grow?', 'A ring with fixed places overwrites the oldest second.'],
      ['Why keep smallest and largest?', 'So that short peaks do not disappear.'],
      ['What comes first with a new tile?', 'Listening, then fetching the past.'],
      ['Where is "stale" checked?', 'In the flush, by the clock.'],
      ['What does `useSyncExternalStore` demand of the snapshot?', 'The same object as long as nothing has changed.'],
      ['Which of the three connects again by itself?', 'SSE. The browser does it. With a WebSocket you build it yourself.']
    ],
    takeaways: [
      'Receive much, draw little.',
      'One line, many topics.',
      'A ring forgets by itself.',
      'Listen first, then ask.',
      'Be honest when nothing comes.'
    ],
    figures: [
      {
        id: 'speeds', viewBox: '0 0 360 170', title: 'Two speeds',
        desc: 'Line 500/s to data layer with rings, flush 2/s to tiles.',
        caption: 'On the left everything arrives. On the right only what has changed, twice a second.',
        svg: `${B(4, 56, 76, 58, 'f-grey', 'line')}${A('M82 85 H124')}${T(103, 74, '500/s', 'd-dim d-small d-mid')}<rect class="f-blue" x="128" y="14" width="112" height="142" rx="8"/>${T(184, 36, 'data layer', 'd-bold d-mid')}${[0, 1, 2].map(i => B(140, 48 + i * 34, 88, 28, 'f-grey', 'ring')).join('')}${A('M242 85 H280')}${T(261, 74, '2/s', 'd-dim d-small d-mid')}${[0, 1, 2].map(i => B(284, 14 + i * 50, 72, 42, i === 1 ? 'f-green' : 'f-grey', 'tile')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'order', viewBox: '0 0 360 130', title: 'Past and present',
        desc: 'Fetch then listen leaves hole; listen then fetch overlaps.',
        svg: frames([['f-blue', 6, 140, 'past', 206, 148, 'live', 'missing', 'First fetch, then listen: between the two something is missing, and nobody notices.'], ['f-blue', 6, 220, 'past', 146, 208, 'live', '', 'First listen, then fetch: both overlap. What is there twice has the same time.']].map(([c, x, w, a, x2, w2, b, m, t]) => [t, `${B(x, 14, w, 40, c, a)}${B(x2, 66, w2, 40, 'f-green', b)}${m ? T(176, 127, m, 'd-bold d-mid') + L('M148 14 V110') + L('M204 14 V110') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Draw with each value, or not?',
        intro: 'Values arrive. See how often each side draws.',
        markup: `<div class="demo-controls"><label>Values per second <input type="range" class="dw-n" min="10" max="500" step="10" value="200"></label><button type="button" class="dw-g" aria-pressed="false">Start</button></div><div class="demo-stage"><p>With each value: <b class="dw-a">0</b> drawings</p><p>Twice a second: <b class="dw-b">0</b> drawings</p><p>Last value: <b class="dw-v">–</b></p></div><p class="demo-readout dw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let iv = null, a = 0, b = 0;
          function stop() { clearInterval(iv); iv = null; $('.dw-g').textContent = 'Start'; $('.dw-g').setAttribute('aria-pressed', 'false'); }
          $('.dw-g').addEventListener('click', () => { if (iv) { stop(); G.put($('.dw-r'), 'Stopped. ' + a + ' against ' + b + ' drawings, and one sees the same.'); return; } a = b = 0; $('.dw-g').textContent = 'Stop'; $('.dw-g').setAttribute('aria-pressed', 'true'); G.put($('.dw-r'), 'Values are arriving.'); iv = setInterval(() => { if (!root.isConnected) return stop(); a += Math.round(+$('.dw-n').value / 2); b++; $('.dw-a').textContent = a; $('.dw-b').textContent = b; $('.dw-v').textContent = Math.round(40 + Math.random() * 20); }, 500); }); G.put($('.dw-r'), 'Press Start.');
        },
        read: 'The number can be read equally well in both cases. Only the work is different.'
      },
      {
        title: 'The line breaks',
        intro: 'Interrupt the line and watch both tiles.',
        markup: `<div class="demo-stage" style="display:flex;gap:12px;flex-wrap:wrap"><div class="lb-t"><b>Simple tile</b><p class="lb-a"></p></div><div class="lb-t"><b>Honest tile</b><p class="lb-b"></p></div></div><div class="demo-controls"><label><input type="checkbox" class="lb-c"> line interrupted</label></div><p class="demo-readout lb-r" aria-live="polite"></p>`,
        css: `.lb-t{border:1px solid var(--line);border-radius:8px;padding:10px;flex:1 1 140px}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let v = 42, quiet = 0, said = '';
          function draw() { $('.lb-a').textContent = v + ' °C'; $('.lb-b').textContent = quiet >= 5 ? 'No news for ' + quiet + ' s (last: ' + v + ' °C)' : v + ' °C'; const t = quiet >= 5 ? 'The simple tile looks as if all were well.' : quiet ? 'Nothing arrives. Nobody can see it yet.' : 'Both are the same.'; if (t !== said) { said = t; G.put($('.lb-r'), t); } }
          const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); if ($('.lb-c').checked) quiet++; else { quiet = 0; v = 40 + Math.round(Math.random() * 6); } draw(); }, 1000); draw();
        },
        read: 'After five seconds one of them tells the truth. Which one would you like to have on the wall?'
      }
    ],
    prereqs: [['realtime-polling-sse-ws', 'which kind of connection for what'], ['react-context-rerenders', 'why everything is drawn'], ['zustand-rerender-storm', 'a store beside React']],
    related: ['realtime-polling-sse-ws', 'zustand-rerender-storm', 'web-workers-offscreencanvas', 'design-chat-app', 'real-user-monitoring'],
    staff: [
      'Many viewers: build the buckets on the server.',
      'p95 values cannot be averaged.',
      'The wall reports its own state once per minute.',
      'Reload at night when a new version is there.'
    ],
    sources: [
      ['MDN: EventSource, with the limit of connections', 'https://developer.mozilla.org/en-US/docs/Web/API/EventSource'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['MDN: Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API'],
      ['MDN: Float64Array', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float64Array'],
      ['MDN: canvas element, accessibility', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas'],
      ['Prometheus: Histograms and summaries', 'https://prometheus.io/docs/practices/histograms/'],
      ['W3C: Understanding 1.4.1, colour is not enough', 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html']
    ],
    portal: {
      good: ['Two speeds: a data layer in plain JavaScript receives 500 values a second over one line with counted topics, and wakes only the changed tiles twice a second through `useSyncExternalStore`. The snapshot stays the same object between two flushes.', 'One ring of fixed size per topic, one bucket per second with smallest, largest and last value: constant memory, late values fit, short peaks stay visible. Listen first, then fetch the past. "Stale" is checked by the clock in the flush, not when something arrives.'],
      code: { lang: 'js', tags: ['dashboard', 'realtime', 'ring buffer', 'react'], src: "line.onValue(({ topic, time, value }) => {     // 500 times a second, no React\n  const t = topics.get(topic);\n  put(t.ring, time, value);                    // min, max, last of this second\n  t.seenAt = now();\n  changed.add(topic);\n});\nfunction flush() {                             // twice a second\n  for (const [id, t] of topics) {\n    const stale = now() - t.seenAt > 5000;     // also if nothing arrives\n    if (!changed.has(id) && t.view.stale === stale) continue;\n    t.view = snapshot(t, stale);               // the same object until the next flush\n    t.wakes.forEach(wake => wake());\n  }\n  changed.clear();\n}" }
    }
  });
})();
