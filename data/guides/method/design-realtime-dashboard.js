(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: messages coming in, five seconds of memory, and what the widget shows.
  const fr = (inn, sec, shows, note, k = 'd-dim', kind = 'f-green') => `${B(14, 32, 150, 44, inn ? 'f-blue' : 'f-none', [inn || 'silence', inn ? M : S])}${T(89, 22, 'the line', S + ' d-mid')}${A('M164 54 H206')}${T(340, 22, 'memory, one box per second', S + ' d-mid')}${sec.map((v, i) => B(210 + i * 54, 32, 48, 44, v ? 'f-yellow' : 'f-none', [v || '-', v ? M : S])).join('')}${A('M480 54 H526')}${T(618, 22, 'the widget', S + ' d-mid')}${B(530, 32, 176, 44, kind, [shows, 'd-bold d-small'])}${T(360, 112, note, k + ' d-small d-mid')}`;

  registerGuide('design-realtime-dashboard', {
    schema: 2,
    id: 'design-realtime-dashboard', track: 'method', order: 4, level: 'Hard',
    title: 'Design a real-time dashboard with many live widgets',
    concepts: ['system-design', 'realtime', 'performance', 'architecture'],
    verified: '2026-12-25',
    goal: 'At the Sandrock tidal barrier, eight steel gates keep the sea out of the town. In the control room hangs a wall with 30 live tiles: water levels, pumps, wind. 500 values arrive per second. The first version needed 4.4 seconds of calculation for 2 seconds of values, and one evening it showed a calm green line for six minutes, because the connection was dead. By the end of this guide you will be able to design a wall like this: quick, with constant memory, and honest when it knows nothing.',
    question: ['Design a live dashboard: 30 tiles with charts, about 500 values per second altogether. It runs day and night on a screen on the wall, and people also open it on their laptops.'],
    ask: [
      '500 values per second arrive. How often should React **render**?',
      'The wall runs for a month without a reload. What keeps the **memory** constant?',
      'A pressure jumps up for 50 ms. How do you make sure that the chart **shows** it?',
      'Nothing has changed for a minute. Is everything calm, or is the **line dead**?'
    ],
    plain: 'Many small charts have to move all the time, on a page that is never reloaded. How do you keep it quick, and how does a person see at once whether the numbers are still true?',
    expects: [
      'That you separate **receiving** from **drawing**.',
      'That there is **one** connection for all tiles, and not thirty.',
      'That the memory has a **fixed size**.',
      'That combining values does not swallow the **peaks**.',
      'That silence is **shown**, instead of the last number just standing there.'
    ],
    words: [
      ['Tile, widget', 'One box on the wall, with a number and a small chart.'],
      ['Topic', 'The name of a stream of values, such as "level at gate 3".'],
      ['Data layer', 'Plain JavaScript beside React. It receives, keeps and sorts.'],
      ['Flush', 'Telling the tiles twice per second: something new is there.'],
      ['Ring', 'Memory with a fixed number of places. The newest one overwrites the oldest one.'],
      ['Bucket', 'All values of one second together: the least, the greatest, the last.'],
      ['Peak', 'A value that jumps up for a short time.'],
      ['Stale', 'Out of date. Nothing has been heard for too long.'],
      ['Server-sent events', 'An open connection on which only the server speaks. `EventSource` in the browser.'],
      ['WebSocket', 'An open connection on which both speak.'],
      ['`useSyncExternalStore`', 'The React hook with which a component listens to something outside React.'],
      ['Snapshot', 'What the data layer gives a tile. The same object, until something changes.'],
      ['Canvas', 'An area of pixels on which one draws oneself. One element, however many points.'],
      ['Error boundary', 'A component that catches a crash below it.']
    ],
    prereqs: [['realtime-polling-sse-ws', 'which kind of connection for what'], ['react-context-rerenders', 'why everything renders'], ['zustand-rerender-storm', 'a store beside React']],
    analogy: {
      title: 'the logbook in the control room',
      paras: [
        'Earlier, a messenger ran to Ambrose with each single reading and called it out. He got no work done, because he kept looking up. Imke then hired a clerk. The messengers now only talk to her. She has a sheet with 300 lines, one for each second, and writes three things on each: the lowest, the highest and the last value. When the sheet is full, she rubs out the top line.',
        'Twice per second she holds up the sheets that have changed. Ambrose looks up only for those he is in charge of. And if a messenger has not come for five seconds, she writes across the sheet in red: "No news since 14:02". This last thing is the most important one. An old number without a remark looks just like a new one.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 226', title: 'Receiving and drawing are two different things',
        desc: 'Sensors send 500 values per second to the server. One line goes to the browser. There the data layer writes into rings, without React. Twice per second it wakes the tiles whose topic has changed. At most 60 renderings per second arise from this, however many values come.',
        caption: 'On the left counts how much **comes in**. On the right counts how much a person can **see**. The data layer is the step in between.',
        svg: `${B(14, 60, 110, 90, 'f-grey', ['sensors', R], ['500 per second', S])}${A('M124 105 H158')}${B(162, 60, 100, 90, 'f-grey', ['server', R])}${A('M262 105 H316')}${T(289, 92, 'one line', S + ' d-mid')}${B(320, 30, 170, 150, 'f-yellow', ['data layer', 'd-bold d-small'], ['no React', S], ['30 rings,', S], ['300 seconds each', S])}${A('M490 105 H556', '-good')}${T(523, 92, '2 x per s', S + ' d-mid')}${[0, 1, 2].map(i => B(560, 30 + i * 54, 146, 42, i === 1 ? 'f-none' : 'f-green', [['level, gate 3', 'pump 2: no change', 'wind'][i], i === 1 ? S : R])).join('')}${T(360, 212, 'at most 30 tiles x 2 = 60 renderings per second', S + ' d-mid')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 206', title: 'Two seconds of values: three ways of building it',
        desc: 'Everything in the state of the root, set with each message: 30,000 renderings, 4,372 milliseconds. The same with memo: 1,000 renderings, 1,024 milliseconds. Data layer and flush twice per second: 120 renderings, 206 milliseconds.',
        caption: '1,000 messages, 30 tiles with 300 seconds each. Measured in Node with jsdom, so without painting. The **first** way needs more than twice as long as there is time.',
        svg: `${[['state in the root', '30,000 renderings', 4372, 'f-red'], ['... with memo', '1,000 renderings', 1024, 'f-orange'], ['data layer', '120 renderings', 206, 'f-green']].map(([n, r, v, k], i) => `${T(14, 38 + i * 56, n, 'd-bold d-small')}${T(14, 56 + i * 56, r, S)}<rect class="${k}" x="190" y="${24 + i * 56}" width="${v / 4372 * 420}" height="38" rx="6"/>${T(200 + v / 4372 * 420, 48 + i * 56, v.toLocaleString('en-GB') + ' ms', 'd-bold d-small')}`).join('')}${L('M382 14 V186', 'd-line d-dash')}${T(382, 200, '2,000 ms: this much time there is', S + ' d-mid')}`
      },
      {
        id: 'peak', viewBox: '0 0 720 210', title: 'A jump of 50 ms, and what is left of it',
        desc: 'On the left, one value per second is kept, the last. The jump in the middle of the second is not there. On the right, least and greatest are kept. A tall stroke shows that there was a jump.',
        caption: 'If only the last value of each second is kept, 95 of 100 such jumps are never seen. An average only makes them **small**.',
        svg: `${T(170, 24, 'the last value of each second', 'd-bold d-small d-mid')}${L('M20 150 H330')}${L(Array.from({ length: 10 }, (_, i) => `${i ? 'L' : 'M'}${36 + i * 30} ${128 - (i % 3) * 4}`).join(''))}${T(170, 180, 'all calm?', 'd-bad d-small d-mid')}${T(546, 24, 'least and greatest', 'd-bold d-small d-mid')}${L('M396 150 H706')}${Array.from({ length: 10 }, (_, i) => `<rect class="${i === 5 ? 'f-red' : 'f-green'}" x="${408 + i * 30}" y="${i === 5 ? 44 : 118 - (i % 3) * 4}" width="10" height="${i === 5 ? 88 : 14}" rx="3"/>`).join('')}${T(546, 180, 'there was something', 'd-good d-small d-mid')}`
      },
      {
        id: 'first', viewBox: '0 0 720 200', title: 'First listen, then fetch the past',
        desc: 'Above: first the history is fetched, then one listens. What happens in between is missing, a hole. Below: first one listens, then the history is fetched. The two overlap, and what is there twice does no harm.',
        caption: 'The hole above is small and arises each time the page is loaded. It is seldom noticed, because nobody expects it.',
        svg: `${T(14, 30, 'first the past', 'd-bold d-small')}${B(150, 14, 220, 40, 'f-blue', ['history', R])}${B(372, 14, 74, 40, 'f-red', ['missing', R])}${B(448, 14, 258, 40, 'f-green', ['live', R])}${T(14, 118, 'first listen', 'd-bold d-small')}${B(150, 82, 296, 40, 'f-blue', ['history', R])}${B(372, 126, 334, 40, 'f-green', ['live', R])}${L('M372 82 V166', 'd-line d-dash')}${L('M446 82 V166', 'd-line d-dash')}${T(409, 188, 'twice: no harm', 'd-good d-small d-mid')}`
      },
      {
        id: 'memory', viewBox: '0 0 720 176', title: 'The wall runs day and night',
        desc: 'Lists that only grow: 91 megabytes after one hour, over 2 gigabytes after a day. Rings with 300 places: 0.44 megabytes, after one hour as after a month.',
        caption: 'Measured for one hour and six hours of values. The day is calculated from it.',
        svg: `${[['lists, after 1 hour', 91, '91 MB', 'f-orange'], ['lists, after 1 day', 2173, 'over 2 GB', 'f-red'], ['rings, always', 1, '0.44 MB', 'f-green']].map(([n, v, t, k], i) => `${T(14, 40 + i * 50, n, R)}<rect class="${k}" x="190" y="${18 + i * 50}" width="${Math.max(5, v / 2173 * 420)}" height="34" rx="6"/>${T(202 + Math.max(5, v / 2173 * 420), 40 + i * 50, t, 'd-bold d-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'tile', viewBox: '0 0 720 132', title: 'One tile, seven moments',
      desc: 'Seven frames with the line, five boxes of memory and the tile. 1: loading, listening. 2: the first live value arrives before the history. 3: the history fills the boxes. 4: a jump to 6.8 is kept as the greatest value. 5: the flush shows 3.2. 6: silence, the tile says no news. 7: the line is back, the hole is filled from the history.',
      svg: `<g class="step-frame" data-caption="Step 1: the tile for gate 3 appears. It tells the data layer: level-3. That one says to the server: from now on, please. Then it asks for the last five seconds.">${fr('watch level-3', ['', '', '', '', ''], 'Loading ...', 'first listen, then fetch', 'd-dim', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: a live value is quicker than the history. No problem, it is put into its second.">${fr('3.1', ['', '', '', '', '3.1'], 'Loading ...', 'the past is still on its way', 'd-dim', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: the history arrives. Each value belongs into the box of its second, so the order in which they come does not matter.">${fr('history', ['2.9', '3.0', '3.0', '3.1', '3.1'], '3.1 m', 'complete', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: a wave hits the gate. For 50 ms, the level is 6.8, then 3.2 again. The box keeps both: greatest 6.8, last 3.2. React has not heard of it yet.">${fr('6.8, 3.2', ['3.0', '3.0', '3.1', '3.1', '6.8!'], '3.1 m', 'kept, not yet drawn')}</g>
        <g class="step-frame" data-caption="Step 5: half a second is over. The data layer wakes the tile. It shows 3.2 as a number, and in the chart a tall stroke up to 6.8.">${fr('3.2', ['3.0', '3.0', '3.1', '3.1', '6.8!'], '3.2 m, with a peak', 'one rendering for 8 messages', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: nothing arrives any more. After five seconds, the tile says so by itself. The number stays, but grey, and beside it stands since when.">${fr('', ['3.0', '3.0', '3.1', '3.1', '6.8!'], 'No news since 14:02:11', 'silence is a message as well', 'd-warn', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: the line is back. The same two steps again: listen, then fetch the past. The hole fills up, and the red remark disappears.">${fr('3.0', ['3.2', '3.1', '3.1', '3.0', '3.0'], '3.0 m', 'the hole is filled', 'd-good')}</g>`
    }],
    bigPicture: [
      'There are two speeds here. The values come 500 times per second. A person can take in perhaps two changes per second on a number. Whoever connects the two directly lets React work 500 times, for a picture that nobody can see. So a layer stands in between that takes everything in, and hands on only what is worth seeing.',
      { figure: 'layers' },
      'This is the whole idea, and it has a second advantage. The data layer is plain JavaScript. One can test it without a browser, with an invented clock, and ask it unpleasant questions: what if a value comes too late? Twice? Not at all?'
    ],
    stepsIntro: ['Imke builds the wall, Ambrose sits in front of it at night. The data layer has eight tests. Ten parts of it were broken on purpose, and each time at least one test noticed. The tiles have four more tests. All times come from Node 24 with jsdom: they show calculation, not painting.'],
    steps: [
      {
        title: 'ask what is to be decided with it',
        body: [
          'How many tiles are visible at once? 30. How many values per second? 500 altogether, so about 17 per tile. How old may a number be? One second is enough, since nobody closes a gate by looking at a chart. Does somebody press something as well, or do they only look? And: does it run on a wall for weeks?',
          'The most important question comes last: what does somebody do when a tile turns red? If nobody has an answer, the tile does not belong on the wall. Thirty tiles that nobody needs hide the three that count.'
        ]
      },
      {
        title: 'one line for all tiles',
        body: [
          'Thirty tiles with one `EventSource` each do not even open. Over HTTP/1.1, a browser allows six such connections per address, and that is for **all tabs together**. Over HTTP/2 it is usually a hundred, but each one still costs memory on the server.',
          'So the tiles ask the data layer, and that one has one line. If three tiles want the same topic, the server hears of it once. Only when the last one is gone, the topic is cancelled.',
          'Only looking? Then server-sent events are enough. They reconnect by themselves and go through each proxy. One catch: the browser cannot say anything on this line. Topics are changed with a normal `POST`, or by opening it again with a new address. If people also control pumps with it, that goes over normal requests with a confirmation, never over the stream of values.'
        ]
      },
      {
        title: 'first listen, then the past',
        body: [
          'A tile without a past is empty for five minutes. So one also fetches the last 300 seconds, for all visible tiles in one request.',
          { figure: 'first' },
          'The order is easy to get wrong. Listen first. Then values may be there twice, but that does no harm here: the same value twice changes neither the least nor the greatest nor the last one. This would be different with a **sum** or a counter. Then each value needs a number, so that one recognises it.'
        ]
      },
      {
        title: 'a memory with a fixed size',
        body: [
          { figure: 'memory' },
          'Each topic has a ring with 300 places, one per second. The place follows from the time: second modulo 300. So nothing has to be moved, and values that come late find their second. If a second has no value, there is a hole in the line. Never connect the dots across it, for that would be an invented value.',
          { figure: 'peak' },
          'And each second keeps three numbers instead of one. The last one is for the large number on the tile. The least and the greatest are for the chart. That is why the wave against gate 3 stays visible, although it lasted only 50 ms.'
        ]
      },
      {
        title: 'wake twice per second',
        body: [
          { figure: 'cost' },
          'React hears of nothing while values arrive. Twice per second the data layer goes through the topics that have changed, makes a new snapshot for each, and wakes its tiles. The tile is connected with `useSyncExternalStore`. For this it is important that the snapshot is the **same object** until the next flush. If one makes a new one with each call, React renders without end.',
          'Watch out with `memo`. It helps against the other 29 tiles, but the state in the root is still copied with each message, and React has to compare 30 tiles. That is why it was five times as slow as the data layer.',
          { stepper: 'tile' }
        ]
      },
      {
        title: 'say when you know nothing',
        body: [
          'The flush also looks at the clock. If nothing has been heard on a topic for five seconds, the tile gets a red remark: "No news since 14:02:11". This has to work **without** a message arriving, because that is exactly the case. A check in the function that receives would never run.',
          'Use your own clock for this: when did something arrive here last? If you compare with the time of the sensor, a wrong clock on a pump makes the whole tile stale, or, worse, fresh for ever.',
          { callout: { kind: 'warn', paras: ['Colour alone is not enough. Some people cannot tell red from green, and on a wall six metres away nobody can read a pale grey. A word, a sign and the colour.'] } }
        ]
      },
      {
        title: 'hidden tabs, charts, crashes',
        body: [
          'If the tab is not visible, the data layer goes on writing, but wakes nobody. On return there is one flush with everything in it, not a film of what was missed. After a few minutes in the background, close the line as well, and begin again on return as after a break.',
          'SVG or Canvas? In this design each tile draws **one** `path` with 300 strokes. That is one element, and SVG is fine. It becomes tight if each point is an element of its own, with thousands of them, or if long lines are drawn anew many times per second. Then take Canvas. The price: a canvas is empty for a screen reader, so the most important numbers have to stand beside it as text.',
          'Put an error boundary around each tile. If the server sends nonsense for pump 2, pump 2 is broken, and not the wall.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, draw the two speeds first: 500 per second on the left, 2 per second on the right, and a box in between. Nearly every question that follows ("what about memory?", "what about hidden tabs?", "what if the line breaks?") is then answered inside this box. Whoever begins with React components has to put the box in later, and then the drawing no longer fits.',
      'And for the wall itself: a page that runs for weeks gets a new version some day. Let it reload itself at a quiet hour, for instance at four in the morning, when a new version is there. This also helps against small leaks that nobody has found. But say it as what it is: a safety net, not the solution.'
    ],
    staffIntro: 'A staff-level answer adds four points: less work on the server, numbers that must not be combined, alarms, and who watches the wall itself.',
    staffPoints: [
      { title: 'Let the server combine', body: [
        'If 2,000 people have the wall open, the server sends 500 values per second to each of them. That is a million per second, for pictures that change twice per second.',
        { callout: { kind: 'staff', paras: ['The buckets can be built on the server just as well: least, greatest and last per topic, twice per second. Then 60 small messages per person are sent instead of 500, and all get the same ones. The data layer in the browser stays as it is, since it can put buckets together just like values. Begin with it if there are more than a handful of viewers.'] } }
      ] },
      { title: 'What may not be combined', body: [
        'Least, greatest, sum and number can be put together from parts. An average cannot, unless one knows of how many values it consists. And a p95 cannot at all: the average of sixty p95 values is not the p95 of the minute. If the wall shows p95, the server has to calculate it for the period shown, for instance from histograms. This mistake is on many walls, and the number always looks plausible.'
      ] },
      { title: 'A wall is not an alarm', body: [
        'At three in the morning, nobody looks. If something has to happen when the level rises above 5 metres, the server must notice it and call somebody. The browser may show the alarm, but it must not be the place where it arises. Tabs are closed, computers go to sleep, and a hidden page wakes up its timers rarely.'
      ] },
      { title: 'Who watches the wall?', body: [
        'Send three values about the wall itself, once per minute: how old is the oldest tile, how long does a flush take, and how much memory is in use. With these, somebody sees that the screen in the entrance hall has been standing still since Tuesday. Nobody who walks past it would say so.'
      ] }
    ],
    walks: [
      { label: 'series.js: the ring with one box per second', lang: 'js',
        code: `// The last \`size\` seconds, always the same amount of memory. Each second keeps
// its least, its greatest and its last value, so a short spike does not vanish.
export function createSeries({ size = 300, width = 1000 } = {}) {
  const [slot, min, max, last, lastAt] = Array.from({ length: 5 }, () => new Float64Array(size).fill(-1));
  let newest = -1;
  return {
    add(time, value) {
      const n = Math.floor(time / width), i = n % size;
      if (n <= newest - size) return;                      // too old, no longer visible
      newest = Math.max(newest, n);
      if (slot[i] !== n) {
        slot[i] = n; min[i] = max[i] = last[i] = value; lastAt[i] = time;
        return;
      }
      min[i] = Math.min(min[i], value);
      max[i] = Math.max(max[i], value);
      if (time >= lastAt[i]) { last[i] = value; lastAt[i] = time; }
    },
    // From old to new. A second with no value is null: a hole in the line, not a guess.
    points(until = newest) {
      return Array.from({ length: size }, (_, k) => {
        const n = until - size + 1 + k, i = ((n % size) + size) % size;
        return n >= 0 && slot[i] === n ? { min: min[i], max: max[i], last: last[i], at: lastAt[i] } : null;
      });
    },
    get newest() { return newest; },
  };
}`,
        notes: [
          'The place follows from the time, `n % size`. So late values find their second, and nothing is moved.',
          '`slot` remembers to which second a box belongs. Without it, values from five minutes ago would appear in a gap. A test looks for exactly this.',
          'Five fields with 300 numbers for each topic: 12 KB. For 30 topics, 360 KB.'
        ] },
      { label: 'plane.js: one line, many tiles', lang: 'js',
        code: `import { createSeries } from './series.js';

export function createPlane({ send, history, now = Date.now, staleMs = 5000, size, width }) {
  const topics = new Map(), dirty = new Set();

  function drawn(t) {
    const points = t.series.points();
    return { last: points.at(-1)?.last, points, seenAt: t.seenAt, stale: now() - t.seenAt > staleMs };
  }

  async function load(id, t) {
    send({ watch: id });                                   // first listen,
    for (const m of await history(id)) t.series.add(m.time, m.value);   // then the past
    dirty.add(id);
  }

  const plane = {
    // Thirty widgets, one line. The server hears of a topic only once.
    watch(id, wake) {
      let t = topics.get(id);
      if (!t) {
        topics.set(id, t = { series: createSeries({ size, width }), watchers: new Set(), seenAt: now(), view: null });
        t.view = drawn(t);
        load(id, t);
      }
      t.watchers.add(wake);
      return () => {
        t.watchers.delete(wake);
        if (t.watchers.size) return;
        topics.delete(id);
        send({ leave: id });
      };
    },
    // Called 500 times per second. React hears nothing of it.
    receive({ id, time, value }) {
      const t = topics.get(id);
      if (!t) return;
      t.series.add(time, value);
      t.seenAt = now();                                    // our clock, not that of the sensor
      dirty.add(id);
    },
    // Called twice per second, and only while somebody is looking.
    flush() {
      for (const [id, t] of topics) {
        if (!dirty.has(id) && t.view.stale === now() - t.seenAt > staleMs) continue;
        t.view = drawn(t);
        for (const wake of t.watchers) wake();
      }
      dirty.clear();
    },
    // After a broken line: listen again, and fill the hole from the history.
    reconnected() { for (const [id, t] of topics) load(id, t); },
    view: id => topics.get(id)?.view,
  };
  return plane;
}`,
        notes: [
          '`receive` does the least that is possible. For 1,000 messages it needed 1 ms altogether.',
          '`view` always gives the same object until the next flush. `useSyncExternalStore` insists on it.',
          'The condition in `flush` has two halves: something new has come, or the state "stale" has changed. The second half is the one that is forgotten.'
        ] },
      { label: 'Dashboard.jsx: the tiles', lang: 'jsx',
        code: `import { useCallback, useSyncExternalStore, useEffect, memo } from 'react';

export function useTopic(plane, id) {
  const watch = useCallback(wake => plane.watch(id, wake), [plane, id]);
  return useSyncExternalStore(watch, () => plane.view(id));
}

export function useFlush(plane, every = 500) {
  useEffect(() => {
    let timer;
    const start = () => {
      clearInterval(timer);
      if (document.hidden) return;                       // nobody is looking: draw nothing
      plane.flush();                                     // once, with everything that came in
      timer = setInterval(plane.flush, every);
    };
    start();
    document.addEventListener('visibilitychange', start);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', start); };
  }, [plane, every]);
}

export const Widget = memo(function Widget({ plane, id, title, unit }) {
  const view = useTopic(plane, id);
  if (!view) return <section aria-label={title}>Loading ...</section>;
  return (
    <section aria-label={title} className={view.stale ? 'stale' : undefined}>
      <h2>{title}</h2>
      <p>{view.last === undefined ? 'no value' : \`\${view.last.toFixed(1)} \${unit}\`}</p>
      {view.stale && <p>No news since {new Date(view.seenAt).toLocaleTimeString('en-GB')}</p>}
      <Spark points={view.points} />
    </section>
  );
});

export function Spark({ points }) {
  const y = v => (40 - v * 4).toFixed(1);
  const d = points.map((p, i) => p && \`M\${i} \${y(p.min)}V\${y(p.max)}\`).filter(Boolean).join('');
  return <svg viewBox={\`0 0 \${points.length} 40\`} aria-hidden="true"><path d={d} /></svg>;
}`,
        notes: [
          'A tile knows only its topic. If the wind changes, the tile for the level does not render. This is tested.',
          'When the tab becomes visible again, `start` runs, and with it a single flush. In the test, 50 values that arrived in the meantime led to one rendering.'
        ] },
      { label: 'what was measured', lang: 'text',
        code: `30 tiles, 300 seconds each, 1,000 messages (2 s at 500 per second)
Node 24, jsdom, React in development mode, without painting

  state in the root, set each time     30,000 renderings   4,372 ms
  the same with memo                    1,000 renderings   1,024 ms
  data layer, flush twice a second        120 renderings     206 ms
    of this, receiving                                         1 ms

memory
  lists that only grow     91 MB after 1 h   (about 2.2 GB per day)
  30 rings                 0.44 MB after 6 h

a jump of 50 ms, one value per second kept
  the last one              94.8 % of the jumps are invisible
  least and greatest        0 %`,
        notes: [
          'Development mode is slower than what is delivered, and jsdom is not a browser. The ratio is what counts, not the milliseconds.',
          'By the way: `push` and `shift` on a list with 300 entries are quick, 0.1 µs. The ring is not here for speed, but because late values find their place and the size is fixed.'
        ] }
    ],
    demos: [
      {
        title: 'How often does it render?',
        intro: 'Twelve tiles. Each one lights up when it is rendered. Choose who is woken, and turn up the values.',
        markup: `<div class="demo-controls"><label>Updating <select class="rt-mode"><option value="root">state in the root</option><option value="own">each tile, with each value</option><option value="plane" selected>data layer, twice a second</option></select></label><label>Values per second <input type="range" class="rt-rate" min="5" max="200" step="5" value="40"></label><button type="button" class="rt-go">Stop</button></div>
          <div class="demo-stage"><div class="rt-grid"></div></div><p class="demo-readout rt-read" aria-live="off"></p>`,
        css: '.rt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.rt-grid div{border:1px solid var(--line);border-radius:8px;padding:8px;font-family:ui-monospace,monospace;font-size:14px;transition:background-color .35s}.rt-grid .rt-hot{background:#f59e0b66;transition:none}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = Array.from({ length: 12 }, (_, i) => (i < 8 ? 'gate ' + (i + 1) : 'pump ' + (i - 7))), val = names.map(() => 3), dirty = new Set(), tiles = names.map(n => G.el('div', {}, n)); let on = true, renders = 0, count = 0, owed = 0, t = 0; G.put($('.rt-grid'), tiles);
          const draw = i => { renders++; const e = tiles[i]; e.textContent = `${names[i]} ${val[i].toFixed(1)}`; e.classList.add('rt-hot'); setTimeout(() => e.classList.remove('rt-hot'), 60); };
          const step = () => { if (!root.isConnected) return clearInterval(timer); if (!on) return; const mode = $('.rt-mode').value; owed += +$('.rt-rate').value / 20; for (; owed >= 1; owed--) { const i = Math.floor(Math.random() * 12); val[i] += (Math.random() - .5) * .4; count++; if (mode === 'root') tiles.forEach((_, k) => draw(k)); else if (mode === 'own') draw(i); else dirty.add(i); } if (++t % 10 === 0 && mode === 'plane') { dirty.forEach(draw); dirty.clear(); } if (t % 20 === 0) { G.put($('.rt-read'), `In the last second: ${count} values, ${renders} renderings.`); renders = count = 0; } };
          const timer = setInterval(step, 50); $('.rt-go').addEventListener('click', () => { on = !on; G.put($('.rt-go'), on ? 'Stop' : 'Go on'); }); G.put($('.rt-read'), 'Counting ...');
        },
        read: 'With the data layer, there are never more than 24 per second, even with 200 values. With the state in the root, it is twelve times the number of values.'
      },
      {
        title: 'A wave against gate 3',
        intro: 'One column per second. Send a wave that lasts 50 ms, or cut the line. Compare what is kept.',
        markup: `<div class="demo-controls"><button type="button" class="pk-wave">Wave, 50 ms</button><label><input type="checkbox" class="pk-cut"> cut the line</label><label>Kept per second <select class="pk-keep"><option value="last">the last value</option><option value="avg">the average</option><option value="mm" selected>least and greatest</option></select></label><button type="button" class="pk-sec">One second later</button></div>
          <div class="demo-stage"><svg class="pk-svg" viewBox="0 0 600 150" role="img" aria-labelledby="gate-wave-t gate-wave-d"><title id="gate-wave-t">Water level at gate 3</title><desc id="gate-wave-d">One stroke for each of the last 30 seconds. The text below says what can be seen.</desc><g class="pk-g"></g></svg><p class="pk-tile"></p></div><p class="demo-readout pk-read" aria-live="polite"></p>`,
        css: '.pk-svg{width:100%;height:auto;border-bottom:1px solid var(--line)}.pk-svg rect{fill:#16a34a}.pk-svg .pk-hi{fill:#dc2626}.pk-tile{font-weight:600;margin:8px 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), NS = 'http://www.w3.org/2000/svg', secs = []; let wave = false, silent = 0, now = 0;
          function sec() { now++; if ($('.pk-cut').checked) { silent++; secs.push(null); } else { silent = 0; const v = Array.from({ length: 20 }, (_, i) => 3 + Math.sin((now * 20 + i) / 35) * .3); if (wave) v[8] = 6.8; secs.push({ min: Math.min(...v), max: Math.max(...v), last: v[19], avg: v.reduce((a, b) => a + b) / 20, wave }); wave = false; } if (secs.length > 30) secs.shift(); }
          function paint(note) { const keep = $('.pk-keep').value, g = $('.pk-g'); g.replaceChildren(); let top = 0; secs.forEach((s, i) => { if (!s) return; const [a, b] = keep === 'mm' ? [s.min, s.max] : [s[keep], s[keep]], y = v => 145 - v * 20, r = document.createElementNS(NS, 'rect'); top = Math.max(top, b); for (const [k, v] of Object.entries({ x: i * 20 + 4, y: y(b) - 3, width: 12, height: y(a) - y(b) + 6 })) r.setAttribute(k, v); if (b > 5) r.setAttribute('class', 'pk-hi'); g.append(r); });
            const live = secs.findLast(Boolean), had = secs.some(s => s && s.wave); G.put($('.pk-tile'), silent >= 5 ? `Stale: no news for ${silent} s. Last value ${live ? live.last.toFixed(1) : '-'} m` : `${live.last.toFixed(1)} m`); G.put($('.pk-read'), note || (had ? `There was a wave of 6.8 m. The chart goes up to ${top.toFixed(1)} m.` : `Highest value in the chart: ${top.toFixed(1)} m.`)); }
          $('.pk-wave').addEventListener('click', () => { if ($('.pk-cut').checked) return paint('The line is cut. Nobody hears of the wave.'); wave = true; sec(); paint(); }); $('.pk-sec').addEventListener('click', () => { sec(); paint(); }); $('.pk-keep').addEventListener('change', () => paint()); $('.pk-cut').addEventListener('change', () => paint($('.pk-cut').checked ? 'Cut. Let five seconds pass.' : 'The line is back. The next second is filled again.'));
          for (let i = 0; i < 24; i++) sec(); paint();
        },
        read: 'Send a wave and switch to "the last value": it is gone. Then cut the line and press "One second later" five times.'
      }
    ],
    mistakes: [
      { wrong: 'Setting state in React with each message.', right: 'Write into a data layer, and wake the tiles twice per second.' },
      { wrong: 'One connection per tile.', right: 'Over HTTP/1.1, six are the end, for all tabs together. One line, many topics.' },
      { wrong: 'Lists that only grow.', right: 'After a day, over 2 GB. A ring with a fixed number of seconds.' },
      { wrong: 'Keeping only the last value or the average.', right: 'Short jumps disappear. Keep least and greatest per second.' },
      { wrong: 'Fetching the past first and then listening.', right: 'What happens in between is missing. The other way round.' },
      { wrong: 'Checking for staleness when a message arrives.', right: 'If the line is dead, none arrives. Look at the clock.' },
      { wrong: 'Making a new snapshot with each call.', right: 'React then renders without end. The same object until the next flush.' }
    ],
    say: [
      'There are two speeds. 500 values per second come in, and a person can take in about two changes per second. So I separate receiving from drawing. A data layer in plain JavaScript takes in everything, and twice per second it wakes exactly the tiles whose topic has changed.',
      'All tiles share one connection. Server-sent events are enough if people only look. The layer counts who wants which topic. When a tile appears, I first listen and then fetch the last five minutes, so that there is no hole in between.',
      'Each topic has a ring with 300 boxes, one per second, with least, greatest and last value. So the memory stays the same for months, late values find their place, and short peaks stay visible. React is connected with `useSyncExternalStore`.',
      'And the wall has to be honest. If nothing has been heard for five seconds, the tile says "no news since", with a word and not only with a colour. Hidden tabs draw nothing. After a break, I listen again and fill the hole. Alarms belong on the server, not in a browser tab.'
    ],
    follow: [
      ['When does a web worker pay off?', 'When receiving itself becomes expensive: unpacking large messages, or calculating something for each value. With 500 small messages per second it took 0.5 ms per second here, so there is nothing to gain. With 50,000 it is different. Then connection, rings and calculation move into the worker, and twice per second it sends finished snapshots. With `OffscreenCanvas` it can even draw. The data layer fits in there as it is, since it knows nothing of React.'],
      ['Somebody pulls the period from five minutes to 30 days. What changes?', 'It is a different question to a different place. For 30 days, the server gives finished boxes of an hour or so, about as many as the chart has pixels in width. The live ring stays for the end of the line. I keep both apart, and the chart puts them together. Never load the raw values: 30 days are 43 million for one topic at 17 per second.'],
      ['How do tiles that are not in view behave?', 'They cancel their topic after a few seconds, with an `IntersectionObserver` and a short delay, so that scrolling does not cause a storm of requests. If they come back, they listen and fetch the past again. For 30 tiles on one wall that is not needed. For a page with 200 it is.'],
      ['How do you test something like this?', 'The data layer with an invented clock: values in any order, twice, too late, none at all. Then the tiles with a handful of tests. And a long run: a script plays 24 hours of values in a few minutes in a real browser, and one looks at whether the memory comes back to the same height. A leak of 1 MB per hour is not noticed by any normal test.'],
      ['Would you use a ready-made library for the data?', 'For the charts, yes. For the data layer I would look at what the team already has. A store such as Zustand works well for it, if one writes into rings outside and sets the state only when flushing. The idea counts, not the package. What I would not do: put each value into a cache for server data, since those are made for answers and not for streams.']
    ],
    quiz: [
      ['500 values per second, 30 tiles, flush twice per second. How many renderings at most?', '60 per second.'],
      ['Why does fetching the past first leave a hole?', 'Values that arrive between the answer and the beginning of listening are in neither.'],
      ['Why may the same value be added twice without harm?', 'Least, greatest and last stay the same. With a sum it would be different.'],
      ['How is it that a 50 ms jump stays visible?', 'Each second keeps its greatest value.'],
      ['Where does the check for "stale" belong?', 'In the flush, which runs by the clock. Without messages, `receive` never runs.'],
      ['Why does `memo` alone not help enough?', 'The root still renders with each message and compares 30 tiles.'],
      ['Is the average of sixty p95 values the p95 of the minute?', 'No. It has to be calculated from the values or from histograms.']
    ],
    takeaways: [
      'Receiving and drawing have two speeds.',
      'One line, topics that are counted.',
      'First listen, then fetch the past.',
      'A ring: the same memory for months.',
      'Least and greatest keep the peaks.',
      'The same snapshot until the next flush.',
      'Silence is shown, by the clock.',
      'The wall shows alarms, the server raises them.'
    ],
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
      good: [
        'Two speeds: a plain-JS data layer takes 500 values/s on one connection with counted topics, and wakes only changed tiles twice a second through `useSyncExternalStore` (120 renders instead of 30,000; 206 ms instead of 4.4 s for 2 s of data in jsdom).',
        'Fixed ring per topic, one bucket per second with least, greatest and last, so memory stays flat, late values fit and 50 ms peaks survive. Subscribe before fetching history. Staleness is checked by the local clock in the flush, not on receipt.'
      ],
      code: { lang: 'js', tags: ['dashboard', 'realtime', 'ring buffer', 'React'], src: "receive({ id, time, value }) {              // 500 times per second, no React\n  topics.get(id)?.series.add(time, value);  // min, max, last of that second\n  topics.get(id).seenAt = now();\n  dirty.add(id);\n},\nflush() {                                   // twice per second, while visible\n  for (const [id, t] of topics) {\n    const stale = now() - t.seenAt > 5000;  // must also run without messages\n    if (!dirty.has(id) && t.view.stale === stale) continue;\n    t.view = snapshot(t);                   // same object until the next flush\n    t.watchers.forEach(wake => wake());\n  }\n  dirty.clear();\n}" }
    }
  });
})();
