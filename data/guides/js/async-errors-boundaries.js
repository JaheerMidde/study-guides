(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: where the error is now, what it carries, and what the report will show.
  const fr = (where, carries, report, note, k = 'd-dim') => `${T(360, 22, 'job 207: Halima presses Save', 'd-dim d-mid')}${T(120, 48, 'where the error is', 'd-bold d-mid')}${T(360, 48, 'what it carries', 'd-bold d-mid')}${T(600, 48, 'what monitoring will see', 'd-bold d-mid')}
    ${B(12, 60, 216, 92, where[0], ...where[1])}${B(252, 60, 216, 92, carries[0], ...carries[1])}${B(492, 60, 216, 92, report[0], ...report[1])}${T(360, 186, note, k + ' d-mid')}`;

  registerGuide('async-errors-boundaries', {
    schema: 2,
    id: 'async-errors-boundaries', track: 'js', order: 26, level: 'Hard',
    title: 'Errors across async boundaries: lost stack traces, swallowed failures and finally overrides',
    concepts: ['javascript', 'async', 'errors', 'observability'],
    verified: '2026-12-25',
    goal: 'A bicycle workshop\'s job tracker reported "Save failed" a dozen times a day, with a stack trace that pointed at the line that wrote "Save failed". The real cause, a conflict from the invoice service, was thrown away on the way. Photos silently failed to upload, and one error never reached the screen at all. By the end of this guide you will be able to say what a stack trace can and cannot show across `await`, `then` and timers, find every place where async code swallows an error, keep the root cause with `cause` and `AggregateError`, route errors to the right place in React, and set up reporting that tells you what actually broke.',
    question: ['Errors across async boundaries: lost stack traces, swallowed failures and finally overrides.'],
    ask: [
      'Why do stack traces get **shorter**, or lose the caller, across async boundaries?',
      'Name five places where async JavaScript **silently swallows** an error.',
      'How do a `finally` with `return` and a `return` without `await` hide the real cause?',
      'Why do React error boundaries miss `fetch` and event handler errors, and what should catch them?'
    ],
    plain: 'When something fails in code that waits, the error often arrives without the story of how it got there, or does not arrive at all. Where does the story get lost, where does the error vanish, and how do you make sure the person fixing it sees the real cause?',
    expects: [
      'That you know `error.stack` keeps callers across `await` but **not** across `then` callbacks or timers.',
      'That you can list the swallowing paths: `return` without `await`, `return` in `finally`, empty `catch`, `forEach(async)`, rewrapping without `cause`.',
      'That you wrap errors with **`{ cause }`** and group parallel failures with `AggregateError`.',
      'That you know what an error boundary catches and how to bring async errors to it.',
      'That you set up **global safety nets** and a request id that links the browser error to the server log.'
    ],
    words: [
      ['Stack trace', 'The list of function calls that led to the line where an error was created. In JavaScript it is the text in `error.stack`.'],
      ['Async boundary', 'A point where code stops and continues later: an `await`, a `then`, a timer, an event.'],
      ['Async stack trace', 'A stack trace that also lists the callers waiting on `await`. V8 adds them to `error.stack` for `await` chains.'],
      ['Swallowed error', 'An error that is caught or dropped and never reaches a handler, a log or the screen.'],
      ['`cause`', 'An option of the `Error` constructor, `new Error(msg, { cause })`, that keeps the original error inside the new one.'],
      ['`AggregateError`', 'An error that holds several errors in its `errors` list, for example from parallel uploads.'],
      ['Floating promise', 'A promise nobody awaits or catches. If it rejects, nothing handles it.'],
      ['Error boundary', 'A React component that catches errors thrown while its children render, and shows a fallback instead.'],
      ['Event handler', 'A function React calls in response to a click or a key press, outside rendering.'],
      ['Error taxonomy', 'A small fixed set of error types, such as network, HTTP, validation and abort, that code can branch on.'],
      ['Correlation id', 'A request id sent with each call and logged on both sides, so one browser error can be matched to one server log line.'],
      ['Source map', 'A file that maps minified code back to the original lines, so a stack trace from production is readable.'],
      ['Non-error throw', '`throw "text"` or `Promise.reject(404)`. Legal, but the value has no `message` and no `stack`.'],
      ['Safety net', 'A global handler, such as `window.onerror` or `unhandledrejection`, that reports what everything else missed.']
    ],
    prereqs: [['promise-internals', 'settle-once, finally rules and unhandled rejections'], ['predict-event-loop-output', 'which code runs in which task or microtask'], ['async-await-waterfalls', 'awaiting in sequence or in parallel']],
    analogy: {
      title: 'the repair ticket on the bike',
      paras: [
        'In a good workshop every bike carries a ticket. Each mechanic who touches it adds a line: "front desk: brakes rubbing", "Halima: pads worn, ordered new ones", "parts desk: pads out of stock until Friday". When the customer asks why the bike is late, the ticket tells the whole story.',
        'Things go wrong when someone copies the ticket onto a fresh card and writes only "repair delayed", or when a mechanic drops the ticket in the bin because "it will sort itself out". The customer then hears "delayed" and nothing else. The fix is to **add to the ticket instead of replacing it**, and to have one person at the counter whose job is to read every ticket that comes back.'
      ]
    },
    figures: [
      {
        id: 'stacks', viewBox: '0 0 720 204', title: 'The same failure, three ways of waiting',
        desc: 'Three columns showing what error.stack holds in Node 24. With an await chain: readInvoice, async saveJob, async onSave, so the callers are kept. With a then chain: one anonymous frame and one async line, so the callers are gone. With a timer: Timeout._onTimeout and two Node internals, so nothing of the code that set the timer.',
        caption: 'V8 keeps the callers in `error.stack` **only across `await`**. A `then` chain and a timer start a fresh stack.',
        svg: `${[['await chain', 'f-green', ['at readInvoice', 'at async saveJob', 'at async onSave'], 'callers kept'], ['then chain', 'f-red', ['at &lt;anonymous&gt;', 'at async &lt;anonymous&gt;'], 'callers gone'], ['timer', 'f-red', ['at Timeout._onTimeout', 'at listOnTimeout', 'at processTimers'], 'only Node internals']]
            .map(([t, k, lines, v], i) => { const x = 12 + i * 236; return `${T(x + 106, 28, t, 'd-title d-mid')}<rect class="${k}" x="${x}" y="42" width="212" height="104" rx="8"/>${lines.map((l, j) => T(x + 14, 72 + j * 26, l, 'd-mono d-small')).join('')}${T(x + 106, 172, v, (k === 'f-green' ? 'd-good' : 'd-bad') + ' d-mid')}`; }).join('')}
          ${T(360, 198, 'error.stack in Node 24.24.0, file paths removed', 'd-dim d-small d-mid')}`
      },
      {
        id: 'swallow', viewBox: '0 0 720 276', title: 'Five places where errors disappear',
        desc: 'Five red boxes, each with what is lost. try with return p and no await: the catch never runs. return inside finally: the thrown error is replaced by the return value. An empty catch: the error is dropped. forEach with an async callback: forEach does not wait, and failures become unhandled rejections. Rewrapping with the old message and no cause: the original stack and type are lost.',
        caption: 'Each of these passed review in the job tracker. **None** of them shows an error where you would look for one.',
        svg: `${[['try { return p }', 'catch never runs'], ['finally { return x }', 'error replaced'], ['catch {}', 'error dropped'], ['list.forEach(async …)', 'nobody waits'], ['new Error(msg + e.message)', 'stack and type gone']]
            .map(([c, v], i) => { const x = 12 + (i % 2) * 354, y = 14 + Math.floor(i / 2) * 88; return `${B(x, y, 342, 70, 'f-red', [c, M], [v, S])}`; }).join('')}
          ${B(366, 190, 342, 70, 'f-green', ['each has a fix', 'd-bold'], ['await, no return in finally, log, map', R])}`
      },
      {
        id: 'cause', viewBox: '0 0 720 250', title: 'Keep the cause, group the parallel failures',
        desc: 'Left: an error chain. Save failed for job 207, whose cause is HTTP 409 from the invoice endpoint with a request id, whose body says invoice already exists. Right: an AggregateError, 2 of 3 photos failed, with two errors in its list: timeout after 30 seconds for chain.jpg, and a non-error thrown, HTTP 413, for brake.jpg.',
        caption: 'One failure becomes a **chain** with `cause`; several parallel failures become one `AggregateError`. Monitoring can show both.',
        svg: `${T(176, 26, 'a chain, with cause', 'd-title d-mid')}${T(546, 26, 'a group, with AggregateError', 'd-title d-mid')}
          ${B(12, 40, 330, 50, 'f-orange', ['Save failed for job 207', 'd-bold'])}${A('M176 90 V106')}${B(12, 110, 330, 56, 'f-red', ['HttpError: HTTP 409', 'd-bold'], ['request id 0b90…', S])}${A('M176 166 V182')}${B(12, 186, 330, 50, 'f-grey', ['body: invoice already exists', R])}
          ${B(384, 40, 324, 50, 'f-orange', ['2 of 3 photos failed', 'd-bold'])}${A('M470 90 L470 118')}${A('M622 90 L622 118')}${B(384, 122, 156, 64, 'f-red', ['chain.jpg', M], ['timeout, 30 s', S])}${B(552, 122, 156, 64, 'f-red', ['brake.jpg', M], ['non-error: 413', S])}
          ${T(546, 214, 'front.jpg uploaded', 'd-good d-mid')}`
      },
      {
        id: 'react', viewBox: '0 0 720 256', title: 'Which React errors reach a boundary',
        desc: 'Left, caught by an error boundary: errors thrown while rendering, a rejected promise read with use, and an error thrown inside a startTransition function. Right, not caught: event handlers, setTimeout and other async callbacks, and code awaiting inside an effect. A note under the right side: put the error in state and render it, or throw it from a transition. Bottom: root options onCaughtError and onUncaughtError report both kinds.',
        caption: 'A boundary only sees errors **during rendering**, plus transitions. Everything else must be turned into state or reported elsewhere.',
        svg: `${T(176, 26, 'reaches the boundary', 'd-title d-mid')}${T(546, 26, 'does not reach it', 'd-title d-mid')}
          ${[['throw while rendering'], ['use(rejectedPromise)'], ['throw inside startTransition']].map(([t], i) => B(12, 40 + i * 52, 330, 42, 'f-green', [t, i === 1 ? M : 'd-text'])).join('')}
          ${[['onClick, onSubmit'], ['setTimeout, requestAnimationFrame'], ['await inside useEffect']].map(([t], i) => B(378, 40 + i * 52, 330, 42, 'f-red', [t])).join('')}
          ${T(543, 210, 'catch it, then setState, or use a transition', 'd-dim d-small d-mid')}
          ${B(12, 214, 330, 34, 'f-blue', ['createRoot(… { onCaughtError, onUncaughtError })', 'd-small'])}`
      },
      {
        id: 'nets', viewBox: '0 0 720 240', title: 'The safety nets and the thread that joins them',
        desc: 'Four boxes in the browser: window error event for uncaught exceptions, unhandledrejection for promises nobody handled, React root onUncaughtError, and the report helper used in catch blocks. All four send to one monitoring endpoint. Each fetch carries an x-request-id header, which the server writes into its logs, so a browser report and a server log line share the id.',
        caption: 'The nets catch what every `catch` missed; the **request id** joins the browser report to the exact server log line.',
        svg: `${[['window error', 'uncaught throws'], ['unhandledrejection', 'unhandled promises'], ['React root', 'onUncaughtError'], ['report(err)', 'from catch blocks']].map(([a, b], i) => `${B(12 + i * 176, 30, 160, 64, 'f-blue', [a, 'd-bold'], [b, S])}${A(`M${92 + i * 176} 94 L${360} 132`)}`).join('')}
          ${B(240, 136, 240, 46, 'f-green', ['one monitoring endpoint', 'd-bold'])}
          ${B(12, 186, 200, 46, 'f-grey', ['fetch + x-request-id', R])}${A('M212 209 H500')}${B(508, 186, 200, 46, 'f-grey', ['server log: same id', R])}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 200', title: 'How "invoice 409" became "Save failed"',
      desc: 'Seven frames following one error. 1: the invoice service answers 409, and getJSON throws an error with its stack. 2: saveJob returns the promise inside try without await, so its catch never sees the error. 3: onSave is a then chain, so the stack keeps only one anonymous frame. 4: the handler catches it and throws new Error with the text Save failed, without cause. 5: monitoring receives Save failed with a stack pointing at the handler. 6: Halima sees Save failed and tries again; the photos uploaded with forEach failed too, silently. 7: the fix: return await, async functions, cause, and allSettled: monitoring shows Save failed caused by HTTP 409 with a request id.',
      svg: `<g class="step-frame" data-caption="Step 1: the invoice service answers 409 Conflict, because an invoice for job 207 already exists. getJSON throws an Error whose stack starts at getJSON.">${fr(['f-red', [['getJSON()', M], ['HTTP 409', S]]], ['f-green', [['message: HTTP 409', R], ['stack: getJSON …', R]]], ['f-grey', [['nothing yet', S]]], 'the real cause, complete')}</g>
        <g class="step-frame" data-caption="Step 2: saveJob wrote try { return getJSON(…) } without await. The function returned the promise before it rejected, so its catch, which would have logged the 409 with context, never ran.">${fr(['f-yellow', [['saveJob()', M], ['try { return p }', M]]], ['f-green', [['still HTTP 409', R]]], ['f-grey', [['nothing yet', S]]], 'the catch block was skipped', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: onSave used .then() instead of await. The rejection reaches it, but a new error made in a then callback has no callers in its stack: the path back to the button is gone.">${fr(['f-yellow', [['onSave()', M], ['.then(…)', M]]], ['f-yellow', [['HTTP 409', R], ['callers lost', S]]], ['f-grey', [['nothing yet', S]]], 'then callbacks start a fresh stack', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the handler catches it and throws new Error('Save failed'). The 409, its status and its stack are dropped, because the new error was not given the old one as its cause.">${fr(['f-red', [['click handler', M], ['throw new Error', M]]], ['f-red', [['message: Save failed', R], ['no cause', S]]], ['f-grey', [['nothing yet', S]]], 'the story is replaced, not extended', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the error reaches the global handler and is reported. The report says Save failed, and its stack points at the handler line that created that message.">${fr(['f-grey', [['window error', M]]], ['f-red', [['Save failed', R]]], ['f-red', [['Save failed', 'd-bold'], ['at onSaveClick', M]]], 'a report that explains nothing', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: Halima sees Save failed and clicks again. Meanwhile the photos were uploaded with forEach(async …): forEach did not wait, and the failed upload became an unhandled rejection that nobody connected to job 207.">${fr(['f-red', [['photos', M], ['forEach(async)', M]]], ['f-red', [['upload failed', R], ['unhandled', S]]], ['f-red', [['a second report', R], ['with no link', S]]], 'two reports, no link between them', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: after the fix. saveJob uses return await, onSave is an async function, the handler throws new Error('Save failed for job 207', { cause }), and the photos use Promise.allSettled and one AggregateError. The report shows the whole chain and the request id.">${fr(['f-green', [['async all the way', 'd-text']]], ['f-green', [['Save failed for 207', R], ['cause: HTTP 409', R]]], ['f-green', [['whole chain', 'd-bold'], ['request id 0b90…', M]]], 'one report that says what broke', 'd-good')}</g>`
    }],
    bigPicture: [
      'An error in synchronous code travels up the call stack until a `catch` stops it, and its stack trace lists every function on the way. Async code breaks that picture. The code that started the work has already returned when the failure happens, so the stack at that moment is a different one, and the error travels through promises, not calls.',
      { figure: 'stacks' },
      'Three things go wrong as a result. The **stack** may not show who asked for the work. The error may be **swallowed**, because a promise had no handler or a `catch` was in the wrong place. And it may be **replaced** by a newer, vaguer error. Each has a small, mechanical fix, and together they decide whether a report says "Save failed" or "the invoice for job 207 already exists".'
    ],
    stepsIntro: ['The app is `bikes.example`, the job tracker of the Spokes &amp; Sprockets workshop. Halima, a mechanic, saves job 207, a touring bike, with three photos: `front.jpg`, `chain.jpg` and `brake.jpg`. Joel maintains the code. Every result below was run in Node 24.24.0; React\'s rules are quoted from the React documentation.'],
    steps: [
      {
        title: 'know what a stack trace can show after an await',
        body: [
          'A stack trace is a picture of the call stack at the moment the `Error` object was **created**. In V8, an error created after an `await` also lists the async functions waiting on it: `at readInvoice`, `at async saveJob`, `at async onSave`. V8 can do that cheaply because each `await` records which function will resume.',
          'A `then` callback has no such record. In Node 24 the same failure through a `then` chain produced `at <anonymous>` and one `async` line, with no `saveJob` and no `onSave`. A timer callback starts from the timer system itself: `at Timeout._onTimeout` and Node internals. So writing async code with `async` and `await` is not only style; it is what keeps the path back to the click in your reports.',
          { callout: { kind: 'version', paras: ['V8 also caps the stack at `Error.stackTraceLimit` frames, 10 by default in Node 24. Deep async chains can be cut off before the interesting frame. Raising the limit costs time on every error, so do it in development or for one investigation, not everywhere.'] } }
        ]
      },
      {
        title: 'follow one error from the service to the report',
        body: [
          { stepper: 'journey' },
          'Every step of the journey is ordinary code. The `return` without `await`, the `then` chain, the new error without `cause` and the `forEach` each looked fine in review. Together they turned a precise answer from the invoice service, "invoice already exists", into a vague report with a stack that pointed at the line that wrote "Save failed".',
          'That is the usual shape of the problem: no single bug, but a series of small losses. The next three steps fix them in the order they happen.'
        ]
      },
      {
        title: 'find the five swallowing paths',
        body: [
          { figure: 'swallow' },
          'Inside a `try`, `return p` hands the promise to the caller before it rejects, so the `catch` never runs; `return await p` waits inside the `try`. A `return` inside `finally` replaces a thrown error with the returned value, so the function "succeeds". An empty `catch {}` drops the error on purpose but usually by laziness. In Node 24 all three returned normally, or threw the raw error past the intended handler.',
          '`list.forEach(async f => …)` is the quietest. `forEach` ignores the promises its callback returns, so the caller continues at once and each failure becomes an unhandled rejection. In the measured run, the function reported "uploaded so far: 0", and a moment later two photos had uploaded and one had failed with nobody waiting. Use `for…of` with `await` for one at a time, or `Promise.all` or `allSettled` over `map` for parallel work.',
          { callout: { kind: 'warn', paras: ['ESLint\'s core rule `no-unsafe-finally` reports `return` in `finally`. With type information, typescript-eslint\'s `no-floating-promises` and `no-misused-promises` report promises nobody handles and async callbacks passed to `forEach`. These three rules find most of this step automatically.'] } }
        ]
      },
      {
        title: 'wrap errors with cause, group them with AggregateError',
        body: [
          { figure: 'cause' },
          '`new Error("Save failed: " + err.message)` keeps the text of the old error and loses everything else: its stack, its type, its status code. `new Error("Save failed for job 207", { cause: err })` adds context **and** keeps the original object. Node prints the chain with `[cause]`, and most monitoring tools show it; the new error\'s own `stack` does not include the cause, so a report must walk `cause` itself.',
          'For parallel work, `Promise.allSettled` lets every upload finish, and one `AggregateError` can carry the failures: "2 of 3 photos failed", with the timeout of `chain.jpg` and the 413 of `brake.jpg` in its `errors` list. The user can retry the two that failed instead of all three.'
        ]
      },
      {
        title: 'turn any thrown value into an Error',
        body: [
          'JavaScript lets you throw anything. `throw "quote too high"` and `Promise.reject(404)` are legal, and a caught string has no `message` and no `stack`. In Node 24, a caught string gave `typeof` `"string"` and `undefined` for both. Code that reads `err.message` then logs "undefined".',
          'Normalise once, at the edge of every `catch` that reports or wraps: if the value is an `Error`, keep it; otherwise make one and keep the original as its `cause`. `Error.isError(value)` checks this across frames and realms and exists in Node 24; `instanceof Error` is the fallback where it does not. And throw only `Error` objects yourself, which typescript-eslint\'s `only-throw-error` can enforce.'
        ]
      },
      {
        title: 'route async errors to React deliberately',
        body: [
          { figure: 'react' },
          'React\'s documentation lists what error boundaries do **not** catch: event handlers, server-side rendering, errors in the boundary itself, and asynchronous code such as `setTimeout`, with one exception: errors thrown inside a `startTransition` function **are** caught. A rejected promise read with `use()` also goes to the nearest boundary.',
          'So an `onClick` that awaits `saveJob()` and lets it throw shows nothing on screen. Either catch it and put it in state, which renders an error message with a retry button, or run the save inside `startTransition` and let the boundary show its fallback. For reporting, React 19\'s `createRoot` options `onCaughtError` and `onUncaughtError` receive errors with their component stack.'
        ]
      },
      {
        title: 'set up nets that catch what is left, and link both sides',
        body: [
          { figure: 'nets' },
          'Two browser events catch the rest. The window `error` event fires for uncaught exceptions; `unhandledrejection` fires for promises nobody handled, and the `error` event does **not** cover those. Send both, plus React\'s root callbacks and your own `report()` calls, to one place. Errors from scripts on another origin arrive as "Script error." with no details unless the script is loaded with `crossorigin` and served with CORS headers.',
          'Finally, send a request id with every call, for example an `x-request-id` header made with `crypto.randomUUID()`, keep it on the error, and log it on the server. Then "HTTP 409, request id 0b90…" in a browser report leads straight to the server log line that says why. Upload source maps to the monitoring tool, not to the public site, so production stacks are readable without publishing your source.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: an error taxonomy the UI can branch on, deciding which errors are expected, what to put in a report and what to leave out, and how to keep the fixes from eroding.',
    staffPoints: [
      { title: 'Give errors types the UI can act on', body: [
        'UI code that checks `err.message.includes("409")` breaks when a message changes. A small taxonomy at the API layer, such as network error, `HttpError` with `status` and `retryable`, validation error and abort, lets the UI decide: show "try again", ask the user to sign in, highlight a field, or say nothing because the user cancelled.',
        'Keep the set small and stable. Every new type is a branch somebody has to handle.'
      ] },
      { title: 'Decide which errors are expected', body: [
        'A 409 for "invoice already exists" is not a crash; it is an answer. Expected errors should be shown to the user with a clear next step and counted, but not paged to anyone at night. Unexpected ones, such as a `TypeError` or a 500, should reach monitoring with the full chain.',
        'An `AbortError` from a cancelled request is usually not an error at all. Filter it at the source, or reports fill up with noise every time someone navigates away.'
      ] },
      { title: 'Report enough, and nothing private', body: [
        'A useful report has the error chain, the first stack frames, the request id, the release version and the page. It does not need the response body of a payment call or the customer\'s address. Decide what may leave the browser and enforce it in the one `report()` function, not in every `catch`.',
        { callout: { kind: 'staff', paras: ['Rate-limit reports per error and per session. One bug in a loop can send thousands of identical reports, which costs money and buries the rest.'] } }
      ] },
      { title: 'Keep the fixes from eroding', body: [
        'Lint rules catch `return` in `finally`, floating promises and async `forEach` on every change. A small helper, `report(err)`, and a wrapper, `toError(value)`, make the right thing the easy thing.',
        'Then watch one number: the share of reports whose top message is generic, such as "Save failed" or "Something went wrong". If it rises, someone is replacing errors instead of extending them.'
      ] }
    ],
    walks: [
      { label: 'job-tracker.js: before, the error loses its story', lang: 'js',
        code: `// job-tracker.js (before): Spokes & Sprockets
async function saveJob(job) {
  try {
    return getJSON(\`/api/jobs/\${job.id}/invoice\`, { method: 'POST' }); // no await
  } catch (err) {
    console.error('invoice save failed', job.id, err);               // never runs
    throw err;
  }
}

function onSave(job) {
  return saveJob(job).then(r => r.invoiceId);                          // then chain
}

saveButton.addEventListener('click', async () => {
  try {
    await onSave(currentJob);
    photos.forEach(async file => { await upload(file); });             // nobody waits
    toast('Saved');
  } catch (err) {
    throw new Error('Save failed: ' + err.message);                    // no cause
  } finally {
    if (!navigator.onLine) return;                                    // swallows the throw
  }
});`,
        notes: [
          '`return getJSON(...)` inside `try` hands the promise out before it rejects, so the logging `catch` never runs. `onSave` uses `then`, so new errors made there lose the caller frames.',
          '`photos.forEach(async ...)` starts three uploads and moves on; "Saved" appears even when one fails, and the failure becomes an unhandled rejection.',
          'The handler replaces the error instead of wrapping it, and the `return` in `finally` turns even that error into a silent success whenever the browser thinks it is offline.'
        ] },
      { label: 'stacks.mjs: what error.stack holds across await, then and a timer', lang: 'js',
        code: `// stacks.mjs: the same failure, three ways of waiting. Run: node stacks.mjs
const strip = s => s.split('\\n').filter(l => /at /.test(l)).map(l => l.trim().replace(/\\(file:.*\\)/, '').replace(/file:\\S+/, '')).join(' | ');
async function readInvoice() { await null; throw new Error('invoice service 409'); }
async function saveJob() { await readInvoice(); }
async function onSave() { await saveJob(); }
try { await onSave(); } catch (e) { console.log('await chain :', strip(e.stack)); }

function readInvoiceP() { return Promise.resolve().then(() => { throw new Error('invoice service 409'); }); }
function saveJobP() { return readInvoiceP().then(x => x); }
function onSaveP() { return saveJobP().then(x => x); }
await onSaveP().catch(e => console.log('then chain  :', strip(e.stack)));

await new Promise(res => {
  function later() { setTimeout(() => { try { throw new Error('invoice service 409'); } catch (e) { console.log('timer       :', strip(e.stack)); } res(); }, 0); }
  function saveJobT() { later(); }
  saveJobT();
});
async function onSaveWrapped() { try { await saveJob(); } catch (e) { throw new Error('Save failed: ' + e.message); } }
try { await onSaveWrapped(); } catch (e) { console.log('wrapped     :', strip(e.stack)); }

// Output in Node 24.24.0 (file paths removed by strip):
// await chain : at readInvoice  | at async saveJob  | at async onSave  | at async
// then chain  : at  | at async
// timer       : at Timeout._onTimeout  | at listOnTimeout (node:internal/timers:685:17) | at process.processTimers (node:internal/timers:618:7)
// wrapped     : at onSaveWrapped  | at process.processTicksAndRejections (node:internal/process/task_queues:104:5) | at async`,
        notes: [
          'The `await` chain names every waiting function. The `then` chain names none of them: the frames are anonymous callbacks run by the microtask queue.',
          'The timer\'s stack starts in Node\'s timer code; `later` and `saveJobT` had returned long before.',
          'The wrapped error\'s stack points at `onSaveWrapped`, where it was created. The 409 and its frames are gone, which is exactly the "Save failed" report from the workshop.'
        ] },
      { label: 'swallow.mjs: each swallowing path, run', lang: 'js',
        code: `// swallow.mjs: where errors disappear. Run: node swallow.mjs
import { inspect } from 'node:util';
const fail = async msg => { await null; throw new Error(msg); };
const show = async (name, fn) => { try { console.log(name.padEnd(26), 'returned', await fn()); } catch (e) { console.log(name.padEnd(26), 'threw', e instanceof Error ? e.message : JSON.stringify(e)); } };

await show('try { return p }', async () => { try { return fail('invoice 409'); } catch { return 'handled'; } });
await show('try { return await p }', async () => { try { return await fail('invoice 409'); } catch { return 'handled'; } });
// eslint-disable-next-line no-unsafe-finally
await show('return in finally', async () => { try { await fail('invoice 409'); } finally { return 'saved'; } });
await show('empty catch', async () => { try { await fail('invoice 409'); } catch {} return 'saved'; });
await show('throw a string', async () => { try { throw 'quote too high'; } catch (e) { return [typeof e, e.message, e.stack]; } });
const uploaded = [];
await show('forEach(async)', async () => {
  ['front.jpg', 'chain.jpg', 'brake.jpg'].forEach(async f => { await null; if (f === 'chain.jpg') throw new Error('upload failed: ' + f); uploaded.push(f); });
  return 'done, uploaded so far: ' + uploaded.length;
});
process.on('unhandledRejection', e => console.log('unhandledRejection'.padEnd(26), e.message));
await new Promise(r => setTimeout(r, 10));
console.log('uploaded after a moment'.padEnd(26), uploaded.join(', '));
const e = new Error('Save failed for job 207', { cause: new Error('invoice service 409') });
console.log(inspect(e).split('\\n').filter(l => !/^\\s+at /.test(l)).join(' / '));

// Output in Node 24.24.0:
// try { return p }           threw invoice 409
// try { return await p }     returned handled
// return in finally          returned saved
// empty catch                returned saved
// throw a string             returned [ 'string', undefined, undefined ]
// forEach(async)             returned done, uploaded so far: 0
// unhandledRejection         upload failed: chain.jpg
// uploaded after a moment    front.jpg, brake.jpg
// Error: Save failed for job 207 /   [cause]: Error: invoice service 409 / }`,
        notes: [
          'The first two lines differ by one word. Without `await`, the error escapes the `try` and the "handled" path never runs.',
          '`return` in `finally` and the empty `catch` both report success for a failed save. `forEach` returned before any upload had finished, and its failure surfaced later as an unhandled rejection.',
          'The last line shows how Node prints a `cause` chain; monitoring tools do the same if you give them the original error instead of its message.'
        ] },
      { label: 'errors.mjs: wrap, group, normalise and report', lang: 'js',
        code: `// errors.mjs: one way to make, wrap and report errors in the job tracker
export class HttpError extends Error {
  constructor(res, body) {
    super(\`HTTP \${res.status} from \${new URL(res.url).pathname}\`);
    this.name = 'HttpError';
    this.status = res.status;
    this.retryable = res.status >= 500 || res.status === 429;
    this.body = body;
  }
}

export function toError(value) {                // anything can be thrown; make it an Error
  if (Error.isError?.(value) ?? value instanceof Error) return value;
  return new Error(\`Non-error thrown: \${typeof value === 'string' ? value : JSON.stringify(value)}\`, { cause: value });
}

export async function getJSON(url, init = {}) {
  const requestId = crypto.randomUUID();       // the same id goes into the server's logs
  const res = await fetch(url, { ...init, headers: { ...init.headers, 'x-request-id': requestId } });
  if (!res.ok) throw Object.assign(new HttpError(res, await res.text()), { requestId });
  return res.json();
}

export async function saveJob(job) {
  try {
    return await getJSON(\`https://bikes.example/api/jobs/\${job.id}/invoice\`, { method: 'POST' });
  } catch (err) {
    throw new Error(\`Save failed for job \${job.id}\`, { cause: toError(err) });
  }
}

export async function uploadPhotos(files, upload) {
  const results = await Promise.allSettled(files.map(f => upload(f)));
  const failed = results.flatMap((r, i) => r.status === 'rejected' ? [toError(r.reason)] : []);
  if (failed.length) throw new AggregateError(failed, \`\${failed.length} of \${files.length} photos failed\`);
  return results.map(r => r.value);
}

export function report(err, extra = {}) {      // one place that sends errors to monitoring
  const chain = [];
  for (let e = toError(err), depth = 0; e && depth < 5; e = e.cause && toError(e.cause), depth++) {
    chain.push({ name: e.name, message: e.message, status: e.status, requestId: e.requestId });
    if (e instanceof AggregateError) chain.push(...e.errors.map(x => ({ name: x.name, message: x.message })));
  }
  return { ...extra, chain, stack: toError(err).stack?.split('\\n').slice(0, 4).join('\\n') };
}`,
        notes: [
          '`HttpError` gives the UI a type, a status and a `retryable` flag to branch on; `toError` turns strings and other thrown values into errors without losing them.',
          '`saveJob` awaits inside `try`, so its `catch` runs, and wraps with `cause`. `uploadPhotos` waits for every upload and groups the failures in one `AggregateError`.',
          'Run in Node 24 with a fake `fetch` answering 409, `report` produced the chain "Save failed for job 207" then "HTTP 409 from /api/jobs/207/invoice" with its request id; the photo run gave "2 of 3 photos failed" with the timeout and "Non-error thrown: HTTP 413".'
        ] }
    ],
    demos: [
      {
        title: 'Does the catch see it?',
        intro: 'Pick a pattern. The demo runs it in your browser with a save that fails, and shows what the calling code got back, and whether anything escaped as an unhandled rejection.',
        markup: `<div class="demo-controls"><label>Pattern <select class="ae-p"></select></label><button type="button" class="ae-run">Run it</button></div>
          <div class="demo-stage"><p><code class="ae-code"></code></p><p>The caller got: <strong class="ae-out"></strong></p><p>Escaped unhandled: <strong class="ae-esc"></strong></p></div><p class="demo-readout ae-read" aria-live="polite"></p>`,
        css: '.ae-out.is-bad,.ae-esc.is-bad{color:#f87171}:root[data-theme="light"] .ae-out.is-bad,:root[data-theme="light"] .ae-esc.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fail = async msg => { await null; throw new Error(msg); };
          const patterns = [
            ['try { return p }', 'try { return save(); } catch { return "handled"; }', async () => { try { return fail('invoice 409'); } catch { return 'handled'; } }, 'The promise left the try before it rejected, so the catch never ran.'],
            ['try { return await p }', 'try { return await save(); } catch { return "handled"; }', async () => { try { return await fail('invoice 409'); } catch { return 'handled'; } }, 'await keeps the rejection inside the try, so the catch runs.'],
            ['return in finally', 'try { await save(); } finally { return "saved"; }', async () => { try { await fail('invoice 409'); } finally { return 'saved'; } }, 'The return in finally replaced the error: a failed save looks like success.'],
            ['empty catch', 'try { await save(); } catch {} return "saved";', async () => { try { await fail('invoice 409'); } catch { /* dropped */ } return 'saved'; }, 'The error was dropped without a trace.'],
            ['forEach(async)', 'files.forEach(async f => { await upload(f); }); return "done";', async () => { ['front', 'chain', 'brake'].forEach(async f => { if (f === 'chain') await fail('upload failed: chain.jpg'); }); return 'done'; }, 'forEach did not wait. The failure escaped as an unhandled rejection that nobody connects to this save.'],
            ['allSettled over map', 'const r = await Promise.allSettled(files.map(upload));', async () => { const r = await Promise.allSettled(['front', 'chain', 'brake'].map(f => f === 'chain' ? fail('upload failed: chain.jpg') : Promise.resolve(f))); const bad = r.filter(x => x.status === 'rejected'); if (bad.length) throw new AggregateError(bad.map(x => x.reason), bad.length + ' of 3 photos failed'); return 'all uploaded'; }, 'Every upload finished, and the one failure arrived as an AggregateError the caller can show and retry.']
          ];
          G.put($('.ae-p'), patterns.map((p, i) => G.el('option', { value: String(i) }, p[0])));
          let escaped = [], runId = 0;
          window.addEventListener('unhandledrejection', ev => { if (/upload failed|invoice 409/.test(String(ev.reason && ev.reason.message))) { escaped.push(ev.reason.message); ev.preventDefault(); } });
          async function run() {
            const [, code, fn, why] = patterns[Number($('.ae-p').value)], id = ++runId;
            escaped = []; G.put($('.ae-code'), code);
            let out, bad = false;
            try { out = 'returned "' + await fn() + '"'; } catch (e) { out = 'threw ' + e.name + ': ' + e.message; }
            bad = /saved|done/.test(out);
            setTimeout(() => {
              if (id !== runId) return;
              G.put($('.ae-out'), out); $('.ae-out').classList.toggle('is-bad', bad);
              G.put($('.ae-esc'), escaped.length ? escaped.join(', ') : 'nothing'); $('.ae-esc').classList.toggle('is-bad', escaped.length > 0);
              G.put($('.ae-read'), why);
            }, 60);
          }
          $('.ae-run').addEventListener('click', run); $('.ae-p').addEventListener('change', run);
          run();
        },
        read: 'Three patterns report success for a save that failed, and forEach also leaks an unhandled rejection. Only "return await" and "allSettled" give the caller the truth.'
      },
      {
        title: 'What reaches the error report?',
        intro: 'Choose how the handler passes the error on and how the code waited. The demo throws a real error in your browser and shows the report the helper from the fourth walk would build: the chain, and the first lines of the stack as your browser writes them.',
        markup: `<div class="demo-controls"><label>The handler <select class="rp-wrap"><option value="rethrow">rethrows the error as it is</option><option value="text">throws new Error("Save failed: " + err.message)</option><option value="cause">throws new Error("Save failed for job 207", { cause })</option><option value="string">throws the string "Save failed"</option></select></label><label>The save waited with <select class="rp-wait"><option value="await">await</option><option value="then">.then()</option></select></label><button type="button" class="rp-run">Throw and report</button></div>
          <div class="demo-stage"><p>Chain:</p><ol class="rp-chain"></ol><p>First stack lines:</p><div class="rp-stack" tabindex="0" role="region" aria-label="First stack lines"></div></div><p class="demo-readout rp-read" aria-live="polite"></p>`,
        css: '.rp-stack{white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:.82rem;max-height:9em;overflow:auto}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const toError = v => v instanceof Error ? v : new Error('Non-error thrown: ' + String(v), { cause: v });
          async function invoiceAwait() { await null; throw Object.assign(new Error('HTTP 409 from /api/jobs/207/invoice'), { name: 'HttpError' }); }
          async function saveAwait() { return await invoiceAwait(); }
          function saveThen() { return Promise.resolve().then(() => { throw Object.assign(new Error('HTTP 409 from /api/jobs/207/invoice'), { name: 'HttpError' }); }); }
          async function handler(wrap, wait) {
            try { if (wait === 'await') await saveAwait(); else await saveThen(); }
            catch (err) {
              if (wrap === 'rethrow') throw err;
              if (wrap === 'text') throw new Error('Save failed: ' + err.message);
              if (wrap === 'cause') throw new Error('Save failed for job 207', { cause: err });
              throw 'Save failed';
            }
          }
          async function run() {
            const wrap = $('.rp-wrap').value, wait = $('.rp-wait').value;
            try { await handler(wrap, wait); } catch (thrown) {
              const chain = [];
              for (let e = toError(thrown), d = 0; e && d < 4; e = e.cause instanceof Error ? e.cause : null, d++) chain.push(e.name + ': ' + e.message);
              G.put($('.rp-chain'), chain.map(c => G.el('li', {}, c)));
              G.put($('.rp-stack'), (toError(thrown).stack || '(no stack)').split('\n').slice(0, 5).join('\n'));
              G.put($('.rp-read'), wrap === 'cause' ? 'Both errors are in the report: the context and the real cause.' : wrap === 'text' ? 'The 409 survives only as text; its type and stack are gone, and the stack points at the handler.' : wrap === 'string' ? 'A string has no stack. The helper made an error for it, so even the stack is about the helper.' : 'The original error, with ' + (wait === 'await' ? 'its async callers in the stack.' : 'a stack that lost the callers in the then chain.'));
            }
          }
          $('.rp-run').addEventListener('click', run); $('.rp-wrap').addEventListener('change', run); $('.rp-wait').addEventListener('change', run);
          run();
        },
        read: 'Compare "rethrows" with await and with then: the message is the same, the stack is not. Then compare "Save failed: + message" with "cause": only the second keeps the HttpError in the chain.'
      }
    ],
    mistakes: [
      { wrong: 'The stack trace always shows who called the function that failed.', right: 'Across `await`, V8 keeps the callers. Across `then` callbacks and timers it does not, so write async code with `await`.' },
      { wrong: 'Inside `try`, `return p` and `return await p` are the same.', right: 'Without `await` the promise leaves the `try` before it rejects, and the `catch` never runs.' },
      { wrong: '`finally` is only cleanup; it cannot change the result.', right: 'A `return` in `finally` replaces a thrown error, and a throw in it replaces the original. Never return from `finally`.' },
      { wrong: '`files.forEach(async f => await upload(f))` uploads the files in order and waits.', right: '`forEach` ignores the returned promises. Use `for…of` with `await`, or `Promise.allSettled(files.map(upload))`.' },
      { wrong: '`new Error("Save failed: " + err.message)` keeps the original error.', right: 'It keeps only its text. Use `{ cause: err }` to keep the object, its type and its stack.' },
      { wrong: 'A React error boundary catches every error in its children.', right: 'Only errors during rendering, from `use()`, and inside `startTransition`. Event handlers and timers need state or a transition.' },
      { wrong: '`window.onerror` catches rejected promises too.', right: 'Only the `unhandledrejection` event does. Listen to both.' }
    ],
    say: [
      'A stack trace is a picture of the call stack when the Error was created. V8 adds the async callers across await, so an await chain keeps the path back to the click, but a then callback or a timer starts a fresh stack and loses it.',
      'Then I look for swallowing paths: return without await inside try, return inside finally, empty catch blocks, forEach with an async callback, and rewrapping with the old message. Each one either skips the handler, replaces the error, or drops it, and lint rules catch most of them.',
      'When I add context, I wrap with new Error and a cause, so the original type, status and stack survive, and I group parallel failures with allSettled and an AggregateError. I normalise thrown values that are not errors.',
      'In React, error boundaries only catch rendering, use and transitions, so event handler errors go into state or into startTransition. Globally I listen to error and unhandledrejection, report through one helper, and send a request id that the server logs, so a browser report leads to the server log line.'
    ],
    follow: [
      ['Why does V8 keep async callers for await but not for then?', 'An `await` suspends the async function and records exactly which function will resume, so the engine can walk those records when it builds a stack. A `then` callback is just a function in a queue; nothing records who will consume its result, so there is nothing to walk. That is also why the feature is cheap: it uses information V8 already keeps.'],
      ['Should every function catch and wrap errors?', 'No. Wrap where you can add context that helps, such as "Save failed for job 207", or where you change the error\'s type for the layer above. Everywhere else let errors pass. Catching and rethrowing at every level adds noise to the chain and more places to get it wrong.'],
      ['How do you show a fetch error from an event handler in React?', 'Catch it in the handler and set state, for example `status: "error"` with the error, and render a message with a retry button. Or call the save inside `startTransition`, where React passes a thrown error to the nearest error boundary. Data libraries such as TanStack Query can also throw errors to boundaries when asked to.'],
      ['What goes into a good error report from the browser?', 'The error chain with names and messages, the first stack frames mapped through source maps, the request id, the release version, the page and the user action. Not response bodies with personal data, not tokens. One helper builds it, so the rules live in one place.'],
      ['What is wrong with `throw "Not found"`?', 'A string has no stack, so nobody knows where it was thrown, and any code that reads `err.message` gets `undefined`. Throw `Error` objects, or a subclass with useful fields, and normalise anything else you catch.']
    ],
    quiz: [
      ['An error is thrown in a `then` callback three calls deep. Will `error.stack` name the outer functions?', 'No. A `then` callback runs from the microtask queue with a fresh stack; only `await` chains keep their callers.'],
      ['`async function f() { try { return g(); } catch { return 0; } }` and `g()` rejects. What does `f()` give?', 'A rejection. The promise from `g()` left the `try` before it rejected; write `return await g()` to get `0`.'],
      ['`try { await save(); } finally { return "ok"; }` and `save()` rejects. Result?', 'The function returns "ok". The `return` in `finally` replaced the error.'],
      ['`files.forEach(async f => upload(f)); console.log("done")` Does "done" wait for the uploads?', 'No. It prints at once, and failed uploads become unhandled rejections.'],
      ['How do you add context to an error without losing it?', '`throw new Error("Save failed for job 207", { cause: err })`.'],
      ['An `onClick` handler awaits `save()`, which throws. Does the nearest error boundary show its fallback?', 'No. Event handlers are outside rendering; catch the error and set state, or run the save inside `startTransition`.'],
      ['Which browser event reports a promise rejection nobody handled?', '`unhandledrejection`. The window `error` event does not.']
    ],
    takeaways: [
      '`error.stack` keeps async callers across `await`, not across `then` callbacks or timers.',
      'Inside `try`, always `return await`; otherwise the `catch` never sees the rejection.',
      'Never `return` from `finally`, and keep cleanup from throwing.',
      'Do not pass async callbacks to `forEach`; use `for…of` with `await` or `allSettled` over `map`.',
      'Wrap with `{ cause }` and group parallel failures in an `AggregateError`.',
      'Normalise thrown values to `Error`, and throw only errors yourself.',
      'Error boundaries catch rendering, `use()` and transitions; bring other async errors in through state.',
      'Listen to `error` and `unhandledrejection`, report through one helper, and link both sides with a request id.'
    ],
    related: ['promise-internals', 'cancellation-abort-backpressure', 'async-await-waterfalls', 'find-memory-leak', 'typed-event-emitter'],
    staff: [
      'Define a small error taxonomy at the API layer so the UI branches on types, not message text.',
      'Separate expected errors (show and count) from unexpected ones (report with the full chain).',
      'Decide in one `report()` helper what may leave the browser, and rate-limit identical reports.',
      'Keep lint rules for floating promises, async `forEach` and unsafe `finally`, and watch the share of generic messages.'
    ],
    sources: [
      ['MDN: Error.prototype.cause', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause'],
      ['MDN: AggregateError', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError'],
      ['V8: Stack trace API', 'https://v8.dev/docs/stack-trace-api'],
      ['React docs: Catching rendering errors with an error boundary', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React docs: createRoot error options', 'https://react.dev/reference/react-dom/client/createRoot#parameters'],
      ['MDN: Window unhandledrejection event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event'],
      ['ESLint: no-unsafe-finally', 'https://eslint.org/docs/latest/rules/no-unsafe-finally'],
      ['typescript-eslint: no-floating-promises', 'https://typescript-eslint.io/rules/no-floating-promises/']
    ],
    portal: {
      good: [
        'V8 keeps async callers in `error.stack` across `await` only; `try { return p }`, `return` in `finally`, empty `catch`, `forEach(async)` and rewrapping without `cause` swallow or replace errors.',
        'Wrap with `{ cause }`, group with `AggregateError`, normalise non-errors; error boundaries catch rendering, `use()` and transitions only; listen to `error` and `unhandledrejection` with a request id.'
      ],
      code: { lang: 'js', tags: ['javascript', 'async', 'errors', 'observability'], src: "try {\n  return await getJSON(url, { method: 'POST' });\n} catch (err) {\n  throw new Error(`Save failed for job ${job.id}`, { cause: err });\n}" }
    }
  });
})();
