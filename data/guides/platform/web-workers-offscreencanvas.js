(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('web-workers-offscreencanvas', {
    schema: 3,
    id: 'web-workers-offscreencanvas',
    track: 'platform',
    order: 3,
    level: 'Medium',
    title: 'Web Workers: moving work off the main thread (and OffscreenCanvas)',
    concepts: ['performance', 'browser-apis', 'concurrency', 'canvas'],
    verified: '2026-12-29',
    goal: 'After this guide you can move heavy work out of the page so that it no longer freezes, and you know when this helps and when it does not.',
    ask: ['Why does the page **freeze** at all, and how does a worker help?', 'What can a worker **not** do?', 'What is the difference between **copying** and **transferring**?', 'What are a shared worker and a **service worker** for?', 'When is a worker the **wrong** answer?'],
    plain: 'Your page calculates something large, and for two seconds nothing reacts: no click, no scrolling. How can the page keep running meanwhile?',
    start: {
      know: 'You know functions, events and promises.',
      need: 'JavaScript in a page does everything one after the other, on one thread. A worker is a second JavaScript program beside it. We look at how the two talk to each other, and what you have to pay attention to.'
    },
    words: [
      ['Thread', 'A line of work. On one thread, one thing happens after the other.'], ['Main thread', 'The line on which your page runs: JavaScript, clicks, drawing.'], ['Web worker', 'A JavaScript file that runs on its own thread.'], ['postMessage', 'Sends a message to the other side.'], ['Structured clone', 'The way in which the browser copies a message.'], ['Transfer', 'Memory is handed over instead of copied.'], ['terminate', 'Ends a worker at once.'], ['OffscreenCanvas', 'A canvas on which a worker can draw.'], ['Service worker', 'Another kind: it is between page and network.'],
      ['SharedArrayBuffer', 'Memory that several threads see at the same time.'],
      ['Atomics', 'Operations on shared memory that nobody can interrupt.'],
      ['Cross-origin isolated', 'A state of the page that is a condition for shared memory. Two headers switch it on.'],
      ['MessageChannel', 'A line with two ends that one can give to two workers.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['First measure whether calculating is really the problem.', 'Start a worker and send it the task.', 'It answers with a message.', 'Send little, or hand over the memory.', 'Number the questions, and be able to stop.'] }
    ],
    lesson: [
      {
        title: 'Why the page freezes',
        body: [
          { word: ['Thread', 'Your JavaScript, all clicks and the drawing share **one** line.'] },
          { word: ['Main thread', 'If a function runs on it for two seconds, everything else waits for two seconds. After about 50 milliseconds people already notice it.'] },
          { demo: 0 },
          '`async` does not help here. A promise only means "go on later", but the calculation still runs on the same thread.',
          { think: { q: 'A `fetch` takes 3 seconds. Does the page freeze?', a: 'No. The network works outside your thread. Your code only waits, and waiting blocks nothing.' } }
        ]
      },
      {
        title: 'The first worker',
        body: [
          { word: ['Web worker', 'A file of its own. It starts with `new Worker(…)`:'] },
          { word: ['postMessage', 'Both sides only talk by messages: `postMessage` sends, `onmessage` receives.'] },
          { code: { label: 'in the page', lang: 'js', src: "const worker = new Worker(new URL('./primes.worker.js', import.meta.url), { type: 'module' });\n\nworker.onmessage = event => { output.textContent = event.data + ' prime numbers'; };\nworker.postMessage(5_000_000);        // send the task, and go on at once" } },
          { lines: { title: 'primes.worker.js', lang: 'js', rows: [
            ['self.onmessage = event => {', 'The worker waits for messages. `self` is the worker itself.'],
            ['  self.postMessage(countPrimes(event.data));', 'Calculate and send the result back. This may take a while, but the page stays usable.'],
            ['};', ''],
            ['function countPrimes(limit) {', 'Counts the prime numbers up to a limit. It is slow on purpose.'],
            ['  let count = 0;', 'The number found so far.'],
            ['  next: for (let n = 2; n <= limit; n++) {', 'Go through all numbers. `next:` is a name for this outer loop.'],
            ['    for (let d = 2; d * d <= n; d++) if (n % d === 0) continue next;', 'Look for a divisor. If there is one, `continue next` continues with the next number of the **outer** loop.'],
            ['    count++;', 'No divisor found, so it is a prime number.'],
            ['  }', ''],
            ['  return count;', 'Give back the count.'],
            ['}', '']
          ] } },
          'The line with `new URL(…, import.meta.url)` is the way in which Vite and other bundlers find the file.',
          { think: { q: 'Is the calculation finished faster in the worker?', a: 'No, it takes just as long, plus sending. But the page remains usable.' } }
        ]
      },
      {
        title: 'What a worker cannot do',
        body: [
          { table: { title: 'In the worker', head: ['Exists', 'Does not exist'], rows: [['`fetch`, timers, `crypto`', '`document`, the whole page'], ['IndexedDB', '`localStorage`'], ['`import`', '`window`'], ['`OffscreenCanvas`', '`alert`']] } },
          'So a worker **calculates** and the page **shows**. A worker cannot create table rows.',
          'If a table with 50,000 rows is slow, usually the elements are the problem, not the calculation. Then draw only the visible rows. A worker would not help.',
          { think: { q: 'What do you do first, before you build a worker?', a: 'Measure in the DevTools ("Performance"). Is the long bar yellow (JavaScript) or purple (layout)? Only with yellow can a worker help.' } }
        ]
      },
      {
        title: 'Copy or hand over',
        body: [
          { word: ['Structured clone', 'A message is **copied**. Both sides then have their own. Functions and DOM elements cannot be copied.'] },
          { play: { id: 'clone', title: 'Try it: copy and hand over', js: "// structuredClone does the same as postMessage\nconst product = { name: 'Pen', tags: ['blue'] };\nconst copy = structuredClone(product);\ncopy.tags.push('new');\nconsole.log('original:', product.tags, '| copy:', copy.tags);\n\ntry { structuredClone({ onClick() {} }); }\ncatch (error) { console.log('a function:', error.name); }\n\n// hand over instead of copying\nconst numbers = new Uint8Array(1_000_000);\nconst moved = structuredClone(numbers, { transfer: [numbers.buffer] });\nconsole.log('before:', numbers.length, '| now there:', moved.length);", task: 'What do you still have of `numbers` after handing it over?' } },
          { word: ['Transfer', 'With very large data copying is slow. Then hand over the **memory itself**: `postMessage(data, [data.buffer])`. That is immediate, but afterwards it is empty on your side.'] },
          { stepper: 'transfer' },
          'This works with typed arrays (`Uint8Array`, `Float64Array`) and pictures, not with normal objects. 200,000 small objects are especially slow to copy. Better let the worker load the data itself.',
          { think: { q: 'You still need the numbers in the page afterwards. What do you do?', a: 'Let the worker send them back together with the result. Or copy, if it is not that much.' } }
        ]
      },
      {
        title: 'Shared memory',
        body: [
          'Copying takes time. Handing over is quick, but then the sender has nothing any more. There is a third way: **both see the same memory**.',
          { word: ['SharedArrayBuffer', 'You send it once. After that page and worker read and write in the same place, without any message.'] },
          'That sounds wonderful, and it is dangerous. Two threads count at the same time:',
          { play: { id: 'race', title: 'Try it: two add one', task: 'Let both do `Atomics.add` at each step. What comes out then?', js: "// Adding 1 consists of three steps. Here we play the unlucky order by hand.\nconst memory = new Int32Array(new ArrayBuffer(4));         // in reality a SharedArrayBuffer\nconst a = memory[0];        // worker A reads 0\nconst b = memory[0];        // worker B reads 0, before A has written\nmemory[0] = a + 1;          // A writes 1\nmemory[0] = b + 1;          // B writes 1 as well\nconsole.log('two have counted, the result is', memory[0]);\n\nconst safe = new Int32Array(new ArrayBuffer(4));\nAtomics.add(safe, 0, 1);    // read, add, write: nobody can come in between\nAtomics.add(safe, 0, 1);\nconsole.log('with Atomics:', Atomics.load(safe, 0));" } },
          { word: ['Atomics', 'Functions for shared memory. `add`, `load` and `store` happen in one piece. And with `Atomics.wait` a worker can sleep until another wakes it with `Atomics.notify`.'] },
          'In the page itself `Atomics.wait` is forbidden, because it would freeze.',
          'Then why does not everybody use it? In 2018 an attack called Spectre became known. With a very exact clock, a page could guess secrets from the memory of other pages. And a shared memory **is** such a clock. Since then it only exists if the page seals itself off:',
          { word: ['Cross-origin isolated', 'The page is in a process of its own, and nothing from other sites may be loaded without permission. `crossOriginIsolated` then is `true`.'] },
          { code: { label: 'two headers', lang: 'http', src: "Cross-Origin-Opener-Policy: same-origin\nCross-Origin-Embedder-Policy: require-corp", notes: ['The first one is called COOP: other windows cannot reach this one. The second one is called COEP: each file from another site must explicitly allow being embedded.'] } },
          'The price is high. Pictures, videos and widgets from other domains no longer appear if their servers do not take part. Signing in with a pop-up of another provider can break. So use it only for the one page that needs it, for example the video editor.',
          { think: { q: 'When do you need shared memory at all?', a: 'Rarely. For WebAssembly with several threads, or for sound that must never stutter. For everything else handing over is enough.' } }
        ]
      },
      {
        title: 'Number the questions',
        body: [
          'If you send two tasks, two answers come back. Which one belongs to which? Give each a number, and wrap it in a promise:',
          { play: { id: 'asker', title: 'Try it: a promise for each question', wait: 200, js: "// a pretend worker: answers after a while, the second one faster\nconst worker = {\n  postMessage({ id, n }) {\n    setTimeout(() => this.onmessage({ data: { id, result: n * n } }), n === 3 ? 60 : 20);\n  },\n};\n\nconst open = new Map();\nlet last = 0;\nworker.onmessage = ({ data: { id, result } }) => {\n  open.get(id)?.(result);\n  open.delete(id);\n};\n\nfunction ask(n) {\n  return new Promise(resolve => {\n    const id = ++last;\n    open.set(id, resolve);\n    worker.postMessage({ id, n });\n  });\n}\n\nask(3).then(r => console.log('3 * 3 =', r));\nask(4).then(r => console.log('4 * 4 =', r));", task: 'The answers come in the wrong order. Why is the assignment still right?' } },
          'Start **one** worker and keep it. Starting takes some tens of milliseconds, too much for each key press.',
          { think: { q: 'What happens if there is an error in the worker?', a: 'Without precautions the promise waits forever. So catch errors in the worker and send them back as an answer.' } }
        ]
      },
      {
        title: 'Workers that talk to each other',
        body: [
          'One worker loads data, a second one draws. All messages go through the page: loader to page, page to drawer. If the page is busy, everything waits. Is there a direct line?',
          { word: ['MessageChannel', 'A line with two ends, `port1` and `port2`. Whatever is sent into one comes out of the other. You give one end to each worker.'] },
          { lines: { title: 'a direct line', lang: 'js', rows: [
            ['const { port1, port2 } = new MessageChannel();', 'A line with two ends.'],
            ['loader.postMessage({ out: port1 }, [port1]);', 'One end goes to the loader. In the list, because it is **handed over**.'],
            ['painter.postMessage({ in: port2 }, [port2]);', 'The other end to the painter.'],
            ['port.onmessage = event => draw(event.data);', 'In the painter: messages now come directly from the loader. `port` is the end that it was given.']
          ] } },
          { play: { id: 'channel', title: 'Try it: a line for one answer', task: 'Send two questions one after the other. Why do the answers not get mixed up?', js: "function worker(message, [port]) {                       // stands for the other side\n  setTimeout(() => { port.postMessage(message * 2); port.close(); }, 10);\n}\nfunction ask(question) {\n  return new Promise(resolve => {\n    const { port1, port2 } = new MessageChannel();       // a new line for each question\n    port1.onmessage = e => { resolve(e.data); port1.close(); };\n    worker(question, [port2]);                           // \"answer me on this line\"\n  });\n}\nPromise.all([ask(21), ask(5)]).then(answers => console.log(answers));" } },
          'This second use is elegant: each question brings along its own line for the answer. So no numbers are needed. The library Comlink works like this inside.',
          'The same tool is also used between a page and an `<iframe>`. After the first message with the check of the origin, both speak over the port, and nobody else can listen in.',
          { think: { q: 'Numbers or an own channel for each question?', a: 'Numbers are cheaper with very many small questions. A channel is simpler to read. For most apps the difference cannot be noticed.' } }
        ]
      },
      {
        title: 'Stop, and other workers',
        body: [
          { word: ['terminate', '`worker.terminate()` ends it immediately, in the middle of the calculation. Then you need a new one.'] },
          'Gentler: send a message "stop". But a worker that is calculating does not hear it. It must take a short break from time to time:',
          { code: { label: 'in the worker', lang: 'js', src: "for (let i = 0; i < parts; i++) {\n  calculatePart(i);\n  await new Promise(resolve => setTimeout(resolve));     // now messages can come in\n  if (stopped) return;\n}" } },
          { table: { title: 'Three kinds', head: ['Kind', 'Belongs to', 'For what'], rows: [['Web worker', 'one page', 'calculating'], ['Shared worker', 'several tabs of the same website', 'one common connection'], ['Service worker', 'the whole website', 'offline, answering requests']] } },
          { word: ['Service worker', 'It has a similar name but a different task. The browser may end it at any time. It is not suitable for calculating.'] },
          { word: ['OffscreenCanvas', 'With `canvas.transferControlToOffscreen()` you give a canvas to a worker. It then draws there, and the animation runs on smoothly even if the page is busy.'] },
          { demo: 1 },
          { think: { q: 'When is a worker the wrong answer?', a: 'With 5 milliseconds of work, with slow layout, and if a better method already solves it, for example not calculating with every key press.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Without a worker: breaks', body: [
        'You can also divide the work into small parts and pause in between with `scheduler.yield()` or `setTimeout`. That is simpler for medium amounts, but it takes longer in total.'
      ] },
      { title: 'Shared memory', body: [
        'With a `SharedArrayBuffer` both sides see the same memory without sending. For this the page needs special headers, and you must take care that both do not write at the same time.'
      ] },
      { title: 'Comfort: Comlink', body: [
        'The small library Comlink hides the messages. Then you write `await api.countPrimes(5000)` as with a normal function.'
      ] },
      { title: 'How many workers?', body: [
        '`navigator.hardwareConcurrency` says how many threads the device has. More workers than that make nothing faster. Mostly one is enough.'
      ] }
    ],
    walk: [
      'A reusable pair. First the side of the page:',
      { code: { label: 'asker.js', lang: 'js', src: "export function createAsker(worker) {\n  const open = new Map();\n  let last = 0;\n\n  worker.onmessage = ({ data: { id, result, error } }) => {\n    const question = open.get(id);\n    if (!question) return;                                  // was stopped\n    open.delete(id);\n    if (error) question.reject(new Error(error));\n    else question.resolve(result);\n  };\n\n  return function ask(job, data, { transfer = [], signal } = {}) {\n    return new Promise((resolve, reject) => {\n      const id = ++last;\n      open.set(id, { resolve, reject });\n      signal?.addEventListener('abort', () => {\n        if (!open.delete(id)) return;\n        worker.postMessage({ stop: id });\n        reject(signal.reason);\n      }, { once: true });\n      worker.postMessage({ id, job, data }, transfer);\n    });\n  };\n}" } },
      { code: { label: 'serve.js', lang: 'js', src: "// the side of the worker: serve(self, { sum, … })\nexport function serve(port, jobs) {\n  const stopped = new Set();\n\n  port.onmessage = async ({ data: { id, job, data, stop } }) => {\n    if (stop) { stopped.add(stop); return; }\n    try {\n      const result = await jobs[job](data, () => stopped.has(id));\n      port.postMessage({ id, result });\n    } catch (error) {\n      port.postMessage({ id, error: error.message });        // errors are answers too\n    }\n    stopped.delete(id);\n  };\n}" } },
      'And this is how it is used:',
      { code: { label: 'in the page and in the worker', lang: 'js', src: "// page\nconst ask = createAsker(new Worker(new URL('./jobs.worker.js', import.meta.url), { type: 'module' }));\nconst total = await ask('sum', numbers, { transfer: [numbers.buffer] });\n\n// jobs.worker.js\nimport { serve } from './serve.js';\nserve(self, {\n  sum: numbers => numbers.reduce((a, b) => a + b, 0),\n});" } },
      { lines: { title: 'What was thought of?', lang: 'js', rows: [
        ['id', 'Each answer finds its question.'],
        ['if (!question) return;', 'Late answers after a stop do no harm.'],
        ['error: error.message', 'No promise waits forever.'],
        ['transfer', 'Large memory is handed over.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A worker makes the calculation faster.', right: 'It takes the same time. But the page remains usable.' },
      { wrong: 'The table is slow, so build its rows in the worker.', right: 'It has no `document`. Draw only the visible rows.' },
      { wrong: 'A new worker for each task.', right: 'Start one and keep it.' },
      { wrong: 'Using the memory after handing it over.', right: 'Its length is then 0. Send it back, or copy.' },
      { wrong: 'A service worker for calculations.', right: 'It is for requests, and the browser may end it. Take a web worker.' },
      { wrong: 'Switching on COOP and COEP for the whole website.', right: 'Images from other sites, widgets and sign-in windows can break. Only for the page that needs shared memory.' }
    ],
    say: [
      'JavaScript, clicks and drawing share one thread. If something calculates for a long time there, everything waits. A worker runs on its own thread, so the page stays free. It does not become faster.',
      'A worker has no access to the page. Both sides send messages, and these are copied. Large memory I hand over with the transfer list, afterwards it is empty on my side.',
      'I start one worker and keep it, number the questions, and send errors back as answers. But first I measure: with slow layout or 5 milliseconds of work a worker does not help.'
    ],
    follow: [
      ['How do you use it in React?', 'Create the worker once in an effect or outside the component, end it in the clean-up, and ignore answers that no longer fit the present input.'],
      ['How do you find errors in a worker?', 'The DevTools show it as its own thread, with breakpoints. And `worker.onerror` reports errors while loading.'],
      ['Can a worker start further workers?', 'In most browsers yes. But mostly it is clearer if the page manages all of them.'],
      ['What happens in the background, if the tab is not visible?', 'Timers of the page are slowed down, a worker mostly goes on. On phones the system can stop everything.'],
      ['What does a `SharedArrayBuffer` need?', 'Two headers, COOP `same-origin` and COEP `require-corp`, so that the page is isolated. And `Atomics`, so that two threads do not overwrite each other.'],
      ['How do two workers talk directly?', 'With a `MessageChannel`. I give one port to each of them, and they no longer need the page.']
    ],
    quiz: [
      ['Why does a page freeze?', 'Because a long calculation occupies the main thread.'],
      ['How do page and worker talk?', 'With `postMessage` and `onmessage`.'],
      ['What does a worker not have?', '`document` and `window`.'],
      ['What happens to memory that was handed over?', 'It is empty on the old side.'],
      ['How do you assign answers to questions?', 'With a number.'],
      ['What do you do before you build a worker?', 'Measure.'],
      ['Two threads do `n = n + 1` at the same time. What can come out if n was 0?', '1. Both read 0 and both write 1. `Atomics.add` prevents this.']
    ],
    takeaways: [
      'One thread for everything in the page.',
      'The worker calculates, the page shows.',
      'Send little, or hand it over.',
      'One worker, numbered questions.',
      'Measure first.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 190', title: 'Two lines of work',
        desc: 'Above the page: clicks and drawing go on. Below the worker calculates. Messages go back and forth.',
        caption: 'While the worker calculates, the page can react to clicks.',
        svg: `${T(12, 26, 'page', 'd-dim d-small')}${['click', 'draw', 'click', 'draw'].map((n, i) => B(12 + i * 86, 34, 78, 38, i % 2 ? 'f-blue' : 'f-yellow', n)).join('')}${T(12, 128, 'worker', 'd-dim d-small')}${B(70, 136, 220, 40, 'f-green', 'calculates')}${A('M51 72 L84 132')}${A('M280 132 L306 76')}${T(110, 108, 'task', 'd-dim d-small d-mid')}${T(256, 108, 'result', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'transfer', viewBox: '0 0 360 160', title: 'Copy and hand over',
        desc: 'At first the page has 100 MB. Copied: both have 100 MB. Handed over: only the worker has it, the page has 0.',
        svg: frames([['100 MB', 'f-green', 'nothing', 'f-grey', '', 'At the beginning the data are in the page.'], ['100 MB', 'f-green', '100 MB', 'f-green', 'copy: takes time', 'Copied: both have everything. That takes time and twice the memory.'], ['0', 'f-red', '100 MB', 'f-green', 'hand over: at once', 'Handed over: immediate. But the page no longer has it.']].map(([a, ac, b, bc, n, t]) => [t, `${B(16, 36, 130, 64, ac, 'Page', a)}${B(214, 36, 130, 64, bc, 'Worker', b)}${n ? A('M146 68 H210') + T(180, 132, n, 'd-text d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Freeze or stay free',
        intro: 'The counter runs all the time. Let the page calculate for 1.5 seconds, and then a worker.',
        markup: `<div class="demo-controls"><button type="button" class="fz-p">Calculate in the page</button><button type="button" class="fz-w">Calculate in a worker</button></div><div class="demo-stage"><p>Counter: <b class="fz-c">0</b></p></div><p class="demo-readout fz-r" aria-live="polite"></p>`,
        css: '.fz-c{font-size:24px;font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0; setInterval(() => { $('.fz-c').textContent = ++n; }, 100);
          const busy = ms => { const e = performance.now() + ms; let x = 0; while (performance.now() < e) x += Math.sqrt(x + 1); return x; };
          $('.fz-p').addEventListener('click', () => { G.put($('.fz-r'), 'Calculating…'); const a = n; setTimeout(() => { busy(1500); G.put($('.fz-r'), 'Finished. In the meantime the counter moved by ' + (n - a) + '.'); }, 60); });
          $('.fz-w').addEventListener('click', () => { if (typeof Worker === 'undefined') return G.put($('.fz-r'), 'There are no workers here.'); const a = n; G.put($('.fz-r'), 'The worker is calculating…'); const u = URL.createObjectURL(new Blob(['onmessage=e=>{const t=performance.now()+e.data;let x=0;while(performance.now()<t)x+=Math.sqrt(x+1);postMessage(1)}'], { type: 'text/javascript' })), w = new Worker(u); w.onmessage = () => { w.terminate(); URL.revokeObjectURL(u); G.put($('.fz-r'), 'Finished. In the meantime the counter moved by ' + (n - a) + '.'); }; w.onerror = () => G.put($('.fz-r'), 'The worker could not be started here.'); w.postMessage(1500); });
          G.put($('.fz-r'), 'Watch the counter.');
        },
        read: 'Both take the same time. Only once does the counter stop.'
      },
      {
        title: 'Does a worker help?',
        intro: 'Choose what is slow.',
        markup: `<div class="demo-controls"><label>Slow is <select class="hw-s"><option value="0">reading a file with 2 million lines</option><option value="1">a table with 50,000 rows appears</option><option value="2">a request takes 4 seconds</option><option value="3">applying a filter to a large picture</option><option value="4">sorting 200 entries</option></select></label></div><div class="demo-stage"><b class="hw-o"></b></div><p class="demo-readout hw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['Yes', 'Pure calculating, for a long time. The worker sends back only the result.'], ['No', 'The elements are slow. Draw only the visible rows.'], ['No', 'Waiting blocks nothing. Show that something is loading.'], ['Yes', 'Hand over the pixels, do not copy them.'], ['No', 'That takes less than a millisecond. Sending would take longer.']];
          function draw() { const [o, r] = D[+$('.hw-s').value]; G.put($('.hw-o'), o); G.put($('.hw-r'), r); }
          $('.hw-s').addEventListener('change', draw); draw();
        },
        read: 'A worker is for long calculations, and for nothing else.'
      }
    ],
    prereqs: [['event-loop', 'why a long task blocks clicks'], ['async-js', 'promises, because each answer comes later'], ['cancellation-abort-backpressure', 'stopping work with a signal']],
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
      ['Comlink', 'https://github.com/GoogleChromeLabs/comlink'],
      ['MDN: SharedArrayBuffer', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer']
    ],
    portal: {
      good: ['A worker keeps the page free, it does not make the work faster. No `document`, `window` or `localStorage`. Start one and keep it; number the questions; send errors back as answers; `terminate()` or a stop message that is heard in breaks.', '`postMessage` copies (many small objects are slow); `postMessage(x, [x.buffer])` hands the memory over and leaves length 0. `OffscreenCanvas` = drawing in the worker. Measure first: not for slow layout, not for 5 ms.'],
      code: { lang: 'js', tags: ['performance', 'browser-apis', 'concurrency'], src: "// the page: a promise for each question\nfunction createAsker(worker) {\n  const open = new Map();\n  let last = 0;\n  worker.onmessage = ({ data: { id, result, error } }) => {\n    const question = open.get(id);\n    if (!question) return;                                 // was stopped\n    open.delete(id);\n    if (error) question.reject(new Error(error)); else question.resolve(result);\n  };\n  return (job, data, transfer = []) => new Promise((resolve, reject) => {\n    const id = ++last;\n    open.set(id, { resolve, reject });\n    worker.postMessage({ id, job, data }, transfer);        // [data.buffer] is handed over\n  });\n}\n\n// the worker: errors are answers too\nself.onmessage = async ({ data: { id, job, data } }) => {\n  try { self.postMessage({ id, result: await jobs[job](data) }); }\n  catch (error) { self.postMessage({ id, error: error.message }); }\n};" }
    }
  });
})();
