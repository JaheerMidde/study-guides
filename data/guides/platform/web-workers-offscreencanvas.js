(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the page on the left, the worker on the right, one message between them.
  const fr = (page, msg, dir, worker, note, pc = bl, wc = ye) => `${T(12, 20, 'the page', 'd-dim')}${T(468, 20, 'the worker', 'd-dim')}${B(12, 32, 240, 76, pc, ...page)}${B(468, 32, 240, 76, wc, ...worker)}
    ${dir === 'r' ? A('M260 78 H458') : dir === 'l' ? A('M460 78 H262') : ''}${T(360, 62, msg, M + ' d-mid')}${T(12, 142, note)}`;

  registerGuide('web-workers-offscreencanvas', {
    schema: 2,
    id: 'web-workers-offscreencanvas', track: 'platform', order: 3, level: 'Medium',
    title: 'Web Workers: moving work off the main thread (and OffscreenCanvas)',
    concepts: ['performance', 'browser-apis', 'concurrency', 'canvas'],
    verified: '2026-12-25',
    goal: 'The owl station "Barn Nine" puts a microphone into the wood each night. In the morning, Sunniva opens the recording in the browser, and the page looks for owl calls. While it searches, nothing works: no button, no scrolling, not even the sign "please wait". By the end of this guide you will be able to move such work into a worker, hand over big data without copying it, stop it half way, draw a canvas from there, and say when a worker would make it only slower.',
    question: ['What is a Web Worker? When do you use one, and what does it cost?'],
    ask: [
      'Why does the page **freeze** at all, and how does a worker help?',
      'What can a worker **not** do?',
      'What is the difference between **copying** and **transferring**?',
      'What are a shared worker and a **service worker** for?',
      'When is a worker the **wrong** answer?'
    ],
    plain: 'You open a long recording, and the page goes on living. You see how far it is, you can scroll, and you can say stop. The search itself takes as long as before.',
    expects: [
      'That you say it exactly: a worker does not make the work **quicker**, it keeps the page **free**.',
      'That you know what is missing in there: no document, no window, no elements.',
      'That you know the price: starting, sending, and above all **copying**.',
      'That you can hand over an `ArrayBuffer` instead of copying it, and say what happens to the old one.',
      'That you think of errors, stopping, and old answers.',
      'That you **measure** first, and know the other ways: less work, smaller pieces, the server.'
    ],
    words: [
      ['Thread', 'One line of work. A computer can follow several at the same time.'],
      ['Main thread', 'The line in which your scripts, clicks, layout and drawing take turns.'],
      ['Web Worker', 'A script that runs in a line of its own, without the page.'],
      ['Dedicated worker', 'The normal one. It belongs to the page that started it.'],
      ['Shared worker', 'One worker for several tabs of the same site.'],
      ['Service worker', 'Stands between page and network. For offline use, not for calculating.'],
      ['`postMessage`', 'Sends data to the other side.'],
      ['Structured clone', 'The way in which the browser copies data for a message.'],
      ['Transfer', 'Giving away the memory itself. The sender has nothing afterwards.'],
      ['`ArrayBuffer`', 'A piece of plain memory. `Float32Array` and others are views of it.'],
      ['Detached', 'State of a buffer that was given away: its length is 0.'],
      ['`OffscreenCanvas`', 'A canvas that a worker can draw on.'],
      ['`SharedArrayBuffer`', 'Memory that both sides see at the same time.'],
      ['`terminate()`', 'Ends a worker at once, in the middle of a sentence.']
    ],
    prereqs: [
      ['event-loop', 'why a long task blocks clicks'],
      ['async-js', 'promises, because each answer comes later'],
      ['cancellation-abort-backpressure', 'stopping work with a signal']
    ],
    analogy: {
      title: 'the desk and the room behind it',
      paras: [
        'At the desk of the station sits **one** person. This person greets visitors, answers the telephone and hangs up signs. If the same person now listens to a recording of eight hours, nobody is greeted any more. So a second person sits in the room **behind**, with headphones. The room has no window and no door to the visitors. The two write **notes** to each other.',
        'The recording is on a heavy reel of tape. You can **copy** the whole reel and give away the copy. That takes time, and it takes the time of the person at the desk. Or you simply **hand over** the reel. That is done in a moment, but then the desk does not have it any more. And for the question "is it raining?", nobody writes a note to the room behind. Looking out of the window is quicker.'
      ]
    },
    figures: [
      {
        id: 'lines', viewBox: '0 0 720 232', title: 'The same work, on another line',
        desc: 'Two time lines above each other. Above, without a worker: click, then 400 milliseconds of searching, and three clicks have to wait until the end. Below, with a worker: the main line stays empty and answers the three clicks at once, the 400 milliseconds are in a second line.',
        caption: 'The search is **not** shorter. But the clicks do not have to wait for it.',
        svg: `${T(12, 20, 'without a worker', 'd-bold')}${T(12, 58, 'page', S)}${B(70, 36, 520, 34, bad, ['search for owls, 400 ms', 'd-small'])}${[180, 320, 460].map(x => `<path class="d-line d-dash" d="M${x} 84 V72"/>${T(x, 100, 'click', 'd-small d-mid')}`).join('')}${T(650, 58, 'answers', 'd-small d-mid')}
          <path class="d-line" d="M12 116 H708"/>${T(12, 140, 'with a worker', 'd-bold')}${T(12, 174, 'page', S)}<path class="d-line" d="M70 169 H700"/>${[180, 320, 460].map(x => B(x - 26, 154, 52, 30, ok, ['click', 'd-small'])).join('')}${T(12, 216, 'worker', S)}${B(76, 194, 520, 32, ye, ['search for owls, 400 ms', 'd-small'])}`
      },
      {
        id: 'can', viewBox: '0 0 720 208', title: 'What is there, and what is not?',
        desc: 'Left in green, there in a worker: calculating, fetch, timers, IndexedDB, WebAssembly, WebSocket, OffscreenCanvas. Right in red, not there: document and elements, window, localStorage, alert, measuring the layout.',
        caption: 'Everything that belongs to the **picture** is missing. Data and network are there.',
        svg: `${B(12, 12, 336, 184, ok)}${T(180, 38, 'in the worker', 'd-bold d-mid')}${['calculating, WebAssembly', 'fetch, WebSocket', 'timers, crypto', 'IndexedDB, the cache', 'OffscreenCanvas'].map((s, i) => T(180, 68 + i * 26, s, 'd-small d-mid')).join('')}
          ${B(372, 12, 336, 184, bad)}${T(540, 38, 'only in the page', 'd-bold d-mid')}${['document and all elements', 'window and its sizes', 'localStorage', 'alert and confirm', 'styles and layout'].map((s, i) => T(540, 68 + i * 26, s, 'd-small d-mid')).join('')}`
      },
      {
        id: 'copy', viewBox: '0 0 720 226', title: 'Copy or give away?',
        desc: 'One hour of sound, 115 megabytes. Above: copied, both sides have it, the page froze for 45 milliseconds, together 536 milliseconds. Below: given away, the page has length 0, the worker has it, the page froze for about 3 milliseconds, together 401 milliseconds.',
        caption: 'Measured in Node 24 on one computer. The numbers will be others on yours, but the order will not.',
        svg: `${T(12, 20, 'copied', 'd-bold')}${T(100, 20, 'postMessage(sound)', M)}${B(12, 32, 160, 46, bl, ['115 MB', 'd-bold'])}${A('M180 55 H258')}${B(266, 32, 160, 46, bl, ['115 MB', 'd-bold'])}${T(452, 50, 'longest freeze: 45 ms', 'd-warn')}${T(452, 72, 'all together: 536 ms', S)}
          <path class="d-line" d="M12 98 H708"/>${T(12, 124, 'given away', 'd-bold')}${T(120, 124, 'postMessage(sound, [sound.buffer])', M)}${B(12, 138, 160, 46, no, ['length 0', S])}${A('M180 161 H258', '-good')}${B(266, 138, 160, 46, ok, ['115 MB', 'd-bold'])}${T(452, 156, 'longest freeze: 3 ms', 'd-bold')}${T(452, 178, 'all together: 401 ms', S)}${T(12, 214, 'Without a worker: the page freezes for all of the 396 ms.', 'd-dim')}`
      },
      {
        id: 'kinds', viewBox: '0 0 720 198', title: 'Three with the same surname',
        desc: 'Dedicated worker: belongs to one page, for calculating, ends with the page. Shared worker: for several tabs of one site, for one common connection, ends with the last tab. Service worker: between page and network, for offline and push messages, started and stopped by the browser at any time.',
        caption: 'For heavy work, it is nearly always the **first** one.',
        svg: `${[['dedicated', ye, ['one page', 'calculating', 'ends with the page']], ['shared', gr, ['several tabs', 'one common connection', 'ends with the last tab']], ['service', gr, ['page and network', 'offline, push messages', 'the browser decides']]].map(([t, c, l], i) => { const x = 12 + i * 236; return `${B(x, 12, 224, 170, c)}${T(x + 112, 42, t, 'd-bold d-mid')}${l.map((s, k) => T(x + 112, 80 + k * 34, s, 'd-small d-mid')).join('')}`; }).join('')}`
      },
      {
        id: 'canvas', viewBox: '0 0 720 178', title: 'Who holds the brush?',
        desc: 'The canvas element stays in the page and shows the picture. transferControlToOffscreen gives a brush, which is sent to the worker. The worker draws, and the picture appears in the page without a message. From then on the page can not draw on it any more.',
        caption: 'The page keeps the frame on the wall. The worker gets the **brush**, once and for all.',
        svg: `${B(12, 30, 200, 110, bl, ['the canvas element', 'd-bold'], ['place, size, name', S])}${B(508, 30, 200, 110, ye, ['OffscreenCanvas', 'd-bold'], ['getContext, drawing', S])}${A('M220 60 H498')}${T(360, 48, 'transferControlToOffscreen()', M + ' d-mid')}${A('M500 112 H222', '-good')}${T(360, 134, 'the picture appears by itself', 'd-small d-mid')}${T(12, 168, 'If the page is blocked, the worker can go on drawing.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'morning', viewBox: '0 0 720 156', title: 'One morning at Barn Nine',
      desc: 'Seven frames with the page at the left and the worker at the right. The worker is started, the recording is given away, progress comes back, a click is answered in between, Sunniva stops and chooses another night, a late answer is ignored, the result comes back with its memory.',
      svg: `<g class="step-frame" data-caption="Step 1: the worker is started when the page is quiet, and not only at the click. Starting took about 40 to 60 milliseconds in our test.">${fr([['ready', 'd-bold']], 'new Worker()', 'r', ['wakes up', ['loads its script', S]], 'One worker for the whole page, and not one for each search.')}</g>
        <g class="step-frame" data-caption="Step 2: Sunniva chooses Monday night. The page gives the memory away and is free again.">${fr(['"searching…"', ['sound.length is 0', S]], '1: find + memory', 'r', [['Monday night', 'd-bold'], ['115 MB', S]], 'The question has the number 1. The answer will have the same.')}</g>
        <g class="step-frame" data-caption="Step 3: every 30 milliseconds, the worker says how far it is.">${fr(['30 percent', ['the bar grows', S]], '1: progress 0.3', 'l', ['searches', ['and takes a short breath', S]], 'In the short breath, it can also hear if somebody says stop.')}</g>
        <g class="step-frame" data-caption="Step 4: Sunniva scrolls, and opens the menu. Nothing jerks.">${fr([['scrolls, clicks', 'd-bold'], ['answered at once', S]], '', '', ['searches', ['on another line', S]], 'This is all that we wanted from the worker.', ok)}</g>
        <g class="step-frame" data-caption="Step 5: it was the wrong night. Sunniva presses stop and takes Tuesday.">${fr(['stop!', ['then: Tuesday', S]], 'stop 1, then 2: find', 'r', ['hears it', ['at the next breath', S]], 'Without breaths, only terminate() would help, and a new start.', bl, bad)}</g>
        <g class="step-frame" data-caption="Step 6: one last note about Monday was already on its way. The page does not know a question 1 any more, so it does nothing.">${fr([['1? Not open.', 'd-bold'], ['ignored', S]], '1: progress 0.5', 'l', ['Tuesday night', ['question 2', S]], 'This is what the numbers are for.', gr)}</g>
        <g class="step-frame" data-caption="Step 7: the answer comes back. The curve of the loudness is given away too, and not copied.">${fr([['120 calls in one hour', 'd-bold'], ['draws the list', S]], '2: result + memory', 'l', [['ready for more', 'd-bold'], ['stays awake', S]], 'The worker waits for the next night. It is ended when the page is left.', ok)}</g>`
    }],
    bigPicture: [
      'In a page, scripts, clicks, layout and drawing take turns on **one** line. As long as your loop is running, nothing else gets its turn. This is why the sign "please wait" does not even appear: to be painted, it would need a turn as well.',
      { figure: 'lines' },
      'A worker is a second line. It has its own memory and its own event loop. It knows nothing of your variables, and you know nothing of its. The two sides send messages to each other, and that is all.',
      'So say it exactly in an interview: a worker makes the page **responsive**. It does not make the search shorter. Including the sending, it even takes a little longer.'
    ],
    stepsIntro: [
      'We first ask whether it is needed at all. Then we start one, send data, number the questions, stop, and draw.'
    ],
    steps: [
      {
        title: 'measure, and first look for less work',
        body: [
          'Record the slow moment in the performance panel of the browser, on a weak device. A task over 50 milliseconds counts as long. Then ask in this order. Must it be done **at all**, or can it be kept from last time? Can it be done **better**, for example without going through the whole list for each row? Can the **server** do it? Can it be cut into **pieces**, with a pause after each?',
          'If all of that is not enough and it is really **calculating**, a worker is right: reading large files, sound and pictures, search indexes, encryption, WebAssembly.',
          'If the time goes into building elements, a worker does **not** help, because it has none. A table with 50,000 rows needs a list that builds only the visible part. This is the most frequent wrong turn.',
          { figure: 'can' }
        ]
      },
      {
        title: 'start one, and keep it',
        body: [
          { code: `const worker = new Worker(new URL('./owl.worker.js', import.meta.url), { type: 'module' });
worker.onmessage = ({ data }) => show(data);
worker.onerror = event => explain(event.message);
worker.postMessage({ sound, rate: 8000 });`, lang: 'js' },
          'With `new URL(…, import.meta.url)`, build tools such as Vite and webpack find the file and pack it separately. `type: "module"` allows `import` inside. Current browsers have had this since June 2023.',
          'Starting is not free. In our test it took 40 to 60 milliseconds until the first answer. So start **once**, best when the page is quiet, and keep the worker. A new worker for each key press is slower than no worker.',
          'If you have work for several, a small group is possible. `navigator.hardwareConcurrency` says how many lines the computer has. Take fewer than that, because the page and the other programs need some too.'
        ]
      },
      {
        title: 'send little, and send it flat',
        body: [
          'What you send is **copied**, with everything inside. Objects, arrays, dates, `Map` and `Set` go through. Functions and elements do not: `postMessage` throws an error at once. And an object of your own class arrives **without** its methods, and there is no error for this.',
          'The copying is done partly in **your** line, before `postMessage` comes back. So you can block the page with the very thing that should set it free. What costs the most is not the number of bytes, but the number of **objects**. In our test, 200,000 small objects needed about 150 milliseconds. The same data in three flat arrays, `Float64Array` and `Uint8Array`, needed about 1.',
          'So: let the worker fetch and read the file **itself**, if it can. Then only a short address goes in, and only the result comes out.'
        ]
      },
      {
        title: 'give memory away instead of copying it',
        body: [
          { figure: 'copy' },
          'The second argument of `postMessage` is a list of what you **give away**. It takes `ArrayBuffer`, `ImageBitmap`, `MessagePort` and `OffscreenCanvas`. The memory itself changes its owner, however big it is.',
          'Afterwards it is gone on your side. The buffer is "detached", its length is 0. Who still wants to draw the curve from it gets an empty curve, and often no error. If you need it on both sides, copy it, or let the worker send it back with the result.',
          'Mind the small word: a `Float32Array` is only a view. What is given away is `sound.buffer`. If you write `[sound]`, you get an error, and if you leave out the list, it is copied without a word.'
        ]
      },
      {
        title: 'number the questions, and answer every one',
        body: [
          'A worker knows only messages. If you ask twice, two answers come, and nobody says which belongs to which. So each question gets a **number**, and the answer brings the number back. Around this, you can build a function `ask()` that gives a promise. It is about twenty lines, you see them below. The library Comlink does the same, and makes it look like a normal call.',
          'Errors need care. An error in the job must be caught and sent back as an answer, otherwise the promise waits for ever. And if the script of the worker itself cannot be loaded, or breaks at the start, only `onerror` hears it. Then end **all** open questions with an error, and do the work in the page, or say that it does not work.'
        ]
      },
      {
        title: 'stop, in two ways',
        body: [
          'The hard way is `worker.terminate()`. It works at once, in the middle of a loop. But the worker is gone, and the next question needs a new one.',
          'The soft way is a message "stop". But a worker that runs in a loop does not read any messages, just like a page. So it has to take a **breath** from time to time: every 30 milliseconds it lets go of its line for a moment. In this moment, the message comes in. We use a `MessageChannel` for it, because `setTimeout` waits at least 4 milliseconds each time when it is repeated in a chain.',
          { stepper: 'morning' },
          'The page does not wait for the worker to hear it. It forgets the question at once, and everything that still comes with this number is ignored.'
        ]
      },
      {
        title: 'draw in the worker',
        body: [
          { figure: 'canvas' },
          'The picture of the sound, with thousands of columns, takes long to draw. With `canvas.transferControlToOffscreen()` you get an object that you can give away, and the worker draws on it as usual. All current browsers have had this since March 2023.',
          { code: `// page
const brush = canvas.transferControlToOffscreen();
worker.postMessage({ brush, width: 1200, height: 300 }, [brush]);

// worker
self.onmessage = ({ data: { brush, width, height } }) => {
  brush.width = width; brush.height = height;      // the worker can not ask the page for sizes
  const c = brush.getContext('2d');
  c.fillRect(10, 20, 30, 40);
};`, lang: 'js' },
          'Three things surprise people. It can be done only **once** for each canvas, which hurts in React, where an effect may run twice while you develop. The page must send each new size, because the worker cannot measure. And clicks still arrive in the page, so you must pass on their position.',
          'It is worth it for much drawing: maps, games, sound, charts with many points. For a chart with 30 bars, it is only more code. We could not run these lines in a real browser.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The three kinds' },
      { figure: 'kinds' },
      'A shared worker makes sense for one connection to the server that all tabs use. Chrome on Android got it only in May 2026, so many phones do not have it yet. A **service** worker is something else altogether: it answers requests, and the browser may end it at any time. It has a guide of its own.',
      { h3: 'Which way out of a frozen page?' },
      { table: { title: 'What takes the time?', head: ['Cause', 'Try this', 'Worker?'], rows: [['too many elements', 'build only the visible part', 'no'], ['the same calculation again and again', 'keep the result', 'no'], ['a slow way, such as a loop in a loop', 'a `Map`, sorting once', 'not yet'], ['a loop of 5 milliseconds', 'leave it', 'no'], ['many short pieces, all in one go', 'pauses between them', 'maybe'], ['long calculation, large file, sound, pictures', 'send it away', '**yes**']] } },
      { callout: { kind: 'staff', paras: ['"The page is slow, so we take workers" is a decision without a reason. Say which task is long, how long it is on a weak phone, and what remains in the page afterwards. The last point is the one that is forgotten.'] } }
    ],
    staffIntro: 'A senior answer talks about where the line between the two sides is drawn, about common memory, about delivery, and about proof.',
    staffPoints: [
      { title: 'Cut where little passes through', body: [
        'A good cut sends little and seldom. "Here is the address of the file, give me the list of calls" is good. "Here is one row, format it", 5,000 times, is bad. In our test, the way there and back took about 0.1 milliseconds, so 5,000 of them need half a second for nothing but post. Often it is best to let the **data live** in the worker: it holds the whole recording or the whole index, and the page only gets the small part that is on the screen.'
      ] },
      { title: 'Common memory is a different contract', body: [
        'With a `SharedArrayBuffer`, both sides see the same memory, and nothing is sent. But then two lines can write to the same place at the same time, and you need `Atomics` to put them in order. These errors come once in a thousand runs. The page also needs two security headers, COOP and COEP, and they can break foreign frames and pictures on it. Take it for WebAssembly with several threads, or for sound with very short delays. For everything else, give memory away.'
      ] },
      { title: 'A second program that has to be delivered', body: [
        'A worker is its own file, with its own copy of each library that it uses. If the page and the worker both import a date library, it is loaded twice. The security rules of the page need `worker-src`. And after a release, an old page may ask for a worker file that does not exist any more. So keep old files for some days, and give the messages a version if both sides can be of different age.'
      ] },
      { title: 'Prove that it helped', body: [
        'The time for the search will not get better, so do not promise it. Measure what the user feels: the time from a click to the next picture, INP, on this page and at this moment. Do it before and after, with real visitors and on weak phones. There, a second worker fights with the page for few slow processors. If the number does not move, take the worker out again. It is a cost for everybody who reads the code.'
      ] }
    ],
    walks: [
      { label: 'ask.js: the page asks, with numbers', lang: 'js',
        code: `// The page's side. Each question has a number, and the answer comes back with the same number.
export function createAsker(port) {
  const open = new Map(); let last = 0;
  port.onmessage = ({ data: { id, result, error, progress } }) => {
    const job = open.get(id); if (!job) return;                          // stopped, or from an earlier life
    if (progress !== undefined) return job.onProgress?.(progress);
    open.delete(id); error ? job.reject(new Error(error)) : job.resolve(result);
  };
  return {
    ask(job, data, { transfer = [], signal, onProgress } = {}) {
      const id = ++last;
      return new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(signal.reason);
        open.set(id, { resolve, reject, onProgress });
        signal?.addEventListener('abort', () => { if (open.delete(id)) { port.postMessage({ stop: id }); reject(signal.reason); } }, { once: true });
        port.postMessage({ id, job, data }, transfer);                   // what stands in transfer is given away, not copied
      });
    },
    fail(error) { for (const { reject } of open.values()) reject(error); open.clear(); },   // worker.onerror calls this
  };
}`,
        notes: [
          '`port` is a worker or one end of a `MessageChannel`. This makes the file testable without a worker.',
          'At a stop, the promise ends **at once**. What the worker still sends finds no open question.'
        ] },
      { label: 'serve.js: the worker answers, and takes a breath', lang: 'js',
        code: `// The worker's side. jobs: { name: async (data, { stopped, pause, progress }) => result }
export function serve(port, jobs) {
  const stopped = new Set(), breath = new MessageChannel(), waiting = [];
  breath.port1.onmessage = () => waiting.shift()?.();
  const pause = () => new Promise(done => { waiting.push(done); breath.port2.postMessage(0); });   // lets a waiting message come in

  port.onmessage = async ({ data: { id, job, data, stop } }) => {
    if (stop) return stopped.add(stop);
    try {
      const out = await jobs[job](data, { stopped: () => stopped.has(id), pause, progress: p => port.postMessage({ id, progress: p }) });
      if (!stopped.has(id)) port.postMessage({ id, result: out?.result ?? out }, out?.transfer ?? []);
    } catch (error) { port.postMessage({ id, error: String(error?.message ?? error) }); }
    stopped.delete(id);
  };
  return () => { port.onmessage = null; breath.port1.close(); };
}`,
        notes: [
          'Our first version shared one breath for all workers in the process, and the test for "stop" failed. Now each has its own.',
          'Each error becomes an answer. No question stays open.'
        ] },
      { label: 'calls.js: the real work', lang: 'js',
        code: `const TONES = [300, 350, 400, 450, 500];                                    // an owl calls somewhere here, in hertz

// How strong is one tone in this piece? (Goertzel's method)
function strength(sound, from, to, tone, rate) {
  const k = 2 * Math.cos(2 * Math.PI * tone / rate); let a = 0, b = 0;
  for (let i = from; i < to; i++) { const c = sound[i] + k * a - b; b = a; a = c; }
  return Math.sqrt(Math.max(0, a * a + b * b - k * a * b)) * 2 / (to - from);
}

// One number for each tenth of a second, then the places where an owl calls.
export async function findCalls({ sound, rate, limit = 0.3 }, { stopped = () => false, pause = async () => {}, progress = () => {} } = {}) {
  const step = rate / 10, loud = new Float32Array(Math.floor(sound.length / step));
  let since = performance.now();
  for (let i = 0; i < loud.length; i++) {
    for (const tone of TONES) loud[i] = Math.max(loud[i], strength(sound, i * step, (i + 1) * step, tone, rate));
    if (performance.now() - since > 30) { progress(i / loud.length); await pause(); if (stopped()) return null; since = performance.now(); }
  }
  const calls = []; let from = -1;
  for (let i = 0; i <= loud.length; i++) {
    const on = i < loud.length && loud[i] > limit;
    if (on && from < 0) from = i; if (!on && from >= 0) { calls.push([from / 10, i / 10]); from = -1; }
  }
  return { result: { calls, loud }, transfer: [loud.buffer] };
}

export function night(seconds, rate = 8000) {                              // a pretended recording: wind, and an owl every 30 seconds
  const sound = new Float32Array(seconds * rate);
  for (let i = 0; i < sound.length; i++) { const t = i / rate; sound[i] = 0.05 * Math.sin(i * 0.7) + (t % 30 > 10 && t % 30 < 12 ? 0.8 * Math.sin(2 * Math.PI * 400 * t) : 0); }
  return sound;
}`,
        notes: [
          'It knows nothing of workers. It gets three functions, and works without them too. So it can be tested alone, and run in the page if no worker can be started.',
          '`transfer` says what is given back without copying.'
        ] },
      { label: 'worker.test.js: with a real thread', lang: 'js',
        code: `// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest';
import { createAsker } from './ask.js';
import { serve } from './serve.js';
import { findCalls, night } from './calls.js';
import { start } from './start.mjs';

const ends = []; afterEach(async () => { while (ends.length) await ends.pop()(); });
function pair(jobs) { const { port1, port2 } = new MessageChannel(); const end = serve(port2, jobs); ends.push(() => { end(); port1.close(); }); return Object.assign(createAsker(port1), { port: port1 }); }
const wait = ms => new Promise(r => setTimeout(r, ms));

test('finds the owl: every 30 seconds, for two seconds', async () => {
  expect((await findCalls({ sound: night(90), rate: 8000 })).result.calls).toEqual([[10, 12], [40, 42], [70, 72]]);
});

test('answers find their question, also in another order', async () => {
  const { ask } = pair({ slow: async x => { await wait(20); return x * 2; }, quick: async x => x + 1 }); const order = [];
  expect(await Promise.all([ask('slow', 5).then(r => (order.push('slow'), r)), ask('quick', 5).then(r => (order.push('quick'), r))])).toEqual([10, 6]);
  expect(order).toEqual(['quick', 'slow']);
});

test('an error in the job comes back as an error', async () => {
  const { ask } = pair({ bad: async () => { throw new Error('no sound'); } });
  await expect(ask('bad')).rejects.toThrow('no sound'); await expect(ask('nobody knows this')).rejects.toThrow();
});

test('Stop: the page hears at once, the worker at the next breath', async () => {
  let rounds = 0; const { ask } = pair({ long: async (x, { stopped, pause }) => { while (!stopped()) { rounds++; await pause(); } } });
  const stop = new AbortController(), job = ask('long', null, { signal: stop.signal }); await wait(10); stop.abort();
  await expect(job).rejects.toMatchObject({ name: 'AbortError' }); await wait(10); const then = rounds; await wait(20); expect(rounds).toBe(then); expect(then).toBeGreaterThan(3);
});

test('a worker that dies answers all open questions', async () => {
  const asker = pair({ never: () => new Promise(() => {}) }), job = asker.ask('never'); asker.fail(new Error('the worker is gone')); await expect(job).rejects.toThrow('gone');
});

test('a real worker thread: given away, not copied, with progress', async () => {
  const owl = start('./owl.worker.js'); ends.push(() => owl.terminate());
  const sound = night(600), steps = vi.fn(), { calls, loud } = await owl.ask('findCalls', { sound, rate: 8000 }, { transfer: [sound.buffer], onProgress: steps });
  expect(calls).toHaveLength(20); expect(loud).toHaveLength(6000); expect(sound.length).toBe(0); expect(steps).toHaveBeenCalled();
});

test('what cannot go through', () => {
  expect(() => structuredClone({ f() {} })).toThrow(/could not be cloned/);
  class Owl { name = 'Bo'; call() { return 'huu'; } } const copy = structuredClone(new Owl()); expect([copy.name, copy.call]).toEqual(['Bo', undefined]);
});`,
        notes: [
          'All 7 tests passed with Vitest 5.1.2 on Node 24. `start.mjs` gives a worker of Node the form of a worker in the browser.',
          'Not tested: a real browser, a phone, and `OffscreenCanvas`.'
        ] },
      { label: 'What we measured', lang: 'text',
        code: `one hour of sound: 115 MB
in the page       total    396 ms  longest freeze    398 ms  calls 120
starting a worker           38 ms
worker, copied    total    536 ms  longest freeze     45 ms  calls 120
worker, given     total    401 ms  longest freeze    6.5 ms  calls 120  left here 0
there and back, tiny       0.1 ms
copy 200,000 objects       162 ms
copy the same as arrays    1.1 ms`,
        notes: [
          'One run in Node 24, with a pretended recording. In other runs, the freeze with "given" was between 2.6 and 6.5 milliseconds, and the start between 38 and 59.',
          'A browser on a phone will show other numbers. Measure there before you decide.'
        ] }
    ],
    demos: [
      {
        title: 'Freeze this page for a moment',
        intro: 'Start the work in one of three ways, and press "Count" as quickly as you can while it is running.',
        markup: `<div class="demo-controls"><label>Where <select class="ww-where"><option value="page">in the page, in one go</option><option value="pieces">in the page, in pieces</option><option value="worker">in a worker</option></select></label><button type="button" class="ww-go">Work for 1.5 seconds</button><button type="button" class="ww-count">Count: 0</button></div>
          <div class="demo-stage"><div class="ww-track" aria-hidden="true"><i class="ww-dot"></i></div></div><p class="demo-readout ww-read" aria-live="polite"></p>`,
        css: '.ww-track{height:26px;border:1px solid #8791a7;border-radius:13px;position:relative;overflow:hidden}.ww-dot{position:absolute;top:3px;left:0;width:18px;height:18px;border-radius:50%;background:#fbbf24}:root[data-theme="light"] .ww-dot{background:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), MS = 1500; let count = 0, busy = false, last = 0, gap = 0, before = 0;
          const say = t => G.put($('.ww-read'), t);
          function tick(now) { if (!root.isConnected) return; if (busy && last) gap = Math.max(gap, now - last); last = now; $('.ww-dot').style.left = (now / 25 % 94) + '%'; requestAnimationFrame(tick); }
          requestAnimationFrame(tick);
          const burn = ms => { const end = performance.now() + ms; let x = 0; while (performance.now() < end) x += Math.sqrt(x + 1); return x; };
          function done(how) { requestAnimationFrame(() => requestAnimationFrame(() => { busy = false; $('.ww-go').disabled = false; say(how + ': the longest time without a new picture was about ' + Math.round(gap) + ' ms. Clicks counted meanwhile: ' + (count - before) + '.'); })); }
          function viaWorker() {
            let url, w; const back = t => { if (url) URL.revokeObjectURL(url); if (w) w.terminate(); done(t); };
            try { url = URL.createObjectURL(new Blob(['onmessage=e=>{const end=performance.now()+e.data;let x=0;while(performance.now()<end)x+=Math.sqrt(x+1);postMessage(x)}'], { type: 'text/javascript' })); w = new Worker(url); w.onmessage = () => back('In a worker'); w.onerror = () => back('The worker could not start'); w.postMessage(MS); }
            catch { back('There is no worker here'); }
          }
          $('.ww-count').addEventListener('click', () => { count++; G.put($('.ww-count'), 'Count: ' + count); });
          $('.ww-go').addEventListener('click', () => {
            if (busy) return; const where = $('.ww-where').value; busy = true; gap = 0; before = count; $('.ww-go').disabled = true; say('Working…');
            if (where === 'worker') return viaWorker();
            if (where === 'page') return void setTimeout(() => { burn(MS); done('In one go'); }, 60);
            let left = MS; (function piece() { burn(12); left -= 12; left > 0 ? setTimeout(piece, 0) : done('In pieces'); })();
          });
          say('Choose a way and start. The dot shows whether the page is alive.');
        },
        read: 'In one go, the dot stands still and your clicks come only at the end. In pieces, it lives, but the work takes longer. In a worker, it does not notice anything.'
      },
      {
        title: 'Is a worker worth it here?',
        intro: 'Set how long the work is and what must be sent. The numbers for sending come from our own measurement.',
        markup: `<div class="demo-controls"><label>The work takes <input type="range" class="wr-work" min="0" max="6" value="4"></label><label>What is sent <select class="wr-kind"><option value="flat">flat memory, copied</option><option value="give">flat memory, given away</option><option value="rows">many small objects</option></select></label><label>How much <input type="range" class="wr-size" min="0" max="4" value="2"></label></div>
          <div class="demo-stage wr-bars"></div><p class="demo-readout wr-read" aria-live="polite"></p>`,
        css: '.wr-bars{display:grid;gap:10px}.wr-row{display:grid;grid-template-columns:110px 1fr 74px;gap:8px;align-items:center}.wr-row b{display:block;height:20px;border-radius:5px;min-width:2px;background:#f87171}.wr-row b.wr-ok{background:#34d399}:root[data-theme="light"] .wr-row b{background:#b91c1c}:root[data-theme="light"] .wr-row b.wr-ok{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), WORK = [1, 5, 20, 50, 200, 400, 2000], SIZE = [1, 5, 20, 100, 200];
          function draw() {
            const work = WORK[$('.wr-work').value], size = SIZE[$('.wr-size').value], kind = $('.wr-kind').value, rows = size * 5000;
            const send = kind === 'give' ? 1 : kind === 'flat' ? size * 0.4 : rows * 0.0007, max = Math.max(work, send, 1);
            const bar = (n, v) => G.el('div', { class: 'wr-row' }, G.el('span', {}, n), (() => { const b = G.el('b', { class: v <= 50 ? 'wr-ok' : '' }); b.style.width = Math.max(1, v / max * 100) + '%'; return b; })(), G.el('span', {}, (v < 10 ? v.toFixed(1) : Math.round(v)) + ' ms'));
            G.put($('.wr-bars'), bar('page, frozen', work), bar('worker, frozen', send));
            const what = kind === 'rows' ? rows.toLocaleString('en-GB') + ' objects' : size + ' MB';
            G.put($('.wr-read'), 'Work of ' + work + ' ms, sending ' + what + '. ' + (work <= 20 ? 'Leave it in the page. Nobody notices this.' : send >= work ? 'The sending freezes the page as long as the work would. Send something else.' : send > 50 ? 'The worker helps, but the sending alone is a long task. Flat memory would be better.' : work <= 50 ? 'On the border. On a weak phone it is a long task, so measure there.' : 'Yes, a worker is right here.'));
          }
          root.querySelectorAll('input,select').forEach(e => e.addEventListener('input', draw)); draw();
        },
        read: 'Try "many small objects" with the largest amount. The way of sending decides as much as the work.'
      }
    ],
    mistakes: [
      { wrong: 'A worker makes the calculation quicker.', right: 'It takes the same time, plus the sending. But the page stays free.' },
      { wrong: 'The table is slow, so we build its rows in a worker.', right: 'A worker has no elements. Build only the visible rows.' },
      { wrong: 'A new worker for each search.', right: 'Start one and keep it. Starting costs tens of milliseconds.' },
      { wrong: 'Send 200,000 objects over, and wonder about the freeze.', right: 'Send flat arrays, give the memory away, or let the worker fetch the data itself.' },
      { wrong: 'Use the buffer in the page after it was given away.', right: 'Its length is 0. Let it come back with the result, or keep a copy.' },
      { wrong: 'The first answer that comes is the answer to my last question.', right: 'Give each question a number, and ignore the ones that are not open.' },
      { wrong: 'A service worker is a good place for heavy calculations.', right: 'It stands between page and network. Take a dedicated worker.' }
    ],
    say: [
      'A worker runs a script on a second line. It does not make the work quicker, but clicks and drawing do not have to wait for it.',
      'It has no access to the page. Both sides send messages, and these are copied. Large memory I give away with the transfer list, and afterwards it is empty on my side.',
      'I start one worker and keep it, give each question a number, send errors back as answers, and let the worker take short breaths, so that it can hear a stop.',
      'Before all this, I measure. If elements are the problem, a worker does not help. If the work takes 5 milliseconds, it is not worth it.'
    ],
    follow: [
      ['How would you use this in React?', 'I create the worker outside of the components or in an effect, and end it in the clean-up. A hook gives back `ask`. In an effect that searches, I pass the signal of an `AbortController` and call `abort()` in the clean-up, so an old search does not overwrite a new one. With `OffscreenCanvas` I take care that `transferControlToOffscreen` runs only once for each element, because Strict Mode runs effects twice in development. I give the canvas a new `key` or keep the brush in a ref.'],
      ['Could you do it without a worker, with pauses?', 'Often yes. I work for some milliseconds, then let the page have its turn, and go on. There is `scheduler.yield()` for this, but not in Safari, so I need a second way with `MessageChannel` or `setTimeout`. This is good if the work needs the page, for example elements. The price is that the work takes longer, and each piece must be short on a **weak** device too. For pure calculating over half a second, I prefer the worker.'],
      ['What happens to a worker when the tab is in the background?', 'It goes on, as a rule. Timers of the page are slowed down in the background, and those in workers much less. This is why some people put a clock into a worker. But on a phone, the system can freeze or end the whole page, with all its workers. So for things that must not be lost, I save steps in IndexedDB, and do not rely on the worker.'],
      ['How do you find an error in a worker?', 'In the developer tools, each worker has its own entry with a console and breakpoints, and the performance panel shows its line below the main one. For the visitors, I need my own report: `onerror` and `messageerror` on the page side, and `unhandledrejection` inside of the worker. Error tools often do not start in workers by themselves. I also send the number and the name of the question with it.'],
      ['Can a worker start other workers?', 'Yes, dedicated workers can do that in all current browsers. For example, one of them can hold the data and share out the pieces to three others. But I would first try with one. Each more needs memory and a start, and on a phone with few quick processors, four workers are not four times as quick.']
    ],
    quiz: [
      ['A search takes 400 ms in the page. How long does it take in a worker?', 'About 400 ms, plus starting and sending. Only the page is free meanwhile.'],
      ['Name three things that do not exist in a worker.', 'For example `document`, `window` and `localStorage`.'],
      ['What is `sound.length` after `postMessage(sound, [sound.buffer])`?', '0. The memory was given away.'],
      ['What is slower to send: 200,000 small objects, or the same data in three flat arrays?', 'The objects, in our test more than 100 times slower.'],
      ['Why does a worker in a long loop not hear "stop"?', 'It reads messages only when its own line is free. It has to take a breath.'],
      ['A page builds 50,000 table rows and freezes. Does a worker help?', 'No. Elements exist only in the page. Build the visible rows only.'],
      ['What can the page no longer do after `transferControlToOffscreen()`?', 'Draw on this canvas itself, or give the control away a second time.']
    ],
    takeaways: [
      'Not quicker, but free: that is what a worker gives.',
      'First less work, then pieces, then a worker.',
      'No elements in there, only data and network.',
      'Objects are expensive to send, flat memory is cheap.',
      'What you give away is gone on your side.',
      'One worker, kept, with numbered questions.',
      'Breaths make it possible to stop.',
      'Measure the click, not the search.'
    ],
    related: ['service-worker-caching-strategies', 'inp-5000-filter-optimization', 'webassembly-when-it-wins', 'event-loop', 'virtualisation'],
    staff: [
      'Let the data live in the worker, and send only what is visible.',
      'Avoid common memory until WebAssembly or sound needs it.',
      'Keep old worker files for some days after a release.',
      'Show with INP that it helped, or take it out again.'
    ],
    sources: [
      ['MDN: Using Web Workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm'],
      ['MDN: Transferable objects', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects'],
      ['MDN: OffscreenCanvas', 'https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas'],
      ['MDN: SharedArrayBuffer', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer'],
      ['WHATWG HTML: Web workers', 'https://html.spec.whatwg.org/multipage/workers.html'],
      ['web.dev: Long tasks, and how to split them', 'https://web.dev/articles/optimize-long-tasks'],
      ['Comlink', 'https://github.com/GoogleChromeLabs/comlink']
    ],
    portal: {
      good: [
        'A worker frees the page, it does not speed the work up. No `document`/`window`/`localStorage`. Start one and keep it; number the questions; send errors back; `terminate()` or a stop message heard between slices.',
        '`postMessage` copies (many small objects are the slow part, flat typed arrays are cheap); `postMessage(x, [x.buffer])` gives the memory away and leaves length 0. `OffscreenCanvas` = drawing in the worker, once per canvas. Not for DOM-heavy pages or 5 ms loops.'
      ],
      code: { lang: 'js', tags: ['performance', 'browser-apis', 'concurrency'], src: "// Page side: promises over postMessage. port = new Worker(new URL('./w.js', import.meta.url), { type: 'module' })\nfunction createAsker(port) {\n  const open = new Map(); let last = 0;\n  port.onmessage = ({ data: { id, result, error } }) => {\n    const job = open.get(id); if (!job) return;           // stopped, or an old answer\n    open.delete(id); error ? job.reject(new Error(error)) : job.resolve(result);\n  };\n  port.onerror = e => { for (const j of open.values()) j.reject(new Error(e.message)); open.clear(); };\n  return (job, data, { transfer = [], signal } = {}) => new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const id = ++last; open.set(id, { resolve, reject });\n    signal?.addEventListener('abort', () => { if (open.delete(id)) { port.postMessage({ stop: id }); reject(signal.reason); } }, { once: true });\n    port.postMessage({ id, job, data }, transfer);        // [data.sound.buffer] is given away, not copied\n  });\n}\n// Worker side: every error becomes an answer; long loops must pause to hear { stop }\nfunction serve(port, jobs) {\n  const stopped = new Set();\n  port.onmessage = async ({ data: { id, job, data, stop } }) => {\n    if (stop) return stopped.add(stop);\n    try { const result = await jobs[job](data, () => stopped.has(id)); if (!stopped.has(id)) port.postMessage({ id, result }); }\n    catch (e) { port.postMessage({ id, error: String(e?.message ?? e) }); }\n    stopped.delete(id);\n  };\n}" }
    }
  });
})();
