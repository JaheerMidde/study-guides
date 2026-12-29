(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('memory-leak-8hr-retail-session', {
    schema: 3,
    id: 'memory-leak-8hr-retail-session',
    track: 'react',
    order: 28,
    level: 'Hard',
    title: 'Hunt down a memory leak that crashes an 8-hour retail-store session',
    concepts: ['react', 'memory', 'devtools', 'debugging'],
    verified: '2026-12-29',
    goal: 'After this guide you can find a memory leak with three heap snapshots, name the usual causes in React, and keep an app alive that runs all day.',
    ask: ['Does the crash depend on the **time**, or on the **number** of sales?', 'On which device, and with which browser?', 'Since which version?', 'Is a sale lost when it crashes?'],
    plain: 'An app runs on a tablet at the till, from morning to evening. After about eight hours: "Out of Memory", white screen. In a test of two minutes everything is fine. How do you find a mistake that needs eight hours?',
    start: {
      know: 'You know `useEffect` with its cleaning up, and you have opened the developer tools. An earlier guide showed the usual leaks. New here is the hunt in a large app, with snapshots and retainers.',
      need: 'JavaScript clears its memory by itself, but only what **nobody holds any more**. A leak is something forgotten that still holds on. So the question is never "What is large?" but "**Who** is still holding this?"'
    },
    words: [
      ['Memory leak', 'Memory that is never freed although nobody needs it.'], ['Heap', 'Where all objects of JavaScript lie.'], ['Garbage collection', 'Clearing away what nobody can reach.'], ['Reachable', 'There is still a way to it.'], ['Heap snapshot', 'A photo of the memory.'], ['Shallow size', 'How large the object itself is.'], ['Retained size', 'What would become free if it disappeared.'], ['Retainer', 'Anyone who holds on to it.'], ['Detached element', 'Removed from the page, but still held.'], ['Soak test', 'Repeat the same thing hundreds of times.']
    ],
    big: [
      { figure: 'saw' },
      { ordered: ['Is it a leak at all?', 'Squeeze eight hours into five minutes.', 'Three snapshots.', 'Who is holding on?', 'The usual four in React.', 'Repair, check, protect.'] }
    ],
    lesson: [
      {
        title: 'Is it a leak at all?',
        body: [
          { word: ['Heap', 'All objects lie here. The curve looks like a saw: it rises, then it is cleared up, and it falls.'] },
          { word: ['Garbage collection', 'Now and then the browser stops briefly and clears up.'] },
          { word: ['Reachable', 'What can still be reached from the window, over any way, stays. Everything else is thrown away.'] },
          { word: ['Memory leak', 'High is not bad. What is bad is if the **lowest points** of the saw rise higher and higher.'] },
          'First ask the shop: does it crash after eight hours, or after 300 sales? On a quiet day later? Then it depends on the sales, and you know which action to repeat.',
          { play: { id: 'saw', title: 'Try it: read the lowest points', js: "const healthy = [40, 95, 42, 110, 41, 88, 43];\nconst leaking = [40, 95, 55, 120, 71, 130, 86];\n\nfor (const [name, curve] of Object.entries({ healthy, leaking })) {\n  const lows = curve.filter((_, i) => i % 2 === 0);\n  const perRound = (lows.at(-1) - lows[0]) / (lows.length - 1);\n  console.log(name, 'lows:', lows, '| per round +' + perRound.toFixed(1) + ' MB',\n    perRound > 2 ? '| full after ' + Math.round((1000 - 40) / perRound) + ' rounds' : '');\n}", task: 'Why would it be wrong to compare the highest points?' } },
          { think: { q: 'The shop cannot wait for a week. What do you do today?', a: 'Reload the page by itself between two sales, for example after every 100. That is a bandage and not a repair, but the shop can go on selling.' } }
        ]
      },
      {
        title: 'Three numbers that you can watch from outside',
        body: [
          'Before you open the heap, look at the simple counters. They tell you **which kind** of leak it is. In Chrome: Ctrl + Shift + P, then "Show Performance monitor".',
          { table: { title: 'What rises?', head: ['Number', 'Rises for ever?', 'Then look at'], rows: [
            ['DOM nodes', 'elements are made and never freed', 'detached elements'],
            ['JS event listeners', 'someone attaches without taking off', 'effects without a cleanup'],
            ['JS heap size', 'data', 'stores, caches, lists']
          ] } },
          "You can count the elements in the page yourself with `document.querySelectorAll('*').length`. If this number stays the same but \"DOM nodes\" rises, the elements are no longer in the page, and someone still holds them. So you already know a lot without a single snapshot.",
          'And how do you measure in the **shop**, where nobody has the tools open? There are two functions:',
          { lines: { title: 'Measure in real life', lang: 'js', rows: [
            ['performance.memory?.usedJSHeapSize', 'Only in Chrome, old, and inexact. But it needs nothing.'],
            ['if (crossOriginIsolated && performance.measureUserAgentSpecificMemory) {', 'The newer one. Only on pages that separate themselves with the headers COOP and COEP.'],
            ['  const { bytes, breakdown } = await performance.measureUserAgentSpecificMemory();', 'Waits for a quiet moment and measures **everything**: the page, its frames and workers, also the elements.'],
            ['  report({ mb: Math.round(bytes / 1e6), sales });', 'Together with the number of sales.'],
            ['}', 'The end.']
          ] } },
          'Send the value every ten minutes, together with the number of sales. Then you see over all shops whether it depends on the hours or on the sales.',
          { play: { id: 'slope', title: 'Try it: leak per sale', task: 'Which shop has another problem?', js: "const shops = {\n  Pune:  [[0, 80], [100, 121], [200, 159], [300, 201]],       // [sales, MB]\n  Delhi: [[0, 82], [50, 101], [100, 122], [150, 140]],\n  Goa:   [[0, 81], [5, 140], [10, 205], [15, 262]],\n};\nfor (const [name, points] of Object.entries(shops)) {\n  const [first, last] = [points[0], points.at(-1)];\n  console.log(name.padEnd(6), ((last[1] - first[1]) / (last[0] - first[0])).toFixed(2), 'MB per sale');\n}" } },
          { think: { q: 'The heap is flat, but "DOM nodes" rises by 40 per sale. What are you looking for?', a: 'Something small that holds elements: a list of old references, a closure, or a library whose `destroy()` was not called. In the snapshot filter for "Detached".' } }
        ]
      },
      {
        title: 'Eight hours in five minutes',
        body: [
          'Nobody waits for eight hours. Write a small script that repeats **one** round many times and then returns to the same place:',
          { lines: { title: 'rounds.js (in the console)', lang: 'js', rows: [
            ['const wait = ms => new Promise(done => setTimeout(done, ms));', 'A pause as a promise, so that we can wait with `await`.'],
            ['const press = name => [...document.querySelectorAll(\'button\')].find(b => b.textContent === name).click();', 'Look for the button with this text and click on it. `[...]` turns the result into a real list, because only lists have `find`.'],
            ['async function sales(n) {', 'Plays `n` complete sales.'],
            ['  for (let i = 0; i < n; i++) {', 'Repeat it `n` times.'],
            ['    press(\'New sale\'); await wait(50);', 'Begin a sale and give the page time to draw.'],
            ['    press(\'Pen\');      await wait(50);', 'Add a product.'],
            ['    press(\'Pay\');      await wait(50);', 'Pay.'],
            ['    press(\'Close\');    await wait(50);', 'Close it. Now we are back at the start screen, and the page should be as before.'],
            ['  }', ''],
            ['}', ''],
            ['await sales(20);', 'Twenty rounds.']
          ] } },
          'Take a number that is easy to recognise, such as 20. If later there are exactly 20 or 40 of something, you know: one per round.',
          'Two preparations: use the **finished build** (while developing, React keeps more), and a private window, because extensions also use memory.',
          { think: { q: 'Why must each round end at the start screen?', a: 'Then everything from the sale should be gone. Whatever is still there does not belong there.' } }
        ]
      },
      {
        title: 'Three snapshots',
        body: [
          { word: ['Heap snapshot', 'Developer tools, "Memory". It is a photo of all objects that can still be reached.'] },
          { stepper: 'three' },
          'Why three and not two? In the first round things are loaded that may stay: pictures, stores, code. They would look like a leak. What is still there from round **one** after round **two** is really suspicious.',
          'In the third snapshot choose at the top: "Objects allocated between snapshot 1 and snapshot 2". Then sort by "Retained size".',
          { word: ['Shallow size', 'What the object itself needs. Mostly little.'] },
          { word: ['Retained size', 'What becomes free if it disappears. This is what counts: a tiny function can hold on to a whole page.'] },
          { think: { q: 'In the list there are 20 `Receipt`, 20 `EventListener` and 3 texts. What do you look at?', a: 'At the twenty. Exactly one per round. The three texts have some other reason.' } }
        ]
      },
      {
        title: 'Who is holding on?',
        body: [
          { word: ['Retainer', 'Click on one of the twenty. Below you see the chain: who holds it, who holds that one, up to the root.'] },
          { lines: { title: 'Read from the top to the bottom', lang: 'text', rows: [
            ['Receipt', 'This should have been gone.'],
            ['receipt in system / Context', 'A closure remembers it.'],
            ['context in handleScan()', '**The first name from our own code.** Look here.'],
            ['listener in EventListener', 'It hangs on an event.'],
            ['Window', 'The root. As long as the window lives, everything above it lives.']
          ] } },
          'So: `handleScan` was attached to `window` and never taken off. The repair takes one line.',
          { word: ['Detached element', 'Also search for "Detached" in the filter. These are elements that are no longer on the page but are still held by someone.'] },
          { play: { id: 'reach', title: 'Try it: who is still reachable?', js: "// a small model of the memory: who points to whom\nconst points = {\n  window: ['app', 'handleScan'],\n  app: ['screen'],\n  handleScan: ['receipt'],         // the forgotten listener\n  receipt: ['products', 'picture'],\n  screen: [], products: [], picture: [], oldCart: ['picture'],\n};\n\nfunction reachable(root) {\n  const found = new Set([root]);\n  for (const name of found) for (const next of points[name]) found.add(next);\n  return found;\n}\n\nconst before = reachable('window');\nconsole.log('stays:', [...before]);\npoints.window = ['app'];            // listener removed\nconst after = reachable('window');\nconsole.log('becomes free:', [...before].filter(n => !after.has(n)));", task: '`oldCart` points to `picture`. Why is it still cleared away?' } },
          { think: { q: 'So does it matter to whom something points?', a: 'No, only who points **to it**, and whether this way begins at the root.' } }
        ]
      },
      {
        title: 'Why does a small closure hold so much?',
        body: [
          'The chain often shows `context in handleScan()`. What is this context? Functions that are created in the same component call **share** one memory for their variables.',
          { lines: { title: 'One small function, one large variable', lang: 'js', rows: [
            ['function Receipt({ sale }) {', 'One call of the component.'],
            ['  const photos = loadPhotos(sale);', '30 MB.'],
            ['  const print = () => draw(photos);', 'Uses `photos`. So it goes into the shared memory.'],
            ['  const onScan = code => add(code);', 'Does **not** use `photos`.'],
            ["  window.addEventListener('scan', onScan);", 'But this one is never removed …'],
            ['}', '… and holds the shared memory, with `photos` in it.']
          ] } },
          '`onScan` looks harmless. Nobody would suspect it in a review. But the engine keeps one context for both functions, and as long as one of them lives, everything in it lives.',
          'From this follow two habits. Remove listeners always, also for "small" functions. And do not keep large data in variables of a component but in a place that you can empty: a ref that you set to `null`, or a store with a limit.',
          { think: { q: 'In the snapshot, an `Array` with 30 MB hangs on a function that does not use it. Is the snapshot wrong?', a: 'No. The function shares its context with a sister function that uses the array.' } }
        ]
      },
      {
        title: 'The usual four in React',
        body: [
          'In nearly every React app that runs for a long time, it is one of these:',
          { table: { title: 'Cause and repair', head: ['Cause', 'Repair'], rows: [
            ['listener on `window` in an effect', 'remove it when cleaning up'],
            ['timer or subscription', '`clearInterval`, `unsubscribe`'],
            ['library (chart, map)', 'call its `destroy()`'],
            ['store that only grows', 'set a limit, throw out the oldest']
          ] } },
          { demo: 0 },
          'The most elegant way for listeners is a signal. One line clears up everything:',
          { code: { label: 'effect', lang: 'jsx', src: "useEffect(() => {\n  const stop = new AbortController();\n  const { signal } = stop;\n  window.addEventListener('scan', handleScan, { signal });\n  window.addEventListener('online', sendWaiting, { signal });\n  return () => stop.abort();\n}, [saleId]);" } },
          { think: { q: 'And `onClick` in JSX: do you have to remove it?', a: 'No, React does that by itself. Only what you attach yourself you must also remove yourself.' } }
        ]
      },
      {
        title: 'Repair, check, protect',
        body: [
          'Repair **one** thing, and then measure again with the same script. Expect a second leak: often a small one hides behind the large one.',
          { word: ['Soak test', 'So that it does not come back, a test sells 300 times every night and compares the memory:'] },
          { lines: { title: 'soak.spec.js (Playwright)', lang: 'js', rows: [
            ['test(\'300 sales leave nothing behind\', async ({ page }) => {', 'A test in a real browser.'],
            ['  test.setTimeout(10 * 60_000);', 'This test may take ten minutes.'],
            ['  await page.goto(\'/till\');', 'Open the till.'],
            ['  const client = await page.context().newCDPSession(page);', 'A direct line to the developer tools of the browser.'],
            ['  const used = async () => {', 'A function that measures the used memory.'],
            ['    await client.send(\'HeapProfiler.collectGarbage\');', 'First let the browser clear up. Otherwise we would also count rubbish.'],
            ['    return (await client.send(\'Runtime.getHeapUsage\')).usedSize / 1e6;', 'Read the used memory and convert it into megabytes.'],
            ['  };', ''],
            ['  await sell(page, 20);', 'Some rounds to warm up. Caches fill in this time, and that is not a leak.'],
            ['  const before = await used();', 'The value before.'],
            ['  await sell(page, 300);', 'Now 300 sales.'],
            ['  expect(await used() - before).toBeLessThan(5);', 'The memory may have grown by less than 5 MB.'],
            ['});', '']
          ] } },
          'And for the shop, in case something still happens: save the open sale after each product. Reload at a quiet moment. Let the tablets report their memory.',
          { demo: 1 },
          { think: { q: 'Why is the nightly reload alone not a solution?', a: 'On a busy Saturday 300 sales are reached by noon. It moves the crash, but does not prevent it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The heap is flat, and it still crashes', body: [
        'Then the memory lies elsewhere: pictures, canvas, video. They are not in the heap. Look in the task manager of Chrome.'
      ] },
      { title: '`console.log` holds on', body: [
        'As long as the developer tools are open, the console holds every object that was printed. So while searching do not print any objects.'
      ] },
      { title: '`WeakMap`', body: [
        'If you want to remember something **about** an object without holding it, a `WeakMap` is right. If the object disappears, so does the entry.'
      ] },
      { title: 'Does StrictMode help?', body: [
        'A little. It mounts each component twice while developing. If a listener then fires twice, the cleaning up is missing.'
      ] }
    ],
    walk: [
      'The receipt with all four mistakes:',
      { code: { label: 'Receipt.jsx (leaking)', lang: 'jsx', src: "const cache = new Map();                                       // 4. grows for ever\n\nfunction Receipt({ sale }) {\n  const box = useRef(null);\n  useEffect(() => {\n    window.addEventListener('scan', () => check(sale));        // 1. never removed\n    setInterval(() => refresh(sale.id), 5000);                 // 2. runs for ever\n    new Chart(box.current, sale.items);                        // 3. never destroyed\n    cache.set(sale.id, sale);\n  }, [sale]);\n  return <canvas ref={box} />;\n}" } },
      { code: { label: 'Receipt.jsx (repaired)', lang: 'jsx', src: "const cache = new Map();\nfunction remember(sale, limit = 50) {\n  cache.set(sale.id, sale);\n  if (cache.size > limit) cache.delete(cache.keys().next().value);      // the oldest one\n}\n\nfunction Receipt({ sale }) {\n  const box = useRef(null);\n  useEffect(() => {\n    const stop = new AbortController();\n    window.addEventListener('scan', () => check(sale), { signal: stop.signal });\n    const timer = setInterval(() => refresh(sale.id), 5000);\n    const chart = new Chart(box.current, sale.items);\n    remember(sale);\n    return () => {\n      stop.abort();\n      clearInterval(timer);\n      chart.destroy();\n    };\n  }, [sale]);\n  return <canvas ref={box} />;\n}" } },
      { lines: { title: 'The rule behind it', lang: 'jsx', rows: [
        ['addEventListener … signal', 'Everything the effect **opens** …'],
        ['stop.abort()', '… its return function **closes**.'],
        ['cache.size > limit', 'Every store needs an upper limit.']
      ] } },
      { play: { id: 'count', title: 'Count it yourself', js: "const bus = new EventTarget();\nlet active = 0;\nconst mount = clean => {\n  const stop = new AbortController();\n  const receipt = { items: new Array(1000) };\n  bus.addEventListener('scan', () => { active++; receipt.items.length; }, { signal: stop.signal });\n  return () => { if (clean) stop.abort(); };\n};\n\nfor (const clean of [false, true]) {\n  for (let sale = 0; sale < 20; sale++) mount(clean)();      // open and close 20 receipts\n  active = 0;\n  bus.dispatchEvent(new Event('scan'));\n  console.log(clean ? 'after 20 more, cleaned up:' : 'after 20 without cleaning up:', active, 'listeners react');\n}", task: 'After the second round it is still 20. Where do they come from?' } }
    ],
    mistakes: [
      { wrong: '"300 MB, so there is a leak."', right: 'High is not growing. Look at the lowest points.' },
      { wrong: 'Comparing only two snapshots.', right: 'Three. The first round also loads what may stay.' },
      { wrong: 'Sorting by shallow size.', right: 'By retained size.' },
      { wrong: '"React removes all listeners."', right: 'Only those from JSX.' },
      { wrong: 'Reload every night, and finished.', right: 'A bandage. Look for the cause.' },
      { wrong: 'Only watching the heap.', right: 'Watch the DOM nodes and the listeners too. They show which kind of leak it is.' }
    ],
    say: [
      'First I ask whether the crash depends on the time or on the number of sales, and give the shop a safe reload as a bandage.',
      'Then I let a script repeat one sale twenty times and take three snapshots. I look at what came into being in the first round and still exists after the second.',
      'I sort by retained size, look for exactly twenty of something, and read the retainers up to the first name from our code.',
      'Mostly it is an effect without a cleanup, a library without `destroy`, or a store without a limit. After the repair a soak test runs every night.'
    ],
    follow: [
      ['How do you find a leak that only occurs in live operation?', 'The devices report memory, number of elements and number of sales every ten minutes. Then I see on which action it depends, and repeat that one.'],
      ['How much growth is acceptable?', 'With a tab that is open all day: so little that it is enough for three days. A few kilobytes per action come from the browser itself.'],
      ['Would `WeakRef` solve it?', 'Rarely. It hides the question of who should hold on. The clean way is to let go at the right moment.'],
      ['How do you explain this to the shop?', '"The app forgets to throw something away with every sale. We have found the place. Until the update it restarts by itself at a quiet moment."'],
      ['How do you measure memory at real users?', '`performance.memory` in Chrome as a rough value. On isolated pages `measureUserAgentSpecificMemory`, which also counts frames and elements. I send it with the number of actions.']
    ],
    quiz: [
      ['How do you recognise a leak in the curve?', 'The lowest points rise.'],
      ['Why three snapshots?', 'The first round also loads things that may stay.'],
      ['What is retained size?', 'What becomes free if the object disappears.'],
      ['What do you look for among the retainers?', 'The first name from your own code.'],
      ['Which four causes are usual?', 'Listener, timer or subscription, library, store without a limit.'],
      ['What does a soak test do?', 'It repeats an action hundreds of times and compares the memory.'],
      ['The elements in the page stay the same, but "DOM nodes" rises. What is this?', 'Detached elements: out of the page, but still held.']
    ],
    takeaways: [
      'Growing, not high.',
      'Repeat one round twenty times.',
      'Three snapshots, retained size.',
      'Ask who is holding on.',
      'Whatever an effect opens, it closes.'
    ],
    figures: [
      {
        id: 'saw', viewBox: '0 0 360 180', title: 'Healthy and leaking',
        desc: 'Two saw curves. Healthy: lows stay at the same height. Leaking: lows rise.',
        caption: 'The line below goes through the lowest points. On the right it climbs.',
        svg: `${T(86, 20, 'healthy', 'd-dim d-small d-mid')}${L('M10 130 L46 50 L46 130 L84 44 L84 130 L122 56 L122 130 L160 50')}${L('M10 136 H164')}${T(274, 20, 'leak', 'd-dim d-small d-mid')}${L('M198 140 L232 70 L232 116 L266 52 L266 92 L300 36 L300 68 L340 26')}${L('M198 148 L304 76')}${T(86, 164, 'comes back down', 'd-dim d-small d-mid')}${T(274, 164, 'rises each time', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'three', viewBox: '0 0 360 180', title: 'The technique with three photos',
        desc: 'Photo 1, 20 sales, photo 2, 20 sales, photo 3. In photo 3 look at objects created between 1 and 2.',
        svg: frames([[1, 'Clear up, photo 1. Start screen.'], [2, 'Twenty sales, back to the start screen, clear up, photo 2.'], [3, 'Twenty more, clear up, photo 3.'], [4, 'In photo 3 look at what came into being between 1 and 2. It has survived a whole further round, and nobody needs it.']].map(([n, t]) => [t, `${[1, 2, 3].map((k, i) => k <= Math.min(n, 3) ? B(8 + i * 134, 30, 76, 48, 'f-blue', 'photo ' + k) : '').join('')}${n > 1 ? T(113, 50, '20 x', 'd-bold d-mid') + A('M86 60 H138') : ''}${n > 2 ? T(247, 50, '20 x', 'd-bold d-mid') + A('M220 60 H272') : ''}${n === 4 ? B(74, 116, 78, 44, 'f-red', '20 left') + A('M152 138 C240 138 306 130 312 82') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which one is still held?',
        intro: 'The receipt was closed. Does this effect hold on to it?',
        markup: `<div class="demo-stage"><code class="wh-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Everything is freed</button><button type="button" data-a="1">Leak</button><button type="button" class="wh-n">Next</button></div><p class="demo-readout wh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [["window.addEventListener('scan', f)", 1, 'The window lives as long as the page, and it holds f.'], ['<button onClick={f}>', 0, 'React removes the listener together with the button.'], ['setInterval(f, 5000)', 1, 'The browser holds f until clearInterval.'], ['setTimeout(f, 100)', 0, 'After 100 ms it has run, and nobody holds it any more.'], ["box.current.addEventListener('click', f)", 0, 'The element itself disappears, and its listener with it.'], ['store.subscribe(f), result thrown away', 1, 'The store holds f. The returned function would have been the way out.']]; let at = 0;
          function draw() { G.put($('.wh-q'), Q[at][0]); G.put($('.wh-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wh-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Leak. ' : 'Everything is freed. ')) + w); });
          $('.wh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: does the holder live longer than the component?'
      },
      {
        title: 'When does the tablet crash?',
        intro: 'It has 1,000 MB for the page and begins with 60.',
        markup: `<div class="demo-controls"><label>Leak per sale (tenths of a MB) <input type="range" class="wt-l" min="0" max="60" value="31"></label><label>Sales per hour <input type="range" class="wt-s" min="5" max="80" value="38"></label><label><input type="checkbox" class="wt-n"> reload every night</label></div><div class="demo-stage"><b class="wt-o"></b></div><p class="demo-readout wt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.wt-l').value / 10, s = +$('.wt-s').value, n = $('.wt-n').checked; const h = l ? 940 / (l * s) : Infinity; G.put($('.wt-o'), h === Infinity ? 'never' : 'after ' + h.toFixed(1) + ' hours'); G.put($('.wt-r'), h === Infinity ? 'No leak, no crash, however many customers come.' : n && h > 12 ? 'The nightly reload is enough today. With twice as many customers it would only be ' + (h / 2).toFixed(1) + ' hours.' : n ? 'In spite of the nightly reload it does not last the day.' : 'That is after ' + Math.round(940 / l) + ' sales.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Double the number of sales: the time halves. This is how you recognise that it depends on the sales.'
      }
    ],
    prereqs: [['useeffect-deps-cleanup', 'when an effect cleans up after itself'], ['stale-closure-countdown', 'why a function remembers old variables'], ['devtools', 'the panels of the browser tools']],
    related: ['useeffect-deps-cleanup', 'stale-closure-countdown', 'strictmode-double-effects', 'catalog-5000-dom-gpu-heap', 'react-profiler-slow-device-list', 'find-memory-leak'],
    staff: [
      'Compare the heap with the memory of the whole tab, because pictures and object URLs are not in the snapshot.',
      'For each store, write down the maximum, the order of throwing out, and what happens then.',
      'Report countable things such as elements, cache entries and subscriptions, since they name the cause as well.',
      'Save the open sale after each step, so that no crash costs a purchase.'
    ],
    sources: [
      ['Chrome DevTools: Record heap snapshots', 'https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots'],
      ['Chrome DevTools: Fix memory problems', 'https://developer.chrome.com/docs/devtools/memory-problems'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management'],
      ['MDN: measureUserAgentSpecificMemory()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory'],
      ['TanStack Query: Important defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['MDN: measureUserAgentSpecificMemory()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory']
    ],
    portal: {
      good: ['Leak means the lowest points of the heap rise with each action. Repeat one action 20 times, three snapshots with clearing up before each, look at what came into being in round one and survived round two, sort by retained size, read the retainers up to the first name from your own code.', 'Usual causes: effects without cleanup, libraries without `destroy`, stores without a limit, open subscriptions. Then a nightly soak test, and the open sale saved after each step.'],
      code: { lang: 'jsx', tags: ['react', 'memory', 'devtools'], src: "useEffect(() => {\n  const stop = new AbortController();\n  window.addEventListener('scan', () => check(sale), { signal: stop.signal });\n  const timer = setInterval(() => refresh(sale.id), 5000);\n  const chart = new Chart(box.current, sale.items);\n  return () => { stop.abort(); clearInterval(timer); chart.destroy(); };   // what it opens, it closes\n}, [sale]);\n\nfunction remember(sale, limit = 50) {                                       // every store needs a limit\n  cache.set(sale.id, sale);\n  if (cache.size > limit) cache.delete(cache.keys().next().value);\n}" }
    }
  });
})();
