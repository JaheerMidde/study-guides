(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('cancellation-abort-backpressure', {
    schema: 3,
    id: 'cancellation-abort-backpressure',
    track: 'js',
    order: 27,
    level: 'Hard',
    title: 'Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure',
    concepts: ['javascript', 'async', 'streams', 'abortcontroller'],
    verified: '2026-12-29',
    goal: 'After this guide you can really stop work that nobody needs any more, combine several reasons for stopping, and prevent a fast source from flooding a slow reader.',
    ask: ['Is it enough to ignore the result, or should the work **stop**?', 'Who may cancel: the user, leaving the page, a time limit?', 'Is it reading or **saving**? Saving one does not simply cancel.', 'Do the data come in one piece or as a stream?'],
    plain: 'Somebody types "p", "pe", "pen" into a search box. Three requests are on their way, and only the last one counts. How do you stop the other two, not only on the screen but really?',
    start: {
      know: 'You know `fetch`, `await`, and perhaps the problem that an old answer arrives after a new one.',
      need: 'A promise cannot be cancelled. It is only the box for the result. What one cancels is the **work**, and for that one hands it a signal.'
    },
    words: [
      ['AbortController', 'The switch with which you cancel.'], ['AbortSignal', 'The cable from the switch to the work.'], ['Abort reason', 'Why it was cancelled.'], ['throwIfAborted', 'Throws if it has already been cancelled.'], ['Async generator', 'A function that delivers values one after the other.'], ['Push source', 'Sends whenever it wants.'], ['Pull source', 'Sends only when somebody asks.'], ['Backpressure', 'The reader slows down the source.'], ['High water mark', 'How much may be waiting at most.'],
      ['Idempotent', 'Doing it twice has the same effect as doing it once.']
    ],
    big: [
      { figure: 'cable' },
      { ordered: ['Why ignoring is not enough.', 'Switch and cable.', 'Several reasons at once.', 'Make your own functions cancellable.', 'Stopping in the middle of a stream.', 'When the source is too fast.'] }
    ],
    lesson: [
      {
        title: 'Ignoring is not cancelling',
        body: [
          'The simplest solution: remember which request is the newest, and throw away the answers of the others.',
          'The screen is then right. But the old requests **go on running**: they are downloaded completely, unpacked and read. On a slow phone network they take the space away from the one that counts.',
          { word: ['AbortController', 'So better switch them off:'] },
          { word: ['AbortSignal', 'The controller has a `signal`. You pass it to `fetch`. If you call `abort()`, the request ends, and the promise fails.'] },
          { lines: { title: 'The search box', lang: 'js', rows: [
            ['let controller;', ''],
            ['async function search(text) {', ''],
            ['  controller?.abort();', 'Stop the previous one.'],
            ['  controller = new AbortController();', 'A new switch. One can use it only once.'],
            ["  const answer = await fetch('/search?q=' + encodeURIComponent(text), { signal: controller.signal });", 'Connect the cable.'],
            ['  show(await answer.json());', ''],
            ['}', '']
          ] } },
          { think: { q: 'Can you use the same controller for the next request?', a: 'No. Its signal remains "cancelled" for ever, and every new request with it fails at once.' } }
        ]
      },
      {
        title: 'Cancelled is not an error',
        body: [
          { word: ['Abort reason', 'A cancelled request fails. So it lands in the `catch`, although nothing is broken. Distinguish by the name:'] },
          { play: { id: 'names', title: 'Try it: three endings', js: "// a pretended request that takes 100 ms\nconst load = signal => new Promise((resolve, reject) => {\n  const timer = setTimeout(() => resolve('answer'), 100);\n  signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); });\n});\n\nasync function attempt(name, signal) {\n  try { console.log(name, await load(signal)); }\n  catch (error) { console.log(name, error.name); }\n}\n\nconst user = new AbortController();\nattempt('normal:', new AbortController().signal);\nattempt('user:', user.signal);\nattempt('time limit:', AbortSignal.timeout(50));\nsetTimeout(() => user.abort(), 20);", task: 'In which of the two cases would you show the user a message?' } },
          '`AbortError`: we wanted it that way, so be silent. `TimeoutError`: it took too long, so say so.',
          { think: { q: 'Where do you see in the developer tools that it really was cancelled?', a: 'In the network tab the request says "(cancelled)", and the amount of data is small.' } }
        ]
      },
      {
        title: 'Several reasons, one signal',
        body: [
          'A request can end for three reasons: the user types on, leaves the page, or it takes too long. `fetch` takes only **one** signal. So connect them:',
          { code: { label: 'any', lang: 'js', src: "const signal = AbortSignal.any([\n  search.signal,                 // the next letter\n  page.signal,                   // the page is left\n  AbortSignal.timeout(8000),     // eight seconds\n]);\nconst answer = await fetch(url, { signal });" } },
          'Whichever is first wins, and its reason arrives. So you can still distinguish afterwards.',
          { word: ['throwIfAborted', 'After several steps, check once more: perhaps it was cancelled between two of them. `signal.throwIfAborted()` throws the reason in this case.'] },
          { demo: 0 },
          { think: { q: 'Between `await answer.json()` and `show(…)` nothing more is loaded. Why check there nevertheless?', a: 'If you calculate something in between with `await`, somebody may meanwhile have typed on. Then the old result must not be shown.' } }
        ]
      },
      {
        title: 'Your own functions',
        body: [
          'A good async function accepts a signal, just as `fetch` does. Three duties belong to it:',
          { play: { id: 'wait', title: 'Try it: a pause that can be cancelled', js: "function wait(ms, signal) {\n  return new Promise((resolve, reject) => {\n    signal?.throwIfAborted();                        // 1. already cancelled?\n    const stop = () => { clearTimeout(timer); reject(signal.reason); };\n    const timer = setTimeout(() => {\n      signal?.removeEventListener('abort', stop);    // 3. unhook again\n      resolve();\n    }, ms);\n    signal?.addEventListener('abort', stop, { once: true });   // 2. react\n  });\n}\n\nconst c = new AbortController();\nwait(30, c.signal).then(() => console.log('pause over'));\nwait(500, c.signal).catch(e => console.log('second:', e.name));\nsetTimeout(() => c.abort(), 60);", task: 'Why does `throwIfAborted` work here, although it throws and does not call `reject`?' } },
          'Duty 3 is often forgotten. If a signal belongs to the whole page and you hook on to it a thousand times, a thousand functions remain hanging: a leak.',
          { think: { q: 'Would you pass such a signal to a payment as well?', a: 'No. Perhaps the server has already received it. Cancelling only means that you do not hear the answer. A payment needs a key against doing it twice, not a cancel button.' } },
          '**And saving?** There the question is not "how do I cancel?" but "how do I make a second attempt harmless?"',
          { word: ['Idempotent', 'If the same request arrives twice, the result is the same as with one. The browser creates a random key, and the server does the work only once per key.'] },
          { lines: { title: 'Saving with a key', lang: 'js', rows: [
            ['const key = crypto.randomUUID();', 'One key per **order**, not per attempt.'],
            ["await fetch('/orders', { method: 'POST', body, headers: { 'Idempotency-Key': key } });", 'The server remembers the key and its answer.'],
            ['// no answer? Send the same request with the same key again', 'If the first one had arrived, the server returns the old answer and orders nothing twice.']
          ] } },
          'The name of the header is a common agreement, and the server has to support it. Without this support, the key does nothing.'
        ]
      },
      {
        title: 'Stop in the middle of a stream',
        body: [
          { word: ['Async generator', 'A function with `async function*` delivers values one after the other, and you fetch them with `for await`. It only goes on working when you ask for the next one:'] },
          { play: { id: 'gen', title: 'Try it: break and finally', js: "async function* pages() {\n  try {\n    for (let n = 1; n <= 100; n++) {\n      console.log('  load page', n);\n      yield 'content ' + n;\n    }\n  } finally {\n    console.log('  cleared up');\n  }\n}\n\nasync function main() {\n  for await (const page of pages()) {\n    console.log(page);\n    if (page.endsWith('3')) break;\n  }\n  console.log('finished');\n}\nmain();", task: 'How many of the 100 pages were loaded? Who called the `finally`?' } },
          'With `break` JavaScript calls `return()` on the generator, and this runs its `finally`. There you close connections.',
          'But there is a limit: if the generator is just waiting in an `await`, `return()` has to wait as well. If you want to stop **this**, you need a signal again.',
          { think: { q: 'Who has a use for this?', a: 'Everything that comes in pieces: a chat answer, a large file, a list page by page. The user presses Stop, and you `break`.' } }
        ]
      },
      {
        title: 'When the source is too fast',
        body: [
          { word: ['Push source', 'It sends when it wants: a socket, an event. If you need 10 ms for each message and 1000 per second arrive, a queue grows in the memory until the page crashes.'] },
          { word: ['Pull source', 'It sends when you ask. A generator is one. It cannot flood you.'] },
          { word: ['Backpressure', 'The slowness of the reader reaches the source, and it waits. With pull this happens by itself.'] },
          { word: ['High water mark', 'Streams in the browser have a small store: up to this mark the source may work ahead, then it stops.'] },
          { stepper: 'press' },
          { demo: 1 },
          'And if the source cannot be slowed down, such as share prices? Then decide what may be lost. **The old ones**, if only the newest counts, as with prices. Or **nothing**: then collect them and work in larger portions.',
          { think: { q: '`for await` over the events of a socket. Is this backpressure?', a: 'No. It looks like pull, but the socket goes on sending, and the events collect in a hidden queue.' } }
        ]
      }
    ],
    deeper: [
      { title: 'In React', body: [
        'The controller belongs in the effect, and `abort()` in the clearing up: `return () => controller.abort();`. So leaving the page and changing the search word both stop the request.'
      ] },
      { title: 'Listeners with a signal', body: [
        '`addEventListener(\'scroll\', f, { signal })`. One single `abort()` removes all listeners at once. Very practical.'
      ] },
      { title: 'What does the server notice?', body: [
        'The connection is closed. A good server then stops its own work. Many do not, so the saving is mostly on the side of the browser.'
      ] },
      { title: 'Streams connected in a row', body: [
        'With `response.body.pipeThrough(…).pipeTo(…, { signal })`, backpressure and cancelling run through the whole chain, from the page back to the network.'
      ] }
    ],
    walk: [
      'The search with all three reasons, and the right reaction to each:',
      { code: { label: 'search.js', lang: 'js', src: "const page = new AbortController();\naddEventListener('pagehide', () => page.abort());\n\nlet current;\n\nexport async function search(text) {\n  current?.abort();\n  const mine = current = new AbortController();\n  const signal = AbortSignal.any([mine.signal, page.signal, AbortSignal.timeout(8000)]);\n\n  try {\n    const answer = await fetch('/search?q=' + encodeURIComponent(text), { signal });\n    if (!answer.ok) throw new Error('answer ' + answer.status);\n    const products = await answer.json();\n    signal.throwIfAborted();\n    show(products);\n  } catch (error) {\n    if (error.name === 'AbortError') return;                    // on purpose\n    showMessage(error.name === 'TimeoutError'\n      ? 'This is taking too long. Please try again.'\n      : 'The search does not work at the moment.');\n  }\n}" } },
      { lines: { title: 'The fine points', lang: 'js', rows: [
        ['current?.abort()', 'With each letter the previous request ends.'],
        ['AbortSignal.any([…])', 'Three reasons, one cable.'],
        ["error.name === 'AbortError'", 'Silent: we wanted it ourselves.'],
        ["'TimeoutError'", 'Now somebody is waiting. So say something.']
      ] } },
      'And reading a large answer line by line, with everything from this guide:',
      { code: { label: 'lines.js', lang: 'js', src: "async function* lines(url, signal) {\n  const answer = await fetch(url, { signal });\n  let rest = '';\n  for await (const part of answer.body.pipeThrough(new TextDecoderStream())) {\n    const found = (rest + part).split('\\n');\n    rest = found.pop();                // the last one is perhaps not complete\n    yield* found;\n  }\n  if (rest) yield rest;\n}\n\nfor await (const line of lines('/products.ndjson', page.signal)) {\n  await addRow(JSON.parse(line));      // slow? Then the network waits as well\n  if (enough()) break;                 // ends the download, too\n}" } }
    ],
    mistakes: [
      { wrong: 'Only ignoring the old result.', right: 'Hand over a `signal` and call `abort()`.' },
      { wrong: 'Showing "Error" for a cancelled request.', right: 'Be silent on `AbortError`.' },
      { wrong: 'Using a controller a second time.', right: 'A new one for each piece of work.' },
      { wrong: 'Leaving listeners on a long-lived signal.', right: 'Remove them when the work is finished.' },
      { wrong: 'Cancelling a payment when leaving the page.', right: 'Let it finish, with a key against doing it twice.' }
    ],
    say: [
      'A promise cannot be cancelled. I cancel the work: `AbortController` is the switch, the signal goes into `fetch` and into every other step.',
      'I connect several reasons with `AbortSignal.any`: the next letter, leaving the page, a time limit. Afterwards I distinguish: silent for `AbortError`, a message for `TimeoutError`.',
      'With streams I use sources that deliver only on request, such as async generators. Then a slow reader slows down the source by itself. That is backpressure.',
      'I do not cancel anything that saves or pays. There the server may already have done it.'
    ],
    follow: [
      ['Is debouncing enough for the search box?', 'It makes fewer requests out of many, but does not prevent an old one from being slow. I take both.'],
      ['Why does a promise not have a `cancel()`?', 'Several places can wait for the same promise. If one of them could cancel it, the others would be left with nothing. That is why the right to cancel is separate.'],
      ['What if a library does not accept a signal?', 'Then I can only wait no longer, with `Promise.race`. The work itself goes on. I say this honestly.'],
      ['How do you test that it really is cancelled?', 'I look whether `signal.aborted` is true at the pretended request, and in Playwright whether the request ends as failed.'],
      ['What do you do with a payment request that gets no answer?', 'I do not know whether it arrived. So I send it again with the same key, and the server does the work only once. Cancelling would not help.']
    ],
    quiz: [
      ['What does `abort()` do with a running `fetch`?', 'It ends the transfer, and the promise fails.'],
      ['How do you recognise a time limit?', '`error.name` is `TimeoutError`.'],
      ['How do you connect three signals?', '`AbortSignal.any([…])`'],
      ['What happens at `break` in `for await`?', '`return()` is called, and the `finally` of the generator runs.'],
      ['What is backpressure?', 'A slow reader slows down the source.'],
      ['Which source can flood you?', 'A push source.'],
      ['What does idempotent mean?', 'Doing it twice has the same effect as doing it once.']
    ],
    takeaways: [
      'Cancel the work, not the promise.',
      'A new controller for each piece of work.',
      'Be silent for cancelled, speak for too slow.',
      'Unhook listeners again.',
      'Fetch on request, and nothing overflows.'
    ],
    figures: [
      {
        id: 'cable', viewBox: '0 0 360 180', title: 'Switch, cable, work',
        desc: 'User, page and time limit are combined by any into one signal, which goes to fetch and to your own steps.',
        caption: 'Three switches on the left, one cable in the middle, everything on the right reacts.',
        svg: `${B(4, 8, 100, 42, 'f-yellow', 'next letter')}${B(4, 64, 100, 42, 'f-yellow', 'page left')}${B(4, 120, 100, 42, 'f-yellow', 'time limit')}${A('M104 29 L138 74')}${A('M104 85 H138')}${A('M104 141 L138 96')}${B(142, 60, 86, 50, 'f-blue', 'signal', 'any()')}${A('M228 76 L262 48')}${A('M228 94 L262 124')}${B(266, 20, 90, 50, 'f-green', 'fetch', 'stops')}${B(266, 104, 90, 50, 'f-green', 'your step', 'stops')}`
      }
    ],
    steppers: [
      {
        id: 'press', viewBox: '0 0 360 160', title: 'Push and pull',
        desc: 'Push: queue 1, 4, 9, overflow. Pull: never more than 1 waiting.',
        svg: frames([['push', 1, 'Push: the first message arrives. All is well.'], ['push', 5, 'The reader is slower. The queue grows.'], ['push', 9, 'It never becomes shorter again. In the end the memory is full.'], ['pull', 1, 'Pull: the reader fetches one, works, and only then asks for the next. The source waits.']].map(([k, n, t]) => [t, `${B(4, 30, 74, 48, 'f-blue', 'source')}${B(282, 30, 74, 48, 'f-green', 'reader', 'slow')}${Array.from({ length: n }, (_, i) => `<rect class="${n > 7 ? 'f-red' : 'f-yellow'}" x="${258 - i * 20}" y="42" width="16" height="24" rx="3"/>`).join('')}${k === 'pull' ? A('M282 92 H82') + T(180, 110, 'next one, please', 'd-dim d-small d-mid') : T(180, 110, 'waiting: ' + n, 'd-dim d-small d-mid')}${T(180, 142, k, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What does the user see?',
        intro: 'A search is running. What happens first?',
        markup: `<div class="demo-controls"><button type="button" data-a="0">Next letter typed</button><button type="button" data-a="1">Page left</button><button type="button" data-a="2">Eight seconds over</button><button type="button" data-a="3">Network gone</button><button type="button" data-a="4">Answer arrives</button></div><div class="demo-stage"><b class="us-o">Loading …</b></div><p class="demo-readout us-r" aria-live="polite">The search is running.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Loading …', 'AbortError. Say nothing: the new search is already running.'], ['(nobody is looking any more)', 'AbortError. Say nothing.'], ['This is taking too long. Please try again.', 'TimeoutError. Somebody is still waiting, so speak.'], ['The search does not work at the moment.', 'TypeError from fetch. A real error: report it and say so.'], ['12 products', 'Everything went well. The time limit no longer matters.']];
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [o, r] = R[b.dataset.a]; G.put($('.us-o'), o); G.put($('.us-r'), r); });
        },
        read: 'Three of the five end in the same `catch`. Without looking at the name you cannot tell them apart.'
      },
      {
        title: 'How long is the queue?',
        intro: 'A source and a reader, for ten seconds.',
        markup: `<div class="demo-controls"><label>Source: messages per second <input type="range" class="ql-s" min="1" max="100" value="60"></label><label>Reader manages per second <input type="range" class="ql-r" min="1" max="100" value="20"></label><label>Kind <select class="ql-k"><option value="0">push</option><option value="1">push, only the newest</option><option value="2">pull</option></select></label></div><div class="demo-stage"><b class="ql-o"></b></div><p class="demo-readout ql-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = +$('.ql-s').value, r = +$('.ql-r').value, k = +$('.ql-k').value, over = Math.max(0, s - r) * 10; G.put($('.ql-o'), 'waiting after 10 s: ' + (k === 0 ? over : Math.min(1, over))); G.put($('.ql-t'), over === 0 ? 'The reader is quick enough. All three kinds are fine.' : k === 0 ? 'The queue grows without end.' : k === 1 ? over + ' old ones were thrown away. Right for prices, wrong for chat messages.' : 'The source slows down to ' + r + ' per second. Nothing is lost.'); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Put the reader above the source: then the whole problem does not exist.'
      }
    ],
    prereqs: [['async-errors-boundaries', 'how errors travel through async code'], ['promise-internals', 'how promises settle and chain'], ['predict-event-loop-output', 'tasks, microtasks and timers']],
    related: ['retry-backoff-jitter', 'debounce-throttle-full', 'concurrency-promise-pool', 'find-memory-leak', 'streaming'],
    staff: [
      'Make `{ signal }` part of every async API and name the abort reasons.',
      'Pass cancellation to the server: watch for the request closing and abort the query.',
      'Keep saves and payments out of navigation cancellation; make them idempotent.',
      'Count aborts by reason and watch memory in long sessions for listeners on long-lived signals.'
    ],
    sources: [
      ['DOM Standard: Aborting ongoing activities', 'https://dom.spec.whatwg.org/#aborting-ongoing-activities'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['MDN: AbortSignal.timeout()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['Streams Standard', 'https://streams.spec.whatwg.org/'],
      ['MDN: for await...of', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of'],
      ['React docs: Fetching data in Effects', 'https://react.dev/learn/synchronizing-with-effects#fetching-data'],
      ['Node.js docs: Backpressuring in streams', 'https://nodejs.org/en/learn/modules/backpressuring-in-streams']
    ],
    portal: {
      good: ['Ignoring an old answer still downloads it. Pass one `AbortSignal` through every step, combine user, page and time limit with `AbortSignal.any()`, stay silent for `AbortError`, speak for `TimeoutError`, and remove listeners from long-lived signals.', '`break` calls `return()`, which runs `finally` but waits for an `await` in progress. Pull sources (async generators, `ReadableStream`) give backpressure, push sources fill a queue. Do not cancel saves or payments.'],
      code: { lang: 'js', tags: ['javascript', 'async', 'streams', 'abortcontroller'], src: "let current;\nasync function search(text) {\n  current?.abort();\n  current = new AbortController();\n  const signal = AbortSignal.any([current.signal, page.signal, AbortSignal.timeout(8000)]);\n  try {\n    const answer = await fetch('/search?q=' + encodeURIComponent(text), { signal });\n    const products = await answer.json();\n    signal.throwIfAborted();\n    show(products);\n  } catch (error) {\n    if (error.name === 'AbortError') return;            // on purpose\n    showMessage(error.name === 'TimeoutError' ? 'This is taking too long.' : 'The search does not work.');\n  }\n}" }
    }
  });
})();
