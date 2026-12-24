(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Time scale of the drawings: 1000 ms is 500 units, starting at x = 180.
  const X = ms => 180 + ms / 2;
  const bar = (y, from, ms, c, label) => `<rect class="${c}" x="${X(from)}" y="${y}" width="${ms / 2}" height="26" rx="4"/>${T(X(from) + ms / 4, y + 18, label, 'd-small d-text d-mid')}`;
  const axis = y => L(`M180 ${y} H680`) + [0, 200, 300, 500, 1000].map(t => `${L(`M${X(t)} ${y - 4} V${y + 4}`)}${T(X(t), y + 22, t + ' ms', 'd-dim d-mid d-small')}`).join('');
  // One stepper frame: the running code, the two queues and the console.
  const fr = (stack, micro, task, out) => `${[['running now', stack, 'f-yellow'], ['microtask queue', micro, 'f-purple'], ['task queue', task, 'f-blue']].map(([n, v, c], i) => `${T(125 + i * 235, 22, n, 'd-dim d-mid')}${B(15 + i * 235, 32, 220, 54, v ? c : 'f-none', [v || 'empty', v ? M : 'd-dim'])}`).join('')}
    ${T(15, 116, 'console', 'd-dim')}${B(15, 124, 690, 44, 'f-grey', [out || '(nothing yet)', out ? M : 'd-dim'])}`;

  registerGuide('async-js', {
    schema: 2,
    id: 'async-js', track: 'web', order: 10, level: 'Easy',
    title: 'Asynchronous JavaScript: callbacks, promises, async/await and fetch',
    concepts: ['async', 'promises', 'fetch', 'errors'],
    verified: '2026-12-24',
    goal: 'Mara takes a small boat out of Porthwen harbour, and before she does, she looks at a web page with the tide times. The page asks a server for the tides, the weather and the harbour notices. Answers take time, and sometimes they do not come at all. By the end of this guide you will know how JavaScript waits without stopping, how to write it clearly, and how to stop an error from leaving Mara with an empty page.',
    question: ['Asynchronous JavaScript: callbacks, promises, async/await and fetch.'],
    ask: [
      'Why does JavaScript **not wait** for a slow answer, and what are **callbacks**?',
      'What is a **promise**, and what do `then`, `catch` and `finally` do?',
      'How do `async`/`await` and **error handling** work with `fetch`?',
      'What is the difference between running requests **one after another** and **at the same time**, and what is a **microtask**?'
    ],
    plain: 'Some work takes a while, such as asking a server for data. How does a web page carry on in the meantime, and how does your code get the answer later?',
    expects: [
      'That you can say why JavaScript does not stop and wait, and what that means for the order of your lines.',
      'That you know the **three states** of a promise and what `then`, `catch` and `finally` receive.',
      'That you know `fetch` does **not** reject for a 404 or 500, and that you check `response.ok`.',
      'That you run **independent** requests together, and choose between `Promise.all` and `allSettled` on purpose.',
      'That you can predict the order of a few lines with a timer and a promise.'
    ],
    words: [
      ['Synchronous', 'One line finishes before the next one starts.'],
      ['Asynchronous', 'The work is started now and finishes later. The next line does not wait for it.'],
      ['Thread', 'One line of work. Your page code runs on one, the main thread.'],
      ['Callback', 'A function that you hand over, to be called later.'],
      ['Promise', 'An object that stands for a result that is not there yet.'],
      ['Pending', 'The first state of a promise: no result yet.'],
      ['Fulfilled', 'The promise has a value.'],
      ['Rejected', 'The promise has failed and has a reason, usually an error.'],
      ['Settled', 'Fulfilled or rejected. A settled promise never changes again.'],
      ['Request', 'A message that asks a server for something.'],
      ['Status code', 'A number in the answer of a server, such as 200 for success or 404 for "not found".'],
      ['JSON', 'A text format for data, which looks like JavaScript objects.'],
      ['Event loop', 'The part of the browser that picks the next piece of code when the current one has finished.'],
      ['Microtask', 'A small job, such as the code after a promise, that runs as soon as the current code ends.']
    ],
    prereqs: [['js-basics', 'functions, variables and `try`/`catch`'], ['dom-events', 'how code runs later when something happens'], ['html-basics', 'a page and its script']],
    analogy: {
      title: 'the harbour café',
      paras: [
        'Mara orders soup at the harbour café. She does not stand at the counter until it is ready. The owner gives her a small **ticket**, and she goes to check her ropes. The ticket is not soup. It is the promise of soup. In time, one of two things happens: her number is called and she collects the soup, or she hears that the soup is finished for today.',
        'In the meantime the owner serves other people, because one person works the counter. He handles one customer at a time, completely, and only then takes the next. That is how JavaScript works: one thing at a time, and no standing still while something cooks. A promise is the ticket.'
      ]
    },
    figures: [
      {
        id: 'waterfall', viewBox: '0 0 720 270', title: 'One after another, or all at once',
        desc: 'Two rows of bars on a time scale. In the first row the three requests run one after another: tides 300 milliseconds, then weather 500 milliseconds, then notices 200 milliseconds, ending at 1000 milliseconds. In the second the three start together and the last one, weather, ends at 500 milliseconds.',
        caption: 'Drawn to scale. Waiting one after another costs the **sum** of the times. Starting together costs the **longest** one.',
        svg: `${T(12, 24, 'one after another', 'd-bold')}${bar(34, 0, 300, 'f-blue', 'tides 300')}${bar(34, 300, 500, 'f-orange', 'weather 500')}${bar(34, 800, 200, 'f-green', 'notices 200')}${T(X(1000), 24, 'done at 1000 ms', 'd-warn d-end')}
          ${T(12, 104, 'at the same time', 'd-bold')}${bar(114, 0, 300, 'f-blue', 'tides 300')}${bar(146, 0, 500, 'f-orange', 'weather 500')}${bar(178, 0, 200, 'f-green', 'notices 200')}${T(X(500) + 10, 164, 'done at 500 ms', 'd-good')}
          ${axis(230)}`
      },
      {
        id: 'states', viewBox: '0 0 720 210', title: 'The life of a promise',
        desc: 'A promise starts as pending. It can move to fulfilled, which carries a value and runs the then handlers, or to rejected, which carries a reason and runs the catch handlers. It moves only once. The finally handler runs in both cases.',
        caption: 'A promise settles **once**. After that it keeps its result for good.',
        svg: `${B(20, 70, 170, 70, 'f-yellow', ['pending', 'd-bold'], ['no result yet', S])}
          ${A('M190 90 L310 50', '-good')}${A('M190 120 L310 160', '-bad')}
          ${B(316, 16, 180, 70, 'f-green', ['fulfilled', 'd-bold'], ['has a value', S])}${B(316, 126, 180, 70, 'f-red', ['rejected', 'd-bold'], ['has a reason', S])}
          ${A('M496 51 H544', '-good')}${A('M496 161 H544', '-bad')}
          ${B(550, 26, 156, 50, 'f-grey', ['then(…)', M])}${B(550, 136, 156, 50, 'f-grey', ['catch(…)', M])}${T(628, 112, 'finally: both', 'd-dim d-mid')}`
      },
      {
        id: 'fetch', viewBox: '0 0 720 250', title: 'Three things that can happen to a fetch',
        desc: 'Three rows. The server answers 200: the promise is fulfilled and response.ok is true. The server answers 404: the promise is also fulfilled, but response.ok is false. No answer comes because the network is down or the time limit passes: the promise is rejected.',
        caption: 'A 404 is an **answer**, so the promise is fulfilled. Only when **no** usable answer comes is it rejected.',
        svg: `${[['server answers 200', 'fulfilled', 'response.ok is true', 'f-green'], ['server answers 404', 'fulfilled', 'response.ok is false', 'f-orange'], ['no network, or too slow', 'rejected', 'an error is thrown', 'f-red']].map(([a, b, c, k], i) => { const y = 14 + i * 78; return `${B(12, y, 240, 60, 'f-grey', [a])}${A(`M252 ${y + 30} H296`)}${B(302, y, 170, 60, k, [b, 'd-bold'])}${A(`M472 ${y + 30} H516`)}${B(522, y, 186, 60, k, [c, 'd-small d-text'])}`; }).join('')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 290', title: 'The event loop picks the next job',
        desc: 'At the top, the code that is running now. When it ends, the event loop first runs every job in the microtask queue, which holds promise handlers and the code after await. Only when that queue is empty does it take one task from the task queue, such as a timer callback or a click. Then it looks at the microtasks again.',
        caption: 'All **microtasks** come first. Then **one** task. Then the microtasks again.',
        svg: `${B(210, 12, 300, 50, 'f-yellow', ['code running now', 'd-bold'])}${A('M360 62 V92', '-good')}
          ${B(110, 98, 500, 66, 'f-purple', ['1. microtask queue: run all of them', 'd-bold'], ['then, catch, finally, code after await', S])}${A('M360 164 V196', '-good')}
          ${B(110, 202, 500, 66, 'f-blue', ['2. task queue: run one', 'd-bold'], ['timers, clicks, messages', S])}
          ${A('M610 235 H660 V130 H618', '-good')}${T(668, 186, 'again', 'd-dim')}`
      },
      {
        id: 'combine', viewBox: '0 0 720 270', title: 'The notices request fails after 200 ms',
        desc: 'A time scale from 0 to 1000 milliseconds. Notices fail at 200, tides arrive at 300, weather at 500. Promise.all rejects at 200 and gives none of the results, although the other two requests carry on. Promise.allSettled waits until 500 and gives all three outcomes: two values and one reason.',
        caption: 'Drawn to scale. `all` gives up at the **first** failure. `allSettled` waits and tells you **everything**.',
        svg: `${bar(20, 0, 300, 'f-blue', 'tides 300')}${bar(52, 0, 500, 'f-orange', 'weather 500')}${bar(84, 0, 200, 'f-red', 'notices fail')}
          ${L('M280 114 V224', ' d-dash')}${L('M430 114 V224', ' d-dash')}
          ${T(12, 146, 'Promise.all', M)}${B(280, 132, 130, 28, 'f-red', ['rejects at 200', 'd-small d-text'])}
          ${T(12, 176, 'allSettled', M)}${B(430, 164, 240, 28, 'f-green', ['at 500: 2 values, 1 error', 'd-small d-text'])}
          ${axis(224)}`
      }
    ],
    steppers: [{
      id: 'order', viewBox: '0 0 720 184', title: 'Which line prints first?',
      desc: 'Seven frames showing the running code, the microtask queue, the task queue and the console for four lines: a log, a timer with zero delay, a then on a resolved promise, and a second log. The console shows asking, done, promise, timer, in this order.',
      svg: `<g class="step-frame" data-caption="Step 1: the first line runs at once and prints asking.">${fr('log("asking")', '', '', 'asking')}</g>
        <g class="step-frame" data-caption="Step 2: setTimeout hands the function to the browser with a delay of 0. When the time is up, the function joins the task queue. It does not run yet.">${fr('setTimeout(…, 0)', '', 'log("timer")', 'asking')}</g>
        <g class="step-frame" data-caption="Step 3: then is called on a promise that is already fulfilled. The function joins the microtask queue. It does not run yet either.">${fr('….then(…)', 'log("promise")', 'log("timer")', 'asking')}</g>
        <g class="step-frame" data-caption="Step 4: the last line runs and prints done. Both waiting functions are still in their queues.">${fr('log("done")', 'log("promise")', 'log("timer")', 'asking, done')}</g>
        <g class="step-frame" data-caption="Step 5: the code has ended. The event loop takes the microtasks first, so promise is printed.">${fr('log("promise")', '', 'log("timer")', 'asking, done, promise')}</g>
        <g class="step-frame" data-caption="Step 6: the microtask queue is empty. Now one task is taken from the task queue, and timer is printed.">${fr('log("timer")', '', '', 'asking, done, promise, timer')}</g>
        <g class="step-frame" data-caption="Step 7: nothing is left. The order was asking, done, promise, timer, although the timer had a delay of 0.">${fr('', '', '', 'asking, done, promise, timer')}</g>`
    }],
    bigPicture: [
      'Your page code runs on **one** thread. While it runs, the browser cannot react to a click or redraw the screen. So if a line stopped and waited half a second for a server, the whole page would freeze for half a second.',
      'JavaScript avoids this. It **starts** the slow work, hands over a function that says what to do with the result, and moves on. The browser does the waiting. When the result is ready, your function is run, as soon as the code that is running has ended.',
      { figure: 'loop' },
      'Everything in this guide is a different way to write "what to do later": first callbacks, then promises, then `async` and `await`, which are promises with a friendlier look.'
    ],
    stepsIntro: ['Mara\'s page needs three things from the server: the **tides**, which take 300 ms, the **weather**, 500 ms, and the harbour **notices**, 200 ms. The tides today are high at 06:12 (4.8 m), low at 12:25 (1.1 m) and high again at 18:36 (4.9 m). The times of 300, 500 and 200 ms are chosen for the example. We build the page in seven steps.'],
    steps: [
      {
        title: 'see that JavaScript does not wait',
        body: [
          'Try this: write `setTimeout(() => console.log(\'tides\'), 300)` and on the next line `console.log(\'page is ready\')`. The second message appears first. `setTimeout` does not pause your code. It asks the browser to run your function after at least 300 ms and returns at once.',
          '"At least" matters. If the thread is busy when the time is up, your function waits longer. A timer is a lower limit and not a promise of an exact moment.',
          'This has one large consequence. You cannot **return** a result that arrives later. A function that starts a request has already finished when the answer comes. The answer must be passed to a function, or wrapped in a promise.',
          'The same is true for a click. A click listener is code that you hand over now and that runs later, when somebody clicks. You have already written asynchronous code if you have used `addEventListener`. The new part is that the result of the work must travel along with the function.'
        ]
      },
      {
        title: 'pass a function to be called later',
        body: [
          'The oldest way is the **callback**: you give the slow function a second function, and it calls that one with the result. A common convention is that the first argument is an error, or `null` if all went well.',
          'For one request this is fine. For three in a row, each callback holds the next request, and the code slides to the right. Each level must also check for its own error, and it is easy to forget one.',
          'You will still meet callbacks, for example in events and timers. For data that arrives once, promises are now the normal choice, and `fetch` gives you one.',
          'There is one more weakness. You give your function to somebody else and trust it to call it exactly once. A badly written library might call it twice, or never. A promise cannot do that: it settles once, and it keeps the result even if you attach your function later.'
        ]
      },
      {
        title: 'hold the result as a promise',
        body: [
          'A function that gives back a **promise** returns at once, with an object that says "a result will follow". You attach what should happen next.',
          { figure: 'states' },
          '`promise.then(fn)` runs `fn` with the value when the promise is fulfilled. `catch(fn)` runs `fn` with the reason when it is rejected. `finally(fn)` runs in both cases and receives nothing. Use it to hide a "loading" message.',
          'Each of the three returns a **new** promise, so you can chain them. What your `then` or `catch` function returns becomes the value for the next step. `finally` passes the old value on. If it returns another promise, the chain waits for that one. If it throws, the chain jumps to the next `catch`.',
          'A common slip: inside `then` you start a second request and forget `return`. The next step then runs before the answer is there, and gets `undefined`.',
          'You can make a promise yourself with `new Promise((resolve, reject) => { … })`. The function inside runs **at once**. It starts the work and later calls `resolve(value)` or `reject(error)`. You need this mostly to wrap old callback code, such as a timer. `fetch` already gives you a promise, so do not wrap it again.'
        ]
      },
      {
        title: 'write it with async and await',
        body: [
          'Put `async` before a function, and you may use `await` inside it. `await promise` pauses **this function** until the promise settles, and gives you the value. The rest of the page goes on: clicks still work, and other code runs.',
          { table: { title: 'The same thing, in two styles', head: ['Task', 'With then', 'With await'], rows: [['get the value', '`p.then(v => use(v))`', '`const v = await p; use(v);`'], ['handle an error', '`p.catch(e => show(e))`', '`try { await p } catch (e) { show(e) }`'], ['always tidy up', '`p.finally(stop)`', '`try { await p } finally { stop() }`']] } },
          'With `await`, an error looks like any other error. A rejected promise makes the `await` line **throw**, so the `try` and `catch` you know from ordinary code work. And the other way round: if code inside an `async` function throws, the function\'s promise is rejected, and the caller sees it.',
          'An `async` function **always** returns a promise, even if you write `return 3`. So the caller must `await` it too. Forgetting this is the most common mistake: you get the promise itself, and `tides.length` is `undefined`.',
          'Outside a function, `await` works at the top level of a **module** (`<script type="module">`). In a classic script it is a syntax error.'
        ]
      },
      {
        title: 'ask the server and check the answer',
        body: [
          '`fetch(url)` returns a promise for a **response**. The response arrives when the server has sent the status and headers. The body may still be on its way, so reading it is a second wait: `await response.json()`.',
          { figure: 'fetch' },
          'This surprises everybody once. If the server answers 404 or 500, `fetch` does **not** reject. You got an answer, only an unwelcome one. So check `response.ok`, which is true for status codes 200 to 299, and throw your own error when it is false.',
          'Without the check, the page tries to read a "not found" page as JSON and fails with a confusing message about an unexpected character.',
          'There is also the request that simply hangs. Give `fetch` a time limit with `signal: AbortSignal.timeout(5000)`. After 5 seconds the promise rejects with an error whose `name` is `TimeoutError`.',
          'So one request can fail in several ways. The name of the error tells you which one, and each deserves its own words on Mara\'s screen.',
          { table: { title: 'How a request can fail', head: ['What happened', 'What you get', 'What to say'], rows: [['No network, or a blocked request', '`fetch` rejects with a `TypeError`', 'check your connection'], ['The time limit passed', 'rejects with `TimeoutError`', 'the server is slow, try again'], ['You cancelled it yourself', 'rejects with `AbortError`', 'nothing: you asked for it'], ['Status 404 or 500', 'fulfilled, `ok` is false', 'this information is not available'], ['The body is not JSON', '`response.json()` rejects with a `SyntaxError`', 'something is wrong on the server']] } },
          { callout: { kind: 'version', paras: ['`AbortSignal.timeout()` is in all major browsers and counts as "widely available" since October 2026, according to the web platform status data.'] } }
        ]
      },
      {
        title: 'run independent requests together',
        body: [
          'The three requests do not depend on each other. Waiting for one before starting the next is called a **waterfall**, and it costs time for nothing.',
          { figure: 'waterfall' },
          'Start all three first, then wait: `const [tides, weather, notices] = await Promise.all([getTides(), getWeather(), getNotices()])`. The results come back in the order of your list, not in the order of arrival.',
          '`Promise.all` rejects as soon as **one** promise rejects, and you get none of the other values. The other requests are not stopped; their answers are simply not used.',
          'There is a trap with the order of starting. `const a = await getTides(); const b = await getWeather();` starts the second request only after the first has finished. `const a = getTides(); const b = getWeather();` starts both at once, and you `await` them afterwards. If you do this by hand, though, a failure of `b` while you still wait for `a` is reported as unhandled. `Promise.all` avoids that.',
          { figure: 'combine' },
          '`Promise.allSettled` never rejects. It waits for all and gives back a list of `{ status: \'fulfilled\', value }` or `{ status: \'rejected\', reason }`. For Mara this is right: a missing notice board must not hide the tide times.',
          'Some steps **do** depend on each other, such as asking which harbour she chose and then its tides. Those really must run one after another.'
        ]
      },
      {
        title: 'know the order: tasks and microtasks',
        body: [
          { stepper: 'order' },
          'The **event loop** decides what runs next. It waits until the running code has ended. Then it runs **all** microtasks, including new ones that these add. Then it takes **one** task, such as a timer or a click, and looks at the microtasks again.',
          'Promise handlers, and the code after an `await`, are microtasks. So they run before a timer, even a timer with 0 ms delay.',
          'Take an `async` function that logs `B`, then does `await null`, then logs `D`. Call it between two logs, `A` and `C`. The result is A, B, C, D. The function runs like normal code up to its first `await`. Then it steps aside, the caller goes on, and the rest runs as a microtask.',
          'The browser can redraw the screen between tasks, but not in the middle of them, and not between microtasks. So a long task, or a very long row of microtasks, keeps the old picture on the screen.',
          'One warning follows. A chain of microtasks that never ends keeps the loop from ever taking a task. The page stops responding, although no single step is slow.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The rules for Mara\'s page' },
      { ordered: ['Show "loading" before you ask, and remove it in `finally`.', 'Check `response.ok` after every `fetch`.', 'Give every request a time limit.', 'Start independent requests together.', 'Decide what the page shows if one of them fails.', 'Never leave a promise without someone to catch its error.'] },
      'The last rule matters because a rejected promise that nobody handles shows up only in the console as "Uncaught (in promise)". Mara sees a page that keeps loading and does not know why.'
    ],
    staffIntro: 'A stronger answer adds four points about what happens when the network is slow or the user is faster than the server.',
    staffPoints: [
      { title: 'Cancel what nobody needs', body: [
        'If Mara switches to another harbour while the first request is still out, the old answer may arrive after the new one and overwrite it. An `AbortController` lets you cancel the old request before you start the next.',
        { callout: { kind: 'staff', paras: ['To cancel by hand **and** have a time limit, combine two signals with `AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])`. Cancelling then gives an `AbortError`, and the time limit gives a `TimeoutError`, so you can tell them apart.'] } }
      ] },
      { title: 'Not every error should be tried again', body: [
        'A lost connection may be gone in a second. A 404 will still be a 404. So a retry should look at the error, wait a little longer each time, and stop after a few tries.',
        'Do not repeat a request that changes something, such as booking a mooring, unless the server can tell that it is the same request.'
      ] },
      { title: 'Too many at once', body: [
        'Three requests together are fine. Five hundred are not: the browser and the server queue them, and some will run out of time. Run them in small groups, or keep a fixed number going.',
        'This is a good moment to ask whether one request could bring all the data. The page would then wait once, and there would be one set of errors to handle.'
      ] },
      { title: 'Say what the user sees', body: [
        'For each request decide on four states: loading, data, empty and error. A page that only handles the first two looks broken on a bad day.',
        'For tide times, old data without a label is dangerous. If you show a saved copy, say when it was fetched. If the tides cannot be loaded at all, say so plainly, and never leave the numbers of yesterday standing there.'
      ] }
    ],
    walks: [
      { label: 'old-style.js: callbacks', lang: 'js',
        code: `// old-style.js: a callback receives the result later
function loadTides(callback) {
  setTimeout(() => callback(null, ['06:12 high 4.8 m']), 300);
}

function loadWeather(callback) {
  setTimeout(() => callback(null, 'light wind'), 500);
}

loadTides((error, tides) => {
  if (error) return console.log('no tides');
  loadWeather((error2, weather) => {
    if (error2) return console.log('no weather');
    console.log(tides[0] + ', ' + weather);
  });
});`,
        notes: [
          '`loadTides` returns at once. The tides reach us only as an argument of the callback.',
          'The weather is asked for inside the first callback, so the two waits add up to 800 ms.',
          'Every level has its own error check. Forget one and the error is lost.'
        ] },
      { label: 'get-json.js: one helper for every request', lang: 'js',
        code: `// get-json.js: fetch, check, read
async function getJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) {
    throw new Error(\`\${url} answered \${response.status}\`);
  }
  return response.json();
}`,
        notes: [
          'The first `await` waits for the status and headers. `response.json()` waits for the body and turns it into objects.',
          '`return response.json()` hands back a promise, and the caller waits for it.',
          'The same time limit covers reading the body too.',
          'A 404 becomes an error with the address and the number, which is easy to find in a log.'
        ] },
      { label: 'harbour.js: the page, with all three requests', lang: 'js',
        code: `// harbour.js: ask together, show what arrived
const show = (id, text) => {
  document.querySelector(id).textContent = text;
};

async function showHarbour() {
  show('#status', 'Loading…');
  try {
    const [tides, weather, notices] = await Promise.allSettled([
      getJson('/api/tides'),
      getJson('/api/weather'),
      getJson('/api/notices')
    ]);

    show('#tides', tides.status === 'fulfilled'
      ? tides.value.join(', ')
      : 'Tide times are not available. Do not guess them.');
    show('#weather', weather.status === 'fulfilled'
      ? weather.value.text : 'No weather report.');
    show('#notices', notices.status === 'fulfilled'
      ? notices.value.join(', ') : 'Notices could not be loaded.');
  } finally {
    show('#status', '');
  }
}

showHarbour();`,
        notes: [
          'All three requests start before the first `await` has to wait, so the page is ready after about 500 ms instead of 1000.',
          'Each part has its own message. A failed notice board leaves the tides on the screen.',
          '`textContent` keeps text from the server from being read as HTML.',
          '`finally` removes "Loading…" whatever happens.'
        ] },
      { label: 'order.js: which line comes first', lang: 'js',
        code: `// order.js
console.log('asking');
setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
console.log('done');

// Output:
// asking
// done
// promise
// timer`,
        notes: [
          '`Promise.resolve()` makes a promise that is already fulfilled. Its `then` still waits for the current code to end.',
          '`setTimeout` with 0 does not mean "now". It means "as a new task, soon".'
        ] }
    ],
    demos: [
      {
        title: 'One after another, or together',
        intro: 'The three requests are imitated with timers: tides 300 ms, weather 500 ms, notices 200 ms. Choose how the page asks, and make one of them fail.',
        markup: `<div class="demo-controls"><label>The page asks <select class="rq-mode"><option value="seq">one after another</option><option value="all">together with Promise.all</option><option value="settled">together with allSettled</option></select></label><label>What fails <select class="rq-fail"><option value="">nothing</option><option value="tides">tides</option><option value="notices">notices</option></select></label><button type="button" class="rq-go">Ask the server</button></div>
          <div class="demo-stage"><ol class="rq-log"></ol><p class="rq-page"></p></div><p class="demo-readout rq-read" aria-live="polite"></p>`,
        css: '.rq-log{margin:0;padding-left:1.4em;min-height:5em}.rq-log .is-bad{color:#f87171}:root[data-theme="light"] .rq-log .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = $('.rq-log');
          const jobs = { tides: 300, weather: 500, notices: 200 }, names = Object.keys(jobs);
          let run = 0;
          function ask(name, startedAt, fail, mine) {
            const at = startedAt + jobs[name];
            return new Promise((resolve, reject) => setTimeout(() => {
              if (mine !== run) return;
              const bad = fail === name;
              list.appendChild(G.el('li', { class: bad ? 'is-bad' : null }, at + ' ms: ' + name + (bad ? ' failed' : ' arrived')));
              if (bad) reject(name); else resolve(name);
            }, jobs[name]));
          }
          async function go() {
            const mine = ++run, mode = $('.rq-mode').value, fail = $('.rq-fail').value;
            const show = (page, read) => { if (mine !== run) return; G.put($('.rq-page'), page); G.put($('.rq-read'), read); };
            G.clear(list); show('Loading…', 'Waiting.');
            if (mode === 'seq') {
              let t = 0;
              try {
                for (const n of names) { await ask(n, t, fail, mine); t += jobs[n]; }
                show('Page shows: tides, weather, notices.', 'Done after 1000 ms, the sum of the three times.');
              } catch (n) {
                const skipped = names.slice(names.indexOf(n) + 1);
                show('Page shows: an error.', 'The ' + n + ' request failed after ' + (t + jobs[n]) + ' ms.' + (skipped.length ? ' Never asked: ' + skipped.join(', ') + '.' : ' The two earlier answers are lost to the page.'));
              }
              return;
            }
            const all = names.map(n => ask(n, 0, fail, mine));
            if (mode === 'all') {
              try { await Promise.all(all); show('Page shows: tides, weather, notices.', 'Done after 500 ms, the longest of the three times.'); }
              catch (n) { show('Page shows: an error.', 'Promise.all rejected after ' + jobs[n] + ' ms. The other requests carry on, but the page does not use them.'); }
              return;
            }
            const results = await Promise.allSettled(all);
            const ok = names.filter((n, i) => results[i].status === 'fulfilled');
            show('Page shows: ' + ok.join(', ') + (fail ? ' and "' + fail + ' not available".' : '.'), 'Done after 500 ms. ' + ok.length + ' of 3 arrived.');
          }
          $('.rq-go').addEventListener('click', go);
          const reset = () => { run++; G.clear(list); G.clear($('.rq-page')); G.put($('.rq-read'), 'Press "Ask the server".'); };
          $('.rq-mode').addEventListener('change', reset); $('.rq-fail').addEventListener('change', reset);
          reset();
        },
        read: 'With nothing failing, one after another takes 1000 ms and both ways of starting together take 500 ms. Make notices fail: one after another loses everything at 1000 ms, `Promise.all` gives up at 200 ms, and `allSettled` still shows tides and weather. Make tides fail with "one after another" and the other two are never asked.'
      },
      {
        title: 'Guess the order, then run it',
        intro: 'Pick a small program, write down the order you expect, and run it. The lines below come from your own browser.',
        markup: `<div class="demo-controls"><label>Program <select class="od-kind"><option value="timer">timer and promise</option><option value="fn">an async function</option><option value="chain">two chains</option></select></label><button type="button" class="od-run">Run</button></div>
          <div class="demo-stage"><code class="od-code"></code><ol class="od-out"></ol></div><p class="demo-readout od-read" aria-live="polite"></p>`,
        css: '.od-code{display:block;white-space:pre-wrap;margin-bottom:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), out = $('.od-out');
          const programs = {
            timer: { src: "log('1');\nsetTimeout(() => log('2'), 0);\nPromise.resolve().then(() => log('3'));\nlog('4');", run(log) { log('1'); setTimeout(() => log('2'), 0); Promise.resolve().then(() => log('3')); log('4'); } },
            fn: { src: "async function ask() {\n  log('B');\n  await null;\n  log('D');\n}\nlog('A');\nask();\nlog('C');", run(log) { async function ask() { log('B'); await null; log('D'); } log('A'); ask(); log('C'); } },
            chain: { src: "log('start');\nPromise.resolve().then(() => log('a1')).then(() => log('a2'));\nPromise.resolve().then(() => log('b1')).then(() => log('b2'));\nlog('end');", run(log) { log('start'); Promise.resolve().then(() => log('a1')).then(() => log('a2')); Promise.resolve().then(() => log('b1')).then(() => log('b2')); log('end'); } }
          };
          let run = 0;
          function show() { run++; G.put($('.od-code'), programs[$('.od-kind').value].src); G.clear(out); G.put($('.od-read'), 'Not run yet.'); }
          $('.od-run').addEventListener('click', () => {
            show();
            const mine = run, got = [];
            programs[$('.od-kind').value].run(x => { if (mine !== run) return; got.push(x); out.appendChild(G.el('li', {}, x)); });
            setTimeout(() => { if (mine === run) G.put($('.od-read'), 'Order: ' + got.join(', ') + '.'); }, 30);
          });
          $('.od-kind').addEventListener('change', show);
          show();
        },
        read: 'The first program prints 1, 4, 3, 2. The second prints A, B, C, D: an async function runs at once until its first `await`. The third prints start, end, a1, b1, a2, b2, because the second step of each chain joins the queue only when the first step has run.'
      }
    ],
    mistakes: [
      { wrong: '`const tides = fetch(url); tides.length`', right: '`fetch` returns a promise. Use `await`, then read the body.' },
      { wrong: 'If `fetch` did not throw, the request worked.', right: 'A 404 or 500 is a fulfilled promise. Check `response.ok`.' },
      { wrong: '`try { return getJson(url); } catch (e) { … }` will catch the error.', right: 'Without `await` the function leaves the `try` before the promise rejects. Write `return await getJson(url)` there.' },
      { wrong: '`list.forEach(async item => await save(item))` waits for each one.', right: '`forEach` ignores the promises. Use `for…of` to go one by one, or `await Promise.all(list.map(save))`.' },
      { wrong: '`await` freezes the page until the answer comes.', right: 'It pauses only this function. Clicks and other code go on.' },
      { wrong: '`setTimeout(fn, 0)` runs `fn` straight away.', right: 'It runs as a new task, after the current code and after all microtasks.' },
      { wrong: '`Promise.all` cancels the other requests when one fails.', right: 'It only stops waiting. Use an `AbortController` to cancel them.' }
    ],
    say: [
      'JavaScript runs my page code on one thread, so slow work must not block it. I start it and give code to run later: a callback, or a then handler on a promise. A promise is pending, then fulfilled or rejected, once.',
      'async and await are a clearer way to write promises. await pauses that function, not the page. An async function always returns a promise, and errors are caught with try and catch.',
      'With fetch I check response.ok, because HTTP errors do not reject. I set a time limit with AbortSignal.timeout, and I start independent requests together. Promise.all if I need all of them, allSettled if I can show a part.',
      'On order: the current code finishes, then all microtasks such as promise handlers, then one task such as a timer.'
    ],
    follow: [
      ['What happens if a rejected promise has no handler?', 'The browser reports it in the console as an unhandled rejection, and the code that expected a value never runs. Nothing is shown to the user. So every chain needs a `catch`, or an `await` inside a `try`.'],
      ['Is `async`/`await` faster than `then`?', 'No. It is the same mechanism with a different look. The speed difference people notice comes from writing three `await`s in a row for independent work, which makes a waterfall.'],
      ['What is the difference between `Promise.race` and `Promise.any`?', '`race` settles with the first promise that settles, whether it succeeds or fails. `any` waits for the first **success**, and rejects only when all have failed.'],
      ['Can `await` block the main thread?', '`await` itself does not. But if the code after it does a long calculation, that calculation blocks, because it runs on the same thread. Heavy work belongs in a web worker.'],
      ['Why does `fetch` not reject on 404?', 'The request did work: a server was reached and it replied. Whether a status is a failure depends on your program. A 404 for "is there a notice today?" may be a normal answer.'],
      ['How do you turn a callback function into a promise?', 'I write a small function that returns `new Promise`. Inside, I call the old function, and in its callback I call `reject` if there is an error and `resolve` with the value if not. Each path must call one of the two, or the promise stays pending for ever.']
    ],
    quiz: [
      ['`console.log(\'A\'); setTimeout(() => console.log(\'B\'), 0); console.log(\'C\');` What is printed?', '**A, C, B.** The timer callback is a task and runs after the current code.'],
      ['Tides take 300 ms, weather 500 ms, notices 200 ms. How long does it take one after another, and with `Promise.all`?', '**1000 ms** and about **500 ms**.'],
      ['The server answers the tides request with 500. Does `await fetch(…)` throw?', 'No. It gives back a response with `ok` set to false. Your code must throw, or handle it.'],
      ['Notices fail after 200 ms inside `Promise.all`. What happens to the weather request?', 'It carries on and finishes, but its value is not used, because `all` has already rejected.'],
      ['`async function f() { return 4; }` What does `f()` give back?', 'A promise that is fulfilled with 4. Use `await f()` to get the number.'],
      ['A promise is already fulfilled. When does the function you give to `then` run?', 'Not at once. It is a microtask and runs after the current code has ended.'],
      ['Your time limit is 5 seconds and the server takes 8. What is the error?', 'The promise rejects with an error named `TimeoutError`.']
    ],
    takeaways: [
      'JavaScript starts slow work and runs your code for the result later.',
      'A promise is pending, then fulfilled or rejected, only once.',
      '`await` pauses one function, not the page.',
      '`fetch` rejects only when there is no answer; check `response.ok`.',
      'Set a time limit with `AbortSignal.timeout`.',
      'Start independent requests together.',
      'Use `all` when you need every result and `allSettled` when a part is useful.',
      'Current code first, then all microtasks, then one task.'
    ],
    related: ['dom-events', 'devtools', 'event-loop', 'promise-combinators', 'async-await-waterfalls'],
    staff: [
      'Cancel old requests, so that a late answer cannot overwrite a newer one.',
      'Retry only errors that can go away, and never blindly a request that changes data.',
      'Limit how many requests run at once.',
      'Design loading, data, empty and error states for every request.'
    ],
    sources: [
      ['MDN: Window: fetch()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch'],
      ['MDN: Promise', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise'],
      ['MDN: await', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await'],
      ['MDN: AbortSignal.timeout()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['MDN: Using microtasks', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['web.dev status: AbortSignal.timeout()', 'https://webstatus.dev/features/abortsignal-timeout']
    ],
    portal: {
      good: [
        'JavaScript does not block: slow work returns a promise, and `await` pauses only that function. Check `response.ok`, because `fetch` does not reject on 404.',
        'Start independent requests together with `Promise.all` or `allSettled`, give them a time limit, and remember that microtasks run before the next task.'
      ],
      code: { lang: 'js', tags: ['async', 'promises', 'fetch', 'errors'], src: "async function getJson(url) {\n  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });\n  if (!response.ok) throw new Error(`${url} answered ${response.status}`);\n  return response.json();\n}" }
    }
  });
})();
