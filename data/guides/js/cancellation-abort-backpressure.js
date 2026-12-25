(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four request lanes (j, ja, jaz, jazz). Each lane: [state class, label, width of bar 0..400].
  const lanes = (rows, note, k = 'd-dim', screen = '', head = 'Femi types in the archive search box') => `${T(360, 20, head, 'd-dim d-mid')}
    ${rows.filter(r => r[0]).map(([q, cls, w, label], i) => { const y = 36 + i * 30, bw = Math.round(w * 0.825); return `${T(60, y + 15, q, 'd-mono')}<rect class="f-grey" x="100" y="${y}" width="330" height="20" rx="4"/>${bw ? `<rect class="${cls}" x="100" y="${y}" width="${bw}" height="20" rx="4"/>` : ''}${T(444, y + 15, label, R)}`; }).join('')}
    ${screen ? B(584, 36, 124, 110, 'f-blue', ['on screen', 'd-bold'], [screen, R]) : ''}${T(360, 180, note, k + ' d-mid')}`;

  registerGuide('cancellation-abort-backpressure', {
    schema: 2,
    id: 'cancellation-abort-backpressure', track: 'js', order: 27, level: 'Hard',
    title: 'Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure',
    concepts: ['javascript', 'async', 'streams', 'abortcontroller'],
    verified: '2026-12-25',
    goal: 'A community radio station\'s archive page "cancelled" stale searches by ignoring their answers, so every keystroke still downloaded a 10 MB response. Its export of the play log read rows as fast as the server sent them and ran the tab out of memory, and a listener left on a page-wide signal kept every old search result alive. By the end of this guide you will be able to cancel work so that the download, the timer and the loop really stop, combine a user\'s cancel with a page exit and a timeout, use async generators and `return()` for cleanup, and add backpressure so a slow consumer slows down a fast producer.',
    question: ['Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure.'],
    ask: [
      'Why is ignoring a stale response **weaker** than aborting it?',
      'How do you combine a user cancel, a page exit and a **timeout** into one signal?',
      'What happens inside an `async function*` when a `for await` loop runs `break`, and what does `return()` **not** do?',
      'What is **backpressure**, and why does a push-based source run out of memory with a slow consumer?'
    ],
    plain: 'Stopping work you no longer need is harder than starting it. When the person moves on, how do you make the download, the timers and the loops actually stop, and how do you keep a fast source from burying a slow reader?',
    expects: [
      'That you can show that ignoring a result still pays for the whole download, and aborting does not.',
      'That you pass **one signal** through every layer and combine signals with `AbortSignal.any()` and `AbortSignal.timeout()`.',
      'That you make your own helpers abortable and **remove** their abort listeners when the work finishes.',
      'That you know `break` calls `return()`, which runs `finally`, but cannot interrupt an `await` in progress.',
      'That you can explain push and pull, and get backpressure from async generators and streams.'
    ],
    words: [
      ['Cancellation', 'Stopping work that is no longer needed, so its network traffic, timers, loops and memory are released.'],
      ['`AbortController`', 'The object that cancels. Calling `controller.abort(reason)` aborts its `signal`.'],
      ['`AbortSignal`', 'The object that is passed to the work. APIs such as `fetch` watch it and stop when it aborts.'],
      ['Abort reason', 'The value given to `abort()`. Without one it is a `DOMException` named `AbortError`.'],
      ['`AbortSignal.timeout(ms)`', 'A signal that aborts by itself after `ms` milliseconds, with a `TimeoutError` as its reason.'],
      ['`AbortSignal.any([...])`', 'A signal that aborts as soon as any of the given signals aborts, with that signal\'s reason.'],
      ['`throwIfAborted()`', 'A method of a signal that throws its reason if it has already aborted, and does nothing otherwise.'],
      ['Async generator', 'An `async function*` that produces values one at a time with `yield`, read with `for await…of`.'],
      ['`return()`', 'The iterator method that `break` calls. In a generator it finishes the function and runs its `finally` blocks.'],
      ['Push source', 'A source that sends data whenever it has some, such as an event emitter or a socket, whether the reader is ready or not.'],
      ['Pull source', 'A source that produces the next piece only when the reader asks for it.'],
      ['Backpressure', 'A slow reader slowing down a fast producer, so unread data does not pile up in memory.'],
      ['High water mark', 'How much a stream may buffer before it stops asking its source for more.'],
      ['Long-lived signal', 'A signal that lives as long as a page or an app, so anything attached to it stays alive too.']
    ],
    prereqs: [['async-errors-boundaries', 'how errors travel through async code'], ['promise-internals', 'how promises settle and chain'], ['predict-event-loop-output', 'tasks, microtasks and timers']],
    analogy: {
      title: 'the record shop on the phone',
      paras: [
        'Femi rings a record shop to ask for a jazz album, then remembers a better one and rings back. "Ignoring" is letting the first parcel be packed, posted and delivered, and throwing it in the bin at the door. "Aborting" is telling the shop to stop packing. Both get Femi the right album, but only one saves the shop\'s time and the postage.',
        'Backpressure is the shop sending one box at a time and waiting for Femi to say "room for another" before sending the next. Without it, a shop that packs faster than Femi unpacks fills the hallway, then the stairs, and eventually nobody can get in the door.'
      ]
    },
    figures: [
      {
        id: 'ignore', viewBox: '0 0 720 230', title: 'Ignoring a result still pays for all of it',
        desc: 'Two timelines for a 10 MB search response that becomes stale after 100 milliseconds. Ignore: the download runs to the end, 10 MB, the JSON is parsed, and only then thrown away. Abort: the request stops at about 1.2 MB, the server sees the connection close and stops writing, and nothing is parsed.',
        caption: 'Measured in Node 24 against a local server: ignoring downloaded **10.0 MB**; aborting stopped the transfer at **1.2 MB** and the server saw the close.',
        svg: `${T(360, 22, 'one stale search response of 10 MB', 'd-dim d-mid')}
          ${T(14, 70, 'ignore', 'd-bold')}<rect class="f-red" x="90" y="52" width="520" height="28" rx="4"/>${T(350, 71, 'download all 10.0 MB', 'd-mid')}${B(618, 52, 90, 28, 'f-red', ['parse, bin', R])}
          ${L('M142 44 V92', ' d-dash')}${T(142, 106, 'stale here', 'd-dim d-small d-mid')}
          ${T(14, 160, 'abort', 'd-bold')}<rect class="f-grey" x="90" y="142" width="520" height="28" rx="4"/><rect class="f-green" x="90" y="142" width="52" height="28" rx="4"/>${T(116, 161, '1.2', 'd-small d-mid')}${T(380, 161, 'nothing more sent', 'd-dim d-mid')}
          ${L('M142 134 V182', ' d-dash')}${T(142, 198, 'abort()', 'd-mono d-small d-mid')}${T(380, 214, 'the server sees the connection close and stops writing', 'd-good d-small d-mid')}`
      },
      {
        id: 'thread', viewBox: '0 0 720 262', title: 'One signal, threaded through every layer',
        desc: 'Three sources at the top: the search controller, aborted on the next keystroke; the page controller, aborted when Femi leaves; and a timeout of 8 seconds. They join in AbortSignal.any. The combined signal goes down to four places: fetch, the stream reader, the async generator, and the helper that waits for an event. A note says each layer must accept the signal and pass it on, or the chain breaks there.',
        caption: '`AbortSignal.any()` joins the reasons to stop; then the **same** signal goes to every layer. A layer that drops it keeps running.',
        svg: `${[['next keystroke', 'search controller'], ['leaving the page', 'page controller'], ['8 seconds', 'AbortSignal.timeout']].map(([a, b], i) => `${B(40 + i * 220, 14, 200, 56, 'f-blue', [a, 'd-bold'], [b, S])}${A(`M${140 + i * 220} 70 L360 104`)}`).join('')}
          ${B(240, 108, 240, 44, 'f-orange', ['AbortSignal.any([...])', M])}
          ${[['fetch()', 'stops the download'], ['stream reader', 'cancels the body'], ['async generator', 'finally runs'], ['waitForEvent()', 'listener removed']].map(([a, b], i) => `${A(`M360 152 L${102 + i * 172} 186`)}${B(12 + i * 172, 190, 160, 56, 'f-green', [a, M], [b, S])}`).join('')}`
      },
      {
        id: 'gen', viewBox: '0 0 720 250', title: 'What break does to an async generator',
        desc: 'Left: a for await loop runs break; this calls the generator\'s return method, which finishes the generator at its paused yield and runs its finally block, which closes the cursor. Right, three limits measured in Node 24: return waits for an await already in progress; a yield inside finally stops the cleanup halfway; return before the first next never enters try, so finally does not run.',
        caption: '`break` calls `return()`, and `return()` runs `finally`. It does **not** interrupt an `await` in progress: that needs the signal.',
        svg: `${B(12, 20, 300, 44, 'f-blue', ['for await (…) { break; }', M])}${A('M162 64 V82')}${B(12, 86, 300, 44, 'f-blue', ['it.return()', M])}${A('M162 130 V148')}${B(12, 152, 300, 56, 'f-green', ['finally { close cursor }', M], ['runs at the paused yield', S])}
          ${T(520, 24, 'limits seen in Node 24', 'd-title d-mid')}
          ${[['waits for an await in progress', 'a slow fetch keeps running'], ['yield inside finally', 'cleanup stops halfway'], ['return() before first next()', 'finally never runs']].map(([a, b], i) => B(340, 38 + i * 66, 368, 56, 'f-yellow', [a, 'd-bold'], [b, S])).join('')}`
      },
      {
        id: 'pushpull', viewBox: '0 0 720 250', title: 'Push buffers everything, pull stays bounded',
        desc: 'Three bars from a Node 24 run where a producer of 2,000 play-log rows meets a consumer that handled 200. Push through events.on: 2,000 produced, up to 1,998 rows waiting. Pull through an async generator: 200 produced, none waiting. ReadableStream with a high water mark of 16: 216 pulls, at most 16 queued.',
        caption: 'With a push source the **queue** absorbs the speed difference until memory runs out. With pull, the producer waits.',
        svg: `${T(360, 22, '2,000 rows available, the consumer handled 200', 'd-dim d-mid')}
          ${[['push: events.on()', 1998, 'f-red', '1,998 rows waiting'], ['pull: async generator', 0, 'f-green', '0 waiting'], ['ReadableStream, hwm 16', 16, 'f-green', 'at most 16 queued']].map(([t, n, k, v], i) => { const y = 46 + i * 64; const w = Math.max(6, Math.round(n / 2000 * 420)); return `${T(14, y + 22, t, 'd-small')}<rect class="f-grey" x="210" y="${y}" width="420" height="34" rx="4"/><rect class="${k}" x="210" y="${y}" width="${w}" height="34" rx="4"/>${T(214 + (n > 1000 ? 210 : w + 10), y + 22, v, n > 1000 ? 'd-small d-mid' : 'd-small')}`; }).join('')}
          ${T(360, 240, 'rows of 300 bytes; real logs and real tabs run out much later, but they do run out', 'd-dim d-small d-mid')}`
      },
      {
        id: 'leak', viewBox: '0 0 720 230', title: 'A long-lived signal keeps every listener alive',
        desc: 'Left: the page signal lives as long as the archive page. Each of 200 searches added an abort listener and never removed it; each listener closes over about 200 KB of results, so 200 searches kept about 38 MB alive. Right: the fixed helper removes its listener in finally, so zero listeners remain and the heap stays near its start.',
        caption: 'Measured with `--expose-gc` in Node 24: **38 MB** kept by 200 forgotten listeners; **0.2 MB** once each helper removed its own.',
        svg: `${B(12, 16, 330, 48, 'f-blue', ['page signal', 'd-bold'], ['lives as long as the page', S])}
          ${[0, 1, 2, 3, 4].map(i => `${L(`M${60 + i * 58} 64 V96`)}${B(32 + i * 58, 100, 56, 40, 'f-red', ['200 KB', 'd-small'])}`).join('')}${T(177, 164, '200 listeners, never removed', 'd-bad d-mid')}${T(177, 186, 'heap 3.8 MB to 42.2 MB', 'd-small d-mid')}
          ${B(378, 16, 330, 48, 'f-blue', ['page signal', 'd-bold'], ['same page', S])}${B(378, 100, 330, 40, 'f-green', ['finally { removeEventListener }', 'd-mono d-small'])}${T(543, 164, '0 listeners left', 'd-good d-mid')}${T(543, 186, 'heap 3.8 MB to 4.0 MB', 'd-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'keys', viewBox: '0 0 720 192', title: 'Four keystrokes, one request on the wire',
      desc: 'Seven frames. 1: Femi types j and search request one starts downloading. 2: Femi types ja; request one is aborted with the reason replaced by ja, and request two starts. 3: jaz aborts request two and starts three. 4: jazz aborts three and starts four, which is fast. 5: request four arrives and its results render. 6: Femi starts the play-log export; the loop pulls rows only as fast as the CSV writer takes them. 7: Femi leaves the page; the page signal aborts the export, the generator\'s finally cancels the stream reader, and nothing is left running.',
      svg: `<g class="step-frame" data-caption="Step 1: Femi types j. A new AbortController is made for this search, and the request starts downloading a large result page.">${lanes([['j', 'f-blue', 60, 'downloading'], ['ja', '', 0, ''], ['jaz', '', 0, ''], ['jazz', '', 0, '']], 'one request on the wire')}</g>
        <g class="step-frame" data-caption="Step 2: Femi types ja. The old controller is aborted with the reason Replaced by ja, so the download stops where it is and the server sees the connection close. A new request starts.">${lanes([['j', 'f-red', 70, 'aborted'], ['ja', 'f-blue', 50, 'downloading'], ['jaz', '', 0, ''], ['jazz', '', 0, '']], 'the old download stops, it is not ignored', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: jaz aborts the second request the same way. At any moment only one search is downloading, however fast Femi types.">${lanes([['j', 'f-red', 70, 'aborted'], ['ja', 'f-red', 60, 'aborted'], ['jaz', 'f-blue', 40, 'downloading'], ['jazz', '', 0, '']], 'still one request on the wire')}</g>
        <g class="step-frame" data-caption="Step 4: jazz aborts the third request. The fourth is combined with the page signal and an 8 second timeout through AbortSignal.any, so it also stops if Femi leaves or the server hangs.">${lanes([['j', 'f-red', 70, 'aborted'], ['ja', 'f-red', 60, 'aborted'], ['jaz', 'f-red', 50, 'aborted'], ['jazz', 'f-blue', 120, 'downloading']], 'any(): keystroke, page exit or 8 s timeout')}</g>
        <g class="step-frame" data-caption="Step 5: the jazz results arrive. After parsing, the code calls signal.throwIfAborted() once more, because a later keystroke could have arrived during the parse. It did not, so the results render.">${lanes([['j', 'f-red', 70, 'aborted'], ['ja', 'f-red', 60, 'aborted'], ['jaz', 'f-red', 50, 'aborted'], ['jazz', 'f-green', 400, 'done']], 'three downloads stopped early, one finished', 'd-good', 'Late Jazz')}</g>
        <g class="step-frame" data-caption="Step 6: Femi starts the play-log export. An async generator reads the response stream one chunk at a time, and the loop asks for the next row only after the CSV writer has taken the last one, so the download goes at the writer's pace.">${lanes([['log', 'f-blue', 90, 'writer\'s pace'], ['csv', 'f-blue', 80, 'written']], 'pull: the reader sets the speed', 'd-dim', 'export running', 'Femi exports the play log')}</g>
        <g class="step-frame" data-caption="Step 7: Femi leaves the archive page. The page signal aborts; the read in progress rejects, the generator's finally cancels the stream reader, and the helpers remove their listeners. Nothing keeps running or holding memory.">${lanes([['log', 'f-red', 90, 'cancelled'], ['csv', 'f-red', 80, 'stopped']], 'page signal: everything stops and lets go', 'd-good', 'page closed', 'Femi leaves the archive page')}</g>`
    }],
    bigPicture: [
      'Starting async work is one line; stopping it is a design. JavaScript has no way to kill a running promise from outside. Work stops only when the code doing it notices a request to stop and acts on it. The standard way to make that request is an `AbortSignal`, and the standard way to receive it is to accept a `signal` option and pass it on.',
      { figure: 'ignore' },
      'There are three kinds of waste to remove. Downloads and timers that keep going after nobody needs them. Loops and generators that never get the chance to clean up. And data that a fast producer sends faster than a slow reader can take, which piles up in memory. Signals fix the first, `return()` and `finally` the second, and pull-based reading, called backpressure, the third.'
    ],
    stepsIntro: ['The app is `riverbend.example`, the show archive of Riverbend FM, a community radio station. Femi, a producer, searches it as they type and exports the play log, 400,000 rows of newline-delimited JSON, to a CSV for the music licensing return. Nadia maintains the code. Every number below comes from runs in Node 24.24.0 against a local server.'],
    steps: [
      {
        title: 'measure what ignoring a stale result costs',
        body: [
          'The old search code kept a flag: when a newer search started, the older one set `stale = true` and its result was dropped on arrival. The screen was right. But in the measured run a 10 MB response that became stale after 100 milliseconds was **downloaded in full**, parsed, and then thrown away. With `fetch(url, { signal })` and `controller.abort()` at the same moment, the client stopped at 1.2 MB, the promise rejected with an `AbortError`, and the server saw the connection close and stopped writing.',
          'On a phone on a train that is the difference between four searches costing 40 MB and costing about 5 MB, and between a server that serves four full responses and one that serves one. Ignoring fixes what the user sees. Aborting fixes what the device, the network and the server do.'
        ]
      },
      {
        title: 'follow four keystrokes through the search box',
        body: [
          { stepper: 'keys' },
          'Each search gets its own controller, and starting a new search aborts the previous one with a reason that says why. The combined signal also listens to the page and to a timeout, so there is never a request on the wire that nobody is waiting for.',
          'React\'s documentation adds one warning that applies everywhere: aborting the `fetch` is not enough by itself if more async steps follow it, because those steps may finish after a newer search. Check the signal again after each step, with `signal.throwIfAborted()`, or keep the `ignore` flag that React\'s examples use alongside the abort.'
        ]
      },
      {
        title: 'combine the reasons to stop, and keep them apart',
        body: [
          { figure: 'thread' },
          '`AbortSignal.timeout(8000)` aborts by itself after 8 seconds with a `DOMException` named `TimeoutError`. `AbortSignal.any([search, page, timeout])` aborts when the first of them does, and its `reason` is that signal\'s reason: in the measured run, aborting the search controller with "Femi typed another letter" made `fetch` reject with exactly that error. So the UI can tell the cases apart: an `AbortError` from a newer search is silent, a `TimeoutError` says "the archive is slow, try again".',
          'Pass a reason that explains itself, such as `new DOMException(\'Replaced by "jaz"\', \'AbortError\')`. Any value works, and `fetch` rejects with whatever you passed, even a plain string, so prefer an error with a name the error handling already knows.',
          { callout: { kind: 'version', paras: ['MDN notes that `AbortSignal.timeout()` counts active time, not elapsed time: it effectively pauses in a suspended worker or while the page is in the back-forward cache. For a hard wall-clock limit, compare `Date.now()` yourself.'] } }
        ]
      },
      {
        title: 'make your own helpers abortable, and let go afterwards',
        body: [
          'A signal only cancels what listens to it. `fetch`, `addEventListener` with `{ signal }`, stream readers and many Node APIs accept one. Your own helpers, such as "wait for this event" or "sleep for 2 seconds", must do the same: check `signal.throwIfAborted()` first, add an abort listener that clears the timer or removes the event listener and rejects with `signal.reason`, and **remove that abort listener when the work finishes normally**.',
          { figure: 'leak' },
          'That last part is where the archive leaked. Every search added an abort listener to the page-wide signal and never removed it. Each listener closed over the search\'s results, about 200 KB, and the page signal lives until the tab closes. After 200 searches the heap had grown from 3.8 MB to 42.2 MB; with the listener removed in `finally`, it ended at 4.0 MB. `AbortSignal.any()` does not have this problem: the DOM Standard lets a dependent signal be collected once nothing listens to it, and after 200 calls the page signal had no listeners left.'
        ]
      },
      {
        title: 'use break, return() and finally for cleanup',
        body: [
          { figure: 'gen' },
          'When a `for await` loop over an async generator ends early, by `break`, `return` or an exception in its body, JavaScript calls the generator\'s `return()` method. The generator resumes at the `yield` where it was paused, as if that `yield` were a `return`, so its `finally` blocks run: that is the place to cancel a stream reader or close a database cursor.',
          'Three limits showed up in the runs. `return()` waits for an `await` already in progress inside the generator, so a slow fetch in the middle of a step keeps going; only a signal can interrupt it. A `yield` inside `finally` pauses the cleanup, and since the loop has already left, the rest of `finally` never ran. And calling `return()` before the first `next()` finishes the generator without entering its `try`, so its `finally` does not run either.'
        ]
      },
      {
        title: 'add backpressure: let the reader set the pace',
        body: [
          { figure: 'pushpull' },
          'The old export opened an event stream and pushed each row into an array that the CSV writer drained. The server sends rows far faster than a CSV writer takes them, so the array grew without limit. Node\'s `events.on()` has the same shape: it is an async iterator, but over a push source, so it queues every event. In the run, 2,000 rows were produced while the consumer handled 200, with up to 1,998 waiting.',
          'Pull sources wait. An async generator runs to its next `yield` only when the loop asks, and in the same run it had produced exactly 200 rows for 200 handled. A `ReadableStream` calls its `pull()` only while its queue is under its high water mark: with a mark of 16 it made 216 pulls for 200 reads. A response body is such a stream, so reading it chunk by chunk and awaiting each CSV write makes the download go at the writer\'s pace. In Node streams, `push()` returns `false` once the buffer passes its high water mark, 64 KB by default; code that ignores that value buffers everything.'
        ]
      },
      {
        title: 'stop the whole chain when the page goes away',
        body: [
          'The final archive code has one page controller, aborted when Femi leaves. Every search and the export combine it with their own signals. When it aborts, the read in progress rejects, the generator\'s `finally` calls `reader.cancel()`, and every helper removes its listeners. In the measured run, an export stopped after 1,000 rows left the server having written 109,874 of 400,000 rows, the part already sitting in socket buffers, and then it stopped.',
          'Streams pass cancellation along by themselves: `ReadableStream.from(generator)` calls the generator\'s `return()` when the stream is cancelled, and in the run its `finally` ran. `pipeTo()` and Node\'s `pipeline()` accept a signal and tear down every stage on abort. Prefer them to hand-written loops when you are only moving data.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: cancellation as part of every API\'s contract, what the server does when the client goes away, which work must not be cancelled, and how to see that cancellation works in production.',
    staffPoints: [
      { title: 'Make signal part of every async API', body: [
        'Every function that does async work takes `{ signal }` as its last option and passes it on. Code review checks for it like it checks for error handling: an async helper without a signal is a helper that cannot be stopped.',
        'Name the reasons. A small set, such as "replaced", "left page", "timeout" and "user cancelled", makes logs and error handling readable, and lets the UI stay silent for the cases that are not failures.'
      ] },
      { title: 'Cancel on the server too', body: [
        'A browser abort closes the connection; it does not stop a database query the server already started. Servers should watch for the request closing, Node\'s `req` emits `close`, and pass their own signal to the query and to calls they make. Otherwise a fast typist still costs four full searches on the database.',
        { callout: { kind: 'staff', paras: ['For expensive work, such as a report export, cancellation should be an explicit API call with an id, not only a closed connection, because proxies and retries can hide the close.'] } }
      ] },
      { title: 'Know what must not be cancelled', body: [
        'Aborting a `POST` stops the client waiting; it does not undo what the server already did. Payment, booking and saving requests should not be aborted by navigation or typing. Let them finish, or make them idempotent with a key so a retry is safe.',
        'Some cleanup should outlive the page, such as sending an analytics beacon. Use `navigator.sendBeacon` or `fetch` with `keepalive`, not a request tied to the page signal.'
      ] },
      { title: 'Watch cancellation in production', body: [
        'Count aborted requests by reason and compare bytes transferred with bytes used. A search box with many aborts but little saved traffic is aborting too late. A rising memory graph on long sessions often points at listeners on long-lived signals or emitters.',
        'Test it: in a unit test, abort halfway and assert that the timer was cleared, the reader cancelled and the listener count is back to zero.'
      ] }
    ],
    walks: [
      { label: 'archive.js: before, stale results ignored and rows pushed', lang: 'js',
        code: `// archive.js (before): Riverbend FM show archive
const page = new AbortController();               // lives as long as the archive page
let latest = 0;

async function searchArchive(q) {
  const mine = ++latest;
  page.signal.addEventListener('abort', () => console.log('left during', q)); // never removed
  const res = await fetch(\`/search?q=\${encodeURIComponent(q)}\`);  // no signal
  const data = await res.json();                  // all 10 MB, even when stale
  if (mine !== latest) return;                    // "cancelled" = ignored
  render(data);
}

function exportCsv() {
  const rows = [];
  const source = new EventSource('/play-log/stream'); // pushes rows as fast as it can
  source.onmessage = e => rows.push(e.data);          // unbounded queue
  (async function drain() {
    while (true) {
      const row = rows.shift();
      if (row) await csvWriter.write(toCsv(JSON.parse(row))); // slower than the server
      else await new Promise(r => setTimeout(r, 10));
    }
  })();                                               // no way to stop it
}`,
        notes: [
          'The `latest` counter gives the right screen but every stale search downloads and parses its full response, because `fetch` was given no signal.',
          'Each search adds a listener to the page signal and never removes it, so every closure, and the results it can reach, lives as long as the page.',
          'The export queues rows as fast as the server pushes them, and its drain loop has no exit: closing the dialog leaves it running, and a slow writer lets `rows` grow until the tab runs out of memory.'
        ] },
      { label: 'abort-vs-ignore.mjs: what the server actually sends', lang: 'js',
        code: `// abort-vs-ignore.mjs: run with node abort-vs-ignore.mjs
import http from 'node:http';
const CHUNK = Buffer.alloc(64 * 1024, 'x');
let sent = 0, closed = false;
const server = http.createServer((req, res) => {          // 10 MB over about 0.8 s
  sent = 0; closed = false; let n = 0;
  const t = setInterval(() => { if (n++ >= 160) { clearInterval(t); res.end(); return; } res.write(CHUNK); sent += CHUNK.length; }, 5);
  res.on('close', () => { closed = true; clearInterval(t); });
});
await new Promise(r => server.listen(0, r));
const url = \`http://127.0.0.1:\${server.address().port}/search?q=jaz\`;
const mb = b => (b / 1048576).toFixed(1) + ' MB', sleep = ms => new Promise(r => setTimeout(r, ms));

{ let stale = false; const p = fetch(url).then(r => r.arrayBuffer()).then(() => stale ? 'ignored' : 'used');
  await sleep(100); stale = true; console.log('ignore :', await p, '| server sent', mb(sent)); }
{ const c = new AbortController(); const p = fetch(url, { signal: c.signal }).then(r => r.arrayBuffer());
  await sleep(100); c.abort();
  try { await p; } catch (e) { await sleep(1000); console.log('abort  :', e.name, '| server sent', mb(sent), 'in total | server saw close', closed); } }
try { await fetch(url, { signal: AbortSignal.timeout(100) }).then(r => r.arrayBuffer()); }
catch (e) { await sleep(1000); console.log('timeout:', e.name, e.message, '| server sent', mb(sent), 'in total'); }
{ const user = new AbortController(); const s = AbortSignal.any([user.signal, AbortSignal.timeout(8000)]);
  const p = fetch(url, { signal: s }).then(r => r.arrayBuffer()); await sleep(50);
  user.abort(new DOMException('Femi typed another letter', 'AbortError'));
  try { await p; } catch (e) { console.log('any    :', e.name, e.message, '| same reason', s.reason === user.signal.reason); } }
server.close();

// Output in Node 24.24.0:
// ignore : ignored | server sent 10.0 MB
// abort  : AbortError | server sent 1.2 MB in total | server saw close true
// timeout: TimeoutError The operation was aborted due to timeout | server sent 1.2 MB in total
// any    : AbortError Femi typed another letter | same reason true`,
        notes: [
          'Ignoring changes nothing on the wire: the full 10 MB arrives and is parsed before the result is dropped.',
          'Aborting stops the transfer where it is. The total stays at 1.2 MB a second later, and the server\'s `close` event fired, so it stopped writing.',
          'The timeout signal rejects with a `TimeoutError`, and `any()` passes on the reason of whichever signal fired first, so the UI can treat each case differently.'
        ] },
      { label: 'gen.mjs: break, return() and their limits', lang: 'js',
        code: `// gen.mjs: run with node gen.mjs
const log = [], sleep = ms => new Promise(r => setTimeout(r, ms));
async function* pages() {
  let page = 1;
  try { while (true) { log.push('fetch page ' + page); await sleep(10); yield page++; } }
  finally { log.push('finally: close cursor'); }
}
for await (const p of pages()) { if (p === 3) break; }
console.log('break      :', log.join(' > ')); log.length = 0;

const g = pages(); await g.next(); const second = g.next();        // second step is in progress
const t0 = performance.now(); const order = [];
second.then(v => order.push('next resolved ' + JSON.stringify(v)));
g.return('stop').then(v => order.push('return resolved ' + JSON.stringify(v) + ' after ' + Math.round(performance.now() - t0) + ' ms'));
await sleep(50); console.log('return while busy:', order.join(' | ')); log.length = 0;

const g2 = pages(); await g2.return('x'); console.log('return before start:', log.length ? log.join(' > ') : 'nothing logged');

async function* stubborn() { try { yield 1; } finally { log.push('cleanup start'); yield 'more'; log.push('cleanup end'); } }
for await (const v of stubborn()) break;
console.log('yield in finally:', log.join(' > '));

// Output in Node 24.24.0:
// break      : fetch page 1 > fetch page 2 > fetch page 3 > finally: close cursor
// return while busy: next resolved {"value":2,"done":false} | return resolved {"value":"stop","done":true} after 9 ms
// return before start: nothing logged
// yield in finally: cleanup start`,
        notes: [
          '`break` after page 3 called `return()`; the generator did not fetch page 4, and its `finally` ran.',
          'A `return()` called while a step was awaiting had to wait for that step: page 2 was still produced, and `return()` resolved about 9 ms later. With a slow fetch in that step, the wait would be the whole fetch.',
          'The last two lines are the cleanup traps: no `finally` for a generator that never started, and a `yield` in `finally` that left "cleanup end" unreached.'
        ] },
      { label: 'archive.mjs: after, one signal per search and a pull-based export', lang: 'js',
        code: `// archive.mjs (after): Riverbend FM show archive
const pageController = new AbortController();     // aborted when Femi leaves the page
let searchController = null;

export async function searchArchive(q, base) {
  searchController?.abort(new DOMException(\`Replaced by "\${q}"\`, 'AbortError'));
  searchController = new AbortController();
  const signal = AbortSignal.any([searchController.signal, pageController.signal, AbortSignal.timeout(8000)]);
  const res = await fetch(\`\${base}/search?q=\${encodeURIComponent(q)}\`, { signal });
  const data = await res.json();
  signal.throwIfAborted();                        // a later step may have been overtaken too
  return data;
}

export async function* playLogRows(base, signal) {  // pull: one network chunk per loop turn
  const res = await fetch(\`\${base}/play-log.ndjson\`, { signal });
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffered = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffered += value;
      const lines = buffered.split('\\n'); buffered = lines.pop();
      for (const line of lines) if (line) yield JSON.parse(line);
    }
    if (buffered) yield JSON.parse(buffered);
  } finally {
    await reader.cancel('export stopped').catch(() => {}); // runs on break, throw or abort
  }
}

export async function exportCsv(base, write, { signal, limit = Infinity } = {}) {
  let n = 0;
  const s = signal ? AbortSignal.any([signal, pageController.signal]) : pageController.signal;
  for await (const row of playLogRows(base, s)) {
    await write(\`\${row.played_at},\${row.show},\${row.track}\\n\`); // a slow write slows the download
    if (++n >= limit) break;
  }
  return n;
}

export function waitForEvent(target, type, { signal } = {}) { // own helper that honours a signal
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const onAbort = () => { target.removeEventListener(type, onEvent); reject(signal.reason); };
    const onEvent = e => { signal?.removeEventListener('abort', onAbort); resolve(e); };
    target.addEventListener(type, onEvent, { once: true });
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export const leavePage = () => pageController.abort(new DOMException('Left the archive', 'AbortError'));

// A test run in Node 24.24.0 against a local server (typing j, ja, jaz, jazz 30 ms apart,
// exporting 1,000 rows, aborting a wait, then leaving the page) printed:
// AbortError: Replaced by "ja" | AbortError: Replaced by "jaz" | AbortError: Replaced by "jazz" | got jazz
// server saw 3 searches closed early
// exported 1000 rows; server had written 109874 of 400000 when the export stopped
// waitForEvent: gave up
// after leaving: AbortError Left the archive`,
        notes: [
          'Each search aborts the previous one with a named reason, and its signal also stops on a page exit or after 8 seconds. The server saw three searches closed early, not four full responses.',
          'The export pulls: it reads one chunk, yields its rows, and asks for more only after each CSV write. Stopping after 1,000 rows ran `finally`, cancelled the reader, and the server stopped at the 109,874 rows its socket buffers had already taken.',
          '`waitForEvent` shows the pattern for your own helpers: check first, reject with `signal.reason`, and remove whichever listener did not fire.'
        ] }
    ],
    demos: [
      {
        title: 'Ignore or abort?',
        intro: 'Type "jazz" with one click and watch four searches. Each response is 10 MB, simulated at 1 MB per tick. In "ignore" mode stale downloads run to the end and are dropped; in "abort" mode each new letter aborts the previous download with a real AbortController.',
        markup: `<div class="demo-controls"><label>Stale searches are <select class="ia-mode"><option value="ignore">ignored</option><option value="abort">aborted</option></select></label><button type="button" class="ia-go">Type "jazz"</button></div>
          <div class="demo-stage"><ul class="ia-lanes"></ul><p>Downloaded in total: <strong class="ia-total">0.0 MB</strong>. Still downloading: <strong class="ia-live">0</strong>.</p></div><p class="demo-readout ia-read" aria-live="polite"></p>`,
        css: '.ia-lanes{list-style:none;padding:0;margin:0}.ia-lanes li{display:grid;grid-template-columns:3.5em 1fr 7em;gap:.5em;align-items:center;margin:.25em 0}.ia-bar{height:.8em;background:#334155;border-radius:3px;overflow:hidden}.ia-bar span{display:block;height:100%;background:#60a5fa}.ia-bar span.is-done{background:#4ade80}.ia-bar span.is-stopped{background:#f87171}:root[data-theme="light"] .ia-bar{background:#e2e8f0}:root[data-theme="light"] .ia-bar span{background:#2563eb}:root[data-theme="light"] .ia-bar span.is-done{background:#15803d}:root[data-theme="light"] .ia-bar span.is-stopped{background:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const TICK = 60, SIZE = 10;
          let total = 0, live = 0, run = 0;
          // A fake download that honours an AbortSignal, like fetch does.
          function download(q, signal, onProgress) {
            return new Promise((resolve, reject) => {
              let got = 0;
              const t = setInterval(() => { got++; total++; onProgress(got); if (got >= SIZE) { clearInterval(t); signal && signal.removeEventListener('abort', stop); resolve(q); } }, TICK);
              const stop = () => { clearInterval(t); reject(signal.reason); };
              if (signal) signal.addEventListener('abort', stop, { once: true });
            });
          }
          function paint() { G.put($('.ia-total'), total.toFixed(1) + ' MB'); G.put($('.ia-live'), String(live)); }
          async function go() {
            const mine = ++run, mode = $('.ia-mode').value;
            total = 0; live = 0; G.put($('.ia-lanes'), []); G.put($('.ia-read'), ''); paint();
            let controller = null, latest = '', ignored = 0, aborted = 0;
            const all = [];
            for (const q of ['j', 'ja', 'jaz', 'jazz']) {
              if (mine !== run) return;
              const bar = G.el('span', { style: 'width:0%' }), state = G.el('span', {}, 'downloading');
              $('.ia-lanes').appendChild(G.el('li', {}, [G.el('code', {}, q), G.el('div', { class: 'ia-bar' }, [bar]), state]));
              if (mode === 'abort' && controller) controller.abort(new DOMException('Replaced by ' + q, 'AbortError'));
              controller = new AbortController(); latest = q; live++; paint();
              all.push(download(q, mode === 'abort' ? controller.signal : null, got => { bar.style.width = got * 10 + '%'; paint(); })
                .then(r => { live--; bar.className = r === latest ? 'is-done' : 'is-stopped'; if (r !== latest) ignored++; G.put(state, r === latest ? 'shown' : 'ignored'); paint(); },
                      () => { live--; aborted++; bar.className = 'is-stopped'; G.put(state, 'aborted'); paint(); }));
              await new Promise(r => setTimeout(r, TICK * 2.5));
            }
            await Promise.all(all);
            if (mine !== run) return;
            G.put($('.ia-read'), mode === 'abort' ? `Four searches, ${total.toFixed(1)} MB downloaded. ${aborted} downloads stopped early; only "jazz" ran to the end.` : `Four searches, ${total.toFixed(1)} MB downloaded. ${ignored} full responses were downloaded and then thrown away.`);
          }
          $('.ia-go').addEventListener('click', go);
          $('.ia-mode').addEventListener('change', go);
        },
        read: 'Ignoring downloads all 40 MB and shows the same result. Aborting stops each stale download after two or three ticks, so the total stays near the size of one response.'
      },
      {
        title: 'Push or pull?',
        intro: 'A producer has 500 play-log rows. The consumer takes each row slowly. Choose how they are connected and watch how many rows wait in memory. Stop the export halfway to see what cleans up.',
        markup: `<div class="demo-controls"><label>Connection <select class="pp-mode"><option value="push">push: rows queued as they come</option><option value="pull">pull: async generator</option><option value="stream">ReadableStream, high water mark 16</option></select></label><button type="button" class="pp-go">Start export</button><button type="button" class="pp-stop">Stop export</button></div>
          <div class="demo-stage"><p>Produced: <strong class="pp-made">0</strong>. Handled: <strong class="pp-done">0</strong>. Waiting in memory: <strong class="pp-wait">0</strong> rows (most so far: <strong class="pp-max">0</strong>).</p><p>Cleanup: <strong class="pp-clean">not stopped</strong></p></div><p class="demo-readout pp-read" aria-live="polite"></p>`,
        css: '.pp-max{color:#fbbf24}:root[data-theme="light"] .pp-max{color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const ROWS = 500;
          let controller = null;
          const sleep = (ms, signal) => new Promise((res, rej) => { const t = setTimeout(res, ms); signal.addEventListener('abort', () => { clearTimeout(t); rej(signal.reason); }, { once: true }); });
          async function go() {
            if (controller) controller.abort(new DOMException('Restarted', 'AbortError'));
            const ac = new AbortController(); controller = ac;
            const mode = $('.pp-mode').value, s = ac.signal;
            let made = 0, done = 0, max = 0, clean = 'not stopped';
            const paint = () => { G.put($('.pp-made'), String(made)); G.put($('.pp-done'), String(done)); G.put($('.pp-wait'), String(made - done)); max = Math.max(max, made - done); G.put($('.pp-max'), String(max)); G.put($('.pp-clean'), clean); };
            G.put($('.pp-read'), ''); paint();
            let rows;
            if (mode === 'push') {
              const queue = []; let wake = null;
              const timer = setInterval(() => { for (let i = 0; i < 25 && made < ROWS; i++) { queue.push(made++); } if (wake) { wake(); wake = null; } if (made >= ROWS) clearInterval(timer); paint(); }, 4);
              s.addEventListener('abort', () => { clearInterval(timer); clean = 'producer timer cleared, ' + queue.length + ' queued rows dropped'; }, { once: true });
              rows = (async function* () { while (done + queue.length < ROWS || queue.length) { if (queue.length) yield queue.shift(); else await new Promise(r => { wake = r; }); } })();
            } else if (mode === 'pull') {
              rows = (async function* () { try { while (made < ROWS) { made++; yield made; } } finally { clean = 'generator finally ran after ' + made + ' rows'; } })();
            } else {
              const rs = new ReadableStream({ pull(c) { if (made < ROWS) { made++; c.enqueue(made); } else c.close(); }, cancel() { clean = 'stream cancelled after ' + made + ' rows'; } }, new CountQueuingStrategy({ highWaterMark: 16 }));
              rows = (async function* () { const r = rs.getReader(); try { while (true) { const { value, done: end } = await r.read(); if (end) return; yield value; } } finally { await r.cancel('stopped').catch(() => {}); } })();
            }
            try {
              for await (const row of rows) { done++; paint(); await sleep(12, s); }
              G.put($('.pp-read'), `All ${ROWS} rows exported. At most ${max} rows waited in memory.`);
            } catch (e) {
              await new Promise(r => setTimeout(r, 20)); paint();
              if (controller === ac) G.put($('.pp-read'), `Stopped after ${done} rows. At most ${max} rows waited in memory. ${clean}.`);
            }
          }
          $('.pp-go').addEventListener('click', go);
          $('.pp-stop').addEventListener('click', () => controller && controller.abort(new DOMException('Femi closed the export', 'AbortError')));
        },
        read: 'Push races ahead and the waiting count climbs into the hundreds. Pull keeps it at zero or one, and the stream at about 16. Stopping a pull export runs the generator\'s finally or cancels the stream.'
      }
    ],
    mistakes: [
      { wrong: 'Checking `if (stale) return` after `await fetch()` cancels the request.', right: 'It only hides the result. The full response still downloads and parses. Pass a `signal` and call `abort()`.' },
      { wrong: 'Aborting the fetch is enough; later steps cannot be stale.', right: 'Steps after the fetch can still finish late. Call `signal.throwIfAborted()` after each one, or keep an ignore flag as well.' },
      { wrong: 'Adding an abort listener to a page-wide signal is harmless.', right: 'It lives as long as the signal, with everything its closure reaches. Remove it in `finally` or use `{ once: true }` plus removal.' },
      { wrong: 'A timeout needs `setTimeout` and a separate controller.', right: '`AbortSignal.timeout(ms)` does it, and `AbortSignal.any()` combines it with the user\'s signal.' },
      { wrong: '`break` in a `for await` loop stops the generator immediately.', right: 'It calls `return()`, which waits for an `await` already in progress. Interrupting a slow step needs a signal.' },
      { wrong: '`for await (const e of events.on(emitter, "data"))` has backpressure because it is a loop.', right: 'The source still pushes; `events.on()` queues every event. Backpressure needs a pull source or a stream that respects its high water mark.' },
      { wrong: 'Aborting a POST request undoes it.', right: 'The server may already have done the work. Do not tie saves and payments to navigation signals; make them idempotent.' }
    ],
    say: [
      'Ignoring a stale response only fixes the screen; the full download and parse still happen. Real cancellation passes an AbortSignal into fetch and every other step, so abort stops the transfer and the server sees the connection close.',
      'I combine the reasons to stop with AbortSignal.any: the user\'s controller, a page or component controller, and AbortSignal.timeout. The rejection carries the reason, so the UI can stay silent for AbortError and show a message for TimeoutError. After async steps I call throwIfAborted.',
      'My own helpers accept a signal, check it first, reject with signal.reason, and remove their abort listener when they finish, because a listener left on a long-lived signal keeps its closure alive.',
      'For streams of data I use pull: an async generator or a ReadableStream only produces when the reader asks, so a slow consumer slows the producer. break calls return, which runs finally to cancel the reader, but it cannot interrupt an await in progress, so the generator also takes the signal.'
    ],
    follow: [
      ['How do you cancel a fetch in a React effect?', 'Create an `AbortController` in the effect, pass its signal to `fetch`, and call `abort()` in the cleanup. React\'s documentation adds that if more async steps follow the fetch, an `ignore` flag set in the cleanup is the most reliable way to drop late results, so many effects use both.'],
      ['What is the difference between `AbortError` and `TimeoutError`?', 'Both are `DOMException`s. `abort()` without a reason produces an `AbortError`; `AbortSignal.timeout()` produces a `TimeoutError`. With `AbortSignal.any()` the rejection carries whichever reason fired first, so code can branch on `err.name`.'],
      ['Why not cancel a promise directly?', 'A promise represents a result, not the work. Many parts of a program can hold the same promise, so one of them cancelling it would surprise the others. A signal goes to the work itself, and only the code that owns the controller can abort it.'],
      ['How does a `ReadableStream` know when to pull?', 'It keeps a queue and a high water mark. It calls the source\'s `pull()` while the queue\'s total size is under the mark, and stops when the queue is full. `controller.desiredSize` tells the source how much room is left.'],
      ['What happens to a pending `fetch` when the user navigates to another page?', 'The browser stops the document\'s fetches when it unloads it. Within a single-page app nothing unloads, so routes and components must abort their own requests, typically with a controller per route or component.']
    ],
    quiz: [
      ['A search sets `stale = true` instead of aborting. How much of the stale response downloads?', 'All of it. Ignoring happens after the download and parse.'],
      ['What does `fetch` reject with after `AbortSignal.timeout(100)` fires?', 'A `DOMException` named `TimeoutError`.'],
      ['`AbortSignal.any([a, b])`, and `b` aborts with "left page". What is the combined signal\'s reason?', '"left page": the reason of the signal that aborted first.'],
      ['A `for await` loop runs `break` while the generator is paused at `yield`. Does its `finally` run?', 'Yes. `break` calls `return()`, which resumes the generator at the `yield` as a return.'],
      ['The generator is in the middle of `await fetch(...)` when `return()` is called. What happens?', '`return()` waits for that step to finish. Only a signal passed to `fetch` can stop it early.'],
      ['Why does `events.on()` not give backpressure?', 'The emitter pushes events whenever it likes; `events.on()` queues them all until the loop reads them.'],
      ['When does a `ReadableStream` with a high water mark of 16 stop calling `pull()`?', 'When 16 chunks are waiting in its queue.']
    ],
    takeaways: [
      'Ignoring a stale result still pays for the whole download; aborting stops it.',
      'Pass one `signal` through every layer; a layer that drops it keeps running.',
      'Combine the user, the page and a timeout with `AbortSignal.any()` and `AbortSignal.timeout()`.',
      'Give `abort()` a named reason and branch on `err.name`.',
      'Make your own helpers abortable and remove their abort listeners when they finish.',
      '`break` calls `return()`, which runs `finally` but cannot interrupt an `await` in progress.',
      'Push sources need a queue; pull sources and streams let the reader set the pace.',
      'Do not abort saves and payments on navigation; make them idempotent instead.'
    ],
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
      good: [
        'Ignoring a stale response still downloads it; pass one `AbortSignal` everywhere, combine user, page and timeout with `AbortSignal.any()`, and remove abort listeners when work ends.',
        '`break` calls `return()`, which runs `finally` but waits for an await in progress; pull sources (async generators, `ReadableStream`) give backpressure, push sources need unbounded queues.'
      ],
      code: { lang: 'js', tags: ['javascript', 'async', 'streams', 'abortcontroller'], src: "searchController?.abort(new DOMException('Replaced', 'AbortError'));\nsearchController = new AbortController();\nconst signal = AbortSignal.any([searchController.signal, page.signal, AbortSignal.timeout(8000)]);\nconst res = await fetch(url, { signal });" }
    }
  });
})();
