(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('fix-fetch-race', {
    schema: 3,
    id: 'fix-fetch-race',
    track: 'react',
    order: 13,
    level: 'Medium',
    title: 'Fix a fetch race: the order details show the wrong order',
    concepts: ['react', 'async', 'hooks', 'reliability'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why a page sometimes shows the wrong data, and repair it with one line or with an `AbortController`.',
    ask: ['Why can clicking order 101 and then quickly 102 end up showing **order 101**?', 'Repair it with **`let ignore = false`**, and with **`AbortController`**.', 'Why can `finally { setLoading(false); }` still be a bug?', 'How do libraries such as TanStack Query avoid all of this?'],
    plain: 'You click on product 2, but product 1 appears. No error message. What happened?',
    start: {
      know: 'You load data in `useEffect` and store it with `setState`. You know the cleanup of an effect.',
      need: 'The code contains no wrong line. The mistake is in the **order in time**: an old answer comes too late and overwrites the new one.'
    },
    words: [
      ['Race condition', 'The result depends on who is faster.'], ['Response', 'The answer of the server.'], ['Stale', 'Outdated: nobody is waiting for it any more.'], ['Cleanup', 'The function that an effect returns. It runs before the next effect.'], ['AbortController', 'An object with which you can cancel a request.'], ['Signal', 'It connects the controller with the request.'], ['AbortError', 'The error of a cancelled request.'], ['Query key', 'The name under which a library stores an answer.'],
      ['In flight', 'A request that was sent and has no answer yet.']
    ],
    big: [
      { figure: 'race' },
      { code: { label: 'the bug', lang: 'jsx', src: "useEffect(() => {\n  fetch('/api/orders/' + id)\n    .then(response => response.json())\n    .then(order => setOrder(order));\n}, [id]);" } },
      'Two requests are on their way. Nobody asks at the arrival: "Is this answer still wanted?" So the **last to arrive** wins, not the last one clicked.'
    ],
    lesson: [
      {
        title: 'Look at the time line',
        body: [
          { word: ['Response', 'Each request takes its own way: another server, another database, once from the cache. So the first one can arrive last.'] },
          { word: ['Race condition', 'Usually the order is right. Sometimes not. So the bug is hard to find.'] },
          { play: { id: 'race', title: 'Try it: who wins?', wait: 400, js: "const load = (id, ms) => new Promise(done =>\n  setTimeout(() => done('order ' + id), ms));\n\nlet page = '';\nasync function show(id, ms) {\n  const order = await load(id, ms);\n  page = order;\n  console.log('page shows', page);\n}\n\nshow(101, 200);\nshow(102, 50);", task: 'Swap the two times. Is the bug still visible? What does this say about testing?' } },
          { think: { q: 'Does a debounce solve the problem?', a: 'No. It sends fewer requests, but two of them can still overlap.' } }
        ]
      },
      {
        title: 'Repair 1: a flag per run',
        body: [
          { word: ['Cleanup', 'When `id` changes, React first runs the cleanup of the **old** effect, then the new effect. This is exactly the right moment to say: "I no longer need you."'] },
          { lines: { title: 'with ignore', lang: 'jsx', rows: [
            ['useEffect(() => {', 'An effect that loads the order with this id.'],
            ['  let ignore = false;', 'Each run of the effect has its **own** variable `ignore`.'],
            ['  fetch(\'/api/orders/\' + id)', 'Send the request.'],
            ['    .then(response => response.json())', 'Read the JSON.'],
            ['    .then(order => {', 'The data has arrived. It may be too late.'],
            ['      if (!ignore) setOrder(order);', 'Show it only if this run is still the current one.'],
            ['    });', ''],
            ['  return () => { ignore = true; };', 'Before the next run, React calls this function. It marks the **old** run as outdated.'],
            ['}, [id]);', 'A new id starts a new run.']
          ] } },
          { stepper: 'flag' },
          { word: ['Stale', 'The old answer still arrives. We simply do not use it.'] },
          { think: { q: 'Why does `ignore` have to be **inside** the effect, and not a ref for the whole component?', a: 'Each run needs its own flag. The new run would set a common one back to false, and the old answer would be accepted again.' } }
        ]
      },
      {
        title: 'Repair 2: really cancel',
        body: [
          { word: ['AbortController', 'With the flag the download still runs to its end. The controller stops it.'] },
          { word: ['Signal', 'You pass `controller.signal` to `fetch`. `controller.abort()` then cancels.'] },
          { lines: { title: 'with AbortController', lang: 'jsx', rows: [
            ['useEffect(() => {', 'The effect that loads the order.'],
            ['  const controller = new AbortController();', 'Each run gets a controller of its own.'],
            ['  const { signal } = controller;', 'The signal tells the request, and us, whether it was cancelled.'],
            ['  async function load() {', 'The `async` function inside the effect.'],
            ['    try {', 'Watch for errors.'],
            ['      const response = await fetch(\'/api/orders/\' + id, { signal });', 'The signal connects the request with the controller.'],
            ['      if (!response.ok) throw new Error(\'Status \' + response.status);', 'Turn bad answers into errors.'],
            ['      const order = await response.json();', 'Reading the body can also be cancelled.'],
            ['      if (!signal.aborted) setOrder(order);', 'An additional check, in case the cancelling came just after the data.'],
            ['    } catch (error) {', 'We get here on a real error, and also after cancelling.'],
            ['      if (!signal.aborted) setError(error);', 'Show only real errors. A cancelled request is not one.'],
            ['    }', ''],
            ['  }', ''],
            ['  load();', 'Start.'],
            ['  return () => controller.abort();', 'A new id or leaving the page cancels the request. The browser then really stops loading.'],
            ['}, [id]);', 'Run again when the id changes.']
          ] } },
          { word: ['AbortError', 'After `abort()`, `await fetch` throws an error, and the code jumps into `catch`. This is not a real error. So do not show it.'] },
          { think: { q: 'Why check `response.ok`?', a: '`fetch` fails only if there is no connection. A 404 or 500 counts as a normal answer. You must look at it yourself.' } }
        ]
      },
      {
        title: 'Prove it with a test',
        body: [
          'A race that you only see now and then cannot be tested with luck. You have to decide the order **yourself**. For this you need promises that you can finish by hand:',
          { play: { id: 'test', title: 'Try it: the old answer comes last', wait: 100, task: 'Take out the line with `ignore`. The test must become red.', js: "function byHand() {\n  let finish;\n  const promise = new Promise(done => { finish = done; });\n  return { promise, finish };\n}\n\n// the component, reduced to its logic\nlet page = 'empty', cleanup = () => {};\nfunction show(answer) {\n  cleanup();\n  let ignore = false;\n  answer.promise.then(order => { if (!ignore) page = order; });\n  cleanup = () => { ignore = true; };\n}\n\nasync function test() {\n  const first = byHand(), second = byHand();\n  show(first);                     // click on 101\n  show(second);                    // click on 102\n  second.finish('order 102');      // the new one is quicker\n  first.finish('order 101');       // the old one comes last\n  await null; await null;\n  console.log(page === 'order 102' ? 'green' : 'RED: page shows ' + page);\n}\ntest();" } },
          { lines: { title: 'What is special about it?', lang: 'js', rows: [
            ['let finish;', 'We take the function `resolve` out of the promise.'],
            ['return { promise, finish };', 'So the test holds both: the waiting and the button for ending it. In new browsers this is built in: `Promise.withResolvers()`.'],
            ["second.finish('order 102');", 'We decide the order. No time, no chance.'],
            ['await null;', 'Give the `then` functions their turn before we check.']
          ] } },
          'A good test must be red once **without** the repair. Otherwise you do not know whether it checks anything at all.',
          { think: { q: 'Why not simply `setTimeout` with 200 and 50 milliseconds, as in the first example?', a: 'On a slow computer the times can shift, and the test is sometimes red without a reason. Besides, each such test waits for real time.' } }
        ]
      },
      {
        title: 'The loading message has a race too',
        body: [
          'Many add `finally { setLoading(false); }` at the end. `finally` also runs for a **cancelled** request. At that time, the new one is already loading:',
          { ordered: ['Click on 102. Cleanup: request 101 is cancelled.', 'The new effect calls `setLoading(true)`.', 'Now the `finally` of 101 runs: `setLoading(false)`.', 'The spinner disappears, although 102 is still loading.'] },
          { lines: { title: 'The same question again', lang: 'jsx', rows: [
            ['finally {', 'Runs in every case: after success, after an error and after a cancellation.'],
            ['  if (!signal.aborted) setLoading(false);', 'Only the current run may switch it off.'],
            ['}', 'The end.']
          ] } },
          'The rule: **no setter after an `await` without a check**. That holds in `try`, in `catch` and in `finally`.',
          { demo: 0 },
          { think: { q: 'How could you avoid three separate states (data, error, loading)?', a: 'With a single object: `{ status: \'loading\' }`, `{ status: \'ok\', order }` or `{ status: \'error\', error }`. Then they cannot contradict each other.' } }
        ]
      },
      {
        title: 'Even simpler: remember which id it belongs to',
        body: [
          'There is still one unpleasant moment: after the click on 102, the page shows the **old** order 101 until the answer arrives. The number at the top says 102, the content 101.',
          'Store the id together with the data and compare while rendering:',
          { code: { label: 'the id belongs to the data', lang: 'jsx', src: "const [result, setResult] = useState({ id: null, order: null });\nconst order = result.id === id ? result.order : null;\n\nif (!order) return <p>Loading order {id}…</p>;" } },
          'Now `loading` is no longer a state of its own. It is simply: "I do not have the matching data yet."',
          { think: { q: 'What is a second way to throw away all old state when the id changes?', a: 'A `key`: `<OrderDetails key={id} id={id} />`. With a new key, React creates the component again, with an empty state.' } }
        ]
      },
      {
        title: 'Let a library do it',
        body: [
          { word: ['Query key', 'TanStack Query stores each answer under a name: `[\'order\', 101]`. A late answer goes into **its own** drawer and cannot land under 102.'] },
          { lines: { title: 'with TanStack Query', lang: 'jsx', rows: [
            ['const { data, isPending, error } = useQuery({', 'The library gives you the data, whether it is still loading, and the error.'],
            ['  queryKey: [\'order\', id],', 'The key under which the answer is stored. The id is part of it, so answers cannot be mixed up.'],
            ['  queryFn: ({ signal }) =>', 'The function that loads. The library passes the signal along.'],
            ['    fetch(\'/api/orders/\' + id, { signal }).then(response => {', 'The request, connected with the signal.'],
            ['      if (!response.ok) throw new Error(\'Status \' + response.status);', 'Throw an error for bad answers. Otherwise the library would think that everything went well.'],
            ['      return response.json();', 'The parsed data goes into the cache.'],
            ['    })', ''],
            ['});', '']
          ] } },
          'In addition you get a cache, retries and one request for several components. In a real project this is normally the right choice.',
          { demo: 1 },
          { think: { q: 'Why should you know the manual repair all the same?', a: 'Because the same mistake exists in other places too: in click handlers, in searches, in everything with `await` and a setter behind it.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['In flight', 'A request that was sent and has no answer yet.'] }
    ],
    deeper: [
      { title: 'In a click handler', body: [
        'There is no cleanup there. Keep the last controller in a ref: `ref.current?.abort(); ref.current = new AbortController();`. Or number the requests, and accept only the newest number.'
      ] },
      { title: 'Never cancel saving', body: [
        '`abort()` only stops the browser from waiting. The server may already have stored everything. So use it for reading, not for writing.'
      ] },
      { title: 'How do you test a race?', body: [
        'With two promises that you resolve **yourself**: first the new one, then the old one. Then the page must still show the new one. Never test with random waiting times.'
      ] },
      { title: 'Try it in the browser', body: [
        'DevTools, tab "Network", choose "Slow 4G", then click quickly back and forth. Cancelled requests are shown there as "(canceled)".'
      ] }
    ],
    walk: [
      'The complete component with one single state:',
      { code: { label: 'OrderDetails.jsx', lang: 'jsx', src: "function OrderDetails({ id, loadOrder }) {\n  const [result, setResult] = useState({ id: null });\n\n  useEffect(() => {\n    const controller = new AbortController();\n    const { signal } = controller;\n\n    loadOrder(id, { signal }).then(\n      order => { if (!signal.aborted) setResult({ id, order }); },\n      error => { if (!signal.aborted) setResult({ id, error }); }\n    );\n\n    return () => controller.abort();\n  }, [id, loadOrder]);\n\n  if (result.id !== id) return <p>Loading order {id}…</p>;\n  if (result.error) return <p role=\"alert\">Order {id} could not be loaded.</p>;\n  return <h2>{result.order.name}</h2>;\n}", notes: [
        '**`result.id !== id`** covers loading and "still the old one" in one line.',
        '**Both callbacks** ask `signal.aborted` before they set anything.',
        '**`loadOrder`** comes from outside. So you can pass in a promise of your own in the test. It must be a stable function, defined outside the component.'
      ] } },
      'And the function for loading, which belongs in a file of its own:',
      { code: { label: 'api.js', lang: 'js', src: "export async function loadOrder(id, { signal }) {\n  const response = await fetch('/api/orders/' + encodeURIComponent(id), { signal });\n  if (!response.ok) throw new Error('Status ' + response.status);\n  return response.json();\n}" } }
    ],
    mistakes: [
      { wrong: 'Answers come in the order in which they were requested.', right: 'Each takes its own way. The last one can be the oldest.' },
      { wrong: 'After `abort()`, nothing more runs.', right: '`catch` and `finally` run. Both need the check.' },
      { wrong: 'One flag for the whole component.', right: 'Each run of the effect needs its own.' },
      { wrong: '`fetch` throws for a 404.', right: 'No. Check `response.ok`.' },
      { wrong: 'I clicked quickly and it was right.', right: 'Luck. Write a test in which the old answer arrives last.' }
    ],
    say: [
      'This is a race condition: two requests are in flight, and the older one resolves last. It calls the setter, and the page shows the wrong order. Nobody asks whether the answer is still wanted.',
      'Each run of the effect gets its own flag or its own AbortController. The cleanup sets it, and before every setter I check it, also in catch and finally.',
      'In addition I store the id with the data, so that old data never appears under a new number. In a project I would take TanStack Query, which stores each answer under its key.'
    ],
    follow: [
      ['Flag or `AbortController`?', 'The controller also saves the download. The flag works for everything, also for functions that know no signal.'],
      ['Why not `useEffect(async () => …)`?', 'An async function returns a promise. React expects a cleanup function or nothing.'],
      ['Does the problem exist with server components?', 'Not in this form, because the server renders with the finished data. When changing pages, the router takes care of the order.'],
      ['How would you notice it in production?', 'Report it if the id in the data does not match the id in the address.']
    ],
    quiz: [
      ['Who wins in a race without a check?', 'The answer that arrives last.'],
      ['When does the cleanup run?', 'Before the next effect, and when the component disappears.'],
      ['What does `controller.abort()` cause in `await fetch`?', 'An `AbortError`.'],
      ['Why is `finally { setLoading(false) }` dangerous?', 'It also runs for the cancelled request and hides the spinner of the new one.'],
      ['Does `fetch` reject for status 500?', 'No, check `response.ok`.'],
      ['How does TanStack Query avoid the race?', 'It stores each answer under its own key.']
    ],
    takeaways: [
      'Several requests at once: the order of arrival is chance.',
      'One flag or controller per run, set in the cleanup.',
      'Check before every setter, also in `catch` and `finally`.',
      'Store the id together with the data.',
      'In projects: a query library.'
    ],
    figures: [
      {
        id: 'race', viewBox: '0 0 360 180', title: 'The older answer arrives last',
        desc: 'Request 101 starts first and takes long. Request 102 starts later and is fast. 101 arrives last and overwrites 102.',
        caption: 'The page shows whatever arrived last.',
        svg: `${B(20, 24, 250, 36, 'f-red', 'request 101: slow')}${A('M270 42 H300')}${T(332, 47, '101!', 'd-bold d-mid')}${B(80, 84, 90, 36, 'f-green', '102: fast')}${A('M170 102 H200')}${T(226, 107, '102', 'd-bold d-mid')}${A('M20 150 H340')}${T(20, 172, 'click 101', 'd-dim d-small d-text')}${T(108, 172, 'click 102', 'd-dim d-small d-mid')}${T(330, 172, 'time', 'd-dim d-small d-mid')}${L('M80 60 V150')}`
      }
    ],
    steppers: [
      {
        id: 'flag', viewBox: '0 0 360 170', title: 'Each run has its own flag',
        desc: 'Run 101 with ignore false. Click on 102, cleanup sets ignore of run 101 to true, run 102 begins. 102 arrives and is shown. 101 arrives and is dropped.',
        svg: frames([
          ['The user opens 101. Its run begins.', `${B(8, 10, 160, 50, 'f-blue', 'run 101', 'ignore = false')}${B(232, 40, 120, 60, 'f-grey', '…', 'page')}`],
          ['Click on 102. First the cleanup: ignore of 101 becomes true. Then the new run begins.', `${B(8, 10, 160, 50, 'f-grey', 'run 101', 'ignore = true')}${B(8, 90, 160, 50, 'f-blue', 'run 102', 'ignore = false')}${B(232, 40, 120, 60, 'f-grey', '…', 'page')}`],
          ['102 arrives. Its flag is false, so it is shown.', `${B(8, 10, 160, 50, 'f-grey', 'run 101', 'ignore = true')}${B(8, 90, 160, 50, 'f-green', 'run 102', 'ignore = false')}${A('M168 112 L228 84')}${B(232, 40, 120, 60, 'f-green', '102', 'page')}`],
          ['101 arrives late. Its flag is true, so it is dropped. The page stays right.', `${B(8, 10, 160, 50, 'f-red', 'run 101', 'dropped')}${B(8, 90, 160, 50, 'f-grey', 'run 102', 'finished')}${B(232, 40, 120, 60, 'f-green', '102', 'page')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Let the old answer arrive last',
        intro: 'You clicked 101, then 102. Now you decide who arrives when.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fr-c"> Check whether it is still wanted</label><button type="button" data-i="102">102 arrives</button><button type="button" data-i="101">101 arrives</button><button type="button" class="fr-x">Again</button></div><div class="demo-stage"><p>Chosen: <b>102</b></p><p>The page shows: <b class="fr-p"></b></p></div><p class="demo-readout fr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let page, seen;
          const draw = m => { G.put($('.fr-p'), page); G.put($('.fr-r'), m); };
          const reset = () => { page = 'Loading…'; seen = {}; draw('Both requests are on their way.'); };
          for (const b of root.querySelectorAll('[data-i]')) b.addEventListener('click', () => { const i = b.dataset.i; if (seen[i]) return draw(i + ' has already arrived.'); seen[i] = 1; if ($('.fr-c').checked && i === '101') return draw('101 is outdated and was dropped.'); page = 'order ' + i; draw(i === '102' ? 'Right: this one was chosen.' : 'Wrong! 102 is chosen, but 101 is shown.'); });
          $('.fr-x').addEventListener('click', reset); reset();
        },
        read: 'First 102, then 101, without the check. Then again with it.'
      },
      {
        title: 'Where is a race hiding?',
        intro: 'Can an old answer overwrite a new one here?',
        markup: `<div class="demo-stage"><b class="rq-q"></b></div><div class="demo-controls"><button type="button" data-a="yes">Yes</button><button type="button" data-a="no">No</button><button type="button" class="rq-n">Next</button></div><p class="demo-readout rq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A search that sends a request for each letter', 'yes', 'The classic. The answer for "p" can come after that for "pen".'], ['Settings are loaded once when the app starts', 'no', 'There is only one request.'], ['Tabs that each load their data into the same state', 'yes', 'Clicking quickly is enough.'], ['useQuery with the id in the queryKey', 'no', 'Each answer has its own drawer.'], ['useQuery with the id only in the queryFn, not in the key', 'yes', 'Without the id in the key, all share one drawer. Always put it into the key.']]; let at = 0;
          function draw() { G.put($('.rq-q'), Q[at][0]); G.put($('.rq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.rq-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Look again. ') + Q[at][2]));
          $('.rq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two requests that write into the same place: that is all it takes.'
      }
    ],
    prereqs: [['useeffect-deps-cleanup', 'when the cleanup runs'], ['async-js', 'promises and `await`'], ['stale-closure-countdown', 'why each run has its own values']],
    related: ['useeffect-deps-cleanup', 'custom-hooks-debounce-fetch', 'tanstack-query-mfe', 'cancellation-abort-backpressure', 'strictmode-double-effects'],
    staff: [
      'Rank these bugs by the action beside the data: payments, permissions and deletion come first.',
      'Send the displayed id and version with each action, and let the server refuse if they no longer fit.',
      'Use deferred promises instead of timers in race tests, and see the test fail once without the repair.',
      'Look for the same pattern in handlers, autosave and route loaders, where no cleanup runs for you.'
    ],
    sources: [
      ['React Docs: useEffect, fetching data', 'https://react.dev/reference/react/useEffect#fetching-data-with-effects'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['MDN: fetch()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch'],
      ['TanStack Query: Query Cancellation', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation']
    ],
    portal: { good: ['Each effect run gets its own `ignore` flag or `AbortController`. Cleanup uses it, and every setter after an `await` checks it.', 'Check in `catch` and `finally` too, test `res.ok`, and prefer a query library that stores answers by key.'], code: { lang: 'jsx', tags: ['react', 'async', 'hooks'], src: 'finally {\n  if (!signal.aborted) setLoading(false); // a cancelled run must not hide the new spinner\n}' } },
  });
})();
