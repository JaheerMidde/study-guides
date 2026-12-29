(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('retry-backoff-jitter', {
    schema: 3,
    id: 'retry-backoff-jitter',
    track: 'extras',
    order: 6,
    level: 'Medium',
    title: 'retry with exponential backoff, jitter and abort',
    concepts: ['async', 'reliability', 'networking', 'algorithms'],
    verified: '2026-12-25',
    goal: 'After this guide you can write a function that tries a failed request again, with sensible pauses, and knows when it must not.',
    ask: ['Write **`retry(task, options)`** with a limited number of tries and growing pauses.', 'What is **jitter**, and why is doubling the pause not enough?', 'Which errors do you **try again**, and which not?', 'What is dangerous about repeating an **order**?'],
    plain: 'A request fails because the connection was gone for a moment. One second later it would work. How do you try again without making everything worse?',
    start: {
      know: 'You know `async`, `await`, `try` and `catch`.',
      need: 'The loop is quickly written. The interesting part are three questions: **how long** do we wait, **which** errors are worth it, and may the request be sent **twice**?'
    },
    words: [
      ['Retry', 'Try the same thing again.'], ['Backoff', 'Wait longer after each failure.'], ['Exponential', 'Doubling each time: 1, 2, 4, 8.'], ['Jitter', 'A random part in the pause.'], ['Transient error', 'An error that passes by itself.'], ['Status code', 'The number in the answer: 200, 404, 503.'], ['Retry-After', 'A header in which the server says how long to wait.'], ['Idempotent', 'Doing it twice has the same effect as once.'], ['AbortSignal', 'The sign that someone has cancelled.'],
      ['Exponential backoff', 'Waiting twice as long after each failed try: 1, 2, 4, 8 seconds. This is the usual name for the growing pause.']
    ],
    big: [
      { stepper: 'tries' },
      { lines: { title: 'The whole idea in four lines', lang: 'js', rows: [
        ['try the task', 'If it works: finished.'],
        ['last try? or an error that will not pass?', 'Then pass the error on.'],
        ['wait a random time', 'The limit doubles each time.'],
        ['again from the beginning', 'The loop starts its next round.']
      ] } }
    ],
    lesson: [
      {
        title: 'The simplest version',
        body: [
          { word: ['Retry', 'A loop that counts. `task` is a function, because it must be called **again** each time.'] },
          { play: { id: 'simple', title: 'Try it: up to four tries', js: "async function retry(task, tries) {\n  for (let attempt = 1; ; attempt++) {\n    try {\n      return await task(attempt);\n    } catch (error) {\n      if (attempt === tries) throw error;       // give up\n      console.log('try', attempt, 'failed:', error.message);\n    }\n  }\n}\n\nconst flaky = async attempt => {\n  if (attempt < 3) throw new Error('no connection');\n  return 'data';\n};\n\nasync function main() {\n  console.log('result:', await retry(flaky, 4));\n  try { await retry(flaky, 2); } catch (error) { console.log('given up:', error.message); }\n}\nmain();", task: 'Why `return await task()` and not only `return task()`? Remove the `await` and look.' } },
          { think: { q: 'Why do we hand over a function, and not the promise `fetch(url)`?', a: 'A promise is already running, and can only end once. For a new try you need a new request.' } }
        ]
      },
      {
        title: 'Wait longer each time',
        body: [
          { word: ['Backoff', 'If a server is overloaded, trying again at once only makes it worse. So give it time.'] },
          { word: ['Exponential', 'The pause doubles: 500, 1000, 2000, 4000 milliseconds. And an upper limit, so that nobody waits for minutes.'] },
          { play: { id: 'pause', title: 'Try it: the limits', js: "const limit = (attempt, base = 500, max = 8000) => Math.min(max, base * 2 ** (attempt - 1));\n\nfor (let attempt = 1; attempt <= 6; attempt++) {\n  console.log('after try', attempt, '->', limit(attempt), 'ms');\n}", task: 'From which try on does the upper limit apply?' } },
          { think: { q: 'How long do you wait in total with 4 tries?', a: 'There are only three pauses between four tries: 500 + 1000 + 2000 = 3500 ms.' } }
        ]
      },
      {
        title: 'Jitter: not all at once',
        body: [
          'The server is down for a moment, and 1000 browsers get an error at the **same** moment. With fixed pauses, all of them come back after exactly 500 ms, and then after exactly 1000 ms. The server is hit by the same crowd each time.',
          { word: ['Jitter', 'So each browser chooses a **random** pause between 0 and the limit: `Math.random() * limit`. The crowd spreads out.'] },
          { figure: 'crowd' },
          { demo: 0 },
          { think: { q: 'Is it enough to add plus or minus 10 percent?', a: 'Hardly. The crowd becomes only a little wider. Choose from the **whole** range.' } }
        ]
      },
      {
        title: 'Which errors pass by themselves?',
        body: [
          { word: ['Transient error', 'Only for these is it worth trying again.'] },
          { word: ['Status code', 'It tells you which kind of error it is:'] },
          { table: { title: 'Again or not?', head: ['Answer', 'Again?', 'Why'], rows: [['no connection', 'yes', 'perhaps it is back soon'], ['429 (too many)', 'yes, later', 'the server asks you to wait'], ['502, 503, 504', 'yes', 'the server is overloaded or restarting'], ['400, 422', 'no', 'your data is wrong, it stays wrong'], ['401, 403', 'no', 'not logged in or not allowed'], ['404', 'no', 'it does not exist']] } },
          { word: ['Retry-After', 'With 429 and 503 the server often says how many seconds you should wait. Stick to it.'] },
          'Attention: `fetch` does **not** throw an error for 503. You have to check `response.ok` yourself.',
          { think: { q: 'What about a mistake in your own code, for example `undefined.name`?', a: 'Do not try again. It fails every time, and the retry only hides the mistake.' } }
        ]
      },
      {
        title: 'Never order twice',
        body: [
          { word: ['Idempotent', 'Reading is harmless: twice gives the same result. Deleting too: it is gone, and stays gone.'] },
          'An order is not. The dangerous case: the server **has** created the order, but the answer was lost. You see an error and send again. Now there are two orders.',
          'The solution is a key that you create **once before the first try** and send along each time. The server recognises it.',
          { lines: { title: 'one key for all tries', lang: 'js', rows: [
            ['const key = crypto.randomUUID();', 'A random key, created **outside** of `retry`. So all tries share it.'],
            ["await retry(() => send('/api/orders', {", 'Each try calls this function again and sends a new request.'],
            ["  method: 'POST',", '`POST` creates something, so sending it twice would be dangerous.'],
            ["  headers: { 'Idempotency-Key': key },", 'The key travels in a header. The server remembers the keys it has already dealt with.'],
            ['  body: JSON.stringify(order),', 'The order itself, as text.'],
            ['}));', '']
          ] } },
          { demo: 1 },
          { think: { q: 'What goes wrong if the key is created inside the function?', a: 'Each try has a new key. For the server these are different orders.' } }
        ]
      },
      {
        title: 'Cancel at once',
        body: [
          { word: ['AbortSignal', 'If the user leaves the page, the retry must stop. Also **during the pause**. So the pause has to listen to the signal:'] },
          { lines: { title: 'a pause that can be cancelled', lang: 'js', rows: [
            ['function sleep(ms, signal) {', 'Waits for `ms` milliseconds, unless the signal reports "cancelled".'],
            ['  return new Promise((resolve, reject) => {', '`resolve` ends the pause normally, `reject` ends it with an error.'],
            ['    function onAbort() {', 'Runs if someone cancels during the pause.'],
            ['      clearTimeout(timer);', 'The timer is no longer needed.'],
            ['      reject(signal.reason);', 'End at once, with the reason for the cancelling. This is normally an `AbortError`.'],
            ['    }', ''],
            ['    const timer = setTimeout(() => {', 'This runs when the time is over.'],
            ["      signal?.removeEventListener('abort', onAbort);", 'Stop listening. Otherwise one more listener would remain after each pause. `?.` helps if there is no signal.'],
            ['      resolve();', 'The pause is over, and the next try can begin.'],
            ['    }, ms);', 'The waiting time.'],
            ["    signal?.addEventListener('abort', onAbort, { once: true });", 'From now on, listen for the cancelling. `once` means: at most one time.'],
            ['  });', ''],
            ['}', '']
          ] } },
          { think: { q: 'The user presses "Cancel", and the pause still lasts 7 seconds. What happens without this?', a: 'The page hangs for 7 more seconds, and perhaps even sends another request.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Exponential backoff', 'Waiting twice as long after each failed try: 1, 2, 4, 8 seconds. This is the usual name for the growing pause.'] }
    ],
    deeper: [
      { title: 'Who does the retry?', body: [
        'Only **one** place. If the browser, the server and the library each try three times, one click becomes 27 requests.'
      ] },
      { title: 'A time limit per try', body: [
        'A request that never answers is no error, so nothing is repeated. Give each try a limit: `AbortSignal.timeout(10_000)`.'
      ] },
      { title: 'What does the user see?', body: [
        'For the first two seconds nothing. Then calmly "Still trying…". And at the end a clear message with a button, and that nothing has been lost.'
      ] },
      { title: 'Ready solutions', body: [
        'TanStack Query repeats failed reading requests three times by itself, with a doubling pause. For writing it does not do so by default, and for a good reason.'
      ] }
    ],
    walk: [
      'The complete function. For the test we hand over the pause and the random number, so that it runs without waiting:',
      { play: { id: 'full', title: 'retry, complete', js: "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    function onAbort() { clearTimeout(timer); reject(signal.reason); }\n    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);\n    signal?.addEventListener('abort', onAbort, { once: true });\n  });\n}\n\nasync function retry(task, options = {}) {\n  const { tries = 4, base = 500, max = 8000, shouldRetry = () => true, signal, wait = sleep, random = Math.random } = options;\n  for (let attempt = 1; ; attempt++) {\n    signal?.throwIfAborted();\n    try {\n      return await task(attempt);\n    } catch (error) {\n      signal?.throwIfAborted();                          // cancelled: do not repeat\n      if (attempt >= tries || !shouldRetry(error)) throw error;\n      const limit = Math.min(max, base * 2 ** (attempt - 1));\n      await wait(random() * limit, signal);\n    }\n  }\n}\n\nclass HttpError extends Error {\n  constructor(status) { super('Status ' + status); this.status = status; }\n}\nconst passes = error => !(error instanceof HttpError) || [429, 502, 503, 504].includes(error.status);\n\nasync function main() {\n  const pauses = [];\n  const options = { shouldRetry: passes, random: () => 0.5, wait: async ms => { pauses.push(ms); } };\n\n  const answers = [503, 503, 200];\n  console.log(await retry(async () => { const s = answers.shift(); if (s !== 200) throw new HttpError(s); return 'data'; }, options));\n  console.log('pauses:', pauses);\n\n  let calls = 0;\n  try { await retry(async () => { calls++; throw new HttpError(404); }, options); }\n  catch (error) { console.log(error.message, 'after', calls, 'try'); }\n}\nmain();", task: 'Let the task fail with 503 every time. After how many tries does it give up, and which pauses are there?' } },
      { lines: { title: 'What you should be able to explain', lang: 'js', rows: [
        ['random() * limit', 'The jitter: anywhere between 0 and the limit.'],
        ['shouldRetry(error)', 'The caller decides which errors pass.'],
        ['signal?.throwIfAborted()', 'Cancelled is not failed. Stop at once.'],
        ['wait, random', 'Handed over, so that a test needs no real time.']
      ] } },
      'And around `fetch`, so that a 503 really becomes an error:',
      { code: { label: 'getJson.js', lang: 'js', src: "async function getJson(url, signal) {\n  return retry(async () => {\n    const response = await fetch(url, { signal });\n    if (!response.ok) throw new HttpError(response.status);\n    return response.json();\n  }, { shouldRetry: passes, signal });\n}" } }
    ],
    mistakes: [
      { wrong: 'Trying again at once, or always after exactly one second.', right: 'Double the limit, and choose a random pause.' },
      { wrong: 'Repeating every error.', right: 'Only errors that pass: connection, 429, 502, 503, 504.' },
      { wrong: 'Handing over a promise instead of a function.', right: 'Each try needs a new request.' },
      { wrong: 'The key for the order is created in each try.', right: 'Once, before the first try.' },
      { wrong: 'Checking the signal only before each try.', right: 'The pause must listen as well.' }
    ],
    say: [
      'I write a loop that counts the tries. On success it returns. On the last try, or for an error that does not pass, it throws the error on. Otherwise it waits.',
      'This is exponential backoff: the limit doubles up to a maximum, and the pause is a random value between 0 and the limit. Without this jitter all clients come back at the same moment.',
      'I repeat only connection errors, 429 and 502 to 504, and respect Retry-After. For orders I create one key before the first try. The pause can be cancelled with an AbortSignal, and only one layer does the retry.'
    ],
    follow: [
      ['How do you test it without waiting?', 'Hand over `wait` and `random`, or use fake timers.'],
      ['How many tries are sensible?', 'If someone is waiting: three or four, a few seconds in total. For work in the background, more and longer.'],
      ['What is a circuit breaker?', 'After many failures in a row it stops asking for a while, and answers with an error at once. So a broken server gets rest.'],
      ['What if the browser is offline?', 'Then trying makes no sense. Wait for the `online` event, and then start again.']
    ],
    quiz: [
      ['What does backoff mean?', 'Waiting longer after each failure.'],
      ['What is jitter for?', 'So that not all clients come back at the same moment.'],
      ['Do you repeat a 404?', 'No. It stays a 404.'],
      ['Does `fetch` throw an error with 503?', 'No. You must check `response.ok`.'],
      ['Why is repeating an order dangerous?', 'It may already have been created, only the answer was lost.'],
      ['When is the idempotency key created?', 'Once, before the first try.']
    ],
    takeaways: [
      'Count the tries, and give up at some point.',
      'Doubling limit, random pause.',
      'Repeat only what passes by itself.',
      'One key for all tries of an order.',
      'The pause must be cancellable.'
    ],
    figures: [
      {
        id: 'crowd', viewBox: '0 0 360 190', title: 'The crowd with and without jitter',
        desc: 'Above without jitter: all requests at two moments, in high columns. Below with jitter: evenly spread, low columns.',
        caption: 'The same number of requests. Only the moments are different.',
        svg: `${T(8, 18, 'without jitter', 'd-bold')}${L('M8 84 H352')}${B(70, 28, 16, 56, 'f-red', '')}${B(90, 28, 16, 56, 'f-red', '')}${B(230, 28, 16, 56, 'f-red', '')}${B(250, 28, 16, 56, 'f-red', '')}${T(8, 112, 'with jitter', 'd-bold')}${L('M8 176 H352')}${[20, 56, 92, 128, 164, 200, 236, 272, 308].map((x, i) => B(x, 158 - (i % 3) * 5, 16, 18 + (i % 3) * 5, 'f-green', '')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'tries', viewBox: '0 0 360 150', title: 'Three tries',
        desc: 'First try fails, pause up to 500 ms. Second fails, pause up to 1000 ms. Third works.',
        svg: frames([[1, 'First try: 503. The error can pass, so we wait: at random between 0 and 500 ms.', 'pause: 0 to 500 ms'], [2, 'Second try: 503 again. Now the limit is twice as large.', 'pause: 0 to 1000 ms'], [3, 'Third try: 200. Finished. Nobody noticed anything.', 'result']].map(([n, t, l]) => [t, `${[1, 2, 3].map(i => B(8 + (i - 1) * 122, 20, 100, 52, i > n ? 'f-grey' : i === 3 ? 'f-green' : 'f-red', 'try ' + i, i > n ? '' : i === 3 ? '200' : '503')).join('')}${[1, 2].filter(i => i < n).map(i => A('M' + (108 + (i - 1) * 122) + ' 46 H' + (126 + (i - 1) * 122))).join('')}${T(180, 112, l, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: '200 browsers come back',
        intro: 'All failed at the same moment. When do they come again? The highest column shows the load on the server.',
        markup: `<div class="demo-controls"><label>Pause <select class="cj-s"><option value="0">exactly 1000 ms</option><option value="1">1000 ms, plus or minus 10 %</option><option value="2">random between 0 and 1000 ms</option></select></label><button type="button" class="cj-b">Again</button></div><div class="demo-stage"><div class="cj-c" aria-hidden="true"></div></div><p class="demo-readout cj-r" aria-live="polite"></p>`,
        css: `.cj-c{display:flex;align-items:flex-end;gap:2px;height:110px;border-bottom:1px solid var(--line)}.cj-c span{flex:1;background:var(--accent);min-height:1px}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() { const v = +$('.cj-s').value, b = Array(24).fill(0); for (let i = 0; i < 200; i++) { const t = v === 0 ? 1000 : v === 1 ? 900 + Math.random() * 200 : Math.random() * 1000; b[Math.min(23, Math.floor(t / 50))]++; } const m = Math.max(...b); $('.cj-c').replaceChildren(...b.map(x => { const s = document.createElement('span'); s.style.height = x / 2 + '%'; return s; })); G.put($('.cj-r'), 'Up to ' + m + ' requests in the same 50 milliseconds.'); }
          $('.cj-s').addEventListener('change', run); $('.cj-b').addEventListener('click', run); run();
        },
        read: 'Only the third way really spreads the crowd.'
      },
      {
        title: 'Again or not?',
        intro: 'What do you do with this error?',
        markup: `<div class="demo-stage"><b class="rn-q"></b></div><div class="demo-controls"><button type="button" data-a="y">Try again</button><button type="button" data-a="n">Do not</button><button type="button" data-a="k">Only with a key</button><button type="button" class="rn-n">Next</button></div><p class="demo-readout rn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Loading a list: 503', 'y', 'The server is overloaded, and reading is harmless.'], ['Sending a form: 422, email is missing', 'n', 'The same data will be wrong again.'], ['Placing an order: connection lost', 'k', 'Perhaps the order already exists. The key protects against a second one.'], ['Loading a list: 401', 'n', 'Log in first.'], ['Loading a list: 429 with Retry-After: 5', 'y', 'After five seconds, as the server wants it.']]; let at = 0;
          function draw() { G.put($('.rn-q'), Q[at][0]); G.put($('.rn-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.rn-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.rn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two questions: can it pass by itself? And is it harmless to do it twice?'
      }
    ],
    prereqs: [['async-js', '`await`, `try` and `catch`'], ['cancellation-abort-backpressure', '`AbortController` and its signal'], ['promise-all-allsettled-polyfills', 'how promises fail']],
    related: ['cancellation-abort-backpressure', 'async-js', 'promise-all-allsettled-polyfills', 'realtime-polling-sse-ws', 'concurrency-promise-pool'],
    staff: [
      'Give tries a budget, for example one repeated request for ten normal ones.',
      'Report the number of tries: a growing share is an early warning.',
      'A circuit breaker saves everybody the waiting when a service is really down.',
      'Say what is safe: after a lost answer the page does not know what happened.'
    ],
    sources: [
      ['AWS Architecture Blog: Exponential Backoff And Jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/'],
      ['RFC 9110: Idempotent methods', 'https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods'],
      ['RFC 9110: Retry-After', 'https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['MDN: Window.setTimeout(), maximum delay', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#maximum_delay_value'],
      ['IETF draft: The Idempotency-Key HTTP Header Field', 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/'],
      ['Google SRE Book: Handling Overload', 'https://sre.google/sre-book/handling-overload/']
    ],
    portal: {
      good: ['A loop counts tries; the pause is `random() * min(max, base * 2 ** (attempt - 1))` (full jitter). Without jitter all clients come back at the same moment.', 'Only errors that pass: network, 429, 502, 503, 504, with `Retry-After`; one idempotency key per order, made before the first try; the pause listens to the `AbortSignal`.'],
      code: { lang: 'js', tags: ['async', 'reliability', 'networking'], src: "async function retry(task, { tries = 4, base = 500, max = 8000, shouldRetry, signal }) {\n  for (let attempt = 1; ; attempt++) {\n    signal?.throwIfAborted();\n    try {\n      return await task(attempt);\n    } catch (error) {\n      signal?.throwIfAborted();\n      if (attempt >= tries || !shouldRetry(error)) throw error;\n      const limit = Math.min(max, base * 2 ** (attempt - 1));\n      await sleep(Math.random() * limit, signal);      // the pause can be cancelled\n    }\n  }\n}" }
    }
  });
})();
